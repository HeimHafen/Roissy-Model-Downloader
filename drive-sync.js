// Roissy V1.4 – private Modellablage. Keine externen Zugangsdaten im Quellcode.
(() => {
  'use strict';
  const BASE = 'https://www.googleapis.com';
  const SCOPE = 'https://www.googleapis.com/auth/drive.file';
  const FOLDER = 'Roissy-Modelllager';
  const CATALOG = 'ROISSY-MODELLLAGER.json';
  const KEY = 'roissy.drive.oauthClient.v1';
  const FIELDS = 'id,name,size,mimeType,md5Checksum,webViewLink,description,appProperties';
  const CHUNK = 8 * 1024 * 1024; // Vielfaches von 256 KiB
  const el = $;
  let driveToken = '', driveExpires = 0, folderId = '', files = new Map(), catalogFile = null;
  let working = false, gsiLoading = false, connected = false, pendingAuth = false;
  const validUid = v => typeof v === 'string' && /^[a-f0-9]{32}$/i.test(v);
  const clientField = el('driveClient');
  try { clientField.value = localStorage.getItem(KEY) || ''; } catch {}
  el('driveOrigin').textContent = location.origin;
  if (!clientField.value) el('driveSetup').open = true;
  function display(status, tone='muted') { el('driveStatus').textContent=status; el('driveStatus').className=tone; }
  function details(t) { el('driveDetail').textContent=t; }
  function addLog(t) { const n=node('div',t); el('driveLog').prepend(n); }
  function tokenValid() { return !!driveToken && Date.now() + 30000 < driveExpires; }
  function checkToken() {
    if (!tokenValid()) { const e=Error('Google-Anmeldung abgelaufen. Bitte erneut verbinden.');e.status=401;throw e; }
  }
  function cloudModel(f) {
    const u=f.appProperties?.roissyUid;
    return validUid(u) && f.appProperties?.roissyKind==='model' && Number(f.size)>0 && ['model/gltf-binary','application/zip'].includes(f.mimeType);
  }
  function setControls() {
    const online=tokenValid()&&connected;
    el('driveConnect').disabled=working||gsiLoading||pendingAuth||busy||searching||!!ready;
    el('driveDisconnect').disabled=!driveToken||working||pendingAuth;
    for (const id of ['driveQueue','driveStock','driveRefresh','driveManifest']) el(id).disabled=!online||working||busy||searching||!!ready;
    el('driveStop').disabled=!working;
    el('driveBadge').textContent=online?'Privat · verbunden':working?'Verbindung wird geprüft':'Nicht verbunden';
    el('driveBadge').className=online?'tag ok':'tag';
    el('driveOpen').hidden=!online||!folderId;
    if (folderId) el('driveOpen').href='https://drive.google.com/drive/folders/'+encodeURIComponent(folderId);
    else el('driveOpen').removeAttribute('href');
    el('driveCount').textContent=online?files.size:'–';
    el('driveBytes').textContent=online?((Array.from(files.values()).reduce((a,f)=>a+Number(f.size||0),0))/1048576).toLocaleString('de-DE',{maximumFractionDigits:1})+' MiB':'–';
    el('driveRemaining').textContent=online?Array.from(inventory.keys()).filter(u=>!files.has(u.toLowerCase())).length:'–';
  }
  function setWorking(v) { working=v;busy=v;el('batch').disabled=v||!!ready;setControls(); }
  function requestError(r, prefix) {
    const e=Error(prefix+' · HTTP '+r.status+(r.status===401?' · Google erneut verbinden':r.status===403?' · Zugriff oder Speicherkontingent prüfen':r.status===429?' · Anfragelimit, später fortsetzen':''));
    e.status=r.status;return e;
  }
  async function driveRequest(path, options={}) {
    checkToken();
    const url=new URL(path,BASE);
    if(url.origin!==BASE) throw Error('Nicht genehmigtes Upload-Ziel.');
    const headers=new Headers(options.headers||{});
    headers.set('Authorization','Bearer '+driveToken);
    return fetch(url.href,{...options,headers,mode:'cors',credentials:'omit',cache:'no-store',redirect:'error'});
  }
  async function jsonRequest(path, options={}) {
    const r=await driveRequest(path,options);if(!r.ok) throw requestError(r,'Google Drive');return r.json();
  }
  async function listAll(q, fields=FIELDS) {
    const list=[];let pageToken='';
    do {
      const p=new URLSearchParams({q,pageSize:'1000',fields:'nextPageToken,files('+fields+')',spaces:'drive'});
      if(pageToken)p.set('pageToken',pageToken);
      const r=await jsonRequest('/drive/v3/files?'+p);list.push(...(r.files||[]));pageToken=r.nextPageToken||'';
    } while(pageToken);
    return list;
  }
  async function loadFolder(create=false) {
    const roots=await listAll("trashed = false and mimeType = 'application/vnd.google-apps.folder' and appProperties has { key='roissyRoot' and value='v1' }",'id,name,webViewLink,appProperties,createdTime,shared');
    roots.sort((a,b)=>String(a.createdTime||'').localeCompare(String(b.createdTime||''))||a.id.localeCompare(b.id));
    if(roots.length>1) addLog('Hinweis: mehrere Roissy-Ordner gefunden. Der älteste wird verwendet.');
    if(roots.length) {if(roots[0].shared===true)throw Error('Der Roissy-Ordner ist geteilt. Entferne die Ordnerfreigabe vor der privaten Synchronisierung.');folderId=roots[0].id;}
    else if(create) {
      const f=await jsonRequest('/drive/v3/files?fields=id,name,webViewLink',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FOLDER,mimeType:'application/vnd.google-apps.folder',appProperties:{roissyRoot:'v1'}})});
      if(!f.id)throw Error('Google Drive hat keine Ordner-ID bestätigt.');
      folderId=f.id;
    } else folderId='';
    return folderId;
  }
  async function refresh(create=false) {
    const root=await loadFolder(create); files=new Map();catalogFile=null;
    if(root) {
      // Nur Dateien aus dem von dieser App angelegten privaten Ordner.
      if(!/^[A-Za-z0-9_-]+$/.test(root))throw Error('Ungültige Ordner-ID.');
      const all=await listAll("trashed = false and '"+root+"' in parents");
      for(const f of all) {
        if(cloudModel(f)) {
          const uid=f.appProperties.roissyUid.toLowerCase();
          if(!files.has(uid))files.set(uid,f);
          else addLog('Vorhandenes Duplikat: '+uid+' · keine weitere Datei erstellt.');
        } else if(f.appProperties?.roissyKind==='catalog'&&!catalogFile)catalogFile=f;
      }
    }
    setControls();renderCloudList();return files;
  }
  function gsReady() {return !!window.google?.accounts?.oauth2?.initTokenClient;}
  function preloadGoogle() {
    if(gsiLoading||gsReady())return;
    gsiLoading=true;setControls();display('Google-Anmeldung wird vorbereitet…');
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    script.async=true;
    script.onload=()=>{gsiLoading=false;setControls();display('Google-Anmeldung bereit. Bitte „Google Drive verbinden“ erneut antippen.');};
    script.onerror=()=>{script.remove();gsiLoading=false;setControls();display('Google-Anmeldung konnte nicht geladen werden. Netzwerk prüfen und erneut versuchen.','warn');};
    document.head.append(script);
  }
  function resetConnection() {driveToken='';driveExpires=0;connected=false;folderId='';files=new Map();catalogFile=null;setControls();renderCloudList();}
  el('driveConnect').onclick=()=>{
    if(working||busy||searching||ready)return;
    const clientId=clientField.value.trim();
    if(!/^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId)){el('driveSetup').open=true;display('Bitte die Google OAuth-Web-Client-ID eintragen.','warn');return;}
    if(location.protocol!=='https:'&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1'){display('Google-Anmeldung benötigt die veröffentlichte HTTPS-Adresse.','warn');return;}
    try{localStorage.setItem(KEY,clientId);}catch{}
    if(!gsReady()){preloadGoogle();return;}
    try {
      pendingAuth=true;setControls();
      const tc=window.google.accounts.oauth2.initTokenClient({
        client_id:clientId,scope:SCOPE,include_granted_scopes:false,
        callback:async r=>{
          pendingAuth=false;setControls();
          if(busy||searching||ready){display('Eine andere Aktion läuft. Bitte nach Abschluss Google Drive erneut verbinden.','warn');return;}
          if(r.error||!r.access_token||!window.google.accounts.oauth2.hasGrantedAllScopes(r,SCOPE)){resetConnection();display('Google Drive wurde nicht freigegeben. Bitte Anmeldung erneut versuchen.','warn');return;}
          resetConnection();driveToken=r.access_token;driveExpires=Date.now()+Math.max(0,Number(r.expires_in)||0)*1000;
          setWorking(true);display('Privaten Modellordner prüfen…');
          try{await refresh();connected=true;display(folderId?'Verbunden. Dein Modelllager ist verfügbar.':'Verbunden. Der private Modellordner wird beim ersten Synchronisieren erstellt.','ok');}
          catch(e){resetConnection();display(e.message,'warn');}
          finally{setWorking(false);}
        },
        error_callback:()=>{pendingAuth=false;setControls();display('Google-Anmeldefenster konnte nicht geöffnet werden. Pop-ups erlauben und erneut versuchen.','warn');}
      });
      tc.requestAccessToken({prompt:'select_account'});
    }catch(e){pendingAuth=false;setControls();display('Google-Anmeldung konnte nicht gestartet werden. Client-ID und Ursprung prüfen.','warn');}
  };
  el('driveDisconnect').onclick=()=>{if(working||pendingAuth)return;resetConnection();display('Google Drive getrennt. Deine gespeicherten Dateien bleiben erhalten.');};
  // Verifiziert eine korrekte Dateigröße nach Abschluss. Keine automatische Freigabe.
  async function upload(blob, metadata, existingId=null, onProgress=()=>{}, allowCancelled=false) {
    const mime=metadata.mimeType||blob.type||'application/octet-stream';
    const path='/upload/drive/v3/files'+(existingId?'/'+encodeURIComponent(existingId):'')+'?'+new URLSearchParams({uploadType:'resumable',fields:FIELDS});
    const begin=await driveRequest(path,{method:existingId?'PATCH':'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':mime,'X-Upload-Content-Length':String(blob.size)},body:JSON.stringify(metadata)});
    if(!begin.ok)throw requestError(begin,'Upload starten');
    const session=begin.headers.get('Location');
    if(!session||new URL(session).origin!==BASE)throw Error('Google Drive lieferte keine gültige Upload-Sitzung.');
    let offset=0,retries=0;
    const finish=async r=>{
      const f=await r.json();
      if(!f.id||Number(f.size)!==blob.size)throw Error('Übertragene Dateigröße konnte nicht bestätigt werden.');
      onProgress(blob.size,blob.size);return f;
    };
    const nextOffset=r=>{
      const range=r.headers.get('Range');if(!range)return 0;
      const m=/^bytes=0-(\d+)$/.exec(range);if(!m)throw Error('Ungültige Upload-Fortsetzung.');
      return Number(m[1])+1;
    };
    while(offset<blob.size){
      if(cancelled&&!allowCancelled)throw Error('Abgebrochen');
      const end=Math.min(offset+CHUNK,blob.size);
      let r;
      try{
        r=await driveRequest(session,{method:'PUT',headers:{'Content-Type':mime,'Content-Range':'bytes '+offset+'-'+(end-1)+'/'+blob.size},body:blob.slice(offset,end,mime)});
        if(r.ok)return finish(r);
        if(r.status===308){
          const n=nextOffset(r);
          if(n<offset||n>end)throw Error('Unplausibler Upload-Fortschritt.');
          if(n===offset){if(++retries>3)throw Error('Übertragung kommt nicht voran. Später erneut starten.');}
          else retries=0;
          offset=n;onProgress(offset,blob.size);continue;
        }
        if(r.status!==429&&r.status<500)throw requestError(r,'Datei übertragen');
      }catch(e){if(e.status&&e.status!==429&&e.status<500)throw e;if(!(e instanceof TypeError)&&!e.status)throw e;}
      if(++retries>3)throw Error('Netzwerkfehler beim Upload. Bereits bestätigte Modelle bleiben erhalten.');
      await sleep(800*retries);
      const probe=await driveRequest(session,{method:'PUT',headers:{'Content-Range':'bytes */'+blob.size},body:new Blob([])});
      if(probe.ok)return finish(probe);
      if(probe.status===308){offset=nextOffset(probe);onProgress(offset,blob.size);}
      else throw requestError(probe,'Upload-Fortsetzung prüfen');
    }
    throw Error('Upload beendet, aber nicht bestätigt.');
  }
  function manifestObject() {
    return {schema:'roissy-model-vault-1',generatedAt:new Date().toISOString(),folderId,models:Array.from(files.entries(),([uid,f])=>{
      let m={uid};try{const v=JSON.parse(f.description||'{}');if(v.uid===uid)m=v;}catch{}
      return {...m,uid,driveFileId:f.id,driveFileName:f.name,driveViewUrl:f.webViewLink||'https://drive.google.com/open?id='+encodeURIComponent(f.id),bytes:Number(f.size)||0,md5Checksum:f.md5Checksum||null};
    }).sort((a,b)=>String(a.room||'').localeCompare(String(b.room||''),'de')||String(a.name||a.uid).localeCompare(String(b.name||b.uid),'de'))};
  }
  function renderCloudList(){
    const div=el('driveList');
    div.replaceChildren();
    if(!tokenValid()){div.append(node('p','Google Drive zuerst verbinden.','muted'));return;}
    const q=el('driveFilter').value.trim().toLowerCase();
    const all=manifestObject().models.filter(m=>[m.name,m.room,m.author,m.driveFileName,m.uid].join(' ').toLowerCase().includes(q));
    for(const m of all){
      const row=node('div',null,'item'), t=node('div',null,'text');
      t.append(node('strong',m.name||m.driveFileName),node('div',[m.room,m.author,m.license?.name,(m.bytes/1048576).toFixed(1)+' MiB'].filter(Boolean).join(' · '),'muted'));
      const a=link('Drive-Datei öffnen','https://drive.google.com/open?id='+encodeURIComponent(m.driveFileId));
      t.append(a);
      if(validUid(m.uid))t.append(node('span',' · '),link('Sketchfab-Original','https://sketchfab.com/3d-models/'+m.uid));
      row.append(t);div.append(row);
    }
    if(!all.length)div.append(node('p','Keine passenden Cloud-Modelle.','muted'));
  }
  el('driveFilter').oninput=renderCloudList;
  function manifestBlob(){return new Blob([JSON.stringify(manifestObject(),null,2)],{type:'application/json'});}
  async function saveCatalog(){
    const blob=manifestBlob();
    const metadata={name:CATALOG,mimeType:'application/json',appProperties:{roissyKind:'catalog'}};
    if(!catalogFile)metadata.parents=[folderId];
    catalogFile=await upload(blob,metadata,catalogFile?.id||null,()=>{},true);
  }
  async function downloadModel(m){
    if(!validUid(m.uid))throw Error('Ungültige Modell-ID.');
    const uid=m.uid.toLowerCase();
    const room=targetRoom(m)==='Nicht zugeordnet'?m.room:targetRoom(m);
    let live=meta(await api('/models/'+uid),room||'Sonstige');
    if(live.uid!==uid||!live.downloadable||!allowed(live.license)||live.author==='Unbekannt')throw Error('Lizenz oder Downloadfreigabe nicht geeignet.');
    const d=await api('/models/'+uid+'/download',true);
    const f=d.glb?.url?['glb',d.glb]:d.gltf?.url?['zip',d.gltf]:null;
    if(!f)throw Error('Kein GLB/glTF verfügbar.');
    if(Number(f[1].size)>LIMIT)throw Error('Modell größer als 120 MiB. Separat sichern.');
    const blob=await fetchArchive(f[1].url,LIMIT);
    const h=new Uint8Array(await blob.slice(0,4).arrayBuffer());
    if((f[0]==='glb'&&String.fromCharCode(...h)!=='glTF')||(f[0]==='zip'&&!(h[0]===80&&h[1]===75)))throw Error('Dateisignatur ungültig.');
    const geometry=f[0]==='glb'?await inspectGlb(blob):{};
    const filename=fileName(live.name)+'_'+uid.slice(0,8)+'.'+f[0];
    const model={...live,...geometry,uid,filename:fileName(live.room)+'/'+filename,bytes:blob.size,status:'gespeichert',changes:'Keine durch Downloader'};
    const mime=f[0]==='glb'?'model/gltf-binary':'application/zip';
    const metadata={name:fileName(live.room)+'__'+filename,mimeType:mime,parents:[folderId],appProperties:{roissyKind:'model',roissyUid:uid},description:JSON.stringify(model)};
    if(cancelled)throw Error('Abgebrochen');
    details('Upload: '+live.name+' · 0 %');
    const saved=await upload(blob,metadata,null,(sent,total)=>details('Upload: '+live.name+' · '+Math.floor(sent/total*100)+' %'));
    if(!cloudModel(saved)||saved.appProperties.roissyUid!==uid)throw Error('Google Drive hat die Modell-Metadaten nicht bestätigt.');
    return {saved,model};
  }
  async function synchronize(mode){
    if(working||busy||searching||ready)return;
    if(!auth){display('Bitte zuerst oben mit Sketchfab verbinden.','warn');return;}
    if(!tokenValid()||!connected){display('Bitte zuerst Google Drive verbinden.','warn');return;}
    const src=mode==='stock'?[...inventory.values()]:queue.slice();
    const unique=new Map(src.filter(m=>validUid(m.uid)).map(m=>[m.uid.toLowerCase(),m]));
    if(!unique.size){display('Keine Modelle zum Synchronisieren.');return;}
    if(!confirm(unique.size+' Modell-IDs mit deinem privaten Google Drive abgleichen? Fehlende Modelle werden von Sketchfab heruntergeladen und hochgeladen.'))return;
    cancelled=false;setWorking(true);let done=0,skipped=0,fail=0,processed=0;
    const progress=el('driveProgress');progress.value=0;progress.max=unique.size;
    try{
      await refresh(true);
      for(const [uid,m] of unique){
        if(cancelled)break;
        if(files.has(uid)){skipped++;progress.value=++processed;continue;}
        try{
          checkToken();display((processed+1)+' / '+unique.size+' · '+m.name);details('Modell von Sketchfab laden…');
          const {saved,model}=await downloadModel(m);
          files.set(uid,saved);ingest(model);renderCloudList();
          for(const q of queue)if(q.uid.toLowerCase()===uid)Object.assign(q,model);
          persistOwned();saveQueue();done++;addLog('Gesichert: '+model.name+' · '+(model.bytes/1048576).toFixed(1)+' MiB');
          setControls();
        }catch(e){if(cancelled)break;fail++;addLog(m.name+': '+e.message);if([401,403,429].includes(e.status)||e instanceof TypeError)break;}
        finally{progress.value=++processed;}
        await sleep(900);
      }
      // Read-back refresh prevents duplicates after an ambiguous transfer response.
      if(tokenValid()){
        try{await refresh();if(folderId)await saveCatalog();}
        catch(e){addLog('Modellverzeichnis: '+e.message+' · über „Cloud-Bestand prüfen“ erneut erzeugen.');}
      }
      display((cancelled?'Angehalten. ':'Abgleich beendet. ')+done+' neu · '+skipped+' schon vorhanden · '+fail+' Fehler · '+Math.max(0,unique.size-processed)+' noch offen.',fail?'warn':'ok');
      details('Bestätigte Dateien verbleiben im privaten Drive. Bei Fehlern oder Abbruch denselben Abgleich erneut starten.');
    }catch(e){display(e.message,'warn');}
    finally{setWorking(false);renderOwned();renderQueue();refreshResults();setControls();}
  }
  el('driveQueue').onclick=()=>synchronize('queue');
  el('driveStock').onclick=()=>synchronize('stock');
  el('driveStop').onclick=()=>{cancelled=true;details('Stopp angefordert. Bereits bestätigte Modelle bleiben erhalten.');};
  el('driveRefresh').onclick=async()=>{
    if(working||busy||searching||ready)return;cancelled=false;setWorking(true);
    try{await refresh();if(folderId)await saveCatalog();display(files.size+' bestätigte Modelle im Cloud-Lager.','ok');}
    catch(e){display(e.message,'warn');}finally{setWorking(false);}
  };
  el('driveManifest').onclick=()=>{if(connected&&!working&&tokenValid())saveBlob(manifestBlob(),CATALOG);};
  // Alte ZIP-Funktion, Such- und Bestandsfunktionen bleiben unverändert.
  setControls();renderCloudList();
  // Regelmäßige Statusdarstellung, keine Hintergrundübertragung.
  setInterval(()=>{if(!working)setControls();},1500);
})();

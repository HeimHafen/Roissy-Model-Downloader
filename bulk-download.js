// Roissy V1.5: clientseitiger Sammeldownload. Bestehende Speicher-Keys bleiben unverändert.
(() => {
  'use strict';
  const MIB=1024*1024, RESERVE=MIB, el=$;
  const uidValid=uid=>typeof uid==='string'&&/^[a-f0-9]{32}$/i.test(uid);
  const sizeLabel=bytes=>(bytes/MIB).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' MiB';
  let run=null, active=false, sharing=false;
  function pending(){
    return [...new Map(queue.filter(m=>uidValid(m.uid)&&m.status!=='gespeichert'&&!ownedId(m)).map(m=>[m.uid.toLowerCase(),m])).values()];
  }
  function status(text,tone='muted'){el('batchStatus').textContent=text;el('batchStatus').className=tone;}
  function setDetails(text){el('bulkDetails').textContent=text;}
  function canSharePackage(){
    try{
      if(!ready?.file||typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return false;
      return navigator.canShare({files:[ready.file]});
    }catch{return false;}
  }
  function render(){
    el('bulkOpen').textContent=pending().length;
    el('bulkQueueCount').textContent=queue.length;
    el('bulkSaved').textContent=run?.saved||0;
    el('bulkPackages').textContent=run?.packages||0;
    const awaiting=!!ready?.bulk;
    const running=active;
    el('batch').disabled=busy||searching||awaiting||sharing;
    el('batch').textContent=run&&run.cursor<run.jobs.length?'Sammeldownload fortsetzen':'Sammeldownload starten';
    el('stop').disabled=(!running&&!awaiting)||sharing||!!run?.paused;
    el('stop').textContent=awaiting?'Nach diesem Paket anhalten':'Sammellauf anhalten';
    el('bulkSize').disabled=running||awaiting||!!(run&&run.cursor<run.jobs.length);
    el('bulkReady').hidden=!awaiting;
    el('save').hidden=!awaiting;
    el('save').disabled=sharing;
    el('bulkShare').hidden=!awaiting||!canSharePackage();
    el('bulkShare').disabled=sharing;
    el('bulkConfirm').disabled=!awaiting||!ready.exported||sharing;
    el('bulkConfirm').textContent=run?.paused?'Gespeichert · anhalten':'Gespeichert · automatisch weiter';
    el('bulkDiscard').disabled=sharing;
    el('bulkBadge').textContent=running?'Lädt …':awaiting?'ZIP bereit':run?.paused?'Pausiert':'Sammelmodus';
    el('bulkBadge').className=awaiting?'tag ok':'tag';
    if(run){el('progress').max=run.jobs.length||1;el('progress').value=run.cursor;}
    else {el('progress').max=1;el('progress').value=0;}
  }
  function isPending(m){return queue.some(q=>q.uid.toLowerCase()===m.uid.toLowerCase())&&!ownedId(m)&&m.status!=='gespeichert';}
  function stopAfterError(e){return [401,403,429].includes(e.status)||e instanceof TypeError;}
  function packageLimitError(e){return /Paketlimit überschritten/.test(e?.message||'');}
  function newRun(){
    const jobs=pending().map(m=>({...m,uid:m.uid.toLowerCase()}));
    if(!jobs.length){status('Keine offenen Modelle. Alle bereits bestätigten Modelle bleiben im Bestand.','ok');return false;}
    const limit=Number(el('bulkSize').value)===240?240*MIB:120*MIB;
    run={jobs,cursor:0,limit,saved:0,packages:0,failed:0,skipped:0,paused:false,pauseReason:'',startedAt:Date.now()};
    return true;
  }
  function summary(){
    if(!run)return '';
    return run.saved+' neu gespeichert · '+run.packages+' ZIP-Pakete · '+run.failed+' Fehler · '+pending().length+' offene Modelle';
  }
  function finishOrPause(){
    if(run?.paused){status('Sammellauf angehalten. '+(run.pauseReason||'Bereits bestätigte Pakete bleiben erhalten.'));setDetails(summary());}
    else if(run&&run.cursor>=run.jobs.length){
      status('Sammellauf abgeschlossen. '+summary(),run.failed?'warn':'ok');
      setDetails(run.failed?'Fehler stehen im Protokoll. Nicht gespeicherte Modelle können bei einem neuen Lauf erneut versucht werden.':'Deine Modelle wurden paketweise bestätigt.');
    }else status('Sammeldownload bereit zum Fortsetzen.');
    render();
  }
  async function prepareNext(){
    if(!run||active||busy||ready||sharing)return;
    if(run.paused||run.cursor>=run.jobs.length){finishOrPause();return;}
    if(!auth){run.paused=true;run.pauseReason='Bitte Sketchfab erneut verbinden.';finishOrPause();return;}
    cancelled=false;active=true;busy=true;render();
    const entries=[],models=[];
    let bytes=0;
    const dataLimit=run.limit-RESERVE;
    const startCursor=run.cursor;
    try{
      while(run.cursor<run.jobs.length){
        if(cancelled){run.paused=true;break;}
        const m=run.jobs[run.cursor];
        if(!isPending(m)){run.skipped++;run.cursor++;render();continue;}
        const free=dataLimit-bytes;
        if(free<=0)break;
        status('Modell '+(run.cursor+1)+' von '+run.jobs.length+' · '+m.name);
        setDetails('Aktuelles Paket: '+models.length+' Modelle · '+sizeLabel(bytes)+' · Limit '+sizeLabel(run.limit));
        try{
          let live=meta(await api('/models/'+m.uid),m.room);
          if(live.uid!==m.uid||!live.downloadable||!allowed(live.license)||live.author==='Unbekannt')throw Error('Lizenz oder Downloadfreigabe nicht geeignet.');
          if(cancelled){run.paused=true;break;}
          let d=await api('/models/'+m.uid+'/download',true);
          let f=d.glb?.url?['glb',d.glb]:d.gltf?.url?['zip',d.gltf]:null;
          if(!f)throw Error('Kein GLB/glTF verfügbar.');
          const expected=Number(f[1].size);
          if(Number.isFinite(expected)&&expected>dataLimit){
            throw Error('Einzelmodell größer als Paketlimit von '+sizeLabel(run.limit)+'. Größeren Paketmodus oder Einzelabruf verwenden.');
          }
          if(Number.isFinite(expected)&&expected>free&&models.length)break; // beim nächsten Paket erneut Download-URL anfordern
          if(cancelled){run.paused=true;break;}
          let blob;
          try{blob=await fetchArchive(f[1].url,free);}
          catch(e){if(packageLimitError(e)&&models.length)break;throw e;}
          if(cancelled){run.paused=true;break;}
          const h=new Uint8Array(await blob.slice(0,4).arrayBuffer());
          if((f[0]==='glb'&&String.fromCharCode(...h)!=='glTF')||(f[0]==='zip'&&!(h[0]===80&&h[1]===75)))throw Error('Dateisignatur ungültig.');
          const geometry=f[0]==='glb'?await inspectGlb(blob):{};
          const filename=fileName(live.room||'Sonstige')+'/'+fileName(live.name)+'_'+m.uid+'.'+f[0];
          let saved={...m,...live,...geometry,filename,bytes:blob.size,status:'bereit'};
          entries.push([filename,blob]);models.push(saved);bytes+=blob.size;run.cursor++;
          log('Geladen: '+saved.name+' · '+sizeLabel(blob.size));render();
          setDetails('Aktuelles Paket: '+models.length+' Modelle · '+sizeLabel(bytes)+' · Limit '+sizeLabel(run.limit));
          if(bytes>=dataLimit)break;
        }catch(e){
          if(cancelled){run.paused=true;break;}
          log(m.name+': '+e.message);
          if(stopAfterError(e)){
            run.paused=true;
            run.pauseReason=e.status===429?'Sketchfab-Anfragelimit erreicht. Später fortsetzen.':e.status===401||e.status===403?'Sketchfab-Anmeldung oder Berechtigung prüfen.':'Netzwerkfehler. Verbindung prüfen und erneut fortsetzen.';
            break;
          }
          run.failed++;run.cursor++;render();
        }
        await sleep(500); // sequenziell, schont Speicher und Sketchfab-API
      }
      if(cancelled)run.paused=true;
      if(models.length){
        entries.push(['URHEBER.txt',new Blob([credits(models)],{type:'text/plain;charset=utf-8'})],['manifest.json',new Blob([JSON.stringify(models,null,2)],{type:'application/json'})]);
        status('ZIP-Paket wird erstellt · '+models.length+' Modelle…');
        const blob=await zip(entries);
        // Reserve lässt Platz für ZIP-Struktur und Lizenz-/Manifestdateien.
        if(blob.size>run.limit)throw Error('ZIP überschreitet die gewählte Paketgröße. Kein Modell als gespeichert markiert.');
        const filename='ROISSY-MODELLE-'+new Date().toISOString().replace(/[:.]/g,'-')+'-P'+String(run.packages+1).padStart(2,'0')+'.zip';
        const file=typeof File==='function'?new File([blob],filename,{type:'application/zip'}):null;
        ready={bulk:true,blob,file,filename,models,exported:false,startCursor};
        el('bulkReadyTitle').textContent=models.length+' Modelle · '+sizeLabel(blob.size);
        el('bulkReadyText').textContent=filename;
        el('bulkConfirmHint').textContent='ZIP zuerst speichern oder teilen. Erst nach erfolgreicher Sicherung bestätigen.';
        status('Paket '+(run.packages+1)+' fertig. '+models.length+' Modelle bereit.','ok');
        setDetails(run.paused?'Sammellauf pausiert – fertiges ZIP kann trotzdem gesichert werden.':summary()+' · Nächstes Paket startet nach Bestätigung.');
      }else{
        // Kein endloser Leerlauf bei einem unerwarteten Fehler vor dem ersten Modell.
        if(!run.paused&&run.cursor===startCursor&&run.cursor<run.jobs.length){
          run.paused=true;run.pauseReason='Paket konnte nicht vorbereitet werden. Bitte erneut versuchen.';
        }
        finishOrPause();
      }
    }catch(e){
      // Nichts aus dem unbestätigten Paket ist verloren: Wiederholung ab Paketanfang.
      run.cursor=startCursor;run.paused=true;run.pauseReason=e.message;
      status('Paketfehler: '+e.message,'warn');setDetails('Keine Modelle daraus als gespeichert markiert.');
    }finally{
      active=false;busy=false;render();
    }
  }
  el('batch').onclick=async()=>{
    if(busy||searching||ready||sharing)return;
    if(!auth){status('Bitte zuerst Sketchfab verbinden.','warn');return;}
    if(!run||run.cursor>=run.jobs.length){if(!newRun()){render();return;}}
    run.paused=false;run.pauseReason='';await prepareNext();
  };
  el('stop').onclick=()=>{
    if(!run)return;run.paused=true;run.pauseReason='Von dir angehalten.';
    if(active)cancelled=true;
    if(ready?.bulk)status('Nach diesem fertigen Paket wird angehalten.','warn');
    else status('Stopp angefordert. Bereits geladene Modelle werden nach Möglichkeit als ZIP vorbereitet.','warn');
    render();
  };
  el('save').onclick=()=>{
    if(!ready?.bulk||sharing)return;
    try{
      saveBlob(ready.blob,ready.filename);
      ready.exported=true;
      el('bulkConfirmHint').textContent='Speicherung in „Dateien“ prüfen. Wenn das ZIP vorhanden ist, „Gespeichert · automatisch weiter“ antippen.';
      render();
    }catch(e){status('ZIP konnte nicht zum Speichern geöffnet werden. Erneut versuchen.','warn');}
  };
  el('bulkShare').onclick=async()=>{
    if(!ready?.bulk||sharing||!canSharePackage())return;
    const current=ready;
    sharing=true;render();
    try{
      const result=navigator.share({files:[current.file]});
      if(!result||typeof result.then!=='function')throw Error('Teilen wurde nicht gestartet.');
      await result;
      if(ready===current){current.exported=true;el('bulkConfirmHint').textContent='Prüfe, ob dein gewähltes Ziel das ZIP erhalten hat. Erst danach bestätigen.';}
    }catch(e){if(e.name!=='AbortError')status('Teilen nicht verfügbar. Bitte stattdessen „ZIP speichern“ verwenden.','warn');}
    finally{sharing=false;render();}
  };
  el('bulkConfirm').onclick=async()=>{
    if(!ready?.bulk||!ready.exported||sharing)return;
    const confirmed=ready.models.slice();
    for(const m of confirmed){
      const record={...m,status:'gespeichert',packages:[...(m.packages||[]),ready.filename]};
      ingest(record);
      for(const q of queue)if(q.uid.toLowerCase()===m.uid)Object.assign(q,record);
    }
    persistOwned();saveQueue();renderOwned();refreshResults();
    run.saved+=confirmed.length;run.packages++;ready=null;render();
    if(run.paused||run.cursor>=run.jobs.length){finishOrPause();return;}
    await prepareNext();
  };
  el('bulkDiscard').onclick=()=>{
    if(!ready?.bulk||sharing)return;
    if(!confirm('Dieses unbestätigte ZIP im Arbeitsspeicher verwerfen? Die Modelle bleiben offen und können erneut geladen werden.'))return;
    run.cursor=ready.startCursor;ready=null;run.paused=true;run.pauseReason='Unbestätigtes Paket verworfen.';
    finishOrPause();
  };
  // Regelmäßig zählen, da die vorhandenen Such-/Favoritenfunktionen die Liste verändern können.
  render();setInterval(()=>{if(!active&&!sharing)render();},1000);
})();

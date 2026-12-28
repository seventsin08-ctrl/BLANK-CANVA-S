'use strict';

const maxBrushQrImageBytes=16*1024*1024;
// Approximate the documented ibisPaint patterns with local brush profiles.
const ibisPatternBases={3416171:'flat',4317053:'dry',5340265:'chalkDust',6106466:'charcoal'};

async function scanBrushQr(file,signal){
  let source;
  if(window.AndroidStudio?.brushQrWorkerSource)source=window.AndroidStudio.brushQrWorkerSource();
  else{
    const parts=await Promise.all(['vendor/jsqr-1.4.0.min.js','brush-qr-worker.js'].map(async path=>{
      const response=await fetch(path,{signal});
      if(!response.ok)throw Error('Could not load the QR reader.');
      return response.text();
    }));
    source=parts.join('\n');
  }
  if(!source)throw Error('Could not load the QR reader.');
  if(signal.aborted)throw new DOMException('Scan canceled','AbortError');
  const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
  let worker;
  try{
    worker=new Worker(url);
    return await new Promise((resolve,reject)=>{
      function finish(action,value){
        clearTimeout(timer);signal.removeEventListener('abort',cancel);action(value);
      }
      const cancel=()=>finish(reject,new DOMException('Scan canceled','AbortError'));
      const timer=setTimeout(()=>finish(reject,Error('This scan took too long. Crop around the brush QR and try again.')),12000);
      signal.addEventListener('abort',cancel,{once:true});
      worker.onmessage=({data})=>data.error?finish(reject,Error(data.error)):finish(resolve,data);
      worker.onerror=()=>finish(reject,Error('Could not start the QR reader.'));
      worker.postMessage(file);
    });
  }finally{worker?.terminate();URL.revokeObjectURL(url);}
}

function qrBrushPreset(data){
  const {source,pattern,base,tip,rough}=data;
  const name=typeof data.name==='string'?data.name.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80):'';
  if(!Number.isFinite(data.size)||data.size<=0||data.opacity!==undefined&&
    (!Number.isFinite(data.opacity)||data.opacity<0||data.opacity>1))return null;
  if(source==='BlankCanvas'&&(base==='eraser'||!Object.hasOwn(brushes,base)||
    tip!==undefined&&!validBrushTip(tip)||rough!==undefined&&(!Number.isFinite(rough)||rough<0||rough>100)))return null;
  const brushBase=source==='ibisPaint'?ibisPatternBases[pattern]??'ink':base;
  return {name:name||(source==='ibisPaint'?'Imported ibisPaint brush':'Imported brush'),
    base:brushBase,size:data.size,opacity:data.opacity??1,tip,rough,source};
}

function showBrushQrImport(){
  const file=document.createElement('input');
  file.type='file';file.accept='image/*';file.hidden=true;
  const status=document.createElement('p');status.setAttribute('role','status');
  status.textContent='Choose an image of an exported brush QR code.';
  const results=document.createElement('div');results.className='stroke-settings';
  let scan;
  const remove=()=>scan?.abort();
  $('dialog').addEventListener('close',remove,{once:true});
  file.onchange=async()=>{
    const image=file.files[0];file.value='';
    if(!image)return;
    scan?.abort();results.replaceChildren();
    if(image.size>maxBrushQrImageBytes){status.textContent='Choose an image under 16 MB.';return;}
    const current=new AbortController();scan=current;
    status.textContent='Reading brush QR codes…';
    try{
      const decoded=await scanBrushQr(image,current.signal);
      if(!status.isConnected||current.signal.aborted)return;
      const presets=decoded.brushes.map(qrBrushPreset).filter(Boolean);
      if(!presets.length){
        status.textContent=decoded.invalid||decoded.brushes.length?'This QR format has no supported brush settings.':'No brush QR found. Crop around a clear code and try again.';
        return;
      }
      status.textContent=presets.length===1?'Brush preset found.':'Choose a brush to preview.';
      showBrushQrResults(results,presets);
    }catch(error){
      if(status.isConnected&&!current.signal.aborted)status.textContent=error.message||'Could not read this QR image.';
    }
  };
  dialog('Import brush QR (Still in testing)',[
    button('Choose QR image',()=>file.click(),'image','primary'),file,status,results,
    button('Back to brushes',()=>{remove();$('dialog').removeEventListener('close',remove);gallery();},'back')
  ]);
}

function showBrushQrResults(results,presets){
  const code=selectFrom(presets.map((preset,index)=>[
    String(index),presets.some(other=>other!==preset&&other.name===preset.name)?preset.name+' (code '+(index+1)+')':preset.name
  ]),'0');
  const base=selectFrom(Object.entries(brushes).filter(([key])=>key!=='eraser').map(([key,value])=>[key,value.name]));
  const label=document.createElement('p'),details=document.createElement('p');
  const sample=makeBuffer(112,42);sample.className='custom-brush-sample';
  sample.setAttribute('aria-label','Imported brush stroke preview');
  let preset;
  function paintSample(){
    const key=base.value,size=clamp(preset.size,1,brushSizeLimit(key)),opacity=preset.opacity;
    details.textContent=preset.source+' · '+Number(size.toFixed(1))+' px · '+Math.round(opacity*100)+'% opacity';
    paintBrushSample(sample,key,Math.min(size,22),opacity,color,{...preset,base:key});
  }
  function selectPreset(){
    preset=presets[Number(code.value)];base.value=preset.base;
    label.textContent=preset.source==='ibisPaint'?'Uses imported size and opacity with a BlankCanvas tip and pressure response.':preset.name;
    paintSample();
  }
  code.onchange=selectPreset;base.onchange=paintSample;
  results.append(formField('Brush preset',code),formField('Brush engine',base),label,details,sample,
    button('Save brush',()=>{
      const key=base.value;
      saveCustomBrush(id(),{name:preset.name,desc:'Imported from '+preset.source,base:key,icon:brushes[key].icon,
        size:clamp(preset.size,1,brushSizeLimit(key)),opacity:preset.opacity,tip:preset.tip,rough:preset.rough});
    },'check','primary'));
  selectPreset();
}

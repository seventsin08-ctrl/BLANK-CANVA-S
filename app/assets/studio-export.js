'use strict';

const numberedArtwork=new WeakMap();
const numberedOperationLists=new WeakSet();
let artworkSequence=0;
function numberArtworkEdits(item){
  for(const layer of item.layers){
    const previous=numberedArtwork.get(layer),ops=layer.ops;
    if(previous===ops)continue;
    if(numberedOperationLists.has(ops)){numberedArtwork.set(layer,ops);continue;}
    const append=previous?.length&&ops.length>=previous.length&&ops[previous.length-1]===previous.at(-1)&&
      ops[0]===previous[0];
    const start=append?previous.length:0;
    for(let i=start;i<ops.length;i++){
      const op=ops[i];
      if(op.seq)artworkSequence=Math.max(artworkSequence,op.seq);
      else op.seq=artworkSequence=Math.max(Date.now()*1000,artworkSequence+1);
    }
    numberedArtwork.set(layer,ops);
    numberedOperationLists.add(ops);
  }
}
function exportSnapshot(item){
  return item===project?snapshot():{...item,layers:item.layers.map(layer=>({...layer}))};
}
function paperForExport(item){
  return item.paper?.color&&item.paper.color!=='theme'?item.paper.color:
    getComputedStyle(document.documentElement).getPropertyValue('--paper').trim()||'#ffffff';
}
function blobFromCanvas(canvas,mime='image/png',quality=.91){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(blob)resolve(blob);else reject(Error('Could not encode the artwork.'));
  },mime,quality));
}
function saveStudioFile(blob,name,message){
  if(window.AndroidStudio){
    blobSource(blob).then(src=>window.AndroidStudio.saveFile(name,blob.type,src.split(',')[1]))
      .catch(()=>showToast('Could not prepare this file.'));
  }else{downloadFile(blob,name);showToast(message);}
}
function exportSize(item,limit=4096,area=10000000){
  const bounds=exportBounds(item),w=bounds[2]-bounds[0],h=bounds[3]-bounds[1];
  const scale=Math.min(1,limit/Math.max(w,h),Math.sqrt(area/(w*h)));
  return {bounds,scale,w:Math.ceil(w*scale),h:Math.ceil(h*scale)};
}
async function renderExport(item,transparent=false){
  await loadArtworkImages(item.layers.filter(layer=>layer.visible));
  const {bounds,scale,w,h}=exportSize(item),out=makeBuffer(w,h);
  compositeArtwork(out,item,bounds,scale,transparent?null:paperForExport(item),makeBuffer(1,1));
  return out;
}
async function shareArtwork(original){
  const item=exportSnapshot(original),name=fileStem(item.title)+'.png';
  try{
    const blob=await blobFromCanvas(await renderExport(item));
    if(window.AndroidStudio?.shareImage){
      const src=await blobSource(blob);window.AndroidStudio.shareImage(name,src.split(',')[1]);return;
    }
    const file=new File([blob],name,{type:blob.type});
    if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:item.title});return;}
    downloadFile(blob,name);showToast('PNG saved for sharing.');
  }catch(error){if(error.name!=='AbortError')showToast('Could not share the canvas.');}
}

function psdWriter(size){
  const bytes=new Uint8Array(size),view=new DataView(bytes.buffer);
  let offset=0;
  return {
    bytes,
    u8(value){view.setUint8(offset,value);offset++;},
    u16(value){view.setUint16(offset,value);offset+=2;},
    u32(value){view.setUint32(offset,value);offset+=4;},
    raw(data){bytes.set(data,offset);offset+=data.length;},
    text(value){for(let i=0;i<value.length;i++)bytes[offset++]=value.charCodeAt(i);}
  };
}
function psdLayerName(name){
  const latin=Array.from(name.slice(0,100),c=>c.charCodeAt(0)>255?'?':c).join('');
  const caption=psdWriter(Math.ceil((latin.length+1)/4)*4);
  caption.u8(latin.length);caption.text(latin);
  const unicode=psdWriter(16+name.length*2+(name.length%2)*2);
  unicode.text('8BIMluni');unicode.u32(4+name.length*2);
  unicode.u32(name.length);
  for(let i=0;i<name.length;i++)unicode.u16(name.charCodeAt(i));
  return [caption.bytes,unicode.bytes];
}
function psdPlanes(data,w,h,channels,left=0,top=0,right=w,bottom=h){
  const size=(right-left)*(bottom-top);
  return channels.map((channel)=>{
    const plane=new Uint8Array(size+(channels.length===4?2:0));
    let index=channels.length===4?2:0;
    for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)plane[index++]=data[(y*w+x)*4+channel];
    return plane;
  });
}
function psdLayerRecord(layer,g,w,h){
  const data=g.getImageData(0,0,w,h).data;
  let left=w,top=h,right=0,bottom=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!data[(y*w+x)*4+3])continue;
    left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
  }
  if(!right)left=top=0;
  const planes=psdPlanes(data,w,h,[0,1,2,3],left,top,right,bottom);
  const [caption,unicode]=psdLayerName(layer.name.slice(0,255));
  const record=psdWriter(58+8+caption.length+unicode.length);
  record.u32(top);record.u32(left);record.u32(bottom);record.u32(right);
  record.u16(4);
  for(let i=0;i<4;i++){record.u16(i===3?65535:i);record.u32(planes[i].length);}
  const blends={'source-over':'norm',multiply:'mul ',screen:'scrn',overlay:'over',darken:'dark',lighten:'lite',
    'color-burn':'idiv','linear-burn':'lbrn','darker-color':'dkCl','color-dodge':'div ','linear-dodge':'lddg',
    lighter:'lddg','lighter-color':'lgCl','soft-light':'sLit','hard-light':'hLit'};
  record.text('8BIM'+(blends[layer.blend]??'norm'));
  record.u8(Math.round(layer.opacity*255));record.u8(layer.clip?1:0);record.u8((layer.visible?0:2)|(layer.alphaLock?1:0));record.u8(0);
  record.u32(8+caption.length+unicode.length);
  record.u32(0);record.u32(0);record.raw(caption);record.raw(unicode);
  return {record:record.bytes,planes};
}
async function layeredPsd(item){
  if(item.layers.length>120)throw Error('PSD export supports up to 120 layers.');
  const {bounds,scale,w,h}=exportSize(item,4096,Math.floor(6800000/(item.layers.length+2)));
  const [x,y]=bounds,buffer=makeBuffer(w,h),g=buffer.getContext('2d',{willReadFrequently:true});
  const background=paperForExport(item);
  const records=[],adjusted=item.layers.some(layer=>layer.kind==='adjustment'&&layer.visible);
  await loadArtworkImages(item.layers);
  const out=makeBuffer(w,h);
  const configure=context=>context.setTransform(scale,0,0,scale,-x*scale,-y*scale);
  if(adjusted){
    compositeArtwork(out,item,bounds,scale,null,buffer);
    records.push(psdLayerRecord({name:'Rendered adjustments',opacity:1,visible:true},out.getContext('2d'),w,h));
  }
  for(const layer of [...item.layers].reverse()){
    resetContext(g,w,h);configure(g);renderLayer(g,layer,null);
    toneLayer(g,layer,w,h,configure);
    records.push(psdLayerRecord(adjusted?{...layer,visible:false}:layer,g,w,h));
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  resetContext(g,w,h);g.fillStyle=background;g.fillRect(0,0,w,h);
  configure(g);overlayPaper(g,item.paper??PAPER,x,y,w/scale,h/scale,false);
  records.push(psdLayerRecord({name:'Paper',opacity:1,visible:true},g,w,h));
  compositeArtwork(out,item,bounds,scale,background,buffer);
  const composite=psdPlanes(out.getContext('2d').getImageData(0,0,w,h).data,w,h,[0,1,2]);
  const layersBytes=records.map(({record})=>record);
  const channelBytes=records.flatMap(({planes})=>planes);
  const dataLength=2+[...layersBytes,...channelBytes].reduce((bytes,chunk)=>bytes+chunk.length,0);
  const padded=dataLength+dataLength%2;
  const header=psdWriter(42);
  header.text('8BPS');header.u16(1);header.raw(new Uint8Array(6));header.u16(3);
  header.u32(h);header.u32(w);header.u16(8);header.u16(3);
  header.u32(0);header.u32(0);header.u32(8+padded);header.u32(padded);
  const count=psdWriter(2);count.u16(records.length);
  return new Blob([header.bytes,count.bytes,...layersBytes,...channelBytes,new Uint8Array(dataLength%2+6),...composite],
    {type:'image/vnd.adobe.photoshop'});
}
async function exportPsd(original){
  try{
    const item=exportSnapshot(original);showToast('Preparing layered PSD…');
    saveStudioFile(await layeredPsd(item),fileStem(item.title)+'.psd','Layered PSD exported.');
  }catch(error){showToast(error.message||'Could not export a PSD.');}
}

async function timelineFor(original){
  const item=exportSnapshot(original);
  await loadArtworkImages(item.layers.filter(layer=>layer.visible));
  const events=[];
  item.layers.forEach((layer,index)=>{
    if(layer.visible)for(const op of layer.ops)events.push({index,op});
  });
  events.sort((a,b)=>(a.op.seq??0)-(b.op.seq??0));
  return {item,events};
}
function timelinePainter(out,timeline){
  const {item,events}=timeline,{bounds}=exportSize(item);
  const [x,y,right,bottom]=bounds,w=out.width,h=out.height;
  const sx=w/(right-x),sy=h/(bottom-y);
  const g=out.getContext('2d'),layers=new Map();
  let cursor=0;
  function layerCanvas(layer){
    const raster=makeBuffer(w,h),p=raster.getContext('2d');
    p.setTransform(sx,0,0,sy,-x*sx,-y*sy);
    if(layer.sample)p.drawImage(studyBitmap(layer.sample),0,0);
    return p;
  }
  return fraction=>{
    const end=Math.round(clamp(fraction,0,1)*events.length);
    if(end<cursor){layers.clear();cursor=0;}
    while(cursor<end){
      const {index,op}=events[cursor++];
      if(!layers.has(index))layers.set(index,layerCanvas(item.layers[index]));
      drawOp(layers.get(index),op);
    }
    resetContext(g,w,h);
    const configure=p=>p.setTransform(sx,0,0,sy,-x*sx,-y*sy);
    const paperArea=[x,y,right-x,bottom-y],background=paperForExport(item);
    if(needsLayerComposite(item.layers)){
      const empty=makeBuffer(w,h);
      compositeLayerStack(out,item.layers,layer=>{
        const index=item.layers.indexOf(layer);
        if(!layers.has(index)&&layer.sample)layers.set(index,layerCanvas(layer));
        return layers.get(index)?.canvas??empty;
      },configure);
      paintExportPaper(g,item.paper,configure,background,paperArea,true);
      return;
    }
    paintExportPaper(g,item.paper,configure,background,paperArea);
    item.layers.forEach((layer,index)=>{
      if(!layer.visible)return;
      if(!layers.has(index)&&layer.sample)layers.set(index,layerCanvas(layer));
      if(!layers.has(index))return;
      g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;
      g.drawImage(layers.get(index).canvas,0,0);
    });
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  };
}
function videoCanvas(item){
  const {w,h}=exportSize(item,540,290000);
  return makeBuffer(Math.max(16,w-w%2),Math.max(16,h-h%2));
}
function showTimeline(original){
  const page=document.createElement('div'),canvas=videoCanvas(original),slider=range(0,100,0);
  page.className='timeline-view';
  slider.setAttribute('aria-label','Time-lapse position');
  canvas.setAttribute('aria-label','Time-lapse artwork preview');
  const progress=document.createElement('p');progress.textContent='Loading drawing steps…';progress.setAttribute('role','status');
  page.append(canvas,slider,progress);
  const play=button('Play',()=>{},'play'),save=button('Save time-lapse (MP4)',()=>exportTimeline(original),'download');
  play.disabled=slider.disabled=true;
  dialog('Drawing time-lapse',[page,play,save]);
  timelineFor(original).then(timeline=>{
    if(!page.isConnected)return;
    const paint=timelinePainter(canvas,timeline);
    progress.textContent=timeline.events.length?timeline.events.length+' drawing steps':'This canvas has no drawing steps yet.';
    play.disabled=slider.disabled=!timeline.events.length;
    paint(0);
    let animation=0,playing=false;
    function stop(){
      cancelAnimationFrame(animation);playing=false;play.lastChild.textContent='Play';
    }
    slider.oninput=()=>{stop();paint(slider.value/100);};
    play.onclick=()=>{
      if(playing){stop();return;}
      const duration=clamp(timeline.events.length*100,2400,12000);
      const offset=slider.value>=100?0:slider.value/100,started=performance.now();
      playing=true;play.lastChild.textContent='Pause';
      const next=time=>{
        if(!page.isConnected||!$('dialog').open){stop();return;}
        const progress=Math.min(1,offset+(time-started)/duration);
        slider.value=progress*100;paint(progress);
        if(progress<1)animation=requestAnimationFrame(next);else stop();
      };
      animation=requestAnimationFrame(next);
    };
  }).catch(()=>{progress.textContent='Could not load this time-lapse.';});
}

let exportingVideo=false;
async function exportTimeline(original){
  if(exportingVideo)return;
  exportingVideo=true;
  const status=document.createElement('p');status.textContent='Preparing drawing steps…';status.setAttribute('role','status');
  const bar=document.createElement('progress');bar.max=1;
  let canceled=false;
  const cancel=button('Cancel export',()=>{canceled=true;closeDialog();},'close');
  dialog('Saving time-lapse',[status,bar,cancel]);
  try{
    const timeline=await timelineFor(original);
    if(!timeline.events.length){closeDialog();showToast('Draw something before saving a time-lapse.');return;}
    const out=videoCanvas(timeline.item),paint=timelinePainter(out,timeline);
    const frameCount=clamp(timeline.events.length*2,20,80),fps=8;
    const name=fileStem(timeline.item.title)+'-timelapse.mp4';
    const refresh=i=>{
      if(canceled||!status.isConnected||!$('dialog').open)throw Error('cancel');
      bar.value=i/frameCount;status.textContent='Rendering frame '+Math.min(frameCount,i+1)+' of '+frameCount;
    };
    if(window.AndroidStudio?.startTimelapse){
      let started=false;
      try{
        started=window.AndroidStudio.startTimelapse(out.width,out.height,fps);
        if(started){
          for(let i=0;i<frameCount;i++){
            refresh(i);paint(i/(frameCount-1));
            const src=await blobSource(await blobFromCanvas(out));
            if(!window.AndroidStudio.addTimelapseFrame(src.split(',')[1]))throw Error('Could not encode a video frame.');
          }
          closeDialog();window.AndroidStudio.finishTimelapse(name);started=false;
          return;
        }
      }finally{if(started)window.AndroidStudio.cancelTimelapse();}
    }
    {
      const mime=['video/mp4;codecs=avc1.42001f','video/mp4'].find(type=>window.MediaRecorder?.isTypeSupported(type));
      if(!mime)throw Error('MP4 export is unavailable in this browser.');
      paint(0);
      const stream=out.captureStream(fps),recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:1600000}),chunks=[];
      const done=new Promise(resolve=>{
        recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
        recorder.onstop=()=>resolve(new Blob(chunks,{type:'video/mp4'}));
      });
      recorder.start();
      try{
        for(let i=0;i<frameCount;i++){
          refresh(i);paint(i/(frameCount-1));
          await new Promise(resolve=>setTimeout(resolve,1000/fps));
        }
      }finally{recorder.stop();stream.getTracks().forEach(track=>track.stop());}
      const blob=await done;
      if(!blob.size)throw Error('Could not encode this time-lapse.');
      closeDialog();saveStudioFile(blob,name,'Time-lapse exported.');
    }
  }catch(error){
    if(error.message!=='cancel'){if(status.isConnected)closeDialog();showToast(error.message||'Could not save this time-lapse.');}
  }finally{exportingVideo=false;}
}

function showFileLocations(){
  const android=window.AndroidStudio;
  const rows=[
    ['Save folder','export','Android file picker'],
    ['Import folder path','import','Android file picker']
  ];
  const content=rows.map(([label,kind,fallback])=>{
    const row=document.createElement('div'),title=document.createElement('strong'),path=document.createElement('p');
    row.className='file-location';title.textContent=label;
    path.textContent=android?.folderPath?android.folderPath(kind)||fallback:
      (kind==='export'?'Browser downloads':'Choose a location in the file picker');
    row.append(title,path);
    if(android?.chooseFolder)row.append(button('Change '+(kind==='export'?'save':'import')+' folder',
      ()=>android.chooseFolder(kind),'folder'),button('Use file picker',()=>{android.clearFolder(kind);showFileLocations();},'close'));
    return row;
  });
  dialog('File locations',content);
}
window.blankCanvasFolderChanged=()=>{if($('dialog').open&&$('dialogTitle').textContent==='File locations')showFileLocations();};

function showArtworkDetails(item){
  const description=document.createElement('p'),date=new Date(item.revised),paper=item.paper??PAPER;
  const lines=[paper.width+' × '+paper.height+' px',item.surface==='fixed'?'Fixed paper':'Infinite canvas',
    item.layers.length+' '+(item.layers.length===1?'layer':'layers')];
  if(Number.isFinite(date.getTime()))lines.push('Edited '+date.toLocaleDateString());
  description.textContent=lines.join(' · ');
  const canvas=makeBuffer(1,1);canvas.className='artwork-details-preview';
  canvas.setAttribute('aria-label','Artwork preview');
  dialog(item.title,[canvas,description,button('Play time-lapse',()=>showTimeline(item),'play'),
    button('Save image or PSD',()=>showExport(item),'export'),button('Share artwork',()=>{closeDialog();shareArtwork(item);},'share')]);
  drawThumbnail(canvas,item).catch(()=>{});
}

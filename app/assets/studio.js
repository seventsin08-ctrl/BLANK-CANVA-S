'use strict';

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const icons = {
  pencil:'<path d="m15 4 5 5M4 20l4-.8L20.3 7a2 2 0 0 0-3-3L5 16z"/>',
  eraser:'<path d="m7 20-4-4a2 2 0 0 1 0-3L13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3l-9 9H7Zm1-12 8 8m-5 4h11"/>',
  line:'<path d="m5 19 14-14"/><circle cx="4" cy="20" r="1.3"/><circle cx="20" cy="4" r="1.3"/>',
  square:'<rect x="5" y="5" width="14" height="14" rx="1.5"/>',
  circle:'<ellipse cx="12" cy="12" rx="8" ry="6"/>',
  type:'<path d="M4 7V5h16v2M12 5v14m-4 0h8"/>',
  hand:'<path d="M8 13V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v6c0 4-2 6-6 6h-2c-3 0-5-2-7-5l-2-3a1.5 1.5 0 0 1 2-2z"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  undo:'<path d="m8 7-5 5 5 5m-5-5h12a5 5 0 0 1 5 5"/>',
  redo:'<path d="m16 7 5 5-5 5m5-5H9a5 5 0 0 0-5 5"/>',
  moon:'<path d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  export:'<path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/>',
  sliders:'<path d="M4 7h8m4 0h4M4 17h4m4 0h8"/><circle cx="14" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  eye:'<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/>',
  hidden:'<path d="m3 3 18 18M10 6a11 11 0 0 1 2-.2c6.4 0 10 6.2 10 6.2a16 16 0 0 1-3 3.3m-3 2a11 11 0 0 1-4 .7c-6.4 0-10-6-10-6a17 17 0 0 1 4-4.1"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 5-5 4 4 4-5 5 6"/><circle cx="15.5" cy="8" r="1"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  ruler:'<path d="m3 16 13-13 5 5L8 21zM7 12l2 2m2-6 2 2m2-6 2 2"/>',
  wash:'<path d="M12 3s6 6 6 11a6 6 0 0 1-12 0c0-5 6-11 6-11Zm-2 13c.4 1 1.3 1.5 2 1.5"/>',
  ink:'<path d="m12 3 7 9-2 7H7l-2-7 7-9Zm0 0v9"/><circle cx="12" cy="13" r="1.4"/>',
  marker:'<path d="m14 4 6 6-8 8H6v-6zM9 9l6 6m-9 3-2 2h5"/>'
};
const glyph = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
const brushes = {
  graphite:{name:'Graphite',desc:'Grainy pencil',icon:'pencil',size:6},
  charcoal:{name:'Charcoal',desc:'Soft, textured shading',icon:'pencil',size:17},
  ink:{name:'India Ink',desc:'Clean pressure taper',icon:'ink',size:8},
  watercolor:{name:'Watercolor',desc:'Translucent wash',icon:'wash',size:37},
  marker:{name:'Marker',desc:'Broad chisel tip',icon:'marker',size:23},
  pastel:{name:'Soft Pastel',desc:'Soft color and chalk grain',icon:'pencil',size:30},
  eraser:{name:'Eraser',desc:'Clear the active layer',icon:'eraser',size:26}
};
const customBrushes = Object.create(null);
const palette = ['#302e2a','#a94f35','#777f62','#486b7d','#9b7553','#f5edda','#c490b6','#99a8d6','#8eba9e'];
const id = () => Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const makeLayer = (name,extra={}) => ({id:id(),name,visible:true,opacity:1,blend:'source-over',ops:[],...extra});
function makeProject(sample=false) {
  const layers = [makeLayer('Drawing')];
  if (sample) layers.unshift(makeLayer('Pavilion reference',{sample:true}));
  return {id:id(),title:sample?'Pavilion Study':'Untitled sketch',layers,active:layers.at(-1).id,guide:'off',surface:'fixed',snap:false,symmetry:false,objects:[],selectedObject:null,camera:'perspective',light:-38,overlay:true,mode:'2d',revised:Date.now()};
}

const cv = $('canvas'), ctx = cv.getContext('2d', {alpha:true});
const views = new Map(), paperLayers=new Map(), activePaperLayer=new Map(), imageCache = new Map();
let imageRevision=0;
const sampleCanvas = document.createElement('canvas');
sampleCanvas.width=PAPER.width; sampleCanvas.height=PAPER.height;
pavilion(sampleCanvas.getContext('2d'));
let project = makeProject(true), tool='brush', brush='graphite', color=palette[0], inkSize=6, opacity=1;
let undo=[], redo=[], drawPending=false, gesture=null, preview=null, toastTimer, saveTimer;
let width=1,height=1,dpr=1, zoom=1, rotation=0, panX=0, panY=0, fit=1, measure=false;
let database, persistence=true, loaded=false;
const touchPoints=new Map();
const inSpace=()=>project.mode==='3d'&&project.space==='view';
const inShapes=()=>project.mode==='3d'&&!inSpace();
const defaultOrbit=()=>({yaw:-18,tilt:54,grid:true});
const spatialTool=()=>project.drawing3d??'volume';
const spatialSettings=()=>project.spatial??{plane:'floor',offset:0,rise:125};
const isSpatial=op=>op.type==='spaceStroke'||op.type==='spacePaint';
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let cameraMotion=null;
const orbitSettings=()=>project.orbit??defaultOrbit();
const touchOrigins=new Map();
const TOUCH_TAP_SLOP=10;
const TOUCH_TAP_TIME=320;
const selectedLayer = () => project.layers.find(layer=>layer.id===project.active) ?? project.layers.at(-1);
const activeObject = () => project.objects.find(object=>object.id===project.selectedObject);
const configBrush = k => customBrushes[k]??brushes[k]??brushes.graphite;
const clamp = (n, min, max) => Math.min(max,Math.max(min,n));
const position = () => ({scale:fit*zoom,x:width/2+panX,y:height/2+panY,angle:project.mode==='2d'?rotation:0});
function toPaper(local) {
  const pos=position();
  const cos=Math.cos(pos.angle),sin=Math.sin(pos.angle);
  const x=(local.x-pos.x)/pos.scale,y=(local.y-pos.y)/pos.scale;
  return {x:x*cos+y*sin+PAPER.width/2,y:y*cos-x*sin+PAPER.height/2,p:local.p??.65};
}
function drawingPoint(local) {
  const point=toPaper(local);
  if(!inSpace())return point;
  return {...backProjectOrbit(orbitCamera(orbitSettings()),point.x,point.y),p:point.p};
}
function toScreen(p) {
  const pos=position();
  const cos=Math.cos(pos.angle),sin=Math.sin(pos.angle);
  const x=(p.x-PAPER.width/2)*pos.scale,y=(p.y-PAPER.height/2)*pos.scale;
  return {x:x*cos-y*sin+pos.x,y:x*sin+y*cos+pos.y};
}
function transform(g, ratio, pos) {
  const cos=Math.cos(pos.angle)*pos.scale*ratio,sin=Math.sin(pos.angle)*pos.scale*ratio;
  g.setTransform(cos,sin,-sin,cos,
    ratio*pos.x-cos*PAPER.width/2+sin*PAPER.height/2,
    ratio*pos.y-sin*PAPER.width/2-cos*PAPER.height/2);
}
function resetContext(g,w,h) {
  g.setTransform(1,0,0,1,0,0);
  g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,w,h);
}
function onCanvasResize(){
  const rect=cv.getBoundingClientRect();
  width=Math.max(1,rect.width); height=Math.max(1,rect.height);
  dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/(width*height)));
  cv.width=Math.round(width*dpr); cv.height=Math.round(height*dpr);
  fit=Math.max(.025,Math.min((width-(width<550?32:110))/PAPER.width,(height-(height<500?60:139))/PAPER.height));
  invalidate();
}
function showToast(str){
  $('toast').textContent=str; $('toast').hidden=false;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').hidden=true,2900);
}
function snapshot(){
  return {...project,inkColor:color,layers:project.layers.map(l=>({...l,ops:l.ops.slice()})),objects:project.objects.map(o=>({...o}))};
}
function history(){
  undo.push(snapshot()); if(undo.length>48)undo.shift();
  redo=[]; updateHistory();
}
function updateHistory(){ $('undo').disabled=!undo.length; $('redo').disabled=!redo.length; }
function restoreHistory(from,to) {
  if(!from.length)return;
  studioSound.play(from===undo?'undo':'redo');
  cancelGesture();
  to.push(snapshot());
  const {mode,space}=project;
  project={...from.pop(),mode,space};color=project.inkColor??palette[0];
  changed(); refreshUI();
}
function requestResult(request){
  return new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
}
function readProjects(){
  return database ? requestResult(database.transaction('projects').objectStore('projects').getAll()) : Promise.resolve([project]);
}
function saveNow(){
  clearTimeout(saveTimer);
  if(!database||!loaded)return;
  const tx=database.transaction('projects','readwrite');
  tx.objectStore('projects').put(project);
  tx.oncomplete=()=>{$('saveStatus').textContent='Saved on device';};
  tx.onerror=()=>{$('saveStatus').textContent='Save failed';showToast('Could not save to this device. Export a PNG to keep a copy.');};
}
function changed(){
  project.revised=Date.now();
  if(database){$('saveStatus').textContent='Saving…';clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,200);}
  invalidate();
}
function activePref(key,value){
  try{if(value!==undefined)localStorage.setItem(key,value);return localStorage.getItem(key);}catch{return null;}
}
function openStorage(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('blankcanvas-studio',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('projects',{keyPath:'id'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function initialize(){
  try{
    const savedBrushes=JSON.parse(activePref('customBrushes')||'{}');
    Object.assign(customBrushes,savedBrushes);
    database=await openStorage();
    const saved=await readProjects();
    project=saved.find(p=>p.id===activePref('projectId'))??saved.sort((a,b)=>b.revised-a.revised)[0]??project;
    activePref('projectId',project.id);
    color=project.inkColor??palette[0];
  }catch{
    persistence=false; $('saveStatus').textContent='Session only';
    showToast('Local storage is unavailable. Export your work before closing.');
  }finally{
    loaded=true;refreshUI();if(persistence)saveNow();
  }
}
function getBitmap(src) {
  if(!imageCache.has(src)){
    const bitmap=new Image();
    bitmap.onload=()=>{imageRevision++;invalidate();};
    bitmap.onerror=()=>showToast('A reference image could not be loaded.');
    imageCache.set(src,bitmap); bitmap.src=src;
  }
  return imageCache.get(src);
}

function strokeShape(g,op,points) {
  if (!points.length) return;
  const start=points[0], end=points.at(-1);
  g.save();g.strokeStyle=op.color;g.fillStyle=op.color;
  g.lineWidth=op.size;g.lineCap='round';g.lineJoin='round';g.globalAlpha=op.opacity;
  if(op.type==='text'){
    g.font=Math.max(18,op.size*3)+'px sans-serif';
    g.fillText(op.text,start.x,start.y,900);
  }else if(op.type==='line'){
    segment(g,start.x,start.y,end.x,end.y,op.color,op.size);
  }else if(op.type==='rect'){
    g.strokeRect(start.x,start.y,end.x-start.x,end.y-start.y);
  }else if(op.type==='ellipse'){
    g.beginPath();g.ellipse((end.x+start.x)/2,(end.y+start.y)/2,Math.abs(end.x-start.x)/2,Math.abs(end.y-start.y)/2,0,0,Math.PI*2);g.stroke();
  }else{
    const kind=op.brush;
    const random=randomSource(op.seed);
    if(kind==='eraser')g.globalCompositeOperation='destination-out';
    const widthAt=p=>op.size*(kind==='marker'? .9 : .32+1.03*p.p);
    if(kind==='graphite'||kind==='charcoal'||kind==='watercolor'||kind==='pastel'){
      const wool=kind==='watercolor';
      const charcoal=kind==='charcoal', pastel=kind==='pastel';
      g.globalAlpha=op.opacity*(wool?.075:pastel?.28:charcoal?.18:.38);
      for(let i=0;i<points.length;i++){
        const a=points[Math.max(0,i-1)],b=points[i],distance=Math.hypot(b.x-a.x,b.y-a.y);
        const steps=Math.max(1,Math.ceil(distance/Math.max(1,op.size*(wool?.23:.22))));
        for(let step=1;step<=steps;step++){
          const t=step/steps, x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,r=widthAt(b)/2;
          if(wool){
            const spread=r*(.8+random()*.32);
            g.beginPath();g.ellipse(x+(random()-.5)*r*.45,y+(random()-.5)*r*.45,spread,spread*.84,random(),0,Math.PI*2);g.fill();
          }else{
            const grains=pastel?18:charcoal?13:7;
            for(let j=0;j<grains;j++){
              const angle=random()*Math.PI*2, scatter=r*Math.sqrt(random());
              const size=(.45+random())*(pastel?2.5:charcoal?1.45:.95);
              g.fillRect(x+Math.cos(angle)*scatter,y+Math.sin(angle)*scatter,size,size);
            }
          }
        }
      }
    }else if(kind==='marker'){
      g.globalAlpha=1;
      g.beginPath();
      points.forEach((p,i)=>{
        const a=points[Math.max(0,i-1)], w=widthAt(p)*.47,h=w*.47;
        g.moveTo(a.x-w,a.y+h);g.lineTo(a.x+w,a.y-h);
        g.lineTo(p.x+w,p.y-h);g.lineTo(p.x+w+1,p.y-h+op.size*.47);
        g.lineTo(p.x-w+1,p.y+h+op.size*.47);g.lineTo(a.x-w+1,a.y+h+op.size*.47);g.closePath();
      });
      g.globalAlpha=op.opacity*.61;g.fill();
    }else{
      g.globalAlpha=op.opacity;
      g.beginPath();
      for(let i=0;i<points.length;i++){
        const p=points[i],a=points[Math.max(0,i-1)],r=widthAt(p)/2,r0=widthAt(a)/2;
        const angle=Math.atan2(p.y-a.y,p.x-a.x)+Math.PI/2,nx=Math.cos(angle),ny=Math.sin(angle);
        g.moveTo(p.x+r,p.y);g.arc(p.x,p.y,r,0,Math.PI*2);
        if(i>0){
          g.moveTo(a.x+nx*r0,a.y+ny*r0);g.lineTo(a.x-nx*r0,a.y-ny*r0);
          g.lineTo(p.x-nx*r,p.y-ny*r);g.lineTo(p.x+nx*r,p.y+ny*r);g.closePath();
        }
      }
      g.fill();
    }
  }
  g.restore();
}
function drawOp(g,op){
  if(isSpatial(op))return;
  if(op.type==='image'){
    const im=getBitmap(op.src);
    if(im.complete&&im.naturalWidth)g.drawImage(im,op.x,op.y,op.w,op.h);
    return;
  }
  strokeShape(g,op,op.points);
  if(op.mirror&&op.type!=='text')strokeShape(g,op,op.points.map(p=>({...p,x:PAPER.width-p.x})));
}
function renderLayer(g, layer, pending){
  if(layer.sample)g.drawImage(sampleCanvas,0,0);
  for(const op of layer.ops)drawOp(g,op);
  if(pending)drawOp(g,pending);
}
function guideLines(g, mode, rect, mirror){
  const [left,top,right,bottom]=rect;
  const center=PAPER.width/2, horizon=PAPER.height*.48;
  g.save();
  if(mode==='dots'){
    g.fillStyle='#6f695859';
    for(let x=Math.floor(left/50)*50;x<=right;x+=50)for(let y=Math.floor(top/50)*50;y<=bottom;y+=50){
      g.beginPath();g.arc(x,y,1.9,0,Math.PI*2);g.fill();
    }
  }else if(mode==='iso'){
    const pitch=58;
    for(let x=Math.floor(left/pitch)*pitch;x<=right;x+=pitch)segment(g,x,top,x,bottom,'#736a5540');
    for(const sign of [-1,1]) {
      const slope=sign/Math.sqrt(3);
      const start=Math.floor((top-Math.max(left*slope,right*slope))/49)*49;
      const end=bottom-Math.min(left*slope,right*slope);
      for(let a=start;a<=end;a+=49)segment(g,left,a+left*slope,right,a+right*slope,'#736a5540');
    }
  }else if(mode!=='off'){
    const points=vanishingPoints(mode);
    segment(g,left,horizon,right,horizon,'#a357456d',1.7);
    for(const [x,y] of points){
      for(let angle=0;angle<Math.PI*2-.01;angle+=Math.PI/16)segment(g,x,y,x+Math.cos(angle)*18000,y+Math.sin(angle)*18000,'#a357453e',1.1);
      g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fillStyle='#934e37';g.fill();
    }
  }
  if(mirror){
    g.setLineDash([8,7]);segment(g,center,top,center,bottom,'#52728595',1.6);
  }
  g.restore();
}
function vanishingPoints(mode) {
  const y=PAPER.height*.48;
  if(mode==='one')return [[700,y]];
  if(mode==='three')return [[145,y],[1255,y],[700,110]];
  return [[145,y],[1255,y]];
}
function invalidate(){
  if(drawPending)return;
  drawPending=true; requestAnimationFrame(()=>{drawPending=false;paint();});
}
function makeBuffer(w=PAPER.width,h=PAPER.height){
  const buffer=document.createElement('canvas');buffer.width=w;buffer.height=h;
  return buffer;
}
const planeTexture=makeBuffer(), lowerStack=makeBuffer(), upperStack=makeBuffer(), paperDraft=makeBuffer();
const screenDraft=makeBuffer(1,1), overflowBuffer=makeBuffer(1,1);
function sameSignature(a,b){
  return a?.length===b.length&&b.every((value,i)=>value===a[i]);
}
function layerBuffer(layer,raster,signature,configure,w,h){
  let buffer=raster.get(layer.id);
  if(!buffer){
    buffer=raster.size<9?makeBuffer(w,h):overflowBuffer;
    if(buffer!==overflowBuffer)raster.set(layer.id,buffer);
  }
  const stable=buffer.width===w&&buffer.height===h&&sameSignature(buffer.signature,signature);
  if(!stable||buffer.ops!==layer.ops||buffer.layerId!==layer.id){
    if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;}
    const g=buffer.getContext('2d');
    const append=stable&&buffer.layerId===layer.id&&layer.ops.length===buffer.ops?.length+1
      &&buffer.ops.every((op,i)=>layer.ops[i]===op);
    if(!append)resetContext(g,w,h);
    configure(g);
    if(append)drawOp(g,layer.ops.at(-1));
    else renderLayer(g,layer,null);
    buffer.signature=signature;buffer.ops=layer.ops;buffer.layerId=layer.id;
  }
  return buffer;
}
function layerImage(layer,raster,signature,configure,w,h,draft,pending){
  const buffer=layerBuffer(layer,raster,signature,configure,w,h);
  if(!pending)return buffer;
  if(draft.width!==w||draft.height!==h){draft.width=w;draft.height=h;}
  const g=draft.getContext('2d');
  resetContext(g,w,h);g.drawImage(buffer,0,0);
  configure(g);drawOp(g,pending);return draft;
}
const paperTransform=g=>g.setTransform(1,0,0,1,0,0);
function stackImage(stack,layers){
  const signature=[imageRevision,...layers.flatMap(layer=>[layer.id,layer.ops,layer.opacity,layer.sample])];
  if(sameSignature(stack.signature,signature))return stack;
  const g=stack.getContext('2d');resetContext(g,PAPER.width,PAPER.height);
  for(const layer of layers){
    g.globalAlpha=layer.opacity;
    g.drawImage(layerBuffer(layer,paperLayers,[imageRevision,layer.sample],paperTransform,PAPER.width,PAPER.height),0,0);
  }
  g.globalAlpha=1;stack.signature=signature;
  return stack;
}
function drawPaperLayers(g,includePreview=true){
  const layers=project.layers.filter(layer=>layer.visible);
  const live=new Set(layers.map(layer=>layer.id));
  for(const key of activePaperLayer.keys())if(key!==project.active||!live.has(key))activePaperLayer.delete(key);
  for(const key of paperLayers.keys())if(!live.has(key))paperLayers.delete(key);
  if(layers.every(layer=>layer.blend==='source-over')){
    const index=layers.findIndex(layer=>layer.id===project.active);
    if(index<0){g.drawImage(stackImage(lowerStack,layers),0,0);return;}
    const layer=layers[index];
    g.drawImage(stackImage(lowerStack,layers.slice(0,index)),0,0);
    g.globalAlpha=layer.opacity;
    g.drawImage(layerImage(layer,activePaperLayer,[imageRevision,layer.sample],paperTransform,PAPER.width,PAPER.height,
      paperDraft,includePreview&&preview?.layerId===layer.id?preview:null),0,0);
    g.globalAlpha=1;
    g.drawImage(stackImage(upperStack,layers.slice(index+1)),0,0);
    return;
  }
  for(const layer of layers){
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;
    const cache=layer.id===project.active?activePaperLayer:paperLayers;
    g.drawImage(layerImage(layer,cache,[imageRevision,layer.sample],paperTransform,PAPER.width,PAPER.height,
      paperDraft,includePreview&&preview?.layerId===layer.id?preview:null),0,0);
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
function prepareTexture(transparent=false,includePreview=true){
  const g=planeTexture.getContext('2d');
  const paperColor=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  const signature=[imageRevision,transparent,includePreview,orbitSettings().grid,paperColor,
    project.guide,project.symmetry,project.active,...project.layers.flatMap(l=>[l.id,l.ops,l.visible,l.opacity,l.blend,l.sample])];
  if(!preview&&sameSignature(planeTexture.signature,signature))return planeTexture;
  resetContext(g,PAPER.width,PAPER.height);
  if(!transparent){
    g.fillStyle=paperColor;g.fillRect(0,0,PAPER.width,PAPER.height);
  }
  if(orbitSettings().grid&&!transparent){
    for(let i=0;i<=12;i++)segment(g,0,i*PAPER.height/12,PAPER.width,i*PAPER.height/12,'#9a847740',1.4);
    for(let i=0;i<=18;i++)segment(g,i*PAPER.width/18,0,i*PAPER.width/18,PAPER.height,'#9a847740',1.4);
  }
  if(includePreview)guideLines(g,project.guide,[0,0,PAPER.width,PAPER.height],project.symmetry);
  drawPaperLayers(g,includePreview);
  planeTexture.signature=preview?null:signature;
  return planeTexture;
}
function visibleSpatial(includePreview=false){
  const entries=[];
  for(const layer of project.layers){
    if(!layer.visible)continue;
    for(const op of layer.ops)if(isSpatial(op))entries.push({op,opacity:layer.opacity});
    if(includePreview&&preview?.layerId===layer.id&&isSpatial(preview))
      entries.push({op:preview,opacity:layer.opacity});
  }
  const parents=new Set(entries.filter(({op})=>op.type==='spaceStroke').map(({op})=>op.id));
  return entries.filter(({op})=>op.type==='spaceStroke'||parents.has(op.parent));
}
function motionCamera(){
  if(!cameraMotion)return orbitSettings();
  const fraction=clamp((performance.now()-cameraMotion.start)/360,0,1);
  const blend=fraction*fraction*(3-2*fraction);
  const {from,to}=cameraMotion;
  if(fraction===1){cameraMotion=null;if(!inSpace())invalidate();return to;}
  invalidate();
  return {yaw:from.yaw+(to.yaw-from.yaw)*blend,tilt:from.tilt+(to.tilt-from.tilt)*blend,grid:to.grid};
}
function paintSpace(g,transparent=false,includePreview=true,settings=orbitSettings()){
  const camera=orbitCamera(settings);
  const surfaces=spatialSurfaces(camera,visibleSpatial(includePreview),project.light);
  const below=surfaces.filter(face=>face.height<-.5);
  if(!transparent){
    const outline=[[0,0],[PAPER.width,0],[PAPER.width,PAPER.height],[0,PAPER.height]].map(([x,y])=>{
      const [u,v]=projectOrbit(camera,x-PAPER.width/2,0,y-PAPER.height/2);
      return [u+7,v+15];
    });
    polygon(g,outline,'#71556b28');
  }
  if(below.length)drawForms(g,[],camera,project.light,null,below);
  g.save();
  if(below.length&&!transparent)g.globalAlpha=.78;
  drawOrientedPaper(g,prepareTexture(transparent,includePreview),camera);
  g.restore();
  drawForms(g,project.objects,camera,project.light,null,surfaces.filter(face=>face.height>=-.5));
}
function paint(){
  resetContext(ctx,cv.width,cv.height);
  const pos=position();
  const viewport=[{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}].map(toPaper);
  const fixed=project.surface==='fixed';
  const rect=fixed?[0,0,PAPER.width,PAPER.height]:[
    Math.min(...viewport.map(p=>p.x)),Math.min(...viewport.map(p=>p.y)),
    Math.max(...viewport.map(p=>p.x)),Math.max(...viewport.map(p=>p.y))
  ];
  ctx.save();transform(ctx,dpr,pos);
  if(inSpace()||cameraMotion){
    paintSpace(ctx,false,true,motionCamera());
    if(gesture?.measureEnd)paintMeasure(gesture.start,gesture.measureEnd);
    ctx.restore();return;
  }
  ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  if(fixed){
    ctx.shadowColor='#392e2455'; ctx.shadowOffsetY=5*pos.scale*dpr;ctx.shadowBlur=18*pos.scale*dpr;
    ctx.fillRect(0,0,PAPER.width,PAPER.height);ctx.shadowColor='transparent';
    ctx.beginPath();ctx.rect(0,0,PAPER.width,PAPER.height);ctx.clip();
  }else{
    ctx.fillRect(rect[0],rect[1],rect[2]-rect[0],rect[3]-rect[1]);
  }
  guideLines(ctx,project.guide,rect,project.symmetry&&project.mode==='2d');
  if(project.objects.length)drawForms(ctx,project.objects,project.camera,project.light,project.mode==='3d'?project.selectedObject:null);
  if(project.mode==='2d'||project.overlay){
    if(fixed&&(zoom<=2||gesture?.type==='pinch'||gesture?.type==='pan')){
      drawPaperLayers(ctx);
    }else{
      ctx.setTransform(1,0,0,1,0,0);
      const live=new Set(project.layers.filter(layer=>layer.visible).map(layer=>layer.id));
      for(const key of views.keys())if(!live.has(key))views.delete(key);
      const configure=g=>transform(g,dpr,pos);
      for(const layer of project.layers){
        if(!layer.visible)continue;
        const signature=[cv.width,cv.height,pos.scale,pos.x,pos.y,pos.angle,layer.sample,imageRevision];
        ctx.globalAlpha=layer.opacity;ctx.globalCompositeOperation=layer.blend;
        ctx.drawImage(layerImage(layer,views,signature,configure,cv.width,cv.height,screenDraft,
          preview?.layerId===layer.id?preview:null),0,0);
      }
      ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    }
  }
  if(gesture?.measureEnd)paintMeasure(gesture.start,gesture.measureEnd);
  ctx.restore();
}
function paintMeasure(a,b){
  const camera=inSpace()?orbitCamera(orbitSettings()):null;
  const positionOf=p=>{
    if(!camera)return toScreen(p);
    const [x,y]=projectOrbit(camera,p.x-PAPER.width/2,0,p.y-PAPER.height/2);
    return toScreen({x,y});
  };
  const start=positionOf(a),end=positionOf(b);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.setLineDash([5,5]);
  segment(ctx,start.x,start.y,end.x,end.y,'#a94f35',1.6);
  ctx.setLineDash([]);
  const value=Math.round(Math.hypot(b.x-a.x,b.y-a.y))+' px · '+Math.round(Math.atan2(a.y-b.y,b.x-a.x)*180/Math.PI)+'°';
  ctx.font='600 12px sans-serif'; const w=ctx.measureText(value).width+15;
  ctx.fillStyle='#302e2a';ctx.fillRect(end.x+7,end.y-29,w,22);ctx.fillStyle='#fff';ctx.fillText(value,end.x+14,end.y-14);
  $('statusLine').textContent=value;
}

function localPoint(event) {
  const rect=cv.getBoundingClientRect();
  return {x:event.clientX-rect.left,y:event.clientY-rect.top,p:event.pointerType==='pen'?clamp(event.pressure||.25,.08,1):.58};
}
function snapAt(p,start) {
  if(!project.snap)return p;
  if(project.guide==='iso'){
    const column=Math.round(p.x/58);
    return {...p,x:column*58,y:Math.round((p.y-column*58/Math.sqrt(3))/49)*49+column*58/Math.sqrt(3)};
  }
  if(start&&['one','two','three'].includes(project.guide)){
    const candidates=vanishingPoints(project.guide).map(([x,y])=>{
      const dx=x-start.x,dy=y-start.y;
      const f=((p.x-start.x)*dx+(p.y-start.y)*dy)/(dx*dx+dy*dy||1);
      return {...p,x:start.x+dx*f,y:start.y+dy*f};
    });
    return candidates.sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0];
  }
  return {...p,x:Math.round(p.x/50)*50,y:Math.round(p.y/50)*50};
}
function newOp(type,p){
  const profile=configBrush(brush);
  return {type,brush:tool==='eraser'?'eraser':(profile.base??brush),color,size:inkSize,opacity,mirror:project.symmetry,seed:Math.floor(Math.random()*1000000000),points:[p],layerId:selectedLayer().id};
}
function cancelGesture(){
  gesture=null;preview=null;touchPoints.clear();touchOrigins.clear();invalidate();
}
function updateViewIndicator(){
  const degrees=project.mode==='2d'?Math.round(rotation*180/Math.PI):0;
  $('zoomReadout').textContent=Math.round(100*zoom)+'%'+(degrees?' · '+degrees+'°':'');
}
function zoomAt(point,factor,destination=point,turn=0){
  const paper=toPaper(point);
  zoom=clamp(zoom*factor,.23,12);
  if(project.mode==='2d')rotation=Math.atan2(Math.sin(rotation+turn),Math.cos(rotation+turn));
  const after=toScreen(paper);
  panX+=destination.x-after.x;panY+=destination.y-after.y;
  updateViewIndicator();invalidate();
}
function resetView(){
  zoom=1;rotation=0;panX=0;panY=0;updateViewIndicator();invalidate();
}
function pinchInfo(){
  const [a,b]=[...touchPoints.values()];
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),
    angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
function hitObject(point) {
  const camera=project.camera;
  return project.objects.map(object=>{
    const [x,y,z]=cameraPoint(camera,object.x,object.sy/2,object.z);
    const [bottomX,bottomY]=cameraPoint(camera,object.x,0,object.z);
    const distance=Math.hypot((point.x-x)/Math.max(20,(object.sx+object.sz)/3),(point.y-y)/Math.max(25,Math.abs(bottomY-y)+Math.abs(bottomX-x)+object.sz*.32));
    return {object,z,distance};
  }).filter(hit=>hit.distance<1.2).sort((a,b)=>a.distance-b.distance||b.z-a.z)[0]?.object;
}
function spatialHit(local,strokes){
  const point=toPaper(local);
  return hitSpatialStroke(orbitCamera(orbitSettings()),point.x,point.y,strokes);
}
function beginSpatial(local,begin,erase){
  const strokes=visibleSpatial().filter(({op})=>op.type==='spaceStroke').map(({op})=>op);
  if(erase||spatialTool()==='paint'){
    const hit=spatialHit(local,strokes);
    if(!hit)return;
    if(erase){
      const layer=selectedLayer();
      if(!layer.ops.includes(hit.stroke)){showToast('Select the stroke’s layer to erase it.');return;}
      gesture={...begin,type:'eraseSpace',target:hit.stroke.id};
    }else{
      preview={...newOp('spacePaint',null),parent:hit.stroke.id,points:[[...hit.point,...hit.normal,local.p]]};
      gesture={...begin,type:'spacePaint',target:hit.stroke,last:local};
    }
    return;
  }
  const {plane,offset,rise}=spatialSettings(),point=toPaper(local);
  const world=sketchPlanePoint(orbitCamera(orbitSettings()),point.x,point.y,plane,offset);
  if(!world){showToast('Orbit the canvas to face the drawing plane.');return;}
  preview={...newOp('spaceStroke',null),id:id(),rise,points:[[...world,local.p,0]]};
  gesture={...begin,type:'spaceStroke',settings:{plane,offset}};
}
function sampleSpatial(local){
  if(gesture.type==='spacePaint'){
    const from=gesture.last;
    const steps=Math.min(18,Math.max(1,Math.ceil(Math.hypot(local.x-from.x,local.y-from.y)/3)));
    for(let i=1;i<=steps&&preview.points.length<1800;i++){
      const t=i/steps;
      const hit=spatialHit({x:from.x+(local.x-from.x)*t,y:from.y+(local.y-from.y)*t},[gesture.target]);
      if(hit&&Math.hypot(...sub3(hit.point,preview.points.at(-1)))>=Math.max(1,preview.size*.16))
        preview.points.push([...hit.point,...hit.normal,local.p]);
    }
    gesture.last=local;
    return;
  }
  const {plane,offset}=gesture.settings,point=toPaper(local);
  const world=sketchPlanePoint(orbitCamera(orbitSettings()),point.x,point.y,plane,offset);
  if(!world)return;
  const last=preview.points.at(-1),distance=Math.hypot(...sub3(world,last));
  if(distance<Math.max(2.5,preview.size*.19))return;
  preview.points.push([...world,local.p,last[4]+distance]);
}
cv.addEventListener('pointerdown',event=>{
  if(!loaded||event.button>1&&event.button!==5)return;
  if(cameraMotion){cameraMotion=null;invalidate();}
  if(gesture&&event.pointerType==='touch'&&gesture.pointerType==='pen')return;
  const local=localPoint(event), point=drawingPoint(local);
  if(event.pointerType==='touch') {
    const contact={...local,time:performance.now(),moved:false};
    touchOrigins.set(event.pointerId,contact);
    touchPoints.set(event.pointerId,local);
    cv.setPointerCapture(event.pointerId);
    if(gesture?.type==='pinch'){
      gesture.canUndo=false;
      gesture.pinch=touchPoints.size===2?pinchInfo():null;
      return;
    }
    if(touchPoints.size===2){
      const [first,second]=touchOrigins.values();
      const canUndo=!first.moved&&second.time-first.time<=180&&!gesture?.recorded;
      preview=null;
      gesture={type:'pinch',pinch:pinchInfo(),canUndo,started:first.time};
      invalidate();return;
    }
  }
  if(gesture)return;
  const spatial=inSpace()&&spatialTool()!=='paper'&&['brush','eraser'].includes(tool)&&!measure;
  if((inSpace()&&!spatial||project.mode==='2d'&&project.surface==='fixed')&&tool!=='pan'&&event.button!==1
    &&(point.x<0||point.y<0||point.x>PAPER.width||point.y>PAPER.height))return;
  if(!$('wheel').hidden)toggleWheel(false);
  cv.setPointerCapture(event.pointerId);
  const begin={id:event.pointerId,pointerType:event.pointerType,start:snapAt(point),local};
  if(tool==='pan'&&inSpace()&&event.button!==1)gesture={...begin,type:'orbit',last:local};
  else if(tool==='pan'||event.button===1)gesture={...begin,type:'pan',last:local};
  else if(inShapes()){
    const object=hitObject(point);
    if(object){
      project.selectedObject=object.id;gesture={...begin,type:'object',object,original:{...object},recorded:false};refreshObjects();invalidate();
    }else gesture={...begin,type:'pan',last:local};
  }else if(!selectedLayer().visible){showToast('Show this layer before drawing.');}
  else if(spatial){beginSpatial(local,begin,tool==='eraser'||event.button===5);invalidate();}
  else if(measure){gesture={...begin,type:'measure',measureEnd:snapAt(point)};}
  else if(tool==='text'){
    if(event.pointerType==='touch')gesture={...begin,type:'annotation'};
    else annotate(begin.start);
  }else{
    const type=tool==='brush'||tool==='eraser'?'stroke':tool;
    preview=newOp(type,type==='stroke'?point:begin.start);
    if(event.button===5)preview.brush='eraser';
    gesture={...begin,type:'draw'};invalidate();
  }
});
function annotate(point){
  askText('Add annotation','',text=>{
    if(!text)return;
    history();const layer=selectedLayer();layer.ops=[...layer.ops,{...newOp('text',point),text}];changed();
  });
}
function trackTouch(event){
  const origin=touchOrigins.get(event.pointerId);
  if(!origin)return;
  const point=localPoint(event);
  if(Math.hypot(point.x-origin.x,point.y-origin.y)>TOUCH_TAP_SLOP)origin.moved=true;
  touchPoints.set(event.pointerId,point);
  return origin;
}
cv.addEventListener('pointermove',event=>{
  const origin=trackTouch(event);
  if(!gesture)return;
  if(gesture.type==='pinch'){
    if(!origin)return;
    if(origin.moved||performance.now()-gesture.started>TOUCH_TAP_TIME)gesture.canUndo=false;
    if(touchPoints.size===2&&!gesture.canUndo){
      const next=pinchInfo(), last=gesture.pinch??next;
      zoomAt(last,next.d/last.d,next,next.angle-last.angle);
      gesture.pinch=next;invalidate();
    }
    return;
  }
  if(event.pointerId!==gesture.id)return;
  const sample=localPoint(event), point=drawingPoint(sample);
  if(gesture.type==='pan'){
    panX+=sample.x-gesture.last.x;panY+=sample.y-gesture.last.y;gesture.last=sample;
  }else if(gesture.type==='orbit'){
    const current=orbitSettings();
    const yaw=(current.yaw+(sample.x-gesture.last.x)*.42+540)%360-180;
    const tilt=clamp(current.tilt-(sample.y-gesture.last.y)*.28,24,90);
    project.orbit={...current,yaw,tilt};
    gesture.last=sample;syncOrbit();
  }else if(gesture.type==='spaceStroke'||gesture.type==='spacePaint'){
    if(preview.points.length<1800)sampleSpatial(sample);
  }else if(inSpace()&&(!Number.isFinite(point.x)||point.x<0||point.x>PAPER.width||point.y<0||point.y>PAPER.height)){
    return;
  }else if(gesture.type==='measure'){
    gesture.measureEnd=snapAt(point,gesture.start);
  }else if(gesture.type==='object'){
    const deltaX=point.x-gesture.start.x,deltaY=point.y-gesture.start.y;
    if(!gesture.recorded&&Math.hypot(deltaX,deltaY)>3){history();gesture.recorded=true;}
    if(gesture.recorded){
      const {object,original}=gesture;
      if(project.camera==='top'){object.x=original.x+deltaX;object.z=original.z+deltaY;}
      else if(project.camera==='side')object.z=original.z+deltaX;
      else if(project.camera==='front')object.x=original.x+deltaX;
      else {object.x=original.x+.866*deltaX+deltaY;object.z=original.z-.5*deltaX+1.73*deltaY;}
    }
  }else if(preview){
    if(preview.type==='stroke'){
      const events=event.getCoalescedEvents?.()??[];
      for(const input of events.length?events:[event]){
        const p=drawingPoint(localPoint(input)),last=preview.points.at(-1);
        if(inSpace()&&(p.x<0||p.x>PAPER.width||p.y<0||p.y>PAPER.height))continue;
        if(Math.hypot(p.x-last.x,p.y-last.y)>.3)preview.points.push(p);
      }
    }else{
      preview.points[1]=snapAt(point,preview.type==='line'?gesture.start:undefined);
    }
  }
  invalidate();
});
function finishPointer(event,canceled=false) {
  const contact=trackTouch(event);
  touchPoints.delete(event.pointerId);
  touchOrigins.delete(event.pointerId);
  if(!gesture)return;
  if(gesture.type==='pinch'){
    if(!contact)return;
    if(canceled||contact.moved)gesture.canUndo=false;
    if(touchPoints.size===2)gesture.pinch=pinchInfo();
    if(touchPoints.size===0){
      const undoTap=gesture.canUndo&&performance.now()-gesture.started<=TOUCH_TAP_TIME;
      gesture=null;
      if(undoTap&&undo.length){restoreHistory(undo,redo);showToast('Last edit undone.');}
      else invalidate();
    }
    return;
  }
  if(gesture.id!==event.pointerId)return;
  if(gesture.type==='annotation'&&!canceled&&!contact?.moved)annotate(gesture.start);
  if(gesture.type==='eraseSpace'&&!canceled&&!contact?.moved){
    history();
    for(const layer of project.layers)layer.ops=layer.ops.filter(op=>op.id!==gesture.target&&op.parent!==gesture.target);
    changed();
  }
  if(preview&&!canceled){
    const layer=project.layers.find(l=>l.id===preview.layerId);
    if(layer&&isSpatial(preview)){
      if(preview.points.length<1800)sampleSpatial(localPoint(event));
      history();layer.ops=[...layer.ops,preview];changed();studioSound.play('sketch');
    }else if(layer){
      let endpoint=drawingPoint(localPoint(event));
      if(inSpace()&&(endpoint.x<0||endpoint.x>PAPER.width||endpoint.y<0||endpoint.y>PAPER.height))
        endpoint=preview.points.at(-1);
      if(preview.type==='stroke'){
        const last=preview.points.at(-1);
        if(Math.hypot(endpoint.x-last.x,endpoint.y-last.y)>.3)preview.points.push({...endpoint,p:last.p});
      }else preview.points[1]=snapAt(endpoint,preview.type==='line'?gesture.start:undefined);
      history();layer.ops=[...layer.ops,preview];changed();studioSound.play('sketch');
    }
  }
  if(gesture.type==='orbit'||gesture.type==='object'&&gesture.recorded)changed();
  gesture=null; preview=null; invalidate();
}
cv.addEventListener('pointerup',event=>finishPointer(event));
cv.addEventListener('pointercancel',event=>finishPointer(event,true));
cv.addEventListener('lostpointercapture',event=>finishPointer(event,true));
cv.addEventListener('contextmenu',event=>event.preventDefault());
cv.addEventListener('wheel',event=>{event.preventDefault();zoomAt(localPoint(event),Math.exp(-clamp(event.deltaY,-120,120)*.004));},{passive:false});

function button(label,action,symbol,cls='dialog-action') {
  const node=document.createElement('button');node.type='button';node.className=cls;
  if(symbol)node.insertAdjacentHTML('beforeend',glyph(symbol));
  if(label)node.append(document.createTextNode(label));
  node.addEventListener('click',action);return node;
}
function iconButton(label,symbol,action) {
  const node=button('',action,symbol,'icon');node.setAttribute('aria-label',label);node.title=label;return node;
}
function setPressed(node,value){node.setAttribute('aria-pressed',String(Boolean(value)));node.classList.toggle('active',Boolean(value));}
function selection(node,selected){node.classList.toggle('selected',selected);node.setAttribute('aria-pressed',String(selected));}
function dialog(title,content){
  $('dialogTitle').textContent=title;
  $('dialogBody').replaceChildren(...content);
  if(!$('dialog').open)$('dialog').showModal();
}
function closeDialog(){if($('dialog').open)$('dialog').close();}
function askText(title,initial,onSave,label='Save'){
  const input=document.createElement('input');input.value=initial;input.maxLength=140;input.setAttribute('aria-label',title);
  const done=()=>{const value=input.value.trim();if(!value){input.focus();return;}closeDialog();onSave(value);};
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();done();}});
  dialog(title,[input,button(label,done,null,'primary')]);
  input.focus();input.select();
}
function refreshLayers(){
  $('layers').replaceChildren();
  for(const layer of [...project.layers].reverse()){
    const row=document.createElement('div');row.className='layer-row'+(layer.id===selectedLayer().id?' active':'');
    const main=button('',()=>{project.active=layer.id;changed();refreshLayers();},null,'layer-main');
    main.setAttribute('aria-pressed',String(layer.id===selectedLayer().id));
    const thumb=document.createElement('span');thumb.className='layer-thumb';thumb.innerHTML=glyph(layer.sample||layer.ops.some(o=>o.type==='image')?'image':'layers');
    const label=document.createElement('span');label.className='layer-name';label.textContent=layer.name;
    main.append(thumb,label);main.title=layer.name;
    const visible=iconButton((layer.visible?'Hide ':'Show ')+layer.name,layer.visible?'eye':'hidden',()=>{
      history();layer.visible=!layer.visible;changed();refreshLayers();
    });
    row.append(main,visible);$('layers').append(row);
  }
}
function addLayer(layer) {
  history();project.layers.push(layer);project.active=layer.id;refreshLayers();changed();
}
function formField(label,control) {
  const node=document.createElement('label');node.className='field';node.append(label,control);return node;
}
function range(min,max,value) {
  const input=document.createElement('input');
  input.type='range';input.min=min;input.max=max;input.value=value;return input;
}
function selectFrom(entries,value){
  const select=document.createElement('select');
  for(const [key,label] of entries)select.add(new Option(label,key));
  select.value=value;return select;
}
function confirmAction(title,message,label,action){
  const detail=document.createElement('p');detail.textContent=message;
  dialog(title,[detail,button(label,()=>{closeDialog();action();},null,'primary'),button('Cancel',closeDialog)]);
}
function layerMenu(){
  const layer=selectedLayer();
  const position=project.layers.indexOf(layer);
  const alpha=range(0,100,Math.round(layer.opacity*100));
  continuous(alpha,()=>{layer.opacity=Number(alpha.value)/100;});
  const blend=selectFrom([['source-over','Normal'],['multiply','Multiply'],['screen','Screen'],['overlay','Overlay'],['darken','Darken'],['lighten','Lighten']],layer.blend);
  blend.onchange=()=>{history();layer.blend=blend.value;changed();};
  const move=direction=>{
    const next=position+direction;
    if(next<0||next>=project.layers.length)return;
    history();project.layers.splice(position,1);project.layers.splice(next,0,layer);
    changed();refreshLayers();closeDialog();
  };
  const up=button('Move up',()=>move(1));up.disabled=position===project.layers.length-1;
  const down=button('Move down',()=>move(-1));down.disabled=position===0;
  dialog(layer.name,[
    formField('Opacity',alpha),formField('Blend mode',blend),
    button('Rename',()=>askText('Rename layer',layer.name,name=>{history();layer.name=name;changed();refreshLayers();})),
    up,down,
    button('Delete layer',()=>confirmAction('Delete layer?',layer.name+' will be removed from this project.','Delete',()=>{
      history();
      project.layers.splice(position,1);
      if(!project.layers.length)project.layers.push(makeLayer('Drawing'));
      project.active=project.layers[Math.max(0,position-1)].id;changed();refreshLayers();
    }))
  ]);
}
function updateBrush(){
  const real=tool==='eraser'?'eraser':brush, profile=configBrush(real);
  $('brushPreview').className='instrument '+(profile.base??real);
  $('currentBrush').textContent=profile.name;$('brushName').textContent=profile.name;
  $('brushDescription').textContent=profile.desc;
  $('brushDot').style.background=tool==='eraser'?'#ddad9b':color;
  $('size').value=inkSize;$('sizeValue').value=inkSize+' px';
  $('opacity').value=Math.round(opacity*100);$('opacityValue').value=Math.round(opacity*100)+'%';
  for(const b of all('[data-color]'))selection(b,b.dataset.color===color);
  for(const b of all('[data-tool]'))selection(b,b.dataset.tool===tool);
  for(const b of all('[data-brush]'))selection(b,b.dataset.brush===real);
  $('palette').querySelector('input[type=color]').value=color;
  if(document.querySelector('.wheel-center'))document.querySelector('.wheel-center').textContent=profile.name;
  cv.style.cursor=tool==='pan'?'grab':'crosshair';
}
function chooseBrush(key){
  studioSound.play('select');
  const p=configBrush(key);
  if(key!=='eraser')brush=key;
  tool=key==='eraser'?'eraser':'brush';inkSize=p.size;
  opacity=p.opacity??1;measure=false;
  if(inShapes())setMode('2d');
  updateBrush();setPressed($('measure'),false);toggleWheel(false);closeDialog();
}
function chooseTool(next){
  if(tool==='eraser'&&next!=='eraser')inkSize=configBrush(brush).size;
  if(next==='eraser'&&tool!=='eraser')inkSize=brushes.eraser.size;
  if(inShapes()&&next!=='pan')setMode('2d');
  tool=next;measure=false;setPressed($('measure'),false);updateBrush();closeDialog();
}
function toggleWheel(open=$('wheel').hidden){
  $('wheel').hidden=!open;$('brushToggle').setAttribute('aria-expanded',String(open));
}
function setMode(mode){
  const wasView=inSpace();
  if(project.mode===mode&&(mode!=='3d'||wasView))return;
  studioSound.play('navigation');
  const current=motionCamera();
  cancelGesture();project.mode=mode;
  if(mode==='3d'){project.space='view';setPanel(false);}
  const flat={yaw:0,tilt:90,grid:current.grid};
  if(!reduceMotion.matches&&(wasView||inSpace()))
    cameraMotion={from:wasView?current:flat,to:inSpace()?orbitSettings():flat,start:performance.now()};
  else cameraMotion=null;
  changed();refreshUI();
}
function setPanel(open){
  $('studio').classList.toggle('panels-open',open);
  $('panelToggle').setAttribute('aria-expanded',String(open));
}
function continuous(input,change){
  let before=false;
  const commit=()=>{before=false;};
  input.addEventListener('input',()=>{if(!before){history();before=true;}change();changed();});
  input.addEventListener('change',commit);
  input.addEventListener('blur',commit);
}
function refreshObjects(){
  $('objects').replaceChildren();
  for(const [i,object] of project.objects.entries()){
    const row=button(object.type[0].toUpperCase()+object.type.slice(1)+' '+(i+1),()=>{
      project.selectedObject=object.id;changed();refreshObjects();
    },'cube','text-button object-row');
    setPressed(row,object.id===project.selectedObject);$('objects').append(row);
  }
  const object=activeObject();
  $('objectControls').hidden=!object;
  if(object)for(const input of all('[data-object]'))input.value=object[input.dataset.object];
}
function syncSpatial(){
  const spatial=spatialSettings();
  for(const button of all('[data-spatial]'))selection(button,button.dataset.spatial===spatialTool());
  $('spatialSettings').hidden=spatialTool()!=='volume';
  $('spatialPlane').value=spatial.plane;
  $('spatialOffset').value=spatial.offset;
  $('spatialOffsetLabel').textContent={floor:'Height',front:'Depth',side:'Side offset'}[spatial.plane];
  $('spatialOffsetValue').value=spatial.offset+' px';
  $('spatialRise').value=spatial.rise;$('spatialRiseValue').value=spatial.rise+' px';
}
function syncOrbit(){
  const orbit=orbitSettings();
  $('orbitYaw').value=orbit.yaw;$('orbitYawValue').value=Math.round(orbit.yaw)+'°';
  $('orbitTilt').value=orbit.tilt;$('orbitTiltValue').value=Math.round(orbit.tilt)+'°';
  setPressed($('viewGrid'),orbit.grid);
}
function refreshUI(){
  $('title').textContent=project.title;document.title=project.title+' · BlankCanvas';
  $('guide').value=project.guide;$('surface').value=project.surface;
  $('surfaceLabel').textContent=project.surface==='fixed'?'FIXED PAPER':'INFINITE CANVAS';
  $('footerSurface').textContent=project.surface==='fixed'?'1400 × 1000 px':'Infinite canvas';
  $('camera').value=project.camera;$('light').value=project.light;
  $('spatialTools').hidden=!inSpace();
  syncSpatial();
  $('sketchPanels').hidden=inShapes();$('formPanels').hidden=!inShapes();
  $('spaceTabs').hidden=project.mode!=='3d';$('panelSpaceTabs').hidden=project.mode!=='3d';$('viewPanel').hidden=!inSpace();
  for(const node of all('[data-space]'))selection(node,node.dataset.space===(project.space??'shapes'));
  const panButton=document.querySelector('[data-tool=pan]');
  panButton.title=inSpace()?'Orbit 3D canvas':'Pan canvas';
  panButton.setAttribute('aria-label',panButton.title);
  syncOrbit();
  for(const m of all('[data-mode]'))selection(m,m.dataset.mode===project.mode);
  setPressed($('snap'),project.snap);setPressed($('symmetry'),project.symmetry);
  setPressed($('measure'),measure);setPressed($('formOverlay'),project.overlay);
  refreshLayers();refreshObjects();updateHistory();updateBrush();updateViewIndicator();invalidate();
}

async function showProjects(){
  let list;
  try{list=await readProjects();}catch{showToast('Could not read saved projects.');return;}
  if(!list.some(p=>p.id===project.id))list.push(project);
  const rows=list.sort((a,b)=>b.revised-a.revised).map(p=>{
    const row=button(p.title,()=>switchProject(p),'layers');
    if(p.id===project.id){
      const label=document.createElement('small');label.textContent='Open';row.append(label);
    }
    return row;
  });
  dialog('Projects',[button('New blank project',()=>switchProject(makeProject()),'plus','primary'),...rows,
    button('New pavilion study',()=>switchProject(makeProject(true)),'image'),
    button('Distraction-free mode',()=>{closeDialog();toggleFocus();},'expand')]);
}
function switchProject(next){
  closeDialog();
  if(next.id===project.id)return;
  studioSound.play('open');
  cameraMotion=null;
  saveNow();cancelGesture();views.clear();paperLayers.clear();activePaperLayer.clear();
  project=next;color=project.inkColor??palette[0];activePref('projectId',project.id);undo=[];redo=[];measure=false;
  resetView();refreshUI();changed();saveNow();
}
function createBrush(){
  askText('Name your brush','',name=>{
    const key=id(),profile=configBrush(brush);
    customBrushes[key]={name,desc:'Custom brush',icon:profile.icon,base:profile.base??brush,size:inkSize,opacity};
    activePref('customBrushes',JSON.stringify(customBrushes));chooseBrush(key);
    showToast('Brush saved to your gallery.');
  },'Save brush');
}
function gallery(){
  toggleWheel(false);
  const rows=[...Object.entries(brushes),...Object.entries(customBrushes)].map(([key,profile])=>{
    const row=button('',()=>chooseBrush(key));
    const model=document.createElement('span');model.className='instrument '+(profile.base??key);
    const copy=document.createElement('span');copy.textContent=profile.name;
    const subtitle=document.createElement('small');subtitle.textContent=profile.desc;
    copy.append(subtitle);row.append(model,copy);return row;
  });
  dialog('Brush gallery',[...rows,button('Save current brush as preset',createBrush,'plus')]);
}
async function importImage(file){
  if(!file)return;
  if(!file.type.startsWith('image/')||file.size>30*1024*1024){showToast('Choose an image under 30 MB.');return;}
  const url=URL.createObjectURL(file);
  const picture=new Image();picture.src=url;
  try{
    await picture.decode();
    const limit=Math.min(1,1800/Math.max(picture.naturalWidth,picture.naturalHeight));
    const buffer=document.createElement('canvas');
    buffer.width=Math.max(1,Math.round(picture.naturalWidth*limit));buffer.height=Math.max(1,Math.round(picture.naturalHeight*limit));
    buffer.getContext('2d').drawImage(picture,0,0,buffer.width,buffer.height);
    const f=Math.min(1040/buffer.width,760/buffer.height),w=buffer.width*f,h=buffer.height*f;
    addLayer(makeLayer(file.name.replace(/\.[^.]+$/,'').slice(0,70)||'Reference image',
      {opacity:.65,ops:[{type:'image',src:buffer.toDataURL('image/webp',.9),w,h,x:(PAPER.width-w)/2,y:(PAPER.height-h)/2}]}));
    const layer=selectedLayer(), idx=project.layers.indexOf(layer);
    project.layers.splice(idx,1);project.layers.unshift(layer);
    const drawing=project.layers.findLast(l=>!l.sample&&!l.ops.some(op=>op.type==='image'));
    if(drawing)project.active=drawing.id;
    changed();refreshLayers();showToast('Reference added beneath your drawing.');
  }catch{showToast('This image could not be opened.');}
  finally{URL.revokeObjectURL(url);}
}
function exportBounds(){
  if(!inSpace()&&project.surface==='fixed')return [0,0,PAPER.width,PAPER.height];
  const bounds=[0,0,PAPER.width,PAPER.height];
  function extend(x,y,w=0,h=0){
    bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
    bounds[2]=Math.max(bounds[2],x+w);bounds[3]=Math.max(bounds[3],y+h);
  }
  if(inSpace()){
    const camera=orbitCamera(orbitSettings());
    for(const x of [-PAPER.width/2,PAPER.width/2])for(const z of [-PAPER.height/2,PAPER.height/2]){
      const [u,v]=projectOrbit(camera,x,0,z);
      extend(u-18,v-18,36,36);
    }
    for(const {op} of visibleSpatial()){
      const faces=op.type==='spaceStroke'?spatialMesh(op):spatialPaintFaces(op);
      for(const face of faces)for(const point of face){
        const [u,v]=projectOrbit(camera,...point);
        extend(u-8,v-8,16,16);
      }
    }
    for(const o of project.objects){
      for(const x of [-1,1])for(const y of [0,1])for(const z of [-1,1]){
        const [u,v]=projectOrbit(camera,o.x+x*Math.max(o.sx,o.sz),y*o.sy,o.z+z*Math.max(o.sx,o.sz));
        extend(u-18,v-18,36,36);
      }
    }
    return bounds;
  }
  if(project.mode==='2d'||project.overlay)for(const layer of project.layers){
    if(!layer.visible)continue;
    for(const op of layer.ops){
      if(isSpatial(op))continue;
      if(op.type==='image'){extend(op.x,op.y,op.w,op.h);continue;}
      const pad=op.size*2;
      for(const p of op.points){
        extend(p.x-pad,p.y-pad,pad*2,pad*2);
        if(op.type==='text')extend(p.x,p.y-pad,Math.min(900,op.text.length*op.size*2),pad*2);
        if(op.mirror)extend(PAPER.width-p.x-pad,p.y-pad,pad*2,pad*2);
      }
    }
  }
  for(const o of project.objects){
    for(const x of [-1,1])for(const y of [0,1])for(const z of [-1,1]){
      const p=cameraPoint(project.camera,o.x+x*Math.max(o.sx,o.sz),y*o.sy,o.z+z*Math.max(o.sx,o.sz));
      extend(p[0]-12,p[1]-12,24,24);
    }
  }
  return bounds;
}
function exportPng(transparent=false){
  try{
    const [left,top,right,bottom]=exportBounds(), w=right-left,h=bottom-top;
    const scale=Math.min(1,3840/Math.max(w,h));
    const out=document.createElement('canvas');out.width=Math.ceil(w*scale);out.height=Math.ceil(h*scale);
    const g=out.getContext('2d');
    if(!transparent){g.fillStyle='#fffcf5';g.fillRect(0,0,out.width,out.height);}
    const prepare=c=>c.setTransform(scale,0,0,scale,-left*scale,-top*scale);
    prepare(g);
    if(inSpace())paintSpace(g,transparent,false);
    else drawForms(g,project.objects,project.camera,project.light,null);
    g.setTransform(1,0,0,1,0,0);
    if(!inSpace()&&(project.mode==='2d'||project.overlay)){
      const buffer=document.createElement('canvas');buffer.width=out.width;buffer.height=out.height;
      const layerContext=buffer.getContext('2d');
      for(const layer of project.layers){
        if(!layer.visible)continue;
        resetContext(layerContext,out.width,out.height);prepare(layerContext);renderLayer(layerContext,layer,null);
        g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;g.drawImage(buffer,0,0);
      }
    }
    const filename=project.title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'blankcanvas';
    if(window.AndroidStudio){window.AndroidStudio.savePng(filename+'.png',out.toDataURL('image/png').split(',')[1]);}
    else out.toBlob(blob=>{
      if(!blob){showToast('Could not create the PNG.');return;}
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download=filename+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);window.studioShell?.trackExport();studioSound.play('save');showToast('PNG exported.');
    },'image/png');
  }catch{showToast('Could not create the PNG.');}
}

function toggleTheme(){
  const dark=document.documentElement.classList.toggle('dark');
  activePref('dark',dark?'yes':'no');$('theme').innerHTML=glyph(dark?'sun':'moon');invalidate();
  if(window.AndroidStudio)window.AndroidStudio.setDark(dark);
}
function toggleFocus(){
  const focused=document.body.classList.toggle('focus');
  focusExit.hidden=!focused;
  if(window.AndroidStudio)window.AndroidStudio.setFocus(focused);
}
function showExport(){
  studioSound.play('open');
  dialog('Export image',[
    button('PNG with paper',()=>{closeDialog();exportPng();},'export'),
    button('Transparent PNG',()=>{closeDialog();exportPng(true);},'export')
  ]);
}
function androidBack(){
  if($('dialog').open){closeDialog();return true;}
  if(document.body.classList.contains('focus')){toggleFocus();return true;}
  if(window.studioShell?.back())return true;
  if(!$('wheel').hidden){toggleWheel(false);return true;}
  if($('studio').classList.contains('panels-open')){setPanel(false);return true;}
  return false;
}
window.blankCanvasBack=androidBack;
window.blankCanvasExportStatus=success=>{
  if(success){window.studioShell?.trackExport();studioSound.play('save');}
  showToast(success?'PNG saved.':'Could not save the PNG.');
};

all('[data-icon]').forEach(node=>{
  node.innerHTML=glyph(node.dataset.icon);
  if(node.tagName==='BUTTON'&&node.getAttribute('aria-label')&&!node.title)node.title=node.getAttribute('aria-label');
});
const focusExit=iconButton('Exit distraction-free mode','expand',toggleFocus);
focusExit.classList.add('focus-exit','float');focusExit.hidden=true;$('workspace').append(focusExit);
for(const [i,[key,profile]] of Object.entries(brushes).entries()){
  const angle=(i/Object.keys(brushes).length)*2*Math.PI-Math.PI/2;
  const b=iconButton(profile.name,profile.icon,()=>chooseBrush(key));
  b.style.setProperty('--x',Math.round(Math.cos(angle)*75)+'px');
  b.style.setProperty('--y',Math.round(Math.sin(angle)*75)+'px');
  b.dataset.brush=key;$('wheel').append(b);
}
const wheelLabel=document.createElement('span');wheelLabel.className='wheel-center';$('wheel').append(wheelLabel);
for(const [i,hex] of palette.entries()){
  const b=iconButton(['Graphite black','Terracotta','Olive','Slate blue','Sepia','Ivory','Pastel rose','Periwinkle','Mint'][i],'circle',()=>{
    if(color!==hex){history();applyColor(hex);}
  });
  const swatch=document.createElement('i');swatch.style.setProperty('--swatch',hex);
  b.replaceChildren(swatch);b.classList.remove('icon');b.dataset.color=hex;$('palette').append(b);
}
const customColor=document.createElement('input');customColor.type='color';customColor.value=color;
customColor.setAttribute('aria-label','Custom brush color');
let pickingColor=false;
function applyColor(value){
  color=value;project.inkColor=value;updateBrush();changed();
}
customColor.oninput=()=>{
  if(customColor.value===color)return;
  if(!pickingColor){history();pickingColor=true;}
  applyColor(customColor.value);
};
customColor.onchange=()=>{pickingColor=false;};
customColor.onblur=()=>{pickingColor=false;};
const customLabel=document.createElement('label');customLabel.append(customColor);$('palette').append(customLabel);
all('[data-tool]').forEach(b=>b.addEventListener('click',()=>chooseTool(b.dataset.tool)));
all('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
all('[data-space]').forEach(button=>button.onclick=()=>{
  if((project.space??'shapes')===button.dataset.space)return;
  cancelGesture();project.space=button.dataset.space;cameraMotion=null;
  setPanel(!inSpace()&&window.innerWidth<=760);
  if(inSpace()&&!reduceMotion.matches)cameraMotion={from:{yaw:0,tilt:90},to:orbitSettings(),start:performance.now()};
  changed();refreshUI();
});
all('[data-spatial]').forEach(button=>button.onclick=()=>{
  cancelGesture();
  project.drawing3d=button.dataset.spatial;studioSound.play('select');
  if(tool!=='brush')chooseTool('brush');
  changed();syncSpatial();
});
$('coachSpace').onclick=()=>setPanel(!$('studio').classList.contains('panels-open'));
$('spatialPlane').onchange=()=>{
  project.spatial={...spatialSettings(),plane:$('spatialPlane').value,offset:0,
    rise:$('spatialPlane').value==='floor'?125:0};
  syncSpatial();changed();
};
for(const [node,key] of [['spatialOffset','offset'],['spatialRise','rise']]){
  $(node).oninput=()=>{project.spatial={...spatialSettings(),[key]:Number($(node).value)};syncSpatial();changed();};
}
for(const [id,key] of [['orbitYaw','yaw'],['orbitTilt','tilt']]){
  continuous($(id),()=>{
    project.orbit={...orbitSettings(),[key]:Number($(id).value)};
    syncOrbit();
  });
}
$('viewGrid').onclick=()=>{
  history();project.orbit={...orbitSettings(),grid:!orbitSettings().grid};syncOrbit();changed();
};
$('resetOrbit').onclick=()=>{
  history();project.orbit=defaultOrbit();resetView();syncOrbit();changed();
};
all('[data-form]').forEach(b=>b.addEventListener('click',()=>{
  history();const count=project.objects.length,type=b.dataset.form;
  const object={id:id(),type,x:(count%4)*130-85,z:Math.floor(count/4)*155-50,sx:200,sy:175,sz:190,angle:0,color:'#bf9774'};
  project.objects.push(object);project.selectedObject=object.id;tool='brush';
  changed();refreshObjects();updateBrush();
}));
for(const input of all('[data-object]'))continuous(input,()=>{
  const target=activeObject();if(target)target[input.dataset.object]=input.type==='color'?input.value:Number(input.value);
});
continuous($('light'),()=>{project.light=Number($('light').value);});
$('objectControls').addEventListener('input',invalidate);
$('deleteObject').onclick=()=>{
  if(!activeObject())return;
  history();project.objects=project.objects.filter(o=>o.id!==project.selectedObject);project.selectedObject=project.objects.at(-1)?.id??null;changed();refreshObjects();
};
$('camera').onchange=()=>{history();project.camera=$('camera').value;changed();};
$('formOverlay').onclick=()=>{history();project.overlay=!project.overlay;setPressed($('formOverlay'),project.overlay);changed();};
$('size').oninput=()=>{inkSize=Number($('size').value);$('sizeValue').value=inkSize+' px';};
$('opacity').oninput=()=>{opacity=Number($('opacity').value)/100;$('opacityValue').value=Math.round(opacity*100)+'%';};
$('brushToggle').onclick=()=>toggleWheel();
$('galleryBtn').onclick=gallery;
$('theme').onclick=toggleTheme;
$('focus').onclick=toggleFocus;
$('projects').onclick=showProjects;
$('title').onclick=()=>askText('Rename project',project.title,name=>{history();project.title=name;changed();refreshUI();});
$('undo').onclick=()=>restoreHistory(undo,redo);
$('redo').onclick=()=>restoreHistory(redo,undo);
$('newLayer').onclick=()=>addLayer(makeLayer('Layer '+(project.layers.length+1)));
$('layerOptions').onclick=layerMenu;
$('export').onclick=showExport;
$('closeDialog').onclick=closeDialog;
$('import').onclick=()=>$('imageFile').click();
$('imageFile').onchange=e=>{importImage(e.target.files[0]);e.target.value='';};
$('panelToggle').onclick=()=>setPanel(!$('studio').classList.contains('panels-open'));
$('closePanel').onclick=()=>setPanel(false);
$('zoomOut').onclick=()=>zoomAt({x:width/2,y:height/2},1/1.25);
$('zoomIn').onclick=()=>zoomAt({x:width/2,y:height/2},1.25);
$('zoomReadout').onclick=resetView;
$('guide').onchange=()=>{history();project.guide=$('guide').value;changed();};
$('surface').onchange=()=>{history();project.surface=$('surface').value;changed();refreshUI();};
$('snap').onclick=()=>{history();project.snap=!project.snap;setPressed($('snap'),project.snap);changed();};
$('symmetry').onclick=()=>{history();project.symmetry=!project.symmetry;setPressed($('symmetry'),project.symmetry);changed();};
$('measure').onclick=()=>{measure=!measure;if(measure)tool='line';setPressed($('measure'),measure);updateBrush();if(!measure)$('statusLine').textContent='';setPanel(false);};
$('mobileTools').onclick=()=>dialog('Drawing tools',[
  button('Ellipse',()=>{chooseTool('ellipse');setPanel(false);},'circle'),
  button('Annotation',()=>{chooseTool('text');setPanel(false);},'type')
]);
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&document.body.classList.contains('focus'))toggleFocus();
  if(document.body.classList.contains('portal'))return;
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)||$('dialog').open)return;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){
    event.preventDefault();event.shiftKey?restoreHistory(redo,undo):restoreHistory(undo,redo);
  }else if(!event.ctrlKey&&!event.metaKey&&!event.altKey){
    const lead={b:'brush',e:'eraser',l:'line',h:'pan'}[event.key.toLowerCase()];
    if(lead)chooseTool(lead);
  }
});
window.addEventListener('pagehide',()=>{if(saveTimer)saveNow();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)saveNow();});
new ResizeObserver(onCanvasResize).observe(cv);
if(activePref('dark')==='yes')toggleTheme();
refreshUI();const studioReady=initialize();

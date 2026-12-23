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
const coverColors = {
  ochre:['Ochre','#e9ac45'], blue:['Ink blue','#456581'], clay:['Clay','#cf765e'],
  sage:['Sage','#9eaa87'], lilac:['Lilac','#a495c1']
};
const coverFor=item=>Object.hasOwn(coverColors,item.cover)?item.cover:
  item.layers.some(layer=>layer.sample==='botanical')?'ochre':'blue';
const artworkTypes=['stroke','line','rect','ellipse','text','image'];
const id = () => Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const makeLayer = (name,extra={}) => ({id:id(),name,visible:true,opacity:1,blend:'source-over',ops:[],...extra});
function makeProject(sample=false) {
  const layers = [makeLayer('Drawing')];
  if (sample) layers.unshift(makeLayer('Botanical reference',{sample:'botanical'}));
  return {id:id(),title:sample?'Botanical Study':'Untitled sketch',layers,active:layers.at(-1).id,guide:'off',surface:'fixed',snap:false,symmetry:false,paper:{...PAPER,color:'theme'},revised:Date.now()};
}

const cv = $('canvas'), ctx = cv.getContext('2d', {alpha:true});
const views = new Map(), paperLayers=new Map(), activePaperLayer=new Map(), imageCache = new Map();
let imageRevision=0;
const sampleCanvas = document.createElement('canvas');
sampleCanvas.width=PAPER.width; sampleCanvas.height=PAPER.height;
pavilion(sampleCanvas.getContext('2d'));
const botanicalCanvas=document.createElement('canvas');
botanicalCanvas.width=PAPER.width;botanicalCanvas.height=PAPER.height;
botanical(botanicalCanvas.getContext('2d'));
let project = makeProject(), tool='brush', brush='graphite', color=palette[0], inkSize=6, opacity=1;
let undo=[], redo=[], drawPending=false, gesture=null, preview=null, toastTimer, saveTimer;
let width=1,height=1,dpr=1, zoom=1, rotation=0, panX=0, panY=0, fit=1, measure=false;
let database, loaded=false, draftProject=true;
const sessionProjects=new Map();
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let viewAnimation=0;
const canvasPaper=()=>project.paper??PAPER;
let retainedView=null;
let fingerDrawing=true;
const paperColor=()=>project.paper?.color&&project.paper.color!=='theme'?project.paper.color:getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
const touchPoints=new Map();
const touchOrigins=new Map();
const TOUCH_TAP_SLOP=10;
const TOUCH_TAP_TIME=320;
const selectedLayer = () => project.layers.find(layer=>layer.id===project.active) ?? project.layers.at(-1);
const configBrush = k => customBrushes[k]??brushes[k]??brushes.graphite;
const clamp = (n, min, max) => Math.min(max,Math.max(min,n));
const position = () => ({scale:fit*zoom,x:width/2+panX,y:height/2+panY,angle:rotation});
function toPaper(local) {
  const pos=position();
  const cos=Math.cos(pos.angle),sin=Math.sin(pos.angle);
  const x=(local.x-pos.x)/pos.scale,y=(local.y-pos.y)/pos.scale;
  return {x:x*cos+y*sin+canvasPaper().width/2,y:y*cos-x*sin+canvasPaper().height/2,p:local.p??.65};
}
function toScreen(p) {
  const pos=position();
  const cos=Math.cos(pos.angle),sin=Math.sin(pos.angle);
  const x=(p.x-canvasPaper().width/2)*pos.scale,y=(p.y-canvasPaper().height/2)*pos.scale;
  return {x:x*cos-y*sin+pos.x,y:x*sin+y*cos+pos.y};
}
function transform(g, ratio, pos) {
  const cos=Math.cos(pos.angle)*pos.scale*ratio,sin=Math.sin(pos.angle)*pos.scale*ratio;
  g.setTransform(cos,sin,-sin,cos,
    ratio*pos.x-cos*canvasPaper().width/2+sin*canvasPaper().height/2,
    ratio*pos.y-sin*canvasPaper().width/2-cos*canvasPaper().height/2);
}
function resetContext(g,w,h) {
  g.setTransform(1,0,0,1,0,0);
  g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,w,h);
}
function onCanvasResize(){
  const rect=cv.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const center=retainedView?.center??toPaper({x:width/2,y:height/2});
  if(retainedView){zoom=retainedView.zoom;rotation=retainedView.rotation;retainedView=null;}
  width=Math.max(1,rect.width); height=Math.max(1,rect.height);
  dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2600000/(width*height)));
  cv.width=Math.round(width*dpr); cv.height=Math.round(height*dpr);
  fit=Math.max(.025,Math.min((width-(width<550?32:110))/canvasPaper().width,(height-(height<500?60:139))/canvasPaper().height));
  const anchor=toScreen(center);panX+=width/2-anchor.x;panY+=height/2-anchor.y;
  updateViewIndicator();invalidate();
}
function showToast(str){
  $('toast').textContent=str; $('toast').hidden=false;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').hidden=true,2900);
}
function snapshot(){
  return {...project,inkColor:color,layers:project.layers.map(l=>({...l,ops:l.ops.slice()}))};
}
function history(){
  undo.push(snapshot()); if(undo.length>48)undo.shift();
  redo=[]; updateHistory();
}
function updateHistory(){
  $('undo').disabled=$('focusUndo').disabled=!undo.length;
  $('redo').disabled=$('focusRedo').disabled=!redo.length;
}
function restoreHistory(from,to) {
  if(!from.length)return;
  studioSound.play(from===undo?'undo':'redo');
  cancelGesture();
  to.push(snapshot());
  project=from.pop();color=project.inkColor??palette[0];
  changed();refreshUI();onCanvasResize();
}
function requestResult(request){
  return new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
}
async function readProjects(deleted=false){
  const records=database ? await requestResult(database.transaction('projects').objectStore('projects').getAll()) : [...sessionProjects.values()];
  return records.filter(item=>Boolean(item.deletedAt)===deleted).sort((a,b)=>b.revised-a.revised);
}
function updateCanvasRecord(key, update){
  if(!database){
    const next=update(sessionProjects.get(key));
    if(next)sessionProjects.set(key,JSON.parse(JSON.stringify(next)));
    return Promise.resolve(next);
  }
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('projects','readwrite'),store=tx.objectStore('projects');
    let next;
    const request=store.get(key);
    request.onsuccess=()=>{
      next=update(request.result);
      if(next)store.put(next);
    };
    tx.oncomplete=()=>resolve(next);
    tx.onabort=()=>reject(tx.error);
  });
}
function saveNow(){
  clearTimeout(saveTimer);saveTimer=null;
  if(!loaded||draftProject)return Promise.resolve();
  const item=snapshot();
  return updateCanvasRecord(item.id,current=>current?.deletedAt?null:item).then(()=>{
    if(project.id===item.id&&database&&!saveTimer)$('saveStatus').textContent='Saved on device';
  }).catch(()=>{
    if(project.id===item.id)$('saveStatus').textContent='Save failed';
    showToast('Could not save this canvas. Export a PNG to keep a copy.');
  });
}
function changed(){
  project.revised=Date.now();
  if(!draftProject){
    if(database)$('saveStatus').textContent='Saving…';
    clearTimeout(saveTimer);saveTimer=setTimeout(saveNow,200);
  }
  invalidate();
}
async function renameCanvas(item,name){
  if(item.id===project.id){
    history();project.title=name;changed();refreshUI();await saveNow();
  }else{
    await updateCanvasRecord(item.id,record=>record&&!record.deletedAt?{...record,title:name,revised:Date.now()}:null);
  }
}
async function setCanvasDeleted(item,deleted){
  if(item.id===project.id)await saveNow();
  await updateCanvasRecord(item.id,record=>{
    if(!record)return null;
    return {...record,deletedAt:deleted?Date.now():null,revised:Date.now()};
  });
  if(deleted&&item.id===project.id){
    clearTimeout(saveTimer);saveTimer=null;
    const next=(await readProjects())[0];
    activateCanvas(next??makeProject(),!next);
  }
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
function saveCanvasView(){
  if(draftProject||!cv.clientWidth||!cv.clientHeight)return;
  activePref('canvasView:'+project.id,JSON.stringify({center:toPaper({x:width/2,y:height/2}),zoom,rotation}));
}
function loadCanvasView(){
  retainedView=null;
  try{
    const saved=JSON.parse(activePref('canvasView:'+project.id));
    if(saved&&[saved.zoom,saved.rotation,saved.center?.x,saved.center?.y].every(Number.isFinite))
      retainedView={...saved,zoom:clamp(saved.zoom,.23,12)};
  }catch{}
}
function normalizeCanvas(item){
  return {...item,guide:['off','dots','grid'].includes(item.guide)?item.guide:'dots',
    paper:{...PAPER,color:'theme',...item.paper}};
}
async function initialize(){
  try{
    const savedBrushes=JSON.parse(activePref('customBrushes')||'{}');
    Object.assign(customBrushes,savedBrushes);
    database=await openStorage();
    const saved=await readProjects();
    const current=saved.find(item=>item.id===activePref('projectId'))??saved[0];
    if(current){project=normalizeCanvas(current);draftProject=false;loadCanvasView();}
    color=project.inkColor??palette[0];
  }catch{
    database=null;
    showToast('Local storage is unavailable. This session’s canvases can still be exported.');
  }finally{
    loaded=true;refreshUI();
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
  if(!artworkTypes.includes(op.type))return;
  if(op.type==='image'){
    const im=getBitmap(op.src);
    if(im.complete&&im.naturalWidth)g.drawImage(im,op.x,op.y,op.w,op.h);
    return;
  }
  strokeShape(g,op,op.points);
  if(op.mirror&&op.type!=='text')strokeShape(g,op,op.points.map(p=>({...p,x:(op.mirrorWidth??PAPER.width)-p.x})));
}
function renderLayer(g, layer, pending){
  if(layer.sample)g.drawImage(layer.sample==='botanical'?botanicalCanvas:sampleCanvas,0,0);
  for(const op of layer.ops)drawOp(g,op);
  if(pending)drawOp(g,pending);
}
function guideLines(g, mode, rect, mirror){
  const [left,top,right,bottom]=rect;
  const center=canvasPaper().width/2;
  g.save();
  if(mode==='dots'){
    g.fillStyle='#6f695859';
    for(let x=Math.floor(left/50)*50;x<=right;x+=50)for(let y=Math.floor(top/50)*50;y<=bottom;y+=50){
      g.beginPath();g.arc(x,y,1.9,0,Math.PI*2);g.fill();
    }
  }else if(mode==='grid'){
    for(let x=Math.floor(left/50)*50;x<=right;x+=50)segment(g,x,top,x,bottom,'#736a5540');
    for(let y=Math.floor(top/50)*50;y<=bottom;y+=50)segment(g,left,y,right,y,'#736a5540');
  }
  if(mirror){
    g.setLineDash([8,7]);segment(g,center,top,center,bottom,'#52728595',1.6);
  }
  g.restore();
}
function invalidate(){
  if(drawPending)return;
  drawPending=true; requestAnimationFrame(()=>{drawPending=false;paint();});
}
function makeBuffer(w=PAPER.width,h=PAPER.height){
  const buffer=document.createElement('canvas');buffer.width=w;buffer.height=h;
  return buffer;
}
const lowerStack=makeBuffer(), upperStack=makeBuffer(), paperDraft=makeBuffer();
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
  const {width,height}=canvasPaper();
  if(stack.width!==width||stack.height!==height){stack.width=width;stack.height=height;stack.signature=null;}
  const signature=[imageRevision,...layers.flatMap(layer=>[layer.id,layer.ops,layer.opacity,layer.sample])];
  if(sameSignature(stack.signature,signature))return stack;
  const g=stack.getContext('2d');resetContext(g,canvasPaper().width,canvasPaper().height);
  for(const layer of layers){
    g.globalAlpha=layer.opacity;
    g.drawImage(layerBuffer(layer,paperLayers,[imageRevision,layer.sample],paperTransform,canvasPaper().width,canvasPaper().height),0,0);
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
    g.drawImage(layerImage(layer,activePaperLayer,[imageRevision,layer.sample],paperTransform,canvasPaper().width,canvasPaper().height,
      paperDraft,includePreview&&preview?.layerId===layer.id?preview:null),0,0);
    g.globalAlpha=1;
    g.drawImage(stackImage(upperStack,layers.slice(index+1)),0,0);
    return;
  }
  for(const layer of layers){
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;
    const cache=layer.id===project.active?activePaperLayer:paperLayers;
    g.drawImage(layerImage(layer,cache,[imageRevision,layer.sample],paperTransform,canvasPaper().width,canvasPaper().height,
      paperDraft,includePreview&&preview?.layerId===layer.id?preview:null),0,0);
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
}
function paint(){
  resetContext(ctx,cv.width,cv.height);
  const pos=position();
  const viewport=[{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}].map(toPaper);
  const fixed=project.surface==='fixed';
  const rect=fixed?[0,0,canvasPaper().width,canvasPaper().height]:[
    Math.min(...viewport.map(p=>p.x)),Math.min(...viewport.map(p=>p.y)),
    Math.max(...viewport.map(p=>p.x)),Math.max(...viewport.map(p=>p.y))
  ];
  ctx.save();transform(ctx,dpr,pos);
  ctx.fillStyle=paperColor();
  if(fixed){
    ctx.shadowColor='#392e2455'; ctx.shadowOffsetY=5*pos.scale*dpr;ctx.shadowBlur=18*pos.scale*dpr;
    ctx.fillRect(0,0,canvasPaper().width,canvasPaper().height);ctx.shadowColor='transparent';
    ctx.beginPath();ctx.rect(0,0,canvasPaper().width,canvasPaper().height);ctx.clip();
  }else{
    ctx.fillRect(rect[0],rect[1],rect[2]-rect[0],rect[3]-rect[1]);
  }
  guideLines(ctx,project.guide,rect,project.symmetry);
  if(fixed&&canvasPaper().width*canvasPaper().height<=2300000&&(zoom<=2||gesture?.type==='pinch'||gesture?.type==='pan')){
    drawPaperLayers(ctx);
  }else{
    ctx.setTransform(1,0,0,1,0,0);
    const live=new Set(project.layers.filter(layer=>layer.visible).map(layer=>layer.id));
    for(const key of views.keys())if(!live.has(key))views.delete(key);
    const configure=g=>transform(g,dpr,pos);
    for(const layer of project.layers){
      if(!layer.visible)continue;
      const signature=[cv.width,cv.height,pos.scale,pos.x,pos.y,pos.angle,layer.sample,imageRevision,canvasPaper().width,canvasPaper().height];
      ctx.globalAlpha=layer.opacity;ctx.globalCompositeOperation=layer.blend;
      ctx.drawImage(layerImage(layer,views,signature,configure,cv.width,cv.height,screenDraft,
        preview?.layerId===layer.id?preview:null),0,0);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  if(gesture?.measureEnd)paintMeasure(gesture.start,gesture.measureEnd);
  ctx.restore();
}
function paintMeasure(a,b){
  const start=toScreen(a),end=toScreen(b);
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
function snapAt(p) {
  if(!project.snap)return p;
  return {...p,x:Math.round(p.x/50)*50,y:Math.round(p.y/50)*50};
}
function newOp(type,p){
  const profile=configBrush(brush);
  return {type,brush:tool==='eraser'?'eraser':(profile.base??brush),color,size:inkSize,opacity,mirror:project.symmetry,mirrorWidth:canvasPaper().width,seed:Math.floor(Math.random()*1000000000),points:[p],layerId:selectedLayer().id};
}
function cancelGesture(){
  gesture=null;preview=null;touchPoints.clear();touchOrigins.clear();invalidate();
}
function updateViewIndicator(){
  const degrees=Math.round(rotation*180/Math.PI);
  $('zoomReadout').textContent=Math.round(100*zoom)+'%'+(degrees?' · '+degrees+'°':'');
}
function zoomAt(point,factor,destination=point,turn=0){
  const paper=toPaper(point);
  zoom=clamp(zoom*factor,.23,12);
  rotation=Math.atan2(Math.sin(rotation+turn),Math.cos(rotation+turn));
  const after=toScreen(paper);
  panX+=destination.x-after.x;panY+=destination.y-after.y;
  updateViewIndicator();invalidate();
}
function stepZoom(factor){
  const token=++viewAnimation,from=zoom,target=clamp(zoom*factor,.23,12),start=performance.now();
  function frame(now){
    if(token!==viewAnimation)return;
    const t=reduceMotion.matches?1:clamp((now-start)/160,0,1);
    zoomAt({x:width/2,y:height/2},(from+(target-from)*(1-(1-t)**3))/zoom);
    if(t<1)requestAnimationFrame(frame);else saveCanvasView();
  }
  frame(start);
}
function resetView(animated=false){
  const token=++viewAnimation;
  const start={zoom,rotation,panX,panY,time:performance.now()};
  function frame(now){
    if(token!==viewAnimation)return;
    const t=animated&&!reduceMotion.matches?clamp((now-start.time)/230,0,1):1;
    const remaining=(1-t)**3;
    zoom=1+(start.zoom-1)*remaining;rotation=start.rotation*remaining;
    panX=start.panX*remaining;panY=start.panY*remaining;updateViewIndicator();invalidate();
    if(t<1)requestAnimationFrame(frame);else if(animated)saveCanvasView();
  }
  frame(start.time);
}
function pinchInfo(){
  const [a,b]=[...touchPoints.values()];
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),
    angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
cv.addEventListener('pointerdown',event=>{
  if(!loaded||event.button>1&&event.button!==5)return;
  if(!$('focusDock').hidden)toggleFocusDock(false);
  viewAnimation++;
  if(gesture&&event.pointerType==='touch'&&gesture.pointerType==='pen')return;
  const local=localPoint(event), point=toPaper(local);
  if(event.pointerType==='touch') {
    const contact={...local,time:performance.now(),moved:false};
    touchOrigins.set(event.pointerId,contact);
    touchPoints.set(event.pointerId,local);
    cv.setPointerCapture(event.pointerId);
    if(gesture?.type==='pinch'){
      if(touchPoints.size===3&&gesture.fingers===2&&contact.time-gesture.started<=180){
        gesture.fingers=3;gesture.pinch=null;
      }else gesture.canTap=false;
      return;
    }
    if(touchPoints.size===2){
      const [first,second]=touchOrigins.values();
      const canTap=!first.moved&&second.time-first.time<=180;
      preview=null;
      gesture={type:'pinch',pinch:pinchInfo(),canTap,fingers:2,started:first.time};
      invalidate();return;
    }
  }
  if(gesture)return;
  const navigating=tool==='pan'||event.button===1||event.pointerType==='touch'&&!fingerDrawing;
  if(project.surface==='fixed'&&!navigating
    &&(point.x<0||point.y<0||point.x>canvasPaper().width||point.y>canvasPaper().height))return;
  if(!$('wheel').hidden)toggleWheel(false);
  cv.setPointerCapture(event.pointerId);
  const begin={id:event.pointerId,pointerType:event.pointerType,start:snapAt(point),local};
  if(navigating)gesture={...begin,type:'pan',last:local};
  else if(!selectedLayer().visible){showToast('Show this layer before drawing.');}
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
    if(origin.moved||performance.now()-gesture.started>TOUCH_TAP_TIME)gesture.canTap=false;
    if(touchPoints.size===2&&!gesture.canTap){
      const next=pinchInfo(), last=gesture.pinch??next;
      zoomAt(last,next.d/last.d,next,next.angle-last.angle);
      gesture.pinch=next;invalidate();
    }
    return;
  }
  if(event.pointerId!==gesture.id)return;
  const sample=localPoint(event), point=toPaper(sample);
  if(gesture.type==='pan'){
    panX+=sample.x-gesture.last.x;panY+=sample.y-gesture.last.y;gesture.last=sample;
  }else if(gesture.type==='measure'){
    gesture.measureEnd=snapAt(point,gesture.start);
  }else if(preview){
    if(preview.type==='stroke'){
      const events=event.getCoalescedEvents?.()??[];
      for(const input of events.length?events:[event]){
        const p=toPaper(localPoint(input)),last=preview.points.at(-1);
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
    if(canceled||contact.moved)gesture.canTap=false;
    if(touchPoints.size===2)gesture.pinch=pinchInfo();
    if(touchPoints.size===0){
      const tapped=gesture.canTap&&performance.now()-gesture.started<=TOUCH_TAP_TIME;
      const fingers=gesture.fingers;
      gesture=null;
      if(tapped&&fingers===2&&undo.length){restoreHistory(undo,redo);showToast('Last edit undone.');}
      else if(tapped&&fingers===3&&redo.length){restoreHistory(redo,undo);showToast('Last edit redone.');}
      else {saveCanvasView();invalidate();}
    }
    return;
  }
  if(gesture.id!==event.pointerId)return;
  if(gesture.type==='annotation'&&!canceled&&!contact?.moved)annotate(gesture.start);
  if(preview&&!canceled){
    const layer=project.layers.find(l=>l.id===preview.layerId);
    if(layer){
      const endpoint=toPaper(localPoint(event));
      if(preview.type==='stroke'){
        const last=preview.points.at(-1);
        if(Math.hypot(endpoint.x-last.x,endpoint.y-last.y)>.3)preview.points.push({...endpoint,p:last.p});
      }else preview.points[1]=snapAt(endpoint,preview.type==='line'?gesture.start:undefined);
      history();layer.ops=[...layer.ops,preview];changed();studioSound.play('sketch');
    }
  }
  if(gesture.type==='pan')saveCanvasView();
  gesture=null; preview=null; invalidate();
}
cv.addEventListener('pointerup',event=>finishPointer(event));
cv.addEventListener('pointercancel',event=>finishPointer(event,true));
cv.addEventListener('lostpointercapture',event=>finishPointer(event,true));
cv.addEventListener('contextmenu',event=>event.preventDefault());
cv.addEventListener('wheel',event=>{event.preventDefault();viewAnimation++;zoomAt(localPoint(event),Math.exp(-clamp(event.deltaY,-120,120)*.004));saveCanvasView();},{passive:false});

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
  $('trayToggle').setAttribute('aria-label','Brush tray · '+profile.name);
  $('brushDescription').textContent=profile.desc;
  $('brushDot').style.background=tool==='eraser'?'#ddad9b':color;
  $('focusColor').style.background=$('brushDot').style.background;
  $('focusBrush').textContent=profile.name;
  $('size').value=inkSize;$('sizeValue').value=inkSize+' px';
  $('opacity').value=Math.round(opacity*100);$('opacityValue').value=Math.round(opacity*100)+'%';
  for(const b of all('[data-color]'))selection(b,b.dataset.color===color);
  for(const b of all('[data-tool]'))selection(b,b.dataset.tool===tool);
  for(const b of all('[data-brush]'))selection(b,b.dataset.brush===real);
  for(const input of all('.palette input[type=color]'))input.value=color;
  if(document.querySelector('.wheel-center'))document.querySelector('.wheel-center').textContent=profile.name;
  cv.style.cursor=tool==='pan'?'grab':'crosshair';
}
function chooseBrush(key){
  studioSound.play('select');
  const p=configBrush(key);
  if(key!=='eraser')brush=key;
  tool=key==='eraser'?'eraser':'brush';inkSize=p.size;
  opacity=p.opacity??1;measure=false;
  updateBrush();setPressed($('measure'),false);toggleWheel(false);closeDialog();
}
function chooseTool(next){
  if(tool==='eraser'&&next!=='eraser')inkSize=configBrush(brush).size;
  if(next==='eraser'&&tool!=='eraser')inkSize=brushes.eraser.size;
  tool=next;measure=false;setPressed($('measure'),false);updateBrush();closeDialog();
}
function toggleWheel(open=$('wheel').hidden){
  if(open)toggleTray(false);
  $('wheel').hidden=!open;$('brushToggle').setAttribute('aria-expanded',String(open));
}
function toggleTray(open=$('brushTray').hidden){
  if(open){toggleWheel(false);setPanel(false);}
  $('brushTray').hidden=!open;
  $('trayToggle').setAttribute('aria-expanded',String(open));
}
function setPanel(open){
  if(open){toggleTray(false);toggleWheel(false);}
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
function refreshUI(){
  $('saveStatus').textContent=draftProject?'New canvas':database?(saveTimer?'Saving…':'Saved on device'):'Session only';
  $('title').textContent=project.title;document.title=project.title+' · BlankCanvas';
  $('guide').value=project.guide;$('surface').value=project.surface;
  $('footerSurface').textContent=project.surface==='fixed'?canvasPaper().width+' × '+canvasPaper().height+' px':'Infinite canvas';
  setPressed($('snap'),project.snap);setPressed($('symmetry'),project.symmetry);
  setPressed($('measure'),measure);
  refreshLayers();updateHistory();updateBrush();updateViewIndicator();invalidate();
}

function activateCanvas(next,draft=false){
  saveCanvasView();
  cancelGesture();views.clear();paperLayers.clear();activePaperLayer.clear();
  project=normalizeCanvas(next);draftProject=draft;color=project.inkColor??palette[0];
  activePref('projectId',draft?'':project.id);undo=[];redo=[];measure=false;
  resetView();if(!draft)loadCanvasView();refreshUI();onCanvasResize();
}
function switchProject(next){
  closeDialog();
  if(next.id===project.id&&!draftProject)return;
  studioSound.play('open');
  saveNow();activateCanvas(next);changed();saveNow();
}
function canvasForm(item,isNew,onSave){
  const value=normalizeCanvas(item);
  const form=document.createElement('form');form.className='canvas-form';
  form.innerHTML=`<label>Canvas name<input name="title" maxlength="140" required></label>
    <div class="canvas-two"><label>Surface<select name="surface" aria-label="Surface"><option value="fixed">Fixed paper</option><option value="infinite">Infinite canvas</option></select></label>
    <label>Guide<select name="guide" aria-label="Guide"><option value="off">None</option><option value="dots">Dots</option><option value="grid">Square grid</option></select></label></div>
    <fieldset><legend>Paper size</legend><label class="canvas-preset">Preset<select name="preset" aria-label="Preset"><option value="custom">Custom</option><option value="1400x1000">Illustration · 1400 × 1000</option><option value="1000x1400">Portrait · 1000 × 1400</option><option value="1200x1200">Square · 1200 × 1200</option><option value="1920x1080">Wide · 1920 × 1080</option><option value="1600x1200">Floor plan · 1600 × 1200</option></select></label>
    <div class="canvas-two"><label>Width (px)<input name="width" type="number" inputmode="numeric" min="256" max="4096" required></label><label>Height (px)<input name="height" type="number" inputmode="numeric" min="256" max="4096" required></label></div></fieldset>
    <div class="canvas-two"><label>Paper color<select name="background" aria-label="Paper color"><option value="theme">Match app theme</option><option value="custom">Custom color</option></select></label><label>Custom paper color<input name="color" type="color"></label></div>
    <label>Sketchbook cover<select name="cover" aria-label="Sketchbook cover"></select></label>
    <p class="canvas-form-error" role="alert"></p>
    <div class="canvas-form-actions"><button type="button" class="dialog-action" data-cancel>Cancel</button><button class="primary" type="submit">${isNew?'Create canvas':'Save canvas'}</button></div>`;
  const input=name=>form.elements.namedItem(name);
  const size=()=>input('width').value+'x'+input('height').value;
  function sync(){
    input('preset').value=Array.from(input('preset').options).some(option=>option.value===size())?size():'custom';
    input('preset').disabled=input('surface').value==='infinite';
    input('color').disabled=input('background').value==='theme';
  }
  input('title').value=value.title;input('surface').value=value.surface;input('guide').value=value.guide;
  for(const [key,[name]] of Object.entries(coverColors))input('cover').add(new Option(name,key));
  input('cover').value=coverFor(value);
  input('width').value=value.paper.width;input('height').value=value.paper.height;
  input('background').value=value.paper.color==='theme'?'theme':'custom';
  input('color').value=value.paper.color==='theme'?'#fffbf4':value.paper.color;
  input('preset').onchange=()=>{
    if(input('preset').value==='custom'){input('width').focus();return;}
    [input('width').value,input('height').value]=input('preset').value.split('x');
    if(input('preset').value==='1600x1200')input('guide').value='grid';
  };
  form.oninput=event=>{if(event.target!==input('preset'))sync();form.querySelector('[role=alert]').textContent='';};
  form.querySelector('[data-cancel]').onclick=closeDialog;
  form.onsubmit=async event=>{
    event.preventDefault();
    const title=input('title').value.trim(),width=Number(input('width').value),height=Number(input('height').value);
    const error=form.querySelector('[role=alert]'),submit=form.querySelector('[type=submit]');
    if(!title){error.textContent='Enter a canvas name.';input('title').focus();return;}
    if(width*height>10000000){error.textContent='Choose a size under 10 megapixels.';return;}
    const patch={title,surface:input('surface').value,guide:input('guide').value,cover:input('cover').value,
      paper:{width,height,color:input('background').value==='custom'?input('color').value:'theme'}};
    submit.disabled=true;
    try{
      await onSave(patch);
      if($('dialogBody').contains(form))closeDialog();
    }catch{
      error.textContent='Could not save this canvas. Try again.';
      submit.disabled=false;
    }
  };
  sync();dialog(isNew?'New canvas':'Customize canvas',[form]);input('title').focus();input('title').select();
}
async function customizeCanvas(item,patch){
  if(item.paper?.width!==patch.paper.width||item.paper?.height!==patch.paper.height)activePref('canvasView:'+item.id,'');
  if(item.id===project.id){
    history();Object.assign(project,patch);resetView();changed();refreshUI();onCanvasResize();await saveNow();
  }else{
    await updateCanvasRecord(item.id,record=>record&&!record.deletedAt?{...record,...patch,revised:Date.now()}:null);
  }
}
function canvasOptions(item=project,onRefresh=()=>{}){
  dialog(item.title,[
    button('Rename canvas',()=>askText('Rename canvas',item.title,async name=>{
      try{await renameCanvas(item,name);onRefresh();}catch{showToast('Could not rename the canvas.');}
    })),
    button('Customize canvas',()=>canvasForm(item,false,async patch=>{await customizeCanvas(item,patch);onRefresh();}),'sliders'),
    button('Export editable backup',()=>{closeDialog();exportBackup(item);},'export'),
    button('Duplicate canvas',async()=>{
      try{
        if(item.id===project.id)await saveNow();
        const current=item.id===project.id?project:(await readProjects()).find(record=>record.id===item.id);
        if(!current)throw Error('Missing canvas');
        const copy={...current,id:id(),title:(current.title.slice(0,134)+' copy'),revised:Date.now()};
        await updateCanvasRecord(copy.id,()=>copy);
        closeDialog();onRefresh();showToast('Canvas duplicated.');
      }catch{showToast('Could not duplicate the canvas.');}
    },'layers'),
    ...(!document.body.classList.contains('portal')?[button(document.body.classList.contains('focus')?'Show drawing controls':'Hide drawing controls',
      ()=>{closeDialog();toggleFocus();},'eye')]:[]),
    button('Delete canvas',()=>confirmAction('Delete canvas?',item.title+' will move to Recently deleted. You can restore it from Home.','Delete canvas',async()=>{
      try{
        await setCanvasDeleted(item,true);
        if(document.body.classList.contains('portal'))onRefresh();else window.studioShell?.home();
        showToast('Canvas moved to Recently deleted.');
      }catch{showToast('Could not delete the canvas.');}
    }))
  ]);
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
      {opacity:.65,ops:[{type:'image',src:buffer.toDataURL('image/webp',.9),w,h,x:(canvasPaper().width-w)/2,y:(canvasPaper().height-h)/2}]}));
    const layer=selectedLayer(), idx=project.layers.indexOf(layer);
    project.layers.splice(idx,1);project.layers.unshift(layer);
    const drawing=project.layers.findLast(l=>!l.sample&&!l.ops.some(op=>op.type==='image'));
    if(drawing)project.active=drawing.id;
    changed();refreshLayers();showToast('Reference added beneath your drawing.');
  }catch{showToast('This image could not be opened.');}
  finally{URL.revokeObjectURL(url);}
}
function exportBounds(item){
  const paper=item.paper??PAPER;
  const bounds=[0,0,paper.width,paper.height];
  if(item.surface==='fixed')return bounds;
  function extend(x,y,w,h){
    bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
    bounds[2]=Math.max(bounds[2],x+w);bounds[3]=Math.max(bounds[3],y+h);
  }
  for(const layer of item.layers){
    if(!layer.visible)continue;
    for(const op of layer.ops){
      if(op.type==='image'){extend(op.x,op.y,op.w,op.h);continue;}
      if(!op.points||!['stroke','line','rect','ellipse','text'].includes(op.type))continue;
      const pad=op.size*2;
      for(const point of op.points){
        extend(point.x-pad,point.y-pad,pad*2,pad*2);
        if(op.type==='text')extend(point.x,point.y-pad,Math.min(900,op.text.length*op.size*2),pad*2);
        if(op.mirror)extend((op.mirrorWidth??PAPER.width)-point.x-pad,point.y-pad,pad*2,pad*2);
      }
    }
  }
  return bounds;
}
function compositeArtwork(out,item,bounds,scale,background,buffer){
  const [left,top]=bounds,w=out.width,h=out.height;
  const g=out.getContext('2d');
  resetContext(g,w,h);
  if(background){g.fillStyle=background;g.fillRect(0,0,w,h);}
  if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;}
  const layerContext=buffer.getContext('2d');
  for(const layer of item.layers){
    if(!layer.visible)continue;
    resetContext(layerContext,w,h);
    layerContext.setTransform(scale,0,0,scale,-left*scale,-top*scale);
    renderLayer(layerContext,layer,null);
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;g.drawImage(buffer,0,0);
  }
}
const thumbnailBuffer=makeBuffer(1,1);
async function drawThumbnail(canvas,item){
  const images=item.layers.flatMap(layer=>layer.visible?layer.ops.filter(op=>op.type==='image'):[]);
  if(images.length)await Promise.allSettled(images.map(op=>getBitmap(op.src).decode()));
  if(!canvas.isConnected)return;
  const bounds=exportBounds(item);
  const w=bounds[2]-bounds[0],h=bounds[3]-bounds[1],scale=280/Math.max(w,h);
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
  const background=item.paper?.color&&item.paper.color!=='theme'?item.paper.color:'#fffaf1';
  compositeArtwork(canvas,item,bounds,scale,background,thumbnailBuffer);
}
function fileStem(title){
  return title.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'blankcanvas';
}
function downloadFile(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  window.studioShell?.trackExport();studioSound.play('save');
}
const MAX_BACKUP_BYTES=48*1024*1024;
function exportBackup(item){
  try{
    const {title,layers,active,guide,surface,snap,symmetry,paper,inkColor}=normalizeCanvas(item);
    const editableLayers=layers.map(layer=>({...layer,ops:layer.ops.filter(op=>artworkTypes.includes(op.type))}));
    const canvas={title,layers:editableLayers,active,guide,surface,snap,symmetry,paper,inkColor,cover:coverFor(item)};
    const blob=new Blob([JSON.stringify({format:'BlankCanvas',version:1,canvas})],{type:'application/json'});
    if(blob.size>MAX_BACKUP_BYTES){showToast('This canvas exceeds the 48 MB backup limit.');return;}
    const name=fileStem(title)+'.blankcanvas.json';
    if(window.AndroidStudio){
      const reader=new FileReader();
      reader.onload=()=>window.AndroidStudio.saveFile(name,blob.type,reader.result.split(',')[1]);
      reader.onerror=()=>showToast('Could not create the backup.');
      reader.readAsDataURL(blob);
    }else{downloadFile(blob,name);showToast('Editable backup exported.');}
  }catch{showToast('Could not create the backup.');}
}
function readBackup(data){
  const requireValid=(test)=>{if(!test)throw new Error('Invalid BlankCanvas backup');};
  const between=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;
  const hex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
  requireValid(data?.format==='BlankCanvas'&&data.version===1&&data.canvas);
  const {title,layers,active,guide,surface,snap,symmetry,paper,inkColor,cover}=data.canvas;
  requireValid(typeof title==='string'&&title.trim()&&title.length<=140);
  requireValid(paper&&Number.isInteger(paper.width)&&Number.isInteger(paper.height)&&
    between(paper.width,256,4096)&&between(paper.height,256,4096)&&paper.width*paper.height<=10000000&&
    (paper.color==='theme'||hex(paper.color)));
  requireValid(Array.isArray(layers)&&layers.length>0);
  const checked=layers.map(layer=>{
    requireValid(layer&&typeof layer.name==='string'&&Array.isArray(layer.ops)&&between(layer.opacity,0,1)&&
      ['source-over','multiply','screen','overlay','darken','lighten'].includes(layer.blend));
    const ops=layer.ops.map(op=>{
      requireValid(op&&artworkTypes.includes(op.type));
      if(op.type==='image'){
        requireValid(typeof op.src==='string'&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(op.src)&&
          [op.x,op.y,op.w,op.h].every(Number.isFinite)&&op.w>0&&op.h>0);
        return {type:op.type,src:op.src,x:op.x,y:op.y,w:op.w,h:op.h};
      }
      requireValid(hex(op.color)&&between(op.size,1,90)&&between(op.opacity,0,1)&&
        Array.isArray(op.points)&&op.points.length>0);
      for(const point of op.points)requireValid(point&&between(point.x,-1000000,1000000)&&
        between(point.y,-1000000,1000000)&&between(point.p,0,1));
      if(op.type==='text')requireValid(typeof op.text==='string');
      return {type:op.type,brush:Object.hasOwn(brushes,op.brush)?op.brush:'graphite',size:op.size,
        opacity:op.opacity,color:op.color,points:op.points,seed:Number.isFinite(op.seed)?op.seed:1,text:op.text,
        mirror:Boolean(op.mirror),mirrorWidth:between(op.mirrorWidth,256,4096)?op.mirrorWidth:paper.width};
    });
    return makeLayer(layer.name,{ops,visible:layer.visible!==false,opacity:layer.opacity,blend:layer.blend,
      sample:layer.sample==='botanical'?'botanical':layer.sample===true});
  });
  const selected=Math.max(0,layers.findIndex(layer=>layer.id===active));
  return normalizeCanvas({
    id:id(),title:title.trim(),layers:checked,active:checked[selected].id,guide,
    surface:surface==='infinite'?'infinite':'fixed',snap:Boolean(snap),symmetry:Boolean(symmetry),
    inkColor:hex(inkColor)?inkColor:palette[0],cover:Object.hasOwn(coverColors,cover)?cover:undefined,
    paper:{width:paper.width,height:paper.height,color:paper.color},revised:Date.now()
  });
}
async function importBackup(file){
  if(!file)return null;
  if(file.size>MAX_BACKUP_BYTES){showToast('This file exceeds the 48 MB backup limit.');return null;}
  try{return readBackup(JSON.parse(await file.text()));}
  catch{showToast('Could not open this file. Choose a BlankCanvas backup.');return null;}
}
function exportImage(transparent=false,mime='image/png'){
  try{
    const bounds=exportBounds(project),[left,top,right,bottom]=bounds,w=right-left,h=bottom-top;
    const scale=Math.min(1,4096/Math.max(w,h),Math.sqrt(10000000/(w*h)));
    const out=document.createElement('canvas');out.width=Math.ceil(w*scale);out.height=Math.ceil(h*scale);
    compositeArtwork(out,project,bounds,scale,transparent?null:paperColor(),makeBuffer(1,1));
    const suffix=mime==='image/jpeg'?'.jpg':'.png';
    const filename=fileStem(project.title)+suffix;
    if(window.AndroidStudio){window.AndroidStudio.saveFile(filename,mime,out.toDataURL(mime,.91).split(',')[1]);}
    else out.toBlob(blob=>{
      if(!blob){showToast('Could not create the image.');return;}
      downloadFile(blob,filename);showToast('Image exported.');
    },mime,.91);
  }catch{showToast('Could not create the image.');}
}

function toggleTheme(){
  const dark=document.documentElement.classList.toggle('dark');
  activePref('dark',dark?'yes':'no');$('theme').innerHTML=glyph(dark?'sun':'moon');invalidate();
  if(window.AndroidStudio)window.AndroidStudio.setDark(dark);
}
function setHandedness(hand){
  document.body.classList.toggle('left-handed',hand==='left');
  activePref('dockHand',hand);
}
function setFingerDrawing(enabled){
  fingerDrawing=enabled;activePref('fingerDrawing',enabled?'yes':'no');
}
function toggleFocusDock(open=$('focusDock').hidden){
  $('focusDock').hidden=!open;
  $('focusDot').setAttribute('aria-expanded',String(open));
  const label=open?'Close focus dock':'Open focus dock';
  $('focusDot').setAttribute('aria-label',label);
  $('focusDot').title=label;
  if(open)setPanel(false);
}
function toggleFocus(){
  const focused=document.body.classList.toggle('focus');
  toggleFocusDock(false);toggleTray(false);toggleWheel(false);setPanel(false);
  $('focusControls').hidden=!focused;
  if(window.AndroidStudio)window.AndroidStudio.setFocus(focused);
  (focused?$('focusDot'):$('focus')).focus({preventScroll:true});
}
function focusAction(action){
  toggleFocusDock(false);
  $('focusDot').focus({preventScroll:true});
  action();
}
function showFocusTools(){
  const tools=[['Brush','brush','pencil'],['Eraser','eraser','eraser'],['Line','line','line'],
    ['Rectangle','rect','square'],['Ellipse','ellipse','circle'],['Annotation','text','type'],['Pan canvas','pan','hand']];
  dialog('Drawing tools',[
    ...tools.map(([label,key,icon])=>button(label,()=>chooseTool(key),icon)),
    button('Fit canvas',()=>{closeDialog();resetView(true);},'expand'),
    button('Canvas options',()=>canvasOptions(),'sliders'),
    button('Sketchbooks',()=>$('projects').click(),'grid')
  ]);
}
function showExport(){
  studioSound.play('open');
  dialog('Export canvas',[
    button('PNG with paper',()=>{closeDialog();exportImage();},'export'),
    button('Transparent PNG',()=>{closeDialog();exportImage(true);},'export'),
    button('JPEG with paper',()=>{closeDialog();exportImage(false,'image/jpeg');},'export'),
    button('Export editable backup',()=>{closeDialog();exportBackup(project);},'layers')
  ]);
}
function dismissStudioControl(){
  let trigger;
  if(!$('focusDock').hidden){toggleFocusDock(false);trigger=$('focusDot');}
  else if(!$('brushTray').hidden){toggleTray(false);trigger=$('trayToggle');}
  else if(!$('wheel').hidden){toggleWheel(false);trigger=$('brushToggle');}
  else if($('studio').classList.contains('panels-open')){closeStudioPanel();return true;}
  else if(document.body.classList.contains('focus')){toggleFocus();return true;}
  if(trigger){trigger.focus({preventScroll:true});return true;}
  return false;
}
function closeStudioPanel(){
  setPanel(false);
  (document.body.classList.contains('focus')?$('focusDot'):$('panelToggle')).focus({preventScroll:true});
}
function androidBack(){
  if($('dialog').open){closeDialog();return true;}
  return dismissStudioControl()||window.studioShell?.back()||false;
}
window.blankCanvasBack=androidBack;
window.blankCanvasExportStatus=success=>{
  if(success){window.studioShell?.trackExport();studioSound.play('save');}
  showToast(success?'File saved.':'Could not save the file.');
};

all('[data-icon]').forEach(node=>{
  node.innerHTML=glyph(node.dataset.icon);
  if(node.tagName==='BUTTON'&&node.getAttribute('aria-label')&&!node.title)node.title=node.getAttribute('aria-label');
});
const focusCommands=[
  ['Choose brush','pencil',gallery],
  ['Choose color','wash',showFocusColors],
  ['Drawing tools','ruler',showFocusTools],
  ['Layers and guides','layers',()=>{setPanel(true);$('closePanel').focus({preventScroll:true});}],
  ['Show drawing controls','eye',toggleFocus],
  ['Export canvas','export',showExport],
  ['Undo','undo',()=>restoreHistory(undo,redo),'focusUndo'],
  ['Redo','redo',()=>restoreHistory(redo,undo),'focusRedo']
];
for(const [index,[label,icon,run,key]] of focusCommands.entries()){
  const angle=(index-2)*Math.PI/4;
  const control=iconButton(label,icon,()=>focusAction(run));
  control.style.setProperty('--x',(50+Math.cos(angle)*35)+'%');
  control.style.setProperty('--y',(50+Math.sin(angle)*35)+'%');
  if(key)control.id=key;
  $('focusDock').append(control);
}
for(const [i,[key,profile]] of Object.entries(brushes).entries()){
  const angle=(i/Object.keys(brushes).length)*2*Math.PI-Math.PI/2;
  const b=iconButton(profile.name,profile.icon,()=>chooseBrush(key));
  b.style.setProperty('--x',Math.round(Math.cos(angle)*75)+'px');
  b.style.setProperty('--y',Math.round(Math.sin(angle)*75)+'px');
  b.dataset.brush=key;$('wheel').append(b);
  const trayButton=button('',()=>chooseBrush(key),null,'tray-brush');
  trayButton.dataset.brush=key;
  const model=document.createElement('span');model.className='instrument '+key;
  const label=document.createElement('span');label.textContent=profile.name;
  trayButton.append(model,label);$('trayBrushes').append(trayButton);
}
const wheelLabel=document.createElement('span');wheelLabel.className='wheel-center';$('wheel').append(wheelLabel);
const colorNames=['Graphite black','Terracotta','Olive','Slate blue','Sepia','Ivory','Pastel rose','Periwinkle','Mint'];
function addSwatches(target,afterPick){
  for(const [i,hex] of palette.entries()){
    const b=button('',()=>{
      if(color!==hex){history();applyColor(hex);}
      afterPick?.();
    },null,'');
    const swatch=document.createElement('i');swatch.style.setProperty('--swatch',hex);
    b.append(swatch);b.dataset.color=hex;
    b.title=colorNames[i];b.setAttribute('aria-label',colorNames[i]);
    selection(b,color===hex);target.append(b);
  }
}
function applyColor(value){
  color=value;project.inkColor=value;updateBrush();changed();
}
function addCustomColor(target){
  const input=document.createElement('input');input.type='color';input.value=color;
  input.setAttribute('aria-label','Custom brush color');
  let picking=false;
  input.oninput=()=>{
    if(input.value===color)return;
    if(!picking){history();picking=true;}
    applyColor(input.value);
  };
  input.onchange=input.onblur=()=>{picking=false;};
  const label=document.createElement('label');label.append(input);target.append(label);
}
function showFocusColors(){
  const colors=document.createElement('div');colors.className='palette focus-palette';
  addSwatches(colors,closeDialog);addCustomColor(colors);
  dialog('Brush color',[colors]);
}
addSwatches($('trayColors'));addSwatches($('palette'));addCustomColor($('palette'));
all('[data-tool]').forEach(b=>b.addEventListener('click',()=>chooseTool(b.dataset.tool)));$('size').oninput=()=>{inkSize=Number($('size').value);$('sizeValue').value=inkSize+' px';};
$('opacity').oninput=()=>{opacity=Number($('opacity').value)/100;$('opacityValue').value=Math.round(opacity*100)+'%';};
$('brushToggle').onclick=()=>toggleWheel();
$('trayToggle').onclick=()=>toggleTray();
$('closeTray').onclick=()=>{toggleTray(false);$('trayToggle').focus();};
$('galleryBtn').onclick=gallery;
$('theme').onclick=toggleTheme;
$('focus').onclick=toggleFocus;
$('focusDot').onclick=event=>{
  toggleFocusDock();
  if(event.detail===0&&!$('focusDock').hidden)$('focusDock').querySelector('button').focus();
};
$('title').onclick=()=>askText('Rename canvas',project.title,name=>renameCanvas(project,name));
$('canvasOptions').onclick=()=>canvasOptions();
$('undo').onclick=()=>restoreHistory(undo,redo);
$('redo').onclick=()=>restoreHistory(redo,undo);
$('newLayer').onclick=()=>addLayer(makeLayer('Layer '+(project.layers.length+1)));
$('layerOptions').onclick=layerMenu;
$('export').onclick=showExport;
$('closeDialog').onclick=closeDialog;
$('import').onclick=()=>$('imageFile').click();
$('imageFile').onchange=e=>{importImage(e.target.files[0]);e.target.value='';};
$('panelToggle').onclick=()=>setPanel(!$('studio').classList.contains('panels-open'));
$('closePanel').onclick=closeStudioPanel;
$('zoomOut').onclick=()=>stepZoom(1/1.25);
$('zoomIn').onclick=()=>stepZoom(1.25);
$('zoomReadout').onclick=()=>resetView(true);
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
  if(document.body.classList.contains('portal'))return;
  if(event.key==='Escape'&&!$('dialog').open&&dismissStudioControl()){
    event.preventDefault();return;
  }
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)||$('dialog').open)return;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){
    event.preventDefault();event.shiftKey?restoreHistory(redo,undo):restoreHistory(undo,redo);
  }else if(!event.ctrlKey&&!event.metaKey&&!event.altKey){
    const lead={b:'brush',e:'eraser',l:'line',h:'pan'}[event.key.toLowerCase()];
    if(lead)chooseTool(lead);
  }
});
window.addEventListener('pagehide',()=>{saveCanvasView();if(saveTimer)saveNow();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)saveNow();});
new ResizeObserver(onCanvasResize).observe(cv);
if(activePref('dark')==='yes')toggleTheme();
setHandedness(activePref('dockHand')??'right');
setFingerDrawing(activePref('fingerDrawing')!=='no');
refreshUI();const studioReady=initialize();

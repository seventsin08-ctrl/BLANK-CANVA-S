'use strict';

const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
// Flaticon UIcons Regular Rounded. Code points match the bundled button font.
const icons = {
  pencil: 'fa29',
  eraser: 'f5e2',
  line: 'fc3a',
  square: 'fcd4',
  circle: 'f42c',
  type: 'fd85',
  hand: 'f765',
  layers: 'f87c',
  cube: 'f500',
  chevron: 'f153',
  undo: 'fe6b',
  redo: 'fb29',
  moon: 'f972',
  sun: 'fd17',
  expand: 'f5f0',
  export: 'fe75',
  download: 'f591',
  sliders: 'fbd1',
  close: 'f4f7',
  plus: 'faac',
  minus: 'f94e',
  grid: 'f16c',
  eye: 'f5f8',
  hidden: 'f5f5',
  image: 'fa78',
  more: 'f927',
  ruler: 'fb75',
  wash: 'feea',
  ink: 'fa22',
  marker: 'f2f7',
  home: 'f7b8',
  book: 'f280',
  chart: 'f3a2',
  user: 'fea0',
  forward: 'f19b',
  back: 'f197',
  check: 'f3c8',
  palette: 'f9ed',
  spray: 'fc96',
  fill: 'f2f8',
  drop: 'f5f7',
  ballpoint: 'fa1d',
  gel: 'fa1b',
  techpen: 'fa24',
  calligraphy: 'fa1f',
  brushpen: 'fa25',
  highlighter: 'f7ac',
  charcoal: 'fa27',
  pastel: 'f9ec',
  flat: 'f9ea',
  fineliner: 'fa20',
  chisel: 'f7ab',
  hairline: 'fa1c',
  dip: 'f647',
  round: 'fa1e',
  block: 'fa21',
  script: 'fc1b',
  draft: 'fb77',
  soft: 'fa28',
  washWide: 'f29e',
  chalkDust: 'fa26',
  mist: 'f12b',
  spot: 'f715',
  lasso: 'f872',
  sparkle: 'fc84',
  wand: 'f8e1',
  vector: 'feb5',
  share: 'fbd5',
  play: 'fa9e',
  info: 'f80b',
  trash: 'fe17',
  folder: 'f6ba',
  filter: 'f67e',
  frame: 'f87d',
  smudge: 'f769',
  blur: 'fb0a',
  broad: 'f9eb',
  dry: 'fa23',
};
const glyph = name => window.renderStudioIcon(name) ??
  '<span class="ui-icon" aria-hidden="true">&#x'+icons[name]+';</span>';
const brushes = {
  graphite:{name:'Graphite',desc:'Grainy pencil',icon:'pencil',size:6},
  charcoal:{name:'Charcoal',desc:'Soft, textured shading',icon:'charcoal',size:17},
  ink:{name:'India Ink',desc:'Solid ink with fine, tapered tips',icon:'ink',size:3},
  watercolor:{name:'Watercolor',desc:'Translucent wash',icon:'wash',size:37},
  marker:{name:'Marker',desc:'Broad chisel tip',icon:'chisel',size:23},
  pastel:{name:'Soft Pastel',desc:'Soft color and chalk grain',icon:'pastel',size:30},
  fineliner:{name:'Fineliner',desc:'Firm, nearly even ink for clean details',icon:'fineliner',size:4,extra:true},
  ballpoint:{name:'Ballpoint',desc:'Fine, lightly grainy ink that darkens with pressure',icon:'ballpoint',size:3,opacity:.8,extra:true},
  gel:{name:'Gel Pen',desc:'Opaque rounded lines for details and highlights',icon:'gel',size:7,extra:true},
  techpen:{name:'Technical Pen',desc:'Fixed-width ink with square ends',icon:'techpen',size:5,extra:true},
  calligraphy:{name:'Calligraphy Pen',desc:'Wide angled nib for thin upstrokes and broad downstrokes',icon:'calligraphy',size:18,extra:true},
  brushpen:{name:'Brush Pen',desc:'Flexible tip with a strong pressure taper',icon:'brushpen',size:14,extra:true},
  highlighter:{name:'Highlighter',desc:'Translucent bands for emphasis',icon:'highlighter',size:33,extra:true},
  flat:{name:'Flat Brush',desc:'Opaque ribbon strokes with a steep nib angle',icon:'flat',size:27,extra:true},
  spray:{name:'Spray',desc:'Scattered pigment for soft shading',icon:'spray',size:42,extra:true},
  hairline:{name:'Hairline Pen',desc:'Fine lines for tiny details',icon:'hairline',size:1,base:'fineliner',extra:true},
  dip:{name:'Dip Pen',desc:'Springy nib with hairlines under light pressure',icon:'dip',size:10,base:'ink',extra:true},
  round:{name:'Round Pen',desc:'Broad, full rounded contours',icon:'round',size:12,base:'gel',extra:true},
  block:{name:'Block Pen',desc:'Low, wide nib for block lettering',icon:'block',size:14,base:'techpen',extra:true},
  script:{name:'Script Pen',desc:'Fine reverse-angle nib for small lettering',icon:'script',size:7,base:'calligraphy',extra:true},
  velvet:{name:'Velvet Liner',desc:'Dense, even line with a soft edge',icon:'velvet',size:11,extra:true},
  washLiner:{name:'Wash Liner',desc:'Pressure builds from a pale trace to pooled ink',icon:'washLiner',size:14,extra:true},
  grainLiner:{name:'Grain Liner',desc:'Toothy, pressure-sensitive line for rough sketches',icon:'grainLiner',size:9,extra:true},
  mangaNib:{name:'Manga Nib',desc:'Hairlines swell into black ink with a dry edge',icon:'mangaNib',size:13,extra:true},
  speedNib:{name:'Speed Nib',desc:'Full slow lines that narrow during quick motion',icon:'speedNib',size:10,extra:true},
  bristle:{name:'Bristle Brush',desc:'Separate ink strands follow the direction of the stroke',icon:'bristle',size:23,extra:true},
  draft:{name:'Drafting Pencil',desc:'A subtle, fine graphite line',icon:'draft',size:3,opacity:.65,base:'graphite',extra:true},
  soft:{name:'Soft Pencil',desc:'Wide graphite shading',icon:'soft',size:18,opacity:.8,base:'graphite',extra:true},
  washWide:{name:'Wide Wash',desc:'Translucent pigment over a broad area',icon:'washWide',size:78,opacity:.75,base:'watercolor',extra:true},
  chalkDust:{name:'Chalk Dust',desc:'Loose, pale texture for dry highlights',icon:'chalkDust',size:46,opacity:.55,base:'pastel',extra:true},
  mist:{name:'Fine Mist',desc:'A light, fine spray for gentle gradients',icon:'mist',size:68,opacity:.53,base:'spray',extra:true},
  spot:{name:'Spot Spray',desc:'A dense, narrow spray for stippling',icon:'spot',size:19,base:'spray',extra:true},
  broad:{name:'Broad Marker',desc:'A wide, translucent sweep',icon:'broad',size:52,base:'marker',extra:true},
  dry:{name:'Dry Ink',desc:'Broken marks for rough, textured lines',icon:'dry',size:12,opacity:.7,base:'charcoal',extra:true},
  eraser:{name:'Eraser',desc:'Clear the active layer',icon:'eraser',size:26}
};
const customBrushes = Object.create(null);
const brushSizes = Object.create(null);
const palette = ['#302e2a','#a94f35','#777f62','#486b7d','#9b7553','#f5edda','#c490b6','#99a8d6','#8eba9e'];
const coverColors = {
  ochre:['White','#f0f0f0'], blue:['Graphite','#565656'], clay:['Silver','#b3b3b3'],
  sage:['Gray','#848484'], lilac:['Black','#242424']
};
const validCanvasCoverImage=value=>typeof value==='string'&&value.length<=512*1024&&
  /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
const coverFor=item=>Object.hasOwn(coverColors,item.cover)?item.cover:
  item.layers.some(layer=>layer.sample==='botanical')?'ochre':'blue';
const artworkTypes=['stroke','line','rect','ellipse','text','image','transform','shape-fill','erase-mask',
  'raster-replace','vector','special','frame','frame-cut','shape'];
const artworkPaths=['stroke','line','rect','ellipse','text','shape-fill','vector','special','frame','frame-cut','shape'];
const texturedBrushes=['graphite','charcoal','watercolor','pastel','spray'];
const continuousPens=['ink','ballpoint','brushpen','fineliner','gel','techpen'];
const roundedPenBatch=16;
const defaultBrush='ink';
const validBrushTip=tip=>typeof tip==='string'&&/^[01]{256}$/.test(tip)&&tip.includes('1');
const brushStamps=new Map();
const operationVersions=new WeakMap();
const id = () => Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const makeLayer = (name,extra={}) => ({id:id(),name,visible:true,opacity:1,blend:'source-over',ops:[],...extra});
function operationVersion(ops){
  let version=operationVersions.get(ops);
  if(!version||version.count!==ops.length){
    version={parent:null,count:ops.length};
    operationVersions.set(ops,version);
  }
  return version;
}
function appendOps(ops,additions){
  if(!additions.length)return ops;
  const next=[...ops,...additions],previous=operationVersion(ops);
  operationVersions.set(next,{parent:previous,count:next.length});
  return next;
}
function extendsOperations(version,cached){
  if(!cached||version.count<=cached.count)return false;
  while(version&&version.count>cached.count)version=version.parent;
  return version===cached;
}
function makeProject(sample=false) {
  const layers = [makeLayer('Drawing')];
  if (sample) layers.unshift(makeLayer('Botanical reference',{sample:'botanical'}));
  return {id:id(),title:sample?'Botanical Study':'Untitled sketch',layers,active:layers.at(-1).id,
    inkColor:'#000000',guide:'off',surface:'fixed',snap:false,precision:precisionOptions(),paper:{...PAPER,color:'theme'},revised:Date.now()};
}

const cv = $('canvas'), ctx = cv.getContext('2d', {alpha:true});
const views = new Map(), paperLayers=new Map(), activePaperLayer=new Map(), imageCache = new Map();
const studyCanvases=new Map();
function studyBitmap(sample){
  const name=sample==='botanical'?'botanical':'pavilion';
  if(!studyCanvases.has(name)){
    const canvas=makeBuffer();
    (name==='botanical'?botanical:pavilion)(canvas.getContext('2d'));
    studyCanvases.set(name,canvas);
  }
  return studyCanvases.get(name);
}
let project = makeProject(), tool='brush', brush=defaultBrush, color=project.inkColor, inkSize=brushes[brush].size, opacity=1;
let undo=[], redo=[], drawPending=false, gesture=null, preview=null, toastTimer, saveTimer;
let width=1,height=1,dpr=1, zoom=1, rotation=0, panX=0, panY=0, fit=1, measure=false;
const lowResourceDevice=(navigator.deviceMemory>0&&navigator.deviceMemory<=3)||
  (navigator.hardwareConcurrency>0&&navigator.hardwareConcurrency<=4);
let lighterCanvas=lowResourceDevice;
const canvasRasterBudget=()=>lighterCanvas?900000:2300000;
let database, loaded=false, draftProject=true;
const sessionProjects=new Map();
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let viewAnimation=0, viewAnimating=false;
let viewSettleTimer, viewIndicatorPending=false;
let viewFlipX=1,viewFlipY=1;
const canvasPaper=()=>project.paper??PAPER;
let retainedView=null;
let fingerDrawing=true;
const paperColor=()=>project.paper?.color&&project.paper.color!=='theme'?project.paper.color:getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
const touchPoints=new Map();
const touchOrigins=new Map();
const TOUCH_TAP_SLOP=10;
const TOUCH_CHORD_TIME=240;
const TOUCH_TAP_TIME=420;
const COLOR_HOLD_TIME=2000;
let colorHoldTimer, colorLoupe=null;
const selectedLayer = () => project.layers.find(layer=>layer.id===project.active) ?? project.layers.at(-1);
const configBrush = k => customBrushes[k]??brushes[k]??brushes.graphite;
const currentBrushKey=()=>tool==='eraser'?'eraser':brush;
const brushSizeLimit=key=>['spray','eraser'].includes(configBrush(key).base??key)?240:160;
const preferredBrushSize=key=>clamp(brushSizes[key]??configBrush(key).size,1,brushSizeLimit(key));
const clamp = (n, min, max) => Math.min(max,Math.max(min,n));
const viewCenter = () => ({x:width/2,y:height/2});
const position = () => ({scale:fit*zoom,x:width/2+panX,y:height/2+panY,angle:rotation});
function canvasViewIsMoving(){
  return viewAnimating||viewSettleTimer!==undefined||gesture?.type==='pan'||
    gesture?.type==='pinch'&&!gesture.canTap&&!gesture.completed;
}
function toPaper(local) {
  const pos=position();
  const cos=Math.cos(pos.angle),sin=Math.sin(pos.angle);
  const x=(local.x-pos.x)/pos.scale,y=(local.y-pos.y)/pos.scale;
  return {x:viewFlipX*(x*cos+y*sin)+canvasPaper().width/2,y:viewFlipY*(y*cos-x*sin)+canvasPaper().height/2,p:local.p??.65};
}
function toScreen(p) {
  const pos=position();
  const cos=Math.cos(pos.angle),sin=Math.sin(pos.angle);
  const x=viewFlipX*(p.x-canvasPaper().width/2)*pos.scale,y=viewFlipY*(p.y-canvasPaper().height/2)*pos.scale;
  return {x:x*cos-y*sin+pos.x,y:x*sin+y*cos+pos.y};
}
function transform(g, ratio, pos) {
  const cos=Math.cos(pos.angle)*pos.scale*ratio,sin=Math.sin(pos.angle)*pos.scale*ratio;
  const a=cos*viewFlipX,b=sin*viewFlipX,c=-sin*viewFlipY,d=cos*viewFlipY;
  g.setTransform(a,b,c,d,ratio*pos.x-a*canvasPaper().width/2-c*canvasPaper().height/2,
    ratio*pos.y-b*canvasPaper().width/2-d*canvasPaper().height/2);
}
function flipCanvasView(axis){
  interruptColorPicking();
  const view=viewCenter(),center=toPaper(view);
  if(axis==='x')viewFlipX=-viewFlipX;else viewFlipY=-viewFlipY;
  const point=toScreen(center);panX+=view.x-point.x;panY+=view.y-point.y;
  invalidate();
}
function resetContext(g,w,h) {
  g.setTransform(1,0,0,1,0,0);
  g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,w,h);
}
function onCanvasResize(){
  interruptColorPicking();
  positionColorPaletteWindow();positionBrushWheel();positionSelectionControls();
  const rect=cv.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const center=retainedView?.center??toPaper(viewCenter());
  if(retainedView){zoom=retainedView.zoom;rotation=retainedView.rotation;retainedView=null;}
  width=Math.max(1,rect.width); height=Math.max(1,rect.height);
  dpr=Math.min(devicePixelRatio||1,lighterCanvas?1.35:2,
    Math.sqrt((lighterCanvas?1060000:2600000)/(width*height)));
  const pixelsWide=Math.round(width*dpr),pixelsHigh=Math.round(height*dpr);
  if(cv.width!==pixelsWide||cv.height!==pixelsHigh){cv.width=pixelsWide;cv.height=pixelsHigh;}
  const verticalPadding=landscapeHeader.matches&&!document.body.classList.contains('focus')?28:height<500?60:139;
  fit=Math.max(.025,Math.min((width-(width<550?32:110))/canvasPaper().width,
    (height-verticalPadding)/canvasPaper().height));
  const view=viewCenter(),anchor=toScreen(center);panX+=view.x-anchor.x;panY+=view.y-anchor.y;
  positionFocusDock();positionReferenceWindow();
  updateViewIndicator();invalidate();
}
function showToast(str){
  const toast=$('toast');
  const parent=document.body.classList.contains('portal')?document.body:$('workspace');
  if(toast.parentElement!==parent)parent.append(toast);
  toast.textContent=str;toast.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,2900);
}
function snapshot(){
  // Artwork edits replace operation arrays, so history can share their immutable contents.
  return {...project,inkColor:color,layers:project.layers.map(layer=>({...layer}))};
}
function history(){
  undo.push(snapshot()); if(undo.length>48)undo.shift();
  redo=[]; updateHistory();
}
function updateHistory(){
  for(const [name,count] of [['undo',undo.length],['redo',redo.length]]){
    $(name).disabled=!count;
    const focus=$('focus'+(name==='undo'?'Undo':'Redo'));
    if(focus)focus.disabled=!count;
  }
}
function restoreHistory(from,to,keepTouches=false) {
  if(!from.length)return;
  studioSound.play(from===undo?'undo':'redo');
  cancelGesture(keepTouches);
  const paper=canvasPaper();
  to.push(snapshot());
  project=from.pop();color=project.inkColor??palette[0];
  changed();refreshUI();
  if(paper.width!==canvasPaper().width||paper.height!==canvasPaper().height)onCanvasResize();
}
function requestResult(request){
  return new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
}
async function readProjects(deleted=false){
  const records=database ? await requestResult(database.transaction('projects').objectStore('projects').getAll()) : [...sessionProjects.values()];
  return records.filter(item=>deleted===null||Boolean(item.deletedAt)===deleted).sort((a,b)=>b.revised-a.revised);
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
function setSaveStatus(text){
  const status=$('saveStatus');
  status.toggleAttribute('data-saving',text==='Saving…');
  if(status.textContent!==text)status.textContent=text;
}
function saveNow(){
  clearTimeout(saveTimer);saveTimer=null;
  if(!loaded||draftProject)return Promise.resolve();
  const item=snapshot();
  return updateCanvasRecord(item.id,current=>current?.deletedAt?null:item).then(()=>{
    if(project.id===item.id&&database&&!saveTimer)setSaveStatus('Saved on device');
  }).catch(()=>{
    if(project.id===item.id)setSaveStatus('Save failed');
    showToast('Could not save this canvas. Export a PNG to keep a copy.');
  });
}
function scheduleSave(){
  clearTimeout(saveTimer);
  const saveAfterGesture=()=>{
    if(gesture){
      saveTimer=setTimeout(saveAfterGesture,120);
    }else saveNow();
  };
  saveTimer=setTimeout(saveAfterGesture,200);
}
function changed(){
  numberArtworkEdits(project);
  project.revised=Date.now();
  if(!draftProject){
    if(database)setSaveStatus('Saving…');
    scheduleSave();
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
async function deleteCanvasPermanently(item,onlyDeleted=false){
  if(item.id===project.id){clearTimeout(saveTimer);saveTimer=null;}
  if(database){
    await new Promise((resolve,reject)=>{
      const tx=database.transaction('projects','readwrite'),store=tx.objectStore('projects');
      const read=store.get(item.id);
      read.onsuccess=()=>{if(read.result&&(!onlyDeleted||read.result.deletedAt))store.delete(item.id);};
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
    });
  }else{
    const record=sessionProjects.get(item.id);
    if(record&&(!onlyDeleted||record.deletedAt))sessionProjects.delete(item.id);
  }
  try{localStorage.removeItem('canvasView:'+item.id);}catch{}
  if(item.id===project.id){
    const next=(await readProjects())[0];activateCanvas(next??makeProject(),!next);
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
  activePref('canvasView:'+project.id,JSON.stringify({center:toPaper(viewCenter()),zoom,rotation}));
}
function waitForCanvasView(){
  clearTimeout(viewSettleTimer);
  viewSettleTimer=setTimeout(()=>{
    if(gesture&&!gesture.completed||viewAnimating){waitForCanvasView();return;}
    viewSettleTimer=undefined;
    saveCanvasView();invalidate();
  },140);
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
  const precision=precisionOptions(item.precision??{symmetry:item.symmetry?'vertical':'off'});
  if(item.selectionMask)getBitmap(item.selectionMask.src);
  return {...item,guide:guideModes.includes(item.guide)?item.guide:'dots',precision,
    paper:{...PAPER,color:'theme',...item.paper}};
}
async function initialize(){
  try{
    loadBrushPreferences();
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
function loadBrushPreferences(){
  for(const key of Object.keys(customBrushes))delete customBrushes[key];
  for(const key of Object.keys(brushSizes))delete brushSizes[key];
  try{
    for(const [key,profile] of Object.entries(JSON.parse(activePref('customBrushes')||'{}')??{})){
      if(profile&&Object.hasOwn(brushes,profile.base)&&typeof profile.name==='string'&&Number.isFinite(profile.size)){
        customBrushes[key]={...profile,icon:Object.hasOwn(icons,profile.icon)?profile.icon:brushes[profile.base].icon};
      }
    }
  }catch{} // A damaged brush preference must not block opening saved canvases.
  try{
    for(const [key,size] of Object.entries(JSON.parse(activePref('brushSizes')||'{}')??{})){
      if(Number.isFinite(size))brushSizes[key]=clamp(size,1,brushSizeLimit(key));
    }
  }catch{}
  loadStrokePreferences();
  if(!Object.hasOwn(brushes,brush)&&!Object.hasOwn(customBrushes,brush))brush=defaultBrush;
  inkSize=preferredBrushSize(currentBrushKey());
  refreshShortcutLayouts();
  updateBrush();
}
function getBitmap(src) {
  if(!imageCache.has(src)){
    const bitmap=new Image();
    bitmap.onload=()=>{if(imageCache.get(src)===bitmap)invalidate();};
    bitmap.onerror=()=>{if(imageCache.get(src)===bitmap)showToast('A reference image could not be loaded.');};
    imageCache.set(src,bitmap); bitmap.src=src;
  }
  return imageCache.get(src);
}
function brushStamp(tip,color){
  const key=tip+color;
  if(brushStamps.has(key))return brushStamps.get(key);
  const stamp=makeBuffer(16,16),g=stamp.getContext('2d');
  g.fillStyle=color;
  for(let i=0;i<tip.length;i++)if(tip[i]==='1')g.fillRect(i%16,Math.floor(i/16),1,1);
  brushStamps.set(key,stamp);
  if(brushStamps.size>24)brushStamps.delete(brushStamps.keys().next().value);
  return stamp;
}
function stampBrush(g,op,points,segmentWidth,texture){
  const random=texture?.random??randomSource(op.seed),rough=(op.rough??0)/100;
  const stamp=op.tip?brushStamp(op.tip,op.color):null;
  for(let i=texture?.first??0,end=texture?.end??points.length;i<end;i++){
    const a=points[Math.max(0,i-1)],b=points[i];
    const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/Math.max(1,op.size*.23)));
    for(let step=1;step<=steps;step++){
      const t=step/steps,size=segmentWidth(a,b,t)*(1-rough*random()*.45);
      const x=a.x+(b.x-a.x)*t+(random()-.5)*size*rough*.6;
      const y=a.y+(b.y-a.y)*t+(random()-.5)*size*rough*.6;
      g.globalAlpha=op.opacity*(1-rough*random()*.65);
      if(stamp)g.drawImage(stamp,x-size/2,y-size/2,size,size);
      else {g.beginPath();g.arc(x,y,size/2,0,Math.PI*2);g.fill();}
    }
  }
}

function penCenterline(points){
  const path=new Path2D();path.moveTo(points[0].x,points[0].y);
  for(let i=1;i<points.length;i++)path.lineTo(points[i].x,points[i].y);
  return path;
}

function penOutline(points,widthAt,square=false,first=0,end=points.length){
  const path=new Path2D(),right=new Float64Array((end-first)*2);
  for(let i=first;i<end;i++){
    const p=points[i],previous=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
    const dx=next.x-previous.x,dy=next.y-previous.y;
    const length=Math.hypot(dx,dy),radius=widthAt(p)/2;
    const nx=length?-dy/length*radius:0,ny=length?dx/length*radius:-radius;
    const cap=square?(i===0?-1:i===points.length-1?1:0):0;
    const x=p.x+cap*ny,y=p.y-cap*nx;
    if(i>first)path.lineTo(x+nx,y+ny);else path.moveTo(x+nx,y+ny);
    right[(i-first)*2]=x-nx;right[(i-first)*2+1]=y-ny;
  }
  for(let i=right.length-2;i>=0;i-=2)path.lineTo(right[i],right[i+1]);
  path.closePath();
  return path;
}

function strokeShape(g,op,points,texture,paths={},coverage=false) {
  if (!points.length) return;
  if(points.length===1&&['line','rect','ellipse','shape'].includes(op.type))return;
  const start=points[0], end=points.at(-1);
  g.save();g.strokeStyle=op.color;g.fillStyle=op.color;
  g.lineWidth=op.size;g.lineCap='round';g.lineJoin='round';g.globalAlpha=op.opacity;
  if(op.type==='text'){
    g.font=(op.fontWeight==='bold'?'bold ':'')+Math.max(12,op.fontSize??Math.max(18,op.size*3))+'px '+(op.fontFamily??'sans-serif');
    op.text.split('\n').forEach((line,i)=>g.fillText(line,start.x,start.y+i*(op.fontSize??Math.max(18,op.size*3))*1.22,900));
  }else if(op.type==='shape'){
    shapeOutline(g,op.shape,start,end);
  }else if(op.type==='line'||op.type==='frame-cut'){
    segment(g,start.x,start.y,end.x,end.y,op.color,op.size);
  }else if(op.type==='rect'||op.type==='frame'){
    g.strokeRect(start.x,start.y,end.x-start.x,end.y-start.y);
  }else if(op.type==='ellipse'){
    g.beginPath();g.ellipse((end.x+start.x)/2,(end.y+start.y)/2,Math.abs(end.x-start.x)/2,Math.abs(end.y-start.y)/2,0,0,Math.PI*2);g.stroke();
  }else if(op.type==='stroke'&&op.brush!=='eraser'&&penStyleFor(op.penStyle)){
    drawProfiledPen(g,op,points,penStyleFor(op.penStyle),texture,paths,coverage);
  }else if(coverage&&op.brush==='eraser'){
    g.globalAlpha=1;
    const chunks=paths.rounded??=roundedPenPaths(points,()=>op.size,texture?.first??0,
      texture?.end??points.length,roundedPenBatch);
    for(const chunk of chunks)g.fill(chunk);
  }else{
    const brushKey=op.brush==='eraser'?'eraser':op.brushKey??op.brush;
    const kind=brushes[op.brush]?.base??op.brush;
    const soft=brushKey==='soft',draft=brushKey==='draft',washWide=brushKey==='washWide';
    const chalkDust=brushKey==='chalkDust',mist=brushKey==='mist',spot=brushKey==='spot';
    const dry=brushKey==='dry',broad=brushKey==='broad';
    const speedTaper=start.speedWidth!==undefined;
    const evenPen=['fineliner','gel','techpen'].includes(kind);
    const flatNib=['marker','flat','highlighter','calligraphy'].includes(kind);
    if(kind==='eraser')g.globalCompositeOperation='destination-out';
    const widthAt=p=>op.size*(p.taper??1)*(p.speedWidth??1)*
      (kind==='fineliner'||kind==='gel'||kind==='techpen'&&(speedTaper||p.taper!==undefined)?1:
      speedTaper&&flatNib?(kind==='calligraphy'?.65:.9):
      kind==='ballpoint'?.65+.35*p.p:kind==='brushpen'?.14+1.4*p.p*p.p:
      kind==='marker'||kind==='highlighter'?.9:.32+1.03*p.p);
    const segmentWidth=(a,b,t)=>!speedTaper&&a.taper===undefined&&b.taper===undefined?
      widthAt(b):(1-t)*widthAt(a)+t*widthAt(b);
    if(kind!=='eraser'&&(op.tip||op.rough>0)){
      stampBrush(g,op,points,segmentWidth,texture);
    }else if(texturedBrushes.includes(kind)){
      const random=texture?.random??randomSource(op.seed);
      const wool=kind==='watercolor';
      const charcoal=kind==='charcoal', pastel=kind==='pastel',spray=kind==='spray';
      const alpha=wool?(washWide?.045:.075):pastel?(chalkDust?.16:.28):
        charcoal?(dry?.10:.18):spray?(mist?.055:spot?.28:.14):soft?.28:draft?.22:.38;
      const grains=pastel?(chalkDust?10:18):charcoal?(dry?4:13):spray?(mist?5:spot?15:11):soft?13:draft?4:7;
      const scatterScale=spray?(mist?.8:spot?.65:1.35):dry?1.65:1;
      const grainSize=pastel?(chalkDust?3.2:2.5):charcoal?(dry?.7:1.45):
        spray?(mist?.65:spot?1.55:1.3):soft?1.2:draft?.65:.95;
      const spacing=Math.max(1,op.size*(wool?.23:.22));
      g.globalAlpha=op.opacity*alpha;
      for(let i=texture?.first??0,end=texture?.end??points.length;i<end;i++){
        const a=points[Math.max(0,i-1)],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
        const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/spacing));
        const toWidth=widthAt(b);
        const fromWidth=speedTaper||a.taper!==undefined||b.taper!==undefined?widthAt(a):toWidth;
        const fromFade=(a.taper??1)*(a.speedWidth??1),toFade=(b.taper??1)*(b.speedWidth??1);
        for(let step=1;step<=steps;step++){
          const t=step/steps,x=a.x+dx*t,y=a.y+dy*t;
          const r=(fromWidth===toWidth?toWidth:(1-t)*fromWidth+t*toWidth)/2;
          if(wool){
            const spread=r*(washWide?1.15:.8+random()*.32);
            g.beginPath();g.ellipse(x+(random()-.5)*r*.45,y+(random()-.5)*r*.45,spread,spread*.84,random(),0,Math.PI*2);g.fill();
          }else{
            const fade=fromFade*(1-t)+toFade*t;
            for(let j=0;j<grains;j++){
              const angle=random()*Math.PI*2,scatter=r*Math.sqrt(random())*scatterScale;
              const size=(.45+random())*grainSize*fade;
              g.fillRect(x+Math.cos(angle)*scatter,y+Math.sin(angle)*scatter,size,size);
            }
          }
        }
      }
    }else if(op.rounded&&op.type==='stroke'&&continuousPens.includes(kind)&&kind!=='techpen'){
      const chunks=paths.rounded??=roundedPenPaths(points,widthAt,texture?.first??0,
        texture?.end??points.length,op.opacity===1?roundedPenBatch:points.length);
      for(const chunk of chunks)g.fill(chunk);
    }else if(flatNib){
      const nibWidth=kind==='calligraphy'?op.size*.65:op.size*.9;
      g.lineWidth=nibWidth;g.lineCap='butt';g.lineJoin='round';
      g.globalAlpha=op.opacity*(kind==='marker'?(broad?.38:.61):kind==='highlighter'?.30:1);
      if(speedTaper&&points.length>1)g.fill(paths.outline??=penOutline(points,widthAt));
      else g.stroke(paths.centerline??=penCenterline(points));
    }else if(kind==='techpen'&&(!speedTaper||points.length===1)){
      g.lineCap='square';
      if(points.length===1)g.fillRect(start.x-op.size/2,start.y-op.size/2,op.size,op.size);
      else{
        g.lineWidth=op.size;g.stroke(paths.centerline??=penCenterline(points));
      }
    }else if(kind==='eraser'||evenPen&&!speedTaper){
      g.globalAlpha=kind==='eraser'?1:op.opacity;
      g.lineCap='round';g.lineWidth=op.size;
      if(points.length===1){g.beginPath();g.arc(start.x,start.y,op.size/2,0,Math.PI*2);g.fill();}
      else g.stroke(paths.centerline??=penCenterline(points));
    }else if(continuousPens.includes(kind)){
      g.fill(paths.outline??=penOutline(points,widthAt,kind==='techpen'));
      if(kind!=='techpen'){
        const radius=widthAt(start)/2;
        g.beginPath();g.arc(start.x,start.y,radius,0,Math.PI*2);g.fill();
        const endRadius=widthAt(end)/2;
        g.beginPath();g.arc(end.x,end.y,endRadius,0,Math.PI*2);g.fill();
      }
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
const strokePathCache=new Map();
let strokePathSamples=0;
function pathsForStroke(op,coverage){
  const count=op.points.length;
  if(count<3||count>4096||op.points===preview?.points||op.tip||op.rough>0||
    texturedBrushes.includes(op.brush)||penStyleFor(op.penStyle)?.stamp)return {};
  const cached=strokePathCache.get(op);
  if(cached){
    strokePathCache.delete(op);
    if(cached.points===op.points&&cached.count===count&&cached.coverage===coverage){
      strokePathCache.set(op,cached);
      return cached.paths;
    }
    strokePathSamples-=cached.count;
  }
  // Keep only a bounded number of committed pen paths to reuse across raster scales.
  while(strokePathCache.size>=512||strokePathSamples+count>24000){
    const oldest=strokePathCache.keys().next().value;
    strokePathSamples-=strokePathCache.get(oldest).count;
    strokePathCache.delete(oldest);
  }
  const paths={};
  strokePathCache.set(op,{points:op.points,count,coverage,paths});
  strokePathSamples+=count;
  return paths;
}
function drawOp(g,op,texture,crop,coverage=false){
  if(op.guard){drawGuardedOp(g,op);return;}
  if(op.type==='effect-guide'){
    g.save();g.lineCap='round';g.lineJoin='round';g.lineWidth=op.size;g.strokeStyle='#77777755';
    const first=op.points[0];g.beginPath();g.moveTo(first.x,first.y);
    for(const point of op.points)g.lineTo(point.x,point.y);
    g.stroke();g.restore();return;
  }
  if(op.type==='lasso-move'){
    const {mask,bitmap,x,y}=op.move;
    g.save();g.globalCompositeOperation='destination-out';g.drawImage(mask,x,y);
    g.restore();
    g.save();g.transform(...lassoMatrix(op.move));g.drawImage(bitmap,0,0);g.restore();return;
  }
  if(!artworkTypes.includes(op.type))return;
  if(op.type==='shape-fill'){
    g.save();g.fillStyle=op.color;polygonPath(g,op.points);g.fill();g.restore();return;
  }
  if(op.type==='vector'){drawVector(g,op);return;}
  if(op.type==='image'||op.type==='erase-mask'||op.type==='raster-replace'){
    const im=getBitmap(op.src);
    if(im.complete&&im.naturalWidth){
      g.save();
      if(op.type==='erase-mask')g.globalCompositeOperation='destination-out';
      if(op.type==='raster-replace')g.clearRect(op.x,op.y,op.w,op.h);
      if(op.type==='image'&&op.matrix){
        g.transform(...op.matrix);g.drawImage(im,0,0,op.w,op.h);
      }else g.drawImage(im,op.x,op.y,op.w,op.h);
      g.restore();
    }else if(!im.complete)g.canvas.waitingImages?.add(im);
    return;
  }
  if(op.type==='transform'){
    const pixels=op.bitmap??getBitmap(op.src);
    if(!op.bitmap&&(!pixels.complete||!pixels.naturalWidth)){
      if(!pixels.complete)g.canvas.waitingImages?.add(pixels);
      return;
    }
    g.save();g.clearRect(op.x,op.y,op.w,op.h);
    g.transform(...op.matrix);g.drawImage(pixels,0,0,op.w,op.h);g.restore();
    return;
  }
  const alpha=strokeCoverage(op);
  if(alpha!==undefined&&!coverage){drawStrokeCoverage(g,op,alpha,crop);return;}
  const paths=op.type==='stroke'&&!texture?pathsForStroke(op,coverage):{};
  const drawPath=sample=>op.type==='special'?drawSpecialPen(g,op):strokeShape(g,op,op.points,sample,paths,coverage);
  // Incremental brushes still advance each texture sequence through every sample.
  const bounds=crop&&!texture&&op.type==='stroke'&&op.copies?.length?strokeArea(op):null;
  if(!bounds||overlapsRaster(bounds,crop))drawPath(texture?.normal);
  if(op.mirror&&op.type!=='text'&&op.type!=='special')
    strokeShape(g,op,op.points.map(p=>({...p,x:(op.mirrorWidth??PAPER.width)-p.x})),texture?.mirror,{},coverage);
  op.copies?.forEach((matrix,i)=>{
    if(bounds&&!copyOverlapsRaster(bounds,matrix,crop))return;
    g.save();g.transform(...matrix);drawPath(texture?.copies[i]);g.restore();
  });
}
const strokeBounds=new WeakMap();
function strokeArea(op){
  const cached=strokeBounds.get(op);
  if(cached?.points===op.points&&cached.count===op.points.length)return cached.bounds;
  const bounds=strokeSampleBounds(op.points,0,op.size*3+4);
  strokeBounds.set(op,{bounds,points:op.points,count:op.points.length});
  return bounds;
}
function strokeSampleBounds(points,first,pad,end=points.length){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(let i=first;i<end;i++){
    const p=points[i];
    left=Math.min(left,p.x);top=Math.min(top,p.y);right=Math.max(right,p.x);bottom=Math.max(bottom,p.y);
  }
  return [left-pad,top-pad,right+pad,bottom+pad];
}
function overlapsRaster(bounds,crop){
  return bounds[0]<=crop[2]&&bounds[1]<=crop[3]&&bounds[2]>=crop[0]&&bounds[3]>=crop[1];
}
function transformedBounds([left,top,right,bottom],[a,b,c,d,tx,ty]){
  const cx=(left+right)/2,cy=(top+bottom)/2,rx=(right-left)/2,ry=(bottom-top)/2;
  const x=a*cx+c*cy+tx,y=b*cx+d*cy+ty;
  const dx=Math.abs(a)*rx+Math.abs(c)*ry,dy=Math.abs(b)*rx+Math.abs(d)*ry;
  return [x-dx,y-dy,x+dx,y+dy];
}
function copyOverlapsRaster(bounds,matrix,crop){
  return overlapsRaster(transformedBounds(bounds,matrix),crop);
}
function strokeCoverage(op){
  if(op.type!=='stroke'||!op.coverage)return;
  if(op.brush==='eraser')return 1;
  const style=penStyleFor(op.penStyle);
  if(isRoundedStyle(style)||style?.square)return op.opacity*(style.opacity??1);
}
function blendStrokeCoverage(g,bitmap,op,alpha,patch){
  g.save();g.setTransform(1,0,0,1,0,0);
  if(op.brush==='eraser')g.globalCompositeOperation='destination-out';
  g.globalAlpha*=alpha;
  drawRasterPatch(g,bitmap,patch);
  g.restore();
}
function drawRasterPatch(g,bitmap,patch){
  if(patch){
    const [x,y,w,h]=patch;
    g.drawImage(bitmap,x,y,w,h,x,y,w,h);
  }else g.drawImage(bitmap,0,0);
}
const strokeCoverageBitmap=makeBuffer(1,1);
function strokeRasterPatches(op,bounds,raster,width,height){
  const placements=[bounds];
  if(op.mirror)placements.push(transformedBounds(bounds,[-1,0,0,1,op.mirrorWidth??PAPER.width,0]));
  for(const matrix of op.copies??[])placements.push(transformedBounds(bounds,matrix));
  const patches=[];
  for(const placement of placements){
    const [left,top,endX,endY]=transformedBounds(placement,raster);
    const x=Math.max(0,Math.floor(left)-2),y=Math.max(0,Math.floor(top)-2);
    const w=Math.min(width,Math.ceil(endX)+2)-x,h=Math.min(height,Math.ceil(endY)+2)-y;
    if(w>0&&h>0)patches.push([x,y,w,h]);
  }
  return patches;
}
function unionRasterPatches(patches){
  let x=Infinity,y=Infinity,right=0,bottom=0;
  for(const [left,top,w,h] of patches){
    x=Math.min(x,left);y=Math.min(y,top);
    right=Math.max(right,left+w);bottom=Math.max(bottom,top+h);
  }
  if(right>x&&bottom>y)return [x,y,right-x,bottom-y];
}
function strokeRasterPatch(op,raster,width,height){
  return unionRasterPatches(strokeRasterPatches(op,strokeArea(op),raster,width,height));
}
function drawStrokeCoverage(g,op,alpha,crop){
  const {a,b,c,d,e,f}=g.getTransform(),{width,height}=g.canvas;
  const patch=strokeRasterPatch(op,[a,b,c,d,e,f],width,height);
  if(!patch)return;
  const [x,y,w,h]=patch;
  const bitmap=strokeCoverageBitmap;
  if(bitmap.width!==width||bitmap.height!==height){bitmap.width=width;bitmap.height=height;}
  const mask=bitmap.getContext('2d');
  // Keep the live raster's origin so replay rounds antialiased edges the same way.
  mask.setTransform(1,0,0,1,0,0);mask.clearRect(x,y,w,h);
  mask.setTransform(a,b,c,d,e,f);
  drawOp(mask,op,null,crop,true);
  blendStrokeCoverage(g,bitmap,op,alpha,patch);
}
function intersectsRaster(op,crop){
  return !crop||op.type!=='stroke'||op.mirror||op.copies?.length||!op.points.length||overlapsRaster(strokeArea(op),crop);
}
function renderLayer(g, layer, pending,crop){
  if(layer.sample)g.drawImage(studyBitmap(layer.sample),0,0);
  for(const op of layer.ops)if(intersectsRaster(op,crop))drawOp(g,op,null,crop);
  if(pending)drawOp(g,pending);
}
function invalidate(){
  if(drawPending)return;
  drawPending=true;
  requestAnimationFrame(()=>{
    drawPending=false;
    if(!document.body.classList.contains('portal')){
      if(viewIndicatorPending)updateViewIndicator();
      paint();
      if(!$('inspector').inert&&!gesture&&!canvasViewIsMoving())queueLayerThumbnails();
    }
  });
}
function makeBuffer(w=PAPER.width,h=PAPER.height){
  const buffer=document.createElement('canvas');buffer.width=w;buffer.height=h;
  return buffer;
}
const paperDraft=makeBuffer(1,1), screenDraft=makeBuffer(1,1),overflowBuffer=makeBuffer(1,1);
const paperStacks=[],viewStacks=[],overflowStack=makeBuffer(1,1);
const paperBlendLayers=new Map(),viewBlendLayers=new Map(),activeViewLayer=new Map();
let cachedView,paperRasterState;
const liveTipBuffer=makeBuffer(1,1),liveCoverageLayer=makeBuffer(1,1);
let cachedLiveStroke;
function syncStrokeRaster(target,source,w,h,patches,overlay){
  if(!patches||target.width!==w||target.height!==h){
    if(target.width!==w||target.height!==h){target.width=w;target.height=h;}
    const g=target.getContext('2d');
    resetContext(g,w,h);g.drawImage(source,0,0);
    overlay?.(g);
    return g;
  }
  const g=target.getContext('2d');
  g.setTransform(1,0,0,1,0,0);
  for(const patch of patches){
    const [x,y,width,height]=patch;
    g.clearRect(x,y,width,height);
    g.drawImage(source,x,y,width,height,x,y,width,height);
    overlay?.(g,patch);
  }
  return g;
}
function liveStrokePoints(drawing,points,tail){
  if(!tail.length&&!drawing?.liveSamples)return points;
  // Extend the stable prefix once per sample and replace only the uncommitted tail.
  if(drawing.liveSamples?.source!==points)drawing.liveSamples={source:points,points:[],count:0};
  const samples=drawing.liveSamples;
  samples.points.length=points.length+tail.length;
  for(let i=samples.count;i<points.length;i++)samples.points[i]=points[i];
  for(let i=0;i<tail.length;i++)samples.points[points.length+i]=tail[i];
  samples.count=points.length;
  return samples.points;
}
function sameSignature(a,b){
  return a?.length===b.length&&b.every((value,i)=>value===a[i]);
}
function rasterHasNewImages(buffer){
  if(buffer?.waitingImages)for(const image of buffer.waitingImages)
    if(image.complete&&image.naturalWidth)return true;
  return false;
}
let rasterUndoTarget=null,rasterUndoArea=0;
const rasterUndoPatches=new Map();
function resetRasterUndo(target=null){
  rasterUndoTarget=target;rasterUndoArea=0;rasterUndoPatches.clear();
}
function rememberStrokeRaster(target,patch,version){
  if(target!==rasterUndoTarget)resetRasterUndo(target);
  if(rasterUndoPatches.has(version))return;
  const [x,y,w,h]=patch??[0,0,0,0],area=w*h;
  // Limit both the largest patch and the total history held in pixel memory.
  const budget=canvasRasterBudget();
  if(area>budget/3)return;
  while(rasterUndoPatches.size>=48||rasterUndoArea+area>budget){
    const first=rasterUndoPatches.keys().next().value;
    rasterUndoArea-=rasterUndoPatches.get(first).area;
    rasterUndoPatches.delete(first);
  }
  const pixels=patch?makeBuffer(w,h):null;
  if(pixels)pixels.getContext('2d').drawImage(target,x,y,w,h,0,0,w,h);
  rasterUndoArea+=area;
  rasterUndoPatches.set(version,{x,y,area,pixels});
}
function restoreStrokeRaster(g,from,to){
  if(g.canvas!==rasterUndoTarget||from.count<=to.count)return false;
  const patches=[];
  let version=from;
  while(version&&version.count>to.count){
    const patch=rasterUndoPatches.get(version);
    if(!patch)return false;
    patches.push(patch);version=version.parent;
  }
  if(version!==to)return false;
  g.save();g.setTransform(1,0,0,1,0,0);
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  for(const {x,y,pixels} of patches){
    if(!pixels)continue;
    g.clearRect(x,y,pixels.width,pixels.height);
    g.drawImage(pixels,x,y);
  }
  g.restore();
  return true;
}
function layerBuffer(layer,raster,signature,configure,w,h,crop,draft){
  const limit=clamp(Math.floor((lighterCanvas?1800000:4200000)/(w*h)),1,6);
  while(raster.size>limit)raster.delete(raster.keys().next().value);
  let buffer=raster.get(layer.id);
  if(!buffer){
    buffer=raster.size<limit?makeBuffer(w,h):overflowBuffer;
    if(buffer!==overflowBuffer)raster.set(layer.id,buffer);
  }
  const stable=buffer.width===w&&buffer.height===h&&sameSignature(buffer.signature,signature)&&!rasterHasNewImages(buffer);
  if(!stable||buffer.ops!==layer.ops||buffer.layerId!==layer.id){
    if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;}
    const g=buffer.getContext('2d');
    const version=operationVersion(layer.ops),cached=buffer.operationsVersion;
    const compatible=stable&&buffer.layerId===layer.id&&buffer.ops&&cached&&cached.count===buffer.ops.length;
    const append=compatible&&extendsOperations(version,cached);
    const last=layer.ops.at(-1);
    if(append)configure(g);
    const promoted=append&&layer.ops.length===cached.count+1&&last===draft?.pending&&last.points===draft.points&&
      draft.base===buffer&&draft.baseSignature===buffer.signature&&draft.baseOps===buffer.ops;
    const capture=append&&draft&&buffer!==overflowBuffer&&layer.id===project.active&&!buffer.waitingImages?.size&&
      version.count===cached.count+1&&last.type==='stroke';
    let patch;
    if(capture||promoted){
      const {a,b,c,d,e,f}=g.getTransform();
      patch=strokeRasterPatch(last,[a,b,c,d,e,f],w,h);
      if(capture)rememberStrokeRaster(buffer,patch,version);
    }
    if(promoted){
      // Finish the few samples after the cached preview instead of painting the entire stroke again.
      const pen=draft.getContext('2d'),alpha=strokeCoverage(last);
      if(patch){
        configure(pen);drawOp(pen,last,draft.texture,crop,alpha!==undefined);
        if(alpha!==undefined)blendStrokeCoverage(g,draft,last,alpha,patch);
        else{
          const [x,y,width,height]=patch;
          g.setTransform(1,0,0,1,0,0);
          g.clearRect(x,y,width,height);
          g.drawImage(draft,x,y,width,height,x,y,width,height);
        }
      }
      draft.pending=null;
    }else if(append){
      for(let i=buffer.ops.length;i<layer.ops.length;i++)if(intersectsRaster(layer.ops[i],crop))drawOp(g,layer.ops[i],null,crop);
    }else if(!compatible||!restoreStrokeRaster(g,cached,version)){
      if(buffer===rasterUndoTarget)resetRasterUndo();
      resetContext(g,w,h);buffer.waitingImages=new Set();configure(g);renderLayer(g,layer,null,crop);
    }
    buffer.signature=signature;buffer.ops=layer.ops;buffer.operationsVersion=version;buffer.layerId=layer.id;
  }
  return buffer;
}
function layerImage(layer,raster,signature,configure,w,h,draft,pending,crop){
  const buffer=layerBuffer(layer,raster,signature,configure,w,h,crop,draft);
  if(!pending)return buffer;
  draft.damage=draft.initialDamage=undefined;
  const guarded=pending.guard;
  if(guarded?.alpha&&pending.type==='stroke'&&pending.brush==='eraser')return buffer;
  const selection=pending.type==='stroke'?guarded?.mask:undefined;
  const stencil=selection&&getBitmap(selection.src);
  if(stencil&&!stencil.naturalWidth)return buffer;
  const resized=draft.width!==w||draft.height!==h;
  if(resized){draft.width=w;draft.height=h;}
  const g=draft.getContext('2d');
  const drawing=pending.type==='stroke'&&pending.points===preview?.points?gesture:null;
  const live=drawing?.realtime;
  const settings=drawing?.stabilizer;
  const forceFade=settings?.fade&&(settings.startFade||settings.endFade);
  const tail=live?realtimeStrokeTail(pending.points,live.raw,live.viewScale):[];
  const profile=drawing?.speedTaper&&!forceFade?
    speedStrokeProfile(pending.points,tail,drawing.speedTaper,drawing.strokeViewScale,true):null;
  // Force Fade depends on the final stroke length. Apply it at commit.
  const points=profile?.points??liveStrokePoints(drawing,pending.points,tail);
  const penStyle=penStyleFor(pending.penStyle);
  const coverage=strokeCoverage(pending),hasCoverage=coverage!==undefined;
  const alphaLock=Boolean(guarded?.alpha);
  const useOverlay=hasCoverage||alphaLock||Boolean(selection);
  const rounded=hasCoverage||pending.rounded&&pending.opacity===1&&(penStyle?.opacity??1)===1;
  const incremental=pending.type==='stroke'&&
    (rounded||penStyle?.stamp||pending.tip||pending.rough>0||texturedBrushes.includes(pending.brush));
  const source=drawing?preview:pending;
  const op=incremental&&guarded?{...pending,guard:undefined}:pending;
  const stableSamples=profile?.stableCount??pending.points?.length??0;
  // Keep the neighboring samples used to smooth the moving end of the path.
  const lookahead=rounded?roundedPenReach+1:0;
  const stableCount=rounded?Math.max(0,Math.floor((stableSamples-lookahead)/roundedPenBatch)*roundedPenBatch):stableSamples;
  const reset=resized||!incremental||draft.pending!==source||draft.alphaLock!==alphaLock||
    draft.selection!==selection||draft.base!==buffer||
    draft.baseSignature!==buffer.signature||draft.baseOps!==buffer.ops||
    draft.headSpan!==profile?.start||draft.texture?.normal.first>stableCount;
  if(reset){
    if(cachedLiveStroke?.draft===draft)cachedLiveStroke=null;
    resetContext(g,w,h);
    if(!incremental||!useOverlay)g.drawImage(buffer,0,0);
    draft.pending=incremental?source:null;
    draft.alphaLock=alphaLock;
    draft.selection=selection;
    draft.points=pending.points;
    draft.headSpan=profile?.start;
    draft.base=buffer;draft.baseSignature=buffer.signature;draft.baseOps=buffer.ops;
    draft.texture=incremental?{
      normal:{first:0,random:randomSource(pending.seed)},mirror:{first:0,random:randomSource(pending.seed)},
      copies:(pending.copies??[]).map(()=>({first:0,random:randomSource(pending.seed)}))
    }:null;
  }
  configure(g);
  if(incremental){
    const streams=[draft.texture.normal,draft.texture.mirror,...draft.texture.copies];
    if(draft.texture.normal.first<stableCount){
      for(const sample of streams)sample.end=stableCount;
      drawOp(g,{...op,points},draft.texture,crop,hasCoverage);
      for(const sample of streams){sample.first=stableCount;sample.end=undefined;}
    }
  }else{
    drawOp(g,{...op,points},null,crop);
    return draft;
  }
  const last=cachedLiveStroke?.draft===draft?cachedLiveStroke:null;
  const pad=op.size*3+4;
  const tipStart=Math.max(0,stableCount-(lookahead||1));
  const hasTip=points.length>stableCount;
  const matrix=g.getTransform();
  const rasterMatrix=[matrix.a,matrix.b,matrix.c,matrix.d,matrix.e,matrix.f];
  let patches;
  if(last){
    const damage=strokeSampleBounds(points,Math.min(Math.max(0,last.count-1),tipStart),pad);
    if(last.tipBounds){
      const [left,top,right,bottom]=last.tipBounds;
      damage[0]=Math.min(damage[0],left);damage[1]=Math.min(damage[1],top);
      damage[2]=Math.max(damage[2],right);damage[3]=Math.max(damage[3],bottom);
    }
    patches=strokeRasterPatches(op,damage,rasterMatrix,w,h);
  }else draft.initialDamage=strokeRasterPatches(op,strokeSampleBounds(points,0,pad),rasterMatrix,w,h);
  draft.damage=patches;
  let bitmap=draft;
  let tipBounds;
  if(hasTip){
    // Restore the previous tip and the new stable samples before drawing the moving tip.
    const tip=syncStrokeRaster(liveTipBuffer,draft,w,h,last?.tipBounds?patches:null);
    const tipPoints=points.slice(tipStart);
    tipBounds=strokeSampleBounds(tipPoints,0,pad);
    configure(tip);
    const clone=sample=>({first:stableCount-tipStart,random:sample.random.clone()});
    const {normal,mirror,copies}=draft.texture;
    drawOp(tip,{...op,points:tipPoints},
      {normal:clone(normal),mirror:clone(mirror),copies:copies.map(clone)},null,hasCoverage);
    bitmap=liveTipBuffer;
  }
  cachedLiveStroke={draft,count:stableCount,tipBounds};
  if(!useOverlay)return bitmap;
  syncStrokeRaster(liveCoverageLayer,buffer,w,h,patches,(composed,patch)=>{
    if(stencil){
      const area=patch??unionRasterPatches(draft.initialDamage??patches);
      if(area){
        const [x,y,width,height]=area;
        compositeMaskedStroke(composed,op,coverage??1,guarded,stencil,area,matrix,p=>{
          p.drawImage(bitmap,x,y,width,height,0,0,width,height);
        });
      }
      return;
    }
    if(alphaLock)composed.globalCompositeOperation='source-atop';
    blendStrokeCoverage(composed,bitmap,op,coverage??1,patch);
    composed.globalCompositeOperation='source-over';
  });
  return liveCoverageLayer;
}
function stackImage(stack,layers,raster,background){
  const {width,height,configure,signature:frame,buffers,crop}=raster;
  if(stack.width!==width||stack.height!==height){stack.width=width;stack.height=height;stack.signature=null;}
  const signature=[background,...frame,...layers.flatMap(layer=>[layer.id,layer.ops,layer.opacity,layer.sample,layer.blend])];
  const cached=stack.signature;
  const samePrefix=cached&&cached.length<=signature.length&&cached.every((value,i)=>value===signature[i])&&!rasterHasNewImages(stack);
  if(samePrefix&&cached.length===signature.length)return stack;
  const start=samePrefix?(cached.length-frame.length-1)/5:0;
  const g=stack.getContext('2d');
  if(!samePrefix){
    resetContext(g,width,height);stack.waitingImages=new Set();
    if(background){g.fillStyle=background;g.fillRect(0,0,width,height);}
  }
  for(const layer of layers.slice(start)){
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;
    const buffer=layerBuffer(layer,buffers,[layer.sample,...frame],configure,width,height,crop);
    g.drawImage(buffer,0,0);
    for(const image of buffer.waitingImages)stack.waitingImages.add(image);
  }
  g.globalAlpha=1;stack.signature=signature;
  return stack;
}
function compositeSignature(layers,end,signature,solo){
  const key=[solo,...signature];
  for(let i=0;i<end;i++){
    const layer=layers[i];
    key.push(layer.id,layer.ops,layer.visible,layer.opacity,layer.sample,layer.blend,
      layer.clip,layer.tone,layer.kind,layer.filter);
  }
  return key;
}
function drawCachedLayers(g,raster,draw,pending,background){
  const {width,height,configure,signature,stacks,buffers,active,blended,draft,crop}=raster;
  const solo=studioSoloId(project);
  if(needsLayerComposite(project.layers)){
    const layers=project.layers;
    const frame=draft===paperDraft?paperComposite:viewComposite;
    if(frame.width!==width||frame.height!==height){
      frame.width=width;frame.height=height;frame.signature=frame.liveStroke=null;
    }
    const fingerprint=compositeSignature(layers,layers.length,signature,solo);
    if(!pending&&sameSignature(frame.signature,fingerprint)&&!rasterHasNewImages(frame)){
      draw(frame);return;
    }
    const willReadFrequently=layers.some(layer=>computedBlends.has(layer.blend));
    const target=frame.getContext('2d',{willReadFrequently});
    const imagesReady=rasterHasNewImages(frame);
    const previousImages=frame.waitingImages;
    frame.waitingImages=new Set();
    for(const key of active.keys())if(key!==project.active)active.delete(key);
    const bitmapFor=(layer,destination)=>{
      const current=layer.id===project.active,cache=current?active:buffers;
      const bitmap=layerImage(layer,cache,[layer.sample,...signature],configure,width,height,draft,
        pending?.layerId===layer.id?previewEdit(layer,pending):null,crop);
      for(const image of cache.get(layer.id)?.waitingImages??bitmap.waitingImages??[])destination.waitingImages.add(image);
      return bitmap;
    };
    const liveId=pending?.layerId??project.active;
    const activeIndex=layers.findIndex(layer=>layer.id===liveId);
    const liveLayer=layers[activeIndex];
    let start=Math.max(0,activeIndex);
    // Keep the clipping base in the live portion whenever the active layer is clipped.
    while(start>0&&(layers[start].clip||layers[start].kind==='adjustment'))start--;
    let patch,liveBitmap;
    // Ordinary and computed blends depend only on the pixels at the same position.
    // Recompose the full frame when clipping or an adjustment needs a broader redraw.
    const sameStroke=frame.liveStroke===pending&&sameSignature(frame.liveSignature,fingerprint);
    const settledBase=sameSignature(frame.signature,fingerprint);
    if(pending?.type==='stroke'&&(sameStroke||settledBase)&&!imagesReady&&liveLayer?.visible&&(!solo||solo===liveId)&&
      !layers.slice(start).some(layer=>layer.clip||layer.kind==='adjustment'||layer.tone&&layer.tone!=='off')){
      liveBitmap=bitmapFor(liveLayer,frame);
      const damage=settledBase?draft.initialDamage??draft.damage:draft.damage;
      if(damage){
        for(const image of previousImages??[])frame.waitingImages.add(image);
        patch=unionRasterPatches(damage);
        if(!patch){draw(frame);return;}
      }
    }
    if(patch)target.clearRect(...patch);
    else resetContext(target,width,height);
    frame.signature=pending?null:fingerprint;
    frame.liveStroke=pending;
    frame.liveSignature=pending?fingerprint:null;
    if(start){
      const prefix=frame.prefixRaster??=makeBuffer(1,1);
      const prefixKey=compositeSignature(layers,start,signature,solo);
      if(prefix.width!==width||prefix.height!==height||!sameSignature(prefix.signature,prefixKey)||rasterHasNewImages(prefix)){
        if(prefix.width!==width||prefix.height!==height){prefix.width=width;prefix.height=height;}
        const context=prefix.getContext('2d',{willReadFrequently});
        resetContext(context,width,height);
        prefix.waitingImages=new Set();
        compositeLayerStack(prefix,layers,layer=>bitmapFor(layer,prefix),configure,solo,{end:start,workspace:frame});
        prefix.signature=prefixKey;
      }
      drawRasterPatch(target,prefix,patch);
      for(const image of prefix.waitingImages)frame.waitingImages.add(image);
    }
    compositeLayerStack(frame,layers,layer=>layer===liveLayer&&liveBitmap?liveBitmap:bitmapFor(layer,frame),
      configure,solo,{start,patch});
    draw(frame);return;
  }
  const layers=project.layers.filter(layer=>layer.visible&&(!solo||layer.id===solo));
  const live=new Set(layers.map(layer=>layer.id));
  const activeId=pending?.layerId??project.active;
  for(const [key,buffer] of active){
    if(key===activeId&&live.has(key))continue;
    active.delete(key);
    if(live.has(key)){
      buffers.delete(key);buffers.set(key,buffer);
    }
  }
  for(const cache of [buffers,blended])for(const key of cache.keys())if(!live.has(key))cache.delete(key);
  let group=[],index=0;
  const drawGroup=base=>{
    if(!group.length)return;
    // Normal layers can share a bitmap. Blend modes still combine with the layers below them.
    const stack=index<4?(stacks[index]??=makeBuffer(1,1)):overflowStack;
    index++;
    draw(stackImage(stack,group,raster,base));group=[];
  };
  const activeIndex=layers.findIndex(layer=>layer.id===activeId);
  const lower=activeIndex<0?layers.length:activeIndex;
  let start=0;
  if(background&&layers.slice(0,lower).some(layer=>layer.blend!=='source-over')){
    // A uniform paper backdrop lets lower blend layers be combined once per artwork edit.
    group=layers.slice(0,lower);drawGroup(background);start=lower;
  }
  for(let i=start;i<layers.length;i++){
    const layer=layers[i];
    const current=layer.id===activeId;
    if(!current&&layer.blend==='source-over'){group.push(layer);continue;}
    drawGroup();
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;
    draw(layerImage(layer,current?active:blended,[layer.sample,...signature],configure,width,height,
      draft,pending?.layerId===layer.id?previewEdit(layer,pending):null,crop));
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
  }
  drawGroup();
  stacks.length=Math.min(stacks.length,index);
}
function drawPaperLayers(g,includePreview=true,background){
  const paper=canvasPaper(),scale=Math.min(1,Math.sqrt(canvasRasterBudget()/(paper.width*paper.height)));
  const w=Math.ceil(paper.width*scale),h=Math.ceil(paper.height*scale);
  const configure=target=>target.setTransform(w/paper.width,0,0,h/paper.height,0,0);
  drawCachedLayers(g,{width:w,height:h,configure,signature:[paper.width,paper.height],
    stacks:paperStacks,buffers:paperLayers,active:activePaperLayer,blended:paperBlendLayers,draft:paperDraft},
    bitmap=>g.drawImage(bitmap,0,0,paper.width,paper.height),includePreview?preview:null,background);
  paperRasterState=[project,project.revised,paper.width,paper.height,lighterCanvas];
}
function drawViewportLayers(g,bounds,pixelated,scale,background,moving){
  const [left,top,right,bottom]=bounds,paper=canvasPaper();
  const desired=pixelated?1:scale;
  const cached=cachedView;
  const covers=cached&&left>=cached.crop[0]&&top>=cached.crop[1]&&right<=cached.crop[2]&&bottom<=cached.crop[3];
  // Scale the existing pixels while navigating. New regions use a broad, lighter raster.
  const needsDetail=!moving&&cached&&(cached.navigation||cached.pixelated!==pixelated||
    desired>cached.desired*1.45||desired<cached.desired/1.7);
  if(!covers||needsDetail){
    const margin=moving?.85:.28;
    const dx=(right-left)*margin,dy=(bottom-top)*margin;
    const x=Math.floor(left-dx),y=Math.floor(top-dy);
    const w=Math.ceil(right+dx)-x,h=Math.ceil(bottom+dy)-y;
    const budget=moving?(lighterCanvas?150000:320000):pixelated?2300000:canvasRasterBudget();
    const ratio=Math.min(desired,4096/Math.max(w,h),Math.sqrt(budget/(w*h)));
    const width=Math.max(1,Math.floor(w*ratio)),height=Math.max(1,Math.floor(h*ratio));
    const sx=width/w,sy=height/h;
    cachedView={x,y,w,h,width,height,desired,pixelated,navigation:moving,crop:[x,y,x+w,y+h],
      configure:target=>target.setTransform(sx,0,0,sy,-x*sx,-y*sy)};
  }
  const {x,y,w,h}=cachedView;
  const raster={...cachedView,signature:[x,y,w,h,paper.width,paper.height],stacks:viewStacks,
    buffers:views,active:activeViewLayer,blended:viewBlendLayers,draft:screenDraft};
  drawCachedLayers(g,raster,bitmap=>g.drawImage(bitmap,x,y,w,h),preview,background);
}
const paperBackdrop=makeBuffer(1,1),paperComposite=makeBuffer(1,1),viewComposite=makeBuffer(1,1);
function clipToPaper(g,w,h){
  g.beginPath();g.rect(0,0,w,h);g.clip();
}
function paintPaper(g,rect,fixed,shadow,pos,paper,guides,bounds){
  const [left,top,right,bottom]=rect;
  g.fillStyle=paper;
  if(shadow){
    const depth=Math.min(1,pos.scale)*dpr;
    g.shadowColor='#00000055';g.shadowOffsetY=5*depth;g.shadowBlur=18*depth;
  }
  g.fillRect(left,top,right-left,bottom-top);
  g.shadowColor='transparent';
  overlayPaper(g,canvasPaper(),left,top,right-left,bottom-top,true);
  if(guides){
    g.save();
    if(fixed)clipToPaper(g,right,bottom);
    drawPrecisionGuides(g,rect,bounds);
    g.restore();
  }
}
function paintArtwork(g,showGuides){
  resetContext(g,cv.width,cv.height);
  const pos=position(),{width:paperWidth,height:paperHeight}=canvasPaper();
  const viewport=[{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}].map(toPaper);
  const fixed=project.surface==='fixed';
  const bounds=[
    Math.min(...viewport.map(p=>p.x)),Math.min(...viewport.map(p=>p.y)),
    Math.max(...viewport.map(p=>p.x)),Math.max(...viewport.map(p=>p.y))
  ];
  const rect=fixed?[0,0,paperWidth,paperHeight]:bounds;
  const paper=paperColor(),settings=project.precision;
  const guides=showGuides&&(project.guide!=='off'||settings.ruler!=='off'||settings.symmetry!=='off'||settings.manga);
  const settingsPaper=canvasPaper();
  const hasPattern=[settingsPaper.texture,settingsPaper.preview].some(value=>value&&value!=='off');
  const uniform=guides||hasPattern?undefined:paper;
  const viewMoving=g===ctx&&canvasViewIsMoving();
  const shadow=!viewMoving&&!lighterCanvas&&fixed&&
    (bounds[0]<0||bounds[1]<0||bounds[2]>paperWidth||bounds[3]>paperHeight);
  g.save();
  if(showGuides&&!viewMoving&&(guides||hasPattern||shadow)){
    const signature=[cv.width,cv.height,width,height,dpr,pos.x,pos.y,pos.scale,pos.angle,
      fixed,shadow,paperWidth,paperHeight,paper,project.guide,settings,settingsPaper,viewFlipX,viewFlipY];
    if(!sameSignature(paperBackdrop.signature,signature)){
      if(paperBackdrop.width!==cv.width||paperBackdrop.height!==cv.height){
        paperBackdrop.width=cv.width;paperBackdrop.height=cv.height;
      }
      const backdrop=paperBackdrop.getContext('2d');
      resetContext(backdrop,cv.width,cv.height);transform(backdrop,dpr,pos);
      paintPaper(backdrop,rect,fixed,shadow,pos,paper,guides,bounds);
      paperBackdrop.signature=signature;
    }
    g.drawImage(paperBackdrop,0,0);
    transform(g,dpr,pos);
  }else{
    transform(g,dpr,pos);
    paintPaper(g,rect,fixed,shadow,pos,paper,guides,bounds);
  }
  if(fixed)clipToPaper(g,paperWidth,paperHeight);
  const pixelated=project.precision.pixels&&pos.scale*dpr>1;
  g.imageSmoothingEnabled=!pixelated;
  const paperReady=viewMoving&&sameSignature(paperRasterState,[project,project.revised,paperWidth,paperHeight,lighterCanvas]);
  if(fixed&&!pixelated&&(viewMoving?paperReady:paperWidth*paperHeight<=2300000&&zoom<=2)){
    drawPaperLayers(g,true,uniform);
  }else{
    const pixelBounds=[Math.floor(bounds[0]),Math.floor(bounds[1]),Math.ceil(bounds[2]),Math.ceil(bounds[3])];
    drawViewportLayers(g,pixelBounds,pixelated,pos.scale*dpr,uniform,viewMoving);
  }
  if(showGuides&&gesture?.measureEnd)paintMeasure(g,gesture.start,gesture.measureEnd);
  g.restore();
}
function paint(){
  paintArtwork(ctx,true);
  paintLayerMask(ctx);
  paintRegion(ctx);
  paintVector(ctx);
}
function paintMeasure(g,a,b){
  const start=toScreen(a),end=toScreen(b);
  g.setTransform(dpr,0,0,dpr,0,0);g.setLineDash([5,5]);
  segment(g,start.x,start.y,end.x,end.y,'#555555',1.6);
  g.setLineDash([]);
  const value=Math.round(Math.hypot(b.x-a.x,b.y-a.y))+' px · '+Math.round(Math.atan2(a.y-b.y,b.x-a.x)*180/Math.PI)+'°';
  g.font='600 12px sans-serif'; const w=g.measureText(value).width+15;
  g.fillStyle='#222222';g.fillRect(end.x+7,end.y-29,w,22);g.fillStyle='#fff';g.fillText(value,end.x+14,end.y-14);
  $('statusLine').textContent=value;
}

function localPoint(event,rect=cv.getBoundingClientRect()) {
  return {x:event.clientX-rect.left,y:event.clientY-rect.top,p:event.pointerType==='pen'?clamp(event.pressure||.25,.08,1):.58};
}
function snapAt(point,start){
  return rulerPoint(point,start);
}
function freehandPoint(point,start){
  return project.precision.ruler==='off'?point:rulerPoint(point,start);
}
function applyPenStyle(op,key,profile){
  if(op.tip||op.rough||op.brush==='eraser')return;
  const styleKey=penStyleFor(key)?key:profile.base;
  const style=penStyleFor(styleKey);
  if(!style)return;
  op.penStyle=styleKey;
  if(style.square)op.coverage=true;
  if(isRoundedStyle(style)){
    op.rounded=true;
    if(op.opacity*(style.opacity??1)<1)op.coverage=true;
  }
}
function newOp(type,p){
  const profile=configBrush(brush);
  const key=tool==='eraser'?'eraser':brush;
  const op={type,brush:tool==='eraser'?'eraser':(profile.base??brush),brushKey:key,color,size:inkSize,opacity,
    seed:Math.floor(Math.random()*1000000000),points:[p],layerId:selectedLayer().id};
  if(['stroke','line','rect','ellipse','shape','special'].includes(type))
    op.copies=strokeCopies(project.precision,drawingCenter());
  if(type==='shape')op.shape=activeShape;
  if(type==='stroke'&&op.brush==='eraser')op.coverage=true;
  if(type==='stroke'&&tool!=='eraser'){
    if(validBrushTip(profile.tip))op.tip=profile.tip;
    if(profile.rough>0)op.rough=clamp(profile.rough,0,100);
    applyPenStyle(op,key,profile);
  }
  return op;
}
function cancelGesture(keepTouches=false){
  interruptColorPicking();
  gesture=null;preview=null;
  if(!keepTouches){touchPoints.clear();touchOrigins.clear();}
  clearRegion();
}
function updateViewIndicator(){
  viewIndicatorPending=false;
  const degrees=Math.round(rotation*180/Math.PI);
  const percent=Math.round(100*zoom)+'%',angle=$('zoomAngle'),percentage=$('zoomPercent');
  const angleText=degrees?degrees+'°':'';
  if(percentage.textContent===percent&&angle.textContent===angleText)return;
  percentage.textContent=percent;
  angle.hidden=!degrees;angle.textContent=angleText;
  $('zoomReadout').setAttribute('aria-label','Fit canvas, zoom '+percent+(degrees?', rotation '+angleText:''));
}
function zoomAt(point,factor,destination=point,turn=0){
  const paper=toPaper(point);
  zoom=clamp(zoom*factor,.23,12);
  rotation=Math.atan2(Math.sin(rotation+turn),Math.cos(rotation+turn));
  const after=toScreen(paper);
  panX+=destination.x-after.x;panY+=destination.y-after.y;
  viewIndicatorPending=true;invalidate();
}
function stepZoom(factor){
  interruptColorPicking();
  const token=++viewAnimation,from=zoom,target=clamp(zoom*factor,.23,12),start=performance.now();
  function frame(now){
    if(token!==viewAnimation)return;
    const t=reduceMotion.matches?1:clamp((now-start)/160,0,1);
    viewAnimating=t<1;
    zoomAt(viewCenter(),(from+(target-from)*(1-(1-t)**3))/zoom);
    if(t<1)requestAnimationFrame(frame);else waitForCanvasView();
  }
  frame(start);
}
function resetView(animated=false){
  interruptColorPicking();
  const token=++viewAnimation;
  const start={zoom,rotation,panX,panY,time:performance.now()};
  function frame(now){
    if(token!==viewAnimation)return;
    const t=animated&&!reduceMotion.matches?clamp((now-start.time)/230,0,1):1;
    viewAnimating=t<1;
    const remaining=(1-t)**3;
    zoom=1+(start.zoom-1)*remaining;rotation=start.rotation*remaining;
    panX=start.panX*remaining;panY=start.panY*remaining;viewIndicatorPending=true;invalidate();
    if(t<1)requestAnimationFrame(frame);else if(animated)waitForCanvasView();
  }
  frame(start.time);
}
function pinchInfo(){
  const [a,b]=[...touchPoints.values()];
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),
    angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
function insideColorCanvas(local){
  if(local.x<0||local.y<0||local.x>=width||local.y>=height)return false;
  if(project.surface!=='fixed')return true;
  const point=toPaper(local),paper=canvasPaper();
  return point.x>=0&&point.y>=0&&point.x<paper.width&&point.y<paper.height;
}
function hideColorLoupe(){
  if(!colorLoupe)return;
  cancelAnimationFrame(colorLoupe.frame);
  colorLoupe=null;
  $('colorLoupe').hidden=true;
}
function interruptColorPicking(){
  clearTimeout(colorHoldTimer);colorHoldTimer=undefined;
  if(gesture?.type==='color-pick'){
    gesture=null;hideColorLoupe();invalidate();
  }
}
function loupePixel(local){
  const {canvas}=colorLoupe.source;
  return {x:Math.floor(local.x*canvas.width/width),y:Math.floor(local.y*canvas.height/height)};
}
function sampledColor(local,{x,y}=loupePixel(local)){
  if(!insideColorCanvas(local))return null;
  const {source}=colorLoupe;
  const [r,g,b,a]=source.getImageData(x,y,1,1).data;
  return a?'#'+[r,g,b].map(value=>value.toString(16).padStart(2,'0')).join(''):null;
}
function workspaceOverlayBounds(rect){
  const style=getComputedStyle(document.documentElement);
  const insetLeft=parseFloat(style.getPropertyValue('--window-inset-left'))||0;
  const insetRight=parseFloat(style.getPropertyValue('--window-inset-right'))||0;
  return {left:Math.max(0,insetLeft-rect.left)+8,top:8,
    right:Math.min(rect.right,innerWidth-insetRight)-rect.left-8,
    bottom:rect.height-8};
}
function placeColorLoupe(local){
  const {bounds,obstacles,width:w,height:h}=colorLoupe;
  const {left,top,right,bottom}=bounds;
  const x=clamp(local.x,0,width),y=clamp(local.y,0,height),gap=28;
  const fitX=value=>clamp(value,left,Math.max(left,right-w));
  const fitY=value=>clamp(value,top,Math.max(top,bottom-h));
  const positions=[
    {x:fitX(x-w/2),y:y-h-gap}, {x:fitX(x-w/2),y:y+gap},
    {x:x+gap,y:fitY(y-h/2)}, {x:x-w-gap,y:fitY(y-h/2)}
  ];
  const fits=p=>p.x>=left&&p.x+w<=right&&p.y>=top&&p.y+h<=bottom;
  const clear=p=>!obstacles.some(r=>p.x<r.right&&p.x+w>r.left&&p.y<r.bottom&&p.y+h>r.top);
  const p=positions.find(p=>fits(p)&&clear(p))??positions.find(fits)??{
    x:fitX(x-w/2),y:fitY(y<(top+bottom)/2?y+gap:y-h-gap)
  };
  $('colorLoupe').style.translate=`${Math.round(p.x)}px ${Math.round(p.y)}px`;
}
function paintColorLoupe(){
  const {local,source,glass,lensSize}=colorLoupe;
  const pixel=loupePixel(local),hex=sampledColor(local,pixel);
  const {width:w,height:h}=glass.canvas;
  const spanX=lensSize*source.canvas.width/width/3;
  const spanY=lensSize*source.canvas.height/height/3;
  glass.clearRect(0,0,w,h);
  glass.drawImage(source.canvas,pixel.x+.5-spanX/2,pixel.y+.5-spanY/2,spanX,spanY,0,0,w,h);
  placeColorLoupe(local);
  if(hex!==colorLoupe.hex){
    colorLoupe.hex=hex;
    $('colorLoupe').style.setProperty('--picked-color',hex??'transparent');
    $('colorLoupeHex').textContent=hex?.toUpperCase()??'Off canvas';
  }
}
function startColorPicking(local,manual=false){
  gesture={...gesture,type:'color-pick',manual};
  preview=null;
  // Capture the rendered artwork once. Moving the loupe only reads and enlarges this snapshot.
  const source=makeBuffer(cv.width,cv.height).getContext('2d',{willReadFrequently:true});
  paintArtwork(source,false);
  const panel=$('colorLoupe'),lens=$('colorLoupeGlass');
  const canvasRect=cv.getBoundingClientRect(),bounds=workspaceOverlayBounds(canvasRect);
  const safeWidth=bounds.right-bounds.left,safeHeight=bounds.bottom-bounds.top;
  const compact=safeHeight<178&&safeWidth>=184;
  const lensSize=Math.max(16,Math.floor(Math.min(compact?72:104,safeWidth,safeHeight-(compact?0:38))));
  panel.classList.toggle('compact-loupe',compact);
  panel.style.setProperty('--loupe-size',lensSize+'px');
  lens.width=lens.height=Math.round(lensSize*Math.min(devicePixelRatio||1,2));
  const glass=lens.getContext('2d');
  glass.imageSmoothingEnabled=!project.precision.pixels;
  const obstacles=['inspector','referenceWindow','colorPickerPanel','focusDot'].flatMap(id=>{
    const r=$(id).getBoundingClientRect();
    if(!r.width||!r.height)return [];
    return [{left:r.left-canvasRect.left-6,top:r.top-canvasRect.top-6,
      right:r.right-canvasRect.left+6,bottom:r.bottom-canvasRect.top+6}];
  });
  panel.hidden=false;
  colorLoupe={source,local,glass,lensSize,bounds,obstacles,width:panel.offsetWidth,height:panel.offsetHeight,frame:0};
  paintColorLoupe();invalidate();
}
function armColorHold(){
  const current=gesture;
  current.colorPoint=current.local;
  colorHoldTimer=setTimeout(()=>{
    colorHoldTimer=undefined;
    if(gesture===current&&insideColorCanvas(current.colorPoint))startColorPicking(current.colorPoint);
  },COLOR_HOLD_TIME);
}
cv.addEventListener('pointerdown',event=>{
  if(!loaded||event.button>1&&event.button!==5)return;
  if(!$('focusDock').hidden)toggleFocusDock(false);
  viewAnimation++;
  viewAnimating=false;
  if(gesture&&event.pointerType==='touch'&&gesture.pointerType==='pen')return;
  const local=localPoint(event), point=toPaper(local);
  if(event.pointerType==='touch') {
    const contact={...local,time:event.timeStamp,moved:false};
    touchOrigins.set(event.pointerId,contact);
    touchPoints.set(event.pointerId,local);
    cv.setPointerCapture(event.pointerId);
    if(gesture?.type==='pinch'){
      if(gesture.completed)return;
      if(gesture.canTap&&touchPoints.size===3&&gesture.fingers===2&&contact.time-gesture.started<=TOUCH_CHORD_TIME){
        gesture.fingers=3;gesture.pinch=null;
      }else gesture.canTap=false;
      return;
    }
    if(touchPoints.size===2){
      interruptColorPicking();
      const [first,second]=touchOrigins.values();
      const canTap=!first.moved&&second.time-first.time<=TOUCH_CHORD_TIME;
      if(lassoSelection||region){if(gesture)restoreSelectionDrag();}
      else clearRegion();
      if(!['lasso-move','transform'].includes(preview?.type))preview=null;
      gesture={type:'pinch',pinch:pinchInfo(),canTap,fingers:2,started:first.time};
      invalidate();return;
    }
  }
  if(gesture)return;
  const navigating=event.button!==5&&(tool==='pan'||event.button===1||event.pointerType==='touch'&&!fingerDrawing&&tool!=='drop');
  const freehandSelection=tool==='lasso'||tool==='lasso-fill';
  if(project.surface==='fixed'&&!navigating&&!freehandSelection&&!(tool==='wand'&&lassoSelection?.move)&&!(tool==='select'&&region)
    &&(point.x<0||point.y<0||point.x>canvasPaper().width||point.y>canvasPaper().height))return;
  cv.setPointerCapture(event.pointerId);
  const begin={id:event.pointerId,pointerType:event.pointerType,start:snapAt(point),rawStart:point,local};
  if(navigating)gesture={...begin,type:'pan',last:local};
  else if(tool==='drop'&&event.button!==5){gesture=begin;startColorPicking(local,true);}
  else if(!selectedLayer().visible||!layerCanEdit(selectedLayer())){
    if(tool==='brush'||tool==='eraser')gesture={...begin,type:'color-wait'};
    showToast(selectedLayer().visible?'Choose an unlocked drawing layer to make edits.':'Show this layer before drawing.');
  }
  else if(tool==='eraser'||event.button===5){
    preview={...newOp('stroke',freehandPoint(point)),brush:'eraser',brushKey:'eraser',size:preferredBrushSize('eraser'),coverage:true};
    delete preview.tip;delete preview.rough;delete preview.rounded;delete preview.penStyle;
    gesture={...begin,type:'draw'};
    invalidate();
  }
  else if(tool==='fill')gesture={...begin,type:'fill',start:point};
  else if(tool==='select')gesture={...begin,...beginRegion(point,local)};
  else if(freehandSelection||tool==='wand'){
    if(lassoSelection?.busy)return;
    if(lassoSelection?.move&&lassoCurrent(lassoSelection)){
      gesture={...begin,...beginLassoPlacement(point,local)};
    }else if(tool==='wand'){
      gesture={...begin,type:'wand',start:point};
    }else{
      clearRegion();
      const fill=tool==='lasso-fill'?beginLassoFill(point,event.timeStamp):null;
      gesture={...begin,type:'lasso',points:[point],fill};
    }
  }
  else if(tool==='vector'){
    const node=vectorNodeAt(local);
    gesture={...begin,type:'vector',node,original:node>=0?vectorDraft.op.points[node]:null};
  }
  else if(tool==='blur'||tool==='smudge'){
    preview=newOp('effect-guide',point);gesture={...begin,type:'effect',mode:tool};invalidate();
  }
  else if(measure){gesture={...begin,type:'measure',measureEnd:snapAt(point)};}
  else if(tool==='text'){
    if(event.pointerType==='touch')gesture={...begin,type:'annotation'};
    else annotate(begin.start);
  }else{
    const type=tool==='brush'?'stroke':tool;
    preview=type==='frame'?newFrame(begin.start):newOp(type,['stroke','special'].includes(type)?freehandPoint(point):begin.start);
    if(type==='special')preview.style=specialPen;
    if(preview.type==='frame-cut')frameGuide(point,begin.start);
    gesture={...begin,type:'draw'};
    if(preview.type==='stroke'){
      const settings=strokeSettingsFor(currentBrushKey());
      gesture.stabilizer=settings;
      gesture.strokeViewScale=position().scale;
      if(settings.speedTaper!==false){
        const kind=brushes[preview.brush]?.base??preview.brush;
        const solid=continuousPens.includes(kind)&&!preview.tip&&!preview.rough;
        const style=penStyleFor(preview.penStyle);
        const minimumWidth=style?.speed??(solid?.72:.22);
        gesture.speedTaper={screen:local,time:event.timeStamp,speed:0,width:1,travel:0,minimumWidth,tipTaper:style?.tipTaper};
        preview.points[0].speedWidth=1;
      }
      if((settings.strength||gesture.speedTaper)&&settings.method==='realtime'&&!settings.legacy&&project.precision.ruler==='off')
        gesture.realtime=beginRealtimeStroke(preview.points[0],event.timeStamp,settings.strength,gesture.strokeViewScale);
    }
    invalidate();
  }
  if(event.button===0&&(gesture?.type==='pan'||gesture?.type==='color-wait'||
    gesture?.type==='draw'&&preview?.type==='stroke')&&insideColorCanvas(local))armColorHold();
});
function annotate(point){
  const input=document.createElement('textarea');input.maxLength=900;input.rows=3;input.setAttribute('aria-label','Text');
  const size=document.createElement('input');size.type='number';size.min='12';size.max='240';size.value=String(clamp(inkSize*3,18,240));
  const font=document.createElement('select');font.setAttribute('aria-label','Typeface');
  for(const [label,key] of [['Sans serif','sans-serif'],['Serif','serif'],['Monospace','monospace']])font.add(new Option(label,key));
  const bold=document.createElement('input');bold.type='checkbox';
  const layer=selectedLayer(),item=project;
  dialog('Add text',[input,formField('Font size',size),formField('Typeface',font),formField('Bold',bold),
    button('Place text',()=>{
      const text=input.value.trim();
      if(!text){input.focus();return;}
      closeDialog();if(item!==project||layer!==selectedLayer()||!layerCanEdit(layer))return;
      history();layer.ops=editLayerOps(layer,[{...newOp('text',point),text,fontSize:clamp(Number(size.value)||18,12,240),
        fontFamily:font.value,fontWeight:bold.checked?'bold':'normal'}]);changed();
    },'check','primary')]);
  input.focus();
}
function trackTouch(event){
  const origin=touchOrigins.get(event.pointerId);
  if(!origin)return;
  const point=localPoint(event);
  if(Math.hypot(point.x-origin.x,point.y-origin.y)>TOUCH_TAP_SLOP)origin.moved=true;
  touchPoints.set(event.pointerId,point);
  return origin;
}
function appendStrokeSample(event,rect){
  const screen=localPoint(event,rect),raw=toPaper(screen);
  let point=preview.type==='effect-guide'?raw:freehandPoint(raw,gesture.rawStart);
  if(gesture.speedTaper)point={...point,speedWidth:sampleSpeedWidth(gesture.speedTaper,screen,event.timeStamp)};
  const settings=gesture.stabilizer;
  if(gesture.realtime){
    point=sampleRealtimeStroke(gesture.realtime,point,event.timeStamp);
    if(gesture.realtime.corner){
      if(gesture.speedTaper)appendSpeedPoint(preview.points,gesture.realtime.corner,gesture.strokeViewScale);
      else preview.points.push(gesture.realtime.corner);
    }
  }
  else if(settings?.strength&&settings.method==='realtime'&&project.precision.ruler==='off')
    point=stabilizedPoint(preview.points.at(-1),point,settings,gesture.strokeViewScale);
  const last=preview.points.at(-1);
  const threshold=gesture.realtime ? .24/gesture.strokeViewScale : .3;
  if(Math.hypot(point.x-last.x,point.y-last.y)>threshold){
    if(gesture.speedTaper)appendSpeedPoint(preview.points,point,gesture.strokeViewScale);
    else preview.points.push(point);
  }
}
cv.addEventListener('pointermove',event=>{
  const origin=trackTouch(event);
  if(!gesture)return;
  if(gesture.type==='pinch'){
    if(!origin||gesture.completed)return;
    if(origin.moved||event.timeStamp-gesture.started>TOUCH_TAP_TIME)gesture.canTap=false;
    if(touchPoints.size===2&&!gesture.canTap){
      const next=pinchInfo(), last=gesture.pinch??next;
      zoomAt(last,next.d/last.d,next,next.angle-last.angle);
      gesture.pinch=next;
    }
    return;
  }
  if(event.pointerId!==gesture.id)return;
  const rect=cv.getBoundingClientRect();
  const sample=localPoint(event,rect);
  if(gesture.type==='color-pick'){
    colorLoupe.local=sample;
    if(!colorLoupe.frame)colorLoupe.frame=requestAnimationFrame(()=>{
      colorLoupe.frame=0;paintColorLoupe();
    });
    return;
  }
  if(colorHoldTimer!==undefined){
    const {local}=gesture;
    const moved=point=>Math.hypot(point.x-local.x,point.y-local.y)>TOUCH_TAP_SLOP;
    if(origin?.moved||moved(sample)||event.getCoalescedEvents?.().some(input=>moved(localPoint(input,rect))))
      interruptColorPicking();
    else gesture.colorPoint=sample;
  }
  const point=toPaper(sample);
  if(gesture.type==='pan'){
    panX+=sample.x-gesture.last.x;panY+=sample.y-gesture.last.y;gesture.last=sample;
  }else if(gesture.type==='measure'){
    gesture.measureEnd=snapAt(point,gesture.start);
  }else if(gesture.type==='select'||gesture.type==='transform'){
    dragRegion(point);
  }else if(gesture.type==='lasso'){
    const realtime=gesture.fill?.realtime;
    const minDistance=realtime?1/realtime.viewScale:2/position().scale;
    for(const input of event.getCoalescedEvents?.()??[]){
      appendLassoSample(gesture,toPaper(localPoint(input,rect)),input.timeStamp,minDistance);
    }
    appendLassoSample(gesture,point,event.timeStamp,minDistance);
  }else if(gesture.type==='lasso-move'){
    if(lassoSelection?.move&&!lassoSelection.busy)dragLasso(point);
  }else if(gesture.type==='vector'&&gesture.node>=0&&vectorDraft){
    vectorDraft.op.points[gesture.node]=snapAt(point);
  }else if(preview){
    if(['stroke','special','effect-guide'].includes(preview.type)){
      const events=event.getCoalescedEvents?.()??[];
      for(const input of events)appendStrokeSample(input,rect);
      const sample=events.at(-1);
      if(!sample||sample.clientX!==event.clientX||sample.clientY!==event.clientY||sample.pressure!==event.pressure)
        appendStrokeSample(event,rect);
    }else if(preview.type==='frame-cut')frameGuide(point,gesture.start);
    else{
      preview.points[1]=snapAt(point,(preview.type==='line'||preview.type==='shape'&&preview.shape==='line')?gesture.start:undefined);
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
    if(gesture.completed){
      if(!touchPoints.size)gesture=null;
      return;
    }
    const tapped=gesture.canTap&&!canceled&&!contact.moved&&event.timeStamp-gesture.started<=TOUCH_TAP_TIME;
    if(tapped&&touchPoints.size===gesture.fingers-1){
      const isUndo=gesture.fingers===2;
      const historyFrom=isUndo?undo:redo,historyTo=isUndo?redo:undo;
      if(historyFrom.length){
        restoreHistory(historyFrom,historyTo,true);
        showToast(isUndo?'Last edit undone.':'Last edit redone.');
      }
      // The remaining fingers belong to this tap until they lift.
      gesture={type:'pinch',completed:true};
      return;
    }
    gesture.canTap=false;
    if(touchPoints.size===2)gesture.pinch=pinchInfo();
    if(touchPoints.size===0){
      gesture=null;waitForCanvasView();invalidate();
    }
    return;
  }
  if(gesture.id!==event.pointerId)return;
  if(gesture.type==='color-pick'){
    const hex=canceled?null:sampledColor(localPoint(event));
    const {manual}=gesture;
    interruptColorPicking();
    if(hex){
      if(hex!==color){history();applyColor(hex);}
      if(manual)chooseTool('brush');
      showToast('Picked '+hex.toUpperCase());
    }
    return;
  }
  interruptColorPicking();
  if(gesture.type==='lasso'){
    const outlineGesture=gesture;gesture=null;invalidate();
    if(!canceled){
      const outline=lassoOutline(outlineGesture,toPaper(localPoint(event)));
      if(outlineGesture.fill)fillLassoOutline(outlineGesture.fill,outline);else selectLasso(outline);
    }
    return;
  }
  if(gesture.type==='vector'){
    const current=gesture;gesture=null;
    if(current.node>=0&&canceled&&vectorDraft)vectorDraft.op.points[current.node]=current.original;
    if(current.node<0&&!canceled&&Math.hypot(localPoint(event).x-current.local.x,localPoint(event).y-current.local.y)<=TOUCH_TAP_SLOP)
      vectorTap(current.start,current.local);
    invalidate();return;
  }
  if(gesture.type==='effect'){
    const mode=gesture.mode,points=preview?.points??[];gesture=null;preview=null;
    if(!canceled&&points.length)effectStroke([...points,toPaper(localPoint(event))],mode);
    invalidate();return;
  }
  if(gesture.type==='lasso-move'){
    if(lassoSelection?.move&&!lassoSelection.busy){
      if(canceled)restoreSelectionDrag();
      else dragLasso(toPaper(localPoint(event)));
    }
    gesture=null;invalidate();
    return;
  }
  if(['select','transform','fill','wand'].includes(gesture.type)){
    const endpoint=localPoint(event);
    if(gesture.type==='select'&&!canceled)makeRegion(gesture.start,toPaper(endpoint));
    if(gesture.type==='transform'&&region){
      if(canceled)restoreSelectionDrag();
      else dragRegion(toPaper(endpoint));
    }
    if(!canceled&&Math.hypot(endpoint.x-gesture.local.x,endpoint.y-gesture.local.y)<=TOUCH_TAP_SLOP){
      if(gesture.type==='fill')fillAt(gesture.start);
      if(gesture.type==='wand')selectWand(gesture.start);
    }
    gesture=null;invalidate();return;
  }
  if(gesture.type==='annotation'&&!canceled&&!contact?.moved)annotate(gesture.start);
  if(preview&&!canceled){
    const layer=project.layers.find(l=>l.id===preview.layerId);
    if(layerCanEdit(layer)){
      const endpoint=toPaper(localPoint(event));
      if(preview.type==='stroke'||preview.type==='special'){
        const last=preview.points.at(-1);
        const end=freehandPoint(endpoint,gesture.rawStart);
        if(gesture.realtime){
          const {raw,viewScale}=gesture.realtime;
          // Ignore small pointer-up coordinate noise and keep the point shown under the pen.
          const finalTip=Math.hypot(end.x-raw.x,end.y-raw.y)*viewScale>.5?{...raw,...end}:raw;
          preview.points.push(...realtimeStrokeTail(preview.points,finalTip,viewScale));
        }
        else if(Math.hypot(end.x-last.x,end.y-last.y)>.3)preview.points.push({...last,x:end.x,y:end.y});
        const settings=gesture.stabilizer;
        if(settings?.strength&&settings.method==='after'&&project.precision.ruler==='off')
          preview.points=stabilizeFinishedStroke(preview.points,settings,gesture.strokeViewScale);
        if(preview.type==='stroke'&&smartShapes&&project.precision.ruler==='off')preview=recognizeShape(preview);
        if(preview.type==='stroke'){
          if(settings?.fade&&(settings.startFade||settings.endFade))
            preview.points=fadeFinishedStroke(preview.points,settings);
          else if(gesture.speedTaper){
            const profile=speedStrokeProfile(preview.points,[],gesture.speedTaper,gesture.strokeViewScale);
            // Only the cached prefix can be promoted. The moving tip is redrawn from the final samples.
            for(const draft of [paperDraft,screenDraft]){
              if(draft.pending===preview&&draft.points===preview.points&&draft.headSpan===profile.start&&
                draft.texture.normal.first<=profile.stableCount)draft.points=profile.points;
            }
            preview.points=profile.points;
          }
        }
      }else if(preview.type==='frame-cut')frameGuide(endpoint,gesture.start);
      else preview.points[1]=snapAt(endpoint,(preview.type==='line'||preview.type==='shape'&&preview.shape==='line')?gesture.start:undefined);
      const isFrame=preview.type==='frame'||preview.type==='frame-cut';
      const isShape=['line','rect','ellipse','shape'].includes(preview.type);
      const [start,end]=preview.points;
      const collapsedShape=isShape&&Math.hypot(end.x-start.x,end.y-start.y)*position().scale<2;
      if(collapsedShape||isFrame&&Math.hypot(endpoint.x-gesture.start.x,endpoint.y-gesture.start.y)*position().scale<6){
        gesture=null;preview=null;invalidate();return;
      }
      history();layer.ops=editLayerOps(layer,[preview]);changed();studioSound.play('sketch');
    }
  }
  if(gesture.type==='pan')waitForCanvasView();
  gesture=null; preview=null; invalidate();
}
cv.addEventListener('pointerup',event=>finishPointer(event));
cv.addEventListener('pointercancel',event=>finishPointer(event,true));
cv.addEventListener('lostpointercapture',event=>finishPointer(event,true));
cv.addEventListener('contextmenu',event=>event.preventDefault());
cv.addEventListener('wheel',event=>{
  interruptColorPicking();
  event.preventDefault();viewAnimation++;viewAnimating=false;
  zoomAt(localPoint(event),Math.exp(-clamp(event.deltaY,-120,120)*.004));waitForCanvasView();
},{passive:false});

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
  const body=$('dialogBody');
  $('dialogTitle').textContent=title;
  body.replaceChildren(...content);
  body.querySelectorAll('button').forEach((control,index)=>setMotionOrder(control,index));
  if(!$('dialog').open)$('dialog').showModal();
}
function closeDialog(){if($('dialog').open)$('dialog').close();}
function setPopupVisibility(id,open){
  const popup=$(id);
  popup.hidden=!open;
  popup.inert=!open;
  popup.setAttribute('aria-hidden',String(!open));
}
function setMotionOrder(control,index){
  control.style.setProperty('--motion-order',Math.min(index,7));
}
function askText(title,initial,onSave,label='Save'){
  const input=document.createElement('input');input.value=initial;input.maxLength=140;input.setAttribute('aria-label',title);
  const done=()=>{const value=input.value.trim();if(!value){input.focus();return;}closeDialog();onSave(value);};
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();done();}});
  dialog(title,[input,button(label,done,null,'primary')]);
  input.focus();input.select();
}
function moveLayer(layer,to,focusHandle=false){
  const from=project.layers.indexOf(layer);
  if(layer.locked||from<0||to<0||to>=project.layers.length||from===to)return false;
  clearRegion();
  history();project.layers.splice(from,1);project.layers.splice(to,0,layer);
  project.active=layer.id;changed();refreshLayers(focusHandle?layer.id:null);
  showToast('Layer moved to position '+(project.layers.length-to)+' of '+project.layers.length+'.');
  return true;
}
let cancelLayerReorder;
function enableLayerReorder(main,handle,row,layer){
  let drag=null,suppressClick=false;
  const suppressDragClick=event=>{
    if(!suppressClick||event.detail===0)return;
    event.stopImmediatePropagation();suppressClick=false;
  };
  const clear=()=>{
    if(!drag)return;
    const {id,node,timer,frame,target}=drag;
    drag=null;cancelLayerReorder=null;
    clearTimeout(timer);cancelAnimationFrame(frame);
    target?.classList.remove('layer-drop-above','layer-drop-below');
    row.classList.remove('layer-dragging');
    row.style.removeProperty('--layer-drag-y');
    document.body.classList.remove('layer-reordering');
    if(node.hasPointerCapture(id))node.releasePointerCapture(id);
  };
  const inspector=$('inspector'),scrollPanel=$('sketchPanels'),list=$('layers');
  const updateTarget=()=>{
    const shift=drag.y-drag.originY+scrollPanel.scrollTop-drag.scrollTop;
    row.style.setProperty('--layer-drag-y',shift+'px');
    const siblings=[...list.children].filter(item=>item!==row);
    const slot=siblings.findIndex(item=>{
      const bounds=item.getBoundingClientRect();
      return drag.y<bounds.top+bounds.height/2;
    });
    const index=slot<0?siblings.length:slot;
    if(drag.index===index)return;
    drag.target?.classList.remove('layer-drop-above','layer-drop-below');
    drag.index=index;
    drag.target=index===drag.startIndex?null:siblings[slot]??siblings.at(-1);
    drag.target?.classList.add(slot<0?'layer-drop-below':'layer-drop-above');
  };
  const scrollDuringDrag=()=>{
    if(!drag?.active||!row.isConnected||inspector.inert){clear();return;}
    const bounds=scrollPanel.getBoundingClientRect(),stack=list.getBoundingClientRect();
    const edge=44;
    const distance=drag.y<bounds.top+edge&&stack.top<bounds.top+12?drag.y-bounds.top-edge:
      stack.bottom>bounds.bottom-12?Math.max(0,drag.y-bounds.bottom+edge):0;
    if(distance){scrollPanel.scrollTop+=clamp(distance/4,-14,14);updateTarget();}
    drag.frame=requestAnimationFrame(scrollDuringDrag);
  };
  const start=()=>{
    drag.active=true;row.classList.add('layer-dragging');
    document.body.classList.add('layer-reordering');
    updateTarget();drag.frame=requestAnimationFrame(scrollDuringDrag);
  };
  const pointerDown=event=>{
    if(event.button!==0||cancelLayerReorder||list.children.length<2)return;
    suppressClick=false;
    const node=event.currentTarget;
    const startIndex=[...list.children].indexOf(row);
    drag={id:event.pointerId,node,x:event.clientX,originY:event.clientY,y:event.clientY,
      scrollTop:scrollPanel.scrollTop,startIndex,index:startIndex,active:false,scrolling:false,target:null};
    cancelLayerReorder=clear;
    node.setPointerCapture(event.pointerId);
    if(node===main&&!layer.locked)drag.timer=setTimeout(start,2000);
  };
  const pointerMove=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const previous=drag.y;
    drag.y=event.clientY;
    if(!drag.active){
      if(drag.node===handle){
        if(Math.abs(drag.y-drag.originY)>=4)start();
        return;
      }
      if(!drag.scrolling&&Math.hypot(event.clientX-drag.x,drag.y-drag.originY)>10){
        clearTimeout(drag.timer);drag.scrolling=true;
      }
      if(drag.scrolling&&event.pointerType==='touch')scrollPanel.scrollTop+=previous-drag.y;
      return;
    }
    updateTarget();
  };
  const finish=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(drag.active){drag.y=event.clientY;updateTarget();}
    const {active,index}=drag;
    suppressClick=active||drag.scrolling;
    clear();
    if(active)moveLayer(layer,project.layers.length-1-index);
  };
  const cancel=event=>{if(drag?.id===event.pointerId)clear();};
  for(const node of [main,handle]){
    node.addEventListener('click',suppressDragClick,true);
    node.onpointerdown=pointerDown;
    node.onpointermove=pointerMove;
    node.onpointerup=finish;
    node.onpointercancel=cancel;
    node.onlostpointercapture=cancel;
    node.oncontextmenu=event=>event.preventDefault();
  }
  handle.onkeydown=event=>{
    const from=project.layers.indexOf(layer);
    const positions={ArrowUp:from+1,ArrowDown:from-1,Home:project.layers.length-1,End:0};
    if(!Object.hasOwn(positions,event.key))return;
    event.preventDefault();moveLayer(layer,positions[event.key],true);
  };
}
const layerThumbnails=new WeakMap();
const recentLayerThumbnails=new WeakMap();
const pendingLayerThumbnails=new Set();
let layerThumbnailsQueued=false;
function queueLayerThumbnails(){
  for(const row of $('layers').children)pendingLayerThumbnails.add(row);
  scheduleLayerThumbnails();
}
function scheduleLayerThumbnails(){
  if(layerThumbnailsQueued||!pendingLayerThumbnails.size)return;
  layerThumbnailsQueued=true;
  if(window.requestIdleCallback)requestIdleCallback(renderLayerThumbnails,{timeout:150});
  else setTimeout(renderLayerThumbnails,32);
}
function renderLayerThumbnails(deadline){
  layerThumbnailsQueued=false;
  if(gesture||$('inspector').inert||document.body.classList.contains('portal')){
    pendingLayerThumbnails.clear();
    return;
  }
  const start=performance.now();
  for(const row of pendingLayerThumbnails){
    pendingLayerThumbnails.delete(row);
    if(!row.isConnected)continue;
    const layer=project.layers.find(item=>item.id===row.dataset.layerId);
    if(layer)updateLayerThumbnail(row.querySelector('.layer-thumb'),layer);
    if(performance.now()-start>=4||deadline?.timeRemaining()<2)break;
  }
  scheduleLayerThumbnails();
}
function updateLayerThumbnail(thumb,layer){
  const paper=canvasPaper(),scale=Math.min(52/paper.width,52/paper.height);
  const signature=[layer.sample,scale,layer.kind,layer.filter,layer.tone];
  let thumbnail=layerThumbnails.get(layer.ops);
  if(!sameSignature(thumbnail?.signature,signature)||rasterHasNewImages(thumbnail)){
    const previous=recentLayerThumbnails.get(layer),version=operationVersion(layer.ops);
    thumbnail=makeBuffer(52,52);thumbnail.signature=signature;
    thumbnail.operationsVersion=version;
    const append=(!layer.tone||layer.tone==='off')&&sameSignature(previous?.signature,signature)&&
      !rasterHasNewImages(previous)&&extendsOperations(version,previous.operationsVersion);
    thumbnail.waitingImages=new Set(append?previous.waitingImages:undefined);
    const g=thumbnail.getContext('2d');
    if(append)g.drawImage(previous,0,0);
    g.scale(scale,scale);
    if(append){
      for(let i=previous.operationsVersion.count;i<layer.ops.length;i++)drawOp(g,layer.ops[i]);
    }else renderLayer(g,layer,null);
    toneLayer(g,layer,52,52,target=>target.setTransform(scale,0,0,scale,0,0));
    if(layer.kind==='adjustment'){g.setTransform(1,0,0,1,0,0);g.font='bold 14px sans-serif';g.fillStyle='#777';g.fillText('FX',16,30);}
    layerThumbnails.set(layer.ops,thumbnail);
  }
  recentLayerThumbnails.set(layer,thumbnail);
  if(thumb.sourceThumbnail===thumbnail)return;
  const g=thumb.getContext('2d');g.clearRect(0,0,52,52);g.drawImage(thumbnail,0,0);
  thumb.sourceThumbnail=thumbnail;
}
function refreshLayers(focusLayerId){
  cancelLayerReorder?.();
  $('layers').replaceChildren();
  const selection=$('layerSelection');
  selection.textContent=project.selectionMask?'Clear selection':'No Selection';
  selection.disabled=!project.selectionMask;
  $('layerSolo').hidden=!studioSoloId(project);
  let focusHandle;
  for(const layer of [...project.layers].reverse()){
    const row=document.createElement('div');row.className='layer-row'+(layer.id===selectedLayer().id?' active':'');
    row.classList.toggle('layer-clipped',Boolean(layer.clip));row.dataset.layerId=layer.id;
    const main=button('',()=>{clearRegion();project.active=layer.id;changed();refreshLayers();},null,'layer-main');
    main.setAttribute('aria-pressed',String(layer.id===selectedLayer().id));
    const handle=button('',()=>layerMenu(layer),null,'layer-reorder');
    handle.setAttribute('aria-label','Reorder '+layer.name);
    handle.setAttribute('aria-description','Drag up or down, or use the Up and Down arrow keys.');
    handle.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown Home End');
    handle.title='Drag to reorder '+layer.name;
    handle.disabled=project.layers.length<2||Boolean(layer.locked);
    enableLayerReorder(main,handle,row,layer);
    const thumb=document.createElement('canvas');thumb.className='layer-thumb';thumb.width=52;thumb.height=52;
    thumb.setAttribute('aria-hidden','true');
    const copy=document.createElement('span');copy.className='layer-copy';
    const label=document.createElement('span');label.className='layer-name';label.textContent=layer.name;
    const meta=document.createElement('span');meta.className='layer-meta';
    meta.textContent=Math.round(layer.opacity*100)+'% · '+(layerBlends[layer.blend]?.[0]??'Normal');
    if(layer.kind==='adjustment')meta.textContent+=' · FX';
    if(layer.locked)meta.textContent+=' · Locked';
    else if(layer.alphaLock)meta.textContent+=' · Alpha locked';
    if(layer.clip)label.prepend(document.createTextNode('↳ '));
    copy.append(label,meta);main.append(thumb,copy);main.title=layer.name+' · '+meta.textContent;
    const visible=iconButton((layer.visible?'Hide ':'Show ')+layer.name,layer.visible?'eye':'hidden',()=>{
      clearRegion();history();layer.visible=!layer.visible;changed();refreshLayers();
    });
    const more=iconButton('Layer options for '+layer.name,'more',()=>{
      clearRegion();project.active=layer.id;changed();refreshLayers();layerMenu();
    });
    row.append(main,visible,more,handle);$('layers').append(row);
    if(focusLayerId===layer.id)focusHandle=handle;
  }
  focusHandle?.focus({preventScroll:true});
  focusHandle?.scrollIntoView({block:'nearest'});
  if(!$('inspector').inert)invalidate();
}
function addLayer(layer) {
  clearRegion();history();project.layers.splice(project.layers.indexOf(selectedLayer())+1,0,layer);project.active=layer.id;refreshLayers();changed();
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
function layerMenu(layer=selectedLayer()){
  showLayerMenu(layer);
}
function updateBrush(){
  const real=currentBrushKey(),profile=configBrush(real);
  const brushButton=document.querySelector('.dock [data-tool="brush"]');
  const instrument=configBrush(brush).base??brush;
  if(brushButton.dataset.instrument!==instrument){
    brushButton.innerHTML=window.renderStudioInstrument(instrument);
    brushButton.dataset.instrument=instrument;
  }
  $('currentBrush').textContent=profile.name;
  $('wheelBrushName').textContent=profile.name;
  $('trayToggle').setAttribute('aria-label','Brush tray · '+profile.name);
  $('trayStabilizer').textContent=tool==='lasso-fill'?'Lasso Fill Stabilizer':'Stabilizer';
  $('brushDot').style.background=tool==='eraser'?'#909090':color;
  $('focusColor').style.background=$('brushDot').style.background;
  $('focusBrush').textContent=profile.name;
  updateSizeControls();
  $('opacity').value=Math.round(opacity*100);$('opacityValue').value=Math.round(opacity*100)+'%';
  for(const b of all('[data-color]'))selection(b,b.dataset.color===color);
  for(const b of all('[data-tool]'))selection(b,b.dataset.tool===tool);
  for(const b of all('[data-shortcut-tool]'))selection(b,b.dataset.shortcutTool===tool);
  selection($('mobileTools'),['drop','select','lasso','lasso-fill','wand','special','smudge','blur','vector','frame','shape'].includes(tool));
  for(const b of all('[data-brush]'))selection(b,b.dataset.brush===real);
  for(const input of all(':is(.palette,.tray-colors) input[type=color]'))input.value=color;
  cv.style.cursor=tool==='pan'?'grab':'crosshair';
}
const samplePoints=Array.from({length:28},(_,i)=>({x:12+i*3.22,y:21+Math.sin(i/4.2)*6,p:.27+.63*Math.sin(i/27*Math.PI)}));
function paintBrushSample(canvas,key,size,alpha,value,profile=configBrush(key)){
  const kind=profile.base??key,g=canvas.getContext('2d');
  resetContext(g,canvas.width,canvas.height);
  if(kind==='eraser'){
    g.fillStyle='#707070';
    for(let x=6;x<canvas.width;x+=7)g.fillRect(x,6,4,canvas.height-12);
  }
  const op={type:'stroke',brush:kind,brushKey:key,color:value,size:Math.min(size,28),opacity:alpha,points:samplePoints,seed:8417,
    tip:validBrushTip(profile.tip)?profile.tip:undefined,rough:profile.rough};
  applyPenStyle(op,key,profile);
  if(op.penStyle==='speedNib')op.points=samplePoints.map((point,i)=>({
    ...point,speedWidth:1-.74*Math.sin(Math.PI*i/(samplePoints.length-1))**4
  }));
  drawOp(g,op);
}
function updateSizeControls(){
  const key=currentBrushKey(),max=brushSizeLimit(key);
  $('traySize').max=max;
  $('traySize').value=inkSize;
  $('traySizeValue').value=inkSize+' px';
  $('traySizeDown').disabled=inkSize<=1;
  $('traySizeUp').disabled=inkSize>=max;
  if(!$('brushTray').hidden&&!$('traySettings').hidden)paintBrushSample($('trayStroke'),key,Math.sqrt(inkSize)*1.74,opacity,color);
}
function setBrushSize(value){
  const key=currentBrushKey();
  inkSize=clamp(value,1,brushSizeLimit(key));
  brushSizes[key]=inkSize;
  updateSizeControls();
}
function saveBrushSizes(){
  activePref('brushSizes',JSON.stringify(brushSizes));
}
function chooseBrush(key){
  interruptColorPicking();
  clearRegion();
  studioSound.play('select');
  const p=configBrush(key);
  if(key!=='eraser')brush=key;
  tool=key==='eraser'?'eraser':'brush';inkSize=preferredBrushSize(key);
  opacity=p.opacity??1;measure=false;
  updateBrush();setPressed($('measure'),false);toggleWheel(false);closeDialog();
}
function chooseTool(next){
  interruptColorPicking();
  clearRegion();
  if(tool==='eraser'&&next!=='eraser')inkSize=preferredBrushSize(brush);
  if(next==='eraser'&&tool!=='eraser')inkSize=preferredBrushSize('eraser');
  tool=next;measure=false;setPressed($('measure'),false);updateBrush();closeDialog();
  if(next==='select')showToast('Drag around the artwork on the active layer.');
  if(next==='drop')showToast('Touch the artwork and lift to pick a color.');
  if(next==='fill')showToast('Tap an area to fill it with the current color.');
  if(next==='lasso')showToast('Draw around artwork to copy, move, resize, rotate, or fill.');
  if(next==='lasso-fill')showToast('Draw an outline, then lift to fill it with the current color.');
  if(next==='wand')showToast('Tap a connected color on the active layer to select it.');
  if(next==='shape')showToast('Drag on the canvas to draw a '+shapeNames[activeShape].toLowerCase()+'.');
  if(next==='vector')showToast('Tap to add nodes. Tap a saved node to edit its path.');
  if(next==='frame')showToast('Drag to draw a frame. Drag inside a frame to divide it.');
  if(next==='smudge'||next==='blur')showToast('Drag over artwork on the active layer. Brush size controls the area.');
  if(next==='fill')showToast('Tap an area to fill it with the current color.');
}
function toggleWheel(open=$('wheel').hidden){
  if(open){toggleTray(false);closeColorPicker();setPanel(false);}
  setPopupVisibility('wheel',open);
  $('brushToggle').setAttribute('aria-expanded',String(open));
  if(open){
    positionBrushWheel();
    const wheel=$('wheel');
    if(wheel.parentNode===$('workspaceExtras')){
      const selected=wheel.querySelector('.selected');
      if(selected)wheel.scrollLeft=selected.offsetLeft+(selected.offsetWidth-wheel.clientWidth)/2;
      revealWorkspaceExtra(wheel);
    }
  }
}
function revealInlineControl(control){
  if(!control?.getClientRects().length)return;
  const row=control.parentElement;
  if(row.scrollWidth<=row.clientWidth)return;
  const rect=control.getBoundingClientRect();
  const left=row.getBoundingClientRect().left+row.clientLeft,right=left+row.clientWidth;
  if(rect.left<left)row.scrollLeft-=Math.ceil(left-rect.left);
  else if(rect.right>right)row.scrollLeft+=Math.ceil(rect.right-right);
}
function toggleTray(open=$('brushTray').hidden){
  if(open){toggleWheel(false);closeColorPicker();setPanel(false);}
  setPopupVisibility('brushTray',open);
  $('trayToggle').setAttribute('aria-expanded',String(open));
  if(open){
    const brushes=$('trayBrushes');
    brushes.scrollLeft=0;
    revealInlineControl(brushes.querySelector('.selected'));
    revealInlineControl($('trayColors').querySelector('.selected'));
    updateSizeControls();revealWorkspaceExtra($('brushTray'));
  }else toggleTraySettings(false);
  positionSelectionControls();
}
function toggleTraySettings(open=$('traySettings').hidden){
  const settings=$('traySettings'),control=$('traySettingsToggle');
  if(!open&&settings.contains(document.activeElement)){
    ($('brushTray').hidden?$('trayToggle'):control).focus({preventScroll:true});
  }
  settings.hidden=!open;settings.inert=!open;
  control.setAttribute('aria-expanded',String(open));
  if(open){updateSizeControls();revealWorkspaceExtra($('brushTray'));}
}
const sidePanelLayout=matchMedia('(min-width: 760px), (min-width: 480px) and (orientation: landscape)');
const shortLandscape=matchMedia('(min-width: 568px) and (max-height: 440px) and (orientation: landscape)');
const compactColorLayout=matchMedia('(max-width: 759px), (max-height: 560px)');
const sideColorLayout=matchMedia('(min-width: 760px), (min-width: 420px) and (orientation: landscape)');
const landscapeBrushWheel=matchMedia('(min-width: 480px) and (min-height: 275px) and (orientation: landscape)');
const landscapeHeader=matchMedia('(orientation: landscape)');
function positionHeaderControls(){
  const home=$('projects'),actions=['canvasOptions','theme','export','focus'].map($);
  const focused=document.activeElement;
  if(landscapeHeader.matches){
    document.querySelector('.draw-dock').prepend(home);
    document.querySelector('.view-dock').append(...actions);
  }else{
    $('header').prepend(home);
    $('headerActions').append(...actions);
  }
  const label=landscapeHeader.matches?'Exit to Home':'Home';
  home.setAttribute('aria-label',label);home.title=label;
  if(focused===home||actions.includes(focused)){
    (focused.getClientRects().length?focused:$('canvasOptions')).focus({preventScroll:true});
  }
}
function positionBrushWheel(){
  const wheel=$('wheel');
  if(wheel.hidden)return;
  const corner=landscapeBrushWheel.matches;
  wheel.classList.toggle('corner-wheel',corner);
  const parent=$(corner?'drawingArea':'workspaceExtras');
  if(wheel.parentNode!==parent)parent.append(wheel);
}
function positionSelectionControls(){
  const side=shortLandscape.matches&&$('inspector').inert&&
    $('brushTray').hidden&&
    ($('colorPickerPanel').hidden||!$('colorPickerPanel').classList.contains('side-picker'));
  for(const panel of [$('transformControls'),$('lassoControls')]){
    const docked=side&&!panel.hidden&&(panel.id==='transformControls'||panel.classList.contains('placing'));
    const parent=$(docked?'drawingArea':'workspaceExtras');
    panel.classList.toggle('side-selection',docked);
    if(panel.parentNode!==parent)parent.prepend(panel);
  }
}
function revealWorkspaceExtra(panel){
  const extras=$('workspaceExtras');
  if(panel.parentNode!==extras)return;
  const top=panel.offsetTop;
  if(top<extras.scrollTop||top+panel.offsetHeight>extras.scrollTop+extras.clientHeight)extras.scrollTop=top;
}
function setPanel(open){
  if(open){toggleTray(false);toggleWheel(false);closeColorPicker();}
  else cancelLayerReorder?.();
  $('inspector').inert=!open;
  $('studio').classList.toggle('panels-open',open);
  $('panelToggle').setAttribute('aria-expanded',String(open));
  positionSelectionControls();
  if(open)invalidate();
}
function continuous(input,change){
  let before=false;
  const commit=()=>{before=false;};
  input.addEventListener('input',()=>{if(!before){history();before=true;}change();changed();});
  input.addEventListener('change',commit);
  input.addEventListener('blur',commit);
}
function refreshUI(){
  setSaveStatus(draftProject?'New canvas':database?(saveTimer?'Saving…':'Saved on device'):'Session only');
  $('title').textContent=project.title;document.title=project.title+' · BlankCanvas';
  $('guide').value=project.guide;$('surface').value=project.surface;
  $('footerSurface').textContent=project.surface==='fixed'?canvasPaper().width+' × '+canvasPaper().height+' px':'Infinite canvas';
  setPressed($('snap'),project.snap);syncPrecision();
  setPressed($('measure'),measure);
  refreshLayers();updateHistory();updateBrush();updateViewIndicator();invalidate();
}

function activateCanvas(next,draft=false){
  saveCanvasView();
  clearTimeout(viewSettleTimer);viewSettleTimer=undefined;
  cancelGesture();showReference(false);
  for(const cache of [views,paperLayers,activePaperLayer,activeViewLayer,paperBlendLayers,viewBlendLayers,imageCache])cache.clear();
  resetRasterUndo();
  strokePathCache.clear();strokePathSamples=0;
  viewStacks.length=0;paperStacks.length=0;cachedView=paperRasterState=null;
  for(const composite of [paperComposite,viewComposite]){
    composite.signature=null;composite.prefixRaster=null;
  }
  viewFlipX=viewFlipY=1;soloCanvas=null;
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
    <label>Guide<select name="guide" aria-label="Guide"><option value="off">None</option><option value="dots">Dots</option><option value="grid">Square grid</option><option value="iso">Isometric</option><option value="one">One-point perspective</option><option value="two">Two-point perspective</option><option value="three">Three-point perspective</option></select></label></div>
    <fieldset><legend>Paper size</legend><label class="canvas-preset">Preset<select name="preset" aria-label="Preset"><option value="custom">Custom</option><option value="1400x1000">Illustration · 1400 × 1000</option><option value="1000x1400">Portrait · 1000 × 1400</option><option value="1200x1200">Square · 1200 × 1200</option><option value="1920x1080">Wide · 1920 × 1080</option><option value="1600x1200">Floor plan · 1600 × 1200</option></select></label>
    <div class="canvas-two"><label>Width (px)<input name="width" type="number" inputmode="numeric" min="256" max="4096" required></label><label>Height (px)<input name="height" type="number" inputmode="numeric" min="256" max="4096" required></label></div></fieldset>
    <div class="canvas-two"><label>Paper color<select name="background" aria-label="Paper color"><option value="theme">White paper</option><option value="custom">Custom color</option></select></label><label>Custom paper color<input name="color" type="color"></label></div>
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
  input('color').value=value.paper.color==='theme'?'#ffffff':value.paper.color;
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
      paper:{...value.paper,width,height,color:input('background').value==='custom'?input('color').value:'theme'}};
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
async function duplicateCanvas(item){
  if(item.id===project.id)await saveNow();
  const current=item.id===project.id?project:(await readProjects()).find(record=>record.id===item.id);
  if(!current)throw Error('Missing canvas');
  const copy={...current,id:id(),title:(current.title.slice(0,134)+' copy'),revised:Date.now()};
  await updateCanvasRecord(copy.id,()=>copy);
  return copy;
}
function askPermanentDelete(item,onRefresh,onlyDeleted=false){
  confirmAction('Delete permanently?',item.title+' and its layers will be removed from this device. This cannot be undone.',
    'Delete permanently',async()=>{
      try{await deleteCanvasPermanently(item,onlyDeleted);onRefresh();showToast('Canvas deleted permanently.');}
      catch{showToast('Could not delete the canvas.');}
    });
}
async function encodeCanvasCover(file){
  if(!file.type.startsWith('image/')||file.size>20*1024*1024)throw Error('Choose an image under 20 MB.');
  const bitmap=await createImageBitmap(file);
  try{
    const scale=Math.min(1,768/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext('2d');
    if(!context)throw Error('This image could not be processed.');
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    for(const quality of [.82,.72,.62,.52,.42]){
      const data=canvas.toDataURL('image/jpeg',quality);
      if(validCanvasCoverImage(data))return data;
    }
    throw Error('This image could not be compressed for a sketchbook cover.');
  }finally{bitmap.close();}
}
async function updateCanvasCover(item,image){
  if(item.id===project.id){
    project.coverImage=image||undefined;
    project.revised=Date.now();
    const wasDraft=draftProject;
    clearTimeout(saveTimer);saveTimer=null;
    const saved=await updateCanvasRecord(project.id,current=>current?.deletedAt?null:snapshot());
    if(!saved)throw Error('This canvas is no longer available.');
    if(wasDraft){draftProject=false;activePref('projectId',project.id);}
    setSaveStatus(database?'Saved on device':'Session only');
    return;
  }
  const saved=await updateCanvasRecord(item.id,current=>{
    if(!current||current.deletedAt)return null;
    const next={...current,revised:Date.now()};
    if(image)next.coverImage=image;else delete next.coverImage;
    return next;
  });
  if(!saved)throw Error('This canvas is no longer available.');
}
function chooseCanvasCover(item,onRefresh){
  closeDialog();
  const chooser=$('coverFile');
  chooser.value='';
  chooser.onchange=async event=>{
    const file=event.target.files?.[0];event.target.value='';
    if(!file)return;
    try{
      await updateCanvasCover(item,await encodeCanvasCover(file));
      onRefresh();showToast('Sketchbook cover updated.');
    }catch(error){showToast(error instanceof Error?error.message:'Could not save the sketchbook cover.');}
  };
  chooser.click();
}
function canvasOptions(item=project,onRefresh=()=>{}){
  const inGallery=document.body.classList.contains('portal');
  const compactActions=[];
  if(!inGallery&&landscapeHeader.matches){
    const status=document.createElement('p');
    status.textContent=$('saveStatus').textContent;
    compactActions.push(status);
    if(!$('theme').getClientRects().length)compactActions.push(button('Toggle dark mode',()=>{
      closeDialog();toggleTheme();
    },'moon'));
    if(!$('zoomOut').getClientRects().length&&!$('compactZoom').getClientRects().length)
      compactActions.push(button('Zoom controls',showCanvasZoom,'plus'));
    if(!$('undo').getClientRects().length){
      const undoButton=button('Undo',()=>{closeDialog();restoreHistory(undo,redo);},'undo');
      const redoButton=button('Redo',()=>{closeDialog();restoreHistory(redo,undo);},'redo');
      undoButton.disabled=!undo.length;redoButton.disabled=!redo.length;
      compactActions.push(undoButton,redoButton);
    }
  }
  dialog(item.title,[
    ...compactActions,
    button('Rename canvas',()=>askText('Rename canvas',item.title,async name=>{
      try{await renameCanvas(item,name);onRefresh();}catch{showToast('Could not rename the canvas.');}
    })),
    button('Customize canvas',()=>canvasForm(item,false,async patch=>{await customizeCanvas(item,patch);onRefresh();}),'sliders'),
    ...(!inGallery?[button('Canvas background and view',showLayerBackground,'palette')]:[]),
    button(validCanvasCoverImage(item.coverImage)?'Change cover image':'Set cover image',
      ()=>chooseCanvasCover(item,onRefresh),'image'),
    ...(validCanvasCoverImage(item.coverImage)?[button('Remove cover image',async()=>{
      closeDialog();
      try{await updateCanvasCover(item,null);onRefresh();showToast('Sketchbook cover removed.');}
      catch{showToast('Could not remove the sketchbook cover.');}
    },'close')]:[]),
    button('Save image or PSD',()=>showExport(item),'export'),
    button('Play time-lapse',()=>showTimeline(item),'play'),
    button('Save time-lapse (MP4)',()=>exportTimeline(item),'download'),
    button('Share artwork',()=>{closeDialog();shareArtwork(item);},'share'),
    button('Export editable backup',()=>{closeDialog();exportBackup(item);},'layers'),
    button('Duplicate canvas',async()=>{
      try{
        await duplicateCanvas(item);
        closeDialog();onRefresh();showToast('Canvas duplicated.');
      }catch{showToast('Could not duplicate the canvas.');}
    },'layers'),
    ...(!inGallery?[button(document.body.classList.contains('focus')?'Show drawing controls':'Hide drawing controls',
      ()=>{closeDialog();toggleFocus();},'eye')]:[]),
    ...(inGallery?[button('Artwork details',()=>showArtworkDetails(item),'info'),
      button('File locations',showFileLocations,'folder'),
      button('Delete permanently',()=>askPermanentDelete(item,onRefresh),'trash')]:[]),
    button('Delete canvas',()=>confirmAction('Delete canvas?',item.title+' will move to Recently deleted. You can restore it from Home.','Delete canvas',async()=>{
      try{
        await setCanvasDeleted(item,true);
        if(document.body.classList.contains('portal'))onRefresh();else window.studioShell?.home();
        showToast('Canvas moved to Recently deleted.');
      }catch{showToast('Could not delete the canvas.');}
    }))
  ]);
}
function gallery(){
  toggleWheel(false);
  const search=document.createElement('input');search.type='search';search.placeholder='Search brushes';
  search.setAttribute('aria-label','Search brushes');
  const list=document.createElement('div');list.className='brush-gallery';
  for(const [key,profile] of [...Object.entries(brushes),...Object.entries(customBrushes)]){
    const row=button('',()=>chooseBrush(key),profile.icon,'dialog-action brush-gallery-row');
    selection(row,key===brush);
    const copy=document.createElement('span');copy.textContent=profile.name;
    const subtitle=document.createElement('small');subtitle.textContent=profile.desc;
    const sample=makeBuffer(112,42);sample.setAttribute('aria-hidden','true');
    paintBrushSample(sample,key,preferredBrushSize(key),profile.opacity??1,'#242424');
    copy.append(subtitle);row.append(copy,sample);list.append(row);
  }
  search.oninput=()=>{
    const query=search.value.trim().toLowerCase();
    for(const row of list.children)row.hidden=!row.textContent.toLowerCase().includes(query);
  };
  const actions=[button('Create custom brush',()=>editCustomBrush(),'plus')];
  if(Object.hasOwn(customBrushes,brush))actions.push(button('Edit current custom brush',()=>editCustomBrush(brush),'sliders'));
  dialog('Brush gallery',[search,...actions,list,button('Import brush QR (Still in testing)',showBrushQrImport,'image')]);
}
async function importImage(file){
  if(!file)return;
  if(!file.type.startsWith('image/')||file.size>30*1024*1024){showToast('Choose an image under 30 MB.');return;}
  const item=project,url=URL.createObjectURL(file);
  const picture=new Image();picture.src=url;
  try{
    await picture.decode();
    if(project!==item)return;
    const limit=Math.min(1,1800/Math.max(picture.naturalWidth,picture.naturalHeight));
    const buffer=document.createElement('canvas');
    buffer.width=Math.max(1,Math.round(picture.naturalWidth*limit));buffer.height=Math.max(1,Math.round(picture.naturalHeight*limit));
    buffer.getContext('2d').drawImage(picture,0,0,buffer.width,buffer.height);
    const f=Math.min(1040/buffer.width,760/buffer.height),w=buffer.width*f,h=buffer.height*f;
    addLayer(makeLayer(file.name.replace(/\.[^.]+$/,'').slice(0,70)||'Reference image',
      {kind:'image',ops:[{type:'image',src:buffer.toDataURL('image/webp',.9),w,h,x:(canvasPaper().width-w)/2,y:(canvasPaper().height-h)/2}]}));
    showToast('Picture added to a new layer.');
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
      if(op.type==='transform'||op.type==='image'&&op.matrix){
        for(const p of regionCorners(op))extend(p.x,p.y,0,0);
        continue;
      }
      if(op.type==='image'||op.type==='raster-replace'){extend(op.x,op.y,op.w,op.h);continue;}
      if(!op.points||!artworkPaths.includes(op.type))continue;
      const pad=Math.max((op.size??0)*2,op.shape==='arrow'?40:0);
      const [a,z]=[op.points[0],op.points.at(-1)];
      const copyBounds=op.type==='shape'||op.type==='rect'||op.type==='ellipse'?
        [a,z,{x:a.x,y:z.y},{x:z.x,y:a.y}]:op.points;
      if(op.copies)for(const matrix of op.copies){
        for(const point of copyBounds){
          const p=regionPoint({matrix},point.x,point.y);
          extend(p.x-pad,p.y-pad,pad*2,pad*2);
        }
      }
      for(const point of op.points){
        extend(point.x-pad,point.y-pad,pad*2,pad*2);
        if(op.type==='text'){
          const size=op.fontSize??Math.max(18,op.size*3),lines=op.text.split('\n');
          extend(point.x,point.y-size,Math.min(900,Math.max(...lines.map(s=>s.length))*size),size*(1.22*lines.length+.3));
        }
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
  if(buffer.width!==w||buffer.height!==h){buffer.width=w;buffer.height=h;}
  const layerContext=buffer.getContext('2d');
  const configure=target=>target.setTransform(scale,0,0,scale,-left*scale,-top*scale);
  const bitmap=layer=>{
    resetContext(layerContext,w,h);configure(layerContext);renderLayer(layerContext,layer,null);return buffer;
  };
  if(needsLayerComposite(item.layers)){
    compositeLayerStack(out,item.layers,bitmap,configure);
    if(background)paintExportPaper(g,item.paper,configure,background,[left,top,w/scale,h/scale],true);
    return;
  }
  if(background)paintExportPaper(g,item.paper,configure,background,[left,top,w/scale,h/scale]);
  for(const layer of item.layers){
    if(!layer.visible)continue;
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;g.drawImage(bitmap(layer),0,0);
  }
}
function paintExportPaper(g,paper,configure,color,area,behind=false){
  g.save();
  if(behind)g.globalCompositeOperation='destination-over';
  configure(g);
  g.fillStyle=color;
  if(behind)overlayPaper(g,paper??PAPER,...area,false);
  g.fillRect(...area);
  if(!behind)overlayPaper(g,paper??PAPER,...area,false);
  g.restore();
}
const thumbnailBuffer=makeBuffer(1,1),thumbnailCache=new Map();
async function drawThumbnail(canvas,item,stillVisible=()=>true){
  const key=item.id+':'+item.revised, cached=thumbnailCache.get(key);
  if(cached&&canvas.isConnected){
    canvas.width=cached.width;canvas.height=cached.height;canvas.getContext('2d').drawImage(cached,0,0);
    return;
  }
  await loadArtworkImages(item.layers.filter(layer=>layer.visible));
  if(!canvas.isConnected||!stillVisible())return;
  const bounds=exportBounds(item);
  const w=bounds[2]-bounds[0],h=bounds[3]-bounds[1],scale=280/Math.max(w,h);
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
  const background=item.paper?.color&&item.paper.color!=='theme'?item.paper.color:'#ffffff';
  compositeArtwork(canvas,item,bounds,scale,background,thumbnailBuffer);
  const copy=makeBuffer(canvas.width,canvas.height);copy.getContext('2d').drawImage(canvas,0,0);
  thumbnailCache.set(key,copy);
  if(thumbnailCache.size>20)thumbnailCache.delete(thumbnailCache.keys().next().value);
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
function canvasBackupData(item){
  const {title,layers,active,guide,surface,snap,precision,paper,inkColor,selectionMask}=normalizeCanvas(item);
  const editableLayers=layers.map(layer=>({...layer,ops:layer.ops.filter(op=>artworkTypes.includes(op.type))}));
  const canvas={title,layers:editableLayers,active,guide,surface,snap,precision,paper,inkColor,selectionMask,cover:coverFor(item)};
  if(item.coverImage!==undefined){
    if(!validCanvasCoverImage(item.coverImage))throw Error('Invalid sketchbook cover image.');
    canvas.coverImage=item.coverImage;
  }
  const ops=editableLayers.flatMap(layer=>layer.ops);
  const customGuides=!['off','dots','grid'].includes(guide)||Object.keys(precisionDefaults).some(key=>precision[key]!==precisionDefaults[key]);
  const layerFeatures=selectionMask||paper.texture&&paper.texture!=='off'||paper.preview&&paper.preview!=='off'||
    editableLayers.some(layer=>layer.kind||layer.clip||layer.locked||layer.alphaLock||layer.tone&&layer.tone!=='off'||
      !['source-over','multiply','screen','overlay','darken','lighten'].includes(layer.blend))||ops.some(op=>op.guard);
  const version=layerFeatures?8:item.coverImage?7:customGuides||ops.some(op=>op.type==='shape'||op.copies?.length)?6:
    ops.some(op=>op.type==='image'&&op.matrix)?5:
    ops.some(op=>op.seq||op.fontSize||['raster-replace','vector','special','frame','frame-cut'].includes(op.type))?4:
    ops.some(op=>op.type==='shape-fill'||op.type==='erase-mask')?3:
    ops.some(op=>op.type==='transform'||brushes[op.brush]?.extra||op.size>90||op.tip||op.rough)?2:1;
  return {format:'BlankCanvas',version,canvas};
}
function downloadBackup(blob,name,message){
  if(window.AndroidStudio){
    const reader=new FileReader();
    reader.onload=()=>window.AndroidStudio.saveFile(name,blob.type,reader.result.split(',')[1]);
    reader.onerror=()=>showToast('Could not create the backup.');
    reader.readAsDataURL(blob);
  }else{downloadFile(blob,name);showToast(message);}
}
function exportBackup(item){
  try{
    const blob=new Blob([JSON.stringify(canvasBackupData(item))],{type:'application/json'});
    if(blob.size>MAX_BACKUP_BYTES){showToast('This canvas exceeds the 48 MB backup limit.');return;}
    downloadBackup(blob,fileStem(item.title)+'.blankcanvas.json','Editable backup exported.');
  }catch{showToast('Could not create the backup.');}
}
function readBackup(data){
  const requireValid=(test)=>{if(!test)throw new Error('Invalid BlankCanvas backup');};
  const between=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;
  const hex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
  requireValid(data?.format==='BlankCanvas'&&[1,2,3,4,5,6,7,8].includes(data.version)&&data.canvas);
  const {title,layers,active,guide,surface,snap,symmetry,precision,paper,inkColor,cover,coverImage,selectionMask}=data.canvas;
  requireValid(coverImage===undefined||data.version>=7&&validCanvasCoverImage(coverImage));
  requireValid(typeof title==='string'&&title.trim()&&title.length<=140);
  requireValid(paper&&Number.isInteger(paper.width)&&Number.isInteger(paper.height)&&
    between(paper.width,256,4096)&&between(paper.height,256,4096)&&paper.width*paper.height<=10000000&&
    (paper.color==='theme'||hex(paper.color)));
  requireValid(Array.isArray(layers)&&layers.length>0);
  function validatedMask(mask){
    if(mask===undefined)return undefined;
    requireValid(data.version>=8&&mask&&typeof mask.src==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(mask.src)&&
      between(mask.x,-1000000,1000000)&&between(mask.y,-1000000,1000000)&&
      between(mask.w,1,4096)&&between(mask.h,1,4096)&&mask.w*mask.h<=10000000);
    return {src:mask.src,x:mask.x,y:mask.y,w:mask.w,h:mask.h};
  }
  const checked=layers.map(layer=>{
    requireValid(layer&&typeof layer.name==='string'&&Array.isArray(layer.ops)&&between(layer.opacity,0,1)&&
      Object.hasOwn(layerBlends,layer.blend));
    const ops=layer.ops.map(op=>{
      requireValid(op&&artworkTypes.includes(op.type));
      const seq=Number.isSafeInteger(op.seq)&&op.seq>0&&op.seq<Number.MAX_SAFE_INTEGER?op.seq:undefined;
      if(op.type==='shape-fill'){
        requireValid(hex(op.color)&&Array.isArray(op.points)&&op.points.length>=3&&
          op.points.every(p=>p&&between(p.x,-1000000,1000000)&&between(p.y,-1000000,1000000)));
        return {...filledShape(op.points,op.color),seq};
      }
      if(['image','transform','erase-mask','raster-replace'].includes(op.type)){
        requireValid(typeof op.src==='string'&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(op.src)&&
          [op.x,op.y,op.w,op.h].every(Number.isFinite)&&op.w>0&&op.h>0);
        const image={type:op.type,src:op.src,x:op.x,y:op.y,w:op.w,h:op.h,seq};
        if(op.type!=='transform'&&!(data.version>=5&&op.type==='image'&&op.matrix!==undefined))return image;
        requireValid(op.w<=4096&&op.h<=4096&&op.w*op.h<=10000000&&
          Array.isArray(op.matrix)&&op.matrix.length===6&&op.matrix.every(n=>between(n,-1000000,1000000)));
        return {...image,matrix:op.matrix};
      }
      requireValid(hex(op.color)&&between(op.size,1,240)&&between(op.opacity,0,1)&&
        Array.isArray(op.points)&&op.points.length>0);
      for(const point of op.points)requireValid(point&&between(point.x,-1000000,1000000)&&
        between(point.y,-1000000,1000000)&&between(point.p,0,1)&&
        (point.taper===undefined||between(point.taper,0,1))&&
        (point.speedWidth===undefined||between(point.speedWidth,0,1)));
      if(op.type==='text')requireValid(typeof op.text==='string');
      if(op.type==='shape')requireValid(data.version>=6&&Object.hasOwn(shapeNames,op.shape)&&op.points.length===2);
      const copies=data.version>=6?op.copies:undefined;
      requireValid(copies===undefined||Array.isArray(copies)&&copies.length<=23&&copies.every(matrix=>
        Array.isArray(matrix)&&matrix.length===6&&matrix.every((n,i)=>i<4?between(n,-1,1):between(n,-16000,16000))));
      requireValid((op.tip===undefined||validBrushTip(op.tip))&&(op.rough===undefined||between(op.rough,0,100)));
      return {type:op.type,brush:Object.hasOwn(brushes,op.brush)?op.brush:'graphite',
        brushKey:Object.hasOwn(brushes,op.brushKey)?op.brushKey:undefined,size:op.size,
        opacity:op.opacity,color:op.color,points:op.points,seed:Number.isFinite(op.seed)?op.seed:1,text:op.text,
        mirror:Boolean(op.mirror),mirrorWidth:between(op.mirrorWidth,256,4096)?op.mirrorWidth:paper.width,
        tip:op.tip,rough:op.rough,copies,rounded:op.type==='stroke'&&op.rounded===true?true:undefined,
        coverage:op.type==='stroke'&&op.coverage===true?true:undefined,
        penStyle:op.type==='stroke'&&op.brush!=='eraser'&&penStyleFor(op.penStyle)?op.penStyle:undefined,
        shape:op.type==='shape'?op.shape:undefined,seq,closed:op.type==='vector'&&op.closed===true,
        style:Object.hasOwn(specialPens,op.style)?op.style:undefined,
        fontSize:between(op.fontSize,12,240)?op.fontSize:undefined,
        fontFamily:['sans-serif','serif','monospace'].includes(op.fontFamily)?op.fontFamily:undefined,
        fontWeight:op.fontWeight==='bold'?'bold':undefined};
    }).map((op,index)=>{
      const guard=layer.ops[index].guard;
      if(!guard)return op;
      requireValid(data.version>=8&&typeof guard.alpha==='boolean');
      return {...op,guard:{alpha:guard.alpha,mask:validatedMask(guard.mask)}};
    });
    const additional=data.version>=8?{
      kind:['raster','image','adjustment'].includes(layer.kind)?layer.kind:undefined,
      filter:Object.hasOwn(layerFilters,layer.filter)?layer.filter:undefined,
      tone:Object.hasOwn(screenTones,layer.tone)?layer.tone:undefined,
      clip:Boolean(layer.clip),alphaLock:Boolean(layer.alphaLock),locked:Boolean(layer.locked)
    }:{};
    return makeLayer(layer.name,{ops,visible:layer.visible!==false,opacity:layer.opacity,blend:layer.blend,
      sample:layer.sample==='botanical'?'botanical':layer.sample===true,...additional});
  });
  const selected=Math.max(0,layers.findIndex(layer=>layer.id===active));
  return normalizeCanvas({
    id:id(),title:title.trim(),layers:checked,active:checked[selected].id,guide,
    surface:surface==='infinite'?'infinite':'fixed',snap:Boolean(snap),symmetry:Boolean(symmetry),precision:data.version>=6?precision:undefined,
    inkColor:hex(inkColor)?inkColor:palette[0],cover:Object.hasOwn(coverColors,cover)?cover:undefined,
    coverImage,selectionMask:validatedMask(selectionMask),
    paper:{width:paper.width,height:paper.height,color:paper.color,
      preview:['light','dark'].includes(paper.preview)?paper.preview:'off',
      texture:Object.hasOwn(paperTextures,paper.texture)?paper.texture:'off'},revised:Date.now()
  });
}
async function importBackup(file){
  if(!file)return null;
  if(file.size>MAX_BACKUP_BYTES){showToast('This file exceeds the 48 MB backup limit.');return null;}
  try{return readBackup(JSON.parse(await file.text()));}
  catch{showToast('Could not open this file. Choose a BlankCanvas backup.');return null;}
}
async function exportImage(transparent=false,mime='image/png',original=project){
  try{
    const item=exportSnapshot(original),out=await renderExport(item,transparent);
    const suffix=mime==='image/jpeg'?'.jpg':'.png';
    const filename=fileStem(item.title)+suffix;
    saveStudioFile(await blobFromCanvas(out,mime),filename,'Image exported.');
  }catch{showToast('Could not create the image.');}
}

const systemColorScheme=matchMedia('(prefers-color-scheme: dark)');
const appearanceModes=['system','light','dark'];
const appearanceAccents=['neutral','blue','violet','green','rose','amber'];
const glassStrengths=['subtle','balanced','strong'];
const colorPaletteShapes=['circle','triangle','box'];
const colorPalettePositionPreference='colorPalettePosition';
function currentAppearanceMode(){
  const saved=activePref('appearanceMode');
  const legacy=activePref('dark');
  return appearanceModes.includes(saved)?saved:legacy==='yes'?'dark':legacy==='no'?'light':'system';
}
function setTheme(dark,redraw=true){
  document.documentElement.classList.toggle('dark',dark);
  document.querySelector('meta[name="theme-color"]').content=dark?'#000000':'#f7f8f7';
  $('theme').innerHTML=glyph(dark?'sun':'moon');setPressed($('theme'),dark);
  if(redraw)invalidate();
  if(window.AndroidStudio)window.AndroidStudio.setDark(dark);
}
function applyAppearance(forceRedraw=false){
  const root=document.documentElement,mode=currentAppearanceMode();
  const accent=activePref('uiAccent'),glass=activePref('glassStrength');
  const dark=mode==='dark'||mode==='system'&&systemColorScheme.matches;
  const themeChanged=root.classList.contains('dark')!==dark;
  root.dataset.accent=appearanceAccents.includes(accent)?accent:'blue';
  root.dataset.glassStrength=glassStrengths.includes(glass)?glass:'balanced';
  setTheme(dark,forceRedraw||themeChanged);
}
function setAppearanceMode(mode){
  if(!appearanceModes.includes(mode)){showToast('Choose a supported appearance mode.');return false;}
  if(activePref('appearanceMode',mode)!==mode){showToast('Could not save your appearance settings.');return false;}
  activePref('dark',(mode==='dark'||mode==='system'&&systemColorScheme.matches)?'yes':'no');
  applyAppearance();
  return true;
}
function setAppearanceAccent(accent){
  if(!appearanceAccents.includes(accent)){showToast('Choose a supported accent color.');return false;}
  if(activePref('uiAccent',accent)!==accent){showToast('Could not save your appearance settings.');return false;}
  applyAppearance(true);
  return true;
}
function setGlassStrength(strength){
  if(!glassStrengths.includes(strength)){showToast('Choose a supported glass strength.');return false;}
  if(activePref('glassStrength',strength)!==strength){showToast('Could not save your appearance settings.');return false;}
  applyAppearance();
  return true;
}
function setColorPaletteShape(shape){
  if(!colorPaletteShapes.includes(shape)){showToast('Choose a supported color palette shape.');return false;}
  if(activePref('colorPaletteShape',shape)!==shape){showToast('Could not save your color palette setting.');return false;}
  return true;
}
function setColorPaletteSelectorEnabled(enabled){
  const value=enabled?'yes':'no';
  if(activePref('colorPaletteSelectorEnabled',value)!==value){
    showToast('Could not save your color palette setting.');
    return false;
  }
  return true;
}
function setFloatingColorPaletteEnabled(enabled){
  const value=enabled?'yes':'no';
  if(activePref('floatingColorPaletteEnabled',value)!==value){
    showToast('Could not save your color palette setting.');
    return false;
  }
  if(!enabled)closeColorPicker();
  return true;
}
systemColorScheme.addEventListener?.('change',()=>{
  if(currentAppearanceMode()==='system')applyAppearance();
});
function toggleTheme(){
  const dark=!document.documentElement.classList.contains('dark');
  setAppearanceMode(dark?'dark':'light');
}
function setHandedness(hand){
  document.body.classList.toggle('left-handed',hand==='left');
  activePref('dockHand',hand);
}
function setFingerDrawing(enabled){
  fingerDrawing=enabled;activePref('fingerDrawing',enabled?'yes':'no');
}
function canvasRenderingMode(){
  const saved=activePref('canvasRendering');
  return saved==='performance'||saved==='quality'?saved:'auto';
}
function applyCanvasRendering(){
  const mode=canvasRenderingMode();
  const lighter=mode==='performance'||mode==='auto'&&lowResourceDevice;
  document.documentElement.toggleAttribute('data-lightweight-canvas',lighter);
  if(lighter!==lighterCanvas){
    lighterCanvas=lighter;cachedView=null;resetRasterUndo();onCanvasResize();
  }
}
function setCanvasRenderingMode(mode){
  if(!['auto','performance','quality'].includes(mode))return false;
  if(activePref('canvasRendering',mode)!==mode){showToast('Could not save canvas rendering settings.');return false;}
  applyCanvasRendering();
  return true;
}
function toggleFocusDock(open=$('focusDock').hidden){
  setPopupVisibility('focusDock',open);
  $('focusDot').setAttribute('aria-expanded',String(open));
  const label=open?'Close focus dock':'Open focus dock';
  $('focusDot').setAttribute('aria-label',label);
  $('focusDot').title=label;
  if(open){setPanel(false);positionFocusDock();}
}
function toggleFocus(){
  const focused=document.body.classList.toggle('focus');
  toggleFocusDock(false);toggleTray(false);toggleWheel(false);setPanel(false);closeColorPicker();
  setPopupVisibility('focusControls',focused);
  if(focused)positionFocusDock();
  if(window.AndroidStudio)window.AndroidStudio.setFocus(focused);
  if(landscapeHeader.matches)onCanvasResize();
  (focused?$('focusDot'):$('focus')).focus({preventScroll:true});
}
function focusAction(action){
  toggleFocusDock(false);
  $('focusDot').focus({preventScroll:true});
  action();
}
function savedFocusPosition(){
  try{
    const value=JSON.parse(activePref('focusPosition'));
    if(value&&[value.x,value.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return value;
  }catch{}
  return null;
}
function positionFocusDock(position=savedFocusPosition()){
  const controls=$('focusControls'),dock=$('focusDock'),workspace=$('workspace');
  if(controls.hidden||!workspace.clientWidth||!workspace.clientHeight)return;
  const w=workspace.clientWidth,h=workspace.clientHeight;
  if(position){
    controls.style.left=clamp(position.x*w,22,w-22)+'px';
    controls.style.top=clamp(position.y*h-22,0,h-44)+'px';
    controls.style.bottom='auto';
  }else{
    controls.style.removeProperty('left');
    controls.style.removeProperty('top');
    controls.style.removeProperty('bottom');
  }
  if(dock.hidden)return;
  const size=Math.min(232,w-12,h-12,Math.max(168,h-76));
  const x=controls.offsetLeft,y=controls.offsetTop+22;
  const gap=24,padding=6,maxTop=h-size-padding;
  const above=y-gap-size,below=y+gap,left=x-gap-size,right=x+gap;
  let cx=clamp(x,size/2+padding,w-size/2-padding);
  let top;
  if(above>=padding)top=above;
  else if(below<=maxTop)top=below;
  else if(left>=padding||right+size<=w-padding){
    cx=(left>=padding?left:right)+size/2;
    top=clamp(y-size/2,padding,maxTop);
  }else top=clamp(y<h/2?below:above,padding,maxTop);
  dock.style.width=size+'px';
  dock.style.left='calc(50% + '+(cx-x)+'px)';
  dock.style.top=top-controls.offsetTop+'px';
}
function savedReferencePosition(){
  try{
    const value=JSON.parse(activePref('referenceWindowPosition'));
    if(value&&[value.x,value.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return value;
  }catch{}
  return null;
}
function positionReferenceWindow(position=savedReferencePosition()){
  const reference=$('referenceWindow'),handle=$('referenceMoveHandle'),workspace=$('workspace');
  if(reference.hidden||!workspace.clientWidth||!workspace.clientHeight)return;
  const maxX=Math.max(0,workspace.clientWidth-reference.offsetWidth-18);
  const maxY=Math.max(0,workspace.clientHeight-reference.offsetHeight-handle.offsetHeight-24);
  if(position){
    reference.style.left=(9+clamp(position.x,0,1)*maxX)+'px';
    reference.style.top=(9+clamp(position.y,0,1)*maxY)+'px';
  }else{
    reference.style.left=clamp(reference.offsetLeft,9,Math.max(9,maxX+9))+'px';
    reference.style.top=clamp(reference.offsetTop,9,Math.max(9,maxY+9))+'px';
  }
  reference.style.right='auto';
  positionReferenceMoveHandle();
}
function savedColorPalettePosition(){
  try{
    const value=JSON.parse(activePref(colorPalettePositionPreference));
    if(value&&[value.x,value.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1))return value;
  }catch{}
  return null;
}
function positionColorPaletteMoveHandle(){
  const panel=$('colorPickerPanel'),handle=$('colorPaletteMoveHandle'),workspace=$('workspace');
  if(panel.hidden||panel.classList.contains('docked-picker')||!workspace.clientWidth||!workspace.clientHeight){
    handle.hidden=true;handle.inert=true;return;
  }
  handle.hidden=false;
  handle.inert=false;
  const {left,top,right,bottom}=workspaceOverlayBounds(cv.getBoundingClientRect());
  handle.style.left=clamp(panel.offsetLeft+(panel.offsetWidth-handle.offsetWidth)/2,left,right-handle.offsetWidth)+'px';
  handle.style.top=clamp(panel.offsetTop+panel.offsetHeight+6,top,bottom-handle.offsetHeight)+'px';
}
function floatingPaletteBounds(){
  const panel=$('colorPickerPanel');
  const {left,top,right,bottom}=workspaceOverlayBounds(cv.getBoundingClientRect());
  const w=Math.max(0,right-left),h=Math.max(0,bottom-top-42);
  panel.style.setProperty('--palette-width',w+'px');
  panel.style.setProperty('--palette-height',h+'px');
  return {left,top,travelX:Math.max(0,w-panel.offsetWidth),travelY:Math.max(0,h-panel.offsetHeight)};
}
function positionColorPaletteWindow(){
  const panel=$('colorPickerPanel'),workspace=$('workspace');
  if(panel.hidden)return;
  const docked=compactColorLayout.matches;
  const side=docked&&sideColorLayout.matches;
  const parent=docked?$(side?'drawingArea':'workspaceExtras'):workspace;
  const moved=panel.parentNode!==parent;
  panel.classList.toggle('docked-picker',docked);
  panel.classList.toggle('side-picker',side);
  if(moved)parent.append(panel);
  if(docked){
    if(moved){
      for(const property of ['left','top','right','bottom','width','height'])panel.style.removeProperty(property);
      revealWorkspaceExtra(panel);
    }
    positionColorPaletteMoveHandle();return;
  }
  if(!workspace.clientWidth||!workspace.clientHeight)return;
  if(moved&&!$('referenceWindow').hidden)showReference(false);
  const {left,top,travelX,travelY}=floatingPaletteBounds();
  const position=savedColorPalettePosition();
  panel.style.left=(left+(position?position.x*travelX:Math.min(4,travelX)))+'px';
  panel.style.top=(top+(position?position.y*travelY:travelY))+'px';
  panel.style.right='auto';panel.style.bottom='auto';
  positionColorPaletteMoveHandle();
}
function rememberColorPalettePosition(){
  const panel=$('colorPickerPanel'),{left,top,travelX,travelY}=floatingPaletteBounds();
  const position={
    x:travelX?clamp((panel.offsetLeft-left)/travelX,0,1):1,
    y:travelY?clamp((panel.offsetTop-top)/travelY,0,1):0
  };
  const data=JSON.stringify(position);
  if(activePref(colorPalettePositionPreference,data)!==data){
    showToast('Could not save the color palette position.');
    return false;
  }
  return true;
}
function enableColorPaletteWindowDrag(){
  const panel=$('colorPickerPanel'),handle=$('colorPaletteMoveHandle'),workspace=$('workspace');
  const move=(x,y)=>{
    const {left,top,travelX,travelY}=floatingPaletteBounds();
    panel.style.left=clamp(x,left,left+travelX)+'px';
    panel.style.top=clamp(y,top,top+travelY)+'px';
    positionColorPaletteMoveHandle();
  };
  let drag=null;
  handle.onpointerdown=event=>{
    if(event.button!==0||drag)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:panel.offsetLeft,top:panel.offsetTop};
    handle.setPointerCapture(event.pointerId);event.preventDefault();
  };
  handle.onpointermove=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;
    move(drag.left+dx,drag.top+dy);
  };
  const finish=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const moved=drag.moved;drag=null;
    if(moved){rememberColorPalettePosition();positionColorPaletteMoveHandle();}
  };
  handle.onpointerup=finish;handle.onpointercancel=finish;handle.onlostpointercapture=finish;
  handle.onkeydown=event=>{
    const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const delta=deltas[event.key];
    if(!delta)return;
    event.preventDefault();
    move(panel.offsetLeft+delta[0]*10,panel.offsetTop+delta[1]*10);
    rememberColorPalettePosition();
  };
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(()=>{
      if(!panel.hidden&&!panel.classList.contains('docked-picker'))move(panel.offsetLeft,panel.offsetTop);
    });
    observer.observe(panel);observer.observe(workspace);
  }else window.addEventListener('resize',positionColorPaletteMoveHandle);
  positionColorPaletteMoveHandle();
}
function positionReferenceMoveHandle(){
  const reference=$('referenceWindow'),handle=$('referenceMoveHandle'),workspace=$('workspace');
  if(reference.hidden||!reference.offsetWidth||!workspace.clientWidth||!workspace.clientHeight){handle.hidden=true;return;}
  handle.hidden=false;
  const maxLeft=Math.max(0,workspace.clientWidth-handle.offsetWidth);
  const maxTop=Math.max(0,workspace.clientHeight-handle.offsetHeight);
  handle.style.left=clamp(reference.offsetLeft+(reference.offsetWidth-handle.offsetWidth)/2,0,maxLeft)+'px';
  handle.style.top=clamp(reference.offsetTop+reference.offsetHeight+6,0,maxTop)+'px';
}
function rememberReferencePosition(){
  const reference=$('referenceWindow'),handle=$('referenceMoveHandle'),workspace=$('workspace');
  const maxX=Math.max(0,workspace.clientWidth-reference.offsetWidth-18);
  const maxY=Math.max(0,workspace.clientHeight-reference.offsetHeight-handle.offsetHeight-24);
  const position={
    x:maxX?clamp((reference.offsetLeft-9)/maxX,0,1):1,
    y:maxY?clamp((reference.offsetTop-9)/maxY,0,1):0
  };
  const data=JSON.stringify(position);
  if(activePref('referenceWindowPosition',data)!==data){
    showToast('Could not save the reference image position.');return false;
  }
  return true;
}
function enableReferenceWindowDrag(){
  const reference=$('referenceWindow'),handle=$('referenceMoveHandle'),workspace=$('workspace');
  let drag=null;
  handle.onpointerdown=event=>{
    if(event.button!==0||drag)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:reference.offsetLeft,top:reference.offsetTop};
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  };
  handle.onpointermove=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moved&&Math.hypot(dx,dy)<5)return;
    drag.moved=true;
    const maxX=Math.max(9,workspace.clientWidth-reference.offsetWidth-9);
    const maxY=Math.max(9,workspace.clientHeight-reference.offsetHeight-handle.offsetHeight-24);
    reference.style.left=clamp(drag.left+dx,9,maxX)+'px';
    reference.style.top=clamp(drag.top+dy,9,maxY)+'px';
    reference.style.right='auto';
    positionReferenceMoveHandle();
  };
  const finish=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const moved=drag.moved;drag=null;
    if(moved){rememberReferencePosition();positionReferenceMoveHandle();}
  };
  handle.onpointerup=finish;
  handle.onpointercancel=finish;
  handle.onlostpointercapture=finish;
  handle.onkeydown=event=>{
    const deltas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const delta=deltas[event.key];
    if(!delta)return;
    event.preventDefault();
    const maxX=Math.max(9,workspace.clientWidth-reference.offsetWidth-9);
    const maxY=Math.max(9,workspace.clientHeight-reference.offsetHeight-handle.offsetHeight-24);
    reference.style.left=clamp(reference.offsetLeft+delta[0]*10,9,maxX)+'px';
    reference.style.top=clamp(reference.offsetTop+delta[1]*10,9,maxY)+'px';
    reference.style.right='auto';
    rememberReferencePosition();
    positionReferenceMoveHandle();
  };
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(positionReferenceMoveHandle);
    observer.observe(reference);observer.observe(workspace);
  }else window.addEventListener('resize',positionReferenceMoveHandle);
  positionReferenceMoveHandle();
}
function rememberFocusPosition(position){
  const data=JSON.stringify(position);
  if(activePref('focusPosition',data)!==data){
    positionFocusDock();
    showToast('Could not save the focus dock position.');return false;
  }
  positionFocusDock(position);return true;
}
function enableFocusDrag(handle,onTap){
  let drag;
  const workspace=$('workspace'),controls=$('focusControls');
  const relative=(x,y)=>({
    x:clamp(x,22,workspace.clientWidth-22)/workspace.clientWidth,
    y:clamp(y,22,workspace.clientHeight-22)/workspace.clientHeight
  });
  handle.onpointerdown=event=>{
    if(event.button!==0||drag)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,left:controls.offsetLeft,top:controls.offsetTop+22};
    handle.setPointerCapture(event.pointerId);
  };
  handle.onpointermove=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.position&&Math.hypot(dx,dy)<7)return;
    drag.position=relative(drag.left+dx,drag.top+dy);
    positionFocusDock(drag.position);
  };
  const finish=(event,canceled)=>{
    if(!drag||drag.id!==event.pointerId)return;
    const position=drag.position;
    drag=null;
    if(canceled){
      if(position)positionFocusDock();
    }else if(position)rememberFocusPosition(position);
    else onTap?.();
  };
  handle.onpointerup=event=>finish(event,false);
  handle.onpointercancel=handle.onlostpointercapture=event=>finish(event,true);
  handle.onkeydown=event=>{
    const move={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[event.key];
    if(!move)return;
    event.preventDefault();event.stopPropagation();
    rememberFocusPosition(relative(controls.offsetLeft+move[0],controls.offsetTop+22+move[1]));
  };
}
const drawingShortcuts=[['Fill bucket','fill','fill'],['Eyedropper','drop','drop'],['Select & transform','select','expand'],['Lasso','lasso','lasso'],
    ['Lasso Fill','lasso-fill','lasso-fill'],
    ['Brush','brush','pencil'],['Eraser','eraser','eraser'],['Line','line','line'],
    ['Rectangle','rect','square'],['Ellipse','ellipse','circle'],['Text','text','type'],['Pan canvas','pan','hand'],
    ['Magic wand','wand','wand'],['Smudge','smudge','smudge'],['Blur','blur','blur'],['Special pen','special','sparkle'],
    ['Vector','vector','vector'],['Frame divider','frame','frame']];
const toolActions=[
  ['Filter','filters','filter',showLayerFilters],['Canvas','canvas','sliders',()=>canvasOptions()],
  ['Import image','reference','image',()=>{closeDialog();$('imageFile').click();}],
  ['Rulers and guides','guides','ruler',showGuideSettings],['Shapes & forms','shapes','square',showShapeTools]
];
function openDrawingTool(key){
  if(key==='special')showSpecialPens();else chooseTool(key);
}
function showFocusTools(){
  const grid=document.createElement('div');grid.className='drawing-tool-grid';
  const quickBrushes=landscapeHeader.matches&&!document.body.classList.contains('focus')&&!$('brushToggle').getClientRects().length;
  const groups=[
    ['Draw',[...(quickBrushes?['quickBrushes']:[]),'brush','eraser','special','smudge','blur','fill','drop','text']],
    ['Select and construct',['select','wand','lasso','lasso-fill','vector','frame','line','rect','ellipse','shapes']],
    ['Workspace',['pan','filters','guides','reference','canvas','fit','books']]
  ];
  const commands=new Map([
    ...drawingShortcuts.map(([label,key,icon])=>[key,[label,icon,()=>openDrawingTool(key)]]),
    ...toolActions.map(([label,key,icon,run])=>[key,[label,icon,run]]),
    ['quickBrushes',['Quick brushes','circle',()=>{closeDialog();toggleWheel(true);}]],
    ['fit',['Fit canvas','expand',()=>{closeDialog();resetView(true);}]],
    ['books',['Sketchbooks','book',()=>$('projects').click()]]
  ]);
  for(const [label,keys] of groups){
    const section=document.createElement('section'),heading=document.createElement('h3');heading.textContent=label;
    const row=document.createElement('div');row.className='drawing-tool-items';
    for(const key of keys){
      const [text,icon,run]=commands.get(key),control=button(text,run,icon,'drawing-tool');
      if(drawingShortcuts.some(([,id])=>id===key))setPressed(control,tool===key);
      row.append(control);
    }
    section.append(heading,row);grid.append(section);
  }
  dialog('Drawing tools',[grid]);
}
function showExport(item=project){
  studioSound.play('open');
  dialog('Export canvas',[
    button('PNG with paper',()=>{closeDialog();exportImage(false,'image/png',item);},'export'),
    button('Transparent PNG',()=>{closeDialog();exportImage(true,'image/png',item);},'export'),
    button('JPEG with paper',()=>{closeDialog();exportImage(false,'image/jpeg',item);},'export'),
    button('Layered PSD',()=>{closeDialog();exportPsd(item);},'layers'),
    button('Save time-lapse (MP4)',()=>exportTimeline(item),'play'),
    button('Share artwork',()=>{closeDialog();shareArtwork(item);},'share'),
    button('Export editable backup',()=>{closeDialog();exportBackup(item);},'download')
  ]);
}
function dismissStudioControl(){
  if(gesture?.type==='lasso'&&gesture.fill){clearRegion();return true;}
  let trigger;
  if(!$('colorPickerPanel').hidden){closeColorPicker();trigger=$('trayColorPicker');}
  else if(!$('focusDock').hidden){toggleFocusDock(false);trigger=$('focusDot');}
  else if(!$('brushTray').hidden){toggleTray(false);trigger=$('trayToggle');}
  else if(!$('wheel').hidden){toggleWheel(false);trigger=$('brushToggle');}
  else if($('studio').classList.contains('panels-open')){closeStudioPanel();return true;}
  else if(region||lassoSelection||vectorDraft){clearRegion();return true;}
  else if(project.selectionMask){clearLayerMask();return true;}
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
  node.innerHTML=node.dataset.instrument?window.renderStudioInstrument(node.dataset.instrument):glyph(node.dataset.icon);
  if(node.tagName==='BUTTON'&&node.getAttribute('aria-label')&&!node.title)node.title=node.getAttribute('aria-label');
});
const focusActions=[
  ['brushes','Choose brush','pencil',gallery],
  ['colors','Choose color','palette',showFocusColors],
  ['tools','Drawing tools','ruler',showFocusTools],
  ['layers','Layers and guides','layers',()=>{setPanel(true);$('closePanel').focus({preventScroll:true});}],
  ['export','Export canvas','export',showExport],
  ['undo','Undo','undo',()=>restoreHistory(undo,redo),'focusUndo'],
  ['redo','Redo','redo',()=>restoreHistory(redo,undo),'focusRedo']
];
const defaultFocusShortcuts=focusActions.map(([key])=>'action:'+key);
const focusShortcutLimit=7;

function shortcutCatalog(surface){
  const catalog=Object.entries({...brushes,...customBrushes}).map(([key,profile])=>({
    id:'brush:'+key,label:profile.name,icon:profile.icon,group:'Brushes',brush:key,run:()=>chooseBrush(key)
  }));
  for(const [label,key,icon] of drawingShortcuts){
    if(key==='brush'||key==='eraser')continue;
    catalog.push({id:'tool:'+key,label,icon,group:'Drawing tools',tool:key,run:()=>openDrawingTool(key)});
  }
  if(surface==='focus'){
    for(const [key,label,icon,run,elementId] of focusActions){
      catalog.push({id:'action:'+key,label,icon,group:'Studio actions',run,elementId});
    }
    for(const [label,key,icon,run] of toolActions)catalog.push({id:'action:'+key,label,icon,group:'Studio actions',run});
  }
  return catalog;
}
function shortcutOrder(surface,catalog=shortcutCatalog(surface)){
  const fallback=surface==='focus'?defaultFocusShortcuts:[];
  const pref=surface==='focus'?'focusShortcuts':'trayFavorites';
  let order=fallback;
  try{
    const saved=JSON.parse(activePref(pref));
    if(Array.isArray(saved))order=saved;
  }catch{}
  const known=new Set(catalog.map(option=>option.id));
  const ids=[...new Set(order)].filter(id=>known.has(id));
  return surface==='focus'?ids.slice(0,focusShortcutLimit):ids;
}
function saveShortcutOrder(surface,order){
  const data=JSON.stringify(order);
  if(activePref(surface==='focus'?'focusShortcuts':'trayFavorites',data)!==data){
    showToast('Could not save this layout.');return false;
  }
  refreshShortcutLayouts();
  updateBrush();return true;
}
function markShortcut(control,item){
  if(item.brush)control.dataset.brush=item.brush;
  if(item.tool)control.dataset.shortcutTool=item.tool;
  control.dataset.shortcut=item.id;
}
function refreshShortcutLayouts(){
  const tray=shortcutCatalog('tray'),favorites=shortcutOrder('tray',tray);
  const options=new Map(tray.map(item=>[item.id,item]));
  const order=[...favorites,...tray.filter(item=>item.brush&&!favorites.includes(item.id)).map(item=>item.id)];
  $('trayBrushes').replaceChildren(...order.map((id,index)=>{
    const item=options.get(id);
    const control=button('',()=>{
      item.run();if(item.tool)toggleTray(false);
      else revealInlineControl(control);
    },null,'tray-brush');
    const illustration=item.brush?window.renderStudioInstrument(configBrush(item.brush).base??item.brush):glyph(item.icon);
    control.title=item.label;control.setAttribute('aria-label',item.label);
    control.insertAdjacentHTML('afterbegin',illustration);
    setMotionOrder(control,index);
    markShortcut(control,item);
    if(favorites.includes(id))control.classList.add('tray-favorite');
    return control;
  }));

  const catalog=shortcutCatalog('focus');
  const byId=new Map(catalog.map(item=>[item.id,item]));
  const commands=shortcutOrder('focus',catalog).map(id=>byId.get(id));
  const dock=$('focusDock');
  for(const previous of dock.querySelectorAll('.icon'))previous.remove();
  function appendCommand(item,index){
    const angle=(index-2)*Math.PI/4;
    const control=iconButton(item.label,item.icon,()=>focusAction(item.run));
    setMotionOrder(control,index);
    control.style.setProperty('--x',(50+Math.cos(angle)*35)+'%');
    control.style.setProperty('--y',(50+Math.sin(angle)*35)+'%');
    if(item.elementId)control.id=item.elementId;
    markShortcut(control,item);dock.append(control);
  }
  commands.forEach((item,index)=>appendCommand(item,index<4?index:index+1));
  appendCommand({id:'action:restore',label:'Show drawing controls',icon:'eye',run:toggleFocus},4);
  updateHistory();
}
const wheelBrushes=Object.entries(brushes).filter(([,profile])=>!profile.extra);
for(const [i,[key,profile]] of wheelBrushes.entries()){
  const b=iconButton(profile.name,profile.icon,()=>chooseBrush(key));
  setMotionOrder(b,i);
  const angle=i/wheelBrushes.length*2*Math.PI-Math.PI/2;
  b.style.setProperty('--x',Math.cos(angle));
  b.style.setProperty('--y',Math.sin(angle));
  b.dataset.brush=key;$('wheel').append(b);
}
const colorNames=['Graphite black','Terracotta','Olive','Slate blue','Sepia','Ivory','Pastel rose','Periwinkle','Mint'];
function addSwatches(target,afterPick){
  for(const [i,hex] of palette.entries())addSwatch(target,hex,colorNames[i],afterPick);
}
function addSwatch(target,hex,label,afterPick){
  const b=button('',()=>{
    if(color!==hex){history();applyColor(hex);}
    if(target.id==='trayColors')revealInlineControl(b);
    afterPick?.();
  },null,'');
  const swatch=document.createElement('i');swatch.style.setProperty('--swatch',hex);
  b.append(swatch);b.dataset.color=hex;
  b.title=label;b.setAttribute('aria-label',label);
  selection(b,color===hex);target.append(b);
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
  dialog('Brush color',[colors,button('Color wheel',showColorPicker,'palette'),button('Saved palettes',showPalettes,'palette')]);
}
smartShapes=activePref('smartShapes')==='yes';
$('guideSettings').onclick=showGuideSettings;
$('precisionShapes').onclick=showShapeTools;
$('referenceOpen').onclick=()=>referenceSourceUrl?showReference(true):$('referenceFile').click();
$('trayColorPicker').onclick=showColorPicker;
$('referenceImageButton').onclick=()=>$('referenceFile').click();
$('referenceClose').onclick=()=>showReference(false);
$('referenceFile').onchange=event=>{loadReference(event.target.files[0]);event.target.value='';};
$('referenceZoomOut').onclick=()=>changeReferenceZoom(-1);
$('referenceZoomIn').onclick=()=>changeReferenceZoom(1);
enableReferenceWindowDrag();
enableColorPaletteWindowDrag();
enableReferenceGestures();
for(const control of all('[data-region-flip]'))bindSelectionTap(control,()=>flipRegion(control.dataset.regionFlip));
for(const control of all('[data-lasso-flip]'))bindSelectionTap(control,()=>flipLasso(control.dataset.lassoFlip));
addSwatches($('trayColors'));addCustomColor($('trayColors'));
all('[data-tool]').forEach(b=>b.addEventListener('click',()=>{
  chooseTool(b.dataset.tool);
  revealInlineControl(b);
}));
$('traySize').oninput=event=>setBrushSize(Number(event.target.value));
$('traySize').onchange=saveBrushSizes;
for(const [id,step] of [['traySizeDown',-1],['traySizeUp',1]]){
  bindSelectionTap($(id),()=>{setBrushSize(inkSize+step);saveBrushSizes();});
}
$('trayStabilizer').onclick=()=>tool==='lasso-fill'?showLassoFillStabilizer():showStrokeStabilizer();
$('opacity').oninput=()=>{opacity=Number($('opacity').value)/100;$('opacityValue').value=Math.round(opacity*100)+'%';updateSizeControls();};
$('brushToggle').onclick=()=>toggleWheel();
bindSelectionTap($('trayToggle'),()=>toggleTray());
$('closeTray').onclick=()=>{toggleTray(false);$('trayToggle').focus();};
$('trayGallery').onclick=gallery;
bindSelectionTap($('traySettingsToggle'),()=>toggleTraySettings());
$('theme').onclick=toggleTheme;
$('focus').onclick=toggleFocus;
enableFocusDrag($('focusDot'),()=>toggleFocusDock());
enableFocusDrag($('moveFocusDock'));
$('focusDot').onclick=event=>{
  if(event.detail!==0)return;
  toggleFocusDock();
  if(!$('focusDock').hidden)$('focusDock').querySelector('button').focus();
};
$('title').onclick=()=>askText('Rename canvas',project.title,name=>renameCanvas(project,name));
$('canvasOptions').onclick=()=>canvasOptions();
$('undo').onclick=()=>restoreHistory(undo,redo);
$('redo').onclick=()=>restoreHistory(redo,undo);
$('newLayer').onclick=()=>addLayer(makeLayer('Layer '+(project.layers.length+1)));
$('layerOptions').onclick=()=>layerMenu();
$('specialLayer').onclick=showSpecialLayers;
$('layerBackground').onclick=showLayerBackground;
$('layerSelection').onclick=clearLayerMask;
$('layerSolo').onclick=()=>{soloCanvas=null;refreshLayers();invalidate();};
$('export').onclick=()=>showExport();
$('closeDialog').onclick=closeDialog;
$('import').onclick=()=>$('imageFile').click();
$('trayPalettes').onclick=showPalettes;
bindSelectionTap($('applyTransform'),applyRegion);
bindSelectionTap($('cancelTransform'),clearRegion);
$('vectorCancel').onclick=()=>{clearVector();invalidate();};
$('vectorOpen').onclick=()=>finishVector(false);
$('vectorClosed').onclick=()=>finishVector(true);
bindSelectionTap($('cancelLasso'),clearRegion);
Object.assign($('lassoSize'),{min:LASSO_MIN_SIZE,max:LASSO_MAX_SIZE,value:100,oninput:setLassoSizeFromInput});
for(const control of all('[data-lasso-action]'))bindSelectionTap(control,()=>lassoAction(control.dataset.lassoAction));
setupAngleControls('regionRotation',()=>region?regionAngle(region.op):null,angle=>{
  const op=region.op;
  op.matrix=rotatedMatrix(op,angle-regionAngle(op));
  preview=op;
});
setupAngleControls('lassoRotation',()=>lassoSelection?.move?.angle??null,angle=>{
  lassoSelection.move.angle=angle;
});
$('imageFile').onchange=e=>{importImage(e.target.files[0]);e.target.value='';};
$('panelToggle').onclick=()=>setPanel(!$('studio').classList.contains('panels-open'));
$('closePanel').onclick=closeStudioPanel;
$('zoomOut').onclick=()=>stepZoom(1/1.25);
$('zoomIn').onclick=()=>stepZoom(1.25);
$('zoomReadout').onclick=()=>resetView(true);
function showCanvasZoom(){
  dialog('Canvas zoom',[
    button('Zoom out',()=>{closeDialog();stepZoom(1/1.25);},'minus'),
    button('Zoom in',()=>{closeDialog();stepZoom(1.25);},'plus'),
    button('Fit canvas',()=>{closeDialog();resetView(true);},'expand')
  ]);
}
$('compactZoom').onclick=showCanvasZoom;
$('guide').onchange=()=>{history();project.guide=$('guide').value;changed();};
$('surface').onchange=()=>{clearRegion();history();project.surface=$('surface').value;changed();refreshUI();};
$('snap').onclick=()=>{history();project.snap=!project.snap;setPressed($('snap'),project.snap);changed();};
$('symmetry').onclick=()=>{setPrecision('symmetry',project.precision.symmetry==='off'?'vertical':'off');};
$('measure').onclick=()=>{measure=!measure;if(measure)tool='line';setPressed($('measure'),measure);updateBrush();if(!measure)$('statusLine').textContent='';setPanel(false);};
$('mobileTools').onclick=showFocusTools;
document.addEventListener('keydown',event=>{
  if(document.body.classList.contains('portal'))return;
  if(event.key==='Escape'&&gesture?.type==='color-pick'){
    interruptColorPicking();event.preventDefault();return;
  }
  if(event.key==='Escape'&&!$('dialog').open&&dismissStudioControl()){
    event.preventDefault();return;
  }
  if(/^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)||$('dialog').open)return;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'){
    event.preventDefault();event.shiftKey?restoreHistory(redo,undo):restoreHistory(undo,redo);
  }else if(!event.ctrlKey&&!event.metaKey&&!event.altKey){
    const lead={b:'brush',e:'eraser',l:'line',h:'pan',g:'fill',i:'drop',v:'select'}[event.key.toLowerCase()];
    if(lead)chooseTool(lead);
  }
});
window.addEventListener('pagehide',()=>{saveCanvasView();if(saveTimer)saveNow();});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  interruptColorPicking();if(saveTimer)saveNow();
});
landscapeHeader.addEventListener('change',positionHeaderControls);
positionHeaderControls();
new ResizeObserver(onCanvasResize).observe(cv);
applyAppearance();
setHandedness(activePref('dockHand')??'right');
setFingerDrawing(activePref('fingerDrawing')!=='no');
applyCanvasRendering();
refreshUI();const studioReady=initialize();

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
const glyph = name => '<span class="ui-icon" aria-hidden="true">&#x'+icons[name]+';</span>';
const brushes = {
  graphite:{name:'Graphite',desc:'Grainy pencil',icon:'pencil',size:6},
  charcoal:{name:'Charcoal',desc:'Soft, textured shading',icon:'charcoal',size:17},
  ink:{name:'India Ink',desc:'Clean pressure taper',icon:'ink',size:8},
  watercolor:{name:'Watercolor',desc:'Translucent wash',icon:'wash',size:37},
  marker:{name:'Marker',desc:'Broad chisel tip',icon:'chisel',size:23},
  pastel:{name:'Soft Pastel',desc:'Soft color and chalk grain',icon:'pastel',size:30},
  fineliner:{name:'Fineliner',desc:'Even-width ink for clean details',icon:'fineliner',size:4,extra:true},
  ballpoint:{name:'Ballpoint',desc:'Fine, pressure-sensitive sketch lines',icon:'ballpoint',size:3,opacity:.8,extra:true},
  gel:{name:'Gel Pen',desc:'Opaque rounded lines for details and highlights',icon:'gel',size:7,extra:true},
  techpen:{name:'Technical Pen',desc:'Fixed-width ink with square ends',icon:'techpen',size:5,extra:true},
  calligraphy:{name:'Calligraphy Pen',desc:'Angled nib for lettering',icon:'calligraphy',size:18,extra:true},
  brushpen:{name:'Brush Pen',desc:'Flexible tip with a strong pressure taper',icon:'brushpen',size:14,extra:true},
  highlighter:{name:'Highlighter',desc:'Translucent bands for emphasis',icon:'highlighter',size:33,extra:true},
  flat:{name:'Flat Brush',desc:'Opaque angled strokes',icon:'flat',size:27,extra:true},
  spray:{name:'Spray',desc:'Scattered pigment for soft shading',icon:'spray',size:42,extra:true},
  hairline:{name:'Hairline Pen',desc:'Fine lines for tiny details',icon:'hairline',size:1,base:'fineliner',extra:true},
  dip:{name:'Dip Pen',desc:'Fine beginnings and wider pressure strokes',icon:'dip',size:10,base:'ink',extra:true},
  round:{name:'Round Pen',desc:'Rounded, even-width contour strokes',icon:'round',size:12,base:'gel',extra:true},
  block:{name:'Block Pen',desc:'Thicker square-finished lettering',icon:'block',size:14,base:'techpen',extra:true},
  script:{name:'Script Pen',desc:'Narrow angled strokes for small lettering',icon:'script',size:7,base:'calligraphy',extra:true},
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
const coverFor=item=>Object.hasOwn(coverColors,item.cover)?item.cover:
  item.layers.some(layer=>layer.sample==='botanical')?'ochre':'blue';
const artworkTypes=['stroke','line','rect','ellipse','text','image','transform','shape-fill','erase-mask',
  'raster-replace','vector','special','frame','frame-cut','shape'];
const artworkPaths=['stroke','line','rect','ellipse','text','shape-fill','vector','special','frame','frame-cut','shape'];
const texturedBrushes=['graphite','charcoal','watercolor','pastel','spray'];
const validBrushTip=tip=>typeof tip==='string'&&/^[01]{256}$/.test(tip)&&tip.includes('1');
const brushStamps=new Map();
const id = () => Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
const makeLayer = (name,extra={}) => ({id:id(),name,visible:true,opacity:1,blend:'source-over',ops:[],...extra});
function makeProject(sample=false) {
  const layers = [makeLayer('Drawing')];
  if (sample) layers.unshift(makeLayer('Botanical reference',{sample:'botanical'}));
  return {id:id(),title:sample?'Botanical Study':'Untitled sketch',layers,active:layers.at(-1).id,guide:'off',surface:'fixed',snap:false,precision:precisionOptions(),paper:{...PAPER,color:'theme'},revised:Date.now()};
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
const currentBrushKey=()=>tool==='eraser'?'eraser':brush;
const brushSizeLimit=key=>['spray','eraser'].includes(configBrush(key).base??key)?240:160;
const preferredBrushSize=key=>clamp(brushSizes[key]??configBrush(key).size,1,brushSizeLimit(key));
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
  const pixelsWide=Math.round(width*dpr),pixelsHigh=Math.round(height*dpr);
  if(cv.width!==pixelsWide||cv.height!==pixelsHigh){cv.width=pixelsWide;cv.height=pixelsHigh;}
  fit=Math.max(.025,Math.min((width-(width<550?32:110))/canvasPaper().width,(height-(height<500?60:139))/canvasPaper().height));
  const anchor=toScreen(center);panX+=width/2-anchor.x;panY+=height/2-anchor.y;
  positionFocusDock();
  updateViewIndicator();invalidate();
}
function showToast(str){
  $('toast').textContent=str; $('toast').hidden=false;
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').hidden=true,2900);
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
function changed(){
  numberArtworkEdits(project);
  project.revised=Date.now();
  if(!draftProject){
    if(database)setSaveStatus('Saving…');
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
  const precision=precisionOptions(item.precision??{symmetry:item.symmetry?'vertical':'off'});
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
  if(!Object.hasOwn(brushes,brush)&&!Object.hasOwn(customBrushes,brush))brush='graphite';
  inkSize=preferredBrushSize(currentBrushKey());
  refreshShortcutLayouts();
  updateBrush();
}
function getBitmap(src) {
  if(!imageCache.has(src)){
    const bitmap=new Image();
    bitmap.onload=()=>{if(imageCache.get(src)===bitmap){imageRevision++;invalidate();}};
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
  for(let i=texture?.first??0;i<points.length;i++){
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

function strokeShape(g,op,points,texture) {
  if (!points.length) return;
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
  }else{
    const kind=op.brush;
    if(kind==='eraser')g.globalCompositeOperation='destination-out';
    const widthAt=p=>op.size*(p.taper??1)*(kind==='fineliner'||kind==='gel'||kind==='techpen'&&p.taper!==undefined?1:
      kind==='ballpoint'?.65+.35*p.p:kind==='brushpen'?.14+1.4*p.p*p.p:
      kind==='marker'||kind==='highlighter'?.9:.32+1.03*p.p);
    const segmentWidth=(a,b,t)=>a.taper===undefined&&b.taper===undefined?
      widthAt(b):(1-t)*widthAt(a)+t*widthAt(b);
    if(op.tip||op.rough>0&&kind!=='eraser'){
      stampBrush(g,op,points,segmentWidth,texture);
    }else if(texturedBrushes.includes(kind)){
      const random=texture?.random??randomSource(op.seed);
      const wool=kind==='watercolor';
      const charcoal=kind==='charcoal', pastel=kind==='pastel',spray=kind==='spray';
      g.globalAlpha=op.opacity*(wool?.075:pastel?.28:charcoal?.18:spray?.14:.38);
      for(let i=texture?.first??0;i<points.length;i++){
        const a=points[Math.max(0,i-1)],b=points[i],distance=Math.hypot(b.x-a.x,b.y-a.y);
        const steps=Math.max(1,Math.ceil(distance/Math.max(1,op.size*(wool?.23:.22))));
        for(let step=1;step<=steps;step++){
          const t=step/steps, x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,r=segmentWidth(a,b,t)/2;
          if(wool){
            const spread=r*(.8+random()*.32);
            g.beginPath();g.ellipse(x+(random()-.5)*r*.45,y+(random()-.5)*r*.45,spread,spread*.84,random(),0,Math.PI*2);g.fill();
          }else{
            const grains=pastel?18:charcoal?13:spray?11:7;
            for(let j=0;j<grains;j++){
              const angle=random()*Math.PI*2, scatter=r*Math.sqrt(random())*(spray?1.35:1);
              const size=(.45+random())*(pastel?2.5:charcoal?1.45:spray?1.3:.95)*
                ((a.taper??1)*(1-t)+(b.taper??1)*t);
              g.fillRect(x+Math.cos(angle)*scatter,y+Math.sin(angle)*scatter,size,size);
            }
          }
        }
      }
    }else if(['marker','flat','highlighter','calligraphy'].includes(kind)){
      g.globalAlpha=1;
      g.beginPath();
      points.forEach((p,i)=>{
        const a=points[Math.max(0,i-1)],w=widthAt(p)*.47,aw=a.taper===undefined?w:widthAt(a)*.47;
        const slant=kind==='calligraphy'?.87:.47,h=w*slant,ah=aw*slant;
        const edge=op.size*(kind==='calligraphy'?.15:.47),tip=p.taper??1,tail=a.taper??1;
        g.moveTo(a.x-aw,a.y+ah);g.lineTo(a.x+aw,a.y-ah);
        g.lineTo(p.x+w,p.y-h);g.lineTo(p.x+w+tip,p.y-h+edge*tip);
        g.lineTo(p.x-w+tip,p.y+h+edge*tip);g.lineTo(a.x-aw+tail,a.y+ah+edge*tail);g.closePath();
      });
      g.globalAlpha=op.opacity*(kind==='marker'?.61:kind==='highlighter'?.30:1);g.fill();
    }else if(kind==='techpen'&&start.taper===undefined){
      g.lineCap='square';
      if(points.length===1)g.fillRect(start.x-op.size/2,start.y-op.size/2,op.size,op.size);
      else{
        g.beginPath();g.moveTo(start.x,start.y);
        for(const point of points.slice(1))g.lineTo(point.x,point.y);
        g.stroke();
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
function drawOp(g,op,texture){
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
    }
    return;
  }
  if(op.type==='transform'){
    const pixels=op.bitmap??getBitmap(op.src);
    if(!op.bitmap&&(!pixels.complete||!pixels.naturalWidth))return;
    g.save();g.clearRect(op.x,op.y,op.w,op.h);
    g.transform(...op.matrix);g.drawImage(pixels,0,0,op.w,op.h);g.restore();
    return;
  }
  const drawPath=sample=>op.type==='special'?drawSpecialPen(g,op):strokeShape(g,op,op.points,sample);
  drawPath(texture?.normal);
  if(op.mirror&&op.type!=='text'&&op.type!=='special')
    strokeShape(g,op,op.points.map(p=>({...p,x:(op.mirrorWidth??PAPER.width)-p.x})),texture?.mirror);
  op.copies?.forEach((matrix,i)=>{
    g.save();g.transform(...matrix);drawPath(texture?.copies[i]);g.restore();
  });
}
function renderLayer(g, layer, pending){
  if(layer.sample)g.drawImage(layer.sample==='botanical'?botanicalCanvas:sampleCanvas,0,0);
  for(const op of layer.ops)drawOp(g,op);
  if(pending)drawOp(g,pending);
}
function invalidate(){
  if(drawPending)return;
  drawPending=true;
  requestAnimationFrame(()=>{
    drawPending=false;
    if(!document.body.classList.contains('portal'))paint();
  });
}
function makeBuffer(w=PAPER.width,h=PAPER.height){
  const buffer=document.createElement('canvas');buffer.width=w;buffer.height=h;
  return buffer;
}
const lowerStack=makeBuffer(), upperStack=makeBuffer(), paperDraft=makeBuffer();
const screenDraft=makeBuffer(1,1), overflowBuffer=makeBuffer(1,1);
const liveTipBuffer=makeBuffer(1,1);
function sameSignature(a,b){
  return a?.length===b.length&&b.every((value,i)=>value===a[i]);
}
function layerBuffer(layer,raster,signature,configure,w,h){
  const limit=clamp(Math.floor(8400000/(w*h)),1,9);
  while(raster.size>limit)raster.delete(raster.keys().next().value);
  let buffer=raster.get(layer.id);
  if(!buffer){
    buffer=raster.size<limit?makeBuffer(w,h):overflowBuffer;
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
  const live=pending===preview&&gesture?.realtime;
  const fade=live&&gesture.stabilizer.fade&&(gesture.stabilizer.startFade||gesture.stabilizer.endFade);
  const tail=live?realtimeStrokeTail(pending.points,live.raw,live.viewScale):[];
  const textured=!fade&&pending.type==='stroke'&&(pending.tip||pending.rough>0||texturedBrushes.includes(pending.brush));
  const display=fade||tail.length?{...pending,points:pending.points.concat(tail)}:pending;
  if(fade)display.points=fadeFinishedStroke(display.points,gesture.stabilizer);
  if(!textured||draft.pending!==pending||draft.base!==buffer||draft.baseSignature!==buffer.signature||draft.baseOps!==buffer.ops){
    resetContext(g,w,h);g.drawImage(buffer,0,0);
    draft.pending=textured?pending:null;
    draft.base=buffer;draft.baseSignature=buffer.signature;draft.baseOps=buffer.ops;
    draft.texture=textured?{
      normal:{first:0,random:randomSource(pending.seed)},mirror:{first:0,random:randomSource(pending.seed)},
      copies:(pending.copies??[]).map(()=>({first:0,random:randomSource(pending.seed)}))
    }:null;
  }
  configure(g);drawOp(g,textured?pending:display,draft.texture);
  if(textured)for(const sample of [draft.texture.normal,draft.texture.mirror,...draft.texture.copies])
    sample.first=pending.points.length;
  if(textured&&tail.length){
    // Keep the moving tip out of the cached stroke and continue the same texture sequence.
    if(liveTipBuffer.width!==w||liveTipBuffer.height!==h){liveTipBuffer.width=w;liveTipBuffer.height=h;}
    const tip=liveTipBuffer.getContext('2d');
    resetContext(tip,w,h);tip.drawImage(draft,0,0);configure(tip);
    const clone=sample=>({first:sample.first,random:sample.random.clone()});
    const {normal,mirror,copies}=draft.texture;
    drawOp(tip,display,{normal:clone(normal),mirror:clone(mirror),copies:copies.map(clone)});
    return liveTipBuffer;
  }
  return draft;
}
function stackImage(stack,layers,raster){
  const {width,height,configure}=raster;
  const paper=canvasPaper();
  if(stack.width!==width||stack.height!==height){stack.width=width;stack.height=height;stack.signature=null;}
  const signature=[imageRevision,paper.width,paper.height,...layers.flatMap(layer=>[layer.id,layer.ops,layer.opacity,layer.sample])];
  if(sameSignature(stack.signature,signature))return stack;
  const g=stack.getContext('2d');resetContext(g,width,height);
  for(const layer of layers){
    g.globalAlpha=layer.opacity;
    g.drawImage(layerBuffer(layer,paperLayers,[imageRevision,layer.sample,paper.width,paper.height],configure,width,height),0,0);
  }
  g.globalAlpha=1;stack.signature=signature;
  return stack;
}
function drawPaperLayers(g,includePreview=true){
  const paper=canvasPaper(),scale=Math.min(1,Math.sqrt(2300000/(paper.width*paper.height)));
  const w=Math.ceil(paper.width*scale),h=Math.ceil(paper.height*scale);
  const configure=target=>target.setTransform(w/paper.width,0,0,h/paper.height,0,0);
  const raster={width:w,height:h,configure};
  const draw=bitmap=>g.drawImage(bitmap,0,0,paper.width,paper.height);
  const layers=project.layers.filter(layer=>layer.visible);
  const live=new Set(layers.map(layer=>layer.id));
  for(const key of activePaperLayer.keys())if(key!==project.active||!live.has(key))activePaperLayer.delete(key);
  for(const key of paperLayers.keys())if(!live.has(key))paperLayers.delete(key);
  if(layers.every(layer=>layer.blend==='source-over')){
    const index=layers.findIndex(layer=>layer.id===project.active);
    if(index<0){draw(stackImage(lowerStack,layers,raster));return;}
    const layer=layers[index];
    draw(stackImage(lowerStack,layers.slice(0,index),raster));
    g.globalAlpha=layer.opacity;
    draw(layerImage(layer,activePaperLayer,[imageRevision,layer.sample,paper.width,paper.height],configure,w,h,
      paperDraft,includePreview&&preview?.layerId===layer.id?preview:null));
    g.globalAlpha=1;
    draw(stackImage(upperStack,layers.slice(index+1),raster));
    return;
  }
  for(const layer of layers){
    g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;
    const cache=layer.id===project.active?activePaperLayer:paperLayers;
    draw(layerImage(layer,cache,[imageRevision,layer.sample,paper.width,paper.height],configure,w,h,
      paperDraft,includePreview&&preview?.layerId===layer.id?preview:null));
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
    ctx.shadowColor='#00000055'; ctx.shadowOffsetY=5*pos.scale*dpr;ctx.shadowBlur=18*pos.scale*dpr;
    ctx.fillRect(0,0,canvasPaper().width,canvasPaper().height);ctx.shadowColor='transparent';
    ctx.beginPath();ctx.rect(0,0,canvasPaper().width,canvasPaper().height);ctx.clip();
  }else{
    ctx.fillRect(rect[0],rect[1],rect[2]-rect[0],rect[3]-rect[1]);
  }
  drawPrecisionGuides(ctx,rect);
  const pixelated=project.precision.pixels&&pos.scale*dpr>1;
  ctx.imageSmoothingEnabled=!pixelated;
  if(fixed&&!pixelated&&(gesture?.type==='pinch'||gesture?.type==='pan'||canvasPaper().width*canvasPaper().height<=2300000&&zoom<=2)){
    drawPaperLayers(ctx);
  }else{
    ctx.setTransform(1,0,0,1,0,0);
    const live=new Set(project.layers.filter(layer=>layer.visible).map(layer=>layer.id));
    for(const key of views.keys())if(!live.has(key))views.delete(key);
    const pixelBounds=viewport.reduce((bounds,p)=>[
      Math.min(bounds[0],Math.floor(p.x)),Math.min(bounds[1],Math.floor(p.y)),
      Math.max(bounds[2],Math.ceil(p.x)),Math.max(bounds[3],Math.ceil(p.y))
    ],[Infinity,Infinity,-Infinity,-Infinity]);
    const [left,top,right,bottom]=pixelBounds;
    const paperPixels=pixelated&&(right-left)*(bottom-top)<=2300000;
    const rasterWidth=paperPixels?right-left:cv.width,rasterHeight=paperPixels?bottom-top:cv.height;
    const configure=paperPixels?g=>g.setTransform(1,0,0,1,-left,-top):g=>transform(g,dpr,pos);
    const viewSignature=paperPixels?pixelBounds:[cv.width,cv.height,pos.scale,pos.x,pos.y,pos.angle];
    if(paperPixels)transform(ctx,dpr,pos);
    for(const layer of project.layers){
      if(!layer.visible)continue;
      const signature=[paperPixels,...viewSignature,layer.sample,imageRevision,canvasPaper().width,canvasPaper().height];
      ctx.globalAlpha=layer.opacity;ctx.globalCompositeOperation=layer.blend;
      ctx.drawImage(layerImage(layer,views,signature,configure,rasterWidth,rasterHeight,screenDraft,
        preview?.layerId===layer.id?preview:null),paperPixels?left:0,paperPixels?top:0);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  if(gesture?.measureEnd)paintMeasure(gesture.start,gesture.measureEnd);
  ctx.restore();
  paintRegion(ctx);
  paintVector(ctx);
  refreshReference();
}
function paintMeasure(a,b){
  const start=toScreen(a),end=toScreen(b);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.setLineDash([5,5]);
  segment(ctx,start.x,start.y,end.x,end.y,'#555555',1.6);
  ctx.setLineDash([]);
  const value=Math.round(Math.hypot(b.x-a.x,b.y-a.y))+' px · '+Math.round(Math.atan2(a.y-b.y,b.x-a.x)*180/Math.PI)+'°';
  ctx.font='600 12px sans-serif'; const w=ctx.measureText(value).width+15;
  ctx.fillStyle='#222222';ctx.fillRect(end.x+7,end.y-29,w,22);ctx.fillStyle='#fff';ctx.fillText(value,end.x+14,end.y-14);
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
function newOp(type,p){
  const profile=configBrush(brush);
  const op={type,brush:tool==='eraser'?'eraser':(profile.base??brush),color,size:inkSize,opacity,seed:Math.floor(Math.random()*1000000000),points:[p],layerId:selectedLayer().id};
  if(['stroke','line','rect','ellipse','shape','special'].includes(type))
    op.copies=strokeCopies(project.precision,drawingCenter());
  if(type==='shape')op.shape=activeShape;
  if(type==='stroke'&&tool!=='eraser'){
    if(validBrushTip(profile.tip))op.tip=profile.tip;
    if(profile.rough>0)op.rough=clamp(profile.rough,0,100);
  }
  return op;
}
function cancelGesture(){
  gesture=null;preview=null;touchPoints.clear();touchOrigins.clear();clearRegion();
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
      if(lassoSelection||region){if(gesture)restoreSelectionDrag();}
      else clearRegion();
      if(!['lasso-move','transform'].includes(preview?.type))preview=null;
      gesture={type:'pinch',pinch:pinchInfo(),canTap,fingers:2,started:first.time};
      invalidate();return;
    }
  }
  if(gesture)return;
  const navigating=tool==='pan'||event.button===1||event.pointerType==='touch'&&!fingerDrawing;
  if(project.surface==='fixed'&&!navigating&&tool!=='lasso'&&!(tool==='wand'&&lassoSelection?.move)&&!(tool==='select'&&region)
    &&(point.x<0||point.y<0||point.x>canvasPaper().width||point.y>canvasPaper().height))return;
  if(!$('wheel').hidden)toggleWheel(false);
  cv.setPointerCapture(event.pointerId);
  const begin={id:event.pointerId,pointerType:event.pointerType,start:snapAt(point),rawStart:point,local};
  if(navigating)gesture={...begin,type:'pan',last:local};
  else if(tool==='drop')gesture={...begin,type:'drop',start:point};
  else if(!selectedLayer().visible){showToast('Show this layer before drawing.');}
  else if(tool==='fill')gesture={...begin,type:'fill',start:point};
  else if(tool==='select')gesture={...begin,...beginRegion(point,local)};
  else if(tool==='lasso'||tool==='wand'){
    if(lassoSelection?.busy)return;
    if(lassoSelection?.move&&lassoCurrent(lassoSelection)){
      gesture={...begin,...beginLassoPlacement(point,local)};
    }else if(tool==='wand'){
      gesture={...begin,type:'wand',start:point};
    }else{
      clearRegion();gesture={...begin,type:'lasso',points:[point]};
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
    const type=tool==='brush'||tool==='eraser'?'stroke':tool;
    preview=type==='frame'?newFrame(begin.start):newOp(type,['stroke','special'].includes(type)?freehandPoint(point):begin.start);
    if(type==='special')preview.style=specialPen;
    if(preview.type==='frame-cut')frameGuide(point,begin.start);
    if(event.button===5){preview.brush='eraser';delete preview.tip;delete preview.rough;}
    gesture={...begin,type:'draw'};
    if(preview.type==='stroke'){
      const settings=strokeSettingsFor(preview.brush==='eraser'?'eraser':currentBrushKey());
      gesture.stabilizer=settings;
      gesture.strokeViewScale=position().scale;
      if(settings.strength&&settings.method==='realtime'&&!settings.legacy&&project.precision.ruler==='off')
        gesture.realtime=beginRealtimeStroke(preview.points[0],event.timeStamp,settings.strength,gesture.strokeViewScale);
    }
    invalidate();
  }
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
      closeDialog();if(item!==project||layer!==selectedLayer())return;
      history();layer.ops=[...layer.ops,{...newOp('text',point),text,fontSize:clamp(Number(size.value)||18,12,240),
        fontFamily:font.value,fontWeight:bold.checked?'bold':'normal'}];changed();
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
  const raw=toPaper(localPoint(event,rect));
  let point=preview.type==='effect-guide'?raw:freehandPoint(raw,gesture.rawStart);
  const settings=gesture.stabilizer;
  if(gesture.realtime){
    point=sampleRealtimeStroke(gesture.realtime,point,event.timeStamp);
    if(gesture.realtime.corner)preview.points.push(gesture.realtime.corner);
  }
  else if(settings?.strength&&settings.method==='realtime'&&project.precision.ruler==='off')
    point=stabilizedPoint(preview.points.at(-1),point,settings,gesture.strokeViewScale);
  const last=preview.points.at(-1);
  const threshold=gesture.realtime ? .24/gesture.strokeViewScale : .3;
  if(Math.hypot(point.x-last.x,point.y-last.y)>threshold)preview.points.push(point);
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
  const rect=cv.getBoundingClientRect();
  const sample=localPoint(event,rect), point=toPaper(sample);
  if(gesture.type==='pan'){
    panX+=sample.x-gesture.last.x;panY+=sample.y-gesture.last.y;gesture.last=sample;
  }else if(gesture.type==='measure'){
    gesture.measureEnd=snapAt(point,gesture.start);
  }else if(gesture.type==='select'||gesture.type==='transform'){
    dragRegion(point);
  }else if(gesture.type==='lasso'){
    const previous=gesture.points.at(-1);
    if(Math.hypot(point.x-previous.x,point.y-previous.y)*position().scale>=2)gesture.points.push(point);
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
  if(gesture.type==='lasso'){
    const points=gesture.points;gesture=null;invalidate();
    if(!canceled)selectLasso([...points,toPaper(localPoint(event))]);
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
  if(['select','transform','drop','fill','wand'].includes(gesture.type)){
    const endpoint=localPoint(event);
    if(gesture.type==='select'&&!canceled)makeRegion(gesture.start,toPaper(endpoint));
    if(gesture.type==='transform'&&region){
      if(canceled)restoreSelectionDrag();
      else dragRegion(toPaper(endpoint));
    }
    if(!canceled&&Math.hypot(endpoint.x-gesture.local.x,endpoint.y-gesture.local.y)<=TOUCH_TAP_SLOP){
      if(gesture.type==='drop')pickArtworkColor(gesture.start);
      if(gesture.type==='fill')fillAt(gesture.start);
      if(gesture.type==='wand')selectWand(gesture.start);
    }
    gesture=null;invalidate();return;
  }
  if(gesture.type==='annotation'&&!canceled&&!contact?.moved)annotate(gesture.start);
  if(preview&&!canceled){
    const layer=project.layers.find(l=>l.id===preview.layerId);
    if(layer){
      const endpoint=toPaper(localPoint(event));
      if(preview.type==='stroke'||preview.type==='special'){
        const last=preview.points.at(-1);
        const end=freehandPoint(endpoint,gesture.rawStart);
        if(gesture.realtime){
          const {raw,viewScale}=gesture.realtime;
          // Ignore small pointer-up coordinate noise and keep the point shown under the pen.
          const finalTip=Math.hypot(end.x-raw.x,end.y-raw.y)*viewScale>.5?end:raw;
          preview.points.push(...realtimeStrokeTail(preview.points,finalTip,viewScale));
        }
        else if(Math.hypot(end.x-last.x,end.y-last.y)>.3)preview.points.push({...end,p:last.p});
        const settings=gesture.stabilizer;
        if(settings?.strength&&settings.method==='after'&&project.precision.ruler==='off')
          preview.points=stabilizeFinishedStroke(preview.points,settings,gesture.strokeViewScale);
        if(preview.type==='stroke'&&smartShapes&&project.precision.ruler==='off')preview=recognizeShape(preview);
        if(preview.type==='stroke'&&settings?.fade)preview.points=fadeFinishedStroke(preview.points,settings);
      }else if(preview.type==='frame-cut')frameGuide(endpoint,gesture.start);
      else preview.points[1]=snapAt(endpoint,(preview.type==='line'||preview.type==='shape'&&preview.shape==='line')?gesture.start:undefined);
      if((preview.type==='frame'||preview.type==='frame-cut')&&
        Math.hypot(endpoint.x-gesture.start.x,endpoint.y-gesture.start.y)*position().scale<6){
        gesture=null;preview=null;invalidate();return;
      }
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
function refreshLayers(){
  $('layers').replaceChildren();
  for(const layer of [...project.layers].reverse()){
    const row=document.createElement('div');row.className='layer-row'+(layer.id===selectedLayer().id?' active':'');
    const main=button('',()=>{clearRegion();project.active=layer.id;changed();refreshLayers();},null,'layer-main');
    main.setAttribute('aria-pressed',String(layer.id===selectedLayer().id));
    const thumb=document.createElement('span');thumb.className='layer-thumb';thumb.innerHTML=glyph(layer.sample||layer.ops.some(o=>o.type==='image')?'image':'layers');
    const label=document.createElement('span');label.className='layer-name';label.textContent=layer.name;
    main.append(thumb,label);main.title=layer.name;
    const visible=iconButton((layer.visible?'Hide ':'Show ')+layer.name,layer.visible?'eye':'hidden',()=>{
      clearRegion();history();layer.visible=!layer.visible;changed();refreshLayers();
    });
    row.append(main,visible);$('layers').append(row);
  }
}
function addLayer(layer) {
  clearRegion();history();project.layers.push(layer);project.active=layer.id;refreshLayers();changed();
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
  clearRegion();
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
  const real=currentBrushKey(),profile=configBrush(real);
  const brushButton=document.querySelector('.dock [data-tool="brush"]');
  brushButton.innerHTML=glyph(configBrush(brush).icon);
  $('currentBrush').textContent=profile.name;
  $('trayToggle').setAttribute('aria-label','Brush tray · '+profile.name);
  $('brushDot').style.background=tool==='eraser'?'#909090':color;
  $('focusColor').style.background=$('brushDot').style.background;
  $('focusBrush').textContent=profile.name;
  updateSizeControls();
  $('opacity').value=Math.round(opacity*100);$('opacityValue').value=Math.round(opacity*100)+'%';
  for(const b of all('[data-color]'))selection(b,b.dataset.color===color);
  for(const b of all('[data-tool]'))selection(b,b.dataset.tool===tool);
  for(const b of all('[data-shortcut-tool]'))selection(b,b.dataset.shortcutTool===tool);
  selection($('mobileTools'),['drop','select','lasso','wand','special','smudge','blur','vector','frame','shape'].includes(tool));
  for(const b of all('[data-brush]'))selection(b,b.dataset.brush===real);
  for(const input of all(':is(.palette,.tray-colors) input[type=color]'))input.value=color;
  if(document.querySelector('.wheel-center'))document.querySelector('.wheel-center').textContent=profile.name;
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
  drawOp(g,{type:'stroke',brush:kind,color:value,size:Math.min(size,28),opacity:alpha,points:samplePoints,seed:8417,
    tip:validBrushTip(profile.tip)?profile.tip:undefined,rough:profile.rough});
}
function updateSizeControls(){
  const key=currentBrushKey(),max=brushSizeLimit(key);
  $('traySize').max=max;
  $('traySize').value=inkSize;
  $('traySizeValue').value=inkSize+' px';
  $('traySizeDown').disabled=inkSize<=1;
  $('traySizeUp').disabled=inkSize>=max;
  if(!$('brushTray').hidden)paintBrushSample($('trayStroke'),key,Math.sqrt(inkSize)*1.74,opacity,color);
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
  clearRegion();
  studioSound.play('select');
  const p=configBrush(key);
  if(key!=='eraser')brush=key;
  tool=key==='eraser'?'eraser':'brush';inkSize=preferredBrushSize(key);
  opacity=p.opacity??1;measure=false;
  updateBrush();setPressed($('measure'),false);toggleWheel(false);closeDialog();
}
function chooseTool(next){
  clearRegion();
  if(tool==='eraser'&&next!=='eraser')inkSize=preferredBrushSize(brush);
  if(next==='eraser'&&tool!=='eraser')inkSize=preferredBrushSize('eraser');
  tool=next;measure=false;setPressed($('measure'),false);updateBrush();closeDialog();
  if(next==='select')showToast('Drag around the artwork on the active layer.');
  if(next==='drop')showToast('Tap the artwork to sample a color.');
  if(next==='fill')showToast('Tap an area to fill it with the current color.');
  if(next==='lasso')showToast('Draw around artwork to copy, move, resize, rotate, or fill.');
  if(next==='wand')showToast('Tap a connected color on the active layer to select it.');
  if(next==='shape')showToast('Drag on the canvas to draw a '+shapeNames[activeShape].toLowerCase()+'.');
  if(next==='vector')showToast('Tap to add nodes. Tap a saved node to edit its path.');
  if(next==='frame')showToast('Drag to draw a frame. Drag inside a frame to divide it.');
  if(next==='smudge'||next==='blur')showToast('Drag over artwork on the active layer. Brush size controls the area.');
  if(next==='fill')showToast('Tap an area to fill it with the current color.');
}
function toggleWheel(open=$('wheel').hidden){
  if(open)toggleTray(false);
  setPopupVisibility('wheel',open);
  $('brushToggle').setAttribute('aria-expanded',String(open));
}
function toggleTray(open=$('brushTray').hidden){
  if(open){toggleWheel(false);setPanel(false);}
  setPopupVisibility('brushTray',open);
  $('trayToggle').setAttribute('aria-expanded',String(open));
  if(open){$('trayBrushes').scrollLeft=0;updateSizeControls();}
}
function setPanel(open){
  if(open){toggleTray(false);toggleWheel(false);}
  $('inspector').inert=!open;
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
  cancelGesture();showReference(false);views.clear();paperLayers.clear();activePaperLayer.clear();imageCache.clear();imageRevision++;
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
function canvasOptions(item=project,onRefresh=()=>{}){
  const inGallery=document.body.classList.contains('portal');
  dialog(item.title,[
    button('Rename canvas',()=>askText('Rename canvas',item.title,async name=>{
      try{await renameCanvas(item,name);onRefresh();}catch{showToast('Could not rename the canvas.');}
    })),
    button('Customize canvas',()=>canvasForm(item,false,async patch=>{await customizeCanvas(item,patch);onRefresh();}),'sliders'),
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
  dialog('Brush gallery',[search,list,...actions]);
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
const thumbnailBuffer=makeBuffer(1,1),thumbnailCache=new Map();
async function drawThumbnail(canvas,item){
  const key=item.id+':'+item.revised, cached=thumbnailCache.get(key);
  if(cached&&canvas.isConnected){
    canvas.width=cached.width;canvas.height=cached.height;canvas.getContext('2d').drawImage(cached,0,0);
    return;
  }
  await loadArtworkImages(item.layers.filter(layer=>layer.visible));
  if(!canvas.isConnected)return;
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
  const {title,layers,active,guide,surface,snap,precision,paper,inkColor}=normalizeCanvas(item);
  const editableLayers=layers.map(layer=>({...layer,ops:layer.ops.filter(op=>artworkTypes.includes(op.type))}));
  const canvas={title,layers:editableLayers,active,guide,surface,snap,precision,paper,inkColor,cover:coverFor(item)};
  const ops=editableLayers.flatMap(layer=>layer.ops);
  const customGuides=!['off','dots','grid'].includes(guide)||Object.keys(precisionDefaults).some(key=>precision[key]!==precisionDefaults[key]);
  const version=customGuides||ops.some(op=>op.type==='shape'||op.copies?.length)?6:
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
  requireValid(data?.format==='BlankCanvas'&&[1,2,3,4,5,6].includes(data.version)&&data.canvas);
  const {title,layers,active,guide,surface,snap,symmetry,precision,paper,inkColor,cover}=data.canvas;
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
        (point.taper===undefined||between(point.taper,0,1)));
      if(op.type==='text')requireValid(typeof op.text==='string');
      if(op.type==='shape')requireValid(data.version>=6&&Object.hasOwn(shapeNames,op.shape)&&op.points.length===2);
      const copies=data.version>=6?op.copies:undefined;
      requireValid(copies===undefined||Array.isArray(copies)&&copies.length<=23&&copies.every(matrix=>
        Array.isArray(matrix)&&matrix.length===6&&matrix.every((n,i)=>i<4?between(n,-1,1):between(n,-16000,16000))));
      requireValid((op.tip===undefined||validBrushTip(op.tip))&&(op.rough===undefined||between(op.rough,0,100)));
      return {type:op.type,brush:Object.hasOwn(brushes,op.brush)?op.brush:'graphite',size:op.size,
        opacity:op.opacity,color:op.color,points:op.points,seed:Number.isFinite(op.seed)?op.seed:1,text:op.text,
        mirror:Boolean(op.mirror),mirrorWidth:between(op.mirrorWidth,256,4096)?op.mirrorWidth:paper.width,
        tip:op.tip,rough:op.rough,copies,shape:op.type==='shape'?op.shape:undefined,seq,closed:op.type==='vector'&&op.closed===true,
        style:Object.hasOwn(specialPens,op.style)?op.style:undefined,
        fontSize:between(op.fontSize,12,240)?op.fontSize:undefined,
        fontFamily:['sans-serif','serif','monospace'].includes(op.fontFamily)?op.fontFamily:undefined,
        fontWeight:op.fontWeight==='bold'?'bold':undefined};
    });
    return makeLayer(layer.name,{ops,visible:layer.visible!==false,opacity:layer.opacity,blend:layer.blend,
      sample:layer.sample==='botanical'?'botanical':layer.sample===true});
  });
  const selected=Math.max(0,layers.findIndex(layer=>layer.id===active));
  return normalizeCanvas({
    id:id(),title:title.trim(),layers:checked,active:checked[selected].id,guide,
    surface:surface==='infinite'?'infinite':'fixed',snap:Boolean(snap),symmetry:Boolean(symmetry),precision:data.version>=6?precision:undefined,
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
async function exportImage(transparent=false,mime='image/png',original=project){
  try{
    const item=exportSnapshot(original),out=await renderExport(item,transparent);
    const suffix=mime==='image/jpeg'?'.jpg':'.png';
    const filename=fileStem(item.title)+suffix;
    saveStudioFile(await blobFromCanvas(out,mime),filename,'Image exported.');
  }catch{showToast('Could not create the image.');}
}

function setTheme(dark){
  document.documentElement.classList.toggle('dark',dark);
  document.querySelector('meta[name="theme-color"]').content=dark?'#101010':'#ffffff';
  $('theme').innerHTML=glyph(dark?'sun':'moon');setPressed($('theme'),dark);invalidate();
  if(window.AndroidStudio)window.AndroidStudio.setDark(dark);
}
function toggleTheme(){
  const dark=!document.documentElement.classList.contains('dark');
  activePref('dark',dark?'yes':'no');setTheme(dark);
}
function setHandedness(hand){
  document.body.classList.toggle('left-handed',hand==='left');
  activePref('dockHand',hand);
}
function setFingerDrawing(enabled){
  fingerDrawing=enabled;activePref('fingerDrawing',enabled?'yes':'no');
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
  toggleFocusDock(false);toggleTray(false);toggleWheel(false);setPanel(false);
  setPopupVisibility('focusControls',focused);
  if(focused)positionFocusDock();
  if(window.AndroidStudio)window.AndroidStudio.setFocus(focused);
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
  const groups=[
    ['Draw',['brush','eraser','special','smudge','blur','fill','drop','text']],
    ['Select and construct',['select','wand','lasso','vector','frame','line','rect','ellipse','shapes']],
    ['Workspace',['pan','filters','guides','reference','canvas','fit','books']]
  ];
  const commands=new Map([
    ...drawingShortcuts.map(([label,key,icon])=>[key,[label,icon,()=>openDrawingTool(key)]]),
    ...toolActions.map(([label,key,icon,run])=>[key,[label,icon,run]]),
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
  let trigger;
  if(!$('focusDock').hidden){toggleFocusDock(false);trigger=$('focusDot');}
  else if(!$('brushTray').hidden){toggleTray(false);trigger=$('trayToggle');}
  else if(!$('wheel').hidden){toggleWheel(false);trigger=$('brushToggle');}
  else if($('studio').classList.contains('panels-open')){closeStudioPanel();return true;}
  else if(region||lassoSelection||vectorDraft){clearRegion();return true;}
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
    const control=button(item.label,()=>{
      item.run();if(item.tool)toggleTray(false);
    },item.icon,'tray-brush');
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
  const angle=(i/wheelBrushes.length)*2*Math.PI-Math.PI/2;
  const b=iconButton(profile.name,profile.icon,()=>chooseBrush(key));
  setMotionOrder(b,i);
  b.style.setProperty('--x',Math.round(Math.cos(angle)*75)+'px');
  b.style.setProperty('--y',Math.round(Math.sin(angle)*75)+'px');
  b.dataset.brush=key;$('wheel').append(b);
}
const wheelLabel=document.createElement('span');wheelLabel.className='wheel-center';$('wheel').append(wheelLabel);
const colorNames=['Graphite black','Terracotta','Olive','Slate blue','Sepia','Ivory','Pastel rose','Periwinkle','Mint'];
function addSwatches(target,afterPick){
  for(const [i,hex] of palette.entries())addSwatch(target,hex,colorNames[i],afterPick);
}
function addSwatch(target,hex,label,afterPick){
  const b=button('',()=>{
    if(color!==hex){history();applyColor(hex);}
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
$('trayColorPicker').onclick=showColorPicker;
$('referenceImageButton').onclick=()=>$('referenceFile').click();
$('referenceClose').onclick=()=>showReference(false);
$('referenceFile').onchange=event=>{loadReference(event.target.files[0]);event.target.value='';};
$('referenceArtwork').onclick=()=>{
  referenceRequest++;referenceBitmap?.close();referenceBitmap=null;
  $('referenceArtwork').hidden=true;showReference(true);
};
for(const control of all('[data-region-flip]'))bindSelectionTap(control,()=>flipRegion(control.dataset.regionFlip));
for(const control of all('[data-lasso-flip]'))bindSelectionTap(control,()=>flipLasso(control.dataset.lassoFlip));
addSwatches($('trayColors'));addCustomColor($('trayColors'));
all('[data-tool]').forEach(b=>b.addEventListener('click',()=>chooseTool(b.dataset.tool)));
$('traySize').oninput=event=>setBrushSize(Number(event.target.value));
$('traySize').onchange=saveBrushSizes;
for(const [id,step] of [['traySizeDown',-1],['traySizeUp',1]]){
  bindSelectionTap($(id),()=>{setBrushSize(inkSize+step);saveBrushSizes();});
}
$('trayStabilizer').onclick=showStrokeStabilizer;
$('opacity').oninput=()=>{opacity=Number($('opacity').value)/100;$('opacityValue').value=Math.round(opacity*100)+'%';updateSizeControls();};
$('brushToggle').onclick=()=>toggleWheel();
$('trayToggle').onclick=()=>toggleTray();
$('closeTray').onclick=()=>{toggleTray(false);$('trayToggle').focus();};
$('trayGallery').onclick=gallery;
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
$('layerOptions').onclick=layerMenu;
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
$('guide').onchange=()=>{history();project.guide=$('guide').value;changed();};
$('surface').onchange=()=>{clearRegion();history();project.surface=$('surface').value;changed();refreshUI();};
$('snap').onclick=()=>{history();project.snap=!project.snap;setPressed($('snap'),project.snap);changed();};
$('symmetry').onclick=()=>{setPrecision('symmetry',project.precision.symmetry==='off'?'vertical':'off');};
$('measure').onclick=()=>{measure=!measure;if(measure)tool='line';setPressed($('measure'),measure);updateBrush();if(!measure)$('statusLine').textContent='';setPanel(false);};
$('mobileTools').onclick=showFocusTools;
document.addEventListener('keydown',event=>{
  if(document.body.classList.contains('portal'))return;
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
document.addEventListener('visibilitychange',()=>{if(document.hidden&&saveTimer)saveNow();});
new ResizeObserver(onCanvasResize).observe(cv);
setTheme(activePref('dark')==='yes');
setHandedness(activePref('dockHand')??'right');
setFingerDrawing(activePref('fingerDrawing')!=='no');
refreshUI();const studioReady=initialize();

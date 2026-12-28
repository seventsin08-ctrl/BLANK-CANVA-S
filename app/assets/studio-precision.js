'use strict';

const guideModes=['off','dots','grid','iso','one','two','three'];
const symmetryModes=['off','vertical','horizontal','quadrant','radial','kaleidoscope'];
const rulerModes=['off','straight','circle','ellipse','radial'];
const precisionDefaults={
  symmetry:'off',axisX:50,axisY:50,spokes:6,spacing:50,ruler:'off',angle:0,
  manga:false,margin:10,pixels:false,rulerColor:'#777777',symmetryColor:'#555555'
};
const shapeNames={
  line:'Line',rect:'Rectangle',square:'Square',ellipse:'Ellipse',circle:'Circle',
  hexagon:'Hexagon',arrow:'Arrow',rounded:'Rounded rectangle',curve:'S-curve',
  zigzag:'Polyline',bubble:'Speech bubble',box:'Isometric box',cylinder:'Cylinder',cone:'Cone'
};
let activeShape='rect',smartShapes=false,referenceSourceUrl=null,referenceRequest=0,referenceZoomScale=1;

function precisionOptions(value){
  const source=value&&typeof value==='object'?value:{};
  const safe={...precisionDefaults};
  for(const [key,values] of Object.entries({symmetry:symmetryModes,ruler:rulerModes}))
    if(values.includes(source[key]))safe[key]=source[key];
  for(const [key,min,max] of [['axisX',0,100],['axisY',0,100],['spokes',2,12],['spacing',10,250],['angle',-180,180],['margin',4,24]])
    if(Number.isFinite(source[key]))safe[key]=Math.round(clamp(source[key],min,max));
  for(const key of ['rulerColor','symmetryColor'])
    if(typeof source[key]==='string'&&/^#[0-9a-f]{6}$/i.test(source[key]))safe[key]=source[key];
  safe.manga=source.manga===true;safe.pixels=source.pixels===true;
  return safe;
}
function drawingCenter(settings=project.precision,paper=canvasPaper()){
  return {x:paper.width*settings.axisX/100,y:paper.height*settings.axisY/100};
}
function aroundCenter(a,b,c,d,x,y){
  return [a,b,c,d,x-a*x-c*y,y-b*x-d*y];
}
function strokeCopies(settings,center){
  const mode=settings.symmetry;
  if(mode==='off')return undefined;
  const {x,y}=center,matrices=[];
  if(['vertical','quadrant'].includes(mode))matrices.push(aroundCenter(-1,0,0,1,x,y));
  if(['horizontal','quadrant'].includes(mode))matrices.push(aroundCenter(1,0,0,-1,x,y));
  if(mode==='quadrant')matrices.push(aroundCenter(-1,0,0,-1,x,y));
  if(mode==='radial'||mode==='kaleidoscope'){
    for(let i=0;i<settings.spokes;i++){
      const angle=i*Math.PI*2/settings.spokes,c=Math.cos(angle),s=Math.sin(angle);
      if(i)matrices.push(aroundCenter(c,s,-s,c,x,y));
      if(mode==='kaleidoscope')matrices.push(aroundCenter(c,s,s,-c,x,y));
    }
  }
  return matrices;
}
function symmetryGuide(c,settings,rect){
  const {x,y}=drawingCenter(),[l,t,r,b]=rect,mode=settings.symmetry,ink=settings.symmetryColor+'b0';
  if(mode==='off')return;
  c.save();c.setLineDash([8,7]);
  if(mode==='vertical'||mode==='quadrant')segment(c,x,t,x,b,ink,1.6);
  if(mode==='horizontal'||mode==='quadrant')segment(c,l,y,r,y,ink,1.6);
  if(mode==='radial'||mode==='kaleidoscope'){
    const count=settings.spokes*(mode==='kaleidoscope'?2:1),extent=Math.hypot(r-l,b-t)+Math.hypot(x-l,y-t);
    for(let i=0;i<count;i++){
      const angle=i*Math.PI*2/count;
      segment(c,x,y,x+Math.cos(angle)*extent,y+Math.sin(angle)*extent,ink,1.5);
    }
  }
  c.restore();
}
function gridDirections(mode,paper,center){
  const {width:w,height:h}=paper,{x,y}=center;
  if(mode==='one')return [{x,y}];
  if(mode==='two'||mode==='three'){
    const points=[{x:x-w*.9,y},{x:x+w*.9,y}];
    if(mode==='three')points.push({x,y:y-h*1.35});
    return points;
  }
  return [];
}
function drawPrecisionGuides(c,rect,visible=rect){
  const [left,top,right,bottom]=rect,paper=canvasPaper(),settings=project.precision;
  const mode=project.guide,{spacing,ruler,angle,margin}=settings,center=drawingCenter(),{x,y}=center;
  const {width:w,height:h}=paper,gridInk=settings.rulerColor+'45',rulerInk=settings.rulerColor+'a0';
  const extent=Math.hypot(right-left,bottom-top)+Math.hypot(x-left,y-top);
  const step=spacing*Math.max(1,Math.ceil(Math.max(right-left,bottom-top)/spacing/100));
  c.save();
  if(mode==='grid'||mode==='dots'){
    // Keep the paper's original spacing, but skip marks outside the current view.
    const x0=Math.max(left,visible[0]-3),y0=Math.max(top,visible[1]-3);
    const x1=Math.min(right,visible[2]+3),y1=Math.min(bottom,visible[3]+3);
    if(mode==='dots'){
      c.beginPath();
      for(let u=Math.ceil(x0/step)*step;u<=x1;u+=step)
        for(let v=Math.ceil(y0/step)*step;v<=y1;v+=step){
          c.moveTo(u+1.9,v);c.arc(u,v,1.9,0,Math.PI*2);
        }
      c.fillStyle=gridInk;c.fill();
    }else{
      for(let u=Math.ceil(x0/step)*step;u<=x1;u+=step)segment(c,u,top,u,bottom,gridInk);
      for(let v=Math.ceil(y0/step)*step;v<=y1;v+=step)segment(c,left,v,right,v,gridInk);
    }
  }else if(mode==='iso'){
    for(const slope of [-1/Math.sqrt(3),1/Math.sqrt(3)]){
      const a=top-Math.max((left-x)*slope,(right-x)*slope)-y;
      const b=bottom-Math.min((left-x)*slope,(right-x)*slope)-y;
      for(let v=Math.ceil(a/step)*step;v<=b;v+=step)
        segment(c,left,y+v+(left-x)*slope,right,y+v+(right-x)*slope,gridInk);
    }
    for(let u=x+Math.ceil((left-x)/(step*Math.sqrt(3)))*step*Math.sqrt(3);u<=right;u+=step*Math.sqrt(3))
      segment(c,u,top,u,bottom,gridInk);
  }else if(['one','two','three'].includes(mode)){
    const points=gridDirections(mode,paper,center),count=clamp(Math.round(w/spacing),8,40);
    segment(c,left,y,right,y,rulerInk,1.3);
    for(const vp of points){
      for(let i=0;i<count;i++){
        const a=i*Math.PI/count;
        segment(c,vp.x-Math.cos(a)*extent*2,vp.y-Math.sin(a)*extent*2,
          vp.x+Math.cos(a)*extent*2,vp.y+Math.sin(a)*extent*2,gridInk);
      }
      c.beginPath();c.arc(vp.x,vp.y,4,0,Math.PI*2);c.fillStyle=rulerInk;c.fill();
    }
  }
  if(ruler==='straight'){
    const a=angle*Math.PI/180,dx=Math.cos(a)*extent,dy=Math.sin(a)*extent;
    segment(c,x-dx,y-dy,x+dx,y+dy,rulerInk,1.6);
  }else if(ruler==='circle'||ruler==='ellipse'){
    const {rx,ry}=rulerRadii(paper,ruler);
    c.beginPath();c.ellipse(x,y,rx,ry,angle*Math.PI/180,0,Math.PI*2);
    c.strokeStyle=rulerInk;c.lineWidth=1.6;c.stroke();
  }else if(ruler==='radial'){
    for(let i=0;i<settings.spokes;i++){
      const a=(angle+i*360/settings.spokes)*Math.PI/180;
      segment(c,x,y,x+Math.cos(a)*extent,y+Math.sin(a)*extent,rulerInk);
    }
  }
  if(settings.manga){
    c.strokeStyle=rulerInk;c.lineWidth=1.4;
    const m=Math.min(w,h)*margin/100,trim=Math.min(w,h)*.03;
    c.strokeRect(trim,trim,w-2*trim,h-2*trim);
    c.setLineDash([7,5]);c.strokeRect(m,m,w-2*m,h-2*m);c.setLineDash([]);
    for(const u of [trim,w-trim])for(const v of [trim,h-trim]){
      segment(c,u-12,v,u+12,v,rulerInk);segment(c,u,v-12,u,v+12,rulerInk);
    }
  }
  symmetryGuide(c,settings,rect);
  c.restore();
}
function rulerRadii(paper,ruler){
  const rx=Math.min(paper.width,paper.height)*.25;
  return {rx,ry:ruler==='circle'?rx:rx*.58};
}
function rulerPoint(point,start){
  const settings=project.precision,paper=canvasPaper(),center=drawingCenter(),{x,y}=center;
  const mode=project.guide,{ruler,spacing,angle,spokes}=settings,a=angle*Math.PI/180;
  const closest=candidates=>candidates.reduce((best,p)=>
    Math.hypot(p.x-point.x,p.y-point.y)<Math.hypot(best.x-point.x,best.y-point.y)?p:best);
  const direction=(base,turn,ray=false)=>{
    const c=Math.cos(turn),s=Math.sin(turn);
    let t=(point.x-base.x)*c+(point.y-base.y)*s;
    if(ray)t=Math.max(0,t);
    return {...point,x:base.x+t*c,y:base.y+t*s};
  };
  if(ruler==='straight')return direction(center,a);
  if(ruler==='radial'){
    const base=start??point,turn=Math.atan2(base.y-y,base.x-x),step=Math.PI*2/spokes;
    return direction(center,a+Math.round((turn-a)/step)*step,true);
  }
  if(ruler==='circle'||ruler==='ellipse'){
    const c=Math.cos(a),s=Math.sin(a),{rx,ry}=rulerRadii(paper,ruler);
    const dx=point.x-x,dy=point.y-y;
    const t=Math.atan2((-dx*s+dy*c)/ry,(dx*c+dy*s)/rx);
    return {...point,x:x+rx*Math.cos(t)*c-ry*Math.sin(t)*s,y:y+rx*Math.cos(t)*s+ry*Math.sin(t)*c};
  }
  if(!project.snap)return point;
  if(mode==='iso'){
    if(start)return closest([-Math.PI/6,Math.PI/6,Math.PI/2].map(turn=>direction(start,turn)));
    const u=Math.round((point.x-x)/(spacing*Math.sqrt(3)/2))*spacing*Math.sqrt(3)/2;
    return {...point,x:x+u,y:y+u/Math.sqrt(3)+Math.round((point.y-y-u/Math.sqrt(3))/spacing)*spacing};
  }
  const vanishing=gridDirections(mode,paper,center);
  if(vanishing.length){
    if(start){
      const turns=vanishing.map(v=>Math.atan2(v.y-start.y,v.x-start.x));
      if(mode==='one')turns.push(0);
      if(mode!=='three')turns.push(Math.PI/2);
      return closest(turns.map(turn=>direction(start,turn)));
    }
    const step=Math.PI/clamp(Math.round(paper.width/spacing),8,40);
    return closest(vanishing.map(v=>direction(v,Math.round(Math.atan2(point.y-v.y,point.x-v.x)/step)*step)));
  }
  return {...point,x:Math.round(point.x/spacing)*spacing,y:Math.round(point.y/spacing)*spacing};
}
function shapeOutline(g,shape,start,end){
  let x=Math.min(start.x,end.x),y=Math.min(start.y,end.y);
  let w=Math.abs(end.x-start.x),h=Math.abs(end.y-start.y);
  if(shape==='square'||shape==='circle'){
    w=h=Math.min(w,h);
    x=start.x+(end.x<start.x?-w:0);y=start.y+(end.y<start.y?-h:0);
  }
  function path(points,closed=false){
    g.moveTo(x+points[0][0]*w,y+points[0][1]*h);
    for(const [u,v] of points.slice(1))g.lineTo(x+u*w,y+v*h);
    if(closed)g.closePath();
  }
  function ellipse(u,v,rx,ry){
    g.moveTo(x+(u+rx)*w,y+v*h);
    g.ellipse(x+u*w,y+v*h,rx*w,ry*h,0,0,Math.PI*2);
    g.closePath();
  }
  g.beginPath();
  if(shape==='line'||shape==='arrow'){
    g.moveTo(start.x,start.y);g.lineTo(end.x,end.y);
    if(shape==='arrow'){
      const a=Math.atan2(end.y-start.y,end.x-start.x),r=Math.min(40,Math.hypot(w,h)*.28);
      g.moveTo(end.x-r*Math.cos(a-.55),end.y-r*Math.sin(a-.55));
      g.lineTo(end.x,end.y);
      g.lineTo(end.x-r*Math.cos(a+.55),end.y-r*Math.sin(a+.55));
    }
  }else if(shape==='ellipse'||shape==='circle')ellipse(.5,.5,.5,.5);
  else if(shape==='hexagon')path([[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5]],true);
  else if(shape==='rounded'||shape==='bubble'){
    const bottom=shape==='bubble'?.78:1,r=Math.min(w,h)*.2;
    g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h*bottom,r);g.arcTo(x+w,y+h*bottom,x,y+h*bottom,r);
    if(shape==='bubble'){g.lineTo(x+w*.42,y+h*bottom);g.lineTo(x+w*.18,y+h);g.lineTo(x+w*.25,y+h*bottom);}
    g.arcTo(x,y+h*bottom,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
  }else if(shape==='curve'){
    g.moveTo(x,y+h);g.bezierCurveTo(x+w,y+h,x,y,x+w,y);
  }else if(shape==='zigzag')path([[0,1],[.26,.26],[.61,.68],[1,0]]);
  else if(shape==='box'){
    path([[.5,0],[1,.22],[1,.78],[.5,1],[0,.78],[0,.22]],true);
    path([[0,.22],[.5,.44],[1,.22]]);path([[.5,.44],[.5,1]]);
  }else if(shape==='cylinder'||shape==='cone'){
    ellipse(.5,.84,.5,.16);
    if(shape==='cylinder'){ellipse(.5,.16,.5,.16);path([[0,.16],[0,.84]]);path([[1,.16],[1,.84]]);}
    else path([[0,.84],[.5,0],[1,.84]]);
  }else g.rect(x,y,w,h);
  g.stroke();
}
function recognizeShape(op){
  const points=op.points;
  if(points.length<8||op.brush==='eraser')return op;
  const first=points[0],last=points.at(-1);
  let l=first.x,r=l,t=first.y,b=t;
  for(const p of points){l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);b=Math.max(b,p.y);}
  const w=r-l,h=b-t,span=Math.hypot(w,h),endDistance=Math.hypot(last.x-first.x,last.y-first.y);
  if(span*position().scale<24)return op;
  let shape,ends=[first,last];
  if(endDistance>span*.8&&points.every(p=>Math.abs((p.x-first.x)*(last.y-first.y)-(p.y-first.y)*(last.x-first.x))/endDistance<span*.055)){
    shape='line';
  }else if(endDistance<span*.19&&Math.min(w,h)>span*.17){
    const normalized=points.map(p=>({x:2*(p.x-l)/w-1,y:2*(p.y-t)/h-1}));
    const boxFit=normalized.filter(p=>Math.max(Math.abs(p.x),Math.abs(p.y))>.85).length/points.length;
    const ovalFit=normalized.filter(p=>Math.abs(Math.hypot(p.x,p.y)-1)<.17).length/points.length;
    shape=boxFit>.82?'rect':ovalFit>.78?'ellipse':null;
    ends=[{x:l,y:t,p:first.p},{x:r,y:b,p:last.p}];
  }
  return shape?{...op,type:'shape',shape,points:ends}:op;
}
function setPrecision(key,value){
  if(project.precision[key]===value)return;
  history();project.precision={...project.precision,[key]:value};syncPrecision();changed();
}
function syncPrecision(){
  setPressed($('symmetry'),project.precision.symmetry!=='off');
  $('symmetry').title=project.precision.symmetry==='off'?'Enable left/right mirror':'Turn symmetry off';
}
function choiceInput(options,selected,update){
  const input=document.createElement('select');
  for(const [value,label] of options)input.add(new Option(label,value));
  input.value=selected;input.onchange=()=>update(input.value);
  return input;
}
function settingsSlider(label,min,max,value,commit,suffix=''){
  const input=range(min,max,value),output=document.createElement('output');
  const field=document.createElement('label'),caption=document.createElement('span');
  caption.textContent=label;output.value=value+suffix;
  input.setAttribute('aria-label',label);output.setAttribute('aria-hidden','true');
  field.className='precision-slider';field.append(caption,output,input);
  input.oninput=()=>{output.value=input.value+suffix;};
  input.onchange=()=>commit(Number(input.value));
  return field;
}
function showGuideSettings(){
  const {symmetry,axisX,axisY,spacing,spokes,ruler,angle,manga,margin,pixels,rulerColor,symmetryColor}=project.precision;
  const fields=document.createElement('div');fields.className='precision-settings';
  function option(label,values,selected,run){
    fields.append(formField(label,choiceInput(values,selected,run)));
  }
  function slider(label,key,min,max,value,suffix){
    fields.append(settingsSlider(label,min,max,value,next=>setPrecision(key,next),suffix));
  }
  function ink(label,key,value){
    const input=document.createElement('input');input.type='color';input.value=value;
    input.onchange=()=>setPrecision(key,input.value);fields.append(formField(label,input));
  }
  function toggle(label,value,run){
    const input=document.createElement('input');input.type='checkbox';input.checked=value;
    input.onchange=()=>run(input.checked);fields.append(formField(label,input));
  }
  option('Grid',guideModes.map((value,index)=>[value,$('guide').options[index].text]),project.guide,mode=>{
    history();project.guide=mode;$('guide').value=mode;changed();
  });
  slider('Grid spacing','spacing',10,250,spacing,' px');
  toggle('Snap to grid',project.snap,value=>{
    history();project.snap=value;setPressed($('snap'),value);changed();
  });
  option('Drawing ruler',rulerModes.map((value,i)=>[value,['Off','Straight','Circle','Ellipse','Radial lines'][i]]),ruler,
    value=>setPrecision('ruler',value));
  slider('Ruler angle','angle',-180,180,angle,'°');
  option('Symmetry ruler',symmetryModes.map((value,i)=>[value,['Off','Left / right','Top / bottom','Four-way mirror','Radial','Kaleidoscope'][i]]),
    symmetry,value=>setPrecision('symmetry',value));
  slider('Guide center X','axisX',0,100,axisX,'%');
  slider('Guide center Y','axisY',0,100,axisY,'%');
  slider('Radial divisions','spokes',2,12,spokes,'');
  ink('Grid and ruler color','rulerColor',rulerColor);ink('Symmetry ruler color','symmetryColor',symmetryColor);
  toggle('Manga manuscript guides',manga,value=>setPrecision('manga',value));
  slider('Manuscript safe margin','margin',4,24,margin,'%');
  option('Display when zoomed',[['smooth','Smooth'],['pixels','Pixelated']],pixels?'pixels':'smooth',
    value=>setPrecision('pixels',value==='pixels'));
  toggle('Reference image',!$('referenceWindow').hidden,value=>showReference(value));
  dialog('Rulers and guides',[fields,button('Back to canvas',()=>{closeDialog();setPanel(false);},'check','primary')]);
}
function showShapeTools(){
  const choices=document.createElement('div');choices.className='shape-choices';
  const smart=document.createElement('input');smart.type='checkbox';smart.checked=smartShapes;
  smart.onchange=()=>{smartShapes=smart.checked;activePref('smartShapes',smartShapes?'yes':'no');};
  const previewScale=Math.min(devicePixelRatio||1,3);
  const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
  for(const [shape,name] of Object.entries(shapeNames)){
    const sample=document.createElement('canvas');
    sample.width=Math.round(52*previewScale);sample.height=Math.round(36*previewScale);
    sample.setAttribute('aria-hidden','true');
    const g=sample.getContext('2d');
    g.scale(sample.width/52,sample.height/36);
    g.strokeStyle=ink;
    g.lineWidth=1.6;g.lineCap='round';g.lineJoin='round';
    const halfWidth=shape==='circle'||shape==='square'?13:17;
    shapeOutline(g,shape,{x:26-halfWidth,y:5},{x:26+halfWidth,y:31});
    const control=button(name,null,null,'shape-choice');
    bindSelectionTap(control,()=>{activeShape=shape;chooseTool('shape');});
    control.prepend(sample);setPressed(control,tool==='shape'&&activeShape===shape);choices.append(control);
  }
  dialog('Shapes & forms',[
    formField('Smart Shape for freehand strokes',smart),
    button('Freehand brush',()=>chooseTool('brush'),'pencil'),choices
  ]);
}
function showReference(open){
  if(open){
    setPanel(false);
    if(!$('colorPickerPanel').classList.contains('docked-picker'))closeColorPicker();
  }
  $('referenceWindow').hidden=!open;
  $('referenceMoveHandle').hidden=!open;
  if(open){positionReferenceWindow();invalidate();}
}
function referenceFitScale(){
  const image=$('referenceImage'),viewport=$('referenceViewport');
  if(!image.naturalWidth||!viewport.clientWidth||!viewport.clientHeight)return 1;
  return Math.min(1,viewport.clientWidth/image.naturalWidth,viewport.clientHeight/image.naturalHeight);
}
function setReferenceZoom(scale,keepCenter=true,anchor){
  const image=$('referenceImage'),viewport=$('referenceViewport');
  if(!image.naturalWidth)return;
  const previous=referenceZoomScale||scale;
  const anchorX=anchor?.x??viewport.clientWidth/2,anchorY=anchor?.y??viewport.clientHeight/2;
  const centerX=(viewport.scrollLeft+anchorX)/previous;
  const centerY=(viewport.scrollTop+anchorY)/previous;
  referenceZoomScale=clamp(scale,referenceFitScale(),16);
  image.style.width=Math.max(1,image.naturalWidth*referenceZoomScale)+'px';
  image.style.height=Math.max(1,image.naturalHeight*referenceZoomScale)+'px';
  const zoomLabel=Math.round(referenceZoomScale*100)+'%';
  $('referenceZoomOut').title='Zoom out ('+zoomLabel+')';
  $('referenceZoomIn').title='Zoom in ('+zoomLabel+')';
  if(keepCenter){
    requestAnimationFrame(()=>{
      viewport.scrollLeft=Math.max(0,centerX*referenceZoomScale-anchorX);
      viewport.scrollTop=Math.max(0,centerY*referenceZoomScale-anchorY);
    });
  }
}
function enableReferenceGestures(){
  const viewport=$('referenceViewport'),pointers=new Map();
  let pinch=null,holdTimer=null,holdPointer=null,holdStart=null,heldPointer=null;
  function cancelLongPress(){
    if(holdTimer!==null)clearTimeout(holdTimer);
    holdTimer=null;holdPointer=null;holdStart=null;
  }
  function resetGesture(){
    pinch=null;
    if(pointers.size<2)return;
    const [first,second]=[...pointers.values()];
    const rect=viewport.getBoundingClientRect();
    pinch={
      distance:Math.max(1,Math.hypot(second.x-first.x,second.y-first.y)),
      scale:referenceZoomScale,
      center:{x:(first.x+second.x)/2-rect.left,y:(first.y+second.y)/2-rect.top},
      scrollLeft:viewport.scrollLeft,scrollTop:viewport.scrollTop
    };
  }
  function releasePointer(event){
    if(!pointers.delete(event.pointerId))return;
    if(holdPointer===event.pointerId)cancelLongPress();
    if(heldPointer===event.pointerId)heldPointer=null;
    resetGesture();
  }
  viewport.addEventListener('pointerdown',event=>{
    if(event.pointerType!=='touch'||!referenceSourceUrl)return;
    event.preventDefault();
    viewport.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(pointers.size===1){
      const pointerId=event.pointerId;
      holdPointer=pointerId;holdStart={x:event.clientX,y:event.clientY};
      holdTimer=setTimeout(()=>{
        holdTimer=null;holdPointer=null;holdStart=null;
        if(pointers.size===1&&pointers.has(pointerId)){
          heldPointer=pointerId;
          $('referenceFile').click();
        }
      },550);
    }else cancelLongPress();
    resetGesture();
  });
  viewport.addEventListener('pointermove',event=>{
    const previous=pointers.get(event.pointerId);
    if(!previous)return;
    if(holdPointer===event.pointerId&&Math.hypot(event.clientX-holdStart.x,event.clientY-holdStart.y)>10)
      cancelLongPress();
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    event.preventDefault();
    if(heldPointer===event.pointerId)return;
    if(pointers.size===1){
      viewport.scrollLeft-=event.clientX-previous.x;
      viewport.scrollTop-=event.clientY-previous.y;
      return;
    }
    if(!pinch)return;
    const [first,second]=[...pointers.values()];
    const distance=Math.max(1,Math.hypot(second.x-first.x,second.y-first.y));
    const rect=viewport.getBoundingClientRect();
    const center={x:(first.x+second.x)/2-rect.left,y:(first.y+second.y)/2-rect.top};
    const scale=clamp(pinch.scale*distance/pinch.distance,referenceFitScale(),16);
    const scrollLeft=Math.max(0,(pinch.scrollLeft+pinch.center.x)/pinch.scale*scale-center.x);
    const scrollTop=Math.max(0,(pinch.scrollTop+pinch.center.y)/pinch.scale*scale-center.y);
    setReferenceZoom(scale,false);
    requestAnimationFrame(()=>{
      viewport.scrollLeft=scrollLeft;
      viewport.scrollTop=scrollTop;
    });
  });
  viewport.addEventListener('pointerup',releasePointer);
  viewport.addEventListener('pointercancel',releasePointer);
  viewport.addEventListener('lostpointercapture',releasePointer);
}
function fitReferenceImage(){
  if(!referenceSourceUrl)return;
  setReferenceZoom(referenceFitScale(),false);
  $('referenceViewport').scrollTo(0,0);
}
function changeReferenceZoom(direction){
  if(!referenceSourceUrl)return;
  const next=direction>0
    ?referenceZoomScale<1?Math.min(1,referenceZoomScale*1.5):referenceZoomScale*1.5
    :Math.max(referenceFitScale(),referenceZoomScale/1.5);
  setReferenceZoom(next);
}
async function loadReference(file){
  if(!file)return;
  const request=++referenceRequest;
  const url=URL.createObjectURL(file);
  try{
    const probe=new Image();probe.src=url;await probe.decode();
    if(request!==referenceRequest){URL.revokeObjectURL(url);return;}
    const image=$('referenceImage'),previous=referenceSourceUrl;
    referenceSourceUrl=url;image.src=url;image.hidden=false;
    if(previous)URL.revokeObjectURL(previous);
    showReference(true);
    requestAnimationFrame(fitReferenceImage);
  }catch{
    URL.revokeObjectURL(url);
    if(request===referenceRequest)showToast('This reference image could not be opened.');
  }
}

function hexFromHsb(h,s,v){
  const channel=n=>{
    const k=(n+h/60)%6;
    const x=v-v*s*Math.max(0,Math.min(k,4-k,1));
    return Math.round(x*255).toString(16).padStart(2,'0');
  };
  return '#'+channel(5)+channel(3)+channel(1);
}
function hsbFromHex(hex,oldHue=0){
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const [r,g,b]=rgb,max=Math.max(...rgb),min=Math.min(...rgb),delta=max-min;
  const sector=max===r?(g-b):max===g?(b-r+2*delta):(r-g+4*delta);
  return [delta?(sector/delta*60+360)%360:oldHue,max?delta/max:0,max];
}
function closeColorPicker(){
  const panel=$('colorPickerPanel');
  if(!panel)return;
  setPopupVisibility('colorPickerPanel',false);
  setPopupVisibility('colorPaletteMoveHandle',false);
  panel.replaceChildren();
  $('trayColorPicker').setAttribute('aria-expanded','false');
}
function showColorPicker({value=color,apply:applyPaper,title:pickerTitle='Color wheel'}={}){
  if(!applyPaper){closeDialog();toggleTray(false);toggleWheel(false);setPanel(false);$('toast').hidden=true;}
  let [h,s,v]=hsbFromHex(value),alpha=applyPaper?1:opacity,mode='hsb',paperTab='wheel';
  const floating=!applyPaper&&activePref('floatingColorPaletteEnabled')!=='no';
  const closePicker=()=>floating?closeColorPicker():closeDialog();
  const savedShape=activePref('colorPaletteShape');
  const paletteShape=applyPaper?'diamond':['circle','triangle','box'].includes(savedShape)?savedShape:'circle';
  const picker=document.createElement('div');picker.className='color-picker';
  const head=document.createElement('header');head.className='color-picker-head';
  const title=document.createElement('strong');title.textContent=pickerTitle;
  head.append(title,iconButton('Close color wheel','close',closePicker));
  const paletteStrip=document.createElement('div');paletteStrip.className='color-palette-strip';
  const paletteChips=palette.map((hex,index)=>{
    const chip=button('',()=>{[h,s,v]=hsbFromHex(hex,h);render();revealInlineControl(chip);},null,'color-palette-chip');
    const dot=document.createElement('i');dot.style.setProperty('--swatch',hex);
    chip.append(dot);chip.title=colorNames[index];chip.setAttribute('aria-label',colorNames[index]);
    paletteStrip.append(chip);return chip;
  });
  const wheel=document.createElement('div');wheel.className='hue-wheel palette-'+paletteShape;
  const wheelSlot=document.createElement('div');wheelSlot.className='color-wheel-slot';wheelSlot.append(wheel);
  const surface=document.createElement('div');surface.className='color-surface';
  const triangle=paletteShape==='triangle'?makeBuffer(112,112):null;
  if(triangle){triangle.className='sv-triangle';surface.append(triangle);}
  let triangleHue;
  const hueDot=document.createElement('i'),svDot=document.createElement('i');
  hueDot.className='hue-dot';svDot.className='sv-dot';
  wheel.setAttribute('aria-hidden','true');surface.setAttribute('aria-hidden','true');
  wheel.append(hueDot,surface);surface.append(svDot);
  const swatch=document.createElement('div');swatch.className='color-proof';
  const tint=document.createElement('i');swatch.append(tint);
  if(applyPaper){const original=document.createElement('i');original.style.background=value;swatch.prepend(original);swatch.classList.add('paper-color-pair');}
  const hex=document.createElement('input');hex.setAttribute('aria-label','Hex color');hex.maxLength=7;hex.spellcheck=false;
  const valueRow=document.createElement('div');valueRow.className='color-value';valueRow.append(swatch,hex);
  const modes=document.createElement('div');modes.className='chips';
  const channels=document.createElement('div');channels.className='precision-settings';
  const sliders=Array.from({length:3},()=>({input:range(0,100,0),output:document.createElement('output'),caption:document.createElement('span')}));
  for(const {input,output,caption} of sliders){
    const label=document.createElement('label');label.className='precision-slider';
    output.setAttribute('aria-hidden','true');label.append(caption,output,input);channels.append(label);
  }
  const opacityControl=settingsSlider('Brush opacity',5,100,Math.round(alpha*100),()=>{},'%');
  opacityControl.querySelector('input').oninput=event=>{
    alpha=Number(event.target.value)/100;
    opacityControl.querySelector('output').value=event.target.value+'%';render();
  };
  const tabs=['hsb','rgb'].map(key=>button(key.toUpperCase(),()=>{
    mode=key;render();
  },null,'text-button'));
  modes.append(...tabs);
  if(!applyPaper)modes.append(button('Saved palettes',showPalettes,'palette','text-button'));
  const apply=button('Use color',null,'check','primary');
  bindSelectionTap(apply,()=>{
    const next=hexFromHsb(h,s,v);
    if(applyPaper){applyPaper(next);return;}
    if(next!==color){history();applyColor(next);}
    opacity=alpha;updateBrush();closePicker();
  });
  function render(){
    const raw=hexFromHsb(h,s,v);
    hex.value=raw.toUpperCase();tint.style.background=raw;tint.style.opacity=alpha;
    surface.style.setProperty('--hue',h);
    paletteChips.forEach((chip,index)=>selection(chip,palette[index]===raw));
    const turn=h*Math.PI/180,dx=Math.sin(turn),dy=-Math.cos(turn);
    let dotX=50+44*dx,dotY=50+44*dy;
    if(paletteShape==='box'){
      const scale=1/Math.max(Math.abs(dx),Math.abs(dy));
      dotX=50+44*dx*scale;dotY=50+44*dy*scale;
    }
    hueDot.style.left=dotX+'%';hueDot.style.top=dotY+'%';
    if(triangle){
      // Keep the marker inside the triangle at its edges and corners.
      const inset=.095;
      const weights=[s*v,v*(1-s),1-v].map(weight=>Math.max(0,weight-inset));
      const scale=(1-3*inset)/weights.reduce((total,weight)=>total+weight,0);
      const hueWeight=inset+weights[0]*scale,blackWeight=inset+weights[2]*scale;
      svDot.style.left=(blackWeight+hueWeight/2)*100+'%';
      svDot.style.top=(1-hueWeight)*100+'%';
      svDot.style.backgroundColor=raw;
      if(h!==triangleHue){
        triangleHue=h;
        const g=triangle.getContext('2d'),size=triangle.width,field=g.createImageData(size,size);
        const rgb=hexFromHsb(h,1,1).slice(1).match(/../g).map(channel=>parseInt(channel,16));
        for(let y=0,index=0;y<size;y++)for(let x=0;x<size;x++,index+=4){
          const pure=1-(y+.5)/size,white=Math.max(0,1-(x+.5)/size-pure/2);
          for(let channel=0;channel<3;channel++)field.data[index+channel]=white*255+pure*rgb[channel];
          field.data[index+3]=255;
        }
        g.putImageData(field,0,0);
      }
    }else{
      svDot.style.left=s*100+'%';svDot.style.top=(1-v)*100+'%';
    }
    tabs.forEach((tab,i)=>setPressed(tab,mode===(i?'rgb':'hsb')));
    const values=mode==='hsb'?[h,s*100,v*100]:[1,3,5].map(i=>parseInt(raw.slice(i,i+2),16));
    sliders.forEach(({caption,input,output},i)=>{
      caption.textContent=(mode==='hsb'?['Hue','Saturation','Brightness']:['Red','Green','Blue'])[i];
      input.setAttribute('aria-label',caption.textContent);
      input.max=mode==='rgb'?255:i===0?359:100;
      input.value=Math.round(values[i]);output.value=input.value+(mode==='rgb'?'':i===0?'°':'%');
    });
  }
  sliders.forEach(({input},index)=>input.oninput=()=>{
    const value=Number(input.value);
    if(mode==='rgb'){
      const rgb=[1,3,5].map(i=>hexFromHsb(h,s,v).slice(i,i+2));
      rgb[index]=value.toString(16).padStart(2,'0');
      [h,s,v]=hsbFromHex('#'+rgb.join(''),h);
    }else if(index===0)h=value;
    else if(index===1)s=value/100;
    else v=value/100;
    render();
  });
  hex.oninput=()=>{
    const value=hex.value.trim().replace(/^#/,'');
    if(/^[0-9a-f]{6}$/i.test(value)){[h,s,v]=hsbFromHex('#'+value,h);render();}
  };
  hex.onblur=render;
  function track(node,update,accept=()=>true){
    node.onpointerdown=event=>{
      if(event.button!==0||!accept(event))return;
      event.stopPropagation();event.preventDefault();node.setPointerCapture(event.pointerId);update(event);render();
    };
    node.onpointermove=event=>{if(node.hasPointerCapture(event.pointerId)){update(event);render();}};
  }
  function relativePoint(node,event){
    const r=node.getBoundingClientRect();
    return [(event.clientX-r.left)/r.width,(event.clientY-r.top)/r.height];
  }
  track(wheel,event=>{
    const [x,y]=relativePoint(wheel,event);
    h=(Math.atan2(x-.5,.5-y)*180/Math.PI+360)%360;
  },event=>{
    if(event.target!==wheel)return false;
    const [x,y]=relativePoint(wheel,event);
    const distance=paletteShape==='box'?Math.max(Math.abs(x-.5),Math.abs(y-.5)):Math.hypot(x-.5,y-.5);
    return distance>=.38&&distance<=.5;
  });
  track(surface,event=>{
    const [x,y]=relativePoint(surface,event);
    if(triangle){
      const pure=1-clamp(y,0,1);
      const black=clamp(x-pure/2,0,1-pure);
      v=1-black;s=v?pure/v:0;
    }else if(applyPaper){s=clamp(x+y-.5,0,1);v=clamp(.5+x-y,0,1);}
    else{s=clamp(x,0,1);v=clamp(1-y,0,1);}
  },event=>{
    if(!triangle)return true;
    const [x,y]=relativePoint(surface,event);
    return y>=0&&y<=1&&Math.abs(x-.5)<=y/2;
  });
  const scroll=document.createElement('div');scroll.className='color-picker-scroll';
  const adjustments=document.createElement('div');adjustments.className='color-adjustments';
  if(applyPaper){
    const sections=document.createElement('div');sections.className='chips';
    const controls=['Palette','Wheel','Sliders'].map(label=>button(label,()=>{
      paperTab=label.toLowerCase();
      controls.forEach((control,i)=>setPressed(control,['palette','wheel','sliders'][i]===paperTab));
      paletteStrip.hidden=paperTab!=='palette';wheelSlot.hidden=paperTab!=='wheel';
      modes.hidden=channels.hidden=paperTab!=='sliders';
    },null,'text-button'));
    sections.append(...controls);adjustments.append(valueRow,modes,channels);
    picker.append(sections);controls[1].click();
  }else adjustments.append(valueRow,modes,channels,opacityControl);
  scroll.append(paletteStrip,wheelSlot,adjustments);
  if(floating)picker.append(head);
  picker.append(scroll,apply);
  if(floating){
    const panel=$('colorPickerPanel');
    panel.replaceChildren(picker);
    setPopupVisibility('colorPickerPanel',true);
    setPopupVisibility('colorPaletteMoveHandle',true);
    $('trayColorPicker').setAttribute('aria-expanded','true');
    positionColorPaletteWindow();
    if(panel.classList.contains('docked-picker'))revealWorkspaceExtra(panel);
    else if(!$('referenceWindow').hidden)showReference(false);
  }else dialog(pickerTitle,[picker]);
  render();
  revealInlineControl(paletteStrip.querySelector('.selected'));
}

'use strict';

function toolLayerState(){
  const layer=selectedLayer();
  return {item:project,layer,ops:layer.ops,paper:project.paper,surface:project.surface,mask:project.selectionMask,alphaLock:Boolean(layer.alphaLock)};
}
function toolLayerIsCurrent(state){
  return project===state.item&&project.paper===state.paper&&project.surface===state.surface&&
    selectedLayer()===state.layer&&state.layer.visible&&state.layer.ops===state.ops&&layerCanEdit(state.layer)&&
    state.mask===project.selectionMask&&state.alphaLock===Boolean(state.layer.alphaLock);
}
function rectanglePoints(x,y,w,h){
  return [{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}];
}
function pixelsOfLayer(layer,x,y,w,h){
  const canvas=makeBuffer(w,h),g=canvas.getContext('2d',{willReadFrequently:true});
  g.translate(-x,-y);renderLayer(g,layer,null);g.setTransform(1,0,0,1,0,0);
  return {canvas,g};
}
function layerRasterBounds(state){
  const bounds=exportBounds({...state.item,layers:[{...state.layer,visible:true}]}).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const [x,y,right,bottom]=bounds,w=right-x,h=bottom-y;
  if(w*h>10000000||Math.max(w,h)>4096)throw Error('This layer is too large for this action.');
  return {x,y,w,h};
}

let wandRequest=0;
async function selectWand(point){
  clearRegion();
  const request=++wandRequest,state=toolLayerState();
  try{
    await loadArtworkImages([state.layer]);
    if(request!==wandRequest||tool!=='wand'||!toolLayerIsCurrent(state))return;
    const {x,y,w,h}=layerRasterBounds(state);
    const sx=Math.floor(point.x)-x,sy=Math.floor(point.y)-y;
    if(sx<0||sy<0||sx>=w||sy>=h)return;
    const {g}=pixelsOfLayer(state.layer,x,y,w,h),data=g.getImageData(0,0,w,h).data;
    const seed=sy*w+sx,i=seed*4,alpha=data[i+3];
    const matches=p=>{
      const j=p*4;
      return Math.abs(data[j+3]-alpha)<=26&&(alpha<8&&data[j+3]<8||
        Math.max(Math.abs(data[j]-data[i]),Math.abs(data[j+1]-data[i+1]),Math.abs(data[j+2]-data[i+2]))<=32);
    };
    const {visited,minX,maxX,minY,maxY}=connectedMask(w,h,[seed],matches);
    const sw=maxX-minX+1,sh=maxY-minY+1,left=x+minX,top=y+minY;
    const mask=makeBuffer(sw,sh),bitmap=makeBuffer(sw,sh);
    const mg=mask.getContext('2d'),bg=bitmap.getContext('2d');
    const stencil=mg.createImageData(sw,sh),art=bg.createImageData(sw,sh);
    const source=new Uint32Array(data.buffer),stamps=new Uint32Array(stencil.data.buffer),ink=new Uint32Array(art.data.buffer);
    let hasInk=false;
    for(let row=0;row<sh;row++)for(let col=0;col<sw;col++){
      const at=(row+minY)*w+col+minX,next=row*sw+col;
      if(!visited[at])continue;
      stamps[next]=0xffffffff;ink[next]=source[at];hasInk||=data[at*4+3]>0;
    }
    g.canvas.width=1;mg.putImageData(stencil,0,0);bg.putImageData(art,0,0);
    const selection={x:left,y:top,w:sw,h:sh,mask,bitmap,hasInk};
    const tint=makeBuffer(sw,sh),t=tint.getContext('2d');t.drawImage(mask,0,0);
    t.globalCompositeOperation='source-in';t.fillStyle='#707070';t.fillRect(0,0,sw,sh);
    lassoSelection={...state,points:rectanglePoints(left,top,sw,sh),selection,tint};
    updateLassoControls();invalidate();
  }catch(error){if(toolLayerIsCurrent(state))showToast(error.message);}
}

const layerFilters={
  grayscale:['Grayscale','grayscale(1)'],
  sepia:['Sepia','sepia(.85)'],
  invert:['Invert colors','invert(1)'],
  contrast:['High contrast','contrast(1.4)'],
  brighten:['Brighten','brightness(1.25)'],
  blur:['Gaussian blur','blur(4px)']
};
function showLayerFilters(){
  clearRegion();
  const info=document.createElement('p');
  info.textContent='Apply a filter to all artwork on the active layer. Use Undo to remove it.';
  dialog('Layer filters',[info,...Object.entries(layerFilters).map(([key,[label]])=>
    button(label,()=>{closeDialog();applyLayerFilter(key);},'wash'))]);
}
async function applyLayerFilter(key){
  const state=toolLayerState();
  if(!state.layer.visible){showToast('Show the active layer first.');return;}
  if(!state.ops.length&&!state.layer.sample){showToast('Draw on the active layer first.');return;}
  try{
    await loadArtworkImages([state.layer]);
    if(!toolLayerIsCurrent(state))return;
    const {x,y,w,h}=layerRasterBounds(state);
    const {canvas}=pixelsOfLayer(state.layer,x,y,w,h);
    const result=makeBuffer(w,h),g=result.getContext('2d');
    g.filter=layerFilters[key][1];
    g.drawImage(canvas,0,0);
    const op=await encodeLassoBitmap(result,'raster-replace',x,y);
    if(!toolLayerIsCurrent(state))return;
    history();state.layer.ops=editLayerOps(state.layer,[op]);changed();showToast(layerFilters[key][0]+' applied.');
  }catch{showToast('Could not filter this layer.');}
}

// Paint only a bounded patch. Committing the patch keeps this stroke independently undoable.
let effectQueue=Promise.resolve();
function effectStroke(points,mode){
  const item=project,layer=selectedLayer(),radius=clamp(inkSize/2,3,80),strength=opacity;
  effectQueue=effectQueue.then(()=>{
    if(project===item&&selectedLayer()===layer&&layer.visible)return paintEffect(toolLayerState(),points,mode,radius,strength);
  });
}
async function paintEffect(state,points,mode,radius,strength){
  try{
    await loadArtworkImages([state.layer]);
    if(!toolLayerIsCurrent(state)||!state.ops.length&&!state.layer.sample)return;
    const padding=Math.ceil(radius*2+8),bounds=[Infinity,Infinity,-Infinity,-Infinity];
    for(const p of points){
      bounds[0]=Math.min(bounds[0],Math.floor(p.x-padding));bounds[1]=Math.min(bounds[1],Math.floor(p.y-padding));
      bounds[2]=Math.max(bounds[2],Math.ceil(p.x+padding));bounds[3]=Math.max(bounds[3],Math.ceil(p.y+padding));
    }
    if(state.surface==='fixed'){
      bounds[0]=Math.max(bounds[0],0);bounds[1]=Math.max(bounds[1],0);
      bounds[2]=Math.min(bounds[2],state.paper.width);bounds[3]=Math.min(bounds[3],state.paper.height);
    }
    const [x,y,right,bottom]=bounds,w=right-x,h=bottom-y;
    if(w<=0||h<=0||w*h>4000000||Math.max(w,h)>4096){showToast('Use a shorter effect stroke.');return;}
    const {canvas,g}=pixelsOfLayer(state.layer,x,y,w,h);
    if(mode==='blur'){
      const patch=makeBuffer(w,h),p=patch.getContext('2d'),mask=makeBuffer(w,h),m=mask.getContext('2d');
      m.globalAlpha=strength;m.lineCap='round';m.lineJoin='round';m.lineWidth=2*radius;
      // A dot has no segment; fill a circle instead.
      if(points.length===1){m.beginPath();m.arc(points[0].x-x,points[0].y-y,radius,0,Math.PI*2);m.fill();}
      else{
        m.beginPath();m.moveTo(points[0].x-x,points[0].y-y);
        for(const point of points)m.lineTo(point.x-x,point.y-y);
        m.stroke();
      }
      p.filter='blur('+Math.max(1,radius/5)+'px)';p.drawImage(canvas,0,0);p.filter='none';
      p.globalCompositeOperation='destination-in';p.drawImage(mask,0,0);
      g.globalCompositeOperation='destination-out';g.drawImage(mask,0,0);
      g.globalCompositeOperation='lighter';g.drawImage(patch,0,0);
    }else{
      const diameter=Math.ceil(radius*2),sample=makeBuffer(diameter,diameter),pen=sample.getContext('2d');
      const smudgePoint=(source,destination)=>{
        const sx=source.x-x-radius,sy=source.y-y-radius;
        resetContext(pen,diameter,diameter);
        pen.drawImage(canvas,-sx,-sy);
        const fade=pen.createRadialGradient(radius,radius,0,radius,radius,radius);
        fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
        pen.globalCompositeOperation='destination-in';pen.fillStyle=fade;pen.fillRect(0,0,diameter,diameter);
        g.globalAlpha=strength*.74;
        g.drawImage(sample,destination.x-x-radius,destination.y-y-radius);
      };
      if(points.length===1)smudgePoint(points[0],points[0]);
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],dx=b.x-a.x,dy=b.y-a.y;
        const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/Math.max(2,radius*.65)));
        for(let n=1;n<=steps;n++){
          const t=n/steps;
          smudgePoint({x:a.x+dx*(t-1/steps),y:a.y+dy*(t-1/steps)},
            {x:a.x+dx*t,y:a.y+dy*t});
        }
      }
    }
    const op=await encodeLassoBitmap(canvas,'raster-replace',x,y);
    if(!toolLayerIsCurrent(state))return;
    history();state.layer.ops=editLayerOps(state.layer,[op]);changed();
  }catch{showToast('Could not apply this stroke.');}
}

const specialPens={glow:'Glow pen',stitch:'Stitch pen',sparkle:'Sparkle pen'};
let specialPen='glow';
function showSpecialPens(){
  dialog('Special pen',Object.entries(specialPens).map(([key,label])=>
    button(label,()=>{specialPen=key;chooseTool('special');},'sparkle')));
}
function drawSpecialPen(g,op){
  const {points,size,color,opacity,style}=op,first=points[0];
  g.save();g.globalAlpha=opacity;g.strokeStyle=color;g.fillStyle=color;g.lineWidth=size;
  g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(first.x,first.y);
  for(const p of points)g.lineTo(p.x,p.y);
  if(points.length===1)g.lineTo(first.x+.01,first.y);
  if(style==='stitch')g.setLineDash([size*1.8,size*1.65]);
  if(style==='glow'){
    g.shadowColor=color;g.shadowBlur=clamp(size,2,48);g.stroke();
    g.shadowBlur=0;g.globalAlpha*=.68;g.strokeStyle='#ffffff';g.lineWidth=Math.max(1,size*.26);
  }
  if(style==='sparkle'){
    g.lineWidth=Math.max(1,size*.17);
    let carried=size*2;
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],length=Math.hypot(p.x-a.x,p.y-a.y);
      carried+=length;
      if(carried<size*1.7&&i>0)continue;
      carried=0;const r=size*(i%2?.62:1);
      g.beginPath();g.moveTo(p.x-r,p.y);g.lineTo(p.x+r,p.y);
      g.moveTo(p.x,p.y-r);g.lineTo(p.x,p.y+r);g.stroke();
    }
  }else g.stroke();
  g.restore();
}

let vectorDraft=null;
function clearVector(){
  vectorDraft=null;$('vectorControls').hidden=true;
}
function vectorTap(p,local){
  if(!vectorDraft){
    const layer=selectedLayer(),op={...newOp('vector',p),points:[]};
    // A tap on an existing path opens its nodes for editing.
    for(let i=layer.ops.length-1;i>=0;i--){
      const candidate=layer.ops[i];
      if(candidate.type!=='vector')continue;
      const hit=candidate.points.some(point=>{
        const screen=toScreen(point);return Math.hypot(screen.x-local.x,screen.y-local.y)<=15;
      });
      if(hit){Object.assign(op,candidate,{points:candidate.points.map(point=>({...point}))});
        vectorDraft={...toolLayerState(),op,index:i};break;}
    }
    if(!vectorDraft)vectorDraft={...toolLayerState(),op,index:-1};
    if(vectorDraft.index<0)vectorDraft.op.points.push(p);
  }else if(vectorDraft.index<0&&vectorDraft.op.points.length<1000)vectorDraft.op.points.push(p);
  $('vectorControls').hidden=false;
  $('vectorOpen').disabled=vectorDraft.op.points.length<2;
  $('vectorClosed').disabled=vectorDraft.op.points.length<3;
  invalidate();
}
function vectorNodeAt(local){
  return vectorDraft?.op.points.findIndex(point=>{
    const screen=toScreen(point);return Math.hypot(screen.x-local.x,screen.y-local.y)<=15;
  })??-1;
}
function finishVector(closed){
  const state=vectorDraft;
  if(!state||!toolLayerIsCurrent(state)||state.op.points.length<(closed?3:2))return;
  const ops=state.ops.slice(),op={...state.op,closed};
  if(state.index>=0&&layerEditGuard(state.layer)){
    showToast('Clear the selection or alpha lock to edit existing vector nodes.');return;
  }
  if(state.index<0)ops.push(previewEdit(state.layer,op));else ops[state.index]=op;
  clearVector();history();state.layer.ops=ops;changed();
}
function paintVector(g){
  if(!vectorDraft)return;
  const op=vectorDraft.op;
  if(op.points.length>1&&vectorDraft.index<0){
    g.save();transform(g,dpr,position());drawVector(g,op);g.restore();
  }
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
  if(vectorDraft.index>=0&&op.points.length>1){
    const points=op.points.map(toScreen);
    g.strokeStyle='#595959';g.setLineDash([4,3]);g.lineWidth=2;
    if(op.closed)polygonPath(g,points);
    else{g.beginPath();g.moveTo(points[0].x,points[0].y);for(const p of points.slice(1))g.lineTo(p.x,p.y);}
    g.stroke();g.setLineDash([]);
  }
  for(const point of op.points){
    const p=toScreen(point);
    g.fillStyle='#fff';g.strokeStyle='#202020';g.lineWidth=1.5;
    g.fillRect(p.x-4,p.y-4,8,8);g.strokeRect(p.x-4,p.y-4,8,8);
  }
  g.restore();
}
function drawVector(g,op){
  const points=op.points;
  if(points.length<2)return;
  g.save();g.strokeStyle=op.color;g.lineWidth=op.size;g.globalAlpha=op.opacity;
  g.lineCap='round';g.lineJoin='round';
  if(op.closed)polygonPath(g,points);
  else{g.beginPath();g.moveTo(points[0].x,points[0].y);for(const point of points.slice(1))g.lineTo(point.x,point.y);}
  g.stroke();g.restore();
}
function frameGuide(point,start){
  const op=preview;
  if(op?.type!=='frame-cut')return;
  const [a,b]=op.panel;
  const horizontal=Math.abs(point.x-start.x)>=Math.abs(point.y-start.y);
  const gap=op.size;
  op.points=horizontal?
    [{x:a.x,y:clamp(start.y,a.y+gap,b.y-gap),p:1},{x:b.x,y:clamp(start.y,a.y+gap,b.y-gap),p:1}]:
    [{x:clamp(start.x,a.x+gap,b.x-gap),y:a.y,p:1},{x:clamp(start.x,a.x+gap,b.x-gap),y:b.y,p:1}];
}
function newFrame(point){
  const ops=selectedLayer().ops;
  const index=ops.findLastIndex(op=>op.type==='frame'&&op.points.length===2&&
    point.x>Math.min(op.points[0].x,op.points[1].x)&&point.x<Math.max(op.points[0].x,op.points[1].x)&&
    point.y>Math.min(op.points[0].y,op.points[1].y)&&point.y<Math.max(op.points[0].y,op.points[1].y));
  if(index<0)return newOp('frame',point);
  const [a,b]=ops[index].points;
  const topLeft={x:Math.min(a.x,b.x),y:Math.min(a.y,b.y)},bottomRight={x:Math.max(a.x,b.x),y:Math.max(a.y,b.y)};
  for(let i=index+1;i<ops.length;i++){
    if(ops[i].type!=='frame-cut')continue;
    const [a,b]=ops[i].points;
    if(a.y===b.y&&a.x<=point.x&&b.x>=point.x&&a.y>topLeft.y&&a.y<bottomRight.y){
      if(a.y<point.y)topLeft.y=a.y;else bottomRight.y=a.y;
    }else if(a.x===b.x&&a.y<=point.y&&b.y>=point.y&&a.x>topLeft.x&&a.x<bottomRight.x){
      if(a.x<point.x)topLeft.x=a.x;else bottomRight.x=a.x;
    }
  }
  if(bottomRight.x-topLeft.x<4||bottomRight.y-topLeft.y<4)return newOp('frame',point);
  const op=newOp('frame-cut',point);
  op.panel=[topLeft,bottomRight];
  op.size=Math.min(op.size,(bottomRight.x-topLeft.x)/4,(bottomRight.y-topLeft.y)/4);
  return op;
}

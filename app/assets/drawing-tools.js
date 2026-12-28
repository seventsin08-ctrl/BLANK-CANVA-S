'use strict';

let region = null, lassoSelection = null;
const LASSO_MIN_SIZE=10,LASSO_MAX_SIZE=400;

function clearRegion(){
  if(gesture?.type==='lasso'&&gesture.fill)gesture=null;
  region=null;
  lassoSelection=null;
  wandRequest++;
  clearVector();
  if(preview?.type==='transform'||preview?.type==='lasso-move')preview=null;
  $('lassoControls').hidden=true;
  $('transformControls').hidden=true;
  positionSelectionControls();
  invalidate();
}

function regionPoint(op,x,y){
  const [a,b,c,d,e,f]=op.matrix;
  return {x:a*x+c*y+e,y:b*x+d*y+f};
}

function regionCorners(op){
  return [[0,0],[op.w,0],[op.w,op.h],[0,op.h]].map(([x,y])=>regionPoint(op,x,y));
}
function rotatedMatrix(op,angle){
  const [a,b,c,d]=op.matrix,x=op.w/2,y=op.h/2;
  const center=regionPoint(op,x,y),cos=Math.cos(angle),sin=Math.sin(angle);
  const aa=cos*a-sin*b,bb=sin*a+cos*b,cc=cos*c-sin*d,dd=sin*c+cos*d;
  return [aa,bb,cc,dd,center.x-aa*x-cc*y,center.y-bb*x-dd*y];
}
function handleHit(point,local){
  return Math.hypot(point.x-local.x,point.y-local.y)<=19;
}
function rotationHandle(corners){
  const [a,b,c,d]=corners,x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  const dx=x-(c.x+d.x)/2,dy=y-(c.y+d.y)/2,distance=Math.hypot(dx,dy)||1;
  return {x:x+29*dx/distance,y:y+29*dy/distance,anchor:{x,y}};
}
function angleAt(point,center){
  const dx=point.x-center.x,dy=point.y-center.y;
  return Math.hypot(dx,dy)*position().scale>=8?Math.atan2(dy,dx):null;
}
function dragAngle(point){
  const angle=angleAt(point,gesture.pivot);
  if(angle===null)return null;
  gesture.startAngle??=angle;
  return angle-gesture.startAngle;
}
function normalizedAngle(angle){
  return Math.atan2(Math.sin(angle),Math.cos(angle));
}
const regionAngle=op=>Math.atan2(op.matrix[1],op.matrix[0])+(op.flipX?Math.PI:0);

function flipRegion(axis){
  if(!region)return;
  const op=region.op,[a,b,c,d,e,f]=op.matrix;
  if(axis==='x'){
    op.flipX=!op.flipX;
    op.matrix=[-a,-b,c,d,e+a*op.w,f+b*op.w];
  }else op.matrix=[a,b,-c,-d,e+c*op.h,f+d*op.h];
  preview=op;invalidate();
}

function flipLasso(axis){
  const move=lassoSelection?.move;
  if(!move||lassoSelection.busy)return;
  if(axis==='x')move.flipX=!move.flipX;
  else move.flipY=!move.flipY;
  invalidate();
}

function beginRegion(point,local){
  if(region){
    const op=region.op;
    const corners=regionCorners(op).map(toScreen);
    const [a,b,c,d,e,f]=op.matrix,det=a*d-b*c;
    const dx=point.x-e,dy=point.y-f,x=(d*dx-c*dy)/det,y=(a*dy-b*dx)/det;
    const mode=handleHit(rotationHandle(corners),local)?'rotate':
      handleHit(corners[2],local)?'scale':handleHit(corners[3],local)?'skew':
        x>=0&&x<=op.w&&y>=0&&y<=op.h?'move':null;
    if(mode){
      const pivot=regionPoint(op,op.w/2,op.h/2);
      return {type:'transform',mode,original:op.matrix.slice(),start:point,pivot,startAngle:angleAt(point,pivot)};
    }
    clearRegion();
  }
  return {type:'select',start:point,end:point};
}

function dragRegion(point){
  if(gesture.type==='select'){gesture.end=point;return;}
  if(!region)return;
  const op=region.op;
  const dx=point.x-gesture.start.x,dy=point.y-gesture.start.y;
  const [a,b,c,d,e,f]=gesture.original;
  if(gesture.mode==='move')op.matrix=[a,b,c,d,e+dx,f+dy];
  else if(gesture.mode==='rotate'){
    const delta=dragAngle(point);
    if(delta===null)return;
    op.matrix=rotatedMatrix({...op,matrix:gesture.original},delta);
  }else{
    // Resize and skew along the selected object's axes after a rotation.
    const width=Math.hypot(a,b),ux=a/width,uy=b/width;
    const along=dx*ux+dy*uy,across=dy*ux-dx*uy;
    const height=d*ux-c*uy,shear=c*ux+d*uy;
    if(gesture.mode==='scale'){
      const sx=clamp(width+along/op.w,.08,16),sy=Math.sign(height)*clamp(Math.abs(height)+Math.sign(height)*across/op.h,.08,16);
      op.matrix=[ux*sx,uy*sx,ux*shear-uy*sy,uy*shear+ux*sy,e,f];
    }else{
      const s=clamp(shear+along/op.h,-5,5);
      op.matrix=[a,b,ux*s-uy*height,uy*s+ux*height,e,f];
    }
  }
  preview=op;
  setAngleDisplay('regionRotation',regionAngle(op));
}

function makeRegion(a,b){
  const paper=canvasPaper(),fixed=project.surface==='fixed';
  const [left,right]=[Math.min(a.x,b.x),Math.max(a.x,b.x)];
  const [top,bottom]=[Math.min(a.y,b.y),Math.max(a.y,b.y)];
  const x=Math.floor(fixed?clamp(left,0,paper.width):left);
  const y=Math.floor(fixed?clamp(top,0,paper.height):top);
  const w=Math.ceil(fixed?clamp(right,0,paper.width):right)-x;
  const h=Math.ceil(fixed?clamp(bottom,0,paper.height):bottom)-y;
  if(w<2||h<2)return;
  if(w*h>10000000||Math.max(w,h)>4096){showToast('Select a smaller area to transform.');return;}
  const bitmap=makeBuffer(w,h), g=bitmap.getContext('2d');
  const layer=selectedLayer();
  if(!layerCanEdit(layer))return;
  g.translate(-x,-y);renderLayer(g,layer,null);
  const pixels=g.getImageData(0,0,w,h).data;
  let offset=3;
  while(offset<pixels.length&&!pixels[offset])offset+=4;
  if(offset>=pixels.length){showToast('Select artwork on the active layer.');return;}
  region={...toolLayerState(),op:{type:'transform',x,y,w,h,matrix:[1,0,0,1,x,y],bitmap,layerId:layer.id}};
  setAngleDisplay('regionRotation',0);
  $('transformControls').hidden=false;
  positionSelectionControls();
}

function paintRegion(g){
  const fill=gesture?.type==='lasso'?gesture.fill:null;
  if(fill&&!toolLayerIsCurrent(fill.state))return;
  let corners;
  if(region){
    corners=regionCorners(region.op).map(toScreen);
  }else if(gesture?.type==='lasso'||lassoSelection){
    const move=lassoSelection?.move;
    if(move){
      corners=regionCorners({...move,matrix:lassoMatrix(move)}).map(toScreen);
    }else corners=(gesture?.type==='lasso'?lassoOutline(gesture):lassoSelection.points).map(toScreen);
  }else if(gesture?.type==='select'){
    const a=gesture.start,b=gesture.end;
    corners=[a,{x:b.x,y:a.y},b,{x:a.x,y:b.y}].map(toScreen);
  }else return;
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
  if(fill&&project.surface==='fixed'){
    const {width,height}=canvasPaper();
    transform(g,dpr,position());clipToPaper(g,width,height);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  if(lassoSelection?.selection&&!lassoSelection.move){
    const {x,y}=lassoSelection.selection;
    g.save();transform(g,dpr,position());g.globalAlpha=.3;
    g.drawImage(lassoSelection.tint,x,y);g.restore();
  }
  polygonPath(g,corners);
  if(fill&&corners.length>=3){
    g.fillStyle=fill.color;g.globalAlpha=.45;g.fill();g.globalAlpha=1;
  }
  g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
  g.lineWidth=1.5;g.strokeStyle='#181818';g.setLineDash([5,4]);g.stroke();
  if(region){
    g.setLineDash([]);g.fillStyle='#fff';
    const scale=corners[2],skew=corners[3];
    g.beginPath();g.rect(scale.x-6,scale.y-6,12,12);
    g.moveTo(skew.x,skew.y-8);g.lineTo(skew.x+8,skew.y);g.lineTo(skew.x,skew.y+8);
    g.lineTo(skew.x-8,skew.y);g.closePath();
    g.fill();g.stroke();
  }else if(lassoSelection?.move){
    g.setLineDash([]);g.fillStyle='#fff';
    g.beginPath();
    for(const corner of corners)g.rect(corner.x-5,corner.y-5,10,10);
    g.fill();g.stroke();
  }
  if(region||lassoSelection?.move){
    const handle=rotationHandle(corners);
    g.setLineDash([]);g.strokeStyle='#181818';g.fillStyle='#fff';g.lineWidth=1.5;
    g.beginPath();g.moveTo(handle.anchor.x,handle.anchor.y);g.lineTo(handle.x,handle.y);g.stroke();
    g.beginPath();g.arc(handle.x,handle.y,10.5,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.arc(handle.x,handle.y,5,-Math.PI*.86,Math.PI*.23);g.stroke();
    g.beginPath();g.moveTo(handle.x+2,handle.y-.5);g.lineTo(handle.x+4,handle.y+3.4);
    g.lineTo(handle.x+8,handle.y+2);g.stroke();
  }
  g.restore();
}

function blobSource(blob){
  return new Promise((resolve,reject)=>{
    if(!blob){reject(new Error('Could not encode pixels'));return;}
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
function rasterSource(bitmap){
  return new Promise(resolve=>bitmap.toBlob(resolve)).then(blobSource);
}

async function applyRegion(){
  const current=region;
  if(!current)return;
  if(!toolLayerIsCurrent(current)){clearRegion();showToast('The layer changed. Select the area again.');return;}
  const {bitmap,flipX,...op}=current.op;
  clearRegion();
  if(op.matrix.every((value,i)=>Math.abs(value-[1,0,0,1,op.x,op.y][i])<1e-8))return;
  const {layer,ops}=current;
  try{
    op.src=await rasterSource(bitmap);
    await getBitmap(op.src).decode();
    if(!toolLayerIsCurrent(current)){
      showToast('The layer changed. Select the area again.');return;
    }
    history();layer.ops=editLayerOps(layer,[op]);changed();
  }catch{showToast('Could not apply the transform.');}
}

// Reuse native-size paper caches when they contain the exact pixels used for export.
function bucketSource(item,x,y,w,h,background){
  const source=makeBuffer(w,h),g=source.getContext('2d',{willReadFrequently:true});
  if(item.surface==='fixed'&&w*h<=2300000){
    if(needsLayerComposite(item.layers))compositeArtwork(source,item,[x,y,x+w,y+h],1,background,makeBuffer(1,1));
    else{g.fillStyle=background;g.fillRect(0,0,w,h);drawPaperLayers(g,false);}
  }else compositeArtwork(source,item,[x,y,x+w,y+h],1,background,makeBuffer(1,1));
  return g;
}

function bucketPixels(pixels,w,h,seed,color){
  const packed=new Uint32Array(pixels.buffer);
  const target=packed[seed];
  let index=0;
  while(index<packed.length&&packed[index]===target)index++;
  if(index===packed.length)return {x:0,y:0,w,h};

  const start=seed*4,red=pixels[start],green=pixels[start+1],blue=pixels[start+2];
  const {visited,minX,maxX,minY,maxY,count}=connectedMask(w,h,[seed],i=>
    packed[i]===target||
    Math.abs(pixels[i*4]-red)<=32&&Math.abs(pixels[i*4+1]-green)<=32&&Math.abs(pixels[i*4+2]-blue)<=32);
  const fw=maxX-minX+1,fh=maxY-minY+1,result={x:minX,y:minY,w:fw,h:fh};
  if(count===fw*fh)return result;
  const data=new Uint8ClampedArray(fw*fh*4),output=new Uint32Array(data.buffer);
  const rgba=new Uint8Array([parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16),255]);
  const ink=new Uint32Array(rgba.buffer)[0];
  for(let row=0;row<fh;row++){
    const source=(row+minY)*w+minX, offset=row*fw;
    for(let col=0;col<fw;col++)if(visited[source+col])output[offset+col]=ink;
  }
  return {...result,data};
}

function runRasterWorker(code,job){
  if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return Promise.reject();
  // Android embeds the studio in a network-blocked page, so the worker source is local.
  const source=URL.createObjectURL(new Blob([connectedMask.toString(),code],{type:'text/javascript'}));
  return new Promise((resolve,reject)=>{
    let worker,timer;
    const finish=(callback,value)=>{
      clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(source);callback(value);
    };
    try{
      worker=new Worker(source);
      worker.onmessage=event=>event.data?.failed ? finish(reject) : finish(resolve,event.data);
      worker.onerror=worker.onmessageerror=()=>finish(reject);
      timer=setTimeout(()=>finish(reject),8000);
      const {data,transfer}=job();
      worker.postMessage(data,transfer);
    }catch(error){finish(reject,error);}
  });
}

function runBucketWorker(readPixels,w,h,seed,color){
  return runRasterWorker(bucketPixels.toString()+`
    onmessage=async({data:[pixels,w,h,seed,color]})=>{
      try{
        const {data,...result}=bucketPixels(pixels,w,h,seed,color);
        if(data){
          const out=new OffscreenCanvas(result.w,result.h);
          out.getContext('2d').putImageData(new ImageData(data,result.w,result.h),0,0);
          result.blob=await out.convertToBlob();
        }
        postMessage(result);
      }catch{postMessage({failed:true});}
    };
  `,()=>{
    const pixels=readPixels();
    return {data:[pixels,w,h,seed,color],transfer:[pixels.buffer]};
  });
}

async function loadArtworkImages(layers){
  const pending=new Set();
  for(const layer of layers)for(const op of layer.ops)for(const src of [op.src,op.guard?.mask?.src]){
    if(!src)continue;
    const image=getBitmap(src);
    if(!image.complete)pending.add(image);
  }
  if(pending.size)await Promise.allSettled([...pending].map(image=>image.decode()));
}

let fillInProgress=false;
async function fillAt(point){
  if(fillInProgress)return;
  const item=project,layer=selectedLayer(),fillColor=color,background=paperColor();
  if(!layerCanEdit(layer))return;
  const [x,y,right,bottom]=exportBounds(item).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const w=right-x,h=bottom-y,px=Math.floor(point.x)-x,py=Math.floor(point.y)-y;
  if(px<0||py<0||px>=w||py>=h){showToast('Tap inside the artwork bounds to fill.');return;}
  if(w*h>10000000||Math.max(w,h)>4096){showToast('This artwork is too large to fill at once.');return;}
  if(!item.layers.some(l=>l.visible&&l.opacity>0&&(l.sample||l.ops.length))){
    history();layer.ops=editLayerOps(layer,[filledRectangle(x,y,w,h,fillColor)]);changed();return;
  }
  const scene=()=>item.layers.flatMap(l=>[l.id,l.ops,l.visible,l.opacity,l.blend,l.clip,l.tone,l.filter]);
  const signature=scene();
  const {width:paperWidth,height:paperHeight}=item.paper,surface=item.surface,guard=layerEditGuard(layer);
  const current=()=>project===item&&selectedLayer()===layer&&layer.visible&&layerCanEdit(layer)&&layerEditGuard(layer)?.mask===guard?.mask&&Boolean(layer.alphaLock)===Boolean(guard?.alpha)&&sameSignature(signature,scene())&&
    item.paper.width===paperWidth&&item.paper.height===paperHeight&&
    item.surface===surface&&paperColor()===background;
  fillInProgress=true;
  try{
    await loadArtworkImages(item.layers.filter(l=>l.visible));
    if(!current())return;
    const source=bucketSource(item,x,y,w,h,background),seed=py*w+px;
    let pixels;
    const readPixels=()=>{
      if(!pixels?.buffer.byteLength)pixels=source.getImageData(0,0,w,h).data;
      return pixels;
    };
    let result;
    try{result=await runBucketWorker(readPixels,w,h,seed,fillColor);}
    catch{
      if(!current())return;
      result=bucketPixels(readPixels(),w,h,seed,fillColor);
    }
    const left=x+result.x,top=y+result.y;
    let op;
    if(result.blob||result.data){
      let src;
      if(result.blob)src=await blobSource(result.blob);
      else{
        const out=makeBuffer(result.w,result.h);
        out.getContext('2d').putImageData(new ImageData(result.data,result.w,result.h),0,0);
        src=await rasterSource(out);
      }
      await getBitmap(src).decode();
      op={type:'image',src,x:left,y:top,w:result.w,h:result.h};
    }else op=filledRectangle(left,top,result.w,result.h,fillColor);
    if(!current()){showToast('The canvas changed. Tap again to fill.');return;}
    history();layer.ops=editLayerOps(layer,[op]);changed();
  }catch{showToast('Could not fill this area.');}
  finally{fillInProgress=false;}
}

function savedPalettes(){
  try{return JSON.parse(activePref('swatchPalettes'))??[];}catch{return [];}
}

function savePalettes(palettes){
  const data=JSON.stringify(palettes);
  if(activePref('swatchPalettes',data)===data)return true;
  showToast('Could not save palettes on this device.');return false;
}

function showPalettes(){
  const palettes=savedPalettes();
  const list=palettes.map(item=>button(item.name+' · '+item.colors.length+' colors',()=>openPalette(item),'palette'));
  if(palettes.length<32)list.push(button('New palette',()=>editPalette({id:id(),name:'',colors:[color]}),'plus'));
  dialog('Saved palettes',list);
}

function openPalette(item){
  const swatches=document.createElement('div');swatches.className='palette focus-palette';
  for(const hex of item.colors){
    addSwatch(swatches,hex,hex.toUpperCase(),()=>{showToast('Using '+item.name);closeDialog();});
  }
  dialog(item.name,[swatches,button('Edit palette',()=>editPalette(item),'sliders'),button('All palettes',showPalettes,'back')]);
}

function editPalette(item){
  const name=document.createElement('input');name.type='text';name.maxLength=36;name.value=item.name;
  name.setAttribute('aria-label','Palette name');
  const input=document.createElement('input');input.type='color';input.value=color;
  input.setAttribute('aria-label','Add a custom color');
  const colors=item.colors.slice();
  const swatches=document.createElement('div');swatches.className='palette focus-palette';
  const redraw=()=>{
    swatches.replaceChildren();
    colors.forEach((hex,index)=>{
      const remove=button('',()=>{colors.splice(index,1);redraw();},null,'');
      remove.title='Remove '+hex.toUpperCase();remove.setAttribute('aria-label',remove.title);
      const chip=document.createElement('i');chip.style.setProperty('--swatch',hex);
      remove.append(chip);swatches.append(remove);
    });
  };
  const add=hex=>{
    if(colors.includes(hex)){showToast('This color is already in the palette.');return;}
    if(colors.length>=24){showToast('A palette can hold 24 colors.');return;}
    colors.push(hex);redraw();
  };
  const actions=[
    formField('Palette name',name),swatches,
    button('Add current color',()=>add(color),'plus'),
    formField('Custom color',input),button('Add custom color',()=>add(input.value),'plus'),
    button('Save palette',()=>{
      const title=name.value.trim();
      if(!title||!colors.length){showToast('Enter a name and add at least one color.');return;}
      const next={...item,name:title,colors:colors.slice()};
      const palettes=savedPalettes();
      const index=palettes.findIndex(palette=>palette.id===item.id);
      if(index<0)palettes.push(next);else palettes[index]=next;
      if(savePalettes(palettes)){openPalette(next);showToast('Palette saved.');}
    },'check','primary'),
    button('All palettes',showPalettes,'back')
  ];
  if(item.name)actions.push(button('Delete palette',()=>confirmAction('Delete this palette?',item.name+' will be removed from saved palettes.','Delete palette',()=>{
    if(savePalettes(savedPalettes().filter(palette=>palette.id!==item.id)))showPalettes();
  }),'close'));
  redraw();dialog(item.name?'Edit palette':'New palette',actions);
}

// Follow continuous scanlines so large filled areas do not need a queue entry for every pixel.
function connectedMask(w,h,stack,eligible,diagonal=false){
  const visited=new Uint8Array(w*h);
  const matches=i=>!visited[i]&&eligible(i);
  let minX=w,maxX=-1,minY=h,maxY=-1,count=0;
  while(stack.length){
    const at=stack.pop();
    if(!matches(at))continue;
    const row=Math.floor(at/w),rowStart=row*w,rowEnd=rowStart+w-1;
    let first=at,last=at;
    while(first>rowStart&&matches(first-1))first--;
    while(last<rowEnd&&matches(last+1))last++;
    visited.fill(1,first,last+1);count+=last-first+1;
    minX=Math.min(minX,first-rowStart);maxX=Math.max(maxX,last-rowStart);
    minY=Math.min(minY,row);maxY=Math.max(maxY,row);
    const start=diagonal?Math.max(rowStart,first-1):first;
    const end=diagonal?Math.min(rowEnd,last+1):last;
    let above=false,below=false;
    for(let i=start;i<=end;i++){
      const up=row>0&&matches(i-w),down=row<h-1&&matches(i+w);
      if(up&&!above)stack.push(i-w);
      if(down&&!below)stack.push(i+w);
      above=up;below=down;
    }
  }
  return {visited,minX,maxX,minY,maxY,count};
}

function polygonPath(g,points,x=0,y=0){
  g.beginPath();g.moveTo(points[0].x-x,points[0].y-y);
  for(let i=1;i<points.length;i++)g.lineTo(points[i].x-x,points[i].y-y);
  g.closePath();
}

function filledShape(points,color){
  return {type:'shape-fill',points:points.map(({x,y})=>({x,y})),color};
}
function filledRectangle(x,y,w,h,color){
  return filledShape([{x,y},{x:x+w,y},{x:x+w,y:y+h},{x,y:y+h}],color);
}

function beginLassoFill(point,time){
  const strength=lassoFillStrength();
  const realtime=strength?beginRealtimeStroke(point,time,strength,position().scale):null;
  return {state:toolLayerState(),color,realtime};
}
function appendLassoSample({points,fill},point,time,minDistance){
  const realtime=fill?.realtime;
  if(realtime){
    if(point.x===realtime.raw.x&&point.y===realtime.raw.y)return;
    point=sampleRealtimeStroke(realtime,point,time);
    const corner=realtime.corner,last=points.at(-1);
    if(corner&&Math.hypot(corner.x-last.x,corner.y-last.y)>.24/realtime.viewScale)points.push(corner);
  }
  const last=points.at(-1);
  if(Math.hypot(point.x-last.x,point.y-last.y)>=minDistance)points.push(point);
}
function lassoOutline({points,fill},endpoint){
  const realtime=fill?.realtime;
  if(!realtime)return endpoint?[...points,endpoint]:points;
  // Keep the closing edge at the last position shown in the live preview.
  return [...points,...realtimeStrokeTail(points,realtime.raw,realtime.viewScale)];
}

function lassoBounds(points){
  if(points.length<3)return null;
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const {x,y} of points){
    bounds[0]=Math.min(bounds[0],Math.floor(x));bounds[1]=Math.min(bounds[1],Math.floor(y));
    bounds[2]=Math.max(bounds[2],Math.ceil(x));bounds[3]=Math.max(bounds[3],Math.ceil(y));
  }
  if(bounds[2]-bounds[0]<2||bounds[3]-bounds[1]<2)return null;
  if(project.surface==='fixed'){
    const {width,height}=canvasPaper();
    if(bounds[2]<=0||bounds[3]<=0||bounds[0]>=width||bounds[1]>=height)return null;
  }
  return bounds;
}
function selectLasso(points){
  const bounds=lassoBounds(points);
  if(!bounds)return;
  lassoSelection={...toolLayerState(),points,bounds};
  updateLassoControls();
}
function fillLassoOutline({state,color},points){
  if(!toolLayerIsCurrent(state)||!lassoBounds(points))return;
  const a=points[0];
  let dx=0,dy=0,lengthSquared=0;
  for(const p of points){
    const x=p.x-a.x,y=p.y-a.y,distance=x*x+y*y;
    if(distance>lengthSquared){dx=x;dy=y;lengthSquared=distance;}
  }
  // Treat subpixel wobble along a straight drag as part of the line.
  const minCross=Math.sqrt(lengthSquared)*1.25/position().scale;
  if(!points.some(p=>Math.abs(dx*(p.y-a.y)-dy*(p.x-a.x))>minCross))return;
  appendLassoOps(state,filledShape(points,color));
}
function updateLassoControls(){
  const panel=$('lassoControls'),state=lassoSelection;
  panel.hidden=!state;
  if(!state)return;
  panel.setAttribute('aria-label',state.selection?'Magic wand selection':'Lasso selection');
  panel.classList.toggle('placing',Boolean(state.move));
  positionSelectionControls();
  panel.setAttribute('aria-busy',String(Boolean(state.busy)));
  for(const control of panel.querySelectorAll('button:not(#cancelLasso),input'))
    control.disabled=Boolean(state.busy);
  if(state.move){
    $('lassoPlacementHint').textContent=state.move.turning?'Drag to turn · Corners resize':'Drag to move · Corners resize';
    setAngleDisplay('lassoRotation',state.move.angle);
    setLassoSizeDisplay(state.move.scale);
  }
}
function lassoCurrent(state){
  return lassoSelection===state&&toolLayerIsCurrent(state);
}

function makeLassoRaster(state){
  const {item,layer,points,bounds}=state;
  const [x,y,right,bottom]=exportBounds({...item,layers:[layer]}).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const w=right-x,h=bottom-y;
  if(w*h>10000000||Math.max(w,h)>4096)throw new Error('This layer is too large to select at once.');
  const left=Math.max(x,bounds[0]),top=Math.max(y,bounds[1]);
  const sw=Math.min(right,bounds[2])-left,sh=Math.min(bottom,bounds[3])-top;
  if(sw<=0||sh<=0)return null;
  const stencil=makeBuffer(sw,sh),shape=stencil.getContext('2d',{willReadFrequently:true});
  polygonPath(shape,points,left,top);shape.fill();
  const cached=activePaperLayer.get(layer.id);
  const exact=state.surface==='fixed'&&cached?.width===w&&cached.height===h&&cached.ops===layer.ops&&
    sameSignature(cached.signature,[layer.sample,item.paper.width,item.paper.height])&&!rasterHasNewImages(cached);
  const raster=exact?cached:makeBuffer(w,h);
  if(!exact){
    const g=raster.getContext('2d',{willReadFrequently:true});
    g.translate(-x,-y);renderLayer(g,layer,null);
  }
  return {raster,stencil,exact,dimensions:{x,y,w,h,left,top,sw,sh}};
}

function readLassoRaster(source){
  const {raster,stencil,dimensions}=source;
  const {w,h,sw,sh}=dimensions;
  return {...dimensions,pixels:raster.getContext('2d').getImageData(0,0,w,h).data,
    enclosed:stencil.getContext('2d').getImageData(0,0,sw,sh).data};
}

function releaseLassoRaster(source){
  source.stencil.width=1;
  if(!source.exact)source.raster.width=1;
}

function extractLassoPixels(source,wantInk,wantMask){
  const {x,y,w,h,left,top,sw,sh,pixels,enclosed}=source;
  const eligible=i=>pixels[i*4+3]>0;
  const seeds=[];
  for(let row=0;row<sh;row++){
    let previous=false;
    for(let col=0;col<sw;col++){
      const i=(row+top-y)*w+col+left-x;
      const inside=enclosed[(row*sw+col)*4+3]>0&&eligible(i);
      if(inside&&!previous)seeds.push(i);
      previous=inside;
    }
  }
  if(!seeds.length)return null;
  const {visited,minX,maxX,minY,maxY,count}=connectedMask(w,h,seeds,eligible,true);
  const dw=maxX-minX+1,dh=maxY-minY+1;
  const copy=wantInk?new Uint8ClampedArray(dw*dh*4):null;
  const erase=wantMask?new Uint8ClampedArray(dw*dh*4):null;
  const packed=new Uint32Array(pixels.buffer);
  const copied=copy&&new Uint32Array(copy.buffer),removed=erase&&new Uint32Array(erase.buffer);
  if(count===dw*dh){
    if(copied)for(let row=0;row<dh;row++){
      const start=(row+minY)*w+minX;
      copied.set(packed.subarray(start,start+dw),row*dw);
    }
    removed?.fill(0xffffffff);
  }else for(let row=0;row<dh;row++)for(let col=0;col<dw;col++){
    const from=(row+minY)*w+minX+col,target=row*dw+col;
    if(!visited[from])continue;
    if(copied)copied[target]=packed[from];
    if(removed)removed[target]=0xffffffff;
  }
  return {copy,erase,x:x+minX,y:y+minY,w:dw,h:dh};
}

function lassoBitmap(data,w,h){
  if(!data)return null;
  const bitmap=makeBuffer(w,h);
  bitmap.getContext('2d').putImageData(new ImageData(data,w,h),0,0);
  return bitmap;
}
function lassoPixels(state,wantInk,wantMask){
  const source=makeLassoRaster(state);
  if(!source)return null;
  try{
    const result=extractLassoPixels(readLassoRaster(source),wantInk,wantMask);
    if(!result)return null;
    const {copy,erase,x,y,w,h}=result;
    return {bitmap:lassoBitmap(copy,w,h),mask:lassoBitmap(erase,w,h),x,y,w,h};
  }finally{releaseLassoRaster(source);}
}

async function lassoCopyPixels(state){
  const source=makeLassoRaster(state);
  if(!source)return null;
  const {dimensions}=source;
  try{
    if(dimensions.w*dimensions.h>450000&&typeof createImageBitmap==='function'&&
      typeof Worker==='function'&&typeof OffscreenCanvas==='function'){
      let snapshot,outline;
      try{
        snapshot=await createImageBitmap(source.raster);
        if(!lassoCurrent(state))return null;
        outline=await createImageBitmap(source.stencil);
        if(!lassoCurrent(state))return null;
        return await runRasterWorker(extractLassoPixels.toString()+`
          function pixelsFrom(image){
            const {width,height}=image,canvas=new OffscreenCanvas(width,height);
            const g=canvas.getContext('2d',{willReadFrequently:true});
            g.drawImage(image,0,0);image.close();
            return g.getImageData(0,0,width,height).data;
          }
          onmessage=async({data:{snapshot,outline,dimensions}})=>{
            try{
              const result=extractLassoPixels({...dimensions,pixels:pixelsFrom(snapshot),enclosed:pixelsFrom(outline)},true,false);
              if(!result){postMessage(null);return;}
              const {copy,x,y,w,h}=result;
              const bitmap=new OffscreenCanvas(w,h);
              bitmap.getContext('2d').putImageData(new ImageData(copy,w,h),0,0);
              postMessage({blob:await bitmap.convertToBlob(),x,y,w,h});
            }catch{postMessage({failed:true});}
          };
        `,()=>({data:{snapshot,outline,dimensions},transfer:[snapshot,outline]}));
      }catch{if(!lassoCurrent(state))return null;}
      finally{snapshot?.close();outline?.close();}
    }
    const result=extractLassoPixels(readLassoRaster(source),true,false);
    if(!result)return null;
    const {copy,x,y,w,h}=result;
    return {bitmap:lassoBitmap(copy,w,h),x,y,w,h};
  }finally{releaseLassoRaster(source);}
}

function appendLassoOps(state,...ops){
  clearRegion();history();state.layer.ops=editLayerOps(state.layer,ops);changed();
}
async function encodeLassoBitmap(bitmap,type,x,y){
  const src=await rasterSource(bitmap);
  await getBitmap(src).decode();
  return {type,src,x,y,w:bitmap.width,h:bitmap.height};
}
function lassoMatrix(move,dx=move.dx,dy=move.dy){
  const {x,y,w,h,angle,scale=1}=move;
  const cos=Math.cos(angle),sin=Math.sin(angle),cx=w/2,cy=h/2;
  const sx=move.flipX?-scale:scale,sy=move.flipY?-scale:scale;
  const a=cos*sx,b=sin*sx,c=-sin*sy,d=cos*sy;
  return [a,b,c,d,x+dx+cx-a*cx-c*cy,y+dy+cy-b*cx-d*cy];
}
function beginLassoPlacement(point,local){
  const move=lassoSelection.move;
  const {dx,dy,angle,scale}=move;
  const corners=regionCorners({...move,matrix:lassoMatrix(move)});
  const screenCorners=corners.map(toScreen),turn=rotationHandle(screenCorners);
  const pivot={x:move.x+dx+move.w/2,y:move.y+dy+move.h/2};
  const drag={type:'lasso-move',start:point,dx,dy,angle,scale,pivot};
  const distance=c=>Math.hypot(c.x-local.x,c.y-local.y);
  const nearest=screenCorners.reduce((best,c,i)=>distance(c)<distance(screenCorners[best])?i:best,0);
  const turnDistance=distance(turn),cornerDistance=distance(screenCorners[nearest]);
  if(cornerDistance<=19&&cornerDistance<turnDistance){
    const anchor=corners[(nearest+2)%4];
    return {...drag,mode:'resize',anchor,diagonal:{x:corners[nearest].x-anchor.x,y:corners[nearest].y-anchor.y}};
  }
  if(move.turning||turnDistance<=19)return {...drag,mode:'rotate',startAngle:angleAt(point,pivot)};
  return {...drag,mode:'move'};
}

function placeLassoOffset(state,dx,dy){
  const move=state.move;
  if(state.surface==='fixed'){
    const corners=regionCorners({...move,matrix:lassoMatrix(move,0,0)}),paper=canvasPaper();
    const x=corners.map(p=>p.x),y=corners.map(p=>p.y);
    // Keep a small reachable part of the selection on fixed paper.
    const inset=Math.min(.5,move.w*move.scale/4,move.h*move.scale/4);
    dx=clamp(dx,inset-Math.max(...x),paper.width-inset-Math.min(...x));
    dy=clamp(dy,inset-Math.max(...y),paper.height-inset-Math.min(...y));
  }
  Object.assign(move,{dx,dy});
}

function setLassoSizeDisplay(scale){
  const percent=Math.round(scale*100),input=$('lassoSize');
  input.value=percent;
  input.setAttribute('aria-valuetext',percent+' percent');
  $('lassoSizeValue').value=percent+'%';
}

function setLassoSizeFromInput(){
  const move=lassoSelection?.move;
  if(!move||lassoSelection.busy)return;
  move.scale=Number($('lassoSize').value)/100;
  setLassoSizeDisplay(move.scale);
  invalidate();
}

function dragLasso(point){
  const state=lassoSelection,move=state.move;
  if(gesture.mode==='rotate'){
    const delta=dragAngle(point);
    if(delta!==null){
      move.angle=normalizedAngle(gesture.angle+delta);
      setAngleDisplay('lassoRotation',move.angle);
    }
    return;
  }
  const dx=point.x-gesture.start.x,dy=point.y-gesture.start.y;
  if(gesture.mode==='resize'){
    const {anchor,pivot,diagonal,scale}=gesture;
    const projected=(dx*diagonal.x+dy*diagonal.y)/(diagonal.x**2+diagonal.y**2);
    move.scale=clamp(scale*(1+projected),LASSO_MIN_SIZE/100,LASSO_MAX_SIZE/100);
    const shift=1-move.scale/scale;
    placeLassoOffset(state,gesture.dx+(anchor.x-pivot.x)*shift,gesture.dy+(anchor.y-pivot.y)*shift);
    setLassoSizeDisplay(move.scale);
    return;
  }
  placeLassoOffset(state,gesture.dx+dx,gesture.dy+dy);
}
function restoreSelectionDrag(){
  if(gesture.type==='lasso-move'&&lassoSelection?.move){
    const {dx,dy,angle,scale}=gesture;
    Object.assign(lassoSelection.move,{dx,dy,angle,scale});
    setAngleDisplay('lassoRotation',angle);
    setLassoSizeDisplay(scale);
  }else if(gesture.type==='transform'&&region){
    region.op.matrix=gesture.original;
    setAngleDisplay('regionRotation',regionAngle(region.op));
  }
}
function setAngleDisplay(id,angle){
  const input=$(id).querySelector('input'),display=$(id).querySelector('output');
  const degrees=Math.round(normalizedAngle(angle)*180/Math.PI);
  input.value=degrees;
  input.setAttribute('aria-valuetext',degrees+' degrees');
  display.value=degrees+'°';
}
function setupAngleControls(id,read,apply){
  const wrap=$(id),input=range(-180,180,0),output=document.createElement('output');
  input.id=id+'Angle';input.setAttribute('aria-label','Selection angle');
  output.setAttribute('for',input.id);output.setAttribute('aria-hidden','true');
  const set=value=>{
    if(read()===null)return;
    const angle=normalizedAngle(value);
    apply(angle);setAngleDisplay(id,angle);invalidate();
  };
  input.oninput=()=>set(Number(input.value)*Math.PI/180);
  const turn=(label,icon,increment)=>{
    const control=iconButton(label,icon,null);
    bindSelectionTap(control,()=>set(read()+increment));
    return control;
  };
  wrap.append(turn('Rotate left 90 degrees','undo',-Math.PI/2),formField('',input),turn('Rotate right 90 degrees','redo',Math.PI/2));
  wrap.querySelector('label').append(output);
  setAngleDisplay(id,0);
}
function bindSelectionTap(control,activate){
  let tap;
  // WebView can suppress a synthesized click immediately after a canvas gesture.
  control.onpointerdown=event=>{
    if(event.pointerType==='touch'&&event.isPrimary)tap={id:event.pointerId,x:event.clientX,y:event.clientY};
  };
  control.onpointercancel=()=>{tap=null;};
  control.onpointerup=event=>{
    if(tap?.id!==event.pointerId)return;
    const down=tap;tap=null;
    const {clientX:x,clientY:y}=event;
    if(!control.disabled&&Math.hypot(x-down.x,y-down.y)<=TOUCH_TAP_SLOP&&
      control.contains(document.elementFromPoint(x,y)))activate();
  };
  control.onclick=event=>{
    const touch=event.pointerType?event.pointerType==='touch':event.sourceCapabilities?.firesTouchEvents;
    if((!event.detail||!touch)&&!control.disabled)activate();
  };
}
async function lassoAction(action){
  const state=lassoSelection;
  if(!state||state.busy)return;
  if(!lassoCurrent(state)){clearRegion();showToast('The layer changed. Draw the outline again.');return;}
  if(action==='fill'&&!state.selection){
    appendLassoOps(state,filledShape(state.points,color));return;
  }
  if(action==='place'){
    const move=state.move;
    if(!move)return;
    if(Math.abs(move.dx)<1e-8&&Math.abs(move.dy)<1e-8&&!move.flipX&&!move.flipY&&move.scale===1&&Math.abs(move.angle)<1e-8){clearRegion();return;}
  }
  state.busy=true;updateLassoControls();
  try{
    await loadArtworkImages([state.layer]);
    if(!lassoCurrent(state))return;
    const pixels=state.move??state.selection??(action==='copy'?await lassoCopyPixels(state):lassoPixels(state,action!=='delete',true));
    if(!lassoCurrent(state))return;
    if(!pixels){showToast('Draw around artwork on the active layer, or use Fill.');return;}
    const {x,y,w,h,bitmap,mask}=pixels;
    if(action==='fill'){
      const fill=makeBuffer(w,h),g=fill.getContext('2d');
      g.drawImage(mask,0,0);g.globalCompositeOperation='source-in';
      g.fillStyle=color;g.fillRect(0,0,w,h);
      const placed=await encodeLassoBitmap(fill,'image',x,y);
      if(lassoCurrent(state))appendLassoOps(state,placed);
      return;
    }
    if(pixels.hasInk===false){showToast('This area is empty. Use Fill to color it.');return;}
    if(['move','resize','rotate'].includes(action)){
      state.move={...pixels,dx:0,dy:0,angle:0,scale:1,turning:action==='rotate'};
      preview={type:'lasso-move',move:state.move,layerId:state.layer.id};
      invalidate();return;
    }
    if(action==='copy'){
      const paper=canvasPaper(),fixed=state.surface==='fixed';
      const dx=fixed?clamp(24,-x,paper.width-x-w):24,dy=fixed?clamp(24,-y,paper.height-y-h):24;
      const src=pixels.blob?await blobSource(pixels.blob):await rasterSource(bitmap);
      if(!lassoCurrent(state))return;
      await getBitmap(src).decode();
      if(!lassoCurrent(state))return;
      const copy={type:'image',src,x:x+dx,y:y+dy,w,h};
      addLayer(makeLayer(state.layer.name+' copy',{opacity:state.layer.opacity,blend:state.layer.blend,ops:[copy]}));
      showToast('Connected artwork copied to a new layer.');return;
    }
    const erase=await encodeLassoBitmap(mask,'erase-mask',x,y);
    if(!lassoCurrent(state))return;
    if(action==='delete'){appendLassoOps(state,erase);return;}
    const placed=await encodeLassoBitmap(bitmap,'image',x+pixels.dx,y+pixels.dy);
    if(pixels.flipX||pixels.flipY||pixels.scale!==1||Math.abs(pixels.angle)>=1e-8)placed.matrix=lassoMatrix(pixels);
    if(lassoCurrent(state))appendLassoOps(state,erase,placed);
  }catch(error){
    if(lassoCurrent(state))showToast(error.message==='This layer is too large to select at once.'?
      error.message:'Could not apply this selection.');
  }finally{
    state.busy=false;updateLassoControls();
  }
}

function saveCustomBrush(key,preset){
  const data=JSON.stringify({...customBrushes,[key]:preset});
  if(activePref('customBrushes',data)!==data){showToast('Could not save the custom brush.');return;}
  customBrushes[key]=preset;refreshShortcutLayouts();chooseBrush(key);showToast('Brush saved to your gallery.');
}

function editCustomBrush(key){
  const profile=configBrush(key??brush),base=profile.base??brush;
  const name=document.createElement('input');
  name.type='text';name.maxLength=80;name.value=key?profile.name:'';
  name.setAttribute('aria-label','Brush name');
  const rough=range(0,100,profile.rough??0);
  rough.setAttribute('aria-label','Brush roughness');
  const roughValue=document.createElement('output');
  const useTip=document.createElement('input');useTip.type='checkbox';useTip.checked=validBrushTip(profile.tip);
  const pixels=(useTip.checked?profile.tip:'0'.repeat(256)).split('');
  const grid=makeBuffer(192,192);
  grid.className='pixel-tip-grid';grid.tabIndex=0;
  grid.setAttribute('aria-label','Draw a 16 by 16 pixel brush tip. Use arrow keys and Space to edit a pixel.');
  const sample=makeBuffer(112,42);sample.className='custom-brush-sample';
  sample.setAttribute('aria-label','Custom brush stroke preview');
  const editor=document.createElement('div');editor.className='pixel-tip-editor';
  editor.append(grid,button('Clear pixels',()=>{pixels.fill('0');redraw();},'eraser'));
  let cursor=0,paintValue=null;
  function redraw(){
    editor.hidden=!useTip.checked;
    roughValue.value=rough.value+'%';
    const tip=useTip.checked?pixels.join(''):undefined;
    paintBrushSample(sample,base,inkSize,opacity,color,{...profile,base,tip,rough:Number(rough.value)});
    if(!useTip.checked)return;
    const g=grid.getContext('2d');
    g.fillStyle='#f7f7f7';g.fillRect(0,0,192,192);
    for(let i=0;i<pixels.length;i++){
      g.fillStyle=pixels[i]==='1'?'#222222':'#eeeeee';
      g.fillRect(i%16*12,Math.floor(i/16)*12,11,11);
    }
    g.strokeStyle='#595959';g.lineWidth=2;
    g.strokeRect(cursor%16*12+1,Math.floor(cursor/16)*12+1,9,9);
  }
  function moveCursor(event){
    const rect=grid.getBoundingClientRect();
    const x=clamp(Math.floor(16*(event.clientX-rect.left)/rect.width),0,15);
    const y=clamp(Math.floor(16*(event.clientY-rect.top)/rect.height),0,15);
    cursor=y*16+x;
  }
  grid.onpointerdown=event=>{
    if(event.button!==0)return;
    grid.setPointerCapture(event.pointerId);moveCursor(event);
    paintValue=pixels[cursor]==='1'?'0':'1';pixels[cursor]=paintValue;redraw();
  };
  grid.onpointermove=event=>{if(paintValue!==null){moveCursor(event);pixels[cursor]=paintValue;redraw();}};
  grid.onpointerup=grid.onpointercancel=grid.onlostpointercapture=()=>{paintValue=null;};
  grid.onkeydown=event=>{
    const offsets={ArrowUp:-16,ArrowDown:16,ArrowLeft:-1,ArrowRight:1};
    if(Object.hasOwn(offsets,event.key))cursor=clamp(cursor+offsets[event.key],0,255);
    else if(event.key===' ')pixels[cursor]=pixels[cursor]==='1'?'0':'1';
    else return;
    event.preventDefault();redraw();
  };
  rough.oninput=useTip.onchange=redraw;
  const save=button('Save brush',()=>{
    const title=name.value.trim(),tip=useTip.checked?pixels.join(''):undefined;
    if(!title){showToast('Enter a brush name.');name.focus();return;}
    if(useTip.checked&&!validBrushTip(tip)){showToast('Paint at least one pixel or turn off the custom tip.');return;}
    const brushKey=key??id();
    const preset={name:title,desc:'Custom brush',icon:profile.icon,base,size:inkSize,opacity,rough:Number(rough.value),tip};
    saveCustomBrush(brushKey,preset);
  },'check','primary');
  dialog(key?'Edit custom brush':'Create custom brush',[
    formField('Brush name',name),formField('Roughness',rough),roughValue,
    formField('Use a pixel tip',useTip),editor,sample,save
  ]);
  redraw();
}

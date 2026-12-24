'use strict';

let region = null, lassoSelection = null;

function clearRegion(){
  region=null;
  lassoSelection=null;
  wandRequest++;
  clearVector();
  if(preview?.type==='transform'||preview?.type==='lasso-move')preview=null;
  $('lassoControls').hidden=true;
  $('transformControls').hidden=true;
  invalidate();
}

function regionPoint(op,x,y){
  const [a,b,c,d,e,f]=op.matrix;
  return {x:a*x+c*y+e,y:b*x+d*y+f};
}

function beginRegion(point,local){
  if(region){
    const op=region.op;
    const hit=(x,y)=>{
      const screen=toScreen(regionPoint(op,x,y));
      return Math.hypot(screen.x-local.x,screen.y-local.y)<=19;
    };
    const [a,,c,d,e,f]=op.matrix;
    const y=(point.y-f)/d, x=(point.x-e-c*y)/a;
    const mode=hit(op.w,op.h)?'scale':hit(0,op.h)?'skew':
      x>=0&&x<=op.w&&y>=0&&y<=op.h?'move':null;
    if(mode)return {type:'transform',mode,original:op.matrix.slice(),start:point};
    clearRegion();
  }
  return {type:'select',start:point,end:point};
}

function dragRegion(point){
  if(gesture.type==='select'){gesture.end=point;return;}
  const op=region.op;
  const dx=point.x-gesture.start.x,dy=point.y-gesture.start.y;
  const [a,b,c,d,e,f]=gesture.original;
  if(gesture.mode==='move')op.matrix=[a,b,c,d,e+dx,f+dy];
  else if(gesture.mode==='scale')op.matrix=[clamp(a+dx/op.w,.08,16),b,c,clamp(d+dy/op.h,.08,16),e,f];
  else op.matrix=[a,b,clamp(c+dx/op.h,-5,5),d,e,f];
  preview=op;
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
  g.translate(-x,-y);renderLayer(g,layer,null);
  const pixels=g.getImageData(0,0,w,h).data;
  let offset=3;
  while(offset<pixels.length&&!pixels[offset])offset+=4;
  if(offset>=pixels.length){showToast('Select artwork on the active layer.');return;}
  region={layer,ops:layer.ops,op:{type:'transform',x,y,w,h,matrix:[1,0,0,1,x,y],bitmap,layerId:layer.id}};
  $('transformControls').hidden=false;
}

function paintRegion(g){
  let corners;
  if(region){
    const op=region.op;
    corners=[[0,0],[op.w,0],[op.w,op.h],[0,op.h]].map(([x,y])=>toScreen(regionPoint(op,x,y)));
  }else if(gesture?.type==='lasso'||lassoSelection){
    const move=lassoSelection?.move;
    if(move){
      const x=move.x+move.dx,y=move.y+move.dy,r=x+move.w,b=y+move.h;
      corners=[{x,y},{x:r,y},{x:r,y:b},{x,y:b}].map(toScreen);
    }else corners=(gesture?.type==='lasso'?gesture.points:lassoSelection.points).map(toScreen);
  }else if(gesture?.type==='select'){
    const a=gesture.start,b=gesture.end;
    corners=[a,{x:b.x,y:a.y},b,{x:a.x,y:b.y}].map(toScreen);
  }else return;
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
  if(lassoSelection?.selection&&!lassoSelection.move){
    const {x,y}=lassoSelection.selection;
    g.save();transform(g,dpr,position());g.globalAlpha=.3;
    g.drawImage(lassoSelection.tint,x,y);g.restore();
  }
  g.beginPath();g.moveTo(corners[0].x,corners[0].y);
  for(const p of corners.slice(1))g.lineTo(p.x,p.y);
  g.closePath();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
  g.lineWidth=1.5;g.strokeStyle='#181818';g.setLineDash([5,4]);g.stroke();
  if(region){
    g.setLineDash([]);g.fillStyle='#fff';
    const scale=corners[2],skew=corners[3];
    g.beginPath();g.rect(scale.x-6,scale.y-6,12,12);
    g.moveTo(skew.x,skew.y-8);g.lineTo(skew.x+8,skew.y);g.lineTo(skew.x,skew.y+8);
    g.lineTo(skew.x-8,skew.y);g.closePath();
    g.fill();g.stroke();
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
  const {bitmap,...op}=current.op;
  clearRegion();
  if(op.matrix.every((value,i)=>value===[1,0,0,1,op.x,op.y][i]))return;
  const {layer,ops}=current;
  try{
    op.src=await rasterSource(bitmap);
    await getBitmap(op.src).decode();
    if(selectedLayer()!==layer||layer.ops!==ops||!layer.visible){
      showToast('The layer changed. Select the area again.');return;
    }
    history();layer.ops=[...layer.ops,op];changed();
  }catch{showToast('Could not apply the transform.');}
}

function pickArtworkColor(point){
  const x=Math.floor(point.x),y=Math.floor(point.y);
  const pixel=makeBuffer(1,1);
  compositeArtwork(pixel,project,[x,y,x+1,y+1],1,paperColor(),makeBuffer(1,1));
  const rgb=pixel.getContext('2d').getImageData(0,0,1,1).data.slice(0,3);
  const hex='#'+Array.from(rgb,value=>value.toString(16).padStart(2,'0')).join('');
  if(hex!==color){history();applyColor(hex);}
  chooseTool('brush');showToast('Picked '+hex.toUpperCase());
}

// Reuse native-size paper caches when they contain the exact pixels used for export.
function bucketSource(item,x,y,w,h,background){
  const source=makeBuffer(w,h),g=source.getContext('2d',{willReadFrequently:true});
  if(item.surface==='fixed'&&w*h<=2300000){
    g.fillStyle=background;g.fillRect(0,0,w,h);
    drawPaperLayers(g,false);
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

function runBucketWorker(readPixels,w,h,seed,color){
  if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return Promise.reject();
  // Android embeds the studio in a network-blocked page, so the worker source is local.
  const source=URL.createObjectURL(new Blob([
    connectedMask.toString(),bucketPixels.toString(),`
    onmessage=async({data:[pixels,w,h,seed,color]})=>{
      const {data,...result}=bucketPixels(pixels,w,h,seed,color);
      if(data){
        const out=new OffscreenCanvas(result.w,result.h);
        out.getContext('2d').putImageData(new ImageData(data,result.w,result.h),0,0);
        result.blob=await out.convertToBlob();
      }
      postMessage(result);
    };
    `
  ],{type:'text/javascript'}));
  return new Promise((resolve,reject)=>{
    let worker,timer;
    const finish=(callback,value)=>{
      clearTimeout(timer);worker?.terminate();URL.revokeObjectURL(source);callback(value);
    };
    try{
      worker=new Worker(source);
      worker.onmessage=event=>finish(resolve,event.data);
      worker.onerror=()=>finish(reject);
      timer=setTimeout(()=>finish(reject),8000);
      const pixels=readPixels();
      worker.postMessage([pixels,w,h,seed,color],[pixels.buffer]);
    }catch(error){finish(reject,error);}
  });
}

async function loadArtworkImages(layers){
  const pending=new Set();
  for(const layer of layers)for(const op of layer.ops){
    if(!op.src)continue;
    const image=getBitmap(op.src);
    if(!image.complete)pending.add(image);
  }
  if(pending.size)await Promise.allSettled([...pending].map(image=>image.decode()));
}

let fillInProgress=false;
async function fillAt(point){
  if(fillInProgress)return;
  const item=project,layer=selectedLayer(),fillColor=color,background=paperColor();
  const [x,y,right,bottom]=exportBounds(item).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const w=right-x,h=bottom-y,px=Math.floor(point.x)-x,py=Math.floor(point.y)-y;
  if(px<0||py<0||px>=w||py>=h){showToast('Tap inside the artwork bounds to fill.');return;}
  if(w*h>10000000||Math.max(w,h)>4096){showToast('This artwork is too large to fill at once.');return;}
  if(!item.layers.some(l=>l.visible&&l.opacity>0&&(l.sample||l.ops.length))){
    history();layer.ops=[...layer.ops,filledRectangle(x,y,w,h,fillColor)];changed();return;
  }
  const scene=()=>item.layers.flatMap(l=>[l.id,l.ops,l.visible,l.opacity,l.blend]);
  const signature=scene();
  const {width:paperWidth,height:paperHeight}=item.paper,surface=item.surface;
  const current=()=>project===item&&selectedLayer()===layer&&layer.visible&&sameSignature(signature,scene())&&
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
    history();layer.ops=[...layer.ops,op];changed();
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

function selectLasso(points){
  const bounds=[Infinity,Infinity,-Infinity,-Infinity];
  for(const {x,y} of points){
    bounds[0]=Math.min(bounds[0],Math.floor(x));bounds[1]=Math.min(bounds[1],Math.floor(y));
    bounds[2]=Math.max(bounds[2],Math.ceil(x));bounds[3]=Math.max(bounds[3],Math.ceil(y));
  }
  if(points.length<3||bounds[2]-bounds[0]<2||bounds[3]-bounds[1]<2)return;
  if(project.surface==='fixed'){
    const {width,height}=canvasPaper();
    if(bounds[2]<=0||bounds[3]<=0||bounds[0]>=width||bounds[1]>=height)return;
  }
  const layer=selectedLayer();
  lassoSelection={points,bounds,layer,ops:layer.ops,item:project,paper:project.paper,surface:project.surface};
  updateLassoControls();
}
function updateLassoControls(){
  const panel=$('lassoControls'),state=lassoSelection;
  panel.hidden=!state;
  if(!state)return;
  panel.setAttribute('aria-label',state.selection?'Magic wand selection':'Lasso selection');
  panel.classList.toggle('placing',Boolean(state.move));
  panel.setAttribute('aria-busy',String(Boolean(state.busy)));
  for(const control of panel.querySelectorAll('[data-lasso-action]'))control.disabled=Boolean(state.busy);
}
function lassoCurrent(state){
  return lassoSelection===state&&project===state.item&&project.paper===state.paper&&project.surface===state.surface&&
    selectedLayer()===state.layer&&state.layer.visible&&state.layer.ops===state.ops;
}

function lassoPixels(state,wantInk,wantMask){
  const {item,layer,points,bounds}=state;
  const [x,y,right,bottom]=exportBounds({...item,layers:[layer]}).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const w=right-x,h=bottom-y;
  if(w*h>10000000||Math.max(w,h)>4096)throw new Error('This layer is too large to select at once.');
  const left=Math.max(x,bounds[0]),top=Math.max(y,bounds[1]);
  const sw=Math.min(right,bounds[2])-left,sh=Math.min(bottom,bounds[3])-top;
  if(sw<=0||sh<=0)return null;
  const stencil=makeBuffer(sw,sh),s=stencil.getContext('2d',{willReadFrequently:true});
  polygonPath(s,points,left,top);s.fill();
  const enclosed=s.getImageData(0,0,sw,sh).data;
  stencil.width=1;
  const raster=makeBuffer(w,h),g=raster.getContext('2d',{willReadFrequently:true});
  g.translate(-x,-y);renderLayer(g,layer,null);
  const pixels=g.getImageData(0,0,w,h).data;
  raster.width=1;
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
  const {visited,minX,maxX,minY,maxY}=connectedMask(w,h,seeds,eligible,true);
  const dw=maxX-minX+1,dh=maxY-minY+1;
  const bitmap=wantInk?makeBuffer(dw,dh):null,mask=wantMask?makeBuffer(dw,dh):null;
  const ink=bitmap?.getContext('2d'),eraser=mask?.getContext('2d');
  const copy=ink?.createImageData(dw,dh),erase=eraser?.createImageData(dw,dh);
  const packed=new Uint32Array(pixels.buffer);
  const copied=copy&&new Uint32Array(copy.data.buffer),removed=erase&&new Uint32Array(erase.data.buffer);
  for(let row=0;row<dh;row++)for(let col=0;col<dw;col++){
    const source=(row+minY)*w+minX+col,target=row*dw+col;
    if(!visited[source])continue;
    if(copied)copied[target]=packed[source];
    if(removed)removed[target]=0xffffffff;
  }
  if(ink)ink.putImageData(copy,0,0);
  if(eraser)eraser.putImageData(erase,0,0);
  return {bitmap,mask,x:x+minX,y:y+minY,w:dw,h:dh};
}

function appendLassoOps(state,...ops){
  clearRegion();history();state.layer.ops=[...state.ops,...ops];changed();
}
async function encodeLassoBitmap(bitmap,type,x,y){
  const src=await rasterSource(bitmap);
  await getBitmap(src).decode();
  return {type,src,x,y,w:bitmap.width,h:bitmap.height};
}
function dragLasso(point){
  const state=lassoSelection,move=state.move;
  const dx=gesture.dx+point.x-gesture.start.x,dy=gesture.dy+point.y-gesture.start.y;
  const {x,y,w,h}=move,paper=canvasPaper();
  move.dx=Math.round(state.surface==='fixed'?clamp(dx,1-x-w,paper.width-1-x):dx);
  move.dy=Math.round(state.surface==='fixed'?clamp(dy,1-y-h,paper.height-1-y):dy);
}
async function lassoAction(action){
  const state=lassoSelection;
  if(!state||state.busy)return;
  if(!lassoCurrent(state)){clearRegion();showToast('The layer changed. Draw the outline again.');return;}
  if(action==='fill'&&!state.selection){
    appendLassoOps(state,filledShape(state.points,color));return;
  }
  if(action==='place'&&!state.move.dx&&!state.move.dy){clearRegion();return;}
  state.busy=true;updateLassoControls();
  try{
    await loadArtworkImages([state.layer]);
    if(!lassoCurrent(state))return;
    const pixels=state.move??state.selection??lassoPixels(state,action!=='delete',action!=='copy');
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
    if(action==='move'){
      state.move={...pixels,dx:0,dy:0};
      preview={type:'lasso-move',move:state.move,layerId:state.layer.id};
      invalidate();return;
    }
    if(action==='copy'){
      const paper=canvasPaper(),fixed=state.surface==='fixed';
      const dx=fixed?clamp(24,-x,paper.width-x-w):24,dy=fixed?clamp(24,-y,paper.height-y-h):24;
      const copy=await encodeLassoBitmap(bitmap,'image',x+dx,y+dy);
      if(!lassoCurrent(state))return;
      addLayer(makeLayer(state.layer.name+' copy',{opacity:state.layer.opacity,blend:state.layer.blend,ops:[copy]}));
      showToast('Connected artwork copied to a new layer.');return;
    }
    const erase=await encodeLassoBitmap(mask,'erase-mask',x,y);
    if(!lassoCurrent(state))return;
    if(action==='delete'){appendLassoOps(state,erase);return;}
    const placed=await encodeLassoBitmap(bitmap,'image',x+pixels.dx,y+pixels.dy);
    if(lassoCurrent(state))appendLassoOps(state,erase,placed);
  }catch(error){
    if(lassoCurrent(state))showToast(error.message==='This layer is too large to select at once.'?
      error.message:'Could not apply this selection.');
  }finally{
    state.busy=false;updateLassoControls();
  }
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
    const data=JSON.stringify({...customBrushes,[brushKey]:preset});
    if(activePref('customBrushes',data)!==data){showToast('Could not save the custom brush.');return;}
    customBrushes[brushKey]=preset;refreshShortcutLayouts();chooseBrush(brushKey);showToast('Brush saved to your gallery.');
  },'check','primary');
  dialog(key?'Edit custom brush':'Create custom brush',[
    formField('Brush name',name),formField('Roughness',rough),roughValue,
    formField('Use a pixel tip',useTip),editor,sample,save
  ]);
  redraw();
}

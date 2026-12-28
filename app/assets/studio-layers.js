'use strict';

const layerBlends={
  'source-over':['Normal','Normal'],
  darken:['Darken','Darken'],multiply:['Multiply','Darken'],'color-burn':['Color Burn','Darken'],
  'linear-burn':['Linear Burn','Darken'],'darker-color':['Darker Color','Darken'],
  lighten:['Lighten','Lighten'],screen:['Screen','Lighten'],'color-dodge':['Color Dodge','Lighten'],
  'linear-dodge':['Linear Dodge','Lighten'],lighter:['Add','Lighten'],'lighter-color':['Lighter Color','Lighten'],
  overlay:['Overlay','Contrast'],'soft-light':['Soft Light','Contrast'],'hard-light':['Hard Light','Contrast']
};
const computedBlends=new Set(['linear-burn','darker-color','linear-dodge','lighter-color']);
const screenTones={off:'Off',fine:'Fine dots',dots:'Dots',lines:'Diagonal lines',cross:'Crosshatch'};
let soloCanvas=null;

function layerCanEdit(layer){
  return layer&&!layer.locked&&layer.kind!=='adjustment';
}
function studioSoloId(item){
  return item.id===soloCanvas?item.active:null;
}
function layerEditGuard(layer){
  const mask=project.selectionMask;
  return layer.alphaLock||mask?{alpha:Boolean(layer.alphaLock),mask}:undefined;
}
function editLayerOps(layer,ops){
  const guard=layerEditGuard(layer);
  return appendOps(layer.ops,guard?ops.map(op=>({...op,guard})):ops);
}
function previewEdit(layer,op){
  const guard=layerEditGuard(layer);
  return guard?{...op,guard}:op;
}

function blendLayerPixels(g,bitmap,mode,opacity,patch){
  const [x,y,w,h]=patch??[0,0,bitmap.width,bitmap.height];
  const source=bitmap.getContext('2d').getImageData(x,y,w,h).data;
  const image=g.getImageData(x,y,w,h),dest=image.data;
  const burn=mode==='linear-burn',dodge=mode==='linear-dodge';
  for(let i=0;i<dest.length;i+=4){
    const a=source[i+3]/255*opacity,b=dest[i+3]/255;
    if(!a)continue;
    const alpha=a+b*(1-a);
    const sourceLight=source[i]+source[i+1]+source[i+2];
    const destLight=dest[i]+dest[i+1]+dest[i+2];
    const useSource=mode==='darker-color'?sourceLight<destLight:sourceLight>destLight;
    for(let c=0;c<3;c++){
      const s=source[i+c],d=dest[i+c];
      const blend=burn?Math.max(0,s+d-255):dodge?Math.min(255,s+d):useSource?s:d;
      dest[i+c]=(a*(1-b)*s+b*(1-a)*d+a*b*blend)/alpha;
    }
    dest[i+3]=alpha*255;
  }
  g.putImageData(image,x,y);
}

const toneTiles=new Map();
function screenToneTile(tone){
  if(toneTiles.has(tone))return toneTiles.get(tone);
  const size=tone==='fine'?6:12,canvas=makeBuffer(size,size),g=canvas.getContext('2d');
  g.fillStyle='#f8f8f8';g.fillRect(0,0,size,size);g.fillStyle='#222';g.strokeStyle='#222';g.lineWidth=2;
  g.beginPath();
  if(tone==='dots'||tone==='fine'){g.arc(size/2,size/2,size*.26,0,Math.PI*2);g.fill();}
  else{
    for(const offset of [-size,0,size]){
      g.moveTo(offset,size);g.lineTo(offset+size,0);
      if(tone==='cross'){g.moveTo(offset,0);g.lineTo(offset+size,size);}
    }
    g.stroke();
  }
  toneTiles.set(tone,canvas);return canvas;
}
function toneLayer(g,layer,w,h,configure){
  if(!layer.tone||layer.tone==='off')return;
  g.save();g.globalCompositeOperation='source-atop';
  const pattern=g.createPattern(screenToneTile(layer.tone),'repeat');
  g.fillStyle=pattern;
  configure(g);pattern.setTransform(g.getTransform());
  g.setTransform(1,0,0,1,0,0);g.fillRect(0,0,w,h);g.restore();
}
function needsLayerComposite(layers){
  return layers.some(l=>l.clip||l.kind==='adjustment'||l.tone&&l.tone!=='off'||computedBlends.has(l.blend));
}
const layerCompositeParts=new WeakMap();
function compositeLayerStack(out,layers,bitmap,configure,solo,{start=0,end=layers.length,workspace=out,patch}={}){
  const {width:w,height:h}=out,g=out.getContext('2d');
  let storage=layerCompositeParts.get(workspace);
  if(!storage||storage.part.width!==w||storage.part.height!==h){
    storage={part:makeBuffer(w,h)};layerCompositeParts.set(workspace,storage);
  }
  const part=storage.part,p=part.getContext('2d',{willReadFrequently:layers.some(layer=>computedBlends.has(layer.blend))});
  let baseActive=false;
  for(let index=start;index<end;index++){
    const layer=layers[index];
    const showing=layer.visible&&(!solo||solo===layer.id);
    if(layer.kind==='adjustment'){
      if(!showing||!layer.opacity)continue;
      resetContext(p,w,h);
      p.filter=layerFilters[layer.filter]?.[1]??'none';p.drawImage(out,0,0);p.filter='none';
      g.globalAlpha=layer.opacity;g.globalCompositeOperation='destination-out';g.fillRect(0,0,w,h);
      g.globalCompositeOperation='lighter';g.drawImage(part,0,0);
      g.globalAlpha=1;g.globalCompositeOperation='source-over';continue;
    }
    let next=index+1;
    while(layers[next]?.kind==='adjustment')next++;
    const nextClips=layers[next]?.clip;
    if(!layer.clip)baseActive=Boolean(nextClips&&layer.visible);
    if(!showing&&(!baseActive||layer.clip))continue;
    let pixels=bitmap(layer);
    if(layer.clip||baseActive||layer.tone&&layer.tone!=='off'){
      resetContext(p,w,h);p.drawImage(pixels,0,0);
      toneLayer(p,layer,w,h,configure);pixels=part;
    }
    if(layer.clip){
      if(!baseActive)continue;
      p.globalCompositeOperation='destination-in';p.drawImage(storage.base,0,0);p.globalCompositeOperation='source-over';
    }else if(baseActive){
      storage.base??=makeBuffer(w,h);
      const baseContext=storage.base.getContext('2d');
      resetContext(baseContext,w,h);baseContext.globalAlpha=layer.opacity;baseContext.drawImage(part,0,0);
    }
    if(!showing||!layer.opacity)continue;
    if(computedBlends.has(layer.blend))blendLayerPixels(g,pixels,layer.blend,layer.opacity,patch);
    else{
      g.globalAlpha=layer.opacity;g.globalCompositeOperation=layer.blend;drawRasterPatch(g,pixels,patch);
      g.globalAlpha=1;g.globalCompositeOperation='source-over';
    }
  }
}

const paperTextures={off:'Off',canvas:'Canvas',cloth:'Cloth',fabric:'Fabric',gauze:'Gauze',
  steel:'Steel Plate',glass:'Glass',carpet:'Carpet'};
const paperTiles=new Map();
function paperTile(key){
  if(paperTiles.has(key))return paperTiles.get(key);
  const checker=key==='light'||key==='dark',size=checker?24:64;
  const tile=makeBuffer(size,size),g=tile.getContext('2d');
  const random=randomSource(923);
  if(checker){
    g.fillStyle=key==='light'?'#ffffff':'#494949';g.fillRect(0,0,24,24);
    g.fillStyle=key==='light'?'#dddddd':'#303030';g.fillRect(0,0,12,12);g.fillRect(12,12,12,12);
  }else if(key==='steel'||key==='glass'){
    const gradient=g.createLinearGradient(0,0,64,key==='steel'?0:64);
    gradient.addColorStop(0,'#00000008');gradient.addColorStop(.44,'#ffffff65');
    gradient.addColorStop(.53,'#ffffff90');gradient.addColorStop(1,'#00000008');
    g.fillStyle=gradient;g.fillRect(0,0,64,64);
    if(key==='steel')for(let i=0;i<64;i+=2){g.fillStyle='#00000008';g.fillRect(0,i,64,1);}
  }else{
    const step={canvas:4,cloth:8,fabric:5,gauze:16,carpet:7}[key]??4;
    for(let i=0;i<64;i+=step){
      g.fillStyle=key==='gauze'?'#00000012':'#0000000b';g.fillRect(i,0,1,64);
      if(key!=='carpet')g.fillRect(0,i,64,1);
      g.fillStyle='#ffffff64';g.fillRect(i+1,0,1,64);
    }
    for(let i=0;i<500;i++){
      g.fillStyle=random()>.5?'#00000012':'#ffffff55';
      g.fillRect(random()*64,random()*64,key==='carpet'?2:1,key==='carpet'?3:1);
    }
  }
  paperTiles.set(key,tile);return tile;
}
function overlayPaper(g,paper,x,y,w,h,screen){
  if(screen&&paper.preview&&paper.preview!=='off'){
    g.fillStyle=g.createPattern(paperTile(paper.preview),'repeat');g.fillRect(x,y,w,h);
  }
  if(paper.texture&&paper.texture!=='off'){
    g.fillStyle=g.createPattern(paperTile(paper.texture),'repeat');g.fillRect(x,y,w,h);
  }
}
function showLayerBackground(){
  const paper=canvasPaper(),apply=patch=>{
    history();project.paper={...canvasPaper(),...patch};changed();showLayerBackground();
  };
  const preview=selectFrom([['off','Solid paper'],['light','Light checkerboard'],['dark','Dark checkerboard']],paper.preview??'off');
  preview.onchange=()=>apply({preview:preview.value});
  const textures=document.createElement('div');textures.className='paper-textures';
  for(const [key,label] of Object.entries(paperTextures)){
    const control=button(label,()=>apply({texture:key}),null,'text-button');
    const tile=makeBuffer(64,64),g=tile.getContext('2d');
    g.fillStyle='#f0eee8';g.fillRect(0,0,64,64);
    if(key!=='off')g.drawImage(paperTile(key),0,0);
    control.prepend(tile);setPressed(control,key===(paper.texture??'off'));textures.append(control);
  }
  const colorButton=button('Paper color',()=>showColorPicker({title:'Paper color',value:paperColor(),apply:color=>apply({color,preview:'off'})}),'palette');
  const swatch=document.createElement('i');swatch.className='paper-color-chip';swatch.style.background=paperColor();
  colorButton.append(swatch);
  dialog('Canvas background',[
    colorButton,
    formField('Background preview',preview),textures,
    button('Flip Canvas Horizontal',()=>{closeDialog();flipCanvasView('x');},'forward'),
    button('Flip Canvas Vertical',()=>{closeDialog();flipCanvasView('y');},'forward')
  ]);
}

function operationPatch(op){
  if(op.type==='lasso-move')return null;
  if(op.type==='text')return null;
  if(op.type==='shape-fill')return strokeSampleBounds(op.points,0,2);
  if(op.points?.length&&!op.copies?.length&&!op.mirror&&op.type!=='shape'&&op.type!=='vector')return strokeArea(op);
  if(op.w&&op.h) {
    const original=[op.x,op.y,op.x+op.w,op.y+op.h];
    if(!op.matrix)return original;
    const moved=transformedBounds([0,0,op.w,op.h],op.matrix);
    return [Math.min(original[0],moved[0]),Math.min(original[1],moved[1]),
      Math.max(original[2],moved[2]),Math.max(original[3],moved[3])];
  }
  return null;
}
let maskedStrokePatch;
function compositeMaskedStroke(g,op,alpha,guard,stencil,patch,matrix,draw){
  const [x,y,w,h]=patch;
  const width=Math.ceil(w/64)*64,height=Math.ceil(h/64)*64;
  // A moving tip can reuse its scratch surface as the patch changes by a few pixels.
  maskedStrokePatch??=makeBuffer(1,1);
  if(maskedStrokePatch.width<width||maskedStrokePatch.height<height||
    maskedStrokePatch.width*maskedStrokePatch.height>4*width*height){
    maskedStrokePatch.width=width;maskedStrokePatch.height=height;
  }
  const p=maskedStrokePatch.getContext('2d');
  resetContext(p,w,h);
  p.save();p.beginPath();p.rect(0,0,w,h);p.clip();
  draw(p);
  const {a,b,c,d,e,f}=matrix,{mask}=guard;
  p.setTransform(a,b,c,d,e-x,f-y);
  p.globalCompositeOperation='destination-in';
  p.drawImage(stencil,mask.x,mask.y,mask.w,mask.h);
  p.restore();

  g.save();g.setTransform(1,0,0,1,0,0);
  if(guard.alpha)g.globalCompositeOperation='source-atop';
  else if(op.brush==='eraser')g.globalCompositeOperation='destination-out';
  g.globalAlpha*=alpha;
  g.drawImage(maskedStrokePatch,0,0,w,h,x,y,w,h);
  g.restore();
}

let guardedBitmap,guardedMask;
function drawGuardedOp(g,op){
  const {guard:{alpha,mask},...edit}=op;
  if(alpha&&(edit.brush==='eraser'||edit.type==='erase-mask'))return;
  if(alpha&&!mask&&edit.type==='stroke'){
    // Source-atop changes the color only where the layer already has pixels.
    g.save();g.globalCompositeOperation='source-atop';
    drawOp(g,edit);
    g.restore();
    return;
  }
  const m=g.getTransform(),w=g.canvas.width,h=g.canvas.height;
  const stencil=mask&&getBitmap(mask.src);
  if(stencil&&!stencil.naturalWidth){if(!stencil.complete)g.canvas.waitingImages?.add(stencil);return;}
  if(stencil&&edit.type==='stroke'&&(edit.brush!=='eraser'||edit.coverage)){
    const patch=strokeRasterPatch(edit,[m.a,m.b,m.c,m.d,m.e,m.f],w,h);
    if(patch){
      const alpha=strokeCoverage(edit);
      compositeMaskedStroke(g,edit,alpha??1,op.guard,stencil,patch,m,p=>{
        p.setTransform(m.a,m.b,m.c,m.d,m.e-patch[0],m.f-patch[1]);
        drawOp(p,edit,null,null,alpha!==undefined);
      });
    }
    return;
  }
  const patch=operationPatch(edit);
  const [left,top,right,bottom]=patch?transformedBounds(patch,[m.a,m.b,m.c,m.d,m.e,m.f]):[0,0,w,h];
  const x=Math.max(0,Math.floor(left)-2),y=Math.max(0,Math.floor(top)-2);
  const pw=Math.min(w,Math.ceil(right)+2)-x,ph=Math.min(h,Math.ceil(bottom)+2)-y;
  if(!Number.isFinite(pw)||!Number.isFinite(ph)||pw<=0||ph<=0)return;
  guardedBitmap??=makeBuffer(1,1);
  if(guardedBitmap.width!==pw||guardedBitmap.height!==ph){guardedBitmap.width=pw;guardedBitmap.height=ph;}
  const p=guardedBitmap.getContext('2d',{willReadFrequently:true});
  resetContext(p,pw,ph);p.drawImage(g.canvas,x,y,pw,ph,0,0,pw,ph);
  guardedBitmap.waitingImages=g.canvas.waitingImages;
  if(alpha&&!['raster-replace','transform','lasso-move'].includes(edit.type))p.globalCompositeOperation='source-atop';
  p.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f-y);drawOp(p,edit);
  const changed=p.getImageData(0,0,pw,ph).data,original=g.getImageData(x,y,pw,ph),data=original.data;
  let coverage;
  if(stencil){
    guardedMask??=makeBuffer(1,1);
    if(guardedMask.width!==pw||guardedMask.height!==ph){guardedMask.width=pw;guardedMask.height=ph;}
    const s=guardedMask.getContext('2d',{willReadFrequently:true});
    resetContext(s,pw,ph);s.setTransform(m.a,m.b,m.c,m.d,m.e-x,m.f-y);s.drawImage(stencil,mask.x,mask.y,mask.w,mask.h);
    coverage=s.getImageData(0,0,pw,ph).data;
  }
  for(let i=0;i<data.length;i+=4){
    const strength=coverage?coverage[i+3]/255:1;
    if(!strength)continue;
    const a=data[i+3],b=alpha?a:changed[i+3];
    if(alpha&&(!a||!changed[i+3]))continue;
    const before=a*(1-strength),after=b*strength,total=before+after;
    for(let c=0;c<3;c++)data[i+c]=total?(data[i+c]*before+changed[i+c]*after)/total:0;
    data[i+3]=total;
  }
  g.putImageData(original,x,y);
}

function setLayerProperty(layer,key,value,record=true){
  if(!project.layers.includes(layer)||layer[key]===value)return;
  if(layer.locked&&key!=='locked')return;
  if(record){clearRegion();history();}
  layer[key]=value;changed();refreshLayers();
}
function layerToggle(layer,key,on,off,icon,enabled=true){
  const control=button(layer[key]?off:on,()=>{closeDialog();setLayerProperty(layer,key,!layer[key]);},icon);
  control.disabled=!enabled;setPressed(control,Boolean(layer[key]));return control;
}
function blendControl(layer){
  const select=document.createElement('select');
  for(const group of ['Normal','Darken','Lighten','Contrast']){
    const choices=document.createElement('optgroup');choices.label=group;
    for(const [key,[label,category]] of Object.entries(layerBlends))
      if(group===category)choices.append(new Option(label,key));
    select.append(choices);
  }
  select.value=layer.blend;
  select.disabled=Boolean(layer.locked);
  select.onchange=()=>setLayerProperty(layer,'blend',select.value);
  return formField('Blend mode',select);
}
function opacityControls(layer){
  const alpha=range(0,100,Math.round(layer.opacity*100)),output=document.createElement('output');
  alpha.setAttribute('aria-label','Layer opacity');
  const update=()=>{output.value=alpha.value+'%';};
  update();
  continuous(alpha,()=>{setLayerProperty(layer,'opacity',Number(alpha.value)/100,false);update();});
  const step=delta=>{
    alpha.value=clamp(Number(alpha.value)+delta,0,100);
    setLayerProperty(layer,'opacity',Number(alpha.value)/100);update();
  };
  const row=document.createElement('div');row.className='layer-opacity-controls';
  const minus=iconButton('Decrease layer opacity','minus',()=>step(-1));
  const plus=iconButton('Increase layer opacity','plus',()=>step(1));
  minus.disabled=alpha.disabled=plus.disabled=Boolean(layer.locked);
  row.append(minus,alpha,plus,output);
  return row;
}
function showSpecialLayers(){
  dialog('Add special layer',[
    button('Raster layer',()=>{closeDialog();addLayer(makeLayer('Raster layer',{kind:'raster'}));},'layers'),
    button('Adjustment layer',()=>showAdjustmentLayer(),'sliders'),
    button('Image layer',()=>{closeDialog();$('imageFile').click();},'image')
  ]);
}
function showAdjustmentLayer(layer){
  const select=selectFrom(Object.entries(layerFilters).map(([key,[label]])=>[key,label]),layer?.filter??'grayscale');
  dialog(layer?'Edit adjustment':'Adjustment layer',[
    formField('Filter',select),
    button(layer?'Apply':'Add layer',()=>{
      closeDialog();
      if(layer){if(!layer.locked)setLayerProperty(layer,'filter',select.value);}
      else addLayer(makeLayer(layerFilters[select.value][0],{kind:'adjustment',filter:select.value}));
    },'check','primary')
  ]);
}

async function loadLayerPixels(layer,item=project){
  const state={item,layer,ops:layer.ops,paper:item.paper,surface:item.surface};
  await loadArtworkImages([layer]);
  const bounds=layerRasterBounds(state);
  return {...state,...bounds,...pixelsOfLayer(layer,bounds.x,bounds.y,bounds.w,bounds.h)};
}
function layerSnapshotCurrent(state){
  return project===state.item&&project.paper===state.paper&&project.surface===state.surface&&
    project.layers.includes(state.layer)&&state.layer.ops===state.ops&&layerCanEdit(state.layer);
}
async function layerPixelAction(layer,action){
  const item=project;
  try{
    const state=await loadLayerPixels(layer,item);
    const readOnly=action==='select'||action==='export';
    const stillCurrent=()=>readOnly?project===item&&item.layers.includes(layer)&&layer.ops===state.ops&&
      item.paper===state.paper&&item.surface===state.surface:layerSnapshotCurrent(state);
    if(!stillCurrent())return;
    const {g,x,y,w,h}=state;
    const pixels=g.getImageData(0,0,w,h),data=pixels.data;
    const hasInk=data.some((value,i)=>i%4===3&&value);
    if(!hasInk){showToast('This layer is completely transparent.');return;}
    if(action==='select'){
      for(let i=0;i<data.length;i+=4)data[i]=data[i+1]=data[i+2]=255;
    }else if(action==='grayscale'||action==='color'){
      for(let i=0;i<data.length;i+=4){
        const [r,green,b]=[data[i],data[i+1],data[i+2]];
        const white=action==='grayscale'?.2126*r+.7152*green+.0722*b:Math.min(r,green,b);
        const strength=1-white/255;
        data[i+3]*=strength;
        for(let channel=0;channel<3;channel++)data[i+channel]=action==='color'&&strength? (data[i+channel]-white)/strength:0;
      }
    }
    if(action==='select'||action==='grayscale'||action==='color')g.putImageData(pixels,0,0);
    if(action==='export'){
      toneLayer(g,layer,w,h,c=>c.setTransform(1,0,0,1,-x,-y));
      const source=state.canvas, isolated=makeBuffer(w,h),p=isolated.getContext('2d');
      if(layer.clip){
        const index=item.layers.indexOf(layer);
        const base=item.layers.slice(0,index).findLast(l=>!l.clip&&l.kind!=='adjustment');
        if(base?.visible){
          await loadArtworkImages([base]);
          g.globalCompositeOperation='destination-in';g.globalAlpha=base.opacity;
          g.drawImage(pixelsOfLayer(base,x,y,w,h).canvas,0,0);
        }else g.clearRect(0,0,w,h);
      }
      p.globalAlpha=layer.opacity;p.drawImage(source,0,0);
      saveStudioFile(await blobFromCanvas(isolated),fileStem(layer.name)+'.png','Layer PNG exported.');
      return;
    }
    const op=await encodeLassoBitmap(state.canvas,'image',x,y);
    if(!stillCurrent())return;
    clearRegion();history();
    if(action==='select'){
      project.selectionMask={src:op.src,x,y,w,h};
    }else if(action==='rasterize'){
      delete layer.sample;layer.kind='raster';layer.ops=[op];
    }else{
      layer.ops=editLayerOps(layer,[{...op,type:'raster-replace'}]);
    }
    changed();refreshLayers();
  }catch(error){showToast(error.message||'Could not update the layer.');}
}
function clearLayerMask(){
  if(!project.selectionMask)return;
  history();delete project.selectionMask;changed();refreshLayers();
}
function drawLayerMask(g,mask,image,pos,tinted=false){
  const {x,y,w,h}=mask;
  g.save();transform(g,dpr,pos);
  if(project.surface==='fixed')clipToPaper(g,canvasPaper().width,canvasPaper().height);
  g.globalAlpha=.27;
  if(!tinted)g.filter='brightness(.38)';
  g.drawImage(image,x,y,w,h);
  g.restore();
}
let layerMaskOverlay,layerMaskTint;
function paintLayerMask(g){
  const mask=project.selectionMask,image=mask&&getBitmap(mask.src);
  if(!image?.naturalWidth){layerMaskOverlay=layerMaskTint=null;return;}
  const pos=position();
  if(canvasViewIsMoving()){
    if(layerMaskTint?.source!==image){
      const scale=Math.min(1,Math.sqrt(240000/(image.naturalWidth*image.naturalHeight)));
      const w=Math.max(1,Math.round(image.naturalWidth*scale)),h=Math.max(1,Math.round(image.naturalHeight*scale));
      layerMaskTint=makeBuffer(w,h);layerMaskTint.source=image;
      const tint=layerMaskTint.getContext('2d');
      tint.filter='brightness(.38)';tint.drawImage(image,0,0,w,h);
    }
    drawLayerMask(g,mask,layerMaskTint,pos,true);
    return;
  }
  const {width,height}=g.canvas,paper=canvasPaper();
  const signature=[mask,width,height,dpr,pos.x,pos.y,pos.scale,pos.angle,
    viewFlipX,viewFlipY,project.surface,paper.width,paper.height];
  layerMaskOverlay??=makeBuffer(1,1);
  if(!sameSignature(layerMaskOverlay.signature,signature)){
    if(layerMaskOverlay.width!==width||layerMaskOverlay.height!==height){
      layerMaskOverlay.width=width;layerMaskOverlay.height=height;
    }
    const overlay=layerMaskOverlay.getContext('2d');
    resetContext(overlay,width,height);
    drawLayerMask(overlay,mask,image,pos);
    layerMaskOverlay.signature=signature;
  }
  g.drawImage(layerMaskOverlay,0,0);
}

async function mergeLayerDown(layer){
  const item=project,index=item.layers.indexOf(layer),below=item.layers[index-1];
  if(!below||!layerCanEdit(layer)||!layerCanEdit(below))return;
  const previous=[...item.layers],revision=item.revised,surface=item.surface;
  try{
    await loadArtworkImages([below,layer]);
    const pair={...item,layers:[{...below,clip:false},layer]}, {bounds,scale,w,h}=exportSize(pair);
    const result=makeBuffer(w,h);compositeArtwork(result,pair,bounds,scale,null,makeBuffer(1,1));
    const op=await encodeLassoBitmap(result,'image',bounds[0],bounds[1]);op.w/=scale;op.h/=scale;
    if(project!==item||item.revised!==revision||item.surface!==surface||!sameSignature(item.layers,previous)||
       !layerCanEdit(layer)||!layerCanEdit(below))return;
    clearRegion();history();
    const merged=makeLayer(below.name,{kind:'raster',ops:[op],clip:Boolean(below.clip),id:below.id});
    item.layers.splice(index-1,2,merged);item.active=merged.id;changed();refreshLayers();
  }catch(error){showToast(error.message||'Could not merge these layers.');}
}

function showLayerDisplay(layer){
  const tones=selectFrom(Object.entries(screenTones),layer.tone??'off');
  tones.onchange=()=>setLayerProperty(layer,'tone',tones.value);
  const blend=blendControl(layer),tone=formField('Screen tone',tones);
  const tabs=document.createElement('div');tabs.className='chips';
  const choices=['Blending','Screen tones'].map((label,index)=>button(label,()=>show(index),null,'text-button'));
  function show(index){
    choices.forEach((control,i)=>setPressed(control,i===index));
    blend.hidden=index!==0;tone.hidden=index!==1;
  }
  tabs.append(...choices);show(0);
  dialog('Blending and screen tone',[tabs,blend,tone]);
}

function showLayerMenu(layer){
  clearRegion();
  const index=project.layers.indexOf(layer);
  if(index<0)return;
  const editable=layerCanEdit(layer),structural=!layer.locked;
  const action=(label,run,icon,enabled=true)=>{
    const control=button(label,run,icon);
    control.disabled=!enabled;
    return control;
  };
  const launch=(label,run,icon,enabled)=>action(label,()=>{closeDialog();run();},icon,enabled);
  const below=project.layers[index-1];
  const taken=layer.kind==='adjustment';
  const solo=studioSoloId(project);
  const row=document.createElement('div');row.className='layer-command-grid';
  row.append(
    layerToggle(layer,'clip','Clip to layer below','Remove clipping','layers',editable&&index>0),
    layerToggle(layer,'alphaLock','Alpha lock','Remove alpha lock','check',editable),
    layerToggle(layer,'locked','Lock layer','Unlock layer','check'),
    launch(solo?'Stop solo mode':'Start solo mode',()=>{
      project.active=layer.id;soloCanvas=solo?null:project.id;changed();refreshLayers();
    },'eye'),
    action('FX',()=>{
      if(taken)showAdjustmentLayer(layer);
      else{
        if(project.active!==layer.id){project.active=layer.id;changed();refreshLayers();}
        showLayerFilters();
      }
    },'sparkle',structural),
    action('Blending and screen tone',()=>showLayerDisplay(layer),'palette',structural)
  );
  dialog(layer.name,[
    opacityControls(layer),blendControl(layer),row,
    launch('Move Layer',()=>beginLayerTransform(layer), 'expand',editable),
    launch('Flip Layer Horizontal',()=>flipLayerPixels(layer,'x'),'forward',editable),
    launch('Flip Layer Vertical',()=>flipLayerPixels(layer,'y'),'forward',editable),
    launch('Merge Layer Down',()=>mergeLayerDown(layer),'layers',editable&&layerCanEdit(below)),
    action('Move up',()=>{if(moveLayer(layer,index+1))closeDialog();},'chevron',structural&&index<project.layers.length-1),
    action('Move down',()=>{if(moveLayer(layer,index-1))closeDialog();},'chevron',structural&&index>0),
    action('Rename',()=>askText('Rename layer',layer.name,name=>setLayerProperty(layer,'name',name)),'pencil',structural),
    launch('Select Opacity',()=>layerPixelAction(layer,'select'),'lasso',!taken),
    launch('White to Transparent (Grayscale)',()=>layerPixelAction(layer,'grayscale'),'drop',editable),
    launch('White to Transparent (Color)',()=>layerPixelAction(layer,'color'),'drop',editable),
    launch('Rasterize',()=>taken?rasterizeAdjustment(layer):layerPixelAction(layer,'rasterize'),'layers',structural&&
      (taken||layer.kind!=='raster'&&(layer.sample||layer.kind==='image'||layer.ops.some(op=>op.type==='vector')))),
    launch('Save Layer as Transparent PNG',()=>layerPixelAction(layer,'export'),'export',!taken),
    action('Delete layer',()=>confirmAction('Delete layer?',layer.name+' will be removed from this project.','Delete',()=>{
      const at=project.layers.indexOf(layer);
      if(at<0||layer.locked)return;
      history();project.layers.splice(at,1);
      if(!project.layers.length)project.layers.push(makeLayer('Drawing'));
      project.active=project.layers[Math.max(0,at-1)].id;changed();refreshLayers();
    }),'trash',structural)
  ]);
}

async function rasterizeAdjustment(layer){
  const item=project,index=item.layers.indexOf(layer),lower=item.layers.slice(0,index+1);
  if(index<0||layer.locked)return;
  const revision=item.revised;
  const itemSnap=exportSnapshot(item);itemSnap.layers=itemSnap.layers.slice(0,index+1);
  try{
    const {bounds,scale}=exportSize(itemSnap),out=await renderExport(itemSnap,true);
    const op=await encodeLassoBitmap(out,'image',bounds[0],bounds[1]);op.w/=scale;op.h/=scale;
    if(project!==item||item.revised!==revision||layer.locked||!sameSignature(item.layers.slice(0,index+1),lower))return;
    history();
    for(const underneath of lower.slice(0,-1))underneath.visible=false;
    const raster=makeLayer(layer.name,{id:layer.id,kind:'raster',ops:[op]});
    item.layers[index]=raster;item.active=raster.id;changed();refreshLayers();
  }catch(error){showToast(error.message||'Could not rasterize this adjustment.');}
}

function trimLayerPixels(state){
  const {g,w,h}=state,source=g.getImageData(0,0,w,h).data;
  let left=w,top=h,right=0,bottom=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(source[(y*w+x)*4+3]){
    left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);
  }
  if(!right)return null;
  const bitmap=makeBuffer(right-left,bottom-top);
  bitmap.getContext('2d').drawImage(state.canvas,left,top,bitmap.width,bitmap.height,0,0,bitmap.width,bitmap.height);
  return {bitmap,x:state.x+left,y:state.y+top,w:bitmap.width,h:bitmap.height};
}

async function flipLayerPixels(layer,axis){
  try{
    const state=await loadLayerPixels(layer);
    if(!layerSnapshotCurrent(state))return;
    const source=trimLayerPixels(state);
    if(!source){showToast('This layer is completely transparent.');return;}
    const {bitmap,x,y,w,h}=source,op=await encodeLassoBitmap(bitmap,'image',x,y);
    if(!layerSnapshotCurrent(state))return;
    op.matrix=axis==='x'?[-1,0,0,1,x+w,y]:[1,0,0,-1,x,y+h];
    history();delete layer.sample;layer.kind='raster';layer.ops=[op];changed();refreshLayers();
  }catch(error){showToast(error.message||'Could not flip this layer.');}
}
function quadMap(points,u,v){
  const [a,b,c,d]=points;
  const dx1=b.x-c.x,dx2=d.x-c.x,dx3=a.x-b.x+c.x-d.x;
  const dy1=b.y-c.y,dy2=d.y-c.y,dy3=a.y-b.y+c.y-d.y;
  const det=dx1*dy2-dx2*dy1;
  const g=Math.abs(det)>1e-8?(dx3*dy2-dx2*dy3)/det:0;
  const h=Math.abs(det)>1e-8?(dx1*dy3-dx3*dy1)/det:0;
  const f=1+g*u+h*v;
  return {x:((b.x-a.x+g*b.x)*u+(d.x-a.x+h*d.x)*v+a.x)/f,
    y:((b.y-a.y+g*b.y)*u+(d.y-a.y+h*d.y)*v+a.y)/f};
}
function meshMap(points,u,v){
  const col=Math.min(1,Math.floor(2*u)),row=Math.min(1,Math.floor(2*v));
  const s=2*u-col,t=2*v-row;
  const a=points[row*3+col],b=points[row*3+col+1],c=points[(row+1)*3+col],d=points[(row+1)*3+col+1];
  return {x:(a.x*(1-s)+b.x*s)*(1-t)+(c.x*(1-s)+d.x*s)*t,
    y:(a.y*(1-s)+b.y*s)*(1-t)+(c.y*(1-s)+d.y*s)*t};
}
// Render each patch with the same affine sampling on both sides of shared edges.
function drawWarpTriangle(g,image,a,b,c,A,B,C){
  const v=b.x-a.x,w=c.x-a.x,x=b.y-a.y,y=c.y-a.y,det=v*y-w*x;
  if(Math.abs(det)<1e-8||![A.x,A.y,B.x,B.y,C.x,C.y].every(Number.isFinite))return;
  const d=(B.x-A.x),e=(C.x-A.x),f=(B.y-A.y),h=(C.y-A.y);
  const aa=(d*y-e*x)/det,bb=(f*y-h*x)/det,cc=(e*v-d*w)/det,dd=(h*v-f*w)/det;
  g.save();g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.lineTo(C.x,C.y);g.closePath();g.clip();
  g.transform(aa,bb,cc,dd,A.x-aa*a.x-cc*a.y,A.y-bb*a.x-dd*a.y);g.drawImage(image,0,0);g.restore();
}
function drawDeformedLayer(g,source,map,steps){
  const point=(u,v)=>({x:u*source.w,y:v*source.h});
  for(let row=0;row<steps;row++)for(let col=0;col<steps;col++){
    const u=col/steps,v=row/steps,U=(col+1)/steps,V=(row+1)/steps;
    const a=point(u,v),b=point(U,v),c=point(U,V),d=point(u,V);
    const A=map(u,v),B=map(U,v),C=map(U,V),D=map(u,V);
    drawWarpTriangle(g,source.bitmap,a,b,c,A,B,C);drawWarpTriangle(g,source.bitmap,a,c,d,A,C,D);
  }
}
function renderLayerWarp(source,map,steps,bounds,maxSide=4096){
  const [x,y,r,b]=bounds,w=r-x,h=b-y;
  const ratio=Math.min(1,maxSide/Math.max(w,h),Math.sqrt(10000000/(w*h)));
  const canvas=makeBuffer(Math.max(1,Math.ceil(w*ratio)),Math.max(1,Math.ceil(h*ratio)));
  const g=canvas.getContext('2d',{willReadFrequently:true}),image=g.createImageData(canvas.width,canvas.height);
  const rgba=source.bitmap.getContext('2d').getImageData(0,0,source.w,source.h).data;
  const result=image.data,side=canvas.width;
  const points=Array.from({length:(steps+1)**2},(_,i)=>{
    const u=(i%(steps+1))/steps,v=Math.floor(i/(steps+1))/steps;
    const point=map(u,v);
    return {x:(point.x-x)*ratio,y:(point.y-y)*ratio,u,v};
  });
  function triangle(a,b,c){
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,det=bx*cy-by*cx;
    if(!Number.isFinite(det)||Math.abs(det)<1e-8)return;
    const l=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),t=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y)));
    const r=Math.min(side,Math.ceil(Math.max(a.x,b.x,c.x))),bottom=Math.min(canvas.height,Math.ceil(Math.max(a.y,b.y,c.y)));
    for(let iy=t;iy<bottom;iy++)for(let ix=l;ix<r;ix++){
      const dx=ix+.5-a.x,dy=iy+.5-a.y,s=(dx*cy-dy*cx)/det,t=(bx*dy-by*dx)/det;
      if(s<-.000001||t<-.000001||s+t>1.000001)continue;
      const sx=clamp(Math.floor((a.u+(b.u-a.u)*s+(c.u-a.u)*t)*source.w),0,source.w-1);
      const sy=clamp(Math.floor((a.v+(b.v-a.v)*s+(c.v-a.v)*t)*source.h),0,source.h-1);
      const from=(sy*source.w+sx)*4,to=(iy*side+ix)*4;
      for(let n=0;n<4;n++)result[to+n]=rgba[from+n];
    }
  }
  for(let row=0;row<steps;row++)for(let col=0;col<steps;col++){
    const i=row*(steps+1)+col,a=points[i],b=points[i+1],c=points[i+steps+2],d=points[i+steps+1];
    triangle(a,b,c);triangle(a,c,d);
  }
  g.putImageData(image,0,0);return {canvas,x,y,w,h};
}
async function beginLayerTransform(layer){
  try{
    const state=await loadLayerPixels(layer);
    if(!layerSnapshotCurrent(state))return;
    const source=trimLayerPixels(state);
    if(!source){showToast('This layer is completely transparent.');return;}
    layerTransformDialog(state,source);
  }catch(error){showToast(error.message||'Could not open the layer transform.');}
}
function layerTransformDialog(state,source){
  const {x,y,w,h,bitmap}=source,paper=state.paper??PAPER;
  const initial=()=>({dx:0,dy:0,scale:1,angle:0,perspective:rectanglePoints(x,y,w,h),
    mesh:Array.from({length:9},(_,i)=>({x:x+i%3*w/2,y:y+Math.floor(i/3)*h/2}))});
  let edit=initial(),mode='translate',zoomed=false,drag,scheduled=false;
  const preview=makeBuffer(720,420);preview.className='layer-transform-preview';preview.setAttribute('aria-label','Layer transform preview');
  const chooser=document.createElement('div');chooser.className='chips';
  const tabs=[['translate','Translate/Scale'],['perspective','Perspective Deform'],['mesh','Mesh Deform']]
    .map(([key,label])=>button(label,()=>{mode=key;sync();},null,'text-button'));
  chooser.append(...tabs);
  const repeat=document.createElement('input');repeat.type='checkbox';
  let controls;
  function mapped(u,v){
    let p;
    if(mode==='perspective')p=quadMap(edit.perspective,u,v);
    else if(mode==='mesh')p=meshMap(edit.mesh,u,v);
    else{
      const a=edit.angle*Math.PI/180,dx=(u-.5)*w*edit.scale,dy=(v-.5)*h*edit.scale;
      p={x:x+w/2+dx*Math.cos(a)-dy*Math.sin(a),y:y+h/2+dx*Math.sin(a)+dy*Math.cos(a)};
    }
    return {x:p.x+edit.dx,y:p.y+edit.dy};
  }
  const cornerCoords=[[0,0],[1,0],[1,1],[0,1]];
  const handles=()=>mode==='mesh'?edit.mesh.map((p,i)=>mapped(i%3/2,Math.floor(i/3)/2)):cornerCoords.map(([u,v])=>mapped(u,v));
  const originalWidth=Math.max(80,w),originalHeight=Math.max(80,h);
  function projection(){
    const fit=Math.min(preview.width/(originalWidth*1.55),preview.height/(originalHeight*1.55))*(zoomed?1.4:1);
    return {fit,ox:preview.width/2-(x+w/2)*fit,oy:preview.height/2-(y+h/2)*fit};
  }
  const turnHandle=points=>rotationHandle(points);
  function render(){
    const g=preview.getContext('2d'),{fit,ox,oy}=projection();
    resetContext(g,preview.width,preview.height);
    g.fillStyle=g.createPattern(paperTile('light'),'repeat');g.fillRect(0,0,preview.width,preview.height);
    g.setTransform(fit,0,0,fit,ox,oy);
    if(repeat.checked)g.drawImage(bitmap,x,y);
    if(mode==='translate'){
      const [a,b,,d]=handles();g.save();g.transform((b.x-a.x)/w,(b.y-a.y)/w,(d.x-a.x)/h,(d.y-a.y)/h,a.x,a.y);
      g.drawImage(bitmap,0,0);g.restore();
    }else drawDeformedLayer(g,source,mapped,mode==='perspective'?8:4);
    const points=handles().map(p=>({x:p.x*fit+ox,y:p.y*fit+oy}));
    g.setTransform(1,0,0,1,0,0);g.strokeStyle='#235b9c';g.lineWidth=2;
    const edges=mode==='mesh'?[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]]:[[0,1,2,3,0]];
    for(const path of edges){
      g.beginPath();g.moveTo(points[path[0]].x,points[path[0]].y);
      for(const n of path.slice(1))g.lineTo(points[n].x,points[n].y);
      g.stroke();
    }
    if(mode==='translate'){
      const turn=turnHandle(points);g.beginPath();g.moveTo(turn.anchor.x,turn.anchor.y);g.lineTo(turn.x,turn.y);g.stroke();
      points.push(turn);
    }
    g.fillStyle='#fff';
    for(const point of points){g.beginPath();g.arc(point.x,point.y,8,0,Math.PI*2);g.fill();g.stroke();}
  }
  function schedule(){
    if(scheduled)return;
    scheduled=true;requestAnimationFrame(()=>{scheduled=false;if(preview.isConnected)render();});
  }
  function numeric(label,key,min,max,step){
    const input=range(min,max,edit[key]),value=document.createElement('output'),row=document.createElement('div');
    input.step=step;input.setAttribute('aria-label',label);row.className='layer-transform-value';
    const text=document.createElement('span');text.textContent=label;
    const refresh=()=>{input.value=edit[key];value.value=String(Math.round(edit[key]*100)/100);};
    const change=n=>{edit[key]=clamp(n,min,max);refresh();schedule();};
    input.oninput=()=>change(Number(input.value));
    row.append(text,iconButton('Decrease '+label,'minus',()=>change(edit[key]-step)),input,
      iconButton('Increase '+label,'plus',()=>change(edit[key]+step)),value);
    return {row,refresh};
  }
  const xControl=numeric('Translation X (px)','dx',-paper.width,paper.width,1);
  const yControl=numeric('Translation Y (px)','dy',-paper.height,paper.height,1);
  const scaleControl=numeric('Scale','scale',.1,4,.05),rotateControl=numeric('Rotation','angle',-180,180,1);
  controls=[xControl,yControl,scaleControl,rotateControl];
  function sync(){
    tabs.forEach((tab,i)=>setPressed(tab,['translate','perspective','mesh'][i]===mode));
    scaleControl.row.hidden=rotateControl.row.hidden=mode!=='translate';
    controls.forEach(control=>control.refresh());schedule();
  }
  const local=event=>{
    const r=preview.getBoundingClientRect();
    return {x:(event.clientX-r.left)*preview.width/r.width,y:(event.clientY-r.top)*preview.height/r.height};
  };
  preview.onpointerdown=event=>{
    if(event.button!==0)return;
    const {fit,ox,oy}=projection(),point=local(event);
    const handlesOnScreen=handles().map(p=>({x:p.x*fit+ox,y:p.y*fit+oy}));
    if(mode==='translate')handlesOnScreen.push(turnHandle(handlesOnScreen));
    const nearest=handlesOnScreen.map(p=>Math.hypot(p.x-point.x,p.y-point.y));
    const corner=nearest.indexOf(Math.min(...nearest));
    const hit=nearest[corner]<=27?corner:-1;
    drag={id:event.pointerId,point,prior:structuredClone(edit),hit};
    preview.setPointerCapture(event.pointerId);
  };
  preview.onpointermove=event=>{
    if(drag?.id!==event.pointerId)return;
    const {fit,ox,oy}=projection(),point=local(event),{prior,hit}=drag;
    const dx=(point.x-drag.point.x)/fit,dy=(point.y-drag.point.y)/fit;
    if(hit<0){edit.dx=clamp(prior.dx+dx,-paper.width,paper.width);edit.dy=clamp(prior.dy+dy,-paper.height,paper.height);}
    else if(mode==='translate'){
      const cx=(x+w/2+edit.dx)*fit+ox,cy=(y+h/2+edit.dy)*fit+oy;
      if(hit===4){
        const turn=Math.atan2(point.y-cy,point.x-cx)-Math.atan2(drag.point.y-cy,drag.point.x-cx);
        edit.angle=normalizedAngle(prior.angle*Math.PI/180+turn)*180/Math.PI;
      }else edit.scale=clamp(prior.scale*Math.hypot(point.x-cx,point.y-cy)/
        Math.max(1,Math.hypot(drag.point.x-cx,drag.point.y-cy)),.1,4);
    }else{
      const points=mode==='perspective'?edit.perspective:edit.mesh;
      const node=mode==='perspective'?prior.perspective[hit]:prior.mesh[hit];
      points[hit]={x:clamp(node.x+dx,x-w*2,x+w*3),y:clamp(node.y+dy,y-h*2,y+h*3)};
    }
    controls.forEach(control=>control.refresh());schedule();
  };
  preview.onpointerup=()=>{drag=null;};
  preview.onpointercancel=()=>{if(drag){edit=drag.prior;drag=null;sync();}};
  repeat.onchange=schedule;
  const operations=document.createElement('div');operations.className='chips';
  operations.append(iconButton('Magnify transform preview','expand',()=>{zoomed=!zoomed;schedule();}),
    iconButton('Reset transform','redo',()=>{edit=initial();sync();}),formField('Repeat (keep original)',repeat));
  const confirm=button('Confirm transform',null,'check','primary');
  bindSelectionTap(confirm,async()=>{
    if(!layerSnapshotCurrent(state))return;
    confirm.disabled=true;
    try{
      let op;
      if(mode==='translate'){
        const [a,b,,d]=handles();
        op=await encodeLassoBitmap(bitmap,'image',a.x,a.y);
        op.matrix=[(b.x-a.x)/w,(b.y-a.y)/w,(d.x-a.x)/h,(d.y-a.y)/h,a.x,a.y];
      }else{
        const corners=handles();
        const bounds=[Math.floor(Math.min(...corners.map(p=>p.x))),Math.floor(Math.min(...corners.map(p=>p.y))),
          Math.ceil(Math.max(...corners.map(p=>p.x))),Math.ceil(Math.max(...corners.map(p=>p.y)))];
        if(bounds.some(n=>!Number.isFinite(n)))throw Error('Move the handles apart to restore the shape.');
        // Keep commits pixel-bounded on both fixed paper and the infinite canvas.
        const warp=renderLayerWarp(source,mapped,mode==='perspective'?32:12,bounds);
        op=await encodeLassoBitmap(warp.canvas,'image',warp.x,warp.y);op.w=warp.w;op.h=warp.h;
      }
      if(!layerSnapshotCurrent(state)||!preview.isConnected)return;
      closeDialog();history();
      if(repeat.checked)state.layer.ops=appendOps(state.ops,[op]);
      else{delete state.layer.sample;state.layer.kind='raster';state.layer.ops=[op];}
      changed();refreshLayers();
    }catch(error){showToast(error.message||'Could not apply the transform.');confirm.disabled=false;}
  });
  const actions=document.createElement('div');actions.className='layer-transform-actions';
  const cancel=button('Cancel transform',closeDialog,'close');
  actions.append(cancel,confirm);
  const editor=document.createElement('div'),settings=document.createElement('div');
  editor.className='layer-transform-editor';settings.className='layer-transform-settings';
  settings.append(operations,...controls.map(control=>control.row));
  editor.append(chooser,preview,settings);
  dialog('Transform layer',[editor,actions]);
  sync();
}

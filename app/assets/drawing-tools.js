'use strict';

let region = null;

function clearRegion(){
  region=null;
  if(preview?.type==='transform')preview=null;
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
  }else if(gesture?.type==='lasso'){
    corners=gesture.points.map(toScreen);
  }else if(gesture?.type==='select'){
    const a=gesture.start,b=gesture.end;
    corners=[a,{x:b.x,y:a.y},b,{x:a.x,y:b.y}].map(toScreen);
  }else return;
  g.save();g.setTransform(dpr,0,0,dpr,0,0);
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

function rasterSource(bitmap){
  return new Promise((resolve,reject)=>{
    bitmap.toBlob(blob=>{
      if(!blob){reject(new Error('Could not encode pixels'));return;}
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(reader.error);
      reader.readAsDataURL(blob);
    });
  });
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

let fillInProgress=false;
async function fillAt(point){
  if(fillInProgress)return;
  const item=project,layer=selectedLayer(),ops=layer.ops,fillColor=color;
  const [x,y,right,bottom]=exportBounds(item).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const w=right-x,h=bottom-y, px=Math.floor(point.x)-x,py=Math.floor(point.y)-y;
  if(px<0||py<0||px>=w||py>=h){showToast('Tap inside the artwork bounds to fill.');return;}
  if(w*h>10000000||Math.max(w,h)>4096){showToast('This artwork is too large to fill at once.');return;}
  fillInProgress=true;
  try{
    const images=item.layers.flatMap(layer=>layer.visible?layer.ops.filter(op=>op.type==='image'||op.type==='transform'):[]);
    await Promise.allSettled(images.map(op=>getBitmap(op.src).decode()));
    if(project!==item||selectedLayer()!==layer||layer.ops!==ops||!layer.visible)return;
    const source=makeBuffer(w,h),g=source.getContext('2d',{willReadFrequently:true});
    compositeArtwork(source,item,[x,y,right,bottom],1,paperColor(),makeBuffer(1,1));
    const pixels=g.getImageData(0,0,w,h).data;
    const start=(py*w+px)*4,red=pixels[start],green=pixels[start+1],blue=pixels[start+2];
    const {visited,minX,maxX,minY,maxY}=connectedMask(w,h,[py*w+px],i=>
      Math.abs(pixels[i*4]-red)<=32&&Math.abs(pixels[i*4+1]-green)<=32&&Math.abs(pixels[i*4+2]-blue)<=32);
    const fw=maxX-minX+1,fh=maxY-minY+1;
    const out=makeBuffer(fw,fh),output=out.getContext('2d');
    const image=output.createImageData(fw,fh);
    const r=parseInt(fillColor.slice(1,3),16),gg=parseInt(fillColor.slice(3,5),16),b=parseInt(fillColor.slice(5,7),16);
    for(let row=0;row<fh;row++)for(let col=0;col<fw;col++){
      if(!visited[(row+minY)*w+col+minX])continue;
      const index=(row*fw+col)*4;
      image.data[index]=r;image.data[index+1]=gg;image.data[index+2]=b;image.data[index+3]=255;
    }
    output.putImageData(image,0,0);
    const src=await rasterSource(out);
    await getBitmap(src).decode();
    if(project!==item||selectedLayer()!==layer||layer.ops!==ops||!layer.visible){
      showToast('The layer changed. Tap again to fill.');return;
    }
    history();layer.ops=[...layer.ops,{type:'image',src,x:x+minX,y:y+minY,w:fw,h:fh}];changed();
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
  let minX=w,maxX=-1,minY=h,maxY=-1;
  while(stack.length){
    const at=stack.pop();
    if(!matches(at))continue;
    const row=Math.floor(at/w),rowStart=row*w,rowEnd=rowStart+w-1;
    let first=at,last=at;
    while(first>rowStart&&matches(first-1))first--;
    while(last<rowEnd&&matches(last+1))last++;
    visited.fill(1,first,last+1);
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
  return {visited,minX,maxX,minY,maxY};
}

let duplicateInProgress=false;
async function duplicateLasso(points){
  if(points.length<3||duplicateInProgress)return;
  const item=project,layer=selectedLayer(),ops=layer.ops;
  const [x,y,right,bottom]=exportBounds({...item,layers:[layer]}).map((n,i)=>i<2?Math.floor(n):Math.ceil(n));
  const w=right-x,h=bottom-y;
  if(w*h>10000000||Math.max(w,h)>4096){showToast('This layer is too large to duplicate at once.');return;}
  duplicateInProgress=true;
  try{
    const images=ops.filter(op=>op.type==='image'||op.type==='transform');
    await Promise.allSettled(images.map(op=>getBitmap(op.src).decode()));
    if(project!==item||selectedLayer()!==layer||layer.ops!==ops||!layer.visible)return;
    const raster=makeBuffer(w,h),g=raster.getContext('2d',{willReadFrequently:true});
    g.translate(-x,-y);renderLayer(g,layer,null);
    const pixels=g.getImageData(0,0,w,h).data;
    const mask=makeBuffer(w,h),m=mask.getContext('2d',{willReadFrequently:true});
    m.beginPath();m.moveTo(points[0].x-x,points[0].y-y);
    for(const point of points.slice(1))m.lineTo(point.x-x,point.y-y);
    m.closePath();m.fill();
    const enclosed=m.getImageData(0,0,w,h).data;
    const eligible=i=>pixels[i*4+3]>=8;
    const seeds=[];
    for(let row=0;row<h;row++){
      let previous=false;
      for(let col=0;col<w;col++){
        const i=row*w+col,inside=enclosed[i*4+3]>0&&eligible(i);
        if(inside&&!previous)seeds.push(i);
        previous=inside;
      }
    }
    if(!seeds.length){showToast('Draw around artwork on the active layer.');return;}
    const {visited,minX,maxX,minY,maxY}=connectedMask(w,h,seeds,eligible,true);
    const dw=maxX-minX+1,dh=maxY-minY+1;
    const out=makeBuffer(dw,dh),o=out.getContext('2d');
    const copied=o.createImageData(dw,dh);
    for(let row=0;row<dh;row++)for(let col=0;col<dw;col++){
      const i=(row+minY)*w+col+minX;
      if(!visited[i])continue;
      const source=i*4,target=(row*dw+col)*4;
      copied.data[target]=pixels[source];copied.data[target+1]=pixels[source+1];
      copied.data[target+2]=pixels[source+2];copied.data[target+3]=pixels[source+3];
    }
    o.putImageData(copied,0,0);
    const src=await rasterSource(out);
    await getBitmap(src).decode();
    if(project!==item||selectedLayer()!==layer||layer.ops!==ops||!layer.visible){
      showToast('The layer changed. Draw the outline again.');return;
    }
    const dx=item.surface==='fixed'?clamp(24,-minX,w-1-maxX):24;
    const dy=item.surface==='fixed'?clamp(24,-minY,h-1-maxY):24;
    addLayer(makeLayer(layer.name+' copy',{ops:[{type:'image',src,x:x+minX+dx,y:y+minY+dy,w:dw,h:dh}]}));
    showToast('Connected artwork duplicated on a new layer.');
  }catch{showToast('Could not duplicate this selection.');}
  finally{duplicateInProgress=false;}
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

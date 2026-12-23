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
  const item=project,layer=selectedLayer(),ops=layer.ops,fillColor=color,fillAlpha=opacity;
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
    const visited=new Uint8Array(w*h),stack=[py*w+px];
    const matches=i=>!visited[i]&&Math.abs(pixels[i*4]-red)<=32&&
      Math.abs(pixels[i*4+1]-green)<=32&&Math.abs(pixels[i*4+2]-blue)<=32;
    let minX=px,maxX=px,minY=py,maxY=py;
    while(stack.length){
      const at=stack.pop();
      if(!matches(at))continue;
      const row=Math.floor(at/w),rowStart=row*w,rowEnd=rowStart+w-1;
      let first=at,last=at;
      while(first>rowStart&&matches(first-1))first--;
      while(last<rowEnd&&matches(last+1))last++;
      minX=Math.min(minX,first-rowStart);maxX=Math.max(maxX,last-rowStart);
      minY=Math.min(minY,row);maxY=Math.max(maxY,row);
      let above=false,below=false;
      for(let i=first;i<=last;i++){
        visited[i]=1;
        const up=row>0&&matches(i-w),down=row<h-1&&matches(i+w);
        if(up&&!above)stack.push(i-w);
        if(down&&!below)stack.push(i+w);
        above=up;below=down;
      }
    }
    const fw=maxX-minX+1,fh=maxY-minY+1;
    const out=makeBuffer(fw,fh),output=out.getContext('2d');
    const image=output.createImageData(fw,fh);
    const r=parseInt(fillColor.slice(1,3),16),gg=parseInt(fillColor.slice(3,5),16),b=parseInt(fillColor.slice(5,7),16);
    for(let row=0;row<fh;row++)for(let col=0;col<fw;col++){
      if(!visited[(row+minY)*w+col+minX])continue;
      const index=(row*fw+col)*4;
      image.data[index]=r;image.data[index+1]=gg;image.data[index+2]=b;image.data[index+3]=Math.round(fillAlpha*255);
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

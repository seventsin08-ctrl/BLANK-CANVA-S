'use strict';

const MAX_BRUSH_BYTES=64*1024;
const MAX_RESULTS=6;

async function inflateBrush(bytes){
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const reader=stream.getReader(),output=new Uint8Array(MAX_BRUSH_BYTES);
  let size=0;
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)return output.subarray(0,size);
      if(size+value.length>output.length)throw Error('Brush preset is too large.');
      output.set(value,size);size+=value.length;
    }
  }finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}

async function readIbisBrush(payload){
  // Verified IPBZ fields are documented at github.com/pawfetticious/WhatTheBrush.
  const bytes=await inflateBrush(payload.subarray(8));
  if(bytes.length<0xca)throw Error('Incomplete brush preset.');
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  if(view.getUint32(0)!==0x01000202||view.getUint32(8)!==0x00020000||
    view.getUint32(4)!==bytes.length-12||view.getInt32(bytes.length-4)!==4-bytes.length)
    throw Error('Unrecognized brush preset layout.');
  const size=view.getFloat32(0x14),opacity=view.getFloat32(0x24);
  const nameEnd=0xc6+view.getUint16(0xc4);
  if(nameEnd>bytes.length-4||!Number.isFinite(size)||size<=0||!Number.isFinite(opacity)||opacity<0||opacity>1)
    throw Error('Invalid brush settings.');
  let name='';
  try{name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0xc6,nameEnd));}catch{}
  const patternOffset=nameEnd+0x58;
  const pattern=patternOffset+4<=bytes.length-4?view.getUint32(patternOffset):null;
  return {source:'ibisPaint',name,size,opacity,pattern};
}

async function readBrushCode(bytes){
  if(bytes[0]===0x49&&bytes[1]===0x50&&bytes[2]===0x42&&bytes[3]===0x5a)
    return readIbisBrush(bytes);
  const text=new TextDecoder().decode(bytes).trim();
  if(text[0]!=='{')return null;
  const preset=JSON.parse(text);
  if(preset?.format!=='BlankCanvas Brush'||preset.version!==1||!preset.brush)return null;
  const {name,base,size,opacity,rough,tip}=preset.brush;
  return {source:'BlankCanvas',name,base,size,opacity,rough,tip};
}

async function scanBrushImage(file){
  const bitmap=await createImageBitmap(file);
  if(bitmap.width*bitmap.height>32_000_000){bitmap.close();throw Error('Choose a smaller image or crop around the QR codes.');}
  const ratio=Math.min(1,1440/Math.max(bitmap.width,bitmap.height));
  const width=Math.max(1,Math.round(bitmap.width*ratio)),height=Math.max(1,Math.round(bitmap.height*ratio));
  const canvas=new OffscreenCanvas(width,height),g=canvas.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#fff';g.fillRect(0,0,width,height);
  try{g.drawImage(bitmap,0,0,width,height);}finally{bitmap.close();}

  const found=[],seen=new Set();
  function scan(x,y,w,h,inversionAttempts='dontInvert'){
    const frame=g.getImageData(x,y,w,h);
    const code=self.jsQR(frame.data,w,h,{inversionAttempts});
    if(!code)return false;
    const {topLeftCorner,topRightCorner,bottomLeftCorner,bottomRightCorner}=code.location;
    const corners=[topLeftCorner,topRightCorner,bottomLeftCorner,bottomRightCorner];
    const left=Math.min(...corners.map(p=>p.x))-4,top=Math.min(...corners.map(p=>p.y))-4;
    const right=Math.max(...corners.map(p=>p.x))+4,bottom=Math.max(...corners.map(p=>p.y))+4;
    g.fillRect(x+left,y+top,right-left,bottom-top);
    const bytes=Uint8Array.from(code.binaryData),signature=bytes.join(',');
    if(!seen.has(signature)){seen.add(signature);found.push({bytes,x:x+left,y:y+top});}
    return true;
  }
  for(let i=0;i<MAX_RESULTS&&scan(0,0,width,height);i++){}
  // Try overlapping bands when several finder patterns share one image.
  const vertical=height>=width,length=vertical?height:width;
  const span=Math.ceil(length*.40);
  for(const offset of [0,Math.floor((length-span)/2),length-span]){
    if(found.length>=MAX_RESULTS)break;
    if(vertical)scan(0,offset,width,span);else scan(offset,0,span,height);
  }
  if(!found.length)scan(0,0,width,height,'attemptBoth');
  const brushes=[];let invalid=0;
  for(const code of found.sort((a,b)=>a.y-b.y||a.x-b.x)){
    try{
      const brush=await readBrushCode(code.bytes);
      if(brush)brushes.push(brush);else invalid++;
    }catch{invalid++;}
  }
  return {brushes,invalid};
}

self.onmessage=async event=>{
  try{self.postMessage(await scanBrushImage(event.data));}
  catch(error){self.postMessage({error:error.message||'Could not read this image.'});}
};

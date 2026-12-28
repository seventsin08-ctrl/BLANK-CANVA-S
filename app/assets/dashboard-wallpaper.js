'use strict';

const dashboardWallpaperScopes=['all','home','learn','stats','profile','settings'];
const dashboardWallpaperPositions=['center','top','bottom','left','right'];
const dashboardWallpaperLimit=150*1024;
let dashboardWallpaperRaw,dashboardWallpaperCache;

function validDashboardWallpapers(value){
  return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([key,entry])=>
    dashboardWallpaperScopes.includes(key)&&(entry===null?key!=='all':
      entry&&typeof entry==='object'&&typeof entry.image==='string'&&
      entry.image.length<=dashboardWallpaperLimit&&/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(entry.image)&&
      Number.isInteger(entry.visibility)&&entry.visibility>=0&&entry.visibility<=100&&
      dashboardWallpaperPositions.includes(entry.position)));
}

function readDashboardWallpapers(){
  const raw=activePref('dashboardWallpapers');
  if(raw!==dashboardWallpaperRaw){
    dashboardWallpaperRaw=raw;
    dashboardWallpaperCache={};
    try{
      const parsed=JSON.parse(raw);
      if(validDashboardWallpapers(parsed))dashboardWallpaperCache=parsed;
    }catch{}
  }
  return dashboardWallpaperCache;
}

function saveDashboardWallpaper(scope,entry){
  const next={...readDashboardWallpapers()};
  if(entry===undefined)delete next[scope];
  else next[scope]=entry;
  if(!validDashboardWallpapers(next))return false;
  const raw=JSON.stringify(next);
  if(activePref('dashboardWallpapers',raw)!==raw)return false;
  dashboardWallpaperRaw=raw;
  dashboardWallpaperCache=next;
  return true;
}

async function encodeDashboardWallpaper(file){
  if(file.type&&!file.type.startsWith('image/'))throw Error('Choose an image file.');
  if(file.size>12*1024*1024)throw Error('Choose an image under 12 MB.');
  const url=URL.createObjectURL(file);
  try{
    const image=new Image();
    image.src=url;
    try{await image.decode();}catch{throw Error('This image could not be opened.');}
    const width=image.naturalWidth,height=image.naturalHeight;
    if(!width||!height||width*height>32_000_000)throw Error('Choose an image under 32 megapixels.');
    const canvas=makeBuffer(1,1),context=canvas.getContext('2d');
    for(const [size,quality] of [[1440,.8],[1100,.72],[800,.66],[560,.62]]){
      const scale=Math.min(1,size/Math.max(width,height));
      canvas.width=Math.max(1,Math.round(width*scale));
      canvas.height=Math.max(1,Math.round(height*scale));
      context.fillStyle='#fff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(image,0,0,canvas.width,canvas.height);
      let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
      if(blob?.type!=='image/webp')blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
      if(blob&&Math.ceil(blob.size/3)*4+32<=dashboardWallpaperLimit){
        return await new Promise((resolve,reject)=>{
          const reader=new FileReader();
          reader.onload=()=>resolve(reader.result);
          reader.onerror=()=>reject(reader.error);
          reader.readAsDataURL(blob);
        });
      }
    }
    throw Error('This image could not be reduced enough to save.');
  }finally{URL.revokeObjectURL(url);}
}

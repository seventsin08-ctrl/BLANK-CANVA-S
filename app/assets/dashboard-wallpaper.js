'use strict';

const dashboardWallpaperScopes=['all','home','learn','stats','profile','settings','canvas','docks'];
const dashboardWallpaperPositions=['center','top','bottom','left','right'];
const dashboardWallpaperLimit=150*1024;
const wallpaperMaxSide=8192;
const wallpaperMaxPixels=32_000_000;
const wallpaperMaxFileBytes=12*1024*1024;
let dashboardWallpaperRaw,dashboardWallpaperCache;
let appliedCanvasBackground,appliedDockBackground;

function validDashboardWallpapers(value){
  return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([key,entry])=>
    dashboardWallpaperScopes.includes(key)&&(entry===null?key!=='all':
      entry&&typeof entry==='object'&&Number.isInteger(entry.visibility)&&entry.visibility>=0&&entry.visibility<=100&&
      (typeof entry.color==='string'?/^#[a-f0-9]{6}$/i.test(entry.color)&&entry.image===undefined:
        key!=='docks'&&typeof entry.image==='string'&&entry.image.length<=dashboardWallpaperLimit&&
        /^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(entry.image)&&dashboardWallpaperPositions.includes(entry.position))));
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

function dashboardBackgroundFor(wallpapers,scope){
  if(scope==='canvas')return activePref('shareDashboardWallpaper')==='yes'?wallpapers.all:wallpapers.canvas;
  if(scope==='docks')return wallpapers.docks;
  return Object.hasOwn(wallpapers,scope)?wallpapers[scope]:wallpapers.all;
}

function applyDrawingBackgrounds(){
  const backgrounds=readDashboardWallpapers();
  const canvasBackground=dashboardBackgroundFor(backgrounds,'canvas')??undefined;
  const dockBackground=backgrounds.docks??undefined;
  if(canvasBackground!==appliedCanvasBackground){
    appliedCanvasBackground=canvasBackground;
    applyCanvasBackground(canvasBackground);
  }
  if(dockBackground!==appliedDockBackground){
    appliedDockBackground=dockBackground;
    const studio=$('studio');
    studio.toggleAttribute('data-dock-tint',Boolean(dockBackground));
    if(dockBackground){
      studio.style.setProperty('--dock-tint',dockBackground.color);
      studio.style.setProperty('--dock-tint-strength',dockBackground.visibility*.42+'%');
    }else{
      studio.style.removeProperty('--dock-tint');
      studio.style.removeProperty('--dock-tint-strength');
    }
  }
}

function applyCanvasBackground(canvasBackground){
  const workspace=$('workspace');
  if(canvasBackground){
    workspace.dataset.canvasBackground=canvasBackground.image?'wallpaper':'color';
    workspace.style.setProperty('--workspace-background-strength',canvasBackground.visibility*.5+'%');
    if(canvasBackground.image){
      workspace.style.setProperty('--workspace-wallpaper','url("'+canvasBackground.image+'")');
      workspace.style.setProperty('--workspace-wallpaper-position',canvasBackground.position);
      workspace.style.removeProperty('--workspace-color');
    }else{
      workspace.style.setProperty('--workspace-color',canvasBackground.color);
      workspace.style.removeProperty('--workspace-wallpaper');
      workspace.style.removeProperty('--workspace-wallpaper-position');
    }
  }else{
    delete workspace.dataset.canvasBackground;
    for(const name of ['--workspace-background-strength','--workspace-wallpaper','--workspace-wallpaper-position','--workspace-color']){
      workspace.style.removeProperty(name);
    }
  }
}

async function encodeDashboardWallpaper(file){
  if(file.type&&!file.type.startsWith('image/'))throw Error('Choose an image file.');
  if(file.size>wallpaperMaxFileBytes)throw Error('Wallpaper files must be 12 MiB (12,582,912 bytes) or smaller.');
  const url=URL.createObjectURL(file);
  try{
    const image=new Image();
    image.src=url;
    try{await image.decode();}catch{throw Error('This image could not be opened.');}
    const width=image.naturalWidth,height=image.naturalHeight;
    if(!width||!height||width>wallpaperMaxSide||height>wallpaperMaxSide||width*height>wallpaperMaxPixels){
      throw Error('Use an image up to 8,192 px per side and 32,000,000 pixels total.');
    }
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

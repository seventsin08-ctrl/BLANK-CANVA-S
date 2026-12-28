'use strict';

const workspacePreferenceValues={
  dark:['yes','no'],dockHand:['left','right'],fingerDrawing:['yes','no'],
  soundEnabled:['true','false'],galleryView:['covers','pages'],welcomeComplete:['yes','no'],
  appearanceMode:['system','light','dark'],uiAccent:['neutral','blue','violet','green','rose','amber'],
  glassStrength:['subtle','balanced','strong'],colorPaletteShape:['circle','triangle','box'],
  colorPaletteSelectorEnabled:['yes','no'],floatingColorPaletteEnabled:['yes','no'],supportReminders:['yes','no'],
  shareDashboardWallpaper:['yes','no']
};
const workspacePreferenceKeys=[...Object.keys(workspacePreferenceValues),
  'soundVolume','usageStats','localProfile','customBrushes','swatchPalettes','brushSizes','strokeStabilizer','lassoFillStabilizer',
  'trayFavorites','focusShortcuts','focusPosition','referenceWindowPosition','colorPalettePosition','canvasOrder','dashboardWallpapers'];
const validBackupId=value=>typeof value==='string'&&/^[a-z0-9:-]{1,140}$/i.test(value);
const validCount=value=>Number.isSafeInteger(value)&&value>=0&&value<Number.MAX_SAFE_INTEGER;
const validHex=value=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value);
const plainRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);

function validateWorkspacePreferences(source){
  if(!plainRecord(source))throw Error('Invalid preferences');
  const result=[];
  for(const key of workspacePreferenceKeys){
    if(!Object.hasOwn(source,key))continue;
    const raw=source[key];
    const limit=key==='dashboardWallpapers'?2*1024*1024:1024*1024;
    if(typeof raw!=='string'||raw.length>limit)throw Error('Invalid preference');
    if(Object.hasOwn(workspacePreferenceValues,key)){
      if(!workspacePreferenceValues[key].includes(raw))throw Error('Invalid preference');
    }else{
      const value=JSON.parse(raw);
      const checks={
        soundVolume:()=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100,
        usageStats:()=>plainRecord(value)&&validCount(value.sessions)&&validCount(value.exports)&&
          plainRecord(value.days)&&Object.entries(value.days).every(([date,count])=>/^\d{4}-\d{1,2}-\d{1,2}$/.test(date)&&validCount(count))&&
          Array.isArray(value.completed)&&value.completed.every(index=>validCount(index)&&index<100),
        localProfile:()=>plainRecord(value)&&typeof value.name==='string'&&value.name.length<=60&&
          typeof value.email==='string'&&value.email.length<=120&&
          (value.nickname===undefined||typeof value.nickname==='string'&&value.nickname.length<=40)&&
          (value.avatar===undefined||typeof value.avatar==='string'&&value.avatar.length<=512*1024&&
            /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(value.avatar)),
        customBrushes:()=>plainRecord(value)&&Object.entries(value).every(([id,brush])=>validBackupId(id)&&
          plainRecord(brush)&&Object.hasOwn(brushes,brush.base)&&typeof brush.name==='string'&&
          brush.name.length<=140&&Number.isFinite(brush.size)&&brush.size>=1&&brush.size<=240&&
          (brush.tip===undefined||validBrushTip(brush.tip))&&
          (brush.rough===undefined||Number.isFinite(brush.rough)&&brush.rough>=0&&brush.rough<=100)&&
          (brush.opacity===undefined||Number.isFinite(brush.opacity)&&brush.opacity>=0&&brush.opacity<=1)),
        swatchPalettes:()=>Array.isArray(value)&&value.every(palette=>plainRecord(palette)&&validBackupId(palette.id)&&
          typeof palette.name==='string'&&palette.name.length<=36&&Array.isArray(palette.colors)&&palette.colors.every(validHex)),
        brushSizes:()=>plainRecord(value)&&Object.entries(value).every(([id,size])=>validBackupId(id)&&Number.isFinite(size)&&size>=1&&size<=240),
        strokeStabilizer:()=>validStrokePreferences(value),
        lassoFillStabilizer:()=>validCount(value)&&value<=100,
        trayFavorites:()=>Array.isArray(value)&&value.every(id=>validBackupId(id)&&/^(brush|tool):/.test(id)),
        focusShortcuts:()=>Array.isArray(value)&&value.length<=focusShortcutLimit&&
          value.every(id=>validBackupId(id)&&/^(brush|tool|action):/.test(id)),
        focusPosition:()=>value===null||plainRecord(value)&&[value.x,value.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1),
        referenceWindowPosition:()=>value===null||plainRecord(value)&&[value.x,value.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1),
        colorPalettePosition:()=>value===null||plainRecord(value)&&[value.x,value.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1),
        canvasOrder:()=>Array.isArray(value)&&value.length<=10000&&new Set(value).size===value.length&&value.every(validBackupId),
        dashboardWallpapers:()=>validDashboardWallpapers(value)
      };
      if(!checks[key]())throw Error('Invalid preference');
    }
    result.push([key,raw]);
  }
  return result;
}

async function exportWorkspace(){
  await studioReady;
  try{
    const records=await readProjects(null);
    if(!draftProject&&!records.some(record=>record.id===project.id&&record.deletedAt)){
      const index=records.findIndex(record=>record.id===project.id);
      if(index>=0)records[index]=snapshot();else records.push(snapshot());
    }
    const preferences=Object.fromEntries(workspacePreferenceKeys.flatMap(key=>{
      const value=activePref(key);
      return value===null?[]:[[key,value]];
    }));
    const canvases=records.map(item=>({
      id:item.id,revised:item.revised,deletedAt:item.deletedAt??null,backup:canvasBackupData(item),
      view:activePref('canvasView:'+item.id)
    }));
    const data={format:'BlankCanvas Studio',version:1,canvases,preferences};
    const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
    if(blob.size>MAX_BACKUP_BYTES){showToast('This studio exceeds 48 MB. Export editable canvases individually from Sketchbooks.');return;}
    const date=new Date().toISOString().slice(0,10);
    downloadBackup(blob,'BlankCanvas-studio-'+date+'.json','Studio backup downloaded.');
  }catch{showToast('Could not create the studio backup.');}
}

async function readWorkspaceBackup(file){
  if(file.size>MAX_BACKUP_BYTES)throw Error('Backup exceeds the 48 MB limit.');
  const data=JSON.parse(await file.text());
  if(data?.format!=='BlankCanvas Studio'||data.version!==1||!Array.isArray(data.canvases))throw Error('Invalid studio backup');
  const preferences=validateWorkspacePreferences(data.preferences);
  const seen=new Set();
  const canvases=data.canvases.map(record=>{
    if(!record||!validBackupId(record.id)||seen.has(record.id)||!validCount(record.revised)||
      (record.deletedAt!==null&&!validCount(record.deletedAt)))throw Error('Invalid canvas record');
    seen.add(record.id);
    const canvas={...readBackup(record.backup),id:record.id,revised:record.revised,deletedAt:record.deletedAt};
    const view=record.view===null?null:JSON.parse(record.view);
    if(view&&![view.center?.x,view.center?.y,view.zoom,view.rotation].every(Number.isFinite))throw Error('Invalid canvas view');
    return {canvas,view};
  });
  return {canvases,preferences};
}

async function restoreWorkspace(archive){
  await studioReady;
  if(!database)throw Error('Local storage is unavailable');
  if(saveTimer)await saveNow();
  const existing=new Map((await readProjects(null)).map(item=>[item.id,item]));
  const additions=[];
  for(const {canvas,view} of archive.canvases){
    const current=existing.get(canvas.id);
    if(current?.revised===canvas.revised&&Boolean(current.deletedAt)===Boolean(canvas.deletedAt))continue;
    // Keep the current drawing and give the imported edition a stable key for repeated restores.
    if(current)canvas.id=canvas.id.split(':')[0]+':'+canvas.revised+(canvas.deletedAt?':deleted':'');
    if(existing.has(canvas.id)&&existing.get(canvas.id).revised===canvas.revised)continue;
    if(existing.has(canvas.id))canvas.id=id();
    existing.set(canvas.id,canvas);
    additions.push({canvas,view});
  }
  if(additions.length){
    await new Promise((resolve,reject)=>{
      const tx=database.transaction('projects','readwrite');
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(tx.error??Error('Canvas restore canceled'));
      try{
        const store=tx.objectStore('projects');
        for(const {canvas} of additions)store.add(canvas);
      }catch{tx.abort();}
    });
  }
  let preferencesSaved=true;
  for(const [key,value] of archive.preferences){
    if(activePref(key,value)!==value)preferencesSaved=false;
  }
  for(const {canvas,view} of additions){
    if(view)activePref('canvasView:'+canvas.id,JSON.stringify(view));
  }
  return {count:additions.length,preferencesSaved};
}

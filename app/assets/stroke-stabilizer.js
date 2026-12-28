'use strict';

const defaultStrokeSettings={strength:0,method:'realtime',legacy:false,speedTaper:true,fade:false,startFade:20,endFade:20};
let strokePreferences={shared:defaultStrokeSettings,brushes:Object.create(null)};

function validStrokeSettings(value){
  return value&&typeof value==='object'&&Number.isInteger(value.strength)&&value.strength>=0&&value.strength<=100&&
    ['realtime','after'].includes(value.method)&&typeof value.legacy==='boolean'&&typeof value.fade==='boolean'&&
    (value.speedTaper===undefined||typeof value.speedTaper==='boolean')&&
    [value.startFade,value.endFade].every(n=>Number.isInteger(n)&&n>=0&&n<=50);
}
function validStrokePreferences(value){
  return validStrokeSettings(value?.shared)&&value.brushes&&typeof value.brushes==='object'&&!Array.isArray(value.brushes)&&
    Object.entries(value.brushes).every(([key,settings])=>/^[a-z0-9:-]{1,140}$/i.test(key)&&validStrokeSettings(settings));
}
function loadStrokePreferences(){
  try{
    const saved=JSON.parse(activePref('strokeStabilizer'));
    if(validStrokePreferences(saved)){strokePreferences=saved;return;}
  }catch{}
  strokePreferences={shared:defaultStrokeSettings,brushes:Object.create(null)};
}
function strokeSettingsFor(key){
  return Object.hasOwn(strokePreferences.brushes,key)?strokePreferences.brushes[key]:strokePreferences.shared;
}
function lassoFillStrength(){
  const strength=Number(activePref('lassoFillStabilizer'));
  return Number.isInteger(strength)&&strength>=0&&strength<=100?strength:0;
}
function showLassoFillStabilizer(){
  const setting=settingsSlider('Strength',0,100,lassoFillStrength(),()=>{},'%');
  const strength=setting.querySelector('input');
  const hint=document.createElement('p');
  hint.textContent='Steadies the outline as you draw. Set strength to 0% to turn it off.';
  dialog('Lasso Fill Stabilizer',[setting,hint,button('Save settings',()=>{
    if(activePref('lassoFillStabilizer',strength.value)!==strength.value){
      showToast('Could not save stabilizer settings.');return;
    }
    closeDialog();
  },'check','primary')]);
}

function widthForSpeed(speed,minimumWidth){
  const t=clamp((speed-.12)/(1.65-.12),0,1);
  return 1-(1-minimumWidth)*t*t*(3-2*t);
}

function sampleSpeedWidth(state,screen,time){
  // Measure in screen pixels per millisecond so zoom and pressure do not change the response.
  const travel=Math.hypot(screen.x-state.screen.x,screen.y-state.screen.y);
  if(!travel)return state.width;
  const dt=Math.max(1,time-state.time);
  const instant=travel/dt;
  const minimumWidth=state.minimumWidth??.22;
  if(instant>=.8&&travel>=1.4){
    if(state.tipTaper!==false&&state.travel<12&&state.startWidth===undefined){
      // Start from the observed speed so a quick takeoff does not leave a broad shoulder.
      state.speed=instant;
      state.startWidth=widthForSpeed(instant,minimumWidth);
    }
    state.flick=true;
    state.slowFrom=null;
  }else if(state.flick){
    if(instant<=.45){
      state.slowFrom??=state.screen;
      if(Math.hypot(screen.x-state.slowFrom.x,screen.y-state.slowFrom.y)>=8)state.flick=false;
    }else state.slowFrom=null;
  }
  const timeConstant=instant>state.speed?9:22;
  state.speed+=(instant-state.speed)*(-Math.expm1(-dt/timeConstant));
  state.screen=screen;
  state.time=Math.max(time,state.time);
  state.travel+=travel;
  const target=widthForSpeed(state.speed,minimumWidth);
  // A pause can change the estimated speed, but width only recovers with movement.
  state.width=Math.min(target,state.width+travel*.075);
  return state.width;
}

function interpolateSpeedWidth(a,b,t){
  if(a.speedWidth===undefined&&b.speedWidth===undefined)return {};
  const start=a.speedWidth??1,end=b.speedWidth??1;
  return {speedWidth:start+(end-start)*t};
}

function appendSpeedPoint(points,point,viewScale){
  const last=points.at(-1);
  const dx=point.x-last.x,dy=point.y-last.y;
  const steps=clamp(Math.ceil(Math.hypot(dx,dy)*viewScale/4),1,24);
  for(let i=1;i<steps;i++){
    const t=i/steps;
    points.push({x:last.x+dx*t,y:last.y+dy*t,p:last.p+(point.p-last.p)*t,
      ...interpolateSpeedWidth(last,point,t)});
  }
  points.push(point);
}

function speedStrokeProfile(points,tail,state,viewScale,reuse=false){
  if(state.path!==points||state.offsets.length>points.length){
    state.path=points;state.offsets=[0];state.liveProfile=null;
  }
  const offsets=state.offsets;
  function measure(distances,samples,first,previous,offset){
    for(let i=first;i<samples.length;i++){
      const point=samples[i];
      offset+=Math.hypot(point.x-previous.x,point.y-previous.y)*viewScale;
      distances.push(offset);
      previous=point;
    }
  }
  const first=offsets.length;
  measure(offsets,points,first,points[first-1],offsets.at(-1));
  const tailOffsets=[];
  measure(tailOffsets,tail,0,points.at(-1),offsets.at(-1));
  const length=tailOffsets.at(-1)??offsets.at(-1);
  const start=state.startWidth!==undefined?Math.min(12,length*.4):0;
  const end=state.tipTaper!==false&&state.flick?Math.min(14,length*.4):0;
  // The head stops changing after the takeoff. Refresh the provisional tail only.
  const previous=reuse?state.liveProfile:null;
  const result=previous?.start===start?previous.points:
    reuse||start||end||tail.length?points.concat(tail):points;
  if(previous?.start===start){
    result.length=points.length+tail.length;
    for(let i=previous.stableCount;i<points.length;i++)result[i]=points[i];
    for(let i=0;i<tail.length;i++)result[points.length+i]=tail[i];
  }
  const distanceAt=i=>i<points.length?offsets[i]:tailOffsets[i-points.length];
  const edge=t=>t*t*(3-2*t);
  for(let i=previous?.start===start?previous.stableCount:0;start&&distanceAt(i)<start;i++)
    result[i]={...result[i],speedWidth:Math.min(result[i].speedWidth??1,state.startWidth)*edge(distanceAt(i)/start)};
  for(let i=result.length-1;end&&length-distanceAt(i)<end;i--)
    result[i]={...result[i],speedWidth:(result[i].speedWidth??1)*edge((length-distanceAt(i))/end)};
  // Cache the part behind the moving taper even when the current tip is broad.
  let stableCount=points.length;
  while(stableCount>1&&offsets.at(-1)-offsets[stableCount-1]<14)stableCount--;
  const profile={points:result,stableCount,start};
  if(reuse)state.liveProfile=profile;
  return profile;
}

function appendPenDisc(path,x,y,radius){
  if(!radius)return;
  path.moveTo(x+radius,y);
  path.arc(x,y,radius,0,Math.PI*2);
  path.closePath();
}

function appendPenSpan(path,x,y,radius,toX,toY,toRadius){
  const dx=toX-x,dy=toY-y,distance=Math.hypot(dx,dy);
  if(distance){
    const nx=-dy/distance,ny=dx/distance;
    path.moveTo(x-nx*radius,y-ny*radius);
    path.lineTo(toX-nx*toRadius,toY-ny*toRadius);
    path.lineTo(toX+nx*toRadius,toY+ny*toRadius);
    path.lineTo(x+nx*radius,y+ny*radius);
    path.closePath();
  }
  appendPenDisc(path,toX,toY,toRadius);
}

const roundedPenReach=4;
function roundedPenPaths(points,widthAt,first,end,batchSize,projectPoint){
  const last=points.length-1;
  const smoothAt=index=>{
    const point=points[index],reach=Math.min(roundedPenReach,index,last-index);
    let x=point.x*(reach+1),y=point.y*(reach+1);
    for(let i=1;i<=reach;i++){
      const weight=reach+1-i,a=points[index-i],b=points[index+i];
      x+=(a.x+b.x)*weight;y+=(a.y+b.y)*weight;
    }
    const weight=(reach+1)**2;
    const position=projectPoint?projectPoint(x/weight,y/weight):{x:x/weight,y:y/weight};
    return {...position,width:widthAt(point)};
  };
  const paths=[];
  if(first>=end)return paths;
  let a=smoothAt(Math.max(0,first-1)),b=smoothAt(first),c=smoothAt(Math.min(first+1,last));
  for(let offset=first;offset<end;offset+=batchSize){
    const path=new Path2D();
    for(let i=offset;i<Math.min(end,offset+batchSize);i++){
      const fromX=(a.x+b.x)/2,fromY=(a.y+b.y)/2,toX=(b.x+c.x)/2,toY=(b.y+c.y)/2;
      const width=b.width,fromRadius=(a.width+width)/4,toRadius=(width+c.width)/4;
      const bend=Math.hypot(fromX-2*b.x+toX,fromY-2*b.y+toY);
      const steps=clamp(Math.ceil(Math.sqrt(bend/.08)),1,12);
      let x=fromX,y=fromY,radius=fromRadius;
      if(i===offset)appendPenDisc(path,x,y,radius);
      for(let step=1;step<=steps;step++){
        const t=step/steps,u=1-t;
        const nextX=u*u*fromX+2*u*t*b.x+t*t*toX,nextY=u*u*fromY+2*u*t*b.y+t*t*toY;
        const nextRadius=u*u*fromRadius+u*t*width+t*t*toRadius;
        appendPenSpan(path,x,y,radius,nextX,nextY,nextRadius);
        x=nextX;y=nextY;radius=nextRadius;
      }
      a=b;b=c;c=smoothAt(Math.min(i+2,last));
    }
    paths.push(path);
  }
  return paths;
}

function stabilizedPoint(last,point,settings,viewScale){
  const dx=point.x-last.x,dy=point.y-last.y,amount=settings.strength/100;
  const distance=Math.hypot(dx,dy)*viewScale;
  const response=settings.legacy?1/(1+8*amount):1-.74*amount;
  // A fast stroke stays close to the tip. Legacy mode weights each sample more evenly.
  const maxLag=(settings.legacy?38:17)*amount;
  const weight=Math.max(response,1-maxLag/Math.max(.01,distance));
  return {...point,x:last.x+dx*weight,y:last.y+dy*weight};
}
function beginRealtimeStroke(point,time,strength,viewScale){
  return {raw:point,previousRaw:null,corner:null,filtered:point,time,vx:0,vy:0,amount:strength/100,viewScale};
}

function sampleRealtimeStroke(state,point,time){
  // Use event timestamps so high-refresh pens and batched WebView events filter consistently.
  const dt=clamp(time-state.time,1,50);
  const {raw,previousRaw,viewScale}=state;
  const dxRaw=point.x-raw.x,dyRaw=point.y-raw.y;
  const speedWeight=-Math.expm1(-dt/16);
  state.vx+=speedWeight*(dxRaw*viewScale/dt-state.vx);
  state.vy+=speedWeight*(dyRaw*viewScale/dt-state.vy);
  state.corner=null;
  if(previousRaw){
    const ax=raw.x-previousRaw.x,ay=raw.y-previousRaw.y;
    const incoming=Math.hypot(ax,ay)*viewScale,outgoing=Math.hypot(dxRaw,dyRaw)*viewScale;
    // Keep deliberate vertices while rejecting direction changes from small pen jitter.
    if(Math.min(incoming,outgoing)>=1.4&&incoming+outgoing>=4.5&&
      (ax*dxRaw+ay*dyRaw)*viewScale**2<.5*incoming*outgoing){
      state.corner={...raw,p:state.filtered.p};
      state.vx=dxRaw*viewScale/dt;
      state.vy=dyRaw*viewScale/dt;
    }
  }
  const speed=Math.hypot(state.vx,state.vy);
  const follow=speed/(speed+.45);
  const delay=2+state.amount*(4+44*(1-follow)**2);
  const last=state.corner??state.filtered,dx=point.x-last.x,dy=point.y-last.y;
  const limit=(2+12*state.amount)*(1-.60*follow);
  const distance=Math.hypot(dx,dy)*viewScale;
  const weight=Math.max(-Math.expm1(-dt/delay),1-limit/Math.max(.01,distance));
  const pressureWeight=-Math.expm1(-dt/(4+10*state.amount));
  const filtered={...point,x:last.x+dx*weight,y:last.y+dy*weight,p:last.p+(point.p-last.p)*pressureWeight};
  if(dxRaw||dyRaw)state.previousRaw=raw;
  state.raw=point;
  state.filtered=filtered;
  state.time=Math.max(state.time,time);
  return filtered;
}

function realtimeStrokeTail(points,end,viewScale){
  const last=points.at(-1);
  const dx=end.x-last.x,dy=end.y-last.y,length=Math.hypot(dx,dy),screenLength=length*viewScale;
  if(screenLength<.03)return [];
  const tail=[];
  const previous=points.at(-2);
  if(previous&&screenLength>1.2){
    const tx=last.x-previous.x,ty=last.y-previous.y,run=Math.hypot(tx,ty);
    const alignment=run?(dx*tx+dy*ty)/(length*run):0;
    // Ease out along the live tangent when it points toward the pen tip.
    if(alignment>.42){
      const tangent=length*.38/run,cx=last.x+tx*tangent,cy=last.y+ty*tangent;
      const steps=clamp(Math.ceil(screenLength/2),2,6);
      for(let i=1;i<steps;i++){
        const t=i/steps,u=1-t;
        tail.push({x:u*u*last.x+2*u*t*cx+t*t*end.x,y:u*u*last.y+2*u*t*cy+t*t*end.y,p:last.p,
          ...interpolateSpeedWidth(last,end,t)});
      }
    }
  }
  tail.push({...end,p:last.p});
  return tail;
}

function stabilizeFinishedStroke(points,settings,viewScale){
  if(points.length<3)return points;
  const stable=points.slice(),last=points.length-1;
  for(let i=1;i<last;i++)stable[i]=stabilizedPoint(stable[i-1],points[i],settings,viewScale);
  let backward=points[last];
  for(let i=last-1;i>0;i--){
    const point=stable[i];
    backward=stabilizedPoint(backward,points[i],settings,viewScale);
    stable[i]={...point,x:(point.x+backward.x)/2,y:(point.y+backward.y)/2};
  }
  return stable;
}

function fadeFinishedStroke(points,settings){
  if(points.length<2||!settings.startFade&&!settings.endFade)return points;
  const offsets=[0];
  for(let i=1;i<points.length;i++)
    offsets.push(offsets[i-1]+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y));
  const length=offsets.at(-1);
  if(length<.3)return points;
  const start=length*settings.startFade/100,end=length*settings.endFade/100;
  const fade=(distance,span)=>span?Math.min(1,distance/span):1;
  const taperAt=distance=>{
    const t=Math.min(fade(distance,start),fade(length-distance,end));
    return .05+.95*t*t*(3-2*t);
  };
  // Insert a few samples in sparse, fast strokes so both tapers have a smooth profile.
  const extra=[];
  for(let step=1;step<=5;step++){
    if(start)extra.push(start*step/5);
    if(end)extra.push(length-end*step/5);
  }
  extra.sort((a,b)=>a-b);
  const faded=[{...points[0],taper:taperAt(0)}];
  let sample=0;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],from=offsets[i-1],to=offsets[i];
    while(sample<extra.length&&extra[sample]<to){
      const distance=extra[sample++];
      if(distance<=from+.001||to-distance<=.001)continue;
      const t=(distance-from)/(to-from);
      faded.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,p:a.p+(b.p-a.p)*t,taper:taperAt(distance),
        ...interpolateSpeedWidth(a,b,t)});
    }
    faded.push({...b,taper:taperAt(to)});
  }
  return faded;
}

function showStrokeStabilizer(){
  const key=currentBrushKey(),brushName=configBrush(key).name;
  let shared={...strokePreferences.shared};
  let override=Object.hasOwn(strokePreferences.brushes,key)?{...strokePreferences.brushes[key]}:null;
  let scoped=Boolean(override);
  const scope=document.createElement('input'),legacy=document.createElement('input'),fade=document.createElement('input');
  const speedTaper=document.createElement('input');
  for(const toggle of [scope,legacy,fade,speedTaper])toggle.type='checkbox';
  scope.checked=scoped;
  const strength=range(0,100,0),startFade=range(0,50,20),endFade=range(0,50,20);
  const method=selectFrom([['realtime','Real Time'],['after','After']],defaultStrokeSettings.method);
  const summary=document.createElement('p'),pathHint=document.createElement('p');
  summary.className='stroke-settings-note';
  pathHint.className='stroke-settings-note';
  const fadeLengths=document.createElement('div');fadeLengths.className='stroke-settings-lengths';
  function settingRange(label,control,unit){
    const caption=document.createElement('label'),output=document.createElement('output');
    caption.className='stroke-setting-range';
    control.setAttribute('aria-label',label);
    caption.append(label,output,control);
    control.addEventListener('input',()=>{output.value=control.value+unit;});
    return caption;
  }
  const strengthRow=settingRange('Strength',strength,'%');
  fadeLengths.append(settingRange('Start length',startFade,'%'),settingRange('End length',endFade,'%'));
  function readFields(){
    return {strength:Number(strength.value),method:method.value,legacy:legacy.checked,speedTaper:speedTaper.checked,fade:fade.checked,
      startFade:Number(startFade.value),endFade:Number(endFade.value)};
  }
  function updateHints(){
    fadeLengths.hidden=!fade.checked;
    pathHint.textContent=method.value==='realtime'&&!legacy.checked?'Steadies slow lines and keeps sharp turns visible as you draw.':
      method.value==='realtime'?'Smooths each pen sample using the legacy method.':'Smooths the line when you lift the pen.';
  }
  function showFields(){
    const current=scoped?override:shared;
    for(const [field,input] of [['strength',strength],['startFade',startFade],['endFade',endFade]]){
      input.value=current[field];
      input.dispatchEvent(new Event('input'));
    }
    method.value=current.method;
    legacy.checked=current.legacy;
    speedTaper.checked=current.speedTaper!==false;
    fade.checked=current.fade;
    summary.textContent=scoped?'Settings for '+brushName:'Shared settings for brushes without an override.';
    updateHints();
  }
  scope.onchange=()=>{
    if(scoped)override=readFields();else shared=readFields();
    scoped=scope.checked;
    if(scoped&&!override)override={...shared};
    showFields();
  };
  method.onchange=legacy.onchange=fade.onchange=updateHints;
  const fields=document.createElement('div');fields.className='stroke-settings';
  const speedNote=document.createElement('p');speedNote.className='stroke-settings-note';
  speedNote.textContent='Slow strokes keep their width. Fast flicks start fine and end in a point as you draw.';
  const fadeNote=document.createElement('p');fadeNote.className='stroke-settings-note';
  fadeNote.textContent='Force Fade shapes the ends when you lift your pen or finger.';
  fadeLengths.append(fadeNote);
  fields.append(formField('Set for current brush',scope),summary,formField('Speed taper',speedTaper),speedNote,
    strengthRow,formField('Method',method),pathHint,
    formField('Legacy Stabilization',legacy),formField('Force Fade',fade),fadeLengths);
  showFields();
  dialog('Stroke Stabilizer',[fields,button('Save settings',()=>{
    const brushes={...strokePreferences.brushes};
    if(scoped)brushes[key]=readFields();
    else{shared=readFields();delete brushes[key];}
    const next={shared,brushes};
    const value=JSON.stringify(next);
    if(activePref('strokeStabilizer',value)!==value){showToast('Could not save stabilizer settings.');return;}
    strokePreferences=next;
    closeDialog();
  },'check','primary')]);
}

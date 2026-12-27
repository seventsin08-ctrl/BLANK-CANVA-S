'use strict';

// A style identifier is stored with each new stroke so older artwork keeps its original rendering.
const penStyles={
  ink:{width:[.32,1.03,1],speed:.72},
  fineliner:{width:[.83,.17,1],speed:.92},
  ballpoint:{width:[.35,.60,1.1],speed:.78,stamp:'grain',density:[.24,.48]},
  gel:{width:[.91,.24,1.4],speed:.87,nib:[15,.82]},
  techpen:{width:[.84,0,1],speed:.97,square:true},
  calligraphy:{width:[.63,.40,1],speed:.72,nib:[-42,.19]},
  brushpen:{width:[.14,1.40,2],speed:.64},
  hairline:{width:[.60,.19,1.2],speed:.97},
  dip:{width:[.09,1.60,2.75],speed:.80},
  round:{width:[1.04,.23,1],speed:.89},
  block:{width:[1.04,0,1],speed:.94,nib:[4,.39]},
  script:{width:[.38,.68,1.15],speed:.62,nib:[50,.32]},
  marker:{width:[.83,.18,1],speed:.82,nib:[-23,.57],opacity:.64},
  highlighter:{width:[1.05,.06,1],speed:.96,nib:[3,.60],opacity:.27},
  flat:{width:[.84,.33,1],speed:.74,nib:[61,.40]},
  broad:{width:[1.12,.13,1],speed:.84,nib:[-20,.76],opacity:.43},
  velvet:{width:[.78,.32,1.05],speed:.83,stamp:'velvet',density:[.64,.26]},
  washLiner:{width:[.16,1.35,1.5],speed:.79,stamp:'wash',density:[.03,.56],depositPower:2.2,spacing:.36},
  grainLiner:{width:[.43,.72,1.35],speed:.80,stamp:'grain',density:[.47,.45]},
  mangaNib:{width:[.04,1.58,2.2],speed:.68,stamp:'dry',density:[.50,.48]},
  speedNib:{width:[.64,.42,1],speed:.26,nib:[-27,.75],tipTaper:false},
  bristle:{width:[.37,1.05,1.2],speed:.66,stamp:'bristle',density:[.38,.54]}
};

const penStyleFor=key=>Object.hasOwn(penStyles,key)?penStyles[key]:null;
const isRoundedStyle=style=>style&&!style.stamp&&!style.square;

function profiledWidth(op,style,point){
  const [minimum,pressure,power]=style.width;
  return op.size*(minimum+pressure*point.p**power)*(point.taper??1)*(point.speedWidth??1);
}

const penMasks=new Map();
function penMask(kind,color){
  const key=kind+'='+color;
  if(penMasks.has(key))return penMasks.get(key);
  const size=48,middle=size/2;
  const canvas=makeBuffer(size,size),g=canvas.getContext('2d');
  const random=randomSource(493);
  if(kind==='bristle'){
    g.fillStyle=color;
    for(let y=4;y<44;y+=3){
      const dx=y-middle,half=Math.sqrt(middle*middle-dx*dx);
      g.globalAlpha=.24+random()*.74;
      g.fillRect(middle-half,y,2*half,1.1+random());
    }
  }else if(kind==='grain'||kind==='dry'){
    g.fillStyle=color;
    const dry=kind==='dry';
    if(dry){
      g.globalAlpha=.56;g.beginPath();g.ellipse(middle,middle,19,16,0,0,Math.PI*2);g.fill();
    }
    for(let i=0;i<(dry?250:470);i++){
      const angle=random()*Math.PI*2,r=Math.sqrt(random())*22;
      g.globalAlpha=.22+random()*.78;
      const dot=1+random()*(dry?2.2:1.6);
      g.fillRect(middle+Math.cos(angle)*r-dot/2,middle+Math.sin(angle)*r-dot/2,dot,dot);
    }
  }else{
    const gradient=g.createRadialGradient(middle,middle,0,middle,middle,middle);
    gradient.addColorStop(0,color);
    gradient.addColorStop(kind==='velvet'? .73:.38,color);
    gradient.addColorStop(1,'transparent');
    g.fillStyle=gradient;g.fillRect(0,0,size,size);
  }
  penMasks.set(key,canvas);
  if(penMasks.size>24)penMasks.delete(penMasks.keys().next().value);
  return canvas;
}

function drawPenStamps(g,op,points,style,trace,widthAt){
  const stamp=penMask(style.stamp,op.color),[minimum,pressure]=style.density;
  for(let i=trace?.first??0,end=trace?.end??points.length;i<end;i++){
    const a=points[Math.max(0,i-1)],b=points[i];
    const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy);
    const steps=Math.max(1,Math.ceil(distance/Math.max(.60,op.size*(style.spacing??.22))));
    const fromWidth=widthAt(a),toWidth=widthAt(b);
    const bristles=style.stamp==='bristle'&&distance>0;
    const angle=bristles?Math.atan2(dy,dx):0;
    for(let step=1;step<=steps;step++){
      const t=step/steps,w=fromWidth+(toWidth-fromWidth)*t;
      if(w<.02)continue;
      const x=a.x+dx*t,y=a.y+dy*t;
      const force=a.p+(b.p-a.p)*t;
      g.globalAlpha=op.opacity*(minimum+pressure*force**(style.depositPower??1));
      if(bristles){
        g.save();g.translate(x,y);g.rotate(angle);
        g.drawImage(stamp,-w/2,-w/2,w,w);g.restore();
      }else g.drawImage(stamp,x-w/2,y-w/2,w,w);
    }
  }
}

function drawProfiledPen(g,op,points,style,trace,paths,coverage){
  const widthAt=point=>profiledWidth(op,style,point);
  if(style.stamp){drawPenStamps(g,op,points,style,trace,widthAt);return;}
  if(style.square){
    if(coverage&&points.length>1){
      const end=trace?.end??points.length;
      const chunks=paths.square??=[];
      if(!chunks.length){
        for(let i=trace?.first??0;i<end;i+=roundedPenBatch){
          // Keep the shared joint in both pieces so the mask has no seam.
          chunks.push(penOutline(points,widthAt,true,Math.max(0,i-1),Math.min(i+roundedPenBatch,end)));
        }
      }
      g.globalAlpha=1;
      for(const chunk of chunks)g.fill(chunk);
    }else if(points.length>1)g.fill(paths.outline??=penOutline(points,widthAt,true));
    else{
      const p=points[0],width=widthAt(p);
      if(coverage)g.globalAlpha=1;
      g.fillRect(p.x-width/2,p.y-width/2,width,width);
    }
    return;
  }
  g.globalAlpha=coverage?1:op.opacity*(style.opacity??1);
  const opaque=g.globalAlpha===1;
  let projectPoint;
  if(style.nib){
    const [angle,aspect]=style.nib,theta=angle*Math.PI/180;
    const c=Math.cos(theta),s=Math.sin(theta);
    projectPoint=(x,y)=>({x:c*x+s*y,y:(c*y-s*x)/aspect});
    g.transform(c,s,-s*aspect,c*aspect,0,0);
  }
  const chunks=paths.rounded??=roundedPenPaths(points,widthAt,trace?.first??0,trace?.end??points.length,
    opaque?roundedPenBatch:points.length,projectPoint);
  for(const chunk of chunks)g.fill(chunk);
}

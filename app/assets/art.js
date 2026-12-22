'use strict';

const PAPER = { width: 1400, height: 1000 };

function polygon(ctx, points, fill, stroke, weight = 1.5) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(); }
}

function segment(ctx, x, y, a, b, color, width = 1) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(a, b);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function pavilion(ctx) {
  const rng = randomSource(117);
  const ink = '#312f27';
  const sage = '#a4a184';
  const clay = '#b5654b';
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  ctx.fillStyle = '#807d6c'; ctx.font = '600 15px sans-serif';
  ctx.letterSpacing = '4px'; ctx.fillText('FIELD SKETCH', 88, 99);
  ctx.letterSpacing = '0px'; ctx.fillStyle = ink;
  ctx.font = 'italic 62px Georgia, serif'; ctx.fillText('Pavilion Study', 83, 172);
  ctx.font = '19px sans-serif'; ctx.fillStyle = '#716c5d'; ctx.fillText('Timber · concrete · landscape', 91, 207);
  segment(ctx, 91, 228, 304, 228, '#a98472', 1.4);
  ctx.fillStyle = '#777160'; ctx.font = '14px monospace'; ctx.textAlign = 'right';
  ctx.fillText('SHEET 01  /  CONCEPT', 1315, 98); ctx.textAlign = 'left';

  for (let i = 0; i < 21; i++) {
    const y = 684 + i * 8;
    segment(ctx, 130 + rng() * 140, y, 1140 + rng() * 100, y - 89 + rng() * 105, '#8d89652a', 1);
  }
  polygon(ctx, [[197,712],[361,521],[900,492],[1258,628],[1057,819],[590,857]], '#ddd8bf', null);
  polygon(ctx, [[288,698],[737,570],[1234,642],[1099,782],[641,822]], '#a3a38545', null);
  polygon(ctx, [[435,663],[817,533],[1115,649],[892,764],[630,788]], '#3f453e38', null);
  for (let i = 0; i < 360; i++) {
    const x = 165 + rng() * 1090, y = 635 + rng() * 210;
    if (x < 350 && y > 760 || x > 1090 && y > 770) continue;
    segment(ctx, x, y, x + 3 + rng() * 29, y - rng() * 5, '#716b4c38', .8);
  }

  function tree(x,y,height,opacity) {
    ctx.save(); ctx.globalAlpha = opacity;
    segment(ctx, x, y, x + 8, y - height * .89, '#57553e', 3);
    for (let j = 0; j < 17; j++) {
      const f = j / 17;
      const cx = x + (rng() - .5) * height * .52, cy = y - height * (.36 + f * .65);
      const rx = height * (.24 - .12 * f) * (.58 + rng() * .6);
      const points = Array.from({length:12}, (_, k) => {
        const a = k / 12 * Math.PI * 2, rr = .71 + rng() * .38;
        return [cx + Math.cos(a) * rx * rr, cy + Math.sin(a) * rx * .54 * rr];
      });
      polygon(ctx, points, j % 3 === 0 ? '#8c916d56' : '#b1ad7470', j % 3 === 0 ? '#54604465' : null, 1.1);
      if (j % 3 === 0) segment(ctx, x, y - height * .29, cx, cy, '#635d4560', 1.3);
    }
    ctx.restore();
  }
  tree(1025,637,298,.72); tree(1138,697,363,.88); tree(1194,701,247,.65);
  tree(293,656,220,.73); tree(238,705,166,.83);
  tree(875,586,270,.58);

  polygon(ctx, [[287,673],[692,772],[1128,619],[771,556]], '#b7af94', ink, 2.4);
  polygon(ctx, [[287,673],[692,772],[692,799],[287,700]], '#d6cdb4', ink, 2.5);
  polygon(ctx, [[692,772],[1128,619],[1128,643],[692,799]], '#9f9a82', ink, 2.5);
  polygon(ctx, [[353,653],[689,738],[1080,615],[772,550]], '#d5cbb1', ink, 2);
  polygon(ctx, [[387,485],[684,560],[684,723],[387,650]], '#9fa692', ink, 3);
  polygon(ctx, [[684,560],[1046,454],[1046,608],[684,723]], '#d0b197', ink, 3);
  polygon(ctx, [[404,502],[677,568],[677,708],[404,642]], '#7d8a81', ink, 2);
  polygon(ctx, [[404,553],[676,613],[676,639],[404,581]], '#c1c5ad82', null);
  polygon(ctx, [[404,519],[676,582],[676,603],[404,537]], '#d8d6bd6b', null);
  polygon(ctx, [[736,554],[902,503],[902,653],[736,704]], '#666c5f', ink, 2.5);
  polygon(ctx, [[749,562],[890,521],[890,647],[749,691]], '#9b9c80', ink, 1.8);
  polygon(ctx, [[759,590],[885,551],[885,569],[759,609]], '#cac4a482', null);
  polygon(ctx, [[930,495],[1031,467],[1031,606],[930,638]], '#ad755b', ink, 1.7);
  for (let i = 0; i <= 19; i++) {
    const t = i / 19;
    segment(ctx, 930 + 101*t, 495 - 28*t, 930 + 101*t, 638 - 32*t, '#583e2e', i % 4 === 0 ? 1.5 : .85);
  }
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    segment(ctx, 404 + 273*t, 502 + 66*t, 404 + 273*t, 642 + 66*t, ink, i % 2 === 0 ? 3.8 : 1.8);
  }
  segment(ctx, 404, 578, 677, 645, ink, 3.2);
  segment(ctx, 818, 542, 818, 668, ink, 3.6);
  for (const [x,y] of [[371,484],[686,555],[1047,450]]) {
    polygon(ctx, [[x,y],[x+10,y+2],[x+10,y+158],[x,y+156]], '#554a39', ink, 1.1);
  }

  polygon(ctx, [[321,446],[740,338],[1116,419],[692,545]], '#c99474', ink, 3.1);
  polygon(ctx, [[321,446],[692,545],[692,572],[321,472]], '#a36e50', ink, 3);
  polygon(ctx, [[692,545],[1116,419],[1116,445],[692,572]], '#754f3d', ink, 3);
  polygon(ctx, [[334,446],[740,348],[1100,420],[692,535]], '#ddad8d', '#745340', 1.5);
  for (let i = 1; i < 33; i++) {
    const t = i / 33, d = (rng() - .5) * 3;
    segment(ctx, 334 + (740 - 334) * t, 446 + (348 - 446) * t, 692 + (1100 - 692) * t, 535 + (420 - 535) * t + d, '#815d4772', .85);
  }
  segment(ctx, 321, 460, 692, 558, '#dfaa8a', 1.3);
  segment(ctx, 692, 558, 1113, 434, '#c28b69', 1.3);

  polygon(ctx, [[693,771],[829,724],[942,743],[804,799]], '#b8ac91', ink, 1.5);
  polygon(ctx, [[706,783],[803,805],[953,749],[942,743],[804,799]], '#d8cbb0', ink, 1.3);
  polygon(ctx, [[720,792],[818,815],[968,756],[953,749],[803,805]], '#baae91', ink, 1.3);

  for (let i = 0; i < 200; i++) {
    const x = 225 + rng()*1000, y = 712 + rng()*111;
    if (x > 350 && x < 1120 && y < 804) continue;
    const l = 3 + rng()*13;
    segment(ctx,x,y,x+(rng()-.5)*8,y-l,i%3?'#7c805e65':'#8f6b4a70',.85);
  }
  tree(236,757,107,.88); tree(1129,775,124,.8);
  function person(x,y,s,color) {
    ctx.fillStyle = '#514635'; ctx.beginPath(); ctx.ellipse(x,y-48*s,4.7*s,5.5*s,0,0,Math.PI*2); ctx.fill();
    polygon(ctx, [[x-4*s,y-40*s],[x+4*s,y-40*s],[x+7*s,y-18*s],[x-8*s,y-18*s]], color, ink, .9);
    segment(ctx,x-3*s,y-18*s,x-7*s,y,ink,1.7);
    segment(ctx,x+3*s,y-18*s,x+7*s,y,ink,1.7);
  }
  person(986,722,1.02,clay); person(1020,732,.88,sage);

  function note(label,x,y,elbowX,elbowY,tipX,tipY) {
    ctx.fillStyle = '#776450'; ctx.font = 'italic 20px Georgia, serif'; ctx.fillText(label,x,y);
    segment(ctx,x,y+9,elbowX,elbowY,'#966a54',1);
    segment(ctx,elbowX,elbowY,tipX,tipY,'#966a54',1);
    ctx.beginPath(); ctx.arc(tipX,tipY,3,0,Math.PI*2); ctx.fillStyle = clay; ctx.fill();
  }
  note('Standing-seam roof', 552, 278, 686, 286, 736, 364);
  note('Glazed studio', 95, 502, 247, 514, 432, 559);
  note('Timber screen', 1133, 564, 1083, 576, 989, 552);
  note('Cast concrete plinth', 984, 858, 963, 828, 876, 762);

  segment(ctx, 90, 904, 1310, 904, '#a99c8198');
  ctx.fillStyle = '#746d5a'; ctx.font = '13px monospace';
  ctx.fillText('PERSPECTIVE STUDY', 91, 934);
  ctx.textAlign = 'right'; ctx.fillText('GRAPHITE & WASH', 1310, 934);
  ctx.restore();
}

function mesh(type) {
  if (type === 'cube') {
    const v = [[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[-.5,1,-.5],[.5,1,-.5],[.5,1,.5],[-.5,1,.5]];
    return [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map(face=>face.map(i=>v[i]));
  }
  const faces = [];
  const rings = type === 'sphere' ? 12 : 1;
  const slices = 24;
  const point = (r,i) => {
    const phi = Math.PI * r / rings;
    const theta = Math.PI * 2 * i / slices;
    const radius = (type === 'sphere' ? Math.sin(phi) : 1) / 2;
    return [Math.cos(theta)*radius, type === 'sphere' ? (1-Math.cos(phi))/2 : r, Math.sin(theta)*radius];
  };
  for (let r=0;r<rings;r++) for (let i=0;i<slices;i++)
    faces.push([point(r,i),point(r+1,i),point(r+1,i+1),point(r,i+1)]);
  if (type === 'cylinder') {
    faces.push(Array.from({length:slices},(_,i)=>point(0,slices-i)));
    faces.push(Array.from({length:slices},(_,i)=>point(1,i)));
  }
  return faces;
}
const MESHES = Object.fromEntries(['cube','sphere','cylinder'].map(type=>[type,mesh(type)]));

function cameraPoint(camera, x, y, z) {
  if (typeof camera==='object') return projectOrbit(camera,x,y,z);
  if (camera === 'front') return [700+x, 735-y, z];
  if (camera === 'side') return [700+z, 735-y, -x];
  if (camera === 'top') return [700+x, 500+z, y];
  const u = x*.866 - z*.5, depth = x*.5 + z*.866;
  const d = depth*.866 + y*.5;
  const scale = 1250 / Math.max(520, 1250-d);
  return [700+u*scale, 632+(depth*.5-y*.866)*scale,d];
}

function drawForms(ctx, objects, camera, light, selected) {
  const view = (x,y,z)=>cameraPoint(camera,x,y,z);
  const surfaces = [];
  const radians = light * Math.PI / 180;
  ctx.save();
  for (const object of objects) {
    const angle = object.angle * Math.PI / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const vertices = ([x,y,z])=>[object.x + x*object.sx*c - z*object.sz*s, y*object.sy, object.z + x*object.sx*s + z*object.sz*c];
    if (typeof camera==='object' || camera === 'perspective' || camera === 'top') {
      const shadow = Array.from({length:24},(_,i)=>{
        const a = i * Math.PI / 12;
        return view(object.x + Math.cos(a)*object.sx*.63+Math.sin(radians)*object.sy*.3,0,object.z+Math.sin(a)*object.sz*.63-Math.cos(radians)*object.sy*.3);
      });
      polygon(ctx,shadow,'#38332d24');
    }
    for (const face of MESHES[object.type]) {
      const world = face.map(vertices);
      const points = world.map(([x,y,z])=>view(x,y,z));
      const area = points.reduce((n,p,i)=>n+p[0]*points[(i+1)%points.length][1]-p[1]*points[(i+1)%points.length][0],0);
      if (Math.abs(area)<.03) continue;
      const [a,b,d] = world;
      const u = b.map((v,i)=>v-a[i]), v = d.map((n,i)=>n-a[i]);
      let normal = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const length = Math.hypot(...normal) || 1;
      normal = normal.map(n=>n/length);
      const shade = .75 + .22*Math.abs(normal[0]*Math.sin(radians)+normal[1]*.8-normal[2]*Math.cos(radians)*.6);
      const base = parseInt(object.color.slice(1),16);
      const fill = 'rgb('+[16,8,0].map(shift=>Math.min(255, Math.round((base>>shift&255)*shade+13))).join(',')+')';
      surfaces.push({points,depth:points.reduce((n,p)=>n+p[2],0)/points.length,fill,edge:object.type==='cube'?(object.id===selected?'#934e37':'#5b4f42'):fill});
    }
  }
  surfaces.sort((a,b)=>a.depth-b.depth);
  for (const face of surfaces) polygon(ctx,face.points,face.fill,face.edge,1.05);
  ctx.restore();
}

function orbitCamera(settings) {
  const a = settings.yaw * Math.PI / 180;
  const b = settings.tilt * Math.PI / 180;
  return {cosA:Math.cos(a),sinA:Math.sin(a),cosB:Math.cos(b),sinB:Math.sin(b),distance:2150};
}

function projectOrbit(camera, x, y, z) {
  const across = x*camera.cosA-z*camera.sinA;
  const forward = x*camera.sinA+z*camera.cosA;
  const depth = forward*camera.cosB+y*camera.sinB;
  const factor = camera.distance/Math.max(320,camera.distance-depth);
  return [PAPER.width/2+across*factor,PAPER.height/2+(forward*camera.sinB-y*camera.cosB)*factor,depth];
}

function backProjectOrbit(camera, u, v) {
  const dx = u-PAPER.width/2;
  const dy = v-PAPER.height/2;
  const divisor = camera.distance*camera.sinB+dy*camera.cosB;
  if(divisor<1)return {x:-Infinity,y:-Infinity};
  const depth = dy*camera.distance/divisor;
  const across = dx*(camera.distance-depth*camera.cosB)/camera.distance;
  return {x:PAPER.width/2+across*camera.cosA+depth*camera.sinA,
    y:PAPER.height/2-across*camera.sinA+depth*camera.cosA};
}

function drawTextureTriangle(ctx, image, source, target){
  const [[x0,y0],[x1,y1],[x2,y2]]=source;
  const [[u0,v0],[u1,v1],[u2,v2]]=target;
  const dx1=x1-x0, dy1=y1-y0, dx2=x2-x0, dy2=y2-y0;
  const det=dx1*dy2-dx2*dy1;
  const a=((u1-u0)*dy2-(u2-u0)*dy1)/det;
  const b=((v1-v0)*dy2-(v2-v0)*dy1)/det;
  const c=((u2-u0)*dx1-(u1-u0)*dx2)/det;
  const d=((v2-v0)*dx1-(v1-v0)*dx2)/det;
  const cx=(u0+u1+u2)/3,cy=(v0+v1+v2)/3;
  const clip=target.map(([x,y])=>{
    const distance=Math.hypot(x-cx,y-cy)||1;
    return [x+(x-cx)/distance*1.3,y+(y-cy)/distance*1.3];
  });
  ctx.save();ctx.beginPath();
  clip.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.clip();ctx.transform(a,b,c,d,u0-a*x0-c*y0,v0-b*x0-d*y0);
  const left=Math.max(0,Math.floor(Math.min(x0,x1,x2))-2),right=Math.min(image.width,Math.ceil(Math.max(x0,x1,x2))+2);
  const top=Math.max(0,Math.floor(Math.min(y0,y1,y2))-2),bottom=Math.min(image.height,Math.ceil(Math.max(y0,y1,y2))+2);
  ctx.drawImage(image,left,top,right-left,bottom-top,left,top,right-left,bottom-top);ctx.restore();
}

function drawOrientedPaper(ctx, texture, camera) {
  const plane=(x,z)=>projectOrbit(camera,x-PAPER.width/2,0,z-PAPER.height/2);
  const outline=[plane(0,0),plane(PAPER.width,0),plane(PAPER.width,PAPER.height),plane(0,PAPER.height)];
  if(texture){
    ctx.save();ctx.beginPath();
    outline.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.clip();
    const cols=ctx.canvas.width<1000?7:10,rows=ctx.canvas.width<1000?6:9;
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const x0=col*PAPER.width/cols,x1=(col+1)*PAPER.width/cols;
      const y0=row*PAPER.height/rows,y1=(row+1)*PAPER.height/rows;
      const a=[x0,y0],b=[x1,y0],c=[x1,y1],d=[x0,y1];
      const ap=plane(...a),bp=plane(...b),cp=plane(...c),dp=plane(...d);
      drawTextureTriangle(ctx,texture,[a,b,c],[ap,bp,cp]);
      drawTextureTriangle(ctx,texture,[a,c,d],[ap,cp,dp]);
    }
    ctx.restore();
  }
}

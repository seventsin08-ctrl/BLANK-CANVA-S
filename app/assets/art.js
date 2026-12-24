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

function botanical(ctx) {
  const leaves=[
    [555,610,-1.03,194,'#8d9b78'],[680,510,-.92,175,'#b4b98e'],
    [785,420,.95,192,'#829473'],[881,336,.86,130,'#a1ac83'],
    [673,687,1.1,174,'#a0aa86'],[755,568,1.12,154,'#8a9c83'],
    [811,490,-.86,157,'#a1a880'],[881,390,-.55,100,'#6f866e']
  ];
  const random=randomSource(72);
  ctx.save();
  ctx.fillStyle='#b27387';
  ctx.beginPath();ctx.ellipse(701,476,260,275,-.33,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e8c4b6';ctx.globalAlpha=.78;
  ctx.beginPath();ctx.ellipse(620,483,164,229,-.45,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=1;
  ctx.strokeStyle='#536955';ctx.lineWidth=8;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(425,791);ctx.bezierCurveTo(634,687,831,495,925,253);ctx.stroke();
  for(const [x,y,angle,length,color] of leaves){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-65,-length*.25,-53,-length*.65,0,-length);
    ctx.bezierCurveTo(56,-length*.64,55,-length*.29,0,0);ctx.closePath();
    ctx.fillStyle=color;ctx.fill();ctx.clip();
    segment(ctx,0,0,0,-length,'#435e48b0',2.6);
    for(let j=1;j<5;j++){
      const y=-length*j/6;
      segment(ctx,0,y,48,y-40,'#e9edc4a0',1.5);
      segment(ctx,0,y-6,-42,y-39,'#e9edc4a0',1.5);
    }
    ctx.restore();
  }
  for(let i=0;i<480;i++){
    const x=347+random()*675,y=180+random()*600;
    ctx.fillStyle=i%3?'#fffcf328':'#5a51431c';ctx.fillRect(x,y,random()*3,random()*3);
  }
  ctx.fillStyle='#5f493d';ctx.font='700 15px sans-serif';ctx.fillText('BOTANICAL STUDY',111,134);
  ctx.font='italic 58px Georgia, serif';ctx.fillText('Olive branch',105,209);
  segment(ctx,106,246,330,246,'#b27387',2);
  ctx.font='15px monospace';ctx.fillText('SOFT PASTEL',107,891);
  ctx.restore();
}

function drawOpeningCover(g,w,h,artwork){
  const side=Math.min(w,h),inset=side*.073;
  const navy=g.createLinearGradient(0,0,w,h);
  navy.addColorStop(0,'#1c3046');
  navy.addColorStop(1,'#0e1727');
  g.fillStyle=navy;g.fillRect(0,0,w,h);
  g.fillStyle='#0b122454';g.fillRect(0,0,side*.026,h);
  g.strokeStyle='#c9bc8c59';
  g.lineWidth=1;g.strokeRect(inset*.58,inset*.58,w-inset*1.16,h-inset*1.16);

  g.textAlign='center';
  g.textBaseline='middle';
  g.fillStyle='#efd79a';
  g.font='600 '+Math.round(Math.max(12,side*.035))+'px sans-serif';
  g.fillText('BlackGate',w/2,h*.15,w-2*inset);
  g.fillStyle='#fff8e9';
  g.font=Math.round(side*.147)+'px Georgia, serif';
  g.fillText('BlankCanvas',w/2,h*.25,w-2*inset);

  const aspect=artwork?artwork.naturalWidth/artwork.naturalHeight:1.6;
  const pictureWidth=Math.min(w-2*inset,h*.45*aspect);
  const pictureHeight=pictureWidth/aspect;
  const x=(w-pictureWidth)/2,y=h*.55-pictureHeight/2;
  if(artwork){
    g.save();
    g.shadowColor='#070c19a0';
    g.shadowBlur=side*.051;
    g.shadowOffsetY=side*.018;
    g.fillStyle='#0a1423';
    g.fillRect(x,y,pictureWidth,pictureHeight);
    g.restore();
    g.drawImage(artwork,x,y,pictureWidth,pictureHeight);
    g.strokeStyle='#e8d5a597';
    g.strokeRect(x-.5,y-.5,pictureWidth+1,pictureHeight+1);
    g.fillStyle='#fff8e9';
    g.font='italic '+Math.round(Math.max(13,side*.045))+'px Georgia, serif';
    g.fillText('The Starry Night',w/2,Math.min(h*.82,y+pictureHeight+side*.071),w-2*inset);
    g.fillStyle='#ebd5a6';
    g.font=Math.round(Math.max(10,side*.028))+'px sans-serif';
    g.fillText('Vincent van Gogh · 1889',w/2,Math.min(h*.87,y+pictureHeight+side*.127),w-2*inset);
  }
}

function drawRuledPage(g,w,h,gap,first,margin){
  g.fillStyle='#fff';
  g.fillRect(0,0,w,h);
  g.beginPath();
  for(let y=first;y<h;y+=gap){g.moveTo(0,y);g.lineTo(w,y);}
  g.moveTo(margin,0);g.lineTo(margin,h);
  g.strokeStyle='#d8d8d8';
  g.lineWidth=1;
  g.stroke();
}

// Lift the lower edge first. The rolled underside stays attached to that moving edge.
function drawPaperCurl(g,w,h,progress,cover=null){
  const gap=Math.min(38,Math.max(22,h*.042)),first=h*.05+gap,margin=w*.08;
  g.clearRect(0,0,w,h);
  const drawPaper=()=>drawRuledPage(g,w,h,gap,first,margin);
  const drawFace=cover?()=>g.drawImage(cover,0,0):drawPaper;
  if(progress<=0){drawFace();return;}
  if(cover)drawPaper();

  const lift=Math.sin(Math.PI*progress);
  const travel=progress*progress*(3-2*progress);
  const depth=Math.min(w*.36,h*.23)*lift;
  const center=h-(h+Math.min(w,h)*.12)*travel;
  const tilt=h*.19*lift;
  function rim(u){
    const across=u-.5;
    return center+tilt*across+depth*.19*(1-4*across*across);
  }
  function face(u,t){
    const across=u-.5,bow=1-4*across*across;
    return rim(u)-depth*(1-t)*(.9+.29*bow)+depth*.12*Math.sin(Math.PI*t)*bow;
  }
  function acrossPage(boundary,backward=false){
    for(let i=0;i<=20;i++){
      const u=backward?1-i/20:i/20;
      g.lineTo(w*u,boundary(u));
    }
  }

  // Cast a soft shadow onto the surface revealed beneath the moving sheet.
  g.save();
  g.beginPath();
  g.moveTo(0,0);g.lineTo(w,0);
  acrossPage(rim,true);
  g.closePath();
  g.shadowColor='#14141465';
  g.shadowBlur=Math.min(26,depth*.25);
  g.shadowOffsetY=Math.min(12,depth*.13);
  g.fillStyle=cover?'#152436':'#fff';g.fill();
  g.shadowColor='transparent';
  g.clip();
  drawFace();
  g.restore();

  g.save();
  g.beginPath();
  g.moveTo(0,face(0,0));
  acrossPage(u=>face(u,0));
  acrossPage(rim,true);
  g.closePath();
  const normal=-tilt/w;
  const gradient=g.createLinearGradient(w/2,face(.5,0),w/2+normal*depth,rim(.5));
  const tones=cover?['#24364b','#617a8e','#546c83','#3a5266','#172638']:
    ['#d2d2d2','#fdfdfd','#f8f8f8','#e6e6e6','#a8a8a8'];
  [0,.16,.43,.73,1].forEach((offset,i)=>gradient.addColorStop(offset,tones[i]));
  g.fillStyle=gradient;g.fill();
  if(cover){g.restore();return;}
  g.clip();

  // The paper's ruling curves with the roll, including the line along its margin.
  g.beginPath();
  const rolledDepth=depth*2.6;
  for(let y=first;y<h;y+=gap){
    const t=(y-(center-rolledDepth))/rolledDepth;
    if(t<0||t>1)continue;
    g.moveTo(0,face(0,t));
    acrossPage(u=>face(u,t));
  }
  for(let i=0;i<=16;i++){
    const t=i/16,u=margin/w+.038*Math.sin(Math.PI*t)*lift;
    const x=w*u,y=face(u,t);
    if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
  }
  g.strokeStyle='#59595955';g.lineWidth=.85;g.stroke();
  g.restore();
}

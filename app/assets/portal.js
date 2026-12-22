'use strict';

(() => {
  const portal = $('appPortal');
  const portalIcons = {
    home:'<path d="m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6"/>',
    book:'<path d="M12 6v14M3 5c3-1 6-1 9 1 3-2 6-2 9-1v13c-3-1-6-1-9 1-3-2-6-2-9-1z"/>',
    chart:'<path d="M4 4v16h16M8 16v-4m5 4V7m5 9v-6"/>',
    user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/>',
    forward:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
    check:'<path d="m5 12 4 4L19 6"/>'
  };
  Object.assign(icons, portalIcons);
  const mark = () => '<img src="'+$('projects').querySelector('img').getAttribute('src')+'" alt="">';
  const nav = [
    ['home','Home','home'], ['learn','Learn','book'], ['stats','Progress','chart'],
    ['profile','Profile','user'], ['settings','Settings','sliders']
  ];
  const slides = [
    {tag:'THE DIGITAL SKETCHBOOK',title:'Make room for ideas.',body:'Draw freely, then work out the details. Your sketchbook stays with you, even offline.',art:'pavilion'},
    {tag:'SKETCH STUDIO',title:'Start with a single mark.',body:'Draw with graphite, watercolor, or Soft Pastel. Build your artwork in layers and tap with two fingers to undo.',art:'brush'},
    {tag:'PRECISION STUDIO',title:'Give your drawing direction.',body:'Use perspective guides, snapping, and measurements to turn a rough sketch into something you can build on.',art:'precision'},
    {tag:'SKETCH TO FORM',title:'Lift your drawing into 3D.',body:'Draw a solid brush stroke in space, orbit it, and brush color directly onto its surface.',art:'form'},
    {tag:'YOUR WORKSPACE',title:'Make it yours.',body:'Keep your projects and practice together. Start with three quick lessons or head straight to your dashboard.',art:'workspace'}
  ];
  const lessons = [
    {title:'Make your first sketch', art:'brush', minutes:2, text:'Try a brush stroke and undo it with a gesture.',
      steps:[['Find the brush indicator','The brush name and color dot at the bottom show your current tool. Tap them to open the brush wheel.'],['Make a mark','Choose India Ink or Graphite and drag across the paper. Vary stylus pressure to change the stroke on supported devices.'],['Undo with two fingers','Tap the canvas with two fingers together and lift both. Your latest edit, including a brush color change, is undone. The arrow buttons let you undo or redo it.']]},
    {title:'Read the precision indicators', art:'precision', minutes:3, text:'Use guide lines, active states, measurements, and zoom.',
      steps:[['Choose a guide','Open Studio panels if they are collapsed. Under Precision, select Two point. The colored dots are vanishing points and the horizontal line is the horizon.'],['Check the Snap indicator','Tap Snap. A highlighted button means snapping is on. Draw a straight line to follow a vanishing point.'],['Read distance and angle','Tap Measure. Drag on the canvas to see distance in pixels and angle in degrees. Hold two fingers and spread or twist to zoom and rotate in 2D. Tap the view indicator to reset.']]},
    {title:'Build layers, then add form', art:'form', minutes:3, text:'Learn layer visibility and use a 3D form as a sketch reference.',
      steps:[['Read the layer list','The tinted row is the layer you’re editing. The eye icon shows whether it is visible. Add a layer to keep your next marks separate.'],['Place a form','Open 3D View, then choose 3D Shapes and add a cube. Adjust its width, height, or rotation in Studio panels.'],['Sketch over the result','Choose 3D View and switch to Paper to sketch on the angled canvas. Return to 2D for a flat view of the same project.']]},
    {title:'Draw and paint in 3D', art:'form', minutes:4, text:'Draw a stroke with real depth, move around it, and add color to its surface.',
      steps:[['Start with a 3D brush','Tap 3D View, then tap 3D Brush below the mode buttons. Choose Soft Pastel from the brush wheel.'],
        ['Choose a drawing plane','Tap the ruler beside Paper to open 3D Canvas controls. Floor draws across the page. Front wall and Side wall let you draw upright. Close the panel before you draw.'],
        ['Lift or lower your stroke','On Floor, use Height to place the entire stroke above or below the paper. Set Stroke lift to a positive value to make the stroke climb as you draw, or a negative value to make it descend.'],
        ['Orbit your drawing','Select the hand tool and drag the canvas. Use the rotation and tilt controls for finer changes. Tap Brush to continue drawing.'],
        ['Brush color onto a stroke','Choose Paint surface and a different color. Drag over an existing 3D stroke. The paint stays attached as you orbit. Use Eraser to remove a 3D stroke from its active layer.']]},
    {title:'Save, reopen, and share', art:'workspace', minutes:2, text:'Keep your projects on the device and make a PNG of your current view.',
      steps:[['Return to Home','Tap the logo to see your projects. Start a new sketch or reopen an existing one. The save indicator shows when edits are stored on this device.'],
        ['Make an export','Choose the 2D or 3D view you want to share. Tap Export, then choose PNG with paper or Transparent PNG. Select where to save it on Android.'],
        ['Find your practice history','Progress shows your sessions, completed lessons, and exports. Settings lets you change the theme or replay the welcome screens.']]}
  ];
  function read(key, fallback){
    try{return JSON.parse(activePref(key))??fallback;}catch{return fallback;}
  }
  function store(key,value){return activePref(key,JSON.stringify(value))===JSON.stringify(value);}
  const stats = read('usageStats',{sessions:0,exports:0,days:{},completed:[]});
  let profile = read('localProfile',null);
  let screen = 'home', slide = 0, lessonIndex = null, lastSection = 'home';
  let planFrom = 'home', renderToken = 0, backgroundSince = null;
  let hintLesson = null, hintStep=0, welcomeDirection=1;
  const dateKey = date => [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
  const action = (label, handler, icon, cls='portal-button') => button(label,handler,icon,cls);
  function session(){
    stats.sessions++;
    const day=dateKey(new Date());
    stats.days[day]=(stats.days[day]||0)+1;
    store('usageStats',stats);
  }
  session();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)backgroundSince=Date.now();
    else if(backgroundSince){
      if(Date.now()-backgroundSince>=5*60*1000){
        session();
        if(screen==='stats'||screen==='home')render();
      }
      backgroundSince=null;
    }
  });

  function navigate(next, moveFocus=true){
    screen=next;
    if(nav.some(([key])=>key===next))lastSection=next;
    portal.hidden=false;
    document.body.classList.add('portal');
    render(moveFocus);
  }
  async function openStudio(next){
    if(!loaded)await studioReady;
    if(next)switchProject(next);
    closeDialog();toggleWheel(false);setPanel(false);
    screen='studio';portal.hidden=true;
    document.body.classList.remove('portal');
    refreshUI();
    requestAnimationFrame(()=>{onCanvasResize();cv.focus({preventScroll:true});});
  }
  function finishWelcome(next='home'){
    activePref('welcomeComplete','yes');
    navigate(next);
  }
  function showPlan(){
    planFrom=screen; navigate('plan');
  }
  function back(){
    if(screen==='studio'){
      if(!$('wheel').hidden||$('studio').classList.contains('panels-open'))return false;
      navigate('home');return true;
    }
    if(screen==='welcome'&&slide>0){changeSlide(slide-1);return true;}
    if(screen==='plan'){navigate(planFrom);return true;}
    if(screen==='account'){navigate('profile');return true;}
    if(screen==='lesson'){navigate('learn');return true;}
    if(screen!=='home'&&screen!=='welcome'){navigate('home');return true;}
    return false;
  }
  window.studioShell={back,trackExport:()=>{
    stats.exports++;store('usageStats',stats);
  }};
  $('projects').onclick=()=>{
    if(!$('lessonHint').hidden)hideHint();
    navigate('home');
  };

  function art(kind, compact=false){
    if(kind==='pavilion')return '<figure class="portal-art pavilion-art"><canvas width="1050" height="750" aria-label="Architectural sketch of a timber pavilion"></canvas></figure>';
    const parts={
      brush:'<span class="art-pencil"></span><span class="sketch-strokes"></span><span class="art-wheel">'+['pencil','wash','ink','marker','eraser'].map(i=>'<i>'+glyph(i)+'</i>').join('')+'<b></b></span>',
      precision:'<div class="precision-art"><i></i><i></i><b></b><b></b><span>142 px · 28°</span></div>',
      form:'<div class="form-art"><i></i><i></i><i></i><b></b></div>',
      workspace:'<div class="workspace-art"><i></i><i></i><i></i><b>'+glyph('check')+'</b></div>',
      paper:'<div class="paper-art"></div>'
    };
    return '<figure aria-hidden="true" class="portal-art '+kind+'-art'+(compact?' art-compact':'')+'">'+parts[kind]+'</figure>';
  }
  function fillPavilion(){
    for(const target of portal.querySelectorAll('.pavilion-art canvas')){
      target.getContext('2d').drawImage(sampleCanvas,0,0,target.width,target.height);
    }
  }
  function appendActions(container,...buttons){portal.querySelector(container).append(...buttons);}
  function brand(){
    return '<span class="portal-mark">'+mark()+'</span>';
  }
  function heading(tag,title,lead){
    return '<header class="portal-heading"><span class="portal-kicker">'+tag+'</span><h1 tabindex="-1">'+title+'</h1><p>'+lead+'</p></header>';
  }
  function chrome(content){
    return '<div class="portal-layout"><aside class="portal-rail">'+brand()+
      '<nav aria-label="App navigation">'+nav.map(([key,label,icon])=>
        '<button type="button" data-route="'+key+'"'+(key===lastSection?' aria-current="page"':'')+'>'+glyph(icon)+'<span>'+label+'</span></button>'
      ).join('')+'</nav><button class="rail-plan" data-plan>'+glyph('cube')+'<span>Studio Plus</span></button></aside>'+
      '<div class="portal-content"><div class="portal-page">'+content+'</div></div></div>';
  }
  function changeSlide(next){
    if(next===slide||next<0||next>=slides.length)return;
    studioSound.play('navigation');
    welcomeDirection=next>slide?1:-1;
    slide=next;render(true);
  }
  function welcome(){
    const current=slides[slide];
    portal.innerHTML='<div class="welcome-page"><div class="welcome-top">'+brand()+
      '<button class="portal-button subtle" id="skipWelcome">Skip intro</button></div>'+
      '<div class="welcome-main" data-step="'+slide+'" style="--welcome-direction:'+welcomeDirection+'"><div class="welcome-copy">'+heading(current.tag,current.title,current.body)+
      '<p class="welcome-count">Step '+(slide+1)+' of '+slides.length+'</p>'+
      '<div class="welcome-dots" aria-label="Welcome screens">'+slides.map((_,i)=>
        '<button type="button" aria-label="Welcome screen '+(i+1)+' of 5"'+(slide===i?' aria-current="step"':'')+
        ' data-slide="'+i+'"><span></span></button>').join('')+'</div>'+
      '<div class="welcome-actions"></div></div><div class="welcome-visual">'+art(current.art)+'</div></div></div>';
    $('skipWelcome').onclick=()=>finishWelcome();
    for(const dot of portal.querySelectorAll('[data-slide]'))dot.onclick=()=>changeSlide(Number(dot.dataset.slide));
    const visual=portal.querySelector('.welcome-visual');
    let swipeStart;
    visual.onpointerdown=event=>{if(event.pointerType==='touch'){swipeStart={x:event.clientX,y:event.clientY};visual.setPointerCapture(event.pointerId);}};
    visual.onpointerup=event=>{
      if(!swipeStart)return;
      const dx=event.clientX-swipeStart.x,dy=event.clientY-swipeStart.y;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)changeSlide(slide+(dx<0?1:-1));
      swipeStart=null;
    };
    visual.onpointercancel=()=>{swipeStart=null;};
    if(slide>0)appendActions('.welcome-actions',action('Back',()=>changeSlide(slide-1),'back'));
    appendActions('.welcome-actions',action(slide===4?'Go to dashboard':'Continue',()=>{
      if(slide===4)finishWelcome();
      else changeSlide(slide+1);
    },'forward','primary portal-button'));
    if(slide===4)appendActions('.welcome-actions',action('Quick-start lessons',()=>finishWelcome('learn'),'book'));
  }
  function home(){
    portal.innerHTML=chrome('<section class="home-hero"><div class="home-copy">'+
      heading('YOUR SKETCHBOOK','Back to the drawing board.','Pick up a project or start with a clean sheet.')+
      '<div class="hero-actions"></div></div>'+art('pavilion')+'</section>'+
      '<section class="portal-section"><div class="section-title"><h2>Projects</h2><div id="allProjects"></div></div>'+
      '<div class="project-grid" id="projectCards" aria-live="polite"><p>Loading projects…</p></div></section>'+
      '<section class="portal-section home-summary"><div><span class="portal-kicker">YOUR PRACTICE</span><h2>Keep the ideas moving.</h2>'+
      '<p>'+stats.sessions+' '+(stats.sessions===1?'session':'sessions')+' · '+stats.completed.length+' of '+lessons.length+
      ' lessons completed</p></div><div class="summary-actions"></div></section>');
    appendActions('.hero-actions',action('New sketch',()=>openStudio(makeProject()),'plus','primary portal-button'),
      action('Resume drawing',()=>openStudio(),'forward'));
    appendActions('#allProjects',action('New pavilion study',()=>openStudio(makeProject(true)),'image','portal-button subtle'));
    appendActions('.summary-actions', action('View progress',()=>navigate('stats'),'chart'),
      action('Quick-start lessons',()=>navigate('learn'),'book'));
    const token=renderToken;
    studioReady.then(readProjects).then(list=>{
      if(token!==renderToken||screen!=='home')return;
      if(!list.some(item=>item.id===project.id))list.push(project);
      const grid=$('projectCards');grid.replaceChildren();
      for(const item of list.sort((a,b)=>b.revised-a.revised)){
        const card=action('',()=>openStudio(item),null,'project-card');
        card.innerHTML=art(item.layers.some(l=>l.sample)?'pavilion':'paper',true)+'<span class="project-info"><strong></strong><small></small></span>'+glyph('forward');
        card.querySelector('strong').textContent=item.title;
        card.querySelector('small').textContent=item.id===project.id?'Current project':new Date(item.revised).toLocaleDateString(undefined,{month:'short',day:'numeric'});
        grid.append(card);
      }
      fillPavilion();
    }).catch(()=>{
      if(token===renderToken)$('projectCards').textContent='Saved projects could not be loaded.';
    });
  }
  function learn(){
    portal.innerHTML=chrome(heading('THE LEARNING STUDIO','Learn by drawing.','Start with the three basics, then practice 3D drawing and exporting your work.')+
      '<div class="learning-grid">'+lessons.map((lesson,index)=>
        '<article class="learning-card">'+art(lesson.art,true)+'<div><span class="portal-kicker">LESSON '+(index+1)+' · '+lesson.minutes+' MIN</span>'+
        '<h2>'+lesson.title+'</h2><p>'+lesson.text+'</p><div class="lesson-action"></div></div></article>').join('')+'</div>');
    portal.querySelectorAll('.lesson-action').forEach((node,index)=>{
      const completed=stats.completed.includes(index);
      node.append(action(completed?'Review lesson':'Start lesson',()=>{lessonIndex=index;navigate('lesson');},completed?'check':'forward'));
    });
  }
  function lesson(){
    const entry=lessons[lessonIndex];
    portal.innerHTML=chrome('<div class="detail-back"></div>'+heading('LESSON '+(lessonIndex+1)+' OF '+lessons.length,entry.title,entry.text)+
      '<div class="lesson-detail">'+art(entry.art)+'<ol>'+entry.steps.map(([title,body])=>'<li><strong>'+title+'</strong><p>'+body+'</p></li>').join('')+
      '</ol></div><div class="detail-actions"></div>');
    appendActions('.detail-back',action('All lessons',()=>navigate('learn'),'back','portal-button subtle'));
    appendActions('.detail-actions',action('Try in the studio',tryLesson,'pencil','primary portal-button'),
      action(stats.completed.includes(lessonIndex)?'Completed':'Mark complete',()=>{
        completeLesson(lessonIndex);navigate('learn');
      },'check'));
  }
  function completeLesson(index){
    if(!stats.completed.includes(index)){
      studioSound.play('complete');
      stats.completed.push(index);store('usageStats',stats);showToast('Lesson marked complete.');
    }
  }
  function hideHint(){hintLesson=null;$('lessonHint').hidden=true;}
  function renderHint(){
    if(hintLesson===null)return;
    const entry=lessons[hintLesson],hint=$('lessonHint'),[title,instruction]=entry.steps[hintStep];
    hint.hidden=false;hint.replaceChildren();
    const top=document.createElement('div'),content=document.createElement('div'),actions=document.createElement('div');
    top.className='lesson-coach-head';content.className='lesson-coach-copy';actions.className='lesson-coach-actions';
    const step=document.createElement('small'),headline=document.createElement('strong'),detail=document.createElement('p');
    step.textContent='STEP '+(hintStep+1)+' / '+entry.steps.length;
    headline.textContent=title;detail.textContent=instruction;
    top.append(step,iconButton('Dismiss lesson','close',hideHint));
    content.append(headline,detail);
    if(hintStep>0)actions.append(action('Back',()=>{hintStep--;renderHint();},null,'text-button'));
    if(hintStep===entry.steps.length-1)actions.append(action('Finish lesson',()=>{
      completeLesson(hintLesson);hideHint();navigate('learn');
    },'check','text-button'));
    else actions.append(action('Next step',()=>{hintStep++;renderHint();},'forward','text-button'));
    hint.append(top,content,actions);
  }
  async function tryLesson(){
    const current=lessonIndex;
    await openStudio(makeProject());
    if(current===3){setMode('3d');chooseBrush('pastel');}
    else setMode('2d');
    hintLesson=current;hintStep=0;renderHint();
  }
  function progress(){
    const days=Array.from({length:7},(_,i)=>{
      const day=new Date();day.setDate(day.getDate()-(6-i));
      return {name:day.toLocaleDateString(undefined,{weekday:'short'}),count:stats.days[dateKey(day)]||0};
    });
    const max=Math.max(1,...days.map(day=>day.count));
    const values=[[stats.sessions,'App sessions'],[Object.keys(stats.days).length,'Active days'],[stats.completed.length+' / '+lessons.length,'Lessons completed'],[stats.exports,'PNG exports']];
    portal.innerHTML=chrome(heading('STATS & PROGRESS','Your practice over time.','A session is counted when you open the app or return after at least five minutes away.')+
      '<div class="metric-grid">'+values.map(([value,label])=>'<div class="metric"><strong>'+value+'</strong><span>'+label+'</span></div>').join('')+'</div>'+
      '<section class="chart-card"><h2>Last seven days</h2><div class="usage-chart" role="list" aria-label="Sessions per day">'+days.map(day=>
        '<div role="listitem" aria-label="'+day.name+': '+day.count+' sessions"><strong>'+day.count+'</strong><i style="--level:'+Math.round(day.count/max*100)+'%"></i><span>'+day.name+'</span></div>').join('')+'</div></section>'+
      '<section class="portal-section"><h2>Lesson progress</h2><div class="settings-list">'+lessons.map((item,index)=>
        '<div class="setting-row"><span>'+item.title+'</span><small>'+ (stats.completed.includes(index)?'Completed':'To do')+'</small></div>').join('')+'</div></section>');
  }
  function profilePage(){
    portal.innerHTML=chrome(heading('PROFILE & ACCOUNT','Your studio profile.','Your profile lives on this device alongside your projects.')+
      '<section class="profile-card"><span class="profile-avatar">'+glyph('user')+'</span>'+
      '<div><h2 id="profileName"></h2><p id="profileEmail"></p></div><div class="profile-actions"></div></section>'+
      '<div class="settings-list"><button class="setting-row" data-plan><span>Studio Plus</span><small>Sample plan '+glyph('forward')+'</small></button></div>');
    $('profileName').textContent=profile?.name??'Guest artist';
    $('profileEmail').textContent=profile?.email??'Local account';
    appendActions('.profile-actions',action(profile?'Edit profile':'Create account',()=>navigate('account'),'user','primary portal-button'));
  }
  function account(){
    portal.innerHTML=chrome('<div class="detail-back"></div>'+heading('ON THIS DEVICE',profile?'Edit your profile.':'Create your account.','Set up an offline profile for your studio. Your details stay on this device.')+
      '<form class="account-form" id="accountForm"><label for="accountName">Name</label><input id="accountName" maxlength="60" required autocomplete="name"><label for="accountEmail">Email <small>Optional</small></label><input id="accountEmail" type="email" maxlength="120" autocomplete="email" inputmode="email"><button class="primary portal-button" type="submit">'+
      (profile?'Save profile':'Create account')+'</button></form>');
    appendActions('.detail-back',action('Back to profile',()=>navigate('profile'),'back','portal-button subtle'));
    $('accountName').value=profile?.name??'';
    $('accountEmail').value=profile?.email??'';
    $('accountName').oninput=()=>{$('accountName').setCustomValidity('');};
    $('accountForm').onsubmit=event=>{
      event.preventDefault();
      const name=$('accountName').value.trim();
      if(!name){$('accountName').setCustomValidity('Enter your name.');$('accountName').reportValidity();return;}
      const next={name,email:$('accountEmail').value.trim()};
      if(!store('localProfile',next)){showToast('Could not save your profile on this device.');return;}
      profile=next;navigate('profile');showToast('Profile saved on this device.');
    };
  }
  function settings(){
    portal.innerHTML=chrome(heading('SETTINGS','Set up your workspace.','Choose how the app looks and review the controls.')+
      '<div class="settings-list"><label class="setting-row"><span>Dark mode</span><input type="checkbox" id="portalDark"></label>'+
      '<label class="setting-row"><span>Sound effects</span><input type="checkbox" id="soundEnabled"></label>'+
      '<div class="setting-row sound-level"><label for="soundVolume">Sound volume <output id="soundValue"></output></label>'+
      '<input type="range" id="soundVolume" min="0" max="100" step="1"><button class="text-button" id="previewSound">Preview sound</button></div>'+
      '<button class="setting-row" id="replayIntro"><span>Replay welcome screens</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsLessons"><span>Drawing controls and indicators</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsProfile"><span>Profile &amp; account</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" data-plan><span>Studio Plus example</span>'+glyph('forward')+'</button>'+
      '<div class="setting-row"><span>Version</span><small>1.3.0</small></div></div>');
    $('portalDark').checked=document.documentElement.classList.contains('dark');
    $('portalDark').onchange=toggleTheme;
    const enabled=$('soundEnabled'),volume=$('soundVolume'),preview=$('previewSound');
    const updateSound=()=>{
      enabled.checked=studioSound.enabled;volume.disabled=!studioSound.enabled;
      volume.value=studioSound.volume;$('soundValue').value=studioSound.volume+'%';
      preview.disabled=!studioSound.enabled||!studioSound.volume;
    };
    enabled.onchange=()=>{studioSound.setEnabled(enabled.checked);updateSound();};
    volume.oninput=()=>{studioSound.setVolume(volume.value);updateSound();};
    preview.onclick=()=>studioSound.play('preview');
    updateSound();
    $('replayIntro').onclick=()=>{slide=0;navigate('welcome');};
    $('settingsLessons').onclick=()=>navigate('learn');
    $('settingsProfile').onclick=()=>navigate('profile');
  }
  function plan(){
    portal.innerHTML=chrome('<div class="plan-card"><div class="plan-emblem">'+glyph('cube')+'</div>'+
      heading('SAMPLE PAYWALL','Studio Plus.','An example of how a future paid plan could appear.')+
      '<div class="plan-price"><strong>$4.99</strong><span> / month</span></div>'+
      '<ul><li>'+glyph('check')+' Extended brush collections</li><li>'+glyph('check')+' More reference tools</li><li>'+glyph('check')+' Advanced form controls</li></ul>'+
      '<div class="plan-actions"></div><p class="plan-note">Preview only. Payments and subscriptions are disabled.</p></div>');
    appendActions('.plan-actions',action('Preview checkout',()=>showToast('Sample checkout. No payment was taken.'),'forward','primary portal-button'),
      action('Continue free',()=>navigate(planFrom)));
  }
  function render(moveFocus){
    renderToken++;
    const renderers={welcome,home,learn,lesson,stats:progress,profile:profilePage,account,settings,plan};
    renderers[screen]();
    portal.setAttribute('data-screen',screen);
    for(const item of portal.querySelectorAll('[data-route]'))item.onclick=()=>{
      if(screen!==item.dataset.route)studioSound.play('navigation');
      navigate(item.dataset.route);
    };
    for(const item of portal.querySelectorAll('[data-plan]'))item.onclick=showPlan;
    fillPavilion();
    if(moveFocus)portal.querySelector('h1')?.focus({preventScroll:true});
    document.title='BlankCanvas';
  }
  navigate(activePref('welcomeComplete')==='yes'?'home':'welcome',false);
})();

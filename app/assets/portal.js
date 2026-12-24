'use strict';

(() => {
  const portal = $('appPortal');
  const mark = () => '<img src="'+$('projects').querySelector('img').getAttribute('src')+'" alt="">';
  const nav = [
    ['home','Home','home'], ['learn','Learn','book'], ['stats','Progress','chart'],
    ['profile','Profile','user'], ['settings','Settings','sliders']
  ];
  const slides = [
    {tag:'THE DIGITAL SKETCHBOOK',title:'Make room for ideas.',body:'A simple, offline drawing studio for whatever you want to make next.',art:'botanical'},
    {tag:'BRUSHES',title:'Start with a single mark.',body:'Choose graphite, watercolor, or Soft Pastel. Build your artwork in layers and tap with two fingers to undo.',art:'brush'},
    {tag:'PRECISION TOOLS',title:'Find your rhythm.',body:'Use flat grids, snapping, symmetry, and measurements to keep your marks where you want them.',art:'precision'},
    {tag:'CANVAS OPTIONS',title:'Make the canvas yours.',body:'Pick the paper size, color, and grid for each canvas, or give your sketch an infinite surface.',art:'paper'},
    {tag:'YOUR WORKSPACE',title:'Keep your ideas together.',body:'Organize your canvases in Sketchbooks and export editable backups to reopen later.',art:'workspace'}
  ];
  const artistUrl='https://www.tiktok.com/@rain_quill';
  const artistProfile='<a href="'+artistUrl+'">@rain_quill on TikTok</a>';
  const artistSuggestions='<ol><li>Saved color palettes and an eyedropper</li><li>More brush staples</li><li>A fill bucket</li>'+
    '<li>Selection, movement, scaling, and skewing</li><li>Drawing, panning, and library performance</li></ol>';
  const lessons = [
    {title:'Make your first sketch',art:'brush',minutes:2,text:'Try a brush stroke and undo it with a gesture.',
      steps:[['Open the brush tray','Tap the brush name to open the tray. Pick a tool and a color, then tap Close brush tray to give yourself more space. The circle button opens the brush wheel.'],['Make a mark','Drag across the paper. A compatible stylus can vary line thickness with pressure.'],['Undo with two fingers','Tap and lift two fingers together to undo. Tap three fingers together to redo. The arrows do the same thing.'],['Clear the canvas view','Tap the eye in the top corner. Tap the dot near the bottom to open the circular dock. Drag the dot or the center of the dock to move it. Choose the eye in the dock to bring back the full toolbar. You can reorder the tray and dock shortcuts in Settings.']]},
    {title:'Use guides and gestures',art:'precision',minutes:3,text:'Try a grid, snapping, measurements, and canvas rotation.',
      steps:[['Turn on a guide','Open More drawing tools and tap Rulers and guides. Choose square, isometric, or one-, two-, or three-point perspective. Set the center and turn on snapping for aligned line endpoints.'],['Mirror your drawing','Select Left / right under Symmetry ruler. Draw on either side of the guide and watch the other side appear as you draw. Try Four-way mirror or Kaleidoscope for repeated patterns.'],['Move the view','Spread or twist two fingers to zoom or rotate. Tap the view indicator to fit the canvas again.']]},
    {title:'Draw shapes and forms',art:'precision',minutes:3,text:'Construct clean outlines, sketch with symmetry, and flip selected artwork.',
      steps:[['Pick a shape','Open More drawing tools → Shapes & forms. Choose a shape and drag across the page. Isometric box, Cylinder, and Cone draw flat outlines that you can use as construction guides.'],['Clean up a freehand shape','Turn on Smart Shape in Shapes & forms. Draw a rough line, rectangle, or ellipse with the freehand brush.'],['Flip a selection','Use Lasso, then tap Rotate or Move. Tap Flip left/right or Flip up/down and tap Place. Select & transform has both flip controls too.']]},
    {title:'Build with layers',art:'workspace',minutes:2,text:'Keep parts of a drawing separate so you can edit them independently.',
      steps:[['Read the layer list','The tinted row is the layer you are editing. Tap its eye icon to show or hide it.'],['Add a layer','Tap the Layer button to create a new drawing layer. You can also import an image as a reference.'],['Organize your artwork','Use the layer menu to rename, reorder, adjust opacity, or delete the layer.'],['Select and fill with the lasso','Open More drawing tools and choose Lasso. Draw an outline, then tap Copy, Delete, Move, Rotate, or Fill. To rotate connected artwork, drag around its center or use the angle slider. Tap Place to finish. Fill uses the current color inside the outline, even on empty paper.']]},
    {title:'Customize a canvas',art:'paper',minutes:2,text:'Choose a paper size, color, and grid for your own sketch.',
      steps:[['Open Canvas options','Tap the sliders icon in the studio header. You can also open the options menu beside a canvas on Home.'],['Set the surface and color','Choose fixed paper or an infinite canvas, then select a size preset or enter dimensions. Pick a background color and an optional guide.'],['Apply and review','Save the canvas. If a smaller sheet crops artwork, use Undo or switch to a larger canvas to see it again.']]},
    {title:'Save, reopen, and share',art:'workspace',minutes:2,text:'Manage your saved canvases and export the current artwork.',
      steps:[['Return to Sketchbooks','Tap the logo to find your saved canvases. Switch from Covers to Pages to see larger artwork previews.'],['Manage a canvas','Use the menu on its card to rename, customize, or delete it. To recover a deleted canvas, open Recently deleted.'],['Make an export','Choose PNG, JPEG, or layered PSD. Use Play time-lapse to review the drawing steps, or export them as a silent MP4. Select Open backup from Sketchbooks to reopen the file as a new canvas.']]}
  ];
  function read(key, fallback){
    try{return JSON.parse(activePref(key))??fallback;}catch{return fallback;}
  }
  function store(key,value){return activePref(key,JSON.stringify(value))===JSON.stringify(value);}
  const stats = read('usageStats',{sessions:0,exports:0,days:{},completed:[]});
  let profile = read('localProfile',null);
  let screen = 'home', slide = 0, lessonIndex = null, lastSection = 'home';
  let planFrom = 'home', renderToken = 0, backgroundSince = null;
  let backupFrom='settings', backupBusy=false;
  let hintLesson = null, hintStep=0, welcomeDirection=1;
  let libraryObserver;
  const dateKey = date => [date.getFullYear(),date.getMonth()+1,date.getDate()].join('-');
  const action = (label, handler, icon, cls='portal-button') => button(label,handler,icon,cls);
  const launchMotion=$('launchMotion'),launchArtwork=$('launchArtwork');
  const curlCanvas=$('launchCurl'),curlContext=curlCanvas.getContext('2d');
  const launchBoard=$('launchBoard'),coverCanvas=$('launchCover'),coverContext=coverCanvas.getContext('2d');
  const coverHold=420,coverDuration=980,paperHold=125,pageDuration=1480;
  const coverEnd=coverHold+coverDuration,pageStart=coverEnd+paperHold;
  let launchTimer,curlFrame,coverHasArtwork=null;
  function prepareCover(w,h){
    const available=launchArtwork.complete&&launchArtwork.naturalWidth>0;
    if(coverCanvas.width!==w||coverCanvas.height!==h||coverHasArtwork!==available){
      coverCanvas.width=w;
      coverCanvas.height=h;
      coverHasArtwork=available;
      drawOpeningCover(coverContext,w,h,available?launchArtwork:null);
    }
  }
  function animateOpening(){
    let lastFrame=performance.now(),elapsed=0,soundedStage;
    function renderFrame(now){
      if(launchMotion.hidden)return;
      // Keep a continuous movement when the WebView misses a frame.
      elapsed+=Math.min(Math.max(0,now-lastFrame),60);
      lastFrame=now;
      const isCover=elapsed<coverEnd;
      const progress=Math.max(0,isCover?(elapsed-coverHold)/coverDuration:(elapsed-pageStart)/pageDuration);
      if(progress>=1){
        stopSketchpadOpening();
        studioSound.play('pageReveal');
        return;
      }
      const {width,height}=launchMotion.getBoundingClientRect();
      if(width&&height){
        const scale=Math.min(1,Math.sqrt(920000/(width*height)));
        const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
        if(curlCanvas.width!==w)curlCanvas.width=w;
        if(curlCanvas.height!==h)curlCanvas.height=h;
        if(launchBoard.hidden===isCover)launchBoard.hidden=!isCover;
        if(isCover){
          prepareCover(w,h);
          const hinge=progress*progress*(3-2*progress);
          launchBoard.style.transform='rotateX('+(-116*hinge)+'deg)';
        }
        drawPaperCurl(curlContext,w,h,isCover?0:progress);
        if(!launchMotion.classList.contains('turning'))launchMotion.classList.add('turning');
        const stage=isCover?'cover':'page';
        if(soundedStage!==stage&&progress>=.16){
          studioSound.play('pageTurn');
          soundedStage=stage;
        }
      }
      curlFrame=requestAnimationFrame(renderFrame);
    }
    curlFrame=requestAnimationFrame(renderFrame);
  }
  function stopSketchpadOpening(){
    if(launchMotion.hidden)return;
    clearTimeout(launchTimer);
    cancelAnimationFrame(curlFrame);
    launchMotion.hidden=true;
    launchBoard.hidden=true;
    launchMotion.classList.remove('turning');
    launchMotion.hidePopover?.();
    curlContext?.clearRect(0,0,curlCanvas.width,curlCanvas.height);
  }
  function playSketchpadOpening(){
    if(!curlContext||!coverContext||screen!=='home'||portal.hidden||!launchMotion.hidden||reduceMotion.matches)return;
    // Start the fallback even if the WebView never paints the animation.
    launchTimer=setTimeout(stopSketchpadOpening,pageStart+pageDuration+1900);
    launchMotion.hidden=false;
    launchMotion.showPopover?.();
    animateOpening();
  }
  window.blankCanvasLaunch=playSketchpadOpening;
  document.addEventListener('pointerdown',stopSketchpadOpening,{capture:true,passive:true});
  document.addEventListener('keydown',stopSketchpadOpening,{capture:true});
  reduceMotion.addEventListener?.('change',stopSketchpadOpening);
  function session(){
    stats.sessions++;
    const day=dateKey(new Date());
    stats.days[day]=(stats.days[day]||0)+1;
    store('usageStats',stats);
  }
  session();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){backgroundSince=Date.now();stopSketchpadOpening();}
    else if(backgroundSince){
      if(Date.now()-backgroundSince>=5*60*1000){
        session();
        if(screen==='stats'||screen==='home')render();
      }
      backgroundSince=null;
      if(!window.AndroidStudio)playSketchpadOpening();
    }
  });

  function navigate(next, moveFocus=true){
    if(document.body.classList.contains('focus'))toggleFocus();
    screen=next;
    if(nav.some(([key])=>key===next))lastSection=next;
    portal.hidden=false;
    document.body.classList.add('portal');
    render(moveFocus);
  }
  async function openStudio(next){
    if(!loaded)await studioReady;
    if(next)switchProject(next);
    else if(draftProject)return;
    libraryObserver?.disconnect();
    closeDialog();toggleTray(false);toggleWheel(false);setPanel(false);
    screen='studio';portal.hidden=true;
    document.body.classList.remove('portal');
    refreshUI();
    requestAnimationFrame(()=>{onCanvasResize();cv.focus({preventScroll:true});});
  }
  function finishWelcome(next='home'){
    activePref('welcomeComplete','yes');
    navigate(next);
    playSketchpadOpening();
  }
  function showPlan(){
    planFrom=screen; navigate('plan');
  }
  function back(){
    if(screen==='studio'){
      $('projects').click();return true;
    }
    if(screen==='welcome'&&slide>0){changeSlide(slide-1);return true;}
    if(screen==='plan'){navigate(planFrom);return true;}
    if(screen==='legal'){navigate('settings');return true;}
    if(screen==='backup'){navigate(backupFrom);return true;}
    if(screen==='shortcutSettings'){navigate('settings');return true;}
    if(screen==='account'){navigate('profile');return true;}
    if(screen==='lesson'){navigate('learn');return true;}
    if(screen!=='home'&&screen!=='welcome'){navigate('home');return true;}
    return false;
  }
  window.studioShell={back,home:()=>navigate('home'),trackExport:()=>{
    stats.exports++;store('usageStats',stats);
  }};
  $('projects').onclick=()=>{
    if(!$('lessonHint').hidden)hideHint();
    saveCanvasView();if(!draftProject)saveNow();navigate('home');
  };

  function art(kind, compact=false){
    if(kind==='botanical'||kind==='pavilion')return '<figure class="portal-art pavilion-art"><canvas width="1050" height="750" data-study="'+kind+'" aria-label="'+(kind==='botanical'?'Pastel olive branch drawing':'Pavilion sketch')+'"></canvas></figure>';
    const parts={
      brush:'<span class="art-pencil"></span><span class="sketch-strokes"></span><span class="art-wheel">'+['pencil','wash','ink','marker','eraser'].map(i=>'<i>'+glyph(i)+'</i>').join('')+'<b></b></span>',
      precision:'<div class="precision-art"><i></i><i></i><b></b><b></b><span>142 px · 28°</span></div>',
      workspace:'<div class="workspace-art"><i></i><i></i><i></i><b>'+glyph('check')+'</b></div>',
      paper:'<div class="paper-art"></div>'
    };
    return '<figure aria-hidden="true" class="portal-art '+kind+'-art'+(compact?' art-compact':'')+'">'+parts[kind]+'</figure>';
  }
  function fillPavilion(){
    for(const target of portal.querySelectorAll('.pavilion-art canvas')){
      target.getContext('2d').drawImage(target.dataset.study==='botanical'?botanicalCanvas:sampleCanvas,0,0,target.width,target.height);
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
    const thanks=slide===0?'<section class="welcome-thanks" aria-labelledby="welcome-thanks-title">'+
      $('welcomeArtistPortrait').innerHTML+
      '<h2 id="welcome-thanks-title"><span aria-hidden="true">✨</span> Thank you, Rain (雨)! <span aria-hidden="true">✨</span></h2>'+
      '<p>Your playtesting and five suggestions helped shape the drawing tools.</p>'+
      '<a class="welcome-follow" href="'+artistUrl+'"><strong>Kindly follow her on TikTok!</strong><span>@rain_quill</span></a>'+
      '<details><summary>See Rain’s five suggestions'+glyph('chevron')+'</summary>'+artistSuggestions+'</details></section>':'';
    portal.innerHTML='<div class="welcome-page"><div class="welcome-top">'+brand()+
      '<button class="portal-button subtle" id="skipWelcome">Skip intro</button></div>'+
      '<div class="welcome-main" data-step="'+slide+'" style="--welcome-direction:'+welcomeDirection+'"><div class="welcome-copy">'+heading(current.tag,current.title,current.body)+thanks+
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
    else appendActions('.welcome-actions',action('Restore a backup',()=>{backupFrom='welcome';navigate('backup');},'download'));
    appendActions('.welcome-actions',action(slide===4?'Go to dashboard':'Continue',()=>{
      if(slide===4)finishWelcome();
      else changeSlide(slide+1);
    },'forward','primary portal-button'));
    if(slide===4)appendActions('.welcome-actions',action('Quick-start lessons',()=>finishWelcome('learn'),'book'));
  }
  function home(){
    portal.innerHTML=chrome('<header class="library-heading"><div class="library-brand">'+brand()+'</div>'+
      '<div><h1 tabindex="-1">Sketchbooks</h1><p id="canvasCount">Your offline canvas library</p></div>'+
      '<div class="library-actions"></div></header>'+
      '<section class="library" aria-label="Canvas library"><div class="library-tools">'+
      '<div class="library-views" role="group" aria-label="Library view"></div>'+
      '<label class="library-search"><span>Find a canvas</span><input type="search" id="searchCanvas" placeholder="Search canvases"></label></div>'+
      '<div id="gallerySelection" class="gallery-selection" hidden></div>'+
      '<div class="project-grid" id="projectCards" aria-live="polite"><p>Loading canvases…</p></div>'+
      '<details class="canvas-trash" id="canvasTrash" hidden><summary>Recently deleted</summary><div id="deletedCards"></div></details></section>'+
      '<div class="library-footer"></div>');
    const redraw=()=>{if(screen==='home')render(false);};
    const selected=new Set();
    let selecting=false;
    const selectionButton=action('Select',()=>{selecting=!selecting;selected.clear();refreshSelection();},'check');
    appendActions('.library-actions',
      selectionButton,
      action('File locations',showFileLocations,'folder'),
      action('Open backup',()=>$('canvasFile').click(),'download'),
      action('New canvas',()=>{const blank=makeProject();canvasForm(blank,true,patch=>openStudio({...blank,...patch}));},'plus','primary portal-button'));
    appendActions('.library-footer',action('New botanical study',()=>openStudio(makeProject(true)),'image','portal-button'),
      action('Quick-start lessons',()=>navigate('learn'),'book','portal-button subtle'));
    $('canvasFile').onchange=async event=>{
      const file=event.target.files[0];event.target.value='';
      const copy=await importBackup(file);
      if(copy){await openStudio(copy);showToast('Editable canvas opened as a new sketchbook.');}
    };
    const grid=$('projectCards');
    const selectionBar=$('gallerySelection');
    let libraryItems=[];
    function refreshSelection(){
      selectionBar.hidden=!selecting;
      setPressed(selectionButton,selecting);
      selectionButton.lastChild.textContent=selecting?'Done':'Select';
      for(const card of grid.querySelectorAll('.project-card')){
        if(selecting)setPressed(card,selected.has(card.dataset.id));
        else card.removeAttribute('aria-pressed');
      }
      if(!selecting)return;
      const count=document.createElement('span');
      count.textContent=selected.size+' selected';
      count.setAttribute('role','status');
      const allSelected=libraryItems.length>0&&libraryItems.every(item=>selected.has(item.id));
      const selectAll=action(allSelected?'Clear selection':'Select all',()=>{
        selected.clear();
        if(!allSelected)for(const item of libraryItems)selected.add(item.id);
        refreshSelection();
      },'check');
      const copies=action('Duplicate selected',async()=>{
        const items=libraryItems.filter(item=>selected.has(item.id));
        copies.disabled=true;remove.disabled=true;
        let finished=0;
        try{for(const item of items){await duplicateCanvas(item);finished++;}}
        catch{showToast(finished+' of '+items.length+' canvases duplicated.');}
        redraw();
      },'layers');
      const remove=action('Move to Recently deleted',()=>{
        const items=libraryItems.filter(item=>selected.has(item.id));
        confirmAction('Move selected canvases?',items.length+' selected canvases can be restored from Recently deleted.',
          'Move to Recently deleted',async()=>{
            let finished=0;
            try{for(const item of items){await setCanvasDeleted(item,true);finished++;}}
            catch{showToast(finished+' of '+items.length+' canvases moved.');}
            redraw();
          });
      },'trash');
      copies.disabled=remove.disabled=!selected.size;
      selectionBar.replaceChildren(count,selectAll,copies,remove);
    }
    const covers=action('Covers',()=>changeView('covers'),'book','library-view');
    const pages=action('Pages',()=>changeView('pages'),'grid','library-view');
    function changeView(view){
      grid.dataset.view=view;
      activePref('galleryView',view);
      setPressed(covers,view==='covers');setPressed(pages,view==='pages');
    }
    appendActions('.library-views',covers,pages);
    changeView(activePref('galleryView')==='pages'?'pages':'covers');
    const token=renderToken;
    studioReady.then(()=>readProjects(null)).then(records=>{
      if(token!==renderToken||screen!=='home')return;
      const list=records.filter(item=>!item.deletedAt),deleted=records.filter(item=>item.deletedAt);
      if(!draftProject){
        const index=list.findIndex(item=>item.id===project.id);
        if(index>=0)list[index]=project;else list.unshift(project);
      }
      libraryItems=list;selectionButton.disabled=!list.length;
      $('canvasCount').textContent=list.length+' '+(list.length===1?'canvas':'canvases')+' on this device';
      grid.replaceChildren();
      const items=new Map();
      libraryObserver=new IntersectionObserver((entries,observer)=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          observer.unobserve(entry.target);
          const canvas=entry.target.querySelector('canvas'),item=items.get(entry.target);
          items.delete(entry.target);
          (window.requestIdleCallback??requestAnimationFrame)(()=>drawThumbnail(canvas,item),{timeout:500});
        }
      },{root:portal.querySelector('.portal-content'),rootMargin:'60px'});
      const status=document.createElement('p');status.className='library-empty';
      grid.append(status);
      for(const item of list){
        const tile=document.createElement('article');tile.className='canvas-tile';tile.dataset.title=item.title.toLocaleLowerCase();
        const card=action('',()=>{
          if(!selecting){openStudio(item);return;}
          if(selected.has(item.id))selected.delete(item.id);else selected.add(item.id);
          refreshSelection();
        },null,'project-card');
        card.dataset.id=item.id;
        card.innerHTML='<span class="sketchbook-cover" aria-hidden="true"><span class="cover-preview"><canvas></canvas></span></span>'+
          '<span class="project-info"><strong></strong><small></small></span>';
        card.style.setProperty('--cover',coverColors[coverFor(item)][1]);
        card.querySelector('strong').textContent=item.title;
        card.querySelector('small').textContent=item.surface==='infinite'?'Infinite canvas':(item.paper?.width??PAPER.width)+' × '+(item.paper?.height??PAPER.height)+' px';
        const options=iconButton('Options for '+item.title,'more',()=>canvasOptions(item,redraw));
        options.classList.add('canvas-tile-menu');
        tile.append(card,options);grid.append(tile);
        items.set(tile,item);libraryObserver.observe(tile);
      }
      const search=$('searchCanvas');
      search.disabled=!list.length;
      function filter(){
        const query=search.value.trim().toLocaleLowerCase();
        let visible=0;
        for(const tile of grid.querySelectorAll('.canvas-tile')){
          tile.hidden=!tile.dataset.title.includes(query);
          if(!tile.hidden)visible++;
        }
        status.hidden=visible>0;
        status.textContent=list.length?'No canvases match your search.':'Create a canvas or open an editable backup.';
      }
      search.oninput=filter;filter();
      $('canvasTrash').hidden=!deleted.length;
      for(const item of deleted){
        const record=document.createElement('div');record.className='setting-row';
        const label=document.createElement('span');label.textContent=item.title;
        record.append(label,action('Restore',async()=>{
          try{await setCanvasDeleted(item,false);redraw();showToast('Canvas restored.');}
          catch{showToast('Could not restore the canvas.');}
        },'undo','portal-button'),
          action('Delete permanently',()=>askPermanentDelete(item,redraw,true),'trash','portal-button'));
        $('deletedCards').append(record);
      }
      fillPavilion();
      refreshSelection();
    }).catch(()=>{
      if(token===renderToken)$('projectCards').textContent='Saved canvases could not be loaded.';
    });
  }
  function learn(){
    portal.innerHTML=chrome(heading('THE LEARNING STUDIO','Learn by drawing.','Start with the drawing basics, then customize your canvas and export your work.')+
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
    hintLesson=current;hintStep=0;renderHint();
  }
  function progress(){
    const days=Array.from({length:7},(_,i)=>{
      const day=new Date();day.setDate(day.getDate()-(6-i));
      return {name:day.toLocaleDateString(undefined,{weekday:'short'}),count:stats.days[dateKey(day)]||0};
    });
    const max=Math.max(1,...days.map(day=>day.count));
    const values=[[stats.sessions,'App sessions'],[Object.keys(stats.days).length,'Active days'],[stats.completed.length+' / '+lessons.length,'Lessons completed'],[stats.exports,'Exports']];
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
      '<div class="settings-list"><button class="setting-row" id="settingsBackup"><span>Backup &amp; restore</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsShortcuts"><span>Brush tray &amp; focus dock</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsFiles"><span>File locations</span>'+glyph('forward')+'</button>'+
      '<label class="setting-row"><span>Dark mode</span><input type="checkbox" id="portalDark"></label>'+
      '<label class="setting-row"><span>Draw with a finger</span><input type="checkbox" id="fingerDrawing"></label>'+
      '<label class="setting-row"><span>Preferred hand</span><select id="dockHand" aria-label="Preferred hand"><option value="right">Right</option><option value="left">Left</option></select></label>'+
      '<label class="setting-row"><span>Sound effects</span><input type="checkbox" id="soundEnabled"></label>'+
      '<div class="setting-row sound-level"><label for="soundVolume">Sound volume <output id="soundValue"></output></label>'+
      '<input type="range" id="soundVolume" min="0" max="100" step="1"><button class="text-button" id="previewSound">Preview sound</button></div>'+
      '<button class="setting-row" id="replayIntro"><span>Replay welcome screens</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsLessons"><span>Drawing controls and indicators</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsProfile"><span>Profile &amp; account</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" data-plan><span>Studio Plus example</span>'+glyph('forward')+'</button>'+
      '<button class="setting-row" id="settingsLegal"><span>About &amp; legal</span>'+glyph('forward')+'</button>'+
      '<div class="setting-row"><span>Version</span><small>1.15.6</small></div></div>');
    $('settingsBackup').onclick=()=>{backupFrom='settings';navigate('backup');};
    $('settingsShortcuts').onclick=()=>navigate('shortcutSettings');
    $('settingsFiles').onclick=showFileLocations;
    $('portalDark').checked=document.documentElement.classList.contains('dark');
    $('portalDark').onchange=toggleTheme;
    $('fingerDrawing').checked=fingerDrawing;
    $('fingerDrawing').onchange=event=>setFingerDrawing(event.target.checked);
    $('dockHand').value=activePref('dockHand')??'right';
    $('dockHand').onchange=event=>setHandedness(event.target.value);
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
    $('settingsLegal').onclick=()=>navigate('legal');
  }
  function shortcutSettings(){
    portal.innerHTML=chrome('<div class="detail-back"></div>'+
      heading('SETTINGS','Brush tray &amp; focus dock','Choose the shortcuts you want close at hand.')+
      '<section class="shortcut-card"><div class="shortcut-tabs" role="group" aria-label="Shortcut layout"></div>'+
      '<div id="shortcutEditor"></div><p class="shortcut-status" role="status"></p></section>');
    appendActions('.detail-back',action('Back to settings',()=>navigate('settings'),'back','portal-button subtle'));
    let surface='tray';
    const trayTab=action('Brush tray',()=>switchSurface('tray'),'pencil');
    const focusTab=action('Focus dock',()=>switchSurface('focus'),'circle');
    appendActions('.shortcut-tabs',trayTab,focusTab);
    const announce=message=>portal.querySelector('.shortcut-status').textContent=message;
    function switchSurface(next){
      surface=next;
      setPressed(trayTab,surface==='tray');setPressed(focusTab,surface==='focus');
      announce('');draw();
    }
    function draw(focusId){
      const focus=surface==='focus',catalog=shortcutCatalog(surface);
      const options=new Map(catalog.map(item=>[item.id,item]));
      const order=shortcutOrder(surface,catalog);
      const editor=$('shortcutEditor');
      const summary=document.createElement('p');
      summary.textContent=focus
        ? order.length+' of '+focusShortcutLimit+' shortcuts. The eye stays available. Drag the dot or the center of the open dock to move it.'
        : 'Favorites appear first in the tray, in the order shown here.';
      const list=document.createElement('ol');list.className='shortcut-list';
      function save(next,message,id){
        if(!saveShortcutOrder(surface,next))return;
        draw(id);announce(message);
      }
      order.forEach((id,index)=>{
        const item=options.get(id);
        const row=document.createElement('li');row.dataset.shortcutId=id;
        const description=document.createElement('span');description.className='shortcut-label';
        description.innerHTML=glyph(item.icon);
        const label=document.createElement('span');label.textContent=item.label;description.append(label);
        const position=(offset)=>{
          const next=order.slice();
          [next[index],next[index+offset]]=[next[index+offset],next[index]];
          save(next,item.label+' moved to position '+(index+offset+1)+'.',id);
        };
        const up=iconButton('Move '+item.label+' up','chevron',()=>position(-1));
        up.classList.add('shortcut-up');up.disabled=index===0;
        const down=iconButton('Move '+item.label+' down','chevron',()=>position(1));
        down.disabled=index===order.length-1;
        const remove=iconButton('Remove '+item.label,'close',()=>
          save(order.filter(current=>current!==id),item.label+' removed.',order[index+1]??order[index-1]));
        row.append(description,up,down,remove);list.append(row);
      });
      const select=document.createElement('select');select.id='shortcutChoice';
      const groups=new Map();
      for(const item of catalog){
        if(order.includes(item.id))continue;
        if(!groups.has(item.group)){
          const group=document.createElement('optgroup');group.label=item.group;
          groups.set(item.group,group);select.append(group);
        }
        groups.get(item.group).append(new Option(item.label,item.id));
      }
      const add=action('Add shortcut',()=>{
        const item=options.get(select.value);
        if(item&&(!focus||order.length<focusShortcutLimit))save([...order,item.id],item.label+' added.',item.id);
      },'plus','primary portal-button');
      select.disabled=add.disabled=!select.options.length||(focus&&order.length>=focusShortcutLimit);
      if(!select.options.length)select.append(new Option('All shortcuts added',''));
      const picker=document.createElement('div');picker.className='shortcut-picker';
      const pickerLabel=document.createElement('label');pickerLabel.htmlFor=select.id;pickerLabel.textContent='Choose a shortcut';
      picker.append(pickerLabel,select,add);
      const reset=action(focus?'Restore default dock shortcuts':'Clear tray favorites',()=>{
        save(focus?defaultFocusShortcuts:[],focus?'Default dock shortcuts restored.':'Tray favorites cleared.');
      },'undo');
      const footer=document.createElement('div');footer.className='shortcut-footer';footer.append(reset);
      if(focus)footer.append(action('Reset dock position',()=>{
        if(rememberFocusPosition(null))announce('Dock position reset.');
      },'undo'));
      editor.replaceChildren(summary,list,picker,footer);
      if(focusId){
        const row=[...list.children].find(item=>item.dataset.shortcutId===focusId);
        (row?.querySelector('button:not(:disabled)')??(select.disabled?reset:select)).focus({preventScroll:true});
      }
    }
    switchSurface(surface);
  }
  function backup(){
    portal.innerHTML=chrome('<div class="detail-back"></div>'+
      heading('YOUR STUDIO','Backup &amp; restore','Keep a copy of your canvases and progress outside the app.')+
      '<section class="backup-card"><h2>Before uninstalling</h2>'+
      '<p>Uninstalling BlankCanvas removes the canvases, profile, preferences, and progress stored on this device. Saving a backup is optional.</p>'+
      '<p>Save the studio backup to Downloads or another folder you can access after reinstalling. It includes editable canvases, layers, saved palettes, brush presets, and lesson progress.</p>'+
      '<div class="backup-actions"></div></section>');
    appendActions('.detail-back',action('Back',()=>navigate(backupFrom),'back','portal-button subtle'));
    appendActions('.backup-actions',
      action('Download studio backup',async event=>{
        event.currentTarget.disabled=true;
        const control=event.currentTarget;
        try{await exportWorkspace();}finally{control.disabled=false;}
      },'export','primary portal-button'),
      action('Restore studio backup',()=>$('workspaceFile').click(),'download'));
  }
  $('workspaceFile').onchange=async event=>{
    const file=event.target.files[0];event.target.value='';
    if(!file||backupBusy)return;
    let archive;
    try{archive=await readWorkspaceBackup(file);}
    catch{showToast('Could not open this studio backup. Choose a BlankCanvas studio file under 48 MB.');return;}
    const count=archive.canvases.length;
    confirmAction('Restore studio backup?',count+' '+(count===1?'canvas':'canvases')+
      ' in this file. Existing canvases will be kept. Settings, profile, and progress included in the backup will be restored.',
      'Restore backup',async ()=>{
        if(backupBusy)return;
        backupBusy=true;
        try{
          const restored=await restoreWorkspace(archive);
          Object.assign(stats,read('usageStats',stats));
          profile=read('localProfile',profile);
          setTheme(activePref('dark')==='yes');
          setHandedness(activePref('dockHand')??'right');
          setFingerDrawing(activePref('fingerDrawing')!=='no');
          studioSound.setEnabled(activePref('soundEnabled')!=='false');
          studioSound.setVolume(activePref('soundVolume')??32);
          loadBrushPreferences();
          if(backupFrom==='welcome')finishWelcome();
          const count=restored.count;
          showToast(restored.preferencesSaved?count+' '+(count===1?'canvas':'canvases')+' restored.':
            'Canvases restored. Some preferences could not be saved.');
        }catch{showToast('Could not restore the studio backup. Your existing canvases were kept.');}
        finally{backupBusy=false;}
      });
  };
  const legalSections = [
    [
      "Terms of use",
      [
        [
          "Copyright and ownership",
          [
            "© 2026 John Cristoph Mujal (BlackGate). All rights reserved in BlankCanvas’s original code, branding, logo, illustrations, and other original app materials."
          ]
        ],
        [
          "Using the official app",
          [
            "BlackGate grants you permission to install and use the official BlankCanvas APK for personal or professional drawing and to export and share your own work.",
            "You retain any rights you have in the artwork and reference material you create or import. Make sure you have permission to use and share material made by someone else."
          ]
        ],
        [
          "Copying and distribution",
          [
            "Except where applicable law permits it, obtain written permission from BlackGate before copying or adapting original app materials, redistributing the APK, distributing modified builds, or using the logo or branding in a way that implies BlackGate endorsement.",
            "The public GitHub repository can be viewed and forked through GitHub under GitHub’s Terms of Service. Public access grants no additional rights to reuse or distribute original BlankCanvas material."
          ]
        ],
        [
          "Third-party software",
          [
            "The bundled Pipiu sound library remains available under its own MIT license. BlankCanvas’s terms do not limit the rights granted by that license or any other applicable third-party license."
          ]
        ],
        [
          "Your rights and contact",
          [
            "These terms do not limit rights that cannot be waived under applicable law. For permission requests and questions about BlankCanvas, contact BlackGate at jacermrqz@gmail.com."
          ]
        ]
      ]
    ],
    [
      "Privacy notice",
      [
        [
          "What stays on your device",
          [
            "The Android app stores artwork, imported reference images, settings, and any optional profile name and email on your device. Its local progress counters include app sessions, completed lessons, and exports.",
            "The Android app works offline and does not request Internet access. It does not send those records to BlackGate. Studio Plus is a demonstration and does not process payments."
          ]
        ],
        [
          "Exports and external services",
          [
            "Android’s file picker lets you choose where to save an export. If you select a cloud-backed location or share an exported file, that destination handles the file under its own terms. GitHub and the BlackGate website have their own privacy practices."
          ]
        ],
        [
          "Removing local data",
          [
            "Recently deleted canvases remain on the device so you can restore them. Clearing the app’s storage removes its locally stored canvases, profile, preferences, and progress. Files already exported to another location are separate."
          ]
        ]
      ]
    ]
  ];
  function legal(){
    portal.innerHTML=chrome('<div class="detail-back"></div>'+
      heading('BLACKGATE OFFICIAL APPS','About &amp; legal','BlankCanvas 1.15.6 · Updated December 2026')+
      '<div class="legal-content"><section><h2>Special thanks to Rain (雨)</h2>'+
      '<p>Thank you for testing BlankCanvas and sharing five suggestions from your drawing workflow.</p>'+
      artistSuggestions+'<p>'+artistProfile+'</p></section>'+
      legalSections.map(([title,sections])=>'<section><h2>'+title+'</h2>'+
        sections.map(([heading,paragraphs])=>'<h3>'+heading+'</h3>'+paragraphs.map(p=>'<p>'+p+'</p>').join('')).join('')+'</section>').join('')+
      '<section><h2>Credits</h2><p>Opening cover artwork: <cite>The Starry Night</cite> (1889) by Vincent van Gogh. Public domain.</p><p>Uicons by <a href="https://www.flaticon.com/uicons">Flaticon</a></p></section></div>');
    appendActions('.detail-back',action('Back to settings',()=>navigate('settings'),'back','portal-button subtle'));
  }
  function plan(){
    portal.innerHTML=chrome('<div class="plan-card"><div class="plan-emblem">'+glyph('cube')+'</div>'+
      heading('SAMPLE PAYWALL','Studio Plus.','An example of how a future paid plan could appear.')+
      '<div class="plan-price"><strong>$4.99</strong><span> / month</span></div>'+
      '<ul><li>'+glyph('check')+' Extended brush collections</li><li>'+glyph('check')+' More reference tools</li><li>'+glyph('check')+' More canvas presets</li></ul>'+
      '<div class="plan-actions"></div><p class="plan-note">Preview only. Payments and subscriptions are disabled.</p></div>');
    appendActions('.plan-actions',action('Preview checkout',()=>showToast('Sample checkout. No payment was taken.'),'forward','primary portal-button'),
      action('Continue free',()=>navigate(planFrom)));
  }
  function render(moveFocus){
    libraryObserver?.disconnect();
    libraryObserver=null;
    renderToken++;
    const renderers={welcome,home,learn,lesson,stats:progress,profile:profilePage,account,settings,shortcutSettings,backup,legal,plan};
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
  playSketchpadOpening();
})();

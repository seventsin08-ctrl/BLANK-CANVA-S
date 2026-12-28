'use strict';

(() => {
  const drawings = {
    ...window.beuiSolidDrawings,
    pencil: '<path d="m4 16.9 10.1-10.1 3.1 3.1L7.1 20H4z"/><path d="m15.4 5.5 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/>',
    eraser: '<path d="m3.3 14.8 9.9-10a2.1 2.1 0 0 1 3 0l4 4a2.1 2.1 0 0 1 0 3l-7.7 7.7H7.2z"/><path d="m9.2 9 6.1 6.1"/>',
    line: '<path d="m3.6 17.6 14-14 3.1 3.1-14 14z"/>',
    square: '<path fill-rule="evenodd" d="M3 3h18v18H3zm3 3v12h12V6z"/>',
    circle: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19m0 3a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13"/>',
    type: '<path d="M3 4h18v3h-7.5v13h-3V7H3z"/>',
    hand: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0v4.2-6.2a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v5-2a1.5 1.5 0 0 1 3 0v5.3c0 4.1-2.6 7.2-6.5 7.2h-1c-2.1 0-3.6-.9-4.9-2.6l-3.3-4.2a1.5 1.5 0 0 1 2.3-1.9L7 16z"/>',
    cube: '<path d="m12 2.7 9 4.7v9.2l-9 4.7-9-4.7V7.4zm0 3.4L6.2 9.2l5.8 3 5.8-3zm-7 5.4v3.3l5.5 2.9v-3.3zm14 0-5.5 2.9v3.3l5.5-2.9z"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7zm-7 9 7 3.5 7-3.5 3 1.5-10 5-10-5zm0 5 7 3.5 7-3.5 3 1.5-10 5-10-5z"/>',
    chevron: '<path d="m5 8 7 7 7-7 2 2-9 9-9-9z"/>',
    expand: '<path d="M4 10V4h6v3H7v3zm10-6h6v6h-3V7h-3zM4 14h3v3h3v3H4zm13 3v-3h3v6h-6v-3z"/>',
    sliders: '<path d="M4 5h16v2H4zm0 6h16v2H4zm0 6h16v2H4z"/><path d="M8 3h2v6H8zm6 6h2v6h-2zm-4 6h2v6h-2z"/>',
    minus: '<path d="M4 10.5h16v3H4z"/>',
    grid: '<path fill-rule="evenodd" d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"/>',
    eye: '<path d="M12 5c5.1 0 9.2 5.2 9.2 7s-4.1 7-9.2 7-9.2-5.2-9.2-7S6.9 5 12 5m0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8"/>',
    hidden: '<path d="m3.2 2 19 19-2.1 2.1-3.2-3.2a11 11 0 0 1-4.9 1.1c-5.1 0-9.2-5.2-9.2-7 0-1.2 1.7-3.6 4.3-5.3L1.1 4.1zm5.9 8.1a4 4 0 0 0 5.7 5.7zM12 5c5.1 0 9.2 5.2 9.2 7 0 .7-.7 1.9-1.8 3.1l-2.2-2.2a5.5 5.5 0 0 0-6.1-6.1L9.2 4.9A11 11 0 0 1 12 5"/>',
    image: '<path fill-rule="evenodd" d="M3 4h18v16H3zm3 3v10h12V7zm1 8 3.3-4 2.4 2.8 1.7-2 2.6 3.2z"/><circle cx="9" cy="9.5" r="1.5"/>',
    more: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
    ruler: '<path d="m4 3 17 17-4 4L0 7zm1 4 2.5 2.5 1.4-1.4 2.2 2.2-1.4 1.4 2.2 2.2 1.4-1.4 2.2 2.2-1.4 1.4 2.5 2.5 1.8-1.8L6.8 5z"/>',
    pen: '<path d="m4 16.9 10.1-10.1 3.1 3.1L7.1 20H4z"/><path d="m15.4 5.5 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/>',
    ballpoint: '<path d="m5 16.5 9.4-9.4 3.5 3.5-9.4 9.4H5z"/><path d="m15.6 5.9 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/><circle cx="6.8" cy="18.2" r="1.4"/>',
    gel: '<path d="m4.5 16.5 10-10 3.2 3.2-10 10H4.5z"/><path d="m15.7 5.4 2.1-2.1a1.7 1.7 0 0 1 2.4 0l.6.6a1.7 1.7 0 0 1 0 2.4l-2.1 2.1z"/><path d="M5 19.5h4"/>',
    techpen: '<path d="m4 17 10.2-10.2 3 3L7 20H4z"/><path d="m15.4 5.6 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/><path d="M4 20h4v-3H4z"/>',
    fineliner: '<path d="m5 17 9.8-9.8 2.8 2.8L7.8 19.8H5z"/><path d="m15.9 6.1 2-2a1.7 1.7 0 0 1 2.4 0l.5.5a1.7 1.7 0 0 1 0 2.4l-2 2z"/><path d="M5 20h3"/>',
    hairline: '<path d="m5.5 17.5 9.2-9.2 1.8 1.8-9.2 9.2z"/><path d="m15.8 7.2 2.2-2.2 1.8 1.8-2.2 2.2z"/><path d="M5 20h2"/>',
    calligraphy: '<path d="m3 20 8.5-8.5 3 3L6 23z"/><path d="m12.7 10.4 5-5a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5l-5 5z"/><path d="m3 20 3 3"/>',
    brushpen: '<path d="m4 16.5 8.8-8.8 3.2 3.2-8.8 8.8H4z"/><path d="m14.2 6.6 2.7-2.7a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5l-2.7 2.7z"/><path d="M4 20c2-2 4-2 6 0-2 2-4 2-6 0"/>',
    dip: '<path d="m5 17 8.5-8.5 3 3L8 20H5z"/><path d="m14.7 7.4 4.1-4.1 2 2-4.1 4.1z"/><path d="m6 20 2-2"/>',
    round: '<path d="m5 16.5 9.8-9.8 3 3-9.8 9.8H5z"/><path d="m15.9 5.6 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/><circle cx="6.7" cy="18.3" r="1.3"/>',
    block: '<path d="m4 17 10-10 3 3-10 10H4z"/><path d="m15.2 5.8 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/><path d="M4 20h4v-3H4z"/>',
    script: '<path d="m4 18 8.2-8.2 2.5 2.5L6.5 20.5H4z"/><path d="m13.4 8.7 4.5-4.5 2 2-4.5 4.5z"/><path d="M4 21c2-2 4-2 6 0"/>',
    velvet: '<path d="M4 18c0-3 2-5 5-6l8-8 3 3-8 8c-1 3-3 5-6 5H4z"/><circle cx="5" cy="21" r="1.3" opacity=".45"/>',
    washLiner: '<path d="m11 9 6-6 4 4-6 6zM10 11l3 3-2 2 1 2a3 3 0 1 1-5 0l1-2-2-2z"/>',
    grainLiner: '<path d="m8 13 9-9 3 3-9 9z"/><circle cx="5" cy="20" r="1.2"/><circle cx="8" cy="18" r="1"/><circle cx="5" cy="16" r=".85"/><circle cx="9.5" cy="21" r=".8"/>',
    mangaNib: '<path fill-rule="evenodd" d="m4 19 4-9 8-7 5 5-7 8-10 4zM8 16l6-5-1-1-6 5z"/>',
    speedNib: '<path d="m7 17 10-10 3 3-10 10H7zM18 6l2-2 2 2-2 2zM2 14l7-4 1 2-7 4zm0 5 4-2 1 2-4 2z"/>',
    bristle: '<path d="m9 9 8-7 5 5-7 8zM4 21l5-9 1.5 1.5-4.5 8zm3.5.5 4.5-6.5 1.5 1.5-4 5.5zm4 .5 3-4.5 1 1.5-2 3z"/>',
    draft: '<path d="m4 17 9.8-9.8 3.2 3.2L7.2 20H4z"/><path d="m15.2 5.8 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/><path d="M4 20h3"/>',
    soft: '<path d="m4 16.5 10.2-10.2 3.2 3.2L7.2 19.7H4z"/><path d="m15.5 5.2 2-2a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4l-2 2z"/><path d="M4 20h3"/>',
    nib: '<path d="M19.8 3.2c-5.4.2-10.2 2.5-12.5 6.6-1.5 2.6-1.4 5.1-.4 7.1L3 20.8l1.2 1.2 3.9-3.9c2 1 4.5 1.1 7.1-.4 4.1-2.3 6.4-7.1 6.6-12.5l.1-2zM9 15l6-6-4.1 7.1A5 5 0 0 1 9 15"/>',
    brush: '<path d="m13.7 4.2 4.1 4.1-8.6 8.6-4.1-4.1zM16.4 1.5a1.9 1.9 0 0 1 2.7 0l3.4 3.4a1.9 1.9 0 0 1 0 2.7l-2.6 2.6-6.1-6.1zM5.2 14l4.8 4.8c-.8 2-2.8 3.7-5.6 3.7-1.3 0-2.5-.3-3.4-.8 1.5-1.3 2-2.8 1.6-4.1-.4-1.3.8-2.8 2.6-3.6"/>',
    markerTip: '<path d="M6 3h12v11l-2.6 6.5a3.7 3.7 0 0 1-6.8 0L6 14zm3 3v6h6V6z"/>',
    chalk: '<path d="M5 4h14l-2 15H7z"/><path d="m8 8 2-2m1 4 2-2m1 4 2-2"/>',
    spray: '<path d="M6 3h9v3H6zM9 6h3v3H9zm-2 3h8l2 3v10H5V12zm11.5-2.5 2-2 1.5 1.5-2 2zm1 5 3-.5.3 2-3 .5zm-1 5 2.6 1.5-1 1.7-2.6-1.5z"/>',
    book: '<path d="M3 4.5A3.5 3.5 0 0 1 6.5 1H21v19H6.5A3.5 3.5 0 0 0 3 23zm3.5-.5A.5.5 0 0 0 6 5v12a6 6 0 0 1 1-.1H18V4z"/>',
    chart: '<path d="M3 3h3v18H3zm5 10h3v8H8zm5-5h3v13h-3zm5-4h3v17h-3z"/>',
    user: '<path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10m0 2c-5.2 0-9 2.6-9 6v2h18v-2c0-3.4-3.8-6-9-6"/>',
    palette: '<path d="M12 2a10 10 0 0 0 0 20h1.2a2.8 2.8 0 0 0 2.1-4.6 1.4 1.4 0 0 1 1.1-2.3H18A4 4 0 0 0 22 11C22 6 17.5 2 12 2M7 13a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m2-5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3m4 4a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3"/>',
    fill: '<path d="M4 3h16v2H4zm2 3h12l-1 4a5 5 0 0 1-4 4.8V20h4v2H7v-2h4v-5.2A5 5 0 0 1 7 10z"/>',
    drop: '<path d="M12 2c-2.8 4.2-7 8.2-7 13a7 7 0 0 0 14 0c0-4.8-4.2-8.8-7-13m0 17a4 4 0 0 1-4-4h2a2 2 0 0 0 2 2z"/>',
    lasso: '<path d="M12 3C6.5 3 2 5.5 2 9s4.5 6 10 6 10-2.5 10-6-4.5-6-10-6m0 3c4.4 0 7 1.8 7 3s-2.6 3-7 3-7-1.8-7-3 2.6-3 7-3m0 11h2c0 1.7.7 2.5 2 2.5a1.5 1.5 0 0 0 0-3v-2a3.5 3.5 0 1 1-4 3.5"/>',
    'lasso-fill': '<path d="M5 8c1-3 4-3 7-2l5 2c3 1 4 4 2 6l-4 4c-2 2-4 1-6-1l-3-3c-2-2-2-4-1-6Z"/><path d="M8 20a10 10 0 1 1 12-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="2 2"/>',
    sparkle: '<path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/>',
    wand: '<path d="m4 3 17 17-2 2L2 5zm16-2 1 3 3 1-3 1-1 3-1-3-3-1 3-1zm-6 7 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/>',
    vector: '<path d="m12 2 10 5v10l-10 5-10-5V7zm0 3.4L6 8.5v7l6 3.1 6-3.1v-7z"/>',
    share: '<path d="M18 16a3 3 0 0 0-2.6 1.5l-6.8-4a3.3 3.3 0 0 0 0-3l6.8-4A3 3 0 1 0 14.5 5l-6.8 4a3.5 3.5 0 1 0 0 6l6.8 4A3 3 0 1 0 18 16"/>',
    trash: '<path d="M4 6h16v2H4zm3 3h10l-1 13H8zm3-7h4l1 2H9z"/>',
    folder: '<path d="M2 4h8l2 2h10v14H2zm3 5v8h14V9z"/>',
    filter: '<path d="M2 3h20l-8 9v8l-4 2v-10z"/>',
    frame: '<path d="M3 3h7v3H6v4H3zm11 0h7v7h-3V6h-4zM3 14h3v4h4v3H3zm15 0h3v7h-7v-3h4z"/>',
    smudge: '<path d="M4 14c2-3 4-4 7-4h5a3 3 0 0 1 0 6H9l-3 4-3-2zm9-9 1-3 2 3 3 1-3 2-1 3-2-3-3-1z"/>',
    blur: '<path d="M12 2 2 12l10 10 10-10zm0 4.2 5.8 5.8-5.8 5.8L6.2 12z"/>',
    check: '<path d="m4 12 5 5L20 6l-2.1-2.1L9 12.8l-2.9-2.9z"/>',
    play: window.beuiSolidDrawings.play,
    info: window.beuiSolidDrawings.info
  };
  const aliases = {
    back: 'back',
    broad: 'markerTip',
    charcoal: 'chalk',
    chalkDust: 'chalk',
    check: 'verified',
    chisel: 'markerTip',
    close: 'remove',
    dry: 'chalk',
    export: 'download',
    forward: 'next',
    highlighter: 'markerTip',
    ink: 'pen',
    marker: 'markerTip',
    mist: 'spray',
    pastel: 'chalk',
    plus: 'add',
    redo: 'next',
    spot: 'spray',
    undo: 'back',
    wash: 'brush',
    washWide: 'brush',
    flat: 'markerTip'
  };
  for (const [name, alias] of Object.entries(aliases)) drawings[name] = drawings[alias];

  let nextIconId = 0;
  window.renderStudioIcon = name => {
    const drawing = drawings[name];
    if (!drawing) return null;
    const id = 'blank-canvas-icon-' + ++nextIconId;
    return '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      drawing.replaceAll('__ID__', id) + '</svg>';
  };

  const instruments = {
    pencil: '<path fill="#e2e1d8" d="M23 36h18v37l-4 5H27l-4-5z"/><path fill="#d7bd92" d="m23 36 9-27 9 27-5 3-4-3-4 3z"/><path fill="#38342e" d="m32 9-4 12h8z"/><path fill="none" stroke="#ffffff" d="M28 43v27"/>',
    charcoal: '<path fill="#d3d7ce" d="M22 27h20v45l-5 5H27l-5-5z"/><path fill="#46413a" d="m22 27 3-11c2-7 12-9 15-3l2 14z"/><path fill="#889783" d="M22 53h20v7H22z"/><path fill="none" stroke="#ffffff" d="M27 32v16"/>',
    ink: '<path fill="#e4e8e4" d="M22 36h20v36l-4 6H26l-4-6z"/><path fill="#66848b" d="M22 35h20v11H22z"/><path fill="#c6d0cc" d="M24 35c0-9 5-18 8-26 4 8 8 17 8 26z"/><path fill="none" d="M32 10v16"/><circle cx="32" cy="28" r="2" fill="#343434"/><path fill="none" stroke="#ffffff" d="M27 51v17"/>',
    wash: '<path fill="#e2e7e0" d="M25 39h14l-1 32-6 7-6-7z"/><path fill="#c7d6d0" d="M23 29h18v14H23z"/><path fill="#dac39d" d="M23 29c0-9 5-11 9-23 4 9 10 16 9 23z"/><path fill="#466b5e" d="M28 17c1-2 3-7 4-11 2 5 4 9 6 12-4 3-6-4-10-1z"/><path fill="none" stroke="#738780" d="M25 35h14"/>',
    marker: '<path fill="#efeeeb" d="M20 34q0-5 5-7h14q5 2 5 7v36q0 5-5 6H25q-5-1-5-6z"/><path fill="#423733" d="m25 27 1-11 12-7 2 18z"/><path fill="#ce7867" d="M20 38h24v7H20z"/><path fill="none" stroke="#ffffff" d="M26 50v18"/>',
    pastel: '<path fill="#e5e0e9" d="M20 39h24v27l-4 7H24l-4-7z"/><path fill="#c9b6d3" d="M20 39V26c0-4 5-6 12-6s12 2 12 6v13z"/><path fill="#8b7894" d="M20 50h24v10H20z"/><path fill="none" stroke="#ffffff" d="M25 41v26"/>',
    fine: '<path fill="#e1e6eb" d="M24 34h16v37l-4 7h-8l-4-7z"/><path fill="#acb1bb" d="m24 34 4-17h8l4 17z"/><path fill="#30333b" d="M30 9h4v9h-4z"/><path fill="#7a94ad" d="M24 40h16v5H24z"/><path fill="none" stroke="#ffffff" d="M29 50v21"/>',
    brush: '<path fill="#f0e9e8" d="M23 37h18l-2 36-5 5h-4l-5-5z"/><path fill="#ae7a84" d="M23 32h18v11H23z"/><path fill="#4b3a3c" d="M23 32c.5-12 8-15 12-25 3 10 8 18 6 25z"/><path fill="none" stroke="#ffffff" d="M28 46v24"/>',
    spray: '<path fill="#dfe7e1" d="M18 36q0-5 5-7h18q5 2 5 7v35q0 5-5 5H23q-5 0-5-5z"/><path fill="#d4d1bf" d="M24 24h16v6H24z"/><path fill="#444842" d="M28 17h8v7h-8z"/><path fill="#8ca397" d="M18 45h28v12H18z"/><path fill="none" stroke="#ffffff" d="M24 59v10"/>',
    eraser: '<path fill="#ecebe6" d="M18 35h28v27q0 5-5 5H23q-5 0-5-5z"/><path fill="#d9918e" d="M18 36V23q0-5 5-5h18q5 0 5 5v13z"/><path fill="#a66866" d="M18 52h28v6H18z"/><path fill="none" stroke="#f5d5d2" d="M23 25v8"/>'
  };
  const instrumentFamilies = {
    graphite:'pencil',charcoal:'charcoal',ink:'ink',watercolor:'wash',marker:'marker',pastel:'pastel',
    fineliner:'fine',ballpoint:'fine',gel:'fine',techpen:'fine',calligraphy:'ink',brushpen:'brush',
    highlighter:'marker',flat:'brush',spray:'spray',velvet:'fine',washLiner:'wash',
    grainLiner:'pencil',mangaNib:'ink',speedNib:'fine',bristle:'brush',eraser:'eraser'
  };
  window.renderStudioInstrument = brush => {
    const drawing = instruments[instrumentFamilies[brush]] ?? instruments.fine;
    return '<svg class="brush-instrument" viewBox="0 0 64 84" aria-hidden="true">' +
      '<g transform="rotate(10 32 43)" stroke="#404640" stroke-width="1.35" stroke-linejoin="round">' +
      drawing + '</g></svg>';
  };
})();

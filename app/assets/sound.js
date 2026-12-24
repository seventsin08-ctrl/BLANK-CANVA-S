'use strict';

const studioSound = (() => {
  const cues = {
    navigation: ['swipe', .44],
    pageTurn: ['swipe', .18],
    pageReveal: ['select', .23],
    select: ['select', .56],
    sketch: ['tap', .27],
    undo: ['back', .62],
    redo: ['pop', .50],
    open: ['open', .55],
    complete: ['complete', .65],
    save: ['success', .66],
    preview: ['bubble', .82],
    enabled: ['toggle-on', .58]
  };
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* Keep the current setting for this session. */ }
  }
  let enabled = read('soundEnabled') !== 'false';
  const saved = Number(read('soundVolume') ?? 32);
  let volume = Number.isFinite(saved) ? Math.min(100, Math.max(0, saved)) : 32;
  let engine;
  const previous = new Map();

  function play(event) {
    const cue = cues[event];
    if (!enabled || !volume || !cue || document.hidden) return;
    const now = performance.now();
    if (now - (previous.get(event) ?? -Infinity) < (event === 'sketch' ? 110 : 38)) return;
    try {
      engine ??= window.Pipiu?.createPipiu({spatial:false, overlap:true, maxPolyphony:3});
      if (!engine) return;
      previous.set(event, now);
      void Promise.resolve(engine.play(cue[0], {volume:cue[1] * volume / 100})).catch(() => {});
    } catch { /* Audio is optional on devices without Web Audio support. */ }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) engine?.stopAll();
  });

  return {
    play,
    get enabled() { return enabled; },
    get volume() { return volume; },
    setEnabled(value) {
      enabled = Boolean(value);
      write('soundEnabled', enabled);
      if (enabled) play('enabled');
      else engine?.stopAll();
    },
    setVolume(value) {
      const requested = Number(value);
      if (!Number.isFinite(requested)) return;
      volume = Math.min(100, Math.max(0, requested));
      write('soundVolume', volume);
      if (!volume) engine?.stopAll();
    }
  };
})();

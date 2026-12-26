'use strict';

const studioSound = (() => {
  const cues = {
    navigation: ['swipe', .44, .95],
    pageTurn: ['swipe', .18, 1],
    pageReveal: ['check', .23, 1.1],
    select: ['select', .56, 1],
    sketch: ['tap', .27, .9],
    undo: ['swipe', .62, .8],
    redo: ['pop', .50, 1],
    open: ['open', .55, 1],
    complete: ['check', .65, 1],
    save: ['success', .66, 1],
    preview: ['bubble', .82, 1],
    enabled: ['toggleOn', .58, 1]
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
      engine ??= window.BeuiSounds;
      if (!engine || !engine[cue[0]]) return;
      previous.set(event, now);
      engine[cue[0]].play({volume:cue[1] * volume / 100,pitch:cue[2]});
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

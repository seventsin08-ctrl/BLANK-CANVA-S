// Selected sounds and synthesis code adapted from https://beui.dev/sounds
'use strict';

(() => {
  const MATERIALS = {
    wood: {partials:[[1,1],[2.76,.3],[5.4,.08]],damping:1.3},
    plastic: {partials:[[1,1],[2.43,.4],[4.86,.14]],damping:.9},
    glass: {partials:[[1,1],[2.32,.42],[4.25,.2],[6.63,.08]],damping:.55},
    metal: {partials:[[1,1],[2.76,.5],[5.4,.26],[8.93,.1]],damping:.4},
    mallet: {partials:[[1,1],[3.99,.2],[9.14,.05]],damping:.8},
    bell: {partials:[[1,1],[2,.34],[2.76,.2],[5.4,.07]],damping:.5}
  };
  const MASTER_GAIN = .16;
  const SILENT = .0001;
  const SETTLE = .015;
  const ROOM_LENGTH = .3;
  const ROOM_GAIN = 6;
  const noiseBuffers = new WeakMap();
  const roomBuffers = new WeakMap();
  const rooms = new WeakMap();
  const activeSources = new Set();
  let context;
  let master;

  function getAudioContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume().catch(() => undefined);
    return context;
  }

  function audioOutput(ctx) {
    if (!master || master.context !== ctx) {
      master = ctx.createGain();
      master.gain.value = 1;
      master.connect(ctx.destination);
    }
    master.gain.setValueAtTime(1, ctx.currentTime);
    return master;
  }

  function noiseBuffer(ctx) {
    let buffer = noiseBuffers.get(ctx);
    if (!buffer) {
      buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noiseBuffers.set(ctx, buffer);
    }
    return buffer;
  }

  function roomBuffer(ctx) {
    let buffer = roomBuffers.get(ctx);
    if (!buffer) {
      const rate = ctx.sampleRate;
      const length = Math.ceil(ROOM_LENGTH * rate);
      buffer = ctx.createBuffer(2, length, rate);
      for (let channel = 0; channel < 2; channel++) {
        const data = buffer.getChannelData(channel);
        let smooth = 0;
        for (let i = Math.floor(.004 * rate); i < length; i++) {
          const t = i / rate;
          const brightness = .7 * Math.exp(-t / .08) + .08;
          smooth += brightness * (Math.random() * 2 - 1 - smooth);
          data[i] = smooth * Math.exp(-t / .043);
        }
        for (let r = 0; r < 8; r++) {
          const at = Math.floor((.005 + Math.random() * .022) * rate);
          data[at] += (Math.random() < .5 ? -1 : 1) * (.5 - r * .05);
        }
      }
      roomBuffers.set(ctx, buffer);
    }
    return buffer;
  }

  function roomFor(ctx, destination) {
    let room = rooms.get(destination);
    if (!room) {
      room = ctx.createConvolver();
      room.buffer = roomBuffer(ctx);
      room.connect(destination);
      rooms.set(destination, room);
    }
    return room;
  }

  function envelope(param, start, attack, decay, peak) {
    param.setValueAtTime(0, start);
    param.linearRampToValueAtTime(Math.max(peak, SILENT), start + attack);
    param.exponentialRampToValueAtTime(SILENT, start + attack + decay);
  }

  function track(source) {
    activeSources.add(source);
    source.addEventListener('ended', () => activeSources.delete(source), {once:true});
  }

  function voiceFor(target, output) {
    const {context:ctx, when, pitch} = target;
    const ceiling = Math.min(12000, ctx.sampleRate * .45);

    const tone = ({type='sine',freq,to,glide,bend,at=0,attack=.002,decay,gain}) => {
      const start = when + at;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      const base = freq * pitch;
      osc.frequency.setValueAtTime(base * (bend ?? 1), start);
      if (bend !== undefined) osc.frequency.exponentialRampToValueAtTime(base, start + SETTLE);
      if (to !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(to * pitch, start + Math.max(glide ?? attack + decay, SETTLE));
      }
      envelope(amp.gain, start, attack, decay, gain);
      osc.connect(amp).connect(output);
      osc.start(start);
      track(osc);
      osc.stop(start + attack + decay + .02);
    };

    const noise = ({filter='bandpass',freq,to,q=1,at=0,attack=.002,decay,gain}) => {
      const start = when + at;
      const source = ctx.createBufferSource();
      const shape = ctx.createBiquadFilter();
      const amp = ctx.createGain();
      source.buffer = noiseBuffer(ctx);
      shape.type = filter;
      shape.Q.value = q;
      shape.frequency.setValueAtTime(freq * pitch, start);
      if (to !== undefined) shape.frequency.exponentialRampToValueAtTime(to * pitch, start + attack + decay);
      envelope(amp.gain, start, attack, decay, gain);
      source.connect(shape).connect(amp).connect(output);
      source.start(start, Math.random() * .5);
      track(source);
      source.stop(start + attack + decay + .02);
    };

    return {
      tone,
      noise,
      click({freq,q=2,at=0,decay=.005,gain}) {
        noise({freq:freq * (.94 + Math.random() * .12),q,at,attack:.0005,decay,gain});
      },
      strike({freq,material='plastic',bend=1.01,at=0,decay,gain}) {
        const {partials,damping} = typeof material === 'string' ? MATERIALS[material] : material;
        for (const [ratio,level] of partials) {
          if (freq * ratio * pitch * bend > ceiling) continue;
          tone({
            freq:freq * ratio * (1 + (Math.random() * 2 - 1) * .003),
            bend,at,attack:.001,decay:decay / ratio ** damping,gain:gain * level
          });
        }
      }
    };
  }

  function defineSound({duration,vary=0,room=.12,build}) {
    return {
      play({volume=1,pitch=1}={}) {
        const ctx = getAudioContext();
        if (!ctx || volume <= 0) return;
        const destination = audioOutput(ctx);
        const output = ctx.createGain();
        output.gain.value = MASTER_GAIN * volume;
        output.connect(destination);
        if (room > 0) {
          const send = ctx.createGain();
          send.gain.value = room * ROOM_GAIN;
          output.connect(send).connect(roomFor(ctx, destination));
        }
        const spread = vary ? 1 + (Math.random() * 2 - 1) * vary : 1;
        build(voiceFor({context:ctx,destination,when:ctx.currentTime + .005,volume,pitch:pitch * spread}, output));
      },
      duration
    };
  }

  const sounds = {
    bubble: defineSound({duration:.07,vary:.04,room:.1,build(v) {
      v.click({freq:1600,q:1.2,decay:.003,gain:.25});
      v.tone({freq:420,to:1650,glide:.045,decay:.055,gain:.65});
    }}),
    check: defineSound({duration:.12,vary:.03,room:.1,build(v) {
      v.click({freq:3200,q:1.6,decay:.004,gain:.45});
      v.strike({freq:520,material:'wood',decay:.04,gain:.5});
      v.click({freq:4800,q:1.8,at:.04,decay:.003,gain:.4});
      v.strike({freq:980,material:'mallet',at:.04,decay:.06,gain:.55});
    }}),
    open: defineSound({duration:.2,room:.2,build(v) {
      v.noise({freq:600,to:2600,q:1.2,attack:.035,decay:.11,gain:.75});
      v.noise({freq:4500,to:6000,q:1,attack:.03,decay:.07,gain:.05});
      v.strike({freq:1320,material:'glass',at:.05,decay:.07,gain:.12});
    }}),
    pop: defineSound({duration:.06,vary:.04,room:.08,build(v) {
      v.click({freq:1800,q:1,decay:.003,gain:.3});
      v.tone({freq:220,to:750,glide:.035,decay:.04,gain:.65});
    }}),
    select: defineSound({duration:.05,room:.08,build(v) {
      v.click({freq:4500,q:2.5,decay:.003,gain:.45});
      v.strike({freq:1700,material:'metal',decay:.028,gain:.3});
      v.strike({freq:520,material:'wood',bend:1.15,decay:.012,gain:.25});
    }}),
    success: defineSound({duration:.5,room:.25,build(v) {
      v.click({freq:2500,q:1,decay:.004,gain:.18});
      v.strike({freq:1047,material:'mallet',decay:.28,gain:.5});
      v.click({freq:2500,q:1,at:.085,decay:.004,gain:.18});
      v.strike({freq:1568,material:'mallet',at:.085,decay:.38,gain:.5});
    }}),
    swipe: defineSound({duration:.12,vary:.04,room:.1,build(v) {
      v.noise({filter:'bandpass',freq:1600,to:600,q:.8,decay:.1,gain:.45});
      v.tone({freq:380,to:160,attack:.005,decay:.08,gain:.25});
    }}),
    tap: defineSound({duration:.08,vary:.04,room:.1,build(v) {
      v.click({freq:3600,q:1.6,decay:.004,gain:.55});
      v.strike({freq:2150,material:'glass',decay:.04,gain:.32});
      v.strike({freq:210,material:'wood',bend:1.25,decay:.03,gain:.45});
    }}),
    toggleOn: defineSound({duration:.1,room:.1,build(v) {
      v.click({freq:2000,q:1.5,decay:.004,gain:.22});
      v.click({freq:3800,q:2,at:.024,decay:.005,gain:.5});
      v.strike({freq:980,material:'plastic',bend:1.05,at:.024,decay:.045,gain:.5});
      v.strike({freq:190,material:'wood',bend:1.3,at:.024,decay:.03,gain:.35});
    }})
  };

  function stopAll() {
    if (master && context) master.gain.setValueAtTime(0, context.currentTime);
    for (const source of activeSources) {
      try { source.stop(); } catch { /* A source may have ended before its event was delivered. */ }
    }
    activeSources.clear();
  }

  window.BeuiSounds = Object.freeze({...sounds,stopAll});
})();

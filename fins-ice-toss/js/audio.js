/* Fin's Ice Toss — lightweight procedural WebAudio sound effects.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 *
 * Every sound is synthesized here (no audio files). To swap in recorded sounds on a
 * later pass, register them with IceAudio.loadSample(name, url); a loaded sample
 * replaces the procedural version of that sound.
 */
(function () {
  "use strict";
  let ctx = null;
  let master = null;
  let muted = false;
  let slideNodes = null;
  const samples = {};

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    master.connect(ctx.destination);
    return ctx;
  }

  function noiseBuffer(seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  function tone(freq, t0, dur, type, vol, slideTo) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function noiseBurst(t0, dur, filterType, f0, f1, vol, q) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(dur + 0.05);
    const flt = ctx.createBiquadFilter();
    flt.type = filterType; flt.Q.value = q || 1;
    flt.frequency.setValueAtTime(f0, t0);
    if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  }

  function playSample(name) {
    const buf = samples[name];
    if (!buf) return false;
    const s = ctx.createBufferSource();
    s.buffer = buf; s.connect(master); s.start();
    return true;
  }

  const SFX = {
    // Reel-up / catch chime: Mike pulls Fin out of the hole.
    reel() {
      const t = ctx.currentTime;
      for (let i = 0; i < 5; i++) tone(900 + i * 40, t + i * 0.045, 0.03, "square", 0.05);
      tone(660, t + 0.26, 0.18, "triangle", 0.18);
      tone(990, t + 0.38, 0.28, "triangle", 0.16);
    },
    whoosh() {
      const t = ctx.currentTime;
      noiseBurst(t, 0.45, "bandpass", 400, 2400, 0.35, 1.2);
    },
    land() {
      const t = ctx.currentTime;
      noiseBurst(t, 0.16, "lowpass", 1800, 300, 0.45, 0.8);
      tone(140, t, 0.12, "sine", 0.25, 70);
    },
    swish() {
      const t = ctx.currentTime;
      noiseBurst(t, 0.22, "bandpass", 3000, 900, 0.35, 0.9); // wicker rattle
      noiseBurst(t + 0.08, 0.3, "lowpass", 1200, 200, 0.4, 0.7); // splash
      tone(520, t + 0.05, 0.25, "sine", 0.18, 180);
    },
    doink() {
      const t = ctx.currentTime;
      tone(420, t, 0.28, "sine", 0.4, 150);
      tone(840, t, 0.12, "triangle", 0.15, 300);
      noiseBurst(t, 0.06, "highpass", 2500, 0, 0.2, 1);
    },
    bump() {
      const t = ctx.currentTime;
      tone(220, t, 0.16, "sine", 0.3, 110);
      noiseBurst(t, 0.08, "bandpass", 900, 0, 0.2, 1.5);
    },
    jingle() {
      const t = ctx.currentTime;
      [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.1, 0.28, "triangle", 0.2));
      tone(1319, t + 0.42, 0.5, "sine", 0.14);
    },
    sad() {
      const t = ctx.currentTime;
      tone(392, t, 0.2, "triangle", 0.14);
      tone(330, t + 0.18, 0.32, "triangle", 0.14);
    },
    tick() {
      tone(1200, ctx.currentTime, 0.03, "square", 0.03);
    },
    // Heavy fish landing: deep thud + snow puff.
    thud() {
      const t = ctx.currentTime;
      tone(95, t, 0.28, "sine", 0.55, 38);
      tone(60, t, 0.4, "triangle", 0.3, 30);
      noiseBurst(t, 0.3, "lowpass", 900, 120, 0.5, 0.6);
    },
    // Obstacle BONK (shanty wall / pine branch).
    bonk() {
      const t = ctx.currentTime;
      tone(300, t, 0.18, "square", 0.18, 120);
      tone(180, t + 0.02, 0.22, "sine", 0.35, 70);
      noiseBurst(t, 0.12, "bandpass", 1400, 500, 0.3, 1.2);
    },
    // Wolf: two short barks.
    bark() {
      const t = ctx.currentTime;
      [0, 0.2].forEach((d) => {
        tone(520, t + d, 0.12, "sawtooth", 0.16, 240);
        noiseBurst(t + d, 0.1, "bandpass", 1200, 600, 0.18, 2);
      });
    },
    growl() {
      const t = ctx.currentTime;
      tone(110, t, 0.6, "sawtooth", 0.12, 80);
      tone(116, t, 0.6, "sawtooth", 0.1, 84);
    },
    // Bear rumble.
    rumble() {
      const t = ctx.currentTime;
      tone(70, t, 0.8, "sawtooth", 0.22, 48);
      noiseBurst(t, 0.7, "lowpass", 300, 120, 0.25, 0.8);
    },
    // Comedic steal: slide whistle down + scurrying feet.
    steal() {
      const t = ctx.currentTime;
      tone(1500, t, 0.7, "sine", 0.2, 380);
      for (let i = 0; i < 9; i++) noiseBurst(t + 0.25 + i * 0.07, 0.04, "highpass", 2000, 0, 0.12, 1);
    },
    roundClear() {
      const t = ctx.currentTime;
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.09, 0.32, "triangle", 0.2));
      [659, 784, 988].forEach((f) => tone(f, t + 0.5, 0.7, "sine", 0.08));
    },
    roundEnd() {
      const t = ctx.currentTime;
      [659, 784, 988, 784, 1047].forEach((f, i) => tone(f, t + i * 0.13, 0.3, "triangle", 0.18));
    }
  };

  function play(name) {
    if (muted) return;
    if (!ensure()) return;
    try {
      if (playSample(name)) return;
      if (SFX[name]) SFX[name]();
    } catch (e) { /* audio not available */ }
  }

  // Continuous ice-skid loop while Fin slides.
  function slideStart() {
    if (muted || !ensure() || slideNodes) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(2); src.loop = true;
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass"; flt.frequency.value = 2600; flt.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.05);
      src.connect(flt); flt.connect(g); g.connect(master);
      src.start();
      slideNodes = { src, g, flt };
    } catch (e) { slideNodes = null; }
  }
  function slideLevel(level) {
    if (!slideNodes) return;
    const v = Math.max(0.0001, Math.min(1, level) * 0.24);
    slideNodes.g.gain.setTargetAtTime(v, ctx.currentTime, 0.05);
  }
  function slideStop() {
    if (!slideNodes) return;
    const n = slideNodes; slideNodes = null;
    try {
      n.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
      setTimeout(() => { try { n.src.stop(); } catch (e) {} }, 300);
    } catch (e) {}
  }

  function setMuted(m) {
    muted = !!m;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02);
    if (muted) slideStop();
  }

  async function loadSample(name, url) {
    if (!ensure()) return false;
    try {
      const res = await fetch(url);
      const arr = await res.arrayBuffer();
      samples[name] = await ctx.decodeAudioData(arr);
      return true;
    } catch (e) { return false; }
  }

  window.IceAudio = { unlock: ensure, play, slideStart, slideLevel, slideStop, setMuted, loadSample, isMuted: () => muted };
})();

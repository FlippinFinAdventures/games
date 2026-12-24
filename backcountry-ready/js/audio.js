/* Backcountry Ready — Procedural Web Audio SFX
 * Zero external audio files; crisp Web Audio synthesis with mute toggle.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(function () {});
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol || 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol, highpass) {
    const c = ensureCtx();
    if (!c) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = highpass ? "highpass" : "bandpass";
    filter.frequency.value = highpass || 900;
    const gain = c.createGain();
    gain.gain.value = vol || 0.08;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  window.BCR_AUDIO = {
    setMuted: function (m) {
      muted = !!m;
    },
    isMuted: function () {
      return muted;
    },
    click: function () {
      tone(520, 0.05, "triangle", 0.05, 420);
    },
    spark: function () {
      noise(0.09, 0.14, 2400);
      tone(1600, 0.06, "sawtooth", 0.04, 650);
    },
    fireCatch: function () {
      noise(0.32, 0.12, 420);
      tone(220, 0.28, "triangle", 0.07, 440);
    },
    splash: function () {
      noise(0.22, 0.09, 1100);
      tone(340, 0.14, "sine", 0.06, 520);
    },
    chop: function () {
      noise(0.11, 0.11, 320);
      tone(150, 0.09, "square", 0.05, 80);
    },
    compassClick: function () {
      tone(780, 0.035, "sine", 0.05, 620);
    },
    whistle: function () {
      tone(2650, 0.18, "sine", 0.07, 2720);
      setTimeout(function () { tone(2650, 0.18, "sine", 0.07, 2720); }, 230);
    },
    alert: function () {
      tone(440, 0.16, "triangle", 0.08, 330);
      setTimeout(function () { tone(330, 0.22, "triangle", 0.08, 260); }, 180);
    },
    heal: function () {
      tone(523, 0.14, "sine", 0.07);
      setTimeout(function () { tone(659, 0.18, "sine", 0.07); }, 110);
    },
    victory: function () {
      [523, 659, 784, 1046].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.22, "triangle", 0.08); }, i * 110);
      });
    },
    fail: function () {
      [330, 294, 247].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.25, "sawtooth", 0.05); }, i * 150);
      });
    }
  };
})();

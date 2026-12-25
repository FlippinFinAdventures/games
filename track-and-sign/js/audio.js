/* Track & Sign — Audio
 * Real wildlife recordings (Public Domain NPS / CC0) for animal calls, the camera
 * shutter, and the Rocky Mountain stream ambience, plus light synthesized UI feedback.
 * Recorded clips play through HTMLAudio; if a clip cannot load or play, the older
 * synthesized cue is used as a fallback. Everything respects the mute setting.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  var ctx = null;
  var muted = false;
  var amb = null; // synthesized fallback ambience { nodes, timer }

  var CALLS = {
    "elk": "assets/audio/call-elk.mp3",
    "black-bear": "assets/audio/call-black-bear.mp3",
    "mountain-lion": "assets/audio/call-mountain-lion.mp3",
    "moose": "assets/audio/call-moose.mp3",
    "mule-deer": "assets/audio/call-mule-deer.mp3",
    "coyote": "assets/audio/call-coyote.mp3",
    "red-fox": "assets/audio/call-red-fox.mp3",
    "snowshoe-hare": "assets/audio/call-snowshoe-hare.mp3"
  };
  var SHUTTER = "assets/audio/shutter.mp3";
  var AMBIENT = "assets/audio/ambient-rockies.mp3";

  var cache = {};
  var currentCall = null;
  var ambEl = null;
  var ambWanted = false;
  var ambFade = null;

  function clip(url) {
    if (!cache[url]) {
      try {
        var a = new Audio();
        a.preload = "auto";
        a.src = url;
        cache[url] = a;
      } catch (_) { return null; }
    }
    return cache[url];
  }

  function ensureCtx() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(function () {});
      return ctx;
    } catch (_) { return null; }
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    var now = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol || 0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain); gain.connect(c.destination);
    osc.start(now); osc.stop(now + dur + 0.03);
  }

  function noiseBuffer(c, seconds) {
    var len = Math.floor(c.sampleRate * seconds);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var ch = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      ch[i] = last * 3.2;
    }
    return buf;
  }

  function chirp(c, dest) {
    var base = 2600 + Math.random() * 1400;
    var notes = 2 + Math.floor(Math.random() * 3);
    for (var i = 0; i < notes; i++) {
      var t = c.currentTime + i * 0.13;
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * (1.15 + Math.random() * 0.2), t + 0.05);
      o.frequency.exponentialRampToValueAtTime(base * 0.9, t + 0.1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.025, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + 0.13);
    }
  }

  function synthCall(kind) {
    if (kind === "elk") { tone(900, 0.9, "sine", 0.035, 1900); }
    else if (kind === "coyote") { tone(700, 0.5, "sawtooth", 0.02, 1100); tone(1000, 0.4, "sawtooth", 0.018, 650, 0.45); }
    else { var c = ensureCtx(); if (c && !muted) chirp(c, c.destination); }
  }

  function stopCall() {
    if (currentCall) {
      try { currentCall.pause(); currentCall.currentTime = 0; } catch (_) {}
      currentCall = null;
    }
  }

  /* Play a recorded clip; on failure run fallback. Returns true if playback was attempted. */
  function playClip(url, volume, fallback, delayMs) {
    if (muted) return false;
    var a = clip(url);
    if (!a) { if (fallback) fallback(); return false; }
    var run = function () {
      if (muted) return;
      try {
        a.pause();
        a.currentTime = 0;
      } catch (_) {}
      a.volume = volume == null ? 1 : volume;
      var p;
      try { p = a.play(); } catch (e) { if (fallback) fallback(); return; }
      if (p && p.catch) p.catch(function () { if (fallback) fallback(); });
    };
    if (delayMs) setTimeout(run, delayMs); else run();
    return a;
  }

  function playCall(speciesId, delayMs) {
    var url = CALLS[speciesId];
    if (muted) return;
    stopCall();
    if (!url) { synthCall(speciesId); return; }
    var a = playClip(url, 1, function () { synthCall(speciesId); }, delayMs);
    if (a) currentCall = a;
  }

  /* ---------------- ambience ---------------- */
  function startSynthAmbience() {
    var c = ensureCtx();
    if (!c || amb) return;
    var src = c.createBufferSource();
    src.buffer = noiseBuffer(c, 4);
    src.loop = true;
    var lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 520;
    var g = c.createGain(); g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 1.5);
    var lfo = c.createOscillator(); lfo.frequency.value = 0.08;
    var lfoGain = c.createGain(); lfoGain.gain.value = 0.035;
    lfo.connect(lfoGain); lfoGain.connect(g.gain);
    src.connect(lp); lp.connect(g); g.connect(c.destination);
    src.start(); lfo.start();
    var timer = setInterval(function () {
      if (!muted && Math.random() < 0.7) chirp(c, c.destination);
    }, 4200);
    amb = { nodes: [src, lfo], gain: g, timer: timer };
  }

  function stopSynthAmbience() {
    if (!amb) return;
    clearInterval(amb.timer);
    amb.nodes.forEach(function (n) { try { n.stop(); } catch (_) {} });
    amb = null;
  }

  var AMB_VOL = 0.45;
  function fadeAmb(to, done) {
    if (!ambEl) return;
    clearInterval(ambFade);
    var from = ambEl.volume;
    var steps = 12, i = 0;
    ambFade = setInterval(function () {
      i++;
      var v = from + (to - from) * (i / steps);
      try { ambEl.volume = Math.max(0, Math.min(1, v)); } catch (_) {}
      if (i >= steps) { clearInterval(ambFade); ambFade = null; if (done) done(); }
    }, 50);
  }

  function startAmbience() {
    if (muted) return;
    if (!ambEl) {
      try {
        ambEl = new Audio();
        ambEl.src = AMBIENT;
        ambEl.loop = true;
        ambEl.preload = "auto";
      } catch (_) { ambEl = null; }
    }
    if (!ambEl) { startSynthAmbience(); return; }
    try { ambEl.volume = 0; } catch (_) {}
    var p;
    try { p = ambEl.play(); } catch (e) { startSynthAmbience(); return; }
    if (p && p.then) {
      p.then(function () { if (ambWanted && !muted) fadeAmb(AMB_VOL); else { try { ambEl.pause(); } catch (_) {} } })
       .catch(function () { /* autoplay blocked: will retry on next user gesture via setAmbience */ });
    } else {
      fadeAmb(AMB_VOL);
    }
  }

  function stopAmbience() {
    stopSynthAmbience();
    if (ambEl && !ambEl.paused) {
      fadeAmb(0, function () { try { ambEl.pause(); } catch (_) {} });
    }
  }

  // Preload clips quietly
  function preload() {
    Object.keys(CALLS).forEach(function (k) { clip(CALLS[k]); });
    clip(SHUTTER);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", preload); else preload();

  window.TS_AUDIO = {
    setMuted: function (m) {
      muted = !!m;
      if (muted) { stopAmbience(); stopCall(); }
      else if (ambWanted) startAmbience();
    },
    isMuted: function () { return muted; },
    unlock: function () {
      ensureCtx();
      if (ambWanted && !muted && ambEl && ambEl.paused) startAmbience();
    },
    click: function () { tone(520, 0.06, "triangle", 0.05); },
    inspect: function () { tone(380, 0.12, "sine", 0.06, 620); },
    correct: function () { tone(660, 0.12, "sine", 0.07); tone(880, 0.18, "sine", 0.07, null, 0.1); },
    wrong: function () { tone(300, 0.22, "triangle", 0.06, 200); },
    levelUp: function () { tone(523, 0.1, "sine", 0.06); tone(659, 0.1, "sine", 0.06, null, 0.09); tone(784, 0.1, "sine", 0.06, null, 0.18); tone(1046, 0.25, "sine", 0.06, null, 0.27); },
    bump: function () { tone(740, 0.09, "sine", 0.05, 990); },
    complete: function () { tone(587, 0.14, "triangle", 0.06); tone(740, 0.14, "triangle", 0.06, null, 0.12); tone(880, 0.3, "triangle", 0.06, null, 0.24); },
    call: function (kind) {
      if (kind === "bird") { var c = ensureCtx(); if (c && !muted) chirp(c, c.destination); return; }
      playCall(kind);
    },
    playCall: playCall,
    stopCall: stopCall,
    hasCall: function (id) { return !!CALLS[id]; },
    brush: function () {
      var c = ensureCtx();
      if (!c || muted) return;
      var now = c.currentTime;
      var src = c.createBufferSource();
      src.buffer = noiseBuffer(c, 0.25);
      var bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(900, now); bp.frequency.exponentialRampToValueAtTime(2200, now + 0.2); bp.Q.value = 0.8;
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.05, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      src.connect(bp); bp.connect(g); g.connect(c.destination);
      src.start(now); src.stop(now + 0.26);
    },
    shutter: function () {
      playClip(SHUTTER, 0.9, function () {
        tone(1800, 0.04, "square", 0.05);
        tone(900, 0.06, "square", 0.04, null, 0.06);
      });
    },
    alert: function (predatorId) {
      tone(880, 0.16, "sawtooth", 0.035);
      tone(660, 0.16, "sawtooth", 0.035, null, 0.2);
      tone(880, 0.16, "sawtooth", 0.035, null, 0.4);
      if (predatorId && CALLS[predatorId]) playCall(predatorId, 650);
    },
    streak: function (n) { tone(500 + Math.min(n, 8) * 60, 0.1, "triangle", 0.05); },
    setAmbience: function (on) {
      ambWanted = !!on;
      if (on && !muted) startAmbience(); else stopAmbience();
    },
    ambienceOn: function () { return ambWanted && !muted && ((ambEl && !ambEl.paused) || !!amb); }
  };
})();

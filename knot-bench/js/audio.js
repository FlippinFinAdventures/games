/* Knot Bench — Synthesized Web Audio cues + public-domain ambience
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  var ctx = null, amb = null;
  function prefs() { return window.KB_STORE.d.prefs; }
  function ac() { if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch (_) { return null; } } if (ctx.state === "suspended") ctx.resume(); return ctx; }
  function tone(f, d, type, v, to, delay) {
    if (prefs().muted) return; var c = ac(); if (!c) return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(d, v, f) {
    if (prefs().muted) return; var c = ac(); if (!c) return;
    var n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n);
    var s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; fl.type = "bandpass"; fl.frequency.value = f || 900; g.gain.value = v || 0.08;
    s.connect(fl); fl.connect(g); g.connect(c.destination); s.start();
  }
  function syncAmb() {
    var on = prefs().ambience && !prefs().muted;
    if (on && !amb) { amb = new Audio("assets/audio/ambient-stream.mp3"); amb.loop = true; amb.volume = 0.25; }
    if (amb) { if (on) { var p = amb.play(); if (p && p.catch) p.catch(function () {}); } else amb.pause(); }
  }
  window.KB_AUDIO = {
    click: function () { tone(520, 0.05, "triangle", 0.05, 420); },
    rope: function () { noise(0.18, 0.12, 1200); },
    good: function () { tone(523, 0.12, "triangle"); tone(784, 0.18, "triangle", 0.07, 0, 0.1); },
    bad: function () { tone(220, 0.22, "triangle", 0.07, 160); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.2, "triangle", 0.07, 0, i * 0.1); }); },
    syncAmb: syncAmb
  };
})();
/* Knot Bench — LocalStorage persistence (knot_bench_v1)
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  var KEY = "knot_bench_v1";
  // Skill: Learned +2, Ordered +2, Named +1 per knot; field question +2 (first correct); Rope Lingo pass +5.
  var W = { learned: 2, ordered: 2, named: 1, q: 2, lingo: 5 };
  function def() { return { version: 1, knots: {}, quizCredited: {}, quiz: { answered: 0, correct: 0 }, lingo: { passed: false, best: 0 }, prefs: { muted: false, ambience: false, mirror: false, speed: 1, filter: "All" } }; }
  function load() {
    var d = def();
    try {
      var p = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!p) return d;
      d.knots = p.knots || {}; d.quizCredited = p.quizCredited || {};
      Object.assign(d.quiz, p.quiz || {}); Object.assign(d.lingo, p.lingo || {}); Object.assign(d.prefs, p.prefs || {});
    } catch (_) {}
    return d;
  }
  var data = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {} }
  function pct() {
    var t = 0;
    window.KB_KNOTS.forEach(function (k) { var m = data.knots[k.id] || {}; ["learned", "ordered", "named"].forEach(function (x) { if (m[x]) t += W[x]; }); });
    window.KB_QUIZ.forEach(function (q) { if (data.quizCredited[q.id]) t += W.q; });
    if (data.lingo.passed) t += W.lingo;
    return Math.min(100, t);
  }
  window.KB_STORE = {
    KEY: KEY, W: W,
    get d() { return data; },
    save: save, pct: pct,
    tier: function (p) { return p >= 75 ? "High" : p >= 40 ? "Med" : "Low"; },
    has: function (id, k) { return !!(data.knots[id] && data.knots[id][k]); },
    mark: function (id, k) { if (this.has(id, k)) return 0; var b = pct(); (data.knots[id] = data.knots[id] || {})[k] = true; save(); return pct() - b; },
    answer: function (id, ok) { var b = pct(); data.quiz.answered++; if (ok) { data.quiz.correct++; data.quizCredited[id] = true; } save(); return pct() - b; },
    reset: function () { var p = data.prefs; data = def(); data.prefs = p; save(); }
  };
})();
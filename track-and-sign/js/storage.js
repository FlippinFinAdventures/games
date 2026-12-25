/* Track & Sign — LocalStorage Persistence (ts_save_v1)
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  var KEY = "ts_save_v1";

  function defaultData() {
    return {
      version: 1,
      mastered: {},        // "speciesId:kind" -> true (kind: track | scat | sign | plant)
      challenges: {},      // challengeId -> { score, correct, total, date }
      quizCredited: {},    // questionId -> true (first correct answer awards +3%)
      quiz: { answered: 0, correct: 0 },
      runs: [],            // last 20 runs
      prefs: { muted: false, ambience: false, mikeTips: true, timedFree: false, ruler: false, rulerUnit: "in" },
      sightings: {},       // speciesId -> { date, count, daylight }
      hunts: {},           // huntId -> { completed, date }
      alertCredited: {},   // predator alert id -> true (first clean call awards bonus skill)
      bestStreak: 0,
      bestScore: 0
    };
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return defaultData();
      var parsed = JSON.parse(raw) || {};
      var d = defaultData();
      d.mastered = parsed.mastered || {};
      d.challenges = parsed.challenges || {};
      d.quizCredited = parsed.quizCredited || {};
      d.quiz = Object.assign(d.quiz, parsed.quiz || {});
      d.runs = Array.isArray(parsed.runs) ? parsed.runs : [];
      d.prefs = Object.assign(d.prefs, parsed.prefs || {});
      d.sightings = parsed.sightings || {};
      d.hunts = parsed.hunts || {};
      d.alertCredited = parsed.alertCredited || {};
      d.bestStreak = parsed.bestStreak || 0;
      d.bestScore = parsed.bestScore || 0;
      return d;
    } catch (_) {
      return defaultData();
    }
  }

  function save(d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {}
  }

  /* Skill model:
   *  - each mastered sign (species x track/scat/sign, plus each trail plant): +2%
   *  - each completed challenge: +4%
   *  - each field question answered correctly (first time): +3%
   *  - each new Wildlife Camera Sighting: +3%
   *  - each Predator Alert handled correctly in time (first time per alert): +2%
   */
  var WEIGHTS = { sign: 2, challenge: 4, question: 3, sighting: 3, alert: 2 };

  function skillPercent(d) {
    d = d || load();
    var m = Object.keys(d.mastered).length;
    var c = Object.keys(d.challenges).length;
    var q = Object.keys(d.quizCredited).length;
    var sg = Object.keys(d.sightings).length;
    var al = Object.keys(d.alertCredited).length;
    return Math.max(0, Math.min(100, m * WEIGHTS.sign + c * WEIGHTS.challenge + q * WEIGHTS.question + sg * WEIGHTS.sighting + al * WEIGHTS.alert));
  }

  function tier(pct) {
    if (pct >= 75) return "High";
    if (pct >= 40) return "Med";
    return "Low";
  }

  window.TS_STORAGE = {
    KEY: KEY,
    WEIGHTS: WEIGHTS,
    load: load,
    save: save,
    skillPercent: skillPercent,
    tier: tier,
    savePrefs: function (partial) {
      var d = load();
      d.prefs = Object.assign(d.prefs, partial || {});
      save(d);
      return d.prefs;
    },
    masterSign: function (key) {
      var d = load();
      var isNew = !d.mastered[key];
      if (isNew) { d.mastered[key] = true; save(d); }
      return { isNew: isNew, data: d };
    },
    completeChallenge: function (id, result) {
      var d = load();
      var isNew = !d.challenges[id];
      var prev = d.challenges[id];
      if (!prev || (result.score || 0) >= (prev.score || 0)) {
        d.challenges[id] = { score: result.score || 0, correct: result.correct || 0, total: result.total || 0, date: result.date || "" };
      }
      save(d);
      return { isNew: isNew, data: d };
    },
    recordQuiz: function (questionId, correct) {
      var d = load();
      d.quiz.answered += 1;
      var credited = false;
      if (correct) {
        d.quiz.correct += 1;
        if (!d.quizCredited[questionId]) { d.quizCredited[questionId] = true; credited = true; }
      }
      save(d);
      return { credited: credited, data: d };
    },
    recordRun: function (run) {
      var d = load();
      d.runs.unshift(run);
      d.runs = d.runs.slice(0, 20);
      save(d);
      return d;
    },
    addSighting: function (speciesId, info) {
      var d = load();
      var isNew = !d.sightings[speciesId];
      if (isNew) d.sightings[speciesId] = { date: (info && info.date) || "", count: 1, daylight: info && info.daylight };
      else { d.sightings[speciesId].count = (d.sightings[speciesId].count || 1) + 1; }
      save(d);
      return { isNew: isNew, data: d };
    },
    completeHunt: function (id, date) {
      var d = load();
      var isNew = !d.hunts[id];
      d.hunts[id] = { completed: true, date: date || "" };
      save(d);
      return { isNew: isNew, data: d };
    },
    creditAlert: function (id) {
      var d = load();
      var credited = !d.alertCredited[id];
      if (credited) { d.alertCredited[id] = true; save(d); }
      return { credited: credited, data: d };
    },
    recordStreak: function (streak, score) {
      var d = load();
      if (streak > d.bestStreak) d.bestStreak = streak;
      if (score > d.bestScore) d.bestScore = score;
      save(d);
      return d;
    },
    resetAll: function () {
      var d = defaultData();
      var old = load();
      d.prefs = old.prefs;
      save(d);
      return d;
    }
  };
})();

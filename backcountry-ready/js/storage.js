/* Backcountry Ready — LocalStorage Persistence (bcr_save_v1)
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  const KEY = "bcr_save_v1";
  const GRADE_RANK = { S: 4, A: 3, B: 2, C: 1, F: 0 };

  function defaultData() {
    return {
      completed: {},   // challengeId -> { grade, score, hours, date }
      badges: [],      // array of badge ids
      runs: [],        // last 20 runs
      prefs: {
        muted: false,
        mikeTips: true
      }
    };
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return defaultData();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultData(), parsed, {
        prefs: Object.assign(defaultData().prefs, parsed.prefs || {})
      });
    } catch (_) {
      return defaultData();
    }
  }

  function save(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (_) {}
  }

  const BADGE_DEFS = [
    { id: "first-fire", name: "Spark Master", desc: "Ignited your first backcountry campfire." },
    { id: "clean-water", name: "Safe Hydrator", desc: "Purified mountain creek water without illness." },
    { id: "field-medic", name: "Field Medic", desc: "Properly treated a backcountry injury or condition." },
    { id: "stop-rescue", name: "SAR Signal", desc: "Reached 100% Rescue Readiness via signaling." },
    { id: "compass-pro", name: "True Bearing", desc: "Navigated safely back to the trailhead by compass." },
    { id: "minimalist", name: "3-Tool Survivor", desc: "Completed the Minimalist 3-Tool Night challenge." },
    { id: "colorado-grad", name: "Colorado Fall Graduate", desc: "Completed all 6 Colorado Fall challenges." }
  ];

  window.BCR_STORAGE = {
    BADGES: BADGE_DEFS,
    load: load,
    savePrefs: function (partial) {
      const d = load();
      d.prefs = Object.assign(d.prefs, partial);
      save(d);
      return d.prefs;
    },
    recordRun: function (run) {
      const d = load();
      if (run.won && run.challengeId) {
        const prev = d.completed[run.challengeId];
        if (!prev || (GRADE_RANK[run.grade] || 0) >= (GRADE_RANK[prev.grade] || 0)) {
          d.completed[run.challengeId] = {
            grade: run.grade,
            score: run.score,
            hours: run.hours,
            date: run.date
          };
        }
      }
      if (Array.isArray(run.earnedBadges)) {
        run.earnedBadges.forEach(function (b) {
          if (d.badges.indexOf(b) === -1) d.badges.push(b);
        });
      }
      if (Object.keys(d.completed).length >= 6 && d.badges.indexOf("colorado-grad") === -1) {
        d.badges.push("colorado-grad");
      }
      d.runs.unshift({
        mode: run.mode,
        title: run.title,
        won: !!run.won,
        grade: run.grade,
        score: run.score,
        hours: run.hours,
        outcome: run.outcome,
        date: run.date
      });
      d.runs = d.runs.slice(0, 20);
      save(d);
      return d;
    },
    resetAll: function () {
      const d = defaultData();
      save(d);
      return d;
    }
  };
})();

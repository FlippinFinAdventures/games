/* Fin's Ice Toss — persistent stats (localStorage key: fins_ice_toss_v1)
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  const KEY = "fins_ice_toss_v1";
  const DEFAULTS = { highScore: 0, bestStreak: 0, totalSwishes: 0, totalTosses: 0, muted: false, lastMode: "classic", bestRound: 0, bestChallengeScore: 0 };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      const data = JSON.parse(raw);
      return Object.assign({}, DEFAULTS, data && typeof data === "object" ? data : {});
    } catch (e) {
      return Object.assign({}, DEFAULTS);
    }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }
  window.IceTossStorage = { KEY, DEFAULTS, load, save };
})();

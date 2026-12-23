/* Fin's Fly Box — LocalStorage Persistence (Stars, Catch Log, Preferences) */
window.FFB_STORAGE = (function () {
  const KEY = "ffb_save_v1";

  function defaultState() {
    return {
      settings: {
        sound: true,
        hints: true
      },
      challenges: {},
      catchLog: {
        totalCatches: 0,
        bySpecies: {},
        recent: []
      }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        settings: Object.assign(base.settings, parsed.settings || {}),
        challenges: parsed.challenges || {},
        catchLog: {
          totalCatches: (parsed.catchLog && parsed.catchLog.totalCatches) || 0,
          bySpecies: (parsed.catchLog && parsed.catchLog.bySpecies) || {},
          recent: Array.isArray(parsed.catchLog && parsed.catchLog.recent) ? parsed.catchLog.recent : []
        }
      };
    } catch (_) {
      return defaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function recordCatch(state, entry) {
    state.catchLog.totalCatches += 1;
    const sp = state.catchLog.bySpecies[entry.speciesId] || { count: 0, bestLength: 0 };
    sp.count += 1;
    if (entry.length > sp.bestLength) sp.bestLength = entry.length;
    state.catchLog.bySpecies[entry.speciesId] = sp;

    state.catchLog.recent.unshift({
      speciesId: entry.speciesId,
      speciesName: entry.speciesName,
      length: entry.length,
      flyName: entry.flyName,
      waterName: entry.waterName,
      score: entry.score,
      date: new Date().toLocaleDateString()
    });
    if (state.catchLog.recent.length > 15) state.catchLog.recent.length = 15;

    if (entry.challengeId) {
      const prev = state.challenges[entry.challengeId] || { stars: 0, bestScore: 0, bestLength: 0 };
      state.challenges[entry.challengeId] = {
        stars: Math.max(prev.stars, entry.stars || 0),
        bestScore: Math.max(prev.bestScore, entry.score || 0),
        bestLength: Math.max(prev.bestLength, entry.length || 0)
      };
    }
    save(state);
  }

  return { load, save, recordCatch };
})();

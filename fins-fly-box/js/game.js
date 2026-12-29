/* Fin's Fly Box — Main Game Controller, UI State & Catch Mini-Mechanic */
(function () {
  const pack = window.FFB_PACKS.colorado;
  const ART = window.FFB_ART;
  const AUDIO = window.FFB_AUDIO;
  const STORAGE = window.FFB_STORAGE;
  const SCORING = window.FFB_SCORING;
  const StreamRenderer = window.FFB_RENDERER.StreamRenderer;

  let saveData = STORAGE.load();
  AUDIO.setEnabled(saveData.settings.sound);

  const state = {
    view: "title",
    mode: "challenge", // "challenge" | "freefish"
    challengeIndex: 0,
    scenario: null,
    freeFishConfig: {
      species: "rainbow",
      water: "medium_river",
      timeOfDay: "midday",
      hatch: "mayfly"
    },
    flyFilter: "all",
    guideFlyFilter: "all",
    rig: {
      flyId: "parachute_adams",
      hookSize: "14-16",
      leader: "9",
      tippet: "4X",
      approach: "upstream"
    },
    phase: "idle", // "idle" | "casting" | "hookset" | "fighting" | "result"
    lastEval: null,
    hookTimerId: null,
    hookStart: 0,
    hookDuration: 1500,
    fight: null
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  const canvas = $("streamCanvas");
  const renderer = new StreamRenderer(canvas);

  function init() {
    $("navFinAvatar").innerHTML = ART.getFinImage("avatar", 44, "smug");
    $("heroFinAvatar").innerHTML = ART.getFinImage("hero", 230, "smug");
    $("playFinAvatar").innerHTML = ART.getFinImage("avatar", 58, "hint");

    syncToggleButtons();
    bindNavigation();
    bindRigControls();
    bindCanvasAndKeyboard();
    bindModalButtons();
    renderTitleStats();
    renderChallenges();
    renderFreeFishSetup();
    showView("title");

    window.addEventListener("resize", () => {
      if (state.view === "play") renderer.resize();
    });
  }

  function syncToggleButtons() {
    const hintsBtn = $("btnToggleHints");
    const soundBtn = $("btnToggleSound");
    const hOn = saveData.settings.hints;
    const sOn = saveData.settings.sound;

    hintsBtn.textContent = "Hints: " + (hOn ? "ON" : "PRO");
    hintsBtn.classList.toggle("active", hOn);
    hintsBtn.setAttribute("aria-pressed", String(hOn));

    soundBtn.textContent = "SFX: " + (sOn ? "ON" : "OFF");
    soundBtn.classList.toggle("active", sOn);
    soundBtn.setAttribute("aria-pressed", String(sOn));

    renderer.setHints(hOn);
    updateFinHintBar();
  }

  function showView(name) {
    state.view = name;
    ["title", "challenges", "freefish", "play", "guide"].forEach((v) => {
      const el = $({ title: "viewTitle", challenges: "viewChallenges", freefish: "viewFreeFish", play: "viewPlay", guide: "viewGuide" }[v]);
      if (el) el.classList.toggle("active", v === name);
    });
    $("navChallenges").classList.toggle("active", name === "challenges");
    $("navFreeFish").classList.toggle("active", name === "freefish");
    $("navGuide").classList.toggle("active", name === "guide");

    if (name === "title") renderTitleStats();
    if (name === "challenges") renderChallenges();
    if (name === "guide") renderGuideAndLog();

    if (name === "play") {
      setTimeout(() => {
        renderer.resize();
        renderer.start();
      }, 20);
    } else {
      cancelActiveCast();
      renderer.stop();
    }
  }

  function bindNavigation() {
    $("btnBrandHome").addEventListener("click", () => { AUDIO.uiClick(); showView("title"); });
    $("navChallenges").addEventListener("click", () => { AUDIO.uiClick(); showView("challenges"); });
    $("navFreeFish").addEventListener("click", () => { AUDIO.uiClick(); showView("freefish"); });
    $("navGuide").addEventListener("click", () => { AUDIO.uiClick(); showView("guide"); });
    $("btnStartChallenges").addEventListener("click", () => { AUDIO.uiClick(); showView("challenges"); });
    $("btnStartFreeFish").addEventListener("click", () => { AUDIO.uiClick(); showView("freefish"); });
    $("btnOpenLog").addEventListener("click", () => { AUDIO.uiClick(); showView("guide"); });

    $("btnToggleHints").addEventListener("click", () => {
      AUDIO.uiClick();
      saveData.settings.hints = !saveData.settings.hints;
      STORAGE.save(saveData);
      syncToggleButtons();
    });

    $("btnToggleSound").addEventListener("click", () => {
      saveData.settings.sound = !saveData.settings.sound;
      AUDIO.setEnabled(saveData.settings.sound);
      STORAGE.save(saveData);
      syncToggleButtons();
      if (saveData.settings.sound) AUDIO.uiClick();
    });

    $("tabCatchLog").addEventListener("click", () => {
      AUDIO.uiClick();
      $("tabCatchLog").classList.add("active");
      $("tabFieldGuide").classList.remove("active");
      $("guideLogPanel").classList.remove("hidden");
      $("guideFlyPanel").classList.add("hidden");
    });

    $("tabFieldGuide").addEventListener("click", () => {
      AUDIO.uiClick();
      $("tabFieldGuide").classList.add("active");
      $("tabCatchLog").classList.remove("active");
      $("guideFlyPanel").classList.remove("hidden");
      $("guideLogPanel").classList.add("hidden");
    });
  }

  function totalStarsEarned() {
    return pack.challenges.reduce((sum, ch) => sum + ((saveData.challenges[ch.id] && saveData.challenges[ch.id].stars) || 0), 0);
  }

  function renderTitleStats() {
    const stars = totalStarsEarned();
    const maxStars = pack.challenges.length * 3;
    const catches = saveData.catchLog.totalCatches;
    $("titleStatsBar").innerHTML =
      '<span class="hero-stat-pill">★ ' + stars + ' / ' + maxStars + ' Challenge Stars</span>' +
      '<span class="hero-stat-pill">🐟 ' + catches + ' Trout Caught &amp; Released</span>' +
      '<span class="hero-stat-pill">🪲 13 Classic Colorado Flies</span>';
  }

  function renderChallenges() {
    const stars = totalStarsEarned();
    $("challengeStarTotal").textContent = "★ " + stars + " / " + (pack.challenges.length * 3) + " Stars";

    const grid = $("challengesGrid");
    grid.innerHTML = "";
    pack.challenges.forEach((ch, idx) => {
      const rec = saveData.challenges[ch.id] || { stars: 0, bestScore: 0, bestLength: 0 };
      const sp = pack.species[ch.species];
      const water = pack.waters[ch.water];
      const hatch = pack.hatches[ch.hatch];
      const tod = pack.timesOfDay[ch.timeOfDay];

      let starStr = "";
      for (let i = 1; i <= 3; i++) starStr += i <= rec.stars ? "★" : "☆";

      const card = document.createElement("article");
      card.className = "challenge-card";
      card.innerHTML =
        '<div class="ch-top">' +
          '<span class="diff-badge ' + ch.difficulty + '">#' + ch.num + ' • ' + ch.difficulty + '</span>' +
          '<span class="stars-row" aria-label="' + rec.stars + ' of 3 stars">' + starStr + '</span>' +
        '</div>' +
        '<h3 class="ch-title">' + ch.title + '</h3>' +
        '<p class="ch-brief">' + ch.brief + '</p>' +
        '<div class="ch-meta">' +
          '<span class="meta-tag">' + sp.name + '</span>' +
          '<span class="meta-tag">' + water.name + '</span>' +
          '<span class="meta-tag">' + tod.icon + ' ' + tod.label + '</span>' +
          '<span class="meta-tag">' + hatch.short + '</span>' +
        '</div>' +
        '<div class="ch-foot">' +
          '<div>' + ART.troutArt(ch.species, 150) + '</div>' +
          '<button class="btn btn-primary" type="button" data-ch-idx="' + idx + '">Fish Now</button>' +
        '</div>';

      card.querySelector("button").addEventListener("click", () => {
        AUDIO.uiClick();
        startChallenge(idx);
      });
      grid.appendChild(card);
    });
  }

  function renderFreeFishSetup() {
    const spGrid = $("ffSpeciesGrid");
    spGrid.innerHTML = "";
    Object.values(pack.species).forEach((sp) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-card" + (state.freeFishConfig.species === sp.id ? " selected" : "");
      btn.innerHTML =
        '<div class="opt-card-head"><strong>' + sp.name + '</strong>' + ART.troutArt(sp.id, 124) + '</div>' +
        '<small>' + sp.badge + ' • ' + sp.minLength + '–' + sp.maxLength + ' in</small>';
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        state.freeFishConfig.species = sp.id;
        renderFreeFishSetup();
      });
      spGrid.appendChild(btn);
    });

    const wGrid = $("ffWaterGrid");
    wGrid.innerHTML = "";
    Object.values(pack.waters).forEach((w) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opt-card" + (state.freeFishConfig.water === w.id ? " selected" : "");
      btn.innerHTML =
        '<div class="opt-card-head"><strong>' + w.name + '</strong><span class="meta-tag">' + w.clarity + '</span></div>' +
        '<small>' + w.description + '</small>';
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        state.freeFishConfig.water = w.id;
        renderFreeFishSetup();
      });
      wGrid.appendChild(btn);
    });

    const tGrid = $("ffTimeGrid");
    tGrid.innerHTML = "";
    Object.values(pack.timesOfDay).forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-chip" + (state.freeFishConfig.timeOfDay === t.id ? " selected" : "");
      btn.textContent = t.icon + " " + t.label;
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        state.freeFishConfig.timeOfDay = t.id;
        renderFreeFishSetup();
      });
      tGrid.appendChild(btn);
    });

    const hGrid = $("ffHatchGrid");
    hGrid.innerHTML = "";
    Object.values(pack.hatches).forEach((h) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-chip" + (state.freeFishConfig.hatch === h.id ? " selected" : "");
      btn.textContent = h.label;
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        state.freeFishConfig.hatch = h.id;
        renderFreeFishSetup();
      });
      hGrid.appendChild(btn);
    });

    $("btnLaunchFreeFish").onclick = () => {
      AUDIO.uiClick();
      startFreeFish();
    };
  }

  function startChallenge(idx) {
    const ch = pack.challenges[idx];
    state.mode = "challenge";
    state.challengeIndex = idx;
    state.scenario = {
      id: ch.id,
      title: "Challenge #" + ch.num + ": " + ch.title,
      species: ch.species,
      water: ch.water,
      timeOfDay: ch.timeOfDay,
      hatch: ch.hatch,
      starThresholds: ch.starThresholds,
      finIntro: ch.finIntro
    };
    enterRiverArena();
  }

  function startFreeFish() {
    const cfg = state.freeFishConfig;
    const sp = pack.species[cfg.species];
    state.mode = "freefish";
    state.scenario = {
      id: null,
      title: "Free Fish • " + sp.name,
      species: cfg.species,
      water: cfg.water,
      timeOfDay: cfg.timeOfDay,
      hatch: cfg.hatch,
      starThresholds: [68, 82, 92],
      finIntro: sp.finTip
    };
    enterRiverArena();
  }

  function enterRiverArena() {
    cancelActiveCast();
    renderConditionsHud();
    renderFlyBox();
    renderRigButtons();
    renderer.setContext(pack, state.scenario, saveData.settings.hints);
    renderer.setReticle(0.5, 0.45, true);
    updateAimReadout();
    setFinHint(state.scenario.finIntro, "hint");
    showView("play");
  }

  function renderConditionsHud() {
    const sc = state.scenario;
    const sp = pack.species[sc.species];
    const w = pack.waters[sc.water];
    const t = pack.timesOfDay[sc.timeOfDay];
    const h = pack.hatches[sc.hatch];

    $("conditionsHud").innerHTML =
      '<div class="hud-group">' +
        '<span class="hud-chip highlight">🎯 <strong>' + sp.name + '</strong></span>' +
        '<span class="hud-chip">🌊 ' + w.name + ' (' + w.clarity + ')</span>' +
        '<span class="hud-chip">' + t.icon + ' ' + t.label + '</span>' +
        '<span class="hud-chip">🪲 ' + h.label + '</span>' +
      '</div>' +
      '<div class="hud-group">' +
        '<button id="btnHudSwitch" class="nav-pill" type="button">' + (state.mode === "challenge" ? "All Challenges" : "Change Setup") + '</button>' +
      '</div>';

    $("btnHudSwitch").addEventListener("click", () => {
      AUDIO.uiClick();
      showView(state.mode === "challenge" ? "challenges" : "freefish");
    });
  }

  function setFinHint(text, mood) {
    state.lastHintText = text;
    state.lastHintMood = mood || "hint";
    updateFinHintBar();
  }

  function updateFinHintBar() {
    const bar = $("finHintBar");
    const title = $("finHintTitle");
    const txt = $("finHintText");
    if (!bar) return;

    if (!saveData.settings.hints) {
      bar.classList.add("pro-mode");
      $("playFinAvatar").innerHTML = ART.getFinImage("avatar", 56, "smug");
      title.textContent = "Pro Mode Active (+25% Score Bonus)";
      txt.textContent = "Guide Hints & zone labels are hidden—trust your river instincts!";
    } else {
      bar.classList.remove("pro-mode");
      $("playFinAvatar").innerHTML = ART.getFinImage("avatar", 56, state.lastHintMood || "hint");
      title.textContent = "Fin's Guide Hint";
      txt.textContent = state.lastHintText || "Tap or click a stream zone to cast!";
    }
  }

  function bindRigControls() {
    document.querySelectorAll(".fly-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        document.querySelectorAll(".fly-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.flyFilter = btn.dataset.cat;
        renderFlyBox();
      });
    });
  }

  function renderFlyBox() {
    const grid = $("flyBoxGrid");
    grid.innerHTML = "";
    const list = pack.flies.filter((f) => state.flyFilter === "all" || f.category === state.flyFilter);
    list.forEach((fly) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fly-card" + (state.rig.flyId === fly.id ? " selected" : "");
      btn.innerHTML =
        '<span class="fly-slot">' + ART.getFlySVG(fly.id, 62) + '</span>' +
        '<span class="fly-card-info"><strong>' + fly.name + '</strong><span class="fly-cat-tag">' + fly.column + '</span></span>';
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        state.rig.flyId = fly.id;
        renderFlyBox();
        setFinHint(fly.finHint, "hint");
      });
      grid.appendChild(btn);
    });
  }

  function renderRigButtons() {
    // Hook sizes
    const hookEl = $("rigHookGroup");
    hookEl.innerHTML = "";
    pack.hookSizes.forEach((h) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "seg-btn" + (state.rig.hookSize === h.id ? " selected" : "");
      b.innerHTML = h.label + "<small>" + h.tag + "</small>";
      b.addEventListener("click", () => {
        AUDIO.uiClick();
        state.rig.hookSize = h.id;
        renderRigButtons();
        setFinHint("Hook " + h.label + ": " + h.note + ".", "hint");
      });
      hookEl.appendChild(b);
    });

    // Leaders
    const leaderEl = $("rigLeaderGroup");
    leaderEl.innerHTML = "";
    pack.leaders.forEach((l) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "seg-btn" + (state.rig.leader === l.id ? " selected" : "");
      b.innerHTML = l.label;
      b.addEventListener("click", () => {
        AUDIO.uiClick();
        state.rig.leader = l.id;
        renderRigButtons();
        setFinHint(l.label + " Leader: " + l.note + ".", "hint");
      });
      leaderEl.appendChild(b);
    });

    // Tippets
    const tippetEl = $("rigTippetGroup");
    tippetEl.innerHTML = "";
    pack.tippets.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "seg-btn" + (state.rig.tippet === t.id ? " selected" : "");
      b.innerHTML = t.label;
      b.addEventListener("click", () => {
        AUDIO.uiClick();
        state.rig.tippet = t.id;
        renderRigButtons();
        setFinHint(t.label + " Tippet: " + t.note + ".", "hint");
      });
      tippetEl.appendChild(b);
    });

    // Approach
    const appEl = $("rigApproachGroup");
    appEl.innerHTML = "";
    pack.approaches.forEach((a) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "seg-btn" + (state.rig.approach === a.id ? " selected" : "");
      b.innerHTML = a.icon + " " + a.label;
      b.addEventListener("click", () => {
        AUDIO.uiClick();
        state.rig.approach = a.id;
        renderRigButtons();
        setFinHint(a.label + " Approach: " + a.note, "hint");
      });
      appEl.appendChild(b);
    });
  }

  function updateAimReadout() {
    if (!state.scenario) return;
    const z = renderer.hoveredZone;
    $("aimZoneName").textContent = z ? z.label : "Riverbank (Aim in water!)";
  }

  function bindCanvasAndKeyboard() {
    function pointerToNorm(ev) {
      const rect = canvas.getBoundingClientRect();
      const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
      return {
        nx: (clientX - rect.left) / rect.width,
        ny: (clientY - rect.top) / rect.height
      };
    }

    canvas.addEventListener("mousemove", (ev) => {
      if (state.phase !== "idle") return;
      const { nx, ny } = pointerToNorm(ev);
      renderer.setReticle(nx, ny, true);
      updateAimReadout();
    });

    canvas.addEventListener("click", (ev) => {
      if (state.phase !== "idle") return;
      const { nx, ny } = pointerToNorm(ev);
      renderer.setReticle(nx, ny, true);
      updateAimReadout();
      performCast();
    });

    $("btnCastNow").addEventListener("click", () => {
      if (state.phase === "idle") performCast();
    });

    $("btnHookSet").addEventListener("click", () => {
      if (state.phase === "hookset") succeedHookSet();
    });

    const reelBtn = $("btnReelHold");
    const startHold = (e) => {
      e.preventDefault();
      if (state.fight) {
        state.fight.holding = true;
        reelBtn.classList.add("holding");
      }
    };
    const endHold = (e) => {
      e.preventDefault();
      if (state.fight) {
        state.fight.holding = false;
        reelBtn.classList.remove("holding");
      }
    };
    reelBtn.addEventListener("pointerdown", startHold);
    window.addEventListener("pointerup", endHold);
    window.addEventListener("pointercancel", endHold);

    // Keyboard controls
    window.addEventListener("keydown", (ev) => {
      // Site links (More games / Home) keep their normal Enter/Space behavior
      if (ev.target && ev.target.closest && ev.target.closest("a[href]")) return;
      if (ev.key === "h" || ev.key === "H") {
        $("btnToggleHints").click();
        return;
      }
      if (ev.key === "m" || ev.key === "M") {
        $("btnToggleSound").click();
        return;
      }
      if (state.view !== "play") return;

      if (state.phase === "idle") {
        const step = 0.05;
        if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
          ev.preventDefault();
          renderer.setReticle(renderer.reticle.x - step, renderer.reticle.y, true);
          updateAimReadout();
        } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
          ev.preventDefault();
          renderer.setReticle(renderer.reticle.x + step, renderer.reticle.y, true);
          updateAimReadout();
        } else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") {
          ev.preventDefault();
          renderer.setReticle(renderer.reticle.x, renderer.reticle.y - step, true);
          updateAimReadout();
        } else if (ev.key === "ArrowDown" || ev.key === "s" || ev.key === "S") {
          ev.preventDefault();
          renderer.setReticle(renderer.reticle.x, renderer.reticle.y + step, true);
          updateAimReadout();
        } else if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          performCast();
        }
      } else if (state.phase === "hookset") {
        if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          succeedHookSet();
        }
      } else if (state.phase === "fighting") {
        if (ev.key === " " || ev.key === "Enter") {
          ev.preventDefault();
          if (state.fight) {
            state.fight.holding = true;
            reelBtn.classList.add("holding");
          }
        }
      }
    });

    window.addEventListener("keyup", (ev) => {
      if (state.phase === "fighting" && (ev.key === " " || ev.key === "Enter")) {
        if (state.fight) {
          state.fight.holding = false;
          reelBtn.classList.remove("holding");
        }
      }
    });
  }

  function cancelActiveCast() {
    state.phase = "idle";
    if (state.hookTimerId) {
      cancelAnimationFrame(state.hookTimerId);
      state.hookTimerId = null;
    }
    if (state.fight && state.fight.rafId) {
      cancelAnimationFrame(state.fight.rafId);
    }
    state.fight = null;
    $("hookSetOverlay").classList.add("hidden");
    $("fightOverlay").classList.add("hidden");
    $("resultModal").classList.add("hidden");
    renderer.clearActiveVisuals();
  }

  function performCast() {
    state.phase = "casting";
    const water = pack.waters[state.scenario.water];
    const nx = renderer.reticle.x;
    const ny = renderer.reticle.y;
    const targetZone = SCORING.findZoneAt(water, nx, ny);
    const evalRes = SCORING.evaluateCast(pack, state.scenario, state.rig, targetZone);
    state.lastEval = evalRes;

    AUDIO.cast();
    renderer.startCast(nx, ny, state.rig.approach, evalRes.fly.category, evalRes.outcome);
    setFinHint("Drifting your " + evalRes.fly.name + " through " + (targetZone ? targetZone.label : "the bank") + "…", "smug");

    setTimeout(() => {
      if (state.phase !== "casting") return;
      AUDIO.plop();
      renderer.triggerFishVisual(evalRes.outcome, nx, ny);
    }, 450);

    setTimeout(() => {
      if (state.phase !== "casting") return;
      if (evalRes.outcome === "strike") {
        beginHookSet(nx, ny);
      } else if (evalRes.outcome === "bump") {
        AUDIO.bump();
        renderer.addSplash(nx, ny, 20, "rgba(232,162,74,0.85)");
        showResultModal("bump", evalRes);
      } else {
        AUDIO.spook();
        renderer.addSplash(nx, ny, 26, "rgba(255,110,110,0.85)");
        showResultModal("spook", evalRes);
      }
    }, 1180);
  }

  function beginHookSet(nx, ny) {
    state.phase = "hookset";
    AUDIO.strike();
    renderer.addSplash(nx, ny, 34, "rgba(67,220,255,0.95)");
    $("hookSetOverlay").classList.remove("hidden");
    state.hookStart = performance.now();
    state.hookDuration = 1480;

    const tick = (now) => {
      if (state.phase !== "hookset") return;
      const elapsed = now - state.hookStart;
      const pct = Math.max(0, 1 - elapsed / state.hookDuration);
      $("hookTimerFill").style.width = (pct * 100).toFixed(1) + "%";
      if (elapsed >= state.hookDuration) {
        $("hookSetOverlay").classList.add("hidden");
        AUDIO.bump();
        showResultModal("missed_hook", state.lastEval);
        return;
      }
      state.hookTimerId = requestAnimationFrame(tick);
    };
    state.hookTimerId = requestAnimationFrame(tick);
  }

  function succeedHookSet() {
    if (state.phase !== "hookset") return;
    if (state.hookTimerId) cancelAnimationFrame(state.hookTimerId);
    $("hookSetOverlay").classList.add("hidden");
    beginFight();
  }

  function beginFight() {
    state.phase = "fighting";
    const ev = state.lastEval;
    const sp = ev.species;
    const tippet = ev.tippet;

    $("fightFishLabel").textContent = "Fighting " + sp.name + " (~" + ev.length + '")';
    $("fightTippetLabel").textContent = tippet.label;
    $("fightSurgeAlert").classList.add("hidden");
    $("fightOverlay").classList.remove("hidden");
    $("btnReelHold").classList.remove("holding");

    renderer.startFightVisual(renderer.reticle.x, renderer.reticle.y);

    const fight = {
      tension: 48,
      progress: 14,
      holding: false,
      surging: false,
      surgeTimer: 0.9,
      snapDamage: 0,
      slackDamage: 0,
      reelSoundAccum: 0,
      lastTime: performance.now(),
      rafId: null
    };
    state.fight = fight;

    const loop = (now) => {
      if (state.phase !== "fighting" || !state.fight) return;
      const dt = Math.min(0.05, (now - fight.lastTime) / 1000);
      fight.lastTime = now;

      // Surge state machine
      fight.surgeTimer -= dt;
      if (fight.surgeTimer <= 0) {
        fight.surging = !fight.surging;
        if (fight.surging) {
          AUDIO.surge();
          fight.surgeTimer = 0.65 + Math.random() * 0.45;
          $("fightSurgeAlert").classList.remove("hidden");
        } else {
          fight.surgeTimer = (1.15 - sp.fightProfile.surgeFreq * 0.4) + Math.random() * 0.85;
          $("fightSurgeAlert").classList.add("hidden");
        }
      }

      // Tension physics
      let deltaT = fight.holding ? 54 : -38;
      if (fight.surging) deltaT += sp.fightProfile.surgePower * 1.45;
      fight.tension = Math.max(0, Math.min(100, fight.tension + deltaT * dt));

      if (fight.holding) {
        fight.reelSoundAccum += dt;
        if (fight.reelSoundAccum >= 0.14) {
          fight.reelSoundAccum = 0;
          AUDIO.reelClick();
        }
      }

      // Progress & snap/slack logic
      let statusTxt = "Sweet Spot";
      if (fight.tension >= 28 && fight.tension <= 72) {
        const gain = (fight.holding ? 24 : 11) / sp.fightProfile.stamina;
        fight.progress = Math.min(100, fight.progress + gain * dt);
        fight.snapDamage = Math.max(0, fight.snapDamage - dt * 0.6);
        fight.slackDamage = Math.max(0, fight.slackDamage - dt * 0.6);
        statusTxt = "Sweet Spot ✓";
      } else if (fight.tension > 72 && fight.tension <= 86) {
        fight.progress = Math.min(100, fight.progress + (8 / sp.fightProfile.stamina) * dt);
        statusTxt = "High Tension!";
      } else if (fight.tension > 86) {
        // Snaps faster on light tippet (6X strength 0.68 vs 3X 1.35)
        fight.snapDamage += dt / (0.95 * tippet.strength);
        statusTxt = "SNAP DANGER!";
      } else {
        fight.slackDamage += dt / 2.15;
        statusTxt = "Too Slack!";
      }

      // Update fight UI & canvas
      $("fightProgressFill").style.width = fight.progress.toFixed(1) + "%";
      $("fightProgressPct").textContent = Math.round(fight.progress) + "%";
      $("tensionNeedle").style.left = fight.tension.toFixed(1) + "%";
      $("fightTensionStatus").textContent = statusTxt;
      renderer.updateFightVisual(fight.progress, fight.surging);

      if (fight.snapDamage >= 1) {
        finishFight("snap");
        return;
      }
      if (fight.slackDamage >= 1) {
        finishFight("slack");
        return;
      }
      if (fight.progress >= 100) {
        finishFight("catch");
        return;
      }

      fight.rafId = requestAnimationFrame(loop);
    };

    fight.rafId = requestAnimationFrame(loop);
  }

  function finishFight(outcome) {
    if (state.fight && state.fight.rafId) cancelAnimationFrame(state.fight.rafId);
    state.fight = null;
    $("fightOverlay").classList.add("hidden");
    if (outcome === "catch") {
      AUDIO.catchFanfare();
    } else if (outcome === "snap") {
      AUDIO.snap();
    } else {
      AUDIO.bump();
    }
    showResultModal(outcome, state.lastEval);
  }

  function showResultModal(resultType, ev) {
    state.phase = "result";
    renderer.clearActiveVisuals();

    const proBonus = !saveData.settings.hints;
    const finalScore = proBonus ? Math.round(ev.baseScore * 1.25) : ev.baseScore;

    const badge = $("resultBadge");
    const title = $("resultTitle");
    const quote = $("resultFinLine");
    const catchBanner = $("resultCatchBanner");
    const nextBtn = $("btnNextChallenge");

    badge.className = "result-badge";
    catchBanner.classList.add("hidden");
    nextBtn.classList.add("hidden");

    let finMood = ev.finMood;
    if (resultType === "catch") {
      finMood = "impressed";
      badge.textContent = "Landed & Released!";
      title.textContent = ev.species.name + " Caught!";
      quote.textContent = '"Fair play, mate—you actually outsmarted a Colorado ' + ev.species.name + '! Clean release, too."';

      // Compute stars
      const th = state.scenario.starThresholds || [68, 82, 92];
      let stars = 1;
      if (finalScore >= th[2]) stars = 3;
      else if (finalScore >= th[1]) stars = 2;

      STORAGE.recordCatch(saveData, {
        speciesId: ev.species.id,
        speciesName: ev.species.name,
        length: ev.length,
        flyName: ev.fly.name,
        waterName: ev.water.name,
        score: finalScore,
        challengeId: state.mode === "challenge" ? state.scenario.id : null,
        stars
      });

      const wClass = SCORING.weightClass(ev.species, ev.length);
      let starStr = "";
      for (let i = 1; i <= 3; i++) starStr += i <= stars ? "★" : "☆";

      catchBanner.classList.remove("hidden");
      catchBanner.innerHTML =
        '<div class="catch-banner-main">' +
          ART.troutArt(ev.species.id, 230) +
          '<div><strong>' + ev.length + '" ' + wClass + ' ' + ev.species.name + '</strong>' +
          '<small>Caught on ' + ev.fly.name + ' (' + ev.hook.label + ', ' + ev.tippet.label + ') • Saved to Catch Log</small></div>' +
        '</div>' +
        '<div class="stars-row" style="font-size:1.35rem">' + starStr + '</div>';

      if (state.mode === "challenge" && state.challengeIndex < pack.challenges.length - 1) {
        nextBtn.classList.remove("hidden");
      }
    } else if (resultType === "bump") {
      finMood = "tease";
      badge.textContent = "Refusal / Fin Bump";
      badge.classList.add("warn");
      title.textContent = "Cheeky Little Bump!";
      quote.textContent = '"' + ev.finLine + '"';
    } else if (resultType === "missed_hook") {
      finMood = "tease";
      badge.textContent = "Too Slow!";
      badge.classList.add("warn");
      title.textContent = "Missed the Hook-Set";
      quote.textContent = '"Blinked and missed it, mate! Your rig fooled \'em—just snap that rod tip faster when you see STRIKE!"';
    } else if (resultType === "snap") {
      finMood = "shocked";
      badge.textContent = "Break-Off";
      badge.classList.add("bad");
      title.textContent = ev.tippet.label + " Tippet Snapped!";
      quote.textContent = '"PING! Pulled too hard during a surge on ' + ev.tippet.label + ' tippet! Ease off the reel when the trout surges."';
    } else if (resultType === "slack") {
      finMood = "tease";
      badge.textContent = "Hook Thrown";
      badge.classList.add("warn");
      title.textContent = "Trout Shook the Hook";
      quote.textContent = '"Too much slack, mate! Keep that barbless hook pinned by holding tension in the green sweet spot."';
    } else {
      finMood = "tease";
      badge.textContent = "Spooked!";
      badge.classList.add("bad");
      title.textContent = "Trout Spooked Away";
      quote.textContent = '"' + ev.finLine + '"';
    }

    $("resultFinAvatar").innerHTML = ART.getFinImage("avatar", 104, finMood);
    $("resultScorePill").textContent = proBonus
      ? finalScore + " pts (Base " + ev.baseScore + " +25% Pro)"
      : ev.baseScore + " / 100";

    const list = $("resultBreakdownList");
    list.innerHTML = "";
    ev.breakdown.forEach((item) => {
      const row = document.createElement("div");
      row.className = "bd-row " + item.status;
      row.innerHTML =
        '<div class="bd-top"><span>' + item.label + ': ' + item.value + '</span><span>' + item.pts + ' / ' + item.max + '</span></div>' +
        '<p class="bd-tip">' + item.tip + '</p>';
      list.appendChild(row);
    });

    $("resultModal").classList.remove("hidden");
  }

  function bindModalButtons() {
    $("btnCastAgain").addEventListener("click", () => {
      AUDIO.uiClick();
      $("resultModal").classList.add("hidden");
      state.phase = "idle";
      setFinHint("Tweak your rig or pick a fresh seam and cast again!", "hint");
    });

    $("btnNextChallenge").addEventListener("click", () => {
      AUDIO.uiClick();
      $("resultModal").classList.add("hidden");
      if (state.challengeIndex < pack.challenges.length - 1) {
        startChallenge(state.challengeIndex + 1);
      }
    });

    $("btnBackToModes").addEventListener("click", () => {
      AUDIO.uiClick();
      $("resultModal").classList.add("hidden");
      showView(state.mode === "challenge" ? "challenges" : "freefish");
    });
  }

  function renderGuideAndLog() {
    // Panel 1: Catch Log
    const log = saveData.catchLog;
    let speciesCards = "";
    Object.values(pack.species).forEach((sp) => {
      const rec = log.bySpecies[sp.id] || { count: 0, bestLength: 0 };
      speciesCards +=
        '<div class="log-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<h4>' + sp.name + '</h4>' + ART.troutArt(sp.id, 140) +
          '</div>' +
          '<p style="margin:4px 0;font-size:0.86rem">Caught: <strong>' + rec.count + '</strong> • Personal Best: <strong>' + (rec.bestLength ? rec.bestLength + '"' : "—") + '</strong></p>' +
          '<small style="color:var(--ink-muted)">' + sp.summary + '</small>' +
        '</div>';
    });

    let recentHtml = '<p style="color:var(--ink-muted)">No catches logged yet—hit the river and land your first Colorado trout!</p>';
    if (log.recent.length > 0) {
      recentHtml =
        '<table class="recent-table"><thead><tr><th>Species</th><th>Length</th><th>Fly</th><th>Water</th><th>Score</th></tr></thead><tbody>' +
        log.recent.map((r) => '<tr><td><strong>' + r.speciesName + '</strong></td><td>' + r.length + '"</td><td>' + r.flyName + '</td><td>' + r.waterName + '</td><td>' + r.score + '</td></tr>').join("") +
        '</tbody></table>';
    }

    $("guideLogPanel").innerHTML =
      '<div class="log-stats-grid">' + speciesCards + '</div>' +
      '<h3 style="margin:0 0 10px">Recent Catches (' + log.totalCatches + ' Total)</h3>' +
      recentHtml;

    // Panel 2: Fly Field Guide (category filters + labeled sections)
    const GUIDE_CATS = [
      { key: "all", label: "All", match: () => true },
      { key: "dry", label: "Dries", match: (f) => f.category === "dry" },
      { key: "nymph", label: "Nymphs & Emergers", match: (f) => f.category === "nymph" },
      { key: "streamer", label: "Streamers", match: (f) => f.category === "streamer" }
    ];
    const SECTIONS = [
      { key: "dry", title: "Dry Flies", icon: "🪰", blurb: "Float on the surface. Dead-drift them upstream during a hatch." },
      { key: "nymph", title: "Nymphs & Emergers", icon: "🐛", blurb: "Drift below the surface or in the film, where trout eat most of their meals." },
      { key: "streamer", title: "Streamers", icon: "🐟", blurb: "Big baitfish and leech patterns for aggressive, predatory trout." }
    ];
    const STREAMER_TIPS = [
      ["Swing downstream", "Cast across and downstream, then let the current swing the streamer across the run so it swims like a fleeing minnow."],
      ["Strip the banks & pools", "Add short strips to dart it tight along undercut banks and through deep pools, especially at dawn and dusk."],
      ["Heavier tippet", "Use 3X–4X tippet so a bulky streamer turns over cleanly and survives a big Brown's strike."],
      ["Shorter leader", "A 7.5 ft leader helps sink and control a weighted streamer."],
      ["Bigger hooks", "Tie streamers on #6–#8 or #10–#12 hooks."]
    ];
    const count = (c) => pack.flies.filter(c.match).length;
    let fliesHtml = '<div class="guide-fly-filters" role="tablist" aria-label="Filter fly guide by category">' +
      GUIDE_CATS.map((c) => '<button type="button" class="guide-filter-pill' + (state.guideFlyFilter === c.key ? " active" : "") +
        '" data-guide-cat="' + c.key + '" role="tab" aria-selected="' + (state.guideFlyFilter === c.key) + '">' + c.label +
        ' <span class="pill-count">' + count(c) + '</span></button>').join("") + '</div>';
    SECTIONS.forEach((sec) => {
      if (state.guideFlyFilter !== "all" && state.guideFlyFilter !== sec.key) return;
      const list = pack.flies.filter((f) => f.category === sec.key);
      if (!list.length) return;
      fliesHtml += '<section class="guide-fly-section" data-section="' + sec.key + '">' +
        '<div class="guide-section-head"><h3>' + sec.icon + ' ' + sec.title + ' <span class="pill-count">' + list.length + '</span></h3><p>' + sec.blurb + '</p></div>';
      if (sec.key === "streamer") {
        fliesHtml += '<div class="streamer-howto"><strong>How to fish streamers</strong><ul>' +
          STREAMER_TIPS.map((t) => '<li><b>' + t[0] + ':</b> ' + t[1] + '</li>').join("") + '</ul></div>';
      }
      fliesHtml += '<div class="guide-flies-grid">';
      list.forEach((f) => {
        const hooks = f.idealHooks.map((h) => "#" + h.replace("-", "–#")).join(", ");
        const tippets = (f.idealTippets || []).join(", ");
        const approach = f.idealApproach === "downstream" ? "Downstream swing" : "Upstream dead-drift";
        fliesHtml +=
          '<article class="guide-fly-card" data-fly="' + f.id + '">' +
            '<div class="guide-fly-head"><strong>' + f.name + '</strong>' +
              '<div class="fly-cat-tag">' + f.column + ' • Hooks ' + hooks + '</div></div>' +
            '<div class="imitate-compare">' +
              '<figure class="imitate-box imitate-fly"><span class="imitate-label">The Fly</span>' +
                '<span class="fly-slot fly-slot-lg">' + ART.getFlySVG(f.id, 110) + '</span>' +
                '<figcaption>' + f.name + '</figcaption></figure>' +
              '<span class="imitate-arrow" aria-hidden="true">≈</span>' +
              '<figure class="imitate-box imitate-real"><span class="imitate-label">What It Imitates</span>' +
                '<span class="bug-slot"><img src="' + f.imitatesImg + '" alt="' + f.imitatesName + '" decoding="async" draggable="false" /></span>' +
                '<figcaption>' + f.imitatesName + '</figcaption></figure>' +
            '</div>' +
            '<p class="guide-fly-desc">' + f.shortDesc + '</p>' +
            '<div class="imitate-desc"><strong>What It Imitates:</strong> ' + f.imitatesDesc + '</div>' +
            '<div class="guide-rig-facts"><span><b>Hooks:</b> ' + hooks + '</span><span><b>Tippet:</b> ' + tippets + '</span><span><b>Approach:</b> ' + approach + '</span></div>' +
            (f.howTo ? '<div class="guide-howto"><strong>How to fish it:</strong> ' + f.howTo + '</div>' : '') +
            '<div class="guide-fin-tip">' +
              '<strong>Fin\'s Tip:</strong> ' + f.finHint +
            '</div>' +
          '</article>';
      });
      fliesHtml += '</div></section>';
    });
    $("guideFlyPanel").innerHTML = fliesHtml;
    $("guideFlyPanel").querySelectorAll(".guide-filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        AUDIO.uiClick();
        state.guideFlyFilter = btn.dataset.guideCat;
        renderGuideAndLog();
      });
    });
  }

  window.FFB_GAME = { state, performCast, succeedHookSet, startChallenge, startFreeFish, showView };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

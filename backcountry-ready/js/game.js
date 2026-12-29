/* Backcountry Ready — Core Real-Time Survival Engine & UI Controller
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  const ENV = window.BCR_ENVIRONMENTS["colorado-fall"];
  const ART = window.BCR_ART;
  const AUDIO = window.BCR_AUDIO;
  const STORE = window.BCR_STORAGE;

  // ---------- APP STATE ----------
  let activeView = "home";
  let manualReturnToCamp = false;
  let manualWasPausedBefore = false;
  let manualCategory = "All";

  // Free survive setup
  const freeCfg = { weather: "clear", startHour: 10, toolLimit: 5 };

  // Pending kit loadout
  let kitContext = null; // { mode: "challenge"|"free", challenge?, toolLimit, title, brief, recommended }
  let selectedTools = [];

  // Live run state
  let run = null;
  let simTimer = null;
  let campRenderer = null;

  // Active modal state
  let modalPausedBackup = false;
  let fireAnimId = null;

  function $(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function formatClock(day, hour) {
    const h24 = Math.floor(hour) % 24;
    const mins = Math.floor((hour - Math.floor(hour)) * 60);
    const ampm = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return "Day " + day + " · " + h12 + ":" + (mins < 10 ? "0" : "") + mins + " " + ampm;
  }

  function weatherLabel(w) {
    if (w === "squall") return "🌧️ Squall";
    if (w === "breezy") return "🌬️ Breezy";
    return "☀️ Clear";
  }

  function isDaylight(hour) {
    return hour >= 6.2 && hour <= 18.8;
  }

  function currentTemp(r) {
    // Peaks at 14:30, coldest at 4:30
    const rad = ((r.hour - 14.5) / 24) * Math.PI * 2;
    const diurnal = (Math.cos(rad) + 1) / 2; // 0..1
    let temp = r.nightLow + (r.baseTemp - r.nightLow) * diurnal;
    if (r.weather === "squall") temp -= 6;
    if (r.weather === "breezy") temp -= 3;
    if (r.siteId) {
      const sp = ENV.terrainSpots.find(function (s) { return s.id === r.siteId; });
      if (sp) temp += sp.tempOffset;
    }
    return Math.round(temp);
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function photoThumb(item) {
    if (!item || !item.photo) return "";
    return '<img class="skill-thumb" src="' + esc(item.photo) + '" alt="' + esc(item.photoCaption || item.name || "") + '" title="' + esc(item.photoCaption || "") + '" width="960" height="540" decoding="async" />';
  }

  function photoBanner(src, caption) {
    if (!src) return "";
    return '<figure class="skill-banner"><img src="' + esc(src) + '" alt="' + esc(caption || "") + '" width="960" height="540" decoding="async" />' +
      (caption ? '<figcaption>' + esc(caption) + '</figcaption>' : "") + '</figure>';
  }

  function photoByKey(key) {
    return ENV.photos && ENV.photos[key] ? ENV.photos[key] : { src: "", caption: "" };
  }

  // ---------- NAVIGATION ----------
  function showView(viewId) {
    activeView = viewId;
    document.querySelectorAll(".view").forEach(function (el) {
      el.classList.toggle("active", el.id === "view-" + viewId);
    });
    document.querySelectorAll(".nav-pill").forEach(function (el) {
      el.classList.toggle("active", el.dataset.nav === viewId);
    });

    if (viewId === "challenges") renderChallenges();
    if (viewId === "manual") renderManual();
    if (viewId === "log") renderLog();
    if (viewId !== "camp" && viewId !== "manual") {
      manualReturnToCamp = false;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // ---------- HOME & CHALLENGES ----------
  function initHomeArt() {
    document.querySelectorAll("[data-pillar-art]").forEach(function (el) {
      el.innerHTML = ART.pillar(el.dataset.pillarArt);
    });
  }

  function renderChallenges() {
    const save = STORE.load();
    const grid = $("challenges-grid");
    grid.innerHTML = ENV.challenges.map(function (c) {
      const done = save.completed[c.id];
      return `
        <article class="challenge-card">
          <div>
            <div class="challenge-top">
              <span class="diff-pill ${c.difficulty}">#${c.number} · ${c.difficulty}</span>
              ${done ? '<span class="grade-badge">Grade ' + done.grade + '</span>' : ''}
            </div>
            <h3>${c.name}</h3>
            <div class="challenge-meta">Kit Limit: ${c.toolLimit} Tools · ${weatherLabel(c.startWeather)} · Starts ${formatClock(1, c.startHour).replace("Day 1 · ", "")}</div>
            <p>${c.brief}</p>
          </div>
          <div>
            <div class="challenge-goal"><strong>Goal:</strong> ${c.goalText}</div>
            <button class="btn btn-primary" style="width:100%;margin-top:10px" data-start-challenge="${c.id}">
              ${done ? "Replay Challenge" : "Pack Kit &amp; Start"} →
            </button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-start-challenge]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        AUDIO.click();
        const ch = ENV.challenges.find(function (x) { return x.id === btn.dataset.startChallenge; });
        if (ch) openKitLoadout({
          mode: "challenge",
          challenge: ch,
          toolLimit: ch.toolLimit,
          title: "Challenge #" + ch.number + ": " + ch.name,
          brief: ch.brief,
          recommended: ch.recommendedTools
        });
      });
    });
  }

  // ---------- FREE SURVIVE ----------
  function initFreeSetup() {
    function bindPills(containerId, key, numeric) {
      const wrap = $(containerId);
      wrap.querySelectorAll(".choice-pill").forEach(function (btn) {
        btn.addEventListener("click", function () {
          AUDIO.click();
          wrap.querySelectorAll(".choice-pill").forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
          freeCfg[key] = numeric ? parseFloat(btn.dataset.val) : btn.dataset.val;
        });
      });
    }
    bindPills("free-weather-pills", "weather", false);
    bindPills("free-time-pills", "startHour", true);
    bindPills("free-limit-pills", "toolLimit", true);

    $("btn-start-free").addEventListener("click", function () {
      AUDIO.click();
      openKitLoadout({
        mode: "free",
        toolLimit: freeCfg.toolLimit,
        title: "Free Survive — Colorado Fall",
        brief: "Sandbox survival run starting at " + formatClock(1, freeCfg.startHour).replace("Day 1 · ", "") + " in " + weatherLabel(freeCfg.weather) + " conditions. Practice every pillar and rescue yourself when ready!",
        recommended: ["knife", "ferro", "pot", "tarp", "firstaid", "compass", "signal"].slice(0, freeCfg.toolLimit)
      });
    });
  }

  // ---------- KIT LOADOUT ----------
  function openKitLoadout(ctx) {
    kitContext = ctx;
    selectedTools = [];
    $("kit-title").textContent = ctx.title;
    $("kit-brief").textContent = ctx.brief;
    $("kit-limit").textContent = String(ctx.toolLimit);
    renderKitGrid();
    showView("kit");
  }

  function renderKitGrid() {
    const grid = $("kit-grid");
    grid.innerHTML = ENV.tools.map(function (t) {
      const isSel = selectedTools.indexOf(t.id) !== -1;
      return `
        <button class="tool-card ${isSel ? "selected" : ""}" data-tool="${t.id}" aria-pressed="${isSel}">
          <div class="tool-card-top">
            <div class="tool-svg">${ART.tool(t.id)}</div>
            <div>
              <div class="tool-name">${t.name}</div>
              <div class="tool-cat">${t.category} · ${t.weightOz} oz</div>
            </div>
          </div>
          <p class="tool-desc">${t.summary}</p>
          <p class="tool-without"><strong>Without it:</strong> ${t.withoutIt}</p>
        </button>
      `;
    }).join("");

    grid.querySelectorAll("[data-tool]").forEach(function (card) {
      card.addEventListener("click", function () {
        AUDIO.click();
        const id = card.dataset.tool;
        const idx = selectedTools.indexOf(id);
        if (idx !== -1) {
          selectedTools.splice(idx, 1);
        } else if (selectedTools.length < kitContext.toolLimit) {
          selectedTools.push(id);
        }
        renderKitGrid();
      });
    });

    const totalOz = selectedTools.reduce(function (sum, id) {
      const t = ENV.tools.find(function (x) { return x.id === id; });
      return sum + (t ? t.weightOz : 0);
    }, 0);

    $("kit-count").textContent = String(selectedTools.length);
    $("kit-weight").textContent = totalOz.toFixed(1) + " oz packed";
    $("btn-kit-launch").disabled = selectedTools.length === 0;

    // Kit Synergy Hint
    const hints = [];
    const has = function (id) { return selectedTools.indexOf(id) !== -1; };
    if (has("ferro") && has("knife")) hints.push("✓ Knife + Ferro Rod: wide spark sweet-spot");
    if (has("tarp") && has("paracord")) hints.push("✓ Tarp + Paracord: fast stormproof A-Frame");
    if (has("pot") || has("filter")) hints.push("✓ Safe water purification covered");
    else if (selectedTools.length >= 2) hints.push("⚠ No Metal Pot or Water Filter packed yet");
    if (has("firstaid")) hints.push("✓ First-Aid Kit boosts injury recovery");
    if (has("signal") || has("compass")) hints.push("✓ Rescue/Navigation gear packed");
    $("kit-synergy-bar").textContent = hints.length ? hints.join("  ·  ") : "Tip: Aim for Fire, Shelter, and Safe Water first, then tailor remaining slots to the scenario.";
  }

  // ---------- START LIVE CAMP RUN ----------
  function startRun() {
    const ch = kitContext.challenge || null;
    const save = STORE.load();
    run = {
      mode: kitContext.mode,
      challengeId: ch ? ch.id : null,
      challenge: ch,
      title: ch ? ch.name : "Free Survive — Colorado Fall",
      env: ENV,
      kit: selectedTools.slice(),
      day: 1,
      hour: ch ? ch.startHour : freeCfg.startHour,
      elapsedHours: 0,
      weather: ch ? ch.startWeather : freeCfg.weather,
      baseTemp: ch ? ch.baseTemp : (freeCfg.weather === "squall" ? 37 : freeCfg.weather === "breezy" ? 42 : 46),
      nightLow: ch ? ch.nightLow : 25,
      shiftWeather: ch ? !!ch.shiftWeather : true,
      paused: false,
      speed: 1,
      siteId: null,
      inspectedSites: [],
      shelter: null,
      warmth: 78,
      hydration: ch && ch.startHydration ? ch.startHydration : 76,
      energy: 84,
      health: 100,
      fireFuel: 0,
      fireLitEver: false,
      safeWaters: 0,
      untreatedWaters: 0,
      foodsHarvested: 0,
      rescueProgress: 0,
      selfRescued: false,
      smokeSignalTimer: 0,
      tarpSignalActive: false,
      sarSweepTimer: 0,
      nextSweepIn: 24, // seconds
      activeCondition: ch && ch.startCondition ? ch.startCondition : null,
      treatedConditions: 0,
      wrongTreatments: 0,
      activeTab: "shelter",
      mikeTips: save.prefs.mikeTips !== false,
      earnedBadges: [],
      log: [],
      ended: false
    };

    addLog("Entered Colorado Mountains — Fall with " + run.kit.length + " tools. Pick a camp site on the map.", "good");
    if (run.activeCondition) {
      const ev = ENV.firstAidEvents[run.activeCondition];
      addLog("Medical Alert: " + ev.title + " — open First Aid to treat it!", "warn");
    }

    showView("camp");
    initCampCanvas();
    updateCampUI();
    renderPillarPanel();
    startSimLoop();
  }

  function hasTool(id) {
    return run && run.kit.indexOf(id) !== -1;
  }

  function addLog(msg, kind) {
    if (!run) return;
    const stamp = formatClock(run.day, run.hour).replace("Day " + run.day + " · ", "");
    run.log.unshift({ text: "[" + stamp + "] " + msg, kind: kind || "" });
    run.log = run.log.slice(0, 18);
    const ul = $("camp-event-log");
    if (ul) {
      ul.innerHTML = run.log.map(function (item) {
        return '<li class="' + item.kind + '">' + item.text + '</li>';
      }).join("");
    }
  }

  function initCampCanvas() {
    const canvas = $("camp-canvas");
    if (!campRenderer) {
      campRenderer = window.BCR_RENDERER.create(canvas, function (spotId) {
        if (!run || run.ended) return;
        selectCampSite(spotId);
      });
    }
    campRenderer.start(function () { return run; });
  }

  function selectCampSite(spotId) {
    const spot = ENV.terrainSpots.find(function (s) { return s.id === spotId; });
    if (!spot) return;
    const changing = run.siteId && run.siteId !== spotId;
    if (changing && run.shelter) {
      run.shelter = null;
      run.fireFuel = 0;
      addLog("Relocated camp to " + spot.name + " (previous shelter & fire left behind).", "warn");
    } else if (!changing) {
      addLog("Selected camp site: " + spot.name + " (" + spot.rating + ").", "good");
    }
    run.siteId = spotId;
    if (!run.inspectedSites) run.inspectedSites = [];
    if (run.inspectedSites.indexOf(spotId) === -1) run.inspectedSites.push(spotId);
    AUDIO.click();
    updateCampUI();
    renderPillarPanel();
  }

  function advanceTime(minutes) {
    if (!run) return;
    const hrs = minutes / 60;
    run.hour += hrs;
    run.elapsedHours += hrs;
    while (run.hour >= 24) {
      run.hour -= 24;
      run.day += 1;
    }
  }

  // ---------- REAL-TIME SIMULATION LOOP ----------
  function startSimLoop() {
    stopSimLoop();
    simTimer = window.setInterval(function () {
      if (!run || run.ended || run.paused) return;
      simTick();
    }, 1000);
  }

  function stopSimLoop() {
    if (simTimer) {
      window.clearInterval(simTimer);
      simTimer = null;
    }
  }

  function simTick() {
    const mult = run.speed; // 1x or 2x
    advanceTime(10 * mult);

    const temp = currentTemp(run);
    const spot = run.siteId ? ENV.terrainSpots.find(function (s) { return s.id === run.siteId; }) : null;
    const shelterObj = run.shelter ? ENV.shelters.find(function (s) { return s.id === run.shelter; }) : null;

    // Optional shifting weather in Free Survive & Challenge 6
    if (run.shiftWeather && Math.floor(run.elapsedHours * 10) % 45 === 0 && run.elapsedHours > 1.5) {
      const states = ["clear", "breezy", "squall"];
      const next = states[(states.indexOf(run.weather) + 1) % states.length];
      if (next !== run.weather) {
        run.weather = next;
        addLog("Weather shift: " + weatherLabel(run.weather) + " moving across the ridge.", next === "squall" ? "warn" : "");
      }
    }

    // Fire fuel burn
    if (run.fireFuel > 0) {
      const windMult = (spot ? spot.windFactor : 1) * (run.weather === "squall" ? 1.35 : 1);
      run.fireFuel = clamp(run.fireFuel - 1.7 * mult * windMult, 0, 100);
      if (run.fireFuel === 0) {
        addLog("Your campfire burned down to cold ash.", "warn");
      }
    }

    // Warmth drain / recovery
    let warmthDelta = -1.1;
    if (temp < 36) warmthDelta -= (36 - temp) * 0.11;
    if (run.weather === "squall") warmthDelta -= shelterObj ? (1 - shelterObj.rainBlock) * 2.4 : 2.1;
    if (shelterObj) warmthDelta += shelterObj.warmthBonus * 0.14;
    if (run.fireFuel > 0) warmthDelta += 2.35;
    run.warmth = clamp(run.warmth + warmthDelta * mult, 0, 100);

    // Hydration & Energy drain
    run.hydration = clamp(run.hydration - 0.85 * mult, 0, 100);
    run.energy = clamp(run.energy - 0.65 * mult, 0, 100);

    // Medical condition triggers
    if (!run.activeCondition) {
      if (run.warmth < 34) {
        triggerCondition("hypothermia");
      } else if (run.hydration < 28) {
        triggerCondition("dehydration");
      } else if (spot && spot.hazard === "widowmaker" && run.weather === "squall" && Math.random() < 0.08) {
        triggerCondition("laceration");
        addLog("A dead limb snapped overhead in the squall!", "warn");
      }
    }

    // Health changes
    let healthDelta = 0;
    if (run.activeCondition) {
      const ev = ENV.firstAidEvents[run.activeCondition];
      healthDelta -= (ev ? ev.healthDrain : 1.5);
    }
    if (run.warmth <= 12) healthDelta -= 2.2;
    if (run.hydration <= 10) healthDelta -= 2.0;
    if (run.energy <= 8) healthDelta -= 1.0;
    if (!run.activeCondition && run.warmth >= 55 && run.hydration >= 50 && run.energy >= 45) {
      healthDelta += 0.6;
    }
    run.health = clamp(run.health + healthDelta * mult, 0, 100);

    // Smoke signal & SAR sweep timers
    if (run.smokeSignalTimer > 0) run.smokeSignalTimer = Math.max(0, run.smokeSignalTimer - 1);
    if (run.sarSweepTimer > 0) {
      run.sarSweepTimer -= 1;
      if (run.sarSweepTimer === 0) addLog("SAR aircraft passed over the far ridge.", "");
    } else {
      run.nextSweepIn -= 1;
      if (run.nextSweepIn <= 0 && isDaylight(run.hour)) {
        run.sarSweepTimer = 18;
        run.nextSweepIn = 42;
        AUDIO.alert();
        addLog("✈️ SAR aircraft spotted overhead! Open Rescue tab to signal now!", "good");
      }
    }

    // Check win / lose
    if (run.health <= 0) {
      finishRun(false, "Your health dropped to zero in the Colorado backcountry.");
      return;
    }
    if (run.mode === "challenge" && run.challenge && run.challenge.winCheck(run)) {
      finishRun(true, "Challenge complete: " + run.challenge.name + "!");
      return;
    }
    if (run.mode === "free" && (run.rescueProgress >= 100 || run.selfRescued)) {
      finishRun(true, run.selfRescued ? "Navigated safely back to the trailhead!" : "Search & Rescue located your signal!");
      return;
    }

    updateCampUI();
  }

  function triggerCondition(id) {
    if (!run || run.activeCondition) return;
    run.activeCondition = id;
    const ev = ENV.firstAidEvents[id];
    AUDIO.alert();
    addLog("🩹 Medical Alert: " + ev.title + " — open First Aid to treat!", "warn");
    updateCampUI();
    renderPillarPanel();
  }

  // ---------- MIKE'S CONTEXTUAL FIELD TIPS ----------
  function getMikeTip() {
    if (!run) return "";
    if (!run.siteId) return "Click a terrain pin on the mountain map first. The Sheltered Pine Bench avoids cold creek sinks and overhead widowmakers.";
    if (run.activeCondition) return "Handle your " + ENV.firstAidEvents[run.activeCondition].title + " right away—click 'Treat Now' for a field-care decision.";
    if (!run.shelter) return "Get your shelter pitched before sundown—Colorado Fall frost drops fast once the sun dips behind the ridge.";
    if (run.fireFuel <= 0) return "Open the Fire tab to pick dry pine fatwood tinder and ignite your campfire for warmth and boiling water.";
    if (run.hydration < 48) return "Hydration is dipping. Boil creek water in a metal pot or use a squeeze filter—skip untreated water to avoid Giardia.";
    if (run.sarSweepTimer > 0) return "SAR aircraft is overhead! Hit the Rescue tab and signal with whistle/mirror, smoke, or your bright tarp.";
    if (run.fireFuel < 28) return "Your campfire is getting low—stoke it with fresh firewood before it dies out.";
    const sp = ENV.terrainSpots.find(function (s) { return s.id === run.siteId; });
    return sp ? sp.mikeTip : "Keep Warmth, Hydration, and Fire Fuel steady while working toward rescue.";
  }

  function renderActiveCampStrip() {
    const el = $("active-camp-strip");
    if (!el || !run) return;
    const items = [];
    const ph = function (k) { return photoByKey(k).src; };
    const spot = run.siteId ? ENV.terrainSpots.find(function (s) { return s.id === run.siteId; }) : null;
    if (!spot) { el.classList.add("hidden"); el.innerHTML = ""; return; }
    if (run.shelter) {
      const sh = ENV.shelters.find(function (s) { return s.id === run.shelter; });
      if (sh) items.push({ photo: sh.photo, label: sh.shortLabel || sh.name, title: sh.name + " built at " + spot.name, tab: "shelter" });
    }
    if (run.fireFuel > 0) {
      items.push({ photo: ph("fireLay"), label: "Fire " + Math.round(run.fireFuel) + "%", title: "Campfire burning — " + Math.round(run.fireFuel) + "% fuel", tab: "fire", live: true });
    } else if (run.fireLitEver) {
      items.push({ photo: ph("fireLay"), label: "Fire out", title: "Campfire burned out — stoke or relight", tab: "fire", dim: true });
    }
    if (run.safeWaters > 0) items.push({ photo: ph("waterBoil"), label: "Safe water ×" + run.safeWaters, title: "Safe purified water secured " + run.safeWaters + "×", tab: "water" });
    if (run.foodsHarvested > 0) items.push({ photo: ph("forage"), label: "Food ×" + run.foodsHarvested, title: "Food harvested " + run.foodsHarvested + "×", tab: "food" });
    if (run.treatedConditions > 0) items.push({ photo: ph("firstAid"), label: "Treated ×" + run.treatedConditions, title: "Field care completed " + run.treatedConditions + "×", tab: "firstaid" });
    if (run.rescueProgress > 0) items.push({ photo: ph("rescueNav"), label: "Signal " + Math.round(run.rescueProgress) + "%", title: "Rescue readiness " + Math.round(run.rescueProgress) + "%", tab: "rescue" });
    el.classList.remove("hidden");
    el.innerHTML = '<span class="acs-title">▲ Active Camp<small>' + esc(spot.shortName) + '</small></span>' +
      (items.length ? items.map(function (it) {
        return '<button type="button" class="acs-badge' + (it.live ? " live" : "") + (it.dim ? " dim" : "") + '" data-acs-tab="' + it.tab + '" title="' + esc(it.title) + '">' +
          '<img src="' + esc(it.photo) + '" alt="" width="96" height="54" decoding="async" />' +
          (it.live ? '<span class="acs-flame" aria-hidden="true"></span>' : "") +
          '<span class="acs-label">' + esc(it.label) + '</span></button>';
      }).join("") : '<span class="acs-empty">Build shelter &amp; fire to set up camp</span>');
    el.querySelectorAll("[data-acs-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!run) return;
        AUDIO.click();
        run.activeTab = b.dataset.acsTab;
        renderPillarPanel();
      });
    });
  }

  // ---------- UPDATE CAMP HUD & METERS ----------
  function updateCampUI() {
    if (!run) return;
    $("hud-scenario").textContent = run.title;
    $("hud-clock").textContent = formatClock(run.day, run.hour);
    $("hud-temp").textContent = currentTemp(run) + "°F";
    $("hud-weather").textContent = weatherLabel(run.weather);

    const pBtn = $("btn-pause");
    pBtn.textContent = run.paused ? "▶ Resume" : "⏸ Pause";
    $("btn-speed").textContent = run.speed + "× Speed";
    $("btn-mike-toggle").textContent = run.mikeTips ? "🧢 Tips: On" : "🧢 Tips: Off";
    $("mike-tip-bar").classList.toggle("hidden", !run.mikeTips);
    $("mike-tip-text").textContent = getMikeTip();

    $("camp-goal-progress").textContent = run.challenge
      ? run.challenge.progressText(run)
      : "Survive & practice all 6 pillars — Reach 100% Rescue Signal or Compass Self-Rescue to finish.";

    $("sar-sweep-pill").classList.toggle("hidden", run.sarSweepTimer <= 0);
    $("site-picker-hint").classList.toggle("hidden", !!run.siteId);

    // Site strip
    const sp = run.siteId ? ENV.terrainSpots.find(function (s) { return s.id === run.siteId; }) : null;
    $("site-info-strip").innerHTML = sp
      ? `<strong>📍 ${sp.name}</strong> (${sp.rating}) · <em>Pros:</em> ${sp.pros} · <em>Watch:</em> ${sp.cons}`
      : `<strong>No camp site selected yet.</strong> Click any pin on the mountain map above (Pine Bench, Aspen Clearing, Creek Bottom, Dead Timber, or Rocky Ridge).`;

    // Meters
    function setMeter(id, val, label) {
      const pct = Math.round(clamp(val, 0, 100));
      $("val-" + id).textContent = label || (pct + "%");
      $("bar-" + id).style.width = pct + "%";
      const card = document.querySelector('[data-meter="' + id + '"]');
      if (card) card.classList.toggle("low", (id !== "fire" && id !== "rescue") && pct < 35);
    }
    setMeter("warmth", run.warmth);
    setMeter("hydration", run.hydration);
    setMeter("energy", run.energy);
    setMeter("health", run.health);
    setMeter("fire", run.fireFuel, run.fireFuel > 0 ? Math.round(run.fireFuel) + "%" : "Out");
    setMeter("rescue", run.rescueProgress);

    // Active condition banner
    const alertBox = $("condition-alert");
    if (run.activeCondition) {
      const ev = ENV.firstAidEvents[run.activeCondition];
      $("condition-title").textContent = ev.title;
      $("condition-symptom").textContent = ev.symptom;
      alertBox.classList.remove("hidden");
    } else {
      alertBox.classList.add("hidden");
    }

    renderActiveCampStrip();

    // Packed kit chips
    $("camp-kit-chips").innerHTML = run.kit.map(function (id) {
      const t = ENV.tools.find(function (x) { return x.id === id; });
      return '<span class="kit-mini-chip">' + (t ? t.shortName : id) + '</span>';
    }).join("");
  }

  // ---------- PILLAR ACTION PANELS ----------
  function renderPillarPanel() {
    if (!run) return;
    document.querySelectorAll(".ptab").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === run.activeTab);
    });

    const panel = $("pillar-panel");
    if (!run.siteId) {
      panel.innerHTML = `
        <div class="action-card">
          <div class="action-head"><strong>Choose Your Camp Site First</strong></div>
          <p class="action-desc">Click one of the five terrain pins on the Colorado mountain canvas (or quick-pick below) before pitching camp.</p>
          <div class="pill-group" style="margin-top:6px">
            ${ENV.terrainSpots.map(function (s) {
              return '<button class="btn btn-ghost btn-sm" data-pick-site="' + s.id + '">' + s.shortName + ' (' + s.rating + ')</button>';
            }).join("")}
          </div>
        </div>
      `;
      panel.querySelectorAll("[data-pick-site]").forEach(function (b) {
        b.addEventListener("click", function () { selectCampSite(b.dataset.pickSite); });
      });
      return;
    }

    if (run.activeTab === "shelter") {
      panel.innerHTML = ENV.shelters.map(function (sh) {
        const missing = sh.requires.filter(function (id) { return !hasTool(id); });
        const hasBonus = sh.bonusTools.some(hasTool);
        const isBuilt = run.shelter === sh.id;
        const cost = hasBonus ? Math.max(4, sh.energyCost - 5) : sh.energyCost;
        return `
          <div class="action-card has-thumb">
            ${photoThumb(sh)}
            <div class="action-head">
              <strong>${sh.name} ${isBuilt ? "✓ Built" : ""}</strong>
              <span class="action-meta">-${cost} Energy · ${sh.timeMin}m</span>
            </div>
            <p class="action-desc">${sh.desc}</p>
            <button class="btn ${isBuilt ? "btn-ghost" : "btn-primary"} btn-sm" data-build-shelter="${sh.id}" ${missing.length || isBuilt ? "disabled" : ""}>
              ${isBuilt ? "Active Shelter" : missing.length ? "Requires: " + missing.join(", ") : "Build " + sh.name}
            </button>
          </div>
        `;
      }).join("");
      panel.querySelectorAll("[data-build-shelter]").forEach(function (b) {
        b.addEventListener("click", function () { buildShelter(b.dataset.buildShelter); });
      });
    } else if (run.activeTab === "fire") {
      const fireOn = run.fireFuel > 0;
      panel.innerHTML = `
        <div class="action-card has-thumb">
          ${photoThumb({ photo: photoByKey("fireLay").src, photoCaption: photoByKey("fireLay").caption, name: "Fire lay" })}
          <div class="action-head">
            <strong>${fireOn ? "Campfire Burning (" + Math.round(run.fireFuel) + "%)" : "Ignite Campfire (Mini-Game)"}</strong>
            <span class="action-meta">${hasTool("ferro") ? "Ferro Rod Ready" : "Friction Fire"}</span>
          </div>
          <p class="action-desc">Select dry tinder, strike sparks in the ember zone, and feed steady airflow to catch flame. Keeps you warm, boils water, cooks food, and fuels smoke signals.</p>
          <button class="btn btn-primary btn-sm" id="btn-open-fire-game" ${fireOn ? "disabled" : ""}>
            ${fireOn ? "🔥 Fire Already Lit" : "🔥 Start Fire Mini-Game"}
          </button>
        </div>
        <div class="action-card">
          <div class="action-head">
            <strong>Stoke Fire with Fuelwood</strong>
            <span class="action-meta">${hasTool("saw") ? "+45% Fuel (Saw Bonus)" : "+32% Fuel"}</span>
          </div>
          <p class="action-desc">Gather deadfall branches to keep your fire burning through the cold mountain night.</p>
          <button class="btn btn-secondary btn-sm" id="btn-stoke-fire" ${!fireOn ? "disabled" : ""}>🪵 Gather &amp; Stoke Fire</button>
        </div>
      `;
      const fg = $("btn-open-fire-game");
      if (fg) fg.addEventListener("click", openFireMiniGame);
      const sf = $("btn-stoke-fire");
      if (sf) sf.addEventListener("click", stokeFire);
    } else if (run.activeTab === "water") {
      panel.innerHTML = ENV.waterMethods.map(function (wm) {
        const missing = wm.requires.filter(function (id) { return !hasTool(id); });
        const noFire = wm.needsFire && run.fireFuel <= 0;
        const disabled = missing.length > 0 || noFire;
        let btnLabel = wm.name;
        if (missing.length) btnLabel = "Requires: " + missing.join(", ");
        else if (noFire) btnLabel = "Needs Active Campfire";
        return `
          <div class="action-card has-thumb">
            ${photoThumb(wm)}
            <div class="action-head">
              <strong>${wm.name}</strong>
              <span class="action-meta">+${wm.hydrationGain}% Hydr · ${wm.safe ? "100% Safe" : "⚠ Giardia Risk"}</span>
            </div>
            <p class="action-desc">${wm.desc}</p>
            <button class="btn ${wm.safe ? "btn-primary" : "btn-ghost"} btn-sm" data-water="${wm.id}" ${disabled ? "disabled" : ""}>${btnLabel}</button>
          </div>
        `;
      }).join("");
      panel.querySelectorAll("[data-water]").forEach(function (b) {
        b.addEventListener("click", function () { doWater(b.dataset.water); });
      });
    } else if (run.activeTab === "food") {
      panel.innerHTML = ENV.foods.map(function (fd) {
        const missing = fd.requires.filter(function (id) { return !hasTool(id); });
        const canCook = run.fireFuel > 0;
        const totalEnergy = fd.energyGain + (canCook && fd.cookedBonus ? fd.cookedBonus : 0);
        return `
          <div class="action-card has-thumb">
            ${photoThumb(fd)}
            <div class="action-head">
              <strong>${fd.name}</strong>
              <span class="action-meta">+${totalEnergy}% Energy${canCook && fd.firePotWarmthBonus && hasTool("pot") ? " · +Hot Tea Warmth" : ""}</span>
            </div>
            <p class="action-desc">${fd.desc}</p>
            <button class="btn btn-primary btn-sm" data-food="${fd.id}" ${missing.length ? "disabled" : ""}>
              ${missing.length ? "Requires: " + missing.join(", ") : "Harvest &amp; Eat"}
            </button>
          </div>
        `;
      }).join("");
      panel.querySelectorAll("[data-food]").forEach(function (b) {
        b.addEventListener("click", function () { doFood(b.dataset.food); });
      });
    } else if (run.activeTab === "firstaid") {
      const ev = run.activeCondition ? ENV.firstAidEvents[run.activeCondition] : null;
      panel.innerHTML = `
        <div class="action-card has-thumb">
          ${photoThumb({ photo: photoByKey("firstAid").src, photoCaption: photoByKey("firstAid").caption, name: "Field first aid" })}
          <div class="action-head">
            <strong>${ev ? "🩹 Active: " + ev.title : "✅ No Active Injuries"}</strong>
            <span class="action-meta">${hasTool("firstaid") ? "First-Aid Kit Equipped" : "Improvised Care"}</span>
          </div>
          <p class="action-desc">${ev ? ev.symptom : "Keep Warmth above 35%, Hydration above 30%, and avoid widowmakers to stay healthy."}</p>
          ${ev ? '<button class="btn btn-danger btn-sm" id="btn-panel-treat">Open Field-Care Decision</button>' : ''}
        </div>
        <div class="action-card">
          <div class="action-head">
            <strong>Rest &amp; Recover at Camp</strong>
            <span class="action-meta">+18% Energy · +Warmth if Fire</span>
          </div>
          <p class="action-desc">Take 30 minutes to rest inside your shelter and conserve body heat.</p>
          <button class="btn btn-secondary btn-sm" id="btn-camp-rest">🏕️ Rest 30 Minutes</button>
        </div>
      `;
      const pt = $("btn-panel-treat");
      if (pt) pt.addEventListener("click", openFirstAidModal);
      const rs = $("btn-camp-rest");
      if (rs) rs.addEventListener("click", doRest);
    } else if (run.activeTab === "rescue") {
      const dayOk = isDaylight(run.hour);
      const navBlockers = [];
      if (!dayOk) navBlockers.push("Needs Daylight");
      if (run.warmth < 45) navBlockers.push("Warmth ≥ 45%");
      if (run.hydration < 40) navBlockers.push("Hydration ≥ 40%");
      if (run.activeCondition === "sprained-ankle") navBlockers.push("Ankle Injured (STOP Rule)");

      const sigHtml = ENV.signalMethods.map(function (sm) {
        const missing = sm.requires.filter(function (id) { return !hasTool(id); });
        const noFire = sm.needsFire && run.fireFuel <= 0;
        const noDay = sm.needsDaylight && !dayOk;
        const dis = missing.length > 0 || noFire || noDay;
        let lbl = "Send Signal";
        if (missing.length) lbl = "Requires: " + missing.join(", ");
        else if (noFire) lbl = "Needs Active Fire";
        else if (noDay) lbl = "Daylight Only";
        else if (run.sarSweepTimer > 0 && sm.sweepBonus) lbl = "✈️ SIGNAL AIRCRAFT (+" + (sm.rescueGain + sm.sweepBonus) + "%)";
        return `
          <div class="action-card has-thumb">
            ${photoThumb(sm)}
            <div class="action-head">
              <strong>${sm.name}</strong>
              <span class="action-meta">+${sm.rescueGain}% Rescue</span>
            </div>
            <p class="action-desc">${sm.desc}</p>
            <button class="btn btn-primary btn-sm" data-signal="${sm.id}" ${dis ? "disabled" : ""}>${lbl}</button>
          </div>
        `;
      }).join("");

      panel.innerHTML = sigHtml + `
        <div class="action-card has-thumb">
          ${photoThumb({ photo: photoByKey("rescueNav").src, photoCaption: photoByKey("rescueNav").caption, name: "Compass navigation" })}
          <div class="action-head">
            <strong>🧭 Find Your Way Home (Compass Nav)</strong>
            <span class="action-meta">${hasTool("compass") ? "Compass Equipped" : "Sun &amp; Terrain Only"}</span>
          </div>
          <p class="action-desc">Read Colorado ridge &amp; drainage clues and align the bearing back to the Trailhead for self-rescue.</p>
          <button class="btn btn-secondary btn-sm" id="btn-open-compass" ${navBlockers.length ? "disabled" : ""}>
            ${navBlockers.length ? "Locked: " + navBlockers.join(", ") : "🧭 Open Compass Navigation"}
          </button>
        </div>
      `;

      panel.querySelectorAll("[data-signal]").forEach(function (b) {
        b.addEventListener("click", function () { doSignal(b.dataset.signal); });
      });
      const oc = $("btn-open-compass");
      if (oc) oc.addEventListener("click", openCompassModal);
    }
  }

  // ---------- SURVIVAL ACTIONS ----------
  function buildShelter(shelterId) {
    const sh = ENV.shelters.find(function (s) { return s.id === shelterId; });
    if (!sh || !run) return;
    const hasBonus = sh.bonusTools.some(hasTool);
    const cost = hasBonus ? Math.max(4, sh.energyCost - 5) : sh.energyCost;
    run.shelter = sh.id;
    run.energy = clamp(run.energy - cost, 0, 100);
    run.warmth = clamp(run.warmth + Math.round(sh.warmthBonus * 0.8), 0, 100);
    advanceTime(sh.timeMin);
    AUDIO.chop();
    addLog("Built " + sh.name + " at your camp site (+" + sh.protection + "% protection).", "good");
    // Small chance of minor cut if building natural shelter without knife/saw
    if ((sh.id === "lean-to" || sh.id === "debris-hut") && !hasTool("knife") && !hasTool("saw") && !run.activeCondition && Math.random() < 0.25) {
      triggerCondition("laceration");
    }
    updateCampUI();
    renderPillarPanel();
  }

  function stokeFire() {
    if (!run || run.fireFuel <= 0) return;
    const spot = ENV.terrainSpots.find(function (s) { return s.id === run.siteId; });
    const bonus = (hasTool("saw") ? 45 : 32) * (spot ? spot.firewoodBonus : 1);
    run.fireFuel = clamp(run.fireFuel + bonus, 0, 100);
    run.energy = clamp(run.energy - (hasTool("saw") ? 5 : 9), 0, 100);
    run.warmth = clamp(run.warmth + 6, 0, 100);
    advanceTime(15);
    AUDIO.chop();
    addLog("Stoked campfire with dry deadfall (Fire Fuel: " + Math.round(run.fireFuel) + "%).", "good");
    updateCampUI();
    renderPillarPanel();
  }

  function doWater(methodId) {
    const wm = ENV.waterMethods.find(function (w) { return w.id === methodId; });
    if (!wm || !run) return;
    run.hydration = clamp(run.hydration + wm.hydrationGain, 0, 100);
    run.warmth = clamp(run.warmth + wm.warmthGain, 0, 100);
    run.energy = clamp(run.energy - wm.energyCost, 0, 100);
    advanceTime(wm.timeMin);
    AUDIO.splash();
    if (wm.safe) {
      run.safeWaters += 1;
      if (run.earnedBadges.indexOf("clean-water") === -1) run.earnedBadges.push("clean-water");
      addLog("Purified safe drinking water via " + wm.name + " (+" + wm.hydrationGain + "% Hydration).", "good");
    } else {
      run.untreatedWaters += 1;
      addLog("Drank untreated creek water—risky!", "warn");
      if (!run.activeCondition && Math.random() < wm.illnessChance) {
        triggerCondition("giardia");
      }
    }
    updateCampUI();
    renderPillarPanel();
  }

  function doFood(foodId) {
    const fd = ENV.foods.find(function (f) { return f.id === foodId; });
    if (!fd || !run) return;
    const canCook = run.fireFuel > 0;
    const gainE = fd.energyGain + (canCook && fd.cookedBonus ? fd.cookedBonus : 0);
    const gainW = fd.warmthGain + (canCook && fd.firePotWarmthBonus && hasTool("pot") ? fd.firePotWarmthBonus : 0);
    run.energy = clamp(run.energy - fd.energyCost + gainE, 0, 100);
    run.warmth = clamp(run.warmth + gainW, 0, 100);
    if (fd.hydrationGain) run.hydration = clamp(run.hydration + fd.hydrationGain, 0, 100);
    run.foodsHarvested += 1;
    advanceTime(fd.timeMin);
    AUDIO.heal();
    addLog("Harvested " + fd.name + " (+" + gainE + "% Energy" + (gainW > 4 ? ", +" + gainW + "% Warmth" : "") + ").", "good");
    updateCampUI();
    renderPillarPanel();
  }

  function doRest() {
    if (!run) return;
    run.energy = clamp(run.energy + 18, 0, 100);
    if (run.fireFuel > 0) run.warmth = clamp(run.warmth + 10, 0, 100);
    advanceTime(30);
    AUDIO.click();
    addLog("Rested 30 minutes at camp (+18% Energy).", "");
    updateCampUI();
    renderPillarPanel();
  }

  function doSignal(sigId) {
    const sm = ENV.signalMethods.find(function (s) { return s.id === sigId; });
    if (!sm || !run) return;
    const spot = ENV.terrainSpots.find(function (s) { return s.id === run.siteId; });
    let gain = sm.rescueGain * (spot ? spot.signalBonus : 1);
    if (run.sarSweepTimer > 0 && sm.sweepBonus) gain += sm.sweepBonus;
    gain = Math.round(gain);
    run.rescueProgress = clamp(run.rescueProgress + gain, 0, 100);
    run.energy = clamp(run.energy - sm.energyCost, 0, 100);
    if (sm.id === "smoke-signal") run.smokeSignalTimer = 18;
    if (sm.id === "tarp-meadow") run.tarpSignalActive = true;
    advanceTime(sm.timeMin);
    AUDIO.whistle();
    addLog("Sent " + sm.name + " (+" + gain + "% Rescue Readiness → " + Math.round(run.rescueProgress) + "%).", "good");

    if (run.rescueProgress >= 100) {
      if (run.earnedBadges.indexOf("stop-rescue") === -1) run.earnedBadges.push("stop-rescue");
      if (run.mode === "free" || (run.challenge && run.challenge.winCheck(run))) {
        finishRun(true, "Search & Rescue spotted your signal and reached your camp!");
        return;
      }
    }
    updateCampUI();
    renderPillarPanel();
  }

  // ---------- MODAL HELPERS (Auto-Pause!) ----------
  function openModal(html) {
    const alreadyOpen = !$("modal-backdrop").classList.contains("hidden");
    if (run && !alreadyOpen) {
      modalPausedBackup = run.paused;
      run.paused = true;
      updateCampUI();
    }
    $("modal-card").innerHTML = html;
    $("modal-backdrop").classList.remove("hidden");
  }

  function closeModal() {
    if (fireAnimId) {
      window.cancelAnimationFrame(fireAnimId);
      fireAnimId = null;
    }
    $("modal-backdrop").classList.add("hidden");
    $("modal-card").innerHTML = "";
    if (run && !run.ended) {
      run.paused = modalPausedBackup;
      updateCampUI();
      renderPillarPanel();
    }
  }

  // ---------- HANDS-ON FIRE SPARK & AIRFLOW MINI-GAME ----------
  function openFireMiniGame() {
    if (!run) return;
    let chosenTinder = ENV.tinders[0].id;
    let phase = "tinder"; // tinder -> spark -> airflow -> done
    let cursor = 10;
    let dir = 1;
    let ignition = 0;

    function getSweetZone() {
      const tObj = ENV.tinders.find(function (t) { return t.id === chosenTinder; });
      let width = 26 * (tObj ? tObj.catchBonus : 1);
      if (hasTool("ferro")) width += 10;
      if (hasTool("knife")) width += 6;
      if (run.weather === "squall") width *= (tObj ? tObj.rainResist : 0.6);
      width = clamp(Math.round(width), 14, 48);
      const start = Math.round(50 - width / 2);
      return { start: start, width: width };
    }

    function renderFireModal() {
      const z = getSweetZone();
      if (phase === "tinder") {
        openModal(`
          <div class="modal-head">
            <h3>🔥 Step 1: Select Your Tinder</h3>
            <button class="btn btn-ghost btn-sm" id="modal-close">✕ Cancel</button>
          </div>
          ${photoBanner(photoByKey("fireLay").src, photoByKey("fireLay").caption)}
          <p>Weather is <strong>${weatherLabel(run.weather)}</strong>. Tool: <strong>${hasTool("ferro") ? "Ferro Rod" : "Improvised Friction"}</strong>. Good dry tinder widens your ember sweet-spot.</p>
          <div class="tinder-options">
            ${ENV.tinders.map(function (td) {
              return `
                <button class="tinder-btn ${td.id === chosenTinder ? "active" : ""}" data-tinder="${td.id}">
                  <strong>${td.name}</strong>
                  <small>${td.tip}</small>
                </button>
              `;
            }).join("")}
          </div>
          <button class="btn btn-primary" style="width:100%" id="btn-begin-spark">Strike Sparks →</button>
        `);
        $("modal-close").addEventListener("click", closeModal);
        document.querySelectorAll("[data-tinder]").forEach(function (b) {
          b.addEventListener("click", function () {
            AUDIO.click();
            chosenTinder = b.dataset.tinder;
            renderFireModal();
          });
        });
        $("btn-begin-spark").addEventListener("click", function () {
          AUDIO.click();
          phase = "spark";
          ignition = 0;
          renderFireModal();
        });
        return;
      }

      // Interactive Spark & Airflow phase
      openModal(`
        <div class="modal-head">
          <h3>🔥 Step 2: Spark &amp; Airflow</h3>
          <button class="btn btn-ghost btn-sm" id="modal-close">✕ Cancel</button>
        </div>
        ${photoBanner(photoByKey("fireLay").src, photoByKey("fireLay").caption)}
        <p id="fire-instr">Tap <strong>Strike Spark</strong> when the white bar crosses the golden ember zone (until 55%), then pulse <strong>Blow Airflow</strong> to catch full flame!</p>
        <div class="fire-track">
          <div class="fire-sweet-zone" style="left:${z.start}%;width:${z.width}%"></div>
          <div id="fire-cursor" class="fire-cursor" style="left:${cursor}%"></div>
        </div>
        <div class="meter-top"><span>Ignition Progress</span><strong id="fire-pct">${Math.round(ignition)}%</strong></div>
        <div class="progress-bar-lg"><div id="fire-prog-fill" style="width:${ignition}%"></div></div>
        <div style="display:flex;gap:10px;margin-top:12px">
          <button class="btn btn-primary btn-lg" style="flex:1" id="btn-fire-action">⚡ Strike Spark</button>
        </div>
        <div id="fire-feedback" class="feedback-box ok hidden"></div>
      `);

      $("modal-close").addEventListener("click", closeModal);

      function stepCursor() {
        const spd = phase === "airflow" ? 1.15 : 1.55;
        cursor += dir * spd;
        if (cursor >= 95) { cursor = 95; dir = -1; }
        if (cursor <= 2) { cursor = 2; dir = 1; }
        const el = $("fire-cursor");
        if (el) el.style.left = cursor.toFixed(1) + "%";
        fireAnimId = window.requestAnimationFrame(stepCursor);
      }
      fireAnimId = window.requestAnimationFrame(stepCursor);

      $("btn-fire-action").addEventListener("click", function () {
        const inZone = cursor >= z.start && cursor <= (z.start + z.width);
        const fb = $("fire-feedback");
        if (inZone) {
          AUDIO.spark();
          ignition = clamp(ignition + (phase === "spark" ? 28 : 26), 0, 100);
          fb.className = "feedback-box ok";
          fb.textContent = phase === "spark" ? "Hot spark caught the tinder!" : "Steady oxygen—flames rising!";
          fb.classList.remove("hidden");
        } else {
          AUDIO.click();
          ignition = clamp(ignition - 6, 0, 100);
          fb.className = "feedback-box bad";
          fb.textContent = "Missed the sweet spot—time your tap inside the golden band.";
          fb.classList.remove("hidden");
        }

        if (ignition >= 55 && phase === "spark") {
          phase = "airflow";
          $("btn-fire-action").textContent = "💨 Blow Airflow";
          $("fire-instr").innerHTML = "Ember glowing! Now tap <strong>Blow Airflow</strong> inside the golden band to fan it into flame!";
        }

        $("fire-pct").textContent = Math.round(ignition) + "%";
        $("fire-prog-fill").style.width = Math.round(ignition) + "%";

        if (ignition >= 100) {
          AUDIO.fireCatch();
          run.fireFuel = 85;
          run.fireLitEver = true;
          run.warmth = clamp(run.warmth + 10, 0, 100);
          run.energy = clamp(run.energy - (hasTool("ferro") ? 6 : 14), 0, 100);
          advanceTime(20);
          if (run.earnedBadges.indexOf("first-fire") === -1) run.earnedBadges.push("first-fire");
          addLog("🔥 Campfire ignited! Warmth is climbing and you can boil water or cook.", "good");
          closeModal();
        }
      });
    }

    renderFireModal();
  }

  // ---------- FIRST-AID FIELD-CARE DECISION MODAL ----------
  function openFirstAidModal() {
    if (!run || !run.activeCondition) return;
    const ev = ENV.firstAidEvents[run.activeCondition];
    if (!ev) return;

    // Deterministic shuffle per condition so correct answer isn't always first
    const choices = ev.choices.slice().sort(function (a, b) { return a.label.localeCompare(b.label); });

    openModal(`
      <div class="modal-head">
        <h3>🩹 Field Care: ${ev.title}</h3>
        <button class="btn btn-ghost btn-sm" id="modal-close">✕ Close</button>
      </div>
      ${photoBanner(photoByKey("firstAid").src, photoByKey("firstAid").caption)}
      <p><strong>Symptoms:</strong> ${ev.symptom}</p>
      <p><strong>Equipment:</strong> ${hasTool("firstaid") ? "✓ Backcountry First-Aid Kit equipped (+bonus recovery)" : "Improvised Care (still works if you choose the right procedure)"}</p>
      <div id="fa-choices">
        ${choices.map(function (c) {
          return '<button class="fa-choice" data-fa-choice="' + c.id + '">' + c.label + '</button>';
        }).join("")}
      </div>
      <div id="fa-feedback" class="feedback-box hidden"></div>
      <button id="fa-done-btn" class="btn btn-primary hidden" style="width:100%;margin-top:12px">Return to Camp</button>
    `);

    $("modal-close").addEventListener("click", closeModal);
    $("fa-done-btn").addEventListener("click", closeModal);

    document.querySelectorAll("[data-fa-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const chosen = choices.find(function (c) { return c.id === btn.dataset.faChoice; });
        const fb = $("fa-feedback");
        if (chosen.correct) {
          AUDIO.heal();
          const kitBonus = hasTool("firstaid") ? 18 : 10;
          run.health = clamp(run.health + kitBonus, 0, 100);
          if (ev.id === "hypothermia") run.warmth = clamp(run.warmth + 18, 0, 100);
          if (ev.id === "dehydration") run.hydration = clamp(run.hydration + 16, 0, 100);
          run.activeCondition = null;
          run.treatedConditions += 1;
          advanceTime(20);
          if (run.earnedBadges.indexOf("field-medic") === -1) run.earnedBadges.push("field-medic");
          addLog("🩹 Treated " + ev.title + " properly (+" + kitBonus + "% Health).", "good");

          fb.className = "feedback-box ok";
          fb.textContent = "✓ " + chosen.feedback;
          fb.classList.remove("hidden");
          $("fa-choices").classList.add("hidden");
          $("fa-done-btn").classList.remove("hidden");
        } else {
          AUDIO.alert();
          run.wrongTreatments += 1;
          run.health = clamp(run.health - 6, 1, 100);
          fb.className = "feedback-box bad";
          fb.textContent = "✗ " + chosen.feedback + " (-6% Health — try another approach.)";
          fb.classList.remove("hidden");
        }
      });
    });
  }

  // ---------- COMPASS & LANDMARK NAVIGATION MODAL ----------
  function openCompassModal() {
    if (!run) return;
    const scenario = ENV.navScenarios[Math.floor(Math.random() * ENV.navScenarios.length)];
    let bearing = 0;
    const dirs = [
      { l: "N (0°)", d: 0 }, { l: "NE (45°)", d: 45 }, { l: "E (90°)", d: 90 }, { l: "SE (135°)", d: 135 },
      { l: "S (180°)", d: 180 }, { l: "SW (225°)", d: 225 }, { l: "W (270°)", d: 270 }, { l: "NW (315°)", d: 315 }
    ];

    function renderCompass() {
      openModal(`
        <div class="modal-head">
          <h3>🧭 Find Your Way Home — ${scenario.title}</h3>
          <button class="btn btn-ghost btn-sm" id="modal-close">✕ Cancel</button>
        </div>
        ${photoBanner(photoByKey("rescueNav").src, photoByKey("rescueNav").caption)}
        <p>${scenario.clue}</p>
        <div class="compass-wrap">
          <svg class="compass-svg" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="90" fill="#FBF8F1" stroke="#1B362B" stroke-width="4"/>
            <circle cx="100" cy="100" r="72" fill="#FFFFFF" stroke="#D8CEBC" stroke-width="2"/>
            <text x="100" y="24" text-anchor="middle" font-weight="800" font-size="14" fill="#B91C1C">N</text>
            <text x="180" y="105" text-anchor="middle" font-weight="800" font-size="13" fill="#1B362B">E</text>
            <text x="100" y="186" text-anchor="middle" font-weight="800" font-size="13" fill="#1B362B">S</text>
            <text x="20" y="105" text-anchor="middle" font-weight="800" font-size="13" fill="#1B362B">W</text>
            <g transform="rotate(${bearing} 100 100)">
              <polygon points="100,32 110,100 90,100" fill="#C95224"/>
              <polygon points="100,168 90,100 110,100" fill="#334155"/>
              <circle cx="100" cy="100" r="7" fill="#1B362B"/>
            </g>
          </svg>
          <div class="compass-readout">Bearing: ${bearing}°</div>
          <div class="bearing-pills">
            ${dirs.map(function (item) {
              return '<button class="bearing-pill ' + (bearing === item.d ? 'active' : '') + '" data-deg="' + item.d + '">' + item.l + '</button>';
            }).join("")}
          </div>
          <button class="btn btn-primary btn-lg" style="width:100%" id="btn-confirm-bearing">Lock Bearing &amp; Hike Out →</button>
          <div id="nav-feedback" class="feedback-box hidden"></div>
        </div>
      `);

      $("modal-close").addEventListener("click", closeModal);
      document.querySelectorAll("[data-deg]").forEach(function (b) {
        b.addEventListener("click", function () {
          AUDIO.compassClick();
          bearing = parseInt(b.dataset.deg, 10);
          renderCompass();
        });
      });

      $("btn-confirm-bearing").addEventListener("click", function () {
        const diff = Math.min(Math.abs(bearing - scenario.targetBearing), 360 - Math.abs(bearing - scenario.targetBearing));
        const tol = hasTool("compass") ? 25 : 10;
        if (diff <= tol) {
          run.selfRescued = true;
          if (run.earnedBadges.indexOf("compass-pro") === -1) run.earnedBadges.push("compass-pro");
          closeModal();
          finishRun(true, "True bearing (" + scenario.targetLabel + ")! You followed the drainage safely back to the Colorado trailhead.");
        } else {
          AUDIO.alert();
          run.energy = clamp(run.energy - 10, 5, 100);
          const fb = $("nav-feedback");
          fb.className = "feedback-box bad";
          fb.textContent = "Off-bearing! Hint: " + scenario.hint + " (-10% Energy, try again.)";
          fb.classList.remove("hidden");
        }
      });
    }

    renderCompass();
  }

  // ---------- FINISH & DEBRIEF ----------
  function finishRun(won, outcomeText) {
    if (!run || run.ended) return;
    run.ended = true;
    run.paused = true;
    stopSimLoop();

    if (won && run.challengeId === "minimalist-night" && run.earnedBadges.indexOf("minimalist") === -1) {
      run.earnedBadges.push("minimalist");
    }

    // Grade calculation
    let score = won ? 65 : 25;
    if (run.siteId === "pine-bench" || run.siteId === "aspen-grove") score += 8;
    if (run.shelter) score += 7;
    if (run.fireLitEver) score += 7;
    if (run.safeWaters > 0 && run.untreatedWaters === 0) score += 6;
    if (run.wrongTreatments === 0) score += 4;
    if (run.health >= 70) score += 3;
    score = clamp(score, 0, 100);

    const grade = !won ? "C" : score >= 93 ? "S" : score >= 82 ? "A" : score >= 70 ? "B" : "C";
    if (won) AUDIO.victory(); else AUDIO.fail();

    const today = new Date().toISOString().slice(0, 10);
    STORE.recordRun({
      mode: run.mode,
      challengeId: run.challengeId,
      title: run.title,
      won: won,
      grade: grade,
      score: score,
      hours: Number(run.elapsedHours.toFixed(1)),
      outcome: outcomeText,
      earnedBadges: run.earnedBadges,
      date: today
    });

    const spot = run.siteId ? ENV.terrainSpots.find(function (s) { return s.id === run.siteId; }) : null;
    const nextChallenge = run.challenge
      ? ENV.challenges.find(function (c) { return c.number === run.challenge.number + 1; })
      : null;

    $("debrief-card").innerHTML = `
      <div class="eyebrow">${won ? "Backcountry Success" : "Field Debrief — Try Again"}</div>
      <div class="debrief-grade-row">
        <div class="grade-circle">${grade}</div>
        <div>
          <h2>${run.title}</h2>
          <p style="margin:0">${outcomeText} · Survived <strong>${run.elapsedHours.toFixed(1)} hrs</strong> · Score <strong>${score}/100</strong></p>
        </div>
      </div>

      <div class="debrief-breakdown">
        <div class="breakdown-item"><strong>Kit Synergy:</strong> Packed ${run.kit.length} tools (${run.kit.join(", ")}).</div>
        <div class="breakdown-item"><strong>Site &amp; Shelter:</strong> ${spot ? spot.name : "None"} · Shelter: ${run.shelter || "None"}.</div>
        <div class="breakdown-item"><strong>Fire &amp; Water:</strong> Fire ${run.fireLitEver ? "Ignited ✓" : "Not Lit"} · Safe Water: ${run.safeWaters}× · Untreated: ${run.untreatedWaters}×.</div>
        <div class="breakdown-item"><strong>Health &amp; First Aid:</strong> Final Health ${Math.round(run.health)}% · Treated: ${run.treatedConditions} · Mistakes: ${run.wrongTreatments}.</div>
      </div>

      ${run.earnedBadges.length ? '<p><strong>Badges Earned:</strong> ' + run.earnedBadges.join(", ") + '</p>' : ''}

      <div class="hero-actions">
        <button class="btn btn-primary" id="btn-debrief-replay">Replay Scenario</button>
        ${nextChallenge ? '<button class="btn btn-secondary" id="btn-debrief-next">Next: ' + nextChallenge.name + ' →</button>' : ''}
        <button class="btn btn-ghost" data-nav="challenges">All Challenges</button>
        <button class="btn btn-ghost" data-nav="log">View Survival Log</button>
      </div>
    `;

    $("btn-debrief-replay").addEventListener("click", function () {
      AUDIO.click();
      openKitLoadout(kitContext);
    });
    const nextBtn = $("btn-debrief-next");
    if (nextBtn && nextChallenge) {
      nextBtn.addEventListener("click", function () {
        AUDIO.click();
        openKitLoadout({
          mode: "challenge",
          challenge: nextChallenge,
          toolLimit: nextChallenge.toolLimit,
          title: "Challenge #" + nextChallenge.number + ": " + nextChallenge.name,
          brief: nextChallenge.brief,
          recommended: nextChallenge.recommendedTools
        });
      });
    }
    $("debrief-card").querySelectorAll("[data-nav]").forEach(function (b) {
      b.addEventListener("click", function () { AUDIO.click(); showView(b.dataset.nav); });
    });

    showView("debrief");
  }

  // ---------- ENVIRONMENT-SCOPED FIELD MANUAL ----------
  function renderManual() {
    $("manual-return-bar").classList.toggle("hidden", !manualReturnToCamp);
    document.querySelectorAll("#manual-filters .filter-pill").forEach(function (p) {
      p.classList.toggle("active", p.dataset.cat === manualCategory);
    });

    const cards = [];
    if (manualCategory === "All" || manualCategory === "Tools") {
      ENV.tools.forEach(function (t) {
        cards.push(`
          <article class="manual-card">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
              <div class="tool-svg">${ART.tool(t.id)}</div>
              <div>
                <span class="manual-badge">Tool · ${t.category}</span>
                <h3 style="margin:0">${t.name}</h3>
              </div>
            </div>
            <p>${t.summary}</p>
            <p><strong>Best Uses:</strong> ${t.bestUses}</p>
            <p style="margin:0"><strong>If Left Behind:</strong> ${t.withoutIt}</p>
          </article>
        `);
      });
    }

    ENV.manualEntries.forEach(function (entry) {
      if (manualCategory === "All" || manualCategory === entry.category) {
        cards.push(`
          <article class="manual-card${entry.photo ? " has-photo" : ""}">
            ${entry.photo ? `<figure class="manual-photo"><img src="${esc(entry.photo)}" alt="${esc(entry.title)} — field reference photo" width="960" height="540" decoding="async" /><figcaption><span>What it should look like in the field</span>${entry.photoCaption ? " · " + esc(entry.photoCaption) : ""}</figcaption></figure>` : ""}
            <span class="manual-badge">${entry.category} · ${entry.badge}</span>
            <h3>${entry.title}</h3>
            <p><strong>${entry.summary}</strong></p>
            <p style="margin:0">${entry.body}</p>
          </article>
        `);
      }
    });

    $("manual-content").innerHTML = cards.join("");
  }

  // ---------- SURVIVAL LOG ----------
  function renderLog() {
    const save = STORE.load();
    const completedCount = Object.keys(save.completed).length;
    const wins = save.runs.filter(function (r) { return r.won; }).length;

    $("log-stats").innerHTML = `
      <div class="stat-box"><strong>${completedCount} / 6</strong><span>Challenges Completed</span></div>
      <div class="stat-box"><strong>${save.badges.length} / ${STORE.BADGES.length}</strong><span>Field Badges</span></div>
      <div class="stat-box"><strong>${save.runs.length}</strong><span>Total Runs</span></div>
      <div class="stat-box"><strong>${wins}</strong><span>Successful Rescues</span></div>
    `;

    $("log-badges").innerHTML = STORE.BADGES.map(function (b) {
      const unlocked = save.badges.indexOf(b.id) !== -1;
      return `
        <div class="badge-item ${unlocked ? "unlocked" : ""}">
          <strong>${unlocked ? "🏅 " : "🔒 "}${b.name}</strong>
          <small>${b.desc}</small>
        </div>
      `;
    }).join("");

    $("log-runs").innerHTML = save.runs.length
      ? save.runs.map(function (r) {
          return `
            <div class="run-row">
              <div>
                <strong>${r.title}</strong> · <small>${r.date}</small>
                <div style="font-size:0.8rem;color:var(--muted)">${r.outcome}</div>
              </div>
              <div>
                <span class="grade-badge">${r.won ? "Grade " + r.grade : "Debrief"} · ${r.hours}h</span>
              </div>
            </div>
          `;
        }).join("")
      : '<p>No runs logged yet. Start a Colorado Fall challenge to record your first survival run!</p>';
  }

  // ---------- WIRE GLOBAL CONTROLS ----------
  function init() {
    const save = STORE.load();
    AUDIO.setMuted(!!save.prefs.muted);
    $("btn-mute").textContent = save.prefs.muted ? "🔇" : "🔊";

    document.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        AUDIO.click();
        if (activeView === "camp" && btn.dataset.nav !== "camp" && run && !run.ended) {
          run.paused = true;
        }
        showView(btn.dataset.nav);
      });
    });

    $("btn-mute").addEventListener("click", function () {
      const next = !AUDIO.isMuted();
      AUDIO.setMuted(next);
      STORE.savePrefs({ muted: next });
      $("btn-mute").textContent = next ? "🔇" : "🔊";
    });

    $("btn-kit-recommended").addEventListener("click", function () {
      AUDIO.click();
      selectedTools = kitContext.recommended.slice(0, kitContext.toolLimit);
      renderKitGrid();
    });

    $("btn-kit-launch").addEventListener("click", function () {
      AUDIO.click();
      startRun();
    });

    // Live camp HUD buttons
    $("btn-pause").addEventListener("click", function () {
      if (!run || run.ended) return;
      AUDIO.click();
      run.paused = !run.paused;
      updateCampUI();
    });

    $("btn-speed").addEventListener("click", function () {
      if (!run || run.ended) return;
      AUDIO.click();
      run.speed = run.speed === 1 ? 2 : 1;
      updateCampUI();
    });

    $("btn-camp-manual").addEventListener("click", function () {
      if (!run) return;
      AUDIO.click();
      manualWasPausedBefore = run.paused;
      run.paused = true;
      manualReturnToCamp = true;
      showView("manual");
    });

    $("btn-manual-return").addEventListener("click", function () {
      AUDIO.click();
      manualReturnToCamp = false;
      if (run && !run.ended) run.paused = manualWasPausedBefore;
      showView("camp");
      updateCampUI();
    });

    $("btn-mike-toggle").addEventListener("click", function () {
      if (!run) return;
      AUDIO.click();
      run.mikeTips = !run.mikeTips;
      STORE.savePrefs({ mikeTips: run.mikeTips });
      updateCampUI();
    });

    $("btn-quit-run").addEventListener("click", function () {
      if (!run) return;
      AUDIO.click();
      stopSimLoop();
      run = null;
      showView("challenges");
    });

    $("btn-treat-condition").addEventListener("click", openFirstAidModal);

    document.querySelectorAll(".ptab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        if (!run) return;
        AUDIO.click();
        run.activeTab = tab.dataset.tab;
        renderPillarPanel();
      });
    });

    document.querySelectorAll("#manual-filters .filter-pill").forEach(function (pill) {
      pill.addEventListener("click", function () {
        AUDIO.click();
        manualCategory = pill.dataset.cat;
        renderManual();
      });
    });

    $("btn-reset-save").addEventListener("click", function () {
      AUDIO.click();
      STORE.resetAll();
      renderLog();
    });

    // Keyboard shortcut: Space or P toggles pause in Live Camp (when no modal is open)
    window.addEventListener("keydown", function (ev) {
      if (activeView !== "camp" || !run || run.ended) return;
      if (ev.target && ev.target.closest && ev.target.closest("a[href], button, input, select, textarea")) return;
      if (!$("modal-backdrop").classList.contains("hidden")) return;
      if (ev.code === "Space" || ev.key === "p" || ev.key === "P") {
        ev.preventDefault();
        run.paused = !run.paused;
        updateCampUI();
      }
    });

    initHomeArt();
    initFreeSetup();
  }

  document.addEventListener("DOMContentLoaded", init);
})();

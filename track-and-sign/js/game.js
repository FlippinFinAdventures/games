/* Track & Sign — Game Logic (Colorado Rockies Edition)
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  var S = window.TS_STORAGE;
  var A = window.TS_AUDIO;
  var ART = window.TS_ART;
  var esc = ART.esc;
  var $ = function (id) { return document.getElementById(id); };

  var regionId = "colorado-rockies";
  var region = window.TS_REGIONS[regionId];
  var prefs = S.load().prefs;

  var KIND_LABEL = { track: "Track", scat: "Scat", sign: "Rubs & Sign", plant: "Trail Plant" };
  var KIND_SHORT = { track: "Track", scat: "Scat", sign: "Sign", plant: "Plant" };

  var trail = null;
  var run = null;          // active trail run
  var currentSign = null;  // sign being inspected
  var quizState = null;    // active pop-up question
  var pendingQuiz = false;
  var lastSkill = S.skillPercent();
  var toastTimer = null;

  /* ---------------- Trail Streak & Score ---------------- */
  var streak = { streak: 0, score: 0 };
  function streakState() { return { streak: streak.streak, score: streak.score }; }
  function streakHit() {
    var mult = Math.max(1, streak.streak);
    streak.score += 50 * mult;
    streak.streak += 1;
    S.recordStreak(streak.streak, streak.score);
    A.streak(streak.streak);
    if (window.TS_HUNT) window.TS_HUNT.renderStreakHud();
    return mult;
  }
  function streakBreak() {
    streak.streak = 0;
    if (window.TS_HUNT) window.TS_HUNT.renderStreakHud();
  }
  function resetRunStreak() {
    streak.streak = 0;
    streak.score = 0;
    if (window.TS_HUNT) window.TS_HUNT.renderStreakHud();
  }

  /* ---------------- helpers ---------------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function subjectById(id) {
    return region.species.filter(function (s) { return s.id === id; })[0] ||
      region.plants.filter(function (p) { return p.id === id; })[0] || null;
  }
  function isPlant(id) { return region.plants.some(function (p) { return p.id === id; }); }
  function hotspotById(id) { return region.hotspots.filter(function (h) { return h.id === id; })[0]; }

  function toast(html, ms) {
    var t = $("toast");
    t.innerHTML = html;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || 2600);
  }

  /* ---------------- skill HUD ---------------- */
  function renderSkill(animate) {
    var d = S.load();
    var pct = S.skillPercent(d);
    var tier = S.tier(pct);
    var tierCls = "tier tier-" + tier.toLowerCase();
    [["hud-tier"], ["home-tier"], ["log-tier"]].forEach(function (x) {
      var el = $(x[0]); el.textContent = tier; el.className = tierCls;
    });
    $("hud-pct").textContent = pct + "%";
    $("home-pct").textContent = pct;
    $("log-pct").textContent = pct;
    $("hud-fill").style.width = pct + "%";
    $("home-fill").style.width = pct + "%";
    $("log-fill").style.width = pct + "%";

    var prompt = $("home-skill-prompt");
    if (tier === "Low") {
      prompt.className = "skill-prompt";
      prompt.textContent = "Your Tracking Skill is Low. Inspect more tracks, scat, and sign on the trail and answer pop-up field questions to level up to Med!";
    } else if (tier === "Med") {
      prompt.className = "skill-prompt";
      prompt.textContent = "Nice work — you're at Med. Keep mastering signs and field questions to reach High (75%).";
    } else {
      prompt.className = "skill-prompt done";
      prompt.textContent = "High Tracking Skill! You're reading the Colorado backcountry like a pro. Try for 100%.";
    }

    var mastered = Object.keys(d.mastered).length;
    var totalSigns = region.species.length * 3 + region.plants.length;
    $("log-breakdown").textContent = mastered + " of " + totalSigns + " signs mastered (+2% each) · " +
      Object.keys(d.challenges).length + " of " + region.challenges.length + " challenges completed (+4% each) · " +
      Object.keys(d.quizCredited).length + " of " + region.questions.length + " field questions credited (+3% each)";

    if (animate && pct > lastSkill) {
      var hud = $("hud-skill");
      hud.classList.remove("bump");
      void hud.offsetWidth;
      hud.classList.add("bump");
    }
    var leveledUp = S.tier(lastSkill) !== tier && pct > lastSkill;
    lastSkill = pct;
    return { pct: pct, tier: tier, leveledUp: leveledUp };
  }

  function awardFeedback(before, reason) {
    var res = renderSkill(true);
    var gain = res.pct - before;
    if (gain > 0) {
      A.bump();
      toast('<span class="plus">+' + gain + '%</span> Tracking Skill · ' + esc(reason) + (res.leveledUp ? ' · <span class="plus">Level up: ' + res.tier + '!</span>' : ''), 3000);
      if (res.leveledUp) A.levelUp();
    }
    return gain;
  }

  /* ---------------- navigation ---------------- */
  var VIEWS = ["home", "challenges", "free", "trail", "guide", "log", "follow", "hunt", "album"];
  function showView(name) {
    if (name === "free") { showView("challenges"); return; }
    VIEWS.forEach(function (v) {
      var el = $("view-" + v);
      if (el) el.classList.toggle("active", v === name);
    });
    document.querySelectorAll(".nav-pill").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-nav") === name);
    });
    if (name !== "trail" && trail) trail.stop();
    if (name === "trail" && trail) { trail.resize(); trail.start(); }
    if (name === "home") { renderHome(); renderSkill(false); if (window.TS_HUNT) window.TS_HUNT.renderHomeTargets(); }
    if (name === "challenges") renderChallenges();
    if (name === "guide") renderGuide();
    if (name === "log") renderLog();
    if (name === "follow" && window.TS_HUNT) window.TS_HUNT.renderFollow();
    if (name === "album" && window.TS_HUNT) window.TS_HUNT.renderAlbum();
    window.scrollTo(0, 0);
  }

  /* ---------------- hero art (placeholder SVG scene) ---------------- */
  function heroArt() {
    var url = region.photos.scenery && region.photos.scenery.home;
    if (url) return '<img src="' + esc(url) + '" alt="" />';
    return '<svg viewBox="0 0 600 340" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c27a"/><stop offset="1" stop-color="#f7e6c4"/></linearGradient></defs>' +
      '<rect width="600" height="340" fill="url(#hsky)"/>' +
      '<circle cx="470" cy="80" r="38" fill="#fbe3a1" opacity="0.9"/>' +
      '<path d="M0 200 L90 90 L150 150 L240 60 L330 160 L420 100 L520 170 L600 110 L600 240 L0 240Z" fill="#6d7f95"/>' +
      '<path d="M240 60 L262 92 L250 86 L240 98 L226 84 L214 92Z M90 90 L108 114 L98 110 L90 120 L80 108 L72 114Z M420 100 L438 122 L428 118 L420 128 L410 116 L402 122Z" fill="#f4f7f8"/>' +
      '<path d="M0 210 Q150 190 300 212 T600 200 V340 H0Z" fill="#4f6b45"/>' +
      '<path d="M0 250 Q200 230 380 262 T600 250 V340 H0Z" fill="#8a7d4a"/>' +
      '<path d="M250 340 C270 300 300 290 290 260 C282 236 320 226 330 210" stroke="#c9ad7c" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      // pines
      '<g fill="#233f2f"><path d="M60 300 L90 220 L120 300Z"/><path d="M70 270 L90 205 L110 270Z"/><path d="M520 310 L550 230 L580 310Z"/></g>' +
      // aspens
      '<g><rect x="440" y="220" width="5" height="80" fill="#e6e2d4"/><ellipse cx="442" cy="214" rx="26" ry="24" fill="#d9a52a"/><rect x="480" y="230" width="5" height="70" fill="#e6e2d4"/><ellipse cx="482" cy="226" rx="22" ry="20" fill="#e2b43c"/></g>' +
      // tracks along trail
      '<g fill="#6b5138" opacity="0.85">' +
      '<ellipse cx="286" cy="318" rx="7" ry="10"/><ellipse cx="280" cy="306" rx="3" ry="4"/><ellipse cx="291" cy="305" rx="3" ry="4"/>' +
      '<ellipse cx="300" cy="290" rx="7" ry="10"/><ellipse cx="294" cy="278" rx="3" ry="4"/><ellipse cx="305" cy="277" rx="3" ry="4"/>' +
      '<ellipse cx="292" cy="262" rx="6" ry="9"/><ellipse cx="287" cy="251" rx="3" ry="4"/><ellipse cx="296" cy="250" rx="3" ry="4"/>' +
      '</g></svg>';
  }

  /* ---------------- home ---------------- */
  function renderHome() {
    $("hero-art").innerHTML = heroArt();
    var d = S.load();
    $("home-challenge-list").innerHTML = region.challenges.map(function (c) {
      var done = d.challenges[c.id];
      return '<button class="mini-item" data-start="' + c.id + '"><span class="mini-num">' + c.num + '</span>' +
        '<span class="grow"><strong>' + esc(c.title) + '</strong><small>' + esc(c.tag) + ' · ' + c.count + ' signs' + (c.timed ? ' · timed' : '') + '</small></span>' +
        (done ? '<span class="badge-done">✓ ' + done.score + '%</span>' : '<span class="muted small">Start →</span>') + '</button>';
    }).join("");
    $("home-species-strip").innerHTML = region.species.map(function (s) {
      return '<button class="sp" data-nav="guide" title="' + esc(s.name) + '">' + ART.renderFigure(region, s.id, "track", s.name + " track") + '<span>' + esc(s.name) + '</span></button>';
    }).join("");
  }

  function renderChallenges() {
    var d = S.load();
    $("challenge-grid").innerHTML = region.challenges.map(function (c) {
      var done = d.challenges[c.id];
      return '<div class="card challenge-card"><div class="card-head"><h2>' + c.num + '. ' + esc(c.title) + '</h2>' +
        (done ? '<span class="badge-done">✓ Best ' + done.score + '%</span>' : '') + '</div>' +
        '<span class="tag">' + esc(c.tag) + '</span><p>' + esc(c.desc) + '</p>' +
        '<div class="small muted">' + c.count + ' signs' + (c.timed ? ' · ' + Math.round(c.seconds / 60) + ' min timer' : ' · untimed') + '</div>' +
        '<button class="btn btn-primary btn-sm" data-start="' + c.id + '">' + (done ? 'Run Again' : 'Start Challenge') + '</button></div>';
    }).join("");
    $("toggle-timed-free").checked = !!prefs.timedFree;
  }

  /* ---------------- run generation ---------------- */
  function preferredHotspot(subjectId, kind) {
    if (kind === "plant") return subjectId === "rose-hips" ? "switchback" : "creek";
    if (kind === "sign") {
      if (subjectId === "black-bear" || subjectId === "elk") return "aspen";
      if (subjectId === "moose" || subjectId === "mule-deer") return "willow";
      if (subjectId === "snowshoe-hare") return "snow";
      if (subjectId === "mountain-lion") return "switchback";
      return "switchback";
    }
    if (kind === "scat") {
      if (subjectId === "moose") return "willow";
      if (subjectId === "snowshoe-hare") return "snow";
      if (subjectId === "coyote") return "switchback";
      return "mud-bank";
    }
    if (subjectId === "snowshoe-hare") return "snow";
    if (subjectId === "moose") return "creek";
    if (subjectId === "mule-deer" || subjectId === "coyote" || subjectId === "mountain-lion") return "switchback";
    return "mud-bank";
  }

  function buildSigns(def) {
    var pool = [];
    def.subjects.forEach(function (sid) {
      def.kinds.forEach(function (k) {
        if (k === "plant" && !isPlant(sid)) return;
        if (k !== "plant" && isPlant(sid)) return;
        pool.push({ subjectId: sid, kind: k });
      });
    });
    // ensure each subject appears at least once when possible
    var picks = [];
    var bySubject = shuffle(def.subjects);
    bySubject.forEach(function (sid) {
      var opts = pool.filter(function (p) { return p.subjectId === sid; });
      if (opts.length && picks.length < def.count) picks.push(opts[Math.floor(Math.random() * opts.length)]);
    });
    var rest = shuffle(pool.filter(function (p) { return picks.indexOf(p) === -1; }));
    while (picks.length < def.count && rest.length) picks.push(rest.shift());
    while (picks.length < def.count) picks.push(pool[Math.floor(Math.random() * pool.length)]);
    picks = shuffle(picks);

    var hs = region.hotspots;
    var used = {};
    return picks.map(function (p, i) {
      var pref = preferredHotspot(p.subjectId, p.kind);
      var spot = pref;
      if (used[spot] !== undefined && used[spot] >= Math.ceil(picks.length / hs.length)) {
        var free = hs.filter(function (h) { return !used[h.id]; });
        spot = free.length ? free[0].id : hs[i % hs.length].id;
      }
      used[spot] = (used[spot] || 0) + 1;
      return { idx: i, subjectId: p.subjectId, kind: p.kind, hotspot: spot, answered: false, correct: false };
    });
  }

  function startRun(id) {
    var def = id === "free" ? region.freePractice : region.challenges.filter(function (c) { return c.id === id; })[0];
    if (!def) return;
    var timed = id === "free" ? !!prefs.timedFree : !!def.timed;
    if (run && run.timerId) clearInterval(run.timerId);
    run = {
      def: def, id: id, isFree: id === "free",
      signs: buildSigns(def),
      answered: 0, correct: 0, sinceQuiz: 0,
      timed: timed, secondsLeft: def.seconds || 240, timerId: null,
      askedQuestions: [], finished: false, skillStart: S.skillPercent(),
      alertedSigns: {}, pendingAlert: null
    };
    resetRunStreak();
    $("trail-name").textContent = def.title;
    $("trail-tag").textContent = (def.tag || "") + " · " + region.name;
    $("trail-timer-wrap").hidden = !timed;
    showView("trail");
    if (!trail) {
      trail = window.TS_TRAIL.create($("trail-canvas"), { region: region, onHotspot: openHotspot });
    }
    trail.resize();
    trail.start();
    refreshTrail();
    if (timed) {
      run.timerId = setInterval(function () {
        if (!run || run.finished) return;
        if (!$("inspect-modal").hidden || !$("quiz-modal").hidden) return; // pause while reading
        run.secondsLeft -= 1;
        updateTimer();
        if (run.secondsLeft <= 0) finishRun(true);
      }, 1000);
      updateTimer();
    }
    A.click();
  }

  function updateTimer() {
    var s = Math.max(0, run.secondsLeft);
    $("trail-timer").textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    $("trail-timer-wrap").classList.toggle("warn", s <= 30);
  }

  /* active sign per hotspot = first unanswered sign assigned to it */
  function activeSigns() {
    var map = {};
    if (!run) return map;
    run.signs.forEach(function (sg) {
      if (!map[sg.hotspot]) map[sg.hotspot] = sg;
      else if (map[sg.hotspot].answered && !sg.answered) map[sg.hotspot] = sg;
    });
    return map;
  }

  function refreshTrail() {
    if (!run) return;
    var map = activeSigns();
    var list = [];
    region.hotspots.forEach(function (h) {
      var sg = map[h.id];
      if (!sg) return;
      list.push({
        id: h.id, label: h.label, x: h.x, y: h.y,
        state: sg.answered ? "done" : "open", correct: sg.correct,
        kindLabel: sg.answered ? "" : KIND_SHORT[sg.kind] + " found"
      });
    });
    if (trail) trail.setHotspots(list);
    $("trail-progress").textContent = run.answered + " / " + run.signs.length;
    $("trail-correct").textContent = run.correct;
    $("trail-hotspot-list").innerHTML = list.map(function (h) {
      var sg = map[h.id];
      var cls = "hs-btn" + (sg.answered ? " done " + (sg.correct ? "ok" : "bad") : "");
      var sub = sg.answered ? (sg.correct ? "Identified: " : "Was: ") + subjectById(sg.subjectId).name : KIND_LABEL[sg.kind] + " to inspect";
      return '<button class="' + cls + '" data-hotspot="' + h.id + '"' + (sg.answered ? " disabled" : "") + '><span class="hs-dot">' +
        (sg.answered ? (sg.correct ? "✓" : "✕") : "?") + '</span><span class="grow">' + esc(h.label) + '<small>' + esc(sub) + '</small></span></button>';
    }).join("");
    var mike = $("trail-mike");
    mike.hidden = !prefs.mikeTips;
    var next = run.signs.filter(function (s) { return !s.answered; })[0];
    if (next) {
      var subj = subjectById(next.subjectId);
      $("trail-mike-text").textContent = next.kind === "plant"
        ? "Look at leaf shape, stems, and fruit before deciding if a plant is safe."
        : "Next up: a " + KIND_LABEL[next.kind].toLowerCase() + ". Count toes, check for claws, and compare the size.";
      void subj;
    }
  }

  /* ---------------- inspect ---------------- */
  function openHotspot(hid) {
    if (!run || run.finished) return;
    var sg = activeSigns()[hid];
    if (!sg || sg.answered) return;
    openInspect(sg);
  }

  function choicesFor(sg) {
    var correct = sg.subjectId;
    var pool;
    if (sg.kind === "plant") {
      pool = region.plants.map(function (p) { return p.id; }).concat(["elk", "snowshoe-hare"]);
    } else {
      pool = region.species.map(function (s) { return s.id; });
      // include sensible look-alikes first
      var subj = subjectById(correct);
      var looks = { "elk": ["moose", "mule-deer"], "mule-deer": ["elk", "moose"], "moose": ["elk", "mule-deer"],
        "coyote": ["red-fox", "mountain-lion"], "red-fox": ["coyote", "mountain-lion"], "mountain-lion": ["coyote", "red-fox"],
        "black-bear": ["mountain-lion", "moose"], "snowshoe-hare": ["red-fox", "mule-deer"] }[correct] || [];
      pool = looks.concat(shuffle(pool));
    }
    var out = [correct];
    pool.forEach(function (id) { if (out.indexOf(id) === -1 && out.length < 4) out.push(id); });
    return shuffle(out);
  }

  function sizeFor(sg) {
    var subj = subjectById(sg.subjectId);
    if (sg.kind === "plant") return { inches: sg.subjectId === "rose-hips" ? 0.5 : 0.3, label: subj.sizeLabel };
    var k = subj[sg.kind];
    var m = /([\d.]+)(?:\s*[–-]\s*([\d.]+))?\s*in/.exec(k.sizeLabel || "");
    var inches = 3;
    if (m) inches = m[2] ? (parseFloat(m[1]) + parseFloat(m[2])) / 2 : parseFloat(m[1]);
    return { inches: inches, label: k.sizeLabel };
  }

  function rulerSVG(inches) {
    // vertical ruler beside the figure; scale chosen so the specimen's length spans ~55% of the ruler
    var maxIn = Math.max(2, Math.ceil(inches / 0.55));
    var H = 300, top = 18, bottom = 282;
    var pxPerIn = (bottom - top) / maxIn;
    var s = '<svg viewBox="0 0 64 300" xmlns="http://www.w3.org/2000/svg" aria-label="Field ruler">';
    s += '<text x="32" y="12" font-size="9" text-anchor="middle" font-family="sans-serif" fill="#5a422c" font-weight="bold">in · cm</text>';
    for (var i = 0; i <= maxIn; i++) {
      var y = top + i * pxPerIn;
      s += '<line x1="0" y1="' + y.toFixed(1) + '" x2="14" y2="' + y.toFixed(1) + '" stroke="#3a2c1e" stroke-width="1.5"/>';
      s += '<text x="17" y="' + (y + 3).toFixed(1) + '" font-size="9" font-family="sans-serif" fill="#3a2c1e">' + i + '</text>';
      if (i < maxIn) {
        for (var q = 1; q < 4; q++) {
          var yy = y + (pxPerIn * q) / 4;
          s += '<line x1="0" y1="' + yy.toFixed(1) + '" x2="' + (q === 2 ? 9 : 6) + '" y2="' + yy.toFixed(1) + '" stroke="#3a2c1e" stroke-width="1"/>';
        }
      }
    }
    // cm ticks on right side
    var maxCm = Math.floor(maxIn * 2.54);
    for (var c = 0; c <= maxCm; c++) {
      var cy = top + (c / 2.54) * pxPerIn;
      s += '<line x1="64" y1="' + cy.toFixed(1) + '" x2="' + (c % 5 === 0 ? 54 : 58) + '" y2="' + cy.toFixed(1) + '" stroke="#7a5c36" stroke-width="1"/>';
      if (c % 5 === 0) s += '<text x="52" y="' + (cy + 3).toFixed(1) + '" font-size="8" text-anchor="end" font-family="sans-serif" fill="#7a5c36">' + c + '</text>';
    }
    // specimen length bracket
    var span = inches * pxPerIn;
    var y0 = (top + bottom) / 2 - span / 2, y1 = y0 + span;
    s += '<g stroke="#c95224" stroke-width="2.5"><line x1="40" y1="' + y0.toFixed(1) + '" x2="40" y2="' + y1.toFixed(1) + '"/>' +
      '<line x1="35" y1="' + y0.toFixed(1) + '" x2="45" y2="' + y0.toFixed(1) + '"/><line x1="35" y1="' + y1.toFixed(1) + '" x2="45" y2="' + y1.toFixed(1) + '"/></g>';
    s += '</svg>';
    return s;
  }

  function openInspect(sg) {
    currentSign = sg;
    var h = hotspotById(sg.hotspot);
    var ctx = region.context[sg.hotspot] || {};
    $("inspect-eyebrow").textContent = "Inspect Sign · " + h.label;
    $("inspect-title").textContent = KIND_LABEL[sg.kind] + " at the " + h.label;
    renderFigureArea();
    var size = sizeFor(sg);
    $("inspect-size").textContent = "Actual size: " + size.label;
    $("inspect-context").innerHTML =
      clue("Substrate", h.substrate) + clue("Elevation", ctx.elevation) +
      clue("Freshness", ctx.freshness) + clue("Nearby habitat", ctx.habitat);
    var subj = subjectById(sg.subjectId);
    $("inspect-mike").hidden = !prefs.mikeTips;
    $("inspect-mike").innerHTML = "<strong>Mike's Field Tip:</strong> " + esc(sg.kind === "plant"
      ? "Check leaves, stems, thorns, and fruit — and never taste an unknown plant."
      : (sg.kind === "track" ? "Count the toes, look for claw marks, and note the overall shape and size."
        : sg.kind === "scat" ? "Look at shape (pellets, tubes, twists), what's inside, and where it was left."
          : "Note how high the marks are and whether bark is rubbed, clawed, or stripped."));
    void subj;
    $("inspect-prompt").textContent = sg.kind === "plant" ? "Which trail plant is this?" : "Who left this " + (sg.kind === "sign" ? "sign" : sg.kind) + "?";
    var letters = ["A", "B", "C", "D"];
    $("inspect-options").innerHTML = choicesFor(sg).map(function (id, i) {
      return '<button class="option" data-choice="' + id + '"><span class="letter">' + letters[i] + '</span><span>' + esc(subjectById(id).name) + '</span></button>';
    }).join("");
    $("inspect-feedback").hidden = true;
    $("btn-inspect-next").hidden = true;
    $("inspect-modal").hidden = false;
    A.inspect();
  }

  function clue(k, v) { return '<div class="clue"><small>' + esc(k) + '</small>' + esc(v || "—") + '</div>'; }

  var inspectBrush = null;
  var inspectRuler = null;

  function coverFor(sg) {
    var h = hotspotById(sg.hotspot);
    var sub = (h && h.substrate) || "";
    if (/snow/.test(sub)) return "snow";
    if (/mud/.test(sub)) return "mud";
    if (/aspen|willow/.test(sub)) return "needles";
    return "dust";
  }

  function renderFigureArea() {
    var sg = currentSign;
    var stage = $("inspect-figure");
    stage.innerHTML = '<div class="fig-main">' + ART.renderFigure(region, sg.subjectId, sg.kind, "Trail sign to identify") + '</div>';
    inspectBrush = null;
    inspectRuler = null;
    var brushable = !sg.answered && !sg.revealed;
    $("inspect-brush-status").hidden = !brushable;
    if (brushable) {
      $("inspect-brush-fill").style.width = "0%";
      $("inspect-brush-text").textContent = "🧹 Brush away the cover to reveal the sign";
      inspectBrush = window.TS_INSPECT.createBrush(stage, {
        cover: coverFor(sg),
        onProgress: function (p, done) {
          $("inspect-brush-fill").style.width = Math.round(p * 100) + "%";
          if (done) { sg.revealed = true; $("inspect-brush-status").hidden = true; }
        }
      });
    }
    setInspectRuler(!!prefs.ruler);
  }

  function setInspectRuler(on) {
    if (inspectRuler) { inspectRuler.remove(); inspectRuler = null; }
    if (on && currentSign) inspectRuler = window.TS_INSPECT.createRuler($("inspect-figure"), { unit: prefs.rulerUnit });
    var b = $("btn-toggle-ruler");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.textContent = on ? "📏 Hide Field Ruler" : "📏 Field Ruler";
    $("btn-ruler-unit").hidden = !on;
    $("btn-ruler-rotate").hidden = !on;
    $("btn-ruler-unit").textContent = prefs.rulerUnit === "cm" ? "cm → in" : "in → cm";
    $("ruler-hint").hidden = !on;
  }

  function diagnosticText(sg) {
    var subj = subjectById(sg.subjectId);
    if (sg.kind === "plant") return subj.shape + ". " + subj.safety;
    var k = subj[sg.kind];
    var t = subj.name + " " + (sg.kind === "sign" ? "sign" : sg.kind) + ": " + k.shape + ". Size: " + k.sizeLabel + ".";
    if (sg.kind === "track") t += " Claws: " + k.claws + ". Gait: " + k.gait + ".";
    return t + " Look-alikes: " + subj.lookAlikes;
  }

  function submitInspect(choiceId) {
    var sg = currentSign;
    if (!sg || sg.answered) return;
    var correct = choiceId === sg.subjectId;
    sg.answered = true;
    sg.correct = correct;
    run.answered += 1;
    if (correct) run.correct += 1;
    run.sinceQuiz += 1;

    document.querySelectorAll("#inspect-options .option").forEach(function (b) {
      b.disabled = true;
      var id = b.getAttribute("data-choice");
      if (id === sg.subjectId) b.classList.add("correct");
      else if (id === choiceId) b.classList.add("wrong");
    });

    var before = S.skillPercent();
    var newlyMastered = false;
    if (correct) {
      newlyMastered = S.masterSign(sg.subjectId + ":" + sg.kind).isNew;
    }
    var fb = $("inspect-feedback");
    var name = subjectById(sg.subjectId).name;
    fb.className = "feedback " + (correct ? "ok" : "bad");
    fb.innerHTML = '<strong class="head">' + (correct ? "✓ Correct — " + esc(name) + "!" : "✕ Not quite — this is " + esc(name) + ".") + '</strong>' +
      '<span class="why-label">Why:</span> ' + esc(diagnosticText(sg)) +
      (newlyMastered ? '<br /><span class="boost">+' + S.WEIGHTS.sign + '% · New sign mastered</span>' : (correct ? '<br /><span class="small muted">Already mastered — nice review!</span>' : ''));
    fb.hidden = false;
    $("btn-inspect-next").hidden = false;
    if (correct) { streakHit(); A.correct(); } else { streakBreak(); A.wrong(); }
    if (newlyMastered) awardFeedback(before, "mastered " + name + " " + KIND_SHORT[sg.kind].toLowerCase());
    if (window.TS_HUNT) window.TS_HUNT.renderStreakHud();
    if ((sg.subjectId === "black-bear" || sg.subjectId === "mountain-lion") && run && !run.alertedSigns[sg.idx]) {
      run.alertedSigns[sg.idx] = true;
      run.pendingAlert = sg.subjectId;
    }
    refreshTrail();
  }

  function closeInspect() {
    $("inspect-modal").hidden = true;
    currentSign = null;
    inspectBrush = null;
    if (run && run.pendingAlert && window.TS_HUNT) {
      var p = run.pendingAlert;
      run.pendingAlert = null;
      window.TS_HUNT.openAlert(p, "trail");
      return;
    }
    continueAfterInspect();
  }

  function continueAfterInspect() {
    if (!run || run.finished) return;
    if (run.answered >= run.signs.length) {
      if (run.sinceQuiz >= 2) { pendingQuiz = true; openQuiz(false); return; }
      finishRun(false);
      return;
    }
    if (run.sinceQuiz >= 2) {
      run.sinceQuiz = 0;
      openQuiz(false);
    }
  }

  /* ---------------- pop-up field questions ---------------- */
  function openQuiz(manual) {
    var qs = region.questions;
    var d = S.load();
    var pool = qs.filter(function (q) { return run ? run.askedQuestions.indexOf(q.id) === -1 : true; });
    if (!pool.length) pool = qs;
    var uncredited = pool.filter(function (q) { return !d.quizCredited[q.id]; });
    var pick = (uncredited.length ? uncredited : pool);
    var q = pick[Math.floor(Math.random() * pick.length)];
    if (run) run.askedQuestions.push(q.id);
    quizState = { q: q, manual: !!manual, answered: false };
    $("quiz-topic").textContent = q.topic;
    $("quiz-situation").textContent = q.situation;
    $("quiz-question").textContent = q.question;
    var order = shuffle(q.choices.map(function (_, i) { return i; }));
    var letters = ["A", "B", "C", "D"];
    $("quiz-options").innerHTML = order.map(function (ci, i) {
      return '<button class="option" data-qchoice="' + ci + '"><span class="letter">' + letters[i] + '</span><span>' + esc(q.choices[ci]) + '</span></button>';
    }).join("");
    $("quiz-feedback").hidden = true;
    $("btn-quiz-next").hidden = true;
    $("btn-quiz-next").textContent = run && $("view-trail").classList.contains("active") ? "Back to the Trail →" : "Continue →";
    $("quiz-modal").hidden = false;
    A.inspect();
  }

  function submitQuiz(ci) {
    if (!quizState || quizState.answered) return;
    quizState.answered = true;
    var q = quizState.q;
    var correct = ci === q.answer;
    document.querySelectorAll("#quiz-options .option").forEach(function (b) {
      b.disabled = true;
      var id = parseInt(b.getAttribute("data-qchoice"), 10);
      if (id === q.answer) b.classList.add("correct");
      else if (id === ci) b.classList.add("wrong");
    });
    var before = S.skillPercent();
    var res = S.recordQuiz(q.id, correct);
    var fb = $("quiz-feedback");
    fb.className = "feedback " + (correct ? "ok" : "bad");
    fb.innerHTML = '<strong class="head">' + (correct ? "✓ Best choice!" : "✕ Not the best choice.") + '</strong>' +
      '<span class="why-label">Best answer: ' + esc(q.choices[q.answer]) + '.</span> ' +
      '<span class="why-label">Why it\'s best:</span> ' + esc(q.why) +
      (correct && res.credited ? '<br /><span class="boost">+' + S.WEIGHTS.question + '% Tracking Skill</span>'
        : correct ? '<br /><span class="small muted">You already earned skill credit for this question.</span>'
          : '<br /><span class="small muted">No skill lost — review the explanation and catch the next one!</span>');
    fb.hidden = false;
    $("btn-quiz-next").hidden = false;
    if (correct) { streakHit(); A.correct(); } else { streakBreak(); A.wrong(); }
    if (correct && res.credited) awardFeedback(before, "field question");
    else renderSkill(false);
  }

  function closeQuiz() {
    $("quiz-modal").hidden = true;
    quizState = null;
    if (pendingQuiz) { pendingQuiz = false; finishRun(false); }
  }

  /* ---------------- finish ---------------- */
  function finishRun(timeUp) {
    if (!run || run.finished) return;
    run.finished = true;
    if (run.timerId) clearInterval(run.timerId);
    var total = run.signs.length;
    var score = total ? Math.round((run.correct / total) * 100) : 0;
    var passed = !timeUp && score >= 60;
    var before = S.skillPercent();
    var newChallenge = false;
    if (!run.isFree && passed) {
      newChallenge = S.completeChallenge(run.id, { score: score, correct: run.correct, total: total, date: new Date().toISOString().slice(0, 10) }).isNew;
    }
    S.recordRun({ title: run.def.title, correct: run.correct, total: total, score: score, passed: passed, date: new Date().toISOString().slice(0, 10) });
    var after = S.skillPercent();
    $("result-title").textContent = timeUp ? "Time's up on the trail!" : (passed ? "Great tracking!" : "Good practice run!");
    $("result-body").innerHTML =
      '<p class="muted">' + esc(run.def.title) + ' · ' + esc(region.name) + '</p>' +
      '<div class="result-stats"><span class="stat"><small>Identified</small><strong>' + run.correct + ' / ' + total + '</strong></span>' +
      '<span class="stat"><small>Accuracy</small><strong>' + score + '%</strong></span>' +
      '<span class="stat"><small>Skill</small><strong>' + after + '% · ' + S.tier(after) + '</strong></span></div>' +
      (run.isFree ? '<p class="small muted">Free Trail Practice builds skill by mastering signs and answering field questions.</p>'
        : passed ? '<p class="small">' + (newChallenge ? '<span class="boost">+' + S.WEIGHTS.challenge + '% · Challenge completed</span>' : 'Challenge already completed — best score updated if higher.') + '</p>'
          : '<p class="small muted">Score 60% or more to complete this challenge and earn +' + S.WEIGHTS.challenge + '%.</p>') +
      '<p class="small muted">Skill this run: ' + before + '% → ' + after + '%</p>';
    $("result-modal").hidden = false;
    renderSkill(true);
    if (passed) A.complete();
  }

  /* ---------------- guide ---------------- */
  var guideFilter = "all";
  function renderGuide() {
    $("region-pills").innerHTML = '<button class="region-pill">📍 ' + esc(region.name) + '</button>' +
      '<span class="region-pill soon">More regions coming soon</span>';
    document.querySelectorAll("#guide-filters .filter-pill").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-filter") === guideFilter);
    });
    var d = S.load();
    var cards = [];
    if (guideFilter !== "plant") {
      region.species.forEach(function (s) {
        var kinds = guideFilter === "all" ? ["track", "scat", "sign"] : [guideFilter];
        kinds.forEach(function (k) {
          var info = s[k];
          var mastered = d.mastered[s.id + ":" + k];
          cards.push('<article class="card guide-card"><div class="guide-fig">' + ART.renderFigure(region, s.id, k, s.name + " " + KIND_LABEL[k]) +
            '<span class="kind-tag">' + KIND_LABEL[k] + '</span></div><div class="guide-body">' +
            (mastered ? '<span class="mastered-dot">✓ Mastered</span>' : '') +
            '<h3>' + esc(s.name) + '</h3><div class="latin">' + esc(s.latin) + ' · ' + esc(s.group) + '</div>' +
            '<dl><dt>Look</dt><dd>' + esc(info.shape) + '</dd><dt>Size</dt><dd>' + esc(info.sizeLabel) + '</dd>' +
            (k === "track" ? '<dt>Claws</dt><dd>' + esc(info.claws) + '</dd><dt>Gait</dt><dd>' + esc(info.gait) + '</dd>' : '') +
            '<dt>Look-alikes</dt><dd>' + esc(s.lookAlikes) + '</dd></dl>' +
            '<div class="safety"><strong>Trail safety:</strong> ' + esc(s.safety) + '</div>' +
            '<button type="button" class="btn btn-secondary btn-call" data-play-call="' + esc(s.id) + '" aria-label="Play the ' + esc(s.name) + ' call">🔊 Play Call</button>' +
            '</div></article>');
        });
      });
    }
    if (guideFilter === "all" || guideFilter === "plant") {
      region.plants.forEach(function (p) {
        var mastered = d.mastered[p.id + ":plant"];
        cards.push('<article class="card guide-card"><div class="guide-fig">' + ART.renderFigure(region, p.id, "plant", p.name) +
          '<span class="kind-tag">' + (p.edible ? "Trail Plant · Edible" : "Trail Plant · Toxic") + '</span></div><div class="guide-body">' +
          (mastered ? '<span class="mastered-dot">✓ Mastered</span>' : '') +
          '<h3>' + esc(p.name) + '</h3><div class="latin">' + esc(p.latin) + '</div>' +
          '<dl><dt>Look</dt><dd>' + esc(p.shape) + '</dd><dt>Size</dt><dd>' + esc(p.sizeLabel) + '</dd><dt>Habitat</dt><dd>' + esc(p.habitat) + '</dd><dt>Look-alikes</dt><dd>' + esc(p.lookAlikes) + '</dd></dl>' +
          '<div class="safety' + (p.edible ? "" : " toxic") + '"><strong>' + (p.edible ? "Trail food:" : "Warning:") + '</strong> ' + esc(p.safety) + '</div></div></article>');
      });
    }
    $("guide-grid").innerHTML = cards.join("");
  }

  /* ---------------- log ---------------- */
  function renderLog() {
    renderSkill(false);
    if (window.TS_HUNT) window.TS_HUNT.renderLogAlbum();
    var d = S.load();
    $("log-challenges").innerHTML = region.challenges.map(function (c) {
      var done = d.challenges[c.id];
      return '<div class="mini-item"><span class="mini-num">' + c.num + '</span><span class="grow"><strong>' + esc(c.title) + '</strong><small>' +
        (done ? 'Best ' + done.correct + '/' + done.total + ' · ' + esc(done.date) : 'Not completed yet') + '</small></span>' +
        (done ? '<span class="badge-done">✓ Done</span>' : '') + '</div>';
    }).join("");
    var qa = d.quiz.answered;
    $("log-quiz").textContent = qa ? d.quiz.correct + " of " + qa + " correct (" + Math.round((d.quiz.correct / qa) * 100) + "%)" : "No field questions answered yet.";
    var kinds = ["track", "scat", "sign"];
    var rows = region.species.map(function (s) {
      return '<tr><td>' + esc(s.name) + '</td>' + kinds.map(function (k) {
        return '<td class="' + (d.mastered[s.id + ":" + k] ? "m-yes" : "m-no") + '">' + (d.mastered[s.id + ":" + k] ? "✓" : "○") + '</td>';
      }).join("") + '</tr>';
    }).join("") + region.plants.map(function (p) {
      return '<tr><td>' + esc(p.name) + ' <small class="muted">(plant)</small></td><td colspan="3" class="' + (d.mastered[p.id + ":plant"] ? "m-yes" : "m-no") + '">' + (d.mastered[p.id + ":plant"] ? "✓ Identified" : "○ Not yet") + '</td></tr>';
    }).join("");
    $("log-mastery").innerHTML = '<table class="mastery-table"><thead><tr><th>Species</th><th>Tracks</th><th>Scat</th><th>Rubs &amp; Sign</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  /* ---------------- prefs / audio ---------------- */
  function applyPrefs() {
    A.setMuted(prefs.muted);
    $("btn-mute").textContent = prefs.muted ? "🔇" : "🔊";
    $("btn-ambience").setAttribute("aria-pressed", prefs.ambience && !prefs.muted ? "true" : "false");
    $("toggle-mike-tips").checked = !!prefs.mikeTips;
  }

  /* ---------------- events ---------------- */
  document.addEventListener("click", function (e) {
    var nav = e.target.closest("[data-nav]");
    if (nav) {
      A.unlock();
      var target = nav.getAttribute("data-nav");
      $("result-modal").hidden = true;
      ["sighting-modal", "hunt-inspect-modal"].forEach(function (id) { if ($(id)) $(id).hidden = true; });
      showView(target);
      return;
    }
    var st = e.target.closest("[data-start]");
    if (st) { A.unlock(); startRun(st.getAttribute("data-start")); return; }
    var hb = e.target.closest("[data-hotspot]");
    if (hb) { openHotspot(hb.getAttribute("data-hotspot")); return; }
    var ch = e.target.closest("[data-choice]");
    if (ch) { submitInspect(ch.getAttribute("data-choice")); return; }
    var qc = e.target.closest("[data-qchoice]");
    if (qc) { submitQuiz(parseInt(qc.getAttribute("data-qchoice"), 10)); return; }
    var pcb = e.target.closest("[data-play-call]");
    if (pcb) { A.unlock(); A.playCall(pcb.getAttribute("data-play-call")); pcb.classList.add("playing"); setTimeout(function () { pcb.classList.remove("playing"); }, 1200); return; }
    var gf = e.target.closest("[data-filter]");
    if (gf) { guideFilter = gf.getAttribute("data-filter"); renderGuide(); A.click(); return; }
  });

  $("btn-mute").addEventListener("click", function () {
    prefs.muted = !prefs.muted;
    S.savePrefs({ muted: prefs.muted });
    applyPrefs();
    if (!prefs.muted && prefs.ambience) A.setAmbience(true);
  });
  $("btn-ambience").addEventListener("click", function () {
    A.unlock();
    prefs.ambience = !prefs.ambience;
    S.savePrefs({ ambience: prefs.ambience });
    A.setAmbience(prefs.ambience && !prefs.muted);
    applyPrefs();
    if (prefs.ambience) A.call("bird");
  });
  $("toggle-mike-tips").addEventListener("change", function (e) {
    prefs.mikeTips = e.target.checked;
    S.savePrefs({ mikeTips: prefs.mikeTips });
    refreshTrail();
  });
  $("toggle-timed-free").addEventListener("change", function (e) {
    prefs.timedFree = e.target.checked;
    S.savePrefs({ timedFree: prefs.timedFree });
  });
  $("btn-start-free").addEventListener("click", function () { A.unlock(); startRun("free"); });
  $("btn-quick-quiz-home").addEventListener("click", function () { A.unlock(); openQuiz(true); });
  $("btn-quick-quiz-trail").addEventListener("click", function () { openQuiz(true); });
  $("btn-leave-trail").addEventListener("click", function () {
    if (run && run.timerId) clearInterval(run.timerId);
    showView("challenges");
  });
  $("btn-toggle-ruler").addEventListener("click", function () {
    prefs.ruler = !prefs.ruler;
    S.savePrefs({ ruler: prefs.ruler });
    setInspectRuler(prefs.ruler);
    A.click();
  });
  $("btn-ruler-unit").addEventListener("click", function () {
    prefs.rulerUnit = prefs.rulerUnit === "cm" ? "in" : "cm";
    S.savePrefs({ rulerUnit: prefs.rulerUnit });
    if (inspectRuler) inspectRuler.setUnit(prefs.rulerUnit);
    this.textContent = prefs.rulerUnit === "cm" ? "cm → in" : "in → cm";
  });
  $("btn-ruler-rotate").addEventListener("click", function () { if (inspectRuler) inspectRuler.rotate(); });
  $("btn-quick-clear").addEventListener("click", function () { if (inspectBrush) inspectBrush.clear(false); });
  $("btn-close-inspect").addEventListener("click", function () {
    if (currentSign && !currentSign.answered) { $("inspect-modal").hidden = true; currentSign = null; return; }
    closeInspect();
  });
  $("btn-inspect-next").addEventListener("click", closeInspect);
  $("btn-close-quiz").addEventListener("click", closeQuiz);
  $("btn-quiz-next").addEventListener("click", closeQuiz);
  $("btn-reset").addEventListener("click", function () {
    if (window.confirm("Reset all Track & Sign progress on this device?")) {
      S.resetAll();
      lastSkill = 0;
      renderLog();
      toast("Progress reset.");
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!$("quiz-modal").hidden) closeQuiz();
    else if (!$("hunt-inspect-modal").hidden) $("btn-close-hunt-inspect").click();
    else if (!$("inspect-modal").hidden) $("btn-close-inspect").click();
    else if (!$("result-modal").hidden) $("result-modal").hidden = true;
  });
  window.addEventListener("resize", function () { if (trail) trail.resize(); });

  // resume ambience on first interaction if enabled
  document.addEventListener("pointerdown", function once() {
    A.unlock();
    if (prefs.ambience && !prefs.muted) A.setAmbience(true);
    document.removeEventListener("pointerdown", once);
  });

  applyPrefs();
  renderSkill(false);
  showView("home");

  // Debug/testing hook (read-only helpers for QA)
  window.TS_GAME = {
    startRun: startRun,
    getRun: function () { return run; },
    activeSigns: activeSigns,
    showView: showView,
    streakState: streakState,
    streakHit: streakHit,
    streakBreak: streakBreak,
    resetRunStreak: resetRunStreak,
    awardFeedback: awardFeedback,
    afterAlert: function () {
      if ($("view-trail").classList.contains("active")) continueAfterInspect();
    }
  };
})();

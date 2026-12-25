/* Track & Sign — Follow the Trail (branching wildlife tracking hunt),
 * Wildlife Camera Sightings + Sightings Album, and Predator Alerts.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  var S = window.TS_STORAGE;
  var A = window.TS_AUDIO;
  var ART = window.TS_ART;
  var esc = ART.esc;
  var $ = function (id) { return document.getElementById(id); };
  var region = window.TS_REGIONS["colorado-rockies"];
  var KIND_LABEL = { track: "Track", scat: "Scat", sign: "Rubs & Sign", plant: "Trail Plant" };
  var FORK_NAME = { left: "Left", center: "Center", right: "Right" };

  var hunt = null;
  var huntInspect = null; // { sign, brush, ruler, rulerOn }
  var alertState = null;
  var sightingHunt = null;

  function G() { return window.TS_GAME; }
  function subjectById(id) {
    return region.species.filter(function (s) { return s.id === id; })[0] || null;
  }
  function huntById(id) { return region.hunts.filter(function (h) { return h.id === id; })[0]; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* ---------------- target select ---------------- */
  function renderFollow() {
    var d = S.load();
    $("hunt-grid").innerHTML = region.hunts.map(function (h) {
      var got = !!d.sightings[h.target];
      return '<article class="card hunt-card"><div class="hunt-art">' + ART.renderSighting(region, h.target, h.name) +
        '<span class="sight-badge' + (got ? " got" : "") + '">' + (got ? "📷 Sighting captured" : "Sighting locked") + '</span></div>' +
        '<div class="hunt-body"><h2>' + esc(h.name) + '</h2><p>' + esc(h.intro) + '</p>' +
        '<div class="small muted">' + h.junctions.length + ' trail junctions · ' + Math.round(h.daylight / 60 * 10) / 10 + ' min of daylight</div>' +
        '<button class="btn btn-primary btn-sm" data-hunt="' + h.id + '">' + (d.hunts[h.id] ? "Track Again" : "Start Hunt") + '</button></div></article>';
    }).join("");
  }

  function renderHomeTargets() {
    var el = $("home-follow-targets");
    if (!el) return;
    el.innerHTML = region.hunts.map(function (h) {
      return '<button data-hunt="' + h.id + '" title="Follow the ' + esc(h.name) + '">' + ART.renderFigure(region, h.target, "track", h.name + " track") + '<span>' + esc(h.name) + '</span></button>';
    }).join("");
  }

  function playCallBtn(speciesId, name) {
    return '<button type="button" class="btn btn-secondary btn-call" data-play-call="' + esc(speciesId) + '" aria-label="Play the ' + esc(name) + ' call">🔊 Play Call</button>';
  }

  /* ---------------- album ---------------- */
  function renderAlbum() {
    var d = S.load();
    var got = region.hunts.filter(function (h) { return d.sightings[h.target]; }).length;
    $("album-progress").textContent = got + " of " + region.hunts.length + " Colorado Rockies sightings captured.";
    $("album-grid").innerHTML = region.hunts.map(function (h) {
      var s = d.sightings[h.target];
      return '<article class="card album-card"><div class="album-fig">' + (s ? ART.renderSighting(region, h.target, h.name + " sighting") : ART.silhouette(h.target)) + '</div>' +
        '<div class="album-body"><h3>' + (s ? esc(h.name) : "???") + '</h3>' +
        (s ? '<span class="muted small">📷 Captured ' + esc(s.date || "") + (s.count > 1 ? " · ×" + s.count : "") + '</span>' : '<span class="muted small">Locked — complete the ' + esc(h.name) + ' hunt</span>') +
        (s ? playCallBtn(h.target, h.name) : '') +
        '</div></article>';
    }).join("");
  }

  function renderLogAlbum() {
    var d = S.load();
    var got = region.hunts.filter(function (h) { return d.sightings[h.target]; }).length;
    if ($("log-album")) $("log-album").textContent = got + " of " + region.hunts.length + " sightings captured · " + Object.keys(d.hunts).length + " of " + region.hunts.length + " hunts completed.";
    if ($("log-streak")) $("log-streak").textContent = "Best Trail Streak: " + (d.bestStreak || 0) + " · Best Trail Score: " + (d.bestScore || 0);
    if ($("log-album-strip")) $("log-album-strip").innerHTML = region.hunts.map(function (h) {
      return '<div title="' + esc(d.sightings[h.target] ? h.name : "Locked") + '">' + (d.sightings[h.target] ? ART.renderSighting(region, h.target, h.name) : ART.silhouette(h.target)) + '</div>';
    }).join("");
  }

  /* ---------------- hunt scene ---------------- */
  function sceneSVG(j, idx, total) {
    var snow = j.substrate === "snow";
    var s = '<svg viewBox="0 0 800 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trail junction: ' + esc(j.place) + '">';
    s += '<defs><linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb8d6"/><stop offset="1" stop-color="#d9e6ea"/></linearGradient></defs>';
    var photo = region.photos && region.photos.sceneryHunt;
    if (photo) {
      // photorealistic branching trail; fork labels and sign markers are overlaid below
      s += '<image href="' + esc(photo) + '" x="0" y="0" width="800" height="520" preserveAspectRatio="xMidYMid slice"/>';
      s += '<rect width="800" height="520" fill="rgba(10,20,14,0.10)"/>';
      if (snow) s += '<rect width="800" height="520" fill="rgba(214,230,242,0.30)"/>';
    } else {
    s += '<rect width="800" height="520" fill="url(#jsky)"/>';
    s += '<path d="M0 170 L90 70 L160 130 L260 40 L370 150 L470 80 L580 150 L680 60 L800 160 L800 220 L0 220Z" fill="#7d8fa3"/>';
    s += '<path d="M260 40 L285 72 L272 66 L260 80 L246 64 L234 72Z M90 70 L110 94 L98 90 L90 100 L80 88 L70 94Z M680 60 L700 84 L690 80 L680 90 L670 78 L660 84Z" fill="#f2f6f8"/>';
    s += '<rect y="190" width="800" height="330" fill="' + (snow ? "#e6edf2" : "#8f9450") + '"/>';
    s += '<path d="M0 300 Q200 280 400 305 T800 295 V520 H0Z" fill="' + (snow ? "#d8e4ec" : "#9c8d4e") + '" opacity="0.7"/>';
    var trail = snow ? "#f7fafb" : "#c9ad7c";
    var edge = snow ? "#c3d3df" : "#b3946a";
    // incoming trail
    s += '<path d="M400 520 L400 330" stroke="' + edge + '" stroke-width="86" stroke-linecap="round"/>';
    s += '<path d="M400 520 L400 330" stroke="' + trail + '" stroke-width="70" stroke-linecap="round"/>';
    // forks
    s += '<path d="M400 330 Q300 300 150 200" stroke="' + edge + '" stroke-width="66" fill="none" stroke-linecap="round"/>';
    s += '<path d="M400 330 Q400 250 400 170" stroke="' + edge + '" stroke-width="66" fill="none" stroke-linecap="round"/>';
    s += '<path d="M400 330 Q500 300 650 200" stroke="' + edge + '" stroke-width="66" fill="none" stroke-linecap="round"/>';
    s += '<path d="M400 330 Q300 300 150 200" stroke="' + trail + '" stroke-width="52" fill="none" stroke-linecap="round"/>';
    s += '<path d="M400 330 Q400 250 400 170" stroke="' + trail + '" stroke-width="52" fill="none" stroke-linecap="round"/>';
    s += '<path d="M400 330 Q500 300 650 200" stroke="' + trail + '" stroke-width="52" fill="none" stroke-linecap="round"/>';
    // trees
    function pine(x, y, sc) {
      return '<rect x="' + (x - 3) + '" y="' + y + '" width="6" height="' + (14 * sc) + '" fill="#4a3522"/>' +
        '<path d="M' + x + ' ' + (y - 60 * sc) + ' L' + (x + 30 * sc) + ' ' + (y + 4) + ' L' + (x - 30 * sc) + ' ' + (y + 4) + ' Z" fill="#24402f"/>' +
        '<path d="M' + x + ' ' + (y - 84 * sc) + ' L' + (x + 22 * sc) + ' ' + (y - 30 * sc) + ' L' + (x - 22 * sc) + ' ' + (y - 30 * sc) + ' Z" fill="#2b4a36"/>';
    }
    s += pine(60, 330, 1.2) + pine(740, 330, 1.3) + pine(270, 200, 0.8) + pine(530, 200, 0.8) + pine(110, 470, 1) + pine(700, 480, 1.1);
    }
    // trail sign markers on incoming trail
    j.signs.forEach(function (sg, i) {
      var x = photo ? 372 + i * 62 : 360 + i * 80, y = photo ? 470 - i * 14 : 440 - i * 10;
      var done = sg.inspected;
      s += '<g class="fork-label" data-hunt-sign="' + i + '"><circle cx="' + x + '" cy="' + y + '" r="24" fill="' + (done ? "#3f9a5a" : "#f2b33d") + '" stroke="#fff8e6" stroke-width="4"/>' +
        '<text x="' + x + '" y="' + (y + 7) + '" font-size="22" text-anchor="middle" font-family="sans-serif" font-weight="bold" fill="' + (done ? "#fff" : "#1b2a20") + '">' + (done ? "✓" : "?") + '</text></g>';
    });
    // fork labels
    (photo ? [["left", 215, 215], ["center", 405, 150], ["right", 575, 225]] : [["left", 150, 170], ["center", 400, 140], ["right", 650, 170]]).forEach(function (f) {
      s += '<g class="fork-label" data-fork="' + f[0] + '"><rect x="' + (f[1] - 62) + '" y="' + (f[2] - 20) + '" width="124" height="36" rx="18" fill="rgba(18,35,28,0.86)"/>' +
        '<text x="' + f[1] + '" y="' + (f[2] + 5) + '" font-size="19" text-anchor="middle" font-family="sans-serif" font-weight="600" fill="#fbf6e8">' + FORK_NAME[f[0]] + ' Fork</text></g>';
    });
    s += '<g><rect x="16" y="16" width="250" height="34" rx="17" fill="rgba(18,35,28,0.8)"/><text x="32" y="39" font-size="18" font-family="sans-serif" fill="#fbf6e8">Junction ' + (idx + 1) + ' of ' + total + ' · ' + esc(j.place) + '</text></g>';
    return s + '</svg>';
  }

  /* ---------------- hunt flow ---------------- */
  function startHunt(id) {
    var def = huntById(id);
    if (!def) return;
    stopTimers();
    def.junctions.forEach(function (j) { j.signs.forEach(function (sg) { sg.inspected = false; }); });
    hunt = {
      def: def, idx: 0, daylight: 100, paused: false, finished: false,
      score: 0, wrongForks: 0, alertsFaced: 0, alertsClean: 0, junctionsClean: 0,
      resolved: false, alertShown: false, timer: null
    };
    G().resetRunStreak();
    $("hunt-target-name").textContent = "Target: " + def.name;
    $("hunt-target-thumb").innerHTML = ART.renderFigure(region, def.target, "track", def.name);
    G().showView("hunt");
    renderJunction();
    hunt.timer = setInterval(tick, 1000);
    A.click();
  }

  function stopTimers() {
    if (hunt && hunt.timer) { clearInterval(hunt.timer); hunt.timer = null; }
  }

  function anyModalOpen() {
    return ["inspect-modal", "quiz-modal", "hunt-inspect-modal", "alert-modal", "sighting-modal", "result-modal"].some(function (id) {
      var el = $(id); return el && !el.hidden;
    });
  }

  function tick() {
    if (!hunt || hunt.finished || hunt.paused) return;
    if (!$("view-hunt").classList.contains("active")) return;
    if (anyModalOpen()) return;
    hunt.daylight = Math.max(0, hunt.daylight - 100 / hunt.def.daylight);
    renderDaylight();
    if (hunt.daylight <= 0) endHunt(false, true);
  }

  function renderDaylight() {
    var pct = Math.round(hunt.daylight);
    $("hunt-daylight-text").textContent = pct + "%";
    $("hunt-daylight-fill").style.width = pct + "%";
    $("hunt-daylight-fill").parentNode.classList.toggle("low", pct <= 25);
    $("hunt-daylight-fill").style.transition = "width 0.9s linear";
  }

  function changeDaylight(delta) {
    hunt.daylight = Math.max(0, Math.min(100, hunt.daylight + delta));
    renderDaylight();
    if (hunt.daylight <= 0 && !hunt.finished) setTimeout(function () { endHunt(false, true); }, 600);
  }

  function renderStreakHud() {
    var st = G().streakState();
    var mult = "x" + Math.max(1, st.streak);
    ["hunt-streak", "trail-streak"].forEach(function (id) { if ($(id)) $(id).textContent = mult; });
    ["hunt-score", "trail-score"].forEach(function (id) { if ($(id)) $(id).textContent = st.score; });
    document.querySelectorAll(".streak-stat").forEach(function (el) { el.classList.toggle("hot", st.streak >= 3); });
  }

  function junction() { return hunt.def.junctions[hunt.idx]; }

  function renderJunction() {
    var j = junction();
    hunt.resolved = false;
    $("hunt-junction").textContent = "Junction " + (hunt.idx + 1) + " of " + hunt.def.junctions.length + " · " + j.place;
    $("hunt-place").textContent = j.place;
    $("hunt-stage").innerHTML = sceneSVG(j, hunt.idx, hunt.def.junctions.length);
    $("hunt-signs").innerHTML = j.signs.map(function (sg, i) {
      return '<button class="sign-card' + (sg.inspected ? " inspected" : "") + '" data-hunt-sign="' + i + '"><span class="thumb">' +
        ART.renderFigure(region, sg.subjectId, sg.kind, "Trail sign") + (sg.inspected ? "" : '<span class="cover-dot">Brush to reveal</span>') + '</span>' +
        '<span class="grow"><strong>Sign ' + (i + 1) + ': ' + KIND_LABEL[sg.kind] + '</strong><small>' +
        (sg.inspected ? esc(subjectById(sg.subjectId).name + " · " + (sg.fresh ? "fresh" : "older") + " · heads " + FORK_NAME[sg.fork]) : "Covered — tap to inspect") +
        '</small></span></button>';
    }).join("");
    $("hunt-fork-feedback").hidden = true;
    $("btn-hunt-next").hidden = true;
    document.querySelectorAll("#hunt-forks .fork-btn").forEach(function (b) { b.disabled = false; b.classList.remove("correct", "wrong"); });
    $("hunt-mike").hidden = !S.load().prefs.mikeTips;
    renderDaylight();
    renderStreakHud();
  }

  /* ---------------- hunt sign inspection ---------------- */
  function openHuntSign(i) {
    if (!hunt || hunt.finished) return;
    var sg = junction().signs[i];
    if (!sg) return;
    var coverMap = { snow: "snow", dust: "dust", needles: "needles", mud: "mud" };
    huntInspect = { sign: sg, index: i, brush: null, ruler: null, rulerOn: false };
    $("hunt-inspect-eyebrow").textContent = "Inspect Trail Sign · " + junction().place;
    $("hunt-inspect-title").textContent = KIND_LABEL[sg.kind] + " at " + junction().place;
    var fig = $("hunt-inspect-figure");
    fig.innerHTML = '<div class="fig-main">' + ART.renderFigure(region, sg.subjectId, sg.kind, "Trail sign to inspect") + '</div>';
    $("hunt-brush-status").hidden = false;
    $("hunt-brush-fill").style.width = "0%";
    $("hunt-brush-text").textContent = "🧹 Brush away the cover to reveal the sign";
    huntInspect.brush = window.TS_INSPECT.createBrush(fig, {
      cover: coverMap[junction().substrate] || "dust",
      onProgress: function (p, done) {
        $("hunt-brush-fill").style.width = Math.round(p * 100) + "%";
        if (done) revealHuntSign();
      }
    });
    if (sg.inspected) huntInspect.brush.clear(false);
    $("hunt-inspect-clues").innerHTML = "";
    $("hunt-inspect-verdict").hidden = true;
    setHuntRuler(false);
    $("hunt-inspect-modal").hidden = false;
    if (sg.inspected) revealHuntSign();
    A.inspect();
  }

  function revealHuntSign() {
    var sg = huntInspect.sign;
    sg.inspected = true;
    $("hunt-brush-status").hidden = true;
    var name = subjectById(sg.subjectId).name;
    var isTarget = sg.subjectId === hunt.def.target;
    $("hunt-inspect-clues").innerHTML =
      clue("Sign", KIND_LABEL[sg.kind] + " · " + name) +
      clue("Freshness", sg.freshText) +
      clue("Direction of travel", sg.dir) +
      clue("Target", hunt.def.name);
    var v = $("hunt-inspect-verdict");
    var good = isTarget && sg.fresh;
    v.className = "feedback " + (good ? "ok" : "bad");
    v.innerHTML = good
      ? '<strong class="head">✓ Fresh ' + esc(hunt.def.name) + ' sign</strong>This matches your target. ' + esc(sg.dir) + ' — follow the ' + FORK_NAME[sg.fork] + ' Fork.'
      : '<strong class="head">' + (isTarget ? "Older " + esc(name) + " sign" : "Not your target — " + esc(name)) + '</strong>' +
        (isTarget ? "These are your target's tracks, but they are older. " : "This sign belongs to a different animal. ") + esc(sg.freshText) + '. Look for your target\'s fresh sign before choosing a fork.';
    v.hidden = false;
    renderJunctionKeepFeedback();
  }

  function renderJunctionKeepFeedback() {
    // refresh sign cards without resetting fork state
    var j = junction();
    $("hunt-stage").innerHTML = sceneSVG(j, hunt.idx, hunt.def.junctions.length);
    $("hunt-signs").innerHTML = j.signs.map(function (sg, i) {
      return '<button class="sign-card' + (sg.inspected ? " inspected" : "") + '" data-hunt-sign="' + i + '"><span class="thumb">' +
        ART.renderFigure(region, sg.subjectId, sg.kind, "Trail sign") + (sg.inspected ? "" : '<span class="cover-dot">Brush to reveal</span>') + '</span>' +
        '<span class="grow"><strong>Sign ' + (i + 1) + ': ' + KIND_LABEL[sg.kind] + '</strong><small>' +
        (sg.inspected ? esc(subjectById(sg.subjectId).name + " · " + (sg.fresh ? "fresh" : "older") + " · heads " + FORK_NAME[sg.fork]) : "Covered — tap to inspect") +
        '</small></span></button>';
    }).join("");
  }

  function clue(k, v) { return '<div class="clue"><small>' + esc(k) + '</small>' + esc(v || "—") + '</div>'; }

  function setHuntRuler(on) {
    if (!huntInspect) return;
    huntInspect.rulerOn = on;
    if (huntInspect.ruler) { huntInspect.ruler.remove(); huntInspect.ruler = null; }
    if (on) huntInspect.ruler = window.TS_INSPECT.createRuler($("hunt-inspect-figure"), { unit: S.load().prefs.rulerUnit });
    $("btn-hunt-ruler").setAttribute("aria-pressed", on ? "true" : "false");
    $("btn-hunt-ruler").textContent = on ? "📏 Hide Field Ruler" : "📏 Field Ruler";
    $("btn-hunt-ruler-unit").hidden = !on;
    $("btn-hunt-ruler-rotate").hidden = !on;
    $("btn-hunt-ruler-unit").textContent = S.load().prefs.rulerUnit === "cm" ? "cm → in" : "in → cm";
  }

  function closeHuntInspect() {
    $("hunt-inspect-modal").hidden = true;
    var sg = huntInspect && huntInspect.sign;
    huntInspect = null;
    if (!hunt || hunt.finished || !sg) return;
    // Predator alert when fresh bear/lion sign is encountered
    var predator = null;
    if (junction().predator && sg.fresh && sg.subjectId === junction().predator) predator = junction().predator;
    else if ((sg.subjectId === "black-bear" || sg.subjectId === "mountain-lion") && sg.fresh && sg.subjectId !== hunt.def.target) predator = sg.subjectId;
    if (predator && !hunt.alertShown) {
      hunt.alertShown = true;
      openAlert(predator, "hunt");
    }
  }

  /* ---------------- forks ---------------- */
  function chooseFork(fork) {
    if (!hunt || hunt.finished || hunt.resolved) return;
    var j = junction();
    var correct = fork === j.correct;
    hunt.resolved = true;
    document.querySelectorAll("#hunt-forks .fork-btn").forEach(function (b) {
      b.disabled = true;
      var f = b.getAttribute("data-fork");
      if (f === j.correct) b.classList.add("correct");
      else if (f === fork) b.classList.add("wrong");
    });
    var fb = $("hunt-fork-feedback");
    var streakMsg = "";
    if (correct) {
      var mult = G().streakHit();
      hunt.score += 100 * mult;
      hunt.junctionsClean++;
      streakMsg = ' <span class="boost">+' + (100 * mult) + ' · Streak x' + Math.max(1, G().streakState().streak) + '</span>';
      A.correct();
    } else {
      G().streakBreak();
      hunt.wrongForks++;
      changeDaylight(-15);
      streakMsg = ' <span class="small muted">−15% daylight · streak reset</span>';
      A.wrong();
    }
    fb.className = "feedback " + (correct ? "ok" : "bad");
    fb.innerHTML = '<strong class="head">' + (correct ? "✓ Right fork — the " + FORK_NAME[fork] + " Fork!" : "✕ Wrong fork — you took the " + FORK_NAME[fork] + " Fork.") + '</strong>' +
      esc(j.explain[fork] || j.explain[j.correct]) + streakMsg;
    fb.hidden = false;
    var last = hunt.idx >= hunt.def.junctions.length - 1;
    $("btn-hunt-next").textContent = last ? "Follow to the End →" : "Next Junction →";
    $("btn-hunt-next").hidden = false;
    renderStreakHud();
  }

  function nextJunction() {
    if (!hunt || hunt.finished) return;
    if (hunt.idx >= hunt.def.junctions.length - 1) { endHunt(true, false); return; }
    hunt.idx++;
    hunt.alertShown = false;
    renderJunction();
  }

  function endHunt(reachedEnd, nightfall) {
    if (!hunt || hunt.finished) return;
    hunt.finished = true;
    stopTimers();
    if (reachedEnd && hunt.daylight > 0) {
      openSighting();
    } else {
      $("result-modal").querySelector(".eyebrow").textContent = "Follow the Trail";
      $("result-title").textContent = nightfall ? "Nightfall — the trail went cold" : "The trail went cold";
      $("result-body").innerHTML = '<p class="muted">Target: ' + esc(hunt.def.name) + '</p><p>Daylight ran out before you reached the end. Wrong forks cost daylight — read freshness and direction carefully, and try again.</p>' +
        '<div class="result-stats"><span class="stat"><small>Junctions</small><strong>' + hunt.junctionsClean + ' / ' + hunt.def.junctions.length + '</strong></span><span class="stat"><small>Trail Score</small><strong>' + G().streakState().score + '</strong></span></div>';
      $("result-modal").hidden = false;
      A.wrong();
    }
  }

  /* ---------------- sighting ---------------- */
  function openSighting() {
    sightingHunt = hunt;
    $("sighting-title").textContent = "You found the " + hunt.def.name + "!";
    $("sighting-story").textContent = hunt.def.sighting;
    $("sighting-image").innerHTML = ART.renderSighting(region, hunt.def.target, hunt.def.name + " sighting");
    $("sighting-locked").hidden = false;
    $("sighting-locked").textContent = "Frame your shot…";
    $("sighting-result").hidden = true;
    $("btn-snap").hidden = false;
    $("btn-sighting-album").hidden = true;
    $("btn-sighting-done").hidden = true;
    $("sighting-modal").hidden = false;
    var pc = $("btn-sighting-call");
    if (pc) { pc.hidden = true; pc.setAttribute("data-play-call", hunt.def.target); }
  }

  function snap() {
    if (!sightingHunt) return;
    A.shutter();
    // the animal calls right after the shutter click
    A.playCall(sightingHunt.def.target, 750);
    var pc = $("btn-sighting-call");
    if (pc) pc.hidden = false;
    var fl = $("sighting-flash");
    fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on");
    var before = S.skillPercent();
    var res = S.addSighting(sightingHunt.def.target, { date: today(), daylight: Math.round(sightingHunt.daylight) });
    S.completeHunt(sightingHunt.def.id, today());
    G().streakHit();
    $("sighting-locked").textContent = "📷 Captured!";
    var after = S.skillPercent();
    var r = $("sighting-result");
    r.innerHTML = '<strong class="head">📷 ' + esc(sightingHunt.def.name) + ' sighting saved to your Wildlife Sightings Album!</strong>' +
      'Daylight remaining: ' + Math.round(sightingHunt.daylight) + '% · Trail Score: ' + G().streakState().score +
      (res.isNew ? '<br /><span class="boost">+' + S.WEIGHTS.sighting + '% Tracking Skill · New sighting</span>' : '<br /><span class="small muted">You already had this sighting in your album.</span>');
    r.hidden = false;
    $("btn-snap").hidden = true;
    $("btn-sighting-album").hidden = false;
    $("btn-sighting-done").hidden = false;
    if (res.isNew && after > before) G().awardFeedback(before, "new " + sightingHunt.def.name + " sighting");
    renderStreakHud();
  }

  /* ---------------- predator alerts ---------------- */
  function openAlert(predatorId, source) {
    var def = region.predatorAlerts[predatorId];
    if (!def) return;
    alertState = { predator: predatorId, def: def, source: source, left: def.seconds, total: def.seconds, paused: false, answered: false, timer: null };
    $("alert-title").textContent = def.title.replace("Predator Alert! ", "");
    $("alert-situation").textContent = def.situation;
    var order = def.choices.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) { var k = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[k]; order[k] = t; }
    var letters = ["A", "B", "C", "D"];
    $("alert-options").innerHTML = order.map(function (ci, n) {
      return '<button class="option" data-alert-choice="' + ci + '"><span class="letter">' + letters[n] + '</span><span>' + esc(def.choices[ci]) + '</span></button>';
    }).join("");
    $("alert-feedback").hidden = true;
    $("btn-alert-next").hidden = true;
    $("btn-alert-pause").setAttribute("aria-pressed", "false");
    $("btn-alert-pause").textContent = "⏸ Pause";
    $("alert-modal").hidden = false;
    renderAlertBar();
    alertState.timer = setInterval(function () {
      if (!alertState || alertState.answered || alertState.paused) return;
      alertState.left -= 0.1;
      renderAlertBar();
      if (alertState.left <= 0) resolveAlert(null, true);
    }, 100);
    A.alert(predatorId);
  }

  function renderAlertBar() {
    var pct = Math.max(0, alertState.left / alertState.total * 100);
    $("alert-bar").style.width = pct + "%";
    $("alert-timer-text").textContent = (alertState.paused ? "Paused · " : "") + Math.ceil(Math.max(0, alertState.left)) + "s to make the safety call";
  }

  function resolveAlert(choice, timedOut) {
    if (!alertState || alertState.answered) return;
    alertState.answered = true;
    clearInterval(alertState.timer);
    var def = alertState.def;
    var correct = !timedOut && choice === def.answer;
    document.querySelectorAll("#alert-options .option").forEach(function (b) {
      b.disabled = true;
      var id = parseInt(b.getAttribute("data-alert-choice"), 10);
      if (id === def.answer) b.classList.add("correct");
      else if (id === choice) b.classList.add("wrong");
    });
    var before = S.skillPercent();
    var extra = "";
    if (hunt && alertState.source === "hunt") hunt.alertsFaced++;
    if (correct) {
      var mult = G().streakHit();
      if (hunt && alertState.source === "hunt") { hunt.alertsClean++; changeDaylight(5); }
      var cr = S.creditAlert(alertState.predator);
      extra = ' <span class="boost">Streak x' + Math.max(1, G().streakState().streak) + ' preserved' + (alertState.source === "hunt" ? " · +5% daylight" : "") + '</span>' +
        (cr.credited ? ' <span class="boost">+' + S.WEIGHTS.alert + '% Tracking Skill</span>' : "");
      A.correct();
      if (cr.credited) G().awardFeedback(before, "clean predator safety call");
    } else {
      G().streakBreak();
      if (hunt && alertState.source === "hunt") changeDaylight(-10);
      extra = ' <span class="small muted">Streak reset' + (alertState.source === "hunt" ? " · −10% daylight" : "") + '</span>';
      A.wrong();
    }
    void mult;
    var fb = $("alert-feedback");
    fb.className = "feedback " + (correct ? "ok" : "bad");
    fb.innerHTML = '<strong class="head">' + (timedOut ? "⏱ Time's up!" : correct ? "✓ Clean safety call!" : "✕ Not the safest call.") + '</strong>' +
      '<span class="why-label">Best call: ' + esc(def.choices[def.answer]) + '.</span> <span class="why-label">Why:</span> ' + esc(def.why) + extra;
    fb.hidden = false;
    $("btn-alert-next").hidden = false;
    renderStreakHud();
  }

  function closeAlert() {
    if (alertState && alertState.timer) clearInterval(alertState.timer);
    if (alertState && !alertState.answered) resolveAlert(null, true);
    $("alert-modal").hidden = true;
    alertState = null;
    if (G().afterAlert) G().afterAlert();
  }

  /* ---------------- events ---------------- */
  document.addEventListener("click", function (e) {
    var hb = e.target.closest("[data-hunt]");
    if (hb) { A.unlock(); startHunt(hb.getAttribute("data-hunt")); return; }
    if (!$("view-hunt").classList.contains("active") && !e.target.closest("#hunt-inspect-modal")) {
      // allow modal interactions only
    }
    var hs = e.target.closest("[data-hunt-sign]");
    if (hs && (hs.closest("#view-hunt"))) { openHuntSign(parseInt(hs.getAttribute("data-hunt-sign"), 10)); return; }
    var fk = e.target.closest("[data-fork]");
    if (fk && fk.closest("#view-hunt")) { chooseFork(fk.getAttribute("data-fork")); return; }
    var ac = e.target.closest("[data-alert-choice]");
    if (ac) { resolveAlert(parseInt(ac.getAttribute("data-alert-choice"), 10), false); return; }
  });

  $("btn-leave-hunt").addEventListener("click", function () { stopTimers(); hunt = null; G().showView("follow"); });
  $("btn-hunt-pause").addEventListener("click", function () {
    if (!hunt) return;
    hunt.paused = !hunt.paused;
    this.setAttribute("aria-pressed", hunt.paused ? "true" : "false");
    this.textContent = hunt.paused ? "▶ Resume" : "⏸ Pause";
    document.querySelector(".daylight-wrap").classList.toggle("paused", hunt.paused);
  });
  $("btn-hunt-next").addEventListener("click", nextJunction);
  $("btn-close-hunt-inspect").addEventListener("click", closeHuntInspect);
  $("btn-hunt-inspect-done").addEventListener("click", closeHuntInspect);
  $("btn-hunt-quick-clear").addEventListener("click", function () { if (huntInspect && huntInspect.brush) huntInspect.brush.clear(false); });
  $("btn-hunt-ruler").addEventListener("click", function () { setHuntRuler(!(huntInspect && huntInspect.rulerOn)); A.click(); });
  $("btn-hunt-ruler-unit").addEventListener("click", function () {
    var u = S.load().prefs.rulerUnit === "cm" ? "in" : "cm";
    S.savePrefs({ rulerUnit: u });
    if (huntInspect && huntInspect.ruler) huntInspect.ruler.setUnit(u);
    this.textContent = u === "cm" ? "cm → in" : "in → cm";
  });
  $("btn-hunt-ruler-rotate").addEventListener("click", function () { if (huntInspect && huntInspect.ruler) huntInspect.ruler.rotate(); });
  $("btn-alert-pause").addEventListener("click", function () {
    if (!alertState || alertState.answered) return;
    alertState.paused = !alertState.paused;
    this.setAttribute("aria-pressed", alertState.paused ? "true" : "false");
    this.textContent = alertState.paused ? "▶ Resume" : "⏸ Pause";
    renderAlertBar();
  });
  $("btn-alert-next").addEventListener("click", closeAlert);
  $("btn-snap").addEventListener("click", snap);

  window.addEventListener("resize", function () {
    if (huntInspect && huntInspect.brush && !huntInspect.brush.cleared) huntInspect.brush.resize();
  });

  window.TS_HUNT = {
    startHunt: startHunt,
    renderFollow: renderFollow,
    renderHomeTargets: renderHomeTargets,
    renderAlbum: renderAlbum,
    renderLogAlbum: renderLogAlbum,
    renderStreakHud: renderStreakHud,
    openAlert: openAlert,
    isAlertOpen: function () { return !$("alert-modal").hidden; },
    getHunt: function () { return hunt; },
    getHuntInspect: function () { return huntInspect; },
    stopTimers: stopTimers
  };
})();

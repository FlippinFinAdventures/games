/* Fin's Ice Toss — game flow, controls, camera, scoring, reactions.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  const P = window.IcePhysics;
  const Art = window.IceArt;
  const Audio = window.IceAudio;
  const Store = window.IceTossStorage;
  const CFG = P.CFG;

  const $ = (sel) => document.querySelector(sel);
  const canvas = $("#game");
  const ctx = canvas.getContext("2d");
  const portrait = $("#fin-portrait");
  const pctx = portrait.getContext("2d");

  // Logical canvas size (16:9). The element scales with CSS.
  const W = 1280, H = 720;
  const ICE_Y = 585;       // screen y of the ice "ground line" where Fin slides (front plane)
  const HORIZON_Y = 250;
  const SQUASH = 0.34;     // perspective foreshortening of circles on the ice

  const MODES = {
    classic: { label: "Classic · 5 Toss", tosses: 5, wind: false, preview: 0.32, distances: [30, 30, 32, 28, 31] },
    windy: { label: "Windy Lake · 5 Toss", tosses: 5, wind: true, preview: 0.12, distances: [28, 33, 30, 35, 31] },
    free: { label: "Free Toss · Practice", tosses: Infinity, wind: false, preview: 0.32, distances: [30] }
  };

  const QUIPS = {
    ready: ["Ready when you are, Mike!", "Not the basket again…", "Make it a gentle one, Mike!", "Do I get a say in this?"],
    flightHigh: ["Too high, Mike!", "WOOAAAH!", "I can see the whole lake!"],
    flightLow: ["Incoming!", "WOOAAAH!", "Skimming! Skimming!"],
    flight: ["WOOAAAH!", "Incoming!", "Not the basket!"],
    basket: ["BASKET?! Oh come on!", "Okay, nice shot… don't get cocky.", "Wicker! Why is it always wicker?"],
    rim: ["DOINK! Watch the scales!", "Off the rim—I'm free!", "DOINK! Ha! Missed the bucket!"],
    inner: ["Whoa, too close to that bucket!", "Yikes! Right next to the basket!"],
    middle: ["Close only counts in horseshoes, Mike!", "Eh, middle of the road."],
    outer: ["Close only counts in horseshoes, Mike!", "Outer ring? I'll take it… wait, no."],
    past: ["Weeeee—see ya in the next county!", "Too slick for ya!", "Wheee! Ice skating!"],
    short: ["Haha, almost back in the hole!", "Short and sweet, Mike!", "Did you even try?"],
    streak: ["Alright, who taught Mike how to curl a trout?!", "Okay, this is getting ridiculous!"],
    wall: ["Bonk! Basket's tougher than it looks!", "Ow! Walked right into the bucket!"]
  };
  const EXPR = { ready: "happy", flight: "scared", basket: "stunned", rim: "dizzy", inner: "nervous", middle: "cheeky", outer: "cheeky", past: "smug", short: "laugh", streak: "proud", wall: "dizzy" };
  const ZONE_LABEL = { basket: "SWISH! In the basket", inner: "Inner Ring", middle: "Middle Ring", outer: "Outer Ring", short: "Too Short", past: "Way Past" };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const state = {
    mode: "classic",
    phase: "ready",       // ready | flight | slide | basket | result | summary
    tossIndex: 0,
    score: 0,
    streak: 0,
    bestStreakRound: 0,
    swishes: 0,
    throws: [],
    angle: 45,
    power: 0.55,
    targetX: 30,
    windMph: 0,
    shot: null,
    time: 0,
    particles: [],
    floaters: [],
    quip: null,
    expr: "happy",
    mikePose: "idle",
    resultTimer: 0,
    highlight: null,
    camera: { x: 0, zoom: 1 },
    stats: Store.load(),
    lastResult: null,
    shakeT: 0
  };

  // ---------- Layout mapping ----------
  function baseScale() {
    // Equal x/y scale chosen so the highest lob (~40 ft) stays on screen:
    // 545 px of sky above the ice line / ~41 ft.
    return 19;
  }
  const SCALE = baseScale(); // px per foot (equal horizontal & vertical scale)
  const ORIGIN_X = 175; // screen x of the ice hole (world x = 0)

  function worldToScreen(x, y) {
    return { x: ORIGIN_X + x * SCALE, y: ICE_Y - y * SCALE };
  }

  // ---------- Setup ----------
  function setMode(mode, silent) {
    if (!MODES[mode]) mode = "classic";
    state.mode = mode;
    document.querySelectorAll(".mode-tab").forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    state.stats.lastMode = mode;
    Store.save(state.stats);
    newRound(silent);
  }

  function roundDistance(i) {
    const m = MODES[state.mode];
    if (state.mode === "free") return 27 + Math.round(Math.random() * 9);
    return m.distances[i % m.distances.length];
  }
  function roundWind() {
    if (!MODES[state.mode].wind) return 0;
    const mag = 2 + Math.random() * 6;
    return Math.round((Math.random() < 0.5 ? -1 : 1) * mag * 10) / 10;
  }

  function newRound() {
    state.tossIndex = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreakRound = 0;
    state.swishes = 0;
    state.throws = [];
    $("#summary-modal").hidden = true;
    renderLog();
    prepareToss();
  }

  function prepareToss() {
    state.phase = "ready";
    state.shot = null;
    padUi.kbAim = false; padUi.drag = null; padUi.hoverCancel = false;
    state.targetX = roundDistance(state.tossIndex);
    state.windMph = roundWind();
    state.highlight = null;
    state.particles = [];
    state.floaters = [];
    state.mikePose = "idle";
    state.lastResult = null;
    setReaction("ready", pick(QUIPS.ready));
    state.quip = null;
    $("#stage-banner").hidden = true;
    $("#result-title").textContent = "Set your toss";
    $("#result-points").textContent = "—";
    $("#result-dist").textContent = "—";
    $("#result-detail").textContent = "Target is " + state.targetX + " ft out" + (state.windMph ? " · wind " + windText() : "") + ". Drag on the Launch Pad and let go to toss Fin!";
    updatePadUi();
    Audio.play("reel");
    updateHud();
  }

  function windText() {
    if (!state.windMph) return "Calm";
    return Math.abs(state.windMph).toFixed(0) + " mph " + (state.windMph > 0 ? "→" : "←");
  }

  function updatePadUi() {
    const nb = $("#next-btn");
    const ov = $("#pad-overlay");
    const m = MODES[state.mode];
    if (state.phase === "result") {
      const label = state.tossIndex >= m.tosses ? "See Results" : "Next Toss";
      nb.hidden = false; nb.textContent = label;
      ov.hidden = false; $("#pad-overlay-text").textContent = label + " ▸";
    } else {
      nb.hidden = true; ov.hidden = true;
    }
    const hint = $("#pad-hint");
    if (state.phase === "ready") hint.innerHTML = "Press and drag inside the pad to aim. <strong>Let go to toss Fin!</strong>";
    else if (state.phase === "result") hint.innerHTML = "<strong>Tap the pad</strong> or press Next Toss to continue.";
    else hint.innerHTML = "Fin is on his way…";
  }

  function updateHud() {
    const m = MODES[state.mode];
    $("#hud-toss-label").textContent = "Toss";
    const shown = Math.max(1, state.throws.length + (state.phase === "result" || state.phase === "summary" ? 0 : 1));
    if (m.tosses === Infinity) $("#hud-toss").textContent = String(shown);
    else $("#hud-toss").textContent = Math.min(shown, m.tosses) + " / " + m.tosses;
    $("#hud-score").textContent = String(state.score);
    $("#hud-streak").textContent = String(state.streak);
    $("#hud-best").textContent = String(state.stats.highScore);
    $("#hud-wind").textContent = windText();
    $("#hud-wind-wrap").style.opacity = MODES[state.mode].wind ? "1" : "0.6";
  }

  function setReaction(kind, text) {
    state.expr = EXPR[kind] || "happy";
    const q = $("#fin-quote");
    q.textContent = text;
    const b = $("#fin-bubble");
    b.classList.remove("bump");
    void b.offsetWidth;
    b.classList.add("bump");
  }

  // ---------- Controls: 2D Launch Pad ----------
  // X axis = Power (10% .. 100%), Y axis = Height/Loft (15° .. 75°).
  // Press + drag to aim, release to toss. Release inside the bottom-left Cancel corner to back out.
  const pad = $("#launch-pad");
  const pctx2 = pad.getContext("2d");
  const PAD = { P_MIN: 0.10, P_MAX: 1.0, A_MIN: 15, A_MAX: 75, CANCEL: 0.08 };
  const padUi = { drag: null, hoverCancel: false, kbAim: false, w: 900, h: 220, lastToss: null, flash: 0 };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const powerToNx = (p) => clamp01((p - PAD.P_MIN) / (PAD.P_MAX - PAD.P_MIN));
  const angleToNy = (a) => clamp01((a - PAD.A_MIN) / (PAD.A_MAX - PAD.A_MIN));

  function padPlot() {
    // plot area inside the canvas, leaving room for axis labels
    const w = padUi.w, h = padUi.h;
    const left = w < 520 ? 36 : 46, right = 22, top = 22, bottom = w < 520 ? 24 : 26;
    return { x: left, y: top, w: w - left - right, h: h - top - bottom };
  }
  function padPointToNorm(e) {
    const r = pad.getBoundingClientRect();
    const cx = (e.clientX - r.left) * (padUi.w / r.width);
    const cy = (e.clientY - r.top) * (padUi.h / r.height);
    const pl = padPlot();
    return { nx: clamp01((cx - pl.x) / pl.w), ny: clamp01(1 - (cy - pl.y) / pl.h) };
  }
  function applyNorm(n) {
    state.power = PAD.P_MIN + n.nx * (PAD.P_MAX - PAD.P_MIN);
    state.angle = PAD.A_MIN + n.ny * (PAD.A_MAX - PAD.A_MIN);
  }
  const inCancel = (n) => n.nx < PAD.CANCEL && n.ny < PAD.CANCEL;

  function syncControls() { /* pad is redrawn every frame from state */ }

  pad.addEventListener("pointerdown", (e) => {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    Audio.unlock();
    try { pad.setPointerCapture(e.pointerId); } catch (_) {}
    if (state.phase === "result") { padUi.drag = { id: e.pointerId, advance: true }; return; }
    if (state.phase !== "ready" || padUi.drag) return;
    const n = padPointToNorm(e);
    padUi.drag = { id: e.pointerId, prevAngle: state.angle, prevPower: state.power, n, moved: false, sx: e.clientX, sy: e.clientY };
    padUi.kbAim = false;
    applyNorm(n);
    padUi.hoverCancel = inCancel(n);
  });
  pad.addEventListener("pointermove", (e) => {
    const d = padUi.drag;
    if (!d || d.id !== e.pointerId || d.advance) return;
    e.preventDefault();
    if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 3) d.moved = true;
    const n = padPointToNorm(e);
    d.n = n;
    applyNorm(n);
    padUi.hoverCancel = inCancel(n);
  });
  function endDrag(e, cancelled) {
    const d = padUi.drag;
    if (!d || d.id !== e.pointerId) return;
    padUi.drag = null;
    padUi.hoverCancel = false;
    try { pad.releasePointerCapture(e.pointerId); } catch (_) {}
    if (d.advance) {
      if (!cancelled && state.phase === "result") nextToss();
      return;
    }
    if (state.phase !== "ready") return;
    const n = d.n;
    if (cancelled || inCancel(n)) {
      state.angle = d.prevAngle; state.power = d.prevPower;
      padUi.flash = 0.8;
      Audio.play("tick");
      return;
    }
    launchFromPad();
  }
  pad.addEventListener("pointerup", (e) => endDrag(e, false));
  pad.addEventListener("pointercancel", (e) => endDrag(e, true));
  pad.addEventListener("contextmenu", (e) => e.preventDefault());
  $("#next-btn").addEventListener("click", () => { Audio.unlock(); if (state.phase === "result") nextToss(); });

  function launchFromPad() {
    padUi.lastToss = { angle: state.angle, power: state.power };
    toss();
  }

  document.querySelectorAll(".mode-tab").forEach((b) => b.addEventListener("click", () => { Audio.unlock(); setMode(b.dataset.mode); }));

  const muteBtn = $("#mute-btn");
  function applyMute() {
    Audio.setMuted(state.stats.muted);
    muteBtn.textContent = state.stats.muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-pressed", state.stats.muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", state.stats.muted ? "Unmute sound" : "Mute sound");
  }
  muteBtn.addEventListener("click", () => { state.stats.muted = !state.stats.muted; Store.save(state.stats); applyMute(); if (!state.stats.muted) Audio.play("tick"); });

  $("#play-again-btn").addEventListener("click", () => { Audio.unlock(); newRound(); });

  document.addEventListener("keydown", (e) => {

    if (e.key === " " || e.key === "Enter") {
      if (e.target && e.target.tagName === "BUTTON" && e.target.id !== "next-btn") return;
      e.preventDefault(); Audio.unlock(); primaryAction(); return;
    }
    if (state.phase !== "ready") return;
    let used = true;
    if (e.key.startsWith("Arrow")) padUi.kbAim = true;
    if (e.key === "ArrowUp") state.angle = Math.min(75, state.angle + 1);
    else if (e.key === "ArrowDown") state.angle = Math.max(15, state.angle - 1);
    else if (e.key === "ArrowRight") state.power = Math.min(1, Math.round((state.power + 0.01) * 100) / 100);
    else if (e.key === "ArrowLeft") state.power = Math.max(0.10, Math.round((state.power - 0.01) * 100) / 100);
    else used = false;
    if (used) { e.preventDefault(); syncControls(); }
  });

  function primaryAction() {
    if (state.phase === "ready") launchFromPad();
    else if (state.phase === "result") nextToss();
    else if (state.phase === "summary") newRound();
  }

  // ---------- Throw ----------
  function toss() {
    state.phase = "flight";
    state.mikePose = "throw";
    updatePadUi();
    state.shot = P.createThrow({ angle: state.angle, power: state.power, targetX: state.targetX, windMph: state.windMph });
    state.processed = 0;
    state.flightQuipDone = false;
    Audio.play("whoosh");
    const kind = state.angle >= 58 ? "flightHigh" : state.angle <= 28 ? "flightLow" : "flight";
    setReaction("flight", pick(QUIPS[kind]));
    updateHud();
  }

  function nextToss() {
    const m = MODES[state.mode];
    if (state.tossIndex >= m.tosses) { showSummary(); return; }
    prepareToss();
  }

  // ---------- Particles ----------
  function puff(x, y, n, color, spread, up) {
    for (let i = 0; i < n; i++) {
      state.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * spread,
        vy: -Math.random() * up - 10,
        life: 0.5 + Math.random() * 0.5,
        age: 0,
        r: 2 + Math.random() * 4,
        color: color || "rgba(255,255,255,0.9)",
        g: 60
      });
    }
  }
  function floater(x, y, text, color, kind) {
    state.floaters.push({ x, y, text, color: color || "#183a2c", age: 0, life: 1.6, kind: kind || "fx" });
  }
  function banner(text) {
    const b = $("#stage-banner");
    b.textContent = text;
    b.hidden = false;
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  }

  function handleEvents(s) {
    for (; state.processed < s.events.length; state.processed++) {
      const e = s.events[state.processed];
      const sp = worldToScreen(e.x || 0, e.y || 0);
      if (e.type === "swish") {
        Audio.play("swish");
        puff(sp.x, sp.y - 10, 26, "rgba(255,255,255,0.95)", 160, 150);
        banner("SWISH!");
        state.shakeT = 0.2;
      } else if (e.type === "rim") {
        Audio.play("doink");
        puff(sp.x, sp.y, 12, "rgba(240,212,154,0.95)", 120, 120);
        floater(sp.x, sp.y - 40, "DOINK!", "#c95224");
        setReaction("rim", pick(QUIPS.rim));
        state.shakeT = 0.25;
      } else if (e.type === "land") {
        Audio.play("land");
        puff(sp.x, sp.y, 16, "rgba(235,247,255,0.95)", 140, 90);
        Audio.slideStart();
      } else if (e.type === "wall") {
        Audio.play("bump");
        puff(sp.x, sp.y - 6, 10, "rgba(235,247,255,0.95)", 90, 80);
        floater(sp.x, sp.y - 50, "BONK!", "#c95224");
      }
    }
  }

  // ---------- Scoring ----------
  function settleThrow() {
    const s = state.shot;
    const r = s.result;
    Audio.slideStop();
    let pts = r.points;
    let bonus = 0;
    if (pts > 0) {
      state.streak++;
      bonus = Math.min(30, (state.streak - 1) * 5) + (r.inBasket && state.streak > 1 ? 10 : 0);
    } else {
      state.streak = 0;
    }
    state.bestStreakRound = Math.max(state.bestStreakRound, state.streak);
    pts += bonus;
    state.score += pts;
    if (r.inBasket) state.swishes++;
    state.tossIndex++;
    const rec = { n: state.throws.length + 1, zone: r.zone, points: pts, bonus, distFt: r.distFt, angle: s.angle, power: s.power, targetX: s.targetX, rimHits: r.rimHits, wallBump: r.wallBump };
    state.throws.push(rec);
    state.lastResult = rec;

    // stats
    const st = state.stats;
    st.totalTosses++;
    if (r.inBasket) st.totalSwishes++;
    st.bestStreak = Math.max(st.bestStreak, state.streak);
    Store.save(st);

    // reactions
    let kind = r.zone;
    if (r.rimHits && !r.inBasket && r.zone !== "past") kind = "rim";
    if (r.wallBump && !r.rimHits) kind = "wall";
    let quote = pick(QUIPS[kind] || QUIPS.middle);
    if (state.streak >= 3 && pts > 0) { kind = "streak"; quote = pick(QUIPS.streak); }
    setReaction(kind, quote);
    state.quip = { text: quote, age: 0 };

    state.highlight = r.inBasket ? "basket" : (["inner", "middle", "outer"].includes(r.zone) ? r.zone : null);
    state.mikePose = pts >= 60 ? "cheer" : pts > 0 ? "idle" : "shrug";

    if (r.inBasket) { Audio.play("jingle"); banner("SWISH! +" + pts); }
    else if (pts > 0) { banner(ZONE_LABEL[r.zone] + " · +" + pts); if (pts >= 60) Audio.play("jingle"); }
    else { banner(ZONE_LABEL[r.zone] + " · 0"); Audio.play("sad"); }

    const stopSp = worldToScreen(r.stopX, 0);
    floater(stopSp.x, stopSp.y - (r.inBasket ? 150 : 125), (pts > 0 ? "+" + pts : "0") + (bonus ? " (incl. +" + bonus + " streak)" : ""), pts > 0 ? "#c95224" : "#5f5a4f", "score");

    // result card
    $("#result-title").textContent = ZONE_LABEL[r.zone] + (r.rimHits && !r.inBasket ? " (rim DOINK)" : r.wallBump ? " (basket bump)" : "");
    $("#result-points").textContent = "+" + pts;
    $("#result-dist").textContent = r.inBasket ? "0 in · basket" : P.formatFeetInches(r.distFt) + (r.signedDistFt < 0 ? " short" : " past");
    const slideTxt = r.inBasket ? "Fin dropped straight into the basket." : "Landed " + P.formatFeetInches(Math.abs(r.landX - 0)) + " from the hole and slid " + P.formatFeetInches(r.slideFt) + ".";
    $("#result-detail").textContent = slideTxt;

    renderLog();
    state.phase = "result";
    const m = MODES[state.mode];
    updatePadUi();
    updateHud();
  }

  function renderLog() {
    const ol = $("#throw-log");
    ol.innerHTML = "";
    state.throws.forEach((t) => {
      const li = document.createElement("li");
      if (t.zone === "basket") li.classList.add("swish");
      li.innerHTML = "<span>#" + t.n + " · " + ZONE_LABEL[t.zone] + "</span><span class=\"pts\">+" + t.points + "</span>";
      ol.appendChild(li);
    });
  }

  function rankFor(score) {
    if (state.mode === "free") return "Practice Ace";
    if (score >= 350) return "Lake Legend";
    if (score >= 220) return "Bucket Sniper";
    if (score >= 100) return "Ice Skimmer";
    return "Frozen Rookie";
  }

  function showSummary() {
    state.phase = "summary";
    const m = MODES[state.mode];
    const st = state.stats;
    const total = state.score;
    const newBest = m.tosses !== Infinity && total > st.highScore;
    if (m.tosses !== Infinity) st.highScore = Math.max(st.highScore, total);
    Store.save(st);
    $("#summary-mode").textContent = m.label;
    $("#sum-total").textContent = String(total);
    $("#sum-swishes").textContent = String(state.swishes);
    $("#sum-best").textContent = String(state.throws.reduce((a, t) => Math.max(a, t.points), 0));
    $("#sum-streak").textContent = String(state.bestStreakRound);
    $("#summary-rank").textContent = rankFor(total);
    $("#summary-note").textContent = (newBest ? "New high score! " : "") + "All-time best: " + st.highScore + " · Best streak: " + st.bestStreak + " · Total swishes: " + st.totalSwishes + " · Total tosses: " + st.totalTosses;
    const ol = $("#summary-log");
    ol.innerHTML = "";
    state.throws.forEach((t) => {
      const li = document.createElement("li");
      if (t.zone === "basket") li.classList.add("swish");
      li.innerHTML = "<span>#" + t.n + " · " + ZONE_LABEL[t.zone] + " · " + (t.zone === "basket" ? "basket" : P.formatFeetInches(t.distFt)) + "</span><span class=\"pts\">+" + t.points + "</span>";
      ol.appendChild(li);
    });
    $("#summary-modal").hidden = false;
    updatePadUi();
    Audio.play("roundEnd");
    updateHud();
  }

  // ---------- Update ----------
  function update(dt) {
    state.time += dt;
    const s = state.shot;
    if (s && (state.phase === "flight" || state.phase === "slide" || state.phase === "basket")) {
      let acc = dt;
      const step = CFG.DT;
      while (acc > 0 && s.phase !== "done") {
        P.step(s, Math.min(step, acc));
        acc -= step;
      }
      if (s.phase === "slide") state.phase = "slide";
      if (s.phase === "basket") state.phase = "basket";
      handleEvents(s);
      if (s.phase === "slide") {
        const sp = worldToScreen(s.x, 0);
        Audio.slideLevel(Math.min(1, Math.abs(s.vx) / 25));
        if (Math.random() < dt * 30 && Math.abs(s.vx) > 1) puff(sp.x - Math.sign(s.vx) * 20, sp.y, 1, "rgba(240,250,255,0.9)", 60, 50);
      }
      if (s.phase === "done") settleThrow();
    }

    // particles
    state.particles.forEach((p) => { p.age += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; });
    state.particles = state.particles.filter((p) => p.age < p.life);
    state.floaters.forEach((f) => { f.age += dt; f.y -= 22 * dt; });
    state.floaters = state.floaters.filter((f) => f.age < f.life);
    if (state.quip) state.quip.age += dt;
    if (state.shakeT > 0) state.shakeT -= dt;

    // camera: zoom out smoothly when Fin flies high or slides far, then ease back
    let targetCamX = 0, targetZoom = 1;
    {
      let topY = ICE_Y, rightX = 0;
      const consider = (x, y) => { const q = worldToScreen(x, y); topY = Math.min(topY, q.y - 30); rightX = Math.max(rightX, q.x + 44); };
      if (s && state.phase !== "ready" && state.phase !== "result") {
        consider(s.x, s.y + 3);
        s.trail.forEach((p) => consider(p.x, p.y + 2));
      } else if (state.phase === "ready") {
        const pts = P.predictArc({ angle: state.angle, power: state.power, targetX: state.targetX, windMph: state.windMph }, 1);
        pts.forEach((p) => consider(p.x, p.y + 3));
      } else if (s) {
        consider(s.x, 0);
      }
      const farTarget = worldToScreen(state.targetX + CFG.RING_OUTER + 9, 0).x;
      rightX = Math.max(rightX, farTarget);
      const needTop = 46;
      const anchor = H + 60;
      if (topY < needTop) targetZoom = Math.min(targetZoom, (anchor - needTop) / (anchor - topY));
      targetZoom = Math.max(0.55, targetZoom);
      // pan right (instead of zooming way out) when Fin slides far past the target
      const zoomedRight = W / 2 + (rightX - W / 2) * targetZoom;
      if (zoomedRight > W - 20) targetCamX = (zoomedRight - (W - 20)) / targetZoom;
    }
    state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 4);
    const zk = targetZoom < state.camera.zoom ? 6 : 2.2;
    state.camera.zoom += (targetZoom - state.camera.zoom) * Math.min(1, dt * zk);
  }

  // ---------- Draw ----------
  function draw() {
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    if (state.shakeT > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
    const cam = state.camera;
    const anchorY = H + 60;
    ctx.translate(W / 2, anchorY); ctx.scale(cam.zoom, cam.zoom); ctx.translate(-W / 2 - cam.x, -anchorY);
    Art.drawBackdrop(ctx, W, H, HORIZON_Y, ICE_Y, state.time);

    // target
    const tc = worldToScreen(state.targetX, 0);
    const radii = [CFG.RING_INNER * SCALE, CFG.RING_MIDDLE * SCALE, CFG.RING_OUTER * SCALE];
    Art.drawRings(ctx, tc.x, tc.y, radii, SQUASH, state.highlight && state.highlight !== "basket" ? state.highlight : null);

    // ring labels on the ice (front edge)
    ctx.save();
    ctx.font = "700 15px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(24,58,44,0.75)";
    const lab = (r, txt, col) => { ctx.fillStyle = col; ctx.fillText(txt, tc.x, tc.y + r * SQUASH + 16); };
    ctx.restore();

    const bg = Art.basketGeom(tc.x, tc.y, CFG.BASKET_RIM_R * SCALE, CFG.BASKET_RIM_H * SCALE, SQUASH * 1.25);
    Art.drawBasketBack(ctx, bg);

    // distance marker near target
    ctx.save();
    ctx.font = "700 18px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(24,58,44,0.8)";
    ctx.fillText("Target · " + state.targetX + " ft", tc.x, tc.y + radii[2] * SQUASH + 40);
    ctx.restore();

    // wind flag near the shoreline, right side
    if (MODES[state.mode].wind || true) {
      Art.drawWindFlag(ctx, W - 90, ICE_Y - 150, 1, state.windMph, state.time);
      ctx.save();
      ctx.font = "700 17px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#183a2c";
      ctx.fillText(state.windMph ? "Wind " + windText() : "Calm", W - 90, ICE_Y - 128);
      ctx.restore();
    }

    // ice hole + gear
    const hole = worldToScreen(0, 0);
    Art.drawIceHole(ctx, hole.x, hole.y + 6, 46);
    drawGear(ctx, hole.x - 78, hole.y + 10);

    // Mike
    const mike = worldToScreen(-2.6, 0);
    Art.drawMike(ctx, mike.x, mike.y + 4, 1.05, state.mikePose, state.time, 1);

    const s = state.shot;
    const finLen = 64; // drawn size (px); physics uses CFG.FIN_HALF_LEN

    // Fin held by Mike when ready
    if (state.phase === "ready") {
      const rel = worldToScreen(CFG.RELEASE_X, CFG.RELEASE_Y);
      const wig = Math.sin(state.time * 6) * 0.08;
      drawAimIndicator(rel);
      drawPreview();
      const held = heldFinPos();
      Art.drawFin(ctx, held.x, held.y, finLen, -state.angle * Math.PI / 180 * 0.55 + wig, "happy", state.time, { wiggle: true });
    } else if (s) {
      // trail
      if (s.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        s.trail.forEach((p, i) => { const q = worldToScreen(p.x, p.y); if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); });
        ctx.stroke();
        ctx.restore();
      }
      const inBasket = s.phase === "basket" || (s.result && s.result.inBasket);
      const fp = worldToScreen(s.x, s.y);
      let rot = 0, expr = state.expr, wig = false;
      if (s.phase === "flight") { rot = -Math.atan2(s.vy, Math.abs(s.vx) || 0.01); if (s.vx < 0) rot = -rot; expr = "scared"; }
      else if (s.phase === "slide") { rot = Math.sin(state.time * 24) * 0.12; wig = true; }
      else if (inBasket) { rot = -0.9 + Math.sin(state.time * 5) * 0.08; }
      // shadow on ice while airborne
      if (s.phase === "flight") {
        const sh = worldToScreen(s.x, 0);
        ctx.fillStyle = "rgba(20,50,70," + Math.max(0.05, 0.25 - s.y * 0.006) + ")";
        ctx.beginPath(); ctx.ellipse(sh.x, sh.y + 4, finLen * 0.45, 6, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (inBasket) {
        // Fin sits in the basket, tail sticking up
        Art.drawFin(ctx, bg.cx, bg.topY - 6, finLen * 0.95, -1.05, state.phase === "result" ? "stunned" : "scared", state.time, {});
        Art.drawBasketFrontLip(ctx, bg);
      } else {
        if (s.phase !== "flight") {
          ctx.fillStyle = "rgba(20,50,70,0.18)";
          ctx.beginPath(); ctx.ellipse(fp.x, fp.y + CFG.FIN_HALF_H * SCALE + 2, finLen * 0.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
        Art.drawFin(ctx, fp.x, fp.y, finLen, rot, state.phase === "result" ? expr : (s.rimHits && s.phase !== "flight" ? "dizzy" : expr), state.time, { wiggle: wig, flip: s.vx < -0.1 });
      }
      // basket drawn before fin normally; redraw basket front if fin is behind? handled above
    }
    if (!(s && (s.phase === "basket" || (s.result && s.result.inBasket)))) Art.drawBasket(ctx, bg, state.highlight === "basket");
    else { Art.drawBasket(ctx, bg, true); Art.drawFin(ctx, bg.cx, bg.topY - 4, finLen * 0.9, -1.0, "stunned", state.time, {}); Art.drawBasketFrontLip(ctx, bg); }

    // particles
    state.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    // on-ice quip bubble geometry (used to keep the score pop-up clear of it)
    let quipBox = null;
    if (s && state.phase === "result" && state.quip) {
      const r = s.result;
      const q = worldToScreen(r.inBasket ? state.targetX : r.stopX, 0);
      const qx = Math.max(160, Math.min(W - 160, q.x));
      const qy = r.inBasket ? bg.topY - finLen * 0.75 - 34 : q.y - 62;
      ctx.save();
      ctx.font = "700 22px 'Segoe UI', system-ui, sans-serif";
      const qw = Math.min(420, ctx.measureText(state.quip.text).width + 28);
      ctx.restore();
      quipBox = { x: qx, top: qy - 40, bottom: qy + 12, halfW: qw / 2 };
    }

    // floaters
    state.floaters.forEach((f) => {
      let fy = f.y;
      // score pop-up: never let it drift down onto Fin's speech bubble
      if (quipBox && f.kind === "score" && Math.abs(f.x - quipBox.x) < quipBox.halfW + 150) {
        fy = Math.min(fy, quipBox.top - 20);
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
      ctx.font = "900 30px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.strokeText(f.text, f.x, fy);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, fy);
      ctx.restore();
    });

    // on-ice quip
    if (quipBox) Art.drawQuip(ctx, quipBox.x, quipBox.bottom - 12, state.quip.text, 420);

    // distance readout marker line on result
    if (s && state.phase === "result" && s.result && !s.result.inBasket) {
      const a = worldToScreen(s.result.stopX, 0);
      const y = tc.y + radii[2] * SQUASH + 62;
      ctx.save();
      ctx.strokeStyle = "rgba(201,82,36,0.85)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y + 12); ctx.lineTo(a.x, y); ctx.lineTo(tc.x, y); ctx.lineTo(tc.x, tc.y + 8); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = "800 18px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      const mx = (a.x + tc.x) / 2;
      const txt = P.formatFeetInches(s.result.distFt) + " from center";
      const tw = ctx.measureText(txt).width + 16;
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      Art.rr(ctx, mx - tw / 2, y - 14, tw, 26, 8); ctx.fill();
      ctx.fillStyle = "#c95224";
      ctx.fillText(txt, mx, y + 5);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawGear(ctx, x, y) {
    // bucket seat + rod, simple props
    ctx.save();
    ctx.fillStyle = "#e8eef2";
    Art.rr(ctx, x - 22, y - 34, 44, 34, 6); ctx.fill();
    ctx.fillStyle = "#3d7fb5";
    ctx.fillRect(x - 22, y - 26, 44, 6);
    ctx.strokeStyle = "#2b3a4a";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 10, y - 34); ctx.lineTo(x + 30, y - 110); ctx.stroke();
    ctx.restore();
  }

  function heldFinPos() {
    // Mike is drawn at world x -2.6; his right mitten sits about (34, -66) * 1.05 px from his feet.
    const mike = worldToScreen(-2.6, 0);
    return { x: mike.x + 34 * 1.05 + 14, y: mike.y + 4 - 66 * 1.05 + 4 };
  }

  function drawAimIndicator(rel) {
    // arc indicator near Mike showing launch angle
    const R = 62;
    const a = state.angle * Math.PI / 180;
    const hp = heldFinPos();
    rel = { x: hp.x + 6, y: hp.y - 4 };
    ctx.save();
    ctx.strokeStyle = "rgba(24,58,44,0.35)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(rel.x, rel.y, R, -CFG.ANGLE_MAX * Math.PI / 180, -CFG.ANGLE_MIN * Math.PI / 180); ctx.stroke();
    ctx.strokeStyle = "rgba(24,58,44,0.25)";
    ctx.setLineDash([3, 5]);
    ctx.beginPath(); ctx.moveTo(rel.x, rel.y); ctx.lineTo(rel.x + R + 26, rel.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#c95224";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(rel.x, rel.y); ctx.lineTo(rel.x + Math.cos(a) * (R + 18), rel.y - Math.sin(a) * (R + 18)); ctx.stroke();
    // arrow head
    const hx = rel.x + Math.cos(a) * (R + 18), hy = rel.y - Math.sin(a) * (R + 18);
    ctx.fillStyle = "#c95224";
    ctx.beginPath();
    ctx.moveTo(hx + Math.cos(a) * 12, hy - Math.sin(a) * 12);
    ctx.lineTo(hx + Math.cos(a + 2.5) * 10, hy - Math.sin(a + 2.5) * 10);
    ctx.lineTo(hx + Math.cos(a - 2.5) * 10, hy - Math.sin(a - 2.5) * 10);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawPreview() {
    const frac = MODES[state.mode].preview;
    if (!frac) return;
    const pts = P.predictArc({ angle: state.angle, power: state.power, targetX: state.targetX, windMph: state.windMph }, frac);
    ctx.save();
    pts.forEach((p, i) => {
      if (i % 3 !== 0 || i < 5) return;
      const q = worldToScreen(p.x, p.y);
      ctx.globalAlpha = 0.85 * (1 - i / pts.length) + 0.15;
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "rgba(24,58,44,0.6)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(q.x, q.y, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.restore();
  }


  // ---------- Launch Pad drawing ----------
  function rrPath(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function drawPad(dt) {
    const rect = pad.getBoundingClientRect();
    if (rect.width < 2) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(rect.width), h = Math.round(rect.height);
    if (pad.width !== Math.round(w * dpr) || pad.height !== Math.round(h * dpr)) { pad.width = Math.round(w * dpr); pad.height = Math.round(h * dpr); }
    padUi.w = w; padUi.h = h;
    const c = pctx2;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    const pl = padPlot();
    const small = w < 520;
    const ready = state.phase === "ready";
    const dragging = !!(padUi.drag && !padUi.drag.advance);
    if (padUi.flash > 0) padUi.flash = Math.max(0, padUi.flash - dt);

    // background
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1d4434"); bg.addColorStop(1, "#122a20");
    rrPath(c, 0, 0, w, h, 14); c.fillStyle = bg; c.fill();

    // plot surface (icy)
    const pg = c.createLinearGradient(pl.x, pl.y + pl.h, pl.x + pl.w, pl.y);
    pg.addColorStop(0, "#eaf5fb"); pg.addColorStop(1, "#cfe6f3");
    rrPath(c, pl.x, pl.y, pl.w, pl.h, 8); c.fillStyle = pg; c.fill();

    c.save();
    rrPath(c, pl.x, pl.y, pl.w, pl.h, 8); c.clip();
    // subtle grid
    c.strokeStyle = "rgba(24,58,44,0.13)"; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const gx = Math.round(pl.x + pl.w * i / 4) + 0.5, gy = Math.round(pl.y + pl.h * i / 4) + 0.5;
      c.beginPath(); c.moveTo(gx, pl.y); c.lineTo(gx, pl.y + pl.h); c.stroke();
      c.beginPath(); c.moveTo(pl.x, gy); c.lineTo(pl.x + pl.w, gy); c.stroke();
    }
    // cancel corner (bottom-left)
    const cw = pl.w * PAD.CANCEL, ch = pl.h * PAD.CANCEL;
    const hot = dragging && padUi.hoverCancel;
    c.fillStyle = hot ? "rgba(201,82,36,0.55)" : "rgba(201,82,36,0.16)";
    c.fillRect(pl.x, pl.y + pl.h - ch, cw, ch);
    c.strokeStyle = hot ? "#c95224" : "rgba(201,82,36,0.6)";
    c.setLineDash([4, 3]); c.lineWidth = 1.5;
    c.strokeRect(pl.x, pl.y + pl.h - ch, cw, ch);
    c.setLineDash([]);
    c.restore();
    // cancel label just above the corner
    c.save();
    c.font = "800 " + (small ? 9 : 11) + "px 'Segoe UI', system-ui, sans-serif";
    c.textAlign = "left"; c.textBaseline = "middle";
    const clx = pl.x + 4, cly = pl.y + pl.h - ch - (small ? 7 : 9);
    c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,0.85)";
    c.strokeText("✕ Cancel", clx, cly); c.fillStyle = hot ? "#c95224" : "#8d3613"; c.fillText("✕ Cancel", clx, cly);
    c.restore();

    // axis labels
    c.save();
    c.fillStyle = "#f3ecd9";
    c.font = "700 " + (small ? 10 : 12) + "px 'Segoe UI', system-ui, sans-serif";
    c.textBaseline = "middle";
    // Y axis title (rotated) + Low/High
    c.save();
    c.translate(small ? 10 : 12, pl.y + pl.h / 2); c.rotate(-Math.PI / 2);
    c.textAlign = "center"; c.fillStyle = "#f6c76a"; c.font = "800 " + (small ? 10 : 12) + "px 'Segoe UI', system-ui, sans-serif";
    c.fillText("Height ↑", 0, 0);
    c.restore();
    c.textAlign = "right"; c.fillStyle = "#e9f3f8";
    c.font = "700 " + (small ? 9 : 11) + "px 'Segoe UI', system-ui, sans-serif";
    c.fillText("High", pl.x - 4, pl.y + 7);
    c.fillText("Low", pl.x - 4, pl.y + pl.h - 7);
    // X axis labels
    const by = pl.y + pl.h + (small ? 12 : 13);
    c.textAlign = "left"; c.fillText("Gentle", pl.x + 2, by);
    c.textAlign = "right"; c.fillText("Full Send", pl.x + pl.w - 2, by);
    c.textAlign = "center"; c.fillStyle = "#f6c76a"; c.font = "800 " + (small ? 10 : 12) + "px 'Segoe UI', system-ui, sans-serif";
    c.fillText("Power →", pl.x + pl.w / 2, by);
    c.restore();

    // Free Toss only: ghost dot of the last toss
    if (state.mode === "free" && padUi.lastToss) {
      const gx = pl.x + powerToNx(padUi.lastToss.power) * pl.w;
      const gy = pl.y + (1 - angleToNy(padUi.lastToss.angle)) * pl.h;
      c.save();
      c.strokeStyle = "rgba(24,58,44,0.55)"; c.setLineDash([3, 3]); c.lineWidth = 2;
      c.beginPath(); c.arc(gx, gy, 9, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.font = "700 " + (small ? 9 : 11) + "px 'Segoe UI', system-ui, sans-serif";
      c.fillStyle = "rgba(24,58,44,0.8)"; c.textBaseline = "middle";
      const lt = "Last toss";
      const tw = c.measureText(lt).width;
      c.textAlign = gx + 14 + tw > pl.x + pl.w ? "right" : "left";
      const ly = gy - 20 < pl.y + 8 ? gy + 20 : gy - 20;
      c.textAlign = "center";
      const lxx = Math.max(pl.x + tw / 2 + 4, Math.min(pl.x + pl.w - tw / 2 - 4, gx));
      c.lineWidth = 3; c.strokeStyle = "rgba(255,255,255,0.85)"; c.strokeText(lt, lxx, ly);
      c.fillText(lt, lxx, ly);
      c.restore();
    }

    // crosshair + bars + puck
    const showAim = ready && (dragging || padUi.kbAim);
    if (showAim) {
      const nx = powerToNx(state.power), ny = angleToNy(state.angle);
      const px = pl.x + nx * pl.w, py = pl.y + (1 - ny) * pl.h;
      const cancelNow = dragging && padUi.hoverCancel;
      c.save();
      rrPath(c, pl.x, pl.y, pl.w, pl.h, 8); c.clip();
      // power bar along the bottom edge, height bar along the left edge
      c.fillStyle = cancelNow ? "rgba(201,82,36,0.55)" : "rgba(224,138,42,0.85)";
      c.fillRect(pl.x, pl.y + pl.h - 6, nx * pl.w, 6);
      c.fillStyle = cancelNow ? "rgba(201,82,36,0.55)" : "rgba(61,127,181,0.85)";
      c.fillRect(pl.x, py, 6, pl.y + pl.h - py);
      // crosshair lines
      c.strokeStyle = cancelNow ? "rgba(201,82,36,0.8)" : "rgba(201,82,36,0.7)";
      c.lineWidth = 1.5; c.setLineDash([5, 4]);
      c.beginPath(); c.moveTo(px, pl.y); c.lineTo(px, pl.y + pl.h); c.stroke();
      c.beginPath(); c.moveTo(pl.x, py); c.lineTo(pl.x + pl.w, py); c.stroke();
      c.setLineDash([]);
      c.restore();
      // glowing puck
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 6);
      const R = small ? 15 : 17;
      c.save();
      const glow = c.createRadialGradient(px, py, R * 0.4, px, py, R * (2.1 + pulse * 0.3));
      glow.addColorStop(0, cancelNow ? "rgba(201,82,36,0.55)" : "rgba(246,199,106,0.75)");
      glow.addColorStop(1, "rgba(246,199,106,0)");
      c.fillStyle = glow; c.beginPath(); c.arc(px, py, R * 2.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(px, py, R, 0, Math.PI * 2);
      const puck = c.createRadialGradient(px - R * 0.3, py - R * 0.35, 2, px, py, R);
      puck.addColorStop(0, "#ffffff"); puck.addColorStop(0.6, "#f3e6c8"); puck.addColorStop(1, "#e2c58a");
      c.fillStyle = puck; c.fill();
      c.lineWidth = 3; c.strokeStyle = cancelNow ? "#c95224" : "#183a2c"; c.stroke();
      c.strokeStyle = cancelNow ? "#c95224" : "#c95224"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(px - R * 0.45, py); c.lineTo(px + R * 0.45, py); c.moveTo(px, py - R * 0.45); c.lineTo(px, py + R * 0.45); c.stroke();
      c.restore();
      if (cancelNow) {
        c.save();
        c.font = "800 13px 'Segoe UI', system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillStyle = "#c95224"; c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 4;
        c.strokeText("Release to cancel", pl.x + pl.w / 2, pl.y + 16); c.fillText("Release to cancel", pl.x + pl.w / 2, pl.y + 16);
        c.restore();
      }
    } else if (ready) {
      // idle prompt
      c.save();
      c.font = "700 " + (small ? 12 : 15) + "px 'Segoe UI', system-ui, sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      const alpha = 0.55 + 0.25 * Math.sin(state.time * 3);
      c.fillStyle = "rgba(24,58,44," + alpha + ")";
      const ghostShown = state.mode === "free" && padUi.lastToss;
      c.fillText(small ? "Press & drag to aim · release to toss" : "Press & drag anywhere to aim  ·  release to toss Fin!", pl.x + pl.w / 2 + 10, pl.y + pl.h / 2 + (ghostShown ? 18 : 0));
      if (padUi.flash > 0) {
        c.fillStyle = "rgba(201,82,36," + Math.min(1, padUi.flash * 1.5) + ")";
        c.fillText("Toss cancelled", pl.x + pl.w / 2 + 10, pl.y + pl.h / 2 + (ghostShown ? 38 : 22));
      }
      c.restore();
    }
    if (!ready && state.phase !== "result") {
      c.save();
      c.fillStyle = "rgba(18,42,32,0.35)"; rrPath(c, 0, 0, w, h, 14); c.fill();
      c.restore();
    }
  }

  // portrait
  function drawPortraitFrame() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = 220;
    if (portrait.width !== size * dpr) { portrait.width = size * dpr; portrait.height = size * dpr; }
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Art.drawPortrait(pctx, size, size, state.expr, state.time);
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    drawPortraitFrame();
    drawPad(dt);
    requestAnimationFrame(loop);
  }

  // fit canvas backing store to device pixels
  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  applyMute();
  setMode(state.stats.lastMode || "classic", true);
  requestAnimationFrame(loop);

  // Debug/testing hook (read-only helpers for automated checks).
  window.IceToss = {
    state,
    setAim(angle, powerPct) { state.angle = angle; state.power = powerPct / 100; },
    pad: padUi,
    findSwish() {
      for (let a = 75; a >= 15; a--) for (let p = 10; p <= 100; p++) {
        const s = P.simulate({ angle: a, power: p / 100, targetX: state.targetX, windMph: state.windMph });
        if (s.result.inBasket) return { angle: a, power: p };
      }
      return null;
    },
    predict(angle, powerPct) {
      const s = P.simulate({ angle, power: powerPct / 100, targetX: state.targetX, windMph: state.windMph });
      return s.result;
    }
  };
})();

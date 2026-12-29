/* Knot Bench v1.1 — Game flow
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  var ST = window.KB_STORE, AU = window.KB_AUDIO, KNOTS = window.KB_KNOTS, TERMS = window.KB_TERMS, QUIZ = window.KB_QUIZ, LINGO = window.KB_LINGO, GEO = window.KB_GEO;
  var byId = {}; KNOTS.forEach(function (k) { byId[k.id] = k; });
  var app = document.getElementById("app"), ov = document.getElementById("overlay"), sheet = document.getElementById("sheet");
  var L = null, raf = 0, timer = 0, view = "home", sinceQ = 0, sheetClose = null, game = null;
  var SETN = { Camp: "Camp", Boat: "Boat/Dock", Fishing: "Fishing", Haul: "Haul/Rescue" };
  var SETL = { Camp: "⛺ Camp", Boat: "⛵ Boat/Dock", Fishing: "🎣 Fishing", Haul: "🪢 Hauling/Rescue" };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rich(s) { return esc(s).replace(/\{([^|]+)\|([^}]+)\}/g, '<button class="term" data-term="$1">$2</button>'); }
  function plain(s) { return esc(s.replace(/\{[^|]+\|([^}]+)\}/g, "$1")); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nm(k) { return esc(k.short || k.name); }
  function scene(id, i, o) { o = Object.assign({ mirror: !!ST.d.prefs.mirror }, o || {}); return window.KB_SCENE(id, i, o); }
  var thumbs = {};
  function thumb(id, i) {
    var n = GEO[id].steps.length; if (i == null) i = n - 1;
    var key = id + i + ST.d.prefs.mirror;
    return thumbs[key] || (thumbs[key] = scene(id, i, { clean: true, nolabel: true }));
  }
  function tag(s) { return '<span class="tag t-' + s + '">' + SETN[s] + "</span>"; }
  function badges(id) { return '<span class="badges">' + ["learned", "ordered", "named"].map(function (b) { return '<span class="bd' + (ST.has(id, b) ? " on" : "") + '">' + (ST.has(id, b) ? "✓ " : "") + cap(b) + "</span>"; }).join("") + "</span>"; }

  function hud(gain) {
    var p = ST.pct(), t = ST.tier(p);
    document.getElementById("hud-pct").textContent = p + "%";
    var te = document.getElementById("hud-tier"); te.textContent = t; te.className = "tier tier-" + t.toLowerCase();
    document.getElementById("hud-fill").style.width = p + "%";
    if (gain) { var h = document.getElementById("hud-skill"); h.classList.remove("bump"); void h.offsetWidth; h.classList.add("bump"); }
  }
  function toast(m) { var t = document.getElementById("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove("on"); }, 1800); }
  function gainTxt(g) { return g ? ' <b class="gain">+' + g + "% skill</b>" : ""; }
  function award(id, k) { var was = ST.has(id, k), g = ST.mark(id, k); hud(g); if (!was) toast(cap(k) + "!" + (g ? "  +" + g + "% skill" : "")); return g; }

  function openSheet(html, o) {
    o = o || {}; stopAuto();
    sheet.innerHTML = html; sheet.scrollTop = 0; sheet.dataset.lock = o.lock ? "1" : "";
    ov.className = "overlay" + (o.center ? " center" : ""); ov.hidden = false; sheetClose = o.onClose || null;
  }
  function closeSheet() { ov.hidden = true; sheet.innerHTML = ""; var f = sheetClose; sheetClose = null; if (f) f(); }
  function shead(t) { return '<div class="sh"><h2>' + t + '</h2><button class="x" data-act="close" aria-label="Close">✕</button></div>'; }

  function stopAnim() { cancelAnimationFrame(raf); raf = 0; }
  function stopAuto() { clearTimeout(timer); timer = 0; if (L && L.auto) { L.auto = false; var b = document.querySelector('[data-act="auto"]'); if (b) b.textContent = "▶"; } }
  function go(v, arg) {
    var a = String(v).split(":"); if (a[1]) { arg = a[1]; v = a[0]; }
    stopAuto(); stopAnim(); L = null; sheetClose = null; ov.hidden = true; game = null;
    view = v + (v === "pick" ? ":" + arg : "");
    var navKey = v === "learn" ? "pick:learn" : v === "order" ? "pick:order" : v === "lesson" || v === "lquiz" ? "lingo" : view;
    document.querySelectorAll(".nav-pill").forEach(function (b) { b.classList.toggle("on", b.dataset.go === navKey); });
    V[v](arg);
  }
  function head(t, back, extra) { return '<div class="head"><button class="back" data-go="' + back + '" aria-label="Back">‹</button><h2>' + t + "</h2>" + (extra || "") + "</div>"; }

  var V = {};
  V.home = function () {
    var learned = KNOTS.filter(function (k) { return ST.has(k.id, "learned"); }).length;
    function m(g, ic, t, d) { return '<button class="mode" data-go="' + g + '"><span class="ic">' + ic + "</span><b>" + t + '</b><span class="d">' + d + "</span></button>"; }
    app.innerHTML = '<div class="home"><div class="hero"><div><div class="eyebrow">Flippin Fin Adventures · Outdoor Skill Trainer</div><h1>Knot Bench</h1><p>Tie the right knot at camp, on the dock and out fishing, one clear step at a time.</p></div></div>' +
      '<div class="modes"><button class="mode main" data-go="pick:learn"><span class="mini">' + thumb("bowline") + "</span><span><b>Learn at the Knot Bench</b><span class=\"d\">" + learned + " of " + KNOTS.length + ' knots learned · tap to start</span></span></button>' +
      m("lingo", "📖", "Rope Lingo", "Learn the terms") + m("pick:order", "🔢", "Step Order", "Put steps in order") + m("name", "🔎", "Name That Knot", "Spot it by sight") + m("field", "🧭", "Pick the Knot", "Field questions") + "</div>" +
      '<p class="safety">For learning and practice. Climbing and life-safety knots need hands-on training.</p></div>';
  };

  V.pick = function (mode) {
    game = { mode: mode };
    var f = ST.d.prefs.filter || "All";
    var list = KNOTS.filter(function (k) { return f === "All" || k.when.some(function (w) { return w[0] === f; }); });
    if (f === "Fishing") list.sort(function (a, b) { return (b.bonus ? 1 : 0) - (a.bonus ? 1 : 0); });
    app.innerHTML = head(mode === "order" ? "Step Order: pick a knot" : "Choose a knot", "home") +
      '<div class="chips" role="group" aria-label="Filter by setting">' + ["All", "Camp", "Boat", "Fishing"].map(function (c) { return '<button class="chip' + (c === f ? " on" : "") + '" data-filter="' + c + '" aria-pressed="' + (c === f) + '">' + c + "</button>"; }).join("") + "</div>" +
      '<div class="scroll"><div class="kgrid">' + list.map(function (k) {
        var w = k.when.filter(function (w) { return w[0] === f; })[0];
        return '<button class="kcard" data-go="' + mode + ":" + k.id + '"><span class="thumb">' + thumb(k.id) + "</span><b>" + nm(k) + (k.bonus ? " 🎣" : "") + "</b><small>" + esc(w ? w[1] : cap(k.cat)) + "</small>" + badges(k.id) + "</button>";
      }).join("") + "</div>" + (f === "Fishing" ? '<p class="muted small">For hook-to-line work, use a true fishing knot like the Improved Clinch. The others here are for cord and gear around your fishing spot.</p>' : "") + "</div>";
  };

  function legend(id) {
    var s = '<div class="legend"><span><i style="background:#f0911c"></i>' + (id === "clinch" ? "Tag end" : id === "prusik" ? "Cord loop" : "Working end") + "</span>" +
      (id === "square" || id === "prusik" ? "" : '<span><i style="background:#cbb994"></i>Standing part</span>') +
      (id === "sheet" ? '<span><i style="background:#4f8fd0"></i>Thicker rope</span>' : id === "prusik" ? '<span><i style="background:#4f8fd0"></i>Main line</span>' : id === "square" ? '<span><i style="background:#4f8fd0"></i>Other end</span>' : "") + "</div>";
    return s;
  }
  function whenHTML(k, compact) {
    return '<section class="when' + (compact ? " compact" : "") + '" aria-label="When and where"><div class="when-h"><h3>📍 When &amp; Where</h3>' +
      (compact ? '<button class="linkbtn mobonly" data-act="when">All ' + k.when.length + " ›</button>" : "") + "</div><ul>" +
      k.when.map(function (w) { return "<li>" + tag(w[0]) + "<span>" + esc(w[1]) + "</span></li>"; }).join("") + '</ul><p class="dont"><b>⚠</b> ' + esc(k.dont) + "</p></section>";
  }
  function facts(k, brief) {
    return '<div class="trick"><b>💡 Mike\'s memory trick:</b> ' + esc(k.trick) + '</div><dl class="facts" style="margin:0">' +
      [["Category", cap(k.cat) + (k.bonus ? " (fishing bonus)" : "")], brief ? null : ["Don't use it when", k.dont.replace(/^Don't use it when /, "").replace(/^./, function (c) { return c.toUpperCase(); })], ["Strengths", k.pros], ["Weaknesses", k.cons], ["Check & untie", k.check], ["Common mistakes", k.mist]].filter(Boolean).map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("") + "</dl>";
  }
  V.learn = function (id) {
    var k = byId[id]; L = { k: k, i: 0, auto: false };
    app.innerHTML = head(esc(k.name), "pick:learn") + '<div class="learn"><div class="stagecol"><div class="stage" id="stage"><div id="fig"></div>' + legend(id) + '<span class="stepno" id="stepno"></span></div><div class="dots" id="dots"></div></div>' +
      '<div class="sidecol"><p class="instr" id="instr" aria-live="polite"></p><div class="ctl"><button class="btn ghost prev" data-act="prev">‹ Back</button><button class="btn ghost auto" data-act="auto" aria-label="Auto-play">▶</button><button class="btn primary next" data-act="next">Next ›</button></div>' +
      '<div class="tools"><button class="chip" data-act="speed"></button><button class="chip" data-act="mirror">⇋ Mirror</button><button class="chip mobonly" data-act="facts">Details</button></div>' +
      whenHTML(k, true) + '<div class="card deskonly">' + facts(k, true) + "</div></div></div>";
    var st = document.getElementById("stage"), x0 = null;
    st.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    st.addEventListener("pointerup", function (e) { if (x0 == null || !L) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) step(L.i + (dx < 0 ? 1 : -1)); });
    st.addEventListener("pointercancel", function () { x0 = null; });
    tools(); step(0, true);
  };
  function tools() {
    var s = document.querySelector('[data-act="speed"]'); if (!s) return;
    s.textContent = ST.d.prefs.speed + "× speed";
    var m = document.querySelector('.tools [data-act="mirror"]'); m.classList.toggle("on", !!ST.d.prefs.mirror); m.setAttribute("aria-pressed", !!ST.d.prefs.mirror);
  }
  function step(i, instant) {
    if (!L) return; var k = L.k, n = k.steps.length; if (i < 0 || i >= n) return;
    var fwd = i === L.i + 1 && !instant; L.i = i; stopAnim();
    var fig = document.getElementById("fig"), lab = k.name + ", step " + (i + 1);
    document.getElementById("stepno").textContent = "Step " + (i + 1) + " of " + n;
    document.getElementById("instr").innerHTML = rich(k.steps[i]);
    document.getElementById("dots").innerHTML = k.steps.map(function (_, j) { return '<i class="' + (j <= i ? "on" : "") + '"></i>'; }).join("");
    document.querySelector('[data-act="prev"]').disabled = i === 0;
    document.querySelector('[data-act="next"]').textContent = i === n - 1 ? "✓ Done" : "Next ›";
    document.querySelector('[data-act="next"]').className = "btn next " + (i === n - 1 ? "green" : "primary");
    if (!fwd) { fig.innerHTML = scene(k.id, i, { label: lab }); return; }
    AU.rope();
    var dur = 800 / ST.d.prefs.speed, t0 = performance.now(), lastF = -1;
    (function f(now) {
      var t = Math.min(1, (now - t0) / dur), fr = Math.floor(t * 16);
      if (fr !== lastF) { lastF = fr; fig.innerHTML = scene(k.id, i, { t: t >= 1 ? 1 : fr / 16, label: lab }); }
      if (t < 1) raf = requestAnimationFrame(f);
    })(t0);
  }
  function autoTick() {
    timer = setTimeout(function () { if (!L || !L.auto) return; if (L.i >= L.k.steps.length - 1) return stopAuto(); step(L.i + 1); if (L.i >= L.k.steps.length - 1) stopAuto(); else autoTick(); }, 2600 / ST.d.prefs.speed);
  }
  function finishLearn() {
    var k = L.k, was = ST.has(k.id, "learned"); award(k.id, "learned"); AU.win();
    var nx = KNOTS[(KNOTS.indexOf(k) + 1) % KNOTS.length];
    var html = shead((was ? "Nice practice: " : "Learned: ") + esc(k.name)) + '<div class="trick"><b>💡 Mike\'s memory trick:</b> ' + esc(k.trick) + "</div>" +
      '<button class="btn primary" data-go="order:' + k.id + '">Try Step Order</button><button class="btn ghost" data-go="learn:' + nx.id + '">Next knot: ' + nm(nx) + "</button>";
    var q = QUIZ.filter(function (q) { return q.a === k.id && !ST.d.quizCredited[q.id]; })[0];
    if (q) popQ(q, function () { openSheet(html); }); else openSheet(html);
  }
  function glossary(id) {
    var t = TERMS[id]; if (!t) return;
    openSheet(shead(esc(t.n)) + (t.aka ? '<div class="eyebrow">' + esc(t.aka) + "</div>" : "") + "<p>" + esc(t.d) + "</p>" + (t.g ? '<div class="mini-fig">' + thumb(t.g) + "</div>" : "") + '<button class="btn green" data-act="close">Got it</button>');
  }

  /* ---- questions ---- */
  function pickQ(exclude) {
    var pool = QUIZ.filter(function (q) { return (exclude || []).indexOf(q.id) < 0; });
    var fresh = pool.filter(function (q) { return !ST.d.quizCredited[q.id]; });
    pool = fresh.length ? fresh : pool; return pool[Math.floor(Math.random() * pool.length)];
  }
  // Generic multiple choice block. choices[0] is correct.
  function mc(host, o) {
    var ch = shuffle(o.choices.map(function (c, i) { return { c: c, ok: i === 0 }; }));
    host.innerHTML = o.top + '<p class="qtext">' + o.q + '</p><div class="choices' + (o.two ? " two" : "") + '">' + ch.map(function (x, i) { return '<button class="choice" data-c="' + i + '"' + (x.ok ? " data-ok" : "") + ">" + esc(x.c) + "</button>"; }).join("") + '</div><div class="after"></div>';
    var box = host.querySelector(".choices");
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".choice"); if (!b || box.classList.contains("done-c")) return;
      var ok = b.hasAttribute("data-ok"); box.classList.add("done-c");
      box.querySelectorAll(".choice").forEach(function (c) { c.disabled = true; if (c.hasAttribute("data-ok")) c.classList.add("right"); });
      if (!ok) b.classList.add("wrong");
      feedback(host.querySelector(".after"), ok, o, esc(o.choices[0]));
    });
  }
  function feedback(el, ok, o, ans) {
    (ok ? AU.good : AU.bad)();
    var g = o.onAnswer(ok); hud(g);
    el.innerHTML = '<div class="why' + (ok ? "" : " no") + '"><b>' + (ok ? "✓ Correct!" : "Not quite.") + "</b>" + gainTxt(g) + "<br><b>Why " + ans + ":</b> " + esc(o.why) + '</div><button class="btn green block" style="margin-top:8px">' + (o.nextLabel || "Continue") + "</button>";
    el.querySelector("button").onclick = o.next;
    setTimeout(function () { if (el.lastChild && el.lastChild.scrollIntoView) el.lastChild.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 30);
  }
  function fieldTop(q, extra) { return '<div class="eyebrow">Field question · ' + esc(q.who) + " asks · " + SETN[q.s] + (extra || "") + "</div>"; }
  function fieldQ(host, q, next, label, onA, extra) {
    mc(host, { top: fieldTop(q, extra), q: esc(q.q) + " Which knot?", choices: [q.a].concat(q.w).map(function (i) { return byId[i].name; }), why: q.why, nextLabel: label, next: next,
      onAnswer: function (ok) { if (onA) onA(ok); return ST.answer(q.id, ok); } });
  }
  function popQ(q, then) {
    openSheet('<div id="pq" class="qside"></div>', { center: true, lock: true });
    fieldQ(document.getElementById("pq"), q, function () { closeSheet(); if (then) then(); });
  }
  function maybePop(then) { if (++sinceQ >= 2) { sinceQ = 0; popQ(pickQ(), then); } else then(); }

  function result(title, score, total, msg, again) {
    app.innerHTML = '<div class="narrow result"><div class="eyebrow">' + title + '</div><div class="big">' + score + " / " + total + "</div><p>" + msg + '</p><button class="btn primary" data-go="' + again + '">Play again</button><button class="btn ghost" data-go="home">Home</button></div>';
    if (score / total >= 0.6) AU.win();
  }
  V.field = function () {
    var seen = [], sc = 0, N = 5;
    (function nx() {
      if (seen.length === N) return result("Pick the Knot", sc, N, "Each field question you get right for the first time adds 2% skill.", "field");
      var q = pickQ(seen); seen.push(q.id);
      app.innerHTML = head("Pick the Knot", "home", '<span class="muted">' + seen.length + "/" + N + '</span>') + '<div class="play"><div class="card qside" id="qh"></div></div>';
      fieldQ(document.getElementById("qh"), q, nx, "Next", function (ok) { if (ok) sc++; });
    })();
  };
  V.name = function () {
    var order = shuffle(KNOTS.filter(function (k) { return !ST.has(k.id, "named"); })).concat(shuffle(KNOTS.filter(function (k) { return ST.has(k.id, "named"); }))).slice(0, 5), i = 0, sc = 0;
    (function nx() {
      if (i === 5) return result("Name That Knot", sc, 5, "Naming a knot for the first time earns its Named badge.", "name");
      var k = order[i++];
      var others = shuffle(KNOTS.filter(function (o) { return o !== k; })).slice(0, 3);
      app.innerHTML = head("Name That Knot", "home", '<span class="muted">' + i + '/5</span>') + '<div class="play wide"><div class="fig">' + thumb(k.id) + '</div><div class="qside" id="qh"></div></div>';
      mc(document.getElementById("qh"), { top: "", q: "Which knot is this?", two: true, choices: [k].concat(others).map(function (o) { return o.short || o.name; }), why: k.sum + " " + k.check, nextLabel: "Next",
        next: function () { if (i === 3) popQ(pickQ(), nx); else nx(); }, onAnswer: function (ok) { if (ok) { sc++; return ST.mark(k.id, "named"); } return 0; } });
    })();
  };

  /* ---- step order ---- */
  V.order = function (id) {
    var k = byId[id], idx = k.steps.map(function (_, i) { return i; }).slice(0, -1);
    while (idx.length > 6) idx.splice(Math.floor(idx.length / 2), 1);
    var sh = shuffle(idx); if (sh.every(function (v, i) { return v === idx[i]; })) sh.reverse();
    game = { k: k, idx: idx, pos: 0, miss: 0 };
    app.innerHTML = head(nm(k), "pick:order") + '<p class="instr" id="omsg" style="min-height:2.9em">Tap the steps in the order you tie them.</p><div class="scroll"><div class="ogrid">' +
      sh.map(function (i) { return '<button class="ocard" data-o="' + i + '"><em></em><span class="thumb">' + thumb(id, i) + "</span><span>" + plain(k.steps[i]) + "</span></button>"; }).join("") + '</div><div id="oafter" style="margin-top:10px"></div></div>';
  };
  function orderTap(b) {
    var g = game; if (!g || !g.idx || b.classList.contains("ok")) return;
    var want = g.idx[g.pos], msg = document.getElementById("omsg");
    if (+b.dataset.o !== want) { g.miss++; AU.bad(); b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad"); msg.innerHTML = "<b>Not yet.</b> Hint: step " + (g.pos + 1) + " is “" + plain(g.k.steps[want]).split(" ").slice(0, 4).join(" ") + "…”"; return; }
    AU.click(); g.pos++; b.classList.remove("bad"); b.classList.add("ok"); b.querySelector("em").textContent = g.pos; b.disabled = true;
    msg.textContent = g.pos < g.idx.length ? "Good. What comes next?" : "All in order!";
    if (g.pos === g.idx.length) {
      var pass = g.miss <= 2, gain = pass ? award(g.k.id, "ordered") : 0; if (pass) AU.win();
      var a = document.getElementById("oafter");
      a.innerHTML = '<div class="why' + (pass ? "" : " no") + '"><b>' + (pass ? "✓ Ordered!" : "Finished with " + g.miss + " misses.") + "</b>" + gainTxt(gain) + "<br>" + (pass ? "Memory trick: " + esc(g.k.trick) : "Finish with 2 misses or fewer to earn Ordered. " + esc(g.k.trick)) + '</div><div class="row" style="margin-top:8px"><button class="btn ghost" data-go="order:' + g.k.id + '">Retry</button><button class="btn green" data-act="odone">Continue</button></div>';
      a.scrollIntoView({ block: "end", behavior: "smooth" });
    }
  }

  /* ---- lingo ---- */
  var LESSON = [
    ["The two ends", "l_parts", ["working end", "running end", "tag end", "standing part", "bitter end", "tail"]],
    ["Bends in the rope", "l_bight", ["bight", "loop", "overhand loop", "underhand loop", "elbow"]],
    ["Around an object", "l_rturn", ["turn", "round turn", "crossing turn", "half hitch", "nip"]],
    ["Kinds of knots", "sheet", ["hitch", "bend", "loop knot", "stopper knot", "binding knot", "friction hitch"]],
    ["Finishing", "bowline", ["dress", "set", "jam", "capsize"]],
    ["Dock & camp gear", "cleat", ["cleat", "bollard", "piling", "grommet", "belay"]]
  ];
  V.lingo = function () {
    app.innerHTML = head("Rope Lingo", "home") + '<div class="play"><p class="muted" style="margin:0">Working end, running end, tag end: same end, different crowds. Pick a lesson or jump into the quiz.</p>' +
      LESSON.map(function (l, i) { return '<button class="lrow" style="margin:0" data-go="lesson:' + i + '"><span><b>' + (i + 1) + ". " + l[0] + '</b><br><span class="muted small">' + l[2].slice(0, 3).map(function (t) { return TERMS[t].n; }).join(", ") + "…</span></span>›</button>"; }).join("") +
      '<button class="btn primary" data-go="lquiz">Start the Rope Lingo quiz' + (ST.d.lingo.passed ? " ✓" : " (+5%)") + "</button></div>";
  };
  V.lesson = function (i) {
    i = +i; var l = LESSON[i];
    app.innerHTML = head(l[0], "lingo", '<span class="muted">' + (i + 1) + "/" + LESSON.length + '</span>') + '<div class="play lesson"><div><p class="muted small">Tap a term to see it.</p><div class="chips">' +
      l[2].map(function (t) { return '<button class="chip" data-lt="' + t + '">' + esc(TERMS[t].n) + "</button>"; }).join("") + '</div><div class="card" id="lcard" style="margin-top:10px"></div></div>' +
      '<div class="qside"><button class="btn primary" data-go="' + (i < LESSON.length - 1 ? "lesson:" + (i + 1) : "lquiz") + '">' + (i < LESSON.length - 1 ? "Next lesson ›" : "Take the quiz ›") + "</button></div></div>";
    game = { l: l }; showLT(l[2][0]);
  };
  function showLT(t) {
    var T = TERMS[t], g = T.g || game.l[1];
    document.querySelectorAll("[data-lt]").forEach(function (b) { b.classList.toggle("on", b.dataset.lt === t); });
    document.getElementById("lcard").innerHTML = "<h3>" + esc(T.n) + "</h3>" + (T.aka ? '<div class="eyebrow">' + esc(T.aka) + "</div>" : "") + '<p class="small">' + esc(T.d) + "</p>" + (T.g ? '<div class="mini-fig' + (g.indexOf("l_") === 0 ? ' hasleg' : '') + '" style="position:relative">' + thumb(g) + (g.indexOf("l_") === 0 ? legend() : "") + "</div>" : "");
  }
  V.lquiz = function () {
    var taps = shuffle(LINGO.filter(function (q) { return q.a; }));
    var used = {}, T = [];
    taps.forEach(function (q) { if (!used[q.a] && T.length < 5) { used[q.a] = 1; T.push(q); } });
    var qs = T.concat(shuffle(LINGO.filter(function (q) { return q.c; })).slice(0, 5)), i = 0, sc = 0;
    var names = { working: "the working end", standing: "the standing part", bight: "the bight", loop: "the loop", turn: "the turn" };
    (function nx() {
      if (i === qs.length) {
        var pass = sc >= 7, b = ST.pct(); var d = ST.d.lingo; d.best = Math.max(d.best, sc); if (pass) d.passed = true; ST.save(); var g = ST.pct() - b; hud(g);
        return result("Rope Lingo", sc, qs.length, pass ? "Rope Lingo passed!" + gainTxt(g) : "Get 7 or more to pass.", "lquiz");
      }
      var q = qs[i++];
      function ans(ok) { if (ok) sc++; return 0; }
      function after() { if (i === 5) popQ(pickQ(), nx); else nx(); }
      var top = head("Rope Lingo Quiz", "lingo", '<span class="muted">' + i + "/" + qs.length + "</span>");
      if (q.c) { app.innerHTML = top + '<div class="play"><div class="card qside" id="qh"></div></div>'; return mc(document.getElementById("qh"), { top: "", q: q.q, choices: q.c, why: q.why, onAnswer: ans, next: after, nextLabel: "Next" }); }
      var sp = GEO.l_board.spots;
      app.innerHTML = top + '<div class="play wide"><div class="fig"><div class="board">' + window.KB_SCENE("l_board", 0, { clean: true, label: "Rope diagram" }) +
        Object.keys(sp).map(function (s) { return '<button class="spot" data-s="' + s + '" aria-label="Rope part ' + (Object.keys(sp).indexOf(s) + 1) + '" style="left:' + sp[s][0] / 4 + "%;top:" + sp[s][1] / 4 + '%"></button>'; }).join("") +
        '</div></div><div class="qside"><p class="qtext">' + q.q + '</p><p class="muted small" style="margin:0">Tap one of the dashed circles.</p><div class="after"></div></div></div>';
      var board = app.querySelector(".board"), done = false;
      board.onclick = function (e) {
        var b = e.target.closest(".spot"); if (!b || done) return; done = true;
        var ok = b.dataset.s === q.a; board.querySelector('[data-s="' + q.a + '"]').classList.add("right"); if (!ok) b.classList.add("wrong");
        feedback(app.querySelector(".after"), ok, { why: q.why, onAnswer: ans, next: after, nextLabel: "Next" }, names[q.a]);
      };
    })();
  };

  /* ---- log & menu ---- */
  V.log = function () {
    var p = ST.pct(), t = ST.tier(p), d = ST.d;
    var cnt = function (b) { return KNOTS.filter(function (k) { return ST.has(k.id, b); }).length; };
    app.innerHTML = head("Your Skill Level", "home") + '<div class="scroll narrow"><div class="card"><div class="sh"><h2>Knot Skill Level</h2><span><span class="tier tier-' + t.toLowerCase() + '">' + t + "</span> <b style=\"font-size:1.4rem\">" + p + '%</b></span></div><span class="skill-bar lg"><span class="skill-fill" style="width:' + p + '%"></span></span>' +
      '<p class="small">Learned <b>' + cnt("learned") + "/" + KNOTS.length + "</b> · Ordered <b>" + cnt("ordered") + "/" + KNOTS.length + "</b> · Named <b>" + cnt("named") + "/" + KNOTS.length + "</b><br>Field questions <b>" + Object.keys(d.quizCredited).length + "/" + QUIZ.length + "</b> · Rope Lingo <b>" + (d.lingo.passed ? "Passed" : "Not yet") + "</b></p>" +
      '<p class="muted small">Low 0–39% · Med 40–74% · High 75–100%. Learned +2, Ordered +2, Named +1, each field question +2, Rope Lingo +5.</p></div><div style="height:8px"></div>' +
      KNOTS.map(function (k) { return '<button class="lrow" data-go="learn:' + k.id + '"><b class="small">' + nm(k) + "</b>" + badges(k.id) + "</button>"; }).join("") +
      '<button class="btn ghost block" data-act="reset" style="color:var(--danger)">Reset progress</button></div>';
  };
  function menu() {
    var p = ST.d.prefs;
    function tg(a, l, v) { return '<button class="toggle" data-act="' + a + '"><span>' + l + "</span><span>" + v + "</span></button>"; }
    openSheet(shead("Menu") + tg("glossary", "📖 Glossary of terms", "›") + tg("quick", "🧭 Quick field question", "›") + tg("sound", "🔊 Sound effects", p.muted ? "Off" : "On") + tg("amb", "🏞️ Stream ambience", p.ambience ? "On" : "Off") + tg("mirror", "⇋ Mirror for left-handed", p.mirror ? "On" : "Off") +
      tg("golog", "📈 Progress & reset", "›") + '<a class="toggle ffa-menu-link" href="https://flippinfinadventures.com/games/">🎮 More games</a><a class="toggle ffa-menu-link" href="https://flippinfinadventures.com/">🏠 Flippin Fin Adventures Home</a>' + '<p class="muted small">Knot Bench is an educational game. Get proper hands-on training before trusting your life to any knot for climbing, rescue or other life-safety use. © 2026 Flippin Fin Adventures</p>');
  }
  var A = {
    close: closeSheet,
    prev: function () { stopAuto(); step(L.i - 1); },
    next: function () { stopAuto(); if (L.i === L.k.steps.length - 1) finishLearn(); else step(L.i + 1); },
    auto: function (b) { if (L.auto) return stopAuto(); if (L.i >= L.k.steps.length - 1) step(0, true); L.auto = true; b.textContent = "❚❚"; autoTick(); },
    speed: function () { var s = [0.5, 1, 1.5, 2], p = ST.d.prefs; p.speed = s[(s.indexOf(p.speed) + 1) % 4]; ST.save(); tools(); },
    mirror: function () { ST.d.prefs.mirror = !ST.d.prefs.mirror; ST.save(); if (L) { tools(); step(L.i, true); } if (!ov.hidden) menu(); },
    facts: function () { openSheet(shead(esc(L.k.name)) + "<p>" + esc(L.k.sum) + "</p>" + facts(L.k)); },
    when: function () { openSheet(shead(esc(L.k.name)) + whenHTML(L.k)); },
    odone: function () { maybePop(function () { go("pick", "order"); }); },
    sound: function () { ST.d.prefs.muted = !ST.d.prefs.muted; ST.save(); AU.syncAmb(); menu(); },
    amb: function () { ST.d.prefs.ambience = !ST.d.prefs.ambience; ST.save(); AU.syncAmb(); menu(); },
    quick: function () { popQ(pickQ()); },
    golog: function () { go("log"); },
    glossary: function () { openSheet(shead("Rope Glossary") + "<div>" + Object.keys(TERMS).sort().map(function (t) { return '<button class="lrow" data-term="' + t + '">' + esc(TERMS[t].n) + "</button>"; }).join("") + "</div>"); },
    reset: function () { openSheet(shead("Reset progress?") + '<p>This clears your skill level and every knot badge on this device.</p><div class="row"><button class="btn ghost" data-act="close">Cancel</button><button class="btn primary" data-act="reset2">Reset</button></div>', { center: true }); },
    reset2: function () { ST.reset(); hud(); go("log"); toast("Progress reset"); }
  };
  document.getElementById("btn-menu").onclick = menu;
  ov.addEventListener("click", function (e) { if (e.target === ov && !sheet.dataset.lock) closeSheet(); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
    AU.syncAmb();
    if (d.term) return glossary(d.term);
    if (d.go) { AU.click(); return go(d.go); }
    if (d.act && A[d.act]) return A[d.act](b);
    if (d.filter) { ST.d.prefs.filter = d.filter; ST.save(); return V.pick(game.mode); }
    if (d.o != null) return orderTap(b);
    if (d.lt) return showLT(d.lt);
  });
  document.addEventListener("keydown", function (e) {
    if (!ov.hidden) { if (e.key === "Escape" && !sheet.dataset.lock) closeSheet(); return; }
    if (L && e.key === "ArrowRight") step(L.i + 1); if (L && e.key === "ArrowLeft") step(L.i - 1);
  });
  hud(); go("home");
})();

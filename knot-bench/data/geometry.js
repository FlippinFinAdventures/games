/* Knot Bench v1.1 — knot geometry. Each path runs from the standing part to the working end.
 * Point = x,y,z (higher z is nearer the viewer). "@name" marks a step stop.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  var R = window.KB_ROPE;

  // path("10,20,0 30,40,1 @a 50,60,*") — z optional (inherits previous)
  function path(src, o) {
    o = o || {};
    var pts = [], marks = {}, z = o.z || 0;
    src.trim().split(/\s+/).forEach(function (tok) {
      if (tok[0] === "@") { marks[tok.slice(1)] = pts.length - 1; return; }
      var a = tok.split(",").map(Number);
      if (a.length > 2) z = a[2];
      pts.push([a[0], a[1], z]);
    });
    var r = { pts: pts, marks: marks, c: o.c || "stand", w: o.w || 13, tip: o.tip !== false, id: o.id || "main", gap: o.gap, layer: o.layer };
    if (o.wAt) r.wAt = typeof o.wAt === "string" ? marks[o.wAt] : o.wAt;
    if (o.c2) r.c2 = o.c2;
    if (o.closed) r.closed = 1;
    if (o.wAt && marks[o.wAt] == null && typeof o.wAt === "string") throw new Error("missing mark " + o.wAt);
    return r;
  }
  function solid(src, c, w, o) { var r = path(src, Object.assign({ c: c, w: w, tip: false, id: "obj" }, o || {})); return r; }
  function list(arr) { return arr.map(function (p) { return p.map(function (v) { return Math.round(v * 10) / 10; }).join(","); }).join(" "); }

  // Helix around a vertical axis at x=cx. phase 0 => left side moving... 
  // x = cx + r*cos(t); z = zamp*sin(t)*dir
  // A wrap traveling right-to-left in front: start t=0 (right), z = +A*sin(t), t increases => x goes right->left, front.
  function wrapV(cx, y0, y1, r, turns, t0, zA, zc, n) {
    var o = [], N = n || Math.max(6, Math.round(turns * 10));
    for (var k = 0; k <= N; k++) {
      var u = k / N, t = t0 + u * turns * 2 * Math.PI;
      o.push([cx + r * Math.cos(t), y0 + (y1 - y0) * u, (zc || 0) + zA * Math.sin(t)]);
    }
    return o;
  }
  function wrapH(cy, x0, x1, r, turns, t0, zA, zc, n) {
    var o = [], N = n || Math.max(6, Math.round(turns * 10));
    for (var k = 0; k <= N; k++) {
      var u = k / N, t = t0 + u * turns * 2 * Math.PI;
      o.push([x0 + (x1 - x0) * u, cy + r * Math.cos(t), (zc || 0) + zA * Math.sin(t)]);
    }
    return o;
  }
  function arc(cx, cy, rx, ry, a0, a1, z0, z1, n) {
    var o = []; n = n || 8;
    for (var k = 0; k <= n; k++) {
      var u = k / n, t = (a0 + (a1 - a0) * u) * Math.PI / 180;
      o.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t), z0 + ((z1 == null ? z0 : z1) - z0) * u]);
    }
    return o;
  }

  // Offset polyline in parallel (for follow-through)
  function offset(P, d) {
    return P.map(function (p, k) {
      var a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [p[0] - dy / l * d, p[1] + dx / l * d, p[2]];
    });
  }
  function dense(src, step) {
    var p = path(src).pts, S = R.catmull(p, 3), L = S[S.length - 1].s, o = [];
    for (var s = 0; s < L; s += step) { var q = R.at(S, s); o.push([q.x, q.y, q.z]); }
    var e = S[S.length - 1]; o.push([e.x, e.y, e.z]);
    return o;
  }

  var K = {};
  window.KB_GEO = K;
  window.KB_GEO_H = { path: path, solid: solid, list: list, wrapV: wrapV, wrapH: wrapH, arc: arc, offset: offset, dense: dense };

  
  // Expand a list where entries are [x,y,z] or "mark"
  function P2(arr, o) {
    var src = arr.map(function (a) { return typeof a === "string" ? "@" + a : list([a]); }).join(" ");
    return path(src, o);
  }
  function X(arr, f) { return arr.map(function (a) { return typeof a === "string" ? a : f(a); }); }

  // ---------- BOWLINE ----------
  // Crossing pattern (bowline/sheet-bend family): standing passes O collar, U self,
  // U near-tail, O far-tail, O far-end, U near-end, O self.
  K.bowline = (function () {
    var C0 = [170, 72], S = [170, 128], NB = [186, 182], FB = [232, 258], FA = [282, 240], NA = [262, 142];
    function c(p, z) { return [p[0], p[1], z]; }
    var pts = [
      [170, -80, 0], [170, 30, 1], c(C0, 3), c(S, -3),
      [172, 156, -3], c(NB, -3),
      [184, 226, 0], [200, 256, 2], c(FB, 3), c(FA, 3),
      [312, 200, 1], [304, 160, -2], c(NA, -3), [215, 132, 0], c(S, 3),
      [140, 134, 2], "o", [108, 146, -1], "a",
      [74, 220, 0], [88, 325, 0], [195, 382, 0], [305, 362, 0], [328, 310, -1], "b",
      [308, 272, -3], c(FA, -3), [268, 192, 0], c(NA, 3), [254, 104, 2], "c",
      [220, 74, -2], c(C0, -3), [128, 76, -1], [112, 96, 0], "d",
      [124, 138, 3], [152, 162, 3], c(NB, 3), [210, 214, 0], c(FB, -3), [244, 296, -2], [246, 335, 0], "e"
    ];
    return {
      set: [215, 175, 170, 0.86],
      steps: [
        { end: { main: "a" }, ext: { main: "86,190,-1 84,245,-1" }, arrow: ["250,290 320,250 338,190"] },
        { end: { main: "b" }, arrow: ["350,350 360,310 350,280"] },
        { end: { main: "c" }, arrow: ["290,135 284,92"] },
        { end: { main: "d" }, arrow: ["150,44 100,58 84,98"] },
        { end: { main: "e" }, arrow: ["212,295 214,335"] },
        { set: 1 }],
      strands: [P2(pts, { wAt: "o" })]
    };
  })();

  // Sheet-bend core. The thin strand works around the bight of the thicker one.
  // Reproduces the standard crossings of this shared knot structure.
  function core(T, k) {
    k = k || 1;
    function m(a) { return a.map(function (p) { var q = T(p[0], p[1]); return [q[0], q[1], p[2] * k]; }); }
    // A = upper leg in canonical form (v<0), B = lower leg (v>0)
    var green = [[-110, -50, 1], [-60, -50, 3], [0, -50, 0], [58, -50, -3], [110, -56, 0], [146, -36, 4], [158, 0, 4], [142, 32, -3], [105, 56, 0], [58, 50, -3], [0, 50, 0], [-60, 50, 3], [-110, 50, 1]];

    var red = [
      [210, -20, 0], [158, -18, -3], [118, -6, 3], [82, 26, 3],
      [60, 78, 1], [0, 100, -1], [-60, 80, -2.5], [-60, 52, -3], [-66, 0, -3], [-60, -50, -3], [-40, -90, -2], [20, -96, 0],
      [65, -50, 3], [118, -6, -3], [135, 32, -1], [185, 85, 0]
    ];
    return { red: m(red), green: m(green) };
  }


  // ---------- CLOVE HITCH ----------
  K.clove = {
    set: [200, 205, 220, 0.8],
    steps: [
      { end: { main: "a" }, arrow: ["30,290 90,288"] },
      { end: { main: "b" }, arrow: ["200,150 250,195"] },
      { end: { main: "c" }, arrow: ["270,330 190,325 120,300"] },
      { end: { main: "d" }, arrow: ["300,150 360,148"] },
      { set: 1 }],
    strands: [solid("200,-30,0 200,430,0", "wood", 110),
      path([
        "-10,262,2 90,260,2 150,252,3 205,236,3 270,222,3 296,204,0 278,182,-3 200,160,-3 135,142,-4 106,138,0 @a",
        "118,158,6 160,178,6 205,212,6 262,256,6 @b 292,280,2",
        "272,300,-3 200,272,-3 140,244,-8 106,226,0 118,200,1 @c",
        "150,193,1 190,192,1 250,186,1 320,180,1 365,178,1 @d"
      ].join(" "), { wAt: 1 })]
  };

  
  
  // ---------- HALF HITCHES ----------
  // Half hitches around a standing line. Local frame: the standing line runs along x = 0,
  // the anchor (or the side the load comes from) lies toward -y, and the lead arrives
  // from the upper left. The lead crosses IN FRONT moving away from the anchor, rounds
  // the far side, passes BEHIND nearer the anchor and tucks UNDER its own lead.
  // Repeating it identically, moving away from the anchor, makes a clove hitch.
  function TF(x, y, k, sx, sy, ky) {
    k = k || 1; ky = ky || k;
    return function (a, b, z) { return [x + a * k * (sx || 1), y + b * ky * (sy || 1), z || 0]; };
  }
  function A8(arr) { return arr.map(function (p) { return Math.round(p[0]) + "," + Math.round(p[1]); }).join(" "); }
  // c = 0 open (teaching) ... 1 dressed snug
  function mix(a, b, c) { return a + (b - a) * c; }
  function halfHitch(T, dy, c, widen) {
    // widen adds room when the hitch encloses two strands
    var w = widen || 0, R0 = mix(66, 42, c) + w, Cx = -mix(54, 30, c) - w, Cy = mix(4, -2, c);
    function m(a, b, z) { return T(a, b + dy, z); }
    var front = mix(28, 24, c), rear = -mix(28, 20, c);
    var lead = m(Cx - mix(16, 14, c), -mix(52, 44, c), 3);
    var over = [m(Cx, Cy, 6), m(0, front, 6), m(R0 * 0.62, front + 3, 5), m(R0 * 0.97, front * 0.45, 2)];
    var back = [m(R0 * 0.98, rear * 0.5, -2), m(R0 * 0.6, rear, -5), m(0, rear - 2, -6), m(Cx * 0.6 - w * 0.3, rear - mix(10, 8, c), -3), m(Cx, Cy, -1), m(Cx - mix(8, 8, c), Cy + mix(34, 28, c), 1)];
    return { lead: lead, over: over, back: back, at: m, cx: Cx, cy: Cy };
  }
  function hhArrows(h, gap) {
    gap = gap || 0;
    return {
      over: A8([h.at(-36, 62 + gap), h.at(16, 66 + gap), h.at(64, 54 + gap)]),
      tuck: A8([h.at(h.cx - 38, h.cy + 4), h.at(h.cx - 42, h.cy + 34), h.at(h.cx - 44, h.cy + 62)])
    };
  }

  // ---------- TWO HALF HITCHES ----------
  K.twohalf = (function () {
    var x = 240, rail = solid("-30,56,0 430,56,0", "wood", 40);
    function make(c) {
      var T = TF(x, mix(176, 170, c)), a = halfHitch(T, 0, c), b = halfHitch(T, mix(122, 74, c), c);
      var lx = a.lead[0];
      var pts = [[x, 410, 0], [x, 300, 0], [x, 200, 0], [x, 120, 1], [x, 56, 6], [232, 32, 3], "o", [206, 24, -2], [182, 36, -6], [lx + 6, 60, -6], [lx + 1, 92, 0], "a", a.lead]
        .concat(a.over, ["b"], a.back, ["c"], [b.lead], b.over, ["d"], b.back, ["e"], [b.at(b.cx - 30, b.cy + 72, 0)]);
      return { a: a, b: b, s: [rail, P2(pts, { wAt: "o", w: 14 })] };
    }
    var o = make(0), d = make(0.7), aa = hhArrows(o.a), ba = hhArrows(o.b, -6);
    var e = d.b.back[5];
    return {
      steps: [
        { end: { main: "a" }, ext: { main: "171,170 172,250" }, arrow: ["140,160 142,245"] },
        { end: { main: "b" }, arrow: [aa.over] },
        { end: { main: "c" }, ext: { main: "170,250" }, arrow: [aa.tuck] },
        { end: { main: "d" }, arrow: [ba.over] },
        { arrow: [ba.tuck] },
        { strands: d.s, morph: 1, arrow: ["270,290 270,360", A8([[e[0] - 30, e[1] + 20], [e[0] - 50, e[1] + 58]])] }],
      strands: o.s };
  })();

  // ---------- ROUND TURN & TWO HALF HITCHES ----------
  // Round turn: two passes around the rail (one and a half times around), turns side by
  // side and both legs leaving on the same side. The half hitches are the same pattern
  // as in Two Half Hitches, shown mirrored.
  K.roundturn = (function () {
    var x = 180, ry = 64, rail = solid("-30," + ry + ",0 430," + ry + ",0", "wood", 44);
    function coil(u, v, z) { return [x + u, ry + v, z]; }
    function make(c) {
      var T = TF(x, mix(200, 190, c), 0.95, -1, 1, 0.92), a = halfHitch(T, 0, c), b = halfHitch(T, mix(120, 88, c), c);
      var lx = a.lead[0];
      var pts = [[x, 410, 0], [x, 310, 0], [x, 210, 0], coil(0, 66, 2),
        coil(4, 0, 8), coil(12, -22, 6), coil(26, -33, 0), coil(38, -22, -6), coil(40, 2, -8), "o",
        coil(42, 24, -6), coil(53, 35, 0), coil(64, 24, 6), coil(70, 0, 8), "a",
        coil(77, -22, 6), coil(90, -33, 0), coil(102, -22, -6), coil(104, 4, -8), coil(100, 42, -3), [Math.max(lx, x + 70) + 12, 128, 0], "b", a.lead]
        .concat(a.over, a.back, ["c"], [b.lead], b.over, ["d"], b.back, ["e"], [b.at(b.cx - 30, b.cy + 66, 0)]);
      return { a: a, b: b, s: [rail, P2(pts, { wAt: "o", w: 13 })] };
    }
    var o = make(0), d = make(0.7), aa = hhArrows(o.a), ba = hhArrows(o.b, -8), e = d.b.back[5];
    return {
      steps: [
        { end: { main: "a" }, ext: { main: "256,42,6 266,28,3" }, arrow: ["292,112 298,74 290,40"] },
        { end: { main: "b" }, ext: { main: "262,180 258,250" }, arrow: ["306,120 296,170 290,230"] },
        { end: { main: "c" }, ext: { main: A8([o.a.at(o.a.cx - 14, o.a.cy + 70)]) }, arrow: [aa.tuck] },
        { end: { main: "d" }, arrow: [ba.over] },
        { arrow: [ba.tuck] },
        { strands: d.s, morph: 1, arrow: ["150,320 150,385", A8([[e[0] + 30, e[1] + 14], [e[0] + 50, e[1] + 50]])] }],
      strands: o.s };
  })();


  // ---------- FIGURE EIGHT ----------
  // Alternating crossings in the order A B C D B A D C (the figure-eight knot).
  // Method: make an overhand loop, take the end behind the standing part, tuck down through the loop.
  function f8(T) {
    var A = [0, -70], B = [0, 15], C = [-10, 150], D = [62, 52];
    function m(a) { return a.map(function (p) { var q = T(p[0], p[1]); return [q[0], q[1], p[2]]; }); }
    return {
      lead: m([[-44, -300, 0], [-12, -120, 2], [A[0], A[1], 3]]),
      mid: m([[B[0], B[1], -3]]),
      loop: m([[-28, 75, 0], [-34, 122, 2], [C[0], C[1], 3], [45, 162, 2], [92, 125, 0], [92, 80, -2], [D[0], D[1], -3]]),
      cross: m([[B[0], B[1], 3], [-55, -18, 2]]),
      behind: m([[-84, -68, 0], [-52, -104, -2], [A[0], A[1], -3], [36, -30, -1]]),
      tuck: m([[D[0], D[1], 3], [44, 104, 0], [C[0], C[1], -3], [-52, 190, -1]])
    };
  }
  K.fig8 = (function () {
    var f = f8(function (x, y) { return [200 + x * 1.35, 186 + y * 0.94]; });
    var pts = f.lead.concat(f.mid, ["o"], f.loop, ["a"], f.cross, ["b"], f.behind, ["c"], f.tuck.slice(0, 3), [[160, 352, -2], [118, 380, -1], "d"]);
    return { set: [210, 215, 190, 0.8],
      steps: [
        { end: { main: "a" }, arrow: ["355,320 358,270 330,230"] },
        { end: { main: "b" }, arrow: ["150,235 105,205"] },
        { end: { main: "c" }, arrow: ["60,140 80,90 125,70"] },
        { end: { main: "d" }, arrow: ["120,330 84,356"] },
        { set: 1 }],
      strands: [P2(pts, { wAt: "o" })] };
  })();

  // ---------- FIGURE-EIGHT FOLLOW-THROUGH ----------
  // Loose figure eight (same crossing order as the stopper), tail around the anchor,
  // then the tail retraces the whole eight in reverse, staying on one side of the strand.
  K.follow = (function () {
    var T = function (x, y) { return [222 + x * 1.35, 128 + y * 0.68]; };
    function M(a) { return a.map(function (p) { var r = T(p[0], p[1]); return [r[0], r[1], p[2]]; }); }
    var A = [0, -60], B = [0, 30], C = [-12, 175], D = [66, 72];
    var pre1 = M([[-34, -190, 0], [-14, -115, 2], [A[0], A[1], 3], [B[0], B[1], -3]]);
    var pre2 = M([[-34, 95, 0], [-40, 145, 2], [C[0], C[1], 3], [50, 190, 2], [100, 150, 0], [100, 102, -2], [D[0], D[1], -3], [B[0], B[1], 3], [-58, -6, 2]]);
    var pre3 = M([[-90, -52, 0], [-78, -88, -1], [-46, -98, -2], [A[0], A[1], -3], [38, -18, 0], [D[0], D[1], 3], [46, 126, 0], [C[0], C[1], -3], [-48, 212, -1]]);
    // resample and measure index positions
    var all = pre1.concat(pre2, pre3);
    var S = R.catmull(all, 3), L = S[S.length - 1].s, D0 = [];
    for (var d = 0; d <= L; d += 7) { var p = R.at(S, d); D0.push([p.x, p.y, p.z]); }
    var pe = S[S.length - 1]; D0.push([pe.x, pe.y, pe.z]);
    function idxAt(ci) { var target = R.sOf(S, ci); return Math.min(D0.length - 1, Math.round(target / 7)); }
    var iO = idxAt(3), iA = idxAt(12), iB = idxAt(D0.length && all.length - 1);
    // choose the offset side that sits on the outside so the loop doesn't cross
    var O0 = offset(D0, 12), O = O0.map(function (p, k) { var a = O0[Math.max(0, k - 1)], b = O0[Math.min(O0.length - 1, k + 1)]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4, p[2]]; }).map(function (p) { return [p[0], p[1], p[2] * 1.6 + 1]; }).reverse();
    var e = D0[D0.length - 1], st = O[0];
    var barY = 354;
    var loop = [[e[0] - 2, e[1] + 16, -1], [e[0] + 18, e[1] + 36, -2], [226, 316, -4], [270, 330, -7], [284, barY, -9], [266, 382, 0], [200, 390, 4], "r", [134, 382, 9], [112, barY, 9], [112, 322, 3], [st[0] - 22, st[1] + 20, -1]];
    var n = O.length, keep = n - 5;
    var m1 = Math.floor(n * 0.36), m2 = Math.floor(n * 0.7);
    var last = O[keep - 1];
    var orig = D0.map(function (p) { return [p[0], p[1], p[2] * 1.6]; });
    var pts = orig.slice(0, iO + 1).concat(["o"], orig.slice(iO + 1, iA + 1), ["a"], orig.slice(iA + 1), ["b"], loop, O.slice(1, 4), ["c"], O.slice(4, m1), ["d"], O.slice(m1, m2), ["e"], O.slice(m2, keep), [[last[0] - 12, last[1] - 12, last[2]]], ["f"]);
    return { set: [215, 140, 180, 0.93], badge: [362, 60],
      steps: [
        { end: { main: "a" }, arrow: ["384,256 388,206"] },
        { end: { main: "b" }, arrow: ["60,130 70,82 110,56"] },
        { end: { main: "r" }, arrow: ["318,304 314,336"] },
        { end: { main: "c" }, arrow: ["88,330 100,290"] },
        { end: { main: "d" }, alen: 60, aoff: -18 },
        { end: { main: "e" }, alen: 60, aoff: -18 },
        { end: { main: "f" }, arrow: null },
        { set: 1 }],
      strands: [solid("-30," + barY + ",0 430," + barY + ",0", "wood", 26), P2(pts, { wAt: "o", w: 8, gap: 1 })] };
  })();

  function c(p, z) { return [p[0], p[1], z]; }


  // ---------- SHEET BEND ----------
  // The thin rope passes behind the thick rope's tail first, then behind its standing part,
  // so both tails end up on the same side.
  K.sheet = (function () {
    var c = core(function (u, v) { return [190 + v * 1.25, 150 + u * 1.0]; }, 1);
    var r = c.red, g = c.green;
    g[0] = [g[0][0], -60, 1]; g[11] = [253, 56, 1]; g[12] = [262, 14, 1];
    var thick = P2(g, { id: "thick", c: "second", w: 19 });
    var mid = [(r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2, 3];
    var thin = P2([[r[0][0] - 40, 460, 0], [r[0][0] - 14, 350, -1], "o", r[1], r[2], mid, "a", r[3], r[4], r[5], r[6], r[7], r[8], r[9], "b", r[10], r[11], "c", r[12], r[13], r[14], [340, 345, 0], "d"], { wAt: "o" });
    return { set: [205, 190, 200, 0.88], vb: "-10 -10 420 420", badge: [60, 360],
      steps: [
        { end: { main: "o" }, hide: ["main"], arrow: null },
        { end: { main: "a" }, arrow: ["124,392 132,346"] },
        { end: { main: "b" }, arrow: ["340,190 336,130 310,84"] },
        { end: { main: "c" }, arrow: ["56,190 70,240"] },
        { end: { main: "d" }, arrow: ["286,358 318,386"] },
        { set: 1 }],
      strands: [thick, thin] };
  })();

  // ---------- SQUARE (REEF) KNOT ----------
  // Two opposite half knots. The amber end (starting on the right) is the one on top when
  // crossing both times, which reverses the second half knot.
  // Traced along the amber rope the crossings are over, under, over, over, under, over:
  // each end's two legs pass through the other end's bight on the same side. That is a true
  // reef knot, not a granny. Points describe the amber rope; blue mirrors it with depth flipped.
  K.square = (function () {
    var bg = '<rect x="30" y="336" width="340" height="56" rx="28" fill="#a9bcaf" stroke="#56705f" stroke-width="3"/><path d="M75 351h250M75 370h250" stroke="#cbd9cf" stroke-width="5" stroke-linecap="round"/>';
    function st(id, pts) { return P2(pts, { id: id, c: id === "a" ? "work" : "second", w: 15 }); }
    var RA = [[345, 345, 0], [350, 305, 0]], RB = [[55, 345, 0], [50, 305, 0]];
    function pair(pts, cy, kx, ky) {
      kx = kx || 1; ky = ky || kx;
      function f(s) { return pts.map(function (q) { return [200 + s * q[0] * kx, cy + q[1] * ky, s * q[2]]; }); }
      return [st("b", RB.concat(f(-1))), st("a", RA.concat(f(1)))];
    }
    // lower half: x=78 col (O), x=0 link (U), x=-78 col (O)
    var low = [[120, 40, 2], [76, 34, 5], [36, 38, 0], [0, 66, -5], [-36, 94, -2], [-68, 78, 2], [-76, 34, 5]];
    var high = [[-77, 0, 5]].concat(low.slice().reverse().map(function (q) { return [q[0], -q[1], q[2]]; }));
    var full = low.concat(high, [[160, -40, 1]]);
    var h1 = low.concat([[-78, -20, 5], [-90, -70, 4], [-120, -115, 3]]);
    var s1 = pair([[110, 80, 1], [0, 0, 5], [-110, -80, 3]], 190);
    var s3 = pair(low.concat([[-74, -14, 5], [-50, -56, 5], [0, -90, 5], [95, -140, 4]]), 205, 1.1);
    return {
      bg: bg, strands: pair(full, 180, 1.08, 1.15),
      steps: [
        { strands: s1, arrow: ["170,130 110,90"] },
        { strands: pair(h1, 195, 1.12), arrow: ["80,130 56,90"] },
        { strands: s3, arrow: ["225,64 285,34"] },
        { arrow: ["336,104 384,104"] },
        { strands: pair(full, 195, 0.92, 0.9), morph: 1, arrow: ["320,128 378,128", "80,128 22,128"] }] };
  })();

  // ---------- CLEAT HITCH (seen from above and opened up for clarity) ----------
  // Boat pulls from the lower left, so the right horn is the far horn.
  // Around the far horn, around the near horn, one crossing turn over the top,
  // then a locking hitch (an underhand loop) dropped over the near horn.
  K.cleat = (function () {
    var bar = solid("52,180,0 348,180,0", "metal", 46);
    var bg = '<rect x="140" y="132" width="120" height="96" rx="18" fill="#6a7f86" stroke="#2b4048" stroke-width="3"/><circle cx="200" cy="146" r="6" fill="#2b4048"/><circle cx="200" cy="214" r="6" fill="#2b4048"/>';
    var pts = [
      [-10, 385, -9], [120, 310, -9], [240, 262, -9], [290, 248, -9], "o",
      [326, 180, -9], [292, 110, -9], [245, 94, -9], "a",
      [155, 94, -9], [108, 110, -9], [74, 180, -9], [106, 244, -8], [140, 256, -4], "b",
      [168, 246, 3], [214, 192, 3], [258, 138, 3], [284, 128, -3], [298, 180, -6], [282, 230, -6], [272, 246, -2], "c",
      // locking hitch over the near horn; the tail runs beside the first crossing turn, under the lock
      [256, 250, 8], [204, 184, 8], [150, 116, 8], [118, 114, -1], [100, 180, -6], [118, 226, -5], "d",
      [142, 230, 5], [190, 172, 5.5], [234, 118, 5.5], [262, 78, 5], [284, 46, 5], "e"
    ];
    return { bg: bg, set: [200, 180, 320, 0.95], labels: [[120, 384, "to the boat"]],
      steps: [
        { end: { main: "a" }, arrow: ["368,250 380,180 366,115"] },
        { end: { main: "b" }, arrow: ["36,115 22,180 34,250"] },
        { end: { main: "c" }, arrow: ["236,84 282,120"] },
        { end: { main: "d" }, arrow: ["270,305 210,330 160,318"] },
        { end: { main: "e" }, arrow: ["296,98 314,66"] },
        { set: 1 }],
      strands: [bar, P2(pts, { wAt: "o", w: 14, gap: 3 })] };
  })();


  // ---------- TAUT-LINE HITCH ----------
  // Classic Scouting form (Ashley #1856): a rolling hitch #1734 tied on its own standing part.
  // Two full turns around the standing part inside the loop, the second nearer the anchor.
  // The end comes out of the loop across the first turn and finishes with a half hitch
  // outside the loop in the SAME rotation (front pass right-to-left, rear pass left-to-right).
  K.taut = (function () {
    var x = 170, ry = 350, bar = solid("-30," + ry + ",0 430," + ry + ",0", "wood", 24);
    function make(c) {
      function p(dx, y, z) { return [x + dx, y, z]; }
      var r = mix(44, 32, c), g = mix(52, 42, c), y1 = mix(200, 196, c), lw = mix(140, 115, c), rise = mix(62, 34, c);
      var yo = y1 - mix(92, 68, c), hg = mix(38, 32, c);
      function coil(y, s) {
        return [p(-r * 0.2, y + g * 0.06, 5), p(-r * 0.92, y + g * 0.24, 3), p(-r, y + g * 0.42, -1), p(-r * 0.4, y + g * 0.54, -5), p(r * 0.4, y + g * 0.62, -5), p(r * 0.98, y + g * 0.78, 0), s];
      }
      var y2 = y1 + g, cx = mix(48, 36, c), cy = yo + hg + 12;
      var pts = [p(0, -10, 0), p(0, 100, 0), p(0, 200, 0), p(0, 300, 1), p(1, ry, 10), p(12, ry + 22, 4), "o", p(lw / 2, ry + 30, 0), p(lw - 12, ry + 20, -6), p(lw, ry - 4, -10), p(lw, ry - 34, -2), "a",
        p(lw - 6, y1 + 60, 2), p(lw - 30, y1 + 8, 3), p(rise, y1 - 8, 3), p(r * 0.7, y1 - 6, 4)]
        .concat(coil(y1, "b"), [p(r * 0.75, y2 - g * 0.08, 4)], coil(y2, "c"), [
        p(rise + mix(10, 8, c), y2 + g * 0.6, 9), p(rise, y1 - 8, 9), p(cx, cy, 9), p(r * 0.45, yo + 6, 7),
        p(-4, yo, 5), p(-r * 0.85, yo - 4, 3), p(-r * 1.2, yo + hg * 0.3, 0), "d",
        p(-r * 0.9, yo + hg * 0.8, -4), p(0, yo + hg, -5), p(cx, cy, 1), p(cx + 44, cy + 2, 1), p(cx + 86, cy - 2 + mix(14, 0, c), 1)]);
      return { s: [bar, P2(pts, { wAt: "o", w: 12, gap: 2.6 })], r: r, g: g, y1: y1, y2: y2, yo: yo, cy: cy, cx: cx };
    }
    var o = make(0), d = make(0.75), P = function (a, b) { return [x + a, b]; };
    function E(a, b, z) { return A8([P(a, b)]) + "," + (z || 0); }
    return {
      steps: [
        { end: { main: "a" }, ext: { main: E(140, 255) }, arrow: [A8([P(170, 305), P(170, 250)])] },
        { end: { main: "b" }, ext: { main: E(50, o.y1 + o.g * 0.95, 2) }, arrow: [A8([P(-50, o.y1 - 22), P(-76, o.y1 + 10), P(-62, o.y1 + 42)])] },
        { end: { main: "c" }, ext: { main: E(54, o.y2 + o.g * 0.9, 2) }, arrow: [A8([P(-56, o.y2 - 16), P(-78, o.y2 + 14), P(-60, o.y2 + 46)])] },
        { end: { main: "d" }, arrow: [A8([P(40, o.yo - 30), P(-10, o.yo - 32), P(-60, o.yo - 18)])] },
        { arrow: [A8([P(o.cx + 36, o.cy - 22), P(o.cx + 92, o.cy - 14)])] },
        { strands: d.s, morph: 1, arrow: [A8([P(-70, d.y2 + 20), P(-70, d.yo + 10)])], labels: [[96, d.y2 + 46, "tighten"]] }],
      strands: o.s, labels: [[52, 388, "anchor"]] };
  })();

  // ---------- PRUSIK ----------
  // A girth hitch with extra wraps, made from one closed loop of thinner cord. Each leg runs
  // up under the bridge, over the front of the host rope, behind it and around; the wraps
  // build outward and the outer ends join in the bridge that lies across both legs.
  K.prusik = (function () {
    var y = 110, cx = 200;
    var host = P2([[-60, y, 0], [cx - 100, y, 0], [cx + 100, y, 0], [460, y, 0]], { id: "host", c: "second", w: 34, tip: false });
    var O = { id: "main", c: "work", w: 11, tip: false, gap: 1.6, closed: 1 };
    function side(n, p, H, sag) {
      var o = [[9, 96, 4], [9, 60, 5], [9.5, 36, 6], [10, 0, 6]], xx = 10;
      for (var i = 0; i < n; i++) {
        o.push([xx + 1, -H + 12, 6], [xx + p * 0.2, -H, 2], [xx + p * 0.42, -H + 2, -3], [xx + p * 0.58, -H + 16, -6], [xx + p * 0.7, H - 14, -6], [xx + p * 0.78, H - 4, -2]);
        xx += p;
        if (i < n - 1) o.push([xx - p * 0.08, H + 2, 3], [xx, H - 12, 6], [xx, 0, 6]);
        else o.push([xx - p * 0.2, H + 4, 8], [xx - p * 0.2 - 7, sag - 1, 10], [Math.min(xx * 0.5, xx - p * 0.2 - 16), sag, 10]);
      }
      return o;
    }
    function build(n, p, H, sag, hang) {
      var h = side(n, p, H, sag);
      var L = h.map(function (q) { return [cx - q[0], y + q[1], q[2]]; });
      var R2 = h.map(function (q) { return [cx + q[0], y + q[1], q[2]]; }).reverse();
      // seam in the straight run of the right leg
      var tail = [[cx + 12, y + 150, 4], [cx + 30, y + hang - 40, 4], [cx + 20, y + hang - 8, 4], [cx, y + hang, 4], [cx - 20, y + hang - 8, 4], [cx - 30, y + hang - 40, 4], [cx - 12, y + 150, 4]];
      var all = [[cx + 10, y + 124, 4]].concat(tail, L, [[cx, y + sag + 1, 10]], R2, [[cx + 10, y + 124, 4]]);
      return [host, P2(all, O)];
    }
    var s0 = [host, P2([[cx + 24, y + 120, 0], [cx + 28, y + 190, 2], [cx + 20, y + 228, 2], [cx, y + 238, 2], [cx - 20, y + 228, 2], [cx - 28, y + 190, 2], [cx - 24, y + 120, 0], [cx - 22, y, -6], [cx - 20, y - 40, -6], [cx, y - 58, -6], [cx + 20, y - 40, -6], [cx + 22, y, -6], [cx + 24, y + 120, 0]], O)];
    return { strands: build(3, 32, 26, 40, 240),
      steps: [
        { strands: s0, arrow: ["262,250 262,180"] },
        { strands: build(1, 50, 26, 40, 240), arrow: ["276,150 286,110 276,70"] },
        { strands: build(2, 34, 26, 40, 240), arrow: ["292,150 302,110 292,70"] },
        { arrow: ["316,160 326,110 316,62"] },
        { strands: build(3, 24, 23, 33, 250), morph: 1, arrow: ["270,290 270,350"] }] };
  })();

  // ---------- IMPROVED CLINCH ----------
  // Five wraps, through the small loop beside the eye, then back through the big loop
  // that pass created.
  K.clinch = (function () {
    var x = 130, ex = 140, ey = 322;
    var bg = '<path d="M140 342v20a22 22 0 0 0 44 0v-10l9 11" fill="none" stroke="#1f2d33" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M140 342v20a22 22 0 0 0 44 0v-10l9 11" fill="none" stroke="#8aa0a8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
    var eye = P2(arc(ex, ey, 20, 20, 90, 450, 0, 0, 20), { id: "eye", c: "dark", w: 7, tip: false });
    // standing line goes into the eye from behind, tag end comes out in front
    var pts = [[x, -80, 0], [x, 110, 0], [x, 240, 0], [x - 2, 280, -2], [x, 310, -5], [x + 12, 328, 0], "o", [x + 28, 312, 5], [x + 74, 282, 5], [x + 84, 256, 5], "a"];
    var y0 = 212, pitch = 30, r = 22;
    pts.push([x + 56, 230, 4]);
    for (var i = 0; i < 5; i++) {
      var yy = y0 - i * pitch;
      pts.push([x + 20, yy + 5, 3], [x, yy, 4], [x - r - 4, yy - 8, 0], [x, yy - 16, -4], [x + r + 4, yy - 24, i === 4 ? -1 : 0]);
    }
    pts.push("b");
    var yt = y0 - 4 * pitch; // 92
    // Big loop on the right, then into the small loop: behind the lead strand, in front of the standing line.
    pts.push([x + 60, yt - 40, -6], [x + 130, yt - 20, -6], [x + 168, 160, -5], [x + 160, 250, -3], [x + 120, 284, -2], [x + 74, 282, -2], [x + 36, 272, 1], [x - 2, 264, 4], [x - 40, 258, 4], "c");
    // Back over the front of the wraps toward the big loop.
    pts.push([x - 72, 240, 6], [x - 84, 196, 8], [x - 62, 160, 11], [x - 20, 146, 12], [x + 20, 150, 12], [x + 66, 170, 10], [x + 100, 196, 8], "d");
    // Tuck through the big loop and out behind it.
    pts.push([x + 126, 214, 2], [x + 165, 232, -10], [x + 214, 246, -8], "e");
    return { bg: bg, set: [150, 200, 220, 0.9], badge: [350, 350],
      steps: [
        { end: { main: "a" }, ext: { main: "216,215,5 222,175,5" }, arrow: ["250,330 260,260"] },
        { end: { main: "b" }, arrow: ["75,220 75,110"] },
        { end: { main: "c" }, arrow: ["325,160 320,250 280,310"] },
        { end: { main: "d" }, arrow: ["22,250 20,190 44,140"] },
        { end: { main: "e" }, arrow: ["320,272 366,288"] },
        { set: 1 }],
      strands: [eye, P2(pts, { wAt: "o", w: 9, gap: 2 })] };
  })();

  // ---------- TRUCKER'S HITCH ----------
  // Upper loop: a slipped overhand loop (slip knot) formed with the working-end side of the
  // rope, so it cannot cinch shut under load. Crossings run A-B-C-A-B-C alternating
  // over/under, and both legs of the bight follow the same path. The working end passes
  // through the anchor ring, back up through the loop, is hauled down and locked with two
  // half hitches around the line just below the loop.
  K.trucker = (function () {
    // Local frame, A at (0,0). 'g' = half spacing of bight legs, lip = offsets for bight legs.
    function slip(ox, oy, k, g, loop, out) {
      function m(a, b, z) { return [ox + a * k, oy + b * k, z]; }
      var head = [[ox + 60 * k + 50, -70, 3], m(26, -30, 4), m(0, 0, 6), m(-30, 48, -6), m(-38, 88, -2), m(-16, 108, 1), m(18, 92, 6), m(34, 50, 0), m(0, 0, -6), m(-34, -26, -3), m(-74, -26, 1), m(-88, 0, 4), m(-66, 26, 6)];
      if (!loop) return [head[0]].concat(head.slice(1, 13), [m(-60, 6, 4)]);
      var b1 = m(-30, 48, 7), c1 = m(18, 92, -7);
      var dn = Math.SQRT1_2;
      var in1 = [[b1[0] + g * 0.75, b1[1] - g * 0.7, 7], [c1[0] + g, c1[1] - g * 0.6, -7]];
      var out1 = [[c1[0] - g, c1[1] + g * 0.5, -7], [b1[0] - g * 0.75, b1[1] + g * 0.7, 7], m(-74, 62, 9)];
      return head.concat(in1, loop, out1, out);
    }
    var big = slip(236, 96, 1.55, 10);
    var bigL = slip(236, 96, 1.55, 11, [[304, 270, -8], [328, 320, -8], [314, 364, -8], [276, 368, -8], [254, 332, -8], [250, 284, -8]], [[90, 226, 8], [80, 280, 8], [80, 350, 8]]);
    var X = 196, ry = 332;
    var ring = solid(list(arc(X - 14, ry + 34, 40, 34, 90, 450, 0, 0, 28)), "metal", 10);
    function full(c) {
      var cc = mix(0.2, 0.7, c);
      var T = TF(X, mix(218, 210, c), 0.8, -1, 1, mix(0.68, 0.68, c));
      var a = halfHitch(T, 0, cc), b = halfHitch(T, mix(108, 100, c), cc);
      var kn = slip(X - 10, 34, 0.6, 8, [[X + 20, 112, -10], [X + 18, 136, -10], [X, 150, -10], [X - 18, 136, -10], [X - 14, 112, -10]], [[120, 100, 6], [92, 150, 2], [88, 250, 0], [110, 306, 3]]);
      var pts = kn.concat([[X - 34, ry + 4, 8], [X - 18, ry + 24, 2], "w", [X - 2, ry + 2, -4], [X, ry - 14, 0], "c",
        [X, 240, 0], [X, 186, 0], [X, 168, -14], [X, 138, -20], [X + 6, 122, -8], [X + 20, 128, 4], [X + 34, 156, 6], "d",
        a.lead], a.over, a.back, ["e"], b.over, b.back, [b.at(b.cx - 50, b.cy + 58, 0)]);
      return { s: [ring, P2(pts, { wAt: "w", w: 10, gap: 2.2 })], a: a, b: b };
    }
    var o = full(0), d = full(1);
    return { vb: "-16 -16 432 432",
      steps: [
        { strands: [P2(big, { w: 14 })], arrow: ["190,34 130,30 84,56"] },
        { strands: [P2(bigL, { w: 14 })], arrow: ["366,282 366,350"] },
        { end: { main: "c" }, ext: { main: X + ",230,-2" }, arrow: ["228,300 228,236"] },
        { end: { main: "d" }, ext: { main: "236,210,6 238,284,6" }, arrow: ["272,204 274,284"] },
        { end: { main: "e" }, ext: { main: A8([o.a.at(o.a.cx - 24, o.a.cy + 70)]) }, arrow: ["268,232 292,264"] },
        { arrow: ["292,296 322,322"] },
        { strands: d.s, morph: 1, arrow: ["272,276 300,302"] }],
      strands: o.s };
  })();

  // ---------- ROPE LINGO DIAGRAMS ----------
  function one(strands, labels, bg) { return { strands: strands, labels: labels || [], bg: bg || "", steps: [{}] }; }
  function S(src, o) { return path(src, Object.assign({ w: 14 }, o || {})); }
  K.l_parts = one([S("40,330,0 90,250,0 150,170,0 210,120,0 260,110,0 @o 310,130,0 335,190,0 320,260,0", { wAt: "o" })]);
  K.l_bight = one([S("150,360,0 140,220,0 150,120,0 200,70,0 @o 250,120,0 260,220,0 250,360,0", { wAt: "o" })]);
  K.l_loop = one([S("190,380,0 195,280,-3 230,200,-1 260,140,0 220,70,0 160,80,1 @o 140,150,2 200,250,3 270,320,1 310,360,0", { wAt: "o" })]);
  K.l_uloop = one([S("190,380,0 195,280,3 230,200,1 260,140,0 220,70,0 160,80,-1 @o 140,150,-2 200,250,-3 270,320,-1 310,360,0", { wAt: "o" })]);
  K.l_turn = one([solid("-30,130,0 430,130,0", "wood", 50), S("160,410,0 160,200,1 165,130,5 190,80,1 @o 225,85,-3 240,130,-5 240,200,0 240,320,0", { wAt: "o" })]);

  K.l_rturn = one([solid("-30,130,0 430,130,0", "wood", 46), S("110,410,0 112,210,1 130,130,5 146,84,3 @o 170,70,0 178,104,-5 170,160,-4 180,188,0 204,178,4 214,130,5 230,84,3 254,70,0 264,104,-5 262,160,-4 272,230,0 280,340,0", { wAt: "o" })]);
  K.l_elbow = one([S("165,385,0 172,330,1 200,290,3 236,252,0 200,214,-3 146,170,-2 138,108,0 @o 200,62,0 264,108,0 256,170,2 200,214,3 164,252,0 200,290,-3 236,336,-1 262,380,0", { wAt: "o" })]);


  // Quiz board: one rope showing standing part, bight, loop, turn around a post, and working end.
  K.l_board = one([
    solid("190,250,0 190,430,0", "wood", 40),
    S(["-10,50,0 60,50,0 90,70,0",
      "96,140,0 125,185,0 156,140,0 160,80,0",
      "175,48,2 240,62,3 290,110,3",
      "350,120,1 370,70,0 330,36,-1 290,60,-3 288,108,-3 296,170,-1 260,230,0",
      "@o 250,270,4 190,290,5 150,305,3 152,335,-1 190,345,-5 240,360,-2 300,362,0 362,350,0"].join(" "), { wAt: "o", w: 12 })
  ]);
  K.l_board.spots = { standing: [32, 50], bight: [125, 182], loop: [345, 78], turn: [190, 315], working: [352, 352] };

  var HALO;
  function applySet(pts, set, amt) {
    if (!set || !amt) return pts;
    var cx = set[0], cy = set[1], r = set[2], k = 1 - (1 - set[3]) * amt;
    return pts.map(function (p) {
      var dx = p[0] - cx, dy = p[1] - cy, d = Math.hypot(dx, dy);
      var t = d < r * 0.6 ? 1 : d > r * 1.6 ? 0 : 1 - (d - r * 0.6) / r;
      t = t * t * (3 - 2 * t);
      var f = 1 - (1 - k) * t;
      return [cx + dx * f * (set[4] && t ? 1 - (1 - set[4]) * t * amt : 1), cy + dy * f, p[2]];
    });
  }
  // Closed loops (pts[0] repeated at the end) are smoothed across the seam.
  function curve(S, pts) {
    var n = pts.length - 1;
    if (!S.closed || n < 4) return R.catmull(pts);
    var P = R.catmull([pts[n - 1]].concat(pts, [pts[1]])).filter(function (p) { return p.i >= 1 - 1e-9 && p.i <= n + 1 + 1e-9; });
    var s0 = P[0].s;
    P = P.map(function (p) { return { x: p.x, y: p.y, z: p.z, i: p.i - 1, s: p.s - s0 }; });
    // overlap the seam slightly
    var q = P[2], L9 = P[P.length - 1].s; P.push({ x: P[1].x, y: P[1].y, z: P[1].z, i: n + P[1].i, s: L9 + P[1].s }, { x: q.x, y: q.y, z: q.z, i: n + q.i, s: L9 + q.s });
    return P;
  }
  function cache(S, set, amt) {
    var key = amt ? amt.toFixed(2) : "0";
    S._c = S._c || {};
    if (!S._c[key]) {
      var solidS = R.PAL[S.c].solid;
      var pts = S.pts.map(function (p) { return p.slice(); });
      var P = curve(S, pts);
      if (set && amt && !solidS) {
        // keep ends that run off the canvas pinned so they never float inside the frame
        var f0 = P[0], off = f0.x < 5 || f0.y < 5 || f0.x > 395 || f0.y > 395;
        P = P.map(function (p) { var pin = off ? Math.min(1, p.s / 120) : 1; var q = applySet([[p.x, p.y, p.z]], set, amt * pin * pin * (3 - 2 * pin))[0]; return { x: q[0], y: q[1], z: q[2], i: p.i, s: p.s }; });
      }
      S._c[key] = P;
    }
    return S._c[key];
  }
  function endOf(S, P, spec) {
    var v = spec.end && spec.end[S.id];
    if (v == null) return P[P.length - 1].s;
    if (v === 0) return 0;
    if (S.marks[v] == null) throw new Error("no mark " + v + " on " + S.id);
    return R.sOf(P, S.marks[v]);
  }
  function stems(strands, prev, spec, t, extra) {
    return strands.filter(function (S) { return !spec.hide || spec.hide.indexOf(S.id) < 0; }).map(function (S) {
      var setAmt = extra;
      var P = cache(S, setAmt && setAmt.set, setAmt ? setAmt.amt : 0);
      var e1 = endOf(S, P, spec), e0 = prev ? endOf(S, P, prev) : e1;
      var e = t >= 1 ? e1 : e0 + (e1 - e0) * t;
      // per-step tail extension (extra rope visible only while on this step)
      var ext = spec.ext && spec.ext[S.id];
      if (ext && t >= 0.98) {
        var last = R.at(P, e), k = Math.floor(last.i);
        var base = S.pts.slice(0, k + 1).concat(path(ext, { z: last[2] }).pts.map(function (p) { return p; }));
        if (k === last.i && Math.hypot(base[k][0]-last.x, base[k][1]-last.y) > 1) base.push([last.x, last.y, last.z]);
        return Object.assign({}, S, { pts: base, full: null, end: null, _P: P, _e0: e0, _e1: e1 });
      }
      return Object.assign({}, S, { full: P, end: e, _P: P, _e0: e0, _e1: e1 });
    }).filter(function (S) { return S.end == null || S.end > 1; });
  }
  function scene(id, step, o) {
    o = o || {};
    var G = typeof id === "string" ? K[id] : id;
    var steps = G.steps, n = steps.length;
    if (step == null) step = n - 1;
    var spec = steps[step], prev = step > 0 ? steps[step - 1] : null;
    var t = o.t == null ? 1 : o.t;
    var A = spec.strands || G.strands, B = prev ? (prev.strands || G.strands) : A;
    var setA = spec.set ? 1 : 0, setB = prev && prev.set ? 1 : 0;
    var amt = t >= 1 ? setA : Math.round((setB + (setA - setB) * t) * 10) / 10;
    var out = G.bg || "";
    var defs = stems(A, B === A ? prev : null, spec, t, G.set ? { set: G.set, amt: amt } : null);
    var morphing = B !== A && t < 1 && spec.morph;
    if (morphing) {
      var e5 = t * t * (3 - 2 * t);
      defs = A.map(function (Sa, ix) {
        var Sb = B[ix];
        if (Sa === Sb) return Sa;
        var P = curve(Sa, Sa.pts.map(function (p, q) { var b = Sb.pts[q]; return [b[0] + (p[0] - b[0]) * e5, b[1] + (p[1] - b[1]) * e5, b[2] + (p[2] - b[2]) * e5]; }));
        return Object.assign({}, Sa, { full: P });
      });
    }
    var res = R.render(defs);
    if (B !== A && t < 1 && !morphing) {
      var old = R.render(stems(B, null, prev, 1, G.set ? { set: G.set, amt: setB } : null));
      out += '<g opacity="' + (1 - t).toFixed(2) + '">' + old.svg + '</g><g opacity="' + t.toFixed(2) + '">' + res.svg + "</g>";
    } else out += res.svg;
    if (!o.clean && t >= 1) {
      if (spec.arrow) spec.arrow.forEach(function (a) { var P = R.catmull(path(a).pts); out += R.arrow(P, 0, P[P.length - 1].s, 0); });
      else if (spec.arrow !== null) {
        defs.forEach(function (d) {
          if (d._e1 - d._e0 > 30 && d.tip !== false) {
            var len = d._e1 - d._e0, L = Math.min(len - 8, spec.alen || 90);
            var s1 = d._e1 - (spec.aback || 6);
            var off = spec.aoff == null ? 20 : spec.aoff;
            out += R.arrow(d._P, s1 - L, s1, off);
          } else if (step === 0 && spec.a0 && d._e1 > 10 && d.tip !== false) out += R.arrow(d._P, Math.max(0, d._e1 - 80), d._e1 - 6, spec.aoff == null ? 20 : spec.aoff);
        });
      }
      if (spec.set && !spec.arrow && G.set) {
        var c = G.set;
        out += pull(c[0], c[1], 0, G.badge);
      }
    }
    (spec.labels || []).concat(o.clean && spec.keep ? [] : (G.labels || [])).forEach(function (l) {
      if (o.clean && !l[3]) return;
      if (o.clean && o.nolabel) return;
      var x = o.mirror ? -l[0] : l[0];
      out += '<text x="' + x + '" y="' + l[1] + '" text-anchor="middle" ' + (o.mirror ? 'transform="scale(-1 1)" ' : "") + 'font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="' + (l[4] || 15) + '" font-weight="700" fill="#1b362b" stroke="#f7f2e6" stroke-width="4" paint-order="stroke">' + l[2] + "</text>";
    });
    var body = o.mirror ? '<g transform="translate(400 0) scale(-1 1)"></g>' : "";
    if (o.mirror) out = '<g transform="translate(400 0) scale(-1 1)">' + out + "</g>";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (o.vb || G.vb || "0 0 400 400") + '" role="img" aria-label="' + (o.label || "Knot diagram") + '">' + out + "</svg>";
  }
  function pull(cx, cy, r, at) { var P = at || [362, 362];
    var s = "";
    [[-1, 0.0], [1, 0.0]].forEach(function () {});
    return s + '<g transform="translate(' + P[0] + " " + P[1] + ')"><circle r="26" fill="#1b362b" stroke="#fff" stroke-width="3"/><path d="M-12 1l8 8 16-17" fill="none" stroke="#f2c55c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }
  window.KB_SCENE = scene;
})();

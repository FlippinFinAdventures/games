/* Knot Bench — knot geometry. Each path runs from the standing part to the working end.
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
      [170, -10, 0], [170, 30, 1], c(C0, 3), c(S, -3),
      [172, 156, -3], c(NB, -3),
      [184, 226, 0], [200, 256, 2], c(FB, 3), c(FA, 3),
      [312, 200, 1], [304, 160, -2], c(NA, -3), [215, 132, 0], c(S, 3),
      [140, 140, 2], "o", [118, 162, 1], "a",
      [78, 230, 0], [88, 325, 0], [195, 382, 0], [305, 362, 0], [328, 310, -1], "b",
      [308, 272, -3], c(FA, -3), [268, 192, 0], c(NA, 3), [254, 104, 2], "c",
      [220, 74, -2], c(C0, -3), [126, 80, -1], [110, 104, 1], "d",
      [122, 140, 1], [152, 162, 3], c(NB, 3), [210, 214, 0], c(FB, -3), [244, 296, -2], [246, 335, 0], "e"
    ];
    return {
      set: [215, 175, 170, 0.86],
      steps: [
        { end: { main: "a" }, ext: { main: "95,200,1 90,250,0" }, arrow: ["250,290 320,250 338,190"] },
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

  
  
  // One half hitch around a vertical standing line at x. Lead enters from the upper left,
  // crosses OVER to the right, returns BEHIND nearer the anchor, and tucks UNDER its own lead.
  function hh(x, y, k) {
    k = k || 1;
    function Q(a) { return a.map(function (p) { return [x + p[0] * k, y + p[1] * k, p[2]]; }); }
    return {
      over: Q([[-56, 8, 3], [0, 20, 3], [44, 22, 3], [68, 2, 0]]),
      back: Q([[52, -26, -3], [0, -25, -3], [-40, -36, -2]]),
      tuck: Q([[-62, -24, -1], [-56, 8, -2], [-54, 36, 0]])
    };
  }
  function hhAll(h, m1, m2) {
    var o = h.over.slice(); if (m1) o.push(m1);
    o = o.concat(h.back, h.tuck); if (m2) o.push(m2);
    return o;
  }
  K.twohalf = (function () {
    var x = 230, a = hh(x, 196), b = hh(x, 318);
    var pts = [[x, 410, 0], [x, 300, 0], [x, 140, 1], [x, 72, 5], [222, 34, 4], "o", [185, 14, 0], [146, 36, -5], [138, 72, -5], [132, 122, -3], [118, 168, 0], "a", [140, 190, 2]]
      .concat(hhAll(a, "b", "c"), [[166, 262, 1], [156, 292, 2], [162, 312, 2]], hhAll(b, "d", "e"), [[172, 384, 0]]);
    return {
      set: [210, 245, 200, 0.86],
      steps: [
        { end: { main: "a" }, ext: { main: "120,220,0 132,262,0" }, arrow: ["88,130 90,220"] },
        { end: { main: "b" }, arrow: ["245,252 295,245 322,218"] },
        { end: { main: "c" }, arrow: ["140,225 146,262"] },
        { end: { main: "d" }, arrow: ["245,364 295,357 322,330"] },
        { end: { main: "e" }, arrow: ["146,350 146,385"] },
        { set: 1 }],
      strands: [solid("-30,72,0 430,72,0", "wood", 46), P2(pts, { wAt: "o" })]
    };
  })();

  K.roundturn = (function () {
    var x = 262, a = hh(x, 222, 0.88), b = hh(x, 328, 0.88);
    // Round turn: 1.5 times around the bar, turns lying side by side, both legs leaving on the same side.
    var pts = [[x, 410, 0], [x, 320, 0], [x, 230, 0], [x, 140, 2], [262, 60, 10], [260, 44, 8], [238, 32, 0], [220, 44, -8], [218, 60, -10], [217, 88, -10], [214, 104, -6], [204, 114, 0], "o",
      [192, 104, 6], "a", [187, 86, 10], [185, 60, 10], [182, 44, 8], [162, 32, 0], [144, 44, -8], [142, 60, -10], [142, 120, -3], [146, 160, 0], "b", [172, 214, 2]]
      .concat(hhAll(a, null, "c"), [[210, 282, 1], [198, 304, 2], [200, 322, 2]], hhAll(b, "d", "e"), [[213, 392, 0]]);
    return {
      set: [240, 275, 150, 0.92],
      steps: [
        { end: { main: "a" }, ext: { main: "188,84,10 187,58,10" }, arrow: ["100,130 120,80 150,40"] },
        { end: { main: "b" }, ext: { main: "152,215,0 166,260,0" }, arrow: ["112,140 116,230"] },
        { end: { main: "c" }, arrow: ["338,245 348,218 338,192"] },
        { end: { main: "d" }, arrow: ["278,370 318,362 340,342"] },
        { end: { main: "e" }, arrow: ["182,352 182,392"] },
        { set: 1 }],
      strands: [solid("-30,72,0 430,72,0", "wood", 44), P2(pts, { wAt: "o", w: 12 })]
    };
  })();


  // ---------- FIGURE EIGHT ----------
  // Alternating crossings in the order A B C D B A D C (the figure-eight knot).
  // Method: make an overhand loop, take the end behind the standing part, tuck down through the loop.
  function f8(T) {
    var A = [0, -70], B = [0, 15], C = [-10, 150], D = [62, 52];
    function m(a) { return a.map(function (p) { var q = T(p[0], p[1]); return [q[0], q[1], p[2]]; }); }
    return {
      lead: m([[-30, -200, 0], [-12, -120, 2], [A[0], A[1], 3]]),
      mid: m([[B[0], B[1], -3]]),
      loop: m([[-28, 75, 0], [-34, 122, 2], [C[0], C[1], 3], [45, 162, 2], [92, 125, 0], [92, 80, -2], [D[0], D[1], -3]]),
      cross: m([[B[0], B[1], 3], [-55, -18, 2]]),
      behind: m([[-84, -68, 0], [-52, -104, -2], [A[0], A[1], -3], [36, -30, -1]]),
      tuck: m([[D[0], D[1], 3], [44, 104, 0], [C[0], C[1], -3], [-52, 190, -1]])
    };
  }
  K.fig8 = (function () {
    var f = f8(function (x, y) { return [200 + x * 1.35, 196 + y * 0.98]; });
    var pts = f.lead.concat(f.mid, ["o"], f.loop, ["a"], f.cross, ["b"], f.behind, ["c"], f.tuck, ["d"]);
    return { set: [210, 215, 190, 0.8],
      steps: [
        { end: { main: "a" }, arrow: ["355,320 358,270 330,230"] },
        { end: { main: "b" }, arrow: ["150,235 105,205"] },
        { end: { main: "c" }, arrow: ["60,140 80,90 125,70"] },
        { end: { main: "d" }, arrow: ["200,385 160,395"] },
        { set: 1 }],
      strands: [P2(pts, { wAt: "o" })] };
  })();


  // ---------- FIGURE-EIGHT FOLLOW-THROUGH ----------
  // Loose figure eight (same crossing order as the stopper), tail around the anchor,
  // then the tail retraces the whole eight in reverse, staying on one side of the strand.
  K.follow = (function () {
    var T = function (x, y) { return [232 + x * 1.35 - 10, 108 + y * 0.7]; };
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
    var barY = 350;
    var loop = [[e[0] - 6, e[1] + 16, -1], [e[0] + 8, e[1] + 34, -2], [200, 304, -3], [250, 318, -6], [268, barY, -9], [256, 382, 0], [200, 390, 4], "r", [140, 382, 9], [120, barY, 9], [118, 296, 3], [st[0] - 22, st[1] + 18, -1]];
    var n = O.length, keep = n - 8;
    var m1 = Math.floor(n * 0.36), m2 = Math.floor(n * 0.7);
    var last = O[keep - 1];
    var orig = D0.map(function (p) { return [p[0], p[1], p[2] * 1.6]; });
    var pts = orig.slice(0, iO + 1).concat(["o"], orig.slice(iO + 1, iA + 1), ["a"], orig.slice(iA + 1), ["b"], loop, O.slice(1, 4), ["c"], O.slice(4, m1), ["d"], O.slice(m1, m2), ["e"], O.slice(m2, keep), [[last[0] - 12, last[1] - 12, last[2]]], ["f"]);
    return { set: [215, 140, 180, 0.93], badge: [362, 60],
      steps: [
        { end: { main: "a" }, arrow: ["380,240 385,190"] },
        { end: { main: "b" }, arrow: ["60,110 70,60 110,35"] },
        { end: { main: "r" }, arrow: ["310,300 306,335"] },
        { end: { main: "c" }, arrow: ["90,320 92,270"] },
        { end: { main: "d" }, alen: 60, aoff: -18 },
        { end: { main: "e" }, alen: 60, aoff: -18 },
        { end: { main: "f" }, arrow: null },
        { set: 1 }],
      strands: [solid("-30," + barY + ",0 430," + barY + ",0", "wood", 26), P2(pts, { wAt: "o", w: 8, gap: 1 })] };
  })();


  function c(p, z) { return [p[0], p[1], z]; }


  // ---------- SHEET BEND ----------
  K.sheet = (function () {
    var c = core(function (u, v) { return [195 + v * 1.25, 112 + u * 1.12]; }, 1);
    var r = c.red, g = c.green;
    g[0] = [g[0][0], -10, 1]; g[12] = [g[12][0], 4, 1];
    var thick = P2(g, { id: "thick", c: "second", w: 19 });
    var mid = [(r[2][0] + r[3][0]) / 2, (r[2][1] + r[3][1]) / 2, 3];
    var thin = P2([[r[0][0] - 30, 410, 0], [r[0][0] - 14, 350, -1], "o", r[1], r[2], mid, "a", r[3], r[4], r[5], r[6], r[7], r[8], r[9], "b", r[10], r[11], "c", r[12], r[13], r[14], [340, 345, 0], "d"], { wAt: "o" });
    return { set: [205, 170, 200, 0.85],
      steps: [
        { end: { main: "o" }, hide: ["main"], arrow: null },
        { end: { main: "a" }, arrow: ["130,370 135,330"] },
        { end: { main: "b" }, arrow: ["330,150 320,80 290,40"] },
        { end: { main: "c" }, arrow: ["66,150 80,200"] },
        { end: { main: "d" }, arrow: ["290,340 320,370"] },
        { set: 1 }],
      strands: [thick, thin] };
  })();



  // ---------- SQUARE (REEF) KNOT ----------
  K.square = (function () {
    var cx = 200, cy = 180;
    var half = [[-120, -30, 2], [-80, -30, 3], [-42, -34, 1], [0, -60, -3], [36, -82, 0], [68, -64, 2], [80, -30, 3]];
    function mk(sign, id, col) {
      var shape = [[-170, -30, 1]].concat(half, [[82, 0, 3]], half.slice().reverse().map(function (p) { return [p[0], -p[1], p[2]]; }));
      var zz = -sign;
      var s = shape.map(function (p) { return [cx + sign * p[0], cy - p[1], p[2] * zz]; }); // start low side
      s = [[cx - sign * 140, 318, 0], [cx - sign * 165, 265, 0], [cx - sign * 160, 222, zz]].concat(s.slice(1));
      s.splice(10, 0, "m");
      return P2(s, { id: id, c: col, w: 14 });
    }
    var bg = '<rect x="30" y="315" width="340" height="70" rx="34" fill="#a9bcaf" stroke="#56705f" stroke-width="3"/><path d="M75 338h250M75 362h250" stroke="#cbd9cf" stroke-width="5" stroke-linecap="round"/>';
    var st1 = [
      P2([[60, 330, 0], [70, 270, 0], [130, 220, -2], [200, 180, -3], [270, 140, -1], [310, 110, 0]], { id: "b", c: "second", w: 14 }),
      P2([[340, 330, 0], [330, 270, 0], [270, 220, 2], [200, 180, 3], [130, 140, 1], [90, 110, 0]], { id: "a", c: "work", w: 14 })];
    // Single half knot: the two ends wrap once around each other (three crossings, alternating)
    var k1 = [200, 262], k2 = [200, 128], k3 = [268, 196];
    // Use a rotationally symmetric twist of two strands along the vertical axis.
    function tw(sign, col, id, ex) {
      var p = [[-140, 150, 0], [-130, 100, 0], [-60, 72, 2], [0, 62, 4], [45, 35, 3], [45, 4, 0], [0, -18, -4], [-52, -44, -3], [-48, -78, 0], [0, -100, 4], [60, -125, 2], [110, -150, 0]];
      return P2(p.map(function (q) { return [200 + sign * q[0], 182 + q[1], sign * q[2]]; }), { id: id, c: col, w: 14 });
    }
    var B = mk(1, "b", "second"), A = mk(-1, "a", "work");
    return {
      bg: bg, set: [200, 180, 190, 0.85],
      strands: [B, A],
      steps: [
        { strands: st1, arrow: ["180,90 120,85"] },
        { strands: [tw(1, "second", "b"), tw(-1, "work", "a")], arrow: ["115,240 130,200"] },
        { strands: [
          P2([[60, 330, 0], [62, 260, 0], [130, 220, -2], [200, 196, -4], [262, 172, -3], [280, 128, -3], [220, 100, -4], [150, 86, -2], [105, 70, -1]], { id: "b", c: "second", w: 14 }),
          P2([[340, 330, 0], [338, 260, 0], [270, 220, 2], [200, 196, 4], [138, 172, 3], [120, 128, 3], [180, 100, 4], [250, 86, 3], [300, 66, 1]], { id: "a", c: "work", w: 14 })], arrow: ["220,52 290,34"] },
        { arrow: ["210,250 260,280"] },
        { set: 1 }]
    };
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
  // Classic scout form: two turns around the standing part inside the loop, working toward
  // the stake, then one half hitch outside the loop in the same direction.
  K.taut = (function () {
    var x = 160;
    function p(dx, y, z) { return [x + dx, y, z]; }
    var pts = [
      p(0, -10, 0), p(0, 100, 0), p(0, 200, 0), p(0, 318, 3), p(2, 350, 12), p(24, 384, 4), "o", p(110, 388, -4), p(178, 376, -10), p(190, 350, -12), p(190, 300, -2), p(188, 250, 0), "a",
      // first inner wrap: across the front, back behind
      p(170, 196, 3), p(120, 172, 5), p(60, 176, 4), p(0, 186, 4), p(-46, 198, 2), p(-60, 214, 0), p(-40, 222, -4), p(0, 220, -4), p(40, 224, -1), "b",
      // second inner wrap
      p(54, 240, 2), p(30, 252, 4), p(0, 258, 4), p(-46, 270, 2), p(-60, 286, 0), p(-40, 294, -4), p(0, 292, -4), p(60, 290, -2), p(104, 282, 2), "c",
      // up and outside over the wraps, then across the front above them
      p(118, 244, 9), p(108, 176, 9), p(84, 118, 9), p(50, 92, 8), p(0, 88, 4), p(-46, 90, 2), p(-60, 106, 0), "d",
      // behind, nearer the wraps, and tuck under its own lead
      p(-40, 122, -4), p(0, 122, -4), p(50, 122, 2), p(92, 128, 2), p(140, 112, 2), p(180, 74, 1), "e"
    ];
    return { set: [x + 30, 190, 200, 0.9], badge: [48, 300],
      steps: [
        { end: { main: "a" }, ext: { main: "346,210,0 342,180,0" }, arrow: [(x + 162) + ",310 " + (x + 160) + ",250"] },
        { end: { main: "b" }, ext: { main: (x + 60) + ",226,0 " + (x + 80) + ",232,0" }, arrow: [(x - 50) + ",165 " + (x - 88) + ",195 " + (x - 90) + ",235"] },
        { end: { main: "c" }, arrow: [(x - 80) + ",250 " + (x - 88) + ",300 " + (x - 50) + ",322"] },
        { end: { main: "d" }, arrow: [(x + 40) + ",60 " + (x - 30) + ",58 " + (x - 80) + ",85"] },
        { end: { main: "e" }, arrow: [(x + 170) + ",130 " + (x + 205) + ",95"] },
        { set: 1 }],
      strands: [solid("40,350,0 380,350,0", "wood", 26), P2(pts, { wAt: "o", w: 11, gap: 3 })],
      labels: [[62, 384, "stake"]] };
  })();


  // ---------- PRUSIK ----------
  // A girth hitch with extra wraps. The two legs of the loop come out from under the bridge
  // in the middle; wraps build outward on both sides.
  K.prusik = (function () {
    var y = 130, cx = 200, pitch = 40;
    var host = P2([[-200, y, 0], [600, y, 0]], { id: "host", c: "second", w: 30, tip: false });
    function half(n) {
      // up in front, over the top, down behind, around the bottom
      var o = [[14, 150, 6], [14, 70, 5], [16, 10, 5]];
      for (var i = 0; i < n; i++) {
        var d = 18 + i * pitch;
        if (i) o.push([d, 24, 5], [d + 2, 0, 5]);
        o.push([d + 6, -30, 4], [d + 14, -40, 0], [d + 22, -28, -5], [d + 26, 6, -5], [d + 28, 36, -4]);
        if (i < n - 1) o.push([d + 33, 52, 0], [d + 40, 44, 4]);
      }
      var e = 18 + (n - 1) * pitch + 28;
      o.push([e + 2, 54, 0], [e - 6, 44, 8], [Math.max(e - 30, n > 1 ? 0 : 26), 32, 8], [14, 30, 8]);
      return o;
    }
    function build(n) {
      var h = half(n);
      if (n > 1) h.splice(h.length - 2, 0, [70, 36, 8]);
      var L = h.map(function (q) { return [cx - q[0], y + q[1], q[2]]; });
      var R2 = h.map(function (q) { return [cx + q[0], y + q[1], q[2]]; }).reverse();
      var all = [[cx + 14, y + 150.5, 6], [cx + 30, y + 196, 6], [cx, y + 232, 6], [cx - 30, y + 196, 6]].concat(L, [[cx, y + 34, 8]], R2);
      return [host, P2(all, { id: "main", c: "work", w: 11, tip: false, gap: 2 })];
    }
    var s0 = [host, P2([[176, 270, 2], [180, 130, -5], [182, 90, -5], [200, 70, -5], [218, 90, -5], [220, 130, -5], [225, 260, 2], [235, 340, 5], [200, 366, 5], [165, 340, 5], [176, 268, 2]], { id: "main", c: "work", w: 11, tip: false })];
    return { set: [200, 150, 220, 0.86], strands: build(3),
      steps: [
        { strands: s0, arrow: ["260,250 260,180"] },
        { strands: build(1), arrow: ["250,290 285,260 295,215"] },
        { strands: build(2), arrow: ["270,300 315,270 330,225"] },
        { arrow: ["300,300 345,270 365,225"] },
        { set: 1 }] };
  })();


  // ---------- IMPROVED CLINCH ----------
  K.clinch = (function () {
    var x = 130, ex = 140, ey = 322;
    var bg = '<path d="M140 342v20a22 22 0 0 0 44 0v-10l9 11" fill="none" stroke="#1f2d33" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M140 342v20a22 22 0 0 0 44 0v-10l9 11" fill="none" stroke="#8aa0a8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
    var eye = P2(arc(ex, ey, 20, 20, 90, 450, 0, 0, 20), { id: "eye", c: "dark", w: 7, tip: false });
    // standing line goes into the eye from behind, tag end comes out in front
    var pts = [[x, -10, 0], [x, 110, 0], [x, 240, 0], [x - 2, 280, -2], [x, 310, -5], [x + 12, 328, 0], "o", [x + 28, 312, 5], [x + 74, 282, 5], [x + 84, 256, 5], "a"];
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
    // Around the outside and over the top of the wraps.
    pts.push([x - 80, 228, 3], [x - 96, 140, 3], [x - 70, 44, 6], [x, 20, 8], [x + 80, 52, 8], [x + 100, 130, 8], [x + 110, 180, 8], "d");
    // Tuck through the big loop and out behind it.
    pts.push([x + 128, 206, 2], [x + 164, 214, -10], [x + 210, 226, -8], "e");
    return { bg: bg, set: [150, 200, 220, 0.9], badge: [350, 350],
      steps: [
        { end: { main: "a" }, ext: { main: "216,215,5 222,175,5" }, arrow: ["250,330 260,260"] },
        { end: { main: "b" }, arrow: ["75,220 75,110"] },
        { end: { main: "c" }, arrow: ["325,160 320,250 280,310"] },
        { end: { main: "d" }, arrow: ["16,230 10,150"] },
        { end: { main: "e" }, arrow: ["320,250 370,262"] },
        { set: 1 }],
      strands: [eye, P2(pts, { wAt: "o", w: 9, gap: 2 })] };
  })();


  // ---------- TRUCKER'S HITCH ----------
  // Upper loop is a slip knot: an overhand knot (alternating crossings A-B-C-A-B-C) with a bight
  // from the slack side pushed through. The working end goes around the anchor, up through the
  // loop, hauls down, and is tied off with two half hitches.
  K.trucker = (function () {
    var A = [150, 46], B = [112, 112], C = [188, 112];
    var head = [[190, -20, 0], [170, 12, 3], c(A, 5), c(B, -5), [98, 150, -2], [126, 174, 0], [174, 174, 0], [202, 150, 2], c(C, 5), c(A, -5), [120, 22, -2], [80, 28, 0], [60, 68, 2], "a"];
    // bight pushed through the loop: over at B, under at C, hanging out to the lower right
    var bight = [[78, 98, 5], [116, 104, 6], [150, 104, 0], [184, 104, -6], [240, 106, -10], [296, 128, -12], [304, 176, -12], [276, 204, -12], [246, 186, -12], [236, 138, -10], [194, 120, -6], [150, 120, 0], [108, 120, 6], [80, 126, 10], [70, 150, 10]];
    var X1 = 150, X2 = 172, XC = 161;
    var down = [[80, 186, 8], [130, 206, 4], [X1, 232, 1], "b", [X1, 280, 0], [X1, 350, 0], [X1, 380, 12]];
    var anc = [[X1 + 11, 396, 0], "o", [X2, 380, -12], [X2, 352, 0], [X2, 280, 0], [X2 + 4, 244, -10], "c"];
    // up behind the loop and out in front of its lower side
    var thru = [[210, 216, -22], [256, 194, -22], [276, 156, -12], [290, 196, -2], [312, 222, 6], [296, 246, 8], "d"];
    function H(y) {
      function p(dx, dy, z) { return [XC + dx, y + dy, z]; }
      // lead crosses in front of both strands, back behind nearer the load, tuck under the lead
      return [p(56, 4, 8), p(40, 10, 8), p(0, 12, 6), p(-36, 12, 5), p(-50, 0, 0), p(-36, -15, -6), p(0, -14, -6), p(28, -18, -5), p(42, -10, -2), p(40, 10, 0), p(42, 26, 4)];
    }
    var hitch = H(270).concat(["e", [224, 306, 8], [228, 324, 8]], H(334), ["f"]);
    return { set: [190, 200, 500, 0.98], badge: [356, 60], vb: "-10 -12 420 420",
      steps: [
        { end: { main: "a" }, ext: { main: "62,88,2 72,104,2" }, arrow: ["95,8 55,20 38,60"] },
        { end: { main: "b" }, arrow: ["44,160 52,204 96,228"] },
        { end: { main: "c" }, ext: { main: "184,225,-8 200,205,-8" }, arrow: ["210,330 212,270"] },
        { end: { main: "d" }, arrow: ["340,190 342,245"] },
        { end: { main: "e" }, arrow: ["88,250 84,292"] },
        { end: { main: "f" }, arrow: ["88,306 86,346"] },
        { set: 1 }],
      strands: [solid("-30,380,0 430,380,0", "metal", 14), P2(head.concat(bight, down, anc, thru, hitch), { wAt: "o", w: 8.5, gap: 1.6 })] };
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
  function cache(S, set, amt) {
    var key = amt ? amt.toFixed(2) : "0";
    S._c = S._c || {};
    if (!S._c[key]) {
      var solidS = R.PAL[S.c].solid;
      var pts = S.pts.map(function (p) { return p.slice(); });
      var P = R.catmull(pts);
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
    var res = R.render(defs);
    if (B !== A && t < 1) {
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

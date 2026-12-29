/* Knot Bench v1.1 — vector rope renderer with true over/under crossings
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";
  var PAL = {
    stand: { fill: "#e2d3b0", edge: "#5a4a2e", tw: "#b9a47a", hi: "#f6eedb" },
    work: { fill: "#f0911c", edge: "#6e3505", tw: "#c4650c", hi: "#ffc777" },
    second: { fill: "#4f8fd0", edge: "#17395c", tw: "#2f6aa8", hi: "#a9cdf0" },
    wood: { fill: "#8a6a4c", edge: "#3b2716", tw: "#73553a", hi: "#a07f60", solid: 1 },
    tree: { fill: "#6f5036", edge: "#35230f", tw: "#5a3f29", hi: "#8a6646", solid: 1 },
    metal: { fill: "#7f9aa3", edge: "#2b4048", tw: "#7f9aa3", hi: "#c3d6dc", solid: 1 },
    dark: { fill: "#5c6f78", edge: "#1f2d33", tw: "#5c6f78", hi: "#a8bcc4", solid: 1 }
  };

  function catmull(pts, samples) {
    // pts: [x,y,z]; returns dense [{x,y,z,i}] i = fractional control index
    var out = [], n = pts.length;
    if (n < 2) return out;
    for (var k = 0; k < n - 1; k++) {
      var p0 = pts[Math.max(0, k - 1)], p1 = pts[k], p2 = pts[k + 1], p3 = pts[Math.min(n - 1, k + 2)];
      if (k === 0) p0 = [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]];
      if (k + 2 >= n) p3 = [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]];
      var d = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      var m = Math.max(2, Math.ceil(d / (samples || 4)));
      // centripetal
      var t0 = 0, t1 = t0 + Math.sqrt(Math.max(1e-3, Math.hypot(p1[0] - p0[0], p1[1] - p0[1])));
      var t2 = t1 + Math.sqrt(Math.max(1e-3, d));
      var t3 = t2 + Math.sqrt(Math.max(1e-3, Math.hypot(p3[0] - p2[0], p3[1] - p2[1])));
      for (var j = 0; j < m; j++) {
        var u = j / m, t = t1 + (t2 - t1) * u, r = [];
        for (var c = 0; c < 2; c++) {
          var a1 = ((t1 - t) * p0[c] + (t - t0) * p1[c]) / (t1 - t0);
          var a2 = ((t2 - t) * p1[c] + (t - t1) * p2[c]) / (t2 - t1);
          var a3 = ((t3 - t) * p2[c] + (t - t2) * p3[c]) / (t3 - t2);
          var b1 = ((t2 - t) * a1 + (t - t0) * a2) / (t2 - t0);
          var b2 = ((t3 - t) * a2 + (t - t1) * a3) / (t3 - t1);
          r.push(((t2 - t) * b1 + (t - t1) * b2) / (t2 - t1));
        }
        out.push({ x: r[0], y: r[1], z: p1[2] + (p2[2] - p1[2]) * u, i: k + u });
      }
    }
    var L = pts[n - 1];
    out.push({ x: L[0], y: L[1], z: L[2], i: n - 1 });
    var s = 0;
    for (var q = 0; q < out.length; q++) {
      if (q) s += Math.hypot(out[q].x - out[q - 1].x, out[q].y - out[q - 1].y);
      out[q].s = s;
    }
    return out;
  }

  function at(P, s) {
    var lo = 0, hi = P.length - 1;
    if (s <= 0) return P[0];
    if (s >= P[hi].s) return P[hi];
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (P[mid].s < s) lo = mid; else hi = mid; }
    var a = P[lo], b = P[hi], u = (s - a.s) / ((b.s - a.s) || 1);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, s: s, i: a.i + (b.i - a.i) * u };
  }
  function sOf(P, i) {
    for (var k = 0; k < P.length; k++) if (P[k].i >= i - 1e-6) return P[k].s;
    return P[P.length - 1].s;
  }
  function slice(P, s0, s1) {
    var o = [at(P, s0)];
    for (var k = 0; k < P.length; k++) if (P[k].s > s0 && P[k].s < s1) o.push(P[k]);
    o.push(at(P, s1));
    return o;
  }
  function f1(v) { return Math.round(v * 10) / 10; }
  function dstr(P) {
    var d = "M" + f1(P[0].x) + " " + f1(P[0].y);
    for (var k = 1; k < P.length; k++) d += "L" + f1(P[k].x) + " " + f1(P[k].y);
    return d;
  }
  function stroke(d, col, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + f1(w) + '" stroke-linejoin="round" ' + (extra || "") + "/>";
  }

  function crossings(strands) {
    var X = [];
    for (var a = 0; a < strands.length; a++) {
      for (var b = a; b < strands.length; b++) {
        var A = strands[a], B = strands[b];
        if (A.solid && B.solid) continue;
        var P = A.P, Q = B.P;
        for (var i = 0; i < P.length - 1; i++) {
          var p = P[i], p2 = P[i + 1], rx = p2.x - p.x, ry = p2.y - p.y;
          var minx = Math.min(p.x, p2.x), maxx = Math.max(p.x, p2.x), miny = Math.min(p.y, p2.y), maxy = Math.max(p.y, p2.y);
          for (var j = (a === b ? i + 2 : 0); j < Q.length - 1; j++) {
            var q = Q[j], q2 = Q[j + 1];
            if ((q.x < minx && q2.x < minx) || (q.x > maxx && q2.x > maxx) || (q.y < miny && q2.y < miny) || (q.y > maxy && q2.y > maxy)) continue;
            var sx = q2.x - q.x, sy = q2.y - q.y, den = rx * sy - ry * sx;
            if (Math.abs(den) < 1e-9) continue;
            var t = ((q.x - p.x) * sy - (q.y - p.y) * sx) / den;
            var u = ((q.x - p.x) * ry - (q.y - p.y) * rx) / den;
            if (t < -1e-6 || t >= 1 + 1e-6 || u < -1e-6 || u >= 1 + 1e-6) continue;
            var dup = false, SA = p.s + (p2.s - p.s) * t, SB = q.s + (q2.s - q.s) * u;
            for (var z9 = X.length - 1; z9 >= 0 && z9 > X.length - 6; z9--) { var L9 = X[z9]; if (L9.a === a && L9.b === b && Math.abs(L9.sa - SA) < 5 && Math.abs(L9.sb - SB) < 5) dup = true; }
            if (dup) continue;
            var za = p.z + (p2.z - p.z) * t, zb = q.z + (q2.z - q.z) * u;
            var sin = Math.abs(den) / (Math.hypot(rx, ry) * Math.hypot(sx, sy));
            X.push({ a: a, b: b, sa: p.s + (p2.s - p.s) * t, sb: q.s + (q2.s - q.s) * u, ia: p.i, ib: q.i,
              over: za > zb, dz: Math.abs(za - zb), x: p.x + rx * t, y: p.y + ry * t, sin: Math.max(0.35, sin) });
          }
        }
      }
    }
    return X;
  }

  function paint(S, s0, s1, shadowOnly) {
    // split along color changes
    var out = "", cuts = [s0, s1];
    S.cols.forEach(function (c) { if (c.s > s0 && c.s < s1) cuts.push(c.s); });
    cuts.sort(function (m, n) { return m - n; });
    var w = S.w, full = dstr(slice(S.P, s0, s1));
    if (shadowOnly) return stroke(full, "rgba(20,30,25,0.20)", w + S.gap * 2, 'stroke-linecap="round"');
    // outline for whole piece first
    var segs = [];
    for (var k = 0; k < cuts.length - 1; k++) {
      var m = cuts[k], n = cuts[k + 1];
      if (n - m < 0.05) continue;
      var mid = (m + n) / 2, col = S.cols[0].c;
      S.cols.forEach(function (c) { if (c.s <= mid) col = c.c; });
      segs.push({ d: dstr(slice(S.P, m, Math.min(s1, n + 0.6))), m: m, n: n, pal: PAL[col], col: col });
    }
    segs.forEach(function (g) { out += stroke(g.d, g.pal.edge, w + (S.solid ? 4 : 4.5)); });
    segs.forEach(function (g) { out += stroke(g.d, g.pal.fill, w); });
    segs.forEach(function (g) {
      if (S.solid) {
        if (g.col === "wood" || g.col === "tree") {
          out += stroke(g.d, g.pal.tw, w * 0.8);
          out += stroke(g.d, g.pal.fill, w * 0.62);
          out += stroke(g.d, g.pal.hi, w * 0.3, 'opacity="0.75"');
        } else {
          out += stroke(g.d, g.pal.hi, w * 0.3, 'opacity="0.75"');
        }
      } else {
        var per = Math.max(5, w * 0.62), tw = "";
        var segP = slice(S.P, g.m, g.n);
        var st = Math.ceil(g.m / per) * per;
        for (var q = st; q < g.n; q += per) {
          var p = at(S.P, q), p1 = at(S.P, q + 2), p0 = at(S.P, q - 2);
          var dx = p1.x - p0.x, dy = p1.y - p0.y, l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
          var h = w * 0.5, sl = w * 0.32;
          tw += "M" + f1(p.x - dy * h - dx * sl) + " " + f1(p.y + dx * h - dy * sl) + "L" + f1(p.x + dy * h + dx * sl) + " " + f1(p.y - dx * h + dy * sl);
        }
        if (tw) out += stroke(tw, g.pal.tw, Math.max(1.4, w * 0.2));
        out += stroke(g.d, g.pal.hi, w * 0.24, 'opacity="0.55"');
      }
    });
    return out;
  }
  function cap(S, s, col) {
    var p = at(S.P, s), pal = PAL[col];
    if (S.solid) return '<circle cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + f1(S.w / 2 + 2) + '" fill="' + pal.edge + '"/><circle cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + f1(S.w / 2) + '" fill="' + pal.fill + '"/>';
    return "";
  }

  function whip(S, s) {
    var len = Math.min(9, s);
    var d = dstr(slice(S.P, Math.max(0, s - len), s));
    return stroke(d, "#3a2a14", S.w + 4.5) + stroke(d, "#fbf6e8", S.w, "") + stroke(d, "#6b5a3c", S.w, 'stroke-dasharray="1.6 2"');
  }

  function prep(strandDefs) {
    return strandDefs.filter(function (d) { return d.pts.length > 1; }).map(function (d) {
      var P = d.full || catmull(d.pts);
      var L = P[P.length - 1].s;
      var end = d.end == null ? L : Math.min(L, d.end);
      var solid = !!(PAL[d.c] && PAL[d.c].solid);
      var S = { P: end < L ? slice(P, 0, end) : P, full: P, L: end, w: d.w || 13, solid: solid, gap: d.gap == null ? (solid ? 0 : 3.5) : d.gap, tip: d.tip, id: d.id, layer: d.layer || 0 };
      S.cols = [{ s: 0, c: d.c || "stand" }];
      if (d.wAt != null) S.cols.push({ s: sOf(P, d.wAt), c: d.c2 || "work" });
      return S;
    });
  }

  function render(strandDefs) {
    var strands = prep(strandDefs);
    var X = crossings(strands);
    // For each strand build pieces, each holding one crossing event.
    var nodes = [];
    var edges = []; // before -> after
    strands.forEach(function (S, si) {
      var ev = [];
      X.forEach(function (x, xi) {
        if (x.a === si) ev.push({ s: x.sa, xi: xi, side: "a", other: strands[x.b], ext: (strands[x.b].w / 2 + S.w / 2) / x.sin });
        if (x.b === si) ev.push({ s: x.sb, xi: xi, side: "b", other: strands[x.a], ext: (strands[x.a].w / 2 + S.w / 2) / x.sin });
      });
      ev.sort(function (m, n) { return m.s - n.s; });
      S.ev = ev;
      if (!ev.length) { nodes.push({ S: S, s0: 0, s1: S.L, deps: 0, next: [], pri: S.solid ? 0 : 1, z: S.layer }); return; }
      // For solid wide objects, keep whole object as one node when all is consistent? Split solids only if narrow.
      var cuts = [0];
      function isOver(e) { var x = X[e.xi]; return e.side === "a" ? x.over : !x.over; }
      for (var k = 1; k < ev.length; k++) {
        var e0 = ev[k - 1], e1 = ev[k], span = e1.s - e0.s, o0 = isOver(e0), o1 = isOver(e1);
        var need0 = Math.min(span / 2, (e0.other.w / 2 + S.w * 0.6 + 4) / Math.max(0.5, X[e0.xi].sin));
        var need1 = Math.min(span / 2, (e1.other.w / 2 + S.w * 0.6 + 4) / Math.max(0.5, X[e1.xi].sin));
        if (S.solid || o0 === o1) cuts.push(e0.s + span / 2);
        else cuts.push(o0 ? e1.s - need1 : e0.s + need0);
      }
      cuts.push(S.L);
      var group = null;
      var merge = S.solid;
      // Merge consecutive events on a solid that share the same side so the object stays whole.
      var start = 0;
      var prevOver = null;
      ev.forEach(function (e, k) {
        var x = X[e.xi], over = e.side === "a" ? x.over : !x.over;
        if (!(merge && group && prevOver === over)) {
          group = { S: S, s0: cuts[k], s1: cuts[k + 1], deps: 0, next: [], pri: over ? 2 : 1, z: S.layer, over: over, ev: [] };
          nodes.push(group);
          prevOver = over;
        }
        group.s1 = cuts[k + 1];
        group.ev.push(e);
        x[e.side + "n"] = group;
      });
    });
    X.forEach(function (x) {
      var lo = x.over ? x.bn : x.an, hi = x.over ? x.an : x.bn;
      lo.next.push(hi); hi.deps++;
    });
    // Wide solids: a rope piece near a solid may end inside the solid's width only via cuts far away — fine.
    nodes.forEach(function (n) { var e = n.ev && n.ev[0]; n.depth = e ? at(n.S.P, e.s).z : at(n.S.P, n.S.L / 2).z; });
    // Extra ordering for strands that overlap without their centerlines crossing is handled by depth.
    function cmp(m, n) { return (m.z - n.z) || (m.depth - n.depth) || (m.pri - n.pri); }
    var order = [], ready = nodes.filter(function (n) { return !n.deps; }).sort(cmp);
    while (ready.length) {
      var n = ready.shift();
      order.push(n);
      n.next.forEach(function (m) { if (--m.deps === 0) ready.push(m); });
      ready.sort(cmp);
    }
    nodes.forEach(function (n) { if (order.indexOf(n) < 0) order.push(n); });

    var out = "";
    // soft drop shadow under everything
    strands.forEach(function (S) {
      out += '<g transform="translate(2 4)">' + stroke(dstr(S.P), "rgba(30,40,30,0.12)", S.w + 5) + "</g>";
    });
    order.forEach(function (n) {
      var S = n.S;
      var rank = order.indexOf(n);
      n.rank = rank;
    });
    order.forEach(function (n, idx) {
      var S = n.S;
      // occlusion gap around the over strand only near each crossing
      (n.ev || []).forEach(function (e) {
        var x = X[e.xi], over = e.side === "a" ? x.over : !x.over;
        if (!over) return;
        var gap = Math.max(S.gap, 0);
        var other = e.other;
        if (S.solid && other.solid) return;
        var r = (other.w / 2 + 4) / x.sin + 2;
        var a0 = Math.max(n.s0, e.s - r), a1 = Math.min(n.s1, e.s + r);
        if (!S.solid) {
          out += stroke(dstr(slice(S.P, a0, a1)), "rgba(25,25,20,0.38)", S.w + 4.5 + S.gap * 2.2);
        }
      });
      // overlap already-drawn neighbours slightly to hide seams
      var s0 = n.drawnPrev ? Math.max(0, n.s0 - 1.2) : n.s0, s1 = n.drawnNext ? Math.min(S.L, n.s1 + 1.2) : n.s1;
      nodes.forEach(function (m) { if (m.S === S && m !== n) { if (m.s0 === n.s1) m.drawnPrev = 1; if (m.s1 === n.s0) m.drawnNext = 1; } });
      if (S.solid) {
        if (n.s0 <= 0.01) out += cap(S, 0, S.cols[0].c);
        if (n.s1 >= S.L - 0.01) out += cap(S, S.L, S.cols[0].c);
      }
      out += paint(S, s0, s1);
      if (S.tip && n.s1 >= S.L - 0.01) out += whip(S, S.L);
    });
    return { svg: out, X: X, strands: strands };
  }

  function arrow(P, s0, s1, off) {
    var pts = [];
    for (var s = s0; s <= s1; s += 4) {
      var a = at(P, s - 3), b = at(P, s + 3), p = at(P, s);
      var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
      pts.push({ x: p.x - dy / l * off, y: p.y + dx / l * off });
    }
    if (pts.length < 3) return "";
    var e = pts[pts.length - 1], f = pts[Math.max(0, pts.length - 4)];
    var ang = Math.atan2(e.y - f.y, e.x - f.x), h = 13;
    function hp(r) { return f1(e.x - h * Math.cos(ang + r)) + " " + f1(e.y - h * Math.sin(ang + r)); }
    var head = "M" + f1(e.x + 4 * Math.cos(ang)) + " " + f1(e.y + 4 * Math.sin(ang)) + "L" + hp(0.5) + "L" + hp(-0.5) + "Z";
    var d = dstr(pts.slice(0, -2));
    return '<g>' + stroke(d, "rgba(255,255,255,0.85)", 8, 'stroke-linecap="round"') + stroke(d, "#d3261e", 4, 'stroke-linecap="round" stroke-dasharray="9 7"') +
      '<path d="' + head + '" fill="#d3261e" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>';
  }

  window.KB_ROPE = { PAL: PAL, catmull: catmull, render: render, arrow: arrow, at: at, sOf: sOf, slice: slice, dstr: dstr, crossings: crossings, prep: prep };
  if (typeof module !== "undefined") module.exports = window.KB_ROPE;
})();

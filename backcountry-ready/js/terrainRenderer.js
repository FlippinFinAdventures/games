/* Backcountry Ready — Photorealistic Colorado Fall Camp Viewport Renderer
 * Draws the photographic valley vista (assets/terrain-colorado-fall.jpg) with
 * real-time time-of-day grading, atmospheric weather overlays, field-style
 * terrain pins, and live campfire glow / embers / woodsmoke at the active camp.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
  function rgba(c, a) { return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a.toFixed(3) + ")"; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // Time-of-day grading keyframes: [hour, multiply tint, tint strength, flat overlay, overlay alpha, darkness]
  var KEYS = [
    [0.0,  [46, 66, 120],  0.55, [8, 16, 40],   0.42, 0.62],
    [5.0,  [56, 72, 124],  0.50, [10, 18, 42],  0.36, 0.56],
    [6.4,  [214, 150, 120], 0.30, [255, 190, 140], 0.10, 0.22],
    [8.0,  [255, 226, 190], 0.14, [255, 236, 210], 0.04, 0.04],
    [10.0, [255, 255, 255], 0.00, [255, 255, 255], 0.00, 0.00],
    [15.5, [255, 246, 226], 0.06, [255, 240, 210], 0.02, 0.00],
    [17.2, [255, 196, 130], 0.34, [255, 170, 90],  0.12, 0.06],
    [18.6, [236, 140, 110], 0.42, [200, 100, 110], 0.14, 0.20],
    [19.8, [90, 100, 160],  0.50, [30, 40, 90],   0.30, 0.46],
    [21.0, [46, 66, 120],  0.55, [8, 16, 40],    0.42, 0.62],
    [24.0, [46, 66, 120],  0.55, [8, 16, 40],    0.42, 0.62]
  ];

  function grade(hour) {
    var h = ((hour % 24) + 24) % 24;
    for (var i = 0; i < KEYS.length - 1; i++) {
      var a = KEYS[i], b = KEYS[i + 1];
      if (h >= a[0] && h <= b[0]) {
        var t = smooth((h - a[0]) / (b[0] - a[0] || 1));
        return {
          tint: mix(a[1], b[1], t), tintA: lerp(a[2], b[2], t),
          over: mix(a[3], b[3], t), overA: lerp(a[4], b[4], t),
          dark: lerp(a[5], b[5], t)
        };
      }
    }
    return { tint: [255, 255, 255], tintA: 0, over: [0, 0, 0], overA: 0, dark: 0 };
  }

  function roundRect(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function createRenderer(canvas, onSpotClick) {
    var ctx = canvas.getContext("2d");
    var animId = null;
    var stateGetter = null;
    var hoveredSpotId = null;
    var t = 0;
    var lastMs = 0;
    var W = 840, H = 470; // logical size
    var dpr = 1;

    var photo = new Image();
    var photoReady = false;
    photo.decoding = "async";
    photo.onload = function () { photoReady = true; };
    photo.src = "assets/terrain-colorado-fall.jpg";

    var leaves = [];
    for (var i = 0; i < 16; i++) {
      leaves.push({ x: Math.random(), y: 0.3 + Math.random() * 0.6, vx: 0.00045 + Math.random() * 0.0008, vy: 0.0002 + Math.random() * 0.0004, size: 2.2 + Math.random() * 2.6, phase: Math.random() * Math.PI * 2, color: i % 3 === 0 ? "rgba(234,179,8,0.85)" : i % 3 === 1 ? "rgba(245,158,11,0.8)" : "rgba(251,191,36,0.75)" });
    }
    var mist = [];
    for (var m = 0; m < 5; m++) mist.push({ x: Math.random(), y: 0.30 + m * 0.07, w: 0.35 + Math.random() * 0.3, spd: 0.00012 + Math.random() * 0.00012, a: 0.10 + Math.random() * 0.06 });
    var rain = [];
    for (var r = 0; r < 110; r++) rain.push({ x: Math.random() * 1.2, y: Math.random(), len: 14 + Math.random() * 16, spd: 0.018 + Math.random() * 0.014 });
    var snow = [];
    for (var s = 0; s < 70; s++) snow.push({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.0, spd: 0.0025 + Math.random() * 0.003, ph: Math.random() * Math.PI * 2 });
    var stars = [];
    for (var k = 0; k < 70; k++) stars.push({ x: Math.random(), y: Math.random() * 0.27, r: 0.5 + Math.random() * 1.1, tw: Math.random() * Math.PI * 2 });
    var embers = [];
    for (var e = 0; e < 14; e++) embers.push({ p: Math.random(), dx: (Math.random() - 0.5) * 18, spd: 0.006 + Math.random() * 0.006, ph: Math.random() * Math.PI * 2 });

    function terrainSrc(st) {
      return st && st.env && st.env.photos && st.env.photos.terrain ? st.env.photos.terrain.src : "assets/terrain-colorado-fall.jpg";
    }

    function syncSize() {
      var rect = canvas.getBoundingClientRect();
      var cssW = Math.max(1, Math.round(rect.width || canvas.clientWidth || 840));
      var cssH = Math.max(1, Math.round(rect.height || cssW * 470 / 840));
      var d = Math.min(window.devicePixelRatio || 1, 2.5);
      if (canvas.width !== Math.round(cssW * d) || canvas.height !== Math.round(cssH * d)) {
        canvas.width = Math.round(cssW * d);
        canvas.height = Math.round(cssH * d);
      }
      dpr = d;
      W = cssW; H = cssH;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }

    function getCanvasCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      return { x: (ev.clientX - rect.left) / rect.width, y: (ev.clientY - rect.top) / rect.height };
    }

    function hitSpot(nx, ny, spots) {
      var best = null, bestD = 0.09;
      for (var i = 0; i < spots.length; i++) {
        var sp = spots[i];
        var dx = nx - sp.x;
        var dy = (ny - sp.y) * 0.62;
        var dd = Math.hypot(dx, dy);
        // also allow clicking the label pill above the pin
        var dyL = (ny - (sp.y - 0.075)) * 0.62;
        dd = Math.min(dd, Math.hypot(dx, dyL) + 0.015);
        if (dd < bestD) { bestD = dd; best = sp; }
      }
      return best;
    }

    canvas.addEventListener("mousemove", function (ev) {
      if (!stateGetter) return;
      var st = stateGetter();
      if (!st || !st.env) return;
      var pt = getCanvasCoords(ev);
      var hit = hitSpot(pt.x, pt.y, st.env.terrainSpots);
      hoveredSpotId = hit ? hit.id : null;
      canvas.style.cursor = hit ? "pointer" : "default";
    });
    canvas.addEventListener("mouseleave", function () { hoveredSpotId = null; canvas.style.cursor = "default"; });
    canvas.addEventListener("click", function (ev) {
      if (!stateGetter || !onSpotClick) return;
      var st = stateGetter();
      if (!st || !st.env) return;
      var pt = getCanvasCoords(ev);
      var hit = hitSpot(pt.x, pt.y, st.env.terrainSpots);
      if (hit) onSpotClick(hit.id);
    });

    // Cover-fit draw of the photograph
    function drawPhoto() {
      if (!photoReady) {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#6f8aa8"); g.addColorStop(0.45, "#4d6248"); g.addColorStop(1, "#2f3d2c");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        return;
      }
      var iw = photo.naturalWidth, ih = photo.naturalHeight;
      var scale = Math.max(W / iw, H / ih);
      var dw = iw * scale, dh = ih * scale;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(photo, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }

    function drawGrading(st, hour, weather) {
      var g = grade(hour);
      if (g.tintA > 0.001) {
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = rgba(g.tint, g.tintA);
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (g.overA > 0.001) {
        ctx.fillStyle = rgba(g.over, g.overA);
        ctx.fillRect(0, 0, W, H);
      }
      if (g.dark > 0.001) {
        ctx.fillStyle = "rgba(4, 8, 22, " + (g.dark * 0.55).toFixed(3) + ")";
        ctx.fillRect(0, 0, W, H);
      }
      if (weather === "squall") {
        ctx.fillStyle = "rgba(70, 82, 96, 0.30)";
        ctx.fillRect(0, 0, W, H);
      } else if (weather === "breezy") {
        ctx.fillStyle = "rgba(120, 130, 140, 0.07)";
        ctx.fillRect(0, 0, W, H);
      }

      // Warm low sun glow at golden hour / dawn
      var golden = (hour >= 16.2 && hour <= 18.8) || (hour >= 6.0 && hour <= 7.6);
      if (golden && weather !== "squall") {
        var gx = hour < 12 ? W * 0.18 : W * 0.82;
        var rg = ctx.createRadialGradient(gx, H * 0.18, 10, gx, H * 0.18, W * 0.55);
        rg.addColorStop(0, "rgba(255, 196, 110, 0.30)");
        rg.addColorStop(1, "rgba(255, 160, 80, 0)");
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Stars in the upper sky at night
      if (g.dark > 0.38 && weather !== "squall") {
        var sa = clamp((g.dark - 0.38) * 3.2, 0, 0.9);
        for (var i = 0; i < stars.length; i++) {
          var sr = stars[i];
          var tw = 0.55 + 0.45 * Math.sin(t * 0.03 + sr.tw);
          ctx.fillStyle = "rgba(255, 250, 235, " + (sa * tw).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(sr.x * W, sr.y * H, sr.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return g;
    }

    function drawMist(weather, dark) {
      var boost = weather === "squall" ? 1.6 : 1;
      for (var i = 0; i < mist.length; i++) {
        var mm = mist[i];
        var x = ((mm.x + t * mm.spd) % 1.4) - 0.2;
        var cx = x * W, cy = mm.y * H;
        var rw = mm.w * W, rh = H * 0.07;
        var grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rw);
        var a = mm.a * boost * (0.8 + dark * 0.4);
        grad.addColorStop(0, "rgba(236, 240, 244, " + a.toFixed(3) + ")");
        grad.addColorStop(1, "rgba(236, 240, 244, 0)");
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, rh / rw);
        ctx.translate(-cx, -cy);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rw, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawLeaves(weather) {
      var windy = weather !== "clear";
      for (var i = 0; i < leaves.length; i++) {
        var lf = leaves[i];
        lf.x += lf.vx * (windy ? 2.4 : 1);
        lf.y += lf.vy + Math.sin(t * 0.04 + lf.phase) * 0.0003;
        if (lf.x > 1.04) { lf.x = -0.04; lf.y = 0.3 + Math.random() * 0.5; }
        if (lf.y > 0.98) lf.y = 0.32;
        ctx.save();
        ctx.translate(lf.x * W, lf.y * H);
        ctx.rotate(lf.phase + t * 0.025);
        ctx.fillStyle = lf.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, lf.size, lf.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawWeather(st, weather, temp) {
      if (weather !== "squall") return;
      var snowy = temp <= 33;
      if (snowy) {
        ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
        for (var i = 0; i < snow.length; i++) {
          var sf = snow[i];
          sf.y += sf.spd;
          sf.x += Math.sin(t * 0.03 + sf.ph) * 0.0009 - 0.0006;
          if (sf.y > 1.02) { sf.y = -0.02; sf.x = Math.random(); }
          if (sf.x < -0.02) sf.x = 1.02;
          ctx.beginPath();
          ctx.arc(sf.x * W, sf.y * H, sf.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.strokeStyle = "rgba(220, 232, 245, 0.42)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (var j = 0; j < rain.length; j++) {
          var rf = rain[j];
          rf.x -= rf.spd * 0.38;
          rf.y += rf.spd;
          if (rf.y > 1.02) { rf.y = -0.05; rf.x = Math.random() * 1.2; }
          if (rf.x < -0.05) rf.x = 1.05;
          ctx.moveTo(rf.x * W, rf.y * H);
          ctx.lineTo(rf.x * W - rf.len * 0.32, rf.y * H + rf.len);
        }
        ctx.stroke();
      }
    }

    function drawFrost(st) {
      if (!st || typeof st.warmth !== "number" || st.warmth >= 40) return;
      var f = clamp((40 - st.warmth) / 40, 0, 1);
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
      vg.addColorStop(0, "rgba(214, 236, 255, 0)");
      vg.addColorStop(1, "rgba(214, 236, 255, " + (0.55 * f).toFixed(3) + ")");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      // icy corner crystals hint
      ctx.strokeStyle = "rgba(240, 249, 255, " + (0.35 * f).toFixed(3) + ")";
      ctx.lineWidth = 1;
      var corners = [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]];
      for (var c = 0; c < corners.length; c++) {
        var cc = corners[c];
        for (var n = 1; n <= 3; n++) {
          var len = (18 + n * 12) * f;
          ctx.beginPath();
          ctx.moveTo(cc[0] + cc[2] * len, cc[1]);
          ctx.lineTo(cc[0], cc[1] + cc[3] * len);
          ctx.stroke();
        }
      }
    }

    function drawFire(cx, cy, fuel, signaling) {
      var inten = clamp(fuel / 80, 0.35, 1.1);
      var flick = 0.88 + 0.12 * Math.sin(t * 0.31) * Math.sin(t * 0.17 + 1.3);
      var R = 120 * inten * flick;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      var glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, R);
      glow.addColorStop(0, "rgba(255, 196, 110, 0.62)");
      glow.addColorStop(0.35, "rgba(255, 140, 50, 0.30)");
      glow.addColorStop(1, "rgba(255, 110, 30, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Woodsmoke wisps
      for (var i = 0; i < 9; i++) {
        var p = ((t * (signaling ? 0.006 : 0.0042)) + i / 9) % 1;
        var sy = cy - 6 - p * (signaling ? 190 : 95);
        var sx = cx + Math.sin(p * 7 + i) * (6 + p * 14) + p * 16;
        var rr = (signaling ? 8 : 3.5) + p * (signaling ? 26 : 12);
        ctx.fillStyle = signaling ? "rgba(245, 247, 250, " + ((1 - p) * 0.55).toFixed(3) + ")" : "rgba(226, 230, 234, " + ((1 - p) * 0.26).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, rr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flame core
      var fh = 16 * inten * flick;
      ctx.fillStyle = "rgba(234, 88, 12, 0.92)";
      ctx.beginPath();
      ctx.moveTo(cx - 6 * inten, cy + 2);
      ctx.quadraticCurveTo(cx - 4, cy - fh * 0.7, cx + Math.sin(t * 0.4) * 2, cy - fh);
      ctx.quadraticCurveTo(cx + 5, cy - fh * 0.6, cx + 6 * inten, cy + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(253, 224, 71, 0.95)";
      ctx.beginPath();
      ctx.moveTo(cx - 3 * inten, cy + 1);
      ctx.quadraticCurveTo(cx, cy - fh * 0.55, cx + 3 * inten, cy + 1);
      ctx.closePath();
      ctx.fill();

      // Rising ember sparks
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (var j = 0; j < embers.length; j++) {
        var em = embers[j];
        var ep = (em.p + t * em.spd) % 1;
        var ex = cx + em.dx * ep + Math.sin(t * 0.08 + em.ph) * 3;
        var ey = cy - ep * 46 * inten;
        ctx.fillStyle = "rgba(255, " + Math.round(170 - ep * 80) + ", 60, " + ((1 - ep) * 0.9).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(ex, ey, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawShelterMark(cx, cy) {
      // small warm lantern dot by the shelter side of camp
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
      ctx.beginPath();
      ctx.arc(cx - 22, cy + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function hazardIcon(hz) {
      if (hz === "widowmaker") return "⚠";
      if (hz === "cold-sink") return "❄";
      if (hz === "wind-chill") return "⚑";
      return "";
    }

    function drawPins(st) {
      var spots = st.env.terrainSpots;
      var small = W < 520;
      var fontPx = small ? 10 : 12;
      for (var i = 0; i < spots.length; i++) {
        var sp = spots[i];
        var sx = sp.x * W, sy = sp.y * H;
        var sel = st.siteId === sp.id;
        var hov = hoveredSpotId === sp.id;
        var pulse = !st.siteId ? 1 + Math.sin(t * 0.08 + i) * 0.12 : 1;

        // pin marker: thin ring + dot (topographic style)
        var pr = (sel ? 7 : 5.5) * pulse;
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.55)";
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(sx, sy, pr + 3, 0, Math.PI * 2);
        ctx.strokeStyle = sel ? "rgba(134, 239, 172, 0.95)" : hov ? "rgba(253, 224, 71, 0.95)" : "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, pr * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = sel ? "#22c55e" : hov ? "#fbbf24" : "rgba(255, 255, 255, 0.92)";
        ctx.fill();
        ctx.restore();

        if (sel) {
          var ring = pr + 7 + (Math.sin(t * 0.07) + 1) * 2;
          ctx.beginPath();
          ctx.arc(sx, sy, ring, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(134, 239, 172, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // label pill
        var inspected = sel || hov || (st.inspectedSites && st.inspectedSites.indexOf(sp.id) !== -1);
        var warn = sp.hazard && inspected ? hazardIcon(sp.hazard) + " " : "";
        var label = (sel ? "▲ ACTIVE CAMP · " : "") + warn + sp.shortName;
        ctx.font = "600 " + fontPx + "px system-ui, -apple-system, 'Segoe UI', sans-serif";
        var tw = ctx.measureText(label).width;
        var pw = tw + (small ? 12 : 16), ph = small ? 19 : 22;
        var below = sp.y < 0.24 || (small && sp.id === "dead-timber"); // ridge pin near top: put label below
        var px = clamp(sx - pw / 2 + (small && sp.id === "rocky-ridge" ? -pw * 0.28 : 0), 6, W - pw - 6);
        var py = below ? sy + 14 : sy - ph - 14;

        // connector tick
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, below ? sy + pr + 3 : sy - pr - 3);
        ctx.lineTo(sx, below ? py : py + ph);
        ctx.stroke();

        roundRect(ctx, px, py, pw, ph, ph / 2);
        ctx.fillStyle = sel ? "rgba(20, 60, 40, 0.74)" : hov ? "rgba(60, 42, 14, 0.74)" : "rgba(10, 16, 22, 0.58)";
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = sel ? "rgba(134, 239, 172, 0.9)" : hov ? "rgba(253, 224, 71, 0.85)" : "rgba(255, 255, 255, 0.42)";
        ctx.stroke();

        ctx.fillStyle = sel ? "#dcfce7" : "#f8fafc";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, px + pw / 2, py + ph / 2 + 0.5);
      }
    }

    function drawAircraft(st) {
      if (!st || !(st.sarSweepTimer > 0)) return;
      var px = ((t * 2.2) % (W + 120)) - 60;
      var py = H * 0.10 + Math.sin(t * 0.05) * 4;
      ctx.save();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(px + 16, py);
      ctx.lineTo(px - 9, py - 4);
      ctx.lineTo(px - 12, py + 3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 2, py - 8);
      ctx.lineTo(px + 2, py + 8);
      ctx.stroke();
      ctx.fillStyle = "rgba(254, 240, 138, 0.95)";
      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("SAR AIRCRAFT", px - 30, py - 14);
      ctx.restore();
    }

    function drawFrame(ms) {
      var dt = lastMs ? Math.min(3, (ms - lastMs) / 16.67) : 1;
      lastMs = ms;
      syncSize();
      var st = stateGetter ? stateGetter() : null;
      if (st && st.env && st.env.photos && st.env.photos.terrain && photo.getAttribute("data-src") !== st.env.photos.terrain.src) {
        photo.setAttribute("data-src", st.env.photos.terrain.src);
        photoReady = false;
        photo.src = terrainSrc(st);
      }
      var hour = st ? st.hour : 14.5;
      var weather = st ? st.weather : "clear";
      var paused = st ? !!st.paused : false;
      var modalOpen = false;
      var mb = document.getElementById("modal-backdrop");
      if (mb && !mb.classList.contains("hidden")) modalOpen = true;
      if (!paused && !modalOpen) t += dt;

      drawPhoto();
      var g = drawGrading(st, hour, weather);
      drawMist(weather, g.dark);
      drawAircraft(st);

      if (st && st.siteId && st.env) {
        var spot = null;
        for (var i = 0; i < st.env.terrainSpots.length; i++) if (st.env.terrainSpots[i].id === st.siteId) spot = st.env.terrainSpots[i];
        if (spot) {
          var cx = spot.x * W, cy = spot.y * H;
          if (st.shelter) drawShelterMark(cx, cy);
          if (st.fireFuel > 0) drawFire(cx + 4, cy + 6, st.fireFuel, st.smokeSignalTimer > 0);
          if (st.tarpSignalActive) {
            ctx.save();
            ctx.fillStyle = "rgba(249, 115, 22, 0.9)";
            ctx.strokeStyle = "rgba(254, 240, 138, 0.9)";
            ctx.lineWidth = 1.2;
            ctx.fillRect(cx - 34, cy + 16, 24, 12);
            ctx.strokeRect(cx - 34, cy + 16, 24, 12);
            ctx.restore();
          }
        }
      }

      drawLeaves(weather);
      var temp = 40;
      if (st && typeof st.baseTemp === "number") temp = st.weather === "squall" ? st.baseTemp - 6 : st.baseTemp;
      drawWeather(st, weather, hour < 8 || hour > 19 ? temp - 8 : temp);
      drawFrost(st);

      if (st && st.env) drawPins(st);

      // subtle cinematic vignette for cohesion
      var vin = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.55, W / 2, H / 2, Math.max(W, H) * 0.8);
      vin.addColorStop(0, "rgba(0,0,0,0)");
      vin.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = vin;
      ctx.fillRect(0, 0, W, H);

      if (paused) {
        ctx.fillStyle = "rgba(8, 14, 24, 0.22)";
        ctx.fillRect(0, 0, W, H);
        var bw = 164, bh = 30;
        roundRect(ctx, W - bw - 12, 12, bw, bh, 15);
        ctx.fillStyle = "rgba(10, 16, 22, 0.72)";
        ctx.fill();
        ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = "#fef3c7";
        ctx.font = "700 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("⏸ CLOCK PAUSED", W - bw / 2 - 12, 27);
      }

      animId = window.requestAnimationFrame(drawFrame);
    }

    return {
      start: function (getter) {
        stateGetter = getter;
        if (!animId) animId = window.requestAnimationFrame(drawFrame);
      },
      stop: function () {
        if (animId) { window.cancelAnimationFrame(animId); animId = null; }
      }
    };
  }

  window.BCR_RENDERER = { create: createRenderer };
})();

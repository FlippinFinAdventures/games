/* Track & Sign — Interactive Colorado Rockies trail canvas
 * Stylized placeholder trail viewport with clickable trail-sign hotspots.
 * If region.photos.scenery.trail is set, that realistic scenery image is drawn as the backdrop.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  var W = 1200, H = 720;

  function Trail(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.region = opts.region;
    this.onHotspot = opts.onHotspot || function () {};
    this.hotspots = [];
    this.hover = null;
    this.t = 0;
    this.running = false;
    this.bgImage = null;
    this.leaves = [];
    for (var i = 0; i < 18; i++) {
      this.leaves.push({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 0.8, v: 0.3 + Math.random() * 0.5, p: Math.random() * 6.28 });
    }
    var self = this;
    this._click = function (e) { self.handlePointer(e, true); };
    this._move = function (e) { self.handlePointer(e, false); };
    this._leave = function () { self.hover = null; canvas.style.cursor = "default"; };
    canvas.addEventListener("click", this._click);
    canvas.addEventListener("mousemove", this._move);
    canvas.addEventListener("mouseleave", this._leave);

    var url = this.region && this.region.photos && this.region.photos.scenery && this.region.photos.scenery.trail;
    if (url) {
      var img = new Image();
      img.onload = function () { self.bgImage = img; };
      img.src = url;
    }
    this.resize();
  }

  Trail.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = Math.max(280, rect.width || 800);
    var cssH = cssW * (H / W);
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.scale = (cssW * dpr) / W;
  };

  Trail.prototype.setHotspots = function (list) {
    this.hotspots = list || [];
  };

  Trail.prototype.toCanvas = function (e) {
    var rect = this.canvas.getBoundingClientRect();
    var cx = (e.clientX - rect.left) / rect.width * W;
    var cy = (e.clientY - rect.top) / rect.height * H;
    return { x: cx, y: cy };
  };

  Trail.prototype.hit = function (p) {
    var r = W / (this.canvas.getBoundingClientRect().width || W) > 2 ? 46 : 36;
    for (var i = this.hotspots.length - 1; i >= 0; i--) {
      var h = this.hotspots[i];
      var dx = p.x - h.x * W, dy = p.y - h.y * H;
      if (Math.sqrt(dx * dx + dy * dy) <= r + 8) return h;
      // label hit
      if (Math.abs(dx) < 90 && dy > 20 && dy < 64) return h;
    }
    return null;
  };

  Trail.prototype.handlePointer = function (e, isClick) {
    var p = this.toCanvas(e);
    var h = this.hit(p);
    if (isClick) {
      if (h) this.onHotspot(h.id);
    } else {
      this.hover = h ? h.id : null;
      this.canvas.style.cursor = h ? "pointer" : "default";
    }
  };

  Trail.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    var self = this;
    var last = performance.now();
    function loop(now) {
      if (!self.running) return;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      self.t += dt;
      self.draw();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };

  Trail.prototype.stop = function () { this.running = false; };

  function pine(ctx, x, y, s, color) {
    ctx.fillStyle = "#4a3522";
    ctx.fillRect(x - 3 * s, y, 6 * s, 14 * s);
    ctx.fillStyle = color;
    for (var i = 0; i < 3; i++) {
      var yy = y - i * 20 * s;
      var w = (34 - i * 7) * s;
      ctx.beginPath();
      ctx.moveTo(x, yy - 34 * s);
      ctx.lineTo(x + w, yy + 4 * s);
      ctx.lineTo(x - w, yy + 4 * s);
      ctx.closePath();
      ctx.fill();
    }
  }

  function aspen(ctx, x, y, s, leaf) {
    ctx.strokeStyle = "#e8e4d6";
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 90 * s); ctx.stroke();
    ctx.strokeStyle = "#3a3a33"; ctx.lineWidth = 1.5 * s;
    for (var k = 0; k < 4; k++) {
      var yy = y - 15 * s - k * 16 * s;
      ctx.beginPath(); ctx.moveTo(x - 3 * s, yy); ctx.lineTo(x + 3 * s, yy - 1 * s); ctx.stroke();
    }
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.ellipse(x, y - 108 * s, 34 * s, 30 * s, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath(); ctx.ellipse(x - 8 * s, y - 116 * s, 16 * s, 12 * s, 0, 0, 6.283); ctx.fill();
  }

  Trail.prototype.drawBackdrop = function (ctx) {
    if (this.bgImage) {
      ctx.drawImage(this.bgImage, 0, 0, W, H);
      return;
    }
    // sky
    var sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, "#8fb8d6");
    sky.addColorStop(1, "#d9e6ea");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 270);

    // sun
    var sun = ctx.createRadialGradient(980, 70, 10, 980, 70, 90);
    sun.addColorStop(0, "rgba(255,236,180,0.95)");
    sun.addColorStop(1, "rgba(255,236,180,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(880, 0, 220, 180);

    // far peaks
    ctx.fillStyle = "#7d8fa3";
    ctx.beginPath();
    ctx.moveTo(0, 230); ctx.lineTo(120, 110); ctx.lineTo(210, 180); ctx.lineTo(330, 70); ctx.lineTo(470, 200);
    ctx.lineTo(600, 100); ctx.lineTo(720, 190); ctx.lineTo(860, 90); ctx.lineTo(1000, 200); ctx.lineTo(1110, 120); ctx.lineTo(1200, 210);
    ctx.lineTo(1200, 270); ctx.lineTo(0, 270); ctx.closePath(); ctx.fill();
    // snow caps
    ctx.fillStyle = "#f2f6f8";
    [[120, 110], [330, 70], [600, 100], [860, 90], [1110, 120]].forEach(function (p) {
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 34, p[1] + 40); ctx.lineTo(p[0] + 16, p[1] + 32); ctx.lineTo(p[0], p[1] + 44); ctx.lineTo(p[0] - 14, p[1] + 30); ctx.lineTo(p[0] - 32, p[1] + 38);
      ctx.closePath(); ctx.fill();
    });

    // mid ridge forest
    ctx.fillStyle = "#3f5f49";
    ctx.beginPath();
    ctx.moveTo(0, 250);
    for (var x = 0; x <= 1200; x += 40) ctx.lineTo(x, 240 + Math.sin(x * 0.013) * 14);
    ctx.lineTo(1200, 330); ctx.lineTo(0, 330); ctx.closePath(); ctx.fill();

    // meadow ground
    var g = ctx.createLinearGradient(0, 280, 0, 720);
    g.addColorStop(0, "#8a9a5b");
    g.addColorStop(0.5, "#9b8f55");
    g.addColorStop(1, "#7d7444");
    ctx.fillStyle = g;
    ctx.fillRect(0, 290, W, 430);

    // snowy clearing (upper-left)
    ctx.fillStyle = "#e9f0f4";
    ctx.beginPath(); ctx.ellipse(350, 225, 230, 70, -0.05, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#d5e2ea";
    ctx.beginPath(); ctx.ellipse(380, 240, 150, 36, -0.05, 0, 6.283); ctx.fill();

    // distant trees on ridge
    for (var i = 0; i < 26; i++) {
      var tx = 20 + i * 47;
      pine(ctx, tx, 262 + Math.sin(i) * 6, 0.45, i % 2 ? "#2c4a38" : "#33543f");
    }
  };

  Trail.prototype.drawScene = function (ctx) {
    if (this.bgImage) return;
    // creek from right-middle to bottom
    ctx.fillStyle = "#5d8fa8";
    ctx.beginPath();
    ctx.moveTo(1200, 470);
    ctx.bezierCurveTo(1080, 500, 1010, 560, 960, 720);
    ctx.lineTo(820, 720);
    ctx.bezierCurveTo(880, 600, 980, 520, 1200, 420);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 3;
    for (var r = 0; r < 4; r++) {
      ctx.beginPath();
      ctx.moveTo(1160 - r * 20, 480 + r * 40);
      ctx.quadraticCurveTo(1060 - r * 20, 540 + r * 30, 990 - r * 30, 640 + r * 20);
      ctx.stroke();
    }
    // creek gravel edge
    ctx.fillStyle = "#b9a57c";
    ctx.beginPath();
    ctx.moveTo(1200, 420); ctx.bezierCurveTo(980, 520, 880, 600, 820, 720); ctx.lineTo(770, 720);
    ctx.bezierCurveTo(840, 590, 960, 500, 1200, 380); ctx.closePath(); ctx.fill();

    // main trail
    ctx.lineCap = "round";
    ctx.strokeStyle = "#c2a575";
    ctx.lineWidth = 64;
    ctx.beginPath();
    ctx.moveTo(40, 720);
    ctx.bezierCurveTo(180, 600, 260, 560, 330, 500);
    ctx.bezierCurveTo(420, 430, 520, 470, 580, 400);
    ctx.bezierCurveTo(640, 330, 560, 300, 640, 250);
    ctx.stroke();
    ctx.strokeStyle = "#d2b98a";
    ctx.lineWidth = 44;
    ctx.stroke();

    // switchback branch
    ctx.strokeStyle = "#c2a575";
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.moveTo(580, 400);
    ctx.quadraticCurveTo(700, 420, 820, 330);
    ctx.stroke();

    // mud bank (left lower near creeklet)
    ctx.fillStyle = "#6b5138";
    ctx.beginPath(); ctx.ellipse(240, 480, 120, 52, -0.25, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#5a422c";
    ctx.beginPath(); ctx.ellipse(250, 486, 80, 30, -0.25, 0, 6.283); ctx.fill();
    // small feeder stream
    ctx.strokeStyle = "#6a9ab0"; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(0, 520); ctx.quadraticCurveTo(120, 520, 230, 470); ctx.stroke();

    // willow thicket (bottom middle)
    for (var w = 0; w < 14; w++) {
      var wx = 560 + w * 22;
      ctx.strokeStyle = w % 2 ? "#8a6a3c" : "#7a5c34";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx, 690);
      ctx.quadraticCurveTo(wx + 8, 630, wx + (w % 3 - 1) * 14, 560 + (w % 4) * 8);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(120, 140, 70, 0.75)";
    for (var l = 0; l < 30; l++) {
      var lx = 560 + (l * 37) % 300, ly = 570 + (l * 23) % 90;
      ctx.beginPath(); ctx.ellipse(lx, ly, 12, 4, (l % 5) * 0.4 - 0.8, 0, 6.283); ctx.fill();
    }

    // aspen grove (right upper)
    aspen(ctx, 800, 330, 1.1, "#d9a52a");
    aspen(ctx, 860, 350, 1.3, "#e0b23a");
    aspen(ctx, 930, 330, 1.0, "#cfa02a");
    aspen(ctx, 760, 360, 0.9, "#e3b94a");

    // pines framing
    pine(ctx, 70, 330, 1.3, "#24402f");
    pine(ctx, 140, 300, 1.0, "#2b4a36");
    pine(ctx, 1130, 330, 1.4, "#24402f");
    pine(ctx, 1060, 300, 1.0, "#2d4d38");
    pine(ctx, 470, 290, 0.8, "#2b4a36");
    pine(ctx, 640, 200, 0.7, "#2b4a36");

    // rocks
    ctx.fillStyle = "#8d8a82";
    [[420, 640, 26], [470, 660, 16], [1000, 640, 22], [1040, 300, 18]].forEach(function (rk) {
      ctx.beginPath(); ctx.ellipse(rk[0], rk[1], rk[2], rk[2] * 0.65, 0, 0, 6.283); ctx.fill();
    });
  };

  Trail.prototype.drawLeaves = function (ctx) {
    var self = this;
    this.leaves.forEach(function (lf) {
      lf.x += lf.v * 0.9; lf.y += lf.v * 0.35;
      if (lf.x > W + 10) lf.x = -10;
      if (lf.y > H + 10) lf.y = -10;
      ctx.save();
      ctx.translate(lf.x, lf.y + Math.sin(self.t * 1.5 + lf.p) * 6);
      ctx.rotate(self.t * 0.8 + lf.p);
      ctx.fillStyle = "rgba(222, 170, 50, 0.8)";
      ctx.beginPath(); ctx.ellipse(0, 0, 7 * lf.s, 3.5 * lf.s, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    });
  };

  Trail.prototype.drawHotspot = function (ctx, h) {
    var x = h.x * W, y = h.y * H;
    var pulse = 0.5 + 0.5 * Math.sin(this.t * 3 + x * 0.01);
    var done = h.state === "done";
    var hover = this.hover === h.id;
    var base = done ? (h.correct ? "#3f9a5a" : "#c95224") : "#f2b33d";

    if (!done) {
      ctx.beginPath();
      ctx.arc(x, y, 30 + pulse * 12, 0, 6.283);
      ctx.fillStyle = "rgba(242, 179, 61, " + (0.18 + pulse * 0.18) + ")";
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, hover ? 27 : 23, 0, 6.283);
    ctx.fillStyle = base;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#fff8e6";
    ctx.stroke();

    // icon: magnifier or check/cross
    ctx.strokeStyle = "#1b2a20";
    ctx.fillStyle = "#1b2a20";
    ctx.lineWidth = 3.5;
    if (done) {
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      if (h.correct) { ctx.moveTo(x - 9, y + 1); ctx.lineTo(x - 2, y + 8); ctx.lineTo(x + 10, y - 7); }
      else { ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); }
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x - 3, y - 3, 8, 0, 6.283); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + 10, y + 10); ctx.stroke();
    }

    // label
    var label = h.label;
    ctx.font = "600 " + (small ? 30 : 20) + "px 'Segoe UI', system-ui, sans-serif";
    var tw = ctx.measureText(label).width;
    var ly = y + (small ? 62 : 50);
    var lh = small ? 40 : 28;
    ctx.fillStyle = done ? "rgba(18,35,28,0.72)" : "rgba(18,35,28,0.86)";
    roundRect(ctx, x - tw / 2 - 14, ly - lh / 2 - 3, tw + 28, lh, lh / 2);
    ctx.fill();
    ctx.fillStyle = "#fbf6e8";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, ly);

    var small = this.canvas.getBoundingClientRect().width < 620;
    if (!done && h.kindLabel && !small) {
      ctx.font = "600 15px 'Segoe UI', system-ui, sans-serif";
      var kw = ctx.measureText(h.kindLabel).width;
      ctx.fillStyle = "rgba(251, 246, 232, 0.92)";
      roundRect(ctx, x - kw / 2 - 8, y - 58, kw + 16, 22, 11);
      ctx.fill();
      ctx.fillStyle = "#1b362b";
      ctx.fillText(h.kindLabel, x, y - 46);
    }
  };

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  Trail.prototype.draw = function () {
    var ctx = this.ctx;
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    this.drawBackdrop(ctx);
    this.drawScene(ctx);
    if (!this.bgImage) this.drawLeaves(ctx);
    var self = this;
    this.hotspots.forEach(function (h) { self.drawHotspot(ctx, h); });
  };

  window.TS_TRAIL = {
    create: function (canvas, opts) { return new Trail(canvas, opts); },
    W: W, H: H
  };
})();

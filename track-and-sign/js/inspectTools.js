/* Track & Sign — Hands-on inspection tools
 *  - Brush Away Cover: pointer/touch-draggable canvas overlay of snow, trail dust, or pine needles
 *  - Draggable Field Ruler: slide-to-measure ruler laid over the print, inches/cm toggle, rotate
 * Placeholder visuals; realistic photo backgrounds drop in through the photos catalog.
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  var COVER = {
    snow:    { base: "#ecf3f8", alt: "#ffffff", shade: "#c9d8e4", label: "snow" },
    dust:    { base: "#c4a87c", alt: "#d8bf95", shade: "#a98c63", label: "trail dust" },
    needles: { base: "#967c50", alt: "#b08c52", shade: "#6e5432", label: "pine needles & leaves" },
    mud:     { base: "#786042", alt: "#8c6e4a", shade: "#5a422c", label: "loose mud & leaves" }
  };

  function Brush(stage, opts) {
    this.stage = stage;
    this.kind = COVER[opts.cover] ? opts.cover : "dust";
    this.onProgress = opts.onProgress || function () {};
    this.canvas = document.createElement("canvas");
    this.canvas.className = "brush-layer";
    this.canvas.setAttribute("aria-label", "Covering " + COVER[this.kind].label + " — drag to brush it away");
    stage.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    this.cleared = false;
    this.last = null;
    this.lastSound = 0;
    this.moves = 0;
    if (window.ResizeObserver) {
      this.ro = new ResizeObserver(function () {
        var r = self.stage.getBoundingClientRect();
        if (!self.cleared && r.width > 10 && (Math.abs(r.width - self.w) > 1 || Math.abs(r.height - self.h) > 1)) self.resize();
      });
      this.ro.observe(stage);
    }
    requestAnimationFrame(function () {
      var r = self.stage.getBoundingClientRect();
      if (!self.cleared && r.width > 10 && (Math.abs(r.width - self.w) > 1 || Math.abs(r.height - self.h) > 1)) self.resize();
    });
    var self = this;
    this.canvas.addEventListener("pointerdown", function (e) { self.down(e); });
    this.canvas.addEventListener("pointermove", function (e) { self.move(e); });
    this.canvas.addEventListener("pointerup", function (e) { self.up(e); });
    this.canvas.addEventListener("pointercancel", function (e) { self.up(e); });
    this.resize();
  }

  Brush.prototype.resize = function () {
    var r = this.stage.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(10, r.width); this.h = Math.max(10, r.height);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.paint();
  };

  Brush.prototype.paint = function () {
    var ctx = this.ctx, w = this.w, h = this.h, c = COVER[this.kind];
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = c.base;
    ctx.fillRect(0, 0, w, h);
    var seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    if (this.kind === "needles") {
      for (var i = 0; i < 160; i++) {
        var x = rnd() * w, y = rnd() * h, a = rnd() * Math.PI, len = 10 + rnd() * 18;
        ctx.strokeStyle = i % 3 === 0 ? "#4f6a34" : (i % 3 === 1 ? c.alt : c.shade);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); ctx.stroke();
      }
    } else {
      for (var j = 0; j < 220; j++) {
        ctx.fillStyle = j % 2 ? c.alt : c.shade;
        ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.arc(rnd() * w, rnd() * h, 1 + rnd() * 3, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.kind === "mud") {
        for (var k = 0; k < 18; k++) {
          ctx.fillStyle = "#8a6a32";
          ctx.beginPath(); ctx.ellipse(rnd() * w, rnd() * h, 7, 3, rnd() * 3, 0, 6.283); ctx.fill();
        }
      }
    }
    // faint hint text
    ctx.fillStyle = this.kind === "snow" ? "rgba(60,80,95,0.55)" : "rgba(255,250,235,0.75)";
    ctx.font = "600 13px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Drag to brush away the " + c.label, w / 2, h - 12);
    this.initialAlpha = this.coverageCount();
  };

  Brush.prototype.coverageCount = function () {
    var dpr = this.canvas.width / this.w;
    var img = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height).data;
    var n = 0, total = 0;
    for (var i = 3; i < img.length; i += 4 * 16) { total++; if (img[i] > 40) n++; }
    void dpr;
    return { covered: n, total: total };
  };

  Brush.prototype.pos = function (e) {
    var r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (this.w / r.width), y: (e.clientY - r.top) * (this.h / r.height) };
  };

  Brush.prototype.erase = function (a, b) {
    var ctx = this.ctx;
    var rad = Math.max(12, this.w * 0.045);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineWidth = rad * 2;
    ctx.strokeStyle = "rgba(0,0,0,1)";
    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.stroke();
    // soft edge
    ctx.lineWidth = rad * 2.6;
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  };

  Brush.prototype.down = function (e) {
    if (this.cleared) return;
    e.preventDefault();
    try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
    var p = this.pos(e);
    this.last = p;
    this.erase(p, { x: p.x + 0.1, y: p.y + 0.1 });
    this.report();
  };

  Brush.prototype.move = function (e) {
    if (!this.last || this.cleared) return;
    e.preventDefault();
    var p = this.pos(e);
    this.erase(this.last, p);
    this.last = p;
    this.moves++;
    var now = Date.now();
    if (now - this.lastSound > 180 && window.TS_AUDIO) { window.TS_AUDIO.brush(); this.lastSound = now; }
    if (this.moves % 3 === 0) this.report();
  };

  Brush.prototype.up = function () {
    if (!this.last) return;
    this.last = null;
    this.report();
  };

  Brush.prototype.progress = function () {
    var c = this.coverageCount();
    if (!this.initialAlpha || !this.initialAlpha.covered) return 1;
    return Math.max(0, Math.min(1, 1 - c.covered / this.initialAlpha.covered));
  };

  Brush.prototype.report = function () {
    var p = this.progress();
    if (p >= 0.62 && !this.cleared) { this.clear(true); return; }
    this.onProgress(p, false);
  };

  Brush.prototype.clear = function (auto) {
    if (this.cleared) return;
    this.cleared = true;
    if (this.ro) this.ro.disconnect();
    var self = this;
    this.canvas.classList.add("cleared");
    setTimeout(function () { if (self.canvas.parentNode) self.canvas.style.display = "none"; }, 450);
    this.onProgress(1, true, !!auto);
  };

  /* ---------------- Draggable ruler ---------------- */
  function Ruler(stage, opts) {
    this.stage = stage;
    this.unit = opts.unit === "cm" ? "cm" : "in";
    this.vertical = false;
    this.spanIn = opts.spanIn || 12; // inches represented across the stage width
    this.el = document.createElement("div");
    this.el.className = "drag-ruler";
    this.el.setAttribute("role", "slider");
    this.el.setAttribute("aria-label", "Draggable field ruler — drag to move it over the track");
    this.el.tabIndex = 0;
    stage.appendChild(this.el);
    this.x = 0; this.y = 0;
    var self = this;
    this.drag = null;
    this.el.addEventListener("pointerdown", function (e) {
      e.preventDefault(); e.stopPropagation();
      try { self.el.setPointerCapture(e.pointerId); } catch (_) {}
      var r = self.el.getBoundingClientRect();
      self.drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      self.el.classList.add("dragging");
    });
    this.el.addEventListener("pointermove", function (e) {
      if (!self.drag) return;
      e.preventDefault();
      var sr = self.stage.getBoundingClientRect();
      self.place(e.clientX - sr.left - self.drag.dx, e.clientY - sr.top - self.drag.dy);
    });
    var end = function () { self.drag = null; self.el.classList.remove("dragging"); };
    this.el.addEventListener("pointerup", end);
    this.el.addEventListener("pointercancel", end);
    this.el.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 20 : 6;
      if (e.key === "ArrowLeft") self.place(self.x - step, self.y);
      else if (e.key === "ArrowRight") self.place(self.x + step, self.y);
      else if (e.key === "ArrowUp") self.place(self.x, self.y - step);
      else if (e.key === "ArrowDown") self.place(self.x, self.y + step);
      else return;
      e.preventDefault();
    });
    this.layout(true);
  }

  Ruler.prototype.layout = function (initial) {
    var sr = this.stage.getBoundingClientRect();
    var W = sr.width, H = sr.height;
    var pxPerIn = W / this.spanIn;
    var len = Math.min(this.vertical ? H * 0.92 : W * 0.92, pxPerIn * 8);
    var thick = Math.max(34, Math.min(46, W * 0.11));
    this.pxPerIn = pxPerIn;
    this.el.style.width = (this.vertical ? thick : len) + "px";
    this.el.style.height = (this.vertical ? len : thick) + "px";
    this.el.innerHTML = this.ticks(this.vertical ? len : len, thick);
    if (initial) {
      if (this.vertical) this.place(W * 0.62, H * 0.04);
      else this.place(W * 0.05, H * 0.70);
    } else {
      this.place(this.x, this.y);
    }
  };

  Ruler.prototype.ticks = function (len, thick) {
    var ppi = this.pxPerIn;
    var cm = this.unit === "cm";
    var s = '<svg width="100%" height="100%" viewBox="0 0 ' + (this.vertical ? thick : len) + ' ' + (this.vertical ? len : thick) + '" xmlns="http://www.w3.org/2000/svg">';
    s += '<rect width="100%" height="100%" rx="5" fill="rgba(253,240,200,0.9)" stroke="#8a7040" stroke-width="1.5"/>';
    var totalIn = len / ppi;
    if (!cm) {
      for (var i = 0; i <= Math.floor(totalIn * 4) ; i++) {
        var d = (i / 4) * ppi;
        var big = i % 4 === 0, mid = i % 2 === 0;
        var t = big ? thick * 0.42 : mid ? thick * 0.3 : thick * 0.2;
        s += this.tick(d, t, thick, big, big ? String(i / 4) : "");
      }
    } else {
      var ppc = ppi / 2.54;
      for (var c = 0; c <= Math.floor(len / ppc); c++) {
        var dc = c * ppc;
        var bigc = c % 1 === 0 && true;
        var tc = c % 5 === 0 ? thick * 0.42 : thick * 0.24;
        s += this.tick(dc, tc, thick, c % 5 === 0, c % 5 === 0 ? String(c) : "");
        void bigc;
      }
    }
    s += '<text x="' + (this.vertical ? thick / 2 : len - 6) + '" y="' + (this.vertical ? len - 6 : thick - 5) + '" font-size="10" text-anchor="' + (this.vertical ? "middle" : "end") + '" font-family="sans-serif" font-weight="bold" fill="#7a4a12">' + (cm ? "cm" : "in") + '</text>';
    return s + '</svg>';
  };

  Ruler.prototype.tick = function (d, t, thick, label, text) {
    var s = "";
    if (!this.vertical) {
      s += '<line x1="' + d.toFixed(1) + '" y1="0" x2="' + d.toFixed(1) + '" y2="' + t.toFixed(1) + '" stroke="#3a2c1e" stroke-width="' + (label ? 1.4 : 1) + '"/>';
      if (text) s += '<text x="' + (d + 2).toFixed(1) + '" y="' + (t + 10).toFixed(1) + '" font-size="10" font-family="sans-serif" fill="#3a2c1e">' + text + '</text>';
    } else {
      s += '<line x1="0" y1="' + d.toFixed(1) + '" x2="' + t.toFixed(1) + '" y2="' + d.toFixed(1) + '" stroke="#3a2c1e" stroke-width="' + (label ? 1.4 : 1) + '"/>';
      if (text) s += '<text x="' + (t + 3).toFixed(1) + '" y="' + (d + 9).toFixed(1) + '" font-size="10" font-family="sans-serif" fill="#3a2c1e">' + text + '</text>';
    }
    void thick;
    return s;
  };

  Ruler.prototype.place = function (x, y) {
    var sr = this.stage.getBoundingClientRect();
    var er = this.el.getBoundingClientRect();
    var maxX = Math.max(0, sr.width - er.width), maxY = Math.max(0, sr.height - er.height);
    this.x = Math.max(0, Math.min(maxX, x));
    this.y = Math.max(0, Math.min(maxY, y));
    this.el.style.transform = "translate(" + this.x.toFixed(1) + "px," + this.y.toFixed(1) + "px)";
  };

  Ruler.prototype.setUnit = function (u) { this.unit = u === "cm" ? "cm" : "in"; this.layout(false); };
  Ruler.prototype.rotate = function () { this.vertical = !this.vertical; this.layout(true); };
  Ruler.prototype.remove = function () { if (this.el.parentNode) this.el.parentNode.removeChild(this.el); };

  window.TS_INSPECT = {
    createBrush: function (stage, opts) { return new Brush(stage, opts || {}); },
    createRuler: function (stage, opts) { return new Ruler(stage, opts || {}); }
  };
})();

/* Fin's Fly Box — Lush Top-Down Animated HTML5 Canvas Stream Renderer
 * Static scenery (banks, gravel, trees, riverbed cobbles, logs) is pre-rendered once per
 * water / time-of-day / size onto an offscreen layer, so per-frame work stays light on phones.
 */
window.FFB_RENDERER = (function () {
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function hexToRgb(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(c1, c2, t) {
    const a = hexToRgb(c1), b = hexToRgb(c2);
    return "rgb(" + Math.round(a[0] + (b[0] - a[0]) * t) + "," + Math.round(a[1] + (b[1] - a[1]) * t) + "," + Math.round(a[2] + (b[2] - a[2]) * t) + ")";
  }
  function rgba(hex, a) {
    const c = hexToRgb(hex);
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")";
  }

  const PALETTES = {
    dawn: {
      water: ["#2c6d78", "#1d4f60", "#12384a"],
      grass: ["#3d5d3c", "#2f4c33", "#243d2b"],
      sun: "#ffd79a", caustic: "rgba(255,222,170,0.20)", warm: "rgba(232,162,74,0.10)"
    },
    midday: {
      water: ["#3b93a6", "#23708a", "#16506a"],
      grass: ["#5a8749", "#47733d", "#365c31"],
      sun: "#ffffff", caustic: "rgba(225,250,255,0.26)", warm: "rgba(255,255,255,0)"
    },
    dusk: {
      water: ["#3a6f86", "#274f66", "#17344a"],
      grass: ["#43593a", "#364b32", "#293b28"],
      sun: "#ffc98a", caustic: "rgba(255,205,150,0.20)", warm: "rgba(232,120,74,0.12)"
    }
  };

  class StreamRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.pack = null;
      this.scenario = null;
      this.hintsEnabled = true;

      this.reticle = { x: 0.5, y: 0.45, active: false };
      this.hoveredZone = null;

      this.time = 0;
      this.rafId = null;
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.bg = null;
      this.bgKey = "";

      this.currentLines = [];
      this.riseRings = [];
      this.splashes = [];
      this.bugs = [];
      this.caustics = [];
      this.riffleFoam = [];
      this.trout = [];

      this.castAnim = null;
      this.fishShadow = null;
      this.fightState = null;
      this.castApproach = "upstream";

      this._initParticles();
    }

    _initParticles() {
      this.currentLines = [];
      for (let i = 0; i < 30; i++) {
        this.currentLines.push({
          x: Math.random(),
          y: Math.random(),
          len: 0.04 + Math.random() * 0.07,
          speed: 0.1 + Math.random() * 0.14,
          alpha: 0.1 + Math.random() * 0.18
        });
      }
      this.caustics = [];
      for (let i = 0; i < 18; i++) {
        this.caustics.push({
          x: Math.random(), y: Math.random(),
          rx: 26 + Math.random() * 46, ry: 12 + Math.random() * 22,
          ph: Math.random() * Math.PI * 2, sp: 0.3 + Math.random() * 0.5,
          rot: Math.random() * 3.14,
          drift: 0.008 + Math.random() * 0.015
        });
      }
    }

    setContext(pack, scenario, hintsEnabled) {
      this.pack = pack;
      this.scenario = scenario;
      this.hintsEnabled = hintsEnabled;
      this.riseRings = [];
      this.splashes = [];
      this.castAnim = null;
      this.fishShadow = null;
      this.fightState = null;
      this.bgKey = "";
      this.resize();
      this._seedScene();
    }

    setHints(val) {
      this.hintsEnabled = Boolean(val);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.width = rect.width;
      this.height = rect.height;
      this.dpr = dpr;
      this.bgKey = "";
    }

    start() {
      if (this.rafId) return;
      let last = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        this.update(dt);
        this.draw();
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    setReticle(nx, ny, active) {
      this.reticle.x = Math.max(0.04, Math.min(0.96, nx));
      this.reticle.y = Math.max(0.06, Math.min(0.92, ny));
      this.reticle.active = active !== false;
      if (this.pack && this.scenario) {
        const water = this.pack.waters[this.scenario.water];
        this.hoveredZone = window.FFB_SCORING.findZoneAt(water, this.reticle.x, this.reticle.y);
      }
    }

    addSplash(nx, ny, maxR, color) {
      this.splashes.push({ x: nx, y: ny, r: 4, maxR: maxR || 28, alpha: 0.9, color: color || "rgba(255,255,255,0.85)" });
    }

    startCast(nx, ny, approach, flyCategory, outcome) {
      this.castApproach = approach;
      const originY = approach === "upstream" ? 0.98 : 0.02;
      this.castAnim = {
        phase: "flying", t: 0,
        originX: 0.5, originY,
        targetX: nx, targetY: ny,
        flyX: 0.5, flyY: originY,
        approach, flyCategory, outcome
      };
      this.fishShadow = null;
      this.fightState = null;
    }

    triggerFishVisual(outcome, nx, ny) {
      const startAngle = Math.random() * Math.PI * 2;
      this.fishShadow = {
        outcome, t: 0,
        x: nx + Math.cos(startAngle) * 0.11,
        y: ny + Math.sin(startAngle) * 0.08,
        targetX: nx, targetY: ny
      };
    }

    startFightVisual(nx, ny) {
      this.fightState = { x: nx, y: ny, baseX: nx, baseY: ny, surging: false, progress: 0, splashTimer: 0 };
    }

    updateFightVisual(progress, surging) {
      if (!this.fightState) return;
      this.fightState.progress = progress;
      this.fightState.surging = surging;
    }

    clearActiveVisuals() {
      this.castAnim = null;
      this.fishShadow = null;
      this.fightState = null;
    }

    /* ---------------- scene setup ---------------- */
    _water() { return this.pack.waters[this.scenario.water]; }

    _bankAt(side, ny, water) {
      const base = side === "L" ? water.bankLeft : water.bankRight;
      const ph = side === "L" ? 0 : 2.1;
      const narrow = water.id === "small_creek" ? 1.25 : 1;
      const wob = Math.sin(ny * 7.5 + ph + this.seedPhase) * 0.022 * narrow +
        Math.sin(ny * 17.3 + ph * 1.7 + this.seedPhase * 2) * 0.011 * narrow +
        Math.sin(ny * 31.0 + ph) * 0.005;
      return side === "L" ? base + wob : base - wob;
    }

    _seedScene() {
      if (!this.pack || !this.scenario) return;
      const water = this._water();
      const rnd = mulberry32(hashStr(water.id + this.scenario.timeOfDay));
      this.seedPhase = rnd() * 6.28;
      this.rndSeed = hashStr(water.id);

      // drifting bugs when a hatch is active
      this.bugs = [];
      const hatch = this.pack.hatches[this.scenario.hatch];
      if (hatch.surfaceRings) {
        for (let i = 0; i < 14; i++) {
          this.bugs.push({
            x: water.bankLeft + 0.05 + rnd() * (water.bankRight - water.bankLeft - 0.1),
            y: rnd(),
            sp: 0.05 + rnd() * 0.05,
            ph: rnd() * 6.28,
            kind: this.scenario.hatch
          });
        }
      }
      // riffle foam flecks
      this.riffleFoam = [];
      const riffle = water.zones.find((z) => z.id === "riffle");
      if (riffle) {
        for (let i = 0; i < 60; i++) {
          this.riffleFoam.push({
            x: riffle.x + rnd() * riffle.w,
            y: riffle.y + rnd() * riffle.h,
            len: 4 + rnd() * 10,
            sp: 0.5 + rnd() * 0.8,
            a: 0.25 + rnd() * 0.5,
            zone: riffle
          });
        }
      }
      // faint holding trout in several zones (decorative, deliberately ambiguous)
      this.trout = [];
      const zoneIds = water.zones.map((z) => z);
      for (let i = 0; i < Math.min(3, zoneIds.length); i++) {
        const z = zoneIds[(i * 2 + 1) % zoneIds.length];
        this.trout.push({
          x: z.x + z.w * (0.35 + rnd() * 0.3),
          y: z.y + z.h * (0.35 + rnd() * 0.3),
          ph: rnd() * 6.28,
          len: 0.055 + rnd() * 0.02,
          tint: this.scenario.species
        });
      }
    }

    /* ---------------- offscreen background ---------------- */
    _ensureBackground() {
      const key = [this.scenario.water, this.scenario.timeOfDay, this.width, this.height, this.dpr].join("|");
      if (this.bg && this.bgKey === key) return;
      const water = this._water();
      const pal = PALETTES[this.scenario.timeOfDay] || PALETTES.midday;
      const w = this.width, h = this.height;
      const bg = document.createElement("canvas");
      bg.width = Math.max(1, Math.round(w * this.dpr));
      bg.height = Math.max(1, Math.round(h * this.dpr));
      const c = bg.getContext("2d");
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const rnd = mulberry32(this.rndSeed || 7);

      // 1. water base gradient (across + slight depth down)
      const wg = c.createLinearGradient(0, 0, w, 0);
      wg.addColorStop(0, pal.water[2]);
      wg.addColorStop(0.28, pal.water[1]);
      wg.addColorStop(0.55, pal.water[0]);
      wg.addColorStop(0.8, pal.water[1]);
      wg.addColorStop(1, pal.water[2]);
      c.fillStyle = wg;
      c.fillRect(0, 0, w, h);
      const vg = c.createLinearGradient(0, 0, 0, h);
      vg.addColorStop(0, "rgba(255,255,255,0.06)");
      vg.addColorStop(1, "rgba(0,20,30,0.18)");
      c.fillStyle = vg;
      c.fillRect(0, 0, w, h);

      // 2. submerged riverbed cobbles (clearer water = more visible)
      const clarity = water.clarityScore || 0.7;
      const cobbleCount = Math.round(150 * (0.6 + clarity * 0.6));
      for (let i = 0; i < cobbleCount; i++) {
        const x = rnd() * w, y = rnd() * h;
        const r = 4 + rnd() * (water.id === "small_creek" ? 13 : 10);
        const tone = rnd();
        const col = tone < 0.33 ? "#8d8a78" : tone < 0.66 ? "#6f7d74" : tone < 0.85 ? "#9a8a6a" : "#5d6a66";
        c.save();
        c.globalAlpha = 0.16 + clarity * 0.2;
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x, y, r, r * (0.6 + rnd() * 0.3), rnd() * 3.14, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 0.12 + clarity * 0.12;
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.ellipse(x - r * 0.25, y - r * 0.25, r * 0.45, r * 0.28, 0, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 0.18;
        c.strokeStyle = "#0a2530";
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(x + 1, y + 1.5, r, r * 0.7, 0, 0.2, Math.PI * 0.95);
        c.stroke();
        c.restore();
      }
      // sandy patches
      for (let i = 0; i < 7; i++) {
        const x = rnd() * w, y = rnd() * h;
        const g = c.createRadialGradient(x, y, 2, x, y, 40 + rnd() * 40);
        g.addColorStop(0, "rgba(214,196,150," + (0.10 + clarity * 0.08).toFixed(2) + ")");
        g.addColorStop(1, "rgba(214,196,150,0)");
        c.fillStyle = g;
        c.beginPath(); c.ellipse(x, y, 90, 70, 0, 0, Math.PI * 2); c.fill();
      }

      // 3. zone depth shading
      for (const z of water.zones) {
        const zx = z.x * w, zy = z.y * h, zw = z.w * w, zh = z.h * h;
        const cx = zx + zw / 2, cy = zy + zh / 2;
        if (z.id === "deep_pool") {
          const g = c.createRadialGradient(cx, cy, 4, cx, cy, Math.max(zw, zh) * 0.62);
          g.addColorStop(0, "rgba(4, 34, 40, 0.62)");
          g.addColorStop(0.55, "rgba(6, 52, 58, 0.38)");
          g.addColorStop(1, "rgba(6, 52, 58, 0)");
          c.fillStyle = g;
          c.beginPath();
          c.ellipse(cx, cy, zw * 0.58, zh * 0.56, 0, 0, Math.PI * 2);
          c.fill();
          const g2 = c.createRadialGradient(cx, cy, 2, cx, cy, Math.max(zw, zh) * 0.3);
          g2.addColorStop(0, "rgba(20, 110, 100, 0.22)");
          g2.addColorStop(1, "rgba(20, 110, 100, 0)");
          c.fillStyle = g2;
          c.fillRect(cx - zw, cy - zh, zw * 2, zh * 2);
        } else if (z.id === "undercut_bank") {
          const g = c.createLinearGradient(zx, 0, zx + zw, 0);
          g.addColorStop(0, "rgba(3, 16, 20, 0.66)");
          g.addColorStop(0.7, "rgba(3, 16, 20, 0.22)");
          g.addColorStop(1, "rgba(3, 16, 20, 0)");
          c.fillStyle = g;
          c.fillRect(zx - 6, zy, zw + 6, zh);
        } else if (z.id === "pocket_water") {
          const g = c.createRadialGradient(cx, cy, 4, cx, cy, Math.max(zw, zh) * 0.55);
          g.addColorStop(0, "rgba(120, 200, 210, 0.10)");
          g.addColorStop(1, "rgba(120, 200, 210, 0)");
          c.fillStyle = g;
          c.fillRect(zx, zy, zw, zh);
        }
      }

      // 4. banks
      this._paintBanks(c, w, h, water, pal, rnd);

      // 5. boulders in the stream
      for (const b of water.boulders) this._boulder(c, b.x * w, b.y * h, b.r * Math.min(w, h), rnd, true);

      this.bg = bg;
      this.bgKey = key;
    }

    _bankPathPoints(side, w, h, water) {
      const pts = [];
      for (let y = -4; y <= h + 4; y += 6) pts.push([this._bankAt(side, y / h, water) * w, y]);
      return pts;
    }

    _paintBanks(c, w, h, water, pal, rnd) {
      for (const side of ["L", "R"]) {
        const pts = this._bankPathPoints(side, w, h, water);
        const outer = side === "L" ? 0 : w;
        const dir = side === "L" ? 1 : -1; // toward water

        const trace = (offset) => {
          c.beginPath();
          c.moveTo(outer, pts[0][1]);
          for (const p of pts) c.lineTo(p[0] + dir * offset, p[1]);
          c.lineTo(outer, pts[pts.length - 1][1]);
          c.closePath();
        };

        // shallow shelf / wet margin just inside the water
        c.save();
        c.strokeStyle = "rgba(170, 215, 210, 0.16)";
        c.lineWidth = 22;
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p[0] + dir * 10, p[1]) : c.moveTo(p[0] + dir * 10, p[1])));
        c.stroke();
        c.restore();

        // bank shadow on the water
        c.save();
        c.strokeStyle = "rgba(2, 14, 20, 0.30)";
        c.lineWidth = 10;
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p[0] + dir * 5, p[1]) : c.moveTo(p[0] + dir * 5, p[1])));
        c.stroke();
        c.restore();

        // grass base
        const bankW = side === "L" ? water.bankLeft * w : (1 - water.bankRight) * w;
        const gg = c.createLinearGradient(outer, 0, outer + dir * (bankW + 20), 0);
        gg.addColorStop(0, pal.grass[0]);
        gg.addColorStop(0.65, pal.grass[1]);
        gg.addColorStop(1, pal.grass[2]);
        trace(0);
        c.fillStyle = gg;
        c.fill();

        // grass texture: patches + blades (clipped to bank)
        c.save();
        trace(0);
        c.clip();
        for (let i = 0; i < 40; i++) {
          const y = rnd() * h;
          const x = outer + dir * rnd() * (bankW + 10);
          const r = 8 + rnd() * 22;
          c.fillStyle = rnd() < 0.5 ? "rgba(20,50,30,0.22)" : "rgba(170,210,120,0.13)";
          c.beginPath();
          c.ellipse(x, y, r, r * 0.55, rnd() * 3, 0, Math.PI * 2);
          c.fill();
        }
        c.lineWidth = 1;
        for (let i = 0; i < 260; i++) {
          const y = rnd() * h;
          const x = outer + dir * rnd() * (bankW + 6);
          const len = 3 + rnd() * 5;
          const lean = (rnd() - 0.5) * 4;
          c.strokeStyle = rnd() < 0.5 ? "rgba(190,220,130,0.35)" : "rgba(18,46,26,0.35)";
          c.beginPath();
          c.moveTo(x, y);
          c.quadraticCurveTo(x + lean * 0.5, y - len * 0.6, x + lean, y - len);
          c.stroke();
        }
        // tiny wildflowers
        for (let i = 0; i < 14; i++) {
          const y = rnd() * h;
          const x = outer + dir * rnd() * bankW * 0.8;
          c.fillStyle = rnd() < 0.5 ? "rgba(246,220,120,0.8)" : "rgba(232,170,200,0.7)";
          c.beginPath();
          c.arc(x, y, 1.4, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();

        // mossy edge + gravel/pebble shoreline
        c.save();
        c.lineJoin = "round";
        c.strokeStyle = "rgba(120, 160, 80, 0.55)";
        c.lineWidth = 5;
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p[0] - dir * 2, p[1]) : c.moveTo(p[0] - dir * 2, p[1])));
        c.stroke();
        c.strokeStyle = "rgba(205, 188, 150, 0.75)";
        c.lineWidth = 7;
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p[0] + dir * 3, p[1]) : c.moveTo(p[0] + dir * 3, p[1])));
        c.stroke();
        // pebbles along shore
        for (let y = 0; y < h; y += 7) {
          const bx = this._bankAt(side, y / h, water) * w;
          const n = 1 + Math.floor(rnd() * 2);
          for (let k = 0; k < n; k++) {
            const px = bx + dir * ((rnd() - 0.35) * 12);
            const py = y + rnd() * 6;
            const r = 1.6 + rnd() * 2.6;
            const tone = rnd();
            c.fillStyle = tone < 0.4 ? "#cbbd9c" : tone < 0.7 ? "#a89a80" : "#8b8474";
            c.beginPath();
            c.ellipse(px, py, r, r * 0.75, rnd() * 3, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = "rgba(255,255,255,0.25)";
            c.beginPath();
            c.arc(px - r * 0.3, py - r * 0.3, r * 0.35, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.restore();

        // gravel bars: sandy lobes jutting into the stream
        const barYs = side === "L" ? [0.93] : [0.3, 0.52];
        for (const by of barYs) {
          const bx = this._bankAt(side, by, water) * w;
          const bw = (water.id === "small_creek" ? 0.07 : 0.09) * w;
          const bh = 0.07 * h;
          c.save();
          c.fillStyle = "rgba(40,30,15,0.18)";
          c.beginPath();
          c.ellipse(bx + dir * bw * 0.45 + 2, by * h + 3, bw, bh, 0, 0, Math.PI * 2);
          c.fill();
          const sg = c.createRadialGradient(bx + dir * bw * 0.3, by * h - 3, 2, bx + dir * bw * 0.4, by * h, bw);
          sg.addColorStop(0, "#e0d1ab");
          sg.addColorStop(0.7, "#c9b78f");
          sg.addColorStop(1, "#a8966f");
          c.fillStyle = sg;
          c.beginPath();
          c.ellipse(bx + dir * bw * 0.4, by * h, bw, bh, 0, 0, Math.PI * 2);
          c.fill();
          for (let k = 0; k < 26; k++) {
            const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd());
            const px = bx + dir * bw * 0.4 + Math.cos(a) * rr * bw * 0.85;
            const py = by * h + Math.sin(a) * rr * bh * 0.8;
            c.fillStyle = rnd() < 0.5 ? "rgba(120,105,80,0.55)" : "rgba(245,236,210,0.6)";
            c.beginPath();
            c.ellipse(px, py, 1.3 + rnd() * 1.6, 1 + rnd() * 1.2, 0, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        }

        // shoreline boulders
        const shoreYs = side === "L" ? [0.12, 0.62] : [0.36, 0.7];
        for (const sy of shoreYs) {
          const bx = this._bankAt(side, sy, water) * w + dir * 2;
          this._boulder(c, bx, sy * h, (water.id === "large_tailwater" ? 0.03 : 0.038) * Math.min(w, h) + 6, rnd, false);
        }
      }

      // trees along banks
      this._paintTrees(c, w, h, water, pal, rnd);

      // fallen log / root wad along the undercut bank
      const uc = water.zones.find((z) => z.id === "undercut_bank");
      if (uc) this._log(c, w, h, water, uc);
    }

    _paintTrees(c, w, h, water, pal, rnd) {
      const list = [];
      const leftXs = [0.35, 0.7];
      const rightXs = [0.2, 0.55, 0.9];
      leftXs.forEach((t, i) => list.push({ side: "L", t, kind: i % 2 ? "willow" : "pine" }));
      rightXs.forEach((t, i) => list.push({ side: "R", t, kind: i === 1 ? "willow" : "pine" }));
      // extra small shrubs
      list.push({ side: "L", t: 0.45, kind: "shrub" });
      list.push({ side: "R", t: 0.75, kind: "shrub" });

      for (const it of list) {
        const bankW = it.side === "L" ? water.bankLeft * w : (1 - water.bankRight) * w;
        const edge = this._bankAt(it.side, it.t, water) * w;
        const dir = it.side === "L" ? -1 : 1;
        const x = edge + dir * Math.max(12, bankW * 0.48);
        const y = it.t * h;
        const s = Math.max(16, Math.min(34, bankW * 0.62));
        if (it.kind === "pine") this._pine(c, x, y, s, rnd);
        else if (it.kind === "willow") this._willow(c, x, y, s * 1.05, rnd, dir);
        else this._shrub(c, x, y, s * 0.55, rnd);
      }
    }

    _pine(c, x, y, s, rnd) {
      c.save();
      // drop shadow toward lower right
      c.fillStyle = "rgba(4, 16, 10, 0.35)";
      c.beginPath();
      c.ellipse(x + s * 0.35, y + s * 0.35, s * 0.95, s * 0.8, 0.5, 0, Math.PI * 2);
      c.fill();
      const tiers = [
        { r: s * 0.98, col: "#1d4530" },
        { r: s * 0.78, col: "#255a3b" },
        { r: s * 0.56, col: "#2f6d46" },
        { r: s * 0.34, col: "#3c8354" }
      ];
      tiers.forEach((tier, ti) => {
        const spikes = 9 + ti;
        c.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
          const rr = i % 2 === 0 ? tier.r : tier.r * 0.66;
          const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.closePath();
        c.fillStyle = tier.col;
        c.fill();
      });
      // sunlit highlight on upper-left needles
      c.strokeStyle = "rgba(170, 220, 140, 0.45)";
      c.lineWidth = 1.2;
      for (let i = 0; i < 10; i++) {
        const a = Math.PI * (1.05 + rnd() * 0.4);
        const r0 = s * 0.3, r1 = s * (0.6 + rnd() * 0.3);
        c.beginPath();
        c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
        c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
        c.stroke();
      }
      c.fillStyle = "#5a3a22";
      c.beginPath();
      c.arc(x, y, s * 0.1, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    _willow(c, x, y, s, rnd, dir) {
      c.save();
      c.fillStyle = "rgba(4, 16, 10, 0.32)";
      c.beginPath();
      c.ellipse(x + s * 0.3, y + s * 0.35, s * 1.0, s * 0.8, 0.4, 0, Math.PI * 2);
      c.fill();
      // drooping strands reaching toward the water
      c.lineCap = "round";
      for (let i = 0; i < 16; i++) {
        const a = rnd() * Math.PI * 2;
        const r = s * (0.55 + rnd() * 0.45);
        const ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r * 0.85;
        c.strokeStyle = i % 2 ? "#6f9a45" : "#86ad52";
        c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo((x + ex) / 2 + 3, (y + ey) / 2 - 4, ex, ey + 5);
        c.stroke();
      }
      const g = c.createRadialGradient(x - s * 0.25, y - s * 0.25, 2, x, y, s * 0.75);
      g.addColorStop(0, "#9cc364");
      g.addColorStop(0.6, "#6d9a45");
      g.addColorStop(1, "#4a7534");
      c.fillStyle = g;
      c.beginPath();
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        const r = s * (0.58 + 0.08 * Math.sin(i * 2.7));
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.9;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      c.restore();
    }

    _shrub(c, x, y, s, rnd) {
      c.save();
      c.fillStyle = "rgba(4, 16, 10, 0.3)";
      c.beginPath();
      c.ellipse(x + 3, y + 4, s * 1.1, s * 0.8, 0, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 5; i++) {
        const a = rnd() * Math.PI * 2;
        c.fillStyle = i % 2 ? "#4f7d3c" : "#5f8f45";
        c.beginPath();
        c.arc(x + Math.cos(a) * s * 0.45, y + Math.sin(a) * s * 0.4, s * 0.6, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    _boulder(c, x, y, r, rnd, inStream) {
      c.save();
      if (inStream) {
        // foam pillow on upstream side + downstream slick tail
        c.fillStyle = "rgba(235, 250, 255, 0.30)";
        c.beginPath();
        c.ellipse(x, y - r * 0.85, r * 1.05, r * 0.45, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(220, 246, 255, 0.16)";
        c.beginPath();
        c.ellipse(x, y + r * 1.6, r * 0.8, r * 1.1, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = "rgba(3, 14, 20, 0.38)";
      c.beginPath();
      c.ellipse(x + r * 0.22, y + r * 0.28, r * 1.05, r * 0.85, 0.25, 0, Math.PI * 2);
      c.fill();
      const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
      g.addColorStop(0, "#b3b8ae");
      g.addColorStop(0.45, "#858d84");
      g.addColorStop(0.8, "#5d665f");
      g.addColorStop(1, "#3c4541");
      c.fillStyle = g;
      c.beginPath();
      const n = 11;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const rr = r * (0.88 + rnd() * 0.2);
        const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.82;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      // cracks
      c.strokeStyle = "rgba(30, 38, 34, 0.35)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - r * 0.2, y - r * 0.1);
      c.lineTo(x + r * 0.15, y + r * 0.05);
      c.lineTo(x + r * 0.35, y - r * 0.15);
      c.stroke();
      // moss caps
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i === 0 ? "rgba(92, 140, 62, 0.75)" : "rgba(116, 160, 72, 0.6)";
        c.beginPath();
        c.ellipse(x - r * 0.3 + i * r * 0.28, y - r * 0.25 + (i % 2) * r * 0.2, r * 0.3, r * 0.2, rnd(), 0, Math.PI * 2);
        c.fill();
      }
      // wet highlight rim
      c.strokeStyle = "rgba(255,255,255,0.25)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(x, y - r * 0.05, r * 0.9, r * 0.72, 0.2, Math.PI * 1.1, Math.PI * 1.7);
      c.stroke();
      c.restore();
    }

    _log(c, w, h, water, uc) {
      const edge = this._bankAt("L", uc.y + uc.h * 0.5, water) * w;
      const y0 = (uc.y + uc.h * 0.18) * h;
      const y1 = (uc.y + uc.h * 0.86) * h;
      const x0 = edge - 4, x1 = edge + uc.w * w * 0.42;
      c.save();
      c.lineCap = "round";
      // shadow
      c.strokeStyle = "rgba(2, 12, 16, 0.45)";
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(x0 + 4, y0 + 5);
      c.quadraticCurveTo((x0 + x1) / 2 + 8, (y0 + y1) / 2 + 6, x1 + 4, y1 + 5);
      c.stroke();
      // trunk
      const lg = c.createLinearGradient(x0, 0, x1 + 10, 0);
      lg.addColorStop(0, "#6b4a2c");
      lg.addColorStop(0.5, "#8a6238");
      lg.addColorStop(1, "#5a3d24");
      c.strokeStyle = lg;
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo((x0 + x1) / 2 + 4, (y0 + y1) / 2, x1, y1);
      c.stroke();
      // bark grain
      c.strokeStyle = "rgba(50, 30, 15, 0.45)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x0 + 2, y0 + 2);
      c.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 + 2, x1 - 1, y1 - 2);
      c.stroke();
      c.strokeStyle = "rgba(220, 190, 140, 0.35)";
      c.beginPath();
      c.moveTo(x0 - 2, y0 - 3);
      c.quadraticCurveTo((x0 + x1) / 2 + 1, (y0 + y1) / 2 - 3, x1 - 2, y1 - 3);
      c.stroke();
      // root wad at the upstream end
      c.strokeStyle = "#5e4026";
      c.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * 0.9 + i * 0.32;
        c.beginPath();
        c.moveTo(x0, y0);
        c.quadraticCurveTo(x0 + Math.cos(a) * 10, y0 + Math.sin(a) * 10, x0 + Math.cos(a) * 20, y0 + Math.sin(a) * 18);
        c.stroke();
      }
      c.fillStyle = "#4a3320";
      c.beginPath();
      c.arc(x0, y0, 7, 0, Math.PI * 2);
      c.fill();
      // broken branch
      c.strokeStyle = "#6e4c2c";
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo((x0 + x1) / 2 + 2, (y0 + y1) / 2);
      c.lineTo((x0 + x1) / 2 + 22, (y0 + y1) / 2 - 12);
      c.stroke();
      c.restore();
    }

    /* ---------------- update ---------------- */
    update(dt) {
      this.time += dt;
      if (!this.pack || !this.scenario) return;
      const water = this._water();
      const hatch = this.pack.hatches[this.scenario.hatch];

      for (const c of this.currentLines) {
        c.y += c.speed * water.flowSpeed * dt;
        if (c.y > 1.05) {
          c.y = -0.06;
          c.x = Math.random();
        }
      }
      for (const c of this.caustics) {
        c.y += c.drift * water.flowSpeed * dt;
        if (c.y > 1.05) { c.y = -0.05; c.x = Math.random(); }
      }
      for (const f of this.riffleFoam) {
        f.y += f.sp * 0.12 * water.flowSpeed * dt * 2.2;
        if (f.y > f.zone.y + f.zone.h) { f.y = f.zone.y; f.x = f.zone.x + Math.random() * f.zone.w; }
      }
      for (const b of this.bugs) {
        b.y += b.sp * water.flowSpeed * dt;
        if (b.y > 1.03) { b.y = -0.03; b.x = water.bankLeft + 0.05 + Math.random() * (water.bankRight - water.bankLeft - 0.1); }
      }

      if (hatch.surfaceRings && Math.random() < dt * 1.45 && this.riseRings.length < 7) {
        const zone = water.zones[Math.floor(Math.random() * water.zones.length)];
        this.riseRings.push({
          x: zone.x + Math.random() * zone.w,
          y: zone.y + Math.random() * zone.h,
          r: 2, maxR: 15 + Math.random() * 11, alpha: 0.72
        });
      }
      for (let i = this.riseRings.length - 1; i >= 0; i--) {
        const ring = this.riseRings[i];
        ring.r += dt * 18;
        ring.alpha -= dt * 0.65;
        if (ring.alpha <= 0 || ring.r >= ring.maxR) this.riseRings.splice(i, 1);
      }

      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const s = this.splashes[i];
        s.r += dt * 42;
        s.alpha -= dt * 1.1;
        if (s.alpha <= 0) this.splashes.splice(i, 1);
      }

      if (this.castAnim) {
        this.castAnim.t += dt;
        if (this.castAnim.phase === "flying") {
          const p = Math.min(1, this.castAnim.t / 0.42);
          const ease = 1 - Math.pow(1 - p, 3);
          this.castAnim.flyX = this.castAnim.originX + (this.castAnim.targetX - this.castAnim.originX) * ease;
          this.castAnim.flyY = this.castAnim.originY + (this.castAnim.targetY - this.castAnim.originY) * ease;
          if (p >= 1) {
            this.castAnim.phase = "drifting";
            this.castAnim.t = 0;
            this.addSplash(this.castAnim.targetX, this.castAnim.targetY, 18, "rgba(255,255,255,0.85)");
          }
        } else if (this.castAnim.phase === "drifting") {
          this.castAnim.flyY = Math.min(0.92, this.castAnim.flyY + dt * 0.065 * water.flowSpeed);
          if (this.castAnim.flyCategory === "streamer") {
            this.castAnim.flyX += Math.sin(this.time * 8) * dt * 0.04;
          }
        }
      }

      if (this.fishShadow) {
        const f = this.fishShadow;
        f.t += dt;
        if (f.outcome === "spook") {
          f.x += (f.x < 0.5 ? -0.35 : 0.35) * dt;
          f.y -= 0.25 * dt;
        } else if (f.outcome === "bump") {
          if (f.t < 0.45) {
            f.x += (f.targetX - f.x) * dt * 5;
            f.y += (f.targetY - f.y) * dt * 5;
          } else {
            f.x += 0.14 * dt;
            f.y -= 0.1 * dt;
          }
        } else {
          f.x += (f.targetX - f.x) * dt * 6;
          f.y += (f.targetY - f.y) * dt * 6;
        }
      }

      if (this.fightState) {
        const fs = this.fightState;
        const amp = fs.surging ? 0.095 : 0.045;
        const speed = fs.surging ? 13 : 6;
        const pullY = fs.baseY + (0.86 - fs.baseY) * (fs.progress / 100);
        fs.x = Math.max(water.bankLeft + 0.06, Math.min(water.bankRight - 0.06, fs.baseX + Math.sin(this.time * speed) * amp));
        fs.y = pullY + Math.cos(this.time * speed * 0.8) * 0.025;
        fs.splashTimer += dt;
        if (fs.splashTimer > (fs.surging ? 0.18 : 0.42)) {
          fs.splashTimer = 0;
          this.addSplash(fs.x, fs.y, fs.surging ? 30 : 18, fs.surging ? "rgba(232,162,74,0.85)" : "rgba(255,255,255,0.75)");
        }
      }
    }

    /* ---------------- dynamic drawing ---------------- */
    _currentApproach() {
      if (this.castAnim) return this.castAnim.approach;
      try {
        const g = window.FFB_GAME;
        if (g && g.state && g.state.rig && g.state.rig.approach) return g.state.rig.approach;
      } catch (_) {}
      return this.castApproach || "upstream";
    }

    draw() {
      const ctx = this.ctx;
      const w = this.width, h = this.height;
      if (!w || !h || !this.pack || !this.scenario) return;
      this._ensureBackground();
      const water = this._water();
      const pal = PALETTES[this.scenario.timeOfDay] || PALETTES.midday;
      const t = this.time;

      ctx.drawImage(this.bg, 0, 0, w, h);

      // sunlit caustics
      ctx.save();
      ctx.beginPath();
      const lp = this._bankPathPoints("L", w, h, water), rp = this._bankPathPoints("R", w, h, water);
      lp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      for (let i = rp.length - 1; i >= 0; i--) ctx.lineTo(rp[i][0], rp[i][1]);
      ctx.closePath();
      ctx.clip();
      ctx.globalCompositeOperation = "screen";
      ctx.filter = "blur(5px)";
      ctx.lineCap = "round";
      for (const c of this.caustics) {
        const x = (c.x + Math.sin(t * c.sp + c.ph) * 0.01) * w;
        const y = c.y * h;
        const pulse = 0.55 + 0.45 * Math.sin(t * c.sp * 1.4 + c.ph);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(c.rot + Math.sin(t * 0.2 + c.ph) * 0.2);
        ctx.strokeStyle = pal.caustic.replace(/[\d.]+\)$/, (0.55 * pulse).toFixed(2) + ")");
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-c.rx * 0.5, -c.ry * 0.3);
        ctx.quadraticCurveTo(-c.rx * 0.1, -c.ry * 0.9, c.rx * 0.35, -c.ry * 0.35);
        ctx.quadraticCurveTo(c.rx * 0.7, 0, c.rx * 0.45, c.ry * 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-c.rx * 0.1, -c.ry * 0.9);
        ctx.quadraticCurveTo(c.rx * 0.05, -c.ry * 0.2, -c.rx * 0.35, c.ry * 0.5);
        ctx.stroke();
        ctx.restore();
      }
      ctx.filter = "none";
      if (pal.warm) { ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = pal.warm; ctx.fillRect(0, 0, w, h); }
      ctx.restore();

      // faint holding trout
      if (!this.fightState) {
        for (const f of this.trout) {
          const sway = Math.sin(t * 1.3 + f.ph);
          const x = f.x * w + sway * 3;
          const y = f.y * h + Math.sin(t * 0.6 + f.ph) * 2;
          const L = f.len * Math.min(w, h) * 1.6;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-Math.PI / 2 + sway * 0.08); // facing upstream
          ctx.globalAlpha = 0.2 + 0.05 * Math.sin(t + f.ph);
          ctx.fillStyle = "#04161c";
          ctx.beginPath();
          ctx.ellipse(0, 0, L, L * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
          const tailWag = Math.sin(t * 5 + f.ph) * L * 0.12;
          ctx.beginPath();
          ctx.moveTo(-L * 0.85, 0);
          ctx.lineTo(-L * 1.3, -L * 0.28 + tailWag);
          ctx.lineTo(-L * 1.2, tailWag);
          ctx.lineTo(-L * 1.3, L * 0.28 + tailWag);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // flowing current streaks
      ctx.save();
      ctx.lineCap = "round";
      for (const c of this.currentLines) {
        const nx = c.x;
        if (nx < this._bankAt("L", c.y, water) + 0.02 || nx > this._bankAt("R", c.y, water) - 0.02) continue;
        const x = nx * w, y = c.y * h;
        ctx.strokeStyle = "rgba(225, 248, 255, " + c.alpha.toFixed(2) + ")";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + Math.sin(y * 0.03 + t) * 3, y + c.len * h * 0.5, x + Math.sin(y * 0.03 + t + 1) * 2, y + c.len * h);
        ctx.stroke();
      }
      ctx.restore();

      // zone-specific dynamic water
      for (const z of water.zones) {
        const zx = z.x * w, zy = z.y * h, zw = z.w * w, zh = z.h * h;
        if (z.id === "riffle") {
          ctx.save();
          ctx.beginPath();
          ctx.rect(zx, zy, zw, zh);
          ctx.clip();
          for (const f of this.riffleFoam) {
            const x = f.x * w, y = f.y * h;
            ctx.strokeStyle = "rgba(240, 252, 255, " + f.a.toFixed(2) + ")";
            ctx.lineWidth = 2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 2, y + f.len);
            ctx.stroke();
          }
          // bubbles
          for (let i = 0; i < 18; i++) {
            const bx = zx + ((i * 53 + t * 12) % zw);
            const by = zy + ((i * 31 + t * 46 * water.flowSpeed) % zh);
            ctx.fillStyle = "rgba(255,255,255," + (0.25 + (i % 3) * 0.12) + ")";
            ctx.beginPath();
            ctx.arc(bx, by, 1.2 + (i % 3) * 0.7, 0, Math.PI * 2);
            ctx.fill();
          }
          // whitewater wash
          ctx.fillStyle = "rgba(230, 248, 255, 0.07)";
          ctx.fillRect(zx, zy, zw, zh);
          ctx.restore();
        } else if (z.id === "main_seam") {
          ctx.save();
          const cx = zx + zw * 0.5;
          for (let k = 0; k < 2; k++) {
            ctx.strokeStyle = k === 0 ? "rgba(235, 250, 255, 0.42)" : "rgba(200, 240, 250, 0.2)";
            ctx.lineWidth = k === 0 ? 2.2 : 6;
            ctx.setLineDash([10, 7]);
            ctx.lineDashOffset = -t * 38 * water.flowSpeed;
            const off = k === 0 ? 0 : zw * 0.16;
            ctx.beginPath();
            ctx.moveTo(cx - zw * 0.32 + off, zy);
            ctx.quadraticCurveTo(cx - zw * 0.2 + off, zy + zh * 0.5, cx - zw * 0.36 + off, zy + zh);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          // foam flecks along seam
          for (let i = 0; i < 8; i++) {
            const fy = zy + ((i / 8) * zh + t * 30 * water.flowSpeed) % zh;
            const fx = cx - zw * 0.3 + Math.sin(fy * 0.05) * 4;
            ctx.fillStyle = "rgba(255,255,255,0.55)";
            ctx.beginPath();
            ctx.ellipse(fx, fy, 2.4, 1.3, 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (z.id === "eddy") {
          ctx.save();
          const cx = zx + zw * 0.5, cy = zy + zh * 0.5;
          const R = Math.min(zw, zh) * 0.42;
          for (let k = 0; k < 3; k++) {
            const rr = R * (1 - k * 0.28);
            const a0 = -t * (0.9 + k * 0.3) + k;
            ctx.strokeStyle = "rgba(225, 246, 255, " + (0.36 - k * 0.08) + ")";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(cx, cy, rr, a0, a0 + Math.PI * 1.45);
            ctx.stroke();
          }
          for (let i = 0; i < 6; i++) {
            const a = t * 0.9 + i * 1.05;
            ctx.fillStyle = "rgba(255,255,255,0.5)";
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * R * 0.85, cy + Math.sin(a) * R * 0.85, 1.4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (z.id === "pocket_water") {
          // foam cushions behind boulders already static; add drifting bubbles
          ctx.save();
          for (let i = 0; i < 10; i++) {
            const bx = zx + ((i * 41 + t * 8) % zw);
            const by = zy + ((i * 29 + t * 26) % zh);
            ctx.fillStyle = "rgba(255,255,255,0.28)";
            ctx.beginPath();
            ctx.arc(bx, by, 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // drifting surface bugs
      for (const b of this.bugs) {
        const x = (b.x + Math.sin(t * 1.5 + b.ph) * 0.006) * w;
        const y = b.y * h;
        ctx.save();
        ctx.translate(x, y);
        if (b.kind === "terrestrial") {
          ctx.fillStyle = "rgba(214, 176, 70, 0.9)";
          ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 1.6, 0.4, 0, Math.PI * 2); ctx.fill();
        } else if (b.kind === "caddis") {
          ctx.fillStyle = "rgba(190, 150, 95, 0.9)";
          ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 1.2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(230, 210, 170, 0.8)"; ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-3.5, -2.5); ctx.moveTo(1, 0); ctx.lineTo(3.5, -2.5); ctx.stroke();
        } else {
          const col = b.kind === "bwo" ? "rgba(150, 175, 110, 0.92)" : b.kind === "midge" ? "rgba(60, 60, 60, 0.85)" : "rgba(235, 235, 225, 0.92)";
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.ellipse(0, 0, b.kind === "midge" ? 1.3 : 2.2, 0.9, 0, 0, Math.PI * 2); ctx.fill();
          if (b.kind !== "midge") {
            ctx.fillStyle = "rgba(210, 225, 235, 0.85)";
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-2.2, -4); ctx.lineTo(0.4, -3.2); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(2.2, -4); ctx.lineTo(-0.4, -3.2); ctx.closePath(); ctx.fill();
          }
        }
        ctx.restore();
      }

      // rising trout rings
      for (const ring of this.riseRings) {
        ctx.strokeStyle = "rgba(236, 250, 255, " + ring.alpha.toFixed(2) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ring.x * w, ring.y * h, ring.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "rgba(236, 250, 255, " + (ring.alpha * 0.5).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(ring.x * w, ring.y * h, ring.r * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      }

      // subtle zone overlays when hints are ON
      if (this.hintsEnabled && !this.fightState) {
        for (const z of water.zones) {
          const isHov = this.hoveredZone && this.hoveredZone.id === z.id;
          const zx = z.x * w, zy = z.y * h, zw = z.w * w, zh = z.h * h;
          ctx.save();
          ctx.strokeStyle = isHov ? "rgba(120, 226, 255, 0.95)" : "rgba(246, 243, 236, 0.30)";
          ctx.fillStyle = isHov ? "rgba(34, 193, 241, 0.12)" : "rgba(255, 255, 255, 0.02)";
          ctx.lineWidth = isHov ? 2 : 1;
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          ctx.roundRect(zx + 2, zy + 2, zw - 4, zh - 4, 12);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          const cx = zx + zw * 0.5, cy = zy + zh * 0.5;
          ctx.font = "600 11px system-ui, -apple-system, sans-serif";
          const tw = ctx.measureText(z.label).width;
          const pw = tw + 16, ph = 20;
          ctx.fillStyle = isHov ? "rgba(10, 40, 52, 0.78)" : "rgba(10, 34, 44, 0.48)";
          ctx.beginPath();
          ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 10);
          ctx.fill();
          ctx.strokeStyle = isHov ? "rgba(120, 226, 255, 0.9)" : "rgba(255,255,255,0.22)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = isHov ? "#bff1ff" : "rgba(246, 243, 236, 0.92)";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(z.label, cx, cy + 0.5);
          ctx.restore();
        }
      }

      // flow direction badge
      ctx.save();
      ctx.fillStyle = "rgba(10, 34, 44, 0.62)";
      ctx.beginPath();
      ctx.roundRect(w - 96, 10, 86, 24, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.stroke();
      ctx.fillStyle = "#f6f3ec";
      ctx.font = "600 11px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Current ↓", w - 53, 22);
      ctx.restore();

      // angler silhouette on the bank
      this._drawAngler(ctx, w, h, water);

      // approaching fish shadow
      if (this.fishShadow) {
        const f = this.fishShadow;
        const fx = f.x * w, fy = f.y * h;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(Math.atan2(f.targetY - f.y, f.targetX - f.x));
        ctx.fillStyle = "rgba(6, 20, 26, 0.62)";
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-16, 0); ctx.lineTo(-27, -6); ctx.lineTo(-25, 0); ctx.lineTo(-27, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // cast line & fly
      if (this.castAnim && !this.fightState) {
        const ca = this.castAnim;
        this._drawAnglerPosOnly = null;
        const ang = { rodX: (this._rodTip ? this._rodTip.x : 0.5) * w, rodY: (this._rodTip ? this._rodTip.y : 0.98) * h };
        const fx = ca.flyX * w, fy = ca.flyY * h;
        ctx.save();
        ctx.strokeStyle = "rgba(255, 226, 160, 0.9)";
        ctx.lineWidth = 1.6;
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 2;
        ctx.beginPath();
        ctx.moveTo(ang.rodX, ang.rodY);
        const sag = ca.phase === "flying" ? -18 : 10;
        ctx.quadraticCurveTo((ang.rodX + fx) * 0.5 + Math.sin(t * 3) * 8, (ang.rodY + fy) * 0.5 + sag, fx, fy);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = ca.flyCategory === "dry" ? "#ffffff" : ca.flyCategory === "nymph" ? "#e8a24a" : "#22c1f1";
        ctx.strokeStyle = "#0f2a33";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // fight
      if (this.fightState) {
        const fs = this.fightState;
        const fx = fs.x * w, fy = fs.y * h;
        const ang = { rodX: (this._rodTip ? this._rodTip.x : 0.5) * w, rodY: (this._rodTip ? this._rodTip.y : 0.98) * h };
        ctx.save();
        ctx.strokeStyle = fs.surging ? "#ff6b5c" : "#7fe3ff";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ang.rodX, ang.rodY);
        ctx.quadraticCurveTo(ang.rodX + (fx - ang.rodX) * 0.35, ang.rodY + (fy - ang.rodY) * 0.6, fx, fy);
        ctx.stroke();
        ctx.translate(fx, fy);
        ctx.rotate(Math.sin(t * 14) * 0.45 - Math.PI / 2);
        const tg = ctx.createLinearGradient(0, -7, 0, 7);
        tg.addColorStop(0, "#6b7f55");
        tg.addColorStop(0.5, "#d9b870");
        tg.addColorStop(1, "#f3e6c0");
        ctx.fillStyle = tg;
        ctx.strokeStyle = "#0f2a33";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-20, 0); ctx.lineTo(-30, -7); ctx.lineTo(-28, 0); ctx.lineTo(-30, 7);
        ctx.closePath();
        ctx.fillStyle = "#8a7444";
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // splashes
      for (const s of this.splashes) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = Math.max(0, s.alpha * 0.6);
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // reticle
      if (!this.castAnim && !this.fightState && this.reticle.active) {
        const rx = this.reticle.x * w, ry = this.reticle.y * h;
        const inWater = this.reticle.x >= this._bankAt("L", this.reticle.y, water) && this.reticle.x <= this._bankAt("R", this.reticle.y, water);
        ctx.save();
        ctx.strokeStyle = inWater ? "#7fe3ff" : "#ff7b6b";
        ctx.lineWidth = 2.2;
        ctx.shadowColor = "rgba(0,0,0,0.45)";
        ctx.shadowBlur = 3;
        const rr = 14 + Math.sin(t * 5) * 1.8;
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(rx - 21, ry); ctx.lineTo(rx - 8, ry);
        ctx.moveTo(rx + 8, ry); ctx.lineTo(rx + 21, ry);
        ctx.moveTo(rx, ry - 21); ctx.lineTo(rx, ry - 8);
        ctx.moveTo(rx, ry + 8); ctx.lineTo(rx, ry + 21);
        ctx.stroke();
        ctx.restore();
      }
    }

    _anglerPos(w, h, water, approach) {
      // Upstream approach: angler stands downstream (bottom), casting up.
      // Downstream approach: angler stands upstream (top), casting down.
      const ny = approach === "upstream" ? 0.9 : 0.1;
      const edge = this._bankAt("R", ny, water) * w;
      const x = edge - Math.min(26, w * 0.035);
      const y = ny * h;
      const rodLen = Math.min(w, h) * 0.17;
      const ang = approach === "upstream" ? -Math.PI * 0.72 : Math.PI * 0.72;
      return { x, y, rodX: x + Math.cos(ang) * rodLen, rodY: y + Math.sin(ang) * rodLen, ang, rodLen, approach };
    }

    _drawAngler(ctx, w, h, water) {
      const approach = this._currentApproach();
      const a = this._anglerPos(w, h, water, approach);
      const s = Math.max(1.05, Math.min(1.6, Math.min(w, h) / 370));
      const face = Math.atan2(this.reticle.y * h - a.y, this.reticle.x * w - a.x);
      ctx.save();

      // wading ripples
      ctx.strokeStyle = "rgba(232, 250, 255, 0.55)";
      ctx.lineWidth = 1.3;
      for (let k = 0; k < 2; k++) {
        const rr = (15 + k * 7 + ((this.time * 5) % 7)) * s;
        ctx.globalAlpha = 0.65 - k * 0.3;
        ctx.beginPath();
        ctx.ellipse(a.x, a.y + 3 * s, rr, rr * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // drop shadow
      ctx.fillStyle = "rgba(3, 14, 18, 0.38)";
      ctx.beginPath();
      ctx.ellipse(a.x + 5 * s, a.y + 6 * s, 15 * s, 11 * s, 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(a.x, a.y);
      ctx.rotate(face + Math.PI / 2); // local -y points toward the target

      // wader legs
      ctx.fillStyle = "#7d8062";
      ctx.beginPath();
      ctx.ellipse(-3.6 * s, 7 * s, 3.4 * s, 5.2 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(3.6 * s, 7 * s, 3.4 * s, 5.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // shoulders + vest
      const vg = ctx.createLinearGradient(0, -9 * s, 0, 9 * s);
      vg.addColorStop(0, "#e2b86a");
      vg.addColorStop(1, "#b98a3f");
      ctx.fillStyle = vg;
      ctx.strokeStyle = "#3d2c14";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-10 * s, -8 * s, 20 * s, 17 * s, 7 * s);
      ctx.fill();
      ctx.stroke();
      // vest pockets
      ctx.fillStyle = "rgba(90, 60, 25, 0.35)";
      ctx.fillRect(-8 * s, 1 * s, 5 * s, 4.5 * s);
      ctx.fillRect(3 * s, 1 * s, 5 * s, 4.5 * s);

      // arms reaching forward to the rod grip
      ctx.strokeStyle = "#d2a85c";
      ctx.lineWidth = 3.4 * s;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-9 * s, -3 * s);
      ctx.quadraticCurveTo(-7 * s, -12 * s, -1.5 * s, -13 * s);
      ctx.moveTo(9 * s, -3 * s);
      ctx.quadraticCurveTo(8 * s, -11 * s, 1.5 * s, -13 * s);
      ctx.stroke();

      // head
      ctx.fillStyle = "#e8bf98";
      ctx.beginPath();
      ctx.arc(0, -4 * s, 4.2 * s, 0, Math.PI * 2);
      ctx.fill();

      // wide-brim hat (top-down) with band
      ctx.fillStyle = "#cdbb8c";
      ctx.strokeStyle = "#5a4a28";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, -4.5 * s, 8.2 * s, 7.4 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#a89468";
      ctx.beginPath();
      ctx.ellipse(0, -4.5 * s, 4.6 * s, 4.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3b4a3a";
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.ellipse(0, -4.5 * s, 4.9 * s, 4.5 * s, 0, 0, Math.PI * 2);
      ctx.stroke();

      // rod: cork grip then blank extending forward over the water
      const rodLen = a.rodLen * 1.15;
      ctx.strokeStyle = "#3a2a18";
      ctx.lineWidth = 3.4 * s;
      ctx.beginPath();
      ctx.moveTo(0, -8 * s);
      ctx.lineTo(0, -17 * s);
      ctx.stroke();
      const rg = ctx.createLinearGradient(0, -17 * s, 0, -17 * s - rodLen);
      rg.addColorStop(0, "#e9d3a0");
      rg.addColorStop(1, "#fff4d6");
      ctx.strokeStyle = rg;
      ctx.lineWidth = 1.9 * s;
      ctx.beginPath();
      ctx.moveTo(0, -17 * s);
      ctx.lineTo(0, -17 * s - rodLen);
      ctx.stroke();
      // reel
      ctx.fillStyle = "#2b3338";
      ctx.beginPath();
      ctx.arc(2.6 * s, -10 * s, 2.4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // remember rod tip in world coords for line drawing
      this._rodTip = {
        x: (a.x + Math.cos(face) * (17 * s + rodLen)) / w,
        y: (a.y + Math.sin(face) * (17 * s + rodLen)) / h
      };
    }

  }

  return { StreamRenderer };
})();

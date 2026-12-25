/* Fin's Ice Toss — flight, basket rim, and ice-slide physics (world units: feet, seconds).
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 *
 * World: x runs to the right along the ice from the ice hole (x = 0), y is height above the ice.
 * Fin's position is his body center. The simulation is deterministic for a given
 * (angle, power, target distance, wind) so the aim preview matches the real throw.
 */
(function () {
  "use strict";

  const CFG = {
    G: 32.2,            // gravity ft/s^2
    RELEASE_X: 2.3,     // Fin leaves Mike's hand a little past the hole
    RELEASE_Y: 4.3,     // ...at about shoulder height
    V_MIN: 16,          // ft/s at 10% power
    V_MAX: 50,          // ft/s at 100% power
    ANGLE_MIN: 15,
    ANGLE_MAX: 75,
    POWER_MIN: 0.10,
    POWER_MAX: 1.00,
    FIN_HALF_LEN: 0.62, // half of Fin's body length
    FIN_HALF_H: 0.2,    // half of Fin's body height when lying flat
    BASKET_RIM_R: 1.05, // outer radius of the basket rim
    BASKET_INNER_R: 0.86, // clear opening radius of the basket mouth
    BASKET_RIM_H: 1.0,  // rim height above the ice
    BASKET_WALL_R: 1.0, // wall radius Fin bumps into while sliding
    RING_INNER: 2.4,    // outer edge of inner ring (Ring 1)
    RING_MIDDLE: 4.2,   // outer edge of middle ring (Ring 2)
    RING_OUTER: 6.2,    // outer edge of outer ring (Ring 3)
    ICE_MU: 0.27,       // kinetic friction of Fin on ice (v2: slicker glide, ~55% longer slides)
    STEEP_LOSS: 0.22,   // horizontal speed lost per unit of steepness on landing
    RIM_RESTITUTION_X: 0.22,
    RIM_RESTITUTION_Y: 0.32,
    WIND_ACCEL_PER_MPH: 0.55, // ft/s^2 per mph of wind
    DT: 1 / 240,
    // v2 fish weights. Launch speed scales with 1/sqrt(mass); heavier fish also drop a little
    // steeper (extra "heft" gravity) and keep more momentum on the ice (lower slide friction).
    MASS_GRAVITY: 0.16,
    MASS_SLIDE: 0.35
  };

  const FISH = {
    regular: { id: "regular", name: "Fin", label: "Fin · 2 lb", lb: 2, mass: 1.0, scale: 1.0 },
    hefty: { id: "hefty", name: "Hefty Fin", label: "Hefty Fin · 6 lb", lb: 6, mass: 1.38, scale: 1.32 },
    lunker: { id: "lunker", name: "Lunker Fin", label: "Lunker Fin · 10 lb", lb: 10, mass: 1.75, scale: 1.58 }
  };

  const POINTS = { basket: 100, inner: 60, middle: 35, outer: 15, miss: 0 };

  function speedForPower(power) {
    const p = Math.max(CFG.POWER_MIN, Math.min(CFG.POWER_MAX, power));
    return CFG.V_MIN + ((p - CFG.POWER_MIN) / (CFG.POWER_MAX - CFG.POWER_MIN)) * (CFG.V_MAX - CFG.V_MIN);
  }

  function createThrow(opts) {
    const angle = Math.max(CFG.ANGLE_MIN, Math.min(CFG.ANGLE_MAX, opts.angle));
    const power = Math.max(CFG.POWER_MIN, Math.min(CFG.POWER_MAX, opts.power));
    const mass = opts.mass || 1;
    const v = speedForPower(power) / Math.sqrt(mass);
    const a = angle * Math.PI / 180;
    return {
      mass,
      g: CFG.G * (1 + CFG.MASS_GRAVITY * (mass - 1)),
      mu: CFG.ICE_MU / (1 + CFG.MASS_SLIDE * (mass - 1)),
      obstacles: opts.obstacles || [],
      obstacleHits: 0,
      angle, power,
      targetX: opts.targetX,
      windMph: opts.windMph || 0, // + blows toward the target, - blows back toward Mike
      phase: "flight",            // flight | slide | done
      t: 0,
      x: CFG.RELEASE_X, y: CFG.RELEASE_Y,
      vx: v * Math.cos(a), vy: v * Math.sin(a),
      events: [],
      trail: [{ x: CFG.RELEASE_X, y: CFG.RELEASE_Y }],
      rimHits: 0,
      wallBump: false,
      landX: null,
      landAngle: null,
      result: null
    };
  }

  function rimCheck(s, px, py) {
    const rimY = CFG.BASKET_RIM_H + CFG.FIN_HALF_H;
    if (!(s.vy < 0 && py >= rimY && s.y < rimY)) return false;
    const f = (py - rimY) / (py - s.y);
    const xc = px + (s.x - px) * f;
    const d = xc - s.targetX;
    const ad = Math.abs(d);
    const innerClear = CFG.BASKET_INNER_R - 0.2;
    const outerEdge = CFG.BASKET_RIM_R + 0.32;
    if (ad < innerClear) {
      // Clean drop into the mouth.
      s.x = xc; s.y = rimY;
      s.phase = "basket";
      s.landX = xc;
      s.events.push({ type: "swish", x: xc, y: CFG.BASKET_RIM_H });
      return true;
    }
    if (ad < outerEdge && s.rimHits < 3) {
      // Clipped the front or back rim: DOINK.
      s.rimHits++;
      const side = d < 0 ? -1 : 1;
      s.events.push({ type: "rim", x: xc, y: CFG.BASKET_RIM_H, side });
      s.x = s.targetX + side * (CFG.BASKET_RIM_R + 0.3);
      s.y = rimY + 0.02;
      const hv = Math.abs(s.vx);
      s.vx = side * Math.max(1.2, hv * s.RIM_KEEP || 0.28) * (side < 0 && s.vx < 0 ? 1 : 1);
      // bounce away from the basket center, with a little pop up
      s.vy = Math.abs(s.vy) * CFG.RIM_RESTITUTION_Y + 1.5;
      return true;
    }
    return false;
  }

  // Obstacle boxes: { kind: "low"|"high", x0, x1, y0, y1 }. Expanded by Fin's half-size.
  function hitObstacle(s, px, py) {
    if (!s.obstacles.length || s.obstacleHits >= 2) return;
    const hx = CFG.FIN_HALF_LEN * 0.7, hy = CFG.FIN_HALF_H + 0.15;
    for (const o of s.obstacles) {
      const x0 = o.x0 - hx, x1 = o.x1 + hx, y0 = o.y0 - hy, y1 = o.y1 + hy;
      if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
      // Was the previous point outside? Find which face we entered through.
      const insidePrev = px >= x0 && px <= x1 && py >= y0 && py <= y1;
      s.obstacleHits++;
      let face;
      if (!insidePrev) {
        const dxL = Math.abs(px - x0), dxR = Math.abs(px - x1), dyB = Math.abs(py - y0), dyT = Math.abs(py - y1);
        const m = Math.min(dxL, dxR, dyB, dyT);
        face = m === dyB ? "bottom" : m === dyT ? "top" : m === dxL ? "left" : "right";
      } else face = s.vy < 0 ? "top" : "bottom";
      if (face === "top" && s.vy <= 0) {
        // Lands on top of a shanty / snowbank: bonk, small hop, then slide off the near side.
        s.y = y1 + 0.01; s.x = Math.max(x0, Math.min(x1, s.x));
        s.vy = Math.abs(s.vy) * 0.25;
        s.vx = s.vx * 0.35;
        if (s.vy < 1.2) { // settle: roll off toward Mike's side and drop to the ice
          s.events.push({ type: "obstacle", kind: o.kind, x: s.x, y: s.y, face });
          s.x = x0 - 0.05; s.vx = -Math.max(1.5, Math.abs(s.vx)); s.vy = 0.5;
          return;
        }
      } else if (face === "bottom") {
        // Bonks the underside of a branch / awning and drops.
        s.y = y0 - 0.01;
        s.vy = -Math.abs(s.vy) * 0.3 - 1;
        s.vx = s.vx * 0.55;
      } else if (face === "left") {
        s.x = x0 - 0.01;
        s.vx = -Math.abs(s.vx) * 0.3;
        s.vy = Math.min(s.vy, 0) * 0.5;
      } else {
        s.x = x1 + 0.01;
        s.vx = Math.abs(s.vx) * 0.25;
      }
      s.events.push({ type: "obstacle", kind: o.kind, x: s.x, y: s.y, face });
      return;
    }
  }

  function stepFlight(s, dt) {
    const px = s.x, py = s.y;
    s.vx += s.windMph * CFG.WIND_ACCEL_PER_MPH * dt;
    s.vy -= s.g * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    hitObstacle(s, px, py);
    rimCheck(s, px, py);
    if (s.phase === "basket") return;
    const groundY = CFG.FIN_HALF_H;
    if (s.y <= groundY && s.vy < 0) {
      s.y = groundY;
      s.landX = s.x;
      s.landAngle = Math.atan2(-s.vy, Math.max(0.01, Math.abs(s.vx))) * 180 / Math.PI;
      const steep = Math.abs(s.vy) / Math.max(1, Math.abs(s.vx));
      s.events.push({ type: "land", x: s.x, y: 0, steep });
      s.vx = s.vx * (1 - Math.min(0.55, steep * CFG.STEEP_LOSS));
      // Landing right against the basket wall? Push out.
      const d = s.x - s.targetX;
      if (Math.abs(d) < CFG.BASKET_WALL_R + CFG.FIN_HALF_LEN * 0.6 && Math.abs(d) > CFG.BASKET_INNER_R) {
        s.x = s.targetX + (d < 0 ? -1 : 1) * (CFG.BASKET_WALL_R + CFG.FIN_HALF_LEN * 0.6);
      }
      s.vy = 0;
      s.phase = "slide";
      s.slideT = 0;
    }
  }

  function stepSlide(s, dt) {
    s.slideT += dt;
    const dec = s.mu * CFG.G;
    // Sliding into a low obstacle (shanty / snowbank) on the ice: bump and stop against it.
    for (const o of s.obstacles) {
      if (o.y0 > CFG.FIN_HALF_H + 0.3) continue;
      const hx = CFG.FIN_HALF_LEN * 0.7;
      if (s.vx > 0 && s.x < o.x0 - hx && s.x + s.vx * dt >= o.x0 - hx) { s.x = o.x0 - hx; s.vx = -s.vx * 0.2; s.events.push({ type: "obstacle", kind: o.kind, x: s.x, y: 0, face: "slide" }); }
      else if (s.vx < 0 && s.x > o.x1 + hx && s.x + s.vx * dt <= o.x1 + hx) { s.x = o.x1 + hx; s.vx = -s.vx * 0.2; s.events.push({ type: "obstacle", kind: o.kind, x: s.x, y: 0, face: "slide" }); }
    }
    const sp = Math.abs(s.vx);
    const ns = Math.max(0, sp - dec * dt);
    s.vx = Math.sign(s.vx) * ns;
    const nx = s.x + s.vx * dt;
    const reach = CFG.BASKET_WALL_R + CFG.FIN_HALF_LEN * 0.6;
    const before = s.x - s.targetX;
    const after = nx - s.targetX;
    if (Math.abs(before) >= reach && Math.abs(after) < reach && Math.sign(before) !== Math.sign(after) || (Math.abs(before) >= reach && Math.abs(after) < reach && Math.abs(s.vx) > 0)) {
      const side = before < 0 ? -1 : 1;
      s.x = s.targetX + side * reach;
      s.wallBump = true;
      s.events.push({ type: "wall", x: s.x, y: 0, side });
      s.vx = -s.vx * 0.3;
    } else {
      s.x = nx;
    }
    // gentle bob while flopping
    s.y = CFG.FIN_HALF_H;
    if (Math.abs(s.vx) < 0.22 || s.slideT > 12) {
      s.vx = 0;
      s.phase = "done";
      finish(s);
    }
  }

  function stepBasket(s, dt) {
    // Fin drops into the basket and settles.
    s.basketT = (s.basketT || 0) + dt;
    s.vy -= CFG.G * dt;
    s.y += s.vy * dt;
    s.x += (s.targetX - s.x) * Math.min(1, dt * 8);
    if (s.y <= 0.45) { s.y = 0.45; }
    if (s.basketT > 0.55) { s.phase = "done"; finish(s); }
  }

  function classify(stopX, targetX, inBasket) {
    if (inBasket) return "basket";
    const d = Math.abs(stopX - targetX);
    if (d <= CFG.RING_INNER) return "inner";
    if (d <= CFG.RING_MIDDLE) return "middle";
    if (d <= CFG.RING_OUTER) return "outer";
    return stopX < targetX ? "short" : "past";
  }

  function finish(s) {
    const inBasket = s.events.some((e) => e.type === "swish");
    const zone = classify(s.x, s.targetX, inBasket);
    const key = zone === "short" || zone === "past" ? "miss" : zone;
    s.result = {
      zone,
      inBasket,
      points: POINTS[key],
      stopX: inBasket ? s.targetX : s.x,
      distFt: inBasket ? 0 : Math.abs(s.x - s.targetX),
      signedDistFt: inBasket ? 0 : s.x - s.targetX,
      landX: s.landX,
      landAngle: s.landAngle,
      rimHits: s.rimHits,
      obstacleHits: s.obstacleHits,
      wallBump: s.wallBump,
      slideFt: s.landX == null || inBasket ? 0 : Math.abs(s.x - s.landX)
    };
    s.events.push({ type: "stop", x: s.x });
  }

  function step(s, dt) {
    if (s.phase === "done") return;
    s.t += dt;
    if (s.phase === "flight") stepFlight(s, dt);
    else if (s.phase === "slide") stepSlide(s, dt);
    else if (s.phase === "basket") stepBasket(s, dt);
    if (s.phase === "flight" && (s.trail.length === 0 || Math.hypot(s.x - s.trail[s.trail.length - 1].x, s.y - s.trail[s.trail.length - 1].y) > 0.6)) {
      s.trail.push({ x: s.x, y: s.y });
    }
  }

  function simulate(opts) {
    const s = createThrow(opts);
    let guard = 0;
    while (s.phase !== "done" && guard++ < 240 * 30) step(s, CFG.DT);
    return s;
  }

  // Predict the first portion of the flight arc for the aim preview.
  function predictArc(opts, fraction) {
    const s = createThrow(opts);
    const pts = [];
    let guard = 0;
    while (s.phase === "flight" && guard++ < 4000) {
      step(s, CFG.DT);
      pts.push({ x: s.x, y: s.y, t: s.t });
      if (s.vy < 0 && s.phase !== "flight") break;
    }
    const flightPts = pts;
    const n = Math.max(2, Math.floor(flightPts.length * fraction));
    return flightPts.slice(0, n);
  }

  function formatFeetInches(ft) {
    const totalIn = Math.round(ft * 12);
    const f = Math.floor(totalIn / 12);
    const i = totalIn % 12;
    if (f === 0) return i + " in";
    return f + " ft " + i + " in";
  }

  window.IcePhysics = { CFG, FISH, POINTS, speedForPower, createThrow, step, simulate, predictArc, classify, formatFeetInches };
})();

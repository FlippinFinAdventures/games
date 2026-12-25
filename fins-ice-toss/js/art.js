/* Fin's Ice Toss — original Canvas art (clean, lively shapes).
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 *
 * Everything is drawn procedurally so the game has zero image downloads.
 * Each draw function checks Art.assets first: when a realistic image is loaded for a
 * slot (e.g. Art.loadImage("backdrop", "assets/lake-winter.jpg")), it is drawn instead
 * of the canvas art. Slots: backdrop, mike, fin, basket.
 */
(function () {
  "use strict";

  const assets = {};
  function loadImage(slot, url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { assets[slot] = img; resolve(true); };
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ---------- Backdrop: winter sky, mountains, pines, frozen lake ----------
  function drawBackdrop(ctx, W, H, horizonY, iceY, t) {
    const XL = -3000, XR = 5000; // paint far beyond the canvas so camera zoom/pan never shows an edge
    if (assets.backdrop) { ctx.drawImage(assets.backdrop, 0, 0, W, H); return; }
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#7fb8e0");
    sky.addColorStop(0.55, "#b9dcf0");
    sky.addColorStop(1, "#f3e6cf");
    ctx.fillStyle = sky;
    ctx.fillRect(XL, -3000, XR - XL, horizonY + 3002);

    // sun glow
    const sun = ctx.createRadialGradient(W * 0.72, horizonY * 0.28, 10, W * 0.72, horizonY * 0.28, 150);
    sun.addColorStop(0, "rgba(255,248,220,0.95)");
    sun.addColorStop(0.25, "rgba(255,240,200,0.45)");
    sun.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(XL, -3000, XR - XL, horizonY + 3000);

    // far mountains
    const peaks = (baseY, color, pts) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(XL, baseY);
      for (let k = -3; k <= 4; k++) pts.forEach(([x, y]) => ctx.lineTo(x * W + k * W, y - (k % 2 ? 12 : 0)));
      ctx.lineTo(XR, baseY);
      ctx.closePath();
      ctx.fill();
    };
    peaks(horizonY, "#9fb6cc", [[0.08, horizonY - 120], [0.17, horizonY - 40], [0.27, horizonY - 165], [0.36, horizonY - 70], [0.46, horizonY - 135], [0.55, horizonY - 55], [0.66, horizonY - 150], [0.78, horizonY - 60], [0.88, horizonY - 125], [1, horizonY - 50]]);
    // snow caps
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    const caps = [];
    for (let k = -3; k <= 4; k++) [[0.27, horizonY - 165, 40], [0.46, horizonY - 135, 32], [0.66, horizonY - 150, 36], [0.88, horizonY - 125, 30], [0.08, horizonY - 120, 26]].forEach(([x, y, s]) => caps.push([x + k, y - (k % 2 ? 12 : 0), s]));
    caps.forEach(([x, y, s]) => {
      ctx.beginPath();
      ctx.moveTo(x * W, y);
      ctx.lineTo(x * W - s, y + s * 1.1);
      ctx.lineTo(x * W - s * 0.45, y + s * 0.8);
      ctx.lineTo(x * W - s * 0.15, y + s * 1.15);
      ctx.lineTo(x * W + s * 0.2, y + s * 0.75);
      ctx.lineTo(x * W + s * 0.5, y + s * 1.0);
      ctx.lineTo(x * W + s, y + s * 1.1);
      ctx.closePath();
      ctx.fill();
    });
    peaks(horizonY, "#7f9bb5", [[0.05, horizonY - 60], [0.14, horizonY - 20], [0.22, horizonY - 80], [0.33, horizonY - 30], [0.5, horizonY - 75], [0.62, horizonY - 25], [0.74, horizonY - 70], [0.86, horizonY - 30], [0.95, horizonY - 65], [1, horizonY - 35]]);

    // far snowy shoreline
    ctx.fillStyle = "#eef4f6";
    ctx.fillRect(XL, horizonY - 6, XR - XL, iceY - horizonY + 6);

    // pine clusters along the shore
    const pine = (x, y, s, c) => {
      ctx.fillStyle = "#5a3d26";
      ctx.fillRect(x - s * 0.06, y - s * 0.1, s * 0.12, s * 0.2);
      ctx.fillStyle = c;
      for (let i = 0; i < 3; i++) {
        const yy = y - s * 0.1 - i * s * 0.28;
        const ww = s * (0.5 - i * 0.1);
        ctx.beginPath();
        ctx.moveTo(x, yy - s * 0.45);
        ctx.lineTo(x - ww, yy);
        ctx.lineTo(x + ww, yy);
        ctx.closePath();
        ctx.fill();
      }
    };
    const shoreY = horizonY + (iceY - horizonY) * 0.55;
    for (let i = -50; i < 90; i++) {
      const x = i * 53 + 20;
      const s = 34 + ((i * 37) % 22);
      pine(x, shoreY + ((((i * 13) % 10) + 10) % 10), s, ((i % 2) + 2) % 2 ? "#2f5d48" : "#244a39");
    }

    // frozen lake
    const ice = ctx.createLinearGradient(0, shoreY + 10, 0, H);
    ice.addColorStop(0, "#d7eaf4");
    ice.addColorStop(0.45, "#c3dfef");
    ice.addColorStop(1, "#a9cfe3");
    ctx.fillStyle = ice;
    ctx.fillRect(XL, shoreY + 8, XR - XL, H - shoreY + 3000);

    // snow dusting patches
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    for (let i = -30; i < 52; i++) {
      const x = i * 97 + 30;
      const y = shoreY + 20 + ((i * 53) % Math.max(20, H - shoreY - 40));
      ctx.beginPath();
      ctx.ellipse(x, y, 50 + (((i % 4) + 4) % 4) * 18, 6 + (((i % 3) + 3) % 3) * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // ice cracks
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1.5;
    const cracks = [[0.12, 0.55, 0.2, 0.62, 0.26, 0.58], [0.55, 0.8, 0.62, 0.74, 0.7, 0.79], [0.82, 0.5, 0.88, 0.56, 0.95, 0.52], [0.36, 0.9, 0.42, 0.86]];
    cracks.forEach((c) => {
      ctx.beginPath();
      ctx.moveTo(c[0] * W, shoreY + c[1] * (H - shoreY));
      for (let k = 2; k < c.length; k += 2) ctx.lineTo(c[k] * W, shoreY + c[k + 1] * (H - shoreY));
      ctx.stroke();
    });
  }

  // ---------- Ice hole ----------
  function drawIceHole(ctx, x, y, rx) {
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath(); ctx.ellipse(x, y + 2, rx * 1.35, rx * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    g.addColorStop(0, "#0b2233");
    g.addColorStop(0.8, "#143a52");
    g.addColorStop(1, "#2d5d78");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.32, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.32, 0, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke();
  }

  // ---------- Target rings (perspective ellipses painted on the ice) ----------
  const RING_COLORS = { outer: "#e8f1f7", middle: "#3d7fb5", inner: "#d9483b" };
  function drawRings(ctx, cx, cy, radii, squash, highlight) {
    const [r1, r2, r3] = radii; // inner, middle, outer edges in px
    const band = (r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * squash, 0, 0, Math.PI * 2); ctx.fill();
    };
    ctx.save();
    ctx.globalAlpha = 0.92;
    band(r3, "#f4f8fb");
    band(r3 * 0.985, "#4b86b4");
    band(r2, "#f4f8fb");
    band(r1, "#d9483b");
    ctx.restore();
    // painted ring outlines
    ctx.strokeStyle = "rgba(24,58,44,0.35)";
    ctx.lineWidth = 2;
    [r1, r2, r3].forEach((r) => { ctx.beginPath(); ctx.ellipse(cx, cy, r, r * squash, 0, 0, Math.PI * 2); ctx.stroke(); });
    if (highlight) {
      const map = { inner: [0, r1], middle: [r1, r2], outer: [r2, r3] };
      const b = map[highlight];
      if (b) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 214, 92, 0.95)";
        ctx.lineWidth = 6;
        const rm = (b[0] + b[1]) / 2 + (b[0] === 0 ? b[1] * 0.0 : 0);
        ctx.beginPath(); ctx.ellipse(cx, cy, rm, rm * squash, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
    // subtle icy sheen
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy, r3 * 0.9, r3 * 0.9 * squash, 0, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
  }

  // ---------- Woven / wire fish basket with a 3D rim ----------
  function basketGeom(cx, cy, R, hgt, squash) {
    return { cx, cy, R, hgt, rx: R, ry: R * squash, topY: cy - hgt };
  }
  function drawBasketBack(ctx, g) {
    // interior of the basket seen through the mouth
    ctx.fillStyle = "#3b2a1a";
    ctx.beginPath(); ctx.ellipse(g.cx, g.topY, g.rx * 0.86, g.ry * 0.86, 0, 0, Math.PI * 2); ctx.fill();
  }
  function drawBasket(ctx, g, glow) {
    const { cx, cy, rx, ry, topY } = g;
    ctx.save();
    // shadow
    ctx.fillStyle = "rgba(20,50,70,0.22)";
    ctx.beginPath(); ctx.ellipse(cx + 6, cy + 3, rx * 1.25, ry * 1.1, 0, 0, Math.PI * 2); ctx.fill();
    // body
    const body = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    body.addColorStop(0, "#8a6132");
    body.addColorStop(0.35, "#c79a58");
    body.addColorStop(0.7, "#a97b3e");
    body.addColorStop(1, "#6f4b25");
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(cx - rx, topY);
    ctx.lineTo(cx - rx * 0.9, cy);
    ctx.ellipse(cx, cy, rx * 0.9, ry * 0.9, 0, Math.PI, 0, true);
    ctx.lineTo(cx + rx, topY);
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();
    // weave lines
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(70,45,20,0.45)";
    ctx.lineWidth = 1.5;
    for (let i = -4; i <= 4; i++) {
      const x = cx + (i / 4) * rx * 0.95;
      ctx.beginPath(); ctx.moveTo(x, topY - ry); ctx.lineTo(x * 0.98 + cx * 0.02, cy + ry); ctx.stroke();
    }
    for (let k = 1; k <= 3; k++) {
      const y = topY + (cy - topY) * (k / 4);
      ctx.beginPath(); ctx.ellipse(cx, y, rx * 1.02, ry, 0, 0.05 * Math.PI, 0.95 * Math.PI); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,235,190,0.35)";
    for (let k = 1; k <= 3; k++) {
      const y = topY + (cy - topY) * (k / 4) + 2;
      ctx.beginPath(); ctx.ellipse(cx, y, rx * 1.02, ry, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }
    ctx.restore();
    // rim (3D): outer lip + inner opening
    ctx.fillStyle = "#d9b06a";
    ctx.beginPath(); ctx.ellipse(cx, topY, rx * 1.06, ry * 1.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a3f22";
    ctx.beginPath(); ctx.ellipse(cx, topY + 1, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2); ctx.fill();
    const inside = ctx.createLinearGradient(0, topY - ry, 0, topY + ry);
    inside.addColorStop(0, "#2a1c10");
    inside.addColorStop(1, "#4a3420");
    ctx.fillStyle = inside;
    ctx.beginPath(); ctx.ellipse(cx, topY + 2, rx * 0.78, ry * 0.76, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f0d49a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, topY, rx * 1.06, ry * 1.12, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    if (glow) {
      ctx.strokeStyle = "rgba(255, 214, 92, 0.95)";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(cx, topY, rx * 1.2, ry * 1.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  // Front lip of the basket, drawn over Fin when he is inside.
  function drawBasketFrontLip(ctx, g) {
    const { cx, rx, ry, topY } = g;
    ctx.save();
    ctx.strokeStyle = "#d9b06a";
    ctx.lineWidth = Math.max(4, ry * 0.42);
    ctx.beginPath(); ctx.ellipse(cx, topY, rx * 0.98, ry * 1.02, 0, 0.02 * Math.PI, 0.98 * Math.PI); ctx.stroke();
    ctx.strokeStyle = "#8a6132";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, topY + ry * 0.2, rx * 0.98, ry * 1.02, 0, 0.05 * Math.PI, 0.95 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  // ---------- Mike ----------
  // pose: "idle" | "windup" | "throw" | "cheer" | "shrug"
  function drawMike(ctx, x, y, s, pose, t, facing) {
    if (assets.mike) { ctx.drawImage(assets.mike, x - 60 * s, y - 190 * s, 120 * s, 190 * s); return; }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (facing || 1), s);
    const bob = pose === "idle" ? Math.sin(t * 2) * 1.5 : 0;
    ctx.translate(0, bob);
    // shadow
    ctx.fillStyle = "rgba(20,50,70,0.22)";
    ctx.beginPath(); ctx.ellipse(4, 2, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
    // legs
    ctx.fillStyle = "#2f3b4a";
    rr(ctx, -20, -52, 16, 52, 6); ctx.fill();
    rr(ctx, 5, -52, 16, 52, 6); ctx.fill();
    // boots
    ctx.fillStyle = "#4a3322";
    rr(ctx, -24, -10, 22, 11, 4); ctx.fill();
    rr(ctx, 3, -10, 24, 11, 4); ctx.fill();
    // parka
    const parka = ctx.createLinearGradient(-30, 0, 30, 0);
    parka.addColorStop(0, "#b5432c");
    parka.addColorStop(0.5, "#d9603f");
    parka.addColorStop(1, "#a3391f");
    ctx.fillStyle = parka;
    rr(ctx, -30, -118, 60, 72, 16); ctx.fill();
    // parka hem stripe
    ctx.fillStyle = "#f2c55c";
    ctx.fillRect(-28, -58, 56, 5);
    // zipper
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -116); ctx.lineTo(0, -52); ctx.stroke();

    // arms
    ctx.lineCap = "round";
    ctx.strokeStyle = "#c24d31";
    ctx.lineWidth = 14;
    let hand;
    if (pose === "throw") {
      ctx.beginPath(); ctx.moveTo(22, -104); ctx.quadraticCurveTo(44, -118, 56, -132); ctx.stroke();
      hand = [58, -134];
      ctx.beginPath(); ctx.moveTo(-22, -104); ctx.quadraticCurveTo(-36, -90, -34, -74); ctx.stroke();
    } else if (pose === "windup") {
      ctx.beginPath(); ctx.moveTo(22, -104); ctx.quadraticCurveTo(30, -84, 18, -70); ctx.stroke();
      hand = [16, -66];
      ctx.beginPath(); ctx.moveTo(-22, -104); ctx.quadraticCurveTo(-36, -90, -34, -74); ctx.stroke();
    } else if (pose === "cheer") {
      ctx.beginPath(); ctx.moveTo(22, -104); ctx.quadraticCurveTo(38, -124, 40, -146); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-22, -104); ctx.quadraticCurveTo(-38, -124, -40, -146); ctx.stroke();
      hand = null;
    } else {
      ctx.beginPath(); ctx.moveTo(22, -104); ctx.quadraticCurveTo(36, -86, 34, -70); ctx.stroke();
      hand = [34, -66];
      ctx.beginPath(); ctx.moveTo(-22, -104); ctx.quadraticCurveTo(-34, -88, -30, -72); ctx.stroke();
    }
    // mittens
    ctx.fillStyle = "#2b3a4a";
    if (hand) { ctx.beginPath(); ctx.arc(hand[0], hand[1], 8, 0, Math.PI * 2); ctx.fill(); }
    if (pose === "cheer") {
      ctx.beginPath(); ctx.arc(40, -148, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-40, -148, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(-30, -70, 8, 0, Math.PI * 2); ctx.fill();
    }

    // head
    ctx.fillStyle = "#f1c9a5";
    ctx.beginPath(); ctx.arc(2, -136, 19, 0, Math.PI * 2); ctx.fill();
    // beard
    ctx.fillStyle = "#6b4a32";
    ctx.beginPath(); ctx.arc(3, -131, 16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.fill();
    // eyes
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(8, -140, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(17, -140, 2.2, 0, Math.PI * 2); ctx.fill();
    // beanie
    ctx.fillStyle = "#1f4f6b";
    ctx.beginPath(); ctx.arc(2, -142, 20, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#e8eef2";
    rr(ctx, -19, -146, 42, 8, 4); ctx.fill();
    ctx.fillStyle = "#f2c55c";
    ctx.beginPath(); ctx.arc(2, -163, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return hand;
  }

  // ---------- Fin the Fish (matched to Fin from Fin's Fly Box) ----------
  // Look reference: Fin's Fly Box assets/fin-hero.png + fin-avatar.png (cropped from the
  // "Meet Fin the Fish" video): plump silver-blue body with a darker steel-blue back and
  // pale belly, fine scale texture, a tall spiky electric-blue dorsal crest, a bright blue
  // forked tail, blue side fins, black sunglasses, dark arched brows, a big grin, and a
  // shiny blue bow tie. Redrawn procedurally here so every reaction stays animated.
  // expr: "happy" | "scared" | "stunned" | "dizzy" | "smug" | "nervous" | "cheeky" | "laugh" | "proud"
  const FIN = {
    outline: "#1d3a52",
    back: "#5d7f9c",
    mid: "#9fb6c8",
    belly: "#eef3f7",
    scale: "rgba(38, 70, 98, 0.28)",
    crestDark: "#0b4fc4",
    crest: "#1570ee",
    crestLight: "#4cc3ff",
    finBlue: "#1f7fe0",
    finLight: "#6cc8ff",
    bow: "#1570d8",
    bowLight: "#4fb4ff",
    bowDark: "#0b4aa0",
    lens: "#16202a",
    frame: "#0b0f14",
    brow: "#163a5c"
  };

  function finCrest(ctx, L, t, sway) {
    // tall spiky crest from the forehead back toward the tail
    const base = [
      [0.27, -0.2], [0.2, -0.27], [0.1, -0.3], [0.0, -0.3], [-0.1, -0.28], [-0.19, -0.24], [-0.27, -0.18]
    ].map(([x, y]) => [x * L, y * L]);
    const heights = [0.2, 0.27, 0.28, 0.25, 0.21, 0.16];
    ctx.save();
    const g = ctx.createLinearGradient(0, -0.58 * L, 0, -0.2 * L);
    g.addColorStop(0, FIN.crestLight);
    g.addColorStop(0.45, FIN.crest);
    g.addColorStop(1, FIN.crestDark);
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(8, 50, 130, 0.55)";
    ctx.lineWidth = Math.max(0.8, L * 0.008);
    ctx.beginPath();
    ctx.moveTo(base[0][0], base[0][1]);
    for (let i = 0; i < base.length - 1; i++) {
      const [x0, y0] = base[i], [x1, y1] = base[i + 1];
      const h = heights[i] * L;
      const lean = -0.05 * L + Math.sin(t * 5 + i) * sway * L;
      // spike tip leans backward
      ctx.quadraticCurveTo(x0 - 0.01 * L, y0 - h * 0.55, (x0 + x1) / 2 - 0.035 * L + lean, (y0 + y1) / 2 - h);
      ctx.quadraticCurveTo(x1 + 0.005 * L, y1 - h * 0.45, x1, y1);
    }
    ctx.lineTo(base[0][0], base[0][1] + 0.04 * L);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // crest rays
    ctx.strokeStyle = "rgba(180, 230, 255, 0.55)";
    ctx.lineWidth = Math.max(0.6, L * 0.007);
    for (let i = 0; i < base.length - 1; i++) {
      const [x0, y0] = base[i];
      ctx.beginPath();
      ctx.moveTo(x0, y0 + 0.01 * L);
      ctx.lineTo(x0 - 0.03 * L, y0 - heights[i] * L * 0.8);
      ctx.stroke();
    }
    ctx.restore();
  }

  function finTail(ctx, L, wig) {
    ctx.save();
    ctx.translate(-0.36 * L, 0.0 * L);
    ctx.rotate(wig);
    const g = ctx.createLinearGradient(-0.3 * L, 0, 0, 0);
    g.addColorStop(0, FIN.crestLight);
    g.addColorStop(0.5, FIN.finBlue);
    g.addColorStop(1, "#1558b0");
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(10, 50, 110, 0.55)";
    ctx.lineWidth = Math.max(0.8, L * 0.009);
    ctx.beginPath();
    ctx.moveTo(0.04 * L, 0);
    ctx.bezierCurveTo(-0.08 * L, -0.06 * L, -0.16 * L, -0.2 * L, -0.27 * L, -0.31 * L);
    ctx.quadraticCurveTo(-0.25 * L, -0.2 * L, -0.2 * L, -0.1 * L);
    ctx.quadraticCurveTo(-0.17 * L, 0, -0.2 * L, 0.1 * L);
    ctx.quadraticCurveTo(-0.25 * L, 0.2 * L, -0.25 * L, 0.31 * L);
    ctx.bezierCurveTo(-0.15 * L, 0.21 * L, -0.07 * L, 0.07 * L, 0.04 * L, 0.02 * L);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(200, 240, 255, 0.55)";
    ctx.lineWidth = Math.max(0.6, L * 0.007);
    [[-0.24, -0.26], [-0.2, -0.12], [-0.2, 0.12], [-0.22, 0.26]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(x * 0.5 * L, y * 0.5 * L, x * L, y * L); ctx.stroke();
    });
    ctx.restore();
  }

  function finSideFin(ctx, L, x, y, rot, s, t, flutter) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot + Math.sin(t * 9) * flutter);
    ctx.scale(s, s);
    const g = ctx.createLinearGradient(0, 0, -0.2 * L, 0.1 * L);
    g.addColorStop(0, "#2a6fb8");
    g.addColorStop(1, FIN.finLight);
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(10, 50, 110, 0.45)";
    ctx.lineWidth = Math.max(0.7, L * 0.008);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-0.12 * L, 0.02 * L, -0.24 * L, 0.12 * L);
    ctx.quadraticCurveTo(-0.12 * L, 0.15 * L, -0.02 * L, 0.07 * L);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function bowTie(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const g = ctx.createLinearGradient(0, -10, 0, 10);
    g.addColorStop(0, FIN.bowLight);
    g.addColorStop(0.5, FIN.bow);
    g.addColorStop(1, FIN.bowDark);
    ctx.fillStyle = g;
    ctx.strokeStyle = "rgba(6, 40, 95, 0.6)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-2, 0); ctx.lineTo(-17, -10); ctx.quadraticCurveTo(-20, 0, -17, 10); ctx.closePath();
    ctx.moveTo(2, 0); ctx.lineTo(17, -10); ctx.quadraticCurveTo(20, 0, 17, 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = FIN.bow;
    rr(ctx, -4, -5, 8, 10, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(220, 245, 255, 0.7)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-14, -5); ctx.lineTo(-7, -2); ctx.stroke();
    ctx.restore();
  }

  function sunglasses(ctx, cx, cy, w, tilt, t) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt || 0);
    const lw = w * 0.44, lh = w * 0.36;
    // temples going back
    ctx.strokeStyle = FIN.frame;
    ctx.lineWidth = Math.max(1.5, w * 0.06);
    ctx.beginPath(); ctx.moveTo(-w * 0.5, -lh * 0.25); ctx.lineTo(-w * 0.78, -lh * 0.05); ctx.stroke();
    const lens = (x) => {
      ctx.beginPath();
      ctx.moveTo(x - lw / 2 + lw * 0.12, -lh / 2);
      ctx.lineTo(x + lw / 2 - lw * 0.1, -lh / 2);
      ctx.quadraticCurveTo(x + lw / 2, -lh / 2, x + lw / 2 - lw * 0.02, -lh * 0.1);
      ctx.quadraticCurveTo(x + lw / 2 - lw * 0.08, lh / 2, x, lh / 2);
      ctx.quadraticCurveTo(x - lw / 2 + lw * 0.06, lh / 2, x - lw / 2, lh * 0.05);
      ctx.quadraticCurveTo(x - lw / 2, -lh / 2, x - lw / 2 + lw * 0.12, -lh / 2);
      ctx.closePath();
    };
    [-w * 0.25, w * 0.27].forEach((x) => {
      const g = ctx.createLinearGradient(0, -lh / 2, 0, lh / 2);
      g.addColorStop(0, "#2c3a48");
      g.addColorStop(0.5, FIN.lens);
      g.addColorStop(1, "#070b10");
      lens(x);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = FIN.frame; ctx.lineWidth = Math.max(1.4, w * 0.055); ctx.stroke();
      // glossy reflection
      ctx.save(); lens(x); ctx.clip();
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = Math.max(1, w * 0.045);
      ctx.beginPath(); ctx.moveTo(x - lw * 0.25, lh * 0.45); ctx.lineTo(x + lw * 0.05, -lh * 0.45); ctx.stroke();
      ctx.strokeStyle = "rgba(120, 200, 255, 0.35)";
      ctx.beginPath(); ctx.moveTo(x - lw * 0.05, lh * 0.45); ctx.lineTo(x + lw * 0.25, -lh * 0.45); ctx.stroke();
      ctx.restore();
    });
    // bridge
    ctx.strokeStyle = FIN.frame; ctx.lineWidth = Math.max(1.4, w * 0.055);
    ctx.beginPath(); ctx.moveTo(-w * 0.25 + lw / 2, -lh * 0.25); ctx.quadraticCurveTo(w * 0.01, -lh * 0.45, w * 0.27 - lw / 2, -lh * 0.25); ctx.stroke();
    ctx.restore();
  }

  function finEyes(ctx, cx, cy, w, expr, t) {
    // bare eyes (used when the sunglasses are pushed up)
    const r = w * 0.2;
    [-w * 0.25, w * 0.27].forEach((dx, i) => {
      const x = cx + dx, y = cy;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(20, 45, 70, 0.6)"; ctx.lineWidth = Math.max(0.8, w * 0.025); ctx.stroke();
      const iris = ctx.createRadialGradient(x, y, r * 0.1, x, y, r * 0.62);
      iris.addColorStop(0, "#3aa0ff"); iris.addColorStop(1, "#0d4fa8");
      ctx.fillStyle = iris;
      ctx.beginPath(); ctx.arc(x + r * 0.12, y - r * 0.05, r * 0.62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#06101c";
      ctx.beginPath(); ctx.arc(x + r * 0.12, y - r * 0.05, r * 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(x - r * 0.12, y - r * 0.3, r * 0.2, 0, Math.PI * 2); ctx.fill();
    });
  }

  function finBrows(ctx, cx, cy, w, expr) {
    ctx.save();
    ctx.strokeStyle = FIN.brow;
    ctx.lineWidth = Math.max(1.6, w * 0.075);
    ctx.lineCap = "round";
    const brow = (x, lift, tilt) => {
      ctx.beginPath();
      ctx.moveTo(x - w * 0.17, cy + tilt - lift);
      ctx.quadraticCurveTo(x, cy - w * 0.1 - lift, x + w * 0.17, cy - tilt - lift);
      ctx.stroke();
    };
    if (expr === "scared" || expr === "stunned") { brow(cx - w * 0.25, w * 0.08, -w * 0.03); brow(cx + w * 0.27, w * 0.08, w * 0.03); }
    else if (expr === "nervous") { brow(cx - w * 0.25, w * 0.03, w * 0.06); brow(cx + w * 0.27, w * 0.03, -w * 0.06); }
    else if (expr === "cheeky") { brow(cx - w * 0.25, 0, 0); brow(cx + w * 0.27, w * 0.07, -w * 0.02); }
    else if (expr === "smug") { brow(cx - w * 0.25, -w * 0.02, -w * 0.02); brow(cx + w * 0.27, w * 0.02, 0); }
    else { brow(cx - w * 0.25, 0, 0); brow(cx + w * 0.27, 0, 0); }
    ctx.restore();
  }

  function finMouth(ctx, mx, my, w, expr) {
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const lw = Math.max(1.2, w * 0.045);
    if (expr === "scared") {
      // big open "WOOAAAH" mouth
      ctx.fillStyle = "#5a1a24";
      ctx.beginPath(); ctx.ellipse(mx + w * 0.05, my + w * 0.05, w * 0.2, w * 0.27, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(mx + w * 0.05, my - w * 0.12, w * 0.15, w * 0.07, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#e8788a";
      ctx.beginPath(); ctx.ellipse(mx + w * 0.06, my + w * 0.2, w * 0.11, w * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    } else if (expr === "stunned") {
      // annoyed/shocked: small open frown-ish "o" with a flat upper lip
      ctx.fillStyle = "#5a1a24";
      ctx.beginPath(); ctx.ellipse(mx, my + w * 0.04, w * 0.15, w * 0.17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(mx - w * 0.3, my - w * 0.2); ctx.quadraticCurveTo(mx, my - w * 0.1, mx + w * 0.3, my - w * 0.22); ctx.stroke();
    } else if (expr === "dizzy") {
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw * 1.2;
      ctx.beginPath();
      ctx.moveTo(mx - w * 0.3, my);
      ctx.quadraticCurveTo(mx - w * 0.15, my - w * 0.1, mx, my);
      ctx.quadraticCurveTo(mx + w * 0.15, my + w * 0.1, mx + w * 0.3, my - w * 0.02);
      ctx.stroke();
    } else if (expr === "laugh") {
      ctx.fillStyle = "#5a1a24";
      ctx.beginPath(); ctx.moveTo(mx - w * 0.36, my - w * 0.08); ctx.quadraticCurveTo(mx, my + w * 0.02, mx + w * 0.38, my - w * 0.12); ctx.quadraticCurveTo(mx + w * 0.05, my + w * 0.42, mx - w * 0.36, my - w * 0.08); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw; ctx.stroke();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(mx - w * 0.4, my - w * 0.12, w * 0.8, w * 0.13);
      ctx.fillStyle = "#e8788a"; ctx.beginPath(); ctx.ellipse(mx, my + w * 0.26, w * 0.18, w * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (expr === "nervous") {
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw * 1.2;
      ctx.beginPath();
      ctx.moveTo(mx - w * 0.28, my + w * 0.04);
      ctx.lineTo(mx - w * 0.14, my - w * 0.05);
      ctx.lineTo(mx, my + w * 0.05);
      ctx.lineTo(mx + w * 0.14, my - w * 0.05);
      ctx.lineTo(mx + w * 0.28, my + w * 0.03);
      ctx.stroke();
    } else {
      // signature big toothy grin (happy, smug, cheeky, proud)
      const skew = expr === "smug" ? -w * 0.06 : expr === "cheeky" ? -w * 0.04 : 0;
      ctx.fillStyle = "#5a1a24";
      ctx.beginPath();
      ctx.moveTo(mx - w * 0.4, my - w * 0.06);
      ctx.quadraticCurveTo(mx - w * 0.02, my + w * 0.08, mx + w * 0.4, my - w * 0.14 + skew);
      ctx.quadraticCurveTo(mx + w * 0.2, my + w * 0.36, mx - w * 0.18, my + w * 0.26);
      ctx.quadraticCurveTo(mx - w * 0.34, my + w * 0.14, mx - w * 0.4, my - w * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = FIN.outline; ctx.lineWidth = lw; ctx.stroke();
      ctx.save(); ctx.clip();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(mx - w * 0.42, my - w * 0.1); ctx.quadraticCurveTo(mx, my + w * 0.06, mx + w * 0.42, my - w * 0.18 + skew); ctx.lineTo(mx + w * 0.42, my + w * 0.04 + skew); ctx.quadraticCurveTo(mx, my + w * 0.2, mx - w * 0.42, my + w * 0.04); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(120,130,140,0.6)"; ctx.lineWidth = Math.max(0.6, w * 0.015);
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(mx + i * w * 0.12, my - w * 0.1); ctx.lineTo(mx + i * w * 0.12, my + w * 0.16); ctx.stroke(); }
      ctx.fillStyle = "#e8788a";
      ctx.beginPath(); ctx.ellipse(mx + w * 0.02, my + w * 0.28, w * 0.16, w * 0.08, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // smile crease at the corner
      ctx.strokeStyle = "rgba(29, 58, 82, 0.55)"; ctx.lineWidth = lw * 0.8;
      ctx.beginPath(); ctx.moveTo(mx + w * 0.4, my - w * 0.14 + skew); ctx.quadraticCurveTo(mx + w * 0.46, my - w * 0.2 + skew, mx + w * 0.44, my - w * 0.28 + skew); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFinFace(ctx, L, expr, t) {
    // face sits on the big rounded head at the right
    const w = L * 0.42; // face width unit
    const cx = L * 0.2, cy = -L * 0.07;
    finBrows(ctx, cx, cy - w * 0.5, w, expr);
    if (expr === "scared") {
      // shades pushed up onto the forehead, wide bare eyes
      finEyes(ctx, cx, cy, w, expr, t);
      sunglasses(ctx, cx - w * 0.02, cy - w * 0.62, w * 0.95, -0.12, t);
    } else if (expr === "dizzy") {
      sunglasses(ctx, cx, cy, w, 0.28 + Math.sin(t * 6) * 0.06, t);
    } else if (expr === "smug") {
      sunglasses(ctx, cx, cy + w * 0.06, w, 0, t);
    } else {
      sunglasses(ctx, cx, cy, w, 0, t);
    }
    finMouth(ctx, L * 0.27, L * 0.1, w, expr);
    if (expr === "nervous") {
      ctx.fillStyle = "#7cc4f0";
      ctx.beginPath(); ctx.ellipse(L * 0.1, -L * 0.2 + Math.sin(t * 3) * L * 0.01, L * 0.018, L * 0.03, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (expr === "proud") {
      ctx.fillStyle = "#ffe27a";
      star(ctx, L * 0.47, -L * 0.2, L * 0.035);
    }
  }

  function drawFin(ctx, x, y, len, rot, expr, t, opts) {
    opts = opts || {};
    if (assets.fin) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
      ctx.drawImage(assets.fin, -len / 2, -len / 4, len, len / 2);
      ctx.restore(); return;
    }
    const L = len;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    if (opts.flip) ctx.scale(-1, 1);
    const wig = opts.wiggle ? Math.sin(t * 22) * 0.22 : Math.sin(t * 3) * 0.04;
    const flutter = opts.wiggle ? 0.35 : 0.08;

    finTail(ctx, L, wig);
    finCrest(ctx, L, t, opts.wiggle ? 0.02 : 0.006);
    // far side fin (behind body)
    finSideFin(ctx, L, -0.02 * L, -0.02 * L, -0.5, 0.8, t + 1, flutter);

    // body: plump, big rounded head on the right, tapering to the tail on the left
    ctx.beginPath();
    ctx.moveTo(-0.38 * L, 0.0 * L);
    ctx.bezierCurveTo(-0.34 * L, -0.14 * L, -0.22 * L, -0.27 * L, -0.04 * L, -0.3 * L);
    ctx.bezierCurveTo(0.14 * L, -0.33 * L, 0.34 * L, -0.3 * L, 0.44 * L, -0.14 * L);
    ctx.bezierCurveTo(0.52 * L, -0.02 * L, 0.5 * L, 0.12 * L, 0.4 * L, 0.2 * L);
    ctx.bezierCurveTo(0.28 * L, 0.3 * L, 0.08 * L, 0.31 * L, -0.08 * L, 0.26 * L);
    ctx.bezierCurveTo(-0.24 * L, 0.2 * L, -0.34 * L, 0.12 * L, -0.38 * L, 0.0 * L);
    ctx.closePath();
    const body = ctx.createLinearGradient(0, -0.32 * L, 0, 0.3 * L);
    body.addColorStop(0, FIN.back);
    body.addColorStop(0.38, FIN.mid);
    body.addColorStop(0.7, "#d3dee6");
    body.addColorStop(1, FIN.belly);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 50, 80, 0.55)";
    ctx.lineWidth = Math.max(1, L * 0.012);
    ctx.stroke();

    // scales + belly shading, clipped to body
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = FIN.scale;
    ctx.lineWidth = Math.max(0.5, L * 0.006);
    const sr = L * 0.035;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 12; col++) {
        const sx = -0.36 * L + col * sr * 1.5 + (row % 2) * sr * 0.75;
        const sy = -0.28 * L + row * sr * 1.05;
        if (sx > 0.12 * L && sy < 0.02 * L) continue; // keep the face smooth
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    }
    // cheek highlight
    const cheek = ctx.createRadialGradient(0.33 * L, 0.02 * L, L * 0.02, 0.33 * L, 0.02 * L, L * 0.17);
    cheek.addColorStop(0, "rgba(255,255,255,0.55)");
    cheek.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = cheek;
    ctx.fillRect(0.1 * L, -0.2 * L, 0.42 * L, 0.45 * L);
    // back shading
    const backShade = ctx.createLinearGradient(0, -0.32 * L, 0, -0.12 * L);
    backShade.addColorStop(0, "rgba(25, 60, 95, 0.35)");
    backShade.addColorStop(1, "rgba(25, 60, 95, 0)");
    ctx.fillStyle = backShade;
    ctx.fillRect(-0.4 * L, -0.34 * L, 0.9 * L, 0.24 * L);
    ctx.restore();

    // lower fins
    finSideFin(ctx, L, -0.12 * L, 0.22 * L, 0.9, 0.7, t, flutter);
    finSideFin(ctx, L, 0.1 * L, 0.27 * L, 1.1, 0.55, t + 2, flutter);
    // near pectoral fin
    finSideFin(ctx, L, 0.08 * L, 0.04 * L, 0.35, 1.0, t, flutter);

    drawFinFace(ctx, L, expr, t);

    // bow tie at the throat/chest
    bowTie(ctx, 0.2 * L, 0.27 * L, L / 110);
    ctx.restore();
  }

  // Portrait for the reaction card: Fin's Fly Box style close-up (head, crest, shades, bow tie).
  function drawPortrait(ctx, W, H, expr, t) {
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.38, 5, W * 0.5, H * 0.5, W * 0.62);
    bg.addColorStop(0, "#bfe9fb");
    bg.addColorStop(0.55, "#5fb8e0");
    bg.addColorStop(1, "#1f7fb0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    // bubbles
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 1.5;
    [[0.14, 0.22, 5], [0.86, 0.3, 7], [0.8, 0.78, 4], [0.2, 0.8, 6], [0.1, 0.5, 3]].forEach(([bx, by, br], i) => {
      const yy = by * H - ((t * 12 + i * 17) % (H * 0.25));
      ctx.beginPath(); ctx.arc(bx * W, yy, br, 0, Math.PI * 2); ctx.stroke();
    });
    const bob = Math.sin(t * 3) * 3;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const shake = expr === "scared" ? Math.sin(t * 30) * 1.5 : 0;
    drawFin(ctx, W * 0.47 + shake, H * 0.6 + bob, W * 1.02, expr === "dizzy" ? Math.sin(t * 6) * 0.12 : -0.06, expr, t, { wiggle: expr === "scared" });
    ctx.restore();
    if (expr === "dizzy") {
      ctx.fillStyle = "#ffe27a";
      for (let i = 0; i < 3; i++) {
        const a = t * 4 + i * 2.1;
        star(ctx, W * 0.52 + Math.cos(a) * W * 0.3, H * 0.14 + Math.sin(a) * H * 0.05, 7);
      }
    }
  }
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr2 = i % 2 ? r * 0.45 : r;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }

  // ---------- Wind flag ----------
  function drawWindFlag(ctx, x, y, s, windMph, t) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#5a3d26";
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -90 * s); ctx.stroke();
    const dir = windMph >= 0 ? 1 : -1;
    const mag = Math.min(1, Math.abs(windMph) / 10);
    const len = (26 + mag * 40) * s;
    const wav = Math.sin(t * 8) * 4 * s * (0.3 + mag);
    ctx.fillStyle = Math.abs(windMph) < 0.5 ? "#d8dee2" : "#e2703f";
    ctx.beginPath();
    ctx.moveTo(0, -90 * s);
    ctx.quadraticCurveTo(dir * len * 0.5, -90 * s - 8 * s + wav, dir * len, -84 * s + wav);
    ctx.quadraticCurveTo(dir * len * 0.5, -76 * s - wav, 0, -68 * s);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---------- Speech bubble on canvas ----------
  function drawQuip(ctx, x, y, text, maxW) {
    ctx.save();
    ctx.font = "700 22px 'Segoe UI', system-ui, sans-serif";
    const w = Math.min(maxW || 360, ctx.measureText(text).width + 28);
    const h = 40;
    const bx = x - w / 2, by = y - h;
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.strokeStyle = "#183a2c";
    ctx.lineWidth = 2.5;
    rr(ctx, bx, by, w, h, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 8, by + h - 1); ctx.lineTo(x, by + h + 12); ctx.lineTo(x + 8, by + h - 1);
    ctx.fillStyle = "rgba(255,255,255,0.96)"; ctx.fill();
    ctx.fillStyle = "#183a2c";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, x, by + h / 2 + 1, w - 16);
    ctx.restore();
  }

  window.IceArt = { assets, loadImage, drawBackdrop, drawIceHole, drawRings, basketGeom, drawBasketBack, drawBasket, drawBasketFrontLip, drawMike, drawFin, drawPortrait, drawWindFlag, drawQuip, rr };

  // ======================= v2 art: obstacles, wildlife bandits =======================
  // Obstacles are drawn in screen space; the game passes the projected box.
  function drawShanty(ctx, x0, x1, baseY, topY, snowy) {
    const w = x1 - x0, h = baseY - topY, cx = (x0 + x1) / 2;
    ctx.save();
    ctx.fillStyle = "rgba(20,50,70,0.18)";
    ctx.beginPath(); ctx.ellipse(cx, baseY + 4, w * 0.66, 7, 0, 0, Math.PI * 2); ctx.fill();
    if (snowy) {
      // Drifted snowbank: a long, wind-packed ridge. Low skirt spreading onto the ice,
      // a smooth windward slope, an off-center rounded crest with a curled lip, and a
      // steeper shadowed lee face. Height still matches the collision top.
      const L = x0 - w * 0.75, R = x1 + w * 0.55;
      const crestX = cx + w * 0.18, crestY = topY + h * 0.01;
      ctx.fillStyle = "rgba(20,50,70,0.14)";
      ctx.beginPath(); ctx.ellipse((L + R) / 2, baseY + 4, (R - L) * 0.52, 6, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createLinearGradient(0, topY, 0, baseY);
      g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, "#f2f7fa"); g.addColorStop(1, "#d3e3ee");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(L, baseY);
      ctx.quadraticCurveTo(L + w * 0.25, baseY - h * 0.08, x0 - w * 0.25, baseY - h * 0.2);
      ctx.bezierCurveTo(x0 + w * 0.05, baseY - h * 0.42, cx - w * 0.2, crestY + h * 0.2, crestX - w * 0.1, crestY + h * 0.03);
      ctx.quadraticCurveTo(crestX + w * 0.04, crestY - h * 0.03, crestX + w * 0.16, crestY + h * 0.06);
      // curled cornice lip
      ctx.quadraticCurveTo(crestX + w * 0.3, crestY + h * 0.1, crestX + w * 0.24, crestY + h * 0.2);
      // steep lee face
      ctx.bezierCurveTo(x1 + w * 0.12, crestY + h * 0.42, x1 + w * 0.02, baseY - h * 0.28, x1 + w * 0.18, baseY - h * 0.1);
      ctx.quadraticCurveTo(R - w * 0.12, baseY - h * 0.03, R, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(105,145,175,0.6)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.clip();
      // blue shadow on the lee side
      ctx.fillStyle = "rgba(120,162,194,0.4)";
      ctx.beginPath();
      ctx.moveTo(crestX + w * 0.18, crestY + h * 0.1);
      ctx.bezierCurveTo(x1 + w * 0.14, crestY + h * 0.42, x1 + w * 0.08, baseY - h * 0.22, R, baseY);
      ctx.lineTo(cx + w * 0.42, baseY);
      ctx.bezierCurveTo(cx + w * 0.46, baseY - h * 0.4, crestX + w * 0.3, crestY + h * 0.45, crestX + w * 0.18, crestY + h * 0.1);
      ctx.closePath(); ctx.fill();
      // wind-carved ridges running along the windward slope
      ctx.strokeStyle = "rgba(135,175,205,0.6)"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(L + w * 0.3, baseY - h * 0.1); ctx.quadraticCurveTo(x0 + w * 0.1, baseY - h * 0.2, cx - w * 0.05, baseY - h * 0.16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0 - w * 0.2, baseY - h * 0.3); ctx.quadraticCurveTo(cx - w * 0.25, baseY - h * 0.42, cx + w * 0.05, baseY - h * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - w * 0.2, crestY + h * 0.3); ctx.quadraticCurveTo(cx, crestY + h * 0.24, cx + w * 0.2, crestY + h * 0.28); ctx.stroke();
      ctx.restore();
      // sparkle on the crest
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      const sx = crestX - w * 0.22, sy = crestY + h * 0.16;
      ctx.beginPath(); ctx.moveTo(sx, sy - 4); ctx.lineTo(sx + 1.5, sy - 1.5); ctx.lineTo(sx + 4, sy); ctx.lineTo(sx + 1.5, sy + 1.5); ctx.lineTo(sx, sy + 4); ctx.lineTo(sx - 1.5, sy + 1.5); ctx.lineTo(sx - 4, sy); ctx.lineTo(sx - 1.5, sy - 1.5); ctx.closePath(); ctx.fill();
      ctx.restore();
      return;
    }
    // ice shanty: plank walls, door, window, snowy pitched roof, chimney
    const wallTop = topY + h * 0.34;
    const wall = ctx.createLinearGradient(x0, 0, x1, 0);
    wall.addColorStop(0, "#b5763f"); wall.addColorStop(0.5, "#cc8d50"); wall.addColorStop(1, "#8d5a2e");
    ctx.fillStyle = wall;
    ctx.fillRect(x0, wallTop, w, baseY - wallTop);
    ctx.strokeStyle = "rgba(60,35,15,0.55)"; ctx.lineWidth = 2; ctx.strokeRect(x0, wallTop, w, baseY - wallTop);
    ctx.strokeStyle = "rgba(70,40,15,0.3)"; ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { const xx = x0 + w * i / 4; ctx.beginPath(); ctx.moveTo(xx, wallTop + 2); ctx.lineTo(xx, baseY - 1); ctx.stroke(); }
    // door
    ctx.fillStyle = "#5e3a1c";
    rr(ctx, cx - w * 0.15, baseY - h * 0.46, w * 0.3, h * 0.46, 3); ctx.fill();
    ctx.fillStyle = "#f2c55c"; ctx.beginPath(); ctx.arc(cx + w * 0.09, baseY - h * 0.23, 2.2, 0, Math.PI * 2); ctx.fill();
    // window
    ctx.fillStyle = "#bfe3f5"; ctx.fillRect(x0 + w * 0.07, wallTop + h * 0.07, w * 0.18, h * 0.15);
    ctx.strokeStyle = "#5e3a1c"; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + w * 0.07, wallTop + h * 0.07, w * 0.18, h * 0.15);
    // chimney
    ctx.fillStyle = "#4a4a4a"; ctx.fillRect(x1 - w * 0.24, topY + h * 0.02, w * 0.09, h * 0.22);
    // roof
    ctx.fillStyle = "#3b4a55";
    ctx.beginPath(); ctx.moveTo(x0 - w * 0.12, wallTop + 3); ctx.lineTo(cx, topY + h * 0.06); ctx.lineTo(x1 + w * 0.12, wallTop + 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x0 - w * 0.14, wallTop + 4);
    ctx.lineTo(cx, topY);
    ctx.lineTo(x1 + w * 0.14, wallTop + 4);
    ctx.quadraticCurveTo(cx + w * 0.25, wallTop - h * 0.06, cx, wallTop - h * 0.02);
    ctx.quadraticCurveTo(cx - w * 0.25, wallTop - h * 0.08, x0 - w * 0.14, wallTop + 4);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawOverhang(ctx, x0, x1, underY, topY, type, t, iceY) {
    const w = x1 - x0;
    ctx.save();
    if (type === "awning") {
      // ice-fishing awning hung high: striped canopy with scalloped edge, ropes up to the sky, thin poles down
      const canopyH = 30;
      const top = underY - canopyH;
      if (iceY) {
        ctx.strokeStyle = "rgba(90,61,38,0.75)"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x0 + 4, underY); ctx.lineTo(x0 + 4, iceY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1 - 4, underY); ctx.lineTo(x1 - 4, iceY); ctx.stroke();
      }
      ctx.strokeStyle = "#6b4a2b"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + 2, top); ctx.lineTo(x0 - 30, top - 140); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1 - 2, top); ctx.lineTo(x1 + 30, top - 140); ctx.stroke();
      const stripes = 7, L = x0 - 10, R = x1 + 10, sw = (R - L) / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 ? "#f7f1e3" : "#c95224";
        ctx.fillRect(L + sw * i, top, sw + 0.5, canopyH - 8);
        ctx.beginPath(); ctx.moveTo(L + sw * i, top + canopyH - 8); ctx.lineTo(L + sw * (i + 1), top + canopyH - 8); ctx.lineTo(L + sw * i + sw / 2, underY); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "rgba(60,35,15,0.45)"; ctx.lineWidth = 1.5;
      ctx.strokeRect(L, top, R - L, canopyH - 8);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(L - 2, top + 1); ctx.quadraticCurveTo((L + R) / 2, top - 12, R + 2, top + 1); ctx.lineTo(R + 2, top + 6); ctx.quadraticCurveTo((L + R) / 2, top - 5, L - 2, top + 6); ctx.closePath(); ctx.fill();
    } else {
      const sway = Math.sin(t * 1.3) * 2;
      const trunkX = x1 + w * 0.42;
      // snowy pine standing behind, branch reaching left over the ice
      ctx.fillStyle = "#5a3d26";
      // trunk stops at the snowy shoreline (back plane), so it never looks like a post on the ice
      const trunkBottom = iceY ? iceY - (iceY - 250) * 0.5 : underY + 20;
      ctx.fillRect(trunkX - 8, underY - 150, 16, Math.max(40, trunkBottom - (underY - 150)));
      for (let i = 0; i < 4; i++) {
        const yy = underY - 150 + i * 30;
        const ww = 34 + i * 12;
        ctx.fillStyle = i % 2 ? "#2f5d48" : "#244a39";
        ctx.beginPath(); ctx.moveTo(trunkX, yy - 34); ctx.lineTo(trunkX - ww, yy + 14); ctx.lineTo(trunkX + ww, yy + 14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath(); ctx.moveTo(trunkX, yy - 34); ctx.lineTo(trunkX - ww * 0.45, yy - 8); ctx.lineTo(trunkX - ww * 0.15, yy - 12); ctx.lineTo(trunkX + ww * 0.1, yy - 6); ctx.lineTo(trunkX + ww * 0.4, yy - 10); ctx.lineTo(trunkX + ww * 0.5, yy - 4); ctx.closePath(); ctx.fill();
      }
      // branch limb
      const limbY = underY - 30 + sway;
      ctx.strokeStyle = "#5a3d26"; ctx.lineWidth = 8; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(trunkX, limbY - 6); ctx.quadraticCurveTo((x0 + trunkX) / 2, limbY - 14, x0 - 2, limbY + 2); ctx.stroke();
      // needle clusters hanging down to the underside (collision) line
      const n = 8;
      for (let i = 0; i < n; i++) {
        const bx = x0 + 8 + (trunkX - x0 - 22) * i / (n - 1);
        const by = limbY + 4;
        ctx.fillStyle = i % 2 ? "#2f5d48" : "#27513f";
        ctx.beginPath();
        ctx.moveTo(bx - 15, by - 4);
        ctx.lineTo(bx + 15, by - 4);
        ctx.lineTo(bx + 7, by + 14);
        ctx.lineTo(bx + 1, underY + sway * 0.4);
        ctx.lineTo(bx - 6, by + 13);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath(); ctx.ellipse(bx, by - 4, 12, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  // Wolf / black bear bandit. (x, y) = feet. facing: -1 looks left, 1 looks right.
  function drawBandit(ctx, kind, x, y, s, facing, pose, t, carrying) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * (facing || 1), s);
    const run = pose === "run" || pose === "flee";
    const gait = run ? Math.sin(t * 18) : Math.sin(t * 4) * 0.35;
    ctx.fillStyle = "rgba(20,50,70,0.2)";
    ctx.beginPath(); ctx.ellipse(0, 3, kind === "bear" ? 60 : 54, 8, 0, 0, Math.PI * 2); ctx.fill();
    const outline = "rgba(20,24,28,0.55)";
    if (kind === "bear") {
      const fur = "#2a211c", fur2 = "#3b2f27", muz = "#7a5a3e";
      ctx.fillStyle = fur;
      [[-32, 1], [-20, -1], [20, -1], [33, 1]].forEach(([lx, ph]) => {
        const sw = gait * 11 * ph;
        rr(ctx, lx - 8 + sw * 0.6, -32, 16, 33, 6); ctx.fill();
        ctx.fillStyle = "#1a1512"; rr(ctx, lx - 9 + sw, -5, 18, 6, 3); ctx.fill(); ctx.fillStyle = fur;
      });
      // body
      ctx.fillStyle = fur2;
      ctx.beginPath(); ctx.ellipse(-4, -52, 50, 29, -0.03, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
      // rump + shoulder hump
      ctx.fillStyle = fur;
      ctx.beginPath(); ctx.ellipse(-40, -56, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fur2;
      ctx.beginPath(); ctx.ellipse(18, -72, 22, 13, -0.1, 0, Math.PI * 2); ctx.fill();
      // head
      const lift = pose === "alert" ? -8 : 0;
      ctx.fillStyle = fur2;
      ctx.beginPath(); ctx.arc(34, -84 + lift, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(56, -86 + lift, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a3a2e";
      ctx.beginPath(); ctx.arc(34, -84 + lift, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(56, -86 + lift, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fur2;
      ctx.beginPath(); ctx.ellipse(46, -70 + lift, 22, 19, 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = muz;
      ctx.beginPath(); ctx.ellipse(66, -64 + lift, 13, 9, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#120e0b";
      ctx.beginPath(); ctx.ellipse(76, -67 + lift, 4.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#120e0b"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(70, -60 + lift); ctx.quadraticCurveTo(64, -57 + lift, 58, -60 + lift); ctx.stroke();
      ctx.fillStyle = "#f3d38a"; ctx.beginPath(); ctx.arc(54, -75 + lift, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(55, -75 + lift, 1.7, 0, Math.PI * 2); ctx.fill();
      if (run) { // open mouth
        ctx.fillStyle = "#5a1f1f"; ctx.beginPath(); ctx.ellipse(66, -56 + lift, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Timber wolf in profile, facing +x. Drawn facing left by default view is fine either way.
      const fur = "#8d939a", dark = "#5a6168", darker = "#3a4046", light = "#ececea", cream = "#d8d2c4";
      const lift = pose === "alert" ? -6 : 0;
      const running = pose === "run" || pose === "flee";
      const sw = running ? Math.sin(t * 18) : Math.sin(t * 3) * 0.25;

      // bushy tail: thick, carried low behind, dark tip
      ctx.save();
      ctx.translate(-38, -50);
      ctx.rotate((running ? -0.15 : 0.35) + sw * 0.06);
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(6, -9);
      ctx.bezierCurveTo(-10, -16, -30, -12, -42, 2);
      ctx.bezierCurveTo(-52, 14, -46, 26, -36, 22);
      ctx.bezierCurveTo(-24, 16, -10, 10, 6, 9);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(4, -6);
      ctx.bezierCurveTo(-10, -11, -26, -7, -36, 4);
      ctx.bezierCurveTo(-30, 12, -14, 8, 4, 5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#262a2e";
      ctx.beginPath(); ctx.ellipse(-42, 14, 7, 6, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // legs — far pair first (darker), slim with a hock angle
      const leg = (lx, ph, far, back) => {
        const k = sw * (running ? 12 : 3) * ph;
        ctx.fillStyle = far ? dark : fur;
        ctx.strokeStyle = far ? dark : fur;
        ctx.lineWidth = 6.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
        ctx.beginPath();
        if (back) {
          ctx.moveTo(lx, -46);
          ctx.lineTo(lx + 5 - k * 0.4, -26);   // stifle forward
          ctx.lineTo(lx - 1 + k, -3);          // hock back
        } else {
          ctx.moveTo(lx, -44);
          ctx.lineTo(lx - 2 + k * 0.3, -22);
          ctx.lineTo(lx + 1 + k, -3);
        }
        ctx.stroke();
        ctx.fillStyle = darker;
        ctx.beginPath(); ctx.ellipse(lx + (back ? -1 : 1) + k + 1.5, -2, 5.5, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      };
      leg(-30, -1, true, true);
      leg(17, 1, true, false);
      leg(-24, 1, false, true);
      leg(23, -1, false, false);

      // body: long and lean, level back, deep chest, tucked belly
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(-42, -52);
      ctx.bezierCurveTo(-42, -66, -24, -68, -6, -67);
      ctx.bezierCurveTo(10, -66, 22, -66, 30, -60);
      ctx.bezierCurveTo(36, -54, 34, -40, 26, -36);   // chest front
      ctx.bezierCurveTo(18, -44, 8, -46, -2, -45);    // tucked belly
      ctx.bezierCurveTo(-16, -44, -28, -40, -36, -42);
      ctx.bezierCurveTo(-44, -44, -45, -48, -42, -52);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 2; ctx.stroke();
      // dark saddle
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(-40, -56);
      ctx.bezierCurveTo(-34, -66, -16, -68, 0, -67);
      ctx.bezierCurveTo(12, -66, 22, -65, 28, -61);
      ctx.bezierCurveTo(12, -62, -12, -60, -30, -55);
      ctx.closePath(); ctx.fill();
      // pale underside
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(-32, -43);
      ctx.bezierCurveTo(-16, -41, 4, -44, 20, -40);
      ctx.bezierCurveTo(8, -47, -16, -47, -32, -43);
      ctx.closePath(); ctx.fill();

      // neck, sloping up from shoulders to head (head carried forward, slightly low)
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(18, -64);
      ctx.bezierCurveTo(26, -72, 34, -78 + lift, 42, -80 + lift);
      ctx.lineTo(54, -66 + lift);
      ctx.bezierCurveTo(46, -54, 38, -44, 28, -38);
      ctx.closePath(); ctx.fill();
      // cream throat/chest ruff
      ctx.fillStyle = cream;
      ctx.beginPath();
      ctx.moveTo(30, -60 + lift * 0.5);
      ctx.bezierCurveTo(34, -50, 36, -42, 28, -36);
      ctx.bezierCurveTo(24, -42, 24, -52, 26, -58);
      ctx.closePath(); ctx.fill();

      // head
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(36, -80 + lift);
      ctx.bezierCurveTo(40, -89 + lift, 54, -90 + lift, 60, -83 + lift);
      ctx.lineTo(62, -72 + lift);
      ctx.bezierCurveTo(54, -66 + lift, 42, -66 + lift, 36, -72 + lift);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 1.8; ctx.stroke();
      // cheek ruff
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.moveTo(40, -72 + lift); ctx.lineTo(36, -62 + lift); ctx.lineTo(48, -67 + lift); ctx.closePath(); ctx.fill();

      // short, triangular ears
      ctx.fillStyle = dark;
      ctx.beginPath(); ctx.moveTo(39, -85 + lift); ctx.lineTo(40, -97 + lift); ctx.lineTo(48, -87 + lift); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(49, -87 + lift); ctx.lineTo(54, -98 + lift); ctx.lineTo(59, -85 + lift); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c7a58e";
      ctx.beginPath(); ctx.moveTo(41, -87 + lift); ctx.lineTo(41.5, -93 + lift); ctx.lineTo(46, -88 + lift); ctx.closePath(); ctx.fill();

      // long muzzle
      ctx.fillStyle = fur;
      ctx.beginPath();
      ctx.moveTo(56, -83 + lift);
      ctx.lineTo(82, -76 + lift);
      ctx.quadraticCurveTo(87, -73.5 + lift, 82, -71 + lift);
      ctx.lineTo(58, -69 + lift);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = outline; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = light;
      ctx.beginPath(); ctx.moveTo(62, -72 + lift); ctx.lineTo(82, -71 + lift); ctx.lineTo(62, -68 + lift); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#12100e";
      ctx.beginPath(); ctx.ellipse(84, -74 + lift, 3.6, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = darker; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(68, -69.5 + lift); ctx.lineTo(80, -70 + lift); ctx.stroke();
      if (running) { ctx.fillStyle = "#5a1f1f"; ctx.beginPath(); ctx.moveTo(66, -69 + lift); ctx.lineTo(80, -69 + lift); ctx.lineTo(68, -63 + lift); ctx.closePath(); ctx.fill(); }
      // amber eye, slanted
      ctx.fillStyle = "#f0b23c";
      ctx.beginPath(); ctx.ellipse(54, -79 + lift, 3.4, 2.2, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(55, -79 + lift, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = darker; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(49, -83 + lift); ctx.lineTo(58, -81 + lift); ctx.stroke();
    }
    ctx.restore();
  }

  function drawAlertBadge(ctx, x, y, text, color, pulse) {
    ctx.save();
    const r = 17 + (pulse || 0) * 3;
    ctx.fillStyle = color || "#c95224";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "900 24px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text || "!", x, y + 1);
    ctx.restore();
  }

  function drawTag(ctx, x, y, text, fill, ink) {
    ctx.save();
    ctx.font = "800 17px 'Segoe UI', system-ui, sans-serif";
    const w = ctx.measureText(text).width + 20;
    ctx.fillStyle = fill || "rgba(255,255,255,0.94)";
    ctx.strokeStyle = "#183a2c"; ctx.lineWidth = 2;
    rr(ctx, x - w / 2, y - 14, w, 28, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = ink || "#183a2c";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 1);
    ctx.restore();
    return w;
  }

  Object.assign(window.IceArt, { drawShanty, drawOverhang, drawBandit, drawAlertBadge, drawTag });

})();

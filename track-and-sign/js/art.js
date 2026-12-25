/* Track & Sign — Placeholder illustrations (SVG) + photo fallback wrapper
 * Clean placeholder track / scat / sign / plant illustrations with diagnostic features.
 * renderFigure() shows a realistic <img> automatically once a photo URL is set in the
 * region's "photos" catalog (data/colorado-rockies.js).
 * Copyright (c) 2026 Flippin Fin Adventures. All Rights Reserved.
 */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var PRINT = "#3a2c1e";
  var PRINT2 = "#4a3826";
  var CLAW = "#1f160e";

  function bg(kind, substrate) {
    var defs = {
      mud:   ['#6b5138', '#5a422c', '#7a5d40'],
      dust:  ['#b79b72', '#a98c63', '#c7ac84'],
      snow:  ['#e8eef3', '#d6e1ea', '#f6f9fb'],
      sand:  ['#c9b38a', '#b8a077', '#d8c49d'],
      bark:  ['#d9d3c3', '#c9c2b0', '#e6e1d4'],
      leaf:  ['#cdbf9a', '#bdae86', '#dccfae'],
      grass: ['#8d9a62', '#7b8953', '#9daa70']
    };
    var c = defs[substrate] || defs.dust;
    var speck = "";
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 70; i++) {
      var x = (rnd() * 400).toFixed(1), y = (rnd() * 300).toFixed(1), r = (0.8 + rnd() * 2.4).toFixed(1);
      speck += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (i % 2 ? c[1] : c[2]) + '" opacity="0.7"/>';
    }
    var extra = "";
    if (substrate === "snow") {
      extra = '<path d="M0 250 Q100 235 200 252 T400 246 V300 H0Z" fill="#dbe6ef" opacity="0.7"/>';
    }
    return '<rect width="400" height="300" fill="' + c[0] + '"/>' + speck + extra;
  }

  function toe(cx, cy, rx, ry, rot) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (rot || 0) + ' ' + cx + ' ' + cy + ')" fill="' + PRINT + '"/>';
  }
  function claw(x, y, rot) {
    return '<path d="M' + (x - 3) + ' ' + (y + 6) + ' L' + x + ' ' + (y - 6) + ' L' + (x + 3) + ' ' + (y + 6) + ' Z" transform="rotate(' + (rot || 0) + ' ' + x + ' ' + y + ')" fill="' + CLAW + '"/>';
  }

  /* ---------------- TRACKS ---------------- */
  var tracks = {
    "black-bear": function () {
      var s = '<g transform="translate(200 160)">';
      // wide human-like heel/sole pad
      s += '<path d="M-62 10 C-70 -30 -40 -52 0 -50 C42 -52 70 -28 62 12 C58 52 34 78 0 80 C-36 78 -58 52 -62 10 Z" fill="' + PRINT + '"/>';
      s += '<path d="M-40 20 C-30 0 30 0 40 22 C30 40 -30 40 -40 20Z" fill="' + PRINT2 + '" opacity="0.6"/>';
      // 5 toes in an arc
      var toes = [[-66, -62, -30], [-36, -86, -14], [0, -96, 0], [36, -86, 14], [66, -62, 30]];
      toes.forEach(function (t) { s += toe(t[0], t[1], 13, 17, t[2]); });
      var claws = [[-74, -90, -30], [-41, -116, -14], [0, -128, 0], [41, -116, 14], [74, -90, 30]];
      claws.forEach(function (t) { s += claw(t[0], t[1], t[2]); });
      s += '</g>';
      return { svg: s, substrate: "mud" };
    },
    "mountain-lion": function () {
      var s = '<g transform="translate(200 150)">';
      // 4 toes in an arc; leading toe slightly offset (asymmetry)
      s += toe(-58, -34, 18, 23, -28);
      s += toe(-24, -72, 18, 24, -8);
      s += toe(18, -76, 18, 24, 6);
      s += toe(54, -50, 17, 22, 26);
      // heel pad: front edge (top) has 2 lobes, rear edge (bottom) has 3 lobes
      s += '<path d="M-56 22 C-58 2 -46 -10 -34 -6 C-22 -18 -8 -18 0 -8 C8 -18 24 -18 34 -6 C48 -10 58 2 56 22 ' +
           'C56 36 50 42 44 40 C40 58 24 60 18 46 C10 62 -10 62 -18 46 C-24 60 -40 58 -44 40 C-50 42 -56 36 -56 22 Z" fill="' + PRINT + '"/>';
      s += '</g>';
      return { svg: s, substrate: "dust" };
    },
    "elk": function () {
      var s = '<g transform="translate(200 150)">';
      s += '<path d="M-7 -70 C-44 -78 -74 -46 -72 0 C-70 46 -44 76 -16 76 C-7 76 -5 64 -7 48 Z" fill="' + PRINT + '"/>';
      s += '<path d="M7 -70 C44 -78 74 -46 72 0 C70 46 44 76 16 76 C7 76 5 64 7 48 Z" fill="' + PRINT + '"/>';
      s += '<ellipse cx="-32" cy="100" rx="11" ry="8" fill="' + PRINT2 + '"/>';
      s += '<ellipse cx="32" cy="100" rx="11" ry="8" fill="' + PRINT2 + '"/>';
      s += '</g>';
      return { svg: s, substrate: "mud" };
    },
    "mule-deer": function () {
      var s = '<g transform="translate(200 150)">';
      s += '<path d="M-4 -100 C-10 -80 -44 -62 -46 -10 C-48 40 -26 78 -6 96 C-2 80 -3 40 -4 0 Z" fill="' + PRINT + '"/>';
      s += '<path d="M4 -100 C10 -80 44 -62 46 -10 C48 40 26 78 6 96 C2 80 3 40 4 0 Z" fill="' + PRINT + '"/>';
      s += '</g>';
      return { svg: s, substrate: "dust" };
    },
    "coyote": function () {
      var s = '<g transform="translate(200 150)">';
      // triangular heel pad
      s += '<path d="M0 78 C-30 78 -44 56 -40 36 C-36 18 -18 14 0 20 C18 14 36 18 40 36 C44 56 30 78 0 78 Z" fill="' + PRINT + '"/>';
      s += toe(-44, -18, 14, 24, -18);
      s += toe(-17, -52, 14, 26, -5);
      s += toe(17, -52, 14, 26, 5);
      s += toe(44, -18, 14, 24, 18);
      s += claw(-50, -52, -18);
      s += claw(-19, -90, -5);
      s += claw(19, -90, 5);
      s += claw(50, -52, 18);
      // X negative space guide
      s += '<path d="M-30 -4 L30 30 M30 -4 L-30 30" stroke="#f3e3b8" stroke-width="2.5" stroke-dasharray="5 5" opacity="0.75"/>';
      s += '</g>';
      return { svg: s, substrate: "mud" };
    },
    "moose": function () {
      var s = '<g transform="translate(200 150)">';
      s += '<path d="M-5 -125 C-26 -118 -50 -80 -50 -10 C-50 60 -30 112 -10 124 C-4 112 -4 60 -5 0 Z" fill="' + PRINT + '"/>';
      s += '<path d="M5 -125 C26 -118 50 -80 50 -10 C50 60 30 112 10 124 C4 112 4 60 5 0 Z" fill="' + PRINT + '"/>';
      s += '<ellipse cx="-30" cy="140" rx="12" ry="9" transform="rotate(-20 -30 140)" fill="' + PRINT2 + '"/>';
      s += '<ellipse cx="30" cy="140" rx="12" ry="9" transform="rotate(20 30 140)" fill="' + PRINT2 + '"/>';
      s += '</g>';
      return { svg: s, substrate: "mud" };
    },
    "red-fox": function () {
      var s = '<g transform="translate(200 150) scale(0.86)">';
      // furry bar-shaped heel pad
      s += '<path d="M-40 50 Q0 36 40 50 Q44 64 30 68 Q0 60 -30 68 Q-44 64 -40 50 Z" fill="' + PRINT + '"/>';
      s += '<path d="M-36 40 Q0 30 36 40" stroke="#cdbf9a" stroke-width="5" opacity="0.45" fill="none"/>';
      s += toe(-40, -16, 12, 22, -18);
      s += toe(-15, -50, 12, 24, -5);
      s += toe(15, -50, 12, 24, 5);
      s += toe(40, -16, 12, 22, 18);
      s += claw(-45, -48, -18);
      s += claw(-17, -86, -5);
      s += claw(17, -86, 5);
      s += claw(45, -48, 18);
      s += '</g>';
      return { svg: s, substrate: "snow" };
    },
    "snowshoe-hare": function () {
      // direction of travel = up. Big hind feet land AHEAD (top), small front feet behind (bottom).
      var s = '<g>';
      function hind(x, y, rot) {
        return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
          '<path d="M0 -62 C-16 -60 -26 -30 -24 10 C-22 44 -12 60 0 60 C12 60 22 44 24 10 C26 -30 16 -60 0 -62 Z" fill="' + PRINT + '"/>' +
          '<path d="M-12 -30 L-14 40 M0 -40 L0 46 M12 -30 L14 40" stroke="' + PRINT2 + '" stroke-width="2" opacity="0.7"/></g>';
      }
      function front(x, y) {
        return '<ellipse cx="' + x + '" cy="' + y + '" rx="15" ry="22" fill="' + PRINT + '"/>';
      }
      s += hind(150, 92, -8);
      s += hind(250, 92, 8);
      s += front(182, 196);
      s += front(218, 222);
      // Y guide
      s += '<path d="M200 150 L150 100 M200 150 L250 100 M200 150 L200 230" stroke="#f3e3b8" stroke-width="2.5" stroke-dasharray="5 5" opacity="0.7"/>';
      // direction arrow
      s += '<path d="M330 200 L330 70 M318 86 L330 68 L342 86" stroke="#f8f1dc" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>';
      s += '<text x="330" y="222" font-size="13" text-anchor="middle" fill="#f8f1dc" font-family="sans-serif" opacity="0.9">travel</text>';
      s += '</g>';
      return { svg: s, substrate: "snow" };
    }
  };

  /* ---------------- SCAT ---------------- */
  function bits(list, color, r) {
    return list.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || r || 3) + '" fill="' + color + '"/>'; }).join("");
  }
  var scats = {
    "black-bear": function () {
      var s = '<g transform="translate(200 150) rotate(-12)">';
      s += '<path d="M-130 -10 C-130 -40 -100 -46 -60 -42 C-10 -50 40 -36 80 -42 C120 -46 134 -26 130 0 C134 28 112 44 76 40 C30 48 -20 36 -64 42 C-104 46 -130 26 -130 -10 Z" fill="#4b3322"/>';
      s += '<path d="M-110 -18 C-60 -30 40 -22 110 -20" stroke="#5e4330" stroke-width="6" fill="none" opacity="0.6"/>';
      s += bits([[-90, -6], [-60, 12], [-30, -14], [0, 8], [30, -10], [58, 14], [86, -4], [-14, 18], [44, 20], [-76, 20]], "#7b3f8f", 6);
      s += bits([[-46, -2], [16, -20], [70, 2], [-100, 14], [100, 12]], "#b23a48", 4.5);
      s += bits([[-20, 4], [40, 0], [-70, -18]], "#d9c27a", 3);
      s += '</g>';
      return { svg: s, substrate: "leaf" };
    },
    "mountain-lion": function () {
      var s = '<g transform="translate(200 150) rotate(8)">';
      // scrape mound behind
      s += '<ellipse cx="20" cy="30" rx="150" ry="60" fill="#8c7350" opacity="0.55"/>';
      var segs = [[-110, 0], [-50, -4], [10, -2], [70, 2]];
      segs.forEach(function (p, i) {
        s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="34" ry="24" fill="' + (i % 2 ? "#4a3b2c" : "#54432f") + '"/>';
      });
      s += '<path d="M100 4 L128 8 L100 14 Z" fill="#4a3b2c"/>';
      // hair strands & bone bits
      s += '<path d="M-120 -6 q10 -8 20 0 M-60 -14 q10 -8 20 0 M0 -12 q10 -8 20 0 M60 -6 q10 -8 20 0 M-80 10 q12 6 22 0" stroke="#cbbfa6" stroke-width="2" fill="none"/>';
      s += '<rect x="-40" y="2" width="14" height="5" rx="2" fill="#ece4cf" transform="rotate(20 -40 2)"/>';
      s += '<rect x="30" y="-8" width="12" height="5" rx="2" fill="#ece4cf" transform="rotate(-15 30 -8)"/>';
      s += '</g>';
      return { svg: s, substrate: "dust" };
    },
    "elk": function () {
      var s = '<g transform="translate(200 150)">';
      var pts = [[-60, -30], [-20, -44], [20, -34], [56, -16], [-76, 4], [-36, -4], [4, -6], [40, 10], [-56, 34], [-14, 28], [24, 32], [60, 40], [-4, 56], [80, 14]];
      pts.forEach(function (p, i) {
        var rot = (i * 37) % 180;
        s += '<g transform="translate(' + (p[0] + 200 - 200) + ' ' + p[1] + ') rotate(' + rot + ')">' +
          '<ellipse rx="11" ry="17" fill="#3a2a1c"/>' +
          '<circle cy="-12" r="4" fill="#241a10"/></g>';
      });
      s += '</g>';
      return { svg: s, substrate: "grass" };
    },
    "mule-deer": function () {
      var s = '<g transform="translate(200 150)">';
      var pts = [[-40, -24], [-10, -34], [20, -26], [-56, 0], [-24, -4], [6, -2], [36, 4], [-40, 24], [-8, 22], [22, 26], [0, 46], [50, -10]];
      pts.forEach(function (p, i) {
        var rot = (i * 53) % 180;
        s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + rot + ')">' +
          '<path d="M0 -13 C7 -10 8 4 4 10 L0 15 L-4 10 C-8 4 -7 -10 0 -13 Z" fill="#2f2218"/></g>';
      });
      s += '</g>';
      return { svg: s, substrate: "dust" };
    },
    "coyote": function () {
      var s = '<g transform="translate(200 150) rotate(-20)">';
      s += '<path d="M-130 0 C-110 -26 -90 22 -66 -4 C-44 -28 -24 24 0 -2 C22 -26 44 22 66 -4 C86 -26 104 18 122 0 C130 -6 132 6 124 10 C104 30 84 -16 66 8 C44 34 22 -16 0 10 C-24 36 -44 -16 -66 8 C-90 34 -110 -14 -130 12 C-138 16 -138 -4 -130 0 Z" fill="#4a3826"/>';
      s += '<path d="M-120 4 C-100 -14 -84 14 -66 0 C-44 -18 -24 14 0 0 C22 -16 44 14 66 0 C86 -16 104 10 120 2" stroke="#6a5238" stroke-width="3" fill="none" opacity="0.8"/>';
      s += '<path d="M-90 -4 q8 -6 16 0 M-30 2 q8 -6 16 0 M30 -4 q8 -6 16 0 M80 2 q8 -6 14 0" stroke="#d6c9ab" stroke-width="2" fill="none"/>';
      s += bits([[-50, 4], [10, -2], [60, 4]], "#5b3a86", 3.5);
      s += '</g>';
      return { svg: s, substrate: "dust" };
    },
    "moose": function () {
      var s = '<g transform="translate(200 150)">';
      var pts = [[-64, -30], [-18, -44], [28, -34], [66, -10], [-80, 8], [-34, 0], [10, 2], [52, 16], [-56, 40], [-10, 36], [34, 42], [76, 30]];
      pts.forEach(function (p, i) {
        var rot = (i * 41) % 180;
        s += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + rot + ')">' +
          '<rect x="-13" y="-20" width="26" height="40" rx="12" fill="' + (i % 2 ? "#9a7a4e" : "#a8875a") + '"/>' +
          '<path d="M-6 -12 L-4 12 M2 -14 L3 14 M7 -8 L6 10" stroke="#7a5c36" stroke-width="1.6" opacity="0.8"/></g>';
      });
      s += '</g>';
      return { svg: s, substrate: "leaf" };
    },
    "red-fox": function () {
      var s = '<g transform="translate(200 170)">';
      // rock
      s += '<path d="M-150 40 C-160 -20 -100 -60 0 -62 C100 -64 160 -20 150 44 C120 70 -120 72 -150 40 Z" fill="#8d8a82"/>';
      s += '<path d="M-120 20 C-80 -30 60 -40 120 10" stroke="#a5a29a" stroke-width="6" fill="none" opacity="0.6"/>';
      s += '<g transform="translate(0 -20) rotate(-14)">' +
        '<path d="M-70 6 C-60 -12 -40 10 -22 -4 C-6 -16 10 10 26 -4 C40 -14 52 6 64 -2 L70 2 C56 14 40 -6 26 6 C10 20 -6 -6 -22 6 C-40 20 -60 -2 -70 12 Z" fill="#43321f"/>' +
        '<path d="M-40 0 q6 -5 12 0 M10 -2 q6 -5 12 0" stroke="#d6c9ab" stroke-width="1.8" fill="none"/></g>';
      s += '</g>';
      return { svg: s, substrate: "grass" };
    },
    "snowshoe-hare": function () {
      var s = '<g transform="translate(200 150)">';
      var pts = [[-50, -30], [-20, -40], [10, -34], [40, -22], [-66, -4], [-36, -8], [-6, -6], [24, -2], [54, 4], [-50, 22], [-20, 20], [10, 24], [40, 28], [-34, 46], [0, 48], [30, 50], [64, -34], [-76, 26]];
      pts.forEach(function (p, i) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="' + (i % 3 ? "#a98a55" : "#b8975f") + '"/>';
        s += '<ellipse cx="' + (p[0] - 3) + '" cy="' + (p[1] - 3) + '" rx="4" ry="3" fill="#c9ab74" opacity="0.8"/>';
        s += '<path d="M' + (p[0] - 5) + ' ' + (p[1] + 2) + ' h10" stroke="#8a6c3e" stroke-width="1.2"/>';
      });
      s += '</g>';
      return { svg: s, substrate: "snow" };
    }
  };

  /* ---------------- RUBS & SIGN ---------------- */
  function aspenTrunk(x, w) {
    return '<rect x="' + x + '" y="0" width="' + w + '" height="300" fill="#e4e0d2"/>' +
      '<rect x="' + x + '" y="0" width="10" height="300" fill="#cfcabb"/>' +
      '<rect x="' + (x + w - 12) + '" y="0" width="12" height="300" fill="#c4bfae"/>' +
      '<ellipse cx="' + (x + w * 0.3) + '" cy="60" rx="12" ry="5" fill="#3b3a33"/>' +
      '<ellipse cx="' + (x + w * 0.7) + '" cy="250" rx="14" ry="5" fill="#3b3a33"/>' +
      '<path d="M' + (x + w * 0.2) + ' 150 q14 -4 28 0" stroke="#3b3a33" stroke-width="3" fill="none"/>';
  }
  function forestBg() {
    return '<rect width="400" height="300" fill="#6f7f55"/>' +
      '<rect y="230" width="400" height="70" fill="#8a7a52"/>' +
      '<circle cx="40" cy="40" r="60" fill="#5d7048" opacity="0.6"/><circle cx="360" cy="30" r="70" fill="#556a42" opacity="0.6"/>';
  }
  var signs = {
    "black-bear": function () {
      var s = forestBg() + aspenTrunk(140, 120);
      // claw gouges
      for (var i = 0; i < 4; i++) {
        var x = 168 + i * 18;
        s += '<path d="M' + x + ' 70 Q' + (x + 4) + ' 120 ' + (x - 2) + ' 170" stroke="#6b4a2a" stroke-width="5" fill="none" stroke-linecap="round"/>';
        s += '<path d="M' + (x + 1) + ' 74 Q' + (x + 5) + ' 120 ' + (x - 1) + ' 166" stroke="#c9a36a" stroke-width="2" fill="none"/>';
      }
      // bite marks
      s += '<path d="M186 190 l8 10 l8 -10 l8 10 l8 -10" stroke="#5a3d22" stroke-width="3" fill="none"/>';
      // flipped log
      s += '<g transform="translate(40 250) rotate(-8)"><rect x="0" y="0" width="90" height="22" rx="10" fill="#6a4a2c"/><circle cx="86" cy="11" r="10" fill="#b08a55"/><circle cx="86" cy="11" r="5" fill="#8a6838"/></g>';
      s += '<ellipse cx="80" cy="262" rx="50" ry="10" fill="#4a3622" opacity="0.6"/>';
      return { svg: s, substrate: "bark" , nobg: true };
    },
    "mountain-lion": function () {
      var s = bg("leaf", "dust");
      // ground scrape: oval patch of scratched dirt with debris piled at the back end
      s += '<ellipse cx="170" cy="165" rx="125" ry="62" fill="#9a7d55"/>';
      s += '<ellipse cx="165" cy="168" rx="105" ry="48" fill="#8a6d48"/>';
      for (var i = 0; i < 8; i++) {
        var x = 85 + i * 20;
        s += '<path d="M' + x + ' 135 Q' + (x + 14) + ' 168 ' + (x + 4) + ' 202" stroke="#6a5234" stroke-width="3" fill="none" opacity="0.75"/>';
      }
      // piled mound at back
      s += '<path d="M255 108 C300 96 345 125 340 170 C336 212 300 232 262 222 C282 200 284 132 255 108 Z" fill="#b09368"/>';
      s += '<path d="M262 112 C296 104 330 128 330 168 C330 204 300 222 270 216" stroke="#cdb188" stroke-width="4" fill="none" opacity="0.7"/>';
      s += '<path d="M290 135 l26 -8 M296 168 l30 4 M288 196 l26 10" stroke="#6a5234" stroke-width="3"/>';
      s += '<path d="M300 150 l16 -6 M306 184 l16 4" stroke="#3f5a32" stroke-width="2.5"/>';
      // nearby lion track (round, no claws)
      s += '<g transform="translate(120 150) scale(0.32)" opacity="0.9">' + tracks["mountain-lion"]().svg.replace('<g transform="translate(200 150)">', '<g>') + '</g>';
      s += '<text x="200" y="272" font-size="15" text-anchor="middle" fill="#f8f1dc" font-family="sans-serif">scraped dirt mound</text>';
      return { svg: s, substrate: "dust" };
    },
    "elk": function () {
      var s = forestBg();
      // sapling
      s += '<path d="M190 300 C192 220 186 120 196 20 L214 20 C208 120 214 220 212 300 Z" fill="#b9b09a"/>';
      // high rub 4-6 ft: upper-middle portion shredded
      s += '<path d="M188 70 L216 66 L218 160 L190 164 Z" fill="#e8d3a0"/>';
      for (var i = 0; i < 6; i++) {
        s += '<path d="M' + (190 + i * 4.5) + ' 70 Q' + (194 + i * 4.5) + ' 115 ' + (189 + i * 4.5) + ' 162" stroke="#a8844c" stroke-width="1.6" fill="none"/>';
      }
      s += '<path d="M186 164 q-12 10 -8 26 M218 158 q14 8 10 24" stroke="#c9b27a" stroke-width="3" fill="none"/>';
      // height marker
      s += '<path d="M300 300 L300 80 M292 92 L300 78 L308 92" stroke="#f8f1dc" stroke-width="3" fill="none"/>';
      s += '<text x="312" y="190" font-size="16" fill="#f8f1dc" font-family="sans-serif">4–6 ft</text>';
      return { svg: s, substrate: "bark", nobg: true };
    },
    "mule-deer": function () {
      var s = forestBg();
      s += '<path d="M196 300 C198 240 192 160 200 90 L210 90 C206 160 212 240 210 300 Z" fill="#a89a7c"/>';
      s += '<path d="M204 92 L170 50 M204 110 L240 70" stroke="#a89a7c" stroke-width="5"/>';
      // low rub 2-4 ft
      s += '<path d="M194 190 L212 188 L213 250 L195 252 Z" fill="#e8d3a0"/>';
      for (var i = 0; i < 4; i++) {
        s += '<path d="M' + (197 + i * 4) + ' 190 L' + (196 + i * 4) + ' 250" stroke="#a8844c" stroke-width="1.5"/>';
      }
      s += '<path d="M300 300 L300 190 M292 202 L300 188 L308 202" stroke="#f8f1dc" stroke-width="3" fill="none"/>';
      s += '<text x="312" y="250" font-size="16" fill="#f8f1dc" font-family="sans-serif">2–4 ft</text>';
      return { svg: s, substrate: "bark", nobg: true };
    },
    "coyote": function () {
      var s = bg("dust", "dust");
      // trail running up the middle
      s += '<path d="M110 300 C140 220 160 140 220 0 L320 0 C260 140 250 220 230 300 Z" fill="#cdb187"/>';
      // coyote tracks in a straight line
      s += '<g fill="#7a5f3e" opacity="0.8"><ellipse cx="170" cy="262" rx="8" ry="12"/><ellipse cx="196" cy="70" rx="8" ry="12"/></g>';
      // twisted scat dropped on trail center
      s += '<g transform="translate(196 165) rotate(78) scale(0.62)">' + scats["coyote"]().svg.replace('<g transform="translate(200 150) rotate(-20)">', '<g>') + '</g>';
      // scratches beside it
      s += '<path d="M150 222 l10 20 M162 220 l10 20 M174 218 l10 20" stroke="#7a5f3e" stroke-width="3"/>';
      s += '<text x="300" y="272" font-size="15" text-anchor="middle" fill="#f8f1dc" font-family="sans-serif">trail-center scent mark</text>';
      return { svg: s, substrate: "dust" };
    },
    "moose": function () {
      var s = '<rect width="400" height="300" fill="#7f8f62"/>';
      s += '<rect y="240" width="400" height="60" fill="#6d7c50"/>';
      // willow stems
      var stems = [90, 140, 200, 260, 310];
      stems.forEach(function (x, i) {
        s += '<path d="M' + x + ' 300 Q' + (x + (i - 2) * 8) + ' 160 ' + (x + (i - 2) * 16) + ' 10" stroke="#7a5a36" stroke-width="9" fill="none"/>';
      });
      // stripped bark high up (5-8 ft) — pale exposed wood on upper stems
      s += '<path d="M143 40 Q140 80 138 120" stroke="#e6cf94" stroke-width="7" fill="none"/>';
      s += '<path d="M204 30 Q202 80 200 130" stroke="#e6cf94" stroke-width="7" fill="none"/>';
      s += '<path d="M266 44 Q268 90 270 124" stroke="#e6cf94" stroke-width="7" fill="none"/>';
      // leaves
      for (var j = 0; j < 16; j++) {
        var lx = 60 + (j * 47) % 300, ly = 150 + (j * 29) % 90;
        s += '<ellipse cx="' + lx + '" cy="' + ly + '" rx="12" ry="4" transform="rotate(' + ((j * 33) % 80 - 40) + ' ' + lx + ' ' + ly + ')" fill="#5f7d45"/>';
      }
      s += '<text x="330" y="90" font-size="15" fill="#f8f1dc" font-family="sans-serif">high</text>';
      return { svg: s, substrate: "grass", nobg: true };
    },
    "red-fox": function () {
      var s = bg("grass", "grass");
      s += '<ellipse cx="200" cy="190" rx="130" ry="50" fill="#dfe8ef"/>';
      // log
      s += '<rect x="60" y="120" width="280" height="44" rx="20" fill="#6e4d2e"/>';
      s += '<ellipse cx="338" cy="142" rx="10" ry="22" fill="#a37d4c"/>';
      s += '<g transform="translate(190 136) rotate(-6)"><path d="M-40 4 C-30 -8 -18 8 -6 -2 C6 -10 16 6 28 -2 L34 2 C22 10 6 -4 -6 6 C-18 14 -30 -2 -40 8 Z" fill="#3f2f1e"/></g>';
      // pounce hole
      s += '<ellipse cx="150" cy="230" rx="26" ry="12" fill="#9fb3c4"/>';
      s += '<ellipse cx="150" cy="232" rx="14" ry="6" fill="#6d8296"/>';
      return { svg: s, substrate: "grass" };
    },
    "snowshoe-hare": function () {
      var s = '<rect width="400" height="300" fill="#e6edf2"/>';
      s += '<rect y="240" width="400" height="60" fill="#f4f8fb"/>';
      var stems = [[110, -10], [170, 6], [240, -4], [300, 10]];
      stems.forEach(function (st) {
        s += '<path d="M' + st[0] + ' 300 L' + (st[0] + st[1] * 6) + ' 40" stroke="#6b4e30" stroke-width="7"/>';
        // 45 degree clipped tip
        var tx = st[0] + st[1] * 4.2, ty = 110;
        s += '<path d="M' + (tx - 6) + ' ' + (ty + 6) + ' L' + (tx + 6) + ' ' + (ty - 6) + '" stroke="#e9d7a8" stroke-width="6"/>';
      });
      s += '<text x="200" y="280" font-size="15" text-anchor="middle" fill="#4a5560" font-family="sans-serif">clean 45° cuts</text>';
      return { svg: s, substrate: "snow", nobg: true };
    }
  };

  /* ---------------- PLANTS ---------------- */
  var plants = {
    "rose-hips": function () {
      var s = '<rect width="400" height="300" fill="#dfe6cf"/>';
      s += '<circle cx="60" cy="250" r="80" fill="#c9d6b0" opacity="0.7"/><circle cx="350" cy="60" r="70" fill="#c9d6b0" opacity="0.7"/>';
      // stems
      s += '<path d="M200 300 C190 230 210 170 200 90" stroke="#6d5a34" stroke-width="7" fill="none"/>';
      s += '<path d="M200 200 C160 180 130 150 110 120 M202 170 C240 150 270 130 290 100" stroke="#6d5a34" stroke-width="5" fill="none"/>';
      // thorns
      for (var i = 0; i < 7; i++) {
        var y = 110 + i * 26;
        s += '<path d="M198 ' + y + ' l-12 -6 l10 10 Z" fill="#8a7040"/><path d="M204 ' + (y + 12) + ' l12 -6 l-10 10 Z" fill="#8a7040"/>';
      }
      // compound leaves with serrated leaflets
      function leaf(x, y, rot) {
        var g = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">';
        g += '<path d="M0 0 L40 0" stroke="#4f6b32" stroke-width="2"/>';
        [[10, -1], [22, -1], [10, 1], [22, 1], [40, 0]].forEach(function (p) {
          g += '<ellipse cx="' + p[0] + '" cy="' + (p[1] * 9) + '" rx="9" ry="5" transform="rotate(' + (p[1] * 30) + ' ' + p[0] + ' ' + (p[1] * 9) + ')" fill="#5f8238" stroke="#3f5a24" stroke-width="1" stroke-dasharray="2 2"/>';
        });
        return g + '</g>';
      }
      s += leaf(196, 240, 160) + leaf(204, 230, 20) + leaf(150, 170, 200);
      // hips
      function hip(x, y, sc) {
        return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' +
          '<path d="M0 -20 C16 -20 22 -4 18 10 C14 22 6 28 0 28 C-6 28 -14 22 -18 10 C-22 -4 -16 -20 0 -20 Z" fill="#c8372d"/>' +
          '<ellipse cx="-6" cy="-6" rx="4" ry="7" fill="#e0675a" opacity="0.7"/>' +
          '<path d="M0 -20 l-8 -10 M0 -20 l0 -12 M0 -20 l8 -10" stroke="#4a3a22" stroke-width="2.5"/></g>';
      }
      s += hip(200, 80, 1.2) + hip(110, 112, 1) + hip(292, 92, 1) + hip(170, 120, 0.8);
      return { svg: s, substrate: "grass", nobg: true };
    },
    "baneberry": function () {
      var s = '<rect width="400" height="300" fill="#3f5238"/>';
      s += '<circle cx="340" cy="260" r="90" fill="#364830" opacity="0.8"/>';
      // leafy plant
      s += '<path d="M150 300 C150 230 140 180 150 120" stroke="#6b7f45" stroke-width="6" fill="none"/>';
      function bl(x, y, rot) {
        return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path d="M0 0 C-20 -10 -30 -30 -10 -46 C0 -54 10 -50 12 -40 C30 -34 22 -10 0 0 Z" fill="#5d7a3c" stroke="#2f4422" stroke-width="1.5"/>' +
          '<path d="M0 -2 L2 -42" stroke="#3f5a2a" stroke-width="1.5"/></g>';
      }
      s += bl(150, 230, -40) + bl(150, 220, 40) + bl(146, 180, -70) + bl(150, 170, 70);
      // berry cluster on red stems
      s += '<path d="M150 120 L150 80" stroke="#b23a3a" stroke-width="3"/>';
      var berries = [[150, 60], [132, 72], [168, 72], [140, 50], [160, 50], [150, 84], [124, 58], [176, 58], [150, 40]];
      berries.forEach(function (b) {
        s += '<path d="M150 80 L' + b[0] + ' ' + b[1] + '" stroke="#b23a3a" stroke-width="1.5"/>';
      });
      berries.forEach(function (b, i) {
        s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="9" fill="' + (i % 3 === 0 ? "#f1efe6" : "#c8322c") + '"/>';
        s += '<circle cx="' + b[0] + '" cy="' + (b[1] + 1) + '" r="2.4" fill="#1d1a17"/>';
      });
      // poison hemlock on right
      s += '<path d="M300 300 C296 220 304 140 300 50" stroke="#9fb37a" stroke-width="9" fill="none"/>';
      [[300, 250], [300, 210], [300, 170], [300, 130], [300, 90]].forEach(function (p, i) {
        s += '<ellipse cx="' + (p[0] + (i % 2 ? 3 : -3)) + '" cy="' + p[1] + '" rx="4" ry="8" fill="#6e3b6e"/>';
      });
      function lacy(x, y, rot) {
        var g = '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">';
        for (var k = 0; k < 7; k++) {
          var a = -60 + k * 20;
          g += '<path d="M0 0 L' + (Math.sin(a * Math.PI / 180) * 40).toFixed(1) + ' ' + (-Math.cos(a * Math.PI / 180) * 40).toFixed(1) + '" stroke="#6f8f45" stroke-width="2"/>';
          for (var m = 1; m <= 3; m++) {
            var px = Math.sin(a * Math.PI / 180) * 12 * m, py = -Math.cos(a * Math.PI / 180) * 12 * m;
            g += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4" fill="#7a9a4c"/>';
          }
        }
        return g + '</g>';
      }
      s += lacy(300, 120, 60) + lacy(300, 160, -70);
      // warning badge
      s += '<g transform="translate(356 40)"><circle r="20" fill="#b91c1c"/><text y="8" text-anchor="middle" font-size="26" font-weight="bold" fill="#fff" font-family="sans-serif">!</text></g>';
      s += '<text x="150" y="290" font-size="13" text-anchor="middle" fill="#e8efd8" font-family="sans-serif">Baneberry</text>';
      s += '<text x="300" y="290" font-size="13" text-anchor="middle" fill="#e8efd8" font-family="sans-serif">Poison Hemlock</text>';
      return { svg: s, substrate: "grass", nobg: true };
    }
  };

  var KIND_LABEL = { track: "Track", scat: "Scat", sign: "Rubs & Sign", plant: "Trail Plant" };

  function illustration(subjectId, kind) {
    var r;
    if (kind === "plant") r = plants[subjectId] ? plants[subjectId]() : null;
    else if (kind === "track") r = tracks[subjectId] ? tracks[subjectId]() : null;
    else if (kind === "scat") r = scats[subjectId] ? scats[subjectId]() : null;
    else r = signs[subjectId] ? signs[subjectId]() : null;
    if (!r) r = { svg: "", substrate: "dust" };
    var back = r.nobg ? "" : bg(kind, r.substrate);
    return '<svg class="sign-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration: ' + esc(KIND_LABEL[kind] || kind) + '">' +
      back + r.svg +
      '' +
      '</svg>';
  }

  function photoFor(region, subjectId, kind) {
    if (!region || !region.photos) return "";
    if (kind === "plant") return (region.photos.plants && region.photos.plants[subjectId]) || "";
    var sp = region.photos.species && region.photos.species[subjectId];
    return (sp && sp[kind]) || "";
  }

  /* Returns HTML for the sign visual: realistic photo if cataloged, else placeholder SVG. */
  function renderFigure(region, subjectId, kind, altText) {
    var url = photoFor(region, subjectId, kind);
    if (url) {
      return '<img class="sign-photo" src="' + esc(url) + '" alt="' + esc(altText || "") + '" decoding="async" />';
    }
    return illustration(subjectId, kind);
  }


  /* ---------------- Wildlife Camera Sightings (placeholder illustrated cards) ---------------- */
  function sightingScene(kind) {
    var s = '<rect width="400" height="300" fill="' + (kind === "dusk" ? "#f3c68c" : "#a9cbe0") + '"/>';
    s += '<rect y="90" width="400" height="100" fill="' + (kind === "dusk" ? "#f7ddb0" : "#d3e6ec") + '" opacity="0.7"/>';
    s += '<path d="M0 170 L60 100 L100 135 L160 70 L220 140 L280 95 L340 145 L400 110 L400 200 L0 200Z" fill="#6f8196"/>';
    s += '<path d="M160 70 L176 92 L166 88 L160 98 L150 86 L142 92Z M60 100 L72 116 L64 113 L60 121 L52 112 L46 116Z" fill="#f4f7f8"/>';
    if (kind === "snow") {
      s += '<rect y="180" width="400" height="120" fill="#e9f0f4"/>';
      s += '<path d="M0 220 Q100 205 200 222 T400 214 V300 H0Z" fill="#dbe6ee"/>';
    } else if (kind === "willow") {
      s += '<rect y="180" width="400" height="120" fill="#7f8f55"/>';
      s += '<ellipse cx="200" cy="250" rx="170" ry="26" fill="#5d8fa8" opacity="0.8"/>';
      for (var w = 0; w < 12; w++) s += '<path d="M' + (20 + w * 33) + ' 300 Q' + (26 + w * 33) + ' 240 ' + (18 + w * 33) + ' 190" stroke="#7a5c34" stroke-width="3" fill="none"/>';
    } else {
      s += '<rect y="180" width="400" height="120" fill="#8f9450"/>';
      s += '<path d="M0 230 Q120 215 240 232 T400 226 V300 H0Z" fill="#a3944f"/>';
    }
    // trees
    [[30, 200, 1], [370, 205, 1.1], [340, 190, 0.7]].forEach(function (t) {
      s += '<rect x="' + (t[0] - 2) + '" y="' + t[1] + '" width="4" height="' + (12 * t[2]) + '" fill="#4a3522"/>';
      s += '<path d="M' + t[0] + ' ' + (t[1] - 50 * t[2]) + ' L' + (t[0] + 20 * t[2]) + ' ' + (t[1] + 4) + ' L' + (t[0] - 20 * t[2]) + ' ' + (t[1] + 4) + ' Z" fill="#24402f"/>';
      s += '<path d="M' + t[0] + ' ' + (t[1] - 70 * t[2]) + ' L' + (t[0] + 15 * t[2]) + ' ' + (t[1] - 24 * t[2]) + ' L' + (t[0] - 15 * t[2]) + ' ' + (t[1] - 24 * t[2]) + ' Z" fill="#2b4a36"/>';
    });
    return s;
  }

  var animals = {
    "elk": function () { // bull elk with antlers, side view facing left
      var c = "#8a5a32", d = "#5e3b1f", a = "#d8c39a";
      var s = '<g transform="translate(205 215)">';
      s += '<ellipse cx="0" cy="0" rx="62" ry="30" fill="' + c + '"/><ellipse cx="-40" cy="-4" rx="26" ry="28" fill="' + d + '"/>';
      s += '<path d="M-52 -22 L-70 -62 L-58 -66 L-40 -30 Z" fill="' + d + '"/>';
      s += '<path d="M-66 -62 C-80 -66 -92 -60 -100 -50 L-92 -46 C-84 -54 -76 -56 -66 -54 Z" fill="#4a2e18"/>';
      s += '<ellipse cx="-76" cy="-66" rx="14" ry="8" transform="rotate(-20 -76 -66)" fill="#4a2e18"/>';
      s += '<ellipse cx="-70" cy="-76" rx="9" ry="4" transform="rotate(-50 -70 -76)" fill="#6b4a2c"/>';
      // antlers
      s += '<g stroke="' + a + '" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-66 -76 C-60 -100 -40 -112 -20 -116"/><path d="M-58 -92 L-66 -108"/><path d="M-46 -102 L-50 -120"/><path d="M-32 -110 L-30 -128"/><path d="M-70 -74 C-78 -96 -70 -112 -60 -124"/></g>';
      s += '<rect x="-44" y="22" width="9" height="40" fill="' + d + '"/><rect x="-24" y="24" width="9" height="38" fill="' + c + '"/><rect x="26" y="24" width="9" height="38" fill="' + c + '"/><rect x="44" y="22" width="9" height="40" fill="' + d + '"/>';
      s += '<ellipse cx="50" cy="-14" rx="12" ry="10" fill="#e8dcc0"/>';
      return s + '</g>';
    },
    "black-bear": function () {
      var c = "#2b211b";
      var s = '<g transform="translate(205 220)">';
      s += '<ellipse cx="0" cy="0" rx="64" ry="36" fill="' + c + '"/>';
      s += '<ellipse cx="-8" cy="-30" rx="30" ry="14" fill="#3a2d24"/>';
      s += '<circle cx="-66" cy="-18" r="22" fill="' + c + '"/><circle cx="-76" cy="-38" r="7" fill="' + c + '"/><circle cx="-58" cy="-40" r="7" fill="' + c + '"/>';
      s += '<ellipse cx="-86" cy="-12" rx="10" ry="7" fill="#6b4f38"/>';
      s += '<rect x="-44" y="26" width="16" height="32" rx="6" fill="' + c + '"/><rect x="30" y="26" width="16" height="32" rx="6" fill="' + c + '"/>';
      return s + '</g>';
    },
    "mountain-lion": function () {
      var c = "#b58a55", d = "#8c6638";
      var s = '<g transform="translate(205 222)">';
      s += '<ellipse cx="0" cy="0" rx="60" ry="20" fill="' + c + '"/>';
      s += '<circle cx="-62" cy="-12" r="16" fill="' + c + '"/><path d="M-74 -22 L-72 -36 L-64 -25 Z M-56 -26 L-50 -38 L-46 -24 Z" fill="' + d + '"/>';
      s += '<path d="M56 -6 C90 -10 110 -30 104 -56" stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="104" cy="-58" r="5" fill="#3a2a1a"/>';
      s += '<rect x="-44" y="14" width="9" height="34" fill="' + d + '"/><rect x="-30" y="16" width="8" height="32" fill="' + c + '"/><rect x="28" y="16" width="8" height="32" fill="' + c + '"/><rect x="42" y="14" width="9" height="34" fill="' + d + '"/>';
      return s + '</g>';
    },
    "moose": function () {
      var c = "#3e2e22", d = "#2a1e15";
      var s = '<g transform="translate(210 205)">';
      s += '<ellipse cx="0" cy="0" rx="66" ry="34" fill="' + c + '"/>';
      s += '<path d="M-50 -20 L-78 -60 L-62 -66 L-36 -28 Z" fill="' + d + '"/>';
      s += '<path d="M-76 -62 C-96 -66 -104 -56 -98 -46 L-84 -50 Z" fill="#4a3626"/>';
      s += '<path d="M-70 -50 q4 14 0 22 q-6 -8 -4 -22" fill="#4a3626"/>';
      // palmate antlers
      s += '<path d="M-70 -70 L-92 -92 L-104 -84 L-100 -100 L-84 -104 L-60 -80 Z" fill="#a88a5c"/><path d="M-62 -72 L-40 -96 L-30 -88 L -34 -104 L-50 -106 L-70 -80 Z" fill="#b89868"/>';
      s += '<rect x="-44" y="26" width="9" height="58" fill="' + d + '"/><rect x="-26" y="28" width="9" height="56" fill="' + c + '"/><rect x="28" y="28" width="9" height="56" fill="' + c + '"/><rect x="46" y="26" width="9" height="58" fill="' + d + '"/>';
      return s + '</g>';
    },
    "mule-deer": function () {
      var c = "#9a7a55", d = "#6e5436";
      var s = '<g transform="translate(205 215)">';
      s += '<ellipse cx="0" cy="0" rx="50" ry="24" fill="' + c + '"/>';
      s += '<path d="M-38 -16 L-52 -58 L-42 -62 L-28 -20 Z" fill="' + c + '"/>';
      s += '<ellipse cx="-54" cy="-64" rx="13" ry="7" transform="rotate(-20 -54 -64)" fill="' + d + '"/>';
      s += '<ellipse cx="-46" cy="-76" rx="5" ry="14" transform="rotate(-30 -46 -76)" fill="' + d + '"/><ellipse cx="-36" cy="-74" rx="5" ry="14" transform="rotate(20 -36 -74)" fill="' + d + '"/>';
      s += '<rect x="-34" y="18" width="6" height="40" fill="' + d + '"/><rect x="-20" y="20" width="6" height="38" fill="' + c + '"/><rect x="22" y="20" width="6" height="38" fill="' + c + '"/><rect x="36" y="18" width="6" height="40" fill="' + d + '"/>';
      s += '<path d="M48 -8 q10 -4 8 -16" stroke="#f1ead8" stroke-width="6" fill="none"/>';
      return s + '</g>';
    },
    "coyote": function () {
      var c = "#9b8a6a", d = "#6f6048";
      var s = '<g transform="translate(205 222)">';
      s += '<ellipse cx="0" cy="0" rx="48" ry="18" fill="' + c + '"/>';
      s += '<path d="M-40 -8 L-62 -26 L-50 -30 L-32 -12 Z" fill="' + c + '"/>';
      s += '<path d="M-62 -28 L-84 -24 L-64 -18 Z" fill="' + d + '"/>';
      s += '<path d="M-58 -32 L-60 -48 L-52 -34 Z M-50 -34 L-46 -48 L-42 -32 Z" fill="' + d + '"/>';
      s += '<path d="M44 -4 C64 0 74 14 66 30" stroke="' + d + '" stroke-width="12" fill="none" stroke-linecap="round"/>';
      s += '<rect x="-32" y="12" width="6" height="34" fill="' + d + '"/><rect x="-20" y="14" width="6" height="32" fill="' + c + '"/><rect x="20" y="14" width="6" height="32" fill="' + c + '"/><rect x="32" y="12" width="6" height="34" fill="' + d + '"/>';
      return s + '</g>';
    },
    "red-fox": function () {
      var c = "#c4622d", d = "#8e421c";
      var s = '<g transform="translate(200 226)">';
      s += '<ellipse cx="0" cy="0" rx="40" ry="20" fill="' + c + '"/><ellipse cx="-6" cy="8" rx="26" ry="10" fill="#f1e6d2"/>';
      s += '<circle cx="-42" cy="-12" r="15" fill="' + c + '"/><path d="M-54 -14 L-72 -8 L-54 -4 Z" fill="#2a201a"/>';
      s += '<path d="M-50 -22 L-54 -42 L-40 -26 Z M-36 -26 L-28 -42 L-28 -20 Z" fill="' + d + '"/>';
      s += '<path d="M34 -4 C60 -10 84 -2 92 16 C80 26 56 22 38 12 Z" fill="' + c + '"/><ellipse cx="86" cy="16" rx="9" ry="7" fill="#f1e6d2"/>';
      s += '<rect x="-26" y="14" width="6" height="28" fill="#2a201a"/><rect x="18" y="14" width="6" height="28" fill="#2a201a"/>';
      return s + '</g>';
    },
    "snowshoe-hare": function () {
      var s = '<g transform="translate(205 225)">';
      s += '<ellipse cx="0" cy="0" rx="40" ry="26" fill="#f7f8f6" stroke="#c9d3d8" stroke-width="2"/>';
      s += '<circle cx="-36" cy="-18" r="16" fill="#f7f8f6" stroke="#c9d3d8" stroke-width="2"/>';
      s += '<ellipse cx="-40" cy="-46" rx="5" ry="20" transform="rotate(-10 -40 -46)" fill="#f7f8f6" stroke="#c9d3d8" stroke-width="2"/><ellipse cx="-30" cy="-46" rx="5" ry="20" transform="rotate(8 -30 -46)" fill="#f7f8f6" stroke="#c9d3d8" stroke-width="2"/>';
      s += '<circle cx="-42" cy="-20" r="2.5" fill="#1d1a17"/>';
      s += '<ellipse cx="10" cy="20" rx="34" ry="7" fill="#eef1f0" stroke="#c9d3d8" stroke-width="2"/>';
      s += '<circle cx="38" cy="-6" r="7" fill="#fff" stroke="#c9d3d8" stroke-width="2"/>';
      return s + '</g>';
    }
  };

  var SIGHTING_SCENE = { "elk": "meadow", "black-bear": "meadow", "mountain-lion": "dusk", "moose": "willow", "mule-deer": "meadow", "coyote": "meadow", "red-fox": "snow", "snowshoe-hare": "snow" };

  function sightingPhoto(region, speciesId) {
    return (region && region.photos && region.photos.sightings && region.photos.sightings[speciesId]) || "";
  }

  function sightingIllustration(speciesId) {
    var scene = SIGHTING_SCENE[speciesId] || "meadow";
    var animal = animals[speciesId] ? animals[speciesId]() : "";
    return '<svg class="sighting-svg" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Wildlife sighting illustration">' +
      sightingScene(scene) + animal +
            '</svg>';
  }

  /* Photo if photos.sightings[speciesId] is set, else placeholder illustration. */
  function renderSighting(region, speciesId, altText) {
    var url = sightingPhoto(region, speciesId);
    if (url) return '<img class="sighting-photo" src="' + esc(url) + '" alt="' + esc(altText || "") + '" decoding="async" />';
    return sightingIllustration(speciesId);
  }

  function silhouette(speciesId) {
    var animal = animals[speciesId] ? animals[speciesId]() : "";
    return '<svg class="sighting-svg silhouette" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Locked sighting silhouette">' +
      '<rect width="400" height="300" fill="#d9d2c2"/>' +
      '<g fill="#6b665a" opacity="0.85" style="filter:brightness(0) opacity(0.55)">' + animal + '</g>' +
      '<text x="200" y="285" font-size="34" text-anchor="middle" font-family="sans-serif" fill="#5f5a4f">?</text>' +
      '</svg>';
  }

  window.TS_ART = {
    illustration: illustration,
    renderFigure: renderFigure,
    photoFor: photoFor,
    esc: esc,
    renderSighting: renderSighting,
    sightingIllustration: sightingIllustration,
    silhouette: silhouette
  };
})();

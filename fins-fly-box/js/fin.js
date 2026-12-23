/* Fin's Fly Box — Art module
 * Real Fin the Fish portrait (cropped from the "Meet Fin The Fish" video) with SVG fallback,
 * detailed hand-tied fly illustrations (13 classics), and authentic Colorado trout species art.
 */
window.FFB_ART = (function () {
  /* ---------------- Fin the Fish ---------------- */
  function getFinSVG(mood, size) {
    mood = mood || 'smug';
    size = size || 84;
    var h = Math.round(size * 0.8);
    var brow = mood === 'shocked'
      ? '<path d="M52 30 Q60 25 68 30" stroke="#0f2a33" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M74 30 Q81 25 88 30" stroke="#0f2a33" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
      : '';
    var mouth = mood === 'shocked'
      ? '<ellipse cx="83" cy="60" rx="6" ry="5" fill="#0f2a33"/>'
      : '<path d="M66 56 Q80 66 94 55 Q87 68 66 61 Z" fill="#ffffff" stroke="#0f2a33" stroke-width="2" stroke-linejoin="round"/>';
    return '<svg viewBox="0 0 120 96" width="' + size + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fin the Fish">' +
      '<path d="M26 48 L5 28 L14 48 L4 68 Z" fill="#22c1f1" stroke="#0f2a33" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M35 30 L39 10 L49 23 L56 6 L64 21 L73 9 L76 26 Z" fill="#22c1f1" stroke="#0f2a33" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="63" cy="50" rx="39" ry="26" fill="#c9d4dc" stroke="#0f2a33" stroke-width="2.6"/>' +
      '<g><rect x="53" y="34" width="19" height="14" rx="4" fill="#101a21"/><rect x="76" y="34" width="18" height="14" rx="4" fill="#101a21"/></g>' +
      brow + mouth + '</svg>';
  }

  // Real Fin artwork. kind: "avatar" (tight portrait) or "hero" (full body).
  function getFinImage(kind, size, mood) {
    kind = kind === 'hero' ? 'hero' : 'avatar';
    size = size || 64;
    var src = kind === 'hero' ? 'assets/fin-hero.png' : 'assets/fin-avatar.png';
    return '<span class="fin-pic fin-pic-' + kind + ' fin-mood-' + (mood || 'smug') + '" style="width:' + size + 'px;height:' + size + 'px">' +
      '<img src="' + src + '" alt="Fin the Fish" draggable="false" onerror="this.style.display=\'none\';this.nextSibling.style.display=\'block\'" />' +
      '<span class="fin-pic-fallback" style="display:none">' + getFinSVG(mood, Math.round(size * 0.9)) + '</span>' +
      '</span>';
  }

  /* ---------------- Flies ---------------- */
  var uid = 0;
  function fibers(x, y, angles, len, color, w, bend) {
    var s = '';
    for (var i = 0; i < angles.length; i++) {
      var a = angles[i] * Math.PI / 180;
      var ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      var mx = x + Math.cos(a) * len * 0.5 - Math.sin(a) * (bend || 0);
      var my = y + Math.sin(a) * len * 0.5 + Math.cos(a) * (bend || 0);
      s += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + my.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" stroke="' + color + '" stroke-width="' + (w || 0.9) + '" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }
  function spread(from, to, n) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push(from + (to - from) * (n === 1 ? 0.5 : i / (n - 1)));
    return arr;
  }
  function radial(n, jitter) {
    var arr = [];
    for (var i = 0; i < n; i++) arr.push((360 / n) * i + (jitter || 0));
    return arr;
  }

  function hook(u) {
    return '<defs><linearGradient id="hk' + u + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#8d9aa3"/><stop offset="0.45" stop-color="#3b454c"/><stop offset="1" stop-color="#1d2428"/></linearGradient>' +
      '<filter id="sh' + u + '" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.6" flood-color="#0f2a33" flood-opacity="0.28"/></filter></defs>' +
      '<g fill="none" stroke-linecap="round" filter="url(#sh' + u + ')">' +
      '<path d="M34 50 L98 50 C118 50 127 62 122 75 C117 87 101 89 94 79" stroke="#1a2126" stroke-width="4.6"/>' +
      '<path d="M34 50 L98 50 C118 50 127 62 122 75 C117 87 101 89 94 79" stroke="url(#hk' + u + ')" stroke-width="3.2"/>' +
      '<path d="M40 49 L92 49" stroke="#c9d3d9" stroke-width="0.8" opacity="0.7"/>' +
      '<ellipse cx="27" cy="50" rx="6" ry="5.2" stroke="#1a2126" stroke-width="3.6"/>' +
      '<ellipse cx="27" cy="50" rx="6" ry="5.2" stroke="#7f8c95" stroke-width="1.8"/>' +
      '</g>';
  }

  function bead(u, cx, cy, r, tone) {
    var cols = tone === 'silver' ? ['#ffffff', '#cfd8de', '#6d7b84'] : ['#fff3c4', '#d9a441', '#7a5314'];
    return '<defs><radialGradient id="bd' + u + '" cx="0.35" cy="0.3" r="0.75"><stop offset="0" stop-color="' + cols[0] + '"/><stop offset="0.45" stop-color="' + cols[1] + '"/><stop offset="1" stop-color="' + cols[2] + '"/></radialGradient></defs>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#bd' + u + ')" stroke="#3a2c10" stroke-width="0.8"/>';
  }

  function bodyGrad(u, top, mid, bot) {
    return '<defs><linearGradient id="bg' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="0.5" stop-color="' + mid + '"/><stop offset="1" stop-color="' + bot + '"/></linearGradient></defs>';
  }

  function dubbingFuzz(x0, x1, y, ry, color, n, seed) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var t = (i * 0.618 + seed) % 1;
      var x = x0 + (x1 - x0) * t;
      var up = i % 2 === 0;
      var len = 2.5 + ((i * 7) % 4);
      s += '<line x1="' + x.toFixed(1) + '" y1="' + (y + (up ? -ry * 0.6 : ry * 0.6)).toFixed(1) + '" x2="' + (x + ((i % 3) - 1) * 1.5).toFixed(1) + '" y2="' + (y + (up ? -ry - len : ry + len)).toFixed(1) + '" stroke="' + color + '" stroke-width="0.8" stroke-linecap="round" opacity="0.85"/>';
    }
    return s;
  }

  function ribbing(x0, x1, y, ry, color, n, w) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var x = x0 + (x1 - x0) * (i + 0.5) / n;
      s += '<path d="M' + (x - 1.2).toFixed(1) + ' ' + (y - ry).toFixed(1) + ' Q' + (x + 1.4).toFixed(1) + ' ' + y.toFixed(1) + ' ' + (x - 1.2).toFixed(1) + ' ' + (y + ry).toFixed(1) + '" stroke="' + color + '" stroke-width="' + (w || 1.1) + '" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }

  function threadHead(x, y, color) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="3.4" ry="4.2" fill="' + (color || '#1c1c1c') + '"/>';
  }

  var FLIES = {
    parachute_adams: function (u) {
      var s = hook(u) + bodyGrad(u, '#a7adb3', '#7b8188', '#4f555b');
      // tail fibers
      s += fibers(99, 50, [-18, -8, 2, 12, 22], 20, '#6b5640', 1.0, 1);
      // dubbed grey body
      s += '<path d="M40 50 Q45 43.5 66 43.5 Q90 44 97 50 Q90 56 66 56.5 Q45 56.5 40 50 Z" fill="url(#bg' + u + ')" stroke="#3d4247" stroke-width="0.8"/>';
      s += dubbingFuzz(44, 94, 50, 5.5, '#5b6167', 16, 0.2);
      s += ribbing(46, 94, 50, 5.5, '#3a3f44', 9, 0.7);
      // parachute post
      s += '<path d="M47 44 L46 17" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round"/>';
      s += '<path d="M47 44 L46 17" stroke="#e3edf2" stroke-width="3" stroke-linecap="round"/>';
      s += fibers(46, 18, spread(-100, -80, 5), 5, '#ffffff', 1.1);
      // horizontal parachute hackle
      s += fibers(46.5, 41, radial(26, 7), 15, '#8a6a45', 0.8, 1.2);
      s += fibers(46.5, 41, radial(13, 20), 11, '#c9b18a', 0.7, 1);
      s += '<ellipse cx="46.5" cy="41" rx="4" ry="2.6" fill="#5a4630"/>';
      s += threadHead(38, 50, '#2b2b2b');
      return s;
    },
    elk_hair_caddis: function (u) {
      var s = hook(u) + bodyGrad(u, '#e0bd7e', '#c99a52', '#8c6529');
      // palmered hackle under wing
      s += fibers(66, 50, radial(22, 3), 11, '#7a5526', 0.8, 0.8);
      // body
      s += '<path d="M40 51 Q46 44 68 44 Q90 44.5 97 51 Q90 57 68 57.5 Q46 57.5 40 51 Z" fill="url(#bg' + u + ')" stroke="#6e4d1f" stroke-width="0.8"/>';
      s += ribbing(46, 94, 51, 6, '#8a5f24', 8, 1.0);
      // flared elk-hair wing: layered hair strands from head back past the bend
      var hairs = '';
      for (var i = 0; i < 16; i++) {
        var t = i / 15;
        var sx = 40 + t * 2, sy = 45 - t * 1.5;
        var ex = 92 + t * 22, ey = 24 + t * 24;
        var cx = 66 + t * 10, cy = 26 + t * 10;
        hairs += '<path d="M' + sx + ' ' + sy + ' Q' + cx + ' ' + cy + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" stroke="' + (i % 3 === 0 ? '#f1dcb0' : i % 3 === 1 ? '#d8b67e' : '#b28c52') + '" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      }
      s += '<path d="M40 45 L60 27 L108 30 L116 44 L96 52 L42 50 Z" fill="#d9b780" opacity="0.55"/>';
      s += hairs;
      // butt ends of elk hair sticking forward over the eye
      s += fibers(40, 44, spread(190, 235, 6), 9, '#c8a56c', 1.3);
      s += threadHead(37, 48, '#3a2a17');
      return s;
    },
    bwo: function (u) {
      var s = hook(u) + bodyGrad(u, '#9aab6a', '#6f8748', '#465a2a');
      s += fibers(98, 50, [-16, -6, 4, 14], 18, '#7d8a5a', 0.8, 0.8);
      s += '<path d="M42 50 Q48 45.5 68 45.5 Q90 46 97 50 Q90 54.5 68 54.5 Q48 54.5 42 50 Z" fill="url(#bg' + u + ')" stroke="#3c4d22" stroke-width="0.7"/>';
      s += ribbing(48, 94, 50, 4.2, '#a9b985', 10, 0.6);
      // upright dun wings (smoky blue-grey)
      s += '<path d="M50 46 Q40 20 52 12 Q64 18 58 46 Z" fill="#a9bccb" stroke="#5c7183" stroke-width="0.9" opacity="0.92"/>';
      s += '<path d="M56 46 Q52 22 60 15 Q68 22 62 46 Z" fill="#8ea3b4" stroke="#5c7183" stroke-width="0.8" opacity="0.85"/>';
      s += '<path d="M50 20 L54 42 M53 18 L56 42 M56 20 L58 42" stroke="#6d8294" stroke-width="0.5" opacity="0.7"/>';
      // hackle
      s += fibers(46, 48, spread(-120, 120, 14), 9, '#6b7744', 0.8, 0.6);
      s += threadHead(40, 49, '#3b4426');
      return s;
    },
    foam_hopper: function (u) {
      var s = hook(u);
      // knotted rubber legs
      function leg(x, dir) {
        var kx = x + dir * 12, ky = 66;
        var ex = x + dir * 22, ey = 78;
        return '<path d="M' + x + ' 56 L' + kx + ' ' + ky + ' L' + ex + ' ' + ey + '" stroke="#caa23a" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<circle cx="' + kx + '" cy="' + ky + '" r="2" fill="#8a6a1a"/>' +
          '<circle cx="' + ex + '" cy="' + ey + '" r="1.6" fill="#8a6a1a"/>';
      }
      s += leg(58, -1) + leg(84, 1);
      s += '<path d="M50 56 L44 66 M90 55 L96 64" stroke="#b8922f" stroke-width="1.4" stroke-linecap="round"/>';
      // segmented foam body
      var seg = ['#f0cf63', '#e6bd45', '#dcae36'];
      for (var i = 0; i < 3; i++) {
        var x = 46 + i * 18;
        s += '<rect x="' + x + '" y="40" width="19" height="16" rx="5" fill="' + seg[i] + '" stroke="#8a6516" stroke-width="1.1"/>';
        s += '<path d="M' + (x + 3) + ' 43 L' + (x + 15) + ' 43" stroke="#fff2b8" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>';
      }
      // underbody
      s += '<rect x="48" y="52" width="50" height="5" rx="2.5" fill="#c8452d" opacity="0.85"/>';
      // wing case
      s += '<path d="M50 40 Q62 30 100 34 L102 42 L52 43 Z" fill="#b9712f" stroke="#6e3f12" stroke-width="1"/>';
      s += '<path d="M58 38 L98 37" stroke="#e0a566" stroke-width="0.9"/>';
      // head + eye + antennae
      s += '<circle cx="43" cy="47" r="6" fill="#d9ad3f" stroke="#8a6516" stroke-width="1"/>';
      s += '<circle cx="41.5" cy="45.5" r="1.8" fill="#1a1a1a"/>';
      s += '<path d="M40 43 L33 36 M43 42 L39 34" stroke="#6b4a14" stroke-width="0.9" stroke-linecap="round"/>';
      return s;
    },
    pheasant_tail: function (u) {
      var s = hook(u) + bodyGrad(u, '#a3653a', '#7a4526', '#4a2712');
      s += fibers(100, 51, [-14, -4, 6, 16], 18, '#6a3c1e', 1.0, 0.8);
      s += bead(u, 38, 50, 6.2, 'gold');
      s += '<path d="M44 51 Q50 44.5 70 44.5 Q92 45 99 51 Q92 57 70 57.5 Q50 57.5 44 51 Z" fill="url(#bg' + u + ')" stroke="#3f200e" stroke-width="0.8"/>';
      s += ribbing(48, 96, 51, 6, '#e0b04e', 9, 1.2);
      // thorax
      s += '<ellipse cx="50" cy="50.5" rx="7" ry="6" fill="#5b3118"/>';
      s += dubbingFuzz(45, 57, 50.5, 5.5, '#3f200e', 8, 0.4);
      // legs
      s += fibers(52, 54, spread(50, 120, 5), 8, '#5a3418', 0.9, 1);
      // wing case
      s += '<path d="M56 46 Q72 42 86 46 L84 49 L57 49 Z" fill="#3b2212" opacity="0.8"/>';
      return s;
    },
    hares_ear: function (u) {
      var s = hook(u) + bodyGrad(u, '#c9ab7d', '#a88a5e', '#6d5536');
      s += fibers(100, 51, [-12, -2, 8, 18], 14, '#7b6342', 1.2, 0.6);
      s += bead(u, 38, 50, 6, 'gold');
      s += '<path d="M44 51 Q50 42.5 70 42.5 Q92 43 99 51 Q92 59 70 59.5 Q50 59.5 44 51 Z" fill="url(#bg' + u + ')" stroke="#54402a" stroke-width="0.8"/>';
      s += dubbingFuzz(46, 97, 51, 7.5, '#6d5436', 30, 0.1);
      s += dubbingFuzz(46, 97, 51, 7.5, '#d8c39a', 14, 0.55);
      s += ribbing(48, 96, 51, 7.5, '#d9b25a', 7, 1.1);
      // wing case / thorax
      s += '<ellipse cx="51" cy="50" rx="8" ry="7" fill="#7a6242"/>';
      s += dubbingFuzz(44, 58, 50, 6.5, '#4f3d27', 10, 0.3);
      s += fibers(53, 55, spread(55, 125, 6), 9, '#5d472c', 1.0, 1.2);
      return s;
    },
    zebra_midge: function (u) {
      var s = hook(u);
      s += bead(u, 38, 50, 5.6, 'silver');
      s += '<path d="M44 50 Q66 48.5 99 51" stroke="#15191c" stroke-width="7" stroke-linecap="round" fill="none"/>';
      s += '<path d="M46 48.5 Q66 47.5 96 49.5" stroke="#4a545b" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.8"/>';
      // silver wire rib
      for (var i = 0; i < 9; i++) {
        var x = 48 + i * 5.6;
        s += '<path d="M' + x + ' 46.8 Q' + (x + 1.6) + ' 50 ' + x + ' 53.4" stroke="#e6eef2" stroke-width="1.3" fill="none" stroke-linecap="round"/>';
      }
      // small collar
      s += '<ellipse cx="45" cy="50" rx="2.2" ry="4.4" fill="#b9c4cb"/>';
      return s;
    },
    rs2_emerger: function (u) {
      var s = hook(u) + bodyGrad(u, '#b3bdc3', '#8a969e', '#5b666d');
      s += fibers(99, 50, [-10, 0, 10], 12, '#9aa5ac', 0.7, 0.5);
      s += '<path d="M42 50 Q48 45.8 68 45.8 Q90 46.2 98 50 Q90 54.2 68 54.2 Q48 54.2 42 50 Z" fill="url(#bg' + u + ')" stroke="#4b565d" stroke-width="0.7"/>';
      s += ribbing(48, 95, 50, 4, '#5d686f', 11, 0.6);
      // CDC / white antron wing tuft
      s += fibers(47, 46, spread(-150, -40, 11), 15, '#f7fafb', 1.3, 1.5);
      s += fibers(47, 46, spread(-140, -50, 7), 11, '#d6e0e6', 0.9, 1.2);
      // thorax
      s += '<ellipse cx="45" cy="49.5" rx="4.5" ry="4.6" fill="#6c777e"/>';
      s += threadHead(40, 49.5, '#4a5459');
      return s;
    },
    woolly_bugger: function (u) {
      var s = hook(u) + bodyGrad(u, '#4d6149', '#34452f', '#1d291b');
      // flowing marabou tail
      for (var i = 0; i < 9; i++) {
        var a = -30 + i * 7.5;
        var r = a * Math.PI / 180;
        var len = 26 + ((i * 5) % 7);
        var ex = 98 + Math.cos(r) * len, ey = 50 + Math.sin(r) * len;
        s += '<path d="M98 50 Q' + (104 + i).toFixed(1) + ' ' + (50 + Math.sin(r) * len * 0.4 + (i % 2 ? 3 : -3)).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" stroke="' + (i % 2 ? '#2c3a2a' : '#41543d') + '" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.9"/>';
      }
      s += bead(u, 38, 50, 6.4, 'gold');
      // palmered hackle (behind body)
      for (var k = 0; k < 7; k++) {
        var x = 48 + k * 7.5;
        s += fibers(x, 50, spread(-80, -100, 3).concat(spread(80, 100, 3)), 12 - k * 0.4, '#26331f', 1.0, 1.4);
      }
      s += '<path d="M44 50 Q50 42.5 70 42.5 Q92 43 98 50 Q92 57.5 70 57.5 Q50 57.5 44 50 Z" fill="url(#bg' + u + ')" stroke="#141c12" stroke-width="0.8"/>';
      s += ribbing(48, 95, 50, 7, '#1a2418', 8, 1.0);
      s += dubbingFuzz(46, 96, 50, 6.5, '#4a5d44', 18, 0.25);
      return s;
    },
    mini_sculpin: function (u) {
      var s = hook(u);
      // tail
      s += '<path d="M96 50 Q112 36 124 40 Q116 50 124 60 Q112 64 96 50 Z" fill="#8a7246" stroke="#4a3a1e" stroke-width="0.9"/>';
      s += '<path d="M100 50 L120 42 M100 50 L120 58 M100 50 L122 50" stroke="#5e4c2a" stroke-width="0.6" opacity="0.7"/>';
      // body
      s += bodyGrad(u, '#b09462', '#8c7448', '#5a4828');
      s += '<path d="M52 50 Q60 40 78 40 Q94 41 99 50 Q94 59 78 60 Q60 60 52 50 Z" fill="url(#bg' + u + ')" stroke="#44351a" stroke-width="0.8"/>';
      // mottling
      var mot = [[64, 46], [72, 53], [80, 45], [86, 54], [70, 49], [90, 49], [60, 54], [78, 50]];
      for (var i = 0; i < mot.length; i++) s += '<ellipse cx="' + mot[i][0] + '" cy="' + mot[i][1] + '" rx="2.6" ry="1.7" fill="' + (i % 2 ? '#4d3e20' : '#c9ad78') + '" opacity="0.75"/>';
      // dorsal/pectoral fins
      s += '<path d="M62 41 Q74 33 90 41 Z" fill="#7a663c" opacity="0.9"/>';
      // big mottled head with flared gill plates
      s += '<path d="M34 50 Q36 36 52 35 Q64 36 64 50 Q64 64 52 65 Q36 64 34 50 Z" fill="#9c8250" stroke="#44351a" stroke-width="0.9"/>';
      s += '<path d="M56 38 Q66 32 70 42 Q62 44 58 46 Z" fill="#6e5a34" opacity="0.9"/>';
      s += '<path d="M56 62 Q66 68 70 58 Q62 56 58 54 Z" fill="#6e5a34" opacity="0.9"/>';
      var hm = [[44, 42], [52, 44], [47, 57], [55, 56], [40, 50], [50, 50]];
      for (var j = 0; j < hm.length; j++) s += '<circle cx="' + hm[j][0] + '" cy="' + hm[j][1] + '" r="1.5" fill="' + (j % 2 ? '#4a3a1c' : '#c8ad77') + '" opacity="0.8"/>';
      // eyes
      s += '<circle cx="41" cy="44" r="3.2" fill="#f2cf4a" stroke="#2a2210" stroke-width="0.8"/><circle cx="41.3" cy="44" r="1.6" fill="#111"/>';
      s += '<circle cx="41" cy="56" r="3.2" fill="#f2cf4a" stroke="#2a2210" stroke-width="0.8"/><circle cx="41.3" cy="56" r="1.6" fill="#111"/>';
      return s;
    },
    slumpbuster: function (u) {
      var s = hook(u);
      // pine-squirrel tail sweeping back past the bend
      for (var i = 0; i < 14; i++) {
        var a = -34 + i * 5.2, r = a * Math.PI / 180;
        var len = 30 + ((i * 7) % 9);
        var ex = 92 + Math.cos(r) * len, ey = 50 + Math.sin(r) * len;
        s += '<path d="M92 50 Q' + (104).toFixed(1) + ' ' + (50 + Math.sin(r) * len * 0.45 + (i % 2 ? 2.5 : -2.5)).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" stroke="' + (i % 3 === 0 ? '#3a2a1c' : i % 3 === 1 ? '#6b4a2c' : '#8a6844') + '" stroke-width="1.7" fill="none" stroke-linecap="round" opacity="0.92"/>';
      }
      // flashabou strands mixed into the tail
      s += fibers(93, 50, [-14, -2, 10], 34, '#d94b3a', 0.8, 1.2);
      s += fibers(93, 50, [-8, 5], 32, '#f2c14e', 0.7, 1.2);
      // brass cone head
      s += '<defs><linearGradient id="cn' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="0.45" stop-color="#d9a441"/><stop offset="1" stop-color="#7a5314"/></linearGradient></defs>';
      s += '<path d="M30 50 L45 42.5 L45 57.5 Z" fill="url(#cn' + u + ')" stroke="#5a3c0c" stroke-width="0.9" stroke-linejoin="round"/>';
      s += '<path d="M34 49.5 L43 45" stroke="#fff6d0" stroke-width="1" stroke-linecap="round" opacity="0.85"/>';
      // dubbed olive-brown body
      s += bodyGrad(u, '#8a7a3e', '#5f5a2a', '#34341a');
      s += '<path d="M45 50 Q52 42.5 70 42.5 Q90 43 96 50 Q90 57.5 70 57.5 Q52 57.5 45 50 Z" fill="url(#bg' + u + ')" stroke="#26260f" stroke-width="0.8"/>';
      s += dubbingFuzz(48, 94, 50, 6.5, '#7d7240', 22, 0.3);
      s += ribbing(50, 94, 50, 6.5, '#e2c25a', 8, 1.2);
      // palmered schlappen collar behind the cone
      s += fibers(50, 50, radial(24, 5), 15, '#4a3320', 1.2, 2.2);
      s += fibers(50, 50, radial(12, 18), 11, '#7a5632', 1.0, 2.0);
      s += '<ellipse cx="48" cy="50" rx="2.6" ry="5" fill="#2e2114"/>';
      return s;
    },
    zonker: function (u) {
      var s = hook(u);
      // rabbit-strip tail extending beyond the bend
      s += '<path d="M92 52 Q110 50 128 56 Q124 62 112 61 Q100 60 92 57 Z" fill="#b9a58a" stroke="#6e5a40" stroke-width="0.8" stroke-linejoin="round"/>';
      s += '<path d="M96 56 Q110 55 124 58" stroke="#efe6d6" stroke-width="1.4" fill="none" opacity="0.8"/>';
      // beadhead
      s += bead(u, 38, 50, 6.2, 'silver');
      // silver mylar tinsel body with ribbing
      s += '<defs><linearGradient id="my' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#d6e0e6"/><stop offset="0.6" stop-color="#9fadb6"/><stop offset="1" stop-color="#5f6d76"/></linearGradient></defs>';
      s += '<path d="M44 50 Q50 43 70 43 Q92 43.5 97 50 Q92 57 70 57 Q50 57 44 50 Z" fill="url(#my' + u + ')" stroke="#4d5961" stroke-width="0.8"/>';
      // mylar segment lines
      for (var i = 0; i < 10; i++) {
        var x = 48 + i * 4.8;
        s += '<path d="M' + x + ' 44.2 L' + (x + 1.5) + ' 56" stroke="' + (i % 2 ? '#7f8d96' : '#ffffff') + '" stroke-width="0.9" opacity="0.8"/>';
      }
      s += '<path d="M48 46.5 Q70 45 94 47" stroke="#ffffff" stroke-width="1.2" fill="none" opacity="0.9"/>';
      // rabbit strip wing laid over the back, flowing past the tail
      s += '<path d="M42 45 Q60 36 84 38 Q106 40 126 46 Q122 51 108 49 Q86 47 66 47 Q52 47.5 42 49 Z" fill="#8d7658" stroke="#4f4030" stroke-width="0.9" stroke-linejoin="round"/>';
      s += '<path d="M44 45.5 Q64 39 86 40.5 Q108 42.5 124 47" stroke="#c9b596" stroke-width="1.6" fill="none" opacity="0.85"/>';
      // fur texture on the strip
      for (var k = 0; k < 16; k++) {
        var fx = 48 + k * 4.6;
        s += '<path d="M' + fx + ' ' + (44 - (k < 4 ? 0 : 1)) + ' L' + (fx + 4) + ' ' + (39.5 + k * 0.25) + '" stroke="' + (k % 2 ? '#5e4c36' : '#a8916f') + '" stroke-width="0.8" stroke-linecap="round"/>';
      }
      // dark dorsal stripe on rabbit
      s += '<path d="M46 43.5 Q70 37.5 100 41 Q114 43 125 46.5" stroke="#3b2f22" stroke-width="1.1" fill="none" opacity="0.7"/>';
      // red throat collar
      s += '<ellipse cx="45" cy="50" rx="2.4" ry="5.2" fill="#c8322a"/>';
      s += threadHead(42.5, 50, '#1d1d1d');
      return s;
    },
    muddler_minnow: function (u) {
      var s = hook(u);
      // mottled turkey tail
      s += '<path d="M94 50 Q112 42 126 44 Q122 50 126 56 Q112 58 94 50 Z" fill="#b89a62" stroke="#5e4a26" stroke-width="0.8" stroke-linejoin="round"/>';
      for (var t = 0; t < 5; t++) s += '<path d="M98 50 L' + (122 - t) + ' ' + (45 + t * 2.6) + '" stroke="#5a4524" stroke-width="0.7" opacity="' + (t % 2 ? 0.8 : 0.5) + '"/>';
      for (var m = 0; m < 6; m++) s += '<ellipse cx="' + (104 + m * 3.4) + '" cy="' + (48 + (m % 3) * 2.4) + '" rx="1.3" ry="0.9" fill="#4a3a1c" opacity="0.75"/>';
      // gold tinsel body
      s += '<defs><linearGradient id="gt' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="0.45" stop-color="#d8ad3e"/><stop offset="1" stop-color="#8a6516"/></linearGradient></defs>';
      s += '<path d="M56 50 Q60 45 76 45 Q92 45.5 97 50 Q92 55 76 55 Q60 55 56 50 Z" fill="url(#gt' + u + ')" stroke="#6b4d10" stroke-width="0.8"/>';
      for (var g = 0; g < 6; g++) s += '<path d="M' + (61 + g * 5.6) + ' 45.6 L' + (62.4 + g * 5.6) + ' 54.4" stroke="#8a6516" stroke-width="0.7" opacity="0.7"/>';
      // turkey wing slips over the back
      s += '<path d="M58 46 Q78 38 104 42 Q96 46 80 47.5 Q66 48 58 48.5 Z" fill="#8d7344" stroke="#4e3e1e" stroke-width="0.8" stroke-linejoin="round"/>';
      s += '<path d="M62 46 L100 43" stroke="#c9ad72" stroke-width="0.7" opacity="0.8"/>';
      // spun & clipped deer-hair head (large, flared collar)
      s += '<defs><radialGradient id="dh' + u + '" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#e6cf9c"/><stop offset="0.6" stop-color="#c2a268"/><stop offset="1" stop-color="#8a6c3c"/></radialGradient></defs>';
      s += fibers(46, 50, radial(40, 3), 19, '#a98a52', 1.0, 0.6);
      s += fibers(46, 50, radial(28, 9), 16, '#d9bf86', 0.9, 0.6);
      s += '<path d="M30 50 Q31 38 44 36 Q58 36 59 50 Q58 64 44 64 Q31 62 30 50 Z" fill="url(#dh' + u + ')" stroke="#5e4824" stroke-width="0.9"/>';
      // clipped hair texture
      for (var h = 0; h < 14; h++) {
        var ang = h * 25.7 * Math.PI / 180;
        var cx0 = 44.5 + Math.cos(ang) * 6, cy0 = 50 + Math.sin(ang) * 6.5;
        var cx1 = 44.5 + Math.cos(ang) * 12.5, cy1 = 50 + Math.sin(ang) * 13;
        s += '<path d="M' + cx0.toFixed(1) + ' ' + cy0.toFixed(1) + ' L' + cx1.toFixed(1) + ' ' + cy1.toFixed(1) + '" stroke="' + (h % 2 ? '#7a5e30' : '#efdcae') + '" stroke-width="0.7" opacity="0.7"/>';
      }
      s += '<ellipse cx="44" cy="50" rx="6" ry="6.5" fill="none" stroke="#8a6c3c" stroke-width="0.6" opacity="0.6"/>';
      // painted eyes
      s += '<circle cx="38" cy="44" r="2.6" fill="#f4f0dc" stroke="#2a2210" stroke-width="0.7"/><circle cx="38.2" cy="44" r="1.3" fill="#111"/>';
      s += '<circle cx="38" cy="56" r="2.6" fill="#f4f0dc" stroke="#2a2210" stroke-width="0.7"/><circle cx="38.2" cy="56" r="1.3" fill="#111"/>';
      return s;
    }
  };

  function getFlySVG(flyId, size) {
    size = size || 54;
    var h = Math.round(size * 0.64);
    var u = ++uid;
    var fn = FLIES[flyId] || FLIES.parachute_adams;
    return '<svg viewBox="14 6 118 86" width="' + size + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + fn(u) + '</svg>';
  }

  /* ---------------- Trout species ---------------- */
  var TROUT = {
    rainbow: {
      back: '#4f6b5a', upper: '#8fa596', flank: '#d5dee0', belly: '#f4f7f6',
      fin: '#8a9c90', tailFin: '#7f9285', spots: 'black', outline: '#22302a'
    },
    brown: {
      back: '#6e5222', upper: '#b08a3c', flank: '#dcb862', belly: '#f3e3b0',
      fin: '#a9833b', tailFin: '#9a7631', spots: 'brown', outline: '#2e2210'
    },
    cutthroat: {
      back: '#5d6632', upper: '#9d9a4c', flank: '#d2c37a', belly: '#f1e7bf',
      fin: '#9b8f45', tailFin: '#8a7f3c', spots: 'cutthroat', outline: '#2b2c14'
    },
    brook: {
      back: '#1f4438', upper: '#356a54', flank: '#5e9474', belly: '#ee8c3e',
      fin: '#d9742f', tailFin: '#3c6c57', spots: 'brook', outline: '#122a22'
    }
  };

  function troutSpots(kind, u) {
    var s = '';
    var i, x, y;
    function black(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#141a17" opacity="0.85"/>'; }
    if (kind === 'rainbow') {
      var pts = [[70, 30], [84, 27], [98, 29], [112, 27], [126, 30], [140, 30], [154, 33], [166, 36], [77, 36], [91, 34], [105, 35], [119, 34], [133, 36], [147, 38], [160, 41], [60, 36], [172, 40], [176, 45]];
      for (i = 0; i < pts.length; i++) s += black(pts[i][0], pts[i][1], 1.5);
      // tail spots
      var tp = [[30, 34], [24, 30], [36, 40], [26, 60], [32, 56], [22, 64], [38, 50], [30, 46]];
      for (i = 0; i < tp.length; i++) s += black(tp[i][0], tp[i][1], 1.3);
    } else if (kind === 'brown') {
      var bp = [[72, 30], [88, 28], [104, 30], [122, 29], [138, 32], [152, 35], [80, 38], [96, 36], [112, 37], [130, 38], [146, 41], [164, 40], [118, 45]];
      for (i = 0; i < bp.length; i++) s += '<circle cx="' + bp[i][0] + '" cy="' + bp[i][1] + '" r="1.9" fill="#2a1b0a"/>';
      var rp = [[86, 48], [102, 50], [118, 49], [134, 49], [150, 47], [94, 42], [126, 42], [162, 45]];
      for (i = 0; i < rp.length; i++) {
        s += '<circle cx="' + rp[i][0] + '" cy="' + rp[i][1] + '" r="3.4" fill="#f3ddb0" opacity="0.9"/>';
        s += '<circle cx="' + rp[i][0] + '" cy="' + rp[i][1] + '" r="2.1" fill="#c8401f"/>';
      }
    } else if (kind === 'cutthroat') {
      for (i = 0; i < 46; i++) {
        var t = i / 45;
        x = 52 + t * 128;
        y = 30 + ((i * 37) % 26);
        var r = 1.1 + t * 0.9;
        if (y < 34 && t < 0.3) continue;
        s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="#1d1d10" opacity="0.85"/>';
      }
      var ct = [[28, 36], [34, 44], [24, 52], [32, 58], [38, 50]];
      for (i = 0; i < ct.length; i++) s += black(ct[i][0], ct[i][1], 1.2);
    } else if (kind === 'brook') {
      // vermiculations on the back
      for (i = 0; i < 11; i++) {
        x = 60 + i * 11;
        s += '<path d="M' + x + ' 27 q3 -4 6 0 t6 0 t6 0" stroke="#d8e3b0" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.85"/>';
        s += '<path d="M' + (x + 4) + ' 33 q3 -3 6 0 t6 0" stroke="#cddaa4" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="0.7"/>';
      }
      var kp = [[84, 46], [100, 48], [116, 47], [132, 47], [148, 46], [108, 41], [140, 41], [92, 52]];
      for (i = 0; i < kp.length; i++) {
        s += '<circle cx="' + kp[i][0] + '" cy="' + kp[i][1] + '" r="3.3" fill="#7fb4d8" opacity="0.95"/>';
        s += '<circle cx="' + kp[i][0] + '" cy="' + kp[i][1] + '" r="1.9" fill="#d8322a"/>';
      }
      // pale yellow spots
      var yp = [[70, 40], [78, 36], [124, 38], [156, 40], [160, 50], [76, 50]];
      for (i = 0; i < yp.length; i++) s += '<circle cx="' + yp[i][0] + '" cy="' + yp[i][1] + '" r="1.3" fill="#f3e08a" opacity="0.9"/>';
    }
    return s;
  }

  function getTroutSVG(speciesId, size) {
    size = size || 64;
    var h = Math.round(size * 0.5);
    var p = TROUT[speciesId] || TROUT.rainbow;
    var u = ++uid;
    var body = 'M44 50 C52 30 80 22 112 22 C142 22 166 30 182 42 L190 50 L182 58 C166 70 142 78 112 78 C80 78 52 70 44 50 Z';
    var lowerFins = speciesId === 'brook';
    var finStroke = lowerFins ? '' : '';
    var s = '<svg viewBox="0 0 200 100" width="' + size + '" height="' + h + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<defs>' +
      '<linearGradient id="tb' + u + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + p.back + '"/><stop offset="0.32" stop-color="' + p.upper + '"/><stop offset="0.62" stop-color="' + p.flank + '"/><stop offset="1" stop-color="' + p.belly + '"/></linearGradient>' +
      '<linearGradient id="ts' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + (speciesId === 'rainbow' ? '#e58aa6' : speciesId === 'brown' ? '#d8a24a' : speciesId === 'cutthroat' ? '#d9a35a' : '#e8894a') + '" stop-opacity="0"/><stop offset="0.35" stop-color="' + (speciesId === 'rainbow' ? '#e58aa6' : '#d8a24a') + '" stop-opacity="0.75"/><stop offset="0.85" stop-color="' + (speciesId === 'rainbow' ? '#e27a9c' : '#d8a24a') + '" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="tc' + u + '"><path d="' + body + '"/></clipPath>' +
      '<radialGradient id="tsh' + u + '" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#0f2a33" stop-opacity="0.28"/><stop offset="1" stop-color="#0f2a33" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    // shadow
    s += '<ellipse cx="104" cy="86" rx="78" ry="6" fill="url(#tsh' + u + ')"/>';
    // tail
    s += '<path d="M48 50 L14 22 Q24 40 22 50 Q24 60 14 78 Z" fill="' + p.tailFin + '" stroke="' + p.outline + '" stroke-width="1.4" stroke-linejoin="round"/>';
    s += '<path d="M44 50 L20 30 M44 50 L18 50 M44 50 L20 70" stroke="' + p.outline + '" stroke-width="0.5" opacity="0.35"/>';
    // dorsal fin
    s += '<path d="M92 24 Q100 8 122 10 Q120 18 126 24 Z" fill="' + p.fin + '" stroke="' + p.outline + '" stroke-width="1.2" stroke-linejoin="round"/>';
    s += '<path d="M100 22 L104 12 M108 22 L111 11 M116 22 L118 12" stroke="' + p.outline + '" stroke-width="0.6" opacity="0.45"/>';
    // adipose
    s += '<path d="M150 28 Q156 22 162 28 Q157 30 154 32 Z" fill="' + p.fin + '" stroke="' + p.outline + '" stroke-width="0.9"/>';
    // body
    s += '<path d="' + body + '" fill="url(#tb' + u + ')" stroke="' + p.outline + '" stroke-width="1.6" stroke-linejoin="round"/>';
    s += '<g clip-path="url(#tc' + u + ')">';
    // lateral stripe / iridescent band
    if (speciesId === 'rainbow') {
      s += '<path d="M50 50 C90 44 140 44 186 49 L186 56 C140 57 90 58 50 55 Z" fill="url(#ts' + u + ')"/>';
      s += '<path d="M60 46 C100 41 150 42 184 47" stroke="#bfe3f0" stroke-width="1.2" fill="none" opacity="0.45"/>';
    } else if (speciesId !== 'brook') {
      s += '<path d="M50 50 C90 46 140 46 186 49" stroke="#f6e7b8" stroke-width="2" fill="none" opacity="0.25"/>';
    }
    s += troutSpots(p.spots, u);
    // gill plate
    s += '<path d="M160 30 Q152 50 160 70" stroke="' + p.outline + '" stroke-width="1" fill="none" opacity="0.45"/>';
    // belly sheen
    s += '<path d="M70 70 Q112 78 160 66" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.28"/>';
    s += '</g>';
    // pectoral fin
    s += '<path d="M150 62 Q138 76 126 80 Q140 74 154 66 Z" fill="' + (lowerFins ? '#e07a2e' : p.fin) + '" stroke="' + p.outline + '" stroke-width="1" stroke-linejoin="round"/>';
    // pelvic & anal fins
    if (lowerFins) {
      s += '<path d="M112 76 Q104 88 94 90 L104 80 Z" fill="#e07a2e" stroke="' + p.outline + '" stroke-width="0.9" stroke-linejoin="round"/>';
      s += '<path d="M112 76 L104 88" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/><path d="M109.5 78 L103 88" stroke="#111" stroke-width="1" stroke-linecap="round"/>';
      s += '<path d="M78 74 Q70 86 60 86 L70 76 Z" fill="#e07a2e" stroke="' + p.outline + '" stroke-width="0.9" stroke-linejoin="round"/>';
      s += '<path d="M78 74 L70 85" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/><path d="M75.5 76 L69 85" stroke="#111" stroke-width="1" stroke-linecap="round"/>';
      s += '<path d="M150 62 L140 74" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>';
    } else {
      s += '<path d="M108 76 Q100 88 92 88 L102 78 Z" fill="' + p.fin + '" stroke="' + p.outline + '" stroke-width="0.9" stroke-linejoin="round"/>';
      s += '<path d="M76 74 Q68 84 60 84 L70 75 Z" fill="' + p.fin + '" stroke="' + p.outline + '" stroke-width="0.9" stroke-linejoin="round"/>';
    }
    // cutthroat crimson slash
    if (speciesId === 'cutthroat') {
      s += '<path d="M166 62 Q173 66 180 64" stroke="#d3221a" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    // mouth + eye
    s += '<path d="M178 54 Q184 56 189 51" stroke="' + p.outline + '" stroke-width="1" fill="none" stroke-linecap="round"/>';
    s += '<circle cx="171" cy="43" r="4.2" fill="#f6f1dc" stroke="' + p.outline + '" stroke-width="0.9"/>';
    s += '<circle cx="171.6" cy="43" r="2.5" fill="#121212"/>';
    s += '<circle cx="172.6" cy="42" r="0.9" fill="#ffffff"/>';
    s += '</svg>';
    return s;
  }


  /* Realistic trout artwork (approved illustrations, transparent PNG) with SVG fallback. */
  var TROUT_IDS = { brown: 1, rainbow: 1, cutthroat: 1, brook: 1 };
  var TROUT_NAMES = { brown: 'Brown Trout', rainbow: 'Rainbow Trout', cutthroat: 'Cutthroat Trout', brook: 'Brook Trout' };
  function troutArt(speciesId, size) {
    size = size || 96;
    var id = TROUT_IDS[speciesId] ? speciesId : 'rainbow';
    return '<span class="trout-art" style="width:' + size + 'px">' +
      '<img src="assets/trout-' + id + '.png" alt="' + TROUT_NAMES[id] + '" draggable="false" decoding="async" ' +
      'onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline-block\'" />' +
      '<span class="trout-art-fallback" style="display:none">' + getTroutSVG(id, size) + '</span>' +
      '</span>';
  }

  return { troutArt: troutArt, getFinSVG: getFinSVG, getFinImage: getFinImage, getFlySVG: getFlySVG, getTroutSVG: getTroutSVG };
})();

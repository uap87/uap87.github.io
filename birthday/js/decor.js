/* ----------------------------------------------------------------------
   decor.js: the little craft-desk stickers, all drawn in code (original art).
   Exposes window.DECOR:
     DECOR.kinds[name] = { w: base width in px, twinkle?: bool }
     DECOR.svg(name)   -> an inline <svg> string (unique gradient ids each call)
---------------------------------------------------------------------- */
(function () {
  'use strict';

  let uid = 0;

  // Path for an n-pointed star.
  function star(cx, cy, R, r, rot, n) {
    rot = rot == null ? -90 : rot;
    n = n || 5;
    let d = '';
    for (let k = 0; k < n * 2; k++) {
      const rad = k % 2 ? r : R;
      const a = ((rot + (k * 180) / n) * Math.PI) / 180;
      d += (k ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2);
    }
    return d + 'Z';
  }

  const wrap = (vb, body) =>
    '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true">' + body + '</svg>';

  function glitterStar(u, c1, c2, d1, d2, edge) {
    const p = star(50, 54, 45, 20);
    return wrap('0 0 100 100',
      '<defs>' +
      '<linearGradient id="gs' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
      '<pattern id="gp' + u + '" width="9" height="9" patternUnits="userSpaceOnUse">' +
      '<circle cx="2" cy="2" r="1.1" fill="' + d1 + '"/><circle cx="6.5" cy="5.5" r="1" fill="' + d2 + '"/>' +
      '<circle cx="7" cy="1.2" r=".6" fill="#fff"/><circle cx="1.5" cy="7" r=".6" fill="#fff"/></pattern></defs>' +
      '<path d="' + p + '" fill="url(#gs' + u + ')" stroke="' + edge + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="' + p + '" fill="url(#gp' + u + ')"/>');
  }

  function tape(u, kind, c1, c2) {
    let pat;
    if (kind === 'dots') {
      pat = '<rect width="12" height="12" fill="' + c1 + '"/><circle cx="3" cy="3" r="1.7" fill="' + c2 + '"/><circle cx="9" cy="9" r="1.7" fill="' + c2 + '"/>';
    } else {
      pat = '<rect width="12" height="12" fill="' + c1 + '"/><rect width="6" height="12" fill="' + c2 + '"/>';
    }
    const t = kind === 'dots' ? '' : ' patternTransform="rotate(45)"';
    return wrap('0 0 120 36',
      '<defs><pattern id="tp' + u + '" width="12" height="12" patternUnits="userSpaceOnUse"' + t + '>' + pat + '</pattern></defs>' +
      '<path d="M5 0H115L120 4L115 8L120 12L115 16L120 20L115 24L120 28L115 32L120 35L115 36H5L0 32L5 28L0 24L5 20L0 16L5 12L0 8L5 4L0 1Z" fill="url(#tp' + u + ')" fill-opacity=".92"/>' +
      '<path d="M5 0H115L120 4L115 8L120 12L115 16L120 20L115 24L120 28L115 32L120 35L115 36H5L0 32L5 28L0 24L5 20L0 16L5 12L0 8L5 4L0 1Z" fill="#fff" fill-opacity=".18"/>');
  }

  const KINDS = {
    starBlue: { w: 64, twinkle: true, svg: (u) => glitterStar(u, '#4f8fd0', '#2f66a8', '#a9d2f5', '#1d4a86', '#2f66a8') },
    starGold: { w: 54, twinkle: true, svg: (u) => glitterStar(u, '#f6d985', '#dca93c', '#fff4c4', '#b98421', '#dca93c') },

    foilStar: {
      w: 70,
      svg: () => wrap('0 0 100 100',
        '<path d="' + star(50, 52, 40, 22) + '" fill="#58be5a" stroke="#58be5a" stroke-width="12" stroke-linejoin="round"/>' +
        '<path d="' + star(50, 50, 34, 19) + '" fill="none" stroke="#a6e8a3" stroke-width="2.2" stroke-linejoin="round" opacity=".75"/>' +
        '<g stroke="#3a9a43" stroke-width="1.4" opacity=".5"><path d="M50 52L50 12M50 52L88 40M50 52L74 88M50 52L26 88M50 52L12 40"/></g>' +
        '<ellipse cx="38" cy="34" rx="7" ry="3.4" fill="#fff" opacity=".45" transform="rotate(-35 38 34)"/>' +
        '<rect x="44" y="90" width="12" height="7" rx="2" fill="#3a9a43"/>'),
    },

    hat: {
      w: 78,
      svg: (u) => {
        let stripes = '';
        for (let k = 0; k < 6; k++) {
          const y = 34 + k * 19;
          stripes += '<path d="M0 ' + y + ' Q50 ' + (y + 14) + ' 100 ' + y + ' V' + (y + 11) + ' Q50 ' + (y + 25) + ' 0 ' + (y + 11) + 'Z"/>';
        }
        let fuzz = '';
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2;
          fuzz += '<line x1="' + (50 + 10 * Math.cos(a)).toFixed(1) + '" y1="' + (16 + 10 * Math.sin(a)).toFixed(1) +
            '" x2="' + (50 + 15 * Math.cos(a)).toFixed(1) + '" y2="' + (16 + 15 * Math.sin(a)).toFixed(1) + '"/>';
        }
        return wrap('0 0 100 134',
          '<defs><clipPath id="hc' + u + '"><path d="M50 18L94 120Q50 138 6 120Z"/></clipPath>' +
          '<radialGradient id="hp' + u + '" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8fe29b"/><stop offset="1" stop-color="#2f9a52"/></radialGradient></defs>' +
          '<g clip-path="url(#hc' + u + ')"><rect width="100" height="140" fill="#f7f4e1"/><g fill="#3a9d5c" opacity=".95">' + stripes + '</g>' +
          '<path d="M50 18L94 120Q50 138 6 120Z" fill="#fff" opacity=".0"/>' +
          '<path d="M50 18L20 120L6 120Z" fill="#000" opacity=".05"/></g>' +
          '<path d="M50 18L94 120Q50 138 6 120Z" fill="none" stroke="#2a7d48" stroke-width="2" stroke-linejoin="round"/>' +
          '<g stroke="#56c06f" stroke-width="2.4" stroke-linecap="round">' + fuzz + '</g>' +
          '<circle cx="50" cy="16" r="11" fill="url(#hp' + u + ')"/>');
      },
    },

    disco: {
      w: 84,
      twinkle: true,
      svg: (u) => {
        let lat = '';
        [-32, -16, 0, 16, 32].forEach((dy) => {
          lat += '<ellipse cx="50" cy="' + (62 + dy * 1.3) + '" rx="44" ry="' + Math.max(3, 14 * Math.cos((dy / 50) * Math.PI / 2)).toFixed(1) + '"/>';
        });
        let mer = '';
        [9, 20, 31, 40].forEach((rx) => { mer += '<ellipse cx="50" cy="62" rx="' + rx + '" ry="44"/>'; });
        let tiles = '';
        for (let k = 0; k < 34; k++) {
          const x = 12 + ((k * 37) % 76);
          const y = 22 + ((k * 53) % 82);
          const dx = x - 50, dy = y - 62;
          if (dx * dx + dy * dy < 38 * 38) {
            tiles += '<rect x="' + x + '" y="' + y + '" width="5" height="5" fill="#fff" opacity="' + (0.35 + ((k * 7) % 6) / 10).toFixed(2) + '"/>';
          }
        }
        return wrap('0 0 100 110',
          '<defs><radialGradient id="dg' + u + '" cx=".36" cy=".32" r=".85"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c6ccd6"/><stop offset="1" stop-color="#76808f"/></radialGradient>' +
          '<clipPath id="dc' + u + '"><circle cx="50" cy="62" r="44"/></clipPath></defs>' +
          '<rect x="46.5" y="0" width="7" height="14" rx="2.5" fill="#9aa3b0"/>' +
          '<circle cx="50" cy="62" r="44" fill="url(#dg' + u + ')"/>' +
          '<g clip-path="url(#dc' + u + ')"><g fill="none" stroke="#586170" stroke-opacity=".5" stroke-width=".9">' + lat + mer + '</g>' + tiles + '</g>' +
          '<circle cx="50" cy="62" r="44" fill="none" stroke="#6a7482" stroke-width="1.5" opacity=".6"/>');
      },
    },

    tapeBlue: { w: 96, svg: (u) => tape(u, 'dots', '#a9d3f3', '#ffffff') },
    tapeYellow: { w: 88, svg: (u) => tape(u, 'stripes', '#ffe9a0', '#fff6cf') },
    tapePink: { w: 82, svg: (u) => tape(u, 'stripes', '#f8c1d3', '#fde3ec') },

    pencil: {
      w: 122,
      svg: () => wrap('0 0 150 26',
        '<polygon points="2,13 26,4 26,22" fill="#f1d3a4"/>' +
        '<polygon points="2,13 10,9.8 10,16.2" fill="#3b3f4c"/>' +
        '<rect x="26" y="4" width="92" height="18" fill="#82bdec"/>' +
        '<rect x="26" y="4" width="92" height="5.5" fill="#b4dbf6"/>' +
        '<rect x="26" y="16.5" width="92" height="5.5" fill="#5a9fd6"/>' +
        '<rect x="118" y="4" width="12" height="18" fill="#cfd4dc"/>' +
        '<g stroke="#a9b0ba" stroke-width="1"><path d="M121 4V22M124.5 4V22M128 4V22"/></g>' +
        '<rect x="130" y="4" width="16" height="18" rx="4" fill="#f1a4b9"/>'),
    },

    clip: {
      w: 26,
      svg: () => wrap('0 0 40 90',
        '<path d="M13 64V22a9 9 0 0 1 18 0V68a14 14 0 0 1-28 0V30" fill="none" stroke="#97a3b4" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M16.5 62V24a5.5 5.5 0 0 1 11 0V66" fill="none" stroke="#dfe6ee" stroke-width="1" stroke-linecap="round" opacity=".8"/>'),
    },

    heart: {
      w: 64,
      svg: (u) => {
        const hp = 'M50 84C14 58 4 36 14 20C24 6 42 10 50 24C58 10 76 6 86 20C96 36 86 58 50 84Z';
        return wrap('0 0 100 92',
          '<defs>' +
          '<pattern id="gh' + u + '" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fff"/><rect width="7" height="14" fill="#e8667a" fill-opacity=".55"/><rect width="14" height="7" fill="#e8667a" fill-opacity=".55"/></pattern>' +
          '<pattern id="dn' + u + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#86a6d0"/><rect width="6" height="1.2" fill="#6d8fbb"/></pattern>' +
          '</defs>' +
          '<path d="' + hp + '" fill="url(#gh' + u + ')" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
          '<g transform="translate(50 46) scale(.66) translate(-50 -46)"><path d="' + hp + '" fill="url(#dn' + u + ')"/>' +
          '<path d="' + hp + '" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="6 5" transform="translate(50 46) scale(.88) translate(-50 -46)" opacity=".85"/></g>');
      },
    },

    smiley: {
      w: 46,
      svg: () => wrap('0 0 60 60',
        '<circle cx="30" cy="30" r="25" fill="#ffc7a6" stroke="#fff" stroke-width="5"/>' +
        '<circle cx="22" cy="26" r="2.4" fill="#5b3a2e"/><circle cx="38" cy="26" r="2.4" fill="#5b3a2e"/>' +
        '<path d="M20 35Q30 44 40 35" fill="none" stroke="#5b3a2e" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="15.5" cy="34" r="3.6" fill="#ff9c9c" opacity=".55"/><circle cx="44.5" cy="34" r="3.6" fill="#ff9c9c" opacity=".55"/>'),
    },

    sun: {
      w: 60,
      twinkle: true,
      svg: (u) => wrap('0 0 80 80',
        '<defs><radialGradient id="sg' + u + '" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffc928"/></radialGradient></defs>' +
        '<circle cx="40" cy="40" r="37" fill="#ffe27a" opacity=".35"/>' +
        '<circle cx="40" cy="40" r="27" fill="url(#sg' + u + ')" stroke="#fff" stroke-width="4"/>' +
        '<path d="M26 37Q30 33 34 37M46 37Q50 33 54 37" fill="none" stroke="#7a5a1c" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M33 46Q40 52 47 46" fill="none" stroke="#7a5a1c" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="25" cy="45" r="3.8" fill="#ff9c7a" opacity=".6"/><circle cx="55" cy="45" r="3.8" fill="#ff9c7a" opacity=".6"/>'),
    },

    flower: {
      w: 48,
      svg: () => {
        let petals = '';
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          petals += '<circle cx="' + (30 + 13 * Math.cos(a)).toFixed(1) + '" cy="' + (30 + 13 * Math.sin(a)).toFixed(1) + '" r="10" fill="#f7a8c4" stroke="#fff" stroke-width="3"/>';
        }
        return wrap('0 0 60 60', petals + '<circle cx="30" cy="30" r="8" fill="#ffd75e" stroke="#fff" stroke-width="2"/>');
      },
    },

    cloud: {
      w: 80,
      svg: (u) => wrap('0 0 100 62',
        '<defs><linearGradient id="cl' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e3f1fc"/></linearGradient></defs>' +
        '<path d="M22 54Q5 54 6 40Q7 27 21 26Q23 10 40 11Q52 4 62 15Q78 9 85 24Q98 26 95 40Q94 54 80 54Z" fill="url(#cl' + u + ')" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>' +
        '<circle cx="38" cy="34" r="2" fill="#6d8fbb" opacity=".7"/><circle cx="58" cy="34" r="2" fill="#6d8fbb" opacity=".7"/>' +
        '<path d="M43 40Q48 44 53 40" fill="none" stroke="#6d8fbb" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>'),
    },

    cake: {
      w: 170,
      svg: (u) => {
        const dripX = [30, 48, 66, 84, 102, 120];
        const dripL = [16, 26, 14, 30, 18, 24];
        let drips = '';
        dripX.forEach((x, k) => {
          drips += '<rect x="' + (x - 5.5) + '" y="70" width="11" height="' + (dripL[k] + 14) + '" rx="5.5" fill="#fffdf6" stroke="#ecdcc0" stroke-width="1.6"/>';
        });
        const sc = ['#e8667a', '#4f8fd0', '#f5c84b', '#58be5a', '#f08a3a'];
        let sprinkles = '';
        for (let k = 0; k < 22; k++) {
          const ang = k * 2.4;
          const rr = 8 + ((k * 13) % 44);
          const x = 80 + rr * Math.cos(ang);
          const y = 70 + rr * 0.22 * Math.sin(ang);
          sprinkles += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="5" height="2" rx="1" fill="' + sc[k % 5] + '" transform="rotate(' + ((k * 47) % 180) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
        }
        const cx = [52, 66, 80, 94, 108];
        const cc = ['#6fb6e8', '#f26d6d', '#f5c84b', '#6fb6e8', '#f26d6d'];
        let candles = '';
        cx.forEach((x, k) => {
          candles += '<rect x="' + (x - 3) + '" y="36" width="6" height="32" rx="1.5" fill="' + cc[k] + '"/>' +
            '<path d="M' + (x - 3) + ' 44L' + (x + 3) + ' 41M' + (x - 3) + ' 53L' + (x + 3) + ' 50M' + (x - 3) + ' 62L' + (x + 3) + ' 59" stroke="#fff" stroke-width="1.6" opacity=".7"/>' +
            '<g class="flame" style="animation-delay:' + (k * 0.23).toFixed(2) + 's"><path d="M' + x + ' 22C' + (x + 5.5) + ' 28 ' + (x + 4) + ' 35 ' + x + ' 35C' + (x - 4) + ' 35 ' + (x - 5.5) + ' 28 ' + x + ' 22Z" fill="#ffb347"/>' +
            '<path d="M' + x + ' 27C' + (x + 2.5) + ' 30 ' + (x + 2) + ' 34 ' + x + ' 34C' + (x - 2) + ' 34 ' + (x - 2.5) + ' 30 ' + x + ' 27Z" fill="#fff2a6"/></g>' +
            '<path class="smoke" style="animation-delay:' + (k * 0.08).toFixed(2) + 's" d="M' + x + ' 34q-4-5 0-10t0-10q-3-4 0-9" opacity="0" fill="none" stroke="#aeb8c4" stroke-width="2" stroke-linecap="round"/>';
        });
        return wrap('0 0 160 150',
          '<defs><linearGradient id="ck' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7e8"/><stop offset="1" stop-color="#f0dcc0"/></linearGradient></defs>' +
          '<ellipse cx="80" cy="132" rx="76" ry="15" fill="#eef3f9" stroke="#c9d6e3" stroke-width="2"/>' +
          '<path d="M22 70V116Q22 129 80 131Q138 129 138 116V70Z" fill="url(#ck' + u + ')" stroke="#e3cfae" stroke-width="2"/>' +
          drips +
          '<ellipse cx="80" cy="70" rx="58" ry="14" fill="#fffdf6" stroke="#ecdcc0" stroke-width="2"/>' +
          sprinkles + candles);
      },
    },
  };

  /* ---------------- personalised stickers ---------------- */
  const f1 = (n) => n.toFixed(1);

  Object.assign(KINDS, {
    // cheddar jalapeño bagel, seen from above
    bagel: {
      w: 98,
      svg: (u) => {
        const ring = 'M5 50a45 43 0 1 0 90 0a45 43 0 1 0-90 0ZM36 50a14 13 0 1 0 28 0a14 13 0 1 0-28 0Z';
        let cheese = '', crisp = '', jal = '';
        for (let k = 0; k < 8; k++) {
          const a = ((k * 45 + 12) * Math.PI) / 180;
          const x = 50 + 31 * Math.cos(a), y = 50 + 29 * Math.sin(a);
          const rot = k * 45 + 12 + 90;
          cheese += '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="13" ry="8.5" transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')" fill="#f8c04a" stroke="#e08c1d" stroke-width="1.4"/>';
          const cx2 = x + 4 * Math.cos(a + 1.2), cy2 = y + 4 * Math.sin(a + 1.2);
          crisp += '<ellipse cx="' + f1(cx2) + '" cy="' + f1(cy2) + '" rx="4.2" ry="2.3" transform="rotate(' + (rot + 30) + ' ' + f1(cx2) + ' ' + f1(cy2) + ')" fill="#d9801a" opacity=".55"/>';
        }
        for (let k = 0; k < 10; k++) {
          const a = ((k * 36 + 22) * Math.PI) / 180;
          const rr = 29 + ((k % 3) - 1) * 6;
          const x = 50 + rr * Math.cos(a), y = 50 + rr * 0.94 * Math.sin(a);
          jal += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="4.7" fill="#a9d65f" stroke="#3f8a2c" stroke-width="1.8"/>' +
            '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="1.8" fill="#eef8bd"/>' +
            '<circle cx="' + f1(x + 2.3) + '" cy="' + f1(y - 1.2) + '" r=".7" fill="#f4f1c8"/><circle cx="' + f1(x - 1.8) + '" cy="' + f1(y + 1.9) + '" r=".7" fill="#f4f1c8"/>';
        }
        return wrap('0 0 100 100',
          '<defs><radialGradient id="bg' + u + '" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#efc686"/><stop offset=".6" stop-color="#d9a05b"/><stop offset="1" stop-color="#b8782f"/></radialGradient>' +
          '<clipPath id="bc' + u + '"><path d="' + ring + '" clip-rule="evenodd"/></clipPath></defs>' +
          '<path d="' + ring + '" fill="url(#bg' + u + ')" fill-rule="evenodd"/>' +
          '<g clip-path="url(#bc' + u + ')">' + cheese + crisp + jal + '</g>' +
          '<ellipse cx="50" cy="50" rx="14" ry="13" fill="none" stroke="#8f561d" stroke-width="2.6" opacity=".55"/>' +
          '<path d="' + ring + '" fill="none" stroke="#a9692a" stroke-width="1.6" fill-rule="evenodd"/>' +
          '<path d="M16 34Q24 18 42 12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".35"/>');
      },
    },

    // clear iced-coffee cup (generic, no branding) with a little maple leaf
    icedCoffee: {
      w: 60,
      svg: (u) => wrap('0 0 70 128',
        '<defs><linearGradient id="ic' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e6d0"/><stop offset=".4" stop-color="#d4aa7c"/><stop offset="1" stop-color="#8d6039"/></linearGradient>' +
        '<clipPath id="icc' + u + '"><path d="M12 36L58 36L53 114Q35 121 17 114Z"/></clipPath></defs>' +
        '<path d="M44 34L53 5" stroke="#f08fa6" stroke-width="5.5" stroke-linecap="round"/>' +
        '<path d="M12 36L58 36L53 114Q35 121 17 114Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>' +
        '<g clip-path="url(#icc' + u + ')"><rect x="8" y="44" width="56" height="80" fill="url(#ic' + u + ')"/>' +
        '<rect x="8" y="36" width="56" height="14" fill="#fbf1e1"/>' +
        '<path d="M36 40L30 108" stroke="#f08fa6" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M17 44L21 108" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".5"/>' +
        '<circle cx="46" cy="62" r="1.6" fill="#fff" opacity=".7"/><circle cx="50" cy="80" r="1.3" fill="#fff" opacity=".7"/><circle cx="43" cy="96" r="1.5" fill="#fff" opacity=".7"/><circle cx="27" cy="72" r="1.2" fill="#fff" opacity=".6"/></g>' +
        '<g transform="translate(35 84) scale(.24) translate(-50 -50)"><path d="M50 6L58 24L70 18L68 40L90 34L82 52L96 60L72 70L74 80L54 76L54 96L46 96L46 76L26 80L28 70L4 60L18 52L10 34L32 40L30 18L42 24Z" fill="#e5484d"/></g>' +
        '<path d="M12 36L58 36L53 114Q35 121 17 114Z" fill="none" stroke="#cfdde8" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M8 36Q35 0 62 36Z" fill="#fff" fill-opacity=".72" stroke="#d3e2ed" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<rect x="7" y="34" width="56" height="7" rx="3.5" fill="#fff" stroke="#d3e2ed" stroke-width="1.6"/>' +
        '<path d="M44 34L50 12" stroke="#f08fa6" stroke-width="5.5" stroke-linecap="round"/>' +
        '<path d="M20 26Q26 14 34 10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>'),
    },

    // magic wand with a few sparkles (a plain wand, no logos)
    wand: {
      w: 118,
      svg: (u) => wrap('0 0 170 44',
        '<defs><linearGradient id="wd' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824b"/><stop offset="1" stop-color="#6c4122"/></linearGradient></defs>' +
        '<path d="M6 22L112 15L146 11.5Q162 11 164 22Q162 33 146 32.5L112 29Z" fill="url(#wd' + u + ')" stroke="#4b2c15" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<path d="M10 21L146 14.5" stroke="#dcab72" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>' +
        '<path d="M121 14.4V30.2M134 12.6V31.8" stroke="#432611" stroke-width="2" stroke-linecap="round"/>' +
        '<circle cx="158" cy="22" r="9" fill="#8a5530" stroke="#4b2c15" stroke-width="1.4"/>' +
        '<path d="' + star(4, 9, 6, 1.8, -90, 4) + '" fill="#ffe27a" stroke="#fff6c4" stroke-width=".8"/>' +
        '<path d="' + star(14, 36, 4.6, 1.5, -90, 4) + '" fill="#bfe3ff"/>' +
        '<path d="' + star(26, 8, 3.6, 1.2, -90, 4) + '" fill="#ffe27a"/>' +
        '<circle cx="20" cy="20" r="1.3" fill="#fff"/><circle cx="34" cy="30" r="1.1" fill="#ffe27a"/><circle cx="8" cy="30" r="1" fill="#fff"/>'),
    },

    // a pile of books, seen from above
    bookStack: {
      w: 100,
      svg: () => {
        const book = (x, y, w, h, rot, c1, c2) => {
          const cx = x + w / 2, cy = y + h / 2;
          return '<g transform="rotate(' + rot + ' ' + f1(cx) + ' ' + f1(cy) + ')">' +
            '<rect x="' + (x + 2) + '" y="' + (y + 3) + '" width="' + w + '" height="' + h + '" rx="3" fill="#1f3550" opacity=".22"/>' +
            '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c1 + '"/>' +
            '<rect x="' + x + '" y="' + y + '" width="9" height="' + h + '" rx="3" fill="' + c2 + '"/>' +
            '<rect x="' + (x + 9) + '" y="' + y + '" width="1.6" height="' + h + '" fill="#fff" opacity=".25"/>' +
            '<rect x="' + (x + 18) + '" y="' + f1(y + h * 0.3) + '" width="' + (w - 32) + '" height="7" rx="1.5" fill="#fff6dc" opacity=".92"/>' +
            '<rect x="' + (x + 24) + '" y="' + f1(y + h * 0.3 + 12) + '" width="' + (w - 44) + '" height="3" rx="1.5" fill="#fff6dc" opacity=".7"/>' +
            '<rect x="' + (x + 1) + '" y="' + (y + h - 4) + '" width="' + (w - 2) + '" height="4" rx="2" fill="#fbf5e4"/></g>';
        };
        return wrap('0 0 120 108',
          book(10, 28, 96, 68, -7, '#3b5ba0', '#2d467f') +
          book(18, 20, 82, 60, 6, '#3ea3a0', '#2f827f') +
          book(28, 14, 64, 48, -3, '#c8506a', '#a53d55'));
      },
    },

    // an open book
    openBook: {
      w: 120,
      svg: (u) => {
        let l1 = '', l2 = '';
        for (let k = 0; k < 8; k++) {
          const y = 34 + k * 7.2;
          l1 += '<path d="M18 ' + f1(y + 1) + 'Q40 ' + f1(y - 3) + ' 62 ' + f1(y + 3) + '" />';
          l2 += '<path d="M78 ' + f1(y + 3) + 'Q100 ' + f1(y - 3) + ' 122 ' + f1(y + 1) + '" />';
        }
        return wrap('0 0 140 108',
          '<defs><linearGradient id="ob' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".5" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>' +
          '<rect x="4" y="12" width="132" height="84" rx="5" fill="#35508a"/>' +
          '<path d="M10 18Q38 12 70 22Q102 12 130 18V88Q102 80 70 90Q38 80 10 88Z" fill="#fffdf7" stroke="#e2dac7" stroke-width="1.4"/>' +
          '<rect x="58" y="20" width="24" height="70" fill="url(#ob' + u + ')"/>' +
          '<g fill="none" stroke="#9fb2c7" stroke-width="1.5" stroke-linecap="round">' + l1 + l2 + '</g>' +
          '<path d="M70 88L70 104L64 99L58 104L58 88Z" fill="#e0566f"/>');
      },
    },

    // vinyl record peeking out of its sleeve
    vinyl: {
      w: 112,
      svg: (u) => {
        let grooves = '';
        for (let r = 19; r <= 44; r += 3.2) grooves += '<circle cx="96" cy="54" r="' + f1(r) + '"/>';
        const sector = (a1, a2) => {
          const p = (a) => [96 + 46 * Math.cos((a * Math.PI) / 180), 54 + 46 * Math.sin((a * Math.PI) / 180)];
          const A = p(a1), B = p(a2);
          return '<path d="M96 54L' + f1(A[0]) + ' ' + f1(A[1]) + 'A46 46 0 0 1 ' + f1(B[0]) + ' ' + f1(B[1]) + 'Z" fill="#fff" opacity=".1"/>';
        };
        return wrap('0 0 144 108',
          '<circle cx="96" cy="54" r="46" fill="#1b1d24"/>' +
          '<g fill="none" stroke="#3a3d48" stroke-width=".7">' + grooves + '</g>' +
          sector(-70, -35) + sector(110, 145) +
          '<circle cx="96" cy="54" r="16" fill="#a9d3f3"/><circle cx="96" cy="54" r="12" fill="none" stroke="#fff" stroke-width="1.2" opacity=".85"/>' +
          '<path d="' + star(96, 54, 6, 2.6) + '" fill="#fff"/><circle cx="96" cy="54" r="2" fill="#dcecf8" stroke="#1b1d24" stroke-width=".6"/>' +
          '<rect x="2" y="10" width="82" height="90" rx="3" fill="#f6f1e6" stroke="#d9d1bf" stroke-width="1.4"/>' +
          '<circle cx="43" cy="42" r="18" fill="#bfe3f3"/><circle cx="48" cy="36" r="8" fill="#fff6c8"/>' +
          '<path d="M25 50Q34 42 43 50T61 50V62H25Z" fill="#7fb7e0"/>' +
          '<rect x="12" y="76" width="42" height="3.6" rx="1.8" fill="#c9bfa8"/><rect x="12" y="84" width="28" height="3" rx="1.5" fill="#ddd5c2"/>');
      },
    },

    // christmas tree sticker
    tree: {
      w: 72,
      svg: (u) => {
        const t1 = 'M45 14L69 52L21 52Z', t2 = 'M45 32L77 78L13 78Z', t3 = 'M45 52L85 104L5 104Z';
        return wrap('0 0 90 122',
          '<defs><linearGradient id="tr' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3fa66a"/><stop offset="1" stop-color="#226f45"/></linearGradient></defs>' +
          '<g fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"><path d="' + t1 + '"/><path d="' + t2 + '"/><path d="' + t3 + '"/><rect x="36" y="100" width="18" height="16" rx="2"/></g>' +
          '<rect x="37" y="100" width="16" height="15" rx="2" fill="#8a5a33"/>' +
          '<path d="' + t3 + '" fill="url(#tr' + u + ')"/><path d="' + t2 + '" fill="url(#tr' + u + ')"/><path d="' + t1 + '" fill="url(#tr' + u + ')"/>' +
          '<path d="M30 62Q45 70 62 60M22 90Q45 100 70 88M34 40Q45 46 56 40" fill="none" stroke="#ffe58a" stroke-width="2" stroke-dasharray="1 4.5" stroke-linecap="round"/>' +
          '<circle cx="34" cy="70" r="3.6" fill="#e5484d"/><circle cx="58" cy="66" r="3.6" fill="#f6c94a"/><circle cx="26" cy="96" r="3.6" fill="#6fb6e8"/>' +
          '<circle cx="48" cy="86" r="3.6" fill="#e5484d"/><circle cx="68" cy="94" r="3.6" fill="#f6c94a"/><circle cx="45" cy="48" r="3.2" fill="#6fb6e8"/>' +
          '<path d="' + star(45, 11, 9, 4) + '" fill="#f6c94a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="' + star(45, 11, 9, 4) + '" fill="#f6c94a"/>');
      },
    },

    // maple leaf
    mapleLeaf: {
      w: 58,
      svg: () => wrap('0 0 100 100',
        '<path d="M50 6L58 24L70 18L68 40L90 34L82 52L96 60L72 70L74 80L54 76L54 96L46 96L46 76L26 80L28 70L4 60L18 52L10 34L32 40L30 18L42 24Z" fill="#e5484d" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M50 90V40M50 56L28 44M50 56L72 44M50 70L30 66M50 70L70 66" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>'),
    },

    snowflake: {
      w: 58,
      svg: () => {
        let arms = '';
        for (let k = 0; k < 6; k++) {
          arms += '<g transform="rotate(' + k * 60 + ' 50 50)"><path d="M50 50V8M50 26L40 16M50 26L60 16M50 38L43 31M50 38L57 31"/></g>';
        }
        return wrap('0 0 100 100',
          '<g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>' +
          '<g fill="none" stroke="#7db4de" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>' +
          '<circle cx="50" cy="50" r="4" fill="#7db4de"/>');
      },
    },

    // paper plane with a dotted flight path (travel)
    paperPlane: {
      w: 100,
      svg: () => wrap('0 0 130 92',
        '<path d="M2 84C22 84 26 58 50 62" fill="none" stroke="#6f9fd0" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 7"/>' +
        '<path d="M8 40L124 8L60 84Z" fill="#fff" stroke="#9bb8d3" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M8 40L124 8L66 54Z" fill="#e3f0fb"/>' +
        '<path d="M66 54L60 84L40 62Z" fill="#c3dcef"/>' +
        '<path d="M8 40L124 8L60 84Z" fill="none" stroke="#9bb8d3" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M124 8L66 54L40 62" fill="none" stroke="#9bb8d3" stroke-width="1.2" stroke-linejoin="round"/>'),
    },

    music: {
      w: 42,
      svg: () => {
        const parts = '<ellipse cx="15" cy="63" rx="10" ry="7.4" transform="rotate(-22 15 63)"/><ellipse cx="45" cy="55" rx="10" ry="7.4" transform="rotate(-22 45 55)"/>' +
          '<rect x="22" y="16" width="4.6" height="46"/><rect x="52" y="8" width="4.6" height="46"/><path d="M22 16L56.6 8V21L22 29Z"/>';
        return wrap('0 0 70 80',
          '<g fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round">' + parts + '</g>' +
          '<g fill="#2f6aa8">' + parts + '</g>');
      },
    },
  });

  /* ---------------- round 3: more of her favourite things ---------------- */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  Object.assign(KINDS, {
    // sugar-dusted rainbow candy straps (no packaging / branding)
    sourStraps: {
      w: 104,
      svg: (u) => {
        const sets = [
          ['#ff7a9a', '#b7e35a', '#5fd3d6', '#4b8fe0'],
          ['#5fd3d6', '#ff7a9a', '#4b8fe0', '#b7e35a'],
          ['#b7e35a', '#4b8fe0', '#ff7a9a', '#5fd3d6'],
        ];
        const pos = [[8, 20, -8], [12, 42, 4], [6, 62, -2]];
        let body = '';
        pos.forEach((p, i) => {
          const x = p[0], y = p[1], rot = p[2], w = 104, h = 20;
          const id = 'sc' + u + i;
          let bands = '';
          sets[i].forEach((c, k) => { bands += '<rect x="' + x + '" y="' + (y + k * 5) + '" width="' + w + '" height="5.2" fill="' + c + '"/>'; });
          body += '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' +
            '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5"/></clipPath>' +
            '<rect x="' + (x + 1.5) + '" y="' + (y + 2.5) + '" width="' + w + '" height="' + h + '" rx="5" fill="#1f3550" opacity=".15"/>' +
            '<g clip-path="url(#' + id + ')">' + bands + '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#sg' + u + ')"/></g>' +
            '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/></g>';
        });
        return wrap('0 0 120 92',
          '<defs><pattern id="sg' + u + '" width="7" height="7" patternUnits="userSpaceOnUse">' +
          '<circle cx="1.2" cy="1.5" r=".75" fill="#fff" opacity=".9"/><circle cx="4.6" cy="3.2" r=".6" fill="#fff" opacity=".75"/>' +
          '<circle cx="2.6" cy="5.6" r=".7" fill="#fff" opacity=".85"/><circle cx="6.2" cy="6.3" r=".45" fill="#fff" opacity=".7"/>' +
          '<circle cx="5.8" cy=".6" r=".4" fill="#fff" opacity=".6"/></pattern></defs>' + body);
      },
    },

    // peanut butter cups in their orange paper, one with a bite (no branding)
    pbCups: {
      w: 96,
      svg: (u) => {
        const cup = (cx, cy, r, bite) => {
          let ridges = '';
          for (let k = 0; k < 28; k++) {
            const a = (k / 28) * Math.PI * 2;
            ridges += 'M' + f1(cx + r * 0.8 * Math.cos(a)) + ' ' + f1(cy + r * 0.8 * Math.sin(a)) +
              'L' + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
          }
          const cr = r * 0.78;
          let inner = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f28a2a"/>' +
            '<path d="' + ridges + '" stroke="#d4681a" stroke-width="1.3"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + cr + '" fill="#5b351f"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + f1(cr - 1.5) + '" fill="none" stroke="#7a4a2c" stroke-width="2.4" stroke-dasharray="2.2 2.2"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + f1(cr * 0.72) + '" fill="#66402a"/>' +
            '<ellipse cx="' + f1(cx - cr * 0.3) + '" cy="' + f1(cy - cr * 0.35) + '" rx="' + f1(cr * 0.28) + '" ry="' + f1(cr * 0.12) + '" fill="#fff" opacity=".22" transform="rotate(-30 ' + f1(cx - cr * 0.3) + ' ' + f1(cy - cr * 0.35) + ')"/>';
          if (!bite) return inner;
          const bx = cx + r * 0.72, by = cy - r * 0.55;
          const bites = [[bx, by, r * 0.36], [bx + r * 0.2, by + r * 0.34, r * 0.3], [bx - r * 0.3, by - r * 0.1, r * 0.28]];
          let pb = '', holes = '';
          bites.forEach((b) => {
            pb += '<circle cx="' + f1(b[0]) + '" cy="' + f1(b[1]) + '" r="' + f1(b[2] + 4.5) + '" fill="#e2a95e"/>';
            holes += '<circle cx="' + f1(b[0]) + '" cy="' + f1(b[1]) + '" r="' + f1(b[2]) + '" fill="#000"/>';
          });
          return '<mask id="bm' + u + '"><rect width="120" height="90" fill="#fff"/>' + holes + '</mask>' +
            '<clipPath id="bk' + u + '"><circle cx="' + cx + '" cy="' + cy + '" r="' + f1(cr) + '"/></clipPath>' +
            '<g mask="url(#bm' + u + ')">' + inner + '<g clip-path="url(#bk' + u + ')">' + pb + '</g></g>';
        };
        return wrap('0 0 120 90', cup(38, 50, 32, false) + cup(84, 38, 28, true));
      },
    },

    // a fluffy pillow on a folded knit blanket
    pillow: {
      w: 108,
      svg: (u) => wrap('0 0 130 104',
        '<defs><pattern id="kn' + u + '" width="10" height="9" patternUnits="userSpaceOnUse">' +
        '<rect width="10" height="9" fill="#a9d3f3"/><path d="M0 1L5 6L10 1" fill="none" stroke="#8cc0e8" stroke-width="2"/></pattern></defs>' +
        '<rect x="8" y="34" width="118" height="64" rx="8" fill="#1f3550" opacity=".14"/>' +
        '<rect x="6" y="30" width="118" height="64" rx="8" fill="url(#kn' + u + ')"/>' +
        '<rect x="6" y="30" width="118" height="14" rx="7" fill="#c3e3f8"/>' +
        '<path d="M10 92h110" stroke="#fff" stroke-width="3" stroke-dasharray="2 4" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M18 10Q46 2 78 9Q86 32 78 56Q46 64 18 56Q10 32 18 10Z" fill="#fff" stroke="#d9e4ee" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M26 18Q46 14 70 18M26 48Q46 52 70 48" fill="none" stroke="#e3ebf3" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M30 30Q40 34 48 30" fill="none" stroke="#e3ebf3" stroke-width="2" stroke-linecap="round"/>' +
        '<g fill="#6f8fb0" font-family="Caveat, \'Comic Sans MS\', cursive" font-weight="700">' +
        '<text x="90" y="24" font-size="15">z</text><text x="100" y="15" font-size="12">z</text><text x="108" y="8" font-size="9">z</text></g>'),
    },

    // a pair of concert tickets (plain text, no official artwork)
    tickets: {
      w: 116,
      svg: (u) => {
        const ticket = (x, y, w, h, rot, c1, c2, seat) => {
          const m = y + h / 2;
          const d = 'M' + x + ' ' + y + 'H' + (x + w) + 'V' + (m - 6) + 'A6 6 0 0 0 ' + (x + w) + ' ' + (m + 6) +
            'V' + (y + h) + 'H' + x + 'V' + (m + 6) + 'A6 6 0 0 0 ' + x + ' ' + (m - 6) + 'Z';
          const gid = 'tk' + u + seat;
          const sx = x + w - 24;
          return '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + m + ')">' +
            '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
            '<path d="' + d + '" fill="#1f3550" opacity=".15" transform="translate(1.5 2.5)"/>' +
            '<path d="' + d + '" fill="url(#' + gid + ')"/>' +
            '<path d="M' + sx + ' ' + (y + 4) + 'V' + (y + h - 4) + '" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 3"/>' +
            '<text x="' + (x + 12) + '" y="' + (y + 13) + '" font-family="\'Courier New\', monospace" font-size="6.5" letter-spacing="1" fill="#4a3a7a">ADMIT ONE</text>' +
            '<text x="' + (x + 11) + '" y="' + (y + 31) + '" font-family="\'Arial Black\', Impact, sans-serif" font-weight="900" font-size="14.5" fill="#3a2a6b">ERAS TOUR</text>' +
            '<text x="' + (x + 12) + '" y="' + (y + 42) + '" font-family="\'Courier New\', monospace" font-size="6" letter-spacing=".8" fill="#4a3a7a">SEC 26 · ROW 1</text>' +
            '<text transform="translate(' + (sx + 14) + ' ' + m + ') rotate(-90)" text-anchor="middle" font-family="\'Arial Black\', Impact, sans-serif" font-size="8" fill="#3a2a6b">SEAT ' + seat + '</text>' +
            '<path d="' + star(x + w - 34, y + 10, 4, 1.8) + '" fill="#fff" opacity=".9"/></g>';
        };
        return wrap('0 0 140 100',
          ticket(14, 40, 118, 50, 7, '#f6b8d1', '#c9b6f2', 14) +
          ticket(6, 10, 118, 50, -6, '#c9b6f2', '#a9d3f3', 13));
      },
    },

    // beaded friendship bracelet; spells CONFIG.braceletText (default "26")
    bracelet: {
      w: 84,
      svg: (u, o) => {
        const text = String((o && o.text) || '26').toUpperCase().slice(0, 9);
        const n = 22, R = 40, cx = 60, cy = 60;
        const step = 360 / n;
        const start = -90 - ((text.length - 1) / 2) * step;
        const cols = ['#f7a8c4', '#a9d3f3', '#ffe27a', '#c9b6f2', '#a6e3b4', '#ffffff', '#ffb38a'];
        let beads = '';
        for (let k = 0; k < n; k++) {
          const ang = start + k * step;
          const a = (ang * Math.PI) / 180;
          const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
          if (k < text.length) {
            beads += '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(ang + 90) + ')">' +
              '<rect x="-6.5" y="-6.5" width="13" height="13" rx="2.5" fill="#fff" stroke="#cfd6de" stroke-width="1"/>' +
              '<text y="4" text-anchor="middle" font-family="\'Arial Black\', Impact, sans-serif" font-size="10" fill="#26364d">' + esc(text[k]) + '</text></g>';
          } else {
            const c = cols[k % cols.length];
            beads += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="6" fill="' + c + '" stroke="#fff" stroke-width="1"/>' +
              '<circle cx="' + f1(x - 2) + '" cy="' + f1(y - 2) + '" r="1.6" fill="#fff" opacity=".8"/>';
          }
        }
        return wrap('0 0 120 120',
          '<circle cx="60" cy="60" r="40" fill="none" stroke="#e7d9c7" stroke-width="1.6"/>' + beads);
      },
    },

    // purple butterfly
    butterfly: {
      w: 62,
      svg: (u) => {
        const wings = '<path d="M50 40C40 14 14 4 8 18C2 32 22 44 48 44Z"/><path d="M50 40C60 14 86 4 92 18C98 32 78 44 52 44Z"/>' +
          '<path d="M48 44C30 48 16 64 26 72C36 80 46 62 49 48Z"/><path d="M52 44C70 48 84 64 74 72C64 80 54 62 51 48Z"/>';
        return wrap('0 0 100 82',
          '<defs><linearGradient id="bf' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a4f2"/><stop offset="1" stop-color="#7b4fc9"/></linearGradient></defs>' +
          '<g fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round">' + wings + '</g>' +
          '<g fill="url(#bf' + u + ')">' + wings + '</g>' +
          '<g fill="#fff" opacity=".55"><circle cx="22" cy="20" r="4"/><circle cx="78" cy="20" r="4"/><circle cx="32" cy="62" r="3"/><circle cx="68" cy="62" r="3"/></g>' +
          '<ellipse cx="50" cy="46" rx="3.2" ry="15" fill="#3b2a55"/>' +
          '<path d="M49 32Q44 20 38 18M51 32Q56 20 62 18" fill="none" stroke="#3b2a55" stroke-width="1.6" stroke-linecap="round"/>');
      },
    },
  });

  Object.assign(KINDS, {
    // soft-serve sundae in a clear cup with fudge + a long spoon (generic, no branding)
    sundae: {
      w: 66,
      svg: (u) => wrap('0 0 80 118',
        '<defs><linearGradient id="su' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#efe6d6"/></linearGradient>' +
        '<clipPath id="suc' + u + '"><path d="M12 52H68L60 110Q40 116 20 110Z"/></clipPath></defs>' +
        '<path d="M50 70L70 4" stroke="#fff" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M50 70L70 4" stroke="#e9eef3" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="69.5" cy="7" rx="5" ry="3" transform="rotate(-73 69.5 7)" fill="#dfe6ee"/>' +
        '<path d="M12 52H68L60 110Q40 116 20 110Z" fill="#fff" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>' +
        '<g clip-path="url(#suc' + u + ')"><rect x="8" y="50" width="70" height="70" fill="url(#su' + u + ')"/>' +
        '<path d="M8 66Q22 74 36 64T66 68V58H8Z" fill="#5a3320"/>' +
        '<path d="M22 70Q24 88 20 100M44 66Q48 86 44 98" fill="none" stroke="#5a3320" stroke-width="5" stroke-linecap="round" opacity=".85"/>' +
        '<path d="M16 58L20 108" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/></g>' +
        '<path d="M12 52H68L60 110Q40 116 20 110Z" fill="none" stroke="#cfdde8" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M16 54Q14 38 28 36Q30 24 42 24Q56 24 56 36Q68 38 64 54Z" fill="#fffaf0" stroke="#eadfcb" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M28 36Q36 34 42 40M42 24Q38 16 44 10" fill="none" stroke="#eadfcb" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M18 50Q28 44 34 52Q42 44 50 52Q58 46 64 52" fill="none" stroke="#5a3320" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="26" cy="30" r="1.4" fill="#fff"/>'),
    },

    // thick blended treat in a cup, held upside down (the classic), with a spoon (generic, no branding)
    blizzard: {
      w: 62,
      svg: (u) => {
        let bits = '';
        const cols = ['#5a3320', '#e5484d', '#f6c94a', '#6fb6e8', '#5a3320', '#7a4a2c'];
        for (let k = 0; k < 16; k++) {
          const x = 18 + ((k * 23) % 44), y = 20 + ((k * 17) % 26);
          bits += '<rect x="' + x + '" y="' + y + '" width="5" height="3.6" rx="1" fill="' + cols[k % cols.length] + '" transform="rotate(' + ((k * 41) % 180) + ' ' + x + ' ' + y + ')"/>';
        }
        return wrap('0 0 80 122',
          '<defs><linearGradient id="bz' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3f8fc"/><stop offset="1" stop-color="#d9e6f0"/></linearGradient></defs>' +
          '<path d="M40 12V-6" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' +
          '<path d="M40 12V-6" stroke="#e5484d" stroke-width="4.5" stroke-linecap="round"/>' +
          '<path d="M10 16Q8 8 18 10Q26 4 34 10Q42 4 50 10Q58 4 64 10Q74 8 70 18L68 48H12Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' +
          '<path d="M10 16Q8 8 18 10Q26 4 34 10Q42 4 50 10Q58 4 64 10Q74 8 70 18L68 48H12Z" fill="#fbf3e2" stroke="#eadfcb" stroke-width="1.6" stroke-linejoin="round"/>' +
          bits +
          '<path d="M10 48H70L64 116H16Z" fill="#fff" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>' +
          '<path d="M10 48H70L64 116H16Z" fill="url(#bz' + u + ')" stroke="#c7d6e3" stroke-width="1.6" stroke-linejoin="round"/>' +
          '<rect x="9" y="46" width="62" height="7" rx="2" fill="#6fb6e8"/>' +
          '<path d="M14 70H66M15 90H65" stroke="#e5484d" stroke-width="4" opacity=".85"/>' +
          '<path d="' + star(40, 80, 7, 3) + '" fill="#f6c94a"/>' +
          '<path d="M18 58L22 110" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>');
      },
    },
  });

  // height / width, used to space stickers out
  const AR = {
    starBlue: 1, starGold: 1, foilStar: 1, hat: 1.34, disco: 1.1, tapeBlue: 0.3, tapeYellow: 0.3, tapePink: 0.3,
    pencil: 0.173, clip: 2.25, heart: 0.92, smiley: 1, sun: 1, flower: 1, cloud: 0.62, cake: 0.94,
    bagel: 1, icedCoffee: 1.83, wand: 0.26, bookStack: 0.9, openBook: 0.77, vinyl: 0.75, tree: 1.36,
    mapleLeaf: 1, snowflake: 1, paperPlane: 0.71, music: 1.14,
    sourStraps: 0.77, pbCups: 0.75, pillow: 0.8, tickets: 0.71, bracelet: 1, butterfly: 0.82,
    sundae: 1.48, blizzard: 1.53,
  };
  Object.keys(KINDS).forEach((k) => { KINDS[k].ar = AR[k] || 1; });

  window.DECOR = {
    kinds: KINDS,
    svg: function (name, opts) {
      const k = KINDS[name];
      return k ? k.svg('d' + (uid++), opts || {}) : '';
    },
  };
})();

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
            '<path d="M' + x + ' 27C' + (x + 2.5) + ' 30 ' + (x + 2) + ' 34 ' + x + ' 34C' + (x - 2) + ' 34 ' + (x - 2.5) + ' 30 ' + x + ' 27Z" fill="#fff2a6"/></g>';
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

  window.DECOR = {
    kinds: KINDS,
    svg: function (name) {
      const k = KINDS[name];
      return k ? k.svg('d' + (uid++)) : '';
    },
  };
})();

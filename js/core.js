/* كادر — core: fonts, themes, photo, Arabic text layout */
window.KD = (function () {
  'use strict';

  var FAM = {
    display: 'Alexandria',
    text: 'IBM Plex Sans Arabic',
    readex: 'Readex Pro',
    kufi: 'Noto Kufi Arabic',
    rubik: 'Rubik',
    mono: 'IBM Plex Mono'
  };

  var THEMES = [
    { id: 'ember', name: 'نار',   accent: '#E2483D', on: '#FCF7F0', ink: '#0C0C0D', paper: '#F5F2EB' },
    { id: 'gold',  name: 'ذهب',   accent: '#CFA552', on: '#15120B', ink: '#0E0D0A', paper: '#F2EDE2' },
    { id: 'ice',   name: 'أزرق',  accent: '#6FA8DC', on: '#0A1016', ink: '#0B0F14', paper: '#EDF1F5' },
    { id: 'lime',  name: 'ليمون', accent: '#C9DF55', on: '#12140A', ink: '#101208', paper: '#F0F2E6' },
    { id: 'mono',  name: 'رمادي', accent: '#E9E6DE', on: '#111111', ink: '#101011', paper: '#F4F3EF' }
  ];

  var FILTERS = {
    none: 'none',
    bw: 'grayscale(1) contrast(1.06)',
    contrast: 'contrast(1.18) saturate(1.05)',
    warm: 'sepia(.18) saturate(1.12) contrast(1.02)',
    cool: 'saturate(.88) hue-rotate(-8deg) brightness(1.02)',
    fade: 'contrast(.9) saturate(.76) brightness(1.06)'
  };

  /* ---------- type ---------- */

  function fontStr(size, weight, family) {
    return (weight || 400) + ' ' + Math.round(size) + 'px "' + family + '"';
  }

  function isArabic(s) { return /[\u0600-\u06FF]/.test(String(s || '')); }

  /* real ascent/descent of the family so blocks centre optically */
  function metrics(ctx, size, weight, family) {
    ctx.font = fontStr(size, weight, family);
    var m = ctx.measureText('أبجد هوز حطي كلمن سعفص');
    var asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    if (!asc || !isFinite(asc)) asc = size * 0.78;
    if (!desc || !isFinite(desc)) desc = size * 0.26;
    return { asc: asc, desc: desc };
  }

  /* Arabic lines never start with closing punctuation */
  var NO_START = '،؛؟!:.,»)]}٪%…';

  function wrap(ctx, text, maxW) {
    var paras = String(text == null ? '' : text).replace(/\r/g, '').split('\n');
    var out = [];
    paras.forEach(function (p) {
      p = p.replace(/[ \t]+/g, ' ').trim();
      if (!p) return;
      var words = p.split(' ');
      var cur = '';
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        var t = cur ? cur + ' ' + w : w;
        if (!cur || ctx.measureText(t).width <= maxW) { cur = t; continue; }
        if (NO_START.indexOf(w.charAt(0)) >= 0) { cur = t; continue; }
        out.push(cur);
        cur = w;
      }
      if (cur) out.push(cur);
    });
    return out.length ? out : [' '];
  }

  /* shrink to fit width + line count */
  function fit(ctx, text, o) {
    var family = o.family || FAM.display, weight = o.weight || 700;
    var maxLines = o.maxLines || 4, maxW = o.maxW;
    var min = o.min || Math.round(o.max * 0.4);
    var lhRatio = o.lh || 1.16;
    var size = Math.round(o.max), lines, widest, i;
    for (;;) {
      ctx.font = fontStr(size, weight, family);
      lines = wrap(ctx, text, maxW);
      widest = 0;
      for (i = 0; i < lines.length; i++) widest = Math.max(widest, ctx.measureText(lines[i]).width);
      if ((lines.length <= maxLines && widest <= maxW + 1) || size <= min) break;
      size = Math.max(min, size - 2);
    }
    var mt = metrics(ctx, size, weight, family);
    var lh = size * lhRatio;
    return {
      size: size, lines: lines, lh: lh, asc: mt.asc, desc: mt.desc,
      height: (lines.length - 1) * lh + mt.asc + mt.desc,
      family: family, weight: weight
    };
  }

  /* shrink until the stacked block also fits a height */
  function fitBox(ctx, text, o) {
    var min = o.min || Math.round(o.max * 0.4);
    var maxLines = o.maxLines || 99;
    var size = Math.round(o.max), res;
    for (;;) {
      res = fit(ctx, text, { maxW: o.maxW, maxLines: maxLines, family: o.family, weight: o.weight, max: size, min: size, lh: o.lh });
      if ((res.height <= o.maxH && res.lines.length <= maxLines) || size <= min) return res;
      size = Math.max(min, size - 2);
    }
  }

  function fitLine(ctx, text, o) {
    var family = o.family || FAM.display, weight = o.weight || 600;
    var size = Math.round(o.max), min = o.min || Math.round(o.max * 0.5);
    while (size > min) {
      ctx.font = fontStr(size, weight, family);
      if (ctx.measureText(text).width <= o.maxW) break;
      size -= 1;
    }
    ctx.font = fontStr(size, weight, family);
    return size;
  }

  /* draw a fitted block; top = top edge of the text block */
  function block(ctx, b, x, top, align, color) {
    ctx.save();
    ctx.font = fontStr(b.size, b.weight, b.family);
    ctx.fillStyle = color;
    ctx.textAlign = align || 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = 'rtl';
    for (var i = 0; i < b.lines.length; i++) {
      ctx.fillText(b.lines[i], x, top + b.asc + i * b.lh);
    }
    ctx.restore();
  }

  /* small label; Arabic never gets letter-spacing (it breaks the joins) */
  function label(ctx, text, x, y, o) {
    o = o || {};
    if (!text) return 0;
    var size = o.size || 22, family = o.family || FAM.text, weight = o.weight || 500;
    var arabic = isArabic(text);
    var track = o.track || 0;
    ctx.save();
    ctx.font = fontStr(size, weight, family);
    ctx.fillStyle = o.color || '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = arabic ? 'rtl' : 'ltr';
    ctx.textAlign = o.align || 'left';
    var total = 0, i;
    if (track && !arabic) {
      var chars = String(text).split('');
      for (i = 0; i < chars.length; i++) total += ctx.measureText(chars[i]).width + track;
      total -= track;
      var cx = o.align === 'right' ? x - total : o.align === 'center' ? x - total / 2 : x;
      var prev = ctx.textAlign;
      ctx.textAlign = 'left';
      for (i = 0; i < chars.length; i++) {
        ctx.fillText(chars[i], cx, y);
        cx += ctx.measureText(chars[i]).width + track;
      }
      ctx.textAlign = prev;
    } else {
      total = ctx.measureText(text).width;
      ctx.fillText(text, x, y);
    }
    ctx.restore();
    return total;
  }

  /* name + handle on one line, aligned to the grid */
  function credit(ctx, T, o) {
    if (!T.name) return;
    var size = o.size || 32;
    var hasHandle = !!T.footer;
    var ns = fitLine(ctx, T.name, {
      maxW: (o.x1 - o.x0) * (hasHandle ? 0.62 : 1),
      max: size, min: Math.round(size * 0.5),
      family: o.family || FAM.display, weight: o.weight || 600
    });
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textBaseline = 'alphabetic';
    ctx.font = fontStr(ns, o.weight || 600, o.family || FAM.display);
    ctx.fillStyle = o.color || '#fff';
    ctx.textAlign = 'right';
    ctx.fillText(T.name, o.x1, o.y);
    ctx.restore();
    if (hasHandle) {
      label(ctx, T.footer, o.x0, o.y - Math.round(ns * 0.06), {
        size: Math.round(ns * 0.55), weight: 500, family: FAM.mono,
        color: o.sub || 'rgba(255,255,255,.6)', align: 'left', track: Math.round(ns * 0.05)
      });
    }
  }

  /* ---------- photo ---------- */

  function coverRect(img, box, p) {
    p = p || {};
    var z = p.zoom || 1;
    var scale = Math.max(box.w / img.width, box.h / img.height) * z;
    var w = img.width * scale, h = img.height * scale;
    var px = p.px == null ? 0.5 : p.px, py = p.py == null ? 0.5 : p.py;
    return { x: box.x + (box.w - w) * px, y: box.y + (box.h - h) * py, w: w, h: h };
  }

  function photo(ctx, img, box, p, filter) {
    if (!img) return;
    var r = coverRect(img, box, p);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.filter = FILTERS[filter || 'none'] || 'none';
    ctx.drawImage(img, r.x, r.y, r.w, r.h);
    ctx.restore();
  }

  /* two-colour photo: ink in the shadows, accent in the highlights */
  function duotone(ctx, img, box, p, shadow, highlight, strength) {
    if (!img) return;
    var r = coverRect(img, box, p);
    var s = strength == null ? 0.85 : strength;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.filter = 'grayscale(1) contrast(1.12)';
    ctx.drawImage(img, r.x, r.y, r.w, r.h);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = highlight;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = strength == null ? 1 : strength;
    ctx.fillStyle = shadow;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.restore();
  }

  function grad(ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function hair(ctx, x1, y1, x2, y2, color, w) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(255,255,255,.28)';
    ctx.lineWidth = w || 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function circle(ctx, cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }

  /* ---------- font loading ---------- */

  function loadFonts() {
    if (!document.fonts) return Promise.resolve();
    var jobs = [];
    var specs = [
      [FAM.display, [400, 500, 600, 700, 800]],
      [FAM.text, [300, 400, 500, 600, 700]],
      [FAM.readex, [300, 400, 500, 600, 700]],
      [FAM.kufi, [400, 500, 600, 700, 800]],
      [FAM.rubik, [400, 500, 600, 700]],
      [FAM.mono, [400, 500, 600]]
    ];
    specs.forEach(function (s) {
      s[1].forEach(function (w) {
        try { jobs.push(document.fonts.load(w + ' 64px "' + s[0] + '"', 'أبجد هوز Abc123')); } catch (e) {}
      });
    });
    return Promise.all(jobs).then(function () { return document.fonts.ready; });
  }

  return {
    FAM: FAM, THEMES: THEMES, FILTERS: FILTERS,
    fontStr: fontStr, isArabic: isArabic, metrics: metrics, wrap: wrap,
    fit: fit, fitBox: fitBox, fitLine: fitLine, block: block, label: label, credit: credit,
    photo: photo, duotone: duotone, coverRect: coverRect, grad: grad, hair: hair, circle: circle,
    loadFonts: loadFonts
  };
})();

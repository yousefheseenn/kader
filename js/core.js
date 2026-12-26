/* كادر — core: type, palettes, photo */
window.KD = (function () {
  'use strict';

  var FAM = { display: 'Alexandria', text: 'IBM Plex Sans Arabic' };

  /* white space first, one strong accent */
  var PALETTES = [
    { id: 'paper', name: 'ورق',  bg: '#F4F1EA', ink: '#111111', sub: '#6F6A61', accent: '#C0392B' },
    { id: 'white', name: 'أبيض', bg: '#FFFFFF', ink: '#0A0A0A', sub: '#787878', accent: '#1B4DD8' },
    { id: 'black', name: 'أسود', bg: '#0C0C0D', ink: '#F2EFE9', sub: '#9C978E', accent: '#D8B25A' },
    { id: 'char',  name: 'فحم',  bg: '#17181A', ink: '#EFEDE8', sub: '#9A968E', accent: '#C7E06A' }
  ];

  var TREATS = [
    { id: 'natural', name: 'طبيعي', css: 'contrast(1.05) saturate(.93)' },
    { id: 'mono', name: 'أبيض و أسود', css: 'grayscale(1) contrast(1.05)' },
    { id: 'soft', name: 'هادي', css: 'saturate(.58) contrast(1.02) brightness(1.02)' }
  ];

  function fontStr(size, weight, family) {
    return (weight || 400) + ' ' + Math.round(size) + 'px "' + family + '"';
  }

  function isArabic(s) { return /[\u0600-\u06FF]/.test(String(s || '')); }

  /* real ascent/descent so a block centres optically */
  function metrics(ctx, size, weight, family) {
    ctx.font = fontStr(size, weight, family);
    var m = ctx.measureText('أبجد هوز حطي كلمن');
    var asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    if (!asc || !isFinite(asc)) asc = size * 0.78;
    if (!desc || !isFinite(desc)) desc = size * 0.24;
    return { asc: asc, desc: desc };
  }

  /* an Arabic line never starts with closing punctuation */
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
        /* a single word wider than the column gets broken, never spilled */
        if (!cur && ctx.measureText(w).width > maxW) {
          var piece = '';
          for (var j = 0; j < w.length; j++) {
            if (piece && ctx.measureText(piece + w.charAt(j)).width > maxW) { out.push(piece); piece = ''; }
            piece += w.charAt(j);
          }
          cur = piece;
          continue;
        }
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

  /* one size for every line: shrink until the quote fits width + line count */
  function fitOnce(ctx, text, o, maxW) {
    var family = o.family || FAM.display, weight = o.weight || 700;
    var maxLines = o.maxLines || 4;
    var min = Math.max(12, o.min || Math.round(o.max * 0.42));
    var lhRatio = o.lh || 1.34;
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
    var lh = Math.round(size * lhRatio);
    return {
      size: size, lines: lines, lh: lh, asc: mt.asc, desc: mt.desc,
      height: (lines.length - 1) * lh + mt.asc + mt.desc,
      family: family, weight: weight, widest: widest
    };
  }

  /* a last line holding one short word looks unfinished: narrow the column
     once or twice so the words spread over the lines instead */
  function orphan(ctx, b) {
    if (b.lines.length < 2) return false;
    var last = b.lines[b.lines.length - 1];
    if (last.indexOf(' ') >= 0) return false;
    ctx.font = fontStr(b.size, b.weight, b.family);
    return ctx.measureText(last).width < b.widest * 0.42;
  }

  function fit(ctx, text, o) {
    var maxW = o.maxW, b = fitOnce(ctx, text, o, maxW), guard = 0;
    while (orphan(ctx, b) && guard++ < 2) {
      maxW = Math.round(maxW * 0.9);
      b = fitOnce(ctx, text, o, maxW);
    }
    return b;
  }

  /* top = top edge of the text block */
  function drawBlock(ctx, b, x, top, align, color) {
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

  /* small line: Arabic never takes letter-spacing (it breaks the joins) */
  function label(ctx, text, x, y, o) {
    o = o || {};
    if (!text) return 0;
    var size = o.size || 22, family = o.family || FAM.text, weight = o.weight || 500;
    var arabic = isArabic(text);
    ctx.save();
    ctx.font = fontStr(size, weight, family);
    ctx.fillStyle = o.color || '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.direction = arabic ? 'rtl' : 'ltr';
    ctx.textAlign = o.align || 'right';
    if ('letterSpacing' in ctx) ctx.letterSpacing = (arabic ? 0 : (o.track || 0)) + 'px';
    ctx.fillText(text, x, y);
    var w = ctx.measureText(text).width;
    ctx.restore();
    return w;
  }

  function coverRect(img, box, p) {
    p = p || {};
    var z = p.zoom || 1;
    var scale = Math.max(box.w / img.width, box.h / img.height) * z;
    var w = img.width * scale, h = img.height * scale;
    var px = p.px == null ? 0.5 : p.px, py = p.py == null ? 0.5 : p.py;
    return { x: box.x + (box.w - w) * px, y: box.y + (box.h - h) * py, w: w, h: h };
  }

  function treatCss(id) {
    for (var i = 0; i < TREATS.length; i++) if (TREATS[i].id === id) return TREATS[i].css;
    return 'none';
  }

  function drawPhoto(ctx, img, box, p, treatId) {
    if (!img) return;
    var r = coverRect(img, box, p);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.filter = treatCss(treatId);
    ctx.drawImage(img, r.x, r.y, r.w, r.h);
    ctx.restore();
  }

  function rule(ctx, x, y, w, h, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    ctx.restore();
  }

  function loadFonts() {
    if (!document.fonts) return Promise.resolve();
    var jobs = [], i, j;
    var specs = [
      [FAM.display, [400, 500, 600, 700, 800]],
      [FAM.text, [300, 400, 500, 600]]
    ];
    for (i = 0; i < specs.length; i++) {
      for (j = 0; j < specs[i][1].length; j++) {
        try { jobs.push(document.fonts.load(specs[i][1][j] + ' 64px "' + specs[i][0] + '"', 'أبجد هوز Abc123')); } catch (e) {}
      }
    }
    return Promise.all(jobs).then(function () { return document.fonts.ready; });
  }

  return {
    FAM: FAM, PALETTES: PALETTES, TREATS: TREATS,
    fontStr: fontStr, isArabic: isArabic, metrics: metrics, wrap: wrap, fit: fit,
    drawBlock: drawBlock, label: label, coverRect: coverRect, drawPhoto: drawPhoto,
    rule: rule, loadFonts: loadFonts
  };
})();

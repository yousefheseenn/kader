/* كادر — core helpers: fonts, palettes, photo fitting, Arabic text layout, textures */
window.KD = (function () {
  'use strict';

  var FONTS = {
    cairo: 'Cairo',
    tajawal: 'Tajawal',
    almarai: 'Almarai',
    reem: 'Reem Kufi',
    lalezar: 'Lalezar',
    messiri: 'El Messiri',
    ruqaa: 'Aref Ruqaa',
    noto: 'Noto Kufi Arabic'
  };

  var THEMES = [
    { id: 'fire',  name: 'نار',       accent: '#E23E2C', ink: '#0B0B0C', paper: '#F5F1E8' },
    { id: 'gold',  name: 'ذهب',       accent: '#C9A227', ink: '#0E0E0D', paper: '#EFE9DC' },
    { id: 'blood', name: 'أحمر',      accent: '#C8102E', ink: '#0A0A0B', paper: '#F3F0EB' },
    { id: 'rust',  name: 'برتقالي',   accent: '#E4572E', ink: '#111110', paper: '#F2EDE4' },
    { id: 'olive', name: 'زيتي',      accent: '#C7D36F', ink: '#12160F', paper: '#E9E4D6' },
    { id: 'ice',   name: 'أزرق',      accent: '#7FB2E5', ink: '#0B1018', paper: '#EDEFF2' },
    { id: 'mono',  name: 'رمادي',     accent: '#D8D8D8', ink: '#0C0C0C', paper: '#F0F0EE' }
  ];

  var FILTERS = {
    none: 'none',
    bw: 'grayscale(1) contrast(1.06)',
    contrast: 'contrast(1.28) saturate(1.06)',
    warm: 'sepia(.22) saturate(1.18) contrast(1.03)',
    cool: 'hue-rotate(-14deg) saturate(.92) brightness(1.03)',
    fade: 'contrast(.86) saturate(.72) brightness(1.07)'
  };

  function font(size, weight, family) {
    return weight + ' ' + Math.round(size) + 'px "' + family + '"';
  }

  /* ---------- text layout ---------- */
  function wrap(ctx, text, maxW) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (!cur || ctx.measureText(t).width <= maxW) cur = t;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  /* shrink-to-fit: returns {size, lines, lh} */
  function fit(ctx, text, o) {
    var maxW = o.maxW, maxLines = o.maxLines || 3,
        family = o.family, weight = o.weight || 900,
        max = o.max, min = o.min || 28, lh = o.lh || 1.02, step = o.step || 2;
    var size = max, lines;
    while (size >= min) {
      ctx.font = font(size, weight, family);
      lines = wrap(ctx, text, maxW);
      var widest = 0;
      for (var i = 0; i < lines.length; i++) widest = Math.max(widest, ctx.measureText(lines[i]).width);
      if (lines.length <= maxLines && widest <= maxW + 1) {
        return { size: size, lines: lines, lh: size * lh };
      }
      size -= step;
    }
    ctx.font = font(min, weight, family);
    lines = wrap(ctx, text, maxW).slice(0, maxLines);
    return { size: min, lines: lines, lh: min * lh };
  }

  /* fit into a box: shrinks until the stacked block also fits maxH */
  function fitBlock(ctx, text, o) {
    var size = o.max, res;
    for (;;) {
      res = fit(ctx, text, { maxW: o.maxW, maxLines: o.maxLines, family: o.family, weight: o.weight, max: size, min: size, lh: o.lh });
      var h = (res.lines.length - 1) * res.lh + res.size;
      if (h <= o.maxH || size <= o.min) return { size: res.size, lines: res.lines, lh: res.lh, height: h };
      size -= 2;
    }
  }

  /* single line that must fit a width */
  function fitLine(ctx, text, o) {
    var size = o.max, min = o.min || 18, family = o.family, weight = o.weight || 800;
    while (size > min) {
      ctx.font = font(size, weight, family);
      if (ctx.measureText(text).width <= o.maxW) break;
      size -= 1;
    }
    ctx.font = font(size, weight, family);
    return size;
  }

  /* draws stacked lines; y = baseline of first line; returns bottom y */
  function lines(ctx, arr, x, y, lh, align, mode) {
    ctx.textAlign = align || 'right';
    ctx.textBaseline = 'alphabetic';
    for (var i = 0; i < arr.length; i++) {
      var yy = y + i * lh;
      if (mode === 'stroke') ctx.strokeText(arr[i], x, yy);
      else ctx.fillText(arr[i], x, yy);
    }
    return y + (arr.length - 1) * lh;
  }

  /* ---------- photo ---------- */
  function cover(img, W, H, p) {
    p = p || {};
    var z = p.zoom || 1;
    var scale = Math.max(W / img.width, H / img.height) * z;
    var w = img.width * scale, h = img.height * scale;
    var px = p.px == null ? 0.5 : p.px, py = p.py == null ? 0.5 : p.py;
    return { x: (W - w) * px, y: (H - h) * py, w: w, h: h };
  }

  function drawPhoto(ctx, img, W, H, p, filterKey) {
    if (!img) return;
    var r = cover(img, W, H, p);
    ctx.save();
    ctx.filter = FILTERS[filterKey || 'none'] || 'none';
    ctx.drawImage(img, r.x, r.y, r.w, r.h);
    ctx.restore();
  }

  /* photo inside an explicit box (cover) */
  function drawPhotoIn(ctx, img, box, p, filterKey) {
    if (!img) return;
    var z = (p && p.zoom) || 1;
    var scale = Math.max(box.w / img.width, box.h / img.height) * z;
    var w = img.width * scale, h = img.height * scale;
    var px = p && p.px != null ? p.px : 0.5, py = p && p.py != null ? p.py : 0.5;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.w, box.h);
    ctx.clip();
    ctx.filter = FILTERS[filterKey || 'none'] || 'none';
    ctx.drawImage(img, box.x + (box.w - w) * px, box.y + (box.h - h) * py, w, h);
    ctx.restore();
  }

  /* tint a region with a color while keeping luminance */
  function tint(ctx, x, y, w, h, color, alpha, mode) {
    ctx.save();
    ctx.globalCompositeOperation = mode || 'color';
    ctx.globalAlpha = alpha == null ? 0.6 : alpha;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  function grad(ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function vignette(ctx, W, H, strength) {
    var g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.22, W / 2, H / 2, Math.max(W, H) * 0.78);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,' + (strength == null ? 0.55 : strength) + ')');
    ctx.save();
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  /* ---------- textures ---------- */
  var noiseCanvas = null;
  function noise() {
    if (noiseCanvas) return noiseCanvas;
    var c = document.createElement('canvas');
    c.width = c.height = 160;
    var x = c.getContext('2d');
    var d = x.createImageData(160, 160);
    for (var i = 0; i < d.data.length; i += 4) {
      var v = 128 + (Math.random() * 255 - 127) * 0.9;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    noiseCanvas = c;
    return c;
  }

  function grain(ctx, W, H, amount) {
    var pat = ctx.createPattern(noise(), 'repeat');
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = amount == null ? 0.16 : amount;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  /* ---------- shapes ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function arch(ctx, x, y, w, h) {
    var r = w / 2;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.arc(x + r, y + r, r, Math.PI, 0, false);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  }

  function circle(ctx, cx, cy, r) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }

  /* small label in latin with tracking, or arabic without (arabic must not be tracked) */
  function label(ctx, text, x, y, o) {
    o = o || {};
    var size = o.size || 20;
    ctx.font = font(size, o.weight || 700, o.family || FONTS.cairo);
    ctx.fillStyle = o.color || '#fff';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = o.align || 'right';
    if (o.track && !/[\u0600-\u06FF]/.test(text)) {
      var letters = String(text).split('');
      var total = 0, i;
      for (i = 0; i < letters.length; i++) total += ctx.measureText(letters[i]).width + o.track;
      total -= o.track;
      var cx = o.align === 'left' ? x : o.align === 'center' ? x - total / 2 : x - total;
      var prev = ctx.textAlign;
      ctx.textAlign = 'left';
      for (i = 0; i < letters.length; i++) {
        ctx.fillText(letters[i], cx, y);
        cx += ctx.measureText(letters[i]).width + o.track;
      }
      ctx.textAlign = prev;
      return total;
    }
    ctx.fillText(text, x, y);
    return ctx.measureText(text).width;
  }

  function rule(ctx, x1, y1, x2, y2, color, w) {
    ctx.save();
    ctx.strokeStyle = color || '#fff';
    ctx.lineWidth = w || 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- font preload ---------- */
  function loadFonts() {
    if (!document.fonts) return Promise.resolve();
    var jobs = [];
    var specs = [
      ['Cairo', [400, 600, 700, 900]],
      ['Tajawal', [400, 500, 700, 800, 900]],
      ['Almarai', [400, 700, 800]],
      ['Reem Kufi', [400, 600, 700]],
      ['Lalezar', [400]],
      ['El Messiri', [500, 600, 700]],
      ['Aref Ruqaa', [400, 700]],
      ['Noto Kufi Arabic', [400, 700, 900]]
    ];
    specs.forEach(function (s) {
      s[1].forEach(function (w) {
        try { jobs.push(document.fonts.load(w + ' 64px "' + s[0] + '"', 'أبجد هوز')); } catch (e) {}
      });
    });
    return Promise.all(jobs).then(function () { return document.fonts.ready; });
  }

  return {
    FONTS: FONTS, THEMES: THEMES, FILTERS: FILTERS,
    font: font, wrap: wrap, fit: fit, fitBlock: fitBlock, fitLine: fitLine, lines: lines,
    cover: cover, drawPhoto: drawPhoto, drawPhotoIn: drawPhotoIn, tint: tint, grad: grad,
    vignette: vignette, grain: grain, rr: rr, arch: arch, circle: circle,
    label: label, rule: rule, loadFonts: loadFonts
  };
})();

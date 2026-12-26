/* كادر — templates: six quiet layouts, one idea each */
window.KD_TEMPLATES = (function () {
  'use strict';
  var K = window.KD, FAM = K.FAM;

  function M(W) { return Math.round(W * 0.082); }

  /* shrink a quote until it also fits a height */
  function fitH(ctx, text, o, maxH) {
    var q = K.fit(ctx, text, o), guard = 0;
    var min = o.min || Math.round(o.max * 0.42);
    while (q.height > maxH && q.size > min && guard++ < 240) {
      q = K.fit(ctx, text, { maxW: o.maxW, maxLines: o.maxLines, max: q.size - 2, min: min, weight: o.weight, family: o.family, lh: o.lh });
    }
    return q;
  }

  function credit(ctx, s, p, o) {
    if (s.text.name) {
      K.label(ctx, s.text.name, o.right, o.y, { size: o.nameSize, weight: 600, family: FAM.display, color: o.color || p.ink, align: 'right' });
    }
    if (s.text.handle) {
      K.label(ctx, s.text.handle, o.left, o.y, { size: o.smallSize, weight: 400, color: o.sub || p.sub, align: 'left' });
    }
  }

  var T = [];

  /* 1 — غلاف: الصورة تملأ الإطار، الكوت تحت */
  T.push({
    id: 'cover', name: 'غلاف', tone: 'dark',
    draw: function (ctx, W, H, s, p) {
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: W, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1B1B1C'; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = 'rgba(0,0,0,.48)';
      ctx.fillRect(0, 0, W, H);

      var m = M(W);
      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.032);
      var creditY = H - m;
      var qBottom = creditY - Math.round(nameSize * 1.7) - Math.round(W * 0.030);
      var q = fitH(ctx, s.text.quote, { maxW: W - 2 * m, maxLines: 3, max: W * 0.076, min: W * 0.036, weight: 800, lh: 1.32 },
        qBottom - m * 0.6);
      var qTop = qBottom - q.height;

      K.drawBlock(ctx, q, W - m, qTop, 'right', '#FFFFFF');

      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, W - m, qTop - Math.round(W * 0.032), { size: smallSize, weight: 500, color: p.accent, align: 'right' });
      }
      credit(ctx, s, p, { right: W - m, left: m, y: creditY, nameSize: nameSize, smallSize: smallSize, color: '#FFFFFF', sub: 'rgba(255,255,255,.60)' });
    }
  });

  /* 2 — نص: كلام بس */
  T.push({
    id: 'type', name: 'نص', tone: 'light',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.030);
      var hasKicker = !!s.text.kicker;
      var q = fitH(ctx, s.text.quote, { maxW: W - 2 * m, maxLines: 5, max: W * 0.098, min: W * 0.042, weight: 800, lh: 1.30 },
        H - 2 * m - nameSize * 2.4 - (hasKicker ? smallSize * 2.4 : 0));
      var blockH = q.height + (hasKicker ? Math.round(smallSize * 2.4) : 0);
      var top = Math.round((H - blockH) / 2);
      if (hasKicker) {
        K.label(ctx, s.text.kicker, W - m, top + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += Math.round(smallSize * 2.4);
      }
      K.drawBlock(ctx, q, W - m, top, 'right', p.ink);
      credit(ctx, s, p, { right: W - m, left: m, y: H - m, nameSize: nameSize, smallSize: smallSize });
    }
  });

  /* 3 — صورة و نص: عمود صورة على الشمال */
  T.push({
    id: 'split', name: 'صورة و نص', tone: 'light',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var pw = Math.round(W * 0.46);
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: pw, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(0, 0, pw, H); }

      var right = W - m, left = pw + Math.round(W * 0.055);
      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.026);
      var q = fitH(ctx, s.text.quote, { maxW: right - left, maxLines: 6, max: W * 0.060, min: W * 0.030, weight: 700, lh: 1.36 },
        H - 2 * m - nameSize * 3);
      var top = Math.round((H - q.height) / 2);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, right, top - Math.round(smallSize * 1.5), { size: smallSize, weight: 500, color: p.accent, align: 'right' });
      }
      K.drawBlock(ctx, q, right, top, 'right', p.ink);
      if (s.text.name) {
        K.label(ctx, s.text.name, right, H - m - Math.round(smallSize * 1.6), { size: nameSize, weight: 600, family: FAM.display, color: p.ink, align: 'right' });
      }
      if (s.text.handle) {
        K.label(ctx, s.text.handle, right, H - m, { size: smallSize, weight: 400, color: p.sub, align: 'right' });
      }
    }
  });

  /* 4 — شريط: صورة فوق، شريط ورق تحت */
  T.push({
    id: 'band', name: 'شريط', tone: 'light',
    draw: function (ctx, W, H, s, p) {
      var m = M(W);
      var ph = Math.round(H * 0.60);
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: W, h: ph }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1B1B1C'; ctx.fillRect(0, 0, W, ph); }
      ctx.fillStyle = p.bg; ctx.fillRect(0, ph, W, H - ph);

      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.030);
      var top = ph + Math.round(W * 0.046);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, W - m, top, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += Math.round(smallSize * 2.2);
      }
      var creditY = H - m;
      var q = fitH(ctx, s.text.quote, { maxW: W - 2 * m, maxLines: 3, max: W * 0.066, min: W * 0.032, weight: 700, lh: 1.34 },
        creditY - Math.round(nameSize * 1.7) - top);
      K.drawBlock(ctx, q, W - m, top, 'right', p.ink);
      credit(ctx, s, p, { right: W - m, left: m, y: creditY, nameSize: nameSize, smallSize: smallSize });
    }
  });

  /* 5 — ملصق: صورة صغيرة فوق، كوت كبير تحت */
  T.push({
    id: 'poster', name: 'ملصق', tone: 'light',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var ph = Math.round(W * 0.44);
      var px = W - m - ph;
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: px, y: m, w: ph, h: ph }, s.photo, s.photo.treat);
      else { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(px, m, ph, ph); }

      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.030);
      var creditY = H - m;
      var zoneTop = m + ph + Math.round(W * 0.050);
      var zoneBottom = creditY - Math.round(nameSize * 1.9);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, m, m + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'left' });
      }
      var q = fitH(ctx, s.text.quote, { maxW: W - 2 * m, maxLines: 4, max: W * 0.086, min: W * 0.034, weight: 700, lh: 1.34 },
        zoneBottom - zoneTop);
      var top = zoneTop + Math.max(0, Math.round((zoneBottom - zoneTop - q.height) * 0.45));
      K.drawBlock(ctx, q, W - m, top, 'right', p.ink);
      credit(ctx, s, p, { right: W - m, left: m, y: creditY, nameSize: nameSize, smallSize: smallSize });
    }
  });

  /* 6 — أسود: شريط صورة رفيع على اليمين، كوت كبير على أسود */
  T.push({
    id: 'noir', name: 'أسود', tone: 'dark',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = '#0C0C0D'; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var sw = Math.round(W * 0.32);
      var sx = W - sw;
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: sx, y: 0, w: sw, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1A1A1B'; ctx.fillRect(sx, 0, sw, H); }

      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.030);
      var right = sx - Math.round(W * 0.055), left = m;
      var creditY = H - m;
      var zoneTop = m;
      var zoneBottom = creditY - Math.round(nameSize * 2.0);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, right, zoneTop + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        zoneTop += Math.round(smallSize * 2.4);
      }
      var q = fitH(ctx, s.text.quote, { maxW: right - left, maxLines: 6, max: W * 0.074, min: W * 0.032, weight: 700, lh: 1.34 },
        zoneBottom - zoneTop);
      var top = zoneTop;
      K.drawBlock(ctx, q, right, top, 'right', '#FFFFFF');

      if (s.text.name) {
        K.label(ctx, s.text.name, right, creditY - Math.round(smallSize * 1.6), { size: nameSize, weight: 600, family: FAM.display, color: '#FFFFFF', align: 'right' });
      }
      if (s.text.handle) {
        K.label(ctx, s.text.handle, right, creditY, { size: smallSize, weight: 400, color: 'rgba(255,255,255,.58)', align: 'right' });
      }
    }
  });

  return T;
})();

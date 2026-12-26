/* كادر — templates: quiet layouts, one idea each */
window.KD_TEMPLATES = (function () {
  'use strict';
  var K = window.KD, FAM = K.FAM;

  function M(W) { return Math.round(W * 0.082); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* shrink a quote until it also fits a height */
  function fitH(ctx, text, o, maxH) {
    var q = K.fit(ctx, text, o), guard = 0;
    var min = o.min || Math.round(o.max * 0.42);
    while (q.height > maxH && q.size > min && guard++ < 240) {
      q = K.fit(ctx, text, { maxW: o.maxW, maxLines: o.maxLines, max: q.size - 2, min: min, weight: o.weight, family: o.family, lh: o.lh });
    }
    return q;
  }

  /* name on the right, handle on the left, on one line; the handle gives way
     first so a long pair never collides */
  function creditRow(ctx, s, p, o) {
    var nameSize = o.nameSize, smallSize = o.smallSize;
    var gap = o.gap || Math.round(o.width * 0.055);
    var nw = 0, hw = 0;
    if (s.text.name) {
      ctx.save(); ctx.font = K.fontStr(nameSize, 600, FAM.display);
      nw = ctx.measureText(s.text.name).width; ctx.restore();
    }
    if (s.text.handle) {
      ctx.save(); ctx.font = K.fontStr(smallSize, 400, FAM.text);
      hw = ctx.measureText(s.text.handle).width; ctx.restore();
    }
    var room = o.width - nw - gap;
    var handle = s.text.handle;
    if (handle && hw > room) {
      if (room < smallSize * 3.2) handle = '';
      else {
        ctx.save(); ctx.font = K.fontStr(smallSize, 400, FAM.text);
        while (handle.length > 1 && ctx.measureText(handle + '…').width > room) handle = handle.slice(0, -1);
        ctx.restore();
        handle += '…';
      }
    }
    if (s.text.name) {
      K.label(ctx, s.text.name, o.right, o.y, { size: nameSize, weight: 600, family: FAM.display, color: o.color, align: 'right' });
    }
    if (handle) {
      K.label(ctx, handle, o.left, o.y, { size: smallSize, weight: 400, color: o.sub, align: 'left' });
    }
  }

  function credit(ctx, s, p, o) {
    creditRow(ctx, s, p, {
      right: o.right, left: o.left, y: o.y,
      nameSize: o.nameSize, smallSize: o.smallSize, width: o.right - o.left,
      color: o.color || p.ink, sub: o.sub || p.sub
    });
  }

  /* ---------- news: headline + short details in one zone ----------
     The pair is sized together: headline first, details a step smaller,
     and the headline keeps shrinking until both fit the zone's height.
     Floors are low enough that a 110-char headline with 260 chars of
     details still lands inside the frame at 1080 wide. */
  function newsBlock(ctx, s, o) {
    var head = (s.text.headline || '').trim();
    var detail = (s.text.details || '').trim();
    var out = null, size, hb, db, dsize, gap;
    for (size = o.headMax; size >= o.headMin; size -= 2) {
      hb = K.fit(ctx, head, {
        maxW: o.maxW, maxLines: o.headLines, max: size, min: o.headMin,
        weight: o.headWeight || 800, family: FAM.display, lh: 1.2
      });
      dsize = Math.round(clamp(hb.size * (o.ratio || 0.42), o.detailMin, o.detailMax));
      db = detail ? K.fit(ctx, detail, {
        maxW: o.maxW, maxLines: o.detailLines, max: dsize,
        min: Math.round(o.detailMin * 0.92), weight: 400, family: FAM.text, lh: 1.56
      }) : null;
      gap = Math.round(hb.size * 0.34);
      out = { head: hb, detail: db, gap: gap, height: hb.height + (db ? gap + db.height : 0) };
      if (out.height <= o.maxH) break;
    }
    /* hard stop: at the smallest sizes the block still must not leave the zone,
       so the details give way from the end and the cut is marked */
    if (out.height > o.maxH && out.detail) {
      while (out.detail.lines.length > 1 && out.height > o.maxH) {
        out.detail.lines.pop();
        out.detail.height = (out.detail.lines.length - 1) * out.detail.lh + out.detail.asc + out.detail.desc;
        out.height = out.head.height + out.gap + out.detail.height;
      }
      var last = out.detail.lines[out.detail.lines.length - 1] || '';
      ctx.font = K.fontStr(out.detail.size, out.detail.weight, out.detail.family);
      var cut = last;
      while (cut.length > 1 && ctx.measureText(cut + '…').width > o.maxW) cut = cut.slice(0, -1);
      out.detail.lines[out.detail.lines.length - 1] = cut + '…';
    }
    return out;
  }

  function drawNews(ctx, nb, x, top, align, headColor, detailColor) {
    K.drawBlock(ctx, nb.head, x, top, align, headColor);
    if (nb.detail) K.drawBlock(ctx, nb.detail, x, top + nb.head.height + nb.gap, align, detailColor || headColor);
  }

  /* the post body — a quote, or a news block — fitted into one zone */
  function body(ctx, s, o) {
    if (s.mode === 'news') {
      var nb = newsBlock(ctx, s, {
        maxW: o.w, maxH: o.h,
        headMax: o.news.headMax, headMin: o.news.headMin, headLines: o.news.headLines,
        detailMax: o.news.detailMax, detailMin: o.news.detailMin, detailLines: o.news.detailLines,
        ratio: o.news.ratio, headWeight: o.news.weight
      });
      return {
        height: nb.height,
        draw: function (x, top, c1, c2) { drawNews(ctx, nb, x, top, o.align, c1, c2); }
      };
    }
    var q = fitH(ctx, s.text.quote, {
      maxW: o.w, maxLines: o.quote.lines, max: o.quote.max, min: o.quote.min,
      weight: o.quote.weight, lh: o.quote.lh
    }, o.h);
    return {
      height: q.height,
      draw: function (x, top, c1) { K.drawBlock(ctx, q, x, top, o.align, c1); }
    };
  }

  var T = [];

  /* 1 — غلاف: الصورة تملأ الإطار، الكوت / الخبر تحت */
  T.push({
    id: 'cover', name: 'غلاف', tone: 'dark',
    canva: 'https://www.canva.com/design/DAHe19fe2-Y/_0u1QPJr9yCecmMUI2SOVg/edit',
    draw: function (ctx, W, H, s, p) {
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: W, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1B1B1C'; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = 'rgba(0,0,0,.58)';
      ctx.fillRect(0, 0, W, H);

      var m = M(W);
      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.032);
      var creditY = H - m;
      var qBottom = creditY - Math.round(nameSize * 1.7) - Math.round(W * 0.030);
      var b = body(ctx, s, {
        w: W - 2 * m, h: qBottom - m * 0.6, align: 'right',
        quote: { max: W * 0.076, min: W * 0.036, lines: 3, weight: 800, lh: 1.32 },
        news: {
          headMax: Math.round(W * 0.080), headMin: Math.round(W * 0.040), headLines: 4,
          detailMax: Math.round(W * 0.032), detailMin: Math.round(W * 0.022), detailLines: 4, ratio: .46
        }
      });
      var qTop = qBottom - b.height;

      b.draw(W - m, qTop, '#FFFFFF', 'rgba(255,255,255,.80)');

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
      var b = body(ctx, s, {
        w: W - 2 * m,
        h: H - 2 * m - nameSize * 2.4 - (hasKicker ? smallSize * 2.4 : 0),
        align: 'right',
        quote: { max: W * 0.098, min: W * 0.042, lines: 5, weight: 800, lh: 1.30 },
        news: {
          headMax: Math.round(W * 0.072), headMin: Math.round(W * 0.034), headLines: 4,
          detailMax: Math.round(W * 0.031), detailMin: Math.round(W * 0.022), detailLines: 6, ratio: .46
        }
      });
      var blockH = b.height + (hasKicker ? Math.round(smallSize * 2.4) : 0);
      var top = Math.round((H - blockH) / 2);
      if (hasKicker) {
        K.label(ctx, s.text.kicker, W - m, top + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += Math.round(smallSize * 2.4);
      }
      b.draw(W - m, top, p.ink, p.sub);
      credit(ctx, s, p, { right: W - m, left: m, y: H - m, nameSize: nameSize, smallSize: smallSize });
    }
  });

  /* 3 — صورة و نص: عمود صورة على الشمال */
  T.push({
    id: 'split', name: 'صورة و نص', tone: 'light',
    canva: 'https://www.canva.com/design/DAHe12cZV4g/-FTZwGxcH9EargUgD5TECA/edit',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var pw = Math.round(W * 0.46);
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: pw, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(0, 0, pw, H); }

      var right = W - m, left = pw + Math.round(W * 0.055);
      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.026);
      var b = body(ctx, s, {
        w: right - left, h: H - 2 * m - nameSize * 3, align: 'right',
        quote: { max: W * 0.060, min: W * 0.030, lines: 6, weight: 700, lh: 1.36 },
        news: {
          headMax: Math.round(W * 0.056), headMin: Math.round(W * 0.029), headLines: 5,
          detailMax: Math.round(W * 0.027), detailMin: Math.round(W * 0.019), detailLines: 7, ratio: .46
        }
      });
      var top = Math.round((H - b.height) / 2);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, right, top - Math.round(smallSize * 1.5), { size: smallSize, weight: 500, color: p.accent, align: 'right' });
      }
      b.draw(right, top, p.ink, p.sub);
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
    canva: 'https://www.canva.com/design/DAHe17wBtxY/ACWafET7XPAQJ6jdDdxLww/edit',
    draw: function (ctx, W, H, s, p) {
      var m = M(W);
      var ph = Math.round(H * (s.mode === 'news' ? 0.52 : 0.60));
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: W, h: ph }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1B1B1C'; ctx.fillRect(0, 0, W, ph); }
      ctx.fillStyle = p.bg; ctx.fillRect(0, ph, W, H - ph);

      var smallSize = Math.round(W * 0.0205);
      var nameSize = Math.round(W * 0.030);
      var creditY = H - m;
      var zoneTop = ph + Math.round(W * 0.046);
      var kH = s.text.kicker ? Math.round(smallSize * 2.2) : 0;
      var zoneH = creditY - Math.round(nameSize * 1.7) - zoneTop - kH;
      var b = body(ctx, s, {
        w: W - 2 * m, h: zoneH, align: 'right',
        quote: { max: W * 0.066, min: W * 0.032, lines: 3, weight: 700, lh: 1.34 },
        news: {
          headMax: Math.round(W * 0.068), headMin: Math.round(W * 0.030), headLines: 4,
          detailMax: Math.round(W * 0.028), detailMin: Math.round(W * 0.020), detailLines: 5, ratio: .46
        }
      });
      var top = zoneTop;
      if (s.mode === 'news') top += Math.max(0, Math.round((zoneH - b.height) / 2));
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, W - m, top, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += kH;
      }
      b.draw(W - m, top, p.ink, p.sub);
      credit(ctx, s, p, { right: W - m, left: m, y: creditY, nameSize: nameSize, smallSize: smallSize });
    }
  });

  /* 5 — ملصق: صورة صغيرة فوق، كوت / خبر كبير تحت */
  T.push({
    id: 'poster', name: 'ملصق', tone: 'light',
    canva: 'https://www.canva.com/design/DAHe11tqUNQ/47hdVZOzQ1A0zSwiAqWktA/edit',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var ph = Math.round(W * (s.mode === 'news' ? 0.40 : 0.44));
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
      var b = body(ctx, s, {
        w: W - 2 * m, h: zoneBottom - zoneTop, align: 'right',
        quote: { max: W * 0.105, min: W * 0.034, lines: 4, weight: 700, lh: 1.34 },
        news: {
          headMax: Math.round(W * 0.092), headMin: Math.round(W * 0.038), headLines: 4,
          detailMax: Math.round(W * 0.033), detailMin: Math.round(W * 0.021), detailLines: 6, ratio: .46
        }
      });
      var top = zoneTop;
      if (s.mode === 'news') top += Math.max(0, Math.round(((zoneBottom - zoneTop) - b.height) / 2));
      b.draw(W - m, top, p.ink, p.sub);
      credit(ctx, s, p, { right: W - m, left: m, y: creditY, nameSize: nameSize, smallSize: smallSize });
    }
  });

  /* 6 — أسود: شريط صورة رفيع على اليمين، كوت / خبر كبير على أسود */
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
      var kH = s.text.kicker ? Math.round(smallSize * 2.4) : 0;
      var zoneH = zoneBottom - zoneTop - kH;
      var b = body(ctx, s, {
        w: right - left, h: zoneH, align: 'right',
        quote: { max: W * 0.074, min: W * 0.032, lines: 6, weight: 700, lh: 1.34 },
        news: {
          headMax: Math.round(W * 0.068), headMin: Math.round(W * 0.030), headLines: 6,
          detailMax: Math.round(W * 0.027), detailMin: Math.round(W * 0.019), detailLines: 8, ratio: .46
        }
      });
      var top = zoneTop;
      if (s.mode === 'news') top += Math.max(0, Math.round((zoneH - b.height) / 2));
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, right, top + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += kH;
      }
      b.draw(right, top, '#FFFFFF', 'rgba(255,255,255,.74)');

      if (s.text.name) {
        K.label(ctx, s.text.name, right, creditY - Math.round(smallSize * 1.6), { size: nameSize, weight: 600, family: FAM.display, color: '#FFFFFF', align: 'right' });
      }
      if (s.text.handle) {
        K.label(ctx, s.text.handle, right, creditY, { size: smallSize, weight: 400, color: 'rgba(255,255,255,.58)', align: 'right' });
      }
    }
  });

  /* ============================================================
     the six canva-matched layouts (07–12)
     ============================================================ */

  /* 7 — كارت: صورة كاملة، كارت ورقي في النص فيه الكوت و الاسم */
  T.push({
    id: 'card', name: 'كارت', format: 'square', tone: 'dark',
    canva: 'https://www.canva.com/design/DAHe2B3nr4o/_-8rbA-scd0bGNBUACuG9Q/edit',
    draw: function (ctx, W, H, s, p) {
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: W, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1B1B1C'; ctx.fillRect(0, 0, W, H); }
      ctx.fillStyle = 'rgba(0,0,0,.30)';
      ctx.fillRect(0, 0, W, H);

      var pad = Math.round(W * 0.064);
      var cardW = Math.round(W * 0.80);
      var innerW = cardW - 2 * pad;
      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.030);
      var b = body(ctx, s, {
        w: innerW, h: Math.round(H * 0.44), align: 'right',
        quote: { max: W * 0.060, min: W * 0.030, lines: 4, weight: 700, lh: 1.34 },
        news: {
          headMax: Math.round(W * 0.056), headMin: Math.round(W * 0.028), headLines: 4,
          detailMax: Math.round(W * 0.026), detailMin: Math.round(W * 0.018), detailLines: 4, ratio: .46
        }
      });
      var kH = s.text.kicker ? Math.round(smallSize * 2.5) : 0;
      var gap = Math.round(W * 0.038);
      var creditH = Math.round(nameSize * 1.15 + smallSize * 1.5);
      var cardH = pad + kH + b.height + gap + creditH + pad;
      var cardX = Math.round((W - cardW) / 2);
      var cardY = Math.round((H - cardH) / 2);
      var x = cardX + cardW - pad;
      var y = cardY + pad;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,.30)';
      ctx.shadowBlur = Math.round(W * 0.035);
      ctx.shadowOffsetY = Math.round(W * 0.012);
      ctx.fillStyle = p.bg;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();

      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, x, y + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        y += kH;
      }
      b.draw(x, y, p.ink, p.sub);
      y += b.height + gap;
      creditRow(ctx, s, p, {
        right: x, left: cardX + pad, y: y + Math.round(nameSize * 0.9),
        nameSize: nameSize, smallSize: smallSize, width: innerW, color: p.ink, sub: p.sub
      });
    }
  });

  /* 8 — عمودين: عمود صورة على اليمين، الكوت و الاسم على الشمال */
  T.push({
    id: 'mirror', name: 'عمودين', format: 'square', tone: 'light',
    canva: 'https://www.canva.com/design/DAHe2FgT8f0/B2aFlbd7xg0Mg9vplpzN9A/edit',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var pw = Math.round(W * 0.44);
      var px = W - pw;
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: px, y: 0, w: pw, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(px, 0, pw, H); }

      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.026);
      var right = px - Math.round(W * 0.055);
      var left = m;
      var creditY = H - m;
      var zoneBottom = creditY - Math.round(nameSize * 3);
      var b = body(ctx, s, {
        w: right - left, h: zoneBottom - m, align: 'right',
        quote: { max: W * 0.062, min: W * 0.030, lines: 6, weight: 700, lh: 1.36 },
        news: {
          headMax: Math.round(W * 0.056), headMin: Math.round(W * 0.029), headLines: 5,
          detailMax: Math.round(W * 0.027), detailMin: Math.round(W * 0.019), detailLines: 7, ratio: .46
        }
      });
      var top = Math.round((zoneBottom - b.height) / 2);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, right, top - Math.round(smallSize * 1.6), { size: smallSize, weight: 500, color: p.accent, align: 'right' });
      }
      b.draw(right, top, p.ink, p.sub);
      if (s.text.name) {
        K.label(ctx, s.text.name, right, creditY - Math.round(smallSize * 1.6), { size: nameSize, weight: 600, family: FAM.display, color: p.ink, align: 'right' });
      }
      if (s.text.handle) {
        K.label(ctx, s.text.handle, right, creditY, { size: smallSize, weight: 400, color: p.sub, align: 'right' });
      }
    }
  });

  /* 9 — شريط سفلي: صورة فوق، شريط أسود تحت فيه الكوت و الاسم */
  T.push({
    id: 'foot', name: 'شريط سفلي', format: 'square', tone: 'dark',
    canva: 'https://www.canva.com/design/DAHe2PbGwOI/y-nlXJMp8YcPwxbY0IHvig/edit',
    draw: function (ctx, W, H, s, p) {
      var m = M(W);
      var ph = Math.round(H * (s.mode === 'news' ? 0.44 : 0.48));
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: W, h: ph }, s.photo, s.photo.treat);
      else { ctx.fillStyle = '#1B1B1C'; ctx.fillRect(0, 0, W, ph); }
      ctx.fillStyle = '#0C0C0D';
      ctx.fillRect(0, ph, W, H - ph);

      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.028);
      var bandH = H - ph;
      var creditY = H - m;
      var zoneTop = ph + Math.round(bandH * 0.16);
      var zoneBottom = creditY - Math.round(nameSize * 2.1);
      var kH = s.text.kicker ? Math.round(smallSize * 2.4) : 0;
      var b = body(ctx, s, {
        w: W - 2 * m, h: zoneBottom - zoneTop - kH, align: 'right',
        quote: { max: W * 0.062, min: W * 0.030, lines: 4, weight: 700, lh: 1.34 },
        news: {
          headMax: Math.round(W * 0.058), headMin: Math.round(W * 0.028), headLines: 4,
          detailMax: Math.round(W * 0.025), detailMin: Math.round(W * 0.018), detailLines: 4, ratio: .46
        }
      });
      var top = zoneTop;
      if (s.mode === 'news') top += Math.max(0, Math.round((zoneBottom - zoneTop - kH - b.height) / 2));
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, W - m, top + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += kH;
      }
      b.draw(W - m, top, '#FFFFFF', 'rgba(255,255,255,.74)');
      creditRow(ctx, s, p, {
        right: W - m, left: m, y: creditY - Math.round(smallSize * 1.2),
        nameSize: nameSize, smallSize: smallSize, width: W - 2 * m,
        color: '#FFFFFF', sub: 'rgba(255,255,255,.58)'
      });
    }
  });

  /* 10 — مجلة: عمود صورة رفيع على الشمال، كوت كبير على اليمين */
  T.push({
    id: 'editorial', name: 'مجلة', format: 'square', tone: 'light',
    canva: 'https://www.canva.com/design/DAHe2NpIs4A/EXJuozjUpmCs1jfPiOr2pw/edit',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var pw = Math.round(W * 0.30);
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: 0, w: pw, h: H }, s.photo, s.photo.treat);
      else { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(0, 0, pw, H); }

      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.028);
      var left = pw + Math.round(W * 0.058);
      var right = W - m;
      var creditY = H - m;
      var top = m;
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, right, top + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += Math.round(smallSize * 2.2);
      }
      K.rule(ctx, right - Math.round(W * 0.11), top + Math.round(W * 0.012), Math.round(W * 0.11), Math.max(2, Math.round(W * 0.003)), p.ink);
      top += Math.round(W * 0.034);

      var zoneBottom = creditY - Math.round(nameSize * 2.6);
      var b = body(ctx, s, {
        w: right - left, h: zoneBottom - top, align: 'right',
        quote: { max: W * 0.082, min: W * 0.034, lines: 5, weight: 800, lh: 1.30 },
        news: {
          headMax: Math.round(W * 0.070), headMin: Math.round(W * 0.032), headLines: 5,
          detailMax: Math.round(W * 0.030), detailMin: Math.round(W * 0.020), detailLines: 6, ratio: .46
        }
      });
      b.draw(right, top, p.ink, p.sub);
      if (s.text.name) {
        K.label(ctx, s.text.name, right, creditY - Math.round(smallSize * 1.7), { size: nameSize, weight: 600, family: FAM.display, color: p.ink, align: 'right' });
      }
      if (s.text.handle) {
        K.label(ctx, s.text.handle, right, creditY, { size: smallSize, weight: 400, color: p.sub, align: 'right' });
      }
    }
  });

  /* 11 — صورة تحت: الكوت فوق، الصورة شريط تحت */
  T.push({
    id: 'stack', name: 'صورة تحت', format: 'square', tone: 'light',
    canva: 'https://www.canva.com/design/DAHe2SxTdnw/pWIZLWyaNbVLqsY4lWdhjg/edit',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = M(W);
      var ph = Math.round(H * (s.mode === 'news' ? 0.40 : 0.44));
      var py = H - ph;
      if (s.photo.img) K.drawPhoto(ctx, s.photo.img, { x: 0, y: py, w: W, h: ph }, s.photo, s.photo.treat);
      else { ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(0, py, W, ph); }

      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.028);
      var creditY = py - Math.round(W * 0.042);
      var top = m;
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, W - m, top + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
        top += Math.round(smallSize * 2.2);
      }
      var zoneBottom = creditY - Math.round(nameSize * 2.0);
      var b = body(ctx, s, {
        w: W - 2 * m, h: zoneBottom - top, align: 'right',
        quote: { max: W * 0.078, min: W * 0.032, lines: 4, weight: 700, lh: 1.32 },
        news: {
          headMax: Math.round(W * 0.066), headMin: Math.round(W * 0.030), headLines: 4,
          detailMax: Math.round(W * 0.028), detailMin: Math.round(W * 0.019), detailLines: 4, ratio: .46
        }
      });
      var by = top + Math.max(0, Math.round(((zoneBottom - top) - b.height) / 2));
      b.draw(W - m, by, p.ink, p.sub);
      creditRow(ctx, s, p, {
        right: W - m, left: m, y: creditY,
        nameSize: nameSize, smallSize: smallSize, width: W - 2 * m, color: p.ink, sub: p.sub
      });
    }
  });

  /* 12 — طولي: تايبوغرافي كبير، ١٠٨٠×١٣٥٠ */
  T.push({
    id: 'tall', name: 'طولي', tone: 'light', format: 'portrait',
    canva: 'https://www.canva.com/design/DAHe2evOAv8/Z1wNizmUEv4eaV0Qah4LFg/edit',
    draw: function (ctx, W, H, s, p) {
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      var m = Math.round(W * 0.095);
      var smallSize = Math.round(W * 0.019);
      var nameSize = Math.round(W * 0.032);
      if (s.text.kicker) {
        K.label(ctx, s.text.kicker, W - m, m + smallSize, { size: smallSize, weight: 500, color: p.accent, align: 'right' });
      }
      var creditY = H - m;
      var ruleY = creditY - Math.round(nameSize * 3.1);
      var zoneTop = m + Math.round(W * 0.075);
      var zoneBottom = ruleY - Math.round(W * 0.045);
      var b = body(ctx, s, {
        w: W - 2 * m, h: zoneBottom - zoneTop, align: 'right',
        quote: { max: W * 0.115, min: W * 0.044, lines: 6, weight: 800, lh: 1.26 },
        news: {
          headMax: Math.round(W * 0.092), headMin: Math.round(W * 0.038), headLines: 6,
          detailMax: Math.round(W * 0.036), detailMin: Math.round(W * 0.022), detailLines: 7, ratio: .46
        }
      });
      var by = zoneTop + Math.max(0, Math.round(((zoneBottom - zoneTop) - b.height) * 0.42));
      b.draw(W - m, by, p.ink, p.sub);

      K.rule(ctx, W - m - Math.round(W * 0.16), ruleY, Math.round(W * 0.16), Math.max(2, Math.round(W * 0.0035)), p.ink);
      creditRow(ctx, s, p, {
        right: W - m, left: m, y: creditY - Math.round(smallSize * 1.2),
        nameSize: nameSize, smallSize: smallSize, width: W - 2 * m, color: p.ink, sub: p.sub
      });
    }
  });


  return T;
})();

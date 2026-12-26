/* كادر — templates part 1 */
(function (K) {
  'use strict';
  var F = K.FONTS;
  window.KD_TEMPLATES = window.KD_TEMPLATES || [];

  /* latin/footer text always drawn left-to-right so handles stay in place */
  function latin(ctx, text, x, y, size, weight, family, color, align) {
    if (!text) return;
    ctx.save();
    ctx.direction = 'ltr';
    ctx.font = K.font(size, weight || 600, family || F.cairo);
    ctx.fillStyle = color || 'rgba(255,255,255,.72)';
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y);
    ctx.restore();
  }
  K.latin = latin;

  /* 1 — إديتوريال */
  KD_TEMPLATES.push({
    id: 'editorial', name: 'إديتوريال', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.075), T = s.text;
      K.drawPhoto(ctx, s.photo.img, W, H, s.photo, s.photo.filter);
      ctx.fillStyle = K.grad(ctx, 0, H * 0.30, 0, H, [[0, 'rgba(0,0,0,0)'], [0.4, 'rgba(0,0,0,.62)'], [1, 'rgba(0,0,0,.96)']]);
      ctx.fillRect(0, H * 0.30, W, H * 0.70);
      ctx.fillStyle = K.grad(ctx, 0, 0, 0, H * 0.26, [[0, 'rgba(0,0,0,.62)'], [1, 'rgba(0,0,0,0)']]);
      ctx.fillRect(0, 0, W, H * 0.26);

      var footerY = H - M;
      var nameY = footerY - Math.round(W * 0.055);
      var ruleY = nameY - Math.round(W * 0.05);
      var hf = K.fit(ctx, T.headline, { maxW: W - 2 * M, maxLines: 3, family: F.cairo, weight: 900, max: Math.round(W * 0.118), min: Math.round(W * 0.046), lh: 0.96 });
      var lastBase = ruleY - Math.round(W * 0.055);
      var firstBase = lastBase - (hf.lines.length - 1) * hf.lh;
      ctx.fillStyle = '#fff';
      ctx.font = K.font(hf.size, 900, F.cairo);
      K.lines(ctx, hf.lines, W - M, firstBase, hf.lh, 'right');

      K.rule(ctx, W - M, ruleY, W - M - Math.round(W * 0.18), ruleY, t.accent, Math.max(3, W * 0.005));

      ctx.fillStyle = '#fff';
      K.fitLine(ctx, T.name, { maxW: W * 0.6, max: Math.round(W * 0.054), min: 20, family: F.tajawal, weight: 800 });
      ctx.textAlign = 'right';
      ctx.fillText(T.name, W - M, nameY);

      latin(ctx, T.footer, M, footerY - 2, Math.round(W * 0.02), 600, F.cairo, 'rgba(255,255,255,.7)');

      if (T.kicker) {
        var ks = Math.round(W * 0.023);
        ctx.fillStyle = t.accent;
        ctx.fillRect(W - M - ks * 0.7, M + ks * 0.2, ks * 0.7, ks * 0.7);
        ctx.fillStyle = '#fff';
        ctx.font = K.font(ks, 800, F.cairo);
        ctx.textAlign = 'right';
        ctx.fillText(T.kicker, W - M - ks * 1.4, M + ks * 1.0);
      }
    }
  });

  /* 2 — ظل حاد */
  KD_TEMPLATES.push({
    id: 'shadow', name: 'ظل حاد', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.07), T = s.text;
      K.drawPhoto(ctx, s.photo.img, W, H, s.photo, s.photo.filter === 'none' ? 'contrast' : s.photo.filter);
      K.tint(ctx, 0, 0, W, H, t.accent, 0.5, 'color');
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = K.grad(ctx, 0, 0, 0, H, [[0, 'rgba(0,0,0,.30)'], [0.5, 'rgba(0,0,0,.42)'], [1, 'rgba(0,0,0,.72)']]);
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.5, max: Math.round(W * 0.056), family: F.cairo, weight: 900 });
      var padX = ns * 0.75, padY = ns * 0.5;
      var plateY = H - M - ns * 0.65;
      var plateTop = plateY - ns * 1.5;
      var lastBase = plateTop - Math.round(W * 0.05);
      var hf = K.fitBlock(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: F.lalezar, weight: 400,
        max: Math.round(W * 0.145), min: Math.round(W * 0.05), lh: 0.94,
        maxH: lastBase - M - Math.round(W * 0.12)
      });
      var firstBase = lastBase - (hf.lines.length - 1) * hf.lh;
      var off = Math.max(7, W * 0.01);
      ctx.font = K.font(hf.size, 400, F.lalezar);
      ctx.textAlign = 'right';
      ctx.fillStyle = t.accent;
      K.lines(ctx, hf.lines, W - M + off, firstBase + off, hf.lh, 'right');
      ctx.fillStyle = '#fff';
      K.lines(ctx, hf.lines, W - M, firstBase, hf.lh, 'right');

      ctx.save();
      ctx.translate(W - M - ns * 0.15, plateY);
      ctx.rotate(-0.04);
      ctx.font = K.font(ns, 900, F.cairo);
      var tw = ctx.measureText(T.name).width;
      ctx.fillStyle = '#fff';
      ctx.fillRect(-tw - padX * 2, -ns - padY, tw + padX * 2, ns + padY * 1.9);
      ctx.fillStyle = t.ink;
      ctx.textAlign = 'right';
      ctx.fillText(T.name, -padX, 0);
      ctx.restore();

      var L = Math.round(W * 0.032);
      ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.lineWidth = Math.max(2, W * 0.003);
      [[M, M, 1, 1], [W - M, M, -1, 1], [M, H - M, 1, -1], [W - M, H - M, -1, -1]].forEach(function (p) {
        ctx.beginPath();
        ctx.moveTo(p[0] + p[2] * L, p[1]);
        ctx.lineTo(p[0], p[1]);
        ctx.lineTo(p[0], p[1] + p[3] * L);
        ctx.stroke();
      });

      if (T.kicker) {
        var ks = Math.round(W * 0.022);
        ctx.fillStyle = t.accent;
        var kw = 0;
        ctx.font = K.font(ks, 800, F.cairo);
        kw = ctx.measureText(T.kicker).width;
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff';
        ctx.fillText(T.kicker, W / 2 + kw / 2, M + ks * 1.1);
        ctx.fillStyle = t.accent;
        ctx.fillRect(W / 2 - kw / 2 - ks * 1.3, M + ks * 0.72, ks * 0.55, ks * 0.55);
        ctx.fillRect(W / 2 + kw / 2 + ks * 0.75, M + ks * 0.72, ks * 0.55, ks * 0.55);
      }
      latin(ctx, T.footer, M, H - M + 2, Math.round(W * 0.019), 600, F.cairo, 'rgba(255,255,255,.55)');
    }
  });

  /* 3 — بلوك لوني */
  KD_TEMPLATES.push({
    id: 'block', name: 'بلوك لوني', base: 'light',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.075), T = s.text;
      var split = Math.round(H * (H > W ? 0.55 : 0.58));
      ctx.fillStyle = t.accent;
      ctx.fillRect(0, 0, W, H);
      K.drawPhotoIn(ctx, s.photo.img, { x: 0, y: 0, w: W, h: split }, s.photo, s.photo.filter);
      ctx.fillStyle = K.grad(ctx, 0, split * 0.5, 0, split, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.4)']]);
      ctx.fillRect(0, split * 0.5, W, split * 0.5);

      if (T.kicker) {
        ctx.font = K.font(Math.round(W * 0.022), 800, F.cairo);
        var kw = ctx.measureText(T.kicker).width;
        ctx.fillStyle = t.ink;
        ctx.fillRect(M, M, kw + M * 0.55, Math.round(W * 0.052));
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(T.kicker, M + M * 0.275, M + Math.round(W * 0.037));
      }

      var hf = K.fit(ctx, T.headline, { maxW: W - 2 * M, maxLines: 3, family: F.tajawal, weight: 900, max: Math.round(W * 0.105), min: Math.round(W * 0.044), lh: 0.96 });
      var nameY = H - M - Math.round(W * 0.005);
      var lastBase = nameY - Math.round(W * 0.115) - (hf.lines.length - 1) * hf.lh;
      ctx.fillStyle = t.ink;
      ctx.font = K.font(hf.size, 900, F.tajawal);
      K.lines(ctx, hf.lines, W - M, lastBase, hf.lh, 'right');

      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.5, max: Math.round(W * 0.05), family: F.cairo, weight: 900 });
      ctx.font = K.font(ns, 900, F.cairo);
      ctx.textAlign = 'left';
      ctx.fillText(T.name, M, nameY);
      latin(ctx, T.footer, W - M, nameY - 2, Math.round(W * 0.019), 700, F.cairo, 'rgba(0,0,0,.6)', 'right');

      ctx.fillStyle = t.ink;
      ctx.fillRect(0, split - Math.max(4, W * 0.007), W, Math.max(4, W * 0.007));
    }
  });

  /* 4 — نص و صورة */
  KD_TEMPLATES.push({
    id: 'split', name: 'نص و صورة', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.07), T = s.text;
      var pw = Math.round(W * 0.54);
      ctx.fillStyle = t.ink;
      ctx.fillRect(0, 0, W, H);
      K.drawPhotoIn(ctx, s.photo.img, { x: 0, y: 0, w: pw, h: H }, s.photo, s.photo.filter);
      K.tint(ctx, 0, 0, pw, H, t.accent, 0.2, 'color');
      ctx.fillStyle = K.grad(ctx, pw * 0.5, 0, pw, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]);
      ctx.fillRect(pw * 0.5, 0, pw * 0.5, H);

      var rx = W - M, maxW = W - pw - M * 1.5;
      var hf = K.fit(ctx, T.headline, { maxW: maxW, maxLines: 5, family: F.almarai, weight: 800, max: Math.round(W * 0.086), min: Math.round(W * 0.036), lh: 1.1 });
      var blockH = (hf.lines.length - 1) * hf.lh + hf.size;
      var firstBase = Math.round(H * 0.5 - blockH / 2 + hf.size * 0.78);
      ctx.fillStyle = '#fff';
      ctx.font = K.font(hf.size, 800, F.almarai);
      K.lines(ctx, hf.lines, rx, firstBase, hf.lh, 'right');

      if (T.kicker) {
        ctx.fillStyle = t.accent;
        ctx.font = K.font(Math.round(W * 0.02), 800, F.cairo);
        ctx.textAlign = 'right';
        ctx.fillText(T.kicker, rx, firstBase - hf.size * 1.05);
        ctx.fillStyle = t.accent;
        ctx.fillRect(rx - Math.round(W * 0.06), firstBase - hf.size * 1.05 - Math.round(W * 0.05), Math.round(W * 0.06), Math.max(2, W * 0.003));
      }

      var nameY = H - M - Math.round(W * 0.03);
      ctx.fillStyle = t.accent;
      var ns = K.fitLine(ctx, T.name, { maxW: maxW, max: Math.round(W * 0.05), family: F.cairo, weight: 900 });
      ctx.font = K.font(ns, 900, F.cairo);
      ctx.textAlign = 'right';
      ctx.fillText(T.name, rx, nameY);
      latin(ctx, T.footer, M, H - M + 2, Math.round(W * 0.019), 600, F.cairo, 'rgba(255,255,255,.55)');
    }
  });

  /* 5 — زجاج */
  KD_TEMPLATES.push({
    id: 'glass', name: 'زجاج', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.075), T = s.text;
      ctx.fillStyle = t.ink;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.filter = 'blur(' + Math.round(W * 0.035) + 'px) brightness(.5) saturate(1.15)';
      K.drawPhoto(ctx, s.photo.img, W + W * 0.16, H + H * 0.16, { zoom: (s.photo.zoom || 1) * 1.08, px: s.photo.px, py: s.photo.py }, s.photo.filter);
      ctx.restore();
      K.vignette(ctx, W, H, 0.5);

      var pw = W - M * 2, ph = Math.round(H * 0.44);
      var px = M, py = Math.round(H * 0.5 - ph * 0.44), rad = Math.round(W * 0.018);
      ctx.save();
      K.rr(ctx, px, py, pw, ph, rad);
      ctx.clip();
      ctx.save();
      ctx.filter = 'blur(' + Math.round(W * 0.065) + 'px) brightness(.4) saturate(1.25)';
      K.drawPhoto(ctx, s.photo.img, W + W * 0.22, H + H * 0.22, { zoom: (s.photo.zoom || 1) * 1.1, px: s.photo.px, py: s.photo.py }, s.photo.filter);
      ctx.restore();
      ctx.fillStyle = 'rgba(5,5,7,.34)';
      ctx.fillRect(px, py, pw, ph);
      ctx.fillStyle = K.grad(ctx, px, py, px, py + ph, [[0, 'rgba(255,255,255,.16)'], [0.55, 'rgba(255,255,255,.04)'], [1, 'rgba(255,255,255,.02)']]);
      ctx.fillRect(px, py, pw, ph);
      ctx.restore();
      K.rr(ctx, px, py, pw, ph, rad);
      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = Math.max(1.5, W * 0.0016);
      ctx.stroke();

      var innerW = pw - M * 1.1;
      var hf = K.fit(ctx, T.headline, { maxW: innerW, maxLines: 3, family: F.messiri, weight: 700, max: Math.round(W * 0.078), min: Math.round(W * 0.038), lh: 1.16 });
      var nameGap = Math.round(W * 0.075);
      var blockH = (hf.lines.length - 1) * hf.lh + hf.size + nameGap;
      var startY = py + ph / 2 - blockH / 2 + hf.size * 0.78;
      ctx.fillStyle = '#fff';
      ctx.font = K.font(hf.size, 700, F.messiri);
      K.lines(ctx, hf.lines, px + pw / 2, startY, hf.lh, 'center');

      var nameY = startY + (hf.lines.length - 1) * hf.lh + nameGap;
      ctx.fillStyle = t.accent;
      var ns = K.fitLine(ctx, T.name, { maxW: innerW, max: Math.round(W * 0.03), family: F.cairo, weight: 900 });
      ctx.font = K.font(ns, 900, F.cairo);
      ctx.textAlign = 'center';
      ctx.fillText(T.name, px + pw / 2, nameY);

      if (T.kicker) {
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.font = K.font(Math.round(W * 0.02), 700, F.cairo);
        ctx.textAlign = 'center';
        ctx.fillText(T.kicker, px + pw / 2, py - Math.round(W * 0.032));
      }
      latin(ctx, T.footer, px + pw / 2, py + ph + Math.round(W * 0.05), Math.round(W * 0.018), 600, F.cairo, 'rgba(255,255,255,.5)', 'center');
    }
  });
})(window.KD);

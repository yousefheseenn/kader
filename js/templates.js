/* كادر — القوالب: ٨ قوالب، كل واحد له فكرة واحدة */
(function (K) {
  'use strict';
  var TPL = window.KD_TEMPLATES = [];

  /* #RRGGBB + alpha */
  function fade(hex, a) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  K.fade = fade;

  function famOf(s) { return s.fam && s.fam.display ? s.fam.display : K.FAM.display; }

  /* سطر صغير: شيب لون صغير، مقروء على أي صورة */
  function kicker(ctx, T, x, y, o) {
    if (!T.kicker) return;
    var size = o.size;
    ctx.save();
    ctx.font = K.fontStr(size, 600, K.FAM.text);
    var w = ctx.measureText(T.kicker).width;
    ctx.restore();
    if (o.plain) {
      K.label(ctx, T.kicker, x, y, { size: size, weight: 600, color: o.color, align: 'right' });
      var sq = Math.max(4, Math.round(size * 0.3));
      ctx.fillStyle = o.accent;
      ctx.fillRect(x - w - Math.round(size * 0.55) - sq, y - size * 0.68, sq, sq);
      return;
    }
    var padX = Math.round(size * 0.62);
    var h = Math.round(size * 1.94);
    ctx.fillStyle = o.accent;
    ctx.fillRect(x - w - padX * 2, y - size * 1.34, w + padX * 2, h);
    K.label(ctx, T.kicker, x - padX, y, { size: size, weight: 600, color: o.color, align: 'right' });
  }

  /* 1 — إديتوريال: صورة كاملة، كوت كبير تحت، سطر اعتماد */
  TPL.push({
    id: 'editorial', name: 'إديتوريال', tone: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.078), T = s.text, fam = famOf(s);
      K.photo(ctx, s.photo.img, { x: 0, y: 0, w: W, h: H }, s.photo, s.photo.filter);

      ctx.fillStyle = K.grad(ctx, 0, H * 0.16, 0, H, [[0, fade('#08080A', 0)], [0.34, fade('#08080A', 0.66)], [1, fade('#08080A', 0.97)]]);
      ctx.fillRect(0, H * 0.16, W, H * 0.84);
      ctx.fillStyle = K.grad(ctx, 0, 0, 0, H * 0.2, [[0, fade('#08080A', 0.42)], [1, fade('#08080A', 0)]]);
      ctx.fillRect(0, 0, W, H * 0.2);

      var creditY = H - M;
      var ruleY = creditY - Math.round(W * 0.05);
      K.hair(ctx, M, ruleY, W - M, ruleY, 'rgba(255,255,255,.24)', 1.5);

      var topLimit = M + Math.round(W * 0.085);
      var b = K.fitBox(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 5, family: fam, weight: 700,
        max: Math.round(W * 0.104), min: Math.round(W * 0.034), lh: 1.16,
        maxH: Math.min(ruleY - Math.round(W * 0.05) - topLimit, Math.round(H * 0.40))
      });
      K.block(ctx, b, W - M, ruleY - Math.round(W * 0.05) - b.height, 'right', '#fff');

      K.credit(ctx, T, {
        x0: M, x1: W - M, y: creditY, size: Math.round(W * 0.03),
        color: '#fff', sub: 'rgba(255,255,255,.6)', family: fam
      });

      kicker(ctx, T, W - M, M + Math.round(W * 0.026), {
        size: Math.round(W * 0.022), color: t.on, accent: t.accent
      });
    }
  });

  /* 2 — بلوك لوني: صورة فوق، بلوك لون تحت */
  TPL.push({
    id: 'split', name: 'بلوك لوني', tone: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.078), T = s.text, fam = famOf(s);
      var splitY = Math.round(H * (H > W ? 0.54 : 0.56));

      K.photo(ctx, s.photo.img, { x: 0, y: 0, w: W, h: splitY }, s.photo, s.photo.filter);
      var fadeH = Math.round(H * 0.14);
      ctx.fillStyle = K.grad(ctx, 0, splitY - fadeH, 0, splitY, [[0, fade('#000000', 0)], [1, fade('#000000', 0.3)]]);
      ctx.fillRect(0, splitY - fadeH, W, fadeH);

      ctx.fillStyle = t.accent;
      ctx.fillRect(0, splitY, W, H - splitY);

      var creditY = H - M + Math.round(W * 0.002);
      var areaTop = splitY + Math.round(H * 0.045);
      var areaBot = creditY - Math.round(W * 0.075);
      var b = K.fitBox(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 4, family: fam, weight: 700,
        max: Math.round(W * 0.092), min: Math.round(W * 0.034), lh: 1.18,
        maxH: areaBot - areaTop
      });
      K.block(ctx, b, W - M, areaTop + Math.round((areaBot - areaTop - b.height) * 0.42), 'right', t.on);

      K.credit(ctx, T, {
        x0: M, x1: W - M, y: creditY, size: Math.round(W * 0.028),
        color: t.on, sub: fade(t.on, 0.62), family: fam
      });

      kicker(ctx, T, W - M, M + Math.round(W * 0.026), {
        size: Math.round(W * 0.021), color: t.on, accent: t.accent
      });
    }
  });

  /* 3 — عمودين: صورة نص الشمال، بلوك غامق نص اليمين */
  TPL.push({
    id: 'column', name: 'عمودين', tone: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.076), T = s.text, fam = famOf(s);
      var pw = Math.round(W * 0.46);

      K.photo(ctx, s.photo.img, { x: 0, y: 0, w: pw, h: H }, s.photo, s.photo.filter);
      ctx.fillStyle = K.grad(ctx, pw * 0.55, 0, pw, 0, [[0, fade('#000000', 0)], [1, fade('#000000', 0.4)]]);
      ctx.fillRect(pw * 0.55, 0, pw * 0.45, H);

      ctx.fillStyle = t.ink;
      ctx.fillRect(pw, 0, W - pw, H);

      var x1 = W - M, x0 = pw + Math.round(W * 0.062);
      var top = M + Math.round(W * 0.095);
      var creditY = H - M;

      var b = K.fitBox(ctx, T.headline, {
        maxW: x1 - x0, maxLines: 9, family: fam, weight: 700,
        max: Math.round(W * 0.07), min: Math.round(W * 0.028), lh: 1.24,
        maxH: creditY - Math.round(W * 0.115) - top
      });
      var blockTop = Math.round((top + creditY - Math.round(W * 0.1)) / 2 - b.height / 2);
      K.block(ctx, b, x1, blockTop, 'right', '#fff');

      K.credit(ctx, T, {
        x0: x0, x1: x1, y: creditY, size: Math.round(W * 0.026),
        color: '#fff', sub: 'rgba(255,255,255,.55)', family: fam
      });

      kicker(ctx, T, x1, M + Math.round(W * 0.022), {
        size: Math.round(W * 0.02), color: t.on, accent: t.accent
      });
    }
  });

  /* 4 — ورقي: صفحة فاتحة، صورة و نص على شبكة */
  TPL.push({
    id: 'paper', name: 'ورقي', tone: 'light',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.078), T = s.text, fam = famOf(s);
      var portrait = H > W;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, W, H);

      var creditY = H - M, x0, x1, top;

      if (portrait) {
        var ph = Math.round(H * 0.40);
        K.photo(ctx, s.photo.img, { x: M, y: M, w: W - 2 * M, h: ph }, s.photo, s.photo.filter);
        x0 = M; x1 = W - M;
        kicker(ctx, T, x1, M + ph + Math.round(W * 0.075), { size: Math.round(W * 0.021), color: fade(t.ink, 0.78), accent: t.accent, plain: true });
        top = M + ph + Math.round(W * 0.15);
      } else {
        var pw = Math.round(W * 0.42);
        K.photo(ctx, s.photo.img, { x: M, y: M, w: pw, h: H - 2 * M }, s.photo, s.photo.filter);
        x0 = M + pw + Math.round(W * 0.06);
        x1 = W - M;
        kicker(ctx, T, x1, M + Math.round(W * 0.024), { size: Math.round(W * 0.02), color: fade(t.ink, 0.78), accent: t.accent, plain: true });
        top = M + Math.round(W * 0.12);
      }

      var b = K.fitBox(ctx, T.headline, {
        maxW: x1 - x0, maxLines: portrait ? 6 : 5, family: fam, weight: 700,
        max: Math.round(W * (portrait ? 0.072 : 0.058)), min: Math.round(W * 0.03), lh: 1.26,
        maxH: creditY - Math.round(W * 0.11) - top
      });
      var ruleY = creditY - Math.round(W * 0.05);
      K.block(ctx, b, x1, Math.max(top, ruleY - b.height - Math.round(W * 0.02)), 'right', t.ink);

      K.hair(ctx, x0, ruleY, x1, ruleY, fade(t.ink, 0.2), 1.5);
      K.credit(ctx, T, {
        x0: x0, x1: x1, y: creditY, size: Math.round(W * 0.026),
        color: t.ink, sub: fade(t.ink, 0.55), family: fam
      });
    }
  });

  /* 5 — شريط: صورة كاملة + شريط ورقي فيه الكوت */
  TPL.push({
    id: 'band', name: 'شريط', tone: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.078), T = s.text, fam = famOf(s);
      var bandH = Math.round(H * (H > W ? 0.30 : 0.33));
      var bandY = H - bandH;

      K.photo(ctx, s.photo.img, { x: 0, y: 0, w: W, h: H }, s.photo, s.photo.filter);
      ctx.fillStyle = K.grad(ctx, 0, bandY - H * 0.16, 0, bandY, [[0, fade('#08080A', 0)], [1, fade('#08080A', 0.5)]]);
      ctx.fillRect(0, bandY - H * 0.16, W, H * 0.16);

      ctx.fillStyle = t.paper;
      ctx.fillRect(0, bandY, W, bandH);

      var creditY = H - Math.round(W * 0.062);
      var b = K.fitBox(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: fam, weight: 700,
        max: Math.round(W * 0.09), min: Math.round(W * 0.034), lh: 1.16,
        maxH: creditY - Math.round(W * 0.085) - (bandY + Math.round(H * 0.05))
      });
      K.block(ctx, b, W - M, bandY + Math.round(H * 0.05), 'right', t.ink);

      K.credit(ctx, T, {
        x0: M, x1: W - M, y: creditY, size: Math.round(W * 0.026),
        color: t.ink, sub: fade(t.ink, 0.55), family: fam
      });

      kicker(ctx, T, W - M, M + Math.round(W * 0.026), {
        size: Math.round(W * 0.021), color: t.on, accent: t.accent
      });
    }
  });

  /* 6 — ديو تون: صورة بلونين + بلوك غامق تحتها */
  TPL.push({
    id: 'duotone', name: 'ديو تون', tone: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.078), T = s.text, fam = famOf(s);
      var photoH = Math.round(H * (H > W ? 0.58 : 0.60));

      K.duotone(ctx, s.photo.img, { x: 0, y: 0, w: W, h: photoH }, s.photo, t.ink, t.accent, 0.95);

      ctx.fillStyle = t.ink;
      ctx.fillRect(0, photoH, W, H - photoH);

      var creditY = H - M + Math.round(W * 0.002);
      var b = K.fitBox(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 4, family: fam, weight: 700,
        max: Math.round(W * 0.086), min: Math.round(W * 0.034), lh: 1.18,
        maxH: creditY - Math.round(W * 0.08) - (photoH + Math.round(H * 0.045))
      });
      K.block(ctx, b, W - M, photoH + Math.round(H * 0.045), 'right', t.paper);

      K.credit(ctx, T, {
        x0: M, x1: W - M, y: creditY, size: Math.round(W * 0.028),
        color: t.accent, sub: 'rgba(255,255,255,.5)', family: fam
      });

      kicker(ctx, T, W - M, M + Math.round(W * 0.026), {
        size: Math.round(W * 0.02), color: t.ink, accent: t.paper
      });
    }
  });

  /* 7 — شريط سينمائي: صورة في نص الصفحة، كوت فوقها */
  TPL.push({
    id: 'strip', name: 'شريط سينمائي', tone: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.082), T = s.text, fam = famOf(s);
      ctx.fillStyle = t.ink;
      ctx.fillRect(0, 0, W, H);

      var creditY = H - M;
      var stripH = Math.round(H * (H > W ? 0.34 : 0.35));
      var stripY = creditY - Math.round(W * 0.055) - stripH;
      K.photo(ctx, s.photo.img, { x: M, y: stripY, w: W - 2 * M, h: stripH }, s.photo, s.photo.filter);

      var b = K.fitBox(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: fam, weight: 700,
        max: Math.round(W * 0.094), min: Math.round(W * 0.034), lh: 1.16,
        maxH: stripY - Math.round(W * 0.055) - (M + Math.round(W * 0.10))
      });
      K.block(ctx, b, W - M, stripY - Math.round(W * 0.055) - b.height, 'right', '#fff');

      K.credit(ctx, T, {
        x0: M, x1: W - M, y: creditY, size: Math.round(W * 0.03),
        color: '#fff', sub: 'rgba(255,255,255,.55)', family: fam
      });

      kicker(ctx, T, W - M, M + Math.round(W * 0.02), {
        size: Math.round(W * 0.02), color: t.on, accent: t.accent
      });
    }
  });

  /* 8 — كارت: صفحة فاتحة، بورتريه دايرة، كوت في النص */
  TPL.push({
    id: 'card', name: 'كارت', tone: 'light',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.084), T = s.text, fam = famOf(s);
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, W, H);

      var r = Math.round(W * 0.13);
      var cy = M + Math.round(W * 0.075) + r;
      ctx.save();
      K.circle(ctx, W / 2, cy, r);
      ctx.clip();
      K.photo(ctx, s.photo.img, { x: W / 2 - r, y: cy - r, w: r * 2, h: r * 2 }, s.photo, s.photo.filter);
      ctx.restore();

      K.label(ctx, T.kicker, W / 2, M + Math.round(W * 0.026), {
        size: Math.round(W * 0.019), weight: 600, color: fade(t.ink, 0.55), align: 'center'
      });

      var top = cy + r + Math.round(W * 0.085);
      var creditY = H - M;
      var b = K.fitBox(ctx, T.headline, {
        maxW: Math.round(W * 0.78), maxLines: 7, family: fam, weight: 700,
        max: Math.round(W * 0.072), min: Math.round(W * 0.03), lh: 1.28,
        maxH: creditY - Math.round(W * 0.13) - top
      });
      var room = creditY - Math.round(W * 0.13) - top;
      K.block(ctx, b, W / 2, top + Math.max(0, Math.round((room - b.height) / 2)), 'center', t.ink);

      if (T.name) {
        var ns = K.fitLine(ctx, T.name, { maxW: W * 0.7, max: Math.round(W * 0.028), min: 16, family: fam, weight: 600 });
        K.label(ctx, T.name, W / 2, creditY, { size: ns, weight: 600, color: t.ink, align: 'center', family: fam });
      }
      if (T.footer) K.label(ctx, T.footer, W / 2, creditY + Math.round(W * 0.03), {
        size: Math.round(W * 0.016), weight: 500, family: K.FAM.mono,
        color: fade(t.ink, 0.5), align: 'center', track: Math.round(W * 0.0028)
      });
    }
  });
})(window.KD);

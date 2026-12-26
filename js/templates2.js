/* كادر — templates part 2 */
(function (K) {
  'use strict';
  var F = K.FONTS;
  window.KD_TEMPLATES = window.KD_TEMPLATES || [];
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

  /* 6 — نيون */
  KD_TEMPLATES.push({
    id: 'neon', name: 'نيون', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.075), T = s.text;
      ctx.fillStyle = t.ink;
      ctx.fillRect(0, 0, W, H);
      K.drawPhoto(ctx, s.photo.img, W, H, s.photo, 'bw');
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = K.grad(ctx, 0, 0, 0, H, [[0, '#3b0b06'], [0.5, '#1a0503'], [1, '#0a0201']]);
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      K.tint(ctx, 0, 0, W, H, t.accent, 0.42, 'color');
      var glow = ctx.createRadialGradient(W * 0.5, H * 0.64, 0, W * 0.5, H * 0.64, W * 0.78);
      glow.addColorStop(0, 'rgba(226,62,44,.32)');
      glow.addColorStop(1, 'rgba(226,62,44,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      K.vignette(ctx, W, H, 0.55);

      var nameY = H - M;
      var lineY = nameY - Math.round(W * 0.075);
      var hf = K.fitBlock(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: F.cairo, weight: 900,
        max: Math.round(W * 0.115), min: Math.round(W * 0.044), lh: 0.98,
        maxH: lineY - Math.round(W * 0.055) - (M + Math.round(W * 0.1))
      });
      var lastBase = lineY - Math.round(W * 0.055);
      var firstBase = lastBase - (hf.lines.length - 1) * hf.lh;
      ctx.save();
      ctx.font = K.font(hf.size, 900, F.cairo);
      ctx.textAlign = 'right';
      ctx.shadowColor = t.accent;
      ctx.shadowBlur = Math.round(hf.size * 0.55);
      ctx.fillStyle = '#fff';
      K.lines(ctx, hf.lines, W - M, firstBase, hf.lh, 'right');
      ctx.restore();

      ctx.save();
      ctx.shadowColor = t.accent;
      ctx.shadowBlur = Math.round(W * 0.035);
      ctx.fillStyle = t.accent;
      ctx.fillRect(W - M - Math.round(W * 0.18), lineY, Math.round(W * 0.18), Math.max(3, W * 0.005));
      ctx.restore();

      ctx.fillStyle = '#fff';
      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.6, max: Math.round(W * 0.048), family: F.noto, weight: 900 });
      ctx.font = K.font(ns, 900, F.noto);
      ctx.textAlign = 'right';
      ctx.fillText(T.name, W - M, nameY);

      if (T.kicker) {
        ctx.fillStyle = t.accent;
        ctx.font = K.font(Math.round(W * 0.021), 800, F.cairo);
        ctx.textAlign = 'right';
        ctx.fillText(T.kicker, W - M, M + Math.round(W * 0.028));
      }
      latin(ctx, T.footer, M, H - M, Math.round(W * 0.019), 600, F.cairo, 'rgba(255,255,255,.55)');
    }
  });

  /* 7 — كولاج ورقي */
  KD_TEMPLATES.push({
    id: 'collage', name: 'كولاج ورقي', base: 'light',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.075), T = s.text;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, W, H);
      K.grain(ctx, W, H, 0.12);

      var pw = Math.round(W * 0.66), ph = Math.round(H * (H > W ? 0.44 : 0.48));
      var px = Math.round(W / 2 - pw / 2), py = M + Math.round(H * 0.015);
      ctx.save();
      ctx.translate(W / 2, py + ph / 2);
      ctx.rotate(-0.02);
      ctx.translate(-W / 2, -(py + ph / 2));
      K.arch(ctx, px, py, pw, ph);
      ctx.save();
      ctx.clip();
      K.drawPhotoIn(ctx, s.photo.img, { x: px, y: py, w: pw, h: ph }, s.photo, s.photo.filter);
      ctx.restore();
      K.arch(ctx, px, py, pw, ph);
      ctx.strokeStyle = t.ink;
      ctx.lineWidth = Math.max(3, W * 0.006);
      ctx.stroke();
      ctx.restore();

      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.46, max: Math.round(W * 0.042), family: F.cairo, weight: 900 });
      var plateY = H - M - ns * 0.55;
      var top = py + ph + Math.round(W * 0.058);
      var hf = K.fitBlock(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: F.ruqaa, weight: 700,
        max: Math.round(W * 0.112), min: Math.round(W * 0.032), lh: 1.24,
        maxH: plateY - ns * 1.6 - top
      });
      ctx.fillStyle = t.ink;
      ctx.font = K.font(hf.size, 700, F.ruqaa);
      K.lines(ctx, hf.lines, W - M, top + hf.size * 0.92, hf.lh, 'right');

      ctx.save();
      ctx.translate(W - M - ns * 0.35, plateY);
      ctx.rotate(0.028);
      ctx.font = K.font(ns, 900, F.cairo);
      var tw = ctx.measureText(T.name).width;
      ctx.fillStyle = t.ink;
      ctx.fillRect(-tw - ns * 0.95, -ns * 1.12, tw + ns * 1.9, ns * 1.8);
      ctx.fillStyle = t.accent;
      ctx.fillRect(-tw - ns * 0.95, ns * 0.68, tw + ns * 1.9, Math.max(3, W * 0.004));
      ctx.fillStyle = t.paper;
      ctx.textAlign = 'right';
      ctx.fillText(T.name, -ns * 0.5, 0);
      ctx.restore();

      if (T.kicker) {
        var r = Math.round(W * 0.052);
        ctx.save();
        K.circle(ctx, M + r * 0.95, py + ph - r * 0.35, r);
        ctx.fillStyle = t.accent;
        ctx.fill();
        ctx.fillStyle = t.ink;
        var ks = K.fitLine(ctx, T.kicker, { maxW: r * 1.5, max: Math.round(W * 0.018), min: 10, family: F.cairo, weight: 800 });
        ctx.font = K.font(ks, 800, F.cairo);
        ctx.textAlign = 'center';
        ctx.fillText(T.kicker, M + r * 0.95, py + ph - r * 0.35 + ks * 0.35);
        ctx.restore();
      }
      latin(ctx, T.footer, M, H - M - Math.round(W * 0.005), Math.round(W * 0.018), 600, F.cairo, 'rgba(0,0,0,.45)');
    }
  });

  /* 8 — كلاسيك عربي */
  KD_TEMPLATES.push({
    id: 'classic', name: 'كلاسيك عربي', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.09), T = s.text;
      ctx.fillStyle = t.ink;
      ctx.fillRect(0, 0, W, H);
      K.rule(ctx, M, M * 0.62, W - M, M * 0.62, 'rgba(201,162,39,.45)', 1.5);
      K.rule(ctx, M, H - M * 0.62, W - M, H - M * 0.62, 'rgba(201,162,39,.45)', 1.5);

      var r = Math.round(W * 0.215), cy = M + r + Math.round(H * 0.03);
      ctx.save();
      K.circle(ctx, W / 2, cy, r);
      ctx.clip();
      K.drawPhotoIn(ctx, s.photo.img, { x: W / 2 - r, y: cy - r, w: r * 2, h: r * 2 }, s.photo, s.photo.filter === 'none' ? 'contrast' : s.photo.filter);
      ctx.restore();
      K.circle(ctx, W / 2, cy, r);
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = Math.max(2, W * 0.0032);
      ctx.stroke();
      K.circle(ctx, W / 2, cy, r + Math.round(W * 0.018));
      ctx.strokeStyle = 'rgba(255,255,255,.14)';
      ctx.lineWidth = Math.max(1, W * 0.0014);
      ctx.stroke();

      var nameY = H - M * 1.45;
      var ornY = nameY - Math.round(W * 0.095);
      var topY = cy + r + Math.round(H * 0.06);
      var hf = K.fitBlock(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: F.ruqaa, weight: 400,
        max: Math.round(W * 0.108), min: Math.round(W * 0.034), lh: 1.32,
        maxH: ornY - Math.round(W * 0.09) - topY
      });
      ctx.fillStyle = t.accent;
      ctx.font = K.font(hf.size, 400, F.ruqaa);
      K.lines(ctx, hf.lines, W / 2, topY + hf.size * 0.82, hf.lh, 'center');

      ctx.save();
      ctx.translate(W / 2, ornY);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = t.accent;
      ctx.fillRect(-W * 0.007, -W * 0.007, W * 0.014, W * 0.014);
      ctx.restore();
      K.rule(ctx, W / 2 - W * 0.3, ornY, W / 2 - W * 0.06, ornY, 'rgba(255,255,255,.26)', 1.5);
      K.rule(ctx, W / 2 + W * 0.06, ornY, W / 2 + W * 0.3, ornY, 'rgba(255,255,255,.26)', 1.5);

      ctx.fillStyle = '#fff';
      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.7, max: Math.round(W * 0.045), family: F.reem, weight: 600 });
      ctx.font = K.font(ns, 600, F.reem);
      ctx.textAlign = 'center';
      ctx.fillText(T.name, W / 2, nameY);

      if (T.kicker) {
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.font = K.font(Math.round(W * 0.02), 700, F.cairo);
        ctx.textAlign = 'center';
        ctx.fillText(T.kicker, W / 2, cy - r - Math.round(W * 0.075));
      }
      latin(ctx, T.footer, W / 2, H - M * 0.62 + Math.round(W * 0.055), Math.round(W * 0.018), 600, F.cairo, 'rgba(255,255,255,.4)', 'center');
    }
  });

  /* 9 — سينمائي */
  KD_TEMPLATES.push({
    id: 'cinema', name: 'سينمائي', base: 'dark',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.07), T = s.text;
      K.drawPhoto(ctx, s.photo.img, W, H, s.photo, s.photo.filter);
      K.vignette(ctx, W, H, 0.42);
      var bar = Math.round(H * 0.12);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, bar);
      ctx.fillRect(0, H - bar, W, bar);
      var inset = Math.round(W * 0.042);
      ctx.strokeStyle = 'rgba(255,255,255,.2)';
      ctx.lineWidth = Math.max(1, W * 0.0014);
      ctx.strokeRect(inset, bar + inset * 0.55, W - inset * 2, H - bar * 2 - inset * 1.1);

      var lastBase = H - bar - Math.round(H * 0.04);
      var hf = K.fitBlock(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: F.cairo, weight: 700,
        max: Math.round(W * 0.086), min: Math.round(W * 0.036), lh: 1.06,
        maxH: lastBase - bar - Math.round(H * 0.05)
      });
      var firstBase = lastBase - (hf.lines.length - 1) * hf.lh;
      ctx.fillStyle = '#fff';
      ctx.font = K.font(hf.size, 700, F.cairo);
      K.lines(ctx, hf.lines, W - M, firstBase, hf.lh, 'right');

      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.55, max: Math.round(W * 0.03), family: F.tajawal, weight: 800 });
      ctx.font = K.font(ns, 800, F.tajawal);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText(T.name, W / 2, bar / 2 + ns * 0.36);
      var tw = ctx.measureText(T.name).width;
      ctx.fillStyle = t.accent;
      ctx.fillRect(W / 2 + tw / 2 + Math.round(W * 0.024), bar / 2 - Math.round(W * 0.006), Math.round(W * 0.012), Math.round(W * 0.012));

      if (T.kicker) {
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        ctx.font = K.font(Math.round(W * 0.019), 700, F.cairo);
        ctx.textAlign = 'right';
        ctx.fillText(T.kicker, W - M, H - bar / 2 + Math.round(W * 0.007));
      }
      latin(ctx, T.footer, M, H - bar / 2 + Math.round(W * 0.007), Math.round(W * 0.018), 600, F.cairo, 'rgba(255,255,255,.55)');
    }
  });

  /* 10 — مينيمال */
  KD_TEMPLATES.push({
    id: 'minimal', name: 'مينيمال', base: 'light',
    draw: function (ctx, W, H, s, t) {
      var M = Math.round(W * 0.08), T = s.text;
      ctx.fillStyle = t.paper;
      ctx.fillRect(0, 0, W, H);
      K.grain(ctx, W, H, 0.08);

      var photoTop = Math.round(H * (H > W ? 0.52 : 0.54));
      K.drawPhotoIn(ctx, s.photo.img, { x: 0, y: photoTop, w: W, h: H - photoTop }, s.photo, s.photo.filter);
      ctx.fillStyle = K.grad(ctx, 0, H - (H - photoTop) * 0.55, 0, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]);
      ctx.fillRect(0, H - (H - photoTop) * 0.55, W, (H - photoTop) * 0.55);

      var topY = M + Math.round(H * 0.03);
      if (T.kicker) {
        ctx.fillStyle = t.accent;
        ctx.font = K.font(Math.round(W * 0.021), 800, F.cairo);
        ctx.textAlign = 'right';
        ctx.fillText(T.kicker, W - M, topY);
        ctx.fillStyle = t.ink;
        ctx.fillRect(W - M - Math.round(W * 0.11), topY + Math.round(W * 0.022), Math.round(W * 0.11), Math.max(2, W * 0.003));
        topY += Math.round(W * 0.065);
      }

      var hf = K.fitBlock(ctx, T.headline, {
        maxW: W - 2 * M, maxLines: 3, family: F.cairo, weight: 900,
        max: Math.round(W * 0.125), min: Math.round(W * 0.04), lh: 1.0,
        maxH: photoTop - topY - Math.round(W * 0.05)
      });
      ctx.fillStyle = t.ink;
      ctx.font = K.font(hf.size, 900, F.cairo);
      K.lines(ctx, hf.lines, W - M, topY + hf.size * 0.92, hf.lh, 'right');

      var ns = K.fitLine(ctx, T.name, { maxW: W * 0.6, max: Math.round(W * 0.052), family: F.tajawal, weight: 900 });
      ctx.fillStyle = '#fff';
      ctx.font = K.font(ns, 900, F.tajawal);
      ctx.textAlign = 'right';
      ctx.fillText(T.name, W - M, H - M);
      latin(ctx, T.footer, M, H - M, Math.round(W * 0.019), 600, F.cairo, 'rgba(255,255,255,.7)');
    }
  });
})(window.KD);

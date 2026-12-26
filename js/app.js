/* كادر — app: state, UI, render, download */
(function () {
  'use strict';
  var K = window.KD, TPL = window.KD_TEMPLATES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var FORMATS = { square: { w: 1080, h: 1080, label: '١٠٨٠ × ١٠٨٠' }, portrait: { w: 1080, h: 1350, label: '١٠٨٠ × ١٣٥٠' } };

  var state = {
    format: 'square',
    template: 'editorial',
    theme: 'fire',
    photo: { img: null, zoom: 1, px: 0.5, py: 0.5, filter: 'none' },
    text: { kicker: 'حصري', headline: 'مش كل اللي بيلمع دهب', name: 'ليجي', footer: '@scene.masry' },
    font: '',
    grain: true,
    frame: true
  };

  var preview = $('#preview'), pctx = preview.getContext('2d');
  var toastEl = $('#toast'), toastTimer;

  function theme() {
    for (var i = 0; i < K.THEMES.length; i++) if (K.THEMES[i].id === state.theme) return K.THEMES[i];
    return K.THEMES[0];
  }
  function tpl() {
    for (var i = 0; i < TPL.length; i++) if (TPL[i].id === state.template) return TPL[i];
    return TPL[0];
  }
  function dims() { var f = FORMATS[state.format]; return { w: f.w, h: f.h, W: f.w, H: f.h }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* text override applied to every template through a shallow state copy */
  function drawState() {
    var s = {
      photo: state.photo,
      text: {
        kicker: state.text.kicker.trim(),
        headline: state.text.headline.trim() || ' ',
        name: state.text.name.trim() || ' ',
        footer: state.text.footer.trim()
      }
    };
    return s;
  }

  function frame(ctx, W, H, t) {
    var inset = Math.round(W * 0.03);
    ctx.strokeStyle = 'rgba(255,255,255,.34)';
    ctx.lineWidth = Math.max(1, W * 0.0014);
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  }

  function paint(ctx, W, H, forThumb) {
    var t = theme(), s = drawState();
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.direction = 'rtl';
    tpl().draw(ctx, W, H, s, t);
    if (state.grain) K.grain(ctx, W, H, forThumb ? 0.06 : 0.05);
    if (state.frame) frame(ctx, W, H, t);
    ctx.restore();

    if (!state.photo.img) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = K.font(W * 0.036, 800, 'Cairo');
      ctx.fillText('ارفع صورة الفنان', W / 2, H / 2 - W * 0.01);
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.font = K.font(W * 0.022, 600, 'Cairo');
      ctx.fillText('من تاب الصورة في الجنب', W / 2, H / 2 + W * 0.04);
      ctx.restore();
    }
  }

  var raf = null;
  function render() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      var d = dims();
      if (preview.width !== d.w || preview.height !== d.h) { preview.width = d.w; preview.height = d.h; }
      paint(pctx, d.w, d.h, false);
      $('#metaLabel').textContent = FORMATS[state.format].label;
      $('#tplLabel').textContent = tpl().name;
    });
  }

  /* ---------------- templates grid ---------------- */
  var thumbTimer = null;
  function buildGrid() {
    var grid = $('#tplGrid');
    grid.innerHTML = '';
    TPL.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tpl' + (t.id === state.template ? ' on' : '');
      b.dataset.id = t.id;
      var c = document.createElement('canvas');
      c.width = 240; c.height = state.format === 'square' ? 240 : 300;
      var sp = document.createElement('span');
      sp.textContent = t.name;
      b.appendChild(c);
      b.appendChild(sp);
      b.addEventListener('click', function () {
        state.template = t.id;
        $$('.tpl').forEach(function (x) { x.classList.toggle('on', x.dataset.id === t.id); });
        render(); save();
      });
      grid.appendChild(b);
    });
    thumbs();
  }

  function thumbs() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(function () {
      $$('.tpl').forEach(function (b) {
        var c = b.querySelector('canvas'), ctx = c.getContext('2d');
        var prevTpl = state.template;
        state.template = b.dataset.id;
        paint(ctx, c.width, c.height, true);
        state.template = prevTpl;
      });
    }, 90);
  }

  /* ---------------- swatches ---------------- */
  function buildSwatches() {
    var box = $('#swatches');
    box.innerHTML = '';
    K.THEMES.forEach(function (t) {
      var w = document.createElement('div');
      w.className = 'sw-wrap';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw' + (t.id === state.theme ? ' on' : '');
      b.dataset.id = t.id;
      b.title = t.name;
      b.innerHTML = '<i style="background:' + t.ink + '"></i><i class="b" style="background:' + t.accent + '"></i>';
      b.addEventListener('click', function () {
        state.theme = t.id;
        $$('.sw').forEach(function (x) { x.classList.toggle('on', x.dataset.id === t.id); });
        render(); thumbs(); save();
      });
      var nm = document.createElement('span');
      nm.className = 'sw-name';
      nm.textContent = t.name;
      w.appendChild(b); w.appendChild(nm);
      box.appendChild(w);
    });
  }

  /* ---------------- photo ---------------- */
  function setImage(file) {
    if (!file || !/^image\//.test(file.type)) { toast('اختار صورة'); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      state.photo.img = img;
      state.photo.zoom = 1; state.photo.px = 0.5; state.photo.py = 0.5;
      $('#zoom').value = 100; $('#posX').value = 50; $('#posY').value = 50;
      render(); thumbs();
      toast('الصورة اتظبطت');
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { toast('الصورة مش بتتفتح'); URL.revokeObjectURL(url); };
    img.src = url;
  }

  $('#drop').addEventListener('click', function () { $('#fileInput').click(); });
  $('#fileInput').addEventListener('change', function (e) { if (e.target.files[0]) setImage(e.target.files[0]); });
  ['dragenter', 'dragover'].forEach(function (ev) {
    $('#drop').addEventListener(ev, function (e) { e.preventDefault(); $('#drop').classList.add('hot'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    $('#drop').addEventListener(ev, function (e) { e.preventDefault(); $('#drop').classList.remove('hot'); });
  });
  $('#drop').addEventListener('drop', function (e) {
    if (e.dataTransfer.files[0]) setImage(e.dataTransfer.files[0]);
  });
  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) setImage(e.dataTransfer.files[0]);
  });
  window.addEventListener('paste', function (e) {
    var items = (e.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.indexOf('image') === 0) {
        setImage(items[i].getAsFile());
        return;
      }
    }
  });

  /* drag on the canvas */
  var drag = null;
  preview.addEventListener('pointerdown', function (e) {
    if (!state.photo.img) return;
    preview.setPointerCapture(e.pointerId);
    preview.classList.add('dragging');
    drag = { x: e.clientX, y: e.clientY, px: state.photo.px, py: state.photo.py };
  });
  preview.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var d = dims(), r = preview.getBoundingClientRect();
    var scale = d.w / r.width;
    var c = K.cover(state.photo.img, d.w, d.h, state.photo);
    var ex = c.w - d.w, ey = c.h - d.h;
    var dx = (e.clientX - drag.x) * scale, dy = (e.clientY - drag.y) * scale;
    if (ex > 1) state.photo.px = clamp(drag.px - dx / ex, 0, 1);
    if (ey > 1) state.photo.py = clamp(drag.py - dy / ey, 0, 1);
    $('#posX').value = Math.round(state.photo.px * 100);
    $('#posY').value = Math.round(state.photo.py * 100);
    render();
  });
  function endDrag() { drag = null; preview.classList.remove('dragging'); }
  preview.addEventListener('pointerup', endDrag);
  preview.addEventListener('pointercancel', endDrag);

  /* ---------------- controls ---------------- */
  $$('#formatSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.format = b.dataset.format;
      $$('#formatSeg button').forEach(function (x) { x.classList.toggle('on', x === b); });
      buildGrid(); render(); save();
    });
  });

  $('#zoom').addEventListener('input', function (e) { state.photo.zoom = e.target.value / 100; render(); });
  $('#posX').addEventListener('input', function (e) { state.photo.px = e.target.value / 100; render(); });
  $('#posY').addEventListener('input', function (e) { state.photo.py = e.target.value / 100; render(); });
  $('#filter').addEventListener('change', function (e) { state.photo.filter = e.target.value; render(); thumbs(); save(); });

  ['kicker', 'headline', 'name', 'footer'].forEach(function (k) {
    $('#' + k).addEventListener('input', function (e) {
      state.text[k] = e.target.value;
      render(); thumbs(); save();
    });
  });

  $('#font').addEventListener('change', function (e) {
    state.font = e.target.value;
    /* font override is applied by rewriting template families for this session */
    applyFontOverride();
    render(); thumbs(); save();
  });

  $('#grain').addEventListener('change', function (e) { state.grain = e.target.checked; render(); save(); });
  $('#frame').addEventListener('change', function (e) { state.frame = e.target.checked; render(); save(); });

  $('#randomBtn').addEventListener('click', function () {
    var others = TPL.filter(function (t) { return t.id !== state.template; });
    state.template = others[Math.floor(Math.random() * others.length)].id;
    var themes = K.THEMES.filter(function (t) { return t.id !== state.theme; });
    state.theme = themes[Math.floor(Math.random() * themes.length)].id;
    $$('.tpl').forEach(function (x) { x.classList.toggle('on', x.dataset.id === state.template); });
    $$('.sw').forEach(function (x) { x.classList.toggle('on', x.dataset.id === state.theme); });
    render(); thumbs(); save();
  });

  /* tabs */
  $$('.tabs button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $$('.pane').forEach(function (p) { p.classList.toggle('on', p.dataset.pane === b.dataset.tab); });
    });
  });

  /* font override: every template reads its family from K.FONTS at draw time */
  var FONTS_BASE = Object.assign({}, K.FONTS);
  function applyFontOverride() {
    Object.keys(FONTS_BASE).forEach(function (k) {
      K.FONTS[k] = state.font || FONTS_BASE[k];
    });
  }

  /* ---------------- download ---------------- */
  function fileName() {
    var d = dims();
    return 'kader-' + state.template + '-' + d.w + 'x' + d.h + '.png';
  }
  function download() {
    var d = dims();
    var c = document.createElement('canvas');
    c.width = d.w; c.height = d.h;
    paint(c.getContext('2d'), d.w, d.h, false);
    c.toBlob(function (blob) {
      if (!blob) { toast('حصلت مشكلة في التحميل'); return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast('اتحمّل: ' + fileName());
    }, 'image/png');
  }
  $('#downloadBtn').addEventListener('click', download);

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ---------------- persistence ---------------- */
  var KEY = 'kader.state.v1';
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        format: state.format, template: state.template, theme: state.theme,
        text: state.text, font: state.font, grain: state.grain, frame: state.frame
      }));
    } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s.format && FORMATS[s.format]) state.format = s.format;
      if (s.template) state.template = s.template;
      if (s.theme) state.theme = s.theme;
      if (s.text) Object.keys(state.text).forEach(function (k) { if (typeof s.text[k] === 'string') state.text[k] = s.text[k]; });
      if (typeof s.font === 'string') state.font = s.font;
      if (typeof s.grain === 'boolean') state.grain = s.grain;
      if (typeof s.frame === 'boolean') state.frame = s.frame;
    } catch (e) {}
  }

  function syncInputs() {
    $$('#formatSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.format === state.format); });
    ['kicker', 'headline', 'name', 'footer'].forEach(function (k) { $('#' + k).value = state.text[k]; });
    $('#font').value = state.font;
    $('#grain').checked = state.grain;
    $('#frame').checked = state.frame;
    $('#filter').value = state.photo.filter;
  }

  /* ---------------- boot ---------------- */
  load();
  syncInputs();
  buildGrid();
  buildSwatches();
  if (state.font) applyFontOverride();
  render();

  K.loadFonts().then(function () {
    $('#stageLoading').classList.add('hide');
    applyFontOverride();
    render();
    thumbs();
    window.__kaderReady = true;
  }).catch(function () {
    $('#stageLoading').classList.add('hide');
    render();
    window.__kaderReady = true;
  });

  /* expose a small hook for automated checks */
  window.KADER = {
    state: state,
    setImage: setImage,
    download: download,
    render: render,
    template: function (id) { state.template = id; render(); },
    theme: function (id) { state.theme = id; render(); },
    text: function (o) { Object.assign(state.text, o); syncInputs(); render(); },
    full: function () {
      var d = dims();
      var c = document.createElement('canvas');
      c.width = d.w; c.height = d.h;
      paint(c.getContext('2d'), d.w, d.h, false);
      return c.toDataURL('image/png');
    }
  };
})();

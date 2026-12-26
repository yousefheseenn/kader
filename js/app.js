/* كادر — app: state, ui, render, download */
(function () {
  'use strict';
  var K = window.KD, TPL = window.KD_TEMPLATES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var FORMATS = {
    square: { w: 1080, h: 1080, label: '١٠٨٠ × ١٠٨٠' },
    portrait: { w: 1080, h: 1350, label: '١٠٨٠ × ١٣٥٠' }
  };

  var DEFAULTS = {
    format: 'square', template: 'cover', palette: 'paper', mode: 'quote',
    text: {
      kicker: '',
      quote: 'مفيش حد بيوصل و هو قاعد مستني',
      headline: 'عنوان الخبر هنا',
      details: 'تفاصيل قصيرة عن الخبر',
      name: 'اسم الفنان',
      handle: '@حسابك'
    }
  };

  var state = {
    format: DEFAULTS.format,
    template: DEFAULTS.template,
    palette: DEFAULTS.palette,
    mode: DEFAULTS.mode,
    photo: { img: null, zoom: 1, px: 0.5, py: 0.5, treat: 'natural' },
    text: {
      kicker: DEFAULTS.text.kicker, quote: DEFAULTS.text.quote,
      headline: DEFAULTS.text.headline, details: DEFAULTS.text.details,
      name: DEFAULTS.text.name, handle: DEFAULTS.text.handle
    }
  };

  var preview = $('#preview'), pctx = preview.getContext('2d');
  var toastEl = $('#toast'), toastTimer;

  function palette() {
    for (var i = 0; i < K.PALETTES.length; i++) if (K.PALETTES[i].id === state.palette) return K.PALETTES[i];
    return K.PALETTES[0];
  }
  function tpl() {
    for (var i = 0; i < TPL.length; i++) if (TPL[i].id === state.template) return TPL[i];
    return TPL[0];
  }
  function dims() { var f = FORMATS[state.format]; return { w: f.w, h: f.h }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function paint(ctx, W, H) {
    var t = tpl(), p = palette();
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    t.draw(ctx, W, H, { photo: state.photo, text: state.text, mode: state.mode }, p);
    ctx.restore();
  }

  var raf = null;
  function render() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      var d = dims();
      if (preview.width !== d.w || preview.height !== d.h) { preview.width = d.w; preview.height = d.h; }
      paint(pctx, d.w, d.h);
      $('#sizeLabel').textContent = FORMATS[state.format].label;
      $('#tplLabel').textContent = tpl().name + (state.mode === 'news' ? ' · خبر' : '');
      updateCanva();
    });
  }

  /* ---------------- template grid ---------------- */
  var thumbTimer = null;
  function buildGrid() {
    var grid = $('#tplGrid');
    grid.innerHTML = '';
    TPL.forEach(function (t) {
      var cell = document.createElement('div');
      cell.className = 'tpl-cell';

      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tpl' + (t.id === state.template ? ' on' : '');
      b.dataset.id = t.id;
      var c = document.createElement('canvas');
      c.width = 300;
      c.height = Math.round(300 * dims().h / dims().w);
      var sp = document.createElement('span');
      sp.textContent = t.name;
      b.appendChild(c);
      b.appendChild(sp);
      b.addEventListener('click', function () {
        state.template = t.id;
        /* a template that only works in one ratio switches the canvas with it */
        if (t.format && FORMATS[t.format] && state.format !== t.format) {
          state.format = t.format;
          $$('#formatSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.format === state.format); });
          buildGrid();
        }
        $$('.tpl').forEach(function (x) { x.classList.toggle('on', x.dataset.id === t.id); });
        render(); save();
      });
      cell.appendChild(b);

      if (t.canva) {
        var a = document.createElement('a');
        a.className = 'tpl-canva';
        a.href = t.canva;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'كانفا ↗';
        a.title = 'افتح تصميم «' + t.name + '» في كانفا';
        a.addEventListener('click', function (e) { e.stopPropagation(); });
        cell.appendChild(a);
      }

      grid.appendChild(cell);
    });
    $('#tplCount').textContent = TPL.length + ' قوالب';
    thumbs();
  }

  function updateCanva() {
    var a = $('#canvaBtn'), t = tpl();
    if (t.canva) {
      a.href = t.canva;
      a.hidden = false;
    } else {
      a.removeAttribute('href');
      a.hidden = true;
    }
  }

  function thumbs() {
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(function () {
      var p = palette(), prev = state.template;
      $$('.tpl').forEach(function (b) {
        var c = b.querySelector('canvas'), ctx = c.getContext('2d');
        state.template = b.dataset.id;
        ctx.save();
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.direction = 'rtl';
        tpl().draw(ctx, c.width, c.height, { photo: state.photo, text: state.text, mode: state.mode }, p);
        ctx.restore();
      });
      state.template = prev;
    }, 40);
  }

  /* ---------------- mode: quote / news ---------------- */
  function applyMode() {
    $$('#modeSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.mode === state.mode); });
    $$('[data-mode-only]').forEach(function (el) { el.hidden = el.dataset.modeOnly !== state.mode; });
  }

  /* ---------------- palettes ---------------- */
  function buildPalettes() {
    var row = $('#palRow');
    row.innerHTML = '';
    K.PALETTES.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pal' + (p.id === state.palette ? ' on' : '');
      b.dataset.id = p.id;
      var i = document.createElement('i');
      i.style.background = p.bg;
      var dot = document.createElement('i');
      dot.style.cssText = 'width:10px;height:10px;border:0;background:' + p.accent + ';margin-inline-start:-14px';
      var s = document.createElement('span');
      s.textContent = p.name;
      b.appendChild(i); b.appendChild(dot); b.appendChild(s);
      b.addEventListener('click', function () {
        state.palette = p.id;
        $$('.pal').forEach(function (x) { x.classList.toggle('on', x.dataset.id === p.id); });
        render(); thumbs(); save();
      });
      row.appendChild(b);
    });
  }

  /* ---------------- treatments ---------------- */
  function buildTreats() {
    var seg = $('#treatSeg');
    seg.innerHTML = '';
    K.TREATS.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.treat = t.id;
      b.className = state.photo.treat === t.id ? 'on' : '';
      b.textContent = t.name;
      b.addEventListener('click', function () {
        state.photo.treat = t.id;
        $$('#treatSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.treat === t.id); });
        render(); thumbs(); save();
      });
      seg.appendChild(b);
    });
  }

  /* ---------------- photo ---------------- */
  function applyImage(img) {
    state.photo.img = img;
    state.photo.zoom = 1;
    state.photo.px = 0.5;
    state.photo.py = img.height / img.width > 1.1 ? 0.34 : 0.5;
    $('#zoom').value = 100;
    $('#posX').value = 50;
    $('#posY').value = Math.round(state.photo.py * 100);
    render(); thumbs();
  }

  function setImage(file) {
    if (!file || !/^image\//.test(file.type)) { toast('اختار صورة'); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () { applyImage(img); URL.revokeObjectURL(url); };
    img.onerror = function () { toast('الصورة مش بتتفتح'); URL.revokeObjectURL(url); };
    img.src = url;
  }

  function setImageURL(url) {
    return new Promise(function (res, rej) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () { applyImage(img); res(img); };
      img.onerror = rej;
      img.src = url;
    });
  }

  $('#drop').addEventListener('click', function () { $('#fileInput').click(); });
  $('#fileInput').addEventListener('change', function (e) { if (e.target.files[0]) setImage(e.target.files[0]); });
  ['dragenter', 'dragover'].forEach(function (ev) {
    $('#drop').addEventListener(ev, function (e) { e.preventDefault(); $('#drop').classList.add('hot'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    $('#drop').addEventListener(ev, function (e) { e.preventDefault(); $('#drop').classList.remove('hot'); });
  });
  $('#drop').addEventListener('drop', function (e) { if (e.dataTransfer.files[0]) setImage(e.dataTransfer.files[0]); });
  window.addEventListener('dragover', function (e) { e.preventDefault(); });
  window.addEventListener('drop', function (e) {
    e.preventDefault();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) setImage(e.dataTransfer.files[0]);
  });
  window.addEventListener('paste', function (e) {
    var items = (e.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.indexOf('image') === 0) { setImage(items[i].getAsFile()); return; }
    }
  });

  /* drag the photo inside the frame */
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
    var c = K.coverRect(state.photo.img, { x: 0, y: 0, w: d.w, h: d.h }, state.photo);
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

  $$('#modeSeg button').forEach(function (b) {
    b.addEventListener('click', function () {
      state.mode = b.dataset.mode;
      applyMode();
      render(); thumbs(); save();
    });
  });

  $('#zoom').addEventListener('input', function (e) { state.photo.zoom = e.target.value / 100; render(); });
  $('#posX').addEventListener('input', function (e) { state.photo.px = e.target.value / 100; render(); });
  $('#posY').addEventListener('input', function (e) { state.photo.py = e.target.value / 100; render(); });

  [['kicker', 'kicker'], ['quote', 'quote'], ['headline', 'headline'], ['details', 'details'], ['name', 'name'], ['handle', 'handle']].forEach(function (pair) {
    var el = $('#' + pair[0]);
    if (!el) return;
    el.addEventListener('input', function (e) {
      state.text[pair[1]] = e.target.value;
      render(); thumbs(); save();
    });
  });

  $('#resetBtn').addEventListener('click', function () {
    state.format = DEFAULTS.format;
    state.template = DEFAULTS.template;
    state.palette = DEFAULTS.palette;
    state.mode = DEFAULTS.mode;
    state.photo = { img: null, zoom: 1, px: 0.5, py: 0.5, treat: 'natural' };
    state.text = {
      kicker: DEFAULTS.text.kicker, quote: DEFAULTS.text.quote,
      headline: DEFAULTS.text.headline, details: DEFAULTS.text.details,
      name: DEFAULTS.text.name, handle: DEFAULTS.text.handle
    };
    $('#fileInput').value = '';
    $('#zoom').value = 100; $('#posX').value = 50; $('#posY').value = 50;
    $$('#formatSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.format === state.format); });
    $$('.pal').forEach(function (x) { x.classList.toggle('on', x.dataset.id === state.palette); });
    $$('#treatSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.treat === state.photo.treat); });
    applyMode();
    syncInputs();
    buildGrid(); render(); save();
    toast('اتصفّر');
  });

  /* ---------------- download ---------------- */
  function fileName() {
    var d = dims();
    return 'kader-' + (state.mode === 'news' ? 'news-' : '') + state.template + '-' + d.w + 'x' + d.h + '.png';
  }
  function download() {
    var d = dims();
    var c = document.createElement('canvas');
    c.width = d.w; c.height = d.h;
    paint(c.getContext('2d'), d.w, d.h);
    c.toBlob(function (blob) {
      if (!blob) { toast('حصلت مشكلة في التحميل'); return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast('اتحمّل');
    }, 'image/png');
  }
  $('#downloadBtn').addEventListener('click', download);

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------------- persistence ---------------- */
  var KEY = 'kader.state.v4';
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        format: state.format, template: state.template, palette: state.palette,
        mode: state.mode, text: state.text, treat: state.photo.treat
      }));
    } catch (e) {}
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s.format && FORMATS[s.format]) state.format = s.format;
      if (s.template && TPL.some(function (t) { return t.id === s.template; })) state.template = s.template;
      if (s.palette && K.PALETTES.some(function (p) { return p.id === s.palette; })) state.palette = s.palette;
      if (s.mode === 'news' || s.mode === 'quote') state.mode = s.mode;
      if (s.treat && K.TREATS.some(function (t) { return t.id === s.treat; })) state.photo.treat = s.treat;
      if (s.text) Object.keys(state.text).forEach(function (k) { if (typeof s.text[k] === 'string') state.text[k] = s.text[k]; });
    } catch (e) {}
  }

  function syncInputs() {
    ['kicker', 'quote', 'headline', 'details', 'name', 'handle'].forEach(function (k) {
      var el = $('#' + k);
      if (el) el.value = state.text[k];
    });
  }

  /* ---------------- boot ---------------- */
  load();
  syncInputs();
  applyMode();
  buildGrid();
  buildPalettes();
  buildTreats();
  $$('#formatSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.format === state.format); });
  render();

  K.loadFonts().then(function () {
    $('#loading').classList.add('hide');
    render(); thumbs();
    window.__kaderReady = true;
  }).catch(function () {
    $('#loading').classList.add('hide');
    render(); thumbs();
    window.__kaderReady = true;
  });

  /* hook for automated checks */
  window.KADER = {
    state: state,
    setImage: setImage,
    setImageURL: setImageURL,
    download: download,
    render: render,
    mode: function (m) { state.mode = m; applyMode(); render(); thumbs(); },
    format: function (f) {
      if (!FORMATS[f]) return;
      state.format = f;
      $$('#formatSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.format === f); });
      buildGrid(); render();
    },
    template: function (id) {
      state.template = id;
      var t = tpl();
      if (t.format && FORMATS[t.format]) {
        state.format = t.format;
        $$('#formatSeg button').forEach(function (x) { x.classList.toggle('on', x.dataset.format === state.format); });
        buildGrid();
      }
      render();
    },
    palette: function (id) { state.palette = id; render(); },
    text: function (o) { Object.keys(o).forEach(function (k) { state.text[k] = o[k]; }); syncInputs(); render(); thumbs(); },
    full: function () {
      var d = dims();
      var c = document.createElement('canvas');
      c.width = d.w; c.height = d.h;
      paint(c.getContext('2d'), d.w, d.h);
      return c.toDataURL('image/png');
    }
  };
})();

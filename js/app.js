/* كادر — app: state, ui, render, download */
(function () {
  'use strict';
  var K = window.KD, TPL = window.KD_TEMPLATES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var FORMATS = { square: { w: 1080, h: 1080, label: '١٠٨٠ × ١٠٨٠' }, portrait: { w: 1080, h: 1350, label: '١٠٨٠ × ١٣٥٠' } };

  var state = {
    format: 'square',
    template: 'editorial',
    theme: 'ember',
    photo: { img: null, zoom: 1, px: 0.5, py: 0.5, filter: 'none' },
    text: { kicker: 'حصري', headline: 'مش كل اللي بيلمع دهب، و مش كل اللي واقف على المسرح بيستاهل يقف', name: 'ليجي', footer: '@scene.masry' },
    font: ''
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

  function drawState() {
    return {
      photo: state.photo,
      fam: { display: state.font || K.FAM.display, text: state.font || K.FAM.text },
      text: {
        kicker: state.text.kicker.trim(),
        headline: state.text.headline.trim() || ' ',
        name: state.text.name.trim() || ' ',
        footer: state.text.footer.trim()
      }
    };
  }

  function paint(ctx, W, H, forThumb) {
    var t = theme(), s = drawState(), tp = tpl();
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.direction = 'rtl';
    tp.draw(ctx, W, H, s, t);
    ctx.restore();

    if (!state.photo.img) {
      var light = tp.tone === 'light';
      ctx.save();
      ctx.globalAlpha = forThumb ? 0.7 : 1;
      ctx.fillStyle = light ? 'rgba(0,0,0,.04)' : 'rgba(0,0,0,.45)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = light ? t.ink : '#fff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = K.fontStr(W * 0.026, 500, K.FAM.text);
      ctx.fillText('ارفع صورة الفنان', W / 2, H / 2);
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
      c.width = 260;
      c.height = state.format === 'square' ? 260 : 325;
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
        var prev = state.template;
        state.template = b.dataset.id;
        paint(ctx, c.width, c.height, true);
        state.template = prev;
      });
    }, 60);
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
  function applyImage(img) {
    state.photo.img = img;
    state.photo.zoom = 1;
    state.photo.px = 0.5;
    /* صور البورتريه الطويلة: ابدأ من ناحية الوش مش الوسط */
    state.photo.py = img.height / img.width > 1.15 ? 0.3 : 0.5;
    $('#zoom').value = 100;
    $('#posX').value = 50;
    $('#posY').value = Math.round(state.photo.py * 100);
    render(); thumbs();
  }

  function setImage(file) {
    if (!file || !/^image\//.test(file.type)) { toast('اختار صورة'); return; }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () { applyImage(img); toast('الصورة اتظبطت'); URL.revokeObjectURL(url); };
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

  $('#font').addEventListener('change', function (e) { state.font = e.target.value; render(); thumbs(); save(); });

  $('#randomBtn').addEventListener('click', function () {
    var others = TPL.filter(function (t) { return t.id !== state.template; });
    state.template = others[Math.floor(Math.random() * others.length)].id;
    var themes = K.THEMES.filter(function (t) { return t.id !== state.theme; });
    state.theme = themes[Math.floor(Math.random() * themes.length)].id;
    $$('.tpl').forEach(function (x) { x.classList.toggle('on', x.dataset.id === state.template); });
    $$('.sw').forEach(function (x) { x.classList.toggle('on', x.dataset.id === state.theme); });
    render(); thumbs(); save();
  });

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
  var KEY = 'kader.state.v2';
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        format: state.format, template: state.template, theme: state.theme,
        text: state.text, font: state.font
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
      if (s.theme && K.THEMES.some(function (t) { return t.id === s.theme; })) state.theme = s.theme;
      if (s.text) Object.keys(state.text).forEach(function (k) { if (typeof s.text[k] === 'string') state.text[k] = s.text[k]; });
      if (typeof s.font === 'string') state.font = s.font;
    } catch (e) {}
  }

  function syncInputs() {
    $$('#formatSeg button').forEach(function (b) { b.classList.toggle('on', b.dataset.format === state.format); });
    ['kicker', 'headline', 'name', 'footer'].forEach(function (k) { $('#' + k).value = state.text[k]; });
    $('#font').value = state.font;
    $('#filter').value = state.photo.filter;
  }

  /* ---------------- boot ---------------- */
  load();
  syncInputs();
  buildGrid();
  buildSwatches();
  render();

  K.loadFonts().then(function () {
    $('#stageLoading').classList.add('hide');
    render(); thumbs();
    window.__kaderReady = true;
  }).catch(function () {
    $('#stageLoading').classList.add('hide');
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

// Componentes visuales compartidos: utilidades DOM, diálogos, fondo aurora, diagramas de acorde,
// mástil (canvas) y tablatura del ritmo (canvas).
'use strict';
(function (G) {
  const { T, V } = G.Armonia;
  const Audio = G.ArmoniaAudio;

  function h(tag, attrs, ...kids) {
    const el = tag === 'svg' || attrs && attrs.svg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false || k === 'svg') continue;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat(Infinity)) if (k != null && k !== false) el.append(k.nodeType ? k : document.createTextNode(String(k)));
    return el;
  }
  const ICONS = {
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5"/>',
    tab: '<path d="M3 6h18M3 10h18M3 14h18M3 18h18"/><rect x="6" y="8" width="4" height="4" rx="1" fill="currentColor"/><rect x="14" y="12" width="4" height="4" rx="1" fill="currentColor"/>',
    compose: '<path d="M4 18V6l9-2v12"/><circle cx="4" cy="18" r="2.2"/><circle cx="13" cy="16" r="2.2"/><path d="M18 4v8M14 8h8"/>',
    scales: '<path d="M3 7h18M3 12h18M3 17h18"/><circle cx="8" cy="7" r="1.6"/><circle cx="14" cy="12" r="1.6"/><circle cx="10" cy="17" r="1.6"/>',
    prog: '<rect x="3" y="5" width="5" height="14" rx="1.5"/><rect x="10" y="5" width="5" height="14" rx="1.5"/><rect x="17" y="5" width="4" height="14" rx="1.5"/>',
    editor: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    circle: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3.5v5M12 15.5v5M3.5 12h5M15.5 12h5"/>',
    tuner: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l4-6"/><circle cx="12" cy="16" r="1.4"/>',
    studio: '<path d="M12 3l2.4 5.2L20 9l-4 4 1 5.6-5-2.8-5 2.8 1-5.6-4-4 5.6-.8z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', loop: '<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12"/><path d="M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="15" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9" cy="15" r="1"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
    left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', check: '<path d="M5 12l5 5 9-10"/>',
    wave: '<path d="M2 12h3l3-8 4 16 3-10 2 4h5"/>', ear: '<path d="M7 9a5 5 0 1 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 1 1 4 0"/>',
    guitar: '<path d="M14 10l6-6M18 2l4 4"/><path d="M11.5 9.5a4 4 0 0 0-5.6 0C4 11.4 5 13 3.5 14.6a3.6 3.6 0 0 0 5.9 5.9C11 19 12.6 20 14.5 18.1a4 4 0 0 0 0-5.6z"/><circle cx="9.5" cy="14.5" r="1.3"/>'
  };
  const icon = (n, cls) => { const s = h('svg', { viewBox: '0 0 24 24', class: 'ic ' + (cls || ''), width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); s.innerHTML = ICONS[n] || ''; return s; };

  // ─── notificaciones y diálogos ───
  let toastEl, toastT;
  function toast(msg, ms = 2600) {
    if (toastEl) toastEl.remove();
    toastEl = h('div', { class: 'toast' }, msg); document.body.append(toastEl);
    clearTimeout(toastT); toastT = setTimeout(() => { if (toastEl) { toastEl.remove(); toastEl = null; } }, ms);
  }
  function modal(build, opts = {}) {
    const scrim = h('div', { class: 'scrim' });
    const box = h('div', { class: 'modal ' + (opts.size || '') });
    const close = () => { scrim.remove(); document.removeEventListener('keydown', esc); opts.onClose && opts.onClose(); };
    const esc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    scrim.addEventListener('mousedown', e => { if (e.target === scrim) close(); });
    scrim.append(box); document.body.append(scrim);
    build(box, close);
    return close;
  }
  function header(title, sub, close, extra) {
    return h('div', { class: 'mh' }, h('div', { class: 'grow' }, h('h2', null, title), sub ? h('div', { class: 'muted' }, sub) : null), extra || null,
      h('button', { class: 'btn icon ghost', onclick: close, title: 'Cerrar' }, icon('x')));
  }
  function confirmBox(title, text, okLabel, onOk, danger) {
    modal((b, close) => {
      b.append(header(title, null, close), h('p', { class: 'muted', style: { lineHeight: 1.55 } }, text),
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'),
          h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), onclick: () => { close(); onOk(); } }, okLabel)));
    }, { size: 'sm' });
  }
  function promptBox(title, label, value, onOk, extraFields) {
    modal((b, close) => {
      const inp = h('input', { class: 'inp', value: value || '', style: { width: '100%' } });
      const fields = (extraFields || []).map(f => ({ ...f, el: h('input', { class: 'inp', value: f.value || '', style: { width: '100%' } }) }));
      const ok = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } close(); onOk(v, fields.map(f => f.el.value.trim())); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
      b.append(header(title, null, close), h('div', { class: 'col' }, h('label', { class: 'lbl' }, label), inp,
        ...fields.map(f => [h('label', { class: 'lbl' }, f.label), f.el])),
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn primary', onclick: ok }, 'Guardar')));
      setTimeout(() => { inp.focus(); inp.select(); }, 30);
    }, { size: 'sm' });
  }
  let menuEl;
  function menu(x, y, items) {
    if (menuEl) menuEl.remove();
    menuEl = h('div', { class: 'menu' });
    for (const it of items) {
      if (!it) continue;
      if (it.header) { menuEl.append(h('div', { class: 'mh2' }, it.header)); continue; }
      menuEl.append(h('div', { class: 'mi' + (it.on ? ' on' : ''), onclick: () => { menuEl.remove(); menuEl = null; it.run(); } }, it.on ? '✓ ' : '', it.label));
    }
    document.body.append(menuEl);
    const r = menuEl.getBoundingClientRect();
    menuEl.style.left = Math.min(x, innerWidth - r.width - 12) + 'px';
    menuEl.style.top = Math.min(y, innerHeight - r.height - 12) + 'px';
    setTimeout(() => document.addEventListener('mousedown', function off(e) { if (menuEl && !menuEl.contains(e.target)) { menuEl.remove(); menuEl = null; } document.removeEventListener('mousedown', off); }), 0);
  }
  function menuAt(el, items) { const r = el.getBoundingClientRect(); menu(r.left, r.bottom + 6, items); }

  function chips(labels, sel, onSel, cls) {
    const box = h('div', { class: 'chips ' + (cls || '') });
    labels.forEach((l, i) => box.append(h('button', { class: 'chip' + (i === sel ? ' on' : ''), onclick: () => { [...box.children].forEach((c, j) => c.classList.toggle('on', j === i)); onSel(i); } }, l)));
    return box;
  }
  function seg(labels, sel, onSel) {
    const box = h('div', { class: 'seg' });
    labels.forEach((l, i) => box.append(h('button', { class: i === sel ? 'on' : '', onclick: () => { [...box.children].forEach((c, j) => c.classList.toggle('on', j === i)); onSel(i); } }, l)));
    return box;
  }
  function toggle(label, on, onChange) {
    const el = h('label', { class: 'toggle' + (on ? ' on' : '') }, h('i'), label);
    el.addEventListener('click', e => { e.preventDefault(); on = !on; el.classList.toggle('on', on); onChange(on); });
    return el;
  }
  function range(min, max, val, step, onInput) {
    const r = h('input', { type: 'range', min, max, step: step || 1, value: val });
    const upd = () => r.style.setProperty('--p', ((r.value - min) / (max - min) * 100) + '%');
    upd(); r.addEventListener('input', () => { upd(); onInput(+r.value); });
    return r;
  }
  function bpmCtl(get, set) {
    const b = h('b', null, get());
    const ch = d => { set(Math.max(30, Math.min(260, get() + d))); b.textContent = get(); };
    let rep;
    const hold = d => { ch(d); rep = setInterval(() => ch(d), 110); };
    const btn = (t, d) => h('button', { class: 'btn icon ghost', onmousedown: () => hold(d), onmouseup: () => clearInterval(rep), onmouseleave: () => clearInterval(rep) }, t);
    const box = h('div', { class: 'bpm' }, btn('−', -1), b, h('small', null, 'BPM'), btn('+', 1));
    box.addEventListener('wheel', e => { e.preventDefault(); ch(e.deltaY < 0 ? 1 : -1); });
    box.refresh = () => { b.textContent = get(); };
    return box;
  }
  function keyPicker(sel, minor, onSel) {
    const box = h('div', { class: 'keys' });
    const names = minor ? T.KEY_MINOR : T.KEY_MAJOR;
    names.forEach((n, i) => box.append(h('button', { class: 'key' + (i === sel ? ' on' : ''), onclick: () => { [...box.children].forEach((c, j) => c.classList.toggle('on', j === i)); onSel(i, n); } }, T.disp(n) + (minor ? 'm' : ''))));
    return box;
  }

  // ─── colores ───
  const IV_COLORS = ['#ffc857', '#ff7a7a', '#ff9a3c', '#3ee6ff', '#3ee6ff', '#7cf29c', '#ff6bd6', '#8b6cff', '#c08bff', '#46f0a2', '#ff4fd8', '#ff4fd8'];
  const ivColor = s => IV_COLORS[T.mod12(s)];
  const IV_LABEL = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  const ORIGIN_COLORS = ['#3ee6ff', '#46f0a2', '#ff7a7a', '#ffc857', '#ff9a3c', '#8b6cff', '#c0c6e8', '#ff4fd8', '#5aa8ff', '#ff5a7a', '#ffb347', '#e0e0ff'];

  // ─── diagrama de acorde (SVG) ───
  function chordDiagram(frets, opts = {}) {
    const W = opts.w || 96, Hh = opts.h || 112; const root = opts.root;
    const played = frets.filter(f => f > 0);
    let lo = played.length ? Math.min(...played) : 1; let hi = played.length ? Math.max(...played) : 1;
    const rows = Math.max(4, hi - lo + 1);
    let base = hi <= 4 ? 1 : lo;
    if (hi - base >= rows) base = hi - rows + 1;
    const padL = 16, padR = 8, padT = 18, padB = 6; const gw = W - padL - padR, gh = Hh - padT - padB;
    const sx = i => padL + (gw * i) / 5, fy = r => padT + (gh * r) / rows;
    const s = h('svg', { viewBox: `0 0 ${W} ${Hh}`, width: W, height: Hh, class: 'diag' });
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    let defs = `<defs><radialGradient id="${id}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>` +
      `<filter id="${id}f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`;
    let g = defs;
    g += `<rect x="${padL - 4}" y="${padT}" width="${gw + 8}" height="${gh}" rx="4" fill="rgba(255,255,255,0.025)"/>`;
    if (base === 1) g += `<rect x="${padL - 2}" y="${padT - 3.5}" width="${gw + 4}" height="4" rx="2" fill="#e9e3d0"/>`;
    else g += `<text x="${padL - 6}" y="${fy(0.62)}" font-size="10" fill="#9aa3c7" text-anchor="end" font-family="Outfit" font-weight="600">${base}</text>`;
    for (let r = 1; r <= rows; r++) g += `<line x1="${padL}" x2="${padL + gw}" y1="${fy(r)}" y2="${fy(r)}" stroke="rgba(200,210,255,0.28)" stroke-width="1.2"/>`;
    for (let i = 0; i < 6; i++) g += `<line x1="${sx(i)}" x2="${sx(i)}" y1="${padT}" y2="${padT + gh}" stroke="rgba(230,235,255,${0.35 + (5 - i) * 0.06})" stroke-width="${1.6 - i * 0.16}"/>`;
    // cejilla
    if (played.length >= 4) {
      const mn = Math.min(...played); const idx = frets.map((f, i) => f === mn ? i : -1).filter(i => i >= 0);
      if (idx.length >= 2 && frets.slice(idx[0]).every(f => f === -1 || f >= mn)) {
        const y = fy(mn - base + 0.5);
        g += `<rect x="${sx(idx[0]) - 5}" y="${y - 5}" width="${sx(idx[idx.length - 1]) - sx(idx[0]) + 10}" height="10" rx="5" fill="rgba(139,108,255,0.55)"/>`;
      }
    }
    for (let i = 0; i < 6; i++) {
      const f = frets[i]; const x = sx(i);
      if (f < 0) { g += `<text x="${x}" y="${padT - 6}" font-size="10" fill="#ff7a8f" text-anchor="middle" font-weight="700">✕</text>`; continue; }
      const midi = V.STD[i] + f; const iv = root != null ? T.mod12(midi - root) : null; const col = iv != null ? ivColor(iv) : '#3ee6ff';
      if (f === 0) { g += `<circle cx="${x}" cy="${padT - 8}" r="3.6" fill="none" stroke="${col}" stroke-width="1.6"/>`; continue; }
      const y = fy(f - base + 0.5); const r = Math.min(gw / 12, gh / rows / 2.4) + 1.6;
      g += `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="${col}" opacity=".45" filter="url(#${id}f)"/>`;
      g += `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
      if (opts.labels && iv != null) g += `<text x="${x}" y="${y + 3.2}" font-size="${r * 1.05}" text-anchor="middle" fill="#0a0f22" font-weight="800" font-family="Outfit">${IV_LABEL[iv]}</text>`;
    }
    s.innerHTML = g;
    return s;
  }

  // ─── fondo aurora reactivo ───
  function aurora(canvas) {
    const ctx = canvas.getContext('2d');
    const blobs = [
      { x: .18, y: .2, r: .55, c: [62, 230, 255], sp: .00011, ph: 0 },
      { x: .82, y: .25, r: .5, c: [139, 108, 255], sp: .00009, ph: 2 },
      { x: .6, y: .85, r: .6, c: [255, 79, 216], sp: .00007, ph: 4 },
      { x: .3, y: .75, r: .45, c: [40, 90, 255], sp: .00013, ph: 1 }
    ];
    let w, hh, energy = 0; const stars = [];
    const resize = () => { const d = Math.min(1.5, devicePixelRatio || 1) * 0.5; w = canvas.width = innerWidth * d; hh = canvas.height = innerHeight * d; stars.length = 0; for (let i = 0; i < 90; i++) stars.push([Math.random() * w, Math.random() * hh, Math.random() * 1.2 + .2, Math.random() * 6]); };
    resize(); addEventListener('resize', resize);
    let pulse = 0; Audio.on(e => { if (e.type === 'note') pulse = Math.min(1, pulse + 0.18); });
    // en móvil se dibuja menos a menudo (≈12 fps en reposo, 30 con música): ahorra batería y deja CPU al sonido
    const mobile = !!G.AndroidBridge || innerWidth <= 760; let last = 0;
    function frame(t) {
      if (document.hidden) { requestAnimationFrame(frame); return; }
      if (mobile) { const busy = (Audio.meter || 0) > 0.01 || pulse > 0.02; if (t - last < (busy ? 33 : 80)) { requestAnimationFrame(frame); return; } last = t; }
      energy += ((Audio.meter || 0) - energy) * 0.08; pulse *= 0.94;
      ctx.globalCompositeOperation = 'source-over';
      const bg = ctx.createLinearGradient(0, 0, 0, hh); bg.addColorStop(0, '#060914'); bg.addColorStop(1, '#0a0d1f');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, hh);
      for (const s of stars) { ctx.fillStyle = `rgba(200,215,255,${0.25 + 0.25 * Math.sin(t * 0.001 + s[3])})`; ctx.fillRect(s[0], s[1], s[2], s[2]); }
      ctx.globalCompositeOperation = 'lighter';
      for (const b of blobs) {
        const x = (b.x + Math.sin(t * b.sp + b.ph) * 0.12) * w, y = (b.y + Math.cos(t * b.sp * 1.3 + b.ph) * 0.1) * hh;
        const r = b.r * Math.max(w, hh) * (1 + energy * 0.25 + pulse * 0.08);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const a = 0.16 + energy * 0.22 + pulse * 0.06;
        g.addColorStop(0, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${a})`); g.addColorStop(.5, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${a * 0.25})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, hh);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ─── mástil (canvas) ───
  const TUNINGS = {
    'Guitarra': [40, 45, 50, 55, 59, 64], 'Drop D': [38, 45, 50, 55, 59, 64], 'DADGAD': [38, 45, 50, 55, 57, 62], 'Open G': [38, 43, 50, 55, 59, 62],
    'Bajo 4': [28, 33, 38, 43], 'Bajo 5': [23, 28, 33, 38, 43], 'Ukelele': [67, 60, 64, 69]
  };
  class Fretboard {
    constructor(opts = {}) {
      this.o = Object.assign({ tuning: TUNINGS.Guitarra, frets: 15, lefty: false, height: 260, from: 0, to: 99, onTap: null, live: true }, opts);
      this.canvas = h('canvas', { class: 'fb' }); this.el = h('div', { class: 'fbwrap' }, this.canvas);
      this.marks = []; this.flashes = []; this.hover = null; this.run = true;
      this.canvas.addEventListener('pointerdown', e => this.tap(e));
      this.canvas.addEventListener('pointermove', e => { this.hover = this.hit(e); });
      this.canvas.addEventListener('pointerleave', () => { this.hover = null; });
      this.ro = new ResizeObserver(() => this.size()); this.ro.observe(this.el);
      if (this.o.live) this.off = Audio.on(e => { if (e.type === 'note') this.flash(e.midi, e.kind); });
      const loop = () => { if (!this.run) return; if (this.el.isConnected) this.draw(); else if (this.wasConnected) { this.destroy(); return; } this.wasConnected = this.wasConnected || this.el.isConnected; requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    destroy() { this.run = false; this.ro.disconnect(); this.off && this.off(); }
    set(o) { Object.assign(this.o, o); }
    setMarks(m) { this.marks = m; }
    size() { const r = this.el.getBoundingClientRect(); const d = devicePixelRatio || 1; this.w = r.width; this.hh = this.o.height; this.canvas.width = r.width * d; this.canvas.height = this.hh * d; this.canvas.style.height = this.hh + 'px'; this.d = d; }
    geom() {
      const n = this.o.tuning.length, F = this.o.frets; const padL = 46, padR = 18, padT = 24, padB = 46;
      const W = this.w - padL - padR, Hh = this.hh - padT - padB;
      // trastes con escala real (más anchos cerca de la cejilla)
      const xs = [0]; const k = Math.pow(2, -1 / 12); let tot = 0; const lens = [];
      for (let f = 1; f <= F; f++) { const l = Math.pow(k, f - 1); lens.push(l); tot += l; }
      let acc = 0; for (let f = 1; f <= F; f++) { acc += lens[f - 1]; xs.push(acc / tot); }
      const fx = f => { const x = padL + 18 + xs[f] * (W - 18); return this.o.lefty ? this.w - x : x; };
      const nutX = this.o.lefty ? this.w - padL - 18 : padL + 18;
      const sy = s => padT + (Hh * (n - 1 - s)) / (n - 1);
      return { n, F, fx, sy, padL, padT, W, Hh, nutX, cx: f => f === 0 ? (this.o.lefty ? nutX + 14 : nutX - 14) : (fx(f - 1) + fx(f)) / 2 };
    }
    hit(e) {
      const r = this.canvas.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; const g = this.geom();
      let s = 0, bd = 1e9; for (let i = 0; i < g.n; i++) { const d = Math.abs(g.sy(i) - y); if (d < bd) { bd = d; s = i; } }
      if (bd > (g.Hh / (g.n - 1)) * 0.7) return null;
      let f = 0, bx = 1e9; for (let i = 0; i <= g.F; i++) { const d = Math.abs(g.cx(i) - x); if (d < bx) { bx = d; f = i; } }
      return { s, f };
    }
    tap(e) {
      const p = this.hit(e); if (!p) return;
      const midi = this.o.tuning[p.s] + p.f;
      if (this.o.onTap) this.o.onTap(p.s, p.f, midi); else Audio.note(midi);
    }
    flash(midi, kind) {
      const t = this.o.tuning; let best = null;
      for (let s = 0; s < t.length; s++) { const f = midi - t[s]; if (f < 0 || f > this.o.frets) continue; const m = this.marks.find(mk => mk.s === s && mk.f === f); const sc = (m ? 0 : 10) + Math.abs(f - (this.focus || 5)); if (!best || sc < best.sc) best = { s, f, sc }; }
      if (best) this.flashes.push({ s: best.s, f: best.f, t: performance.now(), kind });
      if (this.flashes.length > 40) this.flashes.shift();
    }
    draw() {
      if (!this.w) this.size();
      const c = this.canvas.getContext('2d'); const d = this.d; c.setTransform(d, 0, 0, d, 0, 0);
      const g = this.geom(); const { n, F, fx, sy } = g; const w = this.w, hh = this.hh; const now = performance.now();
      c.clearRect(0, 0, w, hh);
      const x0 = Math.min(g.nutX, fx(F)), x1 = Math.max(g.nutX, fx(F)); const y0 = sy(n - 1) - 14, y1 = sy(0) + 14;
      // madera
      const wood = c.createLinearGradient(0, y0, 0, y1); wood.addColorStop(0, '#2a1710'); wood.addColorStop(0.5, '#3b2015'); wood.addColorStop(1, '#22120b');
      c.save(); c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 30; c.shadowOffsetY = 12; c.fillStyle = wood; roundRect(c, x0, y0, x1 - x0, y1 - y0, 10); c.fill(); c.restore();
      c.save(); roundRect(c, x0, y0, x1 - x0, y1 - y0, 10); c.clip();
      if (!this.grain) { this.grain = []; for (let i = 0; i < 60; i++) this.grain.push([Math.random(), Math.random() * 0.6 + 0.2, Math.random()]); }
      for (const gr of this.grain) { c.strokeStyle = `rgba(0,0,0,${0.08 + gr[2] * 0.12})`; c.lineWidth = gr[1]; c.beginPath(); const y = y0 + gr[0] * (y1 - y0); c.moveTo(x0, y); c.bezierCurveTo(x0 + (x1 - x0) * 0.3, y + 3, x0 + (x1 - x0) * 0.7, y - 3, x1, y + 1); c.stroke(); }
      // zona de posición
      if (this.o.from > 0 || this.o.to < 99) {
        const a = fx(Math.max(0, this.o.from - 1)), b = fx(Math.min(F, this.o.to));
        c.fillStyle = 'rgba(62,230,255,0.07)'; c.fillRect(Math.min(a, b), y0, Math.abs(b - a), y1 - y0);
      }
      const sheen = c.createLinearGradient(0, y0, 0, y1); sheen.addColorStop(0, 'rgba(255,255,255,0.06)'); sheen.addColorStop(0.5, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(0,0,0,0.25)');
      c.fillStyle = sheen; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.restore();
      // incrustaciones
      const dots = [3, 5, 7, 9, 15, 17, 19, 21];
      for (let f = 1; f <= F; f++) {
        const cx = g.cx(f); const mid = (y0 + y1) / 2;
        const pearl = (x, y) => { const pg = c.createRadialGradient(x - 2, y - 2, 1, x, y, 8); pg.addColorStop(0, '#fff8ee'); pg.addColorStop(0.6, '#d8cfe8'); pg.addColorStop(1, '#8f86a8'); c.fillStyle = pg; c.beginPath(); c.arc(x, y, 6.5, 0, 7); c.fill(); };
        if (dots.includes(f)) pearl(cx, mid);
        if (f === 12 || f === 24) { pearl(cx, mid - (y1 - y0) * 0.24); pearl(cx, mid + (y1 - y0) * 0.24); }
      }
      // trastes
      for (let f = 1; f <= F; f++) {
        const x = fx(f); const fg = c.createLinearGradient(x - 2, 0, x + 2, 0); fg.addColorStop(0, '#6d6f78'); fg.addColorStop(0.5, '#f2f3f7'); fg.addColorStop(1, '#5b5d66');
        c.fillStyle = fg; c.fillRect(x - 1.6, y0 + 2, 3.2, y1 - y0 - 4);
        c.fillStyle = this.hover && this.hover.f === f ? '#fff' : 'rgba(170,180,220,0.75)'; c.font = '600 11px Outfit'; c.textAlign = 'center'; c.fillText(f, g.cx(f), y1 + 20);
      }
      // cejilla (hueso)
      const ng = c.createLinearGradient(g.nutX - 5, 0, g.nutX + 5, 0); ng.addColorStop(0, '#cfc6ad'); ng.addColorStop(0.5, '#fbf6e6'); ng.addColorStop(1, '#bdb39a');
      c.fillStyle = ng; c.fillRect(g.nutX - 4, y0, 8, y1 - y0);
      // cuerdas
      for (let s = 0; s < n; s++) {
        const y = sy(s); const th = 1 + (n - 1 - s) * 0.42 * (6 / n) * (this.o.tuning[s] < 45 ? 1.25 : 1);
        const vib = this.flashes.some(fl => fl.s === s && now - fl.t < 500) ? Math.sin(now * 0.09) * 0.9 : 0;
        const sg = c.createLinearGradient(0, y - th, 0, y + th); sg.addColorStop(0, '#fff6e0'); sg.addColorStop(0.5, s < n / 2 ? '#c9a46a' : '#e6e8ef'); sg.addColorStop(1, '#5a4a30');
        c.strokeStyle = sg; c.lineWidth = th; c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
        c.beginPath(); c.moveTo(Math.min(g.nutX, fx(F)) - 30, y); c.quadraticCurveTo((x0 + x1) / 2, y + vib, Math.max(g.nutX, fx(F)) + 10, y); c.stroke(); c.shadowColor = 'transparent';
        const nm = T.disp(T.FLAT[T.mod12(this.o.tuning[s])]);
        c.fillStyle = 'rgba(200,210,255,0.85)'; c.font = '700 12px Outfit'; c.textAlign = 'center';
        c.fillText(nm, this.o.lefty ? w - 18 : 18, y + 4);
      }
      // marcas
      const R = Math.min(15, (g.Hh / (n - 1)) * 0.42);
      for (const m of this.marks) {
        if (m.f > F) continue;
        const x = g.cx(m.f), y = sy(m.s); const col = m.color || '#3ee6ff';
        c.save();
        if (m.ghost) { c.globalAlpha = 0.35; }
        c.shadowColor = col; c.shadowBlur = m.big ? 22 : 14;
        const gg = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R);
        gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.25, col); gg.addColorStop(1, shade(col, -0.45));
        c.fillStyle = gg; c.beginPath(); c.arc(x, y, m.small ? R * 0.55 : R, 0, 7); c.fill();
        c.shadowBlur = 0;
        if (m.ring) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, R + 3, 0, 7); c.stroke(); }
        if (m.label && !m.small) { c.fillStyle = '#0a0f22'; c.font = `800 ${R * 0.8}px Outfit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(m.label, x, y + 0.5); c.textBaseline = 'alphabetic'; }
        c.restore();
      }
      // destellos de lo que suena
      this.flashes = this.flashes.filter(fl => now - fl.t < 900);
      for (const fl of this.flashes) {
        const k = (now - fl.t) / 900; const x = g.cx(fl.f), y = sy(fl.s);
        const col = fl.kind === 'bass' ? '70,240,162' : fl.kind === 'mel' ? '255,200,87' : '62,230,255';
        c.strokeStyle = `rgba(${col},${1 - k})`; c.lineWidth = 3 * (1 - k) + 1;
        c.beginPath(); c.arc(x, y, R + k * 26, 0, 7); c.stroke();
        c.fillStyle = `rgba(${col},${0.55 * (1 - k)})`; c.beginPath(); c.arc(x, y, R * (1 - k * 0.5), 0, 7); c.fill();
      }
      if (this.hover && this.o.hoverable !== false) { const x = g.cx(this.hover.f), y = sy(this.hover.s); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.setLineDash([3, 3]); c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); c.setLineDash([]); }
    }
  }
  function roundRect(c, x, y, w, h2, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h2, r); c.arcTo(x + w, y + h2, x, y + h2, r); c.arcTo(x, y + h2, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  // ─── tablatura del ritmo (canvas) ───
  class TabView {
    constructor(opts = {}) {
      this.o = Object.assign({ height: 250 }, opts);
      this.canvas = h('canvas', { class: 'tab' }); this.el = h('div', { class: 'panel', style: { padding: '8px 6px', overflowX: 'auto' } }, this.canvas);
      this.items = []; this.rhythm = null; this.cur = { bar: -1, step: -1 }; this.run = true;
      const loop = () => { if (!this.run) return; if (this.el.isConnected) { const k = this.cur.bar + ':' + this.cur.step + ':' + this.el.clientWidth; if (this.dirty || k !== this.lastK) { this.lastK = k; this.dirty = false; this.draw(); } this.was = true; } else if (this.was) { this.run = false; return; } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    set(items, rhythm, scale) { this.items = items; this.rhythm = rhythm; this.scale = scale; this.dirty = true; }
    draw() {
      const items = this.items; if (!items.length) return;
      const d = devicePixelRatio || 1; const barW = this.o.cols ? Math.max(120, (this.el.clientWidth - 14 - 44) / this.o.cols) : Math.max(190, Math.min(320, (this.el.clientWidth - 40) / Math.min(4, items.length)));
      const MEL = items.some(it => { const r0 = it.rhythm || this.rhythm; return r0 && r0.mel && /[^-]/.test(r0.mel); }) && !!this.scale; const MELH = 104;
      const w = Math.max(this.el.clientWidth - 14, 60 + barW * items.length); const hh = this.o.height + (MEL ? MELH : 0);
      if (this.canvas.width !== Math.round(w * d) || this.canvas.height !== Math.round(hh * d)) { this.canvas.width = w * d; this.canvas.height = hh * d; this.canvas.style.width = w + 'px'; this.canvas.style.height = hh + 'px'; }
      const c = this.canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, hh);
      const DG = this.o.diagrams; const mtop = DG ? 90 : 44; const top = (DG ? 86 : 40) + (MEL ? MELH : 0), gap = 17; const sy = s => top + (5 - s) * gap; const x0 = 44;
      const mgap = 12; const msy = s => mtop + (5 - s) * mgap; // pentagrama de tablatura de la melodía, encima de los acordes
      if (MEL) { c.font = '700 10px Outfit'; c.fillStyle = '#ffc857'; c.textAlign = 'center'; c.fillText('Melodía', 22, msy(5) - 6); c.fillStyle = 'rgba(255,200,87,.6)'; c.font = '600 9px Outfit'; 'EADGBe'.split('').forEach((l, s2) => c.fillText(l, 22, msy(s2) + 3)); c.fillStyle = 'rgba(180,190,230,.8)'; c.font = '700 10px Outfit'; c.fillText('Acordes', 22, sy(5) - 10); }
      c.font = '700 12px Outfit'; c.fillStyle = 'rgba(180,190,230,.8)'; c.textAlign = 'center';
      'EADGBe'.split('').forEach((l, s) => c.fillText(l, 22, sy(s) + 4));
      const drumY = sy(0) + 34;
      c.fillStyle = 'rgba(70,240,162,.9)'; c.fillText('Bajo', 22, drumY - 8);
      c.fillStyle = 'rgba(180,190,230,.6)'; c.font = '600 10px Outfit'; ['Ch', 'Cj', 'Bo'].forEach((l, i) => c.fillText(l, 22, drumY + 12 + i * 13));
      for (let b = 0; b < items.length; b++) {
        const it = items[b]; const r = it.rhythm || this.rhythm; const bx = x0 + b * barW; const sw = barW / r.steps;
        const now = this.cur.bar === b;
        if (now) { const gr = c.createLinearGradient(bx, 0, bx + barW, 0); gr.addColorStop(0, 'rgba(255,200,87,.10)'); gr.addColorStop(1, 'rgba(255,200,87,.02)'); c.fillStyle = gr; c.fillRect(bx, 4, barW, hh - 8); }
        c.font = '700 14px Outfit'; c.textAlign = 'left'; c.fillStyle = now ? '#ffc857' : '#eef1ff'; c.fillText(it.name || '', bx + 6, 20);
        if (DG && it.frets && it.frets.some(f => f >= 0) && it.name !== '—' && !(b > 0 && items[b - 1].name === it.name && it.held)) drawMiniDiag(c, it.frets, bx + 8, 28, 34, 40, it.rootPc, now);
        for (let s = 0; s < 6; s++) { c.strokeStyle = 'rgba(200,210,255,.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx, sy(s)); c.lineTo(bx + barW, sy(s)); c.stroke(); }
        c.strokeStyle = 'rgba(200,210,255,.45)'; c.beginPath(); c.moveTo(bx, sy(5)); c.lineTo(bx, sy(0)); c.stroke();
        if (MEL) { c.strokeStyle = 'rgba(255,200,87,.22)'; c.lineWidth = 1; for (let s2 = 0; s2 < 6; s2++) { c.beginPath(); c.moveTo(bx, msy(s2)); c.lineTo(bx + barW, msy(s2)); c.stroke(); } c.strokeStyle = 'rgba(255,200,87,.45)'; c.beginPath(); c.moveTo(bx, msy(5)); c.lineTo(bx, msy(0)); c.stroke(); }
        const mid = V.midis(it.frets); const sounding = []; for (let s = 0; s < 6; s++) if (it.frets[s] >= 0) sounding.push(s);
        for (let st = 0; st < r.steps; st++) {
          const x = bx + st * sw + sw / 2; const ch = r.gtr.charAt(st); const isCur = now && this.cur.step === st;
          if (isCur) { c.fillStyle = 'rgba(62,230,255,.16)'; c.fillRect(x - sw / 2, top - 14, sw, hh - top); }
          if (st % Math.max(1, Math.round(r.steps / r.beats)) === 0) { c.strokeStyle = 'rgba(200,210,255,.08)'; c.beginPath(); c.moveTo(x - sw / 2, top - 8); c.lineTo(x - sw / 2, hh - 6); c.stroke(); }
          const num = (s, txt, col) => { const y = sy(s); c.fillStyle = '#0b1024'; c.fillRect(x - 7, y - 7, 14, 14); c.fillStyle = col; c.font = '700 11px Outfit'; c.textAlign = 'center'; c.fillText(txt, x, y + 4); };
          const colG = isCur ? '#3ee6ff' : '#dfe5ff';
          if ('DdUu'.includes(ch)) {
            const down = ch === 'D' || ch === 'd'; const strong = ch === 'D' || ch === 'U';
            const set = down ? sounding : sounding.slice(-4);
            c.strokeStyle = isCur ? '#3ee6ff' : strong ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.45)'; c.lineWidth = strong ? 2.2 : 1.4;
            const ya = sy(down ? 5 : 0) - 6, yb = sy(down ? 0 : 5) + 6;
            if (set.length) { const yTop = sy(set[set.length - 1]) - 6, yBot = sy(set[0]) + 6; const a = down ? yTop : yBot, z = down ? yBot : yTop;
              c.beginPath(); c.moveTo(x, a); c.lineTo(x, z); c.stroke(); c.beginPath(); c.moveTo(x - 4, z - (down ? 6 : -6)); c.lineTo(x, z); c.lineTo(x + 4, z - (down ? 6 : -6)); c.stroke(); }
            void ya; void yb;
          } else if ('Pp'.includes(ch)) { for (const s of sounding.slice(0, 3)) num(s, String(it.frets[s]), colG); c.fillStyle = 'rgba(255,154,60,.9)'; c.font = '700 9px Outfit'; c.fillText('PM', x, top - 12); }
          else if ('Ss'.includes(ch)) { for (const s of sounding.slice(-4)) num(s, String(it.frets[s]), colG); c.fillStyle = 'rgba(200,210,255,.7)'; c.fillText('·', x, top - 12); }
          else if (ch === 'X') { for (const s of sounding) num(s, 'x', 'rgba(255,122,143,.9)'); }
          else if ('VWY'.includes(ch)) { const s0 = sounding[0] != null ? sounding[0] : 0; num(s0, String(it.frets[s0]), colG); if (s0 + 1 < 6) num(s0 + 1, String((it.frets[s0] < 0 ? 0 : it.frets[s0]) + (ch === 'V' ? 2 : ch === 'W' ? 4 : 5)), colG); }
          else if (ch >= '1' && ch <= '6') { const k = Math.min(sounding.length - 1, ch.charCodeAt(0) - 49); if (k >= 0) num(sounding[k], String(it.frets[sounding[k]]), colG); }
          else if (ch.charCodeAt(0) >= 256) { const m = ch.charCodeAt(0) - 256; for (let b2 = 0; b2 < 6; b2++) if (m & (1 << b2)) { const k = Math.min(sounding.length - 1, b2); if (k >= 0) num(sounding[k], String(it.frets[sounding[k]]), (m & 64) ? '#ffffff' : colG); } }
          // melodía
          const mc = r.mel.charAt(st);
          if (mc !== '-' && this.scale) {
            const mn = G.Armonia.P.melodyNote(r.mel.charCodeAt(st), it, this.scale.root, it.dia || this.scale.semis);
            if (mn > 0) { const pos = bestPos(mn); if (pos) { const y = MEL ? msy(pos.s) : sy(pos.s); c.fillStyle = '#2a1d05'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = '#ffc857'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#ffc857'; c.font = '800 10px Outfit'; c.textAlign = 'center'; c.fillText(pos.f + (r.art.charAt(st) !== '-' ? r.art.charAt(st) : ''), x, y + 3.5); } }
          }
          const bc = r.bass.charAt(st);
          if (bc !== '-') { const bn = G.Armonia.P.bassNote(bc, Math.trunc((st * r.beats) / r.steps), it, items[(b + 1) % items.length]); if (bn > 0) { c.fillStyle = isCur ? '#fff' : '#46f0a2'; c.font = '700 11px Outfit'; c.textAlign = 'center'; c.fillText(T.disp(T.FLAT[T.mod12(bn)]), x, drumY - 8); } }
          [[r.hat, 'Hh'], [r.snare, 'Ss'], [r.kick, 'Kk']].forEach(([str, lt], i) => { const ch2 = str.charAt(st); if (ch2 !== '-') { c.fillStyle = ch2 === lt[0] ? (isCur ? '#ff4fd8' : 'rgba(255,79,216,.85)') : 'rgba(255,79,216,.4)'; c.beginPath(); c.arc(x, drumY + 8 + i * 13, ch2 === lt[0] ? 4 : 3, 0, 7); c.fill(); } });
        }
      }
    }
  }
  // diagrama de acorde pequeño dibujado en canvas (para la tablatura)
  function drawMiniDiag(c, frets, x, y, w, hh, root, hot) {
    const played = frets.filter(f => f > 0); const hi = played.length ? Math.max(...played) : 1; const lo = played.length ? Math.min(...played) : 1;
    const rows = 4; let base = hi <= 4 ? 1 : lo; if (hi - base >= rows) base = hi - rows + 1;
    const sx = i => x + (w * i) / 5, fy = r => y + (hh * r) / rows;
    c.save(); c.lineWidth = 1;
    c.strokeStyle = hot ? 'rgba(255,200,87,.55)' : 'rgba(200,210,255,.35)';
    for (let r = 0; r <= rows; r++) { c.beginPath(); c.moveTo(x, fy(r)); c.lineTo(x + w, fy(r)); c.stroke(); }
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(sx(i), y); c.lineTo(sx(i), y + hh); c.stroke(); }
    if (base === 1) { c.fillStyle = '#e9e3d0'; c.fillRect(x - 1, y - 2.5, w + 2, 2.5); }
    else { c.fillStyle = '#9aa3c7'; c.font = '600 9px Outfit'; c.textAlign = 'right'; c.fillText(base, x - 3, fy(0.75)); }
    for (let i = 0; i < 6; i++) {
      const f = frets[i]; const xx = sx(i);
      if (f < 0) { c.fillStyle = '#ff7a8f'; c.font = '700 8px Outfit'; c.textAlign = 'center'; c.fillText('×', xx, y - 4); continue; }
      const col = root != null ? IV_COLORS[T.mod12(V.STD[i] + f - root)] : '#3ee6ff';
      if (f === 0) { c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.arc(xx, y - 5, 2.4, 0, 7); c.stroke(); continue; }
      c.fillStyle = col; c.beginPath(); c.arc(xx, fy(f - base + 0.5), 3.4, 0, 7); c.fill();
    }
    c.restore();
  }
  function bestPos(midi) { let best = null; for (let s = 0; s < 6; s++) { const f = midi - V.STD[s]; if (f >= 0 && f <= 17) { const sc = Math.abs(f - 7); if (!best || sc < best.sc) best = { s, f, sc }; } } return best; }

  // imprimir / guardar en PDF: ventana nueva en Windows; impresora de Android en el móvil
  function printDoc(title, build) {
    if (window.AndroidBridge) {
      const doc = document.implementation.createHTMLDocument(title); build(doc);
      window.AndroidBridge.print(title, '<!DOCTYPE html>' + doc.documentElement.outerHTML); return;
    }
    const w = window.open('', '_blank', 'width=900,height=1000'); if (!w) return;
    w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title></title></head><body></body></html>'); w.document.title = title;
    build(w.document); setTimeout(() => w.print(), 500);
  }
  function download(blob, name) {
    if (window.AndroidBridge) {
      const r = new FileReader(); r.onload = () => { window.AndroidBridge.save(name, blob.type || 'application/octet-stream', String(r.result).split(',')[1]); }; r.readAsDataURL(blob); return;
    }
    const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  G.UI = { h, icon, ICONS, toast, modal, header, confirmBox, promptBox, menu, menuAt, chips, seg, toggle, range, bpmCtl, keyPicker, chordDiagram, aurora, Fretboard, TabView, TUNINGS, ivColor, IV_LABEL, IV_COLORS, ORIGIN_COLORS, download, printDoc, shade, drawMiniDiag };
})(window);

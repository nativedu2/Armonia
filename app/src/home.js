/* Armonía · Inicio, pantalla de bienvenida y efectos visuales del escritorio */
(function (G) {
  'use strict';
  const { h, icon, ICONS, toast } = G.UI;
  const Audio = G.ArmoniaAudio, A = G.Armonia, T = A.T, V = A.V;
  const App = G.App, S = App.S;
  const DESK = !G.AndroidBridge && G.matchMedia && G.matchMedia('(min-width: 761px)').matches;
  const CALM = G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Object.assign(ICONS, {
    home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10 19v-5h4v5"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    simple: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M8 10h8M8 14h5"/>'
  });

  // ───────── pantalla de bienvenida al abrir (solo escritorio) ─────────
  function splash() {
    if (!DESK || CALM || sessionStorage.getItem('armonia.splash')) return;
    sessionStorage.setItem('armonia.splash', '1');
    const el = h('div', { class: 'splash' },
      h('div', { class: 'splash-core' },
        h('div', { class: 'splash-logo', html: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path class="d1" d="M5 19c2-6 4-12 7-14 3 2 5 8 7 14"/><path class="d2" d="M8 13h8"/><circle class="d3" cx="12" cy="5" r="1.4" fill="#fff"/></svg>' }),
        h('div', { class: 'splash-name' }, 'Armonía'),
        h('div', { class: 'splash-strings' }, ...[0, 1, 2, 3, 4, 5].map(i => h('i', { style: { animationDelay: (0.25 + i * 0.07) + 's' } }))),
        h('div', { class: 'splash-sub' }, 'Estudio de guitarra')));
    document.body.append(el);
    const go = () => { el.classList.add('out'); setTimeout(() => el.remove(), 700); };
    el.onclick = go; setTimeout(go, 1900);
  }

  // ───────── cuerdas interactivas del inicio ─────────
  const CHORDS = [['C', 0, 'maj'], ['G', 7, 'maj'], ['Am', 9, 'm'], ['F', 5, 'maj'], ['Em', 4, 'm'], ['D', 2, 'maj']];
  function strings(box) {
    const cv = h('canvas', { class: 'strings-cv' }); box.append(cv);
    const ctx = cv.getContext('2d'); let W = 0, H = 0, dpr = 1;
    const st = [0, 1, 2, 3, 4, 5].map(i => ({ amp: 0, ph: 0, glow: 0 }));
    let chord = 0, lastY = null, run = true;
    const midis = () => { const c = CHORDS[chord]; const f = V.forChord(c[1], c[2])[0]; return f.map((x, s) => x >= 0 ? V.STD[s] + x : -1); };
    const yOf = i => H * (0.18 + i * 0.128);
    const pluck = (i, v = 1) => {
      const m = midis()[5 - i]; if (m < 0) { st[i].amp = 0.3; return; }
      st[i].amp = Math.min(1.4, st[i].amp + v); st[i].glow = 1;
      Audio.init().then(() => { Audio.resume(); Audio.note(m, 0, 0.55 + 0.3 * Math.min(1, v)); });
    };
    const resize = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    new ResizeObserver(resize).observe(cv); resize();
    const cross = (y0, y1) => { for (let i = 0; i < 6; i++) { const y = yOf(i); if ((y0 - y) * (y1 - y) <= 0 && y0 !== y1) pluck(i, 0.8); } };
    cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); const y = e.clientY - r.top; if (lastY != null) cross(lastY, y); lastY = y; });
    cv.addEventListener('pointerleave', () => { lastY = null; });
    cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); const y = e.clientY - r.top; let best = 0, d = 1e9; for (let i = 0; i < 6; i++) { const dd = Math.abs(yOf(i) - y); if (dd < d) { d = dd; best = i; } } pluck(best, 1); });
    const strum = (down = true) => { const ord = down ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]; ord.forEach((i, k) => setTimeout(() => pluck(i, 0.9), k * 28)); };
    const names = ['Mi', 'Si', 'Sol', 'Re', 'La', 'Mi'];
    function draw(t) {
      if (!run) return;
      if (!cv.isConnected) { run = false; return; }
      ctx.clearRect(0, 0, W, H);
      // trastes y marcas del mástil
      const top = yOf(0) - 14, bot = yOf(5) + 14;
      for (let k = 1; k <= 12; k++) { const x = W * (1 - Math.pow(2, -k / 12)) / (1 - Math.pow(2, -1)) * 0.98; ctx.fillStyle = k === 12 ? 'rgba(200,210,255,.22)' : 'rgba(200,210,255,.08)'; ctx.fillRect(x, top, k === 12 ? 2.5 : 1.5, bot - top);
        if ([3, 5, 7, 9].includes(k) || k === 12) { const xm = W * (1 - Math.pow(2, -(k - 0.5) / 12)) / 0.5 * 0.98; ctx.fillStyle = 'rgba(255,200,87,.16)'; const dots = k === 12 ? [-1, 1] : [0]; dots.forEach(dd => { ctx.beginPath(); ctx.arc(xm, (top + bot) / 2 + dd * (bot - top) * 0.22, 5, 0, 7); ctx.fill(); }); } }
      for (let i = 0; i < 6; i++) {
        const s = st[i]; s.amp *= 0.965; s.glow *= 0.94; s.ph += 0.55;
        const y0 = yOf(i), thick = 1.2 + (5 - i) * 0.55;
        const col = ['#ff4fd8', '#b06cff', '#8b6cff', '#5f8bff', '#3ec8ff', '#3ee6ff'][i];
        ctx.beginPath();
        for (let x = 0; x <= W; x += 6) {
          const env = Math.sin(Math.PI * x / W);
          const y = y0 + s.amp * 9 * env * Math.sin(s.ph + x * 0.004) * Math.cos(t * 0.03 + i);
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = col; ctx.lineWidth = thick; ctx.shadowColor = col; ctx.shadowBlur = 6 + s.glow * 26; ctx.globalAlpha = 0.55 + 0.45 * Math.min(1, s.glow + 0.2);
        ctx.stroke(); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(200,210,255,.45)'; ctx.font = '600 11px Inter, sans-serif'; ctx.fillText(names[i], 10, y0 - 6);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    return { strum, setChord: i => { chord = i; strum(true); }, stop: () => { run = false; } };
  }

  // ───────── pantalla Inicio ─────────
  const TIPS = [
    'Pulsa <b>Componer por mí</b> y tendrás una canción completa en un segundo.',
    'Toca cualquier compás para elegir su acorde, con todos sus tipos: 7, maj7, sus, add9…',
    'Con <b>🎤</b> Armonía escucha tu guitarra y escribe los acordes, las notas y el rasgueo.',
    'Pulsa <b>Espacio</b> para reproducir o parar en cualquier pantalla.',
    'Pulsa <b>F1</b> para abrir la ayuda de la pantalla en la que estás.',
    'En <b>Progresiones</b> tienes 775 progresiones de 48 estilos, de fácil a experto.',
    'El <b>círculo de quintas</b> te enseña qué acordes combinan con cada tonalidad.'
  ];
  const ACTIONS = [
    { id: 'componer', ic: 'compose', t: 'Crear una canción', d: 'Acordes, letra, ritmo, bajo y batería. Te ayuda en cada paso.', c: 'c1' },
    { id: 'mic', ic: 'mic', t: 'Tocar con mi guitarra', d: 'Rasguea o toca y Armonía escribe los acordes y las notas.', c: 'c2' },
    { id: 'tablatura', ic: 'tab', t: 'Escribir tablatura', d: 'Frases, licks, arpegios y rasgueos con todas las técnicas.', c: 'c3' },
    { id: 'ideas', ic: 'spark', t: 'Ideas por estilo', d: 'Consejos para crear progresiones, ideas nuevas y modulaciones.', c: 'c7' },
    { id: 'progresiones', ic: 'prog', t: 'Progresiones famosas', d: '775 progresiones de 48 estilos, ordenadas por dificultad.', c: 'c4' },
    { id: 'escalas', ic: 'scales', t: 'Aprender escalas', d: 'Escalas y modos en el mástil, con sus intervalos de colores.', c: 'c5' },
    { id: 'quintas', ic: 'circle', t: 'Círculo de quintas', d: 'Qué acordes combinan con cada tonalidad, de un vistazo.', c: 'c8' },
    { id: 'afinador', ic: 'tuner', t: 'Afinar la guitarra', d: 'Afinador por cuerdas o cromático con el micrófono.', c: 'c6' }
  ];
  const run = id => {
    if (id === 'mic') { if (App.screens.estudio) App.screens.estudio.st.tab = 0; App.go('estudio'); return; }
    App.go(id);
  };
  const home = {
    title: 'Inicio', sub: 'Elige qué quieres hacer: todo empieza aquí',
    render(v) {
      const hr = new Date().getHours(); const hi = hr < 6 ? 'Buenas noches' : hr < 14 ? 'Buenos días' : hr < 21 ? 'Buenas tardes' : 'Buenas noches';
      const strBox = h('div', { class: 'hero-strings' });
      const chordRow = h('div', { class: 'hero-chords' });
      const hero = h('div', { class: 'home-hero panel' },
        h('div', { class: 'hero-txt' },
          h('div', { class: 'hero-kicker' }, icon('spark'), hi),
          h('h2', { class: 'hero-title' }, '¿Qué tocamos ', h('span', { class: 'grad-anim' }, 'hoy'), '?'),
          h('p', { class: 'hero-sub' }, 'Pasa el ratón por las cuerdas para tocarlas, o elige un acorde y rasguea.'),
          chordRow,
          h('div', { class: 'hero-cta' },
            h('button', { class: 'btn primary big', onclick: () => run('componer') }, icon('compose'), 'Empezar una canción'),
            h('button', { class: 'btn big', onclick: () => run('mic') }, icon('mic'), 'Tocar con mi guitarra'))),
        strBox);
      v.append(hero);
      const sv = strings(strBox);
      CHORDS.forEach((c, i) => chordRow.append(h('button', { class: 'chordpill' + (i ? '' : ' on'), onclick: e => { [...chordRow.children].forEach(x => x.classList.remove('on')); e.currentTarget.classList.add('on'); sv.setChord(i); } }, T.disp ? T.disp(c[0]) : c[0])));
      chordRow.append(h('button', { class: 'chordpill strum', title: 'Rasgueo', onclick: () => sv.strum(true) }, '↓ Rasguear'));
      this.leave = () => sv.stop();

      const grid = h('div', { class: 'home-grid' });
      ACTIONS.forEach((a, i) => grid.append(h('button', { class: 'home-card ' + a.c, style: { animationDelay: (0.08 + i * 0.06) + 's' }, onclick: () => run(a.id) },
        h('div', { class: 'hc-ic' }, icon(a.ic)), h('div', { class: 'hc-t' }, a.t), h('div', { class: 'hc-d' }, a.d), h('div', { class: 'hc-go' }, 'Abrir', h('span', null, '→')))));
      v.append(grid);

      const song = S.song; const bars = song ? song.sections.reduce((n, s) => n + s.bars.filter(b => b.c && b.c.length).length, 0) : 0;
      const tip = h('div', { class: 'tip-txt', html: TIPS[Math.floor(Date.now() / 86400000) % TIPS.length] });
      v.append(h('div', { class: 'home-row' },
        h('div', { class: 'panel pad home-continue' },
          h('div', { class: 'ttl' }, 'Continúa donde lo dejaste'),
          song && bars ? h('div', null,
            h('div', { class: 'hcn-title' }, song.title || G.I18n.t('Mi canción')),
            h('div', { class: 'small muted' }, song.sections.length + ' secciones · ' + bars + ' compases con acordes · ' + song.bpm + ' bpm'),
            h('div', { class: 'row', style: { marginTop: '14px' } },
              h('button', { class: 'btn primary', onclick: () => { App.go('componer'); setTimeout(() => { const s = App.screens.componer; s && s.togglePlay && s.togglePlay(); }, 250); } }, icon('play'), 'Escuchar'),
              h('button', { class: 'btn', onclick: () => App.go('componer') }, 'Abrir'),
              h('button', { class: 'btn', title: 'Tus canciones en el PC, el móvil y la tablet', onclick: () => G.Sync && G.Sync.dialog() }, '⟳ Sincronizar'))) :
            h('div', null, h('div', { class: 'small muted', style: { marginBottom: '12px' } }, 'Todavía no tienes ninguna canción empezada.'),
              h('button', { class: 'btn gold', onclick: () => run('componer') }, icon('dice'), 'Crear mi primera canción'))),
        h('div', { class: 'panel pad home-tip' }, h('div', { class: 'ttl' }, '💡 Consejo'), tip,
          h('button', { class: 'btn sm', style: { marginTop: '12px' }, onclick: () => { let k = TIPS.indexOf(TIPS.find(x => x === tip.innerHTML)); tip.innerHTML = TIPS[(Math.max(0, k) + 1 + Math.floor(Math.random() * (TIPS.length - 1))) % TIPS.length]; } }, 'Otro consejo'))));
    }
  };
  App.screens.inicio = home;

  // ───────── modo sencillo: barra superior limpia ─────────
  function applySimple() { if (S.simple === undefined && DESK) S.simple = true; document.body.classList.toggle('simple', !!S.simple); }

  // ───────── efectos de escritorio ─────────
  function fx() {
    if (!DESK) return;
    document.body.classList.add('desk-fx');
    // brillo que sigue al ratón en paneles y botones
    document.addEventListener('pointermove', e => {
      const el = e.target.closest && e.target.closest('.panel, .home-card, .btn, .slot, .ctile, .tl-blk');
      if (!el) return; const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      if (el.classList.contains('home-card') && !CALM) { const rx = ((e.clientY - r.top) / r.height - 0.5) * -8, ry = ((e.clientX - r.left) / r.width - 0.5) * 10; el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`; }
    }, { passive: true });
    document.addEventListener('pointerout', e => { const el = e.target.closest && e.target.closest('.home-card'); if (el && !el.contains(e.relatedTarget)) el.style.transform = ''; });
    // onda al pulsar
    document.addEventListener('pointerdown', e => {
      const el = e.target.closest && e.target.closest('.btn, .chip, .nav, .home-card, .chordpill, .seg button');
      if (!el || CALM) return; const r = el.getBoundingClientRect(); const d = Math.max(r.width, r.height) * 2;
      const rp = h('span', { class: 'ripple', style: { width: d + 'px', height: d + 'px', left: (e.clientX - r.left - d / 2) + 'px', top: (e.clientY - r.top - d / 2) + 'px' } });
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.classList.add('has-ripple'); el.append(rp); setTimeout(() => rp.remove(), 650);
    });
    // indicador de la sección activa que se desliza por el menú lateral
    const rail = document.querySelector('.rail'); if (!rail) return;
    const pill = h('div', { class: 'nav-pill' }); rail.append(pill);
    const place = () => { const on = rail.querySelector('.nav.on'); if (!on) { pill.style.opacity = 0; return; } pill.style.opacity = 1; pill.style.transform = `translateY(${on.offsetTop}px)`; pill.style.height = on.offsetHeight + 'px'; };
    new MutationObserver(place).observe(rail, { subtree: true, attributes: true, attributeFilter: ['class'] }); addEventListener('resize', place); setTimeout(place, 50);
  }

  // ───────── engancha el inicio a la app ─────────
  const go0 = App.go.bind(App);
  App.go = function (id) { return go0(id); };
  const start0 = App.start.bind(App);
  App.start = function () {
    if (S.simple === undefined && DESK) S.simple = true;
    start0();
    applySimple();
    if (DESK) {
      // botón Inicio arriba del menú lateral
      const rail = document.querySelector('.rail'); const first = rail.querySelector('.nav');
      const b = h('button', { class: 'nav nav-home', onclick: () => App.go('inicio'), title: 'Inicio (Alt+0)' }, icon('home'), h('span', { class: 'nl' }, 'Inicio'), h('span', { class: 'ns' }, 'Inicio'));
      rail.insertBefore(b, first); App.navBtns.inicio = b;
      const sep = (txt, before) => { const el = rail.querySelector(`.nav[data-id="${before}"]`) || App.navBtns[before]; if (el) rail.insertBefore(h('div', { class: 'nav-sep' }, txt), el); };
      sep('Crear', 'componer'); sep('Aprender', 'escalas'); sep('Útiles', 'afinador');
      document.addEventListener('keydown', e => { if (e.altKey && e.key === '0') App.go('inicio'); });
      if (!S.v72home) { S.v72home = true; App.save(); App.go('inicio'); }
      else if (S.screen !== 'inicio' && sessionStorage.getItem('armonia.opened') == null) App.go('inicio');
      sessionStorage.setItem('armonia.opened', '1');
    }
    fx(); splash();
  };
  // botón «modo sencillo» en la barra superior
  const upd0 = App.updateTop.bind(App);
  App.updateTop = function () {
    upd0();
    if (!DESK) return;
    const b = h('button', { class: 'btn sm simple-toggle' + (S.simple ? ' on' : ''), title: S.simple ? 'Mostrar todas las opciones' : 'Ocultar las opciones avanzadas', onclick: () => { S.simple = !S.simple; App.save(); applySimple(); App.updateTop(); toast(S.simple ? 'Modo sencillo: solo lo esencial' : 'Modo completo: todas las opciones'); } }, icon('simple'), S.simple ? 'Sencillo' : 'Completo');
    this.topBtns.prepend(b);
  };
})(window);

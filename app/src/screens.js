// Pantallas: Escalas, Progresiones, Prestados (editor), Quintas, Afinador y Estudio.
'use strict';
(function (G) {
  const { T, V, Rhythm, L, P } = G.Armonia;
  const { h, icon, toast, modal, header, confirmBox, promptBox, menu, chips, seg, toggle, range, bpmCtl, keyPicker, chordDiagram, Fretboard, TabView, TUNINGS, ivColor, IV_LABEL, ORIGIN_COLORS } = G.UI;
  const { chordDialog, qualityPicker, borrowPicker, rhythmPicker, lickPicker, rhythmEditor, miniChordCard, itemFor, chordName, soundChord } = G.Shared;
  const Audio = G.ArmoniaAudio; const App = G.App; const S = App.S;

  function playButton(get) {
    const b = h('button', { class: 'play', title: 'Reproducir (espacio)' }, icon('play'));
    b.sync = () => { const on = get().playing; b.classList.toggle('on', on); b.innerHTML = ''; b.append(icon(on ? 'stop' : 'play')); };
    return b;
  }
  const keyIndexOf = (name, minor) => { const arr = minor ? T.KEY_MINOR : T.KEY_MAJOR; const i = arr.indexOf(name); return i >= 0 ? i : arr.findIndex(k => T.pcOf(k) === T.pcOf(name)); };

  // ═════════════════════════ ESCALAS ═════════════════════════
  const scales = { title: 'Escalas', sub: 'Escalas y modos en el mástil, con sus notas, intervalos y acordes',
    st: { root: 0, scale: 0, inst: 'Guitarra', show: 0, pos: 0 },
    render(v) {
      const st = this.st; Audio.init();
      const sc = () => T.SCALES[st.scale]; const rootName = () => T.KEY_MAJOR[st.root];
      const fb = new Fretboard({ height: 300, frets: 15, lefty: S.lefty });
      const info = h('div', { class: 'stack' }); const chordsBox = h('div');
      const scaleSel = h('select', { class: 'sel', style: { minWidth: '240px' } });
      for (const cat of T.SCALE_CATS) { const og = h('optgroup', { label: cat }); T.SCALES.forEach((s, i) => { if (s.cat === cat) og.append(h('option', { value: i }, s.name)); }); scaleSel.append(og); }
      scaleSel.value = st.scale; scaleSel.onchange = () => { st.scale = +scaleSel.value; update(); };
      const posBox = h('div');
      const update = () => {
        const s = sc(); const root = st.root; const tun = TUNINGS[st.inst];
        const frets = st.inst.startsWith('Bajo') || st.inst === 'Ukelele' ? 15 : 15;
        // posiciones: ventanas de 5 trastes que empiezan en cada nota de la escala en la 6ª cuerda
        const starts = []; for (let f = 0; f <= 12; f++) if (s.contains(tun[0] + f - root) && !starts.includes(f)) starts.push(f);
        posBox.innerHTML = '';
        posBox.append(chips(['Todo el mástil', ...starts.map((f, i) => (i + 1) + 'ª · traste ' + f)], st.pos, i => { st.pos = i; update(); }));
        const win = st.pos > 0 ? [starts[st.pos - 1], starts[st.pos - 1] + 4] : null;
        const marks = [];
        for (let si = 0; si < tun.length; si++) for (let f = 0; f <= frets; f++) {
          const m = tun[si] + f; const iv = T.mod12(m - root); if (!s.contains(iv)) continue;
          if (win && (f < win[0] - (win[0] > 0 ? 0 : 0) || f > win[1] + 1)) continue;
          const idx = s.indexOf(iv);
          const label = st.show === 0 ? T.disp(s.notes(rootName())[idx]) : st.show === 1 ? T.intervalLabel(s.tones[idx]) : '';
          marks.push({ s: si, f, label, color: ivColor(iv), big: iv === 0, ring: iv === 0, small: st.show === 2 && iv !== 0 });
        }
        fb.set({ tuning: tun, frets, from: win ? win[0] : 0, to: win ? win[1] + 1 : 99 }); fb.focus = win ? win[0] + 2 : 5; fb.setMarks(marks);
        // información
        const notes = s.notes(rootName());
        info.innerHTML = '';
        const pills = h('div', { class: 'note-pills' });
        notes.forEach((n, i) => pills.append(h('div', { class: 'npill', style: { borderColor: ivColor(s.semis[i]) + '66' }, onclick: () => Audio.note(T.melRoot(root) + s.semis[i]) }, h('b', { style: { color: ivColor(s.semis[i]) } }, T.disp(n)), h('small', null, T.intervalLabel(s.tones[i])))));
        info.append(h('div', { class: 'panel pad glow' }, h('div', { class: 'row', style: { justifyContent: 'space-between', marginBottom: '10px' } },
          h('div', null, h('div', { class: 'big' }, T.disp(rootName()) + ' ' + s.name), h('div', { class: 'muted small', style: { marginTop: '4px', maxWidth: '640px' } }, s.desc)),
          h('button', { class: 'btn primary lg', onclick: () => playScale(s, root) }, icon('play'), 'Tocar escala')),
          h('div', { class: 'ttl' }, 'Notas de la escala'), pills,
          h('div', { class: 'row', style: { marginTop: '12px' } }, h('span', { class: 'badge c' }, 'Fórmula  ' + s.tones.map(T.intervalLabel).join(' ')), h('span', { class: 'badge' }, s.cat))));
        chordsBox.innerHTML = '';
        if (s.semis.length === 7) {
          const dia = T.harmonize(s.semis, s.letters, true, -1); const tri = T.harmonize(s.semis, s.letters, false, -1);
          const mk = list => { const row = h('div', { class: 'cards' }); list.forEach(c => row.append(miniChordCard(c, rootName(), () => chordDialog(c.rootPc(rootName()), c.q, { key: rootName(), name: c.name(rootName()) })))); return row; };
          chordsBox.append(h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Acordes de la escala · tríadas'), mk(tri), h('div', { style: { height: '14px' } }), h('div', { class: 'ttl' }, 'Cuatriadas'), mk(dia)));
        } else chordsBox.append(h('div', { class: 'panel pad hint' }, 'La armonización por terceras se muestra para escalas de siete notas.'));
      };
      const playScale = (s, root) => {
        Audio.init().then(() => {
          const base = T.melRoot(root) - (st.inst.startsWith('Bajo') ? 24 : 0); const seq = [...s.semis.map(x => base + x), base + 12];
          seq.forEach((m, i) => Audio.note(m, i * 0.26, 0.95)); [...seq].reverse().slice(1).forEach((m, i) => Audio.note(m, (seq.length + i) * 0.26, 0.85));
        });
      };
      v.append(h('div', { class: 'stack' },
        h('div', { class: 'panel pad' },
          h('div', { class: 'row', style: { marginBottom: '12px' } }, h('label', { class: 'lbl', style: { width: '70px' } }, 'Tónica'), h('div', { style: { flex: 1 } }, keyPicker(st.root, false, i => { st.root = i; update(); }))),
          h('div', { class: 'row', style: { gap: '18px' } },
            h('div', { class: 'row' }, h('label', { class: 'lbl' }, 'Escala'), scaleSel),
            h('div', { class: 'row' }, h('label', { class: 'lbl' }, 'Instrumento'), chips(Object.keys(TUNINGS), Object.keys(TUNINGS).indexOf(st.inst), i => { st.inst = Object.keys(TUNINGS)[i]; st.pos = 0; update(); })),
            h('div', { class: 'row' }, h('label', { class: 'lbl' }, 'Mostrar'), seg(['Notas', 'Intervalos', 'Solo puntos'], st.show, i => { st.show = i; update(); })),
            toggle('Zurdo', S.lefty, on => { S.lefty = on; App.save(); fb.set({ lefty: on }); }))),
        h('div', { class: 'panel', style: { padding: '14px 14px 6px' } }, fb.el, h('div', { class: 'row', style: { padding: '8px 4px 6px' } }, h('label', { class: 'lbl' }, 'Posición'), posBox)),
        info, chordsBox));
      update();
    } };

  // ═════════════════════════ PROGRESIONES ═════════════════════════
  const FAMILIES = [['POP Y BALADAS', ['Pop', 'Balada', 'Pop rock español', 'K-Pop / J-Pop']], ['ROCK Y METAL', ['Rock', 'Grunge', 'Indie / Alternativo', 'Hard Rock', 'Metal', 'Punk']],
    ['BLUES', ['Blues', 'Delta blues', 'Chicago blues', 'Texas blues', 'Blues menor', 'Jazz blues', 'Blues rock', 'Slow blues', 'Boogie-woogie', 'Shuffle / Jump blues', 'Soul blues / R&B', 'Blues de 8 y 16 compases', 'Blues acústico / Piedmont', 'Blues británico']],
    ['JAZZ Y CHILL', ['Jazz', 'Bossa Nova', 'Lo-fi / Chill']], ['LATINO Y FLAMENCO', ['Flamenco', 'Rumba', 'Bolero', 'Salsa', 'Tango', 'Cumbia', 'Ranchera / Mariachi', 'Bachata']],
    ['SOUL, FUNK Y GOSPEL', ['Funk', 'Soul / R&B', 'Neo-soul', 'Gospel']], ['REGGAE Y SKA', ['Reggae', 'Ska']], ['COUNTRY Y FOLK', ['Country', 'Folk / Celta']],
    ['URBANO Y ELECTRÓNICA', ['Reggaetón / Urbano', 'Hip-hop / Trap', 'EDM / Electrónica']], ['CLÁSICA Y CINE', ['Clásica', 'Cine / Épica']]];
  const prog = { title: 'Progresiones', sub: G.Armonia.STYLES.length + ' estilos · ' + G.Armonia.STYLES.reduce((a, s) => a + s.progs.length, 0) + ' progresiones con cifrado, diagramas y ritmos',
    st: null,
    state() {
      if (this.st) return this.st;
      this.st = { style: S.prog.style || 0, prog: S.prog.prog || 0, user: null, key: null, changes: {}, shapes: {}, lick: null, licks: {}, follow: true, rhythm: null, bpm: null, loop: true, bass: true, drums: true, melScale: -1 };
      return this.st;
    },
    current() {
      const st = this.state();
      if (st.user != null) { const u = S.userProgs[st.user]; if (u) return { name: u.name, minor: u.minor, key: u.key, bpm: u.bpm || 100, chords: u.chords.map(e => T.Chord.decode(e)), desc: 'Por ' + (u.author || 'Anónimo') + ' · ' + (u.style || ''), style: u.style || 'Pop', user: u }; st.user = null; }
      const style = G.Armonia.STYLES[st.style]; const p = style.progs[Math.min(st.prog, style.progs.length - 1)];
      return { name: p.name, minor: p.minor, key: p.key, bpm: p.bpm, chords: p.tokens.trim().split(/\s+/).map(t => T.parseRoman(t)), desc: p.desc, style: style.name, tokens: p.tokens, level: p.level };
    },
    keyName(cur) { const st = this.state(); return st.key != null ? (cur.minor ? T.KEY_MINOR : T.KEY_MAJOR)[st.key] : cur.key; },
    items(cur) {
      const st = this.state(); const key = this.keyName(cur);
      const chords = cur.chords.map((c, i) => st.changes[i] || c);
      return chords.map((c, i) => {
        const it = itemFor(c, key, st.shapes[i] || 0);
        const lk = st.licks[i] !== undefined ? st.licks[i] : st.lick;
        if (lk) {
          const base = st.rhythm || Rhythm.forStyle(cur.style)[0];
          it.rhythm = L.apply(base, lk, st.follow ? L.shiftFor(c.letterOff) : 0);
          if (L.keepsOwnScale(lk)) it.dia = T.diatonicMap(lk.scale);
        }
        return it;
      });
    },
    render(v) {
      const st = this.state(); const self = this; Audio.init();
      const cur = this.current(); Audio.setStyle(cur.style);
      if (!st.rhythm || !st.rhythmFor || st.rhythmFor !== cur.style) { st.rhythm = st.rhythm && st.rhythm.user ? st.rhythm : Rhythm.forStyle(cur.style)[0]; st.rhythmFor = cur.style; }
      if (!st.bpm) st.bpm = cur.bpm;
      const key = this.keyName(cur);
      const melScale = () => st.melScale >= 0 ? T.SCALES[st.melScale] : T.scaleForMode(cur.minor ? 5 : 0);
      let player = this.player = App.player({ onChord: i => highlight(i), onStep: (i, s) => { tab.cur = { bar: i, step: s }; }, onStop: () => { pb.sync(); highlight(-1); tab.cur = { bar: -1, step: -1 }; } });
      const apply = () => { const items = this.items(cur); player.setItems(items); player.rhythm = st.rhythm; player.setBpm(st.bpm); player.loop = st.loop; player.bass = st.bass; player.drums = st.drums; player.setScale(T.pcOf(key), T.diatonicMap(melScale())); tab.set(items, st.rhythm, { root: T.pcOf(key), semis: T.diatonicMap(melScale()) }); fbLive.focus = 5; return items; };
      this.togglePlay = () => { if (player.playing) player.stop(); else { Audio.init().then(() => { apply(); player.start(); pb.sync(); }); } pb.sync(); };
      // ── lista de estilos
      const side = h('div', { class: 'panel side', style: { padding: '10px' } });
      side.append(h('div', { class: 'li' + (st.user != null ? ' on' : ''), onclick: () => showMine() }, icon('studio'), h('b', null, '★  Mis progresiones'), h('span', { class: 'meta' }, S.userProgs.length)));
      for (const [fam, names] of FAMILIES) {
        side.append(h('div', { class: 'group-h' }, fam));
        for (const n of names) {
          const i = G.Armonia.STYLES.findIndex(s => s.name === n); if (i < 0) continue;
          side.append(h('div', { class: 'li' + (st.user == null && st.style === i ? ' on' : ''), onclick: () => { st.style = i; st.prog = 0; st.user = null; resetProg(); } }, h('b', null, n), h('span', { class: 'meta' }, G.Armonia.STYLES[i].progs.length)));
        }
      }
      const resetProg = () => { player.stop(); st.key = null; st.changes = {}; st.shapes = {}; st.licks = {}; st.lick = null; st.bpm = null; st.rhythm = null; S.prog = { style: st.style, prog: st.prog }; App.save(); App.refresh(); };
      const showMine = () => {
        modal((b, close) => {
          b.append(header('Mis progresiones', 'Las progresiones que subas desde «Prestados» aparecerán aquí con tu nombre.', close));
          if (!S.userProgs.length) b.append(h('div', { class: 'empty' }, h('b', null, 'Aún no has subido progresiones'), 'Créalas en «Prestados» con la paleta de acordes y pulsa «Subir a Progresiones».'));
          const list = h('div', { class: 'list' });
          S.userProgs.forEach((u, i) => list.append(h('div', { class: 'li' + (st.user === i ? ' on' : '') }, h('div', { style: { flex: 1, cursor: 'pointer' }, onclick: () => { close(); player.stop(); st.user = i; st.key = null; st.changes = {}; st.licks = {}; st.lick = null; st.bpm = u.bpm; st.rhythm = u.rhythm ? Rhythm.find(u.rhythm) : null; App.refresh(); } }, h('b', null, u.name), h('div', { class: 'small muted' }, (u.author ? 'por ' + u.author + ' · ' : '') + (u.style || '') + ' · ' + u.chords.length + ' acordes')),
            h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + u.name + '»', 'Eliminar', () => { S.userProgs.splice(i, 1); if (st.user === i) st.user = null; App.save(); close(); App.refresh(); toast('Progresión eliminada'); }, true) }, icon('trash')))));
          b.append(list, h('div', { class: 'foot' }, h('button', { class: 'btn primary', onclick: () => { close(); App.go('prestados'); } }, icon('plus'), 'Crear progresión')));
        });
      };
      // ── cabecera del estilo / progresión
      const style = G.Armonia.STYLES[st.style];
      const LV_COL = ['', '#46f0a2', '#3ee6ff', '#ffc857', '#ff4fd8'];
      const progChips = st.user != null ? null : h('div', { class: 'col', style: { gap: '12px' } }, [1, 2, 3, 4].map(lv => {
        const list = style.progs.map((p, i) => [p, i]).filter(([p]) => p.level === lv); if (!list.length) return null;
        return h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '12px' } },
          h('div', { class: 'lvl', style: { '--c': LV_COL[lv] } }, '★'.repeat(lv) + ' ' + G.Armonia.LEVELS[lv]),
          h('div', { class: 'chips', style: { flex: 1 } }, list.map(([p, i]) => h('button', { class: 'chip' + (i === st.prog ? ' on' : ''), title: (p.desc || '') + ' · dificultad ' + p.diff, onclick: () => { st.prog = i; resetProg(); } }, p.name + (p.minor ? ' · m' : '')))));
      }));
      const hero = h('div', { class: 'panel glow hero' },
        h('div', { style: { flex: 1 } }, h('div', { class: 'title' }, cur.name, h('small', null, cur.desc)),
          h('div', { class: 'row', style: { marginTop: '10px' } }, h('span', { class: 'badge g' }, T.disp(key) + (cur.minor ? ' menor' : ' mayor')), h('span', { class: 'badge c' }, cur.style), cur.level ? h('span', { class: 'badge m' }, '★'.repeat(cur.level) + ' ' + G.Armonia.LEVELS[cur.level]) : null, cur.tokens ? h('span', { class: 'badge' }, cur.tokens.replace(/b/g, '♭').replace(/#/g, '♯')) : null)),
        h('div', { class: 'col', style: { gap: '8px' } }, h('button', { class: 'btn gold', onclick: () => toComposer() }, icon('compose'), 'Usar en Componer'), h('button', { class: 'btn', onclick: () => openInEditor() }, icon('editor'), 'Abrir en el editor')));
      const toComposer = () => {
        const chords = cur.chords.map((c, i) => (st.changes[i] || c).encode());
        if (!S.song) { App.screens.componer.song(); }
        const song = S.song; const empty = !song.sections.some(x => x.bars.some(b => b.c.length));
        const sec = { id: Math.random().toString(36).slice(2, 10), type: 'Verso', name: cur.name, bars: chords.map(e => ({ c: [e], lyric: '' })), rhythm: (st.rhythm || Rhythm.forStyle(cur.style)[0]).name, lick: st.lick ? st.lick.name : null, bass: st.bass, drums: st.drums, repeat: 1 };
        if (empty) { song.sections = [sec]; song.style = cur.style; song.bpm = st.bpm || cur.bpm; song.mode = cur.minor ? 5 : 0; song.key = keyIndexOf(key, cur.minor); }
        else song.sections.push(sec);
        App.screens.componer.sel.sec = song.sections.length - 1; App.screens.componer.sel.bar = 0;
        App.save(); App.go('componer'); toast('«' + cur.name + '» añadida como sección de tu canción');
      };
      const openInEditor = () => {
        const items = this.items(cur);
        S.editor = { name: cur.name, key: keyIndexOf(key, false), keyName: key, mode: cur.minor ? 5 : 0, chords: cur.chords.map((c, i) => (st.changes[i] || c).encode()), rhythm: st.rhythm && st.rhythm.name, bpm: st.bpm, style: cur.style };
        void items; App.save(); App.go('prestados'); toast('Abierta en el editor');
      };
      // ── tarjetas de acordes
      const cardsBox = h('div', { class: 'cards' }); let cardEls = [];
      const renderCards = () => {
        cardsBox.innerHTML = ''; cardEls = [];
        this.items(cur).forEach((it, i) => {
          const c = st.changes[i] || cur.chords[i]; const changed = !!st.changes[i];
          const lk = st.licks[i] !== undefined ? st.licks[i] : null;
          const col = T.detectOrigin(c, cur.minor ? 5 : 0); const oc = ORIGIN_COLORS[col];
          const card = h('div', { class: 'ccard' + (changed ? ' changed' : ''), title: T.ORIGIN_NAMES[col] },
            h('i', { class: 'tag', style: { background: oc, boxShadow: '0 0 10px ' + oc } }),
            h('div', { class: 'nm' }, it.name), h('div', { class: 'rn' }, c.roman()),
            chordDiagram(it.frets, { root: it.rootPc, w: 96, h: 110 }),
            h('div', { class: 'lk', onclick: e => { e.stopPropagation(); lickFor(i); } }, '♪ ' + (lk ? lk.name.slice(0, 18) : st.licks[i] === null ? 'sin fraseo' : 'fraseo')));
          card.addEventListener('click', e => chordMenu(i, e));
          card.addEventListener('mouseenter', () => { if (!player.playing) fbLive.setMarks(it.frets.map((f, s) => f >= 0 ? { s, f, color: ivColor(V.STD[s] + f - it.rootPc), label: IV_LABEL[T.mod12(V.STD[s] + f - it.rootPc)] } : null).filter(Boolean)); });
          cardEls.push(card); cardsBox.append(card);
        });
      };
      const highlight = i => { cardEls.forEach((c, j) => c.classList.toggle('now', j === i)); if (i >= 0) { const it = this.items(cur)[i]; fbLive.setMarks(it.frets.map((f, s) => f >= 0 ? { s, f, color: ivColor(V.STD[s] + f - it.rootPc), label: IV_LABEL[T.mod12(V.STD[s] + f - it.rootPc)] } : null).filter(Boolean)); } };
      const chordMenu = (i, e) => {
        const c = st.changes[i] || cur.chords[i]; const root = c.rootPc(key);
        menu(e.clientX, e.clientY, [{ header: c.name(key) + '  ·  ' + c.roman() },
          { label: 'Ver acorde y digitaciones', run: () => chordDialog(root, c.q, { key, name: c.name(key), onUse: sel => { st.shapes[i] = sel; changed(); }, useLabel: 'Usar esta digitación' }) },
          { label: 'Cambiar calidad…', run: () => qualityPicker(root, c.q, q => { const n = c.copy(); n.q = q; n.label = null; st.changes[i] = n; changed(); }) },
          { label: 'Cambiar por acorde prestado…', run: () => borrowPicker(key, cur.minor ? 5 : 0, n => { st.changes[i] = n; changed(); }) },
          { label: '♪ Fraseo para este acorde…', run: () => lickFor(i) },
          st.changes[i] ? { label: 'Restaurar este acorde', run: () => { delete st.changes[i]; changed(); } } : null,
          { label: '▶ Escuchar', run: () => soundChord(this.items(cur)[i].frets) }]);
      };
      const lickFor = i => lickPicker({ title: 'Fraseo para este acorde', style: cur.style, current: st.licks[i] }, l => { st.licks[i] = l; changed(); });
      const changed = () => { renderCards(); apply(); };
      // ── transporte
      const pb = playButton(() => player); pb.onclick = () => this.togglePlay();
      const rhyBtn = h('button', { class: 'btn' }, icon('music'), st.rhythm.label());
      rhyBtn.onclick = () => rhythmPicker(cur.style, st.rhythm, r => { st.rhythm = r; rhyBtn.lastChild.textContent = r.label(); changed(); });
      const lickBtn = h('button', { class: 'btn' }, '♪ ', st.lick ? st.lick.name : 'Sin fraseo');
      lickBtn.onclick = () => lickPicker({ title: 'Fraseo', style: cur.style, current: st.lick }, l => { st.lick = l; lickBtn.lastChild.textContent = l ? l.name : 'Sin fraseo'; changed(); });
      const melSel = h('select', { class: 'sel' }, h('option', { value: -1 }, 'Escala del modo'), ...T.SCALES.map((s, i) => h('option', { value: i }, s.name)));
      melSel.value = st.melScale; melSel.onchange = () => { st.melScale = +melSel.value; apply(); };
      const transport = h('div', { class: 'panel pad' },
        h('div', { class: 'row', style: { gap: '16px' } }, pb,
          bpmCtl(() => st.bpm, b => { st.bpm = b; player.setBpm(b); }),
          h('div', { class: 'col', style: { gap: '6px' } }, h('label', { class: 'lbl' }, 'Ritmo'), h('div', { class: 'row' }, rhyBtn, h('button', { class: 'btn sm', onclick: () => rhythmEditor(st.rhythm, { items: this.items(cur), bpm: st.bpm, scale: melScale(), root: T.pcOf(key), style: cur.style }, r => { if (r) { st.rhythm = r; App.refresh(); } }) }, icon('editor'), 'Crear / editar'))),
          h('div', { class: 'col', style: { gap: '6px' } }, h('label', { class: 'lbl' }, 'Fraseo'), h('div', { class: 'row' }, lickBtn, h('button', { class: 'btn sm', title: 'Un fraseo distinto en cada acorde', onclick: () => { const pool = L.inCat(L.catForStyle(cur.style)); cur.chords.forEach((c, i) => { st.licks[i] = pool[Math.floor(Math.random() * pool.length)]; }); changed(); toast('Un fraseo distinto en cada acorde'); } }, icon('dice')),
            Object.keys(st.licks).length ? h('button', { class: 'btn sm ghost', onclick: () => { st.licks = {}; changed(); toast('Fraseos por acorde quitados'); } }, 'Quitar por acorde') : null)),
          h('div', { class: 'grow', style: { flex: 1 } }),
          h('div', { class: 'col', style: { gap: '8px' } }, toggle('Bucle', st.loop, x => { st.loop = x; player.loop = x; }), toggle('Bajo', st.bass, x => { st.bass = x; player.bass = x; }), toggle('Batería', st.drums, x => { st.drums = x; player.drums = x; })),
          h('div', { class: 'col', style: { gap: '8px' } }, toggle('Fraseo sigue cada acorde', st.follow, x => { st.follow = x; changed(); }), h('div', { class: 'row' }, h('label', { class: 'lbl' }, 'Melodía'), melSel))));
      const tab = new TabView({ height: 286, diagrams: true });
      const fbLive = new Fretboard({ height: 230, frets: 15, lefty: S.lefty, hoverable: true });
      const keyRow = h('div', { class: 'panel pad' }, h('div', { class: 'row' }, h('label', { class: 'lbl', style: { width: '90px' } }, 'Tonalidad'), h('div', { style: { flex: 1 } }, keyPicker(keyIndexOf(key, cur.minor), cur.minor, i => { st.key = i; player.stop(); App.refresh(); })),
        Object.keys(st.changes).length ? h('button', { class: 'btn sm', onclick: () => { st.changes = {}; changed(); toast('Progresión original restaurada'); } }, icon('undo'), 'Restaurar original') : null));
      const legend = h('div', { class: 'legend' }, ...[0, 1, 2, 3, 4, 5, 7, 9, 10, 11].map(o => h('span', null, h('i', { style: { background: ORIGIN_COLORS[o] } }), T.ORIGIN_NAMES[o])));
      v.append(h('div', { class: 'split wide' }, side, h('div', { class: 'stack' }, hero, progChips ? h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Progresiones del estilo · de más fácil a más difícil (' + style.progs.length + ')'), progChips) : null, keyRow,
        h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Acordes · toca uno para cambiarlo o verlo'), cardsBox, h('div', { style: { height: '12px' } }), legend),
        transport, h('div', null, h('div', { class: 'ttl' }, 'Tablatura del ritmo'), tab.el, h('div', { class: 'hint', style: { marginTop: '6px' } }, '↓ ↑ rasgueo · PM palm-mute · • golpe corto · x apagado · números = traste · bajo en verde · melodía en dorado · Ch charles · Cj caja · Bo bombo')),
        h('div', { class: 'panel', style: { padding: '12px' } }, h('div', { class: 'ttl' }, 'Mástil en directo'), fbLive.el))));
      renderCards(); apply();
      setTimeout(() => { const on = side.querySelector('.li.on'); if (on) on.scrollIntoView({ block: 'center' }); }, 50);
    },
    leave() { if (this.player) this.player.stop(); } };

  // ═════════════════════════ PRESTADOS (editor de progresiones) ═════════════════════════
  const editor = { title: 'Acordes prestados', sub: 'Construye progresiones con intercambio modal, dominantes secundarios y sustitutos',
    st() { if (!S.editor) S.editor = { name: 'Nueva progresión', key: 0, mode: 0, chords: [], rhythm: null, bpm: 100, seventh: false, style: 'Pop' }; return S.editor; },
    render(v) {
      const e = this.st(); Audio.init(); const self = this;
      const keyName = () => e.keyName && T.pcOf(e.keyName) === T.pcOf(T.KEY_MAJOR[e.key]) ? e.keyName : T.KEY_MAJOR[e.key];
      const chords = () => e.chords.map(x => T.Chord.decode(x));
      let rhythm = (e.rhythm && Rhythm.find(e.rhythm)) || Rhythm.forStyle(e.style || 'Pop')[0];
      const undo = [], redo = [];
      const snap = () => { undo.push(JSON.stringify(e.chords)); if (undo.length > 80) undo.shift(); redo.length = 0; };
      const player = this.player = App.player({ onChord: i => { [...strip.children].forEach((c, j) => c.classList && c.classList.toggle('now', j === i)); }, onStep: (i, s) => tab.cur = { bar: i, step: s }, onStop: () => { pb.sync(); [...strip.children].forEach(c => c.classList && c.classList.remove('now')); tab.cur = { bar: -1, step: -1 }; } });
      const items = () => chords().map((c, i) => { const it = itemFor(c, keyName(), (e.shapes || {})[i] || 0); const lk = e.licks && e.licks[i] ? L.byName(e.licks[i]) : null; if (lk) { it.rhythm = L.apply(rhythm, lk, L.shiftFor(c.letterOff)); if (L.keepsOwnScale(lk)) it.dia = T.diatonicMap(lk.scale); } return it; });
      const apply = () => { const it = items(); player.setItems(it); player.rhythm = rhythm; player.setBpm(e.bpm || 100); player.setScale(T.pcOf(keyName()), T.diatonicMap(T.scaleForMode(e.mode))); tab.set(it, rhythm, { root: T.pcOf(keyName()), semis: T.diatonicMap(T.scaleForMode(e.mode)) }); };
      this.togglePlay = () => { if (player.playing) player.stop(); else if (e.chords.length) { apply(); player.start(); } else toast('Añade algún acorde'); pb.sync(); };
      const changed = () => { App.save(); renderStrip(); apply(); };
      // paleta
      const palBox = h('div');
      const renderPalette = () => {
        palBox.innerHTML = '';
        for (const [title, list, origin] of T.palette(e.mode, !!e.seventh)) {
          palBox.append(h('div', { class: 'group-h', style: { color: ORIGIN_COLORS[origin] } }, title));
          const row = h('div', { class: 'cards' });
          list.forEach(c => row.append(miniChordCard(c, keyName(), () => { snap(); e.chords.push(c.encode()); changed(); soundChord(itemFor(c, keyName()).frets); })));
          palBox.append(row);
        }
      };
      // tira de la progresión
      const strip = h('div', { class: 'cards', style: { minHeight: '170px' } });
      const renderStrip = () => {
        strip.innerHTML = '';
        tabWrap.style.display = e.chords.length ? '' : 'none'; stats.style.display = e.chords.length ? '' : 'none';
        if (!e.chords.length) { strip.append(h('div', { class: 'empty', style: { width: '100%' } }, h('b', null, 'Tu progresión'), 'Toca los acordes de la paleta para construir tu progresión. Toca una tarjeta para moverla, cambiar su calidad o eliminarla.')); stats.textContent = ''; return; }
        const its = items(); let borrowed = 0;
        chords().forEach((c, i) => {
          const o = T.detectOrigin(c, e.mode); if (o !== e.mode) borrowed++;
          const it = its[i]; const oc = ORIGIN_COLORS[o];
          const card = h('div', { class: 'ccard', title: T.ORIGIN_NAMES[o] }, h('i', { class: 'tag', style: { background: oc, boxShadow: '0 0 10px ' + oc } }),
            h('div', { class: 'x', title: 'Quitar', onclick: ev => { ev.stopPropagation(); snap(); e.chords.splice(i, 1); changed(); } }, '✕'),
            h('div', { class: 'nm' }, c.name(keyName())), h('div', { class: 'rn' }, c.roman()), chordDiagram(it.frets, { root: it.rootPc, w: 96, h: 110 }),
            h('div', { class: 'lk', onclick: ev => { ev.stopPropagation(); lickPicker({ title: 'Fraseo para este acorde', style: e.style, current: e.licks && e.licks[i] ? L.byName(e.licks[i]) : null }, l => { e.licks = e.licks || {}; e.licks[i] = l ? l.name : null; changed(); }); } }, '♪ ' + (e.licks && e.licks[i] ? e.licks[i].slice(0, 16) : 'fraseo')));
          card.draggable = true;
          card.addEventListener('dragstart', ev => ev.dataTransfer.setData('text/plain', String(i)));
          card.addEventListener('dragover', ev => ev.preventDefault());
          card.addEventListener('drop', ev => { ev.preventDefault(); const from = +ev.dataTransfer.getData('text/plain'); if (from === i) return; snap(); const [x] = e.chords.splice(from, 1); e.chords.splice(i, 0, x); changed(); });
          card.addEventListener('click', ev => menu(ev.clientX, ev.clientY, [{ header: c.name(keyName()) + ' · ' + T.ORIGIN_NAMES[o] },
            { label: 'Ver acorde y digitaciones', run: () => chordDialog(it.rootPc, c.q, { key: keyName(), name: c.name(keyName()), onUse: sel => { e.shapes = e.shapes || {}; e.shapes[i] = sel; changed(); }, useLabel: 'Usar esta digitación' }) },
            { label: '←  Mover a la izquierda', run: () => { if (i > 0) { snap(); [e.chords[i - 1], e.chords[i]] = [e.chords[i], e.chords[i - 1]]; changed(); } } },
            { label: 'Mover a la derecha  →', run: () => { if (i < e.chords.length - 1) { snap(); [e.chords[i + 1], e.chords[i]] = [e.chords[i], e.chords[i + 1]]; changed(); } } },
            { label: 'Cambiar calidad…', run: () => qualityPicker(it.rootPc, c.q, q => { snap(); const n = c.copy(); n.q = q; n.label = null; e.chords[i] = n.encode(); changed(); }) },
            { label: 'Sustituir por acorde prestado…', run: () => borrowPicker(keyName(), e.mode, n => { snap(); e.chords[i] = n.encode(); changed(); }) },
            { label: 'Duplicar', run: () => { snap(); e.chords.splice(i + 1, 0, e.chords[i]); changed(); } },
            { label: 'Eliminar', run: () => { snap(); e.chords.splice(i, 1); changed(); } }]));
          strip.append(card);
        });
        stats.textContent = e.chords.length + (e.chords.length === 1 ? ' acorde' : ' acordes') + ' · ' + borrowed + (borrowed === 1 ? ' prestado / cromático' : ' prestados / cromáticos');
      };
      const stats = h('span', { class: 'badge m' });
      const pb = playButton(() => player); pb.onclick = () => this.togglePlay();
      const rhyBtn = h('button', { class: 'btn' }, icon('music'), rhythm.label());
      rhyBtn.onclick = () => rhythmPicker(e.style, rhythm, r => { rhythm = r; e.rhythm = r.name; rhyBtn.lastChild.textContent = r.label(); changed(); });
      const tab = new TabView({ height: 276, diagrams: true });
      const tabWrap = h('div', null, h('div', { class: 'ttl' }, 'Tablatura del ritmo'), tab.el);
      const modeScale = T.scaleForMode(e.mode);
      const styleSel = h('select', { class: 'sel' }, ...G.Armonia.STYLES.map(s => h('option', { value: s.name }, s.name)));
      styleSel.value = e.style || 'Pop'; styleSel.onchange = () => { e.style = styleSel.value; rhythm = Rhythm.forStyle(e.style)[0]; e.rhythm = rhythm.name; rhyBtn.lastChild.textContent = rhythm.label(); Audio.setStyle(e.style); changed(); };
      Audio.setStyle(e.style || 'Pop');
      const saveDlg = () => { if (!e.chords.length) { toast('Añade algún acorde antes de guardar'); return; } promptBox('Guardar progresión', 'Nombre de la progresión', e.name, n => { e.name = n; S.editorSaved = S.editorSaved.filter(x => x.name !== n); S.editorSaved.unshift(JSON.parse(JSON.stringify(e))); App.save(); toast('Guardada: ' + n); App.refresh(); }); };
      const loadDlg = () => modal((b, close) => {
        b.append(header('Mis progresiones guardadas', null, close));
        if (!S.editorSaved.length) b.append(h('div', { class: 'empty' }, 'Aún no has guardado progresiones'));
        const list = h('div', { class: 'list' });
        S.editorSaved.forEach((x, i) => list.append(h('div', { class: 'li' }, h('div', { style: { flex: 1, cursor: 'pointer' }, onclick: () => { S.editor = JSON.parse(JSON.stringify(x)); App.save(); close(); App.refresh(); } }, h('b', null, x.name), h('div', { class: 'small muted' }, T.disp(T.KEY_MAJOR[x.key]) + ' · ' + T.MODES[x.mode].shortName + ' · ' + x.chords.length + ' acordes')),
          h('button', { class: 'btn sm', onclick: () => { S.editorSaved.splice(i + 1, 0, JSON.parse(JSON.stringify(x))); S.editorSaved[i + 1].name += ' (copia)'; App.save(); close(); loadDlg(); } }, 'Duplicar'),
          h('button', { class: 'btn sm danger', onclick: () => { S.editorSaved.splice(i, 1); App.save(); close(); loadDlg(); toast('Eliminada'); } }, icon('trash')))));
        b.append(list);
      });
      const uploadDlg = () => { if (!e.chords.length) { toast('Añade algún acorde antes de subirla'); return; } promptBox('Subir a Progresiones', 'Nombre de la progresión', e.name, (n, extra) => { S.author = extra[0] || S.author; e.name = n; S.userProgs.unshift({ name: n, author: extra[0] || 'Anónimo', key: keyName(), minor: [1, 2, 5, 6, 7, 8].includes(e.mode), mode: e.mode, chords: e.chords.slice(), rhythm: rhythm.name, bpm: e.bpm, style: e.style }); App.save(); toast('Subida a «Mis progresiones»'); }, [{ label: 'Tu nombre', value: S.author }]); };
      v.append(h('div', { class: 'stack' },
        h('div', { class: 'panel pad glow' },
          h('div', { class: 'row', style: { marginBottom: '12px' } }, h('label', { class: 'lbl', style: { width: '90px' } }, 'Tonalidad'), h('div', { style: { flex: 1 } }, keyPicker(e.key, false, i => { e.key = i; e.keyName = null; App.save(); App.refresh(); }))),
          h('div', { class: 'row', style: { marginBottom: '12px' } }, h('label', { class: 'lbl', style: { width: '90px' } }, 'Modo base'), chips(T.MODES.map(m => m.shortName), e.mode, i => { e.mode = i; App.save(); App.refresh(); })),
          h('div', { class: 'row' }, h('label', { class: 'lbl', style: { width: '90px' } }, 'Escala'), h('span', { class: 'badge c' }, T.disp(keyName()) + ' ' + modeScale.name + ':  ' + modeScale.notes(keyName()).map(T.disp).join('  ')),
            h('button', { class: 'btn sm', onclick: () => Audio.init().then(() => { const b0 = T.melRoot(T.pcOf(keyName())); [...modeScale.semis, 12].forEach((s, i) => Audio.note(b0 + s, i * 0.25)); }) }, icon('play'), 'Tocar escala'),
            h('div', { style: { flex: 1 } }), h('label', { class: 'lbl' }, 'Género'), styleSel)),
        h('div', { class: 'panel pad' },
          h('div', { class: 'row', style: { marginBottom: '12px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, e.name), stats,
            h('button', { class: 'btn sm icon', title: 'Deshacer', onclick: () => { if (!undo.length) { toast('No hay nada que deshacer'); return; } redo.push(JSON.stringify(e.chords)); e.chords = JSON.parse(undo.pop()); changed(); } }, icon('undo')),
            h('button', { class: 'btn sm icon', title: 'Rehacer', onclick: () => { if (!redo.length) { toast('No hay nada que rehacer'); return; } undo.push(JSON.stringify(e.chords)); e.chords = JSON.parse(redo.pop()); changed(); } }, icon('redo')),
            h('button', { class: 'btn sm', onclick: () => { if (!e.chords.length) return; snap(); e.chords = []; e.licks = {}; e.shapes = {}; changed(); } }, 'Vaciar'),
            h('button', { class: 'btn sm', onclick: () => { S.editor = null; App.save(); App.refresh(); } }, icon('plus'), 'Nueva'),
            h('button', { class: 'btn sm', onclick: loadDlg }, 'Cargar'), h('button', { class: 'btn sm', onclick: saveDlg }, icon('save'), 'Guardar'),
            h('button', { class: 'btn sm gold', onclick: uploadDlg }, icon('upload'), 'Subir a Progresiones')),
          strip,
          h('div', { class: 'row', style: { marginTop: '14px', gap: '14px' } }, pb, bpmCtl(() => e.bpm || 100, b => { e.bpm = b; player.setBpm(b); App.save(); }),
            h('div', { class: 'col', style: { gap: '6px' } }, h('label', { class: 'lbl' }, 'Ritmo'), h('div', { class: 'row' }, rhyBtn, h('button', { class: 'btn sm', onclick: () => rhythmEditor(rhythm, { items: items(), bpm: e.bpm, scale: modeScale, root: T.pcOf(keyName()), style: e.style }, r => { if (r) { rhythm = r; e.rhythm = r.name; App.save(); App.refresh(); } }) }, icon('editor'), 'Crear / editar'))),
            h('div', { style: { flex: 1 } }), toggle('Bajo', true, x => player.bass = x), toggle('Batería', true, x => player.drums = x), toggle('Bucle', true, x => player.loop = x))),
        h('div', { class: 'panel pad' }, h('div', { class: 'row', style: { marginBottom: '6px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, 'Paleta · acordes de la tonalidad y prestados · toca para añadir'), seg(['Tríadas', 'Cuatriadas'], e.seventh ? 1 : 0, i => { e.seventh = i === 1; App.save(); renderPalette(); })), palBox),
        tabWrap));
      renderPalette(); renderStrip(); apply();
    },
    leave() { if (this.player) this.player.stop(); } };

  // ═════════════════════════ QUINTAS ═════════════════════════
  const circle = { title: 'Círculo de quintas', sub: 'Gira la rueda o toca una tonalidad · toca el centro para alternar mayor y menor',
    st: { sel: 0, minor: false, rot: 0 },
    render(v) {
      const st = this.st; Audio.init();
      const cv = h('canvas', { style: { width: '100%', height: '100%', display: 'block', cursor: 'grab' } });
      const wrap = h('div', { class: 'panel', style: { aspectRatio: '1', maxWidth: '640px', width: '100%', padding: '10px' } }, cv);
      const info = h('div', { class: 'stack' });
      let rot = st.rot, target = -st.sel * Math.PI / 6, drag = null, hoverI = -1, run = true; const pulses = [];
      const keyName = () => st.minor ? T.CIRCLE_MIN[st.sel] : T.CIRCLE_MAJ[st.sel];
      const select = i => { st.sel = T.mod12(i); target = -st.sel * Math.PI / 6; let d = target - rot; while (d > Math.PI) { target -= 2 * Math.PI; d -= 2 * Math.PI; } while (d < -Math.PI) { target += 2 * Math.PI; d += 2 * Math.PI; } pulses.push({ t: performance.now(), i: st.sel }); updateInfo(); };
      const idxAt = (x, y, R) => { const a = Math.atan2(y, x) + Math.PI / 2 - rot; const r = Math.hypot(x, y); if (r < R * 0.3) return 'center'; if (r > R * 1.02) return -1; return T.mod12(Math.round(a / (Math.PI / 6))); };
      const geo = () => { const r = cv.getBoundingClientRect(); return { cx: r.width / 2, cy: r.height / 2, R: Math.min(r.width, r.height) / 2 - 8, r }; };
      cv.addEventListener('pointerdown', ev => { const g = geo(); drag = { x: ev.clientX - g.r.left - g.cx, y: ev.clientY - g.r.top - g.cy, a: Math.atan2(ev.clientY - g.r.top - g.cy, ev.clientX - g.r.left - g.cx), rot, moved: false }; cv.setPointerCapture(ev.pointerId); });
      cv.addEventListener('pointermove', ev => { const g = geo(); const x = ev.clientX - g.r.left - g.cx, y = ev.clientY - g.r.top - g.cy; hoverI = idxAt(x, y, g.R); if (drag) { const a = Math.atan2(y, x); let d = a - drag.a; if (Math.abs(d) > 0.04) drag.moved = true; rot = target = drag.rot + d; } });
      cv.addEventListener('pointerup', ev => { const g = geo(); const x = ev.clientX - g.r.left - g.cx, y = ev.clientY - g.r.top - g.cy;
        if (drag && drag.moved) { const i = T.mod12(Math.round(-rot / (Math.PI / 6))); drag = null; select(i); return; }
        drag = null; const i = idxAt(x, y, g.R); if (i === 'center') { st.minor = !st.minor; updateInfo(); pulses.push({ t: performance.now(), i: st.sel }); } else if (i >= 0) select(i); });
      const draw = now => {
        if (!run) return; if (!cv.isConnected) { if (drawn) { run = false; return; } requestAnimationFrame(draw); return; } drawn = true;
        const g = geo(); const d = devicePixelRatio || 1; if (cv.width !== Math.round(g.r.width * d)) { cv.width = g.r.width * d; cv.height = g.r.height * d; }
        const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, g.r.width, g.r.height);
        if (!drag) rot += (target - rot) * 0.12; st.rot = rot;
        const { cx, cy, R } = g;
        const ring = (r0, r1, i, fill, stroke) => { const a0 = rot - Math.PI / 2 + (i - 0.5) * Math.PI / 6, a1 = a0 + Math.PI / 6; c.beginPath(); c.arc(cx, cy, r1, a0 + 0.012, a1 - 0.012); c.arc(cx, cy, r0, a1 - 0.012, a0 + 0.012, true); c.closePath(); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke(); } };
        const dia = new Set([st.sel, T.mod12(st.sel + 1), T.mod12(st.sel - 1)]);
        for (let i = 0; i < 12; i++) {
          const isSel = i === st.sel, inKey = dia.has(i); const hue = (i * 30 + 190) % 360;
          const a = rot - Math.PI / 2 + i * Math.PI / 6;
          const grd = c.createRadialGradient(cx, cy, R * 0.55, cx, cy, R);
          grd.addColorStop(0, `hsla(${hue},85%,${isSel ? 62 : inKey ? 45 : 28}%,${isSel ? 0.95 : inKey ? 0.75 : 0.45})`); grd.addColorStop(1, `hsla(${hue + 20},90%,${isSel ? 50 : inKey ? 35 : 18}%,${isSel ? 0.95 : 0.6})`);
          ring(R * 0.66, R, i, grd, isSel ? '#fff' : hoverI === i ? 'rgba(255,255,255,.5)' : null);
          ring(R * 0.4, R * 0.64, i, `hsla(${hue},70%,${(isSel || inKey) ? 30 : 16}%,${inKey ? 0.85 : 0.5})`, null);
          c.save(); c.translate(cx + Math.cos(a) * R * 0.83, cy + Math.sin(a) * R * 0.83);
          c.fillStyle = isSel ? '#081022' : '#fff'; c.font = `800 ${R * (isSel ? 0.11 : 0.085)}px Outfit`; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(T.disp(T.CIRCLE_MAJ[i]), 0, 0); c.restore();
          c.save(); c.translate(cx + Math.cos(a) * R * 0.52, cy + Math.sin(a) * R * 0.52); c.fillStyle = 'rgba(230,235,255,.85)'; c.font = `700 ${R * 0.058}px Outfit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(T.disp(T.CIRCLE_MIN[i]) + 'm', 0, 0); c.restore();
          c.save(); c.translate(cx + Math.cos(a) * R * 1.0, cy + Math.sin(a) * R * 1.0); void 0; c.restore();
        }
        // centro
        const cg = c.createRadialGradient(cx - R * 0.08, cy - R * 0.1, 4, cx, cy, R * 0.38);
        cg.addColorStop(0, st.minor ? '#b07cff' : '#5ff0ff'); cg.addColorStop(0.7, st.minor ? '#3b1d7a' : '#123a6a'); cg.addColorStop(1, '#0a1026');
        c.fillStyle = cg; c.beginPath(); c.arc(cx, cy, R * 0.37, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${R * 0.15}px Outfit`; c.fillText(T.disp(keyName()) + (st.minor ? 'm' : ''), cx, cy - R * 0.03);
        c.font = `600 ${R * 0.05}px Inter`; c.fillStyle = 'rgba(230,235,255,.8)'; c.fillText((st.minor ? 'menor' : 'mayor') + ' · ' + (T.CIRCLE_SIG[st.sel] || 'sin alteraciones'), cx, cy + R * 0.12);
        // pulsos
        for (let k = pulses.length - 1; k >= 0; k--) { const p = pulses[k]; const t = (now - p.t) / 900; if (t > 1) { pulses.splice(k, 1); continue; } c.strokeStyle = `rgba(255,255,255,${1 - t})`; c.lineWidth = 3; c.beginPath(); c.arc(cx, cy, R * (0.37 + t * 0.7), 0, 7); c.stroke(); }
        requestAnimationFrame(draw);
      };
      let drawn = false; requestAnimationFrame(draw);
      const updateInfo = () => {
        const kn = keyName(); const minor = st.minor; const sc = minor ? T.SCALES[1] : T.SCALES[0];
        const harm = T.harmonize(sc.semis, sc.letters, false, minor ? 5 : 0); const harm7 = T.harmonize(sc.semis, sc.letters, true, minor ? 5 : 0);
        const rel = minor ? T.CIRCLE_MAJ[st.sel] + ' mayor' : T.CIRCLE_MIN[st.sel] + ' menor';
        const dom = (minor ? T.CIRCLE_MIN : T.CIRCLE_MAJ)[(st.sel + 1) % 12], sub = (minor ? T.CIRCLE_MIN : T.CIRCLE_MAJ)[(st.sel + 11) % 12];
        info.innerHTML = '';
        const row = h('div', { class: 'cards' }); harm.forEach(c => row.append(miniChordCard(c, kn, () => soundChord(itemFor(c, kn).frets))));
        const row7 = h('div', { class: 'cards' }); harm7.forEach(c => row7.append(miniChordCard(c, kn, () => soundChord(itemFor(c, kn).frets))));
        info.append(h('div', { class: 'panel pad glow' }, h('div', { class: 'title big', style: { fontSize: '30px' } }, T.disp(kn) + (minor ? ' menor' : ' mayor')),
          h('div', { class: 'row', style: { margin: '10px 0' } }, h('span', { class: 'badge g' }, 'Armadura: ' + T.signatureNotes(st.sel)), h('span', { class: 'badge c' }, 'Relativa: ' + T.disp(rel.split(' ')[0]) + ' ' + rel.split(' ')[1]),
            h('span', { class: 'badge' }, 'Dominante: ' + T.disp(dom) + (minor ? 'm' : '')), h('span', { class: 'badge' }, 'Subdominante: ' + T.disp(sub) + (minor ? 'm' : ''))),
          h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => cadence(kn, minor) }, icon('play'), 'Cadencia I–IV–V–I'), seg(['Mayor', 'Menor'], minor ? 1 : 0, i => { st.minor = i === 1; updateInfo(); }))),
          h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Acordes diatónicos'), row, h('div', { style: { height: '12px' } }), row7));
      };
      const cadence = (kn, minor) => {
        Audio.init().then(() => {
          const cs = minor ? [new T.Chord(0, 0, 'm', 5), new T.Chord(5, 3, 'm', 5), new T.Chord(7, 4, '7', 7), new T.Chord(0, 0, 'm', 5)] : [new T.Chord(0, 0, 'maj', 0), new T.Chord(5, 3, 'maj', 0), new T.Chord(7, 4, 'maj', 0), new T.Chord(0, 0, 'maj', 0)];
          const p = App.player({}); p.loop = false; p.rhythm = Rhythm.BASICS[1]; p.setBpm(96); p.setItems(cs.map(c => itemFor(c, kn))); p.drums = false; p.start();
        });
      };
      v.append(h('div', { class: 'circle-layout' }, wrap, info));
      updateInfo();
      this.leave = () => { run = false; };
    } };

  // ═════════════════════════ AFINADOR ═════════════════════════
  const TUNER_SETS = [['Estándar', [40, 45, 50, 55, 59, 64]], ['Medio tono abajo', [39, 44, 49, 54, 58, 63]], ['Un tono abajo', [38, 43, 48, 53, 57, 62]], ['Drop D', [38, 45, 50, 55, 59, 64]], ['Drop C#', [37, 44, 49, 54, 58, 63]],
    ['DADGAD', [38, 45, 50, 55, 57, 62]], ['Open G', [38, 43, 50, 55, 59, 62]], ['Open D', [38, 45, 50, 54, 57, 62]], ['Open E', [40, 47, 52, 56, 59, 64]], ['Open A', [40, 45, 52, 57, 61, 64]], ['Ukelele', [67, 60, 64, 69]], ['Bajo 4 cuerdas', [28, 33, 38, 43]]];
  const tuner = { title: 'Afinador', sub: 'Afina con el micrófono o de oído con notas de referencia',
    st: { set: 0, mode: 0, lock: -1, repeat: false },
    render(v) {
      const st = this.st; const self = this;
      const cv = h('canvas', { style: { width: '100%', height: '360px', display: 'block' } });
      const strs = h('div', { class: 'col' }); const status = h('div', { class: 'hint' }, 'Para afinar con el micrófono, actívalo. Las notas de referencia funcionan sin él.');
      let freq = 0, cents = 0, note = null, target = null, level = 0, smooth = 0, run = true, stream = null, repT = null;
      const names = (m) => T.disp(T.FLAT[T.mod12(m)]) + (Math.floor(m / 12) - 1);
      const set = () => TUNER_SETS[st.set][1];
      const renderStrings = () => {
        strs.innerHTML = '';
        set().forEach((m, i) => strs.append(h('div', { class: 'str-btn' + (st.lock === i ? ' on' : ''), onclick: () => { st.lock = st.lock === i ? -1 : i; refPlay(m); renderStrings(); } }, h('b', null, T.disp(T.FLAT[T.mod12(m)])), h('div', { style: { flex: 1 } }, h('div', null, 'Cuerda ' + (set().length - i)), h('div', { class: 'small muted' }, names(m) + ' · ' + hz(m).toFixed(1) + ' Hz')), icon('play'))));
      };
      const hz = m => S.a4 * Math.pow(2, (m - 69) / 12);
      const refPlay = m => { Audio.init().then(() => { Audio.note(m, 0, 1); clearInterval(repT); if (st.repeat) repT = setInterval(() => Audio.note(m, 0, 1), 2200); }); };
      const startMic = async () => {
        try {
          await Audio.init();
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
          const src = Audio.ctx.createMediaStreamSource(stream); const an = Audio.ctx.createAnalyser(); an.fftSize = 4096; src.connect(an);
          const buf = new Float32Array(an.fftSize);
          micBtn.textContent = '● Micrófono activo'; micBtn.classList.add('danger');
          status.textContent = 'Toca una cuerda al aire y deja que suene. La aguja se pone verde cuando está afinada (±3 cents).';
          const loop = () => {
            if (!run || !stream) return;
            an.getFloatTimeDomainData(buf); let rms = 0; for (const x of buf) rms += x * x; rms = Math.sqrt(rms / buf.length); level = rms;
            const f = rms > 0.008 ? yin(buf, Audio.ctx.sampleRate) : 0;
            if (f > 25 && f < 1500) {
              freq = freq ? freq * 0.7 + f * 0.3 : f;
              const midiF = 69 + 12 * Math.log2(freq / S.a4);
              if (st.mode === 0) { const tun = set(); let best = 0; tun.forEach((m, i) => { if (Math.abs(m - midiF) < Math.abs(tun[best] - midiF)) best = i; }); const ti = st.lock >= 0 ? st.lock : best; target = tun[ti]; note = target; cents = (midiF - target) * 100; activeStr = ti; }
              else { note = Math.round(midiF); target = note; cents = (midiF - note) * 100; }
            } else if (rms < 0.004) { freq = 0; }
            requestAnimationFrame(loop);
          };
          loop();
        } catch (err) { status.textContent = 'Sin micrófono: puedes afinar de oído con las notas de referencia'; toast('No se pudo abrir el micrófono'); }
      };
      let activeStr = -1;
      const micBtn = h('button', { class: 'btn primary lg', onclick: () => { if (stream) { stopMic(); } else startMic(); } }, '🎤 Activar micrófono');
      const stopMic = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; micBtn.textContent = '🎤 Activar micrófono'; micBtn.classList.remove('danger'); freq = 0; };
      const draw = () => {
        if (!run) return; if (!cv.isConnected) { if (drew) { run = false; stopMic(); clearInterval(repT); return; } requestAnimationFrame(draw); return; } drew = true;
        const r = cv.getBoundingClientRect(); const d = devicePixelRatio || 1; if (cv.width !== Math.round(r.width * d)) { cv.width = r.width * d; cv.height = r.height * d; }
        const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, r.width, r.height);
        const cx = r.width / 2, cy = r.height * 0.86, R = Math.min(r.width * 0.42, r.height * 0.74);
        smooth += ((freq ? Math.max(-50, Math.min(50, cents)) : 0) - smooth) * 0.18;
        const ok = freq && Math.abs(cents) <= 3;
        // arco
        for (let k = -50; k <= 50; k += 2) {
          const a = -Math.PI / 2 + (k / 50) * (Math.PI * 0.42); const big = k % 10 === 0;
          const col = Math.abs(k) <= 3 ? '#46f0a2' : Math.abs(k) <= 15 ? '#ffc857' : '#ff5a7a';
          c.strokeStyle = col; c.globalAlpha = big ? 0.95 : 0.45; c.lineWidth = big ? 3 : 2;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * R * (big ? 0.84 : 0.88), cy + Math.sin(a) * R * (big ? 0.84 : 0.88)); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke();
          if (big) { c.globalAlpha = 0.7; c.fillStyle = '#c5cbe8'; c.font = '600 11px Outfit'; c.textAlign = 'center'; c.fillText((k > 0 ? '+' : '') + k, cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76 + 4); }
        }
        c.globalAlpha = 1;
        // aguja
        const a = -Math.PI / 2 + (smooth / 50) * (Math.PI * 0.42); const ncol = ok ? '#46f0a2' : Math.abs(smooth) <= 15 ? '#ffc857' : '#ff5a7a';
        c.save(); c.shadowColor = freq ? ncol : 'transparent'; c.shadowBlur = 24; c.strokeStyle = freq ? ncol : 'rgba(200,210,255,.3)'; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.95); c.stroke(); c.restore();
        c.fillStyle = '#e8ecff'; c.beginPath(); c.arc(cx, cy, 9, 0, 7); c.fill();
        // nota
        c.textAlign = 'center'; c.fillStyle = ok ? '#46f0a2' : '#fff'; c.font = `800 ${R * 0.34}px Outfit`;
        if (ok) { c.save(); c.shadowColor = '#46f0a2'; c.shadowBlur = 40; }
        if (note != null && freq) c.fillText(T.disp(T.FLAT[T.mod12(note)]), cx, cy - R * 0.36); else { c.fillStyle = 'rgba(200,210,255,.25)'; c.fillText('·', cx, cy - R * 0.36); } if (ok) c.restore();
        c.font = '600 15px Inter'; c.fillStyle = '#9aa3c7';
        c.fillText(freq ? `${freq.toFixed(1)} Hz   ·   ${Math.round(cents) > 0 ? '+' : ''}${Math.round(cents)} cents` : (stream ? 'Toca una cuerda al aire' : 'Micrófono apagado'), cx, cy - R * 0.2);
        c.font = '700 15px Inter'; c.fillStyle = ok ? '#46f0a2' : '#ffc857';
        c.fillText(freq ? (ok ? '✓ Afinada' : cents < 0 ? 'Baja · aprieta (sube) la cuerda' : 'Alta · afloja (baja) la cuerda') : '', cx, cy - R * 0.08);
        // nivel
        c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(20, r.height - 16, r.width - 40, 6); c.fillStyle = '#3ee6ff'; c.fillRect(20, r.height - 16, Math.min(1, level * 8) * (r.width - 40), 6);
        if (st.mode === 0) [...strs.children].forEach((el, i) => el.style.borderColor = freq && activeStr === i ? (ok ? 'rgba(70,240,162,.8)' : 'rgba(255,200,87,.7)') : '');
        requestAnimationFrame(draw);
      };
      let drew = false; requestAnimationFrame(draw);
      const setSel = h('select', { class: 'sel' }, ...TUNER_SETS.map((t, i) => h('option', { value: i }, t[0]))); setSel.value = st.set; setSel.onchange = () => { st.set = +setSel.value; st.lock = -1; renderStrings(); };
      const a4 = h('b', null, S.a4 + ' Hz');
      v.append(h('div', { class: 'tuner-wrap' },
        h('div', { class: 'stack' }, h('div', { class: 'panel glow', style: { padding: '14px' } }, cv), h('div', { class: 'panel pad' }, h('div', { class: 'row' }, micBtn, h('div', { style: { flex: 1 } }, status)))),
        h('div', { class: 'stack' },
          h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Modo'), seg(['Guitarra (por cuerdas)', 'Cromático'], st.mode, i => st.mode = i),
            h('div', { class: 'ttl', style: { marginTop: '16px' } }, 'Afinación'), setSel,
            h('div', { class: 'ttl', style: { marginTop: '16px' } }, 'Calibración'), h('div', { class: 'row' }, h('span', { class: 'muted' }, 'La4 ='), a4, range(430, 450, S.a4, 1, x => { S.a4 = x; a4.textContent = x + ' Hz'; App.save(); renderStrings(); })),
            h('div', { style: { marginTop: '14px' } }, toggle('Repetir la nota de referencia', st.repeat, x => { st.repeat = x; if (!x) clearInterval(repT); }))),
          h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Cuerdas · toca una para oír su nota'), strs))));
      renderStrings();
      this.leave = () => { run = false; stopMic(); clearInterval(repT); };
    } };
  function yin(buf, sr) {
    const n = Math.floor(buf.length / 2); const d = new Float32Array(n); let best = -1;
    for (let tau = 1; tau < n; tau++) { let s = 0; for (let i = 0; i < n; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } d[tau] = s; }
    d[0] = 1; let run = 0; for (let tau = 1; tau < n; tau++) { run += d[tau]; d[tau] = d[tau] * tau / (run || 1); }
    for (let tau = 2; tau < n; tau++) if (d[tau] < 0.12) { while (tau + 1 < n && d[tau + 1] < d[tau]) tau++; best = tau; break; }
    if (best < 0) return 0;
    const x0 = d[best - 1], x1 = d[best], x2 = d[best + 1] || x1; const a = (x0 + x2 - 2 * x1) / 2, b = (x2 - x0) / 2;
    const t = a ? best - b / (2 * a) : best; return sr / t;
  }

  // ═════════════════════════ ESTUDIO ═════════════════════════
  const studio = { title: 'Estudio', sub: 'Graba progresiones y rasgueos con tu guitarra, exporta, entrena el oído y crea tus propios acordes y arpegios',
    st: { tab: 0 },
    render(v) {
      const st = this.st; Audio.init();
      const body = h('div');
      const tabs = chips(['🎤 Grabar progresión y rasgueo', 'Exportar', 'Mis acordes y arpegios', 'Oído musical'], st.tab, i => { st.tab = i; this.leave && this.leave(); draw(); });
      const draw = () => { body.innerHTML = ''; [recTab, exportTab, chordsTab, earTab][st.tab].call(this, body); };
      v.append(h('div', { class: 'stack' }, h('div', { class: 'panel pad' }, tabs), body)); draw();
    } };
  function sourceProg() {
    const pr = prog.st ? prog.current() : null; const src = [];
    if (pr) src.push({ label: 'Progresiones: ' + pr.name, get: () => ({ items: prog.items(pr), rhythm: prog.st.rhythm || Rhythm.forStyle(pr.style)[0], bpm: prog.st.bpm || pr.bpm, root: T.pcOf(prog.keyName(pr)), semis: T.diatonicMap(T.scaleForMode(pr.minor ? 5 : 0)), name: pr.name }) });
    if (S.editor && S.editor.chords.length) src.push({ label: 'Prestados: ' + S.editor.name, get: () => { const e = S.editor; const kn = T.KEY_MAJOR[e.key]; return { items: e.chords.map(x => itemFor(T.Chord.decode(x), kn)), rhythm: (e.rhythm && Rhythm.find(e.rhythm)) || Rhythm.POP, bpm: e.bpm || 100, root: T.pcOf(kn), semis: T.diatonicMap(T.scaleForMode(e.mode)), name: e.name }; } });
    if (!src.length) src.push({ label: 'Pop: Axis (I–V–vi–IV)', get: () => { const p = G.Armonia.STYLES[0].progs[0]; return { items: p.tokens.split(' ').map(t => itemFor(T.parseRoman(t), p.key)), rhythm: Rhythm.POP, bpm: p.bpm, root: T.pcOf(p.key), semis: T.MAJOR, name: p.name }; } });
    return src;
  }
  function exportTab(body) {
    const src = sourceProg(); let si = 0, reps = 2, bass = true, drums = true;
    const box = h('div', { class: 'panel pad glow' });
    const go = async kind => {
      const s = src[si].get(); const opts = { bass, drums, scaleRoot: s.root, scaleSemis: s.semis };
      const safe = s.name.replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/g, '').trim() || 'armonia';
      if (kind === 'midi') { G.UI.download(G.ArmoniaExport.midiFile(s.items, s.rhythm, s.bpm, reps, opts), safe + '.mid'); toast('MIDI exportado: guitarra, bajo, melodía y batería en pistas separadas'); }
      else { toast('Renderizando el audio…', 8000); const blob = await G.ArmoniaExport.renderWav(s.items, s.rhythm, s.bpm, reps, opts); G.UI.download(blob, safe + '.wav'); toast('WAV exportado con las guitarras reales'); }
    };
    const chart = () => { const s = src[si].get(); G.UI.printDoc(s.name, d => { const st = d.createElement('style'); st.textContent = "body{font-family:'Segoe UI',Roboto,sans-serif;padding:30px}#c{display:flex;flex-wrap:wrap;gap:18px}#c>div{text-align:center}.n{font-size:24px;font-weight:700}"; d.head.append(st); d.body.innerHTML = '<h1></h1><p></p><div id=c></div>'; d.body.querySelector('h1').textContent = s.name; d.body.querySelector('p').textContent = s.rhythm.name + ' · ' + s.bpm + ' BPM'; const c = d.getElementById('c'); s.items.forEach(it => { const div = d.createElement('div'); div.innerHTML = '<div class=n></div>'; div.firstChild.textContent = it.name; const svg = chordDiagram(it.frets, { root: it.rootPc, w: 110, h: 128 }); svg.innerHTML = svg.innerHTML.replace(/rgba\(2[0-9]{2},2[0-9]{2},255,[0-9.]+\)/g, '#333').replace(/#e9e3d0/g, '#111'); div.append(svg); c.append(div); }); }); };
    box.append(h('div', { class: 'ttl' }, 'Exportar progresión'), h('div', { class: 'row', style: { marginBottom: '12px' } }, h('label', { class: 'lbl' }, 'Progresión'), chips(src.map(s => s.label), 0, i => si = i)),
      h('div', { class: 'row', style: { marginBottom: '16px', gap: '16px' } }, h('label', { class: 'lbl' }, 'Vueltas'), chips(['1', '2', '4', '8'], 1, i => reps = [1, 2, 4, 8][i]), toggle('Bajo', true, x => bass = x), toggle('Batería', true, x => drums = x)),
      h('div', { class: 'tiles' },
        h('div', { class: 'tile', onclick: () => go('midi') }, icon('download'), h('h3', null, 'MIDI multipista'), h('p', null, 'Guitarra, bajo, melodía y batería por separado, al tempo de la progresión. Ábrelo en Ableton, Maschine o cualquier DAW.')),
        h('div', { class: 'tile', onclick: () => go('wav') }, icon('wave'), h('h3', null, 'Audio WAV'), h('p', null, 'Mezcla estéreo de 16 bits con las guitarras reales, el bajo, la batería y la reverb de la app.')),
        h('div', { class: 'tile', onclick: chart }, icon('prog'), h('h3', null, 'Hoja de acordes / PDF'), h('p', null, 'Los diagramas de la progresión listos para imprimir o guardar como PDF.'))));
    body.append(box, h('div', { class: 'hint', style: { marginTop: '10px' } }, 'Se exporta la progresión tal y como la tienes en la pantalla de origen: tonalidad, acordes cambiados, ritmo, fraseos y tempo.'));
  }
  // ── Mis acordes: pisa el mástil, nombra el acorde, graba arpegios tocando las cuerdas
  function nameChord(frets) {
    const mids = V.midis(frets); if (mids.length < 2) return null;
    const pcs = new Set(mids.map(m => T.mod12(m))); const bass = T.mod12(mids[0]); let best = null;
    for (const root of pcs) for (const [id, q] of T.Q) {
      const need = T.chordPcs(root, id); const set = new Set(need);
      const missing = need.filter(p => !pcs.has(p)).length; const extra = [...pcs].filter(p => !set.has(p)).length;
      if (extra) continue; const score = missing * 3 + (root === bass ? 0 : 1) + need.length * 0.01 - (missing === 0 ? 0.5 : 0);
      if (missing > 1) continue;
      if (!best || score < best.score) best = { root, q: id, score };
    }
    if (!best) return null;
    return { root: best.root, q: best.q, symbol: T.disp(T.FLAT[best.root]) + T.Q.get(best.q).sym + (best.root !== bass ? '/' + T.disp(T.FLAT[bass]) : '') };
  }
  function chordsTab(body) {
    let frets = [-1, 3, 2, 0, 1, 0]; let steps = 8; let cells = new Array(8).fill(0); let rec = false, mode = 0, cursor = 0; const undo = [];
    const nameEl = h('div', { class: 'big', style: { fontSize: '34px' } }); const sub = h('div', { class: 'muted' });
    const diag = h('div');
    const fb = new Fretboard({ height: 250, frets: 15, lefty: S.lefty, live: true, onTap: (s, f) => {
      if (rec) { pluck(s); return; }
      frets[s] = frets[s] === f ? -1 : f; refresh(); Audio.note(V.STD[s] + f);
    } });
    const grid = h('div');
    const pluck = s => {
      if (frets[s] < 0) { toast('Esa cuerda no suena en este acorde'); return; }
      Audio.note(V.STD[s] + frets[s], 0, 0.95); undo.push(cells.slice());
      if (mode === 0) { cells[cursor] = 1 << s; cursor = (cursor + 1) % steps; }
      else { const t = (performance.now() - loopStart) / stepMs; const k = T.mod(Math.round(t), steps); cells[k] |= 1 << s; }
      paintGrid();
    };
    let loopStart = 0, stepMs = 250, loopT = null, lastK = -1;
    const startRec = () => {
      rec = true; cells = new Array(steps).fill(0); cursor = 0; recBtn.textContent = '■ Parar grabación'; recBtn.classList.add('danger');
      info.textContent = mode === 0 ? '● Toca las cuerdas en el mástil: cada una entra en la siguiente casilla' : '● Un compás de cuenta y luego graba en bucle a tu ritmo';
      if (mode === 1) { Audio.init(); stepMs = 60000 / bpm * 4 / steps; loopStart = performance.now() + stepMs * steps; lastK = -999; loopT = setInterval(tick, 8); }
      paintGrid();
    };
    const stopRec = () => { rec = false; clearInterval(loopT); recBtn.textContent = '● Grabar tocando el mástil'; recBtn.classList.remove('danger'); info.textContent = 'Grabado. Escúchalo, retoca las casillas o guárdalo.'; playStep = -1; paintGrid(); };
    let playStep = -1, bpm = 90;
    const tick = () => {
      const k = Math.floor((performance.now() - loopStart) / stepMs); if (k === lastK) return; lastK = k;
      const per = Math.max(1, steps / 4);
      if (k < 0) { const kk = k + steps; if (kk % per === 0) Audio.drum(kk === 0 ? 1 : 2, 0, 0.8); return; }
      const st = k % steps; playStep = st; if (st % per === 0) Audio.drum(st === 0 ? 1 : 2, 0, st === 0 ? 0.55 : 0.35);
      for (let s = 0; s < 6; s++) if (cells[st] & (1 << s) && frets[s] >= 0) Audio.note(V.STD[s] + frets[s], 0, 0.75);
      paintGrid();
    };
    const paintGrid = () => {
      grid.innerHTML = '';
      for (let s = 5; s >= 0; s--) {
        const row = h('div', { style: { display: 'grid', gridTemplateColumns: `50px repeat(${steps}, 1fr)`, gap: '4px', marginBottom: '4px' } }, h('div', { class: 'small', style: { color: G.UI.IV_COLORS[(s * 2) % 12], fontWeight: 700, alignSelf: 'center' } }, (s === 5 ? T.disp(T.FLAT[T.mod12(V.STD[s])]).toLowerCase() : T.disp(T.FLAT[T.mod12(V.STD[s])])) + (frets[s] < 0 ? ' ✕' : ' ' + frets[s])));
        for (let k = 0; k < steps; k++) {
          const on = cells[k] & (1 << s); const isCur = (rec && mode === 0 && k === cursor) || k === playStep;
          row.append(h('div', { style: { height: '30px', borderRadius: '8px', cursor: 'pointer', border: '1px solid ' + (isCur ? '#ff5a7a' : k % (steps / 4) === 0 ? 'rgba(160,180,255,.3)' : 'rgba(160,180,255,.1)'), background: on ? 'linear-gradient(160deg,#3ee6ff,#8b6cff)' : 'rgba(255,255,255,.03)', boxShadow: on ? '0 0 14px -4px #3ee6ff' : 'none' }, onmousedown: () => { undo.push(cells.slice()); cells[k] ^= 1 << s; if (cells[k] & (1 << s) && frets[s] >= 0) Audio.note(V.STD[s] + frets[s]); paintGrid(); } }));
        }
        grid.append(row);
      }
    };
    const refresh = () => {
      const n = nameChord(frets); nameEl.textContent = n ? n.symbol : '¿?'; sub.textContent = n ? T.Q.get(n.q).name + ' · ' + frets.map(x => x < 0 ? 'x' : x).join(' ') : 'Pisa al menos dos cuerdas';
      diag.innerHTML = ''; diag.append(chordDiagram(frets, { root: n ? n.root : null, w: 150, h: 172, labels: !!n }));
      fb.setMarks(frets.map((f, s) => f >= 0 ? { s, f, color: n ? ivColor(V.STD[s] + f - n.root) : '#3ee6ff', label: T.disp(T.FLAT[T.mod12(V.STD[s] + f)]) } : null).filter(Boolean)); // en el mástil, el nombre de cada nota
      paintGrid(); renderMine();
    };
    const recBtn = h('button', { class: 'btn primary', onclick: () => rec ? stopRec() : startRec() }, '● Grabar tocando el mástil');
    // 🎤 grabar el arpegio con la guitarra real (micrófono): acorde + qué cuerda suena en cada paso
    const micArp = () => {
      if (!G.Listen) return; if (rec) stopRec();
      G.Listen.recDialog({ title: '🎤 Grabar un arpegio con la guitarra', sub: 'Pisa el acorde en tu guitarra y toca el arpegio nota a nota al ritmo de la claqueta (un compás). Armonía reconoce el acorde y qué cuerda suena en cada paso.',
        bpm, beats: 4, beatSec: b => 60 / b, bars: 1, barsOpts: [1],
        extra: () => h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Pasos del compás'), seg(['8', '12', '16'], [8, 12, 16].indexOf(steps), i => { steps = [8, 12, 16][i]; })),
        arp: true,
        analyse: (x, sr, a) => ({ ns: G.Listen.notes(x, sr), ch: G.Listen.chordOf(x, sr, 0.05, x.length / sr), bpm: a.bpm }),
        render: (res, box, close) => {
          const ms = res.ns.map(n => n.midi);
          if (!res.ns.length) { box.append(h('div', { class: 'hint' }, 'No he oído notas sueltas. Toca nota a nota, más cerca del micrófono, y vuelve a probar.')); return; }
          const has = f => { const set = new Set(f.map((x, s2) => x >= 0 ? V.STD[s2] + x : -1)); return ms.filter(m => set.has(m)).length; };
          // forma: la que tienes pisada en pantalla si explica las notas; si no, la del acorde reconocido que más notas contiene
          // la forma que tienes pisada en pantalla manda: solo se cambia si no explica ni la mitad de lo que has tocado
          const hasPc = f => { const set = new Set(f.map((x, s2) => x >= 0 ? T.mod12(V.STD[s2] + x) : -1)); return ms.filter(m => set.has(T.mod12(m))).length; };
          let best = frets.slice(), bs = has(best);
          const c = res.ch[0];
          if (c && (frets.filter(f => f >= 0).length < 2 || hasPc(frets) < ms.length * 0.5)) V.forChord(c.root, c.q).forEach(f => { const sc = has(f); if (sc > bs) { bs = sc; best = f.slice(); } });
          // si aún faltan notas, añade cuerdas libres que suenen esas notas en trastes cercanos
          const n = steps; const stepSec = 4 * 60 / res.bpm / n; const cl = new Array(n).fill(0);
          const cpcs = new Set(best.map((f, s2) => f >= 0 ? T.mod12(V.STD[s2] + f) : -1).filter(x => x >= 0)); if (c) T.chordPcs(c.root, c.q).forEach(x => cpcs.add(x));
          res.ns.forEach(nt => {
            const k = Math.round(nt.t / stepSec); if (k < 0 || k >= n) return;
            // 1) la cuerda pisada que da esa nota exacta; 2) si llegó en otra octava, la cuerda con esa misma nota;
            // 3) una cuerda libre solo si la nota es del acorde y cae cerca de la forma; si no, no es una nota tuya y se descarta
            let sBest = -1, d = 99; for (let s2 = 0; s2 < 6; s2++) if (best[s2] >= 0) { const m = V.STD[s2] + best[s2]; const dd = m === nt.midi ? 0 : T.mod12(m - nt.midi) === 0 ? Math.abs(m - nt.midi) : 99; if (dd < d) { d = dd; sBest = s2; } }
            if (sBest < 0 && cpcs.has(T.mod12(nt.midi))) { const fr = best.filter(f => f > 0); const lo = fr.length ? Math.min(...fr) : 0; for (let s2 = 0; s2 < 6; s2++) { const f = nt.midi - V.STD[s2]; if (best[s2] < 0 && f >= 0 && f <= 15 && (f === 0 || Math.abs(f - lo) <= 4)) { best[s2] = f; sBest = s2; break; } } }
            if (sBest >= 0) cl[k] |= 1 << sBest;
          });
          const nm = nameChord(best);
          const pat = cl.map(m => { const v = []; for (let s2 = 5; s2 >= 0; s2--) if (m & (1 << s2)) v.push(6 - s2); return v.length ? v.join('+') : '·'; }).join(' ');
          box.append(h('div', { class: 'hint' }, 'Acorde: ' + (nm ? nm.symbol : (c ? T.disp(T.FLAT[c.root]) + T.Q.get(c.q).sym : '¿?')) + ' · ' + res.ns.length + ' notas · cuerdas por paso: ' + pat),
            h('div', { class: 'row', style: { marginTop: '12px', gap: '8px' } },
              h('button', { class: 'btn gold', onclick: () => { frets = best; cells = cl; bpm = Math.round(res.bpm); close(); refresh(); info.textContent = 'Arpegio grabado con la guitarra. Escúchalo, retoca las casillas y guárdalo en Mis acordes o en Mis ritmos.'; } }, '✓ Usar el acorde y el arpegio'),
              h('button', { class: 'btn', onclick: () => { cells = cl; close(); refresh(); } }, 'Solo el arpegio')));
        } });
    };
    const info = h('div', { class: 'hint' }, 'Pisa un acorde en el mástil (toca un traste para ponerlo o quitarlo). Después pulsa «🎤 Grabar con la guitarra» y toca el arpegio en tu guitarra, o «Grabar tocando el mástil» para tocar las cuerdas en la pantalla.');
    const playArp = () => { Audio.init().then(() => { const sp = 60 / bpm * 4 / steps; for (let rep = 0; rep < 2; rep++) for (let k = 0; k < steps; k++) for (let s = 0; s < 6; s++) if (cells[k] & (1 << s) && frets[s] >= 0) Audio.note(V.STD[s] + frets[s], (rep * steps + k) * sp, 0.85); }); };
    const toGtr = () => { const snd = []; for (let s = 0; s < 6; s++) if (frets[s] >= 0) snd.push(s); let g = ''; for (const m of cells) { const ss = snd.filter(s => m & (1 << s)); g += !ss.length ? '-' : ss.length > 1 ? 'D' : String(snd.indexOf(ss[0]) + 1); } return g; };
    const mineBox = h('div', { class: 'cards' });
    const renderMine = () => {
      mineBox.innerHTML = '';
      if (!S.myChords.length) { mineBox.append(h('div', { class: 'hint' }, 'Aún no has guardado acordes.')); return; }
      S.myChords.forEach((c, i) => mineBox.append(h('div', { class: 'ccard mini', onclick: () => { frets = c.frets.slice(); cells = c.cells ? c.cells.slice() : new Array(steps).fill(0); steps = cells.length || 8; refresh(); soundChord(frets); } },
        h('div', { class: 'x', onclick: e => { e.stopPropagation(); S.myChords.splice(i, 1); App.save(); renderMine(); } }, '✕'), h('div', { class: 'nm' }, c.name), chordDiagram(c.frets, { w: 76, h: 88 }), c.cells && c.cells.some(Boolean) ? h('div', { class: 'rn' }, '♪ con arpegio') : null)));
    };
    body.append(h('div', { class: 'stack' },
      h('div', { class: 'panel pad glow' }, h('div', { class: 'row', style: { gap: '22px' } }, diag, h('div', { class: 'col', style: { flex: 1 } }, nameEl, sub,
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => soundChord(frets) }, icon('play'), 'Rasgueo'), h('button', { class: 'btn', onclick: () => Audio.init().then(() => Audio.arpeggio(frets)) }, icon('music'), 'Arpegio'),
          h('button', { class: 'btn', onclick: () => { frets = [-1, -1, -1, -1, -1, -1]; refresh(); } }, 'Limpiar'),
          h('button', { class: 'btn gold', onclick: () => { const n = nameChord(frets); promptBox('Guardar en Mis acordes', 'Nombre', n ? n.symbol : G.I18n.t('Mi acorde'), nm => { S.myChords.unshift({ name: nm, frets: frets.slice(), cells: cells.slice() }); App.save(); renderMine(); toast('Guardado en Mis acordes'); }); } }, icon('save'), 'Guardar acorde'))))),
      h('div', { class: 'panel', style: { padding: '12px' } }, fb.el),
      h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Arpegio de este acorde'),
        h('div', { class: 'row', style: { marginBottom: '10px' } }, h('button', { class: 'btn gold', title: 'Toca el arpegio con tu guitarra: Armonía lo escucha y lo escribe', onclick: micArp }, '🎤 Grabar con la guitarra'), recBtn, seg(['Paso a paso', 'En directo (con metrónomo)'], 0, i => { if (rec) stopRec(); mode = i; }),
          h('button', { class: 'btn sm', onclick: () => { if (rec && mode === 0) { undo.push(cells.slice()); cells[cursor] = 0; cursor = (cursor + 1) % steps; paintGrid(); } } }, '⏭ Silencio'),
          h('button', { class: 'btn sm', onclick: () => { if (undo.length) { cells = undo.pop(); paintGrid(); } } }, icon('undo'), 'Deshacer'),
          seg(['8 pasos', '12 pasos', '16 pasos'], 0, i => { steps = [8, 12, 16][i]; cells = new Array(steps).fill(0); cursor = 0; paintGrid(); }),
          h('button', { class: 'btn', onclick: playArp }, icon('play'), 'Escuchar')),
        info, h('div', { style: { height: '10px' } }), grid,
        h('div', { class: 'foot', style: { justifyContent: 'flex-start' } }, h('button', { class: 'btn gold', onclick: () => {
          if (!cells.some(Boolean)) { toast('El patrón está vacío'); return; }
          const n = nameChord(frets);
          promptBox('Guardar en ★ Mis ritmos', 'Nombre del ritmo', 'Arpegio ' + (n ? n.symbol : ''), nm => { const r = Rhythm.custom(nm, steps === 12 ? 4 : 4, steps, 0, toGtr(), 'R' + '-'.repeat(steps - 1), '', '', ''); G.Shared.saveUserRhythm(r); toast('Guardado en ★ Mis ritmos: «' + nm + '». Úsalo en Progresiones o Prestados.'); });
        } }, icon('save'), 'Guardar en Mis ritmos (para tus progresiones)'))),
      h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Mis acordes'), mineBox)));
    refresh();
    studio.leave = () => { clearInterval(loopT); rec = false; };
  }
  // ── Oído musical
  // ── 🎤 Grabar una progresión rasgueada con la guitarra: acordes por compás + rasgueo
  function guessKey(cs) {
    // cs: [{root, q}] → { tonic, minor } que mejor explica los acordes
    const minorQ = q => /^m(?!aj)/.test(q) || q === 'dim' || q === 'm7b5';
    let best = null;
    for (let t = 0; t < 12; t++) for (const minor of [false, true]) {
      const deg = minor ? [[0, 1], [2, 2], [3, 0], [5, 1], [7, 1], [7, 0], [8, 0], [10, 0]] : [[0, 0], [2, 1], [4, 1], [5, 0], [7, 0], [9, 1], [11, 2]];
      let sc = 0;
      cs.forEach((c, i) => {
        const rel = T.mod12(c.root - t); const kind = c.q === 'dim' || c.q === 'm7b5' || c.q === 'dim7' ? 2 : minorQ(c.q) ? 1 : 0;
        if (deg.some(([r, k]) => r === rel && (k === kind || (k !== 1 && kind !== 1 && k + kind === 2)))) sc += 2; else if (deg.some(([r]) => r === rel)) sc += 0.5;
        if (rel === 0 && (i === 0 || i === cs.length - 1)) sc += 1.5;
      });
      if (!best || sc > best.sc + 1e-9) best = { tonic: t, minor, sc };
    }
    return best || { tonic: 0, minor: false };
  }
  function recTab(body) {
    const self = this; const st = this.st;
    const player = App.player({ onChord: i => { [...grid.children].forEach((c, j) => c.classList.toggle('now', j === i)); }, onStop: () => { [...grid.children].forEach(c => c.classList.remove('now')); pb.sync(); } });
    self.leave = () => player.stop();
    let beats = (S.studioRec && S.studioRec.beats) || 4, sub = (S.studioRec && S.studioRec.sub) || 2, bpm = (S.studioRec && S.studioRec.bpm) || 90;
    const grid = h('div', { class: 'rec-bars' }); const out = h('div', { class: 'stack' });
    const keyOf = r => (r.minor ? T.KEY_MINOR : T.KEY_MAJOR)[keyIndexOf(T.KEY_MAJOR[r.tonic], false)] || T.KEY_MAJOR[r.tonic];
    const toChord = (r, c) => { const rel = T.mod12(c.root - r.tonic); return new T.Chord(rel, [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6][rel], c.q, -1); };
    const rhythmOf = (r, name) => {
      const steps = r.beats * r.sub; const g = (r.gtr || '').padEnd(steps, '-').slice(0, steps);
      const half = Math.max(1, steps / 2); const bass = ('R' + '-'.repeat(half - 1) + '5' + '-'.repeat(half - 1)).slice(0, steps);
      let k = '', sn = '', hh = ''; for (let i = 0; i < steps; i++) { const on = i % r.sub === 0; const b = Math.floor(i / r.sub); k += on && b % 2 === 0 ? 'K' : '-'; sn += on && b % 2 === 1 ? 'S' : '-'; hh += 'h'; }
      return Rhythm.custom(name || '🎤 Rasgueo grabado', r.beats, steps, 0, g, bass, k, sn, hh);
    };
    const items = r => r.bars.map(b => { const c = toChord(r, b); return itemFor(c, T.KEY_MAJOR[r.tonic]); });
    const pb = playButton(() => player);
    pb.onclick = () => Audio.init().then(() => { const r = S.studioRec; if (!r) return; if (player.playing) { player.stop(); return pb.sync(); }
      player.rhythm = rhythmOf(r); player.setItems(items(r)); player.setBpm(r.bpm); player.loop = true; player.bass = r.bass !== false; player.drums = !!r.drums; player.start(); pb.sync(); });
    const record = () => {
      if (!G.Listen) return;
      G.Listen.recDialog({ strum: true, title: '🎤 Grabar una progresión con su rasgueo', sub: 'Rasguea los acordes al ritmo de la claqueta (un acorde por compás). Armonía reconoce cada acorde y el rasgueo que tocas.',
        bpm, beats, beatSec: b => 60 / b, bars: 4, barsOpts: [2, 4, 8, 16],
        extra: () => h('div', { class: 'row', style: { gap: '18px' } },
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Compás'), seg(['2/4', '3/4', '4/4'], [2, 3, 4].indexOf(beats), i => beats = [2, 3, 4][i])),
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Rejilla del rasgueo'), seg(['Corcheas', 'Semicorcheas'], sub === 2 ? 0 : 1, i => sub = i ? 4 : 2))),
        analyse: (x, sr, a) => { bpm = Math.round(a.bpm); return G.Listen.progression(x, sr, { bpm: a.bpm, beats: a.beats, bars: a.bars, t0: 0, steps: a.beats * sub, split: false }); },
        render: (res, box, close) => {
          const cs = res.bars.map(b => b[0] || null); let last = null; const filled = cs.map(c => (c ? (last = c) : last) || { root: 0, q: 'maj' });
          if (!res.bars.some(b => b.length)) { box.append(h('div', { class: 'hint' }, 'No he reconocido ningún acorde. Rasguea más fuerte o más cerca del micrófono y vuelve a probar.')); return; }
          const k = guessKey(filled);
          S.studioRec = { tonic: k.tonic, minor: k.minor, bars: filled.map(c => ({ root: c.root, q: c.q })), gtr: res.gtr, strums: res.strums, beats, sub, bpm, bass: true, drums: false };
          App.save(); close(); draw(); toast('Progresión y rasgueo reconocidos: revísalos y guárdalos');
        } });
    };
    const draw = () => {
      out.innerHTML = ''; grid.innerHTML = ''; player.stop();
      const r = S.studioRec;
      const head = h('div', { class: 'panel pad glow' }, h('div', { class: 'ttl' }, '🎤 Grabar progresión y rasgueo con la guitarra'),
        h('div', { class: 'hint', style: { marginBottom: '12px' } }, 'Pulsa «Grabar», espera el compás de claqueta y rasguea tu progresión (un acorde por compás). Armonía escribe los acordes y tu rasgueo; después puedes escucharlo, corregir cualquier acorde y guardarlo en Mis progresiones, en Mis ritmos o llevarlo a Componer.'),
        h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn gold', onclick: record }, r ? '● Grabar otra vez' : '● Grabar con la guitarra'), r ? pb : null));
      out.append(head);
      if (!r) { out.append(h('div', { class: 'empty' }, h('b', null, 'Aún no has grabado nada'), 'Usa el micrófono del ordenador, de la tablet o del móvil. Con auriculares puedes activar la claqueta mientras tocas.')); return; }
      const kn = T.KEY_MAJOR[r.tonic];
      r.bars.forEach((c, bi) => {
        const ch = toChord(r, c);
        grid.append(h('div', { class: 'rec-bar' }, h('small', null, 'Compás ' + (bi + 1)),
          h('button', { class: 'chip big', title: 'Toca para cambiarlo', onclick: () => G.Shared.chordChooser({ key: kn, mode: r.minor ? 5 : 0, current: ch, title: 'Compás ' + (bi + 1), okLabel: 'Cambiar a' }, nc => {
            r.bars[bi] = { root: T.mod12(r.tonic + nc.rel), q: nc.q }; App.save(); draw(); soundChord(itemFor(nc, kn).frets); }) }, ch.name(kn)),
          h('div', { class: 'rec-strum' }, ((r.strums && r.strums[bi]) || '').split('').map(x => ({ D: '↓', d: '↓', U: '↑', u: '↑', '-': '·' }[x] || x)).join(' '))));
      });
      let gtr = r.gtr || '';
      const gIn = h('input', { class: 'inp', value: gtr, style: { width: '220px', fontFamily: 'monospace' }, oninput: e => { r.gtr = e.target.value.replace(/[^DdUuXxPp\-]/g, ''); App.save(); arrows.textContent = view(r.gtr); } });
      const view = g => (g || '').split('').map(x => ({ D: '↓', d: '↓', U: '↑', u: '↑', '-': '·' }[x] || x)).join(' ');
      const arrows = h('div', { class: 'rec-strum big' }, view(r.gtr));
      const keySel = h('select', { class: 'sel' }); for (let t = 0; t < 12; t++) for (const m of [false, true]) keySel.append(h('option', { value: t + (m ? 'm' : '') }, T.disp(T.KEY_MAJOR[t]) + (m ? ' menor' : ' mayor')));
      keySel.value = r.tonic + (r.minor ? 'm' : ''); keySel.onchange = () => { r.tonic = parseInt(keySel.value, 10); r.minor = keySel.value.endsWith('m'); App.save(); draw(); };
      const name = () => 'Grabada ' + new Date().toLocaleDateString('es-ES') + ' ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
      const saveRhythm = n => { const rr = rhythmOf(r, '🎤 ' + n); G.Shared.saveUserRhythm(rr); return rr; };
      const encs = () => r.bars.map(c => toChord(r, c).encode());
      const toProgs = () => promptBox('Guardar en Mis progresiones', 'Nombre de la progresión', name(), n => {
        const rr = saveRhythm(n); S.userProgs.unshift({ name: n, author: S.author || 'Yo', key: kn, minor: r.minor, mode: r.minor ? 5 : 0, chords: encs(), rhythm: rr.name, bpm: r.bpm, style: 'Pop' });
        App.save(); toast('Guardada en «★ Mis progresiones» con su rasgueo'); });
      const toRhythms = () => promptBox('Guardar el rasgueo', 'Nombre del ritmo', G.I18n.t('Mi rasgueo'), n => { saveRhythm(n); toast('Rasgueo guardado en «Mis ritmos»'); });
      const toCompose = () => {
        const rr = saveRhythm(name());
        if (!S.song) App.screens.componer.song();
        const song = S.song; const empty = !song.sections.some(x => x.bars.some(b => b.c.length));
        const sec = { id: Math.random().toString(36).slice(2, 10), type: 'Verso', name: 'Grabada', bars: encs().map(e => ({ c: [e], lyric: '' })), rhythm: rr.name, lick: null, bass: true, drums: true, repeat: 1 };
        if (empty) { song.sections = [sec]; song.bpm = r.bpm; song.mode = r.minor ? 5 : 0; song.key = keyIndexOf(kn, r.minor); }
        else { song.sections.push(sec); if (keyIndexOf(kn, r.minor) !== song.key || (r.minor ? 5 : 0) !== song.mode) { const kk = (song.mode === 5 || [1, 2, 5, 6, 7, 8].includes(song.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[song.key]; const off = T.mod12(r.tonic - T.pcOf(kk)); sec.bars = r.bars.map(c => { const rel = T.mod12(c.root - T.pcOf(kk)); return { c: [new T.Chord(rel, [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6][rel], c.q, -1).encode()], lyric: '' }; }); void off; } }
        App.screens.componer.sel.sec = song.sections.length - 1; App.screens.componer.sel.bar = 0;
        App.save(); App.go('componer'); toast('Añadida como sección «Grabada» de tu canción, con tu rasgueo');
      };
      const toStrumEd = () => {
        S.strum = { name: G.I18n.t('Mi rasgueo'), beats: r.beats, steps: r.beats * r.sub, swing: 0, gtr: (r.gtr || '').padEnd(r.beats * r.sub, '-').slice(0, r.beats * r.sub), chords: r.bars.map(c => toChord(r, c).roman().replace(/♭/g, 'b').replace(/♯/g, '#').replace('(maj7)', 'maj7')), key: r.tonic, bpm: r.bpm, bass: true, drums: false };
        App.save(); const ts = App.screens.tablatura; if (ts) { ts.st.mode = 2; App.go('tablatura'); }
      };
      out.append(h('div', { class: 'panel pad' },
        h('div', { class: 'row', style: { marginBottom: '10px', gap: '14px' } }, h('div', { class: 'ttl', style: { margin: 0 } }, 'Lo que has tocado'), h('span', { class: 'small muted' }, r.bars.length + ' compases · ' + r.beats + '/4 · ' + r.bpm + ' bpm'), h('div', { style: { flex: 1 } }),
          h('label', { class: 'lbl' }, 'Tonalidad'), keySel),
        h('div', { class: 'hint' }, 'Toca un acorde para cambiarlo. Debajo de cada compás, el rasgueo que he oído.'), grid,
        h('div', { class: 'row', style: { marginTop: '14px', gap: '10px' } }, h('span', { class: 'lbl' }, 'Rasgueo'), arrows, gIn, h('span', { class: 'small muted' }, 'D/U abajo/arriba fuerte · d/u suave · - silencio')),
        h('div', { class: 'row', style: { marginTop: '10px', gap: '14px' } }, toggle('Bajo', r.bass !== false, x => { r.bass = x; App.save(); }), toggle('Batería', !!r.drums, x => { r.drums = x; App.save(); })),
        h('div', { class: 'row', style: { marginTop: '16px', gap: '8px', flexWrap: 'wrap' } },
          h('button', { class: 'btn gold', onclick: toProgs }, '★ Guardar en Mis progresiones'),
          h('button', { class: 'btn primary', onclick: toCompose }, icon('compose'), 'Llevar a Componer'),
          h('button', { class: 'btn', onclick: toRhythms }, icon('music'), 'Guardar solo el rasgueo'),
          h('button', { class: 'btn', onclick: toStrumEd }, '⇅ Abrir en el editor de rasgueos'),
          h('button', { class: 'btn danger', onclick: () => { S.studioRec = null; App.save(); draw(); } }, icon('trash'), 'Borrar'))));
    };
    body.append(out); draw();
  }
  function earTab(body) {
    const kinds = ['Intervalos', 'Acordes', 'Grados en la tonalidad'];
    let kind = 0, q = null, score = 0, total = 0, streak = 0;
    const IV = ['2ª menor', '2ª mayor', '3ª menor', '3ª mayor', '4ª justa', 'Tritono', '5ª justa', '6ª menor', '6ª mayor', '7ª menor', '7ª mayor', 'Octava'];
    const CH = ['maj', 'm', '7', 'maj7', 'm7', 'dim', 'aug', 'sus4', 'm7b5'];
    const DG = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
    const box = h('div', { class: 'panel pad glow' }); const ans = h('div', { class: 'chips', style: { marginTop: '14px' } }); const msg = h('div', { class: 'big', style: { minHeight: '34px', marginTop: '14px' } });
    const sc = h('div', { class: 'row' });
    const updScore = () => { sc.innerHTML = ''; sc.append(h('span', { class: 'badge g' }, 'Aciertos ' + score + ' / ' + total), h('span', { class: 'badge c' }, 'Racha ' + streak), h('span', { class: 'badge m' }, total ? Math.round(score * 100 / total) + ' %' : '—')); };
    const play = () => {
      if (!q) return; Audio.init().then(() => {
        if (kind === 0) { Audio.note(q.a, 0); Audio.note(q.a + q.v + 1, 0.7); }
        else if (kind === 1) { const f = V.forChord(q.r, CH[q.v])[0]; Audio.strum(f); setTimeout(() => Audio.arpeggio(f, 0.14), 900); }
        else { const kn = T.KEY_MAJOR[q.r]; const cs = [T.parseRoman('I'), T.parseRoman('IV'), T.parseRoman('V'), T.parseRoman('I')]; cs.forEach((c, i) => setTimeout(() => Audio.strum(itemFor(c, kn).frets, true, 0.7), i * 450)); setTimeout(() => Audio.strum(itemFor(T.parseRoman(DG[q.v].replace('°', 'o')), kn).frets), 2200); }
      });
    };
    const next = () => {
      msg.textContent = ''; msg.style.color = '';
      q = kind === 0 ? { a: 52 + Math.floor(Math.random() * 12), v: Math.floor(Math.random() * 12) } : kind === 1 ? { r: Math.floor(Math.random() * 12), v: Math.floor(Math.random() * CH.length) } : { r: Math.floor(Math.random() * 12), v: Math.floor(Math.random() * 7) };
      ans.innerHTML = '';
      const labels = kind === 0 ? IV : kind === 1 ? CH.map(x => T.Q.get(x).name) : DG;
      labels.forEach((l, i) => ans.append(h('button', { class: 'chip', onclick: ev => {
        total++; const ok = i === q.v; if (ok) { score++; streak++; } else streak = 0; updScore();
        ev.target.style.borderColor = ok ? '#46f0a2' : '#ff5a7a'; ev.target.style.boxShadow = ok ? '0 0 18px -4px #46f0a2' : '0 0 18px -4px #ff5a7a';
        msg.textContent = ok ? '✓ ¡Correcto!' : '✗ Era: ' + labels[q.v]; msg.style.color = ok ? '#46f0a2' : '#ff7a8f';
        if (ok) setTimeout(() => { next(); play(); }, 900);
      } }, l)));
    };
    box.append(h('div', { class: 'ttl' }, 'Entrenamiento auditivo'), chips(kinds, 0, i => { kind = i; next(); }), h('div', { class: 'row', style: { marginTop: '16px', gap: '14px' } },
      h('button', { class: 'play', onclick: play }, icon('play')), h('button', { class: 'btn', onclick: () => { next(); play(); } }, icon('right'), 'Otra'), sc), ans, msg);
    body.append(box, h('div', { class: 'hint', style: { marginTop: '10px' } }, 'Pulsa ▶ para escuchar y elige la respuesta. En «Grados» suena primero una cadencia I–IV–V–I para situar la tonalidad.'));
    updScore(); next();
  }

  Object.assign(App.screens, { escalas: scales, progresiones: prog, prestados: editor, quintas: circle, afinador: tuner, estudio: studio });
})(window);

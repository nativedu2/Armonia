// Armazón de la app: estado guardado, raíl de navegación, ajustes (notación, sonido, cejilla, datos)
// y diálogos compartidos (acorde, préstamos, calidad, ritmos, fraseos y editor de ritmos).
'use strict';
(function (G) {
  const { T, V, Rhythm, L, P } = G.Armonia;
  const { h, icon, toast, modal, header, confirmBox, promptBox, menuAt, chips, seg, toggle, range, chordDiagram, ORIGIN_COLORS } = G.UI;
  const Audio = G.ArmoniaAudio;

  // ───────── estado persistente ─────────
  const KEY = 'armonia-win-v1';
  const S = Object.assign({
    latin: false, instrument: 0, capo: 0, noBarre: false, volume: 0.9,
    userRhythms: [], userProgs: [], editorSaved: [], editor: null, myChords: [], screen: 'progresiones',
    prog: { style: 0, prog: 0 }, collapsed: {}, lefty: false, a4: 440, author: ''
  }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
  let saveT;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn(e); } }, 150); };
  function applySettings() {
    T.latin = S.latin; V.capo = S.capo; V.noBarre = S.noBarre;
    Audio.setChoice(S.instrument); Audio.setVolume(S.volume);
    Rhythm.USER = S.userRhythms.map(o => Rhythm.fromJSON(o));
  }
  function saveUserRhythm(r) { Rhythm.saveUser(r); S.userRhythms = Rhythm.USER.map(x => x.toJSON()); save(); }
  function deleteUserRhythm(name) { Rhythm.deleteUser(name); S.userRhythms = Rhythm.USER.map(x => x.toJSON()); save(); }

  // ───────── helpers musicales ─────────
  const qSym = q => T.Q.get(q).sym;
  function chordName(rootPc, q, key) {
    // nombre con la ortografía de la tonalidad si se puede
    if (key) { const l = T.letterOf(key); for (let k = 0; k < 7; k++) { const s = T.spell(l + k, rootPc); if (s.length <= 2 && T.pcOf(s) === rootPc && !s.includes('##')) { const d = T.mod12(rootPc - T.pcOf(key)); if (T.mod12(T.MAJOR[k] - d) <= 1 || T.mod12(d - T.MAJOR[k]) <= 1) return T.disp(s) + qSym(q); } } }
    return T.disp(T.FLAT[rootPc]) + qSym(q);
  }
  function itemFor(chord, key, shapeIdx) {
    const root = chord.rootPc(key); const vs = V.forChord(root, chord.q);
    const frets = vs[Math.min(vs.length - 1, shapeIdx || 0)] || [-1, -1, -1, -1, -1, -1];
    return { frets, rootPc: root, q: chord.q, name: chord.name(key), rhythm: null, dia: null, chord };
  }
  function soundChord(frets) { Audio.init().then(() => { Audio.resume(); Audio.strum(frets); }); }

  // ───────── diálogo de acorde: digitaciones habituales + CAGED ─────────
  function chordDialog(rootPc, q, opts = {}) {
    Audio.init();
    modal((b, close) => {
      let tab = 0, sel = 0; const name = opts.name || chordName(rootPc, q, opts.key);
      const notes = T.chordNotes(T.FLAT[rootPc], q).map(n => T.disp(n));
      const pills = h('div', { class: 'note-pills' });
      T.Q.get(q).tones.forEach((t, i) => pills.append(h('div', { class: 'npill', onclick: () => Audio.note(48 + T.mod12(rootPc - 0) + T.tone(t)[0] + (rootPc > 6 ? -12 : 0)) }, h('b', null, notes[i]), h('small', null, T.intervalLabel(t)))));
      const body = h('div');
      const big = h('div', { style: { display: 'flex', gap: '22px', alignItems: 'center' } });
      const render = () => {
        body.innerHTML = '';
        const list = tab === 0 ? V.forChord(rootPc, q).map((f, i) => ({ f, label: 'Digitación ' + (i + 1) + (V.lowFret(f) === 0 || f.some(x => x === 0) ? ' · abierta' : ' · traste ' + V.lowFret(f)) }))
          : V.caged(rootPc, q).map(c => ({ f: c.frets, label: 'Forma de ' + c.shape + ' · traste ' + c.position() + (c.exact ? '' : ' (aprox.)') }));
        sel = Math.min(sel, list.length - 1);
        const grid = h('div', { class: 'cards' });
        list.forEach((v, i) => {
          const card = h('div', { class: 'ccard mini' + (i === sel ? ' sel' : ''), onclick: () => { sel = i; render(); soundChord(v.f); } },
            chordDiagram(v.f, { root: rootPc, w: 84, h: 98 }), h('div', { class: 'rn' }, v.label));
          grid.append(card);
        });
        const cur = list[sel];
        big.innerHTML = '';
        big.append(chordDiagram(cur.f, { root: rootPc, w: 170, h: 196, labels: true }),
          h('div', { class: 'col' }, h('div', { class: 'big' }, cur.label), h('div', { class: 'muted small' }, cur.f.map(x => x < 0 ? 'x' : x).join(' ')),
            h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => soundChord(cur.f) }, icon('play'), 'Rasgueo'),
              h('button', { class: 'btn', onclick: () => Audio.init().then(() => Audio.arpeggio(cur.f)) }, icon('music'), 'Arpegio')),
            opts.onUse ? h('button', { class: 'btn gold', onclick: () => { close(); opts.onUse(sel, cur.f); } }, icon('check'), opts.useLabel || 'Usar este acorde') : null));
        body.append(grid);
      };
      b.append(header(name, T.Q.get(q).name + (V.capo ? ' · cejilla en el traste ' + V.capo : ''), close),
        h('div', { class: 'grid2', style: { alignItems: 'center', marginBottom: '16px' } }, big, h('div', { class: 'col' }, h('div', { class: 'ttl' }, 'Notas'), pills)),
        seg(['Habituales', 'Método CAGED'], 0, i => { tab = i; sel = 0; render(); }), h('div', { style: { height: '12px' } }), body);
      render();
    }, { size: 'lg' });
  }

  // ───────── elegir calidad ─────────
  function qualityPicker(rootPc, cur, onPick) {
    modal((b, close) => {
      const groups = [['TRÍADAS', ['maj', 'm', 'dim', 'aug', '5']], ['SÉPTIMAS', ['7', 'maj7', 'm7', 'm7b5', 'dim7', 'mMaj7']], ['SEXTAS', ['6', 'm6']], ['SUSPENDIDOS', ['sus2', 'sus4', '7sus4']], ['NOVENAS Y EXTENSIONES', ['add9', '9', 'm9', 'maj9', '13', '7b9', '7#9', 'm11']]];
      b.append(header('Cambiar calidad', 'Toca una opción para escucharla; luego «Usar este acorde».', close));
      let pick = cur; const prev = h('div', { class: 'row', style: { gap: '18px', margin: '8px 0 14px' } });
      const show = () => { prev.innerHTML = ''; const f = V.forChord(rootPc, pick)[0]; prev.append(chordDiagram(f, { root: rootPc, w: 120, h: 138, labels: true }), h('div', { class: 'col' }, h('div', { class: 'big' }, chordName(rootPc, pick)), h('div', { class: 'muted' }, T.Q.get(pick).name + ' · ' + T.Q.get(pick).tones.map(T.intervalLabel).join(' ')))); };
      for (const [g, qs] of groups) {
        b.append(h('div', { class: 'group-h' }, g));
        const row = h('div', { class: 'chips' });
        qs.forEach(q => row.append(h('button', { class: 'chip' + (q === cur ? ' on' : ''), onclick: () => { b.querySelectorAll('.chip').forEach(c => c.classList.remove('on')); row.children[qs.indexOf(q)].classList.add('on'); pick = q; show(); soundChord(V.forChord(rootPc, q)[0]); } }, chordName(rootPc, q))));
        b.append(row);
      }
      b.append(prev, h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => { close(); onPick(pick); } }, 'Usar este acorde')));
      show();
    }, { size: 'sm' });
  }

  // ───────── elegir acorde prestado (paleta completa) ─────────
  function borrowPicker(key, mode, onPick) {
    modal((b, close) => {
      let seventh = false, pick = null;
      const body = h('div');
      const render = () => {
        body.innerHTML = '';
        for (const [title, list, origin] of T.palette(mode, seventh)) {
          body.append(h('div', { class: 'group-h', style: { color: ORIGIN_COLORS[origin] } }, title));
          const row = h('div', { class: 'cards' });
          for (const c of list) { const el = miniChordCard(c, key, () => { pick = c; body.querySelectorAll('.ccard').forEach(x => x.classList.remove('sel')); el.classList.add('sel'); soundChord(itemFor(c, key).frets); }); row.append(el); }
          body.append(row);
        }
      };
      b.append(header('Sustituir acorde', 'Elige un acorde prestado, un dominante secundario o un sustituto. Toca uno para escucharlo; luego «Usar este acorde».', close),
        seg(['Tríadas', 'Cuatriadas'], 0, i => { seventh = i === 1; render(); }), h('div', { style: { height: '8px' } }), body,
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => { if (!pick) { toast('Toca primero un acorde para elegirlo'); return; } close(); onPick(pick.copy()); } }, 'Usar este acorde')));
      render();
    }, { size: 'lg' });
  }
  // ───────── elegir un acorde tocando (sin arrastrar) ─────────
  // opts: { key, mode, title, sub, suggested:[{chord, note}], current: Chord, okLabel, actions:[{label, run, danger}], chain:{label, on, set} }
  const LETTER_OF_REL = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
  let chooserTab = null, chooserSeventh = false;
  function chordChooser(opts, onPick) {
    const key = opts.key, mode = opts.mode || 0;
    modal((b, close) => {
      let pick = opts.current ? opts.current.copy() : null;
      let anyRoot = pick ? pick.rootPc(key) : T.pcOf(key), anyQ = pick ? pick.q : 'maj';
      const HEARD = '🎤 Lo que has tocado'; let heard = [];
      const baseTabs = [...(opts.suggested && opts.suggested.length ? ['Sugeridos'] : []), 'De la tonalidad', 'Prestados y color', 'Cualquier acorde'];
      let tabs = baseTabs.slice();
      const absToChord = (root, q) => { const rel = T.mod12(root - T.pcOf(key)); return new T.Chord(rel, LETTER_OF_REL[rel], q, -1); };
      const micBtn = h('button', { class: 'btn sm primary mic-btn', title: 'Toca el acorde con la guitarra y Armonía lo reconoce' }, '🎤 Tócalo con la guitarra');
      micBtn.onclick = async () => {
        if (!G.Listen) return;
        body.innerHTML = ''; const meter = h('div', { class: 'rec-meter' }, h('i')); const m = h('div', { class: 'rec-msg' }, 'Abriendo el micrófono…');
        body.append(h('div', { class: 'rec-live' }, h('div', { class: 'rec-big' }, '🎸'), m, meter)); micBtn.disabled = true;
        try {
          const list = await G.Listen.listenChord(v => { meter.firstChild.style.width = Math.min(100, v * 400) + '%'; }, t => m.textContent = t);
          if (!list.length) throw new Error('No he reconocido ningún acorde');
          heard = list.slice(0, 8).map((c, i) => ({ chord: absToChord(c.root, c.q), note: i === 0 ? 'el más probable' : Math.round(Math.max(0, c.score) * 100) + ' %' }));
          tabs = [HEARD, ...baseTabs]; tab = HEARD; pick = heard[0].chord.copy(); soundChord(itemFor(pick, key).frets);
        } catch (e) { toast((e && e.message) || 'No se pudo usar el micrófono'); }
        micBtn.disabled = false; render();
      };
      let tab = tabs.includes(chooserTab) ? chooserTab : tabs[0];
      const body = h('div', { class: 'chooser-body' });
      const okBtn = h('button', { class: 'btn gold big-ok' });
      const syncOk = () => { okBtn.textContent = pick ? (opts.okLabel || 'Poner') + ' ' + pick.name(key) : 'Toca un acorde'; okBtn.disabled = !pick; };
      const use = () => { if (!pick) return; close(); onPick(pick.copy()); };
      okBtn.onclick = use;
      const card = (c, note) => {
        const el = miniChordCard(c, key, () => {
          if (pick && el.classList.contains('sel')) { use(); return; } // segundo toque = poner
          pick = c.copy(); body.querySelectorAll('.ccard').forEach(x => x.classList.remove('sel')); el.classList.add('sel');
          soundChord(itemFor(c, key).frets); syncOk(); renderQ();
        }, note ? h('div', { class: 'rn', style: { fontSize: '10.5px' } }, note) : null);
        if (pick && pick.same(c)) el.classList.add('sel');
        return el;
      };
      const sev = c => { const map = { maj: c.letterOff === 4 ? '7' : 'maj7', m: 'm7', dim: 'm7b5' }; if (!chooserSeventh || !map[c.q]) return c; const n = c.copy(); n.q = map[c.q]; n.label = null; return n; };
      const anyChord = () => { const rel = T.mod12(anyRoot - T.pcOf(key)); return new T.Chord(rel, LETTER_OF_REL[rel], anyQ, -1); };
      const render = () => {
        body.innerHTML = '';
        tabBar.innerHTML = ''; tabBar.append(chips(tabs, tabs.indexOf(tab), i => { tab = tabs[i]; if (tab !== 'Cualquier acorde' && tab !== HEARD) chooserTab = tab; render(); }));
        if (tab !== 'Cualquier acorde' && tab !== HEARD) tabBar.append(seg(['Tríadas', 'Con 7ª'], chooserSeventh ? 1 : 0, i => { chooserSeventh = i === 1; render(); }));
        tabBar.append(h('div', { style: { flex: 1 } }), micBtn);
        if (tab === HEARD) {
          body.append(h('div', { class: 'hint', style: { marginBottom: '8px' } }, 'Esto es lo que he oído (el primero es el más probable). Si no es exacto, toca otro o cambia el tipo abajo.'));
          const row = h('div', { class: 'cards' }); heard.forEach(({ chord, note }) => row.append(card(chord, note))); body.append(row);
        } else if (tab === 'Sugeridos') {
          const row = h('div', { class: 'cards' }); opts.suggested.forEach(({ chord, note }) => row.append(card(sev(chord), note))); body.append(row);
        } else if (tab === 'De la tonalidad') {
          const row = h('div', { class: 'cards' }); T.harmonizeMode(mode, chooserSeventh).forEach(c => row.append(card(c))); body.append(row);
        } else if (tab === 'Prestados y color') {
          T.palette(mode, chooserSeventh).slice(1).forEach(([title, list, origin]) => {
            body.append(h('div', { class: 'group-h', style: { color: ORIGIN_COLORS[origin] } }, title));
            const row = h('div', { class: 'cards' }); list.forEach(c => row.append(card(c))); body.append(row);
          });
        } else {
          const prev = h('div', { class: 'cards' });
          const show = () => { pick = anyChord(); anyQ = pick.q; prev.innerHTML = ''; const el = card(pick); el.classList.add('sel'); prev.append(el); syncOk(); renderQ(); soundChord(itemFor(pick, key).frets); };
          body.append(h('div', { class: 'group-h' }, 'NOTA (y abajo eliges el tipo: 7, maj7, m7, sus4, 9…)'), chips(T.FLAT.map(n => T.disp(n)), anyRoot, i => { anyRoot = i; show(); }),
            h('div', { style: { height: '10px' } }), prev);
          if (pick) { const el = card(pick); el.classList.add('sel'); prev.append(el); }
        }
        syncOk(); renderQ();
      };
      // todos los tipos de acorde para la nota elegida (séptimas, sextas, sus, novenas…)
      const QGROUPS = [['Tríadas', ['maj', 'm', 'dim', 'aug', '5']], ['Séptimas', ['7', 'maj7', 'm7', 'm7b5', 'dim7', 'mMaj7', '7sus4']], ['Sextas', ['6', 'm6']], ['Suspendidos', ['sus2', 'sus4']], ['Novenas y más', ['add9', '9', 'm9', 'maj9', '7b9', '7#9', 'm11', '13']]];
      const qBox = h('div', { class: 'qpanel' });
      const renderQ = () => {
        qBox.innerHTML = '';
        qBox.append(h('div', { class: 'qpanel-h' }, pick ? 'Tipo de acorde para ' + T.disp(pick.root(key)) + ' — toca para cambiarlo' : 'Tipo de acorde: elige primero un acorde o una nota'));
        for (const [g, qs] of QGROUPS) {
          const row = h('div', { class: 'qrow' }, h('span', { class: 'qlbl' }, g));
          qs.forEach(q => row.append(h('button', { class: 'chip' + (pick && pick.q === q ? ' on' : ''), disabled: !pick, title: T.Q.get(q).name,
            onclick: () => { if (!pick) return; const n = pick.copy(); n.q = q; n.label = null; pick = n; anyQ = q; soundChord(itemFor(pick, key).frets);
              body.querySelectorAll('.ccard.sel').forEach(x => x.classList.remove('sel'));
              if (tab === 'Cualquier acorde') { const pv = body.querySelector('.cards'); pv.innerHTML = ''; const el = card(pick); el.classList.add('sel'); pv.append(el); }
              syncOk(); renderQ(); } }, (pick ? T.disp(pick.root(key)) : '') + (q === 'maj' ? '' : T.Q.get(q).sym) + (q === 'maj' ? (pick ? '' : 'Mayor') : ''))));
          qBox.append(row);
        }
        if (pick && !body.querySelector('.ccard.sel')) { const pv = h('div', { class: 'cards qprev' }); const el = card(pick); el.classList.add('sel'); pv.append(el); qBox.append(pv); }
      };
      const tabBar = h('div', { class: 'row', style: { marginBottom: '10px', gap: '10px' } });
      const acts = h('div', { class: 'row chooser-acts' }, ...(opts.actions || []).filter(Boolean).map(a => h('button', { class: 'btn sm' + (a.danger ? ' danger' : ''), onclick: () => { close(); a.run(); } }, a.label)));
      const chain = opts.chain ? toggle(opts.chain.label, opts.chain.on, x => opts.chain.set(x)) : null;
      b.append(header(opts.title || 'Elegir acorde', opts.sub || 'Toca un acorde para escucharlo; tócalo otra vez (o pulsa el botón) para ponerlo.', close),
        tabBar, body, qBox, (opts.actions || []).filter(Boolean).length ? acts : null,
        h('div', { class: 'foot' }, chain, h('div', { style: { flex: 1 } }), h('button', { class: 'btn', onclick: close }, 'Cancelar'), okBtn));
      render();
    }, { size: 'lg chooser' });
  }
  function miniChordCard(c, key, onClick, extra) {
    const it = itemFor(c, key);
    const col = c.origin >= 0 ? ORIGIN_COLORS[c.origin] : null;
    const el = h('div', { class: 'ccard mini', onclick: onClick, title: c.origin >= 0 ? T.ORIGIN_NAMES[c.origin] : '' },
      col ? h('i', { class: 'tag', style: { background: col, boxShadow: '0 0 10px ' + col } }) : null,
      h('div', { class: 'nm' }, c.name(key)), h('div', { class: 'rn' }, c.roman()),
      chordDiagram(it.frets, { root: it.rootPc, w: 76, h: 88 }), extra || null);
    return el;
  }

  // ───────── elegir ritmo ─────────
  function rhythmPicker(style, cur, onPick) {
    modal((b, close) => {
      const all = Rhythm.all(); const cats = [...all.keys()];
      let cat = style && Rhythm.BY_STYLE.has(style) ? -1 : 0;
      const list = h('div', { class: 'list', style: { maxHeight: '56vh', overflow: 'auto' } });
      const tabs = h('div', { class: 'chips', style: { marginBottom: '12px' } });
      const labels = [...(style ? ['Del estilo ' + style] : []), ...cats];
      const render = () => {
        list.innerHTML = '';
        const rs = cat === -1 ? Rhythm.forStyle(style) : Rhythm.expand(all.get(cats[cat]));
        for (const r of rs) {
          const isVar = r.name.includes(' · ');
          list.append(h('div', { class: 'li' + (cur && cur.name === r.name ? ' on' : ''), style: { paddingLeft: isVar ? '30px' : '12px' }, onclick: () => { close(); onPick(r); } },
            h('b', { style: { fontWeight: isVar ? 500 : 650, color: isVar ? 'var(--muted)' : '' } }, r.label()),
            h('span', { class: 'meta' }, (r.beats === 12 ? 'compás de 12' : r.beats === 2 && r.steps % 3 === 0 ? '6/8' : r.beats + '/4') + (r.swing > 0 ? ' · swing' : '') + (r.hasDrums() ? ' · batería' : ''))));
        }
      };
      labels.forEach((l, i) => tabs.append(h('button', { class: 'chip' + ((style ? i - 1 : i) === cat ? ' on' : ''), onclick: () => { cat = style ? i - 1 : i; [...tabs.children].forEach((c, j) => c.classList.toggle('on', j === i)); render(); } }, l)));
      b.append(header('Ritmos', Rhythm.totalCount() + ' ritmos para elegir. Las variaciones (arpegiado, palm-mute, medio tiempo, acústico, walking bass) están junto a cada ritmo.', close), tabs, list);
      render();
    }, { size: '' });
  }

  // ───────── elegir fraseo ─────────
  function lickPicker(opts, onPick) {
    modal((b, close) => {
      const cats = [...L.CATS, L.PATTERNS];
      let cat = Math.max(0, cats.indexOf(opts.cat || L.catForStyle(opts.style)));
      const list = h('div', { class: 'list', style: { maxHeight: '52vh', overflow: 'auto' } });
      const render = () => {
        list.innerHTML = '';
        list.append(h('div', { class: 'li' + (!opts.current ? ' on' : ''), onclick: () => { close(); onPick(null); } }, h('b', null, 'Sin fraseo')));
        for (const l of L.inCat(cats[cat])) {
          list.append(h('div', { class: 'li' + (opts.current === l ? ' on' : '') },
            h('button', { class: 'btn icon sm ghost', title: 'Escuchar', onclick: e => { e.stopPropagation(); previewLick(l); } }, icon('play')),
            h('div', { style: { flex: 1, cursor: 'pointer' }, onclick: () => { close(); onPick(l); } }, h('b', null, l.name), h('div', { class: 'small muted' }, l.desc)),
            h('span', { class: 'badge' }, l.scaleName)));
        }
      };
      b.append(header(opts.title || 'Fraseo', 'Escucha un fraseo con ▶ y tócalo para elegirlo.', close), chips(cats, cat, i => { cat = i; render(); }), h('div', { style: { height: '10px' } }), list);
      render();
    });
  }
  let prevPlayer;
  function previewLick(l) {
    Audio.init().then(() => {
      if (prevPlayer) prevPlayer.stop();
      const r = L.apply(Rhythm.custom('x', 4, 8, 0, '', '', '', '', ''), l, 0);
      const it = { frets: [-1, -1, -1, -1, -1, -1], rootPc: 9, q: 'm', rhythm: r, dia: T.diatonicMap(l.scale) };
      prevPlayer = new G.ArmoniaPlayer({}); prevPlayer.loop = false; prevPlayer.setScale(9, T.diatonicMap(l.scale)); prevPlayer.setItems([it]); prevPlayer.setBpm(96); prevPlayer.start();
    });
  }

  // ───────── editor de ritmos ─────────
  const GTR_BRUSH = [['D', '↓ fuerte'], ['d', '↓ suave'], ['U', '↑ fuerte'], ['u', '↑ suave'], ['P', 'PM fuerte'], ['p', 'PM suave'], ['S', 'Corto'], ['s', 'Corto suave'], ['X', 'Apagado'], ['1', 'Nota 1'], ['2', 'Nota 2'], ['3', 'Nota 3'], ['4', 'Nota 4'], ['5', 'Nota 5'], ['6', 'Nota 6'], ['V', 'Boogie R5'], ['W', 'Boogie R6'], ['Y', 'Boogie R♭7'], ['-', 'Silencio']];
  const BASS_BRUSH = [['R', 'Raíz'], ['3', '3ª'], ['5', '5ª'], ['6', '6ª'], ['7', '7ª'], ['8', 'Octava'], ['L', 'Walking'], ['A', 'Aproximación'], ['-', 'Silencio']];
  const METERS = [['4/4', 4, 8], ['3/4', 3, 6], ['2/4', 2, 4], ['6/8', 2, 6], ['12/8', 4, 12], ['Compás de 12', 12, 12]];
  function rhythmEditor(base, ctx, onSaved) {
    Audio.init();
    let r = base ? base.clone() : Rhythm.custom(G.I18n.t('Mi ritmo'), 4, 8, 0, 'D-DU-UDU', 'R---5---', 'K---K---', '--S---S-', 'hhhhhhhh');
    if (!base || !base.user) r.name = base ? base.name + G.I18n.t(' (mío)') : G.I18n.t('Mi ritmo');
    let gB = 'D', bB = 'R', melMode = 0, melNote = 0, melArt = '-', oct = 0;
    const player = new G.ArmoniaPlayer({ onStep: (i, s) => { cur = s; paint(); } });
    let cur = -1;
    modal((b, close) => {
      const name = h('input', { class: 'inp', value: r.name, style: { width: '260px' } });
      const grid = h('div', { class: 'stepgrid panel', style: { padding: '12px' } });
      const scale = ctx && ctx.scale ? ctx.scale : T.SCALES[0];
      const melLabels = melMode === 0 ? null : null; void melLabels;
      const row = (label, color, str, onCell) => {
        const tr = h('div', { style: { display: 'grid', gridTemplateColumns: `110px repeat(${r.steps}, 1fr)`, gap: '3px', marginBottom: '3px' } }, h('div', { class: 'small', style: { color, fontWeight: 700, alignSelf: 'center' } }, label));
        for (let i = 0; i < r.steps; i++) {
          const ch = str.charAt(i); const on = ch !== '-';
          const beat = i % Math.max(1, Math.round(r.steps / (r.beats === 12 ? 12 : r.beats))) === 0;
          tr.append(h('div', { 'data-i': i, class: 'cell', style: { height: '34px', borderRadius: '8px', display: 'grid', placeItems: 'center', cursor: 'pointer', fontFamily: 'Outfit', fontWeight: 700, fontSize: '13px', border: '1px solid ' + (beat ? 'rgba(160,180,255,.28)' : 'rgba(160,180,255,.1)'), background: on ? `linear-gradient(160deg, ${color}, ${G.UI.shade(color, -0.45)})` : 'rgba(255,255,255,.03)', color: on ? '#0a0f22' : 'transparent', boxShadow: on ? `0 0 14px -4px ${color}` : 'none' }, onmousedown: () => onCell(i) }, labelOf(label, ch)));
        }
        return tr;
      };
      const labelOf = (row, ch) => {
        if (row === 'Melodía' && ch !== '-') { const c = ch.charCodeAt(0); if (c >= 97 && c <= 105) return scale.notes('C')[(c - 97) % scale.semis.length] ? T.intervalLabel(scale.tones[(c - 97) % scale.tones.length]) : ch; if (T.isDegreeToken(c)) return '♪'; return ch; }
        return ({ D: '↓', d: '↓', U: '↑', u: '↑', P: 'PM', p: 'pm', S: '•', s: '·', X: 'x' })[ch] || ch;
      };
      const set = (k, i, ch) => { const a = r[k].split(''); a[i] = a[i] === ch && ch !== '-' ? '-' : ch; r[k] = a.join(''); };
      function paint() {
        grid.innerHTML = '';
        grid.append(
          row('Guitarra', '#3ee6ff', r.gtr, i => { set('gtr', i, gB); paint(); }),
          row('Bajo', '#46f0a2', r.bass, i => { set('bass', i, bB); paint(); }),
          row('Bombo', '#ff4fd8', r.kick, i => { const a = r.kick.split(''); a[i] = a[i] === '-' ? 'K' : a[i] === 'K' ? 'k' : '-'; r.kick = a.join(''); paint(); }),
          row('Caja', '#ff7a8f', r.snare, i => { const a = r.snare.split(''); a[i] = a[i] === '-' ? 'S' : a[i] === 'S' ? 's' : '-'; r.snare = a.join(''); paint(); }),
          row('Charles', '#ffc857', r.hat, i => { const a = r.hat.split(''); a[i] = a[i] === '-' ? 'H' : a[i] === 'H' ? 'h' : '-'; r.hat = a.join(''); paint(); }),
          row('Melodía', '#ffb347', r.mel, i => {
            const a = r.mel.split(''), b2 = r.art.split('');
            const tok = melMode === 0 ? String.fromCharCode(97 + Math.min(8, melNote + oct * 7)) : String.fromCharCode(49 + melNote);
            if (a[i] === tok) { a[i] = '-'; b2[i] = '-'; } else { a[i] = tok; b2[i] = melArt; }
            r.mel = a.join(''); r.art = b2.join(''); paint();
          }));
        if (cur >= 0) grid.querySelectorAll(`.cell[data-i="${cur}"]`).forEach(c => { c.style.outline = '2px solid #fff'; c.style.outlineOffset = '-2px'; });
      }
      const meterIdx = Math.max(0, METERS.findIndex(m => m[1] === r.beats && m[2] === r.steps));
      const resize = (beats, steps) => { const re = s => { let o = ''; for (let i = 0; i < steps; i++) { const j = Math.floor(i * s.length / steps); o += (i * s.length) % steps === 0 ? s.charAt(j) : '-'; } return o; }; const n = Rhythm.custom(r.name, beats, steps, r.swing, re(r.gtr), re(r.bass), re(r.kick), re(r.snare), re(r.hat), re(r.mel), re(r.art)); r = n; paint(); };
      const melNotes = () => melMode === 0 ? scale.tones.slice(0, 9).map(T.intervalLabel) : ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
      const melBox = h('div');
      const renderMel = () => { melBox.innerHTML = ''; melBox.append(h('div', { class: 'row' }, seg(['Notas de la escala', 'Grados del acorde'], melMode, i => { melMode = i; melNote = 0; renderMel(); }), chips(melNotes(), melNote, i => melNote = i), seg(['Octava −', 'Media', 'Octava +'], 1, i => oct = i - 1)), h('div', { class: 'row', style: { marginTop: '8px' } }, h('span', { class: 'small muted' }, 'Técnica:'), chips(['Normal', '/ Slide', 'b Bend ½', 'B Bend 1', 'r Bend y soltar', 'h Ligado', 'v Vibrato'], 0, i => melArt = '-/bBrhv'.charAt(i)))); };
      renderMel();
      const play = h('button', { class: 'btn primary' }, icon('play'), 'Escuchar');
      play.onclick = () => {
        if (player.playing) { player.stop(); play.innerHTML = ''; play.append(icon('play'), 'Escuchar'); cur = -1; paint(); return; }
        const items = ctx && ctx.items && ctx.items.length ? ctx.items.map(it => ({ ...it, rhythm: null })) : [{ frets: [-1, 3, 2, 0, 1, 0], rootPc: 0, q: 'maj' }, { frets: [-1, 0, 2, 2, 1, 0], rootPc: 9, q: 'm' }];
        player.rhythm = r; player.setItems(items); player.setBpm(ctx && ctx.bpm || 100);
        player.setScale(ctx && ctx.root || 0, T.diatonicMap(scale)); player.start();
        play.innerHTML = ''; play.append(icon('stop'), 'Detener');
      };
      b.append(header('Editor de ritmos', 'Se escucha sobre la progresión actual, en bucle. Los cambios suenan desde el compás siguiente.', close),
        h('div', { class: 'row', style: { marginBottom: '12px' } }, h('label', { class: 'lbl' }, 'Nombre'), name, h('label', { class: 'lbl' }, 'Compás'),
          chips(METERS.map(m => m[0]), meterIdx, i => resize(METERS[i][1], METERS[i][2])),
          seg(['Corcheas', 'Semicorcheas'], r.steps > 8 && r.beats === 4 && r.steps !== 12 ? 1 : 0, i => { const m = METERS.find(x => x[1] === r.beats) || METERS[0]; resize(r.beats, i ? m[2] * 2 : m[2]); }),
          h('label', { class: 'lbl' }, 'Swing'), range(0, 40, Math.round(r.swing * 100), 1, v => r.swing = v / 100)),
        h('div', { class: 'row', style: { marginBottom: '8px' } }, h('span', { class: 'small muted', style: { width: '110px' } }, 'Pincel de guitarra'), chips(GTR_BRUSH.map(x => x[1]), 0, i => gB = GTR_BRUSH[i][0])),
        h('div', { class: 'row', style: { marginBottom: '8px' } }, h('span', { class: 'small muted', style: { width: '110px' } }, 'Pincel de bajo'), chips(BASS_BRUSH.map(x => x[1]), 0, i => bB = BASS_BRUSH[i][0])),
        h('div', { class: 'row', style: { marginBottom: '12px' } }, h('span', { class: 'small muted', style: { width: '110px' } }, 'Melodía'), melBox),
        grid,
        h('div', { class: 'foot' },
          h('button', { class: 'btn', onclick: () => lickPicker({ title: 'Insertar fraseo (sustituye la melodía y sus técnicas)', style: ctx && ctx.style }, l => { if (!l) return; const a = L.apply(r, l, 0); r = Rhythm.custom(r.name, a.beats, a.steps, a.swing, a.gtr, a.bass, a.kick, a.snare, a.hat, a.mel, a.art); paint(); toast('Fraseo insertado: ' + l.name); }) }, icon('music'), 'Insertar fraseo'),
          base && base.user ? h('button', { class: 'btn danger', onclick: () => confirmBox('Eliminar ritmo', 'Eliminar «' + base.name + '»', 'Eliminar', () => { deleteUserRhythm(base.name); player.stop(); close(); toast('Ritmo eliminado'); onSaved && onSaved(null); }, true) }, icon('trash'), 'Eliminar') : null,
          h('div', { style: { flex: 1 } }), play,
          h('button', { class: 'btn gold', onclick: () => {
            const n = name.value.trim(); if (!n) { toast('Ponle un nombre al ritmo'); return; }
            if (!(r.gtr + r.bass + r.mel).replace(/-/g, '').length) { toast('Pinta al menos una nota de melodía, guitarra o bajo'); return; }
            const out = Rhythm.custom(n, r.beats, r.steps, r.swing, r.gtr, r.bass, r.kick, r.snare, r.hat, r.mel, r.art);
            saveUserRhythm(out); player.stop(); close(); toast('Ritmo guardado: ' + n); onSaved && onSaved(out);
          } }, icon('save'), 'Guardar en Mis ritmos')));
      paint();
    }, { size: 'lg', onClose: () => player.stop() });
  }

  // ───────── ajustes ─────────
  function settingsMenu(which, el) {
    if (which === 'notation') menuAt(el, [{ header: 'Notación' }, { label: 'C D E (americana)', on: !S.latin, run: () => { S.latin = false; save(); applySettings(); App.refresh(); } }, { label: 'Do Re Mi (latina)', on: S.latin, run: () => { S.latin = true; save(); applySettings(); App.refresh(); } }]);
    if (which === 'sound') {
      const names = ['Automático (según estilo)', 'Guitarra acústica', 'Guitarra española (nylon)', 'Guitarra eléctrica', 'Eléctrica distorsionada', 'Sintetizada'];
      menuAt(el, [{ header: 'Sonido' }, ...names.map((n, i) => ({ label: n, on: S.instrument === i, run: () => { S.instrument = i; save(); applySettings(); App.updateTop(); Audio.init().then(() => soundChord([-1, 3, 2, 0, 1, 0])); } })),
        { label: 'Créditos de sonido', run: credits }]);
    }
    if (which === 'capo') {
      modal((b, close) => {
        b.append(header('Cejilla', 'Los acordes suenan en su tono real y se dibujan con la forma que tocas sobre la cejilla.', close));
        const ks = h('div', { class: 'keys' }); for (let i = 0; i < 12; i++) ks.append(h('button', { class: 'key' + (S.capo === i ? ' on' : ''), onclick: () => { S.capo = i; save(); applySettings(); [...ks.children].forEach((c, j) => c.classList.toggle('on', j === i)); App.refresh(); } }, i === 0 ? 'Sin' : String(i)));
        b.append(h('div', { class: 'ttl' }, 'Cejilla postiza (capo)'), ks, h('div', { class: 'sep' }),
          toggle('Sin barra: acordes abiertos y formas en las cuerdas agudas', S.noBarre, v => { S.noBarre = v; save(); applySettings(); App.refresh(); }),
          h('div', { class: 'foot' }, h('button', { class: 'btn primary', onclick: close }, 'Listo')));
      }, { size: 'sm' });
    }
    if (which === 'data') {
      menuAt(el, [{ header: 'Datos' },
        { label: '⟳ Sincronizar con otros dispositivos…', run: () => G.Sync && G.Sync.dialog() },
        { label: 'Exportar todos mis datos (ritmos, progresiones, canciones)…', run: () => G.UI.download(new Blob([JSON.stringify({ app: 'Armonia', v: 2, userRhythms: S.userRhythms, userProgs: S.userProgs, editorSaved: S.editorSaved, myChords: S.myChords, songs: S.songs || [] }, null, 1)], { type: 'application/json' }), 'armonia-datos.json') },
        { label: 'Importar y añadir…', run: () => importData(false) }, { label: 'Importar y reemplazar…', run: () => importData(true) }]);
    }
  }
  function importObject(o, replace) {
    const rh = o.userRhythms || o.rhythms || []; const pg = o.userProgs || o.progs || [];
    if (replace) { S.userRhythms = []; S.userProgs = []; S.editorSaved = []; }
    const names = new Set(S.userRhythms.map(r => r.name));
    for (const r of rh) if (r && r.name && !names.has(r.name)) { S.userRhythms.push(r); names.add(r.name); }
    S.userProgs.push(...pg); if (o.editorSaved) S.editorSaved.push(...o.editorSaved); if (o.myChords) S.myChords.push(...o.myChords);
    if (o.songs) { S.songs = S.songs || []; const ids = new Set(S.songs.map(x => x.id)); for (const sg of o.songs) if (!ids.has(sg.id)) S.songs.push(sg); }
    save(); applySettings(); App.refresh(); toast('Importados ' + rh.length + ' ritmos, ' + pg.length + ' progresiones' + (o.songs ? ' y ' + o.songs.length + ' canciones' : ''));
  }
  function importData(replace) {
    const inp = h('input', { type: 'file', accept: '.json,application/json' });
    inp.onchange = async () => {
      try {
        const o = JSON.parse(await inp.files[0].text());
        if (o.type === 'song') { window.__openShared(JSON.stringify(o)); return; }
        if (!o.userRhythms && !o.userProgs && !o.rhythms && !o.progs) throw new Error('x');
        importObject(o, replace);
      } catch (e) { toast('Ese archivo no es una exportación de Armonía'); }
    };
    inp.click();
  }
  function credits() {
    modal((b, close) => b.append(header('Créditos de sonido', null, close), h('p', { class: 'muted', style: { lineHeight: 1.6, whiteSpace: 'pre-line' } },
      'Muestras reales de instrumentos:\n\n• Guitarra acústica: University of Iowa Musical Instrument Samples\n• Guitarra eléctrica y bajo: Karoryfer Samples\n• Guitarra española: Freesound (quartertone, classicalguitar-multisampled)\n\nRecopiladas en tonejs-instruments © 2018 Nicholaus P. Brosowsky (licencia MIT).\n\nEn modo Automático se elige el instrumento según el estilo: española para flamenco, bossa o clásica; distorsionada para rock, grunge o metal; eléctrica para blues, funk o jazz; acústica para el resto.\n\nTipografías Outfit e Inter (SIL Open Font License).')), { size: 'sm' });
  }

  // ───────── armazón ─────────
  const NAV = [['componer', 'Componer', 'compose'], ['tablatura', 'Tablatura', 'tab'], ['escalas', 'Escalas', 'scales'], ['progresiones', 'Progresiones', 'prog'], ['prestados', 'Prestados', 'editor'], ['quintas', 'Quintas', 'circle'], ['afinador', 'Afinador', 'tuner'], ['estudio', 'Estudio', 'studio']];
  const App = {
    S, save, importObject: o => importObject(o, false), screens: {}, current: null, players: new Set(),
    start() {
      applySettings();
      const root = document.getElementById('app');
      const rail = h('nav', { class: 'rail' },
        h('div', { class: 'logo', title: 'Armonía', html: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M5 19c2-6 4-12 7-14 3 2 5 8 7 14"/><path d="M8 13h8"/><circle cx="12" cy="5" r="1.4" fill="#fff"/></svg>' }));
      this.navBtns = {};
      for (const [id, label, ic] of NAV) { const b = h('button', { class: 'nav', onclick: () => this.go(id) }, icon(ic), h('span', { class: 'nl' }, label), h('span', { class: 'ns' }, ({ componer: 'Crear', tablatura: 'Tabs', progresiones: 'Prog.', prestados: 'Prest.', afinador: 'Afinar' })[id] || label)); this.navBtns[id] = b; rail.append(b); }
      const meter = h('div', { class: 'meter', title: 'Nivel' }, h('i'));
      rail.append(h('div', { class: 'spacer' }), meter);
      const mi = meter.firstChild; (function m() { mi.style.height = Math.min(100, (Audio.meter || 0) * 130) + '%'; requestAnimationFrame(m); })();
      this.title = h('h1'); this.sub = h('div', { class: 'sub' });
      this.topBtns = h('div', { class: 'row' });
      const top = h('header', { class: 'top' }, h('div', null, this.title, this.sub), h('div', { class: 'grow' }), this.topBtns);
      this.view = h('section', { class: 'view' });
      root.append(rail, h('main', { class: 'main' }, top, this.view));
      this.updateTop();
      document.addEventListener('keydown', e => {
        if (e.target.matches('input, textarea, select')) return;
        if (e.code === 'Space') { e.preventDefault(); const s = this.screens[this.current]; s && s.togglePlay && s.togglePlay(); }
        if (e.key === 'F1') { e.preventDefault(); G.Help && G.Help.open(); }
        if (e.key === 'F11') { e.preventDefault(); document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
        const n = parseInt(e.key, 10); if (e.altKey && n >= 1 && n <= NAV.length) this.go(NAV[n - 1][0]);
      });
      // el audio solo puede arrancar tras un gesto del usuario
      const kick = () => { Audio.init().then(() => Audio.resume()); };
      document.addEventListener('pointerdown', kick, { once: false });
      if (!S.v61) { S.v61 = true; S.screen = 'componer'; save(); }
      this.go(S.screen || 'componer');
    },
    updateTop() {
      const names = ['Auto', 'Acústica', 'Española', 'Eléctrica', 'Distorsión', 'Sintética'];
      this.topBtns.innerHTML = '';
      const b = (label, which, ic) => { const el = h('button', { class: 'btn sm adv-' + which, onclick: () => settingsMenu(which, el) }, ic ? icon(ic) : null, label); return el; };
      const tun = h('button', { class: 'btn sm adv-tuning' + (S.tuning && S.tuning !== 'Estándar' ? ' gold' : ''), title: 'Afinación de la guitarra', onclick: () => menuAt(tun, [{ header: 'Afinación de la guitarra' }, ...(G.Tunings ? G.Tunings.list : []).map(t => ({ label: t[0] + '  ·  ' + t[2], on: (S.tuning || 'Estándar') === t[0], run: () => { G.Tunings.set(t[0]); App.updateTop(); App.refresh(); toast('Afinación: ' + t[0] + ' (' + t[2] + '). Acordes, mástil, tablatura y micrófono la siguen.'); } }))]) }, icon('tuner'), S.tuning && S.tuning !== 'Estándar' ? S.tuning : 'Afinación');
      this.topBtns.append(b(S.latin ? 'Do Re Mi' : 'C D E', 'notation'), b(names[S.instrument], 'sound', 'guitar'), b(S.capo ? 'Cejilla ' + S.capo + (S.noBarre ? ' · sin barra' : '') : S.noBarre ? 'Sin barra' : 'Cejilla', 'capo'), tun, b('Datos', 'data'),
        h('button', { class: 'btn sm lang-btn', title: G.I18n && G.I18n.lang === 'en' ? 'Idioma · Language' : 'Idioma · Language', onclick: e => menuAt(e.currentTarget, [{ header: 'Idioma · Language' }, { label: 'Español', on: !G.I18n || G.I18n.lang === 'es', run: () => G.I18n && G.I18n.set('es') }, { label: 'English', on: G.I18n && G.I18n.lang === 'en', run: () => G.I18n && G.I18n.set('en') }]) }, G.I18n && G.I18n.lang === 'en' ? 'EN' : 'ES'),
        h('button', { class: 'btn sm primary', title: 'Ayuda de esta pantalla (F1)', onclick: () => G.Help && G.Help.open() }, '? Ayuda'),
        h('button', { class: 'btn sm icon', title: 'Pantalla completa (F11)', onclick: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen() }, icon('full')));
    },
    stopAll() { for (const p of this.players) p.stop(); },
    go(id) {
      if (!this.screens[id]) id = 'componer';
      const prev = this.screens[this.current]; if (prev && prev.leave) prev.leave();
      this.stopAll();
      this.current = id; S.screen = id; save();
      for (const k in this.navBtns) this.navBtns[k].classList.toggle('on', k === id);
      const sc = this.screens[id];
      this.title.textContent = sc.title; this.sub.textContent = sc.sub || '';
      this.view.innerHTML = ''; this.view.classList.remove('enter'); void this.view.offsetWidth; this.view.classList.add('enter'); this.view.scrollTop = 0;
      sc.render(this.view);
    },
    refresh() { const sc = this.screens[this.current]; if (!sc) return; this.updateTop(); const st = this.view.scrollTop; this.stopAll(); this.view.innerHTML = ''; sc.render(this.view); this.view.scrollTop = st; },
    player(cb) { const p = new G.ArmoniaPlayer(cb); this.players.add(p); return p; }
  };

  // botón «atrás» de Android: cierra menús y diálogos, luego vuelve a Componer
  window.__back = () => {
    const m = document.querySelector('.menu'); if (m) { m.remove(); return true; }
    const sc = document.querySelectorAll('.scrim'); if (sc.length) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); if (document.querySelectorAll('.scrim').length === sc.length) sc[sc.length - 1].remove(); return true; }
    if (App.current !== 'componer') { App.go('componer'); return true; }
    return false;
  };
  G.App = App;
  G.Shared = { chordChooser, chordDialog, qualityPicker, borrowPicker, rhythmPicker, lickPicker, rhythmEditor, miniChordCard, itemFor, chordName, soundChord, saveUserRhythm, previewLick };
  window.addEventListener('DOMContentLoaded', () => { if (/Electron/.test(navigator.userAgent)) document.body.classList.add('electron'); if (window.AndroidBridge) document.body.classList.add('android'); G.UI.aurora(document.getElementById('aurora')); App.start(); });
})(window);

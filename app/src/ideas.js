/* Armonía · Ideas por estilo (consejos para crear progresiones) y modulaciones */
(function (G) {
  'use strict';
  const { h, icon, toast, modal, header, chips, seg } = G.UI;
  const A = G.Armonia, T = A.T, Rhythm = A.Rhythm;
  const App = G.App, S = App.S;
  const LETTER = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];

  // ───────── consejos por familia de estilos ─────────
  const FAM = [
    { re: /blues|boogie|shuffle/i, name: 'blues', tips: [
      'La base es el <b>blues de 12 compases</b>: I7 (4) · IV7 (2) · I7 (2) · V7 · IV7 · I7 · V7. Todos los acordes son <b>séptimas de dominante</b>.',
      '<b>Quick change</b>: pon el IV7 en el compás 2 y vuelve al I7 en el 3; da mucho movimiento.',
      'Cierra cada vuelta con un <b>turnaround</b>: el V7 en el último compás te devuelve al principio.',
      'Para un blues menor usa i7 · iv7 · v7 (o ♭VI7–V7 al final, muy de B. B. King).',
      'Toca con <b>swing</b> (corcheas largas-cortas) o shuffle: el ritmo hace tanto como los acordes.'],
      mods: 'En el blues casi no se modula: si quieres subir la intensidad, repite la última vuelta <b>un tono arriba</b>.' },
    { re: /jazz|bossa/i, name: 'jazz', tips: [
      'El motor del jazz es el <b>ii–V–I</b> (Dm7 · G7 · Cmaj7 en Do). Encadénalos para recorrer tonalidades.',
      'Usa siempre <b>cuatriadas y extensiones</b>: maj7, m7, 7, m7♭5, 9, 13. Las tríadas suenan «pop».',
      '<b>Sustitución tritonal</b>: cambia el V7 por ♭II7 (D♭7 en lugar de G7) para que el bajo baje por semitonos.',
      '<b>Dominantes secundarios</b>: I · VI7 · ii · V7 (Cmaj7 · A7 · Dm7 · G7) es el famoso «rhythm changes».',
      'En bossa nova, alterna maj7 y m7 con bajos que caminan suave y añade 9 a casi todo.'],
      mods: 'Modula con un <b>ii–V del nuevo tono</b>: antes de ir a Fa, toca Gm7 · C7. Es la forma más natural del jazz.' },
    { re: /flamenco|rumba/i, name: 'flamenco', tips: [
      'La <b>cadencia andaluza</b> es la reina: i · ♭VII · ♭VI · V (Am · G · F · E). El V es <b>mayor</b> aunque estés en menor.',
      'Piensa en <b>modo frigio</b>: el acorde de reposo es E (por arriba) y el ♭II (F) lo prepara.',
      'Añade tensiones: F con 7M, E con 7 o ♭9 suenan muy flamencos.',
      'En rumba, la clave está en el <b>rasgueo</b> (con golpe apagado) más que en acordes raros.',
      'Prueba tonos «por medio» (Am–G–F–E) y «por arriba» (Em–D–C–B) según la tesitura de la voz.'],
      mods: 'Pasa del modo frigio a su <b>relativo mayor</b> (de E frigio a C mayor) en las letras más luminosas, y vuelve con la cadencia andaluza.' },
    { re: /reggae|ska/i, name: 'reggae', tips: [
      'Pocos acordes y mucho groove: vamps de <b>dos acordes</b> (I–IV, i–iv o i–♭VII) funcionan genial.',
      'El rasgueo va en el <b>contratiempo</b> (skank): golpe corto y apagado en el 2 y el 4.',
      'Las tonalidades menores con i · iv · v (o ♭VII) dan el color «roots».',
      'En el ska, sube el tempo y usa I–vi–IV–V o I–IV–V con el mismo contratiempo.'],
      mods: 'Rara vez se modula; mejor un <b>puente en el relativo</b> (de Am a C) y vuelta al vamp.' },
    { re: /funk|soul|gospel|r&b/i, name: 'soul', tips: [
      'El funk vive de <b>un solo acorde</b> (E9, A7): la variedad la pone el ritmo de semicorcheas.',
      'Vamp dórico: <b>i7 · IV7</b> (Dm7 · G7) es la base de cientos de temas.',
      'Gospel y soul: cadencia <b>plagal</b> IV–I y el famoso <b>IV–iv–I</b> (F · Fm · C).',
      'Encadena con <b>disminuidos de paso</b>: I · I°7 · ii (C · C♯°7 · Dm7).',
      'En neo-soul usa maj9, m9 y 13, y baja el bajo por semitonos entre acordes.'],
      mods: 'El gospel adora los <b>subidones de medio tono</b> repetidos en el último estribillo (C → D♭ → D).' },
    { re: /metal|punk|grunge|hard rock|^rock|indie|blues rock|británico/i, name: 'rock', tips: [
      'Usa <b>quintas (power chords)</b>: C5, F5, G5. Suenan potentes con distorsión y no son ni mayores ni menores.',
      '<b>Eólico</b> para lo oscuro: i · ♭VI · ♭VII (Am · F · G). <b>Mixolidio</b> para el rock clásico: I · ♭VII · IV (A · G · D).',
      'El riff puede ser la progresión: piensa en el bajo y repite.',
      'Punk: I–IV–V muy rápido y sin miedo. Grunge: acordes prestados y cromatismos (I–♭III–IV).',
      'En metal, el ♭II (frigio) y el tritono dan tensión: Em · F5.'],
      mods: 'Típico: el <b>último estribillo medio tono arriba</b>, o un puente en el ♭VI (Am → F) para cambiar el color.' },
    { re: /country|folk|celta/i, name: 'folk', tips: [
      'La base es <b>I–IV–V</b> con muchas cuerdas al aire (G, C, D en Sol).',
      'El <b>II7</b> (A7 en Sol) antes del V da el sabor country: I · II7 · V · I.',
      'El folk y la música celta usan modos: <b>dórico</b> (i–IV) y <b>mixolidio</b> (I–♭VII).',
      'Prueba notas pedal: deja sonar la misma nota aguda mientras cambian los acordes.'],
      mods: 'Sube <b>un tono</b> en la última estrofa (de G a A) usando E7 (el V7 del nuevo tono) como puente.' },
    { re: /bolero|salsa|tango|cumbia|ranchera|bachata/i, name: 'latino', tips: [
      'La música latina adora la <b>séptima de dominante</b>: I · V7 · I es la base de rancheras y cumbias.',
      'Bolero: ii–V–I con maj7 y <b>dominantes secundarios</b> (I · VI7 · ii · V7).',
      'Tango: menor armónico, i · iv · <b>V7</b> (Am · Dm · E7) y cromatismos en el bajo.',
      'Salsa: montunos de <b>dos o cuatro acordes</b> que se repiten (I–IV–V–IV o ii–V).',
      'Bachata: I–IV–V o i–♭VII–♭VI con arpegios rápidos en la guitarra.'],
      mods: 'El bolero y el tango pasan del <b>menor a su homónimo mayor</b> (Am → A) en la segunda parte: muy emotivo.' },
    { re: /clásica|cine|épica/i, name: 'clasica', tips: [
      'El <b>círculo de quintas</b> en secuencia (vi · ii · V · I · IV · vii° · iii) da sensación de «camino».',
      'Épica: i · ♭VI · ♭III · ♭VII (Am · F · C · G) con un ritmo marcado.',
      '<b>Mediantes cromáticas</b>: de C a E o a A♭ sin preparación. Es el truco favorito del cine.',
      'Usa <b>notas pedal</b> y acordes suspendidos (sus2, sus4) que resuelven despacio.',
      'Cadencia perfecta V7–I para cerrar; cadencia rota V–vi para sorprender.'],
      mods: 'Modula por <b>mediante cromática</b> (C → A♭ o C → E) en el clímax: impacto inmediato.' },
    { re: /edm|lo-fi|k-pop|reggaet|hip-hop|trap/i, name: 'urbano', tips: [
      'Bucles de <b>cuatro acordes</b> que se repiten toda la canción: vi · IV · I · V o i · ♭VI · ♭III · ♭VII.',
      'Lo-fi: maj7 y m9 con ii–V–I lentos y un poco «desafinados».',
      'Trap y reggaetón: tonalidades menores con i · ♭VI · ♭VII y mucho espacio.',
      'K-Pop / J-Pop: la <b>Royal Road</b> IVmaj7 · V7 · iii7 · vi y cambios de tono frecuentes.'],
      mods: 'El K-Pop sube <b>un tono</b> en el último estribillo; el EDM prefiere cambiar de color con ♭VI sin modular.' },
    { re: /./, name: 'pop', tips: [
      'Las progresiones de cuatro acordes mandan: <b>I · V · vi · IV</b> (Axis) y su rotación <b>vi · IV · I · V</b>.',
      'Empieza el estribillo en el <b>IV o en el vi</b> para que suene distinto del verso.',
      'Un <b>iv prestado</b> (Fm en Do) antes del I da un toque melancólico precioso.',
      'Pre-estribillo: termina en el <b>V</b> para crear expectación.',
      'Balada: añade maj7 y sus2, y baja el bajo por grados (I · V/7 · vi).'],
      mods: 'El clásico: <b>último estribillo medio tono o un tono arriba</b> (el «truck driver»).' }
  ];
  const famOf = name => FAM.find(f => f.re.test(name));
  const pMin = p => p.minor != null ? !!p.minor : isMinor(p.tokens.trim().split(/\s+/)); // menor según los datos o el primer grado

  // ───────── estadística del estilo ─────────
  function statsOf(style) {
    const cnt = {}, first = {}, last = {}, big = {}; let n = 0, sev = 0, bor = 0, minor = 0, bpmMin = 999, bpmMax = 0, len = 0;
    style.progs.forEach(p => {
      const tk = p.tokens.trim().split(/\s+/); if (pMin(p)) minor++; bpmMin = Math.min(bpmMin, p.bpm); bpmMax = Math.max(bpmMax, p.bpm); len += tk.length;
      tk.forEach((t, i) => { cnt[t] = (cnt[t] || 0) + 1; n++; if (/7|9|11|13/.test(t)) sev++; if (/^[b♭#]/.test(t)) bor++; if (i) { const k = tk[i - 1] + '→' + t; big[k] = (big[k] || 0) + 1; } });
      first[tk[0]] = (first[tk[0]] || 0) + 1; last[tk[tk.length - 1]] = (last[tk[tk.length - 1]] || 0) + 1;
    });
    const top = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return { n, cnt: top(cnt), first: top(first), last: top(last), big: top(big), sev: sev / n, bor: bor / n, minor: minor / style.progs.length, bpmMin, bpmMax, len: len / style.progs.length };
  }
  // cadena de Markov con las progresiones reales del estilo
  function invent(style, bars = 4) {
    const st = statsOf(style); const trans = {};
    style.progs.forEach(p => { const tk = p.tokens.trim().split(/\s+/); tk.forEach((t, i) => { const nx = tk[(i + 1) % tk.length]; (trans[t] = trans[t] || {})[nx] = (trans[t][nx] || 0) + 1; }); });
    const pick = o => { const e = Object.entries(o); let r = Math.random() * e.reduce((a, x) => a + x[1], 0); for (const [k, v] of e) { r -= v; if (r <= 0) return k; } return e[0][0]; };
    for (let tries = 0; tries < 30; tries++) {
      const out = [pick(Object.fromEntries(st.first))];
      while (out.length < bars) { const tr = trans[out[out.length - 1]]; out.push(tr ? pick(tr) : st.cnt[0][0]); }
      if (new Set(out).size >= Math.min(3, bars - 1) && !style.progs.some(p => p.tokens.trim() === out.join(' '))) return out;
    }
    return style.progs[0].tokens.trim().split(/\s+/);
  }
  const isMinor = tokens => /^i(?![iv])|^i$|^i7|^im/.test(tokens[0]) && !/^I/.test(tokens[0]);

  // ───────── reproducir una lista de grados ─────────
  let player = null;
  function playTokens(tokens, keyName, style, btn) {
    if (!player) player = App.player({ onStop: () => { document.querySelectorAll('.idea-play.on').forEach(b => b.classList.remove('on')); } });
    if (player.playing && btn && btn.classList.contains('on')) { player.stop(); return; }
    player.stop(); document.querySelectorAll('.idea-play.on').forEach(b => b.classList.remove('on'));
    G.ArmoniaAudio.init().then(() => {
      const items = tokens.map(t => G.Shared.itemFor(T.parseRoman(t), keyName));
      player.rhythm = Rhythm.forStyle(style)[0]; player.setItems(items); player.setBpm(Math.round((statsOf(A.STYLES.find(s => s.name === style) || A.STYLES[0]).bpmMin + 100) / 2)); player.loop = false; player.bass = true; player.drums = true; player.start();
      if (btn) btn.classList.add('on');
    });
  }
  const nameIn = (t, keyName) => { try { return T.parseRoman(t).name(keyName); } catch (e) { return t; } };
  function toComposer(tokens, styleName, keyName, title) {
    const minor = isMinor(tokens); if (!S.song) App.screens.componer.song();
    const song = S.song; const empty = !song.sections.some(x => x.bars.some(b => b.c.length));
    const sec = { id: Math.random().toString(36).slice(2, 10), type: 'Verso', name: title || 'Idea', bars: tokens.map(t => ({ c: [T.parseRoman(t).encode()], lyric: '' })), rhythm: Rhythm.forStyle(styleName)[0].name, lick: null, bass: true, drums: true, repeat: 1 };
    if (empty) { song.sections = [sec]; song.style = styleName; song.mode = minor ? 5 : 0; song.key = Math.max(0, (minor ? T.KEY_MINOR : T.KEY_MAJOR).indexOf(keyName)); }
    else song.sections.push(sec);
    App.screens.componer.sel.sec = song.sections.length - 1; App.screens.componer.sel.bar = 0; App.save(); App.go('componer'); toast('Añadida a tu canción como «' + sec.name + '»');
  }

  // ───────── modulaciones ─────────
  const MODS = [
    { n: 1, t: 'Subir medio tono', tag: 'El clásico del último estribillo', d: 'Sin preparación: la canción «se levanta» de golpe. Pop, baladas y gospel lo usan muchísimo.', bridge: false },
    { n: 2, t: 'Subir un tono', tag: 'Con el V7 del nuevo tono', d: 'Antes del salto suena el dominante del nuevo tono, que lo anuncia. Muy natural en pop, country y K-Pop.', bridge: true },
    { n: 7, t: 'A la dominante (5.ª arriba)', tag: 'Más brillo, más energía', d: 'El I del tono viejo es el IV del nuevo, así que el paso es suave. Típico en puentes.', bridge: true },
    { n: 5, t: 'A la subdominante (4.ª arriba)', tag: 'Más calidez y reposo', d: 'El I del tono viejo es el V del nuevo: casi no se nota el cambio. Ideal para un puente tranquilo.', bridge: true },
    { n: 3, t: 'Mediante cromática (3.ª menor arriba)', tag: 'Golpe de cine', d: 'Salta a un tono lejano sin preparación (C → E♭). Mucho impacto: bandas sonoras y épica.', bridge: false },
    { n: 8, t: 'Al ♭VI (mediante cromática abajo)', tag: 'Oscuro y épico', d: 'De C a A♭: cambia el color de la canción por completo. Rock, metal y cine.', bridge: false },
    { n: 9, t: 'A la relativa (3.ª menor abajo)', tag: 'Del mayor al menor, o al revés', d: 'Transporta el pasaje a la tonalidad de la relativa (de C a A). Combina con cambiar de modo en el puente.', bridge: true }
  ];
  const keyOfSong = () => { const song = S.song; if (!song) return 'C'; return ([1, 2, 5, 6, 7, 8].includes(song.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[song.key]; };
  const tpChord = (c, n) => { const x = T.Chord.decode(c); const nc = new T.Chord(x.rel + n, x.letterOff + LETTER[T.mod12(n)], x.q, -1); return nc.encode(); };
  function demoMod(m, keyName, btn) {
    const old = ['I', 'IV', 'V', 'I'], nw = ['I', 'IV', 'V', 'I'];
    const items = old.map(t => G.Shared.itemFor(T.parseRoman(t), keyName));
    if (m.bridge) items.push(G.Shared.itemFor(new T.Chord(m.n + 7, LETTER[T.mod12(m.n)] + 4, '7', -1), keyName));
    nw.forEach(t => { const c = T.parseRoman(t); items.push(G.Shared.itemFor(new T.Chord(c.rel + m.n, c.letterOff + LETTER[T.mod12(m.n)], c.q, -1), keyName)); });
    if (!player) player = App.player({ onStop: () => { document.querySelectorAll('.idea-play.on').forEach(b => b.classList.remove('on')); } });
    if (player.playing && btn && btn.classList.contains('on')) { player.stop(); return; }
    player.stop(); document.querySelectorAll('.idea-play.on').forEach(b => b.classList.remove('on'));
    G.ArmoniaAudio.init().then(() => { player.rhythm = Rhythm.forStyle((S.song && S.song.style) || 'Pop')[0]; player.setItems(items); player.setBpm(100); player.loop = false; player.bass = true; player.drums = true; player.start(); if (btn) btn.classList.add('on'); });
  }
  const modPath = (m, keyName) => {
    const nk = new T.Chord(m.n, LETTER[T.mod12(m.n)], 'maj', -1).name(keyName);
    const v7 = new T.Chord(m.n + 7, LETTER[T.mod12(m.n)] + 4, '7', -1).name(keyName);
    return T.disp(keyName) + (m.bridge ? ' → ' + v7 : '') + ' → ' + nk;
  };
  // aplica una modulación a secciones de la canción (transporta sus acordes)
  function applyMod(m) {
    const song = S.song; if (!song || !song.sections.length) { toast('Primero crea una canción en Componer'); return; }
    modal((b, close) => {
      let from = (() => { for (let i = song.sections.length - 1; i > 0; i--) if (/estribillo/i.test(song.sections[i].type)) return i; return Math.max(1, song.sections.length - 1); })(), bridge = m.bridge, toEnd = true;
      const body = h('div', { class: 'stack' });
      const draw = () => {
        body.innerHTML = '';
        body.append(h('div', { class: 'hint' }, 'Elige desde qué sección cambia el tono. Sus acordes se transportan ' + (m.n <= 6 ? m.n : m.n - 12) + ' semitonos; la tonalidad de la canción no cambia, así que puedes volver cuando quieras.'),
          h('div', { class: 'chips' }, song.sections.map((s, i) => h('button', { class: 'chip' + (i === from ? ' on' : ''), onclick: () => { from = i; draw(); } }, (i + 1) + '. ' + s.name))),
          h('div', { class: 'row', style: { gap: '18px', marginTop: '6px' } },
            G.UI.toggle('Hasta el final de la canción', toEnd, x => { toEnd = x; }),
            G.UI.toggle('Añadir acorde de enlace (V7 del nuevo tono) antes', bridge, x => { bridge = x; })),
          h('div', { class: 'row', style: { marginTop: '14px', gap: '8px' } },
            h('button', { class: 'btn primary', onclick: () => {
              const last = toEnd ? song.sections.length - 1 : from;
              for (let i = from; i <= last; i++) song.sections[i].bars.forEach(bar => { bar.c = bar.c.map(c => tpChord(c, m.n)); });
              if (bridge && from > 0) {
                const prev = song.sections[from - 1]; const lb = prev.bars[prev.bars.length - 1];
                const v7 = new T.Chord(m.n + 7, LETTER[T.mod12(m.n)] + 4, '7', -1).encode();
                if (!lb) prev.bars.push({ c: [v7], lyric: '' }); else if (lb.c.length === 0) lb.c = [v7]; else lb.c = [lb.c[0], v7];
              }
              App.save(); close(); document.querySelectorAll('.scrim').forEach(x => x.remove()); App.go('componer'); toast('Modulación aplicada: ' + m.t.toLowerCase());
            } }, '✓ Aplicar a mi canción'), h('button', { class: 'btn', onclick: close }, 'Cancelar')));
      };
      b.append(header('Modular: ' + m.t, modPath(m, keyOfSong()), close), body); draw();
    }, { size: 'sm' });
  }
  function modsPanel(keyName, fam) {
    const box = h('div', { class: 'panel pad idea-mods' }, h('div', { class: 'ttl' }, '🔀 Modulaciones para cambiar de tono (opcional)'),
      fam ? h('p', { class: 'muted', html: '<b>En este estilo:</b> ' + fam.mods }) : null,
      h('div', { class: 'small muted', style: { marginBottom: '10px' } }, 'Ejemplos en ' + T.disp(keyName) + (S.song ? ' (la tonalidad de tu canción)' : '') + '. Escúchalas y aplícalas a una sección de tu canción.'));
    const grid = h('div', { class: 'mod-grid' });
    MODS.forEach(m => {
      const pb = h('button', { class: 'btn sm idea-play', onclick: e => demoMod(m, keyName, e.currentTarget) }, icon('play'), 'Escuchar');
      grid.append(h('div', { class: 'mod-card' }, h('div', { class: 'mod-t' }, m.t), h('div', { class: 'mod-tag' }, m.tag), h('div', { class: 'mod-path' }, modPath(m, keyName)), h('div', { class: 'small muted', style: { lineHeight: 1.45 } }, m.d),
        h('div', { class: 'row', style: { marginTop: '10px', gap: '6px' } }, pb, h('button', { class: 'btn sm', onclick: () => applyMod(m) }, 'Aplicar a mi canción…'))));
    });
    box.append(grid); return box;
  }

  // ───────── pantalla «Ideas por estilo» ─────────
  const ideas = {
    title: 'Ideas por estilo', sub: 'Consejos para crear progresiones según el estilo, ideas nuevas y modulaciones',
    st: { style: 0, key: 0, idea: null },
    render(v) {
      const st = this.st; const styles = A.STYLES; const style = styles[Math.min(st.style, styles.length - 1)];
      const fam = famOf(style.name); const ss = statsOf(style);
      const minorStyle = ss.minor > 0.5; if (st.min == null || st.minFor !== st.style) { st.min = minorStyle; st.minFor = st.style; }
      const root = st.key % 12; const keyName = (st.min ? T.KEY_MINOR : T.KEY_MAJOR)[root];
      // una progresión del otro modo se enseña en la tonalidad relativa (misma armadura)
      const knFor = isMin => isMin === st.min ? keyName : isMin ? T.KEY_MINOR[(root + 9) % 12] : T.KEY_MAJOR[(root + 3) % 12];
      const same = style.progs.filter(p => pMin(p) === st.min); const ssk = same.length >= 3 ? statsOf({ name: style.name, progs: same }) : ss;
      this.leave = () => player && player.stop();
      const sel = h('select', { class: 'sel', onchange: e => { st.style = +e.target.value; st.idea = null; App.refresh(); } }, styles.map((s, i) => h('option', { value: i, selected: i === st.style }, s.name)));
      const keySel = h('select', { class: 'sel', onchange: e => { const v2 = +e.target.value; st.key = v2 % 12; st.min = v2 >= 12; App.refresh(); } },
        h('optgroup', { label: 'Mayores' }, T.KEY_MAJOR.map((k, i) => h('option', { value: i, selected: !st.min && i === root }, T.disp(k) + ' mayor'))),
        h('optgroup', { label: 'Menores' }, T.KEY_MINOR.map((k, i) => h('option', { value: 12 + i, selected: st.min && i === root }, T.disp(k) + ' menor'))));
      v.append(h('div', { class: 'panel pad glow idea-head' },
        h('div', { class: 'row', style: { gap: '14px', flexWrap: 'wrap' } },
          h('div', { style: { flex: 1, minWidth: '260px' } }, h('div', { class: 'idea-name' }, style.name), h('div', { class: 'muted' }, style.desc || '')),
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Estilo'), sel), h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Tonalidad de los ejemplos'), keySel)),
        h('div', { class: 'row idea-facts' },
          h('span', { class: 'badge' }, style.progs.length + ' progresiones reales analizadas'),
          h('span', { class: 'badge c' }, minorStyle ? 'Sobre todo en menor' : ss.minor > 0.2 ? 'Mayor y menor' : 'Sobre todo en mayor'),
          h('span', { class: 'badge g' }, ss.bpmMin === ss.bpmMax ? ss.bpmMin + ' bpm' : ss.bpmMin + '–' + ss.bpmMax + ' bpm'),
          h('span', { class: 'badge' }, Math.round(ss.len) + ' acordes por progresión de media'),
          ss.sev > 0.35 ? h('span', { class: 'badge m' }, 'Muchas séptimas y extensiones') : null,
          ss.bor > 0.15 ? h('span', { class: 'badge m' }, 'Muchos acordes prestados') : null)));
      // consejos
      v.append(h('div', { class: 'idea-cols' },
        h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, '💡 Consejos para componer en ' + style.name),
          h('ol', { class: 'idea-tips' }, fam.tips.map(t => h('li', { html: t })))),
        h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, '📊 Lo que dicen las canciones del estilo'),
          h('div', { class: 'lbl' }, 'Acordes más usados'),
          h('div', { class: 'idea-bars' }, ssk.cnt.slice(0, 8).map(([t, c]) => h('div', { class: 'ib' }, h('b', null, nameIn(t, keyName)), h('small', null, t), h('i', { style: { width: Math.round(100 * c / ssk.cnt[0][1]) + '%' } }), h('span', null, Math.round(100 * c / ssk.n) + ' %')))),
          h('div', { class: 'row', style: { gap: '22px', marginTop: '12px', flexWrap: 'wrap' } },
            h('div', null, h('div', { class: 'lbl' }, 'Suelen empezar en'), h('div', { class: 'chips' }, ssk.first.slice(0, 3).map(([t]) => h('span', { class: 'chip on' }, nameIn(t, keyName) + ' · ' + t)))),
            h('div', null, h('div', { class: 'lbl' }, 'Y terminar en'), h('div', { class: 'chips' }, ssk.last.slice(0, 3).map(([t]) => h('span', { class: 'chip' }, nameIn(t, keyName) + ' · ' + t))))),
          h('div', { class: 'lbl', style: { marginTop: '12px' } }, 'Pasos de acorde más típicos'),
          h('div', { class: 'chips' }, ssk.big.slice(0, 6).map(([k]) => { const [a, b2] = k.split('→'); return h('span', { class: 'chip' }, nameIn(a, keyName) + ' → ' + nameIn(b2, keyName)); })))));
      // progresiones modelo
      const lv = arr => arr.slice().sort((a, b) => (a.level || 1) - (b.level || 1)); const easy = lv(same).slice(0, 6).concat(lv(style.progs.filter(p => pMin(p) !== st.min))).slice(0, 6);
      const ex = h('div', { class: 'idea-ex' });
      easy.forEach(p => { const tk = p.tokens.trim().split(/\s+/); const kn = knFor(pMin(p));
        ex.append(h('div', { class: 'ex-card' }, h('div', { class: 'ex-t' }, p.name), h('div', { class: 'ex-ch' }, tk.map(t => nameIn(t, kn)).join(' · ')), h('div', { class: 'small muted' }, p.tokens),
          h('div', { class: 'row', style: { gap: '6px', marginTop: '8px' } }, h('button', { class: 'btn sm idea-play', onclick: e => playTokens(tk, kn, style.name, e.currentTarget) }, icon('play'), 'Escuchar'), h('button', { class: 'btn sm', onclick: () => toComposer(tk, style.name, kn, p.name) }, icon('compose'), 'A Componer')))); });
      v.append(h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, '🎯 Progresiones modelo para empezar'), ex));
      // inventar una
      const ideaBox = h('div', { class: 'idea-new' });
      const drawIdea = () => {
        ideaBox.innerHTML = ''; if (!st.idea) { ideaBox.append(h('div', { class: 'muted' }, 'Pulsa «Inventar» y Armonía creará una progresión nueva siguiendo cómo se mueven los acordes en las canciones de este estilo.')); return; }
        const kn = knFor(isMinor(st.idea));
        ideaBox.append(h('div', { class: 'idea-chords' }, st.idea.map((t, i) => h('div', { class: 'ic', style: { animationDelay: (i * 0.08) + 's' } }, h('b', null, nameIn(t, kn)), h('small', null, t)))),
          h('div', { class: 'row', style: { gap: '8px', marginTop: '12px' } }, h('button', { class: 'btn primary idea-play', onclick: e => playTokens(st.idea, kn, style.name, e.currentTarget) }, icon('play'), 'Escuchar'), h('button', { class: 'btn gold', onclick: () => toComposer(st.idea, style.name, kn, 'Idea ' + style.name) }, icon('compose'), 'Llevar a Componer')));
      };
      v.append(h('div', { class: 'panel pad glow' }, h('div', { class: 'row', style: { gap: '10px', marginBottom: '10px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, '✨ Inventa una progresión de ' + style.name),
        seg(['4 acordes', '6', '8'], [4, 6, 8].indexOf(st.n || 4), i => { st.n = [4, 6, 8][i]; }),
        h('button', { class: 'btn gold', onclick: () => { st.idea = invent(same.length >= 3 ? { name: style.name, progs: same } : style, st.n || 4); drawIdea(); } }, icon('dice'), 'Inventar')), ideaBox));
      drawIdea();
      v.append(modsPanel(S.song ? keyOfSong() : (st.min ? T.KEY_MAJOR[(root + 3) % 12] : keyName), fam));
    }
  };
  App.screens.ideas = ideas;
  G.Ideas = { modsDialog: () => modal((b, close) => { b.append(header('Modulaciones', 'Cambiar de tono durante la canción (opcional)', close), modsPanel(keyOfSong(), S.song ? famOf(S.song.style || 'Pop') : null)); }, { size: 'lg' }), applyMod, MODS };

  // menú: «Ideas» en el grupo Aprender (escritorio, Android y tablet)
  const start0 = App.start.bind(App);
  App.start = function () {
    start0();
    const rail = document.querySelector('.rail'); if (!rail || App.navBtns.ideas) return;
    const b = h('button', { class: 'nav', onclick: () => App.go('ideas'), title: 'Ideas por estilo' }, icon('spark'), h('span', { class: 'nl' }, 'Ideas'), h('span', { class: 'ns' }, 'Ideas'));
    const before = App.navBtns.prestados; rail.insertBefore(b, before ? before.nextSibling : null); App.navBtns.ideas = b;
  };
})(window);

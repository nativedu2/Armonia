/* Armonía · Consejero inteligente: analiza lo que estás haciendo en cada sección y te da consejos concretos */
(function (G) {
  'use strict';
  const { h, icon } = G.UI;
  const A = G.Armonia, T = A.T;
  const App = G.App, S = App.S;
  const STD = new Proxy([], { get: (o, k) => { const t = S.tab, B = A.V.BASS; const a = (t && B && B[t.inst]) || A.V.STD; return k === 'length' ? a.length : a[k]; } });
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
  const minorMode = m => [1, 2, 5, 6, 7, 8].includes(m);
  const songKey = song => (minorMode(song.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[song.key];
  const dec = e => { try { return T.Chord.decode(e); } catch (x) { return null; } };
  const nm = (c, k) => { try { return c.name(k); } catch (x) { return '?'; } };
  const chordOfRel = (rel, q, k) => nm(new T.Chord(rel, [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6][T.mod12(rel)], q, -1), k);
  const go = (id, f) => () => { close(); App.go(id); if (f) setTimeout(f, 300); };

  // ── consejos generales de cada sección (siempre disponibles) ──
  const GENERAL = {
    inicio: ['Empieza por «Crear una canción» y pulsa <b>Componer por mí</b>: luego cambia lo que no te guste.', 'Pasa el ratón por las cuerdas del inicio para calentar el oído antes de componer.', 'En <b>Ideas por estilo</b> tienes consejos y progresiones inventadas para cada género.'],
    componer: ['<b>Verso tranquilo, estribillo con energía</b>: en el estribillo usa un rasgueo más denso o sube el bajo.', 'Una canción típica: Intro · Verso · Estribillo · Verso · Estribillo · Puente · Estribillo.', 'El <b>puente</b> es el sitio ideal para un acorde prestado o una modulación.', 'Escribe la letra debajo de cada compás: te ayudará a ver dónde respira la melodía.', 'Repite: el oído disfruta reconociendo lo que ya ha escuchado. Cambia solo un acorde en la segunda vuelta.'],
    tablatura: ['<b>Riff</b>: 1 o 2 compases que se repiten, sobre las cuerdas graves (6.ª y 5.ª) y con la tónica en el primer tiempo.', 'Usa <b>pregunta y respuesta</b>: una frase que sube y otra parecida que baja y termina en la tónica.', 'En las notas largas pon <b>vibrato</b>; para llegar a una nota importante usa un <b>bend</b> o un <b>slide</b>.', '<b>Palm mute</b> en el riff y cuerdas al aire en el estribillo: contraste instantáneo.', 'Termina las frases en una nota del acorde que suena (se ven iluminadas en el mástil).'],
    arpegios: ['El <b>bajo</b> (cuerda más grave del acorde) va en el primer tiempo: así se entiende el acorde.', '<b>Travis picking</b>: el pulgar alterna dos bajos y los dedos rellenan en las cuerdas agudas.', 'Deja algún hueco: un arpegio que no para nunca cansa. Un silencio antes del cambio de acorde suena muy bien.', 'Haz un patrón distinto para el estribillo (más notas o pinzas) que para el verso.'],
    rasgueos: ['La mano se mueve como un <b>péndulo</b>: abajo en los tiempos, arriba en los contratiempos, aunque no toques las cuerdas.', 'Acentúa el <b>2 y el 4</b> (o pon un golpe apagado X) y el rasgueo cobra vida.', 'Pop/folk clásico: ↓ · ↓↑ · ↑↓↑ (D-DU-UDU). Rumba: con golpe apagado. Reggae: solo contratiempos arriba.', 'Deja huecos (·): no hace falta tocar en todas las casillas.'],
    escalas: ['La <b>pentatónica menor</b> es la escala más fácil para improvisar en rock y blues.', 'Aprende la escala por <b>posiciones</b> (de 4–5 trastes) y luego únelas.', 'Practica la escala con metrónomo, de grave a agudo y vuelta, y después en grupos de 3 notas.', 'Los colores de los intervalos te dicen qué notas son estables (tónica, 3.ª, 5.ª) y cuáles tensan.'],
    progresiones: ['Toca la progresión en otra tonalidad para que encaje con tu voz.', 'Cambia un solo acorde por su relativo (I ↔ vi, IV ↔ ii) y tendrás una variación nueva.', 'Prueba otros ritmos: la misma progresión suena totalmente distinta en balada o en rumba.', 'Empieza por el nivel Fácil y sube: las difíciles añaden séptimas, prestados y dominantes secundarios.'],
    prestados: ['El acorde prestado más usado es el <b>iv</b> (Fm en Do): pon F · Fm · C.', 'El <b>♭VII</b> (B♭ en Do) da un toque rock o épico: C · B♭ · F · C.', 'Los <b>dominantes secundarios</b> (V/V = D7 en Do) empujan con fuerza hacia el acorde siguiente.', 'Usa los prestados con moderación: uno por progresión ya colorea mucho.'],
    quintas: ['Los acordes vecinos en el círculo combinan siempre bien: I, IV y V están uno al lado del otro.', 'Moverse en sentido contrario a las agujas (C → F → B♭) suena a «resolver».', 'La relativa menor está justo dentro de cada tonalidad mayor (C ↔ Am).', 'Para modular suavemente, ve a una tonalidad vecina del círculo.'],
    afinador: ['Afina siempre <b>subiendo</b> hacia la nota: si te pasas, baja un poco y vuelve a subir.', 'Afina en un sitio tranquilo y con la guitarra cerca del micrófono.', 'Las cuerdas nuevas se desafinan mucho los primeros días: repásalas a menudo.'],
    estudio: ['Para grabar con el micrófono: auriculares, guitarra cerca y habitación tranquila.', 'Toca un poco más fuerte de lo normal y apaga las cuerdas que no usas.', 'Si salen notas de más, pon el <b>Filtro de ruido</b> en «Fuerte».', 'Graba primero 2 compases para probar y luego la progresión completa.'],
    ideas: ['Escucha las progresiones modelo y pulsa «Inventar» varias veces hasta que una te inspire.', 'Lleva la idea a Componer y cámbiale un acorde: así nace algo tuyo.', 'Las modulaciones son opcionales: úsalas al final de la canción o en el puente.']
  };

  // ── análisis inteligente de lo que estás haciendo ──
  function adviceComponer() {
    const out = []; const song = S.song;
    if (!song || !song.sections.some(s => s.bars.some(b => b.c.length))) {
      out.push({ t: 'Tu canción está vacía. Pulsa <b>Componer por mí</b> para tener una base, o trae una idea de <b>Ideas por estilo</b>.', a: ['Ideas por estilo', go('ideas')] }); return out;
    }
    const k = songKey(song); const minor = minorMode(song.mode); const dia = minor ? MIN : MAJ;
    const types = song.sections.map(s => s.type);
    const empty = song.sections.reduce((n, s) => n + s.bars.filter(b => !b.c.length).length, 0);
    if (empty) out.push({ t: 'Tienes <b>' + empty + ' compases vacíos</b>. Toca cada uno para elegir su acorde o usa «Rellenar con progresión».' });
    if (!types.some(t => /estribillo/i.test(t))) out.push({ t: 'No hay <b>estribillo</b>. Añade una sección «Estribillo»: es la parte que la gente recuerda.' });
    const seq = s => s.bars.map(b => (b.c[0] || '').split(',').slice(0, 3).join(',')).join('|');
    const v = song.sections.find(s => /verso/i.test(s.type)), e = song.sections.find(s => /estribillo/i.test(s.type));
    if (v && e && seq(v) === seq(e)) out.push({ t: 'El verso y el estribillo tienen <b>los mismos acordes</b>. Empieza el estribillo en el <b>' + chordOfRel(minor ? 8 : 5, 'maj', k) + '</b> o en el <b>' + chordOfRel(minor ? 3 : 9, minor ? 'maj' : 'm', k) + '</b> para que destaque.' });
    if (v && e && v.rhythm && v.rhythm === e.rhythm) out.push({ t: 'Verso y estribillo usan el mismo ritmo («' + v.rhythm + '»). Prueba un rasgueo más denso en el estribillo para darle energía.' });
    const all = []; song.sections.forEach(s => s.bars.forEach(b => b.c.forEach(c => { const x = dec(c); if (x) all.push(x); })));
    const outKey = all.filter(c => !dia.includes(c.rel)); const uniq = new Set(all.map(c => c.rel + c.q));
    if (all.length >= 6 && !outKey.length) out.push({ t: 'Todos los acordes son de la tonalidad: suena correcto pero previsible. Prueba un prestado: <b>' + (minor ? chordOfRel(7, 'maj', k) + '</b> (V mayor)' : chordOfRel(5, 'm', k) + '</b> (iv) antes del ' + chordOfRel(0, 'maj', k) + ', o <b>' + chordOfRel(10, 'maj', k) + '</b> (♭VII)') + '.', a: ['Ver prestados', go('prestados')] });
    if (uniq.size <= 2 && all.length >= 8) out.push({ t: 'Solo usas ' + uniq.size + ' acordes distintos. Está bien para un groove, pero añade un tercero (el <b>' + chordOfRel(minor ? 10 : 7, minor ? 'maj' : 'maj', k) + '</b>) en el estribillo.' });
    let run = 1, maxRun = 1; for (let i = 1; i < all.length; i++) { run = all[i].rel === all[i - 1].rel && all[i].q === all[i - 1].q ? run + 1 : 1; maxRun = Math.max(maxRun, run); }
    if (maxRun >= 5) out.push({ t: 'Hay un acorde que se repite <b>' + maxRun + ' compases seguidos</b>. Si no buscas un vamp, cambia el último por el ' + chordOfRel(7, minor ? '7' : 'maj', k) + ' para preparar el siguiente.' });
    const lastSec = song.sections[song.sections.length - 1]; const lastC = lastSec && [...lastSec.bars].reverse().find(b => b.c.length);
    const lc = lastC && dec(lastC.c[lastC.c.length - 1]);
    if (lc && lc.rel !== 0) out.push({ t: 'La canción termina en <b>' + nm(lc, k) + '</b>. Para cerrar con sensación de final, acaba en <b>' + chordOfRel(0, minor ? 'm' : 'maj', k) + '</b> (precedido del ' + chordOfRel(7, '7', k) + ').' });
    const noLyr = song.sections.every(s => s.bars.every(b => !(b.lyric || '').trim()));
    if (noLyr) out.push({ t: 'Aún no hay letra. Escribe aunque sea palabras sueltas debajo de los compases: te dirán dónde va la melodía.' });
    const style = A.STYLES.find(s => s.name === song.style);
    if (style) { const bp = style.progs.map(p => p.bpm); const lo = Math.min(...bp), hi = Math.max(...bp);
      if (song.bpm < lo - 15) out.push({ t: 'A ' + song.bpm + ' bpm va más lenta de lo típico en ' + style.name + ' (' + lo + '–' + hi + ' bpm).' });
      else if (song.bpm > hi + 15) out.push({ t: 'A ' + song.bpm + ' bpm va más rápida de lo típico en ' + style.name + ' (' + lo + '–' + hi + ' bpm).' }); }
    if (song.sections.length >= 4 && e && G.Ideas) out.push({ t: 'Con ' + song.sections.length + ' secciones, un truco clásico es subir <b>medio tono</b> el último estribillo para el gran final.', a: ['Modular…', () => { close(); G.Ideas.applyMod(G.Ideas.MODS[0]); }] });
    if (!song.sections.some(s => s.lick)) out.push({ t: 'Ninguna sección tiene fraseo. Pon uno en la intro o escribe tu propio lick con «✎ Frase o arpegio por acorde».' });
    return out;
  }
  function scaleOf(tab) { const sc = T.SCALES.find(s => s.name === tab.scale); return sc ? sc.tones.map(x => T.mod12(x + (tab.key || 0))) : null; }
  function adviceTab() {
    const st = App.screens.tablatura && App.screens.tablatura.st; const mode = st ? st.mode : 0;
    if (mode === 1) return adviceArp(); if (mode === 2) return adviceStrum();
    const out = []; const tab = S.tab; if (!tab) return out;
    const notes = []; tab.cols.forEach((c, i) => (c.notes || []).forEach(n => notes.push({ ...n, i, d: c.d })));
    if (!notes.length) { out.push({ t: 'Para un <b>riff</b>: elige Pentatónica menor, toca en las cuerdas 6.ª y 5.ª y empieza en la tónica (traste ' + ((T.mod12((tab.key || 0) - 4) + 12) % 12) + ' de la 6.ª).' }); return out; }
    const sc = scaleOf(tab); if (sc) { const outN = notes.filter(n => !sc.includes(T.mod12(STD[n.s] + n.f))); if (outN.length) out.push({ t: '<b>' + outN.length + ' notas</b> están fuera de la escala ' + tab.scale + '. Si no son notas de paso a propósito, muévelas un traste.' }); }
    const tech = notes.filter(n => n.t && Object.keys(n.t).length).length;
    if (notes.length >= 6 && !tech) out.push({ t: 'Tu frase no tiene técnicas. Pon un <b>bend</b> o <b>vibrato</b> en la nota más larga y un <b>ligado</b> entre dos notas rápidas: sonará a guitarrista.' });
    const durs = new Set(tab.cols.map(c => c.d + (c.dot ? 'p' : '') + (c.tri ? 't' : '')));
    if (tab.cols.length >= 8 && durs.size === 1) out.push({ t: 'Todas las notas duran lo mismo. Mezcla negras y corcheas, o alarga la última nota de cada frase.' });
    const strings = new Set(notes.map(n => n.s)); if (notes.length >= 8 && strings.size === 1) out.push({ t: 'Todo está en una sola cuerda. Usa la cuerda vecina para tocar las mismas notas con menos desplazamiento de la mano.' });
    const frets = notes.map(n => n.f); const span = Math.max(...frets) - Math.min(...frets);
    if (span > 9) out.push({ t: 'La frase abarca <b>' + span + ' trastes</b>. Intenta tocarla en una posición (4–5 trastes) cambiando de cuerda: será más fácil.' });
    const last = notes[notes.length - 1]; if (last && T.mod12(STD[last.s] + last.f) !== T.mod12(tab.key || 0)) out.push({ t: 'La frase no termina en la tónica (' + T.disp(T.FLAT[T.mod12(tab.key || 0)]) + '). Terminar ahí da sensación de cierre; terminar en otra nota deja la frase «abierta».' });
    const rests = tab.cols.filter(c => !(c.notes || []).length).length; if (tab.cols.length >= 12 && !rests) out.push({ t: 'No hay ningún silencio. Deja huecos entre frases: la música también respira.' });
    if (notes.filter(n => n.s <= 1).length > notes.length * 0.7) out.push({ t: 'Estás en las cuerdas graves: perfecto para un <b>riff</b>. Prueba <b>palm mute</b> en las notas repetidas para que suene más compacto.' });
    return out;
  }
  function adviceArp() {
    const out = []; const a = S.arp; if (!a) return out; const cells = a.cells || [];
    const filled = cells.filter(m => m).length;
    if (!filled) { out.push({ t: 'El arpegio está vacío: empieza poniendo el <b>bajo</b> (voz 1) en el primer paso y luego las voces agudas.' }); return out; }
    if (!(cells[0] & 1)) out.push({ t: 'El primer paso no tiene el <b>bajo</b>. Ponlo en el tiempo 1 para que se entienda el acorde.' });
    if (filled === cells.length && cells.length >= 8) out.push({ t: 'Suena en todos los pasos. Quita alguno antes del final para que el cambio de acorde respire.' });
    const voices = new Set(); cells.forEach(m => { for (let v = 0; v < 6; v++) if (m & (1 << v)) voices.add(v); });
    if (voices.size <= 2) out.push({ t: 'Solo usas ' + voices.size + ' voces. Añade las agudas (4.ª–6.ª voz) para que el arpegio brille.' });
    const pinch = cells.filter(m => (m & (m - 1)) !== 0).length; if (!pinch) out.push({ t: 'Prueba una <b>pinza</b> (bajo y aguda a la vez) en el primer paso: muy típico del fingerstyle.' });
    if ((a.chords || []).length > 1 && !(a.chords || []).some(c => c.cells)) out.push({ t: 'Todos los acordes usan el mismo patrón. Elige un acorde en «Editando:» y dale un patrón propio.' });
    return out;
  }
  function adviceStrum() {
    const out = []; const s = S.strum; if (!s) return out; const g = s.gtr || '';
    if (!/[DdUuXx]/.test(g)) { out.push({ t: 'El rasgueo está vacío. Empieza por el clásico ↓ · ↓↑ · ↑↓↑.' }); return out; }
    if (!/[Uu]/.test(g)) out.push({ t: 'No hay golpes hacia <b>arriba</b>. Añade ↑ en los contratiempos: el rasgueo ganará swing.' });
    if (!/[A-Z]/.test(g.replace(/X/g, '')) || !/[a-z]/.test(g)) out.push({ t: 'Todos los golpes tienen la misma fuerza. Haz <b>fuertes</b> (D/U) los del tiempo 2 y 4 y <b>suaves</b> (d/u) el resto.' });
    if (!/-/.test(g) && g.length >= 8) out.push({ t: 'Tocas en todas las casillas. Quita un ↓ en el tiempo 3 (como en D-DU-UDU): suena mucho más musical.' });
    const st = s.steps || g.length, per = st / (s.beats || 4);
    let bad = 0; for (let i = 0; i < g.length; i++) { const on = i % per === 0; if ((g[i] === 'U' || g[i] === 'u') && on) bad++; }
    if (bad) out.push({ t: 'Hay ' + bad + ' golpe(s) hacia arriba en un tiempo fuerte. Recuerda el péndulo: <b>abajo en los tiempos</b>, arriba entre ellos.' });
    if (!/X/i.test(g)) out.push({ t: 'Para rumba, funk o reggae añade un <b>golpe apagado (X)</b> en el 2 y el 4.' });
    if (!s.swing && (s.chords || []).some(c => /7/.test(c))) out.push({ t: 'Con acordes de séptima (sabor blues) prueba a subir el <b>swing</b>.' });
    return out;
  }
  function adviceProg() {
    const out = []; const sc = App.screens.progresiones; if (!sc || !sc.current) return out;
    let cur; try { cur = sc.current(); } catch (e) { return out; }
    const rels = cur.chords.map(c => c.rel); const k = sc.keyName(cur);
    if (cur.chords.length <= 4 && new Set(rels).size === cur.chords.length) out.push({ t: 'Variación fácil: cambia el ' + nm(cur.chords[0], k) + ' de la segunda vuelta por su relativo (' + chordOfRel(cur.minor ? 3 : 9, cur.minor ? 'maj' : 'm', k) + ').' });
    if (!cur.chords.some(c => c.rel === 7)) out.push({ t: 'Esta progresión no tiene V. Si quieres que «vuelva a casa» con fuerza, añade ' + chordOfRel(7, '7', k) + ' al final.' });
    if ((cur.level || 1) <= 1) out.push({ t: 'Cuando la domines, prueba las de nivel Intermedio del mismo estilo: añaden séptimas y prestados.' });
    out.push({ t: '¿Quieres más? En <b>Ideas por estilo</b> te explico cómo se construyen las progresiones de ' + cur.style + '.', a: ['Ideas de ' + cur.style, go('ideas', () => { const id = App.screens.ideas; const i = A.STYLES.findIndex(s => s.name === cur.style); if (i >= 0) { id.st.style = i; App.refresh(); } })] });
    return out;
  }
  function adviceScales() {
    const out = []; const sc = App.screens.escalas; if (!sc) return out; const s = T.SCALES[sc.st.scale]; if (!s) return out;
    const n = s.name.toLowerCase();
    if (/pentat/.test(n)) out.push({ t: 'La ' + s.name + ' no tiene semitonos: casi ninguna nota suena «mal». Ideal para improvisar sobre rock y blues.' });
    else if (/blues/.test(n)) out.push({ t: 'La escala de blues añade la <b>♭5</b> (blue note): úsala de paso, no te quedes en ella.' });
    else if (/dóric|doric/.test(n)) out.push({ t: 'El dórico es menor con una <b>6.ª mayor</b>: suena a Santana, funk y folk. Pruébalo sobre i–IV (Am–D).' });
    else if (/mixol/.test(n)) out.push({ t: 'El mixolidio es mayor con <b>♭7</b>: perfecto sobre acordes de séptima y rock clásico (A–G–D).' });
    else if (/frig/.test(n)) out.push({ t: 'El frigio tiene la <b>♭2</b>: es el sonido del flamenco y del metal.' });
    else if (/lidi/.test(n)) out.push({ t: 'El lidio tiene la <b>#4</b>: suena a sueño y a bandas sonoras.' });
    else if (/menor arm|armónica/.test(n)) out.push({ t: 'La menor armónica tiene un salto de tono y medio: suena a música árabe, clásica y metal neoclásico.' });
    out.push({ t: 'Practica la escala en una sola <b>posición</b> primero (botones de «Posición»), y luego conecta dos posiciones.' });
    return out;
  }
  const ANALYZERS = { componer: adviceComponer, tablatura: adviceTab, progresiones: adviceProg, escalas: adviceScales };

  // ── panel lateral ──
  let panel = null, fab = null;
  function close() { if (panel) { panel.classList.remove('open'); setTimeout(() => { if (panel && !panel.classList.contains('open')) { panel.remove(); panel = null; } }, 300); } }
  function sectionKey() { const id = App.current; if (id === 'tablatura') { const m = App.screens.tablatura && App.screens.tablatura.st.mode; return m === 1 ? 'arpegios' : m === 2 ? 'rasgueos' : 'tablatura'; } return id; }
  function analysis() { try { const f = ANALYZERS[App.current]; return f ? f() : []; } catch (e) { return []; } }
  function open() {
    if (panel) { close(); return; }
    const key = sectionKey(); const smart = analysis(); const gen = GENERAL[key] || GENERAL.inicio;
    const label = { tablatura: 'frases, riffs y licks', arpegios: 'arpegios', rasgueos: 'rasgueos' }[key] || (App.screens[App.current] && App.screens[App.current].title.toLowerCase());
    panel = h('aside', { class: 'advisor' },
      h('div', { class: 'adv-head' }, h('div', { class: 'adv-ic' }, '💡'), h('div', { style: { flex: 1 } }, h('div', { class: 'adv-title' }, 'Consejos'), h('div', { class: 'small muted' }, 'Para ' + label)), h('button', { class: 'btn sm icon', onclick: close }, icon('x'))),
      smart.length ? h('div', { class: 'adv-sec' }, h('div', { class: 'adv-lbl' }, '🧠 He mirado lo que estás haciendo'), ...smart.map((s, i) => h('div', { class: 'adv-item smart', style: { animationDelay: (i * 0.05) + 's' } }, h('div', { html: s.t }), s.a ? h('button', { class: 'btn sm primary', style: { marginTop: '8px' }, onclick: s.a[1] }, s.a[0]) : null))) :
        (ANALYZERS[App.current] ? h('div', { class: 'adv-sec' }, h('div', { class: 'adv-item ok' }, '✓ No veo nada que corregir. ¡Buen trabajo!')) : null),
      h('div', { class: 'adv-sec' }, h('div', { class: 'adv-lbl' }, '📘 Consejos de ' + label), ...gen.map((t, i) => h('div', { class: 'adv-item', style: { animationDelay: (0.1 + i * 0.05) + 's' }, html: t }))));
    document.body.append(panel); requestAnimationFrame(() => panel.classList.add('open'));
  }
  function refreshBadge() { if (!fab) return; const n = analysis().length; fab.dataset.n = n || ''; fab.classList.toggle('has', n > 0); }
  const start0 = App.start.bind(App);
  App.start = function () {
    start0();
    fab = h('button', { class: 'adv-fab', title: 'Consejos para lo que estás haciendo', onclick: open }, h('span', null, '💡'), h('b', null, 'Consejos'));
    document.body.append(fab);
    const go0 = App.go.bind(App); App.go = function (id) { close(); const r = go0(id); setTimeout(refreshBadge, 400); return r; };
    setInterval(refreshBadge, 4000); setTimeout(refreshBadge, 800);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel) close(); });
  };
  G.Advisor = { open, close, analysis };
})(window);

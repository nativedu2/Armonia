// Compositor: canciones por bloques (Intro, Verso, Estribillo…), compases con acordes arrastrables,
// letra, sugerencias sacadas de las progresiones reales de la app, ritmo y fraseo por sección.
'use strict';
(function (G) {
  const { T, V, Rhythm, L, P } = G.Armonia;
  const { h, icon, toast, modal, header, confirmBox, promptBox, menu, menuAt, chips, seg, toggle, range, bpmCtl, chordDiagram, Fretboard, TabView, ivColor, IV_LABEL, ORIGIN_COLORS } = G.UI;
  const { chordChooser, chordDialog, qualityPicker, borrowPicker, rhythmPicker, lickPicker, itemFor, soundChord } = G.Shared;
  const Audio = G.ArmoniaAudio; const App = G.App; const S = App.S;

  const TYPES = [['Intro', '#5aa8ff', 4], ['Verso', '#3ee6ff', 8], ['Pre-estribillo', '#46f0a2', 4], ['Estribillo', '#ff4fd8', 8], ['Puente', '#ffc857', 4], ['Solo', '#ff9a3c', 8], ['Interludio', '#8b6cff', 4], ['Outro', '#9aa3c7', 4]];
  const typeColor = t => (TYPES.find(x => x[0] === t) || TYPES[1])[1];
  const uid = () => Math.random().toString(36).slice(2, 10);
  const COLS = () => (matchMedia('(max-width: 760px)').matches ? 2 : 4);

  // ── estadística real: qué acorde sigue a cuál en las 373 progresiones de la app ──
  const STATS = { maj: { next: new Map(), first: new Map(), sample: new Map() }, min: { next: new Map(), first: new Map(), sample: new Map() } };
  const ck = c => c.rel + '|' + c.q;
  for (const st of G.Armonia.STYLES) for (const p of st.progs) {
    const m = p.minor ? STATS.min : STATS.maj;
    const cs = p.tokens.trim().split(/\s+/).map(t => T.parseRoman(t));
    cs.forEach(c => { if (!m.sample.has(ck(c))) m.sample.set(ck(c), c); });
    m.first.set(ck(cs[0]), (m.first.get(ck(cs[0])) || 0) + 1);
    for (let i = 0; i < cs.length; i++) {
      const a = ck(cs[i]), b = ck(cs[(i + 1) % cs.length]); if (a === b) continue;
      if (!m.next.has(a)) m.next.set(a, new Map());
      const mm = m.next.get(a); mm.set(b, (mm.get(b) || 0) + 1);
    }
  }
  function suggest(prev, minor, n = 8) {
    const m = minor ? STATS.min : STATS.maj;
    let src = prev ? m.next.get(ck(prev)) : null;
    if (!src && prev) { // misma raíz, otra calidad
      for (const [k, v] of m.next) if (k.split('|')[0] == prev.rel) { src = v; break; }
    }
    if (!src) src = m.first;
    const tot = [...src.values()].reduce((a, b) => a + b, 0);
    return [...src.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ chord: m.sample.get(k).copy(), pct: Math.round(v * 100 / tot) }));
  }

  // ── modelo ──
  function newSong(style) {
    style = style || 'Pop';
    return { id: uid(), title: G.I18n.t('Mi canción'), author: S.author || '', key: 0, mode: 0, bpm: 96, style, sections: [mkSection('Verso', 8, style), mkSection('Estribillo', 8, style)], created: Date.now() };
  }
  function mkSection(type, bars, style) {
    return { id: uid(), type, name: type, bars: Array.from({ length: bars }, () => ({ c: [], lyric: '' })), rhythm: defaultRhythm(type, style).name, lick: null, bass: true, drums: type !== 'Intro', repeat: 1 };
  }
  function defaultRhythm(type, style) {
    const base = Rhythm.forStyle(style)[0]; const vars = Rhythm.variantsOf(base);
    const v = s => vars.find(r => r.name.endsWith('· ' + s));
    if (type === 'Intro' || type === 'Outro') return v('arpegiado') || base;
    if (type === 'Verso') return v('arpegiado') || base;
    if (type === 'Puente' || type === 'Interludio') return v('medio tiempo') || base;
    return base;
  }
  const minorMode = mode => [1, 2, 5, 6, 7, 8].includes(mode);
  const keyName = song => (minorMode(song.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[song.key];
  function halfRhythm(r, part) {
    const n = r.steps / 2; const sl = s => s.substr(part * n, n);
    return Rhythm.custom(r.name, r.beats / 2, n, r.swing, sl(r.gtr), sl(r.bass), sl(r.kick), sl(r.snare), sl(r.hat), sl(r.mel), sl(r.art));
  }
  const canSplit = r => r.beats % 2 === 0 && r.steps % 2 === 0 && Math.abs(P.barSec(halfRhythm(r, 0), 100) * 2 - P.barSec(r, 100)) < 1e-6;
  const isMobile = () => matchMedia('(max-width: 760px)').matches;
  const isArpR = r => !!r && /[0-9\u0100-\u017f]/.test(r.gtr || '');
  const arpList = () => { const seen = new Set(); const out = []; const add = r => { if (r && isArpR(r) && !seen.has(r.name)) { seen.add(r.name); out.push(r); } };
    Rhythm.USER.forEach(add); (G.ArpLib ? G.ArpLib() : []).forEach(add); for (const l of Rhythm.all().values()) l.forEach(add); return out; };
  function buildItems(song, onlySec) {
    const kn = keyName(song); const items = [], map = [];
    song.sections.forEach((sec, si) => {
      if (onlySec != null && si !== onlySec) return;
      const r = Rhythm.find(sec.rhythm) || Rhythm.forStyle(song.style)[0];
      const lk = sec.lick ? L.byName(sec.lick) : null;
      for (let rep = 0; rep < (onlySec != null ? 1 : sec.repeat || 1); rep++) sec.bars.forEach((bar, bi) => {
        const cs = bar.c.map(e => T.Chord.decode(e));
        const silent = { frets: [-1, -1, -1, -1, -1, -1], rootPc: song.key, q: 'maj', name: '—' };
        const blk = bar.lick ? L.byName(bar.lick) : null; // frase propia de este compás (editor de tablatura)
        if (!cs.length) {
          const prevIt = items.length ? items[items.length - 1] : null;
          const it = prevIt && prevIt.name !== '—' ? { ...prevIt, rhythm: r, held: true } : { ...silent, rhythm: Rhythm.custom('', r.beats, r.steps, 0, '', '', sec.drums ? r.kick : '', sec.drums ? r.snare : '', sec.drums ? r.hat : '') };
          if (blk) it.rhythm = L.apply(it.rhythm, blk, 0);
          items.push(it); map.push({ si, bi, half: -1 }); return;
        }
        const rb = bar.rhythm ? (Rhythm.find(bar.rhythm) || r) : r; // patrón propio de este compás (arpegio por acorde)
        if (cs.length === 2 && canSplit(rb)) {
          cs.forEach((c, k) => { const it = itemFor(c, kn); it.rhythm = halfRhythm(rb, k); items.push(it); map.push({ si, bi, half: k }); });
          return;
        }
        const c = cs[0]; const it = itemFor(c, kn, bar.shape != null && bar.shapeFor === bar.c[0] ? bar.shape : 0); it.rhythm = rb; // digitación elegida en el editor de arpegios
        if (blk) it.rhythm = L.apply(bar.mute ? Rhythm.custom(rb.name + ' · frase', rb.beats, rb.steps, rb.swing, '-'.repeat(rb.steps), rb.bass, rb.kick, rb.snare, rb.hat) : rb, blk, 0);
        else if (lk && !bar.nolick) { it.rhythm = L.apply(rb, lk, lk.user ? 0 : L.shiftFor(c.letterOff)); if (L.keepsOwnScale(lk)) it.dia = T.diatonicMap(lk.scale); }
        items.push(it); map.push({ si, bi, half: -1 });
      });
    });
    // guitarra de la sección: acordes (el rasgueo) o arpegio, aparte del fraseo y los licks
    items.forEach((it, i) => {
      const m = map[i]; const sec = song.sections[m.si]; const bar = sec.bars[m.bi];
      const mode = (bar && bar.gmode) || sec.gmode;
      if (mode === 'mute' && it.rhythm) { const r0 = it.rhythm; it.rhythm = Rhythm.custom(r0.name + ' · sin guitarra', r0.beats, r0.steps, r0.swing, '-'.repeat(r0.steps), r0.bass, r0.kick, r0.snare, r0.hat, r0.mel, r0.art); return; }
      if (mode !== 'arp' || !it.rhythm || (bar && bar.rhythm && isArpR(Rhythm.find(bar.rhythm)))) return;
      const ar = Rhythm.find((bar && bar.arp) || sec.arp); if (!ar || !isArpR(ar)) return;
      const r = it.rhythm; const frac = m.half >= 0 ? 2 : 1; const len = ar.steps; if (len % frac) return;
      const part = len / frac; const a0 = m.half > 0 ? part : 0;
      const gcd = (x, y) => (y ? gcd(y, x % y) : x); let T = r.steps * part / gcd(r.steps, part); if (T > 48) T = Math.max(r.steps, part);
      const up = str => { if (!str) return str; if (str.length === T) return str; const o = new Array(T).fill('-'); for (let k = 0; k < str.length; k++) { const x = Math.round(k * T / str.length); if (x < T && str.charAt(k) !== '-') o[x] = str.charAt(k); } return o.join(''); };
      const g = new Array(T).fill('-'); for (let j = 0; j < part; j++) { const c = ar.gtr.charAt(a0 + j); if (c && c !== '-') { const x = Math.round(j * T / part); if (x < T) g[x] = c; } }
      const n = Rhythm.custom(r.name + ' · ' + ar.name, r.beats, T, T === r.steps ? r.swing : 0, g.join(''), up(r.bass), up(r.kick), up(r.snare), up(r.hat), up(r.mel), up(r.art));
      it.rhythm = n;
    });
    // bajo y batería que hayas escrito en la tablatura para ese compás
    items.forEach((it, i) => {
      const m = map[i]; const bar = song.sections[m.si].bars[m.bi]; if (!bar || (!bar.drm && !bar.bassN)) return;
      let r = it.rhythm; const full = m.half >= 0 ? r.steps * 2 : r.steps; const off = m.half > 0 ? r.steps : 0;
      const rs = str => { let o = ''; for (let k = 0; k < full; k++) { const j = Math.floor(k * str.length / full); o += (k * str.length) % full === 0 ? str.charAt(j) : '-'; } return o.slice(off, off + r.steps); };
      if (bar.drm) { const dm = bar.drm; r = Rhythm.custom(r.name + ' · batería', r.beats, r.steps, r.swing, r.gtr, r.bass, rs(dm.k), rs(dm.s), rs(dm.h), r.mel, r.art); it.rhythm = r; }
      if (bar.bassN) {
        const arr = new Array(r.steps).fill(0);
        for (const n of bar.bassN) { const k = Math.round(n.t * full) - off; if (k < 0 || k >= r.steps) continue; arr[k] = { m: n.m, len: Math.max(1, n.l * full) }; }
        it.bassN = arr;
      }
    });
    return { items, map, bassOff: song.sections.map(s => !s.bass), drumsOff: song.sections.map(s => !s.drums) };
  }
  function applySectionMix(items, map, song) {
    // bajo y batería por sección: se quitan de la copia del ritmo
    return items.map((it, i) => {
      const sec = song.sections[map[i].si]; if (sec.bass && sec.drums) return it;
      const r = it.rhythm; const n = Rhythm.custom(r.name, r.beats, r.steps, r.swing, r.gtr, sec.bass ? r.bass : '', sec.drums ? r.kick : '', sec.drums ? r.snare : '', sec.drums ? r.hat : '', r.mel, r.art);
      return sec.bass ? { ...it, rhythm: n } : { ...it, rhythm: n, bassN: undefined };
    });
  }

  // ── composición automática a partir de las progresiones del estilo ──
  function autoCompose(style, minor, structure) {
    const st = G.Armonia.STYLES.find(s => s.name === style) || G.Armonia.STYLES[0];
    let pool = st.progs.filter(p => !!p.minor === !!minor); if (!pool.length) pool = st.progs;
    const pick = () => pool[Math.floor(Math.random() * pool.length)];
    const used = {};
    const progFor = type => { const k = type === 'Pre-estribillo' || type === 'Puente' || type === 'Interludio' ? 'b' : type === 'Estribillo' ? 'c' : type === 'Solo' ? 'c' : 'v'; if (!used[k]) { let p = pick(), tries = 0; while (Object.values(used).includes(p) && tries++ < 8) p = pick(); used[k] = p; } return used[k]; };
    const sections = structure.map(([type, bars]) => {
      const sec = mkSection(type, bars, style); const p = progFor(type); const toks = p.tokens.trim().split(/\s+/);
      sec.bars.forEach((b, i) => { b.c = [T.parseRoman(toks[i % toks.length]).encode()]; });
      if (type === 'Outro') sec.bars[sec.bars.length - 1].c = [T.parseRoman(minor ? 'i' : 'I').encode()];
      if (type === 'Solo') { const lk = L.inCat(L.catForStyle(style)); if (lk.length) sec.lick = lk[Math.floor(Math.random() * lk.length)].name; }
      return sec;
    });
    const p0 = progFor('Verso');
    return { sections, key: Math.max(0, (minor ? T.KEY_MINOR : T.KEY_MAJOR).findIndex(k => T.pcOf(k) === T.pcOf(p0.key))), bpm: p0.bpm };
  }
  const STRUCTURES = [
    ['Pop / Rock clásica', [['Intro', 4], ['Verso', 8], ['Estribillo', 8], ['Verso', 8], ['Estribillo', 8], ['Puente', 4], ['Estribillo', 8], ['Outro', 4]]],
    ['Con pre-estribillo', [['Intro', 4], ['Verso', 8], ['Pre-estribillo', 4], ['Estribillo', 8], ['Verso', 8], ['Pre-estribillo', 4], ['Estribillo', 8], ['Outro', 4]]],
    ['Balada con solo', [['Intro', 4], ['Verso', 8], ['Estribillo', 8], ['Verso', 8], ['Estribillo', 8], ['Solo', 8], ['Estribillo', 8], ['Outro', 4]]],
    ['Corta (radio)', [['Verso', 8], ['Estribillo', 8], ['Verso', 8], ['Estribillo', 8]]],
    ['Blues de 12', [['Intro', 4], ['Verso', 12], ['Verso', 12], ['Solo', 12], ['Verso', 12], ['Outro', 4]]]
  ];

  // ── compartir canciones: archivo .armonia, código para pegar y cancionero en texto ──
  function packSong(song) {
    const names = new Set(song.sections.flatMap(s => [s.rhythm, ...s.bars.map(b => b.rhythm).filter(Boolean)]));
    const rhythms = Rhythm.USER.filter(r => names.has(r.name)).map(r => r.toJSON());
    return { app: 'Armonia', type: 'song', v: 1, song: JSON.parse(JSON.stringify(song)), rhythms };
  }
  async function toCode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let out = bytes;
    if (window.CompressionStream) out = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    let bin = ''; for (let i = 0; i < out.length; i++) bin += String.fromCharCode(out[i]);
    return 'ARMONIA1:' + (window.CompressionStream ? 'z' : 'p') + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  async function fromText(text) {
    text = String(text || '').trim();
    const m = text.match(/ARMONIA1:([zp])([A-Za-z0-9_-]+)/);
    if (m) {
      const b64 = m[2].replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
      let bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      if (m[1] === 'z') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      return JSON.parse(new TextDecoder().decode(bytes));
    }
    return JSON.parse(text);
  }
  function importShared(obj) {
    if (obj && obj.type === 'song' && obj.song && Array.isArray(obj.song.sections)) {
      for (const r of obj.rhythms || []) if (r && r.name && !Rhythm.find(r.name)) G.Shared.saveUserRhythm(Rhythm.fromJSON(r));
      const song = obj.song; song.id = uid(); S.songs = S.songs || [];
      if (song.voice && song.voice.take && !obj.voiceAudio) delete song.voice.take;
      S.songs.unshift(JSON.parse(JSON.stringify(song))); S.song = song; App.save();
      compose.sel.sec = 0; compose.sel.bar = 0;
      if (obj.voiceAudio) { G.Voice.takeFromShare(song.id, obj.voiceAudio).then(() => { App.go('componer'); toast('Canción abierta con su voz cantada: pulsa ▶ para oírla', 5000); }).catch(() => { delete song.voice.take; App.save(); App.go('componer'); toast('Canción abierta (no se pudo guardar la voz en este dispositivo)'); }); return true; }
      App.go('componer'); toast('Canción abierta: «' + song.title + '»'); return true;
    }
    if (obj && (obj.userRhythms || obj.userProgs)) { App.importObject && App.importObject(obj); return true; }
    toast('Eso no es una canción de Armonía'); return false;
  }
  function songText(song) {
    const kn = keyName(song); const L2 = [];
    L2.push(song.title.toUpperCase(), [song.author, T.disp(kn) + (minorMode(song.mode) ? ' menor' : ' mayor'), song.bpm + ' BPM', song.style].filter(Boolean).join(' · '), '');
    const shapes = new Map();
    song.sections.forEach(sec => {
      L2.push('[' + sec.name + (sec.repeat > 1 ? ' ×' + sec.repeat : '') + ']');
      for (let i = 0; i < sec.bars.length; i += 4) {
        const bars = sec.bars.slice(i, i + 4);
        const cells = bars.map(b => { const n = b.c.map(e => { const c = T.Chord.decode(e); const nm = c.name(kn); shapes.set(nm, itemFor(c, kn).frets); return nm; }).join(' '); return n || '%'; });
        L2.push('| ' + cells.map(c => c.padEnd(8)).join(' | ') + ' |');
        const ly = bars.map(b => b.lyric || '').filter(Boolean).join(' / '); if (ly) L2.push('  ' + ly);
      }
      L2.push('');
    });
    L2.push('Digitaciones (6ª → 1ª cuerda):');
    shapes.forEach((f, n) => L2.push('  ' + n.padEnd(8) + f.map(x => x < 0 ? 'x' : x).join(' ')));
    L2.push('', 'Hecha con Armonía');
    return L2.join('\n');
  }
  // MP3 para WhatsApp: codifica el WAV de la canción con LAME (lamejs, LGPL-3.0, en vendor/), en el propio aparato
  let lameP = null;
  const loadLame = () => lameP || (lameP = new Promise((ok, ko) => { if (window.lamejs && window.lamejs.Mp3Encoder) return ok(window.lamejs); const sc = document.createElement('script'); sc.src = 'vendor/lame.min.js'; sc.onload = () => (window.lamejs && window.lamejs.Mp3Encoder ? ok(window.lamejs) : ko(new Error('lame'))); sc.onerror = () => { lameP = null; ko(new Error('lame')); }; document.head.append(sc); }));
  async function wavToMp3(wavBlob, kbps, onProg) {
    const lame = await loadLame(); const buf = await wavBlob.arrayBuffer(); const dv = new DataView(buf);
    let p = 12, ch = 2, sr = 44100, bits = 16, dataOff = 0, dataLen = 0;
    while (p + 8 <= dv.byteLength) { const id = String.fromCharCode(dv.getUint8(p), dv.getUint8(p + 1), dv.getUint8(p + 2), dv.getUint8(p + 3)); const sz = dv.getUint32(p + 4, true);
      if (id === 'fmt ') { ch = dv.getUint16(p + 10, true); sr = dv.getUint32(p + 12, true); bits = dv.getUint16(p + 22, true); } else if (id === 'data') { dataOff = p + 8; dataLen = Math.min(sz, dv.byteLength - p - 8); break; } p += 8 + sz + (sz & 1); }
    if (!dataOff || bits !== 16) throw new Error('wav');
    const n = Math.floor(dataLen / (2 * ch)); const L = new Int16Array(n), R = new Int16Array(n);
    for (let i = 0, o = dataOff; i < n; i++, o += 2 * ch) { L[i] = dv.getInt16(o, true); R[i] = ch > 1 ? dv.getInt16(o + 2, true) : L[i]; }
    const enc = new lame.Mp3Encoder(ch > 1 ? 2 : 1, sr, kbps || 128); const out = []; const B = 1152 * 20;
    for (let i = 0; i < n; i += B) {
      const d = ch > 1 ? enc.encodeBuffer(L.subarray(i, i + B), R.subarray(i, i + B)) : enc.encodeBuffer(L.subarray(i, i + B)); if (d.length) out.push(new Uint8Array(d));
      if ((i / B) % 8 === 7) { if (onProg) onProg(i / n); await new Promise(r => setTimeout(r, 0)); }
    }
    const f = enc.flush(); if (f.length) out.push(new Uint8Array(f));
    return new Blob(out, { type: 'audio/mpeg' });
  }
  async function shareFile(name, mime, blob, text) {
    if (window.AndroidBridge) { const r = new FileReader(); r.onload = () => window.AndroidBridge.share(name, mime, String(r.result).split(',')[1], text || ''); r.readAsDataURL(blob); return; }
    const file = new File([blob], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name, text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    G.UI.download(blob, name); toast('Archivo guardado: adjúntalo en tu correo o en WhatsApp', 4200);
  }
  async function shareText(text, title) {
    if (window.AndroidBridge) { window.AndroidBridge.shareText(title || 'Armonía', text); return; }
    if (navigator.share) { try { await navigator.share({ title, text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    await copyText(text); toast('Copiado: pégalo en tu correo, WhatsApp o donde quieras');
  }
  async function copyText(text) {
    if (window.AndroidBridge) { window.AndroidBridge.copy(text); return; }
    try { await navigator.clipboard.writeText(text); } catch (e) { const t = h('textarea', null, text); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
  }
  window.__openShared = text => { fromText(text).then(o => G.Compose.importShared(o)).catch(() => toast('No se pudo abrir: el archivo o el código no es válido')); };

  // ═════════════════════════ PANTALLA ═════════════════════════
  const compose = { title: 'Componer', sub: 'Crea tus canciones por bloques: arrastra acordes a los compases, escribe la letra y escúchala con el estilo que quieras',
    sel: { sec: 0, bar: 0, palTab: 0, seventh: false, diagrams: true, onlySec: false, loop: false },
    song() {
      if (!S.song) { S.song = newSong(); }
      return S.song;
    },
    render(v) {
      const song = this.song(); const sel = this.sel; const self = this; Audio.init(); Audio.setStyle(song.style);
      sel.sec = Math.min(sel.sec, song.sections.length - 1); if (sel.sec < 0) sel.sec = 0;
      const undo = this.undo || (this.undo = []); const redo = this.redo || (this.redo = []);
      const snap = () => { undo.push(JSON.stringify(song)); if (undo.length > 100) undo.shift(); redo.length = 0; };
      const persist = () => { song.updated = Date.now(); const i = S.songs ? S.songs.findIndex(s => s.id === song.id) : -1; S.songs = S.songs || []; if (i >= 0) S.songs[i] = JSON.parse(JSON.stringify(song)); else S.songs.unshift(JSON.parse(JSON.stringify(song))); App.save(); };
      const changed = (what) => { persist(); if (what !== 'lyric') { renderTimeline(); renderBars(); renderPalette(); renderSecCtl(); updateStats(); renderTab(); } if (player.playing) apply(); };
      const kn = () => keyName(song);
      const secObj = () => song.sections[sel.sec];
      const MIXT = [['gtr', 'Acordes'], ['mel', 'Fraseo'], ['bass', 'Bajo'], ['drum', 'Batería'], ['voice', 'Voz']];
      const MIX = () => { const m = song.mix || (song.mix = {}); for (const [k] of MIXT) m[k] = Object.assign({ m: false, s: false, v: 1 }, m[k] || {}); return m; };
      let seqMap = [];
      // voz: melodía guía con la letra y la voz cantada cargada (OpenUtau / Synthesizer V)
      let vMel = null, vBuf = null;
      const VC = () => song.voice || (song.voice = { range: 'f', seed: 1, guide: true, takeOn: true, gain: 1, adj: 0 });
      const takeOn = () => !!(song.voice && song.voice.take && song.voice.takeOn);
      const guideOn = () => !!(song.voice && song.voice.guide && !takeOn());
      const secSpan = si => { const tl = G.Voice.timeline(song).bars.filter(b => b.si === si && b.rep === 0); return tl.length ? [tl[0].t, tl.reduce((a, b) => a + b.dur, 0)] : [0, 0]; };
      const player = this.player = App.player({
        extra: (i, t0, sr) => (vMel && guideOn() ? G.Voice.guideEvents(song, vMel, seqMap[i], null, t0, sr) : null),
        onTop: when => { if (!vBuf || !takeOn() || !G.ArmoniaMix.audible(MIX(), 'voice')) return; const v = song.voice; const [o, d] = sel.onlySec ? secSpan(sel.sec) : [0, null]; G.Voice.playTake(vBuf, Audio.ctx, when, o + (v.adj || 0) / 1000, d, (v.gain == null ? 1 : v.gain) * MIX().voice.v); },
        onChord: i => { const m = seqMap[i]; if (!m) return; playing = m; highlightPlay(); followTab(m); },
        onStep: (i, st) => { if (curRow && curRow.idx >= 0) curRow.tv.cur = { bar: curRow.idx, step: st }; },
        onStop: () => { G.Voice.stopTakes(); playing = null; highlightPlay(); syncPlay(); if (curRow) curRow.tv.cur = { bar: -1, step: -1 }; curRow = null; }
      });
      let playing = null;
      const apply = () => {
        const { items, map } = buildItems(song, sel.onlySec ? sel.sec : null);
        seqMap = map; const its = applySectionMix(items, map, song);
        player.setItems(its); player.setBpm(song.bpm); player.loop = sel.onlySec || sel.loop; player.bass = true; player.drums = true; player.mix = MIX();
        player.setScale(T.pcOf(kn()), T.diatonicMap(T.scaleForMode(song.mode)));
        vMel = song.voice && G.Voice.hasLyrics(song) ? G.Voice.melody(song) : null;
        return its.length;
      };
      const play = only => {
        Audio.init().then(async () => {
          if (!player.playing && takeOn()) vBuf = await G.Voice.takeBuffer(song.id, Audio.ctx).catch(() => null);
          if (player.playing) { player.stop(); syncPlay(); return; }
          sel.onlySec = !!only;
          if (!song.sections.some(s => s.bars.some(b => b.c.length))) { toast('Pon algún acorde en los compases (arrástralo desde la paleta)'); return; }
          apply(); player.start(); syncPlay();
        });
      };
      this.togglePlay = () => play(false);

      // ── barra superior de la canción
      const title = h('input', { class: 'inp', value: song.title, style: { fontFamily: 'var(--display)', fontWeight: 700, fontSize: '20px', width: '280px', background: 'transparent', border: '1px solid transparent' }, onfocus: e => e.target.style.borderColor = '', onchange: e => { song.title = e.target.value.trim() || G.I18n.t('Mi canción'); persist(); } });
      const keySel = h('select', { class: 'sel' }, ...T.KEY_MAJOR.map((k, i) => h('option', { value: i }, T.disp((minorMode(song.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[i]))));
      keySel.value = song.key; keySel.onchange = () => { snap(); song.key = +keySel.value; changed(); };
      const modeSel = h('select', { class: 'sel' }, ...T.MODES.map((m, i) => h('option', { value: i }, i === 0 ? 'Mayor' : i === 5 ? 'Menor' : m.shortName)));
      modeSel.value = song.mode; modeSel.onchange = () => { snap(); song.mode = +modeSel.value; App.refresh(); persist(); };
      const styleSel = h('select', { class: 'sel', style: { maxWidth: '190px' } }, ...G.Armonia.STYLES.map(s => h('option', { value: s.name }, s.name)));
      styleSel.value = song.style;
      styleSel.onchange = () => {
        snap(); song.style = styleSel.value; Audio.setStyle(song.style);
        song.sections.forEach(s => s.rhythm = defaultRhythm(s.type, song.style).name);
        changed(); toast('Estilo ' + song.style + ': ritmos de cada sección actualizados');
      };
      const playSong = h('button', { class: 'play', title: 'Escuchar la canción (espacio)', onclick: () => play(false) }, icon('play'));
      const playSec = h('button', { class: 'btn', title: 'Escuchar solo la sección elegida, en bucle', onclick: () => play(true) }, icon('loop'), 'Sección');
      const syncPlay = () => { playSong.classList.toggle('on', player.playing && !sel.onlySec); playSong.innerHTML = ''; playSong.append(icon(player.playing && !sel.onlySec ? 'stop' : 'play')); playSec.classList.toggle('primary', player.playing && sel.onlySec); };
      const transpose = d => { snap(); song.key = T.mod12(song.key + d); keySel.value = song.key; changed(); toast('Tonalidad: ' + T.disp(kn()) + (minorMode(song.mode) ? ' menor' : ' mayor')); };
      const stats = h('span', { class: 'badge' });
      const updateStats = () => {
        const bars = song.sections.reduce((a, s) => a + s.bars.length * (s.repeat || 1), 0);
        let sec = 0; song.sections.forEach(s => { const r = Rhythm.find(s.rhythm) || Rhythm.POP; sec += P.barSec(r, song.bpm) * s.bars.length * (s.repeat || 1); });
        stats.textContent = bars + ' compases · ' + Math.floor(sec / 60) + ':' + String(Math.round(sec % 60)).padStart(2, '0');
      };
      // ── pistas de toda la canción: escuchar cada una sola de principio a fin, o silenciarla
      const mixRow = h('div', { class: 'row mix-row', style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '10px' } });
      const paintMix = () => {
        mixRow.innerHTML = ''; const mx = MIX();
        mixRow.append(h('span', { class: 'lbl', title: 'Máster: M silencia la pista, S deja sonar solo esa. Esta mezcla se usa también al exportar MP3 o WAV' }, 'Máster · pistas'));
        for (const [k, name] of MIXT) {
          const m = mx[k];
          const mB = h('button', { class: 'btn sm icon' + (m.m ? ' on' : ''), title: 'Silenciar ' + name, onclick: () => { m.m = !m.m; persist(); paintMix(); } }, 'M');
          const sB = h('button', { class: 'btn sm icon' + (m.s ? ' on' : ''), title: 'Solo: escuchar solo ' + name, onclick: () => { m.s = !m.s; persist(); paintMix(); } }, 'S');
          const rg = range(0, 100, Math.round(m.v * 100), 1, x => { m.v = x / 100; persist(); }); rg.title = 'Volumen de ' + name; rg.style.width = '64px'; rg.style.minWidth = '0'; rg.style.flex = '0 0 64px';
          const off = !G.ArmoniaMix.audible(mx, k);
          mixRow.append(h('div', { class: 'row', style: { gap: '3px', alignItems: 'center', border: '1px solid var(--line)', borderRadius: '10px', padding: '3px 6px', opacity: off ? 0.5 : 1 } }, h('span', { class: 'small', style: { padding: '0 4px', fontWeight: 600 } }, name), mB, sB, rg));
        }
        if (MIXT.some(([k]) => mx[k].m || mx[k].s)) mixRow.append(h('button', { class: 'btn sm', title: 'Que suenen todas las pistas', onclick: () => { for (const [k] of MIXT) { mx[k].m = false; mx[k].s = false; } persist(); paintMix(); } }, 'Todas'));
      };
      paintMix();
      const topBar = h('div', { class: 'panel pad glow' },
        h('div', { class: 'row', style: { gap: '14px' } }, playSong, h('div', { class: 'col', style: { gap: '4px' } }, title, h('div', { class: 'row' }, stats, h('span', { class: 'small muted' }, 'Se guarda solo'))),
          h('div', { style: { flex: 1 } }),
          h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Tonalidad'), h('div', { class: 'row', style: { gap: '4px' } }, h('button', { class: 'btn icon sm', title: 'Bajar medio tono', onclick: () => transpose(-1) }, '−'), keySel, h('button', { class: 'btn icon sm', title: 'Subir medio tono', onclick: () => transpose(1) }, '+'), modeSel)),
          h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Estilo'), styleSel),
          h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Tempo'), bpmCtl(() => song.bpm, b => { song.bpm = b; player.setBpm(b); persist(); updateStats(); })),
          h('div', { class: 'col', style: { gap: '6px' } }, playSec, toggle('Repetir canción', sel.loop, x => { sel.loop = x; player.loop = x || sel.onlySec; }))),
        h('div', { class: 'row', style: { marginTop: '12px' } },
          h('button', { class: 'btn sm', onclick: () => library() }, icon('music'), 'Mis canciones'),
          h('button', { class: 'btn sm', onclick: () => newDlg() }, icon('plus'), 'Nueva'),
          h('button', { class: 'btn sm gold', onclick: () => autoDlg() }, icon('dice'), 'Componer por mí'),
          h('button', { class: 'btn sm icon', title: 'Deshacer (Ctrl+Z)', onclick: () => doUndo() }, icon('undo')),
          h('button', { class: 'btn sm icon', title: 'Rehacer (Ctrl+Y)', onclick: () => doRedo() }, icon('redo')),
          h('div', { style: { flex: 1 } }),
          h('button', { class: 'btn sm', title: 'Una voz de IA que canta tu letra con tu música', onclick: () => voiceDlg() }, '🎤 Voz'),
          h('button', { class: 'btn sm primary', onclick: () => shareDlg() }, icon('upload'), 'Compartir'),
          // menos botones a la vista: las exportaciones van juntas en un menú
          h('button', { class: 'btn sm', onclick: e => G.UI.menuAt(e.currentTarget, [{ header: 'Exportar' },
            { label: '🖨 Cancionero / PDF', run: () => exportSong('sheet') }, { label: '⬇ MIDI', run: () => exportSong('midi') },
            { label: '⬇ Guitar Pro / MusicXML', run: () => { persist(); G.MusicXML && G.MusicXML.exportSong(song); } }, { label: '⬇ WAV', run: () => exportSong('wav') }, { label: '⬇ MP3 (para WhatsApp)', run: () => exportSong('mp3') }, { label: '📲 Compartir MP3 (WhatsApp, correo…)', run: () => exportSong('mp3wa') }]) }, icon('download'), 'Exportar ▾')),
        mixRow);
      const doUndo = () => { if (!undo.length) { toast('No hay nada que deshacer'); return; } redo.push(JSON.stringify(song)); Object.assign(song, JSON.parse(undo.pop())); persist(); App.refresh(); };
      const doRedo = () => { if (!redo.length) { toast('No hay nada que rehacer'); return; } undo.push(JSON.stringify(song)); Object.assign(song, JSON.parse(redo.pop())); persist(); App.refresh(); };
      const keyH = e => {
        if (self._keyH !== keyH || S.screen !== 'componer') return; // un solo oyente aunque la pantalla se repinte
        if (e.target.matches('input, textarea, select')) return;
        if (e.ctrlKey && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
        else if (e.ctrlKey && e.key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { const b = secObj().bars[sel.bar]; if (b && b.c.length) { snap(); b.c = []; changed(); } }
        else if (e.key === 'ArrowRight') { sel.bar = Math.min(secObj().bars.length - 1, sel.bar + 1); renderBars(); renderPalette(); }
        else if (e.key === 'ArrowLeft') { sel.bar = Math.max(0, sel.bar - 1); renderBars(); renderPalette(); }
      };
      if (self._keyH) document.removeEventListener('keydown', self._keyH); self._keyH = keyH; document.addEventListener('keydown', keyH);

      // ── línea de tiempo (estructura)
      const timeline = h('div', { class: 'tl' });
      const renderTimeline = () => {
        timeline.innerHTML = '';
        const total = song.sections.reduce((a, s) => a + s.bars.length * (s.repeat || 1), 0) || 1;
        song.sections.forEach((s, i) => {
          const col = typeColor(s.type);
          const filled = s.bars.filter(b => b.c.length).length;
          const blk = h('div', { class: 'tl-blk' + (i === sel.sec ? ' on' : ''), draggable: 'true', title: 'Arrastra para cambiar el orden · clic derecho para más opciones',
            style: { flex: (s.bars.length * (s.repeat || 1)) + ' 1 0', '--c': col },
            onclick: () => { sel.sec = i; sel.bar = 0; renderTimeline(); renderBars(); renderPalette(); renderSecCtl(); if (player.playing && sel.onlySec) { apply(); } },
            oncontextmenu: e => { e.preventDefault(); secMenu(i, e.clientX, e.clientY); } },
            h('div', { class: 'tl-name' }, s.name + (s.repeat > 1 ? '  ×' + s.repeat : '')),
            h('div', { class: 'tl-chords' }, s.bars.slice(0, 8).map(b => b.c.length ? T.Chord.decode(b.c[0]).name(kn()) : '·').join('  ')),
            h('div', { class: 'tl-meta' }, s.bars.length + ' compases' + (filled < s.bars.length ? ' · ' + (s.bars.length - filled) + ' vacíos' : '')),
            h('div', { class: 'tl-prog', 'data-si': i }));
          blk.addEventListener('dragstart', e => { e.dataTransfer.setData('text/sec', String(i)); e.dataTransfer.effectAllowed = 'move'; });
          blk.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/sec')) { e.preventDefault(); blk.classList.add('drop'); } });
          blk.addEventListener('dragleave', () => blk.classList.remove('drop'));
          blk.addEventListener('drop', e => { blk.classList.remove('drop'); const from = +e.dataTransfer.getData('text/sec'); if (isNaN(from) || from === i) return; e.preventDefault(); snap(); const [x] = song.sections.splice(from, 1); song.sections.splice(i, 0, x); sel.sec = i; changed(); });
          timeline.append(blk);
        });
        const add = h('button', { class: 'tl-add', title: 'Añadir sección', onclick: e => addMenu(e.currentTarget) }, icon('plus'), 'Sección');
        timeline.append(add);
      };
      const addMenu = el => menuAt(el, [{ header: 'Añadir sección' }, ...TYPES.map(([t, c, n]) => ({ label: t + ' · ' + n + ' compases', run: () => { snap(); song.sections.splice(sel.sec + 1, 0, mkSection(t, n, song.style)); sel.sec = Math.min(song.sections.length - 1, sel.sec + 1); sel.bar = 0; changed(); } })),
        { header: 'Copiar una existente' }, ...uniqueSections().map(s => ({ label: 'Repetir «' + s.name + '»', run: () => { snap(); const c = JSON.parse(JSON.stringify(s)); c.id = uid(); song.sections.splice(sel.sec + 1, 0, c); sel.sec++; changed(); } }))]);
      const uniqueSections = () => { const seen = new Set(); return song.sections.filter(s => { const k = s.name; if (seen.has(k)) return false; seen.add(k); return true; }); };
      const secMenu = (i, x, y) => {
        const s = song.sections[i];
        menu(x, y, [{ header: s.name },
          { label: 'Renombrar…', run: () => promptBox('Renombrar sección', 'Nombre', s.name, n => { snap(); s.name = n; changed(); }) },
          { label: 'Duplicar (repetir a continuación)', run: () => { snap(); const c = JSON.parse(JSON.stringify(s)); c.id = uid(); song.sections.splice(i + 1, 0, c); changed(); } },
          { label: '← Mover antes', run: () => { if (i > 0) { snap(); [song.sections[i - 1], song.sections[i]] = [song.sections[i], song.sections[i - 1]]; sel.sec = i - 1; changed(); } } },
          { label: 'Mover después →', run: () => { if (i < song.sections.length - 1) { snap(); [song.sections[i + 1], song.sections[i]] = [song.sections[i], song.sections[i + 1]]; sel.sec = i + 1; changed(); } } },
          { header: 'Tipo' }, ...TYPES.map(([t]) => ({ label: t, on: s.type === t, run: () => { snap(); if (s.name === s.type) s.name = t; s.type = t; changed(); } })),
          { label: 'Eliminar sección', run: () => { if (song.sections.length === 1) { toast('La canción necesita al menos una sección'); return; } snap(); song.sections.splice(i, 1); sel.sec = Math.max(0, i - 1); changed(); } }]);
      };

      let lyrT;
      // ── compases de la sección
      const barsBox = h('div', { class: 'bars' });
      const secHead = h('div', { class: 'row', style: { marginBottom: '12px' } });
      const renderSecCtl = () => {
        const s = secObj(); const r = Rhythm.find(s.rhythm) || Rhythm.forStyle(song.style)[0];
        secHead.innerHTML = '';
        const rb = h('button', { class: 'btn sm', title: 'Ritmo de esta sección' }, icon('music'), r.label());
        rb.onclick = () => rhythmPicker(song.style, r, nr => { snap(); s.rhythm = nr.name; changed(); });
        const lb = h('button', { class: 'btn sm', title: 'Melodía o fraseo de guitarra sobre esta sección' }, '♪ ', s.lick || 'Sin fraseo');
        lb.onclick = () => lickPicker({ title: 'Fraseo para «' + s.name + '»', style: song.style, current: s.lick ? L.byName(s.lick) : null }, l => { snap(); s.lick = l ? l.name : null; changed(); });
        // guitarra: acordes o arpegio (el fraseo/lick va aparte, encima)
        const pickArp = () => G.UI.menuAt(ab, [{ header: 'Arpegio para «' + s.name + '»' },
          ...arpList().map(ar => ({ label: (Rhythm.USER.includes(ar) ? '★ ' : '') + ar.name, on: s.arp === ar.name, run: () => { snap(); if (!Rhythm.find(ar.name)) G.Shared.saveUserRhythm(ar); s.arp = ar.name; s.gmode = 'arp'; changed(); } })),
          { header: '' }, { label: '✎ Crear o editar arpegios…', run: () => { persist(); const ts = App.screens.tablatura; ts.st.mode = 1; App.go('tablatura'); } }]);
        const gSeg = seg(['Acordes', 'Arpegio'], s.gmode === 'arp' ? 1 : 0, i => { snap(); if (i === 1) { if (!s.arp) { renderSecCtl(); return pickArp(); } s.gmode = 'arp'; } else s.gmode = 'chords'; changed(); });
        gSeg.title = 'La guitarra de esta sección toca los acordes (rasgueo) o un arpegio. El fraseo va aparte.';
        const ab = h('button', { class: 'btn sm', title: 'Qué arpegio toca esta sección', style: { display: s.gmode === 'arp' ? '' : 'none' } }, '🎸 ', s.arp || 'Elegir arpegio');
        ab.onclick = () => pickArp();
        const fill = h('button', { class: 'btn sm', title: 'Rellena los compases con una progresión real del estilo' }, icon('prog'), 'Rellenar con progresión…');
        fill.onclick = () => fillDlg();
        const mic = h('button', { class: 'btn sm primary', title: 'Toca la progresión con la guitarra: Armonía pone los acordes y el rasgueo' }, '🎤 Grabar progresión');
        mic.onclick = () => recProg();
        const perCh = h('button', { class: 'btn sm', title: 'Pasa todos los acordes de la canción a la tablatura para escribir (o tocar) una frase, un lick o un arpegio en cada acorde' }, '✎ Frase o arpegio por acorde');
        perCh.onclick = () => { persist(); const ts = App.screens.tablatura; ts.st.mode = 0; ts.st.linkNow = true; App.go('tablatura'); };
        secHead.append(h('span', { class: 'sec-dot', style: { background: typeColor(s.type), boxShadow: '0 0 14px ' + typeColor(s.type) } }), h('div', { class: 'big', style: { marginRight: '6px' } }, s.name),
          chips(['2', '4', '8', '12', '16'], ['2', '4', '8', '12', '16'].indexOf(String(s.bars.length)), i => { snap(); const n = [2, 4, 8, 12, 16][i]; while (s.bars.length < n) s.bars.push({ c: [], lyric: '' }); s.bars.length = n; sel.bar = Math.min(sel.bar, n - 1); changed(); }, 'mini'),
          h('span', { class: 'small muted' }, 'compases'),
          (s.repeat || 1) > 1 ? h('span', { class: 'chip on', title: 'Se repite (cámbialo en Más opciones)' }, '×' + s.repeat) : '',
          rb, gSeg, ab, fill, mic, h('div', { style: { flex: 1 } }),
          // lo menos usado, en «Más opciones» para que componer sea más sencillo
          h('button', { class: 'btn sm', onclick: e => G.UI.menuAt(e.currentTarget, [{ header: 'Más opciones' },
            { label: s.lick ? '♪ ' + s.lick : '♪ Elegir fraseo…', run: () => lb.click() },
            { label: '✎ Frase o arpegio por acorde (en la tablatura)', run: () => perCh.click() },
            { label: '🔀 Modular (cambiar de tono)', run: () => { persist(); G.Ideas && G.Ideas.modsDialog(); } },
            { header: 'Repetir la sección' }, ...[1, 2, 3, 4].map(n => ({ label: '×' + n, on: (s.repeat || 1) === n, run: () => { snap(); s.repeat = n; changed(); } })),
            { header: 'Sonido y vista' },
            { label: 'Bajo', on: !!s.bass, run: () => { s.bass = !s.bass; persist(); if (player.playing) apply(); renderSecCtl(); } },
            { label: 'Batería', on: !!s.drums, run: () => { s.drums = !s.drums; persist(); if (player.playing) apply(); renderSecCtl(); } },
            { label: 'Diagramas en los compases', on: !!sel.diagrams, run: () => { sel.diagrams = !sel.diagrams; renderBars(); } }]) }, '⋯ Más opciones'));
      };
      // 🎤 tocar la progresión con la guitarra → acordes por compás + rasgueo
      const recProg = () => {
        if (!G.Listen) return;
        const s0 = secObj(); const r = Rhythm.find(s0.rhythm) || Rhythm.POP; let grid = 2;
        const o = { strum: true, title: '🎤 Grabar una progresión · «' + s0.name + '»', sub: 'Toca los acordes rasgueando al ritmo de la claqueta. Armonía reconoce cada acorde (uno o dos por compás) y tu rasgueo.',
          bpm: song.bpm, beats: r.beats, beatSec: b => P.barSec(r, b) / r.beats, bars: 4, barsOpts: [2, 4, 8, 16],
          extra: () => h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Rejilla del rasgueo'), seg(['Corcheas', 'Semicorcheas'], grid === 2 ? 0 : 1, i => grid = i ? 4 : 2)),
          analyse: (x, sr, a) => G.Listen.progression(x, sr, { bpm: a.bpm, beats: a.beats, bars: a.bars, t0: 0, steps: a.beats * grid }),
          render: (res, box, close) => {
            const k = kn(); const toC = c => { const rel = T.mod12(c.root - T.pcOf(k)); return new T.Chord(rel, [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6][rel], c.q, -1); };
            const bars = res.bars.map(b => b.map(c => toC(c)));
            const grid2 = h('div', { class: 'rec-bars' });
            const paint = () => { grid2.innerHTML = ''; bars.forEach((b, bi) => grid2.append(h('div', { class: 'rec-bar' }, h('small', null, 'Compás ' + (bi + 1)),
              h('div', { class: 'row' }, ...b.map((c, ci) => h('button', { class: 'chip big', title: 'Toca para cambiarlo', onclick: () => chordChooser({ key: k, mode: song.mode, current: c, title: 'Compás ' + (bi + 1), okLabel: 'Cambiar a', suggested: (res.bars[bi][ci].alts || []).map(a => ({ chord: toC(a), note: 'también posible' })) }, n => { b[ci] = n; paint(); }) }, c.name(k)))),
              h('div', { class: 'rec-strum' }, (res.strums[bi] || '').split('').map(ch => ({ D: '↓', d: '↓', U: '↑', u: '↑', '-': '·' }[ch] || ch)).join(' '))))); };
            paint();
            let gtr = res.gtr; const gIn = h('input', { class: 'inp', value: gtr, style: { width: '220px', fontFamily: 'monospace' }, oninput: e => gtr = e.target.value.replace(/[^DdUuXxPp\-]/g, '') });
            box.append(h('div', { class: 'hint' }, 'Toca un acorde para cambiarlo. Debajo de cada compás ves el rasgueo que he oído.'), grid2,
              h('div', { class: 'row', style: { marginTop: '10px' } }, h('span', { class: 'lbl' }, 'Rasgueo más repetido (D/U = abajo/arriba fuerte, d/u = suave, - = silencio)'), gIn),
              h('div', { class: 'row', style: { marginTop: '12px', gap: '8px' } },
                h('button', { class: 'btn gold', onclick: () => {
                  snap(); const sec = secObj(); sec.bars = bars.map(b => ({ c: b.map(c => c.encode()), lyric: '' }));
                  const nm = '🎤 Rasgueo grabado ' + new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
                  const steps = gtr.length || r.beats * grid; const rr = Rhythm.custom(nm, r.beats, steps, 0, gtr.padEnd(steps, '-'), 'R' + '-'.repeat(steps / 2 - 1) + '5' + '-'.repeat(steps / 2 - 1), r.kick && r.kick.length === steps ? r.kick : '', r.snare && r.snare.length === steps ? r.snare : '', '');
                  G.Shared.saveUserRhythm(rr); sec.rhythm = rr.name; song.bpm = o.bpm; sel.bar = 0; close(); changed(); toast('Progresión y rasgueo puestos en «' + sec.name + '»'); } }, '✓ Poner acordes y rasgueo en la sección'),
                h('button', { class: 'btn', onclick: () => { snap(); const sec = secObj(); sec.bars = bars.map(b => ({ c: b.map(c => c.encode()), lyric: '' })); close(); changed(); toast('Acordes puestos en «' + sec.name + '»'); } }, 'Solo los acordes')));
          } };
        G.Listen.recDialog(o);
      };
      const putChord = (bi, enc, half) => {
        const s = secObj(); const b = s.bars[bi]; snap();
        if (half === 1) b.c[1] = enc; else if (half === 0 && b.c.length === 2) b.c[0] = enc; else b.c = [enc];
        sel.bar = bi; changed();
        const c = T.Chord.decode(enc); soundChord(itemFor(c, kn()).frets);
      };
      const renderBars = () => {
        const s = secObj(); const r = Rhythm.find(s.rhythm) || Rhythm.POP; barsBox.innerHTML = '';
        barsBox.style.setProperty('--cols', s.bars.length >= 12 ? 4 : s.bars.length === 2 ? 2 : 4);
        s.bars.forEach((b, bi) => {
          const cs = b.c.map(e => T.Chord.decode(e));
          const slot = h('div', { class: 'slot' + (bi === sel.bar ? ' sel' : '') + (cs.length ? ' full' : ''), 'data-bi': bi, style: { '--c': typeColor(s.type) } });
          const head = h('div', { class: 'slot-h' }, h('span', null, String(bi + 1)), cs.length ? h('span', { class: 'slot-x', title: 'Vaciar', onclick: e => { e.stopPropagation(); snap(); b.c = []; changed(); } }, '✕') : null);
          const body = h('div', { class: 'slot-b' + (cs.length === 2 ? ' two' : '') });
          if (!cs.length) {
            const prevC = prevChord(bi);
            body.append(h('div', { class: 'slot-empty' }, prevC ? '%' : '+', h('small', null, prevC ? 'sigue ' + prevC.name(kn()) : 'toca para elegir acorde')));
          } else cs.forEach((c, k) => {
            const it = itemFor(c, kn()); const o = T.detectOrigin(c, song.mode);
            const part = h('div', { class: 'slot-c', 'data-half': cs.length === 2 ? k : -1, draggable: 'true' },
              h('div', { class: 'slot-nm' }, c.name(kn())), h('div', { class: 'slot-rn', style: { color: o === song.mode ? 'var(--muted)' : ORIGIN_COLORS[o] } }, c.roman()),
              sel.diagrams ? chordDiagram(it.frets, { root: it.rootPc, w: cs.length === 2 ? 58 : 70, h: cs.length === 2 ? 66 : 80 }) : null);
            part.addEventListener('dragstart', e => { e.stopPropagation(); e.dataTransfer.setData('text/chord', c.encode()); e.dataTransfer.setData('text/from', bi + ':' + k); e.dataTransfer.effectAllowed = 'copyMove'; });
            part.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/chord')) { e.preventDefault(); e.stopPropagation(); slot.classList.add('drop'); } });
            part.addEventListener('drop', e => { e.preventDefault(); e.stopPropagation(); slot.classList.remove('drop'); dropOn(bi, cs.length === 2 ? k : -1, e); });
            body.append(part);
          });
          if (b.rhythm) head.insertBefore(h('span', { class: 'slot-lk', title: 'Patrón propio: ' + b.rhythm }, '🎸 ' + b.rhythm), head.lastChild && cs.length ? head.lastChild : null);
          if (b.lick) head.insertBefore(h('span', { class: 'slot-lk', title: b.lick }, '♪ frase'), head.lastChild && cs.length ? head.lastChild : null);
          const lyr = h('input', { class: 'slot-l', placeholder: 'letra…', value: b.lyric || '', oninput: e => { b.lyric = e.target.value; persist(); clearTimeout(lyrT); lyrT = setTimeout(renderTab, 600); }, onclick: e => e.stopPropagation() });
          slot.append(head, body, lyr);
          slot.addEventListener('click', e => { const hf = e.target.closest('[data-half]'); sel.bar = bi; renderBars(); renderPalette(); openChooser(bi, hf ? +hf.dataset.half : -1, canSplit(r)); });
          slot.addEventListener('dblclick', e => { if (cs.length) soundChord(itemFor(cs[0], kn()).frets); });
          slot.addEventListener('contextmenu', e => { e.preventDefault(); sel.bar = bi; renderBars(); renderPalette(); slotMenu(bi, e, canSplit(r)); });
          slot.addEventListener('dragover', e => { if (e.dataTransfer.types.includes('text/chord')) { e.preventDefault(); slot.classList.add('drop'); } });
          slot.addEventListener('dragleave', () => slot.classList.remove('drop'));
          slot.addEventListener('drop', e => { e.preventDefault(); slot.classList.remove('drop'); dropOn(bi, -1, e); });
          barsBox.append(slot);
        });
        highlightPlay();
      };
      const dropOn = (bi, half, e) => {
        const enc = e.dataTransfer.getData('text/chord'); if (!enc) return;
        const from = e.dataTransfer.getData('text/from');
        if (from && !e.ctrlKey) { // mover desde otro compás (Ctrl = copiar)
          const [fb, fk] = from.split(':').map(Number); const s = secObj();
          if (fb === bi) return;
          snap(); const tgt = s.bars[bi]; if (half >= 0) tgt.c[half] = enc; else tgt.c = [enc];
          const src = s.bars[fb]; if (src.c.length === 2) src.c.splice(fk, 1); else src.c = [];
          sel.bar = bi; changed(); return;
        }
        putChord(bi, enc, half);
      };
      const prevChord = bi => { const s = secObj(); for (let i = bi - 1; i >= 0; i--) if (s.bars[i].c.length) return T.Chord.decode(s.bars[i].c[s.bars[i].c.length - 1]); const si = sel.sec; for (let k = si - 1; k >= 0; k--) { const bs = song.sections[k].bars; for (let i = bs.length - 1; i >= 0; i--) if (bs[i].c.length) return T.Chord.decode(bs[i].c[bs[i].c.length - 1]); } return null; };
      const slotMenu = (bi, e, splittable) => {
        const s = secObj(); const b = s.bars[bi]; const c = b.c.length ? T.Chord.decode(b.c[0]) : null;
        menu(e.clientX, e.clientY, [{ header: 'Compás ' + (bi + 1) },
          c ? { label: 'Ver acorde y digitaciones', run: () => chordDialog(c.rootPc(kn()), c.q, { key: kn(), name: c.name(kn()) }) } : null,
          c ? { label: 'Cambiar calidad (m, 7, maj7, sus…)', run: () => qualityPicker(c.rootPc(kn()), c.q, q => { const n = c.copy(); n.q = q; n.label = null; snap(); b.c[0] = n.encode(); changed(); }) } : null,
          { label: 'Elegir acorde prestado / dominante…', run: () => borrowPicker(kn(), song.mode, n => putChord(bi, n.encode(), b.c.length === 2 ? 0 : -1)) },
          c && b.c.length === 1 && splittable ? { label: 'Dividir: dos acordes en este compás', run: () => { snap(); b.c = [b.c[0], b.c[0]]; changed(); toast('Arrastra otro acorde a la mitad derecha'); } } : null,
          b.c.length === 2 ? { label: 'Unir: un solo acorde', run: () => { snap(); b.c = [b.c[0]]; changed(); } } : null,
          c ? { label: 'Copiar al siguiente compás', run: () => { if (bi + 1 < s.bars.length) { snap(); s.bars[bi + 1].c = b.c.slice(); sel.bar = bi + 1; changed(); } } } : null,
          b.lick ? { label: 'Quitar la frase «' + b.lick + '»', run: () => { snap(); delete b.lick; changed(); } } : null,
          b.rhythm ? { label: 'Quitar el patrón propio «' + b.rhythm + '» (usar el de la sección)', run: () => { snap(); delete b.rhythm; changed(); } } : null,
          { label: 'Ritmo o arpegio solo para este compás…', run: () => rhythmPicker(song.style, Rhythm.find(b.rhythm || s.rhythm) || Rhythm.POP, nr => { snap(); b.rhythm = nr.name; changed(); }) },
          { label: 'Insertar compás vacío aquí', run: () => { snap(); s.bars.splice(bi, 0, { c: [], lyric: '' }); changed(); } },
          { label: 'Quitar este compás', run: () => { if (s.bars.length <= 1) return; snap(); s.bars.splice(bi, 1); sel.bar = Math.min(sel.bar, s.bars.length - 1); changed(); } },
          c ? { label: 'Vaciar', run: () => { snap(); b.c = []; changed(); } } : null]);
      };
      // tocar un compás → elegir acorde sin arrastrar (tablet y móvil)
      const openChooser = (bi, half, splittable) => {
        const s = secObj(); const b = s.bars[bi]; if (!b) return;
        const k = half >= 0 ? half : 0; const cur = b.c.length ? T.Chord.decode(b.c[Math.min(k, b.c.length - 1)]) : null;
        const pc = prevChord(bi);
        const suggested = suggest(bi > 0 || sel.sec > 0 ? pc : null, minorMode(song.mode), 12).map(({ chord, pct }) => ({ chord, note: pct + ' %' }));
        const target = half >= 0 ? (half === 0 ? 'mitad izquierda del ' : 'mitad derecha del ') : '';
        chordChooser({ key: kn(), mode: song.mode, current: cur, suggested, okLabel: 'Poner',
          title: s.name + ' · ' + target + 'compás ' + (bi + 1),
          sub: (pc ? 'Viene de ' + pc.name(kn()) + '. ' : '') + 'Toca un acorde para oírlo; tócalo otra vez o pulsa «Poner».',
          chain: { label: 'Después, seguir con el compás siguiente', on: !!sel.chain, set: x => { sel.chain = x; } },
          actions: [
            cur ? { label: '▶ Escuchar', run: () => { soundChord(itemFor(cur, kn()).frets); openChooser(bi, half, splittable); } } : null,
            cur ? { label: 'Ver digitaciones', run: () => chordDialog(cur.rootPc(kn()), cur.q, { key: kn(), name: cur.name(kn()) }) } : null,
            cur && b.c.length === 1 && splittable ? { label: 'Dividir: dos acordes', run: () => { snap(); b.c = [b.c[0], b.c[0]]; changed(); openChooser(bi, 1, splittable); } } : null,
            b.c.length === 2 ? { label: 'Unir: un solo acorde', run: () => { snap(); b.c = [b.c[0]]; changed(); } } : null,
            pc && !cur ? { label: '% Repetir ' + pc.name(kn()), run: () => putChord(bi, pc.encode(), -1) } : null,
            cur ? { label: 'Vaciar', danger: true, run: () => { snap(); b.c = []; changed(); } } : null,
            { label: 'Más opciones…', run: () => { const r0 = barsBox.querySelector('.slot[data-bi="' + bi + '"]').getBoundingClientRect(); slotMenu(bi, { clientX: r0.left + 20, clientY: r0.top + 20 }, splittable); } },
          ] }, c => {
          putChord(bi, c.encode(), half >= 0 ? half : (b.c.length === 2 ? 0 : -1));
          if (sel.chain && half !== 0) { const nb = bi + 1; if (nb < s.bars.length) { sel.bar = nb; renderBars(); renderPalette(); setTimeout(() => openChooser(nb, -1, splittable), 120); } else toast('Sección completa'); }
        });
      };
      const highlightPlay = () => {
        barsBox.querySelectorAll('.slot').forEach(el => el.classList.toggle('now', !!playing && playing.si === sel.sec && +el.dataset.bi === playing.bi));
        lanesBox.querySelectorAll('.lane-cell').forEach(el => { el.style.outline = playing && +el.dataset.si === playing.si && +el.dataset.bi === playing.bi ? '2px solid var(--gold, #e0b04a)' : ''; });
        timeline.querySelectorAll('.tl-blk').forEach((el, i) => el.classList.toggle('play', !!playing && playing.si === i));
        if (playing) {
          const it = player.items[seqMap.indexOf(playing)] || null;
          if (it && it.frets) fb.setMarks(it.frets.map((f, s) => f >= 0 ? { s, f, color: ivColor(V.STD[s] + f - it.rootPc), label: IV_LABEL[T.mod12(V.STD[s] + f - it.rootPc)] } : null).filter(Boolean));
          const s = song.sections[playing.si]; const lyr = s ? (s.bars[playing.bi] || {}).lyric : '';
          nowBox.innerHTML = ''; nowBox.append(h('span', { class: 'sec-dot', style: { background: typeColor(s.type) } }), h('b', null, s.name + ' · compás ' + (playing.bi + 1))); if (lyr) nowBox.append(h('span', { class: 'now-lyric' }, '«' + lyr + '»'));
        } else nowBox.textContent = '';
      };

      // ── paleta de acordes
      const pal = h('div', { class: 'pal' });
      const palTabs = h('div');
      const fnOf = (c, minor) => {
        const deg = c.letterOff; const dia = T.harmonizeMode(song.mode, false)[deg];
        if (!dia || dia.rel !== c.rel) return null;
        return [0, 2, 5].includes(deg) ? ['Tónica', '#3ee6ff'] : [1, 3].includes(deg) ? ['Subdominante', '#46f0a2'] : ['Dominante', '#ff4fd8'];
      };
      const tile = (c, extra) => {
        const fn = fnOf(c); const o = T.detectOrigin(c, song.mode); const col = fn ? fn[1] : ORIGIN_COLORS[o];
        const el = h('div', { class: 'ctile', draggable: 'true', style: { '--c': col }, title: (fn ? fn[0] : T.ORIGIN_NAMES[o]) + ' · arrastra a un compás o haz clic para ponerlo en el compás elegido' },
          h('div', { class: 'ctile-nm' }, c.name(kn())), h('div', { class: 'ctile-rn' }, c.roman()), h('div', { class: 'ctile-fn' }, extra || (fn ? fn[0] : T.ORIGIN_NAMES[o])));
        el.addEventListener('dragstart', e => { e.dataTransfer.setData('text/chord', c.encode()); e.dataTransfer.effectAllowed = 'copy'; });
        el.addEventListener('click', () => {
          const s = secObj(); putChord(sel.bar, c.encode(), s.bars[sel.bar].c.length === 2 ? 1 : -1);
          if (s.bars[sel.bar].c.length < 2 && sel.bar < s.bars.length - 1) { sel.bar++; renderBars(); renderPalette(); }
        });
        el.addEventListener('mouseenter', () => { const it = itemFor(c, kn()); fb.setMarks(it.frets.map((f, s) => f >= 0 ? { s, f, color: ivColor(V.STD[s] + f - it.rootPc), label: IV_LABEL[T.mod12(V.STD[s] + f - it.rootPc)] } : null).filter(Boolean)); });
        return el;
      };
      const renderPalette = () => {
        palTabs.innerHTML = ''; pal.innerHTML = '';
        palTabs.append(h('div', { class: 'row' }, chips(['Sugeridos', 'De la tonalidad', 'Prestados y color'], sel.palTab, i => { sel.palTab = i; renderPalette(); }), h('div', { style: { flex: 1 } }), seg(['Tríadas', 'Con 7ª'], sel.seventh ? 1 : 0, i => { sel.seventh = i === 1; renderPalette(); })));
        if (sel.palTab === 0) {
          const prev = prevChord(sel.bar + 1 > secObj().bars.length ? sel.bar : sel.bar) ;
          const before = (() => { const s = secObj(); const b = s.bars[sel.bar]; if (b && b.c.length) return T.Chord.decode(b.c[b.c.length - 1]); return prevChord(sel.bar); })();
          const list = suggest(sel.bar > 0 || sel.sec > 0 ? prevChord(sel.bar) : null, minorMode(song.mode), 10);
          void prev; void before;
          const pc = prevChord(sel.bar);
          pal.append(h('div', { class: 'hint', style: { marginBottom: '10px' } }, pc ? 'Después de ' + pc.name(kn()) + ', en las canciones reales suelen venir:' : 'Acordes con los que suelen empezar las canciones:'));
          const row = h('div', { class: 'tiles-c' });
          list.forEach(({ chord, pct }) => { let c = chord; if (sel.seventh) c = withSeventh(c); row.append(tile(c, pct + ' % de las veces')); });
          pal.append(row);
        } else if (sel.palTab === 1) {
          const row = h('div', { class: 'tiles-c' });
          T.harmonizeMode(song.mode, sel.seventh).forEach(c => row.append(tile(c)));
          pal.append(row, h('div', { class: 'legend', style: { marginTop: '12px' } }, h('span', null, h('i', { style: { background: '#3ee6ff' } }), 'Tónica: reposo'), h('span', null, h('i', { style: { background: '#46f0a2' } }), 'Subdominante: movimiento'), h('span', null, h('i', { style: { background: '#ff4fd8' } }), 'Dominante: tensión que pide volver')));
        } else {
          T.palette(song.mode, sel.seventh).slice(1).forEach(([title, list, origin]) => {
            pal.append(h('div', { class: 'group-h', style: { color: ORIGIN_COLORS[origin], paddingLeft: 0 } }, title));
            const row = h('div', { class: 'tiles-c' }); list.forEach(c => row.append(tile(c))); pal.append(row);
          });
        }
      };
      const withSeventh = c => { const map = { maj: c.letterOff === 4 ? '7' : 'maj7', m: 'm7', dim: 'm7b5' }; if (!map[c.q]) return c; const n = c.copy(); n.q = map[c.q]; n.label = null; return n; };

      // ── rellenar sección con una progresión del estilo
      const fillDlg = () => modal((b, close) => {
        const st = G.Armonia.STYLES.find(s => s.name === song.style) || G.Armonia.STYLES[0];
        const minor = minorMode(song.mode);
        b.append(header('Rellenar «' + secObj().name + '»', 'Progresiones reales de ' + st.name + '. Toca ▶ para escucharla y «Usar» para ponerla en los compases (se repite hasta llenarlos).', close));
        const list = h('div', { class: 'list', style: { maxHeight: '60vh', overflow: 'auto' } });
        const styleSel2 = h('select', { class: 'sel' }, ...G.Armonia.STYLES.map(s => h('option', { value: s.name }, s.name))); styleSel2.value = st.name;
        const draw = name => {
          list.innerHTML = '';
          const s2 = G.Armonia.STYLES.find(s => s.name === name);
          const progs = [...s2.progs].sort((a, c) => ((!!a.minor === minor ? 0 : 1) - (!!c.minor === minor ? 0 : 1)) || (a.diff - c.diff));
          progs.forEach(p => {
            const cs = p.tokens.trim().split(/\s+/).map(t => T.parseRoman(t));
            list.append(h('div', { class: 'li' },
              h('button', { class: 'btn icon sm ghost', onclick: () => { const pl = App.player({}); pl.loop = false; pl.drums = false; pl.rhythm = Rhythm.forStyle(name)[0]; pl.setBpm(song.bpm); pl.setItems(cs.map(c => itemFor(c, kn()))); pl.start(); } }, icon('play')),
              h('span', { class: 'lvl sm', style: { '--c': ['', '#46f0a2', '#3ee6ff', '#ffc857', '#ff4fd8'][p.level || 1] } }, '★'.repeat(p.level || 1)), h('div', { style: { flex: 1 } }, h('b', null, p.name), h('div', { class: 'small muted' }, cs.map(c => c.name(kn())).join('  ·  ') + (!!p.minor !== minor ? '  (pensada en ' + (p.minor ? 'menor' : 'mayor') + ')' : ''))),
              h('button', { class: 'btn sm primary', onclick: () => { snap(); const s = secObj(); s.bars.forEach((bb, i) => bb.c = [cs[i % cs.length].encode()]); App.stopAll(); close(); changed(); toast('«' + p.name + '» puesta en ' + s.name); } }, 'Usar')));
          });
        };
        styleSel2.onchange = () => draw(styleSel2.value);
        b.append(h('div', { class: 'row', style: { marginBottom: '10px' } }, h('label', { class: 'lbl' }, 'Estilo'), styleSel2), list);
        draw(st.name);
      }, { onClose: () => App.stopAll() });

      // ── canción nueva, automática y biblioteca
      const newDlg = () => modal((b, close) => {
        b.append(header('Canción nueva', 'Elige una estructura. Luego arrastra acordes o usa «Rellenar con progresión».', close));
        const t = h('div', { class: 'tiles' });
        t.append(h('div', { class: 'tile', onclick: () => { close(); start(newSong(song.style)); } }, icon('plus'), h('h3', null, 'En blanco'), h('p', null, 'Un verso y un estribillo vacíos.')));
        STRUCTURES.forEach(([n, st]) => t.append(h('div', { class: 'tile', onclick: () => { close(); const s = newSong(song.style); s.sections = st.map(([ty, bars]) => mkSection(ty, bars, song.style)); start(s); } }, icon('prog'), h('h3', null, n), h('p', null, st.map(x => x[0]).join(' · ')))));
        b.append(t);
      });
      const start = s => { App.stopAll(); S.song = s; sel.sec = 0; sel.bar = 0; undo.length = 0; redo.length = 0; S.songs = S.songs || []; S.songs.unshift(JSON.parse(JSON.stringify(s))); App.save(); App.refresh(); };
      const autoDlg = () => modal((b, close) => {
        let style = song.style, minor = minorMode(song.mode), stru = 0;
        const ss = h('select', { class: 'sel' }, ...G.Armonia.STYLES.map(s => h('option', { value: s.name }, s.name))); ss.value = style; ss.onchange = () => style = ss.value;
        b.append(header('Componer por mí', 'Crea una canción completa con progresiones reales del estilo. Después cámbiala a tu gusto: es tu punto de partida.', close),
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Estilo'), ss, h('label', { class: 'lbl' }, 'Carácter'), seg(['Mayor (alegre, luminoso)', 'Menor (melancólico, intenso)'], minor ? 1 : 0, i => minor = i === 1),
            h('label', { class: 'lbl' }, 'Estructura'), chips(STRUCTURES.map(x => x[0]), 0, i => stru = i)),
          h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => {
            const r = autoCompose(style, minor, STRUCTURES[stru][1]);
            const s = newSong(style); s.title = 'Idea ' + style + ' ' + new Date().toLocaleDateString('es-ES'); s.mode = minor ? 5 : 0; s.key = r.key; s.bpm = r.bpm; s.sections = r.sections;
            close(); start(s); toast('¡Canción creada! Pulsa ▶ para escucharla');
          } }, icon('dice'), 'Componer')));
      }, { size: 'sm' });
      const shareDlg = () => modal((b, close) => {
        const safe = (song.title.replace(/[\\/:*?"<>|]/g, '').trim() || 'cancion');
        b.append(header('Compartir «' + song.title + '»', 'Se envía todo: estructura, acordes, letra, tonalidad, tempo, estilo, ritmos y fraseos de cada sección (y tus ritmos propios si los usa).', close),
          h('div', { class: 'tiles' },
            h('div', { class: 'tile', onclick: () => { close(); exportSong('mp3wa'); } },
              icon('wave'), h('h3', null, 'Canción en MP3'), h('p', null, 'Para escucharla en WhatsApp, correo, Telegram… sin tener la app. Lleva la voz si la has cantado.')),
            h('div', { class: 'tile', onclick: async () => { close(); const pk = packSong(song);
              if (song.voice && song.voice.take) { try { toast('Preparando la canción con su voz…', 8000); await Audio.init(); pk.voiceAudio = await G.Voice.takeForShare(song.id, Audio.ctx); } catch (e) { /* sin voz */ } }
              const blob = new Blob([JSON.stringify(pk, null, 1)], { type: 'application/json' }); await shareFile(safe + '.armonia', 'application/json', blob, 'Te paso mi canción «' + song.title + '». Ábrela en Armonía → Componer → Mis canciones → Abrir compartida.'); } },
              icon('upload'), h('h3', null, 'Enviar la canción'), h('p', null, 'Archivo .armonia para WhatsApp, correo, Telegram, Drive… Quien lo reciba la abre igual que tú la ves.')),
            h('div', { class: 'tile', onclick: async () => { close(); const code = await toCode(packSong(song)); await copyText('🎵 ' + song.title + ' (Armonía)\n' + code); toast('Código copiado: pégalo en un mensaje o correo', 3600); } },
              icon('check'), h('h3', null, 'Copiar código'), h('p', null, 'Un texto que puedes pegar en cualquier chat o correo. Se abre con «Abrir compartida → Pegar código».')),
            h('div', { class: 'tile', onclick: () => { close(); shareText(songText(song), song.title); } },
              icon('prog'), h('h3', null, 'Cancionero en texto'), h('p', null, 'Acordes, digitaciones y letra en texto, para quien no tenga la app.')),
            h('div', { class: 'tile', onclick: () => { close(); exportSong('sheet'); } },
              icon('download'), h('h3', null, 'Cancionero PDF'), h('p', null, 'Tablatura de toda la canción con la forma de cada acorde encima y la letra debajo.'))));
      }, { size: 'sm' });
      const openShared = () => modal((b, close) => {
        const ta = h('textarea', { class: 'inp', placeholder: 'Pega aquí el código ARMONIA1:… que te han enviado', style: { minHeight: '110px' } });
        const file = h('input', { type: 'file', accept: '.armonia,.json,application/json,text/plain', style: { display: 'none' } });
        file.onchange = async () => { if (!file.files[0]) return; const t = await file.files[0].text(); close(); window.__openShared(t); };
        b.append(header('Abrir canción compartida', 'Abre un archivo .armonia que te hayan enviado o pega su código.', close),
          h('div', { class: 'row', style: { marginBottom: '12px' } }, h('button', { class: 'btn primary', onclick: () => file.click() }, icon('upload'), 'Abrir archivo…'), file),
          ta, h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => { if (!ta.value.trim()) { toast('Pega primero el código'); return; } close(); window.__openShared(ta.value); } }, 'Abrir código')));
      }, { size: 'sm' });
      const library = () => modal((b, close) => {
        S.songs = S.songs || [];
        b.append(header('Mis canciones', S.songs.length + ' canciones. Se guardan solas mientras compones.', close, h('button', { class: 'btn sm primary', onclick: () => { close(); openShared(); } }, icon('upload'), 'Abrir compartida')));
        const md = G.TabEditor.multiDel(S.songs, 'Mis canciones', () => { if (!S.songs.some(x => x.id === song.id)) { App.stopAll(); if (S.songs.length) S.song = JSON.parse(JSON.stringify(S.songs[0])); else { S.song = null; App.screens.componer.song(); } } App.save(); close(); App.refresh(); });
        b.append(md.bar);
        const list = h('div', { class: 'list' });
        if (!S.songs.length) list.append(h('div', { class: 'empty' }, 'Aún no hay canciones'));
        S.songs.forEach((s, i) => list.append(h('div', { class: 'li' + (s.id === song.id ? ' on' : '') }, md.box(s),
          h('div', { style: { flex: 1, cursor: 'pointer' }, onclick: () => { App.stopAll(); S.song = JSON.parse(JSON.stringify(s)); sel.sec = 0; sel.bar = 0; undo.length = 0; redo.length = 0; App.save(); close(); App.refresh(); } },
            h('b', null, s.title), h('div', { class: 'small muted' }, s.style + ' · ' + T.disp((minorMode(s.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[s.key]) + (minorMode(s.mode) ? ' menor' : ' mayor') + ' · ' + s.sections.map(x => x.name).join(', '))),
          h('button', { class: 'btn sm', onclick: () => { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.title += ' (copia)'; S.songs.splice(i + 1, 0, c); App.save(); close(); library(); } }, 'Duplicar'),
          h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar canción', 'Eliminar «' + s.title + '». No se puede deshacer.', 'Eliminar', () => { S.songs.splice(i, 1); if (s.id === song.id) S.song = S.songs[0] ? JSON.parse(JSON.stringify(S.songs[0])) : null; App.save(); close(); App.refresh(); }, true) }, icon('trash')))));
        b.append(list);
      });

      // ── voz que canta la letra: melodía inventada → programa de voz (OpenUtau / Synthesizer V) → voz cantada de vuelta
      const safeName = () => song.title.replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/g, '').trim() || 'cancion';
      const voiceDlg = () => modal((b, close) => {
        const v = VC(); persist();
        const redraw = () => { close(); voiceDlg(); };
        const refresh = () => { persist(); if (player.playing) apply(); };
        const sec = (n, t) => h('h4', { style: { margin: '16px 0 6px' } }, n + ' · ' + t);
        b.append(header('🎤 Voz que canta tu letra', window.armoniaIA ? 'Armonía inventa una melodía para tu letra con tus acordes y una voz con IA la canta en tu PC, gratis y en segundo plano. La voz queda guardada en la canción y viaja con ella al compartirla.' : 'Armonía inventa una melodía para tu letra con tus acordes. La exportas a un programa de voz con IA (OpenUtau es gratis; Synthesizer V es de pago) para que la cante, y luego cargas aquí la voz cantada: suena a tiempo con tu canción.', close));
        // pegar la letra entera: Armonía la reparte por las secciones y los compases de tu música
        const pasteBox = () => {
          const ta = h('textarea', { class: 'inp', placeholder: 'Pega aquí toda la letra.\nDeja una línea en blanco entre estrofas.\nSi quieres, pon encima [Verso], [Estribillo] o [Puente].', style: { minHeight: '170px', width: '100%' } });
          const go = () => {
            if (!ta.value.trim()) return toast('Pega primero la letra');
            const had = G.Voice.hasLyrics(song);
            const doIt = () => { snap(); const r = G.Voice.placeLyrics(song, ta.value); changed(); renderBars(); toast(r.placed + ' estrofas colocadas en tu canción' + (r.left ? ' · ' + r.left + ' no cabían (añade más secciones)' : ''), 6000); redraw(); };
            if (had) confirmBox('Colocar la letra', 'Se sustituirá la letra de las secciones donde caigan las estrofas.', 'Colocar', doIt); else doIt();
          };
          return h('div', { class: 'col', style: { gap: '8px' } }, ta, h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn gold', onclick: go }, '📋 Colocar la letra sobre mi música')),
            h('small', { class: 'muted' }, 'Cada estrofa va a una sección cantada, en orden (Intro, Solo, Interludio y Outro se saltan), y cada verso se reparte por los compases según sus sílabas. Luego puedes retocar la letra en cada compás.'));
        };
        if (!G.Voice.hasLyrics(song)) {
          b.append(h('h4', { style: { margin: '12px 0 6px' } }, 'Pega la letra de tu canción'), pasteBox(),
            h('div', { class: 'hint', style: { marginTop: '10px' } }, 'También puedes escribirla tú en la casilla «letra…» de cada compás.'), h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cerrar')));
          return;
        }
        // 1 · melodía
        const list = h('div', { class: 'list' });
        song.sections.forEach(x => {
          const ly = x.bars.map(z => z.lyric || '').filter(z => z.trim()); if (!ly.length) return;
          list.append(h('div', { class: 'li' }, h('div', { style: { flex: 1, minWidth: 0 } }, h('b', null, x.name), h('div', { class: 'small muted', style: { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, G.Voice.syllableText(ly.join(' / ')))),
            h('button', { class: 'btn sm', title: 'Otra melodía para esta sección', onclick: () => { x.vocSeed = (x.vocSeed || 0) + 1; refresh(); toast('Otra melodía para «' + x.name + '»'); } }, '🎲')));
        });
        b.append(sec('1', 'La melodía'),
          h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap' } }, seg(['Voz de mujer', 'Voz de hombre'], v.range === 'm' ? 1 : 0, i => { v.range = i ? 'm' : 'f'; refresh(); }),
            h('button', { class: 'btn sm', onclick: e => { const det = b.querySelector('.paste-again'); if (det) det.remove(); else e.currentTarget.closest('.row').after(h('div', { class: 'paste-again', style: { margin: '8px 0' } }, pasteBox())); } }, '📋 Pegar la letra'),
            h('button', { class: 'btn sm', onclick: () => { v.seed = (v.seed || 1) + 1; song.sections.forEach(x => delete x.vocSeed); refresh(); toast('Melodía nueva para toda la canción'); } }, '🎲 Otra melodía'),
            h('button', { class: 'btn sm primary', onclick: () => { if (!player.playing) { v.guide = v.guide || !takeOn(); } play(false); } }, icon('play'), 'Escuchar')),
          toggle('Oír la melodía guía al reproducir (canta las vocales de la letra)', !!v.guide, x => { v.guide = x; refresh(); }),
          list, h('small', { class: 'muted' }, 'La sílaba en MAYÚSCULAS es la acentuada y cae en el pulso. Si alguna palabra se parte mal, sepárala tú con guiones en la letra: a-mor.'));
        // 2 · exportar
        const xml = () => { G.UI.download(new Blob([G.Voice.musicXml(song)], { type: 'application/vnd.recordare.musicxml+xml' }), safeName() + ' - voz.musicxml'); toast('Voz con letra exportada (MusicXML)'); };
        const mid = () => { G.UI.download(G.Voice.midi(song), safeName() + ' - voz.mid'); toast('Voz con letra exportada (MIDI)'); };
        // 2 · en el PC: la voz con IA canta sola en segundo plano (DiffSinger + CHiAKi, instalado con instalar-ia.bat)
        if (window.armoniaIA) {
          const iaBox = h('div', { class: 'col', style: { gap: '8px' } });
          b.append(sec('2', 'Que la cante una voz con IA'), iaBox);
          let iaPoll = 0;
          const iaRender = async () => {
            iaBox.innerHTML = '';
            let st = { instalada: false };
            try { st = await window.armoniaIA.estado(); } catch (e) { /* */ }
            if (!st.instalada) {
              iaBox.append(h('div', { class: 'hint' }, 'La voz con IA es gratis y canta en tu PC (usa tu tarjeta gráfica). Se instala una vez: descarga Python, el motor DiffSinger y la voz CHiAKi, unos 2–3 GB.'),
                h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
                  h('button', { class: 'btn gold', onclick: async () => { const ok = await window.armoniaIA.instalar(); toast(ok ? 'Se ha abierto el instalador: déjalo terminar (al final oirás una prueba cantada)' : 'No encuentro el instalador de la IA en esta Armonía', 7000); clearInterval(iaPoll); iaPoll = setInterval(async () => { const s2 = await window.armoniaIA.estado().catch(() => ({})); if (s2.instalada) { clearInterval(iaPoll); window.armoniaIA.arrancar(); setTimeout(iaRender, 2500); } }, 5000); } }, '⬇ Instalar la voz con IA (gratis)')));
              return;
            }
            await window.armoniaIA.arrancar();
            let info = null;
            for (let k = 0; k < 20 && !(info && (info.listo || (info.error && k > 6))); k++) {
              try { info = await (await fetch(window.armoniaIA.url + '/estado')).json(); } catch (e) { info = null; }
              if (!(info && (info.listo || (info.error && k > 6)))) { if (k === 0) iaBox.append(h('div', { class: 'small muted' }, 'Arrancando la voz con IA…')); await new Promise(r => setTimeout(r, 1500)); }
            }
            iaBox.innerHTML = '';
            if (!info || info.error) {
              iaBox.append(h('div', { class: 'hint' }, 'La voz con IA no arranca' + (info && info.error ? ': ' + info.error : '.') + ' Vuelve a ejecutar el instalador; el registro queda en Descargas (armonia-ia-instalacion.txt).'),
                h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn sm', onclick: () => window.armoniaIA.instalar() }, 'Reinstalar la IA'), h('button', { class: 'btn sm', onclick: () => window.armoniaIA.carpeta() }, 'Abrir su carpeta')));
              return;
            }
            const bar = h('div', { style: { height: '8px', borderRadius: '6px', background: 'rgba(255,255,255,.08)', overflow: 'hidden', display: 'none' } }, h('div', { style: { height: '100%', width: '0%', background: 'var(--grad, linear-gradient(90deg,#3ee6ff,#ff4fd8))', transition: 'width .4s' } }));
            const msg = h('small', { class: 'muted' }, (info.voz || 'CHiAKi') + ' · ' + (info.gpu || 'CPU'));
            const go = h('button', { class: 'btn gold', onclick: async () => {
              const notes = G.Voice.vocalNotes(song); if (!notes.length) return toast('No hay letra con melodía que cantar');
              go.disabled = true; bar.style.display = ''; msg.textContent = 'Preparando…';
              const tick = setInterval(async () => { try { const e = await (await fetch(window.armoniaIA.url + '/estado')).json(); bar.firstChild.style.width = Math.round((e.progreso || 0) * 100) + '%'; msg.textContent = e.mensaje || ''; } catch (x) { /* */ } }, 700);
              try {
                const r = await fetch(window.armoniaIA.url + '/cantar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: song.title, notes }) });
                if (!r.ok) { let m = 'error ' + r.status; try { m = (await r.json()).error || m; } catch (x) { /* */ } throw new Error(m); }
                let raw = await r.arrayBuffer(); let tname = 'Voz IA · ' + (info.voz || 'CHiAKi'); let warnClon = '';
                // con tu voz: el clon (Seed-VC) cambia el timbre de la voz cantada por el tuyo
                if (v.clone) {
                  const ref = await G.Voice.myVoiceRaw();
                  let clonOk = false, why = '';
                  const stc = await window.armoniaIA.estado().catch(() => ({}));
                  if (!stc.clon) why = 'el clon de voz no está instalado (pulsa «Instalar el clon de voz»)';
                  else if (!ref) why = 'aún no has grabado tu voz';
                  else { try { const e = await (await fetch(window.armoniaIA.urlClon + '/estado')).json(); clonOk = !e.error; if (e.error) why = e.error; } catch (x) { why = 'el clon de voz no responde'; } }
                  if (!clonOk) { warnClon = 'No se ha usado tu voz: ' + why + '. Ha cantado CHiAKi.'; toast(warnClon, 9000); tname += ' (sin tu voz)'; }
                  if (clonOk && ref) {
                    clearInterval(tick); bar.firstChild.style.width = '100%'; msg.textContent = 'Poniendo tu voz… (puede tardar un par de minutos)';
                    const tick2 = setInterval(async () => { try { const e = await (await fetch(window.armoniaIA.urlClon + '/estado')).json(); if (e.mensaje) msg.textContent = e.mensaje === 'Lista' ? 'Poniendo tu voz…' : e.mensaje; } catch (x) { /* */ } }, 1500);
                    try {
                      const r2 = await fetch(window.armoniaIA.urlClon + '/clonar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fuente: G.Voice.toB64(raw), referencia: G.Voice.toB64(ref), semitonos: v.cloneOct == null ? 'auto' : v.cloneOct }) });
                      if (!r2.ok) { let m = 'error ' + r2.status; try { m = (await r2.json()).error || m; } catch (x) { /* */ } throw new Error('clon: ' + m); }
                      raw = await r2.arrayBuffer(); tname = 'Tu voz (clon IA)';
                    } finally { clearInterval(tick2); }
                  }
                }
                await Audio.init(); const buf = await Audio.ctx.decodeAudioData(raw.slice(0));
                await G.Voice.saveTake(song.id, raw); v.take = { name: tname, dur: Math.round(buf.duration), ia: true }; v.takeOn = true; vBuf = null; refresh();
                toast(warnClon || '¡Tu canción ya tiene voz! Pulsa ▶ para oírla', warnClon ? 10000 : 6000); clearInterval(tick); redraw(); return;
              } catch (e) { toast('La IA no pudo cantar: ' + e.message, 7000); msg.textContent = 'Error: ' + e.message; }
              clearInterval(tick); go.disabled = false;
            } }, '🎤 Cantar mi canción con IA');
            // ── tu voz clonada
            const clonBox = h('div', { class: 'col', style: { gap: '8px', marginTop: '6px', padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,.04)' } });
            const clonRender = async () => {
              clonBox.innerHTML = '';
              clonBox.append(h('b', null, '🎙 Tu voz clonada'));
              const st2 = await window.armoniaIA.estado().catch(() => ({}));
              if (!st2.clon) {
                clonBox.append(h('small', { class: 'muted' }, 'Haz que la canción la cante tu propia voz: grabas de 10 a 30 segundos y la IA le pone tu timbre a la voz que canta. Se instala una vez, gratis (unos 5 GB).'),
                  h('div', { class: 'row' }, h('button', { class: 'btn', onclick: async () => { const ok = await window.armoniaIA.instalar('clon'); toast(ok ? 'Se ha abierto el instalador del clon: déjalo terminar' : 'No encuentro el instalador del clon', 7000); clearInterval(iaPoll); iaPoll = setInterval(async () => { const s3 = await window.armoniaIA.estado().catch(() => ({})); if (s3.clon) { clearInterval(iaPoll); window.armoniaIA.arrancarClon(); clonRender(); } }, 5000); } }, '⬇ Instalar el clon de voz (gratis)')));
                return;
              }
              window.armoniaIA.arrancarClon();
              const ref = await G.Voice.myVoiceRaw();
              let meta = {}; try { meta = JSON.parse(localStorage.getItem('armonia.miVoz') || '{}'); } catch (e) { /* */ }
              const stLine = h('small', { class: 'muted' }, ref ? 'Tu voz grabada: ' + Math.round(meta.dur || 0) + ' s' : 'Aún no has grabado tu voz.');
              let recH = null;
              // entrada de audio: la Focusrite u otra interfaz, o el micro del equipo
              const micSel = h('select', { class: 'inp', style: { maxWidth: '320px' }, onchange: () => localStorage.setItem('armonia.micId', micSel.value) }, h('option', { value: 'default' }, 'Entrada predeterminada de Windows'));
              G.Voice.micDevices().then(list => {
                const saved = localStorage.getItem('armonia.micId');
                list.forEach(d => { if (d.deviceId === 'default') return; micSel.append(h('option', { value: d.deviceId }, d.label || 'Entrada de audio')); });
                const foc = list.find(d => /focusrite|scarlett|clarett|vocaster/i.test(d.label || ''));
                micSel.value = saved && [...micSel.options].some(o => o.value === saved) ? saved : (foc ? foc.deviceId : 'default');
              });
              const cleanT = toggle('Quitar ruido (déjalo apagado con la Focusrite)', localStorage.getItem('armonia.micClean') === '1', x => localStorage.setItem('armonia.micClean', x ? '1' : '0'));
              const lvl = h('div', { style: { height: '10px', borderRadius: '6px', background: 'rgba(255,255,255,.08)', overflow: 'hidden', flex: '1', minWidth: '140px', display: 'none' } }, h('div', { style: { height: '100%', width: '0%', background: 'linear-gradient(90deg,#3ee68a,#f5d14a 70%,#ff4f4f)', transition: 'width .08s' } }));
              const recBtn = h('button', { class: 'btn primary', onclick: async () => {
                if (recH) { recH.stop(); return; }
                await Audio.init(); lvl.style.display = '';
                recH = G.Voice.recordVoice(Audio.ctx, 30, sec => { recBtn.textContent = '■ Parar (' + Math.floor(sec) + ' s)'; },
                  { deviceId: micSel.value, clean: localStorage.getItem('armonia.micClean') === '1', onLevel: pk => { lvl.firstChild.style.width = Math.min(100, Math.round(pk * 110)) + '%'; } });
                recBtn.textContent = '■ Parar (0 s)';
                try {
                  const r = await recH.done; recH = null;
                  if (r.dur < 5) { toast('Muy corto: graba al menos 10 segundos', 5000); return clonRender(); }
                  await G.Voice.saveMyVoice(r.wav); localStorage.setItem('armonia.miVoz', JSON.stringify({ dur: r.dur, t: Date.now() }));
                  v.clone = true; persist(); toast('Tu voz guardada (' + Math.round(r.dur) + ' s). Ahora pulsa «Cantar mi canción con IA»', 6000); clonRender();
                } catch (e) { recH = null; toast('No se pudo grabar: ' + e.message, 6000); clonRender(); }
              } }, ref ? '🎙 Volver a grabar' : '🎙 Grabar mi voz');
              const file = h('input', { type: 'file', accept: 'audio/*,.wav,.mp3,.m4a,.ogg,.flac', style: { display: 'none' } });
              file.onchange = async () => {
                const f = file.files[0]; if (!f) return;
                try { await Audio.init(); const ab = await Audio.ctx.decodeAudioData(await f.arrayBuffer()); const d = ab.getChannelData(0).slice(0, ab.sampleRate * 30);
                  await G.Voice.saveMyVoice(G.Voice.encodeWav(d, ab.sampleRate)); localStorage.setItem('armonia.miVoz', JSON.stringify({ dur: d.length / ab.sampleRate, t: Date.now() })); v.clone = true; persist(); clonRender();
                } catch (e) { toast('No se pudo leer ese audio', 5000); }
              };
              const row = h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, recBtn,
                ref ? h('button', { class: 'btn sm', onclick: async () => { await Audio.init(); const b2 = await Audio.ctx.decodeAudioData(ref.slice(0)); const src = Audio.ctx.createBufferSource(); src.buffer = b2; src.connect(Audio.ctx.destination); src.start(); } }, icon('play'), 'Oír mi voz') : '',
                h('button', { class: 'btn sm', onclick: () => file.click() }, '📂 Cargar un audio'), file, stLine);
              clonBox.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, h('small', { class: 'muted' }, 'Entrada:'), micSel, lvl), cleanT, row);
              if (ref) {
                const octs = [null, -12, 0, 12]; const oi = Math.max(0, octs.indexOf(v.cloneOct == null ? null : v.cloneOct));
                clonBox.append(toggle('Cantar con mi voz (al pulsar «Cantar mi canción con IA»)', !!v.clone, x => { v.clone = x; persist(); }),
                  h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } }, h('small', { class: 'muted' }, 'Octava:'), seg(['Automática', '−1 octava', 'Igual', '+1 octava'], oi, i => { v.cloneOct = octs[i]; persist(); })));
              }
              clonBox.append(h('small', { class: 'muted' }, 'Graba solo tu voz, sin música y cerca del micro: habla o canta unos 20 segundos. Clona solo tu voz o la de alguien que te dé permiso. Motor: Seed-VC (GPL-3.0).'));
            };
            clonRender();
            iaBox.append(h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, go, msg), bar,
              h('small', { class: 'muted' }, 'Canta tu letra con la melodía de arriba. Si cambias la letra o la melodía, vuelve a pulsar. Crédito de la voz: «Vocal: CHiAKi (DiffSinger)» · ', h('a', { href: 'https://chiaki.ch/character/chiaki#chiaki-terms', target: '_blank' }, 'condiciones de uso')), clonBox);
          };
          iaRender();
        }
        b.append(window.armoniaIA ? h('h4', { style: { margin: '16px 0 6px' } }, 'O llévala a un programa de voz') : sec('2', 'Llévala al programa de voz'),
          h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
            h('button', { class: 'btn gold', onclick: xml }, icon('download'), 'Voz con letra (MusicXML)'),
            h('button', { class: 'btn', onclick: mid }, icon('download'), 'Voz con letra (MIDI)'),
            h('button', { class: 'btn', onclick: () => exportSong('wav0') }, icon('wave'), 'Música sin voz (WAV)')),
          h('ol', { class: 'small', style: { margin: '8px 0 0', paddingLeft: '20px', lineHeight: 1.5 } },
            h('li', null, 'Instala ', h('b', null, 'OpenUtau'), ' (gratis, en el PC) y una voz que cante en español. También vale ', h('b', null, 'Synthesizer V'), '.'),
            h('li', null, 'Abre el archivo ', h('b', null, '.musicxml'), ' (Archivo → Abrir) y elige la voz para la pista.'),
            h('li', null, 'Si quieres oír cómo queda, importa también la ', h('b', null, 'música sin voz'), ' (Archivo → Importar audio). Empieza a la vez que la voz.'),
            h('li', null, 'Exporta solo la pista de voz como WAV y cárgala aquí abajo.')));
        // 3 · voz cantada
        const file = h('input', { type: 'file', accept: 'audio/*,.wav,.mp3,.ogg,.flac,.m4a', style: { display: 'none' } });
        file.onchange = async () => {
          const f = file.files[0]; if (!f) return; toast('Cargando la voz…');
          try {
            await Audio.init(); const raw = await f.arrayBuffer(); const buf = await Audio.ctx.decodeAudioData(raw.slice(0));
            await G.Voice.saveTake(song.id, raw); v.take = { name: f.name, dur: Math.round(buf.duration) }; v.takeOn = true; vBuf = null; refresh();
            toast('Voz cargada: suena con la canción (' + Math.round(buf.duration) + ' s)'); redraw();
          } catch (e) { toast('No se pudo leer ese audio. Usa un WAV o MP3.', 5000); }
        };
        const box3 = h('div', { class: 'col', style: { gap: '8px' } });
        if (v.take) {
          box3.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, h('span', { class: 'badge' }, '🎤 ' + v.take.name + ' · ' + v.take.dur + ' s'),
              h('button', { class: 'btn sm primary', onclick: () => play(false) }, icon('play'), 'Escuchar con la voz'),
              h('button', { class: 'btn sm gold', onclick: () => exportSong('wav') }, icon('download'), 'Exportar canción con voz (WAV)'),
              h('button', { class: 'btn sm', onclick: () => exportSong('mp3') }, icon('download'), 'Con voz en MP3 (WhatsApp)'),
              h('button', { class: 'btn sm', onclick: () => file.click() }, 'Cambiar'),
              h('button', { class: 'btn sm danger', onclick: async () => { await G.Voice.removeTake(song.id).catch(() => {}); delete v.take; vBuf = null; refresh(); redraw(); } }, 'Quitar')),
            toggle('Sonar la voz cantada con la canción', v.takeOn !== false, x => { v.takeOn = x; refresh(); }),
            h('label', { class: 'lbl' }, 'Volumen de la voz'), G.UI.range(0, 150, Math.round((v.gain == null ? 1 : v.gain) * 100), 5, x => { v.gain = x / 100; persist(); }),
            h('label', { class: 'lbl' }, 'Ajustar a tiempo (si la voz va adelantada o atrasada)'), (() => { const lab = h('small', { class: 'muted' }, (v.adj || 0) + ' ms'); return h('div', { class: 'row', style: { gap: '8px' } }, G.UI.range(-600, 600, v.adj || 0, 10, x => { v.adj = x; lab.textContent = x + ' ms'; persist(); }), lab); })());
        } else box3.append(h('button', { class: 'btn primary', onclick: () => file.click() }, icon('upload'), 'Cargar la voz cantada (WAV o MP3)'));
        b.append(sec('3', 'Tu canción con voz'), box3, file, h('div', { class: 'foot' }, h('button', { class: 'btn gold', onclick: close }, 'Listo')));
      });

      // ── exportar
      const exportSong = async kind => {
        const { items, map } = buildItems(song, null); const its = applySectionMix(items, map, song);
        if (!its.some(it => it.name !== '—')) { toast('La canción no tiene acordes todavía'); return; }
        const opts = { bass: true, drums: true, scaleRoot: T.pcOf(kn()), scaleSemis: T.diatonicMap(T.scaleForMode(song.mode)), mix: MIX() };
        const voiceSong = () => ({ ...song, voice: { ...song.voice, gain: (song.voice.gain == null ? 1 : song.voice.gain) * MIX().voice.v } });
        const safe = song.title.replace(/[^\wáéíóúñÁÉÍÓÚÑ -]/g, '').trim() || 'cancion';
        if (kind === 'midi') { G.UI.download(G.ArmoniaExport.midiFile(its, Rhythm.POP, song.bpm, 1, opts), safe + '.mid'); toast('MIDI exportado (guitarra, bajo, melodía y batería por separado)'); }
        else if (kind === 'wav0') { toast('Renderizando la música sin voz…', 15000); const blob = await G.ArmoniaExport.renderWav(its, Rhythm.POP, song.bpm, 1, { ...opts, lead: 0 }); G.UI.download(blob, safe + ' - musica sin voz.wav'); toast('Música sin voz exportada: empieza justo en el compás 1, igual que la voz'); }
        else if (kind === 'wav') {
          const withVoice = !!(song.voice && song.voice.take && song.voice.takeOn !== false) && G.ArmoniaMix.audible(MIX(), 'voice');
          toast(withVoice ? 'Renderizando la canción con la voz…' : 'Renderizando la canción…', 15000);
          let blob = await G.ArmoniaExport.renderWav(its, Rhythm.POP, song.bpm, 1, opts);
          if (withVoice) { try { await Audio.init(); blob = await G.Voice.mixSong(blob, voiceSong(), Audio.ctx, 0.1); } catch (e) { toast('No se pudo mezclar la voz; exporto solo la música', 5000); } }
          G.UI.download(blob, safe + (withVoice ? ' (con voz)' : '') + '.wav'); toast(withVoice ? 'Canción exportada con la voz (WAV)' : 'WAV exportado');
        }
        else if (kind === 'mp3' || kind === 'mp3wa') {
          const withVoice = !!(song.voice && song.voice.take && song.voice.takeOn !== false) && G.ArmoniaMix.audible(MIX(), 'voice');
          toast(withVoice ? 'Preparando el MP3 con la voz…' : 'Preparando el MP3…', 30000);
          try {
            let blob = await G.ArmoniaExport.renderWav(its, Rhythm.POP, song.bpm, 1, opts);
            if (withVoice) { try { await Audio.init(); blob = await G.Voice.mixSong(blob, voiceSong(), Audio.ctx, 0.1); } catch (e) { toast('No se pudo mezclar la voz; hago el MP3 solo con la música', 5000); } }
            const mp3 = await wavToMp3(blob, 128, f => toast('Preparando el MP3… ' + Math.round(f * 100) + ' %', 30000));
            const name = safe + (withVoice ? ' (con voz)' : '') + '.mp3';
            if (kind === 'mp3wa') { await shareFile(name, 'audio/mpeg', mp3, song.title + ' · hecha con Armonía'); toast('MP3 listo (' + (mp3.size / 1048576).toFixed(1) + ' MB): elige WhatsApp, correo o donde quieras', 5000); }
            else { G.UI.download(mp3, name); toast('MP3 exportado (' + (mp3.size / 1048576).toFixed(1) + ' MB): ya lo puedes mandar por WhatsApp', 5000); }
          } catch (e) { console.warn(e); toast('No se pudo hacer el MP3. Prueba a exportar en WAV.', 6000); }
        }
        else printSheet();
      };
      // cancionero en PDF: tablatura de toda la canción con la forma del acorde encima de cada compás y la letra debajo
      const printSheet = () => {
        const host = h('div', { style: { position: 'fixed', left: '-12000px', top: '0', width: '1040px' } }); document.body.append(host);
        const scale = { root: T.pcOf(kn()), semis: T.diatonicMap(T.scaleForMode(song.mode)) };
        const blocks = [];
        song.sections.forEach((sec, si) => {
          const { items, map } = buildItems(song, si); const its = applySectionMix(items, map, song);
          const r = Rhythm.find(sec.rhythm) || Rhythm.POP; const rows = [];
          for (let k = 0; k < its.length; k += 4) {
            const tv = new G.UI.TabView({ height: 252, cols: 4, diagrams: true }); host.append(tv.el);
            tv.set(its.slice(k, k + 4), r, scale); tv.draw(); tv.run = false;
            rows.push({ img: tv.canvas.toDataURL('image/png'), lyr: map.slice(k, k + 4).map(m => m.half === 1 ? '' : (sec.bars[m.bi] || {}).lyric || '') });
            tv.el.remove();
          }
          blocks.push({ name: sec.name + (sec.repeat > 1 ? '  ×' + sec.repeat : ''), sub: r.label() + (sec.lick ? ' · ♪ ' + sec.lick : ''), rows });
        });
        host.remove();
        G.UI.printDoc(song.title, doc => {
          const st = doc.createElement('style');
          st.textContent = "body{font-family:'Segoe UI',Roboto,Arial,sans-serif;padding:22px;color:#111}h1{margin:0}.meta{color:#555;margin:4px 0 6px}h2{margin:18px 0 2px;font-size:14px;letter-spacing:2px;text-transform:uppercase;border-bottom:1px solid #ccc;padding-bottom:3px;break-after:avoid}h2 small{letter-spacing:0;text-transform:none;color:#777;font-weight:400;margin-left:8px}.row{break-inside:avoid;margin-bottom:6px}img{width:100%;display:block;filter:invert(1) hue-rotate(180deg)}.ly{display:grid;grid-template-columns:repeat(4,1fr);padding-left:5%;font-style:italic;font-size:13px;color:#222;min-height:16px}.ley{color:#666;font-size:11px;margin-top:14px}";
          doc.head.append(st);
          const body = doc.body;
          body.innerHTML = '<h1></h1><div class="meta"></div>';
          body.querySelector('h1').textContent = song.title;
          body.querySelector('.meta').textContent = [song.author, T.disp(kn()) + (minorMode(song.mode) ? ' menor' : ' mayor'), song.bpm + ' BPM', song.style, V.capo ? 'cejilla ' + V.capo : ''].filter(Boolean).join(' · ');
          for (const bl of blocks) {
            const h2 = doc.createElement('h2'); h2.textContent = bl.name; const sm = doc.createElement('small'); sm.textContent = bl.sub; h2.append(sm); body.append(h2);
            for (const rw of bl.rows) {
              const d = doc.createElement('div'); d.className = 'row'; const img = doc.createElement('img'); img.src = rw.img; d.append(img);
              const ly = doc.createElement('div'); ly.className = 'ly'; rw.lyr.forEach(t => { const x = doc.createElement('div'); x.textContent = t; ly.append(x); }); d.append(ly); body.append(d);
            }
          }
          const ley = doc.createElement('div'); ley.className = 'ley'; ley.textContent = '↓↑ rasgueo · números = traste · bajo y melodía con su nota · Ch charles · Cj caja · Bo bombo · Hecha con Armonía'; body.append(ley);
        });
      };
      const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

      // ── tablatura de toda la canción (abajo, como una partitura: 4 compases por línea)
      const songTab = h('div', { class: 'songtab' });
      let tabRows = [], curRow = null;
      // ── pistas de la canción: acordes, arpegios, licks, baterías y bajos, cada una en su carril
      const lanesBox = h('div', { class: 'lanes', style: { overflowX: 'auto', paddingBottom: '6px' } });
      const laneSel = this.laneSel || (this.laneSel = { k: null, set: new Set(), last: -1 }); // casillas elegidas en un carril
      const laneBar = h('div', { class: 'row lane-actions', style: { gap: '8px', flexWrap: 'wrap', alignItems: 'center', minHeight: '34px', marginBottom: '6px' } });
      const renderLanes = () => {
        lanesBox.innerHTML = ''; laneBar.innerHTML = ''; if (!G.TrackLib) return;
        const gb = G.TrackLib.flat(song); const W = 74;
        for (const i of [...laneSel.set]) if (i >= gb.length) laneSel.set.delete(i);
        const KN = Object.fromEntries(G.TrackLib.KINDS.map(x => [x[0], x[1]]));
        const selList = () => [...laneSel.set].sort((a, b) => a - b);
        const applySel = fn => { snap(); const l = selList(); fn(l); changed(); };
        if (laneSel.k && laneSel.set.size) {
          const k = laneSel.k; const n = laneSel.set.size; const items = G.TrackLib.list(k);
          const libBtn = h('button', { class: 'btn sm primary' }, 'Poner en los ' + n + ' compases ▾');
          libBtn.onclick = e => {
            const opts = [{ header: KN[k] + ' · ' + n + (n === 1 ? ' compás' : ' compases') }];
            items.forEach(it => opts.push({ label: it.name, run: () => applySel(l => { const c = G.TrackLib.fill(song, k, it, l); toast('«' + it.name + '» en ' + c + ' compases'); }) }));
            if (k === 'arpegios') arpList().forEach(ar => opts.push({ label: '🪕 ' + ar.name, run: () => applySel(l => { if (!Rhythm.find(ar.name)) G.Shared.saveUserRhythm(ar); l.forEach(i => { gb[i].bar.gmode = 'arp'; gb[i].bar.arp = ar.name; }); }) }));
            if (k === 'rasgueos') opts.push({ label: '⇅ Un ritmo de la lista…', run: () => rhythmPicker(song.style, Rhythm.POP, r => applySel(l => l.forEach(i => { gb[i].bar.rhythm = r.name; gb[i].bar.gmode = 'chords'; delete gb[i].bar.arp; }))) });
            if (k === 'guitarras') opts.push({ label: '♪ Un lick de la biblioteca…', run: () => lickPicker({ title: 'Lick para ' + n + ' compases', style: song.style }, lk => applySel(l => l.forEach(i => { if (lk) { gb[i].bar.lick = lk.name; delete gb[i].bar.nolick; } else { delete gb[i].bar.lick; gb[i].bar.nolick = true; } }))) });
            if (opts.length === 1) opts.push({ label: '(vacío: compón en Tablatura y guarda con 💾)', run: () => App.go('tablatura') });
            menuAt(e.currentTarget, opts);
          };
          laneBar.append(h('b', null, KN[k] + ': ' + n + (n === 1 ? ' compás elegido' : ' compases elegidos')), libBtn,
            k === 'rasgueos' || k === 'arpegios' ? h('button', { class: 'btn sm', title: 'Que la guitarra no suene en esos compases', onclick: () => applySel(l => l.forEach(i => { gb[i].bar.gmode = 'mute'; delete gb[i].bar.arp; })) }, '🔇 Sin guitarra') : '',
            h('button', { class: 'btn sm', onclick: () => applySel(l => l.forEach(i => G.TrackLib.clear(song, k, i, false))) }, 'Quitar'),
            h('button', { class: 'btn sm', onclick: () => { laneSel.set.clear(); laneSel.k = null; renderLanes(); } }, 'Deseleccionar'),
            h('span', { class: 'small muted' }, 'Mayús+clic elige un tramo · Ctrl+clic suma o quita compases'));
        } else laneBar.append(h('span', { class: 'small muted' }, 'Toca una o varias casillas de un carril (Mayús+clic para un tramo) y elige qué poner; o clic derecho para el menú rápido.'));
        const grid = h('div', { style: { display: 'grid', gridTemplateColumns: '110px repeat(' + gb.length + ', ' + W + 'px)', gap: '3px', minWidth: 'max-content', alignItems: 'stretch' } });
        grid.append(h('div', { class: 'small muted' }, ''));
        gb.forEach((g, i) => grid.append(h('div', { class: 'small', style: { fontWeight: g.bi === 0 ? 700 : 400, color: g.bi === 0 ? 'var(--text)' : 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', borderLeft: g.bi === 0 ? '2px solid var(--accent, #7b5cff)' : '0', paddingLeft: '4px' } }, g.bi === 0 ? g.sec.name : String(g.bi + 1))));
        const cellTxt = (k, g) => {
          const b = g.bar;
          if (k === 'acordes') return b.c.length ? b.c.map(e => T.Chord.decode(e).name(kn())).join(' ') : '·';
          if ((k === 'rasgueos' || k === 'arpegios') && (b.gmode || g.sec.gmode) === 'mute') return '🔇';
          if (k === 'rasgueos') { const m = b.gmode || g.sec.gmode; return m === 'arp' ? '—' : b.rhythm ? '⇅ ' + b.rhythm : '⇅ ' + (g.sec.rhythm || ''); }
          if (k === 'arpegios') { const m = b.gmode || g.sec.gmode; const a = b.arp || g.sec.arp; return m === 'arp' && a ? '🪕 ' + a : '⇅'; }
          if (k === 'guitarras') return b.lick ? '♪ ' + b.lick : (g.sec.lick && !b.nolick ? '♪ ' + g.sec.lick : '—');
          if (k === 'baterias') return g.sec.drums === false ? '✕' : b.drm ? '🥁 propia' : 'ritmo';
          if (k === 'bajos') return g.sec.bass === false ? '✕' : b.bassN ? '🎸 ' + b.bassN.length + ' notas' : 'auto';
          return '';
        };
        const own = (k, g) => { const b = g.bar; return k === 'acordes' ? !!b.c.length : k === 'rasgueos' ? !!b.rhythm && (b.gmode || g.sec.gmode) !== 'arp' : k === 'arpegios' ? (b.gmode || g.sec.gmode) === 'arp' : k === 'guitarras' ? !!b.lick : k === 'baterias' ? !!b.drm : !!b.bassN; };
        const laneMenu = (k, name, i, e) => {
          const items = G.TrackLib.list(k); const g = gb[i];
          const libItems = items.map(it => ({ label: it.name, run: () => { snap(); const n = G.TrackLib.place(song, k, it, i); changed(); toast('«' + it.name + '» puesto en ' + n + (n === 1 ? ' compás' : ' compases') + ' desde el ' + (i + 1)); } }));
          const extra = [];
          if (k === 'guitarras') extra.push({ label: '♪ Elegir un lick de la biblioteca…', run: () => lickPicker({ title: 'Lick para el compás ' + (i + 1), style: song.style, current: g.bar.lick ? L.byName(g.bar.lick) : null }, l => { snap(); if (l) { g.bar.lick = l.name; delete g.bar.nolick; } else { delete g.bar.lick; g.bar.nolick = true; } changed(); }) });
          if (k === 'arpegios') extra.push({ label: '🪕 Un arpegio de la lista (toda la sección desde aquí)…', run: () => setTimeout(() => menu(e.clientX, e.clientY, [{ header: 'Arpegio' }, ...arpList().map(ar => ({ label: ar.name, run: () => { snap(); if (!Rhythm.find(ar.name)) G.Shared.saveUserRhythm(ar); g.sec.bars.forEach((bar, bi) => { if (bi >= g.bi) { bar.gmode = 'arp'; bar.arp = ar.name; } }); changed(); } }))]), 0) });
          if (k === 'rasgueos') extra.push({ label: '⇅ Un ritmo de la lista (toda la sección desde aquí)…', run: () => rhythmPicker(song.style, Rhythm.find(g.bar.rhythm || g.sec.rhythm) || Rhythm.POP, r => { snap(); g.sec.bars.forEach((bar, bi) => { if (bi >= g.bi) { bar.rhythm = r.name; bar.gmode = 'chords'; delete bar.arp; } }); changed(); }) });
          if (k === 'acordes') extra.push({ label: '✎ Cambiar el acorde de este compás…', run: () => { sel.sec = g.si; sel.bar = g.bi; renderTimeline(); renderBars(); renderSecCtl(); const el = barsBox.querySelector('.slot[data-bi="' + g.bi + '"]'); if (el) el.click(); } });
          const LBL = { acordes: 'Mis acordes', rasgueos: 'Mis rasgueos', arpegios: 'Mis arpegios', guitarras: 'Mis guitarras', baterias: 'Mis baterías', bajos: 'Mis bajos' }[k];
          menu(e.clientX, e.clientY, [{ header: name + ' · compás ' + (i + 1) + ' (' + g.sec.name + ')' }, ...extra,
            { header: 'Poner desde ' + LBL }, ...(libItems.length ? libItems : [{ label: '(vacío: compón en Tablatura y guarda con 💾)', run: () => { App.go('tablatura'); } }]),
            { header: '' },
            { label: 'Quitar en este compás', run: () => { snap(); G.TrackLib.clear(song, k, i, false); changed(); } },
            { label: 'Quitar en toda la sección «' + g.sec.name + '»', run: () => { snap(); G.TrackLib.clear(song, k, i, true); changed(); } }]);
        };
        for (const [k, name, ic] of G.TrackLib.KINDS) {
          grid.append(h('div', { class: 'small', style: { fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' } }, ic + ' ' + name));
          gb.forEach((g, i) => {
            const on = own(k, g); const isPlay = playing && playing.si === g.si && playing.bi === g.bi;
            const selected = laneSel.k === k && laneSel.set.has(i);
            grid.append(h('button', { class: 'lane-cell', 'data-si': g.si, 'data-bi': g.bi, title: name + ' · compás ' + (i + 1) + ' · toca para elegir; clic derecho: menú',
              oncontextmenu: e => { e.preventDefault(); laneMenu(k, name, i, e); },
              onclick: e => { if (laneSel.k !== k) { laneSel.k = k; laneSel.set.clear(); laneSel.last = -1; }
                if (e.shiftKey && laneSel.last >= 0) { const [a0, a1] = [Math.min(laneSel.last, i), Math.max(laneSel.last, i)]; for (let x = a0; x <= a1; x++) laneSel.set.add(x); }
                else if (e.ctrlKey || e.metaKey || isMobile()) { if (laneSel.set.has(i)) laneSel.set.delete(i); else laneSel.set.add(i); laneSel.last = i; }
                else { const only = laneSel.set.size === 1 && laneSel.set.has(i); laneSel.set.clear(); if (!only) laneSel.set.add(i); laneSel.last = i; }
                if (!laneSel.set.size) laneSel.k = null; renderLanes(); },
              style: { height: '34px', border: '1px solid var(--line)', borderRadius: '6px', cursor: 'pointer', font: '600 11px var(--body, sans-serif)', color: on ? 'var(--text)' : 'var(--muted)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', padding: '0 4px',
                boxShadow: selected ? 'inset 0 0 0 2px var(--cyan, #19b4d6)' : '', background: isPlay ? 'color-mix(in srgb, var(--gold, #e0b04a) 35%, transparent)' : on ? 'color-mix(in srgb, var(--accent, #7b5cff) 28%, transparent)' : 'transparent' } }, cellTxt(k, g)));
          });
        }
        lanesBox.append(grid);
      };
      const renderTab = () => {
        renderLanes();
        songTab.innerHTML = ''; tabRows = []; curRow = null;
        const scale = { root: T.pcOf(kn()), semis: T.diatonicMap(T.scaleForMode(song.mode)) };
        song.sections.forEach((s, si) => {
          const { items, map } = buildItems(song, si); const its = applySectionMix(items, map, song);
          const r = Rhythm.find(s.rhythm) || Rhythm.POP;
          songTab.append(h('div', { class: 'st-head', style: { '--c': typeColor(s.type) } }, h('span', { class: 'sec-dot', style: { background: typeColor(s.type) } }), h('b', null, s.name + (s.repeat > 1 ? '  ×' + s.repeat : '')), h('span', { class: 'small muted' }, (s.gmode === 'arp' && s.arp ? '🎸 ' + s.arp : r.label()) + (s.lick ? ' · ♪ ' + s.lick : ''))));
          for (let k = 0; k < its.length; k += COLS()) {
            const chunk = its.slice(k, k + COLS()), cmap = map.slice(k, k + COLS());
            const tv = new TabView({ height: 252, cols: COLS(), diagrams: true }); tv.el.classList.add('st-row');
            tv.set(chunk, r, scale);
            const lyr = h('div', { class: 'st-lyr', style: { gridTemplateColumns: 'repeat(' + COLS() + ', 1fr)' } }, cmap.map(m => h('div', null, m.half === 1 ? '' : (s.bars[m.bi] || {}).lyric || '')));
            const wrap = h('div', { class: 'st-wrap' }, tv.el, lyr);
            songTab.append(wrap);
            tabRows.push({ si, map: cmap, tv, wrap });
          }
        });
        if (!song.sections.some(x => x.bars.some(b => b.c.length))) songTab.append(h('div', { class: 'hint' }, 'Cuando pongas acordes, aquí aparecerá la tablatura de toda la canción.'));
      };
      const followTab = m => {
        const row = tabRows.find(r => r.si === m.si && r.map.some(x => x.bi === m.bi && x.half === m.half));
        if (curRow && curRow !== row) curRow.tv.cur = { bar: -1, step: -1 };
        curRow = row || null; if (!row) return;
        row.idx = row.map.findIndex(x => x.bi === m.bi && x.half === m.half);
        if (follow) {
          const top = row.wrap.offsetTop - songTab.offsetTop;
          if (top < songTab.scrollTop || top + row.wrap.offsetHeight > songTab.scrollTop + songTab.clientHeight) songTab.scrollTo({ top: Math.max(0, top - 30), behavior: 'smooth' });
        }
      };
      let follow = true;

      // ── montaje
      const fb = new Fretboard({ height: 200, frets: 15, lefty: S.lefty });
      const nowBox = h('div', { class: 'now' });
      const tipC = G.Help && G.Help.howto('componer', 'Cómo empezar a componer', ['Pulsa <b>Componer por mí</b> (o <b>Nueva</b>) para tener una canción de partida.', '<b>Arrastra acordes</b> de la paleta a los compases (o elige un compás y toca un acorde). «Sugeridos» te dice cuál suele venir después.', 'Escribe la <b>letra</b> debajo de cada compás y pulsa <b>▶</b> para escucharla.'], 'componer');
      v.append(h('div', { class: 'stack' }, tipC, topBar,
        h('div', { class: 'panel pad' }, h('div', { class: 'row', style: { marginBottom: '10px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, 'Estructura · arrastra los bloques para ordenarlos · clic derecho para más opciones'), nowBox), timeline),
        h('div', { class: 'compose-grid' },
          h('div', { class: 'panel pad' }, secHead, barsBox, h('div', { class: 'hint', style: { marginTop: '10px' } }, 'Arrastra acordes desde la paleta a los compases, o elige un compás y haz clic en un acorde. Arrastra un acorde de un compás a otro para moverlo (con Ctrl, para copiarlo). Clic derecho en un compás: más opciones · doble clic: escuchar · Supr: vaciar · flechas: cambiar de compás.')),
          h('div', { class: 'panel pad', style: { alignSelf: 'start', position: 'sticky', top: '0' } }, h('div', { class: 'ttl' }, 'Paleta de acordes'), palTabs, h('div', { style: { height: '12px' } }), pal)),
        h('div', { class: 'panel pad' }, h('div', { class: 'row', style: { marginBottom: '8px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, 'Pistas de la canción · acordes, rasgueos, arpegios, licks, baterías y bajos'),
          h('span', { class: 'small muted' }, 'Elige casillas y pon lo que quieras de tus bibliotecas'), h('button', { class: 'btn sm', onclick: () => App.go('tablatura') }, '🎸 Componer pistas')), laneBar, lanesBox),
        h('div', { class: 'panel', style: { padding: '12px' } }, h('div', { class: 'ttl' }, 'Mástil · pasa el ratón por un acorde para ver cómo se toca'), fb.el),
        h('div', { class: 'panel pad' }, h('div', { class: 'row', style: { marginBottom: '10px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, 'Tablatura de la canción'),
          h('span', { class: 'small muted' }, '↓↑ rasgueo · números = traste · bajo en verde · melodía en dorado · batería abajo'),
          toggle('Seguir lo que suena', true, x => follow = x),
          h('button', { class: 'btn sm', onclick: () => exportSong('sheet') }, icon('prog'), 'Imprimir cancionero')), songTab)));
      renderTimeline(); renderSecCtl(); renderBars(); renderPalette(); updateStats(); syncPlay(); renderTab();
    },
    leave() { if (this.player) this.player.stop(); } };

  App.screens.componer = compose;
  G.Compose = { keyName, suggest, autoCompose, buildItems, STATS, packSong, toCode, fromText, importShared, songText, shareFile, shareText, copyText };
})(window);

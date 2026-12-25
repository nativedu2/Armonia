/* Armonía · voz cantada
   - separa la letra en sílabas (español; inglés aproximado) con su acento
   - inventa una melodía para la letra a partir de los acordes de la canción
   - exporta la voz (MusicXML y MIDI con letra) para OpenUtau / Synthesizer V
   - guarda la voz cantada (WAV/MP3) que devuelven esos programas y la suena a tiempo con la canción */
'use strict';
(function (G) {
  const { T, Rhythm, P } = G.Armonia;

  // ───────────── sílabas ─────────────
  const VOW = 'aeiouáéíóúü';
  const WEAK = 'iuü';
  const ACC = 'áéíóú';
  const VOWIDX = { a: 0, á: 0, e: 1, é: 1, i: 2, í: 2, y: 2, o: 3, ó: 3, u: 4, ú: 4, ü: 4 };
  const UNSTRESSED_ES = new Set('el la los las lo le les un una unos unas de del al a en con por para sin y e o u ni que se me te nos os mi mis tu tus su sus si pero mas cuando como donde ya'.split(' '));
  const ES_WORDS = new Set('el la los las de que y en un una por con no mi tu me te se es yo mas pero para como cuando amor corazon vida noche quiero eres soy estoy sin todo'.split(' '));
  const EN_WORDS = new Set('the and you i my me your is are to of in it be love heart night baby oh we all when on with this that dont im'.split(' '));
  const INSEP = /^(pr|br|tr|dr|cr|kr|gr|fr|pl|bl|cl|kl|gl|fl)$/;
  const strip = s => s.toLowerCase().normalize('NFC').replace(/[^a-záéíóúüñ\-']/g, '');

  function lang(text) {
    if (/[ñáéíóú¿¡]/i.test(text)) return 'es';
    let es = 0, en = 0;
    for (const w of text.toLowerCase().split(/\s+/)) { const x = w.replace(/[^a-z']/g, '').replace(/'/g, ''); if (ES_WORDS.has(x)) es++; if (EN_WORDS.has(x)) en++; }
    return en > es ? 'en' : 'es';
  }
  // grupos de letras: ch, ll, rr y qu/gu cuentan juntos
  function units(w) {
    const out = [];
    for (let i = 0; i < w.length; i++) {
      const two = w.substr(i, 2);
      if (two === 'ch' || two === 'll' || two === 'rr') { out.push(two); i++; continue; }
      out.push(w[i]);
    }
    return out;
  }
  const isVowelAt = (u, i) => {
    const c = u[i]; if (c.length > 1) return false;
    if (VOW.includes(c)) return true;
    if (c === 'y') return i > 0 && !(i + 1 < u.length && VOW.includes(u[i + 1])); // «rey», «muy»; «yo» es consonante
    return false;
  };
  function sylEs(w) {
    const u = units(w); const n = u.length; if (!n) return [];
    const isV = u.map((_, i) => isVowelAt(u, i));
    if (n === 1 && w === 'y') return ['y'];
    // núcleos: vocales seguidas, partidas por hiato (dos fuertes, o í/ú acentuadas)
    const nuclei = []; let i = 0;
    while (i < n) {
      if (!isV[i]) { i++; continue; }
      let s = i, e = i;
      while (e + 1 < n && isV[e + 1]) {
        const a = u[e], b = u[e + 1];
        const strongA = !WEAK.includes(a) && a !== 'y', strongB = !WEAK.includes(b) && b !== 'y';
        // «qu»/«gu» + e/i: la u no cuenta como vocal propia
        if ((strongA && strongB) || 'íú'.includes(a) || 'íú'.includes(b)) { if (!(e === s && (u[s - 1] === 'q' || u[s - 1] === 'g') && a === 'u')) break; }
        e++;
      }
      nuclei.push([s, e]); i = e + 1;
    }
    if (!nuclei.length) return [w];
    const cuts = [];
    for (let k = 0; k + 1 < nuclei.length; k++) {
      const a = nuclei[k][1] + 1, b = nuclei[k + 1][0]; const cons = u.slice(a, b); const c = cons.length;
      let at;
      if (c === 0) at = a;
      else if (c === 1) at = a;
      else if (c === 2) at = INSEP.test(cons.join('')) ? a : a + 1;
      else if (c === 3) at = INSEP.test(cons.slice(1).join('')) ? a + 1 : a + 2;
      else at = a + 2;
      cuts.push(at);
    }
    const out = []; let st = 0;
    for (const c of cuts) { out.push(u.slice(st, c).join('')); st = c; }
    out.push(u.slice(st).join(''));
    return out.filter(Boolean);
  }
  function stressEs(sy, word) {
    const k = sy.findIndex(s => /[áéíóú]/.test(s)); if (k >= 0) return k;
    if (sy.length === 1) return UNSTRESSED_ES.has(word) ? -1 : 0;
    return /[aeiouns]$/.test(word) ? sy.length - 2 : sy.length - 1;
  }
  function sylEn(w) {
    let base = w.replace(/'/g, '');
    const groups = []; const re = /[aeiouy]+/g; let m;
    while ((m = re.exec(base))) groups.push([m.index, m.index + m[0].length - 1]);
    // la e muda final («love», «time») no hace sílaba
    if (groups.length > 1) { const g = groups[groups.length - 1]; if (g[0] === g[1] && g[0] === base.length - 1 && base[g[0]] === 'e' && !/[^aeiou]le$/.test(base)) groups.pop(); }
    if (groups.length <= 1) return [w];
    const cuts = [];
    for (let k = 0; k + 1 < groups.length; k++) {
      const a = groups[k][1] + 1, b = groups[k + 1][0]; const c = b - a; const cl = base.slice(a, b);
      if (c <= 1) cuts.push(a);
      else if (/^(th|sh|ch|ph|wh)$/.test(cl.slice(-2)) && c === 2) cuts.push(a);
      else if (cl.startsWith('ck')) cuts.push(a + 2);
      else cuts.push(a + 1);
    }
    const out = []; let st = 0;
    for (const c of cuts) { out.push(w.slice(st, c)); st = c; }
    out.push(w.slice(st));
    return out.filter(Boolean);
  }
  // sílabas de una línea de letra: [{t, st (acentuada), wp (single/begin/middle/end), vow, end (fin de frase)}]
  function syllables(text, lg) {
    const out = []; if (!text || !text.trim()) return out;
    lg = lg || lang(text);
    const words = text.trim().split(/\s+/);
    for (const raw of words) {
      const clean = strip(raw); if (!clean.replace(/[-']/g, '')) continue;
      const word = clean.replace(/-/g, '');
      let parts;
      if (clean.includes('-')) parts = clean.split('-').filter(Boolean);
      else parts = lg === 'en' ? sylEn(word) : sylEs(word);
      let stI = lg === 'en' ? (parts.length === 1 ? 0 : 0) : stressEs(parts, word);
      // devolver las sílabas con las mayúsculas originales
      const src = raw.replace(/[-]/g, ''); let pos = 0; const letters = src.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ']/g, '');
      parts.forEach((p, k) => {
        const len = p.replace(/'/g, '').length; let t = ''; let taken = 0;
        while (taken < len && pos < letters.length) { const c = letters[pos++]; t += c; if (c !== "'") taken++; }
        const vm = p.match(/[áéíóúaeiouüy]/); const vow = vm ? VOWIDX[vm[0]] : 0;
        out.push({ t: t || p, st: k === stI, wp: parts.length === 1 ? 'single' : k === 0 ? 'begin' : k === parts.length - 1 ? 'end' : 'middle', vow, end: k === parts.length - 1 && /[,.;:!?…]$/.test(raw) });
      });
    }
    if (out.length) out[out.length - 1].end = true;
    return out;
  }
  const syllableText = text => syllables(text).map(s => (s.st ? s.t.toUpperCase() : s.t) + (s.wp === 'begin' || s.wp === 'middle' ? '·' : ' ')).join('').trim();

  // ───────────── la canción en el tiempo ─────────────
  const minorMode = mode => [1, 2, 5, 6, 7, 8].includes(mode);
  const keyName = song => (minorMode(song.mode) ? T.KEY_MINOR : T.KEY_MAJOR)[song.key];
  function meterOf(r) {
    if (r.beats === 12) return { Q: 6, U: 24, ts: [12, 8] };
    if (r.beats === 2 && r.steps % 3 === 0) return { Q: 3, U: 12, ts: [6, 8] };
    const q = Math.max(1, r.beats); return { Q: q, U: q * 4, ts: [q, 4] };
  }
  // todos los compases como suenan (con repeticiones): tiempo, métrica y acorde en cada momento
  function timeline(song) {
    const kn = keyName(song); const bars = []; let t = 0; let prevCh = null;
    song.sections.forEach((sec, si) => {
      const r = Rhythm.find(sec.rhythm) || Rhythm.forStyle(song.style)[0];
      for (let rep = 0; rep < (sec.repeat || 1); rep++) sec.bars.forEach((bar, bi) => {
        const cs = (bar.c || []).map(e => { try { return T.Chord.decode(e); } catch (x) { return null; } }).filter(Boolean)
          .map(c => { const root = c.rootPc(kn); return { root, pcs: T.chordPcs(root, c.q), q: c.q }; });
        const rb = cs.length && bar.rhythm ? (Rhythm.find(bar.rhythm) || r) : r;
        const me = meterOf(rb); const sec_ = P.barSec(rb, song.bpm);
        const c0 = cs[0] || prevCh, c1 = cs.length === 2 && me.Q % 2 === 0 ? cs[1] : c0;
        bars.push({ si, bi, rep, t, dur: sec_, ...me, chordAt: u => (u < me.U / 2 ? c0 : c1), lyric: bar.lyric || '' });
        if (cs.length) prevCh = cs[cs.length - 1];
        t += sec_;
      });
    });
    return { bars, total: t };
  }

  // ───────────── la melodía ─────────────
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
  const hash = s => { let x = 2166136261; for (const c of String(s)) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };
  const OKLEN = [24, 16, 12, 8, 6, 4, 3, 2, 1]; // figuras sin ligaduras (las ligaduras confunden a los programas de voz)
  const fitLen = l => OKLEN.find(x => x <= l) || 1;
  const REG = { Estribillo: 4, 'Pre-estribillo': 2, Puente: 2, Solo: 2 };

  function rhythmFor(syl, U, end, R) {
    const n = Math.min(syl.length, U); if (!n) return [];
    // cuánto se sostiene la última sílaba: al final de frase, al menos un tiempo y medio
    const hold = Math.min(end ? 6 : 3, Math.max(1, U - n));
    const avail = U - hold;
    const len = syl.slice(0, n).map(() => 2);
    let sum = () => len.reduce((a, b) => a + b, 0) - len[n - 1];
    // demasiadas sílabas: semicorcheas en las átonas (sobre todo antes de una acentuada), luego en las demás
    const order = [...Array(n - 1).keys()].sort((a, b) => (syl[a].st - syl[b].st) || ((syl[b + 1] && syl[b + 1].st ? 1 : 0) - (syl[a + 1] && syl[a + 1].st ? 1 : 0)) || (R() - 0.5));
    for (const k of order) { if (sum() + 1 <= avail) break; len[k] = 1; }
    // pocas sílabas: negras en las acentuadas, y en todas si caben de sobra
    if (sum() + 2 <= avail - 2) for (let k = 0; k < n - 1; k++) if (syl[k].st && sum() + 2 <= avail - 2) len[k] = 4;
    if (sum() * 2 <= avail - 4 && n <= U / 4) for (let k = 0; k < n - 1; k++) len[k] = 4;
    // dónde empezar: que las acentuadas caigan en el pulso
    const span = sum(); let best = 0, bs = -1e9;
    for (let o = 0; o + span + hold <= U && o <= U / 2; o++) {
      let sc = -0.35 * o + (o % 2 ? -0.8 : 0) + R() * 0.6; let p = o;
      for (let k = 0; k < n; k++) { if (syl[k].st) { if (p % 4 === 0) sc += 2; else if (p % 2 === 0) sc += 0.6; if (p % (U / 2) === 0) sc += 1; } p += len[k]; }
      if (sc > bs) { bs = sc; best = o; }
    }
    const out = []; let p = best;
    for (let k = 0; k < n; k++) { const l = k === n - 1 ? (end ? U - p : Math.min(U - p, Math.max(hold, 2) + (R() < 0.5 ? 2 : 0))) : len[k]; out.push({ p, l: fitLen(Math.max(1, l)) }); p += len[k]; }
    return out;
  }
  // sinalefa: «co·en» se canta en una sola nota cuando la línea va apretada
  function sinalefa(syl, U) {
    if (syl.length * 2 <= U) return syl;
    const out = [];
    for (let idx = 0; idx < syl.length; idx++) {
      const x = syl[idx]; const prev = out[out.length - 1];
      if (prev && out.length + (syl.length - idx) > U / 2 && (prev.wp === 'end' || prev.wp === 'single') && (x.wp === 'begin' || x.wp === 'single') && /[aeiouáéíóú]$/i.test(prev.t) && /^h?[aeiouáéíóúy]/i.test(x.t) && !(prev.st && x.st)) {
        out[out.length - 1] = { ...prev, t: prev.t + x.t, st: prev.st || x.st, wp: prev.wp === 'single' ? (x.wp === 'single' ? 'single' : 'begin') : (x.wp === 'single' ? 'end' : 'middle'), end: x.end };
      } else out.push({ ...x });
    }
    return out;
  }

  // melodía de toda la canción: Map 'si:bi' → [{p, l, m, y, wp, st, vow}] (posiciones en semicorcheas del compás)
  function melody(song) {
    const v = song.voice || {}; const fem = v.range !== 'm';
    const tonic = T.pcOf(keyName(song)); const scale = T.scaleForMode(song.mode);
    const scPcs = new Set(scale.semis.map(x => T.mod12(tonic + x)));
    const base = fem ? 60 : 48; let tm = base + tonic; if (tm > base + 7) tm -= 12;
    const lo = Math.max(fem ? 55 : 43, tm - 5), hi = Math.min(fem ? 79 : 67, tm + 12);
    const lg = lang(song.sections.map(s => s.bars.map(b => b.lyric || '').join(' ')).join(' '));
    const { bars } = timeline(song); const out = new Map(); let prev = tm + 4, same = 0;
    const all = []; for (let m = lo; m <= hi; m++) all.push(m);
    song.sections.forEach((sec, si) => {
      const R = rng(hash((v.seed || 1) + '|' + sec.type + '|' + (sec.vocSeed || 0)));
      const sbars = bars.filter(b => b.si === si && b.rep === 0);
      const reg = REG[sec.type] || 0; const rcache = new Map();
      const withLyr = sbars.filter(b => b.lyric.trim()); const lastLyr = withLyr.length ? withLyr[withLyr.length - 1].bi : -1;
      sbars.forEach((b, k) => {
        const syl = lg === 'es' ? sinalefa(syllables(b.lyric, lg), b.U) : syllables(b.lyric, lg); if (!syl.length) { out.set(si + ':' + b.bi, []); return; }
        const q = k % 4; const lastOfSec = b.bi === lastLyr; const phraseEnd = q === 3 || lastOfSec || syl[syl.length - 1].end && R() < 0.5;
        const shape = syl.map(s => (s.st ? 1 : 0)).join('') + (phraseEnd ? 'e' : '');
        let rh = rcache.get(shape); if (!rh) { rh = rhythmFor(syl, b.U, phraseEnd, R); rcache.set(shape, rh); }
        const target = lastOfSec ? tm : tm + reg + [3, 5, 7, 0][q];
        const notes = [];
        rh.forEach((x, j) => {
          const ch = b.chordAt(x.p); const chPcs = ch ? new Set(ch.pcs) : scPcs;
          const strong = x.p % 4 === 0 || x.l >= 4; const last = j === rh.length - 1;
          const final = lastOfSec && last;
          let pool = all.filter(m => chPcs.has(T.mod12(m)));
          if (!strong && !final) pool = all.filter(m => scPcs.has(T.mod12(m)) || chPcs.has(T.mod12(m)));
          if (final && ch && ch.pcs.includes(tonic)) pool = all.filter(m => T.mod12(m) === tonic);
          if (!pool.length) pool = all;
          const tgt = last && phraseEnd ? (final ? tm : target - 2) : target;
          let bm = pool[0], bc = 1e9;
          for (const m of pool) {
            const d = Math.abs(m - prev);
            let c = 0.35 * Math.abs(m - tgt) + (d <= 2 ? 0 : d <= 4 ? 0.6 : d <= 7 ? 1.8 : 4) + R() * 1.2;
            if (m === prev) c += same >= 2 ? 1.6 * (same - 1) : R() < 0.35 ? -0.4 : 0.6; // repetir una nota sí, machacarla no
            if (c < bc) { bc = c; bm = m; }
          }
          same = bm === prev ? same + 1 : 0; prev = bm;
          const s = syl[Math.min(j, syl.length - 1)];
          let y = s.t; if (j === rh.length - 1 && syl.length > rh.length) y += syl.slice(rh.length).map(z => z.t).join('');
          notes.push({ p: x.p, l: x.l, m: bm, y, wp: s.wp, st: s.st, vow: s.vow });
        });
        out.set(si + ':' + b.bi, notes);
      });
    });
    return out;
  }
  const hasLyrics = song => song.sections.some(s => s.bars.some(b => (b.lyric || '').trim()));

  // notas de la voz guía para un compás (o medio compás) del reproductor
  function guideEvents(song, mel, map, item, t0, sr) {
    if (!map) return [];
    const notes = mel.get(map.si + ':' + map.bi); if (!notes || !notes.length) return [];
    const sec = song.sections[map.si]; const bar = sec.bars[map.bi];
    const r = Rhythm.find(sec.rhythm) || Rhythm.forStyle(song.style)[0];
    const rb = (bar.c || []).length && bar.rhythm ? (Rhythm.find(bar.rhythm) || r) : r;
    const me = meterOf(rb); const unit = P.barSec(rb, song.bpm) / me.U;
    const half = map.half; const from = half > 0 ? me.U / 2 : 0, to = half === 0 ? me.U / 2 : me.U;
    return notes.filter(n => n.p >= from && n.p < to).map(n => ({ k: 'voc', midi: n.m, f: t0 + Math.round((n.p - from) * unit * sr), g: 0.9, d: Math.min(3.8, n.l * unit * 0.96), vow: n.vow }));
  }

  // ───────────── exportar la voz ─────────────
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const SHARP = [['C', 0], ['C', 1], ['D', 0], ['D', 1], ['E', 0], ['F', 0], ['F', 1], ['G', 0], ['G', 1], ['A', 0], ['A', 1], ['B', 0]];
  const FLAT = [['C', 0], ['D', -1], ['D', 0], ['E', -1], ['E', 0], ['F', 0], ['G', -1], ['G', 0], ['A', -1], ['A', 0], ['B', -1], ['B', 0]];
  const FIFTHS = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 5: -1, 10: -2, 3: -3, 8: -4, 1: -5 };
  const TYPE = { 1: ['16th', 0], 2: ['eighth', 0], 3: ['eighth', 1], 4: ['quarter', 0], 6: ['quarter', 1], 8: ['half', 0], 12: ['half', 1], 16: ['whole', 0], 24: ['whole', 1] };
  const splitRest = l => { const o = []; while (l > 0) { const x = fitLen(l); o.push(x); l -= x; } return o; };

  function musicXml(song) {
    const mel = melody(song); const { bars } = timeline(song);
    const minor = minorMode(song.mode); const keyPc = T.pcOf(keyName(song)); const relMaj = minor ? T.mod12(keyPc + 3) : keyPc;
    const flats = FIFTHS[relMaj] < 0; const fem = (song.voice || {}).range !== 'm';
    const pitch = m => { const [st, al] = (flats ? FLAT : SHARP)[m % 12]; return `<pitch><step>${st}</step>${al ? `<alter>${al}</alter>` : ''}<octave>${Math.floor(m / 12) - 1}</octave></pitch>`; };
    let xml = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0">
  <work><work-title>${esc(song.title)}</work-title></work>
  <identification>${song.author ? `<creator type="lyricist">${esc(song.author)}</creator>` : ''}<encoding><software>Armonía</software><encoding-date>${new Date().toISOString().slice(0, 10)}</encoding-date></encoding></identification>
  <part-list><score-part id="P1"><part-name>Voz</part-name><score-instrument id="P1-I1"><instrument-name>Voz</instrument-name></score-instrument><midi-instrument id="P1-I1"><midi-channel>1</midi-channel><midi-program>54</midi-program></midi-instrument></score-part></part-list>
  <part id="P1">`;
    let lastTs = '', lastTempo = 0;
    bars.forEach((b, n) => {
      let body = '';
      const ts = b.ts.join('/'); const tempo = Math.round((b.Q * 60 / b.dur) * 100) / 100;
      if (n === 0 || ts !== lastTs) {
        body += `<attributes>${n === 0 ? `<divisions>4</divisions><key><fifths>${FIFTHS[relMaj] || 0}</fifths><mode>${minor ? 'minor' : 'major'}</mode></key>` : ''}<time><beats>${b.ts[0]}</beats><beat-type>${b.ts[1]}</beat-type></time>${n === 0 ? `<clef><sign>G</sign><line>2</line>${fem ? '' : '<clef-octave-change>-1</clef-octave-change>'}</clef>` : ''}</attributes>`;
        lastTs = ts;
      }
      if (Math.abs(tempo - lastTempo) > 0.01) { body += `<direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${Math.round(tempo)}</per-minute></metronome></direction-type><sound tempo="${tempo}"/></direction>`; lastTempo = tempo; }
      if (b.bi === 0 && b.rep === 0) body += `<direction placement="above"><direction-type><rehearsal>${esc(song.sections[b.si].name || song.sections[b.si].type)}</rehearsal></direction-type></direction>`;
      const notes = mel.get(b.si + ':' + b.bi) || [];
      const rest = l => splitRest(l).map(x => `<note><rest/><duration>${x}</duration><voice>1</voice><type>${TYPE[x][0]}</type>${TYPE[x][1] ? '<dot/>' : ''}</note>`).join('');
      if (!notes.length) body += `<note><rest measure="yes"/><duration>${b.U}</duration><voice>1</voice></note>`;
      else {
        let at = 0;
        for (const x of notes) {
          if (x.p > at) body += rest(x.p - at);
          const l = Math.min(x.l, b.U - x.p); const L = fitLen(l); const [ty, dot] = TYPE[L];
          body += `<note>${pitch(x.m)}<duration>${L}</duration><voice>1</voice><type>${ty}</type>${dot ? '<dot/>' : ''}<lyric number="1"><syllabic>${x.wp}</syllabic><text>${esc(x.y)}</text></lyric></note>`;
          at = x.p + L;
        }
        if (at < b.U) body += rest(b.U - at);
      }
      xml += `\n    <measure number="${n + 1}">${body}</measure>`;
    });
    return xml + `\n  </part>\n</score-partwise>\n`;
  }

  function midi(song) {
    const mel = melody(song); const { bars } = timeline(song);
    const tpq = 480; const tps = tpq * song.bpm / 60;
    const vlq = n => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
    const utf = s => [...s].map(c => { const k = c.charCodeAt(0); return k < 256 ? k : 63; }); // Latin-1: á é í ó ú ñ caben
    const evs = [];
    for (const b of bars) {
      const unit = b.dur / b.U;
      for (const x of mel.get(b.si + ':' + b.bi) || []) {
        const a = Math.round((b.t + x.p * unit) * tps), e = Math.max(a + 1, Math.round((b.t + (x.p + x.l) * unit) * tps) - 4);
        evs.push([a, 0, [0xff, 0x05, ...vlq(utf(x.y).length), ...utf(x.y)]], [a, 1, [0x90, x.m, 96]], [e, -1, [0x80, x.m, 0]]);
      }
    }
    evs.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const tempo = Math.round(60000000 / song.bpm);
    const name = utf('Voz');
    let tr = [0, 0xff, 0x03, ...vlq(name.length), ...name, 0, 0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255];
    let last = 0;
    for (const [t, , bytes] of evs) { tr.push(...vlq(t - last), ...bytes); last = t; }
    tr.push(0, 0xff, 0x2f, 0);
    const hd = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, (tpq >> 8) & 255, tpq & 255];
    const len = tr.length; const th = [0x4d, 0x54, 0x72, 0x6b, (len >> 24) & 255, (len >> 16) & 255, (len >> 8) & 255, len & 255];
    return new Blob([new Uint8Array([...hd, ...th, ...tr])], { type: 'audio/midi' });
  }

  // ───────────── la voz cantada (archivo de audio guardado en el dispositivo) ─────────────
  let dbP = null;
  const db = () => dbP || (dbP = new Promise((res, rej) => {
    const rq = indexedDB.open('armonia-voz', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('tomas');
    rq.onsuccess = () => res(rq.result); rq.onerror = () => { dbP = null; rej(rq.error); };
  }));
  const idb = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('tomas', mode); const rq = fn(tx.objectStore('tomas')); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }); };
  const cache = new Map(); // id canción → AudioBuffer
  async function saveTake(songId, arrayBuf) { await idb('readwrite', st => st.put(arrayBuf, songId)); cache.delete(songId); }
  async function removeTake(songId) { await idb('readwrite', st => st.delete(songId)); cache.delete(songId); }
  async function takeBuffer(songId, ctx) {
    if (cache.has(songId)) return cache.get(songId);
    const raw = await idb('readonly', st => st.get(songId)); if (!raw) return null;
    const buf = await ctx.decodeAudioData(raw.slice(0)); cache.set(songId, buf); return buf;
  }
  const playing = new Set();
  function playTake(buf, ctx, when, offset, dur, gain) {
    const src = ctx.createBufferSource(); src.buffer = buf; const g = ctx.createGain(); g.gain.value = gain == null ? 1 : gain;
    src.connect(g); g.connect(ctx.destination);
    let off = offset, w = when; if (off < 0) { w -= off; off = 0; }
    if (off >= buf.duration) return;
    try { if (dur != null) src.start(w, off, Math.max(0.01, dur)); else src.start(w, off); } catch (e) { return; }
    playing.add(src); src.onended = () => playing.delete(src);
  }
  function stopTakes() { for (const s of playing) { try { s.stop(); } catch (e) { /* */ } } playing.clear(); }

  // ───────────── pegar la letra entera: se reparte sola por secciones y compases ─────────────
  const INSTR = new Set(['Intro', 'Solo', 'Interludio', 'Outro']);
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
  function splitLine(line, n, lg) {
    // parte un verso en n trozos con parecido número de sílabas (sin romper palabras)
    const words = line.trim().split(/\s+/).filter(Boolean); if (n <= 1 || words.length <= 1) return [line.trim(), ...Array(Math.max(0, n - 1)).fill('')];
    const w = words.map(x => Math.max(1, syllables(x, lg).length)); const tot = w.reduce((a, b) => a + b, 0);
    const out = []; let acc = 0, cur = [], k = 1;
    words.forEach((x, i) => { cur.push(x); acc += w[i]; if (k < n && acc >= tot * k / n && i < words.length - 1) { out.push(cur.join(' ')); cur = []; k++; } });
    out.push(cur.join(' ')); while (out.length < n) out.push('');
    return out;
  }
  function placeLyrics(song, text) {
    const lg = lang(text);
    const blocks = []; let cur = null;
    for (const raw of text.replace(/\r/g, '').split('\n')) {
      const line = raw.trim();
      const tag = line.match(/^\[(.+)\]$/) || line.match(/^\(?([A-Za-zÁÉÍÓÚáéíóúñÑ\- ]{3,20}?)\s*\d*\)?\s*:$/);
      if (tag) { cur = { tag: tag[1].trim(), lines: [] }; blocks.push(cur); continue; }
      if (!line) { if (cur && cur.lines.length) cur = null; continue; }
      if (!cur) { cur = { tag: null, lines: [] }; blocks.push(cur); }
      cur.lines.push(line);
    }
    const stanzas = blocks.filter(b => b.lines.length);
    if (!stanzas.length) return { placed: 0, left: 0 };
    const vocal = song.sections.map((x, i) => i).filter(i => !INSTR.has(song.sections[i].type));
    const used = new Set(); let order = 0, placed = 0, left = 0, chorus = null;
    for (const st of stanzas) {
      let si = -1;
      if (st.tag) { const t = norm(st.tag).replace(/\d+$/, ''); si = song.sections.findIndex((x, i) => !used.has(i) && (norm(x.name).startsWith(t) || norm(x.type).startsWith(t) || (t.startsWith('coro') && x.type === 'Estribillo') || (t.startsWith('chorus') && x.type === 'Estribillo') || (t.startsWith('verse') && x.type === 'Verso') || (t.startsWith('bridge') && x.type === 'Puente'))); }
      if (si < 0) { while (order < vocal.length && used.has(vocal[order])) order++; si = order < vocal.length ? vocal[order++] : -1; }
      if (si < 0) { left++; continue; }
      used.add(si); put(song.sections[si], st); if (song.sections[si].type === 'Estribillo') chorus = st;
      placed++;
    }
    // los estribillos que quedan vacíos repiten la letra del estribillo
    if (chorus) song.sections.forEach((x, i) => { if (!used.has(i) && x.type === 'Estribillo' && !x.bars.some(z => (z.lyric || '').trim())) put(x, chorus); });
    return { placed, left };
    function put(sec, st) {
      const B = sec.bars.length; const L = st.lines.length;
      sec.bars.forEach(b => b.lyric = '');
      if (L >= B) {
        // más versos que compases: se juntan versos en cada compás
        for (let k = 0; k < B; k++) { const a = Math.floor(k * L / B), e = Math.floor((k + 1) * L / B); sec.bars[k].lyric = st.lines.slice(a, e).join(' '); }
      } else {
        let bi = 0;
        st.lines.forEach((ln, k) => { const n = Math.floor((k + 1) * B / L) - Math.floor(k * B / L); splitLine(ln, n, lg).forEach(x => { if (bi < B) sec.bars[bi++].lyric = x; }); });
      }
    }
  }

  // la voz para compartir dentro del archivo .armonia: mono a 24 kHz para que pese poco
  async function takeForShare(songId, ctx) {
    const buf = await takeBuffer(songId, ctx); if (!buf) return null;
    const sr = 24000; const n = Math.ceil(buf.duration * sr);
    const off = new OfflineAudioContext(1, n, sr); const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
    const out = await off.startRendering(); const d = out.getChannelData(0);
    const dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    const u = new Uint8Array(dv.buffer); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  async function takeFromShare(songId, b64) {
    const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    await saveTake(songId, u.buffer);
  }

  // notas para la IA: tiempo real (ms) de toda la canción, cada palabra en su primera nota y '+' en las siguientes
  function vocalNotes(song) {
    const mel = melody(song); const { bars } = timeline(song); const out = [];
    let cur = null;
    for (const b of bars) {
      const unit = b.dur / b.U;
      for (const x of mel.get(b.si + ':' + b.bi) || []) {
        const n = { t: Math.round((b.t + x.p * unit) * 1000), d: Math.round(x.l * unit * 1000), m: x.m, w: '+' };
        if (!cur || x.wp === 'begin' || x.wp === 'single') { cur = n; n.w = x.y; } else cur.w += x.y;
        if (x.wp === 'end' || x.wp === 'single') cur = null;
        out.push(n);
      }
    }
    return out;
  }

  // ── tu voz para el clon: grabar del micro, guardar y pasar a base64
  function encodeWav(d, sr) {
    const n = d.length; const dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return dv.buffer;
  }
  const toB64 = buf => { const u = new Uint8Array(buf); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(bin); };
  const MYVOICE = '__mi_voz__';
  // graba del micro (para con stop() o al llegar a maxSec); devuelve {wav: ArrayBuffer, dur}
  // entradas de audio del equipo (la Focusrite, el micro del portátil…)
  async function micDevices() {
    try {
      let list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
      if (list.length && !list.some(d => d.label)) { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); st.getTracks().forEach(t => t.stop()); list = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); }
      return list.filter(d => d.deviceId !== 'communications');
    } catch (e) { return []; }
  }
  // opts: { deviceId, clean (filtros de ruido), onLevel(0..1) }
  function recordVoice(ctx, maxSec, onTick, opts) {
    opts = opts || {}; let stopFn = null;
    const done = new Promise(async (res, rej) => {
      try {
        const audio = { echoCancellation: false, noiseSuppression: !!opts.clean, autoGainControl: !!opts.clean, channelCount: { ideal: 2 }, sampleRate: { ideal: 48000 } };
        if (opts.deviceId && opts.deviceId !== 'default') audio.deviceId = { exact: opts.deviceId };
        const stream = await navigator.mediaDevices.getUserMedia({ audio });
        // medidor de nivel en directo
        let meter = null;
        try { if (ctx.state !== 'running') await ctx.resume(); } catch (e) { /* */ }
        if (opts.onLevel) {
          const srcN = ctx.createMediaStreamSource(stream); const an = ctx.createAnalyser(); an.fftSize = 1024; srcN.connect(an); const buf = new Float32Array(an.fftSize);
          meter = setInterval(() => { an.getFloatTimeDomainData(buf); let pk = 0; for (const x of buf) pk = Math.max(pk, Math.abs(x)); opts.onLevel(pk); }, 80);
        }
        const rec = new MediaRecorder(stream); const chunks = []; const t0 = Date.now();
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.onstop = async () => {
          clearInterval(tick); if (meter) clearInterval(meter); stream.getTracks().forEach(t => t.stop());
          try {
            const raw = await new Blob(chunks).arrayBuffer(); const ab = await ctx.decodeAudioData(raw);
            // interfaces como la Focusrite meten el micro solo en un canal: usar el canal que tiene la voz
            let best = 0, bestE = -1;
            for (let c = 0; c < ab.numberOfChannels; c++) { const d = ab.getChannelData(c); let e = 0; for (let i = 0; i < d.length; i += 4) e += d[i] * d[i]; if (e > bestE) { bestE = e; best = c; } }
            const mono = new Float32Array(ab.getChannelData(best));
            // quitar silencio del principio y del final
            let a = 0, b = mono.length - 1; const th = 0.02;
            while (a < b && Math.abs(mono[a]) < th) a++; while (b > a && Math.abs(mono[b]) < th) b--;
            const cut = mono.subarray(Math.max(0, a - 2000), Math.min(mono.length, b + 2000));
            let pk = 0; for (const x of cut) pk = Math.max(pk, Math.abs(x)); const g = pk > 0 ? 0.9 / pk : 1;
            const out = new Float32Array(cut.length); for (let i = 0; i < cut.length; i++) out[i] = cut[i] * g;
            res({ wav: encodeWav(out, ab.sampleRate), dur: out.length / ab.sampleRate });
          } catch (e) { rej(e); }
        };
        const tick = setInterval(() => { const s = (Date.now() - t0) / 1000; if (onTick) onTick(s); if (s >= maxSec && rec.state === 'recording') rec.stop(); }, 200);
        stopFn = () => { if (rec.state === 'recording') rec.stop(); };
        rec.start(250);
      } catch (e) { rej(e); }
    });
    return { done, stop: () => stopFn && stopFn() };
  }
  const saveMyVoice = buf => saveTake(MYVOICE, buf);
  const myVoiceRaw = () => idb('readonly', st => st.get(MYVOICE)).catch(() => null);
  const removeMyVoice = () => removeTake(MYVOICE);

  // mezcla la música (WAV de Armonía) con la voz cantada de la canción → WAV estéreo
  async function mixSong(instBlob, song, ctx, lead) {
    const v = song.voice || {}; const vb = await takeBuffer(song.id, ctx); if (!vb) return instBlob;
    const ib = await ctx.decodeAudioData(await instBlob.arrayBuffer());
    const sr = ib.sampleRate; const off = Math.round(((lead || 0) + (v.adj || 0) / 1000) * sr); const g = v.gain == null ? 1 : v.gain;
    // la voz al mismo ritmo de muestreo que la música
    let vd = vb.getChannelData(0);
    if (vb.sampleRate !== sr) { const oc = new OfflineAudioContext(1, Math.ceil(vb.duration * sr), sr); const s2 = oc.createBufferSource(); s2.buffer = vb; s2.connect(oc.destination); s2.start(); vd = (await oc.startRendering()).getChannelData(0); }
    const n = Math.max(ib.length, off + vd.length); const L = new Float32Array(n), R = new Float32Array(n);
    const il = ib.getChannelData(0), ir = ib.numberOfChannels > 1 ? ib.getChannelData(1) : il;
    L.set(il); R.set(ir);
    for (let i = 0; i < vd.length; i++) { const j = i + off; if (j >= 0 && j < n) { const x = vd[i] * g * 0.9; L[j] += x; R[j] += x; } }
    let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); const k = pk > 0.98 ? 0.98 / pk : 1;
    const dv = new DataView(new ArrayBuffer(44 + n * 4)); const w = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 4, true);
    for (let i = 0, o = 44; i < n; i++, o += 4) { dv.setInt16(o, Math.max(-1, Math.min(1, L[i] * k)) * 32767, true); dv.setInt16(o + 2, Math.max(-1, Math.min(1, R[i] * k)) * 32767, true); }
    return new Blob([dv.buffer], { type: 'audio/wav' });
  }

  G.Voice = { micDevices, mixSong, encodeWav, toB64, recordVoice, saveMyVoice, myVoiceRaw, removeMyVoice, vocalNotes, takeForShare, takeFromShare, placeLyrics, syllables, syllableText, lang, melody, timeline, guideEvents, musicXml, midi, hasLyrics, saveTake, removeTake, takeBuffer, playTake, stopTakes, meterOf };
})(window);

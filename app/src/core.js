// Núcleo musical de Armonía, portado línea a línea desde la APK (Theory, Voicing, Rhythm, Licks, Player).
// Se comprueba contra vectores generados por el código Java original (test/core.test.mjs).
'use strict';
(function (G) {
  const DATA = G.ARMONIA_DATA;

  // ───────────────────────── Theory ─────────────────────────
  const T = {};
  T.LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  T.LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
  T.LATIN = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  T.SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  T.FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  T.KEY_MAJOR = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  T.KEY_MINOR = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  T.MAJOR = [0, 2, 4, 5, 7, 9, 11];
  T.RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  T.NUMS = ['VII', 'VI', 'V', 'IV', 'III', 'II', 'I'];
  T.SEQ = [0, 1, 2, 3, 4, 5, 6];
  T.CIRCLE_MAJ = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  T.CIRCLE_MIN = ['A', 'E', 'B', 'F#', 'C#', 'G#', 'Eb', 'Bb', 'F', 'C', 'G', 'D'];
  T.CIRCLE_SIG = ['', '1♯', '2♯', '3♯', '4♯', '5♯', '6♯', '5♭', '4♭', '3♭', '2♭', '1♭'];
  T.ORIGIN_NAMES = ['Jónico', 'Dórico', 'Frigio', 'Lidio', 'Mixolidio', 'Eólico', 'Locrio', 'Menor armónica', 'Menor melódica', 'Dominante secundario', 'Sustituto tritonal', 'Especial / cromático'];
  T.latin = false;

  T.mod = (i, n) => { const r = i % n; return r < 0 ? r + n : r; };
  T.mod12 = i => T.mod(i, 12);
  T.letterOf = s => { const c = s.charAt(0); const i = T.LETTERS.indexOf(c); return i < 0 ? 0 : i; };
  T.pcOf = s => {
    let i = T.LETTER_PC[T.letterOf(s)];
    for (let k = 1; k < s.length; k++) { const c = s.charAt(k); if (c === '#') i++; else if (c === 'b') i--; }
    return T.mod12(i);
  };
  T.spell = (letter, pc) => {
    const m = T.mod(letter, 7);
    let d = T.mod12(pc - T.LETTER_PC[m]);
    if (d > 6) d -= 12;
    if (d === 0) return T.LETTERS[m];
    if (d === 1) return T.LETTERS[m] + '#';
    if (d === -1) return T.LETTERS[m] + 'b';
    return (d < 0 ? T.FLAT : T.SHARP)[T.mod12(pc)];
  };
  T.disp = s => {
    if (!s) return '';
    const l = T.letterOf(s);
    let out = T.latin ? T.LATIN[l] : T.LETTERS[l];
    for (let i = 1; i < s.length; i++) { const c = s.charAt(i); out += c === '#' ? '♯' : c === 'b' ? '♭' : c; }
    return out;
  };
  T.tone = s => {
    let i = 0, acc = 0;
    while (i < s.length && (s[i] === 'b' || s[i] === '#')) { acc += s[i] === '#' ? 1 : -1; i++; }
    const n = parseInt(s.substring(i), 10);
    const l = (n - 1) % 7;
    return [Math.trunc((n - 1) / 7) * 12 + T.MAJOR[l] + acc, l];
  };
  T.intervalLabel = s => s.replace(/b/g, '♭').replace(/#/g, '♯');

  class Scale {
    constructor(name, cat, tones, desc) {
      this.name = name; this.cat = cat; this.desc = desc;
      this.tones = typeof tones === 'string' ? tones.split(' ') : tones.slice();
      this.semis = []; this.letters = [];
      for (const t of this.tones) { const r = T.tone(t); this.semis.push(T.mod12(r[0])); this.letters.push(r[1]); }
    }
    contains(i) { return this.semis.indexOf(T.mod12(i)) >= 0; }
    indexOf(i) { return this.semis.indexOf(T.mod12(i)); }
    notes(key) {
      const l = T.letterOf(key), p = T.pcOf(key);
      return this.semis.map((s, i) => T.spell(this.letters[i] + l, s + p));
    }
  }
  T.Scale = Scale;
  T.SCALES = DATA.scales.map(s => new Scale(s.name, s.cat, s.tones, s.desc));
  T.SCALE_CATS = DATA.scaleCats;
  T.MODES = DATA.modes.map(m => ({ name: m.name, shortName: m.short, semis: m.semis }));
  T.Q = new Map();
  for (const q of DATA.qualities) T.Q.set(q.id, { id: q.id, sym: q.sym, name: q.name, tones: q.tones });

  const MINQ = new Set(['m', 'm7', 'm7b5', 'dim', 'dim7', 'm6', 'm9', 'm11', 'mMaj7']);
  T.isMinorQ = q => MINQ.has(q);
  T.family = q => {
    switch (q) {
      case '9': case '13': case '7b9': case '7#9': case '7sus4': return '7';
      case 'm9': case 'm11': return 'm7';
      case 'maj9': return 'maj7';
      case '6': case 'add9': return 'maj';
      case 'm6': return 'm';
      case 'sus2': case 'sus4': case '5': return 'any';
      default: return q;
    }
  };

  class Chord {
    constructor(rel, letterOff, q, origin) { this.rel = T.mod12(rel); this.letterOff = T.mod(letterOff, 7); this.q = q; this.origin = origin; this.label = null; }
    copy() { const c = new Chord(this.rel, this.letterOff, this.q, this.origin); c.label = this.label; return c; }
    root(key) { return T.spell(T.letterOf(key) + this.letterOff, T.pcOf(key) + this.rel); }
    rootPc(key) { return T.mod12(T.pcOf(key) + this.rel); }
    name(key) { return T.disp(this.root(key)) + T.Q.get(this.q).sym; }
    roman() { return this.label != null ? this.label : T.roman(this.rel, this.letterOff, this.q); }
    notes(key) { return T.chordNotes(this.root(key), this.q); }
    same(c) { return c.rel === this.rel && c.q === this.q; }
    encode() { return this.rel + ',' + this.letterOff + ',' + this.q + ',' + this.origin + ',' + (this.label == null ? '' : this.label); }
    static decode(s) {
      const p = s.split(',');
      const c = new Chord(parseInt(p[0], 10), parseInt(p[1], 10), p[2], parseInt(p[3], 10));
      if (p.length > 4 && p.slice(4).join(',').length > 0) c.label = p.slice(4).join(',');
      return c;
    }
  }
  T.Chord = Chord;

  T.chordNotes = (root, q) => {
    const Q = T.Q.get(q); const l = T.letterOf(root), p = T.pcOf(root);
    return Q.tones.map(t => { const r = T.tone(t); return T.spell(r[1] + l, r[0] + p); });
  };
  T.chordPcs = (root, q) => T.Q.get(q).tones.map(t => T.mod12(T.tone(t)[0] + root));

  T.roman = (rel, letter, q) => {
    let d = T.mod12(rel - T.MAJOR[letter]);
    if (d > 6) d -= 12;
    const acc = d === -1 ? '♭' : d === 1 ? '♯' : d === -2 ? '♭♭' : d === 2 ? '♯♯' : '';
    const num = T.isMinorQ(q) ? T.RN[letter].toLowerCase() : T.RN[letter];
    let suf;
    switch (q) {
      case 'maj': case 'm': suf = ''; break;
      case 'dim': suf = '°'; break;
      case 'aug': suf = '+'; break;
      case 'm7': suf = '7'; break;
      case 'm7b5': suf = 'ø7'; break;
      case 'dim7': suf = '°7'; break;
      case 'mMaj7': suf = '(maj7)'; break;
      case 'm6': suf = '6'; break;
      case 'm9': suf = '9'; break;
      case 'm11': suf = '11'; break;
      default: suf = T.Q.get(q).sym;
    }
    return acc + num + suf;
  };

  T.qualityFromSuffix = (s, up) => {
    switch (s) {
      case '': return up ? 'maj' : 'm';
      case '7': return up ? '7' : 'm7';
      case 'maj7': return up ? 'maj7' : 'mMaj7';
      case 'o': case '°': return 'dim';
      case 'o7': case '°7': return 'dim7';
      case 'ø7': case 'ø': case 'h7': return 'm7b5';
      case '+': return 'aug';
      case '6': return up ? '6' : 'm6';
      case '9': return up ? '9' : 'm9';
      case 'maj9': return 'maj9';
      case '11': return 'm11';
      case '13': return '13';
      case 'sus2': return 'sus2';
      case 'sus4': return 'sus4';
      case '7sus4': return '7sus4';
      case 'add9': return 'add9';
      case '7#9': return '7#9';
      case '7b9': return '7b9';
      case '5': return '5';
      default: return up ? 'maj' : 'm';
    }
  };
  function parseSimple(s) {
    let i = 0, acc = 0;
    while (i < s.length && (s[i] === 'b' || s[i] === '#')) { acc += s[i] === '#' ? 1 : -1; i++; }
    const sub = s.substring(i);
    const up = sub.toUpperCase();
    let num = 'I';
    for (const n of T.NUMS) if (up.startsWith(n)) { num = n; break; }
    const isUp = sub.charAt(0) === sub.charAt(0).toUpperCase() && sub.charAt(0) !== sub.charAt(0).toLowerCase();
    const rest = sub.substring(num.length);
    const deg = T.RN.indexOf(num);
    return new Chord(acc + T.MAJOR[deg], deg, T.qualityFromSuffix(rest, isUp), -1);
  }
  T.parseRoman = str => {
    let sec = null;
    const k = str.indexOf('/');
    if (k > 0) { sec = str.substring(k + 1); str = str.substring(0, k); }
    const c = parseSimple(str);
    if (sec != null) {
      const c2 = parseSimple(sec);
      const label = T.roman(c.rel, c.letterOff, c.q) + '/' + T.roman(c2.rel, c2.letterOff, c2.q);
      c.rel = T.mod12(c.rel + c2.rel);
      c.letterOff = T.mod(c2.letterOff + c.letterOff, 7);
      c.label = label;
    }
    return c;
  };

  T.modeScale = i => {
    const sm = T.MODES[i].semis; const parts = [];
    for (let k = 0; k < 7; k++) {
      const d = sm[k] - T.MAJOR[k];
      parts.push((d === -1 ? 'b' : d === 1 ? '#' : d === -2 ? 'bb' : d === 2 ? '##' : '') + (k + 1));
    }
    return new Scale(T.MODES[i].name, 'Modos', parts.join(' '), '');
  };
  T.classify = (i, i2, i3, z) =>
    (i === 4 && i2 === 7) ? (!z ? 'maj' : i3 === 11 ? 'maj7' : i3 === 10 ? '7' : 'maj')
      : (i === 3 && i2 === 7) ? (!z ? 'm' : i3 === 10 ? 'm7' : i3 === 11 ? 'mMaj7' : 'm')
        : (i === 3 && i2 === 6) ? (!z ? 'dim' : i3 === 10 ? 'm7b5' : i3 === 9 ? 'dim7' : 'dim')
          : (i === 4 && i2 === 8) ? 'aug'
            : (i === 4 && i2 === 6) ? ((z && i3 === 10) ? '7' : 'maj')
              : i === 3 ? 'm' : 'maj';
  T.harmonize = (semis, letters, z, origin) => {
    const out = [];
    for (let k = 0; k < 7; k++) {
      const r = semis[k];
      out.push(new Chord(r, letters[k], T.classify(T.mod12(semis[(k + 2) % 7] - r), T.mod12(semis[(k + 4) % 7] - r), T.mod12(semis[(k + 6) % 7] - r), z), origin));
    }
    return out;
  };
  T.harmonizeMode = (i, z) => T.harmonize(T.MODES[i].semis, T.SEQ, z, i);

  T.detectOrigin = (chord, mode) => {
    const fam = T.family(chord.q);
    if (fam === 'any') {
      for (const s of T.MODES[mode].semis) if (s === chord.rel) return mode;
    } else {
      for (let i4 = -1; i4 < T.MODES.length; i4++) {
        const i5 = i4 < 0 ? mode : i4;
        if (i4 !== mode) {
          for (let z = 0; z < 2; z++) for (const c2 of T.harmonizeMode(i5, z === 1)) if (c2.rel === chord.rel && c2.q === fam) return i5;
        }
      }
    }
    if (fam === '7') {
      if (chord.label != null && chord.label.indexOf('/') >= 0) return 9;
      const a = T.mod12(chord.rel - 7);
      for (const s of T.MODES[mode].semis) if (s === a) return 9;
      const b = T.mod12(chord.rel - 1);
      for (const s of T.MODES[mode].semis) if (s === b) return 10;
    }
    return 11;
  };

  T.palette = (mode, z) => {
    const out = []; const seen = [];
    const dia = T.harmonizeMode(mode, z);
    seen.push(...dia);
    out.push(['Diatónicos · ' + T.MODES[mode].name, dia, mode]);
    for (let m = 0; m < T.MODES.length; m++) {
      if (m === mode) continue;
      const l = [];
      for (const c of T.harmonizeMode(m, z)) if (!seen.some(s => s.same(c))) { l.push(c); seen.push(c); }
      if (l.length) out.push(['Prestados de ' + T.MODES[m].name, l, m]);
    }
    const sec = [], sub = [];
    for (let k = 0; k < 7; k++) {
      const c = dia[k]; const fam = T.family(c.q);
      if (fam === 'dim' || fam === 'm7b5' || fam === 'dim7' || fam === 'aug') continue;
      const rn = T.roman(c.rel, c.letterOff, T.isMinorQ(c.q) ? 'm' : 'maj');
      if (k !== 0) { const c3 = new Chord(c.rel + 7, c.letterOff + 4, '7', 9); c3.label = 'V7/' + rn; sec.push(c3); }
      const c4 = new Chord(c.rel + 1, c.letterOff + 1, '7', 10); c4.label = k === 0 ? 'SubV7' : 'SubV7/' + rn; sub.push(c4);
    }
    out.push(['Dominantes secundarios', sec, 9]);
    out.push(['Sustitutos tritonales', sub, 10]);
    const sp = [];
    const mk = (r, l, q, lab) => { const c = new Chord(r, l, q, 11); if (lab) c.label = lab; sp.push(c); };
    mk(1, 1, 'maj', 'N (♭II)'); mk(6, 3, 'dim7', '♯iv°7'); mk(10, 6, '7', '♭VII7 back'); mk(8, 5, '7', '♭VI7 (+6)');
    mk(5, 3, 'm6'); mk(0, 0, 'aug'); mk(0, 0, 'maj', 'I (picardía)'); mk(11, 6, 'dim7');
    out.push(['Especiales y cromáticos', sp, 11]);
    return out;
  };

  T.scaleForMode = i => {
    const n = ['Mayor', 'Dórico', 'Frigio', 'Lidio', 'Mixolidio', 'Menor natural', 'Locrio', 'Menor armónica', 'Menor melódica'][Math.max(0, Math.min(8, i))];
    return T.SCALES.find(s => s.name === n) || T.SCALES[0];
  };
  T.scaleIndex = sc => { const i = T.SCALES.findIndex(s => s === sc || s.name === sc.name); return i < 0 ? 0 : i; };
  T.scaleByName = n => T.SCALES.find(s => s.name === n) || T.SCALES[0];
  T.diatonicMap = sc => {
    const m = [-1, -1, -1, -1, -1, -1, -1]; const nat = [false, false, false, false, false, false, false];
    for (let i = 0; i < sc.semis.length; i++) {
      const l = sc.letters[i];
      const z = !(sc.tones[i].startsWith('b') || sc.tones[i].startsWith('#'));
      if (m[l] < 0 || (z && !nat[l])) { m[l] = sc.semis[i]; nat[l] = z; }
    }
    for (let k = 0; k < 7; k++) if (m[k] < 0) {
      const t = T.MAJOR[k]; let best = sc.semis[0], bd = 99;
      for (const s of sc.semis) { const a = Math.abs(s - t); if (a < bd || (a === bd && s < best)) { bd = a; best = s; } }
      m[k] = best;
    }
    return m;
  };
  T.melRoot = i => { const m = T.mod12(i) + 60; return m > 66 ? m - 12 : m; };
  T.isDegreeToken = c => c >= 1024 && c < 1199;
  T.encodeDegree = (deg, oct, acc) => ((Math.max(-1, Math.min(3, oct)) + 1) * 7 + deg) * 5 + 1024 + Math.max(-2, Math.min(2, acc)) + 2;
  T.degreeToken = (midi, root, sc) => {
    const dm = T.diatonicMap(sc); const raw = midi - T.melRoot(root); const m = T.mod12(raw);
    let best = 99, bi = 0;
    for (let k = 0; k < 7; k++) {
      let d = m - dm[k]; if (d > 6) d -= 12; if (d < -6) d += 12;
      if (Math.abs(d) < Math.abs(best) || (Math.abs(d) === Math.abs(best) && d < best)) { bi = k; best = d; }
    }
    return T.encodeDegree(bi, Math.floor((raw - dm[bi] - best) / 12), best);
  };
  T.writtenToken = (n, acc, oct, sc) => { const d = (n - 1) % 7; return T.encodeDegree(d, Math.trunc((n - 1) / 7) + oct, T.MAJOR[d] + acc - T.diatonicMap(sc)[d]); };
  T.shiftDegree = (c, sh) => {
    if (!T.isDegreeToken(c) || sh === 0) return c;
    const v = c - 1024; const r0 = Math.trunc(v / 5); const d = (r0 % 7) + sh;
    return T.encodeDegree(((d % 7) + 7) % 7, (Math.trunc(r0 / 7) - 1) + Math.floor(d / 7), (v % 5) - 2);
  };
  T.degreeTokenMidi = (c, root, dm) => { const v = c - 1024; const r0 = Math.trunc(v / 5); return (Math.trunc(r0 / 7) - 1) * 12 + ((v % 5) - 2) + dm[r0 % 7] + T.melRoot(root); };
  T.signatureNotes = i => {
    const sh = ['F#', 'C#', 'G#', 'D#', 'A#', 'E#'], fl = ['Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
    if (i === 0) return 'Sin alteraciones';
    const out = [];
    if (i > 6) for (let k = 0; k < 12 - i; k++) out.push(T.disp(fl[k]));
    else for (let k = 0; k < i; k++) out.push(T.disp(sh[k]));
    return out.join('  ');
  };

  // ───────────────────────── Voicing ─────────────────────────
  const V = { capo: 0, noBarre: false, STD: [40, 45, 50, 55, 59, 64] };
  const X = -100;
  const E = new Map(), A = new Map(), D = new Map(), OPEN = new Map(), CT = new Map();
  [['maj', 0, 2, 2, 1, 0, 0], ['m', 0, 2, 2, 0, 0, 0], ['7', 0, 2, 0, 1, 0, 0], ['maj7', 0, X, 1, 1, 0, X], ['m7', 0, 2, 0, 0, 0, 0], ['m7b5', 0, X, 0, 0, -1, X], ['dim', 0, 1, 2, 0, X, X], ['dim7', 0, X, -1, 0, -1, X], ['aug', 0, X, 2, 1, 1, X], ['sus4', 0, 2, 2, 2, 0, 0], ['6', 0, X, -1, 1, 0, X], ['m6', 0, X, -1, 0, 0, X], ['add9', 0, 2, 2, 1, 0, 2], ['9', 0, X, 0, 1, 0, 2], ['7sus4', 0, 2, 0, 2, 0, 0], ['13', 0, X, 0, 1, 2, X], ['7b9', 0, X, 0, 1, 0, 1], ['mMaj7', 0, 2, 1, 0, 0, 0], ['5', 0, 2, 2, X, X, X]].forEach(a => E.set(a[0], a.slice(1)));
  [['maj', X, 0, 2, 2, 2, 0], ['m', X, 0, 2, 2, 1, 0], ['7', X, 0, 2, 0, 2, 0], ['maj7', X, 0, 2, 1, 2, 0], ['m7', X, 0, 2, 0, 1, 0], ['m7b5', X, 0, 1, 0, 1, X], ['dim', X, 0, 1, 2, 1, X], ['dim7', X, 0, 1, -1, 1, X], ['aug', X, 0, 3, 2, 2, X], ['sus2', X, 0, 2, 2, 0, 0], ['sus4', X, 0, 2, 2, 3, 0], ['6', X, 0, 2, 2, 2, 2], ['m6', X, 0, 2, 2, 1, 2], ['add9', X, 0, 2, 4, 2, 0], ['9', X, 0, -1, 0, 0, 0], ['m9', X, 0, -2, 0, 0, X], ['maj9', X, 0, -1, 1, 0, X], ['7sus4', X, 0, 2, 0, 3, 0], ['13', X, 0, -1, 0, 2, 2], ['7b9', X, 0, -1, 0, -1, X], ['7#9', X, 0, -1, 0, 1, X], ['m11', X, 0, 0, 0, 1, 0], ['mMaj7', X, 0, 2, 1, 1, 0], ['5', X, 0, 2, 2, X, X]].forEach(a => A.set(a[0], a.slice(1)));
  [['maj', X, X, 0, 2, 3, 2], ['m', X, X, 0, 2, 3, 1], ['7', X, X, 0, 2, 1, 2], ['maj7', X, X, 0, 2, 2, 2], ['m7', X, X, 0, 2, 1, 1], ['m7b5', X, X, 0, 1, 1, 1], ['dim7', X, X, 0, 1, 0, 1], ['sus2', X, X, 0, 2, 3, 0], ['sus4', X, X, 0, 2, 3, 3], ['6', X, X, 0, 2, 0, 2], ['m6', X, X, 0, 2, 0, 1], ['aug', X, X, 0, 3, 3, 2]].forEach(a => D.set(a[0], a.slice(1)));
  [[0, 'maj', -1, 3, 2, 0, 1, 0], [0, 'maj7', -1, 3, 2, 0, 0, 0], [0, '7', -1, 3, 2, 3, 1, 0], [0, 'add9', -1, 3, 2, 0, 3, 0], [2, 'maj', -1, -1, 0, 2, 3, 2], [2, 'm', -1, -1, 0, 2, 3, 1], [2, '7', -1, -1, 0, 2, 1, 2], [2, 'maj7', -1, -1, 0, 2, 2, 2], [2, 'm7', -1, -1, 0, 2, 1, 1], [2, 'sus4', -1, -1, 0, 2, 3, 3], [2, 'sus2', -1, -1, 0, 2, 3, 0], [4, 'maj', 0, 2, 2, 1, 0, 0], [4, 'm', 0, 2, 2, 0, 0, 0], [4, '7', 0, 2, 0, 1, 0, 0], [4, 'm7', 0, 2, 0, 0, 0, 0], [4, 'maj7', 0, 2, 1, 1, 0, 0], [4, 'sus4', 0, 2, 2, 2, 0, 0], [4, '5', 0, 2, 2, -1, -1, -1], [5, 'maj7', -1, -1, 3, 2, 1, 0], [7, 'maj', 3, 2, 0, 0, 0, 3], [7, '7', 3, 2, 0, 0, 0, 1], [7, 'maj7', 3, 2, 0, 0, 0, 2], [9, 'maj', -1, 0, 2, 2, 2, 0], [9, 'm', -1, 0, 2, 2, 1, 0], [9, '7', -1, 0, 2, 0, 2, 0], [9, 'm7', -1, 0, 2, 0, 1, 0], [9, 'maj7', -1, 0, 2, 1, 2, 0], [9, 'sus2', -1, 0, 2, 2, 0, 0], [9, 'sus4', -1, 0, 2, 2, 3, 0], [9, '5', -1, 0, 2, 2, -1, -1], [11, '7', -1, 2, 1, 2, 0, 2]].forEach(a => OPEN.set(a[0] + ':' + a[1], a.slice(2)));
  const OPEN_VALUES = new Set([...OPEN.values()]);
  [['C', 'maj', -1, 3, 2, 0, 1, 0], ['C', 'm', -1, 3, 1, 0, 1, -1], ['C', '7', -1, 3, 2, 3, 1, 0], ['C', 'm7', -1, 3, 1, 3, 1, -1], ['C', 'maj7', -1, 3, 2, 0, 0, 0], ['A', 'maj', -1, 0, 2, 2, 2, 0], ['A', 'm', -1, 0, 2, 2, 1, 0], ['A', '7', -1, 0, 2, 0, 2, 0], ['A', 'm7', -1, 0, 2, 0, 1, 0], ['A', 'maj7', -1, 0, 2, 1, 2, 0], ['G', 'maj', 3, 2, 0, 0, 0, 3], ['G', 'm', 3, 1, 0, 0, 3, 3], ['G', '7', 3, 2, 0, 0, 0, 1], ['G', 'm7', 3, 1, 0, 0, 3, 1], ['G', 'maj7', 3, 2, 0, 0, 0, 2], ['E', 'maj', 0, 2, 2, 1, 0, 0], ['E', 'm', 0, 2, 2, 0, 0, 0], ['E', '7', 0, 2, 0, 1, 0, 0], ['E', 'm7', 0, 2, 0, 0, 0, 0], ['E', 'maj7', 0, 2, 1, 1, 0, 0], ['D', 'maj', -1, -1, 0, 2, 3, 2], ['D', 'm', -1, -1, 0, 2, 3, 1], ['D', '7', -1, -1, 0, 2, 1, 2], ['D', 'm7', -1, -1, 0, 2, 1, 1], ['D', 'maj7', -1, -1, 0, 2, 2, 2]].forEach(a => CT.set(a[0] + ':' + a[1], a.slice(2)));
  const CAGED = 'CAGED', CAGED_PC = [0, 9, 7, 4, 2];
  const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

  V.withCapo = f => f.map(x => x < 0 ? -1 : x + V.capo);
  V.shapeName = (root, q) => { const Q = T.Q.get(q); return T.disp(T.FLAT[T.mod12(root - V.capo)]) + (Q ? Q.sym : ''); };
  V.lowFret = f => { let m = 99; for (const x of f) if (x > 0) m = Math.min(m, x); return m === 99 ? 0 : m; };
  V.maxFret = f => { let m = 0; for (const x of f) m = Math.max(m, x); return m; };
  V.hasBarre = f => {
    let m = 99; for (const x of f) if (x > 0) m = Math.min(m, x);
    if (m === 99) return false;
    let same = 0, fr = 0; for (const x of f) { if (x === m) same++; if (x > 0) fr++; }
    return (same >= 2 && fr > 3) || same >= 3;
  };
  function searchSet(strs, i, pos, cur, root, need, must) {
    if (i === strs.length) {
      if (T.mod12(V.STD[strs[0]] + cur[strs[0]] - root) !== 0) return null;
      const got = new Set(); let fretted = 0;
      for (const s of strs) { got.add(T.mod12(V.STD[s] + cur[s] - root)); if (cur[s] > 0) fretted++; }
      for (const m of must) if (!got.has(m)) return null;
      if (fretted > 4 || V.hasBarre(cur)) return null;
      return cur.slice();
    }
    const s = strs[i];
    for (let f = 0; f <= pos + 3; f++) {
      if ((f <= 0 || f >= pos) && need.has(T.mod12(V.STD[s] + f - root))) {
        cur[s] = f;
        const r = searchSet(strs, i + 1, pos, cur, root, need, must);
        if (r == null) cur[s] = -1; else return r;
      }
    }
    return null;
  }
  V.searchNoBarre = (root, q) => {
    const Q = T.Q.get(q) || T.Q.get('maj');
    const need = new Set(), must = new Set();
    for (const t of Q.tones) {
      const r = T.tone(t); const m = T.mod12(r[0]); need.add(m);
      if (r[1] === 2 || r[1] === 6 || (r[1] === 3 && q.indexOf('sus') >= 0)) must.add(m);
    }
    must.add(0);
    const out = [];
    for (const strs of [[1, 2, 3, 4, 5], [2, 3, 4, 5], [1, 2, 3, 4], [3, 4, 5]]) {
      let found = null;
      for (let p = 0; p <= 10 && found == null; p++) found = searchSet(strs, 0, p, [-1, -1, -1, -1, -1, -1], root, need, must);
      if (found) out.push(found);
    }
    return out;
  };
  function stableSort(arr, cmp) { return arr.map((v, i) => [v, i]).sort((a, b) => cmp(a[0], b[0]) || a[1] - b[1]).map(x => x[0]); }
  V.withoutBarre = (root, q, list) => {
    let out = list.filter(f => !V.hasBarre(f));
    for (const f of V.searchNoBarre(root, q)) if (!out.some(o => eq(o, f))) out.push(f);
    if (!out.length) return list;
    return stableSort(out, (a, b) => {
      const x = OPEN_VALUES.has(a) ? -1 : 0, y = OPEN_VALUES.has(b) ? -1 : 0;
      return x !== y ? x - y : V.maxFret(a) - V.maxFret(b);
    });
  };
  V.forChordRaw = (root, q) => {
    const out = [];
    const o = OPEN.get(root + ':' + q);
    if (o) out.push(o);
    let mov = [];
    [[E, 0], [A, 1], [D, 2]].forEach(([map, s]) => {
      const sh = map.get(q); if (!sh) return;
      let off = T.mod12(root - V.STD[s]); let lo = 99, hi = -99;
      for (const x of sh) if (x !== X) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
      if (off + lo < 0) off += 12;
      const o5 = (hi + off <= 15 || (off - 12) + lo < 0) ? off : off - 12;
      const f = sh.map(x => x === X ? -1 : x + o5);
      let dup = out.some(v => eq(v, f));
      if (mov.some(v => eq(v, f))) dup = true;
      if (!dup) mov.push(f);
    });
    mov = stableSort(mov, (a, b) => V.lowFret(a) - V.lowFret(b));
    out.push(...mov);
    if (out.length) return out;
    const fam = T.family(q);
    return (fam === q || fam === 'any') ? V.forChordRaw(root, 'maj') : V.forChordRaw(root, fam);
  };
  V.forChord = (root, q) => {
    if (V.capo > 0) root = T.mod12(root - V.capo);
    let l = V.forChordRaw(root, q);
    if (V.noBarre) l = V.withoutBarre(root, q, l);
    if (V.capo > 0) return l.map(V.withCapo);
    return l.map(f => f.slice());
  };
  V.cagedQuality = q => {
    if (!CT.has('C:' + q)) {
      const fam = T.family(q);
      return CT.has('C:' + fam) ? fam : (!q.startsWith('m') || q.startsWith('maj')) ? 'maj' : 'm';
    }
    return q;
  };
  V.cagedRaw = (root, q) => {
    const cq = V.cagedQuality(q); const out = [];
    for (let k = 0; k < 5; k++) {
      const ch = CAGED.charAt(k); const sh = CT.get(ch + ':' + cq);
      const off = T.mod12(root - CAGED_PC[k]); let mx = 0;
      for (const x of sh) if (x >= 0) mx = Math.max(mx, x + off);
      const o5 = mx > 15 ? off - 12 : off;
      const f = []; let ok = true;
      for (let s = 0; s < 6; s++) { f[s] = sh[s] < 0 ? -1 : sh[s] + o5; if (!(sh[s] < 0 || f[s] >= 0)) ok = false; }
      if (!ok) for (let s = 0; s < 6; s++) if (sh[s] >= 0) f[s] += 12;
      out.push({ shape: ch, frets: f, exact: cq === q, position() { return V.lowFret(this.frets); } });
    }
    return stableSort(out, (a, b) => a.position() - b.position());
  };
  V.caged = (root, q) => V.capo <= 0 ? V.cagedRaw(root, q) : V.cagedRaw(T.mod12(root - V.capo), q).map(c => ({ shape: c.shape, frets: V.withCapo(c.frets), exact: c.exact, position() { return V.lowFret(this.frets); } }));
  V.midis = f => { const o = []; for (let s = 0; s < 6; s++) if (f[s] >= 0) o.push(V.STD[s] + f[s]); return o; };

  // ───────────────────────── Rhythm ─────────────────────────
  const pad = (s, n) => { s = s == null ? '' : s; while (s.length < n) s += '-'; return s.substring(0, n); };
  class Rhythm {
    constructor(name, beats, steps, swing, gtr, bass, kick, snare, hat) {
      this.name = name; this.beats = beats; this.steps = steps; this.swing = swing;
      this.gtr = pad(gtr, steps); this.bass = pad(bass, steps); this.kick = pad(kick, steps);
      this.snare = pad(snare, steps); this.hat = pad(hat, steps);
      this.mel = pad('', steps); this.art = pad('', steps); this.user = false;
    }
    hasDrums() { return (this.kick + this.snare + this.hat).replace(/-/g, '').length > 0; }
    hasMelody() { return this.mel.replace(/-/g, '').length > 0; }
    label() { return this.user ? '★ ' + this.name : this.name; }
    clone() { const r = Rhythm.custom(this.name, this.beats, this.steps, this.swing, this.gtr, this.bass, this.kick, this.snare, this.hat, this.mel, this.art); r.user = this.user; return r; }
    static custom(name, beats, steps, swing, gtr, bass, kick, snare, hat, mel, art) {
      const r = new Rhythm(name, beats, steps, swing, gtr, bass, kick, snare, hat);
      r.mel = pad(mel || '', steps); r.art = pad(art || '', steps); r.user = true; return r;
    }
    toJSON() { return { name: this.name, beats: this.beats, steps: this.steps, swing: this.swing, gtr: this.gtr, bass: this.bass, kick: this.kick, snare: this.snare, hat: this.hat, mel: this.mel, art: this.art, user: this.user }; }
    static fromJSON(o) { const r = Rhythm.custom(o.name, o.beats, o.steps, o.swing, o.gtr, o.bass, o.kick, o.snare, o.hat, o.mel, o.art); r.user = !!o.user; return r; }
  }
  Rhythm.pad = pad;
  const ALLR = DATA.rhythms.map(o => new Rhythm(o.name, o.beats, o.steps, o.swing, o.gtr, o.bass, o.kick, o.snare, o.hat));
  Rhythm.BASE = ALLR;
  Rhythm.BASICS = DATA.basics.map(i => ALLR[i]);
  Rhythm.BY_STYLE = new Map(Object.entries(DATA.byStyle).map(([k, v]) => [k, v.map(i => ALLR[i])]));
  Rhythm.POP = ALLR.find(r => r.name === 'Pop rasgueo');
  Rhythm.USER = [];
  const VARS = new Map();
  const blank = n => new Array(n).fill('-');
  function derive(r, suf, gtr, bass, kick, snare, hat) {
    const d = new Rhythm(r.name + ' · ' + suf, r.beats, r.steps, r.swing, gtr, bass, kick, snare, hat);
    d.mel = r.mel; d.art = r.art; return d;
  }
  Rhythm.variantsOf = r => {
    let l = VARS.get(r); if (l) return l;
    l = [];
    if (!r.user) {
      const strum = /[DdUuSs]/.test(r.gtr);
      if (strum) {
        let s = '', n = 0; const ARP = '13456543';
        for (let c of r.gtr) { if ('DdUuSs'.indexOf(c) >= 0) { s += ARP.charAt(n % ARP.length); n++; } else { if (c === 'X') c = '-'; s += c; } }
        l.push(derive(r, 'arpegiado', s, r.bass, r.kick, r.snare, r.hat));
      }
      if (/[DdUu]/.test(r.gtr)) {
        let s = ''; for (const c of r.gtr) s += (c === 'D' || c === 'U') ? 'P' : (c === 'd' || c === 'u') ? 'p' : c;
        l.push(derive(r, 'palm-mute', s, r.bass, r.kick, r.snare, r.hat));
      }
      if (r.hasDrums() && r.beats === 4) {
        const per = Math.max(1, Math.trunc(r.steps / r.beats));
        const k = blank(r.steps), sn = blank(r.steps), h = blank(r.steps);
        k[0] = 'K'; k[Math.min(r.steps - 1, Math.round((r.steps * 5) / 8))] = 'k';
        sn[Math.trunc(r.steps / 2)] = 'S';
        for (let i = 0; i < r.steps; i += per) h[i] = 'H';
        l.push(derive(r, 'medio tiempo', r.gtr, r.bass, k.join(''), sn.join(''), h.join('')));
        l.push(derive(r, 'acústico', r.gtr, r.bass, '', '', ''));
      }
      if (strum && r.steps >= 8) l.push(derive(r, 'sincopado', r.gtr.substring(1) + r.gtr.charAt(0), r.bass, r.kick, r.snare, r.hat));
      if (r.hasDrums()) {
        const h = blank(r.steps); for (let i = 0; i < r.steps; i++) h[i] = i % 2 === 0 ? 'H' : 'h';
        l.push(derive(r, 'charles continuo', r.gtr, r.bass, r.kick, r.snare, h.join('')));
      }
      if (r.bass.replace(/-/g, '').length) l.push(derive(r, 'sin bajo', r.gtr, '', r.kick, r.snare, r.hat));
      if (r.beats === 4 && r.bass.indexOf('L') < 0) {
        const per = Math.max(1, Math.trunc(r.steps / r.beats)); const b = blank(r.steps);
        for (let i = 0; i < r.steps; i += per) b[i] = 'L';
        l.push(derive(r, 'walking bass', r.gtr, b.join(''), r.kick, r.snare, r.hat));
      }
    }
    VARS.set(r, l); return l;
  };
  Rhythm.expand = list => { const o = []; for (const r of list) { o.push(r); o.push(...Rhythm.variantsOf(r)); } return o; };
  Rhythm.forStyle = style => {
    const l = [...(Rhythm.BY_STYLE.get(style) || [])];
    for (const b of Rhythm.BASICS) if (l.indexOf(b) < 0) l.push(b);
    const e = Rhythm.expand(l); e.push(...Rhythm.USER); return e;
  };
  Rhythm.all = () => {
    const m = new Map();
    if (Rhythm.USER.length) m.set('★ Mis ritmos', [...Rhythm.USER]);
    const used = [...Rhythm.BASICS];
    m.set('Básicos', [...Rhythm.BASICS]);
    for (const st of DATA.styles) {
      const rs = Rhythm.BY_STYLE.get(st.name); if (!rs) continue;
      const l = []; for (const r of rs) if (used.indexOf(r) < 0) { l.push(r); used.push(r); }
      if (l.length) m.set(st.name, l);
    }
    return m;
  };
  Rhythm.totalCount = () => { let n = 0; for (const l of Rhythm.all().values()) n += Rhythm.expand(l).length; return n; };
  Rhythm.saveUser = r => { Rhythm.USER = Rhythm.USER.filter(u => u.name !== r.name); r.user = true; Rhythm.USER.unshift(r); return r; };
  Rhythm.deleteUser = name => { Rhythm.USER = Rhythm.USER.filter(u => u.name !== name); };
  Rhythm.find = name => {
    for (const r of Rhythm.USER) if (r.name === name) return r;
    for (const b of ALLR) { if (b.name === name) return b; for (const v of Rhythm.variantsOf(b)) if (v.name === name) return v; }
    return null;
  };

  // ───────────────────────── Licks ─────────────────────────
  const L = {};
  L.CATS = DATA.lickCats;
  L.PATTERNS = 'Patrones de escala (ejercicios)';
  class Lick {
    constructor(cat, name, scaleName, mel, art, desc) {
      this.cat = cat; this.name = name; this.scaleName = scaleName; this.desc = desc;
      this.scale = T.SCALES.filter(s => s.name === scaleName).pop() || T.SCALES[0];
      this.mel = typeof mel === 'string' ? mel : String.fromCharCode(...mel);
      art = art || ''; while (art.length < this.mel.length) art += '-';
      this.art = art.substring(0, this.mel.length); this.steps = this.mel.length; this.user = false;
    }
    label() { return this.name; }
  }
  L.Lick = Lick;
  L.ALL = DATA.licks.map(o => new Lick(o.cat, o.name, o.scale, o.mel, o.art, o.desc));
  L.shiftFor = i => { const r = ((i % 7) + 7) % 7; return r <= 3 ? r : r - 7; };
  const lcm = (a, b) => { let x = a, y = b; while (y !== 0) { const t = x % y; x = y; y = t; } return Math.trunc(a / x) * b; };
  const up = (s, n) => {
    if (s.length === n) return s;
    const c = blank(n); const k = Math.trunc(n / s.length);
    for (let i = 0; i < s.length; i++) if (s[i] !== '-') { const r = Math.round(i * k); if (r < n) c[r] = s[i]; }
    return c.join('');
  };
  L.apply = (r, lick, shift) => {
    if (shift) {
      let sh = ''; for (const ch of lick.mel) sh += String.fromCharCode(T.shiftDegree(ch.charCodeAt(0), shift));
      const a = L.apply(r, lick); const c = blank(a.steps); const k = Math.trunc(a.steps / lick.steps);
      for (let i = 0; i < lick.steps; i++) if (sh[i] !== '-') { const x = Math.round(i * k); if (x < a.steps) c[x] = sh[i]; }
      a.mel = c.join(''); return a;
    }
    const n = r.steps; let m;
    if (lick.steps > n) { m = lcm(n, lick.steps); if (m > 48) m = lick.steps; }
    else m = n % lick.steps !== 0 ? Math.min(48, lcm(n, lick.steps)) : n;
    const mel = blank(m), art = blank(m); const k = Math.trunc(m / lick.steps);
    for (let i = 0; i < lick.steps; i++) if (lick.mel[i] !== '-') { const x = Math.round(i * k); if (x < m) { mel[x] = lick.mel[i]; art[x] = lick.art[i]; } }
    const o = new Rhythm(r.name + ' + ' + lick.name, r.beats, m, m === n ? r.swing : 0, up(r.gtr, m), up(r.bass, m), up(r.kick, m), up(r.snare, m), up(r.hat, m));
    o.mel = mel.join(''); o.art = art.join(''); o.user = r.user; return o;
  };
  L.inCat = cat => L.ALL.filter(l => l.cat === cat);
  L.byName = n => n ? L.ALL.find(l => l.name === n) || null : null;
  L.keepsOwnScale = l => {
    if (!l) return false;
    if (l.cat === 'Blues clásico') return true;
    return ['Blues', 'Rock', 'Metal', 'Funk'].includes(l.cat) && ['Pentatónica menor', 'Blues menor', 'Blues mayor'].includes(l.scaleName);
  };
  L.catForStyle = s => {
    if (!s) return 'Pop / Balada';
    const l = s.toLowerCase(); const has = (...w) => w.some(x => l.includes(x));
    return has('blues', 'boogie', 'shuffle') ? 'Blues clásico' : has('jazz', 'bossa', 'lo-fi') ? 'Jazz' : has('metal') ? 'Metal'
      : has('rock', 'grunge', 'punk', 'indie') ? 'Rock' : has('flamenco', 'rumba') ? 'Flamenco' : has('funk') ? 'Funk'
        : has('soul', 'gospel', 'r&b') ? 'Gospel / Soul' : has('country') ? 'Country' : has('folk', 'celta') ? 'Celta / Folk'
          : has('reggae', 'ska') ? 'Reggae' : has('salsa', 'tango', 'bolero', 'cumbia', 'bachata', 'ranchera', 'reggaet') ? 'Latino'
            : has('cine', 'k-pop', 'edm') ? 'Exóticos / Cine' : 'Pop / Balada';
  };

  // ───────────────────────── Player (cálculo de notas) ─────────────────────────
  const P = {};
  P.barSec = (r, bpm) => r.beats === 12 ? 720 / (bpm * 1.6) : (r.beats === 2 && r.steps % 3 === 0) ? 120 / (bpm * 0.66) : (r.beats * 60) / bpm;
  P.melodyNoteChord = (c, item) => {
    if (c < 49 || c > 57) return -1;
    let base = T.mod12(item.rootPc) + 60; if (base > 66) base -= 12;
    const q = item.q; const mi = T.isMinorQ(q);
    const dom = (q.includes('7') && !q.includes('maj7')) || q === '9' || q === '13' || q === 'm9' || q === 'm11';
    const fifth = (q.includes('b5') || q.startsWith('dim')) ? 6 : q === 'aug' ? 8 : 7;
    const third = mi ? 3 : q.startsWith('sus4') ? 5 : 4;
    const sev = q === 'dim7' ? 9 : (dom || (!q.includes('maj') && mi)) ? 10 : 11;
    return base + [0, 2, third, 5, fifth, 9, sev, 12, 14][c - 49];
  };
  P.melodyNote = (c, item, root, dia) => {
    if (T.isDegreeToken(c)) return T.degreeTokenMidi(c, root, dia);
    if (c >= 192 && c <= 255) { let m = T.mod12(root) + 60; if (m > 66) m -= 12; return m + ((c - 192) - 12); }
    if (c >= 97 && c <= 105) { const i = c - 97; let m = T.mod12(root) + 60; if (m > 66) m -= 12; return m + dia[i % 7] + Math.trunc(i / 7) * 12; }
    return P.melodyNoteChord(c, item);
  };
  P.fretToken = (midi, root) => { let m = T.mod12(root) + 60; if (m > 66) m -= 12; return Math.max(-12, Math.min(51, midi - m)) + 192 + 12; };
  P.bassNote = (c, beat, item, next) => {
    const r = T.mod12(item.rootPc - 9) + 33, n = T.mod12(next.rootPc - 9) + 33; const q = item.q;
    const third = T.isMinorQ(q) ? 3 : q.startsWith('sus') ? 5 : 4;
    const dom = q.includes('7') || q === '9' || q === '13' || q === 'm9' || q === 'm11';
    const sev = (q === 'maj7' || q === 'maj9' || q === 'mMaj7') ? 11 : dom ? 10 : 12;
    const fifth = (q.includes('b5') || q.startsWith('dim')) ? 6 : q === 'aug' ? 8 : 7;
    switch (c) {
      case '3': return r + third;
      case '5': return r + fifth;
      case '6': return r + 9;
      case '7': return r + sev;
      case '8': return r + 12;
      case 'A': return n - 1;
      case 'L': { const k = beat % 4; return k === 0 ? r : k === 1 ? r + third : k === 2 ? r + fifth : (n > r ? n - 1 : n + 1); }
      case 'R': return r;
      default: return -1;
    }
  };
  P.pan = (i, n) => n <= 1 ? 0 : -0.35 + (0.7 * i) / (n - 1);
  /** Devuelve los golpes de guitarra de un paso: [{midi, off(frames 44.1k), gain, dur, pan, drum?}] */
  P.guitarEvents = (c, mid, item) => {
    const ev = [];
    if (c === '-' || !mid.length) return ev;
    const n = mid.length;
    switch (c) {
      case 'D': case 'd': { const g = c === 'D' ? 0.95 : 0.55; for (let i = 0; i < n; i++) ev.push({ midi: mid[i], off: i * 705, gain: g, dur: 0, pan: P.pan(i, n), str: i }); break; }
      case 'P': case 'p': { const g = c === 'P' ? 1 : 0.6; for (let i = 0; i < Math.min(3, n); i++) ev.push({ midi: mid[i], off: i * 235, gain: g, dur: 0.13, pan: -0.15, str: i }); break; }
      case 'S': case 's': { const g = c === 'S' ? 0.8 : 0.48; let k = 0; for (let i = Math.max(0, n - 4); i < n; i++, k++) ev.push({ midi: mid[i], off: k * 235, gain: g, dur: 0.15, pan: 0.2, str: i }); break; }
      case 'U': case 'u': { const g = c === 'U' ? 0.7 : 0.42; let k = 0; for (let i = n - 1; i >= Math.max(0, n - 4); i--, k++) ev.push({ midi: mid[i], off: k * 528, gain: g, dur: 0, pan: P.pan(i, n), str: i }); break; }
      case 'V': case 'W': case 'Y': {
        let r = mid[0]; for (const m of mid) if (T.mod12(m) === item.rootPc) { r = m; break; }
        if (r > 52) r -= 12;
        const iv = c === 'V' ? 7 : c === 'W' ? 9 : 10;
        ev.push({ midi: r, off: 0, gain: 0.95, dur: 0.22, pan: -0.1, str: 0 }, { midi: r + iv, off: 235, gain: 0.85, dur: 0.22, pan: -0.05, str: 1 });
        break;
      }
      case 'X': ev.push({ drum: 3, off: 0, gain: 1 }); break;
      default:
        if (c.charCodeAt(0) >= 256) { const m = c.charCodeAt(0) - 256; const g = (m & 64) ? 1 : 0.78; let k = 0; const used = new Set(); for (let b = 0; b < 6; b++) if (m & (1 << b)) { const i = Math.min(n - 1, b); if (used.has(i)) continue; used.add(i); ev.push({ midi: mid[i], off: k * 90, gain: g, dur: 0, pan: P.pan(i, n), str: i }); k++; } }
        else if (c >= '1' && c <= '6') { const i = Math.min(n - 1, c.charCodeAt(0) - 49); ev.push({ midi: mid[i], off: 0, gain: 0.85, dur: 0, pan: P.pan(i, n), str: i }); }
    }
    return ev;
  };
  P.instrumentFor = style => {
    const nylon = ['Flamenco', 'Rumba', 'Bossa Nova', 'Clásica', 'Bolero', 'Tango', 'Bachata', 'Ranchera / Mariachi', 'Salsa'];
    const dist = ['Rock', 'Grunge', 'Hard Rock', 'Metal', 'Punk', 'Blues rock', 'Blues británico'];
    const ac = ['Delta blues', 'Blues acústico / Piedmont'];
    const el = ['Chicago blues', 'Texas blues', 'Blues menor', 'Jazz blues', 'Slow blues', 'Boogie-woogie', 'Shuffle / Jump blues', 'Soul blues / R&B', 'Blues de 8 y 16 compases', 'Blues', 'Funk', 'Jazz', 'Soul / R&B', 'Neo-soul', 'Indie / Alternativo', 'Reggae', 'Ska', 'Lo-fi / Chill', 'EDM / Electrónica', 'K-Pop / J-Pop', 'Hip-hop / Trap', 'Gospel', 'Reggaetón / Urbano', 'Cumbia'];
    if (!style) return 1;
    if (nylon.includes(style)) return 2;
    if (dist.includes(style)) return 4;
    if (ac.includes(style)) return 1;
    if (el.includes(style)) return 3;
    return 1;
  };

  G.Armonia = { T, V, Rhythm, L, P, STYLES: DATA.styles };
})(typeof window !== 'undefined' ? window : globalThis);

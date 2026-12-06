// Compara el núcleo JS con los vectores generados por el código Java original de la APK.
import fs from 'fs';
import path from 'path';
const dir = path.dirname(new URL(import.meta.url).pathname);
globalThis.ARMONIA_DATA = JSON.parse(fs.readFileSync(path.join(dir, '../src/data.json'), 'utf8'));
await import(path.join(dir, '../src/core.js'));
const { T, V, Rhythm, L, P } = globalThis.Armonia;
const vec = JSON.parse(fs.readFileSync(process.argv[2] || path.join(dir, 'vectors.json'), 'utf8'));

let ok = 0, bad = 0; const fails = {};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(group, got, exp, what) {
  if (eq(got, exp)) { ok++; return; }
  bad++; fails[group] = (fails[group] || 0) + 1;
  if (fails[group] <= 3) console.log('✗', group, what, '\n   got', JSON.stringify(got), '\n   exp', JSON.stringify(exp));
}
const cj = c => [c.rel, c.letterOff, c.q, c.origin, c.label];
const rj = r => ({ name: r.name, beats: r.beats, steps: r.steps, swing: r.swing, gtr: r.gtr, bass: r.bass, kick: r.kick, snare: r.snare, hat: r.hat, mel: r.mel, art: r.art });
const near = o => { o = { ...o }; o.swing = Math.round(o.swing * 1000) / 1000; return o; };

for (const [k, exp] of Object.entries(vec.forChord)) {
  const [nb, r, q] = k.split(':');
  V.noBarre = false; V.capo = 0;
  if (nb === 'c3') V.capo = 3; else V.noBarre = nb === '1';
  check('forChord', V.forChord(+r, q), exp, k);
}
V.noBarre = false; V.capo = 0;
for (const [k, exp] of Object.entries(vec.caged)) {
  const [r, q] = k.split(':');
  check('caged', V.caged(+r, q).map(c => [c.shape, c.frets, c.exact]), exp, k);
}
for (const [t, exp] of Object.entries(vec.roman)) check('roman', cj(T.parseRoman(t)), exp, t);
for (const [k, exp] of Object.entries(vec.palette)) {
  const [m, z] = k.split(':');
  check('palette', T.palette(+m, z === '1').map(g => [g[0], g[1].map(cj), g[2]]), exp, k);
}
for (const [k, exp] of Object.entries(vec.origin)) {
  const [t, m] = k.split('@');
  check('origin', T.detectOrigin(T.parseRoman(t), +m), exp, k);
}
for (const [k, exp] of Object.entries(vec.names)) {
  const [key, t] = k.split('|'); const c = T.parseRoman(t);
  check('names', [c.name(key), c.roman(), c.notes(key)], exp, k);
}
for (const [k, exp] of Object.entries(vec.scaleNotes)) {
  const [n, key] = k.split('|'); const s = T.SCALES.find(x => x.name === n);
  check('scales', [s.notes(key), s.semis, T.diatonicMap(s)], exp, k);
}
for (const [st, exp] of Object.entries(vec.forStyle)) check('forStyle', Rhythm.forStyle(st).map(rj).map(near), exp.map(near), st);
for (const [li, rn, sh, exp] of vec.apply) {
  const r = Rhythm.BASE.find(x => x.name === rn);
  check('apply', near(rj(L.apply(r, L.ALL[li], sh))), near(exp), li + ' ' + rn + ' ' + sh);
}
for (const [li, root, exp] of vec.notes) {
  const l = L.ALL[li]; const dia = T.diatonicMap(l.scale);
  const got = [...l.mel].map(ch => ch === '-' ? -1 : P.melodyNote(ch.charCodeAt(0), { rootPc: root, q: 'maj' }, root, dia));
  check('notes', got, exp, li + '@' + root);
}
for (const [q, c, beat, exp] of vec.bass) check('bass', P.bassNote(c, beat, { rootPc: 2, q }, { rootPc: 7, q: 'm' }), exp, q + c + beat);
for (const [q, c, exp] of vec.melChord) check('melChord', P.melodyNoteChord(c.charCodeAt(0), { rootPc: 5, q }), exp, q + c);
for (const [n, exp] of vec.barSec) check('barSec', Math.round(P.barSec(Rhythm.BASE.find(r => r.name === n), 100) * 1e6), Math.round(exp * 1e6), n);

console.log(`\n${ok} comprobaciones OK, ${bad} fallos`, bad ? fails : '');
process.exit(bad ? 1 : 0);

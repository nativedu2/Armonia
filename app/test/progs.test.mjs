// Comprueba que todas las progresiones (originales y nuevas) usan acordes válidos y cuenta niveles.
import fs from 'fs'; import path from 'path';
const dir = path.dirname(new URL(import.meta.url).pathname);
globalThis.window = globalThis;
globalThis.ARMONIA_DATA = JSON.parse(fs.readFileSync(path.join(dir, '../src/data.json'), 'utf8'));
await import(path.join(dir, '../src/progs-extra.js'));
await import(path.join(dir, '../src/core.js'));
await import(path.join(dir, '../src/difficulty.js'));
const { T, STYLES, LEVELS } = globalThis.Armonia;
const SUF = ['', '7', 'maj7', 'o', '°', 'o7', '°7', 'ø7', 'ø', 'h7', '+', '6', '9', 'maj9', '11', '13', 'sus2', 'sus4', '7sus4', 'add9', '7#9', '7b9', '5'];
const NUMS = ['VII', 'VI', 'V', 'IV', 'III', 'II', 'I'];
let bad = 0, total = 0; const lv = [0, 0, 0, 0, 0];
const okTok = t => t.split('/').every(p => { let s = p.replace(/^[b#]+/, ''); const u = s.toUpperCase(); const n = NUMS.find(x => u.startsWith(x)); if (!n) return false; return SUF.includes(s.slice(n.length)); });
for (const st of STYLES) for (const p of st.progs) {
  total++; lv[p.level]++;
  for (const t of p.tokens.split(' ')) if (!okTok(t)) { bad++; console.log('✗', st.name, '·', p.name, '·', t); }
}
console.log('añadidas', ARMONIA_DATA.extraAdded, '· total', total, '· tokens mal', bad);
console.log(LEVELS.slice(1).map((l, i) => l + ' ' + lv[i + 1]).join(' · '));
for (const n of ['Pop', 'Jazz', 'Flamenco']) { const st = STYLES.find(s => s.name === n); console.log(n, st.progs.length, '→', st.progs.slice(0, 3).map(p => p.name + '(' + p.diff + ')').join(', '), '…', st.progs.slice(-2).map(p => p.name + '(' + p.diff + ')').join(', ')); }
const few = STYLES.map(s => [s.name, s.progs.length]).sort((a, b) => a[1] - b[1]).slice(0, 5); console.log('menos:', few.map(x => x.join(' ')).join(', '));
process.exit(bad ? 1 : 0);

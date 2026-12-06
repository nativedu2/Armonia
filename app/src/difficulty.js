// Dificultad de cada progresión (1 Fácil · 2 Intermedio · 3 Avanzado · 4 Experto) y orden de más fácil a más difícil.
'use strict';
(function (G) {
  const { T, V } = G.Armonia;
  const QW = { maj: 0, m: 0, '5': 0, '7': 0.6, sus2: 0.8, sus4: 0.8, add9: 1, '6': 1, m6: 1.2, maj7: 1, m7: 0.8, '7sus4': 1, dim: 2, aug: 2, m7b5: 2, dim7: 2.2, mMaj7: 2.5, '9': 1.8, m9: 2.2, maj9: 2.2, '13': 2.5, '7b9': 2.8, '7#9': 2.2, m11: 2.5 };
  const LEVELS = ['', 'Fácil', 'Intermedio', 'Avanzado', 'Experto'];
  function score(p) {
    const cs = p.tokens.trim().split(/\s+/).map(t => T.parseRoman(t));
    const mode = p.minor ? 5 : 0; const distinct = new Map(); cs.forEach(c => distinct.set(c.rel + c.q, c));
    let s = distinct.size * 1.0;
    let changes = 0; for (let i = 1; i < cs.length; i++) if (cs[i].rel !== cs[i - 1].rel || cs[i].q !== cs[i - 1].q) changes++;
    s += Math.max(0, changes - 4) * 0.15;
    for (const c of distinct.values()) {
      s += QW[c.q] != null ? QW[c.q] : 1.5;
      const o = T.detectOrigin(c, mode); if (o !== mode && !(p.minor && (o === 7 || o === 8))) s += o === 9 ? 1.2 : o === 10 ? 1.8 : o === 11 ? 1.6 : 1;
      if (c.label && c.label.includes('/')) s += 0.6;
      const f = V.forChordRaw(c.rootPc(p.key), c.q)[0]; if (f && V.hasBarre(f)) s += 0.5;
    }
    return s;
  }
  const level = s => s < 6 ? 1 : s < 9.5 ? 2 : s < 14 ? 3 : 4;
  for (const st of G.Armonia.STYLES) {
    st.progs.forEach((p, i) => { p.diff = Math.round(score(p) * 10) / 10; p.level = level(p.diff); p.orig = i; });
    st.progs.sort((a, b) => a.diff - b.diff || a.orig - b.orig);
  }
  G.Armonia.LEVELS = LEVELS;
  G.Armonia.difficulty = p => { const d = score(p); return { diff: d, level: level(d) }; };
})(window);

/* Armonía · afinaciones alternativas de la guitarra (los acordes, el mástil, la tablatura y el micrófono las siguen) */
(function (G) {
  'use strict';
  const A = G.Armonia, T = A.T, V = A.V;
  const STD = [40, 45, 50, 55, 59, 64];
  const GUITAR_TUNINGS = [
    ['Estándar', STD.slice(), 'E A D G B E'],
    ['Medio tono abajo', [39, 44, 49, 54, 58, 63], 'E♭ A♭ D♭ G♭ B♭ E♭'],
    ['Un tono abajo', [38, 43, 48, 53, 57, 62], 'D G C F A D'],
    ['Drop D', [38, 45, 50, 55, 59, 64], 'D A D G B E'],
    ['Drop C♯', [37, 44, 49, 54, 58, 63], 'C♯ G♯ C♯ F♯ A♯ D♯'],
    ['Drop C', [36, 43, 48, 53, 57, 62], 'C G C F A D'],
    ['DADGAD', [38, 45, 50, 55, 57, 62], 'D A D G A D'],
    ['Open G', [38, 43, 50, 55, 59, 62], 'D G D G B D'],
    ['Open D', [38, 45, 50, 54, 57, 62], 'D A D F♯ A D'],
    ['Open E', [40, 47, 52, 56, 59, 64], 'E B E G♯ B E'],
    ['Open A', [40, 45, 52, 57, 61, 64], 'E A E A C♯ E'],
    ['Open C', [36, 43, 48, 55, 60, 64], 'C G C G C E']
  ];
  const BASS = { bass4: [28, 33, 38, 43], bass5: [23, 28, 33, 38, 43] };
  const isStd = () => V.STD.every((m, i) => m === STD[i]);
  const TONE = { '1': 0, 'b2': 1, '2': 2, '#2': 3, 'b3': 3, '3': 4, '4': 5, '#4': 6, 'b5': 6, '5': 7, '#5': 8, 'b6': 8, '6': 9, 'bb7': 9, 'b7': 10, '7': 11, 'b9': 1, '9': 2, '#9': 3, '11': 5, '#11': 6, 'b13': 8, '13': 9 };
  const pcsOf = q => { const Q = T.Q.get(q); return Q ? Q.tones.map(t => TONE[t] != null ? TONE[t] : 0) : [0, 4, 7]; };

  // búsqueda de digitaciones para cualquier afinación: acordes cómodos (4 trastes como mucho), con la tónica en el bajo
  const cache = new Map();
  function tuned(root, q) {
    const key = V.STD.join(',') + '|' + root + '|' + q; if (cache.has(key)) return cache.get(key).map(f => f.slice());
    const pcs = pcsOf(q).map(x => T.mod12(root + x)); const need = new Set(pcs); const optional = new Set(pcs.length > 3 ? [T.mod12(root + 7)] : []);
    const res = [];
    for (let pos = 0; pos <= 10; pos++) {
      const lo = pos, hi = pos + 3;
      const opts = V.STD.map(o => { const c = [-1]; for (let f = 0; f <= 15; f++) if ((f === 0 || (f >= lo && f <= hi)) && need.has(T.mod12(o + f))) c.push(f); return c; });
      const cur = new Array(6).fill(-1);
      const rec = s => {
        if (s === 6) {
          const snd = cur.map((f, i) => f >= 0 ? i : -1).filter(i => i >= 0); if (snd.length < 3) return;
          for (let i = snd[0]; i <= snd[snd.length - 1]; i++) if (cur[i] < 0 && i > snd[0]) return; // sin cuerdas muertas en medio
          if (T.mod12(V.STD[snd[0]] + cur[snd[0]]) !== root) return;                                   // tónica en el bajo
          const got = new Set(snd.map(i => T.mod12(V.STD[i] + cur[i]))); for (const p of need) if (!got.has(p) && !optional.has(p)) return;
          const fr = cur.filter(f => f > 0); const span = fr.length ? Math.max(...fr) - Math.min(...fr) : 0; if (span > 3) return;
          const score = snd.length * 2.4 + cur.filter(f => f === 0).length * 1.5 - (fr.length ? Math.min(...fr) : 0) * 0.8 - span * 0.6 - (fr.length > 4 ? 2 : 0);
          res.push({ f: cur.slice(), score }); return;
        }
        for (const f of opts[s]) { cur[s] = f; rec(s + 1); }
        cur[s] = -1;
      };
      rec(0);
    }
    const seen = new Set(); const out = res.sort((a, b) => b.score - a.score).filter(r => { const k = r.f.join(','); if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 6).map(r => r.f);
    if (!out.length) out.push(V.STD.map((o, i) => i === 0 ? T.mod12(root - o) : -1)); // al menos la tónica
    cache.set(key, out); return out.map(f => f.slice());
  }
  const raw0 = V.forChordRaw.bind(V);
  V.forChordRaw = (root, q) => isStd() ? raw0(root, q) : tuned(root, q);
  V.tunings = GUITAR_TUNINGS; V.BASS = BASS; V.isStd = isStd;
  V.setTuning = name => {
    const t = GUITAR_TUNINGS.find(x => x[0] === name) || GUITAR_TUNINGS[0];
    t[1].forEach((m, i) => { V.STD[i] = m; }); V.tuning = t[0];
    if (G.UI && G.UI.TUNINGS) G.UI.TUNINGS.Guitarra = V.STD;
  };
  // la afinación elegida se guarda con los ajustes
  const start0 = G.App.start.bind(G.App);
  G.App.start = function () { V.setTuning(G.App.S.tuning || 'Estándar'); start0(); };
  G.Tunings = { list: GUITAR_TUNINGS, BASS, isStd, set: name => { G.App.S.tuning = name; V.setTuning(name); G.App.save(); } };
})(window);

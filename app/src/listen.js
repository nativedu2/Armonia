// Armonía · «Escuchar»: reconoce con el micrófono acordes, notas (melodías y arpegios) y progresiones con su rasgueo.
// El análisis es puro (Float32Array + frecuencia de muestreo) para poder probarlo con audio sintetizado.
(function (G) {
  'use strict';
  const T = G.Armonia.T || G.Armonia;
  const TUN = [40, 45, 50, 55, 59, 64];

  // ───────── FFT radix-2 ─────────
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < len / 2; k++) {
          const a = i + k, b = a + len / 2;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
          const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
  }
  const hann = {};
  function win(N) { if (!hann[N]) { const w = new Float64Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)); hann[N] = w; } return hann[N]; }
  function spectrum(x, start, N) {
    const re = new Float64Array(N), im = new Float64Array(N), w = win(N);
    for (let i = 0; i < N; i++) { const k = start + i; re[i] = k >= 0 && k < x.length ? x[k] * w[i] : 0; }
    fft(re, im);
    const m = new Float32Array(N / 2); for (let i = 0; i < N / 2; i++) m[i] = Math.hypot(re[i], im[i]);
    return m;
  }
  function stft(x, N, hop) { const fr = []; for (let s = -N / 2; s + N / 2 < x.length; s += hop) fr.push(spectrum(x, s, N)); return fr; }

  // ───────── ataques (onsets) por flujo espectral ─────────
  function onsets(x, sr, opts = {}) {
    const N = 2048, hop = opts.hop || 256; const fr = stft(x, N, hop);
    const lo = Math.floor(60 * N / sr), hi = Math.min(N / 2, Math.floor(6000 * N / sr));
    const flux = new Float32Array(fr.length); let prev = null;
    for (let t = 0; t < fr.length; t++) {
      const m = fr[t]; let f = 0;
      if (prev) for (let k = lo; k < hi; k++) { const d = Math.log1p(100 * m[k]) - Math.log1p(100 * prev[k]); if (d > 0) f += d; }
      flux[t] = f; prev = m;
    }
    // umbral adaptativo (media local + margen) y separación mínima
    const out = []; const W = Math.round(0.1 * sr / hop); const minGap = (opts.minGap || 0.07) * sr / hop;
    let mx = 0; for (const f of flux) mx = Math.max(mx, f);
    const floor = mx * (opts.floor || 0.08);
    for (let t = 1; t < flux.length - 1; t++) {
      if (flux[t] < flux[t - 1] || flux[t] < flux[t + 1] || flux[t] < floor) continue;
      let s = 0, c = 0; for (let k = Math.max(0, t - W); k <= Math.min(flux.length - 1, t + W); k++) { s += flux[k]; c++; }
      if (flux[t] < s / c * 1.35 + floor * 0.3) continue;
      if (out.length && t - out[out.length - 1].f < minGap) { if (flux[t] > out[out.length - 1].v) out[out.length - 1] = { f: t, v: flux[t] }; continue; }
      out.push({ f: t, v: flux[t] });
    }
    return out.map(o => ({ t: o.f * hop / sr, v: o.v / (mx || 1) }));
  }

  // ───────── salencia armónica de una nota ─────────
  let REF = 440; // afinación de referencia: se estima de la grabación (guitarra un poco alta o baja)
  const hzOf = m => REF * Math.pow(2, (m - 69) / 12);
  // pico cerca de f con tolerancia de ~30 cents (cuerdas algo desafinadas e inarmonicidad de los parciales altos)
  function peakAt(mag, f, sr, N) { const b = f * N / sr; const i = Math.round(b); const tol = Math.max(1, Math.round(b * 0.018)); let v = 0; for (let k = i - tol; k <= i + tol; k++) if (k > 0 && k < mag.length) v = Math.max(v, mag[k]); return v; }
  function salience(mag, sr, N, m) { let s = 0; for (let h = 1; h <= 6; h++) { const f = hzOf(m) * h; if (f > sr / 2 - 50) break; s += Math.pow(0.82, h - 1) * peakAt(mag, f, sr, N); } return s; }
  function harmPeaks(mag, sr, N, m, H = 6) { const p = []; for (let h = 1; h <= H; h++) p.push(hzOf(m) * h < sr / 2 - 50 ? peakAt(mag, hzOf(m) * h, sr, N) : 0); return p; }
  // ¿tiene la nota m su propia fundamental (o 2.º armónico)? si no, es un subarmónico falso de otra nota
  function ownsFundamental(mag, sr, N, m) { const p = harmPeaks(mag, sr, N, m); const top = Math.max(...p); return top > 0 && Math.max(p[0], p[1] * 0.8) >= 0.16 * top; }
  function bestPitch(mag, sr, N, lo = 40, hi = 88) {
    const sal = {}; const cand = [];
    for (let m = lo; m <= hi; m++) { sal[m] = salience(mag, sr, N, m); cand.push(m); }
    cand.sort((a, b) => sal[b] - sal[a]);
    let best = -1;
    for (const m of cand.slice(0, 6)) { if (sal[m] <= 0) break; if (ownsFundamental(mag, sr, N, m)) { best = m; break; } }
    if (best < 0) return null;
    // ¿subarmónico? si la octava o la quinta+octava de arriba explican casi todo y faltan los impares propios
    for (const up of [12, 19, 24]) {
      const u = best + up; if (u > hi) continue;
      const own = peakAt(mag, hzOf(best), sr, N) + (up === 12 ? peakAt(mag, hzOf(best) * 3, sr, N) : peakAt(mag, hzOf(best) * 2, sr, N));
      if (own < 0.1 * sal[u] && ownsFundamental(mag, sr, N, u)) { best = u; break; }
    }
    return { midi: best, s: sal[best] };
  }
  // proporción de la energía de un espectro que cae en los armónicos de m (≈1 nota limpia, ≈0 ruido o golpe)
  function harmonicity(mag, sr, N, m) {
    const lo = Math.ceil(65 * N / sr), hi = Math.min(mag.length - 1, Math.floor(5000 * N / sr)); let tot = 0; for (let k = lo; k <= hi; k++) tot += mag[k] * mag[k];
    const hit = new Uint8Array(mag.length); let ex = 0;
    for (let h = 1; h <= 10; h++) { const b = hzOf(m) * h * N / sr; if (b > hi) break; const tol = Math.max(2, Math.round(b * 0.02)); for (let k = Math.round(b) - tol; k <= Math.round(b) + tol; k++) if (k >= lo && k <= hi && !hit[k]) { hit[k] = 1; ex += mag[k] * mag[k]; } }
    return tot > 0 ? ex / tot : 0;
  }
  // espectro del ruido de fondo (percentil 20 por banda): zumbido, ventilador, sala
  function noiseFloor(x, sr, N) {
    const hop = N / 2; const frames = []; const step = Math.max(1, Math.floor((x.length - N) / hop / 120));
    for (let s = 0, i = 0; s + N <= x.length; s += hop, i++) if (i % step === 0) frames.push(spectrum(x, s, N));
    const nf = new Float32Array(N / 2); if (frames.length < 4) return nf;
    // solo los tramos de verdad silenciosos (entre notas o antes de tocar): si se toca sin parar, no se resta nada
    const en = frames.map(f => { let e = 0; for (let k = 4; k < f.length; k++) e += f[k] * f[k]; return e; });
    const sorted = en.slice().sort((a, b) => a - b); const med = sorted[sorted.length >> 1]; const cut = sorted[Math.floor(sorted.length * 0.15)];
    if (!(cut < med * 0.05)) return nf;
    const quiet = frames.filter((f, i) => en[i] <= cut);
    for (let k = 0; k < N / 2; k++) { let v = 0; for (const f of quiet) v += f[k]; nf[k] = v / quiet.length; }
    return nf;
  }
  // quita las frecuencias de la claqueta (1000 y 1500 Hz) por si se cuela en el micrófono
  function notchClick(mag, sr, N) { for (const f of [1000, 1500]) { const b = Math.round(f * N / sr), tol = 1; for (let k = b - tol; k <= b + tol; k++) if (k > 0 && k < mag.length) mag[k] *= 0.05; } }

  // ajusta el ataque de la nota m: primer instante en que su energía armónica sube de verdad (un golpe previo no la adelanta)
  function refineTime(x, sr, t, m) {
    const N = 2048, hop = 128; const a = Math.round((t - 0.03) * sr), z = Math.round((t + 0.2) * sr); const v = [];
    for (let s0 = a; s0 < z; s0 += hop) { const mag = spectrum(x, s0 - N / 2, N); let e = 0; for (let h = 1; h <= 4; h++) e += peakAt(mag, hzOf(m) * h, sr, N); v.push(e); }
    const mx = Math.max(...v); if (!(mx > 0)) return t; const base = Math.min(...v.slice(0, 3));
    for (let i = 0; i < v.length; i++) if (v[i] - base >= 0.5 * (mx - base)) return Math.max(0, (a + i * hop) / sr - 0.012);
    return t;
  }
  // estima cuánto se desvía la afinación de La 440 (en cents, media circular de los picos más claros)
  function estimateTuning(x, sr, times) {
    const N = 8192; let cx = 0, cy = 0;
    for (const t of times.slice(0, 40)) {
      const m = spectrum(x, Math.round((t + 0.03) * sr), N); const lo = Math.ceil(75 * N / sr), hi = Math.floor(1300 * N / sr);
      let mx = 0; for (let k = lo; k <= hi; k++) mx = Math.max(mx, m[k]);
      for (let k = lo + 1; k < hi; k++) {
        if (m[k] < mx * 0.25 || m[k] < m[k - 1] || m[k] < m[k + 1]) continue;
        const a = m[k - 1], b = m[k], c = m[k + 1]; const d = (a - c) / (2 * (a - 2 * b + c) || 1); const f = (k + d) * sr / N;
        const cents = 1200 * Math.log2(f / 440); const ang = 2 * Math.PI * cents / 100; const w = b;
        cx += w * Math.cos(ang); cy += w * Math.sin(ang);
      }
    }
    if (!cx && !cy) return 0; return Math.atan2(cy, cx) / (2 * Math.PI) * 100;
  }
  function withTuning(x, sr, times, fn) { const old = REF; const c = estimateTuning(x, sr, times); REF = 440 * Math.pow(2, c / 1200); try { return fn(c); } finally { REF = old; } }

  // ───────── notas (melodía o arpegio, aunque las anteriores sigan sonando) ─────────
  function notes(x, sr, opts = {}) {
    const on = onsets(x, sr, { minGap: opts.minGap || 0.06 });
    return withTuning(x, sr, on.map(o => o.t), () => notesAt(x, sr, opts, on));
  }
  function notesAt(x, sr, opts, on) {
    const N = 8192;
    const nf = noiseFloor(x, sr, N);
    const cand = [];
    for (let i = 0; i < on.length; i++) {
      const t = on[i].t; const s0 = Math.round(t * sr);
      const after = spectrum(x, s0 + Math.round(0.012 * sr), N), before = spectrum(x, s0 - N - Math.round(0.005 * sr), N);
      const diff = new Float32Array(after.length); for (let k = 0; k < diff.length; k++) diff[k] = Math.max(0, after[k] - 0.9 * before[k] - (opts.nfk ?? 2) * nf[k]);
      notchClick(diff, sr, N);
      const p = bestPitch(diff, sr, N, opts.lo || 40, opts.hi || 86); if (!p || p.s < 1e-3) continue;
      const hr = harmonicity(diff, sr, N, p.midi);
      // la nota debe seguir sonando ~80 ms después (un golpe o ruido de púa se apaga enseguida)
      const later = spectrum(x, s0 + Math.round(0.09 * sr), N); const sus = salience(later, sr, N, p.midi) / (p.s || 1);
      const end = i + 1 < on.length ? on[i + 1].t : x.length / sr;
      cand.push({ t: refineTime(x, sr, t, p.midi), dur: end - t, midi: p.midi, vel: on[i].v, s: p.s, hr, sus });
    }
    const smax = Math.max(1e-9, ...cand.map(c => c.s));
    const fl = G.Listen && G.Listen.filter != null ? G.Listen.filter : 1; // filtro de ruido: 0 suave, 1 normal, 2 fuerte
    const minHarm = opts.minHarm || [0.2, 0.3, 0.42][fl], minRel = opts.minRel || [0.035, 0.07, 0.13][fl], minSus = [0.25, 0.35, 0.5][fl];
    const res = cand.filter(c => c.hr >= minHarm && c.s >= smax * minRel && (c.sus >= minSus || c.dur < 0.1));
    // quita duplicados (el mismo tono dos veces en < 120 ms tras ajustar el ataque): se queda el más fuerte
    res.sort((a, b) => a.t - b.t); const outN = [];
    for (const n of res) { const pr = outN.find(o => o.midi === n.midi && Math.abs(n.t - o.t) < 0.12); if (pr) { if (n.s > pr.s) Object.assign(pr, n); continue; } outN.push(n); }
    for (let i = 0; i < outN.length; i++) outN[i].dur = (i + 1 < outN.length ? outN[i + 1].t : x.length / sr) - outN[i].t;
    return outN.map(({ t, dur, midi, vel }) => ({ t, dur, midi, vel }));
  }

  // ───────── croma y reconocimiento de acordes ─────────
  // croma «limpio»: estima las notas que suenan (quitando armónicos de cada una) y las pliega a 12 clases
  function chroma(mag, sr, N) {
    const res = Float32Array.from(mag); const c = new Float64Array(12); let first = 0;
    for (let it = 0; it < 7; it++) {
      let best = -1, bv = 0;
      for (let m = 38; m <= 86; m++) { const v = salience(res, sr, N, m); if (v > bv) { bv = v; best = m; } }
      if (best < 0 || (first && bv < first * 0.12)) break;
      // ¿octava baja falsa? (sin armónicos impares propios)
      if (best + 12 <= 86) { const odd = peakAt(res, hzOf(best), sr, N) + peakAt(res, hzOf(best) * 3, sr, N); if (odd < 0.15 * salience(res, sr, N, best + 12)) best += 12; bv = salience(res, sr, N, best); }
      if (!first) first = bv;
      c[T.mod12(best)] += Math.sqrt(bv);
      for (let h = 1; h <= 8; h++) { const b = Math.round(hzOf(best) * h * N / sr); for (let k = b - 2; k <= b + 2; k++) if (k > 0 && k < res.length) res[k] *= 0.15; }
    }
    return c;
  }
  const QUALS = ['maj', 'm', '7', 'maj7', 'm7', 'm7b5', 'dim', 'dim7', 'aug', 'sus2', 'sus4', '7sus4', '6', 'm6', 'add9', '9', 'm9', 'maj9', '5'];
  const PRIOR = { maj: 0.025, m: 0.025, '7': 0.012, m7: 0.01, maj7: 0.005, '5': -0.07, sus4: 0.0, sus2: -0.005, add9: -0.012, '6': -0.02, m6: -0.025, dim: -0.01, 'm7b5': -0.01, dim7: -0.03, aug: -0.03, '7sus4': -0.02, '9': -0.04, m9: -0.04, maj9: -0.045 };
  function matchChord(c, bassPc) {
    let n = 0; for (const v of c) n += v * v; n = Math.sqrt(n) || 1;
    const out = [];
    for (let r = 0; r < 12; r++) for (const q of QUALS) {
      const pcs = T.chordPcs(r, q); const tpl = new Float64Array(12); pcs.forEach((p, i) => tpl[p] = i === 0 ? 1 : (i === 1 || i === 2) ? 0.9 : 0.75);
      let dot = 0, tn = 0; for (let k = 0; k < 12; k++) { dot += c[k] * tpl[k]; tn += tpl[k] * tpl[k]; }
      let sc = dot / (n * Math.sqrt(tn)) + (PRIOR[q] || 0);
      if (bassPc != null) sc += bassPc === r ? 0.06 : pcs.includes(bassPc) ? 0 : -0.05;
      out.push({ root: r, q, score: sc });
    }
    return out.sort((a, b) => b.score - a.score);
  }
  function bassOf(mag, sr, N) { const p = bestPitch(mag, sr, N, 38, 57); return p ? T.mod12(p.midi) : null; }
  function chordOf(x, sr, t0 = 0, t1 = x.length / sr, nf) {
    if (nf === undefined) { const on = onsets(x, sr); return withTuning(x, sr, on.length ? on.map(o => o.t) : [t0], () => chordOf(x, sr, t0, t1, noiseFloor(x, sr, 8192))); }
    const N = 8192, hop = 2048; const c = new Float64Array(12); const bass = {}; let frames = 0;
    for (let s = Math.round(t0 * sr); s + N <= Math.round(t1 * sr) || (frames === 0 && s < x.length); s += hop) {
      let e = 0; for (let i = s; i < Math.min(x.length, s + N); i += 8) e += x[i] * x[i]; if (e < 1e-6) continue;
      const mag = spectrum(x, s, N); if (nf) for (let k = 0; k < mag.length; k++) mag[k] = Math.max(0, mag[k] - 1.5 * nf[k]); notchClick(mag, sr, N); const cc = chroma(mag, sr, N); for (let k = 0; k < 12; k++) c[k] += cc[k];
      const b = bassOf(mag, sr, N); if (b != null) bass[b] = (bass[b] || 0) + 1; frames++;
      if (s + N > x.length) break;
    }
    if (!frames) return [];
    const bp = Object.keys(bass).sort((a, b2) => bass[b2] - bass[a])[0];
    return matchChord(c, bp != null ? +bp : null);
  }

  // ───────── progresión con rasgueo, a un tempo dado ─────────
  // devuelve { bars: [[{root,q,score,alts}] (1 o 2 por compás)], gtr: patrón más común, strums: por compás }
  function progression(x, sr, o) {
    const on0 = onsets(x, sr); const nf = noiseFloor(x, sr, 8192);
    return withTuning(x, sr, on0.map(n => n.t), () => progressionAt(x, sr, o, nf));
  }
  function progressionAt(x, sr, o, nf) {
    const beat = 60 / o.bpm, barDur = beat * o.beats, steps = o.steps || o.beats * 2, stepDur = barDur / steps;
    const on = onsets(x, sr, { minGap: Math.min(0.08, stepDur * 0.55), floor: 0.05 });
    const bars = [], strums = [], hits = [];
    for (let b = 0; b < o.bars; b++) {
      const a = o.t0 + b * barDur, z = a + barDur;
      const whole = chordOf(x, sr, a + 0.02, z - 0.02, nf);
      const h1 = chordOf(x, sr, a + 0.02, a + barDur / 2, nf), h2 = chordOf(x, sr, a + barDur / 2 + 0.02, z - 0.02, nf);
      const pick = l => { if (!l.length) return null; let w = l[0]; const tri = l.find(c => c.root === w.root && (c.q === 'maj' || c.q === 'm')); if (tri && tri !== w && w.score - tri.score < 0.05) w = tri; return { root: w.root, q: w.q, score: w.score, alts: l.filter(c => c !== w).slice(0, 5) }; };
      let cs = [pick(whole)];
      if (o.split !== false && h1.length && h2.length && (h1[0].root !== h2[0].root || h1[0].q !== h2[0].q) && h1[0].score > 0.8 && h2[0].score > 0.8 && whole.length && whole[0].score < Math.min(h1[0].score, h2[0].score) - 0.02) cs = [pick(h1), pick(h2)];
      cs = cs.filter(Boolean); if (cs.length === 2 && cs[0].root === cs[1].root && cs[0].q === cs[1].q) cs = [cs[0]];
      bars.push(cs);
      // golpes del compás en la rejilla, con dirección estimada
      for (const n of on) {
        if (n.t < a - stepDur / 2 || n.t >= z - stepDur / 2) continue;
        const k = Math.round((n.t - a) / stepDur); if (k < 0 || k >= steps) continue;
        hits.push({ b, k, v: n.v });
      }
    }
    // dirección: regla del péndulo de la mano (abajo en las partes fuertes de la subdivisión, arriba en las débiles),
    // que es como se rasguea con movimiento continuo; la fuerza decide mayúscula (fuerte) o minúscula (suave)
    const vmax = Math.max(0.001, ...hits.map(h => h.v)); const sub = steps / o.beats; const half = sub >= 4 ? sub / 2 : sub;
    for (let b = 0; b < o.bars; b++) strums.push(new Array(steps).fill('-'));
    for (const h of hits) {
      const down = sub >= 4 ? (h.k % 2 === 0) : (h.k % sub === 0 || (sub === 3 && h.k % sub === 1));
      const strong = h.v / vmax > 0.42; void half;
      strums[h.b][h.k] = down ? (strong ? 'D' : 'd') : (strong ? 'U' : 'u');
    }
    for (let b = 0; b < o.bars; b++) strums[b] = strums[b].join('');
    // patrón más repetido
    const cnt = {}; strums.forEach(s => { if (/[DdUu]/.test(s)) cnt[s] = (cnt[s] || 0) + 1; });
    let gtr = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || strums[0] || 'D'.padEnd(steps, '-');
    // si ningún compás se repite, el rasgueo «típico» se vota casilla a casilla entre los compases con golpes
    const live = strums.filter(x => /[DdUu]/.test(x));
    if (live.length > 1 && cnt[gtr] < 2) {
      let g = ''; for (let i = 0; i < steps; i++) { const v = {}; live.forEach(x => { const ch = x[i] || '-'; v[ch] = (v[ch] || 0) + 1; }); g += Object.keys(v).sort((a, b) => v[b] - v[a] || (a === '-' ? 1 : -1))[0]; }
      if (/[DdUu]/.test(g)) gtr = g;
    }
    return { bars, strums, gtr, steps, onsets: on.length, hits };
  }
  function lowRatio(x, sr, t) {
    const N = 2048; const a = spectrum(x, Math.round((t + 0.004) * sr), N), b = spectrum(x, Math.round((t - 0.006) * sr) - N, N);
    let lo = 0, all = 0; for (let k = Math.ceil(70 * N / sr); k < Math.min(a.length, 4000 * N / sr); k++) { const d = Math.max(0, a[k] - b[k]); all += d; if (k * sr / N < 200) lo += d; }
    return all > 0 ? lo / all : 0;
  }
  // + = hacia abajo (los graves suenan antes que los agudos), − = hacia arriba
  function strumDir(x, sr, t) {
    const N = 1024, hop = Math.round(0.006 * sr); let prev = null; const pts = [];
    for (let s0 = Math.round((t - 0.02) * sr); s0 < Math.round((t + 0.07) * sr); s0 += hop) {
      const m = spectrum(x, s0, N); if (prev) { let w = 0, sw = 0; for (let k = Math.ceil(70 * N / sr); k < Math.min(m.length, 1400 * N / sr); k++) { const d = m[k] - prev[k]; if (d > 0) { const lf = Math.log2(k * sr / N); w += d; sw += d * lf; } } if (w > 1e-4) pts.push([pts.length, sw / w, w]); }
      prev = m;
    }
    if (pts.length < 3) return 1;
    // pendiente ponderada del centro de gravedad de la energía nueva
    let W = 0, mx = 0, my = 0; pts.forEach(([i, y, w]) => { W += w; mx += i * w; my += y * w; }); mx /= W; my /= W;
    let num = 0, den = 0; pts.forEach(([i, y, w]) => { num += w * (i - mx) * (y - my); den += w * (i - mx) * (i - mx); });
    return num >= 0 ? 1 : -1;
  }

  // ───────── colocar notas en el mástil (posición cómoda) ─────────
  function toFrets(midis, maxFret = 15) {
    const cand = m => { const c = []; for (let s = 0; s < 6; s++) { const f = m - TUN[s]; if (f >= 0 && f <= maxFret) c.push({ s, f }); } return c.length ? c : [{ s: 5, f: Math.max(0, m - 64) }]; };
    const C = midis.map(cand); if (!C.length) return [];
    let cost = C[0].map(p => p.f * 0.15), back = [];
    for (let i = 1; i < C.length; i++) {
      const nc = [], bk = [];
      C[i].forEach(p => { let b = 1e9, bi = 0; C[i - 1].forEach((q, j) => { const hand = (x) => x.f === 0 ? null : x.f; const hp = hand(p), hq = hand(q); const d = hp == null || hq == null ? 0.5 : Math.abs(hp - hq); const v = cost[j] + d + (d > 4 ? (d - 4) * 2 : 0) + p.f * 0.08 + (p.s === q.s && p.f !== q.f ? 0.3 : 0); if (v < b) { b = v; bi = j; } }); nc.push(b); bk.push(bi); });
      cost = nc; back.push(bk);
    }
    let j = cost.indexOf(Math.min(...cost)); const out = [C[C.length - 1][j]];
    for (let i = back.length - 1; i >= 0; i--) { j = back[i][j]; out.unshift(C[i][j]); }
    return out;
  }

  // ───────── grabación ─────────
  async function openMic() {
    const A = G.ArmoniaAudio; await A.init();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    return { A, stream };
  }
  // graba «seconds» segundos; con countIn (pulsos) y bpm hace sonar la claqueta antes. onLevel(rms) para el vúmetro.
  async function record({ seconds, bpm = 90, countIn = 0, click = true, onLevel, onBeat, signal, onT0 }) {
    const { A, stream } = await openMic(); const ctx = A.ctx; const sr = ctx.sampleRate;
    if (G.keepAwake) G.keepAwake((countIn * 60 / bpm + seconds) * 1000 + 30000);
    const src = ctx.createMediaStreamSource(stream); const proc = ctx.createScriptProcessor(4096, 1, 1); const mute = ctx.createGain(); mute.gain.value = 0;
    const chunks = []; let firstT = null;
    const beat = 60 / bpm; const start = ctx.currentTime + 0.25; const t0 = start + countIn * beat;
    if (click) for (let i = 0; i < countIn + Math.ceil(seconds / beat); i++) { const at = start + i * beat; if (i >= countIn && !G.Listen.clickDuring) continue; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = i % 4 === 0 ? 1500 : 1000; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.35, at + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 0.08); }
    if (onT0) try { onT0(t0, ctx); } catch (e) { /* */ }
    let beatI = -1;
    return new Promise((resolve, reject) => {
      proc.onaudioprocess = e => {
        const d = e.inputBuffer.getChannelData(0); if (firstT == null) firstT = ctx.currentTime - d.length / sr;
        chunks.push(new Float32Array(d)); let r = 0; for (let i = 0; i < d.length; i += 4) r += d[i] * d[i]; onLevel && onLevel(Math.sqrt(r / (d.length / 4)));
        const bi = Math.floor((ctx.currentTime - start) / beat); if (bi !== beatI && bi >= 0) { beatI = bi; onBeat && onBeat(bi - countIn); }
        if (ctx.currentTime >= t0 + seconds || (signal && signal.stop)) finish();
      };
      src.connect(proc); proc.connect(mute); mute.connect(ctx.destination);
      let done = false;
      const finish = () => {
        if (done) return; done = true; proc.disconnect(); src.disconnect(); stream.getTracks().forEach(t => t.stop());
        let n = 0; chunks.forEach(c => n += c.length); const x = new Float32Array(n); let o = 0; chunks.forEach(c => { x.set(c, o); o += c.length; });
        // latencia de entrada fija; el resto (Android, Bluetooth…) lo corrige el ajuste automático de abajo
        const off = Math.max(0, Math.round((t0 - firstT) * sr) - Math.round((G.Listen.latency || 0.03) * sr));
        let y = x.subarray(Math.min(off, x.length));
        // ajuste fino automático: si casi todos los golpes caen igual de tarde respecto a la rejilla de corcheas, es latencia → se corrige
        try {
          const on = onsets(y, sr); const e8 = beat / 2;
          if (on.length >= 4) {
            let cx = 0, cy = 0, w = 0; on.forEach(o => { const a = 2 * Math.PI * (o.t % e8) / e8; cx += o.v * Math.cos(a); cy += o.v * Math.sin(a); w += o.v; });
            const R = Math.hypot(cx, cy) / (w || 1); const ph = Math.atan2(cy, cx) / (2 * Math.PI) * e8; // entre −e8/2 y +e8/2
            const lim = Math.min(0.2, e8 * 0.45);
            if (R > 0.55 && Math.abs(ph) > 0.015 && Math.abs(ph) < lim) { const o2 = Math.max(0, Math.min(x.length, off + Math.round(ph * sr) - Math.round(0.012 * sr))); y = x.subarray(o2); G.Listen.lastShift = ph; } else G.Listen.lastShift = 0;
          }
        } catch (e) { /* */ }
        // nivel de la grabación para avisar si llega muy flojo o satura
        let pk = 0, clip = 0; for (let i = 0; i < y.length; i += 2) { const v = Math.abs(y[i]); if (v > pk) pk = v; if (v > 0.985) clip++; }
        resolve({ x: y, sr, aborted: !!(signal && signal.stop), peak: pk, clipped: clip > sr * 0.01 });
      };
      setTimeout(() => { if (!done && !chunks.length) { reject(new Error('El micrófono no da señal')); finish(); } }, (countIn * beat + seconds) * 1000 + 4000);
    });
  }


  // ───────── ventana de grabación (común) ─────────
  // o = { title, sub, mode: 'notes'|'prog', bpm, beats, beatSec, bars, barsOpts, extra(box) , analyse(x, sr, o) → result, render(result, box, close, again) }
  function recDialog(o) {
    const UI = G.UI; const { h, modal, header, chips, seg, toggle, toast } = UI;
    modal((b, close) => {
      let bars = o.bars || 2, countIn = true; const sig = {};
      const body = h('div', { class: 'rec-body' });
      const big = h('div', { class: 'rec-big' }, '🎤'); const msg = h('div', { class: 'rec-msg' }, 'Pulsa «Grabar». Primero suena un compás de claqueta y después tocas.');
      const meter = h('div', { class: 'rec-meter' }, h('i')); const bpmLbl = h('b', null, String(o.bpm));
      const opts = h('div', { class: 'rec-opts' });
      const recBtn = h('button', { class: 'btn gold rec-btn' }, '● Grabar');
      const setup = () => {
        opts.innerHTML = '';
        opts.append(
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Compases a grabar'), chips((o.barsOpts || [1, 2, 4, 8]).map(String), (o.barsOpts || [1, 2, 4, 8]).indexOf(bars), i => bars = (o.barsOpts || [1, 2, 4, 8])[i])),
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Tempo'), h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { o.bpm = Math.max(40, o.bpm - 5); bpmLbl.textContent = o.bpm; } }, '−'), bpmLbl, h('span', { class: 'small muted' }, 'BPM'), h('button', { class: 'btn sm', onclick: () => { o.bpm = Math.min(220, o.bpm + 5); bpmLbl.textContent = o.bpm; } }, '+'))),
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Filtro de ruido'), seg(['Suave', 'Normal', 'Fuerte'], G.Listen.filter, i => { G.Listen.filter = i; try { localStorage.setItem('armonia.micFilter', String(i)); } catch (e) { /* */ } }), h('small', { class: 'muted' }, 'Si salen notas que no has tocado, usa «Fuerte»; si faltan notas, «Suave».')),
          h('div', { class: 'col' }, toggle('Claqueta de entrada (1 compás)', countIn, x => countIn = x), toggle('Claqueta mientras toco (con auriculares)', G.Listen.clickDuring, x => G.Listen.clickDuring = x)),
          o.extra ? o.extra() : null);
      };
      const run = async () => {
        body.innerHTML = ''; recBtn.disabled = true; opts.style.display = 'none'; sig.stop = false;
        const stopBtn = h('button', { class: 'btn danger', onclick: () => { sig.stop = true; } }, '■ Parar');
        body.append(h('div', { class: 'rec-live' }, big, msg, meter, stopBtn));
        const beatSec = (o.beatSec ? o.beatSec(o.bpm) : 60 / o.bpm); const secs = bars * o.beats * beatSec;
        try {
          const r = await record({ seconds: secs, bpm: 60 / beatSec, countIn: countIn ? o.beats : 0, signal: sig, onT0: o.onT0,
            onLevel: v => { const w = Math.min(100, v * 400); meter.firstChild.style.width = w + '%'; meter.classList.toggle('low', w > 0 && w < 6); meter.classList.toggle('hot', v > 0.5); },
            onBeat: k => { if (k < 0) { big.textContent = String(o.beats + k + 1); msg.textContent = 'Prepárate…'; big.classList.add('count'); } else { big.classList.remove('count'); big.textContent = '🎸'; msg.textContent = '¡Toca! Compás ' + Math.min(bars, Math.floor(k / o.beats) + 1) + ' de ' + bars; } } });
          big.textContent = '⏳'; msg.textContent = 'Escuchando lo que has tocado…'; stopBtn.remove();
          await new Promise(res => setTimeout(res, 30));
          let peak = 0; for (let i = 0; i < r.x.length; i += 16) peak = Math.max(peak, Math.abs(r.x[i]));
          if (peak < 0.01) { body.innerHTML = ''; body.append(h('div', { class: 'hint' }, 'No se ha oído nada. Acerca la guitarra al micrófono (o sube su volumen) y vuelve a probar.')); recBtn.disabled = false; opts.style.display = ''; return; }
          const playedBars = Math.max(1, Math.min(bars, Math.round(r.x.length / r.sr / (o.beats * beatSec))));
          const res = o.analyse(r.x, r.sr, { bpm: 60 / beatSec, beatSec, beats: o.beats, bars: playedBars, t0: 0 });
          body.innerHTML = '';
          if (r.clipped) body.append(h('div', { class: 'hint warn' }, '⚠ La grabación satura (suena demasiado fuerte): aleja un poco la guitarra o baja su volumen para que reconozca mejor las notas.'));
          else if (peak < 0.06) body.append(h('div', { class: 'hint warn' }, '⚠ Llega muy flojo: acerca la guitarra al micrófono para que reconozca mejor las notas.'));
          o.render(res, body, close, () => { body.innerHTML = ''; recBtn.disabled = false; opts.style.display = ''; });
          recBtn.disabled = false; recBtn.textContent = '● Grabar otra vez'; opts.style.display = '';
        } catch (e) {
          body.innerHTML = ''; body.append(h('div', { class: 'hint' }, 'No se puede usar el micrófono: ' + (e && e.message || e) + '. Revisa el permiso del micrófono.')); recBtn.disabled = false; opts.style.display = '';
        }
      };
      recBtn.onclick = run;
      b.append(header(o.title, o.sub, () => { sig.stop = true; close(); }), opts, body, h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: () => { sig.stop = true; close(); } }, 'Cerrar'), recBtn));
      setup();
    }, { size: 'lg rec' });
  }

  // ───────── reconocer un acorde suelto (2,5 s) ─────────
  async function listenChord(onLevel, onMsg) {
    onMsg && onMsg('Toca el acorde y déjalo sonar…');
    const r = await record({ seconds: 2.6, countIn: 0, click: false, onLevel });
    let peak = 0; for (let i = 0; i < r.x.length; i += 16) peak = Math.max(peak, Math.abs(r.x[i]));
    if (peak < 0.01) throw new Error('No se ha oído nada');
    const on = onsets(r.x, r.sr); const t0 = on.length ? on[0].t + 0.06 : 0.1;
    return chordOf(r.x, r.sr, t0, Math.min(r.x.length / r.sr, t0 + 1.8));
  }

  // ───────── notas → columnas de tablatura cuantizadas ─────────
  // ns: [{t, midi}] (t en s desde el primer tiempo), q = s por negra, grid = negras por casilla, barQ = negras por compás
  function notesToCols(ns, q, grid, barQ, totalBars) {
    const slots = Math.round(totalBars * barQ / grid); const at = Array.from({ length: slots }, () => []);
    ns.forEach(n => { const k = Math.round(n.t / q / grid); if (k >= 0 && k < slots && !at[k].includes(n.midi)) at[k].push(n.midi); });
    // trastes: melodía por la nota más aguda de cada casilla
    const seq = []; at.forEach(a => a.length && seq.push(Math.max(...a)));
    const pos = toFrets(seq); let pi = 0;
    const DUR = [[4, 1, false], [3, 2, true], [2, 2, false], [1.5, 4, true], [1, 4, false], [0.75, 8, true], [0.5, 8, false], [0.375, 16, true], [0.25, 16, false], [0.125, 32, false]];
    const split = L => { const out = []; let r = L; while (r > 0.06) { const d = DUR.find(x => x[0] <= r + 1e-6) || DUR[DUR.length - 1]; out.push({ d: d[1], dot: d[2] }); r -= d[0]; } return out; };
    const cols = [];
    for (let k = 0; k < slots;) {
      let e = k + 1; while (e < slots && !at[e].length && Math.floor(e * grid / barQ + 1e-9) === Math.floor(k * grid / barQ + 1e-9)) e++;
      const parts = split((e - k) * grid);
      let notes = [];
      if (at[k].length) {
        const top = pos[pi++]; const used = new Set([top.s]); notes = [{ s: top.s, f: top.f, t: {} }];
        at[k].filter(m => m !== TUN[top.s] + top.f).sort((a, b) => b - a).forEach(m => { let best = null; for (let s = 0; s < 6; s++) { const f = m - TUN[s]; if (f < 0 || f > 20 || used.has(s)) continue; if (!best || Math.abs(f - top.f) < Math.abs(best.f - top.f)) best = { s, f }; } if (best) { used.add(best.s); notes.push({ s: best.s, f: best.f, t: {} }); } });
      }
      parts.forEach((p, i) => cols.push({ d: p.d, dot: p.dot, tri: false, notes: i === 0 ? notes : [] }));
      k = e;
    }
    return cols;
  }

  G.Listen = { recDialog, listenChord, notesToCols, fft, onsets, notes, chordOf, matchChord, progression, toFrets, record, strumDir, chroma, latency: 0.03, clickDuring: false, QUALS, filter: (() => { try { const v = +localStorage.getItem('armonia.micFilter'); return v >= 0 && v <= 2 && localStorage.getItem('armonia.micFilter') != null ? v : 1; } catch (e) { return 1; } })() };
})(window);

// Armonía · «Escuchar»: reconoce con el micrófono acordes, notas (melodías y arpegios) y progresiones con su rasgueo.
// El análisis es puro (Float32Array + frecuencia de muestreo) para poder probarlo con audio sintetizado.
(function (G) {
  'use strict';
  const T = G.Armonia.T || G.Armonia;
  const TUN = G.Armonia.V.STD; // misma lista que la afinación elegida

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
  // notas «dejando sonar»: el análisis polifónico da el ataque de cada nota y, cuando en ese momento hay una sola
  // altura clara, el seguidor de tono (más fiable en octava y semitono) corrige la nota
  function notes(x, sr, opts = {}) {
    if (opts.mono) return melodyMono(x, sr, opts);
    const pn = notesPoly(x, sr, opts); if (opts.raw) return pn; let mn = [];
    try { mn = melodyMono(x, sr, opts); } catch (e) { mn = []; }
    if (!mn.length) return pn;
    const used = new Set();
    pn.forEach(n => { let bi = -1, bd = 0.07; mn.forEach((m, i) => { const d = Math.abs(m.t - n.t); if (d < bd && !used.has(i)) { bd = d; bi = i; } }); if (bi >= 0) { used.add(bi); n.midi = mn[bi].midi; } });
    return pn;
  }
  function notesPoly(x, sr, opts = {}) {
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
    // duración: lo que suena de verdad la nota, sin pasar de la siguiente (así se ven los silencios entre notas)
    for (let i = 0; i < outN.length; i++) { const gap = (i + 1 < outN.length ? outN[i + 1].t : x.length / sr) - outN[i].t; outN[i].dur = Math.min(gap, outN[i].dur > 0 ? outN[i].dur : gap); }
    return outN.map(({ t, dur, midi, vel }) => ({ t, dur, midi, vel }));
  }

  // ───────── melodía nota a nota (monofónica): sigue el tono en el tiempo con YIN ─────────
  // Detecta también lo que no tiene ataque de púa: ligados (hammer-on / pull-off), slides, bends y vibrato.
  function yin(x, s0, W, minLag, maxLag, d) {
    // función diferencia acumulada normalizada; devuelve [periodo en muestras, aperiodicidad]
    for (let tau = 1; tau <= maxLag; tau++) { let v = 0; for (let i = 0; i < W; i++) { const a = x[s0 + i] - x[s0 + i + tau]; v += a * a; } d[tau] = v; }
    let run = 0; d[0] = 1;
    for (let tau = 1; tau <= maxLag; tau++) { run += d[tau]; d[tau] = run > 0 ? d[tau] * tau / run : 1; }
    let tau = -1;
    for (let t = minLag; t <= maxLag; t++) if (d[t] < 0.15) { while (t + 1 <= maxLag && d[t + 1] < d[t]) t++; tau = t; break; }
    if (tau < 0) for (let t = minLag + 1; t < maxLag; t++) if (d[t] < 0.35 && d[t] <= d[t - 1] && d[t] <= d[t + 1]) { tau = t; break; } // primer valle claro, no el mínimo global (que suele ser la octava de abajo)
    if (tau < 0) { let b = minLag; for (let t = minLag; t <= maxLag; t++) if (d[t] < d[b]) b = t; tau = b; }
    const ap = d[tau];
    if (tau > minLag && tau < maxLag) { const a = d[tau - 1], b = d[tau], c = d[tau + 1]; const den = a - 2 * b + c; if (den > 0) tau += (a - c) / (2 * den); }
    return [tau, ap];
  }
  function melodyMono(x0, sr, opts = {}) {
    // trabaja a ~11 kHz: suficiente para la guitarra (hasta ~1300 Hz) y 4 veces más rápido
    const dec = sr > 30000 ? 2 : 1; const fs = sr / dec; // ~22 kHz: las notas agudas necesitan resolución en el periodo
    const n = Math.floor(x0.length / dec); const x = new Float32Array(n);
    for (let i = 0; i < n; i++) { let v = 0; for (let k = 0; k < dec; k++) v += x0[i * dec + k] || 0; x[i] = v / dec; }
    const hop = Math.round(fs * 0.0058), minLag = Math.floor(fs / 1350), maxLag = Math.ceil(fs / 72), W = Math.round(fs * 0.03);
    const d = new Float32Array(maxLag + 2); const F = [];
    for (let s0 = 0; s0 + W + maxLag + 1 < n; s0 += hop) {
      let e = 0; for (let i = 0; i < W; i++) e += x[s0 + i] * x[s0 + i];
      const rms = Math.sqrt(e / W); let f0 = 0, ap = 1;
      if (rms > 1e-4) { const r = yin(x, s0, W, minLag, maxLag, d); f0 = fs / r[0]; ap = r[1]; }
      F.push({ t: (s0 + W / 2) / fs, rms, f0, ap });
    }
    if (!F.length) return [];
    // puerta de ruido adaptativa: ruido de fondo (percentil 20) y nivel general
    const lv = F.map(f => f.rms).sort((a, b) => a - b); const loud = lv[Math.floor(lv.length * 0.95)]; let noise = lv[Math.floor(lv.length * 0.1)]; if (noise > loud * 0.12) noise = loud * 0.01; // si se toca sin parar no hay tramos de silencio
    const fl = G.Listen && G.Listen.filter != null ? G.Listen.filter : 1;
    const gate = Math.max(noise * [2.2, 3, 4.5][fl], loud * [0.035, 0.06, 0.1][fl]); const apMax = [0.3, 0.22, 0.15][fl];
    // afinación de la guitarra: desviación circular media (en cents) de los tramos con tono claro
    let cx = 0, cy = 0; for (const f of F) if (f.rms > gate && f.ap < apMax && f.f0 > 0) { const c = 1200 * Math.log2(f.f0 / 440); const a = 2 * Math.PI * c / 100; cx += Math.cos(a) * f.rms; cy += Math.sin(a) * f.rms; }
    const tune = cx || cy ? Math.atan2(cy, cx) / (2 * Math.PI) * 100 : 0; const ref = 440 * Math.pow(2, tune / 1200);
    const lo = opts.lo || 40, hi = opts.hi || 88;
    F.forEach(f => { f.m = f.rms > gate && f.ap < apMax && f.f0 > 0 ? 69 + 12 * Math.log2(f.f0 / ref) : null; if (f.m != null && (f.m < lo - 0.5 || f.m > hi + 0.5)) f.m = null; });
    // los errores de octava y de quinta (armónicos) se pliegan a la altura que domina alrededor: mediana de ±4 fotogramas con tono
    { const raw = F.map(f => f.m); const R = 4; const SH = [12, -12, 19, -19, 24, -24, 7, -7];
      for (let i = 0; i < F.length; i++) { if (raw[i] == null) continue; const w = []; for (let j = Math.max(0, i - R); j <= Math.min(F.length - 1, i + R); j++) if (raw[j] != null) w.push(raw[j]);
        if (w.length < 5) continue; w.sort((a2, b2) => a2 - b2); const med = w[w.length >> 1]; const m = raw[i];
        if (Math.abs(m - med) < 0.6) continue; for (const sh of SH) if (Math.abs(m - sh - med) < 0.6 && w.filter(v => Math.abs(v - med) < 0.6).length >= w.length * 0.6) { F[i].m = m - sh; break; } } }
    // quita saltos sueltos de octava (un fotograma aislado una octava arriba o abajo)
    for (let i = 1; i < F.length - 1; i++) { const a = F[i - 1].m, b = F[i].m, c = F[i + 1].m; if (a != null && b != null && c != null && Math.abs(a - c) < 0.6 && Math.abs(Math.abs(b - a) - 12) < 0.8) F[i].m = (a + c) / 2; }
    // ataques de púa (flujo espectral) para separar notas repetidas
    const on = onsets(x0, sr, { minGap: 0.05 }).map(o => o.t);
    const isOn = t => on.some(o => Math.abs(o - t) < 0.022);
    // segmentos de tono estable (misma nota redondeada ≥ 4 fotogramas)
    const seg = []; let cur = null;
    for (let i = 0; i < F.length; i++) {
      const f = F[i]; const r = f.m == null ? null : Math.round(f.m);
      const newPick = cur && r != null && cur.r === r && f.t - cur.t0 > 0.06 && i > 6 && (() => { let lo = 1e9; for (let j = i - 6; j < i; j++) lo = Math.min(lo, F[j].rms); let hi = 0; for (let j = i; j < Math.min(F.length, i + 3); j++) hi = Math.max(hi, F[j].rms); return hi > lo * (isOn(f.t) ? 1.25 : 1.8) && f.rms > F[i - 1].rms * 1.08; })(); // misma nota otra vez: sube la energía
      if (cur && (r !== cur.r || newPick)) { cur.i1 = i - 1; seg.push(cur); cur = null; }
      if (!cur && r != null) cur = { r, i0: i, t0: f.t, repick: !!newPick };
    }
    if (cur) { cur.i1 = F.length - 1; seg.push(cur); }
    const len = sg => sg.i1 - sg.i0 + 1; const holdN = Math.round(0.045 * fs / hop);
    // un tramo corto (< 100 ms) a una octava o quinta de su vecino largo es un armónico del ataque o de la cola: fuera
    { const shortN = Math.round(0.1 * fs / hop); const rel = (a2, b2) => [12, 19, 24, 7].includes(Math.abs(a2 - b2));
      for (let k = 0; k < seg.length; k++) { const sg = seg[k]; if (len(sg) >= shortN) continue; const nb = [seg[k - 1], seg[k + 1]].filter(q => q && (len(q) > len(sg) || len(sg) < shortN * 0.7) && Math.abs((q === seg[k - 1] ? sg.i0 - q.i1 : q.i0 - sg.i1)) <= 26);
        if (nb.some(q => rel(q.r, sg.r))) sg.drop = true; }
      for (let k = seg.length - 1; k >= 0; k--) if (seg[k].drop) seg.splice(k, 1); }
    seg.forEach(sg => {
      const ms = F.slice(sg.i0, sg.i1 + 1).map(f => f.m); const so = ms.slice().sort((a, b) => a - b); sg.range = so[Math.floor(so.length * 0.9)] - so[Math.floor(so.length * 0.1)];
      sg.mean = ms.reduce((a, b) => a + b, 0) / ms.length; sg.frac = ms.reduce((a, m) => a + Math.abs(m - Math.round(m)), 0) / ms.length;
      // ¿púa al empezar? la energía sube y hay un ataque en el flujo espectral
      let eb = sg.i0 > 0 ? 1e9 : 0; for (let j = Math.max(0, sg.i0 - 10); j < sg.i0; j++) eb = Math.min(eb, F[j].rms); const ea = Math.max(...F.slice(sg.i0, Math.min(F.length, sg.i0 + 6)).map(f => f.rms));
      sg.pick = eb === 0 || (ea > eb * 1.35 && on.some(o => Math.abs(o - sg.t0) < 0.05)) || ea > eb * 2; // púa: la energía sube desde el valle anterior
      sg.hold = len(sg) >= holdN && sg.range < 0.75; // nota que se mantiene (no un paso de slide o de bend)
    });
    // grupos sin púa ni silencio: una nota pulsada y lo que hace después la mano izquierda
    const groups = []; let g = null;
    for (const sg of seg) {
      const gapT = g ? sg.t0 - F[g[g.length - 1].i1].t : 1;
      if (!g || sg.pick || sg.repick || gapT > 0.05) { if (g) groups.push(g); g = [sg]; } else g.push(sg);
    }
    if (g) groups.push(g);
    const out = [];
    const mkNote = (sg, tech) => { const fr = F.slice(sg.i0, sg.i1 + 1); let pk = 0; fr.forEach(f => pk = Math.max(pk, f.rms)); return { t: sg.t0, midi: sg.r, vel: Math.min(1, pk / (loud || 1)), tech: tech || {}, end: F[sg.i1].t, i0: sg.i0, i1: sg.i1 }; };
    for (const gr of groups) {
      const holds = gr.filter((sg, k) => sg.hold || (k === 0 && len(sg) >= 3) || (k === gr.length - 1 && len(sg) >= 4 && sg.range < 0.75));
      if (!holds.length) continue;
      let cur = mkNote(holds[0]); out.push(cur); let base = cur;
      for (let k = 1; k < holds.length; k++) {
        const a = holds[k - 1], b = holds[k]; const mid = gr.filter(sg => sg.i0 > a.i1 && sg.i1 < b.i0);
        const trF = F.slice(a.i1 + 1, b.i0).filter(f => f.m != null);
        const frac = trF.length ? trF.reduce((s2, f) => s2 + Math.abs(f.m - Math.round(f.m)), 0) / trF.length : 0;
        const trT = b.t0 - F[a.i1].t; const iv = b.r - a.r;
        if (iv === 0) { cur.end = F[b.i1].t; continue; }
        if (base.bendTo != null && b.r === base.midi) { base.tech.br = 1; delete base.tech.b; base.end = F[b.i1].t; base.bendTo = null; continue; } // bend y soltar
        if (iv > 0 && iv <= 3 && b.r - base.midi <= 3 && trT > 0.035 && frac > 0.14) { base.tech.b = (b.r - base.midi) >= 3 ? 1.5 : (b.r - base.midi) === 2 ? 1 : 0.5; base.bendTo = b.r; base.end = F[b.i1].t; continue; } // bend
        const nt = mkNote(b, (trT < 0.035 || (!mid.some(q => len(q) >= 3) && trT < 0.06)) && Math.abs(iv) <= 7 ? { h: 1 } : { sl: 1 }); // ligado (cambio brusco) o slide (pasa por los trastes)
        out.push(nt); cur = base = nt;
      }
    }
    // vibrato: el tono de la nota oscila más de ~1/8 de tono a 3–10 Hz
    for (const nt of out) {
      const ms = F.slice(nt.i0, nt.i1 + 1).map(f => f.m).filter(m => m != null); if (ms.length < 25 || nt.tech.b || nt.tech.br) continue;
      const mean = ms.reduce((a, b) => a + b, 0) / ms.length; const sd = Math.sqrt(ms.reduce((a, b) => a + (b - mean) * (b - mean), 0) / ms.length);
      let zc = 0; for (let i = 1; i < ms.length; i++) if ((ms[i] - mean) * (ms[i - 1] - mean) < 0) zc++; const hz = zc / 2 / (ms.length * hop / fs);
      if (sd > 0.09 && hz > 3 && hz < 10) nt.tech.v = 1;
    }
    // duraciones y notas demasiado cortas o flojas
    const res = out.filter(nt => nt.end - nt.t >= 0.04 || nt.tech.h || nt.tech.sl);
    for (let i = 0; i < res.length; i++) { const gap = (i + 1 < res.length ? res[i + 1].t : x0.length / sr) - res[i].t; res[i].dur = Math.min(gap, res[i].end - res[i].t + 0.03); } // lo que suena de verdad
    return res.map(({ t, dur, midi, vel, tech }) => ({ t: Math.max(0, t - 0.01), dur, midi, vel, tech }));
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
        hits.push({ b, k, v: n.v, t: n.t, ch: cs[cs.length > 1 && n.t >= a + barDur / 2 ? 1 : 0] });
      }
    }
    // dirección: regla del péndulo de la mano (abajo en las partes fuertes de la subdivisión, arriba en las débiles),
    // que es como se rasguea con movimiento continuo; la fuerza decide mayúscula (fuerte) o minúscula (suave)
    const vmax = Math.max(0.001, ...hits.map(h => h.v)); const sub = steps / o.beats; const half = sub >= 4 ? sub / 2 : sub;
    for (let b = 0; b < o.bars; b++) strums.push(new Array(steps).fill('-'));
    // dirección por el sonido: un golpe hacia arriba suele tocar solo las cuerdas agudas, así que trae mucha menos
    // energía nueva en los graves que uno hacia abajo. Se compara cada golpe con los golpes en tiempo fuerte.
    const N2 = 4096, lo0 = Math.round(70 * N2 / sr), lo1 = Math.round(175 * N2 / sr), hi1 = Math.round(1100 * N2 / sr);
    hits.forEach(h => {
      const s0 = Math.round(h.t * sr); const A2 = spectrum(x, s0 + Math.round(0.03 * sr), N2), B2 = spectrum(x, s0 - N2 - Math.round(0.004 * sr), N2);
      let el = 0, ea = 0; for (let k = lo0; k <= hi1; k++) { const d = Math.max(0, A2[k] - 0.85 * B2[k]); ea += d; if (k <= lo1) el += d; }
      h.low = ea > 0 ? (el + 1e-6) / ea : 0;
      h.sd = strumDirNotes(x, sr, h.t, h.ch);
    });
    const refOf = {}; // referencia por compás: golpes en tiempo fuerte del mismo acorde
    for (let b = 0; b < o.bars; b++) { const v = hits.filter(h => h.b === b && (sub >= 4 ? h.k % 2 === 0 : h.k % sub === 0)).map(h => h.low).sort((p, q) => p - q); refOf[b] = v.length ? v[v.length >> 1] : 0; }
    for (const h of hits) {
      const pend = sub >= 4 ? (h.k % 2 === 0) : (h.k % sub === 0 || (sub === 3 && h.k % sub === 1));
      const ref = refOf[h.b]; const fLow = ref > 0 && h.low > 0 ? Math.log(h.low / ref) : 0;
      h.ac = +fLow.toFixed(2);
      // por defecto, el péndulo; solo cambia con pruebas claras en el sonido
      const mode = o.dirMode || (G.Listen && G.Listen.dirMode) || 'auto';
      let down = pend;
      if (mode === 'down') down = true;                                // «todo hacia abajo» (punk, metal, baladas lentas)
      else if (mode === 'auto') {
        if (pend && fLow < -1.1 && h.sd < -0.8) down = false;          // en tiempo fuerte pero sin graves y de agudo a grave → arriba
      }
      const strong = h.v / vmax > 0.42;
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
  // sentido del rasgueo: seguimos el «centro» (en semitonos) de la energía NUEVA durante el ataque.
  // Si sube, las cuerdas graves sonaron antes (↓); si baja, las agudas (↑). Devuelve ≈ −2,5…+2,5
  function strumDir(x, sr, t) {
    const N = 512, hop = Math.round(sr * 0.003); const a = Math.round((t - 0.012) * sr), z = Math.round((t + 0.075) * sr);
    const k0 = Math.max(1, Math.round(70 * N / sr)), k1 = Math.round(2200 * N / sr);
    let prev = spectrum(x, a - hop - N / 2, N); const pts = [];
    for (let s0 = a; s0 < z; s0 += hop) {
      const m = spectrum(x, s0 - N / 2, N); let w = 0, c = 0;
      for (let k = k0; k <= k1; k++) { const d = m[k] - prev[k]; if (d > 0) { w += d; c += d * 12 * Math.log2(k * sr / N / 110); } }
      prev = m; if (w > 1e-4) pts.push({ i: pts.length, c: c / w, w });
    }
    if (pts.length < 4) return 0;
    let sw = 0, st = 0, sc = 0; pts.forEach(p => { sw += p.w; st += p.w * p.i; sc += p.w * p.c; }); const mt = st / sw, mc = sc / sw;
    let num = 0, den = 0; pts.forEach(p => { num += p.w * (p.i - mt) * (p.c - mc); den += p.w * (p.i - mt) * (p.i - mt); });
    const slope = den > 0 ? num / den / (hop / sr * 1000) : 0; // semitonos por ms
    return Math.max(-2.5, Math.min(2.5, slope * 6));
  }

  // sentido del rasgueo con las notas del acorde: cuándo empieza a sonar cada cuerda (de grave a aguda).
  // Si las graves entran antes → ↓ (positivo); si las agudas → ↑ (negativo). ≈ ±1 por cada 2,5 ms por cuerda
  function goertzel(x, start, N, f, sr, w) { const k = 2 * Math.cos(2 * Math.PI * f / sr); let s1 = 0, s2 = 0; for (let i = 0; i < N; i++) { const j = start + i; const v = j >= 0 && j < x.length ? x[j] * w[i] : 0; const s0 = v + k * s1 - s2; s2 = s1; s1 = s0; } return Math.sqrt(Math.max(0, s1 * s1 + s2 * s2 - k * s1 * s2)); }
  function strumDirNotes(x, sr, t, ch) {
    if (!ch || !G.Armonia || !G.Armonia.V) return strumDir(x, sr, t);
    let fr; try { fr = G.Armonia.V.forChord(ch.root, ch.q)[0]; } catch (e) { return strumDir(x, sr, t); }
    const mids = []; fr.forEach((f, s2) => { if (f >= 0) mids.push(TUN[s2] + f); }); if (mids.length < 3) return strumDir(x, sr, t);
    const N = 1536, w = win(N), hop = Math.round(sr * 0.001); const a = Math.round((t - 0.05) * sr), z = Math.round((t + 0.12) * sr);
    const rises = [];
    mids.forEach((m, idx) => {
      // una nota cuya fundamental es armónico de otra más grave del acorde (octava, 12.ª, doble octava) no sirve para medir
      if (mids.some(o => o < m && [12, 19, 24, 28, 31].includes(m - o))) return;
      const f = hzOf(m); const env = [];
      for (let s0 = a; s0 < z; s0 += hop) env.push(goertzel(x, s0 - N / 2, N, f, sr, w));
      const B = 12; const base = Math.min(...env.slice(0, B)); let mx = -1, im = -1; for (let i = B; i < env.length; i++) if (env[i] > mx) { mx = env[i]; im = i; }
      if (!(mx > base * 1.5 && mx > 1e-3)) return; // esa cuerda no se ha vuelto a tocar
      for (let i = B; i <= im; i++) if (env[i] - base >= 0.5 * (mx - base)) { rises.push({ idx, r: i }); break; }
    });
    if (G.Listen && G.Listen._dbg) G.Listen._dbg.push(JSON.stringify(rises));
    if (rises.length < 2) return strumDir(x, sr, t);
    const mi = rises.reduce((q, p) => q + p.idx, 0) / rises.length, mr = rises.reduce((q, p) => q + p.r, 0) / rises.length;
    let num = 0, den = 0; rises.forEach(p => { num += (p.idx - mi) * (p.r - mr); den += (p.idx - mi) * (p.idx - mi); });
    const msPerString = den > 0 ? num / den * hop / sr * 1000 : 0;
    return Math.max(-2.5, Math.min(2.5, msPerString / 2.5));
  }

  // ───────── colocar notas en el mástil (posición cómoda) ─────────
  // pos: traste donde está la mano (0 = al aire, 3, 5, 7…); las notas se buscan en esa zona del mástil (4–5 trastes)
  function toFrets(midis, maxFret = 15, pos = null) {
    const away = p => pos == null || pos === 'auto' ? 0 : p.f === 0 ? (pos <= 2 ? 0 : 6) : p.f < pos ? (pos - p.f) * 1.6 : p.f > pos + 4 ? (p.f - pos - 4) * 1.6 : 0;
    const cand = m => { const c = []; for (let s = 0; s < 6; s++) { const f = m - TUN[s]; if (f >= 0 && f <= maxFret) c.push({ s, f }); } return c.length ? c : [{ s: 5, f: Math.max(0, m - 64) }]; };
    const C = midis.map(cand); if (!C.length) return [];
    let cost = C[0].map(p => (pos == null || pos === 'auto' ? p.f * 0.15 : 0) + away(p)), back = [];
    for (let i = 1; i < C.length; i++) {
      const nc = [], bk = [];
      C[i].forEach(p => { let b = 1e9, bi = 0; C[i - 1].forEach((q, j) => { const hand = (x) => x.f === 0 ? null : x.f; const hp = hand(p), hq = hand(q); const d = hp == null || hq == null ? 0.5 : Math.abs(hp - hq); const v = cost[j] + d + (d > 4 ? (d - 4) * 2 : 0) + (pos == null || pos === 'auto' ? p.f * 0.08 : 0) + away(p) + (p.s === q.s && p.f !== q.f ? 0.3 : 0); if (v < b) { b = v; bi = j; } }); nc.push(b); bk.push(bi); });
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


  // guarda la toma tal como llegó del micrófono (para revisar qué oyó Armonía)
  function saveTake(x, sr, name) {
    const n = x.length; const dv = new DataView(new ArrayBuffer(44 + n * 2)); const w = (o, t) => { for (let i = 0; i < t.length; i++) dv.setUint8(o + i, t.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
    G.UI.download(new Blob([dv], { type: 'audio/wav' }), (name || 'Toma-Armonia') + '.wav');
  }

  // quita el silencio del principio: todo se adelanta para que la primera nota caiga en el tiempo 1
  function alignStart(ns) {
    const t0 = Math.min(...ns.map(n => n.t)); if (!(t0 > 0.02)) return ns;
    ns.forEach(n => { n.t = Math.max(0, n.t - t0); }); return ns;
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
      const board = o.board ? o.board() : null; // mástil con la escala, visible antes y mientras grabas
      const setup = () => {
        opts.innerHTML = '';
        opts.append(...[
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Compases a grabar'), chips((o.barsOpts || [1, 2, 4, 8]).map(String), (o.barsOpts || [1, 2, 4, 8]).indexOf(bars), i => bars = (o.barsOpts || [1, 2, 4, 8])[i])),
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Tempo'), h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { o.bpm = Math.max(40, o.bpm - 5); bpmLbl.textContent = o.bpm; } }, '−'), bpmLbl, h('span', { class: 'small muted' }, 'BPM'), h('button', { class: 'btn sm', onclick: () => { o.bpm = Math.min(220, o.bpm + 5); bpmLbl.textContent = o.bpm; } }, '+'))),
          o.melody ? h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Cómo vas a tocar'), seg(['Nota a nota (melodía, lick)', 'Dejando sonar (arpegio)'], G.Listen.melodyMode === 'poly' ? 1 : 0, i => { G.Listen.melodyMode = i ? 'poly' : 'mono'; try { localStorage.setItem('armonia.melMode', G.Listen.melodyMode); } catch (e) { /* */ } }), h('small', { class: 'muted' }, 'Nota a nota también reconoce ligados, slides, bends y vibrato.')) : null,
          (o.melody || o.arp) ? h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Empieza a escribir'), seg(['En la primera nota que toques', 'Respetando los silencios (con metrónomo)'], G.Listen.startMode === 'keep' ? 1 : 0, i => { G.Listen.startMode = i ? 'keep' : 'first'; if (i) G.Listen.clickDuring = true; try { localStorage.setItem('armonia.startMode', G.Listen.startMode); } catch (e) { /* */ } setup(); }), h('small', { class: 'muted' }, G.Listen.startMode === 'keep' ? 'Lo que suene se coloca en su tiempo, también los silencios del principio: sigue la claqueta (mejor con auriculares).' : 'No se escribe el silencio antes de tu primera nota: empieza cuando quieras.')) : null,
          o.strum ? h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Sentido del rasgueo'), seg(['Automático', 'Todo hacia abajo', 'Alterno (↓↑)'], ['auto', 'down', 'pend'].indexOf(G.Listen.dirMode || 'auto'), i => { G.Listen.dirMode = ['auto', 'down', 'pend'][i]; try { localStorage.setItem('armonia.dirMode', G.Listen.dirMode); } catch (e) { /* */ } })) : null,
          h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Filtro de ruido'), seg(['Suave', 'Normal', 'Fuerte'], G.Listen.filter, i => { G.Listen.filter = i; try { localStorage.setItem('armonia.micFilter', String(i)); } catch (e) { /* */ } }), h('small', { class: 'muted' }, 'Si salen notas que no has tocado, usa «Fuerte»; si faltan notas, «Suave».')),
          h('div', { class: 'col' }, toggle('Claqueta de entrada (1 compás)', countIn, x => countIn = x), toggle('Claqueta mientras toco (con auriculares)', G.Listen.clickDuring, x => G.Listen.clickDuring = x)),
          o.extra ? o.extra() : null].filter(Boolean));
      };
      const run = async () => {
        body.innerHTML = ''; recBtn.disabled = true; opts.style.display = 'none'; sig.stop = false;
        const stopBtn = h('button', { class: 'btn danger', onclick: () => { sig.stop = true; } }, '■ Parar');
        body.append(h('div', { class: 'rec-live' }, big, msg, meter, stopBtn));
        const beatSec = (o.beatSec ? o.beatSec(o.bpm) : 60 / o.bpm); const fromFirst = (o.melody || o.arp) && G.Listen.startMode !== 'keep';
        const secs = (bars + (fromFirst ? 1 : 0)) * o.beats * beatSec; // margen de un compás por si empiezas tarde
        try {
          const r = await record({ seconds: secs, bpm: 60 / beatSec, countIn: countIn ? o.beats : 0, signal: sig, onT0: o.onT0,
            onLevel: v => { const w = Math.min(100, v * 400); meter.firstChild.style.width = w + '%'; meter.classList.toggle('low', w > 0 && w < 6); meter.classList.toggle('hot', v > 0.5); },
            onBeat: k => { if (k < 0) { big.textContent = String(o.beats + k + 1); msg.textContent = 'Prepárate…'; big.classList.add('count'); } else { big.classList.remove('count'); big.textContent = '🎸'; msg.textContent = fromFirst && k < o.beats ? '¡Toca cuando quieras! Se escribe desde tu primera nota' : '¡Toca! Compás ' + Math.min(bars, Math.floor(k / o.beats) + 1) + ' de ' + bars; } } });
          big.textContent = '⏳'; msg.textContent = 'Escuchando lo que has tocado…'; stopBtn.remove();
          await new Promise(res => setTimeout(res, 30));
          let peak = 0; for (let i = 0; i < r.x.length; i += 16) peak = Math.max(peak, Math.abs(r.x[i]));
          if (peak < 0.01) { body.innerHTML = ''; body.append(h('div', { class: 'hint' }, 'No se ha oído nada. Acerca la guitarra al micrófono (o sube su volumen) y vuelve a probar.')); recBtn.disabled = false; opts.style.display = ''; return; }
          const playedBars = Math.max(1, Math.min(bars, Math.round(r.x.length / r.sr / (o.beats * beatSec))));
          const res = o.analyse(r.x, r.sr, { bpm: 60 / beatSec, beatSec, beats: o.beats, bars: playedBars, t0: 0 });
          if (fromFirst && res && res.ns && res.ns.length) alignStart(res.ns); // la primera nota que tocas cae en el primer tiempo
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
      b.append(header(o.title, o.sub, () => { sig.stop = true; close(); }), board ? h('div', { class: 'rec-board' }, h('div', { class: 'lbl' }, o.boardTitle || 'Escala en el mástil'), board) : null, opts, body, h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: () => { sig.stop = true; close(); } }, 'Cerrar'), recBtn));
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
  function notesToCols(ns, q, grid, barQ, totalBars, pos = null) {
    const slots = Math.round(totalBars * barQ / grid); const at = Array.from({ length: slots }, () => []);
    const tk = [], dk = []; ns.forEach(n => { const k = Math.round(n.t / q / grid); if (k >= 0 && k < slots && n.dur > 0) dk[k] = Math.max(dk[k] || 0, n.dur); if (k >= 0 && k < slots && !at[k].includes(n.midi)) { at[k].push(n.midi); if (n.tech && Object.keys(n.tech).length && (!tk[k] || n.midi >= tk[k].m)) tk[k] = { m: n.midi, t: n.tech }; } });
    // trastes: melodía por la nota más aguda de cada casilla
    const seq = [], ks = []; at.forEach((a, k) => { if (a.length) { seq.push(Math.max(...a)); ks.push(k); } });
    const pos2 = pos == null ? (G.Listen ? G.Listen.position : null) : pos;
    const ps = toFrets(seq, 15, pos2 == null || pos2 === 'auto' ? null : +pos2); let pi = 0;
    // ligados y slides se tocan en la misma cuerda que la nota anterior (si cabe en el mástil)
    // un bend o un vibrato no se puede hacer al aire: se busca la cuerda pisada más cercana a la posición anterior
    for (let j = 0; j < ps.length; j++) { const tt = tk[ks[j]] && tk[ks[j]].t; if (!tt || !(tt.b || tt.br || tt.v) || ps[j].f > 0) continue; const ref = j ? ps[j - 1].f : 5; let best = null; for (let s2 = 0; s2 < 6; s2++) { const f = seq[j] - TUN[s2]; if (f < 1 || f > 20) continue; if (!best || Math.abs(f - ref) < Math.abs(best.f - ref)) best = { s: s2, f }; } if (best) ps[j] = best; }
    for (let j = 1; j < ps.length; j++) { const tt = tk[ks[j]] && tk[ks[j]].t; if (!tt || !(tt.h || tt.sl)) continue; const pv = ps[j - 1]; const f = seq[j] - TUN[pv.s]; if (f >= 0 && f <= 22 && pv.s !== ps[j].s) ps[j] = { s: pv.s, f }; }
    const DUR = [[4, 1, false], [3, 2, true], [2, 2, false], [1.5, 4, true], [1, 4, false], [0.75, 8, true], [0.5, 8, false], [0.375, 16, true], [0.25, 16, false], [0.125, 32, false]];
    const split = L => { const out = []; let r = L; while (r > 0.06) { const d = DUR.find(x => x[0] <= r + 1e-6) || DUR[DUR.length - 1]; out.push({ d: d[1], dot: d[2] }); r -= d[0]; } return out; };
    const cols = [];
    for (let k = 0; k < slots;) {
      let e = k + 1; while (e < slots && !at[e].length && Math.floor(e * grid / barQ + 1e-9) === Math.floor(k * grid / barQ + 1e-9)) e++;
      // la nota dura lo que sonó en la guitarra (ajustado a la rejilla); el resto hasta la siguiente es silencio
      const span = e - k; const held = at[k].length && dk[k] ? Math.max(1, Math.min(span, Math.round(dk[k] / q / grid))) : span;
      const parts = split(held * grid); const rests = held < span ? split((span - held) * grid) : [];
      let notes = [];
      if (at[k].length) {
        const top = ps[pi++]; const used = new Set([top.s]); notes = [{ s: top.s, f: top.f, t: tk[k] ? Object.assign({}, tk[k].t) : {} }];
        at[k].filter(m => m !== TUN[top.s] + top.f).sort((a, b) => b - a).forEach(m => { let best = null; for (let s = 0; s < 6; s++) { const f = m - TUN[s]; if (f < 0 || f > 20 || used.has(s)) continue; if (!best || Math.abs(f - top.f) < Math.abs(best.f - top.f)) best = { s, f }; } if (best) { used.add(best.s); notes.push({ s: best.s, f: best.f, t: {} }); } });
      }
      parts.forEach((p, i) => cols.push({ d: p.d, dot: p.dot, tri: false, notes: i === 0 ? notes : [] }));
      rests.forEach(p => cols.push({ d: p.d, dot: p.dot, tri: false, notes: [] }));
      k = e;
    }
    return cols;
  }

  G.Listen = { position: (() => { try { const v = localStorage.getItem('armonia.pos'); return v == null || v === 'auto' ? 'auto' : +v; } catch (e) { return 'auto'; } })(), saveTake, alignStart, startMode: (() => { try { return localStorage.getItem('armonia.startMode') || 'first'; } catch (e) { return 'first'; } })(), melodyMono, melodyMode: (() => { try { return localStorage.getItem('armonia.melMode') || 'mono'; } catch (e) { return 'mono'; } })(), _sd: (...a) => strumDir(...a), _sn: (...a) => strumDirNotes(...a), recDialog, listenChord, notesToCols, fft, onsets, notes, chordOf, matchChord, progression, toFrets, record, strumDir, chroma, latency: 0.03, clickDuring: false, QUALS, dirMode: (() => { try { return localStorage.getItem('armonia.dirMode') || 'auto'; } catch (e) { return 'auto'; } })(), filter: (() => { try { const v = +localStorage.getItem('armonia.micFilter'); return v >= 0 && v <= 2 && localStorage.getItem('armonia.micFilter') != null ? v : 1; } catch (e) { return 1; } })() };
})(window);

/* Armonía · guitarra MIDI (Fishman TriplePlay y similares).
   La TriplePlay manda cada cuerda por su propio canal MIDI (modo mono), así que sabemos la cuerda y el traste exactos.
   Con otros aparatos MIDI (teclado, convertidor) se elige la posición en el mástil.
   Funciona en el PC (Electron/Chrome con Web MIDI). La WebView de Android no tiene MIDI. */
(function (G) {
  'use strict';
  const KEY = 'armonia.midi';
  const def = { input: 'all', mode: 'canales', order: 'aguda', first: 1, sound: true };
  let cfg = def; try { cfg = Object.assign({}, def, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* sin almacenamiento */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* nada */ } };

  let access = null; const listeners = new Set(); const held = new Map(); let lastActivity = 0;
  const supported = () => typeof navigator !== 'undefined' && !!navigator.requestMIDIAccess;

  async function start() {
    if (!supported()) throw new Error('nomidi');
    if (!access) {
      access = await navigator.requestMIDIAccess({ sysex: false });
      access.onstatechange = () => { bind(); emit({ type: 'devices' }); };
    }
    bind(); return inputs();
  }
  function inputs() { return access ? [...access.inputs.values()].map(i => ({ id: i.id, name: i.name || 'MIDI', man: i.manufacturer || '', state: i.state })) : []; }
  function bind() {
    if (!access) return;
    for (const inp of access.inputs.values()) inp.onmidimessage = (cfg.input === 'all' || cfg.input === inp.id) ? onMsg : null;
  }
  function onMsg(ev) {
    const [st, d1, d2] = ev.data; const type = st & 0xf0; const ch = (st & 0x0f) + 1; lastActivity = performance.now();
    if (type === 0x90 && d2 > 0) { const n = { type: 'on', ch, midi: d1, vel: d2, t: ev.timeStamp || performance.now() }; Object.assign(n, place(ch, d1)); held.set(ch + ':' + d1, n); emit(n); }
    else if (type === 0x80 || (type === 0x90 && d2 === 0)) { const k = ch + ':' + d1; const n = held.get(k); held.delete(k); emit({ type: 'off', ch, midi: d1, t: ev.timeStamp || performance.now(), on: n }); }
  }
  // cuerda (0 = 6ª, la más grave) y traste
  let lastPos = null;
  function place(ch, midi) {
    const tun = (G.ArmoniaMidiTuning && G.ArmoniaMidiTuning()) || [40, 45, 50, 55, 59, 64];
    if (cfg.mode === 'canales') {
      const k = ch - (cfg.first || 1);
      if (k >= 0 && k < tun.length) { const s = cfg.order === 'aguda' ? tun.length - 1 - k : k; const f = midi - tun[s]; if (f >= 0 && f <= 24) { lastPos = { s, f }; return { s, f }; } }
    }
    // por nota: la posición más cercana a la última (o la más baja del mástil)
    let best = null;
    for (let s = 0; s < tun.length; s++) { const f = midi - tun[s]; if (f < 0 || f > 22) continue; const cost = lastPos ? Math.abs(f - lastPos.f) + Math.abs(s - lastPos.s) * 0.6 : f; if (!best || cost < best.c) best = { s, f, c: cost }; }
    if (best) { lastPos = { s: best.s, f: best.f }; return { s: best.s, f: best.f }; }
    return { s: null, f: null };
  }
  function on(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function emit(e) { for (const f of listeners) try { f(e); } catch (err) { console.error(err); } }

  // notas grabadas en tiempo real → columnas de tablatura (cuerda y traste exactos)
  const DUR = [[4, 1, false], [3, 2, true], [2, 2, false], [1.5, 4, true], [1, 4, false], [0.75, 8, true], [0.5, 8, false], [0.375, 16, true], [0.25, 16, false], [0.125, 32, false]];
  const split = L => { const out = []; let r = L; while (r > 0.06) { const d = DUR.find(x => x[0] <= r + 1e-6) || DUR[DUR.length - 1]; out.push({ d: d[1], dot: d[2] }); r -= d[0]; } return out; };
  function eventsToCols(evs, q, grid, barQ, totalBars) {
    const slots = Math.max(1, Math.round(totalBars * barQ / grid)); const at = Array.from({ length: slots }, () => []); const dk = [];
    for (const n of evs) { const k = Math.round(n.t / q / grid); if (k < 0 || k >= slots || n.s == null) continue; if (!at[k].some(x => x.s === n.s)) at[k].push({ s: n.s, f: n.f, t: {} }); dk[k] = Math.max(dk[k] || 0, n.dur || 0); }
    const cols = [];
    for (let k = 0; k < slots;) {
      let e = k + 1; while (e < slots && !at[e].length && Math.floor(e * grid / barQ + 1e-9) === Math.floor(k * grid / barQ + 1e-9)) e++;
      const span = e - k; const hold = at[k].length && dk[k] ? Math.max(1, Math.min(span, Math.round(dk[k] / q / grid))) : span;
      split(hold * grid).forEach((p, i) => cols.push({ d: p.d, dot: p.dot, tri: false, notes: i === 0 ? at[k] : [] }));
      if (hold < span) split((span - hold) * grid).forEach(p => cols.push({ d: p.d, dot: p.dot, tri: false, notes: [] }));
      k = e;
    }
    return cols;
  }

  G.MidiIn = { supported, start, inputs, on, cfg: () => cfg, set: o => { Object.assign(cfg, o); save(); bind(); }, eventsToCols, active: () => performance.now() - lastActivity < 4000, resetPos: () => { lastPos = null; } };
})(window);

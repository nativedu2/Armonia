// Editor de tablatura (arpegios, frases, licks y armonías con técnicas) y editor de rasgueos.
'use strict';
(function (G) {
  const { T, V, Rhythm, L, P } = G.Armonia;
  const { h, icon, toast, modal, header, confirmBox, promptBox, menu, menuAt, chips, seg, toggle, range, bpmCtl, chordDiagram, Fretboard, ivColor, IV_LABEL, ORIGIN_COLORS } = G.UI;
  const { qualityPicker, lickPicker, itemFor, soundChord, rhythmPicker, chordChooser } = G.Shared;
  const LREL = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6];
  const absChord = (root, q, kn) => { const rel = T.mod12(root - T.pcOf(kn)); return new T.Chord(rel, LREL[rel], q, -1); };
  const romanOf = (nc, kn) => absChord(nc.root, nc.q, kn).roman().replace(/♭/g, 'b').replace(/♯/g, '#').replace('(maj7)', 'maj7');
  // elegir un acorde absoluto {root, q} tocando
  const chooseAbs = (o, onPick) => chordChooser({ key: o.kn, mode: o.mode || 0, title: o.title, current: o.cur ? absChord(o.cur.root, o.cur.q, o.kn) : null, actions: o.actions, okLabel: o.okLabel },
    c => onPick({ root: c.rootPc(o.kn), q: c.q, shape: 0 }));
  const Audio = G.ArmoniaAudio; const App = G.App; const S = App.S;
  // afinación de la tablatura actual: guitarra (la afinación elegida en Armonía) o bajo de 4/5 cuerdas
  const NOTE_N = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  const curTun = () => { const t = S.tab; const B = G.Armonia.V.BASS; return (t && B && B[t.inst]) || G.Armonia.V.STD; };
  const TUN = new Proxy([], { get: (o, k) => { const a = curTun(); return k === 'length' ? a.length : typeof k === 'string' && /^\d+$/.test(k) ? a[+k] : Reflect.get(a, k); } });
  const isBass = () => !!(S.tab && /^bass/.test(S.tab.inst || ''));
  const SNAME = new Proxy([], { get: (o, k) => { const a = curTun(); if (k === 'length') return a.length; if (typeof k === 'string' && /^\d+$/.test(k)) { const n = NOTE_N[a[+k] % 12]; return +k === a.length - 1 && !isBass() ? n.toLowerCase() : n; } return undefined; } });
  const uid = () => Math.random().toString(36).slice(2, 10);
  // casillas para borrar varios a la vez en una biblioteca
  const multiDel = (arr, label, repaint) => {
    const sel = new Set(); const btn = h('button', { class: 'btn sm danger', disabled: true }, '🗑 Borrar seleccionados');
    const upd = () => { btn.disabled = !sel.size; btn.textContent = '🗑 Borrar seleccionados' + (sel.size ? ' (' + sel.size + ')' : ''); };
    const all = h('input', { type: 'checkbox', title: 'Seleccionar todo', onchange: e => { sel.clear(); if (e.target.checked) arr.forEach(x => sel.add(x.id)); boxes.forEach(([id, cb]) => cb.checked = sel.has(id)); upd(); } });
    const boxes = [];
    btn.onclick = () => confirmBox('Borrar ' + sel.size, '¿Borrar ' + sel.size + (sel.size === 1 ? ' elemento' : ' elementos') + ' de ' + label + '? No se puede deshacer.', 'Borrar', () => { for (let i = arr.length - 1; i >= 0; i--) if (sel.has(arr[i].id)) arr.splice(i, 1); App.save(); repaint(); }, true);
    const box = it => { if (!it.id) it.id = uid(); const cb = h('input', { type: 'checkbox', checked: sel.has(it.id), onchange: e => { if (e.target.checked) sel.add(it.id); else sel.delete(it.id); upd(); } }); boxes.push([it.id, cb]); return cb; };
    const bar = arr.length ? h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', margin: '6px 0' } }, h('label', { class: 'row small', style: { gap: '6px', alignItems: 'center', cursor: 'pointer' } }, all, 'Seleccionar todo'), btn) : '';
    return { bar, box };
  };
  const libOf = key => { S.lib = S.lib || {}; return (S.lib[key] = S.lib[key] || []); }; // Mis bajos, guitarras, baterías, acordes y arpegios
  const isMobile = () => matchMedia('(max-width: 760px)').matches;

  // ───────── modelo ─────────
  // tab = { id, name, key, scale, bpm, beats, unit, cols: [{ d, dot, tri, notes:[{s,f,t:{}}], chord?, strum? }] }
  const DURS = [[1, '𝅝', 'Redonda'], [2, '𝅗𝅥', 'Blanca'], [4, '♩', 'Negra'], [8, '♪', 'Corchea'], [16, '♬', 'Semicorchea'], [32, '𝅘𝅥𝅯', 'Fusa']];
  const METERS = [[4, 4], [3, 4], [2, 4], [5, 4], [6, 8], [12, 8], [7, 8]];
  const TECHS = [
    ['h', 'H/P', 'Ligado: hammer-on si sube, pull-off si baja (respecto a la nota anterior en la misma cuerda)'],
    ['sl', 'Slide', 'Deslizar desde la nota anterior'],
    ['b05', 'Bend ½', 'Estirar medio tono'], ['b1', 'Bend 1', 'Estirar un tono'], ['b15', 'Bend 1½', 'Estirar tono y medio'], ['b2', 'Bend 2', 'Estirar dos tonos'],
    ['br', 'Bend y soltar', 'Estirar un tono y volver'], ['pb', 'Pre-bend', 'Nota ya estirada (un tono)'], ['pr', 'Soltar', 'Pre-bend de un tono que se suelta'],
    ['v', 'Vibrato', 'Vibrato'], ['pm', 'P.M.', 'Palm mute: apagado con la palma'], ['x', 'Muerta', 'Nota muerta (golpe percutido)'],
    ['harm', 'Armónico', 'Armónico natural (traste 12, 7, 5…)'], ['tap', 'Tapping', 'Nota con la mano derecha'], ['lr', 'Dejar sonar', 'La nota sigue sonando'],
    ['acc', 'Acento >', 'Más fuerte'], ['gh', '(Fantasma)', 'Nota muy suave']
  ];
  const newTab = () => ({ id: uid(), name: G.I18n.t('Mi frase'), key: 9, scale: 'Pentatónica menor', bpm: 90, beats: 4, unit: 4, cols: [mkCol(4)], created: Date.now() });
  const mkCol = d => ({ d, dot: false, tri: false, notes: [] });
  const qLen = c => (4 / c.d) * (c.dot ? 1.5 : 1) * (c.tri ? 2 / 3 : 1);           // en negras
  const barLen = tab => tab.beats * (4 / tab.unit);
  const midiOf = n => TUN[n.s] + n.f + (n.t && n.t.harm ? (n.f === 12 ? 0 : n.f === 7 ? 12 : n.f === 5 ? 24 : n.f === 4 || n.f === 9 ? 19 : 12) : 0);
  function bars(tab) {
    const out = []; let cur = { start: 0, cols: [] }, acc = 0; const L0 = barLen(tab);
    tab.cols.forEach((c, i) => { cur.cols.push(i); acc += qLen(c); if (acc >= L0 - 1e-6) { out.push(cur); cur = { start: i + 1, cols: [] }; acc = 0; } });
    if (cur.cols.length) { cur.open = true; out.push(cur); }
    return out;
  }
  function scaleOf(tab) { return T.SCALES.find(s => s.name === tab.scale) || T.SCALES[0]; }

  // ───────── sonido de la tablatura ─────────
  function tabEvents(tab, from, to, t0, sr) {
    const ev = [], marks = []; const q = 60 / tab.bpm; let t = 0; const lastOn = {};
    const cols = tab.cols; const times = [];
    for (let i = 0; i < cols.length; i++) { times.push(t); t += qLen(cols[i]) * q; }
    const total = t;
    for (let i = from; i < Math.min(to, cols.length); i++) {
      const c = cols[i]; const ts = times[i] - (times[from] || 0); const len = qLen(c) * q; const f0 = t0 + Math.round(ts * sr);
      const sorted = [...c.notes].sort((a, b) => a.s - b.s);
      const strum = c.strum; const n = sorted.length;
      sorted.forEach((nt, k) => {
        const tt = nt.t || {}; let midi = midiOf(nt);
        // fin natural: hasta la siguiente nota en la misma cuerda
        let end = len;
        for (let j = i + 1, acc = len; j < cols.length; j++) { if (cols[j].notes.some(m => m.s === nt.s)) { end = acc; break; } acc += qLen(cols[j]) * q; if (j === cols.length - 1) end = acc; }
        if (i === cols.length - 1) end = Math.max(len, 1.2);
        let off = 0; if (strum) off = (strum === 'U' || strum === 'u' ? n - 1 - k : k) * 0.014;
        if (tab._bassTrack) midi -= 12;
        const e = { k: tab._bassTrack || isBass() ? 'bass' : 'gtr', midi, f: f0 + Math.round(off * sr), g: 0.85, d: tt.lr ? 0 : Math.min(4, end + 0.04), p: -0.3 + nt.s * 0.12 };
        if (strum === 'd' || strum === 'u') e.g = 0.55;
        if (tt.acc) e.g = 1.1; if (tt.gh) e.g = 0.32;
        if (tt.pm) { e.d = Math.min(e.d || 1, 0.16); e.g *= 0.95; }
        if (tt.x) { e.d = 0.045; e.g = 0.4; ev.push({ k: 'drum', i: 3, f: e.f, g: 0.5 }); }
        if (tt.harm) { e.g *= 0.7; e.d = tt.lr ? 0 : Math.max(e.d, 1.6); }
        const prev = lastOn[nt.s];
        if (tt.h || tt.tap) { e.hpos = true; e.g *= tt.tap ? 0.9 : 0.75; }
        if (tt.sl && prev) { const dlt = Math.max(-12, Math.min(12, prev - midi)); if (dlt) e.bend = { from: dlt, to: 0, start: 0, len: Math.min(0.12, len * 0.6) }; }
        const bl = Math.min(0.28, Math.max(0.08, len * 0.55));
        if (tt.b) e.bend = { from: 0, to: tt.b * 2, start: Math.min(0.06, len * 0.2), len: bl };
        if (tt.br) e.bend = { from: 0, to: 2, start: Math.min(0.05, len * 0.15), len: bl * 0.8, hold: Math.min(0.2, len * 0.3) };
        if (tt.pb) e.bend = { from: 2, to: 2, start: 0, len: 0.001 };
        if (tt.pr) e.bend = { from: 2, to: 0, start: Math.min(0.08, len * 0.3), len: bl };
        if (tt.v) e.vib = 0.36;
        ev.push(e); marks.push({ f: e.f, s: nt.s, fr: nt.f, col: i });
        lastOn[nt.s] = midi + (tt.b ? tt.b * 2 : tt.pb ? 2 : 0);
      });
      if (!sorted.length) for (const s in lastOn) delete lastOn[s];
    }
    return { ev, marks, times, total, dur: total - (times[from] || 0) };
  }
  // ───────── pistas de la tablatura: guitarra (la frase), acordes, bajo y batería ─────────
  const TRK = ['gtr', 'chords', 'bass', 'drums'];
  function tracksOf(tab) {
    const t = tab.tracks || (tab.tracks = {});
    t.edit = t.edit || 'gtr';
    t.mix = t.mix || {}; for (const k of TRK) t.mix[k] = Object.assign({ m: false, s: false, v: 1 }, t.mix[k] || {});
    return t;
  }
  function audible(tab, k) { const mx = tracksOf(tab).mix; if (mx[k].m) return false; const anySolo = TRK.some(x => mx[x].s); return anySolo ? mx[k].s : true; }
  const figFor = q => { for (const d of [1, 2, 4, 8, 16, 32]) for (const dot of [false, true]) for (const tri of [false, true]) { if (dot && tri) continue; if (Math.abs((4 / d) * (dot ? 1.5 : 1) * (tri ? 2 / 3 : 1) - q) < 1e-6) return { d, dot, tri }; } return null; };
  // trocea una duración (en negras) en figuras que se puedan escribir
  function splitFig(q, tri) {
    const out = []; let rem = q; let guard = 0;
    while (rem > 1e-6 && guard++ < 64) {
      let best = null;
      for (const d of [1, 2, 4, 8, 16, 32]) for (const dot of [false, true]) { const qq = (4 / d) * (dot ? 1.5 : 1) * (tri ? 2 / 3 : 1); if (qq <= rem + 1e-6 && (!best || qq > best.q)) best = { d, dot, tri: !!tri, q: qq }; }
      if (!best) break; out.push(best); rem -= best.q;
    }
    return out;
  }
  // ritmo de cada compás de la tablatura: el de la canción si está unida a ella; si no, el de los acordes de fondo
  function barRhythm(tab, bi) {
    const lk = tab.link && tab.link.bars && tab.link.bars[bi]; const song = S.song;
    if (lk && song) { const sec = song.sections.find(x => x.id === lk.sec); const bar = sec && sec.bars[lk.bi]; if (sec) return (bar && bar.c.length && bar.rhythm && Rhythm.find(bar.rhythm)) || Rhythm.find(sec.rhythm) || Rhythm.forStyle(song.style)[0]; }
    return (tab.backing && Rhythm.find(tab.backing.rhythm)) || Rhythm.BASICS[1] || Rhythm.BASICS[0];
  }
  function nBarsOf(tab) {
    const t = tracksOf(tab); let n = bars(tab).length;
    if (tab.backing && tab.backing.chords) n = Math.max(n, tab.backing.chords.length);
    if (t.drums) n = Math.max(n, t.drums.bars.length);
    const other = t.edit === 'bass' ? t.gtrSave : t.bass; if (other) n = Math.max(n, Math.ceil(other.cols.reduce((a, c) => a + qLen(c), 0) / barLen(tab) - 1e-6));
    return Math.max(1, n);
  }
  // bajo por defecto: el que tocaría Armonía con el ritmo, escrito en tablatura de bajo (4 cuerdas)
  function genBass(tab) {
    const tun = curTun().slice(0, 4); const BL = barLen(tab); const cols = []; // se escribe en la tablatura de guitarra (suena una octava abajo)
    const chords = tab.backing && tab.backing.chords && tab.backing.chords.length ? tab.backing.chords : null;
    const nb = Math.max(1, chords ? chords.length : bars(tab).length);
    for (let bi = 0; bi < nb; bi++) {
      const ch = chords ? chords[bi % chords.length] : null; const r = barRhythm(tab, bi);
      const cells = new Array(r.steps).fill(0);
      if (ch) {
        const fr = V.forChord(ch.root, ch.q); const frets = fr[Math.min(ch.shape || 0, fr.length - 1)]; const it = { frets, rootPc: ch.root, q: ch.q };
        const nch = chords[(bi + 1) % chords.length]; const nit = nch ? { frets: V.forChord(nch.root, nch.q)[0], rootPc: nch.root, q: nch.q } : it;
        for (let k = 0; k < r.steps; k++) { const bn = P.bassNote(r.bass.charAt(k), Math.trunc(k * r.beats / r.steps), it, nit); if (bn > 0) cells[k] = bn; }
      }
      const stepQ = BL / r.steps; const tri = !figFor(stepQ) || figFor(stepQ).tri;
      let k = 0;
      while (k < r.steps) {
        let e = k + 1; while (e < r.steps && !cells[e]) e++;
        const figs = splitFig((e - k) * stepQ, tri && !figFor((e - k) * stepQ) ? true : (figFor(stepQ) || {}).tri);
        figs.forEach((f, j) => {
          const c = mkCol(f.d); c.dot = f.dot; c.tri = f.tri;
          if (j === 0 && cells[k]) { let m = cells[k] + 12; while (m < tun[0]) m += 12; while (m > tun[tun.length - 1] + 12) m -= 12; let best = null; tun.forEach((o, si) => { const f2 = m - o; if (f2 >= 0 && f2 <= 15 && (!best || f2 < best.f)) best = { s: si, f: f2 }; }); if (best) c.notes.push(best); }
          cols.push(c);
        });
        k = e;
      }
    }
    return cols.length ? cols : [mkCol(4)];
  }
  // batería por defecto: la del ritmo de cada compás
  function genDrums(tab) {
    const out = [];
    for (let bi = 0; bi < nBarsOf(tab); bi++) { const r = barRhythm(tab, bi); out.push({ steps: r.steps, sw: r.swing || 0, k: r.kick || '-'.repeat(r.steps), s: r.snare || '-'.repeat(r.steps), h: r.hat || '-'.repeat(r.steps) }); }
    return { bars: out };
  }
  // notas de otra pista melódica (con su afinación), a partir de un momento dado
  function eventsOfCols(tab, cols, inst, fromSec, t0, sr, asBass) {
    const sv = { cols: tab.cols, inst: tab.inst, b: tab._bassTrack };
    try {
      tab.cols = cols; tab.inst = inst; tab._bassTrack = !!asBass; const q = 60 / tab.bpm; let t = 0; let from = cols.length;
      for (let i = 0; i < cols.length; i++) { if (t >= fromSec - 1e-6) { from = i; break; } t += qLen(cols[i]) * q; }
      if (from >= cols.length) return { ev: [], end: 0 };
      const r = tabEvents(tab, from, cols.length, t0 + Math.round((t - fromSec) * sr), sr);
      return { ev: r.ev, end: t - fromSec + r.dur };
    } finally { tab.cols = sv.cols; tab.inst = sv.inst; if (sv.b) tab._bassTrack = sv.b; else delete tab._bassTrack; }
  }
  function drumEvents(tab, fromSec, t0, sr, gain) {
    const t = tracksOf(tab); const ev = []; const BL = barLen(tab) * 60 / tab.bpm; if (!t.drums) return ev;
    t.drums.bars.forEach((b, bi) => {
      const d = BL / b.steps;
      for (let k = 0; k < b.steps; k++) {
        let ts = bi * BL + k * d; if (b.sw > 0 && k % 2 === 1) ts += b.sw * d; if (ts < fromSec - 1e-6) continue;
        const f = t0 + Math.round((ts - fromSec) * sr);
        const kk = b.k.charAt(k), sn = b.s.charAt(k), hh = b.h.charAt(k);
        if (kk && kk !== '-') ev.push({ k: 'drum', i: 0, f, g: (kk === 'K' ? 1 : 0.55) * gain });
        if (sn && sn !== '-') ev.push({ k: 'drum', i: 1, f, g: (sn === 'S' ? 1 : 0.5) * gain });
        if (hh && hh !== '-') ev.push({ k: 'drum', i: 2, f, g: (hh === 'H' ? 1 : 0.55) * gain });
      }
    });
    return ev;
  }

  class TabPlayer {
    constructor(cb) { this.cb = cb || {}; this.timers = []; this.playing = false; }
    start(tab, from, loop, metro) {
      this.stop(true); Audio.resume(); this.playing = true; this.tab = tab; this.from = from || 0; this.loop = loop; this.metro = metro; this.next = Audio.frame() + Math.round(0.15 * Audio.sr()); this.round();
    }
    round() {
      if (!this.playing) return;
      const tab = this.tab, sr = Audio.sr(); const TR = tracksOf(tab); const MX = TR.mix;
      if (TR.edit === 'bass') tab._bassTrack = true; const r0 = tabEvents(tab, this.from, tab.cols.length, this.next, sr); delete tab._bassTrack; const { marks, times } = r0; let dur = r0.dur;
      const curK = TR.edit === 'bass' ? 'bass' : 'gtr'; const fromSec = times[this.from] || 0;
      const ev = audible(tab, curK) ? r0.ev.map(e => (e.g != null ? Object.assign(e, { g: e.g * MX[curK].v }) : e)) : [];
      // la otra pista melódica (el bajo mientras editas la guitarra, o la guitarra mientras editas el bajo)
      const other = TR.edit === 'bass' ? (TR.gtrSave && { cols: TR.gtrSave.cols, inst: tab.inst, k: 'gtr' }) : (TR.bass && { cols: TR.bass.cols, inst: tab.inst, k: 'bass' });
      if (other && audible(tab, other.k)) { const o = eventsOfCols(tab, other.cols, other.inst, fromSec, this.next, sr, other.k === 'bass'); o.ev.forEach(e => { if (e.g != null) e.g *= MX[other.k].v; ev.push(e); }); dur = Math.max(dur, o.end); }
      const qq = 60 / tab.bpm; const bl = barLen(tab) * qq; const nb = nBarsOf(tab);
      if (tab.backing && tab.backing.on && tab.backing.chords && tab.backing.chords.length) {
        const r = Rhythm.find(tab.backing.rhythm) || Rhythm.BASICS[0]; const ra = TR.cmode === 'arp' ? Rhythm.find(TR.arp) : null;
        for (let bi = 0; bi < nb; bi++) {
          const ch = tab.backing.chords[bi % tab.backing.chords.length]; if (!ch || bi * bl < fromSec - 1e-6) continue;
          const fr = V.forChord(ch.root, ch.q); const frets = fr[Math.min(ch.shape || 0, fr.length - 1)]; const mid = V.midis(frets); const it = { frets, rootPc: ch.root, q: ch.q };
          const t0b = this.next + Math.round((bi * bl - fromSec) * sr); const d = bl / r.steps;
          for (let k = 0; k < r.steps; k++) {
            let ts = k * d; if (r.swing > 0 && k % 2 === 1) ts += r.swing * d;
            if (audible(tab, 'chords') && !ra) for (const g of P.guitarEvents(r.gtr.charAt(k), mid, it)) { if (g.drum != null) continue; ev.push({ k: 'gtr', midi: g.midi, f: t0b + Math.round((ts + g.off / 44100) * sr), g: g.gain * (tab.backing.vol || 0.55) * MX.chords.v, d: g.dur, p: g.pan * 0.6 }); }
            // bajo automático solo si no has escrito el tuyo
            const bn = !TR.bass && tab.backing.bass && audible(tab, 'bass') ? P.bassNote(r.bass.charAt(k), Math.trunc(k * r.beats / r.steps), it, it) : -1; if (bn > 0) ev.push({ k: 'bass', midi: bn, f: t0b + Math.round(ts * sr), g: 0.9 * MX.bass.v, d: Math.min(0.9, 2.2 * d) });
          }
          if (ra && audible(tab, 'chords')) { const da = bl / ra.steps; for (let k = 0; k < ra.steps; k++) for (const g of P.guitarEvents(ra.gtr.charAt(k), mid, it)) { if (g.drum != null) continue; ev.push({ k: 'gtr', midi: g.midi, f: t0b + Math.round((k * da + g.off / 44100) * sr), g: g.gain * (tab.backing.vol || 0.55) * MX.chords.v, d: g.dur, p: g.pan * 0.6 }); } }
        }
        dur = Math.max(dur, nb * bl - fromSec);
      }
      if (TR.drums && audible(tab, 'drums')) { ev.push(...drumEvents(tab, fromSec, this.next, sr, 0.9 * MX.drums.v)); dur = Math.max(dur, TR.drums.bars.length * bl - fromSec); }
      if (this.metro) { const q = 60 / tab.bpm * (4 / tab.unit); const nb = Math.round(dur / q); const per = tab.unit === 8 ? 3 : 1; for (let b = 0; b < nb; b++) ev.push({ k: 'drum', i: 2, f: this.next + Math.round(b * q * sr), g: b % (tab.beats) === 0 ? 1 : 0.5 }); void per; }
      Audio.send(ev);
      const at = (frame, fn) => { const ms = (frame / sr - Audio.ctx.currentTime + (Audio.ctx.outputLatency || 0.02)) * 1000; this.timers.push(setTimeout(() => { if (this.playing) fn(); }, Math.max(0, ms))); };
      for (let i = this.from; i < tab.cols.length; i++) { const f = this.next + Math.round((times[i] - times[this.from]) * sr); const ci = i; at(f, () => this.cb.onCol && this.cb.onCol(ci)); }
      for (const m of marks) at(m.f, () => Audio.emit({ type: 'note', midi: TUN[m.s] + m.fr, kind: 'mel', at: performance.now() }));
      const endF = this.next + Math.round(dur * sr); this.next = endF;
      const wait = (endF / sr - Audio.ctx.currentTime) * 1000 - 250;
      this.timers.push(setTimeout(() => { if (!this.playing) return; if (this.loop) { this.from = 0; this.round(); } else at(endF + Math.round(0.3 * sr), () => this.stop()); }, Math.max(0, wait)));
    }
    stop(silent) { const was = this.playing; this.playing = false; this.timers.forEach(clearTimeout); this.timers = []; if (!silent) Audio.stopAll(); if (was && !silent && this.cb.onStop) this.cb.onStop(); }
  }

  // ───────── frases propias → fraseos de la app (para Componer) ─────────
  function tabBarToLick(tab, bar, name) {
    const steps = Math.round(barLen(tab) * 4); const mel = new Array(steps).fill('-'), art = new Array(steps).fill('-');
    let q = 0;
    for (const ci of bar.cols) {
      const c = tab.cols[ci]; const st = Math.round(q * 4);
      if (c.notes.length && st < steps) {
        const top = [...c.notes].sort((a, b) => midiOf(b) - midiOf(a))[0]; const tt = top.t || {};
        mel[st] = String.fromCharCode(P.fretToken(midiOf(top), tab.key));
        art[st] = tt.sl ? '/' : tt.br ? 'r' : tt.b ? (tt.b >= 1 ? 'B' : 'b') : tt.h ? 'h' : tt.v ? 'v' : '-';
      }
      q += qLen(c);
    }
    const lk = new L.Lick('★ Mis frases', name, tab.scale, mel.join(''), art.join(''), 'Frase propia (editor de tablatura)');
    lk.user = true; return lk;
  }
  function registerUserLicks() {
    for (let i = L.ALL.length - 1; i >= 0; i--) if (L.ALL[i].user) L.ALL.splice(i, 1);
    for (const tab of S.tabs || []) {
      if (tab.link) { bars(tab).forEach((b, i) => { if (b.cols.some(ci => tab.cols[ci].notes.length)) L.ALL.push(tabBarToLick(tab, b, tab.name + ' · c' + (i + 1))); }); continue; }
      const bs = bars(tab).filter(b => b.cols.some(ci => tab.cols[ci].notes.length));
      bs.forEach((b, i) => L.ALL.push(tabBarToLick(tab, b, tab.name + (bs.length > 1 ? ' · c' + (i + 1) : ''))));
    }
    for (const it of (S.lib && S.lib.guitarras) || []) { const pt = guitarPseudoTab(it); bars(pt).forEach((b, i) => { if (b.cols.some(ci => pt.cols[ci].notes.length)) L.ALL.push(tabBarToLick(pt, b, it.name + ' · c' + (i + 1))); }); }
    if (!L.CATS.includes('★ Mis frases') && ((S.tabs || []).length || ((S.lib && S.lib.guitarras) || []).length)) L.CATS.unshift('★ Mis frases');
  }
  const guitarPseudoTab = it => ({ id: it.id, name: it.name, cols: it.data.cols, beats: it.beats || 4, unit: it.unit || 4, key: it.key == null ? 9 : it.key, scale: it.scale || 'Mayor', bpm: it.bpm || 90 });
  // ── poner pistas de Mis bajos / guitarras / baterías / acordes / arpegios en los compases de la canción
  const TrackLib = {
    KINDS: [['acordes', 'Acordes', '🎼'], ['rasgueos', 'Rasgueos', '⇅'], ['arpegios', 'Arpegios', '🪕'], ['guitarras', 'Licks', '🎶'], ['baterias', 'Baterías', '🥁'], ['bajos', 'Bajos', '🎸']],
    list: k => libOf(k),
    flat: song => { const out = []; song.sections.forEach((sec, si) => sec.bars.forEach((bar, bi) => out.push({ sec, si, bar, bi }))); return out; },
    place(song, k, it, gi) {
      const gb = TrackLib.flat(song); let n = 0; const kn = G.Compose.keyName(song);
      if (k === 'bajos') { const BL = (it.beats || 4) * (4 / (it.unit || 4)); const STD = G.Armonia.V.STD; const per = []; let t = 0;
        for (const c of it.data.cols) { const bi = Math.floor((t + 1e-6) / BL); per[bi] = per[bi] || []; if (c.notes.length) { const lo = c.notes.reduce((a, x) => Math.min(a, STD[x.s] + x.f), 999) - 12; per[bi].push({ t: (t - bi * BL) / BL, l: qLen(c) / BL, m: lo }); } t += qLen(c); }
        per.forEach((arr, j) => { const g = gb[gi + j]; if (g) { g.bar.bassN = arr || []; n++; } }); }
      if (k === 'baterias') (it.data.drums.bars || []).forEach((d, j) => { const g = gb[gi + j]; if (g) { g.bar.drm = { steps: d.steps, k: d.k, s: d.s, h: d.h }; n++; } });
      if (k === 'guitarras') { registerUserLicks(); const pt = guitarPseudoTab(it); bars(pt).forEach((b, j) => { const g = gb[gi + j]; if (!g) return; if (b.cols.some(ci => pt.cols[ci].notes.length)) { g.bar.lick = it.name + ' · c' + (j + 1); delete g.bar.nolick; n++; } }); }
      if (k === 'acordes') (it.data.chords || []).forEach((ch, j) => { const g = gb[gi + j]; if (!g) return; const enc = absChord(ch.root, ch.q, kn).encode(); g.bar.c = [enc]; g.bar.shape = ch.shape || 0; g.bar.shapeFor = enc;
        if (it.data.cmode === 'arp' && it.data.arp) { g.bar.gmode = 'arp'; g.bar.arp = it.data.arp; } else if (it.data.rhythm) { g.bar.rhythm = it.data.rhythm; g.bar.gmode = 'chords'; delete g.bar.arp; } n++; });
      if (k === 'rasgueos') { const rn = it.rhythm ? it.rhythm.name : it.name; if (it.rhythm && !Rhythm.find(rn)) G.Shared.saveUserRhythm(Rhythm.fromJSON(it.rhythm));
        const g0 = gb[gi]; if (g0) g0.sec.bars.forEach((bar, bi) => { if (bi >= g0.bi) { bar.rhythm = rn; bar.gmode = 'chords'; delete bar.arp; n++; } }); }
      if (k === 'arpegios') { const rn = it.rhythm ? it.rhythm.name : it.name; if (it.rhythm && !Rhythm.find(rn)) G.Shared.saveUserRhythm(Rhythm.fromJSON(it.rhythm));
        const g0 = gb[gi]; if (g0) g0.sec.bars.forEach((bar, bi) => { if (bi >= g0.bi) { bar.gmode = 'arp'; bar.arp = rn; n++; } }); }
      return n;
    },
    // rellenar solo los compases elegidos, repitiendo la pista si es más corta
    fill(song, k, it, idxs) {
      const gb = TrackLib.flat(song); const kn = G.Compose.keyName(song); let n = 0; const tgt = idxs.map(i => gb[i]).filter(Boolean);
      if (k === 'bajos') { const BL = (it.beats || 4) * (4 / (it.unit || 4)); const STD = G.Armonia.V.STD; const per = []; let t = 0;
        for (const c of it.data.cols) { const bi = Math.floor((t + 1e-6) / BL); per[bi] = per[bi] || []; if (c.notes.length) { const lo = c.notes.reduce((a, x) => Math.min(a, STD[x.s] + x.f), 999) - 12; per[bi].push({ t: (t - bi * BL) / BL, l: qLen(c) / BL, m: lo }); } t += qLen(c); }
        const L = Math.max(1, per.length); tgt.forEach((g, j) => { g.bar.bassN = JSON.parse(JSON.stringify(per[j % L] || [])); n++; }); }
      if (k === 'baterias') { const B = it.data.drums.bars || []; tgt.forEach((g, j) => { const d = B[j % B.length]; if (d) { g.bar.drm = { steps: d.steps, k: d.k, s: d.s, h: d.h }; n++; } }); }
      if (k === 'guitarras') { registerUserLicks(); const pt = guitarPseudoTab(it); const bs = bars(pt); tgt.forEach((g, j) => { const jj = j % bs.length; const b = bs[jj]; if (b && b.cols.some(ci => pt.cols[ci].notes.length)) { g.bar.lick = it.name + ' · c' + (jj + 1); delete g.bar.nolick; n++; } else { delete g.bar.lick; g.bar.nolick = true; } }); }
      if (k === 'acordes') { const C = it.data.chords || []; tgt.forEach((g, j) => { const ch = C[j % C.length]; if (!ch) return; const enc = absChord(ch.root, ch.q, kn).encode(); g.bar.c = [enc]; g.bar.shape = ch.shape || 0; g.bar.shapeFor = enc;
        if (it.data.cmode === 'arp' && it.data.arp) { g.bar.gmode = 'arp'; g.bar.arp = it.data.arp; } else if (it.data.rhythm) { g.bar.rhythm = it.data.rhythm; g.bar.gmode = 'chords'; delete g.bar.arp; } n++; }); }
      if (k === 'arpegios' || k === 'rasgueos') { const rn = it.rhythm ? it.rhythm.name : it.name; if (it.rhythm && !Rhythm.find(rn)) G.Shared.saveUserRhythm(Rhythm.fromJSON(it.rhythm));
        tgt.forEach(g => { if (k === 'arpegios') { g.bar.gmode = 'arp'; g.bar.arp = rn; } else { g.bar.rhythm = rn; g.bar.gmode = 'chords'; delete g.bar.arp; } n++; }); }
      return n;
    },
    clear(song, k, gi, wholeSec) {
      const gb = TrackLib.flat(song); const g0 = gb[gi]; if (!g0) return; const list = wholeSec ? g0.sec.bars : [g0.bar];
      for (const bar of list) { if (k === 'bajos') delete bar.bassN; if (k === 'baterias') delete bar.drm; if (k === 'guitarras') { delete bar.lick; delete bar.mute; bar.nolick = true; } if (k === 'arpegios') { if (bar.gmode === 'arp' || bar.gmode === 'mute') bar.gmode = 'chords'; delete bar.arp; } if (k === 'rasgueos') { delete bar.rhythm; if (bar.gmode === 'chords' || bar.gmode === 'mute') delete bar.gmode; } if (k === 'acordes') { bar.c = []; } }
    }
  };
  G.TrackLib = TrackLib;

  // ───────── MIDI de la tablatura ─────────
  function tabMidi(tab) {
    const { ev } = tabEvents(tab, 0, tab.cols.length, 0, 1000);
    const tpq = 480; const tps = tpq * tab.bpm / 60 / 1000; const vlq = n => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
    const list = []; for (const e of ev) if (e.k === 'gtr') { const a = Math.round(e.f * tps), b = a + Math.max(30, Math.round((e.d || 1) * 1000 * tps)); list.push([a, 0x90, e.midi, Math.round(Math.min(127, 50 + e.g * 60))], [b, 0x80, e.midi, 0]); }
    list.sort((x, y) => x[0] - y[0]);
    const tempo = Math.round(60000000 / tab.bpm); const tr = [0, 0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255, 0, 0xff, 0x58, 4, tab.beats, tab.unit === 8 ? 3 : 2, 24, 8, 0, 0xc0, 27];
    let last = 0; for (const e of list) { tr.push(...vlq(e[0] - last), e[1], e[2], e[3]); last = e[0]; } tr.push(0, 0xff, 0x2f, 0);
    const n = tr.length; return new Blob([new Uint8Array([0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 0, 0, 1, tpq >> 8, tpq & 255, 0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...tr])], { type: 'audio/midi' });
  }

  // Mis arpegios / Mis rasgueos: lista con cargar, renombrar y borrar (también varios a la vez)
  function patternLib(key, title, load) {
    modal((b, close) => {
      const body = h('div', { class: 'col', style: { gap: '6px' } });
      const paint = () => { body.innerHTML = ''; const arr = libOf(key);
        if (!arr.length) body.append(h('div', { class: 'hint' }, 'Todavía no hay nada en ' + title + '. Compón uno y pulsa «Guardar en ' + title + '».'));
        const md = multiDel(arr, title, paint); body.append(md.bar);
        arr.forEach((it, i) => body.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid var(--line)', padding: '6px 0' } },
          md.box(it), h('b', { style: { flex: 1, minWidth: '160px' } }, it.name),
          h('button', { class: 'btn sm primary', onclick: () => { close(); load(it); } }, 'Cargar'),
          h('button', { class: 'btn sm', onclick: () => promptBox('Renombrar', 'Nombre', it.name, n => { it.name = n; App.save(); paint(); }) }, 'Renombrar'),
          h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + it.name + '» de ' + title, 'Eliminar', () => { arr.splice(i, 1); App.save(); paint(); }) }, '✕')))); };
      b.append(header('📚 ' + title, 'Tus guardados. Llévalos a tu canción desde Componer → Pistas de la canción, o con «Poner aquí el mío».', close), body); paint();
    }, { size: 'md' });
  }
  const saveToLib = (key, title, name, extra) => { const arr = libOf(key); const ex = arr.findIndex(x => x.name === name); const it = Object.assign({ id: ex >= 0 ? arr[ex].id : uid(), name, created: Date.now() }, extra); if (ex >= 0) arr[ex] = it; else arr.unshift(it); App.save(); toast('Guardado en ' + title + ': «' + name + '»'); };
  // cambiar la pista que se edita antes de dibujar (guitarra ↔ bajo, o batería)
  function swapEdit(tab, k) {
    const TR = tracksOf(tab); if (TR.edit === k) return;
    if (TR.edit === 'bass') { TR.bass = { cols: tab.cols }; tab.cols = TR.gtrSave ? TR.gtrSave.cols : [mkCol(4)]; delete TR.gtrSave; }
    if (k === 'bass') { if (!TR.bass) TR.bass = { cols: genBass(tab) }; TR.gtrSave = { cols: tab.cols }; tab.cols = TR.bass.cols; delete TR.bass; }
    if (k === 'drums' && !TR.drums) TR.drums = genDrums(tab);
    TR.edit = k; App.save();
  }
  // ═════════════════════════ PANTALLA ═════════════════════════
  const screen = { title: 'Tablatura', sub: 'Escribe arpegios, frases, licks y armonías con todas las técnicas, viendo la escala en el mástil · y crea tus rasgueos',
    st: { mode: 0, col: 0, s: 5, dur: 4, tri: false, zoom: 1, adv: true, loop: false, metro: false, showScale: true },
    render(v) {
      Audio.init(); S.tabs = S.tabs || [];
      const ed = S.tab && S.tab.tracks && S.tab.tracks.edit;
      const cur = this.st.mode === 1 ? 1 : this.st.mode === 2 ? 2 : ed === 'drums' ? 3 : ed === 'bass' ? 4 : 0;
      const tabs = chips(['✎ Frases y licks', '🎸 Arpegios', '⇅ Rasgueos', '🥁 Baterías', '🎸 Bajos'], cur, i => {
        this.leave && this.leave();
        if (i === 1 || i === 2) this.st.mode = i; else { this.st.mode = 0; this.st.wantEdit = i === 3 ? 'drums' : i === 4 ? 'bass' : 'gtr'; }
        App.refresh(); });
      v.append(h('div', { class: 'panel pad', style: { marginBottom: '16px', padding: '10px 14px' } }, tabs));
      if (this.st.mode === 1) return arpEditor.call(this, v);
      if (this.st.mode === 2) return strumEditor.call(this, v);
      if (this.st.linkNow && (!S.tab || !S.tab.link)) { S.tab = newTab(); this.st.col = 0; if (this.undo) this.undo.length = 0; }
      return tabEditor.call(this, v);
    } };

  function tabEditor(v) {
    const st = this.st; const self = this;
    if (!S.tab) S.tab = newTab();
    if (st.wantEdit) { swapEdit(S.tab, st.wantEdit); st.wantEdit = null; st.col = 0; } // pestañas Baterías / Bajos / Frases
    const tab = S.tab; st.col = Math.min(st.col, tab.cols.length - 1);
    const undo = this.undo || (this.undo = []), redo = this.redo || (this.redo = []);
    const snap = () => { undo.push(JSON.stringify(tab)); if (undo.length > 150) undo.shift(); redo.length = 0; };
    const persist = () => { tab.updated = Date.now(); const i = S.tabs.findIndex(x => x.id === tab.id); if (i >= 0) S.tabs[i] = JSON.parse(JSON.stringify(tab)); App.save(); };
    // ninguna figura puede pasar de la barra de compás (si no, los compases se descolocan): se ajusta a lo que cabe, como en Guitar Pro
    const fitBars = () => { const L0 = barLen(tab); let acc = 0, any = false;
      for (const c of tab.cols) { const rem = L0 - acc; let q = qLen(c);
        if (q > rem + 1e-6) { let best = null; for (const d of [1, 2, 4, 8, 16, 32]) for (const dot of [false, true]) { const qq = (4 / d) * (dot ? 1.5 : 1) * (c.tri ? 2 / 3 : 1); if (qq <= rem + 1e-6 && (!best || qq > best[0])) best = [qq, d, dot]; } if (best) { c.d = best[1]; c.dot = best[2]; q = best[0]; any = true; } }
        acc += q; if (acc >= L0 - 1e-6) acc = 0; }
      return any; };
    const changed = () => { if (fitBars()) toast('Esa figura no cabía en el compás: se ha ajustado a lo que queda'); persist(); draw(); syncFb(); syncTools(); };
    const cur = () => tab.cols[st.col];
    const noteAt = () => cur().notes.find(n => n.s === st.s);
    let playCol = -1;
    const player = this.player = new TabPlayer({ onCol: i => { playCol = i; draw(); syncFb(i); }, onStop: () => { playCol = -1; draw(); syncFb(); syncPlay(); } });
    App.players.add(player);
    const play = () => { if (player.playing) { player.stop(); syncPlay(); return; } Audio.init().then(() => { const TRp = tracksOf(tab); if (!tab.cols.some(c => c.notes.length) && !(tab.backing && tab.backing.on && tab.backing.chords && tab.backing.chords.length) && !TRp.drums && !TRp.bass && !TRp.gtrSave) { toast('Escribe alguna nota primero'); return; } player.start(tab, st.col >= tab.cols.length - 1 ? 0 : (st.fromCursor ? st.col : 0), st.loop, st.metro); syncPlay(); }); };
    self.togglePlay = play;

    // ── cabecera
    const name = h('input', { class: 'inp', value: tab.name, style: { fontFamily: 'var(--display)', fontWeight: 700, fontSize: '19px', width: '240px', background: 'transparent', border: '1px solid transparent' }, onchange: e => { tab.name = e.target.value.trim() || G.I18n.t('Mi frase'); persist(); } });
    const keySel = h('select', { class: 'sel' }, ...T.KEY_MAJOR.map((k, i) => h('option', { value: i }, T.disp(T.FLAT[i]))));
    keySel.value = tab.key; keySel.onchange = () => { tab.key = +keySel.value; persist(); syncFb(); };
    const scSel = h('select', { class: 'sel', style: { maxWidth: '200px' } });
    for (const cat of T.SCALE_CATS) { const og = h('optgroup', { label: cat }); T.SCALES.forEach(s => { if (s.cat === cat) og.append(h('option', { value: s.name }, s.name)); }); scSel.append(og); }
    scSel.value = tab.scale; scSel.onchange = () => { tab.scale = scSel.value; persist(); syncFb(); };
    const pb = h('button', { class: 'play', title: 'Reproducir (espacio)', onclick: play }, icon('play'));
    const syncPlay = () => { pb.classList.toggle('on', player.playing); pb.innerHTML = ''; pb.append(icon(player.playing ? 'stop' : 'play')); };
    const meterIdx = METERS.findIndex(m => m[0] === tab.beats && m[1] === tab.unit);
    // ── cabecera compacta, como la barra de Guitar Pro: lo de uso diario a la vista y el resto en «Archivo»
    const instSel = h('select', { class: 'sel', title: 'Instrumento', onchange: e => {
      const ni = e.target.value; if ((tab.inst || 'gtr') === ni) return; snap();
      const oldT = curTun().slice(); tab.inst = ni; const nt = curTun();
      // cada nota se recoloca en el nuevo instrumento conservando su altura (una octava abajo/arriba si hace falta)
      tab.cols.forEach(c => { c.notes = c.notes.map(n => { let m = oldT[n.s] + n.f; const lo = nt[0], hi = nt[nt.length - 1] + 20; while (m < lo) m += 12; while (m > hi) m -= 12; let best = null; for (let k = 0; k < nt.length; k++) { const f = m - nt[k]; if (f >= 0 && f <= 20 && (!best || Math.abs(f - n.f) < Math.abs(best.f - n.f))) best = { s: k, f }; } return best ? Object.assign({}, n, best) : null; }).filter(Boolean); const seen = new Set(); c.notes = c.notes.filter(n => !seen.has(n.s) && seen.add(n.s)); });
      st.s = Math.min(st.s, nt.length - 1); App.save(); App.refresh(); } }, h('option', { value: 'gtr' }, 'Guitarra'), h('option', { value: 'bass4' }, 'Bajo 4'), h('option', { value: 'bass5' }, 'Bajo 5'));
    instSel.value = tab.inst || 'gtr';
    const meterSel = h('select', { class: 'sel', title: 'Compás', onchange: e => { const m = METERS[+e.target.value]; snap(); tab.beats = m[0]; tab.unit = m[1]; changed(); } }, ...METERS.map((m, i) => h('option', { value: i }, m[0] + '/' + m[1])));
    meterSel.value = Math.max(0, meterIdx);
    const fileMenu = e => G.UI.menuAt(e.currentTarget, [{ header: 'Archivo' },
      { label: '♫ Mis frases', run: () => library() },
      { label: '📚 Mis pistas: bajos, guitarras, baterías, acordes y arpegios', run: () => libraryTracks() },
      { label: '＋ Componer un bajo nuevo', run: () => newTrackTab('bass') }, { label: '＋ Componer una batería nueva', run: () => newTrackTab('drums') },
      { label: '＋ Nueva tablatura', run: () => { App.stopAll(); S.tab = newTab(); S.tab.key = tab.key; S.tab.scale = tab.scale; st.col = 0; undo.length = 0; App.save(); App.refresh(); } },
      { label: '🎵 Sobre mi canción (un compás por acorde)', run: () => linkSong() },
      tab.link ? { label: '✎ Guardar en la canción', run: () => saveToSong() } : { label: '✎ Usar en Componer', run: () => useInCompose() },
      { header: 'Exportar y compartir' },
      { label: '⇪ Compartir', run: () => shareTab() }, { label: '🖨 PDF', run: () => printTab() },
      { label: '⬇ Guitar Pro / MusicXML', run: () => G.MusicXML && G.MusicXML.exportTab(tab) },
      { label: '⬇ MIDI', run: () => G.UI.download(tabMidi(tab), safe() + '.mid') },
      { label: '⬇ WAV', run: async () => { toast('Renderizando…', 6000); const sr = 44100; const { ev, total } = tabEvents(tab, 0, tab.cols.length, Math.round(0.1 * sr), sr); G.UI.download(await G.ArmoniaExport.renderEvents(ev, Math.round((total + 2.5) * sr)), safe() + '.wav'); toast('WAV exportado'); } }]);
    const recMenu = e => G.UI.menuAt(e.currentTarget, [{ header: 'Grabar con la guitarra' }, { label: '🎤 Por compases: desde el compás ' + (curBarIdx() + 1) + ' (sustituye lo que haya)', run: () => recBars(curBarIdx()) }, { label: '🎤 Al final de la tablatura (compás nuevo)', run: () => recBars(bars(tab).filter(b => b.cols.some(ci => tab.cols[ci] && tab.cols[ci].notes.length)).length) }, { label: '🎤 Donde está el cursor (inserta las notas)', run: () => recNotes() }]);
    // ── guitarra MIDI (Fishman TriplePlay…): cada nota que tocas se escribe en la tablatura (guitarra o bajo)
    G.ArmoniaMidiTuning = () => curTun();
    const midiBtn = h('button', { class: 'btn sm' + (st.midiOn ? ' on' : ''), title: 'Componer con guitarra MIDI (Fishman TriplePlay u otra)', onclick: () => midiDlg() }, st.midiOn ? '🎸 MIDI ●' : '🎸 MIDI');
    let midiBuf = [], midiT = 0;
    const midiPreview = n => { if (!G.MidiIn.cfg().sound) return; pvNote(TUN[n.s] + n.f, 0.85); };
    const midiFlush = () => {
      const ns = midiBuf.filter(n => n.s != null); midiBuf = []; if (!ns.length) return;
      if (!tab.cols[st.col]) ensureCol(st.col);
      snap(); const c = cur(); c.rest = false;
      for (const n of ns) { c.notes = c.notes.filter(x => x.s !== n.s); c.notes.push({ s: n.s, f: n.f, t: {} }); }
      st.s = ns[ns.length - 1].s;
      if (st.adv !== false) { st.col++; ensureCol(st.col); }
      changed();
    };
    if (self._midiOff) self._midiOff();
    self._midiOff = G.MidiIn ? G.MidiIn.on(e => {
      if (e.type === 'devices') return;
      if (e.type !== 'on' || !st.midiOn || st.midiRec || S.screen !== 'tablatura' || st.mode !== 0 || TR.edit === 'drums' || document.querySelector('.scrim')) return;
      if (e.s == null) return toast('Esa nota no cabe en el mástil');
      midiPreview(e); midiBuf.push(e); clearTimeout(midiT); midiT = setTimeout(midiFlush, 70); // notas casi a la vez = acorde en la misma columna
    }) : null;
    // grabar en tiempo real con claqueta
    const midiRecord = (from, nb, grid) => {
      const q = 60 / tab.bpm * (4 / tab.unit) / (4 / tab.unit) * 1; const beatSec = 60 / tab.bpm * (4 / tab.unit); const barSec = beatSec * tab.beats;
      Audio.init().then(() => {
        st.midiRec = true; const evs = []; const open = new Map(); let t0 = 0;
        const now = performance.now(); const countIn = barSec * 1000;
        for (let k = 0; k < tab.beats; k++) Audio.drum(2, k * beatSec, k ? 0.7 : 1);
        for (let k = 0; k < tab.beats * nb; k++) Audio.drum(2, barSec + k * beatSec, k % tab.beats ? 0.35 : 0.6);
        t0 = now + countIn;
        const off = G.MidiIn.on(e => { if (e.type === 'on') { if (e.s == null) return; midiPreview(e); const n = { t: (e.t - t0) / 1000, s: e.s, f: e.f, dur: 0 }; evs.push(n); open.set(e.ch + ':' + e.midi, n); } else if (e.type === 'off') { const n = open.get(e.ch + ':' + e.midi); if (n) { n.dur = (e.t - t0) / 1000 - n.t; open.delete(e.ch + ':' + e.midi); } } });
        let stopped = false; let tick = null;
        const finish = closeIt => {
          if (stopped) return; stopped = true; clearInterval(tick); off(); st.midiRec = false; Audio.stopAll && Audio.stopAll(); if (closeIt) closeIt();
          for (const n of evs) if (!n.dur) n.dur = Math.max(0.1, (performance.now() - t0) / 1000 - n.t);
          if (!evs.some(n => n.t > -beatSec / 2)) { toast('No ha llegado ninguna nota de la guitarra MIDI'); return; }
          const cols = G.MidiIn.eventsToCols(evs.filter(n => n.t > -beatSec / 4).map(n => ({ ...n, t: Math.max(0, n.t) })), 60 / tab.bpm, 4 / grid, barLen(tab), nb);
          snap(); const per = []; let cu = [], acc = 0; cols.forEach(c => { cu.push(c); acc += qLen(c); if (acc >= barLen(tab) - 1e-6) { per.push(cu); cu = []; acc = 0; } }); if (cu.length) per.push(fitBar(cu));
          per.forEach((bc, k) => setBar(from + k, bc)); const fc = barColsOf(from); st.col = fc ? fc[0] : 0; changed();
          toast('Escrito' + (TR.edit === 'bass' ? ' en el bajo' : '') + ': ' + evs.filter(n => n.t > -beatSec / 4).length + ' notas en ' + per.length + (per.length > 1 ? ' compases' : ' compás'));
        };
        modal((b, close) => {
          const lab = h('div', { style: { fontSize: '22px', fontWeight: 700, margin: '10px 0' } }, 'Prepárate…');
          b.append(header('⏺ Grabando con la guitarra MIDI', (TR.edit === 'bass' ? 'Bajo' : 'Guitarra') + ' · desde el compás ' + (from + 1) + ' · ' + nb + (nb > 1 ? ' compases' : ' compás') + ' · ' + tab.bpm + ' BPM', () => finish(close)), lab,
            h('div', { class: 'hint' }, 'Suena un compás de claqueta y después tocas. Al terminar se escribe solo.'),
            h('div', { class: 'foot' }, h('button', { class: 'btn gold', onclick: () => finish(close) }, '■ Parar y escribir')));
          tick = setInterval(() => { const el = (performance.now() - t0) / 1000; if (el < 0) lab.textContent = 'Claqueta… ' + Math.ceil(-el / beatSec); else { const bi = Math.floor(el / barSec); lab.textContent = 'Compás ' + Math.min(nb, bi + 1) + ' de ' + nb; if (el >= nb * barSec + 0.15) finish(close); } }, 100);
        }, { size: 'sm' });
        void q;
      });
    };
    const midiDlg = () => {
      if (!G.MidiIn || !G.MidiIn.supported()) return toast('Aquí no hay MIDI: la guitarra MIDI funciona en el PC (en Android la vista web no tiene MIDI)', 6000);
      G.MidiIn.start().then(list => modal((b, close) => {
        const cfg = G.MidiIn.cfg(); const live = h('div', { class: 'chip', style: { minWidth: '220px' } }, 'Toca una nota para probar…');
        const offLive = G.MidiIn.on(e => { if (e.type === 'on') live.textContent = 'Canal ' + e.ch + ' · ' + (e.s != null ? 'cuerda ' + (6 - e.s) + ' (' + SNAME[e.s] + ') traste ' + e.f : 'fuera del mástil'); if (e.type === 'devices') close2(); });
        const close2 = () => { offLive(); close(); };
        const inSel = h('select', { class: 'inp', onchange: e => G.MidiIn.set({ input: e.target.value }) }, h('option', { value: 'all' }, 'Todas las entradas'), ...list.map(i => h('option', { value: i.id, selected: cfg.input === i.id }, i.name)));
        let nb = 2, grid = 8;
        b.append(header('🎸 Guitarra MIDI', 'Fishman TriplePlay u otra guitarra MIDI. Lo que toques se escribe en la tablatura' + (TR.edit === 'bass' ? ' del bajo (y en la de 4 cuerdas).' : '. Para el bajo, pulsa antes ✎ Bajo en Pistas.'), close2),
          !list.length ? h('div', { class: 'hint', style: { color: 'var(--gold)' } }, 'No veo ningún aparato MIDI. Conecta el receptor de la TriplePlay (USB), enciéndela y vuelve a abrir esto.') : '',
          h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, h('label', { class: 'lbl' }, 'Entrada'), inSel),
          h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginTop: '8px' } }, h('label', { class: 'lbl' }, 'Cuerdas'),
            seg(['Un canal por cuerda (TriplePlay)', 'Por nota (otro MIDI)'], cfg.mode === 'canales' ? 0 : 1, i => G.MidiIn.set({ mode: i ? 'nota' : 'canales' }))),
          h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginTop: '8px' } }, h('label', { class: 'lbl' }, 'Canal ' + (cfg.first || 1) + ' es'),
            seg(['la 1ª (Mi aguda)', 'la 6ª (Mi grave)'], cfg.order === 'aguda' ? 0 : 1, i => G.MidiIn.set({ order: i ? 'grave' : 'aguda' })),
            h('label', { class: 'lbl' }, 'Primer canal'), h('select', { class: 'inp', onchange: e => G.MidiIn.set({ first: +e.target.value }) }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(c => h('option', { value: c, selected: (cfg.first || 1) === c }, String(c))))),
          h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center', marginTop: '8px' } }, toggle('Que suene en Armonía', cfg.sound !== false, x => G.MidiIn.set({ sound: x })), live),
          h('h3', { style: { marginTop: '16px' } }, 'Escribir nota a nota'),
          h('div', { class: 'hint' }, 'Activa «Escribir al tocar»: cada nota (o acorde) que toques se escribe en la casilla elegida con la figura elegida, y se pasa a la siguiente. Puedes cambiar la figura en el panel de la izquierda mientras tanto.'),
          h('div', { class: 'row' }, toggle('Escribir al tocar', !!st.midiOn, x => { st.midiOn = x; G.MidiIn.resetPos(); midiBtn.classList.toggle('on', x); midiBtn.textContent = x ? '🎸 MIDI ●' : '🎸 MIDI'; })),
          h('h3', { style: { marginTop: '16px' } }, 'Grabar en tiempo real'),
          h('div', { class: 'row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, h('label', { class: 'lbl' }, 'Compases'), seg(['1', '2', '4', '8'], 1, i => nb = [1, 2, 4, 8][i]),
            h('label', { class: 'lbl' }, 'Ajustar a'), seg(['Negras', 'Corcheas', 'Semicorcheas'], 1, i => grid = [4, 8, 16][i])),
          h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close2 }, 'Cerrar'),
            h('button', { class: 'btn gold', disabled: !list.length, onclick: () => { close2(); midiRecord(curBarIdx(), nb, grid); } }, '⏺ Grabar desde el compás ' + (curBarIdx() + 1))));
      }, { size: 'md' })).catch(err => { console.warn(err); toast('No he podido abrir el MIDI. Comprueba que la guitarra está conectada.', 6000); });
    };
    const ico = (on, title, txt, fn) => h('button', { class: 'btn sm icon' + (on ? ' on' : ''), title, onclick: fn }, txt);
    const loopB = ico(st.loop, 'Bucle', '↻', () => { st.loop = !st.loop; loopB.classList.toggle('on', st.loop); });
    const metroB = ico(st.metro, 'Metrónomo', '♩̶', () => { st.metro = !st.metro; metroB.classList.toggle('on', st.metro); });
    metroB.textContent = '⏱';
    const head = h('div', { class: 'panel gp-head' },
      pb, h('div', { class: 'col gp-name' }, name, h('span', { class: 'small muted' }, 'Se guarda sola · ' + bars(tab).length + ' compases')),
      h('div', { class: 'gp-grp' }, bpmCtl(() => tab.bpm, b => { tab.bpm = b; persist(); }), loopB, metroB),
      h('button', { class: 'btn sm gp-setbtn', onclick: e => e.currentTarget.parentNode.classList.toggle('open') }, '⚙ Tono y compás'),
      h('div', { class: 'gp-grp gp-set' }, meterSel, keySel, scSel, instSel),
      h('div', { class: 'gp-grp' }, h('button', { class: 'btn sm icon', title: 'Deshacer (Ctrl+Z)', onclick: () => doUndo() }, icon('undo')), h('button', { class: 'btn sm icon', title: 'Rehacer (Ctrl+Y)', onclick: () => doRedo() }, icon('redo')),
        h('button', { class: 'btn sm gold', title: 'Guardar en Mis frases', onclick: () => saveTab() }, icon('save'), 'Guardar'),
        h('button', { class: 'btn sm', onclick: fileMenu }, 'Archivo ▾')),
      h('div', { class: 'gp-grp' }, h('button', { class: 'btn sm primary', title: 'Toca con tu guitarra y se escriben las notas', onclick: recMenu }, '🎤 Grabar'), midiBtn,
        h('button', { class: 'btn sm' + (tab.backing && tab.backing.chords && tab.backing.chords.length ? ' on' : ''), onclick: () => backingDlg() }, icon('prog'), 'Acordes de fondo')));
    const backingDlg = () => modal((b, close) => {
      const bk = tab.backing = tab.backing || { on: true, chords: [], rhythm: (Rhythm.BASICS[1] || Rhythm.BASICS[0]).name, vol: 0.55, bass: true };
      let list = bk.chords.slice(); let per = bk.per || 1;
      const box = h('div', { class: 'cards' });
      const draw2 = () => { box.innerHTML = ''; if (!list.length) box.append(h('div', { class: 'hint' }, 'Sin acordes: elige una progresión de la app o trae los de tu canción.')); list.forEach((c, i) => { const fr = V.forChord(c.root, c.q); box.append(h('div', { class: 'ccard mini', onclick: () => { c.shape = ((c.shape || 0) + 1) % fr.length; draw2(); soundChord(V.forChord(c.root, c.q)[c.shape]); } }, h('div', { class: 'x', onclick: e => { e.stopPropagation(); list.splice(i, 1); draw2(); } }, '✕'), h('div', { class: 'nm' }, T.disp(T.FLAT[c.root]) + T.Q.get(c.q).sym), chordDiagram(fr[Math.min(c.shape || 0, fr.length - 1)], { root: c.root, w: 66, h: 76 }))); }); };
      const fromIts = its => { list = its.filter(it => it.frets && it.name !== '—' && !it.held).map(it => ({ root: it.rootPc, q: it.q, shape: Math.max(0, V.forChord(it.rootPc, it.q).findIndex(f => f.join() === it.frets.join())) })); draw2(); };
      const rb = h('button', { class: 'btn sm' }, icon('music'), (Rhythm.find(bk.rhythm) || Rhythm.BASICS[0]).label());
      rb.onclick = () => rhythmPicker(null, Rhythm.find(bk.rhythm), r => { bk.rhythm = r.name; bk.rhythmUser = true; rb.lastChild.textContent = r.label(); });
      b.append(header('Acordes de fondo', 'Los acordes van debajo de tu melodía: suenan de acompañamiento y el mástil resalta sus notas en cada compás.', close),
        h('div', { class: 'row', style: { marginBottom: '10px' } }, h('button', { class: 'btn sm primary', onclick: () => pickProg(tab.key, its => fromIts(its)) }, icon('prog'), 'Una progresión de la app…'),
          h('button', { class: 'btn sm', onclick: () => { if (!S.song) return toast('Aún no tienes canción'); const si = Math.min(App.screens.componer.sel.sec || 0, S.song.sections.length - 1); fromIts(G.Compose.buildItems(S.song, si).items); } }, icon('compose'), 'Mi canción (sección elegida)'),
          h('button', { class: 'btn sm', onclick: () => { list = []; draw2(); } }, 'Quitar todos')),
        box, h('div', { class: 'row', style: { marginTop: '12px' } }, h('label', { class: 'lbl' }, 'Cada acorde dura'), seg(['1 compás', '2 compases'], per - 1, i => per = i + 1),
          h('label', { class: 'lbl' }, 'Acompañamiento'), rb, toggle('Bajo', bk.bass !== false, x => bk.bass = x), toggle('Sonar', bk.on !== false, x => bk.on = x)),
        h('div', { class: 'row', style: { marginTop: '8px' } }, h('label', { class: 'lbl' }, 'Volumen del fondo'), range(10, 100, Math.round((bk.vol || 0.55) * 100), 1, x => bk.vol = x / 100)),
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => {
          snap(); bk.per = per; bk.chordsUser = true; bk.chords = []; for (const c of list) for (let k = 0; k < per; k++) bk.chords.push({ ...c });
          const need = bk.chords.length - bars(tab).length; if (need > 0) { for (let k = 0; k < need; k++) { const n = Math.round(barLen(tab) / qLen({ d: st.dur, tri: false })); for (let j = 0; j < n; j++) tab.cols.push(mkCol(st.dur)); } }
          close(); changed(); toast(bk.chords.length ? 'Acordes de fondo puestos: escribe tu melodía encima' : 'Acordes de fondo quitados');
        } }, 'Aplicar')));
      draw2();
    }, { size: 'lg' });
    // ── frases sobre mi canción: un compás por cada compás (acorde) de la canción
    const barColsOf = bi => { const b = bars(tab)[bi]; return b ? b.cols : null; };
    const curBarIdx = () => Math.max(0, bars(tab).findIndex(b => b.cols.includes(st.col)));
    const emptyBarCols = () => { const n = Math.max(1, Math.round(barLen(tab) / qLen({ d: st.dur, dot: false, tri: false }))); return Array.from({ length: n }, () => mkCol(st.dur)); };
    const setBar = (bi, cols) => {
      while (bars(tab).filter(b => !b.open).length < bi) tab.cols.push(...emptyBarCols());
      const b = bars(tab)[bi]; if (!b) { tab.cols.push(...cols); return; }
      tab.cols.splice(b.cols[0], b.cols.length, ...cols); st.col = Math.min(b.cols[0], tab.cols.length - 1);
    };
    const fitBar = cols => { const L0 = barLen(tab); const out = []; let q = 0; for (const c of cols) { if (q + qLen(c) > L0 + 1e-6) break; out.push(c); q += qLen(c); } while (q < L0 - 1e-6) { const d = [1, 2, 4, 8, 16, 32].find(x => 4 / x <= L0 - q + 1e-6) || 32; out.push(mkCol(d)); q += 4 / d; } return out; };
    const chordFrets = ch => { const fr = V.forChord(ch.root, ch.q); return fr[Math.min(ch.shape || 0, fr.length - 1)]; };
    const arpCols = (ch, pi, d) => { const f = chordFrets(ch); const snd = []; for (let k = 0; k < 6; k++) if (f[k] >= 0) snd.push(k); const seq = PATTERNS[pi][1](snd).map(x => Array.isArray(x) ? x : [x]); const n = Math.round(barLen(tab) / qLen({ d, dot: false, tri: false })); const out = []; for (let k = 0; k < n; k++) { const ss = seq[k % seq.length]; out.push({ d, dot: false, tri: false, notes: ss.map(x => ({ s: x, f: f[x], t: {} })) }); } if (out[0]) out[0].chord = T.disp(T.FLAT[ch.root]) + T.Q.get(ch.q).sym; return out; };
    const lickCols = (l, ch) => { const dia = T.diatonicMap(l.scale); const d = l.steps <= 8 ? 8 : 16; let near = 5; const out = [];
      for (let i = 0; i < l.steps; i++) { const code = l.mel[i]; if (code === '-') { out.push(mkCol(d)); continue; } const midi = P.melodyNote(code.charCodeAt(0), { rootPc: ch.root, q: ch.q }, ch.root, dia); const p = midi > 0 ? placeMidi(midi, near) : null; if (!p) { out.push(mkCol(d)); continue; } near = (near * 2 + p.f) / 3; const a = l.art[i]; const t = a === '/' ? { sl: 1 } : a === 'b' ? { b: 0.5 } : a === 'B' ? { b: 1 } : a === 'r' ? { br: 1 } : a === 'h' ? { h: 1 } : a === 'v' ? { v: 1 } : {}; out.push({ d, dot: false, tri: false, notes: [{ s: p.s, f: p.f, t }] }); }
      return fitBar(out); };
    const arpOne = bi => { const ch = tab.backing.chords[bi % tab.backing.chords.length]; let d = 8;
      modal((b2, close2) => { b2.append(header('Arpegio para ' + T.disp(T.FLAT[ch.root]) + T.Q.get(ch.q).sym + ' · compás ' + (bi + 1), 'Elige el patrón: se escribe en este compás. Cada acorde puede llevar uno distinto.', close2),
        seg(['Corcheas', 'Semicorcheas'], 0, i => d = i ? 16 : 8), h('div', { style: { height: '10px' } }),
        h('div', { class: 'chips' }, ...PATTERNS.map((p2, k) => h('button', { class: 'chip', onclick: () => { snap(); setBar(bi, arpCols(ch, k, d)); close2(); changed(); } }, p2[0]))),
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close2 }, 'Cancelar'))); }, { size: 'sm' }); };
    const songBars = () => { const song = S.song; if (!song) return null; const kn = G.Compose.keyName(song); const minor = [1, 2, 5, 6, 7, 8].includes(song.mode); const out = []; let prev = null;
      song.sections.forEach(sec => sec.bars.forEach((b, bi) => { if (b.c.length) { const c = T.Chord.decode(b.c[0]); prev = { root: c.rootPc(kn), q: c.q, shape: 0 }; } out.push({ sec: sec.id, bi, label: bi === 0 ? sec.name : '', ch: { ...(prev || { root: T.pcOf(kn), q: minor ? 'm' : 'maj', shape: 0 }) } }); }));
      return { song, kn, minor, out }; };
    const linkSong = quiet => {
      const sb = songBars(); if (!sb || !sb.out.length || !S.song.sections.some(x => x.bars.some(b => b.c.length))) return toast('Primero escribe los acordes de tu canción en Componer (toca un compás para elegir acorde)', 5000);
      snap(); const { song, kn, minor, out } = sb;
      const r0 = Rhythm.find(song.sections[0].rhythm); const beats = r0 && METERS.some(m => m[0] === r0.beats && m[1] === 4) ? r0.beats : 4;
      if (tab.cols.length === 1 && !tab.cols[0].notes.length) tab.cols = [];
      tab.key = T.pcOf(kn); if (!tab.link) tab.scale = minor ? 'Menor natural' : 'Mayor'; tab.bpm = song.bpm || tab.bpm; tab.beats = beats; tab.unit = 4;
      tab.backing = { on: true, chords: out.map(o => o.ch), rhythm: (tab.backing && tab.backing.rhythm) || (Rhythm.BASICS[1] || Rhythm.BASICS[0]).name, vol: (tab.backing && tab.backing.vol) || 0.5, bass: true, per: 1 };
      tab.link = { title: song.title || G.I18n.t('Mi canción'), bars: out.map(o => ({ sec: o.sec, bi: o.bi, label: o.label })) };
      if (!tab.name || tab.name === G.I18n.t('Mi frase')) tab.name = G.I18n.t('Frases · ') + (song.title || G.I18n.t('Mi canción'));
      // compases de la canción que ya tenían una frase de esta tablatura se conservan; se añaden los que falten
      while (bars(tab).filter(b => !b.open).length < out.length) tab.cols.push(...emptyBarCols());
      if (!S.tabs.some(x => x.id === tab.id)) S.tabs.unshift(JSON.parse(JSON.stringify(tab)));
      st.col = 0; changed(); App.refresh();
      if (!quiet || true) toast(out.length + ' compases con los acordes de «' + (song.title || 'tu canción') + '»: toca un acorde para escribir, tocar con la guitarra, poner un lick o arpegiarlo', 6000);
    };
    const saveToSong = () => {
      ensureGtr();
      const song = S.song; if (!tab.link || !song) return useInCompose();
      let mute = !audible(tab, 'chords');
      modal((b2, close2) => {
        b2.append(header('Guardar en la canción', 'Todo lo que has compuesto (frase o lick, acordes en rasgueo o arpegio, bajo y batería) va a sus compases de «' + (song.title || 'tu canción') + '».', close2),
          toggle('Donde haya frase, quitar los acordes (que suene solo tu frase, con bajo y batería)', mute, x => mute = x),
          h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close2 }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => {
            const i = S.tabs.findIndex(x => x.id === tab.id); const copy = JSON.parse(JSON.stringify(tab)); if (i >= 0) S.tabs[i] = copy; else S.tabs.unshift(copy);
            registerUserLicks(); const bs = bars(tab); let n = 0;
            tab.link.bars.forEach((lk, k) => { const sec = song.sections.find(x => x.id === lk.sec); const bar = sec && sec.bars[lk.bi]; if (!bar) return; const b = bs[k]; const has = b && b.cols.some(ci => tab.cols[ci].notes.length);
              if (has) { bar.lick = tab.name + ' · c' + (k + 1); if (mute) bar.mute = true; else delete bar.mute; n++; } else if (bar.lick && bar.lick.indexOf(tab.name + ' · c') === 0) { delete bar.lick; delete bar.mute; } });
            const nt = tracksToSong(tab.link.bars.map(lk => { const sec = song.sections.find(x => x.id === lk.sec); return sec && sec.bars[lk.bi]; }));
            const lb = autoLib(); App.save(); close2(); App.go('componer'); toast(n + ' compases con tu frase o lick' + nt + lb, 7000); } }, 'Guardar'))); }, { size: 'sm' });
    };
    // mástil pequeño con la escala (y las notas del acorde de fondo del compás) para tenerlo a la vista mientras grabas
    const scaleBoard = bi => () => {
      const mob = isMobile(); const nf = mob ? 12 : 15;
      const bd = new Fretboard({ height: mob ? 150 : 180, frets: nf, lefty: S.lefty, live: true, tuning: curTun().slice() });
      const sc = scaleOf(tab); const bkc = bi != null && tab.backing && tab.backing.chords && tab.backing.chords.length ? tab.backing.chords[bi % tab.backing.chords.length] : null;
      const cp = bkc ? new Set(T.chordPcs(bkc.root, bkc.q)) : null; const marks = [];
      for (let s2 = 0; s2 < TUN.length; s2++) for (let f = 0; f <= nf; f++) { const pc = T.mod12(TUN[s2] + f); const iv = T.mod12(pc - tab.key); if (sc.contains(iv)) marks.push({ s: s2, f, color: ivColor(iv), label: IV_LABEL[iv], ring: iv === 0 }); }
      bd.setMarks(marks); return bd.el;
    };
    // 🎤 tocar con la guitarra directamente sobre uno o varios compases (con los acordes de fondo si quieres)
    const recBars = from => {
      if (!G.Listen) return; /* precisión al grabar: cada nota toma la figura de lo que sonó */ let grid = 16; let hear = false; const bk = tab.backing;
      const o = { title: '🎤 Tocar la frase con la guitarra · desde el compás ' + (from + 1), sub: 'Suena un compás de claqueta y tocas. Las notas se escriben en esos compases (sustituyen lo que hubiera).',
        bpm: tab.bpm, beats: tab.beats, beatSec: b => 60 / b * (4 / tab.unit), bars: 1, barsOpts: [1, 2, 4, 8],
        extra: () => h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Ajustar a'), seg(['Negras', 'Corcheas', 'Semicorcheas'], [4, 8, 16].indexOf(grid), i => grid = [4, 8, 16][i]), h('small', { class: 'muted' }, 'La nota más corta que se escribe. Las notas largas y los silencios salen con su duración (negras, blancas…).'),
          bk && bk.chords && bk.chords.length ? toggle('Oír los acordes mientras toco (con auriculares)', hear, x => hear = x) : null),
        onT0: (t0, ctx) => { if (!hear) return; const tmp = JSON.parse(JSON.stringify(tab)); tmp.cols.forEach(c => c.notes = []); tmp.bpm = o.bpm; const bc = barColsOf(from); const wait = (t0 - ctx.currentTime - 0.15) * 1000; setTimeout(() => { player.start(tmp, bc ? bc[0] : 0, false, false); }, Math.max(0, wait)); },
        melody: true, board: scaleBoard(from), boardTitle: 'Escala ' + T.disp(T.FLAT[tab.key]) + ' ' + (tab.scale || '').toLowerCase() + ' en el mástil',
        analyse: (x, sr, a) => { player.stop(true); return { ns: G.Listen.notes(x, sr, { mono: G.Listen.melodyMode !== 'poly' }), a, x, sr }; },
        render: (res, box0, close) => { const box = h('div'); box0.append(box); const redraw = () => { box.innerHTML = '';
          const q = 60 / o.bpm; const cols = G.Listen.notesToCols(res.ns, q, 4 / grid, barLen(tab), res.a.bars); const nn = cols.filter(c => c.notes.length);
          if (!nn.length) { box.append(h('div', { class: 'hint' }, 'No he distinguido notas. Toca más cerca del micrófono, nota a nota.'), takeRow(res)); return; }
          box.append(posRow(redraw));
          const NM = m => T.disp(T.FLAT[T.mod12(m)]) + (Math.floor(m / 12) - 1);
          box.append(h('div', { class: 'hint' }, 'He oído ' + nn.length + ' notas en ' + res.a.bars + (res.a.bars > 1 ? ' compases:' : ' compás:')),
            h('div', { class: 'rec-notes' }, ...nn.map(c => h('span', { class: 'chip' }, c.notes.map(n => NM(TUN[n.s] + n.f) + ' · ' + SNAME[n.s] + ' ' + n.f + techTxt(n.t)).join(' + ')))),
            h('div', { class: 'row', style: { marginTop: '12px', gap: '8px' } },
              h('button', { class: 'btn gold', onclick: () => {
                snap(); tab.bpm = o.bpm;
                // repartir por compases y sustituir
                const per = []; let cur = [], acc = 0; cols.forEach(c => { cur.push(c); acc += qLen(c); if (acc >= barLen(tab) - 1e-6) { per.push(cur); cur = []; acc = 0; } }); if (cur.length) per.push(fitBar(cur));
                per.forEach((bc, k) => setBar(from + k, bc));
                const fc = barColsOf(from); st.col = fc ? fc[0] : 0; close(); changed(); toast('Frase escrita en ' + per.length + (per.length > 1 ? ' compases' : ' compás')); } }, '✎ Escribir en ' + (res.a.bars > 1 ? 'esos compases' : 'este compás')),
              h('button', { class: 'btn primary', onclick: () => {
                snap(); tab.bpm = o.bpm;
                const per = []; let cur = [], acc = 0; cols.forEach(c => { cur.push(c); acc += qLen(c); if (acc >= barLen(tab) - 1e-6) { per.push(cur); cur = []; acc = 0; } }); if (cur.length) per.push(fitBar(cur));
                per.forEach((bc, k) => setBar(from + k, bc)); close(); changed(); setTimeout(() => recBars(from + per.length), 120); } }, '✎ Escribir y grabar el compás ' + (from + res.a.bars + 1) + ' →')), takeRow(res));
        }; redraw(); } };
      G.Listen.recDialog(o);
    };
    if (st.linkNow) { st.linkNow = false; setTimeout(() => linkSong(true), 0); }
    const printTab = () => {
      const off = document.createElement('canvas'); drawZoom = 1; draw(off, 980, true); drawZoom = 0; draw();
      const url = off.toDataURL('image/png');
      G.UI.printDoc(tab.name, doc => {
        const st2 = doc.createElement('style'); st2.textContent = "body{font-family:'Segoe UI',Roboto,Arial,sans-serif;padding:24px;color:#111}h1{margin:0}.meta{color:#555;margin:4px 0 14px}img{width:100%;filter:invert(1) hue-rotate(180deg)}.ley{color:#555;font-size:11px;margin-top:10px}";
        doc.head.append(st2);
        doc.body.innerHTML = '<h1></h1><div class="meta"></div><img><div class="ley">H/P ligado · línea = slide · flecha = bend (½, full…) · ~ vibrato · P.M. palm mute · x muerta · &lt;n&gt; armónico · T tapping · l.r. dejar sonar · &gt; acento · (n) fantasma</div>';
        doc.querySelector('h1').textContent = tab.name; doc.querySelector('.meta').textContent = T.disp(T.FLAT[tab.key]) + ' ' + tab.scale + ' · ' + tab.beats + '/' + tab.unit + ' · ' + tab.bpm + ' BPM';
        doc.querySelector('img').src = url;
      });
    };
    const safe = () => tab.name.replace(/[\\/:*?"<>|]/g, '').trim() || 'frase';
    const doUndo = () => { if (!undo.length) return toast('No hay nada que deshacer'); redo.push(JSON.stringify(tab)); Object.assign(tab, JSON.parse(undo.pop())); st.col = Math.min(st.col, tab.cols.length - 1); changed(); };
    const doRedo = () => { if (!redo.length) return toast('No hay nada que rehacer'); undo.push(JSON.stringify(tab)); Object.assign(tab, JSON.parse(redo.pop())); st.col = Math.min(st.col, tab.cols.length - 1); changed(); };

    // ── mástil con la escala
    const fb = new Fretboard({ height: isMobile() ? 150 : 170, frets: isMobile() ? 12 : 17, lefty: S.lefty, live: true, onTap: (s, f) => putNote(s, f) });
    const syncFb = (ci) => {
      const sc = scaleOf(tab); const marks = [];
      let cpcs = null; const bkc = tab.backing && tab.backing.chords && tab.backing.chords.length ? (() => { const bsx = bars(tab); const bi = bsx.findIndex(b => b.cols.includes(ci != null ? ci : st.col)); return bi >= 0 ? tab.backing.chords[bi % tab.backing.chords.length] : null; })() : null;
      if (bkc) cpcs = new Set(T.chordPcs(bkc.root, bkc.q));
      // editando el bajo: solo las 4 cuerdas graves y las notas de la escala en cifrado americano (C D E…)
      const bassEd = (() => { try { return TR.edit === 'bass'; } catch (e) { return false; } })(); const AN = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
      if (st.showScale) for (let s = 0; s < (bassEd ? 4 : TUN.length); s++) for (let f = 0; f <= 17; f++) { const pc = T.mod12(TUN[s] + f); const iv = T.mod12(pc - tab.key); if (sc.contains(iv)) marks.push({ s, f, color: ivColor(iv), label: bassEd ? AN[pc] : T.intervalLabel(sc.tones[sc.indexOf(iv)]), ghost: !bassEd, ring: iv === 0 }); }
      const col = tab.cols[ci != null ? ci : st.col];
      if (col) for (const n of col.notes) { const iv = T.mod12(TUN[n.s] + n.f - tab.key); marks.push({ s: n.s, f: n.f, color: ivColor(iv), label: bassEd ? AN[T.mod12(TUN[n.s] + n.f)] : IV_LABEL[iv], big: true, ring: n.s === st.s && ci == null }); }
      { const tu = curTun(); if (!fb.o.tuning || fb.o.tuning.join() !== tu.join()) fb.set({ tuning: tu.slice() }); }
      fb.setMarks(marks); fb.focus = col && col.notes[0] ? col.notes[0].f : 5;
    };

    // ── edición
    const ensureCol = i => { while (tab.cols.length <= i) { const c = mkCol(st.dur); c.tri = st.tri; tab.cols.push(c); } };
    // suena como bajo al editar la pista de bajo (o con un bajo como instrumento); si no, como guitarra
    const pvNote = (m, g) => { const bassTrk = (() => { try { return TR.edit === 'bass'; } catch (e) { return false; } })();
      if (bassTrk || isBass()) { Audio.init().then(() => { Audio.resume && Audio.resume(); Audio.send([{ k: 'bass', midi: bassTrk ? m - 12 : m, f: Audio.frame() + Math.round(0.03 * Audio.sr()), g: 1.05, d: 0.7 }]); }); }
      else Audio.note(m, 0, g == null ? 0.9 : g); };
    const putNote = (s, f, noAdv) => {
      snap(); const c = cur(); c.rest = false;
      const old = c.notes.find(n => n.s === s); c.notes = c.notes.filter(n => n.s !== s); c.notes.push({ s, f, t: old ? old.t : {} });
      st.s = s; pvNote(TUN[s] + f, 0.9);
      if (st.adv && !noAdv) { st.col++; ensureCol(st.col); }
      changed();
    };
    const delNote = () => { const c = cur(); if (!c.notes.length) { if (tab.cols.length > 1) { snap(); tab.cols.splice(st.col, 1); st.col = Math.max(0, Math.min(st.col, tab.cols.length - 1)); changed(); } return; } snap(); const n = noteAt(); c.notes = n ? c.notes.filter(x => x !== n) : []; changed(); };
    const setTech = key => {
      const c = cur(); const targets = noteAt() ? [noteAt()] : c.notes;
      if (!targets.length) { toast('Pon primero una nota en esta columna'); return; }
      snap();
      for (const n of targets) {
        n.t = n.t || {};
        const bendKeys = ['b', 'br', 'pb', 'pr'];
        if (key.startsWith('b') && /^b(05|1|15|2)$/.test(key)) { const a = { b05: 0.5, b1: 1, b15: 1.5, b2: 2 }[key]; const on = n.t.b === a; bendKeys.forEach(k => delete n.t[k]); if (!on) n.t.b = a; }
        else if (['br', 'pb', 'pr'].includes(key)) { const on = n.t[key]; bendKeys.forEach(k => delete n.t[k]); if (!on) n.t[key] = 1; }
        else if (key === 'h' || key === 'sl') { const on = n.t[key]; delete n.t.h; delete n.t.sl; if (!on) n.t[key] = 1; }
        else { if (n.t[key]) delete n.t[key]; else n.t[key] = 1; }
      }
      changed(); playColumn(st.col);
    };
    const playColumn = i => { Audio.init().then(() => { const sr = Audio.sr(); const from = Math.max(0, i - 1); const { ev } = tabEvents(tab, from, i + 1, Audio.frame() + Math.round(0.05 * sr), sr); Audio.send(ev); }); };
    const setDur = d => { st.dur = d; const c = cur(); snap(); c.d = d; changed(); };

    // ── barra de herramientas
    // ── barra de figuras y técnicas (fija a la izquierda en PC y tablet; tira deslizable en el móvil), como en Guitar Pro
    const toolBox = h('div', { class: 'panel gp-pal' });
    const padBox = h('div', { class: 'gp-pad' });
    const NSV = (d, rest) => { // icono de figura dibujado (no depende de las fuentes del sistema)
      const W = 22, H = 30; let g = '';
      if (rest) g = d <= 2 ? `<rect x="6" y="${d === 1 ? 11 : 13}" width="10" height="4" fill="currentColor"/><line x1="3" y1="${d === 1 ? 11 : 17}" x2="19" y2="${d === 1 ? 11 : 17}" stroke="currentColor" stroke-width="1.4"/>` : d === 4 ? '<path d="M9 5 L14 11 L9 16 L14 22 Q8 20 10 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>' : `<circle cx="9" cy="12" r="2.6" fill="currentColor"/><path d="M9 14 Q13 14 15 10 L9 26" fill="none" stroke="currentColor" stroke-width="1.8"/>${d >= 16 ? '<circle cx="8" cy="18" r="2.4" fill="currentColor"/>' : ''}`;
      else { const fill = d >= 4 ? 'currentColor' : 'none'; g = `<ellipse cx="9" cy="23" rx="5" ry="3.6" transform="rotate(-20 9 23)" fill="${fill}" stroke="currentColor" stroke-width="1.6"/>`;
        if (d >= 2) g += '<line x1="13.6" y1="22" x2="13.6" y2="3" stroke="currentColor" stroke-width="1.6"/>';
        const fl = d >= 32 ? 3 : d >= 16 ? 2 : d >= 8 ? 1 : 0; for (let k = 0; k < fl; k++) g += `<path d="M13.6 ${3 + k * 5} Q20 ${7 + k * 5} 18 ${13 + k * 5}" fill="none" stroke="currentColor" stroke-width="1.7"/>`; }
      const el = document.createElement('span'); el.className = 'gp-ico'; el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg>`; return el;
    };
    const syncTools = () => {
      toolBox.innerHTML = ''; padBox.innerHTML = ''; const c = cur(); const n = noteAt(); const t = n ? n.t || {} : {};
      const grp = (title, ...els) => h('div', { class: 'gp-g' }, h('div', { class: 'gp-gt' }, title), h('div', { class: 'gp-gb' }, ...els));
      const B = (on, title, content, fn, cls) => h('button', { class: 'gp-b' + (on ? ' on' : '') + (cls ? ' ' + cls : ''), title, onclick: fn }, content);
      const durs = DURS.map(([d, , nm]) => B(c.d === d && c.notes.length, nm + ' (+ acorta, − alarga)', NSV(d), () => setDur(d)));
      const restB = B(!c.notes.length, 'Silencio (R)', NSV(c.d, true), () => { snap(); c.notes = []; st.col++; ensureCol(st.col); changed(); });
      const dotB = B(c.dot, 'Puntillo (.)', h('b', null, '•'), () => { snap(); c.dot = !c.dot; changed(); });
      const triB = B(c.tri, 'Tresillo (/)', h('b', null, '³'), () => { snap(); c.tri = !c.tri; st.tri = c.tri; changed(); });
      const tOn = k => k === 'b05' ? t.b === 0.5 : k === 'b1' ? t.b === 1 : k === 'b15' ? t.b === 1.5 : k === 'b2' ? t.b === 2 : !!t[k];
      const SHORT = { h: 'H/P', sl: '⟋', b05: '↑½', b1: '↑1', b15: '↑1½', b2: '↑2', br: '↑↓', pb: 'PB', pr: 'PR', v: '∿', pm: 'P.M.', x: '✕', harm: '◇', tap: 'T', lr: 'l.r.', acc: '>', gh: '( )' };
      const KEY = { h: 'H', sl: 'S', b1: 'B', v: 'V', pm: 'P', x: 'X', harm: '<', tap: 'T', lr: 'L', acc: 'A', gh: 'O' };
      const techs = TECHS.map(([k, lbl, tip]) => B(tOn(k), lbl + ' · ' + tip + (KEY[k] ? ' (' + KEY[k] + ')' : ''), SHORT[k] || lbl, () => setTech(k), 'tech'));
      const strD = B(c.strum === 'D', 'Rasguear esta columna hacia abajo', '↓', () => { snap(); c.strum = c.strum === 'D' ? null : 'D'; changed(); playColumn(st.col); }, 'tech');
      const strU = B(c.strum === 'U', 'Rasguear esta columna hacia arriba', '↑', () => { snap(); c.strum = c.strum === 'U' ? null : 'U'; changed(); playColumn(st.col); }, 'tech');
      toolBox.append(
        grp('Figura', ...durs, dotB, triB, restB),
        grp('Técnica', ...techs, strD, strU),
        grp('Editar', B(false, 'Insertar un tiempo (Insert)', '＋', () => { snap(); tab.cols.splice(st.col, 0, mkCol(st.dur)); changed(); }), B(false, 'Borrar nota (Supr)', icon('trash'), () => delNote()),
          B(st.adv, 'Avanzar solo al tocar el mástil', '⇥', () => { st.adv = !st.adv; syncTools(); }), B(st.staff !== false, 'Ver pentagrama', '𝄚', () => { st.staff = st.staff === false; draw(); syncTools(); }),
          B(st.showScale, 'Ver la escala en el mástil', '◉', () => { st.showScale = !st.showScale; syncFb(); syncTools(); }), B(false, 'Más herramientas: arpegiar, fraseos, armonizar, transponer…', '⋯', e => toolsMenu(e))));
      // trastes y cuerda en pantalla (en táctil no hay teclado)
      padBox.append(h('div', { class: 'row', style: { gap: '6px' } }, h('span', { class: 'lbl' }, 'Cuerda'), seg(Array.from({ length: TUN.length }, (_, i) => (TUN.length - i) + 'ª ' + SNAME[i]), Math.min(st.s, TUN.length - 1), i => { st.s = i; draw(); syncFb(); syncTools(); })),
        h('div', { class: 'fretpad' }, h('span', { class: 'lbl' }, 'Traste'), ...Array.from({ length: 25 }, (_, f) => h('button', { class: 'btn sm fp' + (n && n.f === f ? ' on' : ''), onclick: () => putNote(st.s, f, true) }, String(f)))),
        h('div', { class: 'small muted gp-keys' }, 'Teclado como en Guitar Pro: números = traste · ←→ tiempo · ↑↓ cuerda · Ctrl+←→ compás · + acorta y − alarga la figura · . puntillo · / tresillo · R silencio · H S B V P X L T A O = técnicas · Insert / Supr · Espacio = ▶'));
    };
    const toolsMenu = e => menu(e.clientX, e.clientY, [{ header: 'Herramientas' },
      { label: '🎸 Arpegiar o rasguear acordes…', run: () => arpDlg() }, { label: '♪ Insertar fraseo de la biblioteca…', run: () => insLick() },
      { label: 'Armonizar el compás en terceras', run: () => harmonize(2) }, { label: 'Armonizar el compás en sextas', run: () => harmonize(5) }, { label: 'Doblar el compás a la octava', run: () => harmonize(7) }, { label: 'Armonizar toda la tablatura en terceras', run: () => harmonize(2, true) },
      { label: 'Transponer +1 semitono', run: () => transpose(1) }, { label: 'Transponer −1 semitono', run: () => transpose(-1) },
      { label: 'Duplicar compás actual', run: () => dupBar() }, { label: 'Borrar compás actual', run: () => delBar() },
      { label: 'Copiar columna (Ctrl+C)', run: () => copyCol() }, { label: 'Pegar columna (Ctrl+V)', run: () => pasteCol() },
      { label: 'Vaciar tablatura', run: () => confirmBox('Vaciar', 'Borrar todas las notas de esta tablatura', 'Vaciar', () => { snap(); tab.cols = [mkCol(st.dur)]; st.col = 0; changed(); }, true) }]);
    let clip = null;
    const copyCol = () => { clip = JSON.parse(JSON.stringify(cur())); toast('Columna copiada'); };
    const pasteCol = () => { if (!clip) return toast('Copia antes una columna'); snap(); tab.cols.splice(st.col + 1, 0, JSON.parse(JSON.stringify(clip))); st.col++; changed(); };
    const barOf = i => bars(tab).find(b => b.cols.includes(i));
    const dupBar = () => { const b = barOf(st.col); if (!b) return; snap(); const copy = b.cols.map(i => JSON.parse(JSON.stringify(tab.cols[i]))); tab.cols.splice(b.cols[b.cols.length - 1] + 1, 0, ...copy); changed(); toast('Compás duplicado'); };
    const delBar = () => { const b = barOf(st.col); if (!b) return; snap(); tab.cols.splice(b.cols[0], b.cols.length); if (!tab.cols.length) tab.cols.push(mkCol(st.dur)); st.col = Math.min(b.cols[0], tab.cols.length - 1); changed(); };
    const transpose = d => {
      snap(); for (const c of tab.cols) for (const n of c.notes) { let f = n.f + d, s = n.s; if (f < 0 && s > 0) { s--; f += TUN[s + 1] - TUN[s]; } if (f > 22 && s < 5) { f -= TUN[s + 1] - TUN[s]; s++; } if (f >= 0 && !c.notes.some(m => m !== n && m.s === s)) { n.f = f; n.s = s; } }
      tab.key = T.mod12(tab.key + d); keySel.value = tab.key; changed();
    };
    const placeMidi = (midi, near, avoid) => { let best = null; for (let s = 0; s < TUN.length; s++) { if (avoid && avoid.has(s)) continue; const f = midi - TUN[s]; if (f < 0 || f > 22) continue; const sc = Math.abs(f - near) + (f === 0 ? 1.5 : 0); if (!best || sc < best.sc) best = { s, f, sc }; } return best; };
    const harmonize = (deg, all) => {
      const only = all ? null : new Set((barOf(st.col) || { cols: [] }).cols);
      let sc = scaleOf(tab); if (sc.semis.length !== 7) sc = T.SCALES.find(x => x.name === (sc.semis.includes(3) && !sc.semis.includes(4) ? 'Menor natural' : 'Mayor')) || T.SCALES[0];
      const semis = sc.semis; let n2 = 0; snap();
      for (const [ci, c] of tab.cols.entries()) {
        if (only && !only.has(ci)) continue;
        if (c.notes.length !== 1) continue; const n = c.notes[0]; const m = midiOf(n);
        let add;
        if (deg === 7) add = m + 12;
        else {
          const rel = T.mod12(m - tab.key); let idx = 0, bd = 99; semis.forEach((x, i) => { const d = Math.abs(x - rel); if (d < bd) { bd = d; idx = i; } });
          const tgt = idx + deg; const oct = Math.floor(tgt / semis.length); add = m - rel + semis[tgt % semis.length] + oct * 12 + (rel - semis[idx]);
        }
        let p = null; for (let s2 = n.s + 1; s2 < TUN.length; s2++) { const f2 = add - TUN[s2]; if (f2 >= 0 && f2 <= 22 && Math.abs(f2 - n.f) <= 5 && (!p || Math.abs(f2 - n.f) < Math.abs(p.f - n.f))) p = { s: s2, f: f2 }; }
        if (!p) p = placeMidi(add, n.f, new Set([n.s]));
        if (p) { const t2 = { ...(n.t || {}) }; delete t2.h; c.notes.push({ s: p.s, f: p.f, t: t2 }); n2++; }
      }
      changed(); toast(n2 ? 'Armonizadas ' + n2 + ' notas' : 'No hay notas sueltas que armonizar (columnas de una sola nota)');
    };
    // arpegio de acorde
    const PATTERNS = [['Ascendente', s => s], ['Descendente', s => [...s].reverse()], ['Sube y baja', s => [...s, ...[...s].reverse().slice(1, -1)]],
      ['p-i-m-a-m-i', s => { const t = s.slice(-3); return [s[0], t[0], t[1], t[2], t[1], t[0]]; }],
      ['Travis', s => { const b1 = s[0], b2 = s[Math.min(2, s.length - 1)] === s[0] ? s[1] : s[Math.min(2, s.length - 1)]; const hi = s.slice(-2); return [[b1], [hi[0]], [b2], [hi[1]], [b1], [hi[0]], [b2], [hi[1]]]; }],
      ['Bajo + acorde', s => { const up = s.slice(-3); return [[s[0]], up, [s[1] != null ? s[1] : s[0]], up]; }], ['Bloque', s => [s]]];
    // arpegiar o rasguear una serie de acordes elegidos
    const progPicker = onPick => pickProg(tab.key, onPick);
    // 🎤 melodía / lick / arpegio tocado con la guitarra → notas en la tablatura
    // dónde tienes la mano: el sonido no dice la cuerda, así que eliges la zona del mástil y las notas se colocan ahí
    const posRow = redraw => { const P = ['auto', 0, 3, 5, 7, 9, 12]; const L = ['Automática', 'Al aire (0–4)', 'Traste 3', 'Traste 5', 'Traste 7', 'Traste 9', 'Traste 12'];
      return h('div', { class: 'col', style: { marginBottom: '10px' } }, h('label', { class: 'lbl' }, '¿Dónde tocabas en el mástil?'),
        seg(L, Math.max(0, P.indexOf(G.Listen.position)), i => { G.Listen.position = P[i]; try { localStorage.setItem('armonia.pos', String(P[i])); } catch (e) { /* */ } redraw(); }),
        h('small', { class: 'muted' }, 'La misma nota está en varias cuerdas: elige la zona donde tenías la mano y verás tus trastes.')); };
    const takeRow = res => res && res.x ? h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn sm ghost', onclick: () => G.Listen.saveTake(res.x, res.sr, 'Toma-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')) }, '💾 Guardar el audio de esta toma')) : '';
    const techTxt = t => { t = t || {}; const r = []; if (t.h) r.push('ligado'); if (t.sl) r.push('slide'); if (t.b) r.push('bend ' + (t.b === 0.5 ? '½' : t.b === 1 ? '1' : '1½')); if (t.br) r.push('bend y soltar'); if (t.v) r.push('vibrato'); return r.length ? ' (' + r.join(', ') + ')' : ''; };
    const recNotes = () => {
      if (!G.Listen) return;
      /* precisión al grabar: cada nota toma la figura de lo que sonó */ let grid = 16;
      const o = { title: '🎤 Grabar una melodía, un lick o un arpegio', sub: 'Toca al ritmo de la claqueta. Cada nota que suene se escribe en la tablatura (en la cuerda y traste más cómodos), donde está el cursor.',
        bpm: tab.bpm, beats: tab.beats, beatSec: b => 60 / b * (4 / tab.unit), bars: 2,
        extra: () => h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Ajustar a'), seg(['Negras', 'Corcheas', 'Semicorcheas'], [4, 8, 16].indexOf(grid), i => grid = [4, 8, 16][i]), h('small', { class: 'muted' }, 'La nota más corta que se escribe. Las notas largas y los silencios salen con su duración (negras, blancas…).')),
        melody: true, board: scaleBoard(curBarIdx()), boardTitle: 'Escala ' + T.disp(T.FLAT[tab.key]) + ' ' + (tab.scale || '').toLowerCase() + ' en el mástil',
        analyse: (x, sr, a) => ({ ns: G.Listen.notes(x, sr, { mono: G.Listen.melodyMode !== 'poly' }), a, x, sr }),
        render: (res, box0, close) => { const box = h('div'); box0.append(box); const redraw = () => { box.innerHTML = '';
          const q = 60 / o.bpm; const cols = G.Listen.notesToCols(res.ns, q, 4 / grid, barLen(tab), res.a.bars);
          const nn = cols.filter(c => c.notes.length);
          if (!nn.length) { box.append(h('div', { class: 'hint' }, 'No he distinguido notas. Toca más cerca del micrófono, nota a nota y dejando sonar cada una.'), takeRow(res)); return; }
          box.append(posRow(redraw));
          const NM = m => T.disp(T.FLAT[T.mod12(m)]) + (Math.floor(m / 12) - 1);
          box.append(h('div', { class: 'hint' }, 'He oído ' + nn.reduce((a, c) => a + c.notes.length, 0) + ' notas:'),
            h('div', { class: 'rec-notes' }, ...nn.map(c => h('span', { class: 'chip' }, c.notes.map(n => NM(TUN[n.s] + n.f) + ' · ' + SNAME[n.s] + ' ' + n.f + techTxt(n.t)).join(' + ')))),
            h('div', { class: 'row', style: { marginTop: '12px', gap: '8px' } },
              h('button', { class: 'btn sm', onclick: () => { const ev = []; let t = 0; cols.forEach(c => { c.notes.forEach(n => ev.push([TUN[n.s] + n.f, t])); t += qLen(c) * q; }); Audio.init().then(() => ev.forEach(([m, tt]) => Audio.note(m, tt, 0.85))); } }, '▶ Escuchar'),
              h('button', { class: 'btn gold', onclick: () => {
                snap(); tab.bpm = o.bpm;
                const empty = tab.cols.length === 1 && !tab.cols[0].notes.length;
                if (empty) tab.cols = cols.concat([mkCol(st.dur)]); else tab.cols.splice(st.col + 1, 0, ...cols);
                st.col = empty ? 0 : st.col + 1; close(); changed(); toast('Notas escritas en la tablatura'); } }, '✎ Escribir en la tablatura')), takeRow(res));
        }; redraw(); } };
      G.Listen.recDialog(o);
    };
    const arpDlg = (preset) => modal((b, close) => {
      let list = preset && preset.length ? preset : [{ root: tab.key, q: 'maj', shape: 0 }], mode = 0, pat = 0, sp = 0, dur = 8, barsPer = 1, reps = 1;
      let addRoot = tab.key, addQ = 'maj';
      const qs = ['maj', 'm', '7', 'maj7', 'm7', 'sus2', 'sus4', 'add9', '6', 'm6', '9', 'm7b5', 'dim', 'aug', '5'];
      const shapesOf = c => V.forChord(c.root, c.q);
      const fretsOf = c => { const sh = shapesOf(c); return sh[Math.min(c.shape, sh.length - 1)]; };
      const nameOf = c => T.disp(T.FLAT[c.root]) + T.Q.get(c.q).sym;
      const listBox = h('div', { class: 'cards' });
      const patFor = i => { const c = list[i]; modal((b2, close2) => { b2.append(G.UI.header('Arpegio para ' + nameOf(c), 'Cada acorde puede llevar un arpegio distinto. «El general» usa el patrón elegido abajo.', close2),
          h('div', { class: 'chips' }, h('button', { class: 'chip' + (c.pat == null ? ' on' : ''), onclick: () => { delete c.pat; close2(); renderList(); } }, 'El general'),
            ...PATTERNS.map((p2, k) => h('button', { class: 'chip' + (c.pat === k ? ' on' : ''), onclick: () => { c.pat = k; close2(); renderList(); } }, p2[0]))),
          h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: () => { list.forEach(x => { if (c.pat == null) delete x.pat; else x.pat = c.pat; }); close2(); renderList(); toast('Aplicado a todos'); } }, 'Aplicar a todos los acordes'), h('button', { class: 'btn primary', onclick: close2 }, 'Listo'))); }, { size: 'sm' }); };
      const renderList = () => {
        listBox.innerHTML = '';
        if (!list.length) listBox.append(h('div', { class: 'hint' }, 'Añade acordes o tráelos de tu canción.'));
        const kn0 = T.KEY_MAJOR[tab.key];
        list.forEach((c, i) => listBox.append(h('div', { class: 'ccard mini', title: 'Toca para cambiar el acorde · ✕ quitar', onclick: () => chooseAbs({ kn: kn0, title: 'Acorde ' + (i + 1), cur: c, okLabel: 'Cambiar a',
            actions: [{ label: 'Otra forma (digitación)', run: () => { c.shape = (c.shape + 1) % shapesOf(c).length; renderList(); soundChord(fretsOf(c)); } }, { label: '🎸 Su propio arpegio…', run: () => patFor(i) }, { label: 'Quitar', danger: true, run: () => { list.splice(i, 1); renderList(); } }] }, nc => { if (c.pat != null) nc.pat = c.pat; list[i] = nc; renderList(); soundChord(fretsOf(nc)); }) },
          h('div', { class: 'x', onclick: e => { e.stopPropagation(); list.splice(i, 1); renderList(); } }, '✕'), h('div', { class: 'nm' }, nameOf(c)), chordDiagram(fretsOf(c), { root: c.root, w: 70, h: 82 }), h('div', { class: 'rn' }, 'forma ' + (c.shape + 1) + '/' + shapesOf(c).length), h('button', { class: 'chip mini' + (c.pat != null ? ' on' : ''), style: { marginTop: '4px', fontSize: '10.5px' }, title: 'Arpegio de este acorde', onclick: e => { e.stopPropagation(); patFor(i); } }, '🎸 ' + (c.pat != null ? PATTERNS[c.pat][0] : 'el general')))));
        listBox.append(h('div', { class: 'ccard mini add-card', title: 'Añadir un acorde', onclick: () => chooseAbs({ kn: kn0, title: 'Añadir acorde', okLabel: 'Añadir' }, nc => { list.push(nc); renderList(); soundChord(fretsOf(nc)); }) }, h('div', { class: 'plus' }, '+'), h('div', { class: 'rn' }, 'Añadir acorde')));
      };
      const fromItems = its => { const l = its.filter(it => it.frets && it.name !== '—').map(it => ({ root: it.rootPc, q: it.q, shape: Math.max(0, shapesOfIdx(it)) })); if (!l.length) return toast('No hay acordes ahí'); list = l; renderList(); };
      const shapesOfIdx = it => V.forChord(it.rootPc, it.q).findIndex(f => f.join() === it.frets.join());
      const srcSong = () => { const song = S.song; if (!song) return toast('Aún no tienes canción en Componer'); const si = Math.min(App.screens.componer.sel.sec || 0, song.sections.length - 1); const { items } = G.Compose.buildItems(song, si); const seen = []; fromItems(items.filter(it => !it.held)); void seen; };
      const srcProg = () => progPicker(its => fromItems(its));
      const srcStrum = () => { if (!S.strum) return toast('Aún no hay acordes en el editor de rasgueos'); fromItems(S.strum.chords.map(t => itemFor(T.parseRoman(t), T.KEY_MAJOR[S.strum.key]))); };
      const srcKey = () => { const kn = T.KEY_MAJOR[tab.key]; fromItems(['I', 'V', 'vi', 'IV'].map(t => itemFor(T.parseRoman(t), kn))); };
      const qChips = chips(qs.map(x => x === 'maj' ? 'Mayor' : x === 'm' ? 'menor' : x === 'dim' ? 'dim' : x === 'aug' ? 'aum' : T.Q.get(x).sym), 0, i => addQ = qs[i], 'mini');
      const modeBox = h('div');
      const renderMode = () => {
        modeBox.innerHTML = '';
        if (mode === 0) modeBox.append(h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Patrón general (cada acorde puede llevar el suyo: botón 🎸 en su tarjeta)'), chips(PATTERNS.map(p => p[0]), pat, i => pat = i),
          h('div', { class: 'row' }, h('label', { class: 'lbl' }, 'Figura'), seg(['Corcheas', 'Semicorcheas', 'Tresillos'], [8, 16, 'T'].indexOf(dur), i => dur = [8, 16, 'T'][i]))));
        else modeBox.append(h('div', { class: 'col' }, h('label', { class: 'lbl' }, 'Rasgueo (de la biblioteca y tus ★ ritmos)'), chips(strumChoices().map(x => x[0]), sp, i => sp = i)));
      };
      b.append(header('Arpegiar o rasguear acordes', 'Elige los acordes (toca uno para cambiar su forma), el patrón y se escribe la tablatura: un acorde por compás con su diagrama encima.', close),
        h('div', { class: 'row', style: { marginBottom: '10px' } }, h('span', { class: 'lbl' }, 'Traer acordes de:'),
          h('button', { class: 'btn sm', onclick: srcSong }, icon('compose'), 'Mi canción (sección elegida)'), h('button', { class: 'btn sm primary', onclick: srcProg }, icon('prog'), 'Una progresión de la app…'),
          h('button', { class: 'btn sm', onclick: srcStrum }, '⇅ Rasgueos'), h('button', { class: 'btn sm', onclick: srcKey }, 'I–V–vi–IV')),
        listBox,
        h('div', { class: 'panel pad', style: { margin: '12px 0', background: 'rgba(255,255,255,.02)' } }, h('div', { class: 'ttl' }, 'Añadir acorde'),
          G.UI.keyPicker(addRoot, false, i => { addRoot = T.pcOf(T.KEY_MAJOR[i]); }), h('div', { style: { height: '8px' } }), qChips,
          h('div', { class: 'row', style: { marginTop: '8px' } }, h('button', { class: 'btn sm primary', onclick: () => { list.push({ root: addRoot, q: addQ, shape: 0 }); renderList(); soundChord(V.forChord(addRoot, addQ)[0]); } }, icon('plus'), 'Añadir'),
            h('button', { class: 'btn sm', onclick: () => { list = []; renderList(); } }, 'Vaciar lista'))),
        seg(['🎸 Arpegio', '⇅ Rasgueo'], 0, i => { mode = i; renderMode(); }), h('div', { style: { height: '10px' } }), modeBox,
        h('div', { class: 'row', style: { marginTop: '10px' } }, h('label', { class: 'lbl' }, 'Compases por acorde'), seg(['½', '1', '2', '4'], 1, i => barsPer = [0.5, 1, 2, 4][i]), h('label', { class: 'lbl' }, 'Repetir'), seg(['×1', '×2', '×4'], 0, i => reps = [1, 2, 4][i])),
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => {
          if (!list.length) return toast('Añade algún acorde');
          const out = [];
          for (let r = 0; r < reps; r++) for (const c of list) {
            const f = fretsOf(c); const snd = []; for (let s2 = 0; s2 < 6; s2++) if (f[s2] >= 0) snd.push(s2);
            const name = nameOf(c); const first = out.length;
            if (mode === 0) {
              const seq = PATTERNS[c.pat != null ? c.pat : pat][1](snd).map(x => Array.isArray(x) ? x : [x]);
              const d = dur === 'T' ? 8 : dur; const tri = dur === 'T'; const count = Math.max(1, Math.round(barLen(tab) * barsPer / qLen({ d, dot: false, tri })));
              for (let k = 0; k < count; k++) { const ss = seq[k % seq.length]; out.push({ d, dot: false, tri, notes: ss.map(s2 => ({ s: s2, f: f[s2], t: {} })) }); }
            } else {
              const [, beats, steps, , g] = strumChoices()[sp]; const per = steps / beats; const d = per >= 4 ? 16 : per === 3 ? 8 : 8; const tri = per === 3 && tab.unit === 4;
              const count = Math.max(1, Math.round(steps * barsPer));
              for (let k = 0; k < count; k++) {
                const ch = g.charAt(k % g.length); const col = { d, dot: false, tri, notes: [] };
                if ('DdUu'.includes(ch)) { const set = ch === 'U' || ch === 'u' ? snd.slice(-4) : snd; col.notes = set.map(s2 => ({ s: s2, f: f[s2], t: ch === 'd' || ch === 'u' ? { gh: 0 } : {} })); col.strum = ch.toUpperCase() === 'U' ? (ch === 'u' ? 'u' : 'U') : (ch === 'd' ? 'd' : 'D'); }
                else if (ch === 'X') { col.notes = snd.map(s2 => ({ s: s2, f: f[s2], t: { x: 1 } })); col.strum = 'D'; }
                else if (ch === 'P' || ch === 'p') col.notes = snd.slice(0, 3).map(s2 => ({ s: s2, f: f[s2], t: { pm: 1 } }));
                else if (ch === 'S' || ch === 's') { col.notes = snd.slice(-4).map(s2 => ({ s: s2, f: f[s2], t: { pm: 1 } })); col.strum = 'D'; }
                else if (ch >= '1' && ch <= '6') { const s2 = snd[Math.min(snd.length - 1, ch.charCodeAt(0) - 49)]; col.notes = [{ s: s2, f: f[s2], t: {} }]; }
                out.push(col);
              }
            }
            out[first].chord = name;
          }
          snap(); if (!cur().notes.length) tab.cols.splice(st.col, 1);
          const at = Math.min(st.col, tab.cols.length); tab.cols.splice(at, 0, ...out); st.col = at + out.length; ensureCol(st.col);
          close(); changed(); toast((mode === 0 ? 'Arpegio' : 'Rasgueo') + ' escrito: ' + list.map(nameOf).join(' – ') + (reps > 1 ? ' ×' + reps : ''));
        } }, 'Escribir en la tablatura')));
      renderList(); renderMode();
    }, { size: 'lg' });
    const strumChoices = () => [...STRUM_LIB, ...Rhythm.USER.filter(r => /[DdUuX]/.test(r.gtr)).map(r => ['★ ' + r.name, r.beats, r.steps, r.swing, r.gtr])];
    // fraseo de la biblioteca
    const insLick = () => lickPicker({ title: 'Insertar fraseo en la tablatura', style: 'Blues' }, l => {
      if (!l) return; const dia = T.diatonicMap(l.scale); const steps = l.steps;
      const base = steps <= 8 ? 8 : steps % 3 === 0 && steps <= 12 ? 'T' : 16;
      const d = base === 'T' ? 8 : base, tri = base === 'T';
      let near = placeMidi(T.melRoot(tab.key) + 12, 7) ? 7 : 5; const cols = [];
      const STEP = { 16: 1, 8: 2 };
      for (let i = 0; i < steps; i++) {
        const ch = l.mel[i]; if (ch === '-') { if (!cols.length) cols.push({ d, tri, dot: false, notes: [] }); else cols.push({ d, tri, dot: false, notes: [], hold: true }); continue; }
        const midi = P.melodyNote(ch.charCodeAt(0), { rootPc: tab.key, q: 'maj' }, tab.key, dia); if (midi <= 0) { cols.push({ d, tri, dot: false, notes: [] }); continue; }
        const p = placeMidi(midi, near); if (!p) { cols.push({ d, tri, dot: false, notes: [] }); continue; }
        near = (near * 2 + p.f) / 3;
        const a = l.art[i]; const t = a === '/' ? { sl: 1 } : a === 'b' ? { b: 0.5 } : a === 'B' ? { b: 1 } : a === 'r' ? { br: 1 } : a === 'h' ? { h: 1 } : a === 'v' ? { v: 1 } : {};
        cols.push({ d, tri, dot: false, notes: [{ s: p.s, f: p.f, t }] });
      }
      // une los huecos con la nota anterior (duraciones más largas cuando encajan)
      const merged = [];
      for (const c of cols) {
        const last = merged[merged.length - 1];
        if (c.hold && last && !last.tri) { const ln = qLen(last) + qLen(c); const fit = DURS.find(([dd]) => Math.abs(4 / dd - ln) < 1e-6); const fitDot = DURS.find(([dd]) => Math.abs(6 / dd - ln) < 1e-6); if (fit) { last.d = fit[0]; last.dot = false; continue; } if (fitDot && !last.dot) { last.d = fitDot[0]; last.dot = true; continue; } }
        delete c.hold; merged.push(c);
      }
      snap(); if (!cur().notes.length) tab.cols.splice(st.col, 1);
      const at = Math.min(st.col, tab.cols.length); tab.cols.splice(at, 0, ...merged); st.col = at + merged.length; ensureCol(st.col);
      if (tab.name === G.I18n.t('Mi frase')) { tab.name = l.name; name.value = l.name; tab.scale = l.scaleName; scSel.value = l.scaleName; }
      changed(); toast('Fraseo insertado: ' + l.name);
    });

    // ── dibujo de la tablatura
    const cv = h('canvas', { class: 'tabsheet', tabindex: 0 }); const wrap = h('div', { class: 'panel tab-sheet-wrap' }, cv);
    let layout = [], bkLayout = [];
    const COLW = c => Math.max(isMobile() ? 24 : 28, { 1: 92, 2: 66, 4: 48, 8: 36, 16: 30, 32: 27 }[c.d] * (c.dot ? 1.15 : 1)) * (drawZoom || st.zoom);
    let drawZoom = 0;
    // ── pentagrama (como en Guitar Pro: partitura arriba y tablatura abajo). La guitarra se escribe una octava más alta de lo que suena.
    const keySig = () => { const minor = /menor|e[óo]lic|d[óo]ric|frigi|locri|blues/i.test(tab.scale || ''); const M = T.mod12(tab.key + (minor ? 3 : 0)); return { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 1: -5, 8: -4, 3: -3, 10: -2, 5: -1 }[M]; };
    const SH_L = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], SH_A = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0], FL_L = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6], FL_A = [0, -1, 0, -1, 0, 0, -1, 0, -1, 0, -1, 0];
    const spell = (midi, ks) => { const w = midi + 12, pc = T.mod12(w), oct = Math.floor(w / 12) - 1; const L = ks >= 0 ? SH_L : FL_L, A = ks >= 0 ? SH_A : FL_A; return { step: oct * 7 + L[pc], letter: L[pc], acc: A[pc] }; };
    const ksAcc = ks => { const a = [0, 0, 0, 0, 0, 0, 0]; const SO = [3, 0, 4, 1, 5, 2, 6], FO = [6, 2, 5, 1, 4, 0, 3]; for (let i = 0; i < Math.abs(ks); i++) a[ks > 0 ? SO[i] : FO[i]] = ks > 0 ? 1 : -1; return a; };
    const drawClef = (c, x, yG, LS) => { // clave de sol dibujada (no depende de fuentes)
      c.save(); c.strokeStyle = '#dfe4ff'; c.lineWidth = 1.7; c.lineCap = 'round'; const u = LS;
      c.beginPath(); c.moveTo(x + 6, yG + 3.4 * u); c.bezierCurveTo(x + 9, yG + 3.9 * u, x + 3, yG + 4.6 * u, x + 1.5, yG + 3.7 * u);
      c.moveTo(x + 6.5, yG + 3.4 * u); c.lineTo(x + 7.5, yG - 4.6 * u); c.bezierCurveTo(x + 8, yG - 5.6 * u, x + 12, yG - 5.2 * u, x + 10.5, yG - 3.6 * u);
      c.bezierCurveTo(x + 9, yG - 1.8 * u, x - 0.5, yG - 0.2 * u, x + 0.5, yG + 1.3 * u); c.bezierCurveTo(x + 1.5, yG + 2.6 * u, x + 11, yG + 2.4 * u, x + 11, yG + 0.6 * u);
      c.bezierCurveTo(x + 11, yG - 0.6 * u, x + 6, yG - 1 * u, x + 4.5, yG + 0.2 * u); c.stroke(); c.restore(); };
    const accGlyph = (c, a, x, y) => { c.fillStyle = '#dfe4ff'; c.font = '700 15px ' + getComputedStyle(document.body).fontFamily; c.textAlign = 'center'; c.fillText(a > 0 ? '♯' : a < 0 ? '♭' : '♮', x, y + 5); };
    const restGlyph = (c, d, x, yTop, LS) => { c.save(); c.fillStyle = c.strokeStyle = 'rgba(223,228,255,.85)'; c.lineWidth = 2;
      if (d === 1) c.fillRect(x - 5, yTop + LS, 10, LS / 2); else if (d === 2) c.fillRect(x - 5, yTop + 2 * LS - LS / 2, 10, LS / 2);
      else if (d === 4) { c.beginPath(); c.moveTo(x - 2, yTop + 0.6 * LS); c.lineTo(x + 3, yTop + 1.5 * LS); c.lineTo(x - 2, yTop + 2.3 * LS); c.lineTo(x + 3, yTop + 3.1 * LS); c.quadraticCurveTo(x - 4, yTop + 2.9 * LS, x, yTop + 3.9 * LS); c.stroke(); }
      else { const fl = d >= 32 ? 3 : d >= 16 ? 2 : 1; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + 4, yTop + 1.2 * LS); c.lineTo(x - 1, yTop + (2.6 + fl * 0.5) * LS); c.stroke(); for (let k = 0; k < fl; k++) { c.beginPath(); c.arc(x - 2 - k * 1.5, yTop + (1.4 + k) * LS, 1.9, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - 2 - k * 1.5, yTop + (1.4 + k) * LS); c.quadraticCurveTo(x + 1, yTop + (1.8 + k) * LS, x + 4 - k, yTop + (1.2 + k) * LS); c.stroke(); } }
      c.restore(); };
    function draw(target, width, print) {
      if (!target) { try { if (TR.edit === 'bass') paintBass(); } catch (e) { /* aún sin pistas */ } }
      const cv2 = target || cv; const W = width || wrap.clientWidth - 24; if (W <= 0) return;
      const d = target ? 2 : devicePixelRatio || 1; const DIAG = print ? 62 : 0; const BK = tab.backing && tab.backing.chords && tab.backing.chords.length ? 66 : 0;
      const STAFF = st.staff !== false, LS = 7, NOT = STAFF ? 122 : 0, KS = keySig(), KSA = ksAcc(KS);
      const TOP = 56 + DIAG + NOT, GAP = 17, RH = TOP + GAP * 5 + (STAFF ? 34 : 70) + BK; const X0 = 36 + (STAFF ? 30 + Math.abs(KS) * 7 : 0);
      const bs = bars(tab); const rows = [[]]; let x = X0;
      for (const b of bs) { const bw = b.cols.reduce((a, ci) => a + COLW(tab.cols[ci]), 0) + 18; if (x + bw > W && rows[rows.length - 1].length) { rows.push([]); x = X0; } rows[rows.length - 1].push({ b, x, w: bw }); x += bw; }
      const H = rows.length * RH + 10;
      cv2.width = W * d; cv2.height = H * d; if (!target) { cv2.style.width = W + 'px'; cv2.style.height = H + 'px'; }
      const c = cv2.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); if (!target) { layout = []; bkLayout = []; }
      const LBL = '#c9d0f0';
      rows.forEach((row, ri) => {
        const NS = TUN.length; const y0 = ri * RH + TOP; const sy = s => y0 + (NS - 1 - s) * GAP;
        c.font = '700 11px Outfit'; c.fillStyle = 'rgba(180,190,230,.7)'; c.textAlign = 'center';
        for (let s = 0; s < NS; s++) c.fillText(SNAME[s], 14, sy(s) + 4);
        const xEnd = row.length ? row[row.length - 1].x + row[row.length - 1].w : X0;
        c.strokeStyle = 'rgba(200,210,255,.28)'; c.lineWidth = 1;
        for (let s = 0; s < NS; s++) { c.beginPath(); c.moveTo(X0 - 6, sy(s)); c.lineTo(xEnd, sy(s)); c.stroke(); }
        const sTop = ri * RH + DIAG + 36, sBot = sTop + 4 * LS; const stepY = st2 => sBot - (st2 - 30) * LS / 2;
        if (STAFF) {
          c.strokeStyle = 'rgba(223,228,255,.55)'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(6, sTop + k * LS); c.lineTo(xEnd, sTop + k * LS); c.stroke(); }
          c.beginPath(); c.moveTo(6, sTop); c.lineTo(6, sBot); c.stroke();
          drawClef(c, 10, sBot - LS, LS);
          const KSP = KS > 0 ? [38, 35, 39, 36, 33, 37, 34] : [34, 37, 33, 36, 32, 35, 31]; for (let k = 0; k < Math.abs(KS); k++) accGlyph(c, KS, 34 + k * 7, stepY(KSP[k]));
          if (ri === 0) { c.fillStyle = '#eef1ff'; c.font = '800 13px Outfit'; c.textAlign = 'center'; const tx = X0 - 8; c.fillText(String(tab.beats), tx, sTop + 2 * LS - 2); c.fillText(String(tab.unit), tx, sBot - 1); }
        }
        if (ri === 0) { c.fillStyle = LBL; c.font = '800 15px Outfit'; c.textAlign = 'left'; c.fillText(tab.beats + '/' + tab.unit, X0 - 32, y0 - 24); }
        for (const { b, x: bx, w } of row) {
          const bi = bs.indexOf(b);
          // pentagrama: barra de compás, alteraciones del compás y grupos de corcheas unidas por barra (como en Guitar Pro)
          const accMem = {}, grpOf = {}, stemInfo = {};
          if (STAFF) {
            c.strokeStyle = 'rgba(223,228,255,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(bx + w, sTop); c.lineTo(bx + w, sBot); c.stroke();
            let gcur = []; const flush = () => { if (gcur.length > 1) gcur.forEach(ci => grpOf[ci] = gcur); gcur = []; };
            b.cols.forEach(ci => { const col = tab.cols[ci]; const ok = col.notes.length && col.d >= 8; const beat = Math.floor(qPos(ci) / beatQ() + 1e-6);
              if (ok && gcur.length && Math.floor(qPos(gcur[gcur.length - 1]) / beatQ() + 1e-6) === beat && !!tab.cols[gcur[0]].tri === !!col.tri) gcur.push(ci); else { flush(); if (ok) gcur.push(ci); } }); flush();
          }
          const headsOf = col => col.notes.map(n => spell(midiOf(n), KS)).sort((p1, p2) => p1.step - p2.step);
          const dirOf = ci => { const g = grpOf[ci] || [ci]; const all = g.flatMap(k => headsOf(tab.cols[k]).map(x => x.step)); return all.length ? all.reduce((a2, b2) => a2 + b2, 0) / all.length < 34 : true; };
          const beamY = (ci, up) => { const g = grpOf[ci] || [ci]; const ys = g.map(k => { const hs = headsOf(tab.cols[k]); return up ? stepY(hs[hs.length - 1].step) - 3.5 * LS : stepY(hs[0].step) + 3.5 * LS; }); return up ? Math.min(...ys, sTop + 2 * LS) : Math.max(...ys, sTop + 2 * LS); };
          c.strokeStyle = 'rgba(200,210,255,.55)'; c.beginPath(); c.moveTo(bx + w, sy(NS - 1)); c.lineTo(bx + w, sy(0)); c.stroke();
          c.fillStyle = 'rgba(180,190,230,.5)'; c.font = '600 10px Outfit'; c.textAlign = 'left'; c.fillText(String(bi + 1), bx + 2, sy(NS - 1) - 8);
          if (b.open && !print) { c.fillStyle = 'rgba(255,200,87,.06)'; c.fillRect(bx, sy(NS - 1) - 4, w, GAP * (NS - 1) + 8); }
          if (BK) { const ch = tab.backing.chords[bi % tab.backing.chords.length]; if (ch) { const fr = V.forChord(ch.root, ch.q); const ff = fr[Math.min(ch.shape || 0, fr.length - 1)]; const ly = sy(0) + 66; c.fillStyle = 'rgba(62,230,255,.07)'; c.fillRect(bx + 2, ly - 4, w - 4, 58); c.fillStyle = '#9ff3ff'; c.font = '800 13px Outfit'; c.textAlign = 'left'; c.fillText(T.disp(T.FLAT[ch.root]) + T.Q.get(ch.q).sym, bx + 10, ly + 14); G.UI.drawMiniDiag(c, ff, bx + 66, ly + 10, 28, 34, ch.root, false); c.fillStyle = 'rgba(180,190,230,.55)'; c.font = '600 9px Outfit'; c.fillText(tab.link ? 'toca aquí' : 'acorde', bx + 10, ly + 28); const lbl = tab.link && tab.link.bars[bi] && tab.link.bars[bi].label; if (lbl) { c.fillStyle = '#ffd166'; c.font = '800 11px Outfit'; c.textAlign = 'right'; c.fillText(lbl.toUpperCase(), bx + w - 8, ly + 14); c.textAlign = 'left'; } bkLayout.push({ bi, x0: bx, x1: bx + w, y0: ly - 4, y1: ly + 54 }); } }
          if (print) { // forma del acorde del compás (unión de las notas del compás) encima
            const shape = [-1, -1, -1, -1, -1, -1]; let lab = null;
            for (const ci of b.cols) { const col = tab.cols[ci]; if (col.chord && !lab) lab = col.chord; for (const n of col.notes) if (shape[n.s] < 0 && !(n.t && n.t.x)) shape[n.s] = n.f; }
            const cnt = shape.filter(f => f >= 0).length;
            if (cnt >= 3 || lab) { const nm = lab || chordNameOf(shape); c.fillStyle = '#eef1ff'; c.font = '700 12px Outfit'; c.textAlign = 'left'; if (nm) c.fillText(nm, bx + 8, y0 - TOP + 13); G.UI.drawMiniDiag(c, shape, bx + 18, y0 - TOP + 24, 30, 34, null, false); }
          }
          let cx = bx + 12;
          b.cols.forEach(ci => {
            const col = tab.cols[ci]; const cw = COLW(col); const mx = cx + cw / 2; layout.push({ ci, x0: cx, x1: cx + cw, y0: sy(NS - 1) - GAP / 2, y1: sy(0) + GAP / 2, sy });
            const isCur = ci === st.col, isPlay = ci === playCol;
            if (target) { /* sin cursor al imprimir */ } else if (isPlay) { c.fillStyle = 'rgba(255,200,87,.18)'; c.fillRect(cx, y0 - 40, cw, RH - 24); }
            if (isCur && !target) { c.fillStyle = 'rgba(62,230,255,.12)'; c.fillRect(cx + 1, sy(NS - 1) - GAP / 2, cw - 2, GAP * NS); c.strokeStyle = '#3ee6ff'; c.lineWidth = 1.5; c.strokeRect(mx - 11, sy(st.s) - 8.5, 22, 17); }
            if (col.chord && !print) { c.fillStyle = '#ffc857'; c.font = '700 12px Outfit'; c.textAlign = 'left'; c.fillText(col.chord, cx + 2, y0 - 26); }
            if (STAFF) { // notas en el pentagrama
              if (layout.length && !target) { const L2 = layout[layout.length - 1]; if (L2.ci === ci) L2.ys0 = sTop - 4 * LS; }
              const hs = headsOf(col);
              if (!hs.length) restGlyph(c, col.d, mx, sTop, LS);
              else {
                const up = dirOf(ci); const hx = mx; c.strokeStyle = 'rgba(223,228,255,.7)'; c.lineWidth = 1;
                const lo = hs[0].step, hi = hs[hs.length - 1].step;
                for (let st2 = 28; st2 >= lo; st2 -= 2) { c.beginPath(); c.moveTo(hx - 8, stepY(st2)); c.lineTo(hx + 8, stepY(st2)); c.stroke(); }
                for (let st2 = 40; st2 <= hi; st2 += 2) { c.beginPath(); c.moveTo(hx - 8, stepY(st2)); c.lineTo(hx + 8, stepY(st2)); c.stroke(); }
                const colr = isPlay ? '#ffc857' : isCur ? '#3ee6ff' : '#eef1ff';
                hs.forEach((hd, k) => {
                  const y = stepY(hd.step); const shift = k > 0 && hd.step - hs[k - 1].step === 1 && !hs[k - 1].sh ? (hd.sh = 1, up ? 9 : -9) : 0;
                  const eff = accMem[hd.step] != null ? accMem[hd.step] : KSA[hd.letter];
                  if (eff !== hd.acc) { accGlyph(c, hd.acc, hx - 12 - (shift < 0 ? 9 : 0), y); accMem[hd.step] = hd.acc; }
                  c.save(); c.translate(hx + shift, y); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, 4.6, 3.3, 0, 0, 7);
                  if (col.d >= 4) { c.fillStyle = colr; c.fill(); } else { c.strokeStyle = colr; c.lineWidth = 1.6; c.stroke(); } c.restore();
                  if (col.dot) { c.fillStyle = colr; c.beginPath(); c.arc(hx + 9 + Math.max(0, shift), y - ((hd.step % 2 === 0) ? LS / 2 : 0), 1.6, 0, 7); c.fill(); }
                });
                if (col.d >= 2) {
                  const sx = up ? hx + 4.3 : hx - 4.3; const yEnd = grpOf[ci] ? beamY(ci, up) : (up ? stepY(hi) - 3.5 * LS : stepY(lo) + 3.5 * LS);
                  c.strokeStyle = colr; c.lineWidth = 1.3; c.beginPath(); c.moveTo(sx, up ? stepY(lo) : stepY(hi)); c.lineTo(sx, yEnd); c.stroke();
                  const flags = col.d >= 32 ? 3 : col.d >= 16 ? 2 : col.d >= 8 ? 1 : 0;
                  stemInfo[ci] = { x: sx, y: yEnd, up, flags };
                  if (flags && !grpOf[ci]) for (let k = 0; k < flags; k++) { const yy = yEnd + (up ? k * 5 : -k * 5); c.beginPath(); c.moveTo(sx, yy); c.quadraticCurveTo(sx + 9, yy + (up ? 6 : -6), sx + 6, yy + (up ? 14 : -14)); c.stroke(); }
                }
              }
              if (col.tri && (!grpOf[ci] || grpOf[ci][0] === ci)) { c.fillStyle = 'rgba(223,228,255,.8)'; c.font = '700 10px Outfit'; c.textAlign = 'center'; c.fillText('3', mx, sTop - 3.2 * LS); }
            }
            // técnicas encima de la tablatura
            let above = y0 - 12;
            const notes = [...col.notes].sort((a, b2) => b2.s - a.s);
            const anyT = k => col.notes.some(n => n.t && n.t[k]);
            c.textAlign = 'center';
            if (anyT('pm')) { c.fillStyle = '#ff9a3c'; c.font = '700 9px Outfit'; c.fillText('P.M.', mx, above); above -= 10; }
            if (anyT('lr')) { c.fillStyle = '#9aa3c7'; c.font = '600 9px Outfit'; c.fillText('l.r.', mx, above); above -= 10; }
            if (anyT('acc')) { c.fillStyle = '#fff'; c.font = '800 12px Outfit'; c.fillText('>', mx, above); above -= 10; }
            if (anyT('tap')) { c.fillStyle = '#46f0a2'; c.font = '800 10px Outfit'; c.fillText('T', mx, above); above -= 10; }
            if (anyT('v')) { c.strokeStyle = '#ff4fd8'; c.lineWidth = 1.4; c.beginPath(); for (let k = 0; k <= 16; k++) { const xx = mx - 9 + k * 1.3; const yy = above - 2 + Math.sin(k * 1.2) * 2.4; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); above -= 9; }
            if (col.strum) { const up = col.strum === 'U' || col.strum === 'u'; const ys = notes.length ? sy(notes[0].s) - 6 : sy(NS - 1); const ye = notes.length ? sy(notes[notes.length - 1].s) + 6 : sy(0); c.strokeStyle = '#3ee6ff'; c.lineWidth = 1.6; const xa = cx + 4; c.beginPath(); c.moveTo(xa, up ? ye : ys); c.lineTo(xa, up ? ys : ye); c.stroke(); c.beginPath(); const tip = up ? ys : ye; const sgn = up ? 1 : -1; c.moveTo(xa - 3, tip + sgn * 5); c.lineTo(xa, tip); c.lineTo(xa + 3, tip + sgn * 5); c.stroke(); }
            for (const n of col.notes) {
              const y = sy(n.s); const t = n.t || {}; let txt = String(n.f);
              if (t.x) txt = 'x'; if (t.harm) txt = '<' + n.f + '>'; if (t.gh) txt = '(' + n.f + ')';
              c.font = '700 12px Outfit'; const tw = c.measureText(txt).width + 6;
              c.fillStyle = '#0c1128'; c.fillRect(mx - tw / 2, y - 7, tw, 14);
              c.fillStyle = isPlay ? '#ffc857' : isCur && n.s === st.s ? '#3ee6ff' : t.gh ? '#8890b5' : '#eef1ff'; c.fillText(txt, mx, y + 4);
              // bends
              const bendTxt = t.b ? (t.b === 0.5 ? '½' : t.b === 1 ? 'full' : t.b === 1.5 ? '1½' : '2') : t.br ? 'full' : t.pb ? 'PB' : t.pr ? 'PR' : null;
              if (bendTxt) { c.strokeStyle = '#ffc857'; c.fillStyle = '#ffc857'; c.lineWidth = 1.4; const bx0 = mx + tw / 2 - 1, by = y - 2; c.beginPath(); c.moveTo(bx0, by); c.quadraticCurveTo(bx0 + 9, by, bx0 + 9, y0 - 18 - (sy(NS - 1) - y) * 0); c.stroke(); c.beginPath(); c.moveTo(bx0 + 6, y0 - 14); c.lineTo(bx0 + 9, y0 - 19); c.lineTo(bx0 + 12, y0 - 14); c.fill(); c.font = '700 9px Outfit'; c.fillText(bendTxt, bx0 + 9, y0 - 22); if (t.br || t.pr) { c.beginPath(); c.moveTo(bx0 + 9, y0 - 18); c.quadraticCurveTo(bx0 + 9, by, bx0 + 17, by); c.stroke(); } }
              // ligados y slides respecto a la nota anterior en la misma cuerda
              if (t.h || t.sl) {
                let prevL = [...layout].reverse().find(Lx => Lx.ci < ci && tab.cols[Lx.ci].notes.length); if (prevL && !tab.cols[prevL.ci].notes.some(m => m.s === n.s)) prevL = null;
                if (prevL && prevL.sy === sy) {
                  const pn = tab.cols[prevL.ci].notes.find(m => m.s === n.s); const px = (prevL.x0 + prevL.x1) / 2;
                  if (t.h) { c.strokeStyle = '#3ee6ff'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(px + 4, y - 9); c.quadraticCurveTo((px + mx) / 2, y - 20, mx - 4, y - 9); c.stroke(); c.fillStyle = '#3ee6ff'; c.font = '700 9px Outfit'; c.fillText(n.f >= pn.f ? 'H' : 'P', (px + mx) / 2, y - 18); }
                  if (t.sl) { c.strokeStyle = '#46f0a2'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 8, n.f > pn.f ? y + 4 : y - 4); c.lineTo(mx - 9, n.f > pn.f ? y - 4 : y + 4); c.stroke(); }
                } else if (t.sl) { c.strokeStyle = '#46f0a2'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(mx - 16, y + 5); c.lineTo(mx - tw / 2 - 1, y - 2); c.stroke(); }
              }
            }
            if (!col.notes.length) { c.fillStyle = 'rgba(200,210,255,.35)'; c.font = '700 14px Outfit'; c.fillText(col.d <= 2 ? '▬' : col.d === 4 ? '𝄽' : col.d === 8 ? '𝄾' : '𝄿', mx, sy(2) + 5); }
            // ritmo debajo (solo sin pentagrama: con pentagrama el ritmo se lee arriba, como en Guitar Pro)
            if (!STAFF) {
            const ry = sy(0) + 16; c.strokeStyle = col.notes.length ? '#c9d0f0' : 'rgba(200,210,255,.35)'; c.fillStyle = c.strokeStyle; c.lineWidth = 1.3;
            if (col.d >= 2) { c.beginPath(); c.moveTo(mx, ry); c.lineTo(mx, ry + 26); c.stroke(); }
            const flags = col.d >= 32 ? 3 : col.d >= 16 ? 2 : col.d >= 8 ? 1 : 0;
            const next = tab.cols[ci + 1]; const beamNext = next && b.cols.includes(ci + 1) && col.d >= 8 && next.d >= 8 && Math.floor(qPos(ci) / beatQ()) === Math.floor(qPos(ci + 1) / beatQ());
            const prevB = ci > 0 && b.cols.includes(ci - 1) && tab.cols[ci - 1].d >= 8 && col.d >= 8 && Math.floor(qPos(ci - 1) / beatQ()) === Math.floor(qPos(ci) / beatQ());
            for (let k = 0; k < flags; k++) {
              const yy = ry + 26 - k * 5;
              if (beamNext) { const nw = COLW(next); c.fillRect(mx, yy - 2, cw / 2 + nw / 2, 2.6); }
              else if (!prevB) { c.beginPath(); c.moveTo(mx, yy); c.quadraticCurveTo(mx + 8, yy - 3, mx + 7, yy - 9); c.stroke(); }
            }
            if (col.d === 1 || col.d === 2) { c.beginPath(); c.arc(mx, ry + 30, 3, 0, 7); col.d === 1 ? c.stroke() : c.stroke(); }
            if (col.dot) { c.beginPath(); c.arc(mx + 6, ry + 24, 1.8, 0, 7); c.fill(); }
            if (col.tri) { c.font = '700 9px Outfit'; c.fillText('3', mx, ry + 40); }
            }
            cx += cw;
          });
          // barras de las corcheas en el pentagrama
          if (STAFF) { const done = new Set(); b.cols.forEach(ci => { const g = grpOf[ci]; if (!g || done.has(g)) return; done.add(g);
            const pts = g.map(k => stemInfo[k]).filter(Boolean); if (pts.length < 2) return; c.fillStyle = '#eef1ff';
            for (let lv = 0; lv < 3; lv++) for (let k = 0; k < pts.length; k++) { const p1 = pts[k], p2 = pts[k + 1]; if (p1.flags <= lv) continue; const yy = p1.up ? p1.y + lv * 5 : p1.y - lv * 5 - 3;
              if (p2 && p2.flags > lv) c.fillRect(p1.x, yy, p2.x - p1.x + 1, 3); else if (!(k > 0 && pts[k - 1].flags > lv)) c.fillRect(k + 1 < pts.length ? p1.x : p1.x - 7, yy, 7, 3); } }); }
        }
      });
    }
    const beatQ = () => 4 / tab.unit * (tab.unit === 8 ? 3 : 1);
    const qPos = i => { let q = 0; const bs = bars(tab); const b = bs.find(x => x.cols.includes(i)); for (const ci of b.cols) { if (ci === i) break; q += qLen(tab.cols[ci]); } return q; };
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
      const bh = bkLayout.find(Bx => x >= Bx.x0 && x < Bx.x1 && y >= Bx.y0 && y <= Bx.y1);
      if (bh) { const ch = tab.backing.chords[bh.bi % tab.backing.chords.length]; const kn = T.KEY_MAJOR[tab.key];
        chooseAbs({ kn, mode: /menor|e[óo]lic|d[óo]ric|frigi|blues/i.test(tab.scale || '') ? 5 : 0, title: 'Acorde de fondo · compás ' + (bh.bi + 1), cur: ch, okLabel: 'Cambiar a',
          actions: [{ label: '✎ Escribir aquí', run: () => { const bc = barColsOf(bh.bi); if (bc) { st.col = bc[0]; draw(); syncFb(); syncTools(); } } },
            { label: '🎤 Tocarlo con la guitarra', run: () => recBars(bh.bi) },
            { label: '♪ Lick de la biblioteca', run: () => lickPicker({ title: 'Lick para ' + T.disp(T.FLAT[ch.root]) + T.Q.get(ch.q).sym + ' (compás ' + (bh.bi + 1) + ')', style: (S.song && S.song.style) || 'Blues' }, l => { if (!l) return; snap(); setBar(bh.bi, lickCols(l, ch)); changed(); }) },
            { label: '🎸 Arpegiarlo…', run: () => arpOne(bh.bi) },
            { label: 'Vaciar el compás', run: () => { snap(); setBar(bh.bi, emptyBarCols()); changed(); } },
            { label: '▶ Escuchar', run: () => soundChord(V.forChord(ch.root, ch.q)[ch.shape || 0]) }, { label: 'Otra forma (digitación)', run: () => { snap(); ch.shape = ((ch.shape || 0) + 1) % V.forChord(ch.root, ch.q).length; changed(); } }] },
          nc => { snap(); ch.root = nc.root; ch.q = nc.q; ch.shape = 0; changed(); soundChord(V.forChord(nc.root, nc.q)[0]); }); return; }
      const hit = layout.find(Lx => x >= Lx.x0 && x < Lx.x1 && y >= (Lx.ys0 != null ? Lx.ys0 : Lx.y0 - 30) && y <= Lx.y1 + 40); if (!hit) return;
      st.col = hit.ci; if (y >= hit.y0 - 30) { let s = 0, bd = 1e9; for (let k = 0; k < TUN.length; k++) { const dd = Math.abs(hit.sy(k) - y); if (dd < bd) { bd = dd; s = k; } } st.s = s; }
      draw(); syncFb(); syncTools(); cv.focus();
      const n = noteAt(); if (n) pvNote(midiOf(n), 0.8);
    });
    // teclado
    let digitT = 0, digitBuf = '', digitCol = -1, digitS = -1;
    const keyH = e => {
      // un solo oyente del teclado: antes cada vez que se repintaba la pantalla se añadía otro y una tecla actuaba dos o tres veces
      if (self._keyH !== keyH || S.screen !== 'tablatura' || st.mode !== 0) return;
      if (e.target.matches('input, textarea, select') || document.querySelector('.scrim')) return;
      const k = e.key;
      if (e.ctrlKey && k.toLowerCase() === 'z') { e.preventDefault(); return doUndo(); }
      if (e.ctrlKey && k.toLowerCase() === 'y') { e.preventDefault(); return doRedo(); }
      if (e.ctrlKey && k.toLowerCase() === 'c') { e.preventDefault(); return copyCol(); }
      if (e.ctrlKey && k.toLowerCase() === 'v') { e.preventDefault(); return pasteCol(); }
      // como en Guitar Pro: el número escribe el traste en el tiempo actual (dos cifras seguidas = traste 10–24) y → pasa al siguiente.
      // Con el teclado el cursor no avanza solo: así nunca se juntan ni se descolocan notas tecleadas deprisa.
      if (/^[0-9]$/.test(k) && !e.ctrlKey && !e.altKey) { e.preventDefault(); const now = performance.now();
        if (now - digitT < 900 && digitBuf.length === 1 && digitCol === st.col && digitS === st.s && +(digitBuf + k) <= 24) { digitBuf += k; undo.pop(); putNote(st.s, +digitBuf, true); }
        else { digitBuf = k; putNote(st.s, +k, true); }
        digitT = now; digitCol = st.col; digitS = st.s; return; }
      if (e.ctrlKey && (k === 'ArrowRight' || k === 'ArrowLeft')) { e.preventDefault(); const bs2 = bars(tab); const bi2 = Math.max(0, bs2.findIndex(b2 => b2.cols.includes(st.col))); const nb = bi2 + (k === 'ArrowRight' ? 1 : -1);
        if (nb >= bs2.length) { st.col = tab.cols.length; ensureCol(st.col); } else if (nb >= 0) st.col = bs2[nb].cols[0]; draw(); syncFb(); syncTools(); return; }
      if (k === 'Home' || k === 'End') { e.preventDefault(); st.col = k === 'Home' ? 0 : tab.cols.length - 1; draw(); syncFb(); syncTools(); return; }
      const map = { ArrowUp: () => { st.s = Math.min(TUN.length - 1, st.s + 1); }, ArrowDown: () => { st.s = Math.max(0, st.s - 1); }, ArrowRight: () => { st.col++; ensureCol(st.col); }, ArrowLeft: () => { st.col = Math.max(0, st.col - 1); } };
      if (map[k]) { e.preventDefault(); map[k](); draw(); syncFb(); syncTools(); return; }
      if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); return delNote(); }
      const techKeys = { h: 'h', s: 'sl', b: 'b1', v: 'v', p: 'pm', m: 'pm', x: 'x', '<': 'harm', t: 'tap', l: 'lr', '>': 'acc', a: 'acc', g: 'gh', o: 'gh' };
      if (techKeys[k.toLowerCase()] && !e.ctrlKey && !e.altKey) { e.preventDefault(); return setTech(techKeys[k.toLowerCase()]); }
      if (k === '.' || k === '%') { e.preventDefault(); snap(); cur().dot = !cur().dot; return changed(); }
      if (k === '/') { e.preventDefault(); snap(); cur().tri = !cur().tri; st.tri = cur().tri; return changed(); } // tresillo, como en Guitar Pro
      if (k === 'r' || k === 'R') { e.preventDefault(); snap(); cur().notes = []; st.col++; ensureCol(st.col); return changed(); }
      if (k === '+' || k === '-') { e.preventDefault(); const i = DURS.findIndex(x => x[0] === cur().d); const ni = Math.max(0, Math.min(DURS.length - 1, i + (k === '+' ? 1 : -1))); return setDur(DURS[ni][0]); }
      if (k === 'Insert') { e.preventDefault(); snap(); tab.cols.splice(st.col, 0, mkCol(st.dur)); return changed(); }
    };
    if (self._keyH) document.removeEventListener('keydown', self._keyH); self._keyH = keyH; document.addEventListener('keydown', keyH);
    new ResizeObserver(() => draw()).observe(wrap);

    // ── biblioteca, guardar, compartir, Componer
    const saveTab = () => (ensureGtr(), promptBox('Guardar en Mis frases', 'Nombre', tab.name, n => { tab.name = n; name.value = n; const i = S.tabs.findIndex(x => x.id === tab.id); const copy = JSON.parse(JSON.stringify(tab)); if (i >= 0) S.tabs[i] = copy; else S.tabs.unshift(copy); App.save(); registerUserLicks(); toast('Guardada en Mis frases. También aparece en los fraseos («★ Mis frases»)'); }));
    const library = () => modal((b, close) => {
      b.append(header('Mis frases', S.tabs.length + ' tablaturas guardadas. Cada una aparece también como fraseo en «★ Mis frases».', close, h('button', { class: 'btn sm primary', onclick: () => { close(); openShared(); } }, icon('upload'), 'Abrir compartida')));
      if (!S.tabs.length) b.append(h('div', { class: 'empty' }, h('b', null, 'Aún no hay frases'), 'Escribe una tablatura y pulsa «Guardar en Mis frases».'));
      const md = multiDel(S.tabs, 'Mis frases', () => { registerUserLicks(); close(); library(); }); b.append(md.bar);
      const list = h('div', { class: 'list' });
      S.tabs.forEach((x, i) => list.append(h('div', { class: 'li' + (x.id === tab.id ? ' on' : '') }, md.box(x), h('div', { style: { flex: 1, cursor: 'pointer' }, onclick: () => { App.stopAll(); S.tab = JSON.parse(JSON.stringify(x)); st.col = 0; undo.length = 0; App.save(); close(); App.refresh(); } }, h('b', null, x.name), h('div', { class: 'small muted' }, T.disp(T.FLAT[x.key]) + ' ' + x.scale + ' · ' + x.beats + '/' + x.unit + ' · ' + bars(x).length + ' compases')),
        h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + x.name + '»', 'Eliminar', () => { S.tabs.splice(i, 1); App.save(); registerUserLicks(); close(); library(); }, true) }, icon('trash')))));
      b.append(list);
    });
    const shareTab = () => modal((b, close) => {
      const pack = () => ({ app: 'Armonia', type: 'tab', v: 1, tab: JSON.parse(JSON.stringify(tab)) });
      b.append(header('Compartir «' + tab.name + '»', 'Se envía la tablatura completa con sus técnicas, compás, tempo, tonalidad y escala.', close),
        h('div', { class: 'tiles' },
          h('div', { class: 'tile', onclick: async () => { close(); const blob = new Blob([JSON.stringify(pack(), null, 1)], { type: 'application/json' }); await G.Compose.shareFile(safe() + '.armonia', 'application/json', blob, 'Te paso mi tablatura «' + tab.name + '». Ábrela en Armonía → Tablatura → Mis frases → Abrir compartida.'); } }, icon('upload'), h('h3', null, 'Enviar la tablatura'), h('p', null, 'Archivo .armonia para WhatsApp, correo, Telegram, Drive…')),
          h('div', { class: 'tile', onclick: async () => { close(); const code = await G.Compose.toCode(pack()); await G.Compose.copyText('🎸 ' + tab.name + ' (Armonía)\n' + code); toast('Código copiado'); } }, icon('check'), h('h3', null, 'Copiar código'), h('p', null, 'Texto para pegar en cualquier chat o correo.')),
          h('div', { class: 'tile', onclick: () => { close(); G.Compose.shareText(asciiTab(tab), tab.name); } }, icon('prog'), h('h3', null, 'Tablatura en texto'), h('p', null, 'La tablatura clásica en texto (ASCII), para quien no tenga la app.')),
          h('div', { class: 'tile', onclick: () => { close(); G.UI.download(tabMidi(tab), safe() + '.mid'); } }, icon('download'), h('h3', null, 'MIDI'), h('p', null, 'Para Ableton, Maschine, cualquier DAW…')),
          h('div', { class: 'tile', onclick: () => { close(); G.MusicXML && G.MusicXML.exportTab(tab); } }, icon('download'), h('h3', null, 'Guitar Pro / MusicXML'), h('p', null, 'Pentagrama y tablatura con las técnicas'))));
    }, { size: 'sm' });
    const openShared = () => modal((b, close) => {
      const ta = h('textarea', { class: 'inp', placeholder: 'Pega aquí el código ARMONIA1:…', style: { minHeight: '110px' } });
      const file = h('input', { type: 'file', accept: '.armonia,.json,application/json,text/plain', style: { display: 'none' } });
      file.onchange = async () => { if (!file.files[0]) return; const t = await file.files[0].text(); close(); window.__openShared(t); };
      b.append(header('Abrir compartida', 'Una tablatura o una canción que te hayan enviado.', close), h('div', { class: 'row', style: { marginBottom: '12px' } }, h('button', { class: 'btn primary', onclick: () => file.click() }, icon('upload'), 'Abrir archivo…'), file), ta,
        h('div', { class: 'foot' }, h('button', { class: 'btn', onclick: close }, 'Cancelar'), h('button', { class: 'btn gold', onclick: () => { close(); window.__openShared(ta.value); } }, 'Abrir código')));
    }, { size: 'sm' });
    // 🎤 arpegio tocado sobre un acorde → casillas (voces) del patrón que estás editando
    const recArp = () => {
      if (!G.Listen) return;
      const o = { title: '🎤 Grabar un arpegio', sub: 'Pisa un acorde y toca el arpegio al ritmo de la claqueta (un compás). Armonía reconoce el acorde y qué cuerda suena en cada paso de la rejilla.',
        bpm: A.bpm, beats: A.beats, beatSec: b => 60 / b, bars: 1, barsOpts: [1, 2],
        arp: true,
        analyse: (x, sr, a) => ({ ns: G.Listen.notes(x, sr), ch: G.Listen.chordOf(x, sr, 0.05, x.length / sr), a }),
        render: (res, box, close) => {
          const c = res.ch[0]; if (!c || !res.ns.length) { box.append(h('div', { class: 'hint' }, 'No lo he entendido bien. Toca nota a nota y deja sonar el acorde.')); return; }
          const fr = V.forChord(c.root, c.q); const ms = res.ns.map(n => n.midi);
          // forma que contiene más notas de las tocadas
          let best = fr[0], bs = -1; fr.forEach(f => { const set = new Set(f.map((x, s2) => x >= 0 ? TUN[s2] + x : -1)); const sc = ms.filter(m => set.has(m)).length; if (sc > bs) { bs = sc; best = f; } });
          const snd = best.map((x, s2) => x >= 0 ? s2 : -1).filter(x => x >= 0);
          const n = steps(); const stepSec = A.beats * 60 / o.bpm / n;
          const cells = new Array(n).fill(0);
          // solo las notas que de verdad son de la forma (misma nota; si no, misma nota en otra octava): nada de «casi» notas
          res.ns.forEach(nt => { const k = Math.round(nt.t / stepSec); if (k < 0 || k >= n) return; let v = -1, bd = 99; snd.forEach((s2, vi) => { const m = TUN[s2] + best[s2]; const d = m === nt.midi ? 0 : (m - nt.midi) % 12 === 0 ? Math.abs(m - nt.midi) : 99; if (d < bd) { bd = d; v = vi; } }); if (v < 0 || bd > 12) return; cells[k] |= 1 << Math.min(5, v); if (nt.vel > 0.8) cells[k] |= 64; });
          const nm = T.disp(T.FLAT[c.root]) + T.Q.get(c.q).sym;
          box.append(h('div', { class: 'hint' }, 'Acorde: ' + nm + ' · ' + res.ns.length + ' notas. Patrón: ' + cells.map(m => { const v = []; for (let b2 = 0; b2 < 6; b2++) if (m & (1 << b2)) v.push(b2 + 1); return v.length ? v.join('+') : '·'; }).join(' ')),
            h('div', { class: 'row', style: { marginTop: '12px', gap: '8px' } },
              h('button', { class: 'btn gold', onclick: () => { const C = target(); C.splice(0, C.length, ...cells); A.bpm = o.bpm; if (!A.chords.some(x => x.root === c.root && x.q === c.q)) A.chords.unshift({ root: c.root, q: c.q, shape: Math.max(0, fr.indexOf(best)) }); close(); changed(); renderChords(); toast('Arpegio grabado sobre ' + nm); } }, '✓ Usar este arpegio'),
              h('button', { class: 'btn', onclick: () => { const C = target(); C.splice(0, C.length, ...cells); close(); changed(); } }, 'Solo el patrón (sin añadir el acorde)')));
        } };
      G.Listen.recDialog(o);
    };
    const useInCompose = () => {
      ensureGtr();
      // todo lo compuesto: frase/lick, acordes (rasgueo o arpegio), bajo y batería, compás a compás
      const all = bars(tab); const noteBars = all.filter(b => b.cols.some(ci => tab.cols[ci].notes.length));
      const bk = tab.backing && tab.backing.chords && tab.backing.chords.length ? tab.backing : null;
      const nB = Math.max(noteBars.length ? all.indexOf(noteBars[noteBars.length - 1]) + 1 : 0, bk ? bk.chords.length : 0, TR.drums ? TR.drums.bars.length : 0, TR.bass ? Math.ceil(TR.bass.cols.reduce((a, c) => a + qLen(c), 0) / barLen(tab) - 1e-6) : 0);
      if (!nB) return toast('La tablatura está vacía');
      const i = S.tabs.findIndex(x => x.id === tab.id); const copy = JSON.parse(JSON.stringify(tab)); if (i >= 0) S.tabs[i] = copy; else S.tabs.unshift(copy);
      registerUserLicks();
      if (!S.song) App.screens.componer.song();
      const song = S.song; const minor = /menor|Menor|dórico|frigio|Blues menor|Pentatónica menor/i.test(tab.scale); const kn = G.Compose.keyName(song);
      const chordAt = b => b ? b.cols.map(ci => tab.cols[ci].chord).find(Boolean) : null;
      const encFor = k => {
        if (bk) { const ch = bk.chords[k % bk.chords.length]; return absChord(ch.root, ch.q, kn).encode(); }
        const lab = chordAt(all[k]);
        if (lab) { const m = lab.match(/^([A-G][#b♯♭]?)(.*)$/); const rootPc = m ? T.pcOf(m[1].replace('♯', '#').replace('♭', 'b')) : tab.key; const qq = [...T.Q.values()].find(x => x.sym === (m ? m[2] : '')); return absChord(rootPc, qq ? qq.id : 'maj', kn).encode(); }
        return absChord(tab.key, minor ? 'm' : 'maj', kn).encode(); };
      const secRhythm = bk && bk.rhythm && Rhythm.find(bk.rhythm) ? bk.rhythm : (Rhythm.forStyle(song.style)[0]).name;
      const sec = { id: uid(), type: 'Solo', name: tab.name, rhythm: secRhythm, lick: null, bass: true, drums: true, repeat: 1,
        bars: Array.from({ length: nB }, (_, k) => { const b = all[k]; const j = b ? noteBars.indexOf(b) : -1; const bar = { c: [encFor(k)], lyric: '' }; if (j >= 0) { bar.lick = tab.name + (noteBars.length > 1 ? ' · c' + (j + 1) : ''); if (!audible(tab, 'chords')) bar.mute = true; } if (bk) { const ch = bk.chords[k % bk.chords.length]; bar.shape = ch.shape || 0; bar.shapeFor = bar.c[0]; } return bar; }) };
      const nt = tracksToSong(sec.bars, sec.bars.map((_, k) => k)) + autoLib();
      song.sections.push(sec); App.screens.componer.sel.sec = song.sections.length - 1; App.screens.componer.sel.bar = 0; App.save();
      App.go('componer'); toast('«' + tab.name + '» añadida a tu canción (' + nB + ' compases)' + nt, 6000);
    };

    // ── pistas: silenciar (M), dejar sola (S), volumen y qué pista editas
    const TR = tracksOf(tab);
    const ensureGtr = () => { if (TR.edit === 'bass') { TR.bass = { cols: tab.cols }; tab.cols = TR.gtrSave.cols; delete TR.gtrSave; st.col = Math.min(st.col, tab.cols.length - 1); } if (TR.edit !== 'gtr') { TR.edit = 'gtr'; persist(); } };
    const switchEdit = k => {
      if (k === TR.edit) return; player.stop();
      ensureGtr();
      if (k === 'bass') { if (!TR.bass) { TR.bass = { cols: genBass(tab) }; toast('Te he escrito el bajo que tocaría Armonía con estos acordes: cámbialo a tu gusto'); } TR.gtrSave = { cols: tab.cols }; tab.cols = TR.bass.cols; delete TR.bass; st.col = 0; st.s = 0; }
      if (k === 'drums') { if (!TR.drums) { TR.drums = genDrums(tab); toast('Esta es la batería del ritmo: toca las casillas para cambiarla'); } }
      TR.edit = k; snap(); persist(); App.refresh();
    };
    // datos para la canción: batería y bajo de cada compás
    const tracksToSong = (songBars, idx) => {
      const BL = barLen(tab); let nd = 0, nb = 0, na = 0, nr = 0, nc = 0;
      const bcols = TR.edit === 'bass' ? tab.cols : TR.bass && TR.bass.cols;
      const bassBars = [];
      if (bcols) { let t = 0; const tun = curTun(); for (const c of bcols) { const bi = Math.floor((t + 1e-6) / BL); if (c.notes.length) { const lo = c.notes.reduce((a, n) => Math.min(a, tun[n.s] + n.f), 999) - 12; (bassBars[bi] = bassBars[bi] || []).push({ t: (t - bi * BL) / BL, l: qLen(c) / BL, m: lo }); } t += qLen(c); } }
      songBars.forEach((bar, j) => { if (!bar) return; const k = idx ? idx[j] : j;
        const d = TR.drums && TR.drums.bars[k]; if (d) { bar.drm = { steps: d.steps, k: d.k, s: d.s, h: d.h }; nd++; } else delete bar.drm;
        if (bcols) { bar.bassN = bassBars[k] || []; nb++; } else delete bar.bassN;
        if (TR.cmode === 'arp' && TR.arp) { bar.gmode = 'arp'; bar.arp = TR.arp; na++; } else if (bar.gmode) { bar.gmode = 'chords'; delete bar.arp; }
        // los acordes y el rasgueo que hayas elegido en la pista de acordes
        const bk = tab.backing; const song = S.song;
        if (bk && bk.chordsUser && bk.chords && bk.chords.length && song) { const ch = bk.chords[k % bk.chords.length]; if (ch) { const enc = absChord(ch.root, ch.q, G.Compose.keyName(song)).encode(); if (bar.c[0] !== enc || bar.c.length !== 1) { bar.c = [enc]; nc++; } bar.shape = ch.shape || 0; bar.shapeFor = enc; } }
        if (bk && bk.rhythmUser && bk.rhythm && TR.cmode !== 'arp') { bar.rhythm = bk.rhythm; bar.gmode = 'chords'; delete bar.arp; nr++; } });
      return (nd ? ' · batería en ' + nd : '') + (nb ? ' · bajo en ' + nb : '') + (na ? ' · arpegio en ' + na : '') + (nr ? ' · rasgueo en ' + nr : '') + (nc ? ' · acordes cambiados en ' + nc : '');
    };
    const TNAME = { gtr: 'Guitarra', chords: 'Acordes', bass: 'Bajo', drums: 'Batería' };
    // ── mis pistas: cada pista se compone aparte y se guarda en su biblioteca (Mis bajos, Mis guitarras, Mis baterías, Mis acordes)
    const LIBK = { bass: ['bajos', 'Mis bajos', 'bajo'], gtr: ['guitarras', 'Mis guitarras', 'guitarra'], drums: ['baterias', 'Mis baterías', 'batería'], chords: ['acordes', 'Mis acordes', 'acordes'], arp: ['arpegios', 'Mis arpegios', 'arpegio'], strum: ['rasgueos', 'Mis rasgueos', 'rasgueo'] };
    const LIB = () => { for (const k in LIBK) libOf(LIBK[k][0]); return S.lib; };
    const cp = x => JSON.parse(JSON.stringify(x));
    const trackData = k => {
      if (k === 'bass') { const c = TR.edit === 'bass' ? tab.cols : TR.bass && TR.bass.cols; return c && c.some(x => x.notes.length) ? { cols: cp(c) } : null; }
      if (k === 'gtr') { const c = TR.edit === 'bass' ? TR.gtrSave && TR.gtrSave.cols : tab.cols; return c && c.some(x => x.notes.length) ? { cols: cp(c) } : null; }
      if (k === 'drums') return TR.drums ? { drums: cp(TR.drums) } : null;
      if (k === 'chords') { const bk = tab.backing; return bk && bk.chords && bk.chords.length ? { chords: cp(bk.chords), rhythm: bk.rhythm, per: bk.per || 1, cmode: TR.cmode || 'chords', arp: TR.arp || null } : null; }
      return null; };
    const saveTrack = k => {
      const d = trackData(k); if (!d) return toast('Esta pista está vacía: compón algo primero');
      const [lk, lname, one] = LIBK[k];
      promptBox('Guardar en ' + lname, 'Nombre', (tab.name || 'Mi ' + one) + ' · ' + one, n => {
        const arr = LIB()[lk]; const ex = arr.findIndex(x => x.name === n);
        const it = { id: ex >= 0 ? arr[ex].id : uid(), name: n, created: Date.now(), bpm: tab.bpm, beats: tab.beats, unit: tab.unit, key: tab.key, scale: tab.scale, data: d };
        if (ex >= 0) arr[ex] = it; else arr.unshift(it); App.save(); toast('Guardado en ' + lname + ': «' + n + '»');
      });
    };
    // al llevar a la canción, cada pista se guarda también en su biblioteca (para usarla en los carriles de Componer)
    const autoLib = () => { let n = 0; for (const k of ['gtr', 'bass', 'drums', 'chords']) { const d = trackData(k); if (!d) continue; const [lk, , one] = LIBK[k]; const arr = LIB()[lk]; const name = (tab.name || 'Mi tablatura') + ' · ' + one; const ex = arr.findIndex(x => x.name === name);
      const it = { id: ex >= 0 ? arr[ex].id : uid(), name, created: Date.now(), bpm: tab.bpm, beats: tab.beats, unit: tab.unit, key: tab.key, scale: tab.scale, data: d }; if (ex >= 0) arr[ex] = it; else arr.unshift(it); n++; } return n ? ' · y en tus bibliotecas (' + n + ' pistas)' : ''; };
    const tabEmpty = () => !tab.cols.some(c => c.notes.length) && !TR.bass && !TR.drums && !(tab.backing && tab.backing.chords && tab.backing.chords.length) && !(TR.gtrSave && TR.gtrSave.cols.some(c => c.notes.length));
    const applyTrack = (k, it) => {
      snap(); if (tabEmpty()) { tab.bpm = it.bpm || tab.bpm; tab.beats = it.beats || tab.beats; tab.unit = it.unit || tab.unit; if (it.key != null) tab.key = it.key; if (it.scale) tab.scale = it.scale; }
      const d = cp(it.data);
      if (k === 'bass') { if (TR.edit === 'bass') tab.cols = d.cols; else TR.bass = { cols: d.cols }; }
      if (k === 'gtr') { if (TR.edit === 'bass') TR.gtrSave = { cols: d.cols }; else tab.cols = d.cols; }
      if (k === 'drums') TR.drums = d.drums;
      if (k === 'chords') { tab.backing = Object.assign({ vol: 0.55, bass: true }, tab.backing || {}, { on: true, chords: d.chords, rhythm: d.rhythm, per: d.per, chordsUser: true, rhythmUser: true }); TR.cmode = d.cmode; TR.arp = d.arp; }
      st.col = 0; persist(); App.refresh(); toast('«' + it.name + '» cargado en la pista ' + TNAME[k]);
    };
    const newTrackTab = k => { App.stopAll(); const t = newTab(); t.key = tab.key; t.scale = tab.scale; t.bpm = tab.bpm; t.name = k === 'bass' ? G.I18n.t('Mi bajo') : k === 'drums' ? G.I18n.t('Mi batería') : k === 'chords' ? G.I18n.t('Mis acordes') : G.I18n.t('Mi guitarra');
      const tr = t.tracks = { edit: k === 'bass' ? 'bass' : k === 'drums' ? 'drums' : 'gtr', mix: {} };
      if (k === 'bass') { tr.gtrSave = { cols: t.cols }; t.cols = Array.from({ length: 16 }, () => mkCol(4)); }
      if (k === 'drums') { tracksOf(t); const g = genDrums(t); while (g.bars.length < 4) g.bars.push(cp(g.bars[g.bars.length - 1])); tr.drums = g; }
      S.tab = t; st.col = 0; App.save(); App.refresh(); if (k === 'chords') setTimeout(() => backingDlg(), 50); };
    const libraryTracks = (k0) => modal((b, close) => {
      let k = k0 || 'bass'; const body = h('div', { class: 'col', style: { gap: '6px', minHeight: '200px' } });
      const paint = () => {
        body.innerHTML = ''; const [lk, lname] = LIBK[k]; const arr = LIB()[lk];
        if (k === 'strum') {
          body.append(h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn sm gold', onclick: () => { close(); App.screens.tablatura.st.mode = 2; App.refresh(); } }, '＋ Componer un rasgueo (pestaña ⇅ Rasgueos)')));
          if (!arr.length) body.append(h('div', { class: 'hint' }, 'Todavía no hay nada en Mis rasgueos. En la pestaña ⇅ Rasgueos pulsa «Guardar en Mis rasgueos».'));
          const md = multiDel(arr, 'Mis rasgueos', paint); body.append(md.bar);
          arr.forEach((it, i) => body.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid var(--line)', padding: '6px 0' } },
            md.box(it), h('b', { style: { flex: 1, minWidth: '160px' } }, it.name),
            h('button', { class: 'btn sm primary', title: 'Que la pista Acordes de esta tablatura suene con este rasgueo', onclick: () => { close(); if (!Rhythm.find(it.rhythm.name)) G.Shared.saveUserRhythm(Rhythm.fromJSON(it.rhythm)); tab.backing = Object.assign({ on: true, chords: [], vol: 0.55, bass: true }, tab.backing || {}, { rhythm: it.rhythm.name, rhythmUser: true }); TR.cmode = 'chords'; persist(); App.refresh(); toast('La pista Acordes suena ahora con «' + it.name + '»'); } }, 'Usar en la pista Acordes'),
            h('button', { class: 'btn sm', onclick: () => { close(); S.strum = JSON.parse(JSON.stringify(it.strum)); App.screens.tablatura.st.mode = 2; App.save(); App.refresh(); } }, 'Abrir'),
            h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + it.name + '» de Mis rasgueos', 'Eliminar', () => { arr.splice(i, 1); App.save(); paint(); }) }, '✕'))));
          return;
        }
        if (k === 'arp') {
          body.append(h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn sm gold', onclick: () => { close(); App.screens.tablatura.st.mode = 1; App.refresh(); } }, '＋ Componer un arpegio (pestaña 🎸 Arpegios)')));
          if (!arr.length) body.append(h('div', { class: 'hint' }, 'Todavía no hay nada en Mis arpegios. En la pestaña 🎸 Arpegios pulsa «Guardar en Mis arpegios».'));
          const md = multiDel(arr, 'Mis arpegios', paint); body.append(md.bar);
          arr.forEach((it, i) => body.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid var(--line)', padding: '6px 0' } },
            md.box(it), h('b', { style: { flex: 1, minWidth: '160px' } }, it.name),
            h('button', { class: 'btn sm primary', title: 'Que la pista Acordes de esta tablatura suene con este arpegio', onclick: () => { close(); if (!Rhythm.find(it.rhythm.name)) G.Shared.saveUserRhythm(Rhythm.fromJSON(it.rhythm)); TR.cmode = 'arp'; TR.arp = it.rhythm.name; persist(); App.refresh(); toast('La pista Acordes suena ahora con «' + it.name + '»'); } }, 'Usar en la pista Acordes'),
            h('button', { class: 'btn sm', onclick: () => { close(); S.arp = JSON.parse(JSON.stringify(it.arp)); App.screens.tablatura.st.mode = 1; App.save(); App.refresh(); } }, 'Abrir'),
            h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + it.name + '» de Mis arpegios', 'Eliminar', () => { arr.splice(i, 1); App.save(); paint(); }) }, '✕'))));
          return;
        }
        body.append(h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } },
          h('button', { class: 'btn sm gold', onclick: () => { close(); newTrackTab(k); } }, '＋ Componer ' + (k === 'bass' ? 'un bajo nuevo' : k === 'drums' ? 'una batería nueva' : k === 'chords' ? 'acordes nuevos' : 'una guitarra nueva')),
          h('button', { class: 'btn sm', onclick: () => { close(); saveTrack(k); } }, '💾 Guardar la pista ' + TNAME[k] + ' de esta tablatura')));
        if (!arr.length) body.append(h('div', { class: 'hint' }, 'Todavía no hay nada en ' + lname + '. Compón la pista y pulsa 💾 en la fila de Pistas.'));
        const md = multiDel(arr, lname, paint); body.append(md.bar);
        arr.forEach((it, i) => {
          const info = k === 'chords' ? (it.data.chords || []).length + ' compases' + (it.data.cmode === 'arp' ? ' · arpegio ' + (it.data.arp || '') : ' · ' + (it.data.rhythm || 'rasgueo')) : k === 'drums' ? (it.data.drums.bars || []).length + ' compases' : (it.data.cols || []).filter(c => c.notes.length).length + ' notas';
          body.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid var(--line)', padding: '6px 0' } },
            md.box(it), h('b', { style: { flex: 1, minWidth: '160px' } }, it.name), h('span', { class: 'small muted' }, info + ' · ' + (it.bpm || '') + ' BPM'),
            h('button', { class: 'btn sm primary', title: 'Poner en la pista ' + TNAME[k] + ' de la tablatura abierta', onclick: () => { close(); applyTrack(k, it); } }, 'Cargar aquí'),
            h('button', { class: 'btn sm', title: 'Abrir en una tablatura nueva para editarlo', onclick: () => { close(); newTrackTab(k === 'chords' ? 'gtr' : k); const t = S.tab; const tr = tracksOf(t); const d = cp(it.data); t.bpm = it.bpm || t.bpm; t.beats = it.beats || t.beats; if (it.key != null) t.key = it.key; if (it.scale) t.scale = it.scale; t.name = it.name;
              if (k === 'bass') t.cols = d.cols; else if (k === 'gtr') t.cols = d.cols; else if (k === 'drums') tr.drums = d.drums; else { t.backing = { on: true, chords: d.chords, rhythm: d.rhythm, per: d.per, vol: 0.55, bass: true, chordsUser: true, rhythmUser: true }; tr.cmode = d.cmode; tr.arp = d.arp; }
              App.save(); App.refresh(); } }, 'Abrir'),
            h('button', { class: 'btn sm', onclick: () => promptBox('Renombrar', 'Nombre', it.name, n => { it.name = n; App.save(); paint(); }) }, 'Renombrar'),
            h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + it.name + '» de ' + lname, 'Eliminar', () => { arr.splice(i, 1); App.save(); paint(); }) }, '✕')));
        });
      };
      b.append(header('📚 Mis pistas', 'Compón cada pista aparte, guárdala en su biblioteca y combínalas; después «Usar en Componer» lo junta todo en la canción.', close),
        seg(['🎸 Mis bajos', '🎶 Mis guitarras', '🥁 Mis baterías', '🎼 Mis acordes', '🪕 Mis arpegios', '⇅ Mis rasgueos'], ['bass', 'gtr', 'drums', 'chords', 'arp', 'strum'].indexOf(k), i => { k = ['bass', 'gtr', 'drums', 'chords', 'arp', 'strum'][i]; paint(); }), body);
      paint();
    }, { size: 'lg' });
    // la pista de acordes toca los acordes (rasgueo) o un arpegio: aparte de tu frase o lick
    const pickArpT = anchor => G.UI.menuAt(anchor, [{ header: 'Arpegio para los acordes de fondo' },
      ...arpChoices().map(ar => ({ label: (Rhythm.USER.includes(ar) ? '★ ' : '') + ar.name, on: TR.arp === ar.name, run: () => { if (!Rhythm.find(ar.name)) G.Shared.saveUserRhythm(ar); TR.arp = ar.name; TR.cmode = 'arp'; persist(); if (player.playing) player.stop(); App.refresh(); } })),
      { header: '' }, { label: '✎ Crear o editar arpegios…', run: () => { App.screens.tablatura.st.mode = 1; App.refresh(); } }]);
    const chordModeCtl = () => {
      const box = h('div', { class: 'row', style: { gap: '4px', alignItems: 'center' } });
      box.append(h('button', { class: 'btn sm', title: 'Elegir los acordes de esta pista, compás a compás', onclick: () => backingDlg() }, '✎ Acordes'));
      const sg = seg(['Rasgueo', 'Arpegio'], TR.cmode === 'arp' ? 1 : 0, i => { if (i === 1 && !TR.arp) return pickArpT(box); TR.cmode = i === 1 ? 'arp' : 'chords'; persist(); if (player.playing) player.stop(); App.refresh(); });
      sg.title = 'Los acordes de fondo suenan rasgueados o en arpegio. Tu frase o lick va aparte.';
      box.append(sg);
      if (TR.cmode === 'arp') box.append(h('button', { class: 'btn sm', title: 'Elegir otro arpegio', onclick: e => pickArpT(e.currentTarget) }, '🎸 ' + (TR.arp || 'Elegir')));
      return box;
    };
    const trkBar = h('div', { class: 'panel gp-tracks row', style: { gap: '10px', flexWrap: 'wrap', alignItems: 'center', padding: '8px 12px' } },
      h('span', { class: 'lbl' }, 'Pistas'),
      ...TRK.map(k => {
        const mx = TR.mix[k]; const editable = k !== 'chords';
        const mB = h('button', { class: 'btn sm icon' + (mx.m ? ' on' : ''), title: 'Silenciar', onclick: () => { mx.m = !mx.m; mB.classList.toggle('on', mx.m); persist(); } }, 'M');
        const sB = h('button', { class: 'btn sm icon' + (mx.s ? ' on' : ''), title: 'Solo (que suene solo esta pista)', onclick: () => { mx.s = !mx.s; sB.classList.toggle('on', mx.s); persist(); } }, 'S');
        return h('div', { class: 'gp-trk row' + (TR.edit === k ? ' on' : ''), style: { gap: '4px', alignItems: 'center', border: '1px solid var(--line)', borderRadius: '10px', padding: '4px 6px', background: TR.edit === k ? 'var(--panel2, rgba(255,255,255,.06))' : '' } },
          editable ? h('button', { class: 'btn sm' + (TR.edit === k ? ' primary' : ''), title: 'Editar esta pista', onclick: () => switchEdit(k) }, '✎ ' + TNAME[k]) : chordModeCtl(),
          mB, sB, (() => { const rg = range(0, 100, Math.round(mx.v * 100), 1, x => { mx.v = x / 100; persist(); }); rg.title = 'Volumen'; rg.style.width = '70px'; rg.style.minWidth = '0'; rg.style.flex = '0 0 70px'; return rg; })(),
          h('button', { class: 'btn sm icon', title: 'Guardar esta pista en ' + LIBK[k][1], onclick: () => saveTrack(k) }, '💾'));
      }),
      h('button', { class: 'btn sm gold', title: 'Llevar todo lo compuesto (frase, acordes, rasgueo o arpegio, bajo y batería) a tu canción en Componer', onclick: () => saveToSong() }, '➜ A mi canción'),
      h('button', { class: 'btn sm', title: 'Mis bajos, Mis guitarras, Mis baterías y Mis acordes', onclick: () => libraryTracks(TR.edit === 'drums' ? 'drums' : TR.edit === 'bass' ? 'bass' : 'gtr') }, '📚 Mis pistas'),
      TR.edit === 'bass' ? h('span', { class: 'small muted' }, 'Editas el bajo en la tablatura de guitarra: suena una octava más grave') : null);

    // ── batería: rejilla por compases (bombo, caja, charles)
    const drumBox = h('div', { class: 'panel pad gp-drums' });
    const paintDrums = () => {
      drumBox.innerHTML = ''; const D = TR.drums; if (!D) return;
      const nb = nBarsOf(tab); if (D.bars.length < nb) { const g = genDrums(tab); while (D.bars.length < nb) D.bars.push(g.bars[D.bars.length]); }
      const ROWS = [['k', 'Bombo', 'K'], ['s', 'Caja', 'S'], ['h', 'Charles', 'H']];
      const barsEl = h('div', { class: 'row', style: { gap: '14px', flexWrap: 'wrap', alignItems: 'flex-start' } });
      D.bars.forEach((b, bi) => {
        const per = Math.max(1, Math.round(b.steps / (tab.beats || 4)));
        const tbl = h('div', { class: 'col', style: { gap: '3px' } }, h('div', { class: 'small muted' }, 'Compás ' + (bi + 1)));
        ROWS.forEach(([key, lab, acc]) => {
          const row = h('div', { class: 'row', style: { gap: '2px', alignItems: 'center' } }, h('span', { class: 'small', style: { width: '58px' } }, lab));
          for (let k = 0; k < b.steps; k++) {
            const ch = b[key].charAt(k) || '-'; const on = ch !== '-'; const strong = ch === acc;
            row.append(h('button', { class: 'drm-cell', title: on ? (strong ? 'Fuerte' : 'Suave') : 'Vacío',
              style: { width: '22px', height: '22px', borderRadius: '5px', border: '1px solid var(--line)', marginLeft: k && k % per === 0 ? '6px' : '0', cursor: 'pointer',
                background: strong ? 'var(--gold, #e0b04a)' : on ? 'color-mix(in srgb, var(--gold, #e0b04a) 45%, transparent)' : 'transparent' },
              onclick: () => { snap(); const nx = !on ? acc.toLowerCase() : !strong ? acc : '-'; b[key] = b[key].padEnd(b.steps, '-'); b[key] = b[key].slice(0, k) + nx + b[key].slice(k + 1); persist(); paintDrums(); } }));
          }
          tbl.append(row);
        });
        tbl.append(h('div', { class: 'row', style: { gap: '4px' } },
          h('button', { class: 'btn sm', onclick: () => { snap(); const g = genDrums(tab).bars[bi]; if (g) D.bars[bi] = g; persist(); paintDrums(); } }, 'Original'),
          h('button', { class: 'btn sm', onclick: () => { snap(); D.bars[bi] = { steps: b.steps, sw: b.sw, k: '-'.repeat(b.steps), s: '-'.repeat(b.steps), h: '-'.repeat(b.steps) }; persist(); paintDrums(); } }, 'Vaciar'),
          bi > 0 ? h('button', { class: 'btn sm', title: 'Copiar el compás anterior aquí', onclick: () => { snap(); D.bars[bi] = JSON.parse(JSON.stringify(D.bars[bi - 1])); persist(); paintDrums(); } }, '⇐ Copiar') : null));
        barsEl.append(tbl);
      });
      drumBox.append(h('div', { class: 'ttl' }, 'Batería · toca una casilla: suave → fuerte → vacía'), barsEl,
        h('div', { class: 'row', style: { gap: '8px', marginTop: '12px' } },
          h('button', { class: 'btn sm', onclick: () => { snap(); D.bars.push(JSON.parse(JSON.stringify(D.bars[D.bars.length - 1]))); persist(); paintDrums(); } }, '+ Compás'),
          D.bars.length > 1 ? h('button', { class: 'btn sm', onclick: () => { snap(); D.bars.pop(); persist(); paintDrums(); } }, '− Compás') : null,
          h('button', { class: 'btn sm', onclick: () => confirmBox('Volver a la batería del ritmo', '¿Quitar tus cambios de la batería en todos los compases?', 'Volver', () => { snap(); TR.drums = genDrums(tab); persist(); paintDrums(); }) }, 'Toda la batería original'),
          h('button', { class: 'btn sm', onclick: () => confirmBox('Quitar la batería', '¿Borrar la pista de batería? (Vuelve a la original la próxima vez que la edites)', 'Borrar', () => { snap(); delete TR.drums; TR.edit = 'gtr'; persist(); App.refresh(); }) }, 'Borrar pista')));
    };

    // ── tablatura de bajo de 4 cuerdas (Mi La Re Sol): las mismas notas que la tablatura de guitarra, editables desde aquí
    // cuerda 0-3 del bajo = cuerda 0-3 de la guitarra una octava más grave, así que comparten selección y teclado
    const bassBox = h('div', { class: 'panel pad bass4' });
    const BT = [28, 33, 38, 43], BN = ['E', 'A', 'D', 'G']; // cifrado americano
    const ANAME = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
    const bassNotesOf = c => { const out = {}; const tun = curTun(); for (const n of c.notes) { if (n.s <= 3) { out[n.s] = { f: n.f, s: n.s }; continue; } const m = tun[n.s] + n.f - 12; let best = null; for (let k = 3; k >= 0; k--) { const f = m - BT[k]; if (f >= 0 && f <= 24 && out[k] == null) { best = k; break; } } if (best != null) out[best] = { f: m - BT[best], s: n.s, moved: true }; } return out; };
    const paintBass = () => {
      if (TR.edit !== 'bass') return; bassBox.innerHTML = '';
      const sc = h('div', { class: 'bass4-scroll', style: { overflowX: 'auto', paddingBottom: '4px' } });
      const grid = h('div', { style: { display: 'flex', alignItems: 'stretch', minWidth: 'max-content', position: 'relative' } });
      grid.append(h('div', { style: { display: 'flex', flexDirection: 'column', marginRight: '6px' } }, ...[3, 2, 1, 0].map(k => h('div', { class: 'small', style: { height: '26px', lineHeight: '26px', fontWeight: 700, color: 'var(--muted)', width: '34px' } }, BN[k])), h('div', { class: 'small', style: { height: '22px', lineHeight: '22px', fontWeight: 700, color: 'var(--gold, #e0b04a)', width: '34px' } }, 'Nota')));
      const bsx = bars(tab); const barEnd = new Set(bsx.map(b => b.cols[b.cols.length - 1]));
      tab.cols.forEach((c, ci) => {
        const bn = bassNotesOf(c); const w = Math.round(COLW(c) * 0.85);
        const col = h('div', { style: { display: 'flex', flexDirection: 'column', width: w + 'px', borderRight: barEnd.has(ci) ? '2px solid var(--muted)' : '0' } });
        [3, 2, 1, 0].forEach(k => {
          const sel = ci === st.col && k === st.s; const n = bn[k];
          col.append(h('button', { class: 'bass4-cell', title: 'Compás ' + (bsx.findIndex(b => b.cols.includes(ci)) + 1) + ' · cuerda ' + BN[k],
            style: { height: '26px', border: 0, padding: 0, cursor: 'pointer', font: '600 14px var(--mono, monospace)', color: n ? 'var(--text)' : 'transparent',
              background: sel ? 'color-mix(in srgb, var(--accent, #7b5cff) 40%, transparent)' : 'linear-gradient(transparent 12px, var(--line) 12px, var(--line) 14px, transparent 14px)', borderRadius: sel ? '5px' : '0' },
            onclick: () => { st.col = ci; st.s = k; draw(); syncFb(); syncTools(); } }, n ? String(n.f) : c.notes.length || k ? '·' : '·'));
        });
        const names = [3, 2, 1, 0].filter(k => bn[k]).map(k => ANAME[(BT[k] + bn[k].f) % 12]);
        col.append(h('div', { style: { height: '22px', lineHeight: '22px', textAlign: 'center', font: '700 12px var(--mono, monospace)', color: 'var(--gold, #e0b04a)' } }, names.join('/')));
        grid.append(col);
      });
      sc.append(grid);
      const pad = h('div', { class: 'row', style: { gap: '4px', flexWrap: 'wrap', marginTop: '8px', alignItems: 'center' } }, h('span', { class: 'small muted' }, 'Traste en la casilla elegida:'),
        ...Array.from({ length: 13 }, (_, f) => h('button', { class: 'btn sm', style: { minWidth: '34px' }, onclick: () => { if (st.s > 3) st.s = 0; putNote(st.s, f, true); } }, String(f))),
        h('button', { class: 'btn sm', title: 'Quitar la nota de esta casilla', onclick: () => { const c = cur(); if (!c.notes.some(n => n.s === st.s)) return; snap(); c.notes = c.notes.filter(n => n.s !== st.s); changed(); } }, '✕'));
      bassBox.append(h('div', { class: 'ttl' }, 'Tablatura de bajo · 4 cuerdas'),
        h('div', { class: 'hint' }, 'Es el mismo bajo que arriba: lo que cambies aquí cambia arriba y al revés. Toca una casilla y escribe el traste con el teclado, con estos botones o tocando el mástil.'),
        sc, pad);
      const selEl = bassBox.querySelector('.bass4-cell[style*="color-mix"]'); if (selEl && selEl.scrollIntoView) selEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };

    const tipT = G.Help && G.Help.howto('frases', 'Cómo escribir una frase o un lick', ['Pulsa <b>Acordes de fondo</b> y elige una progresión de la app: los acordes irán debajo y sonarán de acompañamiento.', '<b>Toca un traste en el mástil</b> para escribir la nota (las notas del acorde se ven iluminadas). Elige la figura en la barra de la izquierda (o con + y −).', 'Selecciona una nota y añade <b>técnicas</b> (bend, ligado, slide, vibrato…). Pulsa <b>▶</b> para oírla.'], 'tablatura');
    // como en Guitar Pro: barra arriba, figuras y técnicas a un lado, la partitura con su tablatura en el centro y el mástil abajo
    wrap.className = 'panel tab-sheet-wrap gp-score';
    if (TR.edit === 'drums') { paintDrums(); v.append(h('div', { class: 'stack gp' }, tipT, head, trkBar, drumBox)); }
    else v.append(h('div', { class: 'stack gp' }, tipT, head, trkBar,
      h('div', { class: 'gp-main' }, toolBox, wrap),
      TR.edit === 'bass' ? bassBox : null,
      h('div', { class: 'panel gp-bottom' }, fb.el, padBox)));
    syncTools(); syncFb(); syncPlay(); requestAnimationFrame(() => draw());
    self.leave = () => player.stop();
  }
  function chordNameOf(frets) {
    const mids = V.midis(frets); if (mids.length < 3) return '';
    const pcs = new Set(mids.map(m => T.mod12(m))); const bass = T.mod12(mids[0]); let best = null;
    for (const root of pcs) for (const [id] of T.Q) { const need = T.chordPcs(root, id); const set = new Set(need); if ([...pcs].some(p => !set.has(p))) continue; const miss = need.filter(p => !pcs.has(p)).length; if (miss > 1) continue; const sc = miss * 3 + (root === bass ? 0 : 1) + need.length * 0.01; if (!best || sc < best.sc) best = { root, id, sc }; }
    return best ? T.disp(T.FLAT[best.root]) + T.Q.get(best.id).sym + (best.root !== bass ? '/' + T.disp(T.FLAT[bass]) : '') : '';
  }
  function asciiTab(tab) {
    const out = [tab.name + '  (' + T.disp(T.FLAT[tab.key]) + ' ' + tab.scale + ', ' + tab.beats + '/' + tab.unit + ', ' + tab.bpm + ' BPM)', ''];
    const bs = bars(tab); const lines = []; let row = null;
    const NS = TUN.length; const flush = () => { if (row) { for (let s = NS - 1; s >= 0; s--) lines.push(SNAME[s] + '|' + row[s].join('') + '|'); lines.push(''); } };
    bs.forEach((b, i) => {
      if (i % 4 === 0) { flush(); row = Array.from({ length: NS }, () => []); }
      for (const ci of b.cols) { const c = tab.cols[ci]; const cell = new Array(NS).fill('-');
        for (const n of c.notes) { const t = n.t || {}; let x = t.x ? 'x' : String(n.f); if (t.h) x = 'h' + x; if (t.sl) x = '/' + x; if (t.b) x += 'b'; if (t.br) x += 'br'; if (t.pb) x += 'pb'; if (t.pr) x += 'pr'; if (t.v) x += '~'; if (t.harm) x = '<' + n.f + '>'; if (t.gh) x = '(' + n.f + ')'; cell[n.s] = x; }
        const w = Math.max(3, ...cell.map(x => x.length + 1)) + (c.d <= 4 ? 2 : 0);
        for (let s = 0; s < NS; s++) row[s].push(cell[s].padEnd(w, '-'));
      }
      for (let s = 0; s < NS; s++) row[s].push('|');
    });
    flush();
    return out.concat(lines, ['h = ligado · / = slide · b = bend · br = bend y soltar · pb/pr = pre-bend/soltar · ~ = vibrato · x = muerta · <> = armónico', 'Hecha con Armonía']).join('\n');
  }

    // elegir una de las progresiones predefinidas (por estilo y dificultad) en la tonalidad que quieras
  function pickProg(defKey, onPick) { return modal((b, close) => {
      const STY = G.Armonia.STYLES; let si = Math.max(0, STY.findIndex(x => x.name === (S.song && S.song.style) || x.name === 'Pop')), key = defKey;
      const styleSel = h('select', { class: 'sel' }, ...STY.map((x, i) => h('option', { value: i }, x.name + ' (' + x.progs.length + ')'))); styleSel.value = si;
      const keySel2 = h('select', { class: 'sel' }, ...T.KEY_MAJOR.map((k, i) => h('option', { value: i }, T.disp(T.FLAT[i])))); keySel2.value = key;
      const list2 = h('div', { class: 'list', style: { maxHeight: '58vh', overflow: 'auto' } });
      const LV = ['', '#46f0a2', '#3ee6ff', '#ffc857', '#ff4fd8'];
      const draw2 = () => {
        list2.innerHTML = '';
        for (const pr of STY[si].progs) {
          const kn2 = (pr.minor ? T.KEY_MINOR : T.KEY_MAJOR)[key]; const cs = pr.tokens.trim().split(/\s+/).map(t => T.parseRoman(t));
          list2.append(h('div', { class: 'li' },
            h('button', { class: 'btn icon sm ghost', title: 'Escuchar', onclick: () => { App.stopAll(); const pl = App.player({}); pl.loop = false; pl.drums = false; pl.rhythm = Rhythm.forStyle(STY[si].name)[0]; pl.setBpm(pr.bpm); pl.setItems(cs.map(c => itemFor(c, kn2))); pl.start(); } }, icon('play')),
            h('span', { class: 'lvl sm', style: { '--c': LV[pr.level || 1] } }, '★'.repeat(pr.level || 1)),
            h('div', { style: { flex: 1, cursor: 'pointer' }, onclick: () => { App.stopAll(); close(); onPick(cs.map(c => itemFor(c, kn2)), pr, STY[si].name); } },
              h('b', null, pr.name + (pr.minor ? ' · menor' : '')), h('div', { class: 'small muted' }, cs.map(c => c.name(kn2)).join('  ·  '))),
            h('button', { class: 'btn sm primary', onclick: () => { App.stopAll(); close(); onPick(cs.map(c => itemFor(c, kn2)), pr, STY[si].name); } }, 'Usar')));
        }
      };
      styleSel.onchange = () => { si = +styleSel.value; draw2(); }; keySel2.onchange = () => { key = +keySel2.value; draw2(); };
      b.append(header('Elegir una progresión', 'Las progresiones de la app, de más fácil a más difícil. Toca ▶ para oírla y «Usar» para traer sus acordes.', close),
        h('div', { class: 'row', style: { marginBottom: '10px' } }, h('label', { class: 'lbl' }, 'Estilo'), styleSel, h('label', { class: 'lbl' }, 'Tonalidad'), keySel2), list2);
      draw2();
    }, { onClose: () => App.stopAll() }); }

  // ═════════════════════════ EDITOR DE ARPEGIOS ═════════════════════════
  // Rejilla voces × pasos. Voz 1 = la cuerda más grave que suena en cada acorde, voz 6 = la más aguda.
  const ARP_LIB = [
    ['Ascendente', 4, 2, [[1], [2], [3], [4], [5], [6], [5], [4]]], ['Descendente', 4, 2, [[6], [5], [4], [3], [2], [1], [2], [3]]],
    ['p-i-m-a', 4, 2, [[1], [4], [5], [6], [1], [4], [5], [6]]], ['p-i-m-a-m-i', 4, 2, [[1], [4], [5], [6], [5], [4], [1], [4]]],
    ['Travis', 4, 2, [[1], [5], [3], [6], [1], [5], [3], [6]]], ['Bajo + pinza', 4, 2, [[1, 6], [4], [5], [4], [2, 6], [4], [5], [4]]],
    ['Folk alternado', 4, 2, [[1], [4, 5, 6], [3], [4, 5, 6], [1], [4, 5, 6], [3], [4, 5, 6]]], ['Clásico (Lágrima)', 4, 2, [[1], [6], [5], [6], [4], [6], [5], [6]]],
    ['Balada 16', 4, 4, [[1], [4], [5], [6], [5], [4], [5], [4], [1], [4], [5], [6], [5], [4], [5], [4]]], ['Rock ballad', 4, 2, [[1], [3], [4], [5], [6, 1], [5], [4], [3]]],
    ['Balada 6/8', 2, 3, [[1], [4], [5], [6], [5], [4]], true], ['Vals 3/4', 3, 2, [[1], [4], [5], [6], [5], [4]]],
    ['Bossa', 4, 2, [[1, 4, 5], [], [4, 5], [3], [4, 5], [], [1, 4, 5], [4, 5]]], ['Arpegio barroco', 4, 4, [[1], [3], [5], [3], [6], [3], [5], [3], [1], [3], [5], [3], [6], [3], [5], [3]]]
  ];
  const toMask = vs => vs.reduce((m, v) => m | (1 << (v - 1)), 0);
  const arpGtrOf = cells => cells.map(toMask).map(m => (m ? String.fromCharCode(256 + m) : '-')).join('');
  G.ArpLib = () => ARP_LIB.map(([nm, beats, per, cells]) => Rhythm.custom(nm, beats, beats * per, 0, arpGtrOf(cells), '', '', '', ''));
  const isArpRh = r => !!r && /[0-9\u0100-\u017f]/.test(r.gtr || '');
  const arpChoices = () => { const seen = new Set(); const out = []; const add = r => { if (isArpRh(r) && !seen.has(r.name)) { seen.add(r.name); out.push(r); } };
    Rhythm.USER.forEach(add); G.ArpLib().forEach(add); for (const l of Rhythm.all().values()) l.forEach(add); return out; };
  function arpEditor(v) {
    const self = this;
    if (!S.arp) S.arp = { name: G.I18n.t('Mi arpegio'), beats: 4, per: 2, compound: false, cells: ARP_LIB[3][3].map(toMask), chords: [{ root: 0, q: 'maj', shape: 0 }, { root: 9, q: 'm', shape: 0 }, { root: 5, q: 'maj', shape: 0 }, { root: 7, q: 'maj', shape: 0 }], bpm: 84, bass: false, drums: false, zoom: 1 };
    const A = S.arp; let playStep = -1, playChord = -1;
    const arpLib = () => modal((b, close) => {
      const body = h('div', { class: 'col', style: { gap: '6px' } });
      const paint = () => { body.innerHTML = ''; const arr = libOf('arpegios');
        if (!arr.length) body.append(h('div', { class: 'hint' }, 'Todavía no hay arpegios. Compón uno y pulsa «Guardar en Mis arpegios».'));
        const md = multiDel(arr, 'Mis arpegios', paint); body.append(md.bar);
        arr.forEach((it, i) => body.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid var(--line)', padding: '6px 0' } },
          md.box(it), h('b', { style: { flex: 1, minWidth: '160px' } }, it.name), h('span', { class: 'small muted' }, (it.arp.beats || 4) + '/4 · ' + (it.arp.chords || []).length + ' acordes'),
          h('button', { class: 'btn sm primary', onclick: () => { close(); player.stop(); syncPlay(); Object.assign(A, JSON.parse(JSON.stringify(it.arp))); ed = -1; App.save(); App.refresh(); toast('«' + it.name + '» cargado'); } }, 'Cargar'),
          h('button', { class: 'btn sm', onclick: () => promptBox('Renombrar', 'Nombre', it.name, n => { it.name = n; App.save(); paint(); }) }, 'Renombrar'),
          h('button', { class: 'btn sm danger', onclick: () => confirmBox('Eliminar', 'Eliminar «' + it.name + '» de Mis arpegios', 'Eliminar', () => { arr.splice(i, 1); App.save(); paint(); }) }, '✕')))); };
      b.append(header('📚 Mis arpegios', 'Tus arpegios guardados. También puedes ponerlos en la pista Acordes de cualquier tablatura (Arpegio) y en las secciones de Componer.', close), body); paint();
    }, { size: 'md' });
    const steps = () => A.beats * A.per;
    // patrón por acorde: A.chords[i].cells (si no tiene, usa el general A.cells). ed = -1 edita el general, i edita el del acorde i
    let ed = -1;
    const fit = cells => { const n = steps(); const c = (cells || []).slice(0, n); while (c.length < n) c.push(0); return c; };
    const own = i => i >= 0 && A.chords[i] && A.chords[i].cells;
    const cellsOf = i => own(i) ? fit(A.chords[i].cells) : A.cells;
    const target = () => { if (ed >= 0 && !own(ed)) ed = -1; return ed >= 0 ? (A.chords[ed].cells = fit(A.chords[ed].cells)) : A.cells; };
    const anyOwn = () => A.chords.some(c => c.cells);
    const player = this.player = App.player({ onStep: (i, s2) => { playStep = s2; playChord = i; paint(); renderChords(); }, onStop: () => { playStep = -1; playChord = -1; paint(); renderChords(); syncPlay(); } });
    const gtr = (cells = A.cells) => cells.map(m => m ? String.fromCharCode(256 + m) : '-').join('');
    const toRhythm = (cells, name) => { const n = steps(); const per = A.per; let k = '', sn = '', hh = ''; for (let i = 0; i < n; i++) { const beat = i % per === 0; const bn = Math.floor(i / per); k += beat && bn % 2 === 0 ? 'K' : '-'; sn += beat && bn % 2 === 1 ? 'S' : '-'; hh += beat ? 'h' : '-'; }
      const bz = A.base && A.base.steps === n ? A.base : null; // arpegio sacado de tu canción: conserva su bajo y su batería
      if (bz) return Rhythm.custom(name || A.name, A.beats, n, bz.swing || 0, gtr(cells || A.cells), A.bass ? bz.bass : '', A.drums ? bz.kick : '', A.drums ? bz.snare : '', A.drums ? bz.hat : '', bz.mel, bz.art);
      return Rhythm.custom(name || A.name, A.beats, n, 0, gtr(cells || A.cells), A.bass ? 'R' + '-'.repeat(n - 1) : '', A.drums ? k : '', A.drums ? sn : '', A.drums ? hh : ''); };
    const items = () => A.chords.map(c => { const fr = V.forChord(c.root, c.q); const f = fr[Math.min(c.shape || 0, fr.length - 1)]; return { frets: f, rootPc: c.root, q: c.q, name: T.disp(T.FLAT[c.root]) + T.Q.get(c.q).sym }; });
    const playItems = () => items().map((it, i) => own(i) ? { ...it, rhythm: toRhythm(cellsOf(i), A.name + ' · ' + it.name) } : it);
    const apply = () => { player.rhythm = toRhythm(); player.setItems(playItems()); player.setBpm(A.bpm); player.loop = true; player.bass = A.bass; player.drums = A.drums; };
    const play = () => Audio.init().then(() => { if (player.playing) { player.stop(); return syncPlay(); } if (!A.chords.length) return toast('Añade algún acorde'); apply(); player.start(); syncPlay(); });
    self.togglePlay = play;
    const changed = () => { App.save(); paint(); if (player.playing) apply(); };
    const pb = h('button', { class: 'play', onclick: play }, icon('play'));
    const syncPlay = () => { pb.classList.toggle('on', player.playing); pb.innerHTML = ''; pb.append(icon(player.playing ? 'stop' : 'play')); };
    const grid = h('div', { class: 'arp-grid' });
    const paint = () => {
      const n = steps(); while (A.cells.length < n) A.cells.push(0); A.cells.length = n;
      const C = target(); renderTargets();
      grid.innerHTML = ''; grid.style.gridTemplateColumns = '86px repeat(' + n + ', minmax(0, 1fr))';
      const it0 = items()[playChord >= 0 ? playChord : Math.max(0, ed)] || items()[0]; const snd = it0 ? it0.frets.map((f, s2) => f >= 0 ? s2 : -1).filter(x => x >= 0) : [];
      const sub = A.per === 4 ? ['', 'e', 'y', 'a'] : A.per === 3 ? ['', 'y', 'a'] : A.per === 2 ? ['', 'y'] : A.per === 6 ? ['', '·', '·', '·', '·', '·'] : A.per === 8 ? ['', '·', '·', '·', '·', '·', '·', '·'] : [''];
      for (let vv = 6; vv >= 1; vv--) {
        const si = snd.length ? snd[Math.min(snd.length - 1, vv - 1)] : vv - 1;
        grid.append(h('div', { class: 'arp-lbl' }, h('b', null, 'Voz ' + vv), h('small', null, vv === 1 ? 'bajo' : vv === 6 ? 'aguda' : '') , h('small', { style: { color: 'var(--cyan)' } }, it0 ? SNAME[si] + ' ' + it0.frets[si] : '')));
        for (let i = 0; i < n; i++) {
          const m = C[i]; const on = m & (1 << (vv - 1)); const acc = on && (m & 64);
          grid.append(h('button', { class: 'arp-cell' + (on ? ' on' : '') + (acc ? ' acc' : '') + (i === playStep ? ' now' : '') + (i % A.per === 0 ? ' beat' : ''), title: 'Toca: poner · otra vez: acento · otra: quitar',
            onclick: () => { const bit = 1 << (vv - 1); let mm = C[i]; if (!(mm & bit)) mm |= bit; else if (!(mm & 64)) mm |= 64; else { mm &= ~bit; if (!(mm & 63)) mm = 0; } C[i] = mm; changed(); const it = items()[Math.max(0, ed)] || items()[0]; if (it && (mm & bit)) { const sn2 = it.frets.map((f, s2) => f >= 0 ? s2 : -1).filter(x => x >= 0); const s3 = sn2[Math.min(sn2.length - 1, vv - 1)]; Audio.note(TUN[s3] + it.frets[s3], 0, (mm & 64) ? 1 : 0.8); } } }));
        }
      }
      grid.append(h('div'));
      for (let i = 0; i < n; i++) grid.append(h('div', { class: 'arp-count' + (i === playStep ? ' now' : '') }, i % A.per === 0 ? String(Math.floor(i / A.per) + 1) : sub[i % A.per]));
    };
    const tgtBox = h('div', { class: 'arp-targets' });
    const renderTargets = () => {
      tgtBox.innerHTML = '';
      const its = items();
      tgtBox.append(h('span', { class: 'lbl' }, 'Editando:'),
        h('button', { class: 'chip' + (ed < 0 ? ' on' : ''), onclick: () => { ed = -1; paint(); } }, anyOwn() ? 'Patrón general (los demás acordes)' : 'Todos los acordes'),
        ...its.map((it, i) => h('button', { class: 'chip' + (ed === i ? ' on' : '') + (own(i) ? ' own' : ''), title: own(i) ? 'Este acorde tiene su propio arpegio' : 'Usa el patrón general · toca para darle uno propio',
          onclick: () => { if (!own(i)) { A.chords[i].cells = A.cells.slice(); App.save(); toast(it.name + ' tiene ahora su propio arpegio (copia del general): cámbialo como quieras'); } ed = i; paint(); renderChords(); } }, (own(i) ? '🎸 ' : '') + it.name)));
      if (ed >= 0) tgtBox.append(h('div', { style: { flex: 1 } }),
        h('button', { class: 'btn sm', onclick: () => { const src = A.chords[ed].cells.slice(); A.chords.forEach((c, k) => { if (k !== ed) c.cells = src.slice(); }); changed(); renderChords(); toast('Copiado a todos los acordes'); } }, 'Copiar a todos'),
        h('button', { class: 'btn sm', onclick: () => { delete A.chords[ed].cells; ed = -1; changed(); renderChords(); } }, 'Volver al patrón general'));
    };
    const chordBox = h('div', { class: 'cards' });
    const renderChords = () => {
      chordBox.innerHTML = '';
      const r0 = (A.chords[0] || { root: 0, q: 'maj' }); const knA = T.KEY_MAJOR.find(k => T.pcOf(k) === r0.root) || T.KEY_MAJOR[0];
      items().forEach((it, i) => chordBox.append(h('div', { class: 'ccard mini' + (i === playChord ? ' sel' : ''), title: 'Toca para cambiar el acorde · ✕ quitar', onclick: () => { const c = A.chords[i]; chooseAbs({ kn: knA, title: 'Acorde ' + (i + 1), cur: c, okLabel: 'Cambiar a',
          actions: [{ label: 'Otra forma (digitación)', run: () => { c.shape = ((c.shape || 0) + 1) % V.forChord(c.root, c.q).length; App.save(); renderChords(); paint(); soundChord(items()[i].frets); } },
            { label: c.cells ? '🎸 Editar su arpegio' : '🎸 Darle su propio arpegio', run: () => { if (!c.cells) c.cells = A.cells.slice(); ed = i; changed(); renderChords(); grid.scrollIntoView({ behavior: 'smooth', block: 'center' }); } },
            c.cells ? { label: 'Usar el patrón general', run: () => { delete c.cells; if (ed === i) ed = -1; changed(); renderChords(); } } : null,
            { label: 'Quitar', danger: true, run: () => { if (A.chords.length > 1) { A.chords.splice(i, 1); ed = -1; changed(); renderChords(); } } }] },
          nc => { if (c.cells) nc.cells = c.cells; A.chords[i] = nc; changed(); renderChords(); soundChord(items()[i].frets); }); } },
        h('div', { class: 'x', onclick: e => { e.stopPropagation(); A.chords.splice(i, 1); changed(); renderChords(); } }, '✕'), h('div', { class: 'nm' }, it.name), chordDiagram(it.frets, { root: it.rootPc, w: 66, h: 76 }), h('div', { class: 'rn', style: { color: own(i) ? 'var(--cyan)' : '' } }, own(i) ? '🎸 arpegio propio' : 'patrón general'))));
    };
    const fromIts = its => { delete A.link; A.chords = its.filter(it => it.frets && it.name !== '—' && !it.held).map(it => ({ root: it.rootPc, q: it.q, shape: Math.max(0, V.forChord(it.rootPc, it.q).findIndex(f => f.join() === it.frets.join())) })); changed(); renderChords(); };
    let addRoot = 0, addQ = 'maj'; const qs = ['maj', 'm', '7', 'maj7', 'm7', 'sus2', 'sus4', 'add9', '6', 'm6', '9', 'm7b5', 'dim'];
    const libBox = h('div', { class: 'tiles-c', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' } });
    ARP_LIB.forEach(([nm, beats, per, cells, comp]) => libBox.append(h('div', { class: 'ctile', style: { '--c': '#8b6cff', textAlign: 'left', padding: '10px 12px' }, onclick: () => { const cm = cells.map(toMask); if (ed >= 0 && own(ed)) { if (beats * per !== steps()) return toast('Ese arpegio tiene otro compás o rejilla: cárgalo en el patrón general'); A.chords[ed].cells = cm; changed(); renderChords(); toast('«' + nm + '» para ' + items()[ed].name); return; } Object.assign(A, { name: nm, beats, per, compound: !!comp, cells: cm }); App.save(); App.refresh(); } },
      h('div', { style: { fontWeight: 700 } }, nm), h('div', { class: 'small', style: { color: 'var(--muted)', marginTop: '4px', fontFamily: 'Outfit' } }, cells.map(x => x.length ? x.join('+') : '·').join(' ')))));
    const writeTab = () => {
      if (!S.tab) S.tab = newTab(); const tab = S.tab; const n = steps();
      const d = A.per === 1 ? 4 : A.per === 2 || A.per === 3 ? 8 : A.per === 4 || A.per === 6 ? 16 : 32; const tri = (A.per === 3 && !A.compound) || A.per === 6;
      const out = [];
      items().forEach((it, ci) => { const snd = it.frets.map((f, s2) => f >= 0 ? s2 : -1).filter(x => x >= 0); const first = out.length; const CC = cellsOf(ci);
        for (let i = 0; i < n; i++) { const m = CC[i]; const ss = new Set(); for (let b = 0; b < 6; b++) if (m & (1 << b)) ss.add(snd[Math.min(snd.length - 1, b)]); out.push({ d, dot: false, tri, notes: [...ss].map(s2 => ({ s: s2, f: it.frets[s2], t: (m & 64) ? { acc: 1 } : {} })) }); }
        out[first].chord = it.name; });
      if (tab.cols.length === 1 && !tab.cols[0].notes.length) tab.cols = []; tab.cols.push(...out); tab.beats = A.compound ? (A.beats === 2 ? 6 : 12) : A.beats; tab.unit = A.compound ? 8 : 4; tab.cols.push(mkCol(d));
      App.save(); screen.st.mode = 0; screen.st.col = tab.cols.length - 1; App.refresh(); toast('Arpegio escrito en la tablatura (' + items().length + ' acordes)');
    };
    const fromSong = () => {
      const song = S.song; if (!song) return toast('Aún no tienes canción en Componer'); const kn = G.Compose.keyName(song); const link = []; const cs = []; let prev = null;
      song.sections.forEach(sec => sec.bars.forEach((b, bi) => { if (b.c.length) prev = T.Chord.decode(b.c[0]); if (!prev) return; cs.push({ root: prev.rootPc(kn), q: prev.q, shape: 0 }); link.push({ sec: sec.id, bi }); }));
      if (!cs.length) return toast('Tu canción aún no tiene acordes'); A.chords = cs; A.link = link; ed = -1; changed(); renderChords();
      toast(cs.length + ' acordes de «' + (song.title || 'tu canción') + '» (uno por compás). Toca uno para darle su propio arpegio.', 5000);
    };
    // en la canción, el compás usa la misma digitación del editor y sin fraseo encima: suenan solo las notas del patrón
    const pin = (bar, c) => { bar.shape = c.shape || 0; bar.shapeFor = bar.c[0]; delete bar.mute; };
    const useInCompose = () => {
      const r = toRhythm(); G.Shared.saveUserRhythm(r); if (!S.song) App.screens.componer.song();
      const song = S.song; const sc = Math.min(App.screens.componer.sel.sec || 0, song.sections.length - 1);
      if (A.link && A.link.length === A.chords.length) { // acordes traídos de la canción → cada compás con su arpegio
        const its = items(); let n = 0;
        A.link.forEach((lk, i) => { const sec = song.sections.find(x => x.id === lk.sec); const bar = sec && sec.bars[lk.bi]; if (!bar) return; let nm = r.name; const kn0 = G.Compose.keyName(song); const cd = A.chords[i]; const enc = absChord(cd.root, cd.q, kn0).encode(); const cur = bar.c[0] ? T.Chord.decode(bar.c[0]) : null; if (!cur || cur.rootPc(kn0) !== cd.root || cur.q !== cd.q || bar.c.length > 1) bar.c = [enc]; pin(bar, cd); if (own(i)) { const rr = toRhythm(cellsOf(i), A.name + ' · ' + its[i].name); G.Shared.saveUserRhythm(rr); nm = rr.name; } bar.rhythm = nm; n++; });
        App.save(); App.go('componer'); toast(n + ' compases de la canción con su arpegio'); return;
      }
      if (!anyOwn()) { song.sections[sc].arp = r.name; song.sections[sc].gmode = 'arp'; App.save(); App.go('componer'); toast('Arpegio puesto en la sección «' + song.sections[sc].name + '»'); return; }
      // un arpegio distinto por acorde → nueva sección con un compás por acorde y su patrón
      const keyName = G.Compose.keyName(song);
      const its = items();
      const bars = A.chords.map((c, i) => { const bar = { c: [absChord(c.root, c.q, keyName).encode()], lyric: '' }; pin(bar, c);
        if (own(i)) { const rr = toRhythm(cellsOf(i), A.name + ' · ' + its[i].name); G.Shared.saveUserRhythm(rr); bar.rhythm = rr.name; } return bar; });
      const sec = { id: 'a' + Date.now().toString(36), name: 'Arpegio', type: 'Verso', bars, rhythm: r.name, lick: null, repeat: 1, bass: A.bass, drums: A.drums };
      song.sections.splice(sc + 1, 0, sec); App.screens.componer.sel.sec = sc + 1; App.save(); App.go('componer');
      toast('Sección «Arpegio» añadida: un compás por acorde con su propio arpegio');
    };
    // ── arpegios de tu canción: abrir el de una parte, cambiarlo y volver a ponerlo (opcional)
    const isArpR = r => /[0-9\u0100-\u017f]/.test((r && r.gtr) || '');
    const decode = r => Array.from((r.gtr || '').padEnd(r.steps, '-').slice(0, r.steps)).map(c => { const k = c.charCodeAt(0); return k >= 256 ? k - 256 : c >= '1' && c <= '6' ? 1 << (k - 49) : 0; });
    const songArpBox = h('div', { class: 'panel pad' });
    const paintSongArp = () => {
      songArpBox.innerHTML = ''; const song = S.song;
      songArpBox.append(h('div', { class: 'ttl' }, 'Arpegios de tu canción' + (song && song.title ? ' · «' + song.title + '»' : '')));
      if (!song || !song.sections || !song.sections.length) { songArpBox.append(h('div', { class: 'hint' }, 'Cuando tengas una canción en Componer, aquí podrás abrir el arpegio de cada parte, cambiarlo y volver a ponerlo.')); return; }
      const loadFrom = sec => {
        const r = (sec.gmode === 'arp' && Rhythm.find(sec.arp)) || Rhythm.find(sec.rhythm) || Rhythm.forStyle(song.style)[0]; if (!r) return;
        if (!isArpR(r)) return toast('«' + (sec.name || sec.type) + '» lleva un rasgueo, no un arpegio: cámbialo en la pestaña ⇅ Rasgueos');
        const per = Math.max(1, Math.round(r.steps / r.beats));
        player.stop(); syncPlay();
        Object.assign(A, { name: r.user ? r.name : r.name + ' · mío', beats: r.beats, per, compound: false, cells: decode(r), bass: !!(r.bass && /[^-]/.test(r.bass)), drums: !!((r.kick || '') + (r.snare || '') + (r.hat || '')).replace(/-/g, ''),
          base: { steps: r.steps, swing: r.swing || 0, bass: r.bass || '', kick: r.kick || '', snare: r.snare || '', hat: r.hat || '', mel: r.mel || '', art: r.art || '' }, bpm: song.bpm || A.bpm });
        A.chords.forEach(c => delete c.cells); ed = -1;
        App.save(); App.refresh(); toast('Editando el arpegio de «' + (sec.name || sec.type) + '». Cuando acabes, pulsa «Poner aquí»');
      };
      const putIn = list => { const one = list.length === 1 ? (list[0].name || list[0].type) : ''; const base0 = (A.name || '').split(' · ')[0]; const r = toRhythm(undefined, one && !A.name.endsWith(' · ' + one) ? base0 + ' · ' + one : A.name); G.Shared.saveUserRhythm(r); list.forEach(sec => { sec.arp = r.name; sec.gmode = 'arp'; }); App.save(); paintSongArp(); toast('«' + r.name + '» puesto en ' + (list.length === 1 ? '«' + (list[0].name || list[0].type) + '»' : list.length + ' partes de la canción')); };
      const tbl = h('div', { class: 'col', style: { gap: '6px' } });
      song.sections.forEach(sec => { const r = (sec.gmode === 'arp' && Rhythm.find(sec.arp)) || Rhythm.find(sec.rhythm); tbl.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
        h('b', { style: { minWidth: '110px' } }, sec.name || sec.type), h('span', { class: 'small muted', style: { flex: 1, minWidth: '120px' } }, (r ? r.name : '—') + (r && isArpR(r) ? ' · arpegio' : r ? ' · acordes' : '')),
        r && isArpR(r) ? h('button', { class: 'btn sm', onclick: () => loadFrom(sec) }, '✎ Editar este') : null,
        h('button', { class: 'btn sm primary', onclick: () => putIn([sec]) }, '⇩ Poner aquí el mío'))); });
      songArpBox.append(h('div', { class: 'hint' }, 'Opcional: abre el arpegio de una parte, cámbialo arriba (lo oirás con ▶) y ponlo otra vez. «Poner aquí el mío» hace que la guitarra de esa parte toque tu arpegio en vez de los acordes; el fraseo y los licks siguen aparte. Se guarda también en ★ Mis ritmos.'), tbl,
        h('div', { class: 'row', style: { marginTop: '10px', gap: '8px' } }, h('button', { class: 'btn sm', onclick: () => confirmBox('Poner en toda la canción', '¿Usar «' + A.name + '» en todas las partes de la canción?', 'Poner', () => putIn(song.sections)) }, 'Poner el mío en toda la canción')));
    };
    paintSongArp();
    // empezar rápido: un toque y ya tienes un arpegio
    const QUICK = ['Ascendente', 'Descendente', 'p-i-m-a', 'Travis', 'Bajo + pinza', 'Balada 6/8', 'Vals 3/4'];
    const quickRow = h('div', { class: 'row', style: { gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '10px' } }, h('span', { class: 'lbl' }, 'Empieza rápido:'),
      ...QUICK.map(nm => { const L = ARP_LIB.find(x => x[0] === nm); return L ? h('button', { class: 'chip', title: 'Pon este arpegio y cámbialo a tu gusto', onclick: () => {
        const [n0, beats, per, cells, comp] = L; player.stop(); syncPlay(); delete A.base; Object.assign(A, { beats, per, compound: !!comp, cells: cells.map(toMask) }); A.chords.forEach(c => delete c.cells); ed = -1; App.save(); App.refresh(); toast('«' + n0 + '»: toca las casillas para cambiarlo y ▶ para oírlo'); } }, nm) : null; }));
    const nameIn = h('input', { class: 'inp', value: A.name, style: { width: '220px' }, onchange: e => { A.name = e.target.value.trim() || G.I18n.t('Mi arpegio'); App.save(); } });
    const METER3 = [['2/4', 2, false], ['3/4', 3, false], ['4/4', 4, false], ['6/8', 2, true], ['12/8', 4, true]];
    const mIdx = Math.max(0, METER3.findIndex(m => m[1] === A.beats && m[2] === !!A.compound));
    const regrid = (beats, per, comp) => { const old = A.cells.slice(); const oldN = old.length; const n = beats * per; const cells = new Array(n).fill(0); for (let i = 0; i < oldN; i++) { const j = Math.round(i * n / oldN); if (j < n && !cells[j]) cells[j] = old[i]; } const rg = o => { const r = new Array(n).fill(0); o.forEach((x, i) => { const j = Math.round(i * n / o.length); if (j < n && !r[j]) r[j] = x; }); return r; }; A.chords.forEach(c => { if (c.cells) c.cells = rg(c.cells); }); Object.assign(A, { beats, per, compound: comp, cells }); changed(); };
    const zoomTo = z => { A.zoom = z; grid.style.setProperty('--sz', z); };
    v.append(h('div', { class: 'stack' }, G.Help && G.Help.howto('arpegios', 'Cómo crear un arpegio', ['Carga uno de la <b>biblioteca</b> (abajo) o empieza vacío.', 'Toca las casillas: cada fila es una <b>voz</b> (1 = bajo, 6 = aguda). Otra vez = acento; varias en la misma columna = pinza.', 'Elige los <b>acordes</b> (o una progresión de la app), pulsa <b>▶</b> y guárdalo en <b>Mis ritmos</b> o úsalo en Componer.'], 'arpegios'),
      h('div', { class: 'panel pad glow' }, h('div', { class: 'row', style: { gap: '14px' } }, pb,
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Nombre'), nameIn),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Compás'), chips(METER3.map(m => m[0]), mIdx, i => { const m = METER3[i]; regrid(m[1], m[2] ? 3 : 2, m[2]); App.refresh(); }, 'mini')),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Rejilla (notas por tiempo)'), seg(A.compound ? ['3', '6'] : ['1', '2', '3', '4', '6', '8'], A.compound ? (A.per === 6 ? 1 : 0) : Math.max(0, [1, 2, 3, 4, 6, 8].indexOf(A.per)), i => { regrid(A.beats, A.compound ? [3, 6][i] : [1, 2, 3, 4, 6, 8][i], A.compound); })),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Tamaño'), seg(['S', 'M', 'L', 'XL'], [0.7, 1, 1.3, 1.7].indexOf(A.zoom || 1), i => zoomTo([0.7, 1, 1.3, 1.7][i]))),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Tempo'), bpmCtl(() => A.bpm, b => { A.bpm = b; player.setBpm(b); App.save(); })),
        h('div', { class: 'col', style: { gap: '6px' } }, toggle('Bajo', A.bass, x => { A.bass = x; changed(); }), toggle('Batería', A.drums, x => { A.drums = x; changed(); })))),
      h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Patrón · toca para poner una nota · otra vez: acento · otra: quitar · varias voces en el mismo paso = pinza'), quickRow, tgtBox, grid,
        h('div', { class: 'hint', style: { marginTop: '8px' } }, 'Voz 1 es la cuerda más grave que suena en cada acorde y voz 6 la más aguda: el mismo patrón sirve para cualquier acorde. A la izquierda ves qué cuerda y traste toca cada voz en el acorde que suena.'),
        h('div', { class: 'row', style: { marginTop: '12px' } }, h('button', { class: 'btn sm', onclick: () => { const C = target(); C.fill(0); changed(); } }, 'Vaciar'),
          h('button', { class: 'btn sm', onclick: () => { const C = target(); const r = C.slice().reverse(); C.splice(0, C.length, ...r); changed(); } }, '⇆ Invertir'),
          h('button', { class: 'btn sm primary', title: 'Toca el arpegio con la guitarra sobre un acorde', onclick: () => recArp() }, '🎤 Grabarlo con la guitarra'),
          h('div', { style: { flex: 1 } }),
          h('button', { class: 'btn sm gold', onclick: () => { const nm = ed >= 0 ? A.name + ' · ' + items()[ed].name : A.name; const r = toRhythm(target(), nm); G.Shared.saveUserRhythm(r);
            const arr = libOf('arpegios'); const ex = arr.findIndex(x => x.name === r.name); const it = { id: ex >= 0 ? arr[ex].id : uid(), name: r.name, created: Date.now(), arp: JSON.parse(JSON.stringify(A)), rhythm: JSON.parse(JSON.stringify(r)) };
            if (ex >= 0) arr[ex] = it; else arr.unshift(it); App.save(); toast('Guardado en Mis arpegios: «' + r.name + '»'); } }, icon('save'), 'Guardar en Mis arpegios'),
          h('button', { class: 'btn sm', onclick: () => arpLib() }, '📚 Mis arpegios'),
          h('button', { class: 'btn sm', onclick: writeTab }, '✎ Escribir en la tablatura'),
          h('button', { class: 'btn sm primary', onclick: useInCompose }, icon('compose'), 'Usar en Componer'))),
      h('div', { class: 'panel pad' }, h('div', { class: 'row', style: { marginBottom: '10px' } }, h('div', { class: 'ttl', style: { margin: 0, flex: 1 } }, 'Acordes · toca uno para cambiarlo o darle su propio arpegio'),
          h('button', { class: 'btn sm primary', onclick: () => pickProg(0, its => fromIts(its)) }, icon('prog'), 'Una progresión de la app…'),
          h('button', { class: 'btn sm', title: 'Trae todos los acordes de tu canción (un acorde por compás) para darle a cada uno su arpegio', onclick: () => fromSong() }, icon('compose'), 'Todos los acordes de mi canción')),
        chordBox,
        h('div', { class: 'row', style: { marginTop: '10px' } }, h('span', { class: 'lbl' }, 'Añadir'), G.UI.keyPicker(0, false, i => addRoot = T.pcOf(T.KEY_MAJOR[i])), chips(qs.map(x => x === 'maj' ? 'Mayor' : x === 'm' ? 'menor' : x === 'dim' ? 'dim' : T.Q.get(x).sym), 0, i => addQ = qs[i], 'mini'),
          h('button', { class: 'btn sm primary', onclick: () => { A.chords.push({ root: addRoot, q: addQ, shape: 0 }); changed(); renderChords(); soundChord(V.forChord(addRoot, addQ)[0]); } }, icon('plus'), 'Añadir'))),
      songArpBox,
      h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Arpegios de la biblioteca · toca uno para cargarlo en lo que estás editando (general o el acorde elegido)'), libBox)));
    paint(); renderChords(); syncPlay(); zoomTo(A.zoom || 1);
    self.leave = () => player.stop();
  }

  // ═════════════════════════ EDITOR DE RASGUEOS ═════════════════════════
  const STROKES = [['D', '↓', 'Abajo fuerte'], ['d', '↓', 'Abajo suave'], ['U', '↑', 'Arriba fuerte'], ['u', '↑', 'Arriba suave'], ['X', '✕', 'Golpe apagado (chuck)'], ['P', 'PM', 'Palm mute'], ['S', '•', 'Corto (staccato)'], ['1', 'B', 'Solo el bajo'], ['-', '·', 'Silencio']];
  const STRUM_LIB = [
    ['Pop básico', 4, 8, 0, 'D-DU-UDU'], ['Folk / campfire', 4, 8, 0, 'D-D-DUDU'], ['Balada', 4, 8, 0, 'D--UD-DU'], ['Rock corcheas', 4, 8, 0, 'DdDdDdDd'], ['Punk (todo abajo)', 4, 8, 0, 'DDDDDDDD'],
    ['Reggae (chuck a contratiempo)', 4, 8, 0, '-X-X-X-X'], ['Ska', 4, 8, 0, '-U-U-U-U'], ['Funk 16', 4, 16, 0, 'D-xUd-UxD-xUd-Ux'.replace(/x/g, 'X')], ['Bossa nova', 4, 8, 0, 'D-dUd-dU'],
    ['Rumba flamenca (ventilador)', 4, 8, 0, 'DuXuDuXu'], ['Vals', 3, 6, 0, 'D-d-d-'], ['6/8 balada', 2, 6, 0, 'D-dUdU'], ['Country (bajo y rasgueo)', 4, 8, 0, '1-D-1-D-'], ['Shuffle', 4, 8, 0.33, 'D-DUD-DU'],
    ['Bachata', 4, 8, 0, 'D-dUD-dU'], ['Calypso', 4, 8, 0, 'D-DU-UDU'], ['Palm mute galope', 4, 16, 0, 'P-PPP-PPP-PPP-PP'], ['Disco 16', 4, 16, 0, 'D-UdD-UdD-UdD-Ud'], ['Pop con chuck', 4, 8, 0, 'D-XU-UXU'], ['Hip-hop / R&B', 4, 16, 0, 'D--U--D-X-U--U--']
  ];
  function strumEditor(v) {
    const self = this;
    if (!S.strum) S.strum = { name: G.I18n.t('Mi rasgueo'), beats: 4, steps: 8, swing: 0, gtr: 'D-DU-UDU', chords: ['I', 'V', 'vi', 'IV'], key: 0, bpm: 92, bass: true, drums: false };
    const sm = S.strum; let brush = 'D'; let playStep = -1, playChord = -1;
    const player = this.player = App.player({ onStep: (i, s) => { playStep = s; playChord = i; paint(); }, onStop: () => { playStep = -1; playChord = -1; paint(); syncPlay(); } });
    const recStrum = () => {
      if (!G.Listen) return;
      const o = { strum: true, title: '🎤 Grabar un rasgueo con sus acordes', sub: 'Rasguea la progresión al ritmo de la claqueta. Armonía pone los acordes (uno por compás) y el rasgueo que más repites.',
        bpm: sm.bpm, beats: sm.beats, beatSec: b => 60 / b, bars: 4, barsOpts: [1, 2, 4, 8],
        analyse: (x, sr, a) => G.Listen.progression(x, sr, { bpm: a.bpm, beats: a.beats, bars: a.bars, t0: 0, steps: sm.steps, split: false }),
        render: (res, box, close) => {
          const kn = T.KEY_MAJOR[sm.key]; const cs = res.bars.map(b => b[0]).filter(Boolean);
          box.append(h('div', { class: 'hint' }, 'Acordes: ' + cs.map(c => T.disp(T.FLAT[c.root]) + T.Q.get(c.q).sym).join(' · ')),
            h('div', { class: 'rec-strum big' }, res.gtr.split('').map(ch => ({ D: '↓', d: '↓', U: '↑', u: '↑', '-': '·' }[ch] || ch)).join(' ')),
            h('div', { class: 'row', style: { marginTop: '12px', gap: '8px' } },
              h('button', { class: 'btn gold', onclick: () => { sm.gtr = res.gtr.padEnd(sm.steps, '-').slice(0, sm.steps); if (cs.length) sm.chords = cs.map(c => romanOf({ root: c.root, q: c.q }, kn)); sm.bpm = o.bpm; close(); changed(); App.refresh(); toast('Rasgueo y acordes grabados'); } }, '✓ Usar rasgueo y acordes'),
              h('button', { class: 'btn', onclick: () => { sm.gtr = res.gtr.padEnd(sm.steps, '-').slice(0, sm.steps); close(); changed(); App.refresh(); } }, 'Solo el rasgueo')));
        } };
      G.Listen.recDialog(o);
    };
    const toRhythm = () => {
      const bassStr = sm.bass ? ('R' + '-'.repeat(Math.max(0, sm.steps / 2 - 1)) + '5' + '-'.repeat(Math.max(0, sm.steps / 2 - 1))).slice(0, sm.steps) : '';
      const per = Math.max(1, Math.round(sm.steps / sm.beats)); let k = '', sn = '', hh = '';
      for (let i = 0; i < sm.steps; i++) { const beat = i % per === 0; const bn = Math.floor(i / per); k += beat && (bn % 2 === 0) ? 'K' : '-'; sn += beat && bn % 2 === 1 ? 'S' : '-'; hh += 'h'; }
      const bz = sm.base && sm.base.steps === sm.steps ? sm.base : null; // rasgueo sacado de tu canción: conserva su bajo y su batería
      if (bz) return Rhythm.custom(sm.name, sm.beats, sm.steps, sm.swing, sm.gtr, sm.bass ? bz.bass : '', sm.drums ? bz.kick : '', sm.drums ? bz.snare : '', sm.drums ? bz.hat : '', bz.mel, bz.art);
      return Rhythm.custom(sm.name, sm.beats, sm.steps, sm.swing, sm.gtr, bassStr, sm.drums ? k : '', sm.drums ? sn : '', sm.drums ? hh : '');
    };
    // ── rasgueos de tu canción: abrir el de una sección para editarlo y volver a ponerlo (opcional)
    const songBox = h('div', { class: 'panel pad' });
    const paintSong = () => {
      songBox.innerHTML = ''; const song = S.song;
      songBox.append(h('div', { class: 'ttl' }, 'Rasgueos de tu canción' + (song && song.title ? ' · «' + song.title + '»' : '')));
      if (!song || !song.sections || !song.sections.length) { songBox.append(h('div', { class: 'hint' }, 'Cuando tengas una canción en Componer, aquí podrás abrir el rasgueo de cada parte, cambiarlo y volver a ponerlo.')); return; }
      const loadFrom = sec => {
        const r = Rhythm.find(sec.rhythm) || Rhythm.forStyle(song.style)[0]; if (!r) return;
        if (/[0-9\u0100-\u017f]/.test(r.gtr || '')) return toast('«' + (sec.name || sec.type) + '» lleva un arpegio, no un rasgueo: cámbialo en la pestaña 🎸 Arpegios');
        Object.assign(sm, { name: r.user ? r.name : r.name + ' · mío', beats: r.beats, steps: r.steps, swing: r.swing || 0, gtr: (r.gtr || '').padEnd(r.steps, '-').slice(0, r.steps), compound: false, bass: !!(r.bass && /[^-]/.test(r.bass)), drums: !!((r.kick || '') + (r.snare || '') + (r.hat || '')).replace(/-/g, ''),
          base: { steps: r.steps, bass: r.bass || '', kick: r.kick || '', snare: r.snare || '', hat: r.hat || '', mel: r.mel || '', art: r.art || '' }, bpm: song.bpm || sm.bpm });
        App.save(); App.refresh(); toast('Editando el rasgueo de «' + (sec.name || sec.type) + '». Cuando acabes, pulsa «Poner aquí»');
      };
      const toRhythmN = nm => { const sv = sm.name; sm.name = nm; try { return toRhythm(); } finally { sm.name = sv; } };
      const putIn = list => { const one = list.length === 1 ? (list[0].name || list[0].type) : ''; const base0 = (sm.name || '').split(' · ')[0]; const r = toRhythmN(one && !sm.name.endsWith(' · ' + one) ? base0 + ' · ' + one : sm.name); G.Shared.saveUserRhythm(r); list.forEach(sec => { sec.rhythm = r.name; }); App.save(); paintSong(); toast('«' + r.name + '» puesto en ' + (list.length === 1 ? '«' + (list[0].name || list[0].type) + '»' : list.length + ' partes de la canción')); };
      const tbl = h('div', { class: 'col', style: { gap: '6px' } });
      song.sections.forEach(sec => tbl.append(h('div', { class: 'row', style: { gap: '8px', alignItems: 'center', flexWrap: 'wrap' } },
        h('b', { style: { minWidth: '110px' } }, sec.name || sec.type), h('span', { class: 'small muted', style: { flex: 1, minWidth: '120px' } }, sec.rhythm || '—'),
        h('button', { class: 'btn sm', onclick: () => loadFrom(sec) }, '✎ Editar este'),
        h('button', { class: 'btn sm primary', onclick: () => putIn([sec]) }, '⇩ Poner aquí el mío'))));
      songBox.append(h('div', { class: 'hint' }, 'Opcional: abre el rasgueo de una parte, cámbialo arriba (lo oirás con ▶) y ponlo otra vez. Se guarda también en ★ Mis ritmos.'), tbl,
        h('div', { class: 'row', style: { marginTop: '10px', gap: '8px' } }, h('button', { class: 'btn sm', onclick: () => confirmBox('Poner en toda la canción', '¿Usar «' + sm.name + '» en todas las partes de la canción?', 'Poner', () => putIn(song.sections)) }, 'Poner el mío en toda la canción')));
    };
    paintSong();
    const items = () => sm.chords.map(t => itemFor(T.parseRoman(t), T.KEY_MAJOR[sm.key]));
    const apply = () => { player.rhythm = toRhythm(); player.setItems(items()); player.setBpm(sm.bpm); player.loop = true; player.bass = sm.bass; player.drums = sm.drums; };
    const play = () => { Audio.init().then(() => { if (player.playing) { player.stop(); return syncPlay(); } apply(); player.start(); syncPlay(); }); };
    self.togglePlay = play;
    const changed = () => { App.save(); paint(); if (player.playing) apply(); };
    const pb = h('button', { class: 'play', onclick: play }, icon('play'));
    const syncPlay = () => { pb.classList.toggle('on', player.playing); pb.innerHTML = ''; pb.append(icon(player.playing ? 'stop' : 'play')); };
    const grid = h('div', { class: 'strum-grid' });
    const paint = () => {
      grid.innerHTML = ''; grid.style.gridTemplateColumns = 'repeat(' + sm.steps + ', minmax(0, 1fr))';
      const per = Math.max(1, Math.round(sm.steps / sm.beats)); const sub = per === 4 ? ['1', 'e', 'y', 'a'] : per === 3 ? ['1', 'y', 'a'] : per === 2 ? ['1', 'y'] : ['1'];
      for (let i = 0; i < sm.steps; i++) {
        const ch = sm.gtr.charAt(i); const stk = STROKES.find(x => x[0] === ch) || STROKES[8];
        const strong = 'DUXP1'.includes(ch); const up = ch === 'U' || ch === 'u';
        const lbl = i % per === 0 ? String(Math.floor(i / per) + 1) : sub[i % per];
        const cell = h('button', { class: 'strum-cell' + (ch !== '-' ? ' on' : '') + (i === playStep ? ' now' : '') + (i % per === 0 ? ' beat' : ''), title: stk[2], onclick: () => { const a = sm.gtr.split(''); a[i] = a[i] === brush ? '-' : brush; sm.gtr = a.join(''); changed(); previewStroke(brush); } },
          h('span', { class: 'sc-arrow ' + (up ? 'up' : 'down') + (strong ? ' strong' : ''), style: { opacity: ch === '-' ? 0.18 : 1 } }, stk[1]), h('small', null, lbl));
        grid.append(cell);
      }
    };
    const previewStroke = ch => { Audio.init().then(() => { const it = items()[0]; const mid = V.midis(it.frets); for (const g of P.guitarEvents(ch, mid, it)) { if (g.drum != null) Audio.drum(3, 0, 1); else Audio.note(g.midi, g.off / 44100, g.gain); } }); };
    const brushBox = h('div', { class: 'chips' });
    STROKES.forEach(([c, sym, nm], i) => brushBox.append(h('button', { class: 'chip' + (i === 0 ? ' on' : ''), onclick: e => { brush = c; brushBox.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); e.currentTarget.classList.add('on'); } }, sym + ' ' + nm)));
    const libBox = h('div', { class: 'tiles-c', style: { gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' } });
    STRUM_LIB.forEach(([n, b, s, sw, g]) => libBox.append(h('div', { class: 'ctile', style: { '--c': '#3ee6ff', textAlign: 'left', padding: '10px 12px' }, onclick: () => { Object.assign(sm, { name: n, beats: b, steps: s, swing: sw, gtr: g.slice(0, s).padEnd(s, '-') }); delete sm.base; App.save(); App.refresh(); } },
      h('div', { style: { fontWeight: 700 } }, n), h('div', { class: 'small', style: { fontFamily: 'Outfit', letterSpacing: '2px', color: 'var(--muted)', marginTop: '4px' } }, g.replace(/D/g, '↓').replace(/d/g, '↓').replace(/U/g, '↑').replace(/u/g, '↑').replace(/X/g, '✕').replace(/-/g, '·')))));
    const kn = T.KEY_MAJOR[sm.key];
    const chordBox = h('div', { class: 'row' });
    const renderChords = () => {
      chordBox.innerHTML = '';
      sm.chords.forEach((t, i) => { const c = T.parseRoman(t); chordBox.append(h('button', { class: 'chip' + (i === playChord ? ' on' : ''), onclick: () => chooseAbs({ kn, title: 'Acorde ' + (i + 1), cur: { root: c.rootPc(kn), q: c.q }, okLabel: 'Cambiar a', actions: [{ label: 'Quitar', danger: true, run: () => { if (sm.chords.length > 1) { sm.chords.splice(i, 1); changed(); renderChords(); } } }] },
          nc => { sm.chords[i] = romanOf(nc, kn); changed(); renderChords(); soundChord(V.forChord(nc.root, nc.q)[0]); }) }, c.name(kn))); });
      chordBox.append(h('button', { class: 'chip', title: 'Añadir acorde', onclick: () => chooseAbs({ kn, title: 'Añadir acorde', okLabel: 'Añadir' }, nc => { sm.chords.push(romanOf(nc, kn)); changed(); renderChords(); soundChord(V.forChord(nc.root, nc.q)[0]); }) }, '+ Acorde'));
      chordBox.append(h('button', { class: 'btn sm primary', title: 'Toca la progresión rasgueando: se ponen los acordes y el rasgueo', onclick: () => recStrum() }, '🎤 Grabar con la guitarra'));
      chordBox.append(h('button', { class: 'btn sm primary', onclick: () => pickProg(sm.key, (its, pr) => { const kn2 = (pr.minor ? T.KEY_MINOR : T.KEY_MAJOR)[sm.key]; void kn2; sm.chords = pr.tokens.trim().split(/\s+/); changed(); renderChords(); toast('Acordes de «' + pr.name + '»'); }) }, icon('prog'), 'Una progresión de la app…'));
    };
    const keySel = h('select', { class: 'sel' }, ...T.KEY_MAJOR.map((k, i) => h('option', { value: i }, T.disp(k)))); keySel.value = sm.key; keySel.onchange = () => { sm.key = +keySel.value; changed(); renderChords(); };
    const nameIn = h('input', { class: 'inp', value: sm.name, style: { width: '220px' }, onchange: e => { sm.name = e.target.value.trim() || G.I18n.t('Mi rasgueo'); App.save(); } });
    const METER2 = [['2/4', 2, false], ['3/4', 3, false], ['4/4', 4, false], ['5/4', 5, false], ['6/8', 2, true], ['12/8', 4, true]];
    const per0 = Math.max(1, Math.round(sm.steps / sm.beats));
    const compound = sm.compound || (sm.beats === 2 && sm.steps % 3 === 0 && per0 === 3);
    const meterIdx = Math.max(0, METER2.findIndex(m => m[1] === sm.beats && m[2] === !!compound));
    const resample = (beats, per, comp) => { const old = sm.gtr; const steps = beats * per; let g = ''; for (let k = 0; k < steps; k++) { const j = Math.floor(k * old.length / steps); g += (k * old.length) % steps === 0 ? old.charAt(j) : '-'; } sm.beats = beats; sm.steps = steps; sm.compound = comp; sm.gtr = g; changed(); };
    const zoomTo = z => { sm.zoom = z; grid.style.setProperty('--sz', z); };
    v.append(h('div', { class: 'stack' }, G.Help && G.Help.howto('rasgueos', 'Cómo crear un rasgueo', ['Toca un rasgueo de la <b>biblioteca</b> para empezar, o elige compás y rejilla.', 'Elige un <b>pincel</b> (↓, ↑, ✕ apagado, PM…) y toca las casillas.', 'Pulsa <b>▶</b>: suena sobre los acordes de «Suena sobre». Guárdalo en <b>Mis ritmos</b> o úsalo en Componer.'], 'rasgueos'),
      h('div', { class: 'panel pad glow' }, h('div', { class: 'row', style: { gap: '14px' } }, pb, h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Nombre'), nameIn),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Compás'), chips(METER2.map(m => m[0]), meterIdx, i => { const m = METER2[i]; resample(m[1], m[2] ? 3 : 2, m[2]); App.refresh(); }, 'mini')),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Rejilla (golpes por tiempo)'), seg(compound ? ['3 corcheas', '6 semicorch.'] : ['1 negra', '2 corcheas', '3 tresillos', '4 semicorch.', '6 sextillos', '8 fusas'], compound ? (per0 === 6 ? 1 : 0) : Math.max(0, [1, 2, 3, 4, 6, 8].indexOf(per0)), i => { const per = compound ? [3, 6][i] : [1, 2, 3, 4, 6, 8][i]; resample(sm.beats, per, compound); })),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Tamaño'), seg(['S', 'M', 'L', 'XL'], [0.7, 1, 1.3, 1.7].indexOf(sm.zoom || 1), i => zoomTo([0.7, 1, 1.3, 1.7][i]))),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Tempo'), bpmCtl(() => sm.bpm, b => { sm.bpm = b; player.setBpm(b); App.save(); })),
        h('div', { class: 'col', style: { gap: '4px' } }, h('label', { class: 'lbl' }, 'Swing'), range(0, 45, Math.round(sm.swing * 100), 1, x => { sm.swing = x / 100; changed(); })),
        h('div', { class: 'col', style: { gap: '6px' } }, toggle('Bajo', sm.bass, x => { sm.bass = x; changed(); }), toggle('Batería', sm.drums, x => { sm.drums = x; changed(); })))),
      h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Pincel · elige un golpe y toca las casillas'), brushBox, h('div', { style: { height: '14px' } }), grid,
        h('div', { class: 'row', style: { marginTop: '14px' } }, h('label', { class: 'lbl' }, 'Suena sobre'), keySel, chordBox, h('div', { style: { flex: 1 } }),
          h('button', { class: 'btn sm', onclick: () => { sm.gtr = '-'.repeat(sm.steps); changed(); } }, 'Vaciar'),
          h('button', { class: 'btn sm gold', onclick: () => { const r = toRhythm(); G.Shared.saveUserRhythm(r); saveToLib('rasgueos', 'Mis rasgueos', r.name, { strum: JSON.parse(JSON.stringify(sm)), rhythm: JSON.parse(JSON.stringify(r)) }); } }, icon('save'), 'Guardar en Mis rasgueos'),
          h('button', { class: 'btn sm', onclick: () => patternLib('rasgueos', 'Mis rasgueos', it => { player.stop(); Object.assign(sm, JSON.parse(JSON.stringify(it.strum))); App.save(); App.refresh(); toast('«' + it.name + '» cargado'); }) }, '📚 Mis rasgueos'),
          h('button', { class: 'btn sm primary', onclick: () => { const r = toRhythm(); G.Shared.saveUserRhythm(r); if (!S.song) App.screens.componer.song(); const sc = App.screens.componer.sel.sec || 0; const sec = S.song.sections[Math.min(sc, S.song.sections.length - 1)]; sec.rhythm = r.name; App.save(); App.go('componer'); toast('Rasgueo puesto en la sección «' + sec.name + '»'); } }, icon('compose'), 'Usar en Componer'))),
      songBox,
      h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, 'Rasgueos de la biblioteca · toca uno para cargarlo'), libBox)));
    paint(); renderChords(); syncPlay(); zoomTo(sm.zoom || 1);
    self.leave = () => player.stop();
  }

  // abrir tablaturas compartidas
  const prevImport = G.Compose.importShared;
  G.Compose.importShared = obj => {
    if (obj && obj.type === 'tab' && obj.tab && Array.isArray(obj.tab.cols)) {
      const t = obj.tab; t.id = uid(); S.tabs = S.tabs || []; S.tabs.unshift(JSON.parse(JSON.stringify(t))); S.tab = t; App.save(); registerUserLicks();
      screen.st.mode = 0; screen.st.col = 0; App.go('tablatura'); toast('Tablatura abierta: «' + t.name + '»'); return true;
    }
    return prevImport(obj);
  };

  App.screens.tablatura = screen;
  registerUserLicks();
  G.TabEditor = { tabEvents, bars, registerUserLicks, asciiTab, tabMidi, newTab, multiDel };
})(window);

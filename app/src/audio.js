// Motor de sonido: port del Synth de la APK (voces con samples reales, bends, vibrato,
// reverb de 4 líneas y batería sintetizada) a un AudioWorklet, más el secuenciador (Player).
'use strict';
(function (G) {
  const { T, V, P } = G.Armonia;

  const WORKLET = `
  const REF = 44100;
  class Rng { constructor(s){ this.s = s>>>0 || 7; } next(){ let x=this.s; x^=x<<13; x^=x>>>17; x^=x<<5; this.s=x>>>0; return (this.s/4294967296); } }
  function soft(f){ return f/(1+Math.abs(f)); }
  class ArmoniaSynth extends AudioWorkletProcessor {
    constructor(){
      super();
      this.SR = sampleRate; this.banks = []; this.voices = []; this.lastMel = null; this.ks = []; this.drums = [];
      this.rnd = new Rng(7); this.frame = 0; this.instr = 1; this.master = 1;
      this.revLen = Math.round(22050*this.SR/REF); this.rev = new Float32Array(this.revLen); this.revPos = 0;
      this.taps = [1631,2337,3131,4277].map(t => Math.round(t*this.SR/REF));
      this.meter = 0; this.meterCount = 0;
      this.port.onmessage = e => this.msg(e.data);
    }
    msg(m){
      switch(m.t){
        case 'bank': this.banks[m.i] = { midis: m.midis, data: m.data }; break;
        case 'instr': this.instr = m.v; break;
        case 'vol': this.master = m.v; break;
        case 'stop': this.voices.length = 0; this.lastMel = null; this.lastVoc = null; break;
        case 'ev': for (const e of m.list) this.add(e); break;
      }
    }
    voice(midi, bass){
      const v = { pos:0, step:1, baseStep:1, end: 1e12, hold:-1, played:0, gain:1, pan:0, mod:false, bendFrom:0, bendTo:0, bendStart:0, bendLen:0, vibDepth:0, vibRate:0, start:0 };
      const bank = this.instr === 5 && !bass ? null : (bass ? this.banks[0] : this.banks[this.instr]);
      if (bank){
        let best = 999, bi = 0;
        for (let i=0;i<bank.midis.length;i++){ const a = Math.abs(bank.midis[i]-midi); if (a<best || (a===best && bank.midis[i]<=midi)){ bi=i; best=a; } }
        v.data = bank.data[bi];
        v.step = Math.pow(2,(midi-bank.midis[bi])/12)*24000/this.SR;
      } else {
        if (bass) midi += 12;
        v.data = this.ksTone(midi);
        v.step = (bass ? 0.5 : 1) * REF / this.SR;
      }
      return v;
    }
    add(e){
      const SR = this.SR;
      if (e.k === 'drum'){
        const i = e.i; const v = { pos:0, step: REF/SR, baseStep:REF/SR, end:1e12, hold:-1, played:0, mod:false, start:e.f, data:this.drum(i) };
        v.gain = (i===0?1.25:i===1?0.75:i===2?0.32:0.55)*e.g; v.pan = i===2?0.25:i===3?-0.1:0;
        this.push(v); return;
      }
      if (e.k === 'voc'){
        if (e.midi < 30 || e.midi > 96) return;
        const v = { pos:0, step:REF/SR, baseStep:REF/SR, end: Math.round(SR*(e.d>0?e.d:1)), hold:-1, played:0, gain:e.g*0.8, pan:-0.08, mod:true, bendFrom:0, bendTo:0, bendStart:0, bendLen:0, vibDepth:0.22, vibRate:5.3, start:e.f, data:this.vocTone(e.midi, e.vow||0) };
        const lv = this.lastVoc;
        if (lv && lv.start < e.f && e.f - lv.start < lv.end + SR*0.12){ const c = (e.f-lv.start)+Math.round(SR*0.02); if (c < lv.end) lv.end = c; const d = Math.max(-4, Math.min(4, lv.midi - e.midi)); if (d) { v.bendFrom = d*0.7; v.bendTo = 0; v.bendLen = Math.round(SR*0.07); } }
        v.midi = e.midi; this.lastVoc = v; this.push(v); return;
      }
      if (e.midi < 20 || e.midi > (e.k==='bass'?80:110) || e.g <= 0) return;
      const v = this.voice(e.midi, e.k === 'bass');
      v.gain = e.g; v.pan = e.p || 0; v.start = e.f;
      if (e.d > 0) v.end = Math.round(SR*e.d);
      if (e.k === 'mel'){
        v.baseStep = v.step; v.pan = 0.3;
        const r = SR/REF;
        switch(e.a){
          case '/': { let d = e.prev>0 ? e.prev-e.midi : -2; if (d===0) d=-2; d=Math.max(-7,Math.min(7,d)); v.mod=true; v.bendFrom=d; v.bendTo=0; v.bendStart=0; v.bendLen=3969*r; v.gain*=0.85; break; }
          case 'B': v.mod=true; v.bendFrom=0; v.bendTo=2; v.bendStart=2646*r; v.bendLen=7938*r; break;
          case 'b': v.mod=true; v.bendFrom=0; v.bendTo=1; v.bendStart=2646*r; v.bendLen=6174*r; break;
          case 'h': v.pos = 840*Math.max(1, v.step*SR/24000); v.gain*=0.72; break;
          case 'r': v.mod=true; v.bendFrom=0; v.bendTo=2; v.bendStart=1764*r; v.bendLen=6174*r; v.hold=5292*r; break;
          case 'v': v.mod=true; v.vibDepth=0.32; v.vibRate=5.6; break;
        }
        if (this.lastMel && this.lastMel.start < e.f){ const c = (e.f-this.lastMel.start)+300; if (c < this.lastMel.end) this.lastMel.end = c; }
        this.lastMel = v;
      }
      // técnicas genéricas del editor de tablatura (cualquier nota)
      if (e.bend){ v.baseStep = v.step; v.mod = true; v.bendFrom = e.bend.from; v.bendTo = e.bend.to; v.bendStart = Math.round((e.bend.start||0)*SR); v.bendLen = Math.max(1, Math.round((e.bend.len||0.001)*SR)); v.hold = e.bend.hold != null ? Math.round(e.bend.hold*SR) : -1; }
      if (e.vib){ v.baseStep = v.step; v.mod = true; v.vibDepth = e.vib === true ? 0.32 : e.vib; v.vibRate = 5.6; }
      if (e.hpos) v.pos = 840*Math.max(1, v.step*SR/24000);
      this.push(v);
    }
    push(v){ if (this.voices.length > 400) this.voices.shift(); this.voices.push(v); }
    semis(v, i){
      let f = v.bendFrom;
      if (v.bendLen > 0 && i >= v.bendStart){
        const d = i - v.bendStart;
        if (d < v.bendLen){ const x = d/v.bendLen; f = (3-2*x)*x*x*(v.bendTo-v.bendFrom)+v.bendFrom; }
        else { f = v.bendTo; if (v.hold >= 0){ const k = d - v.bendLen - v.hold; if (k > 0){ const x = Math.min(1,k/v.bendLen); f = (3-2*x)*x*x*(v.bendFrom-v.bendTo)+v.bendTo; } } }
      }
      if (v.vibDepth > 0) f += Math.min(1, i/(this.SR/4))*v.vibDepth*Math.sin(2*Math.PI*v.vibRate*i/this.SR);
      return f;
    }
    // voz guía: una vocal (a e i o u) sintetizada con sus formantes, para oír la melodía de la letra
    vocTone(midi, vow){
      const key = midi*8+vow; this.vt = this.vt || []; if (this.vt[key]) return this.vt[key];
      const SR = REF; const hz = 440*Math.pow(2,(midi-69)/12); const F = [[800,1200,2500],[480,1850,2550],[300,2250,3000],[500,900,2450],[330,780,2350]][vow] || [800,1200,2500];
      const BW = [90,110,160], AMP = [1,0.55,0.22]; const N = 2048; const tab = new Float32Array(N);
      for (let k=1; k*hz < 5200; k++){
        const f = k*hz; let a = 0; for (let j=0;j<3;j++){ const x = (f-F[j])/(BW[j]*0.5); a += AMP[j]/(1+x*x); }
        a *= Math.pow(k, -0.35) * (k===1 ? 0.6 : 1); const ph = k*0.7;
        for (let i=0;i<N;i++) tab[i] += a*Math.sin(2*Math.PI*k*i/N + ph);
      }
      let mx = 1e-4; for (let i=0;i<N;i++) mx = Math.max(mx, Math.abs(tab[i]));
      const len = Math.floor(4*SR); const out = new Float32Array(len); const inc = hz*N/SR; let ph = 0, br = 0;
      for (let i=0;i<len;i++){
        const p = ph|0, fr = ph-p; const x = tab[p]*(1-fr)+tab[(p+1)%N]*fr; ph += inc; if (ph >= N) ph -= N;
        br += ((this.rnd.next()*2-1)-br)*0.25; const env = Math.min(1, i/(SR*0.05));
        out[i] = (x/mx*0.75 + br*0.035)*env*(1+0.04*Math.sin(2*Math.PI*0.7*i/SR));
      }
      this.vt[key] = out; return out;
    }
    ksTone(midi){
      if (this.ks[midi]) return this.ks[midi];
      const SR = REF; const hz = 440*Math.pow(2,(midi-69)/12);
      const len = Math.floor(Math.max(1.2, Math.min(3.2, 3.2-(midi-40)*0.035))*SR);
      const out = new Float32Array(len); const dl = SR/hz-0.5; const n = Math.floor(dl); const fr = dl-n; const c = (1-fr)/(fr+1);
      const buf = new Float32Array(n); let f=0; const mn = Math.min(0.85, 0.45+(midi-40)*0.008);
      for (let i=0;i<n;i++){ f += ((this.rnd.next()*2-1)-f)*mn; buf[i]=f; }
      const k = Math.max(1, Math.floor(n*0.13)); const cp = buf.slice();
      for (let i=0;i<n;i++) buf[i] = cp[i]-0.6*cp[(i+k)%n];
      let damp = 0.9965+Math.min(0.003,(64-midi)*8e-5); if (damp > 0.9993) damp = 0.9993;
      let a=0,b=0,p=0,prev=0;
      for (let i=0;i<len;i++){ const x = buf[p]; out[i]=x; const avg=(x+prev)*0.5; b = avg*c + a - b*c; buf[p]=b*damp; p++; if (p>=n) p=0; a=avg; prev=x; }
      let mx=1e-4; for (let i=0;i<len;i++) mx=Math.max(mx,Math.abs(out[i]));
      for (let i=0;i<len;i++){ let g=1/mx; if (i>len-8820) g*=(len-i)/8820; if (i<40) g*=i/40; out[i]*=g; }
      this.ks[midi]=out; return out;
    }
    drum(i){
      if (this.drums[i]) return this.drums[i];
      const SR = REF; const len = Math.floor((i===0?0.45:i===1?0.24:i===2?0.07:0.06)*SR); const o = new Float32Array(len);
      let ph=0,f2=0,f3=0;
      for (let k=0;k<len;k++){
        const t=k/SR; const nz=this.rnd.next()*2-1; let x;
        if (i===0){ ph += (48+120*Math.exp(-t*32))*2*Math.PI/SR; x = Math.sin(ph)*Math.exp(-t*7.5); if (k<90) x += nz*0.35*(1-k/90); }
        else if (i===1){ x = (nz-f3)*0.55*Math.exp(-t*18) + Math.sin(1193.8052083641214*t)*0.55*Math.exp(-t*32); f3=nz; }
        else if (i===2){ const d=nz-f3; x=(d-f2)*0.5*Math.exp(-t*75); f3=nz; f2=d; }
        else { const y=(nz-f2)*0.35+f2; x=(y-f3)*2.2*Math.exp(-t*70); f3=y; f2=y; }
        o[k]=x;
      }
      let mx=1e-4; for (const x of o) mx=Math.max(mx,Math.abs(x));
      for (let k=0;k<len;k++) o[k]=o[k]/mx*0.9;
      this.drums[i]=o; return o;
    }
    process(inputs, outputs){
      const out = outputs[0]; const L = out[0], R = out[1] || out[0]; const N = L.length;
      const l = new Float32Array(N), r = new Float32Array(N); const fr = this.frame;
      for (let s = this.voices.length-1; s >= 0; s--){
        const v = this.voices[s];
        if (v.start >= fr + N) continue;
        const gl = v.gain*(1-v.pan)*0.5, gr = v.gain*(1+v.pan)*0.5; const d = v.data; const last = d.length-1; let done = false;
        for (let i=0;i<N;i++){
          if (fr+i < v.start) continue;
          if (v.mod && (v.played & 31) === 0) v.step = v.baseStep*Math.pow(2, this.semis(v, v.played)/12);
          const p = v.pos|0;
          if (p >= last || v.played >= v.end){ done = true; break; }
          let x = (d[p+1]-d[p])*(v.pos-p)+d[p];
          const rem = v.end - v.played; if (rem < 600) x *= rem/600;
          v.pos += v.step; v.played++;
          l[i] += x*gl; r[i] += x*gr;
        }
        if (done) this.voices.splice(s,1);
      }
      this.frame += N;
      let peak = 0;
      for (let i=0;i<N;i++){
        const m = (l[i]+r[i])*0.5; let w = 0;
        for (let k=0;k<4;k++){ let j = this.revPos - this.taps[k]; if (j<0) j += this.revLen; w += this.rev[j]*(0.32-k*0.05); }
        this.rev[this.revPos] = m*0.6 + 0.45*w; this.revPos = (this.revPos+1)%this.revLen;
        const a = soft((l[i]+0.5*w)*0.34)*this.master*0.98, b = soft((r[i]+0.5*w)*0.34)*this.master*0.98;
        L[i] = a; if (R !== L) R[i] = b; peak = Math.max(peak, Math.abs(a), Math.abs(b));
      }
      this.meter = Math.max(peak, this.meter*0.92);
      if (++this.meterCount >= 8){ this.meterCount = 0; this.port.postMessage({ t:'meter', v:this.meter, f:this.frame }); }
      return true;
    }
  }
  registerProcessor('armonia-synth', ArmoniaSynth);
  `;

  // las muestras de sonido (7,8 MB) se cargan después de mostrar la app: abre mucho antes en el móvil
  let samplesP = null;
  const loadSamples = () => samplesP || (samplesP = new Promise((res, rej) => {
    if (G.ARMONIA_SAMPLES) return res(G.ARMONIA_SAMPLES);
    const sc = document.createElement('script'); sc.src = 'samples.js'; sc.async = true;
    sc.onload = () => res(G.ARMONIA_SAMPLES); sc.onerror = () => { samplesP = null; rej(new Error('No se pudieron cargar los sonidos')); };
    document.head.appendChild(sc);
  }));
  if (typeof window !== 'undefined') window.addEventListener('load', () => setTimeout(loadSamples, 50));

  // Android: mantiene la pantalla encendida mientras haya sonido (se suelta 25 s después del último)
  let awakeT = 0, awake = false;
  const keepAwake = (ms = 25000) => {
    const B = G.AndroidBridge; if (!B || !B.keepAwake) return;
    if (!awake) { try { B.keepAwake(true); } catch (e) { /* */ } awake = true; }
    clearTimeout(awakeT); awakeT = setTimeout(() => { awake = false; try { B.keepAwake(false); } catch (e) { /* */ } }, ms);
  };
  G.keepAwake = keepAwake;

  const Audio = {
    ctx: null, node: null, ready: null, choice: 0, styleInstr: 1, meter: 0, listeners: new Set(), analyser: null,
    async init() {
      if (this.ready) return this.ready;
      this.ready = (async () => {
        const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
        this.ctx = ctx;
        const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
        await ctx.audioWorklet.addModule(url);
        const node = new AudioWorkletNode(ctx, 'armonia-synth', { outputChannelCount: [2] });
        this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 2048;
        node.connect(this.analyser); this.analyser.connect(ctx.destination);
        this.node = node;
        node.port.onmessage = e => { if (e.data.t === 'meter') { this.meter = e.data.v; } };
        const S = await loadSamples(); const ids = { bass: 0, acoustic: 1, nylon: 2, electric: 3 };
        const banks = {};
        for (const name of Object.keys(ids)) {
          const b = S[name];
          const data = b.data.map(s => {
            const bin = atob(s); const n = bin.length >> 1; const f = new Float32Array(n);
            for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; }
            return f;
          });
          banks[name] = { midis: b.midis, data };
          node.port.postMessage({ t: 'bank', i: ids[name], midis: b.midis, data });
        }
        node.port.postMessage({ t: 'bank', i: 4, midis: banks.electric.midis, data: banks.electric.data.map(distort) });
        this.applyInstr();
        return true;
      })();
      return this.ready;
    },
    resume() { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume(); },
    frame() { return this.ctx ? Math.round(this.ctx.currentTime * this.ctx.sampleRate) : 0; },
    sr() { return this.ctx ? this.ctx.sampleRate : 44100; },
    effective() { return this.choice === 0 ? this.styleInstr : this.choice; },
    setChoice(i) { this.choice = i; this.applyInstr(); },
    setStyle(style) { this.styleInstr = P.instrumentFor(style); this.applyInstr(); },
    applyInstr() { if (this.node) this.node.port.postMessage({ t: 'instr', v: this.effective() }); },
    setVolume(v) { if (this.node) this.node.port.postMessage({ t: 'vol', v }); },
    send(list) { if (this.node && list.length) { this.node.port.postMessage({ t: 'ev', list }); keepAwake(); } },
    stopAll() { if (this.node) this.node.port.postMessage({ t: 'stop' }); },
    // Utilidades inmediatas (mismas que Synth.note / strum / arpeggio de la app)
    note(midi, delaySec = 0, gain = 0.9) {
      if (!this.node) return; this.resume();
      this.send([{ k: 'gtr', midi, f: this.frame() + Math.round((delaySec + 0.03) * this.sr()), g: gain, p: Math.max(-0.6, Math.min(0.6, (midi - 60) / 40)), d: 0 }]);
      this.emit({ type: 'note', midi, at: performance.now() + delaySec * 1000 });
    },
    strum(frets, down = true, gain = 1) {
      const m = V.midis(frets);
      m.forEach((x, i) => this.note(m[down ? i : m.length - 1 - i], i * 0.022, (down ? 1 : 0.7) * gain));
    },
    arpeggio(frets, gap = 0.16) {
      const m = V.midis(frets);
      m.forEach((x, i) => this.note(x, i * gap, 0.9));
      for (let i = m.length - 2; i >= 0; i--) this.note(m[i], (m.length * 2 - 2 - i) * gap, 0.8);
    },
    drum(i, delaySec = 0, g = 1) { if (this.node) this.send([{ k: 'drum', i, f: this.frame() + Math.round((delaySec + 0.03) * this.sr()), g }]); },
    on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
    emit(e) { for (const f of this.listeners) try { f(e); } catch (err) { console.error(err); } }
  };

  function distort(src) {
    const o = new Float32Array(src.length); let f = 0, f2 = 0, mx = 1e-4;
    for (let i = 0; i < src.length; i++) {
      const x = src[i] * 9; let y = ((27 + x * x) * x) / (x * (9 * x) + 27);
      if (y > 1) y = 1; else if (y < -1) y = -1;
      f += (y - f) * 0.42; f2 += 0.55 * (f - f2); o[i] = f2; mx = Math.max(mx, Math.abs(f2));
    }
    for (let i = 0; i < o.length; i++) o[i] = (o[i] / mx) * 0.62;
    return o;
  }

  // mezclador por pistas: acordes (guitarra), fraseo, bajo, batería y voz · M silencia, S deja solo
  const MIXK = { gtr: 'gtr', mel: 'mel', bass: 'bass', drum: 'drum', voc: 'voice' };
  function mixAudible(mix, k) { const m = mix[k]; if (!m) return true; if (m.m) return false; const solo = Object.keys(mix).some(x => mix[x] && mix[x].s); return solo ? !!m.s : true; }
  function mixEvents(ev, mix) { const out = []; for (const e of ev) { const k = MIXK[e.k] || e.k; if (!mixAudible(mix, k)) continue; const v = mix[k] && mix[k].v != null ? mix[k].v : 1; out.push(v === 1 || e.g == null ? e : Object.assign({}, e, { g: e.g * v })); } return out; }
  // ───────────── Secuenciador (Player de la app) ─────────────
  class Player {
    constructor(cb) {
      this.cb = cb || {}; this.items = []; this.rhythm = G.Armonia.Rhythm.POP; this.bpm = 100;
      this.loop = true; this.drums = true; this.bass = true; this.playing = false;
      this.scaleRoot = 0; this.scaleSemis = T.MAJOR; this.lastMel = -1; this.timers = [];
    }
    setScale(root, semis) { this.scaleRoot = root; this.scaleSemis = semis; }
    setItems(l) { this.items = l.slice(); }
    setBpm(b) { this.bpm = Math.max(30, Math.min(260, b)); }
    start() {
      if (!this.items.length || !Audio.node) return;
      this.stopInternal(); Audio.resume();
      this.playing = true; this.bar = 0; this.lastMel = -1;
      const sr = Audio.sr();
      this.nextBarFrame = Audio.frame() + Math.round(0.2 * sr);
      this.schedule();
    }
    stop() {
      const was = this.playing; this.stopInternal(); Audio.stopAll();
      if (was && this.cb.onStop) this.cb.onStop();
    }
    stopInternal() { this.playing = false; this.timers.forEach(clearTimeout); this.timers = []; }
    at(frame, fn) {
      const lat = (Audio.ctx.outputLatency || Audio.ctx.baseLatency || 0.02);
      const ms = (frame / Audio.sr() - Audio.ctx.currentTime + lat) * 1000;
      this.timers.push(setTimeout(() => { if (this.playing) fn(); }, Math.max(0, ms)));
      if (this.timers.length > 400) this.timers.splice(0, 200);
    }
    schedule() {
      if (!this.playing || !this.items.length) return;
      const size = this.items.length; const sr = Audio.sr();
      if (this.bar >= size && !this.loop) { this.at(this.nextBarFrame, () => this.stop()); return; }
      const i = this.bar % size; const item = this.items[i]; const next = this.items[(i + 1) % size];
      const r = item.rhythm || this.rhythm; const beats = r.beats;
      const barSec = P.barSec(r, this.bpm); const barF = Math.round(barSec * sr); const d = barSec / r.steps;
      const mid = V.midis(item.frets); const t0 = this.nextBarFrame; const ev = []; const notes = [];
      const toF = s => Math.round(s * sr);
      for (let s = 0; s < r.steps; s++) {
        let ts = s * d; if (r.swing > 0 && s % 2 === 1) ts += r.swing * d;
        const f = t0 + toF(ts);
        for (const g of P.guitarEvents(r.gtr.charAt(s), mid, item)) {
          if (g.drum != null) ev.push({ k: 'drum', i: g.drum, f: f + toF(g.off / 44100), g: g.gain });
          else { ev.push({ k: 'gtr', midi: g.midi, f: f + toF(g.off / 44100), g: g.gain, d: g.dur, p: g.pan }); notes.push({ f: f + toF(g.off / 44100), midi: g.midi, kind: 'gtr', str: g.str }); }
        }
        if (this.bass) {
          const bo = item.bassN; const bn = bo ? (bo[s] ? bo[s].m : -1) : P.bassNote(r.bass.charAt(s), Math.trunc((s * beats) / r.steps), item, next);
          const bd = bo && bo[s] ? Math.max(0.08, bo[s].len * d * 0.95) : Math.min(0.9, 2.2 * d);
          if (bn > 0) { ev.push({ k: 'bass', midi: bn, f, g: 1.1, d: bd }); notes.push({ f, midi: bn, kind: 'bass' }); }
        }
        const mc = r.mel.charCodeAt(s);
        if (r.mel.charAt(s) !== '-') {
          const mn = P.melodyNote(mc, item, this.scaleRoot, item.dia || this.scaleSemis);
          if (mn > 0) {
            let e = s + 1; while (e < r.steps && r.mel.charAt(e) === '-') e++;
            ev.push({ k: 'mel', midi: mn, f, g: 0.95, d: Math.min(1.6, (e - s) * d + 0.08), a: r.art.charAt(s), prev: this.lastMel });
            notes.push({ f, midi: mn, kind: 'mel', art: r.art.charAt(s) });
            this.lastMel = mn;
          }
        }
        if (this.drums) {
          const k = r.kick.charAt(s), sn = r.snare.charAt(s), h = r.hat.charAt(s);
          if (k !== '-') ev.push({ k: 'drum', i: 0, f, g: k === 'K' ? 1 : 0.55 });
          if (sn !== '-') ev.push({ k: 'drum', i: 1, f, g: sn === 'S' ? 1 : 0.5 });
          if (h !== '-') ev.push({ k: 'drum', i: 2, f, g: h === 'H' ? 1 : 0.55 });
        }
        const step = s;
        this.at(f, () => this.cb.onStep && this.cb.onStep(i, step, r));
      }
      if (this.cb.extra) { const x = this.cb.extra(i, t0, sr); if (x && x.length) ev.push(...x); }
      if (i === 0 && this.cb.onTop) this.cb.onTop(t0 / sr);
      Audio.send(this.mix ? mixEvents(ev, this.mix) : ev);
      for (const n of notes) this.at(n.f, () => Audio.emit({ type: 'note', midi: n.midi, kind: n.kind, str: n.str, at: performance.now() }));
      this.at(t0, () => this.cb.onChord && this.cb.onChord(i));
      for (let b = 0; b < beats; b++) this.at(t0 + Math.round((b * barF) / beats), () => this.cb.onBeat && this.cb.onBeat(b, beats));
      this.nextBarFrame += barF; this.bar++;
      const wait = (this.nextBarFrame / sr - Audio.ctx.currentTime) * 1000 - 260;
      this.timers.push(setTimeout(() => this.schedule(), Math.max(0, wait)));
    }
  }

  // ───────────── Render offline (WAV) y MIDI ─────────────
  function buildEvents(items, rhythm, bpm, repeats, opts) {
    const sr = 44100; const ev = []; let f = Math.round((opts.lead != null ? opts.lead : 0.1) * sr); let lastMel = -1; const midiEv = [];
    for (let rep = 0; rep < repeats; rep++) for (let i = 0; i < items.length; i++) {
      const item = items[i], next = items[(i + 1) % items.length]; const r = item.rhythm || rhythm;
      const barSec = P.barSec(r, bpm); const d = barSec / r.steps; const mid = V.midis(item.frets);
      for (let s = 0; s < r.steps; s++) {
        let ts = s * d; if (r.swing > 0 && s % 2 === 1) ts += r.swing * d; const t = f + Math.round(ts * sr);
        for (const g of P.guitarEvents(r.gtr.charAt(s), mid, item)) {
          if (g.drum != null) { ev.push({ k: 'drum', i: 3, f: t + g.off, g: g.gain }); continue; }
          ev.push({ k: 'gtr', midi: g.midi, f: t + g.off, g: g.gain, d: g.dur, p: g.pan });
          midiEv.push({ ch: 0, t: (t + g.off) / sr, dur: g.dur > 0 ? g.dur : Math.min(1.5, barSec / 2), n: g.midi, v: Math.round(60 + g.gain * 60) });
        }
        if (opts.bass) { const bo = item.bassN; const bn = bo ? (bo[s] ? bo[s].m : -1) : P.bassNote(r.bass.charAt(s), Math.trunc((s * r.beats) / r.steps), item, next); const bd = bo && bo[s] ? Math.max(0.08, bo[s].len * d * 0.95) : Math.min(0.9, 2.2 * d); if (bn > 0) { ev.push({ k: 'bass', midi: bn, f: t, g: 1.1, d: bd }); midiEv.push({ ch: 1, t: t / sr, dur: bd, n: bn, v: 100 }); } }
        if (r.mel.charAt(s) !== '-') {
          const mn = P.melodyNote(r.mel.charCodeAt(s), item, opts.scaleRoot, item.dia || opts.scaleSemis);
          if (mn > 0) { let e = s + 1; while (e < r.steps && r.mel.charAt(e) === '-') e++; const du = Math.min(1.6, (e - s) * d + 0.08); ev.push({ k: 'mel', midi: mn, f: t, g: 0.95, d: du, a: r.art.charAt(s), prev: lastMel }); midiEv.push({ ch: 2, t: t / sr, dur: du, n: mn, v: 110 }); lastMel = mn; }
        }
        if (opts.drums) {
          const k = r.kick.charAt(s), sn = r.snare.charAt(s), h = r.hat.charAt(s);
          if (k !== '-') { ev.push({ k: 'drum', i: 0, f: t, g: k === 'K' ? 1 : 0.55 }); midiEv.push({ ch: 9, t: t / sr, dur: 0.1, n: 36, v: k === 'K' ? 110 : 70 }); }
          if (sn !== '-') { ev.push({ k: 'drum', i: 1, f: t, g: sn === 'S' ? 1 : 0.5 }); midiEv.push({ ch: 9, t: t / sr, dur: 0.1, n: 38, v: sn === 'S' ? 110 : 60 }); }
          if (h !== '-') { ev.push({ k: 'drum', i: 2, f: t, g: h === 'H' ? 1 : 0.55 }); midiEv.push({ ch: 9, t: t / sr, dur: 0.05, n: 42, v: h === 'H' ? 90 : 55 }); }
        }
      }
      f += Math.round(barSec * sr);
    }
    return { ev, midiEv, total: f + 3 * sr };
  }
  async function renderWav(items, rhythm, bpm, repeats, opts) {
    let { ev, total } = buildEvents(items, rhythm, bpm, repeats, opts);
    if (opts && opts.mix) ev = mixEvents(ev, opts.mix); // la mezcla de pistas de Componer (máster)
    return renderEvents(ev, total);
  }
  async function renderEvents(ev, total) {
    await Audio.init();
    const off = new OfflineAudioContext(2, total, 44100);
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
    await off.audioWorklet.addModule(url);
    const node = new AudioWorkletNode(off, 'armonia-synth', { outputChannelCount: [2] });
    node.connect(off.destination);
    const S = await loadSamples(); const ids = { bass: 0, acoustic: 1, nylon: 2, electric: 3 }; let el;
    for (const name of Object.keys(ids)) {
      const b = S[name]; const data = b.data.map(s => { const bin = atob(s); const n = bin.length >> 1; const f = new Float32Array(n); for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; } return f; });
      if (name === 'electric') el = data;
      node.port.postMessage({ t: 'bank', i: ids[name], midis: b.midis, data });
    }
    node.port.postMessage({ t: 'bank', i: 4, midis: S.electric.midis, data: el.map(distort) });
    node.port.postMessage({ t: 'instr', v: Audio.effective() });
    node.port.postMessage({ t: 'ev', list: ev });
    await new Promise(r => setTimeout(r, 120));
    const buf = await off.startRendering();
    return encodeWav(buf);
  }
  function encodeWav(buf) {
    const n = buf.length, ch = 2; const out = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); out.setUint32(16, 16, true);
    out.setUint16(20, 1, true); out.setUint16(22, ch, true); out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * ch * 2, true);
    out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * ch * 2, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1); let o = 44;
    for (let i = 0; i < n; i++) { out.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); out.setInt16(o + 2, Math.max(-1, Math.min(1, R[i])) * 32767, true); o += 4; }
    return new Blob([out.buffer], { type: 'audio/wav' });
  }
  function midiFile(items, rhythm, bpm, repeats, opts) {
    const { midiEv } = buildEvents(items, rhythm, bpm, repeats, opts);
    const tpq = 480; const tps = tpq * bpm / 60;
    const vlq = n => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
    const names = ['Guitarra', 'Bajo', 'Melodía'], progs = [25, 33, 27];
    const tracks = [];
    const tempo = Math.round(60000000 / bpm);
    tracks.push([0, 0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255, 0, 0xff, 0x2f, 0]);
    for (const ch of [0, 1, 2, 9]) {
      const list = []; midiEv.filter(e => e.ch === ch).forEach(e => { const a = Math.round(e.t * tps), b = Math.max(a + 1, Math.round((e.t + e.dur) * tps)); list.push([a, 0x90 | ch, e.n, e.v], [b, 0x80 | ch, e.n, 0]); });
      if (!list.length) continue;
      list.sort((x, y) => x[0] - y[0] || (x[1] & 0xf0) - (y[1] & 0xf0));
      const nm = ch === 9 ? 'Batería' : names[ch]; const tr = [0, 0xff, 0x03, ...vlq(nm.length), ...[...nm].map(c => c.charCodeAt(0) & 127)];
      if (ch !== 9) tr.push(0, 0xc0 | ch, progs[ch]);
      let last = 0; for (const e of list) { tr.push(...vlq(e[0] - last), e[1], e[2], e[3]); last = e[0]; }
      tr.push(0, 0xff, 0x2f, 0); tracks.push(tr);
    }
    const bytes = [0x4d, 0x54, 0x68, 0x64, 0, 0, 0, 6, 0, 1, 0, tracks.length, tpq >> 8, tpq & 255];
    for (const t of tracks) { const n = t.length; bytes.push(0x4d, 0x54, 0x72, 0x6b, (n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255, ...t); }
    return new Blob([new Uint8Array(bytes)], { type: 'audio/midi' });
  }

  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (!document.hidden) Audio.resume(); });
  G.ArmoniaAudio = Audio;
  G.ArmoniaPlayer = Player;
  G.ArmoniaExport = { renderWav, renderEvents, midiFile, encodeWav }; G.ArmoniaMix = { audible: mixAudible, events: mixEvents };
})(window);

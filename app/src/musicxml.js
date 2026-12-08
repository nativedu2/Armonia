/* Armonía · exportar a MusicXML (lo abren Guitar Pro 7/8, MuseScore, TuxGuitar, Finale, Sibelius…) */
(function (G) {
  'use strict';
  const A = G.Armonia, T = A.T, V = A.V;
  const DIV = 24; // divisiones por negra (sirve para tresillos y fusas)
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const SHARP = [['C', 0], ['C', 1], ['D', 0], ['D', 1], ['E', 0], ['F', 0], ['F', 1], ['G', 0], ['G', 1], ['A', 0], ['A', 1], ['B', 0]];
  const FLAT = [['C', 0], ['D', -1], ['D', 0], ['E', -1], ['E', 0], ['F', 0], ['G', -1], ['G', 0], ['A', -1], ['A', 0], ['B', -1], ['B', 0]];
  const FLAT_KEYS = new Set([5, 10, 3, 8, 1, 6]); // F, B♭, E♭, A♭, D♭, G♭
  const pitch = (midi, keyPc) => { const [st, al] = (FLAT_KEYS.has(keyPc) ? FLAT : SHARP)[midi % 12]; const oct = Math.floor(midi / 12) - 1; return `<pitch><step>${st}</step>${al ? `<alter>${al}</alter>` : ''}<octave>${oct}</octave></pitch>`; };
  const TYPE = { 1: 'whole', 2: 'half', 4: 'quarter', 8: 'eighth', 16: '16th', 32: '32nd', 64: '64th' };
  const durOf = c => Math.round(DIV * 4 / c.d * (c.dot ? 1.5 : 1) * (c.tri ? 2 / 3 : 1));
  const FIFTHS = { 0: 0, 7: 1, 2: 2, 9: 3, 4: 4, 11: 5, 6: 6, 5: -1, 10: -2, 3: -3, 8: -4, 1: -5 };
  const STEP = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'];
  const tuningXml = tun => tun.map((m, i) => { const [st, al] = SHARP[m % 12]; return `<staff-tuning line="${i + 1}"><tuning-step>${st}</tuning-step>${al ? `<tuning-alter>${al}</tuning-alter>` : ''}<tuning-octave>${Math.floor(m / 12) - 1}</tuning-octave></staff-tuning>`; }).join('');
  const head = (title, part) => `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0">
  <work><work-title>${esc(title)}</work-title></work>
  <identification><encoding><software>Armonía</software><encoding-date>${new Date().toISOString().slice(0, 10)}</encoding-date></encoding></identification>
  <part-list><score-part id="P1"><part-name>${esc(part)}</part-name><score-instrument id="P1-I1"><instrument-name>${esc(part)}</instrument-name></score-instrument><midi-instrument id="P1-I1"><midi-channel>1</midi-channel><midi-program>${/bajo/i.test(part) ? 34 : 26}</midi-program></midi-instrument></score-part></part-list>
  <part id="P1">`;
  const tail = `\n  </part>\n</score-partwise>\n`;

  // ── acordes (cifrado) ──
  const KIND = { maj: ['major'], m: ['minor'], '7': ['dominant'], maj7: ['major-seventh'], m7: ['minor-seventh'], m7b5: ['half-diminished'], dim: ['diminished'], dim7: ['diminished-seventh'], aug: ['augmented'], sus2: ['suspended-second'], sus4: ['suspended-fourth'], '6': ['major-sixth'], m6: ['minor-sixth'], '9': ['dominant-ninth'], maj9: ['major-ninth'], m9: ['minor-ninth'], '11': ['dominant-11th'], m11: ['minor-11th'], '13': ['dominant-13th'], mMaj7: ['major-minor'], '5': ['power'], add9: ['major', [9, 0, 'add']], '7sus4': ['suspended-fourth', [7, -1, 'add']], '7b9': ['dominant', [9, -1, 'add']], '7#9': ['dominant', [9, 1, 'add']] };
  function harmony(root, q, keyPc) {
    const k = KIND[q] || ['major']; const [st, al] = (FLAT_KEYS.has(keyPc) ? FLAT : SHARP)[root];
    const Q = T.Q.get(q);
    return `<harmony><root><root-step>${st}</root-step>${al ? `<root-alter>${al}</root-alter>` : ''}</root><kind text="${esc(Q ? Q.sym : '')}">${k[0]}</kind>${k[1] ? `<degree><degree-value>${k[1][0]}</degree-value><degree-alter>${k[1][1]}</degree-alter><degree-type>${k[1][2]}</degree-type></degree>` : ''}</harmony>`;
  }

  // ── tablatura (frases, licks, arpegios) ──
  function fromTab(tab) {
    const B = V.BASS || {}; const tun = (tab.inst && B[tab.inst]) || V.STD; const bass = /^bass/.test(tab.inst || '');
    const keyPc = tab.key || 0; const beats = tab.beats || 4, unit = tab.unit || 4; const barDiv = DIV * 4 / unit * beats;
    let xml = head(tab.name || 'Frase', bass ? 'Bajo' : 'Guitarra'); let m = 1, acc = 0, body = '', first = true;
    const attrs = () => `<attributes><divisions>${DIV}</divisions><key><fifths>${FIFTHS[keyPc] || 0}</fifths></key><time><beats>${beats}</beats><beat-type>${unit}</beat-type></time><staves>2</staves>
        <clef number="1"><sign>${bass ? 'F' : 'G'}</sign><line>${bass ? 4 : 2}</line><clef-octave-change>-1</clef-octave-change></clef><clef number="2"><sign>TAB</sign><line>5</line></clef>
        <staff-details number="2"><staff-lines>${tun.length}</staff-lines>${tuningXml(tun)}</staff-details></attributes>
      <direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${tab.bpm || 90}</per-minute></metronome></direction-type><sound tempo="${tab.bpm || 90}"/></direction>`;
    const flush = () => { xml += `\n    <measure number="${m}">${first ? attrs() : ''}${body}</measure>`; m++; body = ''; acc = 0; first = false; };
    const noteXml = (c, staff, withTech) => {
      const d = durOf(c); const ty = TYPE[c.d] || 'quarter';
      const tm = c.tri ? `<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>` : '';
      const ns = (c.notes || []).filter(n => n.s < tun.length);
      if (!ns.length) return `<note><rest/><duration>${d}</duration><voice>${staff}</voice><type>${ty}</type>${c.dot ? '<dot/>' : ''}${tm}<staff>${staff}</staff></note>`;
      return ns.slice().sort((a, b) => a.s - b.s).map((n, i) => {
        const t = n.t || {}; const midi = tun[n.s] + n.f;
        const tech = []; const orn = []; const notn = [];
        if (withTech) {
          tech.push(`<string>${tun.length - n.s}</string><fret>${n.f}</fret>`);
          if (t.h) tech.push('<hammer-on type="stop">H</hammer-on>');
          if (t.b || t.br || t.pb || t.pr) { const amt = t.b || t.br || t.pb || t.pr || 1; tech.push(`<bend><bend-alter>${(amt * 2).toFixed(0)}</bend-alter>${t.pb || t.pr ? '<pre-bend/>' : ''}${t.br || t.pr ? '<release/>' : ''}</bend>`); }
          if (t.harm) tech.push('<harmonic><natural/></harmonic>');
          if (t.tap) tech.push('<tap/>');
          if (t.v) orn.push('<wavy-line type="start"/>');
          if (t.sl) notn.push('<slide type="stop" number="1"/>');
          if (t.acc) notn.push('<articulations><accent/></articulations>');
        }
        const nh = t.x ? '<notehead>x</notehead>' : t.harm ? '<notehead>diamond</notehead>' : '';
        const notations = (tech.length || orn.length || notn.length) ? `<notations>${notn.join('')}${orn.length ? `<ornaments>${orn.join('')}</ornaments>` : ''}${tech.length ? `<technical>${tech.join('')}</technical>` : ''}</notations>` : '';
        return `<note>${i ? '<chord/>' : ''}${pitch(midi, keyPc)}<duration>${d}</duration><voice>${staff}</voice><type>${ty}</type>${c.dot ? '<dot/>' : ''}${tm}${nh}<staff>${staff}</staff>${notations}</note>`;
      }).join('');
    };
    for (const c of tab.cols) {
      const d = durOf(c);
      if (acc + d > barDiv + 0.5 && acc > 0) { if (acc < barDiv) body += `<forward><duration>${barDiv - acc}</duration></forward>`; flush(); }
      if (c.notes && c.notes.some(n => n.t && n.t.pm)) body += '<direction placement="below"><direction-type><words>P.M.</words></direction-type><staff>2</staff></direction>';
      if (c.chord) body += `<direction placement="above"><direction-type><words>${esc(c.chord)}</words></direction-type></direction>`;
      // pentagrama (staff 1) y tablatura (staff 2) con los mismos valores
      body += noteXml(c, 1, false) + `<backup><duration>${d}</duration></backup>` + noteXml(c, 2, true);
      acc += d; if (acc >= barDiv - 0.5) flush();
    }
    if (acc > 0 || first) { if (acc < barDiv) body += `<note><rest/><duration>${barDiv - acc}</duration><voice>1</voice><staff>1</staff></note>`; flush(); }
    return xml + tail;
  }

  // ── canción: cifrado por compás, secciones y letra ──
  function fromSong(song) {
    const minor = [1, 2, 5, 6, 7, 8].includes(song.mode); const kn = (minor ? T.KEY_MINOR : T.KEY_MAJOR)[song.key]; const keyPc = T.pcOf(kn);
    const beats = 4, barDiv = DIV * 4; let xml = head(song.title || 'Canción', 'Guitarra'); let m = 1;
    song.sections.forEach((sec, si) => {
      for (let r = 0; r < Math.max(1, sec.repeat || 1); r++) sec.bars.forEach((bar, bi) => {
        let body = '';
        if (m === 1) body += `<attributes><divisions>${DIV}</divisions><key><fifths>${FIFTHS[minor ? T.mod12(keyPc + 3) : keyPc] || 0}</fifths>${minor ? '<mode>minor</mode>' : '<mode>major</mode>'}</key><time><beats>${beats}</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line><clef-octave-change>-1</clef-octave-change></clef></attributes>
      <direction placement="above"><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${song.bpm}</per-minute></metronome></direction-type><sound tempo="${song.bpm}"/></direction>`;
        if (bi === 0 && r === 0) body += `<direction placement="above"><direction-type><rehearsal>${esc(sec.name || sec.type)}</rehearsal></direction-type></direction>`;
        const cs = (bar.c || []).map(e => { try { return T.Chord.decode(e); } catch (x) { return null; } }).filter(Boolean);
        const half = barDiv / 2;
        if (!cs.length) body += `<note><rest measure="yes"/><duration>${barDiv}</duration><voice>1</voice><type>whole</type></note>`;
        cs.forEach((c, i) => {
          body += harmony(c.rootPc(kn), c.q, keyPc);
          const d = cs.length === 2 ? half : barDiv;
          // notas de barra (slash) en la línea central para que se vea el ritmo del cifrado
          const n = cs.length === 2 ? 2 : 4;
          for (let k = 0; k < n; k++) body += `<note><pitch><step>B</step><octave>4</octave></pitch><duration>${d / n}</duration><voice>1</voice><type>quarter</type><notehead>slash</notehead>${k === 0 && i === 0 && bar.lyric ? `<lyric number="1"><syllabic>single</syllabic><text>${esc(bar.lyric)}</text></lyric>` : ''}</note>`;
        });
        xml += `\n    <measure number="${m}">${body}</measure>`; m++;
      });
    });
    return xml + tail;
  }

  const safe = s => (s || 'armonia').replace(/[\\/:*?"<>|]+/g, '').trim() || 'armonia';
  const save = (xml, name) => G.UI.download(new Blob([xml], { type: 'application/vnd.recordare.musicxml+xml' }), safe(name) + '.musicxml');
  G.MusicXML = { fromTab, fromSong, exportTab: tab => save(fromTab(tab), tab.name), exportSong: song => save(fromSong(song), song.title) };
  void STEP;
})(window);

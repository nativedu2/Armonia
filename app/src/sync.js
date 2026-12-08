/* Armonía · sincronizar canciones, tablaturas, ritmos y progresiones entre dispositivos (sin cuentas) */
(function (G) {
  'use strict';
  const { h, icon, toast, modal, header } = G.UI;
  const App = G.App, S = App.S;
  const DESK = !G.AndroidBridge;
  const FILE = 'Armonia-sincronizacion.armonia';

  // ── paquete con todo lo tuyo ──
  function pack() {
    return { app: 'Armonia', type: 'sync', v: 1, at: Date.now(), device: DESK ? 'Windows' : 'Android',
      songs: S.songs || [], tabs: S.tabs || [], userRhythms: S.userRhythms || [], userProgs: S.userProgs || [], myChords: S.myChords || [], editorSaved: S.editorSaved || [] };
  }
  // ── fusión: une las dos copias; de cada canción o tablatura se queda la versión más reciente ──
  function merge(o) {
    const r = { songsNew: 0, songsUpd: 0, tabsNew: 0, tabsUpd: 0, other: 0 };
    const byId = (mine, theirs, kN, kU) => {
      const idx = new Map(mine.map((x, i) => [x.id, i]));
      for (const t of theirs || []) {
        if (!t || !t.id) continue; const i = idx.get(t.id);
        if (i == null) { mine.push(t); r[kN]++; }
        else if ((t.updated || 0) > (mine[i].updated || 0)) { mine[i] = t; r[kU]++; }
      }
    };
    S.songs = S.songs || []; S.tabs = S.tabs || [];
    byId(S.songs, o.songs, 'songsNew', 'songsUpd'); byId(S.tabs, o.tabs, 'tabsNew', 'tabsUpd');
    // la canción y la frase abiertas también se actualizan si la otra copia es más nueva
    if (S.song) { const n = S.songs.find(x => x.id === S.song.id); if (n && (n.updated || 0) > (S.song.updated || 0)) S.song = JSON.parse(JSON.stringify(n)); }
    if (S.tab) { const n = S.tabs.find(x => x.id === S.tab.id); if (n && (n.updated || 0) > (S.tab.updated || 0)) S.tab = JSON.parse(JSON.stringify(n)); }
    const byName = (k, list) => { S[k] = S[k] || []; const names = new Set(S[k].map(x => x && (x.name || JSON.stringify(x)))); for (const x of list || []) { const n = x && (x.name || JSON.stringify(x)); if (n && !names.has(n)) { S[k].push(x); names.add(n); r.other++; } } };
    byName('userRhythms', o.userRhythms); byName('userProgs', o.userProgs); byName('myChords', o.myChords); byName('editorSaved', o.editorSaved);
    S.syncLast = Date.now(); App.save();
    try { G.Shared && G.Shared.reloadUserRhythms && G.Shared.reloadUserRhythms(); } catch (e) { /* */ }
    return r;
  }
  const summary = r => {
    const p = []; if (r.songsNew) p.push(r.songsNew + ' canciones nuevas'); if (r.songsUpd) p.push(r.songsUpd + ' canciones actualizadas');
    if (r.tabsNew) p.push(r.tabsNew + ' frases nuevas'); if (r.tabsUpd) p.push(r.tabsUpd + ' frases actualizadas'); if (r.other) p.push(r.other + ' ritmos/progresiones');
    return p.length ? 'Sincronizado: ' + p.join(', ') : 'Sincronizado: ya tenías todo al día';
  };

  // ── carpeta en la nube (Windows): OneDrive, Google Drive, Dropbox… ──
  let dirHandle = null;
  const idb = () => new Promise((res, rej) => { const q = indexedDB.open('armonia-sync', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = rej; });
  const kvGet = async k => { const db = await idb(); return new Promise(res => { const t = db.transaction('kv').objectStore('kv').get(k); t.onsuccess = () => res(t.result); t.onerror = () => res(null); }); };
  const kvSet = async (k, v) => { const db = await idb(); return new Promise(res => { const t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = res; }); };
  async function ensurePerm(ask) {
    if (!dirHandle) dirHandle = await kvGet('dir').catch(() => null);
    if (!dirHandle) return false;
    try { let p = await dirHandle.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && ask) p = await dirHandle.requestPermission({ mode: 'readwrite' }); return p === 'granted'; } catch (e) { return false; }
  }
  async function chooseFolder() {
    if (!G.showDirectoryPicker) { toast('Este equipo no permite elegir carpeta: usa «Enviar copia» y «Abrir copia».'); return; }
    try { dirHandle = await G.showDirectoryPicker({ id: 'armonia-sync', mode: 'readwrite' }); await kvSet('dir', dirHandle); S.syncDir = dirHandle.name; App.save(); await syncFolder(true); }
    catch (e) { if (e && e.name !== 'AbortError') toast('No se pudo usar esa carpeta'); }
  }
  let busy = false;
  async function syncFolder(verbose, ask) {
    if (busy || !DESK || !S.syncDir) return; busy = true;
    try {
      if (!(await ensurePerm(ask))) { if (verbose) toast('Pulsa «Sincronizar ahora» para dar permiso a la carpeta'); return; }
      let remote = null;
      try { const fh = await dirHandle.getFileHandle(FILE); const txt = await (await fh.getFile()).text(); remote = JSON.parse(txt); } catch (e) { /* aún no existe */ }
      const r = remote && remote.type === 'sync' ? merge(remote) : null;
      const fh = await dirHandle.getFileHandle(FILE, { create: true }); const w = await fh.createWritable(); await w.write(JSON.stringify(pack())); await w.close();
      S.syncLast = Date.now(); App.save();
      if (verbose) toast(r ? summary(r) : 'Copia guardada en «' + S.syncDir + '»');
      if (r && (r.songsNew + r.songsUpd + r.tabsNew + r.tabsUpd)) App.refresh();
    } catch (e) { if (verbose) toast('No se pudo sincronizar con la carpeta'); }
    finally { busy = false; }
  }

  // ── archivo para enviar a otro dispositivo (móvil, tablet, otro PC) ──
  function sendCopy() {
    const json = JSON.stringify(pack());
    if (G.AndroidBridge && G.AndroidBridge.share) { try { G.AndroidBridge.share(FILE, 'application/octet-stream', btoa(unescape(encodeURIComponent(json))), 'Mis canciones de Armonía: ábrelo en Armonía para sincronizar.'); return; } catch (e) { /* sigue */ } }
    G.UI.download(new Blob([json], { type: 'application/json' }), FILE);
    toast('Copia guardada: envíala por Drive, WhatsApp o correo y ábrela en el otro dispositivo');
  }
  function openCopy() {
    const inp = h('input', { type: 'file', accept: '.armonia,.json,application/json,application/octet-stream' });
    inp.onchange = async () => { try { const o = JSON.parse(await inp.files[0].text()); if (o.type !== 'sync') { G.__openShared ? G.__openShared(JSON.stringify(o)) : toast('Ese archivo no es una copia de sincronización'); return; } toast(summary(merge(o))); App.refresh(); } catch (e) { toast('No se pudo abrir la copia'); } };
    inp.click();
  }

  // ── ventana ──
  function dialog() {
    modal((b, close) => {
      const last = S.syncLast ? new Date(S.syncLast).toLocaleString('es-ES') : 'nunca';
      const n = (S.songs || []).length, t = (S.tabs || []).length;
      b.append(header('Sincronizar entre dispositivos', 'Tus canciones, frases, ritmos y progresiones en el PC, el móvil y la tablet. Sin cuentas.', close),
        h('div', { class: 'stack' },
          h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, h('span', { class: 'badge' }, n + ' canciones'), h('span', { class: 'badge c' }, t + ' frases y tablaturas'), h('span', { class: 'badge g' }, 'Última sincronización: ' + last)),
          DESK ? h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, '☁️ Automática con una carpeta en la nube'),
            h('p', { class: 'muted' }, 'Elige tu carpeta de OneDrive, Google Drive o Dropbox. Armonía guarda ahí una copia cada vez que cambias algo y, al abrirse, recoge lo que hayas hecho en otros ordenadores.'),
            S.syncDir ? h('div', { class: 'hint' }, 'Carpeta: «' + S.syncDir + '»') : null,
            h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn primary', onclick: () => chooseFolder().then(() => { close(); dialog(); }) }, icon('save'), S.syncDir ? 'Cambiar carpeta' : 'Elegir carpeta'),
              S.syncDir ? h('button', { class: 'btn gold', onclick: () => syncFolder(true, true) }, '⟳ Sincronizar ahora') : null,
              S.syncDir ? h('button', { class: 'btn', onclick: () => { S.syncDir = null; dirHandle = null; kvSet('dir', null); App.save(); close(); dialog(); } }, 'Dejar de sincronizar') : null)) : null,
          h('div', { class: 'panel pad' }, h('div', { class: 'ttl' }, '📲 Con el móvil o la tablet'),
            h('p', { class: 'muted' }, '1. Pulsa «Enviar copia» y mándala por Google Drive, WhatsApp o correo. 2. En el otro dispositivo, abre el archivo (o pulsa «Abrir copia recibida»). Se juntan las dos: de cada canción se queda la versión más reciente y no se borra nada.'),
            h('div', { class: 'row', style: { gap: '8px' } }, h('button', { class: 'btn primary', onclick: sendCopy }, icon('download'), 'Enviar copia'), h('button', { class: 'btn', onclick: openCopy }, icon('download'), 'Abrir copia recibida')))));
    }, { size: 'md' });
  }

  // ── enganches: abrir un .armonia de sincronización, guardar automáticamente, menú Datos ──
  const prevOpen = G.__openShared;
  const hookOpen = () => {
    const base = G.__openShared; if (!base || base.__sync) return;
    const f = text => { try { const o = JSON.parse(text); if (o && o.type === 'sync') { toast(summary(merge(o))); App.refresh(); return; } } catch (e) { /* no es JSON plano */ } base(text); };
    f.__sync = true; G.__openShared = f;
  };
  void prevOpen;
  const save0 = App.save; let tSave = 0;
  App.save = function () { const r = save0.apply(this, arguments); if (DESK && S.syncDir) { clearTimeout(tSave); tSave = setTimeout(() => syncFolder(false), 4000); } return r; };
  const start0 = App.start.bind(App);
  App.start = function () {
    start0(); hookOpen();
    if (DESK && S.syncDir) { setTimeout(() => syncFolder(false), 1500); addEventListener('focus', () => syncFolder(false)); }
  };
  G.Sync = { dialog, merge, pack, sendCopy, openCopy };
})(window);

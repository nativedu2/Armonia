// Idioma de la interfaz (español / inglés). La app está escrita en español; en inglés se traduce el DOM al vuelo
// con el diccionario de lang-en.js: textos exactos, fragmentos separados por puntuación o números y prefijos concatenados.
'use strict';
(function (G) {
  const KEY = 'armonia.lang';
  let lang = null;
  try { lang = localStorage.getItem(KEY); } catch (e) { }
  if (lang !== 'es' && lang !== 'en') lang = 'es'; // el español es el idioma principal; el inglés se elige con el botón ES / EN

  const I18n = {
    lang,
    set(l) { if (l === lang) return; try { localStorage.setItem(KEY, l); } catch (e) { } location.reload(); },
    t: s => s
  };
  G.I18n = I18n;
  document.documentElement.lang = lang;
  if (lang !== 'en' || !G.ARMONIA_EN) return;

  // ---------- diccionario ----------
  const EC = '\\s\\d·:;,.!?¡¿()«»"“”\\[\\]{}=×—–\\-…%|/+★☆✓✗✕✎⟳↓↑⇅▶■●⏭♪♫♬🎵🎸🎤💡📊🎯✨🔀☁📲📘🧠⚠\\uFE0F\\p{Extended_Pictographic}';
  const EDGE = new RegExp('^[' + EC + ']+|[' + EC + ']+$', 'gu');
  const core = s => s.replace(EDGE, '');
  const X = new Map(), C = new Map(), CONCAT = new Set();
  const add = (es, en) => {
    const k = es.trim(); if (!k) return;
    const ck = core(es), cv = core(en);
    if (ck && (/^\s|[\s:]$/.test(es) || /[«(]$/.test(k))) CONCAT.add(ck);
    if (X.has(k)) return;
    X.set(k, en.trim());
    if (ck && cv && !C.has(ck)) C.set(ck, cv);
  };
  for (const [es, en] of Object.entries(G.ARMONIA_EN)) {
    if (es.includes('<')) {
      // textos con etiquetas: se emparejan los trozos de texto entre etiquetas
      const a = es.split(/<[^>]+>/), b = en.split(/<[^>]+>/);
      if (a.length === b.length) a.forEach((x, i) => { if (/[a-záéíóúñ]{2}/i.test(x)) add(x, b[i]); });
      continue;
    }
    add(es, en);
  }

  // frases largas que el código concatena con otros textos: se sustituyen dentro del texto
  const LONG = [...X.entries()].filter(([k]) => k.length >= 14 && /[a-záéíóúñ]{3}/i.test(k)).sort((a, b) => b[0].length - a[0].length);
  const longPass = s => { if (s.length < 14) return s; let t = s; for (const [a, b] of LONG) if (a.length <= t.length && t.includes(a)) t = t.split(a).join(b); return t; };
  // ---------- traducción de un texto ----------
  const cache = new Map();
  const SEP = /(\s*[·:;!?¡¿()«»"“”\[\]{}=×—–…%|/]+\s*|\s*\d+(?:[.,]\d+)?\s*|\n)/;
  function seg(s) {
    if (!s || !/[a-záéíóúñ]/i.test(s)) return s;
    const c = core(s); if (!c) return s;
    const v = C.get(c);
    if (v != null) { const i = s.indexOf(c); return s.slice(0, i) + v + s.slice(i + c.length); }
    // prefijo o sufijo de una cadena concatenada en el código («Estilo » + nombre, n + « compases»…)
    const w = c.split(' ');
    for (let n = w.length - 1; n >= 1; n--) {
      const pre = w.slice(0, n).join(' '), post = w.slice(n).join(' ');
      if (CONCAT.has(pre) && C.has(pre)) { const i = s.indexOf(c); return s.slice(0, i) + C.get(pre) + ' ' + seg(post) + s.slice(i + c.length); }
      if (CONCAT.has(post) && C.has(post)) { const i = s.indexOf(c); return s.slice(0, i) + seg(pre) + ' ' + C.get(post) + s.slice(i + c.length); }
    }
    return s;
  }
  function tr(s) {
    if (!s || !/[a-záéíóúñ]{2}/i.test(s)) return s;
    let r = cache.get(s); if (r != null) return r;
    const k = s.trim();
    if (X.has(k)) { const i = s.indexOf(k); r = s.slice(0, i) + X.get(k) + s.slice(i + k.length); }
    else {
      const c = core(s);
      if (c && C.has(c)) { const i = s.indexOf(c); r = s.slice(0, i) + C.get(c) + s.slice(i + c.length); }
      else if (/\s·\s/.test(s)) r = s.split(/(\s·\s)/).map((p, i) => i % 2 ? p : tr(p)).join('');
      else r = longPass(s).split(SEP).map((p, i) => i % 2 ? p : seg(p)).join('');
    }
    if (cache.size > 20000) cache.clear();
    cache.set(s, r); return r;
  }
  I18n.t = tr;

  // ---------- DOM ----------
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'KBD']);
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'label'];
  const skipEl = el => { for (let e = el; e && e.nodeType === 1; e = e.parentNode) { if (SKIP.has(e.tagName) || e.isContentEditable || e.hasAttribute('data-noi18n')) return true; } return false; };
  function text(n) {
    const v = n.nodeValue; if (!v || v.length > 4000) return;
    const t = tr(v); if (t !== v) n.nodeValue = t;
  }
  function attrs(el) {
    for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
  }
  function tree(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skipEl(root.parentNode)) text(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && skipEl(root)) return;
    if (root.nodeType === 1) attrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.nodeType === 1 ? ((SKIP.has(n.tagName) && (attrs(n), true)) || n.hasAttribute('data-noi18n') || n.isContentEditable ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) : NodeFilter.FILTER_ACCEPT
    });
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
  }
  I18n.tree = tree;
  const mo = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'childList') m.addedNodes.forEach(tree);
      else if (m.type === 'characterData') { if (!skipEl(m.target.parentNode)) text(m.target); }
      else if (m.type === 'attributes') attrs(m.target);
    }
  });
  const start = () => { tree(document.body); mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  // título de la ventana
  const t0 = document.title; if (t0) document.title = tr(t0);
  // documentos impresos (cancionero, tablatura, manual)
  const hook = () => {
    if (!G.UI || !G.UI.printDoc || G.UI.printDoc.__i18n) return;
    const orig = G.UI.printDoc;
    G.UI.printDoc = function (title, build) { return orig.call(this, tr(title), doc => { build(doc); tree(doc.body); }); };
    G.UI.printDoc.__i18n = 1;
  };
  hook(); document.addEventListener('DOMContentLoaded', hook);
  // cuadros nativos por si algún sitio los usa
  for (const f of ['alert', 'confirm', 'prompt']) { const o = G[f]; if (o) G[f] = (m, ...r) => o.call(G, tr(String(m)), ...r); }
})(window);

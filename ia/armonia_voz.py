# -*- coding: utf-8 -*-
"""
Armonía · voz con IA (DiffSinger) en segundo plano.

Canta la letra con la melodía que manda Armonía, con una voz DiffSinger en formato
OpenUtau (por defecto CHiAKi). Sigue paso a paso el renderizador DiffSinger de OpenUtau
(MIT): fonemas → duraciones → tono → varianza → acústico → vocoder.

Uso:
  python armonia_voz.py               servidor local en http://127.0.0.1:8777 (lo arranca Armonía)
  python armonia_voz.py --prueba      canta una frase de prueba en prueba.wav
  python armonia_voz.py --info        muestra la voz y la GPU que se usarán
"""
import io, os, sys, json, math, time, glob, zipfile, threading, traceback, wave
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

VERSION = '1.0.0'
BASE = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(BASE, 'armonia-ia.log')
PORT = int(os.environ.get('ARMONIA_IA_PORT', '8777'))


def log(*a):
    line = time.strftime('%Y-%m-%d %H:%M:%S ') + ' '.join(str(x) for x in a)
    try:
        print(line, flush=True)
    except Exception:
        pass
    try:
        with open(LOG, 'a', encoding='utf-8') as f:
            f.write(line + '\n')
    except Exception:
        pass


import numpy as np
import yaml
try:
    import onnxruntime as ort
    if hasattr(ort, 'preload_dlls'):
        try:
            ort.preload_dlls()  # DLL de CUDA/cuDNN instaladas con pip (onnxruntime-gpu[cuda,cudnn])
        except Exception as e:
            log('preload_dlls:', e)
except Exception as e:
    log('No se pudo cargar onnxruntime:', e)
    raise

HEAD_FRAMES = 8
TAIL_FRAMES = 8
STEPS_ACOUSTIC = int(os.environ.get('ARMONIA_IA_PASOS', '20'))
STEPS_PITCH = 10
STEPS_VARIANCE = 10

# ───────────── sesiones ONNX con la GPU (CUDA → DirectML → CPU) ─────────────
_provider_used = 'CPU'


def providers():
    av = ort.get_available_providers()
    out = [p for p in ('CUDAExecutionProvider', 'DmlExecutionProvider') if p in av]
    return out + ['CPUExecutionProvider']


def session(path):
    global _provider_used
    so = ort.SessionOptions()
    so.log_severity_level = 3
    for prov in [providers(), ['CPUExecutionProvider']]:
        try:
            s = ort.InferenceSession(path, sess_options=so, providers=prov)
            used = s.get_providers()[0]
            if used != 'CPUExecutionProvider':
                _provider_used = {'CUDAExecutionProvider': 'NVIDIA CUDA', 'DmlExecutionProvider': 'DirectML'}.get(used, used)
            return s
        except Exception as e:
            log('Sesión', os.path.basename(path), 'con', prov[0], 'falló:', str(e)[:300])
    raise RuntimeError('No se pudo abrir el modelo ' + path)


class Model:
    """Una red ONNX: rellena por nombre solo las entradas que la red tiene, con el tipo que pide."""
    def __init__(self, path):
        self.path = path
        self.s = session(path)
        self.inputs = {i.name: i for i in self.s.get_inputs()}
        self.outputs = [o.name for o in self.s.get_outputs()]

    def has(self, name):
        return name in self.inputs

    def run(self, feed):
        x = {}
        for k, v in feed.items():
            if k not in self.inputs or v is None:
                continue
            t = self.inputs[k].type
            a = np.asarray(v)
            if 'int64' in t:
                a = a.astype(np.int64)
            elif 'int32' in t:
                a = a.astype(np.int32)
            elif 'bool' in t:
                a = a.astype(np.bool_)
            elif 'float16' in t:
                a = a.astype(np.float16)
            elif 'float' in t:
                a = a.astype(np.float32)
            x[k] = a
        missing = [k for k in self.inputs if k not in x]
        if missing:
            raise RuntimeError('%s: faltan entradas %s' % (os.path.basename(self.path), missing))
        res = self.s.run(None, x)
        return {n: r for n, r in zip(self.outputs, res)}


# ───────────── configuración de la voz (formato OpenUtau) ─────────────
def read_yaml(p):
    with open(p, 'r', encoding='utf-8') as f:
        return yaml.safe_load(f) or {}


def load_phonemes(p):
    if p.lower().endswith('.json'):
        with open(p, 'r', encoding='utf-8') as f:
            return {k: int(v) for k, v in json.load(f).items()}
    with open(p, 'r', encoding='utf-8') as f:
        lines = f.read().split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    return {l: i for i, l in enumerate(lines)}


class Part:
    """Una carpeta de la voz con su dsconfig.yaml (raíz = acústico, dsdur, dspitch, dsvariance)."""
    def __init__(self, folder):
        self.folder = folder
        self.cfg = read_yaml(os.path.join(folder, 'dsconfig.yaml'))
        c = self.cfg
        self.sr = int(c.get('sample_rate', 44100))
        self.hop = int(c.get('hop_size', 512))
        self.frame_ms = 1000.0 * self.hop / self.sr
        self.tokens = load_phonemes(os.path.join(folder, c.get('phonemes', 'phonemes.txt')))
        self.lang_ids = {}
        if c.get('use_lang_id') and c.get('languages'):
            with open(os.path.join(folder, c['languages']), 'r', encoding='utf-8') as f:
                self.lang_ids = json.load(f)
        self.hidden = int(c.get('hidden_size', 256))
        self.speakers = c.get('speakers') or None
        self._emb = None

    def file(self, key):
        v = self.cfg.get(key)
        return os.path.join(self.folder, v) if v else None

    def tok(self, ph):
        if ph in self.tokens:
            return self.tokens[ph]
        raise KeyError('El fonema "%s" no está en %s' % (ph, self.folder))

    def lang(self, ph):
        return int(self.lang_ids.get(ph.split('/')[0], 0)) if '/' in ph else 0

    def embed(self, speaker=0):
        if not self.speakers:
            return None
        if self._emb is None:
            self._emb = []
            for sp in self.speakers:
                p = os.path.join(self.folder, sp + '.emb')
                self._emb.append(np.fromfile(p, dtype='<f4', count=self.hidden))
        return self._emb[min(speaker, len(self._emb) - 1)]


# ───────────── español: G2P de OpenUtau (diccionario + red) y diccionario de la voz ─────────────
ES_G = ["", "", "", "", "'", "-", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z",
        "Á", "É", "Í", "Ó", "Ú", "á", "ã", "é", "ë", "ê", "í", "ñ", "ó", "ú", "ü"]
ES_P = ["", "", "", "", "a", "b", "B", "ch", "d", "D", "e", "f", "g", "G", "gn", "i", "I", "k", "l", "ll", "m", "n", "o", "p", "r", "rr", "s", "t", "u", "U", "w", "x", "y", "Y", "z"]
ES_VOWELS = {'a', 'e', 'i', 'o', 'u'}
PUNCT = ',.;:!?¡¿"()[]«»…—–'


class SpanishG2p:
    def __init__(self, path):
        z = zipfile.ZipFile(path)
        self.dict = {}
        for line in z.read('dict.txt').decode('utf-8').splitlines():
            if '  ' in line:
                w, p = line.split('  ', 1)
                self.dict[w] = p.split()
        self.s = ort.InferenceSession(z.read('g2p.onnx'), providers=['CPUExecutionProvider'])
        self.gi = {g: i for i, g in enumerate(ES_G) if i >= 4}
        self.cache = {}

    def __call__(self, w):
        w = w.lower()
        if w in self.dict:
            return list(self.dict[w])
        if w in self.cache:
            return list(self.cache[w])
        src = np.array([[self.gi[c] for c in w if c in self.gi]], dtype=np.int32)
        if src.shape[1] == 0:
            return []
        tgt, t = [2], 0
        while t < src.shape[1] and len(tgt) < 48:
            o = self.s.run(None, {'src': src, 'tgt': np.array([tgt], dtype=np.int32), 't': np.array([t], dtype=np.int32)})[0]
            p = int(np.array(o).flatten()[0])
            if p != 2:
                tgt.append(p)
            else:
                t += 1
        r = [ES_P[i] for i in tgt[1:] if 0 <= i < len(ES_P)]
        self.cache[w] = r
        return list(r)


class Phonemizer:
    def __init__(self, dur):
        self.dur = dur
        self.types, self.entries, self.repl = {}, {}, {}
        for name in ('dsdict-es.yaml', 'dsdict.yaml'):
            p = os.path.join(dur.folder, name)
            if os.path.exists(p):
                d = read_yaml(p)
                for s in d.get('symbols') or []:
                    self.types[str(s.get('symbol')).strip()] = s.get('type')
                for e in d.get('entries') or []:
                    if e.get('grapheme') is not None:
                        self.entries[str(e['grapheme']).lower()] = list(e.get('phonemes') or [])
                for r in d.get('replacements') or []:
                    self.repl[r['from']] = r['to']
                log('Diccionario de la voz:', name, len(self.types), 'símbolos')
                break
        self.types.setdefault('SP', 'vowel')
        self.types.setdefault('AP', 'vowel')
        self.g2p = SpanishG2p(os.path.join(BASE, 'g2p-es.zip'))
        self.missing = set()

    def remap(self, p):
        cands = [self.repl[p]] if p in self.repl else []
        cands += ['es/' + p, p]
        for c in cands:
            if c in self.dur.tokens:
                return c
        self.missing.add(p)
        return None

    def word(self, w):
        w = ''.join(c for c in w.strip().lower() if c not in PUNCT)
        out = []
        for part in w.split():
            if part in self.entries:
                out += [p for p in self.entries[part] if p in self.dur.tokens]
            else:
                out += [q for q in (self.remap(p) for p in self.g2p(part)) if q]
        return out

    def is_vowel(self, s):
        t = self.types.get(s)
        if t is not None:
            return t == 'vowel'
        return s.split('/')[-1] in ES_VOWELS

    def is_glide(self, s):
        return self.types.get(s) in ('semivowel', 'liquid')


# ───────────── utilidades de DiffSinger (como en OpenUtau) ─────────────
def ms_to_frames(durs, frame_ms):
    res, acc, prev = [], 0.0, 0
    for d in durs:
        acc += max(0.0, d)
        f = int(round(acc / frame_ms + 0.5))  # mismo redondeo acumulado que el entrenamiento
        res.append(f - prev)
        prev = f
    return res


def fit_sum(durs, total):
    r = list(durs)
    r[-1] += total - sum(r)
    i = len(r) - 1
    while r[i] < 0 and i > 0:
        r[i - 1] += r[i]
        r[i] = 0
        i -= 1
    return r


def midi_to_hz(m):
    return 440.0 * np.power(2.0, (np.asarray(m, dtype=np.float64) - 69.0) / 12.0)


def speedup_for(steps):
    sp = max(1, 1000 // max(1, steps))
    while 1000 % sp != 0 and sp > 1:
        sp -= 1
    return sp


def word_div_dur(segs, ph_dur, is_vowel):
    vowel_ids = [i for i, s in enumerate(segs) if s[2] >= 0 and is_vowel(s[0])]
    if not vowel_ids:
        vowel_ids = [len(segs) - 2]
    tail = len(segs) - 1
    div = [vowel_ids[0]] + [b - a for a, b in zip(vowel_ids, vowel_ids[1:])] + [tail - vowel_ids[-1], 1]
    div = [d for d in div if d > 0] if any(d <= 0 for d in div) else div
    dur, o = [], 0
    for d in div:
        dur.append(int(sum(ph_dur[o:o + d])))
        o += d
    return div, dur


# ───────────── la voz ─────────────
class Voice:
    def __init__(self, root):
        self.root = root
        self.ac = Part(root)
        self.name = os.path.basename(root)
        try:
            ch = read_yaml(os.path.join(root, 'character.yaml'))
            self.name = ch.get('name') or self.name
        except Exception:
            pass
        self.speaker = int(os.environ.get('ARMONIA_IA_COLOR', '0'))
        self.acoustic = Model(self.ac.file('acoustic'))
        self.dur = Part(os.path.join(root, 'dsdur'))
        self.lin_dur = Model(self.dur.file('linguistic'))
        self.dur_m = Model(self.dur.file('dur'))
        self.ph = Phonemizer(self.dur)
        self.pitch = self.var = None
        pd = os.path.join(root, 'dspitch')
        if os.path.exists(os.path.join(pd, 'dsconfig.yaml')):
            self.pitch = Part(pd)
            self.lin_pitch = Model(self.pitch.file('linguistic'))
            self.pitch_m = Model(self.pitch.file('pitch'))
        vd = os.path.join(root, 'dsvariance')
        if os.path.exists(os.path.join(vd, 'dsconfig.yaml')):
            self.var = Part(vd)
            self.lin_var = Model(self.var.file('linguistic'))
            self.var_m = Model(self.var.file('variance'))
        vf = os.path.join(root, 'dsvocoder')
        if not os.path.exists(os.path.join(vf, 'vocoder.yaml')):
            cands = glob.glob(os.path.join(root, '**', 'vocoder.yaml'), recursive=True)
            if not cands:
                raise RuntimeError('La voz no trae vocoder (dsvocoder/vocoder.yaml)')
            vf = os.path.dirname(cands[0])
        self.voc_cfg = read_yaml(os.path.join(vf, 'vocoder.yaml'))
        self.vocoder = Model(os.path.join(vf, self.voc_cfg.get('model', 'model.onnx')))
        self.sr = int(self.voc_cfg.get('sample_rate', self.ac.sr))
        log('Voz cargada:', self.name, '· tono:', 'IA' if self.pitch else 'notas', '· varianza:', 'sí' if self.var else 'no', '· GPU:', _provider_used)

    # 1 · fonemas y duraciones (DiffSingerBasePhonemizer.ProcessPart)
    def phonemes(self, notes):
        dur = self.dur; fm = dur.frame_ms; ph = self.ph
        padding = 500.0
        words = []  # [(nota inicial, [notas de la palabra])]
        for n in notes:
            if n['w'].startswith('+') and words:
                words[-1][1].append(n)
            else:
                words.append((n, [n]))
        groups = [{'pos': words[0][0]['t'] - padding, 'tone': words[0][0]['m'], 'ph': ['SP']}]
        note_ph = [1]; found = []
        for first, wnotes in words:
            syms = ph.word(first['w'])
            if not syms:
                syms = ['SP']; found.append(False)
            else:
                found.append(True)
            isv = [ph.is_vowel(s) for s in syms]
            isg = [ph.is_glide(s) for s in syms]
            start = [False] * len(syms)
            if not any(isv):
                start[0] = True
            for i in range(len(syms)):
                if isv[i]:
                    if i >= 2 and isg[i - 1] and not isv[i - 2]:
                        start[i - 1] = True
                    else:
                        start[i] = True
            wg = [{'pos': None, 'tone': first['m'], 'ph': []}]
            k = 0
            for i, s in enumerate(syms):
                if start[i] and k < len(wnotes):
                    wg.append({'pos': wnotes[k]['t'], 'tone': wnotes[k]['m'], 'ph': []}); k += 1
                wg[-1]['ph'].append(s)
            groups[-1]['ph'] += wg[0]['ph']
            groups += wg[1:]
            note_ph.append(note_ph[-1] + sum(len(g['ph']) for g in wg))
        last = notes[-1]; end_ms = last['t'] + last['d']
        groups.append({'pos': end_ms, 'tone': last['m'], 'ph': []})
        groups[0]['pos'] = groups[1]['pos'] - padding
        flat = [s for g in groups for s in g['ph']]
        tokens = np.array([[dur.tok(s) for s in flat]])
        word_div = np.array([[len(g['ph']) for g in groups[:-1]]])
        wd_ms = [b['pos'] - a['pos'] for a, b in zip(groups, groups[1:])]
        word_dur = np.array([ms_to_frames(wd_ms, fm)])
        feed = {'tokens': tokens, 'word_div': word_div, 'word_dur': word_dur}
        if dur.cfg.get('use_lang_id'):
            feed['languages'] = np.array([[dur.lang(s) for s in flat]])
        lo = self.lin_dur.run(feed)
        ph_midi = np.array([[g['tone'] for g in groups for _ in g['ph']]])
        dfeed = {'encoder_out': lo['encoder_out'], 'x_masks': lo['x_masks'], 'ph_midi': ph_midi}
        if dur.cfg.get('dur_type') == 'rel' or (not dur.cfg.get('dur_type') and self.dur_m.has('word_div')):
            dfeed['word_div'] = word_div; dfeed['word_dur'] = word_dur
        if dur.speakers:
            dfeed['spk_embed'] = np.tile(dur.embed(self.speaker), (1, len(flat), 1))
        frames = list(np.asarray(self.dur_m.run(dfeed)[self.dur_m.outputs[0]]).reshape(-1).astype(np.float64))
        # alineación: cada grupo encaja entre el principio de su nota y el de la siguiente
        cum = np.cumsum([len(g['ph']) for g in groups]).tolist()
        align = [(cum[i], groups[i + 1]['pos']) for i in range(len(groups) - 1)]

        def stretch(src, ratio, end):
            if not src:
                return []
            start = end - sum(src) * ratio
            out = [start]
            for x in src[:-1]:
                out.append(out[-1] + x * ratio)
            return out
        positions = stretch(frames[1:align[0][0]], fm, align[0][1])
        for (ci, cp), (ni, np_) in zip(align, align[1:]):
            g = frames[ci:ni]
            s = sum(g) or 1.0
            positions += stretch(g, (np_ - cp) / s, np_)
        phones = []
        for wi, (first, wnotes) in enumerate(words):
            if not found[wi]:
                continue
            for pi in range(note_ph[wi], note_ph[wi + 1]):
                phones.append([flat[pi], positions[pi - 1], wi])
        for i, p in enumerate(phones):
            p.append(phones[i + 1][1] if i + 1 < len(phones) else end_ms)
        if ph.missing:
            log('Fonemas que la voz no tiene (se omiten):', ' '.join(sorted(ph.missing))); ph.missing.clear()
        return [(s, a, b) for s, a, _, b in phones if b > a]

    # segmentos con relleno: SP inicial, fonemas (y SP en los huecos), SP final
    def segments(self, phones, fm):
        segs = [('SP', HEAD_FRAMES * fm, -1)]
        for i, (s, a, b) in enumerate(phones):
            if i > 0 and a - phones[i - 1][2] > 0:
                segs.append(('SP', a - phones[i - 1][2], -1))
            segs.append((s, b - a, i))
        segs.append(('SP', TAIL_FRAMES * fm, -1))
        return segs

    def linguistic(self, part, model, segs, ph_dur):
        tokens = np.array([[part.tok(s[0]) for s in segs]])
        feed = {'tokens': tokens}
        if part.cfg.get('predict_dur', True):
            div, dur = word_div_dur(segs, ph_dur, self.ph.is_vowel)
            feed['word_div'] = np.array([div]); feed['word_dur'] = np.array([dur])
        else:
            feed['ph_dur'] = np.array([ph_dur])
        if part.cfg.get('use_lang_id'):
            feed['languages'] = np.array([[part.lang(s[0]) if s[2] >= 0 else 0 for s in segs]])
        return model.run(feed)['encoder_out']

    def sampling(self, model, feed, steps):
        if model.has('steps'):
            feed['steps'] = np.array([steps])
        if model.has('speedup'):
            feed['speedup'] = np.array([speedup_for(steps)])

    # tono de las notas (base), con portamento suave
    def base_pitch(self, notes, t0, fm, T):
        t = t0 + np.arange(T) * fm
        m = np.full(T, float(notes[0]['m']))
        for n in notes:
            m[t >= n['t']] = n['m']
        k = max(1, int(round(60.0 / fm)))
        if k > 1:
            pad = np.concatenate([np.full(k, m[0]), m, np.full(k, m[-1])])
            m = np.convolve(pad, np.ones(k) / k, mode='same')[k:-k]
        return m

    def render(self, notes):
        ac = self.ac; fm = ac.frame_ms
        phones = self.phonemes(notes)
        if not phones:
            return None, 0
        segs = self.segments(phones, fm)
        ph_dur = ms_to_frames([s[1] for s in segs], fm)
        T = int(sum(ph_dur))
        t0 = phones[0][1] - HEAD_FRAMES * fm
        pitch = self.base_pitch(notes, t0, fm, T)
        # 3 · tono con IA (DiffSingerPitch)
        if self.pitch is not None:
            try:
                P = self.pitch
                enc = self.linguistic(P, self.lin_pitch, segs, ph_dur)
                nd_ms = [max(0.0, notes[0]['t'] - t0)]; nm = [notes[0]['m']]; nr = [True]; prev_end = notes[0]['t']
                for n in notes:
                    gap = n['t'] - prev_end
                    if gap > 0:
                        nd_ms.append(gap); nm.append(n['m']); nr.append(True)
                    nd_ms.append(n['d']); nm.append(n['m']); nr.append(False)
                    prev_end = n['t'] + n['d']
                nd_ms.append(TAIL_FRAMES * fm); nm.append(notes[-1]['m']); nr.append(True)
                nd = fit_sum(ms_to_frames(nd_ms, fm), T)
                feed = {'encoder_out': enc, 'note_midi': np.array([nm], dtype=np.float32), 'note_dur': np.array([nd]),
                        'ph_dur': np.array([ph_dur]), 'pitch': pitch[None, :], 'retake': np.ones((1, T), dtype=bool),
                        'expr': np.ones((1, T)), 'note_rest': np.array([nr])}
                if P.speakers:
                    feed['spk_embed'] = np.tile(P.embed(self.speaker), (1, T, 1))
                self.sampling(self.pitch_m, feed, STEPS_PITCH)
                out = self.pitch_m.run(feed)
                pitch = np.asarray(out[self.pitch_m.outputs[0]]).reshape(-1)[:T].astype(np.float64)
            except Exception as e:
                log('Tono con IA no disponible, uso las notas:', str(e)[:300])
        variances = {}
        # 4 · energía, respiración, sonoridad y tensión (DiffSingerVariance)
        if self.var is not None:
            try:
                Vp = self.var
                enc = self.linguistic(Vp, self.lin_var, segs, ph_dur)
                names = [n for n in ('energy', 'breathiness', 'voicing', 'tension')
                         if Vp.cfg.get('predict_' + n, n in ('energy', 'breathiness'))]
                feed = {'encoder_out': enc, 'ph_dur': np.array([ph_dur]), 'pitch': pitch[None, :].astype(np.float32),
                        'retake': np.ones((1, T, len(names)), dtype=bool)}
                for n in names:
                    feed[n] = np.zeros((1, T))
                if Vp.speakers:
                    feed['spk_embed'] = np.tile(Vp.embed(self.speaker), (1, T, 1))
                self.sampling(self.var_m, feed, STEPS_VARIANCE)
                out = self.var_m.run(feed)
                for n in names:
                    k = n + '_pred' if n + '_pred' in out else n
                    if k in out:
                        variances[n] = np.asarray(out[k]).reshape(-1)[:T]
            except Exception as e:
                log('Varianza no disponible:', str(e)[:300])
        # 5 · modelo acústico → mel
        c = ac.cfg
        feed = {'tokens': np.array([[ac.tok(s[0]) for s in segs]]), 'durations': np.array([ph_dur]),
                'f0': midi_to_hz(pitch)[None, :]}
        for n in ('energy', 'breathiness', 'voicing', 'tension'):
            if c.get('use_%s_embed' % n):
                feed[n] = variances.get(n, np.zeros(T))[None, :]
        if c.get('use_key_shift_embed'):
            feed['gender'] = np.zeros((1, T))
        if c.get('use_speed_embed'):
            feed['velocity'] = np.ones((1, T))
        if c.get('use_lang_id'):
            feed['languages'] = np.array([[ac.lang(s[0]) if s[2] >= 0 else 0 for s in segs]])
        if ac.speakers:
            feed['spk_embed'] = np.tile(ac.embed(self.speaker), (1, T, 1))
        steps = STEPS_ACOUSTIC
        variable = c.get('use_variable_depth', c.get('use_shallow_diffusion', False))
        cont = c.get('use_continuous_acceleration', False)
        maxd = float(c.get('max_depth', 0) or 0)
        if cont:
            depth = min(1.0, maxd) if variable and maxd > 0 else 1.0
            feed['depth'] = np.array([depth]); feed['steps'] = np.array([steps])
        else:
            if variable and maxd > 0:
                d64 = int(round(min(1.0, maxd / 1000.0) * 1000)); sp = max(1, d64 // steps); d64 = d64 // sp * sp
                feed['depth'] = np.array([d64])
            else:
                sp = speedup_for(steps)
            feed['speedup'] = np.array([sp])
            if self.acoustic.has('steps'):
                feed['steps'] = np.array([steps])
        mel = self.acoustic.run(feed)['mel']
        # 6 · vocoder → onda
        out = self.vocoder.run({'mel': mel, 'f0': feed['f0'].astype(np.float32)})
        wav = np.asarray(out[self.vocoder.outputs[0]]).reshape(-1).astype(np.float32)
        return wav, t0

    def sing(self, notes, progress=None):
        """notes: [{t, d (ms), m (midi), w (palabra o '+' para seguir la palabra)}] → (muestras, sr)"""
        notes = sorted([n for n in notes if n.get('d', 0) > 0], key=lambda n: n['t'])
        if not notes:
            raise ValueError('No hay notas que cantar')
        # frases: notas seguidas sin silencio entre ellas
        phrases, cur = [], [notes[0]]
        for a, b in zip(notes, notes[1:]):
            if b['t'] - (a['t'] + a['d']) > 30 or (len(cur) > 40 and not b['w'].startswith('+')):
                phrases.append(cur); cur = [b]
            else:
                cur.append(b)
        phrases.append(cur)
        for p in phrases:
            if p[0]['w'].startswith('+'):
                p[0] = dict(p[0], w='a')
        end_ms = max(n['t'] + n['d'] for n in notes) + 2000
        out = np.zeros(int(end_ms / 1000 * self.sr) + self.sr, dtype=np.float32)
        for i, p in enumerate(phrases):
            if progress:
                progress(i / len(phrases), 'Cantando la frase %d de %d' % (i + 1, len(phrases)))
            try:
                wav, t0 = self.render(p)
            except Exception as e:
                log('Frase', i + 1, 'falló:', e); log(traceback.format_exc()); continue
            if wav is None:
                continue
            at = int(round(t0 / 1000.0 * self.sr))
            if at < 0:
                wav = wav[-at:]; at = 0
            n = min(len(wav), len(out) - at)
            if n > 0:
                out[at:at + n] += wav[:n]
        peak = float(np.max(np.abs(out))) if len(out) else 0
        if peak > 0.99:
            out *= 0.99 / peak
        if progress:
            progress(1.0, 'Listo')
        return out, self.sr


def wav_bytes(x, sr):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return b.getvalue()


def find_voice():
    roots = [os.environ.get('ARMONIA_IA_VOZ') or '', os.path.join(BASE, 'voz')]
    for r in roots:
        if not r or not os.path.isdir(r):
            continue
        for cfg in sorted(glob.glob(os.path.join(r, '**', 'dsconfig.yaml'), recursive=True), key=len):
            d = os.path.dirname(cfg)
            if os.path.isdir(os.path.join(d, 'dsdur')):
                return d
    return None


# ───────────── servidor local para Armonía ─────────────
STATE = {'listo': False, 'cargando': False, 'trabajando': False, 'progreso': 0.0, 'mensaje': 'Arrancando…', 'voz': None, 'gpu': None, 'error': None}
VOICE = {'v': None}
LOCK = threading.Lock()


def load_voice():
    if VOICE['v'] or STATE['cargando']:
        return
    STATE['cargando'] = True; STATE['mensaje'] = 'Cargando la voz…'
    try:
        root = find_voice()
        if not root:
            raise RuntimeError('No encuentro la voz. Ejecuta instalar-ia.bat de nuevo.')
        VOICE['v'] = Voice(root)
        STATE.update(listo=True, voz=VOICE['v'].name, gpu=_provider_used, mensaje='Lista', error=None)
    except Exception as e:
        STATE.update(error=str(e), mensaje='Error: ' + str(e), t_error=time.time()); log('Error al cargar la voz:', e)
    finally:
        STATE['cargando'] = False


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code); self.cors(); self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        if self.path.startswith('/estado'):
            # si la voz no estaba (p. ej. arrancó mientras se instalaba), se vuelve a intentar cada pocos segundos
            if not VOICE['v'] and not STATE['cargando'] and (not STATE['error'] or time.time() - STATE.get('t_error', 0) > 4):
                threading.Thread(target=load_voice, daemon=True).start()
            return self.send_json(dict(STATE, version=VERSION))
        self.send_json({'error': 'no'}, 404)

    def do_POST(self):
        if not self.path.startswith('/cantar'):
            return self.send_json({'error': 'no'}, 404)
        try:
            n = int(self.headers.get('Content-Length', '0'))
            req = json.loads(self.rfile.read(n).decode('utf-8'))
            if not VOICE['v']:
                STATE['error'] = None; load_voice()
            if not VOICE['v']:
                return self.send_json({'error': STATE.get('error') or 'La voz no está lista'}, 503)
            if not LOCK.acquire(blocking=False):
                return self.send_json({'error': 'Ya estoy cantando otra canción'}, 409)
            try:
                STATE.update(trabajando=True, progreso=0.0, mensaje='Preparando…')
                t = time.time()

                def prog(p, m):
                    STATE['progreso'] = round(p, 3); STATE['mensaje'] = m
                x, sr = VOICE['v'].sing(req.get('notes') or [], prog)
                log('Canción «%s» cantada en %.1f s (%s)' % (req.get('title', ''), time.time() - t, _provider_used))
                b = wav_bytes(x, sr)
            finally:
                STATE.update(trabajando=False); LOCK.release()
            self.send_response(200); self.cors(); self.send_header('Content-Type', 'audio/wav')
            self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        except Exception as e:
            log('Error al cantar:', e); log(traceback.format_exc())
            try:
                self.send_json({'error': str(e)}, 500)
            except Exception:
                pass


def demo_notes():
    # «Te quiero, corazón» en Sol mayor, 92 BPM
    q = 60000 / 92 / 2
    seq = [('te', 67, 1), ('quie', 69, 1), ('+', 71, 2), ('co', 71, 1), ('+', 72, 1), ('+', 74, 4)]
    words = ['te', 'quiero', '+', 'corazón', '+', '+']
    t, out = 500.0, []
    for (_, m, l), w in zip(seq, words):
        out.append({'t': t, 'd': l * q, 'm': m, 'w': w}); t += l * q
    return out


def main():
    a = sys.argv[1:]
    log('Armonía IA', VERSION, '· proveedores:', ', '.join(ort.get_available_providers()))
    if '--info' in a or '--prueba' in a:
        root = find_voice()
        if not root:
            log('ERROR: no encuentro la voz en', os.path.join(BASE, 'voz')); sys.exit(2)
        v = Voice(root)
        log('GPU usada:', _provider_used)
        if '--prueba' in a:
            t = time.time()
            x, sr = v.sing(demo_notes(), lambda p, m: None)
            with open(os.path.join(BASE, 'prueba.wav'), 'wb') as f:
                f.write(wav_bytes(x, sr))
            log('Prueba cantada en %.1f s → prueba.wav (%d muestras, pico %.2f)' % (time.time() - t, len(x), float(np.max(np.abs(x)))))
        return
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    log('Servidor de voz en http://127.0.0.1:%d' % PORT)
    threading.Thread(target=load_voice, daemon=True).start()
    srv.serve_forever()


if __name__ == '__main__':
    main()

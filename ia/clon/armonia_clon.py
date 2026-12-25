# -*- coding: utf-8 -*-
"""
Armonía · tu voz clonada (cambia el timbre de la voz cantada por el tuyo).

Usa Seed-VC (https://github.com/Plachtaa/seed-vc, GPL-3.0) en modo «voz cantada» (44,1 kHz,
con F0): la voz de CHiAKi canta tu letra y tu melodía, y este motor le pone tu timbre a partir
de 10–30 s de tu voz grabados con el micro. La melodía no cambia (solo se sube o baja de octava
para que caiga en tu tesitura).

Este archivo se distribuye bajo la licencia GNU GPL v3.0 (ver LICENCIA-GPL3.txt) porque usa
Seed-VC. Es un programa aparte del resto de Armonía y se comunica con ella por HTTP local.

Uso:
  python armonia_clon.py                servidor local en http://127.0.0.1:8778 (lo arranca Armonía)
  python armonia_clon.py --descargar    descarga y comprueba los modelos (lo hace el instalador)
  python armonia_clon.py --prueba F R   convierte el WAV F con la voz de referencia R → prueba-clon.wav
"""
import io, os, sys, json, time, base64, tempfile, threading, traceback, wave, math
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

VERSION = '1.0.0'
BASE = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE)  # Seed-VC guarda sus modelos en ./checkpoints
os.environ.setdefault('HF_HOME', os.path.join(BASE, 'hf'))
LOG = os.path.join(BASE, 'armonia-clon.log')
PORT = int(os.environ.get('ARMONIA_CLON_PORT', '8778'))
STEPS = int(os.environ.get('ARMONIA_CLON_PASOS', '25'))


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

STATE = {'listo': False, 'cargando': False, 'trabajando': False, 'mensaje': 'Arrancando…', 'gpu': None, 'error': None, 't_error': 0}
W = {'w': None}
LOCK = threading.Lock()


def load():
    """Carga Seed-VC (la primera vez descarga los modelos, unos 2 GB)."""
    if W['w'] is not None or STATE['cargando']:
        return W['w']
    STATE.update(cargando=True, mensaje='Cargando el clon de voz…')
    try:
        import torch
        from seed_vc.seed_vc_wrapper import SeedVCWrapper
        gpu = torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'procesador (sin GPU)'
        log('torch', torch.__version__, '· CUDA:', torch.version.cuda, '·', gpu)
        t = time.time()
        W['w'] = SeedVCWrapper()
        log('Seed-VC cargado en %.1f s' % (time.time() - t))
        STATE.update(listo=True, gpu=gpu, mensaje='Lista', error=None)
    except Exception as e:
        STATE.update(error=str(e), mensaje='Error: ' + str(e), t_error=time.time())
        log('Error al cargar Seed-VC:', e); log(traceback.format_exc())
    finally:
        STATE['cargando'] = False
    return W['w']


def median_f0(w, path):
    """Tono medio (Hz) de las partes con voz, con el RMVPE de Seed-VC."""
    import librosa
    x = librosa.load(path, sr=16000)[0]
    f0 = np.asarray(w.rmvpe.infer_from_audio(x, thred=0.03), dtype=np.float64)
    v = f0[f0 > 1]
    return float(np.median(v)) if len(v) > 20 else 0.0


def convert(src_path, ref_path, semis='auto', steps=STEPS):
    w = W['w'] or load()
    if w is None:
        raise RuntimeError(STATE.get('error') or 'El clon de voz no está listo')
    if semis == 'auto' or semis is None:
        # solo octavas, para que la melodía siga en su tono pero caiga en tu tesitura
        fs, fr = median_f0(w, src_path), median_f0(w, ref_path)
        semis = 0
        if fs > 0 and fr > 0:
            # al cantar se sube unos 4 semitonos sobre la voz hablada; como mucho una octava arriba o abajo
            d = 12 * math.log2(fr / fs) + 4
            semis = int(max(-12, min(12, 12 * round(d / 12))))
        log('Tono medio: canto %.0f Hz · tu voz %.0f Hz → %+d semitonos' % (fs, fr, semis))
    semis = int(semis)
    gen = w.convert_voice(src_path, ref_path, diffusion_steps=int(steps), length_adjust=1.0, inference_cfg_rate=0.7,
                          f0_condition=True, auto_f0_adjust=False, pitch_shift=semis, stream_output=False)
    audio = None
    try:
        while True:
            next(gen)
    except StopIteration as e:
        audio = e.value
    if audio is None:
        raise RuntimeError('Seed-VC no devolvió audio')
    return np.asarray(audio, dtype=np.float32).reshape(-1), 44100, semis


def wav_bytes(x, sr):
    peak = float(np.max(np.abs(x))) if len(x) else 0
    if peak > 0.99:
        x = x * (0.99 / peak)
    b = io.BytesIO()
    with wave.open(b, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr)
        f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return b.getvalue()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Expose-Headers', 'X-Semitonos')

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code); self.cors(); self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        if self.path.startswith('/estado'):
            if W['w'] is None and not STATE['cargando'] and (not STATE['error'] or time.time() - STATE['t_error'] > 10):
                threading.Thread(target=load, daemon=True).start()
            return self.send_json(dict(STATE, version=VERSION))
        self.send_json({'error': 'no'}, 404)

    def do_POST(self):
        if not self.path.startswith('/clonar'):
            return self.send_json({'error': 'no'}, 404)
        tmp = []
        try:
            n = int(self.headers.get('Content-Length', '0'))
            req = json.loads(self.rfile.read(n).decode('utf-8'))
            if not LOCK.acquire(blocking=False):
                return self.send_json({'error': 'Ya estoy clonando otra canción'}, 409)
            try:
                STATE.update(trabajando=True, mensaje='Poniendo tu voz…')
                paths = []
                for k in ('fuente', 'referencia'):
                    fd, p = tempfile.mkstemp(suffix='.wav', dir=BASE); os.close(fd); tmp.append(p); paths.append(p)
                    with open(p, 'wb') as f:
                        f.write(base64.b64decode(req[k]))
                t = time.time()
                x, sr, semis = convert(paths[0], paths[1], req.get('semitonos', 'auto'), req.get('pasos', STEPS))
                log('Voz clonada en %.1f s (%.1f s de audio, %+d semitonos)' % (time.time() - t, len(x) / sr, semis))
                b = wav_bytes(x, sr)
            finally:
                STATE.update(trabajando=False, mensaje='Lista' if W['w'] else STATE['mensaje']); LOCK.release()
            self.send_response(200); self.cors(); self.send_header('Content-Type', 'audio/wav')
            self.send_header('X-Semitonos', str(semis))
            self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        except Exception as e:
            log('Error al clonar:', e); log(traceback.format_exc())
            try:
                self.send_json({'error': str(e)}, 500)
            except Exception:
                pass
        finally:
            for p in tmp:
                try:
                    os.remove(p)
                except Exception:
                    pass


def main():
    a = sys.argv[1:]
    log('Armonía clon de voz', VERSION)
    if '--descargar' in a:
        w = load()
        sys.exit(0 if w is not None else 1)
    if '--prueba' in a:
        i = a.index('--prueba'); src, ref = a[i + 1], a[i + 2]
        x, sr, semis = convert(src, ref)
        with open(os.path.join(BASE, 'prueba-clon.wav'), 'wb') as f:
            f.write(wav_bytes(x, sr))
        log('Prueba: prueba-clon.wav (%+d semitonos)' % semis)
        return
    srv = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    log('Servidor del clon de voz en http://127.0.0.1:%d' % PORT)
    threading.Thread(target=load, daemon=True).start()
    srv.serve_forever()


if __name__ == '__main__':
    main()

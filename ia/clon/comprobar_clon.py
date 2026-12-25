# Comprueba que Seed-VC y todas sus librerías se importan (lo usa instalar-clon.bat).
import importlib, sys, traceback
mods = ['seed_vc.seed_vc_wrapper', 'seed_vc.modules.flow_matching', 'seed_vc.modules.length_regulator', 'seed_vc.modules.diffusion_transformer',
        'seed_vc.modules.campplus.DTDNN', 'seed_vc.modules.bigvgan.bigvgan', 'seed_vc.modules.rmvpe', 'seed_vc.modules.audio']
bad = 0
for m in mods:
    try:
        importlib.import_module(m); print('OK ', m)
    except Exception as e:
        bad += 1; print('ERR', m, type(e).__name__, e)
sys.exit(1 if bad else 0)

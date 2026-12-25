# -*- coding: utf-8 -*-
"""Comprueba que onnxruntime arranca y con qué GPU.  Uso: comprobar_gpu.py [cuda|nombre]"""
import os, sys, zipfile
BASE = os.path.dirname(os.path.abspath(__file__))
import onnxruntime as ort
if hasattr(ort, 'preload_dlls'):
    try:
        ort.preload_dlls()
    except Exception as e:
        print('preload_dlls:', e)
av = ort.get_available_providers()
print('onnxruntime', ort.__version__, 'proveedores:', av)
model = zipfile.ZipFile(os.path.join(BASE, 'g2p-es.zip')).read('g2p.onnx')
want = sys.argv[1] if len(sys.argv) > 1 else ''
order = [p for p in ('CUDAExecutionProvider', 'DmlExecutionProvider') if p in av] + ['CPUExecutionProvider']
if want == 'cuda':
    if 'CUDAExecutionProvider' not in av:
        print('CUDA no disponible'); sys.exit(1)
    order = ['CUDAExecutionProvider']
try:
    s = ort.InferenceSession(model, providers=order)
    used = s.get_providers()[0]
except Exception as e:
    print('Fallo al crear la sesión:', e); sys.exit(1)
if want == 'cuda' and used != 'CUDAExecutionProvider':
    print('CUDA no se pudo usar (driver antiguo o sin CUDA)'); sys.exit(1)
name = {'CUDAExecutionProvider': 'NVIDIA CUDA', 'DmlExecutionProvider': 'DirectML (GPU)', 'CPUExecutionProvider': 'procesador (sin GPU)'}.get(used, used)
print(('      Motor usando: ' if want == 'nombre' else 'Usando: ') + name)

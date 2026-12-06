# Compilar Armonía

## Probar sin compilar

```bash
cd app/src
python3 -m http.server 8765
# abre http://localhost:8765 en Chrome o Edge
```

## Requisitos

| Para | Necesitas |
|---|---|
| Windows (portable + instalador) | Node 20+, `tools/` con `npm ci`, `zip`, `makensis` (NSIS 3) y `dl/electron-win.zip` (Electron 45.x win32-x64 desde [electron/releases](https://github.com/electron/electron/releases)) |
| MSIX (Microsoft Store) | Python 3 (sin dependencias) |
| Android | JDK 17, Android SDK `platforms/android-23` y build-tools (`aapt`, `zipalign`, `apksigner`, `dalvik-exchange` o `d8`) |
| Manual en PDF | Python 3 + Playwright + Chrome, y las capturas en `shots/man/` |

## Windows

```bash
cd tools && npm ci && cd ..
./scripts/build-win.sh 6.9.0
```

Resultado en `build/`:
- `Armonia/` — carpeta portable con `Armonia.exe` (icono y versión aplicados con `tools/seticon.mjs`).
- `Armonia-6.9.0-Windows-x64.zip` — portable comprimido.
- `Armonia-6.9.0-Instalador-Windows.exe` y `.zip` — instalador NSIS por usuario (sin admin), con accesos en Inicio, escritorio opcional y asociación `.armonia`. Si existe `manual-cache/Manual-Armonia.pdf`, se incluye en el instalador.

## Microsoft Store (MSIX)

Los tres valores de identidad salen de Partner Center → tu app → **Identidad del producto**:

```bash
python3 tools/msix.py --src build/Armonia --assets store/msix-assets \
  --out build/Armonia-6.9.0.0-x64.msix --version 6.9.0.0 \
  --name "43aye3.Armona" --publisher "CN=711231A9-4C9A-4B07-BDA1-120F8F6A3897" --publisher-display "43aye3"
```

- El paquete va **sin firmar**: la Store lo firma al publicar.
- Capacidades declaradas:
  - `runFullTrust`: app de escritorio. Partner Center pide justificarla en «Opciones del envío», en 500 caracteres como máximo.
  - `microphone`.
- La versión debe tener 4 números y acabar en `.0`.

## Android

La firma usa tu propio keystore, que **nunca** debe subirse al repositorio:

```bash
export ARMONIA_KEYSTORE=~/claves/armonia.keystore
export ARMONIA_KS_PASS_FILE=~/claves/pw.txt   # archivo con la contraseña
export ARMONIA_KS_ALIAS=armonia
./scripts/build-android.sh 6.9.0 69           # versión y versionCode (súbelo en cada versión)
```

Resultado: `build/Armonia-6.9.0-Android.apk`, firmada (v1+v2) y verificada.

> Las actualizaciones solo se instalan encima si se firman con **la misma clave** y con un `versionCode` mayor.

## Manual en PDF

```bash
(cd app/src && python3 -m http.server 8765 &)
python3 scripts/make-manual.py 6.9 build/Manual-Armonia.pdf
```

## Pruebas

```bash
node app/test/core.test.mjs    # núcleo musical contra los vectores del motor Java
node app/test/progs.test.mjs   # validez de las 775 progresiones
```

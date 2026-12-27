#!/usr/bin/env bash
# Construye Armonía para Windows (x64) como carpeta portable y .zip.
# Uso: ./build-win.sh 6.0.0
set -euo pipefail
VER="${1:-6.0.0}"
W=/home/claude/win
OUT="$W/build/Armonia"
rm -rf "$W/build" && mkdir -p "$OUT" "$W/build/stage"
unzip -q "$W/dl/electron-win.zip" -d "$OUT"
rm -f "$OUT/resources/default_app.asar"
find "$OUT/locales" -name "*.pak" ! -name "es.pak" ! -name "es-419.pak" ! -name "en-US.pak" -delete
# app empaquetada
S="$W/build/stage"
cp "$W/app/main.js" "$W/app/preload.js" "$W/app/icon.png" "$S/"
sed "s/\"version\": \"[^\"]*\"/\"version\": \"$VER\"/" "$W/app/package.json" > "$S/package.json"
mkdir -p "$S/src" && cp -r "$W/app/src/"*.js "$W/app/src/"{index.html,fonts,help-img,vendor} "$W/app/src/"*.css "$S/src/"
node "$W/tools/node_modules/@electron/asar/bin/asar.mjs" pack "$S" "$OUT/resources/app.asar" 2>/dev/null || node "$W/tools/node_modules/@electron/asar/bin/asar.js" pack "$S" "$OUT/resources/app.asar"
mv "$OUT/electron.exe" "$OUT/Armonia.exe"
# voz con IA: instalador .bat, motor y G2P (fuera del asar para poder ejecutarlos); CRLF para Windows
mkdir -p "$OUT/resources/ia"
for f in armonia_voz.py comprobar_gpu.py g2p-es.zip LICENCIA-OpenUtau.txt; do cp "$W/ia/$f" "$OUT/resources/ia/"; done
sed 's/\r\?$/\r/' "$W/ia/instalar-ia.bat" > "$OUT/resources/ia/instalar-ia.bat"
sed 's/\r\?$/\r/' "$W/ia/instalar-clon.bat" > "$OUT/resources/ia/instalar-clon.bat"
mkdir -p "$OUT/resources/ia/clon" && cp "$W/ia/clon/armonia_clon.py" "$W/ia/clon/comprobar_clon.py" "$W/ia/clon/LICENCIA-GPL3.txt" "$OUT/resources/ia/clon/"
node "$W/tools/seticon.mjs" "$OUT/Armonia.exe" "$W/app/icon.ico" "$VER"
cat > "$OUT/LEEME.txt" <<TXT
Armonía $VER para Windows (64 bits)

1. Descomprime esta carpeta donde quieras (por ejemplo, en Documentos).
2. Abre Armonia.exe.
   La primera vez, si Windows muestra «Windows protegió su PC», pulsa
   «Más información» y luego «Ejecutar de todas formas» (la app no está
   firmada con un certificado comercial).
3. Opcional: clic derecho en Armonia.exe → «Anclar a Inicio» o crea un acceso directo.

Atajos: Espacio = reproducir/parar · F11 = pantalla completa · Alt+1…8 = cambiar de sección · en Componer: Ctrl+Z deshacer, Supr vaciar compás.
Tus ritmos, progresiones y acordes se guardan solos. Para pasarlos a otro equipo usa «Datos → Exportar».
TXT
cd "$W/build" && rm -f "Armonia-$VER-Windows-x64.zip" && zip -qr -9 "Armonia-$VER-Windows-x64.zip" Armonia
ls -la "$W/build/Armonia-$VER-Windows-x64.zip"
# instalador (NSIS): Armonia-VER-Instalador-Windows.exe
cd "$W" && MAN=""; [ -f "$W/manual-cache/Manual-Armonia.pdf" ] && MAN="-DMANUAL=$W/manual-cache/Manual-Armonia.pdf"; makensis -V2 $MAN -DVER="$VER" -DSRC="build/Armonia" -DOUTFILE="build/Armonia-$VER-Instalador-Windows.exe" installer.nsi
ls -la "$W/build/Armonia-$VER-Instalador-Windows.exe"
(cd "$W/build" && rm -f "Armonia-$VER-Instalador-Windows.zip" && zip -q -j -9 "Armonia-$VER-Instalador-Windows.zip" "Armonia-$VER-Instalador-Windows.exe" && ls -la "Armonia-$VER-Instalador-Windows.zip")
# actualización ligera (solo app.asar): Armonia-VER-Actualizacion-Windows.zip
cd "$W" && makensis -V2 -DVER="$VER" -DASAR="build/Armonia/resources/app.asar" -DOUTFILE="build/Armonia-$VER-Actualizacion-Windows.exe" updater.nsi >/dev/null
(cd "$W/build" && rm -f "Armonia-$VER-Actualizacion-Windows.zip" && zip -q -j -9 "Armonia-$VER-Actualizacion-Windows.zip" "Armonia-$VER-Actualizacion-Windows.exe" && ls -la "Armonia-$VER-Actualizacion-Windows.zip")

#!/usr/bin/env bash
# Construye Armonía para Android (móvil y tablet) con el mismo código que la versión de Windows.
# Uso: ./build-android.sh 6.4.0 64
set -euo pipefail
VER="${1:-6.4.0}"; CODE="${2:-64}"
W=/home/claude/win; A="$W/android"; B="$W/build-android"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf "$B" && mkdir -p "$B/cls" "$B/assets/www"
# 1. assets: la misma app web
cp -r "$W/app/src/"*.js "$W/app/src/"{index.html,fonts,help-img,vendor} "$W/app/src/"*.css "$B/assets/www/"
# 2. Java → dex
javac --release 8 -nowarn -encoding UTF-8 -cp "$JAR" -d "$B/cls" $(find "$A/src" -name '*.java') 2>&1 | grep -v "^Picked\|warning: \[options\]\|^1 warning" || true
dalvik-exchange --dex --min-sdk-version=23 --output="$B/classes.dex" "$B/cls"
# 3. manifiesto con versión
sed -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$CODE\"/" -e "s/android:versionName=\"[^\"]*\"/android:versionName=\"$VER\"/" "$A/AndroidManifest.xml" > "$B/AndroidManifest.xml"
# 4. empaquetar, alinear y firmar
aapt package -f -M "$B/AndroidManifest.xml" -S "$A/res" -A "$B/assets" -I "$JAR" -F "$B/base.apk" >/dev/null
(cd "$B" && aapt add base.apk classes.dex >/dev/null)
zipalign -f -p 4 "$B/base.apk" "$B/aligned.apk"
apksigner sign --ks /home/claude/keys/armonia-estudio.keystore --ks-pass file:/home/claude/keys/pw.txt --ks-key-alias armonia --out "$W/build/Armonia-$VER-Android.apk" "$B/aligned.apk"
apksigner verify "$W/build/Armonia-$VER-Android.apk" && echo "firma OK"
ls -la "$W/build/Armonia-$VER-Android.apk"

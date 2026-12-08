#!/usr/bin/env bash
# Construye el Android App Bundle (.aab) de Armonía para Google Play, con el mismo código que el APK.
# Uso: ./build-aab.sh 8.0.0 80
set -euo pipefail
VER="${1:-8.0.0}"; CODE="${2:-80}"
W="$(cd "$(dirname "$0")/.." && pwd)"; A="$W/android"; B="$W/build-aab"; mkdir -p "$W/build"
JAR="${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}"
BT="${BUNDLETOOL_JAR:?Define BUNDLETOOL_JAR con la ruta a bundletool-all.jar}"
: "${ARMONIA_KEYSTORE:?Define ARMONIA_KEYSTORE}"; : "${ARMONIA_KS_PASS_FILE:?Define ARMONIA_KS_PASS_FILE}"; KS="$ARMONIA_KEYSTORE"; PW="$ARMONIA_KS_PASS_FILE"
rm -rf "$B" && mkdir -p "$B/cls" "$B/assets/www" "$B/mod/dex"
# 1. assets: la misma app web
cp -r "$W/app/src/"*.js "$W/app/src/"{index.html,fonts,help-img} "$W/app/src/"*.css "$B/assets/www/"
# 2. Java → dex
javac --release 8 -nowarn -encoding UTF-8 -cp "$JAR" -d "$B/cls" $(find "$A/src" -name '*.java') 2>&1 | grep -v "^Picked\|warning: \[options\]\|^1 warning" || true
dalvik-exchange --dex --min-sdk-version=23 --output="$B/mod/dex/classes.dex" "$B/cls"
# 3. manifiesto con versión (Google Play exige targetSdk 36)
sed -e "s/android:versionCode=\"[0-9]*\"/android:versionCode=\"$CODE\"/" -e "s/android:versionName=\"[^\"]*\"/android:versionName=\"$VER\"/" \
    -e "s/android:targetSdkVersion=\"[0-9]*\"/android:targetSdkVersion=\"36\"/" "$A/AndroidManifest.xml" > "$B/AndroidManifest.xml"
# 4. recursos en formato protobuf
aapt2 compile --dir "$A/res" -o "$B/res.zip"
aapt2 link --proto-format -o "$B/proto.apk" -I "$JAR" --manifest "$B/AndroidManifest.xml" -A "$B/assets" --auto-add-overlay "$B/res.zip"
(cd "$B/mod" && unzip -q ../proto.apk && mkdir -p manifest && mv AndroidManifest.xml manifest/)
(cd "$B/mod" && zip -q -r ../base.zip .)
# 5. bundle y firma con la clave de subida
java -jar "$BT" build-bundle --modules="$B/base.zip" --output="$B/Armonia.aab" 2>&1 | grep -v "^Picked" || true
jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore "$KS" -storepass:file "$PW" "$B/Armonia.aab" armonia 2>&1 | grep -v "^Picked" || true
cp "$B/Armonia.aab" "$W/build/Armonia-$VER-GooglePlay.aab"
jarsigner -verify "$W/build/Armonia-$VER-GooglePlay.aab" 2>&1 | grep -v "^Picked" | head -2
ls -la "$W/build/Armonia-$VER-GooglePlay.aab"

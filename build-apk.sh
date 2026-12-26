#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

sdk=${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}
: "${sdk:?Set ANDROID_SDK_ROOT to an SDK with Android 35 and Build Tools 35.0.0}"
platform="$sdk/platforms/android-35/android.jar"
tools="$sdk/build-tools/35.0.0"
if [[ ! -d "$tools" && -d "$sdk/build-tools/android-15" ]]; then
  tools="$sdk/build-tools/android-15"
fi

out="$PWD/build/apk"
mkdir -p "$out/classes" "$out/dex"
if [[ ${1:-} != --unsigned ]]; then
  keystore=${BLANKCANVAS_KEYSTORE:?Supply the 1.15.26 signing keystore, or use --unsigned}
  alias=${BLANKCANVAS_KEY_ALIAS:?Supply the signing key alias}
  : "${BLANKCANVAS_STORE_PASSWORD:?Supply the signing keystore password as an environment variable}"
  : "${BLANKCANVAS_KEY_PASSWORD:?Supply the signing key password as an environment variable}"
  certificate=$(keytool -exportcert -keystore "$keystore" -alias "$alias" \
    -storepass:env BLANKCANVAS_STORE_PASSWORD | sha256sum)
  if [[ ${certificate%% *} != "$(< release/signer.sha256)" ]]; then
    printf 'The keystore certificate does not match BlankCanvas 1.15.26.\n' >&2
    exit 1
  fi
fi

if [[ -n ${ECJ_JAR:-} ]]; then
  compiler=(java -jar "$ECJ_JAR" -nowarn -proc:none -source 8 -target 8)
else
  compiler=(javac --release 8)
fi
"${compiler[@]}" -classpath "$platform" -d "$out/classes" app/src/com/blankcanvas/studio/*.java
mapfile -t classfiles < <(find "$out/classes" -name '*.class' | sort)
"$tools/d8" --release --min-api 26 --lib "$platform" --output "$out/dex" "${classfiles[@]}"
"$tools/aapt2" compile --dir app/res -o "$out/resources.zip"
"$tools/aapt2" link -o "$out/unsigned.apk" -I "$platform" --manifest app/AndroidManifest.xml \
  -A app/assets "$out/resources.zip"
(
  cd "$out/dex"
  zip -q "$out/unsigned.apk" classes.dex
)
"$tools/zipalign" -f 4 "$out/unsigned.apk" "$out/aligned.apk"
if [[ ${1:-} == --unsigned ]]; then
  "$tools/zipalign" -c 4 "$out/aligned.apk"
  printf '\nUnsigned APK: %s\n' "$out/aligned.apk"
  exit 0
fi
"$tools/apksigner" sign --ks "$keystore" --ks-key-alias "$alias" \
  --ks-pass env:BLANKCANVAS_STORE_PASSWORD --key-pass env:BLANKCANVAS_KEY_PASSWORD \
  --v4-signing-enabled false --out "$out/BlankCanvas.apk" "$out/aligned.apk"
"$tools/zipalign" -c 4 "$out/BlankCanvas.apk"
"$tools/apksigner" verify --verbose "$out/BlankCanvas.apk"
printf '\nAPK: %s\n' "$out/BlankCanvas.apk"

#!/bin/bash
# بناء نَفَس بدون Gradle. لازم: ANDROID_HOME (platforms;android-34 و build-tools;34.0.0) و KEYSTORE و KEYPASS_FILE
set -euo pipefail; cd "$(dirname "$0")"; T=$ANDROID_HOME/build-tools/34.0.0; A=$ANDROID_HOME/platforms/android-34/android.jar; O=${OUT:-build}; mkdir -p "$O/gen" "$O/cls" "$O/dex"
"$T/aapt2" compile --dir res -o "$O/res.zip"
"$T/aapt2" link -o "$O/u.apk" -I "$A" --manifest AndroidManifest.xml -A assets --java "$O/gen" "$O/res.zip"
javac -parameters -nowarn --release 11 -cp "$A" -d "$O/cls" src/com/nafas/app/*.java "$O"/gen/com/nafas/app/R.java
"$T/d8" --release --min-api 26 --lib "$A" --output "$O/dex" "$O"/cls/com/nafas/app/*.class
(cd "$O/dex" && zip -q -j ../u.apk classes.dex); "$T/zipalign" -f 4 "$O/u.apk" "$O/a.apk"
"$T/apksigner" sign --ks "$KEYSTORE" --ks-pass "file:$KEYPASS_FILE" --out "$O/nafas.apk" "$O/a.apk"; "$T/apksigner" verify --verbose "$O/nafas.apk" | head -4

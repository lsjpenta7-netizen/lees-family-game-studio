#!/bin/bash
# 앱 파일(ilseom.apk) 만들기. 우분투에서: apt install aapt apksigner zipalign dalvik-exchange openjdk-21-jdk-headless
# 사용법: KEYSTORE=서명키.jks KEYPASS_FILE=비밀번호파일 ./build.sh 나올파일.apk
# 서명 키와 비밀번호는 절대 이 저장소에 올리지 않는다. 키가 바뀌면 덮어 설치가 안 된다.
set -euo pipefail
: "${KEYSTORE:?}" "${KEYPASS_FILE:?}"
OUT=$(realpath "$1"); cd "$(dirname "$0")"
LIB=${ANDROID_JAR:-$HOME/.cache/android-all-14.jar}
[ -f "$LIB" ] || curl -fL --create-dirs -o "$LIB" https://repo1.maven.org/maven2/org/robolectric/android-all/14-robolectric-10818077/android-all-14-robolectric-10818077.jar
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/classes"
javac -nowarn --release 8 -encoding UTF-8 -cp "$LIB" -d "$T/classes" $(find src -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output="$T/classes.dex" "$T/classes"
aapt package -f -M AndroidManifest.xml -S res -I "$LIB" -F "$T/a.apk"
(cd "$T" && aapt add a.apk classes.dex >/dev/null)
zipalign -f 4 "$T/a.apk" "$T/b.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass "file:$KEYPASS_FILE" --out "$OUT" "$T/b.apk"
rm -f "$OUT.idsig"
apksigner verify --verbose --print-certs "$OUT" | grep -E 'Verif|v[123] scheme|SHA-256 digest'

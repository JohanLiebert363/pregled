#!/bin/bash
# Pokreće Pregled u Expo Go na iPhone simulatoru i slika ekrane. Radi samo na macOS-u.
set -x
mkdir -p slike
UD=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=json.load(sys.stdin)['devices']
l=[(k,x) for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone') and 'SE' not in x['name']]
l.sort(key=lambda p:([int(n) for n in p[0].split('iOS-')[1].split('-')], p[1]['name']=='iPhone 17')); print(l[-1][1]['udid'])")
xcrun simctl boot "$UD"; xcrun simctl bootstatus "$UD" -b
xcrun simctl list devices booted | tee slike/telefon.txt
(CI=1 EXPO_PUBLIC_PROBA=1 npx expo start --ios --port 8081 > slike/metro.txt 2>&1 &)
for i in $(seq 60); do xcrun simctl listapps booted | grep -q host.exp.Exponent && break; sleep 5; done
xcrun simctl privacy booted grant location host.exp.Exponent
# Kad joj istekne vreme za otvaranje aplikacije, komanda sa --ios se ugasi zajedno sa serverom. Tada ga pokrećemo samog.
server() { curl -s -m 10 http://127.0.0.1:8081/status | grep -q running; }
server || sleep 20; server || { (CI=1 EXPO_PUBLIC_PROBA=1 npx expo start --port 8081 >> slike/metro.txt 2>&1 &); for i in $(seq 24); do server && break; sleep 5; done; }
curl -s -o /dev/null -m 240 "http://127.0.0.1:8081/index.bundle?platform=ios&dev=true&minify=false" || true
# Na sporijem Mac-u prvi pokušaj ume da istekne, pa aplikacija ostane neotvorena.
for i in 1 2 3 4 5; do xcrun simctl openurl booted exp://127.0.0.1:8081 && break; sleep 15; done; sleep 25
server || { (CI=1 EXPO_PUBLIC_PROBA=1 npx expo start --port 8081 >> slike/metro.txt 2>&1 &); for i in $(seq 24); do server && break; sleep 5; done; xcrun simctl openurl booted exp://127.0.0.1:8081; sleep 60; }
xcrun simctl io booted screenshot slike/0_prvi.png
maestro --device "$UD" test --debug-output maestro scripts/iphone/tok.yaml 2>&1 | tee slike/tok.txt
find . -path ./node_modules -prune -o -name '*.png' -path '*slike*' -print | grep -v '^./slike/' | xargs -I{} cp {} slike/ 2>/dev/null
xcrun simctl io booted screenshot slike/99_kraj.png
for f in slike/*.png; do sips -Z 1100 "$f" >/dev/null; done
ls -la slike
# Koraci u toku su neobavezni, pa se ovde proverava da li se aplikacija uopšte otvorila.
grep -qE 'Tap on \(Optional\) "Asistent"\.\.\. COMPLETED' slike/tok.txt || { echo "::error::Aplikacija se nije otvorila u Expo Go"; exit 1; }

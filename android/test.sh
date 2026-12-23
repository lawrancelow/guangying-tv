mkdir -p shots; s(){ adb exec-out screencap -p > shots/$1.png; }; k(){ for x in "$@"; do adb shell input keyevent $x; sleep 0.7; done; }; r(){ for i in $(seq 1 $2); do adb shell input keyevent $1; done; }
adb install -r guangying-tv.apk; sleep 110; adb logcat -c
for i in 1 2; do adb shell pidof tv.guangying || adb shell am start -n tv.guangying/.MainActivity; sleep 20; done
k 19 22 22 22 22 22 23; sleep 3; k 20 20 20; s G1-hg; k 23; sleep 30; s G2-open; r 22 32; r 19 19; k 23; sleep 6; s G3-play; sleep 8; s G4-play
adb shell am force-stop tv.guangying; adb shell am start -n tv.guangying/.MainActivity; sleep 15; k 23; sleep 5; k 23; sleep 25; s G5-yt
adb shell am force-stop tv.guangying
adb logcat -d | grep -E "AndroidRuntime|FATAL|Uncaught" | tail -20 > shots/log.txt; adb shell getprop ro.build.version.release >> shots/log.txt; adb shell dumpsys package com.google.android.webview | grep versionName >> shots/log.txt; adb shell dumpsys package tv.guangying | grep versionName >> shots/log.txt; true

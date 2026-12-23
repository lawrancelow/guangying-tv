mkdir -p shots; s(){ adb exec-out screencap -p > shots/$1.png; }; k(){ for x in "$@"; do adb shell input keyevent $x; sleep 0.7; done; }
adb install -r guangying-tv.apk; sleep 120; adb logcat -c
for i in 1 2 3; do adb shell pidof tv.guangying || adb shell am start -n tv.guangying/.MainActivity; sleep 25; done; s 1-home
k 22 22; s 2-move
k 23; sleep 5; s 3-detail
k 23; sleep 20; s 4-play; sleep 25; s 4b-play
k 22 22 22 22; s 5-bar
k 23; sleep 2; s 6-cursor
k 21 21 19; s 7-cursor-move
k 4; sleep 1; k 4; sleep 3; s 8-back
k 4; sleep 2; s 9-back2
adb logcat -d | grep -E "AndroidRuntime|chromium.*(Error|error)|tv.guangying" | tail -60 > shots/log.txt
adb shell dumpsys package com.google.android.webview | grep versionName >> shots/log.txt; true

mkdir -p shots; s(){ adb exec-out screencap -p > shots/$1.png; }; k(){ for x in "$@"; do adb shell input keyevent $x; sleep 0.7; done; }
adb install -r guangying-tv.apk; sleep 110; adb logcat -c
for i in 1 2; do adb shell pidof tv.guangying || adb shell am start -n tv.guangying/.MainActivity; sleep 20; done
k 19 22 22 22 22 22 22 22 22 23; sleep 3; s L1-live
k 20 20; s L2-focus; k 23; sleep 25; s L3-play
k 19 22 23; sleep 1; s L4-cursor
k 21 21 21 21 21 21 19 19 19; s L5-moved
k 23; sleep 1; k 4; sleep 1; s L6-off
k 4; sleep 2; s L7-back
adb shell am force-stop tv.guangying
adb logcat -d | grep -E "AndroidRuntime|FATAL" | tail -20 > shots/log.txt; true

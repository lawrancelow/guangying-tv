mkdir -p shots; s(){ adb exec-out screencap -p > shots/$1.png; }; k(){ for x in "$@"; do adb shell input keyevent $x; sleep 0.7; done; }
adb install -r guangying-tv.apk; sleep 110; adb logcat -c
for i in 1 2; do adb shell pidof tv.guangying || adb shell am start -n tv.guangying/.MainActivity; sleep 20; done
k 19 22 22 22 22 22 23; sleep 3; s H1-tab
k 20 20 20; s H2-focus; k 23; sleep 30; s H3-player
k 23; sleep 6; s H4-tap
for i in $(seq 1 60); do adb shell input keyevent 20; done; sleep 2; s H5-scroll
k 4; sleep 3; s H6-back
k 19 19 23; sleep 15; s H7-cat
adb shell am force-stop tv.guangying
adb logcat -d | grep -E "AndroidRuntime|FATAL" | tail -20 > shots/log.txt; true

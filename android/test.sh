mkdir -p shots; s(){ adb exec-out screencap -p > shots/$1.png; }; k(){ for x in "$@"; do adb shell input keyevent $x; sleep 0.7; done; }
adb install -r guangying-tv.apk; sleep 110; adb logcat -c
for i in 1 2; do adb shell pidof tv.guangying || adb shell am start -n tv.guangying/.MainActivity; sleep 20; done
k 19 22 22 22 22 22 23; sleep 3; s H1-tab
k 20 20 20; s H2-focus; k 23; sleep 30; s H3-player
for i in $(seq 1 32); do adb shell input keyevent 22; done; for i in $(seq 1 18); do adb shell input keyevent 19; done; s H4-x
k 23; sleep 4; s H5-closed
for i in $(seq 1 36); do adb shell input keyevent 21; done; for i in $(seq 1 8); do adb shell input keyevent 20; done; k 23; sleep 6; s H6-play; sleep 5; s H6b-play
for i in $(seq 1 60); do adb shell input keyevent 20; done; sleep 2; s H7-scroll
for i in 1 2 3; do k 4; sleep 2; s H8-back$i; done
adb shell am force-stop tv.guangying
adb logcat -d | grep -E "AndroidRuntime|FATAL" | tail -20 > shots/log.txt; true

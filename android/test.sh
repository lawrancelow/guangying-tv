mkdir -p shots; s(){ adb exec-out screencap -p > shots/$1.png; }
adb install -r guangying-tv.apk > shots/log.txt 2>&1; sleep 110; adb logcat -c
adb shell am start -n tv.guangying/.MainActivity; sleep 30; s 1; adb shell pidof tv.guangying >> shots/log.txt; adb shell input keyevent 23; sleep 8; s 2
adb shell getprop ro.build.version.release >> shots/log.txt; adb shell dumpsys package tv.guangying | grep -E "versionName|signatures" >> shots/log.txt
adb logcat -d | grep -E "Process: |FATAL|am_crash|Killing.*guangying|died.*guangying|Uncaught" | tail -15 >> shots/log.txt; true

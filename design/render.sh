#!/bin/sh
# Renders every screen in mockup.html to screens/*.png (1920x1080).
cd "$(dirname "$0")" || exit 1
i=0
for n in 01-about-this-mac 02-finder 03-file-resume 04-edit-about-me 05-view-projects 06-go-contact 07-window-skills 08-help-guide 09-spotify 10-trash 11-trash-clues-open 12-bat-signal 13-siri-listening 14-siri-answer 15-status-icons 16-drop-down-menus; do
  google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --allow-file-access-from-files --window-size=1920,1080 --virtual-time-budget=3000 --screenshot="$PWD/screens/$n.png" "file://$PWD/mockup.html?s=$i" >/dev/null 2>&1
  i=$((i+1))
done

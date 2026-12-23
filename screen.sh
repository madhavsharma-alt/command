#!/bin/sh
# Show one screen full-screen:  ./screen.sh SEQ [SERVER]     e.g.  ./screen.sh 3 http://192.168.1.20:8050
# Several displays on one computer: POS=1920,0 ./screen.sh 2   (POS = top-left corner of that display)
# Factory line instead of the story: MODE=factory ./screen.sh 1   (1 to 4)
case "$1" in ''|*[!0-9]*) echo "usage: [POS=x,y] $0 SEQ [SERVER]   (SEQ 1 = leftmost screen, 0 = all on one page)"; exit 1;; esac
[ "$1" = 0 ] && page="${MODE:-wall}" || page="?seq=$1${MODE:+&mode=$MODE}"
# A fresh profile every time: Chrome ignores --kiosk when an old one is still open or was closed badly.
for b in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome chromium chromium-browser; do
  command -v "$b" >/dev/null && exec "$b" --kiosk --no-first-run --autoplay-policy=no-user-gesture-required \
    --disable-background-timer-throttling --disable-backgrounding-occluded-windows \
    --no-default-browser-check --user-data-dir="$(mktemp -d "${TMPDIR:-/tmp}/santa2050-$MODE$1-XXXXXX")" --window-position="${POS:-0,0}" "${2:-http://localhost:8050}/$page"
done
echo "Chrome or Chromium not found"; exit 1

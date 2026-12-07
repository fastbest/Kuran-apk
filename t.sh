u=https://cdn.mp3quran.net/audio/mansour-salimi/r1/
for s in 001 002 114; do echo "RG $s $(curl -sL -o /dev/null -m 60 -r 1000-1999 -w '%{http_code} %{size_download}' ${u}$s.mp3) $(curl -sIL -m 30 ${u}$s.mp3 | grep -iE 'HTTP/|accept-ranges|access-control-allow-origin|content-length|content-type' | tr -d '\r' | tr '\n' ' ')"; done

for d in $(cat f.txt); do
 for h in https://everyayah.com/data https://mirrors.quranicaudio.com/everyayah; do
  r=""; for a in 001001 002255 114006; do r="$r $(curl -s -o /dev/null -m 20 -w '%{http_code}:%{time_total}' $h/$d/$a.mp3)"; done
  echo "$d $(echo $h|cut -d/ -f3) $r"
 done
done

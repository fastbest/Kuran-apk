for d in Ibrahim_Akhdar_32kbps Ibrahim_Akhdar_64kbps Ibrahim_Akhdar_128kbps; do for h in https://everyayah.com/data https://mirrors.quranicaudio.com/everyayah; do echo "$d $h $(curl -s -o /dev/null -m 20 -w '%{http_code}' $h/$d/001001.mp3) $(curl -s -o /dev/null -m 20 -w '%{http_code}' $h/$d/002255.mp3)"; done; done
curl -s -m 20 https://everyayah.com/data/ | grep -io 'href="[^"]*akhdar[^"]*"'

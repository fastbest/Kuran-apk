for d in Alafasy_128kbps Husary_128kbps Abdurrahmaan_As-Sudais_192kbps Ghamadi_40kbps Yaser_Salamah_128kbps Ayman_Sowaid_64kbps; do for a in 002255 036001; do
 a1=$(curl -sI -m 20 https://everyayah.com/data/$d/$a.mp3 | grep -i content-length | tr -d '\r' | awk '{print $2}')
 a2=$(curl -sI -m 20 https://mirrors.quranicaudio.com/everyayah/$d/$a.mp3 | grep -i content-length | tr -d '\r' | awk '{print $2}')
 echo "SZ $d $a $a1 $a2"; done; done

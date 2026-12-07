for d in Alafasy_128kbps Husary_128kbps Abdurrahmaan_As-Sudais_192kbps Ghamadi_40kbps Yaser_Salamah_128kbps Ayman_Sowaid_64kbps; do for a in 002255 036001; do
 a1=$(curl -s -o /dev/null -m 30 -w '%{size_download}' https://everyayah.com/data/$d/$a.mp3)
 a2=$(curl -s -o /dev/null -m 30 -w '%{size_download}' https://mirrors.quranicaudio.com/everyayah/$d/$a.mp3)
 echo "SZ $d $a E=$a1 M=$a2"; done; done

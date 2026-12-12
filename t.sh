set +e
chk(){ printf "%-95s " "$1"; curl -s -o /dev/null -r 0-1000 -A "Mozilla/5.0 (Linux; Android 14)" -w "%{http_code} %{time_total}s\n" --max-time 20 "$1"; }
for u in \
 https://everyayah.com/data/Alafasy_128kbps/001001.mp3 \
 https://mirrors.quranicaudio.com/everyayah/Alafasy_128kbps/001001.mp3 \
 https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/002001.mp3 \
 https://mirrors.quranicaudio.com/everyayah/Abdul_Basit_Murattal_192kbps/002001.mp3 \
 https://everyayah.com/data/Husary_128kbps/036001.mp3 \
 https://download.quranicaudio.com/quran/mostafa_ismaeel/078.mp3 \
 https://cdn.mp3quran.net/audio/mansour-salimi/r1/001.mp3 \
 https://cdn.mp3quran.net/audio/alijon-hamdan/r1/001.mp3 \
 https://cdn.jsdelivr.net/gh/muslimappuz/quran-word-timings@main/data/Alijon_Qori_mq21196.json.gz \
 https://raw.githubusercontent.com/muslimappuz/quran-word-timings/main/data/Alijon_Qori_mq21196.json.gz \
 https://verses.quran.foundation/Alafasy/mp3/001001.mp3 \
 https://cdn.islamic.app/quran/audio/128/ar.alafasy/1.mp3 ; do chk $u; done

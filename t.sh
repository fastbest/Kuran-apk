set -x
sudo apt-get install -y -qq ffmpeg >/dev/null 2>&1
for u in https://cdn.mp3quran.net/audio/abdulmohsen-obaikan/r1/036.mp3 https://cdn.mp3quran.net/audio/ahmad-nufais/r1/020.mp3 https://cdn.mp3quran.net/audio/ahmad-nufais/r1/019.mp3; do
  curl -sL -o f.mp3 -w '%{http_code} %{size_download}\n' $u
  ffprobe -v error -show_entries format=duration:stream=codec_name,sample_rate,channels -of compact f.mp3
  ffmpeg -v error -i f.mp3 -f null - 2>&1 | head -5
  file f.mp3; head -c 64 f.mp3 | xxd | head -3
done
curl -s 'https://mp3quran.net/api/v3/reciters?language=eng&reciter=69' | head -c 1500; echo
curl -s 'https://mp3quran.net/api/v3/reciters?language=eng&reciter=259' | head -c 1500; echo
curl -s 'https://www.mp3quran.net/api/_english.php' | python3 -c "import json,sys;d=json.load(sys.stdin);[print(r) for r in d['reciters'] if 'baikan' in r['name'] or 'ufais' in r['name']]" 2>&1 | head

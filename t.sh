echo "== everyayah listing"; curl -s -m 30 https://everyayah.com/data/ | grep -ioE 'href="[^"]*(mustafa|ismail|nabil|rifa|basit|warsh|abdulkareem|jaber|fares|muhsin|ajamy|ghamadi)[^"]*"' | sort -u
curl -s -m 30 https://everyayah.com/data/warsh/ | grep -ioE 'href="[^"]*"' | head -30
echo "== alquran.cloud audio"; curl -s -m 30 "https://api.alquran.cloud/v1/edition?format=audio&type=versebyverse" | python3 -c "import sys,json;[print('ED',e['identifier'],e['englishName']) for e in json.load(sys.stdin)['data']]"
echo "== quran.com recitations"; curl -s -m 30 "https://api.quran.com/api/v4/resources/recitations" | python3 -c "import sys,json;[print('QC',r['id'],r['reciter_name'],r.get('style')) for r in json.load(sys.stdin)['recitations']]"
echo "== mp3quran search"; curl -s -m 30 "https://mp3quran.net/api/v3/reciters?language=eng" | python3 -c "
import sys,json
for r in json.load(sys.stdin)['reciters']:
  if any(k in r['name'].lower() for k in ['mustafa ism','mostafa ism','nabil','abdulbasit','abdul basit','abdulbaset']):
    for m in r['moshaf']:print('MQ',r['name'],'|',m['name'],'|',m['server'],'|',m['surah_total'])"

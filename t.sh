curl -s -m 30 https://everyayah.com/data/ | grep -ioE 'href="[^"]*(salim|mansour|mansur)[^"]*"' | sed 's/^/EA /'
for p in mansour_as-salimi mansour_al-salimi mansour_alsalimi mansoor_as-salimi mansour_salimi; do echo "QA $p $(curl -s -o /dev/null -m 20 -w '%{http_code}' https://download.quranicaudio.com/quran/$p/001.mp3)"; done
curl -sL -m 30 -A "Mozilla/5.0" "https://mp3quran.net/api/v3/reciters?language=eng" -o r.json; echo "MQSZ $(wc -c < r.json)"; head -c 200 r.json; echo
python3 -c "
import json
d=json.load(open('r.json'))
for r in d['reciters']:
  if 'salim' in r['name'].lower() or 'mansour' in r['name'].lower():
    for m in r['moshaf']:print('MQ',r['id'],r['name'],'|',m['name'],'|',m['server'],'|',m['surah_total'])" 2>&1 | head
curl -s -m 30 "https://api.quran.com/api/v4/resources/chapter_reciters" | python3 -c "import sys,json;[print('QCC',r['id'],r['name']) for r in json.load(sys.stdin)['reciters'] if 'salim' in r['name'].lower() or 'mansour' in r['name'].lower()]"
python3 -c "
import json
d=json.load(open('r.json'))
for r in d['reciters']:
  if 'salim' in r['name'].lower() or 'mansou' in r['name'].lower() or 'mansur' in r['name'].lower():
    for m in r['moshaf']:print('MQ2',r['id'],r['name'],'|',m['name'],'|',m['server'],'|',m['surah_total'])"
for s in $(python3 -c "
import json
d=json.load(open('r.json'))
for r in d['reciters']:
  if 'salim' in r['name'].lower():
    for m in r['moshaf']:print(m['server'])"); do echo "RG $s $(curl -s -o /dev/null -m 30 -r 1000-1999 -w '%{http_code}' ${s}001.mp3) $(curl -sIL -m 30 ${s}001.mp3 | grep -iE 'accept-ranges|access-control-allow-origin|content-length' | tr -d '\r' | tr '\n' ' ')"; done

for L in eng en; do curl -s -m 40 "https://mp3quran.net/api/v3/reciters?language=$L" -o r_$L.json; echo "SZ $L $(wc -c < r_$L.json)"; done
python3 - <<'PY'
import json
for f in ['r_eng.json','r_en.json']:
  try:d=json.load(open(f))
  except Exception as e:print('ERR',f,e);continue
  for r in d.get('reciters',[]):
    n=r['name'].lower()
    if any(k in n for k in ['mustafa','mostafa','nabil','abdulbasit','abdul basit','abdulbaset','abdel basset','abdelbasset','rifai','rifa']):
      for m in r['moshaf']:print('MQ',r['id'],r['name'],'|',m['name'],'|',m['server'],'|',m['surah_total'])
  break
PY

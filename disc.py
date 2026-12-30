import json,urllib.request
d=json.load(urllib.request.urlopen("https://mp3quran.net/api/v3/reciters?language=eng",timeout=60))["reciters"]
a=json.load(urllib.request.urlopen("https://mp3quran.net/api/v3/reciters?language=ar",timeout=60))["reciters"];AR={r["id"]:r["name"] for r in a}
W={"Islam Sobhi":["sobhi","subhi","صبحي"],"Abdulrahman Mossad":["mossad","mosaad","mosad","مسعد"],"Hazza Al-Balushi":["balushi","bloushi","balooshi","البلوشي"],
"Omar Hisham Al-Arabi":["omar hisham","عمر هشام"],"Abdullah Humaid":["humaid","hamid","humeid","حميد"],"Egzon Ibrahimi":["egzon","ibrahimi"],
"Mahmoud Shahat Anwar":["shahat","الشحات"],"Salim Bahanan":["bahanan","باهنان"],"Ahmed Khedr":["khedr","khidr","خضر"],
"Noreen Mohamed Siddiq":["noreen","nourin","نورين"],"Haitham Al-Dukhain":["dukhain","dokhain","الدخين"],"Muhammad Al-Kurdi":["kurdi","الكردي"],
"Sherif Mostafa":["sherif","shareef mostafa","شريف"],"Bader Al-Turki":["turki","التركي"]}
o={}
for k,ws in W.items():
  m=[]
  for r in d:
    n=(r["name"]+" "+AR.get(r["id"],"")).lower()
    if any(w.lower() in n for w in ws):
      m.append({"id":r["id"],"name":r["name"],"ar":AR.get(r["id"]),"moshaf":[{"name":x["name"],"n":int(x["surah_total"]),"server":x["server"],"list":x["surah_list"]} for x in r["moshaf"]]})
  o[k]=m
json.dump(o,open("disc.json","w"),ensure_ascii=False,indent=1)
for k,m in o.items():print(k,[(x["id"],x["name"],[(y["name"][:30],y["n"]) for y in x["moshaf"]]) for x in m])

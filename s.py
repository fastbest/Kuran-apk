import re,subprocess,json,html,urllib.parse,os
Q=[("yagmur-hafif",["light rain","gentle rain"],["rain"]),
("yagmur-siddetli",["heavy rain","downpour"],["rain","downpour"]),
("yagmur-cati",["rain roof","rain on tin roof"],["roof"]),
("yagmur-cam",["rain window","rain glass"],["window","glass"]),
("gok-gurultusu",["thunderstorm","thunder rain"],["thunder"]),
("ruzgar-hafif",["gentle breeze","light wind"],["breeze","wind"]),
("ruzgar-firtina",["strong wind","wind howling"],["wind"]),
("deniz",["ocean waves","sea waves beach"],["wave","ocean","sea","beach","surf"]),
("dere",["stream water","creek","brook"],["stream","creek","brook"]),
("selale",["waterfall"],["waterfall","cascade"]),
("cekirge",["crickets night","crickets"],["cricket"]),
("kuslar",["birds morning","birdsong forest"],["bird"]),
("orman",["forest ambience birds","forest ambience"],["forest","wood"]),
("ates",["fireplace crackling","campfire"],["fire"]),
("kurbaga",["frogs pond","frogs night"],["frog"]),
("gece",["summer night ambience","night countryside"],["night"])]
BAD=re.compile(r"city|urban|traffic|street|people|talk|voice|music|battle|starship|sword|car\b|cars|dog|halloween|gun|interweb|train|plane|bell|crowd|child|kid|horror|scream|drone|synth|loop\b|tokyo|bangkok|engine|machine|station|restaurant|cafe|market|airport|siren|hum\b",re.I)
UA="Mozilla/5.0 (X11; Linux x86_64) Chrome/131"
def get(u):return subprocess.run(["curl","-sL","-A",UA,u],capture_output=True,text=True).stdout
os.makedirs("ses",exist_ok=True);meta={};used=set()
for k,qs,need in Q:
  cand=[]
  for q in qs:
    for pg in (1,2):
      u="https://freesound.org/search/?"+urllib.parse.urlencode({"q":q,"f":'license:"Creative Commons 0" duration:[45 TO 1200]',"s":"Downloads (most first)","page":pg})
      h=get(u);T={}
      for m in re.finditer(r'href="/people/([^/"]+)/sounds/(\d+)/"([^>]*)>([^<]*)<',h):
        uid=m.group(2);tt=re.search(r'title="([^"]+)"',m.group(3));t=(tt.group(1) if tt else m.group(4)).strip()
        if t and uid not in T:T[uid]=(m.group(1),html.unescape(t))
      for m in re.finditer(r'data-mp3="([^"]+)"',h):
        mp=m.group(1);i=re.search(r'/(\d+)_\d+-',mp)
        if not i or i.group(1) not in T:continue
        uid=i.group(1);usr,t=T[uid]
        if uid in used or any(c["id"]==uid for c in cand):continue
        if BAD.search(t) or not any(n in t.lower() for n in need):continue
        cand.append({"id":uid,"mp3":mp.replace("-lq.mp3","-hq.mp3"),"page":"https://freesound.org/people/%s/sounds/%s/"%(usr,uid),"user":usr,"title":t})
  print(k,len(cand),[c["title"] for c in cand[:6]],flush=True)
  got=[]
  for it in cand:
    if len(got)==2:break
    f="ses/%s-%d.mp3"%(k,len(got))
    subprocess.run(["curl","-sL","-A",UA,"-o","/tmp/r.mp3",it["mp3"]])
    d=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","/tmp/r.mp3"],capture_output=True,text=True).stdout or 0)
    if d<30:continue
    s=min(5,d*0.05);L=min(d-s-0.5,80);F=3
    r=subprocess.run(["ffmpeg","-v","error","-y","-ss",str(s),"-i","/tmp/r.mp3","-filter_complex",
     f"[0:a]atrim=0:{L},asetpts=PTS-STARTPTS,loudnorm=I=-20:TP=-2,aresample=44100[a];[a]asplit[x][y];[y]atrim=0:{F},asetpts=PTS-STARTPTS[h];[x]atrim={F}:{L},asetpts=PTS-STARTPTS[m];[m][h]acrossfade=d={F}:c1=tri:c2=tri[o]",
     "-map","[o]","-ac","2","-b:a","96k",f])
    if r.returncode==0:it["dur"]=round(d);it["file"]=f;got.append(it);used.add(it["id"])
  meta[k]=got
json.dump(meta,open("ses/kaynak.json","w"),ensure_ascii=False,indent=1)

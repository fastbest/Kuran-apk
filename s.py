import re,subprocess,json,html,urllib.parse,os
Q={"yagmur-hafif":"light rain","yagmur-siddetli":"heavy rain","yagmur-cati":"rain on roof","yagmur-cam":"rain window","gok-gurultusu":"thunderstorm","ruzgar-hafif":"gentle wind","ruzgar-firtina":"wind howling","deniz":"ocean waves","dere":"stream","selale":"waterfall","cekirge":"crickets","kuslar":"birds morning","orman":"forest ambience","ates":"fireplace","kurbaga":"frogs","gece":"night ambience"}
UA="Mozilla/5.0 (X11; Linux x86_64) Chrome/131"
os.makedirs("ses",exist_ok=True);meta={}
for k,q in Q.items():
  u="https://freesound.org/search/?"+urllib.parse.urlencode({"q":q,"f":'license:"Creative Commons 0" duration:[40 TO 900]',"s":"Downloads (most first)"})
  h=subprocess.run(["curl","-sL","-A",UA,u],capture_output=True,text=True).stdout
  items=[]
  for m in re.finditer(r'data-mp3="([^"]+)"',h):
    mp3=m.group(1);seg=h[max(0,m.start()-3000):m.start()+3000]
    t=re.search(r'href="(/people/[^/]+/sounds/\d+/)"[^>]*title="([^"]*)"',seg) or re.search(r'href="(/people/[^/]+/sounds/\d+/)"[^>]*>([^<]{2,80})<',seg)
    items.append({"mp3":mp3,"page":"https://freesound.org"+t.group(1) if t else "","title":html.unescape(t.group(2)) if t else ""})
  seen=set();items=[i for i in items if not (i["mp3"] in seen or seen.add(i["mp3"]))]
  print(k,len(items),[i["title"] for i in items[:4]],flush=True)
  meta[k]=items[:6]
  for j,it in enumerate(items[:2]):
    f="ses/%s-%d.mp3"%(k,j);subprocess.run(["curl","-sL","-A",UA,"-o","/tmp/r.mp3",it["mp3"]])
    d=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0","/tmp/r.mp3"],capture_output=True,text=True).stdout or 0)
    it["dur"]=d
    if d<20:continue
    L=min(d-0.5,75);F=3
    subprocess.run(["ffmpeg","-v","error","-y","-i","/tmp/r.mp3","-filter_complex",
     f"[0:a]atrim=0:{L},asetpts=PTS-STARTPTS,loudnorm=I=-20:TP=-2,aresample=44100[a];[a]asplit[x][y];[y]atrim=0:{F},asetpts=PTS-STARTPTS[h];[x]atrim={F}:{L},asetpts=PTS-STARTPTS[m];[m][h]acrossfade=d={F}:c1=tri:c2=tri[o]",
     "-map","[o]","-ac","2","-b:a","96k",f],check=False)
json.dump(meta,open("ses/kaynak.json","w"),ensure_ascii=False,indent=1)

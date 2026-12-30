import json,urllib.request,urllib.parse,re
def J(u):return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=60))
def T(u):return urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=90).read().decode("utf-8","ignore")
N=["Islam Sobhi","Abdulrahman Mossad","Hazza Al Balushi","Omar Hisham Al Arabi","Abdullah Humaid","Egzon Ibrahimi","Mahmoud Shahat Anwar","Salim Bahanan","Ahmed Khedr","Noreen Mohamed Siddiq","Haitham Al Dukhain","Muhammad Al Kurdi","Sherif Mostafa","Bader Al Turki"]
o={"qa":[],"pod":{}}
try:
  q=J("https://quranicaudio.com/api/qaris");o["qa"]=[{"id":x.get("id"),"name":x.get("name"),"arabic":x.get("arabic_name"),"path":x.get("relative_path"),"section":x.get("section_id")} for x in q]
except Exception as e:o["qa_err"]=str(e)
for n in N:
  try:
    r=J("https://itunes.apple.com/search?"+urllib.parse.urlencode({"term":n,"entity":"podcast","limit":8}))["results"]
  except Exception as e:o["pod"][n]={"err":str(e)};continue
  L=[]
  for p in r:
    f=p.get("feedUrl");
    if not f:continue
    it={"title":p.get("collectionName"),"author":p.get("artistName"),"feed":f}
    try:
      x=T(f);eps=re.findall(r"<item>(.*?)</item>",x,re.S);S={}
      for e in eps:
        t=re.search(r"<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>",e,re.S);u=re.search(r'<enclosure[^>]*url="([^"]+)"',e)
        if not t or not u:continue
        m=re.match(r"\s*(\d{1,3})\b",t.group(1))
        if m and 1<=int(m.group(1))<=114:S.setdefault(int(m.group(1)),[t.group(1).strip()[:40],u.group(1)])
      it["n_eps"]=len(eps);it["surahs"]=S
    except Exception as e:it["err"]=str(e)
    L.append(it)
  o["pod"][n]=L
json.dump(o,open("disc2.json","w"),ensure_ascii=False,indent=1)

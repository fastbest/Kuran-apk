import json,urllib.request,urllib.parse,re,concurrent.futures as cf
H={"User-Agent":"Mozilla/5.0 (X11; Linux x86_64) Chrome/131"}
def T(u,t=60):return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=t).read().decode("utf-8","ignore")
def J(u):return json.loads(T(u))
N={"Omar Hisham":["Omar Hisham","عمر هشام"],"Abdulrahman Mossad":["Mossad","Mosaad","عبدالرحمن مسعد","عبد الرحمن مسعد"],"Salim Bahanan":["Bahanan","باهنان"],
"Ahmed Khedr":["Ahmed Khedr","أحمد خضر"],"Sherif Mostafa":["Sherif Mostafa","شريف مصطفى"],"Egzon Ibrahimi":["Egzon"],"Mahmoud Shahat":["Shahat Anwar","الشحات أنور","محمود الشحات"],
"Muhammad Al Kurdi":["محمد الكردي"],"Abdullah Humaid":["عبدالله حميد"],"Islam Sobhi":["Islam Sobhi","إسلام صبحي"],"Hazza Balushi":["Hazza","هزاع البلوشي"]}
o={"ia":{},"sq":{}}
def nums(files):
  S={}
  for f in files:
    n=f.get("name","")
    if not n.lower().endswith(".mp3"):continue
    b=n.rsplit("/",1)[-1];m=re.match(r"^\D{0,12}?(\d{1,3})\D",b)
    if m and 1<=int(m.group(1))<=114:S.setdefault(int(m.group(1)),n)
  return S
for k,qs in N.items():
  R={}
  for q in qs:
    try:
      u="https://archive.org/advancedsearch.php?"+urllib.parse.urlencode({"q":'"%s" AND mediatype:audio'%q,"fl[]":"identifier","rows":40,"output":"json"})
      for d in J(u)["response"]["docs"]:R[d["identifier"]]=1
    except Exception as e:o["ia"].setdefault(k+"_err",str(e))
  L=[]
  def chk(i):
    try:
      m=J("https://archive.org/metadata/"+urllib.parse.quote(i));S=nums(m.get("files",[]))
      return {"id":i,"title":str(m.get("metadata",{}).get("title"))[:80],"n":len(S),"ex":list(S.values())[:2]}
    except Exception as e:return {"id":i,"err":str(e)}
  with cf.ThreadPoolExecutor(8) as ex:L=list(ex.map(chk,list(R)[:40]))
  o["ia"][k]=sorted(L,key=lambda x:-x.get("n",0))[:8]
# surahquran: Omar-Hisham english pages + sheikh-47
def sq(u):
  try:
    h=T(u,30);m=re.findall(r'(https?://[^"\'\s]+\.mp3)',h);return m[0] if m else None
  except Exception as e:return None
for nm,pat in [("Omar Hisham","https://surahquran.com/English/Omar-Hisham/%d.html"),("Alshahat Anwar","https://surahquran.com/sheikh-47-sora-%d-mp3-en.html")]:
  with cf.ThreadPoolExecutor(10) as ex:r=list(ex.map(lambda s:sq(pat%s),range(1,115)))
  o["sq"][nm]={str(i+1):x for i,x in enumerate(r) if x}
# surahquran reciter index (all sheikhs)
try:
  h=T("https://surahquran.com/quran-mp3-en.html");o["sq_list"]=sorted(set(re.findall(r'href="(?:https://surahquran.com/)?(sheikh-qari-english-\d+\.html)"[^>]*>([^<]{2,60})<',h)))
except Exception as e:o["sq_list_err"]=str(e)
json.dump(o,open("disc3.json","w"),ensure_ascii=False,indent=1)

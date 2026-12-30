import json,urllib.request,urllib.parse,re
H={"User-Agent":"Mozilla/5.0"}
def J(u):return json.loads(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read())
I=["al-arabi","20230826_20230826_0314","20230818_20230818_1430","20240226_20240226_2202","20240513_20240513_1141","20231118_20231118_1931","Sherif-Mostafa","Shahat_Anwar_uP_bY_mUSLEm","ShaykhShahatMuhammadAnwar","Mahmoud-Shahat-Anwar","oiy1o433_gmoail_ooooooooooooooooo","omaooooooooooooooooooil_002_201904","RazkarMohammedAlkurdi","egzon-ebrahimi","salim-bahanan","islam-sobhi_202405"]
o={}
for i in I:
  try:
    m=J("https://archive.org/metadata/"+i);md=m.get("metadata",{})
    F=[{"n":f["name"],"s":int(f.get("size",0)),"l":f.get("length"),"t":f.get("title")} for f in m.get("files",[]) if f["name"].lower().endswith(".mp3")]
    S={}
    for f in F:
      b=f["n"].rsplit("/",1)[-1];x=re.match(r"^\D{0,12}?(\d{1,3})\D",b)
      if x and 1<=int(x.group(1))<=114 and int(x.group(1)) not in S:S[int(x.group(1))]=f
    o[i]={"title":md.get("title"),"creator":md.get("creator"),"desc":str(md.get("description"))[:300],"server":m.get("server"),"dir":m.get("dir"),"nmp3":len(F),"miss":[s for s in range(1,115) if s not in S],
      "ex":[S[k] for k in sorted(S)[:3]]+([S[2]] if 2 in S else []),"len2":S.get(2,{}).get("l"),"len1":S.get(1,{}).get("l")}
  except Exception as e:o[i]={"err":str(e)}
json.dump(o,open("disc4.json","w"),ensure_ascii=False,indent=1)

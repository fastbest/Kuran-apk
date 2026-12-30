import json,urllib.request
m=json.loads(urllib.request.urlopen(urllib.request.Request("https://archive.org/metadata/al-arabi",headers={"User-Agent":"Mozilla/5.0"}),timeout=90).read())
json.dump([[f["name"],f.get("length"),f.get("format")] for f in m["files"] if f["name"].lower().endswith(".mp3")],open("disc5.json","w"),ensure_ascii=False,indent=0)

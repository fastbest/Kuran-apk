import json,gzip,sys,statistics
o=json.load(open(sys.argv[1]));R=json.loads(gzip.open(sys.argv[2]).read());e=[]
for k,g in o.items():
  r=R.get(k)
  if not r:continue
  rs={}
  for y in range(0,len(r),4):
    for j in range(r[y],r[y+1]):rs.setdefault(j,r[y+2])
  seen=set()
  for x in range(0,len(g),4):
    j=g[x]
    if j in seen or j not in rs:continue
    seen.add(j);e.append(abs(g[x+2]-rs[j]))
e.sort();print('EVAL N',len(e),'median',round(statistics.median(e)),'<200ms %',round(sum(x<200 for x in e)/len(e)*100,1),'<500 %',round(sum(x<500 for x in e)/len(e)*100,1))

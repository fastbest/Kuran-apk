import json,gzip,sys,statistics
o=json.load(open(sys.argv[1]));R=json.loads(gzip.open(sys.argv[2]).read());e=[];sg=[];e0=[]
for k,g in o.items():
  if k=='~s' or not R.get(k) or not g:continue
  v=R[k]
  if max(v[i+1] for i in range(0,len(v),4))!=max(g[i+1] for i in range(0,len(g),4)):continue
  rs={}
  for y in range(0,len(v),4):
    for j in range(v[y],v[y+1]):rs.setdefault(j,v[y+2])
  seen=set()
  for x in range(0,len(g),4):
    j=g[x]
    if j in seen or j not in rs:continue
    seen.add(j);d=g[x+2]-rs[j];e.append(abs(d));sg.append(d)
    if j==0:e0.append(abs(d))
n=len(e);print('EV2',sys.argv[3],'N',n,'med',round(statistics.median(e)),'signed',round(statistics.median(sg)),'<100',round(sum(x<100 for x in e)/n*100,1),'<200',round(sum(x<200 for x in e)/n*100,1),'<500',round(sum(x<500 for x in e)/n*100,1),'ilk<200',round(sum(x<200 for x in e0)/len(e0)*100,1))

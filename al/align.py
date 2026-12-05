import unicodedata
MK=lambda x:all(unicodedata.category(c) in('Mn','Mc','Me','Po','So') or 0x6D6<=ord(c)<=0x6ED for c in x)
import json,gzip,os,sys,subprocess,statistics,time,torch
from ctc_forced_aligner import load_audio,load_alignment_model,generate_emissions,preprocess_text,get_alignments,get_spans,postprocess_results
Q=json.load(open('al/q.json',encoding='utf-8'));REF=json.loads(gzip.open('al/ref.bin').read())
dev="cuda" if torch.cuda.is_available() else "cpu"
model,tok=load_alignment_model(dev,dtype=torch.float32)
SUR=[int(x) for x in sys.argv[1].split(',')]
errs=[];aerr=[];out={};ER=[]
for s in SUR:
  n=len(Q[s-1]);os.makedirs('w',exist_ok=True)
  files=[];
  for a in range(1,n+1):
    f='w/%03d%03d.mp3'%(s,a)
    if not os.path.exists(f):subprocess.run(['curl','-s','-o',f,'https://everyayah.com/data/Alafasy_128kbps/%03d%03d.mp3'%(s,a)])
    files.append(f)
  # her ayeti wav'a cevir, sureleri al, birlestir
  offs=[];t=0.0;lst=open('w/l.txt','w')
  for f in files:
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip());offs.append(t);t+=d;lst.write("file '%s'\n"%os.path.abspath(f))
  lst.close();subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i','w/l.txt','-ar','16000','-ac','1','w/s.wav'])
  t0=time.time()
  audio=load_audio('w/s.wav',model.dtype,model.device)
  em,stride=generate_emissions(model,audio,batch_size=4)
  words=[];vi=[]
  for a in range(n):
    ws=[x for x in Q[s-1][a].split(' ') if not MK(x)];words+=ws;vi+=[(a,j) for j in range(len(ws))]
  text=' '.join(words)
  ts,txs=preprocess_text(text,romanize=True,language="ara")
  seg,sc,blank=get_alignments(em,ts,tok);sp=get_spans(ts,seg,blank);wt=postprocess_results(txs,sp,stride,sc)
  print('surah',s,'words',len(words),'aligned',len(wt),'secs',round(time.time()-t0,1),flush=True)
  for k,w in enumerate(wt):
    a,j=vi[k];key='%d:%d'%(s,a+1);st=(w['start']-offs[a])*1000
    r=REF.get(key);
    if r:
      for x in range(0,len(r),4):
        if r[x]<=j<r[x+1]:
          errs.append(abs(st-r[x+2]));ER.append((key,j,round(st-r[x+2]),round((w['end']-offs[a])*1000-r[x+3]),len(ws)));break
    out.setdefault(key,[]).append([j,round(w['start']*1000),round(w['end']*1000)])
e=sorted(errs);print('N',len(e),'median ms',round(statistics.median(e)),'p90',round(e[int(len(e)*.9)]),'<100ms %',round(sum(x<100 for x in e)/len(e)*100,1),'<200ms %',round(sum(x<200 for x in e)/len(e)*100,1),'<500 %',round(sum(x<500 for x in e)/len(e)*100,1))

big=[x for x in ER if abs(x[2])>500]
print('big',len(big),'first-word',sum(1 for x in big if x[1]==0),'last-word',sum(1 for x in big if x[1]==x[4]-1))
print('signed median',statistics.median([x[2] for x in ER]),'end err median',statistics.median([abs(x[3]) for x in ER]))
for x in big[:40]:print(x)

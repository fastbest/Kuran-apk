# Tam sure ses dosyalarindan ayet sinirlari + kelime zamanlari
# kullanim: python3 al/full.py <taban_url/> <sureler: 1,2,3 veya 1-114> <cikti_klasoru> [ref.bin]
import unicodedata,json,gzip,os,sys,subprocess,statistics,time,torch
from ctc_forced_aligner import load_audio,load_alignment_model,generate_emissions,preprocess_text,get_alignments,get_spans,postprocess_results
MK=lambda x:all(unicodedata.category(c) in('Mn','Mc','Me','Po','So') or 0x6D6<=ord(c)<=0x6ED for c in x)
Q=json.load(open('al/q.json',encoding='utf-8'))
BASE,SS,OUT=sys.argv[1],sys.argv[2],sys.argv[3];REF=json.loads(gzip.open(sys.argv[4]).read()) if len(sys.argv)>4 else None
SUR=[];[SUR.extend(range(int(p.split('-')[0]),int(p.split('-')[-1])+1)) for p in SS.split(',')]
os.makedirs(OUT,exist_ok=True);os.makedirs('w',exist_ok=True)
dev="cuda" if torch.cuda.is_available() else "cpu"
model,tok=load_alignment_model(dev,dtype=torch.float32)
BSM=[x for x in Q[0][0].split(' ') if not MK(x)]
errs=[]
for s in SUR:
  t0=time.time();f='w/%03d.mp3'%s
  r=subprocess.run(['curl','-sfL','--retry','4','-o',f,BASE+'%03d.mp3'%s])
  if r.returncode:print('INDIRILEMEDI',s,flush=True);continue
  subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-ar','16000','-ac','1','w/s.wav'])
  audio=load_audio('w/s.wav',model.dtype,model.device)
  em,stride=generate_emissions(model,audio,batch_size=4)
  words=[];vi=[]
  if s not in(1,9):words+=BSM;vi+=[(-1,j) for j in range(len(BSM))]
  for a in range(len(Q[s-1])):
    ws=[x for x in Q[s-1][a].split(' ') if not MK(x)];words+=ws;vi+=[(a,j) for j in range(len(ws))]
  ts,txs=preprocess_text(' '.join(words),romanize=True,language="ara",star_frequency="edges")
  seg,sc,blank=get_alignments(em,ts,tok);sp=get_spans(ts,seg,blank);wt=postprocess_results(txs,sp,stride,sc)
  wt=[w for w in wt if w['text']!='<star>']
  if len(wt)!=len(words):print('UYUSMAZLIK',s,len(wt),len(words),flush=True);continue
  out={};ay=[]
  for k,w in enumerate(wt):
    a,j=vi[k];key='%d:%d'%(s,a+1) if a>=0 else '%d:0'%s
    out.setdefault(key,[]).extend([j,j+1,round(w['start']*1000),round(w['end']*1000)])
  for a in range(len(Q[s-1])):
    sg=out['%d:%d'%(s,a+1)];ay.append([sg[2],sg[-1]])
  # ayet sinirlari: bir sonraki ayetin basina kadar uzat (sessizlik dahil)
  for a in range(len(ay)-1):ay[a][1]=ay[a+1][0]
  json.dump({'ay':ay,'w':out},open('%s/%03d.json'%(OUT,s),'w'),separators=(',',':'))
  print('sure',s,'kelime',len(words),'sn',round(time.time()-t0,1),'sure_uzunluk',round(len(audio)/16000),flush=True)
  if REF:
    for a in range(len(Q[s-1])):
      key='%d:%d'%(s,a+1);r=REF.get(key);g=out[key]
      if not r:continue
      for x in range(0,len(g),4):
        for y in range(0,len(r),4):
          if r[y]<=g[x]<r[y+1]:errs.append(abs((g[x+2]-g[2])-(r[y+2]-r[2])));break
if errs:
  e=sorted(errs);print('N',len(e),'median',round(statistics.median(e)),'p90',round(e[int(len(e)*.9)]),'<200ms %',round(sum(x<200 for x in e)/len(e)*100,1),'<500 %',round(sum(x<500 for x in e)/len(e)*100,1))

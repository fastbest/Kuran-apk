# Ayet ayet ses dosyalari (everyayah) icin kelime zamanlari - uygulamanin timings formati
# kullanim: python3 al/ayah.py <everyayah_klasoru> <sureler: 1-3,5> <cikti.json>
import unicodedata,json,os,sys,subprocess,time,torch
from ctc_forced_aligner import load_audio,load_alignment_model,generate_emissions,preprocess_text,get_alignments,get_spans,postprocess_results
MK=lambda x:all(unicodedata.category(c) in('Mn','Mc','Me','Po','So') or 0x6D6<=ord(c)<=0x6ED for c in x)
Q=json.load(open('al/q.json',encoding='utf-8'))
DIR,SS,OUT=sys.argv[1],sys.argv[2],sys.argv[3]
SUR=[];[SUR.extend(range(int(p.split('-')[0]),int(p.split('-')[-1])+1)) for p in SS.split(',')]
model,tok=load_alignment_model("cpu",dtype=torch.float32)
out={};os.makedirs('w',exist_ok=True)
def dur(f):return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip())
for s in SUR:
  t0=time.time();n=len(Q[s-1]);files=[]
  for a in range(1,n+1):
    f='w/%03d%03d.mp3'%(s,a)
    for k in range(6):
      if subprocess.run(['curl','-sfL','--retry','5','--retry-all-errors','-o',f,'https://everyayah.com/data/%s/%03d%03d.mp3'%(DIR,s,a)]).returncode==0 and os.path.getsize(f)>500:break
      time.sleep(10*(k+1))
    files.append(f)
  if not all(os.path.exists(f) for f in files):print('INDIRILEMEDI',s,flush=True);continue
  # her ayet ayri wav -> birlestir (ofsetler kesin olsun diye once wav'a cevir)
  offs=[];t=0.0;lst=open('w/l.txt','w')
  for k,f in enumerate(files):
    wv='w/a%03d.wav'%(k+1);subprocess.run(['ffmpeg','-y','-v','error','-i',f,'-ar','16000','-ac','1',wv])
    offs.append(t);t+=dur(wv);lst.write("file '%s'\n"%os.path.abspath(wv))
  lst.close();subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i','w/l.txt','-c','copy','w/s.wav'])
  audio=load_audio('w/s.wav',model.dtype,model.device)
  em,stride=generate_emissions(model,audio,batch_size=4)
  words=[];vi=[]
  for a in range(n):
    ws=[x for x in Q[s-1][a].split(' ') if not MK(x)];words+=ws;vi+=[(a,j) for j in range(len(ws))]
  ts,txs=preprocess_text(' '.join(words),romanize=True,language="ara",star_frequency="edges")
  seg,sc,blank=get_alignments(em,ts,tok);sp=get_spans(ts,seg,blank);wt=[w for w in postprocess_results(txs,sp,stride,sc) if w['text']!='<star>']
  if len(wt)!=len(words):print('UYUSMAZLIK',s,len(wt),len(words),flush=True);continue
  for k,w in enumerate(wt):
    a,j=vi[k];o=offs[a];e=(offs[a+1] if a+1<n else t)-o
    st=max(0,round((w['start']-o)*1000));en=min(round(e*1000),max(st+1,round((w['end']-o)*1000)))
    out.setdefault('%d:%d'%(s,a+1),[]).extend([j,j+1,st,en])
  for f in os.listdir('w'):os.remove('w/'+f)
  json.dump(out,open(OUT,'w'),separators=(',',':'))
  print('sure',s,'ayet',n,'kelime',len(words),'sn',round(time.time()-t0),flush=True)
json.dump(out,open(OUT,'w'),separators=(',',':'))

import sys, json, subprocess, numpy as np, soundfile as sf
sys.path.insert(0,'/tmp/film')
from tts import V; from lines import L
SR=48000
W={'N':('tom-medium',0,1.0,1.0),'J':('tom-medium',0,.98,1.07),'C':('siwis-medium',0,1.08,1.03),'P':('gilles-low',0,1.0,1.0),'M':('upmc-medium',0,1.0,.93)}
vs={}; tl=[]; t=0
np.random.seed(7)
import random; random.seed(7)
for i,(sc,v,fr,say,pause,en) in enumerate(L):
    e=dict(i=i,scene=sc,who=v,start=round(t,3),fr=fr,en=en)
    if v!='_':
        name,sid,ln,pitch=W[v]; vs.setdefault(name,V(name))
        y,sr=vs[name](say or fr,sid,ln)
        k=np.where(np.abs(y)>.012)[0]; y=y[max(0,k[0]-int(.03*sr)):k[-1]+int(.09*sr)]
        sf.write('/tmp/film/a/r.wav',y,sr)
        # hauteur modifiée sans changer la durée, puis voix un peu réchauffée
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/film/a/r.wav','-af',f'asetrate={int(sr*pitch)},aresample={SR},atempo={1/pitch:.4f},highpass=f=75,equalizer=f=3000:t=q:w=1:g=2,acompressor=threshold=-20dB:ratio=3:attack=6:release=120,loudnorm=I=-17:TP=-2:LRA=7,aresample={SR}','-ac','1',f'/tmp/film/a/{i:02d}.wav'],check=True)
        z,_=sf.read(f'/tmp/film/a/{i:02d}.wav'); e['dur']=round(len(z)/SR,3)
        n=SR//25; env=[float(np.sqrt((z[j:j+n]**2).mean())) for j in range(0,len(z),n)]; m=max(env); e['env']=[round(min(1,x/m*1.3),2) for x in env]
        t+=e['dur']
    t+=pause; e['end']=round(t,3); tl.append(e)
json.dump(tl,open('/tmp/film/tl.json','w'),ensure_ascii=False)
print('durée totale',round(t,1))
s=None
for e in tl:
    if e['scene']!=s: s=e['scene']; print(s,e['start'],end=' | ')

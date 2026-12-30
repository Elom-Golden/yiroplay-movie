import json, numpy as np, soundfile as sf
from scipy.signal import butter, lfilter, fftconvolve
SR=48000; tl=json.load(open('tl.json')); D=tl[-1]['end']; N=int(D*SR); rng=np.random.default_rng(3)
seg=[]
for e in tl:
    if seg and seg[-1][0]==e['scene']: seg[-1][2]=e['end']
    else: seg.append([e['scene'],e['start'],e['end']])
at={}
for s,a,b in seg: at.setdefault(s,(a,b))
st={e['i']:e['start'] for e in tl}
mus=np.zeros((N+SR*4,2)); fx=np.zeros((N+SR*4,2)); vo=np.zeros(N+SR*4)
f=lambda m:440*2**((m-69)/12)
def put(b,t,y,g=1,pan=0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    y=y[:len(b)-i]; b[i:i+len(y),0]+=y*g*(1-max(0,pan)); b[i:i+len(y),1]+=y*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*SR))/SR
def kal(m,d=1.6): t=T(d);h=f(m); return (np.sin(2*np.pi*h*t)*np.exp(-t*3.2)+.35*np.sin(2*np.pi*h*2.76*t)*np.exp(-t*11)+.18*np.sin(2*np.pi*h*5.4*t)*np.exp(-t*22))*np.minimum(1,t*600)
def bass(m,d=.5): t=T(d);return np.tanh(1.6*np.sin(2*np.pi*f(m)*t))*np.exp(-t*4)*np.minimum(1,t*300)*np.minimum(1,(d-t)*60)
def pad(ms,d): 
    t=T(d);y=sum(np.sin(2*np.pi*f(m)*t*(1+k))+.4*np.sin(4*np.pi*f(m)*t) for m in ms for k in(-.002,.002)); return y/len(ms)/2*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6).clip(0)
def shk(d=.07): t=T(d);y=rng.normal(size=len(t));y=np.diff(y,prepend=0);return y*np.exp(-t*60)*.5
def tom(h=110,d=.45): t=T(d);return np.sin(2*np.pi*(h*t+h*.35/14*(1-np.exp(-14*t))*2))*np.exp(-t*8)
def flute(m,d): 
    t=T(d);v=.012*np.sin(2*np.pi*5.2*t)*np.minimum(1,t*2);ph=2*np.pi*f(m)*(t+np.cumsum(v)/SR);n=lfilter(*butter(2,[f(m)*.9/SR*2,f(m)*2.2/SR*2],'band'),rng.normal(size=len(t)))
    return (np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph)+.12*n)*np.minimum(1,t/.07)*np.minimum(1,(d-t)/.12).clip(0)
# boucle façon highlife, do majeur, 104 à la noire
B=60/104; CH=[(48,[60,64,67]),(53,[60,65,69]),(55,[59,62,67]),(48,[60,64,67]),(45,[60,64,69]),(53,[60,65,69]),(55,[59,62,67]),(55,[62,65,71])]
RIFF=[72,None,76,79,None,76,81,79, 77,None,76,72,None,69,72,None, 74,79,None,83,81,None,79,74, 76,None,72,67,69,72,None,None]
quiet={'choc','cahier','flute','popcorn','ancetres','nom2'}
def lvl(t):
    for s,a,b in seg:
        if a<=t<b: return s
    return 'fin'
t=.3;bar=0
while t<D-3.5:
    s=lvl(t+.05); full=s in('titre','rang','salut','remplit','retour','fin','reve','td','porte','cour'); 
    if s not in quiet:
        b,ch=CH[bar%8]
        put(mus,t,pad([x-12 if s in('visage','bonsoir','frigo') else x for x in ch],B*4.2),.075)
        for k in range(8):
            tt=t+k*B/2+(.018 if k%2 else 0)
            if lvl(tt) in quiet: continue
            n=RIFF[(bar*8+k)%32]
            if n: put(mus,tt,kal(n),.12 if full else .075,.35*np.sin(k))
            if full: put(mus,tt,shk(),.05 if k%2 else .03,-.3)
            if k%3==0 or not full and k%4==0: put(mus,tt,kal(ch[k%3],1),.07,-.3)
        if full or s in('rire','nom','bic','assise','maison'):
            for k in(0,1.5,2.5): put(mus,t+k*B,bass(b-12 if b>52 else b),.17)
            put(mus,t,tom(85),.16);put(mus,t+2*B,tom(120),.10)
    t+=4*B;bar+=1
# scènes à part
a,b=at['flute']
for k,(m,d) in enumerate([(79,.7),(81,.35),(84,1.05),(83,.35),(81,.7),(79,1.4),(76,.6)]): put(mus,a+.1+sum(x[1] for x in[(0,.7),(0,.35),(0,1.05),(0,.35),(0,.7),(0,1.4),(0,.6)][:k]),flute(m,d+.1),.13)
rain=lfilter(*butter(2,[900/SR*2,7000/SR*2],'band'),rng.normal(size=int((b-a)*SR)));rain*=np.minimum(1,T(b-a)[:len(rain)]/.4)*np.minimum(1,(b-a-T(b-a)[:len(rain)])/.4);put(fx,a,rain,.05)
a,b=at['ancetres']; k=0
while a+k*.24<b-.2:
    if k%8 in(0,3,4,6): put(mus,a+k*.24,tom([72,95,72,72,110,72,130,72][k%8],.7),.36)
    k+=1
put(mus,a,pad([36,43,48],b-a),.10)
a,b=at['nom2']; put(mus,a,pad([57,60,64,67],b-a),.13)
for k in range(int((b-a)/.3)): put(mus,a+k*.3,kal([81,84,88,91][k%4]),.05)
# bruitages
bell=lambda m,d=2:kal(m,d)
a,_=at['choc']; tt=T(1.1); z=np.sign(np.sin(2*np.pi*62*tt))*rng.normal(size=len(tt))*np.exp(-tt*3)*(rng.random(len(tt)//600+1).repeat(600)[:len(tt)]>.35); put(fx,a,lfilter(*butter(2,[500/SR*2,8000/SR*2],'band'),z),.32); put(fx,a,tom(55,1.2),.7)
a,_=at['cerveau']
for k in range(6): put(fx,a+.1+k*.35,np.sin(2*np.pi*(720 if k%2 else 560)*T(.3))*np.minimum(1,T(.3)*80)*np.minimum(1,(.3-T(.3))*40),.05)
a,_=at['cahier']; d=3.4;tt=T(d);j=lfilter(*butter(2,[180/SR*2,1500/SR*2],'band'),rng.normal(size=len(tt)));put(fx,a+2.1,j*np.sin(np.pi*tt/d)**1.5,.28); 
for k in(0,.12): sq=T(.22);put(fx,a+5.05+k,np.sin(2*np.pi*(1500-900*sq)*sq)*np.exp(-sq*14),.10)
for k,m in enumerate((84,88,91,96)): put(fx,st[16]+.1+k*.11,bell(m),.10)
for k,m in enumerate((72,76,79,84,88,91)): put(fx,at['visage'][0]+k*.07,bell(m,2.4),.09)
a,b=at['popcorn']
import random as R; R.seed(1)
def rnd(n): x=np.sin(n*127.1+3.7)*43758.5453; return x-np.floor(x)
for i in range(34):
    p=T(.06); put(fx,a+rnd(i)*3.2,np.sin(2*np.pi*(700+rnd(i+4)*900)*p)*np.exp(-p*90)+rng.normal(size=len(p))*.3*np.exp(-p*160),.20,rnd(i+5)*1.2-.6)
for s in('assise','popcorn'):
    a,b=at[s];k=0
    while a+k*.37<b-.2: put(fx,a+k*.37,tom(58,.25),.38 if k%2==0 else .22);k+=1
a,_=at['rire']
for k in range(9):
    pass
for k,m in enumerate((76,72,69,64,60)): q=T(.2);put(fx,a+5+k*.2,np.sign(np.sin(2*np.pi*f(m)*q))*np.exp(-q*5),.07)
for i in(37,): put(fx,st[i],bell(79,.5),.10);put(fx,st[i]+.1,bell(84,.6),.10)
for dt,ln in((2.4,2),): put(fx,st[ln]+dt,bell(84),.10);put(fx,st[ln]+dt+.09,bell(91),.09)
a,_=at['reve']
for q,m in((1.6,72),(2.9,76),(4.2,79),(6.4,84)): put(fx,a+q,bell(m),.13)
for q in(4.6,4.85): w=T(.13);put(fx,a+q+.1,np.tanh(4*np.sin(2*np.pi*(520*w-900*w*w)))*np.exp(-w*16),.09)
for q in(0,1.35,2.6): put(fx,st[40]+q,tom(80,.4),.22);put(fx,st[40]+q,bell(76+int(q*3)),.08)
# voix
for e in tl:
    if e['who']!='_': y,_=sf.read(f"a/{e['i']:02d}.wav"); i=int(e['start']*SR); vo[i:i+len(y)]+=y
# légère salle pour les répliques, musique qui s'efface sous la voix
ir=rng.normal(size=int(.35*SR))*np.exp(-T(.35)[:int(.35*SR)]*16); ir/=np.sqrt((ir**2).sum()); rv=fftconvolve(vo,ir)[:len(vo)]*.05
env=lfilter([1-np.exp(-1/(.12*SR))],[1,-np.exp(-1/(.12*SR))],np.abs(vo)); duck=1-.55*np.clip(env/.03,0,1)
ir2=rng.normal(size=int(1.2*SR))*np.exp(-np.arange(int(1.2*SR))/SR*4.5); ir2/=np.sqrt((ir2**2).sum())
mus=np.stack([mus[:,c]+.18*fftconvolve(mus[:,c],ir2)[:len(mus)] for c in(0,1)],1)
g=.62; out=(mus*g*duck[:,None]+fx*.8*(.55+.45*duck[:,None])+(vo+rv)[:,None])[:N]
fade=np.minimum(1,(D-np.arange(N)/SR)/2.2)[:,None]; out*=fade
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
v=np.abs(vo[:N])>.01; print('voix',r(vo[:N][v]),'musique+bruits sous la voix',r((out-(vo+rv)[:N,None]*fade)[v]),'crête',np.abs(out).max())
sf.write('mix.wav',np.tanh(out*.95)/np.tanh(.95) if np.abs(out).max()>1 else out,SR)

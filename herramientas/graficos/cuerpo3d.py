import json,gzip,re,numpy as np
D='/tmp/mh/an/anny/data/mpfb2/'
V=[];F=[];grp={};g=None
for l in open(D+'3dobjs/base.obj'):
    if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[:2]=='g ':g=l.split()[1]
    elif l[:2]=='f ':
        f=[int(t.split('/')[0])-1 for t in l.split()[1:]];grp.setdefault(g,[]).append(f)
V=np.array(V)
def tgt(n,k):
    for l in gzip.open(D+'targets/'+n+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#':V[int(p[0])]+=k*np.array([float(x) for x in p[1:]])
for e in('african','asian','caucasian'):tgt(f'macrodetails/{e}-male-young',1/3)
tgt('macrodetails/universal-male-young-maxmuscle-averageweight',.85)
tgt('macrodetails/universal-male-young-averagemuscle-averageweight',.15)
print(sorted(k for k in grp if not k.startswith('joint'))[:20])
cube=lambda n:V[sorted({i for f in grp[n] for i in f})].mean(0)
ids=sorted({i for f in grp['body'] for i in f})
for e in('helper-l-eye','helper-r-eye'):
    ids+=sorted({i for f in grp[e] for i in f})
faces=[f for n in('body','helper-l-eye','helper-r-eye') for f in grp[n]]
J={k:cube('joint-'+n) for k,n in dict(pel='pelvis',sp='spine-3',ch='spine-2',nk='neck',hd='head',hipL='l-upper-leg',kneeL='l-knee',ankL='l-ankle',shL='l-shoulder',elL='l-elbow',wrL='l-hand',clL='l-clavicle',hipR='r-upper-leg',kneeR='r-knee',ankR='r-ankle',shR='r-shoulder',elR='r-elbow',wrR='r-hand',clR='r-clavicle').items()}
# game_engine heads
rig=json.load(open(D+'rigs/standard/rig.game_engine.json'));rig=rig.get('bones',rig)
def head(b,e='head'):
    h=rig[b][e]
    if h['strategy']=='CUBE':return cube(h['cube_name'])
    if h['strategy']=='MEAN':return V[h['vertex_indices']].mean(0)
    return V[h['vertex_index']]
for b in('pelvis','spine_01','spine_02','spine_03','neck_01','head','clavicle_l','thigh_l','calf_l','foot_l','ball_l','upperarm_l','lowerarm_l','hand_l'):print(b,head(b).round(2),head(b,'tail').round(2))
P=V[ids];lo=P.min(0);hi=P.max(0);print('bbox',lo,hi)
W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
np.savez('/tmp/mh/m.npz',V=V,ids=np.array(ids),faces=np.array([f+[f[2]] if len(f)==3 else f for f in faces]))
S=.101
hc=head('head')*[0,1,1]+np.array([0,.55,-.1])
hw=np.zeros(len(V));_W=json.load(open(D+'rigs/standard/weights.game_engine.json'))['weights']
for i,x in _W['head']:hw[i]=x
for e in('helper-l-eye','helper-r-eye'):
    for f in grp[e]:
        for i in f:hw[i]=1
bd=np.array(ids);hv=bd[hw[bd]>.25];dd=V[hv]-hc;rr=np.linalg.norm(dd,axis=1);u=dd/rr[:,None]
def Y(u):
    x,y,z=u.T;c=[x**a*y**b*z**k for t in range(5) for a in range(t+1) for b in range(t+1-a) for k in[t-a-b] if a%2==0];return np.stack(c,1)
k=np.ones(len(hv))
ear=abs(u[:,0])>.93
for _ in range(8):
    co=np.linalg.lstsq(np.vstack([Y(u)*k[:,None],.05*np.eye(Y(u).shape[1])]),np.r_[rr*k,np.zeros(Y(u).shape[1])],rcond=None)[0];fit=Y(u)@co;k=np.where(rr<fit*.93,.02,1)*np.where(ear,.3,1)
m=np.clip((hw[hv]-.55)/.4,0,1);cs=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1));cara=cs(u[:,2],-.15,.35)*(1-cs(u[:,1],.5,.8));new=np.where((rr<fit*.88)&(cara>.05),fit*.9,fit+(rr-fit)*(1-cara*.95));V[hv]=hc+u*(rr*(1-m)+new*m)[:,None]
Jn={}
for s,S_ in(('L','l'),('R','r')):
    Jn['cl'+s]=head('clavicle_'+S_);Jn['s'+s]=head('upperarm_'+S_);Jn['e'+s]=head('lowerarm_'+S_);Jn['w'+s]=head('hand_'+S_)
    Jn['h'+s]=head('thigh_'+S_);Jn['k'+s]=head('calf_'+S_);Jn['a'+s]=head('foot_'+S_);Jn['t'+s]=head('ball_'+S_)
Jn['root']=(Jn['hL']+Jn['hR'])/2;Jn['spine']=head('spine_02')*[0,1,1]+[0,-.45,0];Jn['chest']=head('spine_03')+[0,.45,0];Jn['neck']=head('neck_01');Jn['head']=head('head')
def nz(v):return v/np.linalg.norm(v)
def frame(d,n): # filas: a (X,Y,Z) canónico; d -> -Y, n -> -X
    y=-nz(d);x=-nz(n-np.dot(n,y)*y);z=np.cross(x,y);return np.array([x,y,z])
def minrot(a,b):
    a,b=nz(a),nz(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
A={k:np.eye(3) for k in('root','spine','chest','neck','head','clL','clR','aL','aR')}
C={k:Jn[k].copy() for k in A if k[0]!='a'}
for s in'LR':
    u=Jn['e'+s]-Jn['s'+s];f=Jn['w'+s]-Jn['e'+s];n=np.cross(u,f)
    A['s'+s]=frame(u,n);A['e'+s]=frame(f,n);A['w'+s]=A['e'+s]
    t=Jn['k'+s]-Jn['h'+s];c=Jn['a'+s]-Jn['k'+s]
    A['h'+s]=minrot(t,np.array([0,-1,0]));A['k'+s]=minrot(c,np.array([0,-1,0]))
    L=np.linalg.norm
    C['s'+s]=Jn['s'+s];C['e'+s]=C['s'+s]-[0,L(u),0];C['w'+s]=C['e'+s]-[0,L(f),0]
    C['h'+s]=Jn['h'+s];C['k'+s]=C['h'+s]-[0,L(t),0];C['a'+s]=C['k'+s]-[0,L(c),0]
BN=['root','spine','chest','neck','head','clL','clR','sL','eL','wL','hL','kL','aL','sR','eR','wR','hR','kR','aR']
HALF=['sL','eL','wL','hL','kL','aL','sR','eR','wR','hR','kR','aR']
PAR=dict(spine='root',chest='spine',neck='chest',head='neck',clL='chest',clR='chest',**{a+s:b+s for s in'LR' for a,b in(('s','cl'),('e','s'),('w','e'),('k','h'),('a','k'))},hL='root',hR='root')
ALL=BN+[h+'*' for h in HALF]+['spine*','chest*'];ix={b:i for i,b in enumerate(ALL)}
w=np.zeros((len(V),len(ALL)))
def to(b):
    if b in('Root','pelvis'):return[('root',1)]
    if b=='spine_01':return[('root',.5),('spine',.5)]
    if b=='spine_02':return[('spine',.7),('chest',.3)]
    if b=='spine_03':return[('chest',1)]
    if b=='neck_01':return[('neck',1)]
    if b=='head':return[('head',1)]
    s=b[-1].upper();p=b[:-2]
    m=dict(clavicle='cl',upperarm='s',lowerarm='e',thigh='h',calf='k',foot='a',ball='a').get(p,'w');return[(m+s,1)]
for b,l in W.items():
    for t,k in to(b):
        for i,x in l:w[i,ix[t]]+=x*k
for e,b in(('helper-l-eye',0),('helper-r-eye',0)):
    for f in grp[e]:
        for i in f:w[i]=0;w[i,ix['head']]=1
w/=np.maximum(w.sum(1,keepdims=True),1e-9)
# suavizado de pesos sobre la malla: pliegues más parejos en hombros, cadera y rodillas
import collections
nb=collections.defaultdict(set)
for f in faces:
    for i in range(len(f)):nb[f[i]].add(f[i-1]);nb[f[i-1]].add(f[i])
nbr=[(i,list(nb[i])) for i in ids]
for _ in range(6):
    w2=w.copy()
    for i,n in nbr:w2[i]=.5*w[i]+.5*w[n].mean(0)
    w=w2
for h in HALF+['spine','chest']:
    a,b=w[:,ix[PAR[h]]],w[:,ix[h]];m=np.minimum(a,b);w[:,ix[h+'*']]+=2*m;w[:,ix[PAR[h]]]-=m;w[:,ix[h]]-=m
wi=w[ids];o=np.argsort(-wi,1)[:,:4];wv=np.take_along_axis(wi,o,1);wv/=wv.sum(1,keepdims=True)
q=np.round(wv*255).astype(int);q[:,0]+=255-q.sum(1)
from PIL import Image
Vs=V*S;can=np.zeros_like(V)
CC={b:(C[b.replace('*','')]*S,A[b.replace('*','')],Jn[b.replace('*','')]*S) for b in ALL}
for b in ALL:
    c,a,j=CC[b];can+=w[:,[ix[b]]]*((Vs-j)@a.T+c)
pa={'brL':sum(w[:,ix[b]] for b in('sL','eL','wL','sL*','eL*','wL*')),'brR':sum(w[:,ix[b]] for b in('sR','eR','wR','sR*','eR*','wR*')),'piL':sum(w[:,ix[b]] for b in('hL','kL','aL','hL*','kL*','aL*')),'piR':sum(w[:,ix[b]] for b in('hR','kR','aR','hR*','kR*','aR*'))}
pa['to']=1-sum(pa.values());bm=np.zeros(len(V),bool);bm[ids]=1
def ancho(part,yy,xs):
    m=bm&(pa[part]>.5);lo=[];hi=[]
    for q in xs:
        k=m&(abs(yy-q)<.018);v=can[k,0];lo.append(np.percentile(v,1) if k.sum()>3 else np.nan);hi.append(np.percentile(v,99) if k.sum()>3 else np.nan)
    f=lambda a:(lambda a,g:np.interp(xs,xs[g],a[g]))(np.array(a),~np.isnan(a));g=lambda a:np.convolve(np.pad(f(a),2,'edge'),np.ones(5)/5,'valid');return g(lo),g(hi)
cy=can[:,1];top=cy[ids].max();sole=C['aL'][1]*S-.0722
LT=np.array([[sole,1497],[-.761,1400],[-.3204,1030],[.0,755],[.101,665],[.2,565],[.30,495],[.40,398],[.566,290],[.63,232],[.72,178],[top,14]])
LB=np.array([[-.15,835],[.0417,690],[.312,515],[.45,390],[.566,290],[.64,246]])
uvs=[]
for fig,sg in(('frente',1),('espalda',-1)):
    al=np.array(Image.open(f'/home/user/vital-familia/public/img/cuerpo-{fig}.webp').convert('RGBA'))[:,:,3]>128;HH,WW=al.shape;mid=283.
    def corr(y):
        r=np.flatnonzero(np.diff(np.r_[0,al[int(np.clip(y,16,1494))].astype(int),0]));return[(r[i],r[i+1]) for i in range(0,len(r),2) if r[i+1]-r[i]>6]
    rows=np.arange(HH);torw=np.interp(rows,[14,200,232,250,300,350,430],[0,0,110,135,142,140,138]);bo={k:np.zeros((HH,2)) for k in('to','br','pi')}
    for y in rows:
        R_=corr(y);izq=[q for q in R_ if (q[0]+q[1])/2<mid-20];cen=[q for q in R_ if q[0]<mid<q[1]]
        if y<440:
            h=(cen[0][1]-cen[0][0])/2 if cen else 20
            bo['to'][y]=(-min(h,torw[y]) if y>225 else -h,)*2;bo['br'][y]=((cen[0][0] if cen else 75)-mid,-torw[y] if y>225 else -60)
        else:
            bo['to'][y]=((cen[0][0]-mid) if cen else -140,)*2;bo['br'][y]=(izq[0][0]-mid,izq[-1][1]-mid if y>745 and len(izq)>1 and izq[-1][1]<115 else izq[0][1]-mid) if izq else(-240,-200)
        if y<750:bo['pi'][y]=((cen[0][0]-mid) if cen and y>440 else -115,-2)
        else:
            p=[q for q in izq if q[1]>125];bo['pi'][y]=(p[-1][0]-mid,p[-1][1]-mid) if p else(-140,-80)
    xs=np.linspace(-.9,1,191);uv=np.zeros((len(V),2))
    for part,wp in pa.items():
        k={'t':'to','b':'br','p':'pi'}[part[0]];LM=LB if k=='br' else LT;iy=np.interp(cy,LM[:,0],LM[:,1]);a,b=ancho(part,cy,xs);a=np.interp(cy,xs,a);b=np.interp(cy,xs,b)
        xn=np.clip((can[:,0]-a)/np.maximum(b-a,.01),0,1);xn=.5+(xn-.5)*.86
        e0=np.interp(iy,rows,bo[k][:,0]);e1=np.interp(iy,rows,bo[k][:,1])
        if k=='to':X=-e0*(2*xn-1)
        elif part[-1]=='L':X=-e1+(e1-e0)*xn   # lado izquierdo del cuerpo: x positivo
        else:X=e0+(e1-e0)*xn
        uv+=wp[:,None]*np.stack([mid+sg*X,iy],1)
    uvs.append(np.clip(uv/[WW,HH],0,1))
UV=np.hstack(uvs)[ids]
ncz=np.zeros((len(V),3))
for f in faces:
    n=np.cross(can[f[1]]-can[f[0]],can[f[2]]-can[f[0]])
    for i in f:ncz[i]+=n
ncz/=np.maximum(np.linalg.norm(ncz,axis=1,keepdims=True),1e-9)
lado=(.5+.5*ncz[:,2])[ids]
det=np.clip(1-sum(w[:,ix[b]] for b in('head','wL','wR'))*1.0-.6*sum(w[:,ix[b]] for b in('aL','aR'))-.5*w[:,ix['neck']],0,1)[ids]
# músculos: 7 máscaras suaves
body=w.copy()
def W_(*b):return sum(body[:,ix[x]] for x in b)
x,y,z=V.T;sm=lambda v,a,b:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
nm=np.zeros_like(V)
for f in faces:
    n=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]])
    for i in f:nm[i]+=n
nm/=np.maximum(np.linalg.norm(nm,axis=1,keepdims=True),1e-9)
arm=np.clip(sum(W_('s'+s,'e'+s,'w'+s,'s'+s+'*'if 0 else 'e'+s+'*','w'+s+'*') for s in'LR'),0,1);hand=W_('wL','wR','wL*','wR*')
sh=np.minimum(np.linalg.norm(V-Jn['sL'],axis=1),np.linalg.norm(V-Jn['sR'],axis=1))
foot=W_('aL','aR','aL*','aR*')
glu=sm(-z,.15,.75)*sm(y,-.9,-.1)*(1-sm(y,1.9,2.7))*sm(-nm[:,2],-.2,.35)*(1-arm)
leg=np.clip(W_('hL','hR','kL','kR','kL*','kR*','hL*','hR*')+.0,0,1)*(1-glu)*(1-sm(y,.6,1.5))*(1-foot)
dl=(1-sm(sh,1.15,1.7))*sm(abs(x),1.35,1.9)*sm(y,4.3,4.9)
tor=(1-arm)*sm(y,.3,.9)*(1-sm(y,6.5,7.1))*(1-dl)
fr=sm(nm[:,2],-.25,.25)
pec=tor*fr*sm(y,3.95,4.35)*(1-sm(y,5.55,6.1));core=tor*fr*(1-sm(y,3.95,4.35))*sm(y,.7,1.4);esp=tor*(1-fr)*sm(y,1.5,2.3)*(1-glu)
bra=arm*(1-dl)*(1-hand*1)
M=np.stack([leg,glu,core,pec,esp,dl,bra],1)[ids]
# oclusión ambiental aproximada por curvatura, para dar profundidad entre músculos
L1=np.zeros(len(V));cur=V.copy()
for k in range(3):
    c2=cur.copy()
    for i,n in nbr:c2[i]=cur[n].mean(0)
    cur=c2
L1=((cur-V)*nm).sum(1);ao=np.clip(.5-L1*7,0,1)[ids]
re={v:i for i,v in enumerate(ids)};tr=[]
for f in faces:
    f=[re[i] for i in f];tr+=[f[0],f[1],f[2]]
    if len(f)==4:tr+=[f[0],f[2],f[3]]
P=(V[ids])*S;R=Jn['root']*S
mn,mx=P.min(0),P.max(0);pq=np.round((P-mn)/(mx-mn)*65535).astype('<u2')
n=len(ids);assert n<65536
buf=pq.tobytes()+np.array(tr,'<u2').tobytes()+np.round(UV*65535).astype('<u2').tobytes()+o.astype('u1').tobytes()+q.astype('u1').tobytes()+np.round(np.clip(M,0,1)*255).astype('u1').tobytes()+np.round(ao*255).astype('u1').tobytes()+np.round(lado*255).astype('u1').tobytes()+np.round(det*255).astype('u1').tobytes()
open('/tmp/mh/out/cuerpo3d.bin','wb').write(buf)
r5=lambda v:[round(float(a),5) for a in np.ravel(v)]
meta=dict(n=n,t=len(tr),mn=r5(mn),mx=r5(mx),bones=ALL,par=PAR,C={k:r5((v)*S) for k,v in C.items()},J={b:r5(Jn[b]*S) for b in BN},A={b:r5(A[b]) for b in BN},sole=round(float((Jn['aL'][1]-V[ids][:,1].min())*S),4),toe=r5((Jn['tL']-Jn['aL'])*S))
json.dump(meta,open('/tmp/mh/out/meta.json','w'),separators=(',',':'));print(n,len(tr)//3,len(buf),meta['sole'],meta['toe'],{k:meta['C'][k] for k in('root','spine','chest','neck','head','sL','eL','wL','hL','kL','aL')})

import numpy as np,json,re,sys,os,struct
from scipy.sparse import coo_matrix,diags
from scipy.spatial import cKDTree
D=os.environ.get('MAKEHUMAN','mh/makehuman/data/');T=D+'targets/'
V=[];VT=[];F={};FT={};g=None
for l in open('base.obj'):
    p=l.split()
    if not p:continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt':VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g':g=p[1]
    elif p[0]=='f':
        q=[a.split('/') for a in p[1:]];F.setdefault(g,[]).append([int(a[0])-1 for a in q]);FT.setdefault(g,[]).append([int(a[1])-1 for a in q])
V=np.array(V);VT=np.array(VT)
def quads(n):
    f=[x if len(x)==4 else x+[x[-1]] for x in F[n]];t=[x if len(x)==4 else x+[x[-1]] for x in FT[n]];return np.array(f),np.array(t)
def target(p):
    d=np.zeros_like(V)
    for l in open(p):
        a=l.split()
        if len(a)==4 and a[0][0]!='#':d[int(a[0])]=[float(x) for x in a[1:]]
    return d
def make(sex,age,race,mus,wt,ht):
    # age: 0 young..1 old ; mus,wt in -1..1 ; race dict ; ht -1..1
    P=V.copy();ag={'young':1-age,'old':age};mm={'averagemuscle':1-abs(mus),('maxmuscle' if mus>0 else 'minmuscle'):abs(mus)};ww={'averageweight':1-abs(wt),('maxweight' if wt>0 else 'minweight'):abs(wt)}
    for a,ka in ag.items():
        if ka<.01:continue
        for r,kr in race.items():P=P+target(T+f'macrodetails/{r}-{sex}-{a}.target')*ka*kr
        for m,km in mm.items():
            for w,kw in ww.items():
                k=ka*km*kw
                if k<.01:continue
                P=P+target(T+f'macrodetails/universal-{sex}-{a}-{m}-{w}.target')*k
                h='maxheight' if ht>0 else 'minheight'
                if abs(ht)>.01:P=P+target(T+f'macrodetails/height/{sex}-{a}-{m}-{w}-{h}.target')*k*abs(ht)
    return P
sk=json.load(open(D+'rigs/default.mhskel'));WT=json.load(open(D+'rigs/default_weights.mhw'))['weights']
BN=['hips','spine','chest','neck','head']+[a+s for s in('L','R') for a in('clav','uarm','farm','hand','thigh','shin','foot','toe')]
PAR=[-1,0,1,2,3]+[2,5,6,7,0,9,10,11]+[2,13,14,15,0,17,18,19];HEADS=dict(hips='spine05',spine='spine03',chest='spine02',neck='neck01',head='head',clav='clavicle',uarm='upperarm01',farm='lowerarm01',hand='wrist',thigh='upperleg01',shin='lowerleg01',foot='foot',toe='toe1-1')
def headof(b):
    if b in HEADS:n=HEADS[b]
    else:n=HEADS[b[:-1]]+'.'+b[-1]
    return sk['joints'][sk['bones'][n]['head']]
def cls(n):
    s='';b=n
    if n[-2:] in('.L','.R'):s=n[-1];b=n[:-2]
    m={'root':'hips','pelvis':'hips','spine05':'hips','spine04':'spine','spine03':'spine','spine02':'chest','spine01':'chest','breast':'chest','neck01':'neck','neck02':'neck','neck03':'neck'}
    if b in m:return m[b]
    for k,v in(('clavicle','clav'),('shoulder','clav'),('upperarm','uarm'),('lowerarm','farm'),('wrist','hand'),('metacarpal','hand'),('finger','hand'),('upperleg','thigh'),('lowerleg','shin'),('foot','foot'),('toe','toe')):
        if b.startswith(k):return v+s
    return 'head'
W=np.zeros((len(V),21))
for b,l in WT.items():
    i=BN.index(cls(b))
    for v,w in l:W[int(v),i]+=w
s=W.sum(1);W[s==0,4]=1;W/=W.sum(1)[:,None]
BI={b:i for i,b in enumerate(BN)}
body,bodyT=quads('body')
def graph(f):
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,3]],f[:,[3,0]]]);e=e[e[:,0]!=e[:,1]];e=np.concatenate([e,e[:,::-1]])
    A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(V),len(V))).tocsr();A.data[:]=1;d=np.asarray(A.sum(1)).ravel();d[d==0]=1;return diags(1/d)@A
def normals(P,f):
    n=np.zeros_like(P);a=np.cross(P[f[:,2]]-P[f[:,0]],P[f[:,3]]-P[f[:,1]])
    for k in range(4):np.add.at(n,f[:,k],a)
    return n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
def relax(P,f,mask,off,it,N,mn=None):
    mn=off if mn is None else np.full(len(P),mn)
    G=graph(f);C=P+N*off[:,None];m=mask
    for i in range(it):
        L=G@C;C[m]=C[m]*.45+L[m]*.55;d=((C-P)*N).sum(1);k=m&(d<mn);C[k]+=(N[k].T*(mn[k]-d[k])).T
    return C
earv=np.zeros(len(V),bool)
for sd in 'lr':m_=np.abs(target(T+f'ears/{sd}-ear-wing-incr.target')).sum(1);earv|=m_>.12*m_.max()
def sst(a,b,x):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
rng=np.random.default_rng(3);wv=rng.normal(size=(24,3))*1;wp=rng.uniform(0,6.28,24)
def noise(P,f):return sum(np.sin(P@(wv[i]*f)+wp[i]) for i in range(24))/24**.5
MATS=dict(skin=0,top=1,leg=2,hair=3,shoe=4,eye=5,sole=6,lash=7)
def variant(name,sex,age,race,mus,wt,ht,top='jacket',sleeve=1.0,hair='short',legs='trouser'):
    P=make(sex,age,race,mus,wt,ht)*.1
    J=np.array([P[headof(b)].mean(0) for b in BN]);floor=P[body.ravel()][:,1].min();P[:,1]-=floor;J[:,1]-=floor
    zc=J[0,2];P[:,2]-=zc;J[:,2]-=zc
    parts=[] # (verts, uv, faces, mat, W)
    N=normals(P,body);y=P[:,1];inb=np.zeros(len(V),bool);inb[body.ravel()]=1
    neckY=J[BI['neck'],1];waist=J[BI['spine'],1];hipY=J[BI['thighL'],1];ank=J[BI['footL'],1]
    legw=W[:,[BI[b+s] for b in('thigh','shin','foot','toe') for s in'LR']].sum(1);armw=W[:,[BI[b+s] for b in('uarm','farm') for s in'LR']].sum(1);handw=W[:,[BI['handL'],BI['handR']]].sum(1);footw=W[:,[BI[b+s] for b in('foot','toe') for s in'LR']].sum(1);hd=W[:,3]+W[:,4]
    # --- trousers
    hem=ank*.62;mt=inb&(y<waist+.015)&(y>hem-.03)&(armw+handw<.3)
    off=np.full(len(V),.007);off+=.012*sst(hipY-.12,ank,y)-.008*sst(hipY-.08,hipY,y)
    C=relax(P,body,mt,off+.008,40,N,.004)
    for s in'LR': # straight-cut leg: keep a minimum radius around the shin
        a,b=J[BI['shin'+s]],J[BI['foot'+s]];ax=(b-a);t=np.clip(((C-a)@ax)/(ax@ax),-.9,1.3);c=a+t[:,None]*ax;d=C-c;r=np.linalg.norm(d,axis=1);R=.070+.004*np.clip(t,0,1)+(.012 if wt>.4 else 0);side=(P[:,0]>0)==(a[0]>0);k=mt&side&(t>-.25)&(r<R)
        e=sst(-.25,.35,t);C[k]=c[k]+d[k]/r[k][:,None]*(r[k]+(R[k]-r[k])*e[k])[:,None]
    G=graph(body);
    for i in range(5):L=G@C;C[mt]=C[mt]*.5+L[mt]*.5
    wr=noise(P*np.array([1,2.2,1]),38)*.0022*(.4+sst(ank+.22,ank,y)*1.8+np.exp(-((y-J[BI['shinL'],1])/.05)**2)+.8*np.exp(-((y-hipY)/.05)**2));C+=N*wr[:,None]
    tk=mt&(y>hipY+.02);kk=sst(hipY+.02,hipY+.06,y)[:,None];C=np.where(tk[:,None],C*(1-kk)+(P+N*.001)*kk,C)
    legs_=C;ft=body[mt[body].all(1)]
    # --- top
    fa=np.zeros(len(V))
    for s in'LR':
        a,b=J[BI['farm'+s]],J[BI['hand'+s]];ax=b-a;t=((P-a)@ax)/(ax@ax);k=(P[:,0]>0)==(a[0]>0);ua=J[BI['uarm'+s]];ax2=a-ua;t2=((P-ua)@ax2)/(ax2@ax2);fa=np.where(k,np.where(t>0,1+t,np.clip(t2,0,1)),fa)
    limit={1.0:1.93,.5:.62}[sleeve];htop=hipY-(.035 if top!='tee' else .03);nl=neckY+(.035 if top=='jacket' else .012)
    zf=P[:,2]-J[BI['neck'],2];neckline=nl+np.where(zf>0,-zf*(.55 if top!='jacket' else .30),0)+.12*sst(.075,.12,np.abs(P[:,0]))
    edge=np.minimum(np.minimum(y-htop,neckline-y),np.where((armw+handw>.5),(limit-fa)*.25,1));mo=inb&(edge>-.03)&(handw<.95)&(hd<.995)&(y>htop-.035)
    o2=dict(jacket=.020,tee=.010,shirt=.012)[top];off=np.full(len(V),o2);off[armw>.5]*=.72;off*=np.where(y>neckline-.05,.55+.45*sst(neckline,neckline-.05,y),1);lowk=sst(waist+.12,hipY,y);off+=lowk*.010
    bm=mo;G=graph(body);Ps=P.copy();sm=bm&(armw<.6)&(handw<.02)
    ar=np.zeros(len(V));qa=np.linalg.norm(np.cross(P[body[:,2]]-P[body[:,0]],P[body[:,3]]-P[body[:,1]]),axis=1)
    for kq in range(4):np.add.at(ar,body[:,kq],qa)
    sp=np.where(bm&(armw<.5)&(handw<.02))[0];tr=cKDTree(Ps[sp]);C0=Ps.copy()
    for a_,nb_ in zip(sp,tr.query_ball_point(Ps[sp],.075)):
        j=sp[nb_];g_=ar[j]*np.exp(-((C0[j]-C0[a_])**2).sum(1)/(2*.026**2));Ps[a_]=(C0[j]*g_[:,None]).sum(0)/g_.sum()
    kz=(sst(neckline-.02,neckline-.08,y))[:,None];Ps=C0*(1-kz)+Ps*kz
    Ns=normals(Ps,body);C=relax(Ps,body,bm,off+.012,70 if top!='tee' else 50,Ns,.006)
    tor=bm&(armw<.35)&(handw<.02)&(y<J[BI['uarmL'],1]-.03);az=np.arctan2(C[:,0],C[:,2]-J[1,2]);rr=np.hypot(C[:,0],C[:,2]-J[1,2]);nb=48;bi=((az+np.pi)/(2*np.pi)*nb).astype(int)%nb;ys=np.linspace(J[BI['uarmL'],1]-.03,htop-.04,40);prof=np.zeros((40,nb))
    for a in range(nb):
        ks=np.where(tor&(np.minimum((bi-a)%nb,(a-bi)%nb)<=1))[0];o=ks[np.argsort(-y[ks])];prof[:,a]=np.interp(-ys,-y[o],rr[o])
    dr={'jacket':.998,'shirt':.994,'tee':.993}[top]
    for i in range(1,40):prof[i]=np.maximum(prof[i],prof[i-1]*dr)
    for i in range(2):prof=(prof+np.roll(prof,1,1)+np.roll(prof,-1,1))/3
    fi=np.interp(-y,-ys,np.arange(40));i0=np.clip(fi.astype(int),0,38);ff=np.clip(fi-i0,0,1);ab=(az+np.pi)/(2*np.pi)*nb-.5;a0=np.floor(ab).astype(int);af=ab-a0;pr=lambda i:prof[i,a0%nb]*(1-af)+prof[i,(a0+1)%nb]*af;tg=pr(i0)*(1-ff)+pr(i0+1)*ff
    q=tor;shy=J[BI['uarmL'],1]-.03;yt=prof.copy();aa_=(np.arange(nb)+.5)/nb*2*np.pi-np.pi
    from scipy.spatial import ConvexHull
    for i in range(40):  # cloth spans hollows instead of following the body
        pt=np.stack([prof[i]*np.sin(aa_),prof[i]*np.cos(aa_)],1);H_=ConvexHull(pt);dn=np.stack([np.sin(aa_),np.cos(aa_)],1)@H_.equations[:,:2].T;tt=np.where(dn>1e-6,-H_.equations[:,2]/np.maximum(dn,1e-6),9);yt[i]=tt.min(1)
    prof=prof*.15+yt*.85
    for i in range(6):prof=(prof*2+np.roll(prof,1,1)+np.roll(prof,-1,1))/4
    for i in range(6):prof[1:-1]=(prof[:-2]+2*prof[1:-1]+prof[2:])/4
    iq=np.where(tor&(armw<.2)&(edge>.03))[0]
    for i in range(40):C[iq]=C[iq]*.3+(G[iq]@C)*.7
    az=np.arctan2(C[:,0],C[:,2]-J[1,2]);rr=np.hypot(C[:,0],C[:,2]-J[1,2]);yc=C[:,1];fi=np.interp(-yc,-ys,np.arange(40));i0=np.clip(fi.astype(int),0,38);ff=np.clip(fi-i0,0,1);ab=(az+np.pi)/(2*np.pi)*nb-.5;a0=np.floor(ab).astype(int);af=ab-a0
    tg=pr(i0)*(1-ff)+pr(i0+1)*ff;kw=np.clip((shy+.02-y[q])/.07,0,1)*(1-sst(.12,.35,armw[q]));k=1+(np.clip(tg[q]/np.maximum(rr[q],.03),.9,1.7)-1)*kw;C[q,0]*=k;C[q,2]=J[1,2]+(C[q,2]-J[1,2])*k
    for i in range(4):L=G@C;C[bm]=C[bm]*.6+L[bm]*.4
    lay=legs_[mt];
    bend=np.exp(-((fa-1.0)/.16)**2)*(armw>.4)+np.exp(-((fa-1.85)/.14)**2)*(armw>.4)*.9+.55*lowk+.25;wr=noise(P*np.array([.9,1.9,.9]),34)*.0032*bend+noise(P,75)*.0008;NC=normals(C,body)
    for i in range(15):NC[iq]=(G[iq]@NC)
    NC/=np.linalg.norm(NC,axis=1)[:,None]+1e-9;C+=np.where(armw[:,None]>.5,N,np.where(np.isin(np.arange(len(C)),iq)[:,None],NC,Ns))*(wr*(1.25 if top=='jacket' else .8))[:,None]
    # keep the top outside the trousers
    k=bm&mt&(y<hipY+.16);lo_=.006-.05*sst(hipY+.03,hipY+.16,y);d=((C-legs_)*Ns).sum(1);fix=k&(d<lo_);C[fix]+=Ns[fix]*(lo_-d)[fix][:,None]
    tops=C;fo=body[bm[body].all(1)]
    # --- shoes
    ms=inb&(y<ank+.05)&(legw>.5);off=np.full(len(V),.012);Ps=P.copy()
    for i in range(45):Ps[ms]=(G@Ps)[ms]
    Ps[ms]=P[ms]*.0+Ps[ms];C=relax(Ps,body,ms,off+.002,20,normals(Ps,body),.010);
    for s in'LR':
        k=ms&((P[:,0]>0)==(J[BI['foot'+s]][0]>0));c=C[k].mean(0);low=C[:,1]<.034;q=k&low;C[q,0]=c[0]+(C[q,0]-c[0])*1.07;C[q,2]=c[2]+(C[q,2]-c[2])*1.03;C[k&(C[:,1]<.012),1]=0;
        k2=k&(C[:,1]>.02);C[k2,1]+=.012
    shoes=C;fs=body[ms[body].all(1)]
    # --- skin: only what shows
    cov=(mo&(edge>.011))|(mt&(y<waist-.03)&(y>hem+.03))|(ms&(y<ank+.02));vis=~(cov[body].all(1));fb=body[vis];tb=bodyT[vis]
    parts.append((P,VT,fb,tb,MATS['skin'],W))
    z2=np.zeros((1,2))
    def clothuv(C,arm):return np.stack([C[:,0],C[:,1]],1)
    aux=np.stack([np.where(armw+handw>.5,fa,0),np.clip(edge,-1,1)],1)
    parts.append((legs_,np.stack([P[:,0],np.minimum(y-hem,hipY+.05-y)],1),ft,ft,MATS['leg'],W));Wt=W.copy()
    parts.append((tops,aux,fo,fo,MATS['top'],W));
    for sd in'LR':
        an=J[BI['foot'+sd]];sg=1 if an[0]>0 else -1;ff=np.unique(body[(ms[body].all(1))]);ff=ff[(P[ff,0]*sg>0)&(P[ff,1]<.06)];ax=J[BI['toe'+sd]]-an;ax[1]=0;ax/=np.linalg.norm(ax);sx=np.array([ax[2],0,-ax[0]]);q=P[ff]-an;zz=q@ax;xx=q@sx;z0,z1=zz.min()-.006,zz.max()+.016;xc=(xx.max()+xx.min())/2;hw=(xx.max()-xx.min())/2+.004;ns=22;nr=18;Q=[];uv=[];ww=[]
        for i in range(ns+1):
            t=i/ns;w=np.interp(t,[0,.04,.12,.35,.62,.8,.92,.98,1],[.30,.58,.74,.70,.98,.93,.68,.36,.1])*hw;h=np.interp(t,[0,.05,.2,.32,.45,.6,.8,.93,1],[.070,.092,.098,.092,.076,.058,.045,.036,.022]);x0=xc+hw*np.interp(t,[0,.6,1],[0,0,.12])*-sg*(1 if 0 else 1)*.6;z=z0+(z1-z0)*t
            for j in range(nr+1):
                a=j/nr*2*np.pi-np.pi/2;c,sn=np.cos(a),np.sin(a)
                if sn<-.55:yy=0.;xw=w*1.04*np.sign(c)*min(1,abs(c)*1.25)
                elif sn<-.1:yy=.024;xw=w*1.05*np.sign(c)
                else:yy=.024+(h-.024)*max(sn,0)**.75;xw=w*np.sign(c)*abs(c)**.62*(1-.22*max(sn,0))
                pz=z+(.004 if t>.98 else 0);Q.append(an*np.array([1,0,1])+ax*pz+sx*(x0+xw)+np.array([0,yy,0]));uv.append([t,yy]);v=np.zeros(21);k=float(sst(.60,.78,t));v[BI['toe'+sd]]=k;v[BI['foot'+sd]]=1-k;ww.append(v)
        Q=np.array(Q);n1=nr+1;fq=np.array([[i*n1+j,(i+1)*n1+j,(i+1)*n1+j+1,i*n1+j+1] if 1 else 0 for i in range(ns) for j in range(nr)]);
        nn=np.cross(Q[fq[:,2]]-Q[fq[:,0]],Q[fq[:,3]]-Q[fq[:,1]]);cc=Q[fq].mean(1);mid_=Q.mean(0);fq=fq[:,::-1] if ((cc-mid_)*nn).sum()<0 else fq
        parts.append((Q,np.array(uv),fq,fq,MATS['shoe'],np.array(ww)))
    # --- eyes
    for s,g in(('L','helper-l-eye'),('R','helper-r-eye')):
        f,t=quads(g);iv=np.unique(f);c=P[iv].mean(0);fr=iv[P[iv,2].argmax()];r=np.abs(P[iv,2]-c[2]).max();uv=np.zeros((len(V),2));uv[iv]=(P[iv][:,:2]-c[:2])/r;uv[iv]+=0;bk=P[:,2]<c[2];uv[bk]=np.where(np.abs(uv[bk])<.6,.9,uv[bk]);parts.append((P,uv,f,f,MATS['eye'],W))
    # --- lashes
    for g in F:
        if 'eyelashes' in g and '-1' in g:f,t=quads(g);parts.append((P,VT,f,t,MATS['lash'],W))
    # --- hair
    eyeY=P[sk['joints'][sk['bones']['eye.L']['head']]].mean(0)[1];hm=W[:,4]>.5;hv=np.unique(body[hm[body].all(1)]);top_=P[hv,1].max();H=top_-eyeY;hc=np.array([0,eyeY+.35*H,J[4,2]+.012]);dx=P-hc;az=np.degrees(np.abs(np.arctan2(dx[:,0],dx[:,2])))
    if hair!='bald':
        m0=inb&hm&~earv;f0=body[m0[body].all(1)];eid={};PP=list(P);WW=list(W);EE=list(earv);nf=[]
        def mid(*v):
            k=tuple(sorted(set(v)))
            if k not in eid:eid[k]=len(PP);PP.append(np.mean([P[i] for i in k],0));WW.append(np.mean([W[i] for i in k],0))
            return eid[k]
        for q in f0:
            c=mid(*q);e=[mid(q[i],q[(i+1)%4]) if q[i]!=q[(i+1)%4] else q[i] for i in range(4)]
            for i in range(4):nf.append([q[i],e[i],c,e[i-1]])
        PP=np.array(PP);WW=np.array(WW);nf=np.array(nf);nV=len(PP)
        e=np.concatenate([nf[:,[0,1]],nf[:,[1,2]],nf[:,[2,3]],nf[:,[3,0]]]);e=e[e[:,0]!=e[:,1]];e=np.concatenate([e,e[:,::-1]]);G2=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(nV,nV)).tocsr();G2.data[:]=1;dg=np.asarray(G2.sum(1)).ravel();dg[dg==0]=1;G2=diags(1/dg)@G2
        u=np.unique(nf);mk=np.zeros(nV,bool);mk[u]=1;S=PP.copy()
        for i in range(2):S[mk]=S[mk]*.5+(G2@S)[mk]*.5
        dx=S-hc;az=np.degrees(np.arctan2(dx[:,0],dx[:,2]));aa=np.abs(az)
        line=np.interp(aa,[0,20,38,52,63,68,74,80,100,112,130,180],[.63,.65,.62,.50,.30,-.18,-.20,.14,.14,-.40,-.66,-.74] if sex=='male' else [.60,.60,.55,.42,.26,.02,.0,.12,.10,-.40,-.72,-.85]);rel=(S[:,1]-eyeY)/H;d=(rel-line)*H
        vol={'short':.010,'full':.021,'bun':.011,'long':.011}[hair];o=np.clip(d/.035,0,1)**.7*vol*(1+.6*sst(.3,1,rel)+(.5 if hair=='full' else 0)*np.cos(np.radians(az)))+.0015;n2=normals(S,nf);C=S+n2*o[:,None]
        for i in range(3):C[mk]=C[mk]*.5+(G2@C)[mk]*.5
        n0=normals(PP,nf);dd=((C-PP)*n0).sum(1);lo=np.maximum(o*.8,.0022);kk=mk&(dd<lo);C[kk]+=n0[kk]*(lo-dd)[kk][:,None];n2=normals(C,nf);C+=n2*(noise(S*np.array([2.4,.5,1.2]),85)*.0022*np.clip(d/.03,0,1))[:,None]
        k=(d[nf].max(1)>-.004);parts.append((C,np.stack([d*10,aa/180*1.3+rel*.05],1),nf[k],nf[k],MATS['hair'],WW))
        if hair=='bun':
            u,v=np.meshgrid(np.linspace(0,1,17),np.linspace(0,1,11));a=u*2*np.pi;b=v*np.pi;c=np.array([0,eyeY+.55*H,P[hv,2].min()-.018]);r=.038*(1+.07*np.sin(a*5+b*4));Q=np.stack([c[0]+r*np.sin(b)*np.cos(a),c[1]+r*np.cos(b),c[2]+.85*r*np.sin(b)*np.sin(a)],-1).reshape(-1,3);q=np.array([[j*17+i,j*17+i+1,(j+1)*17+i+1,(j+1)*17+i] for j in range(10) for i in range(16)]);w=np.zeros((len(Q),21));w[:,4]=1;uv=np.stack([np.ones(len(Q))*2,(u*1.+v*.5).ravel()],1);parts.append((Q,uv,q,q,MATS['hair'],w))
        if hair=='long':
            f,t=quads('helper-hair');iv=np.unique(f);C=P.copy();c=np.array([0,eyeY,hc[2]]);cut=neckY-.055;m_=P[f].mean(1);az2=np.degrees(np.abs(np.arctan2(m_[:,0],m_[:,2]-hc[2])));k=(P[f][:,:,1].min(1)>cut)&((az2>68)|(m_[:,1]>eyeY+.62*H));f=f[k];w=np.zeros_like(W);e=sst(neckY+.05,neckY-.05,P[:,1]);w[:,4]=1-e*.75;w[:,3]=0;w[:,2]=e*.75;C+=(noise(P*np.array([2.5,.35,2.5]),60)*.0035)[:,None]*np.sign(P-c)*np.array([1,0,1]);uv=np.stack([(P[:,1]-cut)*2.6,np.degrees(np.arctan2(P[:,0],P[:,2]-hc[2]))/180],1);parts.append((C,uv,f,f,MATS['hair'],w))
    # relaxed fingers: curl hand vertices toward the palm
    out=[]
    for (C,uv,f,ft_,m,w) in parts:
        key={};idx=[];vp=[];vu=[];vw=[];vs=[];n=normals(C,f) if len(f) else C
        if m==0:n=N
        if m==1:
            for i_ in range(8):n[iq]=G[iq]@n
            n=n/(np.linalg.norm(n,axis=1)[:,None]+1e-9)
        vn=[]
        for q,qt in zip(f,ft_):
            r=[]
            for a,b in zip(q,qt):
                k=(a,b)
                if k not in key:key[k]=len(vp);vp.append(C[a]);vu.append(uv[b] if len(uv)>b else [0,0]);vw.append(w[a]);vn.append(n[a]);vs.append(a)
                r.append(key[k])
            idx.append([r[0],r[1],r[2]])
            if r[3]!=r[2]:idx.append([r[0],r[2],r[3]])
        out.append(dict(p=np.array(vp),u=np.array(vu),w=np.array(vw),n=np.array(vn),i=np.array(idx),m=m,src=np.array(vs)))
    return dict(name=name,J=J,parts=out,P=P,eyeY=eyeY,height=top_)
A,B,Cc='african','asian','caucasian'
SPEC=[('m1','male',.0,{Cc:.8,A:.2},.1,-.1,.1,'jacket',1.0,'short'),('m2','male',.25,{A:1},.3,.1,.2,'shirt',1.0,'short'),('m3','male',.75,{Cc:.6,B:.4},-.1,.55,-.1,'jacket',1.0,'short'),('m4','male',.05,{B:.8,Cc:.2},.1,-.25,.0,'tee',.5,'full'),
 ('f1','female',.0,{Cc:.7,A:.3},.1,-.15,.1,'jacket',1.0,'long'),('f2','female',.1,{A:.9,Cc:.1},.1,.1,.0,'tee',.5,'bun'),('f3','female',.7,{Cc:.7,B:.3},-.1,.4,-.1,'jacket',1.0,'bun'),('f4','female',.0,{B:1},.0,-.2,-.1,'shirt',1.0,'long')]
if __name__=='__main__':
    import pickle
    vs=[variant(*s) for s in SPEC];pickle.dump(vs,open('out/v.pkl','wb'))
    for v in vs:print(v['name'],round(v['height'],3),sum(len(p['i']) for p in v['parts']),[ (p['m'],len(p['i'])) for p in v['parts']][:5])

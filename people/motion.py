"""Adds captured motion to people.bin: walks in several styles, runs, long idles, conversation, phone calls and boxing.
usage: python3 motion.py CMU people_in.bin v.pkl people_out.bin   (CMU = the data folder of github.com/una-dinosauria/cmu-mocap)
Every frame is 21 local rotations and one root row (sideways, forwards), stored as 16-bit numbers."""
import sys,json,struct,pickle,numpy as np
CMU,INB,VP,OUTB=sys.argv[1:5]
b=open(INB,'rb').read();hl=struct.unpack('<I',b[:4])[0];meta=json.loads(b[4:4+hl]);body=b[4+hl:];BN=meta['bones'];PAR=meta['par'];C={n:i for i,n in enumerate(BN)}
vs=pickle.load(open(VP,'rb'));J0=vs[0]['J']
o,n=meta['anim'][:2];OLD=np.frombuffer(body[o:o+n*4],'f4').reshape(-1,21,4).astype('f8')
def bvh(f):
    L=open(f).read().split('\n');names=[];par=[];off=[];ch=[];st=[]
    for k,l in enumerate(L):
        p=l.split()
        if not p:continue
        if p[0] in('ROOT','JOINT'):names.append(p[1]);par.append(st[-1] if st else -1);off.append(None);ch.append([]);cur=len(names)-1
        elif p[0]=='End':names.append('End'+names[st[-1]]);par.append(st[-1]);off.append(None);ch.append([]);cur=len(names)-1
        elif p[0]=='{':st.append(cur)
        elif p[0]=='}':st.pop()
        elif p[0]=='OFFSET':off[st[-1]]=[float(x) for x in p[1:]]
        elif p[0]=='CHANNELS':ch[st[-1]]=p[2:]
        elif p[0]=='MOTION':break
    D=np.array([[float(x) for x in l.split()] for l in L[k+3:] if l.strip()])[1:];n=len(D);pos=np.zeros((n,len(names),3));rot=np.zeros((n,len(names),3,3));c=0
    for j in range(len(names)):
        R=np.tile(np.eye(3),(n,1,1));t=np.tile(np.array(off[j]),(n,1))
        for a in ch[j]:
            v=D[:,c];c+=1
            if a.endswith('position'):t[:,'XYZ'.index(a[0])]+=v if par[j]<0 else 0
            else:
                w=np.radians(v);cs,sn=np.cos(w),np.sin(w);M=np.tile(np.eye(3),(n,1,1));i='XYZ'.index(a[0]);p_,q_=[(1,2),(2,0),(0,1)][i];M[:,p_,p_]=cs;M[:,q_,q_]=cs;M[:,p_,q_]=-sn;M[:,q_,p_]=sn;R=R@M
        if par[j]<0:rot[:,j]=R;pos[:,j]=t
        else:rot[:,j]=rot[:,par[j]]@R;pos[:,j]=pos[:,par[j]]+np.einsum('nij,nj->ni',rot[:,par[j]],t)
    return {n:i for i,n in enumerate(names)},pos,rot
nm=lambda v:v/np.linalg.norm(v)
def qmul(a,b):
    x,y,z,w=np.moveaxis(np.asarray(a),-1,0);X,Y,Z,U=np.moveaxis(np.asarray(b),-1,0);return np.stack([w*X+x*U+y*Z-z*Y,w*Y-x*Z+y*U+z*X,w*Z+x*Y-y*X+z*U,w*U-x*X-y*Y-z*Z],-1)
qinv=lambda q:q*np.array([-1,-1,-1,1])
def qrot(q,v):u=q[:3];return v+2*np.cross(u,np.cross(u,v)+q[3]*v)
def qfrom(a,b):
    a=nm(a);b=nm(b);c=np.cross(a,b);w=1+a@b;return nm(np.array([*c,w])) if w>1e-6 else np.array([1.,0,0,0])
def qmat(M):
    K=np.array([[M[0,0]-M[1,1]-M[2,2],0,0,0],[M[0,1]+M[1,0],M[1,1]-M[0,0]-M[2,2],0,0],[M[0,2]+M[2,0],M[1,2]+M[2,1],M[2,2]-M[0,0]-M[1,1],0],[M[2,1]-M[1,2],M[0,2]-M[2,0],M[1,0]-M[0,1],M[0,0]+M[1,1]+M[2,2]]])/3
    w,v=np.linalg.eigh(K+np.tril(K,-1).T);q=v[:,-1];return q*(1 if q[3]>=0 else -1)
def qmean(Q):
    A=sum(np.outer(q,q) for q in Q);return np.linalg.eigh(A)[1][:,-1]
def qpow(q,t):
    q=q*(1 if q[3]>=0 else -1);a=np.arccos(np.clip(q[3],-1,1));s=np.sin(a);return np.array([0,0,0,1.]) if s<1e-6 else np.array([*(q[:3]/s*np.sin(a*t)),np.cos(a*t)])
def yawR(h):c,s=np.cos(h),np.sin(h);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
cache={}
def take(f):
    if f not in cache:
        d=f.split('_')[0];cache[f]=bvh(f'{CMU}/{int(d):03d}/{f}.bvh')
    return cache[f]
def heading(I,p,k):
    l=(p[k,I['LeftUpLeg']]-p[k,I['RightUpLeg']])+.6*(p[k,I['LeftArm']]-p[k,I['RightArm']]);return np.arctan2(-l[2],l[0])
KID={'uarm':'farm','farm':'hand','thigh':'shin','shin':'foot','foot':'toe'};TR=(('hips','Hips',.3),('spine','Spine',.3),('chest','Spine1',.3),('neck','Neck1',.2),('head','Head',.12))
def pose(f,times,h,arms=.35,still=None):
    """turns captured frames (fractional numbers) facing heading h into local rotations for our skeleton"""
    I,p,r=take(f);R=yawR(-h);leg=np.linalg.norm(p[0,I['LeftUpLeg']]-p[0,I['LeftLeg']])+np.linalg.norm(p[0,I['LeftLeg']]-p[0,I['LeftFoot']]);k=(J0[C['thighL'],1]-J0[C['footL'],1])/leg
    ks=[int(round(t)) for t in times];tq={}
    for b,J,keep in TR:
        q=np.array([qmat(R@r[i,I[J]]) for i in ks]);m=qmean(q);m=m*(1 if m[3]>=0 else -1);y=np.arctan2(2*(m[3]*m[1]+m[0]*m[2]),1-2*(m[1]**2+m[0]**2));mh=np.array([0,np.sin(y/2),0,np.cos(y/2)]);tilt=qmul(qinv(mh),m) # posture kept in part, movement in full
        fix=qmul(qpow(tilt,keep),qinv(tilt));tq[b]=np.array([qmul(qmul(qmul(x,qinv(m)),mh),qpow(tilt,keep)) for x in q])
    out=[];root=[]
    for n,i in enumerate(ks):
        q=p[i]@R.T;g=lambda a:q[I[a]];d={}
        for s,S in(('L','Left'),('R','Right')):
            sg=1 if s=='L' else -1;d['thigh'+s]=g(S+'Leg')-g(S+'UpLeg');d['shin'+s]=g(S+'Foot')-g(S+'Leg');d['foot'+s]=nm(g(S+'ToeBase')-g(S+'Foot'))+[0,-.12,0];d['uarm'+s]=g(S+'ForeArm')-g(S+'Arm')+np.array([arms*sg,0,0]);d['farm'+s]=g(S+'Hand')-g(S+'ForeArm')
        G=[None]*21;l=[]
        for j,b_ in enumerate(BN):
            gp=G[PAR[j]] if PAR[j]>=0 else np.array([0,0,0,1.])
            if b_ in tq:G[j]=tq[b_][n]
            elif b_ in d:kid=KID[b_[:-1]]+b_[-1];G[j]=qmul(qfrom(qrot(gp,J0[C[kid]]-J0[j]),d[b_]),gp)
            else:G[j]=gp
            l.append(qmul(qinv(gp),G[j]))
        out.append(l);root.append(g('Hips')*k)
    return np.array(out),np.array(root)
def cont(Q):
    for i in range(1,len(Q)):
        s=(Q[i]*Q[i-1]).sum(-1)<0;Q[i][s]*=-1
    return Q
def blend(A,B,w):
    B=np.where(((A*B).sum(-1)<0)[...,None],-B,B);q=A*(1-w)+B*w;return q/np.linalg.norm(q,axis=-1,keepdims=True)
CL={};ST={}
def cycle(name,f,nf=32,arms=.35,fast=0):
    """the best-closing pair of steps in the recording"""
    I,p,r=take(f);hip=p[:,I['Hips']];n=len(p);vel=np.gradient(hip,axis=0);k=np.ones(41)/41;vx=np.convolve(vel[:,0],k,'same');vz=np.convolve(vel[:,2],k,'same');sp=np.hypot(vx,vz);H=np.unwrap(np.arctan2(vx,vz))
    s=((p[:,I['LeftFoot']]-hip)*np.stack([np.sin(H),0*H,np.cos(H)],1)).sum(1);s=np.convolve(s,np.ones(9)/9,'same');w=25 if not fast else 16;pk=[i for i in range(5,n-5) if s[i]==s[max(0,i-w):i+w+1].max() and s[i]>.4*np.percentile(s,99)]
    best=None;med=np.median([b-a for a,b in zip(pk,pk[1:])]) if len(pk)>3 else None
    for a,b in zip(pk,pk[1:]):
        if not(60<=b-a<=190 or fast and 50<=b-a<=130) or a<3 or b>n-3:continue
        bend=np.ptp(H[a:b+1]);R1,R2=yawR(-H[a]),yawR(-H[b]);A=(p[a]-hip[a])@R1.T;B=(p[b]-hip[b])@R2.T;dv=np.abs(sp[a:b]-sp[a:b].mean()).max()/sp[a:b].mean();e=np.abs(A-B).mean()+2.2*bend+1.5*dv+(abs(b-a-med)/med*2 if med else 0)
        if best is None or e<best[0]:best=(e,a,b)
    e,a,b=best;h=np.arctan2(*(hip[b]-hip[a])[[0,2]]);t=a+(b-a)*np.arange(nf+1)/nf;Q,Rt=pose(f,t,h,arms);Q=cont(Q);end=Q[-1];
    for i in range(nf): # spread what little mismatch is left over the whole cycle
        w=i/nf-.5;corr=np.array([qpow(qmul(qinv(end[j]),Q[0][j]),w) for j in range(21)]);Q[i]=qmul(Q[i],corr)
    Q=Q[:nf];stride=Rt[-1][2]-Rt[0][2];lin=Rt[0]+(Rt[-1]-Rt[0])*(np.arange(nf+1)/nf)[:,None];off=(Rt-lin)[:nf];off-=off.mean(0);CL[name]=(cont(Q),off[:,[0,2]]);ST[name]=float(stride);print(f'{name:8}{f} {(b-a)/120:.2f}s stride {stride:.2f} m, {stride/((b-a)/120):.2f} m/s, misfit {e:.2f}')
def still(name,f,sec,fps=12,lo=0,hi=1e9,move=2.2,score=None,x=.7,arms=.35):
    """a window that starts and ends alike, for loops"""
    I,p,r=take(f);n=len(p);W=int(sec*120);X=int(x*120);hi=min(hi*120,n-1);hip=p[:,I['Hips']];best=None;feet=p[:,[I['LeftFoot'],I['RightFoot']]]
    for a in range(int(max(lo*120,X+1)),int(hi-W-1),12):
        b=a+W;mv=np.ptp(hip[a:b,[0,2]],axis=0).max()
        if mv>move*4:continue
        e=np.abs((p[a]-hip[a])-(p[b]-hip[b])).mean()*2+np.abs(hip[a]-hip[b]).mean()+.35*np.ptp(feet[a:b],axis=0).max()+.2*mv+(score(I,p,a,b) if score else 0)
        if best is None or e<best[0]:best=(e,a,b)
    e,a,b=best;nf=round(sec*fps);st=120/fps;h=np.arctan2(np.mean([np.sin(heading(I,p,k)) for k in range(a,b,20)]),np.mean([np.cos(heading(I,p,k)) for k in range(a,b,20)]));pre=int(X/st);t=a+st*np.arange(-pre,nf);Q,Rt=pose(f,t,h,arms);Q=cont(Q)
    q=Q[pre:].copy();rt=Rt[pre:].copy()
    for i in range(pre):
        w=(i+1)/(pre+1);w=w*w*(3-2*w);q[nf-pre+i]=blend(q[nf-pre+i],Q[i],w);rt[nf-pre+i]=rt[nf-pre+i]*(1-w)+Rt[i]*w
    rt-=rt.mean(0);CL[name]=(cont(q),rt[:,[0,2]]);print(f'{name:8}{f} {a/120:.1f}-{b/120:.1f}s misfit {e:.2f}')
def strike(name,f,limb,which,pre=.2,post=.3,fps=30,kick=0):
    """one blow, from the moment the hand or foot is furthest out"""
    I,p,r=take(f);n=len(p);H=np.array([heading(I,p,k) for k in range(n)]);j=I[('Left' if limb=='L' else 'Right')+('Foot' if kick else 'Hand')];o=I['Hips'] if kick else I[('Left' if limb=='L' else 'Right')+'Arm'];d=p[:,j]-p[:,o];ext=d[:,0]*np.sin(H)+d[:,2]*np.cos(H)+(d[:,1]*.8 if kick else -abs(d[:,1])*.5);sp=np.linalg.norm(np.gradient(p[:,j],axis=0),axis=1)*120
    A=int(pre*120);B=int(post*120);c=[(ext[i]+.02*sp[max(0,i-20):i].max(),i) for i in range(A+2,n-B-2) if ext[i]==ext[max(0,i-60):i+61].max()];c.sort(reverse=True);_,i=c[which];nf=round((pre+post)*fps);t=np.linspace(i-A,i+B,nf);h=np.arctan2(np.sin(H[i-A:i+B]).mean(),np.cos(H[i-A:i+B]).mean());
    if not kick:v=p[i,j]-p[i,o];h=np.arctan2(v[0],v[2])
    Q,Rt=pose(f,t,h);Rt-=Rt[0];CL[name]=(cont(Q),Rt[:,[0,2]]*.5);print(f'{name:8}{f} at {i/120:.2f}s reach {ext[i]:.1f}')
# walking and running
for n,f in(('walk','07_01'),('walk2','08_01'),('walk3','136_21'),('walk4','105_29'),('walk5','105_31'),('walk6','91_04'),('walk7','104_19'),('walk8','82_11'),('stroll','07_04'),('brisk','105_22')):cycle(n,f)
cycle('jog','113_07',fast=1);cycle('run','127_06',fast=1);cycle('run2','16_55',fast=1)
# standing about
still('idle','77_02',7);still('idle2','111_28',6,hi=7.6);still('idle3','113_21',8);still('idle4','111_28',7,lo=8)
lively=lambda I,p,a,b:-.22*min(8,np.ptp(p[a:b,[I['LeftHand'],I['RightHand']]]-p[a:b,[I['Hips']]],axis=0).max()) 
still('chat','18_08',8,15,score=lively);still('chat2','19_08',8,15,score=lively);still('argue','19_10',5,15,score=lively,move=7)
still('laugh','14_17',4,15,score=lively,move=4)
# boxing
up_=lambda I,p,a,b:-.5*np.mean([p[k,[I['LeftHand'],I['RightHand']],1].mean()-p[k,I['Spine1'],1] for k in range(a,b,12)])+.12*max(np.ptp(p[a:b,I['LeftHand']]-p[a:b,I['Hips']],axis=0).max(),np.ptp(p[a:b,I['RightHand']]-p[a:b,I['Hips']],axis=0).max())
still('guard','14_01',2.2,20,score=up_,x=.35,move=5)
for n,f,l,w in(('jabL','14_01','L',0),('jabL2','13_17','L',0),('jabR','14_01','R',0),('jabR2','13_17','R',0)):strike(n,f,l,w)
strike('kick','74_03','R',0,.3,.35,30,1)
# fixed poses from the first version still serve as overlays for the arms
for n,(a,c) in meta['clips'].items():
    if n not in CL or n=='idle' and 0:CL[n]=(OLD[a:a+c],np.zeros((c,2)))
CL['stand']=(OLD[meta['clips']['idle'][0]][None],np.zeros((1,2)))
def fkall(loc,J):
    g=[];pos=[]
    for i in range(21):
        p=PAR[i]
        if p<0:g.append(loc[i]);pos.append(J[0])
        else:g.append(qmul(g[p],loc[i]));pos.append(pos[p]+qrot(g[p],J[i]-J[p]))
    return g,pos
rv=lambda q,V:V+2*np.cross(q[:3],np.cross(q[:3],V)+q[3]*V)
clips={};fr=[];LI=[{} for _ in vs]
for n,(Q,rt) in CL.items():
    clips[n]=[len(fr),len(Q)]
    for q,r_ in zip(Q,rt):fr.append(np.concatenate([(q/np.linalg.norm(q,axis=-1,keepdims=True)).ravel(),[r_[0],r_[1],0,0]]))
feet=[C[x] for x in('footL','toeL','footR','toeR','shinL','shinR')]
for vi,v in enumerate(vs):
    sh=[p for p in v['parts'] if p['m']==4];Q=np.concatenate([p['p'] for p in sh]);w=np.concatenate([p['w'] for p in sh]);low=np.nonzero(Q[:,1]<np.percentile(Q[:,1],38))[0][::3];Q=Q[low];w=w[low]
    for n,(c,_) in CL.items():
        o_=[]
        for f in c:
            g,pos=fkall(f,v['J']);y=np.zeros(len(Q));
            for b_ in feet:
                if w[:,b_].any():y+=w[:,b_]*(pos[b_][1]+rv(g[b_],Q-v['J'][b_])[:,1])
            o_.append(-float((y/np.maximum(w[:,feet].sum(1),1e-3)).min()))
        o_=np.array(o_)
        if n in('run','run2'):o_=o_*.35+o_.min()*.65
        LI[vi][n]=[round(x,4) for x in o_]
a=np.round(np.clip(np.array(fr),-1.02,1.02)*32000).astype('<i2').tobytes();body=body+b'\0'*(-len(body)%4)
meta['clips']=clips;meta['anim']=[len(body),len(a)//2,88];meta['stride']=ST
for m,l in zip(meta['variants'],LI):m['lift']=l
h=json.dumps(meta,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(OUTB,'wb').write(struct.pack('<I',len(h))+h+body+a+b'\0'*(-len(a)%4));print(len(fr),'frames',len(a)//1000,'KB, header',len(h)//1000,'KB')

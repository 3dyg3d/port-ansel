import numpy as np,pickle,json
from build import *
from PIL import Image,ImageFilter
vs=pickle.load(open('out/v.pkl','rb'))
# ---- skin map, painted in 3D and laid out in the model's own UVs
P=(make('male',.2,{Cc:.4,A:.3,B:.3},0,0,0)+make('female',.2,{Cc:.4,A:.3,B:.3},0,0,0))*.05
el=P[sk['joints'][sk['bones']['eye.L']['head']]].mean(0);top_=P[body.ravel()][:,1].max();H=top_-el[1]
lipv=np.zeros(len(V))
for n in('lowerlip-volume-incr','upperlip-volume-incr'):d=np.abs(target(T+f'mouth/mouth-{n}.target')).sum(1);lipv=np.maximum(lipv,d/d.max())
S=1024;img=np.zeros((S,S,3));lm=np.array([0,0,0.])
mc=(P[lipv>.5]).mean(0)
iv=body[(W[:,4]>.4)[body].all(1)];it=bodyT[(W[:,4]>.4)[body].all(1)]
def paint(p,l):
    x=np.abs(p[...,0]);y=p[...,1]-el[1];z=p[...,2]
    lip=np.clip((l-.18)/.25,0,1)
    t=(x-.011)/.040;cy=.0185+.0075*np.sin(np.clip(t,0,1)*2.3)-.004*np.clip(t,0,1);hw=.0046*(1-.72*np.clip(t,0,1)**1.4);brow=np.clip(1.3-np.abs(y-cy)/hw,0,1)*np.clip(t*9+.6,0,1)*np.clip((1-t)*7,0,1)*(z>el[2]-.02)
    my=mc[1]-el[1];beard=np.clip((.018-np.abs(x*0))*100,0,1)*np.clip((my+.030-y)/.012,0,1)*np.clip((y-(my-.075))/.02,0,1)*np.clip((z-(el[2]-.085))/.03,0,1);ck=np.clip((x-.030)/.02,0,1);beard*=1-ck*np.clip((y-(my-.012+ck*.012))/.014,0,1);beard*=1-lip
    return np.stack([lip,brow,beard],-1)
for q,t in zip(iv,it):
    for a in((0,1,2),(0,2,3)):
        p=P[q[list(a)]];u=VT[t[list(a)]]*[S,S];u[:,1]=S-u[:,1];l=lipv[q[list(a)]]
        x0,y0=np.floor(u.min(0)-1).astype(int);x1,y1=np.ceil(u.max(0)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,S-1);y1=min(y1,S-1)
        if x1<=x0 or y1<=y0:continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5);d=(u[1,1]-u[2,1])*(u[0,0]-u[2,0])+(u[2,0]-u[1,0])*(u[0,1]-u[2,1])
        if abs(d)<1e-9:continue
        A_=((u[1,1]-u[2,1])*(gx-u[2,0])+(u[2,0]-u[1,0])*(gy-u[2,1]))/d;B_=((u[2,1]-u[0,1])*(gx-u[2,0])+(u[0,0]-u[2,0])*(gy-u[2,1]))/d;C_=1-A_-B_;m=(A_>-.06)&(B_>-.06)&(C_>-.06)
        if not m.any():continue
        pp=A_[...,None]*p[0]+B_[...,None]*p[1]+C_[...,None]*p[2];ll=A_*l[0]+B_*l[1]+C_*l[2];c=paint(pp,ll);sub=img[y0:y1+1,x0:x1+1];sub[m]=c[m]
# brow hairs
r=np.random.default_rng(1);n=np.repeat(r.random((S,S//5+1)),5,1)[:S,:S];n=np.array(Image.fromarray((n*255).astype('u1')).rotate(18,resample=2))/255.;img[...,1]*=.55+.6*n
Image.fromarray((np.clip(img,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(.7)).save('out/skin.png')
# ---- motion
def bvh(f):
    L=open(f).read().split('\n');names=[];par=[];off=[];ch=[];st=[];k=0
    for k,l in enumerate(L):
        p=l.split()
        if not p:continue
        if p[0] in('ROOT','JOINT'):names.append(p[1]);par.append(st[-1] if st else -1);off.append(None);ch.append([]);cur=len(names)-1
        elif p[0]=='End':names.append('End');par.append(st[-1]);off.append(None);ch.append([]);cur=len(names)-1
        elif p[0]=='{':st.append(cur)
        elif p[0]=='}':st.pop()
        elif p[0]=='OFFSET':off[st[-1]]=[float(x) for x in p[1:]]
        elif p[0]=='CHANNELS':ch[st[-1]]=p[2:]
        elif p[0]=='MOTION':break
    D_=np.array([[float(x) for x in l.split()] for l in L[k+3:] if l.strip()]);n=len(D_);pos=np.zeros((n,len(names),3));rot=np.zeros((n,len(names),3,3));c=0
    for j in range(len(names)):
        R=np.tile(np.eye(3),(n,1,1));t=np.tile(np.array(off[j]),(n,1))
        for a in ch[j]:
            v=D_[:,c];c+=1
            if a.endswith('position'):t[:,'XYZ'.index(a[0])]+=v if par[j]<0 else 0
            else:
                w=np.radians(v);cs,sn=np.cos(w),np.sin(w);M=np.tile(np.eye(3),(n,1,1));i='XYZ'.index(a[0]);p_,q_=[(1,2),(2,0),(0,1)][i];M[:,p_,p_]=cs;M[:,q_,q_]=cs;M[:,p_,q_]=-sn;M[:,q_,p_]=sn;R=R@M
        if par[j]<0:rot[:,j]=R;pos[:,j]=t
        else:rot[:,j]=rot[:,par[j]]@R;pos[:,j]=pos[:,par[j]]+np.einsum('nij,nj->ni',rot[:,par[j]],t)
    return names,pos
nm=lambda v:v/np.linalg.norm(v)
def qmul(a,b):x,y,z,w=a;X,Y,Z,U=b;return np.array([w*X+x*U+y*Z-z*Y,w*Y-x*Z+y*U+z*X,w*Z+x*Y-y*X+z*U,w*U-x*X-y*Y-z*Z])
def qrot(q,v):u=q[:3];return v+2*np.cross(u,np.cross(u,v)+q[3]*v)
qinv=lambda q:q*np.array([-1,-1,-1,1])
def qfrom(a,b):
    a=nm(a);b=nm(b);c=np.cross(a,b);w=1+a@b
    return nm(np.array([*c,w])) if w>1e-6 else np.array([1.,0,0,0])
def qmat(M):
    w=np.sqrt(max(0,1+M[0,0]+M[1,1]+M[2,2]))/2;x=np.sqrt(max(0,1+M[0,0]-M[1,1]-M[2,2]))/2;y=np.sqrt(max(0,1-M[0,0]+M[1,1]-M[2,2]))/2;z=np.sqrt(max(0,1-M[0,0]-M[1,1]+M[2,2]))/2
    return nm(np.array([np.copysign(x,M[2,1]-M[1,2]),np.copysign(y,M[0,2]-M[2,0]),np.copysign(z,M[1,0]-M[0,1]),w]))
def frame(up,lat):u=nm(up);z=nm(np.cross(lat,u));x=np.cross(u,z);return np.stack([x,u,z],1)
J0=vs[0]['J'];C_={b:i for i,b in enumerate(BN)}
def solve(d):
    """d: target directions by bone, trunk entries are (up,lateral)"""
    g=[None]*21;l=[]
    for i,b in enumerate(BN):
        p=PAR[i];gp=g[p] if p>=0 else np.array([0,0,0,1.])
        if b in d and isinstance(d[b],tuple):g[i]=qmat(frame(*d[b]))
        elif b in d:
            kid={'uarm':'farm','farm':'hand','thigh':'shin','shin':'foot','foot':'toe'}[b[:-1]]+b[-1];rest=J0[C_[kid]]-J0[i];g[i]=qmul(qfrom(qrot(gp,rest),d[b]),gp)
        else:g[i]=gp
        l.append(qmul(qinv(gp),g[i]))
    return np.array(l)
def clip(f,nf=32):
    N_,p=bvh(f);I={n:i for i,n in enumerate(N_)};n=len(p);hip=p[:,I['Hips']];fw=hip[-1]-hip[0];fw[1]=0;fw/=np.linalg.norm(fw);lat=np.cross([0,1,0],fw);R=np.stack([lat,[0,1,0],fw]);p=p@R.T;hip=p[:,I['Hips']]
    s=p[:,I['LeftFoot'],2]-hip[:,2];s=np.convolve(s,np.ones(9)/9,'same');pk=[i for i in range(4,n-4) if s[i]==s[max(0,i-20):i+21].max() and s[i]>.4*s.max()]
    mid=len(pk)//2;a,b=pk[max(mid-1,0)],pk[max(mid-1,0)+1];leg=np.linalg.norm(p[a,I['LeftUpLeg']]-p[a,I['LeftLeg']])+np.linalg.norm(p[a,I['LeftLeg']]-p[a,I['LeftFoot']]);my=J0[C_['thighL'],1]-J0[C_['footL'],1];speed=(hip[b,2]-hip[a,2])/((b-a)/120)*my/leg;stride=(hip[b,2]-hip[a,2])*my/leg
    fr=[];rel=p-hip[:,None]*[1,0,1];drift=(rel[b]-rel[a])
    for k in range(nf):
        t=a+(b-a)*k/nf;i=int(t);w=t-i;q=rel[i]*(1-w)+rel[i+1]*w;q=q-drift*(k/nf-.5);g=lambda n:q[I[n]]
        d={'hips':(g('LowerBack')-g('Hips')+[0,2.,0],g('LeftUpLeg')-g('RightUpLeg')),'spine':(g('Spine1')-g('LowerBack')+[0,0,0],(g('LeftUpLeg')-g('RightUpLeg'))+(g('LeftArm')-g('RightArm'))),'chest':(g('Neck')-g('Spine1')+[0,1.5,0],g('LeftArm')-g('RightArm')),'neck':(np.array([0,1,.12]),(g('LeftArm')-g('RightArm'))*.4+np.array([4.,0,0])),'head':(np.array([0,1,.02]),(g('LeftArm')-g('RightArm'))*.15+np.array([4.,0,0]))}
        for s_,S_ in(('L','Left'),('R','Right')):d['thigh'+s_]=g(S_+'Leg')-g(S_+'UpLeg');d['shin'+s_]=g(S_+'Foot')-g(S_+'Leg');v=nm(g(S_+'ToeBase')-g(S_+'Foot'));d['foot'+s_]=v+[0,-.12,0];d['uarm'+s_]=g(S_+'ForeArm')-g(S_+'Arm')+np.array([.35 if s_=='L' else -.35,0,0]);d['farm'+s_]=g(S_+'Hand')-g(S_+'ForeArm')
        fr.append(solve(d))
    print(f,'peaks',len(pk),'cycle',(b-a)/120,'speed',round(speed,2),'stride',round(stride,2));return np.array(fr),stride
up=(np.array([0,1,0.]),np.array([1.,0,0]))
def pose(**k):
    d={'hips':up,'spine':up,'chest':(np.array([0,1,-.03]),np.array([1.,0,0])),'neck':(np.array([0,1,.15]),np.array([1.,0,0])),'head':up}
    for s,x in(('L',1),('R',-1)):d['thigh'+s]=np.array([.07*x,-1,.03]);d['shin'+s]=np.array([.04*x,-1,-.06]);d['foot'+s]=np.array([.28*x,-.42,.9]);d['uarm'+s]=np.array([.16*x,-1,-.05]);d['farm'+s]=np.array([.05*x,-1,.28])
    for a,v in k.items():d[a]=tuple(np.array(q,float) for q in v) if isinstance(v,tuple) else np.array(v,float)
    return solve(d)[None]
CL={};ST={}
for n,f in(('walk','07_01'),('walk2','08_01'),('run','16_35')):CL[n],ST[n]=clip(f'bvh/{f}.bvh')
CL['idle']=pose();CL['phone']=pose(uarmR=[-.12,-1,.22],farmR=[.28,.62,.75],head=([0,1,.42],[1,0,0]),neck=([0,1,.4],[1,0,0]));CL['hips']=pose(uarmL=[.62,-1,-.25],farmL=[-.75,-.55,.38],thighR=[-.10,-1,.10],shinR=[-.02,-1,-.12]);CL['cross']=pose(uarmL=[.12,-1,.38],farmL=[-.95,.10,.42],uarmR=[-.12,-1,.40],farmR=[.95,.02,.52])
CL['drive']=pose(hips=([0,1,-.22],[1,0,0]),spine=([0,1,-.2],[1,0,0]),chest=([0,1,-.12],[1,0,0]),thighL=[.16,.10,1],thighR=[-.1,.10,1],shinL=[.03,-.85,.55],shinR=[-.03,-.85,.55],footL=[.1,.25,1],footR=[-.1,.25,1],uarmL=[.12,-.75,.62],uarmR=[-.12,-.75,.62],farmL=[-.18,.30,.95],farmR=[.18,.30,.95])
U3=[1,0,0]
CL['sit']=pose(thighL=[.13,.0,1],thighR=[-.13,.0,1],shinL=[.03,-1,.06],shinR=[-.03,-1,-.08],footL=[.1,-.12,1],footR=[-.1,-.12,1],uarmL=[.12,-1,.28],uarmR=[-.12,-1,.28],farmL=[-.18,-.32,1],farmR=[.12,-.32,1])
CL['sitcup']=pose(thighL=[.13,.0,1],thighR=[-.13,.0,1],shinL=[.03,-1,.06],shinR=[-.03,-1,.2],footL=[.1,-.12,1],footR=[-.1,-.12,1],chest=([0,1,.10],U3),uarmL=[.2,-.9,.55],farmL=[-.5,.05,.9],uarmR=[-.15,-.85,.6],farmR=[.35,.75,.55])
st=dict(thighL=[.10,-1,.30],shinL=[.04,-1,-.12],thighR=[-.14,-1,-.16],shinR=[-.05,-1,-.42],spine=([0,1,.08],[1,0,-.18]),chest=([0,1,.12],[1,0,-.25]))
CL['guard']=pose(**st,uarmL=[.12,-.75,.62],farmL=[-.22,.85,.5],uarmR=[-.16,-.9,.42],farmR=[.22,.9,.42])
s2=dict(st);s2.update(chest=([0,1,.18],[1,0,.42]));CL['jabL']=pose(**s2,uarmL=[-.06,.04,1],farmL=[-.10,.06,1],uarmR=[-.16,-.9,.42],farmR=[.22,.9,.42])
s2.update(chest=([0,1,.2],[1,0,-.75]),spine=([0,1,.12],[1,0,-.4]));CL['jabR']=pose(**s2,uarmL=[.12,-.75,.62],farmL=[-.22,.85,.5],uarmR=[.10,.04,1],farmR=[.12,.05,1])
CL['kick']=pose(spine=([0,1,-.2],U3),chest=([0,1,-.22],U3),thighR=[-.04,.12,1],shinR=[0,.10,1],footR=[0,.9,.4],thighL=[.08,-1,-.05],shinL=[.03,-1,-.12],uarmL=[.45,-.7,.4],farmL=[-.1,.6,.7],uarmR=[-.5,-.7,.1],farmR=[-.1,.4,.8])
CL['aim']=pose(chest=([0,1,.04],[1,0,-.22]),thighL=[.09,-1,.16],shinL=[.04,-1,-.08],thighR=[-.12,-1,-.08],shinR=[-.05,-1,-.22],uarmR=[.17,.0,1],farmR=[.12,.03,1],uarmL=[-.18,-.16,1],farmL=[-.52,.14,.85])
CL['talk']=pose(uarmR=[-.16,-1,.2],farmR=[.12,.35,.9]);CL['talk2']=pose(uarmL=[.3,-1,.18],farmL=[.12,.42,.85],uarmR=[-.14,-1,.12],farmR=[.25,.1,.9])
CL['wave']=pose(uarmR=[-.85,.35,.2],farmR=[-.12,1,.12]);CL['cheer']=pose(uarmR=[-.5,.85,.1],farmR=[.1,1,.1],uarmL=[.5,.85,.1],farmL=[-.1,1,.1])
CL['hurt']=pose(spine=([0,1,.28],U3),chest=([0,1,.5],[1,0,.2]),neck=([0,1,.7],U3),head=([0,1,.6],U3),uarmL=[.1,-1,.35],farmL=[-.7,-.1,.6],uarmR=[-.1,-1,.35],farmR=[.7,-.05,.6],thighL=[.1,-1,.2],shinL=[.04,-1,-.3])
CL['hold']=pose(uarmR=[-.12,-.95,.22],farmR=[.02,.12,1]);CL['batA']=pose(chest=([0,1,0],[1,0,.5]),uarmR=[-.7,.25,-.25],farmR=[.1,1,-.1],uarmL=[.1,-.5,.7],farmL=[-.5,.6,.4]);CL['batB']=pose(spine=([0,1,.1],[1,0,-.4]),chest=([0,1,.22],[1,0,-.8]),uarmR=[.45,-.12,.9],farmR=[.75,-.2,.6],uarmL=[.2,-.8,.2],farmL=[-.3,.2,.8])
CL['work']=pose(chest=([0,1,.12],U3),head=([0,1,.3],U3),uarmL=[.14,-.95,.35],farmL=[-.2,-.05,1],uarmR=[-.14,-.95,.35],farmR=[.2,-.05,1])
def fk(loc,J):
    g=[];pos=[]
    for i in range(21):
        p=PAR[i]
        if p<0:g.append(loc[i]);pos.append(J[0])
        else:g.append(qmul(g[p],loc[i]));pos.append(pos[p]+qrot(g[p],J[i]-J[p]))
    return g,pos
meta=dict(bones=BN,par=PAR,clips={},variants=[],stride=ST)
fl=[]
for n,c in CL.items():meta['clips'][n]=[len(fl)//84,len(c)];fl+=c.ravel().tolist()
for v in vs:
    sh=[p for p in v['parts'] if p['m']==4];Q=np.concatenate([p['p'] for p in sh]);w=np.concatenate([p['w'] for p in sh]);lift={}
    for n,c in CL.items():
        o=[]
        for f in c:
            g,pos=fk(f,v['J']);y=np.zeros(len(Q))
            for b in(7+0,8,9,10,11,12,17,18,19,20):
                if w[:,b].any():y+=w[:,b]*(pos[b]+np.array([qrot(g[b],q) for q in (Q-v['J'][b])]))[:,1] if 0 else w[:,b]*(pos[b][1]+((lambda q,V_:(V_+2*np.cross(q[:3],np.cross(q[:3],V_)+q[3]*V_))[:,1])(g[b],Q-v['J'][b])))
            o.append(-float(y.min()))
        o=np.array(o)
        if n=='run':o=o*.35+o.min()*.65   # leave the ground between strides
        lift[n]=[round(x,4) for x in o]
    meta['variants'].append(dict(name=v['name'],J=np.round(v['J'],4).tolist(),lift=lift,eye=float(v['eyeY']),h=float(v['height'])))
np.array(fl,'f4').tofile('out/anim.f32');json.dump(meta,open('out/meta.json','w'))
# raw parts for the LOD step
idx=[];blob=b''
for v in vs:
    for p in v['parts']:
        W4=np.argsort(-p['w'],1)[:,:4];w4=np.take_along_axis(p['w'],W4,1);w4/=w4.sum(1)[:,None];a=np.concatenate([p['p'],p['n'],p['u'],W4,w4],1).astype('f4').tobytes();b=p['i'].astype('u4').tobytes();idx.append(dict(v=v['name'],m=int(p['m']),nv=len(p['p']),ni=int(p['i'].size),o=len(blob)));blob+=a+b
open('out/raw.bin','wb').write(blob);json.dump(idx,open('out/raw.json','w'))

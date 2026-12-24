"""Fits MakeHuman's CC0 hair (from the npm package ara3d-data) to the eight body models, for the high and ultra levels."""
import numpy as np,pickle,gzip,json,struct,sys
from PIL import Image
A,VP,O=sys.argv[1:4] # package assets folder, v.pkl from build.py, output folder
ST=['short01','short02','short03','short04','afro01','culturalibre_hair_02','bob01','bob02','long01','ponytail01','rehmanpolanski_hair_bun_brown','toigo_inverted_bob']
USE=[[0,3],[4,1],[1,5],[2,3],[8,9],[4,10],[7,11],[6,8]];S=1024
def rd(f):
    d=gzip.open(f).read();n=struct.unpack('<I',d[4:8])[0];h=json.loads(d[8:8+n]);o=8+n;o+=(-o)%4
    return h['meta'],{a['name']:np.frombuffer(d,dict(Uint32Array='<u4',Float32Array='<f4',Uint8Array='u1',Uint16Array='<u2',Int8Array='i1',Int16Array='<i2')[a['type']],a['length'],o+a['offset']) for a in h['arrays']}
for i,s in enumerate(ST):
    im=Image.open(f'{A}/textures/hair_{s}.png').convert('RGBA').resize((S,S),Image.LANCZOS);a=np.asarray(im).astype('f4')/255;al=a[...,3];l=(a[...,:3]**2.2)@[.3,.55,.15];m=al>.6
    mean=l[m].mean();rel=(l/mean);rel=np.where(al>.05,rel,1);g=np.clip(rel,0,4)**(1/2.2)/4**(1/2.2)
    # colour bleeds outward so that edges don't pick up the background
    w=np.clip(al,0,1);x=g*w
    for k in range(5):
        x=(x+np.roll(x,1,0)+np.roll(x,-1,0)+np.roll(x,1,1)+np.roll(x,-1,1))/5;w=(w+np.roll(w,1,0)+np.roll(w,-1,0)+np.roll(w,1,1)+np.roll(w,-1,1))/5
    g=np.where(al>.5,g,x/np.maximum(w,1e-3)*(w>.01)+.53*(w<=.01));out=np.stack([g,al,g],-1);Image.fromarray((np.clip(out,0,1)*255).astype('u1')).save(f'{O}/h{i}.jpg',quality=86,subsampling=0);print(s,round(float(mean),3))
V=pickle.load(open(VP,'rb'));sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
chunks=[];off=0
def push(a):
    global off
    b=a.tobytes();o=off;b+=b'\0'*((-len(b))%4);chunks.append(b);off+=len(b);return o
meta=[]
from scipy.spatial import cKDTree
for vi,v in enumerate(V):
    P=v['P'];row=[];neckY=v['J'][3][1];cloth=[p for p in v['parts'] if p['m']==1][0];T=cKDTree(cloth['p'])
    for si in USE[vi]:
        m,a=rd(f'{A}/proxies/hair_{ST[si]}.pack' if 'hair_'+ST[si] else '');n=m['vertexCount'];r=a['refs'].reshape(n,3);w=a['weights'].reshape(n,3);of=a['offsets'].reshape(n,3)
        sc=np.array([abs(P[q[0]][k]-P[q[1]][k])*10/q[2] for k,q in enumerate(m['scale'])]);X=(P[r]*w[...,None]).sum(1)+of*sc/10
        # long hair lies on the clothes
        d,j=T.query(X);nn=cloth['n'][j];s=((X-cloth['p'][j])*nn).sum(1);k=(d<.05)&(X[:,1]<neckY+.03);need=np.clip(.006-s,0,.05)*k;X=X+nn*need[:,None]
        fs=a['faceSizes'];fv=a['faceVerts'];fu=a['faceUVs'];uv=a['uvs'].reshape(-1,2) if 'uvs' in a else a['uv'].reshape(-1,2);tri=[];c=0
        for z in map(int,fs):
            q=list(zip(fv[c:c+z],fu[c:c+z]));c+=z
            for t in range(1,z-1):tri.append((q[0],q[t],q[t+1]))
        key={};I=[]
        for t in tri:
            for q in t:I.append(key.setdefault((int(q[0]),int(q[1])),len(key)))
        ks=np.array(list(key));p=X[ks[:,0]];u=uv[ks[:,1]];I=np.array(I)
        N=np.zeros_like(X);f=np.array([[q[0] for q in t] for t in tri]).astype(int);nf=np.cross(X[f[:,1]]-X[f[:,0]],X[f[:,2]]-X[f[:,0]])
        for k_ in range(3):np.add.at(N,f[:,k_],nf)
        N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
        # bend card normals toward the shape of the head, so strands are lit as one volume
        c0=np.array([0,v['eyeY']+.02,v['J'][4][2]+.01]);R=X-c0;R[:,1]*=.6;R/=np.linalg.norm(R,axis=1)[:,None]+1e-9;N=np.where((N*R).sum(1)[:,None]<0,-N,N);N=N*.35+R*.65;N/=np.linalg.norm(N,axis=1)[:,None];nr=N[ks[:,0]]
        hw=sst(neckY-.07,neckY+.05,p[:,1]);cc=lambda x,s:np.clip(np.round(x*32767/s),-32767,32767).astype('<i2')
        z=np.zeros(len(p));row.append(dict(s=si,nv=len(p),ni=len(I),p=push(np.concatenate([cc(p,2.2),cc(hw[:,None],1)],1)),n=push(np.concatenate([np.round(nr*127),z[:,None]],1).astype('i1')),u=push(np.clip(np.round(u*65535),0,65535).astype('<u2')),i=push(I.astype('<u2'))));print(v['name'],ST[si],len(p),len(I)//3,X[:,1].min().round(2),X[:,1].max().round(2),v['height'])
    meta.append(row)
h=json.dumps(meta,separators=(',',':')).encode();h+=b' '*((-len(h))%4);open(f'{O}/hair.bin','wb').write(struct.pack('<I',len(h))+h+b''.join(chunks));print(off)

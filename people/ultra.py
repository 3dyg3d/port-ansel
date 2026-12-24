"""Builds the Ultra texture set: one colour picture and one normal+roughness picture per material, and the skins."""
import numpy as np,sys,os,json
from PIL import Image,ImageFilter
S,A,O=sys.argv[1:4]  # folder of material pictures, folder of MakeHuman skins, output folder
L=['asphalt_04','concrete_pavement','large_red_bricks','factory_brick','brick_wall_001','brick_wall_003','plastered_wall','white_stucco','plaster_grey_04','concrete_wall_008','concrete_wall_007','leafy_grass','gravel_floor','bark_brown_02','denim_fabric','jogging_melange','knitted_fleece','brown_leather']
os.makedirs(O,exist_ok=True);N=1024
op=lambda n,m:Image.open(f'{S}/{n}_{m}.jpg').convert('RGB').resize((N,N),Image.LANCZOS)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4);srgb=lambda c:np.where(c<=.0031308,c*12.92,1.055*c**(1/2.4)-.055)
means=[]
for i,n in enumerate(L):
    d=np.asarray(op(n,'diff'),np.float32)/255;l=lin(d)
    if os.path.exists(f'{S}/{n}_ao.jpg'):
        a=np.asarray(op(n,'ao'),np.float32)[...,:1]/255
        if a.mean()>.3:l=l*(.35+.65*a)
    if n in('denim_fabric',): # even out the large folds and seams' brightness
        im=Image.fromarray((srgb(l).clip(0,1)*255).astype('uint8')).crop((460,40,880,460)).resize((N,N),Image.LANCZOS);l=lin(np.asarray(im,np.float32)/255)
    means.append([round(float(v),4) for v in l.reshape(-1,3).mean(0)])
    Image.fromarray((srgb(l).clip(0,1)*255+.5).astype('uint8')).save(f'{O}/m{i:02d}c.jpg',quality=84)
    nr=np.asarray(op(n,'nor_gl')).copy();nr[...,2]=np.asarray(op(n,'rough'))[...,0]
    if n=='denim_fabric':nr=np.asarray(Image.fromarray(nr).crop((460,40,880,460)).resize((N,N),Image.LANCZOS))
    Image.fromarray(nr).save(f'{O}/m{i:02d}n.jpg',quality=84,subsampling=0)
K=['young_caucasian_male','middleage_african_male','old_caucasian_male','young_asian_male','young_caucasian_female','young_african_female','old_caucasian_female','young_asian_female'];sm=[]
for i,n in enumerate(K):
    im=Image.open(f'{A}/skin_{n}.jpg').convert('RGB').resize((2048,2048));a=np.asarray(im,np.float32).copy()
    y,x=np.mgrid[0:2048,0:2048]/2048.
    # clothes always cover the trunk, so it is left as plain skin
    k=np.clip((x-.12)/.03,0,1)*np.clip((.585-x)/.03,0,1)*np.clip((y-.17)/.03,0,1)*np.clip((.88-y)/.03,0,1);k[(x>.58)]=0;k=np.maximum(k,np.clip((x-.54)/.02,0,1)*np.clip((.637-x)/.012,0,1)*np.clip((y-.43)/.03,0,1)*np.clip((.60-y)/.03,0,1));k=np.maximum(k,np.clip((x-.09)/.02,0,1)*np.clip((.2-x)/.02,0,1)*np.clip((y-.42)/.03,0,1)*np.clip((.6-y)/.03,0,1))
    tone=np.median(a[int(.06*2048):int(.12*2048),int(.2*2048):int(.45*2048)].reshape(-1,3),0);a=a*(1-k[...,None])+tone*k[...,None]
    a[(x>.95)&(y>.7)]=tone
    sm.append([round(float(v),4) for v in lin(tone/255)]);Image.fromarray(a.clip(0,255).astype('uint8')).save(f'{O}/s{i}.jpg',quality=86)
print('means',json.dumps(means));print('skin',json.dumps(sm));print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O)))
json.dump(dict(mean=means,skin=sm),open(f'{O}/info.json','w'))

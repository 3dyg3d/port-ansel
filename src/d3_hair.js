
/* ---------- strands of hair for people close by, on the high and ultra levels ----------
   Each style is a set of thin sheets with strands painted on them (MakeHuman, CC0), fitted to every body. Further away the simple hair stays. */
const HAIRS=[];let hairT=null;
async function loadHair(){if(Q<3||QUEST||!HU.ready)return;const from=['ultra/','https://3dyg3d.github.io/port-ansel/ultra/'],get=async f=>{for(const b of from){try{const r=await fetch(b+f);if(r.ok)return r}catch{}}throw Error('missing '+f)};
 try{const buf=await(await get('hair.bin')).arrayBuffer(),hl=new DataView(buf).getUint32(0,true),M=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),B=4+hl,S=1024,NS=12,cv=new OffscreenCanvas(S,S),x=cv.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(S*S*2*NS);
  await Promise.all([...Array(NS).keys()].map(async i=>{const m=await createImageBitmap(await(await get(`h${i}.jpg`)).blob(),{colorSpaceConversion:'none'});x.drawImage(m,0,0);m.close();const p=x.getImageData(0,0,S,S).data;for(let k=0,o=i*S*S*2;k<S*S;k++){d[o+k*2]=p[k*4];d[o+k*2+1]=p[k*4+1]}}));
  hairT=new THREE.DataArrayTexture(d,S,S,NS);hairT.format=THREE.RGFormat;hairT.magFilter=THREE.LinearFilter;hairT.minFilter=THREE.LinearMipmapLinearFilter;hairT.generateMipmaps=true;hairT.anisotropy=8;hairT.needsUpdate=true;
  const mat=new THREE.MeshStandardMaterial({roughness:.5,side:THREE.DoubleSide,alphaTest:.4,alphaToCoverage:true});
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{bones:{value:boneT},uHT:{value:hairT}});
   s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 hp;attribute vec2 huv;attribute float iRow,hs;uniform highp sampler2D bones;varying vec3 vHu;flat varying vec3 kH;varying float vHy;
vec4 bt(float x){return texelFetch(bones,ivec2(int(x),int(iRow)),0);}
mat4 bm(float i){vec4 a=bt(i*3.),b=bt(i*3.+1.),c=bt(i*3.+2.);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}`)
    .replace('#include <beginnormal_vertex>','mat4 sk=bm(4.)*hp.w+bm(2.)*(1.-hp.w);vec3 objectNormal=normalize(mat3(sk)*normal);vHu=vec3(huv.x,1.-huv.y,hs);kH=bt(66.).rgb;vHy=hp.w;').replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(hp.xyz*2.2,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform mediump sampler2DArray uHT;uniform float uWet;varying vec3 vHu;flat varying vec3 kH;varying float vHy;')
    .replace('#include <color_fragment>',`vec2 hq=texture(uHT,vHu).rg;vec2 hd=fwidth(vHu.xy)*1024.;diffuseColor.a=min(1.,hq.g*(1.+.35*max(0.,log2(max(hd.x,hd.y)))));float hl=pow(hq.r,2.2)*4.;diffuseColor.rgb=(kH*.95+.004)*mix(.55,1.,smoothstep(.1,.7,hl))*(.35+.75*hl)*(1.-.3*uWet);`)
    .replace('#include <normal_fragment_begin>',`vec3 normal=normalize(vNormal);{vec2 a=dFdx(vHu.xy),b=dFdy(vHu.xy);float x1=texture(uHT,vec3(vHu.xy+a,vHu.z)).r-hq.r,y1=texture(uHT,vec3(vHu.xy+b,vHu.z)).r-hq.r;normal=normalize(normal-vec3(x1,y1,0.)*1.6);}vec3 nonPerturbedNormal=normal;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.62,.36,smoothstep(.2,1.2,hl));')};
  mat.customProgramCacheKey=()=>'hair';
  M.forEach((row,v)=>{HAIRS[v]=row.map(l=>{const g=new THREE.InstancedBufferGeometry(),A=(n,T,o,s,nm)=>g.setAttribute(n,new THREE.BufferAttribute(new T(buf,B+o,l.nv*s),s,nm));A('position',Int16Array,l.p,4,true);A('hp',Int16Array,l.p,4,true);A('normal',Int8Array,l.n,4,true);A('huv',Uint16Array,l.u,2,true);g.setAttribute('hs',new THREE.InstancedBufferAttribute(new Float32Array(NROW).fill(l.s),1));g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,B+l.i,l.ni),1));const ir=new THREE.InstancedBufferAttribute(new Float32Array(NROW),1);g.setAttribute('iRow',ir);g.instanceCount=0;const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;m.visible=false;m.userData.noAO=1;scene.add(m);return{m,g,ir,n:0}})});HU.hair=true}
 catch(e){console.warn('Detailed hair unavailable, using the simple one:',e.message)}}
function hairFor(row,v,near){const b=(row*ROWT+66)*4+3;boneD[b]=near?2:1;if(!near)return;const l=HAIRS[v],h=l[(LOOK[row].hs??=row?floor(rnd()*l.length):1)%l.length];h.ir.array[h.n++]=row}
function hairDone(){for(const l of HAIRS)for(const h of l){h.g.instanceCount=h.n;h.m.visible=h.n>0;if(h.n)h.ir.needsUpdate=true;h.n=0}}

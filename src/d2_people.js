
/* ---------- people: anatomical models with skeletons, posed from motion capture ----------
   Models are built from the MakeHuman base mesh (CC0). Walks and runs come from the CMU motion capture database (mocap.cs.cmu.edu).
   Each person is one row of a float texture: 21 bone matrices, then colours. */
const QUEST=/OculusBrowser|Quest/i.test(navigator.userAgent);
const HU={ready:false,vars:[],row:0},BONES=21,ROWT=BONES*3+5,NCAST=QUEST?22:Q===1?22:40,NROW=NP+2+NCAST;
const boneD=new Float32Array(ROWT*4*NROW),boneT=new THREE.DataTexture(boneD,ROWT,NROW,THREE.RGBAFormat,THREE.FloatType);boneT.needsUpdate=true;
const HV=`attribute vec4 hp;attribute vec2 huv;attribute vec4 hb,hw;attribute float iRow;uniform highp sampler2D bones;flat varying float vM;varying vec2 vU;varying vec3 vR;flat varying vec3 kS,kT,kL,kH;flat varying vec4 kP;
vec4 bt(float x){return texelFetch(bones,ivec2(int(x),int(iRow)),0);}
mat4 bm(float i){vec4 a=bt(i*3.),b=bt(i*3.+1.),c=bt(i*3.+2.);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
`;
const HSET=`mat4 sk=bm(hb.x)*hw.x+bm(hb.y)*hw.y+bm(hb.z)*hw.z+bm(hb.w)*hw.w;vR=hp.xyz*2.2;`;
const humanMat=new THREE.MeshStandardMaterial({roughness:.7,side:THREE.DoubleSide}),humanDepth=new THREE.MeshDepthMaterial({side:THREE.DoubleSide});
const skinT=new THREE.Texture();skinT.flipY=true;skinT.generateMipmaps=true;skinT.minFilter=THREE.LinearMipmapLinearFilter;skinT.anisotropy=4;
humanMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{bones:{value:boneT},skinT:{value:skinT}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HV+'varying vec3 vWP;')
  .replace('#include <beginnormal_vertex>',HSET+`vec3 objectNormal=normalize(mat3(sk)*normal);vM=floor(hp.w*32767.+.5);vU=huv*4.;kS=bt(63.).rgb;kT=bt(64.).rgb;kL=bt(65.).rgb;kH=bt(66.).rgb;kP=bt(67.);`)
  .replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(vR,1.)).xyz;vWP=transformed;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GLSL+`uniform sampler2D skinT;flat varying float vM;varying vec2 vU;varying vec3 vR,vWP;flat varying vec3 kS,kT,kL,kH;flat varying vec4 kP;float gR;vec3 gE,gB;
float ln(float d,float w){return 1.-smoothstep(w,w+max(fwidth(d),.0006),abs(d));}`)
 .replace('#include <color_fragment>',`gE=vec3(0.);gB=vec3(0.);gR=.8;vec3 c=vec3(.5);float dist=distance(cameraPosition,vWP),nr=1.-smoothstep(4.,16.,dist);
if(vM<.5){ // skin
 vec3 m=texture2D(skinT,vU).rgb;float n1=nz(vR.xy*3.1+kP.xy),n2=nz(vR.zy*21.);c=kS*(.90+.2*n1);c=mix(c,c*vec3(1.12,.86,.82),smoothstep(.45,.75,nz(vR.xy*5.+3.))*.5);
 c=mix(c,mix(c*vec3(.95,.55,.52),vec3(.42,.12,.11),.22),m.r*.8);c=mix(c,kH*.75+.01,smoothstep(kP.z>.5?.2:.5,.9,m.g)*.86);
 float beard=m.b*kP.w;c=mix(c,kH*.8+c*.12,beard*(.45+.5*nz(vR.xy*42.)));gR=mix(.56,.42,smoothstep(.4,.7,n1));gR=mix(gR,.34,m.r);gB=vec3(n2-.5,nz(vR.yx*33.)-.5,0.)*.13*nr;
}else if(vM<1.5){ // top: jacket, shirt or tee
 if(vU.y<0.)discard;float st=kP.x,e=vU.y,fa=vU.x,x=vR.x,y=vR.y;bool tor=fa<.02;c=kT*(.88+.24*nz(vR.xy*2.7+kP.y));float wv=nz(vec2(vR.x+vR.z,vR.y)*9.);
 float hem=ln(e-.022,.0008)*step(e,.03);gR=.88;
 if(st<.5){float zip=tor&&vR.z>0.?1.-smoothstep(.004,.0052,abs(x)):0.;c*=1.-.4*hem;c=mix(c,vec3(.42)*(.6+.8*step(.5,fract(y*180.))),zip);float pk=tor&&vR.z>0.?ln(abs(x)-.095-(y-1.)*.12,.0016)*step(.92,y)*step(y,1.05):0.;c*=1.-.6*pk;float yoke=ln(y-1.33,.0012)*(tor?1.:0.);c*=1.-.3*yoke;gR=.62;if(e<.035)c*=.8+.25*step(.5,fract((x+vR.z+fa*.3)*150.))*nr;}
 else if(st<1.5){vec2 q=vec2(vR.x+vR.z*step(.12,abs(x)),y)*26.;float ck=(step(.62,fract(q.x))+step(.62,fract(q.y)))*.5;c=mix(c,c*mix(.45,1.5,kP.y),ck*step(.3,kP.y));float pl=tor&&vR.z>0.?ln(abs(x)-.016,.0008):0.;c*=1.-.35*pl;float bt=tor&&vR.z>0.?1.-smoothstep(.0042,.0052,length(vec2(x,(fract(y/.085)-.5)*.085))):0.;c=mix(c,vec3(.75),bt*nr);c*=1.-.3*hem;}
 else{c*=1.-.25*hem;if(kP.y>.55&&tor){float b=step(1.16,y)*step(y,1.25);c=mix(c,mix(vec3(.85),kL,.5),b*.9);}}
 gB=(vec3(wv-.5,nz(vR.yz*14.)-.5,0.)*.16+vec3(0.,ln(e-.03,.004)*.3,0.))*nr+(vec3(nz(vec2(x*3.+y*2.2,y*5.-abs(x)*4.)+kP.y*9.)-.5,nz(vec2(x*2.5-3.,y*7.+abs(x)*5.))-.5,0.))*.55*(1.-.6*smoothstep(1.2,1.4,y));
}else if(vM<2.5){ // trousers
 if(vU.y<0.)discard;float y=vR.y,tw=step(.5,fract((vR.x+vR.z-y)*260.))*nr;c=kL*(.84+.3*nz(vR.xy*2.1+kP.y*5.))*(1.-.12*tw);c=mix(c,c*1.45+.012,kP.y*.6*smoothstep(.25,.0,abs(y-.52))*smoothstep(.02,.09,vR.z));
 c*=1.-.35*ln(vU.y-.018,.0008);c*=1.-.35*ln(vR.z+.01,.0012)*step(.09,abs(vR.x));float fl=vR.z>0.?ln(vR.x-.012,.0010)*step(.80,y):0.;c*=1.-.35*fl;float pk=vR.z>0.?ln(abs(vR.x)-.115+(.95-y)*.35,.0012)*step(.84,y)*step(y,.95):0.;c*=1.-.45*pk;gB=vec3(nz(vR.xy*13.)-.5,nz(vR.zy*13.)-.5,0.)*.4*nr;gR=.9;
}else if(vM<3.5||vM>6.5){ // hair and lashes
 float sr=h11(floor(vU.y*420.));if(vM<3.5&&vU.x*.1<sr*.011-.001)discard;if(vM>6.5&&sr<.45)discard;float st=h11(floor(vU.y*260.)+7.),s2=nz(vec2(vU.y*9.,vR.y*1.4));c=kH*(.45+.75*st*(.4+.6*nr)+.5*s2);gR=.42;gB=vec3(st-.5,(s2-.5)*.6,sr-.5)*.55;if(vM>6.5)c=vec3(.01);
}else if(vM<4.5){ // shoes
 float sole=step(vU.y,.0235);vec3 up=mix(kL*.5+.02,vec3(.55,.54,.5),step(.6,kP.y));c=mix(up,mix(vec3(.03),vec3(.6,.58,.54),step(.45,kP.y)),sole);float lc=step(.42,vU.x)*step(vU.x,.66)*step(.052,vU.y)*step(.5,fract(vU.x*40.));c=mix(c,vec3(.7),lc*.7*nr);c*=1.-.3*ln(vU.x-.80,.002)*(1.-sole);gR=.5;
}else{ // eyes
 float r=length(vU);c=vec3(.62,.60,.58)*(1.-.25*r);c=mix(c,c*vec3(1.,.72,.68),smoothstep(.55,.95,r)*.5);vec3 ir=mix(vec3(.10,.045,.02),vec3(.12,.20,.24),step(.72,kP.y));float a=atan(vU.y,vU.x);ir*=.6+.9*nz(vec2(a*.7,r*.4));float i=1.-smoothstep(.46,.50,r);c=mix(c,ir*smoothstep(.52,.36,r)*1.3,i);c=mix(c,vec3(.004),1.-smoothstep(.17,.20,r));gR=.06;}
diffuseColor.rgb=c;gE+=c*vec3(1.,.62,.32)*uNight*.05;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(gR,gR*.6,uWet*.5);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gB,0.)).xyz);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;')
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
if(vM<.5){float k=saturate(dot(normal,normalize(vViewPosition)));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.20,.05,.03)*(1.-k)*(1.-k)*(uSun*.5+.05);}`)};
humanMat.customProgramCacheKey=()=>'human2';
humanDepth.onBeforeCompile=s=>{s.uniforms.bones={value:boneT};Object.assign(s.uniforms,WU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HV).replace('#include <begin_vertex>',HSET+'vM=0.;vU=vec2(0.);kS=kT=kL=kH=vec3(0.);kP=vec4(0.);vec3 transformed=(sk*vec4(vR,1.)).xyz;')};humanDepth.customProgramCacheKey=()=>'human2d';
/* people drawn again as surface normals, so contact shadows fall on them and not through them */
const aoScene=new THREE.Scene(),humanNorm=new THREE.MeshNormalMaterial({side:THREE.DoubleSide,blending:THREE.NoBlending});
humanNorm.onBeforeCompile=s=>{s.uniforms.bones={value:boneT};Object.assign(s.uniforms,WU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HV).replace('#include <beginnormal_vertex>',HSET+'vec3 objectNormal=normalize(mat3(sk)*normal);vM=floor(hp.w*32767.+.5);vU=huv*4.;kS=kT=kL=kH=vec3(0.);kP=vec4(0.);').replace('#include <begin_vertex>','vec3 transformed=(sk*vec4(vR,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('void main() {','flat varying float vM;varying vec2 vU;void main() {if(vM>.5&&vM<2.5&&vU.y<0.)discard;')};humanNorm.customProgramCacheKey=()=>'human2n';
function aoPeople(g){const o=g._renderOverride.bind(g);g._renderOverride=(r,m,t,...a)=>{o(r,m,t,...a);if(m!==g.normalMaterial||!HU.ready)return;for(const c of aoScene.children)c.visible=c.geometry.instanceCount>0;const ac=r.autoClear,sh=r.shadowMap.autoUpdate;r.autoClear=false;r.shadowMap.autoUpdate=false;r.setRenderTarget(t);r.render(aoScene,camera);r.setRenderTarget(null);r.autoClear=ac;r.shadowMap.autoUpdate=sh}}
const fetch0=async t=>{const s=atob(t.trim()),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return{ok:true,arrayBuffer:()=>a.buffer}};
async function loadPeople(){const [buf,img]=await Promise.all([(document.getElementById('pbin')?fetch0(document.getElementById('pbin').textContent):fetch('people.bin')).then(r=>{if(!r.ok)throw Error('people.bin '+r.status);return r.arrayBuffer()}),new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('skin.png'));i.src=document.getElementById('pskin')?.textContent||'skin.png'})]);skinT.image=img;skinT.needsUpdate=true;
 const hl=new DataView(buf).getUint32(0,true),M=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),B=4+hl;HU.anim=new Float32Array(buf,B+M.anim[0],M.anim[1]);HU.clips=M.clips;HU.par=M.par;HU.stride=M.stride;
 HU.vars=M.variants.map(v=>{const J=v.J.map(j=>j),lod=v.lod.map((l,k)=>{const g=new THREE.InstancedBufferGeometry(),A=(n,T,o,s,nm)=>g.setAttribute(n,new THREE.BufferAttribute(new T(buf,B+o,l.nv*s),s,nm));A('position',Int16Array,l.p,4,true);A('hp',Int16Array,l.p,4,true);A('normal',Int8Array,l.n,4,true);A('huv',Int16Array,l.u,2,true);A('hb',Uint8Array,l.b,4,false);A('hw',Uint8Array,l.w,4,true);
   g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,B+l.i,l.ni),1));const ir=new THREE.InstancedBufferAttribute(new Float32Array(NROW),1);g.setAttribute('iRow',ir);g.instanceCount=0;const m=new THREE.Mesh(g,humanMat);m.customDepthMaterial=humanDepth;m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;m.visible=false;m.userData.noAO=1;scene.add(m);const an=new THREE.Mesh(g,humanNorm);an.frustumCulled=false;aoScene.add(an);an.userData.src=m;return{g,m,ir}});return{...v,J,lod}});HU.ready=true;pedIM.visible=false;
 for(let i=0;i<NROW;i++)dress(i,i?{}:{skin:0xb87a50,hair:0x17110d,top:0x7a2f22,leg:0x1c2430,v:1,st:0});makeHands()}
const HK=[.99,.923,1.055,1.066,1.0,1.01,1.05,1.12],LOOK=[]; // chosen clothes and colours by row
const SKINV=[[0xe3b08c,0xd49b74,0xc98d66],[0x5d3a26,0x6e4730,0x7d5238],[0xd8a884,0xc08a63,0xcf9f80],[0xd9ac82,0xc9966a,0xe0b892],[0xe6b795,0xcf9872,0xdaa583],[0x6b432c,0x7a4d33,0x573522],[0xe0b394,0xcc9a78,0xd6a88a],[0xe2b68e,0xd3a279,0xcb9468]];
const dressOld=dress;dress=function(i,o={}){dressOld(i,o);if(!HU.vars.length)return;const p=a=>a[floor(rnd()*a.length)],v=o.v??floor(rnd()*8),old=v===2||v===6,sk=C(o.skin??p(SKINV[v])),h=C(o.hair??(old?p([0x8a8782,0x6d6a66,0x4a3f36]):v===1||v===5?p([0x0b0908,0x140f0c]):v===3||v===7?p([0x0b0a0a,0x17110d]):p([0x17110d,0x2f1d12,0x4a2f19,0x7d5a30]))),t=C(o.top??p(TOP)),l=C(o.leg??p(LEG)),b=i*ROWT*4+BONES*12;
 LOOK[i]={v,s:HK[v]*(i?.96+rnd()*.08:1)};const st=o.st??{jacket:0,shirt:1,tee:2}[['jacket','shirt','jacket','tee','jacket','tee','jacket','shirt'][v]];[sk,t,l,h].forEach((c,k)=>boneD.set([c.r,c.g,c.b,1],b+k*4));boneD.set([st,rnd(),v>3?0:1,v>3?0:[.35,.75,.25,.12][v]*(.4+rnd())],b+16)};
/* skeleton: quaternions blended between clips, then walked down the tree */
const Lq=new Float64Array(BONES*4),Gq=new Float64Array(BONES*4),Gp=new Float64Array(BONES*3);
function addClip(name,f,w){const [o,n]=HU.clips[name],A=HU.anim,x=((f%1)+1)%1*n,i=floor(x),t=x-i,a=(o+i)*84,b=(o+(i+1)%n)*84;for(let k=0;k<BONES;k++){const p=a+k*4,q=b+k*4,l=k*4;const s=A[p]*A[q]+A[p+1]*A[q+1]+A[p+2]*A[q+2]+A[p+3]*A[q+3]<0?-1:1;let X=A[p]*(1-t)+A[q]*t*s,Y=A[p+1]*(1-t)+A[q+1]*t*s,Z=A[p+2]*(1-t)+A[q+2]*t*s,W0=A[p+3]*(1-t)+A[q+3]*t*s;const d=Lq[l]*X+Lq[l+1]*Y+Lq[l+2]*Z+Lq[l+3]*W0<0?-w:w;Lq[l]+=X*d;Lq[l+1]+=Y*d;Lq[l+2]+=Z*d;Lq[l+3]+=W0*d}}
const liftOf=(v,name,f)=>{const a=v.lift[name],x=((f%1)+1)%1*a.length,i=floor(x),t=x-i;return a[i]*(1-t)+a[(i+1)%a.length]*t};
function mulQ(o,oi,ax,ay,az,aw,bx,by,bz,bw){o[oi]=aw*bx+ax*bw+ay*bz-az*by;o[oi+1]=aw*by-ax*bz+ay*bw+az*bx;o[oi+2]=aw*bz+ax*by-ay*bx+az*bw;o[oi+3]=aw*bw-ax*bx-ay*by-az*bz}
const tq=new Float64Array(4);const twist=(k,ax,an)=>{const s=sin(an/2),c=cos(an/2),l=k*4;mulQ(tq,0,ax===0?s:0,ax===1?s:0,ax===2?s:0,c,Lq[l],Lq[l+1],Lq[l+2],Lq[l+3]);Lq.set(tq,l)};
function solveSkel(v,root,x,y,z,s){const J=v.J,P=HU.par;for(let i=0;i<BONES;i++){const l=i*4;let n=1/(hypot(Lq[l],Lq[l+1],Lq[l+2],Lq[l+3])||1);const a=Lq[l]*n,b=Lq[l+1]*n,c=Lq[l+2]*n,d=Lq[l+3]*n,p=P[i];if(p<0){mulQ(Gq,l,root.x,root.y,root.z,root.w,a,b,c,d);v3.set(J[0][0]*s,J[0][1]*s,J[0][2]*s).applyQuaternion(root);Gp[0]=x+v3.x;Gp[1]=y+v3.y;Gp[2]=z+v3.z}
  else{const g=p*4;mulQ(Gq,l,Gq[g],Gq[g+1],Gq[g+2],Gq[g+3],a,b,c,d);qr.set(Gq[g],Gq[g+1],Gq[g+2],Gq[g+3]);v3.set(J[i][0]-J[p][0],J[i][1]-J[p][1],J[i][2]-J[p][2]).multiplyScalar(s).applyQuaternion(qr);Gp[i*3]=Gp[p*3]+v3.x;Gp[i*3+1]=Gp[p*3+1]+v3.y;Gp[i*3+2]=Gp[p*3+2]+v3.z}}}
const qr=new THREE.Quaternion(),qroot=new THREE.Quaternion(),qtilt=new THREE.Quaternion(),XAX=new THREE.Vector3(1,0,0),UPV=new THREE.Vector3(0,1,0);
function writeSkel(row,v,s){const J=v.J;for(let i=0;i<BONES;i++){const l=i*4,x=Gq[l],y=Gq[l+1],z=Gq[l+2],w=Gq[l+3],o=row*ROWT*4+i*12;const a=(1-2*(y*y+z*z))*s,b=2*(x*y-z*w)*s,c=2*(x*z+y*w)*s,d=2*(x*y+z*w)*s,e=(1-2*(x*x+z*z))*s,f=2*(y*z-x*w)*s,g=2*(x*z-y*w)*s,h=2*(y*z+x*w)*s,k=(1-2*(x*x+y*y))*s,X=J[i][0],Y=J[i][1],Z=J[i][2];
  boneD[o]=a;boneD[o+1]=b;boneD[o+2]=c;boneD[o+3]=Gp[i*3]-(a*X+b*Y+c*Z);boneD[o+4]=d;boneD[o+5]=e;boneD[o+6]=f;boneD[o+7]=Gp[i*3+1]-(d*X+e*Y+f*Z);boneD[o+8]=g;boneD[o+9]=h;boneD[o+10]=k;boneD[o+11]=Gp[i*3+2]-(g*X+h*Y+k*Z)}}
/* speed to a mix of standing, walking and running; returns body lift */
function gait(p,v,sp,idle){Lq.fill(0);const run=sstep(2.3,3.9,sp),wk=sstep(.08,.9,sp)*(1-run),id=max(0,1-run-wk),w2=p.k%2?'walk2':'walk';let y=0;if(id>.001){addClip(idle,0,id);y+=liftOf(v,idle,0)*id}if(wk>.001){addClip(w2,p.cy,wk);y+=liftOf(v,w2,p.cy)*wk}if(run>.001){addClip('run',p.cy,run);y+=liftOf(v,'run',p.cy)*run}return y}
const strideOf=(sp,k)=>{const run=sstep(2.3,3.9,sp);return lerp(HU.stride[k%2?'walk2':'walk']*clamp(.62+sp*.27,.5,1.15),HU.stride.run*clamp(.45+sp*.17,.8,1.5),run)};
const LODD=()=>QUEST?[4.5,17]:Q===1?[4,16]:Q===2?[9,32]:[15,48];
let cnt3=null;function putPerson(row,d){const L=LODD(),k=d<L[0]*lodK?0:d<L[1]*lodK?1:2,v=LOOK[row].v;const a=cnt3[v][k];HU.vars[v].lod[k].ir.array[a]=row;cnt3[v][k]++}
let lodK=1;
function drawPeople(hide){if(!HU.ready)return;gunN=1;cnt3=HU.vars.map(()=>[0,0,0]);camera.getWorldPosition(v4);const cx=v4.x,cy=v4.y,cz=v4.z;const max2=(QUEST?70:Q===1?75:Q===2?120:160)*lodK;
 for(let n=0;n<peds.length;n++){const p=peds[n];if(p.off)continue;const d=hypot(p.x-cx,p.z-cz);if(d>max2||p.room&&d>34)continue;const row=n+1,L=LOOK[row],v=HU.vars[L.v],s=L.s;
  if(p.rag){ragPose(p,v,s)}else{if(p.cy==null)p.cy=rnd();const sp=abs(p.v),near=d<12;p.cy+=p.v*FD/strideOf(sp,p.k);const lift=gait(p,v,sp,p.idle||'idle');if(d<40)poseX(p);
   if(near){const t=time+p.k*1.7,id=1-sstep(.1,.8,sp);twist(2,0,sin(t*1.5)*.012);twist(1,2,sin(t*.45)*.03*id);if(d<5&&p.st!==1&&p.idle!=='phone'){const a=clamp(wrapA(atan2(cx-p.x,cz-p.z)-p.h),-1.1,1.1);p.lk=(p.lk||0)+((abs(a)<1.09?a:0)-(p.lk||0))*min(1,FD*3)}else p.lk=(p.lk||0)*.95;twist(3,1,p.lk*.4);twist(4,1,p.lk*.45)}
   qroot.setFromAxisAngle(UPV,p.h);if(p.fall>0){qtilt.setFromAxisAngle(XAX,-p.fall*1.5);qroot.multiply(qtilt)}solveSkel(v,qroot,p.x,groundY(p.x,p.z)+(p.up||0)+lift*s*(1-p.fall)+p.fall*.12,p.z,s);if(p.mix>0){ragMix(p);p.mix-=FD*1.4}}
  if(p.gun&&d<60)weaponIn(p,row);writeSkel(row,v,s);putPerson(row,d)}
 if(!hide||me.car){const v=HU.vars[LOOK[0].v],s=LOOK[0].s;if(me.car){if(!hide){const c=me.car;Lq.fill(0);addClip('drive',0,1);twist(5,1,0);const st=c.steer*1.6;twist(6,0,-st*.35);twist(14,0,st*.35);hero.updateMatrixWorld();v4.set(.36*cabin.scale.x,cabin.position.y-.62,cabin.position.z-.30).applyMatrix4(hero.matrixWorld);qroot.setFromRotationMatrix(hero.matrixWorld);solveSkel(v,qroot,v4.x-0,v4.y,v4.z,s);
    // the hips joint sits at the seat, so slide the whole figure down onto it
    v3.set(0,v.J[0][1]*s-.12,0).applyQuaternion(qroot);for(let i=0;i<BONES;i++){Gp[i*3]-=v3.x;Gp[i*3+1]-=v3.y;Gp[i*3+2]-=v3.z}writeSkel(0,v,s);putPerson(0,3)}}
  else{me.k=0;if(me.cy==null)me.cy=0;const sp=me.v;me.cy+=sp*FD/strideOf(sp,0);const lift=gait(me,v,sp,'idle'),id=1-sstep(.1,.8,sp);twist(2,0,sin(time*1.5)*.014);twist(1,2,sin(time*.45)*.03*id);if(me.y>groundY(me.x,me.z)+.08){twist(8+1,0,-.5);twist(17+1,0,.6)}poseX(me);qroot.setFromAxisAngle(UPV,me.h);solveSkel(v,qroot,me.x,me.y+lift*s,me.z,s);weaponIn(me,0);writeSkel(0,v,s);putPerson(0,Q===1?2:0)}}
 HU.vars.forEach((v,i)=>v.lod.forEach((l,k)=>{const n=cnt3[i][k];l.g.instanceCount=n;l.m.visible=n>0;l.m.castShadow=k===2||Q>1||k===1;if(n)l.ir.needsUpdate=true}));boneT.needsUpdate=true}
/* the same model's hands, for VR controllers */
function makeHands(){const v=HU.vars[1],l=v.lod[0],g=l.g,p=g.attributes.hp,hb=g.attributes.hb,hw=g.attributes.hw,ix=g.index.array;[0,1].forEach(side=>{const bone=side?16:8,ok=i=>{let w=0;for(let k=0;k<4;k++)if(hb.getComponent(i,k)===bone)w+=hw.getComponent(i,k);return w>.45},out=[],o=v.J[bone],P=i=>new THREE.Vector3(p.getX(i)*2.2-o[0],p.getY(i)*2.2-o[1],p.getZ(i)*2.2-o[2]);
  const c=new THREE.Vector3();let n=0;for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],d=ix[t+2];if(round(p.getW(a)*32767)!==0||!ok(a)||!ok(b)||!ok(d))continue;for(const i of[a,b,d]){const q=P(i);out.push(q);c.add(q);n++}}if(!n)return;c.multiplyScalar(1/n);const f=c.clone().normalize();let th=new THREE.Vector3(0,0,1);th.addScaledVector(f,-th.dot(f)).normalize();const r=new THREE.Vector3().crossVectors(f,th),m=new THREE.Matrix4().makeBasis(r,th,f.clone().negate()).transpose();
  const len=max(...out.map(q=>q.dot(f)));const pos=[];for(const q of out){const t=clamp((q.dot(f)-len*.52)/(len*.48),0,1);q.applyMatrix4(m);// curl fingers round the grip
    const a=t*1.25,sd=side?1:-1;q.x+=sd*sin(a)*t*.045;q.z+=t*t*.035;pos.push(q.x,q.y,q.z+.05)}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const cg=toCreasedNormals(geo,1.4);const mesh=new THREE.Mesh(cg,new THREE.MeshStandardMaterial({color:0xb87a50,roughness:.55,side:THREE.DoubleSide}));mesh.rotation.x=-.5;const sl=new THREE.Mesh(new THREE.CylinderGeometry(.034,.043,.2,18,1,true),new THREE.MeshStandardMaterial({color:0x7a2f22,roughness:.85,side:THREE.DoubleSide}));sl.rotation.x=PI/2-.5;sl.position.set(0,.05,.135);const gr=new THREE.Group();gr.add(mesh,sl);HU.hands=HU.hands||[];HU.hands[side]=gr})}

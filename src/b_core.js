import * as THREE from 'three';
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

/* ---------- basics ---------- */
const $=id=>document.getElementById(id);
const {PI,sin,cos,abs,min,max,floor,round,hypot,sqrt,atan2,sign,exp}=Math;
const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const wrapA=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
const mkRng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=mkRng(7341),rr=(a,b)=>a+(b-a)*R(),pick=a=>a[floor(R()*a.length)],rnd=Math.random;
const isTouch=matchMedia('(pointer:coarse)').matches;
const store={has(k){return this.get(k)!=null},get(k){try{return JSON.parse(localStorage.getItem('portansel.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('portansel.'+k,JSON.stringify(v))}catch{}}};
const QN=['auto','low','medium','high','ultra'];let qSet=store.get('q')??0;
/* which graphics chip draws this, so that a modest one starts with a lighter picture */
const GPU=(()=>{let n='';try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext()}catch{}return{n,soft:/swiftshader|llvmpipe|softpipe|basic render|software/i.test(n),small:/intel(?!.*arc)|radeon(\(tm\))? (vega \d+ )?graphics|mali|adreno|powervr/i.test(n)}})();
const Q=qSet||(isTouch||GPU.soft?1:2); // 1 low, 2 medium, 3 high, 4 ultra (the last two only when asked for)

const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:Q<3,powerPreference:'high-performance'});
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
renderer.xr.enabled=true;
const scene=new THREE.Scene(),rig=new THREE.Group();scene.add(rig);
const camera=new THREE.PerspectiveCamera(62,1,.08,3800);rig.add(camera);
/* never start with more pixels than the chip can be expected to fill */
const PXCAP=(GPU.soft?.35:Q>3?8.3:Q===3?5:Q===2?(GPU.small?1.5:2.3):1.4)*1e6,basePx=()=>min(devicePixelRatio,Q===1?1.25:Q===2?1.5:2,sqrt(PXCAP/max(1,innerWidth*innerHeight)));
let pxr=basePx();renderer.setPixelRatio(pxr);

/* uniforms that every city shader shares */
const U={uTime:{value:0},uNight:{value:0},uWet:{value:0},uSun:{value:1},uStorm:{value:0},uBlow:{value:0},uNoise:{value:null}};
{ // tiling value noise, four octaves in four channels
 const n=256,d=new Uint8Array(n*n*4),rn=mkRng(99);
 for(let c=0;c<4;c++){const f=[8,16,32,64][c],g=Array.from({length:f*f},rn);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=floor(u),j=floor(v),a=u-i,b=v-j,s=a*a*(3-2*a),t=b*b*(3-2*b),q=(p,r)=>g[(r%f)*f+p%f];
   d[(y*n+x)*4+c]=255*lerp(lerp(q(i,j),q(i+1,j),s),lerp(q(i,j+1),q(i+1,j+1),s),t)}}
 const t=new THREE.DataTexture(d,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;U.uNoise.value=t;
}
const GLSL=`
uniform float uTime,uNight,uWet,uSun;uniform sampler2D uNoise;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float nz(vec2 p){vec4 t=texture2D(uNoise,p);return t.x*.5+t.y*.26+t.z*.15+t.w*.09;}
`;
/* Patch a standard material: "body" runs where colour is known and may set gR gM gE gB (roughness, metalness, glow, bump) */
function patch(mat,{attrs='',vert='',body,key,slope,fn='',spec,soft}){
 if(slope){vert+='{float h0=hillW(vWP.xz);v_sl=vec2(hillW(vWP.xz+vec2(2.,0.))-h0,hillW(vWP.xz+vec2(0.,2.))-h0)*.5;}';body+='gB-=vec3(v_sl.x,0.,v_sl.y);'}
 mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  const vary=(slope?'varying vec2 v_sl;':'')+attrs.replace(/attribute (\w+) (\w+);/g,(m,t,n)=>(n==='bd'||n==='ri'?'flat ':'')+`varying ${t} v_${n};`),copy=[...attrs.matchAll(/attribute \w+ (\w+);/g)].map(m=>`v_${m[1]}=${m[1]};`).join('');
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+attrs+vary+'varying vec3 vWP,vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+copy+'\n#ifdef USE_INSTANCING\nvWP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vWN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);\n#else\nvWP=(modelMatrix*vec4(position,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);\n#endif\n'+vert);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GLSL+PHG+vary+'varying vec3 vWP,vWN;float gR,gM;vec3 gE,gB;'+fn)
   .replace('#include <color_fragment>','#include <color_fragment>\ngR=roughness;gM=metalness;gE=vec3(0.);gB=vec3(0.);\n'+body)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gB,0.)).xyz);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE;');
  if(soft)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); // leaves and blades are lit the same from both sides
  if(spec)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
material.specularColor*=${spec};material.specularF90*=${spec};`)};
 mat.customProgramCacheKey=()=>key;return mat;
}

/* ---------- sky, sun and weather ---------- */
const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 uniforms:{...U,zen:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:new THREE.Vector3()},cloud:{value:.45},env:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
 fragmentShader:GLSL+`varying vec3 d;uniform vec3 zen,hor,sunC,sunD;uniform float cloud,env;
 void main(){vec3 v=normalize(d);float y=max(v.y,0.),mu=max(dot(v,sunD),0.);
 vec3 c=mix(hor,zen,pow(y,.42));c+=sunC*(pow(mu,6.)*.10+pow(mu,48.)*.18)*exp(-y*1.6);
 c+=sunC*smoothstep(.99955,.9998,mu)*(env>.5?14.:26.);
 if(v.y>.0){vec2 q=v.xz/(v.y+.16);float n=nz(q*.055+uTime*.00035),m=nz(q*.21+uTime*.0006);float k=smoothstep(1.-cloud*1.05,1.32-cloud*.75,n*1.25+m*.32);
  float lit=nz(q*.055+uTime*.00035+sunD.xz*.012);vec3 cc=mix(hor*.72+zen*.25,hor*.65+sunC*.24+.02,clamp(.5+(n-lit)*5.,0.,1.));cc+=sunC*pow(mu,10.)*.35*(1.-k*.7);
  c=mix(c,cc,k*.92*smoothstep(.0,.16,v.y));
  if(uNight>.2){vec2 s=floor(v.xz/(v.y+.35)*230.);float b=h21(s);c+=step(.9975,b)*uNight*(1.-k)*.55*fract(b*7e3);}
 }else c=mix(hor,hor*.22,smoothstep(0.,-.1,v.y));
 if(env>.5){float l=dot(c,vec3(.3,.55,.15)),dn=smoothstep(-.02,-.25,v.y);c=mix(c,l*vec3(1.05,1.,.92),.55);c+=dn*(hor*.16+sunC*.06)*vec3(1.05,.97,.86)*uSun;} // light bounced off walls and ground is softer and less blue

 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
scene.fog=new THREE.FogExp2(0xffffff,.0011);
const sun=new THREE.DirectionalLight(0xffffff,3);scene.add(sun,sun.target);
const SR=Q===1?46:Q===2?70:95;Object.assign(sun.shadow.camera,{left:-SR,right:SR,top:SR,bottom:-SR,near:10,far:620});
sun.shadow.mapSize.setScalar(Q===1?1024:Q===2?2048:Q===3?4096:min(8192,renderer.capabilities.maxTextureSize));sun.shadow.normalBias=.06;sun.shadow.bias=-.0004;sun.shadow.intensity=.96;sun.castShadow=true;
const pmrem=new THREE.PMREMGenerator(renderer),envScene=new THREE.Scene();let envRT=null,envKey='';
const envSky=new THREE.Mesh(new THREE.SphereGeometry(50,32,20),sky.material);envScene.add(envSky);
const C=h=>new THREE.Color(h),KEYS=[ // sun height, zenith, horizon, light colour, light power, exposure
 [-.35,C('#050a16'),C('#141d2c'),C('#8fa9d8'),.32,1.15],[-.10,C('#12203f'),C('#5a4a5c'),C('#8fa0c8'),.3,1.12],[.0,C('#2e4c74'),C('#cc977f'),C('#ff9a62'),1.1,1.22],
 [.14,C('#4776a8'),C('#e6c3a2'),C('#ffb67c'),3.5,1.02],[.34,C('#2f6cb8'),C('#c9d6dc'),C('#ffdfb8'),4.3,.84],[1.01,C('#2460ae'),C('#b4cfe2'),C('#fff3e2'),4.6,.74]];
const SUNW=C('#ffe2b8');const W={hour:17.72,rain:0,rainT:0,flash:0};const sunV=new THREE.Vector3(),tmpC=C(0);
const skyUp=new THREE.Vector3(0,1,0);function updateSky(focus){
 const a=(W.hour-6)/12*PI,alt=sin(a)*.92-.02;sunV.set(cos(a)*.8,alt,.42+.1*sin(a)).normalize();
 let i=0;while(i<KEYS.length-2&&alt>KEYS[i+1][0])i++;const A=KEYS[i],B=KEYS[i+1],t=clamp((alt-A[0])/(B[0]-A[0]),0,1),u=sky.material.uniforms,rn=W.rain;
 u.zen.value.lerpColors(A[1],B[1],t);u.hor.value.lerpColors(A[2],B[2],t);u.sunC.value.lerpColors(A[3],B[3],t).multiplyScalar(alt<-.02?.12:1);
 const day=sstep(-.12,.25,alt);U.uNight.value=1-sstep(-.03,.16,alt);U.uSun.value=.05+day;
 const g=tmpC.setRGB(.42,.47,.5).multiplyScalar(.045+day*.8);u.zen.value.lerp(g,rn*.85);u.hor.value.lerp(g.multiplyScalar(1.12),rn*.8);u.sunC.value.multiplyScalar(1-rn*.9);
 u.cloud.value=.46+rn*.5;
 const moon=alt<-.02;if(moon)sunV.set(-.45,.75,.4).normalize();u.sunD.value.copy(sunV);
 /* the plan is turned under the sky as you move along a bend */
 sky.rotation.y=-WP.yaw;scene.environmentRotation.y=-WP.yaw;sunV.applyAxisAngle(skyUp,-WP.yaw);
 sun.color.lerpColors(A[3],B[3],t);if(ULTRA)sun.color.lerp(SUNW,.35*day);sun.intensity=lerp(A[4],B[4],t)*(ULTRA?1.12:1)*(1-rn*.82);if(sunV.y<.07)sunV.y=.07;
 renderer.toneMappingExposure=lerp(A[5],B[5],t)*(ULTRA?1.12:1)*(1+rn*.12-.2*(W.storm||0)+(W.flash||0));
 scene.fog.color.copy(u.hor.value).multiplyScalar(.94);scene.fog.density=.00085+rn*.0028+(1-day)*.0006;
 // follow the player with the shadow box, snapped to shadow texels
 const s=2*SR/sun.shadow.mapSize.x*4,fx=round(focus.x/s)*s,fz=round(focus.z/s)*s;sun.target.position.set(fx,focus.y,fz);sun.position.copy(sunV).multiplyScalar(320).add(sun.target.position);
 const k=round(alt*(abs(alt)<.2?40:14))+'|'+round(rn*4);
 if(k!==envKey){envKey=k;u.env.value=1;const old=envRT,xr=renderer.xr.enabled;renderer.xr.enabled=false;envRT=pmrem.fromScene(envScene,0,.1,100);renderer.xr.enabled=xr;u.env.value=0;scene.environment=envRT.texture;old?.dispose()}
 scene.environmentIntensity=lerp(1.25,1.14,day)+.55*sstep(-.05,.1,alt)*(1-sstep(.2,.6,alt));
 U.uWet.value=W.wet;
}
W.wet=.12;

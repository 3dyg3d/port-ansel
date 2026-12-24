
/* ---------- Ultra: photographed materials, loaded only when that detail level is chosen ---------- */
const ULTRA=Q>3,PHN=18,PH_={ok:false};
Object.assign(U,{uPh:{value:0},uMC:{value:null},uMN:{value:null},uSK:{value:null}});
// which picture is which: 0 asphalt 1 paving 2-5 brick 6-8 plaster 9-10 concrete 11 grass 12 gravel 13 bark 14 denim 15 jersey 16 knit 17 leather
const PHM=[[.235,.2195,.2079],[.1904,.1569,.12],[.2824,.1321,.071],[.2531,.1612,.1023],[.1322,.0725,.0482],[.29,.1963,.1306],[.4253,.383,.3268],[.6732,.6437,.6215],[.1973,.1833,.1457],[.2614,.2327,.1589],[.2512,.2195,.153],[.267,.197,.0886],[.3422,.23,.1332],[.0998,.0821,.0502],[.0668,.1361,.2153],[.4387,.421,.3857],[.0892,.0708,.0497],[.0764,.0251,.0051]];
const PHG=!ULTRA?'':`
uniform float uPh;uniform mediump sampler2DArray uMC,uMN;
const vec3 PHM[${PHN}]=vec3[${PHN}](${PHM.map(m=>`vec3(${m.map(v=>v.toFixed(4))})`).join(',')});
/* colour relative to the picture's average, so that it can tint any base colour */
vec3 phC(vec2 p,int l){return texture(uMC,vec3(p.x,-p.y,float(l))).rgb;}
vec3 phR(vec2 p,int l){return phC(p,l)/PHM[l];}
/* x, y: slope of the surface; z: roughness */
vec3 phN(vec2 p,int l){vec3 t=texture(uMN,vec3(p.x,-p.y,float(l))).xyz;return vec3(t.xy*2.-1.,t.z);}
/* the same without a visible repeat: two shifted copies, mixed in soft patches */
void phT(vec2 p,int l,out vec3 c,out vec3 n){float k=texture2D(uNoise,p*.037).x*7.,i=floor(k),f=smoothstep(.25,.75,fract(k));vec2 a=sin(vec2(3.1,7.3)*i)*.5,b=sin(vec2(3.1,7.3)*(i+1.))*.5,dx=dFdx(p),dy=dFdy(p);vec2 F=vec2(1.,-1.);float L=float(l);
 c=mix(textureGrad(uMC,vec3((p+a)*F,L),dx*F,dy*F).rgb,textureGrad(uMC,vec3((p+b)*F,L),dx*F,dy*F).rgb,f)/PHM[l];n=mix(textureGrad(uMN,vec3((p+a)*F,L),dx*F,dy*F).xyz,textureGrad(uMN,vec3((p+b)*F,L),dx*F,dy*F).xyz,f);n.xy=n.xy*2.-1.;}
`;
const ph=s=>ULTRA?s:''; // shader lines that only exist in Ultra
async function loadUltra(step){if(!ULTRA)return;const from=['ultra/','https://3dyg3d.github.io/port-ansel/ultra/'];let base=null,done=0;const all=PHN*2+8;
 const get=async f=>{for(const b of base?[base]:from){try{const r=await fetch(b+f);if(!r.ok)throw 0;const m=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});base=b;step(++done/all);return m}catch{}}throw Error('missing '+f)};
 const stack=async(names,n,srgb)=>{const cv=new OffscreenCanvas(n,n),x=cv.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(n*n*4*names.length);const q=names.map((f,i)=>[f,i]);await Promise.all([0,1,2,3].map(async()=>{for(let e;e=q.shift();){const m=await get(e[0]);x.drawImage(m,0,0,n,n);m.close();d.set(x.getImageData(0,0,n,n).data,e[1]*n*n*4)}}));
  const t=new THREE.DataArrayTexture(d,n,n,names.length);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;renderer.initTexture(t);return t};
 const id=[...Array(PHN).keys()].map(i=>String(i).padStart(2,'0'));
 try{await get('m00c.jpg').then(m=>m.close());done=0;U.uMC.value=await stack(id.map(i=>`m${i}c.jpg`),1024,1);U.uMN.value=await stack(id.map(i=>`m${i}n.jpg`),1024,0);U.uSK.value=await stack([...Array(8).keys()].map(i=>`s${i}.jpg`),2048,1);U.uPh.value=1;PH_.ok=true}
 catch(e){console.warn('Ultra materials unavailable, drawing without them: '+e.message);const z=new THREE.DataArrayTexture(new Uint8Array(4*PHN).fill(128),1,1,PHN);z.needsUpdate=true;for(const k of['uMC','uMN','uSK'])if(!U[k].value)U[k].value=z}}
/* light that bounces: short rays through the picture gather the colour of nearby lit surfaces */
class BouncePass extends Pass{constructor(ao){super();this.ao=ao;const mk=(n,f,u)=>new THREE.ShaderMaterial({name:n,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f,depthTest:false,depthWrite:false});
  const head=`varying vec2 u;uniform sampler2D tC,tD,tN;uniform mat4 P,I;uniform vec2 px;uniform float t;
vec3 vp(vec2 q){vec4 c=I*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return c.xyz/c.w;}
`;
  const U_=()=>({tC:{value:null},tD:{value:null},tN:{value:null},P:{value:new THREE.Matrix4()},I:{value:new THREE.Matrix4()},px:{value:new THREE.Vector2()},t:{value:0}});
  this.gather=mk('gather',head+`void main(){float d0=texture2D(tD,u).x;if(d0>.99999){gl_FragColor=vec4(0.);return;}
 vec3 p=vp(u),n=normalize(texture2D(tN,u).xyz*2.-1.);vec2 g=gl_FragCoord.xy;float r=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715)))+t*.618),r2=fract(r*57.31+.37);
 vec3 a=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),T=normalize(cross(a,n)),B=cross(n,T);vec3 s=vec3(0.);p+=n*(.02-p.z*.002);
 for(int i=0;i<8;i++){float e=(float(i)+r2)/8.,f=6.28318*(float(i)*.618034+r),q=sqrt(e);vec3 dir=normalize(T*cos(f)*q+B*sin(f)*q+n*sqrt(1.-e*.96));float l=.12+.16*r;
  for(int k=0;k<9;k++){vec3 w=p+dir*l;vec4 c=P*vec4(w,1.);vec2 z=c.xy/c.w*.5+.5;if(c.w<.05||z.x<0.||z.y<0.||z.x>1.||z.y>1.)break;float h=vp(z).z-w.z;if(h>0.){if(h<.35+l*.6){vec3 m=texture2D(tN,z).xyz*2.-1.;s+=min(texture2D(tC,z).rgb,vec3(3.))*smoothstep(-.05,.25,dot(m,-dir))/(1.+l*.12);}break;}l*=1.55;}}
 gl_FragColor=vec4(s/8.,1.);}`,U_());
  this.blur=mk('blur',head+`uniform vec2 dir;uniform sampler2D tG;void main(){float z=vp(u).z;vec3 n=texture2D(tN,u).xyz*2.-1.;vec3 s=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){vec2 q=u+dir*float(i)*px;float k=exp(-float(i*i)*.09)*exp(-abs(vp(q).z-z)*5./(1.-z*.12))*pow(max(dot(n,texture2D(tN,q).xyz*2.-1.),0.),6.);s+=texture2D(tG,q).rgb*k;w+=k;}gl_FragColor=vec4(w>0.?s/w:vec3(0.),1.);}`,{...U_(),dir:{value:new THREE.Vector2()},tG:{value:null}});
  this.mix=mk('mix',`varying vec2 u;uniform sampler2D tC,tG;uniform float k;void main(){vec4 c=texture2D(tC,u);vec3 g=texture2D(tG,u).rgb;float l=dot(c.rgb,vec3(.3,.59,.11));vec3 al=c.rgb/(l+.16)*1.15;gl_FragColor=vec4(c.rgb+g*al*k,c.a);}`,{tC:{value:null},tG:{value:null},k:{value:1}});
  this.q=new FullScreenQuad(this.gather);const o={type:THREE.HalfFloatType,depthBuffer:false};this.a=new THREE.WebGLRenderTarget(8,8,o);this.b=new THREE.WebGLRenderTarget(8,8,o);this.needsSwap=true}
 setSize(w,h){const x=max(1,w>>1),y=max(1,h>>1);this.a.setSize(x,y);this.b.setSize(x,y);this.gather.uniforms.px.value.set(1/x,1/y);this.blur.uniforms.px.value.set(1/x,1/y)}
 render(r,out,inp){const go=(m,t)=>{this.q.material=m;r.setRenderTarget(t);this.q.render(r)};for(const m of[this.gather,this.blur]){const v=m.uniforms;v.tC.value=inp.texture;v.tD.value=this.ao.depthTexture;v.tN.value=this.ao.normalTexture;v.P.value.copy(camera.projectionMatrix);v.I.value.copy(camera.projectionMatrixInverse)}
  this.gather.uniforms.t.value=(this.f=(this.f||0)+1)%16;go(this.gather,this.a);const b=this.blur.uniforms;b.tG.value=this.a.texture;b.dir.value.set(1,0);go(this.blur,this.b);b.tG.value=this.b.texture;b.dir.value.set(0,1);go(this.blur,this.a);const m=this.mix.uniforms;m.tC.value=inp.texture;m.tG.value=this.a.texture;go(this.mix,this.renderToScreen?null:out)}}

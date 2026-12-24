
/* ---------- the island: street grid, blocks, buildings ---------- */
const cum=(g)=>{const t=g.reduce((a,b)=>a+b,0),o=[-t/2];g.forEach(v=>o.push(o[o.length-1]+v));return o};
const RX=cum([104,92,116,88,110,96,120,90]),RZ=cum([96,110,90,118,92,104,98,112]),NN=RX.length,NB=NN-1,HW=7,SW=4.2,EX=RX[NB]+44,EZ=RZ[NB]+44;
const blocks=[];for(let i=0;i<NB;i++)for(let j=0;j<NB;j++)blocks.push({i,j,x0:RX[i]+HW,x1:RX[i+1]-HW,z0:RZ[j]+HW,z1:RZ[j+1]-HW});
const blockAt=(i,j)=>i<0||j<0||i>=NB||j>=NB?null:blocks[i*NB+j];
const SPECIAL={'3,3':'plaza','4,3':'spire','5,4':'park','1,2':'park','0,6':'garage','7,5':'port','7,6':'port','7,4':'port','2,5':'market','3,7':'ferry','6,1':'park'};
const colliders=[],CELL=24,chash=new Map();
function addCol(c){const x0=c.r?c.x-c.r:c.x0,x1=c.r?c.x+c.r:c.x1,z0=c.r?c.z-c.r:c.z0,z1=c.r?c.z+c.r:c.z1;colliders.push(c);
 for(let i=floor(x0/CELL);i<=floor(x1/CELL);i++)for(let j=floor(z0/CELL);j<=floor(z1/CELL);j++){const k=i*4096+j;let a=chash.get(k);if(!a)chash.set(k,a=[]);a.push(c)}return c}
const near=(x,z,r=0)=>{const o=new Set();for(let i=floor((x-r)/CELL);i<=floor((x+r)/CELL);i++)for(let j=floor((z-r)/CELL);j<=floor((z+r)/CELL);j++)chash.get(i*4096+j)?.forEach(c=>o.add(c));return o};
/* pushes a circle out of the world's solid things; returns the summed push */
function pushOut(p,r,y=.5){let hx=0,hz=0;for(const c of near(p.x,p.z,r)){if(c.h<y||c.y0>y+1.5)continue;
  if(c.r){const dx=p.x-c.x,dz=p.z-c.z,d=hypot(dx,dz)||.01,o=r+c.r-d;if(o>0){p.x+=dx/d*o;p.z+=dz/d*o;hx+=dx/d*o;hz+=dz/d*o}}
  else{const qx=clamp(p.x,c.x0,c.x1),qz=clamp(p.z,c.z0,c.z1);let dx=p.x-qx,dz=p.z-qz,d=hypot(dx,dz);
   if(d===0){const l=p.x-c.x0,rt=c.x1-p.x,t=p.z-c.z0,b=c.z1-p.z,m=min(l,rt,t,b);dx=m===l?-1:m===rt?1:0;dz=dx?0:m===t?-1:1;const o=m+r;p.x+=dx*o;p.z+=dz*o;hx+=dx*o;hz+=dz*o}
   else if(d<r){const o=r-d;p.x+=dx/d*o;p.z+=dz/d*o;hx+=dx/d*o;hz+=dz/d*o}}}
 const ex=EX-1.2-r,ez=EZ-1.2-r;if(abs(p.x)>ex){const n=clamp(p.x,-ex,ex);hx+=n-p.x;p.x=n}if(abs(p.z)>ez){const n=clamp(p.z,-ez,ez);hz+=n-p.z;p.z=n}
 return hx||hz?[hx,hz]:null}
function rayCity(x,y,z,dx,dy,dz,L){let t=L;const c=new Set();for(let s=0;s<=L+CELL;s+=CELL*.8)near(x+dx*min(s,L),z+dz*min(s,L)).forEach(k=>c.add(k));
 for(const b of c){if(b.r)continue;let a=0,e=t;const ax=[[x,dx,b.x0,b.x1],[y,dy,b.y0||0,b.h],[z,dz,b.z0,b.z1]];for(const [o,d,l,h] of ax){if(abs(d)<1e-6){if(o<l||o>h){a=1;e=0;break}continue}let p=(l-o)/d,q=(h-o)/d;if(p>q)[p,q]=[q,p];a=max(a,p);e=min(e,q)}if(a<=e&&a<t)t=a}return t}
const groundY=(x,z)=>{for(let i=0;i<NN;i++)if(abs(x-RX[i])<HW&&abs(z)<RZ[NB]+HW)return 0;for(let i=0;i<NN;i++)if(abs(z-RZ[i])<HW&&abs(x)<RX[NB]+HW)return 0;return .15};

const CUT=Q===1?18:13;
/* mesh writer: walls with window data, or plain coloured shapes */
class Writer{constructor(){this.A=0;this.ah=[];this.p=[];this.n=[];this.c=[];this.e=[];this.uv=[];this.bd=[];this.ix=[];this.vols=[]}
 /* long faces are cut into short ones so that they can follow the bends and hills */
 quad(a,b,c,d,n,col,uv,bd,g=0){const hl=(p,q)=>hypot(q[0]-p[0],q[2]-p[2]),y0=min(a[1],d[1]),y1=max(a[1],d[1]),nu=max(1,Math.ceil(max(hl(a,b),hl(d,c))/CUT-.05)),vs=[0];const nv=max(1,Math.ceil(max(hl(a,d),hl(b,c))/CUT-.05));for(let i=1;i<nv;i++)vs.push(i/nv);
  if(this.A&&nv===1&&y0<4&&y1>5&&abs(a[1]-b[1])<.01){const t=(4.55-a[1])/(d[1]-a[1]);if(t>.02&&t<.98)vs.push(t)}vs.push(1);if(nu===1&&vs.length===2)return this.quad1(a,b,c,d,n,col,uv,bd,g);
  const U4=uv||[0,0,1,0,1,1,0,1],mix4=(k,o,s,t)=>{const at=j=>Array.isArray(k)?k[j*s+o]:0;return (at(0)*(1-s0(t))+at(1)*s0(t))*(1-s1(t))+(at(3)*(1-s0(t))+at(2)*s0(t))*s1(t)},s0=t=>t[0],s1=t=>t[1],P=[...a,...b,...c,...d];const pt=(s,t)=>[0,1,2].map(o=>mix4(P,o,3,[s,t])),tx=(s,t)=>[0,1].map(o=>mix4(U4,o,2,[s,t]));
  for(let i=0;i<nu;i++)for(let j=0;j+1<vs.length;j++){const s=i/nu,e=(i+1)/nu,t=vs[j],f=vs[j+1];this.quad1(pt(s,t),pt(e,t),pt(e,f),pt(s,f),n,col,[...tx(s,t),...tx(e,t),...tx(e,f),...tx(s,f)],bd,g)}}
 quad1(a,b,c,d,n,col,uv,bd,g=0){const i=this.p.length/3;for(const v of[a,b,c,d]){this.p.push(...v);this.n.push(...n);this.c.push(...col);this.bd.push(...(bd||[0,0,1,1]));this.e.push(g);this.ah.push(this.A)}this.uv.push(...(uv||[0,0,1,0,1,1,0,1]));this.ix.push(i,i+1,i+2,i,i+2,i+3)}
 /* building volume: st style, sd seed, fh floor height, ww window width */
 vol(x0,y0,z0,x1,y1,z1,col,st,sd,fh,ww){this.vols.push({x0,y0,z0,x1,y1,z1,col,st,sd,fh,ww,A:this.A});const w=x1-x0,d=z1-z0,f=(L,a,b,c2,d2,n)=>{const k=L/max(1,round(L/ww));this.quad(a,b,c2,d2,n,col,[0,y0,L,y0,L,y1,0,y1],[st,sd,fh,k])};
  f(w,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);f(w,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]);
  f(d,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);f(d,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);
  this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],[.32,.32,.33],[x0,z1,x1,z1,x1,z0,x0,z0],[9,sd,1,1])}
 box(x0,y0,z0,x1,y1,z1,col,g=0){const q=(a,b,c,d,n)=>this.quad(a,b,c,d,n,col,null,null,g);
  q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);q([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1]);q([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);
  q([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]);if(y0>.3)q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0])}
 geo(g,m,col,gl=0){g=g.index?g:g;const P=g.attributes.position,N=g.attributes.normal,b=this.p.length/3,v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(...col);this.e.push(gl);this.uv.push(0,0);this.bd.push(0,0,1,1);this.ah.push(this.A)}
  if(g.index)for(const i of g.index.array)this.ix.push(b+i);else for(let i=0;i<P.count;i++)this.ix.push(b+i)}
 cyl(x,y,z,r,h,col,seg=8,r2=r,gl=0){this.geo(new THREE.CylinderGeometry(r2,r,h,seg),new THREE.Matrix4().makeTranslation(x,y+h/2,z),col,gl)}
 build(kind){if(!this.ix.length)return null;const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);if(this.ah.some(v=>v))A('ah',this.ah,1);
  if(kind==='wall'){A('fuv',this.uv,2);A('bd',this.bd,4)}else if(kind==='sign')A('uv',this.uv,2);else A('glow',this.e,1);g.setIndex(this.ix);g.computeBoundingSphere();return g}}

/* windows, brick, glass and lit rooms are all worked out per pixel */
const wallMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),{key:'wall',attrs:'attribute vec2 fuv;attribute vec4 bd;',body:`
{float st=floor(v_bd.x),sd=v_bd.y,fh=v_bd.z,ww=v_bd.w;bool shop=fract(v_bd.x)>.2;vec3 N=normalize(vWN);
vec3 base=diffuseColor.rgb;float gr=nz(vWP.xz*.05+vWP.y*.031),fine=nz(vec2(vWP.x+vWP.z,vWP.y)*.6);
if(st>8.5){diffuseColor.rgb=mix(vec3(.17),vec3(.34),gr)*(.8+.4*fine);gR=.95;}
else{
vec2 fw=fwidth(v_fuv);float gh=shop?4.4:0.;bool gf=shop&&v_fuv.y<gh;
vec2 sz=gf?vec2(ww*max(1.,floor(4.6/ww+.5)),gh):vec2(ww,fh);
vec2 p=vec2(v_fuv.x,v_fuv.y-gh*float(shop&&!gf)),id=floor(p/sz),q=p-id*sz;
vec4 w;float rec=.16; // window opening: left, bottom, right, top in metres
if(gf){w=vec4(.28,.55,sz.x-.28,3.35);rec=.25;}
else if(st<.5)w=vec4(ww*.24,.85,ww*.76,fh-.5);
else if(st<1.5)w=vec4(ww*.16,.75,ww*.84,fh-.45);
else if(st<2.5){w=vec4(.05,.12,ww-.05,fh-.05);rec=.05;}
else if(st<3.5){w=vec4(.0,1.,ww,fh-.35);rec=.22;}
else w=vec4(ww*.12,fh*.72,ww*.88,fh*.92);
vec3 V=normalize(vWP-cameraPosition),T=vec3(N.z,0.,-N.x),d=vec3(dot(V,T),V.y,max(-dot(V,N),.04));
vec2 aa=max(fw,vec2(.004));
vec2 o=smoothstep(w.xy-aa,w.xy+aa,q)*(1.-smoothstep(w.zw-aa,w.zw+aa,q));float op=o.x*o.y;
vec2 g=q+d.xy/d.z*rec;vec2 gi=smoothstep(w.xy-aa,w.xy+aa,g)*(1.-smoothstep(w.zw-aa,w.zw+aa,g));float gl=gi.x*gi.y*op;
// wall surface
vec3 wall=base;float rough=.88;vec2 bump=vec2(0.);
if(st<.5){vec2 b=vec2(v_fuv.x/.24,v_fuv.y/.08);b.x+=.5*mod(floor(b.y),2.);vec2 bf=fract(b);float lod=1.-smoothstep(.2,.9,fw.y/.08);float mort=1.-smoothstep(.02,.07,bf.x)*smoothstep(.06,.18,bf.y);wall*=mix(.93,mix(.78+.42*h21(floor(b)),1.45,mort*.55),lod);bump.y=(step(bf.y,.14)-step(.9,bf.y))*.25*lod;}
else if(st<1.5){wall*=.82+.34*gr;float j=step(q.y,.05);wall*=1.-.25*j;}
else if(st<3.5){wall*=.88+.22*gr;if(st>2.5)wall*=1.-.35*step(abs(q.y-w.y+.12),.02);}
else{float c=v_fuv.x*21.;bump.x=cos(c)*.5*(1.-smoothstep(.05,.2,fw.x));wall*=.8+.3*gr;rough=.55;gM=.35;}
wall*=1.-.38*smoothstep(.45,.75,nz(vec2(v_fuv.x*.11+sd,v_fuv.y*.012)))*(1.-smoothstep(0.,.6,fine)*.3);
wall*=mix(.62,1.,smoothstep(0.,2.2,v_fuv.y));if(st<3.5&&!gf){float dr=smoothstep(.55,.8,nz(vec2(v_fuv.x*1.7,v_fuv.y*.05+sd)))*smoothstep(w.y-1.3,w.y-.1,q.y)*step(q.y,w.y)*step(w.x,q.x)*step(q.x,w.z);wall*=1.-.34*dr;} // grime where the wall meets the street
if(st<1.5&&!gf){float sill=step(w.y-.14,q.y)*step(q.y,w.y)*step(w.x-.08,q.x)*step(q.x,w.z+.08);wall=mix(wall,vec3(.56,.54,.5),sill*.8);wall*=1.-.35*step(w.y-.3,q.y)*step(q.y,w.y-.14)*step(w.x-.08,q.x)*step(q.x,w.z+.08);}
if(gf){float band=step(3.45,q.y);wall=mix(vec3(.09,.1,.11)+.12*h11(sd+3.),wall*.9,band);}
vec3 reveal=wall*(.42+.25*step(.0,g.y-w.w)*0.);
// frame bars on the glass plane
float fr=.055;vec2 e=min(g-w.xy,w.zw-g);float bar=1.-smoothstep(fr-aa.x,fr+aa.x,min(e.x,e.y));
if(st<1.5&&!gf)bar=max(bar,1.-smoothstep(.02,.02+aa.y*1.5,abs(g.y-mix(w.y,w.w,.52))));
if(gf)bar=max(bar,1.-smoothstep(.03,.03+aa.x*1.5,abs(fract(g.x/1.55)-.5)*1.55));
vec3 frame=st<1.5?mix(vec3(.62,.61,.57),vec3(.1,.13,.13),step(.5,h11(sd+7.))):vec3(.1,.11,.12);
// the room behind the glass, found by tracing into a box
float hh=h21(id+vec2(sd,N.x*3.+N.z*7.)),h2=fract(hh*57.3),h3=fract(hh*913.7);float D=gf?6.:3.6+h2*2.;vec3 ro=vec3(clamp(g,vec2(.01),sz-.01),0.);
vec3 iv=1./(abs(d)+1e-4),far3=vec3(d.x>0.?sz.x-ro.x:ro.x,d.y>0.?sz.y-ro.y:ro.y,D)*iv;float tr=min(far3.x,min(far3.y,far3.z));vec3 hp=ro+d*tr;
vec3 wc=mix(vec3(.62,.56,.47),vec3(.42,.5,.55),h3)*(.75+.4*h2),rc;
if(tr==far3.y)rc=d.y>0.?vec3(.75):mix(vec3(.3,.2,.13),vec3(.35),h2);
else{rc=wc;float s=h11(floor((tr==far3.z?hp.x:hp.z)/.9)+hh*91.);rc*=hp.y<.9+s*1.3&&s>.35?.35+.3*s:1.;if(gf){float sh=step(.12,fract(hp.y/.55));rc=mix(vec3(.25),mix(vec3(.7,.25,.2),vec3(.3,.6,.55),h11(floor(hp.x/.3)+floor(hp.y/.55)*17.+hh*31.)),.65)*(.35+.65*sh);}}
float litp=gf?.82:st<1.5?.42:.3;float lit=step(hh,litp)*uNight;vec3 lc=mix(vec3(1.,.66,.33),vec3(.78,.9,1.),step(st<1.5?.86:.35,h3));
float fall=1./(1.+.10*tr*tr);vec3 room=rc*(uSun*.16*fall+lit*lc*(.55+.5*smoothstep(sz.y*.3,sz.y,hp.y))*(gf?1.5:1.));
float bl=st<3.5&&!gf?step(h2,.62)*step(mix(w.w,w.y,h3*.95),g.y):0.;room=mix(room,vec3(.62,.6,.55)*(uSun*.2+lit*lc*.34),bl);
float lod2=smoothstep(.12,.55,max(fw.x/sz.x,fw.y/sz.y));room=mix(room,vec3(.4)*(uSun*.05)+lc*.23*lit,lod2);
if(st>3.5&&!gf)room=vec3(.2)*uSun*.3+lit*lc*.4;
float gg=gl*(1.-bar*(1.-lod2*.6));
vec3 col=mix(wall,mix(reveal,frame,gl),op);col=mix(col,st>1.5&&st<2.5?base*.22:vec3(.02),gg);diffuseColor.rgb=col;
float fres=pow(clamp(1.-d.z,0.,1.),4.);
gR=mix(rough,gf?.06:.09,gg);gM=mix(gM,st>1.5&&st<2.5?.72:.0,gg);if(st>1.5&&st<2.5)diffuseColor.rgb=mix(diffuseColor.rgb,base*.75,gg);
gE=room*gg*(1.-.75*fres)*(st>1.5&&st<2.5?.55:1.);
gE+=wall*(1.-gg)*vec3(1.,.62,.3)*uNight*.34*exp(-((v_fuv.y-3.)*(v_fuv.y-3.)/17.64)); // street lamps washing the lower floors
float wob=(h21(id+3.)-.5)*.022*gg*(1.-lod2);gB=T*(bump.x+wob)*(1.-gg*.0)+vec3(0.,bump.y*(1.-op)+wob*.7,0.);
}}`});

const propMat=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.05}),{key:'prop',attrs:'attribute float glow;',body:`
float gg=nz(vec2(vWP.x+vWP.z,vWP.y)*.35);diffuseColor.rgb*=.8+.4*gg;gR=mix(.62,.35,uWet*.6);gE=diffuseColor.rgb*(v_glow*uNight*7.)+diffuseColor.rgb*vec3(1.,.62,.3)*uNight*.10*step(vWP.y,6.);`});

/* roads: markings, wear, puddles, lamp pools and their streaks on wet asphalt */
const roadMat=patch(new THREE.MeshStandardMaterial({roughness:.9}),{key:'road',slope:1,attrs:'attribute vec2 ruv;attribute vec4 ri;',body:`
{vec2 a=v_ruv;float L=v_ri.x,kd=v_ri.y,nl=v_ri.z,ax=v_ri.w;float big=nz(vWP.xz*.012),mid=nz(vWP.xz*.07),fi=nz(vWP.xz*.9);
float near=1.-smoothstep(15.,60.,distance(cameraPosition,vWP));
vec3 c=vec3(.082,.084,.088)*(.72+.5*big+.28*mid)*(1.+(fi-.5)*.7*near);float x=a.x,s=a.y,e=min(s,L-s);
float wear=smoothstep(.25,.62,nz(vWP.xz*.16)+.22);
if(kd<.5){
 c*=1.-.16*exp(-((abs(abs(x)-2.05)-.8)*(abs(abs(x)-2.05)-.8)/.1024)); // tyre-darkened tracks
 float patchy=step(.985,h21(floor(vec2(x*.4+3.,s*.12))+L));c=mix(c,vec3(.05),patchy*.6);
 float cr=smoothstep(.012,.0,abs(nz(vWP.xz*.035)-.5))*near;c*=1.-.45*cr;
 float wd=fwidth(x),sd=fwidth(s),m=0.;vec3 mc=vec3(.62,.61,.57);
 #define LN(d,w) (1.-smoothstep(w,w+max(wd,.01),abs(d)))
 float cen=max(LN(x-.14,.05),LN(x+.14,.05));if(e>7.5){m=cen;mc=mix(mc,vec3(.62,.42,.08),step(.5,cen));}
 if(e>9.)m=max(m,LN(abs(x)-4.05,.05)*step(fract(s/3.),.55)*.8);
 if(e>1.2&&e<4.2)m=max(m,step(abs(x),6.3)*(1.-smoothstep(.24,.26+wd,abs(fract(x/1.05)-.5))));
 float near1=x>0.?L-s:s;if(near1>5.2&&near1<5.65&&abs(x)>.3&&abs(x)<4.)m=1.;
 c=mix(c,mc,m*wear*.92);
 vec2 mh=vec2(x-1.2,mod(s,31.)-15.);float md=length(mh);if(md<.36)c=mix(c*.55,vec3(.05),step(.31,md))*(1.+.5*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.)));
 c=mix(c,c*.55,smoothstep(6.5,7.,abs(x)));
}
float pud=smoothstep(.50,.60,big*.6+mid*.55+(kd<.5?.05*smoothstep(4.,7.,abs(x)):0.));float wet=clamp(uWet,0.,1.);
c*=1.-.42*wet;float pw=pud*smoothstep(.1,.55,wet);gR=mix(mix(.92,.42,wet)+(fi-.5)*.2,.045,pw);
float rp=uWet>.6?1.:0.;vec2 rc=floor(vWP.xz*2.2),rf=fract(vWP.xz*2.2)-.5;float rt=fract(uTime*1.1+h21(rc)),rd=length(rf-(vec2(h21(rc+5.),h21(rc+9.))-.5)*.5);
gB=vec3((fi-.5)*.16*near*(1.-pw)+rp*pw*near*sin(clamp((rd-rt*.4)*50.,-3.14,3.14))*.12*(1.-rt),0.,(nz(vWP.zx*.9)-.5)*.16*near*(1.-pw));
diffuseColor.rgb=c;
if(uNight>.01){vec3 lamp=vec3(1.,.64,.32);float pool=.27,gls=0.;
 if(kd<.5){float sp=L/nl;float al=(fract(s/sp)-.5)*sp;pool=exp(-(al*al+(x-7.6)*(x-7.6))/46.)+exp(-(al*al+(x+7.6)*(x+7.6))/46.);
  vec3 V=normalize(vWP-cameraPosition);float k=7./max(-V.y,.02);vec2 rv=ax<.5?vec2(V.z,V.x):vec2(-V.x,V.z);vec2 Q=a+rv*k;float qa=(fract(Q.y/sp)-.5)*sp;
  float sh=mix(.9,.16,pw)*(1.+k*.05);vec2 dd=vec2(min(abs(Q.x-5.9),abs(Q.x+5.9)),qa);float along=mix(5.,1.2,pw)*(1.+k*.05);vec2 vd=normalize(rv+1e-4);float da=dot(dd,vd),dc=dot(dd,vec2(-vd.y,vd.x));
  gls=exp(-da*da/(along*along)-dc*dc/(sh*sh*1.6))*wet*(1.-smoothstep(25.,95.,k))*(.05+pw)*(1.+V.y)*(1.+V.y);}
 gE=lamp*uNight*(c*pool*2.+min(gls,1.)*.42);}
}`});
/* pavements: ri = block rectangle, kind in ruv.x : 0 city, 1 grass, 2 quay, 3 yard */
const paveMat=patch(new THREE.MeshStandardMaterial({roughness:.9}),{key:'pave',slope:1,attrs:'attribute vec2 ruv;attribute vec4 ri;',body:`
{vec2 p=vWP.xz;vec4 r=v_ri;float kd=v_ruv.x;vec2 dd=min(p-r.xy,r.zw-p);float e=min(dd.x,dd.y);float big=nz(p*.017),mid=nz(p*.11),fi=nz(p*.8);
vec3 c;float side=1.-step(4.2,e),wet=uWet;float nr=1.-smoothstep(10.,45.,distance(cameraPosition,vWP));
vec2 t=p/1.25;vec2 f=abs(fract(t)-.5);float jn=smoothstep(.485,.495,max(f.x,f.y))*nr;
c=vec3(.30,.295,.28)*(.72+.4*big+.22*mid)*(.93+.14*h21(floor(t)))*(1.-.4*jn);
float gum=step(.72,nz(p*1.9+3.))*nr;c*=1.-.2*gum;gR=mix(.9,.38,wet);
if(kd>.5&&kd<1.5&&side<.5){vec2 m=(r.xy+r.zw)*.5;vec2 q=p-m;vec2 hs=(r.zw-r.xy)*.5;float ell=length(q/(hs*vec2(.62,.62)));float path=min(min(abs(ell-1.)*22.,abs(q.x*hs.y/hs.x-q.y)*.8),abs(q.x*hs.y/hs.x+q.y)*.8);float pt=1.-smoothstep(1.5,1.75,path);
 vec3 gc=mix(vec3(.055,.105,.028),vec3(.12,.15,.045),mid*.7+fi*.4)*(.7+.6*big);c=mix(gc,vec3(.36,.31,.23)*(.8+.3*fi),pt);gR=mix(.98,.85,wet);gB=vec3(fi-.5,0.,nz(p.yx*.8)-.5)*.8*nr*(1.-pt);}
else if(kd>1.5&&kd<2.5){vec2 b=p/vec2(2.4,.9);c=vec3(.27,.255,.235)*(.7+.4*big)*(.85+.25*h21(floor(b)))*(1.-.35*nr*step(.47,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)-.0)));}
else if(kd>2.5&&side<.5){c=vec3(.16,.16,.155)*(.7+.5*big+.2*mid);c*=1.-.3*smoothstep(.5,.7,nz(p*.05+7.));}
float kerb=1.-smoothstep(.26,.30,e);if(kd<1.5||kd>2.5)c=mix(c,vec3(.38,.37,.35)*(.8+.3*mid),kerb);
c*=1.-.36*wet;float pw=smoothstep(.56,.66,big*.55+mid*.6)*smoothstep(.3,.8,wet);if(kd<.5||kd>1.5||side>.5)gR=mix(gR,.06,pw);
diffuseColor.rgb=c;
if(uNight>.01){vec2 L=r.zw-r.xy;vec2 n=max(vec2(1.),floor(L/26.+.5)),sp=L/n,al=(fract((p-r.xy)/sp)-.5)*sp;float px=min(p.y-r.y,r.w-p.y)-.6,pz=min(p.x-r.x,r.z-p.x)-.6;
 float pool=exp(-(al.x*al.x+px*px)/42.)+exp(-(al.y*al.y+pz*pz)/42.);gE=c*vec3(1.,.64,.32)*uNight*(min(pool,1.3)*.85+.05);}
}`});
const waterMat=patch(new THREE.MeshStandardMaterial({color:0x0a2c30,roughness:.08,metalness:.0}),{key:'sea',body:`
{vec2 p=vWP.xz;float d=distance(cameraPosition,vWP),k=1.-smoothstep(60.,900.,d)*.82;vec2 a=p*.011+uTime*vec2(.006,.004),b=p*.037-uTime*vec2(.011,-.007),c=p*.12+uTime*vec2(.02,.013);
float e=.004;
#define WV(o) (nz(a+o)*1.6+nz(b+o*2.2)*.8+nz(c+o*3.)*.35)
float h=WV(vec2(0.)),hx=WV(vec2(e,0.)),hz=WV(vec2(0.,e));gB=vec3(h-hx,0.,h-hz)*4.2*k;diffuseColor.rgb*=.7+.6*nz(p*.004);gR=mix(.07,.24,1.-k);}`});

/* shop and station names, drawn once into one texture */
const SIGNS=['Gannet & Sons','Tidewater Deli','Lucky Anchor','Marrow Books','Copper Kettle','Quayside Laundry','Bell & Buoy','Saltbox Records','Pier 9 Noodles','Nightjar Bar','Ansel Pharmacy','Fathom Coffee','Harbour Loans','Eel Street Grill','Lantern Hotel','Dry Dock Gym','Oyster Row','Plum Tailors','Kestrel Phones','Morrow Bakery','Rope & Tackle','Red Heron Tea','Ninth Wave Tattoo','Hollis Hardware','Little Lisbon','Coil Electric','Blue Hour Cinema','Ferry Terminal','Bascombe Motors','Port Ansel Police','Fig & Vine','Halyard Hostel'];
const signTex=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d'),B=['#7d1f1a','#11403f','#e9e0cb','#1c2a4a','#d8a22e','#2a2a2a','#eceff0','#4b2648'],F=['700 38px "Big Shoulders Display",Impact,sans-serif','600 32px Georgia,serif','700 32px Barlow,Arial,sans-serif','italic 600 34px Georgia,serif'];
 SIGNS.forEach((s,i)=>{const X=i%4*256,Y=(i>>2)*128,b=B[(i*5+(i>>3))%8],dark=!['#e9e0cb','#eceff0','#d8a22e'].includes(b);x.fillStyle=b;x.fillRect(X,Y,256,128);x.fillStyle=dark?'#fbeed2':'#1b1b1b';x.textAlign='center';x.textBaseline='middle';x.font=F[i%4];const w=x.measureText(s).width,k=min(1,224/w);x.save();x.translate(X+128,Y+66);x.scale(k,1.5);x.fillText(s,0,0);x.restore();x.strokeStyle=x.fillStyle;x.globalAlpha=.6;x.lineWidth=3;x.strokeRect(X+7,Y+9,242,110);x.globalAlpha=1});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
const signMat=patch(new THREE.MeshStandardMaterial({map:signTex,roughness:.5}),{key:'sign',body:'gR=.45;gE=diffuseColor.rgb*uNight*.6;'});

const PAL={brick:[[.36,.13,.085],[.42,.2,.13],[.27,.12,.1],[.46,.29,.19],[.33,.17,.14]],plaster:[[.62,.55,.43],[.5,.53,.52],[.66,.6,.54],[.42,.36,.31],[.55,.42,.32],[.34,.42,.44]],glass:[[.16,.27,.32],[.2,.25,.3],[.12,.22,.22],[.3,.28,.24]],conc:[[.46,.45,.42],[.38,.39,.4],[.55,.52,.47]],ind:[[.3,.38,.4],[.42,.24,.17],[.45,.45,.42]]};
let LAMPG;const signW=new Writer(),lampPts=[],treeSpots=[],parkedSpots=[],bulbs=[],treeGeo={};
const downtown=(x,z)=>exp(-((x-20)**2+(z-10)**2)/(2*150**2));
function roofKit(P,x0,z0,x1,z1,y){const w=x1-x0,d=z1-z0;P.box(x0,y,z0,x1,y+.9,z0+.25,[.4,.39,.37]);P.box(x0,y,z1-.25,x1,y+.9,z1,[.4,.39,.37]);P.box(x0,y,z0,x0+.25,y+.9,z1,[.4,.39,.37]);P.box(x1-.25,y,z0,x1,y+.9,z1,[.4,.39,.37]);
 if(w<7||d<7)return;const n=1+floor(R()*3);for(let i=0;i<n;i++){const a=rr(x0+1,x1-4),b=rr(z0+1,z1-4),h=rr(1,2.4);P.box(a,y,b,a+rr(1.6,3),y+h,b+rr(1.6,3),[.45,.46,.47]);P.cyl(a+.8,y+h,b+.8,.5,.25,[.2,.2,.2],10)}
 if(R()<.16){const a=(x0+x1)/2,b=(z0+z1)/2;for(const [i,j] of[[-1,-1],[1,-1],[1,1],[-1,1]])P.box(a+i*1.1-.08,y,b+j*1.1-.08,a+i*1.1+.08,y+3,b+j*1.1+.08,[.2,.17,.15]);P.cyl(a,y+3,b,1.7,3,[.3,.2,.13],14);P.cyl(a,y+6,b,1.8,1,[.22,.2,.18],14,.1)}}
/* one building on a lot; o = which sides face a street */
function building(Wl,P,x0,z0,x1,z1,o){Wl.A=P.A=signW.A=levelOf(x0,z0,x1,z1);try{building1(Wl,P,x0,z0,x1,z1,o)}finally{Wl.A=P.A=signW.A=0}}
function building1(Wl,P,x0,z0,x1,z1,o){const rm=claimRoom(x0,z0,x1,z1,o);const cx=(x0+x1)/2,cz=(z0+z1)/2,k=downtown(cx,cz),w=x1-x0,d=z1-z0,sd=floor(R()*900)+.5,yb=.15;let st,col,fh=3.3,ww=2.6,H;
 const big=min(w,d);if(k>.5&&big>20&&R()<.8){H=rr(48,82)+k*60*R();st=R()<.55?2:3}else if(k>.22&&R()<.75){H=rr(20,44);st=pick([0,1,3,1,2])}else{H=rr(8,19);st=pick([0,0,1,1,0])}if(rm){st=rm.type==='cafe'||rm.type==='home'?1:0;H=min(H,24)}
 if(st===0){col=pick(PAL.brick);ww=rr(2.3,3)}else if(st===1){col=pick(PAL.plaster);ww=rr(2.4,3.2)}else if(st===2){col=pick(PAL.glass);fh=3.7;ww=1.7}else{col=pick(PAL.conc);fh=3.6;ww=2.8}
 col=col.map(v=>v*rr(.85,1.12));const shop=1,gh=4.4;H=gh+max(1,round((H-gh)/fh))*fh;const s=st+(shop?.5:0),trim=st===0?[.55,.51,.44]:col.map(v=>v*1.12);
 let a0=x0,b0=z0,a1=x1,b1=z1,y=yb;const tall=H>40;
 if(tall){const ph=gh+fh*(2+floor(R()*3)),m=rr(2.5,5);Wl.vol(x0,yb-.1,z0,x1,yb+ph,z1,pick(PAL.conc),3.5,sd,fh,2.8);roofKit(P,x0,z0,x1,z1,yb+ph);a0+=m;b0+=m;a1-=m;b1-=m;y=yb+ph;
  if(R()<.6){const h2=y+floor((H-ph)/fh*.62)*fh;Wl.vol(a0,y,b0,a1,h2,b1,col,st,sd,fh,ww);P.box(a0-.2,h2-.5,b0-.2,a1+.2,h2+.4,b1+.2,trim);const q=rr(2,4);a0+=q;b0+=q;a1-=q;b1-=q;y=h2}
  Wl.vol(a0,y,b0,a1,yb+H,b1,col,st,sd,fh,ww);if(st===2)for(let i=0;i<=3;i++){const x=lerp(a0,a1,i/3);P.box(x-.15,y,b0-.35,x+.15,yb+H+1.5,b0,trim);P.box(x-.15,y,b1,x+.15,yb+H+1.5,b1+.35,trim)}
  roofKit(P,a0,b0,a1,b1,yb+H);const mx=(a0+a1)/2,mz=(b0+b1)/2;Wl.vol(mx-3,yb+H,mz-3,mx+3,yb+H+4,mz+3,pick(PAL.conc),9,sd,3,3);if(R()<.6){P.cyl(mx,yb+H+4,mz,.22,14,[.5,.5,.5],6,.06);P.cyl(mx,yb+H+18,mz,.3,.5,[1,.12,.06],6,.3,1)}
 }else{Wl.vol(x0,rm?GH:yb-.1,z0,x1,yb+H,z1,col,s,sd,fh,ww);roofKit(P,x0,z0,x1,z1,yb+H);if(rm){P.A=0;buildRoom(P,rm);P.A=Wl.A}
  if(st<2){P.box(x0-.32,yb+H-.45,z0-.32,x1+.32,yb+H,z1+.32,trim);P.box(x0-.18,yb+H-.8,z0-.18,x1+.18,yb+H-.45,z1+.18,trim);P.box(x0-.16,yb+gh-.35,z0-.16,x1+.16,yb+gh,z1+.16,trim)}
  // balconies or fire stairs, so that house fronts have real depth
  if(st<2&&H>11&&R()<.65)for(const f of o){if(R()<.35)continue;const L=f.ax?w:d,n=max(1,round(L/ww)),cw=L/n,step=1+floor(R()*2);for(let y=yb+gh;y<yb+H-3;y+=fh)for(let i=1;i<n;i+=1+step){const t=(i+.5)*cw,rail=[.09,.1,.1];
    const b=(u0,y0,v0,u1,y1,v1,c)=>f.ax?P.box(x0+u0,y0,f.s>0?z1+v0:z0-v1,x0+u1,y1,f.s>0?z1+v1:z0-v0,c):P.box(f.s>0?x1+v0:x0-v1,y0,z0+u0,f.s>0?x1+v1:x0-v0,y1,z0+u1,c);
    b(t-1.05,y+.55,0,t+1.05,y+.67,1,[.5,.49,.46]);b(t-1.05,y+1.5,.95,t+1.05,y+1.55,1,rail);for(let r=0;r<=(Q>1?8:3);r++){const u=t-1.03+r*2.06/(Q>1?8:3);b(u-.015,y+.67,.96,u+.015,y+1.5,.99,rail)}b(t-1.05,y+1.5,0,t-1.01,y+1.55,1,rail);b(t+1.01,y+1.5,0,t+1.05,y+1.55,1,rail)}}
 }
 // awnings and shop signs on street sides
 for(const f of o){const L=f.ax?w:d,n=max(1,floor(L/9));for(let i=0;i<n;i++){const t=(i+.5)*L/n,h=min(2.4,L/n*.36);const off=.36,id=rm?rm.sign:floor(R()*32)%27,u=(id%4)/4,v=1-floor(id/4)/8-1/8,y0=yb+3.42,y1=y0+h*.36;
   const S=(a,b)=>f.ax?[x0+a,b,f.s>0?z1+off:z0-off]:[f.s>0?x1+off:x0-off,b,z0+a];const fl=(f.ax&&f.s<0)||(!f.ax&&f.s>0);const q=[S(t-h,y0),S(t+h,y0),S(t+h,y1),S(t-h,y1)];if(fl){[q[0],q[1]]=[q[1],q[0]];[q[2],q[3]]=[q[3],q[2]]}
   signW.quad(...q,f.ax?[0,0,f.s]:[f.s,0,0],[1,1,1],[u,v,u+.25,v,u+.25,v+.125,u,v+.125]);
   if(R()<.5){const c=pick([[.45,.08,.06],[.06,.25,.22],[.55,.42,.16],[.12,.17,.3],[.5,.48,.42]]),A=h+.4,y2=yb+3.35,y3=yb+2.75,D=1.5;const p=(a,b,c)=>f.ax?[x0+a,b,f.s>0?z1+c:z0-c]:[f.s>0?x1+c:x0-c,b,z0+a];const g=[p(t-A,y3,D),p(t+A,y3,D),p(t+A,y2,0),p(t-A,y2,0)];if(fl){[g[0],g[1]]=[g[1],g[0]];[g[2],g[3]]=[g[3],g[2]]}
     const nn=f.ax?[0,.93,f.s*.37]:[f.s*.37,.93,0];P.quad(...g,nn,c);P.quad(g[3],g[2],g[1],g[0],nn.map(v=>-v),c.map(v=>v*.6))}}}
 addCol(rm?{x0,x1,z0,z1,y0:GH-.1,h:H}:{x0,x1,z0,z1,h:H})}
function container(P,x,y,z,ax,col){const l=6.05,w=2.44,h=2.6,a=ax?l:w,b=ax?w:l;P.box(x-a/2,y,z-b/2,x+a/2,y+h,z+b/2,col);const n=Q>1?14:0;for(let i=0;i<n;i++){const t=-l/2+.3+i*(l-.6)/(n-1),c=col.map(v=>v*.8);if(ax){P.box(x+t-.08,y+.15,z-b/2-.04,x+t+.08,y+h-.15,z+b/2+.04,c)}else P.box(x-a/2-.04,y+.15,z+t-.08,x+a/2+.04,y+h-.15,z+t+.08,c)}}
function crane(P,x,z){const c=[.75,.3,.06];for(const [i,j] of[[-7,-9],[7,-9],[-7,9],[7,9]]){P.box(x+i-.6,0,z+j-.6,x+i+.6,34,z+j+.6,c);addCol({x0:x+i-.8,x1:x+i+.8,z0:z+j-.8,z1:z+j+.8,h:34})}for(const j of[-9,9]){P.box(x-7,14,z+j-.5,x+7,15.2,z+j+.5,c);P.box(x-7,33,z+j-.5,x+7,34.5,z+j+.5,c)}for(const i of[-7,7]){P.box(x+i-.5,33,z-9,x+i+.5,34.5,z+9,c);P.box(x+i-.4,9,z-9,x+i+.4,10,z+9,c)}
 P.box(x-26,35,z-3,x+42,36.6,z-2.2,c);P.box(x-26,35,z+2.2,x+42,36.6,z+3,c);for(let i=-26;i<42;i+=4)P.box(x+i,35.2,z-2.2,x+i+.3,35.6,z+2.2,c);P.box(x-1,36,z-1,x+1,52,z+1,c);P.box(x-14,34.5,z-3.4,x-6,39,z+3.4,[.6,.6,.58]);
 const b=new THREE.Mesh(),m=new THREE.Matrix4(),cy=new THREE.CylinderGeometry(.14,.14,1,5);const link=(a,e)=>{const A=new THREE.Vector3(...a),E=new THREE.Vector3(...e),d=E.clone().sub(A);m.compose(A.add(E).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize()),new THREE.Vector3(1,d.length(),1));P.geo(cy,m,c)};link([x,52,z],[x+40,36.5,z]);link([x,52,z],[x+20,36.5,z]);link([x,52,z],[x-25,36.5,z]);P.cyl(x,52,z,.4,.6,[1,.1,.05],6,.4,1);P.box(x+14,30,z-2,x+18,34,z+2,[.8,.8,.75],.25)}
function lamp(P,x,z,ox,oz){const v0=P.p.length/3;P.cyl(x,.1,z,.11,.9,[.1,.14,.14],8);P.cyl(x,1,z,.065,6.3,[.1,.14,.14],6,.05);const a=min(0,ox*1.7),b=max(0,ox*1.7),c=min(0,oz*1.7),d=max(0,oz*1.7);P.box(x+a-.04,7.2,z+c-.04,x+b+.04,7.3,z+d+.04,[.1,.14,.14]);const lx=x+ox*1.5,lz=z+oz*1.5;P.box(lx-.28,7.08,lz-.28,lx+.28,7.2,lz+.28,[.12,.15,.15]);P.box(lx-.22,7.03,lz-.22,lx+.22,7.08,lz+.22,[1,.72,.42],1);lampPts.push(lx,7,lz);const k=breakers[breakable(P,v0,'lamp',x,z,.16,7.3,85)];k.lp=lampPts.length-3;k.c=addCol({x,z,r:.14,h:7})}

const cuts=(a,b,s=Q===1?11:9)=>{const n=max(1,Math.ceil((b-a)/s-.01));return Array.from({length:n+1},(_,i)=>lerp(a,b,i/n))};
const roadV={p:[],n:[],uv:[],ri:[],ix:[]},pave={p:[],n:[],uv:[],ri:[],ix:[]};
function flat(T,x0,z0,x1,z1,y,uvf,ri){const X=cuts(x0,x1),Z=cuts(z0,z1),b=T.p.length/3,w=X.length;for(const z of Z)for(const x of X){T.p.push(x,y,z);T.n.push(0,1,0);T.uv.push(...uvf(x,z));T.ri.push(...ri)}for(let j=0;j+1<Z.length;j++)for(let i=0;i+1<w;i++){const a=b+j*w+i;T.ix.push(a+w,a+w+1,a+1,a+w,a+1,a)}}
/* a raised plot with rounded corners and a kerb, on a grid fine enough to follow the ground */
function slab(x0,z0,x1,z1,kind,rad){const T=pave,ri=[x0,z0,x1,z1],n=5,X=[x0,...cuts(x0+rad,x1-rad),x1],Z=[z0,...cuts(z0+rad,z1-rad),z1],V=(x,y,z,m)=>{T.p.push(x,y,z);T.n.push(...m);T.uv.push(kind,0);T.ri.push(...ri);return T.p.length/3-1},up=[0,1,0],w=X.length,h=Z.length,G=Z.map(z=>X.map(x=>V(x,.15,z,up)));
 for(let j=0;j+1<h;j++)for(let i=0;i+1<w;i++){if((i===0||i===w-2)&&(j===0||j===h-2))continue;const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];T.ix.push(d,c,b,d,b,a)}
 const rim=[];for(const [cx,cz,a] of[[x1-rad,z1-rad,0],[x0+rad,z1-rad,1],[x0+rad,z0+rad,2],[x1-rad,z0+rad,3]]){const o=V(cx,.15,cz,up);let p=-1;for(let i=0;i<=n;i++){const t=(a+i/n)*PI/2,q=[cx+cos(t)*rad,cz+sin(t)*rad,cos(t),sin(t)],k=V(q[0],.15,q[1],up);if(p>=0)T.ix.push(o,k,p);p=k;rim.push(q)}
  const s=a%2?Z:X,mid=(a===0||a===1?[...s].reverse():s).slice(2,-2);for(const v of mid)rim.push(a===0?[v,z1,0,1]:a===1?[x0,v,-1,0]:a===2?[v,z0,0,-1]:[x1,v,1,0])}
 const m=rim.length,k=T.p.length/3;for(const p of rim){V(p[0],.15,p[1],[p[2],0,p[3]]);V(p[0],-.06,p[1],[p[2],0,p[3]])}for(let i=0;i<m;i++){const a=k+i*2,c=k+((i+1)%m)*2;T.ix.push(a,c,a+1,c,c+1,a+1)}}
const nLamp=L=>max(1,floor(L/26+.5));
function buildCity(){
 const E=RX[NB]+HW,F=RZ[NB]+HW;for(const x of RX)for(const z of RZ)flat(roadV,x-HW-3.4,z-HW-3.4,x+HW+3.4,z+HW+3.4,-.012,()=>[0,0],[1,1,1,0]);
 for(let j=0;j<NN;j++)for(let i=0;i<NB;i++){const a=RX[i]+HW,b=RX[i+1]-HW,z=RZ[j];flat(roadV,a,z-HW,b,z+HW,0,(x,zz)=>[zz-z,x-a],[b-a,0,nLamp(b-a),0]);const c=RZ[i]+HW,d=RZ[i+1]-HW,x=RX[j];flat(roadV,x-HW,c,x+HW,d,0,(xx,zz)=>[x-xx,zz-c],[d-c,0,nLamp(d-c),1])}
 // quay ring
 slab(-EX,F,EX,EZ,2,.5);slab(-EX,-EZ,EX,-F,2,.5);slab(E,-F,EX,F,2,.5);slab(-EX,-F,-E,F,2,.5);
 const lvl=(P,Wl,x0,z0,x1,z1)=>{P.A=Wl.A=signW.A=x0==null?0:levelOf(x0,z0,x1,z1)};const wallM=[],propM=[];const add=(Wl,P,bk)=>{if(bk&&bk.kind!=='port')carve(bk,Wl.vols);const a=Wl.build('wall'),b=P.build('prop');if(a){const m=new THREE.Mesh(a,wallMat);m.castShadow=m.receiveShadow=true;scene.add(m)}if(b){const m=new THREE.Mesh(b,propMat);m.castShadow=m.receiveShadow=true;scene.add(m);P.mesh=m}};
 for(const b of blocks){const {x0,x1,z0,z1,i,j}=b,Wl=new Writer(),P=new Writer(),sp=SPECIAL[i+','+j];b.kind=sp||'city';blockNow=b;const lx=x1-x0,lz=z1-z0;
  slab(x0,z0,x1,z1,sp==='park'?1:sp==='port'||sp==='garage'?3:0,3.2);
  // street furniture along the kerb
  for(const [L,ax] of[[lx,1],[lz,0]]){const n=nLamp(L),s=L/n;for(let k=0;k<n;k++){const t=(k+.5)*s;if(ax){lamp(P,x0+t,z0+.6,0,-1);lamp(P,x0+t,z1-.6,0,1)}else{lamp(P,x0+.6,z0+t,-1,0);lamp(P,x1-.6,z0+t,1,0)}}
   if(sp!=='port')for(let t=9;t<L-8;t+=rr(8,13)){if(abs(((t/s)%1)-.5)*s<2.5)continue;for(const e of[0,1])if(R()<(sp==='park'?.5:.62)){treeSpots.push(ax?[x0+t,e?z1-1.1:z0+1.1]:[e?x1-1.1:x0+1.1,z0+t]);}}
   for(const e of[0,1]){for(let t=12;t<L-14;t+=6.1)if(R()<.42)parkedSpots.push(ax?{x:x0+t,z:e?z1+1.35:z0-1.35,h:e?-PI/2:PI/2}:{x:e?x1+1.35:x0-1.35,z:z0+t,h:e?0:PI});
    const f=(t,o)=>ax?[x0+t,e?z1-o:z0+o]:[e?x1-o:x0+o,z0+t];
    let v0=P.p.length/3;const B=(kind,x,z,r,h,m,c)=>{const k=breakers[breakable(P,v0,kind,x,z,r,h,m)];k.c=addCol(c);v0=P.p.length/3};let [a,c]=f(rr(7,L-7),.75);P.cyl(a,.15,c,.13,.62,[.6,.09,.05],8);P.cyl(a,.72,c,.15,.12,[.6,.09,.05],8,.06);B('hydrant',a,c,.18,.85,70,{x:a,z:c,r:.15,h:.8});
    [a,c]=f(rr(7,L-7),1);P.cyl(a,.15,c,.3,.95,[.07,.13,.12],10,.33);P.cyl(a,1.1,c,.34,.08,[.05,.08,.08],10);B('bin',a,c,.34,1.2,32,{x:a,z:c,r:.32,h:1.1});
    if(R()<.7){[a,c]=f(rr(9,L-9),1.6);const w=ax?1:.28,d=ax?.28:1;P.box(a-w,.55,c-d,a+w,.62,c+d,[.33,.2,.11]);P.box(a-w*.85,.15,c-d*.85,a+w*.85,.55,c+d*.85,[.1,.1,.1]);B('bench',a,c,.75,.62,45,{x0:a-w,x1:a+w,z0:c-d,z1:c+d,h:.6})}
    if(R()<.22&&L>50){[a,c]=f(L*.5+rr(-6,6)+7,1.7);const w=ax?2.1:.75,d=ax?.75:2.1;P.box(a-w,2.55,c-d,a+w,2.68,c+d,[.12,.2,.2]);for(const s1 of[-1,1])for(const s2 of[-1,1])P.box(a+s1*(w-.06)-.04,.15,c+s2*(d-.06)-.04,a+s1*(w-.06)+.04,2.6,c+s2*(d-.06)+.04,[.12,.16,.16]);const o=e?-1:1;if(ax)P.box(a-1.4,.6,c+(d-.35)*o-.2,a+1.4,.68,c+(d-.35)*o+.2,[.4,.25,.13]);else P.box(a+(w-.35)*o-.2,.6,c-1.4,a+(w-.35)*o+.2,.68,c+1.4,[.4,.25,.13]);P.box(a-w+.1,2.5,c-d+.1,a+w-.1,2.55,c+d-.1,[.9,.95,1],.35);addCol({x0:a-w,x1:a+w,z0:c-d,z1:c+d,h:2.6,y0:0})}}}
  streetKit(P,b,b.kind);
  const m=SW,X0=x0+m,X1=x1-m,Z0=z0+m,Z1=z1-m,cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(sp==='park'){for(let k=0;k<46;k++){const a=rr(X0+2,X1-2),c=rr(Z0+2,Z1-2),q=[(a-cx),(c-cz)],hs=[lx/2,lz/2],el=hypot(q[0]/(hs[0]*.62),q[1]/(hs[1]*.62));if(abs(el-1)*22<3||abs(q[0]*hs[1]/hs[0]-q[1])*.8<3||abs(q[0]*hs[1]/hs[0]+q[1])*.8<3)continue;treeSpots.push([a,c,rr(1,1.5)])}
   P.cyl(cx,.15,cz,6,.7,[.5,.48,.44],28);P.cyl(cx,.85,cz,5.4,.02,[.05,.16,.18],28);P.cyl(cx,.8,cz,.8,2.2,[.42,.4,.37],12,.4);P.cyl(cx,3,cz,1.7,.3,[.5,.48,.44],16,1.9);addCol({x:cx,z:cz,r:6,h:1})}
  else if(sp==='plaza'){lvl(P,Wl,cx-6,cz-6,cx+6,cz+6);// clock tower
   Wl.vol(cx-6,.05,cz-6,cx+6,40.15,cz+6,[.5,.4,.29],1,11,5,3);P.box(cx-6.6,40,cz-6.6,cx+6.6,41.2,cz+6.6,[.6,.55,.45]);Wl.vol(cx-5,41.2,cz-5,cx+5,52,cz+5,[.5,.4,.29],9,11,5,3);for(const [a,c] of[[0,1],[0,-1],[1,0],[-1,0]]){const g=new THREE.CylinderGeometry(3.6,3.6,.3,36);const mt=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(c?PI/2:0,0,a?PI/2:0)).setPosition(cx+a*5.1,46.5,cz+c*5.1);P.geo(g,mt,[.95,.9,.78],.35);const H=(l,an)=>{const q=new THREE.BoxGeometry(.28,l,.1);q.translate(0,l/2,0);const r=new THREE.Matrix4().makeRotationY(a?a*PI/2:c>0?0:PI).multiply(new THREE.Matrix4().makeRotationZ(an));r.setPosition(cx+a*5.35,46.5,cz+c*5.35);P.geo(q,r,[.05,.05,.05])};H(3,-.4);H(2,-2.2)}
   P.box(cx-5.6,52,cz-5.6,cx+5.6,53,cz+5.6,[.6,.55,.45]);P.geo(new THREE.ConeGeometry(7.4,13,4),new THREE.Matrix4().makeRotationY(PI/4).setPosition(cx,59.5,cz),[.12,.3,.27]);P.cyl(cx,66,cz,.12,4,[.7,.6,.3],6);addCol({x0:cx-6,x1:cx+6,z0:cz-6,z1:cz+6,h:60});lvl(P,Wl);
   for(let k=0;k<26;k++){const a=rr(X0,X1),c=rr(Z0,Z1);if(hypot(a-cx,c-cz)>15)treeSpots.push([a,c,rr(.8,1.1)])}}
  else if(sp==='spire'){lvl(P,Wl,cx-31,cz-28,cx+31,cz+28);let y=.15,r=25;Wl.vol(cx-31,.05,cz-28,cx+31,18,cz+28,[.36,.35,.33],3.5,5,3.6,2.8);roofKit(P,cx-31,cz-28,cx+31,cz+28,18);y=18;for(const h of[56,40,30,22]){Wl.vol(cx-r*.72,y,cz-r*.72,cx+r*.72,y+h,cz+r*.72,[.2,.31,.35],2,21,3.8,1.6);for(let k=-2;k<=2;k++)for(const s of[-1,1]){const t=k*r*.36;P.box(cx+t-.2,y,cz+s*r*.72-.3,cx+t+.2,y+h+2,cz+s*r*.72+.3,[.55,.52,.46]);P.box(cx+s*r*.72-.3,y,cz+t-.2,cx+s*r*.72+.3,y+h+2,cz+t+.2,[.55,.52,.46])}y+=h;P.box(cx-r*.74,y,cz-r*.74,cx+r*.74,y+.8,cz+r*.74,[.95,.85,.6],.18);r*=.78}P.cyl(cx,y,cz,2.4,34,[.6,.6,.58],10,.15);P.cyl(cx,y+34,cz,.5,1,[1,.1,.05],8,.5,1);addCol({x0:cx-31,x1:cx+31,z0:cz-28,z1:cz+28,h:180});lvl(P,Wl)}
  else if(sp==='port'){const cl=[[.42,.1,.07],[.08,.2,.32],[.5,.32,.08],[.1,.3,.22],[.42,.42,.4],[.35,.13,.2]];for(let a=X0+6;a<X1-28;a+=12)for(let c=Z0+5;c<Z1-4;c+=8.2){if(R()<.22)continue;const n=1+floor(R()*3.4);for(let y=0;y<n;y++)container(P,a+rr(-.15,.15),.15+y*2.62,c,1,pick(cl).map(v=>v*rr(.7,1.1)));addCol({x0:a-3.1,x1:a+3.1,z0:c-1.3,z1:c+1.3,h:n*2.62})}
   lvl(P,Wl,X1-19,Z0+4,X1,Z1-4);Wl.vol(X1-19,.05,Z0+4,X1,10,Z1-4,pick(PAL.ind),4,31,5,5);P.box(X1-19.4,10,Z0+3.6,X1+.4,10.6,Z1-3.6,[.35,.36,.36]);addCol({x0:X1-19,x1:X1,z0:Z0+4,z1:Z1-4,h:10});lvl(P,Wl)}
  else if(sp==='garage'){lvl(P,Wl,X0+2,Z0+2,X1-2,Z0+26);Wl.vol(X0+2,.05,Z0+2,X1-2,9.2,Z0+26,[.5,.23,.15],4,8,4.6,4);P.box(X0+1.6,9.2,Z0+1.6,X1-1.6,9.9,Z0+26.4,[.3,.3,.3]);addCol({x0:X0+2,x1:X1-2,z0:Z0+2,z1:Z0+26,h:9});for(let k=0;k<4;k++){const a=X0+14+k*13;P.box(a-4,.15,Z0+25.9,a+4,5,Z0+26.12,[.6,.6,.56]);for(let y=.6;y<5;y+=.55)P.box(a-4,y,Z0+26.12,a+4,y+.05,Z0+26.16,[.3,.3,.3])}
   const u=(28%4)/4,v=1-7/8-1/8;signW.quad([cx-9,6,Z0+26.3],[cx+9,6,Z0+26.3],[cx+9,8.8,Z0+26.3],[cx-9,8.8,Z0+26.3],[0,0,1],[1,1,1],[u,v,u+.25,v,u+.25,v+.125,u,v+.125]);lvl(P,Wl);for(let k=0;k<9;k++){const a=X0+6+k*7.5;P.cyl(a,.15,Z1-3,.35,.9,pick([[.1,.25,.4],[.5,.12,.06],[.08,.08,.08]]),12);addCol({x:a,z:Z1-3,r:.4,h:1})}}
  else if(sp==='ferry'||sp==='market'){const f=sp==='ferry';lvl(P,Wl,cx-28,cz-16,cx+28,cz+16);Wl.vol(cx-28,.05,cz-(f?18:14),cx+28,11.4,cz+(f?18:14),f?[.55,.56,.53]:[.42,.18,.12],f?3.5:.5,44,3.5,3.2);P.box(cx-31,11.4,cz-(f?21:17),cx+31,12.2,cz+(f?21:17),[.2,.34,.33]);addCol({x0:cx-28,x1:cx+28,z0:cz-(f?18:14),z1:cz+(f?18:14),h:11});
   const id=f?27:16,u=(id%4)/4,v=1-floor(id/4)/8-1/8,D=f?18.62:14.62;for(const s of[1,-1])P.box(cx-8.1,7.9,cz+(D-.17)*s-.15,cx+8.1,10.9,cz+(D-.17)*s+.15,[.16,.17,.17]);for(const s of[1,-1]){const q=[[cx-8*s,8,cz+D*s],[cx+8*s,8,cz+D*s],[cx+8*s,10.8,cz+D*s],[cx-8*s,10.8,cz+D*s]];signW.quad(...q,[0,0,s],[1,1,1],[u,v,u+.25,v,u+.25,v+.125,u,v+.125])}
   lvl(P,Wl);for(let k=0;k<(f?6:12);k++){const a=X0+6+k*(f?13:6.2),c=Z1-4;P.box(a-1.6,2.3,c-1.4,a+1.6,2.4,c+1.4,pick([[.5,.1,.07],[.75,.7,.6],[.1,.3,.28]]));for(const s of[-1,1])for(const t of[-1,1])P.cyl(a+s*1.5,.15,c+t*1.3,.04,2.2,[.3,.3,.3],5);P.box(a-1.4,.15,c-.6,a+1.4,1,c+.6,[.35,.22,.12]);for(let g=0;g<8;g++)P.box(a-1.3+g*.33,1,c-.5,a-1.05+g*.33,1.14,c+.5,pick([[.6,.2,.05],[.2,.35,.06],[.6,.45,.08],[.5,.06,.05]]));addCol({x0:a-1.6,x1:a+1.6,z0:c-1.3,z1:c+1.3,h:2.4})}}
  else{const k=downtown(cx,cz);if(k>.5&&R()<.62){const n=lx>85?2:1+floor(R()*2),mz=lz>84?2:1+floor(R()*2);for(let a=0;a<n;a++)for(let c=0;c<mz;c++){const g=1.6,A=lerp(X0,X1,a/n)+(a?g:0),B=lerp(X0,X1,(a+1)/n)-(a<n-1?g:0),D=lerp(Z0,Z1,c/mz)+(c?g:0),G=lerp(Z0,Z1,(c+1)/mz)-(c<mz-1?g:0),o=[];if(!c)o.push({ax:1,s:-1});if(c===mz-1)o.push({ax:1,s:1});if(!a)o.push({ax:0,s:-1});if(a===n-1)o.push({ax:0,s:1});building(Wl,P,A,D,B,G,o)}}
   else{const dp=rr(17,22);for(const s of[-1,1]){const a=s<0?Z0:Z1-dp;let x=X0;while(x<X1-6){let w=rr(12,23);if(X1-(x+w)<10)w=X1-x;const o=[{ax:1,s}];if(x===X0)o.push({ax:0,s:-1});if(x+w>=X1-.01)o.push({ax:0,s:1});building(Wl,P,x,a,x+w,a+dp,o);x+=w}}
    const za=Z0+dp+4,zb=Z1-dp-4;if(zb-za>12)for(const s of[-1,1]){const w=rr(16,20);let z=za;while(z<zb-6){let d=rr(12,20);if(zb-(z+d)<9)d=zb-z;building(Wl,P,s<0?X0:X1-w,z,s<0?X0+w:X1,z+d,[{ax:0,s}]);z+=d}}
    for(let q=0;q<4;q++)treeSpots.push([rr(cx-10,cx+10),rr(za+2,max(za+3,zb-2)),rr(.8,1.2)])}}
  add(Wl,P,b)}
 { // quay: railings, trees, landmarks out on the water
  const Wl=new Writer(),P=new Writer(),rail=[.16,.24,.24];for(const s of[-1,1]){for(const y of[.6,.95,1.25]){P.box(-EX+.8,y,s*(EZ-.8)-.03,EX-.8,y+.05,s*(EZ-.8)+.03,rail);P.box(s*(EX-.8)-.03,y,-EZ+.8,s*(EX-.8)+.03,y+.05,EZ-.8,rail)}
   for(let t=-EX+1;t<EX;t+=3)P.box(t-.05,.15,s*(EZ-.8)-.05,t+.05,1.3,s*(EZ-.8)+.05,rail);for(let t=-EZ+1;t<EZ;t+=3)P.box(s*(EX-.8)-.05,.15,t-.05,s*(EX-.8)+.05,1.3,t+.05,rail);
   P.box(-EX,-3,s*EZ-.5,EX,.1,s*EZ+.5,[.25,.25,.23]);P.box(s*EX-.5,-3,-EZ,s*EX+.5,.1,EZ,[.25,.25,.23]);
   for(let t=-EX+20;t<EX-10;t+=17){treeSpots.push([t+rr(-2,2),s*(F+13+rr(-2,2)),rr(1,1.3)]);if(R()<.6)lamp(P,t+8,s*(F+22),0,-s)}for(let t=-EZ+40;t<EZ-40;t+=17){if(s>0&&t>0)continue;treeSpots.push([s*(E+13+rr(-2,2)),t+rr(-2,2),rr(1,1.3)]);if(R()<.6)lamp(P,s*(E+22),t+8,-s,0)}}
  crane(P,E+18,RZ[5]+30);crane(P,E+18,RZ[6]+40);
  // lighthouse
  const lx=-EX+16,lz=EZ-16;for(let k=0;k<6;k++)P.cyl(lx,.15+k*5,lz,4.4-k*.36,5,k%2?[.75,.73,.68]:[.55,.09,.06],24,4.4-(k+1)*.36);P.cyl(lx,30,lz,3.4,.5,[.2,.2,.2],24);P.cyl(lx,30.5,lz,1.7,3,[1,.9,.65],16,1.7,.9);P.cyl(lx,33.5,lz,2.4,2.2,[.5,.08,.05],20,.1);addCol({x:lx,z:lz,r:4.6,h:30});
  // ferry at the south slip
  const fx=RX[3]+44,fz=EZ+15;P.box(fx-34,-1.5,fz-8,fx+34,3.2,fz+8,[.08,.2,.21]);Wl.vol(fx-30,3.2,fz-7,fx+30,9.2,fz+7,[.8,.79,.74],3,61,3,2.4);Wl.vol(fx-22,9.2,fz-5.5,fx+20,12.2,fz+5.5,[.8,.79,.74],3,62,3,2.4);P.box(fx-31,9,fz-7.6,fx+31,9.25,fz+7.6,[.7,.7,.66]);P.cyl(fx-4,12.2,fz,2,5,[.75,.2,.1],16,1.7);
  // bridge heading for the mainland, closed at the island end
  const bz=RZ[2],col=[.36,.13,.09];P.box(-1500,9,bz-8,-EX-60,10.4,bz+8,[.25,.25,.25]);P.geo(new THREE.BoxGeometry(66,1.4,16),new THREE.Matrix4().makeRotationZ(-.138).setPosition(-EX-28,5,bz),[.25,.25,.25]);for(const tx of[-EX-170,-EX-560]){for(const s of[-1,1]){P.box(tx-2,-4,bz+s*9-1.6,tx+2,72,bz+s*9+1.6,col)}for(const y of[30,52,70])P.box(tx-1.5,y,bz-9,tx+1.5,y+3,bz+9,col)}
  const cy=new THREE.CylinderGeometry(.35,.35,1,5),mm=new THREE.Matrix4(),up=new THREE.Vector3(0,1,0);const link=(x0,y0,x1,y1,z,r)=>{const d=new THREE.Vector3(x1-x0,y1-y0,0),l=d.length();mm.compose(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,z),new THREE.Quaternion().setFromUnitVectors(up,d.normalize()),new THREE.Vector3(r,l,r));P.geo(cy,mm,col)};
  for(const s of[-1,1]){const pts=[];for(let k=0;k<=24;k++){const x=-EX-60-k*30;let y;const a=-EX-170,b=-EX-560;y=x>a?lerp(72,12,(x-a)/110):x>b?72-58*(1-((x-(a+b)/2)/195)**2):lerp(72,12,(b-x)/220);pts.push([x,max(y,11)])}for(let k=0;k<24;k++){link(...pts[k],...pts[k+1],bz+s*9,1);link(pts[k][0],10,pts[k][0]+.01,pts[k][1],bz+s*9,.35)}}
  P.box(-EX+.5,.15,bz-9,-EX+1.3,1.4,bz+9,[.6,.12,.07]);add(Wl,P)}
 const mk=(T,mat)=>{const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',T.p,3);A('normal',T.n,3);A('ruv',T.uv,2);A('ri',T.ri,4);g.setIndex(T.ix);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m)};mk(roadV,roadMat);mk(pave,paveMat);
 finishRooms();
 const sg=new THREE.Mesh(signW.build('sign'),signMat);sg.receiveShadow=true;scene.add(sg);
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),waterMat);sea.rotation.x=-PI/2;sea.position.y=-1.6;scene.add(sea);
 // far shore: hills with a dusting of lights
 {const n=140,p=[],c=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*2*PI,h=40+170*nzJS(i*.13)*nzJS(i*.41+9);for(const [r,y] of[[1650,-3],[1800,h*.55],[2150,h]]){p.push(cos(a)*r,y,sin(a)*r);c.push(.05,.085,.07)}}for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=i*3+k,b=a+3;ix.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();scene.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide})));
  const q=[];for(let i=0;i<900;i++){const a=R()*2*PI;q.push(cos(a)*rr(1640,1700),rr(2,24),sin(a)*rr(1640,1700))}pts(q,9,[1,.72,.42],.8)}
 LAMPG=pts(lampPts,isTouch?3.4:3,[1,.66,.34],.55);
}
const nzJS=x=>{const i=floor(x),f=x-i,h=n=>{const s=sin(n*127.1)*43758.5453;return s-floor(s)};return lerp(h(i),h(i+1),f*f*(3-2*f))};
/* soft halos that only show at night */
function pts(arr,size,col,op){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...U,s:{value:size},c:{value:new THREE.Vector3(...col)},o:{value:op},vh:VH},vertexShader:WGL+'uniform float s,vh;varying float f;void main(){vec4 v=viewMatrix*warpV(modelMatrix*vec4(position,1.));gl_Position=projectionMatrix*v;gl_Position.z-=.0004*gl_Position.w;gl_PointSize=clamp(s*vh*projectionMatrix[1][1]/max(-v.z,.1),1.5,vh*.5);f=clamp(-v.z/6.,0.,1.);}',fragmentShader:'uniform float uNight,o;uniform vec3 c;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),3.);if(uNight<.02||a<.004)discard;gl_FragColor=vec4(c*(a+smoothstep(.14,.0,d)*1.6)*uNight*o*f,1.);}'});const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);return p}
const VH={value:400};

/* trees: a trunk plus crossed leaf cards */
function buildTrees(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r2=mkRng(5);x.fillStyle='rgb(96,110,48)';x.globalAlpha=.004;x.fillRect(0,0,256,256);x.globalAlpha=1;for(let i=0;i<1500;i++){const a=r2()*2*PI,r=pow3(r2())**1.6*(78+34*sin(a*3+1)*cos(a*5));x.save();x.translate(128+cos(a)*r,128+sin(a)*r);x.rotate(r2()*7);const v=r2();x.fillStyle=`rgb(${70+v*90|0},${92+v*70|0},${30+v*30|0})`;x.beginPath();x.ellipse(0,0,5.6,2.5,0,0,7);x.fill();x.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const parts=[],col=(g,a)=>{const n=g.attributes.position.count,k=new Float32Array(n*3);for(let i=0;i<n;i++)k.set(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(k,3));return g.index?g.toNonIndexed():g};
 const n=Q===1?26:Q===2?44:64,r=mkRng(8);for(let i=0;i<n;i++){const u=r()*2-1,a=r()*2*PI,k=pow3(r())*1.0,s=sqrt(1-u*u),px=cos(a)*s*k*1.7,pz=sin(a)*s*k*1.7,py=4.6+u*k*1.75,z=1.5+r()*.8,g=new THREE.PlaneGeometry(z,z);g.rotateX(r()*3);g.rotateY(r()*6);g.translate(px,py,pz);const N=g.attributes.normal;for(let q=0;q<4;q++){const v=new THREE.Vector3(px,(py-4.2)*1.1+.5,pz).normalize();N.setXYZ(q,v.x,v.y,v.z)}const sh=.55+.45*sstep(2.8,6.2,py);parts.push(col(g,[sh,sh,sh]))}
 const tex=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.5,.5);return g};const tr=(a,b,h,e,y,z)=>{const g=tex(new THREE.CylinderGeometry(b,a,h,6));g.translate(0,h/2,0);g.rotateZ(e);g.translate(0,y,0);g.rotateY(z);return col(g,[.45,.36,.42])};parts.push(tr(.15,.1,3.6,0,0,0),tr(.07,.03,1.8,.6,3,.4),tr(.07,.03,1.8,.65,2.8,2.4),tr(.07,.03,1.7,.55,3.1,4.4));
 const g=mergeGeometries(parts),m=new THREE.MeshStandardMaterial({map:t,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:.9});const oldc=m.onBeforeCompile;
 patch(m,{key:'tree',vert:`{vec3 w=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float k=max(position.y-2.,0.)*.022;transformed.x+=sin(uTime*1.3+w.x)*k+uStorm*k*(4.+2.5*sin(uTime*3.7+w.x+position.y));transformed.z+=cos(uTime*1.1+w.z*1.3+position.x)*k*(1.+2.2*uStorm)+uStorm*k*1.4*sin(uTime*5.3+position.x*3.);}`,body:'gR=.85;gE=diffuseColor.rgb*vec3(1.,.62,.3)*uNight*.16;'});
 const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime,uStorm;')};
 const reg=new Map();for(const s of treeSpots){const k=floor(s[0]/210)+','+floor(s[1]/210);(reg.get(k)||reg.set(k,[]).get(k)).push(s);addCol({x:s[0],z:s[1],r:.2,h:4})}
 const o=new THREE.Object3D(),cc=C(0);for(const a of reg.values()){const im=new THREE.InstancedMesh(g,m,a.length);a.forEach((s,i)=>{const z=(s[2]||1)*rr(.85,1.2);o.position.set(s[0],.1,s[1]);o.rotation.y=R()*6;o.scale.set(z,z*rr(.9,1.15),z);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,cc.setHSL(rr(.08,.24)-.02,rr(.1,.4),rr(.6,.85)))});im.userData.noAO=1;im.castShadow=true;im.receiveShadow=true;im.computeBoundingSphere();scene.add(im)}}
const pow3=v=>Math.cbrt(v);

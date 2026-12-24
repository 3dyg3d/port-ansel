
/* ---------- the lie of the land ----------
   The city is simulated on a flat, square plan, which keeps streets, traffic and collisions simple. What you see is that plan bent:
   streets curve and hills rise. Everything is drawn relative to the camera, so that whatever is next to you is exactly where the plan has it. */
const BEND={L:470,S:450,a:[-.06,.165],b:[.045,-.03],Ax:10,kx:.0205,px:.6,Az:8.6,kz:.0225,pz:2.1},
 HILLS=[[-205,-205,25,92],[225,-150,22,84],[10,-285,17,66],[-340,60,18,70],[335,85,17,64],[25,60,12,125]]; // x, z, height, spread
const bendXZ=(x,z,o)=>{const B=BEND,a=clamp(x,-B.L,B.L),b=clamp(z,-B.L,B.L),u=a/B.S,v=b/B.S,u2=u*u-v*v,v2=2*u*v,u3=u2*u-v2*v,v3_=u2*v+v2*u;
 o[0]=B.S*(u+B.a[0]*u2-B.a[1]*v2+B.b[0]*u3-B.b[1]*v3_)+B.Ax*sin(B.kx*b+B.px)+x-a;o[1]=B.S*(v+B.a[0]*v2+B.a[1]*u2+B.b[0]*v3_+B.b[1]*u3)+B.Az*sin(B.kz*a+B.pz)+z-b;return o};
const shore=v=>1-sstep(225,430,abs(v)),hillY=(x,z)=>{let h=0;for(const [a,b,A,s] of HILLS)h+=A*exp(-((x-a)**2+(z-b)**2)/(2*s*s));return h*shore(x)*shore(z)};
const slopeAt=(x,z,o=[0,0])=>{o[0]=(hillY(x+1,z)-hillY(x-1,z))/2;o[1]=(hillY(x,z+1)-hillY(x,z-1))/2;return o};
/* how the plan is turned and stretched at one spot: a, b, c, d of the matrix that takes plan steps to map steps */
const jacAt=(x,z)=>{const e=.5,p=bendXZ(x+e,z,[0,0]),q=bendXZ(x-e,z,[0,0]),r=bendXZ(x,z+e,[0,0]),s=bendXZ(x,z-e,[0,0]);return[p[0]-q[0],r[0]-s[0],p[1]-q[1],r[1]-s[1]]};
const mapYaw=(x,z,h)=>{const J=jacAt(x,z),a=sin(h),b=cos(h);return atan2(J[0]*a+J[1]*b,J[2]*a+J[3]*b)};
/* walking or driving dead straight means turning a little on the plan */
const bendTurn=(x0,z0,x1,z1,h)=>{const d=hypot(x1-x0,z1-z0);if(d<1e-5||d>5)return 0;const J=jacAt(x0,z0),K=jacAt(x1,z1),a=sin(h),b=cos(h),X=J[0]*a+J[1]*b,Z=J[2]*a+J[3]*b,D=K[0]*K[3]-K[1]*K[2];return wrapA(atan2((K[3]*X-K[1]*Z)/D,(K[0]*Z-K[2]*X)/D)-h)};
const WU={uWc:{value:new THREE.Vector4()},uWp:{value:new THREE.Vector2()},uWJ:{value:new THREE.Vector4(1,0,0,1)}};Object.assign(U,WU);
const WP={x:1e9,z:0,h:0,w:[0,0],J:[1,0,0,1],yaw:0};
function setWarp(x,z){if(x===WP.x&&z===WP.z)return;WP.x=x;WP.z=z;WP.h=hillY(x,z);bendXZ(x,z,WP.w);const J=jacAt(x,z),D=J[0]*J[3]-J[1]*J[2];WP.J=[J[3]/D,-J[1]/D,-J[2]/D,J[0]/D];WP.yaw=mapYaw(x,z,PI/4)-PI/4;WU.uWc.value.set(WP.w[0],WP.w[1],WP.h,0);WU.uWp.value.set(x,z);WU.uWJ.value.set(...WP.J)}
const wT=[0,0];
/* plan position to where it is drawn */
function rel(v){const d=hypot(v.x-WP.x,v.z-WP.z),k=sstep(.4,3,d);v.y+=(hillY(v.x,v.z)-WP.h)*k;bendXZ(v.x,v.z,wT);const a=wT[0]-WP.w[0],b=wT[1]-WP.w[1],J=WP.J;v.x=lerp(v.x,WP.x+J[0]*a+J[1]*b,k);v.z=lerp(v.z,WP.z+J[2]*a+J[3]*b,k);return v}
/* and back again, for aiming */
function unrel(v){const tx=v.x,ty=v.y,tz=v.z;for(let i=0;i<4;i++){v.y=0;const x=v.x,z=v.z;rel(v);const ex=v.x-tx,ez=v.z-tz;v.x=x-ex;v.z=z-ez}const k=sstep(.4,3,hypot(v.x-WP.x,v.z-WP.z));v.y=ty-(hillY(v.x,v.z)-WP.h)*k;return v}
const F=v=>{const s=String(v);return/[.e]/.test(s)?s:s+'.'};
const WGL=`
uniform vec4 uWc,uWJ;uniform vec2 uWp;
vec2 bendW(vec2 p){vec2 c=clamp(p,-${F(BEND.L)},${F(BEND.L)}),u=c/${F(BEND.S)},s=vec2(u.x*u.x-u.y*u.y,2.*u.x*u.y),t=vec2(s.x*u.x-s.y*u.y,s.x*u.y+s.y*u.x);
return ${F(BEND.S)}*(u+vec2(${F(BEND.a[0])}*s.x-(${F(BEND.a[1])})*s.y,${F(BEND.a[0])}*s.y+(${F(BEND.a[1])})*s.x)+vec2(${F(BEND.b[0])}*t.x-(${F(BEND.b[1])})*t.y,${F(BEND.b[0])}*t.y+(${F(BEND.b[1])})*t.x))+vec2(${F(BEND.Ax)}*sin(${F(BEND.kx)}*c.y+${F(BEND.px)}),${F(BEND.Az)}*sin(${F(BEND.kz)}*c.x+${F(BEND.pz)}))+p-c;}
float hillW(vec2 p){vec2 m=1.-smoothstep(225.,430.,abs(p)),d;float k=m.x*m.y;if(k<=0.)return 0.;float h=0.;${HILLS.map(([x,z,A,s])=>`d=p-vec2(${F(x)},${F(z)});h+=${F(A)}*exp(-dot(d,d)*${(1/(2*s*s)).toFixed(9)});`).join('')}return h*k;}
vec3 warpA(vec3 p,float a){float k=smoothstep(.4,3.,distance(p.xz,uWp)),h=hillW(p.xz);if(a>0.)h=mix(h,a-100.,clamp((p.y-.15)/4.4,0.,1.));vec2 d=bendW(p.xz)-uWc.xy;return vec3(mix(p.x,uWp.x+uWJ.x*d.x+uWJ.y*d.y,k),p.y+(h-uWc.z)*k,mix(p.z,uWp.y+uWJ.z*d.x+uWJ.w*d.y,k));}
vec4 warpV(vec4 p){return vec4(warpA(p.xyz,0.),1.);}
`;
/* every built-in shader bends what it draws; "ah" is the level of the building a point belongs to (plus 100), so that upper floors stay level on a slope */
THREE.ShaderChunk.logdepthbuf_pars_vertex+='\n#ifndef WARPED\n#define WARPED\nattribute float ah;'+WGL+'#endif\n';
const plainPV=THREE.ShaderChunk.project_vertex,plainWP=THREE.ShaderChunk.worldpos_vertex;
THREE.ShaderChunk.project_vertex=`#ifdef WARPED
vec4 warpP=vec4(transformed,1.);
#ifdef USE_INSTANCING
warpP=instanceMatrix*warpP;
#endif
warpP=modelMatrix*warpP;warpP.xyz=warpA(warpP.xyz,ah);vec4 mvPosition=viewMatrix*warpP;gl_Position=projectionMatrix*mvPosition;
#else
${plainPV}
#endif`;
THREE.ShaderChunk.worldpos_vertex=`#ifdef WARPED
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition=warpP;
#endif
#else
${plainWP}
#endif`;
THREE.Material.prototype.onBeforeCompile=function(s){Object.assign(s.uniforms,WU)};
const fSph=new THREE.Sphere();
THREE.Frustum.prototype.intersectsObject=function(o){if(o.boundingSphere!==undefined){if(o.boundingSphere===null)o.computeBoundingSphere();fSph.copy(o.boundingSphere)}else{const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();fSph.copy(g.boundingSphere)}fSph.applyMatrix4(o.matrixWorld);if(o.parent&&fSph.radius<1200){rel(fSph.center);fSph.radius=fSph.radius*1.45+4}return this.intersectsSphere(fSph)};
/* the level a building stands at: near the top of its plot, so that no shopfront is buried */
const levelOf=(x0,z0,x1,z1)=>{const c=[hillY(x0,z0),hillY(x1,z0),hillY(x0,z1),hillY(x1,z1)];return max(hillY((x0+x1)/2,(z0+z1)/2),max(...c)-.8)+100};

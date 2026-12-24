
/* ---------- simulation: vehicles, traffic, people, police ---------- */
const cars=[],peds=[];
const me={x:0,z:0,y:.15,vy:0,h:0,v:0,ph:0,amp:0,car:null,hp:100,yaw:0,pitch:.14,cash:store.get('cash')??250,heat:0,cool:0,bust:0,ko:0};
const inp={x:0,y:0,run:0,gas:0,brake:0,steer:0,hand:0,jump:0,horn:0};
let camMode=0,time=0,mode='menu';
const fwd=h=>[sin(h),cos(h)];
function mkCar(type,x,z,h,m='parked'){const S=TYPES[type],c={type,S,x,z,h,vx:0,vz:0,w:0,steer:0,spin:0,hp:100,mode:m,col:C(S.cols[floor(rnd()*S.cols.length)]),roll:0,pit:0,stuck:0,y:0,seen:0};cars.push(c);return c}
const TRAFFIC_T=['sedan','sedan','hatch','hatch','suv','van','coupe','taxi','taxi'];
const lightState=(t=time)=>{const p=t%26;return p<11?0:p<13?1:p<24?2:3}; // 0 x-green 1 x-amber 2 z-green 3 z-amber
const DX=[1,0,-1,0],DZ=[0,1,0,-1],okNode=(i,j)=>i>=0&&j>=0&&i<NN&&j<NN;
const LANE=2.05,NR=10.2;
function laneStart(c){const i=c.i,j=c.j,d=c.d;c.len=(d%2?abs(RZ[j+DZ[d]]-RZ[j]):abs(RX[i+DX[d]]-RX[i]))-2*NR;c.ax=RX[i]+DX[d]*NR-DZ[d]*LANE;c.az=RZ[j]+DZ[d]*NR+DX[d]*LANE;c.s=0;c.turn=null}
function spawnTraffic(px,pz,police){for(let t=0;t<14;t++){let i=floor(rnd()*NN),j=floor(rnd()*NN);const d=floor(rnd()*4);if(police)for(let g=0;g<30&&(hypot(RX[i]-px,RZ[j]-pz)<62||hypot(RX[i]-px,RZ[j]-pz)>160);g++){i=floor(rnd()*NN);j=floor(rnd()*NN)}if(!okNode(i+DX[d],j+DZ[d]))continue;const q=hypot(RX[i]-px,RZ[j]-pz);if(q<(mode==='menu'||time<2?0:police?62:75)||q>(police?160:Q===1?170:240))continue;const c={i,j,d};laneStart(c);c.s=rnd()*c.len;const x=c.ax+DX[d]*c.s,z=c.az+DZ[d]*c.s;if(police&&(me.car?.vf||0)>9&&(x-px)*sin(me.car.h)+(z-pz)*cos(me.car.h)<20)continue;if(hypot(x-px,z-pz)<(time<2?12:60)||cars.some(o=>hypot(o.x-x,o.z-z)<9))continue;
 const k=mkCar(police?'police':TRAFFIC_T[floor(rnd()*TRAFFIC_T.length)],x,z,atan2(DX[d],DZ[d]),police?'cop':'drive');Object.assign(k,c,{vx:DX[d]*(police?14:7),vz:DZ[d]*(police?14:7),v:7,vt:9+rnd()*4.5});return k}}
/* anything solid just ahead? */
function ahead(c,look){const [fx,fz]=fwd(c.h);let best=99;const chk=(x,z,r)=>{const dx=x-c.x,dz=z-c.z,f=dx*fx+dz*fz;if(f<0||f>look)return;if(abs(dx*fz-dz*fx)<r)best=min(best,f)};for(const o of cars)if(o!==c&&abs(o.x-c.x)<40&&abs(o.z-c.z)<40&&o.mode!=='parked')chk(o.x,o.z,1.75);if(!me.car)chk(me.x,me.z,1.6);for(const p of peds)if(p.st!==3)chk(p.x,p.z,1.3);return best}
function driveAI(c,dt){let want=c.vt;const g=ahead(c,9+c.v*1.1)-c.S.L*.5;if(g<90){want=min(want,max(0,(g-3.4)*.9));if(c.v<.4){c.stuck+=dt;if(c.stuck>7){want=3;if(c.stuck>9)c.stuck=0}}}else c.stuck=0;
 if(!c.turn){const left=c.len-c.s,L=lightState(),go=c.d%2?L===2:L===0;if(!go&&left<26&&left>.5)want=min(want,max(0,left*.55-.3));if(left<14)want=min(want,7.5)}else want=min(want,c.turn.k===c.d?9:5.4);
 c.v+=clamp(want-c.v,-9*dt,3*dt);if(c.v<0)c.v=0;c.brk=want<c.v-.5||c.v<.3;
 if(!c.turn){c.s+=c.v*dt;if(c.s>=c.len){const i=c.i+DX[c.d],j=c.j+DZ[c.d],op=[0,1,3].map(k=>(c.d+k)%4).filter(k=>okNode(i+DX[k],j+DZ[k]));const k=op.length>1&&op[0]===c.d&&rnd()<.6?c.d:op[floor(rnd()*op.length)];const x0=c.ax+DX[c.d]*c.len,z0=c.az+DZ[c.d]*c.len,x1=RX[i]+DX[k]*NR-DZ[k]*LANE,z1=RZ[j]+DZ[k]*NR+DX[k]*LANE;const st=k===c.d,mx=st?(x0+x1)/2:c.d%2?x0:x1,mz=st?(z0+z1)/2:c.d%2?z1:z0;c.turn={p:[x0,z0,mx,mz,x1,z1],t:0,k,i,j,l:st?hypot(x1-x0,z1-z0):hypot(x1-x0,z1-z0)*1.12}}
  else{c.x+=clamp(c.ax+DX[c.d]*c.s-c.x,-1.2*dt*60,1.2*dt*60)*.35;c.z+=clamp(c.az+DZ[c.d]*c.s-c.z,-1.2*dt*60,1.2*dt*60)*.35;c.h+=wrapA(atan2(DX[c.d],DZ[c.d])-c.h)*min(1,dt*8);c.steer=0}}
 if(c.turn){const T=c.turn;T.t+=c.v*dt/T.l;const t=min(T.t,1),u=1-t,p=T.p;c.x=u*u*p[0]+2*u*t*p[2]+t*t*p[4];c.z=u*u*p[1]+2*u*t*p[3]+t*t*p[5];const dx=2*u*(p[2]-p[0])+2*t*(p[4]-p[2]),dz=2*u*(p[3]-p[1])+2*t*(p[5]-p[3]);const nh=atan2(dx,dz),q=wrapA(nh-c.h);c.steer=clamp(q/max(dt,.01)*.25,-.5,.5);c.h=nh;if(T.t>=1){c.i=T.i;c.j=T.j;c.d=T.k;laneStart(c)}}
 const [fx,fz]=fwd(c.h);c.vx=fx*c.v;c.vz=fz*c.v}
/* arcade tyre model: forward speed, sideways slip, and a turn rate capped by grip */
function physCar(c,thr,brk,st,hand,dt){const S=c.S,[fx,fz]=fwd(c.h);let vf=c.vx*fx+c.vz*fz,vl=c.vx*fz-c.vz*fx;const wet=1-.24*W.wet;const dead=c.hp<=0;if(dead)thr=0;
 const a0=vf;let a=0;if(thr>0)a+=vf<-1?14*thr:S.acc*thr*max(0,1-(vf/S.vm)**2)*(vf<14?1.12:1);if(brk>0)a-=vf>.6?15*wet*brk:(vf>-11?5.2*brk:0);a-=vf*.045+sign(vf)*min(abs(vf)*2,thr||brk?.2:1.3);if(hand)a-=sign(vf)*min(abs(vf)*4,7);vf+=a*dt;
 const lim=lerp(.6,.085,sstep(3,38,abs(vf)));c.steer+=clamp(st*lim-c.steer,-2.6*dt,2.6*dt);let w=-vf*Math.tan(c.steer)/S.wb;const cap=(hand?15:11.5)*wet/max(abs(vf),3);w=clamp(w,-cap,cap);c.w+=(w*(hand&&abs(vf)>6?1.55:1)-c.w)*min(1,dt*(hand?5:10));
 const grip=(hand?1.5:7.5)*wet;vl*=exp(-grip*dt);c.slip=abs(vl);c.h+=c.w*dt;const [gx,gz]=fwd(c.h);
 // keep the old travel direction for a moment, which is what makes the back end slide
 const nv=[fx*vf+fz*vl,fz*vf-fx*vl],s2=nv[0]*gx+nv[1]*gz,l2=nv[0]*gz-nv[1]*gx;c.vx=gx*s2+gz*l2;c.vz=gz*s2-gx*l2;const px=c.x,pz=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;c.vf=vf;{const s=slopeAt(c.x,c.z);if(abs(vf)>.6||thr){c.vx-=9.81*s[0]*dt;c.vz-=9.81*s[1]*dt}if(c===me.car){const k=bendTurn(px,pz,c.x,c.z,c.h),X=c.vx*cos(k)+c.vz*sin(k);c.vz=c.vz*cos(k)-c.vx*sin(k);c.vx=X;c.h+=k;if(!vrOn())me.yaw+=k}}
 c.roll+=(clamp(c.w*vf*.0075,-.075,.075)-c.roll)*min(1,dt*6);c.pit+=(clamp(-(vf-a0)/max(dt,.001)*.0035,-.045,.045)-c.pit)*min(1,dt*6);c.brk=brk>0&&vf>.2||hand;
 wallHit(c)}
function wallHit(c){const [fx,fz]=fwd(c.h),q=c.S.L*.5-c.S.W*.95;let hx=0,hz=0,tq=0;for(const o of[q,0,-q]){const p={x:c.x+fx*o,z:c.z+fz*o},r=pushOut(p,c.S.W*.95);if(r){c.x+=r[0];c.z+=r[1];hx+=r[0];hz+=r[1];tq+=o*(r[0]*fz-r[1]*fx)}}
 if(hx||hz){const l=hypot(hx,hz)||1,nx=hx/l,nz=hz/l,vn=c.vx*nx+c.vz*nz;if(vn<0){c.vx-=nx*vn*1.25;c.vz-=nz*vn*1.25;c.h+=clamp(tq*1.4,-.12,.12);bang(c,-vn)}}}
function bang(c,v){if(v<2.2)return;const d=v*v*.11*(c.type==='police'?.6:1);c.hp=max(0,c.hp-d);if(c===me.car){shake=min(.5,v*.03);me.lastHit=time;if(v>13)me.hp-=v-11}if(hypot(c.x-me.x,c.z-me.z)<70)sfx.crash(clamp(v/16,.12,1)*(1-hypot(c.x-me.x,c.z-me.z)/80));if(v>6)for(let i=0;i<4;i++)puff(c.x,.6,c.z,.5)}
let shake=0;
function carPairs(){for(let a=0;a<cars.length;a++){const A=cars[a];if(!A.near)continue;for(let b=a+1;b<cars.length;b++){const B=cars[b];if(!B.near||(A.mode==='parked'&&B.mode==='parked')||(A.mode==='drive'&&B.mode==='drive'))continue;if(abs(A.x-B.x)>6||abs(A.z-B.z)>6)continue;
  const [ax,az]=fwd(A.h),[bx,bz]=fwd(B.h),qa=A.S.L*.5-A.S.W,qb=B.S.L*.5-B.S.W;let done=0;for(const o of[qa,0,-qa])for(const p of[qb,0,-qb]){if(done)break;const dx=B.x+bx*p-A.x-ax*o,dz=B.z+bz*p-A.z-az*o,d=hypot(dx,dz)||.01,ov=A.S.W+B.S.W-d;if(ov<=0)continue;done=1;const nx=dx/d,nz=dz/d,ma=1/A.S.mass,mb=1/B.S.mass,k=ov/(ma+mb);A.x-=nx*k*ma;A.z-=nz*k*ma;B.x+=nx*k*mb;B.z+=nz*k*mb;
   const rv=(B.vx-A.vx)*nx+(B.vz-A.vz)*nz;if(rv<0){const J=-1.3*rv/(ma+mb);A.vx-=J*nx*ma;A.vz-=J*nz*ma;B.vx+=J*nx*mb;B.vz+=J*nz*mb;A.w+=clamp((o*(-nx*az+nz*ax))*J*.05,-1.5,1.5);B.w+=clamp((p*(nx*bz-nz*bx))*J*.05,-1.5,1.5);bang(A,-rv*.8);bang(B,-rv*.8);
    for(const c of[A,B])if(c.mode==='drive'||c.mode==='parked'){c.was=c.mode;c.mode='loose';c.lt=0}
    if((A===me.car&&B.type==='police')||(B===me.car&&A.type==='police')){if(-rv>5)crime(1,'Hit a patrol car')}else if((A===me.car&&B.was==='drive')||(B===me.car&&A.was==='drive')){if(-rv>12&&rnd()<.5)crime(1,'Dangerous driving')}}}}}}
function loose(c,dt){physCar(c,0,0,0,0,dt);c.vx*=1-1.6*dt;c.vz*=1-1.6*dt;c.w*=1-2*dt;c.lt+=dt;if(hypot(c.vx,c.vz)<.4&&c.lt>4&&c.was==='drive'&&c.hp>35){ // find the nearest lane and drive on
  let b=1e9,q;for(let i=0;i<NN;i++)for(let j=0;j<NN;j++)for(let d=0;d<4;d++){if(!okNode(i+DX[d],j+DZ[d]))continue;if(abs(RX[i]-c.x)>140||abs(RZ[j]-c.z)>140)continue;const t={i,j,d};laneStart(t);const s=(c.x-t.ax)*DX[d]+(c.z-t.az)*DZ[d];if(s<0||s>t.len-6)continue;const e=abs((c.x-t.ax)*DZ[d]-(c.z-t.az)*DX[d])+abs(wrapA(atan2(DX[d],DZ[d])-c.h))*3;if(e<b){b=e;q={...t,s}}}
  if(q&&b<9){Object.assign(c,q,{mode:'drive',v:0,vt:9})}else c.was='parked'}}
/* police: drive the street grid towards you, then go straight for you in sight */
function sees(c){const dx=me.x-c.x,dz=me.z-c.z,d=hypot(dx,dz);return d<85&&rayCity(c.x,1.4,c.z,dx/d,0,dz/d,d)>=d-.5}
function copAI(c,dt){const T=me.car||me,d=hypot(T.x-c.x,T.z-c.z);c.seeT=(c.seeT||0)-dt;if(c.seeT<0){c.seeT=.35;c.see=sees(c)}let tx=T.x,tz=T.z,top=32;
 if(me.heat>0&&c.see){const l=clamp(d/24,0,.9);tx+=(T.vx||0)*l;tz+=(T.vz||0)*l;me.cool=0}
 else{let bi=0,bj=0;const near1=(A,v)=>{let b=0;A.forEach((q,i)=>{if(abs(q-v)<abs(A[b]-v))b=i});return b};bi=near1(RX,c.x);bj=near1(RZ,c.z);const ti=near1(RX,T.x),tj=near1(RZ,T.z);
  if(!c.nav||hypot(RX[c.nav[0]]-c.x,RZ[c.nav[1]]-c.z)<10||(c.navT-=dt)<0){let ni=bi,nj=bj;const di=sign(ti-bi),dj=sign(tj-bj);if(di&&(!dj||rnd()<.5))ni+=di;else if(dj)nj+=dj;else if(me.heat<=0||rnd()<.5){const k=floor(rnd()*4);if(okNode(ni+DX[k],nj+DZ[k])){ni+=DX[k];nj+=DZ[k]}}c.nav=[ni,nj];c.navT=9}tx=RX[c.nav[0]];tz=RZ[c.nav[1]];top=me.heat>0?27:10}
 if(me.heat<=0){c.away=(c.away||0)+dt}else c.away=0;
 const a=wrapA(atan2(tx-c.x,tz-c.z)-c.h),dd=hypot(tx-c.x,tz-c.z),v=c.vf||0;let st=clamp(-a*1.9,-1,1),th=1,br=0;const want=abs(a)>.9?8:abs(a)>.4?14:min(top,6+dd*.9);if(v>want+1){th=0;br=clamp((v-want)*.15,0,1)}if(v>want)th=0;if(me.heat>0&&c.see&&(d<11||c.out)&&hypot(T.vx||0,T.vz||0)<(c.out?9:4)){th=0;br=v>.6?1:0;}
 c.stuck=v<1.2&&th>0?c.stuck+dt:max(0,c.stuck-dt);if(c.stuck>1.6){c.rev=1.3;c.stuck=0}if(c.rev>0){c.rev-=dt;th=0;br=1;st=-st}const g=ahead(c,6+v*.5);if(g<5&&!(d<14))th*=.2;physCar(c,th,br,st,0,dt)}
function crime(n,why){if(mode!=='play')return;const b=me.heat;me.heat=min(5,me.heat+n);me.cool=min(me.cool,-9);if(floor(me.heat)>floor(b)){say(why+'. Police are looking for you.');}}
function stepHeat(dt){const cops=cars.filter(c=>c.mode==='cop'),wantN=me.heat>0?1+ceil(me.heat):0;if(cops.length<wantN&&(me.copT=(me.copT||0)-dt)<0){me.copT=me.heat>3?1:1.8;spawnTraffic(me.x,me.z,1)}
 if(me.heat>0){const dn=cops.reduce((a,c)=>min(a,hypot(c.x-me.x,c.z-me.z)),999);me.cool+=dt*(dn<55?.25:1);const hide=11+me.heat*1.5;if(me.cool>hide){me.heat=0;big('Lost them');say('The radio goes quiet. They have lost you.')}
  const T=me.car||me,slow=hypot(T.vx||0,T.vz||0)<2.2;const close=cops.some(c=>c.see&&hypot(c.x-T.x,c.z-T.z)<(me.car?7.5:6));me.bust=clamp(me.bust+(time-officerNear<.35&&!me.car&&me.v<4?dt*2:close&&slow?dt:-dt*1.5),0,3.2);if(me.bust>=3.2)busted()}else me.bust=0}
const ceil=Math.ceil;

/* pedestrians walk block corners and wait for the lights */
const CR=[[1,1],[0,1],[0,0],[1,0]];const corner=(b,c)=>[CR[c][0]?b.x1-2.4:b.x0+2.4,CR[c][1]?b.z1-2.4:b.z0+2.4];
function pedNext(p){const b=blockAt(p.i,p.j),c=p.c;if(rnd()<.36){const ax=rnd()<.5,di=ax?(CR[c][0]?1:-1):0,dj=ax?0:(CR[c][1]?1:-1),n=blockAt(p.i+di,p.j+dj);if(n){p.i+=di;p.j+=dj;p.c=CR.findIndex(q=>q[0]===(ax?1-CR[c][0]:CR[c][0])&&q[1]===(ax?CR[c][1]:1-CR[c][1]));p.cross=ax?1:2;[p.tx,p.tz]=corner(n,p.c);p.tx+=p.o;p.tz+=p.o2;return}}
 p.cross=0;p.c=(c+(rnd()<.85?p.dir:-p.dir)+4)%4;[p.tx,p.tz]=corner(b,p.c);p.tx+=p.o;p.tz+=p.o2}
function placePed(p,far){for(let t=0;t<12;t++){const b=blocks[floor(rnd()*blocks.length)];p.i=b.i;p.j=b.j;p.c=floor(rnd()*4);p.dir=rnd()<.5?1:-1;p.o=rr2(1.1);p.o2=rr2(1.1);const [x,z]=corner(b,p.c);p.x=x+p.o;p.z=z+p.o2;pedNext(p);const k=p.cross?0:rnd();p.x=lerp(p.x,p.tx,k);p.z=lerp(p.z,p.tz,k);const d=hypot(p.x-me.x,p.z-me.z);if(d>(far?45:6)&&d<(Q===1?80:125))break}p.h=atan2(p.tx-p.x,p.tz-p.z);p.st=0;p.v=0;p.sp=1.15+rnd()*.6;p.fall=0}
const rr2=a=>(rnd()*2-1)*a;
function stepPed(p,dt){const d=hypot(p.x-me.x,p.z-me.z);if(d>(Q===1?100:150)){if(p.rag)endRag(p),p.mix=0;placePed(p,1);return}
 if(p.rag){const t=p.rag.bs[0].b.translation();p.x=t.x;p.z=t.z;p.v=0;p.t-=dt;if(p.t<0&&p.rag.t>2.5){endRag(p);p.st=1;p.t=4;p.flee=[p.x-me.x,p.z-me.z]}return}
 if(p.st===3){p.fall=min(1,p.fall+dt*4);p.x+=p.kx*dt;p.z+=p.kz*dt;p.kx*=1-3*dt;p.kz*=1-3*dt;const q={x:p.x,z:p.z};pushOut(q,.3);p.x=q.x;p.z=q.z;p.t-=dt;if(p.t<0){p.st=1;p.t=5;p.flee=[p.x-me.x,p.z-me.z]}p.v=0;return}
 p.fall=max(0,p.fall-dt*2.5);let want=p.sp,a;
 for(const c of cars){if(!c.near||c.mode==='parked')continue;const dx=p.x-c.x,dz=p.z-c.z;if(abs(dx)>9||abs(dz)>9)continue;const [fx,fz]=fwd(c.h),f=dx*fx+dz*fz,l=dx*fz-dz*fx,v=hypot(c.vx,c.vz);if(abs(f)<c.S.L*.5+.25&&abs(l)<c.S.W+.25){if(v>2.5){p.st=3;p.t=5+rnd()*4;p.kx=c.vx*.7+fz*sign(l)*2;p.kz=c.vz*.7-fx*sign(l)*2;sfx.thud();if(ragdoll(p,p.k,c.vx*.85+fz*sign(l),c.vz*.85-fx*sign(l)))p.st=0;if(c===me.car)crime(1,'Hit a pedestrian');return}p.x+=fz*sign(l||1)*.06;p.z-=fx*sign(l||1)*.06}
  else if(c===me.car&&v>7&&f>0&&f<8&&abs(l)<1.8){p.st=1;p.t=2.4;p.flee=[fz*sign(l||1),-fx*sign(l||1)]}}
 if(p.st===1){p.wait=0;p.idle='idle';want=4.6;a=atan2(p.flee[0],p.flee[1]);p.t-=dt;if(p.t<0){p.st=0}}else{const dx=p.tx-p.x,dz=p.tz-p.z;if(p.wait>0){p.wait-=dt;want=0;if(p.wait<=0)p.idle='idle'}if(hypot(dx,dz)<.6){if(!p.cross&&rnd()<.3){p.wait=5+rnd()*14;p.idle=['phone','phone','hips','cross','idle'][floor(rnd()*5)]}pedNext(p)}a=atan2(dx,dz);if(p.cross&&!(p.wait>0)){const L=lightState(),b=blockAt(p.i,p.j),far=p.cross===1?abs(p.tx-p.x)>17:abs(p.tz-p.z)>17;if(far&&L!==(p.cross===1?0:2))want=0}}
 p.h+=wrapA(a-p.h)*min(1,dt*7);p.v+=(want-p.v)*min(1,dt*5);const [fx,fz]=fwd(p.h);p.x+=fx*p.v*dt;p.z+=fz*p.v*dt;p.ph+=p.v*dt*(p.v>3?2.7:3.9);const q={x:p.x,z:p.z},r=pushOut(q,.28);p.x=q.x;p.z=q.z;if(r&&p.st===0){const s=p.dir;p.x+=fz*.03*s;p.z-=fx*.03*s}}

/* you, on foot */
function stepFoot(dt,yaw){let mx=inp.x,my=inp.y;const l=hypot(mx,my);if(l>1){mx/=l;my/=l}const run=inp.run||0,want=min(l,1)*(run?6.2:2.6);me.v+=(want-me.v)*min(1,dt*9);
 if(l>.08){const [fx,fz]=fwd(yaw),dx=fx*my-fz*mx,dz=fz*my+fx*mx,a=atan2(dx,dz);me.h+=wrapA(a-me.h)*min(1,dt*12);me.dx=dx/(hypot(dx,dz)||1);me.dz=dz/(hypot(dx,dz)||1)}
 me.x+=(me.dx||0)*me.v*dt;me.z+=(me.dz||0)*me.v*dt;pushOut(me,.3,me.y);const g=groundY(me.x,me.z);if(inp.jump&&me.y<=g+.02){me.vy=4.4}me.vy-=12*dt;me.y+=me.vy*dt;if(me.y<g){me.y=g;me.vy=0}
 for(const c of cars){if(!c.near)continue;const [fx,fz]=fwd(c.h),dx=me.x-c.x,dz=me.z-c.z,f=dx*fx+dz*fz,s=dx*fz-dz*fx,hl=c.S.L*.5+.28,hw=c.S.W+.28;if(abs(f)<hl&&abs(s)<hw){const v=hypot(c.vx,c.vz);if(v>4&&me.ko<=0){me.hp-=v*3.2;me.ko=1;sfx.thud();shake=.3}if(hw-abs(s)<hl-abs(f)){const o=(hw-abs(s))*sign(s||1);me.x+=fz*o;me.z-=fx*o}else{const o=(hl-abs(f))*sign(f||1);me.x+=fx*o;me.z+=fz*o}}}
 me.ko-=dt;me.ph+=me.v*dt*(run?2.55:3.7);me.amp+=((me.v>3.4?1.45:me.v/2.6*.75)-me.amp)*min(1,dt*9);me.vx=(me.dx||0)*me.v;me.vz=(me.dz||0)*me.v}
const carNear=()=>{let b=null,d=4;for(const c of cars){if(!c.near)continue;const [fx,fz]=fwd(c.h),dx=me.x-c.x,dz=me.z-c.z,f=max(0,abs(dx*fx+dz*fz)-c.S.L*.4),s=max(0,abs(dx*fz-dz*fx)-c.S.W),q=hypot(f,s);if(q<min(d,2)&&hypot(c.vx,c.vz)<9){d=q;b=c}}return b};
function useCar(){if(mode!=='play')return;if(me.car){const c=me.car,v=hypot(c.vx,c.vz);if(v>5){say('Slow down first.');return}const [fx,fz]=fwd(c.h);me.car=null;c.mode='loose';c.was='mine';c.lt=0;const p={x:c.x+fz*(c.S.W+.55),z:c.z-fx*(c.S.W+.55)};pushOut(p,.35);me.x=p.x;me.z=p.z;me.y=groundY(p.x,p.z);me.h=c.h;me.v=0;sfx.door();recenter(me.yaw);return}
 const c=carNear();if(!c)return;const [fx,fz]=fwd(c.h);if((c.mode==='drive'||c.was==='drive'||c.mode==='cop')&&!c.empty){const p=peds[floor(rnd()*NP)];if(p.rag)endRag(p);p.role=null;p.ko=0;p.x=c.x-fz*(c.S.W+.6);p.z=c.z+fx*(c.S.W+.6);p.st=1;p.t=7;p.flee=[-fz,fx];crime(c.mode==='cop'?2:rnd()<.6?1:0,c.mode==='cop'?'Stole a patrol car':'Someone reported a stolen car')}
 c.empty=1;c.mode='mine';me.car=c;c.turn=null;me.x=c.x;me.z=c.z;sfx.door();me.yaw=c.h;recenter(c.h);const n=$('cname');n.textContent=c.S.name;heroSet(c)}
function heroSet(c){heroBody.geometry=c.geo||carG[c.type];heroPaint.color.copy(c.col);const eye={van:1.7,suv:1.5,hatch:1.21,coupe:1.0}[c.type]||1.17;cabin.position.set(0,eye-.36,c.type==='van'?.95:c.type==='suv'?.12:.05);cabin.scale.x=c.S.W/.93}
/* keep the streets populated */
function populate(dt){const nT=Q===1?14:Q===2?26:36;let n=0;for(let k=cars.length;k--;){const c=cars[k],d=hypot(c.x-me.x,c.z-me.z);c.near=d<(Q===1?70:110);if(c.mode==='drive')n++;if(c===me.car||c.keep)continue;if((c.mode==='drive'&&d>(Q===1?190:260))||(c.mode==='loose'&&d>130)||(c.mode==='cop'&&(d>260||(c.away>7&&d>70))))cars.splice(k,1)}
 if(n<nT&&(time<2||rnd()<.25))spawnTraffic(me.x,me.z)}
function seedWorld(){for(const s of parkedSpots){const t=['sedan','hatch','hatch','suv','sedan','van','coupe'][floor(R()*7)];mkCar(t,s.x,s.z,s.h+(R()<.0?PI:0))}for(let i=0;i<NP;i++){const p={ph:rnd()*6,k:i+1};peds.push(p);dress(i+1);placePed(p)}if(HU.vars.length)for(let i=0;i<NCAST;i++)peds.push({k:NP+i+1,ph:0,off:1,x:9999,z:9999,v:0,st:0,fall:0,mix:0});wear()}
function stepWorld(dt){for(const c of cars){if(c.mode==='drive')driveAI(c,dt);else if(c.mode==='loose'){if(c.near)loose(c,dt)}else if(c.mode==='cop')copAI(c,dt);else if(c.mode==='run')runAI(c,dt);if(c.near&&c.hp<30&&c.mode!=='parked'&&rnd()<.25){const [fx,fz]=fwd(c.h);puff(c.x+fx*1.7,1,c.z+fz*1.7,1.3)}}
 carPairs();for(const p of peds)stepPed(p,dt);stepPhys(dt);stepChips(dt)}
/* a driver with somewhere to be: used for chases */
function runAI(c,dt){if(!c.nav||hypot(RX[c.nav[0]]-c.x,RZ[c.nav[1]]-c.z)<11){const [i,j]=c.nav||c.start;let b=null,bs=-1e9;for(let k=0;k<4;k++){const a=i+DX[k],e=j+DZ[k];if(!okNode(a,e))continue;const s=hypot(RX[a]-me.x,RZ[e]-me.z)+(c.prev&&a===c.prev[0]&&e===c.prev[1]?-300:0)+rnd()*70;if(s>bs){bs=s;b=[a,e]}}c.prev=[i,j];c.nav=b}
 const tx=RX[c.nav[0]],tz=RZ[c.nav[1]],a=wrapA(atan2(tx-c.x,tz-c.z)-c.h),v=c.vf||0,d=hypot(tx-c.x,tz-c.z),want=abs(a)>.6?8:min(23,7+d*.4);c.stuck=v<1&&!c.rev?c.stuck+dt:0;if(c.stuck>1.4)c.rev=1.2;if(c.rev>0){c.rev-=dt;physCar(c,0,1,clamp(a*2,-1,1),0,dt);if(c.rev<=0)c.rev=0;return}physCar(c,v<want?.95:0,v>want+2?.8:0,clamp(-a*2,-1,1),0,dt)}

/* write everything that moves into its instance buffers */
const mc=new THREE.Matrix4(),O=new THREE.Object3D(),mt=new THREE.Matrix4(),m2=new THREE.Matrix4();O.rotation.order='YXZ';
function drawCars(cx,cz,cdx,cdz){const cnt={},cnf={};for(const t of TN)cnt[t]=cnf[t]=0;const FR=(Q===1?16:Q===2?30:48)*min(1,lodK),BK=Q>1?-22:-6;let w=0,wf=0,b=0,u=0;glowN=0;const ng=U.uNight.value,R2=(Q===1?120:Q===2?190:260)*min(1,lodK*1.15);const list=cars.map(c=>{c.dc=hypot(c.x-cx,c.z-cz);return c}).filter(c=>c.dc<R2&&(c.dc<16||(c.x-cx)*cdx+(c.z-cz)*cdz>BK)).sort((p,q)=>p.dc-q.dc);
 for(const c of list){const gy=groundY(c.x,c.z);c.y+=(gy-c.y)*.3;O.position.set(c.x,c.y,c.z);if(c.q){O.position.y=c.y=c.py??gy;O.quaternion.set(c.q.x,c.q.y,c.q.z,c.q.w)}else O.rotation.set(c.pit,c.h,c.roll);O.updateMatrix();const [fx,fz]=fwd(c.h),L=c.S.L/2,W1=c.S.W;
  if(c.geo){if(!c.mesh){c.mesh=new THREE.Mesh(c.geo,[carMats[0].clone(),...carMats.slice(1)]);c.mesh.material[0].color.copy(c.col);c.mesh.castShadow=true;c.mesh.receiveShadow=true;c.mesh.matrixAutoUpdate=false;scene.add(c.mesh)}c.mesh.visible=c!==me.car;c.mesh.matrix.copy(O.matrix)}else if(c!==me.car){const far=c.dc>FR,M=(far?carFar:carIM)[c.type],ct=far?cnf:cnt,i=ct[c.type];if(i>=NC)continue;ct[c.type]++;M.setMatrixAt(i,O.matrix);M.setColorAt(i,c.col)}
  if(u<NC*3){m2.makeScale(W1*2.35,1,L*2.12);m2.setPosition(0,.02,0);mt.makeRotationY(c.h).setPosition(c.x,c.y,c.z).multiply(m2);under.setMatrixAt(u++,mt)}
  if(c.dc<(Q===1?60:130)&&w<NW-4&&wf<NW-4){const wfar=c.dc>FR*.8;const v=(c.vx*fx+c.vz*fz);c.spin+=v*FD/c.S.wr;const cm=mc.copy(O.matrix);let wi=0;for(const sz of[1,-1])for(const sx of[1,-1]){const s=c.S.wr;let y=s;if(c.v4){const L=c.v4.wheelSuspensionLength(wi)??.32;y=clamp(s+.32-L,s-.14,s+.12);if(!c.sy)c.sy=[s,s,s,s];c.sy[wi]+=(y-c.sy[wi])*.5;y=c.sy[wi]}wi++;O.position.set(sx*(W1-.13),y,sz*c.S.wb/2+.02);O.rotation.set(c.spin,sz>0?-c.steer:0,0);O.scale.set(s*.95,s,s);O.updateMatrix();m2.multiplyMatrices(cm,O.matrix);if(wfar)wheelsFar.setMatrixAt(wf++,m2);else wheels.setMatrixAt(w++,m2)}O.scale.set(1,1,1)}
  const on=c.mode!=='parked'&&c.was!=='parked'&&!(c.mode==='loose'&&c.was==='mine');if(on&&ng>.05){if(b<NC*2&&c.dc<110&&c!==me.car){mt.makeRotationY(c.h).setPosition(c.x+fx*L,c.y+.05,c.z+fz*L);beam.setMatrixAt(b++,mt)}
   const tw=(cx-c.x)*fx+(cz-c.z)*fz;const y=c.S.top[c.S.top.length-1][1]-.1;for(const s of[-1,1]){const lx=s*W1*.66;if(tw>L)addGlow(c.x+fz*lx+fx*(L+.1),y,c.z-fx*lx+fz*(L+.1),.95*ng,.85*ng,.66*ng);else if(tw<-L){const k=(c.brk?.9:.34)*ng;addGlow(c.x+fz*lx-fx*(L+.1),y+.14,c.z-fx*lx-fz*(L+.1),k,k*.06,k*.03)}}}
  if(c.mode==='cop'&&me.heat>0){const h=max(...c.S.roof.map(r=>r[1]))+.16,k=sin(time*17)>0;addGlow(c.x+fz*.36,h,c.z-fx*.36,k?.05:0,k?.2:0,k?2.4:0);addGlow(c.x-fz*.36,h,c.z+fx*.36,k?0:2.4,.03,.02)}}
 for(const t of TN)for(const [M,n] of[[carIM[t],cnt[t]],[carFar[t],cnf[t]]]){M.count=n;M.visible=n>0;if(n){M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true}}wheelsFar.count=wf;wheelsFar.instanceMatrix.needsUpdate=true;for(const c of dented)if(c.mesh&&(c.dc>=R2||!cars.includes(c)))c.mesh.visible=false;wheels.count=w;wheels.instanceMatrix.needsUpdate=true;beam.count=b;beam.instanceMatrix.needsUpdate=true;under.count=u;under.instanceMatrix.needsUpdate=true;
 glow.geometry.setDrawRange(0,glowN);glow.geometry.attributes.position.needsUpdate=glow.geometry.attributes.gc.needsUpdate=true;
 carMats[3].emissiveIntensity=.15+ng*3.2;carMats[4].emissiveIntensity=.1+ng*1.3;heroTail.emissiveIntensity=(me.car?.brk?2.8:.1+ng*1.1);head1.intensity=me.car&&me.car.hp>0?ng*150:0}
let FD=.016;
function drawPeds(hide){if(HU.ready)return drawPeople(hide);const M=pedIM,A=iA.iAnim;peds.forEach((p,i)=>{O.position.set(p.x,groundY(p.x,p.z)+p.fall*.12,p.z);O.rotation.set(-p.fall*1.5,p.h,0);O.scale.setScalar(.93+(i*7%13)/90);O.updateMatrix();M.setMatrixAt(i+1,O.matrix);A.setXYZW(i+1,p.ph,p.v>3?1.4:p.v/1.6*.72,0,0)});O.scale.set(1,1,1);
 if(me.car){const c=me.car;O.position.set(.36*cabin.scale.x,cabin.position.y-1.17,cabin.position.z-.2);O.rotation.set(0,0,0);O.updateMatrix();mt.copy(O.matrix);hero.updateMatrixWorld();mt.premultiply(hero.matrixWorld);M.setMatrixAt(0,mt);A.setXYZW(0,0,0,1,0)}else{O.position.set(me.x,me.y,me.z);O.rotation.set(0,me.h,0);O.updateMatrix();M.setMatrixAt(0,O.matrix);A.setXYZW(0,me.ph,me.amp,0,0)}
 if(hide){mt.makeScale(0,0,0);M.setMatrixAt(0,mt)}M.instanceMatrix.needsUpdate=true;A.needsUpdate=true}
/* traffic lights */
let bulbIM,bulbState=-1;const bulbInfo=[];
function buildLights(){const P=new Writer(),c=[.07,.09,.09];for(let i=0;i<NN;i++)for(let j=0;j<NN;j++)for(let d=0;d<4;d++){if(!okNode(i-DX[d],j-DZ[d]))continue;const x=RX[i]+DX[d]*8-DZ[d]*7.7,z=RZ[j]+DZ[d]*8+DX[d]*7.7,v0=P.p.length/3,b0=bulbInfo.length;P.cyl(x,.1,z,.09,5.6,c,7,.07);const ax=x+DZ[d]*4.4,az=z-DX[d]*4.4;P.box(min(x,ax)-.05,5.5,min(z,az)-.05,max(x,ax)+.05,5.62,max(z,az)+.05,c);const cl=addCol({x,z,r:.16,h:5});
   for(const [bx,by,bz] of[[ax,5.55,az],[x+DZ[d]*.3,3,z-DX[d]*.3]]){P.box(bx-.17-abs(DZ[d])*.02,by-.55,bz-.17,bx+.17,by+.55,bz+.17,[.03,.035,.035]);for(let k=0;k<3;k++)bulbInfo.push([bx-DX[d]*.18,by+.34-k*.34,bz-DZ[d]*.18,k,d%2])}const br=breakers[breakable(P,v0,'signal',x,z,.18,6,120)];br.c=cl;br.bulbs=[b0,bulbInfo.length]}
 const m=new THREE.Mesh(P.build('prop'),propMat);m.castShadow=true;scene.add(m);P.mesh=m;bulbIM=new THREE.InstancedMesh(new THREE.SphereGeometry(.115,6,3),new THREE.MeshBasicMaterial({toneMapped:false}),bulbInfo.length);bulbInfo.forEach((b,i)=>{mt.makeTranslation(b[0],b[1],b[2]);bulbIM.setMatrixAt(i,mt);bulbIM.setColorAt(i,C(0))});bulbIM.frustumCulled=false;scene.add(bulbIM)}
function stepLights(){const L=lightState();if(L===bulbState)return;bulbState=L;const on=[C(0xff2a14),C(0xffa216),C(0x22ff9a)].map((c,i)=>c.multiplyScalar(i===0?2.2:1.8)),off=[C(0x260504),C(0x221404),C(0x03180f)];bulbInfo.forEach((b,i)=>{const s=b[4]?(L===2?2:L===3?1:0):(L===0?2:L===1?1:0);bulbIM.setColorAt(i,b[3]===s?on[s]:off[b[3]])});bulbIM.instanceColor.needsUpdate=true}

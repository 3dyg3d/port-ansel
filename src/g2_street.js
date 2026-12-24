/* ---------- the street reacts: police who search, witnesses, tired cars, weather ---------- */
/* what the police know. They chase what they can see; when they lose you they search the last place somebody saw you */
const LAW={on:0,x:0,z:0,r:30,seenT:-99,fit:0,car:null,calls:[],blockT:6,tipT:5,
 begin(x,z){if(!LAW.on){LAW.on=1;LAW.r=30;LAW.fit=0;LAW.car=null;LAW.blockT=8}LAW.x=x;LAW.z=z;LAW.r=max(30,min(LAW.r,60))},
 learn(){LAW.fit=outfit+1;if(me.car)LAW.car=me.car},
 pursuit:()=>LAW.on&&time-LAW.seenT<2.5,
 seen(){LAW.seenT=time;LAW.x=me.x;LAW.z=me.z;LAW.r=30;LAW.learn()},
 /* how much you look like the person they want, from 0 to 1 */
 match(){if(me.car)return LAW.car===me.car?1:me.car.type==='police'?.7:LAW.fit===outfit+1?.16:.04;let m=LAW.fit===outfit+1?1:.1;if(me.wep)m+=.45;if(me.v>3.4)m+=.12;return min(1,m)},
 /* one look from an officer, taken about three times a second */
 look(c){if(!sees(c))return 0;if(me.heat<=0)return 0;if(LAW.pursuit())return 1;const d=hypot(c.x-me.x,c.z-me.z),m=LAW.match(),k=m*(d<16?1.7:d<45?1:.45)*(U.uNight.value>.6&&d>30?.55:1);c.sus=max(0,(c.sus||0)*.86)+k*.34;return c.sus>.5?1:0},
 /* where a car that can't see you should look */
 aim(c){if(!(c.srT>time)||!c.sr){c.srT=time+7+rnd()*5;const a=rnd()*7,r=sqrt(rnd())*LAW.r;c.sr={x:LAW.x+cos(a)*r,z:LAW.z+sin(a)*r,vx:0,vz:0}}return c.sr},
 target:c=>me.heat>0&&LAW.on&&!c.see?LAW.aim(c):me.car||me,
 word(){if(me.heat<=0)return LAW.calls.length?'Someone is calling the police':'';if(LAW.pursuit())return'They can see you';const m=LAW.match(),w=[];if(LAW.fit===outfit+1&&!me.car)w.push('your '+OUTFITS[outfit].n.toLowerCase());if(LAW.car)w.push(me.car===LAW.car?'this car':'the '+LAW.car.S.name);return m<.3?'Searching. They do not recognise you':'Searching'+(w.length?'. They know '+w.join(' and '):'')}};
/* a crime needs somebody to see it: an officer at once, a passer-by by phone */
const crimeNow=crime;crime=function(n,why){if(mode!=='play')return;if(me.heat>0||/patrol|officer/i.test(why)){LAW.begin(me.x,me.z);if(me.heat<=0)LAW.learn();crimeNow(n,why);return}
 for(const c of cars)if(c.mode==='cop'&&sees(c)){LAW.begin(me.x,me.z);LAW.seen();crimeNow(n,why);return}
 let w=null,b=/Shots/.test(why)?60:38;for(const p of peds){if(p.off||p.rag||p.ko||p.st===3||p.call||p.role&&p.role!=='static')continue;const dx=p.x-me.x,dz=p.z-me.z,d=hypot(dx,dz);if(d>=b||d<1.2)continue;if(b<60&&rayCity(p.x,1.5,p.z,-dx/d,0,-dz/d,d)<d-.6)continue;b=d;w=p}
 if(!w)return;const o=LAW.calls.find(k=>k.p===w||k.x!=null&&hypot(k.x-me.x,k.z-me.z)<50);if(o){o.n=min(3,o.n+n*.5);o.why=why;return}w.call=1;LAW.calls.push({p:w,t:4.5+rnd()*2.5,n,why,x:me.x,z:me.z,car:me.car,fit:outfit+1})};
function stepCalls(dt){for(let i=LAW.calls.length;i--;){const k=LAW.calls[i],p=k.p,end=()=>{p.call=0;LAW.calls.splice(i,1)};if(p.off||p.ko||p.rag||p.st===3){end();say('The call never went through.',2.5);continue}if(p.rx?.k==='hands'){end();continue}
  k.t-=dt;if(k.t<0){end();if(hypot(p.x-k.x,p.z-k.z)<150){LAW.begin(k.x,k.z);LAW.fit=k.fit;LAW.car=k.car;crimeNow(k.n,k.why)}}}
 if(me.heat<=0){LAW.on=0;return}if(!LAW.on){LAW.begin(me.x,me.z);LAW.learn();LAW.seenT=time+4}
 if(heliK>.9&&!roomIn(me.x,me.z)&&hypot(heli.position.x-LAW.x,heli.position.z-LAW.z)<70&&hypot(LAW.x-me.x,LAW.z-me.z)<26&&LAW.match()>.5)LAW.seen();
 if(LAW.pursuit()){LAW.tipT=5;return}LAW.r=min(130,LAW.r+dt*2.4);
 /* the public helps: somebody who sees the wanted person or car tells them roughly where */
 if((LAW.tipT-=dt)<0){LAW.tipT=6.5-me.heat*.7;if(LAW.match()>.55&&!roomIn(me.x,me.z)&&rnd()<.25+me.heat*.12&&(peds.some(p=>!p.off&&!p.rag&&hypot(p.x-me.x,p.z-me.z)<34)||cars.some(c=>c.mode==='drive'&&hypot(c.x-me.x,c.z-me.z)<30))){LAW.x=me.x+rr2(26);LAW.z=me.z+rr2(26);LAW.r=45;me.cool=max(0,me.cool-9);for(const c of cars)c.srT=0;if(!subText)say('Radio: Caller has just seen them pass.',3)}}}
/* three stars and up: a road block across the street ahead, with a spike strip in front of it */
const STRIPS=[],stripG=(()=>{const w=new Writer();w.box(-5.2,.0,-.22,5.2,.035,.22,[.05,.05,.055]);for(let i=0;i<52;i++)for(const z of[-.1,.1])w.box(-5.1+i*.2,.03,z-.012,-5.076+i*.2,.10,z+.012,[.62,.63,.66]);return w.build('prop')})();
function roadBlock(){const T=me.car,v=hypot(T.vx,T.vz);if(v<11)return 0;const ax=abs(T.vx)>abs(T.vz),s=sign(ax?T.vx:T.vz),L=ax?RZ:RX,o=L.find(q=>abs(q-(ax?T.z:T.x))<HW);if(o==null)return 0;const N=ax?RX:RZ,p0=ax?T.x:T.z;let p=null;for(const D of[115,100,130,88,145]){const q=p0+s*D;if(q>N[0]+20&&q<N[N.length-1]-20&&N.every(n=>abs(n-q)>19)){p=q;break}}if(p==null)return 0;
 const at=(a,b)=>ax?[a,b]:[b,a],X=at(p,o),i=blockAt(0,0)&&1;if(!i||cars.some(c=>hypot(c.x-X[0],c.z-X[1])<11&&c.mode==='parked'&&abs(ax?c.z-o:c.x-o)<4))return 0;for(const c of cars)if(c!==T&&c.mode==='drive'&&hypot(c.x-X[0],c.z-X[1])<16){c.x=9999;dropBody(c);c.mode='gone'}
 for(const e of[-2.7,2.7]){const q=at(p+e*.35,o+e),c=mkCar('police',q[0],q[1],(ax?0:PI/2)+(e>0?.16:-.16)*1+(e>0?PI:0),'parked');c.block=1;c.near=1}
 const q=at(p-s*13,o),m=new THREE.Mesh(stripG,propMat);m.position.set(q[0],.02,q[1]);m.rotation.y=ax?PI/2:0;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);STRIPS.push({x:q[0],z:q[1],ax,m,t:time});say('Radio: Road block ahead of them, spikes down.',4);return 1}
function stepBlocks(dt){if(me.heat>=3&&me.car&&LAW.pursuit()&&(LAW.blockT-=dt)<0)LAW.blockT=roadBlock()?26:1.5;
 for(const c of cars)if(c.block&&(me.heat<=0||hypot(c.x-me.x,c.z-me.z)>190||c.mode!=='parked')){c.block=0;if(c.mode==='parked'){dropBody(c);c.mode='cop';c.away=0}}
 for(let i=STRIPS.length;i--;){const s=STRIPS[i];for(const c of cars){if(!c.near||c.block||(c.flat||0)===15)continue;const u=s.ax?c.x-s.x:c.z-s.z,w=s.ax?c.z-s.z:c.x-s.x;if(abs(u)<c.S.L*.42&&abs(w)<5.2&&hypot(c.vx,c.vz)>1.5&&(c.y||0)<groundY(s.x,s.z)+.6)burst(c,15)}
  if(time-s.t>70||me.heat<=0&&hypot(s.x-me.x,s.z-me.z)>60){scene.remove(s.m);STRIPS.splice(i,1)}}}
/* tyres, engine, fuel and nitrous */
function burst(c,bits){const was=c.flat||0;c.flat=was|bits;if(c.flat===was)return;sfx.any('kick',2,.7,c===me.car?{r:.7}:{x:c.x,z:c.z,ref:7,r:.7});for(let k=0;k<5;k++)puff(c.x,.3,c.z,.5);if(c===me.car){shake=max(shake,.25);say(c.flat===15?'All four tyres are gone.':'A tyre is gone. It will pull to one side.',3)}else if(c.mode==='drive'){dropBody(c);c.was='parked';c.mode='loose';c.lt=0}}
const flats=c=>{const f=c.flat||0;return(f&1)+(f>>1&1)+(f>>2&1)+(f>>3&1)};
const engineOf=c=>(c.fuel===0?0:1)*(c.hp<55?.45+.01*c.hp:1)*(1-.13*flats(c));
const pullOf=c=>{const f=c.flat||0;return f?((f&1)+(f>>2&1)-(f>>1&1)-(f>>3&1))*-.16+sin(time*7)*.02*flats(c):0};
const PUMPS=[];function buildPumps(){const w=new Writer();w.box(-1.5,0,-.55,1.5,.16,.55,[.55,.55,.52]);for(const x of[-.75,.75]){w.box(x-.34,.16,-.24,x+.34,1.62,.24,[.10,.27,.30]);w.box(x-.29,1.02,.24,x+.29,1.45,.255,[.75,.82,.70]);w.box(x-.34,1.62,-.24,x+.34,1.78,.24,[.86,.34,.22]);w.box(x+.36,.7,-.05,x+.44,1.2,.05,[.05,.05,.05]);w.cyl(x+.42,.25,.1,.018,.7,[.04,.04,.04],6)}w.cyl(-1.3,.16,.35,.07,.9,[.8,.62,.12],8);w.cyl(1.3,.16,.35,.07,.9,[.8,.62,.12],8);const g=w.build('prop');
 for(const [x,z,h] of[[P.garage[0]+11,P.garage[1]-3,0],[P.north[0]+3.2,P.north[1]+11,PI/2],[P.dock[0]+11,P.dock[1]-3.2,0]]){const m=new THREE.Mesh(g,propMat);m.position.set(x,.1,z);m.rotation.y=h;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);PUMPS.push({x,z});const a=h?.55:1.5,b=h?1.5:.55;addCol({x0:x-a,x1:x+a,z0:z-b,z1:z+b,h:1.8})}}
const slowNow=c=>hypot(c.vx,c.vz)<2.5;
/* what a stopped car can have done to it here */
function service(){const c=me.car;if(!c||!slowNow(c))return null;if((c.fuel??1)<.93&&me.cash>=4&&PUMPS.some(p=>hypot(p.x-c.x,p.z-c.z)<12.5)){const cost=min(me.cash,max(4,ceil((1-c.fuel)*42)));return{text:'Fill up, $'+cost,fn(){me.cash-=cost;c.fuel=min(1,c.fuel+cost/42);store.set('cash',me.cash);sfx.cash();say('Tank at '+round(c.fuel*100)+' per cent.',2.5)}}}
 const G=P.garage;if(hypot(G[0]-c.x,G[1]-c.z)<9&&me.cash>=120&&!LAW.pursuit()&&(LAW.car===c&&me.heat>0||c.hp<85||c.flat||!c.nosFit))return{text:'Respray, repair and nitrous, $120',fn(){me.cash-=120;store.set('cash',me.cash);dropBody(c);c.py=null;c.hp=100;c.flat=0;c.nosFit=1;c.nos=1;if(c.geo){c.geo=null;if(c.mesh){scene.remove(c.mesh);c.mesh=null}}const o=c.S.cols.filter(k=>C(k).getHex()!==c.col.getHex());c.col=C(o[floor(rnd()*o.length)]??0x35505a);heroSet(c);if(LAW.car===c)LAW.car=null;fade();sfx.any('metal',3,.4,{});say('New colour, straight panels, and a bottle of nitrous. Hold Shift to use it.',5)}};return null}
function stepCar(dt){const c=me.car;if(!c)return;if(c.fuel==null)c.fuel=.45+rnd()*.5;if(c.nosFit==null)c.nosFit=c.type==='coupe'||c.type==='police'?1:0;if(c.nos==null)c.nos=1;
 const f0=c.fuel;c.fuel=max(0,c.fuel-dt*(.0004+.0019*inp.gas*(c.bst?2.2:1)));if(f0>.12&&c.fuel<=.12)say('Low on fuel. The pumps are marked in green on your map.',5);if(f0>0&&c.fuel===0)say('Out of fuel. Roll to a pump or find another car.',5);
 c.bst=c.nosFit&&c.nos>0&&c.fuel>0&&c.hp>0&&inp.gas>.4&&(inp.run||tb.tWep)?1:0;if(c.bst){c.nos=max(0,c.nos-dt/2.8);if(c.nos===0)c.nosW=1;const [fx,fz]=fwd(c.h);for(const s of[-.45,.45])chip(c.x-fx*c.S.L*.5+fz*s,groundY(c.x,c.z)+.34,c.z-fz*c.S.L*.5-fx*s,c.vx-fx*7+(rnd()-.5),.2,c.vz-fz*7+(rnd()-.5),[.5,1.1,3]);if(xrOn()&&rnd()<.3)buzz(.4,30)}else c.nos=min(1,c.nos+dt/24)}
/* locked cars: force the door and the alarm goes */
const isLocked=c=>c.mode==='parked'&&!c.keep&&!c.empty&&!c.block&&(c.lock??=rnd()<.42?1:0);
function stepAlarms(dt){for(const c of cars)if(c.alarm>0){c.alarm-=dt;if((c.alT=(c.alT||0)-dt)<0){c.alT=.62;if(c.near)sfx.hit('horn',c===me.car?.28:.5,{x:c.x,z:c.z,ref:5,r:1.12,j:0})}}}
const useCarS=useCar;useCar=function(){if(mode!=='play')return;if(me.car){const s=service();if(s){s.fn();return}useCarS();return}
 if(!spotNear()&&!me.held&&!(!vrOn()&&itemNear()&&!carNear())){const c=carNear();if(c&&isLocked(c)&&!c.keep){if(!(c.tryT>time-3)){c.tryT=time;sfx.any('metal',3,.25,{});say('Locked. Try again to force it.',2.5);return}c.lock=0;c.alarm=13;sfx.glass(c.x,c.z);me.act={n:'jabR',t:0,d:.45};crime(1,'Someone broke into a car');return}}
 useCarS()};
const useTipS=useTip;useTip=function(){if(me.car)return service()?.text||'';return useTipS()};
/* people and guns: some run, some freeze with their hands up, some back away, some film it */
const NERVE=p=>['run','hands','run','back','film','run','hands','back','run','film'][(p.k*7+3)%10];
function react(p,k,t){if(p.off||p.role||p.ko||p.rag||p.st===3||p.rx)return;if(k==='run'){p.st=1;p.t=t;p.flee=[p.x-me.x,p.z-me.z];return}p.rx={k,t};p.wait=0;p.idle=k==='hands'?'cheer':k==='film'?'phone':'idle'}
function scare(R,t){for(const p of peds){if(p.off||p.role||p.st!==0)continue;const d=hypot(p.x-me.x,p.z-me.z);if(d<R)react(p,d<9&&NERVE(p)==='film'?'run':NERVE(p),t+rnd()*2)}}
let gunT=0;function stepGunFear(dt){if((gunT-=dt)>0||me.car||me.wep!==2)return;gunT=.25;const [fx,fz]=fwd(me.yaw),up=me.aimW>.5||me.aimT>time;for(const p of peds){if(p.off||p.role||p.st!==0||p.rx)continue;const dx=p.x-me.x,dz=p.z-me.z,d=hypot(dx,dz)||1;if(d>(up?13:5))continue;const at=(dx*fx+dz*fz)/d;if(up?at>.8||d<5:at>.2){react(p,NERVE(p)==='film'&&d<8?'back':NERVE(p),up?5:3);if(up&&at>.9&&rnd()<.35&&!(me.menT>time)){me.menT=time+25;crime(1,'Someone reported a gun')}}}}
const stepPedS=stepPed;stepPed=function(p,dt){const x=p.rx;if(!x)return stepPedS(p,dt);if(p.off||p.role||p.ko||p.rag||p.st!==0){p.rx=null;if(p.idle!=='sit')p.idle='idle';return stepPedS(p,dt)}
 for(const c of cars)if(c.near&&c.mode!=='parked'&&hypot(c.x-p.x,c.z-p.z)<9&&hypot(c.vx,c.vz)>4){p.rx=null;p.idle='idle';return stepPedS(p,dt)}
 if(p.act||p.stun>0)actStep(p,dt);x.t-=dt;const dx=me.x-p.x,dz=me.z-p.z,d=hypot(dx,dz)||1,e=wrapA(atan2(dx,dz)-p.h);p.w=(p.w||0)+(clamp(e*6,-4,4)-(p.w||0))*min(1,dt*9);p.h+=p.w*dt;const want=x.k==='back'&&d<11?-1.15:x.k==='film'&&d<7?-1:0;p.v+=clamp((want-p.v)*5,-2.6,2.6)*dt;if(abs(p.v)>.02){const [fx,fz]=fwd(p.h);const q={x:p.x+fx*p.v*dt,z:p.z+fz*p.v*dt};pushOut(q,.28);p.x=q.x;p.z=q.z}
 if(x.t<0||d>30){p.rx=null;p.idle='idle';if(x.k!=='film'){p.st=1;p.t=3+rnd()*3;p.flee=[-dx,-dz]}}};
/* passers-by stop and look when somebody is knocked down */
let lookT=0;function stepOnlookers(dt){if((lookT-=dt)>0)return;lookT=.6;for(const q of peds){if(!q.rag||q.rag.told||hypot(q.x-me.x,q.z-me.z)>45)continue;q.rag.told=1;let n=0;for(const p of peds){if(n>4)break;if(p.off||p.role||p.st!==0||p.rx||p===q)continue;const d=hypot(p.x-q.x,p.z-q.z);if(d<17&&d>2.5){n++;p.rx={k:'film',t:6+rnd()*6};p.idle=rnd()<.5?'phone':'hips'}}}}
/* the weather turns by itself, and now and then it is a storm */
const SKY=['dry','rain','storm'];let skyT=110,boltT=5,gust=0;function setSky(k,now){W.sky=k;W.rainT=k?1:0;W.stormT=k===2?1:0;if(now){W.rain=W.rainT;W.storm=W.stormT;W.wet=k?1:.12}skyT=120+rnd()*150}
W.storm=W.stormT=W.sky=0;
function stepSky(dt){if(mode==='play'&&(skyT-=dt)<0)setSky(rnd()<.55?0:rnd()<.6?1:2);W.stormT=W.rainT?W.stormT:0;W.storm+=clamp(W.stormT-W.storm,-dt*.09,dt*.09);gust=W.storm*(.62+.38*sin(time*.41)*sin(time*.17+2));U.uStorm.value=W.storm*(.75+.25*sin(time*.6));U.uBlow.value+=dt*(1.6+8*gust);
 if(W.storm>.5&&(boltT-=dt)<0){boltT=9+rnd()*14;W.bolt=.9;const d=.6+rnd()*3.2;sfx.thunder(d)}W.bolt=max(0,(W.bolt||0)-dt*1.5);W.flash=W.bolt>0?sin(min(1,W.bolt/.9)*PI)*.55:0}
const windOn=c=>gust*(c.type==='van'?1.5:1);
/* a held breath: time slows while you aim or thread a gap */
let slowK=1;me.focus=1;function timeScale(dt){const on=mode==='play'&&!xrOn()&&!cardboard&&me.focus>0&&(K.KeyZ||inp.aim&&inp.run&&!me.car)&&!me.focusOut;if(on){me.focus=max(0,me.focus-dt/6);if(!me.focus)me.focusOut=1}else{me.focus=min(1,me.focus+dt/16);if(me.focus>.25)me.focusOut=0}slowK+=((on?.32:1)-slowK)*min(1,dt*9);return slowK>.995?1:slowK}
/* your name in town: careful work pays more, hurting people pays less */
me.rep=store.get('rep')??0;const repute=n=>{me.rep=clamp(me.rep+n,-50,50);store.set('rep',me.rep)};const repWord=()=>me.rep>25?'trusted':me.rep>8?'well thought of':me.rep<-25?'feared':me.rep<-8?'talked about':'unknown';const payOf=n=>round(n*(1+me.rep*.005)/5)*5;
const crimeR=crime;crime=function(n,why){if(/pedestrian|assault/i.test(why))repute(-3);crimeR(n,why)};
function stepStreet(dt){stepCalls(dt);stepBlocks(dt);stepCar(dt);stepAlarms(dt);stepGunFear(dt);stepOnlookers(dt)}

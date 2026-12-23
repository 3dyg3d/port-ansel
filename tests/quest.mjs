import {open} from './open.mjs';import fs from 'fs';
const src=fs.readFileSync('node_modules/iwer/build/iwer.min.js','utf8');
const {b,p}=await open(960,540,{q:'1',ctx:{userAgent:'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/40.0 Chrome/138.0 VR Safari/537.36'},init:src+';\nconst xd=new IWER.XRDevice(IWER.metaQuest3);xd.installRuntime();window.xd=xd;xd.stereoEnabled=true;'});
await p.evaluate(()=>{PA.renderer.setAnimationLoop(PA.tick)});await p.click('#bVR');await p.waitForTimeout(2500);
const ev=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t),L=(...a)=>console.log(...a);
await ev(()=>{window.me=PA.me;window.R=xd.controllers.right;window.Lc=xd.controllers.left;window.hd=()=>{const d=new PA.camera.position.constructor();PA.camera.getWorldPosition(d);return d};
 // move a controller to a world point
 window.put=(c,x,y,z)=>{const v=new PA.camera.position.constructor(x,y,z);PA.rig.updateMatrixWorld();PA.rig.worldToLocal(v);c.position.set(v.x,v.y,v.z)};
 window.btn=(c,n,v)=>c.updateButtonValue(n,v);window.clr=()=>{for(const c of PA.cars)if(!c.keep){c.mode='parked';c.x=300;c.z=460;c.vx=c.vz=0}}});
L('start',await ev(()=>JSON.stringify({xr:PA.renderer.xr.isPresenting,head:hd().toArray().map(v=>+v.toFixed(2)),me:[me.x,me.z]})));
// room scale
L('step 0.5 m:',await ev(async()=>{const a=[me.x,me.z],h=hd();for(let i=0;i<10;i++){xd.position.x+=.05;await new Promise(r=>setTimeout(r,60))}await new Promise(r=>setTimeout(r,300));return 'body moved '+Math.hypot(me.x-a[0],me.z-a[1]).toFixed(2)+' head moved '+hd().distanceTo(h).toFixed(2)}));
// grab
L('grab:',await ev(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));const it=PA.spawnItem('can',me.x+.35,1.2,me.z+.35);const q=it.m.position;for(let i=0;i<40&&!it.hand;i++){put(R,q.x,q.y,q.z);await W(30);if(i>2)btn(R,'squeeze',1)}window.it=it;await W(300);const h=PA.XH.findIndex(h=>h.it===it);const held=!!it.hand;const p0=q.clone();R.position.y+=.15;await W(250);return 'held '+held+' follows hand '+(q.y-p0.y).toFixed(2)+' hand '+h}));
L('throw:',await ev(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<8;i++){R.position.z-=.09;R.position.y+=.02;await W(25)}btn(R,'squeeze',0);R.position.z-=.09;await W(120);const v=it.b.linvel();const s=Math.hypot(v.x,v.y,v.z);const a=it.m.position.clone();await W(900);return 'speed '+s.toFixed(1)+' travelled '+it.m.position.distanceTo(a).toFixed(1)+' m'}));
// punch
L('punch:',await ev(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));const d=PA.camera.getWorldDirection(hd());const f=PA.spawnFoe(me.x+d.x*.95,me.z+d.z*.95,{hp:200,wake:0,sight:0});await W(200);const h0=f.hp;for(let k=0;k<4;k++){for(let i=0;i<7;i++){const t=.25+i*.12;put(R,me.x+d.x*t,1.5,me.z+d.z*t);await W(28)}put(R,me.x+d.x*.2,1.3,me.z+d.z*.2);await W(250)}return 'hp '+h0+' to '+f.hp.toFixed(0)}));
// holster and shoot
L('pistol:',await ev(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));PA.give(2,12);PA.clearFoes();const h=hd(),d=PA.camera.getWorldDirection(hd()),y=Math.atan2(d.x,d.z);put(R,h.x-Math.cos(y)*.24,h.y-.7,h.z+Math.sin(y)*.24);await W(150);btn(R,'squeeze',1);await W(200);const g=PA.XH.some(h=>h.gun);const a=me.ammo;R.quaternion.set(0,0,0,1);put(R,h.x+d.x*.4,1.45,h.z+d.z*.4);await W(150);btn(R,'trigger',1);await W(200);btn(R,'trigger',0);await W(150);const r='drawn '+g+' ammo '+a+' to '+me.ammo;window.pic=1;return r}));
await p.screenshot({path:'out/v3.png'});
await ev(()=>{btn(R,'squeeze',0);me.heat=0});
// wheel
L('car:',await ev(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));clr();const c=PA.cars.find(c=>c.keep);me.x=c.x;me.z=c.z-1.8;await W(400);btn(R,'a-button',1);await W(200);btn(R,'a-button',0);await W(700);if(!me.car)return 'not in car';PA.tp(c,PA.RX[1]+20,PA.RZ[8]+2,Math.PI/2);await W(500);
 const hold=PA.wheel();const at=a=>{const v=new PA.camera.position.constructor(Math.cos(a)*.18,Math.sin(a)*.18,0);hold.updateWorldMatrix(true,false);hold.localToWorld(v);return v};const g=async a=>{const v=at(a);put(R,v.x,v.y,v.z);await W(60)};
 await g(0);await g(0);btn(R,'squeeze',1);await W(150);const on=PA.XH.map(h=>h.wheel!=null).join();for(let a=0;a>-1.21;a-=.1)await g(a);await W(200);const s=PA.inp.steer,wa=PA.wheelA;for(let a=-1.2;a<.01;a+=.1)await g(a);await W(200);const s2=PA.inp.steer;for(let a=0;a<1.21;a+=.1)await g(a);const s3=PA.inp.steer;for(let a=1.2;a>-.01;a-=.1)await g(a);btn(R,'trigger',1);await W(1500);btn(R,'trigger',0);const v=c.vf;btn(R,'squeeze',0);await W(300);return 'gripped '+on+' hand turned right: steer '+s.toFixed(2)+' (wheel '+wa.toFixed(2)+'), back '+s2.toFixed(2)+', left '+s3.toFixed(2)+', speed '+v.toFixed(1)+' released '+PA.inp.steer.toFixed(2)}));
await p.screenshot({path:'out/v4.png'});
// wrist panel
L('wrist:',await ev(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));me.car.vx=me.car.vz=0;PA.tp(me.car,PA.RX[1]+20,PA.RZ[8]+2,1.57);await W(300);btn(R,'a-button',1);await W(200);btn(R,'a-button',0);await W(7000);const v0=PA.panel.visible;const h=hd(),d=PA.camera.getWorldDirection(hd());put(Lc,h.x+d.x*.4,h.y-.1,h.z+d.z*.4);await W(500);return 'out '+!me.car+' panel hidden '+!v0+' shown on wrist '+PA.panel.visible+' scale '+PA.panel.scale.x+' err '}));
await p.screenshot({path:'out/v5.png'});await b.close();

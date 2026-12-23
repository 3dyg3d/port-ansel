import {open} from './open.mjs';const {b,p,shot}=await open(960,540,{q:'2'});
const SET=`window.me=PA.me;PA.play();window.S=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);PA.sim(1/60)}};PA.W.hour=10;window.clr=()=>{for(const c of PA.cars)if(!c.keep){PA.dropBody(c);c.x=300;c.z=460;c.mode='parked';c.vx=c.vz=0}}`;
console.log(await p.evaluate(SET+`;(()=>{S(20);const o=[];const L=(...a)=>o.push(a.join(' '));
const bar=PA.room('bar');me.x=bar.bay[0];me.z=bar.bay[1]-1;clr();S(5);me.cash=2000;
// fists
let f=PA.spawnFoe(me.x+3,me.z,{hp:50,wake:1});let n=0;S(900,i=>{clr();if(!f.ko&&i%6==0){me.yaw=Math.atan2(f.x-me.x,f.z-me.z);if(Math.hypot(f.x-me.x,f.z-me.z)<1.7){PA.attack();n++}}});L('fist fight: foe down',!!f.ko,'my hp',me.hp.toFixed(0),'attacks',n,'cash',me.cash,'heat',me.heat);
// 3 foes, do nothing
PA.clearFoes();me.hp=100;for(let i=0;i<3;i++)PA.spawnFoe(me.x+4+i,me.z+i-1,{wake:1});let t0=0;S(1200,i=>{if(me.hp>0&&me.hp<=99)t0=i;if(me.hp<60&&!window.t60)window.t60=i});L('passive vs 3: 60hp at',(window.t60/60||0).toFixed(1)+'s','mode',PA.mode,'hp',me.hp.toFixed(0),'pos',me.x.toFixed(0),me.z.toFixed(0));
PA.clearFoes();me.hp=100;me.heat=0;S(10);
// pistol
me.x=bar.bay[0];me.z=bar.bay[1]-1;PA.give(1);PA.give(2,24);f=PA.spawnFoe(me.x+9,me.z,{hp:62,wake:0,sight:0});me.yaw=Math.PI/2;me.pitch=0;S(5);let sh=0;for(let i=0;i<200&&!f.ko;i++){clr();me.yaw=Math.atan2(f.x-me.x,f.z-me.z)-.0;PA.draw(.016);if(i%16==0){PA.attack();sh++}S(1)}L('pistol: down',!!f.ko,'after shots',sh,'ammo',me.ammo,'heat',me.heat.toFixed(1));
// gun foe
PA.clearFoes();me.heat=0;me.hp=100;f=PA.spawnFoe(me.x+12,me.z,{gun:1,wake:1});let h0=0;S(600,()=>{clr();if(me.hp<50&&!h0)h0=PA.time||1});L('gun foe 10s: my hp',me.hp.toFixed(0),'aim',f.aimW);
PA.clearFoes();me.heat=0;me.hp=100;S(5);
return o.join('\\n')})()`));

const F=`const b=PA.room('bar');me.x=b.bay[0];me.z=b.bay[1]+1;clr();me.hp=100;PA.clearFoes();me.held=null;me.act=null;`;
const cam=(a,d,y=1.5)=>`PA.draw(.016);PA.draw(.016);const f0=me;window.PA_CAM=[me.x+Math.sin(${a})*${d},${y},me.z+Math.cos(${a})*${d},me.x,1.1,me.z];PA.draw(.016);`;
await shot('c1',F+`me.wep=0;const f=PA.spawnFoe(me.x+1.2,me.z,{wake:1,cd:.2});me.yaw=me.h=Math.PI/2;S(40);me.combo=1;me.atkT=0;me.yaw=Math.PI/2;PA.attack();S(10);`+cam(.3,3.4));
await shot('c2',F+`me.wep=1;const f=PA.spawnFoe(me.x+1.3,me.z,{wake:1});me.yaw=me.h=Math.PI/2;S(10);PA.attack();S(13);`+cam(-.3,3.4));
await shot('c3',F+`me.wep=2;me.ammo=20;const f=PA.spawnFoe(me.x+7,me.z,{gun:1,wake:1,cd:3}),g=PA.spawnFoe(me.x+8,me.z+2,{gun:1,wake:1,cd:3});me.yaw=me.h=Math.PI/2;me.pitch=.02;PA.inp.aim=1;window.PA_CAM=null;S(50);me.yaw=Math.atan2(f.x-me.x,f.z-me.z)+.05;PA.K;S(3);PA.draw(.016);PA.draw(.016);PA.attack();PA.draw(.016)`);
await shot('c4',F+`me.wep=1;me.yaw=Math.PI;S(30);`+cam(0.6,2.6));
await shot('c5',F+`me.wep=2;me.yaw=me.h=Math.PI/2;PA.inp.aim=0;const f=PA.spawnFoe(me.x+3,me.z,{hp:20,wake:1});S(4);PA.hurt(f,99,1,0,me,1);S(28);`+cam(0.2,5));
await shot('c6',F+`me.wep=0;const c=PA.cars.find(c=>c.keep);const it=PA.spawnItem('box',me.x+.6,.5,me.z);S(30);PA.useCar();me.yaw=0;S(20);`+cam(0.5,3));
await shot('c7',F+`PA.W.hour=22;me.heat=3;S(500,i=>{me.hp=100;me.bust=0;me.heat=3;me.cool=0});window.PA_CAM=[me.x+14,2,me.z+14,me.x,9,me.z];PA.draw(.016)`);
await shot('c8',`PA.W.hour=9;me.heat=0;PA.clearFoes();me.x=PA.P.plaza[0]-14;me.z=PA.P.plaza[1];S(300);PA.placeFlock();const q=PA.birds[0];S(60);PA.draw(.016);window.PA_CAM=[q.x+3,1.3,q.z+3,q.x,.3,q.z];PA.draw(.016)`);
await b.close();

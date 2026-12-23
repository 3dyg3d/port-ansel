import {open} from './open.mjs';const {b,p}=await open(320,180,{q:'1'});
console.log(await p.evaluate(()=>{const out=[],L=(...a)=>out.push(a.join(' '));PA.play();const S=n=>{for(let i=0;i<n;i++)PA.sim(.033)};S(60);// police: stand still, get caught
PA.me.heat=2;const cash=PA.me.cash;let t=0;while(t<3000&&PA.me.heat>0){S(1);t++}L('stand still with 2 stars: ends after',(t*.033).toFixed(0)+'s','cash change',PA.me.cash-cash);
// police: drive away
const c=PA.mkCar('coupe',PA.RX[4]+2,PA.RZ[4]-30,0,'mine');c.empty=1;PA.me.car=c;PA.me.heat=3;let mx=0,seen=0;for(let i=0;i<900;i++){PA.inp.gas=c.vf<17?1:0;S(1);if(c.z>380||c.hp<=0){PA.tp(c,PA.RX[4]+2,-380,0);c.hp=100}const k=PA.cars.filter(c=>c.mode=='cop');mx=Math.max(mx,k.length);if(k.some(c=>c.see))seen++}L('chase: max patrol cars',mx,'frames in sight',seen,'/900','NaN',PA.cars.some(c=>!isFinite(c.x+c.z+c.h)));
return out.join('\n')}));await b.close();

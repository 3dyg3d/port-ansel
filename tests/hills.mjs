import {open} from './open.mjs';const {b,p,shot}=await open(900,460,{q:2});
console.log(await p.evaluate(()=>{const o=[];PA.play();PA.setLevel(3,0);const M=PA.me;for(const c of PA.cars)if(c!==M.car&&c.mode!=='parked'){}
// round trip of the bend
PA.setWarp(-100,-100);let e=0;for(let i=0;i<400;i++){const q=[Math.random()*160-180,Math.random()*20,Math.random()*160-180],v=PA.unrel(PA.rel({x:q[0],y:q[1],z:q[2]}));e=Math.max(e,Math.hypot(v.x-q[0],v.y-q[1],v.z-q[2]))}o.push('round trip error '+e.toExponential(1));
let pick=null;for(let x=-400;x<=400;x+=1){const i=PA.RZ.findIndex(z=>0);}
const c=PA.mkCar('sedan',0,0,0,'mine');const put=(x,z,h)=>{PA.tp(c,x,z,h);M.car=c;c.mode='mine';M.x=x;M.z=z;for(const k of [...PA.cars])if(k!==c&&Math.hypot(k.x-x,k.z-z)<60){PA.dropBody(k);PA.cars.splice(PA.cars.indexOf(k),1)}for(let i=0;i<30;i++)PA.sim(1/60)};
// steepest street point on an avenue
let best=[0];for(const x of PA.RX)for(let z=-380;z<380;z+=5){const g=PA.slopeAt(x,z)[1];if(Math.abs(g)>Math.abs(best[0]))best=[g,x,z]}o.push('steepest street '+(best[0]*100).toFixed(0)+'% at '+best.slice(1));
put(best[1]+2,best[2],best[0]>0?0:Math.PI);const z0=c.z;PA.inp.gas=0;PA.K={};let r=[];c.vz=0;for(let i=0;i<120;i++){PA.inp.gas=0;PA.sim(1/60)}o.push('at rest on the hill moves '+(c.z-z0).toFixed(2)+' m in 2 s, h '+PA.hillY(c.x,c.z).toFixed(1));
const run=(gas,n)=>{for(let i=0;i<n;i++){PA.inp.gas=gas;PA.inp.brake=0;PA.inp.steer=0;PA.sim(1/60)}};
const up=best[0]>0?0:Math.PI;put(best[1]+2,best[2],up);run(1,120);const vu=c.vf;put(best[1]+2,best[2],up+Math.PI);run(1,120);o.push('after 2 s: uphill '+(vu*3.6).toFixed(0)+' km/h, downhill '+(c.vf*3.6).toFixed(0)+' km/h');
put(PA.RX[4]+2,300,Math.PI);const h0=PA.mapYaw(c.x,c.z,c.h),x0=c.x;for(let i=0;i<8;i++){run(.45,30);r.push((c.x-x0).toFixed(1))}o.push('no steering on a bend: sideways '+r.join(' ')+' map heading change '+(PA.mapYaw(c.x,c.z,c.h)-h0).toFixed(3)+' speed '+(c.vf*3.6).toFixed(0)+' up '+c.up.toFixed(2)+' y '+c.py.toFixed(2));
// aiming at someone 40 m away in the picture
M.car=null;c.mode='parked';return o.join('\n')}));
await shot('h1',`PA.me.x=PA.RX[2]-3;PA.me.z=-60;PA.me.yaw=Math.PI;PA.setLevel(1,0);for(let i=0;i<20;i++)PA.sim(.016);PA.draw(.016);PA.hud(1)`);await b.close();

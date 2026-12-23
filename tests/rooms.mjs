import {open} from './open.mjs';const {b,p,shot}=await open(960,540,{q:'2'});
console.log(await p.evaluate(()=>{const o=[];PA.play();window.me=PA.me;window.S=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);PA.sim(1/60)}};S(30);
o.push('rooms '+PA.ROOMS.map(r=>r.type+' '+r.mid.map(v=>v.toFixed(0))+' box '+r.box.map(v=>v.toFixed(0))).join(' | '));o.push('spots '+PA.SPOTS.length+' items '+PA.ITEMSP.length+' cast '+PA.CASTSP.length);
// walk in through each door
for(const r of PA.ROOMS){me.x=r.bay[0];me.z=r.bay[1];const f=()=>{me.yaw=Math.atan2(r.mid[0]-me.x,r.mid[1]-me.z)};me.yaw=r.out+Math.PI;PA.inp.y=1;S(200);PA.inp.y=0;o.push(r.type+' inside after walking: '+(PA.roomIn(me.x,me.z)?.type)+' items '+PA.items.length+' cast '+PA.peds.filter(p=>p.room===r).length)}
return o.join('\n')}));
for(const t of ['cafe','bar','deli','gym','home','loans']){
 await shot('r_'+t,`const r=PA.room('${t}');me.x=r.mid[0];me.z=r.mid[1];S(40);const v=r.box;const o=r.out;PA.W.hour=14;const cx=r.mid[0]+Math.sin(o)*4.1+Math.cos(o)*4.2,cz=r.mid[1]+Math.cos(o)*4.1-Math.sin(o)*4.2;window.PA_CAM=[cx,2.1,cz,r.mid[0]-Math.sin(o)*2.5,1.1,r.mid[1]-Math.cos(o)*2.5];PA.camera.fov=70;PA.camera.updateProjectionMatrix();me.x=r.door[0];me.z=r.door[1];PA.draw(.016)`)}
await shot('r_out',`const r=PA.room('cafe'),o=r.out;me.x=r.mid[0]+Math.sin(o)*12;me.z=r.mid[1]+Math.cos(o)*12;S(20);window.PA_CAM=[r.mid[0]+Math.sin(o)*15+Math.cos(o)*5,2,r.mid[1]+Math.cos(o)*15-Math.sin(o)*5,r.mid[0],1.8,r.mid[1]];PA.draw(.016)`);
await shot('r_out2',`PA.W.hour=21.5;const r=PA.room('bar'),o=r.out;me.x=r.mid[0]+Math.sin(o)*12;me.z=r.mid[1]+Math.cos(o)*12;S(20);window.PA_CAM=[r.mid[0]+Math.sin(o)*13+Math.cos(o)*5,2,r.mid[1]+Math.cos(o)*13-Math.sin(o)*5,r.mid[0],1.8,r.mid[1]];PA.draw(.016)`);
await b.close();

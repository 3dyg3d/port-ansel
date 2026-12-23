import {open} from './open.mjs';const {b,p}=await open(320,180,{q:'1'});
console.log(await p.evaluate(()=>{const out=[],L=(...a)=>out.push(a.join(' '));PA.play();const S=n=>{for(let i=0;i<n;i++)PA.sim(.033)};S(60);
// two minutes of traffic
let st={};const tr=new Map();S(1800);const d=PA.cars.filter(c=>c.mode=='drive');L('driving',d.length,'stopped',d.filter(c=>c.v<.3).length,'stuck>5',d.filter(c=>c.stuck>5).length,'off-road',d.filter(c=>!PA.RX.some(x=>Math.abs(x-c.x)<7)&&!PA.RZ.some(z=>Math.abs(z-c.z)<7)).length,'loose',PA.cars.filter(c=>c.mode=='loose').length,'fallen peds',PA.peds.filter(p=>p.st==3).length);
const inside=PA.peds.filter(p=>PA.colliders.some(c=>!c.r&&p.x>c.x0&&p.x<c.x1&&p.z>c.z0&&p.z<c.z1)).length;const mv=PA.peds.map(p=>[p.x,p.z]);S(200);L('peds inside walls',inside,'moved<1m',PA.peds.filter((p,i)=>Math.hypot(p.x-mv[i][0],p.z-mv[i][1])<1).length,'/',PA.peds.length);
return out.join('\n')}));await b.close();
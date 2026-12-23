import {open} from './tone.mjs';
// desktop menu, and phone portrait menu; plus fallback with the engine blocked
const {b,p}=await open(1100,700,{q:'2'});await p.evaluate(()=>PA.draw(.016));await p.screenshot({path:'out/y1.png'});await b.close();
const o=await open(390,800,{ctx:{isMobile:true,hasTouch:true}});await o.p.evaluate(()=>PA.draw(.016));await o.p.screenshot({path:'out/y2.png'});await o.b.close();
const f=await open(320,180,{q:'1',init:"const W=WebAssembly;W.instantiate=()=>Promise.reject(Error('blocked'));W.compile=W.instantiate;W.instantiateStreaming=W.instantiate;W.Module=function(){throw Error('blocked')}"});console.log('no wasm',await f.p.evaluate(()=>{PA.play();for(let i=0;i<30;i++)PA.sim(.03);const c=PA.cars.find(c=>c.keep);PA.me.x=c.x;PA.me.z=c.z-1.5;PA.sim(.03);PA.useCar();PA.inp.gas=1;for(let i=0;i<60;i++)PA.sim(.03);PA.draw(.016);return [PA.PH.on,(PA.me.car.vf*3.6).toFixed(0)]}));await f.b.close();

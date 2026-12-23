export const setup=`const me=PA.me;PA.play();for(let i=0;i<5;i++)PA.sim(.02);{const c=PA.cars.find(c=>c.keep);me.x=c.x;me.z=c.z-1.5;PA.sim(.03);PA.useCar()}window.C=me.car;PA.W.hour=10.5;
window.S=(n,f)=>{for(let i=0;i<n;i++){f&&f(i);PA.sim(1/60)}};window.s=()=>[C.x.toFixed(1),C.z.toFixed(1),(C.py??-1).toFixed(2),((C.vf||0)*3.6).toFixed(0)+'kmh','h'+C.h.toFixed(2),'up'+(C.up??1).toFixed(3),'gnd'+C.gnd].join('/');
window.clear=()=>{for(const c of PA.cars)if(c!==C&&c.mode!=='gone'){PA.dropBody(c);c.x=300+Math.random();c.z=460;c.mode='parked';c.vx=c.vz=0;c.q=null;c.py=null}}`;

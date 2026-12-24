import {open} from './open.mjs';const {b,p,shot}=await open(320,180,{q:'1'});
console.log(await p.evaluate(()=>{const out=[],L=(...a)=>out.push(a.join(' '));localStorage.removeItem('portansel.m3');PA.play();const me=PA.me,S=n=>{for(let i=0;i<n;i++)PA.sim(.033)};
for(let n=0;n<130;n++){S(30);if(!PA.job){S(100);if(!PA.job)continue;}const s=PA.job.s;const nm=PA.job.d.n;if(nm==='Low Water')break;if(PA.job.d.free&&n>5&&window.fr)break;if(PA.job.d.free)window.fr=1;const foes=()=>PA.peds.filter(q=>(q.role==='foe')&&!q.ko&&!q.off);me.hp=100;L(nm,'|',s.text,'| heat',me.heat.toFixed(1),'foes',foes().length,PA.goal?Math.hypot(PA.goal.x-me.x,PA.goal.z-me.z).toFixed(0)+'m':'');
if(s.in){const c=PA.cars.find(c=>c.keep);me.x=c.x;me.z=c.z-1.6;S(1);PA.useCar();S(2);continue}
if(s.lose){me.cool=99;S(3);continue}if(s.chase){PA.job.van.hp=0;S(2);continue}
if(s.hold){for(let i=0;i<90&&PA.job&&PA.job.s===s;i++){me.hp=100;me.bust=0;S(30)}continue}
if(s.room||s.fight||s.thief||s.spar){if(me.car){me.car.vx=me.car.vz=0;PA.tp(me.car,-200,PA.RZ[8]-3,1.57);S(3);PA.useCar();S(2)}}
if(s.thief){const t=PA.job.thief;L('  thief',t?.x.toFixed(0),t?.z.toFixed(0));S(120);L('  after 4s',t.x.toFixed(0),t.z.toFixed(0),'v',t.v.toFixed(1));me.x=t.x+.5;me.z=t.z;S(3);continue}
if(s.spar){const r=PA.room('gym');me.x=r.desk[0];me.z=r.desk[1];S(2);PA.useCar();S(20);const f=PA.peds.find(q=>q.spar&&!q.off);L('  spar foe',!!f,f&&f.v);if(f){PA.hurt(f,999,1,0,me);S(3)}continue}
if(PA.goal){const g=PA.goal;if(me.car)PA.tp(me.car,g.x,g.z,0);else{me.x=g.x;me.z=g.z}S(2)}
if(s.fight&&PA.job){const l=foes();L('  spawned',l.length,'guns',l.filter(q=>q.gun).length,'indoors?',l.map(q=>PA.roomIn(q.x,q.z)?.type||'-').join());l.forEach(q=>PA.hurt(q,999,1,0,me));S(3)}}
L('cash',me.cash);return out.join('\n')}));await b.close();

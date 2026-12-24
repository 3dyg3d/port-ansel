import {open} from './open.mjs';const V=+process.argv[2]||0;const {b,p}=await open(320,180,{q:'1',init:'localStorage.clear()'});
console.log(await p.evaluate(V=>{const out=[],L=(...a)=>out.push(a.join(' '));try{PA.play();const me=PA.me,S=n=>{for(let i=0;i<n;i++)PA.sim(.033)};PA.JOBS.length;PA.m=11;const seen=new Map();let s0=null,same=0;
for(let n=0;n<900;n++){S(8);me.hp=100;me.bust=0;const J=PA.job;if(!J){S(20);if(window.fin)break;continue}if(J.d.free){L('free play after',n);break}const s=J.s,k=J.d.n+' / '+s.text;if(s!==s0){s0=s;same=0;L(k,'| heat',me.heat.toFixed(1),s.ride?'with '+s.ride:'','h',PA.W.hour.toFixed(1),'rain',PA.W.rain.toFixed(1));seen.set(s,(seen.get(s)||0)+1);if(seen.get(s)>2){L('REPEAT',document.getElementById('sub').textContent);break}}else if(++same>260){L('STUCK',JSON.stringify(PA.goal),me.x|0,me.z|0,document.getElementById('obj').textContent,PA.riderOf()&&JSON.stringify([PA.riderOf().inCar?1:0,PA.riderOf().x|0,PA.riderOf().z|0]));break}
if(s.choice){S(60);if(PA.ask){PA.choose(V%2);if(V===2&&s.choice.flag==='name'){PA.choose(2)}S(5)}else S(60);continue}
const getIn=()=>{if(!me.car){let c=PA.cars.find(c=>c.keep&&!c.tail&&c.mode!=='run')||PA.cars[0];PA.dropBody(c);c.hp=100;c.flat=0;c.lock=0;c.x=me.x+3;c.z=me.z;c.mode='parked';c.q=c.py=null;c.vx=c.vz=0;S(2);me.x=c.x+1.4;me.z=c.z;PA.useCar();S(2)}};
if(s.in){getIn();continue}
if(s.ride){getIn();S(20)}
if(s.tail){getIn();const c=J.tail;if(c){const h=c.h;PA.tp(me.car,c.x-Math.sin(h)*45,c.z-Math.cos(h)*45,h);window.t0=(window.t0||0)+1;if(window.t0%25===1)L('   tail at',c.x|0,c.z|0,'v',(c.vf||0).toFixed(1),'go',c.tail?.go)}S(6);continue}
if(s.lose){me.cool=199;me.heat=Math.min(me.heat,.2);S(6);continue}if(s.chase){J.van.hp=0;S(2);continue}if(s.hold){S(60);continue}
if(s.room||s.fight||s.foot){if(me.car&&(!s.foot||Math.hypot(me.x-PA.goal.x,me.z-PA.goal.z)<6)){me.car.vx=me.car.vz=0;if(!s.foot)PA.tp(me.car,-200,PA.RZ[8]-3,1.57);S(3);PA.useCar();S(2)}}
if(PA.goal){const g=PA.goal;if(s.p==='garage')me.heat=0;if(me.car){if(Math.hypot(me.x-g.x,me.z-g.z)>5||same>30)PA.tp(me.car,g.x,g.z,0)}else{me.x=g.x;me.z=g.z}S(2)}
if(s.fight&&PA.job?.s===s){PA.peds.filter(q=>q.role==='foe'&&!q.ko&&!q.off).forEach(q=>PA.hurt(q,999,1,0,me));S(3)}}
S(1200);L('flags',JSON.stringify(PA.FLAGS),'ending shown',!document.getElementById('choice').hidden,document.querySelector('#choice h2')?.textContent,'cash',me.cash,'clocks',PA.clockSet.at.length);}catch(e){L(e.stack)}return out.join('\n')},V));await b.close();

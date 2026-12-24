import {open} from './open.mjs';import {setup} from './lib.mjs';const {b,p}=await open(320,180,{q:'1'});
await p.evaluate(setup);
const r=await p.evaluate(async()=>{const o=[],W=ms=>new Promise(r=>setTimeout(r,ms));PA.sfx.init();for(let i=0;i<60&&!PA.sfx.ready;i++)await W(250);o.push('ready '+PA.sfx.ready+' bufs '+Object.keys(PA.sfx.buf).length);
const A=PA.sfx.ctx;o.push('ctx '+(A?A.state:'none'));if(!A)return o.join('\n');const an=A.createAnalyser();an.fftSize=16384;PA.sfx.master.connect(an);const d=new Float32Array(16384);
const m=async(n,f,k=1)=>{let pk=0,s=0,c=0;for(let i=0;i<20;i++){f&&f(i);for(let j=0;j<k;j++)PA.sim(1/60*3);PA.draw(.05);PA.sfx.frame(.05);await W(50);an.getFloatTimeDomainData(d);let q=0;for(const x of d){pk=Math.max(pk,Math.abs(x));q+=x*x}s+=q/d.length;c++}o.push(n+' rms '+(20*Math.log10(Math.sqrt(s/c)+1e-9)).toFixed(1)+'dB peak '+(20*Math.log10(pk+1e-9)).toFixed(1)+' gear '+PA.sfx.gear)};
clear();PA.tp(C,PA.RX[4]-2,PA.RZ[1],0);await m('idle');await m('gas',()=>PA.inp.gas=1);await m('fast',()=>PA.inp.gas=1);PA.inp.gas=0;await m('brake',()=>PA.inp.brake=1);PA.inp.brake=0;C.b.setLinvel({x:0,y:0,z:0},true);await m('rest');PA.useCar();await m('on foot');await m('walk',()=>{PA.inp.y=1;PA.inp.my=1});PA.inp.y=0;
await m('shots',i=>i%5==0&&PA.sfx.shot(1));await m('radio1',i=>i||PA.sfx.setRadio());PA.sfx.setRadio();await m('radio2');PA.sfx.setRadio();PA.W.wet=1;PA.W.hour=2;await m('night');
return o.join('\n')});console.log(r);await b.close();

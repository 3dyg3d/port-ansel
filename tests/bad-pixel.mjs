import {open} from './open.mjs';const {b,p}=await open(1270,640,{q:'3'});
console.log(await p.evaluate(async()=>{const o=[];const T=await import('three');PA.play();PA.me.yaw=PA.me.h;const r=PA.renderer;for(let i=0;i<8;i++)PA.sim(1/60);
const w=1270,h=640,rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4}),B=new Uint16Array(w*h*4);
const scan=(n)=>{r.setRenderTarget(rt);r.clear();r.render(PA.scene,PA.camera);r.readRenderTargetPixels(rt,0,0,w,h,B);r.setRenderTarget(null);let nan=0,inf=0,neg=0,at=null,mx=0;for(let i=0;i<B.length;i++){if(i%4===3)continue;const v=B[i],e=v&0x7c00;if(e===0x7c00){(v&0x3ff)?nan++:inf++;at=at||[(i>>2)%w,Math.floor((i>>2)/w)]}else{if(v&0x8000&&(v&0x7fff))neg++;mx=Math.max(mx,T.DataUtils.fromHalfFloat(v&0x7fff))}}return n+' nan '+nan+' inf '+inf+' neg '+neg+' at '+at+' max '+mx.toFixed(0)};
for(let i=0;i<8;i++)PA.draw(.016);o.push(scan('start'));
const g=document.getElementById('gl'),c=document.createElement('canvas');c.width=64;c.height=32;const dark=()=>{PA.draw(.016);const x=c.getContext('2d');x.drawImage(g,0,0,64,32);const d=x.getImageData(0,0,64,32).data;let k=0;for(let i=0;i<d.length;i+=4)if(d[i]+d[i+1]+d[i+2]<24)k++;return (k/2048*100).toFixed(0)+'% black'};
o.push(dark());
// poison one small spot
const m=new T.Mesh(new T.PlaneGeometry(.02,.02),new T.ShaderMaterial({uniforms:{z:{value:0}},fragmentShader:'uniform float z;void main(){gl_FragColor=vec4(vec3(sqrt(z-1.)),1.);}',side:2}));const d=new T.Vector3();PA.camera.getWorldDirection(d);const q=new T.Vector3();PA.camera.getWorldPosition(q);m.position.copy(q).addScaledVector(d,2);m.lookAt(q);PA.scene.add(m);o.push(scan('one bad spot'));o.push(dark());return o.join('\n')}));
await p.screenshot({path:'out/k1.png'});await b.close();

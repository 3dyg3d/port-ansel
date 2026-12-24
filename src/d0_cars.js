
/* ---------- detailed cars, for the high and ultra levels ----------
   One smooth skin per type. Shut lines, lamps, grilles, trim and window outlines are drawn on a flat pattern of that skin
   (red = seams, green = black trim, blue = lamp or glass, alpha = bright parts) and the shader reads it. */
const CARHD=Q>2,CK=Q>3?620:310,CTW=Q>3?4096:2048,CTH=CTW/2,CLAY={sedan:0,hatch:1,suv:2,van:3,coupe:4,taxi:5,police:6},CPL={value:null},CPD={value:[]};
const HDP={ // lamp and grille design, in shares of the half width and metres
 sedan:{hl:[.50,.17,.075],tl:[.30,.16,.07],gr:[.40,.20,.02],doors:2,nose:.05},hatch:{hl:[.52,.20,.06],tl:[.60,.34,.05],gr:[.44,.15,.05],doors:2,nose:.07},
 suv:{hl:[.55,.17,.09],tl:[.62,.30,.07],gr:[.48,.27,.05],doors:2,nose:.06,clad:1},van:{hl:[.58,.24,.05],tl:[.78,.42,-.05],gr:[.50,.18,.04],doors:1,nose:.06,clad:1},coupe:{hl:[.50,.13,.05],tl:[.12,.13,.06],gr:[.46,.10,.14],doors:1,nose:.05}};
HDP.taxi=HDP.police=HDP.sedan;
const CPN={};const carPlan=(S,t)=>CPN[t]??=carPlan_(S,t);function carPlan_(S,t){const D=HDP[t],h=S.L/2,W=S.W,nf=t==='coupe'?11:13,nr=S.panel?28:D.tl[1]>.25?24:16,m=2.7,cz=[S.wb/2+.02,-S.wb/2+.02],ar=S.wr*1.13,base=.19+(S.lift||0)*1.2+(S.low||0);
 const top=z=>curve(S.top,z)+D.nose*sstep(h*.55,h,z),P=(f,w,hl,zc=0)=>{const s=sin(f),c=cos(f);return[w*max(0,s)**(2/m),zc+hl*sign(c)*abs(c)**(2/(c>0?nf:nr))]};
 const line=(w,hl,zc,step)=>{const pts=[],fs=[];for(let i=1;i<=1500;i++)fs.push(i/1500*PI);for(let i=1;i<600;i++)fs.push(fOf(zc-hl+2*hl*i/600,hl,zc));fs.sort((a,b)=>a-b);const N=fs.length;let q=P(0,w,hl,zc),a=0,last=0;pts.push([0,q[0],q[1],0]);for(let i=1;i<=N;i++){const f=fs[i-1],r=P(f,w,hl,zc);a+=hypot(r[0]-q[0],r[1]-q[1]);q=r;if(a-last>=step||i===N){pts.push([f,r[0],r[1],a]);last=a}}return pts};
 const fOf=(z,hl,zc=0)=>Math.acos(clamp(sign(z-zc)*(abs(z-zc)/hl)**((z>zc?nf:nr)/2),-1,1));
 // where the lines of the side meet the outline
 const dense=line(W,h,0,.004),aOfZ=z=>{let b=dense[0];for(const p of dense)if(p[1]>W*.45&&abs(p[2]-z)<abs(b[2]-z)||b===dense[0]&&p[1]>W*.45)b=p;return b[3]},aF=x=>{for(const p of dense)if(p[1]>=x*W)return p[3];return 0},tot=dense[dense.length-1][3],aR=x=>{for(let i=dense.length;i--;)if(dense[i][1]>=x*W)return dense[i][3];return tot};
 const Hm=max(...S.roof.map(r=>r[1])),re=Hm-.055,belt=top(-.2),pk=S.roof.find(r=>r[1]===Hm)[0],rA=z=>curve(S.roof,z);
 const zf=k=>{const y=lerp(top(S.roof[S.roof.length-1][0])-.01,re,k);let z=S.roof[S.roof.length-1][0];while(rA(z)<y&&z>pk)z-=.004;return z},zr=k=>{const y=lerp(top(S.roof[0][0])-.01,re,k);let z=S.roof[0][0];while(rA(z)<y&&z<pk)z+=.004;return z};
 const wb=W*.9,wt=W*(S.panel?.84:.71),gm={},gl=k=>gm[k]??=(k=>{const a=zf(k)+.03,b=zr(k)+(S.panel?.03:.0);return{zc:(a+b)/2,hl:(a-b)/2,w:lerp(wb,wt,k)+.028*sin(PI*k)}})(k);
 const g0=gl(0),gd=line(g0.w,g0.hl,g0.zc,.004),gt=gd[gd.length-1][3],gZ=z=>{let b=null;for(const p of gd)if(p[1]>g0.w*.5&&(!b||abs(p[2]-z)<abs(b[2]-z)))b=p;return b[3]},gF=x=>{for(const p of gd)if(p[1]>=x*g0.w)return p[3];return 0},gR=x=>{for(let i=gd.length;i--;)if(gd[i][1]>=x*g0.w)return gd[i][3];return gt};
 return{D,h,W,cz,ar,base,top,P,line,fOf,aOfZ,aF,aR,tot,Hm,re,belt,zf,zr,gl,g0,gt,gZ,gF,gR,S}}
/* seats and driver seen through the windows are worked out per pixel */
const T0=0,T1=1.22,T2=2.30; // the three strips of the pattern: sides, bonnet and boot, cabin
function carHD(S,t){const p=carPlan(S,t),{D,h,W,cz,ar,base,top}=p,out=[[],[],[],[],[]],uv=[[],[],[],[],[]],lay=CLAY[t],col=[];
 const V=(k,q,u)=>{out[k].push(...q);uv[k].push(u[0]*CK/CTW,u[1]*CK/CTH,lay)};
 const sheet=(rows,us,ks)=>{for(let i=0;i<rows.length-1;i++)for(let j=0;j<rows[0].length-1;j++){const k=typeof ks==='function'?ks(i,j):ks;if(k==null)continue;const a=rows[i][j],b=rows[i+1][j],c=rows[i+1][j+1],d=rows[i][j+1],A=us[i][j],B=us[i+1][j],C_=us[i+1][j+1],E=us[i][j+1],M=q=>[-q[0],q[1],q[2]];
   for(const kk of[].concat(k)){for(const [q,w] of[[a,A],[b,B],[c,C_],[a,A],[c,C_],[d,E]])V(kk,q,w);for(const [q,w] of[[a,A],[c,C_],[b,B],[a,A],[d,E],[c,C_]])V(kk,M(q),w)}}};
 // columns round half of the car, with a clean circle at each wheel
 let cols=p.line(W,h,0,Q>3?.05:.075).filter(q=>q[1]<W*.7||cz.every(c=>abs(q[2]-c)>ar+.012));for(const c of cz)for(let i=0;i<=(Q>3?28:18);i++){const z=c+ar*cos(i/(Q>3?28:18)*PI),f=p.fOf(z,h),q=p.P(f,W,h);cols.push([f,q[0],q[1],p.aOfZ(z)])}cols.sort((a,b)=>a[0]-b[0]);
 const side=[[0,.075],[.03,.036],[.09,.014],[.14,.006],[.19,.005],[.22,.02],[.32,.017],[.42,.012],[.52,.007],[.6,.003],[.66,0],[.70,.001],[.725,.013],[.79,.02],[.86,.032],[.92,.05],[.965,.07],[1,.1]],front=[.12,.06,.02,0,0,.012,.012,.014,.018,.024,.03,.035,.041,.052,.066,.086,.11,.15];
 const rows=[],us=[],edge=[];for(const [f,x,z,a] of cols){const e=1e-3,q1=p.P(max(0,f-e),W,h),q2=p.P(min(PI,f+e),W,h);let nx=-(q2[1]-q1[1]),nz_=q2[0]-q1[0];const l=hypot(nx,nz_)||1;nx/=l;nz_/=l;if(f<.002){nx=0;nz_=1}if(f>PI-.002){nx=0;nz_=-1}const wz=nz_*nz_,yt=top(z),arch=x>W*.7?cz.find(c=>abs(z-c)<=ar+1e-4):undefined;const yb=arch===undefined?base:max(base,S.wr+sqrt(max(0,ar*ar-(z-arch)**2)));const r=[],u=[];
  side.forEach(([s,i],k)=>{let y=lerp(base,yt,s);y=max(y,yb+min(k,3)*.004*(yb>base?1:0));const se=(y-base)/(yt-base);if(yb>base&&se>s+.004){let e=k;while(e<side.length-1&&side[e][0]<se)e++;i=lerp(side[e-1][1],side[e][1],(se-side[e-1][0])/(side[e][0]-side[e-1][0]))}let inn=lerp(i,front[k]*(nz_<0&&k>13&&D.tl[1]>.25?.55:1),wz);if(yb>base&&s<.3)inn=min(inn,.014);let fl=0;if(wz<.5)for(const c of cz){const d=hypot(z-c,y-S.wr);fl+=.024*exp(-(((d-ar)/.075)**2))}const o=fl-inn;r.push([max(0,x+nx*o),y,z+nz_*o]);u.push([a,y-.1+T0])});
  // over the top to the middle
  const E=r[r.length-1],cr=.035*(1-min(1,abs(z)/h)**8);edge.push([E,z,yb]);rows.push(r);us.push(u)}
 const lamp=(i,j)=>{const a=(cols[i][3]+cols[i+1][3])/2,k=[0];if(j>=6){if(a<p.aF(.5)+1.1)k.push(3);if(a>p.aR(.5)-1.1)k.push(4)}return k};sheet(rows,us,lamp);
 const sx=[1,.96,.9,.8,.66,.5,.3,.12,0],zi=p.g0.zc-p.g0.hl+.08,za=p.g0.zc+p.g0.hl-.1,tr=[],tu=[];for(const [E,z] of edge){const cr=.045*(1-min(1,abs(E[2])/(h-.12))**6),r=[],u=[];for(const s of sx){const bulge=E[2]>za?.012*exp(-(((s-.62)/.12)**2))*sstep(h,h-.5,E[2]):0;r.push([E[0]*s,E[1]+cr*(1-s**2.6)+bulge,E[2]]);u.push([E[2]+h+.1,T1+E[0]*s])}tr.push(r);tu.push(u)}
 sheet(tr,tu,(i,j)=>j>=2&&edge[i][0][2]<za&&edge[i+1][0][2]>zi?null:0);
 // cabin: glass and pillars share one shell, the pattern says which is which
 const kn=[0,.06,.2,.35,.5,.65,.8,.9,.96,1],gc=p.line(p.g0.w,p.g0.hl,p.g0.zc,Q>3?.06:.085),cr=[],cu=[],roof=[],ru=[];for(const [f,,,a] of gc){const r=[],u=[];for(const k of kn){const g=p.gl(k),q=p.P(f,g.w,g.hl,g.zc),z0=p.P(f,p.g0.w,p.g0.hl,p.g0.zc)[1];r.push([q[0],lerp(top(z0)-.012,p.re,k),q[1]]);u.push([a,T2+k*.8])}cr.push(r);cu.push(u);const E=r[r.length-1],g=p.gl(1),q=[],w=[];for(const s of[1,.985,.955,.9,.8,.6,.35,0]){const zz=min(1,abs(E[2]-g.zc)/g.hl),e=1-zz**14;q.push([E[0]*s,E[1]+(.024*(1-s**14)+.034*(1-s*s))*e,E[2]]);w.push([a,T2+.83])}roof.push(q);ru.push(w)}
 sheet(cr,cu,[0,1]);sheet(roof,ru,0);
 // underneath, and the dark wells the wheels sit in
 const dark=[.012,.012,.013],Tq=(a,b,c,d)=>{for(const q of[a,b,c,a,c,d]){out[2].push(...q)}};const mark=(c,f)=>{const s=out[2].length/3;f();col.push([s,out[2].length/3,c])};
 mark(dark,()=>{for(let i=0;i<edge.length-1;i++){const g=(k)=>{const x=rows[k][0][0],z=rows[k][0][2];return[edge[k][2]>base+.001||cz.some(c=>abs(z-c)<ar+.01)&&x>W*.6?min(x,W-.34):x,base+.02,z]},a=g(i),b=g(i+1);for(const s of[1,-1]){const A=[a[0]*s,a[1],a[2]],B=[b[0]*s,b[1],b[2]],c=[0,b[1],b[2]],d=[0,a[1],a[2]];s>0?Tq(A,d,c,B):Tq(A,B,c,d)}}
  for(const c of cz)for(const s of[1,-1]){const n=18,r=ar+.004,pt=(i,x)=>[s*x,S.wr+r*sin(i/n*PI),c+r*cos(i/n*PI)],x0=W-.012,x1=W-.36;for(let i=0;i<n;i++){const a=pt(i,x0),b=pt(i,x1),d=pt(i+1,x0),e=pt(i+1,x1),m=[s*x1,S.wr,c];if(s<0){Tq(a,d,e,b);out[2].push(...b,...e,...m)}else{Tq(a,b,e,d);out[2].push(...b,...m,...e)}}for(const z of[1,-1]){const a=[s*x0,S.wr,c+z*r],b=[s*x1,S.wr,c+z*r],d=[s*x0,base,c+z*r],e=[s*x1,base,c+z*r];s*z<0?Tq(a,b,e,d):Tq(a,d,e,b)}}});
 const M4=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz)).setPosition(x,y,z),add=(k,g,m,c)=>{g=(g.index?g.toNonIndexed():g).clone().applyMatrix4(m);const s=out[k].length/3;out[k].push(...g.attributes.position.array);if(k===2)col.push([s,out[2].length/3,c]);else for(let i=0;i<g.attributes.position.count;i++)uv[k].push(.0005,(T2+.86)*CK/CTH,lay)};
 const RB=(k,c,x,y,z,w,hh,d,rx=0,ry=0,pw=5,s=5)=>{const g=new THREE.BoxGeometry(2,2,2,s,s,s),q=g.attributes.position;for(let i=0;i<q.count;i++){const X=q.getX(i),Y=q.getY(i),Z=q.getZ(i),r=(abs(X)**pw+abs(Y)**pw+abs(Z)**pw)**(-1/pw);q.setXYZ(i,X*r*w/2,Y*r*hh/2,Z*r*d/2)}add(k,g,M4(x,y,z,rx,ry),c)};
 const ch=[.6,.61,.62],bk=[.016,.017,.018],mz=p.g0.zc+p.g0.hl-.42,my=top(mz)+.105,xs=(z,y)=>{let b=rows[0],B=9;rows.forEach((r,i)=>{if(cols[i][1]>W*.7&&abs(cols[i][2]-z)<B){B=abs(cols[i][2]-z);b=r}});for(let k=1;k<b.length;k++)if(b[k][1]>=y){const q=(y-b[k-1][1])/max(1e-4,b[k][1]-b[k-1][1]);return lerp(b[k-1][0],b[k][0],q)}return W};
 const hy=lerp(base,top(-.3),.76);for(const s of[-1,1]){RB(0,0,s*(W+.10),my,mz,.215,.14,.115,.08,s*.16,3.2,8);RB(2,bk,s*(W+.10),my-.058,mz+.004,.2,.035,.10,0,s*.16,4,4);RB(2,[.42,.45,.47],s*(W+.098),my+.004,mz-.05,.178,.105,.022,0,s*.16,5,5);RB(2,bk,s*(W-.03),my-.062,mz+.01,.15,.03,.055,0,0,4,3);
  for(const z of p.doorsZ=[...(t==='van'?[S.pil[0]+.12]:[S.pil[0]+.12]),...(D.doors>1?[S.pil[0]-.70]:[])]){RB(S.panel?2:0,bk,s*(xs(z,hy)+.018),hy,z,.018,.026,.21,0,0,4,5);for(const e of[-.085,.085])RB(2,bk,s*(xs(z,hy)+.006),hy,z+e,.022,.018,.022,0,0,4,2)}
  add(2,new THREE.CylinderGeometry(.036,.036,.1,14,1,true).rotateX(PI/2),M4(s*W*.55,base-.01,-h+.14),[.2,.2,.21]);add(2,new THREE.CylinderGeometry(.032,.032,.02,14).rotateX(PI/2),M4(s*W*.55,base-.01,-h+.13),[.004,.004,.004]);
  // wipers
  {const g=p.gl(.03);RB(2,bk,s*.27+.06,top(g.zc+g.hl)+.045,g.zc+g.hl+.015-abs(s*.27+.06)*.09,.52,.014,.02,-.6,.10,4,2)}}
 RB(2,[.74,.75,.72],0,base+(S.panel?.2:.17),h+.012,.46,.105,.014,0,0,24,3);RB(2,[.76,.71,.52],0,D.tl[1]>.25?base+.36:lerp(base,top(-h),.62),-h-(D.tl[1]>.25?.0:-.012),.46,.105,.02,D.tl[1]>.25?0:.08,0,24,3);
 RB(2,bk,0,p.Hm+.035,p.gl(1).zc-p.gl(1).hl+.16,.03,.05,.12,0,0,2.4,5);
 const Bx=(k,c,x,y,z,w,hh,d)=>RB(k,c,x,y,z,w,hh,d,0,0,7,4);
 if(S.clad||t==='suv')for(const s of[-1,1])Bx(2,ch,s*W*.6,p.Hm+.045,p.gl(1).zc-.05,.035,.03,p.gl(1).hl*1.6);
 if(S.taxi){Bx(3,0,0,p.Hm+.13,-.1,.62,.17,.2);Bx(2,bk,0,p.Hm+.035,-.1,.68,.03,.26)}if(S.police){Bx(2,bk,0,p.Hm+.07,-.12,1.12,.05,.3);Bx(2,[.03,.12,.4],.36,p.Hm+.13,-.12,.38,.09,.25);Bx(2,[.5,.03,.02],-.36,p.Hm+.13,-.12,.38,.09,.25);Bx(2,[.4,.4,.4],0,p.Hm+.13,-.12,.3,.07,.22)}
 const gs=out.map((a,k)=>{let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));if(k===2)uv[2]=new Array(a.length).fill(0);g.setAttribute('cu',new THREE.Float32BufferAttribute(uv[k],3));g=toCreasedNormals(g,k<2||k>2?.62:.6);const n=a.length/3,c=new Float32Array(n*3).fill(1);if(k===2)for(const [s,e,v] of col)for(let i=s;i<e;i++)c.set(v,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));return g});
 const g=mergeGeometries(gs,true);g.setAttribute('iDr',new THREE.InstancedBufferAttribute(new Float32Array(64),1));g.computeBoundingSphere();return g}
/* draws the pattern of one type on four grey canvases: seams, trim, lamps and glass, bright parts */
const cpC=[];function carPattern(S,t,data){const p=carPlan(S,t),{D,h,W,cz,ar,base,top}=p;if(!cpC.length)for(let i=0;i<4;i++){const c=document.createElement('canvas');c.width=CTW;c.height=CTH;cpC.push(c.getContext('2d',{willReadFrequently:true}))}
 for(const c of cpC){c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,CTW,CTH);c.setTransform(CK,0,0,CK,0,0);c.lineJoin=c.lineCap='round'}
 const [SE,TR,LG,BR]=cpC,ln=(c,w,pts,close,a=1)=>{c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));close&&c.closePath();c.stroke()};
 // a closed outline with rounded corners
 const path=(c,pts,r)=>{const n=pts.length;c.beginPath();const a=pts[n-1],b=pts[0];c.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const q=pts[i],e=pts[(i+1)%n];c.arcTo(q[0],q[1],e[0],e[1],r)}c.closePath()},fill=(c,pts,r,v=255)=>{c.fillStyle=`rgb(${v},${v},${v})`;path(c,pts,r);c.fill()},rim=(c,pts,r,w,v=255)=>{c.strokeStyle=`rgb(${v},${v},${v})`;c.lineWidth=w;path(c,pts,r);c.stroke()};
 const y=(z,s)=>lerp(base,top(z),s)-.1,Y=v=>v-.1,zA=p.g0.zc+p.g0.hl-.36,zB=S.pil[0],Z=p.aOfZ,arc=(c,z0,z1,g)=>{const o=[];for(let i=0;i<=16;i++){const z=lerp(z0,z1,i/16),d=abs(z-c);o.push([Z(z),Y(S.wr+sqrt(max(0,(ar+g)**2-d*d)))])}return o};
 // side: doors
 const s0=base+.13,sw=.0065;const zD=D.doors>1?max(zB-.98,cz[1]+.12):0;ln(SE,sw,[[Z(zA),y(zA,1)],[Z(zA+.03),y(zA,.7)],[Z(zA+.02),Y(s0+.05)],[Z(zA-.03),Y(s0)],[Z(zB+.03),Y(s0)],[Z(zB),Y(s0+.04)],[Z(zB),y(zB,1)]]);
 if(D.doors>1){const zc=zD,k=cz[1]+ar+.05;ln(SE,sw,[[Z(zB),Y(s0)],[Z(k+.03),Y(s0)],[Z(k-.0),Y(s0+.06)],...arc(cz[1],k-.01,max(zc,cz[1]+.16),.05).filter(q=>q[1]>Y(s0+.08)),[Z(zc),y(zc,.75)],[Z(zc-.02),y(zc,1)]])}else if(S.panel){ln(SE,sw,[[Z(zB),Y(s0)],[Z(-.75),Y(s0)],[Z(-.75),y(-.75,1)]]);ln(SE,.016,[[Z(-.8),y(0,.70)],[Z(-2.3),y(0,.70)]],0,.6)}
 {const a=Z(cz[1]-.16),b=y(cz[1],.80);rim(SE,[[a,b-.075],[a+.15,b-.075],[a+.15,b+.07],[a,b+.07]],.03,sw)}
 // sills and, on the big ones, black plastic round the wheels
 const cl=D.clad?.13:.045;TR.fillStyle='#fff';TR.fillRect(0,0,p.tot,Y(base+cl));if(D.clad)for(const c of cz){TR.save();TR.beginPath();TR.arc(Z(c),Y(S.wr),ar+.055,0,2*PI);TR.fill();TR.restore()}else for(const c of cz){TR.beginPath();TR.arc(Z(c),Y(S.wr),ar+.006,0,2*PI);TR.fill()}
 if(S.police){TR.fillStyle='rgb(255,255,255)';TR.beginPath();TR.moveTo(Z(zA),Y(s0));TR.lineTo(Z(zD),Y(s0));TR.lineTo(Z(zD),y(0,.70));TR.lineTo(Z(zA),y(0,.70));TR.fill()}
 // nose
 const yt=top(h),F_=p.aF,[hx,hh,hd]=D.hl,y1=yt-hd,y0=y1-hh,cF=F_(.96),hOut=cF+(t==='van'?.08:.17);const HL=[[F_(hx),Y(y0+hh*.30)],[F_(hx)+.02,Y(y1-hh*.02)],[cF,Y(y1+.02)],[hOut,Y(y1+.045)],[hOut-.07,Y(y0+hh*.5)],[cF-.02,Y(y0)]];fill(LG,HL,.02);rim(SE,HL,.02,.007);
 {BR.save();path(BR,HL,.02);BR.clip();const x0=F_(hx),pr=min(.042,hh*.30);rim(BR,HL,.02,.03,255);BR.fillStyle='#000';BR.fillRect(0,Y(y1-hh*.24),p.tot,1);for(const q of[.30,.68]){const x=lerp(x0,cF,q)+.01,yy=Y(lerp(y0,y1,.42+q*.12));rim(BR,[[x-pr,yy-pr],[x+pr,yy-pr],[x+pr,yy+pr],[x-pr,yy+pr]],pr,.006,150);BR.beginPath();BR.arc(x,yy,pr*.66,0,2*PI);BR.fillStyle='rgb(215,215,215)';BR.fill()}BR.restore()}
 const [gx,gh,gd]=D.gr,g1=yt-gd-.02,g0=g1-gh,G=[[-.05,Y(g0)],[-.05,Y(g1)],[F_(gx),Y(g1)],[F_(gx)-.03,Y(g0+gh*.35)],[F_(gx)-.09,Y(g0)]];fill(TR,G,.02);BR.save();path(BR,G,.02);BR.clip();const nb=max(3,round(gh/.03));for(let i=1;i<nb;i++){BR.fillStyle='rgb(70,70,70)';BR.fillRect(-.05,Y(g0+gh*i/nb)-.004,2,.008)}BR.restore();rim(BR,G,.02,.012,230);BR.beginPath();BR.ellipse(0,Y(g0+gh*.55),.052,.034,0,0,2*PI);BR.fillStyle='#fff';BR.fill();
 const lo=[[-.05,Y(base+.05)],[-.05,Y(base+.155)],[F_(.62),Y(base+.155)],[F_(.70),Y(base+.05)]];fill(TR,lo,.015);{BR.save();path(BR,lo,.015);BR.clip();BR.fillStyle='rgb(40,40,40)';for(let i=0;i<4;i++)BR.fillRect(-.05,Y(base+.06+i*.025),2,.006);BR.restore()}
 const fg=[[F_(.78),Y(base+.10)],[F_(.76),Y(base+.21)],[F_(.93),Y(base+.24)],[F_(.965),Y(base+.10)]];fill(TR,fg,.02);BR.fillStyle='rgb(200,200,200)';BR.fillRect(F_(.79),Y(base+.185),F_(.92)-F_(.79),.012);
 ln(SE,sw,[[hOut-.07,Y(y0+hh*.5)],[Z(cz[0]+ar*.72),Y(S.wr+ar*.72)]]);ln(SE,.005,[[0,Y(yt-.012)],[F_(hx),Y(yt-.02)]]);
 // tail
 const yr=top(-h),R_=p.aR,[tx,th,td]=D.tl,r1=yr-td,r0=r1-th,cR=R_(.97),tOut=cR-(t==='van'?.05:.15);const TL=tx<.25?[[p.tot+.05,Y(r0+.03)],[p.tot+.05,Y(r1-.03)],[R_(.7),Y(r1)],[tOut,Y(r1+.01)],[tOut+.08,Y(r0+.02)],[R_(.7),Y(r0)]]:[[R_(tx),Y(r0)],[R_(tx)+(th<.25?.03:0),Y(r1)],[cR,Y(r1+.01)],[tOut,Y(r1+.02)],[tOut+.07,Y(r0+th*.3)],[cR,Y(r0)]];
 fill(LG,TL,.02);rim(SE,TL,.02,.007);BR.save();path(BR,TL,.02);BR.clip();if(th>.25){rim(BR,TL,.02,.03,200);BR.fillStyle='rgb(120,120,120)';BR.fillRect(cR-.1,Y(r0+th*.42),.4,.05)}else{BR.fillStyle='#fff';BR.fillRect(0,Y(r0+th*.60),9,th*.16);BR.fillStyle='rgb(130,130,130)';BR.fillRect(0,Y(r0+th*.22),9,th*.2)}BR.restore();
 const bw=th>.25?.70:.66,bb=th>.25?base+.24:base+.30;ln(SE,sw,[[p.tot,Y(bb)],[R_(bw)+.02,Y(bb)],[R_(bw),Y(bb+.03)],[R_(bw+.02),Y(yr)]]);ln(SE,sw,[[R_(.9),Y(base+.25)],[Z(cz[1]-ar*.86),Y(S.wr+ar*.52)]]);fill(TR,[[p.tot+.05,Y(base-.05)],[p.tot+.05,Y(base+.15)],[R_(.66),Y(base+.15)],[R_(.74),Y(base-.05)]],.015);BR.fillStyle='rgb(200,200,200)';BR.beginPath();BR.ellipse(p.tot,Y(yr-.05-(th>.25?.1:0)),.045,.03,0,0,2*PI);BR.fill();fill(TR,[[R_(.95),Y(base+.13)],[R_(.95),Y(base+.165)],[R_(.76),Y(base+.165)],[R_(.76),Y(base+.13)]],.005,200);
 // bonnet and boot, from above
 const X=v=>T1+v,O_=h+.1,zc=p.g0.zc+p.g0.hl;ln(SE,sw,[[O_+h-.30,X(W*.80)],[O_+zc-.25,X(W*.865)]]);ln(SE,sw,[[O_+h-.30,X(W*.80)],[O_+h-.17,X(W*.62)],[O_+h-.13,X(0)]]);TR.fillStyle='#fff';TR.beginPath();for(let i=0;i<=12;i++){const x=W*.84*i/12;TR.lineTo(O_+zc+.055-.16*(i/12)**2.4,X(x))}for(let i=12;i>=0;i--){const x=W*.84*i/12;TR.lineTo(O_+zc-.2-.16*(i/12)**2.4,X(x))}TR.fill();
 const zR=p.g0.zc-p.g0.hl;if(zR+h>.22){ln(SE,sw,[[O_+zR+.02,X(W*.76)],[O_-h+.10,X(W*.70)]]);ln(SE,.012,[[O_+zR-.03,X(0)],[O_+zR,X(W*.76)]])}for(const z of[zA,zB,...(D.doors>1?[zD]:[])])ln(SE,sw,[[O_+z,X(W*.7)],[O_+z,X(W)]]);
 // cabin
 const g=(a,k)=>[a,T2+k*.8],wsE=p.gF(.93),A=p.gZ(zA+.02),wsO=[g(-.1,.05),g(-.1,.965),g(wsE,.965),g(wsE,.05)],wi=(pts,r=.03)=>{fill(TR,pts,r);rim(TR,pts,r,.05);fill(LG,pts,r);};
 wi(wsO,.04);const tf=(z)=>p.gZ(z),bot=.07,hi=.93,rE=p.gR(.9),sEnd=p.gt-(p.gt-rE)-.26;
 if(S.panel){wi([g(wsE+.13,bot),g(wsE+.10,.62),g(wsE+.22,hi-.05),g(tf(S.panel)-.04,hi-.05),g(tf(S.panel)-.04,bot)],.05);if(t==='van')for(const q of[0])wi([g(p.gt-.05,.45),g(p.gt-.05,.86),g(rE+.12,.86),g(rE+.12,.45)],.03);ln(SE,sw,[g(p.gt,0),g(p.gt,1)]);ln(SE,sw,[g(tf(S.panel)+.02,0),g(tf(S.panel)+.02,.97),g(wsE+.1,.97)]);ln(SE,sw,[g(tf(-.75),0),g(tf(-.75),.93),g(tf(-2.4),.93)])}
 else{const a0=wsE+.12,b=tf(zB),end=rE-(t==='hatch'?.10:t==='suv'?.10:t==='coupe'?.32:.26),DLO=[g(a0,bot),g(a0+.03,hi),g(end-.13,hi),g(end,bot+.38),g(end-.04,bot)];wi(DLO,.05);
  const bar=(x,w)=>{LG.fillStyle='#000';LG.fillRect(x-w/2,T2,w,.8)};bar(b,D.doors>1?.085:.05);ln(SE,sw,[g(b,0),g(b,.97)]);if(D.doors>1){const q=tf(zD+.06);if(q<end-.16){bar(q,.03);if((S.pil||[]).length>1)bar(tf(S.pil[1]),.07)}}
  rim(BR,DLO.map(q=>q),.05,.0,0);ln(BR,.012,[g(a0-.01,bot-.045),g(end-.03,bot-.045)],0,t==='suv'||S.taxi?0:.8);wi([g(p.gt+.1,.10),g(p.gt+.1,.93),g(rE+.02,.93),g(rE-.0,.10)],.05);ln(SE,.006,[g(a0-.05,0),g(a0-.02,.985),g(end-.05,.985)])}
 const N=CTW*CTH,L=cpC.map(c=>c.getImageData(0,0,CTW,CTH).data),o=CLAY[t]*N*4;for(let i=0,j=0;i<N;i++,j+=4){data[o+j]=L[0][j];data[o+j+1]=L[1][j];data[o+j+2]=L[2][j];data[o+j+3]=L[3][j]}
 const F2=p.gl(.5);CPD.value[CLAY[t]]=new THREE.Vector4(p.belt,p.Hm,S.panel?S.panel+.28:(t==='suv'?-.1:-.17),D.doors>1?1:0)}
function carPatterns(types){const n=7,data=new Uint8Array(CTW*CTH*4*n);for(const t in CLAY)carPattern(types[t],t,data);for(const c of cpC)c.canvas.width=1;cpC.length=0;const x=new THREE.DataArrayTexture(data,CTW,CTH,n);x.format=THREE.RGBAFormat;x.generateMipmaps=true;x.minFilter=THREE.LinearMipmapLinearFilter;x.magFilter=THREE.LinearFilter;x.anisotropy=8;x.needsUpdate=true;x.onUpdate=()=>{x.image.data=null;x.onUpdate=null};CPL.value=x;}
/* kind: 0 paint, 1 windows, 3 headlamps, 4 tail lamps, 5 clear windows of your own car */
function hdMat(m,kind){m.userData.hd=kind;m.onBeforeCompile=s=>{Object.assign(s.uniforms,WU,{uCar:CPL,uCarD:CPD,uSun:U.uSun});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 cu;attribute float iDr;varying vec3 vCu,vOP,vOV;varying float vDr;').replace('#include <begin_vertex>',`#include <begin_vertex>
vCu=cu;vOP=position;
#ifdef USE_INSTANCING
mat4 cM=modelMatrix*instanceMatrix;vDr=iDr;
#else
mat4 cM=modelMatrix;vDr=0.;
#endif
vOV=(cameraPosition-(cM*vec4(position,1.)).xyz)*mat3(cM);`);
 if(kind)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)\nvColor=vec4(1.);\n#endif');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform mediump sampler2DArray uCar;uniform vec4 uCarD[7];uniform float uSun;varying vec3 vCu,vOP,vOV;varying float vDr;vec4 cD;
${kind===1?`float bx(vec3 o,vec3 d,vec3 c,vec3 h){vec3 m=1./d,n=m*(o-c),k=abs(m)*h,a=-n-k,b=-n+k;float t=max(max(a.x,a.y),a.z),f=min(min(b.x,b.y),b.z);return t>f||f<0.?1e3:t;}
float el(vec3 o,vec3 d,vec3 c,vec3 r){vec3 p=(o-c)/r,q=d/r;float a=dot(q,q),b=dot(p,q),k=b*b-a*(dot(p,p)-1.);return k<0.?1e3:(-b-sqrt(k))/a;}
vec3 cabinSee(vec3 o,vec3 d){vec4 I=uCarD[int(vCu.z+.5)];d+=vec3(1e-4);float b=I.x,T=1e3,t;vec3 c=vec3(.012);float L=uSun*.9+.02;
 for(int r=0;r<2;r++){if(r==1&&I.w<.5)break;float z=I.z-.12-float(r)*.86;for(int s=0;s<2;s++){float x=s==0?.36:-.36;t=min(bx(o,d,vec3(x,b-.16,z),vec3(.225,.2,.06)),el(o,d,vec3(x,b+.0,z),vec3(.24,.17,.07)));if(t<T){T=t;c=vec3(.045,.042,.04)*(.5+.8*smoothstep(-.3,.15,o.y+d.y*t-b));}t=el(o,d,vec3(x,b+.22,z-.03),vec3(.15,.105,.055));if(t<T){T=t;c=vec3(.06,.056,.053);}}}
 t=bx(o,d,vec3(0.,b-.12,I.z+.95),vec3(.75,.13,.24));if(t<T){T=t;c=vec3(.03);}
 if(vDr>.5){float z=I.z+.0;t=el(o,d,vec3(.36,b+.25,z+.03),vec3(.085,.125,.105));if(t<T){T=t;vec3 p=o+d*t;float h=smoothstep(.0,.05,p.y-b-.27+(z+.0-p.z)*.6);c=mix(mix(vec3(.10,.05,.03),vec3(.32,.19,.13),fract(vDr*7.31)),vec3(.02),h);}t=el(o,d,vec3(.36,b-.08,z+.0),vec3(.235,.24,.13));if(t<T){T=t;c=mix(vec3(.05,.06,.09),vec3(.22,.2,.18),fract(vDr*3.7));}}
 if(T>900.){vec3 h=vec3(.72,.5*(I.y-b)+.3,2.6),q=vec3(0.,(I.y+b)*.5-.3,I.z-.3);vec3 k=(sign(d)*h-(o-q))/d;float f=min(min(k.x,k.y),k.z);vec3 p=o+d*f;if(k.y<=f)c=d.y>0.?vec3(.09,.088,.08):vec3(.01);else c=mix(vec3(.012),mix(vec3(.085,.082,.078),vec3(.16,.19,.21),smoothstep(0.,.45,p.y-b)),smoothstep(-.02,.02,p.y-b)*smoothstep(I.y-.02,I.y-.08,p.y));}
 return c*L;}`:''}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
cD=texture(uCar,vCu);${kind?'if(cD.b<.5)discard;':'if(cD.b>.5)discard;'}${kind===0?'diffuseColor.rgb*=1.-.88*cD.r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011),cD.g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62),cD.a);':kind===3?'diffuseColor.rgb=mix(vec3(.018),vec3(.75),cD.a);':kind===4?'diffuseColor.rgb=mix(vec3(.10,.004,.004),vec3(.5,.02,.015),cD.a);':''}`);
 if(kind===0)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(roughness,.5,cD.g),.16,cD.a);').replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(mix(metalness,0.,cD.g),1.,cD.a);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 a=dFdx(vCu.xy),b=dFdy(vCu.xy);if(max(length(a),length(b))<.02){float h0=cD.r-cD.a*.4+cD.g*.3;vec4 X=texture(uCar,vec3(vCu.xy+a,vCu.z)),Y=texture(uCar,vec3(vCu.xy+b,vCu.z));vec2 dH=-.0035*vec2(X.r-X.a*.4+X.g*.3-h0,Y.r-Y.a*.4+Y.g*.3-h0);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*r1+dH.y*r2));}}`)
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=(1.-cD.g*.75)*(1.-cD.a);\n#endif');
 if(kind===3||kind===4)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance*=cD.a*cD.a*${kind===3?'1.5':'1.6'}+${kind===3?'.02':'.12'};`);
 if(kind===1)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=cabinSee(vOP,-normalize(vOV))*vec3(.62,.70,.68);')};m.customProgramCacheKey=()=>'hd'+kind;return m}
const cloneCar=m=>{const c=m.clone();return m.userData.hd!=null?hdMat(c,m.userData.hd):c};

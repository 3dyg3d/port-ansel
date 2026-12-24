
/* ---------- deeper building shapes, for the high and ultra levels ----------
   Bay windows, cornices, pilasters, mansard roofs with dormers, tower fins, stacked balconies and busy rooftops. They use their own dice, so the city itself stays the same. */
function shapeUp(Wl,P,B){const {x0,z0,x1,z1,o,st,sd,col,H,fh,ww,gh,yb,trim,tall,rm,parts}=B,r=mkRng(floor(abs(x0*31.7+z0*17.3+H*5))+11),rq=(a,b)=>a+(b-a)*r(),top=yb+H,w=x1-x0,d=z1-z0;
 const dark=[.10,.11,.12],stone=st===0?[.52,.48,.41]:st===1?col.map(v=>min(1,v*1.22)):[.5,.49,.47],lead=[.23,.25,.26];
 // u runs along the wall, v out from it
 const on=(f,X0=x0,Z0=z0,X1=x1,Z1=z1)=>(u0,y0,v0,u1,y1,v1,c,g)=>f.ax?P.box(X0+u0,y0,f.s>0?Z1+v0:Z0-v1,X0+u1,y1,f.s>0?Z1+v1:Z0-v0,c,g):P.box(f.s>0?X1+v0:X0-v1,y0,Z0+u0,f.s>0?X1+v1:X0-v0,y1,Z0+u1,c,g);
 const vol=(f,u0,y0,u1,y1,v1,...a)=>{f.ax?Wl.vol(x0+u0,y0,f.s>0?z1-.1:z0-v1,x0+u1,y1,f.s>0?z1+v1:z0+.1,...a):Wl.vol(f.s>0?x1-.1:x0-v1,y0,z0+u0,f.s>0?x1+v1:x0+.1,y1,z0+u1,...a);Wl.vols[Wl.vols.length-1].bay=1};
 let mansard=false;
 if(!tall&&st<2){mansard=st===1&&!rm&&min(w,d)>10&&r()<.55;
  for(const f of o){const b=on(f),L=f.ax?w:d,n=max(1,round(L/ww)),cw=L/n;
   // a real cornice: three steps out, brackets under it
   b(-.35,top-.12,0,L+.35,top+.10,.62,stone);b(-.3,top+.10,0,L+.3,top+.2,.74,stone);b(-.2,top-.34,0,L+.2,top-.12,.46,stone);
   const kb=max(2,round(L/1.9));for(let i=0;i<=kb;i++){const t=clamp(i*L/kb,.14,L-.14);b(t-.10,top-.95,0,t+.10,top-.30,.30,stone);b(t-.12,top-.5,.28,t+.12,top-.30,.50,stone)}
   b(0,yb+gh-.12,0,L,yb+gh+.06,.34,stone);b(0,yb+gh-.30,0,L,yb+gh-.12,.22,stone);
   // the parapet rises over the middle or at the corners
   if(!mansard){const q=r(),c=st===0?col.map(v=>v*1.05):trim;if(q<.4){const m=L*.5,h=L*rq(.14,.22);b(m-h,top+.2,-.3,m+h,top+1.75,.12,c);b(m-h-.12,top+1.75,-.36,m+h+.12,top+1.92,.26,stone);b(m-h*.55,top+1.92,-.3,m+h*.55,top+2.35,.12,c);b(m-h*.55-.1,top+2.35,-.36,m+h*.55+.1,top+2.48,.22,stone)}else if(q<.8)for(let i=0;i<=max(2,round(L/6));i++){const t=clamp(i*L/max(2,round(L/6)),.35,L-.35);b(t-.32,top+.2,-.35,t+.32,top+1.35,.14,c);b(t-.40,top+1.35,-.42,t+.40,top+1.5,.22,stone)}b(0,top+.9,-.3,L,top+1.02,.10,stone)}
   // string courses and pilasters between the windows
   const every=1+floor(r()*2);for(let y=4.4+fh,k=1;y<top-1.5;y+=fh,k++)if(k%every===0){b(0,y-.02,0,L,y+.14,.13,stone);b(0,y+.14,0,L,y+.19,.19,stone)}
   if(r()<.6){const e=2+floor(r()*2),c=st===0?col.map(v=>v*1.08):stone;for(let i=0;i<=n;i++){if(i%e&&i!==n)continue;const t=clamp(i*cw,.22,L-.22);b(t-.2,yb+gh,0,t+.2,top-.9,.15,c);b(t-.27,yb+gh,0,t+.27,yb+gh+.45,.21,stone);b(t-.27,top-1.25,0,t+.27,top-.9,.23,stone)}}
   else for(const t of[0,L])for(let y=yb+gh+.1,k=0;y<top-1;y+=.62,k++){const l=k%2?.62:.38;b(t?L-l:0,y,0,t?L:l,y+.54,.09,stone)}
   // bays
   if(!f.bal&&H>gh+fh*1.9&&r()<.78){const wide=cw<2.7?2:1,step=wide+1+floor(r()*2),dp=rq(.7,1.0),y0=4.56,fl=max(1,round((top-4.55)/fh)),y1=4.4+fh*(r()<.5?fl-1:fl)+.12;const s=max(1,floor((n%step+1)/2));for(let i=s;i+wide<=n-(n>3?1:0)&&fl>1;i+=step){const u0=i*cw+.04,u1=(i+wide)*cw-.04;vol(f,u0,y0,u1,y1,dp,col,st+.5,sd,fh,cw);
     b(u0-.1,y0-.18,0,u1+.1,y0+.04,dp+.12,stone);b(u0+.15,y0-.5,0,u1-.15,y0-.18,dp*.62,stone);b(u0+.4,y0-.75,0,u1-.4,y0-.5,dp*.3,stone);
     b(u0-.14,y1-.16,0,u1+.14,y1+.06,dp+.18,stone);b(u0-.05,y1+.06,0,u1+.05,y1+.2,dp+.05,lead);b(u0+.1,y1+.2,0,u1-.1,y1+.34,dp*.7,lead);for(let y=4.4+fh;y<y1-1;y+=fh)b(u0-.04,y-.06,0,u1+.04,y+.12,dp+.07,stone);for(const t of[u0+.09,u1-.09])b(t-.09,y0,dp-.08,t+.09,y1-.16,dp+.05,stone)}}}
  if(mansard){const mh=2.75,ins=1.5,sl=pick0([[.10,.11,.13],[.16,.10,.08],[.09,.13,.12]]),X0=x0+.25,X1=x1-.25,Z0=z0+.25,Z1=z1-.25,a=[X0,X1,Z0,Z1],Y=top+.2,T=Y+mh,q=(A,B_,C_,D,n)=>P.quad(A,B_,C_,D,n,sl);const k=ins/mh,nl=1/hypot(1,k);
   q([X0,Y,Z1],[X1,Y,Z1],[X1-ins,T,Z1-ins],[X0+ins,T,Z1-ins],[0,k*nl,nl]);q([X1,Y,Z0],[X0,Y,Z0],[X0+ins,T,Z0+ins],[X1-ins,T,Z0+ins],[0,k*nl,-nl]);q([X1,Y,Z1],[X1,Y,Z0],[X1-ins,T,Z0+ins],[X1-ins,T,Z1-ins],[nl,k*nl,0]);q([X0,Y,Z0],[X0,Y,Z1],[X0+ins,T,Z1-ins],[X0+ins,T,Z0+ins],[-nl,k*nl,0]);
   P.box(X0+ins-.15,T-.1,Z0+ins-.15,X1-ins+.15,T+.14,Z1-ins+.15,lead);for(let i=1;i<6;i++){const y=lerp(Y,T,i/6),e=ins*i/6-.03;P.box(X0+e,y-.02,Z0+e,X1-e,y+.02,Z1-e,sl.map(v=>v*.7))}
   for(const f of o){const L=f.ax?w:d,b=on(f),n=max(1,round(L/ww)),cw=L/n,F=Y/max(1,round(Y/2.25));for(let i=n>3?1:0;i<n-(n>3?1:0);i+=n>5?2:1){const t=(i+.5)*cw;vol(f,t-.72,Y,t+.72,Y+F,-.35,trim,1,sd,F,1.44);b(t-.9,Y+F,-2,t+.9,Y+F+.14,-.2,stone);b(t-.7,Y+F+.14,-2,t+.7,Y+F+.32,-.3,sl);b(t-.4,Y+F+.32,-2,t+.4,Y+F+.5,-.34,sl)}}
  }}
 else for(const V of parts){ // towers and slabs: fins, sun shades, balconies
  const nst=floor(V.st);const L4=[{ax:1,s:1},{ax:1,s:-1},{ax:0,s:1},{ax:0,s:-1}],w2=V.x1-V.x0,d2=V.z1-V.z0,mode=r(),h=V.y1-V.y0,fin=mode<.35?[.62,.63,.63]:mode<.7?[.12,.13,.14]:trim;if(h<6)continue;const V0=V.y0<1?yb+gh:V.y0;const balc=nst===3&&mode<.5;
  for(const f of L4){const b=on(f,V.x0,V.z0,V.x1,V.z1),L=f.ax?w2:d2,n=max(1,round(L/ww)),cw=L/n;
   if(nst===2){const e=mode<.5?2:3;for(let i=e;i<n;i+=e)b(i*cw-.07,V0,0,i*cw+.07,V.y1+.6,.42,fin);if(mode<.6)for(let y=V.y0+fh*5;y<V.y1-4;y+=fh*6)b(-.05,y-.35,0,L+.05,y+.25,.55,fin)}
   else{for(let i=0;i<=n;i+=2)b(clamp(i*cw,.25,L-.25)-.25,V0,0,clamp(i*cw,.25,L-.25)+.25,V.y1+.5,balc?.25:.55,V.col.map(v=>v*1.1));if(balc){const f0=Math.ceil((V.y0+.5)/fh);for(let i=1;i+2<=n-1;i+=4)for(let k=f0;k*fh<V.y1-2.5;k++){const y=k*fh+.02,u0=i*cw+.05,u1=(i+2)*cw-.05,D=1.35;b(u0,y-.1,0,u1,y+.12,D,stone);b(u0,y+1.05,D-.06,u1,y+1.1,D,dark);b(u0,y+.2,D-.045,u1,y+1.0,D-.025,[.22,.30,.32]);for(const t of[u0,u1-.05])b(t,y+.12,0,t+.05,y+1.1,D,[.3,.34,.35])}}}}
  // the crown
  if(V.top&&tall){const c=nst===2?trim:V.col.map(v=>v*1.1),hh=rq(1.6,4.2);for(const f of L4){const b=on(f,V.x0,V.z0,V.x1,V.z1),L=f.ax?w2:d2;b(0,V.y1+hh-.35,-.5,L,V.y1+hh,.12,c);const n=max(2,round(L/2.4));for(let i=0;i<=n;i++){const t=clamp(i*L/n,.1,L-.1);b(t-.09,V.y1,-.42,t+.09,V.y1+hh,-.1,c)}}}}
 function pick0(a){return a[floor(r()*a.length)]}
 // rooftop
 const V=parts[parts.length-1],X0=V.x0+(mansard?2:.8),X1=V.x1-(mansard?2:.8),Z0=V.z0+(mansard?2:.8),Z1=V.z1-(mansard?2:.8),Y=V.y1+(mansard?2.95:0),W=X1-X0,D=Z1-Z0,met=[.52,.53,.54];if(W<4||D<4)return;const at=(a,b)=>[lerp(X0,X1,a),lerp(Z0,Z1,b)];
 const N=2+floor(W*D/70*(.6+r()));for(let i=0;i<min(N,9);i++){const [x,z]=at(rq(.08,.92),rq(.08,.92)),k=r();if(x>X1-2.2||z>Z1-1.8)continue;
  if(k<.45){const a=rq(1.3,2.1),c=rq(.9,1.4),h=rq(.9,1.4);P.box(x,Y+.25,z,x+a,Y+.25+h,z+c,met);for(const q of[.1,a-.2])P.box(x+q,Y,z,x+q+.1,Y+.25,z+c,dark);for(let g=0;g<6;g++)P.box(x+.08,Y+.42+g*h*.13,z-.02,x+a-.08,Y+.45+g*h*.13,z,dark);P.cyl(x+a*.5,Y+.25+h,z+c*.5,min(a,c)*.36,.14,dark,14);P.box(x+a,Y+.4,z+c*.3,x+a+rq(.6,2),Y+.75,z+c*.7,met)}
  else if(k<.62){const l=rq(2,min(7,W*.6)),ax=r()<.5;if(ax?x+l<X1:z+l<Z1){P.box(x,Y+.35,z,ax?x+l:x+.6,Y+.85,ax?z+.6:z+l,met);for(let g=.3;g<l;g+=1.5)P.box(ax?x+g:x+.1,Y,ax?z+.1:z+g,ax?x+g+.08:x+.5,Y+.35,ax?z+.5:z+g+.08,dark)}}
  else if(k<.78){P.box(x,Y,z,x+1.8,Y+.35,z+1.2,lead);P.box(x+.08,Y+.35,z+.08,x+1.72,Y+.42,z+1.12,[.35,.45,.5],.03)}
  else if(k<.9)for(let g=0;g<3;g++)P.cyl(x+g*.6,Y,z,.09,rq(.6,1.5),met,8);else{P.cyl(x,Y,z,.03,rq(2,4.5),dark,5);P.box(x-.5,Y+1.7,z-.02,x+.5,Y+1.74,z+.02,dark);P.box(x-.35,Y+1.4,z-.02,x+.35,Y+1.44,z+.02,dark)}}
 if(!tall){const [x,z]=at(rq(.25,.6),rq(.3,.6));if(x+2.6<X1&&z+3.4<Z1&&!mansard){const c=st===0?col:trim;P.box(x,Y,z,x+2.4,Y+2.5,z+3.2,c);P.box(x-.12,Y+2.5,z-.12,x+2.52,Y+2.66,z+3.32,lead);P.box(x+.7,Y,z-.05,x+1.6,Y+2.05,z,[.2,.25,.27])}
  if(st<2)for(let i=0;i<1+floor(r()*2);i++){const a=r()<.5?V.x0+.5:V.x1-1.3,c=lerp(V.z0+2,V.z1-3,r());P.box(a,V.y1,c,a+.8,Y+2.1,c+1.5,st===0?col.map(v=>v*.9):[.40,.24,.17]);P.box(a-.08,Y+2.1,c-.08,a+.88,Y+2.25,c+1.58,stone);for(let g=0;g<3;g++)P.cyl(a+.4,Y+2.25,c+.3+g*.45,.13,.42,[.45,.2,.13],8,.10)}}}

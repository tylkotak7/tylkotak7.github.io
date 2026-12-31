// Zywy las: stada ptakow, sarna na sciezce, kaczki na jeziorze i sowa w nocy. Reaguja na lecacy dysk.
export function stworz({T,S,mat,scene,geoP,geoS,Z,sypnij,WODA,LISC}){
 const MX=26,im=new T.InstancedMesh(geoP,mat(S.ptak,{},{side:T.DoubleSide}),MX),ru=new Float32Array(MX*3);geoP.setAttribute('ruch',new T.InstancedBufferAttribute(ru,3));im.frustumCulled=false;scene.add(im);
 const mS=mat(S.sarna,{faza:{value:0},bieg:{value:0},glowa:{value:1}},{side:T.DoubleSide}),sa=new T.Mesh(geoS,mS);sa.frustumCulled=false;sa.visible=false;scene.add(sa);
 const P=[],D={on:0},M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),v=new T.Vector3(),sk=new T.Vector3(),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),R=Math.random;
 let w=null,sowT=6,noc=false;
 // jak glosno i z ktorej strony slychac miejsce (x,z)
 const slych=(c,x,z)=>{const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz)+.01;return[cl(1.15/(1+d*.10),.12,1),cl(dx/d*.8,-.8,.8)]};
 function stado(y,n,typ){const b=R()<.5?-1:1;let k=0;for(let pr=0;pr<60&&k<n;pr++){const Y=y+(R()-.5)*3.2,X=w.cx(Y)+b*(typ==='kaczka'?2.2+R()*2.6:1.5+R()*2.4);if(typ==='kaczka'!==w.woda(X,Y))continue;if(w.kol.some(c=>c[7]==='pien'&&Math.hypot(c[0]-X,c[2]+Y)<c[6]+.35))continue;P.push({typ,x:X,y:typ==='kaczka'?w.HW+.03:w.gz(X,Y)+.055,z:-Y,vx:0,vy:0,vz:0,h:R()*6.28,t:-1,f:R()*6,s:typ==='kaczka'?1.75+R()*.2:1.35+R()*.5,op:.02+R()*.26,g:y,fr:typ==='kaczka'?46:58+R()*16});k++}}
 function odNowa(){P.length=0;D.on=0;sa.visible=false;if(!w)return;const L=w.L;noc=w.noc;if(noc)return;
  if(w.jez){stado(20,5,'kaczka');stado(44,4,'kaczka');stado(L*.86,6,'wrobel');return}
  stado(L*.24,6,'wrobel');stado(L*.52,7,'wrobel');stado(L*.80,6,'wrobel');
  const Y=L*.42,X=w.cx(Y)+(R()<.5?-1:1)*.55;Object.assign(D,{on:1,x:X,z:-Y,h:R()<.5?1.9:-1.9,st:'pasie',t:0,f:0,v:0,gl:1});sa.visible=true}
 // kierunek ucieczki: w bok i do przodu, tam gdzie najmniej pni
 function kier(){let nj=-1,k=0;for(const a of[-.60,-.42,-.26,.26,.42,.60]){const dx=Math.sin(a),dz=-Math.cos(a);let m=9;for(const c of w.kol){if(c[7]!=='pien')continue;const X=c[0]-D.x,Zz=c[2]-D.z,l=X*dx+Zz*dz;if(l<.3||l>26)continue;m=Math.min(m,Math.abs(X*dz-Zz*dx)-c[6])}m=Math.min(m,1.2)+R()*.15;if(m>nj){nj=m;k=a}}return k}
 function sploszSarne(c){if(D.st==='bieg')return;D.st='bieg';D.t=0;D.cel=kier();const[g,p]=slych(c,D.x,D.z);Z.sarna(g,p)}
 return{dolek(o){w=o;odNowa()},odNowa,get P(){return P},get D(){return D},splosz(){sploszSarne({x:D.x,z:D.z+9})},
  // s = dysk {x,z,y}, leci = czy w powietrzu, c = kamera
  klatka(dt,s,leci,c){if(!w)return;const rob=dt>0;
   if(rob&&leci)for(const b of P)if(b.t<0){const l=-b.z-s.y;if(l<10.5&&l>-2&&Math.abs(b.x-s.x)<6){const G=b.g;let pierw=true;for(const o of P)if(o.g===G&&o.t<0){o.t=0;const bok=(Math.sign(o.x-s.x)||1)*(R()<.35?-1:1);o.cx=bok*(.9+R()*2.6);o.cy=1.7+R()*2.0;o.cz=-(6+R()*5);if(pierw){pierw=false;const[g,p]=slych(c,o.x,o.z);Z.ptaki(g,p)}}break}}
   let n=0;for(const b of P){if(n>=MX)break;let roz=0,pit=0,rol=0;
    if(b.t<0){b.f+=dt;pit=Math.max(0,Math.sin(b.f*(b.typ==='kaczka'?.6:2.1)+b.op*30))**6*(b.typ==='kaczka'?.35:.75);if(b.typ==='kaczka'){b.x+=Math.sin(b.h)*-.05*dt;b.z-=Math.cos(b.h)*.05*dt}}
    else{b.t+=dt;const t=b.t-b.op;if(t>7)continue;if(t>0){if(!b.zer){b.zer=1;sypnij(b.x,b.y,b.z,b.typ==='kaczka'?5:2,b.typ==='kaczka'?WODA:LISC,.7)}roz=cl(t/.12,0,1);const k=1-Math.exp(-dt*3.2);b.vx+=(b.cx*(1+.25*t)-b.vx)*k;b.vz+=(b.cz*(1+.35*t)-b.vz)*k;b.vy+=((t<1.4?b.cy:.7+.5*Math.sin(t*2+b.op*20))-b.vy)*(1-Math.exp(-dt*(t<.3?9:2.2)));b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const hc=Math.atan2(-b.vx,-b.vz);let dh=(hc-b.h)%6.2832;if(dh>3.1416)dh-=6.2832;if(dh<-3.1416)dh+=6.2832;b.h+=dh*(1-Math.exp(-dt*9));rol=cl(dh*.7,-.7,.7);pit=-Math.atan2(b.vy,Math.hypot(b.vx,b.vz))*.75;b.f+=dt*(t<1.2?b.fr:b.fr*.72)}}
    e.set(-pit,b.h,rol);M.compose(v.set(b.x,b.y,b.z),q.setFromEuler(e),sk.setScalar(b.s));im.setMatrixAt(n,M);ru[n*3]=b.f;ru[n*3+1]=roz;ru[n*3+2]=b.typ==='sowa'?1:0;n++}
   im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;geoP.attributes.ruch.needsUpdate=true;
   // sowa: co kilkanascie sekund pohukuje i bezglosnie przelatuje nad sciezka
   if(noc&&rob){sowT-=dt;if(sowT<0){sowT=15+R()*12;const b=R()<.5?-1:1,Y=-c.z+15+R()*8,X=w.cx(Y)+b*9;Z.sowa(.8+.2*R(),b*.7);P.length=0;P.push({typ:'sowa',x:X,y:w.gz(X,Y)+3.6,z:-Y,vx:0,vy:0,vz:0,h:0,t:0,op:.9,f:0,s:2.7,g:Y,fr:15,cx:-b*4.2,cy:-.25,cz:-.6,zer:1})}}
   if(D.on){const u=mS.uniforms;if(D.st==='pasie'){D.t+=dt;const d=-D.z-s.y,cz=Math.sin(D.t*.55)>.62||leci&&d<40;D.gl+=((cz?0:1)-D.gl)*(1-Math.exp(-dt*(leci?9:3.5)));if(d<(leci?13:9))sploszSarne(c);u.bieg.value=0;sa.scale.setScalar(1.12);sa.position.set(D.x,w.gz(D.x,-D.z)-.01,D.z);sa.rotation.set(0,D.h,0)}
     else{D.t+=dt;const t=D.t,T0=.52;D.v+=(10-D.v)*(1-Math.exp(-dt*4));let dh=(-D.cel-D.h)%6.2832;if(dh>3.1416)dh-=6.2832;if(dh<-3.1416)dh+=6.2832;D.h+=dh*(1-Math.exp(-dt*8));D.x-=Math.sin(D.h)*D.v*dt;D.z-=Math.cos(D.h)*D.v*dt;const f=(t/T0)%1,a=4*f*(1-f),wej=cl(t/.2,0,1);D.gl*=Math.exp(-dt*14);u.bieg.value=wej;u.faza.value=f*6.2832-1.2;if(f<.12&&D.of>.5&&rob)sypnij(D.x,w.gz(D.x,-D.z)+.05,D.z,3,LISC,.8);D.of=f;sa.position.set(D.x,w.gz(D.x,-D.z)+.42*a*wej,D.z);sa.rotation.set((.5-f)*.42*wej,D.h,0,'YXZ');if(t>5.5){D.on=0;sa.visible=false}}
    u.glowa.value=D.gl}}}}

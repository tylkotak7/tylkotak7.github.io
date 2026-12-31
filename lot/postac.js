// Sceny z zawodnikiem: wyjmowanie dysku z kosza i zamach. Czyste funkcje czasu; kosci stawiane przez IK, zeby stopy i dlon trafialy tam, gdzie trzeba.
export function stworz(ctx){
const T=ctx.T,V=()=>new T.Vector3(),Q=()=>new T.Quaternion();
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},gl=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},le=(a,b,u)=>a+(b-a)*u;
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0);
const v1=V(),v2=V(),v3=V(),v4=V(),d1=V(),d2=V(),nn=V(),nb=V(),bb=V(),m1=new T.Matrix4(),m2=new T.Matrix4(),q1=Q(),q2=Q(),q3=Q(),q4=Q(),qK=Q(),qr=Q(),eu=new T.Euler();
const rA=Q(),rF=Q(),rH=Q(),cel=V(),bieg=V(),lokiec=V(),hp=V(),hq=Q(),glowa=V(),oko=V(),wzrok=V(),dD=V(),dQ=Q(),dK=V(),rK=V(),stL=V(),stR=V(),pL=V(),pR=V(),k3=V();
// ===== dane ruchu (sekundy, metry, radiany; miejsca wzgledem slupka kosza) =====
const D={px:-.17,pz:.77,               // gdzie staje zawodnik
 v:1.55,ham:.75,droga:3.55,drogaAs:3.15,cykl:1.05,faza:.325,startAs:1.55,
 T_IDZ:2.68,                           // koniec chodu
 S0:-.42,S1:.42,CH:.58,                // sieganie (wzgledem konca chodu): poczatek, dlon na rancie, zamkniecie palcow
 W1:.98,W2:1.62,                       // dysk nad miska, dysk przed twarza
 Z0:1.98,Z1:2.74,KON:2.76};            // odjazd kamery, koniec sceny
// ===== narzedzia =====
function obrot(k,x,y,z){k.quaternion.multiply(q1.setFromEuler(eu.set(x,y,z,'XYZ')))}
// ustawia kosc tak, by w swiecie miala obrot q
function swiat(k,q){k.parent.getWorldQuaternion(q2);k.quaternion.copy(q2.invert().multiply(q));k.updateMatrixWorld(true)}
function baza(m,d,n){v1.copy(d).normalize();v2.copy(n).addScaledVector(v1,-n.dot(v1)).normalize();v3.crossVectors(v1,v2);return m.makeBasis(v1,v2,v3)}
// obrot, ktory kieruje spoczynkowy kierunek b (z osia zgiecia nb) na d (z osia n)
function skieruj(o,b,nb,d,n){m2.copy(baza(m2,b,nb)).transpose();baza(m1,d,n).multiply(m2);return o.setFromRotationMatrix(m1)}
// IK dwoch kosci: U-L-E ma koncem trafic w cel, zgiecie w strone "bieg" (wektor swiata); os zgiecia w spoczynku: nbx * X
function ik(U,L,E,cel,bieg,nbx){U.getWorldPosition(v4);const a=L.position.length(),b=E.position.length();d2.subVectors(cel,v4);let r=d2.length();d2.divideScalar(r||1);r=cl(r,Math.abs(a-b)+.02,(a+b)*.997);
 const c=(a*a+r*r-b*b)/(2*a*r),s=Math.sqrt(Math.max(0,1-c*c));bb.copy(bieg).addScaledVector(d2,-bieg.dot(d2)).normalize();
 d1.copy(d2).multiplyScalar(c).addScaledVector(bb,s);bb.copy(d2).multiplyScalar(r).addScaledVector(d1,-a).normalize();
 nn.crossVectors(d1,bb).normalize();nb.copy(X).multiplyScalar(nbx);k3.copy(bb);
 skieruj(q3,L.position,nb,d1,nn);swiat(U,q3);skieruj(q3,E.position,nb,k3,nn);swiat(L,q3)}
// skret nadgarstka rozlozony na przedramie i dlon
function dlon(F,H,q){F.getWorldQuaternion(q3);q4.copy(q3).invert().multiply(q);const ax=v1.copy(H.position).normalize(),w=q4.x*ax.x+q4.y*ax.y+q4.z*ax.z,kat=2*Math.atan2(w,q4.w),k=(kat>Math.PI?kat-2*Math.PI:kat<-Math.PI?kat+2*Math.PI:kat);
 F.quaternion.multiply(q1.setFromAxisAngle(ax,k*.55));F.updateMatrixWorld(true);swiat(H,q)}
// chwyt w ukladzie dloni: krazek po stronie wnetrza dloni (+x), nad palcem wskazujacym i pod kciukiem (+z); palce zawijaja sie pod rant
const uch=(f,p,t,sk)=>{const F=new T.Vector3(-.03,-.965,.255).normalize(),G=X.clone().addScaledVector(F,-F.x).normalize(),H=new T.Vector3().crossVectors(G,F).normalize();if(H.z<0)H.negate();const q=new T.Quaternion().setFromUnitVectors(Y,H);return{p:F.clone().multiplyScalar(f).addScaledVector(G,p).addScaledVector(H,t),q}};
const CH={mezczyzna:uch(.125,.125,.040),kobieta:uch(.100,.120,.030)};
const kob=()=>ctx.postac.obj.name.includes('kobieta')||!!ctx.postac.k.Hair;
// dlon na rancie dysku (dp,dq); az = z ktorej strony dysku jest nadgarstek (0 = +z dysku, dodatnie w strone +x)
function chwyt(dp,dq,az,odst,po){const c=kob()?CH.kobieta:CH.mezczyzna;qr.copy(c.q).invert();v1.copy(c.p).negate().applyQuaternion(qr);const a0=Math.atan2(v1.x,v1.z);
 hq.copy(dq).multiply(q1.setFromAxisAngle(Y,az-a0)).multiply(qr);v2.copy(c.p).applyQuaternion(hq);hp.copy(dp).sub(v2);
 v3.set(Math.sin(az)*(.010+odst),.008,Math.cos(az)*(.010+odst)).applyQuaternion(dq);hp.add(v3);
 // pochylenie dloni wokol punktu na rancie: nadgarstek wyzej (wejscie nad obrecza miski)
 if(po){v1.set(Math.sin(az)*.112,.006,Math.cos(az)*.112).applyQuaternion(dq).add(dp);q4.setFromAxisAngle(v2.set(-Math.cos(az),0,Math.sin(az)).applyQuaternion(dq),po);hp.sub(v1).applyQuaternion(q4).add(v1);hq.premultiply(q4)}}
function patrz(P,cel,w,skr){const H=P.k.Head,N=P.k.Neck;H.getWorldPosition(v4);v4.y+=.08;v4.sub(cel).negate();P.obj.getWorldQuaternion(q3);v4.applyQuaternion(q4.copy(q3).invert());
 const yaw=cl(Math.atan2(v4.x,v4.z),-1.15,1.15),pit=cl(-Math.atan2(v4.y,Math.hypot(v4.x,v4.z)),-.5,.95);
 for(const[k,u]of[[N,.45],[H,1]]){k.getWorldQuaternion(q2);qK.setFromEuler(eu.set(pit,yaw,0,'YXZ')).premultiply(q3);q2.slerp(qK,w*u);v1.set(0,0,0);q4.copy(q2);swiat(k,q4)}}
// Mikser three.js zapisuje kosc tylko wtedy, gdy jej wartosc w animacji sie zmienila. Nasze poprawki trzeba wiec cofnac przed nastepna poza,
// inaczej zostaja w kosciach, ktore w animacji przez chwile stoja (np. prosta noga) i cialo szarpie.
const pam=new Map();
function przed(P){const m=pam.get(P);if(!m)return;for(const r of m){if(r.b.quaternion.equals(r.q1))r.b.quaternion.copy(r.q0);if(r.b.position.equals(r.p1))r.b.position.copy(r.p0)}}
function zapam(P,i){let m=pam.get(P);if(!m)pam.set(P,m=Object.values(P.k).map(b=>({b,q0:Q(),q1:Q(),p0:V(),p1:V()})));for(const r of m){r[i?'q1':'q0'].copy(r.b.quaternion);r[i?'p1':'p0'].copy(r.b.position)}}
// ===== polozenia dysku w czasie =====
const TR=[ // czas wzgl. konca chodu, x,y,z wzgl. slupka (y od ziemi kosza)
 [.60,null],[.98,[-.13,.90,.17]],[1.22,[-.19,1.06,.33]],[1.62,[-.20,1.27,.455]],[2.10,[-.20,1.30,.46]]];
function chodDroga(s,T_,D_,as){ // przebyta droga z hamowaniem na koncu (i rozpedem przy asie)
 const h=D.ham,r=as?.45:0,v=D_/(T_-h/2-r/2);if(s<=0)return as?0:v*s;if(s>=T_)return D_;let d=v*s;if(as)d=s<r?v*s*s/(2*r):v*(s-r/2);if(s>T_-h){const u=s-(T_-h);d=v*(T_-h-r/2)+v*(u-u*u/(2*h))}return d}

function wyjmij(t,a,w){
 const P=ctx.postac,K=P.k,k=ctx.kosz(),as=a.as,t0=as?D.startAs:0,Tc=as?2.62:D.T_IDZ,s=t-t0,e=s-Tc,D_=as?D.drogaAs:D.droga,port=a.port;
 const ziem=(x,z)=>ctx.gz(x,-z);
 // --- droga i chod
 const dr=chodDroga(s,Tc,D_,as),rz=D.pz+D_-dr,x0=k.x+D.px,faz=D.faza-(D_-dr)/(kob()?.95:1)+D.cykl*20,wst=sm(-.30,.16,e),wCh=as?sm(-.1,.3,s):1;
 const O=P.obj;O.visible=true;O.rotation.set(0,Math.PI,0);
 const zz=k.z+rz;O.position.set(x0,ziem(x0,zz),zz);
 przed(P);
 if(as&&wCh<1)P.poza('radosc',cl(t+.12,0,1.98),'chod',faz,wCh);else if(wst>0)P.poza('chod',faz,'stanie',t,wst);else P.poza('chod',faz);
 // --- stopy: w chodzie z animacji (droga = faza, wiec sie nie slizgaja), po zatrzymaniu lewa zostaje, prawa dostawia sie obok
 K.LeftFoot.getWorldPosition(stL);K.RightFoot.getWorldPosition(stR);
 if(e>-.30){const hs=kob()?.112:.121,bx=.075;const u=gl(-.02,.22,e),uz=sm(-.30,0,e);
  // lewa: stoi w miejscu
  P.poza('chod',faz);K.LeftFoot.getWorldPosition(pL);K.RightFoot.getWorldPosition(pR);
  if(wst>0)P.poza('chod',faz,'stanie',t,wst);
  stL.set(x0-bx-.0,O.position.y+hs,k.z+D.pz);stL.lerp(pL,1-sm(-.12,.02,e));
  stR.set(x0+.13,O.position.y+hs,k.z+D.pz+.05);stR.lerp(pR,1-u);stR.y+=.02*Math.sin(Math.PI*u)}
 zapam(P,0);
 stL.y+=ziem(stL.x,stL.z)-O.position.y;stR.y+=ziem(stR.x,stR.z)-O.position.y;
 // --- tulow: przysiad z pochyleniem, potem wyprost; na koncu zwrot do kamery
 const s1=gl(D.S0,D.S1,e),s2=gl(.70,1.60,e),b=s1*(1-s2),ob=gl(1.9,2.7,e),po=.035*Math.sin(Math.PI*sm(D.CH,1.0,e));
 K.Hips.position.y-=.25*b;K.Hips.position.z-=.17*b;
 obrot(K.Hips,.22*b,.05*b+.10*ob,0);obrot(K.Spine,.13*b,.10*b+.08*ob,0);obrot(K.Spine1,.12*b-.03*s2,.12*b+.08*ob,0);obrot(K.Chest,.12*b-.05*s2+po,.14*b+.09*ob,0);
 O.updateMatrixWorld(true);
 bieg.set(-.12,0,-1);ik(K.LeftUpLeg,K.LeftLeg,K.LeftFoot,stL,bieg,1);bieg.set(.22,0,-1);ik(K.RightUpLeg,K.RightLeg,K.RightFoot,stR,bieg,1);
 if(b>0||wst>0){const m=Math.max(wst,b);for(const f of[K.LeftFoot,K.RightFoot]){f.getWorldQuaternion(q3);qK.setFromEuler(eu.set(0,Math.PI+(f===K.LeftFoot?.12:-.16),0,'YXZ'));q3.slerp(qK,m);q4.copy(q3);swiat(f,q4);const n=f===K.LeftFoot?K.LeftToeBase:K.RightToeBase;n.quaternion.slerp(q1.identity(),m);n.updateMatrixWorld(true)}}
 // --- dysk
 dD.copy(a.dp);dQ.copy(a.dq);
 if(e>D.CH){let i=1;while(i<TR.length-1&&e>TR[i][0])i++;const pt=(j,o)=>{const q=TR[cl(j,0,TR.length-1)][1];return q?o.set(k.x+q[0],k.y+q[1],k.z+q[2]):o.copy(a.dp)};
  const ta=TR[i-1][0],tb=TR[i][0],u=cl((e-ta)/(tb-ta)),h=tb-ta,p0=pt(i-1,v1),p1=pt(i,v2);
  // Hermite ze stycznymi z sasiednich punktow
  const tan=(j,o)=>{if(j<=0||j>=TR.length-1)return o.set(0,0,0);pt(j+1,o);o.sub(pt(j-1,k3));return o.multiplyScalar(1/(TR[j+1][0]-TR[j-1][0]))};
  tan(i-1,v3);tan(i,v4);const u2=u*u,u3=u2*u;dD.set(0,0,0).addScaledVector(p0,2*u3-3*u2+1).addScaledVector(v3,(u3-2*u2+u)*h).addScaledVector(p1,-2*u3+3*u2).addScaledVector(v4,(u3-u2)*h)}
 const po2=sm(D.CH,.95,e),tr=sm(.95,1.6,e);
 qK.setFromEuler(eu.set(-.10,0,.24,'YXZ'));dQ.slerp(qK,po2);qK.setFromEuler(eu.set(.16,.0,.06,'YXZ'));dQ.slerp(qK,tr);qK.setFromEuler(eu.set(-.20,-.25,.42,'YXZ'));dQ.slerp(qK,ob);
 if(e>1.6){const od=sm(1.6,2.2,e);dD.y+=.004*Math.sin(t*1.57)*od;dD.x-=.10*ob;dD.y-=.06*ob;dD.z-=.0*ob}
 // --- prawa reka
 const az=le(1.75,1.1,tr),zbl=1-gl(-.05,D.S1,e),si=gl(D.S0,D.S1,e);chwyt(dD,dQ,az,.0,1.0*(1-sm(.85,1.5,e)));
 const kw=sm(D.S0,D.S0+.24,e);rA.copy(K.RightArm.quaternion);rF.copy(K.RightForeArm.quaternion);rH.copy(K.RightHand.quaternion);
 if(si>0){K.RightHand.getWorldPosition(cel);K.RightHand.getWorldQuaternion(q3);
  // tor dloni: najpierw nad krawedz miski, dopiero potem w dol na rant
  v2.copy(hp).add(v3.set(-.13,.27,.10).multiplyScalar(zbl));cel.lerp(v2,si);cel.y+=.10*Math.sin(Math.PI*si);const hq2=qK.copy(q3).slerp(hq,sm(.1,.85,si));
  lokiec.set(.75,le(-.45,.55,sm(-.3,.1,e)*(1-sm(1.0,1.6,e))),.55);q4.copy(hq2);const zx=q4.x,zy=q4.y,zz_=q4.z,zw=q4.w;ik(K.RightArm,K.RightForeArm,K.RightHand,cel,lokiec,-1);qK.set(zx,zy,zz_,zw);hq.copy(qK);dlon(K.RightForeArm,K.RightHand,hq);
  // miekkie przejecie reki z animacji przez IK
  if(kw<1){K.RightArm.quaternion.slerp(rA,1-kw);K.RightForeArm.quaternion.slerp(rF,1-kw);K.RightHand.quaternion.slerp(rH,1-kw);K.RightArm.updateMatrixWorld(true)}}
 // palce: otwarte w drodze, zamkniete na rancie
 const ot=sm(-.1,.25,e)*(1-gl(D.S1-.06,D.CH,e)),za=gl(D.S1-.06,D.CH,e);
 if(si>0){K.RightFingers.rotation.set(0,0,.05+.1*ot+.95*za);K.RightFingersTip.rotation.set(0,0,.07+.1*ot+.95*za);K.RightThumb.rotation.set(-.30*ot-.05*za,0,.35*za)}
 // --- glowa: patrzy na dysk, na koncu na kamere z zewnatrz
 oko.set(0,(port?.098:.072)+(a.skala.y-.86)*.075,.012).applyQuaternion(dQ).add(dD);
 const kz=port?3.35:3.0;rK.set(k.x-.78*kz-.05,0,k.z-.62*kz+.35);rK.y=Math.max(k.y+1.35,ziem(rK.x,rK.z)+1.0);
 v2.copy(oko).lerp(rK,ob);wzrok.copy(v2);patrz(P,wzrok,Math.max(.75*sm(-1.2,-.2,e),ob*.9),0);
 O.updateMatrixWorld(true);
 // --- kamera
 zapam(P,1);if(si>.15)zBliska(1-za);K.Head.getWorldPosition(glowa);glowa.y+=.06;
 w.dp.copy(dD);w.dq.copy(dQ);w.kp.copy(oko);
 // glowa zawodnika w gornej czesci kadru: przy sieganiu kadr schodzi nizej i lekko w strone dloni, potem wraca do twarzy
 v3.copy(glowa).sub(w.kp);const pol=(port?1:.80),sg=sm(-.35,.10,e)*(1-sm(.75,1.35,e)),bl=sm(.9,1.6,e),wys=Math.atan2(v3.y,Math.hypot(v3.x,v3.z)),pion=wys-pol*le(le(.30,-.09,sm(-1.55,-.65,e)),.02,bl),poz=Math.atan2(v3.x,v3.z)+.30*sg;
 w.kl.set(Math.sin(poz)*Math.cos(pion),Math.sin(pion),Math.cos(poz)*Math.cos(pion)).multiplyScalar(3).add(w.kp);w.fov=port?80:60;w.foc=glowa.distanceTo(w.kp);w.roll=0;w.reka=false;
 const zj=sm(D.Z0,D.Z1,e);
 if(zj>0){v1.copy(w.kp);v4.set(k.x-.95,k.y+1.45,k.z+.18);const u=zj,i=1-u;w.kp.set(0,0,0).addScaledVector(v1,i*i).addScaledVector(v4,2*i*u).addScaledVector(rK,u*u);
  v2.set(k.x-.13,k.y+(port?1.18:1.02),k.z+.40);if(!port){v2.x-=.62*1.5;v2.z+=.78*1.5}/* w poziomie napisy sa na srodku: para stoi po lewej */w.kl.copy(glowa).lerp(v2,sm(.1,1,zj));w.fov=le(w.fov,port?58:46,zj);w.foc=le(w.foc,2.6,zj)}
 w.koniec=e>=D.KON;
 // --- dzwieki: raz, przy przejsciu chwili (cofniecie czasu zeruje)
 if(t<zeg)zeg=t-1e-6;const byl=(x)=>zeg<x&&t>=x&&t-zeg<.3;
 for(let i=1;i<=9;i++){const dk=D_-(i*.525-.262)*(kob()?.95:1);if(dk<0)break;// chwila postawienia stopy: srodek miedzy podporami
  if(chodDroga(zeg-t0,Tc,D_,as)<dk&&dr>=dk&&t-zeg<.3)w.zd.push('krok')}
 if(byl(t0+Tc+.16))w.zd.push('krok');if(byl(t0+Tc+D.CH+.12))w.zd.push('lekko');zeg=t}
let zeg=0;
// ===== zamach: tylko dlon z rekawem (ta sama co przy celowaniu), kamera wskakuje w dysk =====
function rzuca(u,a,w){const c=a.cel,port=a.port,wt=gl(0,.45,u),wy=u<.45?0:Math.pow(cl((u-.45)/.50),1.8),wn=sm(0,.36,u);
 // odchyl w tyl i w bok (do klatki), potem przyspieszenie az do wypuszczenia
 v1.copy(c.dp);v2.set(c.dp.x-.26,c.dp.y+.03,c.dp.z+.40);w.dp.copy(v1).lerp(v2,wt).lerp(a.rel,wy);w.dp.x-=.05*Math.sin(Math.PI*wy);
 const yw=.90*wt*(1-gl(.45,.80,u));
 qK.setFromEuler(eu.set(.03,yw,.10*wt*(1-wy),'YXZ'));w.dq.copy(c.dq).slerp(qK,sm(0,.3,u));
 oko.set(0,(port?.098:.072)+(a.skala.y-.86)*.075,.012).applyQuaternion(w.dq).add(w.dp);
 v4.copy(oko);v4.y+=.03*Math.sin(Math.PI*wn);v4.x-=.08*Math.sin(Math.PI*wn);w.kp.copy(c.kp).lerp(v4,wn);
 v1.set(-Math.sin(yw*.9),port?-.10:-.20,-Math.cos(yw*.9)).multiplyScalar(3).add(w.kp);w.kl.copy(c.kl).lerp(v1,sm(0,.40,u));
 w.fov=le(c.fov,port?86:68,sm(0,.5,u));w.foc=.24;w.roll=0;w.reka=true}
// ===== dlon zawodnika na rancie dysku gracza (celowanie, zamach, plecak) =====
const lk=V(),of0=V();
function reka(dp,dq,az,off,zam,po=0,luz=0,od=null,m=1){const K=ctx.postac.k;chwyt(dp,dq,az,0,po);cel.copy(hp).add(off||of0);if(od&&m<1){/* z pozy stojacej: najpierw w gore, potem nad krawedzia do srodka */const w=sm(.38,1,m),g=sm(0,.55,m);cel.set(le(od.x,cel.x,w),le(od.y,cel.y,g)+.05*Math.sin(Math.PI*m),le(od.z,cel.z,w))}lk.set(.35,-1,.25);if(od&&m<1){const w=1-sm(.5,1,m);lk.set(.35+1.0*w,-1+.65*w,.25+.05*w)}const x=hq.x,y=hq.y,z=hq.z,w=hq.w;ik(K.RightArm,K.RightForeArm,K.RightHand,cel,lk,-1);hq.set(x,y,z,w);
 // luz: w drodze po dysk nadgarstek nie zgina sie bardziej niz ok. 30 stopni, dlon idzie za przedramieniem
 if(luz>0){K.RightForeArm.getWorldPosition(v1);v2.copy(cel).sub(v1).normalize();v3.set(-.03,-.965,.255).normalize().applyQuaternion(hq);const kt=v3.angleTo(v2);if(kt>.5){q4.setFromUnitVectors(v3,v2);hq.premultiply(q1.identity().slerp(q4,luz*(kt-.5)/kt))}}
 qC.copy(hq);pC.copy(cel);dlon(K.RightForeArm,K.RightHand,hq);
 K.RightFingers.rotation.set(0,0,.10+.95*zam);K.RightFingersTip.rotation.set(0,0,.10+.95*zam);K.RightThumb.rotation.set(-.25*(1-zam),0,.35*zam);ctx.postac.obj.updateMatrixWorld(true);zBliska(1-zam,hdM.compose(pC,qC,s1))}
// dokladna dlon z Blendera w miejscu prostej dloni postaci
const relM=[],hdM=new T.Matrix4(),pC=V(),qC=Q(),s1=new T.Vector3(1,1,1);let hd=null;
function zBliska(otw,cel){const L=ctx.G.dlon,H=ctx.postac.k.RightHand;if(!L)return;if(!hd){hd=ctx.dlonHD=new T.Mesh(L.g,L.m);hd.frustumCulled=false;hd.matrixAutoUpdate=false;ctx.scene.add(hd);for(const r of L.d.rel)relM.push(new T.Matrix4().fromArray(r))}
 hd.visible=true;L.m.uniforms.otw.value=otw;hdM.multiplyMatrices(cel||H.matrixWorld,relM[kob()?1:0]);hd.matrix.copy(hdM);{const u=ctx.discMat.uniforms;u.kcS.value=Math.max(0,1-otw*1.6);L.d.kc.forEach((p,i)=>u.kc.value[i].fromArray(p).applyMatrix4(hdM))}hd.matrixWorldNeedsUpdate=true;H.scale.setScalar(.02);H.position.multiplyScalar(.88);H.updateMatrixWorld(true)}
// po zmieszaniu pozy: dokladna dlon wraca na koniec przedramienia
function przyloz(zam){const H=ctx.postac.k.RightHand;H.scale.setScalar(1);H.position.multiplyScalar(1/.88);ctx.postac.obj.updateMatrixWorld(true);zBliska(1-zam)}
// stoi bokiem do kierunku rzutu, po prawej stronie dysku, i trzyma go przed soba
const ST={x:.56,z:.30,yaw:-1.45,az:1.70};
function trzymaj(dp,dq,zam,kat=0){const P=ctx.postac,O=P.obj;P.poza('stanie',ctx.tm);O.visible=true;O.position.set(dp.x+ST.x,ctx.gz(dp.x+ST.x,-dp.z-ST.z),dp.z+ST.z);O.rotation.set(0,ST.yaw,0);O.updateMatrixWorld(true);reka(dp,dq,(innerWidth<innerHeight?1.70:1.25)-kat,null,zam)}
// otwarta dlon przeciera widok: p = srodek dloni, n = w ktora strone patrzy wnetrze, f = kierunek palcow, m = 0 poza stojaca, 1 pelne przejecie
const FD=new T.Vector3(-.03,-.965,.255).normalize(),GD=X.clone().addScaledVector(FD,-FD.x).normalize(),h00=V(),rm=V(),fp=V();
function przetrzyj(p,n,f,m,zg=.16){const K=ctx.postac.k;K.RightHand.getWorldPosition(h00);const A=K.RightArm.quaternion.clone(),B=K.RightForeArm.quaternion.clone(),H=K.RightHand.quaternion.clone();/* palce ida za przedramieniem, zeby nadgarstek nie zginal sie sztucznie */K.RightArm.getWorldPosition(rm);fp.copy(p).sub(rm);fp.addScaledVector(n,-fp.dot(n)).normalize().multiplyScalar(.75).addScaledVector(f,.35).addScaledVector(n,.42).normalize();baza(m1,fp,n);m2.copy(baza(new T.Matrix4(),FD,GD)).transpose();hq.setFromRotationMatrix(m1.multiply(m2));v2.copy(FD).multiplyScalar(.105).addScaledVector(GD,.022).applyQuaternion(hq);hp.copy(p).sub(v2);cel.copy(h00).lerp(hp,m);{const mx=(K.RightForeArm.position.length()+K.RightHand.position.length())*.985;fp.copy(cel).sub(rm);if(fp.length()>mx)cel.copy(rm).addScaledVector(fp.normalize(),mx)}lk.set(.15,-.75,-.75);const x=hq.x,y=hq.y,z=hq.z,w=hq.w;ik(K.RightArm,K.RightForeArm,K.RightHand,cel,lk,-1);hq.set(x,y,z,w);qC.copy(hq);pC.copy(cel);dlon(K.RightForeArm,K.RightHand,hq);
 const e=sm(0,.4,m);if(e<1){K.RightArm.quaternion.slerp(A,1-e);K.RightForeArm.quaternion.slerp(B,1-e);K.RightHand.quaternion.slerp(H,1-e)}K.RightFingers.rotation.set(0,0,zg);K.RightFingersTip.rotation.set(0,0,zg);K.RightThumb.rotation.set(-.2,0,.1);ctx.postac.obj.updateMatrixWorld(true);if(e<1)zBliska(1);else zBliska(1,hdM.compose(pC,qC,s1))}
return{przetrzyj,przyloz,wyjmij,rzuca,reka,trzymaj,ST}}

// Powtorka rzutu z trzech kamer: rzutnia, pogon za dyskiem i kosz w zwolnionym tempie.
// Nagranie to probki co 1/60 s: [x,y,z,przechyl,pochylenie,predkosc,czas w koszu albo -1]
export const CSS=`#powt{position:absolute;left:0;top:calc(20px + env(safe-area-inset-top));opacity:0;visibility:hidden;pointer-events:none;transform:translateX(-30px);transition:opacity .25s,transform .25s cubic-bezier(.2,.8,.3,1)}
.powt #powt{opacity:1;visibility:visible;transform:none}#powt b{display:block;padding:9px 30px 11px calc(20px + env(safe-area-inset-left));font:italic 900 34px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;color:#fff6df;text-shadow:0 2px 0 #7e2707;background:repeating-linear-gradient(90deg,#0000 0 3px,#0000001f 3px 4px),#e2561a;box-shadow:0 3px 9px #04101280;position:relative}
#powt b::after{content:"";position:absolute;inset:4px 5px 4px -4px;border:2px dashed #ffd98f;opacity:.85}
#powt span{display:block;margin:10px 0 0 calc(20px + env(safe-area-inset-left));font-size:30px;font-weight:900;line-height:1.05;text-shadow:0 2px 10px #1b220acc}
#powt i{position:fixed;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom));text-align:center;font-style:normal;font-size:21px;opacity:.85}
.powt #hud,.powt #wyj,.powt #dyski,.powt #strz,.powt #pop,.powt #moc,.powt #start,.powt #as{opacity:0!important;visibility:hidden!important}.menu #powt{visibility:hidden}
#b-powt{border:0;background:none;font:900 24px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;color:#fff;text-decoration:underline;text-underline-offset:5px;min-height:46px;flex-basis:100%}`;
export const HTML='<div id="powt"><b>Powtórka</b><span></span><i>Dotknij, żeby pominąć</i></div>';
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function stworz({T,Z,chain}){
 let N=[],ak=0,r=null;const V=()=>new T.Vector3(),kp=V(),kl=V(),p=V(),a1=V(),v3=V(),obr=new T.Quaternion(1,0,0,0),o=[0,0,0,0,0,0,-1];const PRZED=.95,WYP=1.27;
 const pr=t=>{const f=cl(t*60,0,N.length-1.001),i=f|0,k=f-i,a=N[i],b=N[i+1]||a;for(let q=0;q<6;q++)o[q]=a[q]+(b[q]-a[q])*k;o[6]=a[6]<0?-1:a[6]+(b[6]-a[6])*k;return o};
 // odstep odcinka kamera-dysk od najblizszego pnia (z gory)
 function odst(X,Y,x,y,kol){let m=9;for(const c of kol){if(c[7]!=='pien')continue;const px=(c[0]+c[3])/2,py=-(c[2]+c[5])/2,dx=x-X,dy=y-Y,l=dx*dx+dy*dy,t=l?cl(((px-X)*dx+(py-Y)*dy)/l,0,1):0;m=Math.min(m,Math.hypot(X+dx*t-px,Y+dy*t-py)-c[6])}return m}
 function wybierz(kan,punkty,kol){let nj=null,b=-1e9;for(const k of kan){let m=.9;for(const[x,y]of punkty)m=Math.min(m,odst(k[0],k[1],x,y,kol));m-=k[3]||0;if(m>b){b=m;nj=k}}return nj}
 return{czysc(){N=[];ak=0},get gra(){return!!r},get n(){return N.length},get dane(){return N},get r(){return r},
  nagraj(dt,s){ak+=dt;if(ak<1/60&&N.length)return;ak=Math.max(0,ak-1/60);if(N.length>1500||s.mode==='catch'&&s.catchT>1.25)return;N.push([s.x,s.y,s.z,s.roll,s.pitch,s.v,s.mode==='catch'?s.catchT:-1])},
  // w = {L,cx,gz,kol,postac,kolDysku,port}, napis = co pokazac przy koszu
  start(w,napis,koniec){if(N.length<20)return false;const D=(N.length-1)/60,X=w.cx(w.L),H=w.gz(X,w.L);let tk=D,nd=1e9;for(let i=0;i<N.length;i++){const n=N[i];if(n[6]>=0){tk=i/60;break}const d=Math.hypot(n[0]-X,n[1]-w.L,(n[2]-H-1.02)*.7);if(d<nd){nd=d;tk=i/60}}
   const tC=(()=>{for(let i=0;i<N.length;i++)if(w.L-N[i][1]<12)return Math.min(i/60,tk-.35);return tk-.6})(),tA=Math.min(.72,Math.max(.35,tC*.45)),y0=N[0][1],x0=N[0][0];
   const pA=[.02,.3,.6,.9].map(t=>pr(Math.min(t,tA)).slice(0,2)),kA=[];for(const y of[3.4,4.6,6])for(const b of[-1.5,1.5,-2.2,2.2])kA.push([w.cx(y0+y)+b,y0+y,1.0,Math.abs(y-4.6)*.03]);
   const pC=[tC,(tC+tk)/2,tk].map(t=>pr(t).slice(0,2));pC.push([X,w.L]);const kC=[];for(const a of[.55,-.55,.9,-.9,1.25,-1.25,.25,-.25])for(const R of[2.35,3])kC.push([X+Math.sin(a)*R,w.L+Math.cos(a)*R,.92,Math.abs(Math.abs(a)-.55)*.12+(R>2.5?.05:0)]);
   const A=wybierz(kA,pA,w.kol),C=wybierz(kC,pC,w.kol);r={t:-PRZED,D,tk,tC,tA,A,C,w,koniec,X,H,szew:-1,trz:0,brz:0,trzyma:0,kosz:N[N.length-1][6]>=0||N.some(n=>n[6]>=0),fov:50,widac:false,catchT:-1,v:0,napis,dq:new T.Quaternion()};
   if(w.postac){const P=w.postac,O=P.obj,g=P.dysk||=(()=>{let d=null;O.traverse(q=>{if(q.name==='Dysk')d=q});return d})();O.rotation.set(0,Math.PI,0);O.position.set(x0,w.gz(x0,y0),-y0);P.poza('rzut',WYP-.03);if(g){g.geometry.boundingSphere||g.geometry.computeBoundingSphere();a1.copy(g.geometry.boundingSphere.center);g.updateWorldMatrix(true,false);a1.applyMatrix4(g.matrixWorld);O.position.x+=x0-a1.x;O.position.z+=-y0-a1.z;O.position.y=w.gz(O.position.x,-O.position.z);r.dy=a1.y-N[0][2];if(!P.dq){g.geometry.computeBoundingBox();const b=g.geometry.boundingBox,z=[b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z],m=z.indexOf(Math.min(...z));P.dq=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(m===0?1:0,m===1?1:0,m===2?1:0))}}r.g=g}
   document.querySelector('#powt span').textContent='';document.body.classList.add('powt');Z.przejscie();return true},
  stop(cicho){if(!r)return;const k=r.koniec;r=null;document.body.classList.remove('powt');if(!cicho)k()},
  // przesuwa czas; ustawia polozenie dysku w s, kamere w kp/kl i postac
  klatka(dt,s,port){const q=r,w=q.w;let tempo=1;const dk=q.tk-q.t;if(q.t>q.tA&&q.t<q.tC)tempo=cl((q.tC-q.tA)/2.6,1,2.4);else if(q.t>=q.tC)tempo=q.t>q.tk+.05?(q.kosz?.45:.30):1-.78*sm(.55,.12,dk);
   q.t+=dt*tempo;const t=q.t,kon=q.tk+(q.kosz?1.05:.55);if(!q.trz&&t>=0){q.trz=1;Z.trzask(.7)}if(!q.brz&&t>=q.tk){q.brz=1;if(q.kosz){Z.brzek()}document.querySelector('#powt span').textContent=q.napis}
   const n=pr(Math.max(0,t));s.x=n[0];s.y=n[1];s.z=n[2]+(q.dy||0)*(1-sm(0,.35,t));s.roll=n[3];s.pitch=n[4];s.wob=0;s.spin-=dt*tempo*(n[6]>=0?13*Math.exp(-n[6]*4):12+n[5]*.9);q.catchT=n[6];q.v=t<0||n[6]>=0?0:n[5]*tempo;
   q.wreku=t<0&&!!q.g;q.widac=!!w.postac&&t<q.tA;if(q.widac){const P=w.postac;P.poza('rzut',cl(WYP+t,0,2.18));if(q.wreku){const g=q.g;g.updateWorldMatrix(true,false);a1.copy(g.geometry.boundingSphere.center).applyMatrix4(g.matrixWorld);s.x=a1.x;s.y=-a1.z;s.z=a1.y;g.getWorldQuaternion(q.dq).multiply(P.dq);v3.set(0,1,0).applyQuaternion(q.dq);if(v3.y<0)q.dq.multiply(obr)}}
   p.set(s.x,s.z,-s.y);let sz;
   if(t<q.tA){sz=0;kp.set(q.A[0],w.gz(q.A[0],q.A[1])+q.A[2],-q.A[1]);if(t<0){a1.set(N[0][0]+.15,N[0][2]+(q.dy||0)-.10,-N[0][1])}else a1.copy(p);q.fov=port?58:44}
   else if(t<q.tC){sz=1;const b=pr(Math.max(0,t-cl(2.0/Math.max(n[5],4),.10,.30)));kp.set(b[0],Math.max(b[2]+.30,w.gz(b[0],b[1])+.45),-b[1]);a1.set(n[0],n[2]+.05,-n[1]-2.5);q.fov=port?72:56}
   else{sz=2;kp.set(q.C[0],w.gz(q.C[0],q.C[1])+q.C[2],-q.C[1]);const u=q.kosz?sm(-1.4,.1,t-q.tk):sm(-1.4,-.2,t-q.tk)*.55;a1.copy(p).lerp(v2.set(q.X,q.H+.98,-w.L),q.kosz?Math.max(.45,u):Math.max(.45+.45*sm(-.04,.12,t-q.tk),u));q.fov=(port?56:42)-6*sm(-.6,.6,t-q.tk)}
   if(sz!==q.szew){q.szew=sz;kl.copy(a1);q.ciecie=1}else{q.ciecie=0;if(sz===1||sz===0&&t>0)kl.copy(a1);else kl.lerp(a1,1-Math.exp(-dt*(sz?16:12)))}
   if(t>=kon)return true;return false},kp,kl}}
const v2={x:0,y:0,z:0,isVector3:true,set(x,y,z){this.x=x;this.y=y;this.z=z;return this}};

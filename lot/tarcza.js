// Menu glowne: dysk w 3D jako pokretlo. Opcje sa nadrukowane dookola, srodek jest przyciskiem wybranej opcji.
const POZ=[['b-runda','Runda','Zagraj rundę'],['b-online','Online','Gra online'],['b-rekm','Rekordy','Rekordy'],['b-dolki','Dołki','Wybierz dołek'],['b-dysk','Mój dysk','Mój dysk'],['b-jak','Jak grać','Jak grać'],['b-ust','Ustawienia','Ustawienia']],N=POZ.length,KROK=Math.PI*2/N,TAU=Math.PI*2;
const F='Bangers,"Sofia Sans Extra Condensed","Arial Narrow",sans-serif';
export function stworz({T,disc,camera,klik,opis}){const $=i=>document.getElementById(i),sek=$('m-glowne'),mc=$('mc'),b=POZ.map(p=>$(p[0]));
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.NoColorSpace;tex.anisotropy=8;
 let fi=-TAU*1.25,om=0,cel=0,wyb=0,cg=null,ruch=0,poObr=null,rys=-1,kon=0,rp=200,sx=0,sy=0;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)fi=0;
 const P=new T.Vector3(),mod=i=>((i%N)+N)%N;
 // napis po luku, srodek w kacie a (0 = gora, zgodnie z zegarem)
 function luk(t,a,r,px){x.font=`400 ${px}px ${F}`;const w=[...t].map(z=>x.measureText(z).width+px*.05),s=w.reduce((p,q)=>p+q,0);let k=a-s/2/r;x.textAlign='center';x.textBaseline='middle';[...t].forEach((z,i)=>{k+=w[i]/2/r;x.save();x.translate(512+Math.sin(k)*r,512-Math.cos(k)*r);x.rotate(k);x.fillText(z,0,0);x.restore();k+=w[i]/2/r})}
 function maluj(){rys=wyb;x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.fillStyle=x.strokeStyle='#fff';x.beginPath();x.arc(512,512,300,0,TAU);x.fill();
  for(let i=0;i<N;i++){const a=i*KROK;if(i===wyb){const d=KROK*.44,g=-Math.PI/2+a;x.beginPath();x.arc(512,512,492,g-d,g+d);x.arc(512,512,296,g+d*.72,g-d*.72,true);x.closePath();x.fill();x.fillStyle='#000'}luk(POZ[i][1],a,408,82);x.fillStyle='#fff';const h=a+KROK/2;x.save();x.translate(512+Math.sin(h)*408,512-Math.cos(h)*408);x.rotate(h);x.beginPath();x.moveTo(0,-17);x.lineTo(11,0);x.lineTo(0,17);x.lineTo(-11,0);x.fill();x.restore()}tex.needsUpdate=true}
 function opisz(){mc.children[0].textContent=POZ[wyb][2];mc.children[1].textContent=opis(wyb);mc.disabled=b[wyb].disabled;b.forEach((e,i)=>e.tabIndex=i===wyb?-1:0)}
 function zmien(i){i=mod(i);if(i===wyb)return;wyb=i;klik();navigator.vibrate?.(7);opisz()}
 const kat=e=>Math.atan2(e.clientX-sx,-(e.clientY-sy)/.84),rozn=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
 const naj=()=>Math.round(fi/KROK)*KROK;
 function obroc(i,potem){const d=rozn(i*KROK-fi);cel=fi+d;om=0;poObr=potem||null;kon=0}
 sek.addEventListener('pointerdown',e=>{cg={id:e.pointerId,a:kat(e),s:0,t:performance.now(),x:e.clientX,y:e.clientY};ruch=0;poObr=null});
 addEventListener('pointermove',e=>{if(!cg||e.pointerId!==cg.id)return;if(!ruch&&Math.hypot(e.clientX-cg.x,e.clientY-cg.y)<9)return;if(!ruch){ruch=1;cg.a=kat(e)}const a=kat(e),d=rozn(a-cg.a),n=performance.now(),bl=Math.hypot(e.clientX-sx,e.clientY-sy)<rp*.3;cg.a=a;const q=bl?(e.clientX-cg.x)/rp:d;cg.x=e.clientX;cg.y=e.clientY;fi-=q;om=.65*om-.35*q/Math.max(.008,(n-cg.t)/1000);cg.t=n;cel=fi});
 const pusc=e=>{if(!cg||e.pointerId!==cg.id)return;cg=null;if(!ruch)return;om=Math.max(-14,Math.min(14,performance.now()-0>0?om:0));cel=Math.round((fi+om*.22)/KROK)*KROK;setTimeout(()=>ruch=0,60)};addEventListener('pointerup',pusc);addEventListener('pointercancel',pusc);
 // klik po przeciagnieciu nic nie otwiera; klik w opcje z boku najpierw obraca dysk
 sek.addEventListener('click',e=>{if(ruch&&e.detail){e.stopPropagation();e.preventDefault();return}const k=e.target.closest('button');if(!k)return;if(k===mc){e.stopPropagation();b[wyb].click();return}const i=b.indexOf(k);if(i>=0&&!k.disabled&&i!==mod(Math.round(fi/KROK))&&!k.dataset.juz){e.stopPropagation();const idz=()=>{k.dataset.juz=1;k.click();delete k.dataset.juz};if(calm){fi=cel=i*KROK;zmien(i);idz()}else obroc(i,idz)}},true);
 sek.addEventListener('wheel',e=>{e.preventDefault();const n=performance.now();if(n-kon<160)return;kon=n;obroc(mod(Math.round(cel/KROK)+(e.deltaY>0?1:-1)))},{passive:false});
 addEventListener('keydown',e=>{if(sek.hidden||!document.body.classList.contains('menu'))return;const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();obroc(mod(Math.round(cel/KROK)+d))}else if((e.key==='Enter'||e.key===' ')&&!e.target.closest?.('button')){e.preventDefault();b[wyb].click()}});
 document.fonts?.load('96px Bangers','Dołki Rekordy Ustawienia Jak grać Mój').then(()=>rys=-1).catch(()=>{});
 return{tex,opisz,get wyb(){return wyb},get om(){return om},obroc,
  // ustawienie kamery: dysk ma miec promien R px i srodek w (X,Y) px
  kadr(cp,lk,fov,skala,poch,pole){const w=innerWidth,h=innerHeight,pion=w<h*1.05;let R=pion?Math.min(w*.595,h*.315):Math.min(h*.47,w*.27),X=pion?w/2:w-R*1.10-Math.max(20,w*.04),Y=pion?h-R*.86-Math.max(26,h*.045):h*.53;if(pole)[X,Y,R]=pole;const f=h/2/Math.tan(fov*Math.PI/360),D=.095*skala*f/R,s=Math.sin(poch),k=Math.cos(poch),vx=(X-w/2)/f*D,vy=-(Y-h/2)/f*D;cp.set(disc.position.x-vx,disc.position.y-(vy*k-D*s),disc.position.z-(-vy*s-D*k));lk.set(cp.x,cp.y-s*3,cp.z-k*3);sx=X;sy=Y;rp=R},
  klatka(dt){if(!cg||!ruch){const d=cel-fi;om+=(d*95-om*17)*dt;fi+=om*dt;if(Math.abs(d)<.004&&Math.abs(om)<.05){fi=cel;om=0}if(poObr&&Math.abs(d)<.05){const f=poObr;poObr=null;fi=cel;zmien(Math.round(cel/KROK));setTimeout(f,0)}}zmien(Math.round(fi/KROK));if(rys!==wyb)maluj();disc.spin.rotation.y=fi},
  // przyciski DOM leza dokladnie na nadruku
  uloz(){disc.updateMatrixWorld();const u=innerWidth,v=innerHeight,na=(e,px,pz,py)=>{P.set(px,py,pz).applyMatrix4(disc.spin.matrixWorld).project(camera);e.style.transform=`translate(-50%,-50%) translate(${((P.x*.5+.5)*u).toFixed(1)}px,${((.5-P.y*.5)*v).toFixed(1)}px)`};
   b.forEach((e,i)=>{const a=i*KROK;na(e,Math.sin(a)*.053,-Math.cos(a)*.053,.018)});na(mc,0,0,.0185);sek.style.setProperty('--r',rp.toFixed(1)+'px')},
  wejdz(){cg=null;ruch=0;poObr=null;opisz();rys=-1}}}

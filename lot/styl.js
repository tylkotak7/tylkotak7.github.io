// Styl: punkty za ryzykowny lot, kombo do x5 i ocena dolka od C do S
export const CSS=`
#kombo{position:absolute;left:calc(18px + env(safe-area-inset-left));top:calc(128px + env(safe-area-inset-top));opacity:0;transform:translateX(-14px);transition:opacity .18s,transform .18s;pointer-events:none;text-shadow:0 2px 10px #1b220acc}
#kombo.on{opacity:1;transform:none}#kombo b{display:block;font:italic 900 68px/.8 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;transform-origin:0 60%}#kombo.x3 b{color:#ffd94a}#kombo.x4 b{color:#ff9a3d}#kombo.x5 b{color:#ff5a24}
#kombo span{display:block;font-size:26px;font-weight:900;margin-top:7px;font-variant-numeric:tabular-nums}#kombo i{display:block;width:84px;height:6px;border-radius:3px;background:#1b220a80;margin-top:5px;overflow:hidden}#kombo i::after{content:"";display:block;height:100%;background:#fff;transform-origin:0 0;transform:scaleX(var(--c,1))}
#trik{position:absolute;left:0;right:0;top:calc(29% + env(safe-area-inset-top));text-align:center;pointer-events:none;text-shadow:0 2px 10px #1b220acc}#trik div{font:italic 900 35px/1.05 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;animation:tr 1.15s ease-out forwards}#trik small{font-size:25px;font-style:normal;color:#ffd94a;margin-left:9px}#trik .zle{color:#ffb39a}
@keyframes tr{0%{transform:scale(.6);opacity:0}14%{transform:scale(1.1);opacity:1}24%{transform:none}72%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}@keyframes bum{0%{transform:scale(1.55)}100%{transform:none}}
#zar{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 50% 46%,#ff7a1f00 56%,#ff6a1a80 100%)}#zar.on{opacity:.6}#zar.max{opacity:1}
.menu #kombo,.menu #trik,.menu #zar,.scena #kombo{display:none}
.oc{flex:none;display:inline-grid;place-items:center;font:italic 900 84px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;width:104px;height:104px;border-radius:50%;text-shadow:none;padding-right:6px}.oc.S{background:#ffd02e;color:#1b220a;box-shadow:0 0 0 5px #fff}.oc.A{background:#ff4a12;color:#fff}.oc.B{background:#fff;color:#1b220a}.oc.C{background:#1b220ae0;color:#fff;box-shadow:inset 0 0 0 4px #ffffff80}
#styl{display:flex;align-items:center;gap:16px;margin-top:12px;text-align:left}#styl .oc{animation:bum .38s cubic-bezier(.2,.8,.3,1)}#styl strong{display:block;font-size:42px;font-weight:900;line-height:.95;font-variant-numeric:tabular-nums}#styl small{display:block;font-size:20px;line-height:1.15;margin-top:3px}
.ocm{display:inline-grid;place-items:center;min-width:27px;height:27px;border-radius:50%;font:italic 900 21px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;text-shadow:none;margin-left:7px;padding-right:2px;vertical-align:-4px}.ocm.S{background:#ffd02e;color:#1b220a}.ocm.A{background:#ff4a12}.ocm.B{background:#fff;color:#1b220a}.ocm.C{background:#ffffff40}
@media(max-height:480px){#kombo{top:112px}#kombo b{font-size:48px}#trik{top:27%}#styl{margin-top:4px}.oc{width:66px;height:66px;font-size:52px}#styl strong{font-size:32px}#styl small{font-size:17px}}
@media(prefers-reduced-motion:reduce){#kombo b,#styl .oc{animation:none!important}#trik div{animation:none}}
`;
export const HTML='<div id="zar"></div><div id="kombo" aria-hidden="true"><b></b><span></span><i></i></div><div id="trik" aria-live="polite"></div>';
export const liczba=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const OKNO=2.4; // tyle sekund ma gracz na nastepna sztuczke
export function stworz({dzwiek}){const $=i=>document.getElementById(i);let kat=1,P,K,naj,ile,polowa,blisko,obok,nis,t0,zt;
 const zero=()=>{K=0;zt=0};
 function rysK(){const k=$('kombo'),m=Math.min(5,K);k.className=K>1?'on x'+m:'';if(K>1){const b=k.firstChild;b.textContent='×'+m;b.style.animation='none';void b.offsetWidth;b.style.animation='bum .2s ease-out'}k.children[1].textContent=P?liczba(P):'';$('zar').className=m>=5?'max':m===4?'on':''}
 function napis(t,p,zle){const d=document.createElement('div');d.textContent=t;if(zle)d.className='zle';d.style.setProperty('--ob',((kat=-kat)>0?3:-5)+'deg');if(p){const s=document.createElement('small');s.textContent='+'+liczba(p);d.append(s)}$('trik').replaceChildren(d)}
 // sztuczka: podbija kombo i dodaje punkty razy mnoznik; rzuty ponad par licza sie w polowie
 function daj(t,p,{cicho=false,bezK=false}={}){if(!bezK)K++;t0=0;const m=Math.min(5,Math.max(1,K)),w=Math.round(p*m*(polowa?.5:1)/10)*10;P+=w;naj=Math.max(naj,m);ile[t]=(ile[t]||0)+1;zt=OKNO;if(!cicho){napis(t,w);dzwiek(m)}rysK();return w}
 function strata(){if(K>1)napis('Kombo stracone',0,true);zero();rysK()}
 return{dolek(){P=0;naj=1;ile={};this.rzut(1,9)},
  rzut(nr,par){polowa=nr>par;zero();blisko=new Map();obok=[];nis=0;t0=0;rysK();$('trik').replaceChildren()},
  daj,strata,get p(){return P},get k(){return K},get naj(){return naj},get ile(){return ile},
  // przeszkoda w poblizu lecacego dysku: pamieta najmniejszy odstep
  mija(key,d,y,bok,typ){const e=blisko.get(key);if(!e)blisko.set(key,{d,y,bok,typ});else{if(d<e.d){e.d=d;e.bok=bok}e.y=Math.max(e.y,y)}},
  pudlo(key){const e=blisko.get(key);if(e)e.zle=1;else blisko.set(key,{zle:1,d:0,y:-1})},
  // niski lot liczy sie raz; t0 blokuje nastepny, dopoki nie wpadnie inna sztuczka
  // co krok lotu: y - ile przelecial, h - wysokosc nad ziemia lub woda, bramy - lista [y, srodek, polowa szerokosci, nazwa, max wysokosc]
  lot(dt,s,bramy){if(K&&(zt-=dt)<=0){zero();rysK()}if(K>1)$('kombo').children[2].style.setProperty('--c',Math.max(0,zt/OKNO).toFixed(3));
   for(const[k,e]of blisko){if(e.byl||s.y<e.y+.45)continue;e.byl=1;if(e.zle||s.v<5||e.brama)continue;if(bramy.some(b=>Math.abs(b[0]-e.y)<1.6))continue;
     if(e.typ==='galaz'){if(e.d<.75)daj(e.d<.25?'Na styk z gałęzią':'Między gałęziami',e.d<.25?160:120);continue}
     const q=obok.find(o=>e.y-o.y<2.6&&o.bok!==e.bok&&o.d<1.35);if(q&&e.d<1.35){obok=[];daj('Między drzewami',180);continue}obok.push(e);if(obok.length>4)obok.shift();
     if(e.d<.20)daj('Na styk!',180);else if(e.d<.50)daj('Blisko pnia',90)}
   for(const b of bramy){if(s.y<b[0]+.7||s.przeszl.has(b[0]))continue;s.przeszl.add(b[0]);if(s.y0<b[0]&&s.v>4&&Math.abs(s.ox-b[1])<b[2]&&(s.hb??s.oz)<b[4]&&(s.hb??s.oz)>(b[6]||-9)&&![...blisko.values()].some(e=>e.zle&&Math.abs(e.y-b[0])<2.5))daj(b[3],b[5]||250)}
   if(s.h<.52&&s.v>6){nis+=dt;if(nis>.45&&!t0){daj(s.woda?'Nad taflą wody':'Nisko nad ziemią',120);t0=1}}else nis=0},
  // punkty za wynik na dolku; zwraca ocene
  koniec(n,par,dl,progi){const d=n-par,b=n===1?4000:d<=-2?3000:d===-1?2000:d===0?1000:d===1?300:0,tr=P,ds=Math.round(dl*(dl>30?6:18)/10)*10;P+=b+ds;K=0;rysK();$('trik').replaceChildren();return{p:P,tr,ds,b,o:ocena(P,progi),naj,ile}},
  schowaj(){K=0;rysK();$('trik').replaceChildren()}}}
export const ocena=(p,[b,a,s])=>p>=s?'S':p>=a?'A':p>=b?'B':'C';

// Tryb online: ekran pokoju, przebieg meczu, panel rywali i tabela miedzy dolkami. Polaczenie trzyma siec.js.
import*as SI from'./siec.js';import{karta,wzgl}from'./wyniki.js';import{liczba}from'./styl.js';import{dysk}from'./komiks.js';
const ADRES=new URL('./',import.meta.url).href,LIMIT=10;
export const HTML='<div id="ryw" aria-live="off"></div>';
export const CSS=`#ryw{position:absolute;right:calc(12px + env(safe-area-inset-right));top:calc(158px + env(safe-area-inset-top));display:none;flex-direction:column;align-items:flex-end;gap:5px;font:700 18px/1.05 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;pointer-events:none}
.mecz #ryw{display:flex}.menu #ryw,.powt #ryw,.scena #ryw{display:none}
#ryw div{display:grid;grid-template-columns:1fr auto;column-gap:8px;align-items:center;background:#0d2a2fc4;color:#efe4c8;border-radius:7px;padding:5px 9px 6px 11px;max-width:158px;border-right:5px solid var(--k)}
#ryw b{font:italic 900 21px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff6df}#ryw em{font-style:normal;font-weight:900;font-size:19px;color:#ffd98f}#ryw span{grid-column:1/-1}#ryw .blysk{animation:rb 1.4s}@keyframes rb{0%,60%{background:#e2561a}}
#ryw button{pointer-events:auto;border:0;border-radius:7px;min-height:44px;padding:6px 16px 8px;background:#0d2a2fc4;color:#ffd98f;font:italic 900 23px/1 "Sofia Sans Extra Condensed","Arial Narrow",sans-serif;outline:2px dashed #dba23a80;outline-offset:-5px}#ryw button:disabled{opacity:.45}
#ob0{flex:1;min-height:0;overflow-y:auto;scrollbar-width:none;touch-action:pan-y;pointer-events:auto;display:flex;flex-direction:column;gap:12px;max-width:460px;width:100%;margin-top:18px;font-size:22px;line-height:1.2}#ob0 button{touch-action:pan-y}
#ob0 label{display:grid;gap:5px;font-weight:900;font-size:21px}#ob0 input{width:100%;min-width:0;border:0;border-radius:7px;background:var(--kosc);color:#14251f;padding:9px 14px;min-height:54px;font:italic 900 30px/1 var(--fnt);user-select:text;-webkit-user-select:text;touch-action:auto}#ob0 input:focus-visible{outline:3px solid #ffd94a}
#ob0 .kd{display:grid;grid-template-columns:1fr auto;gap:9px;align-items:end;border-top:2px dashed #dba23a80;padding-top:14px;margin-top:4px}#ob0 .kd input{text-transform:uppercase;letter-spacing:.18em}#ob0 .kd .pas{min-height:54px}
#ost{min-height:27px;font-weight:900;color:#ffd98f}#ost.zle{color:#ffb39a}#ost a{color:inherit}
.okod{display:flex;align-items:center;justify-content:space-between;gap:14px;background:#e9dfc2;color:#1d2a24;text-shadow:none;border-radius:3px;border-top:9px solid var(--pom);padding:9px 16px 11px;box-shadow:0 5px 12px #041012a6}.okod b{font:900 58px/.9 var(--fnt);letter-spacing:.12em}.okod span{display:block;font-size:19px;font-weight:700}.okod button{border:0;border-radius:7px;background:#1d2a24;color:#f3e7c9;font:italic 900 24px/1 var(--fnt);min-height:52px;padding:8px 16px}
#mst{font-size:24px;font-weight:900;color:#ffd98f;margin-top:12px;min-height:29px}#mtyt.wyg{font:italic 900 52px/1 var(--fnt)}#m-mecz .prz{margin-top:8px}#m-mecz .kwd{margin-top:16px}
@media(max-height:480px){#ryw{top:12px;right:calc(130px + env(safe-area-inset-right));flex-direction:row;align-items:flex-start}#ob0{display:grid;grid-template-columns:1fr 1fr;align-content:start;gap:8px 22px;max-width:none;margin-top:8px}#ost{grid-column:1/-1}#ob0 .kd{border:0;padding:0;margin:0}#m-mecz nav{flex-direction:row;max-width:none}#m-mecz nav .pas{flex:1}#ob0 .pas.gl{font-size:28px}.okod{padding:4px 16px 7px}.okod b{font-size:44px}.ogr{grid-column:2;grid-row:1/4;gap:5px!important}}`;
export function stworz(x){ // x: {KOL,NAZWY,PAR,DLUG,wyglad,Z,graj,ekran,st,ek,pop,duchy,start,poKoniec,tor,gotowe}
 const $=i=>document.getElementById(i);let mecz=null,praca='',blad='',nrR=0,runWej=0,widz='',odl=0,odliczK=0,niceT=0,nice={},oslW='';
 let imie='';try{imie=SI.nick(localStorage.getItem('lot-nick'))}catch{}
 const si=SI.stworz({zmiana,ileD:x.PAR.length});
 const ja=()=>({n:imie,k:x.wyglad()}),sw=g=>`style="--k:${g.k.k};--r:${g.k.r}"`,par=()=>mecz.dolki.map(i=>x.PAR[i]);
 // uczestnicy meczu; kto nie zdazyl jeszcze wczytac dolka, ma pusta karte
 const ucz=()=>si.gracze.filter(g=>mecz.kto.has(g.id)||g.run===mecz.run).map(g=>g.run===mecz.run?g:{...g,w:[],p:0,r:0,h:0,z:null});
 const roz=g=>g.w.reduce((a,b,i)=>a+b-(par()[i]||0),0);
 const kolej=()=>ucz().sort((a,b)=>b.p-a.p||roz(a)-roz(b)||a.od-b.od);
 const gotowi=()=>ucz().every(g=>g.w.length>mecz.i);
 const komunikat=e=>{const m=String(e?.message||'');console.warn('online:',e?.code||m);if(m==='brak')return'Nie ma takiego pokoju. Sprawdź kod.';if(m==='pelny')return'Ten pokój jest pełny, grają w nim już 4 osoby.';if(m==='zlykod')return'Kod to 4 litery.';if(/permission/i.test((e?.code||'')+m))return'Baza odrzuciła zapis. Daj znać autorowi gry.';
  return location.hostname.endsWith('github.io')||location.hostname.endsWith('tylkotak.pl')||location.hostname==='localhost'||location.hostname==='127.0.0.1'?'Brak połączenia z serwerem. Sprawdź internet i spróbuj jeszcze raz.':`Tutaj online nie działa. Zagraj na <a href="${ADRES}" target="_blank" rel="noopener">tylkotak7.github.io/studio/lot</a>`};
 async function rob(t,f){if(praca)return;const n=$('onick');if(n)ustNick(n.value);if(!imie){blad='Najpierw wpisz swój nick.';html();$('onick')?.focus();return}praca=t;blad='';html();try{await f();runWej=si.pokoj?.run||0}catch(e){blad=komunikat(e)}praca='';odliczK=0;widz='';html()}
 function ustNick(v){imie=SI.nick(v);try{localStorage.setItem('lot-nick',imie)}catch{}}
 async function link(){const k=si.kod,u=ADRES+'?pokoj='+k,t=`Zagraj ze mną w Disc POVlf! Kod pokoju: ${k}`;try{if(navigator.share){await navigator.share({title:'Disc POVlf',text:t,url:u});return}await navigator.clipboard.writeText(`${t}\n${u}`);info('Link skopiowany')}catch(e){if(e?.name!=='AbortError')info(`Podaj kod: ${k}`)}}
 let infT=0;const info=t=>{blad='';const o=$('ost');if(o){o.className='';o.textContent=t;clearTimeout(infT);infT=setTimeout(()=>{infT=0;html()},2200)}};
 // --- ekran: wejscie albo pokoj
 function html(){const o=$('ob0');if(!o||$('m-online').hidden)return;if(infT)return;const w=si.kod&&si.pokoj?'pokoj':'start';
  if(w==='start'){if(widz!=='start'){widz='start';$('otyt').textContent='Gra online';o.innerHTML=`<label>Twój nick<input id="onick" maxlength="12" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${imie}"></label><button class="pas gl" data-o="szybki">Szybki mecz<small>3 dołki z pierwszą wolną osobą</small></button><button class="pas" data-o="nowy">Nowy pokój<small>Zaproś do trzech znajomych</small></button><div class="kd"><label>Masz kod?<input id="okod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCD"></label><button class="pas" data-o="kod">Dołącz</button></div><div id="ost" role="status"></div>`}
   for(const b of o.querySelectorAll('button'))b.disabled=!!praca;const s=$('ost');s.className=blad?'zle':'';s.innerHTML=blad||praca;return}
  const P=si.pokoj,L=si.gracze,H=si.jestHost(),gr=P.st==='gra',hN=L.find(g=>g.id===si.host())?.n||'gospodarz';widz='pokoj';$('otyt').textContent=P.otw?'Szybki mecz':'Pokój';
  const s=blad||(gr&&!mecz?'Trwa mecz. Zagrasz w następnym.':L.length<2?(P.otw?'Szukam przeciwnika. Możesz też wysłać link znajomemu.':'Czekamy na drugiego gracza.'):P.otw?`Start za ${Math.max(0,Math.ceil((odliczK-Date.now())/1000))}`:H?'':`${hN} zaraz zacznie.`);
  const h=`<div class="okod"><div><span>Kod pokoju</span><b>${si.kod}</b></div><button data-o="link">Wyślij link</button></div><ul class="pasy ogr">${L.map(g=>`<li style="--k:${g.k.k};--w:100">${dysk(g.k)}<b>${g.n}</b><small>${g.id===si.id?'to ty':g.id===si.host()?'gospodarz':'gotowy'}</small></li>`).join('')}${'<li class="wol"><b>Wolne miejsce</b></li>'.repeat(Math.max(0,(P.otw?2:SI.MAXG)-L.length))}</ul>${P.otw?'':`<div class="seg" style="grid-template-columns:1fr 1fr"><button data-o="ile3" aria-pressed="${P.ile===3}" ${H?'':'disabled'}>3 losowe dołki</button><button data-o="ile8" aria-pressed="${P.ile===8}" ${H?'':'disabled'}>Wszystkie 8</button></div>${H?`<button class="pas gl" data-o="start" ${L.length<2?'disabled':''}>Zacznij mecz</button>`:''}`}<div id="ost" role="status" class="${blad?'zle':''}">${s}</div>`;
  if(h!==oslW){oslW=h;o.innerHTML=h}}
 $('m-online').addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b||b.disabled)return;const o=b.dataset.o;
  if(o==='szybki')rob('Szukam pokoju…',()=>si.szybki(ja()));if(o==='nowy')rob('Zakładam pokój…',()=>si.zaloz(ja(),false));if(o==='kod')rob('Dołączam…',()=>si.dolacz(ja(),$('okod').value));if(o==='link')link();
  if(o==='ile3'||o==='ile8'){si.pokojUst({ile:o==='ile8'?8:3}).catch(()=>{});html()}if(o==='start')zacznij()});
 $('m-online').addEventListener('keydown',e=>{e.stopPropagation();if(e.key!=='Enter')return;if(e.target.id==='okod'){e.target.blur();$('m-online').querySelector('[data-o=kod]').click()}else if(e.target.id==='onick'){ustNick(e.target.value);e.target.blur()}});
 $('m-online').addEventListener('input',e=>{if(e.target.id==='okod')e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,'')});
 // --- mecz
 let zaczyna=0;function zacznij(){if(!si.jestHost()||!si.pokoj||Date.now()-zaczyna<3000)return;zaczyna=Date.now();let D=[...x.KOL];if(si.pokoj.ile!==8){while(D.length>3)D.splice(Math.random()*D.length|0,1)}si.pokojUst({st:'gra',run:si.pokoj.run+1,dolki:D}).catch(e=>{blad=komunikat(e);html()});rusz()}
 function rusz(){const P=si.pokoj;if(!P||P.st!=='gra'||P.run<=runWej||mecz&&mecz.run>=P.run||!P.dolki.length)return;if(!x.gotowe())return;runWej=P.run;mecz={run:P.run,dolki:P.dolki,i:0,kto:new Set(si.gracze.map(g=>g.id)),od:0,skon:0,kon:false};nice={};x.duchy.czysc();x.start();document.body.classList.add('mecz');idz()}
 function idz(){mecz.od=0;mecz.skon=0;mecz.tab=false;si.wyslij({run:mecz.run,h:mecz.i,r:0,w:mecz.w||=[],p:mecz.p||0,m:x.DLUG[mecz.dolki[mecz.i]]},true);x.duchy.czysc();rywale();x.graj(mecz.dolki[mecz.i]).then(()=>mecz&&duchy())}
 function nastepny(){if(!mecz||!x.gotowe()||mecz.i>=mecz.dolki.length-1)return;mecz.i++;idz()}
 const duchy=()=>{if(mecz&&!mecz.tab)x.duchy.lista(ucz().filter(g=>g.id!==si.id),mecz.i,mecz.run)};
 function zmiana(co,e){if(co==='zamkniety'){blad='Pokój został zamknięty.';zwin();return}if(co==='blad'){blad=komunikat(e);html();return}
  if(co==='pokoj')rusz();if(mecz){if(mecz.i===0)for(const g of si.gracze)if(g.run===mecz.run)mecz.kto.add(g.id);
   for(const g of si.gracze)if(g.id!==si.id){if(nice[g.id]!==undefined&&g.e>nice[g.id]){x.pop(`${g.n}: „Nice!”`);x.Z.powiedz('najs')}nice[g.id]=g.e}duchy();rywale();if(mecz.tab)tabela()}html()}
 // polaczenie padlo w trakcie: gracz wraca do ekranu online
 function zwin(){const byl=!!mecz;koniec();if(byl)x.poKoniec();x.ekran('online');widz='';oslW='';html()}
 function koniec(){mecz=null;document.body.classList.remove('mecz');x.duchy.czysc();$('ryw').textContent=''}
 const wyjdz=()=>{koniec();odliczK=0;blad='';widz='';oslW='';return si.wyjdz()};
 // --- panel rywali w trakcie gry
 let rywS='';const bylo={};function rywale(){if(!mecz)return;const L=ucz().filter(g=>g.id!==si.id).slice(0,3);const op=g=>g.w.length>mecz.i?`w koszu za ${g.w[mecz.i]}`:g.h>mecz.i||g.run!==mecz.run&&0?'dalej':g.r?`${g.r}. rzut, ${g.m} m`:'przed rzutem';
  const h=L.map(g=>{const k=g.id+mecz.run+'/'+mecz.i,w=g.w.length>mecz.i,b=w&&bylo[k]===false;bylo[k]=w;return`<div ${sw(g)} class="${b?'blysk':''}"><b>${g.n}</b><em>${liczba(g.p)}</em><span>${op(g)}</span></div>`}).join('')+(L.length?`<button data-nice ${Date.now()-niceT<5000?'disabled':''}>Nice!</button>`:'');if(h!==rywS){rywS=h;$('ryw').innerHTML=h}}
 $('ryw').addEventListener('click',e=>{if(!e.target.closest('[data-nice]')||Date.now()-niceT<5000||!si.ja)return;niceT=Date.now();si.wyslij({e:(si.ja.e||0)+1});rywale()});
 // --- tabela po dolku
 function tabela(){if(!mecz)return;mecz.tab=true;const L=kolej(),G=gotowi(),ost=mecz.i>=mecz.dolki.length-1,n=mecz.dolki[mecz.i],T=mecz.dolki.length;if(x.ek()!=='mecz')x.ekran('mecz');mecz.od||=Date.now();if(G&&!mecz.skon)mecz.skon=Date.now();
  const miejsce=g=>1+L.filter(y=>y.p>g.p||y.p===g.p&&roz(y)<roz(g)).length,kon=ost&&G,moje=L.find(g=>g.id===si.id);
  $('mty').textContent=kon?(L.length<2?'Koniec meczu':miejsce(moje)===1?'Wygrywasz!':`Wygrywa ${L[0].n}`):`${mecz.i+1}. ${x.NAZWY[n]}`;
  {const mx=Math.max(1,...L.map(g=>g.p));$('mkl').innerHTML=L.map((g,i)=>{const w=g.w[mecz.i];return`<li class="${g.id===si.id?'ja ':''}${i?'':'n1'}" style="--k:${g.k.k};--w:${Math.round(62+38*g.p/mx)}">${dysk(g.k)}<span><b>${g.n}</b><small>${kon?`wynik ${wzgl(roz(g))}`:w?`${w} ${w===1?'rzut':w<5?'rzuty':'rzutów'}`:g.r?`${g.r}. rzut, ${g.m} m`:'przed rzutem'}</small></span><em>${liczba(g.p)}</em></li>`}).join('')}
  $('mka').innerHTML=T>1?karta(par(),L.map(g=>[g.n,g.w,g.id===si.id?'moja':''])):'';
  const cz=L.filter(g=>g.w.length<=mecz.i).map(g=>g.n),dl=Date.now()-mecz.od,odl=Math.max(0,Math.ceil((mecz.skon+7000-Date.now())/1000)),H=si.jestHost();
  $('mst').textContent=kon?(L.length<2?'Reszta wyszła z meczu.':H?'Możesz zacząć rewanż na nowych dołkach.':'Gospodarz może zacząć rewanż.'):!G?`Jeszcze gra: ${cz.join(', ')}`:`Dołek ${mecz.i+2} z ${T}, ${x.NAZWY[mecz.dolki[mecz.i+1]]}, za ${odl} s`;
  const d=$('b-mdal');d.hidden=kon?!H||L.length<2:ost?true:!G&&dl<45e3;d.textContent=kon?'Rewanż':G?'Następny dołek':'Idź dalej bez czekania';
  if(kon&&!mecz.kon){mecz.kon=true;if(L.length>1&&miejsce(moje)===1)x.Z.win(-1);if(H)si.pokojUst({st:'czeka'}).catch(()=>{})}
  if(G&&!ost&&!odl)nastepny()}
 $('b-mdal').onclick=()=>{if(!mecz)return;if(mecz.kon)zacznij();else nastepny()};
 $('b-mwyj').onclick=()=>{const k=mecz?.kon;wyjdz();x.poKoniec();x.ekran(k?'glowne':'online')};
 // zegar: odliczanie, spozniony start, znikajacy gracze
 setInterval(()=>{if(!si.kod)return;rusz();if(mecz){if(mecz.tab&&x.ek()==='mecz')tabela();else rywale();return}
  const P=si.pokoj;if(P?.otw&&P.st==='czeka'){if(si.gracze.length>1){odliczK||=Date.now()+8000;if(Date.now()>odliczK&&si.jestHost())zacznij()}else odliczK=0}html()},500);
 return{html,si,wyjdz,komunikat,get nick(){return imie},set nick(v){ustNick(v);widz=''},tabela,get trwa(){return!!mecz},get wPokoju(){return!!si.kod},get mecz(){return mecz},LIMIT,
  poRzucie(N,kosz,m){if(!mecz||mecz.kon)return;const s=x.st();si.wyslij({r:s.rzuty,m:Math.round(m),z:{nr:++nrR,h:mecz.i,run:mecz.run,d:SI.pakuj(N),kosz}})},
  poDolku(n,p){if(!mecz||(mecz.w||=[]).length>mecz.i)return;/* pominiete dolki nie zdarzaja sie, ale karta musi trzymac kolejnosc */while(mecz.w.length<mecz.i)mecz.w.push(LIMIT);mecz.w.push(Math.min(20,n));mecz.p=(mecz.p||0)+Math.round(p);si.wyslij({w:[...mecz.w],p:mecz.p},true)},
  // wejscie z linku ?pokoj=KOD
  zLinku(){const k=SI.kodOk(new URLSearchParams(location.search).get('pokoj'));if(!k)return;history.replaceState(null,'',location.pathname);x.ekran('online');html();$('okod').value=k;if(imie)rob('Dołączam…',()=>si.dolacz(ja(),k));else{blad='Wpisz nick i dotknij „Dołącz”.';html()}}}}

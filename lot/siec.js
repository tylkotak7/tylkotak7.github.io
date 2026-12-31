// Mecze online przez Firebase (ta sama baza co gra 2D o discgolfie). Pokoj = jeden dokument, kazdy gracz ma w nim swoj.
// Dane idą tylko po rzucie, po dolku i jako znak zycia co 25 s, wiec mecz zuzywa malo zapisow.
const CFG={apiKey:'AIzaSyDWIhbCYrM9mSoqtG4VADxPelAgSOBtcbs',authDomain:'discgolf-8c7ad.firebaseapp.com',projectId:'discgolf-8c7ad',storageBucket:'discgolf-8c7ad.firebasestorage.app',messagingSenderId:'406072667442',appId:'1:406072667442:web:5d6e70a165a76c03a6bb2b'};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/',LIT='ABCDEFGHJKLMNPRSTUWZ',GRA='povlf',ZYJE=90e3;export const MAXG=4;
const ld=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=()=>no(Error('skrypt'));document.head.append(e);setTimeout(()=>no(Error('czas')),12e3)});
const czas=(p,ms=12e3)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('czas')),ms))]);
const perm=e=>/permission|insufficient/i.test(String(e&&(e.code||'')+' '+(e.message||'')));
export const kodOk=k=>{k=String(k||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,4);return k.length===4?k:''};
const int=(v,a,b,d=0)=>Number.isFinite(+v)?Math.min(b,Math.max(a,Math.round(+v))):d,hex=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
export const nick=t=>String(t??'').replace(/[\u0000-\u001f\u007f<>&"'`]/g,'').trim().slice(0,12);
// tor lotu: co 8. probka (7,5 na sekunde), centymetry, zapis roznicowy
export function pakuj(N){const o=[];let p=[0,0,0];const d=n=>{const q=[0,1,2].map(i=>Math.round(n[i]*100));o.push(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q};for(let i=0;i<N.length&&o.length<390;i+=8)d(N[i]);if(N.length)d(N[N.length-1]);return o.join(',')}
export function rozpakuj(s){if(typeof s!=='string'||s.length>4000)return null;const a=s.split(',').map(Number);if(a.length<6||a.length%3||a.length>400||!a.every(Number.isFinite))return null;const N=[],p=[0,0,0];for(let i=0;i<a.length;i+=3){for(let k=0;k<3;k++)p[k]+=a[i+k];if(Math.abs(p[0])>6000||p[1]<-2000||p[1]>40000||Math.abs(p[2])>9000)return null;N.push([p[0]/100,p[1]/100,p[2]/100])}return N}
// dane od innych graczy zawsze przechodza przez to sito
const gracz=(id,v)=>({id,n:nick(v.n)||'Gracz',k:{k:hex(v.k?.k,'#ff4a12'),r:hex(v.k?.r,'#ff4a12'),s:hex(v.k?.s,'#f4ead2'),g:int(v.k?.g,0,30)},run:int(v.run,0,1e6),h:int(v.h,0,20),r:int(v.r,0,20),w:Array.isArray(v.w)?v.w.slice(0,8).map(x=>int(x,1,20,10)):[],p:int(v.p,0,1e6),m:int(v.m,0,400),t:int(v.t,0,9e15),od:int(v.od,0,9e15),e:int(v.e,0,1e6),z:v.z&&typeof v.z==='object'?{nr:int(v.z.nr,0,1e6),h:int(v.z.h,0,20),run:int(v.z.run,0,1e6),d:String(v.z.d||''),kosz:!!v.z.kosz}:null});
export function stworz({zmiana,ileD}){
 let DB=null,lad=null,tryb='a',kod='',pokoj=null,gracze=[],ja=null,uns=[],bije=0,wys=0,wysT=0,gen=0,przes=0;
 let id='';try{id=localStorage.getItem('lot-uid')||''}catch{}if(!/^p[a-z0-9]{8,20}$/.test(id)){id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{localStorage.setItem('lot-uid',id)}catch{}}
  const baza=id;
 // drugi raz otwarta gra w tej samej przegladarce to osobny gracz
 try{const s=sessionStorage.getItem('lot-ses')||Math.random().toString(36).slice(2,5);sessionStorage.setItem('lot-ses',s);id+=s}catch{}
 const wlacz=()=>lad||=(async()=>{await ld(SDK+'firebase-app-compat.js');await ld(SDK+'firebase-firestore-compat.js');const a=window.firebase.initializeApp(CFG,'povlf');DB=a.firestore();return true})().catch(e=>{lad=null;throw e});
 const P=k=>tryb==='a'?DB.collection('pokoje').doc('pv-'+k):DB.collection('kariera').doc('pk-pv-'+k);
 const G=(k,i)=>tryb==='a'?P(k).collection('g').doc(i):DB.collection('kariera').doc(`pk-pv-${k}-${i}`);
 const Gq=k=>tryb==='a'?P(k).collection('g'):DB.collection('kariera').where('room','==','pv-'+k);
 const dod=(k,o)=>tryb==='a'?o:{...o,room:'pv-'+k,kind:'pvp'};
 // gdy reguly bazy nie dopuszczaja kolekcji "pokoje", przechodzimy na zapasowa, tak jak w grze 2D
 const proba=async f=>{try{return await czas(f())}catch(e){if(tryb==='a'&&perm(e)){tryb='b';return czas(f())}throw e}};
 const teraz=()=>Date.now();
 const sito=d=>d&&d.gra===GRA?{host:String(d.host||''),st:d.st==='gra'?'gra':'czeka',run:int(d.run,0,1e6),dolki:Array.isArray(d.dolki)?d.dolki.slice(0,8).map(x=>int(x,0,ileD-1)):[],ile:d.ile===8?8:3,otw:!!d.otw,at:int(d.at,0,9e15),os:int(d.os,0,9)}:null;
 const aktywny=g=>g.id===id||teraz()-g.t-przes<ZYJE;
 const zywi=()=>gracze.filter(aktywny).sort((a,b)=>a.od-b.od||(a.id<b.id?-1:1));
 // dwoch graczy w tym samym kolorze: pozniejszy dostaje pierwszy wolny
 const PAL=['#ff4a12','#1fb5c9','#f2c52b','#ff5fa8','#12a05c','#8b35d6','#f4ead2'],kolory=L=>{const u=new Set();return L.map(g=>{const k=g.k.k.toLowerCase();if(!u.has(k)){u.add(k);return g}const n=PAL.find(c=>!u.has(c))||k;u.add(n);return{...g,k:{...g.k,k:n,r:n}}})};
 const host=()=>{const z=zywi();return z.find(g=>g.id===pokoj?.host)?.id||z[0]?.id||id};
 function puls(){clearInterval(bije);bije=setInterval(()=>{if(!kod)return;wyslij({},true);if(host()===id&&pokoj){const o={at:teraz(),host:id,os:zywi().length};P(kod).set(o,{merge:true}).catch(()=>{})}},25e3)}
 // zapis najwyzej co 0,7 s; ostatni stan zawsze dochodzi
 function wyslij(o,juz){if(!ja||!kod)return;Object.assign(ja,o);const f=()=>{wysT=0;wys=teraz();if(!kod||!ja)return;ja.t=teraz();G(kod,id).set(dod(kod,{...ja})).catch(e=>console.warn('online: zapis',e?.code||e))};if(wysT)return;const d=700-(teraz()-wys);if(juz||d<=0)f();else wysT=setTimeout(f,d)}
 function sluchaj(){const g=++gen,k=kod;let raz=false;
  uns.push(P(k).onSnapshot(s=>{if(g!==gen)return;const n=s.exists?sito(s.data()):null;if(!n){if(raz){wyjdz(true);zmiana('zamkniety')}return}raz=true;pokoj=n;zmiana('pokoj')},e=>g===gen&&zmiana('blad',e)));
  uns.push(Gq(k).onSnapshot(q=>{if(g!==gen)return;const L=[];q.forEach(d=>{const v=d.data();if(tryb==='b'&&v.kind!=='pvp')return;const i=tryb==='a'?d.id:d.id.slice(`pk-pv-${k}-`.length);if(i!==id)L.push(gracz(i,v))});
    // zegary telefonow roznia sie: jesli czyjs znak zycia jest z przyszlosci, nic sie nie psuje; opozniony zegar koryguje przes
    for(const x of L){const st=gracze.find(y=>y.id===x.id);if(!st||st.t!==x.t){x.wid=teraz()}else x.wid=st.wid;x.t=x.wid}
    if(ja)L.push({...gracz(id,ja),t:teraz(),ja:true});gracze=L.slice(0,12);zmiana('gracze')},e=>g===gen&&zmiana('blad',e)));puls()}
 const nowyJa=(g,r)=>ja={n:nick(g.n)||'Gracz',k:g.k,run:r,h:0,r:0,w:[],p:0,m:0,t:teraz(),od:teraz(),e:0,z:null};
 async function zaloz(g,otw){await wlacz();await wyjdz();for(let i=0;i<6;i++){const k=Array.from({length:4},()=>LIT[Math.random()*LIT.length|0]).join('');const s=await proba(()=>P(k).get());if(s.exists&&teraz()-(+s.data().at||0)<36e5*6)continue;
   const d={gra:GRA,kod:k,host:id,st:'czeka',run:0,dolki:[],ile:3,otw:!!otw,at:teraz(),os:1};await proba(()=>P(k).set(dod(k,d).kind?{...d,kind:'pvroom'}:d));nowyJa(g,0);await proba(()=>G(k,id).set(dod(k,ja)));kod=k;pokoj=sito(d);gracze=[{...gracz(id,ja),ja:true}];sluchaj();return k}throw Error('kod')}
 async function dolacz(g,k){await wlacz();k=kodOk(k);if(!k)throw Error('zlykod');await wyjdz();let s=await proba(()=>P(k).get());if(!s.exists&&tryb==='a'){/* gospodarz mogl trafic na kolekcje zapasowa */tryb='b';try{s=await czas(P(k).get())}catch{}if(!s.exists)tryb='a'}
  const d=s.exists?sito(s.data()):null;if(!d||teraz()-d.at>36e5*3)throw Error('brak');const q=await czas(Gq(k).get());let n=0;q.forEach(x=>{const v=x.data();if((tryb==='a'||v.kind==='pvp')&&teraz()-(+v.t||0)<ZYJE*2)n++});if(n>=MAXG)throw Error('pelny');
  nowyJa(g,0);await czas(G(k,id).set(dod(k,ja)));kod=k;pokoj=d;gracze=[{...gracz(id,ja),ja:true}];sluchaj();return k}
 // szybki mecz: pierwszy wolny, zywy pokoj publiczny; jak nie ma, zakladamy swoj i czekamy
 async function szybki(g){await wlacz();let L=[];try{const q=await proba(()=>(tryb==='a'?DB.collection('pokoje').where('gra','==',GRA):DB.collection('kariera').where('gra','==',GRA)).limit(60).get());q.forEach(d=>L.push(d))}catch(e){if(!perm(e))throw e}
  const wolne=[];for(const d of L){const v=d.data(),s=sito(v),k=kodOk(v.kod);if(!s||!k)continue;if(teraz()-s.at>36e5*12){sprzataj(k);continue}if(s.otw&&s.st==='czeka'&&teraz()-s.at<6e4&&s.os<MAXG&&s.host!==id)wolne.push([s.at,k])}
  wolne.sort((a,b)=>b[0]-a[0]);for(const[,k]of wolne.slice(0,3))try{return await dolacz(g,k)}catch{}return zaloz(g,true)}
 async function sprzataj(k){try{const q=await Gq(k).get();q.forEach(d=>d.ref?.delete?.().catch(()=>{}));await P(k).delete()}catch{}}
 async function wyjdz(cicho){const k=kod,bylH=k&&host()===id,z=zywi().filter(g=>g.id!==id);gen++;for(const u of uns)try{u()}catch{}uns=[];clearInterval(bije);clearTimeout(wysT);wysT=0;kod='';ja=null;pokoj=null;gracze=[];if(!k||!DB||cicho)return;try{await czas(G(k,id).delete(),4e3);if(!z.length)await P(k).delete();else if(bylH)await P(k).set({host:z[0].id,os:z.length,at:teraz()},{merge:true})}catch{}}
 addEventListener('pagehide',()=>{if(kod&&DB)try{G(kod,id).delete().catch(()=>{});if(zywi().length<2)P(kod).delete().catch(()=>{})}catch{}});
 // powrot z tla: od razu znak zycia i nowy nasluch, gdy strona wracala z pamieci przegladarki
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&kod)wyslij({},true)});
 // rekordy: jeden dokument na gracza i dolek
 const R=(d,i)=>tryb==='a'?DB.collection('pokoje').doc(`pvr-${d}-${i}`):DB.collection('kariera').doc(`pk-pvr-${d}-${i}`);
 const rekord=(d,o)=>proba(()=>R(d,baza).set({rek:'povlf-'+d,u:baza,n:nick(o.n),p:o.p,r:o.r,at:teraz()}));
 const top=async d=>{const q=await proba(()=>DB.collection(tryb==='a'?'pokoje':'kariera').where('rek','==','povlf-'+d).limit(300).get()),L=[];q.forEach(x=>{const v=x.data();L.push({n:nick(v.n)||'Gracz',p:int(v.p,0,d==='runda'?8e5:1e5),r:int(v.r,0,99),at:int(v.at,0,9e15),ja:v.u===baza})});return L.filter(x=>x.p).sort((a,b)=>b.p-a.p||a.r-b.r||a.at-b.at)};
 return{rekord,top,get id(){return id},get kod(){return kod},get pokoj(){return pokoj},get ja(){return ja},get gracze(){return kolory(zywi())},host,jestHost:()=>host()===id,wlacz,zaloz,dolacz,szybki,wyjdz,wyslij,
  pokojUst(o){if(!kod||!pokoj)return Promise.resolve();Object.assign(pokoj,o);return P(kod).set({...o,at:teraz(),host:id,os:zywi().length},{merge:true})}}}

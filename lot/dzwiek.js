// Nagrania z biblioteki ElevenLabs (paczka "Disc Golf") z folderu audio/.
let A,master,fil=null,wiaG=null,wiaO=0,muted=false,szum=null,stanM=null;
try{muted=localStorage.getItem('lot-mute')==='1'}catch{}
export const isMuted=()=>muted;
export function mute(v){muted=v;try{localStorage.setItem('lot-mute',v?'1':'0')}catch{}if(master)master.gain.setTargetAtTime(v?0:.9,A.currentTime,.03)}
// nazwa: [pliki, glosnosc]
const S={k_kombo:[['lektor_kombo'],1.15],k_birdie:[['lektor_birdie'],1.15],k_rekord:[['lektor_rekord'],1.15],k_lot:[['lektor_lot'],1.15],k_wieje:[['lektor_wieje'],1.15],k_spokojnie:[['lektor_spokojnie'],1.15],k_obrecz:[['lektor_obrecz'],1.15],k_ktodrzewo:[['lektor_ktodrzewo'],1.15],k_bywa:[['lektor_bywa'],1.15],k_zakopal:[['lektor_zakopal'],1.15],poryw:[['poryw_1','poryw_2'],.6],powiew:[['powiew_1','powiew_2'],.5],dzieciol:[['dzieciol_1'],.4],kukulka:[['kukulka_1'],.35],serce:[['serce_1'],.8],zwolnij:[['zwolnij_1'],.45],k_najs:[['lektor_najs'],1.15],k_leci:[['lektor_leci'],1.15],k_niedowody:[['lektor_niedowody'],1.15],k_drzewo:[['lektor_drzewo'],1.15],k_plywa:[['lektor_plywa'],1.15],k_as:[['lektor_as'],1.15],k_siedzi:[['lektor_siedzi'],1.15],k_blisko:[['lektor_blisko'],1.15],snap:[['wyrzut_snap_1','wyrzut_snap_2','wyrzut_snap_3','wyrzut_snap_4','wyrzut_snap_5','wyrzut_snap_6'],.60],lot:[['lot_1','lot_3'],.5],lancuchy:[['kosz_trafienie_1','kosz_trafienie_2','kosz_trafienie_4'],1.05],lekko:[['kosz_trafienie_3'],.9],obrecz:[['obrecz_3','obrecz_4'],.62],tacka:[['tacka_1','tacka_2','tacka_3','tacka_4','tacka_5'],.55],dzwon:[['dzwon_1'],.28],pien:[['drzewo_pien_1','drzewo_pien_2','drzewo_pien_3','drzewo_pien_4'],.95],liscie:[['drzewo_liscie_1','drzewo_liscie_2','drzewo_liscie_3'],.62],trawa:[['ladowanie_trawa_1','ladowanie_trawa_2','ladowanie_trawa_3','ladowanie_trawa_4'],.55],woda:[['woda_plusk_1','woda_plusk_2','woda_plusk_3'],.7],brawa:[['brawa_3','brawa_4'],.40],dzingiel:[['dzingiel_wygrana_1'],.42],klik:[['klik_menu_1'],.35],ptaki:[['ptaki_1','ptaki_2'],.62],sarna:[['sarna_1'],.75],sowa:[['sowa_1'],.34],powt:[['powtorka_1'],.5]};
// limit jednoczesnych glosow na efekt; najstarszy glos ustepuje nowemu
const LIMIT={snap:2,lot:2,lancuchy:2,lekko:2,obrecz:2,tacka:2,dzwon:2,pien:3,liscie:2,trawa:2,woda:2,brawa:2,dzingiel:1,klik:2,ptaki:3,sarna:1,sowa:1,powt:1,poryw:2,powiew:1,dzieciol:1,kukulka:1,serce:1,zwolnij:1},glosy={};
const surowe={},B={},ost={};
const pobierz=f=>surowe[f]||=fetch(`audio/${f}.mp3`).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}).catch(()=>null);
// najpierw krotkie efekty, potem dlugie petle
export async function wczytaj(){const kr=Object.values(S).flatMap(a=>a[0]);await Promise.all(kr.map(pobierz));pobierz('las');pobierz('melodia_menu')}
async function dekoduj(f){const a=await pobierz(f);if(!a||B[f])return;try{B[f]=await A.decodeAudioData(a.slice(0))}catch{}}
// petla bez przerwy: koniec nagrania przenika sie z poczatkiem
function bezSzwu(b,sek){const sr=b.sampleRate,tr=Math.round(.05*sr),n=b.length-2*tr,x=Math.round(sek*sr),o=A.createBuffer(b.numberOfChannels,n-x,sr);for(let k=0;k<b.numberOfChannels;k++){const s=b.getChannelData(k),d=o.getChannelData(k);for(let i=0;i<n-x;i++)d[i]=s[tr+i];for(let i=0;i<x;i++){const u=i/x*Math.PI/2;d[i]=s[tr+i]*Math.sin(u)+s[tr+n-x+i]*Math.cos(u)}}return o}
const petle={};
async function petla(n,f,sek){await dekoduj(f);if(!B[f])return;const s=A.createBufferSource(),g=A.createGain();s.buffer=bezSzwu(B[f],sek);s.loop=true;g.gain.value=0;s.connect(g).connect(master);s.start();petle[n]=g;stanM=null}
let ruszyl=false;
export function init(){if(ruszyl){if(A?.state==='suspended'&&!document.hidden)A.resume();return}ruszyl=true;
 try{A=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
 master=A.createGain();master.gain.value=muted?0:.9;const lim=A.createDynamicsCompressor();lim.threshold.value=-8;lim.ratio.value=5;lim.attack.value=.003;lim.release.value=.18;fil=A.createBiquadFilter();fil.type='lowpass';fil.frequency.value=20000;fil.Q.value=.4;master.connect(fil).connect(lim).connect(A.destination);A.resume();
 Object.values(S).flatMap(a=>a[0]).forEach(dekoduj);petla('las','las',1);petla('muzyka','melodia_menu',1.5);
 document.addEventListener('visibilitychange',()=>{document.hidden?A.suspend():A.resume()})}
function graj(n,g=1,{r=1,p=0,po=0,plik=null}={}){if(!A||A.state!=='running')return null;const[l,v]=S[n];let k=l.filter(f=>B[f]&&(!plik||f===plik));if(!k.length)return null;if(k.length>1)k=k.filter(f=>f!==ost[n]);const f=k[Math.random()*k.length|0];ost[n]=f;
 const s=A.createBufferSource(),q=A.createGain();s.buffer=B[f];s.playbackRate.value=r*(.965+Math.random()*.07);q.gain.value=g*v;let w=s.connect(q);if(A.createStereoPanner){const t=A.createStereoPanner();t.pan.value=p;w=w.connect(t)}w.connect(master);s.start(A.currentTime+po);
 const G=glosy[n]||=[],o={s,q};G.push(o);s.onended=()=>{const i=G.indexOf(o);if(i>=0)G.splice(i,1)};
 while(G.length>(LIMIT[n]||3)){const x=G.shift(),t=A.currentTime;x.q.gain.setTargetAtTime(0,t,.012);x.s.stop(t+.06)}
 return o}
export function wyrzut(moc){graj('snap',.45+.6*moc);graj('lot',.5+.7*moc,{po:.05})}
// szum lecacego dysku: nakladajace sie fragmenty nagrania lotu, glosniejsze i wyzsze przy wiekszej predkosci
let nast=0;
export function speed(v){if(!A||A.state!=='running')return;if(v<3){nast=0;return}const t=A.currentTime;if(!nast)nast=t+.45;if(t<nast)return;const b=B.lot_1||B.lot_3;if(!b){nast=t+.3;return}const s=A.createBufferSource(),g=A.createGain(),k=Math.min(1.2,v/17);s.buffer=Math.random()<.5&&B.lot_3?B.lot_3:b;s.playbackRate.value=.62+.38*k;const d=s.buffer.duration/s.playbackRate.value,G=.32*k*k+.03;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(G,t+d*.45);g.gain.linearRampToValueAtTime(0,t+d*.98);s.connect(g).connect(master);s.start(t);nast=t+d*.42}
export const thud=(g=1,p=0)=>graj('pien',Math.min(1,.25+.8*g),{p});
export const rustle=()=>graj('liscie',1);
// podmuch, ktory spycha dysk w czasie puttu; k < 0 z prawej strony
export const podmuch=(k,g=1)=>graj(g>1.2?'poryw':'lot',g>1.2?1:Math.min(1.3,.35+.6*g),{r:g>1.2?1:.9-.15*g,p:k>0?-.6:.6});
export const szelest=()=>graj('liscie',.4);
export const trawa=(g=1)=>graj('trawa',Math.min(1,g));
export const splash=(g=1)=>graj('woda',g);
export const chains=()=>graj('lancuchy',1);
export const lekko=()=>graj('lekko',.8);
export const obrecz=()=>{graj('obrecz',1);graj('dzwon',1,{po:.04})};
// dysk spada na dno kosza, gra wola to ok. 0,45 s po chains()
export const tacka=(g=1)=>graj('tacka',Math.min(1.2,g));
// kazdy stopien kombo gra wyzej
export const kombo=n=>graj('dzwon',.22+.05*n,{r:.80+.14*n});
// noc: trzask ognia i swierszcze skladane z szumu i tonow, bez nagran
let nocG=null,nocO=0;
function petlaZ(sek,f){const sr=A.sampleRate,b=A.createBuffer(1,sek*sr|0,sr);f(b.getChannelData(0),sr);const s=A.createBufferSource();s.buffer=b;s.loop=true;return s}
export function noc(on){if(on===nocO&&(!on||nocG))return;if(on&&(!A||A.state!=='running'))return;nocO=on;if(on&&!nocG){nocG=A.createGain();nocG.gain.value=0;nocG.connect(master);
  const o=petlaZ(7.3,(d,sr)=>{let v=0;for(let i=0;i<d.length;i++){v=v*.985+(Math.random()*2-1)*.05;d[i]=v*.55*(1+.4*Math.sin(i/sr*2*Math.PI*3/7.3))}for(let k=0;k<95;k++){let p=Math.random()*d.length|0;const g=.12+.75*Math.random()**4,l=sr*(.002+.010*Math.random())|0;for(let j=0;j<l;j++)d[(p+j)%d.length]+=(Math.random()*2-1)*g*Math.exp(-j/l*5)}});const g1=A.createGain();g1.gain.value=.34;o.connect(g1).connect(nocG);o.start();
  const c=petlaZ(6.1,(d,sr)=>{for(const[f,p,r]of[[4300,0,.62],[4720,.27,.83]])for(let t0=p;t0<5.7;t0+=r)for(let k=0;k<3;k++){const a=(t0+k*.045)*sr|0,l=.026*sr|0;for(let j=0;j<l;j++)d[a+j]+=Math.sin(j/sr*f*6.2832)*Math.sin(j/l*Math.PI)**2*.16}});const g2=A.createGain();g2.gain.value=.16;c.connect(g2).connect(nocG);c.start()}
 if(nocG){nocG.gain.setTargetAtTime(on?1:0,A.currentTime,.6)}szumLasu()}
// staly szum lasu jest tylko cichym tlem; las slychac glownie w pojedynczych powiewach i glosach ptakow
function szumLasu(){petle.las?.gain.setTargetAtTime(wiaO?.02:nocO?.05:.17,A.currentTime,.8)}
let doP=5,doG=14;
export function tlo(dt,gra,dzien){if(!gra||!A||A.state!=='running')return;if((doP-=dt)<0){doP=9+Math.random()*13;graj('powiew',.5+.5*Math.random(),{p:Math.random()*1.4-.7,r:.85+.25*Math.random()})}if(dzien&&(doG-=dt)<0){doG=22+Math.random()*26;graj(Math.random()<.5?'dzieciol':'kukulka',.6+.4*Math.random(),{p:Math.random()*1.6-.8,r:1})}}
export const zwolnij=()=>graj('zwolnij',1);
export const serce=g=>graj('serce',g,{r:1});
export const klik=()=>graj('klik',1);
// brawa za par, dzingiel za birdie i lepiej
export function win(d){if(d<=0)graj('brawa',d<0?1:.7,{po:.55});if(d<0)graj('dzingiel',1,{po:1.9})}
// as: gra wola ZAMIAST win(). Drugi brzek lancuchow, obie grupy braw naraz, dzingiel wczesniej i glosniej
export function as(){graj('lancuchy',.5,{po:.95});graj('brawa',1.25,{po:.6,plik:'brawa_3'});graj('brawa',1.15,{po:.85,plik:'brawa_4'});graj('dzingiel',1.3,{po:1.5})}
export function menu(m,muz=1){const k=m+'/'+muz;if(!A||k===stanM)return;stanM=k;const t=A.currentTime;petle.muzyka?.gain.setTargetAtTime(m&&muz?.24:0,t,m?1.4:.35);szumLasu()}
export const info=()=>({stan:A?.state,efekty:Object.keys(B).length,petle:Object.keys(petle),glosy:Object.fromEntries(Object.entries(glosy).map(([k,v])=>[k,v.length]))});

// zwierzeta: g = glosnosc z odleglosci, p = strona (-1 lewa, 1 prawa)
export const ptaki=(g,p)=>graj('ptaki',g,{p});
export const sarna=(g,p)=>graj('sarna',g,{p});
export const sowa=(g,p)=>graj('sowa',g,{p});
export const przejscie=()=>graj('powt',1);
export const brzek=()=>graj('lancuchy',.7);
export const trzask=m=>graj('snap',.4+.4*m);
// --- zima: wszystko skladane z szumu i tonow, bez nagran
const bufy={};function szumB(n,sek,f){if(bufy[n])return bufy[n];const sr=A.sampleRate,b=A.createBuffer(1,sek*sr|0,sr);f(b.getChannelData(0),sr);return bufy[n]=b}
function zagraj(b,g,r=1,po=0){const s=A.createBufferSource(),q=A.createGain();s.buffer=b;s.playbackRate.value=r;q.gain.value=g;s.connect(q).connect(master);s.start(A.currentTime+po)}
const gra=()=>A&&A.state==='running';
// chrupniecie: gesto pekajace krysztalki na miekkim, niskim tapnieciu
export function snieg(g=1){if(!gra())return;const b=szumB('s'+(Math.random()*3|0),.42,(d,sr)=>{let v=0,w=0;for(let i=0;i<d.length;i++){const t=i/sr,x=Math.random()*2-1;v+=(x-v)*.09;w+=(x-w)*.45;d[i]=v*1.5*Math.exp(-t*13)*Math.min(1,t*260)+(w-v)*.16*Math.exp(-t*8)}for(let k=0;k<170;k++){const t=Math.random()**1.6*.33,p=t*sr|0,l=sr*(.0008+.0035*Math.random())|0,a=(.10+.34*Math.random()**2)*Math.exp(-t*5);let y=0;for(let j=0;j<l&&p+j<d.length;j++){y+=((Math.random()*2-1)-y)*.6;d[p+j]+=y*a*(1-j/l)}}});zagraj(b,.55*Math.min(1.2,g),.82+.36*Math.random())}
// lod na jeziorze: suchy stuk i spiewny, opadajacy ton
export function lod(g=1){if(!gra())return;const b=szumB('l'+(Math.random()*2|0),1.5,(d,sr)=>{let f=0;const k=1+.2*Math.random();for(let i=0;i<d.length;i++){const t=i/sr;f+=6.2832/sr*(240*k+2300*Math.exp(-t*17)+700*Math.exp(-t*4));d[i]=Math.sin(f)*.30*Math.exp(-t*4.6)*Math.min(1,t*500)+(Math.random()*2-1)*.55*Math.exp(-t*150)+Math.sin(t*6.2832*910*k)*.22*Math.exp(-t*38)}});zagraj(b,.40*g,.9+.25*Math.random());zagraj(b,.10*g,.8,.16)}
// dlon przeciera snieg
export function przetrzyj(){if(!gra())return;const b=szumB('p',.5,(d,sr)=>{let v=0,w=0;for(let i=0;i<d.length;i++){const u=i/d.length,x=Math.random()*2-1;v+=(x-v)*(.16+.30*Math.sin(u*3.14));w+=(v-w)*.03;d[i]=(v-w)*Math.sin(u*3.14159)**1.3*(.75+.5*Math.random())}});zagraj(b,.62,.85+.3*Math.random())}
export function stlum(v){if(fil)fil.frequency.setTargetAtTime(20000*Math.pow(.017,v),A.currentTime,.05)}
export function wiatr(on){if(on===wiaO&&(!on||wiaG))return;if(on&&!gra())return;wiaO=on;if(on&&!wiaG){wiaG=A.createGain();wiaG.gain.value=0;wiaG.connect(master);const o=petlaZ(9.7,(d,sr)=>{let a=0,b=0,c=0;const n=d.length;for(let i=0;i<n;i++){const u=i/n*6.28318,p=.5+.28*Math.sin(u)+.22*Math.sin(u*3+1),k=.012+.030*p,x=Math.random()*2-1;a+=(x-a)*k;b+=(a-b)*k;c+=(b-c)*.0016;d[i]=(b-c)*(1.6+3.4*p)}const m=sr*.25|0;for(let i=0;i<m;i++){const u=i/m;d[i]*=u;d[n-1-i]*=u}});const g=A.createGain();g.gain.value=1.1;o.connect(g).connect(wiaG);o.start()}if(wiaG){wiaG.gain.setTargetAtTime(on?1:0,A.currentTime,.8);szumLasu()}}
// kumpel, ktory komentuje rzuty: jedna kwestia naraz, nowa ucina poprzednia
let kwT=null,kwO=null;
export function cicho(){clearTimeout(kwT);kwT=null;if(kwO&&A){try{kwO.q.gain.setTargetAtTime(0,A.currentTime,.03);kwO.s.stop(A.currentTime+.15)}catch{}}kwO=null}
export function powiedz(n,po=0){cicho();kwT=setTimeout(()=>{kwT=null;kwO=graj('k_'+n,1)},po*1000)}

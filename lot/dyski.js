// Wyglad dyskow gracza: kolor, rant, nadruk, grafika i napis. Zapis w przegladarce.
export const KOLORY=['#ff4a12','#e3122b','#ff5fa8','#8b35d6','#2f4bd8','#1fb5c9','#12a05c','#9bd61e','#f2c52b','#f4ead2','#8c9298','#15171a'];
const g=Math.PI*2,pt=(r,a)=>[50+Math.cos(a)*r,50+Math.sin(a)*r];
const wiel=(x,P)=>{x.moveTo(...P[0]);for(const p of P.slice(1))x.lineTo(...p);x.closePath()},kolo=(x,a,b,r)=>{x.moveTo(a+r,b);x.arc(a,b,r,0,g)};
// kazda grafika rysowana w polu 100 x 100, wypelniana regula parzystosci (nakladajace sie ksztalty wycinaja dziury)
export const GRAF=[
 ['Wir',x=>{for(let k=0;k<3;k++){const a0=k*g/3,A=[],B=[];for(let i=0;i<=24;i++){const r=13+i*1.42,s=a0+i*.062;A.push(pt(r,s));B.push(pt(r,s+.95))}wiel(x,A.concat(B.reverse()))}}],
 ['Gwiazda',x=>{const P=[];for(let i=0;i<10;i++)P.push(pt(i%2?19:47,-g/4+i*g/10));wiel(x,P)}],
 ['Słońce',x=>{kolo(x,50,50,20);for(let i=0;i<12;i++){const a=i*g/12;wiel(x,[pt(26,a-.13),pt(i%2?38:46,a),pt(26,a+.13)])}}],
 ['Błyskawica',x=>wiel(x,[[60,3],[22,55],[46,55],[36,97],[79,40],[54,40]])],
 ['Góry',x=>{wiel(x,[[4,78],[36,24],[52,51],[62,36],[96,78]]);wiel(x,[[36,33],[27,49],[33,45],[38,51],[43,45]]);kolo(x,78,22,8)}],
 ['Drzewo',x=>{wiel(x,[[50,3],[69,30],[60,30],[78,55],[66,55],[86,82],[55,82],[55,97],[45,97],[45,82],[14,82],[34,55],[22,55],[40,30],[31,30]])}],
 ['Kosz',x=>{x.rect(26,10,48,8);for(let i=0;i<5;i++){const a=29+i*10.5,b=44+i*3;wiel(x,[[a-1.6,20],[a+1.6,20],[b+1.4,52],[b-1.4,52]])}x.rect(47.5,53.5,5,2);wiel(x,[[18,56],[82,56],[76,74],[24,74]]);for(let i=0;i<6;i++)x.rect(28+i*8,60,4.4,10);x.rect(47,75.5,6,21)}],
 ['Kot',x=>{x.moveTo(14,12);x.lineTo(36,25);x.quadraticCurveTo(50,21,64,25);x.lineTo(86,12);x.lineTo(86,52);x.bezierCurveTo(86,78,68,90,50,90);x.bezierCurveTo(32,90,14,78,14,52);x.closePath();for(const s of[-1,1]){x.moveTo(50+s*28,50);x.quadraticCurveTo(50+s*18,38,50+s*9,54);x.quadraticCurveTo(50+s*20,61,50+s*28,50)}wiel(x,[[45,65],[55,65],[50,71]]);for(const s of[-1,1])for(const d of[0,7])wiel(x,[[50+s*14,68+d],[50+s*33,64+d*1.5],[50+s*33,66+d*1.5],[50+s*14,70+d]])}],
 ['Osa',x=>{kolo(x,50,19,11);wiel(x,[[42,9],[33,2],[31,4],[40,12]]);wiel(x,[[58,9],[67,2],[69,4],[60,12]]);x.moveTo(62,41);x.ellipse(50,41,12,10,0,0,g);for(const s of[-1,1]){x.moveTo(50+s*13,38);x.bezierCurveTo(50+s*30,14,50+s*50,20,50+s*47,33);x.bezierCurveTo(50+s*44,43,50+s*26,45,50+s*13,42);x.closePath();x.moveTo(50+s*13,46);x.bezierCurveTo(50+s*28,46,50+s*40,54,50+s*34,61);x.bezierCurveTo(50+s*28,65,50+s*18,56,50+s*12,49);x.closePath()}wiel(x,[[36,54],[64,54],[66,61],[34,61]]);wiel(x,[[34,64],[66,64],[64,72],[36,72]]);wiel(x,[[38,75],[62,75],[57,83],[43,83]]);wiel(x,[[45,86],[55,86],[50,98]])}],
 ['Fala',x=>{for(let k=0;k<3;k++){const y=24+k*22,A=[],B=[];for(let i=0;i<=40;i++){const u=i/40,X=6+u*88,Y=y+Math.sin(u*g*2+k*.8)*8,w=5.5*Math.sin(Math.PI*Math.min(1,Math.max(0,u*1.04-.02)))**.4+.4;A.push([X,Y-w]);B.push([X,Y+w])}wiel(x,A.concat(B.reverse()))}}],
 ['Czaszka',x=>{x.moveTo(50,8);x.bezierCurveTo(78,8,90,28,88,46);x.bezierCurveTo(87,60,78,64,73,68);x.lineTo(72,88);x.lineTo(28,88);x.lineTo(27,68);x.bezierCurveTo(22,64,13,60,12,46);x.bezierCurveTo(10,28,22,8,50,8);x.closePath();for(const s of[-1,1]){x.moveTo(50+s*18+11,46);x.ellipse(50+s*18,46,11,12,0,0,g)}wiel(x,[[50,56],[56,68],[44,68]]);for(const a of[40,49,58])x.rect(a,77,2.6,11)}],
 ['Bez grafiki',()=>{}]];
// Przekroje jak w prawdziwych dyskach do discgolfa (promien, wysokosc): plaska plyta, ramie, szeroki rant, krawedz, spod rantu, scianka, spod plyty
const PROF=[
 [[0,.0185],[.03,.0184],[.055,.0179],[.070,.0170],[.0775,.0157],[.0795,.0146],[.087,.0110],[.094,.0075],[.0988,.0049],[.1,.0040],[.0991,.0032],[.094,.0017],[.087,.0003],[.0815,0],[.0797,.0006],[.0790,.0030],[.0787,.0100],[.0765,.0136],[.055,.0156],[0,.0164]],
 [[0,.0185],[.045,.0183],[.066,.0175],[.078,.0159],[.0875,.0126],[.0948,.0083],[.0990,.0052],[.1,.0042],[.0992,.0031],[.0955,.0012],[.0905,0],[.0884,.0005],[.0876,.0030],[.0872,.0112],[.0848,.0142],[.055,.0159],[0,.0165]],
 [[0,.0185],[.058,.0184],[.077,.0177],[.0868,.0158],[.0935,.0122],[.0978,.0080],[.0997,.0050],[.1,.0038],[.0996,.0024],[.0978,.0006],[.0945,0],[.0918,.0004],[.0908,.0026],[.0904,.0120],[.0878,.0149],[.058,.0162],[0,.0167]]];
export const RANT0=[.0785,.0862,.0880];                      // gdzie zaczyna sie rant (drugi kolor)
export const NAPR=[.0800,.0712,.0725];                       // wewnetrzny promien napisu
export const LOT=[['11','5','-1','2'],['5','5','0','1'],['2','3','0','1']]; // cyfry lotu: predkosc, niesienie, skret, koniec
export function bryla(T,i){const P=PROF[i],s=new T.CatmullRomCurve3(P.map(([r,y])=>new T.Vector3(r,y,0)),false,'centripetal'),n=(P.length-1)*5,q=[];for(let k=n;k>=0;k--){const v=s.getPoint(k/n);q.push(new T.Vector2(k===0||k===n?0:Math.max(0,v.x),v.y))}return new T.LatheGeometry(q,112)}
// ksztalt grafiki jako sciezka SVG (pole 100 x 100), do logo w menu
export function sciezka(i){let d='';const f=v=>Math.round(v*10)/10,o=(c,...a)=>{d+=c+a.map(f).join(' ')},el=(x,y,a,b)=>{d+=`M${f(x+a)} ${f(y)}A${f(a)} ${f(b)} 0 1 1 ${f(x-a)} ${f(y)}A${f(a)} ${f(b)} 0 1 1 ${f(x+a)} ${f(y)}Z`};GRAF[i][1]({moveTo:(...a)=>o('M',...a),lineTo:(...a)=>o('L',...a),quadraticCurveTo:(...a)=>o('Q',...a),bezierCurveTo:(...a)=>o('C',...a),closePath(){d+='Z'},rect(x,y,w,h){d+=`M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}Z`},arc:(x,y,r)=>el(x,y,r,r),ellipse:(x,y,a,b)=>el(x,y,a,b)});return d}
export const NAPIS='DISC POVLF',MAXN=16;
const START=()=>({n:NAPIS,d:[{k:'#ff4a12',r:'#ff4a12',s:'#f4ead2',g:0},{k:'#1fb5c9',r:'#1fb5c9',s:'#f4ead2',g:0},{k:'#f2c52b',r:'#f2c52b',s:'#f4ead2',g:0}]});
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export const czysty=t=>String(t).replace(/[\u0000-\u001f\u007f]/g,'').slice(0,MAXN);
export let wyg=START();
try{const a=JSON.parse(localStorage.getItem('lot-dyski')||'null');if(a&&Array.isArray(a.d)&&a.d.length===3&&a.d.every(q=>q&&hex(q.k)&&hex(q.r)&&hex(q.s)&&Number.isInteger(q.g)&&GRAF[q.g]))wyg={n:typeof a.n==='string'?czysty(a.n):NAPIS,d:a.d.map(({k,r,s,g})=>({k,r,s,g}))}}catch{}
export const zapisz=()=>{try{localStorage.setItem('lot-dyski',JSON.stringify(wyg))}catch{}};
export function odNowa(){wyg=START();zapisz()}
export function rysuj(x,i,w,m=0){x.save();x.translate(w*m,w*m);x.scale(w*(1-2*m)/100,w*(1-2*m)/100);x.beginPath();GRAF[i][1](x);x.fill('evenodd');x.restore()}
// plotno nadruku: bialy ksztalt na czarnym tle, zmieniany bez tworzenia nowych tekstur
export function plotnoG(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');return{c,maluj(i){x.fillStyle='#000';x.fillRect(0,0,512,512);x.fillStyle='#fff';rysuj(x,i,512,.10)}}}

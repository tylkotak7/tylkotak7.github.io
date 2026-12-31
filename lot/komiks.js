// Wyglad menu: strona komiksu wydrukowana w kolorach dysku gracza. Tu powstaja barwy, tlo z nadrukiem i male rysunki.
import{GRAF,sciezka}from'./dyski.js';
export const TUSZ='#14201c',KREM='#f6ecd2';
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),lum=h=>{const[a,b,c]=rgb(h).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a+.7152*b+.0722*c},mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')},kon=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
// caly dysk z gory: rant, plyta i nadruk
export const dysk=(k,cl='')=>`<svg class="dk ${cl}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="${k.r}" stroke="${TUSZ}" stroke-width="6"/><circle cx="50" cy="50" r="36" fill="${k.k}" stroke="${TUSZ}" stroke-width="1.5" stroke-opacity=".35"/><g transform="translate(23 23) scale(.54)"><path d="${sciezka(GRAF[k.g]?k.g:0)}" fill="${k.s}" fill-rule="evenodd"/></g></svg>`;
// wybuch za napisem: nierowne promienie, zawsze ten sam ksztalt
export const wybuch=(()=>{let s=7;const l=()=>(s=(s*16807)%2147483647)/2147483647;const P=(r0,r1,n)=>{const o=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n+(l()-.5)*.10,r=i%2?r0*(.9+.2*l()):r1*(.78+.42*l());o.push(`${(200+Math.cos(a)*r*1.55).toFixed(0)},${(120+Math.sin(a)*r*.86).toFixed(0)}`)}return o.join(' ')};const p=P(84,122,15);return`<svg viewBox="-20 -20 440 280" aria-hidden="true"><polygon points="${p}" transform="translate(7 9)" fill="${TUSZ}"/><polygon points="${p}" fill="var(--wy,var(--d))" stroke="${TUSZ}" stroke-width="8" stroke-linejoin="miter" stroke-miterlimit="6"/></svg>`})();
let ost='';export function barwy(w){const s=JSON.stringify(w);if(s===ost)return;ost=s;const r=document.documentElement.style,jasny=kon(w.k,TUSZ)>kon(w.k,KREM)*1.15,cz=lum(w.k)<.03;
 // drugi kolor do wyroznien: nadruk, chyba ze zlewa sie z dyskiem lub papierem
 const ak=[w.k,w.r,w.s,'#ff4a12'].find(c=>kon(c,KREM)>2.1&&kon(c,TUSZ)>1.7)||'#ff4a12';
 r.setProperty('--d',w.k);r.setProperty('--dtx',jasny?TUSZ:KREM);r.setProperty('--ak',ak);r.setProperty('--atx',kon(ak,TUSZ)>kon(ak,KREM)?TUSZ:KREM);
 const cm=kon(w.k,TUSZ)<1.7,at=kon(ak,TUSZ)>kon(ak,KREM)?TUSZ:KREM;r.setProperty('--gl',cm?ak:TUSZ);r.setProperty('--gltx',cm?at:KREM);
 const cien=cz?mix(w.k,KREM,.13):mix(w.k,TUSZ,.20),kr=cz?mix(w.k,KREM,.09):mix(w.k,TUSZ,.13);
 r.setProperty('--nadr',url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="none" stroke="${cien}" stroke-width=".7"/><g transform="translate(11 11) scale(.78) rotate(-16 50 50)"><path d="${sciezka(GRAF[w.g]?w.g:0)||''}" fill="${cien}" fill-rule="evenodd"/></g></svg>`));
 // raster: kropki rosnace ku dolowi strony
 let k='';for(let y=0;y<30;y++)for(let x=0;x<=12;x++){const q=.4+y/29*4.3;k+=`<circle cx="${x*12+(y%2?6:0)}" cy="${y*10.4+5}" r="${q.toFixed(1)}"/>`}
 r.setProperty('--rast',url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 312" preserveAspectRatio="none"><g fill="${kr}">${k}</g></svg>`))}

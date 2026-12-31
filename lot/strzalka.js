// Strzałka do kosza. Wołaj co klatkę: strzalka(el,{x,y,z,w,h,od,widac[,aim]}).
// x,y = rzut punktu tuż nad koszem w px (za kamerą podaj surowy wynik rzutu, odwracamy go tutaj).
// aim (opcjonalnie): false = pasek mocy ukryty, wolno podejść do prawej krawędzi. Bez tego pola pas zostaje wolny.
export const CSS=`
#strz{position:fixed;left:0;top:0;width:0;height:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:content-box;pointer-events:none;opacity:0;transition:opacity .18s;contain:layout style}
#strz .o{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
#strz svg{position:absolute;left:-22px;top:-22px;width:44px;height:44px;overflow:visible;animation:strz 1.3s ease-in-out infinite}
@keyframes strz{0%,100%{transform:translateY(-3px)}50%{transform:translateY(3px)}}
.menu #strz{opacity:0!important}
@media(prefers-reduced-motion:reduce){#strz svg{animation:none}}
`;
// grot rysowany czubkiem w dół; środek obrotu = środek grotu
export const HTML=`<div id="strz" aria-hidden="true"><div class="o"><svg viewBox="-22 -22 44 44" fill="none" stroke-linejoin="round"><path d="M0 16L-15-12 0-5 15-12Z" stroke="#1b220a" stroke-opacity=".28" stroke-width="11"/><path d="M0 16L-15-12 0-5 15-12Z" fill="#ffd02e" stroke="#1b220a" stroke-width="5" paint-order="stroke"/></svg></div></div>`;

const P=19,GAP=7,stany=new WeakMap(),kl=(v,a,b)=>v<a?a:v>b?b:v;
function nowy(el){const s={o:el.firstElementChild,on:false,w:0,h:0,in:[0,0,0,0],px:0,py:0,a:0,t:0,tryb:'',zm:0,bok:1,poza:false,blisko:false};stany.set(el,s);return s}

export function strzalka(el,{x,y,z,w,h,od=50,widac,aim}){
  const s=stany.get(el)||nowy(el),t=performance.now();
  // przy ~0,5 m od kosza strzałka tylko by przeszkadzała
  const on=!!widac&&w>0&&h>0&&Number.isFinite(x+y)&&!(od<1.2);
  if(on!==s.on){el.style.opacity=on?1:0;if(on&&t-s.t>220)s.tryb='';s.on=on}
  if(!on)return;
  if(w!==s.w||h!==s.h){ // jedyny odczyt stylu: przy starcie i po obrocie telefonu
    const c=getComputedStyle(el);s.in=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].map(v=>parseFloat(v)||0);s.w=w;s.h=h;s.tryb=''}
  const poz=h<=480,[it,ir,ib,il]=s.in;
  const L=il+(poz?12:10)+P,T=it+(poz?84:112)+P,B=h-ib-(poz?112:108)-P,Rp=w-ir-72-P,Rk=w-ir-10-P;
  const mx=w/2,my=(T+B)/2;

  // 1. gdzie jest kosz: na ekranie czy poza (z progiem, żeby nie migało na granicy)
  const m=s.poza?14:-6,tyl=!(z>0);
  s.poza=tyl||x<m||x>w-m||y<m||y>h-m;
  let gx,gy,a,tryb;
  if(s.poza){
    let dx=tyl?w/2-x:x-w/2,dy=tyl?h/2-y:y-h/2;
    if(tyl){ // prosto za plecami kierunek jest nieokreślony: trzymamy ostatnią stronę
      if(Math.abs(dx)>40)s.bok=dx<0?-1:1;
      if(Math.abs(dx)<60)dx=60*s.bok;
      if(dy<0&&dy>-60)dy=0;
    }else s.bok=dx<0?-1:1;
    // promień ze środka wolnego pola do jego krawędzi
    const R=aim===false&&my>it+125+P?Rk:Rp;
    const k=Math.min(dx>0?(R-mx)/dx:dx<0?(L-mx)/dx:1e9,dy>0?(B-my)/dy:dy<0?(T-my)/dy:1e9);
    gx=mx+dx*k;gy=my+dy*k;
    if(R===Rk&&gx>Rp)gy=Math.max(gy,it+125+P); // pod przyciskami dźwięku i pauzy
    a=Math.atan2(dy,dx)-Math.PI/2;tryb='poza';
  }else{
    const ay=y-GAP-P,r=.36*h*(poz?1.1:.8)/Math.max(od,1);
    s.blisko=ay<T-(s.blisko?0:10);
    if(s.blisko&&r>12){ // kosz wysoko lub blisko: z boku kosza, nie na nim
      const lewa=x-r-GAP-P,prawa=x+r+GAP+P,naL=lewa>=L,naP=prawa<=Rp;
      if(naL!==naP)s.bok=naL?1:-1;
      const st=s.bok>0?lewa:prawa;gx=kl(st,L,Rp);gy=kl(y+r*.9,T,B);a=s.bok>0?-Math.PI/2:Math.PI/2;tryb='bok'+s.bok;
    }else if(ay<T-(s.tryb==='pod'?0:10)){ // kosz daleko i wysoko, pod licznikiem: strzałka staje pod nim i wskazuje w górę
      gx=kl(x,L,Rp);gy=kl(y+2*r+GAP+P,T,B);a=Math.atan2(Math.min(y+r-gy,-P),x-gx)-Math.PI/2;tryb='pod';
    }else{
      const R=aim===false&&ay>it+125+P?Rk:Rp;
      gx=kl(x,L,R);gy=kl(ay,T,B);
      // czubek celuje w kosz także wtedy, gdy strzałka musiała się odsunąć od krawędzi
      a=Math.atan2(Math.max(y+r-gy,P),x-gx)-Math.PI/2;tryb='nad';
    }
  }

  // 2. wygładzanie: po zmianie trybu wolniej, potem prawie bez opóźnienia
  const dt=Math.min((t-s.t)/1000,.1);s.t=t;
  if(!s.tryb){s.px=gx;s.py=gy;s.a=a;s.zm=1}
  else{
    if(tryb!==s.tryb)s.zm=0;
    s.zm=Math.min(1,s.zm+dt/.6);
    const tau=.17-.13*s.zm,q=1-Math.exp(-dt/tau);
    // przelot na drugą stronę ekranu ma ograniczoną prędkość, żeby oko nadążyło
    const ex=(gx-s.px)*q,ey=(gy-s.py)*q,v=Math.min(1,1500*dt/(Math.hypot(ex,ey)||1));
    s.px+=ex*v;s.py+=ey*v;
    const d=Math.atan2(Math.sin(a-s.a),Math.cos(a-s.a))*q;s.a+=kl(d,-10*dt,10*dt);
  }
  s.tryb=tryb;
  s.o.style.transform=`translate3d(${s.px.toFixed(1)}px,${s.py.toFixed(1)}px,0) rotate(${s.a.toFixed(3)}rad)`;
}

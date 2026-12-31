// Święto asa: swieto(el) odtwarza całość (2,1 s) i samo chowa. Ponowne wywołanie zaczyna od nowa.
// Kosz w środku kadru zostaje odsłonięty: napis jest u góry (w poziomie z lewej), ogniwa rozchodzą się na zewnątrz.
const n=28,R=100;
const ogn=[...Array(n)].map((_,i)=>{const a=i/n*360; // na przemian ogniwo płasko i bokiem, jak w łańcuchu kosza
  return `<g transform="rotate(${a}) translate(0 -${R})">${i%2?'<path class="b" d="M-9 0H9"/>':'<rect x="-14" y="-6.5" width="28" height="13" rx="6.5"/>'}</g>`}).join('');
const kolo=k=>`<svg class="l ${k}" viewBox="-120 -120 240 240" fill="none" stroke-linecap="round"><g class="c">${ogn}</g><g>${ogn}</g></svg>`;
const F='"Sofia Sans Extra Condensed","Arial Narrow",sans-serif';
export const CSS=`
#as{position:fixed;inset:0;overflow:hidden;pointer-events:none;visibility:hidden;opacity:0;z-index:2;--kx:50%;--ky:58%}
#as.on{visibility:visible;animation:asz 2.1s linear forwards}
#as .l{position:absolute;left:var(--kx);top:var(--ky);width:300px;height:300px;margin:-150px;overflow:visible;opacity:0}
#as .l>g{stroke:#fff;stroke-width:3.6}#as .l .b{stroke-width:5}#as .l>.c{stroke:#1b220a;stroke-width:7;stroke-opacity:.6}#as .l .c .b{stroke-width:8.5}#as .l2>g:not(.c){stroke:#ffd02e}
#as .s{position:absolute;left:-10%;width:120%;height:30px;opacity:0;background:linear-gradient(90deg,#ff4a1200,#ff4a12);clip-path:polygon(0 50%,100% 0,99% 100%)}
#as .s1{top:var(--s1)}#as .s2{top:var(--s2);height:16px;background:linear-gradient(90deg,#ffd02e00,#ffd02e)}
#as .n{position:absolute;left:0;right:0;top:calc(9% + env(safe-area-inset-top));text-align:center;--s:0}
#as{--s1:14%;--s2:21%}
#as b{display:block;font:italic 900 clamp(130px,42vw,230px)/.78 ${F};letter-spacing:-.02em;color:#fff;text-shadow:0 3px 0 #1b220a,0 6px 26px #1b220acc;opacity:0}
#as span{display:inline-block;margin-top:16px;padding:9px 30px 11px;background:#ff4a12;color:#fff;font:italic 900 31px/1 ${F};text-shadow:none;clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);opacity:0}
#as.on b{animation:asb .42s cubic-bezier(.15,.9,.3,1) .04s forwards}
#as.on span{animation:asp .34s cubic-bezier(.2,.8,.3,1) .3s forwards}
#as.on .l1{animation:asl 1.5s cubic-bezier(.12,.7,.35,1) .02s forwards}
#as.on .l2{animation:asl 1.6s cubic-bezier(.12,.7,.35,1) .26s forwards;--ob:-34deg}
#as.on .s1{animation:ass .75s cubic-bezier(.25,.6,.5,1) forwards}
#as.on .s2{animation:ass .75s cubic-bezier(.25,.6,.5,1) .1s forwards}
body:has(#as.on) #hud{opacity:0}
@keyframes asz{0%,84%{opacity:1}100%{opacity:0}}
@keyframes asb{0%{opacity:0;transform:translateX(-46%) skewX(-14deg)}55%{opacity:1}72%{transform:translateX(2.5%) skewX(3deg)}100%{opacity:1;transform:none}}
@keyframes asp{0%{opacity:0;transform:translateX(-34px)}100%{opacity:1;transform:none}}
@keyframes asl{0%{opacity:0;transform:scale(.45)}14%{opacity:1}60%{opacity:.9}100%{opacity:0;transform:scale(2.5) rotate(var(--ob,34deg))}}
@keyframes ass{0%{opacity:0;transform:translateX(-100%) rotate(-4deg)}25%{opacity:1}100%{opacity:0;transform:translateX(100%) rotate(-4deg)}}
@media(max-height:480px){#as{--s1:36%;--s2:46%}#as .n{right:64%;left:env(safe-area-inset-left);top:22%}#as b{font-size:138px}#as span{font-size:27px;margin-top:12px}#as .l{width:220px;height:220px;margin:-110px}}
@media(prefers-reduced-motion:reduce){#as .l,#as .s{display:none}#as.on b,#as.on span{animation:asc .2s linear forwards}@keyframes asc{to{opacity:1}}}
`;
export const HTML=`<div id="as" aria-hidden="true">${kolo('l1')}${kolo('l2')}<i class="s s1"></i><i class="s s2"></i><div class="n"><b>As!</b><span>Hole in one</span></div></div>`;
const zeg=new WeakMap();
export function swieto(el){
  clearTimeout(zeg.get(el));el.classList.remove('on');void el.offsetWidth; // jednorazowo: start animacji od zera
  el.classList.add('on');zeg.set(el,setTimeout(()=>el.classList.remove('on'),2150));
}

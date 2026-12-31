// Zima: rzeczy, ktorych nie ma w lesie (lodowy luk, chata, balwan), sniezny pyl i dym z komina.
// kol = [r,g,b,rodzaj]: 0 zwykly material (snieg kladzie sie od gory), 1 swieci, 2 lod, 3 snieg
export function stworz({T,scene,U,S,mat}){
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 function bud(){const p=[],n=[],k=[],id=[];let z=9;const los=()=>(z=(z*16807)%2147483647)/2147483647;
  const siatka=(A,B,f,c)=>{const b=p.length/3;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const v=f(i/A,j/B);p.push(v.x,v.y,v.z);n.push(0,1,0);k.push(...c)}for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=b+i*(B+1)+j;id.push(a,a+B+1,a+1,a+1,a+B+1,a+B+2)}};
  return{los,siatka,
   belka(a,b,r0,r1,seg,c,kon=true){const d=b.clone().sub(a),l=d.length();d.normalize();const u=Math.abs(d.y)<.9?V(0,1,0):V(1,0,0),s=u.clone().cross(d).normalize(),t=d.clone().cross(s),q=(m,r,f)=>a.clone().addScaledVector(d,m*l).addScaledVector(s,Math.cos(f)*r).addScaledVector(t,Math.sin(f)*r);
    siatka(1,seg,(i,j)=>q(i,i?r1:r0,-j*6.28319),c);if(kon){siatka(1,seg,(i,j)=>q(0,i?r0:0,-j*6.28319),c);siatka(1,seg,(i,j)=>q(1,i?0:r1,-j*6.28319),c)}},
   // pudelko z osobnymi scianami; m obraca i przesuwa
   pud(x,y,z,a,b,c0,c,m){const s=[[1,0,0,0,1,0,0,0,-1],[-1,0,0,0,1,0,0,0,1],[0,1,0,0,0,-1,1,0,0],[0,-1,0,0,0,1,1,0,0],[0,0,1,0,1,0,1,0,0],[0,0,-1,0,1,0,-1,0,0]];for(const q of s)siatka(1,1,(i,j)=>{const g=i*2-1,h=j*2-1,v=V(q[0]+q[3]*h+q[6]*g,q[1]+q[4]*h+q[7]*g,q[2]+q[5]*h+q[8]*g);v.set(x+v.x*a/2,y+v.y*b/2,z+v.z*c0/2);return m?v.applyMatrix4(m):v},c)},
   kula(o,r,c,sz=0,sy=1,A=12,B=18){siatka(A,B,(i,j)=>{const f=i*3.14159,g=-j*6.28319,w=V(Math.sin(f)*Math.cos(g),Math.cos(f),Math.sin(f)*Math.sin(g)),e=1+sz*(Math.sin(w.x*4.1+w.y*3+r*9)*.5+Math.sin(w.z*5.3-w.y*4)*.5);return V(o.x+w.x*r*e,o.y+w.y*r*e*sy,o.z+w.z*r*e)},c)},
   geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('kol',new T.Float32BufferAttribute(k,4));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(id);g.computeVertexNormals();return g}}}
 const LOD=[.6,.85,1,2],SN=[1,1,1,3],BAL=[.17,.085,.038,0],DES=[.105,.052,.024,0],CZ=[.012,.012,.014,0];
 // luk ma promien 1, skala z ukladu dolka; przekroj nierowny, grubszy przy lodzie, u gory sople
 const luk=(()=>{const b=bud(),os=f=>V(Math.cos(f),1.45*Math.sin(f)-.03,0);b.siatka(56,16,(i,j)=>{const f=-.12+i*3.3816,o=os(f),t=os(f+.01).sub(o).normalize(),N=V(-t.y,t.x,0),st=Math.abs(i*2-1),w=j*6.28319,r=(.075+.085*st**3)*(1+.20*Math.sin(f*7+w*2)+.13*Math.sin(f*17+w*3)+.10*Math.sin(f*29-w));return o.addScaledVector(N,Math.cos(w)*r).add(V(0,0,Math.sin(w)*r*1.55))},LOD);
  for(let q=0;q<34;q++){const f=.35+b.los()*2.44,o=os(f),l=(.05+.17*b.los()**2)*Math.sin(f)**2,z=(b.los()-.5)*.13;o.y-=.055;o.z=z;b.belka(o,V(o.x,o.y-l-.03,z),.013+.006*b.los(),.001,6,LOD,false)}
  for(const s of[-1,1])for(let q=0;q<7;q++)b.kula(V(s*(1+(b.los()-.5)*.34),.03,(b.los()-.5)*.5),.05+.09*b.los(),q%3?LOD:SN,.35,.8,7,10);return b.geo()})();
 const chata=(()=>{const b=bud(),W=4.2,D=3.4,r=.125,n=10,H=n*.225;for(let i=0;i<n;i++){const y=.14+i*.225;for(const s of[-1,1]){b.belka(V(-W/2-.28,y,s*D/2),V(W/2+.28,y,s*D/2),r,r,9,BAL);b.belka(V(s*W/2,y+.11,-D/2-.28),V(s*W/2,y+.11,D/2+.28),r,r,9,BAL)}}
  b.pud(0,H/2,0,W-.12,H,D-.12,DES);
  // szczyty i dach ze zwalem sniegu
  const wd=1.45,ok=.55;for(const s of[-1,1])b.siatka(8,1,(i,j)=>{const x=(i-.5)*W,h=(1-Math.abs(i-.5)*2)*wd*.93;return V(s>0?x:-x,H+j*h,s*(D/2-.03))},DES);
  for(const s of[-1,1]){const pt=(u,v,g)=>{const x=s*u*(W/2+ok);return V(x-s*-.6*g*.5,H+wd-(wd+.36)*u+g,(v-.5)*(D+1.2))};b.siatka(1,1,(i,j)=>pt(i,s>0?1-j:j,.02),DES);
   b.siatka(14,12,(i,j)=>{const e=Math.min(1,(1-i)*7)*Math.min(1,Math.min(j,1-j)*9),g=.05+.36*Math.sqrt(Math.max(0,e))*(1+.18*Math.sin(j*17+i*5)+.12*Math.sin(j*31));return pt(i*1.035,s>0?1-j:j,g)},SN);b.siatka(1,12,(i,j)=>pt(1.035,s>0?1-j:j,.05-i*.13),SN)}
  // sople pod okapem
  for(let q=0;q<46;q++){const s=q%2?1:-1,z=(b.los()-.5)*(D+1.1),x=s*(W/2+ok+.02),y=H-.36+.02;b.belka(V(x,y,z),V(x,y-.06-.24*b.los()**2,z),.016,.001,5,LOD,false)}
  // front (+z): drzwi, okno, schodek; bok: drugie okno
  const okno=(m)=>{b.pud(0,0,0,.92,.80,.07,[.045,.022,.012,0],m);b.pud(0,0,.045,.78,.66,.01,[4.2,2.05,.55,1],m);for(const s of[-1,1])b.pud(s*.62,0,.02,.30,.84,.05,[.10,.028,.018,0],m);b.pud(0,0,.055,.035,.66,.02,[.045,.022,.012,0],m);b.pud(0,0,.055,.78,.035,.02,[.045,.022,.012,0],m);b.kula(V(0,-.44,.10).applyMatrix4(m),.10,SN,.1,.7,6,12);b.pud(0,-.43,.09,1.0,.05,.20,SN,m)};
  okno(new T.Matrix4().makeTranslation(-.95,1.28,D/2+.13));okno(new T.Matrix4().makeRotationY(-Math.PI/2).setPosition(-W/2-.13,1.28,.1));
  b.pud(.95,.98,D/2+.12,.92,1.85,.08,[.075,.035,.018,0]);for(let q=-2;q<3;q++)b.pud(.95+q*.17,.98,D/2+.165,.012,1.75,.012,[.02,.01,.006,0]);b.kula(V(1.28,.95,D/2+.19),.035,[.5,.34,.10,0],0,1,6,8);b.pud(.95,.07,D/2+.45,1.25,.14,.6,DES);
  // latarenka przy drzwiach
  b.pud(.30,1.75,D/2+.24,.13,.18,.13,[5.5,2.7,.7,1]);b.pud(.30,1.87,D/2+.24,.19,.05,.19,[.02,.02,.022,0]);
  // komin
  b.pud(.95,H+1.25,-.55,.50,1.6,.50,[.16,.15,.15,0]);b.pud(.95,H+2.08,-.55,.62,.12,.62,[.12,.11,.11,0]);
  // drewno pod sciana i sanki z boku
  for(let y=0;y<4;y++)for(let x=0;x<7-y;x++)b.belka(V(-W/2-.62,.11+y*.17,-1.45+x*.19+y*.095),V(-W/2-.24,.11+y*.17,-1.45+x*.19+y*.095),.092,.092,7,y%2?BAL:[.24,.13,.065,0]);return b.geo()})();
 const balwan=(()=>{const b=bud();b.kula(V(0,.36,0),.46,SN,.05,.9,16,22);b.kula(V(0,.93,0),.33,SN,.05,.93,14,20);b.kula(V(0,1.36,0),.235,SN,.04,1,14,20);b.belka(V(0,1.36,.21),V(.03,1.33,.50),.036,.006,8,[.85,.22,.02,0]);for(const s of[-1,1]){b.kula(V(s*.085,1.43,.205),.026,CZ,0,1,6,8);const a=V(s*.28,1.02,.02),c=V(s*.72,1.27+.1*s,.10);b.belka(a,c,.017,.010,6,DES);b.belka(c.clone().lerp(a,.25),V(c.x+s*.04,c.y+.15,.14),.009,.004,5,DES)}for(const y of[.80,.95,1.09])b.kula(V(0,y,.325-(y-.95)**2*.6),.025,CZ,0,1,6,8);
  // szalik i dysk zamiast kapelusza
  const SZ=[.62,.055,.03,0];b.siatka(20,6,(i,j)=>{const a=i*6.2832,c=j*6.2832;return V(Math.sin(a)*(.215+.045*Math.cos(c)),1.155+.055*Math.sin(c)+.015*Math.sin(a*2),Math.cos(a)*(.215+.045*Math.cos(c)))},SZ);b.pud(.13,.98,.31,.10,.34,.03,SZ,new T.Matrix4().makeRotationZ(.08));
  const m=new T.Matrix4().makeRotationZ(-.16).setPosition(.0,1.595,0),P=[[0,.034],[.07,.033],[.115,.026],[.133,.012],[.130,0],[.12,.002]];b.siatka(P.length-1,28,(i,j)=>{const q=P[Math.round(i*(P.length-1))];return V(Math.cos(j*6.2832)*q[0]*1.35,q[1]*1.35,-Math.sin(j*6.2832)*q[0]*1.35).applyMatrix4(m)},[1.0,.20,.02,0]);return b.geo()})();
 const m=mat(S.zimo,{},{side:T.DoubleSide});
 // --- pyl: miekkie klebki sniegu, grudki i dym
 const N=220,poz=new Float32Array(N*3),dan=new Float32Array(N*4),P=[];for(let i=0;i<N;i++)P.push({t:9,z:1,p:V(0,-99,0),v:V(0,0,0),r:.1,a:0,ro:0});let nast=0;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(poz,3));g.setAttribute('d',new T.BufferAttribute(dan,4));
 const pyl=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,ph:{value:800}},vertexShader:S.COMMON+`attribute vec4 d;uniform float ph;varying vec4 q;varying vec3 c;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(ph*projectionMatrix[1][1]*.5*d.x/max(-v.z,.05),1.,ph*.7);q=d;q.y*=smoothstep(.10,.45,-v.z);float s=sunVis(position),pt=max(dot(normalize(position-cam),sun),0.);c=d.w>1.5?mix(vec3(.55,.57,.64),vec3(1.05,.86,.72),.55*s+.3*pt):vec3(.42,.50,.68)+kolSun*s*(.55+.9*pt*pt);}`,
  fragmentShader:`varying vec4 q;varying vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(i),h(i+vec2(1.,0.)),u.x),mix(h(i+vec2(0.,1.)),h(i+1.),u.x),u.y);}void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.,a;if(q.w>.5&&q.w<1.5)a=smoothstep(1.,.6,r+.5*(n(p*9.+q.z*40.)-.5));else{a=smoothstep(1.,.05,r+.7*(n(p*4.5+q.z*50.)-.5))*(.45+.75*n(p*11.+q.z*20.));}a*=q.y;if(a<.012)discard;gl_FragColor=vec4(c*(1.05-.22*p.y),a);}`}));
 pyl.frustumCulled=false;pyl.renderOrder=6;pyl.visible=false;scene.add(pyl);
 const R=()=>Math.random()-.5;let dym=null,dt0=0;
 function daj(x,y,z,o){const q=P[nast];nast=(nast+1)%N;q.t=0;q.p.set(x,y,z);q.v.set(o.vx||0,o.vy||0,o.vz||0);q.z=o.z;q.r=o.r;q.ro=o.ro||0;q.a=o.a;q.k=o.k||0;q.g=o.g||0;q.op=o.op??2;q.l=Math.random()}
 return{pyl,mod:{luk:[luk,m],chata:[chata,m],balwan:[balwan,m]},
  // uderzenie w snieg: sila 0-1, (kx,kz) kierunek ruchu
  wybuch(x,y,z,s,kx=0,kz=0){const n=6+s*16|0;for(let i=0;i<n;i++)daj(x+R()*.16,y+.03,z+R()*.16,{vx:kx*(.25+.4*Math.random())+R()*2.2*s,vy:(.5+2.4*Math.random())*(.35+s),vz:kz*(.25+.4*Math.random())+R()*2.2*s,z:.7+.9*Math.random(),r:.10+.16*s,ro:.5+.8*s,a:.38+.25*s,g:1.7,op:2.4});for(let i=0;i<n*1.6;i++)daj(x+R()*.12,y+.03,z+R()*.12,{vx:kx*(.2+.6*Math.random())+R()*3*s,vy:(1+3*Math.random())*(.3+.8*s),vz:kz*(.2+.6*Math.random())+R()*3*s,z:.5+.6*Math.random(),r:.008+.024*Math.random()**2,a:1,k:1,g:9,op:.5})},
  // lekka mgielka za dyskiem lecacym tuz nad sniegiem albo sunacym po lodzie
  smuga(x,y,z,kx,kz,s=1){for(let i=0;i<2;i++)daj(x+R()*.16,y,z+R()*.16,{vx:kx*.25+R()*.7,vy:.25+.7*Math.random()*s,vz:kz*.25+R()*.7,z:.5+.5*Math.random(),r:.05*s+.02,ro:.45*s,a:.30*s,g:.7,op:2});if(s>.5)daj(x,y,z,{vx:kx*.4+R(),vy:.6+Math.random(),vz:kz*.4+R(),z:.4,r:.012,a:1,k:1,g:8,op:.4})},
  // snieg zrzucony z galezi
  zgalezi(x,y,z,n=16){for(let i=0;i<n;i++)daj(x+R()*1.1,y+R()*.7+.2,z+R()*1.1,{vx:R()*.7,vy:-.2-Math.random()*.8,vz:R()*.7,z:1+Math.random(),r:.10+.12*Math.random(),ro:.30,a:.50,g:1.6,op:1.4});for(let i=0;i<n*1.5;i++)daj(x+R()*1.2,y+R()*.8,z+R()*1.2,{vx:R(),vy:-Math.random(),vz:R(),z:1.1,r:.015+.05*Math.random()**2,a:1,k:1,g:8,op:.4})},
  // oddech na mrozie
  para(x,y,z,d){for(let i=0;i<7;i++)daj(x+R()*.02,y+R()*.02,z+R()*.02,{vx:d.x*(.3+.35*Math.random())+R()*.06,vy:d.y*.4+.05*Math.random(),vz:d.z*(.3+.35*Math.random())+R()*.06,z:.9+.6*Math.random(),r:.05,ro:.24,a:.075,k:0,g:-.10,op:2.2})},
  ustaw(on,d){pyl.visible=on;dym=d;for(const q of P)q.t=9},
  klatka(dt,ph,cam){if(!pyl.visible)return;pyl.material.uniforms.ph.value=ph;if(dym&&dt>0&&Math.abs(cam.z-dym.z)<95&&(dt0-=dt)<0){dt0=.30;daj(dym.x+R()*.1,dym.y,dym.z+R()*.1,{vx:.25+R()*.15,vy:.75,vz:.05+R()*.1,z:7,r:.24,ro:.36,a:.30,k:2,g:-.02,op:.08})}
   for(let i=0;i<N;i++){const q=P[i];if(q.t<q.z){q.t+=dt;q.v.y-=q.g*dt;q.v.multiplyScalar(Math.exp(-dt*q.op));q.p.addScaledVector(q.v,dt);const u=Math.min(1,q.t/q.z);dan[i*4]=(q.r+q.ro*Math.sqrt(u)*(q.k===2?3.2:1))*(q.k===1?1-u*.4:1);dan[i*4+1]=q.a*Math.min(1,u*(q.k===1?99:14))*(1-u)**(q.k===1?.3:1.1);dan[i*4+2]=q.l;dan[i*4+3]=q.k}else{dan[i*4+1]=0;dan[i*4]=0;q.p.y=-99}poz[i*3]=q.p.x;poz[i*3+1]=q.p.y;poz[i*3+2]=q.p.z}g.attributes.position.needsUpdate=g.attributes.d.needsUpdate=true}}}

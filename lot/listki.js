// Liscie, ktore same spadaja z drzew. Kazdy ma wlasny rytm: kolysze sie jak wahadlo, wiruje albo opada po spirali, potem chwile lezy.
export function stworz({T,mat,S,scene,geo,tL,tLH,gz}){
 const N=26,g=geo.clone(),kol=new Float32Array(N*4);g.setAttribute('kol',new T.InstancedBufferAttribute(kol,4));
 const M=new T.InstancedMesh(g,mat(S.bit,{tL:{value:tL},tLH:{value:tLH}},{side:T.DoubleSide}),N);M.frustumCulled=false;scene.add(M);
 const los=(a,b)=>a+(b-a)*Math.random(),L=[],m=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3(),Y=new T.Vector3(0,1,0);
 const LATO=[[.24,.42,.05],[.36,.50,.07],[.62,.50,.08],[.48,.33,.10]],JES=[[1.0,.52,.05],[.95,.30,.04],[.62,.20,.05],[.80,.62,.10]];
 // kazdy lisc pilnuje swojego pasa lasu (5 kolumn), wiec nie zbijaja sie w grupe
 function nowy(l,i,y,start,jes){l.x=-9+(i%5+Math.random())*3.6;l.y=y+los(start?1:7,30);l.h=los(3.2,6.5);l.t=start?los(0,6):0;l.v=los(.55,.95);l.a=los(.16,.42);l.w=los(1.5,2.7);l.f=los(0,6.28);l.kr=los(0,6.28);l.ob=Math.random()<.3?los(3.5,6)*(Math.random()<.5?-1:1):los(-.7,.7);l.zn=los(-.10,.22);l.s=los(.75,1.35);l.le=los(1.5,4);l.g=null;const k=jes?JES:LATO,c=k[Math.random()*4|0],r=los(.8,1.15);kol.set([c[0]*r,c[1]*r,c[2]*r,0],i*4);g.attributes.kol.needsUpdate=true}
 for(let i=0;i<N;i++)L.push({y:-1e9});
 return{M,od(y,jes){L.forEach((l,i)=>nowy(l,i,y,true,jes))},
  klatka(dt,y,jes,cam){for(let i=0;i<N;i++){const l=L[i];if(l.y<y-3||l.y>y+45)nowy(l,i,y,l.y<-1e8||l.y>y+45,jes);l.t+=dt;
   const zn=l.zn*l.t,f=l.w*l.t+l.f,A=l.a*Math.min(1,l.t*.8),c=Math.cos(l.kr),d=Math.sin(l.kr),b=A*Math.sin(f),x=l.x+c*b+zn,yy=l.y+d*b;
   // szybciej w srodku wychylenia, na koncach prawie zawisa
   let h=l.h-l.v*l.t+.045*Math.sin(2*f),z=l.g??gz(x,yy),lezy=0;const wys=z+h;if(h<=.012){if(l.g===null){l.g=z;l.sx=x;l.sy=yy;l.tl=l.t}lezy=1;if(l.t-l.tl>l.le){nowy(l,i,y,false,jes);continue}}
   if(lezy){const u=Math.min(1,(l.t-l.tl)*4);p.set(l.sx,l.g+.012,-l.sy);e.set(-1.5708+.10*Math.sin(l.f)*u,0,l.f);q.setFromEuler(e)}
   else{p.set(x,wys,-yy);const po=.95*Math.cos(f)*Math.min(1,l.t);q2.setFromAxisAngle(Y,l.f+l.ob*l.t);s.set(-d,0,-c);q.setFromAxisAngle(s,po);e.set(-1.35+.25*Math.sin(f*.5+l.kr),0,0);q.multiply(q2);q2.setFromEuler(e);q.multiply(q2)}
   const k=l.s*Math.min(1,l.t*2.5)*(lezy?Math.min(1,(l.le-(l.t-l.tl))*2):1)*Math.min(1,Math.max(0,(p.distanceTo(cam)-.7)*1.6));m.compose(p,q,s.setScalar(Math.max(0,k)));M.setMatrixAt(i,m)}M.instanceMatrix.needsUpdate=true}}}

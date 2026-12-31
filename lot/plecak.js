// Plecak od srodka: gracz-dysk stoi w rzedzie z innymi dyskami, ktos otwiera zamek, siega i wyciaga go do rzutu.
// Uklad plecaka: srodek dna = (0,0,0), y w gore, osie jak w swiecie. HX,HZ: polowy szerokosci komory, H: wysokosc otworu.
// Wnetrze i dyski policzyl Blender (plecak3d.py) z miejsca oka gracza: obraz z przezroczystym otworem, osobno glebia i klatki otwierania zamka.
const H=.41,KL=26,LM=66/57.29578,TM=48/57.29578;
export function stworz(ctx){
 const{T,S,scene}=ctx,V3=T.Vector3,un={ot:{value:0},kl:{value:0},tP:{value:null},tG:{value:null},tK:{value:null},bz:{value:new T.Matrix3()},kolD:{value:new V3(1,.08,.01)},kolN:{value:new V3(1,1,1)}},gr=new T.Group();gr.visible=false;scene.add(gr);
 const mesh=(g,m,o=gr)=>{const x=new T.Mesh(g,m);x.frustumCulled=false;o.add(x);return x};
 // --- obraz z Blendera: kazdy piksel patrzy we wlasna strone z miejsca oka, glebia pozwala dloni wejsc miedzy dyski
 {const lo=new T.TextureLoader(),wcz=(n,k,f)=>lo.load('modele/'+n,x=>{x.generateMipmaps=false;x.minFilter=x.magFilter=f;x.colorSpace=T.NoColorSpace;un[k].value=x},undefined,()=>{});wcz('plecak.webp','tP',T.LinearFilter);wcz('plecak_klatki.webp','tK',T.LinearFilter);wcz('plecak_glebia.png','tG',T.NearestFilter);
 // uklad oka z renderu: prawo, gora, przod
 const f=new V3(Math.sin(1.47)*Math.cos(.76),Math.sin(.76),-Math.cos(1.47)*Math.cos(.76)),r=f.clone().cross(new V3(0,1,0)).normalize(),g=r.clone().cross(f);un.bz.value.set(r.x,r.y,r.z,g.x,g.y,g.z,f.x,f.y,f.z);
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 mesh(q,ctx.mat({vert:'varying vec3 d;void main(){vec4 p=inverse(projectionMatrix)*vec4(position.xy,1.,1.);d=transpose(mat3(viewMatrix))*(p.xyz/p.w);gl_Position=vec4(position.xy,0.,1.);}',
  frag:`varying vec3 d;uniform mat3 bz;uniform mat4 projectionMatrix;uniform sampler2D tP,tG,tK;uniform float kl,noc;uniform vec3 kolD,kolN;
vec4 kla(float k,vec2 u){vec2 c=vec2(mod(k,4.),floor(k/4.));u=clamp(u,vec2(.002),vec2(.998));return texture2D(tK,vec2((c.x+u.x)/4.,1.-(c.y+1.-u.y)/7.));}
void main(){vec3 e=normalize(d),q=bz*e;vec2 u=clamp(vec2(atan(q.x,q.z)/${LM.toFixed?.(6)},asin(clamp(q.y,-1.,1.))/${TM.toFixed?.(6)})*.5+.5,.001,.999);
 vec4 c;float n=${KL}.;if(kl>=n)c=texture2D(tP,u);else c=kla(floor(kl),u);
 if(c.a<.02)discard;vec3 gg=texture2D(tG,u).rgb;float g=gg.r;vec3 lin=c.rgb*c.rgb*6.2;{float sw=max(lin.r,.001),bi=clamp((lin.b/sw-.10)/.55,0.,1.);lin=mix(lin,sw*mix(kolD*.95,kolN*.95,bi)+.012*sw,gg.g);}g=g>.985?.45:.05*exp(g*2.995732);if(g>.32)g+=.15;vec4 z=projectionMatrix*viewMatrix*vec4(cameraPosition+e*g,1.);gl_FragDepth=clamp(z.z/z.w*.5+.5,0.,1.);
 if(noc>.5)lin=lin*(vec3(.17,.22,.34)+vec3(.62,.27,.07)*smoothstep(-.1,.9,e.y));gl_FragColor=vec4(lin,c.a);}`},un,{transparent:true,depthWrite:true,depthTest:true})).renderOrder=4}
 // --- ruch
 const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u;
 const O=new V3(),p0=new V3(),k0=new V3(),v1=new V3(),v2=new V3(),v3=new V3(),q0=new T.Quaternion(),q1=new T.Quaternion(),M=new T.Matrix4(),E=new T.Euler(),AL=2.30,HR=new V3(-Math.cos(AL)*.1,-.004,Math.sin(AL)*.1),HQ=new T.Quaternion().setFromEuler(new T.Euler(0,AL,.10,'YZX'));
 // dysk stoi na sztorc: miejsce chwytu (kierunek HR) patrzy w gore, wierzch dysku w strone -z
 {const g=new V3(HR.x,0,HR.z).normalize(),t=g.clone().cross(new V3(0,1,0)),u=new V3(.30,.954,0),n=new V3(0,0,-1);q0.setFromRotationMatrix(new T.Matrix4().makeBasis(u,n,u.clone().cross(n))).multiply(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(g,new V3(0,1,0),t)).invert())}
 const UP=new V3(.30,.954,0),bez=(o,a,b,c,d,u)=>{const v=1-u;return o.set(0,0,0).addScaledVector(a,v*v*v).addScaledVector(b,3*v*v*u).addScaledVector(c,3*v*u*u).addScaledVector(d,u*u*u)};
 const CZ={0:{T:2.85,o0:.22,o1:.98,r0:.95,g:1.50},1:{T:1.1,o0:-1,o1:-.5,r0:-.12,g:.27}};
 const MR=1.42;let schowane=true,ost;
 // --- odkopywanie: dysk lezy pod sniegiem, nic nie widac; zawodnik przeciera obraz dlonia i wyciaga go tym samym ruchem co z plecaka
 const SM=[[.10,.80,.86,.60],[.92,.52,.12,.40],[.08,.24,.90,.20],[.88,.94,.22,.86]],C0=1.55,CS=.50,CP=C0+4*CS,G=CP+1.15,TS=G+1.75,ray=new V3(),nK=new V3(),fK=new V3(),pD=new V3(),oD=new V3(),q2=new T.Quaternion(),q3=new T.Quaternion();let osS=-1;
 return{gr,snT:TS,
  zeSniegu(t,a,w){const c=a.cel;w.sn||={x:1,y:0,g:1,d:1};if(t<osS)osS=-1;for(const[z,x]of[[.30,'snieg'],[.78,'snieg'],[1.22,'snieg2'],[C0+.02,'przetrzyj'],[C0+CS,'przetrzyj'],[C0+2*CS,'przetrzyj'],[C0+3*CS,'przetrzyj'],[G-.02,'snieg'],[G+.10,'pylS'],[G+.12,'snieg2'],[G+.55,'szelest'],[C0+1.1,'para'],[CP+.35,'para']])if(osS<z&&t>=z)w.zd.push(x);osS=t;
   const pr=Math.min(4,Math.max(0,(t-C0)/CS)),fr=pr>=4?1:pr%1,wy=pr>=4?4:Math.floor(pr)+Math.min(1,sm(.02,.86,fr)),u=Math.min(1,Math.max(0,(t-G-.10)/(TS-G-.10))),e=u*u*(3-2*u);
   w.sn.x=1-sm(.10,.55,u);w.sn.y=t<C0?0:wy;w.sn.g=1-.75*sm(C0,CP,t)-.25*sm(0,.4,u);w.sn.d=1-.80*sm(.05,.75,u);
   O.set(c.kp.x-.42,0,c.kp.z+.02);O.y=ctx.gz(O.x,-O.z)+.03;w.reka=false;
   // dysk lezy plasko, lekko uniesiony w strone zawodnika
   E.set(0,0,.34,'YXZ');q3.setFromEuler(E);pD.copy(O);pD.y+=.035;bez(w.dp,pD,v1.copy(pD).add(v3.set(-.02,.70,0)),v2.copy(c.dp).add(v3.set(-.05,.02,.45)),c.dp,e);const dr=Math.sin(u*31)*.05*sm(.30,.42,u)*sm(.72,.55,u);
   w.dq.copy(q3).slerp(c.dq,sm(.15,.86,u));if(dr)w.dq.multiply(q2.setFromAxisAngle(v3.set(0,0,1),dr));
   // oko nad krazkiem, patrzy w gore na twarz
   k0.set(-.10,.16,.01).add(O);const ek=sm(0,.72,u);v3.subVectors(c.kp,c.dp).applyQuaternion(w.dq).add(w.dp);v1.copy(v3).lerp(v2.subVectors(c.kp,c.dp).add(w.dp),.75);v2.copy(k0);v2.y+=w.dp.y-pD.y;w.kp.lerpVectors(v2,v1,ek);
   v1.subVectors(c.kl,c.kp);const dl=v1.length(),yc=Math.atan2(v1.x,-v1.z),pc=Math.asin(v1.y/dl),ob=sm(.12,.92,u),ya=mix(1.40,yc,ob),pi=mix(a.port?.80:1.02,pc,sm(.05,.85,u))+.015*Math.sin(t*1.7)*(1-ob);
   w.kl.set(Math.sin(ya)*Math.cos(pi),Math.sin(pi),-Math.cos(ya)*Math.cos(pi)).multiplyScalar(dl).add(w.kp);w.fov=mix(a.port?84:68,c.fov,ob);w.roll=.05*Math.sin(u*3.1416);w.foc=mix(.62,.24,sm(.1,.6,u));
   // zawodnik kleczy nad dyskiem
   const Z=ctx.postac;if(Z&&ctx.scP){const S=ctx.scP.ST,ob1=Z.obj,k=Z.k,wst=sm(.05,.80,u),na=sm(-.2,1.35,t),re=sm(G-.62,G,t),wm=sm(C0-.42,C0-.06,t)*(1-sm(CP-.02,CP+.42,t)),po=(.45+.55*na)*(1-wst);Z.poza('stanie',ctx.tm);ob1.visible=true;
    v1.set(O.x+.66-.06*re+.5*(1-na)-.05*wm,O.y-.62-.10*re-.055*wm,O.z-.02);v2.set(c.dp.x+S.x,ctx.gz(c.dp.x+S.x,-c.dp.z-S.z),c.dp.z+S.z);ob1.position.lerpVectors(v1,v2,wst);ob1.rotation.set(0,mix(-Math.PI/2,S.yaw,wst),0);
    k.Spine.rotation.x+=.46*po;k.Spine1.rotation.x+=.40*po;k.Chest.rotation.x+=.32*po;k.Neck.rotation.x+=.04*po;k.Head.rotation.x+=.10*po;k.Head.rotation.y-=.12*po;ob1.updateMatrixWorld(true);
    // miejsce dloni na ekranie przeliczone na punkt przed okiem
    if(re<=0&&wm>0){const i=Math.min(3,Math.floor(Math.max(0,pr))),A=SM[i],n=SM[Math.min(3,i+1)],s=sm(.02,.86,fr),l=sm(.86,1,fr)*(pr<4?1:0);let ux=mix(A[0],A[2],pr>=4?1:s),uy=mix(A[1],A[3],pr>=4?1:s)+.07*Math.sin(3.1416*(pr>=4?0:s));if(l){ux=mix(ux,n[0],l);uy=mix(uy,n[1],l)}
     v3.subVectors(w.kl,w.kp).normalize();oD.crossVectors(v3,v1.set(0,1,0)).normalize();nK.crossVectors(oD,v3);const th=Math.tan(w.fov*.5/57.29578),as=innerWidth/innerHeight,D=.27+.05*l;ray.copy(v3).addScaledVector(oD,(ux-.5)*2*th*as).addScaledVector(nK,(uy-.5)*2*th).multiplyScalar(D).add(w.kp);
     fK.copy(nK).multiplyScalar(-.55).addScaledVector(oD,(A[2]>A[0]?1:-1)*.28).addScaledVector(v3,-.25);ctx.scP.przetrzyj(ray,v3.clone().negate(),fK,wm)}
    else if(re>0){const chw=sm(G-.10,G+.04,t);v3.set(.30,.95,.12).multiplyScalar((1-re)*.34+.012*(1-chw));const A=k.RightArm.quaternion.clone(),B=k.RightForeArm.quaternion.clone(),H=k.RightHand.quaternion.clone(),h0=k.RightHand.getWorldPosition(new T.Vector3());ctx.scP.reka(w.dp,w.dq,mix(1.45,S.az,sm(.15,.85,u)),v3,chw,0,1-sm(.62,.97,re),h0,sm(0,.8,re));const mk=sm(0,.35,sm(0,.8,re));if(mk<1){k.RightArm.quaternion.slerp(A,1-mk);k.RightForeArm.quaternion.slerp(B,1-mk);k.RightHand.quaternion.slerp(H,1-mk);ctx.scP.przyloz(chw)}}ctx.G.dlon&&(ctx.G.dlon.m.uniforms.tnY.value=-1e3)}
   if(u>=1){w.dp.copy(c.dp);w.dq.copy(c.dq);w.kp.copy(c.kp);w.kl.copy(c.kl);w.fov=c.fov;w.roll=0}w.koniec=t>=TS},
  czas:k=>CZ[k?1:0].T,
  ukryj(){if(schowane)return;schowane=true;gr.visible=false;ctx.discMat.visible=true},
  zPlecaka(t,a,w){const C=CZ[0],c=a.cel,D=ctx.DYSKI[a.dy];w.mrug=t<MR?sm(MR-.20,MR-.02,t):1-sm(MR+.03,MR+.24,t);
   if(ost===undefined||t<ost)ost=-1;const zdarz=()=>{for(const[z,x]of[[C.o0,'szelest'],[MR-.25,'szelest'],[MR+.02,'lekko']])if(ost<z&&t>=z)w.zd.push(x);ost=t};
   // po mrugnieciu: gracz siedzi juz w dloni, dlon unosi go do pozycji rzutu
   if(t>=MR){if(!schowane){schowane=true;gr.visible=false;ctx.discMat.visible=true}
    const u=Math.min(1,(t-MR)/.80),e=1-Math.pow(1-u,3),n=1-e,od=Math.sin(u*Math.PI*1.6)*(1-u)*.05;
    w.dp.copy(c.dp);w.dp.y-=.42*n-od;w.dp.x-=.10*n;w.dp.z+=.16*n;E.set(.30*n-od,0,.30*n);w.dq.setFromEuler(E).multiply(c.dq);
    v3.subVectors(c.kp,c.dp).applyQuaternion(w.dq);w.kp.copy(w.dp).add(v3);v1.subVectors(c.kl,c.kp).applyAxisAngle(v2.set(0,1,0),.50*n);v1.y+=1.0*n;w.kl.copy(w.kp).add(v1);w.fov=c.fov;w.roll=.10*n;w.foc=.24;w.reka=false;
    if(ctx.scP)ctx.scP.trzymaj(w.dp,w.dq,1);if(u>=1){w.dp.copy(c.dp);w.dq.copy(c.dq);w.kp.copy(c.kp);w.kl.copy(c.kl);w.roll=0}w.koniec=u>=1;zdarz();return}
   const u=Math.min(1,Math.max(0,(t-C.g-.06)/(C.T-C.g-.06)));schowane=false;
   // miejsce: przy nodze zawodnika, za dolna krawedzia kadru celowania
   O.set(c.kp.x-.42,0,c.kp.z+.02);O.y=ctx.gz(O.x,-O.z)+.03;gr.visible=true;gr.position.copy(O);gr.updateMatrixWorld(true);
   const o=sm(C.o0,C.o1,t);un.ot.value=.035+.965*o;if(ctx.kolDysku){un.kolD.value.copy(ctx.kolDysku);un.kolN.value.copy(ctx.kolNadruku)}un.kl.value=o*KL;
   const chw=sm(C.g-.10,C.g+.04,t),re=sm(C.r0,C.g,t),e=u*u*(3-2*u);
   // gracz
   p0.set(.045,.018+.095*a.skala.x,0).add(O);bez(w.dp,p0,v1.copy(p0).add(v3.set(-.02,.85,0)),v2.copy(c.dp).add(v3.set(-.05,.02,.45)),c.dp,e);
   q1.copy(q0);w.dq.copy(q1).slerp(c.dq,sm(.22,.86,u));if(u>=1){w.dp.copy(c.dp);w.dq.copy(c.dq)}
   ctx.discMat.visible=false;w.reka=false;
   // zawodnik pochyla sie nad otworem i siega wlasna reka; potem prostuje sie juz z dyskiem w dloni
   const P=ctx.postac;if(P&&ctx.scP){const ST=ctx.scP.ST,f=ctx.tm,ob=P.obj,k=P.k,wst=sm(.05,.80,u),po=(.55+.45*sm(C.o0-.1,C.g,t))*(1-wst);P.poza('stanie',f);ob.visible=true;
    v1.set(O.x+.62-.10*re,O.y-.30-.34*re,O.z+.20);v2.set(c.dp.x+ST.x,ctx.gz(c.dp.x+ST.x,-c.dp.z-ST.z),c.dp.z+ST.z);ob.position.lerpVectors(v1,v2,wst);ob.rotation.set(0,mix(-Math.PI/2,ST.yaw,wst),0);
    k.Spine.rotation.x+=.50*po;k.Spine1.rotation.x+=.42*po;k.Chest.rotation.x+=.34*po;k.Neck.rotation.x+=.06*po;k.Head.rotation.x+=.12*po;k.Head.rotation.y-=.30*po;ob.updateMatrixWorld(true);
    if(re>0){v3.copy(UP).multiplyScalar((1-re)*.42+.012*(1-chw)).add(v2.set(.10*(1-re),0,.06*(1-re)));const A=k.RightArm.quaternion.clone(),B=k.RightForeArm.quaternion.clone(),H=k.RightHand.quaternion.clone(),m=sm(0,.80,re),h0=k.RightHand.getWorldPosition(new T.Vector3());ctx.scP.reka(w.dp,w.dq,mix(.73,ST.az,sm(.15,.85,u)),v3,chw,0,1-sm(.62,.97,re),h0,m);const mk=sm(0,.35,m);if(mk<1){k.RightArm.quaternion.slerp(A,1-mk);k.RightForeArm.quaternion.slerp(B,1-mk);k.RightHand.quaternion.slerp(H,1-mk);ctx.scP.przyloz(chw)}/* ponizej krawedzi plecaka dlon jest jeszcze za scianka */ctx.G.dlon&&(ctx.G.dlon.m.uniforms.tnY.value=m<.42?O.y+.36:-1e3)}}
   // kamera
   k0.set(-.192,.175,.012).add(O);const ek=sm(0,.72,u);v3.subVectors(c.kp,c.dp).applyQuaternion(w.dq).add(w.dp);v1.copy(v3).lerp(v2.subVectors(c.kp,c.dp).add(w.dp),.75);v2.copy(k0);v2.y+=w.dp.y-p0.y;w.kp.lerpVectors(v2,v1,ek);
   v1.subVectors(c.kl,c.kp);const dl=v1.length(),yc=Math.atan2(v1.x,-v1.z),pc=Math.asin(v1.y/dl);const ob=sm(.12,.92,u);let ya=mix(1.47,yc,ob),pi=mix(a.port?.80:.72,pc,sm(.05,.85,u))+.02*Math.sin(t*2.1)*(1-ob);
   w.kl.set(Math.sin(ya)*Math.cos(pi),Math.sin(pi),-Math.cos(ya)*Math.cos(pi)).multiplyScalar(dl).add(w.kp);w.fov=mix(a.port?88:70,c.fov,ob);w.roll=.05*Math.sin(u*3.1416);w.foc=mix(.26,.24,ob);
   if(u>=1){w.kp.copy(c.kp);w.kl.copy(c.kl);w.fov=c.fov;w.roll=0}w.koniec=t>=C.T;
   zdarz()}}}

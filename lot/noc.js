// Noc Kupaly: ognie, iskry, wianki na wodzie i wybor swiatel, ktore w danej chwili oswietlaja las
export function stworz({T,S,U,mat,scene}){const gr=new T.Group();gr.visible=false;scene.add(gr);let swiatla=[],wianki=[],og=null,geo=[],stale=0,wi=null;const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),J=new T.Vector3(),up=new T.Vector3(0,1,0);
 const czysc=()=>{for(const x of [...gr.children]){gr.remove(x);x.geometry?.dispose();if(x.isInstancedMesh)x.dispose()}geo=[];swiatla=[];wianki=[];og=null;wi=null};
 return{gr,schowaj(){czysc();gr.visible=false},
  // rek: [nazwa,x,y,z,skala,obrot]; strumien: {y,faza(x)}, wys(x,z): poziom wody
  buduj(rek,wianek,strum,ph){czysc();gr.visible=true;const L=[];
   for(const[n,x,y,z,s,a]of rek){if(n==='pochodnia'){L.push([x,y+1.62,z,.62]);swiatla.push([x,y+1.95,z,1.35])}
    if(n==='ognisko'){for(let i=0;i<6;i++){const b=i*1.05,r=i?.24:0;L.push([x+Math.cos(b)*r*s,y+.16,z+Math.sin(b)*r*s,(i?.95:1.45)*s])}swiatla.push([x,y+1.0,z,3.4])}
    if(n==='obrecz'){for(let i=0;i<30;i++){const b=i/30*6.28318;L.push([x+1.22*Math.cos(b),y+1.5+1.22*Math.sin(b)-.02,z,.36+.10*Math.sin(i*2.4)])}swiatla.push([x-.9,y+1.7,z,1.2],[x+.9,y+1.7,z,1.2])}
    if(n==='kwiat'){swiatla.push([x,y+.75*s,z,.8]);L.push([x,y+.50*s,z,.16])}}
   stale=L.length;if(strum)for(let i=0;i<13;i++){const x=-8+i*1.27;wianki.push({x,o:Math.sin(i*7.3)*.42,r:i*1.9});L.push([x,0,0,.085])}
   og=new T.InstancedBufferAttribute(new Float32Array(L.flat()),4);og.setUsage(T.DynamicDrawUsage);
   const kw=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('og',og);g.instanceCount=L.length;return g},dod=(g,m,r)=>{const x=new T.Mesh(g,m);x.frustumCulled=false;x.renderOrder=r;gr.add(x);return x};
   dod(kw(),mat(S.plomien,{},{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),6);
   dod(kw(),mat(S.poswiata,{},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),5);
   {const p=[],l=[];for(let i=0;i<stale;i++){const s=L[i][3],n=s>1?26:s>.9?8:s>.5?9:s>.3?2:0;for(let k=0;k<n;k++){p.push(...L[i]);l.push(Math.random(),Math.random(),Math.random())}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(l.length),3));g.setAttribute('og',new T.Float32BufferAttribute(p,4));g.setAttribute('los',new T.Float32BufferAttribute(l,3));const x=new T.Points(g,mat(S.iskry,{ph},{transparent:true,depthWrite:false,blending:T.AdditiveBlending}));x.frustumCulled=false;x.renderOrder=6;gr.add(x)}
   if(strum){wi=new T.InstancedMesh(wianek[0],wianek[1],wianki.length);wi.frustumCulled=false;wi.str=strum;gr.add(wi)}},
  klatka(kam,t){if(!gr.visible)return;
   if(wi){wianki.forEach((w,i)=>{const x=((w.x+t*.16+8)%16.5+16.5)%16.5-8,y=wi.str.y-.35*Math.sin(x*.7)+w.o,h=wi.str.wys(x,y)+.012+.008*Math.sin(t*1.7+i);const k=Math.min(1,(8.4-Math.abs(x))*1.5);M.compose(P.set(x,h,-y),Q.setFromAxisAngle(up,w.r+t*.12),J.setScalar(Math.max(.01,k)));wi.setMatrixAt(i,M);og.setXYZW(stale+i,x,h+.10,-y,.085*k)});wi.instanceMatrix.needsUpdate=true;og.needsUpdate=true}
   // szesc najblizszych ogni swieci; siodmy wyznacza, od kiedy przygasac, zeby nic nie przeskakiwalo
   const kz=kam.position.z-4,kx=kam.position.x,o=swiatla.map(s=>[Math.hypot(s[0]-kx,s[2]-kz),s]).sort((a,b)=>a[0]-b[0]),gran=o[6]?o[6][0]:99;
   for(let i=0;i<6;i++){const v=U.ogn.value[i],q=o[i];if(!q){v.set(0,-99,0,0);continue}const s=q[1];v.set(s[0],s[1],s[2],s[3]*Math.min(1,Math.max(0,(gran-q[0])/3.5))*(.88+.12*Math.sin(t*11+s[0]*9)*Math.sin(t*7.7+s[2]*3)))}}}}

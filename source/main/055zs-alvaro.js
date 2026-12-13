/* Don Álvaro's reference pass. The founder alone receives the authored face,
   1.72 m lean body and swept wave locks. Clothing is intentionally unchanged. */
const ALVARO=(()=>{
 const version=1,is=d=>d?.castId==='pc.founder';
 const C={hair:[.135,.071,.040]};
 HL_STYLE['alvaro-wave']={fr:8.16,cap:.004};
 function apply(d){if(!is(d)||d.alvaroHeroV===version)return d;d.alvaroHeroV=version;
  Object.assign(d,{frame:.96,height:(1.72-1.6-.96*.06)/.24,fat:.33,fit:.79,shoulders:.73,hips:.42,chest:.65,legs:.5,headS:.47,headW:.54,headL:.50,headD:.5,forehead:.53,cheek:.38,cheekW:.56,cheekB:.6,jaw:.71,jawBulk:.62,jawD:.54,jawY:.47,chin:.52,chinW:.57,chinFwd:.54,eyeSize:.32,eyeGap:.48,eyeY:.52,eyeShape:.40,eyeTilt:.54,socket:.54,lidHeavy:.56,browThick:.76,browRidge:.60,browY:.44,browShape:.35,browW:.54,browTilt:.48,browAsym:.51,noseLen:.55,noseW:.40,noseY:.50,noseBreak:.50,noseTipR:.48,noseTipW:.46,noseTipY:.50,noseBridge:.56,noseTip:.52,noseOut:.54,eyeAsym:.50,cheekY:.54,mouthTilt:.50,mouthW:.55,mouthY:.50,mouthOut:.48,mouthCorner:.47,lipFull:.52,lipUp:.52,lipLo:.54,beard:'none',eye:3,eye2:-1,skinRGB:[.64,.46,.32],skinWarm:.55,weather:.38,eyeBags:.12,smileL:.08,browCrease:.03,freckles:.10,moles:0,scar:0});
  d.hair={style:'alvaro-wave',col:1};d._v=(d._v||0)+1;return d;
 }
 // A small digital paint study: soft underpainting, then curved root-to-tip strokes.
 // Deterministic strokes do not consume the game's random sequence.
 let browTexture=null;
 function browPaint(){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;
  const ctx=cv.getContext('2d');let seed=9417;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  ctx.strokeStyle='rgba(42,24,14,.68)';ctx.lineWidth=24;ctx.lineCap='round';ctx.filter='blur(3px)';
  ctx.beginPath();ctx.moveTo(40,64);ctx.bezierCurveTo(160,63,310,64,445,65);ctx.stroke();ctx.filter='none';
  for(let i=0;i<230;i++){
   const u=.025+.92*(i+rnd())/230,x=u*512;
   const h=(.24*(1-.64*u)+.025)*128;
   const y=64+(rnd()-.35)*h,dx=(.006+.048*u+.012*rnd())*512,dy=-h*(.60+.50*rnd());
   const col=34+Math.floor(rnd()*27);ctx.strokeStyle=`rgba(${col},${Math.floor(col*.56)},${Math.floor(col*.31)},${.65+.30*rnd()})`;
   const bend=(rnd()-.3)*5;
   for(let j=0;j<9;j++){
    const t=j/9,t1=(j+1)/9;
    const pt=t=>[x+dx*t+bend*Math.sin(t*Math.PI),y+dy*t+4*u*Math.sin(t*Math.PI)];
    const a=pt(t),b=pt(t1);ctx.lineWidth=(1.2+.7*rnd())*(1-.84*t);
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
   }
  }
  return cv;
 }
 function browTex(){
  if(browTexture)return browTexture;
  browTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,browTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,browPaint());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);return browTexture;
 }
 const dna=castDNA112;castDNA112=function(){return apply(dna.apply(this,arguments));};
 const player=playerDNA;playerDNA=function(){return apply(player.apply(this,arguments));};
 // Draw the large volumes first, then ribbon locks, then fine strands (Proko).
 // Broad, shallow cross sections merge into the scalp instead of reading as ropes.
 function lock(M,path,width,depth,seed){
  const N=24,S=16,rows=[],center=M.alvaroHairCenter;
  for(let i=0;i<=N;i++){
   const t=i/N,p=spline(path,t),a=spline(path,Math.max(0,t-.01)),b=spline(path,Math.min(1,t+.01));
   const norm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);};
   const T=norm(b.map((q,k)=>q-a[k])),R=norm(p.map((q,k)=>q-center[k]));
   const X=norm([T[1]*R[2]-T[2]*R[1],T[2]*R[0]-T[0]*R[2],T[0]*R[1]-T[1]*R[0]]);
   let Z=[X[1]*T[2]-X[2]*T[1],X[2]*T[0]-X[0]*T[2],X[0]*T[1]-X[1]*T[0]];
   if(Z.reduce((q,x,k)=>q+x*R[k],0)<0)Z=Z.map(q=>-q);
   const taper=(.72+.28*Math.sin(t*Math.PI))*(1-.94*mhS(.78,1,t));
   rows.push(Array.from({length:S+1},(_,j)=>{
    const a=j/S*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),front=Math.max(0,sa);
    const groove=.00016*Math.sin(ca*72+seed+Math.sin(t*4)*.7)*front;
    const n=norm(X.map((x,k)=>x*ca*.23+Z[k]*sa));
    const p1=p.map((q,k)=>q+taper*(X[k]*width*ca+Z[k]*(depth*sa+groove)));
    const strand=.94+.06*Math.sin(ca*72+seed+Math.sin(t*4)*.7);
    const shade=(.72+.25*front)*strand*(.94+.06*Math.sin(t*4+seed));
    return{p:p1,n,c:sc3(C.hair,shade)};
   }));
  }
  for(let i=0;i<N;i++)for(let j=0;j<S;j++){
   const q=[rows[i][j],rows[i+1][j],rows[i+1][j+1],rows[i][j+1]];
   hQuad(M,2,q.map(x=>x.p),q.map(x=>x.n),q.map(x=>x.c));
  }
 }
 const hair=phase3Hair;phase3Hair=function(M,D,d,age,out){
  if(!is(d)||d.hair?.style!=='alvaro-wave')return hair.apply(this,arguments);
  if(['hood','coif','veil'].includes(out.head))return;
  const start=M.v.length/10,s=D.headH/.235,hat=['cap','kettle','straw','chaperon'].includes(out.head);
  M.alvaroHairCenter=[0,D.headH*.50,.006*s];
  // Fit the locks to the actual sculpted head, without the old inflated spherical proxy.
  const samples=[];
  if(HMH.Q)for(let i=0;i<MH.n;i++)if(MH.isSkin[i]&&MH.mEar[i]<.12&&HMH.Q[i*3+1]>D.headH*.10){
   samples.push({p:Array.from(HMH.Q.subarray(i*3,i*3+3)),n:Array.from(HMH.N.subarray(i*3,i*3+3)),d:Array.from(HMH.DIR.subarray(i*3,i*3+3))});
  }
  const P=(theta,phi,lift=.008)=>{
   const v=[Math.sin(theta)*Math.sin(phi),Math.cos(theta),-Math.sin(theta)*Math.cos(phi)];
   const nearest=[];
   for(const q of samples){const dist=q.d.reduce((a,x,k)=>a+(x-v[k])**2,0);if(nearest.length<4||dist<nearest[3].dist){nearest.push({q,dist});nearest.sort((a,b)=>a.dist-b.dist);nearest.length=Math.min(4,nearest.length);}}
   if(!nearest.length)return headFn(v,D,d,1.07);
   let w=0;const p=[0,0,0],n=[0,0,0];
   for(const a of nearest){const k=1/(.0002+a.dist);w+=k;for(let j=0;j<3;j++){p[j]+=a.q.p[j]*k;n[j]+=a.q.n[j]*k;}}
   const nl=Math.hypot(...n)||1;return p.map((x,j)=>x/w+n[j]/nl*lift*s);
  };
  hairCap(M,D,d,C.hair,hat);
  if(!hat){
   // Off-centre part. The two banks sweep in opposite directions, with a relaxed S rhythm.
   for(const sd of[-1,1])for(let k=0;k<7;k++){
    const root=.12+k*.20,pts=[];
    for(let j=0;j<=8;j++){
     const t=j/8,theta=.37+(1.34+k*.025)*t;
     const phi=sd*(root+(1.43-root)*t+.095*Math.sin(t*7.0+k*.5)*Math.sin(t*Math.PI));
     const p=P(theta,phi,.009+.004*Math.sin(t*7+k*.65));
     p[0]+=.006*s*(1-t)*(sd<0?1:.6);pts.push(p);
    }
    lock(M,pts,(.0175+(k%3)*.0014)*s,.0036*s,k+sd*4);
   }
   // The front banks have visible S bends, with the longer wave falling on his right.
   for(const sd of[-1,1])for(let k=0;k<4;k++){
    const off=k*.135,shift=sd>0?.08:0;
    const coords=[[.42,.02],[.66,.12],[.88,.34],[1.03,.27],[1.18,.48],[1.32,.76],[1.48,1.05],[1.62,1.29]];
    const pts=coords.map(([th,ph],j)=>{
     const p=P(th-shift-k*.025,sd*(ph+off),.011+.002*Math.sin(j*1.4+k));
     p[0]+=.006*s*(1-j/7);return p;
    });
    lock(M,pts,(.016-k*.0018)*s,.003*s,k+30+sd*3);
   }
  }
  // A compact, rounded nape; staggered overlapping ends instead of long sharp tails.
  for(let k=0;k<17;k++){
   const phi=1.30+(Math.PI*2-2.60)*k/16,pts=[];
   for(let j=0;j<=8;j++){
    const t=j/8,p=P(.65+(1.52+.06*Math.sin(k*2))*t,phi+.085*Math.sin(t*7+k*.47),.008+.004*Math.sin(t*7+k*.8));
    p[1]-=.006*s*mhS(.65,1,t);pts.push(p);
   }
   lock(M,pts,(.0175+(k%3)*.0015)*s,.004*s,k+50);
  }
  HMH.hairR.push([start,M.v.length/10]);
 };
 // The founder's individual brow hairs are drawn on the expression mesh by the shader.
 const brows=mhBrows;mhBrows=function(d){return is(d)?new Float32Array(MH.n):brows.apply(this,arguments);};
 const garments=mbGarments;mbGarments=function(d){const G=garments.apply(this,arguments);if(d?.alvaroBodyPreview)for(const q of G)if(q.k==='bot'){const f=q.f;q.f=(g,t,y,J,i)=>g===8?.43-t:f(g,t,y,J,i);}return G;};
 const skinBody=mhbBuild;mhbBuild=function(M,D,d,age,out){const r=skinBody.apply(this,arguments);if(!is(d)||!r||!HMB.skin)return r;const [a,b]=HMB.skin,start=HMB.r[0],ids=HMB.vx;
  for(let j=a;j<b;j++){const i=ids[j-start],g=MB.gc[i],x=MB.pos[i*3],y=MB.pos[i*3+1],z=MB.pos[i*3+2],v=j*10;let shade=1;
   if(g===6||g===5)shade=.94+.035*Math.sin(x*120+y*180)*Math.sin(z*110);
   if(out.top==='bare'&&(g===0||g===4||g===5||g===8)){const chest=g===0&&y>MB.J.shL[1]-2.1&&y<MB.J.shL[1]-.5&&z>MB.J.hpL[2],hair=chest?Math.exp(-x*x/1.6):g===0?.08:.22;shade-=hair*.22*Math.pow(Math.max(0,Math.sin(x*137+y*73+z*99)),9);}
   for(let c=6;c<9;c++)M.v[v+c]*=shade;
  }return r;};
 const build=buildHuman;buildHuman=function(d,age){apply(d);const previous=HU.res;if(is(d))HU.res=Math.max(1.35,HU.res||1);try{const r=build.apply(this,arguments);if(is(d)&&r?.v){const V=r.v,S=r.stride;for(let i=0;i<V.length;i+=S){const mat=V[i+12]%32;if(mat===14){V[i+6]=.18;V[i+7]=.105;V[i+8]=.065;}if(mat===0&&Math.floor(V[i+9])===2){const n=.985+.015*Math.sin(V[i]*1700+V[i+1]*1300);for(let c=6;c<9;c++)V[i+c]*=n;}}}return r;}finally{HU.res=previous;}};
 HH.on('drawHumanMesh:before',d=>{const pr=huProg();if(pr.u.uAlvaro){gl.useProgram(pr.p);gl.uniform1f(pr.u.uAlvaro,is(d)?1:0);if(is(d)&&pr.u.uAlvaroBrow){const tx=browTex();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tx);gl.uniform1i(pr.u.uAlvaroBrow,3);gl.activeTexture(gl.TEXTURE0);}}},{id:'alvaro:surface-detail',owner:'codex',order:235000});
 HH.on('poseBones:pose',(A,D,d,o)=>{if(!is(d)||o.fight||o.sit||o.swim||o.riding||o.riverBath||o.carry||o.climb||CINE84.on)return;if(A.T1)A.T1[0]+=.014;},{id:'alvaro:working-posture',owner:'codex',order:235000});
 if(CHARLAB.on&&new URLSearchParams(location.search).has('alvaro')){const init=()=>{if(!CHARLAB.ready)return requestAnimationFrame(init);CHARLAB.alvaroReference=true;const p=CHARLAB.people[0],d=castDNA112('pc.founder','m');p.dn=d;p.age=23;p.e.v.dna=d;p.e.v.name='Don Álvaro';p.e.v.age=23;CHARLAB.set({subject:0,view:'head',state:'idle-neutral',hud:false});const kind=new URLSearchParams(location.search).get('alvaro');if(kind==='body'){d.alvaroBodyPreview=true;for(const k of Object.keys(d.out))d.out[k]={...d.out[k],top:'bare',bottom:'trousers',botC:0,head:'none',shoes:'bare',belt:false,cloak:false};d._v++;CHARLAB.view='full';}};requestAnimationFrame(init);}
 return{is,apply,colors:C,version,browPaint,lock};
})();

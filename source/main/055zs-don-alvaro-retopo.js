/* Don Álvaro: experimental native-topology fitting to the supplied Meshy body.
   Source: Meshy_AI_Character_Reference_Sheet_20261213_generate.fbx, measured in its
   upright rest frame (x lateral, y vertical, z anterior). The source wears trousers
   and boots; only its exposed torso and arms inform this pass. No imported head,
   clothing, weights or material are substituted. Native face/neck weld, 56-bone
   rig, hands, garment generation and DNA colours remain authoritative. */
(function () {
  const T = [[.20,.138,.1187,-.0661],[.225,.1361,.116,-.07],[.25,.1322,.1168,-.0748],[.275,.1324,.1135,-.0813],[.30,.1387,.1175,-.0884],[.325,.147,.1187,-.097],[.35,.1786,.1169,-.1061],[.375,.1777,.1184,-.1173],[.40,.1869,.1151,-.1273],[.425,.1866,.1076,-.1375],[.45,.1873,.1112,-.1481],[.475,.1883,.1089,-.153],[.50,.1883,.1011,-.1543],[.525,.1875,.0899,-.1528],[.55,.1878,.0775,-.1486],[.575,.1783,.0626,-.1418]];
  const A = [[.025,.0505,.0675],[.075,.0569,.0754],[.125,.0815,.0888],[.175,.0991,.1042],[.225,.1004,.1146],[.275,.0953,.0979],[.325,.0847,.1151],[.375,.0781,.1273],[.425,.0634,.1302],[.475,.0600,.1361],[.525,.0563,.1474]];
  const cache = new WeakMap(), report = { fitted: 0, error: null, mode: 'Meshy silhouette / native topology' };
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const ease = v => { v=clamp(v,0,1); return v*v*(3-2*v); };
  function interp(rows,y,k) {
    if(y<=rows[0][0]) return rows[0][k];
    for(let i=1;i<rows.length;i++) if(y<=rows[i][0]) { const a=rows[i-1],b=rows[i]; return a[k]+(b[k]-a[k])*(y-a[0])/(b[0]-a[0]); }
    return rows[rows.length-1][k];
  }
  function founder(dn,age) {
    if(typeof window!=='undefined' && window.ALVARO_MESH?.ready) return false; // Full supplied mesh owns the founder after loading.
    try { return FAM.castId112==='pc.founder' && FAM.dna && dn && dn.uid===FAM.dna.uid && (dn.frame??1)>.5 && age>=18 && !dn.casMade && !dn.scan1193 && !dn.photo; } catch (_) { return false; }
  }
  function bounds(P,select,y,step) {
    for(const mult of [1,2,4]) {
      let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,n=0;
      for(let i=0;i<MB.n;i++) if(select(i) && Math.abs(P[i*3+1]-y)<=step*mult) {
        const x=P[i*3],z=P[i*3+2]; x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);n++;
      }
      if(n>=6 && x1>x0 && z1>z0) return [x0,x1,z0,z1];
    }
    return null;
  }
  function ratio(a,b) { return clamp(a/Math.max(.001,b),.78,1.27); }
  function normalise(P,old) {
    const N=new Float32Array(P.length),[start,count]=MB.R.b0;
    for(let t=start;t<start+count;t+=3) {
      const a=MB.idx[t]*3,b=MB.idx[t+1]*3,c=MB.idx[t+2]*3;
      const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      for(const i of [a,b,c]) { N[i]+=nx;N[i+1]+=ny;N[i+2]+=nz; }
    }
    let dot=0;for(let i=0;i<N.length;i++) dot+=N[i]*old[i];const sign=dot<0?-1:1;
    for(let i=0;i<N.length;i+=3) { const l=Math.hypot(N[i],N[i+1],N[i+2]); if(l<1e-9) {N[i]=old[i];N[i+1]=old[i+1];N[i+2]=old[i+2];} else { N[i]*=sign/l;N[i+1]*=sign/l;N[i+2]*=sign/l; } }
    return N;
  }
  function fit(S) {
    const P=new Float32Array(S.P),J=S.J,hip=J.hpL[1],shoulder=J.shL[1],span=shoulder-hip;
    if(!(span>0)) return S;
    const scale=span/.47, step=.018*scale, toY=y=>hip+(y-.08)*scale, toSource=y=>.08+(y-hip)/scale;
    const torso=i=>(MB.gc[i]===0 || MB.gc[i]===1) && MB.hv[i]<0;
    const tr=T.map(row=>{const b=bounds(S.P,torso,toY(row[0]),step);return b?[row[0],ratio(row[1]*2*scale,b[1]-b[0]),ratio((row[2]-row[3])*scale,b[3]-b[2]),(b[0]+b[1])*.5,(b[2]+b[3])*.5]:[row[0],1,1,0,0];});
    const arms=[];
    for(const side of ['L','R']) {
      const sh=J['sh'+side],el=J['el'+side],wr=J['wr'+side];if(!sh||!el||!wr||!(sh[1]>el[1]&&el[1]>wr[1])) continue;
      const sign=Math.sign(sh[0]),sel=i=>(MB.gc[i]===4||MB.gc[i]===5)&&Math.sign(S.P[i*3])===sign&&MB.hv[i]<0;
      const sy=y=>y>=.275?el[1]+(y-.275)/.25*(sh[1]-el[1]):wr[1]+(y-.025)/.25*(el[1]-wr[1]);
      const iy=y=>y>=el[1]?.275+.25*(y-el[1])/(sh[1]-el[1]):.025+.25*(y-wr[1])/(el[1]-wr[1]);
      const as=(sh[1]-wr[1])/.5;
      const ar=A.map(row=>{const b=bounds(S.P,sel,sy(row[0]),.022*as);return b?[row[0],ratio(row[1]*as,b[1]-b[0]),ratio(row[2]*as,b[3]-b[2]),(b[0]+b[1])*.5,(b[2]+b[3])*.5]:[row[0],1,1,0,0];});
      arms.push({sel,iy,ar});
    }
    let changed=0;
    for(let i=0;i<MB.n;i++) {
      if(MB.hv[i]>=0) continue; // MakeHuman shared head/neck vertices must remain exact.
      const o=i*3,y=S.P[o+1];let rows,u,w;
      if(torso(i)) { rows=tr;u=toSource(y);w=ease((u-.20)/.055)*ease((.575-u)/.065); }
      else { const arm=arms.find(a=>a.sel(i));if(!arm) continue;rows=arm.ar;u=arm.iy(y);w=ease((u-.025)/.07)*ease((.525-u)/.09); }
      if(!(w>0)) continue;
      const rx=interp(rows,u,1),rz=interp(rows,u,2),cx=interp(rows,u,3),cz=interp(rows,u,4);
      P[o]=cx+(P[o]-cx)*(1+(rx-1)*w);P[o+2]=cz+(P[o+2]-cz)*(1+(rz-1)*w);changed++;
    }
    if(!changed) return S;
    const N=normalise(P,S.N);for(let i=0;i<MB.n;i++) if(MB.hv[i]>=0) {const o=i*3;N[o]=S.N[o];N[o+1]=S.N[o+1];N[o+2]=S.N[o+2];}
    report.fitted++;report.lastVertices=changed;
    return Object.assign({},S,{P,N});
  }
  const original=mhbShape;
  mhbShape=function(dn,age) { const S=original.apply(this,arguments); if(!S||!founder(dn,age)) return S;
    try { let result=cache.get(S);if(!result){result=fit(S);cache.set(S,result);}return result; }
    catch(e){report.error=String(e&&e.message||e);return S;}
  };
  HH.donAlvaroMeshy={status:()=>Object.assign({},report)};
})();

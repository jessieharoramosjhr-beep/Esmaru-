/* ===================== STORYBOOK BUILDINGS: Nintendo style houses instead of block houses ===================== */
/* Town buildings are no longer drawn as stacks of blocks. The blocks are still there underneath, invisible,
   so collision, doors, beds and upgrades all keep working, but what you see is a modelled house in the
   style of Animal Crossing and Link's Awakening: soft pastel plaster, chunky rounded roofs with deep eaves,
   framed windows with shutters and flower boxes that glow warm at night, arched front doors with a lantern
   and a step, chimneys, and striped awnings on market stalls. Sites under construction show a timber frame
   and scaffolding that fill in as the builders work, instead of blocks popping in one by one. */
var skinCells=null;
const HS={buf:null,n:0,sig:'',t:0,cells:new Set(),prog:null};
const HS_PAL={
  plaster:[[.97,.92,.81],[.99,.87,.64],[.98,.80,.72],[.82,.91,.79],[.80,.87,.96],[.96,.82,.86]],
  planks:[[.86,.64,.40],[.80,.58,.37],[.95,.90,.78],[.80,.46,.38],[.64,.74,.56],[.90,.74,.50]],stone_brick:[[.84,.82,.76],[.80,.79,.75]],brick:[[.82,.47,.37],[.78,.42,.34]],
  log:[.56,.38,.23],beam:[.46,.30,.18],stone:[.76,.70,.64],plinth:[.63,.61,.57],
  thatch:[[.97,.80,.44],[.93,.74,.38],[.99,.85,.52]],shingle:[[.86,.34,.27],[.92,.52,.25],[.30,.56,.66],[.47,.41,.72],[.36,.62,.42]],slate:[[.33,.43,.60],[.41,.39,.54],[.29,.49,.52]],
  frame:[.98,.96,.90],glass:[.52,.72,.88],door:[[.58,.35,.21],[.36,.48,.62],[.52,.30,.30],[.38,.52,.36]],
  shutter:[[.36,.62,.42],[.32,.52,.78],[.82,.36,.32],[.92,.72,.32],[.62,.44,.74]],
  flower:[[.96,.36,.46],[.99,.86,.32],[.96,.62,.82],[.95,.96,.97],[.62,.50,.95]],leaf:[.36,.66,.32],
  awning:[[.90,.32,.30],[.30,.55,.80],[.35,.65,.40],[.92,.66,.25]],cream:[.98,.95,.86],wood:[.72,.52,.32],raw:[.86,.70,.48]};
const hsHash=n=>{n=Math.imul(n|0,2654435761)>>>0;n=(n^(n>>>15))>>>0;return(n%10007)/10007};
const hsPick=(a,s)=>a[Math.floor(s*a.length)%a.length];
function hsStyle(lot){const d=BP_DEF[lot.plan];if(!d||!d.lin||!LINS[d.lin])return null;const L=LINS[d.lin];return L.levels[d.lvl||0]||null}
function houseSkinned(lot){return !!(lot&&S.story!==false&&lot.plan&&hsStyle(lot))}
/* ---------- geometry, in the lot's own frame: u across the front, v from back (0) to front (D), y up ---------- */
function hsMesh(lot,stO,dO){const d=dO||BP_DEF[lot.plan],st=stO||hsStyle(lot);const V=[];const W=lot.W,D=lot.D,X=lot.x,Z=lot.z,R=lot.rot&3;
  const T=(u,y,v)=>R===0?[X+u,y,Z+v]:R===2?[X+W-u,y,Z+D-v]:R===1?[X+v,y,Z+W-u]:[X+D-v,y,Z+u];
  const N=(a,b,c)=>R===0?[a,b,c]:R===2?[-a,b,-c]:R===1?[c,b,-a]:[-c,b,a];
  const pv=(p,n,c,e)=>{const w=T(p[0],p[1],p[2]);V.push(w[0],w[1],w[2],n[0],n[1],n[2],c[0],c[1],c[2],e||0)};
  const quad=(a,b,c,dd,n,col,e,cb)=>{const nn=N(...n);const cB=cb||col;pv(a,nn,col,e);pv(b,nn,col,e);pv(c,nn,cB,e);pv(a,nn,col,e);pv(c,nn,cB,e);pv(dd,nn,cB,e)};
  const tri=(a,b,c,n,col)=>{const nn=N(...n);pv(a,nn,col);pv(b,nn,col);pv(c,nn,col)};
  const dk=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
  /* a box with soft fake shading: the bottom of each side is a little darker, like ambient occlusion */
  const box=(u0,y0,v0,u1,y1,v1,col,ao)=>{const lo=ao===false?col:dk(col,.84);
    quad([u0,y1,v0],[u1,y1,v0],[u1,y1,v1],[u0,y1,v1],[0,1,0],col);quad([u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1],[0,-1,0],dk(col,.7));
    quad([u0,y1,v1],[u1,y1,v1],[u1,y0,v1],[u0,y0,v1],[0,0,1],col,0,lo);quad([u1,y1,v0],[u0,y1,v0],[u0,y0,v0],[u1,y0,v0],[0,0,-1],col,0,lo);
    quad([u1,y1,v1],[u1,y1,v0],[u1,y0,v0],[u1,y0,v1],[1,0,0],col,0,lo);quad([u0,y1,v0],[u0,y1,v1],[u0,y0,v1],[u0,y0,v0],[-1,0,0],col,0,lo)};
  const cyl=(u,v,y0,y1,r,col,seg)=>{seg=seg||8;for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,am=(a0+a1)/2;const p=a=>[u+Math.cos(a)*r,v+Math.sin(a)*r];const A=p(a0),B2=p(a1);
    quad([A[0],y1,A[1]],[B2[0],y1,B2[1]],[B2[0],y0,B2[1]],[A[0],y0,A[1]],[Math.cos(am),0,Math.sin(am)],col,0,dk(col,.85));tri([u,y1,v],[A[0],y1,A[1]],[B2[0],y1,B2[1]],[0,1,0],col)}};
  const hcyl=(u,y,v0,v1,rr,col,seg)=>{seg=seg||8;for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,am=(a0+a1)/2;const A=[u+Math.cos(a0)*rr,y+Math.sin(a0)*rr],B2=[u+Math.cos(a1)*rr,y+Math.sin(a1)*rr];
    quad([A[0],A[1],v0],[B2[0],B2[1],v0],[B2[0],B2[1],v1],[A[0],A[1],v1],[Math.cos(am),Math.sin(am),0],Math.sin(am)<-.2?dk(col,.75):col);tri([u,y,v0],[A[0],A[1],v0],[B2[0],B2[1],v0],[0,0,-1],col);tri([u,y,v1],[A[0],A[1],v1],[B2[0],B2[1],v1],[0,0,1],col)}};
  const sph=(u,y,v,rx,ry,col)=>{const R2=5,S2=8;for(let i=0;i<R2;i++){const a0=Math.PI*i/R2,a1=Math.PI*(i+1)/R2;for(let j=0;j<S2;j++){const b0=6.2832*j/S2,b1=6.2832*(j+1)/S2;const P2=(a,b)=>[u+Math.sin(a)*Math.cos(b)*rx,y+Math.cos(a)*ry,v+Math.sin(a)*Math.sin(b)*rx];const nm=[Math.sin((a0+a1)/2)*Math.cos((b0+b1)/2),Math.cos((a0+a1)/2),Math.sin((a0+a1)/2)*Math.sin((b0+b1)/2)];quad(P2(a0,b0),P2(a1,b0),P2(a1,b1),P2(a0,b1),nm,i>2?dk(col,.85):col)}}};
  /* a sloped slab with thickness, for roofs and awnings: four top corners, pushed down by t */
  const slab=(a,b,c,dd,t,col,edge)=>{const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[dd[0]-a[0],dd[1]-a[1],dd[2]-a[2]];let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];const l=Math.hypot(...n)||1;n=n.map(q=>q/l);if(n[1]<0)n=n.map(q=>-q);
    const dn=p=>[p[0]-n[0]*t,p[1]-n[1]*t,p[2]-n[2]*t];const A2=dn(a),B2=dn(b),C2=dn(c),D2=dn(dd);const ec=edge||dk(col,.8);
    quad(a,b,c,dd,n,col);quad(A2,B2,C2,D2,n.map(q=>-q),dk(col,.6));
    for(const[p,q,r2,s2]of[[a,b,B2,A2],[b,c,C2,B2],[c,dd,D2,C2],[dd,a,A2,D2]]){const m=[(p[0]+q[0])/2-(a[0]+c[0])/2,0,(p[2]+q[2])/2-(a[2]+c[2])/2];const ml=Math.hypot(m[0],m[2])||1;quad(p,q,r2,s2,[m[0]/ml,0,m[2]/ml],ec)}};
  /* things on a wall face: side 0 back (v=0), 1 right (u=W), 2 front (v=D), 3 left (u=0); a = distance along the wall */
  const FN=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]];
  const onFace=(side,a,y,off)=>side===0?[W-a,y,-off]:side===1?[W+off,y,a]:side===2?[a,y,D+off]:[-off,y,a];
  const faceRect=(side,a0,a1,y0,y1,off,col,e)=>{const n=FN[side];const p=(a,y)=>onFace(side,a,y,off);quad(p(a0,y1),p(a1,y1),p(a1,y0),p(a0,y0),n,col,e)};
  const faceBox=(side,a0,a1,y0,y1,o0,o1,col)=>{const P=(a,o)=>onFace(side,a,0,o);const p0=P(a0,o0),p1=P(a1,o1);box(Math.min(p0[0],p1[0]),y0,Math.min(p0[2],p1[2]),Math.max(p0[0],p1[0]),y1,Math.max(p0[2],p1[2]),col)};
  const sideLen=s=>s%2===0?W:D;
  const sd=hsHash(lot.id*7+3),sd2=hsHash(lot.id*13+5),sd3=hsHash(lot.id*31+11);
  const y0=lot.y+1,F=st.F||1,H=F*STOREY-1,yw=y0+H;
  const site=lot.state==='site';let p=1;if(site){const bp=bps.find(b=>b.id===lot.bpid);if(bp&&bp.list.length){let n=0;for(const x of bp.done)if(x)n++;p=n/bp.list.length}else p=.05;if(lot.upg)p=.6+.4*p}
  const PT=lot.paint||{};const wallMat=st.wall||'plaster';let wallCol=wallMat==='plaster'?hsPick(HS_PAL.plaster,sd):hsPick(HS_PAL[wallMat]||HS_PAL.plaster,sd);
  const topMat=st.top||null;const topCol=topMat?(topMat==='plaster'?hsPick(HS_PAL.plaster,sd2):hsPick(HS_PAL[topMat]||HS_PAL.plaster,sd2)):wallCol;
  const cornerCol=st.corner==='log'?HS_PAL.log:st.corner==='stone_brick'?HS_PAL.stone:st.corner==='brick'?HS_PAL.brick[0]:HS_PAL.beam;
  if(PT.w!=null&&typeof PAINT!=='undefined')wallCol=PAINT.w[PT.w];const roofMat=st.roof||'thatch';const roofCol=PT.r!=null&&typeof PAINT!=='undefined'?PAINT.r[PT.r]:hsPick(HS_PAL[roofMat]||HS_PAL.shingle,sd3);
  const accent=hsPick(HS_PAL.shutter,sd2),doorCol=PT.d!=null&&typeof PAINT!=='undefined'?PAINT.d[PT.d]:hsPick(HS_PAL.door,sd3);
  /* foundation */
  box(-.12,y0-.75,-.12,W+.12,y0+.28,D+.12,HS_PAL.plinth);
  /* a little garden: round bushes and flowers hugging the walls */
  if(lot.state==='done'&&!st.open){const G=[[-.32,D-.55],[W+.32,D-.55],[-.32,D*.4],[W+.32,D*.3]];for(let k=0;k<G.length;k++){const[gu,gv]=G[k];if(D<4&&k>=2)continue;if(hsHash(lot.id*3+k)<.25)continue;
    const gc=k%2?[.30,.58,.28]:[.36,.64,.30];sph(gu,y0+.12,gv,.32,.3,gc);for(let m=0;m<3;m++){const fc=hsPick(HS_PAL.flower,hsHash(lot.id*7+k*5+m));const aa=m*2.1+k;sph(gu+Math.cos(aa)*.2,y0+.32+m*.03,gv+Math.sin(aa)*.2,.07,.07,fc)}}}
  if(st.open){/* market stall: posts, a counter and a striped awning */
    const Hh=(st.H||3);for(const[u,v]of[[.25,.25],[W-.25,.25],[.25,D-.25],[W-.25,D-.25]])cyl(u,v,y0+.28,y0+Hh,.16,HS_PAL.wood);
    if(p>.4)box(.5,y0+.28,D-1.2,W-.5,y0+1.15,D-.6,HS_PAL.wood);
    if(p>.7){const st1=hsPick(HS_PAL.awning,sd),n=Math.max(2,Math.round(W/.8));for(let k=0;k<n;k++){const u0=-.3+(W+.6)*k/n,u1=-.3+(W+.6)*(k+1)/n;const c=k%2?HS_PAL.cream:st1;
      slab([u0,y0+Hh+.9,D*.45],[u1,y0+Hh+.9,D*.45],[u1,y0+Hh,D+.5],[u0,y0+Hh,D+.5],.08,c);slab([u0,y0+Hh+.9,D*.45],[u1,y0+Hh+.9,D*.45],[u1,y0+Hh,-.5],[u0,y0+Hh,-.5],.08,c)}}
    return V}
  const wallTop=site?y0+.28+(H-.28)*clamp((p-.08)/.62,0,1):yw;const stoneBase=!site&&!st.open&&wallMat==='plaster'&&F>1&&hsHash(lot.id*23+1)<.42;const chapelLike=/chapel|church|abbey|shrine/.test(String(lot.plan)+' '+(d.fkey||'')+' '+(d.kind||''));
  /* walls, storey by storey, the upper ones in the "top" material */
  for(let f=0;f<F;f++){const a=y0+(f===0?.28:f*STOREY),b=Math.min(wallTop,y0+(f+1)*STOREY-(f===F-1?1:0));if(b<=a)break;box(0,a,0,W,b,D,f===0&&stoneBase?HS_PAL.stone:(f>0&&topMat?topCol:wallCol))}
  /* corner posts and storey bands (the overhanging jetty of a timber house) */
  const postTop=site?Math.max(wallTop,y0+H*Math.min(1,p*2.2)):yw;
  for(const[u,v]of[[0,0],[W,0],[0,D],[W,D]]){if(st.corner==='log')cyl(u,v,y0+.2,postTop,.2,cornerCol);else box(u-.16,y0+.2,v-.16,u+.16,postTop,v+.16,site&&postTop>wallTop?HS_PAL.raw:cornerCol)}
  for(let f=1;f<F;f++){const y=y0+f*STOREY-.22;if(y<wallTop)box(-.1,y,-.1,W+.1,y+.3,D+.1,cornerCol)}
  if(!site||wallTop>=yw-.01)box(-.1,yw-.28,-.1,W+.1,yw,D+.1,cornerCol);
  /* v35 timber framing: sill rails, studs and corner braces of dark oak on every storey */
  if(!site&&!st.open&&wallMat!=='stone_brick'&&wallMat!=='brick'&&wallMat!=='log'){const bc=HS_PAL.beam;for(let side=0;side<4;side++){const Ls=sideLen(side);for(let f=0;f<F;f++){if(f===0&&stoneBase)continue;const a=y0+(f===0?.28:f*STOREY),b=Math.min(yw,y0+(f+1)*STOREY-(f===F-1?1:0));if(b<=a+.4)continue;
    faceBox(side,0,Ls,a,a+.16,0,.06,bc);const n=Math.max(1,Math.round(Ls/1.3));for(let i=1;i<n;i++){const u=Ls*i/n;faceBox(side,u-.07,u+.07,a,b,0,.06,bc)}
    if(Ls>2){const sp=Math.min(Ls*.3,1.1);const br=(u0,u1)=>{const pp=(u,yy)=>onFace(side,u,yy,.07);quad(pp(u0,a+.16),pp(u0+.16,a+.16),pp(u1+.16,b-.05),pp(u1,b-.05),FN[side],bc)};br(.12,.12+sp);br(Ls-.28,Ls-.28-sp)}}}}
  /* windows: frame, glass that glows at night, a cross, shutters and a flower box */
  const dU=(lot.doorU??(W>>1))+.5;
  const win=(side,a,yb,w,h)=>{if(yb+h>wallTop)return;faceRect(side,a-w/2-.1,a+w/2+.1,yb-.1,yb+h+.1,.025,HS_PAL.frame);faceRect(side,a-w/2,a+w/2,yb,yb+h,.04,HS_PAL.glass,1);
    faceRect(side,a-.035,a+.035,yb,yb+h,.05,HS_PAL.frame);faceRect(side,a-w/2,a+w/2,yb+h/2-.035,yb+h/2+.035,.05,HS_PAL.frame);
    if(w>=.55){faceRect(side,a-w/2-.36,a-w/2-.1,yb,yb+h,.035,accent);faceRect(side,a+w/2+.1,a+w/2+.36,yb,yb+h,.035,accent);
      faceBox(side,a-w/2-.08,a+w/2+.08,yb-.32,yb-.1,0,.26,HS_PAL.wood);const nf=3;for(let k=0;k<nf;k++){const fa=a-w/2+.1+(w-.2)*(k+.5)/nf;const fc=hsPick(HS_PAL.flower,hsHash(lot.id*5+side*17+k));faceBox(side,fa-.09,fa+.09,yb-.1,yb+.06,.05,.2,k%2?HS_PAL.leaf:fc)}}};
  for(let f=0;f<F;f++){const yb=y0+f*STOREY+(f===0?1.05:.85);for(let side=0;side<4;side++){const L=sideLen(side);
      if(side===2&&f===0){if(W>=4){win(side,dU-1.7,yb,.7,.85);if(dU+1.7<W-.4)win(side,dU+1.7,yb,.7,.85)}continue}
      if(L<=2.5){if(side===1||side===3||(side===2&&f>0))win(side,L/2,yb+.1,.55,.6);continue}
      const n=Math.max(1,Math.floor((L-.6)/2.2));for(let k=0;k<n;k++)win(side,L*(k+.5)/n,yb,.72,.88)}}
  /* the front door: arched, with a step, a little awning and a lantern */
  if(wallTop>y0+2.3){const w=.46,yb=y0+.28,yt=y0+1.78;faceRect(2,dU-w-.1,dU+w+.1,yb,yt,.02,HS_PAL.frame);faceRect(2,dU-w,dU+w,yb,yt,.04,doorCol);
    const seg=8;for(let k=0;k<seg;k++){const a0=Math.PI*k/seg,a1=Math.PI*(k+1)/seg;const P=(r,a)=>onFace(2,dU+Math.cos(a)*r,yt+Math.sin(a)*r,.04);const Q=(r,a)=>onFace(2,dU+Math.cos(a)*r,yt+Math.sin(a)*r,.02);
      tri(onFace(2,dU,yt,.04),P(w,a0),P(w,a1),[0,0,1],doorCol);quad(Q(w+.1,a0),Q(w+.1,a1),Q(w,a1),Q(w,a0),[0,0,1],HS_PAL.frame)}
    faceBox(2,dU+.22,dU+.32,y0+.9,y0+1.0,.04,.1,[.9,.75,.3]);
    box(dU-.75,y0-.2,D,dU+.75,y0+.3,D+.55,HS_PAL.stone);
    slab([dU-.85,y0+2.75,D],[dU+.85,y0+2.75,D],[dU+.85,y0+2.45,D+.7],[dU-.85,y0+2.45,D+.7],.1,roofCol);
    faceBox(2,dU+.78,dU+1.0,y0+1.75,y0+2.08,.02,.24,[1,.86,.5]);}
  if(st.sign&&!site&&wallTop>y0+2.8){const sx=Math.min(W-.55,dU+1.45);faceBox(2,sx-.42,sx+.42,y0+2.05,y0+2.75,.03,.1,HS_PAL.wood);faceRect(2,sx-.28,sx+.28,y0+2.17,y0+2.63,.105,st.sign,st.signGlow?1:0);if(st.cross){faceRect(2,sx-.06,sx+.06,y0+2.2,y0+2.6,.11,[.92,.2,.2]);faceRect(2,sx-.18,sx+.18,y0+2.34,y0+2.46,.11,[.92,.2,.2])}}
  /* phase 2: life at the front door (barrels, crates, a bench), and a bell tower on chapels */
  if(!site&&!st.open){const r1=hsHash(lot.id*41+3),r2=hsHash(lot.id*43+9),r3=hsHash(lot.id*47+1);const free=a=>Math.abs(a-dU)>1.05&&a>.45&&a<W-.45;const wd=HS_PAL.wood,hoop=dk(HS_PAL.wood,.55);
    if(r1<.55){const a=dU+(r1<.28?-1.35:1.35);if(free(a)){cyl(a,D+.34,y0+.02,y0+.8,.27,wd,10);box(a-.29,y0+.18,D+.05,a+.29,y0+.25,D+.63,hoop);box(a-.29,y0+.57,D+.05,a+.29,y0+.64,D+.63,hoop)}}
    if(r2<.42){const a=r2<.21?.8:W-.8;if(free(a)){box(a-.33,y0+.02,D+.06,a+.33,y0+.52,D+.62,HS_PAL.raw);box(a-.34,y0+.24,D+.05,a+.34,y0+.3,D+.63,hoop)}}
    if(r3<.38&&W>=4){const a=dU+(r3<.19?1.95:-1.95);if(free(a)){box(a-.6,y0+.38,D+.1,a+.6,y0+.46,D+.44,wd);box(a-.55,y0+.02,D+.14,a-.47,y0+.38,D+.4,hoop);box(a+.47,y0+.02,D+.14,a+.55,y0+.38,D+.4,hoop)}}}
  /* the yard behind: a wattle fence along the back of the plot */
  if(!site&&!st.open&&!chapelLike&&W>=2.5){const pc=dk(HS_PAL.wood,.8),wc=[.36,.29,.2];const n=Math.max(2,Math.round((W+.2)/.9));for(let k=0;k<=n;k++){const u=-.1+(W+.2)*k/n;box(u-.05,y0-.1,-.26,u+.05,y0+.95,-.16,pc)}
    for(const yy of[.3,.55,.8])box(-.1,y0+yy-.07,-.25,W+.1,y0+yy+.07,-.17,wc)}
  /* yard life by wealth: woodpiles, middens for the poor, washing for the middling, barrels for the better off */
  if(!site&&!st.open&&!chapelLike&&W>=2){const tr=(d&&d.tier)||1,hr=k=>hash3(lot.x,lot.z,k,7);
    if(hr(1)<.8){const u0=.2+hr(2)*Math.max(0,W-1.6);for(let r=0;r<3;r++)for(let c=0;c<4-r;c++){const uu=u0+c*.3+r*.15;box(uu,y0+r*.22,-.17,uu+.28,y0+r*.22+.22,-.01,(c+r)%2?[.34,.25,.16]:[.52,.41,.28])}}
    if(tr<=1&&hr(3)<.85){const u=Math.max(.1,W-.9-hr(4)*.5);box(u,y0-.05,-.19,u+.7,y0+.2,-.01,[.19,.16,.11]);box(u+.15,y0+.12,-.17,u+.5,y0+.3,-.02,[.23,.19,.12])}
    if(tr>=2&&tr<=3&&hr(5)<.7&&H>3){const u=.4+hr(6)*Math.max(0,W-1.2),y=y0+Math.min(H-.6,2.6);box(u,y,D,u+.05,y+.05,D+.9,[.3,.24,.16]);const cl=[[.55,.52,.46],[.42,.38,.33],[.5,.36,.3]];for(let k=0;k<3;k++){const vv=D+.2+k*.25;box(u-.18,y-.55,vv,u+.2,y,vv+.03,cl[k],false)}}
    if(tr>=3&&hr(7)<.6){const u=Math.max(.1,W-.55);box(u,y0,D+.05,u+.4,y0+.55,D+.45,[.33,.24,.15]);box(u+.02,y0+.2,D+.04,u+.38,y0+.26,D+.46,[.2,.2,.2])}}
  if(!site&&chapelLike){const u0=Math.max(.15,W-1.9),u1=W-.15,v0=.15,v1=Math.min(D-.15,1.9);const tt=yw+Math.max(2.4,W*.5)+2.2;box(u0,y0,v0,u1,tt,v1,HS_PAL.stone);
    for(const sd of[0,2]){faceRect(sd,sd===0?W-u1+.35:u0+.35,sd===0?W-u0-.35:u1-.35,tt-1.3,tt-.45,.03,[.05,.05,.05])}
    const cu=(u0+u1)/2,cv=(v0+v1)/2,sp=tt+2.6;for(const[a,b2,n]of[[[u0-.1,tt,v0-.1],[u1+.1,tt,v0-.1],[0,.4,-1]],[[u1+.1,tt,v0-.1],[u1+.1,tt,v1+.1],[1,.4,0]],[[u1+.1,tt,v1+.1],[u0-.1,tt,v1+.1],[0,.4,1]],[[u0-.1,tt,v1+.1],[u0-.1,tt,v0-.1],[-1,.4,0]]])tri(a,b2,[cu,sp,cv],n,HS_PAL.slate[0]);
    box(cu-.04,sp-.1,cv-.04,cu+.04,sp+.55,cv+.04,HS_PAL.beam);box(cu-.22,sp+.3,cv-.04,cu+.22,sp+.38,cv+.04,HS_PAL.beam)}
  /* the roof */
  if(site&&p<.7){/* scaffolding and a plank deck at the working height */
    const sc=HS_PAL.raw;for(const[u,v]of[[-.6,-.6],[W+.6,-.6],[-.6,D+.6],[W+.6,D+.6],[W/2,-.6],[W/2,D+.6]])box(u-.07,y0-.4,v-.07,u+.07,wallTop+1.4,v+.07,sc,false);
    box(-.7,wallTop+.25,-.7,W+.7,wallTop+.35,-.4,HS_PAL.wood);box(-.7,wallTop+.25,D+.4,W+.7,wallTop+.35,D+.7,HS_PAL.wood);return V}
  const crenel=st.crenel;
  if(crenel){box(-.15,yw,-.15,W+.15,yw+.4,D+.15,HS_PAL.stone);for(let k=0;k<=Math.floor(W);k+=1){if(k%2)continue;box(k-.1,yw+.4,-.2,k+.55,yw+1.1,.3,HS_PAL.stone);box(k-.1,yw+.4,D-.3,k+.55,yw+1.1,D+.2,HS_PAL.stone)}
    for(let k=0;k<=Math.floor(D);k+=2){box(-.2,yw+.4,k-.1,.3,yw+1.1,k+.55,HS_PAL.stone);box(W-.3,yw+.4,k-.1,W+.2,yw+1.1,k+.55,HS_PAL.stone)}return V}
  const o=.42,ov=.38,Rh=Math.max(1.15,Math.min(3.6,W*(d.dens?.58:.55))),sl=Rh/(W/2),eaveY=yw-o*sl,t=roofMat==='thatch'?.5:.28;
  if(site&&p<.9){/* rafters only */for(let v=0;v<=D;v+=1.2){slab([-o,eaveY,v],[W/2,yw+Rh,v],[W/2,yw+Rh,v+.14],[-o,eaveY,v+.14],.14,HS_PAL.raw);slab([W+o,eaveY,v],[W/2,yw+Rh,v],[W/2,yw+Rh,v+.14],[W+o,eaveY,v+.14],.14,HS_PAL.raw)}
    tri([0,yw,D],[W,yw,D],[W/2,yw+Rh-.1,D],[0,0,1],topCol);tri([0,yw,0],[W,yw,0],[W/2,yw+Rh-.1,0],[0,0,-1],topCol);return V}
  /* phase 2: some houses turn their eaves to the street instead of the gable */
  if(!d.dens&&!chapelLike&&W>=4&&D>=3&&hsHash(lot.id*19+7)<.45){const Rh2=Math.max(1.1,Math.min(3.2,D*.55)),sl2=Rh2/(D/2),eY=yw-o*sl2;const capC=roofMat==='thatch'?dk(roofCol,.9):dk(roofCol,.78);
    tri([0,yw,0],[0,yw,D],[0,yw+Rh2-.05,D/2],[-1,0,0],topCol);tri([W,yw,D],[W,yw,0],[W,yw+Rh2-.05,D/2],[1,0,0],topCol);
    slab([-ov,eY,-o],[W+ov,eY,-o],[W+ov,yw+Rh2,D/2+.02],[-ov,yw+Rh2,D/2+.02],t,roofCol,dk(roofCol,.72));slab([W+ov,eY,D+o],[-ov,eY,D+o],[-ov,yw+Rh2,D/2-.02],[W+ov,yw+Rh2,D/2-.02],t,roofCol,dk(roofCol,.72));
    box(-ov-.06,yw+Rh2-.12,D/2-.2,W+ov+.06,yw+Rh2+.16,D/2+.2,capC);if(Rh2>1.6)win(1,D/2,yw+Rh2*.25,.45,.45);
    if(d.fkey==='home'||d.cat==='home'||d.cat==='dense'||d.chimney){const cu=Math.max(.6,W*.22),cv=D/2;const top=yw+Rh2+.5;box(cu-.22,yw+Rh2-.7,cv-.22,cu+.22,top,cv+.22,HS_PAL.stone);box(cu-.3,top,cv-.3,cu+.3,top+.16,cv+.3,dk(HS_PAL.stone,.82))}
    return V}
  tri([0,yw,D],[W,yw,D],[W/2,yw+Rh-.05,D],[0,0,1],topCol);tri([0,yw,0],[W,yw,0],[W/2,yw+Rh-.05,0],[0,0,-1],topCol);
  slab([-o,eaveY,-ov],[-o,eaveY,D+ov],[W/2+.02,yw+Rh,D+ov],[W/2+.02,yw+Rh,-ov],t,roofCol,dk(roofCol,.72));
  slab([W+o,eaveY,D+ov],[W+o,eaveY,-ov],[W/2-.02,yw+Rh,-ov],[W/2-.02,yw+Rh,D+ov],t,roofCol,dk(roofCol,.72));
  const cap=roofMat==='thatch'?dk(roofCol,.9):dk(roofCol,.78);
  if(roofMat==='thatch'){hcyl(W/2,yw+Rh-.08,-ov,D+ov,.3,roofCol,12)}
  else{box(W/2-.2,yw+Rh-.12,-ov-.06,W/2+.2,yw+Rh+.16,D+ov+.06,cap);slab([-o-.02,eaveY+.02,-ov-.02],[-o-.02,eaveY+.02,D+ov+.02],[-o+.18,eaveY+.02+.2*sl,D+ov+.02],[-o+.18,eaveY+.02+.2*sl,-ov-.02],.3,HS_PAL.cream);slab([W+o+.02,eaveY+.02,D+ov+.02],[W+o+.02,eaveY+.02,-ov-.02],[W+o-.18,eaveY+.02+.2*sl,-ov-.02],[W+o-.18,eaveY+.02+.2*sl,D+ov+.02],.3,HS_PAL.cream)}
  if(Rh>1.9)win(2,W/2,yw+Rh*.28,.5,.5);
  /* chimney on homes, with a stone cap */
  if(d.fkey==='home'||d.cat==='home'||d.cat==='dense'||d.chimney){const cu=W/2+W*.2,cv=Math.max(.6,D*.28);const ry=yw+Rh*(1-Math.abs(cu-W/2)/(W/2));const top=yw+Rh+.45;box(cu-.22,ry-.3,cv-.22,cu+.22,top,cv+.22,HS_PAL.stone);box(cu-.3,top,cv-.3,cu+.3,top+.16,cv+.3,dk(HS_PAL.stone,.82))}
  return V}
/* ---------- which blocks to hide from the block renderer ---------- */
function hsCellsOf(lot){const st=hsStyle(lot);const d=BP_DEF[lot.plan];const top=lot.y+1+(d.h||8)+2;const out=[];for(const[x,z]of lotCells(lot))for(let y=lot.y+1;y<=Math.min(SY-1,top);y++)out.push(IDX(x,y,z));return out}
function hsSync(force){const now=performance.now();if(!force&&now-HS.t<400)return;HS.t=now;
  const L=lots.filter(houseSkinned);const X2=(typeof hallSkins==='function'?hallSkins():[]).concat(typeof valeSkins63==='function'?valeSkins63():[]);let sig=X2.map(h=>h.sig).join('');for(const l of L){let p='';if(l.state==='site'){const bp=bps.find(b=>b.id===l.bpid);if(bp){let n=0;for(const x of bp.done)if(x)n++;p=Math.floor(n/Math.max(1,bp.list.length)*12)}}sig+=l.id+':'+l.plan+':'+l.state+':'+p+':'+l.rot+':'+l.y+'|'}
  if(sig===HS.sig&&HS.buf)return;HS.sig=sig;HS.slots=L;
  const PARTS=[];let TOT=0;const cells=new Set();for(const h of X2){try{const m=hsMesh(h.lot,h.st,h.d);PARTS.push(m);TOT+=m.length;for(const c of h.cells||[])cells.add(c)}catch(e){console.warn('hall skin',e)}}for(let li=0;li<L.length;li++){const l=L[li];try{const m=hsMesh(l);hsSlot(m,li+1);PARTS.push(m);TOT+=m.length;for(const c of hsCellsOf(l))cells.add(c)}catch(e){console.warn('house skin',e)}}const V=new Float32Array(TOT);{let o=0;for(const m of PARTS){V.set(m,o);o+=m.length}}/* claudeA 119.3: one typed array, not a million pushes (300 ms to 30) */
  /* blocks that changed visibility need their chunks remeshed */
  const changed=[];for(const c of cells)if(!HS.cells.has(c))changed.push(c);for(const c of HS.cells)if(!cells.has(c))changed.push(c);
  HS.cells=cells;skinCells=cells;const seen=new Set();for(const i of changed){const y=(i/(SX*SZ))|0,r=i-y*SX*SZ,z=(r/SX)|0,x=r-z*SX;const k=(x>>4)+(z>>4)*NCX;if(!seen.has(k)){seen.add(k);dirtyChunks.add(k)}}
  if(!HS.buf)HS.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,HS.buf);gl.bufferData(gl.ARRAY_BUFFER,V,gl.DYNAMIC_DRAW);HS.n=V.length/10}
/* ---------- the shader: the same sky light as everything else, a soft sun from one side, and glowing windows ---------- */
function hsProg(){if(HS.prog)return HS.prog;HS.prog=mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute float aE;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vC;varying float vS,vD,vE;
uniform float uTmV;void main(){vec3 p=aPos;if(aE<-.01){float dd=length(aPos-uCam);float k=-aE*smoothstep(45.,12.,dd);float w=sin(uTmV*1.3+aPos.x*.9+aPos.z*.7)+.35*sin(uTmV*3.1+aPos.x*2.3+aPos.z*1.7);float gu=max(0.,sin(uTmV*.23+aPos.x*.05+aPos.z*.03)-.6)*4.;p.x+=k*.05*(w+gu);p.z+=k*.035*sin(uTmV*1.7+aPos.z*1.1+aPos.x*.4);p.y+=k*.012*(w+gu);}gl_Position=uVP*vec4(p,1.);vec3 n=normalize(aNor);vS=clamp(.70+.22*n.y+.16*max(dot(n,normalize(vec3(.5,.7,.35))),0.)-.04*abs(n.z),.5,1.08);vD=length(aPos-uCam);vC=aCol;vE=aE;}`,
`precision mediump float;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uSunF,uGlow,uTm;uniform sampler2D uLit;varying vec3 vC;varying float vS,vD,vE;${FOGF}
void main(){vec3 lit=max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)*vS;vec3 c=vC*lit;float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.12);if(vE>.5){float lt=texture2D(uLit,vec2((min(vE-1.,255.)+.5)/256.,.5)).r;float fl=.88+.12*sin(uTm*6.3+vE*3.7)*sin(uTm*2.9+vE*1.3);c=mix(c*(1.-.35*uGlow),vec3(1.,.72,.34)*(1.05+.35*lt)*fl,uGlow*lt);}gl_FragColor=vec4(post(c,vD),1.);}`);return HS.prog}
function drawHouses(sk,amb,fogNear,fogFar,fogCol){if(typeof lots==='undefined'||S.story===false)return;hsSync();if(!HS.n)return;const pr=hsProg();
  gl.useProgram(pr.p);{const uw=gl.getUniformLocation(pr.p,'uTmV');if(uw)gl.uniform1f(uw,(performance.now()/1000)%1000);}enableAttrs(pr.a.aPos,pr.a.aNor,pr.a.aCol,pr.a.aE);gl.bindBuffer(gl.ARRAY_BUFFER,HS.buf);
  gl.vertexAttribPointer(pr.a.aPos,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(pr.a.aNor,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(pr.a.aCol,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(pr.a.aE,1,gl.FLOAT,false,40,36);
  gl.uniformMatrix4fv(pr.u.uVP,false,mVP);gl.uniform3f(pr.u.uCam,camEx,camEy,camEz);gl.uniform3fv(pr.u.uSkyCol,sk.sc);gl.uniform1f(pr.u.uSkyLevel,sk.lvl);gl.uniform1f(pr.u.uAmb,amb);gl.uniform1f(pr.u.uSunF,1);
  gl.uniform1f(pr.u.uGlow,clamp(1-skyDay()*1.7,0,1));try{hsLitBind(pr)}catch(_){}setFogU(pr,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,HS.n);gl.enable(gl.CULL_FACE)}
/* ---------- homes of every size, from a one cell hut to a four by four manor ---------- */
/* Cities: Skylines grows buildings of every footprint from 1x1 to 4x4 cells. A cell here is 2 by 2 blocks. */
defLin('nook',{name:'Nook family',plot:[2,2],zone:1,cat:'home'},[
 {n:'Tiny Hut',lv:0,tier:1,wall:'planks',corner:'log',roof:'thatch',beds:1,rent:.5,lvb:-1,desc:'One cell, one room, one bed. The smallest home there is.'},
 {n:'Snug Cottage',lv:32,tier:2,wall:'plaster',corner:'beam',roof:'thatch',beds:2,rent:.8,lvb:0,needs:['water'],desc:'A one cell cottage with a round window. Cosy for two.'},
 {n:'Stone Nook',lv:50,tier:3,wall:'stone_brick',corner:'stone_brick',roof:'slate',beds:2,rent:1.2,lvb:1,needs:['water','market'],desc:'A tiny stone house under a slate cap.'}]);
defLin('pair',{name:'Narrow cottage family',plot:[2,4],zone:1,cat:'home'},[
 {n:'Narrow Hut',lv:0,tier:1,wall:'planks',corner:'log',roof:'thatch',beds:2,rent:.6,lvb:-1,desc:'One cell wide, two deep. Two beds end to end.'},
 {n:'Narrow Cottage',lv:34,tier:2,wall:'plaster',corner:'beam',roof:'shingle',beds:2,rent:1,lvb:0,needs:['water'],desc:'A slim plastered cottage with flower boxes.'},
 {n:'Narrow Stone House',lv:52,tier:3,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',beds:3,rent:1.4,lvb:2,needs:['water','market'],desc:'A tall thin house of stone. Three beds.'}]);
defLin('croft',{name:'Croft family',plot:[4,4],zone:1,cat:'home'},[
 {n:'Croft',lv:0,tier:1,wall:'planks',corner:'log',roof:'thatch',beds:2,rent:.8,lvb:-1,desc:'A square little croft, two cells by two.'},
 {n:'Plaster Croft',lv:30,tier:2,wall:'plaster',corner:'beam',roof:'thatch',beds:3,rent:1.1,lvb:0,needs:['water'],desc:'A bright plastered croft. Three beds.'},
 {n:'Shingled Croft',lv:44,tier:3,wall:'plaster',corner:'beam',roof:'shingle',beds:3,rent:1.5,lvb:2,needs:['water','market'],desc:'Shingles, shutters and window boxes.'},
 {n:'Stone Croft',lv:58,tier:4,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',F:2,beds:4,rent:2.1,lvb:3,needs:['water','market','safety'],desc:'Two storeys of stone. Four beds.'}]);
defLin('long',{name:'Longhouse family',plot:[4,6],zone:1,cat:'home'},[
 {n:'Longhouse',lv:0,tier:1,wall:'planks',corner:'log',roof:'thatch',beds:3,rent:.9,lvb:-1,desc:'Two cells wide and three deep. A big family under one long roof.'},
 {n:'Hall Longhouse',lv:36,tier:2,wall:'plaster',corner:'beam',roof:'thatch',beds:4,rent:1.3,lvb:1,needs:['water'],desc:'A plastered longhouse with a long hall. Four beds.'},
 {n:'Timber Longhouse',lv:48,tier:3,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',F:2,beds:5,rent:1.9,lvb:2,needs:['water','market'],desc:'A two storey timber longhouse. Five beds.'}]);
defLin('grange',{name:'Grange family',plot:[6,8],zone:1,cat:'home'},[
 {n:'Grange',lv:40,tier:3,wall:'plaster',corner:'beam',roof:'shingle',beds:4,rent:1.8,lvb:2,needs:['water','market'],desc:'Three cells by four. A farmer\'s grange with room to spare.'},
 {n:'Stone Grange',lv:58,tier:4,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',F:2,beds:6,rent:2.6,lvb:5,needs:['water','market','safety'],desc:'A grand stone grange. Six beds.'}]);
defLin('narrow',{name:'Narrow townhouse family',plot:[2,4],zone:6,dens:1,cat:'dense'},[
 {n:'Narrow Townhouse',lv:0,tier:2,wall:'planks',corner:'log',roof:'thatch',F:2,beds:3,rent:.7,lvb:-1,noSlab:true,needs:['water'],desc:'One cell wide and two storeys up. Three beds.'},
 {n:'Tall Townhouse',lv:38,tier:3,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',F:3,beds:5,rent:1,lvb:0,noSlab:true,needs:['water','health'],desc:'Three storeys on a single cell. Five beds.'}]);
defLin('terrace',{name:'Terrace family',plot:[4,4],zone:6,dens:1,cat:'dense'},[
 {n:'Terrace',lv:0,tier:2,wall:'planks',corner:'log',roof:'thatch',F:2,beds:5,rent:.8,lvb:-1,noSlab:true,needs:['water'],desc:'Two cells square, two storeys. Five beds.'},
 {n:'Plaster Terrace',lv:36,tier:3,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',F:3,beds:8,rent:1.1,lvb:0,noSlab:true,needs:['water','health'],desc:'Three storeys of plaster. Eight beds.'},
 {n:'Stone Terrace',lv:52,tier:4,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',F:3,beds:9,rent:1.5,lvb:3,noSlab:true,needs:['water','health','safety'],desc:'Stone terraces with slate roofs. Nine beds.'}]);
defLin('block',{name:'Courtyard block family',plot:[6,6],zone:6,dens:2,cat:'dense'},[
 {n:'Courtyard Block',lv:0,tier:3,wall:'planks',corner:'log',roof:'thatch',F:3,beds:10,rent:.7,lvb:-2,noSlab:true,needs:['water','health'],desc:'Three cells square and three storeys. Ten beds.'},
 {n:'Guild Block',lv:50,tier:4,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',F:4,beds:14,rent:1.2,lvb:1,noSlab:true,needs:['water','health','safety','refuse'],desc:'Four storeys of stone. Fourteen beds.'}]);
/* tiny homes have no room inside for the household marker, so it sits in the doorway */
{const _ch=closeHouse;closeHouse=function(bp,d,lot){_ch(bp,d,lot);if(!lotAnchor(lot)){const c=lw(lot,lot.doorU??(d.W>>1),d.D-1);if(c){const a=addProp('household',c[0],lot.y+1,c[1],0,{lot:lot.id});lot.props.push(a.id);a.room=houseRoom(a);a.cap=d.beds}}}}
/* growth picks from every size that fits the zoned land, small and large */
const HOME_SIZES={1:[['nook',2],['pair',2],['croft',3],['long',2],['rustic',3],['grange',1],['estate',1]],6:[['narrow',2],['terrace',3],['row',2],['block',1],['flats',1]]};
function homeChoices(kind){const out=[];for(const[lin,w]of HOME_SIZES[kind]||[]){const id=planId(lin,0);const d=BP_DEF[id];if(!d)continue;if(!isCreative()&&S.freeBuild62===false&&!S.cheatBuild&&town.level<d.tier)continue;
    if(lin==='estate'&&!(town.level>=4&&cellsLV(1)>=52))continue;if(lin==='flats'&&!(town.level>=3&&town.pop>=14))continue;if(lin==='grange'&&cellsLV(1)<40&&!S.cheatBuild)continue;out.push([id,w*(.5+Math.random())])}
  return out.sort((a,b)=>b[1]-a[1]).map(q=>q[0])}
{const _tg=tryGrow;tryGrow=function(kind){if(kind!==1&&kind!==6)return _tg(kind);
  if(!S.cheatBuild&&lots.filter(l=>l.state==='site'&&l.auto&&!l.upg).length>=(town.level>=3?3:2))return;
  for(const id of homeChoices(kind)){const d=BP_DEF[id];const af=townAfford(id,EFF_AUTO);if(!af.ok&&!S.cheatBuild){town.waitMat=af.msg;town.waitFor=d.label;continue}
    const lot=findLot(d.zoneKind||kind,d.W,d.D);if(!lot)continue;if(lot.y+1+d.h>=SY-2)continue;town.waitMat=null;lot.kind=d.zoneKind||kind;startPlanLot(lot,id);connectLot(lot);return}}}

/* ===================== NEIGHBOUR LIFE: emotes, conversations, relationships and gifts ===================== */
/* Humanoids use MakeHuman exclusively. Retired chibi geometry removed after tracing the active render routes. */
/* drawParts now knows round parts as well as rounded boxes */
drawParts=function(mdl,x,y,z,yaw,anim,mvf,o){o=o||{};setTRS(tC,x,y,z,yaw,1,1,1);let cur=0;
  const bind=k=>{if(cur===k)return;cur=k;gl.bindBuffer(gl.ARRAY_BUFFER,k===2?crownBuf:cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12)};
  for(const p of mdl){let rx=0,pivot=false;if(p.sw!==undefined||p.fix!==undefined||p.arm){pivot=true;rx=p.fix!==undefined?p.fix:(p.sw?Math.sin(anim)*.75*p.sw*mvf:0)}
    transM(tA,p.p[0],p.p[1]+(o.dy||0),p.p[2]+(o.dz||0));rotXm(tB,rx);mmul(tD,tA,tB);const k=p.sph?.5:1;setTRS(tA,0,pivot?-p.s[1]/2:0,0,0,p.s[0]*k,p.s[1]*k,p.s[2]*k);mmul(tB,tD,tA);mmul(tA,tC,tB);
    let c=p.c;if(p.tint===1&&o.tint)c=o.tint;else if(p.tint===2&&o.hat)c=o.hat;else if(p.hc&&o.coat)c=p.s[1]>.8&&p.sw?[o.coat[0]*.7,o.coat[1]*.7,o.coat[2]*.7]:o.coat;else if(o.cargo&&p.cargo)c=o.cargo;
    bind(p.sph?2:1);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],1);gl.uniform1f(progE.u.uEmit,p.em?1:0);gl.drawArrays(gl.TRIANGLES,0,(p.sph?crownV:cubeV).length/6)}
  bind(1)};

/* ---------- emotes over heads ---------- */
const EMO={list:new Map(),el:null,t:0};
function emote(e,icon,secs){if(!e||!e.v)return;EMO.list.set(e,{icon,until:performance.now()+(secs||3)*1000})}
function emoteFor(e){const v=e.v;const now=performance.now();const m=EMO.list.get(e);if(m&&m.until>now)return m.icon;if(m)EMO.list.delete(e);
  if(v.sleeping)return'';if(v.report)return'';
  const f=v.feel;if(f&&Math.hypot(e.x-P.x,e.z-P.z)<9){if(f.fear>=50)return'';if(f.anger>=50)return'';if(f.hurt>=45)return''}
  if(v.chatWith&&v.chatT>now)return v.chatIcon||'';
  if((v.mood||60)<28)return'';return''}
function emoteTick(){const now=performance.now();if(now-EMO.t<150)return;EMO.t=now;if(!EMO.el){EMO.el=document.createElement('div');EMO.el.id='emotes';document.body.appendChild(EMO.el)}
  if(!running||inMenu||(typeof IN!=='undefined'&&IN.on)){if(EMO.el.innerHTML)EMO.el.innerHTML='';return}
  const cx=bmOn?(bm.fx??P.x):P.x,cz=bmOn?(bm.fz??P.z):P.z,R=bmOn?Math.min(40,(bm.dist||30)*1.1):16;let h='',n=0;
  for(const e of villagers()){if(e.hidden||n>=14)continue;if(Math.hypot(e.x-cx,e.z-cz)>R)continue;const ic=emoteFor(e);if(!ic)continue;const s=toScreen(e.x,e.y+2.15,e.z);if(!s)continue;n++;
    h+=`<b style="left:${s[0]|0}px;top:${s[1]|0}px">${ic}</b>`}
  if(EMO.el.innerHTML!==h)EMO.el.innerHTML=h}

/* ---------- neighbours talk to each other ---------- */
const NREL={};const nkey=(a,b)=>a<b?a+'|'+b:b+'|'+a;
function nrel(a,b){const k=pair68(a,b);return LIFE68.relations[k]??NREL[nkey(a.v.name,b.v.name)]??0}
function addNrel(a,b,n){const k=pair68(a,b);LIFE68.relations[k]=clamp(nrel(a,b)+n,-50,50);return LIFE68.relations[k]}
const CHAT_ICONS=['','','','','','',''];
let nbT=0;function neighbourTick(dt){if(!running||!town.hall)return;nbT-=dt;if(nbT>0)return;nbT=1.6;const now=performance.now();
  const V=villagers().filter(e=>!e.hidden&&!e.v.sleeping&&!e.v.report&&!(e.v.chatT>now)&&!e.v.inside&&(e.v.age??30)>=4);
  for(let i=0;i<V.length;i++){const a=V[i];if(Math.random()>.35)continue;for(let j=i+1;j<V.length;j++){const b=V[j];if(b.v.chatT>now)continue;if(Math.hypot(a.x-b.x,a.z-b.z)>3.2)continue;
      const r=nrel(a,b);const clash=TRAIT_CLASH[traitsOf(a)[0]]===traitsOf(b)[0]||TRAIT_CLASH[traitsOf(a)[1]]===traitsOf(b)[1];
      const argue=r<-15||(clash&&Math.random()<.35)||(hasT(a,'grumpy')&&hasT(b,'grumpy')&&Math.random()<.4);
      const dur=4500+Math.random()*3500;for(const[x,y]of[[a,b],[b,a]]){x.v.chatWith=y.v.name;x.v.chatT=now+dur;faceTo(x,y.x-x.x,y.z-x.z,20,1);x.v.chatIcon=argue?'':pick(CHAT_ICONS);if(x.v.cur!=='work'){x.vx=0;x.vz=0}}
      const nr=addNrel(a,b,argue?-4:2.5);a.v.mood=clamp((a.v.mood||60)+(argue?-3:2),0,100);b.v.mood=clamp((b.v.mood||60)+(argue?-3:2),0,100);
      if(!argue&&nr>=30&&!(town.nfriends||[]).includes(nkey(a.v.name,b.v.name))){(town.nfriends=town.nfriends||[]).push(nkey(a.v.name,b.v.name));crier(a.v.name+' and '+b.v.name+' have become good friends.')}
      if(argue&&nr<=-30&&!(town.nfoes||[]).includes(nkey(a.v.name,b.v.name))){(town.nfoes=town.nfoes||[]).push(nkey(a.v.name,b.v.name));crier(a.v.name+' and '+b.v.name+' are not speaking to each other.')}
      /* gossip about you passes between them */
      if(!argue&&a.v.feel&&b.v.name){const fa=feel(a);if(fa.anger>40&&Math.random()<.5)bumpFeel(b,'anger',8,'heard',a.v.name);if(fa.warm>50&&Math.random()<.5)bumpFeel(b,'warm',5)}
      if(Math.hypot(a.x-P.x,a.z-P.z)<9&&Math.random()<.5)npcSay(a,dialogueAmbient83(a,b,argue),2400);
      break}}}
/* v102 lead fix · issue 4 (SYSTEMS-AUDIT 3.1, written by the lead in Sol's block): people who are chatting stand TALK_STAND102 apart.
   Ten times a second, a chatting pair closer than that is eased apart along the line between them, never into a wall,
   then turned to face each other. Runs as an HH hook, not a wrapper. */
const TALK_STAND102=1.2;let talkT102=0;
function talkSpace102(dt){if(!running||inMenu)return;talkT102+=(typeof dt==='number'&&dt<1)?dt:.016;if(talkT102<.1)return;const step=Math.min(.25,talkT102)*.9;talkT102=0;const now=performance.now();const V=villagers();
  for(const a of V){const v=a.v;if(!v||!v.chatWith||!(v.chatT>now)||a.hidden||v.inside||v.sleeping)continue;const b=V.find(o=>o!==a&&o.v&&o.v.name===v.chatWith);if(!b||b.hidden||!(b.v.chatT>now)||v.name>b.v.name)continue;
    let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>=TALK_STAND102-.04||Math.abs((a.y||0)-(b.y||0))>1.5)continue;if(d<.01){const yw=a.yaw||0;dx=-Math.sin(yw);dz=-Math.cos(yw)}else{dx/=d;dz/=d}
    const need=(TALK_STAND102-d)/2,mv=Math.min(need,step),ok=(e,x,z)=>standOK(Math.floor(x),Math.floor(e.y+.05),Math.floor(z));
    let ma=mv,mb=mv;if(!ok(a,a.x-dx*ma,a.z-dz*ma)){ma=0;mb=Math.min(need*2,step*2)}if(mb>0&&!ok(b,b.x+dx*mb,b.z+dz*mb)){mb=0;ma=Math.min(need*2,step*2);if(!ok(a,a.x-dx*ma,a.z-dz*ma))ma=0}
    a.x-=dx*ma;a.z-=dz*ma;b.x+=dx*mb;b.z+=dz*mb;
    d=Math.hypot(b.x-a.x,b.z-a.z);if(d<1.0){const sx=-dz,sz=dx;const trySide=(e,sgn)=>{const nx=e.x+sx*sgn*.45,nz=e.z+sz*sgn*.45;if(ok(e,nx,nz)){e.x=nx;e.z=nz;return true}return false};
      if(!trySide(a,1))trySide(a,-1);if(!trySide(b,-1))trySide(b,1)}
    const unstick=e=>{if(typeof standOK==='function'&&!standOK(Math.floor(e.x),Math.floor(e.y+.05),Math.floor(e.z))){if(typeof accessStand63==='function'){const p=accessStand63(Math.floor(e.x),Math.floor(e.z),e.y);if(p){e.x=p.x;e.z=p.z;e.y=p.y}}}};
    unstick(a);unstick(b);
    faceTo(a,b.x-a.x,b.z-a.z,20,1);faceTo(b,a.x-b.x,a.z-b.z,20,1)}}
HH.on('neighbourTick:after',talkSpace102,{id:'talkSpace102',owner:'sol',order:102});
/* tapping two friends: the bar shows how they get on */
function neighbourHTML(e){return relationRows68(e).slice(0,4).map(({e:o,r})=>o.v.name+(r>=30?' (good friend)':r>=10?' (friend)':r<=-30?' (enemy)':' (rival)')).join(', ')}

/* ---------- gifts: everyone has favourites ---------- */
const GIFT_KIND=id=>{const it=ITEMS[id];if(!it)return'junk';if(id==='berries')return'sweet';if(id==='bread'||id==='cooked_meat')return'hearty';if(id==='wheat'||id==='raw_meat')return'raw';
  if(/glass|iron_ingot|gold|gem|crystal|lantern/.test(id))return'shiny';if(/^cl_|rope|thatch|wool|bed/.test(id))return'cozy';if(/sapling|flower|tulip|rose/.test(id))return'flower';
  if(/log|planks|cobble|stone|brick|beam|wfloor|stake/.test(id))return'build';if(it.kind==='tool')return'tool';return'junk'};
const GIFT_NAMES={sweet:'something sweet',hearty:'a hearty meal',raw:'farm goods',shiny:'shiny things',cozy:'cosy things for the home',flower:'flowers and saplings',build:'good building stuff',tool:'a fine tool',junk:'odds and ends'};
function prefsOf(e){const v=e.v;if(v.prefs)return v.prefs;const K=['sweet','hearty','raw','shiny','cozy','flower','build','tool'];let h=0;for(const ch of v.name)h=(h*31+ch.charCodeAt(0))>>>0;
  const r=k=>K[(h>>>(k*3))%K.length];let love=r(0);if(hasT(e,'greedy'))love='shiny';else if(hasT(e,'cheerful')&&h%3===0)love='sweet';else if(hasT(e,'pious')&&h%2===0)love='cozy';else if(hasT(e,'romantic')&&h%2===1)love='flower';
  let like=[r(1),r(2)].filter(k=>k!==love);let hate=r(3);if(hate===love||like.includes(hate))hate='junk';if(hasT(e,'grumpy')&&love!=='sweet')hate='sweet';v.prefs={love,like,hate};return v.prefs}
function giftReact(e,id){const P2=prefsOf(e);const k=GIFT_KIND(id);if(k===P2.love)return 3;if(P2.like.includes(k))return 2;if(k===P2.hate)return 0;if(k==='junk')return .5;return 1}
function openGift(e){const items=Object.keys(inv).filter(id=>inv[id]>0&&ITEMS[id]&&ITEMS[id].kind!=='tool').sort((a,b)=>giftSort(b)-giftSort(a)).slice(0,8);
  if(!items.length){npcSay(e,'Your hands are empty, friend.',2200);return}
  const o=items.map(id=>({n:ITEMS[id].label+' ('+inv[id]+')',ic:'',fn:()=>giveGift(e,id)}));o.name='Give '+e.v.name+' a gift';o.icon='';openPie(o)}
const giftSort=id=>(ITEMS[id].kind==='food'?2:0)+(inv[id]||0)/100;
function giveGift(e,id){const v=e.v;const today=dayCount;v.gifts=v.gifts||{};if(v.gifts.day===today&&v.gifts.n>=2){npcSay(e,'You are too kind. Two gifts a day is plenty!',2600);return}
  takeItem(id,1);v.gifts={day:today,n:(v.gifts.day===today?v.gifts.n:0)+1};const g=giftReact(e,id);const f=feel(e);
  if(g>=3){addFriend(e,8);bumpFeel(e,'warm',22);bumpFeel(e,'anger',-20);emote(e,'',4);npcSay(e,pick(['Oh! I LOVE this! How did you know?','This is my favourite thing in the whole world!','For me?! You are a treasure!']),3200);if(canRomance(e))FAM.rom[v.name]=Math.min(100,(FAM.rom[v.name]||0)+6);v.knownLove=1}
  else if(g>=2){addFriend(e,4);bumpFeel(e,'warm',10);bumpFeel(e,'anger',-8);emote(e,'',3);npcSay(e,pick(['Oh, how nice! Thank you.','I like this very much.','You remembered! Thank you.']),2800)}
  else if(g>=1){addFriend(e,2);bumpFeel(e,'warm',4);emote(e,'',2.5);npcSay(e,pick(['Thank you kindly.','How thoughtful.']),2400)}
  else if(g>0){addFriend(e,.5);emote(e,'',2.5);npcSay(e,pick(['...Thank you? I suppose.','What am I meant to do with this?']),2600)}
  else{addFriend(e,-3);bumpFeel(e,'hurt',8);emote(e,'',3);npcSay(e,pick(['Ugh. Why would you give me this?','Is this a joke? I can\'t stand these.']),2800)}
  addXP('charisma',2);P.social=Math.min(100,(P.social||0)+6)}
SOC.gift={cat:'Friendly',n:'Give a gift',ic:'',run:e=>{openGift(e);return{ok:1,say:''}}};
SOC.ask={cat:'Friendly',n:'What do you like?',ic:'',req:e=>friendOf(e)>=8,run:e=>{const p=prefsOf(e);e.v.knownLove=1;return{ok:1,say:'Me? I adore '+GIFT_NAMES[p.love]+'. And I can\'t stand '+GIFT_NAMES[p.hate]+'.'}}};
/* chatting sometimes lets slip what they like */
{const _rs=runSocial;runSocial=function(e,id,quiet){const r=_rs(e,id,quiet);if(!quiet&&id==='chat'&&e&&e.v&&!e.v.knownLove&&Math.random()<.3&&friendOf(e)>=3){const p=prefsOf(e);setTimeout(()=>npcSay(e,'You know, I would give anything for '+GIFT_NAMES[p.love]+'.',3000),2600)}
  if(e&&e.v){const SOCI={greet:'',chat:'',joke:'',story:'',impression:'',compliment:'',hug:'',flirt:'',sweet:'',hands:'',kiss:'',insult:'',mock:'',apologize:''};if(SOCI[id])emote(e,SOCI[id],2.5)}return r}}
/* the lock-on bar mentions their friends and what they love once you know */


/* ---------- houses: chimney smoke and a coat of paint ---------- */
function smokeDraw(sk,amb,fogNear,fogFar,fogCol){if(S.reduce)return;const t=performance.now()/1000;const L=lots.filter(l=>l.state==='done'&&houseSkinned(l)&&(BP_DEF[l.plan].cat==='home'||BP_DEF[l.plan].cat==='dense')&&!l.debt);if(!L.length)return;
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,crownBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  for(const l of L){const c=hsChimney(l);if(!c)continue;if(Math.hypot(c[0]-camEx,c[2]-camEz)>70)continue;const sd=hsHash(l.id);
    for(let k=0;k<4;k++){const ph=((t*.35+k/4+sd)%1);const r=.16+ph*.42;setTRS(tA,c[0]+Math.sin(t*.7+k+sd*6)*.25*ph+ph*.4,c[1]+.3+ph*2.6,c[2]+ph*.2,0,r,r,r);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.93,.93,.95,(1-ph)*.55);if(foliageVisibility64(tA[12],tA[13],tA[14],tA[0],tA[5],tA[10])>.5)gl.drawArrays(gl.TRIANGLES,0,crownV.length/6)}}
  gl.depthMask(true);gl.disable(gl.BLEND)}
function hsChimney(lot){const st=hsStyle(lot);if(!st||st.open||st.crenel)return null;const W=lot.W,D=lot.D,R=lot.rot&3,X=lot.x,Z=lot.z;const F=st.F||1,yw=lot.y+1+F*STOREY-1;const d=BP_DEF[lot.plan];const Rh=Math.max(1.15,Math.min(3.6,W*(d.dens?.58:.55)));
  const cu=W/2+W*.2,cv=Math.max(.6,D*.28);const y=yw+Rh+.6;return R===0?[X+cu,y,Z+cv]:R===2?[X+W-cu,y,Z+D-cv]:R===1?[X+cv,y,Z+W-cu]:[X+D-cv,y,Z+cu]}
{const _dh=drawHouses;drawHouses=function(sk,amb,fogNear,fogFar,fogCol){_dh(sk,amb,fogNear,fogFar,fogCol);try{smokeDraw(sk,amb,fogNear,fogFar,fogCol)}catch(e){}}}
/* repaint a house you own, Animal Crossing style */
{const _ph=propertyHTML;propertyHTML=function(lot){let h=_ph(lot);if(lot.owner==='player'&&houseSkinned(lot))h+=`<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.4rem"><button class="btn sm" data-prop="paintw"> Paint the walls</button><button class="btn sm" data-prop="paintr"> Paint the roof</button><button class="btn sm" data-prop="paintd"> Paint the door</button></div>`;return h}}
{const _pa=propertyAct;propertyAct=function(lot,a){if(a==='paintw'||a==='paintr'||a==='paintd'){if(!isCreative()&&law.purse<3){toast('paint','A pot of paint costs 3 coins.',2200);return}if(!isCreative()){law.purse-=3;townPays&&0}
    lot.paint=lot.paint||{};const k=a==='paintw'?'w':a==='paintr'?'r':'d';lot.paint[k]=((lot.paint[k]??-1)+1)%8;HS.sig='';hsSync(true);sfx.place&&sfx.place();toast('paint',a==='paintw'?'Fresh paint on the walls.':a==='paintr'?'A new colour for the roof.':'A cheerful new front door.',1800);return}return _pa(lot,a)}}
/* paint colours the house skin uses when you have repainted */
const PAINT={w:[[.97,.92,.81],[.99,.87,.64],[.98,.80,.72],[.82,.91,.79],[.80,.87,.96],[.96,.82,.86],[.86,.64,.40],[.95,.95,.95]],
  r:[[.86,.34,.27],[.92,.52,.25],[.30,.56,.66],[.47,.41,.72],[.36,.62,.42],[.97,.80,.44],[.33,.43,.60],[.95,.6,.7]],
  d:[[.58,.35,.21],[.36,.48,.62],[.82,.30,.30],[.38,.60,.36],[.95,.75,.3],[.6,.4,.75],[.2,.2,.25],[.98,.96,.9]]};
function lifeSave(){return{nrel:NREL,nf:town.nfriends||[],nfo:town.nfoes||[]}}
/* tidy the world once after a start or a load: trunks cleared without updating the light left black squares */
let worldTidy=0;function tidyWorld(){worldTidy=1;let n=0;for(const i of [...treeTrunkCells])if(world[i]!==LOG){treeTrunkCells.delete(i);n++}
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++)recalcCol(x,z);for(const c of chunks)dirtyChunks.add(c.cx+c.cz*NCX);return n}
{neighbourTick=HH.host("neighbourTick",neighbourTick,"neighbourTick#4");
HH.on("neighbourTick:before",function(dt){if(!worldTidy&&running)tidyWorld();},{id:"neighbourTick@v101:5726",owner:"sol",order:-5726,stage:"neighbourTick#4",direct:1})}
function lifeLoad(d){worldTidy=0;for(const k in NREL)delete NREL[k];town.nfriends=[];town.nfoes=[];EMO.list.clear();if(!d)return;Object.assign(NREL,d.nrel||{});town.nfriends=d.nf||[];town.nfoes=d.nfo||[]}

/* ===================== THE STEWS (a medieval bathhouse brothel) AND SERVICE REPORTS ===================== */
/* Medieval towns licensed "stews": bathhouses where patrons came for hot baths, drink, music and company.
   Here the Stews is a service for adults. Courtesans work there; patrons visit at night. It lifts the spirits
   of some townsfolk and brings coin, but pious folk object, sickness spreads without a healer nearby, and
   being SEEN going in costs you your good name, unless you slip in unseen. You can work a hostess shift
   (a serving minigame), visit as a patron, and get to know the women who work there. Nothing explicit is
   shown: the screen fades, like The Sims. */
defP('stews','The Stews','Service',3,2,2,{coin:90,upkeep:3,lvl:3,svc:{t:'vice',r:30},job:{k:'hostess',n:3},light:1,emit:5,desc:'A bathhouse brothel for adults. Hot baths, ale, music and company. Brings coin and cheer, but the pious object, sickness spreads without a healer, and being seen going in costs you your good name.'},[
 bx(0,0,0,2.9,1.45,1.9,K.cream),bx(0,1.45,0,3.15,.14,2.15,K.red),bx(0,1.59,0,2.6,.3,1.6,K.red),bx(0,0,.96,.55,.95,.05,K.woodD),bx(-.85,.6,.97,.55,.45,.05,K.pink),bx(.85,.6,.97,.55,.45,.05,K.pink),
 bx(.38,.95,1.02,.16,.24,.16,K.red,1),bx(-1.2,0,.6,.5,.45,.5,K.wood),bx(-1.2,.45,.6,.46,.06,.46,K.blue),bx(1.25,1.89,-.5,.2,.4,.2,K.stone)]);
PROP_TYPES.stews.parts=PROP_TYPES.stews.parts.map(q=>q.slice());
Object.assign(JOBNAME,{hostess:'courtesan'});Object.assign(JOBACT,{hostess:'Entertaining at the stews'});
JOBS.hostess={sk:'charisma',min:0,g:'stews',pay:10};NIGHT_ROLES.add("hostess");
PROP_KIND.stews='stews';LVL_NAMES.stews=['The Stews','House of Pleasure','Grand Bordello'];
LAY.stews={W:11,D:8,wall:[.58,.26,.30],floor:[.46,.30,.22],furn:[['bed',0.8,1],['bed',9.2,1,0,2],['rug',4.6,3.6],['barrel',2.6,5.6],['barrel',3.8,5.6],['hearth',5.5,0.7],['table',7.2,4.6],['chair',6.6,5.6],['chair',8.2,5.6],['stool',3,3],['torch',1,6.6],['banner',5.5,0.2,0,2]],spots:[[3.2,2.2],[5.5,2.4],[7.8,2.2]],act:'bath'};
ACT_LABEL.bath='Take a hot bath';Object.assign(LEDGER_NAMES,{vice:'The stews (town share)',services:'Service fees'});
{const _r=rebuildSvcCache;rebuildSvcCache=function(){_r();svcCache.vice=services('vice')}}
/* ---------- who the villagers are: men and women, from their names (until the Create a Sim update gives everyone a body) ---------- */
const FEM=new Set(['Mara','Elsa','Wynne','Brisa','Dara','Fenna','Hilde','Jora','Lysa','Nessa','Sable','Tamsin','Vera','Yara','Rowan']);
function sexOf(e){const v=e.v;if(!v.sex){const base=(v.name||'').split(' ')[0];v.sex=FEM.has(base)?'f':(/a$|e$/.test(base)&&!/[Tt]obin|Zeb/.test(base)?'f':'m')}return v.sex}
{const _el=eligible;eligible=function(e,k){if(k==='hostess'){const a=e.v.age??30;if(a<18||a>=45||sexOf(e)!=='f'||e.v.freed||hasT(e,'pious')||e.v.name===FAM.partner||isKid(e))return false;return true}if(e.v.freed&&k==='hostess')return false;return _el(e,k)}}
{const _hc=hireCheck;hireCheck=function(role,key){if(role==='hostess'&&FAM.age<18)return{ok:false,why:'Off with you, this is no place for the young.'};return _hc(role,key)}}
/* ---------- the town side: who goes, what it does ---------- */
function stewsNear(x,z){return(svcCache.vice||[]).length&&covered('vice',x,z)}
function patronOdds(e){const v=e.v;const a=v.age??30;if(a<18||sexOf(e)==='f'&&Math.random()<.85)return 0;if(hasT(e,'pious'))return 0;let p=.14;if(v.spouse||v.kin==='parent')p*=.35;if(hasT(e,'romantic'))p*=1.4;if(hasT(e,'greedy'))p*=.7;if((v.mood||60)<40)p*=1.4;return p}
function stewMood(e){const v=e.v,R=[];if((v.age??30)<18)return R;const[hx,hz]=homeOf(e);if(!stewsNear(hx,hz))return R;
  if(hasT(e,'pious'))R.push([-4,'A den of sin nearby']);else if(v.stewT===dayCount-1||v.stewT===dayCount)R.push([4,'A merry night at the stews']);else if(v.job&&v.job.k==='hostess')R.push([v.freed?0:-1,'Long nights at the stews']);return R}
{const _cm=careMood;careMood=function(e){return _cm(e).concat(stewMood(e))}}
function stewsDaily(){const S2=svcCache.vice||[];if(!S2.length)return;let visits=0,sick=0,brawls=0;const healed=p=>covered('health',p.cx,p.cz);
  for(const e of villagers()){const[hx,hz]=homeOf(e);if(!stewsNear(hx,hz))continue;if(Math.random()<patronOdds(e)){visits++;e.v.stewT=dayCount;
      const p=S2[0];if(!healed(p)&&Math.random()<.08){e.v.sick=Math.max(e.v.sick||0,3);sick++}if(!covered('safety',p.cx,p.cz)&&Math.random()<.04)brawls++}}
  const fee=4;const coin=Math.round(visits*fee*[.25,.35,.45][town.tax??1]);if(coin){town.coin+=coin;ledger('vice',coin)}
  if(brawls){town.fear=Math.min(100,(town.fear||0)+brawls*2);(town.lawEvents=town.lawEvents||[]).push({d:dayCount,t:'A brawl at the stews.'})}
  town.vice={visits,coin,sick,brawls,day:dayCount};if(sick>=2)crier(sick+' patrons of the stews have come down with a fever. A healer nearby would help.')}
{const _tp=trepParts;trepParts=function(){const P_=_tp();const v=town.vice;if(v&&dayCount-v.day<=2){P_.Health=clamp(P_.Health-v.sick*3,0,100);P_.Safety=clamp(P_.Safety-v.brawls*3,0,100);P_.Happiness=clamp(P_.Happiness+Math.min(4,v.visits*.4),0,100)}return P_}}
/* ---------- being seen going in ---------- */
MEMORY_LINES.stews={any:['I saw you going into the stews. Don\'t come near me.','Fresh from the stews, are we?'],Romance:['After you went to the stews? You must be joking.']};
function stewsEntry(p){const W=witnessesAt(P.x,P.z).filter(e=>!(e.v.job&&e.v.job.k==='hostess'&&e.v.job.pid===p.id));const night=skyDay()<.35;const st=skill('stealth');let seen=null;
  for(const e of W){const d=Math.hypot(e.x-P.x,e.z-P.z);const ch=clamp((night?.45:.85)*(1-st*.07)*(1-d/16),0,.95);if(Math.random()<ch){seen=e;break}}
  law.vice=(law.vice||0)+1;addXP('stealth',seen?1:4);
  affairEntry66(seen,p);
  if(!seen){toast('stews',night?'You slip into the stews under cover of dark. Nobody saw you.':'You slip in unseen.',2600);return}
  addStandings({settlers:-3,originals:-1},'being seen at the stews',{witnessed:true});bumpFeel(seen,'hurt',hasT(seen,'pious')?20:4,'stews');if(hasT(seen,'pious'))addFriend(seen,-5);
  if(law.stewsTalk!==dayCount){law.stewsTalk=dayCount;crier((hasT(seen,'gossip')?seen.v.name+' is telling everyone: ':'')+FAM.me+' was seen slipping into the stews.')}
  toast('stews',seen.v.name+' saw you go into the stews. Your name will suffer for it.',3800);
  if(FAM.partner){const pe=partnerEnt();if(pe&&(seen===pe||nrel(seen,pe)>=8||Math.random()<.35)){bumpFeel(pe,'hurt',55,'stews');bumpFeel(pe,'anger',45,'stews');FAM.rom[pe.v.name]=Math.max(0,(FAM.rom[pe.v.name]||0)-25);toast('fam',FAM.partner+' has heard where you were. Expect a cold welcome at home.',4200)}}
  if(FAM.court){const ce=villagers().find(o=>o.v.name===FAM.court);if(ce&&Math.random()<.5){bumpFeel(ce,'hurt',50,'stews');FAM.rom[ce.v.name]=Math.max(0,(FAM.rom[ce.v.name]||0)-30)}}}
{const _ei=enterInterior;enterInterior=function(T,fromTV){if(T&&T.p&&T.p.tid==='stews'&&!IN.on&&!fromTV){if(FAM.age<18){toast('stews','The doorman shakes his head. Come back when you are grown.',2600);return}stewsEntry(T.p)}return _ei(T,fromTV)}}
/* ---------- inside: patrons at night, a hot bath, and the courtesans ---------- */
{HH.on("sceneOf:filter",function(sc,T){if(sc.kind!=='stews')return sc;sc.title=(LVL_NAMES.stews[(sc.p&&sc.p.slv)||0]||'The Stews');
  if(skyDay()<.45){let i=0;for(const e of villagers()){if(i>=3)break;if(e.v.stewT!==dayCount&&Math.random()>.5)continue;if((e.v.age??30)<18||sc.npcs.some(n=>n.e===e)||e.v.job&&e.v.job.k==='hostess')continue;const s=[[2.4,5],[7,4.2],[8.6,4.8]][i++];sc.npcs.push({e,name:e.v.name,role:'visitor',staff:false,x:s[0],z:s[1],yaw:Math.PI,a:Math.random()*6})}}
  return sc},{id:"sceneOf@v101:5778",owner:"sol",order:5778,stage:"sceneOf#3",direct:1})}
{const _ss=selfServe;selfServe=function(){if(IN.sc&&IN.sc.L.act==='bath'){const c=svcPrice(3);if(!isCreative()&&law.purse<c){say('',['A hot bath costs '+c+' coins.']);return}if(!isCreative()){law.purse-=c;town.coin+=c;ledger('vice',c)}
    law.dirt=0;P.energy=Math.min(100,(P.energy||0)+12);P.fun=Math.min(100,(P.fun||0)+8);say('',['You sink into a steaming tub. Every ache melts away. (Clean, rested, '+c+' coins)']);return}return _ss()}}
function eveningPrice(e){const f=Math.max(0,friendOf(e)),r=FAM.rom[e.v.name]||0;return svcPrice(Math.max(5,Math.round(14*(1-Math.min(.45,f/120+r/250)))))}
function courtesanTalk(n){const e=n.e,v=e.v;const title=v.name+' · courtesan · '+relLevel(e)+(romLevel(e)?' · '+romLevel(e):'');const reg=v.regular||0;
  const hi=reg>=5?pick(['There you are. I was hoping you would come tonight.','My favourite face. Sit, tell me everything.']):reg>=1?pick(['Back again? I remember you.','Ah, you came back.']):pick(['Welcome, stranger. First time at the stews?','Good evening. What can I do for you?']);
  const ch=[];const price=eveningPrice(e);
  ch.push({t:'Buy her a drink ('+svcPrice(2)+' coins)',fn:()=>{const c=svcPrice(2);if(!isCreative()&&law.purse<c){say(title,['You cannot cover a drink.']);return}if(!isCreative()){law.purse-=c;town.coin+=c;ledger('vice',c)}addFriend(e,3);bumpFeel(e,'warm',6);P.social=Math.min(100,(P.social||0)+10);addXP('charisma',2);say(title,[pick(['To your health.','You are sweet. Thank you.','Mm, the good stuff.'])])}});
  ch.push({t:'Ask about her life',fn:()=>{addFriend(e,friendOf(e)<20?2.5:1);addXP('charisma',2);const L=['I came from a farm up north. The harvest failed, and here I am.','The madam takes most of what we earn. Debts, she says. Always debts.','Some nights are kind. Some are not. I keep a little coin hidden for one day.','I sing, you know. Before all this, I sang at weddings.','My sister thinks I work in a laundry. Let her think it.'];say(title,[L[(reg+Math.floor(friendOf(e)))%L.length]])}});
  ch.push({t:'Spend the evening with her ('+price+' coins)',fn:()=>spendEvening(e,price,title)});
  if(friendOf(e)>=25&&(FAM.rom[v.name]||0)>=40&&!v.freed)ch.push({t:'Pay off her debt so she can leave ('+svcPrice(60)+' coins)',fn:()=>freeHer(e,title)});
  ch.push({t:'Socialize...',fn:()=>openSocial(e)},{t:'Talk business (work here)',fn:()=>_ctalk(n)},{t:'Goodbye',fn:null});
  say(title,[hi],ch)}
let _ctalk=null;{_ctalk=talkTo;talkTo=function(n){if(n&&n.staff&&n.role==='hostess'&&FAM.age>=18)return courtesanTalk(n);return _ctalk(n)}}
function spendEvening(e,price,title){const v=e.v;if(!isCreative()&&law.purse<price){say(title,['Come back when your purse is heavier, love.']);return}
  if(sore(e)>=30){say(title,[memoryLine(e,'Romance','')]);return}
  if(!isCreative()){law.purse-=price;town.coin+=Math.round(price*.4);ledger('vice',Math.round(price*.4))}
  closeDlg&&closeDlg();banterGame(e,frac=>eveningEnd(e,frac))}
/* the evening is a little banter game: she says something, you pick a reply. What she likes depends on her traits. */
const BANTER=[
 {q:'So, what brings you to the stews tonight?',a:[['Honestly? I hoped to see you.','sweet'],['The ale. Mostly the ale.','joke'],['None of your business.','rude']]},
 {q:'Do you like my dress?',a:[['It suits you. The colour brings out your eyes.','sweet'],['Is it new? It looks expensive.','neutral'],['I had not noticed.','rude']]},
 {q:'Tell me something about yourself.',a:[['I once wrestled a pig at the harvest fair. The pig won.','joke'],['I am building a town far from the king.','neutral'],['You first. I am a good listener.','gentle']]},
 {q:'Will you dance with me?',a:[['I have two left feet, but yes!','joke'],['I would love to.','sweet'],['I would rather sit.','rude']]},
 {q:'The candle is burning low...',a:[['Then let us not waste it.','sweet'],['I could fetch another candle?','joke'],['Already? Hm.','rude']]},
 {q:'Do you think of me when you are not here?',a:[['More than I should.','sweet'],['Only when I am bored.','rude'],['Sometimes, when I hear music.','gentle']]},
 {q:'My feet ache from dancing all week.',a:[['Sit. Let me rub them.','gentle'],['Dancing? You should see me dance.','joke'],['Everyone has sore feet.','rude']]},
 {q:'Some patrons only talk about themselves.',a:[['Then tonight, tell me about you.','gentle'],['I am fascinating, to be fair.','joke'],['Can you blame them?','rude']]},
 {q:'Sing with me? Just one verse.',a:[['Only if you forgive my voice.','joke'],['For you, any song.','sweet'],['I do not sing.','rude']]}];
function toneScore(e,t){let w={sweet:1,gentle:1,joke:.6,neutral:.5,rude:0}[t];if(hasT(e,'romantic')&&t==='sweet')w=1.2;if(hasT(e,'cheerful')&&t==='joke')w=1.15;if(hasT(e,'shy')){if(t==='gentle')w=1.2;if(t==='sweet')w=.8}if(hasT(e,'grumpy')){if(t==='joke')w=.3;if(t==='neutral')w=.8}if(hasT(e,'kind')&&t==='gentle')w=1.2;if(hasT(e,'greedy')&&t==='neutral')w=.8;return w}
let BG=null;
function banterGame(e,done){inMenu=true;paused=true;if(document.pointerLockElement)document.exitPointerLock();const R=BANTER.slice().sort(()=>Math.random()-.5).slice(0,5);
  BG={e,done,R,i:0,score:0,t:7,run:true,last:performance.now(),wait:0};let el=$('#stw');if(!el){el=document.createElement('div');el.id='stw';document.body.appendChild(el)}el.classList.remove('hidden');bgDraw();
  el.onpointerdown=ev=>{const b=ev.target.closest('button[data-r]');if(!b||!BG||!BG.run||BG.wait>0)return;ev.preventDefault();ev.stopPropagation();bgPick(+b.dataset.r)};requestAnimationFrame(bgLoop)}
function bgDraw(){const B=BG,el=$('#stw');const r=B.R[B.i];if(!B.opts)B.opts=r.a.slice().sort(()=>Math.random()-.5);
  el.innerHTML=`<div class="stwbox"><div class="stwtop"><b>An evening with ${B.e.v.name}</b><span>${B.i+1} of ${B.R.length}</span></div><p class="stwhelp">Pick the reply she will like. Her traits: ${traitsOf(B.e).map(t=>TRAITS[t][0]).join(', ')}.</p>
   <div class="bgq"><span class="bgf" id="bgF"></span><div>${r.q}</div></div><div class="bgt"><u id="bgT"></u></div><div class="bga">${B.opts.map((a,k)=>`<button data-r="${k}">${a[0]}</button>`).join('')}</div><div id="stwMsg"></div></div>`}
function bgPick(k){const B=BG;const a=k<0?null:B.opts[k];const w=a?toneScore(B.e,a[1]):0;B.score+=Math.min(1,w);const f=$('#bgF');if(f)f.innerHTML=w>=1?'':w>=.6?'':w>=.4?'':'';const m=$('#stwMsg');
  if(m)m.textContent=!a?'You hesitate too long.':w>=1?pick(['She laughs and leans closer.','Her eyes light up.','That made her smile.']):w>=.5?pick(['She smiles politely.','A small laugh.']):pick(['She raises an eyebrow.','That landed badly.','Her smile fades.']);
  B.wait=1.1}
function bgLoop(now){const B=BG;if(!B||!B.run)return;const dt=Math.min(.5,(now-B.last)/1000);B.last=now;
  if(B.wait>0){B.wait-=dt;if(B.wait<=0){B.i++;B.opts=null;B.t=7;if(B.i>=B.R.length){bgEnd();return}bgDraw()}}else{B.t-=dt;const u=$('#bgT');if(u)u.style.width=Math.max(0,B.t/7*100)+'%';if(B.t<=0)bgPick(-1)}
  requestAnimationFrame(bgLoop)}
function bgEnd(){const B=BG;B.run=false;$('#stw').classList.add('hidden');const frac=clamp(B.score/B.R.length,0,1);BG=null;inMenu=false;paused=false;B.done(frac)}
function eveningEnd(e,frac){const v=e.v;const f=$('#fade');if(f){f.style.transition='opacity .9s';f.style.opacity=1}
  setTimeout(()=>{v.regular=(v.regular||0)+1;addFriend(e,2+frac*5);FAM.rom[v.name]=Math.min(100,(FAM.rom[v.name]||0)+Math.round(2+frac*(v.regular>3?11:8)));bumpFeel(e,'warm',4+frac*12);if(frac<.25)bumpFeel(e,'anger',12,'pester');
    P.fun=Math.min(100,(P.fun||0)+40+frac*60);P.social=Math.min(100,(P.social||0)+40+frac*60);P.energy=Math.max(5,(P.energy||60)-25);tod=Math.min(.98,tod+.08);addXP('charisma',3+Math.round(frac*6));law.vice=(law.vice||0)+1;
    let extra='';const p=IN.sc&&IN.sc.p;if(p&&!covered('health',p.cx,p.cz)&&Math.random()<.12){P.hp=Math.max(10,(P.hp||100)-25);law.pox=dayCount+3;extra=' A day later you wake with a fever. A healer in town would have helped.'}
    affairCommitted66(e,'an evening at the stews');
    const said=frac>=.85?pick(['You were wonderful tonight. I did not want it to end.','I have not laughed like that in months. Come back soon. Promise me.','You know exactly what to say, do you not? Dangerous.']):
      frac>=.6?pick(['That was lovely. You are good company.','You can come back any time, you know.','Not bad at all. I enjoyed that.']):
      frac>=.3?pick(['Well... you tried. Buy me a drink first next time.','It was a pleasant enough evening.','You are a bit stiff, but sweet.']):
      pick(['Was that meant to be charming? Pay and go.','I have had better evenings with the bouncer.','Next time, try listening.']);
    emote&&emote(e,frac>=.6?'':frac>=.3?'':'',4);
    if(f)f.style.opacity=0;say(v.name,['"'+said+'"',pick(['Time slips away. Candlelight, laughter, and a long, warm evening.','The night passes in good company.','You talk for hours and lose track of the bells.'])+extra])},1100)}
function freeHer(e,title){const c=svcPrice(60);if(!isCreative()&&law.purse<c){say(title,['That is more coin than you carry. ('+c+')']);return}if(!isCreative()){law.purse-=c;town.coin+=c;ledger('vice',c)}
  e.v.freed=1;e.v.job=null;assignJobs();addStandings({settlers:3},'freeing '+e.v.name+' from her debts',{public:true});addFriend(e,20);FAM.rom[e.v.name]=Math.min(100,(FAM.rom[e.v.name]||0)+20);bumpFeel(e,'warm',40);emote&&emote(e,'',5);
  crier(e.v.name+' has left the stews. Someone paid her debts.');say(e.v.name,['You... you paid it? All of it? I am free. I will never forget this.'])}
/* ---------- the hostess shift: a serving minigame ---------- */
const STW_WANTS=[['ale','','Ale'],['bath','','Bath'],['music','','Music'],['talk','','Chat'],['food','','Supper'],['room','','A room'],['rowdy','','Bouncer']];
let STW=null;
{const _pm=playMini;playMini=function(role,opts,done){if(role!=='hostess'){const o=$('#mg');if(o&&o.dataset.lite)o.remove();return _pm(role,opts,done)}stewsGame(opts||{},done)}}
function stewsGame(opts,done){inMenu=true;paused=true;if(document.pointerLockElement)document.exitPointerLock();const ease=1+skill('charisma')*.07;
  STW={t:0,dur:45,seats:[null,null,null],score:0,max:0,tips:0,next:1,run:true,ease,opts,done,last:performance.now()};let el=$('#stw');if(!el){el=document.createElement('div');el.id='stw';document.body.appendChild(el)}el.classList.remove('hidden');
  el.innerHTML=`<div class="stwbox"><div class="stwtop"><b>Evening at the Stews</b><span id="stwT"></span></div><p class="stwhelp">Patrons want something. Tap the matching button before their patience runs out. Rowdy ones need the bouncer.</p><div class="stwseats">${[0,1,2].map(i=>`<div class="seat" data-s="${i}"><div class="pt"></div><div class="want"></div><i><u></u></i></div>`).join('')}</div>
   <div class="stwbtn">${STW_WANTS.map(w=>`<button data-w="${w[0]}">${w[1]}<small>${w[2]}</small></button>`).join('')}</div><div id="stwMsg"></div></div>`;
  el.onpointerdown=ev=>{const b=ev.target.closest('button[data-w]');if(!b||!STW||!STW.run)return;ev.preventDefault();ev.stopPropagation();stwServe(b.dataset.w)};
  requestAnimationFrame(stwLoop)}
function stwServe(w){const S3=STW;let best=-1,bt=1e9;for(let i=0;i<3;i++){const s=S3.seats[i];if(s&&s.want===w&&s.left<bt){bt=s.left;best=i}}
  const msg=$('#stwMsg');if(best<0){S3.max+=.5;sfx.ui&&sfx.ui();if(msg)msg.textContent=pick(['Nobody asked for that!','Wrong table, love.']);return}
  const s=S3.seats[best];S3.score++;S3.max++;const tip=s.want==='room'?3:s.want==='rowdy'?0:1;S3.tips+=tip;S3.seats[best]=null;sfx.chime&&sfx.chime();if(msg)msg.textContent=s.want==='rowdy'?'The bouncer shows him the door.':s.want==='room'?'You lead them upstairs. (+'+tip+' tip)':'Served. (+'+tip+' tip)'}
function stwLoop(now){const S3=STW;if(!S3||!S3.run)return;const dt=Math.min(.5,(now-S3.last)/1000);S3.last=now;S3.t+=dt;S3.next-=dt;
  if(S3.next<=0){const free=[0,1,2].filter(i=>!S3.seats[i]);if(free.length){const i=free[(Math.random()*free.length)|0];const w=Math.random()<.14?'rowdy':STW_WANTS[(Math.random()*6)|0][0];const pat=(6.5+Math.random()*2)*S3.ease;S3.seats[i]={want:w,left:pat,pat,face:pick(['','','','','',''])}}S3.next=Math.max(.7,2.1-S3.t/40)+Math.random()*.6}
  for(let i=0;i<3;i++){const s=S3.seats[i];if(!s)continue;s.left-=dt;if(s.left<=0){S3.max++;if(s.want==='rowdy'){S3.score-=.5;const m=$('#stwMsg');if(m)m.textContent='A brawl breaks out! The madam is not pleased.'}S3.seats[i]=null}}
  const el=$('#stw');if(el){$('#stwT').textContent=Math.max(0,Math.ceil(S3.dur-S3.t))+'s · served '+S3.score+' · tips '+S3.tips;
    el.querySelectorAll('.seat').forEach((d,i)=>{const s=S3.seats[i];d.classList.toggle('on',!!s);d.classList.toggle('rowdy',!!s&&s.want==='rowdy');d.querySelector('.pt').innerHTML=s?s.face:'';d.querySelector('.want').innerHTML=s?STW_WANTS.find(w=>w[0]===s.want)[1]:'';d.querySelector('u').style.width=s?Math.round(s.left/s.pat*100)+'%':'0%'})}
  if(S3.t>=S3.dur){stwEnd();return}requestAnimationFrame(stwLoop)}
function stwEnd(){const S3=STW;S3.run=false;$('#stw').classList.add('hidden');const tips=S3.tips;if(tips){law.purse+=tips}
  if(!$('#mg')){const o=document.createElement('div');o.id='mg';o.dataset.lite='1';o.innerHTML='<div id="mgTop"><b id="mgTitle"></b><span id="mgInfo"></span></div><canvas id="mgCv"></canvas><div id="mgCard"></div>';document.body.appendChild(o)}MG.on=true;MG.kind='stews';MG.role='hostess';MG.opts=Object.assign({},S3.opts);MG.done=S3.done;MG.score=Math.max(0,S3.score);MG.max=Math.max(1,S3.max);const m=$('#mg');if(m){m.classList.remove('hidden');const c=m.querySelector('canvas');if(c){const x=c.getContext('2d');x.fillStyle='#2a1612';x.fillRect(0,0,c.width,c.height)}}
  addXP('hospitality',4);law.vice=(law.vice||0)+.2;const fr=clamp(MG.score/MG.max,0,1);STW=null;mgFinish(false);const card=$('#mgCard');if(card){const p=card.querySelector('p');if(p&&tips)p.innerHTML+=' Patrons also slipped you <b>'+tips+' coins</b> in tips.';
    const who=(IN.sc&&IN.sc.npcs.find(n=>n.role==='hostess'))||null;const nm=who?who.name:'The madam';
    const line=fr>=.85?pick(['You were a natural tonight. The patrons kept asking for you.','Where have you been all my life? Work here any night you like.','Not one patron left unhappy. The madam is impressed.']):fr>=.6?pick(['Not bad at all. You would make a fine hostess.','You kept up. The tips say so.','Good work. Mind the rowdy ones and you will be the best of us.']):fr>=.3?pick(['You will learn. Watch the rowdy ones next time.','A slow night for you. It happens to us all.','Too many cold tankards. Be quicker tomorrow.']):pick(['Were you even trying? The madam is counting the broken cups.','Half the room left thirsty. Maybe stick to digging graves.','I have seen drunks serve better.']);
    if(who&&who.e){addFriend(who.e,fr>=.6?3:fr<.3?-2:1);emote&&emote(who.e,fr>=.6?'':fr<.3?'':'',4)}
    const q=document.createElement('p');q.className='mgsay';q.innerHTML='<b>'+nm+':</b> "'+line+'"';const ok=$('#mgOk');if(ok)card.insertBefore(q,ok);else card.appendChild(q)}}
/* ---------- your record: the honor screen notes your visits ---------- */
{const _sk=skillsHTML;skillsHTML=function(){let h=_sk();if(law.vice)h+=`<p class="small">Nights at the stews: ${Math.round(law.vice)}. ${law.pox>=dayCount?'<b style="color:#ff9b85">You are feverish.</b>':''}</p>`;return h}}
/* ---------- SERVICE REPORTS: every service, its visits, coin, staff and what it does for the town ---------- */
const SVC_INFO={water:['Water','Clean water. Fewer fevers, and homes need it to level up.'],market:['Markets','Food and goods. Raises mood and land value.'],health:['Healers','Treats the sick and stops fevers spreading. Longer, healthier lives.'],
  faith:['Faith','Prayer and comfort. Pious folk are happier. Raises your good name.'],social:['Taverns','Fun, gossip and rumours. Lively nights, a little more trouble.'],safety:['Watch','Fewer crimes, faster arrests, safer nights.'],refuse:['Refuse','Clean streets. Less sickness, higher land value.'],
  fire:['Fire','Buckets and wardens stop fires spreading.'],learn:['Learning','Children read and learn. Better jobs when they grow up.'],childcare:['Childcare','Minds the little ones so parents can work. More babies.'],deathcare:['Death care','Burials. Less fear and sickness after a death.'],
  vice:['The Stews','Adults let off steam: cheer and coin. But the pious object, fevers spread without a healer, brawls without a watch, and being seen there hurts your name.'],park:['Parks','Fresh air and play. Raises mood.'],green:['Green','Gardens and orchards. Raises mood and land value.']};
const SVC_RATE={water:.9,market:.5,health:.08,faith:.3,social:.35,safety:0,refuse:0,fire:0,learn:0,childcare:0,deathcare:0,vice:0,park:.3,green:.2};
const SVC_FEE={market:1,social:1,health:3,learn:1,vice:4,childcare:1};
function svcStatsDaily(payIncome=true){const V=villagers();const out={};const types=new Set(props.filter(p=>p.t.svc).map(p=>p.t.svc.t)),payToday=payIncome&&town.svcPaidDay66!==dayCount;
  for(const t of types){const P2=props.filter(p=>p.t.svc&&p.t.svc.t===t);let staff=0,need=0,working=0,crisis=0,lvl=0;for(const p of P2){if(p.t.job){need+=slotN(p);staff+=staffOf(p).length}if(svcWorks(p)&&svcLinked(p))working++;if(crisisOn(p)&&p.coverDay!==dayCount)crisis++;lvl+=(p.slv||0)}
    let reach=0,homes=new Set(),allHomes=new Set();for(const e of V){const h=e.v.home;if(h)allHomes.add(h);const[hx,hz]=homeOf(e);if(covered(t,hx,hz)){reach++;if(h)homes.add(h)}}
    let visits=Math.round(reach*(SVC_RATE[t]||0));if(t==='health')visits=V.filter(e=>e.v.sick>0).length;if(t==='learn')visits=V.filter(e=>(e.v.age??30)>=5&&(e.v.age??30)<16&&covered(t,...homeOf(e))).length;
    if(t==='childcare')visits=V.filter(e=>(e.v.age??30)<7&&covered(t,...homeOf(e))).length;if(t==='vice')visits=(town.vice&&town.vice.day===dayCount)?town.vice.visits:0;if(t==='deathcare')visits=(town.burials||[]).length;
    const coin=t==='vice'?((town.vice&&town.vice.coin)||0):Math.round(visits*(SVC_FEE[t]||0)*.3);if(payToday&&coin&&t!=='vice'){town.coin+=coin;ledger('services',coin)}
    const sat=clamp(Math.round(40+(need?Math.min(1,staff/need)*35:35)+lvl*6-crisis*25+(working===P2.length?10:-15)),0,100);
    const prev=(town.svcStats&&town.svcStats[t])||{hist:[]};const hist=payToday?prev.hist.concat([visits]).slice(-7):prev.hist;
    out[t]={n:P2.length,working,staff,need,crisis,reach,cover:allHomes.size?Math.round(homes.size/allHomes.size*100):0,visits,coin,sat,hist}}
  town.svcStats=out;if(payToday)town.svcPaidDay66=dayCount;town.svcStatsDay66=dayCount}
function spark(h){if(!h||!h.length)return'';const m=Math.max(1,...h);return'<span class="spk">'+h.map(v=>`<i style="height:${Math.max(2,Math.round(v/m*18))}px"></i>`).join('')+'</span>'}
function servicesHTML(){svcStatsDaily(false);const S4=town.svcStats||{};const keys=Object.keys(S4).sort((a,b)=>(S4[b].visits||0)-(S4[a].visits||0));
  if(!keys.length)return'<p>No services yet. Place wells, markets, healers and more from the Services tool. Each one shows up here with its numbers.</p>';
  return`<p class="small">Coverage and staff are current. Visits and income below are daily estimates; they are not a physical visitor count. Opening this report does not pay income. Satisfaction depends on staff, upgrades and hiring crises.</p>`+keys.map(t=>{const s=S4[t];const inf=SVC_INFO[t]||[t,''];const col=s.sat>=70?'#7fd18b':s.sat>=45?'#e8c95a':'#e9786a';
    return`<div class="svcrow"><div class="svch"><b>${inf[0]}</b><span>${s.n} building${s.n>1?'s':''}${s.working<s.n?' · '+(s.n-s.working)+' closed':''}${s.crisis?' · hiring crisis':''}</span></div>
     <div class="svcst"><div><b>${s.visits}</b><span>${t==='health'?'patients':t==='learn'?'pupils':t==='childcare'?'children':t==='deathcare'?'burials waiting':'visits a day'}</span></div><div><b>${s.cover}%</b><span>homes covered</span></div><div><b>${s.need?s.staff+'/'+s.need:'none'}</b><span>staff</span></div><div><b>${s.coin}</b><span>coins a day</span></div><div><b style="color:${col}">${s.sat}</b><span>satisfaction</span></div><div>${spark(s.hist)}<span>last 7 days</span></div></div>
     <p class="small">${inf[1]}</p></div>`}).join('')}
let svcDay=0;function svcTick(){if(!running||!town.hall)return;if(svcDay!==dayCount){const f=!svcDay;svcDay=dayCount;if(!f){stewsDaily();svcStatsDaily()}}}
{HH.on("neighbourTick:before",function(dt){svcTick();},{id:"neighbourTick@v101:5891",owner:"sol",order:-5891,stage:"neighbourTick#4",direct:1})}

/* ===================== PEOPLE, THE SIMS 4 WAY: bodies, faces, genetics, outfits and physique ===================== */
/* Every person is built from a "DNA" record, like a Sim in Create a Sim: a body frame, height, fat and muscle,
   shoulders, chest, hips and legs, and about twenty face settings (head, jaw, chin, cheeks, eyes, brows, nose,
   lips, ears), plus skin tone, freckles, eye colour, hair and beard, and five outfits (Everyday, Work, Feast,
   Sleep, Cold). The body is a real mesh with a skeleton, so arms, legs and head move, with walk styles.
   Children inherit from both parents the way The Sims 4 does it: most features blend, eye colour comes from one
   parent, hair colour from one or the other, skin tone lands between, and some children take strongly after one
   parent. Fat and muscle change with how people eat, work and walk, and they show on the body over days. */
var CAS={on:false};
const HU={cache:new Map(),prog:null,frame:null,bones:new Float32Array(16*11),uid:1};
/* ---------- palettes ---------- */
const SKIN_RAMP=[[1,.88,.8],[.98,.83,.72],[.95,.77,.63],[.89,.69,.53],[.81,.61,.46],[.72,.52,.37],[.62,.43,.31],[.52,.35,.25],[.42,.28,.2],[.32,.21,.16]];
const HAIR_COLS=[[.11,.08,.06],[.23,.15,.09],[.35,.23,.13],[.54,.35,.2],[.69,.48,.25],[.85,.7,.42],[.94,.86,.64],[.56,.23,.12],[.75,.35,.17],[.62,.62,.62],[.92,.92,.9],[.3,.12,.35]];
const HAIR_NAMES=['Black','Dark brown','Brown','Light brown','Dark blonde','Blonde','Flaxen','Auburn','Ginger','Grey','White','Dyed plum'];
const EYE_COLS=[[.33,.2,.11],[.45,.33,.15],[.3,.5,.25],[.3,.5,.75],[.5,.56,.6],[.68,.5,.18],[.12,.09,.07]];
const EYE_NAMES=['Brown','Hazel','Green','Blue','Grey','Amber','Dark'];
const DYES=[[.9,.85,.72],[.78,.7,.56],[.45,.32,.2],[.6,.28,.18],[.72,.18,.16],[.82,.62,.24],[.24,.36,.6],[.5,.68,.85],[.22,.42,.24],[.55,.64,.48],[.13,.12,.13],[.5,.5,.52],[.42,.2,.5],[.88,.55,.62],[.96,.92,.82],[.5,.34,.2]];
const DYE_NAMES=['Linen','Oatmeal','Brown','Russet','Madder red','Ochre','Woad blue','Sky','Forest','Sage','Black','Grey','Royal purple','Rose','Cream','Leather'];
const TOPS=['tunic','shirt','vest','dress','gown','robe','chemise'],TOP_NAMES={tunic:'Tunic',shirt:'Shirt',vest:'Shirt and vest',dress:'Dress',gown:'Gown',robe:'Robe',chemise:'Chemise'};
const BOTTOMS=['trousers','hose','skirt','none'],BOT_NAMES={trousers:'Trousers',hose:'Hose',skirt:'Skirt',none:'Bare legs'};
const SHOES=['boots','shoes','bare'],SHOE_NAMES={boots:'Boots',shoes:'Shoes',bare:'Barefoot'};
const HATS=['none','hood','straw','coif','cap','wreath','circlet'],HAT_NAMES={none:'None',hood:'Hood',straw:'Straw hat',coif:'Coif',cap:'Cap',wreath:'Flower crown',circlet:'Circlet'};
const HAIRS=['short','crop','bob','long','bun','braid','pony','curly','tonsure','bald'],HAIR_STYLE_NAMES={short:'Short',crop:'Cropped',bob:'Bob',long:'Long',bun:'Bun',braid:'Braid',pony:'Ponytail',curly:'Curly',tonsure:'Tonsure',bald:'Bald'};
const BEARDS=['none','stubble','mustache','short','full'],BEARD_NAMES={none:'None',stubble:'Stubble',mustache:'Moustache',short:'Short beard',full:'Full beard'};
const WALKS={stalk:[.75,.25,.35,.34,.18,.04],normal:[1,1,1,0,0,0],perky:[1.05,1.25,2.2,0,-.05,0],snooty:[.9,.4,.6,-.04,-.2,0],confident:[1.1,1.4,1,.05,-.06,.05],goofy:[1.2,1.6,1.8,0,.06,.16],slow:[.7,.5,.5,.12,.12,0],swagger:[1,1.2,1,0,-.03,.18],graceful:[.95,.85,1.1,0,-.04,.1]};
const WALK_NAMES={normal:'Normal',perky:'Perky',snooty:'Snooty',confident:'Confident',goofy:'Goofy',slow:'Slow',swagger:'Swagger',graceful:'Graceful'};
const OUTFIT_CATS=[['everyday','Everyday'],['work','Work'],['feast','Feast'],['sleep','Sleep'],['cold','Cold']];
/* the sliders, grouped like the Create a Sim face and body regions */
const FACE_REGIONS={Head:[['headW','Width'],['headL','Length'],['forehead','Forehead'],['cheek','Cheeks']],Eyes:[['eyeSize','Size'],['eyeGap','Spacing'],['eyeTilt','Tilt'],['eyeY','Height']],
  Brows:[['browThick','Thickness'],['browY','Height'],['browTilt','Angle']],Nose:[['noseLen','Length'],['noseW','Width'],['noseTip','Tip']],Mouth:[['lipFull','Fullness'],['mouthW','Width'],['mouthY','Height']],
  Jaw:[['jaw','Jaw width'],['chin','Chin length'],['chinFwd','Chin forward']],Ears:[['earSize','Size'],['earPoint','Pointed']]};
const BODY_SLIDERS=[['height','Height'],['fat','Fat'],['fit','Muscle'],['shoulders','Shoulders'],['chest','Chest'],['hips','Hips'],['legs','Legs']];
const FACE_KEYS=[].concat(...Object.values(FACE_REGIONS).map(r=>r.map(q=>q[0])));
const BODY_KEYS=BODY_SLIDERS.map(q=>q[0]);
const r01=(m,s)=>clamp(m+(Math.random()+Math.random()+Math.random()-1.5)*s,0,1);
/* ---------- making people ---------- */
function randomOutfits(fem,o){o=o||{};const d=()=>(Math.random()*DYES.length)|0;const rich=o.rich;
  const top=fem?pick(['dress','dress','chemise','gown']):pick(['tunic','tunic','shirt','vest']);const ev={top:rich&&fem?'gown':top,topC:rich?pick([12,4,6,8]):d(),sleeves:Math.random()<.7?'long':'short',bottom:fem?'skirt':pick(['trousers','hose']),botC:pick([1,2,10,11,15]),shoes:pick(['boots','shoes']),shoeC:pick([2,15,10]),head:fem&&Math.random()<.35?'coif':'none',headC:14,belt:Math.random()<.6,apron:false,cloak:rich&&Math.random()<.5,accC:pick([2,3,15,5])};
  const cp=x=>Object.assign({},ev,x);
  return{everyday:ev,work:cp({apron:true,accC:pick([0,1,15]),cloak:false,auto:1}),feast:cp({top:fem?'gown':'tunic',topC:pick([4,6,12,13,8]),belt:true,head:fem?pick(['wreath','circlet','none']):'none',cloak:Math.random()<.5,accC:5}),
    sleep:{top:fem?'chemise':'shirt',topC:14,sleeves:'long',bottom:fem?'none':'hose',botC:14,shoes:'bare',shoeC:0,head:'none',headC:14,belt:false,apron:false,cloak:false,accC:0},
    cold:cp({cloak:true,accC:pick([2,3,6,8,11]),head:Math.random()<.5?'hood':ev.head,headC:pick([2,3,6,8,11]),shoes:'boots',sleeves:'long'})}}
function randomDNA(sex,o){o=o||{};const fem=sex==='f';const hairStyles=fem?['long','long','bun','braid','bob','pony','curly']:['short','short','crop','curly','long','short','tonsure','bald'];
  const d={uid:HU.uid++ +Math.floor(Math.random()*1e6),_v:1,frame:fem?r01(.12,.15):r01(.88,.15),height:r01(.5,.35),fat:r01(.35,.4),fit:r01(.4,.4),shoulders:r01(.5,.4),chest:r01(.5,.45),hips:r01(.5,.4),legs:r01(.5,.35),
    skin:clamp(o.skin??r01(.4,.9),0,1),freckles:Math.random()<.25?r01(.5,.5):0,blush:r01(fem?.45:.2,.3),eye:(Math.random()*EYE_COLS.length)|0,
    hair:{style:pick(hairStyles),col:pick([0,1,1,2,2,3,4,5,6,7,8])},beard:fem?'none':pick(['none','none','stubble','short','full','mustache']),walk:pick(fem?['normal','graceful','perky','normal','confident']:['normal','confident','swagger','normal','slow','goofy'])};
  for(const k of FACE_KEYS)d[k]=r01(.5,.42);d.browThick=r01(fem?.35:.6,.35);d.earPoint=r01(.2,.3);d.baseFat=d.fat;d.baseFit=d.fit;d.out=randomOutfits(fem,o);return d}
/* The Sims 4 genetics: blend most features, take some whole from one parent, a few surprises */
function inheritDNA(a,b,sex){const fem=sex==='f';const c=randomDNA(sex);const lean=Math.random()<.3?(Math.random()<.55?'a':'b'):'mix';
  const w=()=>lean==='a'?.82:lean==='b'?.18:Math.random();const mut=s=>(Math.random()+Math.random()-1)*s;
  const groups=[['headW','headL','forehead','cheek'],['eyeSize','eyeGap','eyeTilt','eyeY'],['browThick','browY','browTilt'],['noseLen','noseW','noseTip'],['lipFull','mouthW','mouthY'],['jaw','chin','chinFwd'],['earSize','earPoint'],['height','shoulders','chest','hips','legs']];
  for(const g of groups){const t=w();for(const k of g)c[k]=clamp((a[k]??.5)*t+(b[k]??.5)*(1-t)+mut(.06),0,1)}
  c.frame=fem?r01(.12,.12):r01(.88,.12);c.skin=clamp((a.skin+b.skin)/2+mut(.04),0,1);c.eye=Math.random()<.95?(Math.random()<.6?b.eye:a.eye):c.eye;
  c.hair.col=Math.random()<.95?(Math.random()<.5?a.hair.col:b.hair.col):c.hair.col;if(c.hair.col===11)c.hair.col=pick([a.hair.col,b.hair.col].filter(x=>x!==11).concat([2]));
  c.freckles=(a.freckles||b.freckles)&&Math.random()<.6?Math.max(a.freckles||0,b.freckles||0)*.8:0;c.fat=c.baseFat=r01(.3,.25);c.fit=c.baseFit=r01(.35,.25);c.parents=[a.uid,b.uid];return c}
/* ---------- who has which DNA ---------- */
function dnaOf(e){const v=e.v;if(!v.dna){const sx=typeof sexOf==='function'?sexOf(e):'m';let par=null;
    if(v.parent){const P2=villagers().find(o=>o.v.name===v.parent&&o.v.dna);if(P2){const mate=villagers().find(o=>o!==P2&&o.v.home&&o.v.home===P2.v.home&&o.v.dna&&(o.v.age??30)>=18&&sexOf(o)!==sexOf(P2));par=[P2.v.dna,mate?mate.v.dna:randomDNA(sexOf(P2)==='f'?'m':'f')]}else if(v.parent===FAM.me&&FAM.dna){const pe=partnerEnt();par=[FAM.dna,pe&&pe.v.dna?pe.v.dna:randomDNA(FAM.dna.frame>.5?'f':'m')]}}
    v.dna=par?inheritDNA(par[0],par[1],sx):randomDNA(sx,{rich:v.bg==='noble'||v.bg==='merchant'});if(v.bg==='noble')v.dna.out.everyday.cloak=true}return v.dna}
function playerDNA(){if(!FAM.dna)FAM.dna=randomDNA(Math.random()<.5?'f':'m');return FAM.dna}
/* ---------- the body: sizes from DNA and age ---------- */
function bodyDims(d,age){const fm=d.frame;const a=age??30;const grow=a<1?.3:a<16?.42+a/16*.58:1;const elder=a>=60?Math.min(1,(a-60)/25):0;
  const Hs=(1.6+d.height*.24+fm*.06)*grow*(1-elder*.04);const kid=1-grow;const headK=1+kid*.95;
  const fat=d.fat,fit=d.fit;const legLen=Hs*(.455+(d.legs-.5)*.05)*(1-kid*.12);
  const D={H:Hs,kid,elder,fm,legLen,thigh:legLen*.49,shin:legLen*.51,torso:Hs*.285*(1-kid*.1),neck:Hs*.03,headH:.235*(.94+d.headL*.12)*headK*(grow<1?Math.pow(grow,.35):1),
    shH:(.18+.035*fm+(d.shoulders-.5)*.05+fit*.02+fat*.012)*(grow<1?Math.pow(grow,.85):1),waH:(.128+fat*.075-fit*.008+fm*.012)*(grow<1?Math.pow(grow,.8):1),hipH:(.15+(1-fm)*.035+(d.hips-.5)*.045+fat*.05)*(grow<1?Math.pow(grow,.8):1),
    chD:(.095+fat*.05+fit*.018)*(grow<1?Math.pow(grow,.8):1),waD:(.09+fat*.06)*(grow<1?Math.pow(grow,.8):1),bust:a>=13?(1-fm)*(.018+d.chest*.035)*(1+fat*.4):0,pec:fm*(fit*.018+d.chest*.008),
    ua:Hs*.172,fa:Hs*.145,uaR:(.046+fit*.022+fat*.022)*(grow<1?Math.pow(grow,.7):1),faR:(.038+fit*.013+fat*.013)*(grow<1?Math.pow(grow,.7):1),
    thR:(.072+fat*.034+fit*.013+(1-fm)*.01)*(grow<1?Math.pow(grow,.75):1),knR:.05*(grow<1?Math.pow(grow,.7):1)*(1+fat*.3),calfR:(.056+fit*.011+fat*.018)*(grow<1?Math.pow(grow,.7):1),neckR:(.042+fit*.012+fat*.012+fm*.006)*(grow<1?Math.pow(grow,.6):1)};
  D.hipX=D.hipH*.5;D.shX=D.shH*.93;return D}
/* ---------- mesh building helpers (everything in a bone's own space, face looking down -z) ---------- */
function HB(){return{v:[]}}
let HFX=null;const hpush=(M,p,n,c,b)=>{M.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],HFX?b+hflex(p,b):b)};
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];const sc3=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
function hQuad(M,b,P,N,C){hpush(M,P[0],N[0],C[0],b);hpush(M,P[1],N[1],C[1],b);hpush(M,P[2],N[2],C[2],b);hpush(M,P[0],N[0],C[0],b);hpush(M,P[2],N[2],C[2],b);hpush(M,P[3],N[3],C[3],b)}
/* a surface from a function of the unit direction: spheres, heads, hair shells */
function hSph(M,b,fn,colFn,o){o=o||{};const R=Math.max(3,Math.round((o.ring||8)*(HU.res||1))),S=Math.max(5,Math.round((o.seg||12)*(HU.res||1)));const G=[];for(let i=0;i<=R;i++){const th=Math.PI*i/R;const row=[];for(let j=0;j<=S;j++){const ph=Math.PI*2*j/S;const d=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];row.push({d,p:fn(d)})}G.push(row)}
  for(let i=0;i<R;i++)for(let j=0;j<S;j++){const q=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]];if(o.mask){const cd=[(q[0].d[0]+q[2].d[0])/2,(q[0].d[1]+q[2].d[1])/2,(q[0].d[2]+q[2].d[2])/2];if(!o.mask(cd))continue}
    hQuad(M,b,q.map(x=>x.p),q.map(x=>o.nfn?o.nfn(x.d):x.d),q.map(x=>colFn(x.d)))}}
function hEll(M,b,c,r,col,o){o=o||{};const rot=o.rot||0,cs=Math.cos(rot),sn=Math.sin(rot);hSph(M,b,d=>{let x=d[0]*r[0],y=d[1]*r[1];if(rot){const x2=x*cs-y*sn;y=x*sn+y*cs;x=x2}return[c[0]+x,c[1]+y,c[2]+d[2]*r[2]]},typeof col==='function'?col:()=>col,{ring:o.ring||6,seg:o.seg||10,mask:o.mask,nfn:d=>{const n=[d[0]/r[0],d[1]/r[1],d[2]/r[2]];const l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l,n[2]/l]}})}
/* a loft through elliptical rings: torsos, limbs, skirts, cloaks */
function hTube(M,b,rings,colFn,o){o=o||{};const S=Math.max(5,Math.round((o.seg||12)*(HU.res||1))),a0=o.a0??0,a1=o.a1??Math.PI*2;const full=o.a0===undefined;
  const pt=(r,a)=>[(r.cx||0)+Math.cos(a)*r.rx,r.y,(r.cz||0)+Math.sin(a)*r.rz];
  for(let i=0;i<rings.length-1;i++){const A=rings[i],B2=rings[i+1];const dy=B2.y-A.y||1e-4;for(let j=0;j<S;j++){const t0=a0+(a1-a0)*j/S,t1=a0+(a1-a0)*(j+1)/S;
      const nA=(r,r2,a)=>{const dr=(r2.rx-r.rx)/dy;const n=[Math.cos(a),-dr*.8*Math.sign(dy),Math.sin(a)];const l=Math.hypot(...n);return[n[0]/l,n[1]/l,n[2]/l]};
      hQuad(M,b,[pt(A,t0),pt(B2,t0),pt(B2,t1),pt(A,t1)],[nA(A,B2,t0),nA(A,B2,t0),nA(A,B2,t1),nA(A,B2,t1)],[colFn(i,t0),colFn(i+1,t0),colFn(i+1,t1),colFn(i,t1)])}}
  if(full&&o.capTop){const r=rings[rings.length-1];const c=[r.cx||0,r.y,r.cz||0];for(let j=0;j<S;j++){const t0=2*Math.PI*j/S,t1=2*Math.PI*(j+1)/S;const col=colFn(rings.length-1,t0);hpush(M,c,[0,1,0],col,b);hpush(M,pt(r,t0),[0,1,0],col,b);hpush(M,pt(r,t1),[0,1,0],col,b)}}
  if(full&&o.capBot){const r=rings[0];const c=[r.cx||0,r.y,r.cz||0];for(let j=0;j<S;j++){const t0=2*Math.PI*j/S,t1=2*Math.PI*(j+1)/S;const col=colFn(0,t0);hpush(M,c,[0,-1,0],col,b);hpush(M,pt(r,t0),[0,-1,0],col,b);hpush(M,pt(r,t1),[0,-1,0],col,b)}}}
/* ---------- the head shape ---------- */
function headFn(d,D,dn,k){k=k||1;const rx=.105*(.92+dn.headW*.16)*(D.headH/.235),ry=D.headH*.5,rz=.118*(D.headH/.235);const y=d[1];let wf=1;
  if(y>=.2)wf=(1-(y-.2)*.2)*(.96+dn.forehead*.08);else if(y>=-.35)wf=1+dn.cheek*.06*(1-Math.abs(y+.05)/.3);else{const t=(-.35-y)/.65;wf=1+((.6+dn.jaw*.32)-1)*Math.pow(t,.8);if(t>.72)wf*=1-(t-.72)/.28*.38}
  let x=d[0]*rx*wf*k,yy=y*ry*k,z=d[2]*rz*(d[2]>0?1.06:1)*k;if(y<-.4){const t=(-.4-y)/.6;yy-=(dn.chin-.5)*.04*t*k;if(d[2]<0)z-=(dn.chinFwd-.5)*.03*t*k}if(d[2]<-.6&&y>-.2&&y<.4)z*=.97;
  return[x,ry+yy,z]}
function headPoint(D,dn,x,y,inset){const z=-Math.sqrt(Math.max(.02,1-x*x-y*y));const d=[x,y,z];const l=Math.hypot(...d);const p=headFn([d[0]/l,d[1]/l,d[2]/l],D,dn);return[p[0],p[1],p[2]+(inset||0)]}
/* ---------- build a whole person ---------- */
function hairCol(dn,age){let c=HAIR_COLS[dn.hair.col]||HAIR_COLS[2];const g=age>=45?Math.min(.85,(age-45)/30):0;return mix3(c,[.78,.78,.76],g)}
function skinCol(dn){if(dn.skinRGB)return dn.skinRGB;const t=clamp(dn.skin,0,1)*(SKIN_RAMP.length-1);const i=Math.min(SKIN_RAMP.length-2,Math.floor(t));return mix3(SKIN_RAMP[i],SKIN_RAMP[i+1],t-i)}
function buildHuman(dn,age,ok){const D=bodyDims(dn,age);const M=HB();const out=(dn.out&&dn.out[ok])||dn.out.everyday;const skin=skinCol(dn),hc=hairCol(dn,age??30);
  const top=cp8Dye(DYES[out.topC]||DYES[0],skin),bot=cp8Dye(DYES[out.botC]||DYES[1],skin),shoe=DYES[out.shoeC]||DYES[2],acc=DYES[out.accC]||DYES[2],hatc=DYES[out.headC]||DYES[14];
  const longSkirt=['dress','gown','robe','chemise','kirtle'].includes(out.top),tunic=out.top==='tunic'||out.top==='surcoat'||out.top==='cotehardie',skirtB=out.bottom==='skirt';const sleevesLong=out.sleeves!=='short';const kidMode=(age??30)<13;
  const T=D.torso;const bel=dn.fat*.045;const vest=out.top==='vest';
  if(!HMB.on){
  /* torso (bone 1, from the waist up) */

  hTube(M,1,[{y:-.01,rx:D.waH,rz:D.waD},{y:T*.18,rx:D.waH+dn.fat*.015,rz:D.waD+bel,cz:-bel*.6},{y:T*.45,rx:(D.waH+D.shH*.88)/2,rz:D.chD,cz:-D.bust*.4},{y:T*.66,rx:D.shH*.86,rz:D.chD+D.bust+D.pec,cz:-(D.bust+D.pec)*.7},{y:T*.84,rx:D.shH*.98,rz:D.chD*.86},{y:T*.93,rx:D.shH*.86,rz:D.chD*.75},{y:T*.99,rx:D.shH*.62,rz:D.chD*.6},{y:T*1.02,rx:D.neckR*1.3,rz:D.neckR*1.2}],
    (i,a)=>{const front=Math.sin(a)<-.45;if(out.top==='bare')return paintAt(dn,skin,i*.7+a,'torso');return vest&&front&&i<5?acc:top},{seg:14});
  hTube(M,1,[{y:T*.98,rx:D.neckR*1.05,rz:D.neckR,cz:.006},{y:T+D.neck+.02,rx:D.neckR*.92,rz:D.neckR*.92,cz:.016}],()=>skin,{seg:10});
  if(out.top==='chemise'||out.top==='gown')hEll(M,1,[0,T*.97,-.01],[D.shH*.62,.012,D.chD*.62],skin,{seg:12,ring:3,mask:d=>d[1]>0});
  }
  if(!HMB.on){
  /* pelvis (bone 0) */
  hTube(M,0,[{y:-.1*D.H/1.75,rx:D.hipH*.55,rz:D.waD*.7},{y:-.055*D.H/1.75,rx:D.hipH*.95,rz:D.waD*1.05+dn.fat*.02},{y:0,rx:D.hipH,rz:D.waD*1.08+dn.fat*.02},{y:.075*D.H/1.75,rx:D.waH,rz:D.waD}],
    ()=>out.bottom==='loin'?bot:longSkirt||skirtB||tunic?top:(out.bottom==='none'?skin:bot),{seg:14,capBot:true});
  if(out.belt||out.top==='gown')hTube(M,0,[{y:.055,rx:D.waH+.012,rz:D.waD+.012},{y:.085,rx:D.waH+.012,rz:D.waD+.012}],()=>out.top==='gown'?[.86,.68,.28]:sc3(acc,.8),{seg:14});
  }
  /* skirts and tunics hang from the hips */
  const hem=out.bottom==='loin'?-D.thigh*.36:longSkirt?-(D.legLen-.09):tunic?-D.thigh*.55:skirtB?-(D.legLen*.72):null;
  if(hem!==null){HFX={D,k:'skirt'};const fl=out.top==='gown'?.17:longSkirt?.11:skirtB?.09:tunic?.032:.045;const sc=(skirtB||out.bottom==='loin')&&!longSkirt&&!tunic?bot:top;
    hTube(M,0,[{y:.07,rx:D.waH+.01,rz:D.waD+.01},{y:0,rx:D.hipH+.015,rz:D.waD*1.1+.02},{y:hem*.5,rx:D.hipH+fl*.5,rz:D.waD*1.06+fl*.42,cz:-.02},{y:hem,rx:D.hipH+fl*.78,rz:D.waD*1.08+fl*.55,cz:-.034}],(i,a)=>i>=3?sc3(sc,.86):sc,{seg:16});HFX=null}
  if(out.apron){HFX={D,k:'skirt'};const ah=-D.thigh*.75,afl=hem!==null?(out.top==='gown'?.17:longSkirt?.11:skirtB?.09:.05):.04;hTube(M,0,HMB.on?[{y:.075,rx:D.waH+.024,rz:D.waD+.024},{y:0,rx:D.hipH+.03,rz:D.waD*1.1+.035},{y:ah*.6,rx:D.hipH+afl*.62+.03,rz:D.waD*1.1+afl*.58+.035},{y:ah,rx:D.hipH+afl*.85+.03,rz:D.waD*1.15+afl*.8+.035}]:[{y:.07,rx:D.waH+.02,rz:D.waD+.02},{y:-D.thigh*.75,rx:D.hipH+.06,rz:D.waD*1.1+.06}],()=>out.top==='robe'?[.92,.9,.84]:acc,{seg:8,a0:Math.PI*1.18,a1:Math.PI*1.82});HFX=null}
  if(out.cloak){HFX={D,k:'cloak'};hTube(M,1,[{y:T*.98,rx:D.shH*.7,rz:D.chD*.75},{y:T*.82,rx:D.shH+.035,rz:D.chD+.05},{y:0,rx:D.shH+.06,rz:D.chD+.09},{y:-D.legLen*.62,rx:D.shH+.12,rz:D.chD+.16}],(i)=>i>=3?sc3(acc,.82):acc,{seg:12,a0:-.15,a1:Math.PI+.15});HFX=null}
  if(!HMB.on){
  /* arms (bones 3/5 upper, 4/6 forearm) */
  for(const[bu,bf]of[[3,4],[5,6]]){const sl=out.top==='bare'?paintAt(dn,skin,bu,'arm'):sleevesLong?top:(out.top==='chemise'||out.top==='gown'?skin:top);
    hEll(M,bu,[-.004*Math.sign(bu-4),-.02,0],[D.uaR*.95,D.uaR*.9,D.uaR*.95],sl,{seg:10,ring:6});
    hTube(M,bu,[{y:0,rx:D.uaR,rz:D.uaR},{y:-D.ua*.5,rx:D.uaR*.96,rz:D.uaR*.94},{y:-D.ua,rx:D.faR*1.08,rz:D.faR*1.05}],(i)=>!sleevesLong&&i>=1&&out.top!=='tunic'?skin:sl,{seg:10});
    hEll(M,bf,[0,0,.004],[D.faR*.98,D.faR*1.0,D.faR*.95],sleevesLong?sl:skin,{seg:8,ring:5});
    hTube(M,bf,[{y:0,rx:D.faR,rz:D.faR},{y:-D.fa*.45,rx:D.faR*.95,rz:D.faR*.9},{y:-D.fa,rx:D.faR*.7,rz:D.faR*.62}],(i)=>sleevesLong&&i<2?sl:skin,{seg:10});
    hEll(M,bf,[0,-D.fa-.036*D.H/1.75,-.003],[D.faR*.56,.046*D.H/1.75,D.faR*1.02],skin,{seg:8,ring:5})}
  /* legs (bones 7/9 thigh, 8/10 shin) */
  const legC=out.bottom==='none'||out.bottom==='loin'||(longSkirt&&out.bottom!=='trousers'&&out.bottom!=='hose')?skin:bot;const boots=out.shoes==='boots',bare=out.shoes==='bare';
  for(const[bt,bs]of[[7,8],[9,10]]){hEll(M,bt,[0,-.01,0],[D.thR*1.02,D.thR*1.05,D.thR],legC,{seg:10,ring:6});
    hTube(M,bt,[{y:0,rx:D.thR,rz:D.thR*1.02},{y:-D.thigh*.5,rx:D.thR*.88,rz:D.thR*.92},{y:-D.thigh,rx:D.knR,rz:D.knR}],()=>legC,{seg:10});
    hEll(M,bs,[0,0,-.003],[D.knR*.97,D.knR*1.0,D.knR*.96],legC,{seg:8,ring:5});const sh=D.shin-.055*D.H/1.75;
    hTube(M,bs,[{y:0,rx:D.knR,rz:D.knR},{y:-sh*.3,rx:D.calfR,rz:D.calfR*1.08,cz:.006},{y:-sh*.85,rx:D.knR*.66,rz:D.knR*.7},{y:-sh,rx:D.knR*.62,rz:D.knR*.66}],(i)=>boots&&i>=1?shoe:(bare?(dn.cann&&i>=1?mix3(skin,[.32,.24,.16],.55):skin):legC),{seg:10});
    hEll(M,bs,[0,-sh-.018,-.04*D.H/1.75],[.046*D.H/1.75,.032*D.H/1.75,.105*D.H/1.75],bare?skin:shoe,{seg:10,ring:5,mask:d=>true})}
  }
  if(dn.cann){for(let k=0;k<9;k++){const a=Math.PI*(1.15+k*.085);hEll(M,1,[Math.cos(a)*D.neckR*1.9,T*.98-Math.abs(k-4)*.012,Math.sin(a)*D.neckR*1.7],[.014,.022,.012],k%2?[.92,.9,.82]:[.55,.42,.3],{seg:6,ring:3})}}
  /* the head (bone 2) */
  const blush=[.95,.55,.55];const frk=dn.freckles||0;
  const faceCol=d=>{let c=skin;if(dn.blush>0&&d[2]<-.45&&Math.abs(Math.abs(d[0])-.55)<.22&&d[1]<.05&&d[1]>-.35)c=mix3(c,blush,dn.blush*.35*(1-Math.abs(Math.abs(d[0])-.55)/.22));
    /* freckles are small and faint: big dark blotches read as a second skin tone on the face */
    if(frk>0&&d[2]<-.3&&d[1]>-.3&&d[1]<.25&&Math.sin(d[0]*131+d[1]*97)*Math.sin(d[0]*83-d[1]*151)>.62-frk*.25)c=sc3(c,.93);if(dn.cann){const ae=Math.abs(Math.abs(d[0])-.36);if(d[2]<-.4&&ae<.2&&d[1]>-.05&&d[1]<.3)c=sc3(c,.55+ae*1.5);if(d[2]<-.5&&d[1]<-.35&&Math.abs(d[0])<.35)c=mix3(c,[.42,.08,.06],.55);if(dn.paintC&&Math.sin(d[0]*14+dn.uid%7)>.82&&d[2]<0)c=dn.paintC}
    if(D.elder>0&&d[2]<-.55&&d[1]<-.05&&d[1]>-.2&&Math.abs(d[0])>.22&&Math.abs(d[0])<.5)c=sc3(c,1-D.elder*.12);return c};
  hHead(M,D,dn,faceCol);
  const es=.72+dn.eyeSize*.22;const ex=.3+dn.eyeGap*.14,ey=.05+(dn.eyeY-.5)*.16;const tilt=(dn.eyeTilt-.5)*.5;const ir=EYE_COLS[dn.eye]||EYE_COLS[0];const lashes=D.fm<.5?.008:.004;
  if(!HMH.on)for(const sd of[-1,1]){const p=headPoint(D,dn,ex*sd,ey,.006);const rot=-tilt*sd;
    hEll(M,2,[p[0],p[1],p[2]+.004],[.026*es,.019*es,.012],[.98,.97,.95],{rot,seg:10,ring:5});
    hEll(M,2,[p[0],p[1]-.001,p[2]-.006],[.0145*es,.0165*es,.007],ir,{seg:10,ring:4});
    hEll(M,2,[p[0],p[1]-.001,p[2]-.0105],[.0072*es,.0085*es,.004],[.04,.03,.03],{seg:8,ring:3});
    hEll(M,2,[p[0]+.005*sd,p[1]+.006,p[2]-.0125],[.0035,.0035,.002],[1,1,1],{seg:6,ring:3});
    hEll(M,2,[p[0],p[1]+.016*es,p[2]-.004],[.028*es,lashes,.01],[.12,.08,.07],{rot,seg:8,ring:3});
    const bp=headPoint(D,dn,(ex+.02)*sd,ey+.13+(dn.browY-.5)*.08,.012);hEll(M,2,bp,[.03,.006+dn.browThick*.008,.01],sc3(hc,.85),{rot:-(dn.browTilt-.5)*.5*sd,seg:8,ring:3})}
  const np=headPoint(D,dn,0,-.1,.0);const nl=.017+dn.noseLen*.012,nw=.0095+dn.noseW*.008;
  
  const mp=headPoint(D,dn,0,-.5+(dn.mouthY-.5)*.1,.006);const mw=.021+dn.mouthW*.011,lf=.0032+dn.lipFull*.0036;const lip=mix3(skin,[.78,.36,.38],.45);
  
  if(!HMH.on)for(const sd of[-1,1]){const ep=headFn([sd,.02,.08],D,dn);const es2=.85+dn.earSize*.4;hEll(M,2,[ep[0]+.004*sd,ep[1]+.005,ep[2]+.01],[.012,.032*es2,.02*es2],sc3(skin,.95),{seg:8,ring:5});
    if(dn.earPoint>.6)hEll(M,2,[ep[0]+.006*sd,ep[1]+.03*es2,ep[2]+.018],[.008,.018*(dn.earPoint-.5)*2,.01],sc3(skin,.95),{seg:6,ring:3})}
  /* hair */
  const hs=typeof phase3Hair==='function'?'bald':dn.hair.style;const shell=(k,mask,bump,col)=>hSph(M,2,d=>{let f=k;if(bump)f+=Math.max(0,Math.sin(d[0]*19+d[2]*11)*Math.sin(d[1]*17+d[2]*7))*bump;return headFn(d,D,dn,f)},d=>sc3(col||hc,.92+d[1]*.08),{ring:12,seg:18,mask,nfn:d=>d});
  const capMask=(front,side,back)=>d=>{if(d[2]<-.35)return d[1]>front;if(d[2]<.3)return d[1]>side;return d[1]>back};
  const hatOn=out.head==='hood'||out.head==='coif'||out.head==='cap'||out.head==='straw'||out.head==='veil'||out.head==='kettle'||out.head==='chaperon';
  if(!kidMode||hs!=='tonsure'){if(hs==='short'&&!hatOn)shell(1.06,capMask(.42,.08,-.2));
    if(hs==='crop'&&!hatOn)shell(1.035,capMask(.5,.15,-.1));
    if((hs==='bob'||hs==='long'||hs==='bun'||hs==='braid'||hs==='pony')&&!hatOn)shell(1.07,capMask(.36,-.35,-.55));
    if(hs==='curly'&&!hatOn)shell(1.08,capMask(.32,-.1,-.4),.06);
    if(hs==='tonsure'&&!hatOn)shell(1.05,d=>capMask(.42,.0,-.3)(d)&&d[1]<.72);
    if(hs==='long'){HFX={D,k:'hair'};hTube(M,2,[{y:D.headH*.55,rx:.1*(D.headH/.235),rz:.09*(D.headH/.235),cz:.035},{y:D.headH*.1,rx:.105*(D.headH/.235),rz:.08*(D.headH/.235),cz:.05},{y:-D.neck-.05,rx:.11*(D.headH/.235),rz:.06,cz:.07},{y:-D.neck-.16,rx:.09*(D.headH/.235),rz:.04,cz:.085}],()=>hc,{seg:12,a0:-.1,a1:Math.PI+.1});HFX=null}
    if(hs==='bun')hEll(M,2,[0,D.headH*.78,.095*(D.headH/.235)],[.05,.05,.05],hc,{seg:10,ring:6});
    if(hs==='braid'){HFX={D,k:'hair'};for(let k=0;k<6;k++)hEll(M,2,[0,D.headH*.35-k*.045,.115+k*.004],[.026-k*.002,.028,.024],sc3(hc,k%2?.9:1),{seg:8,ring:5});HFX=null}
    if(hs==='pony'){HFX={D,k:'hair'};hEll(M,2,[0,D.headH*.72,.11],[.03,.03,.03],hc,{seg:8,ring:5});hTube(M,2,[{y:D.headH*.7,rx:.03,rz:.03,cz:.125},{y:D.headH*.2,rx:.036,rz:.03,cz:.15},{y:-.02,rx:.02,rz:.02,cz:.15}],()=>hc,{seg:8,capBot:true});HFX=null}}
  if(!kidMode&&!HMH.on){if(dn.beard==='mustache'||dn.beard==='short'||dn.beard==='full'){const p=headPoint(D,dn,0,-.41,0);hEll(M,2,[p[0],p[1]+.004,p[2]-.004],[.034+dn.mouthW*.01,.009,.014],sc3(hc,.92),{seg:8,ring:4})}
    if(dn.beard==='short')shell(1.035,d=>d[1]<-.28&&d[2]<.15&&!(d[2]<-.6&&d[1]>-.55&&Math.abs(d[0])<.25));
    if(dn.beard==='full')shell(1.055,d=>d[1]<-.2&&d[2]<.2&&!(d[2]<-.6&&d[1]>-.52&&Math.abs(d[0])<.24))}
  /* Phase 3 replaces the sculpted helmet-like old hair with individual ribbons. */
  if(typeof phase3Hair==='function')phase3Hair(M,D,dn,age,out,hc,kidMode);
  if(typeof phase3Garments==='function')phase3Garments(M,D,dn,age,out);originalHeadDress(M,D,dn,age);if(typeof dressDetails83==='function')dressDetails83(M,D,dn,age);
  if(HMB.on&&typeof mhbBuild==='function'){if(!mhbBuild(M,D,dn,age,out,skin,kidMode))HMB.on=false}
  /* headwear */
  if(out.head==='hood'){shell(1.14,d=>!(d[2]<-.22&&d[1]<.55&&Math.abs(d[0])<.7),0,hatc);hTube(M,2,[{y:-.02,rx:.12*(D.headH/.235),rz:.12*(D.headH/.235)},{y:-D.neck-.04,rx:D.shH*.8,rz:D.chD+.05}],()=>hatc,{seg:12})}
  if(out.head==='coif'||out.head==='cap')shell(out.head==='coif'?1.08:1.07,d=>out.head==='coif'?!(d[2]<-.35&&d[1]<.5)&&d[1]>-.55:d[1]>.25,0,hatc);
  if(out.head==='straw'){shell(1.05,capMask(.45,.1,-.1));hEll(M,2,[0,D.headH*.93,0],[.21*(D.headH/.235),.012,.21*(D.headH/.235)],[.86,.74,.42],{seg:14,ring:3});hEll(M,2,[0,D.headH*1.0,.005],[.1,.07,.1],[.86,.74,.42],{seg:12,ring:5,mask:d=>d[1]>-.1});hTube(M,2,[{y:D.headH*.95,rx:.102,rz:.102},{y:D.headH*.99,rx:.1,rz:.1}],()=>[.62,.2,.18],{seg:12})}
  if(out.head==='skull'){hSph(M,2,d=>headFn(d,D,dn,1.06),d=>{const ae=Math.abs(Math.abs(d[0])-.34);return d[2]<-.45&&ae<.16&&d[1]>-.05&&d[1]<.32?[.06,.05,.05]:(d[1]<-.45&&Math.abs(d[0])<.3&&Math.sin(d[0]*40)>0?[.75,.72,.64]:[.9,.88,.8])},{ring:12,seg:18,mask:d=>d[2]<-.15&&d[1]>-.85,nfn:d=>d})}
  if(out.head==='wreath')for(let k=0;k<12;k++){const a=k/12*Math.PI*2;const p=headFn([Math.cos(a)*.78,.55,Math.sin(a)*.78],D,dn,1.08);hEll(M,2,p,[.017,.017,.017],k%3?[.4,.68,.32]:pick([[.96,.4,.5],[.98,.86,.35],[.95,.95,.98]]),{seg:6,ring:4})}
  if(out.head==='circlet')hTube(M,2,[{y:D.headH*.72,rx:.112*(D.headH/.235),rz:.124*(D.headH/.235)},{y:D.headH*.77,rx:.11*(D.headH/.235),rz:.122*(D.headH/.235)}],()=>[.92,.76,.3],{seg:16});
  return{D,v:new Float32Array(M.v),n:M.v.length/10}}
/* ---------- skeleton and walk animation ---------- */
const HM={a:new Float32Array(16),b:new Float32Array(16),loc:[...Array(11)].map(()=>new Float32Array(16)),w:[...Array(11)].map(()=>new Float32Array(16))};
function hMul(o,a,b){const t=HM.a;for(let c=0;c<4;c++)for(let r=0;r<4;r++)t[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];o.set(t)}
function hTRS(o,x,y,z,rx,ry,rz){const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  /* R = Ry * Rx * Rz */const m00=cy*cz+sy*sx*sz,m01=-cy*sz+sy*sx*cz,m02=sy*cx,m10=cx*sz,m11=cx*cz,m12=-sx,m20=-sy*cz+cy*sx*sz,m21=sy*sz+cy*sx*cz,m22=cy*cx;
  o[0]=m00;o[1]=m10;o[2]=m20;o[3]=0;o[4]=m01;o[5]=m11;o[6]=m21;o[7]=0;o[8]=m02;o[9]=m12;o[10]=m22;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o}
const HPAR=[-1,0,1,1,3,1,5,0,7,0,9];
function poseBones(base,D,dn,anim,mvf,t,o){o=o||{};/* v104 Claude #2 · hook point for combat and others: return the (possibly new) pose options. */o=HH.filter('poseBones:prep',o,D,dn,anim,mvf,t)||o;const W=WALKS[dn.walk]||WALKS.normal;const st=W[0],arm=W[1],bounce=W[2],lean=W[3],chin=W[4],sway=W[5];const red=S.reduce?.6:1;
  const ph=anim||0,m=Math.min(1,mvf||0);const gph=(typeof gait99Phase==='function')?gait99Phase(ph,t,dn,o):ph;const runW=(typeof gait99RunAmt==='function')?gait99RunAmt(o.spd,m):0;const hipAmp=.48+.12*runW;const legM=(typeof gait104LegScale==='function'&&o.spd104!=null)?gait104LegScale(o.spd104,m):m;const sw=Math.max(-(.50+.16*runW),Math.min(.50+.16*runW,Math.sin(gph)*hipAmp*Math.min(1.06,st)*legM*Math.min(1.0,o.gSt||1)));const skirtLong=o.longSkirt?.55:1;const breathe=Math.sin(t*1.7)*.012;
  const bob=(typeof gait99Bob==='function')?gait99Bob(gph,bounce,m,red):Math.abs(Math.sin(gph))*.016*bounce*m*red;const stoop=D.elder*.22;const L=HM.loc;
  let P0=[D.legLen+bob-(1-Math.cos(sw))*.012,m>.04?-.02*m:0,(typeof gait99Pelvis==='function'?gait99Pelvis(gph,m,sway,o).yaw:Math.sin(gph)*sway*.25*m),(typeof gait99Pelvis==='function'?gait99Pelvis(gph,m,sway,o).roll:Math.sin(gph)*sway*.12*m)];
  /* v102 lead fix · F3 (ANIMATION-LOCK 8): style lean and age stoop were applied backwards; negative T1[0] is forward. */let T1=[(-(lean*m)-stoop+breathe)*1 - (m>.04?.03*m:0),(typeof gait99Chest==='function'?gait99Chest(gph,m,sway,P0,o): -Math.sin(gph)*.12*m), (typeof gait99ChestRoll==='function'?gait99ChestRoll(gph,m,o):0)];
  let hx=-chin+(o.talk?Math.sin(t*5.5)*.06:0)+stoop*.6 - (m>.04?T1[0]*.22:0),hy=o.look||0;if(o.twitch&&!S.reduce){const j=Math.sin(t*.9+o.twitch)*Math.sin(t*2.3);if(j>.72){hy+=Math.sin(t*31)*.35;hx+=Math.sin(t*23)*.2}}let H1=[hx,hy - (m>.04?T1[1]*.55:0),o.talk?Math.sin(t*3.1)*.04:0];;
  let la,ra,lf,rf;if(typeof gait99Arms==='function'){const A=gait99Arms(gph,m,st,arm,o,dn);la=A.la;ra=A.ra;lf=A.lf;rf=A.rf;}else{la=-sw*.9*arm;ra=sw*.9*arm;lf=.22+.1*m;rf=.22+.1*m;}
  if(o.work){la=1.1+Math.sin(t*8)*.6;ra=1.1+Math.sin(t*8+1.2)*.6;lf=.6;rf=.6}
  if(o.talk&&!m){ra=.35+Math.sin(t*2.3)*.25;rf=.9+Math.sin(t*3.7)*.3}
  if(o.wave){ra=2.6;rf=.4+Math.sin(t*10)*.5}
  let lz=.07+(1-D.fm)*.02,rz=-.07-(1-D.fm)*.02,legs=null;
  /* Service work uses calm, distinct gestures, independent of combat/carry poses. */
  if(o.service66&&!o.fight&&!o.carry63){const a=S.reduce?0:Math.sin(t*2.6),b=S.reduce?0:Math.sin(t*1.8+1);
    if(o.service66==='craft'){la=-.65;lf=-1.1;ra=-1.05+a*.32;rf=-.9+a*.25;T1[0]=.08;H1[0]=.18}
    else if(o.service66==='write'||o.service66==='read'){la=-.6;lf=-1.4;ra=-.65+a*.035;rf=-1.35+b*.055;H1[0]=.2;lz=.14;rz=-.2}
    else if(o.service66==='prepare'){la=-.75+b*.09;ra=-.85+a*.13;lf=-1.1;rf=-1.2;H1[0]=.12}
    else if(o.service66==='pray'){la=ra=-.6;lf=rf=-1.65;lz=.28;rz=-.28;H1[0]=.28}
    else if(o.service66==='cup'){la=-.15;lf=-.4;ra=-.65+a*.04;rf=-1.75+b*.04;H1[0]=.04}
    else if(o.service66==='rest'){la=ra=-.15;lf=rf=-.6;T1[0]=.12;H1[0]=.15}
    else{la=-.12;ra=-.2;lf=-.3;rf=-.55+b*.08;H1[1]=a*.08}
  }
  /* fighting poses, modelled on Red Dead fist fights: a bladed boxing guard with fists at the chin, jabs, crosses,
     hooks that turn the shoulders, uppercuts, body shots, a forearm block, the head snapping back when hit,
     grabbing the collar, and falling flat on your back when knocked out */
  if(o.fight){const F=o.fight,k=F.k||0,bb=S.reduce?0:Math.sin(t*4.2+(dn.uid%7));let tl=.16,ty=.2,hx2=.14,hy2=-.1,pY=D.legLen-.07+Math.abs(bb)*.014,pRx=0;
    la=-.95;lf=-1.75;ra=-.7;rf=-1.95;lz=.55;rz=-.58;legs=m>.25?null:[.26,-.48,.06,-.3];const fst=F.orig&&ORIG_POSES106.known[F.orig]?F.orig:F.st;/* v106 claudeB: Sol's real Original key rides in F.orig */
    /* v106 claudeB: the guard shows its side (F.gs, COMBAT-SPEC guard.0-3 as the player sees it: 0 high, 1 right = their left
       arm, 2 low, 3 left = their right arm). F.jolt (1 to 0) is a blocked blow landing on that guard. */
    if(fst==='guard'&&F.gs!=null){const g=F.gs|0,j=F.jolt||0;
      if(g===0){la=ra=-1.3;lf=rf=-2.15;lz=.7;rz=-.7;hx2=.3;tl=.22}
      else if(g===2){la=-.5;ra=-.45;lf=rf=-1.95;lz=.88;rz=-.88;tl=.38;hx2=.28;pY-=.035}
      else if(g===1){la=-1.35;lf=-2.25;lz=1.1;ty=-.12;hy2=.12;hx2=.2}
      else{ra=-1.35;rf=-2.25;rz=-1.1;ty=.5;hy2=-.28;hx2=.2}
      if(j>0){tl-=.1*j;hx2-=.3*j;pY-=.02*j;if(g===1||g===0){la+=.18*j;lz+=.2*j}if(g===3||g===0){ra+=.18*j;rz-=.2*j}if(g===2){tl+=.2*j}}}
    if(fst==='punch'){/* v104 Claude #2 · combat step 3 (COMBAT-SPEC 8): F.att 'jab' | 'strike' (default) | 'heavy' sets the size of the tell;
      F.swapK (0..0.7) makes a feint: the wind-up shows on the other side until k reaches swapK, then swaps through the guard. */
      const att=F.att||'strike',sw104=(F.swapK!=null&&F.swapK>0&&F.swapK<.7);
      let left=F.side<0,d=F.dir,pull=k<.7?k/.7:0;const hit=k<.7?0:k<1?(k-.7)/.3:Math.max(0,1-(k-1)*1.6);
      if(sw104&&k<.7){if(k<F.swapK){left=!left;pull=Math.min(1,k/F.swapK)*.85;if(k>F.swapK-.06)pull*=(F.swapK-k)/.06}else pull=Math.min(1,(k-F.swapK)/Math.max(.05,.7-F.swapK))}
      const straight=!!F.straight||att==='jab';/* a jab snaps out straight and comes straight back */const big=att==='jab'?.35:att==='heavy'?1.55:1;pull*=big;
      /* wind up: cock the fist back by the shoulder (low for an uppercut), then snap it out */
      let a=d===0?-.55+.35*pull:-.6+.4*pull,f=d===0?-1.85+.65*pull:-2.0-.35*pull,sz=d===1||d===3?.25*pull*(straight?0:1):0,tw=-.35*pull;
      if(att==='heavy'&&k<.7){/* heavy: shoulder and hip load back, weight sinks onto the rear leg; a tell nobody can miss */
        const q=Math.min(1,k/.7),e=q*q*(3-2*q);tl+=-.10*e;pY-=.05*e;pRx+=-.06*e;hy2+=(left?.22:-.22)*e;tw-=.30*e;
        if(!legs||m<=.25)legs=[.26+.12*e,-.48-.18*e,.06-.10*e,-.3-.12*e]}

      if(hit>0){if(d===0){a=-.2-.75*hit;f=-1.2-1.85*hit;tl=.16-.08*hit}else if(d===2){a=-.45-.3*hit;f=-1.3+.4*hit;tl=.16+.3*hit}else if(straight){a=-.85-.7*hit;f=-1.95+1.8*hit}else{a=-1.05-.35*hit;f=-1.5+.35*hit;sz=.3+.65*hit}tw=.55*hit}
      if(left){la=a;lf=f;lz=.55+sz*.6;ty=.2-tw}else{ra=a;rf=f;rz=-.58-sz*.6;ty=.2+tw}tl+=.1*hit;hy2=-.1+(left?.15:-.15)*hit}
    else if(fst==='block'){la=ra=-1.05;lf=rf=-2.0;lz=.75;rz=-.75;hx2=.32;tl=.26;ty=.05}
    else if(fst==='exhausted'){/* v104 Claude #2 · guard dropped, stooped, heaving for breath; hands hang open (k = the brain's exhaustion timer, 0 to 1) */
      const br=S.reduce?0:Math.sin(t*5.2),q=F.q!=null?Math.max(0,Math.min(1,F.q)):(k>.75?1-.7*Math.min(1,(k-.75)/.25):1);/* v105 merge: k is the brawl brain's exhaustion timer; rise during its last quarter so the guard does not pop back */
      la=-.18+.04*br*q;ra=-.2+.04*br*q;lf=-.32;rf=-.36;lz=.16;rz=-.16;tl=.16+.20*q+.05*br*q;hx2=.14+.08*q;hy2=0;ty=.04;
      pY=D.legLen-.05-.02*q+.008*br*q;if(!legs||m<=.25)legs=[.18*q,-.32*q,.10*q,-.24*q]}
    else if(fst==='hit'||fst==='stagger'){const sd=F.side||1,kind=fst==='stagger'?'heavy':(F.kind||'head');
      /* the hit lands fast and the body recovers slowly: a sharp rise then a long ease back */
      const q=fst==='stagger'?1:(k<.18?k/.18:Math.pow(1-(k-.18)/.82,1.6));
      if(kind==='body'||kind==='stab'){/* doubled over, both hands to the gut */tl=.16+.62*q;hx2=.14+.3*q;hy2=0;la=-.6;ra=-.65;lf=-1.75;rf=-1.65;lz=.85;rz=-.85;ty=.12*sd*q;if(legs)legs=[.42*q,-.7*q,.25*q,-.5*q];pY-=.12*q}
      else if(kind==='upper'){/* chin snaps up, arms fly out */tl=.16-.5*q;hx2=.14-.95*q;hy2=0;la=-.35;ra=-.35;lf=rf=-.6;lz=-.4*q;rz=.4*q;if(legs)legs=[-.12*q,-.12,.08,-.25*q]}
      else if(kind==='heavy'){/* a big stagger back, arms windmilling */tl=.16-.65*q;hx2=.14-.55*q;hy2=.5*sd*q;la=-.15-.9*q*Math.max(0,Math.sin(t*9));ra=-.2-.7*q;lf=rf=-.45;lz=-.7*q;rz=.7*q;ty=-.45*sd*q;if(legs)legs=[-.3*q,-.35,.35*q,-.55*q]}
      else if(kind==='slash'){/* twist away from the cut, the near hand clutches the wound */tl=.16+.05*q;hx2=.14-.25*q;hy2=.4*sd*q;ty=-.6*sd*q;
        if(sd>0){la=-.6;lf=-1.95;lz=1.0*q+.3;ra=-.3;rf=-.55;rz=.35*q}else{ra=-.6;rf=-1.95;rz=-1.0*q-.3;la=-.3;lf=-.55;lz=-.35*q}if(legs)legs=[.12*q,-.3*q,-.08,-.15]}
      else{/* head: snaps back and to the side */tl=.16-.42*q;hx2=.14-.65*q;hy2=.5*sd*q;la=-.5+.35*q;ra=-.45+.3*q;lf=rf=-1.1+.45*q;lz=.55-.8*q;rz=-.58+.88*q;ty=-.3*sd*q;if(legs)legs=[.05,-.2-.1*q,-.15*q,-.1]}}
    else if(fst==='wounded'){/* the hand goes to where it hurts (Euphoria style): face, gut, the cut arm, the hurt leg */const z=F.zone||'chest',sd=F.side||1;tl=.32;hx2=.2;ty=.1*sd;hy2=-.1;
      la=-.5;lf=-1.85;lz=1.0;ra=F.guard?-.75:-.25;rf=F.guard?-1.7:-.4;rz=F.guard?-.5:-.1;if(legs)legs=[.3,-.6,.05,-.2];pY-=.04;
      if(z==='head'){if(sd>0){ra=-2.15;rf=-1.95;rz=-.85}else{la=-2.15;lf=-1.95;lz=.85}hx2=.35;tl=.25}
      else if(z==='gut'||z==='stab'){la=-.6;lf=-1.75;lz=.9;ra=-.62;rf=-1.65;rz=-.9;tl=.45;hx2=.3}
      else if(z==='arm'){if(sd>0){la=-.95;lf=-1.55;lz=1.3;ra=.1;rf=-.1;rz=-.12}else{ra=-.95;rf=-1.55;rz=-1.3;la=.1;lf=-.1;lz=.12}ty=.2*sd}
      else if(z==='leg'){if(sd>0){ra=-.35;rf=-.75;rz=-.35}else{la=-.35;lf=-.75;lz=.35}tl=.45;if(legs)legs=sd>0?[.05,-.15,.45,-.85]:[.45,-.85,.05,-.15];pY-=.08}}
    else if(fst==='choked'){/* hands clawing at the arms on their throat, head forced back, knees giving way */const sh=S.reduce?0:Math.sin(t*21)*.07*(1-k*.5);la=ra=-1.3;lf=rf=-1.25;lz=.62;rz=-.62;hx2=-.55+sh;hy2=sh;tl=-.12;ty=sh;if(legs||true)legs=[.25*k,-.65*k,.3*k,-.75*k];pY-=.3*k}
    else if(fst==='grab'){la=ra=-1.5;lf=rf=-.5;lz=.18;rz=-.18;tl=.3;ty=0}
    else if(fst==='grabbed'){la=ra=-1.05;lf=rf=-1.5;lz=.2;rz=-.2;tl=-.12;hx2=-.3;ty=bb*.1}
    else if(fst==='die'){const fw=F.fwd?-1:1,hs=!!F.hs;const kb=Math.min(1,k/(hs?.15:.38)),t0=Math.max(0,Math.min(1,(k-(hs?.12:.3))/(hs?.6:.62))),tp=t0*t0*(3-2*t0),bnc=k>.9?Math.sin((k-.9)/.1*Math.PI)*.06:0;const L2=(a,b)=>a+(b-a)*tp;pRx=(-1.52*tp+bnc)*fw;pY=L2(D.legLen-D.legLen*.45*kb,.17);legs=[L2(.95*kb,.05),L2(-1.75*kb,-.08),L2(.85*kb,-.12),L2(-1.6*kb,-.04)];tl=L2(.32*kb,.04);ty=0;const E=F.fwd?{la:-2.6,ra:-2.6,lf:-.25,rf:-.25,lz:.25,rz:-.25,hx:.3,hy:.6}:{la:-.15,ra:-.35,lf:-.25,rf:-.15,lz:-.9,rz:1.05,hx:-.25,hy:.7};la=L2(-.3*kb,E.la);ra=L2(-.38*kb,E.ra);lf=L2(-.45*kb,E.lf);rf=L2(-.4*kb,E.rf);lz=L2(.32*kb,E.lz);rz=L2(-.32*kb,E.rz);hx2=L2(hs?-.55*kb:.38*kb,E.hx);hy2=L2(.12*kb,E.hy)}else if(fst==='crawl'){const c=t*2.4,s1=Math.sin(c),s2=Math.sin(c+Math.PI);pRx=1.42;pY=.22;tl=-.12;ty=.1*s1;hx2=-.55;hy2=.15*s1;la=-2.3-.45*s1;ra=-2.3-.45*s2;lf=-.5-.5*Math.max(0,s1);rf=-.5-.5*Math.max(0,s2);lz=.38;rz=-.38;legs=[.12+.3*Math.max(0,s2),-.25-.55*Math.max(0,s2),.06,-.12]}else if(fst==='ride'){const g=F.gal||0,ph=F.ph||0;pY=D.legLen*.5;pRx=-(F.rock||0);legs=F.bench?[1.42,-1.48,1.42,-1.48]:[.78,-1.0,.78,-1.0];tl=F.bench?.06:.08+.32*g;ty=0;hx2=F.bench?0:-.05-.2*g;hy2=F.look||0;la=ra=-.5-.3*g;lf=rf=-1.0;lz=.12;rz=-.12}
    else if(fst==='ko'){const fw=F.fwd?-1:1;pRx=-1.52*k*fw;pY=D.legLen+(.17-D.legLen)*k;la=-.15;ra=-.35;lf=-.25;rf=-.15;lz=-.9*k;rz=1.05*k;tl=.04;ty=0;hx2=-.25*k;hy2=.7*k;legs=[.05*k,-.08,-.12*k,-.04];if(F.fwd){la=ra=-2.6*k;lf=rf=-.25;lz=.25*k;rz=-.25*k;hx2=.3*k;hy2=.6*k}}
    /* the law (v24): a witness pointing and shouting, hands up, cowering, taking a bribe, a watchman's raised palm,
       sword guard with the point at you, an overhead cut, a crossbow at the shoulder and the reload, and talking */
    else if(fst==='point'){pY=D.legLen;legs=m>.25?null:[.04,-.05,-.06,-.02];tl=.04;ty=-.2;hx2=.02;hy2=.14;ra=-1.52+(S.reduce?0:Math.sin(t*9)*.07);rf=-.08;rz=-.1;la=-.28;lf=-.55;lz=.14}
    else if(fst==='handsup'){pY=D.legLen;legs=m>.25?null:[0,0,0,0];tl=-.06;ty=0;hx2=-.08;hy2=0;la=ra=-2.85;lf=rf=-.55;lz=.42;rz=-.42}
    else if(fst==='cower'){const sh=S.reduce?0:Math.sin(t*17)*.04;pY=D.legLen-.22;legs=[.75,-1.25,.7,-1.2];tl=.55;ty=sh;hx2=.42;hy2=0;la=ra=-1.75+sh;lf=rf=-2.1;lz=.6;rz=-.6}
    else if(fst==='take'){pY=D.legLen;legs=m>.25?null:[0,0,0,0];tl=.12;ty=.1;hx2=.38;hy2=.05;ra=-1.05;rf=-1.0;rz=-.15;la=-.15;lf=-.3;lz=.1}
    else if(fst==='halt'){pY=D.legLen;legs=m>.25?null:[.18,-.1,-.12,-.05];tl=.02;ty=.2;hx2=0;hy2=-.18;ra=-1.15;rf=-.75;rz=-.2;la=-1.55;lf=-.4;lz=.22}
    else if(fst==='sword'){pY=D.legLen-.06;legs=m>.25?null:[.3,-.45,-.12,-.22];tl=.12;ty=.32;hx2=.04;hy2=-.28;ra=-1.15;rf=-.75;rz=-.2;la=-.45;lf=-1.25;lz=.45}
    else if(fst==='swing'){const w=k<.55?k/.55:1,s=k<.55?0:Math.min(1,(k-.55)/.2);pY=D.legLen-.06;legs=m>.25?null:[.36,-.5,-.18,-.2];ra=-1.15-1.75*w+2.3*s;rf=-.75-.7*w+1.0*s;rz=-.2-.25*w+.35*s;tl=.12-.12*w+.4*s;ty=.32+.25*w-.75*s;hx2=.04-.08*w+.2*s;hy2=-.28;la=-.45;lf=-1.25;lz=.45}
    else if(fst==='aim'){pY=D.legLen-.03;legs=m>.25?null:[.25,-.3,-.15,-.1];tl=.08;ty=.42;hx2=.12;hy2=-.4;la=-1.5;lf=-.25;lz=.28;ra=-1.15;rf=-1.55;rz=-.35}
    else if(fst==='reload'){const c=(t*2.2)%1,pull=Math.sin(c*Math.PI);pY=D.legLen-.12;legs=[.55,-.6,-.1,-.15];tl=.5+.15*pull;ty=.05;hx2=.35;hy2=0;la=ra=-.7+.4*pull;lf=rf=-.4-.9*pull;lz=.25;rz=-.25}
    /* v25 idle life: folded arms, hands on hips, a scratch of the head, a stretch, a look around, rubbing cold hands, and arguing */
    else if(fst==='idle'){const a=Math.sin(Math.min(1,Math.max(0,k))*Math.PI),e=a*a*(3-2*a);pY=D.legLen;legs=m>.25?null:[0,0,0,0];tl=.03;ty=0;hx2=0;hy2=0;la=0;ra=0;lf=-.18;rf=-.18;lz=.07;rz=-.07;const L=(x,y)=>x+(y-x)*e;const vv=F.v|0;
      if(vv===0){la=ra=L(0,-.55);lf=rf=L(-.18,-1.95);lz=L(.07,.5);rz=L(-.07,-.5);hx2=L(0,-.06)}
      else if(vv===1){la=ra=L(0,.15);lf=rf=L(-.18,-1.25);lz=L(.07,.78);rz=L(-.07,-.78);tl=L(.03,-.04)}
      else if(vv===2){ra=L(0,-2.55);rf=L(-.18,-1.95);rz=L(-.07,-.35);hx2=L(0,.12);hy2=L(0,.18)+(S.reduce?0:Math.sin(t*14)*.03*e)}
      else if(vv===3){la=ra=L(0,-2.9);lf=rf=L(-.18,-.25);lz=L(.07,.32);rz=L(-.07,-.32);tl=L(.03,-.16);hx2=L(0,-.28)}
      else if(vv===4){hy2=Math.sin(k*6.283)*.7*a;hx2=.04*a;ty=Math.sin(k*6.283)*.15*a}
      else{const w=S.reduce?0:Math.sin(t*9)*.08*e;la=ra=L(0,-.95)+w;lf=rf=L(-.18,-1.55);lz=L(.07,.36);rz=L(-.07,-.36);hx2=L(0,.18)}}
    else if(fst==='argue'){const w=S.reduce?0:1;pY=D.legLen;legs=m>.25?null:[.12,-.1,-.08,-.05];tl=.12;ty=Math.sin(t*3)*.12*w;hx2=.1+Math.sin(t*6)*.05*w;hy2=Math.sin(t*2.3)*.12*w;ra=-1.3+Math.sin(t*7)*.4*w;rf=-.6+Math.sin(t*9)*.3*w;rz=-.25;la=-.6+Math.sin(t*5+1)*.3*w;lf=-1.0;lz=.3}
    /* v31 combat extensions: short, readable evasions and messy close-range exchanges. */
    else if(fst==='feint'){const q=Math.min(1,Math.max(0,k)),a=Math.sin(q*Math.PI);pY=D.legLen-.06;legs=m>.25?null:[.24,-.38,-.1,-.2];tl=.12+.12*a;ty=.22*F.side*a;hx2=.12;hy2=-.16*F.side*a;la=-.95-.28*a;ra=-.7;lf=-1.7;rf=-1.85;lz=.5;rz=-.55}
    else if(fst==='kick'){const q=Math.min(1,Math.max(0,k)),out=q<.35?q/.35:q<.68?1:1-(q-.68)/.32;pY=D.legLen-.08;legs=[.2,-.35,-.08,-.15];tl=.18-.18*out;ty=.2*F.side;hx2=.12;hy2=-.15*F.side;la=-1.05;ra=-.55;lf=-1.8;rf=-1.9;lz=.55;rz=-.58;if(F.side<0){legs[0]=-.15*out;legs[1]=-.15*out}else{legs[2]=-.15*out;legs[3]=-.15*out}}
    else if(fst==='dodge'){const q=Math.min(1,Math.max(0,k)),a=Math.sin(q*Math.PI);pY=D.legLen-.12-.16*a;legs=[.42*a,-.68*a,-.12,-.18];tl=.25*a;ty=.38*(F.side||1)*a;hx2=.1;hy2=-.2*(F.side||1)*a;la=-.75;ra=-.8;lf=-1.55;rf=-1.7;lz=.72;rz=-.7}
    else if(fst==='stumble'){const q=Math.min(1,Math.max(0,k)),a=Math.sin(q*Math.PI);pY=D.legLen-.08-.12*a;legs=[-.18*a,-.28*a,.38*a,-.55*a];tl=-.18-.35*a;ty=.28*(F.side||1)*a;hx2=-.2*a;hy2=.36*(F.side||1)*a;la=-.25-.65*a;ra=-.2-.55*a;lf=-.6;rf=-.55;lz=-.65*a;rz=.7*a}
    else if(fst==='clinch'){const q=Math.min(1,Math.max(0,k)),a=.5+.5*Math.sin(t*11);pY=D.legLen-.1;legs=[.28,-.45,.2,-.38];tl=.3+.12*a;ty=.18*(F.side||1);hx2=.28;hy2=.15*(F.side||1);la=-1.45-.12*a;ra=-1.4+.12*a;lf=-.7;rf=-.75;lz=.18;rz=-.18}
    else if(fst==='talk'){pY=D.legLen;legs=m>.25?null:[0,0,0,0];tl=.03;ty=0;hx2=0;hy2=0;ra=-.65+(S.reduce?0:Math.sin(t*3)*.3);rf=-1.0+(S.reduce?0:Math.sin(t*4.4)*.3);rz=-.15;la=-.2;lf=-.4;lz=.12}
    /* v105 claudeB · poses for combat and reels. k runs 0 to 1 through each move; F.side picks the arm. Values are written facing forward like the ones above.
       parry: the lead forearm meets the blow and sweeps it outside. surrender: hands open at the shoulders, down onto both knees, head bowed.
       kofall: knees go, then the shoulder (the body lies on its front at 1). getup: from flat on the back, up through a kneel to the guard.
       kneel: one knee down, working low in front (the latch repair), the right hand strikes in rhythm. */
    else if(fst==='parry'){const q=Math.min(1,Math.max(0,k)),sd=F.side||-1,meet=q<.35?q/.35:1,sweep=q<.35?0:Math.min(1,(q-.35)/.4),back=q<.75?0:(q-.75)/.25,e=meet*(1-back);
      pY=D.legLen-.08;legs=m>.25?null:[.3,-.5,.02,-.28];tl=.2;hx2=.2;const arm=-1.35-.2*e,fo=-1.55+.35*e,cross=.95*meet*(1-sweep)+(-.15)*sweep;
      if(sd<0){la=arm;lf=fo;lz=.55+cross*(1-back);ra=-.75;rf=-1.9;rz=-.6;ty=.2-.3*e*(1-sweep)+.15*sweep}else{ra=arm;rf=fo;rz=-.58-cross*(1-back);la=-.95;lf=-1.75;lz=.55;ty=.2+.3*e*(1-sweep)-.15*sweep}hy2=-.1*sd*e}
    else if(fst==='surrender'){const q=Math.min(1,Math.max(0,k)),up=Math.min(1,q/.3),dn=q<.25?0:Math.min(1,(q-.25)/.55),bow=q<.6?0:Math.min(1,(q-.6)/.4),e=dn*dn*(3-2*dn);
      pY=D.legLen+(D.thigh+.07-D.legLen)*e;legs=[.5*Math.sin(e*Math.PI)*.6,-1.62*e,.5*Math.sin(e*Math.PI)*.6,-1.62*e];tl=.04+.16*bow;ty=0;hx2=.08+.55*bow;hy2=0;
      la=ra=-.3-.5*up+.1*bow;lf=rf=-.35-1.75*up;lz=.12-.42*up;rz=-.12+.42*up}
    else if(fst==='kofall'){/* v106 claudeB: keyframed. The knees go, the hands reach for the ground, the body lands prone with the face
         turned toward F.side and the knee on that side drawn up. The rig's ground pass (rig106Seat) keeps every limb on the floor. */
      const sd=F.side<0?-1:1,X=kf106([[0,[D.legLen-.07,0,.26,-.48,.06,-.3,.16,.2,.14,-.1,-.95,-1.75,.55,-.7,-1.95,-.58,0]],
        [.33,[D.thigh+.08,.05,.12,-1.5,.08,-1.45,.45,.1*sd,.45,0,-.25,-.4,.2,-.25,-.4,-.2,0]],
        [.62,[D.thigh*.55,.95,.05,-.9,.02,-.85,.2,.05*sd,.1,.3*sd,-1.5,-.35,.35,-1.5,-.35,-.35,.05*sd]],
        [.9,kof106(D,sd)]],Math.min(1,Math.max(0,k)));
      pY=X[0];pRx=X[1];legs=[X[2],X[3],X[4],X[5]];tl=X[6];ty=X[7];hx2=X[8];hy2=X[9];la=X[10];lf=X[11];lz=X[12];ra=X[13];rf=X[14];rz=X[15];F.roll=X[16]}
    else if(fst.startsWith('orig.')||fst==='thrown'){/* v106 claudeB: the Originals' own fight set (staff, lucha canaria, stones), keyframed in orig106Pose */
      const X=orig106Pose(fst,k,F,D,t);if(X){pY=X[0];pRx=X[1];legs=[X[2],X[3],X[4],X[5]];tl=X[6];ty=X[7];hx2=X[8];hy2=X[9];la=X[10];lf=X[11];lz=X[12];ra=X[13];rf=X[14];rz=X[15];F.roll=X[16]}}
    else if(fst==='getup'&&F.front&&k<.72){/* v106 claudeB: up from prone: hands under the shoulders and push, knees under the hips, then the
         same kneel the back get-up passes through (q .65), so the two finish identically. */
      const sd=F.side<0?-1:1,X=kf106([[0,kof106(D,sd)],[.3,[.3,1.25,.1,-.3,.1,-.3,-.25,0,-.2,.2*sd,-1.3,-.25,.25,-1.3,-.25,-.25,0]],
        [.55,[D.thigh*.75,.95,1.0,-1.55,.95,-1.5,-.1,0,-.1,0,-1.0,-.2,.2,-1.0,-.2,-.2,0]],
        [.72,[D.thigh+.06,0,1.0,-1.45,.25,-1.6,.29,0,.25,0,-.1,-.25,.15,-.85,-.75,-.15,0]]],Math.max(0,k));
      pY=X[0];pRx=X[1];legs=[X[2],X[3],X[4],X[5]];tl=X[6];ty=X[7];hx2=X[8];hy2=X[9];la=X[10];lf=X[11];lz=X[12];ra=X[13];rf=X[14];rz=X[15];F.roll=X[16]}
    else if(fst==='getup'){const q=F.front?.65+(Math.min(1,k)-.72)/.28*.35:Math.min(1,Math.max(0,k)),sit=Math.min(1,q/.35),kn=q<.3?0:Math.min(1,(q-.3)/.35),st2=q<.65?0:Math.min(1,(q-.65)/.35),e=st2*st2*(3-2*st2);
      const kneelY=D.thigh+.06;pRx=-1.52*(1-sit);pY=.17+(kneelY-.17)*kn+(D.legLen-.06-kneelY)*e;legs=[.05+.95*kn*(1-e)+.26*e,-.1-1.35*kn*(1-e)-.48*e,.05+.2*kn*(1-e)+.06*e,-.1-1.5*kn*(1-e)-.3*e];
      tl=.04+.5*sit*(1-kn)+.25*kn*(1-e)+.16*e;ty=0;hx2=-.25*(1-sit)+.25*sit*(1-e)+.14*e;hy2=0;la=-.3+.2*sit-.65*e;ra=-.35-.5*sit*(1-e)-.35*e;lf=-.25-1.0*sit*(1-kn)-1.5*e;rf=-.15-.6*sit-1.2*e;lz=.15+.4*e;rz=-.15-.43*e}
    else if(fst==='kneel'){const q=Math.min(1,Math.max(0,k)),dn=Math.min(1,q/.3),e=dn*dn*(3-2*dn),hit=S.reduce?.5:.5+.5*Math.sin(t*6.5);
      pY=D.legLen+(D.thigh+.08-D.legLen)*e;legs=[1.5*e,-1.5*e,.12*e,-1.62*e];tl=.04+.42*e;ty=-.12*e;hx2=.08+.38*e;hy2=-.08*e;
      la=-.4-.75*e;lf=-.4-.6*e;lz=.12+.2*e;ra=-.35-(.95-.55*hit)*e;rf=-.45-(1.1+.45*(1-hit))*e;rz=-.15-.1*e}
    /* v105 claudeB: in a long skirt the guard, strikes and evasions take a shorter stance, so the front knee stays inside the skirt */
    /* v106 claudeB: holding an improvised weapon (F.obj from body106). A light thing is raised in the right hand; a log is held
       two-handed over the right shoulder like a bat; a lump (barrel, stone, quern) is hugged at the chest. Swings follow. */
    if(F.obj){const ob=F.obj;if(fst==='swing'){if(ob.heavy){la=ra*.96;lf=rf;lz=ob.lump?.2:-.28}}
      else if(fst==='guard'||fst==='block'||fst==='wounded'||fst==='exhausted'||fst==='feint'||fst==='parry'){
        if(ob.lump){la=ra=-.95;lf=rf=-1.55;lz=.12;rz=-.12}else if(ob.heavy){ra=-.65;rf=-1.35;rz=-.3;la=-.75;lf=-1.2;lz=-.2}else{ra=-1.6;rf=-1.5;rz=-.5}}}
    if(o.longSkirt&&legs&&['punch','guard','block','feint','dodge','parry','exhausted','kick','clinch'].includes(fst))legs=legs.map((v,i)=>v*(i%2?.8:.6));
    /* this body faces local -z, so forward for arms, torso and head is a positive x rotation for limbs and negative for the spine: the values above are written facing forward and flipped here */
    la=-la;lf=-lf;ra=-ra;rf=-rf;P0=[pY,-pRx,0,(F.roll||0)*(fst==='kofall'||fst==='getup'||fst==='thrown'||fst.startsWith('orig.')?1:k)];T1=[-(tl+bb*.02),ty,0];H1=[-hx2,hy2,0]}
  /* v26 life: hips and shoulders counter rotate, the head stays steady, bodies bank into turns and lean into a run, elbows bend on the forward swing, and people standing about shift their weight */
  let wsh=0;if(!o.fight&&!o.work){const q=S.reduce?.5:1,sp=o.spd||0,run=((typeof gait99RunAmt==='function')?gait99RunAmt(sp,m):Math.max(0,Math.min(1,(sp-2.75)/2.5))*m),tr=Math.max(-3,Math.min(3,o.turn||0)),id=1-m;
    P0[2]+=Math.sin(ph)*.06*m*st*q;T1[1]-=Math.sin(ph)*.12*m*st*q;H1[1]-=(T1[1]+P0[2])*.85;
    T1[0]-=run*.24;H1[0]+=run*.16;T1[2]+=tr*.05*m*q;P0[3]+=tr*.03*m*q;H1[2]-=tr*.025*m*q;
    lf+=Math.max(0,la)*.5*m+run*.95;rf+=Math.max(0,ra)*.5*m+run*.95;la*=1+run*.35;ra*=1+run*.35;lz+=run*.05;rz-=run*.05;
    if(id>.4&&!o.talk){const u=(+dn.uid||7)%17;wsh=Math.sin(t*.33+u)*.045*id*q;P0[3]+=wsh;T1[2]-=wsh*.75;H1[1]+=Math.sin(t*.21+u*.7)*.12*id*q;H1[0]+=Math.sin(t*.29+u)*.03*id*q;lz+=Math.abs(wsh)*.6;rz-=Math.abs(wsh)*.6}}
  /* physical hit reactions (springs driven by where and how hard the blow landed, see js9x): added on top of any pose */
  /* v83.4 body language (life-v834.js): emotion-driven resting poses, irregular motion, gestures and nods */
  if(typeof bodyLife834==='function'&&!o.fight&&!o.work&&!o.service66&&!o.carry63&&!o.wave&&!(o.face&&(o.face.dead||o.face.lid>=1))){try{const A={la,lf,ra,rf,lz,rz,P0,T1,H1,m};bodyLife834(A,dn,o,t);la=A.la;lf=A.lf;ra=A.ra;rf=A.rf;lz=A.lz;rz=A.rz}catch(err){if(typeof logErr==='function')logErr(err&&err.message,'life834')}}
  if(o.act&&typeof actPose==='function'){const A={la,ra,lf,rf,lz,rz,legs,P0,T1,H1,m,ph,t,sw};actPose(o,A,D,dn);la=A.la;ra=A.ra;lf=A.lf;rf=A.rf;lz=A.lz;rz=A.rz;legs=A.legs}
  if(o.gaze)H1[1]+=o.gaze;const RX=o.react;if(RX){T1[0]+=RX.tp;T1[1]+=RX.ty;T1[2]+=RX.tr;H1[0]+=RX.hp;H1[1]+=RX.hy;H1[2]+=RX.hr;la+=RX.al;ra+=RX.ar;lz+=RX.az;rz-=RX.az;P0[0]-=RX.dn;if(RX.lf)lf+=RX.lf;if(RX.rf)rf+=RX.rf}
  if(typeof carryPose63==='function'){const G={la,ra,lf,rf,lz,rz,legs,P0,T1,H1};carryPose63(o,G,D);la=G.la;ra=G.ra;lf=G.lf;rf=G.rf;lz=G.lz;rz=G.rz;legs=G.legs}
  if(o.pale&&typeof paleGlitch==='function'){const G={la,ra,lf,rf,lz,rz,legs,P0,T1,H1,t,m};paleGlitch(o,G,D);la=G.la;ra=G.ra;lf=G.lf;rf=G.rf;lz=G.lz;rz=G.rz;legs=G.legs}
  const kL=RX?RX.kl:0,kR=RX?RX.kr:0;
  let kl,kr;
  if(!legs){if(typeof gait99Knees==='function'){const K9=gait99Knees(gph,m,st,(typeof gait99RunAmt==='function')?gait99RunAmt(o.spd,m):0);kl=K9.kl;kr=K9.kr;}else{kl=-(.18+Math.max(0,Math.sin(gph+1.4))*.62)*m*st;kr=-(.18+Math.max(0,Math.sin(gph+1.4+Math.PI))*.62)*m*st}}
  if(typeof rig97Write==='function'){
    const A104={P0,T1,H1,la,ra,lf,rf,lz,rz,legs,kL,kR,kl,kr,sw,ph,m,wsh,skirtLong,st,anim,mvf,t};
    /* v104 Claude #2 · hook point: last word on joint angles before the rig is written (combat poses, reactions). Mutate A in place. */
    HH.run('poseBones:pose',A104,D,dn,o);
    rig97Write(base,L,D,dn,o,A104);
  }else{
  hTRS(L[0],0,P0[0],0,P0[1],P0[2],P0[3]);hTRS(L[1],0,.075*D.H/1.75,0,T1[0],T1[1],T1[2]);hTRS(L[2],0,D.torso+D.neck,D.hz||0,H1[0],H1[1],H1[2]);
  hTRS(L[3],-D.shX,D.torso-.035,0,la,o._ly||0,lz-(D.mbS?HMB.ab:0));hTRS(L[4],0,-D.ua,0,lf,0,0);hTRS(L[5],D.shX,D.torso-.035,0,ra,o._ry||0,rz+(D.mbS?HMB.ab:0));hTRS(L[6],0,-D.ua,0,rf,0,0);
  if(legs){hTRS(L[7],-D.hipX,-.02,0,legs[0]+kL*.55,0,.05-(o.splay||0));hTRS(L[8],0,-D.thigh,0,legs[1]-kL,0,0);hTRS(L[9],D.hipX,-.02,0,legs[2]+kR*.55,0,-.05+(o.splay||0));hTRS(L[10],0,-D.thigh,0,legs[3]-kR,0,0)}else{
  hTRS(L[7],-D.hipX,-.02,0,sw*skirtLong*(o.gL??1)+(o.gH||0)+kL*.55,0,-wsh);hTRS(L[8],0,-D.thigh,0,kl*skirtLong*(o.gK??1)-(o.gKb||0)-kL,0,0);hTRS(L[9],D.hipX,-.02,0,-sw*skirtLong*(o.gR??1)+(o.gH||0)+kR*.55,0,-wsh);hTRS(L[10],0,-D.thigh,0,kr*skirtLong*(o.gK??1)-(o.gKb||0)-kR,0,0)}
  for(let i=0;i<11;i++){const p=HPAR[i];hMul(HM.w[i],p<0?base:HM.w[p],L[i]);HU.bones.set(HM.w[i],i*16)}}}
/* ---------- the shader ---------- */
/* ---------- getting a mesh for someone (cached) ---------- */
function ageBucket(a){a=a??30;return a<16?Math.floor(a):a<45?30:a<60?50:Math.floor(a/5)*5}
function outfitKeyFor(e){const v=e.v;if(v.sleeping)return'sleep';if(e.working||v.cur==='work')return'work';const season=Math.floor(((Math.max(1,dayCount)-1)%32)/8);if(season===3||(skyDay()<.25&&season!==1))return'cold';if(town.edicts&&town.edicts.feast&&skyDay()>.6)return'feast';return'everyday'}
function workOutfit(dn,e){const out=dn.out.work;if(!out.auto||!e||!e.v.job)return null;const k=e.v.job.k;const o=Object.assign({},out);
  if(/smith|forge|tanner/.test(k)){o.top='shirt';o.apron=true;o.accC=15}else if(/farm|garden|miller|groom/.test(k)){o.head='straw';o.apron=false}else if(/healer|herbal|nursemaid|cook|alewife|tapster/.test(k)){o.apron=true;o.accC=14;if(k==='nursemaid'||k==='healer')o.head='coif'}
  else if(/guard|constable|warden/.test(k)){o.top='tunic';o.topC=11;o.cloak=true;o.accC=4;o.head='cap';o.headC=11;o.apron=false}else if(/priest|hermit/.test(k)){o.top='robe';o.topC=2;o.head='hood';o.headC=2;o.apron=false}
  else if(/teacher|scribe|clerk|archivist/.test(k)){o.top='robe';o.topC=10;o.apron=false;o.head='coif';o.headC=10}else if(k==='hostess'){o.top='gown';o.topC=4;o.head='wreath';o.apron=false;o.cloak=false}else if(k==='sexton'){o.head='hood';o.headC=10;o.apron=false}
  return o}
function meshFor(dn,age,ok,eff){const ab=ageBucket(age);const key=dn.uid+':'+dn._v+':'+ok+':'+ab+':'+Math.round(dn.fat*20)+':'+Math.round(dn.fit*20)+':'+(HU.res||1)+':r101'+(typeof RIG97!=='undefined'?RIG97.cap:'')+(eff?':'+JSON.stringify(eff):'');let m=HU.cache.get(key);
  if(!m){let src=dn;if(eff)src=Object.assign({},dn,{out:Object.assign({},dn.out,{[ok]:eff})});const b=buildHuman(src,ab,ok);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,b.v,gl.STATIC_DRAW);m={buf,n:b.n,D:b.D,used:0,stride:b.stride,makeHuman63:b.makeHuman63,makeHumanVertices63:b.makeHumanVertices63,armVerts63:b.armVerts63};HU.cache.set(key,m);
    /* Eviction belongs to the single LRU owner in js9m, including arm buffers. */}
  m.used=performance.now();return m}
/* draw one person with a given view and lighting */
function drawHumanMesh(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){const m=meshFor(dn,age,ok,eff);const pr=huProg();gl.useProgram(pr.p);enableAttrs(pr.a.aPos,pr.a.aNor,pr.a.aCol,pr.a.aB,pr.a.aJ,pr.a.aO);gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);
  gl.vertexAttribPointer(pr.a.aPos,3,gl.FLOAT,false,64,0);gl.vertexAttribPointer(pr.a.aNor,3,gl.FLOAT,false,64,12);gl.vertexAttribPointer(pr.a.aCol,3,gl.FLOAT,false,64,24);gl.vertexAttribPointer(pr.a.aB,1,gl.FLOAT,false,64,36);gl.vertexAttribPointer(pr.a.aJ,3,gl.FLOAT,false,64,40);gl.vertexAttribPointer(pr.a.aO,3,gl.FLOAT,false,64,52);
  const base=HM.b;setTRS(base,x,y,z,yaw,(opts.scale||1)*(opts._hsc?.93:1),opts.scale||1,(opts.scale||1)*(opts._hsc?.93:1));const out=eff||(dn.out[ok]||dn.out.everyday);poseBones(base,m.D,dn,anim,mvf,t,Object.assign({longSkirt:['dress','gown','robe','chemise','kirtle'].includes(out.top)},opts));
  gl.uniformMatrix4fv(pr.u.uVP,false,L.vp);if(typeof rig97Upload==='function')rig97Upload(pr);else gl.uniformMatrix4fv(pr.uB,false,HU.bones);gl.uniform3f(pr.u.uCam,camEx,camEy,camEz);gl.uniform3fv(pr.u.uSkyCol,L.sc);gl.uniform1f(pr.u.uSkyLevel,L.lvl);gl.uniform1f(pr.u.uAmb,L.amb);gl.uniform1f(pr.u.uSunF,L.sunF);gl.uniform1f(pr.u.uBL,L.bl);gl.uniform1f(pr.u.uA,L.a??1);{const sw=opts.sw||hBreeze(t,opts);gl.uniform3f(pr.uSw,sw[0],sw[1],sw[2])}
  setFogU(pr,L.fogNear,L.fogFar,L.fogCol);gl.drawArrays(gl.TRIANGLES,0,m.n);/* v106 claudeB: a held stool, jar or log is skinned to the hand */if(opts.obj106||opts.fight&&(opts.fight.obj||opts.fight.staff||ORIG_POSES106.obj[orig106Key(opts.fight)])||opts.player63&&!opts.armsOnly63&&!opts.viewmodel63&&CB.imp105)body106DrawHeld(pr,opts)}
function restoreProgE(vp){gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12)}
/* in the open world: called from the entity loop; far away people keep the cheap model */
function humanDraw(e,mvf,fadeA,sunF,bl){if(S.people===false||!HU.frame)return false;const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz>(bmOn?55*55:30*30))return false;
  const dn=dnaOf(e);const ok=outfitKeyFor(e);const eff=ok==='work'?workOutfit(dn,e):null;const F=HU.frame;
  drawHumanMesh(dn,e.v.age,ok,eff,e.x,e.y,e.z,e.yaw,e.anim,mvf,performance.now()/1000+(dn.uid%100),{work:e.working,talk:e.v.chatT>performance.now()||(typeof socE!=='undefined'&&socE===e)},
    {vp:mVP,sc:F.sk.sc,lvl:F.sk.lvl,amb:F.amb,sunF,bl,fogNear:F.fogNear,fogFar:F.fogFar,fogCol:F.fogCol,a:fadeA});restoreProgE();return true}
{const _dh=drawHouses;drawHouses=function(sk,amb,fogNear,fogFar,fogCol){HU.frame={sk,amb,fogNear,fogFar,fogCol};return _dh(sk,amb,fogNear,fogFar,fogCol)}}
/* inside buildings (the Nintendo style rooms) */
function humanAt(e,x,y,z,yaw,anim,mvf,s,opts){if(S.people===false)return false;const dn=e===null?playerDNA():dnaOf(e);const age=e===null?FAM.age:e.v.age;const ok=e===null?'everyday':(opts&&opts.ok)||'everyday';const eff=e&&ok==='work'?workOutfit(dn,e):null;
  const sk=skyState();const pose=Object.assign({scale:s},opts||{});if(e&&!pose.face)pose.face=interiorFace94(e,pose,x,y,z,yaw,s);drawHumanMesh(dn,age,ok,eff,x,y,z,yaw,anim,mvf,performance.now()/1000,pose,{vp:mIn,sc:sk.sc,lvl:sk.lvl,amb:.5+S.bright*.3,sunF:.4,bl:.95,fogNear:200,fogFar:400,fogCol:[0,0,0]});restoreProgE();return true}
/* ---------- physique: eating, working and walking change the body ---------- */
const PHYS={walk:0,lastX:null,lastZ:null};
{const _eat=eat;eat=function(h){const full=P.hunger>=75;const r=_eat(h);if(full&&h&&h.food){const d=playerDNA();d.fat=clamp(d.fat+(h.food.hunger||10)*.0012,0,1)}return r}}
{const _ax=addXP;addXP=function(k,n){const r=_ax(k,n);if((k==='strength'||k==='martial')&&n>0){const d=playerDNA();d.fit=clamp(d.fit+n*.0007,0,1)}return r}}
function physTick(){if(!running||IN.on)return;if(PHYS.lastX!==null){const d=Math.hypot(P.x-PHYS.lastX,P.z-PHYS.lastZ);if(d<3)PHYS.walk+=d}PHYS.lastX=P.x;PHYS.lastZ=P.z}
let physDay=0;function physDaily(){const d=playerDNA();d.fat=clamp(d.fat-Math.min(.03,PHYS.walk/30000),0,1);d.fit=clamp(d.fit+((d.baseFit??d.fit)-d.fit)*.03,0,1);PHYS.walk=0;
  const food=(town.stock.bread||0)+(town.stock.wheat||0)/3;for(const e of villagers()){const dn=e.v.dna;if(!dn)continue;const k=e.v.job&&e.v.job.k||'';
    if(/wood|stone|smith|farm|guard|waterbearer|sexton|miller|groom|warden|raker|collector/.test(k))dn.fit=clamp(dn.fit+.006,0,1);else dn.fit=clamp(dn.fit+((dn.baseFit??dn.fit)-dn.fit)*.05,0,1);
    if(food<villagers().length*.5)dn.fat=clamp(dn.fat-.012,0,1);else if(town.edicts&&town.edicts.feast||e.v.bg==='noble'||e.v.bg==='merchant')dn.fat=clamp(dn.fat+.006,0,1);else dn.fat=clamp(dn.fat+((dn.baseFat??dn.fat)-dn.fat)*.04,0,1)}}
{HH.on("neighbourTick:before",function(dt){physTick();if(running&&town.hall&&physDay!==dayCount){const f=!physDay;physDay=dayCount;if(!f)physDaily()}},{id:"neighbourTick@v101:6236",owner:"lead",order:-6236,stage:"neighbourTick#4",direct:1})}
/* ---------- babies get their parents' genes ---------- */
{const _b=birth;birth=function(){const k=_b();if(k){const pe=partnerEnt();k.v.dna=inheritDNA(playerDNA(),pe?dnaOf(pe):randomDNA(playerDNA().frame>.5?'f':'m'),sexOf(k))}return k}}
/* playing as your child: you take their body, and your old self keeps yours */
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:6240). */ const _sw=switchTo;switchTo=function(e){const mine=playerDNA();const kd=dnaOf(e);const oldName=FAM.me;_sw(e);FAM.dna=kd;const old=villagers().find(o=>o.v.name===oldName);if(old)old.v.dna=mine}}

/* war paint on bare skin */



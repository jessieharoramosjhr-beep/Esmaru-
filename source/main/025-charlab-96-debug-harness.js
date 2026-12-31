/* ===================== CHARLAB 96 (debug harness) END ===================== */

/* ===================== [CHARACTERS v105] PEOPLE UP CLOSE · CHARACTER PHASE 105 BEGIN · claudeB =====================
   New character work for v105. Edits inside older blocks are marked "v105 claudeB" where they sit. */
/* v105 claudeB · the Originals' own dress, from the Canary islanders' goatskin clothing: a tamarco (a cape of sewn goatskins,
   hair side out, piebald like the island goats) over the shoulders, a wrapped leather skirt (to the knee for men, to the calf
   for women, like the tahuyan), leather wraps on the shins, and a necklace of bone beads and shells. It replaces the
   bare chest and grass skirt. Plant-fibre and settler-taught pieces (dressContext83) keep their own look. */
function originalLook105(M,D,dn,age){const P=ORIG_WEAR_PALETTE,K=D.H/1.75,u=Number(dn.uid)||3,fem=(dn.frame??.5)<.5,kid=(age??30)<13,old=Number(dn.hhOriginalAge||age||30)>=60;
  const n3=(a,b,c)=>Math.sin(a*12.9898+b*78.233+c*37.719+u)*43758.5453%1;const hair=(x,y)=>.5+.5*Math.sin(x*7.3+u)*Math.sin(y*5.1+u*.7);
  const pied=(a,i)=>{/* goat colouring: broad pale and dark patches on a brown hide */const v=Math.sin(a*2.3+u)*Math.sin(i*1.05+u*.5)+.55*Math.sin(a*4.1-i*1.4+u),w=.93+.07*Math.sin(a*41+i*7);return sc3(v>.5?P.paleHide:v<-.45?P.darkHide:sc3(P.hide,.9),w)};
  const T=D.torso;const prev=HFX;try{
  /* wrapped leather skirt */
  HFX={D,k:'skirt'};const hem=fem?-(D.legLen-.17*K):-D.thigh*.92,fl=fem?.09:.045;const seams=7;
  hTube(M,0,[{y:.075,rx:D.waH+.012,rz:D.waD+.012},{y:0,rx:D.hipH+.016,rz:D.waD*1.1+.02},{y:hem*.5,rx:D.hipH+fl*.55+.01,rz:D.waD*1.08+fl*.45+.012,cz:-.012},{y:hem,rx:D.hipH+fl+.012,rz:D.waD*1.1+fl*.65+.014,cz:-.02}],
    (i,a)=>{const sm=Math.abs(Math.sin(a*seams/2))<.06;const c=sc3(mix3(P.hide,P.darkHide,.45),i>=3?.82:1);return sc3(c,(sm?.75:1)*(.95+.05*Math.sin(a*29+i)))},{seg:28});
  if(!fem){/* a fringe of thongs at the hem */const R={rx:D.hipH+fl+.012,rz:D.waD*1.1+fl*.65+.014};const N=Math.max(16,Math.round(30*Math.min(1.3,HU.res||1)));for(let j=0;j<N;j++){const a=j/N*Math.PI*2,da=.03,len=(.03+.012*Math.sin(j*2.7))*K,pt=(an,y)=>[Math.cos(an)*R.rx,y,-.02+Math.sin(an)*R.rz],Q=[pt(a-da,hem+.003),pt(a-da*.6,hem-len),pt(a+da*.6,hem-len),pt(a+da,hem+.003)],nn=[Math.cos(a),0,Math.sin(a)],c=sc3(P.darkHide,.95+.08*Math.sin(j));hQuad(M,0,Q,Q.map(()=>nn),Q.map(()=>c));hQuad(M,0,Q.slice().reverse(),Q.map(()=>nn.map(v=>-v)),Q.map(()=>sc3(c,.8)))}}
  /* the tamarco: open at the front, over shoulders and back, to the hip (men to mid-thigh), hair side out */
  if(!kid){HFX={D,k:'cloak'};const back=fem?-T*.22:-T*.42;
    const RG5=[{y:T*.985,rx:D.shH*.56,rz:D.chD*.74},{y:T*.9,rx:D.shH+.03*K,rz:D.chD+.04*K}];for(let q=1;q<=5;q++){const f=q/5;RG5.push({y:T*.9+(back-T*.9)*f,rx:D.shH+(.03+.03*f)*K,rz:D.chD+(.045+.045*f)*K})}
    hTube(M,1,RG5,(i,a)=>i>=6?sc3(pied(a,i),.78):pied(a,i),{seg:24,a0:-.32,a1:Math.PI+.32});
    /* a rolled fur collar */
    hTube(M,1,[{y:T*.995,rx:D.shH*.56,rz:D.chD*.74},{y:T*.95,rx:D.shH*.63+.012,rz:D.chD*.8+.012}],(i,a)=>sc3(P.paleHide,.9+.08*Math.sin(a*23)),{seg:18,a0:-.5,a1:Math.PI+.5});}
  HFX=null;
  /* bone beads and shells round the neck, a shell pendant at the front */
  if(!kid){const ny=T*.93,rx=D.shH*.5,rz=D.chD*.66,N=old?15:11;for(let j=0;j<N;j++){const t=j/(N-1),a=Math.PI*(1.12+.76*t),x=Math.cos(a)*rx,z=Math.sin(a)*rz-.022*K,y=ny-.03*K*Math.sin(t*Math.PI);
      if(j%3===1)hEll(M,1,[x,y,z],[.0085*K,.0065*K,.003*K],[.9,.87,.8],{seg:7,ring:3});else hEll(M,1,[x,y,z],[.0045*K,.0055*K,.0045*K],P.bone,{seg:6,ring:3})}
    hEll(M,1,[0,ny-.06*K,-rz-.026*K],[.012*K,.015*K,.004*K],[.93,.9,.84],{seg:8,ring:4});hEll(M,1,[0,ny-.06*K,-rz-.03*K],[.006*K,.008*K,.002*K],[.78,.62,.5],{seg:6,ring:3})}
  /* v106 claudeB: Ivo Reed's door cord */
  try{if(dn.charlabIvo||(typeof originalWearName==='function'&&originalWearName(dn)==='Ivo Reed'))ivo106Cord(M,D)}catch(_){}
  }finally{HFX=prev}}
/* v105 claudeB · the first-person arm is the most-seen model in the game: round shapes, not boxes. Unit meshes span -0.5..0.5
   like the cube, so any vmBox call can take one (sphere, a straight tube along z, a tube that narrows toward +z). */
const VM105={};function vm105(){if(VM105.ok)return VM105;const tube=(r1,seg)=>{const V=[];for(let j=0;j<seg;j++){const a0=j/seg*Math.PI*2,a1=(j+1)/seg*Math.PI*2;const P=(a,z,r)=>[Math.cos(a)*r,Math.sin(a)*r,z],N=a=>[Math.cos(a),Math.sin(a),0];
    const q=[[P(a0,-.5,.5),N(a0)],[P(a1,-.5,.5),N(a1)],[P(a1,.5,.5*r1),N(a1)],[P(a0,.5,.5*r1),N(a0)]];for(const k of[0,1,2,0,2,3])V.push(...q[k][0],...q[k][1]);
    for(const[z,r,nz]of[[-.5,.5,-1],[.5,.5*r1,1]]){const c=[0,0,z],A=P(a0,z,r),B=P(a1,z,r);for(const v of nz<0?[c,B,A]:[c,A,B])V.push(...v,0,0,nz)}}return V};
  VM105.sph=hmBuf(hmEll([0,0,0],[.5,.5,.5],14,10));VM105.cyl=hmBuf(tube(1,14));VM105.taper=hmBuf(tube(.82,14));VM105.ok=true;return VM105}
/* a mitten hand closed round a grip along local y (or an empty fist): palm, the finger block wrapped to the front, a knuckle ridge,
   the thumb over the top. side is +1 right, -1 left. */
function vmHand105(G,side,skin,vb){const M=vm105();const kn=sc3(skin,.9),th=sc3(skin,.97);
  vmBox(G,side*.004,-.02,.002,.082,.088,.086,skin,vb);vmBox(G,side*.004,-.028,.038,.078,.068,.046,kn,vb,0,0,M.sph);
  vmBox(G,side*.03,-.02,.004,.03,.08,.07,kn,vb,0,0,M.sph);vmBox(G,-side*.036,.006,.026,.03,.036,.062,th,vb,0,0,M.sph);
  vmBox(G,side*.006,-.07,-.026,.062,.05,.058,skin,vb,0,0,M.sph)}
/* ===================== CHARACTER PHASE 105 END ===================== */

/* ===================== [CHARACTERS v106] BODIES IN PLAY BEGIN · claudeB =====================
   Bodies act in play. A knockout falls the way the blow sends it (hit from the front: knees, sit, onto the back; from behind
   or in the gut: forward onto the face), lies 20-40 s on the ground and gets up off it, pushing up from the ground. The guard
   shows its side, a blocked blow jolts it, a parry sweeps the blow out, surrender kneels, improvised weapons are held and swung,
   and the player kneels to mend Willa's latch. The Originals fight in their own way: the staff (juego del palo), lucha canaria
   and thrown stones (orig.* keys, Sol routes them). The rig seats lying and kneeling bodies on the ground (rig106Seat).
   Visual only: no saved data, no combat rules. Pose state lives on the person as e._b106 and is never saved. */
function kf106(K,q){if(q<=K[0][0])return K[0][1].slice();for(let i=1;i<K.length;i++){if(q<=K[i][0]){const a=K[i-1],b=K[i],u=(q-a[0])/((b[0]-a[0])||1),e=u*u*(3-2*u);return a[1].map((v,j)=>v+(b[1][j]-v)*e)}}return K[K.length-1][1].slice()}
/* the prone rest pose: face turned to sd, the arm on that side up by the head, the other along the body, one foot lifted.
   Order for every keyframe here: pelvis height, pelvis pitch, thigh L, shin L, thigh R, shin R, torso lean, torso twist,
   head pitch, head turn, left arm, left elbow, left out, right arm, right elbow, right out, pelvis roll. */
function kof106(D,sd){return sd>0?[.13,1.5,0,-.1,-.05,-.28,-.05,0,-.35,.95,.1,-.05,.25,-2.4,-1.5,-.45,.12]:[.13,1.5,-.05,-.28,0,-.1,-.05,0,-.35,-.95,-2.4,-1.5,.45,.1,-.05,-.25,-.12]}
const BODY106={ivo:{e:null,uid:null,mode:null,t0:0,until:0},fall:1.0,up:1.9,thrown:1.1,lie:.7,parry:.5,jolt:.32,surr:1.6,kneelEnd:0,obj:{}};
/* ---------- the ground pass: nothing under the floor, and lying bodies rest on it ---------- */
/* v106 codex: prone pose lookup is separate from the player knockdown timer. */
const BODY_DOWN106={kofall:1,getup:1,ko:1,die:1,crawl:1,surrender:1,kneel:1,thrown:1,'orig.stonePick':1,'orig.staffSweep':1,'orig.throw':1};
function ss106(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
/* 0 = standing (the knee solver plants the feet); otherwise how strongly a floating body is pulled down onto the ground (a
   body under the ground is always lifted out) */
function rig106Down(o){if(o?.paleFeedingGround)return 1;const f=o&&o.fight,st=orig106Key(f);if(!f||!BODY_DOWN106[st])return 0;const k=Math.max(0,Math.min(1,f.k||0));
  switch(st){case'kofall':return .001+ss106(.45,.85,k);case'ko':return .001+k;case'die':return .001+ss106(.5,1,k);case'crawl':return 1;
    case'getup':return .001+(1-ss106(f.front?.8:.7,.98,k));case'surrender':return .001+ss106(.4,.8,k);case'kneel':return .001+ss106(.1,.3,k);
    case'thrown':return .001+ss106(.75,.95,k)}return .001}
const SEAT106=[[0,0,.1],[1,.06,.11],[2,0,0],[3,0,.05],[5,0,.05],[4,0,.045],[6,0,.045],[19,-.06,.04],[21,-.06,.04],[8,0,.05],[10,0,.05],[22,0,.045],[24,0,.045],[23,0,.03],[25,0,.03]];
function rig106Seat(D,base,o,w){
  // During a heave the draw origin follows the carrier. It is never the passenger's floor.
  if(o.shoulder119?.s>=1)return;
  const K=D.H/1.75,sc=Math.hypot(base[4],base[5],base[6])||1,by=o.shoulder119?P.y:(base[13]||0);
  if(o.shoulder119)w=0;let d=-1e9;
  for(const c of SEAT106){const B=HM.w[c[0]];if(!B)continue;let ly=c[1]*K,r=c[2]*K;if(c[0]===2){ly=D.headH*.5;r=D.headH*.46}
    const x=B[4]*ly+B[12],y=B[5]*ly+B[13],z=B[6]*ly+B[14];let g=rig97GroundY(x,z,by);if(Math.abs(g-by)>.6)g=by;/* a wall or step beside them is not their floor */
    const pen=g-(y-r*sc);if(pen>d)d=pen}
  if(d<-1e8)return;let s=d>0?d:d*Math.min(1,w);s=Math.max(-.6,Math.min(.6,s));if(Math.abs(s)<.0005)return;
  for(let i=0;i<56;i++){HM.w[i][13]+=s;HU.bones[i*16+13]+=s}}
/* ---------- foot lock: when a foot plants, its spot on the ground is pinned and hip and knee are solved (two-bone, in the
   pelvis's side plane) to hold the ankle there until the foot lifts. Blends in over the first third of the stance and out at
   toe-off, so the stride itself is unchanged; it only stops the planted foot gliding (v105: ~35% of walking speed). ---------- */
const FOOT106=new Map();
function rig106FootLock(L,D,dn,base,m,sPh,lc,spl,cur){let S=FOOT106.get(dn.uid);if(!S){if(FOOT106.size>500)FOOT106.clear();S={l:null,r:null};FOOT106.set(dn.uid,S)}
  const sc=Math.hypot(base[4],base[5],base[6])||1,K=D.H/1.75,l1=D.thigh,l2=Math.max(.08,D.shin-.055*K),ank=D._ank104||.075*K,P0=HM.w[0];let changed=false;
  for(let side=0;side<2;side++){const thI=side?9:7,ftI=side?24:22,key=side?'r':'l',F=HM.w[ftI],H=HM.w[thI];
    /* planted while the foot travels back under the hip (cos(ph) < 0 left, > 0 right), firm through mid-stance */
    const plant=side?Math.max(0,Math.cos(cur.ph||0)):Math.max(0,-Math.cos(cur.ph||0)),w=Math.min(1,Math.max(0,(plant-.12)/.3))*Math.min(1,(m-.12)*4);
    if(w<=0){S[key]=null;continue}
    if(!S[key]||Math.hypot(S[key].x-F[12],S[key].z-F[14])>.45*sc)S[key]={x:F[12],z:F[14]};
    const A=S[key],gy=rig97GroundY(A.x,A.z,base[13])+ank*sc,vx=A.x-H[12],vy=gy-H[13],vz=A.z-H[14],s2=sc*sc;
    const ly=(P0[4]*vx+P0[5]*vy+P0[6]*vz)/s2,lz=(P0[8]*vx+P0[9]*vy+P0[10]*vz)/s2;
    const d=Math.max(Math.abs(l1-l2)+.02,Math.min(l1+l2-.002,Math.hypot(ly,lz))),phi=Math.atan2(-lz,-ly);
    const al=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d)))),kn=Math.min(-.06,-(Math.PI-Math.acos(Math.max(-1,Math.min(1,(l1*l1+l2*l2-d*d)/(2*l1*l2))))));
    if(side){cur.tR+=(phi+al-cur.tR)*w;cur.sR+=(kn-cur.sR)*w}else{cur.tL+=(phi+al-cur.tL)*w;cur.sL+=(kn-cur.sL)*w}changed=true}
  if(!changed)return;
  hTRS(L[7],lc[0][0],lc[0][1],lc[0][2],cur.tL,0,spl[0]);hTRS(L[8],lc[1][0],lc[1][1],lc[1][2],cur.sL,0,0);hTRS(L[9],lc[2][0],lc[2][1],lc[2][2],cur.tR,0,spl[1]);hTRS(L[10],lc[3][0],lc[3][1],lc[3][2],cur.sR,0,0);
  for(const i of[7,8,22,23,9,10,24,25]){const p=RIG97.par[i];hMul(HM.w[i],p<0?base:HM.w[p],L[i]);HU.bones.set(HM.w[i],i*16)}}
/* ---------- held things: built in the right hand's bone space and drawn with the body's own shader ---------- */
/* v106 codex: pose metadata is separate from Sol’s combat-rules table. */
const ORIG_POSES106={
  /* Sol's provisional keys (SOL-BEA-MANTECAS-v106.md). A rename is one line here plus the matching case in orig106Pose. */
  keys:['orig.staffGuard','orig.staffJab','orig.staffStrike','orig.staffSweep','orig.staffParry','orig.staffRiposte','orig.clinch','orig.throw','orig.stone'],
  /* Claude B's additions from the story (Bea): Ivo waits for you to rise, and yields standing; the thrown body lands where the get-up starts */
  extra:['orig.staffHeavy','orig.breakFree','orig.stonePick','orig.wait','orig.yield','orig.block','thrown'],
  alias:{'orig.stance':'orig.staffGuard'},
  /* the k at which each move lands (staff, throw, stone): Sol applies the hit and Mantecas plays its sound at this k, so all
     three meet on one frame. tell: where the wind-up is plainest, the moment a player should read and dodge or break. */
  contact:{'orig.staffJab':.5,'orig.staffRiposte':.45,'orig.staffStrike':.55,'orig.staffSweep':.55,'orig.staffHeavy':.62,'orig.throw':.55,'thrown':.85,'orig.stone':.55,'orig.breakFree':.5,'orig.staffParry':.25},
  tell:{'orig.staffJab':.3,'orig.staffStrike':.38,'orig.staffSweep':.32,'orig.staffHeavy':.45,'orig.throw':.3,'orig.stone':.42},
  obj:{'orig.staffGuard':'staff','orig.staffJab':'staff','orig.staffRiposte':'staff','orig.stance':'staff','orig.staffStrike':'staff','orig.staffSweep':'staff','orig.staffParry':'staff','orig.staffHeavy':'staff','orig.stonePick':'stone','orig.stone':'stone','orig.wait':'staff','orig.yield':'staff','orig.block':'staff'}
};
ORIG_POSES106.known={};for(const k of ORIG_POSES106.keys.concat(ORIG_POSES106.extra,Object.keys(ORIG_POSES106.alias)))ORIG_POSES106.known[k]=1;
/* the pose key for a fight state: Sol's real key (F.orig) when this build knows it, else his fallback (F.st) */
function orig106Key(F){return F?(F.orig&&ORIG_POSES106.known[F.orig]?F.orig:F.st):null}
/* staff in hand: Sol's F.staff flag wins (false while grappling: the staff is grounded or slung); without it, the move decides */
function orig106Staff(F){if(!F)return false;if(F.staff===true)return true;if(F.staff===false)return false;return ORIG_POSES106.obj[orig106Key(F)]==='staff'}
function b106Obj(kind){const k=String(kind||'').toLowerCase();
  if(/staff|palo|garrote|banot/.test(k))return{kind:'staff',heavy:0,lump:0,two:1};
  if(/log/.test(k))return{kind:'log',heavy:1,lump:0};if(/plank/.test(k))return{kind:'plank',heavy:0,lump:0};
  if(/barrel/.test(k))return{kind:'barrel',heavy:1,lump:1};if(/quern/.test(k))return{kind:'quern',heavy:1,lump:1};
  if(/stone|cobble/.test(k))return{kind:'stone',heavy:1,lump:0,small:1};
  if(/chair/.test(k))return{kind:'chair',heavy:0,lump:0};if(/stool/.test(k))return{kind:'stool',heavy:0,lump:0};
  if(/bucket/.test(k))return{kind:'bucket',heavy:0,lump:0};if(/pot/.test(k))return{kind:'pot',heavy:0,lump:0};if(/jar/.test(k))return{kind:'jar',heavy:0,lump:0};
  if(/bone/.test(k))return{kind:'bone',heavy:0,lump:0};if(/coal/.test(k))return{kind:'coal',heavy:0,lump:0,small:1};
  return{kind:'stool',heavy:0,lump:0}}
/* The fist closes round local z through G (thumb end toward -z); along +y is up the forearm. Units are metres. */
const G106=[0,-.075,-.005];
function b106Geo(kind){const V=[],W=[.34,.2,.11],DK=[.22,.13,.07],ST=[.5,.48,.44],CL=[.62,.36,.22];
  const vert=(p,n,c,m)=>V.push(p[0]+G106[0],p[1]+G106[1],p[2]+G106[2],n[0],n[1],n[2],c[0],c[1],c[2],21,21,0,m,0,0,0);
  /* a cylinder from a to b (points), radius r, n sides */
  const cyl=(a,b,r,c,m,n)=>{n=n||8;const ax=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...ax)||1,u=ax.map(v=>v/L);const t=Math.abs(u[1])<.9?[0,1,0]:[1,0,0];
    let p1=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];const l1=Math.hypot(...p1);p1=p1.map(v=>v/l1);const p2=[u[1]*p1[2]-u[2]*p1[1],u[2]*p1[0]-u[0]*p1[2],u[0]*p1[1]-u[1]*p1[0]];
    const R=(i)=>{const q=i/n*Math.PI*2,cs=Math.cos(q),sn=Math.sin(q);return[p1[0]*cs+p2[0]*sn,p1[1]*cs+p2[1]*sn,p1[2]*cs+p2[2]*sn]};
    for(let i=0;i<n;i++){const d0=R(i),d1=R(i+1),A0=a.map((v,j)=>v+d0[j]*r),A1=a.map((v,j)=>v+d1[j]*r),B0=b.map((v,j)=>v+d0[j]*r),B1=b.map((v,j)=>v+d1[j]*r),c2=i%2?c:c.map(v=>v*.92);
      vert(A0,d0,c2,m);vert(B0,d0,c2,m);vert(B1,d1,c2,m);vert(A0,d0,c2,m);vert(B1,d1,c2,m);vert(A1,d1,c2,m);
      const un=u.map(v=>-v);vert(a,un,c,m);vert(A1,un,c,m);vert(A0,un,c,m);vert(b,u,c,m);vert(B0,u,c,m);vert(B1,u,c,m)}};
  const ball=(cn,rx,ry,rz,c,m)=>{const S=10,Rg=7;for(let i=0;i<Rg;i++)for(let j=0;j<S;j++){const P=(a,b)=>{const th=Math.PI*a/Rg,ph=Math.PI*2*b/S,d=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];return[[cn[0]+d[0]*rx,cn[1]+d[1]*ry,cn[2]+d[2]*rz],d]};
    const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],cc=c.map(v=>v*(.93+.07*Math.sin(i*3+j*5)));for(const k of[0,1,2,0,2,3])vert(q[k][0],q[k][1],cc,m)}};
  if(kind==='staff'){/* a unit rod along z, bound to bone 15: body106DrawHeld places and stretches it each frame */
    const c=[.42,.3,.17];for(let i=0;i<7;i++){const a0=i/7*Math.PI*2,a1=(i+1)/7*Math.PI*2,r=.019,P=(a,z)=>[Math.cos(a)*r,Math.sin(a)*r,z],N=a=>[Math.cos(a),Math.sin(a),0];
      for(const[p,n]of[[P(a0,0),N(a0)],[P(a0,1),N(a0)],[P(a1,1),N(a1)],[P(a0,0),N(a0)],[P(a1,1),N(a1)],[P(a1,0),N(a1)]])V.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0]*(i%2?1:.9),c[1]*(i%2?1:.9),c[2],15,15,0,3,0,0,0)}
    return new Float32Array(V)}
  switch(kind){
    case'log':cyl([0,0,.16],[0,0,-.8],.085,W,3,9);cyl([0,0,-.8],[0,0,-.805],.07,[.66,.48,.28],3,9);break;
    case'plank':cyl([0,0,.12],[0,0,-.7],.03,[.58,.42,.26],3,4);break;
    case'stool':cyl([0,0,.1],[0,0,-.36],.017,W,3,6);cyl([.1,0,-.36],[.1,.03,.02],.017,W,3,6);cyl([.05,-.09,-.36],[.05,-.08,.02],.017,W,3,6);cyl([.05,-.03,-.36],[.05,-.03,-.42],.16,[.4,.25,.14],3,12);break;
    case'chair':cyl([0,0,.1],[0,0,-.4],.017,W,3,6);cyl([.1,0,-.4],[.1,.03,.02],.017,W,3,6);cyl([.05,-.03,-.4],[.05,-.03,-.45],.17,[.4,.25,.14],3,4);cyl([.13,.1,-.45],[.13,.12,-.85],.02,W,3,5);break;
    case'bucket':cyl([0,0,-.03],[0,-.05,.0],.012,DK,3,5);cyl([0,-.12,0],[0,-.36,0],.13,[.44,.3,.16],3,12);break;
    case'jar':ball([0,0,-.15],.12,.14,.12,CL,3);cyl([0,0,-.02],[0,0,-.08],.045,CL,3,8);break;
    case'pot':ball([0,0,-.15],.15,.11,.15,[.2,.17,.15],4);break;
    case'barrel':cyl([.16,0,-.22],[.16,0,.22],.21,[.4,.27,.15],3,12);break;
    case'quern':cyl([.14,0,-.05],[.14,0,.05],.2,ST,4,12);break;
    case'stone':ball([0,-.015,-.01],.065,.06,.07,ST,4);break;
    case'bone':cyl([0,0,.08],[0,0,-.24],.022,[.86,.82,.72],3,6);break;
    case'coal':ball([0,-.01,-.01],.05,.045,.05,[.08,.08,.09],4);break;
    default:return null}
  return new Float32Array(V)}
/* the staff runs through both fists, its butt a hand's breadth behind the rear (right) hand; with one hand on it, or the hands
   bunched, it stands planted on the ground beside him. Written into bone slot 15 after the body is drawn (the next body rewrites it). */
const STAFF106={len:1.75,back:.4,m:new Float32Array(16)};
function b106Grip(B){const g=G106;return[B[0]*g[0]+B[4]*g[1]+B[8]*g[2]+B[12],B[1]*g[0]+B[5]*g[1]+B[9]*g[2]+B[13],B[2]*g[0]+B[6]*g[1]+B[10]*g[2]+B[14]]}
function b106StaffM(planted){const R=b106Grip(HM.w[21]),L=b106Grip(HM.w[19]);let z=[L[0]-R[0],L[1]-R[1],L[2]-R[2]];const d=Math.hypot(z[0],z[1],z[2]);let lo=-STAFF106.back;
  if(planted||d<.2||d>1.1){z=[0,1,0];const by=HM.b?HM.b[13]:R[1]-1;lo=-(R[1]-rig97GroundY(R[0],R[2],by))}else z=z.map(v=>v/d);
  let x=[z[2],0,-z[0]];const lx=Math.hypot(x[0],x[2]);x=lx>.05?x.map(v=>v/lx):[1,0,0];const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]],Ln=STAFF106.len,m=STAFF106.m;
  m.set([x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0]*Ln,z[1]*Ln,z[2]*Ln,0,R[0]+z[0]*lo,R[1]+z[1]*lo,R[2]+z[2]*lo,1]);return m}
function b106Mesh(kind){let M=BODY106.obj[kind];if(M!==undefined)return M;const v=b106Geo(kind);if(!v){BODY106.obj[kind]=null;return null}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);return BODY106.obj[kind]={b,n:v.length/16}}
/* called from drawHumanMesh right after the body, with its program and bones still bound */
function body106DrawHeld(pr,opts){try{const F=opts.fight,key=orig106Key(F),okind=F&&(key==='orig.stonePick'||key==='orig.stone'?'stone':orig106Staff(F)?'staff':null),ob=opts.obj106||(F&&F.obj)||(opts.player63&&!opts.armsOnly63&&!opts.viewmodel63&&CB.imp105?b106Obj(CB.imp105.label||CB.imp105.tid):null)||(okind?{kind:okind}:null);if(!ob)return;
    if(key==='orig.stonePick'&&(F.k||0)<.45)return;if(key==='orig.stone'&&(F.k||0)>.52)return;/* the stone is in the hand only between pick-up and release */
    const M=b106Mesh(ob.kind);if(!M)return;if(ob.kind==='staff'){HU.bones.set(b106StaffM(key==='orig.wait'||key==='orig.yield'),15*16);rig97Upload(pr)}gl.bindBuffer(gl.ARRAY_BUFFER,M.b);
    gl.vertexAttribPointer(pr.a.aPos,3,gl.FLOAT,false,64,0);gl.vertexAttribPointer(pr.a.aNor,3,gl.FLOAT,false,64,12);gl.vertexAttribPointer(pr.a.aCol,3,gl.FLOAT,false,64,24);
    gl.vertexAttribPointer(pr.a.aB,1,gl.FLOAT,false,64,36);gl.vertexAttribPointer(pr.a.aJ,3,gl.FLOAT,false,64,40);gl.vertexAttribPointer(pr.a.aO,3,gl.FLOAT,false,64,52);
    gl.drawArrays(gl.TRIANGLES,0,M.n)}catch(_){}}
/* ---------- the Originals' fight set ---------- */
/* k runs 0 to 1 through each move (orig.stance and orig.clinch loop on time). Facing forward like the settler poses. */
function orig106Pose(st,k,F,D,t){st=ORIG_POSES106.alias[st]||st;const L=D.legLen,q=Math.max(0,Math.min(1,k||0)),sd=F.side<0?-1:1,b=S.reduce?0:Math.sin(t*3.1);
  /* the ready stance: side-on and low, left foot forward, the staff across the body with the right hand at the hip and the left forward */
  const ready=[L-.11+.008*b,0,.38,-.55,-.08,-.38,.14,.38,.1,-.32,-.9,-.5,.2,-.15,-.9,-.3,0];
  switch(st){
    case'orig.stance':case'orig.staffGuard':return ready;
    case'orig.staffJab':/* a quick short thrust off the lead hand, small wind-up, straight back to the guard */
      return kf106([[0,ready],[.3,[L-.11,0,.36,-.52,-.1,-.36,.1,.5,.1,-.42,-.75,-.95,.15,-.1,-.75,-.3,0]],[.5,[L-.15,0,.5,-.45,-.2,-.25,.22,.1,.14,-.1,-1.35,-.15,-.15,-.6,-1.25,-.25,0]],[1,ready]],q);
    case'orig.staffRiposte':/* straight off a parry: the staff comes down from above the head and drives forward into them */
      return kf106([[0,[L-.15,0,.34,-.6,-.05,-.42,.04,.12,.06,-.12,-1.9,-.8,1.05,-1.85,-.8,-1.05,0]],[.45,[L-.2,0,.68,-.45,-.32,-.1,.38,-.15,.16,.05,-1.4,-.12,-.2,-.95,-1.35,-.25,0]],
        [.62,[L-.2,0,.68,-.45,-.32,-.1,.36,-.12,.16,.05,-1.38,-.14,-.2,-.93,-1.35,-.25,0]],[1,ready]],q);
    case'orig.staffStrike':/* a long-reach thrust: draw back, lunge onto the front leg with both arms out, recover */
      return kf106([[0,ready],[.38,[L-.1,0,.3,-.5,-.1,-.3,.06,.68,.08,-.55,-.9,-1.2,.2,.1,-.6,-.3,0]],
        [.55,[L-.2,0,.68,-.45,-.32,-.1,.36,-.12,.16,.05,-1.45,-.1,-.2,-.9,-1.4,-.25,0]],[.7,[L-.2,0,.68,-.45,-.32,-.1,.34,-.08,.16,.02,-1.43,-.12,-.2,-.88,-1.4,-.25,0]],[1,ready]],q);
    case'orig.staffSweep':/* coil, drop low and sweep the staff through at shin height, come back up */
      return kf106([[0,ready],[.32,[L-.17,0,.42,-.72,.05,-.58,.26,.8,.1,-.62,-.6,-1.2,-.2,.2,-.5,-.3,0]],
        [.55,[L-.4,0,.95,-1.45,.3,-1.05,.55,-.55,.2,.35,-.6,-.1,.5,-.7,-.9,.3,0]],[.68,[L-.4,0,.95,-1.45,.3,-1.05,.52,-.75,.2,.45,-.55,-.1,.55,-.72,-.85,.3,0]],[1,ready]],q);
    case'orig.staffParry':/* the staff goes up level across the head and takes the blow, then back to the ready */
      return kf106([[0,ready],[.25,[L-.13,0,.34,-.55,-.05,-.4,.1,.1,.18,-.1,-2.0,-.7,1.0,-1.95,-.7,-1.0,0]],
        [.45,[L-.15,0,.34,-.6,-.05,-.42,.04,.12,.06,-.12,-1.9,-.8,1.05,-1.85,-.8,-1.05,0]],[.7,[L-.14,0,.34,-.55,-.05,-.4,.1,.1,.16,-.1,-1.98,-.72,1.0,-1.93,-.72,-1.0,0]],[1,ready]],q);
    case'orig.staffHeavy':/* both hands take the staff overhead, the body leans back, then the whole weight comes down through it */
      return kf106([[0,ready],[.45,[L-.05,0,.3,-.35,-.05,-.2,-.18,.15,-.12,-.1,-2.3,-.3,.1,-2.9,-1.1,-.1,0]],
        [.62,[L-.26,0,.72,-.6,-.3,-.15,.6,-.05,.28,0,-1.0,-.05,.15,-1.2,-1.2,.2,0]],[.78,[L-.27,0,.72,-.6,-.3,-.15,.62,-.05,.3,0,-.95,-.08,.15,-1.15,-1.2,.2,0]],[1,ready]],q);
    case'orig.clinch':if(F.k!=null&&F.k<.35)/* the reach before the grip, hands first and open at chest height so the player can read it */
        return kf106([[0,ready],[1,[L-.17,0,.42,-.58,.2,-.5,.4,0,.2,.1,-1.2,-.7,.35,-1.1,-.75,-.35,0]]],F.k/.35);{/* lucha canaria: bent at the hips, feet wide, the left hand on the far side of their belt, the right on the roll of the
        trousers, the head on their shoulder; the pair rock and probe for the throw */const r=S.reduce?0:Math.sin(t*1.9),r2=S.reduce?0:Math.sin(t*1.3+1);
      return[L-.22+.015*r2,0,.42+.06*r,-.62,.32-.06*r,-.58,.58+.04*r2,.1*r,.18,.5,-1.2,-1.05,.3,-.85,-1.25,-.25,.04*r]}
    case'orig.throw':/* the hip throw (cadera): drop and turn the hip in under them, lift, turn through and bend, finish standing over them */
      return kf106([[0,[L-.22,0,.42,-.62,.32,-.58,.58,0,.18,.5,-1.2,-1.05,.3,-.85,-1.25,-.25,0]],
        [.3,[L-.3,0,.55,-.9,.5,-.85,.42,-.65,.12,.6,-1.1,-1.3,.25,-.7,-1.5,-.2,0]],[.55,[L-.12,0,.2,-.3,.45,-.55,.62,-1.05,.3,.7,-.7,-1.45,.2,-.45,-1.65,-.15,-.06]],
        [.78,[L-.18,0,.3,-.5,.4,-.6,.62,-.7,.38,.3,-.45,-.7,.25,-.4,-.8,-.25,0]],[1,[L-.12,0,.3,-.45,.1,-.4,.42,-.3,.36,.1,-.35,-.6,.2,-.35,-.65,-.22,0]]],q);
    case'orig.breakFree':/* hunch, shove off with both forearms against their chest, step back out into the ready */
      return kf106([[0,[L-.22,0,.42,-.62,.32,-.58,.58,0,.18,.5,-1.2,-1.05,.3,-.85,-1.25,-.25,0]],[.25,[L-.26,0,.45,-.75,.38,-.7,.66,.15,.28,.2,-1.3,-1.7,.55,-1.3,-1.7,-.55,0]],
        [.5,[L-.16,0,.12,-.35,.45,-.6,.12,-.05,.1,0,-1.5,-.12,.3,-1.5,-.12,-.3,0]],[.72,[L-.13,0,-.15,-.25,.42,-.55,.1,.2,.12,-.15,-1.25,-.55,.3,-.7,-1.1,-.35,0]],[1,ready]],q);
    case'orig.stonePick':/* bend for the stone (knees and hips, the right hand to the ground), come up with it held at the chest */
      return kf106([[0,ready],[.42,[L-.4,0,.95,-1.45,.4,-.95,.72,.15,.4,-.1,-.6,-.6,.3,-.4,-.1,-.12,0]],[.52,[L-.5,0,1.15,-1.75,.55,-1.25,.95,.15,.4,-.1,-.6,-.6,.3,-.42,-.12,-.12,0]],
        [1,[L-.09,0,.32,-.45,-.08,-.35,.12,.3,.1,-.25,-1.15,-.5,.25,-.75,-1.9,-.3,0]]],q);
    case'orig.stone':/* the throw: the left arm points the way, the right arm goes back and up, the step, the whip through, the follow */
      return kf106([[0,[L-.09,0,.32,-.45,-.08,-.35,.12,.3,.1,-.25,-1.15,-.5,.25,-.75,-1.9,-.3,0]],[.42,[L-.08,0,.36,-.3,-.18,-.28,-.14,.7,.0,-.62,-1.4,-.25,.2,-2.65,-1.65,-.45,0]],
        [.55,[L-.16,0,.55,-.38,-.35,-.15,.38,-.45,.14,.25,-.55,-.7,.3,-1.95,-.15,-.3,0]],[.72,[L-.2,0,.6,-.45,-.32,-.22,.5,-.6,.2,.35,-.35,-.6,.3,-1.0,-.35,-.2,0]],[1,ready]],q);
    case'orig.wait':{/* after a knockdown Ivo waits for them to rise: upright, the staff grounded at his side, his eyes on them, no gloating */
      const r=S.reduce?0:Math.sin(t*1.1);return[L-.02+.004*r,0,.06,-.1,-.04,-.08,.04,.12,.22,-.12+.03*r,-.05,-.25,.12,-.05,-.45,-.68,0]}
    case'orig.yield':/* "Enough. I have seen what I needed.": a step back, the staff planted, the free hand open and raised, head inclined */
      return kf106([[0,ready],[.45,[L-.05,0,-.15,-.2,.1,-.2,.04,.1,.2,0,-.95,-.6,.2,-.25,-.9,-.2,0]],[1,[L-.03,0,-.06,-.1,.05,-.12,.08,.05,.55,0,-.75,-1.05,.18,-.05,-.45,-.68,0]]],q);
    case'orig.block':/* a blow taken on the staff: held across, the body rocks back off it and settles into the ready */
      return kf106([[0,[L-.16,0,.3,-.6,-.12,-.45,-.06,.1,-.12,-.1,-1.55,-1.0,.6,-1.5,-1.0,-.6,0]],[.35,[L-.13,0,.32,-.55,-.08,-.42,.06,.1,.12,-.1,-1.6,-.95,.55,-1.56,-.95,-.55,0]],[1,ready]],q);
    case'thrown':/* the other side of the hip throw: lifted over the hip, turned over in the air, onto the back where the get-up begins */
      return kf106([[0,[L-.2,0,.4,-.6,.3,-.55,.5,0,.15,0,-1.0,-1.1,.3,-1.0,-1.1,-.3,0]],[.35,[L+.12,1.05,.3,-.5,.7,-.3,.2,.3,.2,.2,-1.4,-.6,.6,-1.2,-.7,-.6,.2]],
        [.65,[.75,-.9,.9,-.4,.6,-.2,-.1,.1,-.3,.1,-2.2,-.4,.7,-2.0,-.5,-.7,.3]],[.85,[.17,-1.52,.25,-.3,.15,-.2,.04,0,-.25,0,-.6,-.4,.5,-.6,-.4,-.5,0]],[1,[.17,-1.52,.05,-.1,.05,-.1,.04,0,-.25,0,-.3,-.25,.15,-.35,-.15,-.15,0]]],q)}
  return null}
/* CIN-02 'willa-door' (row 7): Willa's eyes and head move across the newcomers, her lips move on a count, then her arms fold. */
function willa106Count(o,u){u=Math.max(0,Math.min(1,u));const sweep=u<.7?Math.sin(u/.7*Math.PI*2.5)*.45*(1-u/.7*.4):0;o.look=(o.look||0)+sweep;o.gaze=sweep*.5;
  o.talk=u>.08&&u<.65;if(u>.62){o.fight={st:'idle',v:0,k:Math.min(.5,(u-.62)/.3*.5)}}o.face=Object.assign(o.face||{},{browIn:.25,brow:.1,smile:-.1,lid:.12})}
/* ---------- per-person state: what the body is doing, from the knockout flags and the combat events ---------- */
/* v106.1 codex: gameplay and the authored recovery share a transient clock. */
function body106RecoveryEnd(e){const s=e&&e._b106;if(!s||e.dead)return 0;let end=0;
  if(s.up&&Number.isFinite(s.up.t0))end=Math.max(end,s.up.t0+BODY106.up);
  if(s.thrown&&Number.isFinite(s.thrown.t0))end=Math.max(end,s.thrown.t0+BODY106.thrown+BODY106.lie+BODY106.up);
  if(s.down&&Number.isFinite(s.down.until))end=Math.max(end,s.down.until+BODY106.up);return end}
function body106Recovering(e){return body106RecoveryEnd(e)>cbNow()||!!(e&&!e.dead&&e._b106?.down&&!Number.isFinite(e._b106.down.until)&&b106KO(e))}
HH.on('combatTick:before',function(){if(body106Recovering(P)){CB.block=false;CB.dodge=null;CB.swing=null;CB.aim=null}},{id:'recovery106:combat-input',owner:'sol',order:-110});
function b106S(e){return e._b106||(e._b106={})}
function b106KO(e){if(!e||e.dead||e._dyT!==undefined||e.carried63||e.drag72||e.onHorse72||e.hold63||e.carcass72)return false;const b=e.brawl;return!!((b&&(b.ko>0||b.st==='ko'))||e.ko72)}
function b106FallDir(e){let ax=P.x,az=P.z;try{const f=e._hhFight;if(f&&CB.lock!==e){const o=f.a===e?f.b:f.a;if(o){ax=o.x;az=o.z}}}catch(_){}
  const fx=-Math.sin(e.yaw||0),fz=-Math.cos(e.yaw||0),dx=ax-e.x,dz=az-e.z,l=Math.hypot(dx,dz)||1,front=(fx*dx+fz*dz)/l,cr=(fx*dz-fz*dx)/l;
  const gut=e.hitKind==='body'||e.hitKind==='stab';return{back:front>-.2&&!gut,side:(e.impactSide||e.hitSide||(cr>=0?1:-1))<0?-1:1}}
function b106Who(id){try{if(id&&typeof id==='object')return id;return who105(id)}catch(_){return null}}
HH.on('tick:after',function(){try{if(!running)return;const now=cbNow();
  for(const e of ents){if(!e||e.type!=='villager'&&e.type!=='husk')continue;if((Math.abs(e.x-P.x)>45||Math.abs(e.z-P.z)>45)&&!e._b106)continue;let S=e._b106;const ko=b106KO(e);
    if(ko){if(!S||!S.down){S=b106S(e);const d=b106FallDir(e);S.down={t0:now,back:d.back,side:d.side};S.up=null}}
    else if(S&&S.down&&S.down.until){if(now>=S.down.until){S.up={t0:S.down.until,back:S.down.back,side:S.down.side,x:S.down.x,z:S.down.z,yaw:S.down.yaw};S.down=null}else{e.x=S.down.x;e.z=S.down.z;e.vx=e.vz=e.dirx=e.dirz=e.wantSp=0;e.yaw=S.down.yaw}}
    else if(S&&S.down){if(e.dead)S.down=null;else{S.up={t0:now,back:S.down.back,side:S.down.side,x:e.x,z:e.z,yaw:e.yaw};S.down=null}}
    if(!S)continue;
    if(S.thrown){if(now-S.thrown.t0>=BODY106.thrown){S.up={t0:S.thrown.t0+BODY106.thrown+BODY106.lie,back:true,side:S.thrown.side,x:S.thrown.x,z:S.thrown.z,yaw:S.thrown.yaw};S.thrown=null}else{e.x=S.thrown.x;e.z=S.thrown.z;e.vx=e.vz=e.dirx=e.dirz=e.wantSp=0;e.yaw=S.thrown.yaw}}
    if(S.up){if(now-S.up.t0>=BODY106.up)S.up=null;else{/* hold them where they lie until they are on their feet */e.x=S.up.x;e.z=S.up.z;e.vx=e.vz=0;e.dirx=e.dirz=0;e.wantSp=0;e.yaw=S.up.yaw}}
    if(e.surr&&!S.surr)S.surr={t0:now};else if(!e.surr&&S.surr&&!S.surrEv)S.surr=null;
    if(!S.down&&!S.up&&!S.surr&&!S.parry&&!S.blk&&!S.thrown)e._b106=null}
  b106Player(now)}catch(_){}},{id:'body106:state',owner:'claudeB',order:110});
HH.on('ko:wake',function(ev){try{const e=b106Who(ev&&(ev.entity||ev.victim));const S=e&&e._b106;if(S&&S.down&&!e.dead){S.up={t0:cbNow(),back:S.down.back,side:S.down.side,x:e.x,z:e.z,yaw:e.yaw};S.down=null}}catch(_){}},{id:'body106:wake',owner:'claudeB',order:50});
HH.on('combat:guard',function(ev){try{const e=b106Who(ev&&ev.who);if(e&&e!==P)b106S(e).blk={t0:cbNow(),side:ev.side|0}}catch(_){}},{id:'body106:guard',owner:'claudeB',order:50});
HH.on('combat:parry',function(ev){try{const e=b106Who(ev&&ev.who);if(e&&e!==P)b106S(e).parry={t0:cbNow(),side:ev.side===3?1:-1}}catch(_){}},{id:'body106:parry',owner:'claudeB',order:50});
/* combat:hit with item 'throw' (Sol): the thrown body goes over the hip, lies a moment on its back, and gets up. Nobody is hurt by it. */
function b106Throw(e,side){const S=b106S(e),now=cbNow();S.thrown={t0:now,side:side<0?-1:1,x:e.x,z:e.z,yaw:e.yaw||0};S.down=null;S.up=null}
HH.on('combat:hit',function(ev){try{if(!ev||String(ev.item||ev.weapon||'')!=='throw')return;const e=b106Who(ev.defender||ev.listener);if(e&&!e.dead)b106Throw(e,(ev.direction&&ev.direction.side)||1)}catch(_){}},{id:'body106:throw',owner:'claudeB',order:50});
/* combat:down {who, by, item, t} (Sol): a short knockdown in the story test. Falls away from 'by', lies t seconds (default 1.5),
   gets up. A throw already plays its own fall, lie and get-up, so a down during it is ignored. */
HH.on('combat:down',function(ev){try{const e=b106Who(ev&&ev.who);if(!e||e.dead)return;const S=b106S(e);if(S.thrown||S.up)return;const by=b106Who(ev.by),now=cbNow();
  let back=true,side=1;if(by&&by.x!=null&&e!==P){const fx=-Math.sin(e.yaw||0),fz=-Math.cos(e.yaw||0),dx=by.x-e.x,dz=by.z-e.z,l=Math.hypot(dx,dz)||1;back=(fx*dx+fz*dz)/l>-.2;side=(fx*dz-fz*dx)>=0?1:-1}
  if(String(ev.item||'')==='staff'&&ev.low)back=false;S.down={t0:now,back,side,until:now+BODY106.fall+Math.max(.6,+ev.t||1.5),x:e.x,z:e.z,yaw:e.yaw||0}}catch(_){}},{id:'body106:down',owner:'claudeB',order:50});
HH.on('combat:surrender',function(ev){try{const e=b106Who(ev&&ev.defender);if(e&&e!==P&&!e.dead){const S=b106S(e);S.surr={t0:cbNow()};S.surrEv=1}}catch(_){}},{id:'body106:surrender',owner:'claudeB',order:50});
HH.on('combat:end',function(){try{for(const e of ents)if(e&&e._b106&&e._b106.surrEv&&!e.surr){e._b106.surr=null;e._b106.surrEv=0}}catch(_){}},{id:'body106:end',owner:'claudeB',order:50});
/* BEGIN [RECOVERY v107] defeat, knockdown and holds always hand the body back · claudeB */
/* Jessie's report (v106.1): lose a fight, get up, and stay stuck while the guard walks round you. Reproduced: an Original's clinch
   (CB.grap, t 99 s, with DOWN106.pin) outlived the fight when the quarrel ended mid-hold, so the body stayed pinned with no
   fighter left to finish the throw and no "break free" prompt. This block owns the hand-back: a hold, lock or pin whose fight is
   over is released, and every defeat outcome (knockdown, being taken by the hearths or the watch, death's "return to the hearth",
   a checkpoint load) leaves the player standing, unlocked and in control. Gameplay consequences stay with their owners. */
const REC107={lockT:0,fought:null,log:[]};
function rec107Log(k,x){REC107.log.push(Object.assign({k,t:+cbNow().toFixed(2)},x||{}));if(REC107.log.length>40)REC107.log.shift()}
function combatant107(e){if(!e||e.dead||e.hidden||e._dyT!==undefined)return false;if(e.brawl&&!(e.brawl.ko>0))return true;if(e.cop&&!['dead','return'].includes(e.cop.st)&&!(e.cop.ko>0))return true;if(FIGHT106.on&&FIGHT106.e===e)return true;if(e._hhFight)return true;try{if(cbHostile(e))return true}catch(_){}return false}
function lockHeld107(){try{const g=typeof padGet==='function'&&padGet();if(g&&g.buttons&&g.buttons[6]&&g.buttons[6].pressed)return true}catch(_){}return!!(typeof mouseR!=='undefined'&&mouseR)}
function staleHold107(g){if(!g||g.type!=='held')return false;const e=g.e;if(!e||e.dead||e.hidden)return true;if(g.orig106)return!origFighter106(e)||!e._orig106||e._orig106.grap!==g;return!combatant107(e)}
function releaseHold107(why){const g=CB.grap;if(!g)return false;const e=g.e;CB.grap=null;/* v106 codex: a released hold cannot keep its break-free prompt. To claudeB. */CB.msgT=0;const hint=typeof $==='function'&&$('#cbMsg');if(hint)hint.style.opacity='0';if(e&&e._orig106){e._orig106.grap=null;if(e._orig106.ph==='hold'){e._orig106.ph='read';e._orig106.t=0}}if(!(DOWN106.t>0))DOWN106.pin=null;rec107Log('hold',{why,who:e?.v?.name||null});return true}
/* everything the fight owned on the player's side: target lock, swing, guard, aim, choke, hold, pin and a scene the fight interrupted */
function releaseCombat107(why){try{if(CB.choke&&typeof chokeEnd==='function')chokeEnd(false)}catch(_){}releaseHold107(why);
  Object.assign(CB,{lock:null,soft:false,engaged:null,swing:null,block:false,aim:null,dodge:null});CB.breakT=Math.min(CB.breakT||0,0);
  if(!(DOWN106.t>0))DOWN106.pin=null;if(LAW.hands>0&&!LAW.cuff){LAW.hands=0;LAW.handsT=0}
  try{if(CINE69.scene&&!CINE84.on)endStoryScene69(false)}catch(_){}try{if(DLG)closeDlg()}catch(_){}
  for(const e of ents)if(e&&e._orig106&&!e.brawl){e._orig106=null;e._hhCombatPose=null}
  try{releaseHeldInput()}catch(_){}rec107Log('release',{why})}
/* every frame: a hold or hard lock whose fight is over lets go (a soft interaction lock is left alone) */
HH.on('tick:after',function(dt){try{if(!running)return;const g=CB.grap;if(g&&staleHold107(g))releaseHold107('fight over');
  if(!CB.grap&&DOWN106.pin&&!(DOWN106.t>0))DOWN106.pin=null;
  const L=CB.lock;if(L&&combatant107(L))REC107.fought=L;else if(L!==REC107.fought)REC107.fought=null;/* only a lock whose fight has ended lets go, never one the player is holding to talk or choose */
  if(L&&L===REC107.fought&&!CB.soft&&!combatant107(L)&&!lockHeld107()){REC107.lockT+=(+dt||.016);if(REC107.lockT>1.5){if(CB.lock===L)CB.lock=null;if(CB.engaged===L)CB.engaged=null;REC107.lockT=0;REC107.fought=null;rec107Log('lock',{who:L.v?.name||null})}}else REC107.lockT=0;
  for(const e of ents)if(e&&e._orig106&&!e.brawl){if(e._orig106.grap&&CB.grap===e._orig106.grap)releaseHold107('fight over');e._orig106=null}}catch(err){try{logErr(err&&err.message,'recovery107')}catch(_){}}},{id:'recovery107:stale',owner:'claudeB',order:120});
/* knocked down (a non-lethal loss): the winner lets go, and a guard who beat you resolves the encounter instead of circling */
HH.on('combat:ko',function(p){try{if(who105(p&&p.listener)!==P)return;const by=who105(p.speaker);releaseHold107('knocked down');
  if(by&&by._orig106){by._orig106=null}
  if(by&&by.cop&&!FIGHT106.on&&LAW.st!=='none'&&!LAW.cuff){/* v107 claudeB (Sol's law area): the guard who put you down takes you, as surrender would */const cop=by;setTimeout(()=>{try{if(!running||P.dead||SURV63.pending||LAW.cuff||!cop.cop)return;releaseCombat107('taken');lawArrest(cop)}catch(_){}},1600)}
  rec107Log('ko',{by:by?.v?.name||null})}catch(_){}},{id:'recovery107:ko',owner:'claudeB',order:60});
HH.on('extLoad:before',function(){try{releaseCombat107('load');Object.assign(DOWN106,{t:0,rise:0,eye:null,pin:null});FIGHT_CAM106.on=false;P._b106=null;REC107.lockT=0}catch(_){}},{id:'recovery107:load',owner:'claudeB',order:-60});
/* END [RECOVERY v107] · claudeB */
/* BEGIN [HYGIENE v107] dirt and blood on every body, and each way of washing differs · claudeB
   Jessie (Dark Path plan, step 1, both paths): everyone gets dirty, blood from killing counts double, the Originals keep clean and
   comment on the crew, and every way of getting clean works differently. The player's own stat already existed (law.dirt, saved by
   lawSave); this block gives everyone else one, draws it on bodies, adds blood, and differentiates the washes.
   Codex owns the stat's future home and its saving for NPCs (now e.v.dirt107/e.v.blood107, carried in e.v), and the effects; Claude A
   the comments and prompts. Hooks for them: hyg107Smell(e), hyg107Wash(e,way), HH 'hygiene:washed' and 'hygiene:bloodied'. */
const HYG107={uid:new Map(),mapT:0,dawn:-1,exposedUntil:0,learned:{steam:false},
  /* each way of getting clean, in dirt and blood removed and what it costs (Dark Path doc, Hygiene table) */
  WAYS:{water:{dirt:1,blood:1,energy:-6,exposed:20,line:'The cold water takes the dirt and the blood. Anyone could have seen you.'},
        well:{dirt:.55,blood:.4,energy:0,exposed:0,line:'A bucket over the head. Cleaner, not clean.'},
        basin:{dirt:.5,blood:.35,energy:0,exposed:0,line:'A quick wash at the basin. The worst of it is gone.'},
        tub:{dirt:1,blood:1,energy:12,exposed:0,line:null},
        steam:{dirt:1,blood:1,energy:6,exposed:0,line:'Steam and bitter herbs, the island way. You have never been this clean.'},
        'hostage-cruel':{dirt:.8,blood:.8,energy:0,exposed:0,line:null},'hostage-kind':{dirt:.9,blood:.9,energy:3,exposed:0,line:null}}};
function hyg107Native(e){return!!(e&&e.v&&e.v.native63)}
function hyg107State(e){if(!e||e===P)return{dirt:+(law.dirt||0),blood:+(P.blood107||0)};const v=e.v;if(!v){const pale=e.type==='pale'||e.pale;return{dirt:pale?92:30,blood:pale?55:0}}
  if(v.dirt107==null)v.dirt107=hyg107Native(e)?10:55;if(v.blood107==null)v.blood107=0;return{dirt:v.dirt107,blood:v.blood107}}
function hyg107Set(e,dirt,blood){dirt=Math.max(0,Math.min(100,dirt));blood=Math.max(0,Math.min(100,blood));if(!e||e===P){law.dirt=dirt;P.blood107=blood;try{syncHyg()}catch(_){}return}if(e.v){e.v.dirt107=dirt;e.v.blood107=blood}}
/* how strongly someone smells, 0..100: blood is counted on top of the dirt it already added, so it weighs double */
function hyg107Smell(e){const h=hyg107State(e);return Math.min(100,h.dirt+h.blood)}
function hyg107Wash(e,way){const W=HYG107.WAYS[way];if(!W)return false;const h=hyg107State(e);hyg107Set(e,h.dirt*(1-W.dirt),h.blood*(1-W.blood));
  if(e===P||!e){if(W.energy)P.energy=Math.max(0,Math.min(100,(P.energy||0)+W.energy));if(W.exposed)HYG107.exposedUntil=Math.max(HYG107.exposedUntil,performance.now()+W.exposed*1000)}
  try{HH.run('hygiene:washed',{who:hookId102(e||P),way,before:h,after:hyg107State(e)})}catch(_){}return true}
function hyg107Exposed(){return performance.now()<HYG107.exposedUntil}
function hyg107Bloody(e,amt,why){if(!e||amt<=0)return;const h=hyg107State(e);hyg107Set(e,h.dirt+amt,h.blood+amt);try{HH.run('hygiene:bloodied',{who:hookId102(e),amt,why})}catch(_){}}
/* fights: an edged or heavy blow bloodies both bodies; fists bloody the knuckles a little; a kill soaks the killer */
HH.on('combat:hit',function(ev){try{if(!ev||ev.blocked||ev.parried||typeof ev.damage==='number'&&ev.damage<=0)return;const a=who105(ev.attacker),d=who105(ev.defender);const w=String(ev.item||ev.weapon||'');const edged=!!ev.lethal||/axe|sword|knife|blade|spear|lance|club|hatchet|cleaver|pick/i.test(w);
  if(a)hyg107Bloody(a,edged?9:2,'hit');if(d)hyg107Bloody(d,edged?7:2,'hurt')}catch(_){}},{id:'hygiene107:hit',owner:'claudeB',order:60});
HH.on('combat:kill',function(ev){try{const a=who105(ev&&ev.attacker);if(a){hyg107Bloody(a,22,'kill');if(a===P)HYG107.killT=performance.now()}}catch(_){}},{id:'hygiene107:kill',owner:'claudeB',order:60});
/* a killing in the street (murder() raises law:death, not combat:kill): the killer is soaked once, never twice for one death */
HH.on('law:death',function(ev){try{if(!ev||ev.offender!==hookId102(P))return;if(performance.now()-(HYG107.killT||-1e9)<1500)return;HYG107.killT=performance.now();hyg107Bloody(P,22,'kill')}catch(_){}},{id:'hygiene107:murder',owner:'claudeB',order:60});
/* everyone else's day: work and walking dirty them, standing in water cleans them, the Originals bathe at dawn and the crew does not */
HH.on('tick:after',function(dt){try{if(!running||paused||inMenu||demo94IsSandbox()||typeof villagers!=='function')return;dt=Math.min(+dt||.016,.25);
  if(P.inWater&&!P.flying){/* Player stains clear only after the washing scene completes. */if(!HYG107.inWaterLast){HYG107.inWaterLast=true;const W=HYG107.WAYS.water;if(W.exposed)HYG107.exposedUntil=performance.now()+W.exposed*1000;if((law.dirt||0)+(P.blood107||0)>30)toast('hyg107','Bathe here to scrub away dirt and blood.',2600)}
    P.energy=Math.max(0,(P.energy||0)-dt*.35)}else HYG107.inWaterLast=false;
  const dawn=typeof gameHour==='function'&&gameHour()>=5&&gameHour()<7?dayCount:-1;const bathe=dawn>=0&&dawn!==HYG107.dawn;if(bathe)HYG107.dawn=dawn;
  for(const e of villagers()){if(!e||e.dead||e.hidden)continue;const h=hyg107State(e);let d=h.dirt,b=h.blood;
    if(typeof waterAt==='function'&&waterAt(e.x,e.y+.5,e.z)){d-=dt*12;b-=dt*15}else{const mv=Math.hypot(e.vx||0,e.vz||0)>.4||(e.dirx||e.dirz);if(e.working)d+=dt*.05;else if(mv)d+=dt*.012}
    if(bathe&&hyg107Native(e)){d*=.25;b=0}e.v.dirt107=Math.max(0,Math.min(100,d));e.v.blood107=Math.max(0,Math.min(100,b))}
  HYG107.mapT-=dt;if(HYG107.mapT<=0){HYG107.mapT=.5;HYG107.uid.clear();for(const e of villagers()){try{const dn=dnaOf(e);if(dn&&dn.uid!=null)HYG107.uid.set(dn.uid,e)}catch(_){}}}
}catch(err){try{logErr(err&&err.message,'hygiene107')}catch(_){}}},{id:'hygiene107:tick',owner:'claudeB',order:122});
/* draw it: grime and spatter follow the person, after the base body light set its default mud */
HH.on('drawHumanMesh:before',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{if(!dn||(L&&L.vp===mCAS))return;const pr=huProg();if(!pr.u.uBlood&&!pr.u.uDirt)return;gl.useProgram(pr.p);
  let e=null;try{if(dn===playerDNA()||dn.uid===playerDNA().uid)e=P}catch(_){}if(!e&&dn.uid!=null)e=HYG107.uid.get(dn.uid)||null;
  let h;if(e)h=hyg107State(e);else if(dn.pale||(opts&&opts.twitch))h={dirt:92,blood:55};else return;
  const indoors=L&&typeof mIn!=='undefined'&&L.vp===mIn;if(pr.u.uDirt&&!(opts&&opts.dirt!=null))gl.uniform1f(pr.u.uDirt,Math.min(1,.06+h.dirt/100*(indoors?.8:.95)));if(pr.u.uBlood)gl.uniform1f(pr.u.uBlood,Math.min(1,h.blood/70))}catch(_){}},{id:'hygiene107:draw',owner:'claudeB',order:40});
/* an Original's steam bath at a lit hearth, once someone has taught you (Claude A's scene sets HYG107.learned.steam) */
HH.on('actionsFor:filter',function(o,t){try{if(!HYG107.learned.steam||!t||!t.prop||!Array.isArray(o))return o;const p=t.prop;if(!/hearth|fire/i.test(p.tid||''))return o;
  if(hyg107Smell(P)<12)return o;o.push({n:'Steam with herbs',ic:'',fn:()=>startAct({name:'Steaming with herbs',icon:'',dur:6,fill:{},end:()=>{hyg107Wash(P,'steam');toast('hyg107',HYG107.WAYS.steam.line,2600)}})});return o}catch(_){return o}},{id:'hygiene107:steam',owner:'claudeB',order:80});
/* END [HYGIENE v107] · claudeB */
/* BEGIN [EVICTED v108] the household you put out lives with kin and comes back armed · claudeB
   Dark Path slice one (PLAN-darkpath, Claude B): "evicted residents (e.v.evicted108) leave the taken house and join the defenders,
   never sleep there". A household is whoever's bed (e.v.home) lies inside a round house, so eviction moves the bed: to a bed in a
   house where kin (same family name) live, else any other Original house, else none. No Original is ever given a bed in the house
   you took again (assignHomes can hand out free beds; this re-checks every 2 s). The anger is real and lasting; the words are Claude A's. */
const EVICT108={t:0,angered:new Set()};
function evictHouse108(){try{const d=typeof dark108==='function'&&dark108();const L=d&&d.list&&d.list.house;if(!L)return null;const h=darkHouse108(L.s);return h?{i:L.s,h}:null}catch(_){return null}}
function inStruct108(h,x,z){return x>=h.x&&x<h.x+h.W&&z>=h.z&&z<h.z+h.D}
function surname108(e){const n=(e&&e.v&&e.v.name||'').trim().split(/\s+/);return n.length>1?n[n.length-1]:''}
function kinBed108(e,taken){const S=VALE63&&VALE63.structures||[];const used=new Set(villagers().map(o=>o.v&&o.v.home).filter(Boolean));const fam=surname108(e);let best=null,bs=-1e9;
  for(const p of props){if(p.tid!=='bed')continue;let q=-1;for(let k=0;k<S.length;k++)if(k!==taken&&inStruct108(S[k],p.x,p.z)){q=k;break}if(q<0)continue;
    const kin=fam&&villagers().some(o=>o!==e&&o.v&&o.v.native63&&surname108(o)===fam&&(()=>{const b=propById(o.v.home);return b&&inStruct108(S[q],b.x,b.z)})());
    const sc=(kin?100:0)+(used.has(p.id)?0:40)-Math.hypot(p.x-e.x,p.z-e.z)*.1;if(sc>bs){bs=sc;best=p}}return best}
HH.on('tick:after',function(dt){try{if(!running)return;EVICT108.t-=(+dt||.016);if(EVICT108.t>0)return;EVICT108.t=2;const H=evictHouse108();if(!H)return;
  for(const e of villagers()){if(!e||e.dead||!e.v||!e.v.native63)continue;const b=propById(e.v.home);
    if(b&&inStruct108(H.h,b.x,b.z)){if(e.v.evicted108==null)e.v.evicted108=H.i;const nb=kinBed108(e,H.i);e.v.home=nb?nb.id:null;/* v106 codex: relocating a bed must also release the old home's hidden/inside state. To claudeB: wake against the new bed. */if(e.v.sleeping||e.v.inside)wake(e)}
    if(e.v.evicted108===H.i&&!EVICT108.angered.has(e.v.name)){EVICT108.angered.add(e.v.name);try{bumpFeel(e,'anger',45,'you took their house','you');addFriend(e,-30)}catch(_){}}
  }
  /* the hearths turn out: whoever you put out of their house comes, whatever their friendship with you was */
  if(typeof islandLaw837==='function'&&islandLaw837()&&lawCops().some(c=>c.cop&&c.cop.isl837&&c.cop.st!=='dead')){const cap=LAW.doa?8:6;let n=lawCops().length;
    for(const e of villagers()){if(n>=cap)break;if(e.v.evicted108!==H.i||e.cop||e.hidden||e.v.sleeping||e.ko72||e.hold63||e.carried63||e.brawl||e._dyT!==undefined||(e.hp??1)<=0)continue;const age=e.v.age;/* v106 codex: the adult-only Dark Path rule also covers enlisting displaced defenders. To claudeB. */if(!Number.isFinite(age)||age<18||age>64||e.v.sick>0)continue;
      const k=weapon837(e);copEnlist(e,ISLW837[k].role);e.isl837=k;e.cop.goal={x:P.x,z:P.z};e.cop.isl837=true;e.cop.evicted108=true;n++}}
}catch(err){try{logErr(err&&err.message,'evicted108')}catch(_){}}},{id:'evicted108:tick',owner:'claudeB',order:123});
/* END [EVICTED v108] · claudeB */
/* a punch while holding something becomes a swing of it (k 0-1.6 of the punch to 0-1.15 of the swing) */
function b106Swing(F,ob){const k=F.k||0;return{st:'swing',k:k<.7?k/.7*.55:.55+Math.min(.6,(k-.7)*.75),side:1,dir:0,obj:ob}}
function body106Opts(e,o){const S=e._b106,now=cbNow();
  if(S&&S.down){const k=Math.min(1,(now-S.down.t0)/BODY106.fall);o.fight=S.down.back?{st:'getup',k:1-k*k*(3-2*k),side:S.down.side}:{st:'kofall',k,side:S.down.side};o.react=null;o.work=o.talk=false;return}
  if(S&&S.thrown){o.fight={st:'thrown',k:Math.min(1,(now-S.thrown.t0)/BODY106.thrown),side:S.thrown.side};o.react=null;o.work=o.talk=false;return}
  if(S&&S.up){o.fight={st:'getup',k:Math.max(0,Math.min(1,(now-S.up.t0)/BODY106.up)),side:S.up.side,front:!S.up.back};o.react=null;o.work=o.talk=false;return}
  if(S&&S.surr){o.fight={st:'surrender',k:Math.min(1,(now-S.surr.t0)/BODY106.surr)};o.work=false;return}
  if(S&&S.parry){const k=(now-S.parry.t0)/BODY106.parry;if(k<1){o.fight={st:'parry',k,side:S.parry.side}}else S.parry=null}
  else if(o.fight&&o.fight.st==='guard'&&e.cg!=null){const j=S&&S.blk?Math.max(0,1-(now-S.blk.t0)/BODY106.jolt):0;if(S&&S.blk&&j<=0)S.blk=null;o.fight=Object.assign({},o.fight,{gs:e.cg,jolt:j})}
  if(o.fight&&orig106Key(o.fight)==='orig.clinch'&&o.fight.k!=null&&o.fight.k<.35)o.hand104='open';
  /* an Original keeps the staff in hand through the shared moves while Sol's F.staff is true */
  if(o.fight&&orig106Staff(o.fight)&&!o.fight.obj)o.hand104='grip';
  const im=e._imp105;if(im&&!(e.dead)){const ob=b106Obj(im.label||im.tid);o.obj106=ob;o.hand104='grip';
    if(!o.fight)o.fight={st:'guard',obj:ob};else if(o.fight.st==='punch')o.fight=b106Swing(o.fight,ob);else o.fight=Object.assign({},o.fight,{obj:ob})}}
HH.on('humanDraw:after',function(e){try{const q=HU.q[HU.q.length-1];if(!q||q.e!==e||!q.o)return;if(CINE84.on&&e.v&&e.v.name==='Willa Reed'){const sh=CINE84.shots[CINE84.i];if(sh&&sh.tag==='willa-door')willa106Count(q.o,CINE84.st/(sh.dur||8))}if(e===BODY106.ivo.e)ivo106Face(q.o);if(e._b106||e._imp105||(q.o.fight&&(q.o.fight.st==='guard'&&e.cg!=null||q.o.fight.orig||String(q.o.fight.st).startsWith('orig.'))))body106Opts(e,q.o)}catch(_){}},{id:'body106:pose',owner:'claudeB',order:106});
/* ---------- the player's own body: holding a grabbed thing, and kneeling to mend the latch ---------- */
function body106Latch(){try{if(!campaignOn70())return-1;const r=CAMP70.repair,h=campaignHome70(0);if(!r||!h)return-1;
    if(r.held&&!r.done&&!r.worker&&nearDoor70(h)&&!COMBAT66.active)return Math.min(1,.3+(r.t||0)/3*.7);
    if(r.done&&!BODY106.kneelEnd)BODY106.kneelEnd=cbNow();if(BODY106.kneelEnd&&cbNow()-BODY106.kneelEnd<.6)return .3*(1-(cbNow()-BODY106.kneelEnd)/.6)}catch(_){}return-1}
/* the player can be thrown too (combat:hit 'throw' on the player): the third-person body plays it; movement stays Sol's */
function b106Player(now){const S=P._b106;if(!S)return;if(S.down&&S.down.until&&now>=S.down.until){S.up={t0:S.down.until,back:S.down.back,side:S.down.side};S.down=null}if(S.thrown&&now-S.thrown.t0>=BODY106.thrown){S.up={t0:S.thrown.t0+BODY106.thrown+BODY106.lie,back:true,side:S.thrown.side};S.thrown=null}
  if(S.up&&now-S.up.t0>=BODY106.up)S.up=null;if(!S.thrown&&!S.up&&!S.down)P._b106=null}
HH.on('poseBones:prep',function(o){try{if(!o||!o.player63||o.armsOnly63||o.viewmodel63)return o;
    const PS=P._b106,now=cbNow();if(PS&&PS.thrown)return Object.assign({},o,{fight:{st:'thrown',k:Math.min(1,(now-PS.thrown.t0)/BODY106.thrown),side:PS.thrown.side}});
    if(PS&&PS.down){const k=Math.min(1,(now-PS.down.t0)/BODY106.fall);return Object.assign({},o,{fight:PS.down.back?{st:'getup',k:1-k*k*(3-2*k),side:PS.down.side}:{st:'kofall',k,side:PS.down.side}})}
    if(PS&&PS.up)return Object.assign({},o,{fight:{st:'getup',k:Math.max(0,Math.min(1,(now-PS.up.t0)/BODY106.up)),side:PS.up.side,front:!PS.up.back}});
    const kn=body106Latch();if(kn>=0&&!o.fight)return Object.assign({},o,{fight:{st:'kneel',k:kn}});
    if(typeof CB!=='undefined'&&CB.imp105){const ob=b106Obj(CB.imp105.label||CB.imp105.tid),F=o.fight;
      return Object.assign({},o,{obj106:ob,hand104:'grip',fight:!F?{st:'guard',obj:ob}:F.st==='punch'?b106Swing(F,ob):Object.assign({},F,{obj:ob})})}}catch(_){}return o},{id:'body106:player',owner:'claudeB',order:106});
/* ---------- Ivo in the story test (Bea): calm and measuring from fight:start to fight:end; a nod when you pass the last lesson
   and on his win line; a steady, unsmiling look when you lose; spent and satisfied when he yields; cool, turning away when
   you yield or the fight is stopped. Faces and head only, held 6 s after the end. ---------- */
const IVO106={measure:{browIn:-.3,brow:0,smile:-.1,lid:.18,jaw:.04},nod:{smile:.18,brow:.15,browIn:0,lid:.12},win:{smile:.18,brow:.15,browIn:0,lid:.12},
  lose:{smile:-.05,browIn:-.15,brow:0,lid:.08},ivoYield:{jaw:.25,lid:.3,smile:.12,browIn:.15},cool:{smile:-.15,browIn:-.2,lid:.25}};
function ivo106Find(){try{if(typeof beaIvo106==='function'){const e=beaIvo106();if(e)return e}}catch(_){}try{return villagers().find(o=>o&&o.v&&o.v.name==='Ivo Reed')||null}catch(_){return null}}
function ivo106Set(mode,dur){const I=BODY106.ivo,e=I.e||ivo106Find();if(!e)return;I.e=e;try{I.uid=dnaOf(e).uid}catch(_){}I.mode=mode;I.t0=cbNow();I.until=dur?I.t0+dur:0}
HH.on('fight:start',function(ev){if(ev&&ev.id==='test')ivo106Set('measure',0)},{id:'body106:ivoStart',owner:'claudeB',order:50});
HH.on('tutorial:step',function(ev){if(ev&&ev.fight==='test'&&ev.name==='done'&&ev.learned)ivo106Set('nod',1.6)},{id:'body106:ivoLesson',owner:'claudeB',order:50});
HH.on('fight:end',function(ev){if(!ev||ev.id!=='test')return;const r=ev.outcome||ev.result,y=ev.yielder;
  ivo106Set(r==='win'?'win':r==='lose'?'lose':r==='yield'?(y==='player'||y==='you'?'cool':'ivoYield'):'cool',6)},{id:'body106:ivoEnd',owner:'claudeB',order:50});
function ivo106Face(o){const I=BODY106.ivo,now=cbNow();if(!I.mode)return;if(I.until&&now>I.until){I.mode=I.mode==='nod'?'measure':null;I.until=0;if(!I.mode)return}
  const st=o.fight&&orig106Key(o.fight);if(st==='hit'||st==='stagger'||st==='kofall'||st==='getup'||st==='thrown')return;o.face=Object.assign(o.face||{},IVO106[I.mode])}
/* the head and chest move with the expression; the 'last word' pose hook, keyed to Ivo's DNA */
HH.on('poseBones:pose',function(A,D,dn){const I=BODY106.ivo;if(!I.mode||!dn||dn.uid!==I.uid||!I.until)return;const u=Math.max(0,Math.min(1,(cbNow()-I.t0)/1.3)),env=Math.sin(u*Math.PI),ramp=u*u*(3-2*u);
  if(I.mode==='nod'||I.mode==='win'){A.H1[0]-=.3*env}else if(I.mode==='ivoYield'){A.T1[0]-=.08*env;A.H1[0]-=.16*env}else if(I.mode==='cool'){A.H1[1]+=.55*ramp;A.T1[1]+=.18*ramp}},{id:'body106:ivoHead',owner:'claudeB',order:106});
/* his mark, the door cord (Bea): a plain knotted cord of dark brown fibre wound twice round the left wrist */
function ivo106Cord(M,D){const K=D.H/1.75,c=[.23,.14,.08],R=D.faR*.74+.004*K,Rz=D.faR*.68+.004*K,t=.0045*K;
  for(const y0 of[-D.fa*.84,-D.fa*.9])hTube(M,4,[{y:y0+t,rx:R,rz:Rz},{y:y0,rx:R+t,rz:Rz+t},{y:y0-t,rx:R,rz:Rz}],(i,a)=>sc3(c,.88+.12*Math.sin(a*9+y0*90)),{seg:12});
  hEll(M,4,[R*.15,-D.fa*.87,Rz+t*.6],[.009*K,.008*K,.007*K],sc3(c,.85),{seg:6,ring:4});hEll(M,4,[R*.15,-D.fa*.87-.012*K,Rz+t*.4],[.004*K,.01*K,.004*K],sc3(c,.8),{seg:5,ring:3})}
try{if(QA102)window.HHBODY106={K:BODY106,ORIG:ORIG_POSES106,seat:rig106Seat,obj:b106Obj}}catch(_){}
/* ===================== [CHARACTERS v106] BODIES IN PLAY END ===================== */





/* Codex: canonical public hook hosts; registrations need only id, owner and order. */
tick=HH.host("tick",tick,"tick#public",true);
vibeTick=HH.host("vibeTick",vibeTick,"vibeTick#public",true);
combatTick=HH.host("combatTick",combatTick,"combatTick#public",true);
padTick=HH.host("padTick",padTick,"padTick#public",true);
neighbourTick=HH.host("neighbourTick",neighbourTick,"neighbourTick#public",true);
updateEnt=HH.host("updateEnt",updateEnt,"updateEnt#public",true);
render=HH.host("render",render,"render#public",true);
drawHumanMesh=HH.host("drawHumanMesh",drawHumanMesh,"drawHumanMesh#public",true);
humanDraw=HH.host("humanDraw",humanDraw,"humanDraw#public",true);
drawViewModel=HH.host("drawViewModel",drawViewModel,"drawViewModel#public",true);
drawAmbient=HH.host("drawAmbient",drawAmbient,"drawAmbient#public",true);
drawProps=HH.host("drawProps",drawProps,"drawProps#public",true);
cbAI=HH.host("cbAI",cbAI,"cbAI#public",true);
cbPoseOf=HH.host("cbPoseOf",cbPoseOf,"cbPoseOf#public",true);
huskBrain=HH.host("huskBrain",huskBrain,"huskBrain#public",true);
actionsFor=HH.host("actionsFor",actionsFor,"actionsFor#public",true);
civicCase=HH.host("civicCase",civicCase,"civicCase#public",true);
civicWant=HH.host("civicWant",civicWant,"civicWant#public",true);
openPause=HH.host("openPause",openPause,"openPause#public",true);
killEnt=HH.host("killEnt",killEnt,"killEnt#public",true);
buildHuman=HH.host("buildHuman",buildHuman,"buildHuman#public",true);
startGame=HH.host("startGame",startGame,"startGame#public",true);
deathAftermath=HH.host("deathAftermath",deathAftermath,"deathAftermath#public",true);
switchTo=HH.host("switchTo",switchTo,"switchTo#public",true);
extLoad=HH.host("extLoad",extLoad,"extLoad#public",true);
extSave=HH.host("extSave",extSave,"extSave#public",true);
sceneOf=HH.host("sceneOf",sceneOf,"sceneOf#public",true);
famActs=HH.host("famActs",famActs,"famActs#public",true);
villagerDies=HH.host("villagerDies",villagerDies,"villagerDies#public",true);
useProp=HH.host("useProp",useProp,"useProp#public",true);
/* ===================== TALKING TO PEOPLE (v104): camera collision, engine debt, phones ===================== */
/* [SOL v104] Sol-owned engine work. No version bump. No opening/menu/cinematic rewrite.
   Camera: spherecast pull-in so talk and fight views never sit inside rocks, walls or trees.
   Diagnostics are exposed on HH / ?qa. Stale inMenu no longer stalls ticks. DEMO94 is a
   non-saving sandbox. High-risk Sol wraps move to HH.on below. */

const CAM104 = { x: null, y: null, z: null, mode: '', radius: .32 };
const MSC104 = { active: false, ready: false, name: null, from: null, eye: null, target: null, cut: false, blendMs: 0, blendT0: 0, blendFrom: null, cycleTimer: 0, cycleMs: 0, pathT0: 0, saved: null, staged: [], spawned: [], framed: false, torn: false };

const eyeOut104 = { x: NaN, y: 0, z: 0, dx: 0, dz: 0, sx: 0, sz: 0 };
function cameraBlocked104(x, y, z, r) {
  r = r == null ? CAM104.radius : r;
  try {
    if (x < r || z < r || x > SX - r || z > SZ - r || y < r) return true;
    if (typeof coll === 'function' && coll(x, y - r, z, r, r * 2)) return true;
    if (typeof cameraBlocked63 === 'function' && cameraBlocked63(x, y, z)) return true;
    if (typeof crownBlocked78 === 'function' && crownBlocked78(x, y, z)) return true;
    if (typeof camSolid106 === 'function' && camSolid106(x, y, z, r)) return true; /* v106 claudeA: turf domes and bushes are drawn bigger than their blocks */
    if (typeof treeCanopies !== 'undefined') {
      for (const t of treeCanopies) {
        if (!t) continue;
        const dx = x - t.x, dz = z - t.z, h = Math.hypot(dx, dz);
        const gy = t.y, top = t.y + ((typeof treeTall === 'function' ? treeTall(t) : t.h) || t.h || 4);
        if (h < (.38 + r) && y < top + .2 && y > gy - .1) return true;
      }
    }
  } catch (_) {}
  return false;
}

function cameraPullAlong104(x, y, z, tx, ty, tz, r) {
  const dx = x - tx, dy = y - ty, dz = z - tz;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < .05) return { x: tx, y: ty, z: tz };
  const ux = dx / dist, uy = dy / dist, uz = dz / dist;
  let allowed = dist;
  const step = .08;
  for (let t = step; t <= dist + 1e-4; t += step) {
    if (cameraBlocked104(tx + ux * t, ty + uy * t, tz + uz * t, r)) {
      allowed = Math.max(.4, t - r - .1);
      break;
    }
  }
  return { x: tx + ux * allowed, y: ty + uy * allowed, z: tz + uz * allowed };
}

function cameraClearOrbit104(x, y, z, tx, ty, tz, r) {
  let best = cameraPullAlong104(x, y, z, tx, ty, tz, r);
  if (!cameraBlocked104(best.x, best.y, best.z, r)) return best;
  const dist = Math.max(.8, Math.hypot(x - tx, z - tz));
  const base = Math.atan2(x - tx, z - tz);
  let bestClear = -1;
  for (let k = 0; k < 12; k++) {
    const a = base + k * Math.PI / 6;
    const cx = tx + Math.sin(a) * dist, cz = tz + Math.cos(a) * dist;
    const p = cameraPullAlong104(cx, y, cz, tx, ty, tz, r);
    const clear = cameraBlocked104(p.x, p.y, p.z, r) ? 0 : Math.hypot(p.x - tx, p.z - tz);
    if (clear > bestClear) { bestClear = clear; best = p; }
  }
  if (bestClear < 0 && cameraBlocked104(best.x, best.y, best.z, r)) {
    /* last resort: step the look-at itself up and toward open air */
    for (const [ox, oy, oz] of [[0, .6, 0], [0, 1.0, 0], [.8, .4, 0], [-.8, .4, 0], [0, .4, .8], [0, .4, -.8]]) {
      const p = cameraPullAlong104(x + ox, y + oy, z + oz, tx + ox * .2, ty + oy, tz + oz * .2, r);
      if (!cameraBlocked104(p.x, p.y, p.z, r)) return p;
    }
  }
  return best;
}

function cameraSmooth104(p, snap, radius) {
  const jumped = CAM104.x == null || snap || Math.hypot(p.x - CAM104.x, p.y - CAM104.y, p.z - CAM104.z) > 2.4;
  const dt = (typeof HSE !== 'undefined' && HSE.dt) || .016;
  const reduce = typeof S !== 'undefined' && S.reduce;
  const k = jumped || reduce ? 1 : Math.min(1, dt * 10);
  if (jumped || CAM104.x == null) { CAM104.x = p.x; CAM104.y = p.y; CAM104.z = p.z; }
  else {
    let next = { x: CAM104.x + (p.x - CAM104.x) * k, y: CAM104.y + (p.y - CAM104.y) * k, z: CAM104.z + (p.z - CAM104.z) * k };
    /* v106.1 codex: recheck interpolation, since clear endpoints can cross a wall. */
    if (cameraBlocked104(next.x, next.y, next.z, radius)) {
      if (!cameraBlocked104(p.x, p.y, p.z, radius)) next = p;
      else if (!cameraBlocked104(CAM104.x, CAM104.y, CAM104.z, radius)) next = CAM104;
    }
    CAM104.x = next.x; CAM104.y = next.y; CAM104.z = next.z;
  }
  return { x: CAM104.x, y: CAM104.y, z: CAM104.z };
}

function cameraLookAt104(x, y, z, yaw, pitch, dist) {
  const cp = Math.cos(pitch || 0), sp = Math.sin(pitch || 0);
  const d = dist == null ? 2.2 : dist;
  return {
    x: x + (-Math.sin(yaw) * cp) * d,
    y: y + sp * d,
    z: z + (-Math.cos(yaw) * cp) * d
  };
}

/* mode 'follow': third-person or first-person gameplay cam already in camEx/Y/Z.
   mode 'cine': optional cam object {x,y,z,yaw,pitch}; returns a new object. */
function cameraSolve104(mode, cam) {
  try {
    if (typeof bmOn !== 'undefined' && bmOn) return cam || null;
    if (typeof IN !== 'undefined' && IN.on) return cam || null;
    if (typeof CAS !== 'undefined' && CAS.on) return cam || null;
    const menuLive = typeof MSC104 !== 'undefined' && MSC104.active && MSC104.eye;
    if (typeof DEMO94 !== 'undefined' && DEMO94.live && !menuLive) return cam || null;
    if (menuLive) {
      const aim = MSC104.target || MSC104.eye;
      let p = MSC104.eye;
      /* Only unstick the eye. Do not pull along a look-at that sits inside a trunk or fire. */
      if (cameraBlocked104(p.x, p.y, p.z, .28)) {
        const lifted = { x: p.x, y: p.y + 1.4, z: p.z };
        p = !cameraBlocked104(lifted.x, lifted.y, lifted.z, .28) ? lifted : cameraClearOrbit104(p.x, p.y, p.z, aim.x, aim.y, aim.z, .28);
      }
      const snap = MSC104.cut || MSC104.blendMs > 0 || CAM104.mode !== 'menu';
      const s = cameraSmooth104(p, snap, .28);
      CAM104.mode = 'menu';
      camEx = s.x; camEy = s.y; camEz = s.z;
      MSC104.cut = false;
      return cam || null;
    }
    const r = mode === 'cine' ? .28 : .32;
    if (mode === 'cine' && cam && typeof cam.x === 'number') {
      const aim = (typeof DIR78 !== 'undefined' && DIR78.actor)
        ? { x: DIR78.actor.x, y: (DIR78.actor.y || 0) + 1.45, z: DIR78.actor.z }
        : (typeof CINE69 !== 'undefined' && CINE69.scene && CINE69.scene.actor)
          ? { x: CINE69.scene.actor.x, y: (CINE69.scene.actor.y || 0) + 1.45, z: CINE69.scene.actor.z }
          : cameraLookAt104(cam.x, cam.y, cam.z, cam.yaw, cam.pitch, 2.2);
      const p = cameraClearOrbit104(cam.x, cam.y, cam.z, aim.x, aim.y, aim.z, r);
      const s = cameraSmooth104(p, CAM104.mode !== 'cine' || (cam.kind && cam.kind !== CAM104.kind), r);
      CAM104.mode = 'cine'; CAM104.kind = cam.kind;
      if (Math.hypot(s.x - cam.x, s.y - cam.y, s.z - cam.z) > .05) { /* v106 claudeA: a moved lens still frames the face it was aimed at */
        const D = Math.hypot(aim.x - cam.x, aim.y - cam.y, aim.z - cam.z), lp = cameraLookAt104(cam.x, cam.y, cam.z, cam.yaw, cam.pitch, D), vx = lp.x - s.x, vy = lp.y - s.y, vz = lp.z - s.z;
        return Object.assign({}, cam, { x: s.x, y: s.y, z: s.z, yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)) }); }
      return Object.assign({}, cam, { x: s.x, y: s.y, z: s.z });
    }
    /* gameplay / first-person / third-person follow */
    const eyeX = (typeof P !== 'undefined') ? P.x : camEx;
    const eyeY = (typeof P !== 'undefined') ? ((typeof feetVis === 'function' ? feetVis() : P.y) + (P.eye || 1.6)) : camEy;
    const eyeZ = (typeof P !== 'undefined') ? P.z : camEz;
    const third = typeof CAMERA63 !== 'undefined' && CAMERA63.active;
    if (third) {
      const p = cameraClearOrbit104(camEx, camEy, camEz, eyeX, eyeY, eyeZ, r);
      const s = cameraSmooth104(p, CAM104.mode !== 'follow', r);
      CAM104.mode = 'follow';
      camEx = s.x; camEy = s.y; camEz = s.z;
      return null;
    }
    /* first person: if the eye sits in a rock or wall, pull it into the open */
    /* claudeA 30 Dec 2026: it looked for that open place 1.4 m ahead along the look and took it though it was blocked too: pressed to the back of a house her eye went a metre INTO the wall, and one saw its
       stones from within. Now the nearest clear place is taken, behind her first, never farther than half a metre from her own head; where there is none the eye stays where her head is. */
    if (cameraBlocked104(camEx, camEy, camEz, .22)) {
      const yaw = (typeof P !== 'undefined') ? P.yaw : 0; let px = camEx, pz = camEz;
      if (eyeOut104.x !== camEx || eyeOut104.z !== camEz || Math.abs(eyeOut104.y - camEy) > .06) { eyeOut104.x = camEx; eyeOut104.y = camEy; eyeOut104.z = camEz; eyeOut104.dx = eyeOut104.dz = 0;
        for (let k = 0; k < 24; k++) { const d = .14 + (k >> 3) * .15, a = yaw + ((k & 7) + 1 >> 1) * (k & 1 ? 1 : -1) * Math.PI / 4, x = camEx + Math.sin(a) * d, z = camEz + Math.cos(a) * d; if (!cameraBlocked104(x, camEy, z, .22)) { eyeOut104.dx = x - camEx; eyeOut104.dz = z - camEz; break; } } }
      px += eyeOut104.dx; pz += eyeOut104.dz; if (CAM104.mode !== 'fps') { eyeOut104.sx = eyeOut104.sz = 0; } const q = Math.min(1, ((typeof HSE !== 'undefined' && HSE.dt) || .016) * 10); eyeOut104.sx += (px - camEx - eyeOut104.sx) * q; eyeOut104.sz += (pz - camEz - eyeOut104.sz) * q;
      CAM104.mode = 'fps'; camEx += eyeOut104.sx; camEz += eyeOut104.sz; CAM104.x = camEx; CAM104.y = camEy; CAM104.z = camEz;
    } else if (CAM104.mode === 'fps') {
      CAM104.x = camEx; CAM104.y = camEy; CAM104.z = camEz; CAM104.mode = 'fps-clear';
    }
  } catch (err) {
    try { if (typeof logErr === 'function') logErr(err && err.message, 'cam104'); } catch (_) {}
  }
  return cam || null;
}

function menuHoldsSim104() {
  try {
    if (!inMenu) return false;
    if (typeof DEMO94 !== 'undefined' && DEMO94.live) return true;
    if (typeof scr !== 'undefined' && typeof vis === 'function' && vis(scr)) return true;
    const b = typeof document !== 'undefined' && document.body && document.body.classList;
    if (b && (b.contains('lis78') || b.contains('scene69') || b.contains('menu94world') || b.contains('killcam'))) return true;
    return false; /* stale inMenu must not stall ticks */
  } catch (_) { return !!inMenu; }
}

function demo94IsSandbox() {
  try { return !!(typeof DEMO94 !== 'undefined' && (DEMO94.on || DEMO94.live || DEMO94.boot) && !DEMO94.realStart); }
  catch (_) { return false; }
}

function demo94MarkRealStart() {
  try {
    if (typeof DEMO94 === 'undefined') return;
    /* Only the synchronous demo invocation is exempt; a real start may interrupt its async build. */
    if (DEMO94.starting) return;
    demo94Teardown("startGame");
    DEMO94.realStart = true;
    try { if (DEMO94.wait) { clearTimeout(DEMO94.wait); DEMO94.wait = 0; } } catch (_) {}
  } catch (_) {}
}

/* Public save/start hooks share the native storage barrier in the demo lifecycle. */
(function installDemo94Sandbox104() {
  try {
    HH.on('extSave:gate', function () {
      return demo94IsSandbox() ? false : undefined;
    }, { id: 'extSave@v104:demo94-sandbox', owner: 'sol', order: -10400, stage: null, direct: null });
  } catch (_) {}
  try {
    HH.on('startGame:before', function () {
      try { if (typeof DEMO94 !== 'undefined' && DEMO94.starting) return; } catch (_) {}
      demo94MarkRealStart();
    }, { id: 'startGame@v104:demo94-real', owner: 'sol', order: -10400, stage: null, direct: null });
  } catch (_) {}
})();

/* Expose the Diagnostics report through HH so ?qa can open it. */
try {
  if (typeof diagReport77 === 'function') {
    HH.diagReport77 = diagReport77;
    HH.openDiag77 = typeof openDiag77 === 'function' ? openDiag77 : null;
    HH.diagCopy77 = typeof diagCopy77 === 'function' ? diagCopy77 : null;
    if (typeof QA102 !== 'undefined' && QA102) {
      const pack = {
        report: diagReport77,
        open: typeof openDiag77 === 'function' ? openDiag77 : null,
        copy: typeof diagCopy77 === 'function' ? diagCopy77 : null
      };
      window.HHQA = Object.assign(window.HHQA || {}, pack);
    }
  }
} catch (_) {}

try {
  if (typeof window !== 'undefined' && window.HG) {
    Object.assign(window.HG, {
      cameraSolve104, cameraBlocked104, menuHoldsSim104, demo94IsSandbox,
      diagReport77: typeof diagReport77 === 'function' ? diagReport77 : window.HG.diagReport77,
      openDiag77: typeof openDiag77 === 'function' ? openDiag77 : window.HG.openDiag77
    });
  }
} catch (_) {}


try {
  if (typeof wxRoll === 'function') wxRoll = HH.host('wxRoll', wxRoll, 'wxRoll#public', true);
  if (typeof beginWarning69 === 'function') beginWarning69 = HH.host('beginWarning69', beginWarning69, 'beginWarning69#public', true);
  if (typeof beginIncursion69 === 'function') beginIncursion69 = HH.host('beginIncursion69', beginIncursion69, 'beginIncursion69#public', true);
  if (typeof craft === 'function') craft = HH.host('craft', craft, 'craft#public', true);
} catch (err) { try { logErr && logErr(err && err.message, 'host104'); } catch (_) {} }


function isPhoneViewport104() {
  try {
    const w = Math.min(innerWidth || 0, innerHeight || 0);
    const touch = ((navigator && navigator.maxTouchPoints) || 0) > 0 || /Mobi|Android|iPhone|iPad|iPod/i.test((navigator && navigator.userAgent) || '');
    return !!(touch && w > 0 && w <= 926);
  } catch (_) { return false; }
}
/* Runtime caps only. Not persisted. Opt out with S.phone104 = false.
   Headless Chromium with a phone-sized viewport is not a real phone. */
function phoneApply104() {
  const phone = isPhoneViewport104();
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('hh_settings') || '{}'); } catch (_) {}
  const out = { phone, applied: false, changes: {}, note: 'Viewport/CPU-throttle figures are not a real-phone measurement.' };
  if (!phone) return out;
  if (typeof S !== 'undefined' && S.phone104 === false) { out.reason = 'opt-out'; return out; }
  try {
    if (!('dist' in saved) || saved.dist === 1) {
      if ((S.dist ?? 1) > 0) { S.dist = 0; out.changes.dist = 0; }
    }
    if (!('quality' in saved) || saved.quality === 1) {
      if ((S.quality ?? 1) > 1) { S.quality = 1; out.changes.quality = 1; }
    }
    if ((innerWidth || 0) <= 430 && (!('quality' in saved) || saved.quality <= 1)) {
      if ((S.quality ?? 1) > 0) { S.quality = 0; out.changes.quality = 0; }
    }
    if (Object.keys(out.changes).length) {
      out.applied = true;
      try { if (typeof perfApply === 'function') perfApply(); } catch (_) {}
    }
  } catch (_) {}
  return out;
}
try { phoneApply104(); } catch (_) {}
try {
  if (typeof window !== 'undefined' && window.HG) {
    Object.assign(window.HG, { phoneApply104, isPhoneViewport104 });
  }
} catch (_) {}


try {
  if (typeof window !== 'undefined' && window.HG) {
    Object.defineProperties(window.HG, {
      camEx: { get() { return camEx; }, configurable: true },
      camEy: { get() { return camEy; }, configurable: true },
      camEz: { get() { return camEz; }, configurable: true },
      SX: { get() { return typeof SX === 'number' ? SX : 256; }, configurable: true }
    });
  }
} catch (_) {}

/* [SOL v104] If inMenu is stale (no visible panel or scene), still run tick.
   padTick runs every frame; we only call tick when frame() would have skipped it wrongly. */
try {
  HH.on('padTick:after', function (dt) {
    try {
      if (!running) return;
      if (typeof SLEEP65 !== 'undefined' && SLEEP65.phase === 'running') return;
      if (paused) return;
      if (!inMenu) return;
      if (typeof menuHoldsSim104 === 'function' ? menuHoldsSim104() : true) return;
      if (typeof tick === 'function') tick(dt);
    } catch (_) {}
  }, { id: 'padTick@v104:stale-menu-tick', owner: 'sol', order: 10410, stage: null, direct: null });
} catch (_) {}


/* [SOL v104] Test/engine helper: treat a pad as present so gate72 does not cover play.
   Does not change controller mappings. */
function holdPad104() {
  try { PAD.on = true; document.body.classList.add('pad'); } catch (_) {}
  try { if (typeof GATE72 !== 'undefined') GATE72.on = false; } catch (_) {}
  try { const el = document.getElementById('gate72'); if (el) el.classList.remove('on'); } catch (_) {}
  try { if (paused && !inMenu) paused = false; } catch (_) {}
}



/* [SOL v104] Historic wraps still assign to cannibalDNA / cannibalDraw. After they have all
   run, point paleDNA / paleDraw at the fully wrapped functions. No save/DNA change. */
try { paleDNA = cannibalDNA; paleDraw = cannibalDraw; } catch (_) {}
try { if (window.HG) { window.HG.paleDNA = paleDNA; window.HG.paleDraw = paleDraw; } } catch (_) {}


try {
  HH.on('startGame:after', function () {
    try { phoneApply104(); } catch (_) {}
  }, { id: 'startGame@v104:phone-caps', owner: 'sol', order: 10420, stage: null, direct: null });
} catch (_) {}

try {
  if (window.HG) {
    Object.assign(window.HG, {
      honorHUD: typeof honorHUD === 'function' ? honorHUD : window.HG.honorHUD,
      statusScreen72: typeof statusScreen72 === 'function' ? statusScreen72 : window.HG.statusScreen72,
      cbNow: typeof cbNow === 'function' ? cbNow : window.HG.cbNow,
      ATT_WORD: typeof ATT_WORD !== 'undefined' ? ATT_WORD : window.HG.ATT_WORD
    });
  }
} catch (_) {}

/* [SOL v104] Menu scene hook API for the lead (Mantecas). Preset data plus list/set/current/
   register/cycle/stop, driven from render hooks so DEMO94 itself is not edited. Sandbox only:
   no saves, no version bump. Teardown runs when a real mode starts or Continue/Load runs. */
const MENU_SCENES_94 = {
  hearth: {
    /* Outdoor bonfire in the village yard, tree and houses behind. DEMO94 seed 93093. */
    eye: { x: 141, y: 28.5, z: 145 }, target: { x: 134, y: 27.5, z: 135 },
    fov: 78, tod: .5, weather: 'clear',
    npcs: [{ hint: 'two people by the fire', near: 'bonfire', count: 2 }],
    path: { type: 'drift', period: 22, yaw: .08, bob: .08 },
    find: 'hearth'
  },
  street: {
    /* Path between turf-roof houses, looking toward the old tree. */
    eye: { x: 105.5, y: 28.8, z: 134.6 }, target: { x: 130, y: 28.2, z: 129 },
    fov: 82, tod: .27, weather: 'clear',
    npcs: [{ hint: 'a villager on the street', near: 'street', count: 1 }],
    path: { type: 'drift', period: 26, yaw: .07, bob: .07 },
    find: 'street'
  },
  bigtree: {
    /* The sacred old dragon tree (dragonold) at the vale centre, seen across the yard. */
    eye: { x: 140, y: 29.8, z: 148 }, target: { x: 125.5, y: 33, z: 126.5 },
    fov: 72, tod: .38, weather: 'clear',
    npcs: [{ hint: 'someone at the foot of the old tree', near: 'bigtree', count: 1 }],
    path: { type: 'push', period: 28, amount: .12, bob: .06 },
    find: 'bigtree'
  },
  fields: {
    /* Open meadow southeast of the vale, looking back toward the village. */
    eye: { x: 168, y: 32.2, z: 176 }, target: { x: 123, y: 30, z: 125 },
    fov: 92, tod: .3, weather: 'clear',
    npcs: [],
    path: { type: 'drift', period: 32, yaw: .05, bob: .1 },
    find: 'fields'
  }
};

function menuSceneCopy104(def) {
  if (!def) return null;
  const copy = JSON.parse(JSON.stringify(def));
  return copy;
}

function menuSceneLerp104(a, b, t) {
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  if (a == null) return b;
  if (b == null) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
}

function menuSceneLook104(eye, target) {
  const dx = target.x - eye.x, dy = target.y - eye.y, dz = target.z - eye.z;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz) || 1) };
}

function menuSceneGy104(x, z) {
  try { if (typeof groundY === 'function') return groundY(Math.floor(x), Math.floor(z)); } catch (_) {}
  return 8;
}

function menuSceneCentre104() {
  try { if (typeof valeCentre82 === 'function') { const c = valeCentre82(); if (c) return c; } } catch (_) {}
  try { if (typeof DEMO94 !== 'undefined' && DEMO94.c) return DEMO94.c; } catch (_) {}
  try { if (typeof P !== 'undefined') return { x: P.x, z: P.z }; } catch (_) {}
  return { x: 128, z: 128 };
}

function menuSceneOpen104(x, y, z, r) {
  r = r == null ? .28 : r;
  if (!cameraBlocked104(x, y, z, r)) return { x, y, z };
  const tries = [[0, .8, 0], [0, 1.6, 0], [0, 2.6, 0], [1.2, .8, 0], [-1.2, .8, 0], [0, .8, 1.2], [0, .8, -1.2], [2.2, 1.2, 0], [-2.2, 1.2, 0], [0, 1.2, 2.2], [0, 1.2, -2.2]];
  for (const [dx, dy, dz] of tries) {
    if (!cameraBlocked104(x + dx, y + dy, z + dz, r)) return { x: x + dx, y: y + dy, z: z + dz };
  }
  return null;
}

function menuSceneLosHits104(ex, ey, ez, tx, ty, tz) {
  const dx = tx - ex, dy = ty - ey, dz = tz - ez, L = Math.hypot(dx, dy, dz) || 1;
  let hits = 0, fg = 0;
  for (let s = .8; s < L - 1; s += .55) {
    if (cameraBlocked104(ex + dx / L * s, ey + dy / L * s, ez + dz / L * s, .12)) {
      hits++;
      if (s < Math.min(7, L * .45)) fg++;
    }
  }
  return { hits, fg, dist: L };
}

function menuScenePickEye104(target, candidates) {
  const openAim = menuSceneOpen104(target.x, target.y, target.z, .2) || { x: target.x, y: target.y + 2.2, z: target.z };
  let best = null, bestScore = -1e9;
  for (const c of candidates) {
    if (!c) continue;
    if (cameraBlocked104(c.x, c.y, c.z, .28)) continue;
    const los = menuSceneLosHits104(c.x, c.y, c.z, openAim.x, openAim.y, openAim.z);
    if (los.dist < 3.2) continue;
    const score = (los.fg ? -40 : 36) + Math.min(28, los.dist) - los.hits * 2.5 + (c.prefer || 0);
    if (score > bestScore) { bestScore = score; best = { x: c.x, y: c.y, z: c.z, aim: openAim }; }
  }
  if (best) return best;
  return { x: openAim.x, y: openAim.y + 3, z: openAim.z + 10, aim: openAim };
}

function menuSceneFindFire104() {
  try {
    if (typeof props === 'undefined') return null;
    const c = menuSceneCentre104();
    const score = p => {
      const tid = p.tid || '';
      const x = p.cx != null ? p.cx : p.x, z = p.cz != null ? p.cz : p.z;
      const d = Math.hypot((x || 0) - c.x, (z || 0) - c.z);
      let s = -d;
      if (tid === 'bonfire' || tid === 'campfire' || tid === 'fire70') s += 80;
      else if (tid === 'firepit') s += 40;
      else if (tid === 'hearth') s -= 20; /* often indoors */
      else return null;
      return s;
    };
    let best = null, bs = -1e9;
    for (const p of props) {
      if (!p) continue;
      const s = score(p);
      if (s == null) continue;
      if (s > bs) { bs = s; best = p; }
    }
    return best;
  } catch (_) { return null; }
}

function menuSceneFindTree104() {
  try {
    if (typeof sacredTree81 === 'function') {
      const s = sacredTree81();
      if (s) return s;
    }
  } catch (_) {}
  try {
    if (typeof treeCanopies === 'undefined' || !treeCanopies.length) return null;
    const c = menuSceneCentre104();
    const rank = t => {
      const sp = t.sp || (typeof spOf === 'function' ? spOf(t) : '');
      const d = Math.hypot(t.x - c.x, t.z - c.z);
      let s = (t.h || 0);
      if (t.sacred81 || sp === 'dragonold') s += 200 - Math.min(80, d);
      else if (sp === 'dragon') s += 80 - Math.min(40, d * .3);
      return s;
    };
    let best = null, bs = -1e9;
    for (const t of treeCanopies) {
      if (!t) continue;
      const s = rank(t);
      if (s > bs) { bs = s; best = t; }
    }
    return best;
  } catch (_) { return null; }
}

function menuSceneResolve104(kind, def) {
  const c = menuSceneCentre104();
  const sea = (typeof SEA === 'number') ? SEA : 8;
  if (kind === 'hearth') {
    const fire = menuSceneFindFire104();
    const tx = fire ? (fire.cx != null ? fire.cx : fire.x) : c.x;
    const tz = fire ? (fire.cz != null ? fire.cz : fire.z) : c.z;
    const gy = menuSceneGy104(tx, tz);
    const ty = (fire && fire.y != null ? fire.y : gy + 1) + 1.15;
    const target = { x: tx, y: ty, z: tz };
    const cands = [];
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283 + .35;
      for (const R of [5.6, 6.8, 8.2]) for (const h of [2.15, 2.6, 3.1]) {
        cands.push({ x: tx + Math.sin(a) * R, y: gy + h, z: tz + Math.cos(a) * R, prefer: (h === 2.6 ? 2 : 0) + (R === 6.8 ? 1 : 0) });
      }
    }
    return { eye: menuScenePickEye104(target, cands), target };
  }
  if (kind === 'street') {
    const houses = ((typeof VALE63 !== 'undefined' && VALE63.structures) || []).filter(h => h && !h.removed);
    const pts = houses.map(h => ({ x: h.x + (h.W || 6) / 2, z: h.z + (h.D || 6) / 2 }));
    if (pts.length < 2) {
      const gy = menuSceneGy104(c.x, c.z);
      const target = { x: c.x, y: gy + 2.2, z: c.z };
      const eye = menuScenePickEye104(target, [
        { x: c.x + 16, y: gy + 3.1, z: c.z + 6 },
        { x: c.x - 14, y: gy + 3.1, z: c.z + 8 },
        { x: c.x + 8, y: gy + 3.2, z: c.z - 16 }
      ]);
      return { eye, target };
    }
    const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const mz = pts.reduce((s, p) => s + p.z, 0) / pts.length;
    let xx = 0, xz = 0, zz = 0;
    for (const p of pts) { const dx = p.x - mx, dz = p.z - mz; xx += dx * dx; xz += dx * dz; zz += dz * dz; }
    const ang = .5 * Math.atan2(2 * xz, xx - zz);
    const ax = Math.cos(ang), az = Math.sin(ang);
    const sideX = -az, sideZ = ax;
    let lo = 1e9, hi = -1e9;
    for (const p of pts) { const t = (p.x - mx) * ax + (p.z - mz) * az; if (t < lo) lo = t; if (t > hi) hi = t; }
    const gy = menuSceneGy104(mx, mz);
    const mid = (lo + hi) / 2;
    const target = { x: mx + ax * mid + sideX * .4, y: gy + 2.15, z: mz + az * mid + sideZ * .4 };
    const cands = [];
    for (const end of [lo, hi]) for (const side of [3.2, 4.4, -3.2, -4.4]) for (const back of [7, 9.5, 12]) {
      const sign = end === lo ? -1 : 1;
      cands.push({
        x: mx + ax * (end + sign * back) + sideX * side,
        y: gy + 2.85,
        z: mz + az * (end + sign * back) + sideZ * side,
        prefer: (Math.abs(side) === 4.4 ? 1 : 0) + (back === 9.5 ? 1 : 0)
      });
    }
    return { eye: menuScenePickEye104(target, cands), target };
  }
  if (kind === 'bigtree') {
    const tree = menuSceneFindTree104();
    const tx = tree ? tree.x : c.x + 10, tz = tree ? tree.z : c.z + 10;
    const gy = tree && tree.y != null ? tree.y : menuSceneGy104(tx, tz);
    const h = (tree && (typeof treeTall === 'function' ? treeTall(tree) : tree.h)) || (tree && tree.h) || 10;
    const cands = [];
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * 6.283;
      for (const R of [14, 17, 20, 24]) for (const eh of [3.4, 4.8, 6.2]) {
        cands.push({ x: tx + Math.sin(a) * R, y: gy + eh, z: tz + Math.cos(a) * R, prefer: (R === 17 ? 2 : 0) + (eh === 4.8 ? 1 : 0), a, R });
      }
    }
    /* Look at a point in front of the trunk, not inside it. */
    const dummy = { x: tx, y: gy + Math.min(9, Math.max(5, h * .65)), z: tz };
    const picked = menuScenePickEye104(dummy, cands);
    const vx = picked.x - tx, vz = picked.z - tz, vl = Math.hypot(vx, vz) || 1;
    const target = { x: tx + vx / vl * 3.2, y: dummy.y, z: tz + vz / vl * 3.2 };
    return { eye: { x: picked.x, y: picked.y, z: picked.z }, target };
  }
  /* fields */
  let best = null, bestScore = -1e9;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * 6.283;
    for (const R of [40, 54, 68]) {
      const x = c.x + Math.sin(a) * R, z = c.z + Math.cos(a) * R;
      const g = menuSceneGy104(x, z);
      if (!(g > sea + 1)) continue;
      let flat = 0, trees = 0, nearLot = 0;
      for (const [ox, oz] of [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8]]) {
        if (Math.abs(menuSceneGy104(x + ox, z + oz) - g) < 1.7) flat++;
      }
      try {
        if (typeof treeCanopies !== 'undefined') {
          for (const tr of treeCanopies) if (tr && Math.hypot(tr.x - x, tr.z - z) < 11) trees++;
        }
      } catch (_) {}
      try {
        if (typeof lots !== 'undefined') {
          for (const l of lots) if (l && Math.hypot((l.x || 0) - x, (l.z || 0) - z) < 14) nearLot++;
        }
      } catch (_) {}
      const eye = { x, y: g + 3.8, z };
      if (cameraBlocked104(eye.x, eye.y, eye.z, .28)) continue;
      const tg = menuSceneGy104(c.x, c.z);
      const target = menuSceneOpen104(c.x, tg + 6.5, c.z, .2) || { x: c.x, y: tg + 6.5, z: c.z };
      const los = menuSceneLosHits104(eye.x, eye.y, eye.z, target.x, target.y, target.z);
      if (los.fg > 2) continue;
      const score = flat * 3 - trees * 2 - nearLot * 4 + (R >= 54 ? 2 : 0) - los.hits + (los.fg ? -20 : 10);
      if (score > bestScore) {
        bestScore = score;
        best = { eye, target };
      }
    }
  }
  if (best) return best;
  const gy = menuSceneGy104(c.x, c.z);
  const target = { x: c.x, y: gy + 3, z: c.z };
  return { eye: menuScenePickEye104(target, [{ x: c.x + 48, y: gy + 3.6, z: c.z - 20 }]), target };
}

function menuSceneBind104(def) {
  const d = def || {};
  let found;
  if (d.eye && d.target && typeof d.eye.x === 'number' && typeof d.target.x === 'number') {
    found = { eye: { x: d.eye.x, y: d.eye.y, z: d.eye.z }, target: { x: d.target.x, y: d.target.y, z: d.target.z } };
  } else {
    found = menuSceneResolve104(d.find || 'hearth', d);
  }
  const baked = !!(d.eye && typeof d.eye.x === 'number');
  const aim = baked ? found.target : (menuSceneOpen104(found.target.x, found.target.y, found.target.z, .2) || found.target);
  let eye = found.eye;
  if (!eye || cameraBlocked104(eye.x, eye.y, eye.z, .28)) {
    const lifted = eye ? { x: eye.x, y: eye.y + 1.5, z: eye.z } : null;
    if (lifted && !cameraBlocked104(lifted.x, lifted.y, lifted.z, .28)) eye = lifted;
  }
  return { eye: { x: eye.x, y: eye.y, z: eye.z }, target: { x: aim.x, y: aim.y, z: aim.z } };
}

function menuSceneEnsureData104() {
  if (typeof HH !== 'undefined' && HH.menuScenes94) return HH.menuScenes94;
  return MENU_SCENES_94;
}

function menuScenesList104() {
  return Object.keys(menuSceneEnsureData104());
}

function menuSceneCurrent104() {
  if (!MSC104.name) return null;
  const def = menuSceneEnsureData104()[MSC104.name];
  const eye = MSC104.eye, target = MSC104.target;
  let blocked = null;
  try { if (eye && typeof cameraBlocked104 === 'function') blocked = cameraBlocked104(eye.x, eye.y, eye.z, .28); } catch (_) {}
  return { name: MSC104.name, def: menuSceneCopy104(def), ready: MSC104.ready, live: !!MSC104.active, eye, target, blocked };
}

function menuSceneRegister104(name, def) {
  if (!name || !def || typeof def !== 'object') return false;
  const bag = menuSceneEnsureData104();
  const next = menuSceneCopy104(def) || {};
  bag[name] = Object.assign({}, bag[name] || {}, next);
  return true;
}

function menuSceneStop104() {
  try { if (MSC104.cycleTimer) clearTimeout(MSC104.cycleTimer); } catch (_) {}
  MSC104.cycleTimer = 0;
  MSC104.cycleMs = 0;
}

function menuSceneSaveWorld104() {
  if (MSC104.saved) return;
  const snap = {
    tod: typeof tod === 'number' ? tod : null,
    timeFrozen: typeof timeFrozen === 'boolean' ? timeFrozen : null,
    fovH: (typeof S !== 'undefined') ? S.fovH : null,
    camera63: (typeof S !== 'undefined') ? S.camera63 : null,
    viewmodel: (typeof S !== 'undefined') ? S.viewmodel : null,
    weatherFlag: (typeof S !== 'undefined') ? S.weather : null,
    wx: null,
    P: null
  };
  try {
    if (typeof WX !== 'undefined') snap.wx = { kind: WX.kind, next: WX.next, r: WX.r, s: WX.s, fog: WX.fog, rT: WX.rT, sT: WX.sT, fogT: WX.fogT };
  } catch (_) {}
  try {
    if (typeof P !== 'undefined') snap.P = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, pitch: P.pitch, flying: P.flying, vx: P.vx, vy: P.vy, vz: P.vz };
  } catch (_) {}
  MSC104.saved = snap;
}

function menuSceneApplyWx104(kind) {
  try {
    if (typeof S !== 'undefined') S.weather = true;
    if (typeof wxRoll === 'function') wxRoll(kind || 'clear');
    if (typeof WX !== 'undefined') WX.next = 1e9;
  } catch (_) {}
}

function menuSceneUnstage104() {
  try {
    for (const s of MSC104.staged) {
      const e = s.e;
      if (!e) continue;
      e.x = s.x; e.y = s.y; e.z = s.z; e.yaw = s.yaw;
      if (e.v && s.vcur !== undefined) e.v.cur = s.vcur;
      try { delete e._menu94; } catch (_) {}
    }
  } catch (_) {}
  MSC104.staged = [];
  try {
    if (typeof props !== 'undefined') {
      for (let i = props.length - 1; i >= 0; i--) {
        const p = props[i];
        if (p && (p._menu94 || p.menu94)) {
          try { if (typeof remProp === 'function') remProp(p); else props.splice(i, 1); } catch (_) { props.splice(i, 1); }
        }
      }
    }
  } catch (_) {}
  try {
    if (typeof ents !== 'undefined') {
      for (let i = ents.length - 1; i >= 0; i--) {
        const e = ents[i];
        if (e && e._menu94Spawn) {
          ents.splice(i, 1);
        }
      }
    }
  } catch (_) {}
  MSC104.spawned = [];
}

function menuSceneStage104(def) {
  menuSceneUnstage104();
  const hints = def && def.npcs;
  if (!hints || !hints.length) return;
  try {
    const people = (typeof ents !== 'undefined' ? ents : []).filter(e => e && e.v && !e.dead);
    let pi = 0;
    const fire = menuSceneFindFire104();
    const tree = menuSceneFindTree104();
    const c = menuSceneCentre104();
    for (const h of hints) {
      const n = h.count || 1;
      for (let i = 0; i < n; i++) {
        const e = people[pi++];
        if (!e) break;
        MSC104.staged.push({ e, x: e.x, y: e.y, z: e.z, yaw: e.yaw, vcur: e.v && e.v.cur });
        let x = h.x, z = h.z;
        if (x == null) {
          const a = (i / Math.max(1, n)) * 6.283 + .5;
          if (h.near === 'bonfire' && fire) {
            const fx = fire.cx != null ? fire.cx : fire.x, fz = fire.cz != null ? fire.cz : fire.z;
            x = fx + Math.cos(a) * 2.15; z = fz + Math.sin(a) * 2.15;
          } else if (h.near === 'bigtree' && tree) {
            x = tree.x + Math.cos(a) * 3.4; z = tree.z + Math.sin(a) * 3.4;
          } else if (h.near === 'street') {
            x = c.x + Math.cos(a) * 2.8; z = c.z + Math.sin(a) * 2.8;
          }
        }
        if (x != null && z != null) {
          e.x = x; e.z = z; e.y = menuSceneGy104(x, z) + 1;
          if (h.yaw != null) e.yaw = h.yaw;
          else if (h.near === 'bonfire' && fire) e.yaw = Math.atan2(-((fire.cx != null ? fire.cx : fire.x) - e.x), -((fire.cz != null ? fire.cz : fire.z) - e.z));
          else if (h.near === 'bigtree' && tree) e.yaw = Math.atan2(-(tree.x - e.x), -(tree.z - e.z));
          if (e.v) e.v.cur = h.busy || 'idle';
          e._menu94 = true;
        }
      }
    }
  } catch (_) {}
}

function menuScenePoseNow104(def, now) {
  const bound = menuSceneBind104(def);
  let eye = bound.eye, target = bound.target;
  if (MSC104.blendMs > 0 && MSC104.blendFrom) {
    const t = Math.min(1, (now - MSC104.blendT0) / MSC104.blendMs);
    const ease = t * t * (3 - 2 * t);
    eye = menuSceneLerp104(MSC104.blendFrom.eye, eye, ease);
    target = menuSceneLerp104(MSC104.blendFrom.target, target, ease);
    if (t >= 1) { MSC104.blendMs = 0; MSC104.blendFrom = null; }
    const p = cameraClearOrbit104(eye.x, eye.y, eye.z, target.x, target.y, target.z, .28);
    eye = p;
    return { eye, target, tod: menuSceneLerp104(MSC104.blendFrom && MSC104.blendFrom.tod, def.tod, ease), fov: menuSceneLerp104(MSC104.blendFrom && MSC104.blendFrom.fov, def.fov, ease) };
  }
  const path = def.path;
  if (path && MSC104.pathT0) {
    const period = path.period || 22;
    const u = ((now / 1000) - MSC104.pathT0) / period;
    if (path.type === 'push') {
      const k = .5 - .5 * Math.cos(u * 6.283);
      const amt = path.amount == null ? .16 : path.amount;
      eye = {
        x: eye.x + (target.x - eye.x) * amt * k,
        y: eye.y + (target.y - eye.y) * amt * k * .35 + Math.sin(u * 6.283) * (path.bob || 0),
        z: eye.z + (target.z - eye.z) * amt * k
      };
    } else {
      const ang = Math.sin(u * 6.283) * (path.yaw || .1);
      const bob = Math.sin(u * 6.283) * (path.bob || .1);
      const dx = eye.x - target.x, dz = eye.z - target.z;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      eye = { x: target.x + dx * ca - dz * sa, y: eye.y + bob, z: target.z + dx * sa + dz * ca };
    }
    if (cameraBlocked104(eye.x, eye.y, eye.z, .28)) {
      const lifted = { x: eye.x, y: eye.y + 1.5, z: eye.z };
      if (!cameraBlocked104(lifted.x, lifted.y, lifted.z, .28)) eye = lifted;
    }
  }
  return { eye, target, tod: def.tod, fov: def.fov };
}

function menuSceneDrive104(dt) {
  if (!demo94IsSandbox() || !DEMO94.live || !MSC104.active || !MSC104.name) return;
  const def = menuSceneEnsureData104()[MSC104.name];
  if (!def) return;
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  const pose = menuScenePoseNow104(def, now);
  MSC104.eye = pose.eye;
  MSC104.target = pose.target;
  try {
    if (typeof P !== 'undefined' && pose.eye) {
      const look = menuSceneLook104(pose.eye, pose.target);
      P.x = pose.eye.x;
      P.z = pose.eye.z;
      P.y = pose.eye.y - (P.eye || 1.6);
      P.yaw = look.yaw;
      P.pitch = look.pitch;
      P.vx = P.vy = P.vz = 0;
      P.flying = true;
    }
  } catch (_) {}
  try { if (pose.tod != null) tod = pose.tod; } catch (_) {}
  try { if (typeof timeFrozen !== 'undefined') timeFrozen = true; } catch (_) {}
  try { if (typeof S !== 'undefined') { if (pose.fov != null) S.fovH = pose.fov; S.camera63 = 'first'; S.viewmodel = false; } } catch (_) {}
  try { if (typeof WX !== 'undefined') { if (WX.kind !== (def.weather || 'clear')) menuSceneApplyWx104(def.weather || 'clear'); else WX.next = 1e9; } } catch (_) {}
  MSC104.framed = true;
}

function menuSceneSet104(name, opts) {
  if (!demo94IsSandbox()) return false;
  const bag = menuSceneEnsureData104();
  if (!bag[name]) return false;
  const blend = opts && (typeof opts.blend === 'number' ? opts.blend : (opts.blend && opts.blend.ms));
  const from = MSC104.name;
  const prevEye = MSC104.eye, prevTarget = MSC104.target;
  const prevDef = from && bag[from];
  menuSceneSaveWorld104();
  MSC104.active = true;
  MSC104.torn = false;
  MSC104.from = from;
  MSC104.name = name;
  MSC104.pathT0 = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) / 1000;
  if (blend && from && prevEye) {
    MSC104.blendMs = blend;
    MSC104.blendT0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    MSC104.blendFrom = { eye: prevEye, target: prevTarget || prevEye, tod: prevDef && prevDef.tod, fov: prevDef && prevDef.fov };
    MSC104.cut = false;
  } else {
    MSC104.blendMs = 0;
    MSC104.blendFrom = null;
    MSC104.cut = true;
    CAM104.x = CAM104.y = CAM104.z = null;
    CAM104.mode = '';
  }
  menuSceneStage104(bag[name]);
  menuSceneApplyWx104((bag[name] && bag[name].weather) || 'clear');
  menuSceneDrive104(0);
  if (from !== name) {
    try { HH.run('menu:sceneChange', { from: from || null, to: name }); } catch (_) {}
  }
  return true;
}

function menuSceneCycle104(intervalMs) {
  menuSceneStop104();
  if (!MSC104.active) {
    const names = menuScenesList104();
    if (names.length) menuSceneSet104(names[0], null);
  }
  MSC104.cycleMs = Math.max(400, intervalMs || 8000);
  const tick = function () {
    MSC104.cycleTimer = 0;
    if (!MSC104.active) return;
    const names = menuScenesList104();
    if (!names.length) return;
    const i = Math.max(0, names.indexOf(MSC104.name));
    menuSceneSet104(names[(i + 1) % names.length], { blend: Math.min(1800, MSC104.cycleMs * .25) });
    MSC104.cycleTimer = setTimeout(tick, MSC104.cycleMs);
  };
  MSC104.cycleTimer = setTimeout(tick, MSC104.cycleMs);
}

function menuSceneTeardown104(reason) {
  if (MSC104.torn && !MSC104.active && !MSC104.cycleTimer) return;
  menuSceneStop104();
  menuSceneUnstage104();
  const snap = MSC104.saved;
  try {
    if (snap) {
      if (snap.tod != null) tod = snap.tod;
      if (snap.timeFrozen != null) timeFrozen = snap.timeFrozen;
      if (typeof S !== 'undefined') {
        if (snap.fovH != null) S.fovH = snap.fovH;
        if (snap.camera63 != null) S.camera63 = snap.camera63;
        if (snap.viewmodel != null) S.viewmodel = snap.viewmodel;
        if ('weatherFlag' in snap) S.weather = snap.weatherFlag;
      }
      if (snap.wx && typeof WX !== 'undefined') {
        Object.assign(WX, snap.wx);
      }
      if (snap.P && typeof P !== 'undefined') {
        Object.assign(P, snap.P);
      }
    }
  } catch (_) {}
  MSC104.active = false;
  MSC104.ready = false;
  MSC104.framed = false;
  MSC104.eye = null;
  MSC104.target = null;
  MSC104.blendMs = 0;
  MSC104.blendFrom = null;
  MSC104.saved = null;
  MSC104.cut = false;
  MSC104.torn = true;
  CAM104.x = CAM104.y = CAM104.z = null;
  CAM104.mode = '';
  try { HH.run('menu:teardown', { reason: reason || 'teardown', name: MSC104.name }); } catch (_) {}
}

function menuSceneActivate104() {
  if (MSC104.active || MSC104.torn) return;
  try { if (typeof DEMO94 !== 'undefined' && DEMO94.realStart) return; } catch (_) {}
  menuSceneSaveWorld104();
  const names = menuScenesList104();
  const first = names.indexOf('hearth') >= 0 ? 'hearth' : names[0];
  if (first) menuSceneSet104(first, null);
}

function menuSceneShouldTear104() {
  try { if (typeof DEMO94 !== 'undefined' && DEMO94.realStart) return true; } catch (_) {}
  try { if (MSC104.active && typeof DEMO94 !== 'undefined' && !DEMO94.live && !DEMO94.boot) return true; } catch (_) {}
  return false;
}

function menuSceneInspect104() {
  const c = menuSceneCentre104();
  const fire = menuSceneFindFire104();
  const tree = menuSceneFindTree104();
  const houses = ((typeof VALE63 !== 'undefined' && VALE63.structures) || []).filter(h => h && !h.removed).map(h => ({ x: h.x, z: h.z, W: h.W, D: h.D, style: h.style81 || h.style }));
  const fires = [];
  try {
    if (typeof props !== 'undefined') {
      for (const p of props) {
        if (p && /fire|hearth|pit/i.test(p.tid || '')) fires.push({ tid: p.tid, x: p.cx != null ? p.cx : p.x, y: p.y, z: p.cz != null ? p.cz : p.z });
      }
    }
  } catch (_) {}
  const trees = [];
  try {
    if (typeof treeCanopies !== 'undefined') {
      for (const tr of treeCanopies) {
        if (!tr) continue;
        const sp = tr.sp || (typeof spOf === 'function' ? spOf(tr) : '');
        const d = Math.hypot(tr.x - c.x, tr.z - c.z);
        if (sp === 'dragonold' || sp === 'dragon' || tr.sacred81 || d < 40 && (tr.h || 0) >= 7) {
          trees.push({ x: tr.x, y: tr.y, z: tr.z, h: tr.h, sp, sacred: !!tr.sacred81, d: +d.toFixed(1) });
        }
      }
    }
  } catch (_) {}
  trees.sort((a, b) => (a.d || 0) - (b.d || 0));
  return {
    centre: c, gy: menuSceneGy104(c.x, c.z),
    fire: fire && { tid: fire.tid, x: fire.cx != null ? fire.cx : fire.x, y: fire.y, z: fire.cz != null ? fire.cz : fire.z },
    tree: tree && { x: tree.x, y: tree.y, z: tree.z, h: tree.h, sp: tree.sp, sacred: !!tree.sacred81 },
    fires, trees: trees.slice(0, 16), houses,
    current: menuSceneCurrent104()
  };
}

function menuSceneInstall104() {
  try {
    HH.menuScenes94 = MENU_SCENES_94;
    HH.menuScene94 = {
      list: menuScenesList104,
      set: menuSceneSet104,
      current: menuSceneCurrent104,
      register: menuSceneRegister104,
      cycle: menuSceneCycle104,
      stop: menuSceneStop104,
      teardown: menuSceneTeardown104,
      inspect: menuSceneInspect104
    };
  } catch (_) {}
  try {
    if (typeof window !== 'undefined' && window.HG) {
      window.HG.menuScenes94 = HH.menuScenes94;
      window.HG.menuScene94 = HH.menuScene94;
    }
  } catch (_) {}
  try {
    HH.on('render:before', function () {
      try {
        if (menuSceneShouldTear104()) { menuSceneTeardown104('start'); return; }
        if (typeof DEMO94 !== 'undefined' && DEMO94.live && !MSC104.torn) {
          if (!MSC104.active) menuSceneActivate104();
          if (MSC104.active) menuSceneDrive104();
        }
      } catch (_) {}
    }, { id: 'render@v104:menu-scene-drive', owner: 'sol', order: 10450, stage: null, direct: null });
  } catch (_) {}
  try {
    HH.on('render:after', function () {
      try {
        if (MSC104.active && MSC104.framed && !MSC104.ready) {
          MSC104.ready = true;
          HH.run('menu:sceneReady', { name: MSC104.name, def: menuSceneCopy104(menuSceneEnsureData104()[MSC104.name]) });
        }
      } catch (_) {}
    }, { id: 'render@v104:menu-scene-ready', owner: 'sol', order: 10450, stage: null, direct: null });
  } catch (_) {}
  try {
    HH.on('startGame:before', function () {
      try {
        if (typeof DEMO94 !== 'undefined' && DEMO94.starting) return;
        menuSceneTeardown104('startGame');
      } catch (_) {}
    }, { id: 'startGame@v104:menu-teardown', owner: 'sol', order: -10390, stage: null, direct: null });
  } catch (_) {}
  try {
    addEventListener('pagehide', function () { try { if (MSC104.active) menuSceneTeardown104('pagehide'); } catch (_) {} });
  } catch (_) {}
}

try { menuSceneInstall104(); } catch (_) {}


/* [SOL v104] window.HG is assigned mid-file, so later wraps never appear on that
   snapshot. Escape uses the live openPause binding; HG.openPause used to call the
   stale one (no later Fighting button / public-host hooks). Function members
   become getters that resolve the IIFE binding at access time. No new wrappers. */
try {
  if (typeof window !== 'undefined' && window.HG) {
    for (const k of Object.keys(window.HG)) {
      if (!/^[A-Za-z_$][\w$]*$/.test(k)) continue;
      const d = Object.getOwnPropertyDescriptor(window.HG, k);
      if (!d || typeof d.value !== 'function') continue;
      let live = null;
      try { live = eval(k); } catch (_) { live = null; }
      if (typeof live !== 'function') continue;
      Object.defineProperty(window.HG, k, {
        configurable: true,
        enumerable: true,
        get: eval('() => ' + k)
      });
    }
  }
} catch (_) {}


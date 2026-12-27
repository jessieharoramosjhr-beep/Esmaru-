/* River bathing: tracked scrub reference, body coverage and the clip's four controls.
   Xbox RT: scrub; left stick: move hands; B: finish bathing and dress again.
   How he washes (Jessie, 26 Dec 2026: "Fix his body model (s) to fit that photo realism"; 24 Dec: "their arms are always just, like, sticking up"): the hand goes to the half of him ACROSS from it, as
   everybody's does, so the elbow hangs; the other hand rests on his chest or belly and they change over in half a second. The take gives the way each wrist goes; touch() then lays the wrist 2 cm,
   the knuckles 1.7 and each fingertip .9 in front of the skin his body really has that day, bones being that deep in a hand. Turning of the wrist stays within what a wrist can do.
   Sources: docs/research/BODY-ANATOMY.md, E. */
const RIVER_BATH=(()=>{
  const api={active:false,preview:false,err:null,clean:false,target:[.5,.45],coverage:Array(6).fill(0),phase:0,keys:{},scrub:false,padScrub:false,holdLeave:0};
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bathOut={top:'bare',topC:14,sleeves:'short',bottom:'loin',botC:14,shoes:'bare',shoeC:0,head:'none',headC:14,belt:false,apron:false,cloak:false,accC:0};
  /* Mateo has linen breeches on under everything else, sewn on his own body (tools/wear/sets/mateo-linen.py, drawn by 055zzz7k). They are what is left on him here, and wherever else he takes the rest
     off. Until their files have come the linen painted on his skin shows, never a drawn block over it. Everybody else keeps the wrap. */
  const LINEN='mateo-linen',linenBody=dn=>{try{const e=dn?.castId==='pc.founder'&&typeof MATEO16!=='undefined'&&MATEO16.entry;return !!(e&&e.state===1&&e.O56&&MATEO16.on&&S.people16!==false&&typeof WEAR16!=='undefined');}catch(_){return false;}};
  const mine=()=>{try{return linenBody(playerDNA());}catch(_){return false;}};
  OUTFITS.bathRiver1={get n(){return mine()?'Linen breeches':'Bathing wrap';},pr:0,price:0,lvl:1,armor:0,get d(){return mine()?'Only the linen next to your skin: gathered on a cord at the waist, and again under the knee.':'Undressed for bathing.';}};
  let panel=null,reticle=null,savedOutfit='tunic',startHp=0,startYaw=0,lastFrame=0,bodyDNA=null,bodyKey='',circle=false,drag=null,generation=startGeneration105;
  function state(){const root=!CHARLAB.on?(CAMP70.riverBath1||={people:{}}):(api.local||={people:{}});return root.people[id71(P)]||=( {undressed:false,savedOutfit:law.outfit||'tunic'} );}
  function dnaFor(dn){const own=linenBody(dn),key=dn.uid+':'+dn._v+(own?':linen':'');if(bodyKey!==key){bodyKey=key;bodyDNA=Object.assign({},dn,{_v:(dn._v||0)+73100,out:Object.assign({},dn.out,{bathRiver1:own?Object.assign({},bathOut,{bottom:'none'}):bathOut})});if(own)bodyDNA.wear16=LINEN;}return bodyDNA;}
  function sample(t,lower=false){const c=PALE_BATH_DATA.clips[lower?'scrubLower':'scrubUpper'],time=((t%c.duration)+c.duration)%c.duration,p=time*c.fps,i=Math.min(c.frames.length-1,Math.floor(p)),a=c.frames[i],b=c.frames[Math.min(i+1,c.frames.length-1)],q={};let seam=cl((time-(c.duration-.45))/.45);seam=seam*seam*(3-2*seam);PALE_BATH_DATA.keys.forEach((k,j)=>q[k]=(a[j]+(b[j]-a[j])*(p-i))*(1-seam)+c.frames[0][j]*seam);return q;}
  // Two-link contact solve in chest space. The recorded upper arm supplies the
  // elbow pole; hidden wrists use a body-relative target, not guessed video depth.
  /* His own body (MATEO16): where its shoulder is, how long its arm is, and how far out its skin stands, measured on the skin itself and again whenever his body changes. Local to the hips. */
  const own={skin:null,z:new Float32Array(20*5),sh:[[0,0,0],[0,0,0]],ua:0,fa:0};
  function ownBody(D){const e=typeof MATEO16!=='undefined'&&MATEO16.entry;if(!e||!e.O56||!D.mateo16||!e.skin)return null;if(own.skin===e.skin)return own;
    own.skin=e.skin;own.z.fill(0);const f=new Float32Array(e.skin),O=e.J.origins,H=O[0];for(let i=0;i<e.n;i++){if(e.part[i]!==0)continue;const k=Math.floor((f[i*12+1]-H[1])/.03),c=Math.floor(Math.abs(f[i*12])/.04);if(k<0||k>19||c>4)continue;const z=f[i*12+2]-H[2];if(z<own.z[k*5+c])own.z[k*5+c]=z;}
    for(const s of [0,1])for(let a=0;a<3;a++)own.sh[s][a]=O[s?5:3][a]-H[a];const len=(a,b)=>Math.hypot(O[a][0]-O[b][0],O[a][1]-O[b][1],O[a][2]-O[b][2]);own.ua=len(3,4);own.fa=len(4,18)+len(18,19);return own;}
  /* how far in front of the hips his skin stands at this place */
  function skinAt(b,x,y){const c=cl(Math.abs(x)/.04-.5,0,4),k=cl(y/.03-.5,0,19),c0=Math.min(3,Math.floor(c)),k0=Math.min(18,Math.floor(k)),u=c-c0,w=k-k0,z=b.z,a=z[k0*5+c0]*(1-u)+z[k0*5+c0+1]*u,d=z[k0*5+5+c0]*(1-u)+z[k0*5+6+c0]*u;return a*(1-w)+d*w;}
  const POLE=[0,0,0];
  function contactArm(D,side,target,recorded){
    const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const me=ownBody(D),origin=me?me.sh[side<0?0:1]:[side*D.shX,D.torso-.035,0],v=target.map((x,i)=>x-origin[i]),n=norm(v),l1=me?me.ua:D.ua,l2=me?me.fa:D.fa,d=cl(Math.hypot(...v),Math.abs(l1-l2)+.01,l1+l2-.018),a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
    const [x,y,z]=recorded,cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z),pole=[(cy*sz-sy*sx*cz)*.3,-cx*cz*.3,(-sy*sz-cy*sx*cz)*.3];
    /* The elbow hangs, low and a little forward: an upper arm has weight, and nobody washes his chest with his elbows held out (Jessie, 24 Dec: "their arms are always just, like, sticking up").
       It swings out only as far as his own ribs ask for. The recorded take still moves it. */
    const rib=(D.waH||(D.shH||D.shX)*.72)+.03,deep=Math.max(.09,D.chD);let out=-.15,e,q;do{q=[pole[0]+side*out,pole[1]-1.1,pole[2]-.45];const pn=dot(q,n),p=norm(q.map((x,i)=>x-pn*n[i]));e=n.map((x,i)=>x*a+p[i]*h);out+=.15;}while(out<1.2&&side*(origin[0]+e[0])<rib&&Math.abs(origin[2]+e[2])<deep);
    const u=norm(e),f=norm(n.map((x,i)=>x*d-e[i])),bend=Math.acos(cl(dot(u,f),-1,1)),perp=norm(f.map((x,i)=>x-u[i]*Math.cos(bend))),Y=u.map(x=>-x),Z=perp.map(x=>-x),X=cross(Y,Z);
    /* The palm lies on him. The hand is built palm to the body's midline and thumb forward (055v): the forearm turns until the palm looks at his chest, and the wrist folds what is left. A chest falls away to the sides and to the collarbones, so the palm follows the slope under it. */
    const px=target[0]+f[0]*.07,py=target[1]+f[1]*.07,c=me?norm([(skinAt(me,px-.05,py)-skinAt(me,px+.05,py))*10,(skinAt(me,px,py-.05)-skinAt(me,px,py+.05))*10,1]):norm([-target[0]*1.6,0,1]),dd=dot(c,f),N=norm(c.map((x,i)=>x-dd*f[i])),Zf=Y.map((x,i)=>Math.cos(bend)*Z[i]-Math.sin(bend)*x);
    POLE[0]=q[0];POLE[1]=q[1];POLE[2]=q[2];   /* which way the elbow goes, for the last step */
    return {pitch:Math.asin(cl(-Z[1],-1,1)),yaw:Math.atan2(Z[0],Z[2]),roll:Math.atan2(X[1],Y[1]),bend,reach:d,twist:cl(Math.atan2(side*dot(N,Zf),-side*dot(N,X)),-1.3,1.3),fold:cl(Math.asin(cl(-dd,-1,1)),-.9,.9)};
  }
  const FLAT=[.02,.02],ROLL=[0,0],FOLD=[0,0],STILL=[0,0];
  /* The recorded take, as the way each hand goes over him: where the wrist was, from its shoulder, less the middle of the whole take. */
  const GO=new Float64Array(2),MID={},TARGET=[0,0,0],PALM=[[0,0,0],[0,0,0]],smooth=x=>x*x*(3-2*x);
  function wristIn(q,key,D){const a=q[key+'a'],y=q[key+'y'],z=q[key+'z'],f=q[key+'f'],u=-D.ua-D.fa*Math.cos(f),c=-D.fa*Math.sin(f),X=-u*Math.sin(z),Y=u*Math.cos(z),ca=Math.cos(a),sa=Math.sin(a);GO[0]=X*Math.cos(y)+(Y*sa+c*ca)*Math.sin(y);GO[1]=Y*ca-c*sa;}
  function stroke(q,key,D,low){const id=low?'low':'up';let m=MID[id];if(!m){m=MID[id]={l:[0,0],r:[0,0]};const c=PALE_BATH_DATA.clips[low?'scrubLower':'scrubUpper'],f={};for(const row of c.frames){PALE_BATH_DATA.keys.forEach((k,j)=>f[k]=row[j]);for(const s of ['l','r']){wristIn(f,s,D);m[s][0]+=GO[0]/c.frames.length;m[s][1]+=GO[1]/c.frames.length;}}}wristIn(q,key,D);GO[0]-=m[key][0];GO[1]-=m[key][1];}
  /* The last step, on the finished pose: the collarbones and the bent back carry the shoulders, so sums made before them leave a palm 3 to 8 cm off the skin. Here each wrist goes to its exact place on his own body
     (SUPPERMAT16.arm, made for the supper). Then the hand follows his skin as it curves away under it: the knuckles lie on the place the skin has there, and each finger bends until its own tip lies on him.
     A wrist gives 65 degrees at most; past that the heel of the hand does the washing. Nothing new is made while it runs. */
  const F3=()=>new Float64Array(3),HAND=[0,1].map(()=>({w:1,kn:0,ot:0,m:0,at:F3(),ko:F3(),mo:F3(),el:F3(),pn:F3()})),SPOT=[F3(),F3()],P1=F3(),N1=F3(),AT=F3(),INTO=F3(),DIR=F3(),HX=F3(),HZ=F3(),AX=F3(),AY=F3(),T1=F3(),WALK=F3(),M1=new Float32Array(16),M2=new Float32Array(16),M3=new Float32Array(16),BACK=1.13,FAN=[0,.05,.015,-.035,-.10],EX=[1,0,0],EY=[0,1,0];
  const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit3=a=>{const l=Math.hypot(a[0],a[1],a[2])||1e-9;a[0]/=l;a[1]/=l;a[2]/=l;return l;};
  const carry=(o,W,O,y,q,point)=>{ /* a place on the built body (or a direction there), taken along by the part of the back under it */
    const hi=y>O[12][1]?1:12,lo=y>O[12][1]?12:11,k=cl((y-O[lo][1])/Math.max(.02,O[hi][1]-O[lo][1]));for(let a=0;a<3;a++){let s=0;for(let n=0;n<2;n++){const b=n?hi:lo,m=W[b],C=O[b];s+=(n?k:1-k)*(m[a]*(q[0]-(point?C[0]:0))+m[4+a]*(q[1]-(point?C[1]:0))+m[8+a]*(q[2]-(point?C[2]:0))+(point?m[12+a]:0));}o[a]=s;}};
  /* his skin at x, y from the hips and `off` metres in front of it: P1 the place, N1 the way into him */
  function onSkin(me,H,x,y,off){const nx=(skinAt(me,x-.05,y)-skinAt(me,x+.05,y))*10,ny=(skinAt(me,x,y-.05)-skinAt(me,x,y+.05))*10,nl=Math.hypot(nx,ny,1);N1[0]=nx/nl;N1[1]=ny/nl;N1[2]=1/nl;P1[0]=H[0]+x-N1[0]*off;P1[1]=H[1]+y-N1[1]*off;P1[2]=H[2]+skinAt(me,x,y)-N1[2]*off;}
  /* so far along the skin, not through the air */
  function along(me,x,y,dx,dy,far){const s=far/3;for(let n=0;n<3;n++){const c=s/Math.hypot(s,skinAt(me,x+dx*s,y+dy*s)-skinAt(me,x,y));x+=dx*s*c;y+=dy*s*c;}WALK[0]=x;WALK[1]=y;}
  function touch(L,W,base,D){const me=ownBody(D);if(!me)return;try{const O=MATEO16.entry.O56,H=O[0],sc=Math.hypot(base[4],base[5],base[6])||1;for(let i=0;i<2;i++){const t=SPOT[i],h=HAND[i],x=t[0],y=t[1],lift=t[2],ba=i?5:3,b0=i?41:26,g=i?-1:1;
      onSkin(me,H,x,y,.021+lift);carry(AT,W,O,P1[1],P1,true);for(let a=0;a<3;a++)h.at[a]=((AT[0]-base[12])*base[a*4]+(AT[1]-base[13])*base[a*4+1]+(AT[2]-base[14])*base[a*4+2])/(sc*sc);
      carry(INTO,W,O,P1[1],N1);unit3(INTO);for(let a=0;a<3;a++)h.pn[a]=(INTO[0]*base[a*4]+INTO[1]*base[a*4+1]+INTO[2]*base[a*4+2])/sc;
      SUPPERMAT16.arm(L,W,base,h,ba);hMul(M1,W[i?17:16],L[ba]);hMul(M2,M1,L[ba+1]);hMul(M3,M2,L[i?20:18]);const m=L[i?21:19],mid=L[b0+6];for(let a=0;a<3;a++)AT[a]=M3[a]*m[12]+M3[4+a]*m[13]+M3[8+a]*m[14]+M3[12+a];
      /* the way the forearm goes, over his skin; the knuckles lie on it */
      carry(AX,W,O,P1[1],EX);carry(AY,W,O,P1[1],EY);const fx=-M3[4]/sc,fy=-M3[5]/sc,fz=-M3[6]/sc;let dx=fx*AX[0]+fy*AX[1]+fz*AX[2],dy=fx*AY[0]+fy*AY[1]+fz*AY[2];const dl=Math.hypot(dx,dy)||1e-6;dx/=dl;dy/=dl;
      along(me,x,y,dx,dy,Math.hypot(mid[12],mid[13],mid[14]));const kx=WALK[0],ky=WALK[1];onSkin(me,H,kx,ky,.017+lift);carry(DIR,W,O,P1[1],P1,true);for(let a=0;a<3;a++)DIR[a]-=AT[a];unit3(DIR);
      {const c=cl(DIR[0]*fx+DIR[1]*fy+DIR[2]*fz,-1,1),way=Math.acos(c);if(way>BACK){const s=Math.sin(way),p=Math.sin(way-BACK)/s,q=Math.sin(BACK)/s;DIR[0]=fx*p+DIR[0]*q;DIR[1]=fy*p+DIR[1]*q;DIR[2]=fz*p+DIR[2]*q;unit3(DIR);}}
      onSkin(me,H,(x+kx)/2,(y+ky)/2,0);carry(INTO,W,O,P1[1],N1);{const s=dot3(INTO,DIR);for(let a=0;a<3;a++)INTO[a]-=DIR[a]*s;unit3(INTO);}
      for(let a=0;a<3;a++)HX[a]=INTO[a]*g;HZ[0]=-(HX[1]*DIR[2]-HX[2]*DIR[1]);HZ[1]=-(HX[2]*DIR[0]-HX[0]*DIR[2]);HZ[2]=-(HX[0]*DIR[1]-HX[1]*DIR[0]);
      for(let a=0;a<3;a++){const p=M3[a*4]/sc,q=M3[a*4+1]/sc,w=M3[a*4+2]/sc;m[a]=p*HX[0]+q*HX[1]+w*HX[2];m[4+a]=-(p*DIR[0]+q*DIR[1]+w*DIR[2]);m[8+a]=p*HZ[0]+q*HZ[1]+w*HZ[2];}
      /* the fingers, each to the skin under its own tip */
      const lat=HZ[0]*(AY[0]*dx-AX[0]*dy)+HZ[1]*(AY[1]*dx-AX[1]*dy)+HZ[2]*(AY[2]*dx-AX[2]*dy)<0?-1:1;
      for(let f=1;f<5;f++){const n=b0+f*3,k=L[n],j=L[n+1],e=L[n+2],l1=Math.hypot(j[12],j[13],j[14]),l2=Math.hypot(e[12],e[13],e[14]),jx=k[12],jy=k[13],jz=k[14];for(let a=0;a<3;a++)T1[a]=AT[a]+sc*(HX[a]*jx-DIR[a]*jy+HZ[a]*jz);
        along(me,kx-dy*jz*lat,ky+dx*jz*lat,dx,dy,l1+l2);onSkin(me,H,WALK[0],WALK[1],.009+lift);carry(AX,W,O,P1[1],P1,true);for(let a=0;a<3;a++)AX[a]-=T1[a];
        const b=Math.atan2(dot3(AX,INTO),dot3(AX,DIR)),curl=.14+.04*f;hTRS(k,jx,jy,jz,FAN[f],0,g*cl(b-curl*l2/(l1+l2),-.35,1.2));hTRS(j,j[12],j[13],j[14],0,0,g*curl);hTRS(e,e[12],e[13],e[14],0,0,g*.10);}}
    }catch(e){api.err=api.err||String(e&&e.stack||e).slice(0,400);}}
  function canStart(){const surface=sw119Surface(P.x,P.y+.5,P.z);return running&&!IN.on&&!bmOn&&!P.riding&&!P.headWater&&P.hp>0&&!BODY63.carry&&!BODY63.phase&&!CB.grap&&!CB.swing&&(P.inWater||surface!=null&&surface>P.y+.08);}
  function removeUI(){panel?.remove();reticle?.remove();panel=reticle=null;document.body.classList.remove('riverBath');}
  function end(dress=true){if(!api.active)return false;api.active=false;api.scrub=api.padScrub=false;api.keys={};api.holdLeave=0;circle=false;drag=null;
    if(!api.preview){state().undressed=false;law.outfit=savedOutfit;releaseHeldInput();CB.swing=null;P.vx=P.vz=0;setHud(true);}
    removeUI();return true;}
  function complete(){if(api.clean)return;api.clean=true;state().wetAt=now71();api.finishing=true;try{wash0(P,'water');}finally{api.finishing=false;}toast('riverBathClean','The dirt, blood and remains are washed away.',3500);}
  function begin(preview=false){if(api.active||!preview&&!canStart())return false;const heading=preview?P.yaw:pickYaw();if(heading==null){toast('riverBathRoom','Find a more open stretch of water to bathe.',3000);return false;}generation=startGeneration105;api.active=true;api.preview=preview;api.clean=false;api.target=[.5,.45];api.coverage=Array(6).fill(0);api.phase=0;api.scrub=api.padScrub=api.padCircle=false;api.keys={};api.holdLeave=0;circle=false;lastFrame=performance.now();startHp=P.hp;startYaw=heading;if(!preview){P.yaw=heading;const turn=nat95State(playerDNA().uid);turn.bodyYaw=turn.headYaw=heading;turn.bodyW=0;}
    savedOutfit=law.outfit==='bathRiver1'?state().savedOutfit:(law.outfit||'tunic');state().savedOutfit=savedOutfit;state().undressed=true;state().wetAt=now71();if(!preview){law.outfit='bathRiver1';releaseHeldInput();ACT.cur&&stopAct(false);CB.swing=null;P.vx=P.vz=0;setHud(false);if(document.pointerLockElement)document.exitPointerLock();}
    api.contact=api.target.slice();api.lowerMix=0;api.motion=0;api.handMix=api.onLeft=null;api.isLow=false;
    if(preview){CHARLAB.subject='0';CHARLAB.view='upper';if(CHARLAB.people[0])CHARLAB.people[0].yaw=Math.PI;}
    ui();return true;}
  function scrubStep(dt,held,dx=0,dy=0){if(!api.active)return;api.target[0]=cl(api.target[0]+dx*dt*.65,.04,.96);api.target[1]=cl(api.target[1]+dy*dt*.65,.04,.96);
    const ease=1-Math.exp(-dt*9);api.motion+=(Number(!!held)-api.motion)*ease;api.phase+=dt*api.motion;api.contact||=api.target.slice();api.contact=api.contact.map((x,i)=>x+(api.target[i]-x)*ease);const to=(x,on)=>{const w=on?1:0;return Math.abs(w-x)<dt*2?w:x+Math.sign(w-x)*dt*2;};if(api.handMix==null)api.handMix=api.contact[0]<.5?0:1;
    /* which hand washes and where the other lies change over in half a second, and only well past the middle, or they would flutter there */
    api.onLeft=api.contact[0]<.46?false:api.contact[0]>.54?true:api.onLeft??api.handMix>.5;api.isLow=api.contact[1]>.62?true:api.contact[1]<.5?false:!!api.isLow;api.handMix=to(api.handMix,api.onLeft);api.lowerMix=to(api.lowerMix,api.isLow);
    if(held){const col=api.target[0]<.5?0:1,row=Math.min(2,Math.floor(api.target[1]*3)),i=row*2+col;api.coverage[i]=cl(api.coverage[i]+dt*.42);if(api.coverage.every(x=>x>=.9))complete();}
  }
  function circleInput(down,dt){if(down){api.holdLeave+=dt;if(api.holdLeave>=.7){end(true);return;}}else if(circle){end(true);return;}circle=down;}
  function padInput(g,dt){if(!api.active)return;api.padScrub=!!g?.buttons?.[7]&&(g.buttons[7].pressed||g.buttons[7].value>.2);api.padX=Math.abs(g?.axes?.[0]||0)>.12?g.axes[0]:0;api.padY=Math.abs(g?.axes?.[1]||0)>.12?g.axes[1]:0;
    const menu=!!g?.buttons?.[9]?.pressed;if(menu&&!api.prevMenu&&!api.preview&&typeof openPause==='function'){api.waitNeutral=true;api.padScrub=false;openPause();}api.prevMenu=menu;
    if(api.waitNeutral){if(g?.buttons?.some(b=>b.pressed||b.value>.2)){api.padScrub=false;return;}api.waitNeutral=false;}
    api.padCircle=!!(g?.buttons?.[1]?.pressed||g?.buttons?.[1]?.value>.5);if(g){circleInput(api.padCircle,dt);PAD.prev=g.buttons.map(b=>b.pressed||b.value>.5);}}
  const pad=padTick;padTick=function(dt){if(api.active&&(api.preview||!inMenu)){const g=padGet();if(g)PAD.prev=g.buttons.map(b=>b.pressed||b.value>.5);return;}return pad.apply(this,arguments);};
  const player=updatePlayer;updatePlayer=function(dt){if(api.active&&!api.preview){P.vx=P.vy=P.vz=0;P.yaw=startYaw;P.sprint=false;P.inWater=waterAt(P.x,P.y+.35,P.z);P.headWater=waterAt(P.x,P.y+P.eye,P.z);return;}return player.apply(this,arguments);};
  const combat=combatTick;combatTick=function(){if(api.active&&!api.preview){CB.swing=null;CB.aim=null;CB.block=false;return;}return combat.apply(this,arguments);};
  function bathCamera(y=startYaw,at=P){const H=bodyDims(playerDNA(),FAM.age).H*HSC,E=[at.x+Math.sin(y)*H*.95,at.y+H*.92,at.z+Math.cos(y)*H*.95],T=[at.x,at.y+H*.67,at.z];
    for(const point of [[at.x,at.z],[E[0],E[2]]]){const surface=sw119Surface(point[0],at.y+.35,point[1]);if(surface!=null)E[1]=Math.max(E[1],surface+.22);}
    const dx=T[0]-E[0],dy=T[1]-E[1],dz=T[2]-E[2];return{x:E[0],y:E[1],z:E[2],yaw:Math.atan2(-dx,-dz),pitch:Math.asin(dy/Math.hypot(dx,dy,dz))};}
  function pickYaw(at=P){for(const turn of [0,.5,-.5,1,-1,1.6,-1.6,Math.PI]){const yaw=P.yaw+turn,c=bathCamera(yaw,at),H=bodyDims(playerDNA(),FAM.age).H*HSC;let clear=true;for(let t=.2;t<=1;t+=.1)if(cameraBlocked63(at.x+(c.x-at.x)*t,at.y+H*.7+(c.y-at.y-H*.7)*t,at.z+(c.z-at.z)*t)){clear=false;break;}if(clear)return yaw;}return null;}
  const camera=cinematicFrame69;cinematicFrame69=function(){return api.active&&!api.preview?bathCamera():camera.apply(this,arguments);};
  const fov=camFovY;camFovY=function(asp){return api.active&&!api.preview?(asp<1?50:40)*Math.PI/180:fov.apply(this,arguments);};
  const vm=drawViewModel;drawViewModel=function(){if(api.active)return;return vm.apply(this,arguments);};
  const wash0=hyg107Wash;hyg107Wash=function(e,way){if((!e||e===P)&&way==='water'&&!api.finishing){return begin(false);}return wash0.apply(this,arguments);};
  // Legacy context actions must enter this scene before their timed wash can run.
  const action=startAct;startAct=function(a){if(/^Washing in the (river|sea)/i.test(a?.name||'')&&!api.finishing)return begin(false);return action.apply(this,arguments);};
  const washScene=wash108;wash108=function(way,how){if(way==='water'&&!api.finishing)return begin(false);return washScene.apply(this,arguments);};
  HH.on('actionsFor:filter',a=>{if(!canStart())return a;let found=false;for(const o of a)if(/^Wash in the (river|sea)|^Wash$/.test(o.n)){o.n='Bathe in the river';o.fn=()=>begin();found=true;}if(!found)a.push({n:'Bathe in the river',ic:'',fn:()=>begin()});return a;},{id:'actionsFor@riverBath',owner:'codex',order:220001});
  HH.on('poseBones:pose',(A,D,dn,o)=>{if(!o?.riverBath)return;const q=sample(api.phase),lower=sample(api.phase,true);for(const k of PALE_BATH_DATA.keys)q[k]+=(lower[k]-q[k])*(api.lowerMix||0);const [u,v]=api.contact||api.target,wave=Math.sin(api.phase*5.5),active=api.motion;
    A.m=0;A.legs=[.03,-.08,-.03,-.08];A.P0[0]=D.legLen;A.P0[1]=A.P0[2]=0;A.P0[3]=q.roll*.12;A.T1[0]=q.lean*.35;A.T1[1]=(u-.5)*.12;A.T1[2]=q.roll*.4;A.H1[0]=.10+v*.12;A.H1[1]=(u-.5)*.2;
    // Recorded body motion is the base. Controller offsets move its hand contact over the torso.
    A.la=cl(q.la+( .5-v)*.8,-.1,1.65);A.ra=cl(q.ra+(.5-v)*.8,-.1,1.65);
    A.lf=cl(q.lf+(.5-v)*.25+(active*wave*.04),.4,2.4);A.rf=cl(q.rf+(.5-v)*.25-(active*wave*.04),.4,2.4);
    A.lz=q.lz*.8+(u-.5)*.3;A.rz=q.rz*.8+(u-.5)*.3;o._ly=q.ly*.8+(u-.5)*.25;o._ry=q.ry*.8+(u-.5)*.25;o.handRest98='soft';
    /* One hand washes: its palm goes where the player asks, on the half of him across from it, so the elbow hangs in front of his ribs and is not held out (before, each hand washed its own side and
       the elbows stood away from him like wings). The other lies on his belly, and on his chest while the belly is washed. They change over by lifting, never through each other. */
    const me=ownBody(D),top=me?me.sh[0][1]+.02:D.torso,SW=me?me.sh[1][0]:D.shX,turn=smooth(api.handMix==null?Number(u>=.5):api.handMix),low=smooth(api.lowerMix||0),round=Math.cos(api.phase*5.5);
    for(let i=0;i<2;i++){const side=i?1:-1,key=i?'r':'l',w=i?1-turn:turn;stroke(q,key,D,low>.5);
      const restX=-side*(.05+.015*low),restY=top-.315+.205*low,swing=active*(.10+.16*w);PALM[i][0]=restX+((u-.5)*D.shH*.85-restX)*w+cl(GO[0],-.2,.2)*swing+round*.010*active*w;PALM[i][1]=restY+(top-.08-v*.27-restY)*w+cl(GO[1],-.2,.2)*swing+wave*.012*active*w;
      /* on the way to its other place a hand leaves the skin; the one that takes over passes in front */
      PALM[i][2]=((api.onLeft==null?u>=.5:api.onLeft)===!i?.10:.015)*4*w*(1-w)+.09*4*low*(1-low)*(1-w);}
    {const i=turn>.5?0:1,r=PALM[1-i],k=PALM[i],apart=Math.abs(2*turn-1);r[1]+=(low<.5?Math.min(0,k[1]-.115-r[1]):Math.max(0,k[1]+.115-r[1]))*apart*Math.abs(2*low-1);}   /* and there is room for both */
    for(let i=0;i<2;i++){const side=i?1:-1,key=i?'r':'l',target=TARGET,px=PALM[i][0],py=PALM[i][1],lift=PALM[i][2];
      /* the wrist: a hand's breadth back from the palm, towards the hanging elbow */
      const ex=side*(SW+.02)-px,ey=top-.255-py,el=Math.hypot(ex,ey)||1;target[0]=px+ex/el*.085;target[1]=py+ey/el*.085;
      target[2]=me?skinAt(me,target[0],target[1])-.024-lift:-Math.max(.09,D.chD)-.035-lift;   /* the middle of his wrist, on his own skin */
      const s=contactArm(D,side,target,[q[key+'a'],q[key+'y'],q[key+'z']]);A[key+'a']=s.pitch;A[key+'f']=s.bend;A[key+'z']=s.roll-(D.mbS?side*HMB.ab:0);o['_'+key+'y']=s.yaw;
      ROLL[i]=s.twist-(A[key+'z']*.45-side*.12);FOLD[i]=s.fold;SPOT[i][0]=target[0];SPOT[i][1]=target[1];SPOT[i][2]=lift;for(let a=0;a<3;a++)HAND[i].el[a]=POLE[a];
    }
    const exact=ownBody(D)&&typeof SUPPERMAT16!=='undefined'&&SUPPERMAT16.arm;o.paleCaptureWrists=FLAT;o.roll16=ROLL;o.wrist16=exact?STILL:FOLD;o.handL16=o.handR16='flat';if(exact)A.reach16=touch;
  },{id:'poseBones:pose@riverBath',owner:'codex',order:1300});
  const draw=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L){const preview=api.active&&api.preview&&CHARLAB.people.some(p=>p.dn===dn),player=dn?.uid===playerDNA().uid;
    if(preview){yaw=Math.PI;const turn=nat95State(dn.uid);turn.bodyYaw=turn.headYaw=yaw;turn.bodyW=0;}
    if(player&&!api.active&&state().undressed&&law.outfit!=='bathRiver1')state().undressed=false;
    if(preview||player&&(api.active||state().undressed)){dn=dnaFor(dn);ok='bathRiver1';if(dn.wear16===LINEN)eff=dn.out.bathRiver1;o=Object.assign({},o,{riverBath:api.active,face:Object.assign({},o?.face,{smile:.05})});}
    return draw.call(this,dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L);};
  const uniforms=faceUniforms;faceUniforms=function(pr,dn,age,o){const r=uniforms.apply(this,arguments);if(pr?.u?.uBathWet){const own=dn?.uid===playerDNA().uid,wet=o?.riverBath?1:own&&state().wetAt!=null?cl(1-(now71()-state().wetAt)/1.5):0;gl.uniform1f(pr.u.uBathWet,wet);}return r;};
  const props0=drawProps;drawProps=function(){const r=props0.apply(this,arguments);if(api.active&&!api.preview&&HU.frame){const res=HU.res,detail=HU.singleActorDetail;try{HU.res=1.35;HU.singleActorDetail=1.35;drawHumanMesh(playerDNA(),FAM.age,'bathRiver1',null,P.x,P.y,P.z,startYaw,0,0,performance.now()/1000,{riverBath:true},rideL(1));
      if((api.scrub||api.padScrub)&&!S.reduce&&Math.random()<.12)burstCol(P.x-Math.sin(startYaw)*.25,P.y+1.15,P.z-Math.cos(startYaw)*.25,[.8,.9,.95],1,.2);
    }catch(e){api.err=String(e.stack||e);}finally{HU.res=res;HU.singleActorDetail=detail;restoreProgE();}}return r;};
  /* what the linen has drunk runs down and falls from the gathers under his knees, less and less as it dries */
  const DROP=Array.from({length:8},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,c:[.72,.78,.80],s:.012}));let drip=0;api.drops=0;HH.on('tick:after',dt=>{if(!running||paused||inMenu||S.reduce||!state().undressed||P.inWater||P.headWater||!mine())return;const w=MATEO16.water?MATEO16.water.wet:0;if(w<.35)return;if((drip-=dt*w*w)>0)return;drip=.10+Math.random()*.35;
    const s=Math.random()<.5?-1:1,a=P.yaw,r=.10+Math.random()*.05,f=(Math.random()-.5)*.12;for(const p of DROP)if(p.life<=0){p.x=P.x+Math.cos(a)*s*r-Math.sin(a)*f;p.y=P.y+.40;p.z=P.z-Math.sin(a)*s*r-Math.cos(a)*f;p.vx=p.vy=p.vz=0;p.life=.26;parts.push(p);api.drops++;break;}},{id:'tick@riverBath-drip',owner:'claudeB',order:220010});
  const arm=vmArm;vmArm=function(h,side,el,skin,sleeve,cuff,vb){if(state().undressed){sleeve=skin;cuff=skin;}return arm.call(this,h,side,el,skin,sleeve,cuff,vb);};
  function ui(){removeUI();document.body.classList.add('riverBath');const style=document.createElement('style');style.textContent='.riverBath > :not(canvas):not(.riverBathControls):not(.riverBathTarget):not(style):not(script):not(#screen){visibility:hidden!important}.riverBathControls{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));z-index:100000;color:white;display:grid;gap:7px;text-align:right;font:700 18px Impact,Arial,sans-serif;text-shadow:1px 1px 2px #000,-1px -1px 2px #000}.riverBathControls button{font:inherit;text-transform:uppercase;text-align:right;background:none;color:white;border:0;padding:5px 0;touch-action:none;cursor:pointer}.riverBathControls i{font:700 14px Arial;display:inline-grid;place-items:center;width:30px;height:30px;border:2px solid white;border-radius:50%;margin-left:8px;background:#5555;box-shadow:0 0 0 2px #000}.riverBathControls small{font:12px Arial;color:#eee}.riverBathTarget{position:fixed;width:17px;height:17px;border:2px solid #ffffffb0;border-radius:50%;z-index:99998;pointer-events:none;box-shadow:0 0 5px #000}';
    panel=document.createElement('div');panel.className='riverBathControls';panel.append(style);const status=document.createElement('small');status.id='riverBathStatus';status.textContent='Move your hands over every area';panel.append(status);
    const make=(label,glyph)=>{const b=document.createElement('button');b.innerHTML=label+' <i>'+glyph+'</i>';panel.append(b);return b;};
    const scrub=make('Scrub','RT');scrub.title='Hold Xbox RT, Space, or this button';scrub.onpointerdown=e=>{e.preventDefault();scrub.setPointerCapture(e.pointerId);api.scrub=true;};scrub.onpointerup=scrub.onpointercancel=()=>api.scrub=false;
    const move=make('Move hands','LS');move.title='Left stick, WASD, or drag this control';move.onpointerdown=e=>{e.preventDefault();move.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,target:api.target.slice()};};move.onpointermove=e=>{if(drag)api.target=[cl(drag.target[0]+(e.clientX-drag.x)/120,.04,.96),cl(drag.target[1]+(e.clientY-drag.y)/120,.04,.96)];};move.onpointerup=move.onpointercancel=()=>drag=null;
    const dress=make('Leave and dress','B');dress.title='Hold Xbox B or Q; tap this button to dress and leave';dress.onpointerdown=e=>{e.preventDefault();end(true);};
    const leave=make('Finish bathing','B');leave.title='Tap Xbox B or Q to dress and leave';leave.onpointerdown=e=>{e.preventDefault();end(false);};document.body.append(panel);
    reticle=document.createElement('div');reticle.className='riverBathTarget';document.body.append(reticle);
  }
  addEventListener('keydown',e=>{if(!api.active||!['KeyW','KeyA','KeyS','KeyD','Space','KeyQ','Escape'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();api.keys[e.code]=true;},true);
  addEventListener('keyup',e=>{if(!api.active||!['KeyW','KeyA','KeyS','KeyD','Space','KeyQ','Escape'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();api.keys[e.code]=false;if(e.code==='Escape')end(false);},true);
  addEventListener('mousedown',e=>{if(api.active){e.preventDefault();e.stopImmediatePropagation();}},true);
  function frame(now){try{if(api.active){const pause=!api.preview&&(paused||inMenu);if(panel)panel.style.visibility=pause?'hidden':'';if(reticle)reticle.style.visibility=pause?'hidden':'';const dt=Math.min(.25,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
    if(generation!==startGeneration105){api.active=false;removeUI();generation=startGeneration105;}else if(!api.preview&&(P.hp<startHp||P.hp<=0||IN.on||bmOn)){end(false);}else if(api.preview||!paused&&!inMenu){
      padInput(padGet(),dt);if(!api.active){requestAnimationFrame(frame);return;}
      const x=(api.keys.KeyD?1:0)-(api.keys.KeyA?1:0)+(api.padX||0),y=(api.keys.KeyS?1:0)-(api.keys.KeyW?1:0)+(api.padY||0);scrubStep(dt,api.scrub||api.padScrub||api.keys.Space,x,y);if(api.keys.KeyQ)circleInput(true,dt);else if(circle&&!api.padCircle)circleInput(false,dt);
      const s=document.getElementById('riverBathStatus');if(s)s.textContent=api.clean?'Clean':Math.round(api.coverage.reduce((a,b)=>a+b,0)/6*100)+'% washed';if(reticle){reticle.style.left=(42+api.target[0]*16)+'%';reticle.style.top=(24+api.target[1]*35)+'%';}
    }}}
    catch(e){api.err=String(e.stack||e);}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  HH.on('extSave:filter',d=>{d.riverBath1=copy69(CAMP70.riverBath1||{people:{}});return d;},{id:'extSave@riverBath',owner:'codex',order:220001});
  HH.on('extLoad:filter',(r,d)=>{api.active=false;api.scrub=api.padScrub=false;api.keys={};removeUI();CAMP70.riverBath1=d?.riverBath1||{people:{}};if(law.outfit==='bathRiver1')law.outfit=state().savedOutfit||'tunic';state().undressed=false;bodyKey='';return r;},{id:'extLoad@riverBath',owner:'codex',order:220001});
  if(new URLSearchParams(location.search).has('bath')&&CHARLAB.on){const wait=()=>{if(CHARLAB.ready)begin(true);else setTimeout(wait,100);};setTimeout(wait,100);}
  Object.assign(api,{begin,end,canStart,sample,contactArm,bathCamera,pickYaw,scrubStep,circleInput,padInput,state,complete});if(window.__HH_TEST||CHARLAB.on)window.__riverBath=api;return api;
})();

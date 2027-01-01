/* ===================== PHYSICS ===================== */
function solidAt(x,y,z){if(y<0)return true;if(y>=SY)return false;if(x<0||x>=SX||z<0||z>=SZ)return true;const i=IDX(x,y,z);if(psolid[i])return true;const b=world[i];return b?B[b].solid:false}
function coll(x,y,z,hw,h){const x0=Math.floor(x-hw),x1=Math.floor(x+hw),y0=Math.floor(y),y1=Math.floor(y+h),z0=Math.floor(z-hw),z1=Math.floor(z+hw);
  for(let yy=y0;yy<=y1;yy++)for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++)if(solidAt(xx,yy,zz))return true;return false}
/* BEGIN [TRAVERSAL v111] shared surface collision · codex
   The visible terrain is a triangle mesh, not a staircase. Only its natural
   soil is replaced here; walls, props, trunks, caves and interior floors stay solid. */
const WALK111={version:1,world:null,heights:null,road:null,seed:null,patches:new Map(),slope:1.5,skin:.0001,kerb:.5/* a foot goes up on an edge this low without a thought (a full block is climbed, as before) */};
function terrainPatch111(x,z){
  if(typeof natCol!=='function'||!natCol(x,z))return null;
  const i=x+z*SX,gy=terrainHeights[i],cell=IDX(x,gy,z);
  if(psolid[cell]||WSOL[cell]||(typeof skinCells!=='undefined'&&skinCells&&skinCells.has(cell)))return null;
  const road=typeof RF!=='undefined'?RF.y:null;
  if(WALK111.world!==worldVer||WALK111.heights!==terrainHeights||WALK111.road!==road||WALK111.seed!==SEED){
    WALK111.patches.clear();WALK111.world=worldVer;WALK111.heights=terrainHeights;WALK111.road=road;WALK111.seed=SEED;
  }
  let patch=WALK111.patches.get(i);if(patch&&patch.gy===gy)return patch;
  if(WALK111.patches.size>4096)WALK111.patches.clear();
  patch={gy,a:naturalCornerY(x,z,gy+1),b:naturalCornerY(x+1,z,gy+1),c:naturalCornerY(x,z+1,gy+1),d:naturalCornerY(x+1,z+1,gy+1)};
  WALK111.patches.set(i,patch);return patch;
}
function terrainPoint111(x,z){
  const ix=Math.floor(x),iz=Math.floor(z),p=terrainPatch111(ix,iz);if(!p)return null;
  const u=x-ix,v=z-iz,y=u+v<=1?p.a+(p.b-p.a)*u+(p.c-p.a)*v:p.d+(p.c-p.d)*(1-u)+(p.b-p.d)*(1-v);
  return WALK111.fine?WALK111.fine(ix,iz,x,z,y):y;/* on carved rock the ground is finer than a metre: 055zzzzzs1 */
}
function terrainSupport111(x,z,hw){
  // Maxima of the clipped triangles occur at rectangle corners or their diagonal intersections.
  const x0=x-hw,x1=x+hw,z0=z-hw,z1=z+hw;let top=null;
  for(let iz=Math.floor(z0);iz<=Math.floor(z1);iz++)for(let ix=Math.floor(x0);ix<=Math.floor(x1);ix++){
    const p=terrainPatch111(ix,iz);if(!p)continue;
    const u0=Math.max(0,x0-ix),u1=Math.min(1,x1-ix),v0=Math.max(0,z0-iz),v1=Math.min(1,z1-iz);
    const F=WALK111.fine,rock=F&&WALK111.rock(ix,iz),sample=(u,v)=>{let y=u+v<=1?p.a+(p.b-p.a)*u+(p.c-p.a)*v:p.d+(p.c-p.d)*(1-u)+(p.b-p.d)*(1-v);if(rock)y=F(ix,iz,ix+u,iz+v,y);top=top===null?y:Math.max(top,y)};
    sample(u0,v0);sample(u0,v1);sample(u1,v0);sample(u1,v1);
    for(const u of[u0,u1])if(1-u>=v0&&1-u<=v1)sample(u,1-u);
    for(const v of[v0,v1])if(1-v>=u0&&1-v<=u1)sample(1-v,v);
    if(rock)for(let a=Math.ceil(u0*4);a<=u1*4;a++)for(let b=Math.ceil(v0*4);b<=v1*4;b++)sample(a*.25,b*.25);
  }/* v116 claudeB: river stepping stones are part of the walked surface, so feet go up and over them like ground */if(typeof st116FordSupport==='function'){const f=st116FordSupport(x,z,hw);if(f!==null)top=top===null?f:Math.max(top,f)}return top;
}
function bodyBlocked111(x,y,z,hw,h,smooth){
  const x0=Math.floor(x-hw),x1=Math.floor(x+hw),z0=Math.floor(z-hw),z1=Math.floor(z+hw);
  if(smooth){const top=terrainSupport111(x,z,hw);if(top!==null&&y<top-.00001)return true;}
  for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
    const p=smooth?terrainPatch111(ix,iz):null;
    for(let iy=Math.floor(y);iy<=Math.floor(y+h);iy++){
      if(!solidAt(ix,iy,iz))continue;
      if(p&&iy>=0&&iy<=p.gy){const i=IDX(ix,iy,iz),b=world[i];
        if((NATB.has(b)||(iy===p.gy&&typeof ROADB!=='undefined'&&ROADB.has(b)))&&!psolid[i]&&!WSOL[i]&&!(typeof CEM63!=='undefined'&&CEM63.cells.get(ix+iz*SX)?.y===iy))continue;
      }
      return true;
    }
  }return false;
}
function traversalStep111(actor,fromY,x,z,options={}){
  const hw=actor.hw??actor.def?.w??.3,h=actor.h??actor.def?.h??1.7;
  if(!Number.isFinite(fromY)||!Number.isFinite(x)||!Number.isFinite(z))return{ok:false,reason:'invalid'};
  const y=terrainSupport111(x,z,hw);if(y===null)return{ok:false,reason:'voxel'};
  const ix=Math.floor(x),iz=Math.floor(z),wy=Math.floor(y+.001);
  if(get(ix,wy,iz)===WATER||get(ix,wy+1,iz)===WATER)return{ok:false,reason:'water'};
  const delta=y-fromY,distance=options.distance??1;
  if(delta>Math.min(options.up??1.5,.003+WALK111.slope*distance))return{ok:false,reason:'slope'};
  if(-delta>(options.drop??2))return{ok:false,reason:'drop'};
  if(bodyBlocked111(x,y+WALK111.skin,z,hw,h,true))return{ok:false,reason:'blocked'};
  return{ok:true,y:y+WALK111.skin,kind:'terrain',up:Math.max(0,delta),down:Math.max(0,-delta),wet:0};
}
function moveBody(e,dx,dy,dz,hw,h){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))/.2));
  const sx=dx/n,sy=dy/n,sz=dz/n,wasGround=e.onGround;
  const surface=typeof natCol==='function'?terrainSupport111(e.x,e.z,hw):null;
  // The player keeps the drawn slope in the water too (24 Dec). It used to switch to the blocks under it: walking down a beach
  // threw them back to a block's edge each time the feet went half a metre under, and a swimmer stopped dead off the sand.
  const terrain=surface!==null&&!e.flying&&!e.fly72&&!(typeof IN!=='undefined'&&IN.on)&&
    e.y>=Math.min(surface,(terrainPatch111(Math.floor(e.x),Math.floor(e.z))?.gy??surface)+1)-.3&&
    (!e.inWater||e===P&&!bodyBlocked111(e.x,e.y,e.z,hw,h,true));
  const wet=terrain&&e.inWater;
  e.hitX=e.hitZ=false;e.onGround=false;
  const rawFloor=typeof terrainHeights!=='undefined'?terrainHeights[Math.floor(e.x)+Math.floor(e.z)*SX]+1:null;
  if(terrain&&wasGround&&dy<=0&&(Math.abs(surface-e.y)<.05||Math.abs(rawFloor-e.y)<.01||surface>e.y&&WALK111.rock&&WALK111.rock(Math.floor(e.x),Math.floor(e.z))/* standing in carved rock (an old save): up onto it */)&&Math.abs(surface-e.y)<1.6&&!bodyBlocked111(e.x,surface+WALK111.skin,e.z,hw,h,true)){
    e.y=surface+WALK111.skin;e.onGround=true;
  }
  for(let i=0;i<n;i++){
    for(const axis of['x','z']){
      const d=axis==='x'?sx:sz;if(!d)continue;
      const before=e[axis],y0=e.y,wasSupported=e.onGround||(wasGround&&i===0);
      e[axis]+=d;
      if(terrain&&dy<=0&&wasSupported){
        const top=terrainSupport111(e.x,e.z,hw),limit=.002+Math.abs(d)*WALK111.slope;
        if(top!==null&&Math.abs(top-y0)<=limit)e.y=top+WALK111.skin;
        else if(top===null||top<e.y-.001)e.onGround=false;
      }else if(wet){   // swimming in over rising sand: the feet touch, and it lifts the body
        const top=terrainSupport111(e.x,e.z,hw);
        if(top!==null&&top>y0&&top-y0<=.002+Math.abs(d)*WALK111.slope)e.y=top+WALK111.skin;
      }
      if(bodyBlocked111(e.x,e.y,e.z,hw,h,terrain)){
        // From open ground onto a flat stone: a doorstep, the edge of a paved lane. The drawn ground beside it can lie a hand
        // lower than the stone, and that hand was a wall (29 Dec: she stopped dead on the way to supper).
        // On carved rock (055zzzzzs1) it is the ground itself that has such an edge: a foot goes up onto it, as high as a kerb, if it is an edge and not the foot of a wall. Going up to the next whole metre instead left her in the air over it.
        const crag=terrain&&wasSupported&&dy<=0&&WALK111.rock&&WALK111.rock(Math.floor(e.x),Math.floor(e.z)),edge=crag?terrainSupport111(e.x,e.z,hw):null;
        if(crag&&edge!==null&&edge>e.y){const on=axis==='x'?terrainSupport111(e.x+Math.sign(d)*.35,e.z,hw):terrainSupport111(e.x,e.z+Math.sign(d)*.35,hw);
          if(edge-e.y<=WALK111.kerb&&(on===null||on-edge<=.3)&&!bodyBlocked111(e.x,edge+WALK111.skin,e.z,hw,h,true)){e.y=edge+WALK111.skin;e.onGround=true;continue;}
          // Somebody who already stands in the rock (it was built round them, an old save) walks out of it as if it were not there, never further in.
          const at=e[axis];e[axis]=before;const in0=terrainSupport111(e.x,e.z,hw),held=in0>y0+.002&&edge<=in0+.02;e[axis]=at;if(held){WALK111.off=true;const free=!bodyBlocked111(e.x,y0,e.z,hw,h,true);WALK111.off=false;if(free){e.y=y0;e.onGround=true;continue;}}
          e.y=y0;e[axis]=before;if(axis==='x'){e.hitX=true;e.vx=0}else{e.hitZ=true;e.vz=0}continue;}
        const low=e.y,rise=terrain&&wasSupported&&dy<=0?Math.floor(low)+1-low:1;   // from where the slope has put the feet by now
        if(rise<=WALK111.kerb&&!bodyBlocked111(e.x,low+rise+WALK111.skin,e.z,hw,h,true)){e.y=low+rise+WALK111.skin;e.onGround=true;continue;}
        e.y=y0;
        e[axis]=terrain?before:(d>0?Math.floor(e[axis]+hw)-hw-WALK111.skin:Math.floor(e[axis]-hw)+1+hw+WALK111.skin);
        if(axis==='x'){e.hitX=true;e.vx=0}else{e.hitZ=true;e.vz=0}
      }
    }
    if(sy){
      const next=e.y+sy,top=terrain?terrainSupport111(e.x,e.z,hw):null;
      if(sy<0&&top!==null&&e.y>=top-.00001&&next<=top+WALK111.skin){e.y=top+WALK111.skin;e.onGround=true;e.vy=0;}
      else{const y0=e.y;e.y=next;if(bodyBlocked111(e.x,e.y,e.z,hw,h,terrain)){
        // The sloped support test above already handles natural soil.
        // A block over that soil still has an exact floor or ceiling plane.
        const face=sy<0?Math.floor(next)+1+WALK111.skin:Math.floor(next+h)-h-WALK111.skin;
        e.y=terrain?(sy<0?Math.min(y0,face):Math.max(y0,face)):face;
        if(sy<0)e.onGround=true;e.vy=0;
      }}
    }
  }
  // Sprint and acceleration apply a second horizontal correction. Recheck
  // support at the new feet so this move cannot erase a valid next-frame jump.
  // So can a step of almost no time (29 Dec): what is left over of a picture moves the body down less than the skin it stands on.
  if((!dy||dy<0&&dy>-WALK111.skin&&!e.onGround)&&wasGround&&!e.flying&&!e.inWater){
    e.onGround=bodyBlocked111(e.x,e.y-.01,e.z,hw,.01,terrain);
  }
}
if(typeof HH!=='undefined')HH.traversal={version:1,surface:terrainPoint111,support:terrainSupport111,step:traversalStep111,
  blocked:(x,y,z,hw,h)=>bodyBlocked111(x,y,z,hw,h,true),maxSlope:WALK111.slope};
if(typeof HH!=='undefined'&&typeof HH.on==='function'){
  const clear=()=>{WALK111.patches.clear();WALK111.world=null;WALK111.heights=null;WALK111.road=null;WALK111.seed=null;};
  HH.on('extLoad:before',clear,{id:'traversal111:load',owner:'codex'});
  HH.on('extReset:before',clear,{id:'traversal111:reset',owner:'codex'});
}
/* END [TRAVERSAL v111] */
/* v107 claudeB (with claudeA's [ACCESS v107] lanes and door lining): doorways are one block wide and the body is 0.54 m, so a pad held a hand's width off-centre used to stop dead on the jamb,
   or climb the one-high rim beside an island door and stand on it facing stone. When a walker is blocked along the direction they
   are pushing, look up to 0.7 m to the side for a lane that opens ahead (level, one step up, or one step down off a rim) and slide to it. */
function jambSlide107(e,wx,wz,step){const L=Math.hypot(wx,wz);if(L<.3||step<=0)return false;const ux=wx/L,uz=wz/L,ahead=.18;
  const along=Math.abs(uz)>=Math.abs(ux)?'z':'x';if(along==='z'?!e.hitZ:!e.hitX)return false;if(Math.abs(along==='z'?ux:uz)>.55)return false;
  const sgn=along==='z'?Math.sign(uz):Math.sign(ux),y0=e.y+.02,fy=Math.floor(e.y+.02);let best=null;
  if(slopeSlide16(e,along,sgn,step,ahead)!==null)return true;
  /* level lanes first, then off a rim into the lane below, then a threshold the step-up will actually climb */
  const kinds=[(ax,az)=>!coll(ax,y0,az,e.hw,e.h),(ax,az,x,z)=>!coll(ax,fy-.98,az,e.hw,e.h)&&!coll(x,fy-.98,z,e.hw,e.h)&&solidAt(Math.floor(ax),fy-2,Math.floor(az)),
    (ax,az)=>coll(ax,y0,az,e.hw,.4)&&!coll(ax,fy+1.02,az,e.hw,e.h)&&(typeof stepCellOK!=='function'||stepCellOK(Math.floor(ax),Math.floor(az),fy))];
  for(const ok of kinds){for(let k=1;k<=14&&best==null;k++)for(const o of[k*.05,-k*.05]){const x=e.x+(along==='z'?o:0),z=e.z+(along==='x'?o:0);if(coll(x,y0,z,e.hw,e.h))continue;
    const ax=x+(along==='x'?sgn*ahead:0),az=z+(along==='z'?sgn*ahead:0);if(ok(ax,az,x,z)){best=o;break}}if(best!=null)break}
  if(best==null)return false;const d=Math.sign(best)*Math.min(Math.abs(best),Math.max(step,.02));
  if(along==='z')moveBody(e,d,0,0,e.hw,e.h);else moveBody(e,0,0,d,e.hw,e.h);e.onGround=true;return true}
/* The same past a tree trunk on sloping ground (28 Dec 2026). There the test above always failed, because it took the slope itself for a wall: 4 cm of shoulder
   against a trunk and the player stood still for as long as the stick was held (Lisuna with the stones for Aulinai). Only past a thing in the way: ground too steep to climb still stops you.
   Answers null where it has nothing to do. */
function slopeSlide16(e,along,sgn,step,ahead){
  const y=terrainSupport111(e.x,e.z,e.hw);if(y===null||e.inWater||Math.abs(e.y-y)>.05)return null;
  const rise=.002+ahead*WALK111.slope,dx=along==='x'?sgn*ahead:0,dz=along==='z'?sgn*ahead:0;let top=terrainSupport111(e.x+dx,e.z+dz,e.hw);if(top===null||Math.abs(top-y)>rise)return null;
  for(let k=1;k<=14;k++)for(let m=1;m>=-1;m-=2){const o=k*.05*m,x=e.x+(along==='z'?o:0),z=e.z+(along==='x'?o:0),here=terrainSupport111(x,z,e.hw);
    if(here===null||bodyBlocked111(x,here+WALK111.skin,z,e.hw,e.h,true))continue;
    top=terrainSupport111(x+dx,z+dz,e.hw);if(top===null||Math.abs(top-here)>rise||bodyBlocked111(x+dx,top+WALK111.skin,z+dz,e.hw,e.h,true))continue;
    const d=m*Math.min(k*.05,Math.max(step,.02));e.onGround=true;moveBody(e,along==='z'?d:0,0,along==='x'?d:0,e.hw,e.h);e.onGround=true;return o}
  return null}
function waterAt(x,y,z){return get(Math.floor(x),Math.floor(y),Math.floor(z))===WATER}

// Free flight uses metres and seconds. Convert legacy take-off speeds and
// damage thresholds from the old 26-unit acceleration, preserving heights.
const GRAVITY1145 = 9.80665;
const launchScale1145 = Math.sqrt(GRAVITY1145 / 26);
function fallStep1145(body, dt, cap) {
  const v = Math.max(-cap, body.vy);
  const t = Math.min(dt, (v + cap) / GRAVITY1145);
  body.vy = Math.max(-cap, v - GRAVITY1145 * t);
  return (v + body.vy) * .5 * t - cap * (dt - t);
}
function npcStep1145(e, dt, inWater) {
  if (!inWater) return fallStep1145(e, dt, 40);
  e.vy = Math.max(-2, e.vy - 6 * dt);
  if (e.vy < 1.2) e.vy += 7 * dt;
  return e.vy * dt;
}
// Use the distance actually travelled before contact, excluding the
// unused part of a long frame. Keep the original survival damage curve.
function landingDamage1145(v, descent) {
  const impact2 = Math.min(42 * 42 * launchScale1145 ** 2, v * v + 2 * GRAVITY1145 * descent);
  return Math.max(0, (impact2 * (26 / GRAVITY1145) - 225) * .06);
}

function updatePlayer(dt){
  const recovering=body106Recovering(P);const[kx,kz]=kbMove();let ix=recovering?0:inp.mx+kx,iz=recovering?0:inp.mz+kz;const mag=Math.hypot(ix,iz);if(mag>1){ix/=mag;iz/=mag}
  const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);const wx=-sy*iz+cy*ix,wz=-cy*iz-sy*ix;
  P.inWater=waterAt(P.x,P.y+.5,P.z);P.headWater=waterAt(P.x,P.y+P.eye,P.z);
  const moving=mag>.05;const jumpHeld=!recovering&&(inp.jump||keys.Space);const downHeld=!recovering&&(inp.down||keys.ControlLeft||keys.KeyC);
  const carry=typeof carrySpeed78==='function'?carrySpeed78():1;let speed=(riding()?horseSpeed():4.4)*carry;const surv=!isCreative();
  const wantSprint=P.sprint&&moving&&(!surv||P.stam>4)&&carry>=.89; /* a load, a stuffed belly or starving (.88 and less) stops a run; a thin or a fat body (.90 to .97, 055zzj) only slows it */
  if(wantSprint)speed=riding()?horseGallop():6.4*carry;if(P.flying)speed=wantSprint?15:9;if(!P.flying)speed*=HH.wading16?HH.wading16.slow(speed*Math.min(1,mag)):P.inWater?.55:1;
  if(wantSprint&&surv&&!P.flying&&!riding())P.stam=Math.max(0,P.stam-16*dt);else if(!BR119.tk&&!BR119.gnd)P.stam=Math.min(100,P.stam+(moving?12:24)*dt);
  if(surv&&P.stam<=0&&P.sprint){P.sprint=false;$('#bSprint').classList.remove('on')}
  // Integrate the exponential velocity response over the whole frame.
  const rate=P.onGround||P.flying||P.inWater?14:5, k=1-Math.exp(-rate*dt);
  const targetX=wx*speed*Math.min(1,mag), targetZ=wz*speed*Math.min(1,mag);
  const travelX=targetX*dt+(P.vx-targetX)*k/rate;
  const travelZ=targetZ*dt+(P.vz-targetZ)*k/rate;
  P.vx+=(targetX-P.vx)*k;P.vz+=(targetZ-P.vz)*k;
  if(P.flying){P.vy+=(((jumpHeld?1:0)-(downHeld?1:0))*7-P.vy)*Math.min(1,10*dt)}
  else if(P.inWater){P.vy-=7*dt;if(P.vy<-3)P.vy=-3;if(jumpHeld)P.vy+=(3.6-P.vy)*Math.min(1,8*dt)}
  else if(jumpHeld&&P.onGround){P.vy=8.4*launchScale1145;P.onGround=false}
  const airborne=!P.flying&&!P.inWater, startY=P.y, startVy=P.vy;
  const travelY=airborne?fallStep1145(P,dt,42):P.vy*dt;
  moveBody(P,travelX,travelY,travelZ,P.hw,P.h);
  /* v107 claudeB: a stick held at a doorway funnels the body through it instead of pinning it on the jamb (Codex engine area). */
  if(moving&&!P.flying&&!riding()&&(P.hitX||P.hitZ))jambSlide107(P,wx,wz,speed*Math.min(1,mag)*dt);
  if(airborne&&P.onGround&&startVy<0&&surv&&mode==='survival'){
    const bare=landingDamage1145(startVy,startY-P.y),dmg=HH.softLanding16?HH.softLanding16.land(bare,-Math.sqrt(startVy*startVy+2*GRAVITY1145*Math.max(0,startY-P.y))):bare;   // a run makes it worse, a jump pressed in time softens it (055zzzzzzzw)
    if(dmg>1)damagePlayer(dmg,'fall');
  }
  if(P.onGround&&P.flying&&!jumpHeld){}
  if(P.flying&&P.onGround&&downHeld){P.flying=false;updateFlyUI()}
  if(S.autojump&&moving&&P.onGround&&(P.hitX||P.hitZ)&&!P.flying&&terrainPoint111(P.x,P.z)===null){
    if(!coll(P.x,P.y+1.001,P.z,P.hw,P.h)&&!coll(P.x+wx*.42,P.y+1.01,P.z+wz*.42,P.hw,P.h)){const ax=Math.floor(P.x+wx*.42),az=Math.floor(P.z+wz*.42);if(natStep(ax,az,P.y)){P.y=Math.floor(P.y+.01)+1.001;P.vy=0}else{P.vy=7.9*launchScale1145;P.onGround=false}}}
  // Auto-jump used to stop at the waterline: a wader pushed at a bank one block high and stayed there until jump was held (23 Dec).
  else if(S.autojump&&moving&&P.inWater&&(P.hitX||P.hitZ)&&!P.flying&&!coll(P.x,P.y+1.001,P.z,P.hw,P.h)&&!coll(P.x+wx*.42,P.y+1.01,P.z+wz*.42,P.hw,P.h))P.vy=Math.max(P.vy,2.6);
  if(P.y<-8){P.y=spawnPt.y;P.x=spawnPt.x;P.z=spawnPt.z}
  const bx=P.hw+.2;P.x=clamp(P.x,bx,SX-bx);P.z=clamp(P.z,bx,SZ-bx);
  // footsteps
  const hs=Math.hypot(P.vx,P.vz);if(P.onGround&&hs>1){P.stepD+=hs*dt;P.bob+=hs*dt*1.9;if(P.stepD>2.1){P.stepD=0;sfx.step()}}
  if(P.hurtT>0)P.hurtT-=dt;
}

/* ===================== STATS ===================== */
const warned={f:0,w:0,h:0};
function updateStats(dt){
  if(isCreative()){P.hp=P.hunger=P.thirst=100;return}
  const calm=mode==='calm';const km=calm?.4:gentleNow()?.5:1;
  // Preserve the original ten-minute day's food and water per island day.
  const demand=km*(P.sprint?1.5:1)*10/S.dayLen;
  const hungerRate=100/780*demand,thirstRate=100/560*demand;
  P.hunger=Math.max(0,P.hunger-hungerRate*dt);P.thirst=Math.max(0,P.thirst-thirstRate*dt);
  if(P.hunger>55&&P.thirst>35&&P.hp<100)P.hp=Math.min(100,P.hp+(calm?3:1.6)*dt);
  if((P.hunger<=0||P.thirst<=0)&&(P.hp>8||mode==='survival')){P.hp=Math.max(0,P.hp-1.2*dt);if(mode==='survival'&&P.hp<=0){blackOut();return}}
  const w=(k,v,lo,msg)=>{if(v<lo&&!warned[k]){warned[k]=1;toast('w'+k,msg,4500)}else if(v>lo+12)warned[k]=0};
  w('f',P.hunger,25,mode==='survival'?'Getting hungry. Eat from your Bag or prepare food at home. Starvation can kill you.':'Getting hungry. Eat berries or cooked meat from your Bag.');
  w('w',P.thirst,25,'Getting thirsty. Look at water and press USE to drink.');
  w('h',P.hp,30,'Low health. Eat, drink and rest near a campfire.');
}
function damagePlayer(n,src,fromX,fromZ){if(IN.on)return;if(typeof law!=='undefined'&&OUTFITS[law.outfit]&&OUTFITS[law.outfit].armor)n*=1-OUTFITS[law.outfit].armor;
  if(isCreative()||bmOn||P.hurtT>0&&src!=='fall')return;if(mode==='calm'||gentleNow()){n*=.5}
  P.hp-=n;P.hurtT=.8;sfx.hurt();
  if(fromX!==undefined){const dx=P.x-fromX,dz=P.z-fromZ,l=Math.hypot(dx,dz)||1;P.vx+=dx/l*4;P.vz+=dz/l*4}
  if(!S.reduce){const f=$('#flash');f.style.background='rgba(200,50,40,.28)';setTimeout(()=>f.style.background='rgba(200,50,40,0)',160)}
  if(mode==='calm'&&P.hp<1)P.hp=1;
  if(P.hp<=0)blackOut()}
function blackOut(){
  P.hp=60;P.hunger=Math.max(P.hunger,50);P.thirst=Math.max(P.thirst,50);
  P.x=spawnPt.x;P.y=spawnPt.y;P.z=spawnPt.z;P.vx=P.vy=P.vz=0;for(const e of ents)if(e.hostile)e.dead=true;
  fadeBlack(()=>toast('bo','You blacked out and woke up safe at camp. Nothing was lost.',6000))}
function fadeBlack(cb){const f=$('#fade');f.style.transition='opacity .9s';f.style.opacity=1;setTimeout(()=>{cb&&cb();f.style.opacity=0},1100)}

/* ===================== RAYCAST / TARGET ===================== */
function raycast(ox,oy,oz,dx,dy,dz,maxD){
  let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz);
  const stx=dx>0?1:-1,sty=dy>0?1:-1,stz=dz>0?1:-1;
  const tdx=dx?Math.abs(1/dx):1e9,tdy=dy?Math.abs(1/dy):1e9,tdz=dz?Math.abs(1/dz):1e9;
  let tmx=dx?((dx>0?x+1-ox:ox-x)*tdx):1e9,tmy=dy?((dy>0?y+1-oy:oy-y)*tdy):1e9,tmz=dz?((dz>0?z+1-oz:oz-z)*tdz):1e9;
  let nx=0,ny=0,nz=0,t=0,wc=null;
  for(let i=0;i<220;i++){
    const b=get(x,y,z);
    if(!b&&!bmOn&&pcell.size){const pr=pcell.get(IDX(x,y,z));if(pr&&pr.t.hc>0)return{x,y,z,nx,ny,nz,t,b:0,prop:pr,wc}}
    if(b){if(b===WATER){if(!wc)wc={x,y,z,t}}else if(!bmOn&&skinCells&&skinCells.has(IDX(x,y,z))&&!(typeof heritageCell63==='function'&&heritageCell63(IDX(x,y,z))))return{x,y,z,nx,ny,nz,t,b:0,none:true,house:true,wc};else return{x,y,z,nx,ny,nz,t,b,wc}}
    if(tmx<tmy&&tmx<tmz){x+=stx;t=tmx;tmx+=tdx;nx=-stx;ny=nz=0}
    else if(tmy<tmz){y+=sty;t=tmy;tmy+=tdy;ny=-sty;nx=nz=0}
    else{z+=stz;t=tmz;tmz+=tdz;nz=-stz;nx=ny=0}
    if(t>maxD)break}
  return{wc,t:maxD,none:true}}
function lookDir(){const cp=Math.cos(P.pitch);return[-Math.sin(P.yaw)*cp,Math.sin(P.pitch),-Math.cos(P.yaw)*cp]}
let tgt=null,tgtEnt=null;
function updateTarget(){
  const reach=isCreative()?7:5.2;const d=lookDir();const ox=P.x,oy=P.y+P.eye,oz=P.z;
  tgt=raycast(ox,oy,oz,d[0],d[1],d[2],reach);
  tgtEnt=null;let best=tgt.none?reach:tgt.t;
  for(const e of ents){if(e.dead)continue;const hw=e.def.w,hh=e.def.h;
    const mn=[e.x-hw,e.y,e.z-hw],mx=[e.x+hw,e.y+hh,e.z+hw];const o=[ox,oy,oz];let t0=0,t1=1e9;
    for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-6){if(o[a]<mn[a]||o[a]>mx[a]){t0=1e9;break}}else{let a0=(mn[a]-o[a])/d[a],a1=(mx[a]-o[a])/d[a];if(a0>a1){const q=a0;a0=a1;a1=q}t0=Math.max(t0,a0);t1=Math.min(t1,a1);if(t0>t1){t0=1e9;break}}}
    if(t0<best&&t0>=0){best=t0;tgtEnt=e}}
}

/* ===================== MINING / PLACING / USING ===================== */
let mineT=0,mineKey=-1,mineNeed=1,atkCd=0,useCd=0,breakCd=0;
let TIDE_VP1125=null;
function mineTime(d){let t=d.hard;const h=held();if(h&&h.kind==='tool'&&d.tool===h.tool.type)t*=[1,.55,.34,.2][h.tool.tier];return t}
function dropFor(b){const d=B[b];const h=held();const tier=h&&h.kind==='tool'&&h.tool.type==='pick'?h.tool.tier:0;
  if(d.need&&tier<d.need){return{need:true}}
  const out=[];
  if(b===BID.leaves){if(Math.random()<.22)out.push(['stick',1]);if(Math.random()<.1)out.push(['berries',1]);if(Math.random()<.09)out.push(['sapling',1])}
  else if(b===BID.bush){out.push(['berries',2+((Math.random()*2)|0)])}
  else if(b===BID.coal_ore){out.push(['coal',1+((Math.random()*2)|0)])}
  else if(d.drop)out.push([d.drop,1]);
  return{out}}
// Walking interaction harvests resources only; terrain and architecture are not mineable cubes.
const WALK_HARVESTABLE=new Set([BID.log,BID.leaves,BID.bush,BID.coal_ore,BID.iron_ore,BID.farm1,BID.farm2,BID.farm3,BID.crate]);
function canHarvestInWalk(b){return WALK_HARVESTABLE.has(b)}
function breakBlock(x,y,z){const b=get(x,y,z);if(!b||b===WATER)return;const d=B[b];
  if(!canHarvestInWalk(b)){toast('buildonly','Ground and buildings cannot be mined. Use Build mode to construct or edit buildings; collect loose resources with INTERACT.',2800);return;}
  if(b===LOG){const tr=treeCanopies.find(t=>Math.floor(t.x)===x&&Math.floor(t.z)===z&&t.y+1===y);if(tr){let upper=0;for(let yy=tr.y+2;yy<=tr.y+tr.h;yy++)if(get(x,yy,z)===LOG)upper++;
      if(upper>0){if(!isCreative()){const pieces=Math.max(2,Math.ceil((upper+1)/2));spawnDrop('log',pieces,x+.5,tr.y+1.1,z+.5,{kind:'log'})}for(let yy=tr.y+2;yy<=Math.min(SY-1,tr.y+tr.h+4);yy++)for(let zz=Math.max(0,z-3);zz<=Math.min(SZ-1,z+3);zz++)for(let xx=Math.max(0,x-3);xx<=Math.min(SX-1,x+3);xx++){const q=get(xx,yy,zz);if(q===LOG||q===LEAVES){setBlock(xx,yy,zz,AIR);treeTrunkCells.delete(IDX(xx,yy,zz))}}treeTrunkCells.add(IDX(x,y,z));sfx.brk(b);burst(x+.5,y+.5,z+.5,d,8);toast('stump','Tree felled! Collect the fallen logs nearby. Chop the stump to prevent regrowth.',3000);computeLandValue();return}
      // No upper trunk remains: this is the second chop, removing the stump and disabling regrowth.
      setBlock(x,y,z,AIR);treeTrunkCells.delete(IDX(x,y,z));sfx.brk(b);burst(x+.5,y+.5,z+.5,d,5);computeLandValue();return}}
  if(d.farm!==undefined&&d.farm>=1){if(d.farm===3){giveItem('wheat',2)}setBlock(x,y,z,BID.farm0);burst(x+.5,y+.5,z+.5,d,6);sfx.brk(b);return}
  if(!isCreative()){const r=dropFor(b);if(r.need){toast('need','That needs a '+(d.need>1?'stone ':'')+'pickaxe to collect. Craft one at a workbench.',3500)}else for(const[id,n]of r.out)spawnDrop(id,n,x+.5,y+.7,z+.5)}
  setBlock(x,y,z,AIR);burst(x+.5,y+.5,z+.5,d,7);sfx.brk(b)}
function doMining(dt){
  if(atkCd>0)atkCd-=dt;if(breakCd>0)breakCd-=dt;
  const down=inp.mine||inp.keyMine;if(terrainEdit.on){if(!down){terrainEdit.lastStroke=0;mineT=0;mineKey=-1;return}terrainEdit.lastStroke-=dt;if(terrainEdit.lastStroke<=0){terrainStroke();terrainEdit.lastStroke=.18}return}if(!down){mineT=0;mineKey=-1;return}
  if(tgtEnt){if(atkCd<=0){attack(tgtEnt);atkCd=.5}return}
  if(!tgt||tgt.none||breakCd>0)return;const d=B[tgt.b];if(!tgt.prop&&!canHarvestInWalk(tgt.b)){mineT=0;mineKey=-1;return}const key=IDX(tgt.x,tgt.y,tgt.z);if(d.hard>=99)return;
  if(mineKey!==key){mineKey=key;mineT=0;mineNeed=isCreative()?.0001:Math.max(.08,mineTime(d))}
  mineT+=dt;if(mineT>=mineNeed){if(tgt.prop){if(tgt.prop.t.fixed)toast('fx','The Hearthstone cannot be moved.',2000);else{removeProp(tgt.prop,true,'break'); /* v105 codex: mining is destructive removal. */sfx.brk(BID.planks)}}else breakBlock(tgt.x,tgt.y,tgt.z);mineT=0;mineKey=-1;if(isCreative())breakCd=.22}}
function overlapsPlayer(x,y,z){return P.x+P.hw>x&&P.x-P.hw<x+1&&P.y+P.h>y&&P.y<y+1&&P.z+P.hw>z&&P.z-P.hw<z+1}
function nearBench(){const px=Math.floor(P.x),py=Math.floor(P.y),pz=Math.floor(P.z);for(let y=py-3;y<=py+4;y++)for(let z=pz-4;z<=pz+4;z++)for(let x=px-4;x<=px+4;x++)if(get(x,y,z)===BID.workbench)return true;return false}
function treeTrunkHeight(tr){const x=Math.floor(tr.x),z=Math.floor(tr.z);let n=0;for(let y=1;y<=tr.h&&get(x,tr.y+y,z)===LOG;y++)n++;return n}
function treeHasCrown(tr){return treeTrunkHeight(tr)>=tr.h}
function writeTreeBlocks(tr){
  const tx=Math.floor(tr.x),tz=Math.floor(tr.z),h=tr.y,th=tr.h;
  for(let yy=1;yy<=th;yy++){
    const b=get(tx,h+yy,tz);
    if(!b||b===BID.bush||b===LEAVES){setBlock(tx,h+yy,tz,LOG);treeTrunkCells.add(IDX(tx,h+yy,tz))}
  }
  if(tr.pine){
    for(let y=3;y<=th+1;y++){const k=th+1-y,r=k===0?0:(k%2===1?1:2);for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
      if(Math.abs(dx)+Math.abs(dz)>r+(r>1?1:0))continue;const x=tx+dx,z=tz+dz,yy=h+y;if(!inB(x,yy,z))continue;const b=get(x,yy,z);if(!b||b===BID.bush)setBlock(x,yy,z,LEAVES)
    }}
  }else{
    for(let y=th-2;y<=th+1;y++){const r=y>=th?1:2;for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
      if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&hash3(tx+dx,y,tz+dz,SEED)<.6)continue;const x=tx+dx,z=tz+dz,yy=h+y;if(!inB(x,yy,z))continue;const b=get(x,yy,z);if(!b||b===BID.bush)setBlock(x,yy,z,LEAVES)
    }}
  }
}
function growPlantedTree(){} /* 1.10.2: replaced; the working version is at 008-combat-v104.js:778 */
function plantSaplingAtTarget(){} /* 1.10.2: replaced; the working version is at 008-combat-v104.js:773 */
function forestSleepAdvance(){
  let changed=false;
  // The Forest-inspired rule: each sleep gives a felled tree with its base stump intact a 10% chance to regrow.
  for(const tr of treeCanopies){const x=Math.floor(tr.x),z=Math.floor(tr.z);if(get(x,tr.y+1,z)!==LOG)continue;let missing=false;
    for(let y=1;y<=tr.h;y++){const b=get(x,tr.y+y,z);if(b!==LOG){missing=true;break}}
    if(missing&&Math.random()<.10){writeTreeBlocks(tr);changed=true}
  }
  // Player-planted saplings are guaranteed to mature after three sleeps, provided the spot remains clear.
  for(let i=treeSaplings.length-1;i>=0;i--){const sap=treeSaplings[i];if(dayCount-(sap.plantedDay||dayCount)>=3){if(growPlantedTree(sap)){treeSaplings.splice(i,1);changed=true}else{const sx=Math.floor(sap.x),sz=Math.floor(sap.z),sg=groundY(sx,sz);if(sg<0||get(sx,sg+1,sz)!==BID.bush){if(sg>=0)saplingCellSet.delete(IDX(sx,sg+1,sz));treeSaplings.splice(i,1)}}}}
  if(changed){ovDirty=true;computeLandValue()}
}
function collectNearbyStone(){
  const px=P.x,pz=P.z;let best=null,bd=1.05;
  for(let z=Math.max(1,Math.floor(pz)-2);z<=Math.min(SZ-2,Math.floor(pz)+2);z++)for(let x=Math.max(1,Math.floor(px)-2);x<=Math.min(SX-2,Math.floor(px)+2);x++){
    const b=get(x,terrainHeights[x+z*SX],z);if(![GRASS,SAND,STONE].includes(b)||harvestedStones.has(x+z*SX))continue;
    const threshold=b===GRASS?.985:b===SAND?.982:.972;if(hash3(x,z,211,SEED)<=threshold||HH.herShore16&&HH.herShore16.swept(x+.5,z+.5,b))continue;
    const rx=x+.2+hash3(x,z,219,SEED)*.6,rz=z+.2+hash3(x,z,221,SEED)*.6,dx=rx-px,dz=rz-pz,d=Math.hypot(dx,dz);
    const facing=dx*(-Math.sin(P.yaw))+dz*(-Math.cos(P.yaw));if(d<bd&&facing>-.05){bd=d;best={x,z,idx:x+z*SX}}
  }
  if(!best)return false;harvestedStones.add(best.idx);giveItem('cobble',1);const cx=(best.x/CH)|0,cz=(best.z/CH)|0;dirtyChunks.add(cx+cz*NCX);sfx.place();toast('stonepickup','Picked up a loose stone.',1300);return true
}
function doUse(){
  if(WB.tool){wbUse();return}
  if(gp.on){gpPlace();return}
  if(collectNearbyDrop())return;
  if(terrainEdit.on){terrainStroke();return}
  // Tapping either action button can start a short, hands-free harvest so mobile
  // players do not need a perfectly timed long-press to fell a tree or gather ore.
  if(tgtEnt&&tgtEnt.type!=='villager'){
    // INTERACT only ever runs the action shown in the bottom-right prompt
    // (hunt/skin, knock out, free a captive, drug food, lift, talk, etc.).
    // It never swings on its own: attacking is on the dedicated strike input
    // (the controller's attack button), so the prompt and the action always
    // match and combat never fires by surprise.
    if(typeof actionsFor==='function'){const o=actionsFor();if(o&&o.length){walkUse();return}}
    // Nothing to do with this target from INTERACT; fall through to world use.
  }
  if(tgt&&!tgt.none&&!tgt.prop&&B[tgt.b]&&B[tgt.b].use!=='crate'&&canHarvestInWalk(tgt.b)){actionMineBurst=Math.max(actionMineBurst,Math.min(4.5,Math.max(.8,mineTime(B[tgt.b])+.35)));return}
  const h=held();
  if(h&&(h.id==='sapling'||h.id.startsWith('sap_'))){plantSaplingAtTarget(h.id);return}
  if(walkUse())return;
  if(tgtEnt&&tgtEnt.type==='villager'){openVillager(tgtEnt);return}
  if(tgt&&tgt.prop){useProp(tgt.prop);return}
  if(tgt&&!tgt.none){const d=B[tgt.b];
    if(d?.use){useBlock(d,tgt);return}}
  if(collectNearbyStone())return;
  if(h&&h.kind==='food'){eat(h);return}
  if(!(h&&h.kind==='block')&&tgt&&tgt.wc&&(tgt.none||tgt.wc.t<tgt.t)){drink();return}
  if(h&&h.kind==='block'){
    toast('buildmodeonly','Building pieces can only be placed or edited in Build mode. Open Build to work on the shared settlement.',2600);return;
  }}

function drink(){if(P.thirst>=99.5&&mode!=='creative'){toast('d','You are not thirsty right now.',1500);return}P.thirst=Math.min(100,P.thirst+22);sfx.drink();toast('drink','Drinking',900)}
function eat(h){const f=h.food;if(P.hunger>=99&&P.thirst>=99&&P.hp>=99&&!isCreative()){toast('full','You are full right now.',1500);return}
  P.hunger=Math.min(100,P.hunger+f.hunger);P.thirst=Math.min(100,P.thirst+f.thirst);P.hp=Math.min(100,P.hp+f.hp);G.eat=1;
  if(!isCreative())takeItem(h.id,1);sfx.eat();checkGoals()}
function useBlock(d,t){
  if(d.use==='farm'){setBlock(t.x,t.y,t.z,BID.farm1);sfx.place();toast('plant','Planted. Wheat ripens in a couple of minutes.',2500);return}
  if(d.use==='bench'){openBag('craft');return}
  if(d.use==='crate'){G.crate=1;setBlock(t.x,t.y,t.z,BID.metal);giveItem('axe_1',1);giveItem('cooked_meat',3);giveItem('lantern',2);giveItem('stick',4);giveItem('wheat',4);sfx.craft();toast('crate','Your supplies from the boat: an axe, food, lanterns and sticks. This clearing will be your new town.',5000);return}
  if(d.use==='fire'){const h=held();if(h&&h.cook){if(!have(h.id)){return}if(!isCreative())takeItem(h.id,1);giveItem(h.cook,1);G.cooked=1;sfx.craft();toast('cook','Cooked: '+ITEMS[h.cook].label,2000);checkGoals()}else toast('fire','Warm and safe here. Hold raw meat, raw iron or sand and press USE to cook.',3500);return}
  if(d.use==='bed'){sleepNow({block:{x:t.x,y:t.y,z:t.z}});return}}
function sleepNow(context){return openSleep65('bed',context)}
function canCraft(r){for(const k in r.need)if(have(k)<r.need[k])return false;return true}
function craft(r){if(!canCraft(r))return;if(r.bench&&!nearBench()){toast('bench','Stand next to a workbench for this one.',2500);return}
  for(const k in r.need)takeItem(k,r.need[k]);giveItem(r.out,r.n,true);sfx.craft();toast('craft','Crafted '+r.n+' '+ITEMS[r.out].label,1800);
  if(r.out==='planks')G.planks=1;if(r.out.startsWith('axe'))G.axe=1;checkGoals();return true}

/* ===================== AUDIO ===================== */
let AC=null,master=null,noiseBuffer=null,windG=null,musicT=0;
function audioInit(){if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=S.volume*.7;master.connect(AC.destination);
    const n=AC.sampleRate*2;noiseBuffer=AC.createBuffer(1,n,AC.sampleRate);const d=noiseBuffer.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
    const src=AC.createBufferSource();src.buffer=noiseBuffer;src.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=380;windG=AC.createGain();windG.gain.value=.05;src.connect(f);f.connect(windG);windG.connect(master);src.start();
  }catch(e){AC=null}}
function setVolume(){if(master)master.gain.value=S.volume*.7}
function tone(f,d,v,type,slide,att){if(!AC||S.volume<=0)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(att||.01));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)}
function noiseHit(d,v,fc,type){if(!AC||S.volume<=0)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=noiseBuffer;const f=AC.createBiquadFilter();f.type=type||'lowpass';f.frequency.value=fc;const g=AC.createGain();
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random(),d+.05)}
let capT=0;function caption(txt){if(!S.captions)return;const c=$('#caption');c.textContent=txt;c.classList.remove('hidden');clearTimeout(capT);capT=setTimeout(()=>c.classList.add('hidden'),2600)}
const sfx={
 step(){noiseHit(.05,.05,500)},
 place(){noiseHit(.09,.14,700);tone(150,.09,.1,'triangle',90)},
 brk(b){noiseHit(.14,.16,b===BID.stone||b===BID.cobble?1400:600);tone(120,.1,.06,'triangle',70)},
 hit(){noiseHit(.08,.2,1200);tone(220,.1,.1,'square',110)},
 hurt(){tone(110,.22,.18,'sawtooth',60);noiseHit(.12,.12,300);caption('[thud] You were hit')},
 eat(){noiseHit(.06,.14,1800,'bandpass');setTimeout(()=>noiseHit(.06,.14,1500,'bandpass'),140)},
 drink(){tone(500,.12,.06,'sine',800);setTimeout(()=>tone(600,.1,.05,'sine',900),110)},
 craft(){tone(523,.12,.09,'triangle');setTimeout(()=>tone(784,.18,.09,'triangle'),110)},
 ui(){tone(520,.05,.05,'sine')},
 chime(){tone(660,.5,.05,'sine',null,.05);setTimeout(()=>tone(495,.7,.05,'sine',null,.05),260)},
 hiss(){noiseHit(.5,.1,3500,'highpass');caption('[hissing] Something is about to burst nearby')}
};
const PENTA=[0,2,4,7,9];
function musicTick(dt){if(!AC||!S.music||S.volume<=0)return;musicT-=dt;if(musicT>0)return;musicT=3.2+Math.random()*3;const base=196;const n=PENTA[(Math.random()*5)|0]+(Math.random()<.4?12:0);tone(base*Math.pow(2,n/12),4,.035,'sine',null,1.2);if(Math.random()<.5)setTimeout(()=>tone(base*Math.pow(2,(PENTA[(Math.random()*5)|0]+12)/12),4,.025,'sine',null,1.2),900)}

/* ===================== PARTICLES ===================== */
const parts=[];
function tileAvg(i){const ox=(i%8)*ATILE,oy=((i/8)|0)*ATILE;const d=actx.getImageData(ox,oy,ATILE,ATILE).data;let r=0,g=0,b=0,n=0;for(let k=0;k<d.length;k+=4){if(d[k+3]>100){r+=d[k];g+=d[k+1];b+=d[k+2];n++}}return n?[r/n/255,g/n/255,b/n/255]:[.5,.5,.5]}
function burst(x,y,z,d,n){if(!d.col)d.col=tileAvg(d.t[2]);n=S.reduce?Math.min(n,4):n;for(let i=0;i<n;i++)parts.push({x:x+(Math.random()-.5)*.6,y:y+(Math.random()-.5)*.5,z:z+(Math.random()-.5)*.6,vx:(Math.random()-.5)*2.4,vy:Math.random()*2.6+.4,vz:(Math.random()-.5)*2.4,life:.55+Math.random()*.25,c:d.col,s:.1+Math.random()*.06})}
function burstCol(x,y,z,c,n,sp){for(let i=0;i<n;i++)parts.push({x,y,z,vx:(Math.random()-.5)*(sp||4),vy:Math.random()*(sp||4),vz:(Math.random()-.5)*(sp||4),life:.5+Math.random()*.4,c,s:.14})}
function updateParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}p.vy-=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}}

/* ===================== ENTITIES ===================== */
const ents=[];
const C=(r,g,b)=>[r/255,g/255,b/255];
const MOBS={
 rabbit:{w:.26,h:.45,hp:3,speed:3.4,flee:6,label:'Rabbit'},
 deer:{w:.4,h:1.3,hp:7,speed:3.2,flee:18,label:'Deer'},
 wanderer:{w:.3,h:1.8,hp:14,speed:2.4,label:'Pale Scout'},
 husk:{w:.3,h:1.8,hp:10,speed:1.9,label:'Pale One'},
 burster:{w:.36,h:1.5,hp:8,speed:2.1,label:'Spore Burster'},
 villager:{w:.3,h:1.8,hp:20,speed:2.4,label:'Villager'}};
const cSkin=C(150,120,92),cPaint=C(236,232,220),cDark=C(44,36,30),cCloth=C(92,70,48),cRed=C(190,60,50);
const cMoss=C(78,112,66),cMossD=C(44,64,42),cAmber=C(255,190,70);
const MODELS={
 villager:[
  {p:[-.12,.75,0],s:[.2,.75,.22],c:C(84,64,46),sw:1},{p:[.12,.75,0],s:[.2,.75,.22],c:C(84,64,46),sw:-1},
  {p:[0,1.05,0],s:[.5,.6,.26],c:cCloth,tint:1},{p:[0,.8,0],s:[.52,.07,.28],c:C(60,44,30)},
  {p:[-.33,1.34,0],s:[.15,.62,.15],c:C(214,170,132),sw:-1,arm:1},{p:[.33,1.34,0],s:[.15,.62,.15],c:C(214,170,132),sw:1,arm:1},
  {p:[-.33,1.34,0],s:[.18,.3,.18],c:cCloth,tint:1,sw:-1,arm:1},{p:[.33,1.34,0],s:[.18,.3,.18],c:cCloth,tint:1,sw:1,arm:1},
  {p:[0,1.62,0],s:[.34,.34,.34],c:C(214,170,132)},{p:[-.07,1.66,-.176],s:[.06,.06,.02],c:cDark},{p:[.07,1.66,-.176],s:[.06,.06,.02],c:cDark},{p:[0,1.55,-.178],s:[.12,.03,.02],c:C(170,90,80)},
  {p:[0,1.82,0],s:[.42,.08,.42],c:cCloth,tint:2},{p:[0,1.92,0],s:[.3,.14,.3],c:cCloth,tint:2}],
 wanderer:[
  {p:[-.12,.75,0],s:[.2,.75,.22],c:cCloth,sw:1},{p:[.12,.75,0],s:[.2,.75,.22],c:cCloth,sw:-1},
  {p:[0,1.05,0],s:[.5,.6,.26],c:cSkin},{p:[0,1.1,-.132],s:[.14,.5,.02],c:cPaint},
  {p:[-.33,1.34,0],s:[.15,.62,.15],c:cSkin,sw:-1,arm:1},{p:[.33,1.34,0],s:[.15,.62,.15],c:cSkin,sw:1,arm:1},
  {p:[0,1.62,0],s:[.34,.34,.34],c:cSkin},{p:[0,1.62,-.176],s:[.3,.28,.02],c:cPaint},
  {p:[-.07,1.66,-.19],s:[.06,.06,.02],c:cDark},{p:[.07,1.66,-.19],s:[.06,.06,.02],c:cDark},{p:[0,1.55,-.19],s:[.14,.03,.02],c:cRed},
  {p:[0,1.82,0],s:[.37,.06,.37],c:cRed},{p:[.1,1.95,.1],s:[.05,.2,.05],c:cPaint}],
 husk:[
  {p:[-.12,.75,0],s:[.2,.75,.22],c:cMossD,sw:1},{p:[.12,.75,0],s:[.2,.75,.22],c:cMossD,sw:-1},
  {p:[0,1.05,0],s:[.5,.6,.26],c:cMoss},{p:[-.33,1.34,0],s:[.16,.64,.16],c:cMoss,sw:0,fix:-1.35},{p:[.33,1.34,0],s:[.16,.64,.16],c:cMoss,sw:0,fix:-1.35},
  {p:[0,1.62,0],s:[.36,.36,.36],c:cMoss},{p:[-.08,1.66,-.185],s:[.07,.07,.02],c:cAmber,em:1},{p:[.08,1.66,-.185],s:[.07,.07,.02],c:cAmber,em:1},
  {p:[.12,1.78,-.05],s:[.14,.1,.14],c:C(60,96,50)}],
 burster:[
  {p:[-.28,.4,-.26],s:[.2,.4,.2],c:cDark,sw:1},{p:[.28,.4,-.26],s:[.2,.4,.2],c:cDark,sw:-1},{p:[-.28,.4,.26],s:[.2,.4,.2],c:cDark,sw:-1},{p:[.28,.4,.26],s:[.2,.4,.2],c:cDark,sw:1},
  {p:[0,.9,0],s:[.8,.9,.8],c:C(58,128,118)},{p:[.22,1.0,-.41],s:[.22,.22,.02],c:C(230,140,50)},{p:[-.25,.7,-.41],s:[.18,.18,.02],c:C(230,140,50)},{p:[.41,.8,.15],s:[.02,.22,.22],c:C(230,140,50)},{p:[0,1.4,0],s:[.5,.2,.5],c:C(72,150,130)},
  {p:[-.17,1.05,-.41],s:[.15,.12,.02],c:cAmber,em:1},{p:[.17,1.05,-.41],s:[.15,.12,.02],c:cAmber,em:1}]
};
function surfaceY(x,z){x=Math.floor(x);z=Math.floor(z);if(x<1||z<1||x>=SX-1||z>=SZ-1)return-1;const t=topOpq[x+z*SX];if(t<0)return-1;const b=world[IDX(x,t,z)];if(b===WATER)return-1;
  if(get(x,t+1,z)||get(x,t+2,z))return-1;return t+1}
function litAt(x,y,z){const i=IDX(Math.floor(x),clamp(Math.floor(y+.5),0,SY-1),Math.floor(z));return blight[i]>=3}
function spawnMob(type,x,y,z){const def=MOBS[type];const e={type,def,x,y,z,vx:0,vy:0,vz:0,yaw:Math.random()*6.28,hp:def.hp,t:Math.random()*5,state:'wander',stT:0,anim:Math.random()*6,hurt:0,dead:false,fade:0,fuse:0,hostile:type==='husk'||type==='burster',wind:0,dirx:0,dirz:0,rnd:Math.random(),angry:0,onGround:false,hitX:false,hitZ:false};
  ents.push(e);return e}
function outOfView(x,z){const dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz)||1;const f=lookDir();const fl=Math.hypot(f[0],f[2])||1;return(dx*f[0]+dz*f[2])/(l*fl)<.25}
function countT(f){let n=0;for(const e of ents)if(!e.dead&&f(e))n++;return n}
let spawnT=0,passT=0;
function updateSpawns(dt){
  spawnT-=dt;passT-=dt;
  const day=skyDay();
  if(passT<=0){passT=3.5;const n=countT(e=>e.def.flee);if(n<7){const a=Math.random()*6.28,r=16+Math.random()*20;const x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const y=surfaceY(x,z);
      if(y>SEA+1&&get(Math.floor(x),y-1,Math.floor(z))===GRASS&&(day>.4||Math.random()<.2)&&outOfView(x,z)){const t=Math.random()<.6?'rabbit':'deer',p=wildSpot110(t,x,z);if(p)spawnMob(t,p.x,p.y,p.z)}}}
  if(typeof DIRECTOR69!=='undefined')return; // wildlife above remains; the director owns island threats
  if(!hasEnemies())return;
  if(spawnT>0)return;spawnT=2.6;
  const night=day<.3;
  const maxH=night?(gentleNow()?2:Math.min(4+dayCount,8)):0;const nh=countT(e=>e.type==='husk'||e.type==='burster');
  if(night&&nh<maxH){const a=Math.random()*6.28,r=20+Math.random()*12;const x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const y=surfaceY(x,z);
    if(y>0&&y>SEA&&!litAt(x,y,z)&&outOfView(x,z))spawnMob(Math.random()<.7||gentleNow()?'husk':'burster',x,y,z)}
  if(gentleNow())return;
  // cave dwellers
  const nc=countT(e=>(e.type==='husk')&&e.cave);if(nc<2&&Math.random()<.5){const a=Math.random()*6.28,r=7+Math.random()*10;const x=Math.floor(P.x+Math.cos(a)*r),z=Math.floor(P.z+Math.sin(a)*r),y=Math.floor(P.y+(Math.random()*6-3));
    if(inB(x,y,z)&&!world[IDX(x,y,z)]&&!get(x,y+1,z)&&solidAt(x,y-1,z)&&sunFrac(x,y,z)===0&&!litAt(x,y,z)&&topOpq[x+z*SX]>y+3){const e=spawnMob('husk',x+.5,y,z+.5);e.cave=true}}
  // tribe
  const nw=countT(e=>e.type==='wanderer');const maxW=night?Math.min(1+((dayCount/2)|0),3):(day>.6?(Math.random()<.18?1:0):1);
  if(nw<maxW&&Math.random()<.5){const a=Math.random()*6.28,r=28+Math.random()*10;const x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;const y=surfaceY(x,z);if(y>SEA+1&&!litAt(x,y,z)&&outOfView(x,z))spawnMob('wanderer',x,y,z)}
}
function steer(e,tx,tz,speed,dt){const dx=tx-e.x,dz=tz-e.z,l=Math.hypot(dx,dz);if(l<.05){e.dirx=e.dirz=0;return}e.dirx=dx/l;e.dirz=dz/l;e.wantSp=speed}
function faceTo(e,dx,dz,rate,dt){const ty=Math.atan2(-dx,-dz);let d=ty-e.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;e.yaw+=d*Math.min(1,rate*dt)}
// Ground traction follows the same exponential response as the player.
// In free flight there is no traction. Contacts still cancel blocked velocity.
const stepAssist11410=new WeakSet();
function npcTravel11410(e, speed, dt) {
  // Route hops need their existing forward assist once the obstruction
  // clears. Otherwise contact zeroes velocity and the walker hops in place.
  const grounded=(e.onGround && e.vy<=0) || stepAssist11410.has(e);
  const k=grounded ? -Math.expm1(-10*dt) : 0;
  const dx=(e.dirx*speed-e.vx), dz=(e.dirz*speed-e.vz);
  const a=grounded ? dt-k/10 : 0;
  const x=e.vx*dt+dx*a, z=e.vz*dt+dz*a;
  e.vx+=dx*k; e.vz+=dz*k;
  return {x,z};
}
function updateEnt(e,dt){
  const def=e.def;e.t+=dt;if(e.hurt>0)e.hurt-=dt;
  const dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz);const day=skyDay();
  e.wantSp=0;e.dirx=e.dirz=0;let faceP=false;
  const inW=waterAt(e.x,e.y+.3,e.z);
  const playerLit=litAt(P.x,P.y,P.z);
  if(e.snatch&&snatchSteer(e,dt)){}
  else if(body106Recovering(e)&&!b106KO(e)){/* Keep stun clocks and physics running while the recovery pose owns movement. */e.wind=0;if(e.knT>0){e.knT=Math.max(0,e.knT-dt);if(!e.knT&&e.knWake){const wake=e.knWake;e.knWake=null;wake()}}if(e.stunT>0)e.stunT=Math.max(0,e.stunT-dt);if(e.brawl&&e.brawl.st==='stagger'){e.brawl.t-=dt;if(e.brawl.t<=0)e.brawl.st='guard'}}
  else if(typeof PALE_FEEDING!=='undefined'&&PALE_FEEDING.control(e,dist,dx,dz,dt,playerLit,day)){}
  else if(cbAI(e,dt)){}
  else if(e.type==='rabbit'||e.type==='deer'){
    const scared=dist<def.flee*dpEffects107(P).smell&&(P.sprint||dist<def.flee*.6*dpEffects107(P).smell||e.hurt>0||e.state==='flee');
    /* v111 claudeB [WILD110]: reachable wander targets and a clear flight line; physics72 adds look-ahead, steps and gait */
    if(scared){e.state='flee';e.stT=2.5;wildFlee110(e,P.x,P.z,def.speed*1.35,dt)}
    else{if(e.state==='flee'){e.stT-=dt;if(e.stT<=0)e.state='wander';else wildFlee110(e,P.x,P.z,def.speed,dt)}
      if(e.state!=='flee')wildWander110(e,def.speed*.45,dt)}
    if(dist>75)e.dead=true;
    if(!e.dead){physics72(e,dt);return}
  }else if(e.type==='wanderer'){
    const agg=tribe.agg;
    if(e.state==='hunt'&&(agg<.22||dist>48))e.state='watch';
    if(e.state!=='hunt'&&(agg>.55||e.angry>0)&&dist<46){e.state='hunt'}
    if(e.state==='wander'&&dist<30){e.state='watch';e.stT=0}
    if(day>.65&&e.state==='watch'&&agg<.5&&e.stT>6)e.state='leave';
    switch(e.state){
      case'wander':{e.stT-=dt;if(e.stT<=0){e.stT=2+Math.random()*3;const a=Math.random()*6.28;e.wx=Math.cos(a);e.wz=Math.sin(a)}steer(e,e.x+e.wx,e.z+e.wz,def.speed*.5,dt);break}
      case'watch':{e.stT+=dt;faceP=true;
        if(dist<12)steer(e,e.x-dx,e.z-dz,def.speed*.9,dt);
        else if(dist>19)steer(e,P.x,P.z,def.speed*.6,dt);
        else{const sx=-dz/dist,sz=dx/dist,dir=Math.sin(e.t*.25+e.rnd*9)>0?1:-1;steer(e,e.x+sx*dir,e.z+sz*dir,def.speed*.35,dt)}
        if(e.stT>45+e.rnd*35&&agg<.4)e.state='leave';break}
      case'leave':{steer(e,e.x-dx,e.z-dz,def.speed*.8,dt);if(dist>46||e.stT<-99)e.fade+=dt;if(e.fade>1.5)e.dead=true;break}
      case'hunt':{e.hostile=true;faceP=true;
        const edgeLit=playerLit&&dist<14;
        if(edgeLit){if(dist<7)steer(e,e.x-dx,e.z-dz,def.speed*.8,dt);else{const sx=-dz/dist,sz=dx/dist;steer(e,e.x+sx,e.z+sz,def.speed*.5,dt)}}
        else if(dist>1.7){steer(e,P.x,P.z,def.speed*1.25,dt)}
        else{e.wind+=dt;if(e.wind>.65){e.wind=0;if(dist<2.4)damagePlayer(9,'Pale Scout',e.x,e.z)}}
        if(dist>1.7)e.wind=Math.max(0,e.wind-dt);break}
    }
    if(e.state!=='hunt')e.hostile=false;
    if(agg>.55||e.state==='hunt'){}
  }else if(e.type==='husk'&&e.raid&&town.hall&&dist>16&&!e.retreat69){steer(e,town.hall.cx,town.hall.cz,def.speed*1.05,dt);if(day>.55&&sunFrac(Math.floor(e.x),Math.floor(e.y+1),Math.floor(e.z))>.5){e.fade+=dt;if(e.fade>3)e.dead=true}
  }else if(e.type==='husk'){
    if(day>.55&&!e.cave&&!e.watch&&sunFrac(Math.floor(e.x),Math.floor(e.y+1),Math.floor(e.z))>.5){e.fade+=dt;if(e.fade>3)e.dead=true}
    faceP=huskBrain(e,dist,dx,dz,dt,playerLit,day);
    if(dist>64)e.dead=true;
  }else if(e.type==='burster'){
    if(day>.55&&sunFrac(Math.floor(e.x),Math.floor(e.y+1),Math.floor(e.z))>.5){e.fade+=dt;if(e.fade>3)e.dead=true}
    const edgeLit=playerLit&&dist<12;faceP=dist<22;
    if(e.fuse>0){e.fuse+=dt;if(dist>5.2){e.fuse=0;}else if(e.fuse>1.7){explode(e);return}}
    else if(dist<3.3&&!edgeLit){e.fuse=.001;sfx.hiss()}
    if(e.fuse===0){if(dist<20&&!edgeLit){if(dist>2.5)steer(e,P.x,P.z,def.speed,dt)}else if(edgeLit&&dist<8)steer(e,e.x-dx,e.z-dz,def.speed*.6,dt)}
    if(dist>64)e.dead=true;
  }else if(e.type==='villager'){villagerAI(e,dt)}
  if(e.type==='villager'&&e.hidden){e.vx=e.vz=0;return}
  if(faceP||e._faceP)faceTo(e,dx,dz,e._faceP?12:6,dt);else if(e.dirx||e.dirz)faceTo(e,e.dirx,e.dirz,7,dt);e._faceP=false;
  // physics
  const sp=e.wantSp*(inW?.6:1);const person=!inW && (e.type==='villager'||e.type==='husk'||e.type==='wanderer');
  const travel=person ? npcTravel11410(e,sp,dt) : null;
  if(!travel){const k=1-Math.exp(-10*dt);e.vx+=(e.dirx*sp-e.vx)*k;e.vz+=(e.dirz*sp-e.vz)*k;}
  const travelY=npcStep1145(e,dt,inW);
  // don't walk into lit zones (hostiles)
  if((e.type==='husk'||e.type==='burster'||(e.type==='wanderer'))&&(e.dirx||e.dirz)){const nx=e.x+e.dirx*.8,nz=e.z+e.dirz*.8;if(litAt(nx,e.y,nz)&&!litAt(e.x,e.y,e.z)){e.vx=0;e.vz=0;if(travel)travel.x=travel.z=0}}
  const x0=e.x,z0=e.z,stance=e.onGround && e.vy<=0;
  moveBody(e,travel?travel.x:e.vx*dt,travelY,travel?travel.z:e.vz*dt,def.w,def.h);
  if(e.onGround||inW)stepAssist11410.delete(e);
  if((e.hitX||e.hitZ)&&e.onGround&&(e.dirx||e.dirz)){
    if(typeof hop837==='function')hop837(e);else e.vy=8*launchScale1145;
    if(person && e.vy>0)stepAssist11410.add(e);
  }
  if(person){
    // Advance the recorded gait only over actual supported travel.
    if(stance && e.onGround){
      const d=Math.hypot(e.x-x0,e.z-z0);
      if(d>0 && dt>0)e.anim+=d*gait104StrideK(d/dt,npcReach11410.get(e));
    }
  }else e.anim+=Math.hypot(e.vx,e.vz)*dt*((typeof gait99StrideK==='function')?gait99StrideK(Math.hypot(e.vx,e.vz)):(typeof HU!=='undefined'&&HU.strideK||2.6));
  if(e.y<-5){if(e.type==='villager'&&town.hall){e.x=town.hall.cx;e.z=town.hall.cz+2.5;e.y=town.hall.y+1;e.vy=0}else e.dead=true}
}
function explode(e){e.dead=true;const d=Math.hypot(P.x-e.x,P.z-e.z);burstCol(e.x,e.y+.8,e.z,[.95,.55,.2],S.reduce?10:22,6);burstCol(e.x,e.y+.8,e.z,[.3,.6,.5],S.reduce?6:12,5);noiseHit(.5,.3,500);
  if(d<4.4&&hasEnemies())damagePlayer(32*(1-d/4.8),'Spore Burster',e.x,e.z);caption('[pop] A Spore Burster popped')}
function attack(e){if(e.type==='villager'){openVillager(e);return}const h=held();const dmg=h&&h.kind==='tool'?h.tool.dmg:1;
  if(isCreative()&&!e.def.hostileKind&&(e.type==='rabbit'||e.type==='deer')){return}
  e.hp-=dmg;e.hurt=.3;if(e.type==='husk'){e.prov=40;e.sm='attack'}const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;e.vx+=dx/l*5;e.vz+=dz/l*5;if(e.onGround)e.vy=4.5*launchScale1145;sfx.hit();burstCol(e.x,e.y+e.def.h*.6,e.z,[.9,.8,.6],3,2);
  if(e.type==='wanderer'){tribe.agg=Math.min(1,tribe.agg+.3);e.angry=30}
  if(e.type==='rabbit'||e.type==='deer')e.state='flee';
  if(e.hp<=0){killEnt(e)}}
function killEnt(e){e.dead=true;burstCol(e.x,e.y+e.def.h*.5,e.z,[.8,.75,.7],8,3);
  try{if(typeof fireCombatEvent==='function'){const att=(typeof CB!=='undefined'&&CB&&CB.lock===e&&typeof P!=='undefined')?P:(typeof P!=='undefined'?P:null);fireCombatEvent('kill',hookCombatPayload102('kill',att,e,{surrendered:!!(e&&e.surr),lethal:true,type:e&&e.type||null}))}}catch(_){}
  if(isCreative())return;
  if(e.type==='rabbit')giveItem('raw_meat',1);else if(e.type==='deer'){giveItem('raw_meat',2);giveItem('fiber',1)}
  else if(e.type==='wanderer'){giveItem('fiber',2);if(Math.random()<.5)giveItem('coal',1);tribe.agg=Math.min(1,tribe.agg+.15)}
  else if(e.type==='husk'){giveItem('stick',1+((Math.random()*2)|0));if(Math.random()<.4)giveItem('fiber',1)}
  else if(e.type==='burster'){giveItem('coal',1+((Math.random()*2)|0))}}
// One spatial index per tick for the route followers. No serialised crowd state.
const footTraffic11410=new Map(), npcReach11410=new WeakMap();
function indexTraffic11410(people){
  footTraffic11410.clear();
  for(const e of people){
    if(e.type!=='villager'||!e.v||e.dead||e.hidden||e.v.sleeping||e.carried63)continue;
    const id=Math.floor(e.x/4)+Math.floor(e.z/4)*SX;
    let cell=footTraffic11410.get(id);
    if(!cell)footTraffic11410.set(id,cell=[]);
    cell.push(e);
  }
}
// Predict a crossing over the next second. Ease the pace only, so pathfinding
// retains ownership of doorways and destinations. Never stop a whole queue.
function crossingPace11410(e,speed){
  if(!e.onGround||e.flee||e.brawl||e.v.report||speed<=0||speed>2.75)return speed;
  const cell=Math.floor(e.x/4)+Math.floor(e.z/4)*SX;
  let slow=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    const near=footTraffic11410.get(cell+j*SX+i);if(!near)continue;
    for(const b of near){
      if(b===e||b.dead||b.hidden||Math.abs(e.y-b.y)>.75)continue;
      const x=b.x-e.x,z=b.z-e.z;
      if(x*x+z*z>16||x*e.dirx+z*e.dirz<=0)continue;
      const vx=e.dirx*speed-b.vx,vz=e.dirz*speed-b.vz;
      const t=(x*vx+z*vz)/Math.max(.001,vx*vx+vz*vz);
      if(t<=0||t>=1)continue;
      const gap=Math.hypot(x-vx*t,z-vz*t);
      if(gap>=1.2)continue;
      const rel=e.v.dna&&b.v.dna ? LIFE68.relations[pair68(e,b)]||0 : 0;
      const space=rel>=10?.76:rel<=-10?1.2:.96;
      if(gap>=space||!lawLOS(e.x,e.y+1,e.z,b.x,b.y+1,b.z))continue;
      const yieldMore=e.dirx*z-e.dirz*x>0;
      slow=Math.max(slow,(yieldMore?.48:.32)*(1-t*t)*(1-gap/space));
    }
  }
  return speed*(1-slow);
}
function updateEnts(dt){
  tribe.agg=Math.max(.05,tribe.agg-.004*dt*(P.hp>0?1:0));
  if(!hasEnemies())for(const e of ents)if(e.type==='wanderer'||e.type==='husk'||e.type==='burster')e.dead=true;
  indexTraffic11410(ents);
  for(const e of ents){if(!e.dead)updateEnt(e,dt)}
  for(let i=ents.length-1;i>=0;i--)if(ents[i].dead)ents.splice(i,1);
  updateSpawns(dt);updateParts(dt)}

/* ===================== ALERTS ===================== */
let alertT=0;
function updateAlerts(dt){alertT-=dt;if(alertT>0)return;alertT=.35;const el=$('#alert'),mood=$('#mood');
  if(!hasEnemies()){el.classList.add('hidden');mood.style.display='none';return}
  mood.style.display='block';mood.textContent='Tribe mood: '+(tribe.agg<.3?'calm':tribe.agg<.55?'wary':'hostile');
  if(!S.alerts){el.classList.add('hidden');return}
  let best=null,bd=1e9;for(const e of ents){if(e.dead)continue;if(!(e.hostile||e.type==='wanderer')||e.watch||e.creep)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd&&d<26){bd=d;best=e}}
  if(!best){el.classList.add('hidden');return}
  const dx=best.x-P.x,dz=best.z-P.z;const f=lookDir();const fl=Math.hypot(f[0],f[2])||1;const fx=f[0]/fl,fz=f[2]/fl;const fwd=(dx*fx+dz*fz)/bd,rt=(dx*-fz+dz*fx)/bd;
  const dir=fwd>.7?'ahead':fwd<-.7?'behind you':rt>0?'to your right':'to your left';
  const info=best.type==='wanderer'&&!best.hostile;
  el.className=info?'info':'';
  el.textContent=info?(best.def.label+' watching '+dir+' · '+Math.round(bd)+' m. Stay calm and they stay calm.'):(best.def.label+' '+dir+' · '+Math.round(bd)+' m. Light a campfire or lantern.')}

/* ===================== SKY / TIME ===================== */
function phaseOf(t){return t<.6?t*(.5/.6):.5+(t-.6)*(.5/.4)}
function skyDay(){return smooth(-.1,.25,Math.sin(phaseOf(tod)*6.28318))}
function skyState(){const s=Math.sin(phaseOf(tod)*6.28318),day=skyDay();const warm=Math.exp(-Math.pow(s/.2,2));
  const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  let top=mix3([.025,.04,.11],[.30,.56,.92],day),hor=mix3([.05,.07,.15],[.70,.84,.95],day);
  hor=[clamp(hor[0]+warm*.30,0,1),clamp(hor[1]+warm*.10,0,1),clamp(hor[2]-warm*.08,0,1)];top=[top[0]+warm*.06,top[1]+warm*.02,top[2]];
  let sc=mix3([.55,.66,1],[1,.97,.9],day);sc=[lerp(sc[0],1,warm*.3),lerp(sc[1],.78,warm*.4),lerp(sc[2],.6,warm*.5)];
  return{s,day,top,hor,sc,lvl:lerp(.17,1,day),warm}}

/* ===================== RENDER ===================== */
let enabledA=[];function enableAttrs(...ids){for(const i of enabledA)if(!ids.includes(i))gl.disableVertexAttribArray(i);for(const i of ids)if(!enabledA.includes(i))gl.enableVertexAttribArray(i);enabledA=ids}
let rScale=1;
function resize(){const dpr=window.devicePixelRatio||1;const q=S.quality;const sc=window.HHPhone1202?HHPhone1202.scale(q,dpr):(q===0?.65:q===1?Math.min(dpr,1.5):Math.min(dpr,2));let w=Math.max(2,Math.floor(innerWidth*sc)),h=Math.max(2,Math.floor(innerHeight*sc));
  const cap=q===2?4.2e6:2.6e6;if(w*h>cap){const f=Math.sqrt(cap/(w*h));w=Math.floor(w*f);h=Math.floor(h*f)}if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}rScale=w/innerWidth}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,200));
const FARS=[44,66,96];
let camEx=0,camEy=0,camEz=0;
function setFogU(p,near,far,col){gl.uniform3f(p.u.uFogCol,col[0],col[1],col[2]);gl.uniform1f(p.u.uFogNear,near);gl.uniform1f(p.u.uFogFar,far);gl.uniform1f(p.u.uSat,S.soft)}
function render(){if(CAS.on){renderCAS();return}if(IN.on){renderInterior();return}
  const W=cv.width,H=cv.height;gl.viewport(0,0,W,H);
  const sk=darkHouseLight110(skyState());const uw=bmOn?false:P.headWater;const BC=bmOn?bmCam():null;
  const far=bmOn?Math.max(200,bm.dist*2.9):(FARS[S.dist]||66);let fogNear=bmOn?far*.7:far*.42,fogFar=far,fogCol=sk.hor;if(WX.fog>.01){const m=bmOn?.35:1;fogNear*=1-WX.fog*.7*m;fogFar*=1-WX.fog*.5*m}
  // A directed shot can bring the marine layer in close. Never change the save's weather.
  if(typeof C117!=='undefined'&&C117.depth&&C117.stage?.marine16){
    const mist=C117.stage.marine16;fogNear=mist.near;fogFar=mist.far;fogCol=mist.color;
  }
  if(uw){fogNear=.5;fogFar=24;fogCol=[.09*(.3+.7*sk.day),.28*(.3+.7*sk.day),.46*(.3+.7*sk.day)]}
  const bob=(!S.reduce&&P.onGround&&!bmOn)?(P.bobY16??Math.sin(P.bob)*.035):0;
  let CY=bmOn?BC.yaw:P.yaw+(VB.ky||0),CP=bmOn?BC.pitch:P.pitch+(VB.kp||0);
  if(bmOn){camEx=BC.ex;camEy=BC.ey;camEz=BC.ez}else{camEx=P.x;camEy=feetVis()+P.eye+bob-VB.dip;camEz=P.z}
  {const c=(typeof cinematicFrame69==='function'?cinematicFrame69():null)||(typeof fightFrame106==='function'?fightFrame106():null)/* v106 claudeA: the fight camera */;if(c){camEx=c.x;camEy=c.y;camEz=c.z;CY=c.yaw;CP=c.pitch}else if(typeof cameraFrame63==='function')cameraFrame63()}
  const asp=bmOn?innerWidth/innerHeight:W/H;const fovy=bmOn?BM_FOV:camFovY(asp)*(typeof C117!=='undefined'&&C117.depth&&C117.stage?.lens16||1);
  if(bmOn&&S.parallel62)townProjection62(mProj,asp,.1,600);else persp(mProj,fovy,asp,bmOn?Math.max(.6,bm.dist*.02):.08,bmOn?Math.max(300,far*1.2):300);if(typeof cinematicShift69==='function')mProj[8]+=cinematicShift69(asp);const vb=viewM(mView,camEx,camEy,camEz,CY,CP);mmul(mVP,mProj,mView);frusUpdate(mVP);
  viewM(mVr,0,0,0,CY,CP);mmul(mVPs,mProj,mVr);
  gl.clearColor(fogCol[0],fogCol[1],fogCol[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  // sky
  if(!uw){gl.disable(gl.DEPTH_TEST);gl.useProgram(progS.p);enableAttrs(progS.a.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.vertexAttribPointer(progS.a.aQ,2,gl.FLOAT,false,0,0);
    gl.uniform3fv(progS.u.uF,vb.f);gl.uniform3fv(progS.u.uR,vb.r);gl.uniform3fv(progS.u.uU,vb.u);gl.uniform1f(progS.u.uTan,Math.tan(fovy/2));gl.uniform1f(progS.u.uAsp,asp);
    gl.uniform3fv(progS.u.uTop,sk.top);gl.uniform3fv(progS.u.uHor,sk.hor);if(typeof sea16Sky==='function')sea16Sky(sk,fogFar/far);gl.drawArrays(gl.TRIANGLES,0,6);
    // stars / sun / moon
    gl.useProgram(progP.p);enableAttrs(progP.a.aDir);gl.uniformMatrix4fv(progP.u.uVP,false,mVPs);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const nightA=1-smooth(-.05,.2,sk.s);
    if(nightA>.02){gl.bindBuffer(gl.ARRAY_BUFFER,starBuf);gl.vertexAttribPointer(progP.a.aDir,3,gl.FLOAT,false,0,0);gl.uniform1f(progP.u.uSize,Math.min(maxPt,Math.max(1.5,2*rScale)));gl.uniform4f(progP.u.uCol,1,1,.92,nightA*.85);gl.drawArrays(gl.POINTS,0,170)}
    const a=phaseOf(tod)*6.28318;const sd=[Math.cos(a),Math.sin(a),.3];const sl=Math.hypot(...sd);sd[0]*=100/sl;sd[1]*=100/sl;sd[2]*=100/sl;
    gl.bindBuffer(gl.ARRAY_BUFFER,pointBuf);gl.vertexAttribPointer(progP.a.aDir,3,gl.FLOAT,false,0,0);
    if(sd[1]>-8){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(sd),gl.DYNAMIC_DRAW);gl.uniform1f(progP.u.uSize,Math.min(maxPt,60*rScale));gl.uniform4f(progP.u.uCol,1,.93+.05*(1-sk.warm),.7+.2*(1-sk.warm),1);gl.drawArrays(gl.POINTS,0,1)}
    if(sd[1]<8){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-sd[0],-sd[1],-sd[2]]),gl.DYNAMIC_DRAW);gl.uniform1f(progP.u.uSize,Math.min(maxPt,42*rScale));gl.uniform4f(progP.u.uCol,.86,.9,1,.95);gl.drawArrays(gl.POINTS,0,1)}
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST)}
  // terrain
  gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);
  /* v106 codex: the cold, unlit house still needs readable belongings in its reel. To claudeA. */const amb=.09+S.bright*.34+(darkHouseKey110() ? .16 : 0)+(HH.shots16?HH.shots16.moon(sk.lvl):0);
  gl.useProgram(progT.p);enableAttrs(progT.a.aPos,progT.a.aUV,progT.a.aL);
  gl.uniformMatrix4fv(progT.u.uVP,false,mVP);gl.uniform3f(progT.u.uCam,camEx,camEy,camEz);if(progT.uCamF)gl.uniform3f(progT.uCamF,camEx,camEy,camEz);/* it was set only for the water, so the land read the mirror picture's camera from the pass before */gl.uniform1i(progT.u.uTex,0);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.uniform3fv(progT.u.uSkyCol,sk.sc);gl.uniform1f(progT.u.uSkyLevel,sk.lvl);gl.uniform1f(progT.u.uAmb,amb);gl.uniform1f(progT.u.uAlpha,1);gl.uniform1f(progT.u.uCut,.5);gl.uniform4f(progT.u.uClip,bm.fx,bm.fz,(bmOn&&bm.clipY<900)?30:0,bm.clipY);setFogU(progT,fogNear,fogFar,fogCol);
  const fwd=vb.f;const vis=[];
  shBind();for(const c of chunks){if(!c.built)continue;const x0=c.cx*CH,z0=c.cz*CH;if(!bmOn){const mx=x0+8-camEx,mz=z0+8-camEz;if(mx*mx+mz*mz>Math.pow(HH.routes1208?HH.routes1208.terrainFar(far):far+14,2))continue}if(!frusBox(x0,-2,z0,x0+CH,SY,z0+CH))continue;vis.push(c)}
  const drawM=(m)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.vertexAttribPointer(progT.a.aPos,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(progT.a.aUV,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(progT.a.aL,3,gl.FLOAT,false,32,20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElements(gl.TRIANGLES,m.n,m.idx32?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0)};
  for(const c of vis){const m=lodPick(c);if(m)drawM(m)}try{seaFloor(drawM)}catch(_){}
  drawRoadMesh();
  drawDeco(vis,sk,amb,fogNear,fogFar,fogCol);
  PF.L={sk,amb,fogNear,fogFar,fogCol};
  if(!drawTreesI(far,sk,amb,fogNear,fogFar,fogCol)){
  // Tapered trunks are drawn from the same editable log columns used by gameplay.
  if(treeCanopies.length){
    gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,trunkBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
    gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);
    for(const tr of treeCanopies){const dx=tr.x-camEx,dz=tr.z-camEz;if(dx*dx+dz*dz>(far+8)*(far+8))continue;const tx=Math.floor(tr.x),tz=Math.floor(tr.z);if(get(tx,tr.y+1,tz)!==LOG)continue;let tall=0;for(let yy=1;yy<=tr.h&&get(tx,tr.y+yy,tz)===LOG;yy++)tall++;if(!tall)continue;setTRS(tA,tr.x,tr.y,tr.z,0,1,tall,1);gl.uniformMatrix4fv(progE.u.uModel,false,tA);const bark=.88+tr.seed*.18;gl.uniform4f(progE.u.uColor,.34*bark,.22*bark,.115*bark,1);gl.drawArrays(gl.TRIANGLES,0,trunkV.length/6)}gl.enable(gl.CULL_FACE);
  }
  // Rounded, softly faceted tree crowns give the landscape a less voxel-like silhouette.
  if(treeCanopies.length){
    gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,crownBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
    gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);
    const season=Math.floor(((Math.max(1,dayCount)-1)%32)/8); // spring, summer, autumn, winter
    for(const tr of treeCanopies){const dx=tr.x-camEx,dz=tr.z-camEz;if(dx*dx+dz*dz>(far+8)*(far+8))continue;if(!treeHasCrown(tr))continue;
      const size=.91+tr.seed*.19;
      if(tr.pine){for(let tier=0;tier<3;tier++){const f=(1-tier*.22)*size;setTRS(tA,tr.x,tr.y+tr.h*.52+tier*tr.h*.17,tr.z,0,1.05*f,tr.h*.34*size,1.05*f);gl.uniformMatrix4fv(progE.u.uModel,false,tA);const sh=.86+tier*.045+(tr.seed-.5)*.12;const pinePal=tr.seed>.66?[.12,.30,.12]:[.15,.36,.16];gl.uniform4f(progE.u.uColor,pinePal[0]*sh,pinePal[1]*sh,pinePal[2]*sh,1);if(foliageVisibility64(tA[12],tA[13],tA[14],tA[0],tA[5],tA[10])>.5)gl.drawArrays(gl.TRIANGLES,0,crownV.length/6)}}
      else{const s=tr.seed,green=.9+s*.18;const seasonal=[[.23,.43,.17],[.16,.39,.13],[.48,.30,.10],[.30,.34,.25]][season];const palette=season===2?(s<.34?[.57,.28,.10]:s<.68?[.68,.38,.12]:[.49,.36,.14]):season===3?(s<.5?[.27,.32,.25]:[.36,.34,.27]):s<.34?seasonal:[seasonal[0]+.035,seasonal[1]+.01,seasonal[2]];const lobes=[[0,tr.h-.8,0,1.65,1.55,1.6],[.82,tr.h-1.15,.18,1.22,1.25,1.2],[-.72,tr.h-1.25,-.22,1.25,1.2,1.25],[.05,tr.h-.25,.58,1.22,1.15,1.18]];for(let j=0;j<lobes.length;j++){if(season===3&&j>1)continue;const q=lobes[j],winterScale=season===3?.82:1;setTRS(tA,tr.x+q[0]*size* winterScale,tr.y+q[1],tr.z+q[2]*size*winterScale,0,q[3]*size*winterScale,q[4]*size*winterScale,q[5]*size*winterScale);gl.uniformMatrix4fv(progE.u.uModel,false,tA);const shade=green*(1-j*.055)*(season===3?.92:1);gl.uniform4f(progE.u.uColor,palette[0]*shade,palette[1]*shade,palette[2]*shade,1);if(foliageVisibility64(tA[12],tA[13],tA[14],tA[0],tA[5],tA[10])>.5)gl.drawArrays(gl.TRIANGLES,0,crownV.length/6)}}
    }gl.enable(gl.CULL_FACE);
  }
  // Player-planted saplings are tiny modeled trees, not full-size bush blocks.
  if(treeSaplings.length){
    gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);
    gl.bindBuffer(gl.ARRAY_BUFFER,trunkBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
    for(const sap of treeSaplings){const x=Math.floor(sap.x),z=Math.floor(sap.z),g=groundY(x,z),dx=sap.x-camEx,dz=sap.z-camEz;if(g<0||dx*dx+dz*dz>(far+6)*(far+6))continue;setTRS(tA,sap.x,g,sap.z,0,.16,.48,.16);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.32,.21,.11,1);gl.drawArrays(gl.TRIANGLES,0,trunkV.length/6)}
    gl.bindBuffer(gl.ARRAY_BUFFER,crownBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
    for(const sap of treeSaplings){const x=Math.floor(sap.x),z=Math.floor(sap.z),g=groundY(x,z),dx=sap.x-camEx,dz=sap.z-camEz;if(g<0||dx*dx+dz*dz>(far+6)*(far+6))continue;setTRS(tA,sap.x,g+.52,sap.z,0,.34,.42,.34);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.19,.43,.15,1);if(foliageVisibility64(tA[12],tA[13],tA[14],tA[0],tA[5],tA[10])>.5)gl.drawArrays(gl.TRIANGLES,0,crownV.length/6)}gl.enable(gl.CULL_FACE);
  }
  }
  // Smooth gable overlays hide the stepped block profile on finished, automatically grown homes.
  // Gameplay roof blocks are intentionally retained underneath for shelter detection and editing.
  if(typeof lots!=='undefined'&&lots.length){
    gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,gableRoofBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
    gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);
    for(const lot of lots){if(lot.state!=='done'||lot.key!=='home'||houseSkinned(lot)||(lot.plan==='isl_round'||specialHouse1205(lot))/* v113 claudeA: round houses wear islMesh81, not a gable */)continue;const cx=lot.x+(lot.rot%2?lot.D:lot.W)*.5,cz=lot.z+(lot.rot%2?lot.W:lot.D)*.5,dx=cx-camEx,dz=cz-camEz;if(dx*dx+dz*dz>(far+12)*(far+12))continue;
      const rot=(lot.rot%2)?Math.PI*.5:0;setTRS(tA,cx,lot.y+4.02,cz,rot,lot.W+2,2.85,lot.D+2);gl.uniformMatrix4fv(progE.u.uModel,false,tA);
      const tone=lot.level===3?[.31,.34,.39,1]:lot.level===2?[.39,.26,.19,1]:[.46,.32,.20,1];gl.uniform4fv(progE.u.uColor,tone);gl.drawArrays(gl.TRIANGLES,0,gableRoofV.length/6);
      // A small stone chimney beside the ridge makes homes easier to read at a glance.
      gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
      const chx=cx+(lot.rot%2?0:(lot.W*.19)),chz=cz+(lot.rot%2?(lot.D*.19):0);setTRS(tA,chx,lot.y+5.9,chz,rot,.34,1.45,.34);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.43,.41,.37,1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6);
      gl.bindBuffer(gl.ARRAY_BUFFER,gableRoofBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
    }gl.enable(gl.CULL_FACE);
  }
  // Crisp timber window surrounds and a low stone foundation make finished houses read as built architecture.
  if(houseTrimVersion!==worldVer)buildHouseTrim();
  if(houseTrimWoodCount||houseTrimStoneCount){
    gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,fogNear,fogFar,fogCol);ident(tA);gl.uniformMatrix4fv(progE.u.uModel,false,tA);
    if(houseTrimStoneCount){gl.bindBuffer(gl.ARRAY_BUFFER,houseTrimStoneBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);gl.uniform4f(progE.u.uColor,.36,.34,.30,1);gl.drawArrays(gl.TRIANGLES,0,houseTrimStoneCount)}
    if(houseTrimWoodCount){gl.bindBuffer(gl.ARRAY_BUFFER,houseTrimWoodBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);gl.uniform4f(progE.u.uColor,.29,.18,.095,1);gl.drawArrays(gl.TRIANGLES,0,houseTrimWoodCount)}
  }
  drawHouses(sk,amb,fogNear,fogFar,fogCol);
  // entities
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,amb);setFogU(progE,fogNear,fogFar,fogCol);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const base=tC,part=tD;
  for(const e of ents){if(e.dead||e.hidden)continue;const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz>(far+6)*(far+6))continue;if(!entVisible(e))continue;
    const mdl=MODELS[e.type];if(!mdl)continue;const sunF=sunFrac(Math.floor(e.x),Math.floor(e.y+1),Math.floor(e.z));const bl=blight[IDX(clamp(Math.floor(e.x),0,SX-1),clamp(Math.floor(e.y+.5),0,SY-1),clamp(Math.floor(e.z),0,SZ-1))]/10;
    gl.uniform1f(progE.u.uSunF,sunF);gl.uniform1f(progE.u.uBL,bl);
    const fadeA=e.fade>0?Math.max(0,1-e.fade/(e.type==='wanderer'?1.5:3)):1;
    const pulse=e.type==='burster'&&e.fuse>0?1+e.fuse*.16:1;
    const mvf=Math.min(1,Math.hypot(e.vx,e.vz)/1.5);
    // shadow
    if(e.onGround&&fadeA>.5){if(typeof softShadow==='function'&&!e.hidden)softShadow(e.x,e.y,e.z,Math.max(.32,e.def.w*1.2),e.def.h||1.7);else{setTRS(tA,e.x,e.y+.03,e.z,0,e.def.w*2.4,.02,e.def.w*2.4);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,0,0,0,.28);gl.uniform1f(progE.u.uEmit,1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
    if(isHumanoid63(e)){drawHumanoid63(e,mvf,fadeA,sunF,bl);HU.skipE=false;continue;}
    if((e.fauna72||e.type==='rabbit'||e.type==='deer')&&typeof faunaDrawHook72==='function'&&faunaDrawHook72(e,mvf,fadeA))continue;
    {const cs=e.v&&e.v.age!==undefined&&e.v.age<13?.62+e.v.age*.03:pulse;setTRS(base,e.x,e.y,e.z,e.yaw,cs,cs,cs);if(e.down72&&typeof downBase72==='function')downBase72(base,e)}
    for(const p of mdl){let rx=0,pivot=false;
      if(p.sw!==undefined||p.fix!==undefined||p.arm){pivot=true;rx=p.fix!==undefined?p.fix:(p.sw?Math.sin(e.anim)*.85*p.sw*mvf:0);if(p.arm&&e.type==='wanderer'&&e.state==='hunt'&&e.wind>0)rx=-1.7+Math.sin(e.wind*10)*.3;if(p.arm&&e.working)rx=-1.1+Math.sin(e.t*8+(p.sw||0))*.6}
      transM(tA,p.p[0],p.p[1],p.p[2]);rotXm(tB,rx);mmul(part,tA,tB);
      setTRS(tA,0,pivot?-p.s[1]/2:0,0,0,p.s[0],p.s[1],p.s[2]);mmul(tB,part,tA);mmul(tA,base,tB);
      let c=p.c;if(p.tint===1&&e.tint)c=e.tint;else if(p.tint===2&&e.hatc)c=e.hatc;if(e.hurt>0&&!p.em)c=[Math.min(1,c[0]+.5),c[1]*.6,c[2]*.6];
      else if(e.type==='burster'&&e.fuse>0&&!S.reduce&&!p.em&&Math.sin(e.fuse*22)>0)c=[Math.min(1,c[0]+.4),Math.min(1,c[1]+.4),Math.min(1,c[2]+.4)];
      gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],fadeA);gl.uniform1f(progE.u.uEmit,p.em?1:0);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
  if(typeof flushSoftShadows==='function')flushSoftShadows();flushHumans();drawRigs();
  // Physical resource drops: logs are elongated and bark-colored; stones and ore are compact chunks.
  gl.uniform1f(progE.u.uEmit,0);
  for(const d of worldDrops){if(HH.drop16&&HH.drop16.draws(d))continue;const dx=d.x-camEx,dz=d.z-camEz;if(dx*dx+dz*dz>(far+5)*(far+5))continue;
    if(d.id==='log'){const lean=Math.sin(d.rot)*.08;setTRS(tA,d.x,d.y,d.z,d.rot,.94,.16,.17);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.34,.19,.085,1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6);setTRS(tA,d.x+Math.cos(d.rot)*.46,d.y+.005,d.z-Math.sin(d.rot)*.46,d.rot,.07,.145,.145);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.68,.49,.27,1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6);setTRS(tA,d.x-Math.cos(d.rot)*.46,d.y+.005,d.z+Math.sin(d.rot)*.46,d.rot,.07,.145,.145);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.59,.39,.20,1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
    else{setTRS(tA,d.x,d.y,d.z,d.rot,.23,.18,.22);gl.uniformMatrix4fv(progE.u.uModel,false,tA);const c=d.id==='coal'?[.17,.17,.19,1]:d.id==='iron_raw'?[.55,.43,.37,1]:[.48,.49,.47,1];gl.uniform4fv(progE.u.uColor,c);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
  }
  drawProps();drawAmbient(PF.L);
  // particles
  for(const p of parts){setTRS(tA,p.x,p.y,p.z,0,p.s,p.s,p.s);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,p.c[0],p.c[1],p.c[2],Math.min(1,p.life*3));gl.uniform1f(progE.u.uEmit,0);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
  if(bmOn)drawGhostsAndMoods();else drawGPProp();
  // target outline + crack
  {const cr=document.getElementById('cross');if(cr){const pr=(mineKey>=0&&mineNeed>0)?clamp(mineT/mineNeed,0,1):0;cr.style.setProperty('--pr',(pr*100).toFixed(1)+'%');cr.classList.toggle('busy',pr>0);cr.classList.toggle('aim',!!(tgt&&!tgt.none&&(tgt.prop||tgtEnt)))}}

  // water
  gl.useProgram(progT.p);enableAttrs(progT.a.aPos,progT.a.aUV,progT.a.aL);gl.depthMask(false);gl.uniform1f(progT.u.uAlpha,uw?.5:.66);gl.uniform1f(progT.u.uCut,0);gl.uniform1f(progT.uT,(performance.now()/1000)%600);gl.uniform3f(progT.uCamF,camEx,camEy,camEz);
  HH.canoe18?.waterBegin?.(progT);
  if(!uw){const t=sk.top,h=sk.hor;setFogU(progT,fogNear,fogFar,typeof sea16Water==='function'&&sea16Water(sk,far)?fogCol:[t[0]*.45*.65+h[0]*.35,t[1]*.65*.65+h[1]*.35,t[2]*.8*.65+h[2]*.35])}{let tOff=0;try{tOff=typeof tideOff1125==='function'?tideOff1125():0}catch(_){}if(tOff){const M=TIDE_VP1125||(TIDE_VP1125=new Float32Array(16));M.set(mVP);for(let i=0;i<4;i++)M[12+i]+=M[4+i]*tOff;gl.uniformMatrix4fv(progT.u.uVP,false,M)}/* the sea's reflection is read from unit 5 (031, L116); skinned bones (023) and cave rock (055zzs) borrow that unit in the same frame, and the water was painted with them in coloured bands (fix, 23 Dec) */if(!window.__skipWt)try{gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,L116.rfOk&&!L116.refl?L116.rfTex:null);gl.activeTexture(gl.TEXTURE0)}catch(_){}HH.shore16?.water(progT,null,uw);if(!window.__skipWt)for(const c of vis)if(c.wt)drawM(c.wt);try{if(!window.__skipWt)seaRing(drawM)}catch(_){}try{if(!window.__skipWt&&typeof tideSheet1125==='function')tideSheet1125(drawM)}catch(_){}HH.shore16?.water(progT,window.__skipWt?()=>{}:drawM,uw);/* the waves at the shore, 055zzzzz2b */HH.canoe18?.waterEnd?.(progT,drawM);if(tOff)gl.uniformMatrix4fv(progT.u.uVP,false,mVP)}if(!uw)setFogU(progT,fogNear,fogFar,fogCol);
  gl.depthMask(true);
  if(bmOn)drawOverlays();drawBPOverlay();if(!bmOn)drawViewModel(vb,sk,amb,fogNear,fogFar,fogCol);
  gl.disable(gl.BLEND);
  $('#under').style.display=uw?'block':'none';
}

/* ===================== HUD / UI ===================== */
const toastEls={};
function toast(key,text,ms){const box=$('#toast');let el=toastEls[key];if(el&&el.parentNode){el.textContent=text;clearTimeout(el._t)}else{el=document.createElement('div');el.className='toast';el.textContent=text;box.appendChild(el);toastEls[key]=el}
  el._t=setTimeout(()=>{el.remove();delete toastEls[key]},ms||2200);while(box.children.length>3){box.firstChild.remove()}}
function refreshHotbar(){const hb=$('#hotbar');hb.innerHTML='';
  for(let i=0;i<8;i++){const id=hotbar[i];const b=document.createElement('button');b.className='slot'+(i===sel?' sel':'');const ok=id&&(isCreative()||inv[id]);if(!ok)b.classList.add('empty');
    if(id){b.appendChild(iconImg(id));if(!isCreative()&&ITEMS[id].kind!=='tool'){const n=document.createElement('b');n.textContent=inv[id]||0;b.appendChild(n)}}
    b.addEventListener('pointerdown',e=>{e.preventDefault();audioInit();if(sel===i&&!inMenu&&!CB.holster){openBag()}else{cbSetSel(i);sfx.ui()}});hb.appendChild(b)}
  const h=held();const lbl=h?h.label:'';if(lbl&&running)caption2(lbl)}
let capHold=0;function caption2(t){}
const stEls={hp:$('#st-hp'),food:$('#st-food'),water:$('#st-water'),stam:$('#st-stam')};
function setBar(el,v){const u=el.querySelector('u');const w=clamp(v,0,100).toFixed(0)+'%';if(u.style.width!==w)u.style.width=w;el.classList.toggle('low',v<25)}
let clockT=0;
function fmtT(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function updateHUD(dt){
  setBar(stEls.hp,P.hp);setBar(stEls.food,P.hunger);setBar(stEls.water,P.thirst);setBar(stEls.stam,P.stam);
  clockT-=dt;if(clockT>0)return;clockT=.5;updateTownChip();
  const hr=(phaseOf(tod)*24+6)%24,hh=Math.floor(hr),mm=Math.floor((hr-hh)*60);const dl=S.dayLen*60;
  let nxt;const night=skyDay()<.3;
  if(S.cycle==='day')nxt='Always daytime';else if(timeFrozen)nxt='Time paused';else if(tod<.6)nxt='Dusk in '+fmtT((.6-tod)*dl);else nxt='Dawn in '+fmtT((1-tod)*dl);
  $('#clock').innerHTML=(night?'Night ':'Day ')+dayCount+' · '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+'<small>'+(town.hall?calTag()+' · ':'')+nxt+'</small>'}
/* goals */
const GOALS=[
 {id:'crate',txt:'Open the cask that came off the ship (aim and press USE)',done:()=>G.crate},
 {id:'log',txt:'Gather wood: hold INTERACT on a tree trunk',done:()=>G.log>0},
 {id:'planks',txt:'Open Bag > Craft and make planks',done:()=>G.planks},
 {id:'bench',txt:'Craft a workbench and place it',done:()=>G.bench},
 {id:'axe',txt:'Craft an axe at the workbench',done:()=>G.axe},
 {id:'fire',txt:'Craft and place a campfire. Dark things avoid light.',done:()=>G.fire},
 {id:'tv',txt:'Hold Menu to open Town View, the overhead city view',done:()=>G.tv},
 {id:'road',txt:'Lay a road with the Roads tool',done:()=>G.road},
 {id:'zone',txt:'Paint a Homes zone beside the road',done:()=>G.zone},
 {id:'lot',txt:'Give the stockpile wood and stone (Town > Stockpile) and a house will grow',done:()=>G.lot},
 {id:'vill',txt:'Welcome your first villager',done:()=>G.vill},
 {id:'post',txt:'Give villagers work: a Woodcutter Post (Services) or a Fields zone',done:()=>G.post},
 {id:'eat',txt:'Find food: berries, rabbits, deer. Cook meat on the campfire.',done:()=>G.eat},
 {id:'hamlet',txt:'Grow to a Hamlet (4 villagers)',done:()=>G.hamlet},
 {id:'svc',txt:'Place a Village Well in Services so homes have water',done:()=>G.svc},
 {id:'house',txt:'Build your own house: Build > Room, Roof, then Furnish a bed',done:()=>G.built&&G.furn>=1},
 {id:'bpl',txt:'Open the Survival Guide and place a Lean-to or Log Cabin blueprint, then add logs',done:()=>G.bpl},
 {id:'ward',txt:'Paint a ward with the Wards tool and give it a policy',done:()=>G.ward},
 {id:'clean',txt:'Keep the air clean: add a Refuse Pit or an Orchard Grove',done:()=>G.clean},
 {id:'campus',txt:'Found the Collegium: build a Chancellor\'s Hall (Services > Campus)',done:()=>G.campus},
 {id:'sleep',txt:'Sleep through a night in a bed',done:()=>G.sleep},
 {id:'mood',txt:'Reach an average villager mood of 70',done:()=>G.mood},
 {id:'village',txt:'Grow to a Village (12 villagers)',done:()=>G.village}];
const goalDone={};let goalMin=innerHeight<460;
function renderGoals(){const el=$('#goals');if(isCreative()||(tut.on&&!tut.done)){el.classList.add('hidden');return}el.classList.remove('hidden');el.classList.toggle('min',goalMin);
  const pend=GOALS.filter(g=>!g.done()).slice(0,3);const doneN=GOALS.filter(g=>g.done()).length;
  el.innerHTML='<h4><span>GOALS '+doneN+'/'+GOALS.length+'</span><span id="gmin" style="cursor:pointer;pointer-events:auto">'+(goalMin?'+':'−')+'</span></h4>'+(pend.length?pend.map(g=>'<div class="g">'+g.txt+'</div>').join(''):'<div class="g done">All milestones done. Keep growing the town, explore the caves, or just enjoy it.</div>');
  const m=$('#gmin');if(m)m.onpointerdown=e=>{e.preventDefault();goalMin=!goalMin;renderGoals()}}
function checkGoals(){let ch=false;for(const g of GOALS){const d=!!g.done();if(d&&!goalDone[g.id]){goalDone[g.id]=1;ch=true;if(!isCreative()){sfx.chime();toast('goal','Goal complete: '+g.txt.split(/[.:(]/)[0],3000)}}}
  renderGoals()}
function onInvChange(){checkGoals();if(bagOpen)renderBag()}

/* ===================== SCREENS ===================== */
const scr=$('#screen');
/* A new screen owns its delegated handler. A button that replaced its screen
   cannot bubble into the next screen's handler and immediately dismiss it. */
scr.addEventListener('click',e=>{if(!scr.contains(e.target))e.stopImmediatePropagation()});
function showScreen(html,full){scr.onclick=null;scr.className=full?'full':'';scr.innerHTML=html;scr.classList.remove('hidden');scr.scrollTop=0}
function hideScreen(){scr.classList.add('hidden');scr.innerHTML=''}
function setHud(on){$('#hud').classList.toggle('hidden',!on||bmOn);$('#tv').classList.toggle('hidden',!(on&&bmOn));const tch=S.touch==='on'||(S.touch==='auto'&&(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0));$('#touch').classList.toggle('hidden',!(on&&tch));$('#look').style.pointerEvents=on?'auto':'none'}
const tog=(id,v)=>`<button class="tog${v?' on':''}" data-t="${id}" aria-label="toggle"></button>`;
function titleScreen(){inMenu=true;paused=true;running=false;setHud(false);const has=slotUsed(curSlot);
  showScreen(`<div class="panel"><h1>Esmaru: Those Who Come Home</h1><p class="sub">A first-person life on Valle de la Ceniza. You are the colony's steward: build a town, survive the nights, or follow First Light — the story of Lisuna and the ship from Castile in 1495.</p>
  ${has?'<button class="btn pri" data-a="continue">Continue your world<small>Pick up the world saved on this device.</small></button>':''}
  <button class="btn ${has?'':'pri'}" data-a="new-creative">Creative mode<small>Build and furnish freely. Unlimited materials and coin, no hunger, no raids.</small></button>
  <button class="btn sm" data-a="settings">Settings</button><button class="btn sm" data-a="how">How to play</button>
  </div>`,true);
  scr.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;audioInit();sfx.ui();const k=a.dataset.a;
    if(k==='continue')startGame(null,true);else if(k==='new-creative')startGame('creative');
    else if(k==='settings')settingsScreen(titleScreen);else if(k==='how')howScreen(titleScreen)}}
function howScreen(back){return HH.routes1208.help(back)}
function settingsScreen(back){
  const sl=(k,lo,hi,st)=>`<input type="range" data-s="${k}" min="${lo}" max="${hi}" step="${st}" value="${S[k]}">`;
  const sel=(k,opts)=>`<select data-s="${k}">${opts.map(o=>`<option value="${o[0]}"${String(S[k])===String(o[0])?' selected':''}>${o[1]}</option>`).join('')}</select>`;
  const row=(l,sm,c)=>`<div class="row"><label>${l}${sm?`<small>${sm}</small>`:''}</label>${c}</div>`;
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Settings</h2><button class="btn sm" data-a="back">Back</button></div>
  <h3>Comfort and senses</h3>
  ${row('Reduce motion and effects','No head bob, no screen flash, fewer particles, gentler blinking',tog('reduce',S.reduce))}
  ${row('Sound volume','',sl('volume',0,1,.05))}
  ${row('Sound captions','Short text for important sounds',tog('captions',S.captions))}
  ${row('Island soundtrack','Adaptive folk score: home, night and danger',tog('music',S.music))}
  ${row('Island wildlife and nature','Birds, insects, frogs, leaves and nearby animals',tog('soundscape',S.soundscape!==false))}
  ${row('Pale voices','Breathing, broken calls and screams',tog('paleVoices',S.paleVoices!==false))}
  ${row('Story sounds','Doors, supper, writing and remembrance',tog('storyAudio',S.storyAudio!==false))}
  ${row('Brightness','Raises light in dark places',sl('bright',0,1,.05))}
  ${row('Color softness','Lower is more muted',sl('soft',.45,1.1,.05))}
  ${row('Enemy and tribe alerts','Text warning with direction and distance',tog('alerts',S.alerts))}
  <h3>Controls</h3>
  ${row('Look sensitivity','',sl('sens',.4,2.2,.1))}
  ${row('Field of view','How wide you see in first person. Narrow looks less stretched on wide phones',sel('fovH',[[80,'Narrow'],[92,'Normal'],[104,'Wide']]))}
  ${row('Interface size','',sl('ui',.8,1.5,.05))}
  ${row('Left-handed layout','Swaps the stick and buttons',tog('lefty',S.lefty))}
  ${row('Auto-jump','Steps up single blocks for you',tog('autojump',S.autojump))}
  ${row('Screen gestures','Tap the view to interact or collect nearby loose resources, hold still to harvest trees, plants, crops, crates, or ore',tog('gestures',S.gestures))}${row('Gentle start','Slower hunger, half damage and safe nights for the first three days of a new game',tog('gentle',S.gentle!==false))}<h3>Cheats</h3>${row('Zones build themselves','Every zoned plot fills with a building at once. No waiting, demand, materials or level needed',tog('cheatBuild',S.cheatBuild))}${row('Villagers move in at once','Empty homes fill straight away',tog('cheatMoveIn',S.cheatMoveIn))}${row('Endless coin','The treasury and your purse never run out',tog('cheatCoin',S.cheatCoin))}${row('Unlock everything','All buildings, roads and plans are open from the start',tog('cheatUnlock',S.cheatUnlock))}
  ${row('On-screen touch controls','',sel('touch',[['auto','Auto'],['on','Always show'],['off','Hide']]))}
  <h3>World and performance</h3>
  ${row('Day and night','',sel('cycle',[['normal','Normal cycle'],['day','Always daytime']]))}
  ${row('Length of a day','In real minutes',sel('dayLen',[[5,'5 minutes'],[10,'10 minutes'],[20,'20 minutes'],[45,'45 minutes']]))}
  ${row('Building costs','Free removes material and coin limits for building',sel('buildCost',[['normal','Normal'],['free','Free']]))}
  ${row('Pause time while building','Time stops while you use the Build tools',tog('buildPause',S.buildPause))}
  ${row('View distance','',sel('dist',[[0,'Short (fastest)'],[1,'Medium'],[2,'Far']]))}
  ${row('Graphics quality','High uses sharper phone/retina rendering and costs more battery',sel('quality',[[0,'Performance'],[1,'Balanced'],[2,'High detail']]))}
  ${row('Auto smooth','Lowers detail by itself when the game starts to stutter, raises it again when things calm down',tog('autoPerf',S.autoPerf!==false))}
  ${row('Controller','Pair a DualSense or other controller over Bluetooth, then see every button','<button class="btn sm" data-padguide="1"> Controller guide</button>')}
  ${row('Controller layout','RT strikes or uses (hold: strong), LT guards in a fight or focuses, LB and RB step aside, A jumps, X kicks, B crouches, Y uses (hold: every action), L3 + R3 Eagle Eye. D-pad: up holster (hold: body wheel), right speak (hold: whistle), left satchel, down Build Book. Menu opens the hub',sel('padLayout',[['rd','Álvaro’s body']]))}
  ${row('Controller hints','The bar that shows what each button does right now',tog('padHints',S.padHints!==false))}
  ${row('Controller guide on connect','Open the button guide the first time a controller connects',tog('padGuideAuto',S.padGuideAuto!==false))}
  ${row('Weapon in hand','Show your fists, weapon or bow in front of the camera',tog('viewmodel',S.viewmodel!==false))}
  ${row('The law','Red Dead: witnesses run to the watch and the watch comes for you. Gentle: crimes only add a bounty to pay. Off: no consequences',sel('law',[['full','Red Dead'],['gentle','Gentle'],['off','Off']]))}
  ${row('Tilt shift','In the town view the top and bottom of the screen blur as you zoom out, so your town looks like a model, like Cities: Skylines',sel('tilt',[['light','Light'],['strong','Strong'],['off','Off']]))}
  ${row('Film look','Soft shadows in corners, glow round fires, lanterns and lit windows, distance haze, a seasonal colour grade and a little grain. Balanced and High detail only',tog('post',S.post!==false))}
  ${row('Aim assist','Drawing the bow snaps onto the nearest threat and follows them while you hold',tog('aimassist',S.aimassist!==false))}
  ${row('Kill cam','Slow motion and a cinematic angle when you kill someone with a headshot, like Red Dead',tog('killcam',S.killcam!==false))}
  ${row('Sun shadows','Houses and trees cast soft shadows that follow the sun. Turn off on very old phones',tog('shadows',S.shadows!==false))}
  ${row('Look','Living island: bright days that sour as the colony spreads, and haunted nights. Grim always: the old overcast winter look',sel('look831',[['living','Living island'],['grim','Grim always']]))}
  ${row('Clouds and birds','Drifting clouds and birds in the sky',tog('clouds',S.clouds!==false))}
  ${row('Weather','Rain, storms, snow in winter and morning mist',tog('weather',S.weather!==false))}
  ${row('Haptics','Small rumbles on the controller when you press buttons, land or get hit',tog('haptics',S.haptics!==false))}
  ${row('Show frame rate','A small counter in the corner for testing performance',tog('fps',!!S.fps))}
  ${row('Problem log','Errors the game caught, to send to whoever works on it','<button class="btn sm" data-problems="1">Open</button>')}
  <button class="btn pri" data-a="back" style="margin-top:.8rem">Done</button></div>`,back===titleScreen);
  scr.onclick=e=>{const t=e.target.closest('.tog');if(t){const k=t.dataset.t;S[k]=!S[k];t.classList.toggle('on',S[k]);applySettings();saveSettings();sfx.ui();return}
    if(e.target.closest('[data-a=back]')){sfx.ui();back()}};
  scr.oninput=e=>{const k=e.target.dataset.s;if(!k)return;let v=e.target.value;if(e.target.tagName==='INPUT'||['dayLen','dist','quality','fovH'].includes(k))v=Number(v);S[k]=v;if(k==='cycle'&&v==='day')tod=Math.max(.1,Math.min(tod,.3));applySettings();saveSettings()}}
function applySettings(){document.documentElement.style.setProperty('--ui',S.ui);document.body.classList.toggle('lefty',!!S.lefty);document.body.classList.toggle('reduce',!!S.reduce);setVolume();resize()}
/* pause */
function openPause(){if(!running||(inMenu&&!paused))return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  showScreen(`<div class="panel"><h2>Paused</h2><p class="sub">${mode==='creative'?'Creative':mode==='calm'?'Calm survival':'Survival'} · Day ${dayCount}. The world is frozen while you are here.</p>
  <button class="btn pri" data-a="resume">Resume</button>
  <button class="btn" data-a="bag">Bag${isCreative()?' and blocks':' and crafting'}</button>
  <button class="btn" data-a="quiet">Calm break<small>A quiet breathing room. Nothing moves, nothing can reach you.</small></button>
  ${isCreative()?'<h3>Time of day</h3><button class="btn sm" data-a="t-.02">Dawn</button><button class="btn sm" data-a="t-.3">Noon</button><button class="btn sm" data-a="t-.55">Dusk</button><button class="btn sm" data-a="t-.8">Midnight</button><button class="btn sm" data-a="freeze">'+(timeFrozen?'Resume time':'Freeze time')+'</button>':''}
  <button class="btn" data-a="settings">Settings</button>
  <button class="btn" data-a="save">Save game</button>
  <button class="btn" data-a="title">Save and go to title</button></div>`);
  scr.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;audioInit();sfx.ui();const k=a.dataset.a;
    if(k==='resume')resumeGame();else if(k==='bag')openBag();else if(k==='quiet')quietRoom();else if(k==='settings')settingsScreen(openPause);
    else if(k==='save'){saveGame(true)}else if(k==='title'){(HH.quitSave||HH.manualSave)().then(r=>{if(r.ok)titleScreen()})}
    else if(k.startsWith('t-')){tod=parseFloat(k.slice(2));timeFrozen=timeFrozen;toast('time','Time set',1200)}
    else if(k==='freeze'){timeFrozen=!timeFrozen;openPause()}}}
function resumeGame(){hideScreen();inMenu=false;paused=false;bagOpen=false;setHud(true);refreshHotbar();renderGoals();clockT=0;if(matchMedia('(pointer:fine)').matches&&!matchMedia('(pointer:coarse)').matches){try{$('#look').requestPointerLock()}catch(_){}}}
/* quiet room */
function quietRoom(){const q=document.createElement('div');q.id='quiet';q.innerHTML='<div><div class="ring"></div><p id="qt">Breathe in…</p><p style="font-size:.85rem;opacity:.7">Nothing is chasing you. The game is paused.</p><button class="btn" id="qb">Back to the pause menu</button></div>';document.body.appendChild(q);
  let ph=0;const qt=q.querySelector('#qt');qt.textContent='Breathe in…';const iv=setInterval(()=>{ph=(ph+1)%10;qt.textContent=ph<4?'Breathe in…':'Breathe out…'},1000);
  if(AC&&S.volume>0){tone(196,6,.05,'sine',null,1.5);setTimeout(()=>tone(247,6,.04,'sine',null,1.5),1800)}
  q.querySelector('#qb').onclick=()=>{clearInterval(iv);q.remove()}}
/* bag */
let bagOpen=false,bagTab='craft';
function openBag(tab){if(!running)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);bagOpen=true;bagTab=tab||(isCreative()?'blocks':(nearBench()?'craft':'items'));renderBag()}
function renderBag(){
  const hb=hotbar.map((id,i)=>`<button class="cell${i===sel?' cur':''}" data-slot="${i}" style="width:3rem;display:inline-grid;margin-right:.25rem">${id?`<img class="ico" src="${iconURL(id)}">`:'<span style="color:#667">'+(i+1)+'</span>'}</button>`).join('');
  let body='';
  {
    const tabs=`<div class="tabs"><button data-tab="craft" class="${bagTab==='craft'?'on':''}">Craft</button><button data-tab="items" class="${bagTab==='items'?'on':''}">Items</button></div>`;
    if(bagTab==='items'){const ids=Object.keys(inv);body=tabs+(ids.length?`<p>Tap an item to put it in the selected slot (${sel+1}).</p><div class="grid">${ids.map(id=>`<button class="cell" data-pick="${id}" title="${ITEMS[id].label}"><img class="ico" src="${iconURL(id)}"><b>${inv[id]}</b></button>`).join('')}</div>`:'<p>Your bag is empty. Collect wood from trees to start.</p>')}
    else{const nb=nearBench();body=tabs+`<p>${nb?'Workbench nearby: everything is unlocked.':'Basic recipes work anywhere. Tools, bedrolls and bricks need a workbench within a few blocks.'}</p>`+RECIPES.map((r,i)=>{const can=canCraft(r)&&(!r.bench||nb);const need=Object.keys(r.need).map(k=>`<span class="${have(k)>=r.need[k]?'ok':'no'}">${ITEMS[k].label} ${Math.min(have(k),999)}/${r.need[k]}</span>`).join(' · ');
      return`<div class="recipe"><img class="ico" src="${iconURL(r.out)}"><div><b>${r.n>1?r.n+' × ':''}${ITEMS[r.out].label}</b>${r.bench?' <span class="chip">workbench</span>':''}<div class="need">${need}</div></div><button data-craft="${i}" ${can?'':'disabled'}>Craft</button></div>`}).join('')}}
  showScreen(`<div class="panel wide"><h2>Bag</h2><div style="margin-bottom:.6rem">${hb}</div>${body}<button class="btn pri" data-a="done" style="margin-top:.8rem">Done</button></div>`);
  scr.onclick=e=>{const el=e.target.closest('button');if(!el)return;audioInit();
    if(el.dataset.slot!==undefined){cbSetSel(+el.dataset.slot);sfx.ui();renderBag()}
    else if(el.dataset.pick){hotbar[sel]=el.dataset.pick;cbSetSel(sel);sfx.ui();renderBag()}
    else if(el.dataset.tab){bagTab=el.dataset.tab;sfx.ui();renderBag()}
    else if(el.dataset.craft!==undefined){craft(RECIPES[+el.dataset.craft]);renderBag()}
    else if(el.dataset.a==='done'){sfx.ui();bagOpen=false;resumeGame()}}}

/* ===================== SAVE / LOAD ===================== */
function worldSnapshot63(){const flat=[];for(const[i,b]of edits){flat.push(i,b)}
    return {v:5,dayMinutes16:S.dayLen,ws:SX,wy:SY,tv:HH_TV,drops:worldDrops.map(q=>({...q})),nextDropId,town:townSave(),seed:SEED,mode,tod,dayCount,frozen:timeFrozen,saplings:treeSaplings.map(s=>({...s})),ptrees:treePlantedSave(),P:{x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch,hp:P.hp,hunger:P.hunger,thirst:P.thirst,stam:P.stam,flying:P.flying},inv,hotbar,sel,G,goalDone,agg:tribe.agg,spawnPt,edits:flat,terrain:Array.from(terrainOverrides).flat()};
}
function saveGame(msg){if(!running||demo94IsSandbox())return false;
  try{if(writeSave(JSON.stringify(worldSnapshot63()))===false)throw new Error('Storage full');if(msg)toast('save','Game saved on this device',1800);return true}
  catch(e){if(msg)toast('save','Could not save here (storage is blocked or full). Your game still works.',4000);return false}}
function loadSave(){return readSave()}

/* ===================== START / LOOP ===================== */
// Landscape generation reports the same stage for hundreds of chunks. Keep
// the panel and the controller focus intact while its bar advances.
let landscapeBar58 = null;
function loadingScreen(msg,p){
  if (S.phone1202 && msg === 'Building the landscape…' && landscapeBar58?.isConnected &&
      scr.contains(landscapeBar58) && !scr.classList.contains('hidden')) {
    const width = p + '%';
    if (landscapeBar58.style.width !== width) landscapeBar58.style.width = width;
    return;
  }
  showScreen(`<div class="panel"><h2>Preparing your world</h2><p id="loadmsg">${msg}</p><div class="bar"><u style="width:${p}%"></u></div></div>`,true);
  landscapeBar58 = S.phone1202 && msg === 'Building the landscape…' ? scr.querySelector('.bar u') : null;
}
let startGeneration105=0;
function startGame(newMode,cont){
  const generation=++startGeneration105;
  const sv=cont?loadSave():null;if(cont&&!sv){titleScreen();return}
  inMenu=true;paused=true;running=false;setHud(false);loadingScreen('Shaping the valley…',5);
  setTimeout(()=>{
    if(generation!==startGeneration105)return;
    S.dayLen=worldDayMinutes16(sv);
    const seed=sv?sv.seed:(window.__seed||((Math.random()*1e9)|0));generate(seed);
    loadingScreen('Planting trees and carving caves…',30);
    setTimeout(()=>{
      if(generation!==startGeneration105)return;
      if(sv){applyEdits(sv.edits||[]);treeSaplings.length=0;if(Array.isArray(sv.saplings))treeSaplings.push(...sv.saplings.filter(s=>Number.isFinite(s.x)&&Number.isFinite(s.z)));saplingCellSet.clear();for(const sap of treeSaplings){const sx=Math.floor(sap.x),sz=Math.floor(sap.z),sg=groundY(sx,sz);if(sg>=0&&get(sx,sg+1,sz)===BID.bush)saplingCellSet.add(IDX(sx,sg+1,sz))}terrainOverrides.clear();for(let ti=0;ti<(sv.terrain||[]).length;ti+=2){const idx=sv.terrain[ti],h=sv.terrain[ti+1];if(idx>=0&&idx<terrainHeights.length&&Number.isFinite(h)){terrainHeights[idx]=h;terrainOverrides.set(idx,h)}}if(terrainOverrides.size){for(let i=treeCanopies.length-1;i>=0;i--){const tr=treeCanopies[i];let near=false;for(const idx of terrainOverrides.keys()){const x=idx%SX,z=(idx/SX)|0;if(Math.hypot(tr.x-x,tr.z-z)<=5){near=true;break}}if(near)treeCanopies.splice(i,1)}}treePlantedLoad(sv)}else initLightsFromWorld();
      mode=sv?sv.mode:newMode;ents.length=0;parts.length=0;if(!sv){worldDrops.length=0;nextDropId=1;}
      for(const k in inv)delete inv[k];hotbar=[null,null,null,null,null,null,null,null];sel=0;for(const k in G)G[k]=0;for(const k in goalDone)delete goalDone[k];tribe.agg=.1;warned.f=warned.w=warned.h=0;
      spawnPt={x:spawn.x,y:spawn.y,z:spawn.z};
      resetTown();if(sv&&sv.town)townLoad(sv.town);else foundTown();calcWaterNear();bmOn=false;document.body.classList.remove('tv');
      if(sv){worldDrops.length=0;if(Array.isArray(sv.drops))worldDrops.push(...sv.drops.filter(q=>ITEMS[q.id]&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&Number.isFinite(q.z)));nextDropId=Math.max(1,Number(sv.nextDropId)||1);Object.assign(P,sv.P);tod=sv.tod;dayCount=sv.dayCount;timeFrozen=!!sv.frozen;Object.assign(inv,sv.inv||{});hotbar=sv.hotbar||hotbar;sel=sv.sel||0;Object.assign(G,sv.G||{});Object.assign(goalDone,sv.goalDone||{});tribe.agg=sv.agg||.1;if(sv.spawnPt)spawnPt=sv.spawnPt}
      else{P.x=spawn.x;P.y=spawn.y;P.z=spawn.z;P.yaw=Math.PI/2*1;P.pitch=-.08;P.hp=100;P.hunger=100;P.thirst=100;P.stam=100;P.flying=false;tod=.06;dayCount=1;timeFrozen=false;P.vx=P.vy=P.vz=0;
        // face the wreck
        P.yaw=Math.atan2(-(spawn.crateX-P.x),-(spawn.crateZ-P.z))
        // Both modes begin with only a basic axe; gather or craft everything else.
        inv.axe_1=1;hotbar=['axe_1',null,null,null,null,null,null,null];sel=0}
      /* Saved positions resume at rest; velocity belongs to the outgoing simulation, not the save. */
      P.vx=P.vy=P.vz=0;P.fall=0;updateFlyUI();
      dirtyChunks.clear();for(const c of chunks){c.built=false;if(c.op){gl.deleteBuffer(c.op.vb);gl.deleteBuffer(c.op.ib);c.op=null}if(c.wt){gl.deleteBuffer(c.wt.vb);gl.deleteBuffer(c.wt.ib);c.wt=null}}
      let i=0;const total=chunks.length;
      const step=()=>{if(generation!==startGeneration105)return;const t0=performance.now();while(i<total&&performance.now()-t0<14){buildChunkNow(chunks[i]);i++}
        loadingScreen('Building the landscape…',30+Math.round(i/total*68));
        if(i<total)setTimeout(step,0);else finishStart(!!sv)};
      step()},30)},30)}
function finishStart(loaded){landscapeBar58=null;mode=mode;applySettings();hideScreen();running=true;inMenu=false;paused=false;setHud(true);
  $('#stats').style.display=isCreative()?'none':'grid';$('#mood').style.display='none';syncTerrainButton();terrainMode(false);refreshHotbar();checkGoals();renderGoals();clockT=0;resize();
  if(!loaded)toast('hello',isCreative()?'Sandbox. Open the Build Book to start building. Hold Menu for Creative tools.':'You rowed across from the mainland to escape the king. Your supplies are in the cask near the fire. Open it with Interact.',7000);if(!loaded)tutNewGame();
  if(matchMedia('(pointer:fine)').matches&&!matchMedia('(pointer:coarse)').matches){try{$('#look').requestPointerLock()}catch(_){}}}
let last=performance.now(),saveT=25;
function tick(dt){
  const sc=bmOn?simScale:1;const sdt=Math.min(dt*sc,.15),previousDay=dayCount;
  if(SLEEP65.simulating){tod+=sdt/(S.dayLen*60);if(tod>=1){tod-=1;dayCount++}}
  else if(S.cycle==='day'){tod=Math.min(Math.max(tod,.08),.3)}
  else if(!timeFrozen){tod+=sdt/(S.dayLen*60);if(tod>=1){tod-=1;dayCount++}}
  if(dayCount!==previousDay)computeLandValue();
  updateWardLabels(dt);lawTick(dt);landTick(dt);calTick(dt);realmTick(dt);rigsTick(dt);cheatTick(dt);civicTick(dt);roadLinkTick(dt);searchTick(dt);econTick(dt);famTick();careTick();hardTick(dt);povTick();deathTick(dt);rigTripsTick(dt);horseOwnership(dt);horseTick(dt);horseUI(dt);
  if(SLEEP65.simulating){sleepVitals65(sdt)}else if(bmOn){updateBM(dt)}else if(IN.on){interiorTick(dt)}
  else{walkTick(dt);updatePlayer(dt);updateStats(dt);updateTarget();updateGP();
    if(actionMineBurst>0){actionMineBurst=Math.max(0,actionMineBurst-dt);inp.mine=actionMineBurst>0}else if(!inp.mine){};
    doMining(dt);
    if(useCd>0)useCd-=dt;
    if((inp.useEdge||((inp.use||inp.keyUse)&&useCd<=0))&&!inMenu){doUse();useCd=.3;inp.useEdge=false}else inp.useEdge=false}
  updateEnts(sdt);updateWorldDrops(sdt);townTick(sdt,dt);
  updateHUD(dt);updateAlerts(dt);musicTick(dt);
  if(AC&&windG){const n=1-skyDay();windG.gain.value=.03+.03*n}
  if(!SLEEP65.simulating)saveT-=dt;if(saveT<=0&&!SLEEP65.simulating){saveT=25;saveGame(false)}}
function frame(ts){requestAnimationFrame(frame);if(lisunaOpening.poll){last=ts;lisunaOpening.poll();return;}if(window.EsmaruPerf131&&!window.EsmaruPerf131.acceptFrame(ts))return;let dt=(ts-last)/1000;last=ts;if(!(dt>0))dt=.016;dt=Math.min(dt,.05);if(VB.hs>0){VB.hs-=dt;dt*=.15}if(VB.slow)dt*=VB.slow;HU.builds=0;if(running&&typeof gate72Tick==='function')gate72Tick(dt);try{if(running&&SLEEP65.phase!=='running'){vibeTick(dt);vigTick()}fpsTick(dt)}catch(err){logErr(err&&err.message,'vibe')}try{padTick(dt)}catch(err){console.warn('pad',err)}
  if(running){perfTick(dt);if(SLEEP65.phase==='running')sleepFrame65(dt);else if(!paused&&!inMenu&&HH.build16&&HH.build16.ff(dt)){/* 1.10.2: eight-hour building shift, fast-forwarded */}else if(!paused&&!inMenu)tick(dt);else if(inMenu&&!paused){/* sleeping fade */updateEnts(0)}
    buildBudget();if(!inMenu)tutTick(dt);enterUI(dt);socTick(dt);roadLabels();feelTick(dt);emoteTick();neighbourTick(dt);if(running&&!inMenu)insideDaily();if(!menuSkip())render()}}

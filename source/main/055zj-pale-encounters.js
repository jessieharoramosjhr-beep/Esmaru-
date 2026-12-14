/* Performed encounters: approach, an almost friendly wave, facing-you backsteps,
   then a sudden approach. Some encounters go straight to the original attack AI. */
const PALE_ENCOUNTERS = (() => {
  const actors = new WeakMap(), ears = [];
  // Beats other systems can hear (Álvaro's voice): notice, wave, smile, backstep, advance, escape.
  const beat = (name, s, i) => { for (const f of ears) try { f(name, s, i); } catch (_) {} };
  function step(s, i) {
    if (!i.safe || i.distance < 2.8 || i.distance > 9) {
      if (s.phase && s.phase !== 'approach' && s.phase !== 'hold' && i.distance > 9) beat('escape', s, i);
      s.phase = null; return null;
    }
    if (!s.phase) {
      if (i.now < (s.next || 0) || i.distance < 3.2 || i.distance > 7.5) return null;
      const mode = (i.variant + (s.count || 0)) % 3; s.count = (s.count || 0) + 1;
      s.next = i.now + 22; if (!mode) return null;
      // Vary the silence before the recorded wave, once per encounter.
      s.pause = .68 + .38 * (.5 + .5*Math.sin((i.uid||0)*2.37+s.count*4.1));
      s.mode = mode; s.phase = 'approach'; s.t = 0; s.smiled = false;
      beat('notice', s, i);
    }
    s.t += Math.min(.1, Math.max(0, i.dt));
    const enter = phase => { s.phase = phase; s.t = 0; beat(phase, s, i); };
    if (s.phase === 'approach' && i.distance <= 3.6) enter(s.mode === 1 ? 'hold' : 'backstep');
    if (s.phase === 'hold' && s.t >= (s.pause ?? .85)) enter('wave');
    if (s.phase === 'wave' && s.t >= 4.2) enter('backstep');
    if (s.phase === 'backstep' && (!i.canBack || i.distance >= 5.1 || s.t >= 2.1)) enter('advance');
    if ((s.phase === 'approach' || s.phase === 'advance') && s.t >= 5) { s.phase = null; return null; }
    // Continuously scrub IMG_2523 across recognition, smile and fade.
    // Only the wave variant has the long smile. Never replay it on a direct retreat.
    if (s.phase === 'backstep') return { phase:s.phase, speed:-.8, t:s.t,
      faceTime:s.mode===1 ? 12.6+Math.min(4.6,s.t*2.3) : undefined };
    // The grin is full at close-up time 8.4 s; a breath later he sees it.
    if (s.phase === 'wave' && !s.smiled && 6.0+s.t*6.6/4.2 >= 8.7) { s.smiled = true; beat('smile', s, i); }
    if (s.phase === 'wave') return { phase:s.phase, speed:0, faceTime:6.0+s.t*6.6/4.2, t:Math.max(0, (s.t-.3)/1.1) };
    if (s.phase === 'hold') return { phase:'idle', speed:0, faceTime:5.0+s.t/(s.pause||.85), t:s.t };
    return { phase:'stalk', speed:s.phase === 'advance' ? 2.5 : 1.05, t:s.t };
  }
  const old = hh31PaleFight;
  hh31PaleFight = function(e,dist,dx,dz,dt,playerLit,day) {
    if (!e || e.type !== 'husk') return old.apply(this,arguments);
    let s=actors.get(e); if(!s){s={};actors.set(e,s);}
    const fight=e._pale63;
    const safe=PALE_CAPTURE.on && !playerLit && day<.7 && !e.dead && !e.hidden && !e.watch && !e.creep && !e.snatch && !e.carry &&
      !e.raid && !e.flee && e.sm!=='retreat' && !(e.cryUntil69>clock69()) && !(e.stunT>0) && !(e.knT>0) && !(e.hitT>0) &&
      e._dyT===undefined && !e.brawl && (!e._hhVictim || e._hhVictim===P) &&
      !['wind','strike','recover','evade'].includes(fight?.phase) &&
      (e.hostile || e.sm==='attack' || e.state==='hunt') && (!gentleNow() || e.prov>0) &&
      lawLOS(e.x,e.y+1.2,e.z,P.x,P.y+1.2,P.z);
    const d=Math.max(.01,dist), vx=P.x-e.x,vz=P.z-e.z;
    const bx=e.x-vx/d*.85,bz=e.z-vz/d*.85, gy=groundY(Math.floor(bx),Math.floor(bz))+1;
    const canBack=gy>=e.y-.55 && gy<=e.y+.5 && !waterAt(bx,gy+.3,bz) && lawLOS(e.x,e.y+.6,e.z,bx,e.y+.6,bz);
    const c=step(s,{e,safe,distance:dist,canBack,uid:cannibalDNA(e).uid,variant:Math.abs(cannibalDNA(e).uid||0)%3,now:cbNow(),dt});
    s.command=c;
    if(!c)return old.apply(this,arguments);
    e.wind=0;e._faceP=true;e._hhCombatPose=null;
    faceTo(e,vx,vz,9,dt);
    e.dirx=e.dirz=0;e.wantSp=0;
    if(c.speed)steer(e,e.x+vx/d*Math.sign(c.speed),e.z+vz/d*Math.sign(c.speed),Math.abs(c.speed),dt);
    return true;
  };
  const state=paleState63;
  paleState63=function(e,mvf){const original=state.apply(this,arguments),s=actors.get(e);
    if(!s?.command || original.phase==='reaction' || e.dead || e.carry || e.snatch)return original;
    return {phase:s.command.phase,t:s.command.t,faceTime:s.command.faceTime,performed:true};
  };
  return { step, on: f => { ears.push(f); return f; } };
})();

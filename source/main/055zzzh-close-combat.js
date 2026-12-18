/* CLOSE_COMBAT • docs/FIRST-ENCOUNTER.md
   A short step across an incoming blow offers one riposte against that attacker.
   Keep 007's damage, armour, stamina, sound hooks, guard and martial rules.
   Only an actual contact calls defend. No polling for targets or new input mode. */
HH.closeCombat=(()=>{
  const windowSec=.72,late=.19,escapeCost=26;
  function pulse(low,high,ms){
    if(S.haptics!==false&&(PAD.on||typeof padGet==="function"&&padGet()))rumble(low,high,ms);
  }
  function timing(t,lateral,front,clear){
    return lateral&&front&&clear&&t>=0&&t<=late;
  }
  function cue(){
    noiseHit(.09,.085,860,'bandpass');
    pulse(.2,.74,82);
  }
  const dodge=cbDodge,defend=cbDefend,start=cbStart,resolve=cbResolve;
  cbDodge=function(dx,dz){
    const before=CB.dodge,miss=CB.swing?.overreach;
    if(miss&&!isCreative()&&P.stam<escapeCost){cbMsg('Too tired to step','bad');return}
    const result=dodge.apply(this,arguments);
    const step=CB.dodge,e=CB.lock||CB.engaged;
    if(miss&&step&&before!==step){
      // Pay the difference from the standard 14. The guard remains down until
      // the original recovery expires, even when the player moves away.
      if(!isCreative())P.stam=Math.max(0,P.stam-(escapeCost-14));
      CB.swing=null;CB.block=false;
    }
    if(!step||step===before||!e||!cbHostile(e)||Math.hypot(e.x-P.x,e.z-P.z)>3)return result;
    if(Math.abs(step.x*Math.cos(P.yaw)-step.z*Math.sin(P.yaw))>.8){
      // Plant in counter range, leaving the ordinary retreat and travel dodge at full length.
      step.x*=.45;step.z*=.45;step.against=e;
    }
    return result;
  };
  cbDefend=function(e,dmg,src){
    const d=CB.dodge;
    const result=defend.apply(this,arguments);
    if(!result||!d||!e||d.against!==e||e.dead||CB.grap||CB.swing||!cbClear111(e))return result;
    if(timing(d.t,true,cbFacing(e)>.25,Math.hypot(P.x-e.x,P.z-e.z)<2.65)){
      d.against=null;
      CB.rip={e,until:cbNow()+windowSec,step:true};
      cue();cbMsg(PAD.on?'Sidestep · RT to counter':'Sidestep · Strike to counter','perfect');
    }
    return result;
  };
  cbStart=function(kind){
    const opening=CB.rip,old=CB.swing;
    if(opening?.step&&(opening.until<=cbNow()||opening.e.dead||opening.e.hidden||
        opening.e!==(CB.lock||CB.engaged)||!cbClear111(opening.e)))CB.rip=null;
    const result=start.apply(this,arguments),sw=CB.swing;
    if(sw&&sw!==old){
      if(sw.rip&&opening?.step)sw.counterTarget=opening.e;
      if(sw.heavy&&!sw.rip&&(CB.lock||CB.engaged)){
        sw.wind+=.065;sw.dur+=.065;
      }
    }
    return result;
  };
  cbResolve=function(sw){
    if(sw.counterTarget&&(sw.counterTarget!==cbTarget(sw.reach)||sw.counterTarget.dead||!cbClear111(sw.counterTarget))){
      // Never redirect a counter into a bystander who crossed the line.
      return;
    }
    const missed=CB._miss||0;
    const result=resolve.apply(this,arguments);
    if(sw.heavy&&(CB._miss||0)>missed&&(CB.lock||CB.engaged)){
      sw.dur+=.23;sw.overreach=true;
      CB.breakT=Math.max(CB.breakT||0,sw.dur-sw.t);
      CB.block=false;noiseHit(.14,.09,175,'lowpass');pulse(.45,.12,115);
    }else if(sw.counterTarget&&(CB._miss||0)===missed)pulse(.55,.24,93);
    return result;
  };
  return {timing,cue,pulse,windowSec,escapeCost};
})();

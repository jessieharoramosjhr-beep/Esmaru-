/* A quiet beat after the worst of it (HH.lisunaMorning, 22 Dec).
   What: before Ralena speaks on the third morning (055zzzc `ending`), Lisuna doesn't go in yet. She sits on the step at
   first light. Below the wall, Oren's goats have come down off the rock on their own and browse the thorn as if it
   were any morning; one of them bleats. Nothing is said and there is no music for eight seconds, and no choice. Then a
   card, "What I didn't tell Mother", sets out up to three things she keeps from Ralena, drawn from what the player
   did. Then "Go in." and Ralena's scene, unchanged.
   Why: Jessie, 22 Dec, the first three days, idea 6 ("a quiet beat after the worst moment"). CINEMATIC-EMOTION.md §3.6:
   after the worst moment, hold still and let the world go on. The card is Lisuna's interior side of what Ralena's
   scene then asks about (the arm, Asha, Dara), so it never says anything Ralena's lines contradict.
   Research: [S] goats prefer browse (shrubs and tree leaves) to grass (Merck Veterinary Manual, "Herbage and browse
   usage in goats"; MLA factsheet 4). [S] Canon: Oren's goats, the stone wall and thorn (055zzzv), the treeline, the
   peg, the jar, the cord (055zzzc, 055zzzzh). [G] Every line, the eight seconds, the staging.
   Cost: three goats, each two meshes built once (body, and head and neck), placed by one matrix each; three thorn
   bushes; one stone. One Audio element, made once. No allocation per frame beyond the cinema's own draw calls. */
HH.lisunaMorning=(()=>{
  const M={on:true,shown:0,card:'',err:null};
  // A goat, built once, front toward -z like every cast figure. The body stands on its legs; the head and neck hang
  // from the withers and are pitched separately, so a goat lowers its head to the thorn and lifts it again, never popping.
  const COAT=[[.62,.57,.48],[.36,.25,.17],[.2,.17,.14]];
  for(let c=0;c<3;c++){
    C117_BUILD['goatBody16_'+c]=d=>{
      const k=COAT[c],dark=[k[0]*.62,k[1]*.62,k[2]*.62];
      mbEll(d,[0,.58,0],[.16,.18,.37],k,8);
      mbEll(d,[0,.6,.28],[.15,.16,.14],k,7);
      for(const [x,z] of [[-.09,-.24],[.09,-.24],[-.09,.27],[.09,.27]])mbCyl(d,[x,.5,z],[x,0,z+(z<0?-.02:.02)],.035,.022,5,dark);
      mbCyl(d,[0,.68,.37],[0,.8,.45],.028,.012,4,dark);
    };
    C117_BUILD['goatHead16_'+c]=d=>{
      const k=COAT[c],dark=[k[0]*.62,k[1]*.62,k[2]*.62],horn=[.3,.27,.22];
      mbCyl(d,[0,0,0],[0,.2,-.15],.075,.055,6,k);
      mbEll(d,[0,.24,-.25],[.065,.075,.14],k,7);
      mbEll(d,[0,.2,-.37],[.045,.05,.05],dark,5);
      for(const s of [-1,1]){
        mbEll(d,[s*.085,.27,-.18],[.07,.018,.03],k,5);
        mbCyl(d,[s*.03,.31,-.21],[s*.06,.43,-.04],.018,.006,4,horn);
      }
      mbCyl(d,[0,.15,-.33],[0,.07,-.32],.012,.004,3,dark);
    };
  }
  // step16, the stone she sits on: 055zzzzzzq
  // Sitting on the door stone, forearms across her knees, head up, looking out at nothing in particular.
  C117_POSE.stepSit16=(A,D,k,t)=>{C117_POSE.sit(A,D);A.la=A.ra=.95;A.lf=A.rf=.95;A.lz=.06;A.rz=-.06;A.T1[0]=-.2;A.H1[0]=.1+Math.sin(t*.23)*.03};
  // Where she sits and where the goats are, computed once per scene, not per frame. Of eight directions from her door
  // (seaward first), the one whose ground stays most level out to 6 m: a wall or a bank shows as a jump in the ground
  // height, so the goats never stand on a wall and the lens, out past them, never looks up a bank at her.
  const solid=(x,y,z)=>{for(const h of(typeof VLIGHT16!=='undefined'?VLIGHT16.homes:[]))if((x-h.x)**2+(z-h.z)**2<41)return true;return !!(HH.stones16&&HH.stones16.in(x,y,z,.3))};
  // How much of the low sun reaches somebody sitting there, 0 to 1: the hills, the houses and the crowns of the trees stand in its way.
  // The way to the sun at an hour is the renderer's own (skyState).
  const sunAt=T=>{const p=phaseOf(T)*6.2832,l=Math.hypot(Math.cos(p),Math.sin(p),.3);return[Math.cos(p)/l,Math.sin(p)/l,.3/l]};
  function sunOn(x,y,z,T){
    const [dx,dy,dz]=sunAt(T),H=typeof VLIGHT16!=='undefined'?VLIGHT16.homes:[],C=typeof treeCanopies!=='undefined'?treeCanopies:[];let n=0;
    for(const up of [.35,.8,1.15]){
      let v=1;
      for(let t=.8;t<60&&v;t+=.8){
        const X=x+dx*t,Y=y+up+dy*t,Z=z+dz*t;if(X<1||Z<1||X>=SX-1||Z>=SZ-1)break;
        if(terrainHeights[(X|0)+(Z|0)*SX]+1>Y){v=0;break}
        for(const h of H)if((X-h.x)**2+(Z-h.z)**2<27&&Y<h.g+4.6){v=0;break}
        if(v)for(const c of C){if(c.felled||Math.abs(c.x-X)>2.4||Math.abs(c.z-Z)>2.4)continue;const q=treeTall(c);if(Y>c.y+q*.55&&Y<c.y+q+.8||Math.hypot(c.x-X,c.z-Z)<.7&&Y<c.y+q){v=0;break}}
      }
      n+=v;
    }
    return n/3;
  }
  const HOURS=[.022,.034,.046,.058];
  function place(s,ox0,oz0,dry){
    let q=s,ox=ox0,oz=oz0,best=-1e9,tod=HOURS[1],sun=0;
    // Not into a house and not among the stones round it (26 Dec: seaward from her door led back through her own room, so she
    // sat with her face to the hearth and a goat stood in it). And where the sun comes first (27 Dec: she sat in the black of the house's own shade): she
    // looks at it coming up. A little further off, if there is no room close by.
    const [ex,,ez]=sunAt(HOURS[1]),a0=Math.atan2(ex,ez);
    for(const far of [1.6,2.6,3.8,5.2,7,9])for(let k=0;k<8;k++){
      const w=k*.7854,p=dry(s.x+Math.sin(w)*far,s.z+Math.cos(w)*far);
      if(!p||solid(p.x,p.y,p.z))continue;const py=c117Gy(p.x,p.z);
      let T=HOURS[3],lit=0;for(const h of HOURS){const v=sunOn(p.x,py,p.z,h);if(v>lit+.2){lit=v;T=h}if(lit>.9)break}
      for(const d of [0,.6,-.6]){
        const dx=Math.sin(a0+d),dz=Math.cos(a0+d);
        let score=lit*2.6-(T-HOURS[0])*9-Math.abs(d)*.35-far*.12;
        for(let f=1;f<=6;f++){const x=p.x+dx*f,z=p.z+dz*f,y=c117Gy(x,z);score-=Math.abs(y-py)+(solid(x,y,z)?f<3?2.5:1.2:0)}
        if(score>best){best=score;q=p;ox=dx;oz=dz;tod=T;sun=lit}
      }
    }
    M.sun=+sun.toFixed(2);M.tod=tod;
    const sx=-oz,sz=ox,list=[];let mx=0,my=0,mz=0;
    // Behind her and off to the sides, in the ground the lens looks at past her, never nearer to it than six metres: dark shapes in the thorn. The herd's own model does
    // not hold up close (27 Dec: a barrel on four sticks, right beside her). Each has a few places to try, the best first.
    for(const [turn,...spots] of [[.9,[-4.6,3.9],[-3.2,5.2],[-6.2,2.4],[-1.4,6.4]],[-2.1,[-6.8,-3.6],[-4.8,-4.8],[-2.6,-6.2],[-1.2,-6.8]],[2.6,[-7.8,1.6],[-6.6,5.6],[-7.2,-5.4],[-2.2,7.2]]]){
      let x=0,y=0,z=0,ok=false;
      for(const [f,side] of spots){x=q.x+ox*f+sx*side;z=q.z+oz*f+sz*side;y=c117Gy(x,z);if(Math.abs(y-q.y)<1.7&&!solid(x,y,z)&&!list.some(a=>Math.hypot(a.x-x,a.z-z)<1.6)){ok=true;break}}
      if(!ok)continue;
      const yaw=Math.atan2(-ox,-oz)+turn,c=list.length;
      list.push({x,y,z,yaw,c,ph:c*2.1+.7,bx:x-Math.sin(yaw)*.62,bz:z-Math.cos(yaw)*.62});
      mx+=x;my+=y;mz+=z;
    }
    M.goats=list.length;M.level=+best.toFixed(2);
    const n=list.length||1;
    return {q,ox,oz,list,tod,mx:list.length?mx/n:q.x+ox*3,my:list.length?my/n:q.y,mz:list.length?mz/n:q.z+oz*3};
  }
  // The herd's own goats (012 goat72, as in the round-up): spawned for this one scene and gone with it. updateEnt leaves
  // anything marked lisuna16 alone, so only this scene moves them. The built ones above stay as the fallback.
  let real=null;
  function herd(g){
    clear();real=[];
    if(typeof spawnMob!=='function')return;
    for(const a of g.list){
      const e=spawnMob('goat72',a.x,a.y+.02,a.z);if(!e)continue;
      Object.assign(e,{lisuna16:1,q72:1,onGround:true,coat82:[2,0,2][a.c%3],x:a.x,y:a.y+.02,z:a.z,yaw:a.yaw,vx:0,vy:0,vz:0,graze72:3,seed72:a.ph});
      a.e=e;real.push(e);
    }
  }
  function clear(){if(!real)return;for(const e of real){e.dead=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1)}real=null}
  function draw(g,t){
    if(!real)herd(g);
    if(g.list.length)HH.acted16?.mark?.('goats',g.list[0].x,g.list[0].y+.7,g.list[0].z);   // what she turns her head to when one of them calls
    for(const a of g.list){
      if(a.e){
        const e=a.e,w=Math.sin(t*.41+a.ph);
        e.x=a.x;e.y=a.y+.02;e.z=a.z;e.vx=e.vy=e.vz=0;e.yaw=a.yaw+.10*Math.sin(t*.23+a.ph);e.graze72=w>.55?0:3;
        c117Put('thorn16',c117TRS(a.bx,c117Gy(a.bx,a.bz),a.bz,a.yaw+1.3,0,0,.8));
        continue;
      }
      const sy=Math.sin(a.yaw),cy=Math.cos(a.yaw);
      c117Put('goatBody16_'+a.c,c117TRS(a.x,a.y,a.z,a.yaw,0,0,1));
      c117Put('thorn16',c117TRS(a.bx,c117Gy(a.bx,a.bz),a.bz,a.yaw+1.3,0,0,.8));
      // Mostly head down in the thorn, chewing; now and then the head comes up and turns a little, then goes back down.
      const w=Math.sin(t*.41+a.ph),up=Math.max(0,Math.min(1,(w-.5)/.3)),e=up*up*(3-2*up);
      const pitch=-1.25*(1-e)+.08*e+Math.sin(t*5.2+a.ph)*.05*(1-e);
      c117Put('goatHead16_'+a.c,c117TRS(a.x-.33*sy,a.y+.68,a.z-.33*cy,a.yaw+.35*e*Math.sin(a.ph*3),pitch,0,1));
    }
  }
  let audio=null;
  function bleat(){
    try{
      if(!S.sfx&&S.sfx!==undefined)return;
      audio||=new Audio('audio/fauna/goat-bleat.mp3');
      audio.volume=Math.min(1,(S.volume??1)*.32);audio.currentTime=0;audio.play()?.catch?.(()=>{});
    }catch(e){M.err=e.message}
  }
  function text(story){
    const away=story.prep16?.family?.oren===-1;
    return away?'I don’t go in yet. I sit on the step.\n\nOren’s goats are below the wall, in the thorn. Nobody is with them.':
      'I don’t go in yet. I sit on the step.\n\nOren’s goats have come down off the rock by themselves. They pull at the thorn along the wall as if it were any morning.';
  }
  // What Lisuna keeps from Ralena, worst first, at most three. Each is something only she knows from what the player did.
  function kept(story){
    const l=[];
    if(story.asha==='lisuna')l.push('That it didn’t hurt at first.');
    if(story.asha==='asha')l.push('His house name. Asha saying it over and over.');
    if(story.asha==='clear')l.push('That he turned round when I called.');
    if(story.knot16)l.push('That the knot at his waist was mine.');
    if(story.treeline==='bowl')l.push('Where the bowl is.');
    if(story.treeline==='home')l.push('What Oren said halfway down.');
    if(story.mouthful16)l.push('That Asha gave me the first mouthful.');
    if(story.track&&!story.strand)l.push('That the heel in the ash didn’t fit inside mine.');
    M.card=l.slice(0,3).join('\n\n');
    return M.card;
  }
  function debug(){return {shown:M.shown,card:M.card,goats:M.goats,level:M.level,sun:M.sun,tod:M.tod,err:M.err}}
  return Object.assign(M,{place,draw,clear,bleat,text,kept,debug});
})();

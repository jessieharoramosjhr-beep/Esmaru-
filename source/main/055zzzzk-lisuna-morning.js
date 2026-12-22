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
  C117_BUILD.step16=d=>mbEll(d,[0,.21,0],[.34,.22,.27],[.44,.42,.38],7);
  // Sitting on the door stone, forearms across her knees, head up, looking out at nothing in particular.
  C117_POSE.stepSit16=(A,D,k,t)=>{C117_POSE.sit(A,D);A.la=A.ra=.95;A.lf=A.rf=.95;A.lz=.06;A.rz=-.06;A.T1[0]=-.2;A.H1[0]=.1+Math.sin(t*.23)*.03};
  // Where she sits and where the goats are, computed once per scene, not per frame. Of eight directions from her door
  // (seaward first), the one whose ground stays most level out to 6 m: a wall or a bank shows as a jump in the ground
  // height, so the goats never stand on a wall and the lens, out past them, never looks up a bank at her.
  const TURNS=[0,.785,-.785,1.571,-1.571,2.356,-2.356,3.142];
  function place(s,ox0,oz0,dry){
    let q=s,ox=ox0,oz=oz0,best=-1e9;const a0=Math.atan2(ox0,oz0);
    for(const d of TURNS){
      const dx=Math.sin(a0+d),dz=Math.cos(a0+d),p=dry(s.x+dx*1.6,s.z+dz*1.6);
      if(!p)continue;
      let score=-Math.abs(d)*.15;
      for(let f=1;f<=6;f++)score-=Math.abs(c117Gy(p.x+dx*f,p.z+dz*f)-p.y);
      if(score>best){best=score;q=p;ox=dx;oz=dz}
    }
    const sx=-oz,sz=ox,list=[];let mx=0,my=0,mz=0;
    for(const [f,side,turn] of [[2.5,-1.6,.9],[3.4,1.5,-2.1],[4.5,-2.3,2.6]]){
      let x=q.x+ox*f+sx*side,z=q.z+oz*f+sz*side,y=c117Gy(x,z);
      if(!(Math.abs(y-q.y)<.9)){x=q.x+ox*f+sx*side*.4;z=q.z+oz*f+sz*side*.4;y=c117Gy(x,z)}
      if(!(Math.abs(y-q.y)<.9))continue;
      const yaw=Math.atan2(-ox,-oz)+turn,c=list.length;
      list.push({x,y,z,yaw,c,ph:c*2.1+.7,bx:x-Math.sin(yaw)*.62,bz:z-Math.cos(yaw)*.62});
      mx+=x;my+=y;mz+=z;
    }
    M.goats=list.length;M.level=+best.toFixed(2);
    const n=list.length||1;
    return {q,ox,oz,list,mx:list.length?mx/n:q.x+ox*3,my:list.length?my/n:q.y,mz:list.length?mz/n:q.z+oz*3};
  }
  function draw(g,t){
    for(const a of g.list){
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
  function debug(){return {shown:M.shown,card:M.card,goats:M.goats,level:M.level,err:M.err}}
  return Object.assign(M,{place,draw,bleat,text,kept,debug});
})();

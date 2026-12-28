/* =====================================================================================================================
   055zzze LISUNA_TALK (HH.lisunaTalk): Lisuna's days get talk while you move, and her own thoughts.
   What:
     - On every walking leg of her act (055zzzc), lines appear as subtitles while you play.
       - Companions speak: Asha on the long way, and Oren, Dara and Oswin's humming on the rope walk.
       - Lisuna thinks, in italics: reading the heel, rehearsing her account to Dara, the free afternoon, the run back.
       - Nothing pauses and nothing needs a click.
     - The talk hears what you do. This is the part that goes past Rockstar (docs/ROCKSTAR-STANDARD.md section 2):
       - Earshot. Within 7 m Asha talks. Out to 11 m she calls the line. Further, the line is cut off mid-word.
       - Why it stopped. When you come back she says why the line was cut (you ran ahead, you stared at the fold, the
         water spilled), then says it again. A topic cut twice is dropped, and she says so.
       - Closeness. Walk level with her (she falls in beside you when you keep her pace) and the deeper lines come: Dara's
         ferry knot, Oswin, Aulinai. Stay in front and she only talks to your back about small things.
       - Silence is an answer. At three moments a prompt shows (X / Enter / tap): lie about the path, ask about Aulinai,
         or cover for staring at the wall. Leaving it is silence, and both are kept.
       - Reactions:
         - running with the jar;
         - creeping crouched;
         - standing still;
         - staring at Oren's wall;
         - spilling the water;
         - leaving her behind;
         - on the rope walk, a rope pulled tight.
     - Consequence. story.talk16 rides in the night checkpoint (old saves simply lack it). Asha's door scene and Ralena's
       fire scene add a line for a lie or an opened heart. Asha and Oren keep memories of it (remember68, own kinds), and
       the island gets an event (event71 'lisunaTalk').
     - Speech has a body. The speaker's head turns to Lisuna (look117) and her jaw and hands move (talk), through
       HH.lisunaTalk.face, which 055zzzc's casts call.
   Why: Jessie, 18 Dec 2026: "as much detail, if not more, than a GTA 6 mission ... the player needs to feel connected",
   and "research rockstar gameplay and try to go past that standard".
   Research: docs/ROCKSTAR-STANDARD.md (RDR2 ride conversations that resume after interruptions and change with distance;
   hold-to-match a companion's pace; GTA VI's quiet missions and deliberate friction). Canon: game/story/cast.json:
     - Asha is a singer and never teaches the last line ("If the woods sing back, stop");
     - Dara keeps the ferry knot;
     - the ledger says the ferry came back empty;
     - Oswin's door line is "Did you keep it dry?".
   Plan and the lines themselves: docs/LISUNA-MISSION-PASS.md.
   Frame rules: one aside element built once, text written only when a line changes, no arrays or objects made per frame
   (the scripts are built once per leg). The work runs only while one of her legs owns the clock.
   ===================================================================================================================== */
HH.lisunaTalk=(()=>{
  const api={on:false,leg:null,err:null,shown:[],asked:[],speaker:''};
  const EAR=7,CALL=11,BACK=4.5;
  const COLOR={Asha:'#e8b56c',Oren:'#b9cc8c',Dara:'#9fc5d8',Oswin:'#cfcac0',Lisuna:'#f2cdb8'};
  const FULL={Asha:'Asha Wren',Oren:'Oren Clay',Dara:'Dara Wren',Oswin:'Oswin Reed',Lisuna:'Lisuna'};
  let el=null,nameEl=null,textEl=null,askEl=null,barEl=null;
  function ui(){
    if(el)return;
    el=document.createElement('aside');el.id='lisunaTalk';el.setAttribute('aria-live','polite');
    el.innerHTML='<style>'+
      '#lisunaTalk{position:fixed;left:50%;bottom:15vh;transform:translateX(-50%);width:min(780px,90vw);text-align:center;z-index:61;pointer-events:none;opacity:0;transition:opacity .22s;font:clamp(15px,2.05vw,20px)/1.38 Georgia,serif;color:#f6ead2;text-shadow:0 1px 3px #000,0 0 12px #000c}'+
      '#lisunaTalk.on{opacity:1}#lisunaTalk b{display:block;font:600 11px/1.7 system-ui;letter-spacing:.17em;text-transform:uppercase}'+
      '#lisunaTalk.thought span{font-style:italic;color:#eadbc4}#lisunaTalk.hum span{font-style:italic;color:#d8cfbf}'+
      '#lisunaTalk.far span{font-size:.9em;letter-spacing:.02em}#lisunaTalk.far b::after{content:" · calling";opacity:.7}'+
      '#lisunaTalk.low span{font-size:.86em;opacity:.8}'+   // her voice is gone (055zzzzzzzg)
      '#lisunaTalk i{display:block;margin:9px auto 0;width:max-content;max-width:90%;padding:5px 12px;font:normal 14px/1.4 system-ui;color:#ffe2ae;background:#120f0ccc;border:1px solid #e4c39766;border-radius:3px;pointer-events:auto;cursor:pointer;position:relative}'+
      '#lisunaTalk i[hidden]{display:none}#lisunaTalk i u{position:absolute;left:0;bottom:-1px;height:2px;background:#ffdca0;text-decoration:none}'+
      '</style><b></b><span></span><i hidden><em></em><u></u></i>';
    document.body.appendChild(el);
    nameEl=el.querySelector('b');textEl=el.querySelector('span');askEl=el.querySelector('i');barEl=el.querySelector('u');
    askEl.onclick=e=>{e.stopPropagation();answer()};
    window.addEventListener('keydown',e=>{if(R&&R.ask&&!e.repeat&&(e.code==='KeyX'||e.key==='Enter')){e.stopPropagation();answer()}},true);
  }
  // ---------- the lines ----------
  const T=(text,o)=>Object.assign({who:'',text},o);            // Lisuna's thought
  const A=(text,o)=>Object.assign({who:'Asha',text,near:1},o);  // Asha, aloud
  const resume={
    ahead:['There you are. As I was saying.','You didn’t hear a word of that, did you.','I’ll start again, since you were halfway up the hill.'],
    fold:['I was talking, Lisuna.','Lisuna. I was talking to you.'],
    spill:['Anyway.','Where was I.'],
    other:['Anyway.']
  };
  function script(id,s,live){
    const carrying=s.waterLeft!=null,kept=s.fold==='kept';
    const why={key:'why',label:'Lie · “The path under the fold is washed out.”',
      yes:[{who:'Lisuna',text:'The path under the fold is washed out. The rain took the edge.'},A('Is it. I didn’t hear any rain.')],
      no:[A(carrying?'That’s not an answer. That’s a girl carrying a jar.':'That’s a no. Or a not-yet. I can wait.')]};
    const ferry=[A('Dara still ties a ferry knot on the landing post every evening. In case.',{gate:'close',id:'knot'}),
      T('He’s up there. Behind the wall. Oren has a peg through his rope.',{after:'knot'}),
      A('She won’t let anyone say he’s dead. The ledger says the ferry came back empty. She says if it lied about that, it lied about everything.',{gate:'close',id:'ledger',after:'knot'}),
      T('Tell her. Tell her, and Dara will know before we reach the door.',{after:'ledger'})];
    if(id==='search')return [
      T('Outside edge of the foot. That’s her. That’s how she always walked.',{at:0}),
      T('The heel goes in too deep. She never weighed that much. Not even before.',{at:.3}),
      T('Uphill. Away from the sea. She would never walk away from the sea.',{at:.55}),
      T('Goats. I can smell the fold before I can see it.',{at:.8})];
    if(id==='dara')return [
      T('Only what I saw. Dara won’t take anything else.',{at:0}),
      T('Seen, -tha. Heard, -sen. Worked out, -ka. Mother made me say them before I could say my own name.',{at:.2}),
      T(s.sawCloth?'I saw the bowl. I saw the cloth on Oren’s arm, wet through. I saw Oswin eat.':'I saw Oswin at the post. I saw Oren beside him.',{at:.45}),
      T('He never asked for her. Nobody heard him ask for anything. It would be kinder to say he did.',{at:.7})];
    if(id==='escort')return carrying?[
      A('You always did that for her. Carried the heavy end and let her win.'),
      A('She’d hand you the empty jar and race you up the hill.'),
      A('So. You said I could ask on the way. Why are we going the long way?',{ask:why}),
      A('Asha hums under her breath: the barley song, the one you work to.',{hum:1}),
      ...ferry]:[
      A('Why are we going round by the stones?',{ask:why}),
      A('My arms are going to fall off, Lisuna. If they do, you’re carrying them home as well.'),
      A('Asha hums under her breath: the barley song, the one you work to.',{hum:1}),
      ...ferry,
      A('If this is about the Castilians, they’re down on the beach. Not up here.')];
    // She found Aulinai before this walk and sang her the last line (055zzzzzzk): Asha asks for the promise, and there is a third answer.
    // If the village stood at the wall that day, Asha knows she is dead, so it hangs on the song and not on "if you ever see her".
    if(id==='longway'&&s.strandSong){
      const sang={key:'sang',label:'“I already did, Asha.”',yes:[{who:'Lisuna',text:'I already did, Asha.',vo:'lisuna_last_29'},{who:'Asha',text:'Then you know what it’s for.',vo:'asha_last_04'}],no:[]};
      return [
        A('You and Aulinai. I used to hear you both before I saw you. Two sets of feet and one laugh.'),
        ...(s.strand==='home'?[A('I’ll teach you the harvest song, if you like. Not the last line. Nobody gets the last line.',{gate:'close',id:'terraces',ask:sang})]:[
          A('I keep thinking I hear her on the terraces.'),
          A('If you ever see her, don’t sing to her. Not the last line. Promise me.',{gate:'close',id:'terraces',ask:sang})]),
        T('Nearly there. Don’t look back at the wall.',{at:.78})];
    }
    if(id==='longway')return [
      A('You and Aulinai. I used to hear you both before I saw you. Two sets of feet and one laugh.'),
      A('I keep thinking I hear her on the terraces.',{gate:'close',id:'terraces',ask:{key:'aulinai',label:'Ask · “Do you think she’s still herself?”',
        yes:[{who:'Lisuna',text:'Do you think she’s still… herself? Wherever she is.'},A('I think the woods keep what they take. I don’t know what they give back.'),
          A('If you ever see her, don’t sing to her. Not the last line. Promise me.')],
        no:[A('You don’t have to talk about her. I just miss the noise.')]}}),
      A('I’ll teach you the harvest song, if you like. Not the last line. Nobody gets the last line.'),
      A('My mother used to say: if the woods sing back, stop.',{gate:'close',id:'woods',after:'terraces'}),
      T('Nearly there. Don’t look back at the wall.',{at:.78})];
    if(id==='rescue')return [
      T('Too far. I let her get too far.',{at:0}),
      T('The goats. Why are the goats screaming.',{at:.35}),
      T('Don’t fall. If you fall she’s alone with him.',{at:.7})];
    if(id==='treeline')return [
      {who:'Oren',text:'Here. Watch the light, Osi. That’s it.'},
      T('Don’t hurry. He follows a light. They all do.'),
      {who:'Oren',text:'You used to tell me I walked like a goat on a wall. Look at you now.'},
      {who:'Oswin',text:'Oswin hums. Two notes, a pause, two more: the ferry call.',hum:1},
      {who:'Dara',text:'He carried me across the landing on his shoulders. I was older than you are.'},
      T('The rope creaks every time he stops to look at the lamp.'),
      {who:'Oren',text:'I kept it dry, Osi. Every night. I kept it dry.'},
      {who:'Dara',text:'Lisuna. Whatever I say at the trees, you didn’t hear it.',at:.75}];
    if(id==='spring'||id==='dusk'){
      const site=live?.island?.site,watch=HH.shore18?.state?.()?.watch16;
      const L=live.L;
      return [
        ...(HH.closet16?.waiting?.()?[]:[T('Mother is grinding. She grinds when she can’t sleep, and she hasn’t slept.',{place:L.start,r:10})]),
        // She watched Mother's hand go to her stomach at "Veiso si." (055zzzk story.belly16). It feeds her
        // misreading, that he left because of her; she never learns what Ralena saw.
        ...(id==='spring'&&s.belly16===true?[T('“Because of you.” And her hand went to her stomach when she said it. Like I was still in there.',{place:L.start,r:14})]:[]),
        T(kept?'Not today. If Oren sees me at his wall he’ll think I’ve changed my mind.':'Tomorrow, before light. Dara said a lamp, a rope and nobody else.',{place:L.fold,r:22}),
        T('Aulinai used to put her whole face in the spring and come up laughing with her hair full of water.',{place:L.spring,r:8}),
        T(kept?'Dara’s ferry knot is on her post. Same as every day. She doesn’t know.':'Dara hasn’t tied a new knot today.',{place:L.dara,r:7}),
        ...(kept?[T('Asha’s door. Tonight I walk her the long way round and I can’t tell her why.',{place:L.asha,r:7})]:[]),
        ...(watch||site?.ridge?[T('The ship is still out there. It hasn’t moved since the first oar.',{place:watch||site.ridge,r:10})]:[]),
        T('It’s so quiet. Even the goats have stopped.',{idle:70})];
    }
    return null;
  }
  // ---------- the run of one leg ----------
  let R=null,carry=null;
  const S16=()=>(R.story.talk16||(R.story.talk16={asks:{},cuts:0,dropped:[],heard:0}));
  function start(id,ctx,live){
    const lines=script(id,ctx.story,{...live,island:ctx.island});
    if(!lines){R=null;carry=null;return}
    if(ctx.story.strandSong||HH.noVoice16?.gone?.(ctx.story))HH.lastVoice16?.warm('eve');   // the recorded ones of that evening, a leg ahead of being said
    const hoarse=HH.noVoice16?.lines?.(id,ctx.story);if(hoarse)lines.unshift(...hoarse);   // whoever walks with her hears that her voice is gone (055zzzzzzzg)
    ui();
    // The walk to the wide path and the long way are one walk to the player: the talk carries across the join, so a
    // question asked near the spring is still open (and still answerable) on the long way. Played on seed 905357006, the
    // first leg ended before Asha's question could open.
    if(id==='longway'&&carry&&carry.story===ctx.story&&carry.id==='escort'){
      R=carry;carry=null;R.id=id;R.live=live;R.progress=0;R.holdT=0;
      for(const l of lines){l.done=false;l.cuts=0;R.lines.push(l)}
      api.on=true;api.leg=id;return;
    }
    carry=null;
    R={id,story:ctx.story,live,lines,queue:[],cur:null,t:0,dur:0,wait:2.4,cut:null,backT:0,close:0,still:0,gaze:0,idle:0,
      ask:null,askT:0,prevX:false,cool:{},once:{},water:ctx.story.waterLeft,progress:0,n:0,holdT:0};
    for(const l of lines){l.done=false;l.cuts=0}
    api.on=true;api.leg=id;
  }
  // A recording stops with its line: whoever is cut off is cut off in sound too.
  function quiet(){const v=R?.cur?.vo,V=v&&HH.lastVoice16;if(V&&V.cur===v)V.hush(.14)}
  function stop(keep){
    if(!R)return;
    if(!keep)quiet();
    if(keep){carry=R;R=null;api.on=false;return}
    carry=null;R=null;api.on=false;api.leg=null;api.speaker='';if(el){el.classList.remove('on');askEl.hidden=true}
  }
  // At the destination a line still being said, or a question still open, holds the arrival for up to 9 s, the way a ride
  // conversation finishes at the hitching post. Played on seed 905357006, the long way reached Asha's door with her
  // question about Aulinai still open, and the answer was lost.
  function busy(dt){
    if(!R||!(R.ask||(R.cur&&R.cur.who&&R.cur.who!=='Lisuna'&&!R.cur.bark)))return false;
    R.holdT=(R.holdT||0)+dt;return R.holdT<9;
  }
  function dur(l){return Math.max(2.4,Math.min(7.5,1.4+l.text.length*.062))}
  function show(l,far){
    R.cur=l;R.t=0;R.dur=dur(l);R.far=!!far;api.speaker=l.who;
    R.vt=0;if(l.vo&&HH.lastVoice16){const v=HH.lastVoice16.play(l.vo);if(v){R.vt=v;R.dur=Math.max(R.dur,v+.5)}}   // the recorded ones (055zzzzzzx)
    el.className='on'+(l.who?'':' thought')+(l.who==='Lisuna'&&HH.noVoice16?.gone?.(R.story)?' low':'')+(l.hum?' hum':'')+(far?' far':'');
    nameEl.textContent=l.who&&!l.hum?l.who:'';nameEl.style.color=COLOR[l.who]||'#f2cdb8';
    textEl.textContent=l.text;
    api.shown.push([R.id,l.who,l.text]);if(api.shown.length>60)api.shown.shift();
  }
  function say(who,text,o){show(Object.assign({who,text,bark:1},o))}
  // A line in progress is cut off mid-word: what it was cut by is remembered and said when she is back.
  function cutOff(reason){
    const l=R.cur;if(!l)return;
    quiet();
    if(!l.bark&&l.who&&l.who!=='Lisuna'){
      textEl.textContent=l.text.slice(0,Math.max(4,Math.floor(l.text.length*Math.min(.85,R.t/R.dur))))+'—';
      l.cuts++;S16().cuts++;
      if(!R.cut){R.cut={line:l,reason};R.backT=0}
    }
    R.cur=null;R.wait=.9;api.speaker='';
  }
  function finish(){
    const l=R.cur;R.cur=null;api.speaker='';R.wait=1+((R.n++*7)%5)*.12;
    if(!l.bark){l.done=true;if(l.who&&l.who!=='Lisuna')S16().heard++}
    if(l.ask){R.ask=l.ask;R.askT=5.2;askEl.hidden=false;askEl.querySelector('em').textContent='X  '+l.ask.label;}
    else el.classList.remove('on');
  }
  function answer(){
    if(!R?.ask)return;
    const a=R.ask;R.ask=null;askEl.hidden=true;
    S16().asks[a.key]='yes';api.asked.push(a.key);
    R.queue.unshift(...a.yes);R.wait=.15;
  }
  function silence(){
    const a=R.ask;R.ask=null;askEl.hidden=true;
    S16().asks[a.key]='silent';
    R.queue.unshift(...a.no);R.wait=.6;
  }
  function pad(){
    try{const g=navigator.getGamepads?.();for(let i=0;g&&i<g.length;i++)if(g[i]?.buttons?.[2])return !!g[i].buttons[2].pressed}catch(_){}
    return false;
  }
  function near(q,p,r){return q&&Math.hypot(q.x-p.x,q.z-p.z)<r}
  function companion(){
    const id=R.id,live=R.live;
    if(id==='escort'||id==='longway')return live.pal;
    return null;
  }
  // Can this line start now?
  function ready(l,d,P){
    if(l.done)return false;
    if(l.near&&!(d<=EAR))return false;
    // Said only while she walks level with you, after a few seconds of it.
    if(l.gate==='close'&&(R.close<4||d>2.8))return false;
    if(l.at!=null&&R.progress<l.at)return false;
    if(l.place&&!near(l.place,P,l.r||8))return false;
    if(l.idle&&R.idle<l.idle)return false;
    if(l.after){for(const m of R.lines)if(m.id===l.after&&!m.done)return false}
    return true;
  }
  function bark(key,cool,who,text,reason,o){
    if((R.cool[key]||0)>0)return false;
    R.cool[key]=cool;
    if(R.cur)cutOff(reason||'other');
    say(who,text,o);return true;
  }
  function once(key){if(R.once[key])return false;R.once[key]=1;return true}
  function tick(dt,P,path,i){
    if(!R)return;
    if(path?.length)R.progress=Math.max(R.progress,i/Math.max(1,path.length-1));
    const pal=companion(),d=pal?Math.hypot(pal.x-P.x,pal.z-P.z):0,sp=Math.hypot(P.vx||0,P.vz||0);
    for(const k in R.cool)if(R.cool[k]>0)R.cool[k]-=dt;
    R.close=pal?Math.max(0,Math.min(20,R.close+(d<2.6?dt:-dt*.35))):0;
    R.still=sp<.15?R.still+dt:0;
    R.idle+=dt;
    // ---------- the prompt ----------
    const x=pad();
    if(R.ask){
      R.askT-=dt;barEl.style.width=Math.max(0,R.askT/5.2*100)+'%';
      if(x&&!R.prevX){R.prevX=x;answer();return}
      if(R.askT<=0)silence();
    }
    R.prevX=x;
    // ---------- reactions ----------
    const L=R.live.L;
    if(pal){
      const carrying=R.story.waterLeft!=null;
      if(d>CALL&&R.cur&&R.cur.near)cutOff('ahead');
      if(d>9&&once('short'))bark('short',99,'Asha','I’m taking the short way!','ahead',{far:1});
      // While a line is going she calls it instead (the 'far' look); between lines she calls for you.
      else if(d>6&&d<=9&&!R.cur)bark('wait',10,'Asha','Lisuna! Wait for me.','ahead');
      if(carrying&&R.story.waterLeft<R.water-9){
        R.water=R.story.waterLeft;
        if(R.water<=0){if(once('empty'))bark('empty',99,'Asha','That was all of it. That was our water for tomorrow.','spill')}
        else bark('spill',6,'Asha','Lisuna! That’s our water for tomorrow.','spill');
      }
      if(!carrying&&sp>2.65&&d<6&&!R.cur)bark('rush',16,'Asha','I’m not running with this. You run, if you like.');
      if(typeof CB!=='undefined'&&CB.crouch&&sp>.4&&d<6&&!R.cur&&once('crouch'))
        say('Asha','Why are you creeping? Get up. You look like a fox at a hen house.');
      if(R.still>5&&d<4&&!R.cur&&!R.ask&&!R.queue.length&&!R.cut){   // never in front of an answer she is still owed
        if(once('still1'))say('Asha','Are we waiting for something?');
        else if(R.still>12&&once('still2'))say('Asha',carrying?'Are you going to stand there holding my water all night?':'My arms, Lisuna.');
      }
      // Looking at Oren's wall: the camera faces (-sin yaw, -cos yaw).
      const fx=L.fold.x-P.x,fz=L.fold.z-P.z,fd=Math.hypot(fx,fz);
      const off=fd>1?Math.acos(Math.max(-1,Math.min(1,(-Math.sin(P.yaw)*fx-Math.cos(P.yaw)*fz)/fd))):9;
      R.gaze=fd<45&&off<.4&&d<6?R.gaze+dt:Math.max(0,R.gaze-dt*2);
      if(R.gaze>1.6&&!R.ask&&once('gaze')){
        if(R.cur)cutOff('fold');
        show({who:'Asha',text:'You keep looking up at Oren’s wall.',bark:1,ask:{key:'wall',label:'“The goats. I thought I heard the goats.”',
          yes:[{who:'Lisuna',text:'The goats. I thought I heard the goats.'},A('Goats always scream. It’s what they’re for.')],
          no:[A('…All right.'),T('She looked up at the wall too. Then she looked at me.')]}});
      }
    }
    if(R.id==='treeline'){
      const t=R.live.tension||0;
      if(t>.8)bark('rope',9,(R.n&1)?'Dara':'Oren',(R.n&1)?'Slower, Lisuna. He can’t keep your pace any more.':'Easy, easy, Osi. She’s not leaving you.');
    }
    // ---------- the line on screen ----------
    if(R.cur){
      R.t+=dt;
      if(R.cur.near&&pal){
        const far=d>EAR;
        if(far!==R.far){R.far=far;el.classList.toggle('far',far)}
      }
      if(R.t>=R.dur)finish();
      return;
    }
    if(R.ask)return;
    if((R.wait-=dt)>0)return;
    // ---------- what comes next ----------
    if(R.queue.length){show(R.queue.shift());return}
    if(R.cut){
      R.backT=d<BACK?R.backT+dt:0;
      if(R.backT<1)return;
      const {line,reason}=R.cut;R.cut=null;
      // Asha says why she stopped and starts again; the others simply say it again.
      if(line.who!=='Asha'){R.queue.push(line);return}
      if(line.cuts>=2){line.done=true;S16().dropped.push(line.id||line.text.slice(0,24));say('Asha','Never mind. It’ll keep.');return}
      const pool=resume[reason]||resume.other;
      say('Asha',pool[(line.cuts+R.n)%pool.length]);
      return;
    }
    for(const l of R.lines)if(ready(l,d,P)){if(l.place||l.idle)R.idle=0;show(l);return}
  }
  // ---------- hooks: the act's legs and its end ----------
  const play=HH.lisunaDays.play;
  HH.lisunaDays.play=function(ctx,resume){
    const travel=ctx.travel,finish=ctx.finish;
    ctx.travel=function(id,dest,o,done){
      stop();
      try{start(id,ctx,HH.lisunaDays.live?.()||{})}catch(e){api.err=e.message;R=null}
      const own=o.tick,ownHold=o.hold;let lastDt=1/30;
      o.tick=function(dt,p,leg,path,i){
        lastDt=dt;
        try{if(leg.wood){if(R?.cur)cutOff("other")}else tick(dt,p,path,i)}catch(e){api.err=e.message;stop()}
        return own?.apply(this,arguments);
      };
      o.hold=function(){return !!ownHold?.()||(id!=='escort'&&busy(lastDt))};
      return travel.call(this,id,dest,o,r=>{stop(id==='escort'&&r!=='left');done(r)});
    };
    ctx.finish=function(){try{record(ctx.story)}catch(e){api.err=e.message}stop();HH.lastVoice16?.free?.();return finish.apply(this,arguments)};
    return play.call(this,ctx,resume);
  };
  // The people who heard it remember it in their own records, with their own kinds (remember68 keeps one per kind a day).
  function record(story){
    const t=story.talk16;if(!t)return;
    const note=(name,kind,text)=>{try{const e=campaignPerson70(name);if(e)remember68(e,kind,text,0)}catch(_){}};
    if(t.asks.why==='yes')note('Asha Wren','lisunaTalk','Lisuna lied to me about the path under the fold.');
    if(t.asks.aulinai==='yes')note('Asha Wren','lisunaTalk2','Lisuna asked me if Aulinai is still herself. I made her promise about the last line.');
    if(t.asks.voice)note('Asha Wren','lisunaTalk5',t.asks.voice==='yes'?'Lisuna had no voice left. She said she had been calling the sea.':'Lisuna had no voice left. She wouldn’t say who she had been calling.');
    if(t.asks.sang==='yes')note('Asha Wren','lisunaTalk4','Lisuna sang Aulinai the last line. She told me on the way home.');
    if(t.asks.wall)note('Asha Wren','lisunaTalk3','Lisuna kept looking up at Oren’s wall on the walk home.');
    try{event71('lisunaTalk',{asks:{...t.asks},cuts:t.cuts,dropped:t.dropped.length,heard:t.heard})}catch(_){}
  }
  // A line added to a scene that 055zzzc stages, read from what was said on the way.
  api.coda=function(scene,story){
    const t=story?.talk16;if(!t)return '';
    if(scene==='home')return (t.asks.why==='yes'?'\n\nAt the door she turns back. “And Lisuna. The path under the fold isn’t washed out. I filled this jar from that side this morning.”':'')+
      (t.asks.aulinai==='yes'?'\n\n“Come by tomorrow. I’ll teach you the harvest song.” She almost smiles. “Not the last line.”':'');
    if(scene==='ending')return t.asks.why==='yes'?'\n\n“Asha says you lied to her about the path. You were always bad at it.” She looks at me a long time. “That is the one thing about you I never worry about.”':'';
    return '';
  };
  // The speaker turns her head to Lisuna; a listener does too while Lisuna speaks. 055zzzc's casts ask for this.
  const FACE={talk:false,look:undefined};
  api.face=function(name,a){
    FACE.talk=false;FACE.look=undefined;
    if(!R||!a)return FACE;
    const who=api.speaker,me=FULL[who]===name;
    FACE.talk=!!(me&&R.cur&&!R.cur.hum&&!(R.vt&&R.t>R.vt))||(name==='Oswin Reed'&&me);
    if(me||who==='Lisuna'||(R.ask&&name==='Asha Wren')){
      const rel=c117Yaw(P.x-a.x,P.z-a.z)-(a.yaw||0);
      FACE.look=Math.max(-.85,Math.min(.85,Math.atan2(Math.sin(rel),Math.cos(rel))));
    }
    return FACE;
  };
  api.voiced=id=>!!R&&R.id===id;
  api.debug=()=>R&&{id:R.id,cur:R.cur&&[R.cur.who,R.cur.text],far:R.far,close:+R.close.toFixed(1),cut:R.cut&&[R.cut.reason,R.cut.line.text],ask:R.ask&&R.ask.key,queue:R.queue.length,progress:+R.progress.toFixed(2),done:R.lines.filter(l=>l.done).length,talk16:R.story.talk16};
  return api;
})();

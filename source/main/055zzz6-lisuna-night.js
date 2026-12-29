/* =====================================================================================================================
   055zzz6 LISUNA16 night (HH.firstNight): Lisuna's eighteenth birthday, played on the generated campaign island.
   The supper and the bread, the two knocks, Aulinai in the ravine, the three covers of the surf crossing, the ship and
   the warning. The pending flag survives the island resize. At dawn the choices go
   into shore18.lisuna, where first contact (055h) reads her warning. English stands for Keilan here.
   Built by Codex. Research and direction: docs/LISUNA-FIRST-NIGHT.md, docs/LISUNA-OPENING.md, docs/LISUNA.md.
   ===================================================================================================================== */
// Before the canoe. The title can reload to resize the island, as for SISTERS16.
HH.firstNight=(()=>{
  const key='esmaru.lisuna.departure';
  let pending=null;
  function stage(result){
    pending=result;
    try{if(result)sessionStorage.setItem(key,JSON.stringify(result));else sessionStorage.removeItem(key)}catch(_){}
  }
  function take(){
    let result=pending;
    try{result ||= JSON.parse(sessionStorage.getItem(key))}catch(_){}
    stage(null);return result;
  }
  function play(root,next){
    const story={bread:false,told:false,knocked:false,noise:0,warning:''};
    let clock=0;
    const wrap=document.createElement('section');
    wrap.id='lisunaNight';
    wrap.innerHTML=`<style>
    #lisunaNight{position:absolute;inset:0;overflow:auto;background:radial-gradient(ellipse at 26% 60%,#5a3625,transparent 54%),linear-gradient(115deg,#1b2427,#100e11);color:#f4e6cc;font:17px/1.42 Georgia,serif}
    #lisunaNight article{display:grid;grid-template-columns:43% 1fr;gap:4%;align-items:center;max-width:1120px;margin:auto;min-height:100%;padding:5vh 5vw;box-sizing:border-box}
    #lisunaNight header,#lisunaNight small{font:600 12px/1.6 system-ui;letter-spacing:.14em;text-transform:uppercase;color:#deb886}
    #lisunaNight h2{font:normal clamp(24px,3vw,41px)/1.1 Georgia;margin:.55em 0}
    #lisunaNight p{white-space:pre-line;margin:1em 0}
    #lisunaNight button{display:block;text-align:left;width:100%;padding:.58em .86em;margin:.4em 0;border:1px solid #ad927657;border-radius:3px;background:#211e1c;color:inherit;font:inherit;cursor:pointer}
    #lisunaNight button[aria-current=true]{background:#47372b;border-color:#e4c397;box-shadow:inset 3px 0 #ffdda5}
    #lisunaNight footer{font:12px system-ui;color:#cebea9;margin-top:16px}
    #lisunaNight .wash{position:relative;height:8px;margin:14px 0;background:linear-gradient(90deg,#453733 36%,#699d99 36% 78%,#453733 78%)}
    #lisunaNight .wash i{position:absolute;top:-4px;height:16px;width:3px;background:#ffeaba}

    @media(max-height:520px){#lisunaNight{font-size:14px}#lisunaNight article{padding:2vh 4vw}#lisunaNight p,#lisunaNight h2{margin:.45em 0}}
        #lisunaNight{background:transparent;pointer-events:none;display:flex;align-items:flex-end;justify-content:center}
    #lisunaNight[hidden],#lisunaNight canvas,#lisunaNight header{display:none}
    body.lisuna16.pursuit16 #obj837.quiet1199 p{display:block!important;white-space:normal;line-height:1.3}
    body.lisuna16>div:not(#obj837,#compass837,#qg837,#mark837,#chev837){visibility:hidden!important}
    body.lisuna16:not(.pursuit16)>div{visibility:hidden!important}
    #secondKnock::backdrop{background:none}
    #lisunaNight article{margin:0;pointer-events:auto;display:block;min-height:0;max-height:48%;overflow:auto;background:linear-gradient(0deg,#090b0dfc,#101419da);width:100%;padding:12px 6vw;max-width:none;font-size:15px}
    #lisunaNight article>div{max-width:920px;margin:auto}
    #lisunaNight h2{display:inline;font-size:20px;margin-right:20px}
    #lisunaNight p{margin:6px 0}
    #lisunaNight nav{display:flex;gap:8px;flex-wrap:wrap}
    #lisunaNight nav button{flex:1 1 125px}
    #lisunaNight nav[hidden]{display:none}
    #lisunaNight button{padding:6px 12px;margin:0}
    #lisunaNight footer{margin-top:5px}
    </style><article><div><header>Lisuna　 /　 Ash Vale</header><h2></h2><small></small><p aria-live="polite"></p><div class="pace"></div><nav></nav><footer>↑ ↓　Choose　　 A / Enter　Act　　 B / C　Crouch</footer></div></article>`;
    root.appendChild(wrap);
    const island=HH.islandNight.begin(root,knock);
    const el=q=>wrap.querySelector(q);
    const score=new Audio('audio/music/polished2/score-culture_keilan_hearth.m4a');
    score.loop=true;score.volume=Math.min(1,S.volume*.48);
    if(S.music)score.play().catch(()=>{});
    let observed=0,failures=0,watch=false,alert=0,watchTime=0,retreat=0,chase=null,focus=0,choices=[],last=performance.now(),paint=0,closed=false,timer,walk=null,until=0,stick=0;
    let birthday=null,meal=null,supperTimer=null;
    // A slow GPU can leave a whole tap between paints. Use the same controller
    // poll and button history as the film. Never render from the timer.
    function resetSupperClock(){last=performance.now()}
    function pollSupper(){
      if(birthday&&!document.hidden&&performance.now()-last>=24)lisunaOpening.poll?.(true);
    }
    function stopSupperClock(){
      if(supperTimer!==null)clearInterval(supperTimer);
      supperTimer=null;
      document.removeEventListener('visibilitychange',resetSupperClock);
    }
    let held=null,cue=null,fresh=0,acted=null;
    let direction=null,reel=null,liveBeat=null,musicAt=performance.now();
    function select(i){
      focus=(i+choices.length)%choices.length;
      const buttons=el('nav').children;
      for(let k=0;k<buttons.length;k++)buttons[k].setAttribute('aria-current',String(k===focus));
      buttons[focus].scrollIntoView({block:'nearest'});
    }
    function scene(title,speaker,text,mood,options){
      liveBeat=null;
      const spoken=text.match(/^“([^”]+)/)?.[1];
      // A recorded line after the table plays with its page (055zzzzy); the speaker talks for as long as the take.
      const take=HH.supperVoice16?.scene(text)||0;
      // A page spoken take by take (055zzzzy, PAGES): each paragraph shows when its voice starts.
      held=null;cue=HH.supperVoice16?.pages.page(text)||null;
      island.scene(title,speaker,spoken?Math.max(Math.min(6,spoken.length*.062),take):0,mood,/I catch it\.$/.test(text)?'catch16':'');
      // The score follows the scene's mood (055zzzzj, SCORE16).
      if(typeof SCORE16!=='undefined')SCORE16.scene(title,speaker,mood);
      el('h2').textContent=title;el('small').textContent=speaker;el('p').textContent=text;
      // The caption is only what somebody says; what they do is seen (055zzzzzzl, ACTED16).
      acted=HH.acted16?.begin(title,text,speaker,cue,take,options.length)||null;
      el('h2').style.display=acted?'none':'';   // a title under a silent picture reads as a caption
      if(acted){el('small').textContent='';el('p').textContent=''}
      else if(cue){
        const box=el('p');box.replaceChildren();
        text.split('\n\n').forEach((s,i)=>{const b=document.createElement('span');b.textContent=(i?'\n\n':'')+s;b.style.cssText='transition:opacity .35s;opacity:'+(i?0:1);box.appendChild(b)});
      }
      // A quoted answer is said aloud as it is chosen, by tap, key or pad (055zzzzy).
      if(HH.supperVoice16&&options.some(o=>o[0].includes('“')))options=options.map(([label,fn])=>[label,()=>{const t=HH.supperVoice16.pages.ask(label);if(t)return hold(label,t,fn);HH.supperVoice16.pick(label);fn()}]);
      el('.pace').replaceChildren();walk=null;choices=options;
      const nav=el('nav');nav.replaceChildren();
      for(const [label,fn] of options){
        const b=document.createElement('button');b.textContent=label;
        b.onclick=e=>{e.stopPropagation();if(!closed)fn()};nav.appendChild(b);
      }
      if(choices.length)select(0);
      if(acted?.holds)nav.hidden=true;
    }
    // The words of a page as they are said, one at a time, and the choices once the picture has told its part.
    function captions(dt){
      if(!acted||held)return;const n=HH.acted16.run(dt,island);
      if(n){el('small').textContent=n.who;el('p').textContent=n.say}
      else if(acted.holds&&acted.quiet){acted.quiet=false;el('small').textContent='';el('p').textContent=''}   // said; the picture goes on
      if(acted.up){acted.up=false;el('nav').hidden=false}
    }
    // She asks out loud first: the page waits for her voice, then the answer comes. A goes on.
    function hold(label,t,fn){
      const go=()=>{held=null;el('nav').hidden=false;fn()};
      held={until:clock+t,go};choices=[['',go]];focus=0;cue=null;
      el('small').textContent='Lisuna';el('p').textContent=label;el('nav').hidden=true;
    }
    function knock(q=P){
      const hit=()=>island.mix.hit(q);
      // The time between the two is the player's own, from Aulinai's door (055zzzzzzzq); a third of a second without one.
      hit();clearTimeout(timer);timer=setTimeout(hit,1000*(HH.knockGap16=Math.max(.16,Math.min(1.2,+story.doors16?.gap||.34))));
    }
    // A knock of somebody's knuckles in an acted page (055zzzzzzl), or the shutters going to.
    if(HH.acted16)HH.acted16.knock=(q,kind)=>{const at={x:q[0],y:q[1],z:q[2]};island.mix.hit(at,kind==='shutter')};
    function exit(){
      closed=true;HH.acted16?.close();stopSupperClock();meal?.close();HH.supperVoice16?.stop();island.close();clearTimeout(timer);score.pause();if(typeof SCORE16!=='undefined')SCORE16.close();wrap.remove();
    }
    function supper(){
      const sharp=story.supperReply16==='sharp',quiet=story.supperReply16==='silent';
      // Her choice in the memory (055zzzl, story.ralena16) stays with her after supper. Lisuna sees only how she acts.
      const after=story.ralena16==='fought'?'Mother scrubs the bowls long after they’re clean. Her knuckles are white on the rim.\n\n':
        story.ralena16==='yielded'?'Mother touches my hair every time she passes, the way she did when I was small. She doesn’t seem to know she’s doing it.\n\n':'';
      const edge=after+(sharp?'Mother folds the leaf over the bread. Once. Twice. I wait for her to answer. She slides it across the mat without looking up.':
        quiet?'She puts the crisp edge by my hand. I turn it over. On the underside, her thumb has left a little hollow.':
        '“I saved you the other end.”\n\nShe’s wrapped it in a leaf. Her thumb keeps folding the same corner.');
      scene('The crisp edge',sharp||quiet?'Lisuna':'Mother',edge,sharp?'grief':'warm',[
        ['Wrap half for Aulinai.',()=>{story.bread=true;reply()}],
        ['Give Mother the other half.',reply]
      ]);
    }
    function reply(){
      scene('The crisp edge','Lisuna',story.bread?'“Aulinai’ll make me hold them up side by side.”':'“Mama, here. Sit with me a little longer.”','warm',[
        ['Pass the bowl.',()=>{
          knock();
          scene('Two knocks','At the edge of the firelight','Two taps on wood. Close together.\n\nMother’s hand closes over mine. “Lisuna. Who’s out there?”','fear',[
            ['“It’s her. Keep the lamp lit.”',()=>{story.told=true;woods()}],
            ['“A branch.” Slip out alone.',woods]
          ]);
        }]
      ]);
    }
    function woods(){
      chase=true;
      island.chase(lost=>{
        meal?.close();meal=null;
        chase=false;stick=-1;
        if(lost){story.lost=true;crawl()}else friend();
      },meal);
    }
    function friend(){
      story.ravine16={x:P.x,y:P.y,z:P.z};
      const opts=[['Tap twice on the bark.',()=>{story.knocked=true;knock();recognition()}],['Whisper her name.',recognition]];
      if(story.bread)opts.unshift(['Put the bread where she can reach it.',()=>{
        story.offered=true;scene('The smaller piece','Aulinai','She breaks it exactly in half. She puts the larger piece back on the stone for me. She can’t eat hers.','grief',opts.slice(1));
      }]);
      scene('The smaller piece','The ravine','Aulinai. Her wrists are thinner than the knots on her ochre wrist cord. She tries to speak. Only air comes out.\n\nThere’s rope round her other arm. She keeps looking past me, towards the water.','grief',[['Hold still.',cutIt]]);
      // Jessie, 25 Dec 2026: her hair "was at her feet and she cut it when aluinai went missing"; "I like the you cut it line add it to
      // the script". Aulinai reads it off her, so in Keilan it ends in -ka, I worked it out. They are the only words she gets out. The
      // rope is not rope: it is Lisuna's own braid. She cut it in the woods, and Aulinai found it (055zzzc, the first strand).
      function cutIt(){
        scene('The smaller piece','Aulinai','She’s looking at my hair. At where it stops. Then at my feet, where it used to.\n\n“You cut it.”\n\nThat’s all she can get out.','grief',opts);
      }
    }
    function recognition(){
      scene('The smaller piece','Lisuna',story.knocked?'“You remember.”\n\nTwo soft taps answer. Then she runs.':'“Aulinai, wait. I’m not afraid of you.”\n\nShe flinches at my voice. I lose her among the trunks.','grief',[
        ['Follow her tracks to the tide line.',()=>crawl()]
      ]);
    }
    // 23 Dec (055zzzzz, CRAWL16): the landing is a belly crawl on the stick, from the tide line to the trees, in place of the
    // three timed covers below. cross() stays as the fallback for an island with no path home to crawl along.
    function crawl(resume){
      if(HH.landingCrawl16?.play({story,island,scene,el,decide,
        direct:fn=>{direction=fn},
        checkpoint:leg=>island.checkpoint({leg,story:{...story}}),
        travel(id,dest,o,done){
          chase=true;stick=-1;
          island.travelTo(id,dest,o,r=>{chase=false;stick=null;el('footer').textContent='↑ ↓ Choose    A / Enter Act';done(r)});
        }},resume))return;
      cross(0);
    }
    // A performed conversation. No click-through between lines and no movement
    // until the actors yield the scene. Interventions use their own edge-triggered inputs.
    function perform(lines,v,done){
      const nav=el('nav'),footer=el('footer');
      const r=reel={i:0,lines,v,done,elapsed:0,danger:0};
      scene('The bowl','','','guard',[]);
      Object.assign(v,{pan:0,pitch:0,lean:0,idle:0,touchLean:0,low:false,seen:false});
      island.observeScene(v);
      const actions=[['Crouch · B',()=>low()],['Lean',()=>{v.touchLean=v.touchLean?0:1}],['Interrupt · X',()=>stopReel('called')],['Step away · Y',()=>stopReel('away')]];
      for(const [label,fn] of actions){
        const b=document.createElement('button');b.textContent=label;
        b.onclick=e=>{e.stopPropagation();if(reel===r)fn()};nav.appendChild(b);
      }
      reelLine(r);
    }
    function reelLine(r){
      const [speaker,text,duration,shot]=r.lines[r.i];
      r.elapsed=0;r.v.shot=shot;r.v.speaker=speaker;
      const aloud=!HH.acted16||/“/.test(text);HH.acted16?.turnTo(text);
      el('small').textContent=aloud?speaker:'';el('p').textContent=aloud?text:'';   // what is not said is seen (055zzzzzzl)
      const said=HH.supperVoice16?.pages.page(text);   // a line lasts as long as its voice
      r.lasts=said?Math.max(duration,said.len+.75):duration;
      island.scene('The bowl',speaker,r.lasts-.48,'guard');
    }
    function stopReel(reason){
      if(!reel)return;
      const r=reel;reel=null;HH.supperVoice16?.pages.hush();
      island.observeScene(null);el('nav').replaceChildren();stick=null;
      el('footer').textContent='↑ ↓ Choose    A / Enter Act';
      r.done(reason);
    }
    function reelFrame(g,b,prev,dt){
      const r=reel,v=r.v;
      if(b[2]&&!prev[2])return stopReel('called');
      if(b[3]&&!prev[3])return stopReel('away');
      island.observeInput(g,dt);
      r.elapsed+=dt;
      const leaning=Math.abs(v.lean)>.52;
      r.danger=clamp(r.danger+dt*(leaning&&!v.low?1:-1.75),0,2.2);
      if(r.danger>=2.2&&!v.known)return stopReel('spotted');
      if(v.shot==='hands'&&Math.abs(v.pan)<.35&&Math.abs(v.pitch)<.29){
        v.study=(v.study||0)+dt*(leaning?2:1);
        if(v.study>1.55)v.seen=true;
      }
      const msg=r.danger>.6&&!v.known?'Oren is turning · crouch or ease back':v.shot==='hands'&&v.seen?'Blood is soaking through Oren’s bandage.':v.low?'Low behind the wall':'Right stick / drag to look · left stick / A D to lean · C / X / Y';
      if(el('footer').textContent!==msg)el('footer').textContent=msg;
      if(r.elapsed>=r.lasts){
        if(++r.i===r.lines.length)return stopReel('heard');
        reelLine(r);
      }
    }
    function low(){
      if(birthday||direction?.locked())return false;
      if(reel){reel.v.low=!reel.v.low;el('nav').firstChild.textContent=reel.v.low?'Rise · B':'Crouch · B';return true}
      if(!walk&&!watch&&!chase)return false;
      if(chase&&HH.footing16?.asking())return true;   // B was asked for: she catches herself (055zzzzzzzk)
      crouch111(!CB.crouch);return true;
    }
    function fail(){
      el('nav').hidden=false;el('footer').textContent='↑ ↓ Choose    A / Enter Act';
      failures++;const caught=watch;watch=false;island.releaseLook();noiseHit(.36,.27,500);
      scene('Mission failed','The first landing',caught?'Gil follows Álvaro’s glance. He sees you rise. The men drag you to the boat.':'A stone cracks against the rocks. One of the men turns. The bolt catches you before you reach the tree.','fear',[
        ['Retry from the gully.',()=>{story.noise=alert=0;island.resetSea();cross(0)}],
        ...(failures>=3?[['Skip the crossing · retreat without the landing place.',()=>{story.noise=1;decide(false)}]]:[])
      ]);
    }
    function cross(i){
      if(i===3)return ship();
      scene(['The gully','Loose stones','The last tree'][i],'Cover '+(i+1)+' of 3',
        'B / C to crouch. Move on the breaking wave. A second sound will give you away.','guard',[
          ['Cross to cover',()=>{
            if(!walk)return;
            const safe=walk.safe,quiet=CB.crouch;walk=null;
            alert+=Number(!safe)+Number(!quiet);
            if(alert>=2)return fail();
            if(!safe||!quiet){story.noise++;noiseHit(.24,.21,900)}
            else sfx.step();
            cross(i+1);
          }],
          ['Wait for a long swell and crawl.',()=>{if(!CB.crouch)crouch111(true);until=clock+3;el('nav').hidden=true;if(HH.acted16){el('p').textContent='';el('footer').textContent='Belly to the ground. Wait for the next wave…'}else el('p').textContent='Belly to the ground. Wait for the next wave…';walk.crawl=true}]
        ]);
      el('nav').hidden=false;
      el('.pace').innerHTML='<div class="wash"><i></i></div><small></small>';
      walk={i,start:clock,safe:false,marker:el('.wash i'),label:el('.pace small')};
    }
    function ship(){
      watch=true;observed=watchTime=retreat=0;
      scene('The ship','Behind the trunk','“Don Álvaro … aquí …”  I know “here.” The elders taught me that much.','fear',[
        ['Slip away',()=>{if(watchTime>=4&&CB.crouch)leave()}]
      ]);
      island.watch();el('nav').hidden=true;
      el('footer').textContent='Right stick / drag to look · B / C crouch · Stay low';
    }
    function leave(){
      island.releaseLook();watch=false;el('nav').hidden=false;
      el('footer').textContent='↑ ↓ Choose    A / Enter Act';
      decide(observed>=4);
    }
    // Nobody says these: the men do it, down there (055zzzzzzn).
    const seen=text=>{if(HH.acted16){HH.acted16.turnTo(text);el('p').textContent='';el('small').textContent=''}else el('p').textContent=text};
    function observe(g,dt){
      const before=watchTime;watchTime+=dt;island.look(g,dt,watchTime);
      if(!CB.crouch)alert+=dt*1.35;
      if(alert>=2)return fail();
      if(before<2&&watchTime>=2)seen('The man in the hat looks straight at me. For a moment I want him to keep looking. I hate that I do.');
      if(before<4&&watchTime>=4){
        seen('Gil turns. Álvaro points down the beach, away from me.');
        el('nav').hidden=false;
      }
      if(watchTime>=4&&CB.crouch&&island.observing()&&observed<4){
        observed+=dt;
        if(observed>=4)seen('Gil points beyond the headland. The rowers change sides. They’re hauling the boat around the point. I can show Mother where.');
      }
      el('footer').textContent=!CB.crouch?'Exposed · B / C to crouch now':watchTime<4?'Stay low · Right stick / drag to look':(observed>=4?'Second landing identified':island.observing()?'Watch the rowers · '+Math.floor(observed*25)+'%':'Look back toward the boat')+' · Pull back or A to leave';
      retreat=g?.axes[1]>.55?retreat+dt:0;
      if(retreat>.45&&watchTime>=4&&CB.crouch)leave();
    }
    function decide(listen){
      const detail=listen;
      scene('The way home','Lisuna',detail?'“They’re moving the boat. I can show the others where.”':story.crawl16?.seen?'“They saw me run. Now they know somebody lives here.”':story.noise?'“They heard me on the stones. If I stay, they’ll find the path.”':'“I can get home ahead of them. If I go now.”','guard',[
        ['Warn the households.',()=>end(detail?'boat':'ship')],
        ['Keep the trail secret. Go home alone.',()=>end('silent')]
      ]);
    }
    // Save at the start of each walk. The night controller still owns the island and the gamepad.
    function end(warning){
      story.warning=warning;
      depart('lamp');
    }
    function depart(leg,resume=false){
      if(!resume)island.checkpoint({leg,story:{...story}});
      island.setLamp(story.lamp!=='dark');
      chase=true;stick=-1;
      const near={lamp:'home',home:'home',weaver:'thread',ridge:'watch'}[leg];if(near)HH.supperVoice16?.pages.warm(near);   // the lines waiting where she is going
      const goals={
        lamp:['Reach the homecoming light','Follow the path back through the ravine.'],
        home:['Go home to Ralena',story.warning==='silent'?'Get inside without waking the others.':'Take the warning to the Reed House.'],
        weaver:['Find Asha on the spring path',story.trust?'Ask her about the ochre cord.':'Get past the houses before Mother wakes.'],
        ridge:['Reach Ivo below the skyline','Crouch before the bend. Ease the stick near the watch.']
      };
      island.travel(leg,...goals[leg],exposed=>{
        chase=false;stick=null;
        el('footer').textContent='↑ ↓ Choose    A / Enter Act';
        if(leg==='lamp')return lamp();
        if(leg==='home')return hearth();
        if(leg==='weaver')return weaver();
        if(exposed)return skyline();
        lookout();
      },leg==='lamp'?story.crawl16?.at:null);   // after the crawl, the walk home starts at the trees (055zzzzz)
    }
    function lamp(){
      scene('Kaisola','Lisuna','When I was small, I asked Mother how Father would know me if he came home. She said, “You’ll be the one holding the lamp.”\n\nFrom the sea you can follow our lamps all the way home.', 'fear',[
        ['Shield the flame for Aulinai.',()=>{story.lamp='shielded';depart('home')}],
        ['Pinch out the wick. Hide the path.',()=>{story.lamp='dark';depart('home')}]
      ]);
    }
    function hearth(){
      const line=story.warning==='silent'?(story.told?'I tell Mother I lost the trail. I say nothing about the ship.':'“It was only a branch, Mother.”\n\nI wash the sand from between my toes before she can see it.'):story.warning==='boat'?'I draw the second landing in the ash. Mother sends runners to the spring.':'I tell them about the ship. The first shutters close before I finish.';
      const memory=story.lost?'I keep looking at the door.':story.offered?'Mother turns the piece of bread over. She knows those little half-moons in the crust.':story.knocked?'I tap twice on the ground. Mother puts down the bowl.':'I nearly say her name.';
      const wet=story.crawl16?.wet?'\n\nMy hair is still wet. Mother looks at it, and at me, and says nothing.':'';   // she swam away from the landing (055zzzzz)
      scene('Before dawn','Lisuna',line+wet+'\n\n'+memory,'grief',[
        ['Sit beside Mother.',()=>{
          scene('The missing','Ralena',story.lamp==='dark'?'“I saw the light go out. For a moment I thought I’d have to add your name.”':'“You turned the lamp inland. Who are you keeping it for?”','grief',[
            ['Tell her about Aulinai.',()=>confide(true)],
            ['“I still think he might come home.”',()=>confide(false)]
          ]);
        }]
      ]);
    }
    function confide(trust){
      story.trust=trust;
      const reply=trust?(story.lost?'“Then tell me what you saw. Where did you lose her?”':'“Did she know you?”'):'“You asked me once if he’d know you. You never asked if you’d know him.”';
      const answer=trust?(story.lost?'“At the bend. I should have run faster.”':story.offered?'“She gave me the bigger piece.”':story.knocked?'“She answered me.”':'“I don’t know. I think I frightened her.”'):'“I thought you’d be there to tell me.”';
      scene('The missing','Ralena',reply+'\n\n'+answer,'grief',[
        [trust?'Ask Mother to keep watch. Find Asha.':'Wait until she sleeps. Find Asha.',()=>depart('weaver')]
      ]);
    }
    function weaver(){
      const sight=story.lamp==='dark'?'“I lost the turn in the dark. I had to feel my way along the wall.”':'“Your lamp brought me home. Look what caught on the thorn below it.”';
      scene('A broken thread','Asha',sight+'\n\nA short length of ochre cord. Three knots and a fourth pulled tight against them. I tied that one with my teeth.','grief',[
        ['Ask which way the tracks went.',()=>{
          const words=story.trust?'“Your mother sent me to find you. Ivo’s on the cliff path. Someone went by him barefoot.”':'“You know whose it is. You’re doing that thing where you look at my hands instead of my face.”';
          scene('A broken thread','Asha',words+'\n\n“Go low when you see Ivo. A man on the water can count every head on that ridge.”','guard',[
            ['Give Asha the cord for Mother.',()=>{story.cord='home';depart('ridge')}],
            ['Tie it around your wrist.',()=>{story.cord='wrist';depart('ridge')}]
          ]);
        }]
      ]);
    }
    function skyline(){
      story.ridgeFails=(story.ridgeFails||0)+1;
      scene('Mission failed','The cliff watch','A voice carries up from the boat. Ivo drops flat. A second voice answers from directly below us. They’ve found the watch.','fear',[
        ['Retry from Asha’s path.',()=>depart('ridge')],
        ...(story.ridgeFails>=3?[['Let Ivo lead you under cover.',lookout]]:[])
      ]);
    }
    function lookout(){
      scene('The cliff watch','Ivo',story.warning==='boat'?'“Right where you said. I moved the water carriers before they came.”':story.warning==='ship'?'“We saw the sail. We didn’t see the little boat until it was under us.”':'“You were on the strand. How long have you known there were men out there?”','guard',[
        ['“Did a girl pass you?”',()=>{
          scene('The cliff watch','Ivo','“I heard someone on the path. I called out twice. Whoever it was stopped walking.”\n\nHis hand starts up again. I catch it.','fear',[
            ['Take his place. Send him to the houses.',()=>vigil('alone')],
            ['Ask him to stay and guard the spring.',()=>vigil('guard')]
          ]);
        }]
      ]);
    }
    let lastOar=0;
    function vigil(post){
      story.post=post;
      scene('The first oar','Lisuna',story.cord==='wrist'?'The fourth knot presses into my palm. I listen for the second knock.':'I picture Mother smoothing the cord across her knee. She’ll know whose knot it is.' ,'grief',[
        ['Listen.',()=>{
          knock();
          scene('The first oar','Lisuna','Ne silotha.  I hear it.\n\nWood against wood. I nearly call out. Then the blade of an oar comes out of the water.\n\n“Don Álvaro?”','fear',[
            ['Stay until first light.',()=>{if(clock>=lastOar)own(()=>days())}]
          ]);
          lastOar=clock+Math.max(6,cue?cue.len+1:0);   // after Gil's voice, once the picture has had a moment
          el('nav').hidden=true;el('footer').textContent='';
        }]
      ]);
    }
    // Here the story first shows Mateo, so here it asks the player what he owns (055zzr). He stays in the picture: only the words change.
    function own(next){
      const A=typeof SISTERS16!=='undefined'&&SISTERS16.due?.()?SISTERS16:null;if(!A)return next();
      const [told,question,answers]=A.words,nav=el('nav');acted=null;cue=null;held=null;
      el('h2').style.display='none';el('small').textContent='Mateo Arnal';el('p').textContent=told+'\n\n'+question;
      nav.replaceChildren();choices=answers.map(([label,,k])=>[label,()=>{A.answer(k);next()}]);
      answers.forEach(([label,more],i)=>{const b=document.createElement('button'),w=document.createElement('span'),s=document.createElement('span');w.textContent=label;s.textContent=more;s.style.cssText='display:block;font-size:.78em;opacity:.72;margin-top:.15em';w.appendChild(s);b.appendChild(w);b.onclick=e=>{e.stopPropagation();if(!closed)choices[i][1]()};nav.appendChild(b)});
      nav.hidden=false;select(0);el('footer').textContent='What you answer can change later, by what you do';
    }
    // Lisuna's act goes on for days (055zzzc). This chapter keeps the island, the pad and the checkpoint.
    function days(resume){
      HH.lisunaDays.play({story,island,scene,knock,el,perform,
        direct:fn=>{direction=fn},clock:()=>clock,onFrame:fn=>{liveBeat=fn},
        checkpoint:leg=>island.checkpoint({leg,story:{...story}}),
        travel(id,dest,o,done){
          chase=true;stick=-1;
          island.travelTo(id,dest,o,r=>{chase=false;stick=null;el('footer').textContent='↑ ↓ Choose    A / Enter Act';done(r)});
        },
        finish(){exit();next(story)}
      },resume);
    }
    function input(k){
      // A scene with no choices (a held beat, or Lisuna's hands at work, 055zzzzh) ignores A and the stick.
      if(closed||birthday||direction||chase||reel||walk?.crawl||!choices?.length)return;
      if(acted?.holds){HH.acted16.sooner();return}   // the picture is still telling it: this press only brings the choices up
      if(k===0)choices[focus][1]();
      else if(k)select(focus+k);
    }
    function frame(g,buttons,prev,inputOnly=false){
      // On the way past the four doors there is no music at all: the first notes of the game are Asha's own humming (055zzzzzzzq).
      const music=S.music&&!direction&&!birthday?.quiet&&!HH.sistersWood?.quiet&&!HH.doorsWalk16?.live?S.volume*(island.mix.quiet?.075:chase?.30:.16):0;
      if(typeof SCORE16==='undefined'||!SCORE16.mix(score,music))score.volume+= (music-score.volume)*Math.min(1,(performance.now()-musicAt)/220);
      musicAt=performance.now();
      // The press that ends an acted scene must not also take the choice that comes up after it; nor the next one, still meant for the line before.
      if(direction&&!document.hidden){direction.input(buttons,prev,g);if(!direction&&!chase&&!birthday){fresh=last=performance.now();return}}
      if(direction&&document.hidden){last=performance.now();return}
      if(chase){island.follow(g,buttons);return}
      const now=performance.now();
      if(birthday){
        if(document.hidden)return;
        if(supperTimer===null){
          last=now;
          document.addEventListener('visibilitychange',resetSupperClock);
          supperTimer=setInterval(pollSupper,32);
        }
        // Supper uses visible seconds. Only movement needs the simulation cap.
        const elapsed=Math.max(0,(now-last)/1000);last=now;clock+=elapsed;
        birthday.step(g,buttons,prev,elapsed);
        if(!inputOnly&&(birthday?.remembering||now-paint>=32)){paint=now;island.paint()}
        return;
      }
      const dt=Math.min(.18,(now-last)/1000);clock+=dt;last=now;
      HH.supperVoice16?.pages.run(dt);
      captions(dt);
      if(cue&&!acted){const box=el('p').children;for(let i=1;i<box.length;i++)if(box[i].style.opacity==='0'&&cue.shown(i))box[i].style.opacity='1'}
      if(held&&clock>=held.until){held.go();return}
      if(direction){direction.tick(dt);if(!direction)fresh=now;if(direction&&!chase)island.paint();return}
      if(reel){
        if(!document.hidden)reelFrame(g,buttons,prev,dt);
        if(reel){paint=now;island.paint()}
        return;
      }
      if(lastOar&&clock>=lastOar){lastOar=0;el('nav').hidden=false;el('footer').textContent='A / Enter   Continue when ready'}
      if(watch)observe(g,dt);
      if(liveBeat){const fn=liveBeat;fn(dt);if(liveBeat!==fn)return}
      if(walk){
        if(walk.crawl){
          if(clock>=until){el('nav').hidden=false;cross(walk.i+1)}
        }else{
          const progress=((clock-walk.start)/(story.knocked?3.6:2.9))%1;
          const safe=progress>=.36&&progress<=.78;
          if(safe&&!walk.safe)noiseHit(.85,.12,470);
          walk.safe=safe;walk.marker.style.left=(progress*100)+'%';
          walk.label.textContent=(CB.crouch?'Low':'Standing')+(alert?' · Crew listening':'')+(safe?' · Surf breaking · move':' · Water receding · wait');
        }
      }
      if(now-paint>=50){paint=now;island.paint()}
      const y=g?.axes[1]||0,dir=Math.abs(y)>.55?Math.sign(y):0;
      if(buttons[0]&&!prev[0]){if(now-fresh>420)input(0)}
      else if(buttons[12]&&!prev[12])input(-1);
      else if(buttons[13]&&!prev[13])input(1);
      else if(dir&&stick!=null&&dir!==stick)input(dir);
      if(!dir||stick!=null)stick=dir;
    }
    const saved=HH.whoWakes16?.saved()||HH.shore18.state().lisuna;   // a later day of hers (055zzzzo), or her first act
    const edge=saved?.pending&&saved.leg==='supperReply16'&&saved.story;
    if(saved?.pending&&saved.leg&&saved.story&&!edge){
      Object.assign(story,saved.story);
      if(saved.leg==='crawl16')crawl(true);else if(HH.lisunaDays.owns(saved.leg))days(saved.leg);else depart(saved.leg,true);
    }else{
      if(edge)Object.assign(story,edge);
      // From the title she has walked up from her rock (HH.walkHome16): the last of the way is the player's, and her people sit round the fire already.
      const c=!edge&&HH.walkHome16?.way?HH.birthday16.clearing(island.site.start):null,seat=c&&{x:c.x,y:c.y,z:c.z+1.04};
      // Four Doors (055zzzzzzzq): past three doors nobody opens to the one with the light on, the black, the name of the game, and then supper. Its people are inside until then.
      // The save says so from the first second (story.doors16, 055zzzzzzzn): left on the way, she is before the first door again.
      const doors=!edge&&saved?.story?.doors16;if(doors)story.doors16={...doors};
      const past=seat&&doors&&HH.doorsWalk16?.ready(story),from=past&&HH.walkHome16.left(),way=past?{doors:true}:seat&&HH.walkHome16.way(seat);
      meal=HH.birthday16.start(island,wrap,story,()=>{
        stopSupperClock();birthday=null;
        if(!edge)island.checkpoint({leg:'supperReply16',story:{...story}});
        supper();
      },way);
      if(past){
        chase=true;stick=-1;
        HH.doorsWalk16.start(island,root,story,from,()=>{chase=false;stick=null;meal.sit();birthday=meal;resetSupperClock()},meal.behind);
      }else if(way){
        chase=true;stick=-1;
        island.travelTo('rockhome',seat,{from:way.from,route:way.route,free:true,quiet:true,thumb:true,noPin:true,noJump:true,tod:.572,reach:1.6,pass:3.4,cast:h=>meal.background(h)},()=>{
          chase=false;stick=null;HH.walkHome16.keep();meal.sit();birthday=meal;resetSupperClock();HH.walkHome16.lift(root);
        });
      }else birthday=meal;
      if(edge)meal.resumeEdge();
      if(window.__HH_TEST){
        HH.birthday16.trace=()=>meal?.trace();
        HH.birthday16.advanceTo=t=>{while(birthday&&!meal.remembering&&meal.trace().time<t)meal.step(null,[],[],.18)};
      }
    }
    // For the tests: any page of the evening put up as the game puts it up (tests/acted-pages.cjs).
    if(window.__HH_TEST)HH.firstNight.live=()=>({scene,story,island,el,depart,days});
    /* rest: the picture is being built behind the dark (WARM16): no second of the evening passes meanwhile */
    return {frame,input,exit,low,rest:resetSupperClock,moving:()=>!!birthday||!!direction||!!chase||watch||!!reel,key(e){
      if(birthday?.key(e))return;
      if(direction&&direction.key(e))return;
      if(reel&&!e.repeat&&(e.code==='KeyX'||e.code==='KeyY'))return stopReel(e.code==='KeyX'?'called':'away');
      if(e.code==='KeyC'&&!e.repeat)low();else if(watch&&e.key==='Enter'&&!e.repeat)input(0);else island.key(e)}};
  }
  return {play,stage,take};
})();

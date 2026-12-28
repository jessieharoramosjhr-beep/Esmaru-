/* Lisuna's recorded Keilan reactions. See audio/voice/lisuna/CREDITS.md.
   Spoken reactions have their own short caption. A silent thought never
   starts the voice or drives the mouth. */
HH.lisunaVoice=(()=>{
  const lines={
    hurt_minor:'[Gasps]',hurt_stab:'[Cries out in pain]',hurt_plant:'[Winces]',
    pain_persistent:'[Breathes through the pain]',hurt_repeated:'[Groans in frustration]',hurt_severe:'[Whimpers]',
    combat_angry:'[Shouts angrily]',combat_struggle:'[Strains against the grip]',combat_overwhelmed:'[Shouts in panic]',
    combat_desperate:'[Cries out with effort]',combat_grabbed:'[Gasps in alarm]',combat_recover:'[Catches her breath]',
    mutter_idiot:'Fucking idiot…',mutter_bitch:'This bitch…',mutter_shutup:'Shut up already.',
    mutter_dontcare:'I don’t give a shit.',mutter_bullshit:'What bullshit.',mutter_men:'These fucking men…',
    mutter_foreigners:'Fucking foreigners.',mock_isthatall:'Is that all?',mock_coward:'What a coward.',
    mock_tooslow:'Too slow!',mock_stupid:'Stupid bastard.',angry_fuckyou:'Fuck you!',angry_bastard:'Fucking bastard!',
    scream_agony:'Shit!',scream_terror:'No!',scream_mother:'Mother!',soft:'[Whispers]',fearful:'[Voice trembling]'
  };
  const cache=new Map(),pending=new Map(),recent=new Map();
  const api={lines,last:null,played:0,error:null};
  let current=null,label=null,ticket=0,until=0,scope='',lastHurt=-100,elapsed=0;
  const now=()=>performance.now()*.001;
  function load(key){
    if(cache.has(key))return Promise.resolve(cache.get(key));
    if(pending.has(key))return pending.get(key);
    if(!AC||!Object.hasOwn(lines,key))return Promise.resolve(null);
    const task=fetch('audio/voice/lisuna/lisuna_'+key+'_01.mp3')
      .then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer()})
      .then(b=>AC.decodeAudioData(b)).then(buffer=>{
        if(cache.size>=8)cache.delete(cache.keys().next().value);
        cache.set(key,buffer);return buffer;
      }).catch(e=>{api.error=key+' '+e.message;return null}).finally(()=>pending.delete(key));
    pending.set(key,task);return task;
  }
  async function warm(keys){
    if(!S.volume)return;
    try{audioInit()}catch(_){return}
    for(const key of keys){if(!HH.islandNight.active)return;await load(key)}
  }
  function stop(){
    ticket++;until=0;scope='';
    if(current){const src=current;current=null;try{src.stop()}catch(_){}}
    if(label)label.hidden=true;
  }
  function subtitle(key,text){
    if(S.captions===false)return;
    if(!label){
      label=document.createElement('div');label.id='lisunaReaction';label.setAttribute('role','status');
      label.style.cssText='position:fixed;z-index:2147483000;pointer-events:none;top:19%;left:50%;transform:translateX(-50%);max-width:80vw;padding:.28em .7em;background:#0c100ed9;color:#fff5de;font:italic clamp(15px,2vw,21px) Georgia,serif;text-align:center;border-radius:5px';
      document.body.append(label);
    }
    label.textContent='Lisuna · '+(text||lines[key]);label.hidden=false;
  }
  function eligible(scene){
    if(document.hidden||!S.volume)return false;
    return scene?HH.islandNight.active:!HH.islandNight.active&&running&&!paused&&!inMenu&&!CINE84.on&&!CINE69.scene;
  }
  function speak(key,scene,urgent=false,quiet=false){   /* quiet: the words are shown by whoever asked (055zzzzzze) */
    const t=now();
    if(!Object.hasOwn(lines,key)||!eligible(scene)||(!urgent&&t<until)||t<(recent.get(key)||0))return false;
    try{audioInit()}catch(_){return false}
    if(!AC||!master)return false;
    stop();const id=ticket;scope=scene?'chapter':'world';until=t+.9;
    const lost=scene&&HH.noVoice16?.cut?.(key)||null;   // [take, from, seconds, caption]: her voice is gone that evening, and this is what comes out (055zzzzzzzg)
    load(lost?lost[0]:key).then(buffer=>{
      if(id!==ticket||!buffer||!eligible(scene)||now()-t>.95)return;
      const src=AC.createBufferSource(),gain=AC.createGain();
      src.buffer=buffer;gain.gain.value=!lost&&key.startsWith('scream_')?.58:.87;
      src.connect(gain);gain.connect(master);
      src.onended=()=>{src.disconnect();gain.disconnect();if(current===src){current=null;if(label)label.hidden=true}};
      if(lost){const c=AC.currentTime,z=c+lost[2];gain.gain.setValueAtTime(0,c);gain.gain.linearRampToValueAtTime(1,c+.02);gain.gain.setValueAtTime(1,z-.09);gain.gain.linearRampToValueAtTime(0,z);src.start(0,lost[1],lost[2]+.02)}else src.start();
      current=src;if(!quiet)subtitle(key,lost&&lost[3]);
      recent.set(key,t+(scene?3:22));until=now()+(lost?lost[2]:buffer.duration)+.45;
      api.last=key;api.played++;
    }).catch(e=>{api.error=key+' '+e.message});
    return true;
  }
  const cue=(key,urgent=false,quiet=false)=>speak(key,true,urgent,quiet);
  // The world actor must be Lisuna herself. Never borrow the founder's
  // identity while he is controlled during the ravine fight.
  function nearby(){
    if(!eligible(false)||!campaignOn70())return null;
    const e=LISUNA_HOME.entity();
    return e&&!e.dead&&!e.hidden&&!e.v?.sleeping&&Math.hypot(P.x-e.x,P.z-e.z)<10&&cbClear111(e)?e:null;
  }
  const mocks=['mock_isthatall','mock_tooslow','mock_stupid'];
  const mutters=['mutter_idiot','mutter_shutup','mutter_dontcare','mutter_bullshit'];
  let j=0,m=0,previous=null,enemy=null,dislike=0;
  function hurt(tag,hp,amount){
    const repeated=now()-lastHurt<5;lastHurt=now();
    const k=/thorn|plant|bramble|cactus/.test(tag)?'hurt_plant':/stab|knife|dagger|blade/.test(tag)?'hurt_stab':
      hp<.12?'scream_mother':amount>=30?'scream_agony':hp<.28?'hurt_severe':repeated?'hurt_repeated':'hurt_minor';
    speak(k,false,true);
  }
  HH.on('combat:hit',ev=>{
    if(!ev||ev.blocked||ev.damage<=0)return;
    const e=nearby();if(!e)return;
    const id=hookId102(e),hp=e.hp/Math.max(1,e.def.hp);
    if(ev.defender===id)hurt(String(ev.item||ev.weapon||''),hp,ev.damage);
    else if(ev.attacker===id)speak(hp<.3?'combat_desperate':ev.heavy?'angry_bastard':mocks[j++%mocks.length],false);
  },{id:'lisuna/impact',owner:'codex',order:110});
  HH.on('tick:after',dt=>{
    if((elapsed+=dt||0)<.55)return;elapsed=0;
    const e=nearby();
    if(!e){previous=enemy=null;if(scope==='world')stop();return}
    const fighting=!!(e.brawl||e._hhFight),held=!!(e.hold63||e.carried63),flee=!!e.flee;
    const state=held?'held':flee?'flee':fighting?'fight':'calm';
    if(e!==previous){enemy=null;previous=e}
    if(state!==enemy){
      const was=enemy;enemy=state;
      if(held)speak('combat_grabbed',false,true);
      else if(flee)speak(was==='fight'?'combat_overwhelmed':'scream_terror',false);
      else if(fighting)speak(e.hp<e.def.hp*.5?'angry_fuckyou':'combat_angry',false);
      else if(was==='fight'||was==='held')speak('combat_recover',false);
    }else if(held)speak('combat_struggle',false);
    else if(fighting&&CB.engaged===e&&P.sprint&&cbFacing(e)<0)speak('mock_coward',false);
    else if(state==='calm'&&e.hp<e.def.hp*.35)speak('pain_persistent',false);
    else if(state==='calm'&&now()>dislike){
      // Use her relationship with the person, never the player's opinion.
      for(const other of ents){
        if(other===e||!other.v||other.dead||other.hidden||Math.abs(other.x-e.x)>3||Math.abs(other.z-e.z)>3)continue;
        if(nrel(e,other)>-25)continue;
        const line=m++%7;
        const key=line===4&&!other.v.native63?'mutter_foreigners':line===5&&other.v.dna?.sex==='m'?'mutter_men':
          line===6&&other.v.dna?.sex==='f'?'mutter_bitch':mutters[line%4];
        if(speak(key,false))dislike=now()+70;break;
      }
    }
  },{id:'lisuna/world-voice',owner:'codex',order:190025});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return Object.assign(api,{cue,warm,stop,load});
})();

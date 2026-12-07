/* Esmaru 1.4 · current recorded soundtrack · owner codex */
(function(root){
 'use strict';
 const H=root.HearthScore,M=root.EsmaruRecordedManifest;
 if(!H||!M)return;
 let provider=()=>({}),snapshot={},serial=0;
 const players=new Set(),byContext=new WeakMap(),baseCreate=H.create,baseSelect=H.select;
 const limit=(x,a=0,b=1)=>Math.max(a,Math.min(b,Number.isFinite(+x)?+x:1));
 H.select=function(s){snapshot=s||{};return baseSelect.apply(this,arguments)};
 function context(){try{return provider()||{}}catch(_){return{}}}
 function resolve(scene,s=snapshot,c=context()){
  scene=(scene||'').replace(/^courtyard_/,'');
  if(scene==='community_ladino'){
   if(c.mourning||['grief','hurt','ill'].includes(s.emotion))return M.tracks['ladino-name'];
   if(s.inside||s.night)return M.tracks['ladino-door'];
   return M.tracks[s.working?'ladino-hall':'ladino-street'];
  }
  if(scene==='community_bigbaka_hope')return M.tracks['bigbaka-children'];
  if(scene==='community_bigbaka')return M.tracks[c.heir?'bigbaka-children':'bigbaka-hearth'];
  const match=/^(?:culture_(ndasaro|talowe|hirombe)_(arrival|work|hearth|hope)|heritage_(ndasaro|talowe|hirombe))$/.exec(scene);
  if(match)return M.tracks[(match[1]||match[3])+'-reference'];
  if(/^community_bigbaka_remembrance$/.test(scene))return null; // respect a distinct mourning repertoire
  return M.scenes[scene]?M.tracks[M.scenes[scene]]:null;
 }
 function createPlayer(ctx,destination){
  let source=null,gain=null,buffer=null,active=null,pending=null,wanted=null,pause=false,disposed=false,request=0,abort=null,busy=Promise.resolve(),offsets={},at=0,started=0,quietUntil=0,failedUntil=0,error=null,lastState={},key=null,loads=0,plays=0,decodedBytes=0;
  const player={};players.add(player);
  function identity(c){return String(c.world??'')+'|'+String(c.body??'')+'|'+!!c.running}
  function position(){return source&&active?(offsets[active.id]||0)+Math.max(0,ctx.currentTime-at):active?offsets[active.id]||0:0}
  function stop(fade=.08){
   const old=source,g=gain,a=active;
   if(old&&a)offsets[a.id]=position()%Math.max(.01,a.seconds);
   source=gain=buffer=active=null;decodedBytes=0;
   if(old){try{const t=ctx.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(Math.max(0,g.gain.value),t);g.gain.linearRampToValueAtTime(0,t+fade);old.stop(t+fade+.01);old.onended=()=>{try{old.disconnect();g.disconnect();old.buffer=null}catch(_){}}}catch(_){try{old.disconnect();g?.disconnect();old.buffer=null}catch(_){}}}
  }
  function cancel(){request++;abort?.abort();abort=null;pending=null}
  function decode(bytes,c){
   const decodeWith=(decoder,data)=>new Promise((ok,bad)=>{try{const p=decoder.decodeAudioData(data,ok,bad);if(p?.then)p.then(ok,bad)}catch(e){bad(e)}});
   const Offline=root.OfflineAudioContext||root.webkitOfflineAudioContext;
   // iPhone: one current mono 24-kHz music buffer, no library-wide cache.
   // Serialized decoding prevents multiple long tracks being expanded together.
   if(c.phone&&Offline){try{return decodeWith(new Offline(1,1,24000),bytes).then(b=>{
    if(b.numberOfChannels===1)return b;
    const mono=ctx.createBuffer(1,b.length,b.sampleRate),out=mono.getChannelData(0);
    for(let ch=0;ch<b.numberOfChannels;ch++){const input=b.getChannelData(ch);for(let i=0;i<out.length;i++)out[i]+=input[i]/b.numberOfChannels}
    return mono;
   })}catch(_){}}
   return decodeWith(ctx,bytes);
  }
  function volume(){if(gain){const c=context(),v=limit(lastState.level)*limit(lastState.duck)*(pause?.85:.72);gain.gain.setTargetAtTime(c.music===false||c.hidden||c.blocked?0:v,ctx.currentTime,.10)}}
  function begin(track,role){
   cancel();stop(.06);pending=track.id;error=null;const ticket=request,c=context(),world=identity(c);abort=new AbortController();const signal=abort.signal;
   busy=busy.catch(()=>{}).then(async()=>{
    if(disposed||ticket!==request)return;
    const response=await fetch(track.file,{signal});if(!response.ok)throw Error('Music '+response.status+' '+track.id);
    const bytes=await response.arrayBuffer();if(ticket!==request||disposed)return;loads++;
    const b=await decode(bytes,c);
    const live=context();
    if(disposed||ticket!==request||!wanted||wanted.id!==track.id||identity(live)!==world||live.music===false||live.hidden||live.blocked||role==='pause'&&!live.menu){if(ticket===request)pending=null;return;}
    buffer=b;decodedBytes=b.length*b.numberOfChannels*4;
    const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.loop=role==='pause'||!!(lastState.urgent||lastState.immediate||snapshot.film||snapshot.dialogue);
    src.loopStart=0;src.loopEnd=Math.min(track.seconds,b.duration);src.connect(g);g.connect(destination);g.gain.value=.0001;
    source=src;gain=g;active=track;pending=null;at=ctx.currentTime+.02;started=ctx.currentTime;
    const offset=role==='pause'?(offsets[track.id]||0)%src.loopEnd:0;offsets[track.id]=offset;
    src.onended=()=>{if(source===src){source=gain=buffer=active=null;decodedBytes=0;quietUntil=ctx.currentTime+(lastState.urgent||lastState.immediate||snapshot.film||snapshot.dialogue?0:30)}try{src.disconnect();g.disconnect();src.buffer=null}catch(_){}};
    src.start(at,offset);plays++;volume();
   }).catch(e=>{if(ticket!==request||disposed)return;pending=null;error=String(e?.message||e);failedUntil=ctx.currentTime+30;stop(0)});
  }
  function refresh(){
   if(disposed)return false;const c=context(),k=identity(c);if(key!==null&&key!==k){cancel();stop(0);offsets={};quietUntil=0;pause=false}key=k;
   const menu=!!(pause&&c.menu),enabled=c.music!==false&&!c.hidden&&!c.blocked&&limit(lastState.level)>0&&(menu||lastState.enabled!==false);
   const track=menu?M.tracks.pause:resolve(lastState.scene,snapshot,c);wanted=enabled&&(!c.liveMusic||menu)?track:null;const priority=!!(lastState.urgent||lastState.immediate||snapshot.film||snapshot.dialogue)||/danger|grief|remembrance|raid/.test(lastState.scene||'');
   if(!wanted||(!menu&&!priority&&ctx.currentTime<quietUntil)||ctx.state!=='running'){if(pending)cancel();if(source)stop(.08);return !!track}
   if(ctx.currentTime<failedUntil)return false;
   if(active?.id===wanted.id||pending===wanted.id){volume();return true}
   // Short scene fluctuations do not cut a phrase. Danger and grief, menu and
   // world/body changes always yield immediately.
   const urgent=priority;
   if(!menu&&!urgent&&active&&ctx.currentTime-started<12){volume();return true}
   begin(wanted,menu?'pause':'score');return true;
  }
  Object.assign(player,{update(s){lastState={...s};return refresh()},setPause(on){pause=!!on;return refresh()},refresh,stop(){pause=false;cancel();stop(0)},position,
   state(){return{track:active?.id||null,pending,playing:!!source,role:pause&&context().menu?'pause':'score',decodedBytes,loads,plays,error,quietUntil}},
   dispose(){disposed=true;pause=false;cancel();stop(0);players.delete(player)}});
  return player;
 }
 function forDestination(ctx,dest){let m=byContext.get(ctx);if(!m){m=new WeakMap();byContext.set(ctx,m)}let p=m.get(dest);if(!p){p=createPlayer(ctx,dest);m.set(dest,p)}return p}
 H.create=function(ctx,dest,options){
  const base=baseCreate.apply(this,arguments);if(!base.output)return base;let player=null,manual=null,reportedScene=null;
  return {...base,update(state){
   player ||= forDestination(ctx,dest);if(manual&&manual.until!==null&&ctx.currentTime>=manual.until)manual=null;
   const s=manual?{...state,scene:manual.scene,urgent:true}:state;reportedScene=s.scene;
   const recorded=player.update(s);base.update(recorded?{...s,enabled:false}:s);
  },setCue(scene,seconds){manual={scene,until:seconds>0?ctx.currentTime+seconds:null};base.setCue(scene,seconds)},clearCue(){manual=null;base.clearCue()},
   get status(){const r=player?.state();return{...base.status,recorded:r||null,scene:reportedScene||base.status.scene,enabled:!!r?.playing||base.status.enabled}},
   dispose(){player?.dispose();base.dispose()}};
 };
 root.HearthRecordedMusic={version:'1.4',setContext(fn){provider=fn},resolve,forDestination,
  state:()=>[...players].map(p=>p.state()),stopAll(){for(const p of players)p.stop()}};
})(globalThis);

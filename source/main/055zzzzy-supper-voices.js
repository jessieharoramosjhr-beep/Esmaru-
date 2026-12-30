/* =====================================================================================================================
   055zzzzy · SUPPER16: the voices at "A Place at Supper" (Lisuna's eighteenth supper, 055zzzk) and the lines after the
   table (055zzz6).
   What: Jessie's 57 recorded takes play at the table (docs/scripts/lisuna/day-01/a-place-at-supper/README.md):
     Lisuna 01-20, Ralena 01-12 and her breath after the memory, Asha 01-10, Ivo 01-07, Dara 01-07. They speak Keilan;
     the English stays as the caption, and each caption holds for its take. The scripted lines, the optional talk (Y on
     a face), the bowl, Lisuna's answer to her mother, and after the table Ralena 09/10 and Lisuna 15-18. Since 23 Dec also
     Lisuna's two lines at the ravine, the end of the chase ("You remember." / "Aulinai, wait. I'm not afraid of you.").
     Spoken pages (PAGES, 23 Dec): A Light to Come Home To (Ralena 6, Lisuna 7), A Broken Thread (Asha 5, Lisuna 1) and
     The Cliff Watch (Ivo 4, Lisuna 6, Gil 1); Follow the Bare Prints (Oren 10, Oswin 2, Lisuna 1); The Ferry Knot (Dara 5, Lisuna 2). A page is a list of takes with silences between them; each paragraph comes
     up when its voice starts; a quoted choice in ASK is said out loud before the answer; a thought moves no mouth; a
     remembered line (PAST) and a voice down at the water (FAR) are filtered. A new scene needs rows in TAKES and PAGES.
   Why: Jessie, 23 Dec: "read the README ... and hook up the voices." The README's twelve points are kept:
     1 takes keyed by the English line; 2 captions hold for the file length; 3 Lisuna's cues move 14 to 16 s and 62 to
     62.5 s (Ivo 02 and Asha 03 run into them); 4 a scripted line waits for the take before it, and a take fades when
     the player talks over it; 5 nothing plays in the silence (219.25-223.82 s); 6 the supper clock holds for most of
     Ralena's breath before "Enough, Lisuna."; 7 mouths follow the voice (HH.ralenaMemory.mouth); Lisuna is the camera
     and has no mouth; 8 each voice is panned to its seat as Lisuna turns her head; Lisuna's is close and centred;
     9 loudness is levelled in the game, part way, so the quiet lines stay quiet; 10 Ralena 09 only after the kind
     answer, Lisuna 17/18 when that choice is picked; 11 the voice stops or holds on skip, pause, a hidden tab and
     close, and muted play keeps the captions; 12 a few takes are decoded ahead, never all 57.
   Research: the sheet's lengths, voice ends and loudness (dialogue.md, measured as supplied, -17 to -31 LUFS). Loudness
     in LUFS (EBU R128 / ITU-R BS.1770): equal LUFS is equal perceived loudness, so the gain toward a common target is
     target minus measured, in dB [S]. Only 60% of that gap is closed and the boost is capped at 6 dB so that what was
     played quietly (Asha's "Leave that one.", the breath) stays quiet [G]. The mouth leads the voice by 100-300 ms
     (Chandrasekaran et al. 2009, read in 055zzzl) [S]. Panning a voice by the speaker's bearing from the listener is
     the plain stereo cue for where a voice comes from [G].
   Hooks: 055zzzk start() calls begin(view); say() asks say(id,line,dur,time) how long the caption must hold; step()
     calls tick(time) and hold(dt) (the breath); stage() reads jaw(i) for each guest; close()/finishMeal() call stop().
     055zzz6 scene() calls scene(text) and each choice calls pick(label); exit() calls stop(). The pause (055zzzzx)
     suspends the AudioContext, which holds these takes with it.
   Keilan: the 16 words made for the supper (approved by Jessie, 22 Dec; docs/KEILAN-DICTIONARY.md) are added to the
     game's dictionary (KEILAN72) here, so they can be heard and learned like the rest. nesara (bitch) too, 24 Dec.
   Save: none. Frame rules: buffers decoded on demand (a few ahead, at most 12 kept); per frame only numbers change on
     existing nodes (no new objects); one envelope per buffer, measured once.
   ===================================================================================================================== */
HH.supperVoice16=(()=>{
  // [folder, file, speaker (0 Ralena, 1 Asha, 2 Ivo, 3 Dara, 4 Lisuna), length s, voice end s, LUFS, English]
  const TAKES=[
  ['ivo','ivo_supper_01',2,3.40,3.13,-19.1,'Ralena. Count the pieces.'],
  ['ralena-ptsd','ralena_supper_01',0,3.08,2.83,-23.9,'Ivo, let the girl eat.'],
  ['ivo','ivo_supper_02',2,7.16,6.83,-18.9,'I cut eight. I turn my back to sit down…'],
  ['lisuna','lisuna_supper_01',4,2.04,1.76,-20.8,'You ought to sit down faster.'],
  ['dara','dara_supper_01',3,3.00,2.68,-18.8,'Lisuna. Open your hand.'],
  ['lisuna','lisuna_supper_02',4,2.27,2.00,-22.1,'Which one?'],
  ['asha','asha_supper_01',1,3.32,3.05,-18.1,'Oh, she’s got both ends!'],
  ['ralena-ptsd','ralena_supper_02',0,4.21,3.93,-22.0,'It’s her birthday. I gave them to her.'],
  ['ivo','ivo_supper_03',2,4.05,3.85,-20.9,'Well, now I know where she gets it.'],
  ['asha','asha_supper_02',1,3.97,3.64,-19.2,'Give me your wrist. No, the other one.'],
  ['lisuna','lisuna_supper_03',4,3.24,2.99,-18.3,'My cord! I thought I’d lost it.'],
  ['asha','asha_supper_03',1,6.43,6.14,-23.7,'It was in the wash. Nearly came apart in my hands.'],
  ['lisuna','lisuna_supper_04',4,4.13,3.79,-20.6,'You left that awful knot in.'],
  ['asha','asha_supper_04',1,5.72,5.44,-21.4,'I tried to undo it. You should’ve seen your face.'],
  ['lisuna','lisuna_supper_05',4,5.96,5.67,-21.3,'Aulinai tied it with her teeth. I was holding her up a tree.'],
  ['dara','dara_supper_02',3,3.87,3.50,-19.5,'Was that the night you two got stuck up there?'],
  ['lisuna','lisuna_supper_06',4,6.19,5.93,-19.5,'We weren’t stuck. I was waving to Aulinai.'],
  ['dara','dara_supper_03',3,4.36,4.04,-19.4,'Two little waves. I thought you wanted help.'],
  ['lisuna','lisuna_supper_07',4,4.28,4.11,-20.5,'One means help. Two quick ones mean it’s safe to come out.'],
  ['ivo','ivo_supper_04',2,2.85,2.64,-19.8,'Speaking of which. Is your mother looking?'],
  ['ralena-ptsd','ralena_supper_03',0,4.21,3.93,-23.9,'Put it back, Ivo.'],
  ['ivo','ivo_supper_05',2,4.68,4.45,-21.5,'You can see through the back of that head.'],
  ['dara','dara_supper_04',3,2.12,1.92,-17.0,'Pass the bowls along, love.'],
  ['asha','asha_supper_05',1,1.31,1.06,-30.6,'Leave that one.'],
  ['dara','dara_supper_05',3,3.40,3.12,-21.5,'I was only going to warm it for her.'],
  ['asha','asha_supper_06',1,5.41,5.09,-24.1,'There were tracks by the spring this morning. Bare feet.'],
  ['lisuna','lisuna_supper_08',4,1.15,0.75,-18.6,'How far apart?'],
  ['asha','asha_supper_07',1,2.77,2.58,-23.9,'Little steps. Close together.'],
  ['lisuna','lisuna_supper_09',4,4.36,4.10,-27.2,'She used to take that whole bend in three.'],
  ['ralena-ptsd','ralena_supper_04',0,4.36,4.07,-25.6,'Go on home, Asha. I’ll keep the fire in.'],
  ['asha','asha_supper_08',1,5.64,5.43,-23.8,'Happy birthday. Hide that other piece before Ivo gets back.'],
  ['ralena-ptsd','ralena_supper_05',0,4.05,3.77,-26.6,'There. You do that just like him.'],
  ['lisuna','lisuna_supper_10',4,1.07,0.73,-21.5,'Like who?'],
  ['ralena-ptsd','ralena_supper_06',0,5.49,5.30,-24.7,'Your father. You smile on one side first.'],
  ['lisuna','lisuna_supper_11',4,5.07,4.91,-22.7,'I try to picture him, but I always get your face.'],
  ['lisuna','lisuna_supper_12',4,4.28,3.96,-22.3,'What did my father look like, Mama?'],
  ['ralena-ptsd','ralena_breath_after_01',0,3.71,3.19,-31.0,'(no words)'],
  ['ralena-ptsd','ralena_supper_08',0,4.75,4.51,-17.1,'Enough, Lisuna. I’m not speaking about this.'],
  ['ralena-ptsd','ralena_supper_07',0,3.55,2.99,-18.7,'He left us.'],
  ['lisuna','lisuna_supper_13',4,2.77,2.48,-24.8,'Yes, Mama.'],
  ['lisuna','lisuna_supper_14',4,2.35,2.02,-18.7,'You never tell me anything.'],
  ['ralena-ptsd','ralena_supper_09',0,3.40,3.23,-27.6,'I saved you the other end.'],
  ['lisuna','lisuna_supper_15',4,5.56,5.03,-19.0,'Aulinai’ll make me hold them up side by side.'],
  ['lisuna','lisuna_supper_16',4,5.07,4.94,-20.7,'Mama, here. Sit with me a little longer.'],
  ['ralena-ptsd','ralena_supper_10',0,3.16,2.86,-24.4,'Lisuna. Who’s out there?'],
  ['lisuna','lisuna_supper_17',4,3.32,2.97,-16.9,'It’s her. Keep the lamp lit.'],
  ['lisuna','lisuna_supper_18',4,3.63,3.36,-23.6,'A branch.'],
  ['ralena-ptsd','ralena_supper_11',0,6.53,6.37,-23.7,'Here. The crisp edge. Keep it low or Ivo’ll see.'],
  ['ralena-ptsd','ralena_supper_12',0,5.15,4.81,-25.5,'You’ve got crumbs in your hair. How did you manage that?'],
  ['asha','asha_supper_09',1,4.21,4.03,-19.9,'I did the red thread twice this time. That ought to hold.'],
  ['asha','asha_supper_10',1,4.36,4.16,-23.4,'Give it here. It’ll lie flat if you twist it under.'],
  ['ivo','ivo_supper_06',2,4.99,4.84,-23.4,'Slide me a piece, down low. I’ll drop the whole thing.'],
  ['ivo','ivo_supper_07',2,3.79,3.61,-19.1,'Your mother and I used to do this to your grandmother.'],
  ['dara','dara_supper_06',3,3.40,3.18,-25.7,'Try the bit underneath. That’s where the honey goes.'],
  ['dara','dara_supper_07',3,5.41,5.25,-20.1,'Keep your elbow there. I’m hiding the last piece from Ivo.'],
  ['lisuna','lisuna_supper_19',4,4.36,4.06,-23.2,'I put it where she likes it. She can see the path from here.'],
  ['lisuna','lisuna_supper_20',4,1.88,1.57,-22.8,'It’s gone cold.'],
  // The ravine at the end of the chase (055zzz6 recognition()), Jessie's takes of 23 Dec.
  ['lisuna','lisuna_ravine_remember_01',4,3.40,3.06,-26.9,'You remember.'],
  ['lisuna','lisuna_ravine_wait_01',4,3.79,3.49,-21.8,'Aulinai, wait. I’m not afraid of you.'],
  // A light to come home to (lamp(), hearth(), confide()) and a broken thread (weaver()), Jessie's takes of 23 Dec.
  ['ralena-ptsd','ralena_home_01',0,2.35,2.01,-26.3,'You’ll be the one holding the lamp.'],
  ['ralena-ptsd','ralena_home_02',0,8.12,7.70,-23.6,'I saw the light go out. For a moment I thought I’d have to add your name.'],
  ['ralena-ptsd','ralena_home_03',0,4.83,4.46,-24.3,'You turned the lamp inland. Who are you keeping it for?'],
  ['ralena-ptsd','ralena_home_04',0,4.60,4.28,-21.5,'Then tell me what you saw. Where did you lose her?'],
  ['ralena-ptsd','ralena_home_05',0,2.19,1.86,-26.2,'Did she know you?'],
  ['ralena-ptsd','ralena_home_06',0,6.92,6.60,-22.3,'You asked me once if he’d know you. You never asked if you’d know him.'],
  ['lisuna','lisuna_home_01',4,3.16,2.91,-22.8,'It was only a branch, Mother.'],
  ['lisuna','lisuna_home_02',4,3.87,3.57,-22.5,'I still think he might come home.'],
  ['lisuna','lisuna_home_03',4,4.36,4.06,-25.2,'At the bend. I should have run faster.'],
  ['lisuna','lisuna_home_04',4,3.08,2.74,-22.5,'She gave me the bigger piece.'],
  ['lisuna','lisuna_home_05',4,2.35,1.99,-24.4,'She answered me.'],
  ['lisuna','lisuna_home_06',4,3.40,3.05,-27.1,'I don’t know. I think I frightened her.'],
  ['lisuna','lisuna_home_07',4,4.83,4.47,-24.8,'I thought you’d be there to tell me.'],
  ['asha','asha_thread_01',1,6.19,6.19,-24.3,'I lost the turn in the dark. I had to feel my way along the wall.'],
  ['asha','asha_thread_02',1,7.16,6.90,-23.6,'Your lamp brought me home. Look what caught on the thorn below it.'],
  ['asha','asha_thread_03',1,8.05,7.81,-24.5,'Your mother sent me to find you. Ivo’s on the cliff path. Someone went by him barefoot.'],
  ['asha','asha_thread_04',1,5.96,5.74,-25.0,'You know whose it is. You’re doing that thing where you look at my hands instead of my face.'],
  ['asha','asha_thread_05',1,6.11,5.80,-24.9,'Go low when you see Ivo. A man on the water can count every head on that ridge.'],
  ['lisuna','lisuna_thread_thought_01',4,4.83,4.50,-26.4,'Three knots and a fourth pulled tight against them. I tied that one with my teeth.'],
  // The bowl (055zzzc bowl(), walker1(), peg(), tell()): Oren, Jessie's takes of 23 Dec.
  ['oren','oren_bowl_01',7,3.32,3.01,-25.0,'Lisuna. Shut the gate behind you. Slowly.'],
  ['oren','oren_bowl_02',7,4.21,3.94,-26.2,'Easy. Here. Hold it with both hands.'],
  ['oren','oren_bowl_03',7,5.15,4.84,-24.5,'I kept your place in the boat. Nobody sits there.'],
  ['oren','oren_bowl_04',7,5.56,5.24,-22.8,'I can see you, Lisuna. How many people did you bring?'],
  ['oren','oren_bowl_05',7,2.59,2.34,-20.6,'Keep your voice down. He can hear you.'],
  ['oren','oren_bowl_06',7,10.19,9.91,-21.6,'You tapped twice on the path. He answered you. Two on the gunwale, one back. He used to hold the ferry for a late passenger.'],
  ['oren','oren_bowl_07',7,10.84,10.62,-23.4,'The peg came out of the post after moonrise. I found him above the landing, below Ivo, sitting where you’d been. I think he was following you.'],
  ['oren','oren_bowl_08',7,9.40,9.07,-23.7,'Asha takes the water down past this wall at dusk. Walk her home the long way. A few days. Don’t tell her why.'],
  ['oren','oren_bowl_09',7,1.80,1.59,-28.9,'Tami romatha.'],
  ['oren','oren_bowl_10',7,11.81,11.50,-20.8,'Then you tell her. Not your mother. Not Willa. You. And you tell it the way Dara wants things told: only what you saw.'],
  // Oswin (8) answers him, and Lisuna won't keep the secret: Jessie's takes of 24 Dec.
  ['oswin','oswin_bowl_01',8,6.53,6.32,-22.2,'Your hand’s shaking. Give it here. I can still tie it.'],
  ['oswin','oswin_bowl_02',8,3.32,2.98,-21.1,'Oren. Did you keep it dry?'],
  ['lisuna','lisuna_bowl_01',4,3.55,3.22,-22.0,'Dara has to know. He’s her brother.'],
  // The ferry knot (055zzzc daraLeg(), account()): Dara and Lisuna, Jessie's takes of 23 Dec.
  ['dara','dara_knot_01',3,5.80,5.44,-20.1,'Lisuna. You have the face people bring to this door when the count is wrong.'],
  ['dara','dara_knot_02',3,4.60,4.38,-19.5,'Say it the way you saw it. Only what you saw.'],
  ['dara','dara_knot_03',3,4.13,3.86,-22.2,'At first light I’ll say his name. Bring a lamp.'],
  ['dara','dara_knot_04',3,4.28,3.91,-20.4,'Did you see him say it, or do you want him to have said it?'],
  ['dara','dara_knot_05',3,6.77,6.51,-22.1,'It doesn’t matter. At first light I’ll say his name. Bring a lamp.'],
  ['lisuna','lisuna_knot_01',4,8.20,7.86,-22.5,'I saw him at the post. Oren was with him. That’s all I can swear to.'],
  ['lisuna','lisuna_knot_02',4,2.12,1.83,-22.9,'He asked for you.'],
  // The cliff watch (055zzz6 lookout() and vigil()), Jessie's takes of 23 Dec. Spoken pages: see PAGES below.
  ['ivo','ivo_watch_01',5,6.92,6.71,-19.7,'Right where you said. I moved the water carriers before they came.'],
  ['ivo','ivo_watch_02',5,6.53,6.18,-20.2,'We saw the sail. We didn’t see the little boat until it was under us.'],
  ['ivo','ivo_watch_03',5,5.96,5.72,-19.4,'You were on the strand. How long have you known there were men out there?'],
  ['ivo','ivo_watch_04',5,6.11,5.84,-22.7,'I heard someone on the path. I called out twice. Whoever it was stopped walking.'],
  ['lisuna','lisuna_watch_01',4,2.35,2.01,-27.6,'Did a girl pass you?'],
  ['lisuna','lisuna_watch_02',4,1.65,1.33,-28.4,'I hear it.'],
  ['lisuna','lisuna_watch_thought_01',4,3.71,3.43,-29.1,'His hand starts up again. I catch it.'],
  ['lisuna','lisuna_watch_thought_02',4,4.99,4.64,-25.4,'The fourth knot presses into my palm. I listen for the second knock.'],
  ['lisuna','lisuna_watch_thought_03',4,5.80,5.38,-22.0,'I picture Mother smoothing the cord across her knee. She’ll know whose knot it is.'],
  ['lisuna','lisuna_watch_thought_04',4,5.72,5.37,-25.4,'Wood against wood. I nearly call out. Then the blade of an oar comes out of the water.'],
  ['gil','gil_watch_01',6,1.49,1.49,-24.1,'Don Álvaro?'],
  ];
  const BY=new Map();for(const t of TAKES)BY.set(t[6],t);
  const ORDER=TAKES.map(t=>t[1]);
  const MAX=12,TARGET=-20,VOX=.95,LATE=.6;
  const V={on:true,said:[],asks:0,why:'',jaw:0,played:0,faded:0,held:0,cut:0,error:'',last:'',lastAfter:'',loaded:0,mouth:0,breath:0,keilan:0};
  const bufs=new Map(),envs=new Map(),loading=new Map();
  let view=null,cur=null,after=null,holdT=0,holdFor=0,breathed=false,lastTime=0;
  const ok=()=>!!S.volume&&typeof AC!=='undefined'&&!!AC&&AC.state!=='closed'&&typeof master!=='undefined'&&!!master;
  const norm=line=>{const s=String(line||'');const i=s.search(/\s{3,}/);return (i>=0?s.slice(i).trim():s).trim()};
  function load(t){
    if(!t||bufs.has(t[1])||loading.has(t[1])||!S.volume||typeof AC==='undefined'||!AC||typeof fetch!=='function')return;
    const job=fetch('audio/voice/'+t[0]+'/'+t[1]+'.mp3').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()})
      .then(b=>AC.decodeAudioData(b)).then(b=>{
        // Keep at most MAX decoded: the oldest goes first, never the one that is playing.
        if(bufs.size>=MAX)for(const k of bufs.keys()){if(cur&&cur.t[1]===k||after&&after.t[1]===k||seq&&seq.list.some(c=>c[0]===k))continue;bufs.delete(k);envs.delete(k);if(bufs.size<MAX)break}
        bufs.set(t[1],b);
        try{envs.set(t[1],HH.ralenaMemory?.mouth?.envelope(b)||null)}catch(_){envs.set(t[1],null)}
        V.loaded++;
      }).catch(e=>{V.error=t[1]+' '+(e&&e.message||e)}).finally(()=>loading.delete(t[1]));
    loading.set(t[1],job);
  }
  // A few ahead in the sheet's order, and the next optional line for each face.
  function ahead(name,n=3){const i=ORDER.indexOf(name);for(let k=1;k<=n&&i+k<ORDER.length;k++)load(TAKES[i+k])}
  const T=name=>TAKES[ORDER.indexOf(name)];
  const REPLY=[['ralena_supper_11','ralena_supper_12'],['asha_supper_09','asha_supper_10'],['ivo_supper_06','ivo_supper_07'],
    ['dara_supper_06','dara_supper_07'],['lisuna_supper_19','lisuna_supper_20']];
  const AFTER=new Set(['ralena_supper_09','lisuna_supper_15','lisuna_supper_16','ralena_supper_10','lisuna_supper_17','lisuna_supper_18',
    'lisuna_ravine_remember_01','lisuna_ravine_wait_01']);
  const BREATH='ralena_breath_after_01';
  function warmReplies(){for(const r of REPLY)load(T(r[0]))}
  function gainOf(t){const db=Math.max(-3,Math.min(6,(TARGET-t[5])*.6));return VOX*Math.pow(10,db/20)}
  // One playing take: its nodes, when it began on the supper clock and on the audio clock.
  function voice(t,offset){
    const b=bufs.get(t[1]);if(!b||!ok()||document.hidden||AC.state!=='running')return null;
    const src=AC.createBufferSource(),g=AC.createGain(),p=typeof AC.createStereoPanner==='function'?AC.createStereoPanner():null;
    src.buffer=b;g.gain.value=gainOf(t);src.connect(g);if(thought(t[1]))(p||g).dry16=true;/* in her head: no room round it (PLACE SOUND 16) */if(p){g.connect(p);p.connect(master)}else g.connect(master);
    const n={src,g,p,at:AC.currentTime-offset,ended:false};
    src.onended=()=>{n.ended=true;try{src.disconnect();g.disconnect();p&&p.disconnect()}catch(_){}};
    src.start(0,Math.max(0,offset));V.played++;return n;
  }
  function silence(n,sec){
    if(!n||n.ended)return;
    try{n.g.gain.setTargetAtTime(0,AC.currentTime,Math.max(.02,sec/3));n.src.stop(AC.currentTime+sec+.05)}catch(_){try{n.src.stop()}catch(__){}}
  }
  function drop(c,sec=.2){if(c){if(c.n&&!c.n.ended){silence(c.n,sec);V.faded++}c.n=null}}
  // ---------- the supper (055zzzk) ----------
  function begin(v){
    view=v;cur=null;after=null;holdT=0;holdFor=0;breathed=false;lastTime=0;
    for(let i=0;i<4;i++)load(TAKES[i]);warmReplies();
    return api;
  }
  function say(id,line,dur,time){
    if(!V.on||!view)return 0;
    const t=BY.get(norm(line));
    drop(cur,.18);cur=null;
    if(!t||t[2]!==id||!S.volume)return 0;
    cur={t,t0:time,n:null,done:false,resume:false};load(t);ahead(t[1]);
    // The other optional line for that face, and the lines after the table once she has answered.
    for(const p of REPLY)if(p.includes(t[1]))load(T(p[p[0]===t[1]?1:0]));
    if(t[1]==='lisuna_supper_13')load(T('ralena_supper_09'));
    if(t[1]==='lisuna_supper_13'||t[1]==='lisuna_supper_14'){load(T('lisuna_supper_15'));load(T('lisuna_supper_16'))}
    V.last=t[1];if(V.said.length<80)V.said.push(t[1]+'@'+time.toFixed(2));sync(time);
    return t[3];
  }
  // Start, resume or end the take so that it matches the supper clock.
  function sync(time){
    const c=cur;if(!c)return;
    const el=time-c.t0;
    if(el<-.05||el>=c.t[3]){drop(c,.12);cur=null;return}
    if(c.done)return;
    if(c.n&&c.n.ended){c.n=null;c.done=true;return}
    if(c.n||!bufs.has(c.t[1]))return;
    const off=c.resume||el>LATE?el:0;
    if(off>=c.t[4])return;
    c.n=voice(c.t,off);if(c.n&&off>0)V.cut++;c.resume=false;
  }
  function pan(n,speaker){
    if(!n||!n.p||!view)return;
    let want=0;
    if(speaker<4&&view.guest[speaker]){
      const q=view.guest[speaker],L=view.look||{},yaw=L.pan||0,dx=q.x-(L.lean||0)*.08,dz=q.z-1.04,d=Math.hypot(dx,dz)||1;
      want=Math.max(-.85,Math.min(.85,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/d*.8));
    }
    const v=n.p.pan.value;if(Math.abs(v-want)>.03)n.p.pan.setTargetAtTime(want,AC.currentTime,.06);
  }
  function tick(time){
    if(!view)return;
    if(view.memory){if(cur){drop(cur,.15);cur=null}load(T(BREATH));lastTime=time;return}
    if(time<lastTime-.05&&cur){drop(cur,.1);cur=null}
    lastTime=time;
    // Back at the table: her breath, the room held for most of it before "Enough, Lisuna."
    if(!breathed&&view.memoryStarted&&time<224){
      breathed=true;const t=T(BREATH);
      if(ok()&&AC.state==='running'&&bufs.has(t[1])){drop(cur,.1);cur={t,t0:time,n:null,done:false,resume:false,breath:true};holdT=0;holdFor=Math.max(0,t[4]-.55);V.breath++}
    }
    if(cur&&cur.breath){
      if(!cur.n&&!cur.done&&ok()&&!document.hidden&&AC.state==='running'){cur.n=voice(cur.t,Math.min(holdT,cur.t[4]))}
      if(cur.n&&cur.n.ended){cur.n=null;cur.done=true}
      if(holdT>=holdFor&&(cur.done||time>=224+cur.t[3]))cur=null;
    }else sync(time);
    if(cur&&cur.n)pan(cur.n,cur.t[2]);
  }
  function hold(dt){
    if(!cur||!cur.breath||holdT>=holdFor)return false;
    // The supper's own step only runs while the game runs (not paused, not hidden), so the hold always ends.
    holdT+=dt;V.held+=dt;return true;
  }
  // The jaw target for a guest from their take, or -1 when their voice is not playing.
  const SCALE=[.82,.7,.7,.7];
  function jaw(i){
    V.asks++;
    const c=cur;if(!c||c.t[2]!==i||!c.n||c.n.ended)return -1;
    const env=envs.get(c.t[1]);if(!env){V.why='no envelope';return -1}
    const m=HH.ralenaMemory?.mouth;if(!m){V.why='no mouth';return -1}
    const v=m.jaw(env,AC.currentTime-c.n.at);if(v<0){V.why='no track';return -1}
    V.mouth++;V.jaw=v;return v*SCALE[i]*(c.breath?.35:1);
  }
  // ---------- after the table (055zzz6): one line at a time ----------
  function play2(t,delay){
    drop(after,.2);after=null;
    if(!V.on||!t||!S.volume)return 0;
    load(t);const a={t,n:null,timer:0};after=a;V.lastAfter=t[1];
    const go=tries=>{if(after!==a)return;if(bufs.has(t[1])){a.n=voice(t,0);return}if(tries>0)a.timer=setTimeout(()=>go(tries-1),120)};
    a.timer=setTimeout(()=>go(20),Math.max(0,delay*1000));
    return t[3];
  }
  function quotes(text){const out=[];const re=/“([^”]+)”/g;let m;while((m=re.exec(text)))out.push([m[1].trim(),m.index]);return out}
  function scene(text){
    text=String(text||'');
    // At the ravine, warm both of her lines (which one she says depends on the choice).
    if(/Her wrists are thinner/.test(text))for(const n of ['lisuna_ravine_remember_01','lisuna_ravine_wait_01'])load(T(n));
    // Warm the lines that can follow: the knock's question, and her two answers.
    if(/Sit with me|side by side/.test(text))for(const n of ['ralena_supper_10','lisuna_supper_17','lisuna_supper_18'])load(T(n));
    for(const [line,at] of quotes(text)){
      const t=BY.get(line);if(!t||!AFTER.has(t[1]))continue;
      // A line that opens the page is said as it opens; one inside it (after the two knocks) a beat later.
      return at===0?play2(t,.15):(play2(t,1.05+Math.max(0,(HH.knockGap16||.34)-.34)),0);
    }
    drop(after,.25);after=null;
    return 0;
  }
  function pick(label){
    const q=quotes(String(label||''));
    for(const [line] of q){const t=BY.get(line);if(t&&AFTER.has(t[1]))return play2(t,0)}
    return 0;
  }
  // ---------- spoken pages (23 Dec, the cliff watch) ----------
  // A page is a list of [take, silence before it, paragraph it shows]. It runs on the scene's own clock (055zzz6 frame()),
  // so it stops with the pause, and it keeps its timing when a take can't be loaded. Later missions only need rows in
  // TAKES and a row here.
  const PAGES=[
    // The lamp: her mother's old promise, heard as a memory while the page is read.
    [/holding the lamp\.”/,[['ralena_home_01',2,0]]],
    [/^“It was only a branch, Mother/,[['lisuna_home_01',.35,0]]],
    [/^“I saw the light go out/,[['ralena_home_02',.35,0]]],
    [/^“You turned the lamp inland/,[['ralena_home_03',.35,0]]],
    // Mother speaks, a silence, then Lisuna. The silence is longer where the answer is harder.
    [/^“Then tell me what you saw/,[['ralena_home_04',.3,0],['lisuna_home_03',.8,1]]],
    [/^“Did she know you\?”\s+“She gave/,[['ralena_home_05',.3,0],['lisuna_home_04',.75,1]]],
    [/^“Did she know you\?”\s+“She answered/,[['ralena_home_05',.3,0],['lisuna_home_05',.65,1]]],
    [/^“Did she know you\?”\s+“I don’t know/,[['ralena_home_05',.3,0],['lisuna_home_06',1.1,1]]],
    [/^“You asked me once/,[['ralena_home_06',.35,0],['lisuna_home_07',1.2,1]]],
    // Asha on the spring path, and the cord.
    [/^“I lost the turn/,[['asha_thread_01',.3,0],['lisuna_thread_thought_01',.6,1]]],
    [/^“Your lamp brought me home/,[['asha_thread_02',.3,0],['lisuna_thread_thought_01',.6,1]]],
    [/^“Your mother sent me/,[['asha_thread_03',.3,0],['asha_thread_05',.6,1]]],
    [/^“You know whose it is/,[['asha_thread_04',.3,0],['asha_thread_05',.6,1]]],
    [/^“Right where you said/,[['ivo_watch_01',.2,0]]],
    [/^“We saw the sail/,[['ivo_watch_02',.2,0]]],
    [/^“You were on the strand/,[['ivo_watch_03',.2,0]]],
    [/^“I heard someone on the path/,[['ivo_watch_04',.25,0],['lisuna_watch_thought_01',.4,1]]],
    [/^The fourth knot presses/,[['lisuna_watch_thought_02',.6,0]]],
    [/^I picture Mother smoothing/,[['lisuna_watch_thought_03',.6,0]]],
    // The two knocks are heard first (0 and .34 s). Gil is the last thing heard, from below.
    [/^Ne silotha/,[['lisuna_watch_02',.75,0],['lisuna_watch_thought_04',.45,1],['gil_watch_01',.35,2]]]
  ];
  // The bowl: his lines over the wall, one page each; then his answer, which opens differently for what she did.
  PAGES.push([/^“Lisuna\. Shut the gate/,[['oren_bowl_01',.25,0]]],[/^“Easy\. Here/,[['oren_bowl_02',.25,0]]],[/^“I kept your place/,[['oren_bowl_03',.25,0]]],
    // He comes to himself slowly: his answers start a breath later than Oren's lines.
    [/^“Your hand’s shaking/,[['oswin_bowl_01',.45,0]]],[/^“Oren\. Did you keep/,[['oswin_bowl_02',.6,0]]],
    [/^We drive it with a stone/,[['oren_bowl_08',3.6,1],['oren_bowl_09',1.1,2]]],
    [/^He looks at me for a long time/,[['oren_bowl_10',2.6,1]]]);
  for(const [open,take] of [['',''],['“I can see you, Lisuna[^”]*”\\s+','oren_bowl_04'],['“Keep your voice down[^”]*”\\s+','oren_bowl_05']])for(const tapped of [false,true]){
    const list=[];
    if(take)list.push([take,.2,0]);
    if(tapped)list.push(['oren_bowl_06',take?.9:.35,list.length]);
    list.push(['oren_bowl_07',list.length?1.1:.35,list.length]);
    PAGES.push([new RegExp('^'+open+(tapped?'“You tapped twice[^”]*”\\s+':'')+'“The peg came out'),list]);
  }
  // The ferry knot: Dara waits for the truth, Lisuna gives it, the knot is pulled tight, and then the sentence.
  PAGES.push([/^“Lisuna\. You have the face/,[['dara_knot_01',.35,0],['dara_knot_02',1.1,1]]],
    [/^“I saw him at the post/,[['lisuna_knot_01',.5,0],['dara_knot_03',2.8,2]]],
    [/^I show her how the cloth/,[['dara_knot_03',5,2]]],
    [/^She doesn’t look up/,[['dara_knot_04',1.6,1],['dara_knot_05',1.5,2]]]);
  const ASK=new Set(['lisuna_watch_01','lisuna_home_02','lisuna_knot_02','lisuna_bowl_01']);   // choices that are said out loud before the answer comes
  const FAR=new Set(['gil_watch_01']);      // heard from down at the water until the picture gets there
  const PAST=new Set(['ralena_home_01']);   // remembered: softer, dulled, with a little room behind it
  const WHO={lisuna:'Lisuna',ivo:'Ivo',gil:'Gil','ralena-ptsd':'Ralena',asha:'Asha',oren:'Oren',oswin:'Oswin',dara:'Dara'};
  let seq=null;
  const thought=n=>n.includes('_thought_')||PAST.has(n);
  // Fetch the takes that open a scene's pages ahead of it: 'home', 'thread' or 'watch', the middle of the file names. The
  // rest of a page loads as it opens.
  const warm=part=>{for(const p of PAGES)if(p[1][0][0].includes('_'+part+'_'))load(T(p[1][0][0]))};
  const talks=t=>!!(V.on&&t&&S.volume);
  function hush(sec=.22){if(seq){if(seq.n)drop(seq,sec);seq=null}}
  function begin2(list){seq={list,i:0,t:-list[0][1],wait:0,n:null,far:null,started:[],done:false};for(const c of list)load(T(c[0]));return seq}
  function page(text){
    hush();text=String(text||'');
    const p=V.on&&S.volume&&PAGES.find(p=>p[0].test(text));if(!p)return null;
    drop(after,.2);after=null;
    let len=0;for(const [n,gap] of p[1])len+=gap+T(n)[4];
    const q=begin2(p[1]);
    // A paragraph with no voice of its own that follows a spoken one waits for it (not for a remembered line).
    return {len,takes:p[1].map((c,k)=>({k,part:c[2],who:WHO[T(c[0])[0]]||'',say:T(c[0])[6]})),mute:k=>{q.mute=(q.mute||0)|1<<k},began:k=>q.done||q.started[k]!==undefined,shown:i=>{
      let before=-1;
      for(let k=0;k<q.list.length;k++){if(q.list[k][2]===i)return q.done||q.started[k]!==undefined;if(q.list[k][2]<i&&!PAST.has(q.list[k][0]))before=k}
      return before<0||q.done||q.i>before||q.i===before&&q.started[before]>T(q.list[before][0])[4]-.25;
    }};
  }
  // A choice said out loud: how long the page waits for her before the answer, or 0.
  function ask(label){
    for(const [line] of quotes(String(label||''))){const t=BY.get(line);if(talks(t)&&ASK.has(t[1])){drop(after,.2);after=null;hush();begin2([[t[1],.05,0]]);return t[4]+.3}}
    return 0;
  }
  function run(dt){
    const q=seq;if(!q||q.done||document.hidden)return;
    const c=q.list[q.i],t=T(c[0]);
    if(q.t<0){q.t=Math.min(0,q.t+dt);return}
    if(q.started[q.i]===undefined){
      if(ok()&&AC.state==='running'&&!bufs.has(t[1])&&q.wait<1.2){q.wait+=dt;return}   // a slow network: give the take a moment
      q.started[q.i]=0;q.n=q.mute>>q.i&1?null:voice(t,0);   /* mute: this line was given other words (055zzzzzzzy) */V.lastAfter=t[1];V.pages=(V.pages||0)+1;if(V.said.length<80)V.said.push(t[1]);
      if(q.n&&FAR.has(t[1])&&AC.createBiquadFilter){
        const f=q.far=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=1500;
        try{q.n.g.disconnect();q.n.g.connect(f);f.connect(q.n.p||master);q.n.g.gain.value*=.6}catch(_){}
      }
      if(q.n&&PAST.has(t[1])&&AC.createBiquadFilter&&AC.createDelay){
        // Two soft, darker repeats and no top end: the voice is in her head, from years ago.
        try{
          const g=q.n.g,f=AC.createBiquadFilter(),d=AC.createDelay(.5),w=AC.createGain(),fb=AC.createGain(),out=q.n.p||master;
          f.type='lowpass';f.frequency.value=2400;d.delayTime.value=.13;w.gain.value=.35;fb.gain.value=.38;
          f.dry16=w.dry16=true;g.disconnect();g.connect(f);f.connect(out);f.connect(d);d.connect(w);w.connect(out);d.connect(fb);fb.connect(d);g.gain.value*=.7;
          setTimeout(()=>{try{fb.disconnect();d.disconnect();w.disconnect();f.disconnect()}catch(_){}},(t[4]+1.6)*1000);
        }catch(_){}
      }
    }else{
      if(!q.n&&!(q.mute>>q.i&1)&&bufs.has(t[1])&&q.t<t[4]-.2&&ok()&&AC.state==='running')q.n=voice(t,q.t);   // back from a hidden tab
      // The sound leads: after a dropped frame the page catches up with the voice instead of trailing it.
      const step=Math.max(dt,q.n?(q.n.ended?t[4]:Math.min(t[4],AC.currentTime-q.n.at))-q.t:0);
      q.t+=step;q.started[q.i]+=step;
      for(let k=0;k<q.i;k++)q.started[k]+=step;
      if(q.t>=t[4]){q.n=null;q.far=null;if(q.i+1<q.list.length){q.i++;q.t=-q.list[q.i][1];q.wait=0}else q.done=true}
    }
  }
  // Seconds since a take of this page began: -1 before it, null when the page isn't spoken (then the old timings hold).
  function at(name){
    if(!seq)return null;
    for(let k=0;k<seq.list.length;k++)if(seq.list[k][0]===name)return seq.started[k]===undefined?-1:seq.started[k];
    return null;
  }
  // Who is speaking out loud now: a name, '' for a silence or a thought, null when the page isn't spoken.
  function speaker(){
    if(!seq)return null;
    if(seq.done||seq.t<0||seq.started[seq.i]===undefined||thought(seq.list[seq.i][0]))return '';
    return WHO[T(seq.list[seq.i][0])[0]]||'';
  }
  function lips(){
    if(!seq||!seq.n||seq.n.ended)return -1;
    const env=envs.get(seq.list[seq.i][0]),m=HH.ralenaMemory?.mouth;if(!env||!m)return -1;
    return m.jaw(env,AC.currentTime-seq.n.at)*.7;   // whispers: the jaw stays small
  }
  // The picture has cut to the shore: the voice from below is close now.
  function near(){if(seq&&seq.far){seq.far.frequency.setTargetAtTime(9000,AC.currentTime,.05);seq.n&&seq.n.g.gain.setTargetAtTime(gainOf(T(seq.list[seq.i][0])),AC.currentTime,.05);seq.far=null}}
  const pages={page,ask,run,at,speaker,lips,near,warm,hush};
  function stop(){
    hush();
    drop(cur,.2);cur=null;if(after){clearTimeout(after.timer);drop(after,.2)}after=null;
    view=null;holdFor=0;
  }
  function finish(){drop(cur,.25);cur=null;view=null;holdFor=0}
  // A hidden tab: the supper clock stops, so the voice stops too, and picks up from the same word.
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return;
    if(cur&&cur.n){silence(cur.n,.02);cur.n=null;cur.resume=true}
    if(after&&after.n){silence(after.n,.02);after.n=null}
    if(seq&&seq.n){silence(seq.n,.02);seq.n=null}
  });
  // ---------- the supper's script: Lisuna's two cues that a take ran into ----------
  for(const l of HH.birthday16?.script||[]){
    if(l[1]===4&&l[0]===14)l[0]=16;
    if(l[1]===4&&l[0]===62)l[0]=62.5;
  }
  // ---------- the 16 supper words into the game's Keilan dictionary ----------
  const WORDS=[
    ['kesamolu','a piece, a slice','piece','noun','ke.sa.MO.lu'],['mavisel','the end or crust of a loaf','crust','noun','ma.VI.sel'],
    ['mavathi','a crumb','crumb','noun','ma.VA.thi'],['romatami','a knot','knot','noun','ro.ma.TA.mi'],
    ['veeltami','a thread','thread','noun','veel.TA.mi'],['nutekatu','the wrist','wrist','noun','nu.te.KA.tu'],
    ['nutekosvu','the elbow','elbow','noun','nu.te.KOS.vu'],['nutehula','to wave; a wave of the hand','wave','verb','nu.te.HU.la'],
    ['vumonsel','to smile; a smile','smile','verb','vu.MON.sel'],['lumikitha','a footprint','footprint','noun','lu.mi.KI.tha'],
    ['elaveesa','a spring','spring','noun','e.la.VEE.sa'],['kosunute','a branch','branch','noun','ko.su.NU.te'],
    ['vikakaavi','a birthday','birthday','noun','vi.ka.KAA.vi'],['theiru','fast, quick','fast','adjective','THEI.ru'],
    ['thilu','to twist','twist','verb','THI.lu'],['temulo','to be stuck','stuck','verb','te.MU.lo'],
    // Asked for by Jessie, 24 Dec ("Make a word for bitch yes"). Lisuna already mutters it: lisuna_mutter_bitch_01, "Tah neh-shah-rah".
    ['nesara','bitch: an ugly word for a woman','bitch','noun','ne.SA.ra','Jessie, 24 Dec 2026']
  ];
  try{
    if(typeof KEILAN72!=='undefined'&&Array.isArray(KEILAN72.lexicon)){
      const have=new Set(KEILAN72.lexicon.map(w=>String(w.w).toLowerCase()));
      for(const [w,gloss,short,pos,say,from] of WORDS){
        if(have.has(w))continue;
        const row={w,gloss,short,pos,tier:2,say,from:from||'A Place at Supper (approved by Jessie, 22 Dec 2026)'};
        KEILAN72.lexicon.push(row);if(typeof LEX72!=='undefined'&&LEX72&&LEX72.set)LEX72.set(w,row);V.keilan++;
      }
    }
  }catch(e){V.error='keilan '+e.message}
  // For a scene that plays its own takes while she walks (055zzzzzzzq): a row like those of TAKES, fetched, decoded and kept with the others.
  const raw={load,buffer:t=>bufs.get(t[1])||null,gain:gainOf,env:t=>envs.get(t[1])||null};
  const api={raw,pages,begin,say,tick,hold,jaw,scene,pick,stop,finish,takes:TAKES,state:V,
    trace(){return {...V,said:V.said.slice(-6),cur:cur?cur.t[1]:'',playing:!!(cur&&cur.n&&!cur.n.ended),after:after?after.t[1]:'',afterPlaying:!!(after&&after.n&&!after.n.ended),buffers:bufs.size,holding:!!(cur&&cur.breath&&holdT<holdFor),page:seq?{take:seq.list[seq.i][0],t:+seq.t.toFixed(2),done:seq.done,playing:!!(seq.n&&!seq.n.ended),who:speaker()}:null}}};
  return api;
})();

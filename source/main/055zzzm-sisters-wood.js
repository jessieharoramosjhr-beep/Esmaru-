// The Sisters, Day 2. Canon, director cues and handoff in docs/THE-SISTERS.md.
HH.sistersWood=(()=>{
  // cue, speaker, spoken Castilian (null until Keilan approval), gloss, delivery.
  const heldScript=[
    ["S01.00", "Tavi", "¡Hesa, date prisa con el agua!", "Hesa, hurry up with the water!", "shouting through tears"],
    ["S01.01", "Hesa", "¡Ya voy! ¡No te levantes!", "I’m coming! Don’t get up!", ""],
    ["S01.02", "Tavi", "¡Pues corre! ¡Que por tu culpa me van a matar!", "Then hurry! You’re going to get me killed!", ""],
    ["S01.03", "Tavi", "Por favor. Ya me dijo que me iba a matar.", "Please. He already said he was gonna kill me.", ""],
    ["S01.04", "Lisuna", null, "Stupid foreigners.", "muttering, audible through the trees"],
    ["S01.05", "Hesa", "¿Estúpidas?", "Stupid?", "calling back, startled and offended"],
    ["S03.06", "Lisuna", null, "You understood me? Who are you?", ""],
    ["S03.07", "Hesa", "Hablas keilan.", "You speak Keilan.", "almost disbelieving"],
    ["S03.08", "Lisuna", null, "Of course I do. How do you know it?", ""],
    ["S03.09", "Tavi", "Hesa. Vámonos.", "Hesa. Let’s go.", "low, impatient"],
    ["S03.10", "Hesa", "Hace mucho que no se lo oigo hablar a nadie más.", "I haven’t heard anyone else speak it in so long.", ""],
    ["S03.11", "Lisuna", null, "Where are you from?", ""],
    ["S04.12", "Hesa", "No me acuerdo de mucho. Había montañas. Y árboles con ramas como esas.", "I don’t remember much. There were mountains. And trees with branches like those.", ""],
    ["S04.13", "Lisuna", null, "We have those here.", ""],
    ["S04.14", "Hesa", "El olor… las montañas. Tavi, ¿y si ya estuvimos aquí?", "The smell… the mountains. Tavi, what if we’ve been here before?", ""],
    ["S04.15", "Hesa", "Y ella habla como nosotras.", "And she speaks like us.", "almost to herself"],
    ["S04.16", "Lisuna", null, "Then why are you dressed like them?", ""],
    ["S04.17", "Tavi", "¿Crees que quisimos venir aquí?", "You think we chose to come here?", "sharp, exhausted"],
    ["S06.18", "Lisuna", null, "You’re coming with me.", "urgent, decisive"],
    ["S06.19", "Tavi", "¡Puta! ¡Por tu culpa me van a pegar!", "Bitch! You’re going to get me beaten!", ""],
    ["S06.20", "Lisuna", null, "Ow! What the fuck?!", ""],
    ["S06.21", "Tavi", "¡Suéltala!", "Let her go!", ""],
    ["S06.22", "Lisuna", null, "I’m trying to help you!", ""],
    ["S06.23", "Tavi", "¿Te lo pedí?", "Did I ask you to?", ""],
    ["S06.24", "Lisuna", null, "Both of you. Come with me. I know where we can hide.", ""],
    ["S06.25", "Tavi", "¿Y cuando nos encuentren? ¿A ti te van a pegar?", "And when they find us? Are you going to take the beating?", ""],
    ["S05.26", "Man", "¡Juana! ¡Ana!", "Juana! Ana!", "closer, off-screen"],
    ["S05.27", "Lisuna", null, "Those aren’t your names.", ""],
    ["S05.28", "Tavi", "Vete. Antes de que te vean.", "Go. Before they see you.", "barely above a whisper"],
    ["S07.29", "Tavi", "No se lo digas.", "Don’t tell them.", "to Hesa"],
    ["S07.30", "Crewman", "¿Qué hacíais aquí?", "What were you doing here?", ""],
    ["S07.31", "Tavi", "Nada, señor.", "Nothing, sir.", ""],
    ["S07.32", "Crewman", "¿Y tú? ¿No sabes hablar?", "And you? Don’t you know how to speak?", ""],
    ["S07.33", "Tavi", "Estábamos paseando, señor.", "We were walking, sir.", ""],
    ["S07.34", "Crewman", "No te he preguntado a ti.", "I didn’t ask you.", ""],
    ["S07.35", "Crewman", "Qué muchacha tan callada.", "Such a quiet girl.", ""],
    ["S08.36", "Tavi", "¡Vamos, antes de que vuelvan!", "Come on, before they come back!", ""],
    ["S09.37", "Crewman", "¿Quién es esa?", "Who is that?", ""],
    ["S09.38", "Tavi", "No la conocemos, señor.", "We don’t know her, sir.", "too quickly"],
    ["S09.39", "Crewman", "Andando.", "Move along.", ""],
    ["S12.40", "Lisuna", null, "Leave them alone.", "controlled anger"],
    ["S12.41", "Crewman", "¿Qué quieres?", "What do you want?", ""],
    ["S12.42", "Tavi", "Vete. ¡Por favor!", "Go. Please!", "urgent, to Lisuna"],
  ];
  // Free on Paper, docs/scripts/lisuna/day-02/the-sisters-free-on-paper/dialogue.md.
  // S07.42 is Hesa’s whispered Mana. The sixth field holds checked Keilan.
  const freedScript=[
    ["S01.00", "Tavi", "¡Hesa, date prisa con el agua!", "Hesa, hurry up with the water!", "shouting through tears"],
    ["S01.01", "Hesa", "¡Ya voy! ¡No te levantes!", "I’m coming! Don’t get up!", ""],
    ["S01.02", "Tavi", "¡Pues corre! ¡Que ya nos estarán buscando!", "Then hurry! They’ll be looking for us by now!", ""],
    ["S01.03", "Tavi", "Por favor. Si me ve así otra vez, me echa a la playa.", "Please. If he sees me like this again, he’ll throw me off onto the beach.", ""],
    ["S01.04", "Lisuna", null, "Stupid foreigners.", "muttering, audible through the trees", "Vesteli ensukeske."],
    ["S01.05", "Hesa", "¿Estúpidas?", "Stupid?", "calling back, startled and offended"],
    ["S03.06", "Lisuna", null, "You understood me? Who are you?", "", "Si nen vaana tensine? Si hai aane?"],
    ["S03.07", "Hesa", "Hablas keilan.", "You speak Keilan.", "almost disbelieving"],
    ["S03.08", "Lisuna", null, "Of course I do. How do you know it?", "", "Ena, ne vaanatha. Si kaivo tensine?"],
    ["S03.09", "Tavi", "Hesa. Vámonos.", "Hesa. Let’s go.", "low, impatient"],
    ["S03.10", "Hesa", "Hace mucho que no se lo oigo hablar a nadie más.", "I haven’t heard anyone else speak it in so long.", ""],
    ["S03.11", "Lisuna", null, "Where are you from?", "", "Sile voive aane?"],
    ["S04.12", "Hesa", "No me acuerdo de mucho. Había montañas. Y árboles con ramas como esas.", "I don’t remember much. There were mountains. And trees with branches like those.", ""],
    ["S04.13", "Lisuna", null, "We have those here.", "", "Nera ko tesa thoiketha."],
    ["S04.14", "Hesa", "El olor… las montañas. Tavi, ¿y si ya estuvimos aquí?", "The smell… the mountains. Tavi, what if we’ve been here before?", ""],
    ["S04.15", "Lisuna", null, "Then why are you dressed like them?", "", "Ilu sile hensi talen veel hunone?"],
    ["S04.16", "Tavi", "Porque es lo que nos dan.", "Because it’s what they give us.", "sharp, exhausted"],
    ["S04.17", "Lisuna", null, "You belong to them?", "", "Tale sile ilone?"],
    ["S04.18", "Hesa", "No. Somos libres. Hay un papel.", "No. We’re free. There’s a paper.", ""],
    ["S04.19", "Lisuna", "¿Libres?", "Free?", "the one Castilian word, trying it in her mouth"],
    ["S04.20", "Hesa", "Que nadie es dueño de mí.", "That nobody owns me.", ""],
    ["S04.21", "Lisuna", null, "Then get up. Come home with me.", "as if it were the simplest thing in the world", "Ilu thota. Ne muvi nuve."],
    ["S04.22", "Tavi", "Libre no es lo mismo que poder irse.", "Free isn’t the same as being able to leave.", "quietly, to Hesa, not to Lisuna"],
    ["S06.23", "Lisuna", null, "Come. Before they get here.", "holding out her hand", "Aiko. Tale tesa aiko ethonluu."],
    ["S06.24", "Tavi", "Si te vas tú, me quedo yo con él.", "If you go, I’m the one left with him.", "not loud; she can’t get up"],
    ["S06.25", "Lisuna", null, "Bring her. Both of you. I know where we can hide.", "", "Si ta rosnun. Sile tavi. Ne sanu tensitha. Nasi kosa henontha."],
    ["S06.26", "Tavi", "No puedo ni ponerme de pie.", "I can’t even stand up.", ""],
    ["S06.27", "Lisuna", null, "You said nobody owns you!", "", "Si leniltha! Talo si ma ilotha!"],
    ["S06.28", "Hesa", "Eso dice el papel.", "That’s what the paper says.", ""],
    ["S05.29", "Man", "¡Juana! ¡Ana!", "Juana! Ana!", "closer, off-screen"],
    ["S05.30", "Lisuna", null, "Those aren’t your names.", "", "Ko silen esen ma aatha."],
    ["S05.31", "Tavi", "Vete. Antes de que te vean.", "Go. Before they see you.", "barely above a whisper"],
    ["S07.32", "Tavi", "Déjame hablar a mí.", "Let me do the talking.", "to Hesa"],
    ["S07.33", "Man", "¿Quién os ha dado permiso?", "Who gave you permission?", ""],
    ["S07.34", "Tavi", "Nadie, señor. Estaba mala y…", "Nobody, sir. I was sick and…", ""],
    ["S07.35", "Hesa", "No nos hace falta permiso.", "We don’t need permission.", "over her"],
    ["S07.36", "Man", "¿Ah, no?", "Oh, no?", ""],
    ["S07.37", "Hesa", "Somos libres. Don Álvaro pagó las cartas.", "We’re free. Don Álvaro paid for the letters.", ""],
    ["S07.38", "Man", "Las cartas, sí. A ti te compré yo. Él compró a tu hermana.", "The letters, yes. You, I bought. He bought your sister.", ""],
    ["S07.39", "Man", "A ver. Enséñame la tuya.", "Let’s see. Show me yours.", ""],
    ["S07.40", "Tavi", "Están en el barco, señor.", "They’re on the ship, sir.", "too quickly"],
    ["S07.41", "Man", "El papel dice que no eres esclava. No dice que seas castellana.", "The paper says you’re not a slave. It doesn’t say you’re Castilian.", ""],
    ["S07.42", "Hesa", null, "No.", "under her breath", "Mana."],
    ["S07.43", "Man", "En cristiano.", "In Christian.", ""],
    ["S07.44", "Man", "Vas a ser mi mujer. Ve aprendiendo a contestarme.", "You’re going to be my wife. Start learning how to answer me.", ""],
    ["S07.45", "Hesa", "Yo no he dicho que sí.", "I haven’t said yes.", ""],
    ["S07.46", "Man", "Nadie te lo ha preguntado.", "Nobody asked you.", "without any anger"],
    ["S07.47", "Hesa", "Don Álvaro no lo va a permitir.", "Don Álvaro won’t allow it.", "her last card"],
    ["S07.48", "Man", "Don Álvaro ya lo sabe.", "Don Álvaro already knows.", "low, amused"],
    ["S07.49", "Hesa", "¿Y qué dijo?", "What did he say?", ""],
    ["S07.50", "Man", "Nada.", "Nothing.", ""],
    ["S07.51", "Man", "Antes eras más callada. Me gustabas más.", "You used to be quieter. I liked you better.", ""],
    ["S07.52", "Tavi", "Ya vamos, señor.", "We’re coming, sir.", ""],
    ["S07.53", "Man", "Tú, lejos de la comida. A saber qué traéis de esas islas.", "You, keep away from the food. God knows what you people bring from those islands.", "to Tavi, stepping back from her"],
    ["S08.54", "Hesa", "Podríamos subir. Con ella.", "We could go up. With her.", ""],
    ["S08.55", "Tavi", "¿Y si allí tampoco nos quieren?", "And if they don’t want us up there either?", ""],
    ["S09.56", "Man", "¿Quién es esa?", "Who is that?", ""],
    ["S09.57", "Tavi", "No la conocemos, señor.", "We don’t know her, sir.", "too quickly"],
    ["S09.58", "Man", "Pues es igual que vosotras.", "Well, she’s just like you.", "looking from Lisuna to Hesa and back"],
    ["S09.59", "Man", "Andando.", "Move along.", ""],
    ["S10.60", "Lisuna", null, "There’s no rope. I looked for one. Why don’t they run?", "thought, not spoken", "Tami ma aatha. Ne tami ma theriniltha. Tale hensi ma ranolne?"],
    ["S12.61", "Lisuna", null, "Leave them alone.", "controlled anger", "Si tale ma nala."],
    ["S12.62", "Man", "Es mi mujer.", "She’s my wife.", "reasonable, almost amused"],
    ["S12.63", "Hesa", "¡No lo soy!", "I am not!", ""],
    ["S12.64", "Tavi", "Vete. ¡Por favor!", "Go. Please!", "urgent, to Lisuna"]
  ];
  // Recorded seconds in script order. Silence after a line belongs to the scene.
  const seconds=[
    3.47,2.27,2.85,4.44,2.12,1.31,4.05,1.72,3.97,1.88,
    3.24,1.88,5.64,1.88,7.00,2.59,1.96,2.27,3.24,1.80,
    1.96,2.43,3.08,2.51,3.08,5.49,2.43,3.32,1.96,1.96,
    2.27,2.27,1.88,1.72,3.47,1.96,1.41,3.47,5.41,2.43,
    1.88,4.99,1.23,1.41,3.87,2.19,1.96,2.27,1.96,1.49,
    1.07,3.47,1.80,4.28,2.85,2.35,1.15,1.80,2.69,1.15,
    5.07,2.12,1.72,1.57,2.27
  ];
  function cast(){
    const pair={};
    for(const e of HH.two1125.find()){
      const dna=e.v.dna,id=society72().enslaved[dna.uid]?.two1125;
      if(e.dead||!id)continue;
      // Preserve face, skin, body, saved inventory and the Founder timeline.
      const older=id==='hesa',out={...dna.out};
      // The generic dye pass pushes russet to beige beside warm skin.
      // Select a distinct madder shade rather than disabling skin contrast.
      let wool=older?6:4;
      if(!older&&typeof culDye==='function'){
        const skin=skinCol(dna);
        for(const shade of [WD.saya,culDye('#7d1119','Deep madder'),culDye('#c92518','Red madder')]){
          if(cp8Dye(DYES[shade],skin)===DYES[shade]){wool=shade;break}
        }
      }
      out.everyday={...out.everyday,top:'kirtle',topC:wool,linenSleeves:true,sleeves:'long',bottom:'skirt',botC:wool,
        head:'none',belt:true,shoes:'boots',shoeC:2,apron:older,accC:older?11:2,cloak:false};
      pair[id]={e,who:older?'Hesa':'Tavi',age:older?24:21,dna:{...dna,castId:'orig.two1125-'+id,_v:(dna._v||0)+702,
        islandBorn115:false,wear120:null,hair:{...dna.hair,style:older?'wavy':'bun',col:0},out}};
    }
    return pair.hesa&&pair.tavi?pair:null;
  }
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function path(a,b,avoid){
    if(!a||!b)return null;
    const goal=IDX(b.x|0,b.y|0,b.z|0);
    const ids=findPath(a.x|0,a.y|0,a.z|0,i=>i===goal,b.x|0,b.y|0,b.z|0,36000,.92,avoid);
    if(!ids)return null;
    const route=[a];
    for(const i of ids){
      const [x,y,z]=idxXYZ(i);
      route.push({x:x+.5,y:y+.02,z:z+.5});
    }
    return route;
  }
  function locate(refuge,L,dry){
    const shore=HH.shore18.state(),landing=shore.land;
    const stations=Object.values(shore.crew||{}).sort((a,b)=>dist(b,landing)-dist(a,landing));
    const trees=treeCanopies.filter(t=>!t.felled&&(t.sp==='dragon'||t.sp==='dragonold'));
    trees.sort((a,b)=>dist(a,refuge)-dist(b,refuge));
    for(const t of trees.slice(0,16)){
      if(dist(t,L.gate)<7||dist(t,L.dara)<7||dist(t,L.spring)<7||dist(t,landing)<24)continue;
      for(let j=0;j<8;j++){
        const a=c117Yaw(refuge.x-t.x,refuge.z-t.z)+j*Math.PI/4,x=Math.sin(a),z=Math.cos(a);
        const seat=dry(t.x+x*1.45,t.z+z*1.45),hand=seat&&dry(seat.x+z,seat.z-x);
        if(!hand||seat.y!==hand.y||!path(refuge,seat))continue;
        // A real bank or the established freshwater spring. Rank by distance,
        // verify the return walk, and play just its final audible stretch.
        const banks=[L.spring];
        const r=Math.min(80,Math.ceil(dist(seat,L.spring)));
        for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
          const u=(seat.x|0)+dx,v=(seat.z|0)+dz;
          if(u<2||v<2||u>=SX-2||v>=SZ-2||Math.hypot(dx,dz)>r)continue;
          const y=groundY(u,v)+1;
          const river=y<=SEA&&st116RiverW(u+.5,v+.5);
          if((y<=SEA&&!river)||!waterAt(u+.5,y+.1,v+.5))continue;
          for(const [i,k] of [[1,0],[-1,0],[0,1],[0,-1]]){
            const x=u+i,z=v+k,h=groundY(x,z)+1;
            if(h<=SEA||Math.abs(h-Math.max(y,SEA+1))>2||!standOK(x,h,z)||waterAt(x+.5,h+.1,z+.5))continue;
            banks.push({x:x+.5,y:h+.02,z:z+.5});
          }
        }
        banks.sort((a,b)=>dist(a,hand)-dist(b,hand));
        const source=banks.find(q=>path(q,hand));
        const watch=stations.find(q=>path(hand,q));
        if(source&&watch)return {tree:{x:t.x,y:t.y,z:t.z},seat,hand,source,landing,watch};
      }
    }
    return null;
  }
  let active=null;
  function start(ctx,id,L,dry,reachable){
    const {island,story}=ctx;
    if(story.wood?.terminalReason)return null;
    const women=cast();if(!women)return null;
    const refugePlan=story.wood?.refugePlan||HH.firstEncounter.locate(island,L,dry,reachable);
    const site=story.wood?.site||locate(refugePlan.refuge,L,dry);
    if(!site)return null;
    const w=story.wood??={refugePlan,site,encounterState:'DORMANT',ambientPlayed:false,grabAttempted:false,
      crewArrived:false,observedRoute:false,camp:false,holding:false,terminalReason:null,fate:null,memories:{},failures:0};
    // Trees are render meshes above standable cells. Keep the company out
    // of their trunks, and keep Tavi's seat clear while the others file by.
    const avoid=new Set();
    for(const t of treeCanopies)if(!t.felled)avoid.add((t.x|0)+(t.z|0)*SX);
    avoid.add((site.seat.x|0)+(site.seat.z|0)*SX);
    for(const q of [site.source,site.hand,site.watch])avoid.delete((q.x|0)+(q.z|0)*SX);
    const road=path(site.hand,site.watch,avoid),water=path(site.source,site.hand,avoid);
    if(!road||!water){
      avoid.clear();avoid.add((site.tree.x|0)+(site.tree.z|0)*SX);
      return startRoutes(path(site.hand,site.watch,avoid),path(site.source,site.hand,avoid));
    }
    return startRoutes(road,water);
    function startRoutes(road,water){
      if(!road||!water)return null;
      return active=run(ctx,id,w,women,road,water,L,avoid);
    }
  }
  function run(ctx,id,w,women,road,water,L,avoid){
    // This is the answer at the first oar, never today's legal status.
    w.version??=typeof CAMP70!=='undefined'&&CAMP70?.ownSlaves16==='freed'?'freed':'held';
    const free=w.version==='freed',script=free?freedScript:heldScript;
    const {seat,hand,tree,landing,watch}=w.site;
    const {hesa,tavi}=women,guard={who:'Gil'},rear={who:'Diego'};
    const at=(q,p)=>{q.x=p.x;q.y=p.y;q.z=p.z};
    const face=(a,b)=>a.yaw=c117Yaw(b.x-a.x,b.z-a.z);
    const look=(a,b)=>((a.x-b.x)*Math.sin(a.yaw)+(a.z-b.z)*Math.cos(a.yaw))/Math.max(.01,dist(a,b));
    const last=road.length-1,wet=water.length-1;
    // Phase snapshots store facts, never a held button, foot lock, audio or camera.
    const old=w.encounterState,from=w.resume;
    let phase='DORMANT',age=0,line=-1,elapsed=0,duration=0,away=0,blind=0,seen=0;
    let approach=Math.min(22,last),distance=0,home=Math.max(0,wet-12),retreat=0,track=0;
    let wait=0,prevY=true,prevRT=true,hold=0,acc=0,closed=false,scanned=0,staying=false,step=-1;
    let grab=false,spotted=!!w.exposed,alert=false,canSee=false,watched=false,blocked=false,attack=false;
    let intercept=null,closing=0,whistle=0,listen=0;
    const noise={x:0,z:0};
    let originX=P.x,originZ=P.z,trail=null,contact=null,point=null;
    const visible=(a,b,height)=>lawLOS(a.x,a.y+(a===P&&CB.crouch?.85:1.32),a.z,b.x,b.y+height,b.z)
      &&!lisunaTrunkBetween(a.x,a.z,b.x,b.z);
    function onPath(q,route,d,sign,speed){
      d=clamp(d,0,route.length-1);
      const i=d|0,a=route[i],b=route[Math.min(route.length-1,i+1)],k=d-i;
      q.x=a.x+(b.x-a.x)*k;q.y=a.y+(b.y-a.y)*k;q.z=a.z+(b.z-a.z)*k;
      const ahead=route[clamp(Math.round(d+sign*1.35),0,route.length-1)];
      if(dist(q,ahead)>.01)face(q,ahead);
      q.spd=speed;q.mvf=Math.min(1,speed/1.45);q.anim=d*sign*4.5;
    }
    function present(){
      at(hesa,hand);at(tavi,seat);face(hesa,tavi);face(tavi,hesa);
      onPath(guard,road,approach,-1,0);onPath(rear,road,approach+2,-1,0);
    }
    present();if(old==='DORMANT')onPath(hesa,water,home,1,0);else home=wet;
    const show=HH.woodStage(ctx,w,hesa,tavi,guard,rear,script);
    const busy=()=>!closed&&phase!=='DORMANT';
    function save(){
      w.resume={x:P.x,y:P.y,z:P.z,yaw:P.yaw};
      w.escortDistance=distance;
      ctx.checkpoint(id);
    }
    function memory(actor,event,txt){
      const key=actor.dna.uid,book=w.memories[key]??={};
      if(book[event])return;
      book[event]=txt;remember68(actor.e,'wood.'+event,txt,0);
    }
    function heard(){
      if(dist(hesa,P)<18)memory(hesa,'heard','In the trees a girl swore in Keilan. I answered her.');
      if(dist(tavi,P)<15)memory(tavi,'heard','I heard a girl speaking Keilan near the water cup.');
    }
    function cue(i){
      line=i;elapsed=0;
      const row=script[i];
      duration=row?free?seconds[i]+.32:Math.max(2.25,1.55+Math.max(row[2]?.length||0,row[3].length)*.063):0;
      if(i===(free?29:27)&&dist(P,guard)<=33)w.heardNames=true;
      if(i===5){heard();duration+=.55}
      if(free){
        if(i===18&&dist(P,hesa)<18)w.heardFree=true;
        if(i===21){
          duration=seconds[i]+3;
          if(dist(P,hesa)<18){
            w.heardComeHome=true;
            memory(hesa,'home','She asked me to come home with her.');
          }
        }

        if(i===25&&dist(P,tavi)<15){
          w.askedForBoth=true;
          memory(tavi,'both','She asked both of us. I could not stand up.');
        }
        if(i===28)duration+=.8;
        if(i===31)duration+=2;
        if(i===44&&dist(P,guard)<18){
          w.heardWife=true;
          if(dist(P,hesa)<10&&visible(hesa,P,1.2))memory(hesa,'witness','I saw her when he told me I would be his wife.');
        }
        if(i===32&&!w.handTaken)memory(tavi,'listened','I told her to go. She let us be.');
        if(i===48){
          if(dist(P,guard)<18)w.heardAlvaroKnew=true;
          memory(hesa,'heardAlvaroKnew','Gil told me Don Álvaro already knew.');
          memory(tavi,'heardAlvaroKnew','I heard him tell Hesa. Don Álvaro knew.');
        }
        if(i===50)duration=seconds[i]+2;
      }else{
        if(i===32)duration+=2.35; // Hesa draws breath, cannot answer.
        if(i===18)duration=1.74;
        if(i===19)duration=2.45;
        if(i===28)duration+=2;
        if(i===25)duration+=1;
      }
      if(i===6){
        memory(hesa,'talk','She wanted to know who I was.');
        memory(tavi,'talk','She came up to us and spoke in Keilan.');
      }
      show.cue(i);
    }
    function enter(next,i=-1){
      phase=w.encounterState=next;age=away=hold=0;
      cue(i);
      if(next!=='DORMANT')save();
    }
    function end(next,reason){
      if(w.terminalReason)return;
      w.terminalReason=reason;w.encounterState=phase=next;
      save();close();
    }
    function close(finished){
      if(closed)return;
      if(finished&&!w.terminalReason){end('MISSED','day-ended');return}
      closed=true;show.close();active=null;
      if(trail){trail.freeze=false;trail.wood=false;trail.hint='Go to the marker when you are ready.'}
    }
    function warning(){
      w.safe={x:P.x,y:P.y,z:P.z};
      approach=Math.min(last,22);
      enter('WARNING');show.warn();
    }
    function names(){
      hesa.spd=hesa.mvf=tavi.spd=tavi.mvf=0;
      grab=false;present();enter('NAMES',free?29:26);
    }
    function arrive(detected){
      w.crewArrived=true;spotted=detected;
      if(detected){
        w.exposed=true;
        if(dist(tavi,P)<10&&visible(tavi,P,1))memory(tavi,'denied','I told him we did not know her.');
      }
      enter('ARRIVAL',free?(detected?56:32):detected?37:29);
    }
    function moveParty(d,speed){
      onPath(guard,road,d+2,1,speed);onPath(rear,road,d+3.8,1,speed);
      onPath(hesa,road,d,1,speed);onPath(tavi,road,d-.76,1,speed);
      if(d<.76){shift(tavi,seat,hand,d/.76);face(tavi,hesa)}
    }
    function escort(){
      distance=0;originX=P.x;originZ=P.z;
      enter('ESCORT');
    }
    function challengeable(a){
      return dist(P,a)<6.4&&Math.abs(P.y-a.y)<2.2&&visible(P,a,1.2)&&look(P,a)>.24;
    }
    function challenge(){
      for(const a of [hesa,tavi])if(dist(a,P)<13&&visible(a,P,1))memory(a,'challenged',
        a===hesa?'The girl stood up to him. I reached for my sister.':'I begged the girl to go.');
      // Stop the escort on commitment. The leader approaches only after
      // the reverse shot, and uses the player's real patch of ground.
      const start={x:guard.x,y:guard.y,z:guard.z};
      intercept=path(start,P,avoid);
      guard.spd=guard.mvf=rear.spd=rear.mvf=0;retreat=0;
      face(guard,P);face(rear,P);
      enter('CONFRONT',free?61:40);
    }
    function retry(){
      Object.assign(w,{encounterState:'NAMES',crewArrived:false,resume:w.safe,escortDistance:0,exposed:false});
      ctx.checkpoint(id);
    }
    function skip(){w.encounterState='RESOLVED';w.terminalReason='skipped';ctx.checkpoint(id)}
    function next(){
      if(line<0)return;
      if(free){
        switch(line){
          case 5:return cue(-1);
          case 22:return warning();
          case 28:return names();
          case 31:return arrive(alert);
          case 53:case 59:return phase==='SPOTTED'?end('RESOLVED','spotted'):escort();
          case 55:return end('RETURNED_MISSED','left');
          case 60:return end('RESOLVED','camp');
          case 64:
            w.defeat=attack?'death':'capture';w.failures++;
            return enter('FAILED');
          default:return cue(line+1);
        }
      }
      switch(line){
        case 5:cue(-1);break;
        case 17:warning();break;
        case 25:names();break;
        case 28:arrive(alert);break;
        case 35:case 39:escort();break;
        case 36:end('FLED_MISSED','left');break;
        case 42:
          w.defeat=attack?'death':'capture';w.failures++;
          enter('FAILED');break;
        default:cue(line+1);
      }
    }
    function scan(){
      const height=CB.crouch?.88:1.4,cover=CB.crouch&&lisunaLensRoom(P.x,P.y+.78,P.z)<0;
      canSee=dist(P,hesa)<24&&look(P,hesa)>.32&&visible(P,hesa,1.24);
      watched=false;blocked=cover;
      for(const a of [guard,rear]){
        const r=dist(a,P);
        if(r>16||!visible(a,P,height))continue;
        if(r<1.65||(!cover&&look(a,P)>.23&&r<(CB.crouch?7:14)))watched=true;
      }
    }
    function offer(){
      const r=dist(P,hand),k=Math.max(0,Math.min(.44,r-.61))/r;
      contact={x:hand.x+(P.x-hand.x)*k,z:hand.z+(P.z-hand.z)*k,y:hand.y};
      if(coll(contact.x,contact.y+.04,contact.z,.22,1.44)||dist(contact,seat)<.48)contact=hand;
      w.handTaken=true;grab=true;
      memory(hesa,'hand','She held out her hand. I took it.');
      if(visible(tavi,P,1.2))memory(tavi,'hand','I saw my sister take her hand.');
      enter('HAND_TAKEN',23);
    }
    // Studio offer.scene.json, H moves 21 cm then 23 cm on level ground.
    function twoSteps(){
      if((age>=.68&&age-1/30<.68)||(age>=1.28&&age-1/30<1.28))show.foot(hesa);
      const u=clamp(age/.68,0,1),v=clamp((age-.68)/.60,0,1);
      const k=.48*u*u*(3-2*u)+.52*v*v*(3-2*v);
      shift(hesa,hand,contact,k);
      hesa.anim=k*Math.PI*2;
      hesa.spd=hesa.mvf=age<1.28?Math.abs(Math.sin(Math.PI*(u+v)))*.65:0;
      face(hesa,P);face(tavi,hesa);
      if(line===28){
        const back=clamp((elapsed-duration+1.1)/1.1,0,1);
        shift(hesa,contact,hand,back);
        hesa.mvf=hesa.spd=Math.sin(back*Math.PI)*.62;
        hesa.anim=back*6;
      }
    }
    function startGrab(){
      // Only converge on contact if both surfaces and the space between are clear.
      w.grabAttempted=true;grab=true;
      memory(hesa,'pulled','She tried to pull me away by the arm.');
      if(visible(tavi,P,1.3))memory(tavi,'danger','She took Hesa by the arm. They would beat us for leaving.');
      const r=Math.max(.01,dist(P,hand)),k=clamp(r-.79,-.18,.68)/r;
      contact={x:hand.x+(P.x-hand.x)*k,z:hand.z+(P.z-hand.z)*k,y:hand.y};
      const d=Math.max(.01,dist(P,seat)),u=Math.max(0,d-.62)/d;
      point={x:seat.x+(P.x-seat.x)*u,z:seat.z+(P.z-seat.z)*u,y:seat.y};
      if(coll(point.x,point.y+.04,point.z,.22,1.44))point=seat;
      enter('GRAB_REACTION',18);
    }
    function shift(a,b,c,k){
      a.x=b.x+(c.x-b.x)*k;a.z=b.z+(c.z-b.z)*k;
    }
    function stepScene(dt,tap,rt,edge){
      age+=dt;elapsed+=dt;
      const r=dist(P,hand),speed=Math.hypot(P.vx,P.vz);
      const pre=phase==='ACTIVE'||phase==='WARNING'||phase==='GRAB_REACTION'||phase==='NAMES'||phase==='ARRIVAL';
      const following=phase==='ESCORT'||phase==='FOLLOWING';
      const threat=following||phase==='ARRIVAL';
      if(phase==='DORMANT'){
        if(r<26)show.warm?.();
        if(r>17||Math.abs(P.y-hand.y)>8)return;
        w.ambientPlayed=true;enter('AMBIENT',0);
      }
      if(phase==='AMBIENT'){
        if(r>22){end('MISSED','walked-past');return}
        home=Math.min(wet,home+dt*1.27);
        onPath(hesa,water,home,1,home<wet?1.27:0);
        if(home===wet)face(hesa,line===5||line<0?P:tavi);
        const talk=line<0&&Math.min(r,dist(P,tavi))<3.35&&Math.abs(P.y-hand.y)<1.5&&
          (visible(P,hesa,1.26)||visible(P,tavi,.8));
        show.prompt(talk?'Y / E · Speak':null);
        if(talk&&tap){show.prompt(null);enter('ACTIVE',6);return}
        if(age>100){end('MISSED','passed');return}
      }
      if(pre&&(!grab||age>2.25)){
        away=r>20?away+dt:0;
        if(away>2.65){
          for(const a of [hesa,tavi])if(visible(a,P,1.2))memory(a,'left',a===hesa?'I watched her go.':'The girl left us on the path.');
          enter('FLEE',free?54:36);show.prompt(null);return;
        }
      }
      if(phase==='FLEE'){
        if(free){
          const d=Math.min(last,age*1.22);
          onPath(hesa,road,d,1,1.22);onPath(tavi,road,d-.76,1,1.22);
          if(d<.76)shift(tavi,seat,hand,d/.76);
        }else onPath(hesa,water,wet-age*3.4,-1,3.4);if(!free)onPath(tavi,water,wet-age*3.4+.84,-1,3.4);
      }
      if(phase==='ACTIVE'){
        face(hesa,free&&line===21&&elapsed>duration-3?(L?.gate||tree):line>=12&&line<=15?tree:P);face(tavi,line===17?P:line>=12?guard:hesa);
      }
      if(phase==='HAND_TAKEN'||phase==='WARNING'||phase==='GRAB_REACTION'||phase==='NAMES'){
        approach=Math.max(phase==='NAMES'?2:14,approach-dt*(phase==='NAMES'?1.48:.82));
        onPath(guard,road,approach,-1,approach>2?.9:0);onPath(rear,road,approach+1.8,-1,approach>2?.9:0);
        face(hesa,P);face(tavi,guard);
        if(phase==='WARNING'){
          const can=!(free?w.handTaken:w.grabAttempted)&&r<=1.42&&r>(free?.65:.32)&&Math.abs(P.y-hand.y)<.52&&look(P,hesa)>.36&&visible(P,hesa,1.14);
          show.prompt(can?(free?'Y / E · Offer your hand':'Y / E · Take Hesa’s arm'):null);
          if(can&&tap){show.prompt(null);if(free)offer();else startGrab();return}
          if(age>=4.5){show.prompt(null);names();return}
        }else if(free&&grab){
          twoSteps();
        }else if(grab){
          const pull=clamp(age/.62,0,1)*clamp((2.12-age)/.53,0,1);
          shift(hesa,hand,contact,pull);shift(tavi,seat,point,clamp((age-.44)/.85,0,1)*clamp((2.19-age)/.55,0,1));
          face(tavi,P);
          if(age>=1.46&&!w.struck){w.struck=true;show.smack()}
          if(age>=2.22){grab=false;present()}
        }else if(phase==='NAMES'){
          face(hesa,guard);face(tavi,line===(free?31:28)?P:guard);
        }
      }
      if(listen>0){
        listen-=dt;face(guard,noise);face(rear,noise);
        face(hesa,L?.gate||tree);face(tavi,hesa);
      }
      if((phase==='NAMES'||threat)&&((scanned-=dt)<=0)){
        scan();scanned=.12;
      }
      if(phase==='NAMES'||threat){
        const range=Math.min(dist(P,guard),dist(P,rear));
        if(speed>3&&range<11)wait=1.65;
        if(wait>0){wait-=dt;face(rear,P)}
        seen=clamp(seen+(watched?dt:-dt*2),0,1);
        alert=seen>.45;
        if(threat){
          const open=range<6.4&&(challengeable(guard)||challengeable(rear));
          show.prompt(open&&!(free&&line===50)?'Hold RT / F · Confront':null);
          hold=rt&&open?hold+dt:0;
          if(hold>=.72){show.prompt(null);challenge();return}
          if(alert&&(!spotted||phase==='FOLLOWING')){
            if(following){w.spotted=true;distance=Math.min(distance,last);face(rear,P);enter('SPOTTED',free?56:37);return}
            arrive(true);return;
          }
        }
      }
      if(phase==='ARRIVAL'&&listen<=0){
        face(guard,spotted?P:hesa);face(hesa,guard);face(tavi,guard);
        if(free&&line===38&&elapsed>seconds[38]*.68){face(hesa,tavi);face(tavi,hesa)}
        if(free&&line===53)face(guard,tavi);
        if(!free&&line===34&&!w.exposed&&!w.grabAttempted)memory(tavi,'listened','I told her to go. She did not try to take us.');
      }
      if(following){
        distance=Math.min(last-3.8,distance+dt*(age<1.3?.84:1.61));
        moveParty(distance,distance>=last-3.8?0:1.61);
        if(distance%15>13)face(tavi,P);
        if(phase==='ESCORT'){
          const toward=(hesa.x-P.x)*P.vx+(hesa.z-P.z)*P.vz;
          if(canSee&&speed>.45&&toward>0&&Math.hypot(P.x-originX,P.z-originZ)>1.65&&dist(P,hesa)<19)track+=dt;
          else track=Math.max(0,track-dt*.5);
          if(track>.65){seen=0;alert=false;w.observedRoute=true;enter('FOLLOWING');show.follow()}
          else if(age>8&&!staying){staying=true;show.answer()}
          else if(age>13)end('RESOLVED',spotted?'visible':'witnessed');
        }else{
          if(!canSee)blind+=dt;else blind=0;
          if(blind>11||dist(P,hesa)>35){end('RESOLVED','lost');return}
          if(!w.camp&&canSee&&dist(hesa,watch)<16&&dist(P,landing)<29&&visible(P,landing,1.2)){
            w.camp=true;show.clue('The canoe landing.');save();
          }
          if(distance>=last-3.8){
            retreat+=dt;
            if(canSee&&dist(P,watch)<16&&visible(P,watch,1.18)){
              if(free){w.sawNoRope=true;w.sleepSite=watch;enter('DISCOVERED',60);return}
              w.holding=true;enter('DISCOVERED');show.clue('They keep them by the watch.');return;
            }
            if(retreat>10)end('RESOLVED',w.camp?'camp':'lost');
          }
        }
      }
      if(phase==='SPOTTED'){
        face(rear,P);
        const near=challengeable(guard)||challengeable(rear);
        show.prompt(near?'Hold RT / F · Confront':null);
        hold=near&&rt?hold+dt:0;
        if(hold>=.72){show.prompt(null);challenge();return}
        if(!free&&age>4.5){end('RESOLVED','spotted');return}
      }
      if(!free&&phase==='DISCOVERED'&&age>3.8){end('RESOLVED','holding');return}
      if(phase==='CONFRONT'){
        if(line>(free?61:40)&&intercept?.length>1){
          const stop=intercept.length-1-.76;
          const previous=closing;
          closing=Math.min(stop,closing+dt*(attack?2.35:1.72));
          onPath(guard,intercept,closing,1,closing<stop?1.72:0);
          if(Math.floor(previous*1.5)!==Math.floor(closing*1.5))show.foot(guard);
        }
        face(guard,P);face(rear,P);
        show.prompt(age>.65&&!attack?'RT / F · Fight back':null);
        if(age>.65&&edge&&!attack){attack=true;show.blade()}
        if(age<2.4)moveAside(dt);
        else hesa.spd=hesa.mvf=tavi.spd=tavi.mvf=0;
      }
      if(line>=0&&elapsed>=duration)next();
    }
    function moveAside(dt){
      retreat+=dt;onPath(hesa,road,distance+retreat*1.4,1,1.4);onPath(tavi,road,distance+retreat*1.4-.72,1,1.4);
    }
    // The open-day whistle is paused while the wood owns input. One real call
    // redirects attention to where it was made. It does not erase sight.
    function distract(dt,on){
      if(!free||w.distracted||!(phase==='NAMES'||phase==='ARRIVAL'))return;
      whistle=on?whistle+dt:0;
      if(whistle<.3||!HH.whistle16)return;
      noise.x=P.x;noise.z=P.z;listen=3.6;
      HH.whistle16.blow(ctx.island.mix,P.x,P.y+1.5,P.z);
      w.distracted=true;
    }
    function tick(dt,leg,b,held){
      if(closed||document.hidden)return;
      trail=leg;
      if(from&&!restored){restored=true;if(Number.isFinite(from.yaw))P.yaw=from.yaw}
      const y=!!b?.[3]||held.has('KeyE')||show.touchY,rt=!!b?.[7]||held.has('KeyF')||show.touchRT;
      pressY||=y&&!prevY;pressRT||=rt&&!prevRT;prevY=y;prevRT=rt;show.touchY=false;
      distract(dt,!!b?.[15]||held.has('KeyH'));
      acc+=dt;
      while(acc>=1/30&&!closed&&phase!=='FAILED'){
        acc-=1/30;stepScene(1/30,pressY,rt,pressRT);pressY=pressRT=false;
      }
      if(closed)return;
      leg.wood=busy();leg.freeze=grab||phase==='CONFRONT';
      if(phase==='FAILED')return true;
      if(!leg.wood)return;
      const foot=Math.floor((phase==='AMBIENT'?home:phase==='ESCORT'||phase==='FOLLOWING'?distance:approach)*1.45);
      if(foot!==step&&step>=0)show.foot(phase==='AMBIENT'?hesa:guard);
      step=foot;
      show.tick(dt,line,elapsed,duration,phase);
    }
    let pressY=false,pressRT=false,restored=false;
    if(old==='AMBIENT'){phase=old;home=wet;face(hesa,P)}
    else if(old==='ACTIVE'){phase=old;cue(6)}
    else if(old==='ESCORT'||old==='FOLLOWING'||old==='DISCOVERED'||old==='SPOTTED'){
      distance=w.escortDistance||0;phase=old;moveParty(distance,0);
      if(old==='FOLLOWING')show.follow();
      if(free&&old==='DISCOVERED')cue(60);
      if(free&&old==='SPOTTED')cue(56);
    }else if(old==='FLEE'){phase=old;cue(free?54:36)}
    else if(old!=='DORMANT'){phase=w.encounterState='NAMES';approach=Math.min(last,14);cue(free?29:26)}
    const start=(id==='spring'?L?.gate:L?.dara)||P;
    const bearing=Math.atan2(hand.x-start.x,hand.z-start.z);
    const dir=['south','southeast','east','northeast','north','northwest','west','southwest'][(Math.round(bearing*4/Math.PI)+8)%8];
    const hint='My dragon tree is to the '+dir+'. I still have time.';
    function draw(h){if(!closed&&dist(P,hesa)<40)show.draw(h,phase,line,age,elapsed,duration,grab,attack)}
    function trace(){return {version:w.version,phase,line,age,elapsed,approach,distance,canSee,watched,blocked,grab,hesa:[hesa.x,hesa.y,hesa.z],guard:[guard.x,guard.y,guard.z],voice:show.voice,shot:show.shot,score:show.score}}
    return {from,busy,tick,draw,close,trace,retry,skip,hint};
  }
  return {script:heldScript,freedScript,seconds,cast,path,locate,start,trace:()=>active?.trace(),cancel:()=>active?.close(),get quiet(){return !!active?.busy()}};

})();

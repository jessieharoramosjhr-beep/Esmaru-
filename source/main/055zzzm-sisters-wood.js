// The Sisters, Day 2. Canon, director cues and handoff in docs/THE-SISTERS.md.
HH.sistersWood=(()=>{
  // cue, speaker, spoken Castilian (null until Keilan approval), gloss, delivery.
  const script=[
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
  function cast(){
    const pair={};
    for(const e of HH.two1125.find()){
      const dna=e.v.dna,id=society72().enslaved[dna.uid]?.two1125;
      if(e.dead||!id)continue;
      // Preserve face, skin, body, saved inventory and the Founder timeline.
      const older=id==='hesa',out={...dna.out};
      out.everyday={...out.everyday,top:'chemise',topC:1,sleeves:'long',bottom:'skirt',botC:older?6:3,
        head:'none',belt:true,shoes:'boots',shoeC:2,apron:older,accC:older?11:2,cloak:false};
      pair[id]={e,who:older?'Hesa':'Tavi',age:older?24:21,dna:{...dna,_v:(dna._v||0)+702,
        islandBorn115:false,wear120:null,hair:{...dna.hair,style:older?'bun':'curly',col:older?0:1},out}};
    }
    return pair.hesa&&pair.tavi?pair:null;
  }
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function path(a,b){
    if(!a||!b)return null;
    const goal=IDX(b.x|0,b.y|0,b.z|0);
    const ids=findPath(a.x|0,a.y|0,a.z|0,i=>i===goal,b.x|0,b.y|0,b.z|0,36000,.92);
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
          if(y<=SEA||!waterAt(u+.5,y+.1,v+.5))continue;
          const q=dry(u+1,v)||dry(u-1,v)||dry(u,v+1)||dry(u,v-1);
          if(q&&Math.abs(q.y-y)<2)banks.push(q);
        }
        banks.sort((a,b)=>dist(a,hand)-dist(b,hand));
        const source=banks.find(q=>path(q,hand));
        const watch=stations.find(q=>path(hand,q));
        if(source&&watch)return {tree:{x:t.x,y:t.y,z:t.z},seat,hand,source,landing,watch};
      }
    }
    return null;
  }
  return {script,cast,path,locate};
})();

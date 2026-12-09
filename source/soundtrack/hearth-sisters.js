/* Two Voices, 1.12.10. Original fictional music, not recovered Canary repertoire.
   The five-note childhood cell stays small; the adult memory around it grows.
   All voices are modeled instruments. No child, survivor or archival samples. */
(function (root) {
  'use strict';
  const H=root.HearthScore,C=root.HearthCultures;if(!H||!C)return;
  const revision='1.12.10',bars=48;
  const call=[[[0,62,.42],[.5,64,.42],[1,62,.78],[2,65,.68]],[[0,64,.42],[.5,62,.9],[2,62,.58]],[[0,62,.42],[.5,64,.42],[1,67,.78],[2,65,.68]],[[0,64,.72],[1,62,1.2]]];
  const answer=[[[0,65,.42],[.5,67,.42],[1,65,.78],[2,64,.68]],[[0,64,.42],[.5,62,.9],[2,62,.58]],[[0,67,.42],[.5,69,.42],[1,67,.78],[2,64,.68]],[[0,64,.72],[1,62,1.2]]];
  const reachingCall=[[[0,65,.9],[1.2,67,1.5]],[[0,65,.85],[1,64,1.5]],[[0,62,.9],[1,65,.7],[2,64,.6]],[[0,64,.8],[1.1,62,1.65]]];
  const reachingAnswer=[[[.5,69,.9],[1.6,67,1.1]],[[0,65,.8],[1.2,64,1.5]],[[0,67,.8],[1,65,.8],[2.1,64,.6]],[[0,64,.7],[1.2,62,1.6]]];
  const titles={sistersHesa:'Hesa · A Name in the Book',sistersTavi:'Tavi · The Note She Kept',sistersWithheld:'Behind the Kitchen Door',sistersDuet:'The Other Half',sistersHome:'Two Bowls, Two Voices',sistersHearth:'A Table of Their Own',sistersRoad:'The Tune We Choose'};
  const descriptions={
    sistersHesa:'Hesa remembers the little island call. Breath, a low bowed answer and measured lute give way to a voice left on its own.',
    sistersTavi:'A wooden answer skips ahead, loses its last note, and tries again. The childhood tune stays small; the silence around it grows.',
    sistersWithheld:'The island call is interrupted by four rigid lute strokes against its three beats. Its unanswered ending is held open.',
    sistersDuet:'Two remembered halves approach, part, and finally overlap. Their childhood tune becomes a conversation between grown sisters.',
    sistersHome:'A wide, quiet arrival rather than a victory march. Two voices complete the tune; an old cadence briefly returns, then makes room.',
    sistersHearth:'Close wooden notes, warm breath and an empty place for listening. At their own table, even the smallest tune can take its time.',
    sistersRoad:'A light three-beat walking figure grows under the childhood song. The sisters choose what to keep of the lute they learned in captivity.'
  };
  const tempos={sistersHesa:72,sistersTavi:78,sistersWithheld:68,sistersDuet:76,sistersHome:76,sistersHearth:70,sistersRoad:84};
  const pressure={sistersWithheld:.034,sistersHesa:.022,sistersTavi:.017,sistersDuet:.012,sistersHome:.006,sistersHearth:0,sistersRoad:0};
  const frames=[{bass:50,fifth:57},{bass:48,fifth:55},{bass:55,fifth:62},{bass:50,fifth:57}];
  const forms={sistersHesa:['A name remembered','The learned measure','An empty answer','Speaking again','The whole name','One voice remains'],sistersTavi:['A small answer','Too soon','The missing ending','Trying again','A brighter register','Still unfinished'],sistersWithheld:['Behind the door','The imposed measure','Waiting','A little remembered','The measure returns','An ending withheld'],sistersDuet:['Calling across','Answering','Apart','Reaching','The other half','Together, quietly'],sistersHome:['Two bowls','Recognition','Memory at the table','Room for both','Arrival','Their own ending'],sistersHearth:['A quiet table','Small work','A remembered cadence','Listening','A place for both','The fire settles'],sistersRoad:['First steps','A remembered verse','Looking back','A chosen pulse','Walking together','Another morning']};
  // Album performances breathe at phrase ends. Live fallback retains a stable
  // bar clock; notes share the exact composition and articulation in both.
  function beatSeconds(id,index){
    const b=(index%bars+bars)%bars,j=b%8;
    const stretch=b>=44?[1.02,1.06,1.12,1.2][b-44]:j===7?1.075:j===6?1.025:1;
    return 60/tempos[id]*stretch;
  }
  for(const[id,title]of Object.entries(titles))H.scenes[id]=C.scenes[id]={title,tempo:tempos[id],beats:3,bars,meter:'3/4',barSeconds:180/tempos[id],level:.8,colour:4400,roomSend:.12,collection:'sisters',description:descriptions[id],arrangementRevision:revision,
    harmonicPlan:{root:62,scale:[0,2,3,5,7],childRange:[62,69],imposedCadence:61},form:forms[id],
    performanceNotes:'Six eight-bar chapters, with a return and coda. Five-note fictional Keilan childhood tune; four lute attacks across three beats and C-sharp mark an imposed learned part. This is narrative composition, not a historical transcription.'};
  const previous=C.compose;
  C.compose=function(id,index,intensity=.5){
    if(!titles[id])return previous.apply(this,arguments);
    const bar=(index%bars+bars)%bars,j=bar%4,part=Math.floor(bar/8),secondsPerBeat=60/tempos[id],notes=[];
    const captive=id==='sistersWithheld',duet=['sistersDuet','sistersHome','sistersHearth','sistersRoad'].includes(id),home=['sistersHome','sistersHearth','sistersRoad'].includes(id),road=id==='sistersRoad',hearth=id==='sistersHearth';
    const curves={sistersHesa:[.78,.93,.64,.88,1.04,.67],sistersTavi:[.8,.95,.58,.86,1,.65],sistersWithheld:[.76,.9,.56,.74,.88,.53],sistersDuet:[.72,.86,.58,.94,1.1,.7],sistersHome:[.74,.91,.6,.94,1.13,.7],sistersHearth:[.62,.71,.52,.69,.81,.5],sistersRoad:[.78,.91,.62,.95,1.08,.74]};
    const arc=curves[id][part],frame=frames[Math.floor((bar%8)/2)],last=bar===47;
    function add(kind,midi,beat,length,volume,pan,role,tradition){
      if(beat<0||beat>=3)return;
      const len=Math.max(.06,Math.min(length,3-beat-.07));
      notes.push({kind,midi,beat,length:len,volume:volume*arc*(.96+.04*Math.sin(bar+beat)),pan,role,tradition,secondsPerBeat,
        offset:tradition==='castilian-imposed'?0:Math.sin(index*2.1+midi+beat)*.012,
        rawSound:true,cleanSound:true,produced:true,sistersVoice:true,variant:bar%3,
        expression:part===4?1:part===2?.45:.7,releaseSeconds:kind==='bow'?.22:kind==='breath'?.15:.1,gateBeats:len});
    }
    let hasCall=id==='sistersHesa'||duet||captive,hasAnswer=id==='sistersTavi'||duet;
    if(duet&&part===0){hasCall=bar%2===0;hasAnswer=!hasCall;}
    if(duet&&part===2){hasCall=bar%4===0;hasAnswer=bar%4===2;}
    if(duet&&part===3){hasCall=bar%4<3;hasAnswer=bar%4>0;}
    if(duet&&part===5){hasCall=bar%4<2;hasAnswer=!hasCall;}
    if(captive&&j===3)hasCall=false;
    if((id==='sistersHesa'||id==='sistersTavi')&&part===2&&bar%2===1)hasCall=hasAnswer=false;
    if(hearth&&bar%8===6)hasCall=hasAnswer=false;
    if(last)hasCall=hasAnswer=false;
    const callPhrase=part===3&&!captive?reachingCall[j]:call[j],answerPhrase=part===3?reachingAnswer[j]:answer[j];
    if(hasCall)for(const[beat,midi,len]of callPhrase){
      if(captive&&j===2&&beat>=2)continue;
      if(part===2&&beat===.5)continue;
      const sustain=part===2?1.18:part===4?1.06:1;
      add('breath',midi,beat,len*sustain,.069,-.16,'hesa-call','keilan-child');
    }
    if(hasAnswer)for(const[at,midi,len]of answerPhrase){
      if(id==='sistersTavi'&&j===3&&at>=1)continue;
      if(part===2&&at===.5)continue;
      add('bamboo',midi,at+(hasCall?.1:0),len,.088,.17,'tavi-answer','keilan-child');
    }
    const imposed=pressure[id]*(part===2?.72:part===4?1.08:1);
    if(imposed>0&&(captive||part===1||part===4&&j===3||part===0&&j===3)){
      const pitches=j===3?[45,52,61,57]:[50,57,53,57];
      [0,.75,1.5,2.25].forEach((beat,i)=>add('lute',pitches[i],beat,.38,imposed,-.05,j===3?'castilian-cadence':'castilian-pressure','castilian-imposed'));
    }
    // Adult recollection around the nursery cell, never a substitute for it.
    if(!captive&&part>0&&part<5&&bar%2===0){
      const line=[57,55,60,57,62,60,57,55];
      add('bow',line[(bar/2|0)%8],0,2.7,hearth?.017:.027,-.25,'remembering','keilan-support');
      if(part===4&&home)add('bow',frame.bass,0,2.75,.021,.21,'ground','keilan-support');
    }
    if(!captive&&bar%2===0&&(!hearth||bar%4===0)){
      add('lute',frame.bass,0,1.6,part===2?.012:.024,-.08,'hearth','keilan-support');
      if(part===3||part===4)add('lute',frame.fifth,1.55,.9,.014,.1,'open-fifth','keilan-support');
    }
    if(home){
      if(part!==0&&part!==2&&part!==5&&bar%4!==3)add('bamboo',50,2,.2,.012,0,'wood-step','keilan-support');
      if((hearth&&bar===15)||(!hearth&&j===3&&(part===1||part===2))){
        add('lute',61,1.75,.2,.011,-.03,'castilian-memory','castilian-remembered');
        add('lute',62,2.25,.4,.015,-.03,'chosen-ending','castilian-reshaped');
      }
      if(road&&(part===3||part===4)&&j!==3)for(const beat of[0,1,2])add('lute',beat===1?frame.fifth:frame.bass,beat,.4,.019,0,'chosen-step','castilian-reshaped');
    }
    if(last&&!captive){
      if(id==='sistersTavi')add('bamboo',64,0,.9,.057,.17,'unfinished','keilan-child');
      else{
        add('breath',62,0,1.7,.059,-.12,home?'home-note':'hesa-call','keilan-child');
        if(duet)add('bamboo',62,.18,1.5,.06,.14,'tavi-answer','keilan-child');
        add('lute',50,0,1.8,.026,0,'ground','keilan-support');
      }
    }
    for(const role of['hesa-call','tavi-answer','wood-step','chosen-step']){
      const voice=notes.filter(n=>n.role===role).sort((a,b)=>a.beat-b.beat);
      for(let i=0;i<voice.length;i++){const n=voice[i],limit=(voice[i+1]?.beat??3)-n.beat-.07;n.length=Math.max(.06,Math.min(n.length,limit));n.gateBeats=n.length;}
    }
    return notes;
  };
  const select=H.select;
  H.select=function(s){const ordinary=select.apply(this,arguments);return s.running&&s.dialogue&&!s.dead&&!s.raid&&!s.fight&&!s.danger&&!s.night106&&!s.search&&!s.lowHealth&&titles[s.sistersScene]?s.sistersScene:ordinary;};
  root.HearthSistersMusic={titles,descriptions,call,answer,tempos,frames,pressure,forms,bars,beatSeconds,revision};
})(globalThis);

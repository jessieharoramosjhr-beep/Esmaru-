/* A remembered Keilan children's tune under imposed Castilian schooling, revision 1.12.8.
   Fictional composition: the game's Keilan 3/4 and D-modal palette, not recovered historical repertoire.
   Adult modeled breath/wood voices carry a small childhood melody; no child recordings are used. */
(function (root) {
  'use strict';
  const H=root.HearthScore,C=root.HearthCultures;if(!H||!C)return;
  // Five notes, repeated short-short-long cells, a little question and a small way home.
  const call=[[[0,62,.42],[.5,64,.42],[1,62,.78],[2,65,.68]],[[0,64,.42],[.5,62,.9],[2,62,.58]],[[0,62,.42],[.5,64,.42],[1,67,.78],[2,65,.68]],[[0,64,.72],[1,62,1.2]]];
  const answer=[[[0,65,.42],[.5,67,.42],[1,65,.78],[2,64,.68]],[[0,64,.42],[.5,62,.9],[2,62,.58]],[[0,67,.42],[.5,69,.42],[1,67,.78],[2,64,.68]],[[0,64,.72],[1,62,1.2]]];
  const titles={sistersHesa:'Hesa · A Name in the Book',sistersTavi:'Tavi · The Note She Kept',sistersWithheld:'Behind the Kitchen Door',sistersDuet:'The Other Half',sistersHome:'Two Bowls, Two Voices',sistersHearth:'A Table of Their Own',sistersRoad:'The Tune We Choose'};
  const descriptions={
    sistersHesa:'A small Keilan childhood call, repeated patiently. A measured lute part and borrowed cadence press at the edge of Hesa’s remembered rhythm.',
    sistersTavi:'Five little notes and an answer that wants to start too early. Tavi remembers the childhood lilt even when a learned cadence tries to close it.',
    sistersWithheld:'The children’s Keilan tune is still audible, but a rigid four-against-three lute part interrupts it and forces an ending they did not choose.',
    sistersDuet:'The same small childhood tune passes between the sisters. Their three-beat lilt finds room around the Castilian cadence learned in captivity.',
    sistersHome:'They finish the Keilan answer in their own time. A trace of the borrowed cadence remains; memory has not been wiped clean.',
    sistersHearth:'A childlike Keilan melody remembered quietly at the Moss table, with soft wooden answers and a brief echo of their Castilian years.',
    sistersRoad:'The sisters choose a new verse of their small island tune, bending the learned lute accompaniment to their own three-beat lilt.'
  };
  const tempos={sistersHesa:72,sistersTavi:78,sistersWithheld:68,sistersDuet:76,sistersHome:76,sistersHearth:70,sistersRoad:84};
  const pressure={sistersWithheld:.032,sistersHesa:.019,sistersTavi:.014,sistersDuet:.012,sistersHome:.006,sistersHearth:0,sistersRoad:0};
  const frames=[{bass:50,fifth:57},{bass:50,fifth:57},{bass:55,fifth:62},{bass:50,fifth:57}];
  for(const[id,title]of Object.entries(titles))H.scenes[id]=C.scenes[id]={title,tempo:tempos[id],beats:3,bars:32,meter:'3/4',barSeconds:180/tempos[id],level:.8,colour:2900,roomSend:.16,collection:'sisters',description:descriptions[id],arrangementRevision:'1.12.8',
    harmonicPlan:{root:62,scale:[0,2,3,5,7],childRange:[62,69],imposedCadence:61},
    performanceNotes:'One five-note Keilan nursery-like tune. The captivity arrangement imposes four even lute attacks across its three beats, with a raised leading-tone cadence. Later arrangements remember or reshape it. This is narrative composition, not a claim about an authentic historical musical system.'};
  const previous=C.compose;
  C.compose=function(id,index,intensity=.5){
    if(!titles[id])return previous.apply(this,arguments);
    const bar=(index%32+32)%32,j=bar%4,part=Math.floor(bar/8),secondsPerBeat=60/tempos[id],notes=[];
    const captive=id==='sistersWithheld',duet=['sistersDuet','sistersHome','sistersHearth','sistersRoad'].includes(id),home=['sistersHome','sistersHearth','sistersRoad'].includes(id),road=id==='sistersRoad',hearth=id==='sistersHearth';
    const arc=[.78,.94,.74,1][part]*(hearth?.78:1),frame=frames[Math.floor((bar%8)/2)];
    function add(kind,midi,beat,length,volume,pan,role,tradition){
      if(beat<0||beat>=3)return;
      const len=Math.max(.06,Math.min(length,3-beat-.07));
      notes.push({kind,midi,beat,length:len,volume:volume*arc*(.97+.03*Math.sin(bar+beat)),pan,role,tradition,secondsPerBeat,
        // The remembered melody breathes; the imposed part is deliberately metronomic.
        offset:tradition==='castilian-imposed'?0:Math.sin(index*2.1+midi+beat)*.009,
        rawSound:true,cleanSound:true,produced:true,variant:bar%3,releaseSeconds:kind==='breath'?.12:.07,gateBeats:len});
    }
    let hasCall=id==='sistersHesa'||duet||captive,hasAnswer=id==='sistersTavi'||duet;
    if(duet&&part===0){hasCall=bar%2===0;hasAnswer=!hasCall;}
    if(duet&&part===2){hasCall=bar%4<2;hasAnswer=!hasCall;}
    if(captive&&j===3)hasCall=false; // the imposed cadence fills the space where their own ending belonged
    if(hasCall)for(const[beat,midi,len]of call[j]){
      if(captive&&j===2&&beat>=2)continue;
      add('breath',midi,beat,len,.041,-.16,'hesa-call','keilan-child');
    }
    if(hasAnswer)for(const[at,midi,len]of answer[j]){
      if(id==='sistersTavi'&&j===3&&at>=1)continue;
      const beat=at+(duet&&hasCall?.12:0);
      add('bamboo',midi,beat,len,.047,.16,'tavi-answer','keilan-child');
    }
    // Castilian pressure is an imposed learned part, not an equally chosen cultural duet.
    const imposed=pressure[id]*(part===2?1.1:1);
    if(imposed>0&&(captive||part===1||j===3)){
      const pitches=j===3?[45,52,61,57]:[50,57,53,57];
      [0,.75,1.5,2.25].forEach((beat,i)=>add('lute',pitches[i],beat,.38,imposed,-.04,j===3?'castilian-cadence':'castilian-pressure','castilian-imposed'));
    }
    // At home the sisters retain the memory without being made to keep its pulse.
    if(home){
      if(bar%2===0)add('lute',frame.bass,0,1.3,.017,-.04,'hearth','keilan-support');
      if(part!==0&&bar%4!==3)add('bamboo',50,2,.2,.008,0,'wood-step','keilan-support');
      if((hearth&&bar===15)||(road&&j===3)){
        add('lute',61,1.75,.2,.01,-.03,'castilian-memory','castilian-remembered');
        add('lute',62,2.25,.4,.012,-.03,'chosen-ending','castilian-reshaped');
      }
      if(road&&part===3&&j!==3)for(const beat of[0,1,2])add('lute',beat===1?frame.fifth:frame.bass,beat,.35,.011,0,'chosen-step','castilian-reshaped');
    }
    // A very plain ending, with space to begin the childhood game again.
    if(home&&bar===31)add('breath',62,2.5,.34,.025,0,'home-note','keilan-child');
    for(const role of['hesa-call','tavi-answer','wood-step','chosen-step']){
      const voice=notes.filter(n=>n.role===role).sort((a,b)=>a.beat-b.beat);
      for(let i=0;i<voice.length;i++){const n=voice[i],limit=(voice[i+1]?.beat??3)-n.beat-.07;n.length=Math.max(.06,Math.min(n.length,limit));n.gateBeats=n.length;}
    }
    return notes;
  };
  const select=H.select;
  H.select=function(s){const ordinary=select.apply(this,arguments);return s.running&&s.dialogue&&!s.dead&&!s.raid&&!s.fight&&!s.danger&&!s.night106&&!s.search&&!s.lowHealth&&titles[s.sistersScene]?s.sistersScene:ordinary;};
  root.HearthSistersMusic={titles,call,answer,tempo:76,tempos,frames,pressure,revision:'1.12.8'};
})(globalThis);

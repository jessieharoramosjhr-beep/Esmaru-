/* Original character score, revision 1.12.7. See docs/research/captivity-and-survival.md.
   Modeled lute, breath and restrained percussion; fictional music, not a recovered island repertoire. */
(function (root) {
  'use strict';
  const H=root.HearthScore,C=root.HearthCultures;if(!H||!C)return;
  const call=[[[0,62,1],[1.5,69,.8],[3,65,.65]],[[0,64,1.3],[2,62,1.4]],[[0,62,1],[1.5,67,.8],[3,69,.65]],[[0,65,1.2],[2,62,1.2]]];
  const answer=[[[.5,74,1],[2,77,1.2]],[[.5,76,1],[2,74,1.3]],[[.5,77,1],[2,81,1.2]],[[.5,79,1],[2,76,1]]];
  const titles={sistersHesa:'Hesa · A Name in the Book',sistersTavi:'Tavi · The Note She Kept',sistersWithheld:'Behind the Kitchen Door',sistersDuet:'The Other Half',sistersHome:'Two Bowls, Two Voices',sistersHearth:'A Table of Their Own',sistersRoad:'The Tune We Choose'};
  const descriptions={
    sistersHesa:'A low lute phrase grows from solitary notes into a deliberate hand. Hesa learns to recognise her name and keeps her own account.',
    sistersTavi:'An airy answering phrase rises into open space. Tavi keeps her unfinished ending, then chooses where a new one might go.',
    sistersWithheld:'An interrupted call, changing register and long answering silences. Captivity does not turn their melody into a march.',
    sistersDuet:'Call and answer first take turns, then form a quiet counterpoint. Neither part has to disappear for the other to be heard.',
    sistersHome:'Their familiar phrases return through a darker middle passage; the final answer finds its home note.',
    sistersHearth:'A sparse, close arrangement around the Moss table. Open fifths leave room for ordinary conversation.',
    sistersRoad:'A newly made tune for their chosen audience, with a light hand pulse and a lifted return. The childhood song stays with the family.'
  };
  const tempos={sistersHesa:64,sistersTavi:70,sistersWithheld:58,sistersDuet:68,sistersHome:68,sistersHearth:62,sistersRoad:80};
  const frames=[{bass:50,fifth:57},{bass:46,fifth:53},{bass:53,fifth:60},{bass:48,fifth:55}];
  for(const[id,title]of Object.entries(titles)){
    H.scenes[id]=C.scenes[id]={title,tempo:tempos[id],beats:4,bars:32,meter:'4/4',barSeconds:240/tempos[id],level:.8,colour:id==='sistersWithheld'?2100:2900,roomSend:.18,collection:'sisters',description:descriptions[id],arrangementRevision:'1.12.7',
      performanceNotes:'Four eight-bar passages: opening, conversation, inward bridge, changed return. Independent foreground lines, restrained support, deterministic touch variation.'};
  }
  const previous=C.compose;
  C.compose=function(id,index,intensity=.5){
    if(!titles[id])return previous.apply(this,arguments);
    const bar=(index%32+32)%32,j=bar%4,part=Math.floor(bar/8),beatSeconds=60/tempos[id],notes=[];
    const captive=id==='sistersWithheld',duet=['sistersDuet','sistersHome','sistersHearth','sistersRoad'].includes(id),home=['sistersHome','sistersHearth','sistersRoad'].includes(id),road=id==='sistersRoad',hearth=id==='sistersHearth';
    const arc=[.68,.94,.62,1][part]*(hearth?.78:1),frame=frames[Math.floor((bar%8)/2)],human=n=>Math.sin(index*3.17+n*1.73)*.009;
    function add(kind,midi,beat,length,volume,pan,role){
      if(beat<0||beat>=4)return;
      notes.push({kind,midi,beat,length:Math.min(length,4-beat-.08),volume:volume*arc*(.96+.04*Math.cos(bar+beat)),pan,role,secondsPerBeat:beatSeconds,
        offset:human(midi+beat),rawSound:true,cleanSound:true,produced:true,variant:(bar+Math.floor(beat))%3,releaseSeconds:kind==='breath'?.14:.09,gateBeats:Math.min(length,4-beat-.08)});
    }
    let hasCall=id==='sistersHesa'||duet||captive,hasAnswer=id==='sistersTavi'||duet;
    if(captive&&bar%4===3)hasCall=false;
    if(duet&&part===0){hasCall=bar%2===0;hasAnswer=bar%2===1;}
    // Both voices meet in the developed section; each still gets an unaccompanied sentence in the bridge.
    if(duet&&part===2){hasCall=bar%4<2;hasAnswer=!hasCall;}
    if(id==='sistersTavi'&&j===3)hasAnswer=false;
    if(hasCall)for(const[beat,pitch,length]of call[j]){
      if(captive&&(beat>1.5||bar%2&&beat>0))continue;
      const shift=part===2?-12:road&&part===3?12:0;
      add('lute',pitch+shift,beat,length,.085,captive?-.08:-.18,'hesa-call');
    }
    if(hasAnswer)for(const[beat,pitch,length]of answer[j]){
      const cadence=home&&j===3&&beat===2;
      const shift=part===2?-12:0;
      add('breath',(cadence?74:pitch)+shift,beat,length,.037,.18,'tavi-answer');
    }
    // A small picking part follows the harmonic frame; no pad or percussion under the captivity arrangement.
    if(!captive){
      if(bar%2===0)add('lute',frame.bass,0,1.65,.027,-.04,'hearth');
      if(part!==0&&!hearth){add('lute',frame.fifth,1,.55,.012,-.12,'inner-voice');if(bar%4!==3)add('lute',frame.bass+12,3.5,.3,.009,.1,'inner-voice');}
      if((road||id==='sistersHome')&&part===3&&bar!==31){add('drum',43,0,.18,road?.013:.007,0,'pulse');if(road)add('drum',50,2.5,.13,.007,.08,'pulse');}
    }
    // Voices breathe before the loop returns; gate every part at its next attack.
    for(const role of['hesa-call','tavi-answer','inner-voice']){
      const voice=notes.filter(n=>n.role===role).sort((a,b)=>a.beat-b.beat);
      for(let i=0;i<voice.length;i++){const n=voice[i],limit=(voice[i+1]?.beat??4)-n.beat-.09;n.length=Math.max(.08,Math.min(n.length,limit));n.gateBeats=n.length;}
    }
    return notes;
  };
  const select=H.select;
  H.select=function(s){const ordinary=select.apply(this,arguments);
    return s.running&&s.dialogue&&!s.dead&&!s.raid&&!s.fight&&!s.danger&&!s.night106&&!s.search&&!s.lowHealth&&titles[s.sistersScene]?s.sistersScene:ordinary;};
  root.HearthSistersMusic={titles,call,answer,tempo:68,tempos,frames,revision:'1.12.7'};
})(globalThis);

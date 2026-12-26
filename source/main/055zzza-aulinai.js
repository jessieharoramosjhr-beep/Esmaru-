// A second, walkable strand. Store the location on shore18, never on the quest tracker.
HH.firstStrand=(()=>{
  function choose(landing,wet){
    const candidates=[];
    for(let dz=-94;dz<=94;dz+=2)for(let dx=-94;dx<=94;dx+=2){
      const dist=Math.hypot(dx,dz),x=Math.floor(landing.x)+dx,z=Math.floor(landing.z)+dz;
      if(dist<21||dist>94||x<6||z<6||x>=SX-6||z>=SZ-6)continue;
      const y=groundY(x,z)+1;
      if(y<=SEA+1||y>SEA+4||!standOK(x,y,z)||canPlaceProp(PROP_TYPES.body,x,y,z,0)!==null)continue;
      if(![5,-5,5*SX,-5*SX].some(o=>wet[x+z*SX+o]))continue;
      candidates.push({x,y,z,score:Math.abs(dist-32)+3*(y-SEA)});
    }
    candidates.sort((a,b)=>a.score-b.score);
    // Like cinema117's bay search, reject river mouths. Check room for the hull on both sides.
    for(const q of candidates){
      const {x,z}=q;
      let best=-1;
      for(let i=0;i<24;i++){
        const a=i*Math.PI/12,dx=Math.sin(a),dz=Math.cos(a);
        const open=(r,w)=>{
          const u=Math.floor(x+.5+dx*r-dz*w),v=Math.floor(z+.5+dz*r+dx*w);
          return u<1||v<1||u>=SX-1||v>=SZ-1||wet[u+v*SX];
        };
        let r=5;
        while(r<55&&open(r,0))r+=2;
        const width=Number(open(25,-10))+Number(open(25,10))+Number(open(12,-3))+Number(open(12,3));
        const score=r+width*14+(r>=37&&width===4?100:0);
        if(score>best){best=score;q.sea=[dx,dz]}
      }
      q.score-=best*2;
    }
    candidates.sort((a,b)=>a.score-b.score);
    let fallback=null;
    for(const {x,y,z,sea} of candidates.slice(0,40)){
      const path=findPath(Math.floor(landing.x),Math.floor(landing.y),Math.floor(landing.z),nearGoal(x,z,y,2),x,y,z,12000);
      if(!path?.length)continue;
      fallback||={x,y,z,sea,found:false};
      if(lawLOS(x+.5,y+1.6,z+.5,x+.5+sea[0]*7,SEA+2,z+.5+sea[1]*7))return {x,y,z,sea,found:false};
    }
    return fallback;
  }
  function check(shore){
    const site=shore.aulinai;
    if(!site||site.found||!shore.on)return;
    const {x,y,z}=site;
    if(Math.hypot(P.x-x-.5,P.z-z-.5)>12||Math.abs(P.y-y)>6)return;
    // Keep her out of settlement notices and funeral jobs until the player returns.
    if(!site.placed){
      const dna=site.dna||randomDNA('f',{skin:.12});
      Object.assign(dna,{fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.72,.668,.604],storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19}); /* one of the Pale, as in her nights (055zzzb), in her own body and dress for whoever finds her (055zzz7b) */
      site.dna=dna;
      const body=addProp('body',x,y,z,0,{victim:'Aulinai',bodyAge63:19,bodyDNA63:dna,dayDied:shore.firstArrival,
        bornDay:shore.firstArrival,murdered:true,unseen:false,byPlayer:false,found:false});
      if(!body)return;
      site.placed=true;
    }
    const p=props.find(q=>q.tid==='body'&&q.victim==='Aulinai');
    if(!p||Math.hypot(P.x-p.cx,P.z-p.cz)>2.6||!lawLOS(P.x,P.y+1.4,P.z,p.cx,p.y+.35,p.cz))return;
    site.found=true;p.found=true;
    const decay=dayCount-shore.firstArrival>=2?'The tide has washed the flies away. They keep coming back.':'The tide has filled the heel marks around her.';
    const trace=shore.lisuna?.offered?' Under her curled fingers, a crust of bread.':'';
    toast('firstStrand',decay+' Two knots of ochre cord around her wrist. One loop has almost worked loose.'+trace,8500);
    campaignEvent70('firstStrand','At the tide line, a young woman lay among the boot prints. Two knots of ochre cord.');
  }
  let elapsed=0;
  HH.on('tick:after',dt=>{
    if(!running||paused||inMenu||(elapsed+=dt)<.25)return;
    elapsed=0;HH.shore18.checkStrand();
  },{id:'lisuna/first-strand',owner:'codex',order:180295});
  return {choose,check};
})();

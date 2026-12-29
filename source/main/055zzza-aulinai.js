// A second, walkable strand. Store the location on shore18, never on the quest tracker.
// Jessie, 28 Dec 2026, about running after her: "make sure that aulinai always runs to a more flat area of the shores it keeps
// taking me to the cliffs". The place was chosen for its distance from the canoe and its open sea, and nobody asked about the
// ground: on most islands it lay under a hillside, and the way there went along the edge of a drop. Now the flat of the shore
// counts for more than the distance (rough), and she goes round whatever drops four blocks or more (way, used by 055zzzb too).
// Test: tests/flat-shore.cjs, many islands without a browser.
HH.firstStrand=(()=>{
  const CLIFF=4,land=(x,z)=>Math.max(SEA,groundY(x,z));   // the sea is flat, however deep it is
  // How near a drop or a wall of CLIFF blocks stands to each column: 2 within two steps, 1 within four, 0 further off.
  function edges(){
    const e=new Uint8Array(SX*SZ),h=new Uint8Array(SX*SZ);
    for(let z=0,i=0;z<SZ;z++)for(let x=0;x<SX;x++,i++)h[i]=land(x,z);
    for(let z=5;z<SZ-5;z++)for(let x=5;x<SX-5;x++){
      const i=x+z*SX,g=h[i];
      for(const r of [2,4])if(Math.abs(g-h[i+r])>=CLIFF||Math.abs(g-h[i-r])>=CLIFF||Math.abs(g-h[i+r*SX])>=CLIFF||Math.abs(g-h[i-r*SX])>=CLIFF){e[i]=r===2?2:1;break}
    }
    return e;
  }
  const home=landing=>{let m=null;try{m=LISUNA_HOME.mother()||LISUNA_HOME.entity()}catch(_){}return m||landing.route?.at(-1)||landing};
  // Her way from the house to the strand, round the cliffs if there is a way round them: four steps clear of every edge, or
  // two, or as the ground allows. The houses stand on their own small terraces, so it doesn't count near home. Cell numbers,
  // as findPath gives them. waySteps is the same, ms thousandths of a second at a time, for whoever has pictures to draw in between (055zzzb).
  function way(from,site,e=edges()){const g=waySteps(from,site,e,Infinity);for(;;){const q=g.next();if(q.done)return q.value}}
  function* search(ms,...ask){const pause={until:0,kept:null};for(;;){pause.until=performance.now()+ms;const path=findPath(...ask,pause);if(path!==pause)return path;yield}}
  function* waySteps(from,site,e,ms=2){
    const x=Math.floor(site.x),y=Math.floor(site.y),z=Math.floor(site.z),at=[Math.floor(from.x),Math.floor(from.y),Math.floor(from.z)],goal=nearGoal(x,z,y,2);
    for(const least of [1,2]){
      const path=yield* search(ms,...at,goal,x,y,z,30000,0,{has:i=>e[i]>=least&&Math.hypot(i%SX-from.x,Math.floor(i/SX)-from.z)>16});
      if(path?.length)return path;
    }
    return yield* search(ms,...at,goal,x,y,z,30000,0,null);
  }
  // How flat it is round a place: 0 is a beach as far as you see it. Every cliff column costs, and so does high ground behind it.
  function rough(x,z,e){
    let n=0,c=0,hi=0,low=0;
    for(let dz=-14;dz<=14;dz+=2)for(let dx=-14;dx<=14;dx+=2){
      const u=x+dx,v=z+dz;if(dx*dx+dz*dz>196||u<3||v<3||u>=SX-3||v>=SZ-3)continue;
      const g=groundY(u,v);if(g<SEA)continue;
      n++;if(e[u+v*SX]>1)c++;hi=Math.max(hi,g-SEA);if(g<=SEA+4)low++;
    }
    return n?420*c/n+9*Math.max(0,hi-6)+110*(1-low/n):999;
  }
  // Which columns can be walked to from the houses keeping `least` clear of the edges (one block up, three down, as findPath).
  function reach(landing,e,least){
    const yes=new Uint8Array(SX*SZ),q=[],s=landing.route?.at(-1)||landing;
    const add=(x,z,from)=>{
      const i=x+z*SX;if(x<2||z<2||x>=SX-2||z>=SZ-2||yes[i])return;
      const y=groundY(x,z)+1;
      if(from!==null&&(y>from+1||y<from-3||e[i]>=least&&Math.hypot(x-s.x,z-s.z)>16)||!standOK(x,y,z))return;
      yes[i]=1;q.push(i);
    };
    for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)add(Math.floor(s.x)+dx,Math.floor(s.z)+dz,null);
    for(let k=0;k<q.length;k++){const i=q[k],x=i%SX,z=(i/SX)|0,y=groundY(x,z)+1;add(x+1,z,y);add(x-1,z,y);add(x,z+1,y);add(x,z-1,y)}
    return yes;
  }
  // The last stretch, where Lisuna runs after her: how much of it goes right along a cliff.
  const RUN=58,along=(path,e,near=2)=>{let n=0;for(let i=Math.max(0,path.length-RUN);i<path.length;i++)if(e[path[i]%(SX*SZ)]>=near)n++;return n};
  const FAR=150;
  function choose(landing,wet){
    const t0=performance.now(),candidates=[],e=edges(),clear=reach(landing,e,1),near=reach(landing,e,2);
    for(let dz=-FAR;dz<=FAR;dz+=2)for(let dx=-FAR;dx<=FAR;dx+=2){
      const dist=Math.hypot(dx,dz),x=Math.floor(landing.x)+dx,z=Math.floor(landing.z)+dz;
      if(dist<21||dist>FAR||x<6||z<6||x>=SX-6||z>=SZ-6)continue;
      const y=groundY(x,z)+1;
      if(y<=SEA+1||y>SEA+4||!standOK(x,y,z)||canPlaceProp(PROP_TYPES.body,x,y,z,0)!==null)continue;
      if(![5,-5,5*SX,-5*SX].some(o=>wet[x+z*SX+o]))continue;
      const i=x+z*SX;
      candidates.push({x,y,z,score:Math.abs(dist-32)+Math.max(0,dist-94)+3*(y-SEA)+(clear[i]?0:near[i]?90:400)+(HH.herShore16?.away?.(x,z)||0)});
    }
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
      q.rough=rough(x,z,e);q.score+=q.rough-best*2;
    }
    candidates.sort((a,b)=>a.score-b.score);
    // The best few that can be walked to, one from each stretch of shore, and of those the one with the flattest run to it.
    let best=null,seen=0;const from=home(landing),tried=[];
    for(const {x,y,z,sea,score,rough} of candidates){
      if(best&&score>best.cost||tried.length>40||seen>5)break;   // nothing further on can be better
      if(tried.some(t=>Math.hypot(t.x-x,t.z-z)<9))continue;
      tried.push({x,z});
      const path=findPath(Math.floor(landing.x),Math.floor(landing.y),Math.floor(landing.z),nearGoal(x,z,y,2),x,y,z,30000);
      if(!path?.length)continue;
      const open=lawLOS(x+.5,y+1.6,z+.5,x+.5+sea[0]*7,SEA+2,z+.5+sea[1]*7),run=way(from,{x,y,z},e);
      const edge=run?.length?along(run,e):RUN,cost=score+edge*22+(run?.length?along(run,e,1)*4:0)+(open?0:400);seen++;
      if(!best||cost<best.cost)best={cost,rough,edge,site:{x,y,z,sea,found:false,flat:1}};
    }
    api.last=best&&{rough:Math.round(best.rough),edge:best.edge,seen,ms:Math.round(performance.now()-t0)};
    return best&&best.site;
  }
  // A story saved before this was built, on a night when Aulinai hasn't run yet: she runs to flat ground there too.
  function again(shore,wet){
    const was=shore.aulinai,leg=shore.lisuna?.leg;
    if(!was||was.flat||was.found||was.placed||!shore.lisuna?.pending||leg&&leg!=='supperReply16')return false;
    const site=choose({...shore.land,route:shore.route},wet);
    if(!site)return false;
    shore.aulinai={...site,dna:was.dna};return true;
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
  const api={choose,again,check,way,waySteps,edges,rough,along,last:null};
  return api;
})();

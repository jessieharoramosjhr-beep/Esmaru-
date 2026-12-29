/* =====================================================================================================================
   055zzzzzz5 LANDING16: every island gives a landing, so every new Story starts as Lisuna.
   Why: Jessie, 24 Dec 2026: "There's a bug that now when I start the game, it starts as Mateo again, and I don't know why
   when we literally have the whole first 3 days as Lisuna." On one new island in twelve (16 of 200 seeds measured) the
   coastal start (052, HH.shore18) tried its best ninety places, found none with room for seven beds, a berth for the canoe
   and a short enough search for the way to the water, and gave the whole start up. The player was left in the village as Mateo.
   What: 052 still tries the same ninety places by the same rules, so an island that worked keeps its landing. Only when all
   ninety fail does it come here. Each step asks for a little less than the one before, best places first:
     1 'list'   the same rules, on down the same list, and the way to the water is searched for as long as it takes;
     2 'camp'   the beds go wherever people can walk to from the canoe, nearest first, and the canoe may lie a little further out;
     3 'coast'  any walkable shore: higher banks, nearer to the houses or further from them;
     4 'level'  the crew levels the ground for the beds that are missing (the same grading a road uses);
     5 'bare'   the walkable place nearest to the sea, with as many beds as fit, and the canoe wherever it floats, or none.
   'bare' cannot fail, and her act does not need the canoe, so she always wakes. HH.landing16.last says which step answered.
   Research: none is copied here. The landing itself is described in docs/CANOE.md and docs/LISUNA-OPENING.md.
   Cost: nothing at all unless the ninety fail; then well under a second on top, once, behind the loading picture.
   ===================================================================================================================== */
HH.landing16=(()=>{
  'use strict';
  const CREW=7,api={last:null,err:null};
  const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),cell=i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02});
  // Everywhere that can walk to the water: findPath's own steps (up one block, down three), read backwards from the well.
  // One bit a cell. Each cell is only ever asked about once, however many neighbours lead to it.
  function flood(goal){
    const asked=new Uint32Array((world.length>>5)+1),yes=new Uint32Array(asked.length),q=[],[gx,gy,gz]=goal;
    const add=(x,y,z)=>{
      if(x<1||z<1||x>=SX-1||z>=SZ-1||y<1||y>=SY-2)return;
      const i=IDX(x,y,z),w=i>>5,b=1<<(i&31);if(asked[w]&b)return;asked[w]|=b;
      if(standOK(x,y,z)){yes[w]|=b;q.push(i)}
    };
    for(let z=gz-3;z<=gz+3;z++)for(let x=gx-3;x<=gx+3;x++)if(Math.abs(x+.5-gx)<=3&&Math.abs(z+.5-gz)<=3)for(let y=gy-3;y<=gy+3;y++)add(x,y,z);
    for(let k=0;k<q.length;k++){
      const [x,y,z]=idxXYZ(q[k]);
      for(let d=0;d<4;d++){
        const u=x+(d===0)-(d===1),v=z+(d===2)-(d===3);if(u<1||v<1||u>=SX-1||v>=SZ-1)continue;
        add(u,y,v);if(!solidAt(u,y+1,v))add(u,y-1,v);
        for(let h=1;h<=3&&!solidAt(x,y+h+1,z);h++)if(!solidAt(x,y+h,z))add(u,y+h,v);
      }
    }
    return {cells:q,has:(x,y,z)=>{const i=IDX(x|0,y|0,z|0);return !!(yes[i>>5]&1<<(i&31))}};
  }
  // A cove under a cliff runs out of ground within a few hundred steps. Walking it out costs next to nothing; searching the whole
  // island for a way that is not there costs half a second.
  function shut(s,enough=3000){
    const seen=new Set(),q=[];let id=IDX(Math.floor(s.x),Math.floor(s.y),Math.floor(s.z));seen.add(id);q.push(id);
    for(let k=0;k<q.length;k++){
      if(q.length>=enough)return false;
      const [x,y,z]=idxXYZ(q[k]);
      for(let d=0;d<4;d++){
        const u=x+(d===0)-(d===1),v=z+(d===2)-(d===3);if(u<1||v<1||u>=SX-1||v>=SZ-1)continue;
        for(const dy of [0,1,-1,-2,-3]){
          if(!standOK(u,y+dy,v)||dy===1&&solidAt(x,y+2,z)||dy<0&&(solidAt(u,y,v)||solidAt(u,y+1,v)))continue;
          id=IDX(u,y+dy,v);if(!seen.has(id)){seen.add(id);q.push(id)}break;
        }
      }
    }
    return true;
  }
  // The canoe's berth: the old ring of places round the landing, further out and at finer turns.
  function berth(s,wet,far,turns){
    for(let r=3;r<=far;r++)for(let k=0;k<turns;k++){
      const a=k/turns*6.2832,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,u=Math.floor(x),v=Math.floor(z);
      if(u<1||v<1||u>=SX-1||v>=SZ-1||!wet[u+v*SX])continue;
      for(const yaw of [a+Math.PI/2,a-Math.PI/2,a])if(HH.canoe18.floatable(x,z,yaw))return {x,z,yaw};
    }
    return null;
  }
  // The ground a person can cross both ways from the landing, one block up or down at a time, in the order they reach it.
  function ground(s,far){
    const seen=new Set(),q=[],x0=Math.floor(s.x),z0=Math.floor(s.z);
    const add=(x,y,z)=>{const k=x+z*SX;if(seen.has(k)||y<=SEA+1||Math.abs(x-x0)>far||Math.abs(z-z0)>far||!standOK(x,y,z))return false;seen.add(k);q.push({x,y,z});return true};
    add(x0,Math.floor(s.y),z0);
    for(let k=0;k<q.length;k++){const {x,y,z}=q[k];for(let d=0;d<4;d++){const u=x+(d===0)-(d===1),v=z+(d===2)-(d===3);add(u,y,v)||add(u,y+1,v)||add(u,y-1,v)}}
    return q;
  }
  // Beds on that ground. A bed lies on the two cells in front of whoever stands beside it, as in the old camp.
  const fits=(x,y,z)=>canPlaceProp(PROP_TYPES.bed,x,y,z,0)===null;
  function camp(s,far,gap,rise){
    const beds=[];
    for(const q of ground(s,far)){
      const p={x:q.x,y:q.y,z:q.z+1};
      if(Math.abs(p.y-s.y)>rise||beds.some(b=>near(b,p)<gap)||!fits(p.x,p.y,p.z))continue;
      if(beds.push(p)===CREW)break;
    }
    return beds;
  }
  // The rest of the beds on ground the crew levels: the two cells of the bed brought to the height of the one beside it.
  function level(s,beds,far,gap){
    const work=[],all=beds.slice();
    for(const q of ground(s,far)){
      if(all.length===CREW)break;
      const p={x:q.x,y:q.y,z:q.z+1};
      if(all.some(b=>near(b,p)<gap)||near(p,s)<2)continue;
      let ok=true;
      for(const z of [p.z,p.z+1])if(!grdEditable(p.x,z)||Math.abs(groundY(p.x,z)+1-p.y)>3||groundY(p.x,z)<SEA-1||treeCanopies.some(t=>!t.felled&&Math.abs(t.x-p.x-.5)<1.5&&Math.abs(t.z-z-.5)<1.5))ok=false;
      if(ok){all.push(p);work.push(p)}
    }
    if(all.length!==CREW)return null;
    for(const p of work)for(const z of [p.z,p.z+1])if(groundY(p.x,z)+1!==p.y)grdSetCol(p.x,z,p.y-1,true);
    return all.every(p=>beds.includes(p)||fits(p.x,p.y,p.z))?all:null;
  }
  // Any walkable shore. The same score as the old list, so the best of them come first.
  function shores(wet,target){
    const out=[];
    for(let z=5;z<SZ-5;z++)for(let x=5;x<SX-5;x++){
      const y=groundY(x,z)+1;if(y<=SEA+1||y>SEA+9)continue;
      let coast=false;for(let k=0;k<8&&!coast;k++)for(const r of [4,7,10]){const u=x+Math.round(Math.cos(k*.7854)*r),v=z+Math.round(Math.sin(k*.7854)*r);if(u>0&&v>0&&u<SX&&v<SZ&&wet[u+v*SX]){coast=true;break}}
      if(!coast||!standOK(x,y,z)||accessColl63(x+.5,y+.02,z+.5))continue;
      const d=near({x,z},target);if(d<24||CAMP70.homes.some(h=>Math.hypot(h.x+h.W/2-x,h.z+h.D/2-z)<18))continue;
      out.push({x:x+.5,y:y+.02,z:z+.5,score:Math.abs(d-161)+Math.abs(y-SEA-2)*3+Math.max(0,115-d)*2+(HH.herShore16?.away?.(x,z)||0)});
    }
    return out.sort((a,b)=>a.score-b.score);
  }
  // o: what 052 already knows. list = its places, best first (each says how far it got in .got), wet = the open sea, end = the
  // water, and its own tests: boat, beds, track, bank.
  function wider(o){
    const {list,wet,end,target}=o,goal=[Math.floor(end.x),Math.floor(end.y),Math.floor(end.z)],t0=performance.now();
    let reach=null,step='list',tried=0;
    // Far more steps than an island has cells to stand on, with the closer of findPath's two estimates (.8 a cell: there are no laid
    // paths on a new island, so it still finds the shortest way, over half the ground). Finding nothing is the dear answer: after
    // the first time, one flood says who can walk to the water at all.
    const way=s=>{
      if(reach?!reach.has(s.x,s.y,s.z):shut(s))return null;
      const p=findPath(Math.floor(s.x),Math.floor(s.y),Math.floor(s.z),nearGoal(goal[0],goal[2],goal[1],3),...goal,400000,.8);
      if(p?.length)return p;
      reach=reach||flood(goal);return null;
    };
    // Dry footing beside the canoe, by 052's own test of a bank, a few steps from the place at most. No way inland is needed to
    // find it, so only the place that is taken has its way searched for, and bent through the woods.
    const footing=(s,boat,beds,far,high)=>{for(const q of ground(s,8)){const p=o.bank({x:q.x+.5,y:q.y+.02,z:q.z+.5},boat,[],beds,far,0,high);if(p)return p}return null};
    const answer=(s,boat,beds,far,high)=>{
      const foot=footing(s,boat,beds,far,high),path=foot&&way(s);
      return path?{...s,foot,boat,beds,route:o.track(s,end,path).map(cell),wet}:null;
    };
    const lost=s=>!!reach&&!reach.has(s.x,s.y,s.z);
    const note=r=>{api.last={step,tried,ms:Math.round(performance.now()-t0),beds:r.beds.length,boat:!!r.boat,route:r.route.length};return r};
    let r=null;
    for(const s of list){
      if(s.got&&s.got!=='way'||lost(s))continue;   // tried by 052: no berth, no beds, no bank. A way it gave up looking for is looked for again.
      tried++;const boat=o.boat(s,wet);if(!boat)continue;
      const beds=o.beds(s);if(beds.length!==CREW)continue;
      if(r=answer(s,boat,beds,8,3.5))return note(r);
    }
    step='camp';
    for(const s of list.slice(0,500)){
      if(lost(s))continue;tried++;const boat=berth(s,wet,12,32);if(!boat)continue;
      const beds=camp(s,24,3,6);if(beds.length!==CREW)continue;
      if(r=answer(s,boat,beds,12,5.5))return note(r);
    }
    step='coast';const any=shores(wet,target);
    for(const s of any.slice(0,700)){
      if(lost(s))continue;tried++;const boat=berth(s,wet,14,32);if(!boat)continue;
      const beds=camp(s,24,2.5,8);if(beds.length!==CREW)continue;
      if(r=answer(s,boat,beds,14,9.5))return note(r);
    }
    step='level';
    for(const s of list.slice(0,60).concat(any.slice(0,60))){
      if(lost(s))continue;tried++;const boat=berth(s,wet,14,32);if(!boat)continue;
      const foot=footing(s,boat,[],14,9.5),path=foot&&way(s);if(!path)continue;
      const beds=level(s,camp(s,24,3,6).filter(b=>!(foot.x>=b.x&&foot.x<b.x+1&&foot.z>=b.z-1&&foot.z<b.z+2)),24,3);
      if(beds)return note({...s,foot,boat,beds,route:o.track(s,end,path).map(cell),wet});
    }
    step='bare';return note(bare(o,reach||flood(goal)));
  }
  // The last answer. Walk in from the open sea, ring by ring, to the first ground that leads to the water and has room for the
  // crew; failing that, the first that leads to the water.
  function bare(o,reach){
    const {wet,end}=o,seen=new Uint8Array(SX*SZ),q=[];let s=null,first=null,looks=0;
    reach=reach||flood([Math.floor(end.x),Math.floor(end.y),Math.floor(end.z)]);
    if(wet)for(let i=0;i<wet.length;i++)if(wet[i]){seen[i]=1;q.push(i)}
    for(let k=0;k<q.length&&!s;k++){
      const x=q[k]%SX,z=(q[k]/SX)|0,y=groundY(x,z)+1;
      if(!wet[q[k]]&&y>SEA+1&&reach.has(x,y,z)&&!accessColl63(x+.5,y+.02,z+.5)){
        const p={x:x+.5,y:y+.02,z:z+.5};first=first||p;
        if(++looks>600)break;if(camp(p,24,2,20).length===CREW){s=p;break}
      }
      for(const [u,v]of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]])if(u>1&&v>1&&u<SX-1&&v<SZ-1&&!seen[u+v*SX]){seen[u+v*SX]=1;q.push(u+v*SX)}
    }
    s=s||first;if(!s&&reach.cells.length)s=cell(reach.cells[reach.cells.length-1]);
    if(!s)s={x:spawnPt.x,y:spawnPt.y,z:spawnPt.z};
    let boat=null,beds=[],path=null;
    try{boat=wet&&berth(s,wet,30,32)}catch(e){api.err=String(e&&e.message||e)}
    try{beds=camp(s,24,2,20)}catch(e){api.err=String(e&&e.message||e)}
    try{path=findPath(Math.floor(s.x),Math.floor(s.y),Math.floor(s.z),nearGoal(Math.floor(end.x),Math.floor(end.z),Math.floor(end.y),3),Math.floor(end.x),Math.floor(end.y),Math.floor(end.z),400000)}catch(e){api.err=String(e&&e.message||e)}
    // The way in is never empty: the film, the lookout and her road all read it.
    const route=[{...s},...(path||[]).map(cell)];if(route.length<2)route.push({...s});
    const stand=[];try{for(const q of ground(s,12))if(!stand.some(b=>near(b,q)<2)&&stand.push({x:q.x+.5,y:q.y+.02,z:q.z+.5})>CREW)break}catch(_){}
    return {...s,foot:{...s},boat,beds,stand:stand.slice(1),route,wet};
  }
  return Object.assign(api,{wider,bare,flood,camp,berth});
})();

/* Esmaru 1.5. Civic promises: serializable state, infrastructure and public terms. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.EsmaruCivicStories=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const TYPES=Object.freeze({
  water:{title:'Whose water?',materials:{rope:2,cobble:4},shared:6,ordered:2,instruction:'Keep a Village Well within 12 m of the work site. Fit its bucket and drainage here.'},
  route:{title:'The walk with a full jar',materials:{log:4,cobble:2},shared:8,ordered:3,instruction:'Use the Build Book to join the marked well and store with a continuous street. Join the two marked approaches. Both street ends must come within 3 m.'},
  reserve:{title:'A place at the store',materials:{log:4},shared:4,ordered:1,instruction:'Keep a chest, market stall or storehouse within 12 m. Supply six ready meals to start the reserve.'}
 });
 const copy=x=>JSON.parse(JSON.stringify(x));
 function create(saved){
  let s={v:1,seq:0,projects:[],history:[],lastDay:null,mealCursor:0};
  if(saved&&saved.v===1){s.seq=Math.max(0,Math.min(1000000,saved.seq|0));s.projects=(saved.projects||[]).filter(q=>q&&TYPES[q.type]&&['shared','ordered'].includes(q.terms)&&Number.isFinite(q.x)&&Number.isFinite(q.z)).slice(0,3).map(q=>copy(q));s.history=(saved.history||[]).slice(-40);s.lastDay=Number.isFinite(saved.lastDay)?saved.lastDay:null;s.mealCursor=saved.mealCursor|0;}
  function record(q,day,text){s.history.push({id:q?.id||null,day,text});if(s.history.length>40)s.history.shift();}
  const find=id=>s.projects.find(q=>q.id===id)||null;
  return {
   snapshot:()=>copy(s),find,projects:()=>s.projects,
   offer(type,terms,ctx){
    if(!TYPES[type]||!ctx||!Number.isFinite(ctx.x)||!Number.isFinite(ctx.z))return{ok:false,reason:'site'};
    if(s.projects.some(q=>q.type===type))return{ok:false,reason:'exists'};
    if(terms==='ordered'&&ctx.route!=='darkPath')return{ok:false,reason:'route'};
    if(!['shared','ordered'].includes(terms))return{ok:false,reason:'terms'};
    const q={id:'civic15-'+(++s.seq),type,terms,route:ctx.route,speaker:ctx.speaker,name:ctx.name,x:ctx.x,z:ctx.z,y:ctx.y||0,dest:ctx.dest||null,made:ctx.day,status:'promised',funded:false,completed:null,upkeepDay:ctx.day,unpaid:0,reserve:0,breach:false};
    s.projects.push(q);record(q,ctx.day,ctx.name+' raised '+JSON.stringify(TYPES[type].title)+'. '+(terms==='shared'?'Equal access and paid upkeep were promised.':'The order reserves access for the ruling community.'));return{ok:true,project:q};
   },
   fund(id,day){const q=find(id);if(!q||q.funded||q.status==='abandoned')return{ok:false};q.funded=true;if(q.type==='reserve')q.reserve+=6;record(q,day,'Materials and '+(q.terms==='shared'?'the workers’ agreed pay':'the order’s fees')+' were delivered.');return{ok:true};},
   inspect(id,infrastructure,day){
    const q=find(id);if(!q||q.status==='abandoned')return null;
    q.infrastructure=!!infrastructure;
    if(q.completed==null){q.status=q.funded&&infrastructure?'ready':'promised';return q.status;}
    const live=!!infrastructure&&q.unpaid<2&&(q.type!=='reserve'||q.reserve>0),next=live?'working':'neglected';
    if(q.status!==next){q.status=next;record(q,day,live?'The promised service is working again.':!infrastructure?'The built service is gone or the street no longer joins up.':q.unpaid>=2?'Two upkeep payments were missed. The workers have stopped.':'The reserve is empty. Nobody is being served.');}
    return q.status;
   },
   complete(id,day){const q=find(id);if(!q||q.status!=='ready'||q.completed!=null)return{ok:false};q.completed=day;q.status='working';q.upkeepDay=day;record(q,day,'The neighbours inspected the work. '+(q.terms==='shared'?'The shared terms are now in use.':'The posted order is now in force.'));return{ok:true,project:q};},
   replenish(id,n,day){const q=find(id);if(!q||q.type!=='reserve'||!q.funded||q.status==='abandoned'||!Number.isInteger(n)||n<1||q.reserve+n>24)return{ok:false};q.reserve+=n;record(q,day,n+' meals were put into the reserve.');return{ok:true};},
   serve(id,n){const q=find(id);if(!q||q.status!=='working'||q.type!=='reserve'||!Number.isInteger(n)||n<1||q.reserve<n)return false;q.reserve-=n;q.served=(q.served||0)+n;return true;},
   reform(id,day){const q=find(id);if(!q||q.terms!=='ordered')return false;q.terms='shared';q.reformed=day;q.unpaid=0;q.upkeepDay=day;record(q,day,'The exclusion order was withdrawn. Equal access and paid upkeep replace it.');return true;},
   impose(id,day,route){const q=find(id);if(!q||q.terms!=='shared'||route!=='darkPath')return false;q.terms='ordered';q.unpaid=0;q.upkeepDay=day;record(q,day,'The shared agreement was replaced with an exclusion order. The public service is reserved for the ruling community.');return true;},
   settle(id,day){const q=find(id);if(!q||q.terms!=='shared'||!(q.unpaid>0))return false;q.unpaid=0;q.upkeepDay=day;record(q,day,'The missed upkeep was paid. The neighbours will maintain the service again.');return true;},
   daily(day,canPay){
    if(!Number.isInteger(day)||s.lastDay===day)return[];
    const events=[];s.lastDay=day;
    for(const q of s.projects){if(q.completed==null||q.status==='abandoned'||q.upkeepDay>=day)continue;q.upkeepDay=day;if(!q.infrastructure)continue;
     if(q.terms==='shared'){const due=2*(1+(q.unpaid||0)),paid=!!canPay(q,due);q.unpaid=paid?0:Math.min(2,(q.unpaid||0)+1);if(paid){q.lastPaid=day;q.lastPaidCoins=due;}events.push({id:q.id,kind:paid?'paid':'unpaid',coins:paid?due:0});}
     else events.push({id:q.id,kind:'ordered',coins:0});
    }
    return events;
   },
   abandon(id,day){const q=find(id);if(!q||q.status==='abandoned')return false;q.status='abandoned';record(q,day,'The promise was withdrawn. The physical building remains, but its public agreement has ended.');return true;},
   successor(id,speaker,name,day){const q=find(id);if(!q||!speaker||q.speaker===speaker)return false;q.speaker=speaker;q.name=name;record(q,day,name+' will speak for the household now. The old promise is still owed.');return true;},
   log:record
  };
 }
 // Segments carry their real junction IDs. Crossings without a shared node
 // are not silently treated as a connection (e.g. a bridge over another road).
 function connected(segments,from,to,tolerance=6){
  if(!Array.isArray(from)||!Array.isArray(to))return false;
  const distance=(points,p)=>{let d=Infinity;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));d=Math.min(d,Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz));}return d;};
  const roads=segments.filter(q=>q&&q.points?.length>1),starts=roads.filter(q=>distance(q.points,from)<=tolerance),ends=new Set(roads.filter(q=>distance(q.points,to)<=tolerance).map(q=>q.id));
  const adjacency=new Map();for(const r of roads)for(const n of [r.a,r.b]){if(!adjacency.has(n))adjacency.set(n,[]);adjacency.get(n).push(r);}
  const seen=new Set(),todo=starts.slice();while(todo.length){const r=todo.pop();if(seen.has(r.id))continue;seen.add(r.id);if(ends.has(r.id))return true;for(const n of [r.a,r.b])for(const next of adjacency.get(n)||[])if(!seen.has(next.id))todo.push(next);}return false;
 }
 return Object.freeze({create,connected,TYPES,version:'1.5'});
});

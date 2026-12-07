/* Esmaru 1.7. Serializable housing agreements; world effects remain in the game. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EsmaruHousingStories=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const copy=x=>JSON.parse(JSON.stringify(x));
 const fresh=()=>({v:1,kind:null,stage:'idle',owner:null,ownerName:'',home:null,crew:[],terms:null,design:'keilan_palm16',priority:[],plot:null,lot:null,repair:false,started:null,age:0,last:null,assisted:[],history:[],moved:[],independent:[],broken:false});
 function create(data){let s=fresh();if(data?.v===1)s=Object.assign(s,copy(data));
  const log=(day,text)=>{s.history.push({day,text});s.history=s.history.slice(-48);};
  const api={snapshot:()=>copy(s),state:()=>s,
   start(o){if(s.stage!=='idle')return false;if(!o?.owner||!Array.isArray(o.crew)||o.crew.length<1||!o.plot)return false;s=Object.assign(fresh(),{kind:o.kind||'town',stage:'repair',owner:String(o.owner),ownerName:String(o.ownerName||'The household'),home:copy(o.home||null),crew:copy(o.crew),plot:copy(o.plot),started:o.day,last:o.clock,repair:!!o.repaired});if(s.repair)s.stage='terms';log(o.day,'The newcomers asked for permanent homes. '+s.ownerName+' asked for a repair and an agreement.');return true;},
   repair(day){if(s.stage==='idle'||s.repair)return false;s.repair=true;if(s.stage==='repair')s.stage='terms';log(day,'The household inspected the actual repair.');return true;},
   represent(id,name,day){if(s.stage==='idle'||!id)return false;s.owner=String(id);log(day,String(name)+' agreed to represent the original household. Its promises and title remain.');return true;},
   reassign(ids,day){if(!Array.isArray(ids)||!ids.length||ids.some(i=>!s.crew.some(e=>e.id===String(i))))return false;s.priority=[...new Set(ids.map(String))].slice(0,2);s.moved=s.moved.filter(i=>s.priority.includes(i));if(s.lot)s.stage='build';log(day,'The vacant places were reassigned; the household must inspect the arrangement again.');return true;},
   design(id){if(!['keilan_palm16','rustic2'].includes(id)||s.lot)return false;s.design=id;return true;},
   priority(ids){if(s.lot||!Array.isArray(ids)||ids.length<1||ids.some(id=>!s.crew.some(e=>e.id===String(id))))return false;s.priority=[...new Set(ids.map(String))].slice(0,2);return true;},
   agree(terms,day){if(!['shared','seized'].includes(terms)||s.stage==='idle'||(terms==='shared'&&!s.repair)||s.terms)return false;s.terms=terms;s.stage='build';log(day,terms==='shared'?'The household retained title. Shared paths, water access, paid work and the agreed building boundary were promised.':'The used parcel was claimed under the charter against the household\u2019s wishes.');return true;},
   attach(lot,day,assisted){if(s.stage!=='build'||s.lot||!Number.isFinite(lot))return false;s.lot=lot;if(assisted)api.assist('house built in Creative',day);log(day,'A real house was reserved for the agreed household.');return true;},
   lost(day){if(!s.lot)return false;s.lot=null;s.moved=[];s.stage='build';s.broken=true;log(day,'The promised house was removed. The housing agreement still needs a usable replacement.');return true;},
   inspect(ok,day){if(s.stage!=='build'||!s.lot||!ok)return false;s.stage='moving';log(day,'The neighbours inspected a finished, usable house and its approach. The residents must still reach it.');return true;},
   arrived(id,day){id=String(id);if(!['moving','settled'].includes(s.stage)||!s.priority.includes(id)||s.moved.includes(id))return false;s.moved.push(id);if(s.priority.every(x=>s.moved.includes(x)||s.independent.includes(x))){s.stage='settled';log(day,'The household reached its new home. Water, food and the agreement remain everyday responsibilities.');}return true;},
   independent(id,day){id=String(id);if(s.stage==='idle'||!s.crew.some(e=>e.id===id)||s.independent.includes(id)||s.moved.includes(id))return false;s.independent.push(id);log(day,(s.crew.find(e=>e.id===id)?.name||'A shipmate')+' has made independent arrangements and remains a neighbour.');if(s.stage==='moving'&&s.priority.every(x=>s.moved.includes(x)||s.independent.includes(x)))s.stage='settled';return true;},
   assist(why,day){if(s.assisted.some(x=>x.why===why))return false;s.assisted.push({why,day});return true;},
   advance(clock,creative){if(!Number.isFinite(clock))return;s.last??=clock;const d=Math.max(0,clock-s.last);s.last=clock;if(!creative&&s.stage!=='idle')s.age+=d;},
   breach(day,text){if(s.broken)return false;s.broken=true;log(day,text||'The promised shared access was broken.');return true;},
   note:log
  };return api;
 }return{create,version:1};
});

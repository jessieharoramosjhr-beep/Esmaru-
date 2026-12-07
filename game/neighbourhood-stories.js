/* Esmaru 1.10: persistent neighbourhood needs and one-person-one-vote assemblies. */
(function(root){
 'use strict';
 const copy=x=>JSON.parse(JSON.stringify(x));
 const fresh=()=>({v:1,groups:{},history:[],pausedAt:null});
 const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
 function create(saved){
  let S={...fresh(),...copy(saved||{})};
  function note(g,clock,text){const e={group:g.id,clock,text};g.history.push(e);g.history=g.history.slice(-30);S.history.push(e);S.history=S.history.slice(-100);return e;}
  function mode(clock,paused){
   if(paused){if(S.pausedAt==null)S.pausedAt=clock;return;}
    if(S.pausedAt!=null){const gap=Math.max(0,clock-S.pausedAt);for(const g of Object.values(S.groups)){for(const k of ['opened','voteAt','due','reviewAt'])if(Number.isFinite(g[k]))g[k]+=gap;for(const p of g.promises||[])if(p.status==='open')p.due+=gap;}S.pausedAt=null;}
  }
  function observe(input){
   const {clock,communities}=input;mode(clock,!!input.paused);if(S.pausedAt!=null)return;
   for(const c of communities){
    const voters=c.people.filter(p=>p.adult&&p.alive&&!p.captive),live=new Set(c.people.filter(p=>p.alive).map(p=>String(p.id)));
    let g=S.groups[c.id];
    if(!g)g=S.groups[c.id]={id:c.id,name:c.name,place:c.place,phase:'quiet',history:[],reviewAt:clock,trust:0,term:0,issue:null,leader:null,backing:null,ballots:[],candidates:[],served:[],promises:[],recognition:'unanswered'};
    g.name=c.name;g.place=c.place;g.population=c.people.filter(p=>p.alive).length;g.voters=voters.map(p=>String(p.id));g.members=[...live];g.present=c.people.filter(p=>p.alive&&p.present).length;
    if(g.leader&&!live.has(String(g.leader))&&['mandate','ballot'].includes(g.phase)){g.phase='petition';g.leader=null;g.voteAt=clock+4/24;note(g,clock,'The spokesperson is unavailable. The neighbours will choose again.');}
    if(['quiet','resolved'].includes(g.phase)&&clock>=g.reviewAt&&voters.length>=4&&c.issue){
     Object.assign(g,{phase:'petition',issue:c.issue,opened:clock,voteAt:clock+4/24,due:clock+1,need:Math.max(1,c.need||g.population),served:[],delivered:0,backing:null,ballots:[],candidates:[],recognition:'unanswered',term:g.term+1});
     note(g,clock,c.name+' asked for '+({food:'a meal they can rely on',water:'a working water source and a usable approach',housing:'usable homes with enough beds',access:'the shared path to be reopened'}[c.issue]||c.issue)+'.');
    }
    if(g.phase==='petition'){
     g.candidates=voters.filter(p=>p.available).sort((a,b)=>(b.work||0)-(a.work||0)||hash(a.id)-hash(b.id)).slice(0,3).map(p=>({id:String(p.id),name:p.name,work:p.work||0}));
     if(clock>=g.voteAt&&g.candidates.length&&voters.length>=4){const present=voters.filter(p=>p.present);if(c.requireQuorum&&present.length<Math.max(3,Math.ceil(voters.length/2))){g.waiting='Waiting for enough residents to reach the meeting';g.voteAt=clock+1/24;}else{g.waiting=null;elect(g,c,clock);}}
    }
    if(g.phase==='mandate'){
     if(g.issue==='food')g.need=g.members.length;const solved=g.issue==='food'?g.members.every(id=>g.served.includes(id)):c.needs?!c.needs[g.issue]:!c.issue||c.issue!==g.issue;
     if(solved){g.phase='resolved';g.reviewAt=clock+1;for(const p of g.promises)if(p.term===g.term&&p.status==='open')p.status='fulfilled';g.trust=Math.min(10,g.trust+2);note(g,clock,'The neighbours resolved their '+g.issue+' request. Their elected voice and the record of who helped remain.');}
     else {if(clock>=g.due&&!g.challenged){g.challenged=true;g.trust=Math.max(-10,g.trust-2);note(g,clock,'The agreed day passed without a solution. The neighbours are organizing the work and asking the steward to answer publicly.');}for(const p of g.promises)if(p.term===g.term&&p.status==='open'&&clock>=p.due){p.status='broken';note(g,clock,'The steward’s promised day passed without the work being completed.');}}
    }
   }
  }
  function elect(g,c,clock){
   const voters=c.people.filter(p=>p.adult&&p.alive&&!p.captive&&(!c.requireQuorum||p.present));if(c.requireQuorum){const here=new Set(voters.map(p=>String(p.id)));g.candidates=g.candidates.filter(p=>here.has(p.id));if(!g.candidates.length){g.waiting='Waiting for a nominated resident to arrive';g.voteAt=clock+1/24;return;}}const ids=new Set(g.candidates.map(p=>p.id));
   g.ballots=voters.map(v=>{
    const scores=g.candidates.map(n=>({id:n.id,score:(c.relations?.[String(v.id)]?.[n.id]||0)/10+n.work*.4+(g.backing?.candidate===n.id&&g.backing.kind==='provided'&&v.playerTrust>0?Math.min(2,v.playerTrust/15):0)+((hash(String(v.id)+':'+n.id+':'+g.term)%997)/997)*.01}));
    scores.sort((a,b)=>b.score-a.score||hash(a.id)-hash(b.id));return{voter:String(v.id),voterName:v.name,candidate:scores[0].id};
   });
   if(g.playerBallot&&ids.has(g.playerBallot))g.ballots.push({voter:'player',voterName:c.playerName||'The steward',candidate:g.playerBallot});
   const tally=Object.fromEntries(g.candidates.map(n=>[n.id,g.ballots.filter(b=>b.candidate===n.id).length]));
   const ranked=g.candidates.slice().sort((a,b)=>tally[b.id]-tally[a.id]||hash(a.id)-hash(b.id));
   g.leader=ranked[0].id;g.leaderName=ranked[0].name;g.tally=tally;g.phase='mandate';g.due=clock+1;g.challenged=false;g.electedAt=clock;g.elections=[...(g.elections||[]),{term:g.term,clock,leader:g.leader,leaderName:g.leaderName,ballots:copy(g.ballots),tally:copy(tally),backing:copy(g.backing)}].slice(-4);delete g.playerBallot;
   note(g,clock,g.leaderName+' was elected by '+g.ballots.length+' recorded votes. The assembly asks for '+g.issue+' work.');
  }
  function back(id,candidate,kind,clock){const g=S.groups[id];if(!g||g.phase!=='petition'||!g.candidates.some(n=>n.id===String(candidate))||g.backing)return false;g.backing={candidate:String(candidate),kind,clock};note(g,clock,'The steward supported '+g.candidates.find(n=>n.id===String(candidate)).name+(kind==='provided'?' with real provisions.':' with a promise, not yet fulfilled.'));return true;}
  function vote(id,candidate){const g=S.groups[id];if(!g||g.phase!=='petition'||!g.candidates.some(n=>n.id===String(candidate)))return false;g.playerBallot=String(candidate);return true;}
  function recognize(id,choice,clock){const g=S.groups[id];if(!g||g.phase!=='mandate'||!['shared','imposed'].includes(choice)||g.recognition!=='unanswered')return false;g.recognition=choice;g.trust+=choice==='shared'?1:-3;note(g,clock,choice==='shared'?'The steward recognized the elected voice and agreed to negotiate the work.':'The steward rejected the assembly’s authority. Its elected voice and unfulfilled needs remain.');return true;}
  function serve(id,person,clock){const g=S.groups[id];person=String(person);if(!g||g.phase!=='mandate'||g.issue!=='food'||!g.members.includes(person)||g.served.includes(person))return false;g.served.push(person);g.delivered=g.served.length;if(g.delivered===1||g.delivered>=g.need||g.delivered%Math.max(1,Math.ceil(g.need/8))===0)note(g,clock,'Real portions have reached '+g.delivered+' of '+g.need+' residents at the common meal.');return true;}
  function promise(id,clock){const g=S.groups[id];if(!g||g.phase!=='mandate'||g.promises.some(p=>p.term===g.term))return false;g.promises.push({term:g.term,issue:g.issue,due:clock+1,status:'open'});note(g,clock,'The steward promised to answer this request within one game day.');return true;}
  return {observe,mode,back,vote,recognize,serve,promise,state:()=>copy(S),group:id=>copy(S.groups[id]||null)};
 }
 const API={create,hash};if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.EsmaruNeighbourhoods=API;
})(typeof globalThis!=='undefined'?globalThis:this);

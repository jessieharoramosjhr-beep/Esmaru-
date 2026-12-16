// Walk the actual turnover and meal callbacks with an accelerated game clock.
const assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path'),fs=require('node:fs');
const P={id:9}, people={}, family={partner:'Ivo'};
let hour=0;
const env={P,FAM:family,HH:{on(){}},huskBrain(){},isKid:e=>e.v.child,friendOf:e=>e.v.friend,
  med71:()=>({people}),id71:e=>e.id,now71:()=>hour,toast(){},phLog(){},event71(){},visibleWitnesses71(){return []},
  turnPerson71(e,q){q.humanIdentity={name:e.v.name};q.role='pale';return true;}};
const watch=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../source/main/055zkz-cave-watch.js'),'utf8')+'\nCAVE_WATCH',env);
function feed(e,t){hour=t;env.dayCount=Math.floor(hour/24)+1;watch.meal(e);}
for(const [id,name,child,friend,ok] of [[1,'Ivo',false,0,true],[2,'Child',true,0,true],[3,'Friend',false,30,true],[4,'Stranger',false,29,false]]){
 const e={id,v:{name,child,friend}},q=people[id]={id,alive:true,role:'human'};
 env.turnPerson71(e,q);
 if(!ok)e.v.friend=50; // kindness after turning cannot create a past friendship
 feed(e,0);feed(e,1);feed(e,2);assert.equal(watch.keeper(),null);
 feed(e,25);assert.equal(watch.keeper(),null);
 feed(e,50);assert.equal(!!watch.keeper(),ok);
 people[id]=JSON.parse(JSON.stringify(q));assert.equal(!!watch.keeper(),ok);
 P.id++;assert.equal(watch.keeper(),null);P.id--;
 hour=99;assert.equal(watch.keeper(),null);
 feed(e,100);assert.equal(watch.keeper(),null);
 people[id].alive=false;
}
console.log('PASS spouse, child, close friend, stranger, same-day meals, save data, succession, care lapsing');

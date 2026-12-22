// Exercise the real opening poll, supper clock and table targets without the
// renderer. The browser counterpart runs PART=birthday in lisuna-cinema-play.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
let now=0,timer=null,paints=0,view=null,warm=0,starts=0,hit=0;
const listeners=new Map(),nodes=new Map();
function node(){
  return {style:{setProperty(){}},children:[],textContent:'',setAttribute(){},showModal(){},pause(){},remove(){},
    append(c){this.children.push(c)},appendChild(c){c.parentElement=this;this.append(c)},
    replaceChildren(){this.children=[]},scrollIntoView(){},
    querySelectorAll(){return [{parentElement:node(),style:{}},node()]},
    querySelector(q){if(!nodes.has(q))nodes.set(q,node());return nodes.get(q)},
    // The reply and choice rows are built from innerHTML: one child per button.
    set innerHTML(h){this.children=(h.match(/<button/g)||[]).map(()=>node())},get innerHTML(){return ''},
    classList:{toggle(){},add(){},remove(){}},setPointerCapture(){}};
}
const document={body:node(),createElement:node,getElementById:()=>null,hidden:false,
  addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:type=>listeners.delete(type)};
const pad={axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
const memory={started:false,active:false,result:'yielded',whisperAtTable(){},skip(){},get prompt(){return ''},warm(){warm++},begin(){starts++;this.active=this.started=true},
  step(){this.active=false},trace(){return {}},close(){}};
let stage,ralena;
const island={site:{start:{x:0,y:23,z:0}},mix:{add:audio=>({audio}),hit(){hit++}},
  observeScene(v){view=v},observeInput(g){if(g.axes[2])view.pan=g.axes[2]},
  paint(){paints++},place(){},setStage(fn){stage=fn},scene(){},checkpoint(){}};
const ctx={window:{__HH_TEST:true,addEventListener(){}},document,
  HH:{islandNight:{begin:()=>island},shore18:{state:()=>({})},ralenaMemory:{create:()=>memory},encounterTakes:{face(){}}},
  clamp:(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),
  c117TRS(){},c117Put(){},c117Light(){},c117Yaw(){return 0},
  c117Cast(who,x,y,z,yaw,pose,actor){if(who==='Mira Vale')ralena=actor;return actor},
  C117_POSE:{},C117_BUILD:{},S:{volume:0},PAD:{prev:[]},padGet:()=>pad,rumble(){},
  SEA:18,groundY:()=>22,standOK:()=>true,c117Gy:()=>23,performance:{now:()=>now},
  Audio:class{play(){return Promise.resolve()}pause(){}},clearTimeout(){},
  setInterval(fn){assert.equal(timer,null);timer=fn;return 1},clearInterval(){timer=null},
  addEventListener(){},removeEventListener(){},navigator:{maxTouchPoints:0}};
for(const file of ['055zzz4-lisuna','055zzz6-lisuna-night','055zzzk-birthday'])
  vm.runInNewContext(fs.readFileSync('source/main/'+file+'.js','utf8'),ctx);
ctx.lisunaOpening(()=>{},true);
const trace=()=>ctx.HH.birthday16.trace();
const tick=ms=>{now+=ms;timer()};
const hide=on=>{document.hidden=on;listeners.get('visibilitychange')()};
const poll=ctx.lisunaOpening.poll;
poll();
assert.equal(trace().focus,0);

// Right stick leaves Ralena for Ivo on exactly the same sample as A.
pad.axes[2]=-.9;pad.buttons[0].pressed=true;tick(32);
assert.equal(trace().who,0);
assert.equal(trace().focus,2);
assert.match(nodes.get('span').textContent,/crisp edge/);
poll();const rendered=paints;tick(80);
assert.equal(trace().who,0,'held A must not fire again in the next visual poll');
pad.buttons[0].pressed=false;tick(32);
pad.buttons[0].pressed=true;tick(32);
assert.equal(trace().who,2);
assert.match(nodes.get('span').textContent,/under the table/);
pad.buttons[0].pressed=false;
const held=trace().time;
hide(true);tick(300000);hide(false);
assert.equal(trace().time,held,'hidden time stays out of supper');
// Even a stall across the usual cut must leave the question and silence intact.
for(let i=0;i<850;i++)tick(250);
tick(14000);
assert.equal(trace().time,215);
assert.equal(trace().who,4);
assert.equal(nodes.get('span').textContent,'What did my father look like, Mama?');
assert.equal(starts,0);
tick(4250);
assert.equal(trace().silent,true);
assert.equal(nodes.get('span').textContent,'');
assert.equal(nodes.get('button').hidden,true);
pad.buttons[0].pressed=true;
tick(4500);
stage({camera(){}});
assert.equal(ralena.talk,false);
assert.equal(ralena.k,.72);
assert.equal(starts,0);
assert.equal(hit,0);
tick(100);
assert.equal(trace().time,223.82);
assert.equal(starts,1);assert.equal(warm,1);
assert.equal(paints,rendered,'the timer must not request a render');
assert.equal(nodes.get('span').textContent,'');
tick(32);
stage({camera(){}});
assert.equal(ralena.k,.72,'same raised hand when Ralena returns');
assert.equal(hit,0);
tick(250);
assert.equal(trace().who,0);
assert.match(nodes.get('span').textContent,/^Enough, Lisuna/);
tick(800);stage({camera(){}});
assert.equal(ralena.k,0);
assert.equal(ralena.talk,true);
// "He left us.", then the whisper "Veiso si.": her hand goes to her stomach as she says it.
for(let i=0;i<70&&!(trace().whisperAt>=0&&trace().time-trace().whisperAt>1.1);i++)tick(250);
stage({camera(){}});
console.log('belly',trace().time,trace().whisperAt,ralena.pose,ralena.k);
assert.equal(ralena.pose,'supperBelly16','her hand at her stomach');
// Then Lisuna's answer: Y, "Ena, inu."
for(let i=0;i<70&&!trace().answering;i++)tick(250);
assert.equal(trace().answering,true);
pad.buttons[3].pressed=true;tick(32);pad.buttons[3].pressed=false;
for(let i=0;i<160&&timer;i++)tick(250);
assert.equal(timer,null);
assert.equal(hit,1);
assert.equal(starts,1);
assert.equal(listeners.size,0);
assert.equal(nodes.get('nav').children[0].textContent,'Wrap half for Aulinai.');
// She let him go in the memory (story.ralena16): after supper she keeps touching Lisuna's hair.
assert.match(nodes.get('p').textContent,/^Mother touches my hair every time she passes/);
console.log('PASS same-sample look and tap, held A, hidden tab, slow frames, single memory and timer cleanup');

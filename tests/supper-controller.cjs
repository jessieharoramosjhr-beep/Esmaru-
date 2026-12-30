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
    querySelector(q){if(!nodes.has(q)){const n=node();n.parentElement={style:{},hidden:false,classList:n.classList};nodes.set(q,n)}return nodes.get(q)},
    // The reply and choice rows are built from innerHTML: one child per button.
    set innerHTML(h){this.children=(h.match(/<button/g)||[]).map(()=>node())},get innerHTML(){return ''},
    classList:{toggle(){},add(){},remove(){}},setPointerCapture(){}};
}
const document={body:node(),createElement:node,getElementById:()=>null,hidden:false,
  addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:type=>listeners.delete(type)};
const pad={axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
const memory={started:false,active:false,result:'yielded',meet(){},whisperAtTable(){},skip(){},get prompt(){return ''},warm(){warm++},begin(){starts++;this.active=this.started=true},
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
  noiseHit(){},aulin16(){},SEA:18,groundY:()=>22,standOK:()=>true,c117Gy:()=>23,performance:{now:()=>now},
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
assert.match(nodes.get('span').textContent,/Slide me a piece/);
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
// Ralena at the table (22 Dec): frozen at Lisuna's question, then fast breath and shaking hands once she is back.
{
  const B=ctx.HH.birthday16.body,st=B.state,D={legLen:.8};
  const at=(time,tt,silent)=>{st.time=time;st.silent=silent;const A={T1:[0,0,0],P0:[0,0,0],H1:[0,0,0],la:0,lf:0,lz:0,ra:0,rf:0,rz:0};
    ctx.C117_POSE.supper16(A,D,0,tt);B.apply(A,tt);return A};
  const drift=(time,silent)=>{let lo=9,hi=-9;for(let tt=0;tt<4;tt+=.05){const v=at(time,tt,silent).T1[0];lo=Math.min(lo,v);hi=Math.max(hi,v)}return hi-lo};
  assert.ok(drift(215,false)>.02&&drift(220,true)<.002,'she goes still at the question: '+drift(215,false).toFixed(3)+' -> '+drift(220,true).toFixed(4));
  let shake=0;for(let tt=0;tt<.5;tt+=.002)shake=Math.max(shake,Math.abs(at(226,tt,false).lf-at(250,tt,false).lf));
  assert.ok(shake>.008,'her hands shake after the memory: '+shake.toFixed(3));
  console.log('PASS Ralena at the table: still at the question, shaking after');
}
// Eyes at the table (22 Dec): listeners look at whoever talks, the speaker looks away as a line starts and back at
// the end, blinks at the conversational rate, and Ralena does not blink while she is frozen.
{
  const E=ctx.HH.birthday16.eyes,yawOf=(dx,dz)=>Math.atan2(-dx,-dz),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const oldYaw=ctx.c117Yaw;ctx.c117Yaw=yawOf;
  const seats=[[0,-.94],[-1.17,-.12],[1.2,.03],[.89,-.88]],lis={x:0,z:1.04},fire={x:-1.57,z:-.99};
  const G=seats.map(([x,z])=>({x,z})),yaw=seats.map(([x,z])=>yawOf(-x,lis.z-z)),out={want:0,ly:0};
  // Ivo (2) speaks a 4 s line; Dara (3) listens
  let onIvo=0,n=0;
  for(let u=0;u<4;u+=.05){E.gaze(out,3,100+u,yaw[3],G[3].x,G[3].z,2,u,4-u,G,lis,fire);n++;
    if(Math.abs(wrap(yaw[3]+out.want-yawOf(G[2].x-G[3].x,G[2].z-G[3].z)))<.05)onIvo++}
  assert.ok(onIvo/n>.7&&onIvo/n<.9,'Dara watches Ivo while he talks, with glances away: '+(onIvo/n).toFixed(2));
  E.gaze(out,2,100.2,yaw[2],G[2].x,G[2].z,2,.2,3.8,G,lis,fire);
  assert.ok(Math.abs(wrap(yaw[2]+out.want-yawOf(fire.x-G[2].x,fire.z-G[2].z)))<.9&&out.ly<0,'Ivo looks away as his line starts');
  E.gaze(out,2,103.7,yaw[2],G[2].x,G[2].z,2,3.7,.3,G,lis,fire);
  assert.ok(Math.abs(out.want)<.05,'and at Lisuna as it ends');
  ctx.c117Yaw=oldYaw;
  // blinks: the face's own clock (010), driven by blink16
  const dna={uid:77},S2={nb:0,bt:-1};ctx.FST=new Map([[77,S2]]);
  const run=(secs,frozen)=>{let blinks=0;for(let k=0;k<secs*60;k++){const now=500+k/60+(frozen?1000:0);E.blink(1,dna,now,false,frozen);
    if(now>S2.nb&&S2.bt<0){S2.bt=0;S2.nb=now+2.2+4.5*((k*.618)%1);blinks++}if(S2.bt>=0){S2.bt+=1/60;if(S2.bt>=.15)S2.bt=-1}}return blinks/secs*60};
  const rate=run(180,false),still=run(20,true);
  assert.ok(rate>20&&rate<32,'blinks at the conversational rate: '+rate.toFixed(1)+' a minute');
  assert.equal(still,0,'no blink while frozen');
  delete ctx.FST;
  console.log('PASS eyes at the table: listeners on the speaker '+(onIvo/n*100).toFixed(0)+'%, the speaker looks away then back, '+rate.toFixed(0)+' blinks a minute, none frozen');
}

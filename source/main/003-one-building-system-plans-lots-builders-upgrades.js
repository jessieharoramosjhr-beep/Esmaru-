/* ===================== ONE BUILDING SYSTEM: plans, lots, builders, upgrades, density ===================== */
/* The Survival Guide (hand building), the Town View plan tool and zoned growth all use the same plans.
   A plan is a list of blocks. A lot owns the plan. Builders (jobless villagers) place blocks from the stockpile.
   Finished homes level up in place as the neighbourhood improves. */
Object.assign(BP_ITEM,{plaster:'cobble',stone_brick:'cobble',slate:'cobble',shingle:'planks',wfloor:'planks',tfloor:'cobble',beam:'log',window:'planks',cpath:'cobble',path:'cobble',air:null});
Object.assign(BP_COL,{plaster:[.9,.85,.72],stone_brick:[.55,.55,.55],slate:[.38,.42,.5],shingle:[.62,.4,.3],wfloor:[.8,.62,.38],tfloor:[.65,.6,.55],beam:[.45,.3,.18],window:[.6,.8,.95],cpath:[.7,.7,.7],path:[.6,.5,.35]});
/* Cities: Skylines colour code: greens for homes, blues for trade and offices, yellow for workshops */
Object.assign(ZCOL,{1:[.3,.82,.3,.55],2:[.92,.58,.2,.5],3:[.96,.85,.2,.55],4:[.25,.5,.98,.55],5:[.25,.7,.65,.5],6:[.05,.42,.12,.62],7:[.08,.16,.62,.62],8:[.62,.86,1,.58]});
ZNAME[6]='Dense Homes';ZNAME[7]='Dense Market';ZNAME[8]='Offices';
const ZNAME6='Dense Homes';
const EFF_AUTO=.4;                         // town builders share the load: 0.4 materials per block
const STOREY=4;
/* ---------- generators ---------- */
Object.assign(BP_ITEM,{brick:'cobble',glass:'cobble'});Object.assign(BP_COL,{brick:[.65,.3,.24],glass:[.7,.88,.95]});
function boxGen(o){return()=>{const W=o.W,D=o.D,F=o.F||1,S=STOREY,H=F*S-1,dU=o.door===undefined?W>>1:o.door,L=[];
  const wall=o.wall||'plaster',top=o.top||null,corner=o.corner||'beam',roof=o.roof||'thatch',fl=o.floor||'planks',wn=o.win||'window';
  for(let u=1;u<W-1;u++)for(let v=1;v<D-1;v++)L.push([u,-1,v,fl]);L.push([dU,-1,D-1,'cpath']);
  const sx=f=>(f%2===0)?1:W-2;
  if(!o.noSlab)for(let f=0;f<F-1;f++){const y=(f+1)*S-1,su=sx(f);
    for(let u=1;u<W-1;u++)for(let v=1;v<D-1;v++){if(u===su&&v>=1&&v<=4)continue;L.push([u,y,v,o.floor2||'planks'])}
    for(let k=0;k<4;k++)L.push([su,f*S+k,1+k,'planks'])}
  const win=new Set();if(!o.nowin){for(let v=2;v<=D-3;v+=2){win.add('0,'+v);win.add((W-1)+','+v)}for(let u=2;u<=W-3;u+=2){win.add(u+',0');if(Math.abs(u-dU)>=2)win.add(u+','+(D-1))}}
  for(let y=0;y<H;y++)for(let u=0;u<W;u++)for(let v=0;v<D;v++){const edge=u===0||v===0||u===W-1||v===D-1;if(!edge)continue;if(u===dU&&v===D-1&&y<2)continue;
    const isC=(u===0||u===W-1)&&(v===0||v===D-1);let n=isC?corner:((y%S===S-1)&&top?top:wall);if(!isC&&(y%S)===1&&win.has(u+','+v))n=wn;if(o.noSlab&&!isC&&y===3&&win.has(u+','+v))n=wn;L.push([u,y,v,n])}
  if(o.crenel){for(let u=0;u<W;u++)for(let v=0;v<D;v++){const edge=u===0||v===0||u===W-1||v===D-1;L.push([u,H,v,roof]);if(edge&&(u+v)%2===0)L.push([u,H+1,v,top||wall])}}
  else if(!o.noroof){const K=Math.min((W-1)>>1,o.roofK||9);
    for(let k=0;k<=K;k++){const y=H+k;
      if(k<K){for(let v=0;v<D;v++){L.push([k,y,v,roof]);L.push([W-1-k,y,v,roof])}for(let u=k+1;u<=W-2-k;u++){L.push([u,y,0,top||wall]);L.push([u,y,D-1,top||wall])}}
      else{for(let u=k;u<=W-1-k;u++)for(let v=0;v<D;v++)L.push([u,y,v,roof])}}}
  return L}}
function openGen(o){return()=>{const W=o.W,D=o.D,H=o.H||3,L=[];
  for(let u=0;u<W;u++)for(let v=0;v<D;v++)L.push([u,-1,v,o.floor||'cpath']);
  for(const[u,v]of[[0,0],[W-1,0],[0,D-1],[W-1,D-1]])for(let y=0;y<H;y++)L.push([u,y,v,o.post||'log']);
  for(let u=0;u<W;u++)for(let v=0;v<D;v++)L.push([u,H,v,o.roof||'thatch']);return L}}
/* ---------- shop props (visuals here, behaviour in the shops module) ---------- */
defP('genstore','Store Counter','Shop',2,1,2,{upkeep:1,lvl:2,svc:{t:'market',r:14},job:{k:'shopkeeper',n:1},shop:'general',desc:'A counter with shelves behind it. The shopkeeper sells goods from the town stock.'},[
 bx(0,0,.15,1.9,.8,.5,K.wood),bx(0,.8,.15,2,.08,.65,K.woodD),bx(-.5,.9,.1,.3,.2,.25,K.red),bx(.1,.9,.1,.25,.3,.25,K.cream),bx(.6,.9,.15,.3,.15,.3,K.gold),bx(0,0,-.4,1.9,1.7,.18,K.woodD),bx(-.5,.5,-.3,.5,.1,.3,K.wood),bx(.5,.9,-.3,.5,.1,.3,K.wood),bx(-.5,1.3,-.3,.5,.1,.3,K.wood),bx(.5,.6,-.3,.3,.3,.2,K.blue),bx(-.5,.6,-.3,.3,.3,.2,K.green)]);
defP('taverncounter','Tavern Bar','Shop',3,1,2,{upkeep:2,lvl:3,svc:{t:'social',r:14},job:{k:'tapster',n:1},shop:'tavern',light:1,emit:6,desc:'A bar with kegs behind it. The tapster pours ale and hears every rumour.'},[
 bx(0,0,.2,2.9,.9,.5,K.woodD),bx(0,.9,.2,3,.08,.65,K.wood),bx(-1,.98,.2,.3,.35,.3,K.clay),bx(.9,.98,.2,.28,.25,.28,K.cream),bx(0,0,-.35,.8,.9,.6,K.wood),bx(-1,0,-.35,.8,.9,.6,K.wood),bx(1,0,-.35,.8,.9,.6,K.woodD),bx(0,.9,-.35,.7,.12,.5,K.iron),bx(0,1.4,-.4,.3,.3,.1,K.gold,1)]);
defP('tailorbench','Tailor Bench','Shop',2,1,2,{upkeep:1,lvl:3,svc:{t:'market',r:12},job:{k:'tailor',n:1},shop:'tailor',desc:'Bolts of cloth and a dress form. The tailor sells clothes and mends yours.'},[
 bx(0,0,.2,1.9,.7,.5,K.wood),bx(0,.7,.2,2,.07,.6,K.woodD),bx(-.5,.77,.2,.5,.2,.4,K.red),bx(.1,.77,.2,.4,.25,.4,K.blue),bx(.7,.0,-.4,.35,1.2,.3,K.cream),bx(.7,1.2,-.4,.25,.35,.2,K.cream),bx(-.6,0,-.4,.6,1.4,.3,K.woodD),bx(-.6,.7,-.38,.5,.15,.2,K.green)]);
defP('altar','Chapel Altar','Shop',1,1,2,{upkeep:2,lvl:3,svc:{t:'faith',r:20},job:{k:'priest',n:1},shop:'chapel',light:1,emit:7,desc:'A stone altar with candles. A priest tends the flock, hears worries and blesses.'},[
 bx(0,0,0,.9,.7,.6,K.stone),bx(0,.7,0,1,.08,.7,K.white),bx(-.3,.78,0,.08,.4,.08,K.cream),bx(.3,.78,0,.08,.4,.08,K.cream),bx(-.3,1.18,0,.1,.12,.1,K.flame,1),bx(.3,1.18,0,.1,.12,.1,K.flame,1),bx(0,.78,.05,.3,.04,.2,K.red)]);
defP('constable','Constable Desk','Shop',2,1,2,{upkeep:3,lvl:2,svc:{t:'safety',r:24},job:{k:'constable',n:2},law:1,desc:'The reeve and constables work here. Pay a bounty or give yourself up at the desk.'},[
 bx(0,0,.15,1.9,.8,.5,K.woodD),bx(0,.8,.15,2,.08,.65,K.wood),bx(-.5,.88,.1,.5,.05,.4,K.cream),bx(.5,.88,.15,.2,.3,.2,K.iron),bx(0,0,-.4,1.9,.9,.2,K.iron),bx(-.7,0,-.4,.08,1.6,.08,K.iron),bx(0,0,-.4,.08,1.6,.08,K.iron),bx(.7,0,-.4,.08,1.6,.08,K.iron)]);
defP('noticeboard','Notice Board','Decor',1,1,3,{block:false,cmf:1,desc:'Proclamations and the names of those wanted by the Crown.'},[
 bx(-.4,0,0,.1,2,.1,K.woodD),bx(.4,0,0,.1,2,.1,K.woodD),bx(0,1.0,0,1,.9,.08,K.wood),bx(-.2,1.2,-.05,.3,.4,.02,K.cream),bx(.2,1.1,-.05,.3,.35,.02,K.cream),bx(0,1.9,0,1.1,.12,.2,K.woodD)]);
for(const id of['genstore','taverncounter','tailorbench','altar','constable','noticeboard'])PROP_TYPES[id].parts=PROP_TYPES[id].parts.map(q=>q.slice());
Object.assign(JOBNAME,{shopkeeper:'shopkeeper',tapster:'tapster',tailor:'tailor',priest:'priest',constable:'constable',sawyer:'sawyer'});
Object.assign(JOBACT,{shopkeeper:'Minding the shop',tapster:'Pouring ale',tailor:'Cutting cloth',priest:'Tending the altar',constable:'Keeping the peace'});
/* ---------- plan catalogue ---------- */
const PLAN_LIST=[];
const PLAN_CATS=[['home','Homes'],['dense','Dense'],['work','Workshops'],['shop','Shops'],['office','Offices'],['civic','Civic'],['wild','Wild']];
function defPlan(id,label,cat,W,D,desc,gen,o){defBP(id,label,W,D,desc,gen,Object.assign({mark:[(W>>1),D-1],h:5,cat,fkey:'home',beds:0,tier:1,lv:0,rent:1,lvNeed:0,fin:null,lin:null,lvl:0,needs:[],cust:0,inc:0,zoneKind:1},o||{}));PLAN_LIST.push(BP_DEF[id]);return BP_DEF[id]}
for(const k of['cabin','leanto','tower','palisade']){const d=BP_DEF[k];d.cat='wild';d.fkey=k==='cabin'?'home':'wild';d.tier=1;d.lv=k==='cabin'?-1:0;d.rent=.8;d.beds=k==='cabin'?1:0;d.lin=null;d.lvl=0;d.needs=[];d.cust=0;d.inc=0;d.zoneKind=1;PLAN_LIST.push(d)}
BP_DEF.cabin.cat='home';BP_DEF.cabin.theme='Rustic';BP_DEF.cabin.fin=[['door',2,4,0,0],['bed',1,1,0,0],['hearth',3,1,0,0]];
/* lineages: every kind of building starts humble and levels up in place as land value, services and the town grow */
const LINS={};
function defLin(id,o,levels){const L=Object.assign({id,zone:1,dens:0,fkey:'home',cat:'home',plot:[7,6],name:id},o);L.levels=levels;LINS[id]=L;const[W,D]=L.plot;
  levels.forEach((s,i)=>{const pid=id+(i+1);
    const gen=s.open?openGen({W,D,H:s.H||3,roof:s.roof,floor:s.floor,post:s.post}):boxGen({W,D,F:s.F||1,wall:s.wall,top:s.top,corner:s.corner,roof:s.roof,floor:s.floor,floor2:s.floor2,roofK:L.dens?2:9,crenel:s.crenel,win:s.win,noSlab:s.noSlab});
    const F=s.F||1;
    defPlan(pid,s.n,L.cat,W,D,s.desc,gen,{fkey:L.fkey,beds:s.beds||0,tier:s.tier,lv:s.lvb||0,rent:s.rent||1,lvNeed:s.lv,lin:id,lvl:i,theme:s.theme||L.name,dens:L.dens,F,open:!!s.open,
      h:s.open?(s.H||3)+2:(F*STOREY+(s.crenel?2:(W>>1)+1)),needs:s.needs||[],cust:s.cust||0,inc:s.inc||0,fin:s.fin||null,zoneKind:L.zone})})}
const planId=(lin,lv)=>lin+(lv+1);
/* ---- homes (low density) ---- */
defLin('rustic',{name:'Cottage family',plot:[7,6],zone:1,cat:'home'},[
 {n:'Peasant Hut',lv:0,tier:1,wall:'planks',corner:'log',roof:'thatch',beds:2,rent:.8,lvb:-2,desc:'A rough hut of planks and thatch. Two straw beds. Everyone starts here.'},
 {n:'Cottage',lv:30,tier:2,wall:'plaster',corner:'beam',roof:'thatch',beds:2,rent:1.1,lvb:0,needs:['water'],desc:'A tidy plastered cottage with a warm hearth.'},
 {n:'Timber House',lv:42,tier:3,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',beds:3,rent:1.6,lvb:2,needs:['water','market'],desc:'Plaster and timber under a shingle roof. Three beds, a table and bookshelf.'},
 {n:'Stone House',lv:54,tier:4,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,beds:4,rent:2.2,lvb:4,needs:['water','market','safety'],desc:'Two storeys of stone with a loft above. Four beds.'},
 {n:'Hall House',lv:64,tier:5,wall:'stone_brick',top:'plaster',corner:'beam',roof:'slate',floor:'tfloor',F:2,beds:5,rent:3,lvb:6,win:'glass',needs:['water','market','safety','health'],desc:'A hall house with glass windows and banners. Five beds. Merchants and scholars live here.'}]);
defLin('estate',{name:'Estate family',plot:[9,8],zone:1,cat:'home'},[
 {n:'Gentry House',lv:56,tier:4,wall:'plaster',top:'plaster',corner:'stone_brick',roof:'shingle',floor:'tfloor',F:2,beds:5,rent:2.6,lvb:6,needs:['water','market','safety','health'],desc:'A gentry house with a wide hall. Five beds. Raises land value around it.'},
 {n:'Manor',lv:66,tier:5,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,beds:6,rent:3.4,lvb:9,win:'glass',needs:['water','market','safety','health','faith'],desc:'A proper stone manor with glass windows. Six beds. Lifts the whole neighbourhood.'},
 {n:'Great Manor',lv:76,tier:6,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,beds:8,rent:4.4,lvb:12,win:'glass',needs:['water','market','safety','health','faith','learn'],desc:'Three storeys of brick and stone for a wealthy household. Eight beds.'},
 {n:'Chateau',lv:86,tier:7,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,crenel:true,beds:10,rent:6,lvb:16,win:'glass',needs:['water','market','safety','health','faith','learn'],desc:'A castle fit for a duke. Crenellated roof, glass windows, ten beds. The mark of a true kingdom.'}]);
/* ---- homes (high density) ---- */
defLin('row',{name:'Row house family',plot:[5,7],zone:6,dens:1,cat:'dense'},[
 {n:'Row House',lv:0,tier:2,wall:'planks',corner:'log',roof:'thatch',F:2,beds:4,rent:.8,lvb:-1,needs:['water'],desc:'A narrow two storey house built wall to wall. Four beds in a tight plot.'},
 {n:'Townhouse',lv:34,tier:3,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',F:3,beds:6,rent:1,lvb:0,needs:['water','health'],desc:'Three storeys of plaster and timber. Six beds. Needs water and a healer nearby.'},
 {n:'Merchant Terrace',lv:46,tier:4,wall:'stone_brick',top:'plaster',corner:'beam',roof:'slate',floor:'tfloor',F:3,beds:6,rent:1.4,lvb:3,needs:['water','health','safety'],desc:'A stone fronted terrace with a counting room. Six beds and better rents.'},
 {n:'Patrician Terrace',lv:60,tier:6,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,beds:6,rent:2.2,lvb:6,win:'glass',needs:['water','health','safety','refuse'],desc:'Brick terraces with glass windows for the rich of the city. Six beds.'}]);
defLin('flats',{name:'Tenement family',plot:[7,7],zone:6,dens:2,cat:'dense'},[
 {n:'Tenement',lv:0,tier:3,wall:'planks',corner:'log',roof:'thatch',F:3,beds:8,rent:.7,lvb:-3,needs:['water','health'],desc:'Crowded stacked rooms. Eight beds. Noisy and a fire risk. Needs a healer and a well.'},
 {n:'Burgher Block',lv:40,tier:4,wall:'plaster',top:'beam',corner:'beam',roof:'shingle',F:4,beds:12,rent:.9,lvb:-2,needs:['water','health','safety'],desc:'Four storeys of timber and plaster. Twelve beds.'},
 {n:'Guildhall Flats',lv:52,tier:5,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:4,beds:12,rent:1.1,lvb:0,needs:['water','health','safety','refuse'],desc:'Stone flats owned by the guilds. Twelve beds, cleaner and quieter.'},
 {n:'Spire Tower',lv:64,tier:6,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:4,crenel:true,beds:14,rent:1.4,lvb:2,win:'glass',needs:['water','health','safety','refuse','faith'],desc:'The tallest homes in the realm, crowned with battlements. Fourteen beds.'}]);
/* ---- workshops ---- */
defLin('timber',{name:'Timber works',plot:[7,6],zone:3,fkey:'lumber',cat:'work'},[
 {n:'Lumber Camp',lv:0,tier:1,open:true,roof:'thatch',floor:'path',lvb:-2,inc:0,fin:[['chop',2,1,0,0],['chop',1,2,0,0],['barrel',4,1,0,0],['hay',4,3,0,0]],desc:'An open shed with chopping blocks. Two woodcutters work here.'},
 {n:'Sawmill',lv:28,tier:2,wall:'planks',corner:'log',roof:'thatch',floor:'path',lvb:-2,inc:3,needs:['water'],fin:[['chop',1,1,0,0],['chop',3,1,0,0],['chop',2,3,0,0],['barrel',5,1,0,0],['hay',5,3,0,0]],desc:'A walled sawmill with room for three woodcutters. Sawn planks fetch a coin or two.'},
 {n:"Carpenters' Hall",lv:46,tier:4,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',floor:'path',lvb:0,inc:8,needs:['water','safety'],fin:[['chop',1,1,0,0],['chop',3,1,0,0],['chop',2,3,0,0],['chop',5,3,0,0],['barrel',5,1,0,0],['banner',1,4,0,0]],desc:'A guild hall of master carpenters. Four woodcutters and steady coin.'},
 {n:'Royal Timberworks',lv:64,tier:6,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:1,lvb:2,inc:16,win:'glass',needs:['water','safety','refuse'],fin:[['chop',1,1,0,0],['chop',3,1,0,0],['chop',5,1,0,0],['chop',2,3,0,0],['chop',4,3,0,0],['banner',1,4,0,0],['banner',5,4,0,0]],desc:'Shipwrights and carpenters to the Crown. Five woodcutters and rich contracts.'}]);
defLin('stone',{name:'Stoneworks',plot:[7,6],zone:3,fkey:'quarry',cat:'work'},[
 {n:'Stone Yard',lv:0,tier:2,open:true,roof:'thatch',floor:'path',lvb:-2,fin:[['quarry',1,1,0,0],['quarry',3,1,0,0],['barrel',5,2,0,0]],desc:'An open shed for cutting stone. Two masons work here.'},
 {n:"Masons' Lodge",lv:34,tier:3,wall:'plaster',corner:'stone_brick',roof:'shingle',floor:'path',lvb:-1,inc:4,needs:['water'],fin:[['quarry',1,1,0,0],['quarry',3,1,0,0],['quarry',5,1,0,0],['barrel',5,3,0,0]],desc:'A lodge for masons with three work benches.'},
 {n:'Cathedral Works',lv:50,tier:5,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',lvb:1,inc:10,needs:['water','safety'],fin:[['quarry',1,1,0,0],['quarry',3,1,0,0],['quarry',5,1,0,0],['banner',1,4,0,0]],desc:'Master masons carve for the great church. Good coin.'},
 {n:'Royal Quarry Office',lv:66,tier:7,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:1,win:'glass',lvb:2,inc:18,needs:['water','safety','refuse'],fin:[['quarry',1,1,0,0],['quarry',3,1,0,0],['quarry',5,1,0,0],['banner',1,4,0,0],['banner',5,4,0,0]],desc:'The Crown\'s quarry office. Rich contracts for stone.'}]);
defLin('forge',{name:'Forges',plot:[6,6],zone:3,fkey:'forge',cat:'work'},[
 {n:'Forge Shed',lv:24,tier:2,open:true,roof:'thatch',floor:'path',lvb:-3,inc:3,fin:[['smithy',2,2,0,0],['barrel',0,0,0,0]],desc:'A shed with an anvil and forge. Hot, loud and smoky.'},
 {n:'Smithy Hall',lv:38,tier:3,wall:'stone_brick',corner:'stone_brick',roof:'shingle',floor:'path',lvb:-3,inc:7,needs:['water','safety'],fin:[['smithy',1,1,0,0],['smithy',3,1,0,0],['barrel',1,4,0,0]],desc:'A stone smithy with two forges. Good coin, heavy smoke.'},
 {n:"Armourers' Guild",lv:52,tier:5,wall:'stone_brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',lvb:-1,inc:14,needs:['water','safety','refuse'],fin:[['smithy',1,1,0,0],['smithy',3,1,0,0],['banner',1,4,0,0]],desc:'Master armourers. Steady coin from knights and the Crown.'},
 {n:'Royal Armoury',lv:68,tier:7,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:1,win:'glass',lvb:0,inc:24,needs:['water','safety','refuse','faith'],fin:[['smithy',1,1,0,0],['smithy',3,1,0,0],['banner',1,4,0,0],['banner',4,4,0,0]],desc:'The Crown\'s armoury. Rich contracts and a lot of smoke.'}]);
/* ---- shops ---- */
defLin('general',{name:'General trade',plot:[7,5],zone:4,fkey:'stall',cat:'shop'},[
 {n:'Merchant Stalls',lv:0,tier:1,open:true,roof:'shingle',floor:'cpath',lvb:2,inc:0,fin:[['market',1,1,0,0],['market',4,1,0,0],['barrel',0,2,0,0],['banner',6,1,0,0]],desc:'Open market stalls under a shingle roof. A merchant sells here.'},
 {n:'General Store',lv:30,tier:2,wall:'plaster',corner:'beam',roof:'thatch',floor:'planks',lvb:3,inc:2,needs:['safety'],cust:6,fin:[['genstore',2,1,0,2],['shelf',5,1,0,2],['barrel',1,3,0,0],['hay',5,3,0,0],['torch',3,3,0,0]],desc:'A shop with a counter, shelves and a shopkeeper. Sells goods from the stockpile.'},
 {n:'Merchant House',lv:42,tier:3,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',floor:'planks',F:2,lvb:4,inc:5,needs:['safety','water'],cust:12,fin:[['genstore',2,1,0,2],['genstore',4,1,0,2],['shelf',1,3,0,0],['barrel',5,3,0,0],['chest',2,2,4,0],['rug',3,2,4,0]],desc:'A two storey shop with a merchant family above and two counters below.'},
 {n:'Grand Emporium',lv:58,tier:5,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,win:'glass',lvb:6,inc:12,needs:['safety','water','faith'],cust:18,fin:[['genstore',1,1,0,2],['genstore',4,1,0,2],['market',2,3,0,0],['banner',1,3,0,0],['banner',5,3,0,0],['rug',2,2,4,0]],desc:'Brick arcades and glass windows. Foreign cloth, spices and a queue at the door.'},
 {n:'Royal Exchange',lv:76,tier:7,wall:'stone_brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,crenel:true,win:'glass',lvb:10,inc:24,needs:['safety','water','faith','learn'],cust:24,fin:[['genstore',1,1,0,2],['genstore',4,1,0,2],['market',2,3,0,0],['banner',1,3,0,0],['banner',5,3,0,0]],desc:'Where the kingdom\'s merchants meet. The finest address in the realm.'}]);
defLin('tavern',{name:'Taverns',plot:[8,6],zone:4,fkey:'stall',cat:'shop'},[
 {n:'Ale Hut',lv:30,tier:2,open:true,roof:'thatch',floor:'path',lvb:1,inc:1,cust:6,fin:[['keg',2,1,0,0],['keg',5,1,0,0],['barrel',1,3,0,0],['hay',6,3,0,0]],desc:'Kegs under a thatch roof. The cheapest place to hear gossip.'},
 {n:'Tavern',lv:38,tier:3,wall:'plaster',corner:'beam',roof:'thatch',floor:'planks',lvb:2,inc:4,needs:['safety'],cust:10,fin:[['taverncounter',2,1,0,2],['table',2,3,0,0],['chair',1,3,0,0],['chair',4,3,0,0],['table',5,3,0,0],['stool',6,3,0,0],['torch',6,1,0,0]],desc:'A bar, tables and a roaring fire. The tapster knows everyone\'s business.'},
 {n:'Inn',lv:50,tier:4,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',floor:'planks',F:2,lvb:3,inc:9,needs:['safety','water'],cust:14,fin:[['taverncounter',2,1,0,2],['table',2,3,0,0],['table',5,3,0,0],['chair',1,3,0,0],['rug',3,2,4,0],['chest',1,1,4,0]],desc:'Rooms for travellers upstairs and a busy bar below.'},
 {n:'Grand Hostel',lv:64,tier:6,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,win:'glass',lvb:5,inc:18,needs:['safety','water','faith'],cust:20,fin:[['taverncounter',1,1,0,2],['taverncounter',4,1,0,2],['table',2,3,0,0],['table',5,3,0,0],['banner',1,4,0,0],['banner',6,4,0,0]],desc:'Minstrels, feasts and foreign guests. A jewel of the town.'}]);
defLin('tailor',{name:'Tailors',plot:[6,5],zone:4,fkey:'stall',cat:'shop'},[
 {n:'Seamstress Stall',lv:34,tier:3,open:true,roof:'thatch',floor:'cpath',lvb:1,inc:1,cust:6,fin:[['tailorbench',2,1,0,2],['barrel',0,2,0,0]],desc:'Bolts of cloth under a thatch awning.'},
 {n:"Tailor's Shop",lv:44,tier:3,wall:'plaster',corner:'beam',roof:'shingle',floor:'planks',lvb:2,inc:4,needs:['safety'],cust:10,fin:[['tailorbench',2,1,0,2],['chest',1,3,0,0],['shelf',4,1,0,2],['torch',4,3,0,0]],desc:'A tailor who sells and mends clothes. Better clothes raise how people see you.'},
 {n:'Atelier',lv:58,tier:5,wall:'plaster',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,win:'glass',lvb:4,inc:10,needs:['safety','water'],cust:14,fin:[['tailorbench',1,1,0,2],['tailorbench',3,1,0,2],['rug',2,2,4,0],['banner',4,3,0,0]],desc:'A fashionable atelier with glass windows and fine silks.'},
 {n:'Royal Couturier',lv:74,tier:7,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,crenel:true,win:'glass',lvb:7,inc:20,needs:['safety','water','faith'],cust:20,fin:[['tailorbench',1,1,0,2],['tailorbench',3,1,0,2],['banner',1,3,0,0],['banner',4,3,0,0]],desc:'Dressmakers to the court. Nobles wait for their fittings.'}]);
defLin('apothecary',{name:'Apothecaries',plot:[6,5],zone:4,fkey:'stall',cat:'shop'},[
 {n:'Herb Stall',lv:30,tier:2,open:true,roof:'thatch',floor:'path',lvb:1,inc:0,cust:4,fin:[['herbalist',2,1,0,2]],desc:'Bundles of herbs and a healer. Covers sickness nearby.'},
 {n:'Apothecary',lv:42,tier:3,wall:'plaster',corner:'beam',roof:'shingle',floor:'planks',lvb:2,inc:3,needs:['safety'],cust:8,fin:[['herbalist',2,1,0,2],['shelf',1,1,0,2],['barrel',4,3,0,0]],desc:'Jars, powders and a trained healer.'},
 {n:"Physician's Hall",lv:56,tier:5,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,lvb:4,inc:8,needs:['safety','water','refuse'],cust:12,fin:[['herbalist',1,1,0,2],['herbalist',3,1,0,2],['shelf',4,3,0,0]],desc:'Two healers and a ward of beds for the sick.'},
 {n:'Royal Infirmary',lv:72,tier:7,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,win:'glass',lvb:6,inc:14,needs:['safety','water','refuse','faith'],cust:16,fin:[['herbalist',1,1,0,2],['herbalist',3,1,0,2],['banner',4,3,0,0]],desc:'The kingdom\'s finest physicians.'}]);
/* ---- faith ---- */
defLin('chapel',{name:'Faith',plot:[6,7],zone:4,fkey:'stall',cat:'civic'},[
 {n:'Shrine Hut',lv:26,tier:2,open:true,roof:'thatch',floor:'path',lvb:2,inc:0,fin:[['shrine',2,2,0,0]],desc:'A roofed wayside shrine. Calm for the folk nearby.'},
 {n:'Chapel',lv:40,tier:3,wall:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',lvb:3,inc:1,fin:[['altar',2,1,0,2],['torch',1,3,0,0],['torch',4,3,0,0]],desc:'A small stone chapel with a priest. Blesses the village.'},
 {n:'Church',lv:54,tier:5,wall:'stone_brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:2,noSlab:true,win:'glass',lvb:6,inc:3,needs:['water'],fin:[['altar',2,1,0,2],['altar',3,1,0,2],['banner',1,3,0,0],['banner',4,3,0,0]],desc:'A tall church with glass windows and two priests.'},
 {n:'Cathedral',lv:70,tier:7,wall:'stone_brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,noSlab:true,crenel:true,win:'glass',lvb:10,inc:8,needs:['water','safety'],fin:[['altar',2,1,0,2],['altar',3,1,0,2],['banner',1,3,0,0],['banner',4,3,0,0],['banner',1,5,0,0],['banner',4,5,0,0]],desc:'Spires of stone and coloured glass. The soul of a kingdom.'}]);
/* ---- high density market (dark blue) ---- */
defLin('bazaar',{name:'Merchant row',plot:[7,6],zone:7,dens:1,fkey:'stall',cat:'shop'},[
 {n:'Covered Market',lv:0,tier:3,wall:'planks',corner:'beam',roof:'shingle',floor:'cpath',F:2,lvb:2,inc:6,cust:14,needs:['safety'],fin:[['genstore',1,1,0,2],['genstore',4,1,0,2],['barrel',1,3,0,0],['banner',5,3,0,0]],desc:'Two storeys of stalls under one roof. Busy, loud and full of bargains.'},
 {n:'Merchant Hall',lv:44,tier:4,wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',floor:'planks',F:3,lvb:3,inc:12,cust:20,needs:['safety','water'],fin:[['genstore',1,1,0,2],['genstore',4,1,0,2],['shelf',1,3,0,0],['barrel',5,3,0,0]],desc:'Three floors of merchants selling cloth, spice and ironware.'},
 {n:'Trade Arcade',lv:56,tier:5,wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,win:'glass',lvb:5,inc:20,cust:26,needs:['safety','water','refuse'],fin:[['genstore',1,1,0,2],['genstore',4,1,0,2],['banner',1,3,0,0],['banner',5,3,0,0]],desc:'A stone arcade with glass shopfronts. The busiest street in town.'},
 {n:'Grand Bazaar',lv:70,tier:6,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:4,crenel:true,win:'glass',lvb:7,inc:32,cust:34,needs:['safety','water','refuse','faith'],fin:[['genstore',1,1,0,2],['genstore',4,1,0,2],['banner',1,3,0,0],['banner',5,3,0,0]],desc:'Four storeys of trade from every corner of the world.'}]);
/* ---- offices (baby blue): the medieval office is the guild and the counting house ---- */
defP('ledger','Clerk Desk','Shop',2,1,2,{upkeep:1,lvl:3,job:{k:'clerk',n:2},desc:'A slanted writing desk with ledgers, wax seals and a quill. Clerks keep the accounts of the realm.'},[
 bx(0,0,.1,1.8,.75,.6,K.woodD),bx(0,.75,.1,1.9,.06,.7,K.wood),bx(-.5,.81,.1,.5,.06,.4,K.cream),bx(.3,.81,.15,.35,.12,.3,K.red),bx(.6,.81,0,.04,.3,.04,K.white),bx(0,0,-.45,.5,.5,.4,K.wood),bx(0,.5,-.6,.5,.6,.08,K.wood)]);
PROP_TYPES.ledger.parts=PROP_TYPES.ledger.parts.map(q=>q.slice());
Object.assign(JOBNAME,{clerk:'clerk'});Object.assign(JOBACT,{clerk:'Keeping the ledgers'});
defLin('guild',{name:'Guild offices',plot:[7,6],zone:8,fkey:'stall',cat:'office'},[
 {n:"Scrivener's Office",lv:0,tier:3,wall:'plaster',corner:'beam',roof:'shingle',floor:'planks',lvb:3,inc:8,needs:['safety'],fin:[['ledger',1,1,0,2],['ledger',4,1,0,2],['shelf',1,3,0,0],['torch',5,3,0,0]],desc:'Scribes write letters, deeds and contracts for coin. Quiet, clean work that lifts land value.'},
 {n:'Counting House',lv:42,tier:4,wall:'stone_brick',top:'plaster',corner:'beam',roof:'slate',floor:'planks',F:2,lvb:4,inc:16,needs:['safety','learn'],fin:[['ledger',1,1,0,2],['ledger',4,1,0,2],['chest',1,3,0,0],['shelf',4,3,0,0]],desc:'Bankers and money changers count the town\'s fortune. Needs a scribe or school nearby.'},
 {n:'Guild Hall',lv:56,tier:5,wall:'stone_brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,win:'glass',lvb:6,inc:26,needs:['safety','learn','water'],fin:[['ledger',1,1,0,2],['ledger',4,1,0,2],['banner',1,3,0,0],['banner',5,3,0,0]],desc:'The masters of the guilds meet here and set the price of everything.'},
 {n:'Royal Chancery',lv:72,tier:6,wall:'brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',F:3,crenel:true,win:'glass',lvb:9,inc:40,needs:['safety','learn','water','faith'],fin:[['ledger',1,1,0,2],['ledger',4,1,0,2],['banner',1,3,0,0],['banner',5,3,0,0]],desc:'The Crown\'s writing office. Charters and laws for the whole kingdom are sealed here.'}]);

const PLAN_BY_CAT=c=>PLAN_LIST.filter(p=>p.cat===c);
/* ---------- costs and materials ---------- */
function bpPlanCost(id,eff){const c=bpCost(id);if(eff)for(const k in c)c[k]=Math.max(1,Math.round(c[k]*eff));return c}
const SEAL={planks:1,thatch:1};
function stockTake(it){ // take one unit for the town builders, converting raw stock when needed
  if(isCreative()||S.buildCost==='free'||S.cheatBuild)return true;
  if((town.stock[it]||0)>=1){stockAdd(it,-1);return true}
  if(it==='planks'){if((town.sawn||0)>=1){town.sawn--;return true}if((town.stock.log||0)>=1){stockAdd('log',-1);town.sawn=(town.sawn||0)+1;return true}}
  if(it==='stake'){if((town.stakeP||0)>=1){town.stakeP--;return true}if((town.stock.log||0)>=1){stockAdd('log',-1);town.stakeP=(town.stakeP||0)+1;return true}}
  if(it==='thatch'){if((town.thatchP||0)>=1){town.thatchP--;return true}if((town.stock.wheat||0)>6){stockAdd('wheat',-1);town.thatchP=(town.thatchP||0)+1;return true}if((town.stock.log||0)>=1){stockAdd('log',-1);town.thatchP=(town.thatchP||0)+1;return true}}
  return false}
/* ---------- lots <-> plans ---------- */
const bpOfLot=l=>l&&l.bpid?bps.find(b=>b.id===l.bpid):null;
const bpRotOfLot=lot=>(4-lot.rot)&3;
function planFoot(bp){const d=BP_DEF[bp.type];const[w,h]=bpDims(d,bp.rot);return{x0:bp.x0,z0:bp.z0,w,h}}
function lotForBP(bp,o){const d=BP_DEF[bp.type];const[w,h]=bpDims(d,bp.rot);
  const lot=Object.assign({id:lotSeq++,kind:d.zoneKind||1,x:bp.x0,z:bp.z0,W:d.W,D:d.D,rot:(4-bp.rot)&3,y:bp.base-1,props:[],state:'site',t:0,name:d.label,key:d.fkey,plan:d.id,lin:d.lin,lvl:d.lvl,level:d.rent,doorU:d.W>>1,bpid:bp.id,auto:!!bp.auto,manual:!bp.auto,road:null},o||{});
  lots.push(lot);for(const[x,z]of lotCells(lot))lotAt[x+z*SX]=lot.id;ovDirty=true;return lot}
function bpMarkerFor(bp){const d=BP_DEF[bp.type];const f=planFoot(bp);const ring=[];
  for(let x=f.x0-1;x<=f.x0+f.w;x++)for(let z=f.z0-1;z<=f.z0+f.h;z++){if(x>=f.x0&&x<f.x0+f.w&&z>=f.z0&&z<f.z0+f.h)continue;ring.push([x,z])}
  const dc=bpWorld(bp,d.W>>1,d.D-1);ring.sort((a,b)=>Math.hypot(a[0]-dc[0],a[1]-dc[1])-Math.hypot(b[0]-dc[0],b[1]-dc[1]));
  for(const[x,z]of ring){const g=groundY(x,z);if(g<SEA)continue;if(roadG[x+z*SX])continue;if(canPlaceProp(PROP_TYPES.bpmark,x,g+1,z,0)===null){const p=addProp('bpmark',x,g+1,z,0,{bpid:bp.id,lot:bp.lot||0});bp.mark=p.id;return true}}return false}
function makeBP(id,rot,x0,z0,base,extra){const bp=Object.assign({id:bpSeq++,type:id,rot,x0,z0,base,done:[],auto:false,acc:{},upg:false},extra||{});bp.list=bpBuildList(id,rot,x0,z0,base);bp.done=bp.list.map(()=>0);return bp}
/* start a lot from the zoned growth */
function startPlanLot(lot,id){const d=BP_DEF[id];lot.id=lotSeq++;lot.state='site';lot.t=0;lot.name=d.label;lot.key=d.fkey;lot.plan=id;lot.lin=d.lin;lot.lvl=d.lvl;lot.level=d.rent;lot.auto=true;lot.props=lot.props||[];lot.doorU=d.W>>1;flattenLot(lot);lots.push(lot);
  const cells=lotCells(lot);let x0=1e9,z0=1e9;for(const[x,z]of cells){x0=Math.min(x0,x);z0=Math.min(z0,z)}
  const bp=makeBP(id,bpRotOfLot(lot),x0,z0,lot.y+1,{auto:true,lot:lot.id});lot.bpid=bp.id;bps.push(bp);bpVer++;bpMarkerFor(bp);ovDirty=true;toast('grow','Builders have started a '+d.label+'.',3500);return bp}
/* ---------- doorsteps: the ground outside a door is always one easy step from the floor ---------- */
function doorStep(lot,d){if(!lot||d.open)return;const u=lot.doorU??(d.W>>1);for(let k=0;k<3;k++){const c=lw(lot,u,d.D+k);if(!c)return;const[x,z]=c;if(x<1||z<1||x>=SX-1||z>=SZ-1)return;const g=groundY(x,z);if(g<0)return;
  const want=lot.y-k;if(Math.abs(g-want)<=1&&k>0)return;
  if(g<want-1){for(let y=g+1;y<=want-1;y++)setBlock(x,y,z,BID.cobble)}else if(g>want+1){for(let y=want+1;y<=g;y++){const b=world[IDX(x,y,z)];if(b&&(GROUNDB.has(b)||VEG.has(b)||b===BID.cobble))setBlock(x,y,z,AIR)}}}}
/* ---------- households: NPC homes are closed buildings with a resident count, like Cities: Skylines ---------- */
defP('household','Household','Hidden',1,1,1,{block:false,desc:'The family that lives here.'},[]);
defP('housedoor','Front Door','Hidden',1,1,2,{block:true,desc:'A closed front door. A family lives here.'},PROP_TYPES.door.parts.map(q=>q.slice()));
const HOUSE_ROOM={ok:true,leak:false,size:0,cells:new Set(),cmf:6,beds:1,warm:true,light:true};
function houseRoom(p){const l=p.lot?lotOf(p.lot):null;const d=l&&BP_DEF[l.plan];const lv=d?d.lvl||0:0;const r=p._room||(p._room={ok:true,leak:false,size:0,cells:new Set(),beds:1,warm:true,light:true});r.cmf=6+lv*3-(d&&d.dens?d.dens*2:0);return r}
function lotAnchor(lot){return props.find(p=>p.tid==='household'&&p.lot===lot.id)}
function homeCap(p){const l=p.lot?lotOf(p.lot):null;const d=l&&BP_DEF[l.plan];return d&&d.beds?d.beds:(p.cap||2)}
function closeHouse(bp,d,lot){if(!props.some(p=>p.tid==='housedoor'&&p.lot===lot.id))bpProp2(bp,'housedoor',d.W>>1,d.D-1,0,0);
  let a=lotAnchor(lot);if(!a){a=bpProp2(bp,'household',d.W>>1,d.D-2,0,0)||bpProp2(bp,'household',d.W>>1,d.D-3,0,0)}if(a){a.room=houseRoom(a);a.cap=d.beds}}
function residentsOf(lot){return villagers().filter(e=>{const b=propById(e.v.home);return b&&b.lot===lot.id})}
function assignHomes(){const V=villagers(),cap=new Map(),family=new Set(homeFamily65());let total=0;
  const home=familyHouse65(),familyBed=familyBed65(home);let privateId=0;
  for(const p of props){if(p.tid==='household'){const l=p.lot?lotOf(p.lot):null;if(!l||l.state!=='done'||l.player)continue;p.room=houseRoom(p);const c=homeCap(p);cap.set(p.id,c);total+=c}
    else if(p.tid==='bed'&&p.room&&p.room.ok){const l=p.lot?lotOf(p.lot):null;if(l&&l.player)continue;cap.set(p.id,1);total++}}
  if(familyBed){privateId=familyBed.id;const c=Math.max(family.size,Math.max(1,(BP_DEF[home.plan]?.beds||2)-1));cap.set(privateId,c);familyBed.room=houseRoom(familyBed);
    for(const e of family)if(e.v.home!==privateId){if(e.v.sleeping||e.v.inside)wake(e);e.v.home=privateId;e.v.gk=null;e.v.path=null;e.v.cur=null}}
  const allowed=(e,id)=>id!==privateId||family.has(e),used=new Map();
  for(const e of V){const id=e.v.home;if(id&&cap.has(id)&&allowed(e,id)&&(used.get(id)||0)<cap.get(id)){used.set(id,(used.get(id)||0)+1)}else{if(e.v.home&&(e.v.inside||e.v.sleeping))wake(e);e.v.home=null}}
  for(const e of V){if(e.v.home)continue;for(const[id,c]of cap){if(allowed(e,id)&&(used.get(id)||0)<c){e.v.home=id;used.set(id,(used.get(id)||0)+1);break}}}
  town.beds=total+(privateId?cap.get(privateId):0);town.free=Math.max(0,total-V.filter(e=>e.v.home&&e.v.home!==privateId).length)}
function lotBP(lot){const cells=lotCells(lot);let x0=1e9,z0=1e9;for(const[x,z]of cells){x0=Math.min(x0,x);z0=Math.min(z0,z)}return{type:lot.plan,rot:bpRotOfLot(lot),x0,z0,base:lot.y+1,lot:lot.id}}
function makePlayerHome(lot){lot.owner='player';lot.use='live';const d=BP_DEF[lot.plan];if(!d)return;
  for(const e of residentsOf(lot)){if(e.v.inside||e.v.sleeping)wake(e);e.v.home=null}
  for(const p of props.filter(p=>p.lot===lot.id&&(p.tid==='household'||p.tid==='housedoor')))removeProp(p,false);
  lot.player=true;furnishHome(lotBP(lot),d);const hd=homeDoor({lot:lot.id,cx:lot.x,cz:lot.z,y:lot.y+1});if(hd)spawnPt={x:hd.x+.5,y:hd.y,z:hd.z+.5};
  town.anaVer=-1;worldVer++;assignHomes();sfx.chime();toast('myhome','This '+d.label+' is your home now. Furnish and rebuild it with the Build tools, and sleep in its bed.',5000);crier('The steward has taken a '+d.label+'.')}
function giveBackHome(lot){const d=BP_DEF[lot.plan];if(!d)return;for(const p of props.filter(p=>p.lot===lot.id&&p.tid!=='bpmark'))removeProp(p,false);lot.player=false;closeHouse(lotBP(lot),d,lot);town.anaVer=-1;assignHomes()}
/* ---------- finishing ---------- */
function bpProp2(bp,id,u,v,y,er){const t=PROP_TYPES[id],d=BP_DEF[bp.type];er=er||0;const[pw,pd]=propRotDims(t,er);
  const a=rotUV(u,v,d.W,d.D,bp.rot),b=rotUV(u+pw-1,v+pd-1,d.W,d.D,bp.rot);const x=bp.x0+Math.min(a[0],b[0]),z=bp.z0+Math.min(a[1],b[1]);const rot=(bp.rot+er)&3;
  if(canPlaceProp(t,x,bp.base+y,z,rot)!==null)return null;const p=addProp(id,x,bp.base+y,z,rot,{lot:bp.lot||0});const l=bp.lot?lotOf(bp.lot):null;if(l)l.props.push(p.id);return p}
/* every building keeps a walkway clear: an aisle from the door, the row inside the door, and the stairs landing.
   Furniture never goes on it, and every bed must touch it, so villagers can always reach their beds. */
function walkway(d,floor){const W=d.W,D=d.D,dU=d.W>>1,R=new Set(),k=(u,v)=>u+','+v;const su=(floor%2===0)?1:W-2,inn=su===1?2:W-3;
  const link=(a,b)=>{for(let u=Math.min(a,b);u<=Math.max(a,b);u++)R.add(k(u,1))};
  if(floor===0){for(let v=1;v<=D-2;v++)R.add(k(dU,v));for(let u=1;u<=W-2;u++)R.add(k(u,D-2));if((d.F||1)>1)link(inn,dU)}
  else{const ps=((floor-1)%2===0)?1:W-2,pin=ps===1?2:W-3;for(let v=1;v<=D-2;v++)R.add(k(pin,v));for(let u=1;u<=W-2;u++)R.add(k(u,D-2));if(floor<(d.F||1)-1)link(inn,pin)}
  return R}
function fpCells(id,u,v,er){const t=PROP_TYPES[id];const[pw,pd]=propRotDims(t,er||0);const c=[];for(let a=0;a<pw;a++)for(let b2=0;b2<pd;b2++)c.push([u+a,v+b2]);return c}
function placeClear(bp,id,u,v,y,er,R){if(fpCells(id,u,v,er).some(([a,b2])=>R.has(a+','+b2)))return null;return bpProp2(bp,id,u,v,y,er)}
function touchesWalk(id,u,v,er,R){return fpCells(id,u,v,er).some(([a,b2])=>R.has((a+1)+','+b2)||R.has((a-1)+','+b2)||R.has(a+','+(b2+1))||R.has(a+','+(b2-1)))}
function furnishHome(bp,d){const W=d.W,D=d.D,F=d.F||1,S=STOREY;let beds=0;
  bpProp2(bp,'door',d.W>>1,D-1,0,0);
  const R0=walkway(d,0);
  placeClear(bp,'hearth',W-3>=3?3:2,1,0,2,R0)||placeClear(bp,'hearth',2,1,0,2,R0);
  if(W>=9){placeClear(bp,'shelf',W-2,1,0,2,R0);placeClear(bp,'table',W-3,D-4,0,0,R0)&&placeClear(bp,'chair',W-4,D-4,0,0,R0)}
  const want=d.beds;
  for(let f=0;f<F&&beds<want;f++){const y=f*S;const R=walkway(d,f);const per=Math.ceil((want-beds)/(F-f));let placed=0;
    const cands=[];for(let v=1;v<=D-2;v++)for(let u=1;u<=W-2;u++)cands.push([u,v]);
    cands.sort((p,q)=>edgeDist(p,W,D)-edgeDist(q,W,D)||p[1]-q[1]);
    for(const[u,v]of cands){if(placed>=per)break;for(const er of[0,1]){if(!touchesWalk('bed',u,v,er,R))continue;const p=placeClear(bp,'bed',u,v,y,er,R);if(p){placed++;beds++;break}}}
    if(f>0)placeClear(bp,'torch',W>>1,D-2,y,0,new Set())}
  if(beds<want){const lot=bp.lot?lotOf(bp.lot):null;if(lot)lot.bedsShort=want-beds}}
const edgeDist=([u,v],W,D)=>Math.min(u-1,v-1,W-2-u,D-2-v);
function planFinish(bp){const d=BP_DEF[bp.type];const lot=bp.lot?lotOf(bp.lot):null;
  if(lot&&!bp.auto&&!bp.upg&&d.beds&&!lots.some(l=>l.player))lot.player=true;
  if(d.beds&&lot&&!lot.player&&d.cat!=='wild'){closeHouse(bp,d,lot)}else if(d.fin){finishContents66(bp,d,lot)}else if(d.beds)furnishHome(bp,d);
  if(d.postFin)d.postFin(bp,d,lot);
  if(bp.type==='tower'){const[x,z]=bpWorld(bp,5,1);bp.svc=addProp('tower_svc',x,bp.base+5,z,0).id}
  if(lot&&!d.open)doorStep(lot,d);
  if(lot){lot.state='done';lot.t=0;lot.upg=false;lot.level=d.rent;lot.lvl=d.lvl;lot.name=d.label;lot.plan=d.id;town.builtLots=(town.builtLots||0)+1;G.lot=1;toast('built',d.label+' is finished.',3500)}
  town.anaVer=-1;worldVer++;ovDirty=true;if(lot)crier(d.label+' is finished'+(d.beds?' ('+d.beds+' beds).':'.'))}
/* ---------- builders ---------- */
function crewN(bp){let n=0;if(bp.crew)for(const k in bp.crew)if(town.simT-bp.crew[k]<2)n++;return n}
function placeOne(bp,i){const[x,y,z,b]=bp.list[i];if(y<1||y>=SY-1){bp.done[i]=1;return true}
  if(b===AIR){const cur=get(x,y,z);if(cur&&cur!==WATER)setBlock(x,y,z,AIR);bp.done[i]=1;return true}
  const cur=get(x,y,z);if(cur===b){bp.done[i]=1;return true}
  if(B[b].solid&&overlapsPlayer(x,y,z))return null;
  const pr=pcell.get(IDX(x,y,z));if(pr&&pr.tid!=='bpmark')return null;
  setBlock(x,y,z,b);bp.done[i]=1;return true}
function constructTick(dt){town.simT=(town.simT||0)+dt;town.siteN=0;
  if(S.cheatBuild){for(const bp of bps.slice()){if(!bp.auto||!bp.list)continue;for(let i=0;i<bp.list.length;i++)if(!bp.done[i]){if(placeOne(bp,i)===null)bp.done[i]=1}bpFinish(bp)}}
  for(const bp of bps.slice()){if(!bp.auto)continue;if(!bp.list||bpLeft(bp)===0){bpFinish(bp);continue}
    town.siteN++;const left=bpLeft(bp);
    const rate=bbRate113(bp,Math.max(1.2,bp.list.length/90)+crewN(bp)*1.6);/* v113 claudeA: crews build only while present */const mul=(isCreative()?6:1)*dpBuildRate107(bp);bp.fr=(bp.fr||0)+rate*mul*dt;let miss=null;
    let guard=0;while(bp.fr>=1&&guard++<40){bp.fr-=1;let i=-1;for(let k=bp.ptr||0;k<bp.list.length;k++){if(!bp.done[k]){i=k;break}}if(i<0)break;bp.ptr=i;
      const it=bp.list[i][4];
      if(it){bp.acc[it]=(bp.acc[it]||0)+EFF_AUTO;if(bp.acc[it]>=1){if(!bbTake113(bp,it)){/* v113 claudeA: crew sites use what the crew gathered */bp.acc[it]-=EFF_AUTO;miss=it;bp.fr=0;break}bp.acc[it]-=1}}
      const r=placeOne(bp,i);if(r===null){bp.skip=(bp.skip||0)+1;if(bp.skip>60){bp.done[i]=1;bp.skip=0}break}}
    bp.wait=miss?ITEMS[miss].label:null;if(miss){town.waitMat=bp.wait;town.waitFor=BP_DEF[bp.type].label}
    if(Math.random()<dt*.5){const f=planFoot(bp);burstCol(f.x0+Math.random()*f.w,bp.base+1+Math.random()*3,f.z0+Math.random()*f.h,[.7,.6,.4],2,1.5)}
    bpVer++;if(bpLeft(bp)===0)bpFinish(bp)}}
/* jobless villagers walk to a site and work on it */
function buildAI(e,dt){const v=e.v;if(v.job)return false;
  let best=null,bd=1e9;for(const bp of bps){if(!bp.auto||bbOwned113(bp))continue;/* v113 claudeA */const d=Math.hypot(bp.x0-e.x,bp.z0-e.z);if(d<bd&&d<70){bd=d;best=bp}}
  if(!best)return false;const f=planFoot(best);const cx=f.x0+f.w/2,cz=f.z0+f.h/2;
  v.act='Heading to the building site';
  const st=goTo(e,'site'+best.id,()=>({goal:nearGoal(cx,cz,best.base,Math.max(f.w,f.h)/2+2.2),gx:Math.floor(cx),gy:best.base,gz:Math.floor(cz)}),dt);
  if(st==='arrived'||Math.hypot(cx-e.x,cz-e.z)<Math.max(f.w,f.h)/2+3){v.act='Building a '+BP_DEF[best.type].label;e.working=true;faceTo(e,cx-e.x,cz-e.z,8,dt);best.crew=best.crew||{};best.crew[v.name+e.id]=town.simT}
  return true}
/* ---------- finishing overrides for the Survival Guide builds ---------- */
/* ---------- zoned growth: every kind of lot starts humble and levels up ---------- */
function cellsLV(kind){let sum=0,n=0;for(let i=0;i<zone.length;i+=7)if(zone[i]===kind&&!lotAt[i]){sum+=landAt(i%SX,(i/SX)|0);n++}return n?sum/n:0}
const linCount=id=>lots.filter(l=>l.lin===id).length;
function pickHome(kind){const out=[];
  if(kind===1){out.push('rustic');if(town.level>=4&&cellsLV(1)>=52&&Math.random()<.35)out.push('estate')}
  else if(kind===6){if(town.level>=2)out.push('row');if(town.level>=3&&town.pop>=14)out.push('flats')}
  if(!out.length)return null;const lin=out[(Math.random()*out.length)|0];return planId(lin,lin==='estate'?0:0)}
function pickWork(){const stone=(town.stock.cobble||0)*1.3<(town.stock.log||0);
  const opts=[];opts.push(stone&&town.level>=2?'stone':'timber');
  if(town.level>=2&&linCount('forge')<Math.ceil(town.pop/16)&&Math.random()<.4)opts.push('forge');
  const lin=opts[(Math.random()*opts.length)|0];return planId(lin,0)}
function pickShop(){const L=town.level,n=Math.max(1,town.pop);
  const want=[['general',Math.ceil(n/8),1],['tavern',Math.ceil(n/16),2],['apothecary',Math.ceil(n/20),2],['tailor',Math.ceil(n/24),3],['chapel',Math.ceil(n/22),2],['stable',Math.ceil(n/30),2]];
  const c=[];for(const[lin,w,t]of want){const d=BP_DEF[planId(lin,0)];if(!d||L<Math.max(t,d.tier))continue;const have=linCount(lin);if(have<w)c.push([lin,w-have])}
  if(!c.length)return null;let tot=0;for(const q of c)tot+=q[1];let r=Math.random()*tot;for(const q of c){r-=q[1];if(r<=0)return planId(q[0],0)}return planId(c[0][0],0)}
function tryGrow(kind){
  if(!S.cheatBuild&&lots.filter(l=>l.state==='site'&&l.auto&&!l.upg).length>=(town.level>=3?3:2))return;
  let id=null;
  if(kind===1||kind===6)id=pickHome(kind);else if(kind===3)id=pickWork();else if(kind===4)id=pickShop();else if(kind===7)id=planId('bazaar',0);else if(kind===8){if(!S.cheatBuild&&linCount('guild')>=Math.ceil(town.pop/12))return;id=planId('guild',0)}
  if(S.cheatBuild&&(!id||Math.random()<.5)){const pool={1:['rustic','rustic','estate'],6:['row','flats'],3:['timber','stone','forge'],4:['general','tavern','tailor','apothecary','stable','chapel'],7:['bazaar'],8:['guild']}[kind];if(pool)id=planId(pool[(Math.random()*pool.length)|0],0)}
  if(!id)return;const d=BP_DEF[id];if(!isCreative()&&S.freeBuild62===false&&!S.cheatBuild&&town.level<d.tier)return;const label=d.label;
  const af=townAfford(id,EFF_AUTO);if(!af.ok&&!S.cheatBuild){town.waitMat=af.msg;town.waitFor=label;return}
  town.waitMat=null;const lot=findLot(d.zoneKind||kind,d.W,d.D);if(!lot)return;if(lot.y+1+d.h>=SY-2)return;lot.kind=d.zoneKind||kind;
  startPlanLot(lot,id);connectLot(lot)}
/* can the stockpile start this plan? builders turn logs into planks and stakes, and wheat into thatch, as they go */
function townAfford(id,eff){if(isCreative()||S.buildCost==='free')return{ok:true};const c=bpPlanCost(id,eff);
  const logs=Math.ceil(((c.log||0)+Math.ceil((c.planks||0)/2)+Math.ceil((c.stake||0)/2))*.3),cob=Math.ceil((c.cobble||0)*.3);
  const hl=town.stock.log||0,hc=town.stock.cobble||0;if(hl>=logs&&hc>=cob)return{ok:true};
  return{ok:false,msg:[hl<logs?logs+' Log':'',hc<cob?cob+' Cobblestone':''].filter(Boolean).join(', ')}}
/* tithes and trade from finished workshops and shops, scaled by the tax setting and by how well the neighbourhood is served */
function lotIncome(tm){let t=0;for(const l of lots){if(l.state!=='done')continue;const d=BP_DEF[l.plan];if(!d||!d.inc)continue;const ok=(d.needs||[]).filter(s=>coverAt(s,l)).length/Math.max(1,(d.needs||[]).length);t+=d.inc*tm*(.5+ok*.5)*(.6+town.mood/100*.5)}return t*calIncomeMul()}
/* ---------- land value from buildings ---------- */
function lotLVAt(x,z){let v=0;for(const l of lots){if(l.state!=='done')continue;const d=BP_DEF[l.plan];if(!d||!d.lv)continue;const dx=l.x+l.W/2-x,dz=l.z+l.D/2-z;const r=14;const dd=Math.hypot(dx,dz);if(dd<r)v+=d.lv*(1-dd/r)}return v}
/* ---------- upgrades ---------- */
function coverAt(t,lot){return covered(t,lot.x+(lot.W>>1),lot.z+(lot.D>>1))}
function lotNeeds(lot){const d=BP_DEF[lot.plan];if(!d||!d.lin)return null;const L=LINS[d.lin];const next=L.levels[d.lvl+1];if(!next)return{max:true,list:[]};
  const nd=BP_DEF[planId(d.lin,d.lvl+1)];const list=[];const lv=landAt(lot.x+(lot.W>>1),lot.z+(lot.D>>1));
  list.push({ok:lv>=nd.lvNeed,t:'Land value '+Math.round(nd.lvNeed)+' (now '+Math.round(lv)+')'});
  list.push({ok:town.level>=nd.tier,t:'Town level '+TOWN_LEVELS[nd.tier-1].n});
  for(const s of nd.needs||[]){const nm={water:'Clean water nearby',market:'A market nearby',safety:'A watch post nearby',health:'A healer nearby',refuse:'Refuse collection',faith:'A shrine nearby',fire:'Fire cover',learn:'A scribe or school nearby'}[s]||s;list.push({ok:coverAt(s,lot),t:nm})}
  list.push({ok:lot.y+1+nd.h<SY-2,t:'Room under the sky for '+(nd.F||1)+' storeys'});
  const res=villagers().filter(e=>{const b=propById(e.v.home);return b&&b.lot===lot.id});const mood=res.length?res.reduce((a,e)=>a+e.v.mood,0)/res.length:0;
  list.push({ok:res.length>0&&mood>=(d.dens?50:55),t:'Happy residents (mood '+(d.dens?50:55)+', now '+Math.round(mood)+')'});
  const smoke=polAt(polA,lot.x,lot.z);list.push({ok:smoke<(d.dens?6:4),t:'Clean air'});
  for(const q of civicNeeds(lot,nd))list.push(q);for(const q of roadNeeds(lot))list.push(q);
  return{max:false,next:nd,list,ok:list.every(q=>q.ok)}}
function upgradeList(oldId,newId,rot,x0,z0,base){const oldL=bpBuildList(oldId,rot,x0,z0,base),newL=bpBuildList(newId,rot,x0,z0,base);const key=q=>q[0]+','+q[1]+','+q[2];const nm=new Set(newL.map(key));const list=[];
  for(const q of oldL)if(!nm.has(key(q)))list.push([q[0],q[1],q[2],AIR,null]);for(const q of newL)list.push(q);list.sort((a,b)=>a[1]-b[1]);return list}
function startUpgrade(lot){const need=lotNeeds(lot);if(!need||need.max||!need.ok)return false;
  const nd=need.next;if(!townAfford(nd.id,EFF_AUTO*.7).ok)return false;
  const old=bpOfLot(lot);const oldDef=BP_DEF[lot.plan];const rot=bpRotOfLot(lot);const cells=lotCells(lot);let x0=1e9,z0=1e9;for(const[x,z]of cells){x0=Math.min(x0,x);z0=Math.min(z0,z)}
  for(const p of props.filter(p=>p.lot===lot.id&&p.tid!=='household'))removeProp(p,false);lot.props=[];
  const list=upgradeList(oldDef.id,nd.id,rot,x0,z0,lot.y+1);
  const bp=makeBP(nd.id,rot,x0,z0,lot.y+1,{auto:true,lot:lot.id,upg:true,up:oldDef.id});bp.list=list;bp.done=list.map(q=>(q[3]===AIR?0:(get(q[0],q[1],q[2])===q[3]?1:0)));
  lot.bpid=bp.id;lot.state='site';lot.upg=true;lot.plan=nd.id;lot.name=nd.label;bps.push(bp);bpVer++;bpMarkerFor(bp);ovDirty=true;town.anaVer=-1;worldVer++;
  toast('upg',lot.name+' is being rebuilt as a '+nd.label+'.',3500);crier('A '+oldDef.label+' is growing into a '+nd.label+'.');return true}
let upT=0,upI=0;
function upgradeTick(dt){upT-=dt;if(upT>0)return;upT=5;if(town.level<2)return;if(lots.some(l=>l.upg&&l.state==='site'))return;
  const homes=lots.filter(l=>l.state==='done'&&l.lin&&!l.player);if(!homes.length)return;
  for(let k=0;k<homes.length;k++){const l=homes[(upI+k)%homes.length];const nd=lotNeeds(l);if(nd&&!nd.max&&nd.ok&&Math.random()<.5){if(startUpgrade(l)){upI=(upI+k+1)%homes.length;return}}}
  upI=(upI+1)%Math.max(1,homes.length)}
/* ---------- crowding: density has a price ---------- */
function denseOf(lot){const d=lot&&BP_DEF[lot.plan];return d?d.dens||0:0}
function denseMood(e){const bed=propById(e.v.home);const lot=bed&&bed.lot?lotOf(bed.lot):null;const dn=denseOf(lot);if(!dn)return[];const R=[];
  if(!coverAt('health',lot))R.push([-4*dn,'Sickness in crowded rooms and no healer near']);
  if(!coverAt('water',lot))R.push([-3*dn,'No clean water for the stairwells']);
  const nz=polAt(polN,lot.x,lot.z);if(nz>3)R.push([-Math.min(8,Math.round(nz)),'Noise from the street']);
  return R}
/* ---------- plan UI: Town View ---------- */

function planInfo(d){const c=bpPlanCost(d.id,bm.planAuto===false?0:EFF_AUTO);return d.label+' · '+d.W+' x '+d.D+(d.F>1?' · '+d.F+' storeys':'')+(d.beds?' · '+d.beds+(d.beds>1?' beds':' bed'):'')+'. '+d.desc+(isCreative()?'':' Needs about '+costText(c)+'.')}
function planGhostOK(){const g=bm.ghost,id=bm.planSel;if(!g||!id)return{ok:false,msg:''};const d=BP_DEF[id];const[w,h]=bpDims(d,bm.propRot&3);
  const s=bpSite(id,bm.propRot&3,g[0]+(w>>1),g[1]+(h>>1));if(!isCreative()&&S.freeBuild62===false&&town.level<d.tier&&d.tier>1)return{ok:false,msg:'Unlocks at '+TOWN_LEVELS[d.tier-1].n,s};
  if(s.ok){const rm=planRoadMsg(id,bm.propRot&3,s.x0,s.z0);if(rm)return{ok:false,msg:rm,s}}return{ok:s.ok,msg:s.msg||'',s}}
/* ---------- site and lot panel ---------- */
function openLotPanel(lot,fromFP){if(!lot)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const bp=bpOfLot(lot);const d=BP_DEF[lot.plan]||BP_DEF[bp&&bp.type];let body='';
  if(lot.state==='site'&&bp){const left=bpLeft(bp),tot=bp.list.length,pct=Math.round((tot-left)/Math.max(1,tot)*100);const crew=crewN(bp);
    const c=bpPlanCost(bp.type,bp.auto?EFF_AUTO:1);
    body=`<p>${lot.upg?'Rebuilding':'Building'} a <b>${d?d.label:lot.name}</b></p><div class="bar"><u style="width:${pct}%;background:var(--acc2)"></u></div><p><b>${pct}%</b> placed (${tot-left} of ${tot} pieces). ${bp.auto?'Builders working: '+crew+(crew?'':' (jobless villagers join in by day)'):'You are building this by hand.'}</p>
    <p>${isCreative()?'Free in Creative.':(bp.auto?'Town builders use about ':'Hand building needs ')+costText(c)}${bp.wait?'. <span style="color:#e9a08a">Waiting for '+bp.wait+'</span>':''}</p>
    <button class="btn pri" data-a="add">Add materials from my bag${bp.auto?'':' (place now)'}</button><button class="btn" data-a="auto">${bp.auto?'Switch to hand building':'Let the town builders do it'}</button><button class="btn" data-a="cancel">${lot.upg?'Stop the rebuild':'Cancel this plan'}</button>`}
  else{const res=villagers().filter(e=>{const b=propById(e.v.home);return b&&b.lot===lot.id});const nd=lotNeeds(lot);
    body=`<p><b>${lot.name}</b>${d&&d.theme?' · '+d.theme:''}</p><p>${d?d.desc:''}</p><p>${d&&d.beds?(lot.player?'Your home':res.length+' of '+d.beds+' residents')+' · ':''}${res.length?res.map(e=>e.v.name).join(', ')+' live here':'No residents yet'}${d?' · rent level '+d.rent:''}${d&&d.lv?' · land value '+(d.lv>0?'+':'')+d.lv:''}</p>`;
    if(d&&d.beds&&d.cat!=='shop')body+=propertyHTML(lot);
    if(nd&&nd.max)body+='<p class="note ok">This building is fully grown.</p>';
    else if(nd)body+='<h3>To grow into a '+nd.next.label+'</h3>'+nd.list.map(q=>`<div class="note ${q.ok?'ok':''}">${q.ok?'':''} ${q.t}</div>`).join('')+(nd.ok?'<p>Everything is in place. Builders will start soon.</p>':'');

    if(lot.state==='done'&&(LOT_KIND[lot.lin]||lot.player))body+=`<button class="btn pri" data-a="enter">Step inside</button>`;
    body+=`<button class="btn" data-a="demo">Demolish</button>`}
  showScreen(`<div class="panel"><h2>${lot.state==='site'?'Building site':lot.name}</h2>${body}<button class="btn pri" data-a="close">Close</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui();const a=b.dataset.a;
    if(a==='close'){closePanel();return}
    if(a==='enter'){closePanel();enterInterior({lot},bmOn);return}
    if(b.dataset.prop){propertyAct(lot,b.dataset.prop);if(inMenu)openLotPanel(lot,fromFP);return}
    if(a==='add'&&bp){bpUse(bp);openLotPanel(lot,fromFP);return}
    if(a==='mine'){closePanel();makePlayerHome(lot);return}if(a==='giveback'){closePanel();giveBackHome(lot);toast('myhome','The house went back to the town. A family will move in.',3000);return}
    if(a==='auto'&&bp){bp.auto=!bp.auto;lot.auto=bp.auto;lot.manual=!bp.auto;openLotPanel(lot,fromFP);return}
    if(a==='cancel'||a==='demo'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to confirm';return}
      if(bp){const i=bps.indexOf(bp);if(i>=0)bps.splice(i,1)}clearForPlayer68(lot);town.anaVer=-1;worldVer++;ovDirty=true;closePanel();toast('demo',lot.name+' was cleared.',2500)}}}
/* ---------- plans in the Town View build tool ---------- */
function planLocked(d){return !isCreative()&&S.freeBuild62===false&&d.tier>1&&town.level<d.tier}
function planChipLabel(d){const bits=[];if(d.beds)bits.push(d.beds+(d.beds>1?' beds':' bed'));if(d.F>1)bits.push(d.F+' fl');return d.label+(bits.length?' <small>'+bits.join(' · ')+'</small>':'')+(planLocked(d)?' <small>'+TOWN_LEVELS[d.tier-1].n+'</small>':'')}
function renderPlanOpts(row){bm.planCat=bm.planCat||'home';if(bm.planAuto===undefined)bm.planAuto=true;
  const r=row();r.appendChild(chip('&#8249; Tools',false,()=>{bm.sub='wall';bm.planSel=null;bm.ghost=null;refreshConfirm();setInfo(BHINT.wall);renderOpts()}));
  for(const[c,l]of PLAN_CATS)r.appendChild(chip(l,bm.planCat===c,()=>{bm.planCat=c;bm.planSel=null;bm.ghost=null;refreshConfirm();renderOpts()}));
  r.appendChild(chip(bm.planAuto?'Town builders':'I will build it',true,()=>{bm.planAuto=!bm.planAuto;setInfo(bm.planAuto?'Town builders take materials from the stockpile.':'You bring the materials and press USE on the marker flag.');renderOpts()}));
  const r2=row();for(const d of PLAN_BY_CAT(bm.planCat)){const lk=planLocked(d);
    r2.appendChild(chip(planChipLabel(d),bm.planSel===d.id,()=>{if(lk){toast('lock',d.label+' unlocks at '+TOWN_LEVELS[d.tier-1].n+' ('+TOWN_LEVELS[d.tier-1].pop+' villagers).',3000);return}
      bm.planSel=d.id;bm.propRot=0;bm.ghost=bm.hover||[Math.floor(bm.fx),Math.floor(bm.fz)];setInfo(planInfo(d));renderOpts();refreshConfirm()}))}}
function planConfirm(){const c=$('#tvConfirm');const show=!!(bm.ghost&&bm.planSel);c.classList.toggle('hidden',!show);if(!show)return;const r=planGhostOK();const d=BP_DEF[bm.planSel];
  $('#tvCmsg').textContent=d.label+(r.ok?'':' - '+r.msg);$('#tvCmsg').className=r.ok?'':'bad'}
let _pgk='',_pgL=null;
function drawPlanGhost(a){if(!(bmOn&&bm.tool==='build'&&bm.sub==='plans'&&bm.planSel&&bm.ghost))return;const r=planGhostOK();const s=r.s;if(!s)return;
  const base=s.base||groundY(bm.ghost[0],bm.ghost[1])+1;const key=bm.planSel+'|'+(bm.propRot&3)+'|'+s.x0+'|'+s.z0+'|'+base;
  if(key!==_pgk){_pgk=key;_pgL=bpBuildList(bm.planSel,bm.propRot&3,s.x0,s.z0,base)}
  const tint=r.ok?[1,1,1]:[1.6,.55,.5];
  for(const[x,y,z,b]of _pgL){if(b===AIR)continue;const c=BP_COL[B[b].name]||[.7,.7,.7];cubeQ(a,x,y,z,[Math.min(1,c[0]*tint[0]),Math.min(1,c[1]*tint[1]),Math.min(1,c[2]*tint[2]),.45])}}
function planPlace(){const g=bm.ghost,id=bm.planSel;const r=planGhostOK();if(!r.ok){toast('gh',r.msg||'Pick a spot first.',2500);return}
  const d=BP_DEF[id];const[w,h]=bpDims(d,bm.propRot&3);if(placeBP(id,bm.propRot&3,g[0]+(w>>1),g[1]+(h>>1),{auto:!!bm.planAuto})){bm.ghost=null;_pgk='';refreshConfirm();town.anaVer=-1;ovDirty=true}}
/* ---------- Survival Guide with categories ---------- */
let guideTab='wild';
const GUIDE_WILD_PROPS=['bonfire','spiketrap','raincol'];
function guideCard(k){const d=guideDef(k);const isBP=d.kind==='bp';const c=isBP?bpCost(k):d.cost;const lk=isBP&&planLocked(d);
  const info=isBP?[d.W+' x '+d.D,d.F>1?d.F+' storeys':'',d.beds?d.beds+(d.beds>1?' beds':' bed'):'',d.theme||''].filter(Boolean).join(' · '):'';
  return`<div class="gc"><div><b>${d.label}</b>${info?'<div class="need">'+info+'</div>':''}<div class="need">${d.desc||''}</div><div class="need">${lk?'Unlocks at '+TOWN_LEVELS[d.tier-1].n:costTxt(c)}</div></div><button class="btn sm ${lk?'':'pri'}" data-gp="${k}" ${lk?'disabled':''}>Place</button></div>`}
function openGuide(){if(!running)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const tabs=[['wild','Wild']].concat(PLAN_CATS.filter(([c])=>c!=='wild'));
  const keys=guideTab==='wild'?PLAN_BY_CAT('wild').map(d=>d.id).concat(GUIDE_WILD_PROPS):PLAN_BY_CAT(guideTab).map(d=>d.id);
  const cards=keys.map(guideCard).join('');
  const mine=bps.length?'<h3>Your blueprints</h3>'+bps.map(b=>`<div class="note">${BP_DEF[b.type].label}: ${b.list.length-bpLeft(b)} of ${b.list.length} placed${b.auto?' (town builders)':''}</div>`).join(''):'';
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Survival Guide</h2><button class="btn sm" data-a="close">Close</button></div>
  <div class="tabs">${tabs.map(([k,l])=>`<button data-gt="${k}" class="${guideTab===k?'on':''}">${l}</button>`).join('')}</div>
  <p>Pick a build and place its blueprint. Bring materials and press USE on the marker flag, and it rises piece by piece. Every plan here is the same one the town builders use, so a house you start by hand can be handed to the builders from its marker, and it will level up later just like a grown one.</p>${cards}${mine}
  <p class="small">Want roads, zones and houses that grow on their own? Tap Town for the overhead view.</p></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui();if(b.dataset.a==='close'){closePanel();return}
    if(b.dataset.gt){guideTab=b.dataset.gt;openGuide();return}
    if(b.dataset.gp){const k=b.dataset.gp;closePanel();gp.on=true;gp.key=k;gp.kind=guideDef(k).kind;gp.rot=0;gp.blocks=null;$('#gbar').classList.remove('hidden');toast('gp','Aim at the ground. Rotate, then Place.',3000)}}}
/* ---------- going home, Skylines style: villagers walk to the front door and go inside ---------- */
/* Homes are closed buildings. Beds set how many people live there; nobody needs to path to a bed.
   Shops, taverns, chapels and public buildings stay open and walkable. */
function homeDoor(bed){if(bed._hd&&bed._hdv===worldVer)return bed._hd;let hd=null;const lot=bed.lot?lotOf(bed.lot):null;
  let door=lot?props.find(p=>(p.tid==='door'||p.tid==='housedoor')&&p.lot===lot.id):null;
  if(!door){let bd=10;for(const p of props){if(p.tid!=='door')continue;const d=Math.hypot(p.cx-bed.cx,p.cz-bed.cz)+Math.abs(p.y-bed.y)*2;if(d<bd){bd=d;door=p}}}
  if(door){const inside=(x,y,z)=>lot?lotAt[x+z*SX]===lot.id:(bed.room&&bed.room.cells&&bed.room.cells.has(IDX(x,y,z)));
    outer:for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0]])for(const dy of[0,-1,1,-2]){const x=door.x+dx,z=door.z+dz,y=door.y+dy;if(inside(x,y,z))continue;if(standOK(x,y,z)){hd={x,y,z,door};
      /* v102 lead fix · issue 6 (SYSTEMS-AUDIT 3.2): the cell beside a door can still clip a stone frame or house mesh.
         Check the whole body volume; if it clips, stand one cell further out. Used by walking home, arriving and waking. */
      try{if(typeof accessStand63==='function'&&!accessStand63(x,z,y)){const x2=x+dx,z2=z+dz;for(const d2 of[0,-1,1]){const y2=y+d2;if(!inside(x2,y2,z2)&&standOK(x2,y2,z2)&&accessStand63(x2,z2,y2)){hd={x:x2,y:y2,z:z2,door};break}}}}catch(_){}
      break outer}}}
  bed._hd=hd;bed._hdv=worldVer;return hd}
function homeByDoor(e,bed,dt){const v=e.v;if(!bed||!bed.room||!bed.room.ok)return false;const hd=homeDoor(bed);if(!hd)return false;
  if(v.inside){if(v.cur==='sleep')v.sleeping=true;v.act=v.sleeping?'Asleep at home':'At home';return true}
  v.act=v.cur==='sleep'?'Heading home to bed':'Heading home';
  const st=goTo(e,'door'+hd.door.id,()=>({goal:nearGoal(hd.x+.5,hd.z+.5,hd.y,1.3),gx:hd.x,gy:hd.y,gz:hd.z}),dt);
  if(st==='arrived'){v.inside=true;e.hidden=true;e.vx=e.vz=e.vy=0;const stnd=doorStandOf103(hd);e.x=stnd.x;e.z=stnd.z;e.y=stnd.y;if(v.cur==='sleep')v.sleeping=true;v.act=v.sleeping?'Asleep at home':'At home'}
  else if(st==='fail')v.act='Cannot find the way home. Is a road or path missing?';
  return true}
/* a finished plan building is a proper home even if its rooms are not traced block by block */
function planHomeRooms(){for(const p of props){if(p.tid!=='bed'||!p.lot)continue;const L=lotOf(p.lot);if(!L||!L.plan||L.state!=='done')continue;
  if(!p.room||!p.room.ok)p.room={ok:true,leak:false,size:30,cells:new Set(),cmf:3,warm:true,light:true,beds:1,props:[],ver:worldVer,virtual:true}}}

/* ---------- cheats (Settings > Cheats) ---------- */
let cheatT=0;
function cheatTick(dt){if(!running||!town.hall)return;cheatT-=dt;if(cheatT>0)return;cheatT=1;
  if(S.cheatCoin){town.coin=Math.max(town.coin,99999);if(typeof law!=='undefined')law.purse=Math.max(law.purse,9999)}
  if(S.cheatUnlock&&town.level<TOWN_LEVELS.length){town.level=TOWN_LEVELS.length;syncTerrainButton&&syncTerrainButton()}
  if(S.cheatBuild){for(const k of[1,6,3,4,7,8]){let has=false;for(let i=0;i<zone.length;i++)if(zone[i]===k&&!lotAt[i]){has=true;break}if(!has)continue;for(let n=0;n<3;n++){const before=lots.length;tryGrow(k);if(lots.length===before)break}}}
  if(S.cheatMoveIn){for(let n=0;n<6&&town.free>0&&villagers().length<220;n++){if(!spawnNewcomer())break;assignHomes()}}}

/* ===================== SHOPS, HONOR AND THE LAW ===================== */
/* Inspired by Red Dead (honor, greetings, witnesses, bounties, shopkeepers who remember you)
   and Kingdom Come (clothing, cleanliness and presence change how people treat you).
   Player honor lives in town.honor (-100..100). Town renown is town.reputation (0..100). Bounty is town.bounty. */
defI('ale','Ale','food',{food:{hunger:4,thirst:24,hp:0}});
defI('stew','Hearty Stew','food',{food:{hunger:45,thirst:6,hp:6}});
defI('tonic','Healing Tonic','food',{food:{hunger:0,thirst:6,hp:35}});
const law={purse:30,wardrobe:['tunic'],outfit:'tunic',dirt:0,rel:{},wanted:0,lost:0,stipendDay:0,haggle:{},said:{},sayT:0,arrestT:0,visits:0,gambled:0,confessDay:0};
const OUTFITS={
 tunic:{n:'Peasant Tunic',pr:0,price:0,lvl:1,d:'Rough wool. Nobody looks twice.'},
 cloak:{n:"Traveller's Cloak",pr:6,price:18,lvl:2,warm:1,d:'A hooded green cloak. Warm at night and respectable on the road.'},
 gambeson:{n:'Watchman Gambeson',pr:9,price:40,lvl:3,armor:.15,d:'Quilted armour. Softens blows and earns a nod from constables.'},
 doublet:{n:'Merchant Doublet',pr:14,price:45,lvl:3,d:'A padded red doublet with brass buttons. Shopkeepers take you seriously.'},
 noble:{n:'Noble Attire',pr:26,price:110,lvl:5,d:'Velvet and silver thread. Doors open and prices soften.'},
 regalia:{n:'Royal Regalia',pr:40,price:260,lvl:6,d:'Ermine, a gold chain and a circlet. Fit for the ruler of a kingdom.'}};
const SHOP_OF={genstore:'general',market:'general',stall:'general',trade:'general',taverncounter:'tavern',keg:'tavern',tailorbench:'tailor',herbalist:'apothecary',clinic:'apothecary',altar:'chapel',shrine:'chapel',constable:'law',watch:'law',smithy:'smith'};
const SHOP_NAME={general:'General Store',tavern:'Tavern',tailor:'Tailor',apothecary:'Apothecary',chapel:'Chapel',law:'Constable',smith:'Smithy'};
/* v103 Sol: colonial standing (docs/COLONIAL-SPEC.md). Honor is scrapped. */
const COLONY={standing:{originals:0,settlers:10,crown:0,pale:-60},renown:50,migrated:false,log:[]};
const COLONY_GROUPS=['originals','settlers','crown','pale'];
const COLONY_START={originals:0,settlers:10,crown:0,pale:-60};
const ORIGINAL_AGES103={'Willa Reed':70,'Lina Fen':70,'Kellan Fen':70,'Sela Reed':70,'Soren Moss':70,'Mira Vale':50,'Bram Vale':50,'Toma Fen':32,'Nessa Clay':32,'Ivo Reed':32,'Amara Vale':32,'Dara Wren':32,'Oren Clay':32,'Tobin Moss':32,'Asha Wren':32};
const WALK_WALK103=1.3,WALK_STROLL103=.9,WALK_HURRY103=1.8;
function colonyIsCampaign103(){try{return typeof campaignOn70==='function'&&!!campaignOn70()}catch(_){return false}}
function colonyReset103(campaign){COLONY.standing={originals:COLONY_START.originals,settlers:COLONY_START.settlers,crown:campaign?-10:COLONY_START.crown,pale:COLONY_START.pale};COLONY.renown=50;COLONY.migrated=true;COLONY.log=[];if(typeof town!=='undefined'){town.honor=COLONY.standing.settlers;town.reputation=COLONY.renown}}
function colonyLoad103(saved){
  if(saved&&saved.standing){
    COLONY.standing={originals:clamp(Number(saved.standing.originals)||0,-100,100),settlers:clamp(Number(saved.standing.settlers)||0,-100,100),crown:clamp(Number(saved.standing.crown)||0,-100,100),pale:clamp(Number(saved.standing.pale)||0,-100,100)};
    COLONY.renown=clamp(saved.renown!=null?+saved.renown:50,0,100);
    COLONY.migrated=true;COLONY.log=Array.isArray(saved.log)?saved.log.slice(-30):[];
  }else colonyReset103(colonyIsCampaign103());
  if(typeof town!=='undefined'){town.reputation=COLONY.renown;town.honor=COLONY.standing.settlers}
}
function colonySave103(){return{standing:{originals:COLONY.standing.originals,settlers:COLONY.standing.settlers,crown:COLONY.standing.crown,pale:COLONY.standing.pale},renown:COLONY.renown,log:(COLONY.log||[]).slice(-30)}}
function standing(group){if(!COLONY||!COLONY.standing)colonyReset103(false);return clamp(COLONY.standing[group]??0,-100,100)}
function standingTier(n){n=+n||0;return n>=60?'trusted':n>=20?'friendly':n>-20?'wary':n>-60?'hostile':'enemy'}
function standingTierWord(n){return{trusted:'Trusted',friendly:'Friendly',wary:'Wary',hostile:'Hostile',enemy:'Enemy'}[standingTier(n)]}
function groupOf(e){
  if(!e)return'settlers';
  const t=e.type,v=e.v||{};
  if(t==='husk'||t==='wanderer'||t==='burster'||e.raid||e.pale||v.pale)return'pale';
  try{if(typeof paleOf72==='function'&&paleOf72(e))return'pale'}catch(_){}
  try{if(typeof isCop==='function'&&isCop(e))return'crown'}catch(_){}
  if(e.cop||t==='reeve'||v.crown||e.hunter||v.hunter05)return'crown';
  if(v.job&&(v.job.k==='constable'||v.job.k==='guard'||v.job.k==='reeve'))return'crown';
  if(v.native63)return'originals';
  if(v.name&&typeof VALE63!=='undefined'&&(VALE63.natives||[]).includes(v.name))return'originals';
  if(v.name&&typeof FIFTEEN72!=='undefined'&&FIFTEEN72[v.name])return'originals';
  return'settlers';
}
function colonyWitnessed103(group,ctx){
  if(!ctx)return true;
  if(ctx.secret||ctx.witnessed===false)return false;
  if(ctx.witnessed===true)return true;
  const list=ctx.witnesses||ctx.heard;
  if(list&&list.length){
    return list.some(w=>{
      if(!w)return false;
      if(typeof w==='string'){
        try{const e=(typeof villagers==='function'?villagers():[]).find(o=>o.v&&(o.v.name===w||(typeof uid68==='function'&&uid68(o)===w)));return e?groupOf(e)===group:false}catch(_){return false}
      }
      return groupOf(w)===group;
    });
  }
  if(ctx.x!=null&&ctx.z!=null){
    try{
      const seers=typeof lawSeers==='function'?lawSeers(ctx.x,ctx.z,ctx.victim):(typeof witnessesAt==='function'?witnessesAt(ctx.x,ctx.z):[]);
      if(seers&&seers.some(w=>groupOf(w)===group))return true;
      return false;
    }catch(_){return false}
  }
  return !!ctx.public;
}

/* v103 Sol: frozen string ids (docs/STRING-IDS.md). UI/system text never ships blank.
   Canon-bearing ids with no wording yet return null so the caller does not fire the line. */
const STRING_IDS103={
  'colony.standing.originals.up':['The Originals will remember that.','Word of that will travel among the Originals.','The hearths will take note of that.'],
  'colony.standing.settlers.up':['The Settlers will remember that.','The new households will take that kindly.','Word of that will go through the settlers, and the chapel too.'],
  'colony.standing.crown.up':['The Crown will remember that.','That will be noted in a Crown report.','The watch will take that as a mark in your favour.'],
  'colony.standing.pale.up':['The Pale will remember that.','That will be known at the treeline.','The Pale have taken note of you.'],
  'colony.standing.originals.down':['The Originals will remember that — and not kindly.','That will cost you with the Originals.','The hearths will not forget that.'],
  'colony.standing.settlers.down':['The Settlers will remember that — and not kindly.','That will cost you with the settlers, and with the chapel.','The new households will take that badly.'],
  'colony.standing.crown.down':['The Crown will remember that — and not kindly.','That will go down in a Crown report.','The watch will not overlook that.'],
  'colony.standing.pale.down':['The Pale will remember that — and not kindly.','That will cost you at the treeline.','The Pale have marked that against you.'],
  'colony.standing.originals.tier.trusted':['The Originals speak of you as one of their own. You are Trusted at the hearths.'],
  'colony.standing.originals.tier.friendly':['The Originals have grown easier with you. You are Friendly among them.'],
  'colony.standing.originals.tier.wary':['The Originals keep a careful distance. You are Wary at the hearths.'],
  'colony.standing.originals.tier.hostile':['The Originals want little to do with you. You are Hostile among them.'],
  'colony.standing.originals.tier.enemy':['The Originals have turned their doors against you. You are an Enemy at the hearths.'],
  'colony.standing.settlers.tier.trusted':['The settlers — and the chapel with them — would have you at their table. You are Trusted among the Settlers.'],
  'colony.standing.settlers.tier.friendly':['The new households speak well of you. You are Friendly with the Settlers.'],
  'colony.standing.settlers.tier.wary':['The settlers are not sure of you yet. You are Wary among them.'],
  'colony.standing.settlers.tier.hostile':['The settlers keep their coin and their children close. You are Hostile among the Settlers.'],
  'colony.standing.settlers.tier.enemy':['The settlers and the chapel have set themselves against you. You are an Enemy among the Settlers.'],
  'colony.standing.crown.tier.trusted':['The Crown would use your name in a report with respect. You are Trusted with the Crown.'],
  'colony.standing.crown.tier.friendly':['The watch has no quarrel with you. You are Friendly with the Crown.'],
  'colony.standing.crown.tier.wary':['The Crown has you down as a name to watch. You are Wary with the Crown.'],
  'colony.standing.crown.tier.hostile':['The Crown has marked you unfavourably. You are Hostile with the Crown.'],
  'colony.standing.crown.tier.enemy':['The Crown would have you as a foe. You are an Enemy of the Crown.'],
  'colony.standing.pale.tier.trusted':['The Pale would have you walk the treeline without fear. You are Trusted with the Pale.'],
  'colony.standing.pale.tier.friendly':['The Pale have not turned away. You are Friendly at the treeline.'],
  'colony.standing.pale.tier.wary':['The Pale watch you and have not decided. You are Wary with the Pale.'],
  'colony.standing.pale.tier.hostile':['The Pale want you kept from their hollow. You are Hostile with the Pale.'],
  'colony.standing.pale.tier.enemy':['The Pale have you as a foe. You are an Enemy at the treeline.'],
  'colony.renown.up':["The colony's name is travelling farther."],
  'colony.renown.down':['Fewer travellers have heard of the colony.'],
  'combat.feint.taunt':['You watched the wrong hand.','Look again.','That was never the blow.'],
  'combat.exhausted':['I cannot keep this up.','Give me a moment — I have nothing left.','My arms are done.'],
  'combat.surrender.plea':['Enough. I yield.','I am done. Spare me.','Hold. I will not fight on.'],
  'combat.join.shout':['With you!','I will not leave you to this.','Stand with me!'],
  'combat.win':['It is over.','Stay down.','That is enough of that.'],
  'combat.loss':['I am beaten.','You have me.','I cannot rise.'],
  'combat.rematch':['Again, then.','We are not finished.','Once more.'],
  'combat.respect':['You fight cleanly.','I will remember that.','Well fought.'],
  'combat.champion.intro':['Someone steps forward to meet you.','This one will not stand aside.','A fighter comes out to stand for the rest.']
};
/* Canon-bearing ids must not be spoken until Bea fills the pool. */
const STRING_CANON103=new Set(['combat.feint.taunt','combat.exhausted','combat.surrender.plea','combat.join.shout','combat.win','combat.loss','combat.rematch','combat.respect','combat.champion.intro']);
function stringIdVariants103(id,meta){
  const out=[],g=meta&&meta.group,t=meta&&meta.tier;
  if(g&&t)out.push(id+'.'+g+'.'+t);
  if(g)out.push(id+'.'+g);
  if(t)out.push(id+'.'+t);
  out.push(id);
  return out;
}
function stringLine103(id,fallback,meta){
  if(!id)return (fallback&&String(fallback))||null;
  for(const key of stringIdVariants103(id,meta||{})){
    const pool=STRING_IDS103[key];
    if(pool&&pool.length){
      const i=Math.abs(((typeof dayCount==='number'?dayCount:0)+key.length))%pool.length;
      const text=pool[i];
      if(text)return text;
    }
  }
  if(fallback)return fallback;
  return null;
}
function sayString103(id,fallback,meta){
  const text=stringLine103(id,STRING_CANON103.has(id)?null:fallback,meta);
  if(!text)return null;
  return text;
}

function colonyGroupName103(group,short){return short?({originals:'Originals',settlers:'Settlers',crown:'Crown',pale:'Pale'}[group]||group):({originals:'The Originals',settlers:'The Settlers',crown:'The Crown',pale:'The Pale'}[group]||group)}
function colonyToast103(group,up,why){
  const dir=up?'up':'down';
  const text=sayString103('colony.standing.'+group+'.'+dir,null,{group:group,tier:typeof standing==='function'?standingTier(standing(group)):null});
  if(!text)return null;
  return why?text.replace(/\.\s*$/,'')+': '+why:text;
}
function colonyCrier103(group,after){
  const tier=standingTier(after);
  return sayString103('colony.standing.'+group+'.tier.'+tier,null,{group:group,tier:tier});
}
function colonyRenownWord103(n){n=+n||0;return n>=80?'Renowned':n>=62?'Known':n>=45?'Local':n>=28?'Obscure':'Unheard-of'}
function addStanding(group,n,why,ctx){
  if(!COLONY_GROUPS.includes(group)||!n)return standing(group);
  if(!colonyWitnessed103(group,ctx))return standing(group);
  const before=standing(group);
  const amp=1+((COLONY.renown??50)-50)/200;
  const delta=n*amp;
  COLONY.standing[group]=clamp(before+delta,-100,100);
  const after=standing(group);
  if(group==='settlers'&&typeof town!=='undefined')town.honor=after;
  if(Math.abs(n)>=1&&why){const tw=colonyToast103(group,n>0,why);if(tw)toast('standing',tw,2600)}
  if(standingTier(before)!==standingTier(after)&&typeof crier==='function'){const cw=colonyCrier103(group,after);if(cw)crier(cw)}
  (COLONY.log=COLONY.log||[]).push({d:typeof dayCount==='number'?dayCount:0,g:group,n:Math.round(delta*10)/10,why:why||''});
  if(COLONY.log.length>30)COLONY.log.shift();
  try{if(typeof fireColonyStanding==='function')fireColonyStanding(group,delta,why,ctx||null)}catch(_){}
  return after;
}
function addStandings(map,why,ctx){if(!map)return;for(const g of COLONY_GROUPS){if(map[g])addStanding(g,map[g],why,ctx)}}
function addRenown(n){COLONY.renown=clamp((COLONY.renown??(typeof town!=='undefined'&&town.reputation!=null?town.reputation:50))+n,0,100);if(typeof town!=='undefined')town.reputation=COLONY.renown;return COLONY.renown}

function colonyOnCampaignStart103(){if((COLONY.standing.crown===0||COLONY.standing.crown===COLONY_START.crown)&&colonyIsCampaign103())COLONY.standing.crown=-10}
function crimeStanding103(kind,W,victim,x,z){
  const c=(typeof CRIME==='object'&&CRIME[kind])||{h:-3,t:kind};
  const h=c.h||0;if(!h)return;
  const seen=Array.isArray(W)?W.slice():[];
  const groups=new Set();
  for(const w of seen)groups.add(groupOf(w));
  if(victim)groups.add(groupOf(victim));
  const ctx={witnessed:true,witnesses:seen,victim,x,z};
  for(const g of groups){
    if(g==='crown'&&typeof lawOn==='function'&&!lawOn())continue;
    addStanding(g,h,c.t,ctx);
  }
  if(groups.size&&!groups.has('settlers')&&h<0)addStanding('settlers',Math.round(h/2),c.t,ctx);
}
function villagerWalkSpeed103(e,kind){
  const age=(e&&e.v&&e.v.age!=null)?e.v.age:30;
  let sp=kind==='stroll'?WALK_STROLL103:kind==='hurry'?WALK_HURRY103:WALK_WALK103;
  if(age>=70)sp*=.75;else if(age<10)sp*=.7;
  if(e&&e.v&&e.v.sick>0)sp*=.7;
  return sp;
}
/* presence: what people see when you walk in */
function presence(){const o=OUTFITS[law.outfit]||OUTFITS.tunic;let p=o.pr+standing('settlers')/8+(town.level-1)*1.5;
  if(law.dirt>65)p-=12;else if(law.dirt>35)p-=5;if(town.bounty>0)p-=6;return Math.round(p)}
function dirtWord(){return law.dirt>65?'filthy':law.dirt>35?'a bit grubby':'clean'}
function attitude(e){const r=(law.rel[e.v.name]||0);const g=groupOf(e);const amp=1+((COLONY.renown??50)-50)/200;let a=50+standing(g)*.45*amp+((COLONY.renown??50)-50)*.25+presence()*.5+r*1.5;
  if(town.bounty>0)a-=Math.min(25,town.bounty/4);if(e.v.mood<40)a-=6;return clamp(Math.round(a),0,100)}
const ATT_WORD=a=>a>=75?'warm':a>=50?'friendly':a>=30?'wary':'hostile';
const LINES={
 warm:['Good morrow, steward. Always a pleasure.','Ah, it is you! Come in, come in.','The whole village speaks well of you.','Bless you for all you have built here.','The colony is luckier for you, I think.','Come in. There is always a place for the steward here.','You have done right by us, more often than not.'],
 friendly:['Good day to you.','Welcome. Take your time.','What can I do for you?','Fair weather today, is it not?','A fair day for a walk, if you have the time.','Stop a moment, if you like. I am not in a hurry.','You are welcome. No need to stand on the threshold.'],
 wary:['Hmm. Can I help you?','Mind your hands near the shelves.','Make it quick, if you please.','I have heard things about you.','I will hear you. That is not the same as trusting you.','State your business, and then we will see.','I have not forgotten the last time you passed this way.'],
 hostile:['We do not want trouble here.','I know your face from the notice board.','Coin first. Then we talk.','Stay where I can see you.','Finish what you came for and go.','I will not pretend we are neighbours today.','Keep your hands where I can see them, and be brief.']};
const pick=a=>a[(Math.random()*a.length)|0];
function greetLine(e){const w=ATT_WORD(attitude(e));let s=pick(LINES[w]);
  if(law.dirt>65&&Math.random()<.6)s+=' And you smell of the swamp. Wash at the well, would you?';
  else if((OUTFITS[law.outfit]||{}).pr>=26&&w!=='hostile'&&Math.random()<.5)s+=' What fine clothes!';
  return s}
function npcSay(e,text,ms){try{const g116=typeof st116Say==='function'?st116Say(e,text):null;if(g116)text=g116}catch(_){}/* v116 claudeB: a gag */try{if(say112Hold(e,text))return}catch(_){}/* v112 mantecas: a grief or search line is not talked over (G-7) */toast('npcsay',e.v.name+': "'+text+'"',ms||3200)}
/* ---------- rumours from the real town state ---------- */
function dirTo(x,z){const h=town.hall||{cx:SX/2,cz:SZ/2};const dx=x-h.cx,dz=z-h.cz;if(Math.hypot(dx,dz)<10)return'near the hall';return'to the '+(Math.abs(dx)>Math.abs(dz)?(dx>0?'east':'west'):(dz>0?'south':'north'))}
function rumours(){const R=[];
  for(const l of lots){if(l.state!=='done'||!l.lin)continue;const n=lotNeeds(l);if(!n||n.max)continue;const miss=n.list.find(q=>!q.ok);if(miss){R.push('They say the '+l.name+' '+dirTo(l.x,l.z)+' would grow into a '+n.next.label+' if it had this: '+miss.t.toLowerCase()+'.');}if(R.length>3)break}
  const ps=pickShop&&town.level>=2?pickShop():null;if(ps)R.push('Folk keep asking for a '+BP_DEF[ps].label+'. Zone some Market land and one will open.');
  if(town.free<=0&&town.pop>2)R.push('Newcomers are sleeping by the hearthstone. The village needs more homes.');
  if(town.bounty>0)R.push('There is a '+Math.round(town.bounty)+' coin price on someone\'s head. The constable is asking around.');
  if(standing('settlers')<-30)R.push('People whisper about you when you pass. Some leave their doors barred.');
  if(standing('settlers')>50)R.push('Mothers name their babies after you, or so they say.');
  for(const n of(town.notes||[]).slice(0,3))R.push('The steward grumbles: '+n);
  for(const c of(town.crier||[]).slice(-3))R.push('The crier said: '+c.t);
  if(town.congest>30)R.push('Carts block the main road every evening. A wider road would help.');
  if(!R.length)R.push('Quiet times. Nothing worth repeating.');return R}
/* ---------- catalogue ---------- */
function shopKind(p){return p&&(p.t.shop||SHOP_OF[p.tid])||null}
function keeperOf(p){const hr=gameHour();for(const e of villagers()){const j=e.v.job;if(j&&j.pid===p.id&&e.v.cur==='work'&&Math.hypot(e.x-p.cx,e.z-p.cz)<7)return e}return null}
function shopGoods(kind){const L=town.level;const g=[];const add=(id,price,src,minL)=>{if(ITEMS[id]&&(!minL||L>=minL))g.push({id,price,src:src||null})};
  if(kind==='general'){add('bread',4,'stock');add('berries',2,'stock');add('wheat',2,'stock');add('log',2,'stock');add('planks',1,'stock');add('cobble',2,'stock');add('fiber',1,'stock');add('rope',4);add('stick',1);add('thatch',2);add('torch',3);add('sapling',3)}
  else if(kind==='tavern'){add('ale',3);add('stew',6);add('bread',4,'stock')}
  else if(kind==='apothecary'){add('tonic',12);add('berries',2,'stock')}
  else if(kind==='smith'){add('axe_1',10);add('pick_1',10);add('sword_1',14);add('axe_2',24,0,3);add('pick_2',24,0,3);add('sword_2',30,0,3);add('axe_3',55,0,5);add('pick_3',55,0,5);add('sword_3',70,0,5);add('iron_ingot',9)}
  return g}
const SELL_OK=['log','planks','cobble','wheat','bread','berries','fiber','stick','rope','raw_meat','cooked_meat','iron_raw','iron_ingot','coal','thatch','sapling'];
function priceMul(e,pid){if(polOn('assize'))return town.bounty>0?1.12:1;const a=e?attitude(e):45;let m=1.25-a/200;const h=law.haggle[pid];if(h&&h.day===dayCount)m*=h.m;if(town.bounty>0)m*=1.12;/* v107 codex: dirt affects actual purchase quotes. */return m*dpEffects107(P).price}
const buyPrice=(g,e,pid)=>isCreative()?0:Math.max(1,Math.round(g.price*priceMul(e,pid)));
const sellPrice=(id,e,pid)=>{const base={log:1,planks:1,cobble:1,wheat:1,bread:2,berries:1,fiber:1,stick:1,rope:2,raw_meat:2,cooked_meat:3,iron_raw:3,iron_ingot:5,coal:2,thatch:1,sapling:1}[id]||1;return Math.max(1,Math.round(base*(2-priceMul(e,pid))*(1+skill('trade')*.04)))};
/* ---------- the shop panel ---------- */
let shopSay='';
function openShop(p,said){if(!running||!p)return;if(shopKind(p)==='stable'){openStable(p);return}if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const kind=shopKind(p);const e=keeperOf(p);const nm=(p.t.label||SHOP_NAME[kind]);const L=lotOf&&p.lot?lotOf(p.lot):null;const title=(L&&L.name)||SHOP_NAME[kind]||nm;
  if(!said){shopSay=e?greetLine(e):'';if(e)law.visits++}
  const a=e?attitude(e):null;const buy=shopGoods(kind);
  let body='';
  body+=e?`<p><b>${e.v.name}</b>${e.v.job?', the '+JOBNAME[e.v.job.k]:''} · <span class="tag">${ATT_WORD(a)}</span></p><p class="say">"${shopSay}"</p>`:`<p>Nobody is minding the counter right now${gameHour()>=17||gameHour()<7?'. The keeper works in the daytime':''}.</p>`;
  body+=`<div class="stats"><div><b>${isCreative()?'free':law.purse}</b><span>your purse</span></div><div><b>${standingTierWord(standing(e?groupOf(e):'settlers'))}</b><span>standing ${Math.round(standing(e?groupOf(e):'settlers'))}</span></div><div><b>${presence()}</b><span>presence · ${dirtWord()}</span></div>${town.bounty>0?`<div><b style="color:var(--bad)">${Math.round(town.bounty)}</b><span>bounty</span></div>`:''}</div>`;
  const acts=[];
  if(e){acts.push(['chat','Ask about the town']);if(buy.length&&!polOn('assize')&&!(law.haggle[p.id]&&law.haggle[p.id].day===dayCount))acts.push(['haggle','Haggle']);}
  if(kind==='tavern'){acts.push(['room','Rent a bed (5)']);acts.push(['dice','Play dice (5)'])}
  if(kind==='tailor'&&e)acts.push(['wash','Wash and mend (2)']);
  if(kind==='chapel'){acts.push(['don5','Donate 5']);acts.push(['don20','Donate 20']);if(e)acts.push(['confess','Confess'])}
  if(kind==='law'){if(town.bounty>0){acts.push(['paybounty','Pay bounty ('+Math.round(town.bounty)+')']);acts.push(['surrender','Give yourself up'])}acts.push(['notices','Read the notices'])}
  if(e&&buy.length)acts.push(['rob','Rob the till']);else if(!e&&buy.length)acts.push(['steal','Pocket something']);
  body+=`<p>${acts.map(([k,l])=>`<button class="btn sm${k==='rob'||k==='steal'?' warn':''}" data-act="${k}">${l}</button>`).join('')}</p>`;
  if(kind==='tailor'){body+='<h3>Wardrobe</h3>'+Object.keys(OUTFITS).map(k=>{const o=OUTFITS[k],own=law.wardrobe.includes(k),lk=!isCreative()&&town.level<o.lvl;const pr=isCreative()?0:Math.max(1,Math.round(o.price*priceMul(e,p.id)));
      return`<div class="recipe"><div><b>${o.n}</b>${law.outfit===k?' <span class="tag">wearing</span>':''}<div class="need">Presence +${o.pr} · ${o.d}</div></div><span>${own?(law.outfit===k?'':`<button data-wear="${k}">Wear</button>`):lk?`<small>${TOWN_LEVELS[o.lvl-1].n}</small>`:`<button data-cloth="${k}" data-price="${pr}" ${e?'':'disabled'}>Buy ${pr}</button>`}</span></div>`}).join('')}
  if(buy.length){body+='<h3>Buy</h3>'+buy.map(g=>{const pr=buyPrice(g,e,p.id);const st=g.src==='stock'?(town.stock[g.id]||0):null;
      return`<div class="recipe"><img class="ico" src="${iconURL(g.id)}"><div><b>${ITEMS[g.id].label}</b><div class="need">${pr} coins${st!==null?' · '+st+' in the stockpile':''} · you have ${inv[g.id]||0}</div></div><span><button data-buy="${g.id}" data-price="${pr}" ${st===0?'disabled':''}>Buy 1</button></span></div>`}).join('')}
  if(kind==='general'||kind==='smith'||kind==='tavern'||kind==='tailor'||kind==='apothecary'){const ids=new Set(SELL_OK.filter(id=>(inv[id]||0)>0));for(const id in law.stolen)if(stolenN(id)>0)ids.add(id);const sell=[...ids];
    if(sell.length)body+='<h3>Sell</h3><p class="small">What you sell goes into the town stockpile, so the builders can use it. Goods marked stolen might be recognised.</p>'+sell.map(id=>{const pr=sellPrice(id,e,p.id);const sn=stolenN(id),cl=(inv[id]||0)-sn;let h='';
      if(cl>0&&SELL_OK.includes(id))h+=`<div class="recipe"><img class="ico" src="${iconURL(id)}"><div><b>${ITEMS[id].label}</b><div class="need">${pr} each · you have ${cl}</div></div><span><button data-sell="${id}" data-price="${pr}">Sell 1</button> <button data-sell="${id}" data-price="${pr}" data-all="1">Sell all</button></span></div>`;
      if(sn>0){const rc=recogChance(id,'s'+(p.lot||p.id));h+=`<div class="recipe"><img class="ico" src="${iconURL(id)}"><div><b>${ITEMS[id].label}</b> <span class="tag" style="color:#ff9b85">stolen</span><div class="need">${Math.max(1,Math.round(itemValue(id)*.9))} each · you have ${sn} · ${rc>=1?'this is from their own shelf!':rc>.4?'they will probably know it':rc>.15?'they might know it':'they probably won\'t know it'}</div></div><span><button class="warn" data-hot="${id}">Sell 1</button></span></div>`}
      return h}).join('')}
  showScreen(`<div class="panel wide shop"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${title}</h2><button class="btn sm" data-a="close">Leave</button></div>${body}</div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();const d=b.dataset;
    if(d.a==='close'){if(e)npcSay(e,attitude(e)>=50?pick(['Safe travels.','Come again soon.','Mind the weather.']):pick(['Hmph.','Off you go, then.']),2200);closePanel();return}
    if(d.buy){const pr=+d.price;if(!pay(pr))return;const g=buy.find(q=>q.id===d.buy);if(g&&g.src==='stock'){if((town.stock[g.id]||0)<1){toast('shop','Sold out.',1500);return}stockAdd(g.id,-1)}
      giveItem(d.buy,1,true);if(e)law.rel[e.v.name]=Math.min(20,(law.rel[e.v.name]||0)+.2);shopSay=pick(['A fine choice.','Here you are.','That will serve you well.']);openShop(p,true);return}
    if(d.hot){if(sellStolenAt(p,e,d.hot))openShop(p,true);return}
    if(d.sell){const id=d.sell,pr=+d.price;const cl=(inv[id]||0)-stolenN(id);let n=d.all?cl:Math.min(1,cl);if(n<1)return;addXP('trade',n>3?3:1);if(!isCreative()){const can=Math.floor(Math.max(0,town.coin)/pr);if(can<1){shopSay='Sorry, the town chest is empty. I cannot pay you today.';openShop(p,true);return}n=Math.min(n,can)}takeItem(id,n);stockAdd(id,n);if(!isCreative())townPays(pr*n,'sales');shopSay=n>1?'I will take the lot.':'Good, the builders need these.';openShop(p,true);return}
    if(d.cloth){const pr=+d.price;if(!pay(pr))return;law.wardrobe.push(d.cloth);law.outfit=d.cloth;shopSay='It fits you like it was made for you. Because it was.';openShop(p,true);return}
    if(d.wear){law.outfit=d.wear;shopSay='Very handsome.';openShop(p,true);return}
    const k=d.act;if(!k)return;
    if(k==='chat'){addXP('charisma',1);shopSay=pick(rumours());law.rel[e.v.name]=Math.min(20,(law.rel[e.v.name]||0)+.3);openShop(p,true)}
    else if(k==='haggle'){const ch=clamp(.35+presence()/120+(attitude(e)-50)/200+skill('charisma')*.03,.1,.9);addXP('charisma',3);const ok=Math.random()<ch;law.haggle[p.id]={day:dayCount,m:ok?.85:1.1};
      shopSay=ok?pick(['Fine, fine. For you, a better price today.','You drive a hard bargain. Agreed.']):pick(['Do I look like a fool? The price just went up.','Try that again and I will call the constable.']);if(!ok)law.rel[e.v.name]=(law.rel[e.v.name]||0)-1;openShop(p,true)}
    else if(k==='room'){closePanel();openSleep65('inn',{p})}
    else if(k==='dice'){if(!pay(5))return;law.gambled++;const roll=[1+(Math.random()*6|0),1+(Math.random()*6|0)],mine=[1+(Math.random()*6|0),1+(Math.random()*6|0)];const ms=mine[0]+mine[1],ts=roll[0]+roll[1];
      if(ms>ts){townPays(10,'dice');shopSay='You rolled '+ms+' against '+ts+'. You win 10!'}else if(ms===ts){townPays(5,'dice');shopSay='Both '+ms+'. A draw, your coins back.'}else shopSay='You rolled '+ms+' against '+ts+'. The house wins.';openShop(p,true)}
    else if(k==='wash'){if(!pay(2))return;law.dirt=0;shopSay='Good as new.';openShop(p,true)}
    else if(k==='don5'||k==='don20'){const n=k==='don5'?5:20;if(!pay(n))return;addStandings({settlers:n===5?1:4},'a gift to the chapel',{public:true});addRenown(n===5?.3:1);shopSay='Bless you. The poor will eat tonight.';openShop(p,true)}
    else if(k==='confess'){if(law.confessDay===dayCount){shopSay='You confessed already today. Go and do better.'}else{law.confessDay=dayCount;if(standing('settlers')<0){addStanding('settlers',2,'confession',{public:true});shopSay='You are forgiven. But a debt to the law is still a debt.'}else shopSay='You have little to confess, my child.'}openShop(p,true)}
    else if(k==='paybounty'){const n=Math.round(town.bounty);if(!pay(n))return;clearBounty('You paid your bounty of '+n+' coins.');addStandings({settlers:1,crown:2},'settling your debts',{public:true});openShop(p,true)}
    else if(k==='surrender'){closePanel();goToJail(p)}
    else if(k==='notices'){const ev=(town.lawEvents||[]).slice(-8).reverse();shopSay=ev.length?ev.map(x=>'Day '+x.d+': '+x.t).join(' · '):'No notices. A quiet village.';openShop(p,true)}
    else if(k==='rob'){closePanel();robTill(p,e)}
    else if(k==='steal'){closePanel();pocketGoods(p)}}}
function pay(n,why){if(isCreative()||n<=0)return true;if(law.purse<n){toast('purse','Your purse is short. You have '+law.purse+' coins.',2200);return false}law.purse-=n;town.coin+=n;ledger('spent',n);return true}
/* ---------- crimes and witnesses ---------- */
const CRIME={theft:{h:-4,b:12,t:'theft'},robbery:{h:-12,b:45,t:'robbery'},assault:{h:-6,b:20,t:'assault'}};
function witnessesAt(x,z){const W=[];for(const e of villagers()){if(e.v.sleeping||e.hidden)continue;const d=Math.hypot(e.x-x,e.z-z);const lawman=e.v.job&&(e.v.job.k==='constable'||e.v.job.k==='guard');if(d<(lawman?20:12))W.push([d,e])}W.sort((a,b)=>a[0]-b[0]);return W.map(q=>q[1])}
function reportCrime(kind,w,direct){const c=CRIME[kind];town.bounty=(town.bounty||0)+c.b;addRenown(-c.b/8);
  town.lawEvents=town.lawEvents||[];town.lawEvents.push({d:dayCount,t:(w?w.v.name+' reported a '+c.t:'A '+c.t+' was reported')+'. Bounty now '+Math.round(town.bounty)+'.'});if(town.lawEvents.length>30)town.lawEvents.shift();
  crier('Wanted, for '+c.t+'. A reward of '+Math.round(town.bounty)+' coins.');if(w)w.v.report=null;
  if(lawmen().length&&!isCalm())law.wanted=45;
  toast('bounty',(direct?'A lawman saw it. ':'')+'You are wanted. Bounty: '+Math.round(town.bounty)+' coins.',4000)}
function clearBounty(msg){town.bounty=0;law.wanted=0;for(const e of villagers())if(e.v.cur==='arrest'){e.v.cur=null}toast('bounty',msg,3500);
  town.lawEvents=town.lawEvents||[];town.lawEvents.push({d:dayCount,t:msg})}
const lawmen=()=>villagers().filter(e=>e.v.job&&(e.v.job.k==='constable'||e.v.job.k==='guard'));
const isCalm=()=>typeof mode!=='undefined'&&mode==='calm';
function robTill(p,e){const take=8+(Math.random()*20|0);const got=Math.min(take,Math.max(3,Math.round(town.coin*.05)));town.coin=Math.max(0,town.coin-got);law.purse+=got;ledger('stolen',got);
  if(e){npcSay(e,'Take it and go! Please!',3000);law.rel[e.v.name]=(law.rel[e.v.name]||0)-15;e.v.scared=dayCount}
  toast('rob','You took '+got+' coins from the till.',2500);crime('robbery',p.cx,p.cz,e)}
function pocketGoods(p){const g=shopGoods(shopKind(p));const q=g[(Math.random()*g.length)|0];if(!q)return;if(q.src==='stock'){if((town.stock[q.id]||0)<1){toast('steal','The shelf is empty.',1800);return}stockAdd(q.id,-1)}giveItem(q.id,1,true);
  toast('steal','You pocketed some '+ITEMS[q.id].label+'.',2200);crime('theft',p.cx,p.cz,null)}
function goToJail(p){const f=$('#fade');f.style.transition='opacity 1.2s';f.style.opacity=1;inMenu=true;
  setTimeout(()=>{const fine=Math.round(law.purse*.25);law.purse-=fine;const n=Math.round(town.bounty);tod=.01;dayCount++;computeLandValue();
    const desk=props.find(q=>q.tid==='constable')||props.find(q=>q.tid==='watch');const tx=desk?desk.cx+2:(town.hall?town.hall.cx+3:P.x),tz=desk?desk.cz+2:(town.hall?town.hall.cz+3:P.z);
    P.x=tx;P.z=tz;P.y=groundY(Math.floor(tx),Math.floor(tz))+1.05;P.vx=P.vy=P.vz=0;P.hunger=Math.max(25,P.hunger-20);P.thirst=Math.max(25,P.thirst-20);
    clearBounty('You served a night in the stocks for a bounty of '+n+'. Fine paid: '+fine+' coins.');addStandings({settlers:2,crown:3},'facing the law',{public:true});f.style.opacity=0;inMenu=false},1600)}
/* the arrest: a lawman reaches you */
function openArrest(e,hue){if(inMenu)return;law.arrestT=25;if(hue&&!(town.bounty>0)){law.hue=0;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const fine=15;showScreen(`<div class="panel"><h2>Caught!</h2><p class="say">"${e.v.name}: We saw what you did! Make it right, or answer to the manor court."</p><button class="btn pri" data-a="pay">Pay a fine of ${fine} coins</button><button class="btn" data-a="jail">Go quietly (one night in the stocks)</button></div>`);scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();if(b.dataset.a==='pay'){if(!pay(fine))return;for(const o of villagers())if(o.v.report)o.v.report=null;closePanel();toast('fine','You paid the fine. The matter is settled.',2500)}else{for(const o of villagers())if(o.v.report)o.v.report=null;closePanel();goToJail(null)}};return}if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const n=Math.round(town.bounty);
  showScreen(`<div class="panel"><h2>Halt!</h2><p class="say">"${e.v.name}, ${JOBNAME[e.v.job.k]}: you have a price of ${n} coins on your head. Pay it, or come with me."</p>
  <div class="stats"><div><b>${isCreative()?'free':law.purse}</b><span>your purse</span></div><div><b>${n}</b><span>bounty</span></div></div>
  <button class="btn pri" data-a="pay">Pay ${n} coins</button><button class="btn" data-a="jail">Go quietly (one night in the stocks)</button><button class="btn warn" data-a="run">Run</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();const a=b.dataset.a;
    if(a==='pay'){if(!pay(n))return;closePanel();clearBounty('You paid your bounty of '+n+' coins.')}
    else if(a==='jail'){closePanel();goToJail(null)}
    else{closePanel();addStandings({settlers:-1,crown:-2},'resisting arrest',{public:true});law.wanted=60;npcSay(e,'Stop in the name of the Crown!',2500)}}}
/* ---------- villager brain additions: reporting, chasing, fleeing, greeting ---------- */
function lawBrain(e,dt){const v=e.v;
  if(v.report){v.report.t-=dt;v.act='Running to tell the constable';
    const desk=props.find(q=>q.tid==='constable')||props.find(q=>q.tid==='watch')||town.hall;const gx=desk.cx,gz=desk.cz,gy=desk.y||groundY(Math.floor(gx),Math.floor(gz))+1;
    goTo(e,'report',()=>({goal:nearGoal(gx,gz,gy,2.5),gx:Math.floor(gx),gy,gz:Math.floor(gz)}),dt*1.4);
    if(v.report.t<=0){const k=v.report.kind;v.report=null;v.cur=null;reportCrime(k,e,false)}return true}
  if(law.hue>0&&law.huers&&law.huers.has(e.id)&&!v.sleeping&&!bmOn){const d=Math.hypot(P.x-e.x,P.z-e.z);if(d<30){v.act='Joining the hue and cry';steer(e,P.x,P.z,e.def.speed*1.3,dt);if(d<1.6&&law.arrestT<=0)openArrest(e,true);return true}}
  if(law.wanted>0&&town.bounty>0&&v.job&&(v.job.k==='constable'||v.job.k==='guard')&&!v.sleeping){const d=Math.hypot(P.x-e.x,P.z-e.z);
    if(d<28){v.act='Chasing you down';steer(e,P.x,P.z,e.def.speed*1.35,dt);if(d<1.8&&law.arrestT<=0&&!bmOn)openArrest(e);return true}}
  if(town.bounty>=40&&!v.job?.k?.match(/constable|guard/)){const d=Math.hypot(P.x-e.x,P.z-e.z);if(d<6&&!v.sleeping&&!bmOn){v.act='Keeping away from you';steer(e,e.x-(P.x-e.x)*2,e.z-(P.z-e.z)*2,e.def.speed*1.2,dt);return true}}
  return false}
/* when the player is close, villagers say something now and then */
function greetTick(dt){law.sayT-=dt;if(law.sayT>0||bmOn||inMenu)return;law.sayT=2.5;
  let best=null,bd=4.5;for(const e of villagers()){if(e.v.sleeping||e.v.report)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;best=e}}
  if(!best)return;const k=best.v.name;if(law.said[k]&&performance.now()-law.said[k]<45000)return;law.said[k]=performance.now();law.sayT=7;
  let s=greetLine(best);if(best.v.mood<35&&Math.random()<.5)s=pick(['Leave me be. '+(best.v.reasons&&best.v.reasons.find(r=>r[0]<0)?best.v.reasons.find(r=>r[0]<0)[1].replace(/[.!]+$/,'')+'.':'It has been a hard week.'),'Not now.'])
  npcSay(best,s,3000)}
/* ---------- talking to villagers (first person) ---------- */
function openTalk(e){if(!e||e.dead)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);moodOf(e);const v=e.v;const a=attitude(e);const rel=Math.round(law.rel[v.name]||0);
  const said=v._say||greetLine(e);v._say=null;
  const catching=!!v.report;
  showScreen(`<div class="panel"><h2>${v.name}</h2><p>${lifeLabel(e)} · ${v.job?'Works as a '+JOBNAME[v.job.k]:lifeStage(e)==='child'?'Too young to work':v.retired?'Retired':'Looking for work'} · feels <span class="tag">${ATT_WORD(a)}</span> toward you · friendship ${rel>0?'+':''}${rel}</p><p class="say">"${catching?'Get away from me! I am going to the constable!':said}"</p>
  ${catching?`<button class="btn pri" data-a="persuade">Talk them down</button><button class="btn" data-a="bribe">Bribe them (${CRIME[v.report.kind].b} coins)</button><button class="btn warn" data-a="threaten">Threaten them</button>`:
  `<button class="btn" data-a="greet">Greet</button><button class="btn" data-a="rumour">Ask what is new</button><button class="btn" data-a="gift">Give a gift</button><button class="btn warn" data-a="taunt">Insult</button><button class="btn" data-a="info">How are they doing?</button>`}
  <button class="btn pri" data-a="close">Goodbye</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();const k=b.dataset.a;const r=law.rel[v.name]||0;
    if(k==='close'){closePanel();return}
    if(k==='info'){openVillagerInfo(e);return}
    if(k==='greet'){if(v.greetDay!==dayCount){v.greetDay=dayCount;law.rel[v.name]=Math.min(20,r+1)}v._say=pick(a>=50?['And a good day to you too!','Always nice to see a friendly face.']:['...Good day.','Hm. Hello.']);openTalk(e)}
    else if(k==='rumour'){v._say=pick(rumours());openTalk(e)}
    else if(k==='gift'){const food=Object.keys(inv).filter(id=>ITEMS[id]&&ITEMS[id].kind==='food'&&inv[id]>0);if(!food.length){v._say='That is kind, but you have nothing to give.';openTalk(e);return}
      const id=food.sort((x,y)=>(ITEMS[y].food.hunger||0)-(ITEMS[x].food.hunger||0))[0];takeItem(id,1);law.rel[v.name]=Math.min(20,r+3);v.giftDay=dayCount;addStandings({settlers:.5},'a gift',{witnesses:[e]});v._say='For me? '+ITEMS[id].label+'! Thank you kindly.';openTalk(e)}
    else if(k==='taunt'){law.rel[v.name]=r-3;v.insult=dayCount;addStandings({[groupOf(e)]: -1, settlers:-.5},'insulting '+v.name,{witnesses:[e]});v._say=pick(['How dare you!','I will remember that.','Steward, that was cruel.']);openTalk(e)}
    else if(k==='persuade'){const ch=clamp(.3+presence()/100+(attitude(e)-40)/150,.08,.9);if(Math.random()<ch){v.report=null;v.cur=null;law.rel[v.name]=r-1;closePanel();npcSay(e,'Fine. I saw nothing. This once.',3000)}else{closePanel();npcSay(e,'Nice words will not save you!',2500);if(v.report)v.report.t=Math.min(v.report.t,2)}}
    else if(k==='bribe'){const n=CRIME[v.report.kind].b;if(!pay(n))return;v.report=null;v.cur=null;addStandings({settlers:-1,crown:-2},'bribery',{witnesses:[e]});closePanel();npcSay(e,'I did not see a thing.',2500)}
    else if(k==='threaten'){const ch=clamp(.25+(-standing(groupOf(e)))/200+((OUTFITS[law.outfit]||{}).armor?.15:0),.05,.75);closePanel();addStandings({[groupOf(e)]:-3,settlers:-1},'threatening '+v.name,{witnesses:[e]});
      if(Math.random()<ch){v.report=null;v.cur=null;v.scared=dayCount;npcSay(e,'All right! All right! I will keep quiet!',2500)}else{npcSay(e,'You do not scare me!',2500);if(v.report)v.report.t=Math.min(v.report.t,2);}}}}
/* ---------- per tick ---------- */
let lawT=0;
function lawTick(dt){if(!running)return;if(law.hue>0)law.hue-=dt;
  if(!isCreative()&&!bmOn){const moving=Math.hypot(P.vx||0,P.vz||0)>.5;if(P.inWater)law.dirt=Math.max(0,law.dirt-dt*12);else{if(inp&&(inp.mine||inp.keyMine))law.dirt=Math.min(100,law.dirt+dt*1.2);if(moving&&!roadG[Math.floor(P.x)+Math.floor(P.z)*SX])law.dirt=Math.min(100,law.dirt+dt*.08)}}
  if(law.arrestT>0)law.arrestT-=dt;
  if(law.wanted>0){const near=lawmen().some(e=>Math.hypot(e.x-P.x,e.z-P.z)<30);if(near)law.lost=0;else{law.lost+=dt;if(law.lost>20){law.wanted=0;law.lost=0;toast('bounty','You lost the lawmen. Your bounty still stands.',3500)}}}
  else if(town.bounty>0&&!isCalm()){for(const e of lawmen())if(!e.v.sleeping&&Math.hypot(e.x-P.x,e.z-P.z)<10){law.wanted=45;npcSay(e,'You there! Stop!',2500);break}}
  greetTick(dt);
  lawT-=dt;if(lawT>0)return;lawT=2;
  if(town.hall&&law.stipendDay!==dayCount){if(law.stipendDay&&!isCreative()){const s=clamp(Math.round((town.lastInc||0)*.12),3,40);if(town.coin>=s){town.coin-=s;law.purse+=s;ledger('stipend',s);toast('stipend','Your steward paid you a stipend of '+s+' coins.',3000)}}law.stipendDay=dayCount}
  for(const e of villagers()){if(e.v.cur!=='social')continue;for(const p of props){const k=shopKind(p);if(!k||k==='law')continue;if(Math.abs(p.cx-e.x)<3.5&&Math.abs(p.cz-e.z)<3.5){p.sales=(p.sales||0)+1;if(!isCreative()&&Math.random()<.25)town.coin+=1;break}}}}
/* hooks */
function lawUseProp(p){if(p.tid==='housedoor'){const l=p.lot?lotOf(p.lot):null;if(l){openLotPanel(l,true);return true}}if(p.tid==='well'&&law.dirt>10){/* v107 claudeB: a bucket at the well is a partial wash */hyg107Wash(P,'well');toast('wash',HYG107.WAYS.well.line,2200);return true}
  const k=shopKind(p);if(!k)return false;openShop(p);return true}
function lawChip(){if(isCreative())return town.bounty>0?' · WANTED':'';return' · purse '+law.purse+(town.bounty>0?' · WANTED '+Math.round(town.bounty):'')}
function lawSave(){return{purse:law.purse,wardrobe:law.wardrobe,outfit:law.outfit,dirt:Math.round(law.dirt),rel:law.rel,stipendDay:law.stipendDay,confessDay:law.confessDay}}
function lawLoad(d){lawReset();if(!d)return;Object.assign(law,{purse:d.purse??30,wardrobe:d.wardrobe||['tunic'],outfit:d.outfit||'tunic',dirt:d.dirt||0,rel:d.rel||{},stipendDay:d.stipendDay||0,confessDay:d.confessDay||0})}
function lawReset(){Object.assign(law,{purse:30,wardrobe:['tunic'],outfit:'tunic',dirt:0,rel:{},wanted:0,lost:0,stipendDay:0,haggle:{},said:{},sayT:0,arrestT:0,visits:0,gambled:0,confessDay:0})}
function openVillager(e,back){if(bmOn||back)openVillagerInfo(e,back);else openTalk(e)}

/* ===================== ROADS AS A NETWORK, CITIES: SKYLINES STYLE ===================== */
/* Roads are finished pieces, not painted blocks. A road is a segment between two nodes (optionally curved).
   Each segment follows its shared graded profile, with textured paving, restrained curbs and continuous joins. Underneath, the network is rasterised into roadG/roadT so that
   villagers, traffic, noise, land value and the zoning grid all know where the roads are and what they do. */
const RT=[null,
 {id:1,n:'Footpath',w:1,blk:'path',cap:3,cost:1,tier:1,lv:1,noise:0,spd:1.0,d:'A narrow dirt path for walkers. Cheap, quiet, slow.'},
 {id:2,n:'Dirt Lane',w:2,blk:'path',cap:6,cost:1,tier:1,lv:2,noise:.2,spd:1.08,d:'A two cart lane. The backbone of any hamlet.'},
 {id:3,n:'Cobble Street',w:2,blk:'cobble',curb:1,cap:10,cost:3,tier:2,lv:4,noise:.5,spd:1.18,d:'Paved with cobbles and edged with curbs. Faster carts and better land value.'},
 {id:4,n:'Market Avenue',w:3,blk:'cobble',mid:'stone_brick',curb:1,cap:16,cost:5,tier:3,lv:6,noise:.8,spd:1.22,d:'Three cobbled lanes with a stone centre. Handles busy market traffic.'},
 {id:5,n:'Royal Boulevard',w:5,blk:'cobble',median:1,curb:1,cap:26,cost:8,tier:5,lv:9,noise:1.1,spd:1.3,d:'Two carriageways and a tree lined median. Lifts land value but is loud.'}];
const roadT=new Uint8Array(SX*SZ);       // low 4 bits: road type, high bits: role (0 lane, 1 centre, 2 median)
const zgrid=new Uint8Array(SX*SZ);let zgDirty=true;
const net={nodes:[],segs:[],nid:1,sid:1,ver:1};
const RD={a:null,ctrl:null,cur:null,type:2,curve:false,snap:true,pend:null,down:null,mode:'build'};
const rtAt=i=>RT[roadT[i]&15]||(roadG[i]===2?RT[3]:roadG[i]===1?RT[2]:null);
function trafficCapT(x,z){const t=rtAt(x+z*SX);return t?t.cap:3}
function roadSpeed(x,z){const i=x+z*SX;if(!roadG[i])return 1;const t=rtAt(i);return t?t.spd:1.1}
function roadTypeLV(x,z){let best=0;for(let dz=-3;dz<=3;dz+=3)for(let dx=-3;dx<=3;dx+=3){const X=x+dx,Z=z+dz;if(X<0||Z<0||X>=SX||Z>=SZ)continue;const t=roadT[X+Z*SX]&15;if(t&&RT[t].lv>best)best=RT[t].lv}return best}
/* ---------- network geometry ---------- */
const nodeById=id=>net.nodes.find(n=>n.id===id);
function bez(a,c,b,t){const q=1-t;if(!c)return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];return[q*q*a[0]+2*q*t*c[0]+t*t*b[0],q*q*a[1]+2*q*t*c[1]+t*t*b[1]]}
function bezD(a,c,b,t){if(!c)return[b[0]-a[0],b[1]-a[1]];const q=1-t;return[2*q*(c[0]-a[0])+2*t*(b[0]-c[0]),2*q*(c[1]-a[1])+2*t*(b[1]-c[1])]}
const segEnds=s=>{const A=nodeById(s.a),B2=nodeById(s.b);return[[A.x,A.z],s.c,[B2.x,B2.z]]};
function curveLen(a,c,b){let L=0,p=a;for(let k=1;k<=16;k++){const q=bez(a,c,b,k/16);L+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q}return L}
function segPoly(s,n){const[a,c,b]=segEnds(s);const o=[];for(let k=0;k<=n;k++)o.push(bez(a,c,b,k/n));return o}
function closestOnSeg(s,p){const[a,c,b]=segEnds(s);let best={d:1e9,t:0,pt:a};for(let k=0;k<=48;k++){const t=k/48,q=bez(a,c,b,t);const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best.d)best={d,t,pt:q}}
  for(let it=0;it<2;it++){const step=1/48/(it+1);for(const t of[best.t-step,best.t+step]){if(t<0||t>1)continue;const q=bez(a,c,b,t);const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best.d)best={d,t,pt:q}}}return best}
function newNode(x,z){const n={id:net.nid++,x,z};net.nodes.push(n);return n}
function splitSeg(s,t){const[a,c,b]=segEnds(s);const p=bez(a,c,b,t);const n=newNode(p[0],p[1]);let lc=null,rc=null;if(c){lc=[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];rc=[c[0]+(b[0]-c[0])*t,c[1]+(b[1]-c[1])*t]}
  const s2={id:net.sid++,a:n.id,b:s.b,c:rc,t:s.t};s.b=n.id;s.c=lc;net.segs.push(s2);return n}
function nodeNear(p,r){let best=null,bd=r;for(const n of net.nodes){const d=Math.hypot(n.x-p[0],n.z-p[1]);if(d<bd){bd=d;best=n}}return best}
function snapPoint(p){const n=nodeNear(p,1.8);if(n)return{p:[n.x,n.z],node:n};let bs=null,bd=1.4,bt=0;for(const s of net.segs){const r=closestOnSeg(s,p);if(r.d<bd){bd=r.d;bs=s;bt=r.t}}
  if(bs)return{p:bez(...segEnds(bs),bt),seg:bs,t:bt};return{p}}
function nodeFor(p){const sn=snapPoint(p);if(sn.node)return sn.node;if(sn.seg){if(sn.t<.04)return nodeById(sn.seg.a);if(sn.t>.96)return nodeById(sn.seg.b);return splitSeg(sn.seg,sn.t)}return newNode(p[0],p[1])}
function segIntersections(a,c,b,skip){const n=24,P=[];for(let k=0;k<=n;k++)P.push(bez(a,c,b,k/n));const hits=[];
  for(const s of net.segs){if(skip.has(s.a)||skip.has(s.b)){}const Q=segPoly(s,24);
    for(let i=0;i<n;i++)for(let j=0;j<24;j++){const p1=P[i],p2=P[i+1],q1=Q[j],q2=Q[j+1];const d1x=p2[0]-p1[0],d1z=p2[1]-p1[1],d2x=q2[0]-q1[0],d2z=q2[1]-q1[1];const den=d1x*d2z-d1z*d2x;if(Math.abs(den)<1e-9)continue;
      const u=((q1[0]-p1[0])*d2z-(q1[1]-p1[1])*d2x)/den,v=((q1[0]-p1[0])*d1z-(q1[1]-p1[1])*d1x)/den;if(u<0||u>1||v<0||v>1)continue;
      const t=(i+u)/n,pt=[p1[0]+d1x*u,p1[1]+d1z*u];if(t<.03||t>.97)continue;hits.push({t,pt,s})}}
  hits.sort((x,y)=>x.t-y.t);const out=[];for(const h of hits)if(!out.some(o=>Math.hypot(o.pt[0]-h.pt[0],o.pt[1]-h.pt[1])<2.5))out.push(h);return out}
/* add a road: endpoints snap to nodes or split existing roads; crossings become junctions */
function addRoad(A,C,Bp,type){const a0=nodeFor(A),b0=nodeFor(Bp);if(a0===b0)return 0;
  const a=[a0.x,a0.z],b=[b0.x,b0.z];const hits=segIntersections(a,C,b,new Set([a0.id,b0.id]));
  const chain=[a0];for(const h of hits){let n=nodeNear(h.pt,1.6);if(!n){const r=closestOnSeg(h.s,h.pt);n=r.t<.04?nodeById(h.s.a):r.t>.96?nodeById(h.s.b):splitSeg(h.s,r.t)}if(n!==chain[chain.length-1]&&n!==b0)chain.push(n)}chain.push(b0);
  let made=0;if(C&&chain.length>2){// split the curve at the junction params so it still bends through them
    let curA=a,curC=C,curB=b,tPrev=0;const ts=hits.map(h=>h.t);
    for(let k=1;k<chain.length;k++){const n0=chain[k-1],n1=chain[k];let c=null;
      if(k<chain.length-1){const tt=(ts[k-1]-tPrev)/(1-tPrev);c=[curA[0]+(curC[0]-curA[0])*tt,curA[1]+(curC[1]-curA[1])*tt];const rc=[curC[0]+(curB[0]-curC[0])*tt,curC[1]+(curB[1]-curC[1])*tt];curA=[n1.x,n1.z];curC=rc;tPrev=ts[k-1]}else c=curC;
      net.segs.push({id:net.sid++,a:n0.id,b:n1.id,c,t:type});made++}}
  else for(let k=1;k<chain.length;k++){if(chain[k-1]===chain[k])continue;net.segs.push({id:net.sid++,a:chain[k-1].id,b:chain[k].id,c:chain.length===2?C:null,t:type});made++}
  net.ver++;return made}
function removeSegs(list){const ids=new Set(list.map(s=>s.id));net.segs=net.segs.filter(s=>!ids.has(s.id));const used=new Set();for(const s of net.segs){used.add(s.a);used.add(s.b)}net.nodes=net.nodes.filter(n=>used.has(n.id));net.ver++}
const netClone=()=>JSON.parse(JSON.stringify({nodes:net.nodes,segs:net.segs,nid:net.nid,sid:net.sid,gate:net.gate||null}));
function netRestore(d){net.nodes=d.nodes||[];net.segs=d.segs||[];net.nid=d.nid||1;net.sid=d.sid||1;net.gate=d.gate||net.gate||null;net.ver++;rasterNet();markRoadChunks()}
/* ---------- rasterise: the function layer under the visuals ---------- */
function segCells(s,cb){const[a,c,b]=segEnds(s);const T=RT[s.t];const w=T.w,lo=-(w-1)/2;const L=curveLen(a,c,b);const n=Math.max(2,Math.ceil(L*3));
  for(let k=0;k<=n;k++){const t=k/n;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl,nz=d[0]/dl;
    for(let col=0;col<w;col++)for(const h of[0,.5]){if(h&&col===w-1)continue;const o=lo+col+h;const X=Math.floor(p[0]+nx*o),Z=Math.floor(p[1]+nz*o);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;
      cb(X,Z,T.median&&col===2?2:(T.mid&&col===1?1:0))}}}
let netRasterVer=0;
function rasterNet(){for(let i=0;i<roadT.length;i++)if(roadT[i]){roadT[i]=0;if(roadG[i]&&!isLegacyRoad(i))roadG[i]=0}
  for(const s of net.segs){const T=RT[s.t];if(T.wall)continue;segCells(s,(x,z,role)=>{const i=x+z*SX;const cur=roadT[i];if(cur&&(cur>>4)<role)return;roadT[i]=s.t|(role<<4);roadG[i]=role===2?3:(T.blk==='cobble'?2:1);if(zone[i]&&zone[i]!==2)zone[i]=0})}
  for(const n of net.nodes){let w=0,t=0,deg=0;for(const s of net.segs)if((s.a===n.id||s.b===n.id)&&!RT[s.t].wall){deg++;if(RT[s.t].w>w){w=RT[s.t].w;t=s.t}}if(!t)continue;const r=deg===1&&w>=2&&!RT[t].hidden?w/2+.7:w/2;
    for(let dz=-Math.ceil(r);dz<=Math.ceil(r);dz++)for(let dx=-Math.ceil(r);dx<=Math.ceil(r);dx++){const X=Math.floor(n.x+dx),Z=Math.floor(n.z+dz);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;if(Math.hypot(X+.5-n.x,Z+.5-n.z)>r+.2)continue;const i=X+Z*SX;roadT[i]=t;roadG[i]=RT[t].blk==='cobble'?2:1;if(zone[i]&&zone[i]!==2)zone[i]=0}}
  netRasterVer=net.ver;zgDirty=true;ovDirty=true;town.anaVer=-1}
function isLegacyRoad(i){const x=i%SX,z=(i/SX)|0;const g=groundY(x,z);if(g<0)return false;const b=world[IDX(x,g,z)];return b===BID.path||b===BID.cpath}
function markRoadChunks(){for(let i=0;i<roadT.length;i+=1)if(roadT[i]){const x=i%SX,z=(i/SX)|0;dirtyChunks.add((x>>4)+(z>>4)*NCX)}roadMeshVer=-1}
/* ---------- the road mesh ---------- */
let roadMesh=null,roadMeshN=0,roadMeshVer=-1,roadMeshWV=-1,roadMeshT=0;
function surfAt(x,z){const X=Math.floor(x),Z=Math.floor(z);if(X<1||Z<1||X>=SX-1||Z>=SZ-1)return SEA+1;const g=groundY(X,Z);const fx=x-X,fz=z-Z;
  const c00=naturalCornerY(X,Z,g+1),c10=naturalCornerY(X+1,Z,g+1),c01=naturalCornerY(X,Z+1,g+1),c11=naturalCornerY(X+1,Z+1,g+1);
  const top=g+1;const bil=(c00*(1-fx)+c10*fx)*(1-fz)+(c01*(1-fx)+c11*fx)*fz;return Math.max(bil,Math.min(top,bil+.6))}
function tileRect(name){const i=T[name];return tileUV(i)}
function pushQuad(V,p0,p1,p2,p3,uv,L){const[u0,v0,u1,v1]=uv;const P=[[p0,u0,v0],[p1,u1,v0],[p2,u1,v1],[p0,u0,v0],[p2,u1,v1],[p3,u0,v1]];for(const[p,u,v]of P)V.push(p[0],p[1],p[2],u,v,L[0],L[1],L[2])}
const LT=[1,0,.97],LS=[1,0,.74],LC=[1,0,.88];

function segSamples(s){const[a,c,b]=segEnds(s);const T=RT[s.t];const L=curveLen(a,c,b);const n=Math.max(1,Math.round(L));const half=T.w/2;const S=[];
  for(let k=0;k<=n;k++){const t=k/n;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl,nz=d[0]/dl;let h=-1;
    for(let o=-half;o<=half+.01;o+=.5){const qx=p[0]+nx*o,qz=p[1]+nz*o;h=Math.max(h,surfRaw(qx,qz));if(world[IDX(clamp(Math.floor(qx),0,SX-1),SEA,clamp(Math.floor(qz),0,SZ-1))]===WATER)h=Math.max(h,SEA+1.35)}S.push({p,nx,nz,h})}
  // smooth along the length so the road reads as one piece, never sinking below the ground by much
  const H=S.map(q=>q.h);for(let k=0;k<S.length;k++){let sum=0,w=0;for(let j=-2;j<=2;j++){const q=H[k+j];if(q===undefined)continue;sum+=q;w++}S[k].y=Math.max(sum/w,H[k]-.3)+.06}
  /* v113 claudeA: ends meet their neighbours at the shared node height, so chained (walked) roads have no seam */if(S.length>2){S[0].y=H[0]+.06;S[S.length-1].y=H[H.length-1]+.06}
  return S}
function buildRoadMesh(){return HH.routes1208.roads()}
function drawRoadMesh(){if(netRasterVer!==net.ver){rasterNet();markRoadChunks()}
  if(roadMeshVer!==net.ver||(roadMeshWV!==worldVer&&performance.now()-roadMeshT>1500)){roadMeshT=performance.now();buildRoadMesh()}
  if(!roadMeshN)return;const wasCull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);
  gl.bindBuffer(gl.ARRAY_BUFFER,roadMesh);gl.vertexAttribPointer(progT.a.aPos,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(progT.a.aUV,2,gl.FLOAT,false,32,12);gl.vertexAttribPointer(progT.a.aL,3,gl.FLOAT,false,32,20);
  gl.drawArrays(gl.TRIANGLES,0,roadMeshN);gl.disable(gl.POLYGON_OFFSET_FILL);if(wasCull)gl.enable(gl.CULL_FACE)}
/* ---------- the zoning grid ---------- */
function computeZoneGrid(){zgrid.fill(0);const D=8;
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const i=x+z*SX;if(!roadG[i]||roadG[i]===3)continue;
    for(let dz=-D;dz<=D;dz++)for(let dx=-D;dx<=D;dx++){const X=x+dx,Z=z+dz;if(X<3||Z<3||X>=SX-3||Z>=SZ-3)continue;const j=X+Z*SX;if(roadG[j])continue;zgrid[j]=1}}
  zgDirty=false}
const zoneOK=i=>{if(S.freeBuild62!==false)return true;if(zgDirty)computeZoneGrid();return zgrid[i]===1};
function dropOrphanZones(){if(zgDirty)computeZoneGrid();let n=0;for(let i=0;i<zone.length;i++){const k=zone[i];if(!k||k===2||k===5||lotAt[i])continue;if(!zgrid[i]){zone[i]=0;n++}}if(n)ovDirty=true;return n}
/* ---------- placing ---------- */
function snapAngle(a,b){if(!RD.snap)return b;const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1)return b;const ang=Math.atan2(dz,dx),step=Math.PI/12,s=Math.round(ang/step)*step;
  if(Math.abs(ang-s)<.06)return[a[0]+Math.cos(s)*len,a[1]+Math.sin(s)*len];return b}
const cellC=c=>[c[0]+.5,c[1]+.5];
function endPoint(){if(!RD.a||!RD.cur)return null;const sn=snapPoint(cellC(RD.cur));if(sn.node||sn.seg)return sn.p;return snapAngle(RD.a,cellC(RD.cur))}
/* Cities: Skylines road rules: a new road may cross another only as a proper junction at a decent angle.
   It may not run along on top of another road, squeeze in right beside one, meet it at a knife-sharp angle,
   or leave stubby bits of road between junctions. */
const ROAD_MIN_ANGLE=30*Math.PI/180;
function angBetween(d1,d2){const l1=Math.hypot(d1[0],d1[1])||1,l2=Math.hypot(d2[0],d2[1])||1;return Math.acos(clamp((d1[0]*d2[0]+d1[1]*d2[1])/(l1*l2),-1,1))}
function nodeDirs(n){const out=[];for(const s of net.segs){if(s.a!==n.id&&s.b!==n.id)continue;const[a,c,b]=segEnds(s);const d=s.a===n.id?bezD(a,c,b,0):bezD(a,c,b,1);out.push(s.a===n.id?d:[-d[0],-d[1]])}return out}
function roadRules(a,c,b,type){const T=RT[type];const L=curveLen(a,c,b);if(L<3)return'Road segment too short';
  const sa=snapPoint(a),sb=snapPoint(b);const dA=bezD(a,c,b,0),dB=bezD(a,c,b,1),outB=[-dB[0],-dB[1]];
  const endDirs=(sn,pt)=>{if(sn.node)return nodeDirs(sn.node);if(sn.seg){const[x,y,z]=segEnds(sn.seg);const d=bezD(x,y,z,sn.t);return[d,[-d[0],-d[1]]]}return[]};
  for(const d of endDirs(sa,a)){const g=angBetween(dA,d);if(g<ROAD_MIN_ANGLE)return g<.2?'Overlaps an existing road':'Angle too sharp'}
  for(const d of endDirs(sb,b)){const g=angBetween(outB,d);if(g<ROAD_MIN_ANGLE)return g<.2?'Overlaps an existing road':'Angle too sharp'}
  /* crossings must be near square-ish, away from other junctions, and not too close to each other */
  const skip=new Set([sa.node&&sa.node.id,sb.node&&sb.node.id].filter(Boolean));const hits=segIntersections(a,c,b,skip);let lastT=0;
  for(const h of hits){const[x,y,z]=segEnds(h.s);const r=closestOnSeg(h.s,h.pt);const ds=bezD(x,y,z,r.t),dn=bezD(a,c,b,h.t);let ang=angBetween(dn,ds);if(ang>Math.PI/2)ang=Math.PI-ang;if(ang<ROAD_MIN_ANGLE)return'Angle too sharp at the crossing';
    const nn=nodeNear(h.pt,3.2);if(nn&&Math.hypot(nn.x-h.pt[0],nn.z-h.pt[1])>1.6)return'Too close to another junction';if((h.t-lastT)*L<3)return'Junctions too close together';lastT=h.t}
  if((1-lastT)*L<3&&hits.length)return'Junctions too close together';
  /* no running along or right beside another road */
  const n=Math.max(8,Math.ceil(L)),runs={};for(let k=1;k<n;k++){const t=k/n;const p=bez(a,c,b,t);if(Math.hypot(p[0]-a[0],p[1]-a[1])<2.5||Math.hypot(p[0]-b[0],p[1]-b[1])<2.5)continue;const d=bezD(a,c,b,t);
    for(const sg of net.segs){if(HH.hills1206?.adjacentRoad(sa,sb,sg,p,a,b,type))continue;const q=closestOnSeg(sg,p);const gap=q.d-(T.w+RT[sg.t].w)/2;const[x,y,z]=segEnds(sg);let ang=angBetween(d,bezD(x,y,z,q.t));if(ang>Math.PI/2)ang=Math.PI-ang;
      if(ang<.45&&gap<1.2){runs[sg.id]=(runs[sg.id]||0)+1;if(runs[sg.id]>=2)return gap<0?'Overlaps an existing road':'Too close to another road. Leave room for houses between roads.'}}}
  return null}
function roadCheck(a,c,b,type){const T=RT[type];const L=curveLen(a,c,b);const cost=isCreative()?0:Math.ceil(L*T.cost*Math.max(1,T.w/2));let lots=0,water=0,trees=0;const cells=new Set();
  const tmp={a:-1,b:-2,c,t:type};const saveA=nodeById;// sample cells along the would-be road
  const n=Math.max(2,Math.ceil(L*3)),lo=-(T.w-1)/2;for(let k=0;k<=n;k++){const t=k/n;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl,nz=d[0]/dl;
    for(let col=0;col<T.w;col++){const X=Math.floor(p[0]+nx*(lo+col)),Z=Math.floor(p[1]+nz*(lo+col));if(X<1||Z<1||X>=SX-1||Z>=SZ-1)continue;const i=X+Z*SX;if(cells.has(i))continue;cells.add(i);
      if(lotAt[i]>0)lots++;const g=groundY(X,Z);if(g<SEA+1||world[IDX(X,g+1,Z)]===WATER)water++;else for(let y=g+1;y<=g+3;y++){const q=world[IDX(X,y,Z)];if(q===LOG){trees++;break}}}}
  if(propOnCells(cells))lots++;return{L:Math.round(L),cost,lots,water,trees,cells,rule:roadRules(a,c,b,type)}}
function placeRoad(a,c,b,type){const T=RT[type];if(!isCreative()&&S.freeBuild62===false&&town.level<T.tier){toast('lock',T.n+' unlocks at '+TOWN_LEVELS[T.tier-1].n+'.',2500);return false}
  const ck=roadCheck(a,c,b,type);if(ck.L<1)return false;
  if(ck.rule){toast('road',ck.rule+'.',2600);return false}
  if(ck.lots){toast('road','A building is in the way. Roads cannot run through lots.',2600);return false}
  if(ck.water>1&&(T.wall||(!isCreative()&&bridgeSpan1205(a,c,b)>40))){toast('road',T.wall?'Walls cannot be built across water.':'That crossing is too long for a timber bridge (40 blocks of water at most).',3000);return false}if(ck.water>1&&!isCreative())ck.cost+=ck.water*4;
  if(!isCreative()&&town.coin<ck.cost){toast('coin','That road costs '+ck.cost+' coins. The treasury has '+Math.round(town.coin)+'.',3000);return false}
  txBegin();tx.net=netClone();const oldZ=[];let logs=0;
  for(const i of ck.cells){const X=i%SX,Z=(i/SX)|0;const g=groundY(X,Z);for(let y=g+1;y<=g+9;y++){if(HH.hills1206?.keepRoof(X,Z))break;const q=world[IDX(X,y,Z)];if(!q)continue;const d=B[q];if(d.bush||q===LOG||q===LEAVES||q===BID.logx||q===BID.logz){if(q===LOG)logs++;txSet(X,y,Z,AIR)}else break}oldZ.push([i,zone[i]])}
  addRoad(a,c,b,type);rasterNet();markRoadChunks();for(const o of oldZ)tx.zones.push(o);
  if(T.median&&!ST_DEF[type]){for(const s of net.segs)if(s.t===type){let k=0;segCells(s,(x,z,role)=>{if(role!==2)return;if((k++)%5)return;const i=x+z*SX;const r=roadG[i];roadG[i]=0;plantTree(x,z);roadG[i]=r})}}
  if(!isCreative()){town.coin-=ck.cost;tx.coin=ck.cost}if(logs)stockAdd('log',logs);txEnd();G.road=1;checkGoals();sfx.place();
  if(logs)toast('road','Cleared trees for the road. '+logs+' logs went to the stockpile.',2600);return true}
function upgradeSegAt(c){const p=cellC(c);let bs=null,bd=2.2;for(const s of net.segs){if(s.royal)continue;const r=closestOnSeg(s,p);if(r.d<bd){bd=r.d;bs=s}}if(!bs){toast('upg','Aim at a road and press A to upgrade it.',1800);return}
  if(bs.t===RD.type){toast('upg','That road is already a '+RT[RD.type].n+'.',1800);return}const T=RT[RD.type];if(!isCreative()&&S.freeBuild62===false&&town.level<T.tier){toast('lock',T.n+' unlocks at '+TOWN_LEVELS[T.tier-1].n+'.',2500);return}
  const[a,cc,b]=segEnds(bs);const ck=roadCheck(a,cc,b,RD.type);if(!isCreative()&&town.coin<ck.cost){toast('coin','Upgrading costs '+ck.cost+' coins.',2500);return}
  txBegin();tx.net=netClone();const from=RT[bs.t].n;bs.t=RD.type;net.ver++;rasterNet();markRoadChunks();if(!isCreative()){town.coin-=ck.cost;tx.coin=ck.cost}txEnd();sfx.place();toast('upg',from+' upgraded to '+T.n+'.',2200)}
function segsInRect(r){const out=[];for(const s of net.segs){if(s.royal)continue;const P=segPoly(s,16);if(P.some(([x,z])=>x>=r.x0&&x<=r.x1+1&&z>=r.z0&&z<=r.z1+1))out.push(s)}return out}
function bulldoze(sel){txBegin();tx.net=netClone();const oldZ=zone.slice();removeSegs(sel.segs);
  for(const[x,z]of sel.legacy){const i=x+z*SX;const g=groundY(x,z);tx.roads.push([i,roadG[i]]);txSet(x,g,z,GRASS);roadG[i]=0}
  rasterNet();markRoadChunks();zgDirty=true;const dropped=dropOrphanZones();for(let i=0;i<zone.length;i++)if(oldZ[i]!==zone[i])tx.zones.push([i,oldZ[i]]);
  txEnd();ovDirty=true;sfx.brk(BID.dirt);toast('doz','Bulldozed '+(sel.segs.length?sel.segs.length+' road piece'+(sel.segs.length>1?'s':''):'')+(sel.legacy.length?(sel.segs.length?' and ':'')+sel.legacy.length+' old path tiles':'')+(dropped?', with the zoning beside them':'')+'.',2600)}
/* ---------- pointer handling ---------- */
function roadDown(c){if(!c)return;RD.down=c;
  if(bm.sub==='erase'){RD.pend=null;bm.op={doz:true,start:c,cur:c};return}
  if(bm.sub==='upgrade'){bm.op={upg:true,start:c};return}
  if(!RD.a){const sn=snapPoint(cellC(c));RD.a=sn.p}RD.cur=c;bm.op={rd:true}}
function roadMove(c){if(!c)return;if(bm.op&&bm.op.doz){bm.op.cur=c;return}RD.cur=c;roadInfo()}
function roadUp(){const op=bm.op;bm.op=null;
  if(op&&op.upg){upgradeSegAt(op.start);return}
  if(op&&op.doz){const r=rectCells(op.start,op.cur);const segs=segsInRect(r);const legacy=r.c.filter(([x,z])=>roadG[x+z*SX]&&!roadT[x+z*SX]);if(!segs.length&&!legacy.length){toast('doz','No road there.',1800);return}RD.pend={segs,legacy,r};refreshConfirm();return}
  const e=endPoint();if(!e||!RD.a)return;if(Math.hypot(e[0]-RD.a[0],e[1]-RD.a[1])<1.2){roadInfo();return}
  if(RD.curve&&!RD.ctrl){RD.ctrl=e;setInfo('Now press A where the curve ends.',true);return}
  if(placeRoad(RD.a,RD.ctrl,e,RD.type)){const sn=snapPoint(e);RD.a=sn.p;RD.ctrl=null}roadInfo()}
function roadInfo(){if(!RD.a){setInfo(bm.sub==='upgrade'?'Press A on a road to turn it into a '+RT[RD.type].n+'.':'Aim where the road starts and press A.',true);return}const e=endPoint();
  if(!e){setInfo('Press A to place the next point. B finishes the road.',true);return}const ck=roadCheck(RD.a,RD.ctrl,e,RD.type);const T=RT[RD.type];
  setInfo(T.n+' · '+ck.L+' long · '+(isCreative()?'free':ck.cost+' coins')+(ck.trees?' · clears trees':'')+(ck.lots?' · blocked by a building':'')+(ck.water>1?' · crosses water':'')+(ck.rule?' · '+ck.rule:''),true)}
function roadReset(){RD.a=null;RD.ctrl=null;RD.cur=null;RD.pend=null;setInfo('')}
/* ---------- drawing the tool: preview ribbon, dashed guide, snap circles ---------- */
function ringQ(a,cx,y,cz,r,col,wd){const n=28;for(let k=0;k<n;k++){const t0=k/n*6.2832,t1=(k+1)/n*6.2832;const p=[[cx+Math.cos(t0)*r,cz+Math.sin(t0)*r],[cx+Math.cos(t1)*r,cz+Math.sin(t1)*r],[cx+Math.cos(t1)*(r-wd),cz+Math.sin(t1)*(r-wd)],[cx+Math.cos(t0)*(r-wd),cz+Math.sin(t0)*(r-wd)]];
  a.push(p[0][0],y,p[0][1],...col,p[1][0],y,p[1][1],...col,p[2][0],y,p[2][1],...col,p[0][0],y,p[0][1],...col,p[2][0],y,p[2][1],...col,p[3][0],y,p[3][1],...col)}}
function discQ(a,cx,y,cz,r,col){const n=20;for(let k=0;k<n;k++){const t0=k/n*6.2832,t1=(k+1)/n*6.2832;a.push(cx,y,cz,...col,cx+Math.cos(t0)*r,y,cz+Math.sin(t0)*r,...col,cx+Math.cos(t1)*r,y,cz+Math.sin(t1)*r,...col)}}
function ribbonQ(a,A,C,Bp,w,col,yo){const L=curveLen(A,C,Bp);const n=Math.max(2,Math.ceil(L));const half=w/2;let prev=null;
  for(let k=0;k<=n;k++){const t=k/n,p=bez(A,C,Bp,t),d=bezD(A,C,Bp,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl,nz=d[0]/dl;const y=surfAt(p[0],p[1])+(yo||.15);
    const l=[p[0]+nx*half,y,p[1]+nz*half],r=[p[0]-nx*half,y,p[1]-nz*half];if(prev)a.push(...prev[0],...col,...prev[1],...col,...r,...col,...prev[0],...col,...r,...col,...l,...col);prev=[l,r]}}
function drawRoadTool(a){if(!(bmOn&&bm.tool==='road'))return;const blue=[.35,.75,1,.6];
  if(RD.pend){for(const s of RD.pend.segs){const[A,C,Bp]=segEnds(s);ribbonQ(a,A,C,Bp,RT[s.t].w+.4,[.3,.6,1,.5],.2)}for(const[x,z]of RD.pend.legacy)quad(a,x,groundY(x,z)+1.1,z,[.3,.6,1,.5]);return}
  if(bm.op&&bm.op.doz){const r=rectCells(bm.op.start,bm.op.cur);for(const[x,z]of r.c.slice(0,1600))quad(a,x,groundY(x,z)+1.1,z,[.3,.6,1,.14]);for(const s of segsInRect(r)){const[A,C,Bp]=segEnds(s);ribbonQ(a,A,C,Bp,RT[s.t].w+.4,[.3,.6,1,.5],.2)}return}
  const cur=RD.cur||bm.hover;
  if(bm.sub==='upgrade'&&cur){const p=cellC(cur);let bs=null,bd=2.2;for(const s of net.segs){const r=closestOnSeg(s,p);if(r.d<bd){bd=r.d;bs=s}}if(bs){const[A,C,Bp]=segEnds(bs);ribbonQ(a,A,C,Bp,RT[RD.type].w+.3,[.5,.9,.5,.45],.2)}return}
  if(RD.a){const y=surfAt(RD.a[0],RD.a[1])+.2;discQ(a,RD.a[0],y,RD.a[1],.5,blue);ringQ(a,RD.a[0],y,RD.a[1],1.1,blue,.14)}
  if(RD.ctrl){const y=surfAt(RD.ctrl[0],RD.ctrl[1])+.2;ringQ(a,RD.ctrl[0],y,RD.ctrl[1],.7,[.85,.92,1,.7],.14)}
  const e=endPoint();
  if(RD.a&&e){const T=RT[RD.type];const ck=roadCheck(RD.a,RD.ctrl,e,RD.type);const bad=ck.rule||ck.lots||ck.water>1||(!isCreative()&&town.coin<ck.cost);
    ribbonQ(a,RD.a,RD.ctrl,e,T.w,bad?[1,.45,.4,.42]:[.8,.85,.9,.4],.14);
    const L=curveLen(RD.a,RD.ctrl,e);const n=Math.max(2,Math.ceil(L*1.5));for(let k=0;k<n;k+=2){const p=bez(RD.a,RD.ctrl,e,k/n),q=bez(RD.a,RD.ctrl,e,Math.min(1,(k+1)/n));const y=surfAt(p[0],p[1])+.22;const d=[q[0]-p[0],q[1]-p[1]];const dl=Math.hypot(...d)||1;const nx=-d[1]/dl*.09,nz=d[0]/dl*.09;
      a.push(p[0]+nx,y,p[1]+nz,...blue,q[0]+nx,y,q[1]+nz,...blue,q[0]-nx,y,q[1]-nz,...blue,p[0]+nx,y,p[1]+nz,...blue,q[0]-nx,y,q[1]-nz,...blue,p[0]-nx,y,p[1]-nz,...blue)}
    const y=surfAt(e[0],e[1])+.2;discQ(a,e[0],y,e[1],.45,blue);ringQ(a,e[0],y,e[1],Math.max(2.4,T.w*.9+1.2),[.35,.75,1,.35],.12)}
  else if(cur){const sn=snapPoint(cellC(cur));const y=surfAt(sn.p[0],sn.p[1])+.2;ringQ(a,sn.p[0],y,sn.p[1],1.1,blue,.14);if(sn.node||sn.seg)discQ(a,sn.p[0],y,sn.p[1],.35,blue)}}
/* the white grid next to roads */
function drawZoneGrid(a){if(!(bmOn&&(bm.tool==='road'||bm.tool==='zone')))return;if(zgDirty)computeZoneGrid();
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const i=x+z*SX;if(!zgrid[i]||lotAt[i])continue;const zi=zone[i];if(zi&&zi!==5)continue;const g=groundY(x,z);if(g<SEA+1)continue;
    quad(a,x+.07,g+1.035,z+.07,[1,1,1,.2],.86)}}
/* ---------- zone painting: brush, fill, rectangle ---------- */
function zoneCellsBrush(c){const r=bm.zoneBrush??1;const out=[];for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)out.push([c[0]+dx,c[1]+dz]);return out}
function zoneFill(c){if(zgDirty)computeZoneGrid();const i0=c[0]+c[1]*SX;if(!zgrid[i0])return[];const out=[],seen=new Set([i0]),q=[i0];
  while(q.length&&out.length<700){const i=q.shift();out.push([i%SX,(i/SX)|0]);for(const d of[1,-1,SX,-SX]){const j=i+d;if(j<0||j>=zgrid.length||seen.has(j))continue;if(Math.abs((j%SX)-(i%SX))>1)continue;if(zgrid[j]&&!lotAt[j]){seen.add(j);q.push(j)}}}return out}
function zonePaintAt(c,first){const k=+bm.sub;if(!c)return;let cells;if(bm.zoneMode==='fill'){if(!first)return;cells=zoneFill(c)}else cells=zoneCellsBrush(c);
  if(first)txBegin();for(const[x,z]of cells){const i=x+z*SX;if(i>=0&&i<zone.length&&tx)tx.zones.push([i,zone[i]])}const n=paintZone(cells,k);if(n&&first)sfx.place();return n}
/* ---------- palettes ---------- */
function roadIcon(t){return`<i class="ricon r${t}"></i>`}
function renderRoadOpts(row){const r=row();
  for(let t=1;t<RT.length;t++){const T=RT[t];if(!T||T.hidden&&!T.wall)continue;const lk=!isCreative()&&S.freeBuild62===false&&town.level<T.tier;
    r.appendChild(chip(roadIcon(t)+T.n+(lk?' <small>'+TOWN_LEVELS[T.tier-1].n+'</small>':''),bm.sub!=='erase'&&RD.type===t,()=>{if(lk){toast('lock',T.n+' unlocks at '+TOWN_LEVELS[T.tier-1].n+'.',2500);return}RD.type=t;if(bm.sub==='erase')bm.sub='road';RD.pend=null;setInfo(T.n+': '+T.d+' Carries '+T.cap+' carts.',true);renderOpts()}))}
  const r2=row();for(const[k,l]of[['road','Build'],['upgrade','Upgrade'],['erase','Bulldoze']])r2.appendChild(chip(l,bm.sub===k,()=>{bm.sub=k;roadReset();roadInfo();refreshConfirm();renderOpts()}));
  if(bm.sub==='road'){r2.appendChild(chip('Straight',!RD.curve,()=>{RD.curve=false;RD.ctrl=null;renderOpts()}));r2.appendChild(chip('Curve',RD.curve,()=>{RD.curve=true;RD.ctrl=null;renderOpts()}));
    r2.appendChild(chip('Snap',RD.snap,()=>{RD.snap=!RD.snap;renderOpts()}));r2.appendChild(chip('Done',false,()=>{roadReset();renderOpts()}))}}
function renderZoneOpts(row){const r=row();for(const[k,l,c]of[['1','Homes',1],['6','Dense Homes',6],['4','Market',4],['7','Dense Market',7],['8','Offices',8],['3','Workshops',3],['2','Fields',2],['5','Greenbelt',5],['0','Unzone',0]]){r.appendChild(chip((c?'<i class="dot" style="background:rgb('+ZCOL[c].slice(0,3).map(v=>v*255|0)+')"></i>':'')+l,bm.sub===k,()=>{bm.sub=k;renderOpts()}))}
  const r2=row();bm.zoneMode=bm.zoneMode||'brush';for(const[k,l]of[['brush','Brush'],['fill','Fill'],['rect','Rectangle']])r2.appendChild(chip(l,bm.zoneMode===k,()=>{bm.zoneMode=k;renderOpts()}));
  if(bm.zoneMode==='brush')for(const[n,l]of[[0,'Small'],[1,'Medium'],[2,'Large']])r2.appendChild(chip(l,(bm.zoneBrush??1)===n,()=>{bm.zoneBrush=n;renderOpts()}));
  r2.appendChild(chip('Zone all frontage',false,()=>{const k=+bm.sub;if(!k||k===2||k===5){toast('zf','Pick a building zone first.',2200);return}if(zgDirty)computeZoneGrid();const cells=[];for(let i=0;i<zgrid.length;i++)if(zgrid[i]&&!zone[i]&&!lotAt[i])cells.push([i%SX,(i/SX)|0]);txBegin();for(const[x,z]of cells)tx.zones.push([x+z*SX,zone[x+z*SX]]);const n=paintZone(cells,k);txEnd();toast('zf','Zoned '+n+' grid cells.',2000)}))}
function netSave(){return netClone()}
function netLoad(d){net.nodes=(d&&d.nodes)||[];net.segs=(d&&d.segs)||[];net.nid=(d&&d.nid)||1;net.sid=(d&&d.sid)||1;net.gate=(d&&d.gate)||null;net.ver++;roadMeshVer=-1}

/* ---------- mobile friendly Town View controls ---------- */
/* buttons fire on a real tap (click), so a swipe to scroll never selects a chip by accident */
function tapBtn(el,fn){el.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();audioInit();fn(e)});el.addEventListener('pointerdown',e=>e.stopPropagation());return el}
function initTVMobile(){const o=$('#tvOpts');if(!o||$('#tvOptsTog'))return;const t=document.createElement('button');t.id='tvOptsTog';t.textContent='Hide options';o.parentNode.insertBefore(t,o);
  tapBtn(t,()=>{bm.optsHidden=!bm.optsHidden;renderOpts()});const inf=$('#tvInfo');if(inf){inf.style.pointerEvents='auto';inf.addEventListener('click',()=>{inf.style.display='none'})}}
function syncOptsTog(){const t=$('#tvOptsTog'),o=$('#tvOpts');if(!t||!o)return;const empty=!o.children.length;t.classList.toggle('hidden',empty);o.classList.toggle('hidden',!!bm.optsHidden||empty);t.textContent=bm.optsHidden?'Show options':'Hide options'}
/* ---------- RCI style demand meter: one bar per zone, in that zone's colour ---------- */
const DEM_BARS=[['home',1,'H','Homes'],['dense',6,'DH','Dense homes'],['market',4,'M','Market'],['dmarket',7,'DM','Dense market'],['office',8,'O','Offices'],['craft',3,'W','Workshops'],['farm',2,'F','Fields']];
const DEM_LOCK={dense:2,dmarket:3,office:3};
function extraDemand(d,V){const lv=town.hall?landAt(town.hall.cx,town.hall.cz):40;const edu=villagers().filter(e=>(e.v.edu||0)>=1).length;
  d.dense=town.level<2?-100:clamp(d.home*.7+(lv-45)*1.2+(town.pop>=8?10:-30),-100,100);
  d.dmarket=town.level<3?-100:clamp(d.market*.8+(town.pop-14)*2,-100,100);
  d.office=town.level<3?-100:clamp(-30+town.pop*1.5+edu*6-linCount('guild')*30,-100,100)}
function demandHTML(){const d=town.demand;return`<div class="dems2" title="Zone demand. Tap for details.">${DEM_BARS.map(([k,z,s])=>{const v=d[k]??0;const lk=!isCreative()&&DEM_LOCK[k]&&town.level<DEM_LOCK[k];const c=ZCOL[z];const col=`rgb(${(c[0]*255)|0},${(c[1]*255)|0},${(c[2]*255)|0})`;const h=lk?0:Math.max(0,Math.min(100,v));
  return`<div class="dbar${lk?' lk':''}"><div class="dfill" style="height:${h}%;background:${col}"></div><div class="dcap" style="background:${col}"></div><em>${s}</em></div>`}).join('')}</div>`}
function demandWord(v){return v>=60?'Very high':v>=25?'High':v>8?'Some':v>-20?'Low':'None'}
function demandWhy(k){const d=town.demand;const V=villagers().length;
  return{home:town.free<=0?'People are looking for a place to live.':'There are '+town.free+' empty homes, so few newcomers need more.',
    dense:town.level<2?'Unlocks at Hamlet.':'Busy towns with good land value want stacked homes. Land value near the hall: '+Math.round(landAt(town.hall?town.hall.cx:SX/2,town.hall?town.hall.cz:SZ/2))+'.',
    market:V<5?'Shops open once about 5 villagers live here.':'Villagers want somewhere to buy goods. More people means more shops.',
    dmarket:town.level<3?'Unlocks at Village.':'A big population supports covered markets and merchant halls.',
    office:town.level<3?'Unlocks at Village.':'Scribes and clerks need educated villagers. A scribe or school helps.',
    craft:town.unemp>0?town.unemp+' villagers need work.':'Everyone has work. Workshops are wanted when wood or stone runs low.',
    farm:foodCount()<V*3?'Food is short. Zone Fields and farmers will plant wheat.':'There is enough food for now.'}[k]}
function openDemand(){tut.flags.demand=true;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const d=town.demand;
  showScreen(`<div class="panel"><h2>What the town needs</h2><p>Each bar is a zone, in the same colour you paint it. A taller bar means more demand. Zone that colour beside a road and buildings will grow.</p>
  ${DEM_BARS.map(([k,z,s,n])=>{const v=d[k]??0;const c=ZCOL[z];const col=`rgb(${(c[0]*255)|0},${(c[1]*255)|0},${(c[2]*255)|0})`;const lk=!isCreative()&&DEM_LOCK[k]&&town.level<DEM_LOCK[k];
    return`<div class="row demrow"><label><i class="dot" style="background:${col}"></i><b>${n}</b> · ${lk?'Locked':demandWord(v)}<small>${demandWhy(k)}</small></label><div class="dmini"><u style="width:${lk?0:Math.max(0,Math.min(100,v))}%;background:${col}"></u></div></div>`}).join('')}
  <button class="btn pri" data-a="close">Close</button></div>`);scr.onclick=e=>{const b=e.target.closest('button');if(b){sfx.ui();closePanel()}}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.dems2')){e.preventDefault();e.stopPropagation();openDemand()}},true);


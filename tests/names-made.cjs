// node tests/names-made.cjs [rules]: names for everybody who is made and not written (NAMES17, 055zzz7y; docs/NAMES.md).
// Jessie, 27 Dec 2026: "Make like a name randomizer for the character creator. Have like different last names, different first names." "look through the
// dictionary [...] and start making names. Make at least like 30." "some people that just have like names in the language [...] But there is a tradition."
// rules: every name of the Originals keeps to the sounds of the language, and every traditional one comes from a word that stands in the dictionary with that
//   meaning; nobody of the story lends theirs; the same number gives the same name; the tradition is there and is not everybody's.
// Then the real creator on the virtual Xbox pad: Menu, down to the names, A: another name, another first name, the one before; an heir keeps the family's.
//   Newcomers: the name an old list gave them gives way once, and stays. Pictures: qa/creator/names-*.jpg
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),HERE=path.join(__dirname,'..');
const ok=(v,w)=>{assert.ok(v,w);console.log('PASS',w)},eq=(a,b,w)=>{assert.deepEqual(a,b,w);console.log('PASS',w)};
function rules(){
  globalThis.window=globalThis.window||{};const N=(0,eval)(fs.readFileSync(path.join(HERE,'source/main/055zzz7y-names.js'),'utf8').replace('const NAMES17 =','globalThis.N17T =')+';globalThis.N17T');
  const check=require('../tools/keilan/check.cjs'),lex=require('../tools/keilan/lexicon.json'),add=require('../tools/keilan/additions.json'),word=w=>lex.words[w]||add.words[w],K=N.keilan,made=[...K.f,...K.m],plain=[...K.plain_f,...K.plain_m];
  ok(made.length>=60&&plain.length>=40&&K.clans.length===7,'names of the Originals: '+made.length+' of the tradition, '+plain.length+' plain, '+K.clans.length+' clans');
  eq([...made.map(x=>x[0]),...plain,...K.clans.map(x=>x[0]),...[...K.f.map(x=>x[0]),...K.plain_f].map(n=>n+'n')].filter(n=>check.sound(n.toLowerCase()).length),[],'every one keeps to the sounds of the language');
  eq([...made,...K.clans].filter(x=>!word(x[1])).map(x=>x[0]),[],'every word behind a name stands in the dictionary');
  eq(plain.filter(n=>word(n.toLowerCase())),[],'and a plain name is no word of it');
  const all=[...made.map(x=>x[0]),...plain];eq(all.length,new Set(all).size,'no name twice');
  const cast=new Set();for(const n of Object.keys(lex.names))cast.add(n);for(const n of Object.values(lex.names))n.split(' ').forEach(w=>cast.add(w));for(const n of ['Lisuna','Aulinai','Ralena','Hesa','Tavi','Koru','Mateo','Gil','Battista','Arkaitz','Lina'])cast.add(n);eq(all.filter(n=>cast.has(n)),[],'nobody of the story lends theirs');
  ok(K.f.every(x=>/[aeiou]$/.test(x[0]))&&K.plain_f.every(n=>/[aeiou]$/.test(n))&&K.m.every(x=>/[nls]$/.test(x[0]))&&K.plain_m.every(n=>/[nls]$/.test(n)),'women\u2019s end in a vowel, men\u2019s in n, l or s, as the old ones do');
  for(const people of ['keilan','castilian','two'])for(const sex of ['f','m']){const L=[];for(let i=1;i<=400;i++){const o={people,sex,seed:i*7919,look:{hair:'dark'}},q=N.make(o);assert.deepEqual(q,N.make(o));L.push(q)}const u=new Set(L.map(q=>q.full)).size;ok(u>200&&new Set(L.map(q=>q.last)).size>=20,people+' '+sex+': 400 people, '+u+' different names, '+new Set(L.map(q=>q.last)).size+' last names; the same number, the same name');
    if(people==='castilian')ok(!L.some(q=>/^(Rubi|Bermej|Can[oa]$)/.test(q.last)),'nobody dark-haired is called the fair, the red or the grey one')}
  const part=age=>{let n=0;for(let i=1;i<=2000;i++)if(N.make({people:'keilan',sex:i%2?'f':'m',seed:i*104729,age}).why!=='plain')n++;return Math.round(n/20)},young=part(22),old=part(68);ok(young<45&&young>20&&old>50&&old<75,'the tradition: '+young+' in 100 of the young, '+old+' in 100 of the old');
  let line=0;for(let i=1;i<=1000;i++){const q=N.make({people:'keilan',sex:'f',seed:i*31,mother:'Volekai Rovin',order:1});if(q.why==='mother'){line++;assert.ok(q.word==='voleka'&&q.first!=='Volekai');}assert.ok(q.why!=='order'||q.means==='the first child',q.first)}const kinds={};for(let i=1;i<=2000;i++){const q=N.make({people:'keilan',sex:'m',seed:i*53});kinds[q.kind]=(kinds[q.kind]||0)+1;assert.equal(q.last.split(' ').length,q.kind==='both'?2:1);assert.equal(N.about(q.full,'m'),N.tell(q))}console.log('   ',JSON.stringify(kinds));ok(kinds.clan>600&&kinds.mother>400&&kinds.both>300,'in place of a last name: the clan, the mother, or both');ok(N.make({people:'keilan',sex:'f',seed:9,mother:'Haluna Raletan'}).last.split(' ').every(w=>w==='Halunan'||K.clans.some(c=>c[0]===w)),'a known mother is the one who is named');
  ok(line>50,'a daughter can carry the word of her mother\u2019s name ('+line+' in 1000), and a first child is never called the third');
  const taken=N.make({people:'keilan',sex:'f',seed:5}).full;ok(N.make({people:'keilan',sex:'f',seed:5,not:[taken]}).full!==taken,'a whole name that somebody bears is not given again');
}
async function play(K){
  const T=await K.page({w:1280,h:720,pad:1});await T.standin();const quick=T.press;T.press=b=>quick(b,220);const {A,MENU,RIGHT,LEFT,DOWN,UP,B}=K.XP;
  const name=()=>T.pg.evaluate(()=>CREATOR16.name()),row=()=>T.pg.evaluate(()=>{const a=PAGES16.at();return a.rows[a.row]&&a.rows[a.row].key}),says=()=>T.pg.evaluate(()=>{const p=[...document.querySelectorAll('.pg16 .r p')].find(p=>/clan|mother|from|family|hair|fierce|thin/.test(p.textContent));return p?p.textContent:''});
  const come=async q=>{await T.ev(`(()=>{const d=JSON.parse(JSON.stringify(castDNA112('pc.founder','f')));delete d.castId;d.sex='f';d.frame=.12;d.uid=${q.uid};d.islandBorn115=${q.kin==='keilan'};window.__out=null;CREATOR16.open(Object.assign({dna:d,age:24,wait:60000,fresh:true,water:false},${JSON.stringify(q)})).then(r=>{window.__out=r});return 1})()`);
    await T.until(()=>{const w=CREATOR16.where();return w&&w.shown&&w.phase==='choose'||window.__out},null,90000);for(let i=0;i<5;i++){const t=await T.pg.evaluate(()=>document.activeElement&&document.activeElement.textContent);if(/^Change/.test(t||''))break;await T.press(DOWN);await T.wait(150)}
    await T.press(A);await T.until(()=>CREATOR16.where().phase==='edit',null,9000);await T.press(MENU);await T.wait(700);
    const way=[];for(let i=0;i<14;i++){const k=await row();way.push(k);if(k==='name.deal')break;await T.press(i<3?UP:DOWN)}console.log('    way:',way.join(' '));eq(await row(),'name.deal','down to the names on the pad')};
  await come({uid:777301,kin:'keilan',people:'keilan',name:'Tobin'});const seen=[];for(let i=0;i<6;i++){await T.press(A);await T.wait(150);seen.push(await name())}
  console.log('   ',seen.join(', '));ok(new Set(seen).size===6&&seen.every(n=>/^\S+( \S+){1,2}$/.test(n)),'A: six names, first and last, none twice');ok(/clan|mother/.test(await says()),'and what it means: '+await says());await T.shot('names-original');
  const last=seen[5].split(' ').slice(1).join(' ');await T.press(RIGHT);await T.press(A);await T.wait(150);const n1=await name();ok(n1!==seen[5]&&n1.endsWith(' '+last),'another first name, the same mother and clan: '+n1);await T.press(RIGHT);await T.press(A);await T.wait(150);eq(await name(),seen[5],'the name before');
  eq(await T.pg.evaluate(()=>document.querySelector('.pg16 input').value),seen[5],'the field says so too');await T.pg.evaluate(()=>CREATOR16.close(false));await T.wait(500);
  await come({uid:777302,kin:'settler',people:'settler',name:'Tobin'});const c=[];for(let i=0;i<6;i++){await T.press(A);await T.wait(150);c.push(await name())}console.log('   ',c.join(', '));ok(new Set(c).size===6,'a Castilian: six names');await T.shot('names-castilian');await T.pg.evaluate(()=>CREATOR16.close(false));await T.wait(500);
  await come({uid:777303,kin:'settler',people:'settler',name:'Juana',familyName:'de Lerma'});await T.press(A);await T.wait(150);const h=await name();ok(h&&!/ /.test(h)&&h!=='Juana','an heir: another first name, and the family\u2019s stays: '+h+' de Lerma');await T.pg.evaluate(()=>CREATOR16.close(false));await T.wait(300);
  /* whoever comes to live here */
  const r=JSON.parse(await T.ev(`(()=>{const o={out:[]};const mk=(name,sex,uid,x)=>({v:Object.assign({name,sex,age:30},x||{})}),V=[],old=villagers;villagers=()=>V;try{
    const t=(e,d,p)=>{V.push(e);const was=e.v.name,a=NAMES17.arrive(e,d,p),n1=e.v.name,b=NAMES17.arrive(e,d,p);o.out.push([was,a,n1,b,e.v.name])};
    t(mk('Garrick','m'),{uid:91,sex:'m',frame:.9},'castilian');t(mk('Catalina','f'),{uid:92,sex:'f',frame:.1},'castilian');t(mk('Mara','f'),{uid:93,sex:'f',frame:.1},'keilan');
    t(mk('Willa Reed','f'),{uid:94,sex:'f',frame:.1},'keilan');t(mk('Tobin','m',0,{parent:'Somebody'}),{uid:95,sex:'m',frame:.9},'castilian');t(mk('Gil','m'),{uid:96,sex:'m',frame:.9,castId:'crew.gil'},'castilian');o.err=NAMES17.err;return JSON.stringify(o)}finally{villagers=old}})()`));
  console.log('   ',JSON.stringify(r.out));ok(r.out.slice(0,3).every(q=>q[1]&&/ /.test(q[2])&&!q[3]&&q[4]===q[2]),'newcomers are named once and keep it');ok(r.out.slice(3).every(q=>!q[1]&&q[0]===q[4]),'the story\u2019s people, children of the island and the cast keep theirs');eq(r.err,null,'no fault');await T.ctx.close()}
rules();if(process.argv[2]==='rules'){console.log('ALL PASS');process.exit(0)}
process.env.REAL=process.env.REAL||'';const kit=require('./creator/kit.cjs');kit.main(()=>play(kit));

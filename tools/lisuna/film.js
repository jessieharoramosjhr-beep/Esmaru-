// The second knock. A silhouette film for the new Story. docs/LISUNA-OPENING.md
// Each card lasts as long as Lisuna's line: tools/lisuna/opening-cuts.json, written by score.py
// with her voice, and given to this script as LISUNA_CUTS by render.cjs.
const LISUNA_FILM=(()=>{
 const lines=[
  'Mother says that when the wind was right,|you could hear the schools from here.',
  'Then came the raids. Then the sickness.|The people who came back hungry, we called the Pale.',
  'My elders spent fifty years putting this island|back together. They were still at it when I was born.',
  'The last ship took my brother and sister.|Twins. Twelve years old.',
  'Mother was carrying me. I still wonder|if my father made it onto that ship.',
  'Aulinai and I were the last two children here.|Two knocks meant “I’m here.”',
  'She went missing months ago.|I still knock when I pass her house.',
  'Today I turned eighteen. Mother saved me|the crisp edge of the bread.',
  'Halfway through supper, I heard it.',
  'Aulinai?',
  'She kept looking back to see if I was following.',
  'Then I saw what she had come to show me.'
 ];
 const CUT=typeof LISUNA_CUTS!=='undefined'?LISUNA_CUTS:{cuts:[0,5,10,15,20,25,30,35,40,45,50,55,60],duration:66};
 const duration=CUT.duration, cuts=CUT.cuts, {sin,cos,PI}=Math;
 function draw(c,t){
  let i=0;while(i<12&&t>=cuts[i+1])i++;
  // u: the moment on the old 5-second cards, for what travels across a card (the boat).
  const u=i<12?5*i+5*(t-cuts[i])/(cuts[i+1]-cuts[i]):60+t-cuts[12];
  const night=i>=5, fire=i===7||i===8, coast=i===3||i===4||i>=11;
  const ink='#0c151b', shade=night?'#182932':'#452c2a', light=fire?'#ffc574':night?'#cae1cf':'#ffe2a3';
  let seed=42;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function rect(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
  function poly(k,...a){c.fillStyle=k;c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.closePath();c.fill()}
  function glow(x,y,r,k){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'transparent');rect(x-r,y-r,2*r,2*r,g)}
  function person(x,y,s,hair,move,pale=false){
   c.save();c.translate(x,y);c.scale(s,s);
   const k=pale?'#98a99c':ink,b=sin(t*2)*.75;
   for(const d of [-1,1])poly(k,d*3,-36,d*7,-36,d*(7+move*10),0,d*(3+move*10),0);
   poly(k,-9,-59+b,1,-63,9,-57,6,-43,13,-14,-13,-14,-6,-44);
   oval(0,-65+b,6,9,k);
   if(hair)for(let n=0;n<12;n++)oval(4-n*.93+sin(n+t*2)*1.4,-65+n*1.35+b,6,10,k);
   c.strokeStyle=k;c.lineWidth=pale?2:4;c.beginPath();c.moveTo(7,-55);c.lineTo(13,-39);c.lineTo(17+move*7,-28);c.stroke();
   c.restore()
  }
  const g=c.createLinearGradient(0,0,0,480);
  g.addColorStop(0,night?'#081123':'#39475a');g.addColorStop(.69,fire?'#ae5032':night?'#668e91':'#dd8050');g.addColorStop(1,ink);
  rect(0,0,960,540,g);
  const moon=i<5?680:645;
  glow(moon,177,220,night?'#cbfff42e':'#ffd78480');oval(moon,177,night?31:52,night?31:52,light);
  if(night)for(let n=0;n<155;n++)rect(rnd()*960,45+rnd()*210,1,1,light);
  for(let l=0;l<3;l++){
   c.beginPath();c.moveTo(0,540);
   for(let x=0;x<=970;x+=7)c.lineTo(x,198+l*53+53*sin(x*.007+l)+19*cos(x*.017+l)+rnd()*6+(coast?x*.24:0));
   c.lineTo(970,540);c.fillStyle=[night?'#344956':'#925344',shade,ink][l];c.fill()
  }
  if(coast){
   rect(0,295,960,245,night?'#203944':'#753e34');
   for(let n=0;n<700;n++){
    const y=rnd()*220,x=rnd()*1050-60;
    rect(x+sin(t+y)*8,295+y+sin(t*1.5+x)*2,5+y*rnd()*.16,1+y/125,Math.abs(x-moon)<30+y*.55?light+'88':'#95b3af33')
   }
   c.save();c.translate(i<5?390+u*8:700-(u-55)*9,300+sin(t*1.6)*3);c.rotate(.023*sin(t*1.3));const scale=i<5?.7:1.1;c.scale(scale,scale);
   poly(ink,-122,-35,107,-30,84,0,-84,0);
   for(let m=0;m<3;m++){
    const x=-70+m*66,h=m===1?195:136;
    rect(x,-h,4,h-24,ink);rect(x-36,-h+24,77,4,ink);
    poly('#191f24',x-32,-h+28,x+35,-h+28,x+39,-59,x-38,-66,x-43,-h+59);
    poly(ink,x,-h,x+34,-h+4*sin(t*3),x,-h+9)
   }
   for(let n=0;n<5;n++)rect(41+n*10,-24,4,5,light);c.restore();
   poly(ink,0,309,130,337,310,394,960,490,960,540,0,540);
   if(i>=11)person(228,444,2.3,true,0)
  }else if(i<5||i===5||i===6){
   for(let n=0;n<18;n++){
    const x=n*61-46-t*1.3,y=310+sin(n*.6)*24+rnd()*30;
    rect(x,y,74,124,shade);poly(ink,x-9,y,x+33,y-33,x+82,y);
    rect(x+21,y+9,13,24,i===1||i===6||n%3===1?ink:light);
    if(i===0||i===2)glow(x+27,y+20,32,'#ffae4955')
   }
   poly(ink,0,402,320,380,655,394,960,367,960,540,0,540);
   person(412,409,1.6,true,0);
   if(i!==6)person(472,408,1.5,true,0);
   for(let n=0;n<9;n++){let x=(n*113+t*16)%1090-40,y=102+39*sin(n*6.9+t*.4),v=6*sin(t*5+n);poly(ink,x-11,y+v,x,y,x+11,y+v,x,y+3)}
  }else{
   for(let n=0;n<36;n++){
    const x=((rnd()*1300+t*(i===10?22:1))%1300)-180,w=4+rnd()*19;
    poly(n<18?'#172c36':ink,x-w,420,x,70,x-30,0,x+w,0,x+w+5,420);
    oval(x,48,w*5,40+rnd()*54,ink)
   }
   rect(0,379,960,165,ink);
   if(fire){
    for(let n=0;n<6;n++)person(84+n*137,398,1.45+n%2*.23,n%2,0);
    glow(422,354,196,'#ff8b28e0');
    for(let n=0;n<76;n++){const f=(rnd()+t*.43)%1;oval(421+sin(n+t*3)*31*(1-f),383-f*98,10*(1-f),21*(1-f),f>.48?'#ff8836':'#ffda76')}
   }
   if(i>=8)person(i===10?620+sin(t*2)*64:639,391,i===9?1.72:.96,true,i===10?sin(t*6):0,true);
   person(217,488,3.45,true,i===10?sin(t*6):0);
  }
  for(let n=0;n<58;n++){const x=(rnd()*960+t*8)%960,y=(rnd()*490-t*9+980)%490;oval(x,y,1,1,light+'77')}
  const fade=c.createLinearGradient(0,355,0,500);fade.addColorStop(0,'transparent');fade.addColorStop(1,'#05080c');rect(0,355,960,185,fade);
  rect(0,0,960,43,'#05080c');rect(0,497,960,43,'#05080c');
  c.textAlign='center';c.fillStyle='#fff2d9';
  if(i<12){
   c.font='23px Georgia,serif';lines[i].split('|').forEach((v,j)=>c.fillText(v,480,441+j*29,890));
   if(i===0){c.font='15px Georgia,serif';c.fillText('L I S U N A    /    A S H   V A L E',480,91)}
  }else{
   rect(0,0,960,540,'#080e12e8');c.fillStyle=light;c.font='64px Georgia,serif';c.fillText('E S M A R U',480,258);c.font='21px Georgia,serif';c.fillText('Those Who Come Home',480,307)
  }
  c.globalAlpha=Math.max(0,1-Math.min(t,duration-t,Math.abs(t-cuts[12]))/.8);rect(0,0,960,540,'#05080c');c.globalAlpha=1
 }
 return {draw,duration};
})();

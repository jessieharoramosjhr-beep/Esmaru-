// An outside narrator tells Mateo’s history in six-second beats.
const ALVARO_FILM=(()=>{
 const lines=[
  'Mateo never knew his parents.|He grew up in other people’s kitchens.',
  'In each house he learned where to sleep,|and how to tell when his welcome was wearing thin.',
  'By thirteen he was on his own.|Fernando Arnal, a thief, saved him a seat at an inn.',
  'For weeks Fernando asked nothing of him.|Then one night a guest fell asleep with a full purse.',
  'Fernando told Mateo to steal the purse.|Mateo brought him three.',
  'Fernando’s thieves soon found work for him.|Travellers trusted a boy with a face that young.',
  'They paid him to carry their bags.|He learned to tell a purse of silver by its weight.',
  'By then he wanted Fernando’s place at the fire,|where he could decide who got to stay.',
  'At twenty-three, Mateo robbed two Crown wagons|with Gil, a thief he’d known a few months.',
  'Don Álvaro, a Castilian nobleman, offered them|the wagons if they’d leave him his horses.',
  'Mateo pulled him down from the wagon.|He hadn’t meant to kill him. The fall did.',
  'While Mateo still held the dead man’s coat,|Gil found a royal charter sewn into the lining.',
  'The Crown had given Don Álvaro authority|over a valley on Lisuna’s island.',
  'At the docks, Mateo showed the captain the charter|and introduced himself as Don Álvaro.',
  'The captain examined the seal.|Then he stepped aside to let Mateo aboard.',
  'Aboard the ship Lisuna saw from the trees,|a sailor called for Don Álvaro.',
  'He had to call twice|before Mateo turned around.',
  'The sailor wanted permission to land.|Every man at the oars was watching Mateo.',
  'Mateo raised a hand.|He let them wait.'
 ];
 function draw(c,seconds){
  const beat=Math.floor(seconds/6), phase=(seconds%6)/6;
  const memory=beat<8, quay=beat===13||beat===14;
  const time=seconds*2/3;
  const t=memory?time*.1:beat<10?(seconds-48)/3:beat<13?(seconds-54)*2/3:quay?16+phase*4:(seconds-66)*2/3;
  const i=Math.floor(t/4),sea=i>=4,u=t%4,K='#090d13',G='#ffce8f',S=Math.sin;
  function box(x,y,w,h,k=K){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function disc(x,y,r,k=K){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=k;c.fill()}
  function path(k,...pts){c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.fillStyle=k;c.fill()}
  function man(x,y,a,hat){
   c.save();c.translate(x,y+2*S(t*3));c.scale(a,a);
   path(K,-64,180,-51,51,-17,32,-14,11,17,13,22,32,48,46,64,180);
   disc(0,0,24);path(K,18,-9,30,8,21,9,18,21,1,22);
   for(let n=0;n<8;n++)disc(-20+3*S(t+n),-8+n*5,8);
   if(hat){box(-29,-35,55,24);box(-42,-16,86,7);box(-29,-22,55,3,'#663829')}
   path('#43353a',-43,52,-18,38,8,110,-14,64);c.restore()
  }
  const sky=c.createLinearGradient(0,0,0,380);
  sky.addColorStop(0,sea?'#102335':'#3e2d32');sky.addColorStop(1,sea?'#99b0ab':'#ff9c53');box(0,0,960,540,sky);
  disc(685,166,45,sea?'#f6ebcf':G);
  for(let j=0;j<3;j++)for(let x=0;x<960;x+=3){
   const y=243+j*40+26*S((x+t*5)*.01+j)+9*S(x*.035+j);
   box(x,y,3,410,['#483b4080','#26303b','#141d24'][j])
  }
  if(quay){
   box(0,304,960,170,'#293846');
   box(0,360,410,80);path(K,392,360,791,253,791,280,392,387);
   path(K,695,250,960,235,960,410,771,410);box(857,0,22,270);
   path(K,857,0,861,0,711,258,708,258);
   const walk=beat===14?Math.max(0,phase-.32):0;
   man(348+walk*520,240-walk*130,1.1,true);
   man(519+walk*540,198-walk*125,1.3,false);
   if(walk<.14){box(406,254,77,48,'#efc98c');disc(470,295,9,'#983735')}
   box(0,383,960,30);
  }else if(sea){
   box(0,314,960,220,'#20303c');
   for(let j=0;j<150;j++)box((j*73+t*12)%960,316+j%73+3*S(t+j),19,1,'#96baae');
   c.save();c.translate(0,6*S(t*1.5));box(0,355,960,19);box(770,0,48,460);
   path(K,782,0,794,0,928,390,924,390);path(K,775,0,783,0,258,391,253,391);
   man(165,260,1.6,false);man(520-u*6,180,2.25,true);
   if(i===7)path(K,560,320,648,279-u*9,698,226-u*9,713,230-u*9,664,300-u*9,578,370);
   c.restore()
  }else{
   box(0,360,960,160);box(68,194,356,50);box(81,114,13,95);box(390,110,13,95);
   for(let j=0;j<3;j++)box(65,119+j*26,354,18);
   const fall=i===0?0:Math.min(1,t-4);
   c.save();c.translate(361+fall*100,100+fall*272);c.rotate(-fall*1.55);man(0,0,1.15,true);c.restore();
   man(561,207+fall*61,1.4,false);if(i>=2)man(811,172,1.8,false)
  }
  if(!sea){c.save();c.translate(210,319);c.rotate(sea?t*.2:Math.min(t,4)*.23);
  disc(0,0,93);disc(0,0,80,sea?'#293741':'#734332');
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);box(-5,0,10,sea?112:84)}disc(0,0,21);c.restore()}
  if(i===3){c.save();c.translate(515,245);c.rotate(-.17+.03*S(t*3));box(-144,-99,288,196,'#d6aa70');
   for(let j=0;j<7;j++)box(-116,-68+j*13,182+33*S(j),3,'#765239');
   c.font='italic 29px Georgia';c.fillStyle=K;c.fillText('Don Álvaro',-114,66);disc(93,61,29,'#872d21');c.restore()}
  if(memory){

   box(0,0,960,540,'#21191b');
   const light=c.createRadialGradient(400,285,0,400,285,360);
   light.addColorStop(0,'#f39849');light.addColorStop(1,'#120f16');
   box(0,0,960,540,light);
   for(let j=0;j<11;j++)box(j*102,0,4,430,'#08091055');
   if(beat<5||beat===7){
    for(let j=0;j<48;j++){const f=(j*.137+time*.55)%1;disc(412+S(j*34+time)*50*(1-f),378-131*f,18*(1-f),j%2?'#fc8835':'#ffe7a1')}
    box(268,310,102,18);box(277,325,13,89);box(348,325,13,89);
    if(beat>=2)man(612,167,2.4,false);man(168+Math.min(9,time)*10,277,1.14,false)
   }else{
    man(247,201,1.92,false);
    man(598,249,1.48,false);
    const x=373+Math.min(1,(time-20)/5)*112;
    path(K,268,292,x,290,x,310,271,327);
    path(K,586,328,x,291,x,311,587,357);
    c.strokeStyle=K;c.lineWidth=8;c.beginPath();c.arc(x,331,34,Math.PI,2*Math.PI);c.stroke();
    box(x-56,329,112,75);box(x-54,349,108,4,'#74472d');
    box(x-6,346,12,14,'#bc8751');
   }
  }
  box(0,0,960,44);box(0,412,960,128);
  c.textAlign='center';c.font='26px Georgia,serif';c.fillStyle='#fff2d9';
  const caption=lines[Math.floor(seconds/6)].split('|');
  caption.forEach((line,j)=>c.fillText(line,480,caption.length===1?469:451+j*34));
  if(memory||i===0||i===4){c.font='16px Georgia';c.fillText(memory?'MATEO ARNAL   /   CASTILE':quay?'PORT OF DEPARTURE   /   CASTILE':sea?'OFF THE KEILAN COAST':'CASTILE   /   BEFORE THE CROSSING',480,66)}
  c.textAlign='left';c.globalAlpha=Math.max(0,1-Math.min(time,76-time,...[8,20,32,52,60].map(n=>Math.abs(n-time)))/.65);box(0,0,960,540);c.globalAlpha=1
 }
 return {draw,duration:lines.length*6}
})();

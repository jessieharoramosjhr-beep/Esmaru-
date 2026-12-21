/* Open days §3.5. [S] SEA119 shore rock and tg3Limpets (041).
   [G] The three shells, wave rhythm and what Ivo does with his share.
   The eating and work belong to Lisuna's date, never the founder's inventory. */
HH.tidePools16=(()=>{
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const sides=[0,Math.PI/2,Math.PI,Math.PI*1.5];
  const cell=(x,z)=>terrainHeights[Math.floor(x)+Math.floor(z)*SX];
  function find(L,reachable){
    // Ambient spawn may still be asleep on a resumed morning. Use the same
    // ground and water test as sea119Build, without spawning the sea twice.
    const candidates=[],ocean=HH.shore18.oceanMap();
    function add(x,z,priority){
      const h=cell(x,z);
      if(h<SEA||h>SEA+2||L.aulinai&&Math.hypot(x-L.aulinai.x,z-L.aulinai.z)<32)return;
      if(!sides.some(a=>cell(x+2*Math.sin(a),z+2*Math.cos(a))<SEA||cell(x+Math.sin(a),z+Math.cos(a))<SEA))return;
      // Face open water. An inlet under a bridge can have a water cell too.
      const px=x|0,pz=z|0;
      for(const a of sides){
        const dx=-Math.round(Math.cos(a)),dz=Math.round(Math.sin(a));
        const wet=d=>ocean[px+dx*d+(pz+dz*d)*SX];
        if(!(wet(1)||wet(2))||!wet(4))continue;
        let cost=priority+Math.hypot(x-L.start.x,z-L.start.z);
        if(!wet(8)||!wet(12))cost+=55;
        if(h===SEA)cost+=25;
        const floor=cell(x-2*dx,z-2*dz);
        if(floor>h+1)cost+=48;
        candidates.push({x,z,y:h+1,a,score:cost});
      }
    }
    for(const g of SEA119.gath)if(g.kind==='limpet'||g.kind==='pool')add(g.x,g.z,0);
    for(let z=4;z<SZ-4;z+=2)for(let x=4;x<SX-4;x+=2){
      const h=cell(x,z);
      if(h<SEA||h>SEA+2)continue;
      const g=g119At(x,z);
      // G119 is lazy. In its absence use a dry ledge beside actual
      // sea cells. The small black rock is supplied by this scene.
      const stone=g&&Math.max(g.rock||0,g.lava||0,g.pebble||0)>.3;
      add(x+.5,z+.5,stone?24:64);
    }
    candidates.sort((a,b)=>a.score-b.score);
    let attempts=0;
    for(const q of candidates){
      const a=q.a;
      const x=Math.round(Math.sin(a)),z=Math.round(Math.cos(a));
      if(![-1,0,1].every(i=>standOK((q.x|0)+x*i,q.y,(q.z|0)+z*i)&&
        Math.abs(c117Gy(q.x+x*i,q.z+z*i)-q.y)<.34))continue;
      if(reachable(L.start,q))return {x:q.x,y:q.y,z:q.z,a};
      if(++attempts===15)return;
    }
  }
  C117_BUILD.limpet16=d=>{
    mbCyl(d,[0,0,0],[.008,.05,0],.076,.023,11,[.68,.6,.47],true);
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9;
      mbCyl(d,[.077*Math.cos(a),0,.077*Math.sin(a)],[.008,.052,0],.006,.003,4,[.32,.25,.21]);
    }
  };
  C117_BUILD.wetRock16=d=>mbEll(d,[0,0,0],[.38,.17,.33],[.16,.15,.15],8,.08,17);
  function setup(ctx,p,L,id,reachable){
    if(id==='hunt16'||id==='night16'||p.flags.pickedShells)return;
    const open=()=>p.tod<.6;
    function menu(choices,back){
      if(!open())return;
      p.pool??=find(L,reachable);
      if(!p.pool)return;
      const on=p.route==='pool';
      choices.push([on?'Leave the tide pools':'Gather limpets with Ivo',()=>{p.route=on?'':'pool';back()}]);
    }
    function tick(leg,use){
      if(p.route!=='pool')return;
      if(!p.pool||!open()){p.route='';return}
      const near=dist(P,p.pool)<2.4&&Math.abs(P.y-p.pool.y)<1.8;
      leg.noPin=false;leg.target=p.pool;leg.goal='Gather limpets with Ivo';
      leg.hint=near?'Y / E · Kneel beside Ivo':'Find Ivo on the wet rocks     ↓ / P · Plans';
      if(near&&use)return 'pool';
    }
    function draw(count=0,who=''){
      const q=p.pool;
      if(!q||p.route!=='pool'||!open()||dist(P,q)>32)return;
      const {x,y,z,a}=q,s=Math.sin(a),c=Math.cos(a);
      c117Cast('Ivo Reed',x-.81*s,y,z-.81*c,a+Math.PI,'kneel',{talk:who==='Ivo'});
      c117Put('wetRock16',c117TRS(x,y,z,a));
      for(let j=0;j<3;j++){
        const u=j<count?-.44:0,v=(j-1)*(j<count?.054:.17);
        c117Put('limpet16',c117TRS(x+u*c+v*s,y+(j<count?.087+j*.024:j===1?.16:.136),z-u*s+v*c,a));
      }
      c117Put('bowl16',c117TRS(x-.44*c,y,z+.44*s,a));
    }
    return {tick,draw,menu};
  }
  function play(ctx,pool,stage,view,done){
    const {island,el}=ctx,p=ctx.story.prep16,q=p.pool,{x,y,z,a}=q;
    let count=0,age=0,t=0,ready=false,push=false,wait=0,speaker='Ivo',miss=0;
    const gaze={pan:0,pitch:0,lean:0,idle:0,headOnly:true};
    const subject={x,y:y+.52,z},face={x:x-.81*Math.sin(a),y:y+1,z:z-.81*Math.cos(a)};
    stage(h=>{
      pool.draw(count,speaker);
      c117Cast('Lisuna',x+.69*Math.sin(a),y,z+.69*Math.cos(a),a,'trace16',{k:Math.min(2.4,age),talk:speaker==='Lisuna'});
      if(count===3)view(h,'ivoFace',face,1.93,.3,a+.98,.18);
      else view(h,'limpets',subject,2.25,1.18,a+Math.PI/2,.29);
    },p.tod);
    island.observeScene(gaze);
    ctx.scene('The smallest shell','Ivo','Tesenkaili tesensa aatha.\nThere are limpets on the stones. I have seen them.'+(HH.openBody16?.offer('ivo',p)||''),'warm',[]);
    const b=document.createElement('button'),footer=el('footer');
    b.textContent='Wait for the wash';footer.textContent='Right stick to look';
    el('nav').append(b);b.onclick=()=>{push=true};
    function say(who,line){
      speaker=who;el('small').textContent=who;el('p').textContent=line;
      island.scene('The smallest shell',who,4,'warm');
    }
    function input(now,prev,g){if(now[3]&&!prev[3])push=true;island.observeInput(g,1/60)}
    function key(e){if(e.code==='KeyE'&&!e.repeat)push=true;island.key(e);return true}
    function reply(kind){
      p.flags.pickedShells=true;p.family.ivo=kind?1:-1;
      p.route='';p.focus=Math.min(100,(p.focus??100)+9);
      // They eat what they take, raw off the rock (open days body, 055zzzx).
      const fed=HH.openBody16;if(fed){fed.spend(p,fed.MET.gather,30);fed.meal(p,'limpets')}
      done();
    }
    function tick(dt){
      if(document.hidden){push=false;return}
      t+=dt;age+=dt;wait-=dt;
      if(t<4.4){push=false;return}
      if(count===3){
        if(age<4.6)return;
        ctx.direct(null);island.observeScene(null);footer.textContent='↑ ↓ Choose    A / Enter Act';
        ctx.scene('The smallest shell','Lisuna','He turns the empty shell over with a fingernail. There is a hole through the top. Aulinai used to string them on her hair.','grief',[
          ['“Can you help me thread it?”',()=>reply(true)],
          ['“You were the one on watch, Ivo.”',()=>reply(false)]
        ]);
        return;
      }
      if(t-dt<4.4)say('Ivo','“As the water goes back. Quickly, before they grip.”');
      const was=ready;
      ready=(t-4.4)%4.1>2.3-Math.min(.9,.3*miss);
      if(ready&&!was)island.mix.spill(q);
      if(ready!==was||t-dt<4.4){
        b.textContent=ready?'Y / E · Lift a limpet':'Wait for the wash';
        footer.textContent=(ready?'Water draws back':'Water rising')+'    '+count+' / 3';
      }
      if(push&&wait<=0){
        if(ready){
          count++;wait=4.1-(t-4.4)%4.1;age=0;island.mix.hit(q);b.disabled=true;
          b.textContent='Wait for the wash';footer.textContent='In the bowl    '+count+' / 3';
          if(count===3){b.remove();footer.textContent='';say('Ivo','“I kept the one you wanted. You know. The little one.”')}
          else say(count===1?'Lisuna':'Ivo',count===1?'“You always made us put the little ones back.”':'“I remember. You two used to check my basket.”');
        }else{miss++;wait=.5;island.mix.hit(q,true)}
      }
      b.disabled=wait>0;push=false;
    }
    ctx.direct({tick,input,key,locked:()=>true});
  }
  return {setup,play};
})();

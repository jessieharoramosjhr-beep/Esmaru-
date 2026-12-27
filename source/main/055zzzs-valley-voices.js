/* Open days §§3.6–7, LISUNA-FIRST-NIGHT, the Keeping in 033.
   The second knock carries along the ravine. Nobody identifies its source.
   A true name belongs to the household and is never subtitled. */
HH.valley16=(()=>{
  const near=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  function start(ctx,p,L,id,dry,reachable){
    const {story,island}=ctx,f=p.flags;
    const traces=f.traces??=[],nights=f.nights??=[];
    const home=L.dara;
    const caller=S118_KIN[1].find(k=>k.id==='kin:elin');
    const listener=s118E(caller.to);
    // Cache an accessible tree beside their actual walk. Never use the
    // strand, the body or the ship as the origin of a clue.
    if(!p.treeSearched){
      const route=island.ravine;
      const origin=story.ravine16||route[Math.floor(route.length*.48)]||L.edge;
      let score=Infinity;
      for(const t of treeCanopies){
        if(t.felled||near(t,origin)>15||near(t,L.start)<7||L.aulinai&&near(t,L.aulinai)<20)continue;
        const d=near(t,origin);if(d>=score)continue;
        const a=Math.atan2(origin.x-t.x,origin.z-t.z);
        for(let i=0;i<4;i++){
          const r=a+i*Math.PI/2,q=dry(t.x+1.65*Math.sin(r),t.z+1.65*Math.cos(r));
          if(!q||Math.abs(q.y-t.y-1)>1.1||!reachable(L.start,q))continue;
          p.tree={x:t.x,z:t.z,y:t.y+1,foot:q};score=d;break;
        }
      }
      p.treeSearched=true;
    }
    const tree=p.tree;
    const away=()=>p.tod>=.6&&id!=='hunt16'&&!nights.length&&listener&&!listener.dead&&
      !S118.voice[caller.id]?.quiet;
    const reply=tree&&{x:tree.x+5.8,z:tree.z-3.8,y:tree.y+1};
    function tick(leg,use){
      if(away()&&near(P,home)<5&&Math.abs(P.y-home.y)<2.5){
        leg.hint='A voice at the potter’s door     Y / E · Listen';
        if(use)return 'door16';
      }else if(tree&&near(P,tree.foot)<2.4&&Math.abs(P.y-tree.foot.y)<2&&
        (!traces.length||p.tod>=.6&&!traces.includes('answer'))){
        leg.hint=traces.length?'Y / E · Knock again':'Y / E · Feel the marks in the bark';
        if(use)return 'bark16';
      }
    }
    function draw(){
      if(!tree||near(P,tree)>12)return;
      const a=c117Yaw(tree.x-tree.foot.x,tree.z-tree.foot.z);
      c117Put('notches16',c117TRS(tree.x+.26*Math.sin(a),tree.y+.92,tree.z+.26*Math.cos(a),a,0,0,1));
    }
    // Keep the listening beat unskippable for the length of the response.
    function listen(seconds,beat,next){
      const gaze={pan:0,pitch:0,lean:0,idle:0,headOnly:true};
      let age=0;island.observeScene(gaze);
      ctx.el('footer').textContent='Right stick · Listen';
      ctx.direct({locked:()=>true,key(e){island.key(e);return true},
        input(b,prev,g){island.observeInput(g,1/60)},
        tick(dt){
          if(document.hidden)return;
          const old=age;age+=dt;beat(old,age);
          if(age<seconds)return;
          ctx.direct(null);island.observeScene(null);
          ctx.el('footer').textContent='↑ ↓ Choose    A / Enter Act';next();
        }
      });
    }
    function bark(stage,view,done){
      const q=tree.foot,night=p.tod>=.6;
      const a=c117Yaw(tree.x-q.x,tree.z-q.z),look={x:q.x,y:q.y+.95,z:q.z};
      const hand={x:q.x-.67*Math.sin(a),y:q.y+.88,z:q.z-.67*Math.cos(a)};
      let knocking=false;
      stage(h=>{
        draw();
        const k=knocking?Math.min(1,h.beat*4):.2;
        c117Cast('Lisuna',q.x,c117Gy(q.x,q.z),q.z,a,knocking?'reach':'watch',{k,look:-.18});
        view(h,'bark',hand,2.12,.53,a+1.26,.14);
      },p.tod);
      if(!traces.length)traces.push('notches');
      const leave=['Leave the marks alone',done];
      ctx.scene('How tall we were','Lisuna',traces.length>1?'My thumb finds the lowest cut without looking.':
        'Two rows of cuts. We used to stand here back to back. The year she passed me I dug a little hole for her heels. She stood in it so I could win.','warm',[
        ['Tap twice',()=>{
          knocking=true;
          if(!traces.includes('knocked'))traces.push('knocked');
          ctx.scene('How tall we were','Lisuna','I put my ear to the wood.','guard',[]);
          listen(4.6,(old,t)=>{
            if(!old||old<.34&&t>=.34)island.mix.hit(hand);
            if(night&&(old<2.72&&t>=2.72||old<3.06&&t>=3.06))island.mix.hit(reply,true);
          },()=>{
            if(night)traces.push('answer');
            HH.lisunaVoice?.cue('soft');
            ctx.scene('How tall we were','Lisuna',night?'Two taps, somewhere down the slope. I hold my breath until it hurts. I know better than to call out.':
              'A little dust comes loose against my cheek. We could hear one another all the way across the cut after dark.','grief',[['Brush the dust away',done]]);
          });
        }],leave]);
    }
    function door(stage,view,done){
      const q=home,a=c117Yaw(P.x-q.x,P.z-q.z),s=Math.sin(a),c=Math.cos(a);
      const outside={x:q.x-s*2.9,z:q.z-c*2.9,y:q.y+1};
      const target={x:q.x-s*.59,z:q.z-c*.59,y:q.y+1.18};
      let hold=false;
      stage(h=>{
        const y=c117Gy(q.x,q.z);
        c117Cast('Amara Vale',q.x,y,q.z,a,hold?'reach':'watch',{k:Math.min(1,h.beat*.8),talk:hold&&h.beat>1&&h.beat<2.25});
        const x=q.x-s*1.2,z=q.z-c*1.2;
        c117Cast('Lisuna',x,c117Gy(x,z),z,a+Math.PI,'watch',{look:hold?-.35:.2});
        c117Light(q.x+.38,y+.78,q.z+.27,4,amber,1.35,true);
        view(h,'bar',target,2.42,.47,a+1.43,.24);
      },p.tod);
      island.mix.hit(outside,true);
      ctx.scene('The lamp',HH.acted16?'Outside':'Outside the potter’s house','“'+caller.lines[0]+'”\n\nAmara has a hand on the bar. “She always called me little one. Even when I had to lift her out of bed.”','fear',[
        ['Stand with Amara. Hold the lamp.',()=>{
          hold=true;ctx.scene('The lamp','Lisuna','I turn my face away so she can say it.','grief',[]);
          listen(4.7,(old,t)=>{if(old<2.6&&t>=2.6)island.mix.hit(outside,true)},()=>{
            nights.push('named');p.family.amara=1;
            remember68(listener,'valleyName16','Lisuna held the lamp while I spoke at the door.',1);
            ctx.scene('The lamp','Amara','“You can put it down now.”\n\nIt takes me two tries. My hands are shaking.','grief',[['Set the lamp beside her',done]]);
          });
        }],
        ['Slip inside. Stay away from the bar.',()=>{
          nights.push('hid');
          ctx.scene('The lamp','Lisuna','I sit with my back to the wall. Through the wood I can hear her asking for a light.','guard',[['Wait for a quiet moment to leave',done]]);
        }]]);
    }
    return {tick,draw,bark,door,away};
  }
  const amber=[1,.48,.19];
  C117_BUILD.notches16=d=>{
    for(let i=0;i<4;i++)for(const side of [-1,1])
      mbBox(d,.055*side,i*.074+side*.018,0,.075,.013,.026,[.7,.48,.3]);
  };
  // Same clock boundary as Oswin. Only Amara can settle this particular voice.
  function remember(r){
    if(!r.prep16?.flags?.nights?.includes('named'))return;
    const rec=S118.voice['kin:elin']??={nights:[],quiet:null,who:'Elin',home:1};
    if(!rec.quiet){rec.quiet=Math.max(1,dayCount|0);rec.by='orig.amara-vale';rec.where='door'}
  }
  return {start,remember};
})();

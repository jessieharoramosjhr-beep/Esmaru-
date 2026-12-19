// The eighteenth supper. Staged at the Reed House on the campaign island.
// Dialogue follows the room clock. Looking at someone never freezes the room.
HH.birthday16=(()=>{
  const names=['Ralena','Asha','Ivo','Dara','Lisuna'];
  const script=[
    [1,2,'Nobody touch the bread. We have a complaint.'],
    [7,0,'Oh, here we go.'],
    [10,2,'For eighteen years now, somebody at this table has been stealing the crisp edge.'],
    [17,4,'Eighteen? I had no teeth the first year.'],
    [22,1,'I was there. She had one.'],
    [29,3,'It was a very good tooth.'],
    [36,0,'Eat, all of you. Before she makes a case for the whole loaf.'],
    [46,1,'Lisuna. Turn your wrist over.'],
    [51,4,'You fixed it.'],
    [55,1,'You wore a hole straight through the cord. I had to start again.'],
    [63,4,'You kept the crooked knot.'],
    [68,1,'I know whose knot that is.'],
    [77,2,'When those two were little they tied our doors together.'],
    [83,3,'I had to climb out through the smoke hole.'],
    [89,4,'Aulinai said you’d fit.'],
    [95,3,'Well. She was right.'],
    [104,2,'I’ve got first watch. Save me something for the walk back.'],
    [111,0,'You’ve got two pieces in your hand.'],
    [116,2,'These are for the walk there.'],
    [126,3,'I’ll take the bowls. Leave that one, Asha.'],
    [132,1,'She might still come.'],
    [141,3,'I know. That’s why I said leave it.'],
    [153,1,'I saw her tracks by the spring this morning. Two bare feet, one dragging a little.'],
    [161,4,'Did you follow them?'],
    [165,1,'As far as the turn. Then I had the little ones with me.'],
    [173,0,'Go on, Asha. I’ll see to the lamp.'],
    [181,1,'Happy birthday, little thief.'],
    [193,4,'Mother? What did my father look like?'],
    [200,0,'Why are you asking me that tonight?'],
    [206,4,'I’ve always wondered. Sometimes I try to picture him.'],
    [213,4,'I can never get his face right. Did he have my eyes?'],
    [219,0,'Enough.'],
    [222,0,'I’m not speaking about this. He left.'],
    [235,0,'Here. Give me your plate.']
  ];
  const replies=[
    ['I see you looking at that edge. You can wait your turn.','You laugh the way he did. You try to hold it in.'],
    ['Hold it up to the light. I put the red thread on the inside.','If she comes by the spring, I’ll bring her home.'],
    ['I’ll tell you the secret. Distract your mother, then take two.','Listen for the shell if you go past the last house.'],
    ['There’s honey under that piece. I hid it from Ivo.','She always sat here, where she could get up without asking.']
  ];
  const standLegs=new Float32Array(4),cup={m:'cup',hand:'r',off:[0,-.035,0]};
  const seatLegs=[1.5,-1.5,1.45,-1.42],flame=[1,.43,.13],warm=[1,.54,.26];
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  C117_POSE.supper16=(a,d,k,t)=>{
    const rise=clamp(-k,0,1),item=clamp(k,0,1);
    a.P0[0]=.47+(d.legLen-.47)*rise;
    a.legs=seatLegs;
    if(rise>0){for(let j=0;j<4;j++)standLegs[j]=seatLegs[j]*(1-rise);a.legs=standLegs}
    a.T1[0]=-.09-.25*Math.sin(rise*Math.PI)-.11*Math.sin(item*Math.PI)+.015*Math.sin(t*2);
    a.H1[0]=-.09*item+.037*Math.sin(t*1.7);
    a.la=.66-.57*rise;a.lf=1.03-.84*rise;a.lz=-.22;
    a.ra=.84-.72*rise+.19*item;a.rf=.58+item*1.48-.39*rise;a.rz=.23-.18*item;
  };
  C117_BUILD.table16=d=>{
    const light=[.43,.252,.125],dark=[.22,.104,.056],edge=[.62,.395,.17];
    for(let i=0;i<7;i++){
      const z=(i-3)*.14;
      mbBox(d,0,.572,z,1.71+.025*Math.sin(i*4),.062,.137,i%2?light:[.38,.21,.106],0,0,0,i+2);
      for(let j=0;j<4;j++)mbBox(d,.23*Math.sin(i+j*7),.604,z-.052+j*.031,.68+.19*Math.cos(j+i),.002,.003,dark,.009*Math.sin(i*j));
    }
    for(const x of [-.68,.68])for(const z of [-.35,.35]){
      mbCyl(d,[x*1.07,-.08,z*1.09],[x,.56,z],.055,.043,8,dark,true);
      for(let i=0;i<3;i++)mbCyl(d,[x,.46+i*.016,z],[x,.473+i*.016,z],.053,.053,9,edge,true);
    }
    for(let i=-8;i<=8;i++)mbBox(d,i*.034,.61,0,.033,.009,.947,i%4?[.55,.369,.213]:[.47,.16,.071]);
    for(let k=-4;k<=4;k++)mbBox(d,0,.615,k*.105,.58,.002,.013,dark);
  };
  C117_BUILD.cake16=d=>{
    mbEll(d,[0,.019,0],[.087,.024,.061],[.62,.34,.13],8);
    mbEll(d,[0,.029,0],[.073,.021,.054],[.85,.574,.27],8);
    for(let i=0;i<7;i++)mbEll(d,[.055*Math.sin(i*4),.047,.031*Math.cos(i*7)],[.009,.003,.006],[.33,.16,.058],4);
  };
  C117_BUILD.place16=d=>{
    mbCyl(d,[0,0,0],[0,.028,0],.117,.155,24,[.33,.15,.085],true);
    mbCyl(d,[0,.028,0],[0,.033,0],.155,.152,24,[.75,.46,.21],true);
    mbCyl(d,[0,.033,0],[0,.035,0],.138,.138,24,[.41,.19,.114],true);
  };
  const bite={m:'cake16',hand:'r',off:[0,-.02,0]};
  function clearing(origin){
    let best=Infinity,spot=origin;
    for(let j=-7;j<=8;j++)for(let i=-8;i<=8;i++){
      const x=(origin.x|0)+i,z=(origin.z|0)+j,y=groundY(x,z)+1;
      if(!standOK(x,y,z)||y<SEA+2||Math.abs(y-origin.y)>3)continue;
      let cost=Math.hypot(i,j)+Math.abs(y-origin.y)*2;
      if(cost>=best)continue;
      for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){
        if(!standOK(x+u,y,z+v)||Math.abs(c117Gy(x+u+.5,z+v+.5)-y)>.28)cost+=20;
      }
      if(cost<best){best=cost;spot={x:x+.5,y,z:z+.5}}
    }
    return spot;
  }
  function start(island,wrap,story,done){
    const centre=clearing(island.site.start),{x,y,z}=centre;
    const guest=[
      {who:'Mira Vale',x:0,z:-.94,leave:Infinity},
      {who:'Asha Wren',x:-1.17,z:-.12,leave:186},
      {who:'Ivo Reed',x:1.2,z:.03,leave:119},
      {who:'Dara Wren',x:.89,z:-.88,leave:145}
    ];
    const v={pan:0,pitch:0,lean:0,idle:0,touchLean:0,seated:true};
    const fire={x:x-1.57,y:y+.31,z:z-.99},seat={x,y,z:z+1.04};
    const visits=[0,0,0,0],sounds=[];
    for(const file of ['fire','night-insects']){
      const audio=new Audio('audio/amb/'+file+'.mp3');audio.loop=true;
      sounds.push(island.mix.add(audio,fire,6,file==='fire'?.31:.105));audio.play().catch(()=>{});
    }
    let time=0,cue=0,until=0,who=-1,focus=-1,lastAction=-9,taken=0,finished=false,reply=false,pending=false;
    const ui=document.createElement('aside');
    ui.id='table16';
    ui.innerHTML=`<style>
      #table16{position:absolute;inset:0;pointer-events:none;color:#fff7e5;text-shadow:0 2px 5px #000,0 0 8px #000}
      #table16 i{position:absolute;left:50%;top:50%;width:4px;height:4px;background:#fff9;border-radius:50%}
      #table16 output{position:absolute;bottom:13%;left:10%;width:80%;text-align:center;font:clamp(16px,2.4vw,24px)/1.3 Georgia}
      #table16 small{display:block;font:600 11px system-ui;letter-spacing:.17em;text-transform:uppercase;color:#f3c590;margin-bottom:.5em}
      #table16 button{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#150e09bb;border:1px solid #c9b19370;color:inherit;font:14px Georgia;white-space:nowrap;padding:9px 17px;border-radius:5px;pointer-events:auto}
      #table16 button:disabled{background:transparent;border-color:transparent}
    </style><i></i><output><small></small><span></span></output><button></button>`;
    wrap.parentElement.append(ui);
    const button=ui.querySelector('button'),by=ui.querySelector('small'),words=ui.querySelector('span');
    const article=wrap.querySelector('article');article.style.display='none';
    wrap.style.pointerEvents='none';button.onclick=()=>{pending=true};
    island.place(seat,centre);island.observeScene(v);
    function say(id,line,duration){
      who=id;until=time+duration;by.textContent=names[id];words.textContent=line;
    }
    function stage(h){
      const flicker=S.reduce?1:1+.05*Math.sin(time*9)+.035*Math.sin(time*23);
      c117Put('table16',c117TRS(x,y,z,0));
      c117Put('fireBig',c117TRS(fire.x,y,fire.z,time*.18,0,0,.33*flicker),{add:true,tint:flame,a:.74});
      c117Light(fire.x,fire.y,fire.z,6,warm,1.85*flicker,true);
      c117Put('lantern',c117TRS(x-.46,y+.61,z-.09,.3,0,0,.56));
      c117Light(x-.46,y+1.01,z-.09,3.5,warm,1.18*flicker,true);
      for(let i=0;i<guest.length;i++){
        const p=guest[i],off=time-p.leave,walk=clamp((off-1.2)/5,0,1);
        const px=x+p.x,pz=z+p.z,a=c117Yaw(x-px,seat.z-pz);
        c117Put('stool',c117TRS(px,y,pz,a,0,0,.9));
        if(off>6.2)continue;
        const away=i===1?-1:1,dx=away*walk*3.5,dz=-walk*4;
        const angry=i===0&&time>=219;
        const talking=who===i&&time<until,drink=!angry&&!talking&&off<0?Math.max(0,Math.sin(Math.min(Math.PI,((time+i*5.3)%17)*1.18))):0;
        const c=c117Cast(p.who,px+dx,walk?c117Gy(px+dx,pz+dz):y,pz+dz,a+(c117Yaw(away*3.5,-4)-a)*ease(off-.52),walk?null:'supper16',
          {talk:talking,k:off>0?-ease(off/1.2):drink,look:talking?.04:Math.sin(time*.62+i)*.25,spd:walk?1.1:0,anim:time*7,mvf:walk?.64:0});
        if(angry){
          c.look=-.48*ease((time-223)/2);c.tilt=-.17*ease((time-225)/2);
          c117Put('cup',c117TRS(x-.205,y+.628,z-.28,.18));
        }else if(off<0)c.held=cup;
      }
      for(let i=0;i<4;i++){
        const px=x+(i===1?-.67:i===2?.67:0),pz=z+(i===0?-.29:i===3?.31:0);
        c117Put('place16',c117TRS(px,y+.62,pz,0));
        if(i!==3)c117Put('cake16',c117TRS(px,y+.656,pz,i));
      }
      // Her place stays set after the guests leave.
      c117Put('bowl16',c117TRS(x+.53,y+.611,z-.29,0,0,0,.88));
      for(let j=taken;j<3;j++)c117Put('cake16',c117TRS(x+(j-1)*.066,y+.661+(2-j)*.024,z+.31,j,0,0,.76));
      const u=time-lastAction,lift=u<1.85?ease(u/.8)*(1-ease((u-1.12)/.73)):0;
      c117Cast('Lisuna',x,y,seat.z,0,'supper16',{eyes16:true,k:lift,held:u<1.02?bite:null});
      const ey=y+1.068+(S.reduce?0:.004*Math.sin(time*2.3))-.038*lift;
      h.camera(x+v.lean*.08,ey,seat.z-.09,{x:x+v.lean*.08,y:ey-.135,z:z-1});
      return .572+.078*ease(time/240);
    }
    island.setStage(stage,.572,true);
    function step(g,b,prev,dt){
      if(finished)return;
      time+=dt;island.observeInput(g,dt);
      if(time>=until&&who!==-1){words.textContent='';by.textContent='';who=-1;reply=false}
      if(cue<script.length&&time>=script[cue][0]&&!reply){
        const [,speaker,text]=script[cue++];
        if(text==='Enough.')island.mix.hit(centre);
        say(speaker,text,Math.min(6.6,2.2+text.length*.051));
      }
      let best=.965;focus=-1;
      const pitch=v.pitch-.069,cp=Math.cos(pitch),fx=-Math.sin(v.pan)*cp,fz=-Math.cos(v.pan)*cp,fy=Math.sin(pitch);
      for(let i=0;i<6;i++){
        const food=i===4,empty=i===5,p=guest[i];
        if(food&&taken===3||p&&time>=p.leave)continue;
        const dx=(food?0:empty?.53:p.x)-v.lean*.08,dz=(food?.31:empty?-.29:p.z)-.95,dy=food?-.36:empty?-.35:-.04;
        const dot=(dx*fx+dy*fy+dz*fz)/Math.hypot(dx,dy,dz);
        if(dot>best){focus=i;best=dot}
      }
      const act=pending||b[0]&&!prev[0]||b[3]&&!prev[3]||b[7]&&!prev[7];pending=false;
      const can=focus>=0&&time-lastAction>=1.85&&!reply&&(time<188||focus===4);
      let label=focus<0?'Look around · Right stick or drag':focus===4?'Eat':focus===5?'Look at the empty bowl':'Talk to '+names[focus];
      if(can)label='A  ·  '+label;else if(time>=188)label='';
      button.hidden=!label;
      if(button.textContent!==label)button.textContent=label;
      button.disabled=!can;
      if(act&&can){
        if(focus===4){
          taken++;lastAction=time;story.birthdayBites=taken;
          noiseHit(.08,.085,820,'bandpass');
        }else{
          reply=true;
          if(focus===5){say(4,story.emptyBowl?'It’s gone cold.':'I put it where she likes it. She can see the path from here.',4.1);story.emptyBowl=true}
          else {say(focus,replies[focus][visits[focus]++%2],4.7);story.birthdayTalk=(story.birthdayTalk||0)|(1<<focus)}
        }
      }
      if(time>=240&&!reply){
        finished=true;ui.remove();article.style.display='';
        island.observeScene(null);wrap.style.pointerEvents='';
        by.textContent=words.textContent='';done();
      }
    }
    return {step,key(e){if(!e.repeat&&['Enter','Space','KeyE'].includes(e.code)){pending=true;return true}return false},
      close(){ui.remove();for(const sound of sounds)sound.audio.pause()},
      trace(){return {time,focus,taken,cue,who,pan:v.pan,pitch:v.pitch,finished}}};
  }
  return {start,script};
})();

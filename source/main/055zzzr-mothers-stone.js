/* Day two at the house. [S] docs/LISUNA.md §2, volcanic stone rotary
   querns. [G] A worn handle, two portions of bread and the thought left
   unfinished at the eighteenth supper. The response changes breakfast. */
HH.mothersStone16=(()=>{
  C117_BUILD.quern16=d=>{
    mbCyl(d,[0,0,0],[0,.10,0],.30,.28,18,[.28,.245,.225],true);
    mbEll(d,[.21,.1,-.12],[.074,.028,.048],[.71,.55,.35],5,.16);
  };
  C117_BUILD.mill16=d=>{
    mbCyl(d,[0,0,0],[0,.095,0],.25,.217,18,[.38,.33,.30],true);
    mbCyl(d,[0,.095,0],[0,.099,0],.042,.042,9,[.08,.059,.04],true);
    mbCyl(d,[.174,.072,0],[.174,.23,0],.021,.018,7,[.49,.31,.17],true);
  };
  C117_POSE.mill16=(A,D,k,t)=>{
    C117_POSE.kneel(A,D);
    const across=Math.cos(k),push=Math.sin(k);
    A.T1[0]=-.44-.083*push;A.T1[1]=-.11*across;
    A.H1[0]=-.24+.018*Math.cos(t*2.5);
    A.ra=.48+.19*push;A.rf=.68-.27*push;A.rz=.14+.27*across;
    A.la=.44;A.lf=.72;A.lz=-.2;
  };
  // A hand mill needs a swept patch. Bracken instances aren't terrain
  // cells and can otherwise pass through the actors and the rotating peg.
  const add=ib82Add;
  ib82Add=function(name,x,y,z){
    const q=C117.stage?.quern;
    if(q&&C117.depth&&Math.abs(x-q.x)<2.3&&Math.abs(z-q.z)<2.4&&
      (name==='fern820'||name.startsWith('brack')||name.startsWith('grass')))return;
    return add.apply(this,arguments);
  };
  function setting(q,a,k,speaker){
    const y=c117Gy(q.x,q.z),x=q.x,z=q.z,c=Math.cos(a),s=Math.sin(a);
    const lx=x+s*.58,lz=z+c*.58,rx=x-s*.63,rz=z-c*.63;
    c117Cast('Lisuna',lx,c117Gy(lx,lz),lz,a,'mill16',{k,talk:speaker==='Lisuna'});
    c117Cast('Mira Vale',rx,c117Gy(rx,rz),rz,a+Math.PI,'receive16',{k:.3+.09*Math.sin(k),talk:speaker==='Ralena'});
    c117Put('quern16',c117TRS(x,y,z,a,0,0,1));
    c117Put('mill16',c117TRS(x,y+.101,z,k+a,0,0,1));
    c117Put('bowl16',c117TRS(x+c*.47,y,z-s*.47,a,0,0,1));
  }
  function play(ctx,q,stage,view,done){
    const {story,island,el}=ctx,p=story.prep16;
    let t=0,k=0,held=false,touch=false,button=false,phase=0,speaker='',last=0,pending='',through=0;
    const nav=el('nav'),footer=el('footer'),text=el('p'),by=el('small');
    const gaze={pan:0,pitch:0,lean:0,idle:0,headOnly:true};
    const a=Math.PI/2; // Broadside from the supper seat, on the level patch.
    const stone={x:q.x,y:q.y+.49,z:q.z},mother={x:q.x-.61*Math.sin(a),y:q.y+.95,z:q.z-.61*Math.cos(a)};
    stage(h=>{
      setting(q,a,k,t<through?speaker:'');
      if(phase===2||phase===4)view(h,'quernMother',mother,1.68,.24,.55,.17);
      else view(h,'quernHands',stone,1.92,.93,0,.18);
    },{tod:p.tod,grade:"none",quern:q,amb:.87});
    island.observeScene(gaze);
    ctx.scene('The worn handle','Ralena','','warm',[]);
    function say(who,line,dur){
      t=0;through=dur;speaker=who;by.textContent=who;text.textContent=line;
      island.scene('The worn handle',who,dur,'warm');
    }
    function control(label,action){
      const b=document.createElement('button');b.textContent=label;b.onclick=action;nav.appendChild(b);return b;
    }
    // A hungry daughter is fed after the stone (open days body, 055zzzx).
    const hungry=HH.openBody16?.offer('ralena',p)||'';
    say('Ralena',hungry||(story.supperReply16==='sharp'?'“I thought you’d still be angry. Here. Take my side.”':'“Give me your hand. Feel the little hollow in the wood?”'),hungry?5.2:4);
    const grip=control('Hold Y · Turn the stone',()=>{});
    grip.onpointerdown=e=>{touch=true;grip.setPointerCapture(e.pointerId)};
    grip.onlostpointercapture=grip.onpointercancel=grip.onpointerup=()=>{touch=false};
    footer.textContent='Hold Y / E to grind    ·    Right stick to look';
    function input(b,prev,g){
      button=!!b[3];island.observeInput(g,1/60);
      if(phase===3){
        if(b[15]&&!prev[15])pending=b[2]?'kind':'sharp';
        else if(b[3]&&!prev[3])pending='kind';
      }
    }
    function key(e){
      if(e.code==='KeyE')held=true;
      if(phase===3&&!e.repeat)pending=e.code==='KeyE'?'kind':e.code==='ArrowRight'?'sharp':'';
      island.key(e);return true;
    }
    const up=e=>{if(e.code==='KeyE')held=false},blur=()=>{held=touch=button=false};
    addEventListener('keyup',up);addEventListener('blur',blur);
    function tick(dt){
      if(document.hidden)return;
      t+=dt;
      if(phase<2){
        if(button||held||touch){
          k+=dt*2.72;
          if(k-last>.88){
            last=k;
            fxN({f:510,f2:260,d:.32,v:.054,g:.65,p:.07});
          }
        }
        if(phase===0&&t>=4.35&&k>=4){
          phase=1;say('Ralena','“Your thumb fits it now. You used to have to put both hands round it.”',5.4);
        }else if(phase===1&&t>=5.8&&k>=Math.PI*5){
          phase=2;nav.replaceChildren();footer.textContent='';
          say('Ralena','“Your father wore that hollow in it.”',3.6);
        }
      }else if(phase===2&&t>4.65){
        phase=3;say(HH.acted16?'':'Lisuna',HH.acted16?'':'She reaches over to take the handle from me.',0);   // seen, not told (055zzzzzzl)
        control('Y · “Show me how he did it.”',()=>{pending='kind'});
        control('→ · “So now you remember him.”',()=>{pending='sharp'});
        footer.textContent='Y / E · Ask gently    → · Answer sharply';
      }else if(phase===3&&pending){
        phase=4;nav.replaceChildren();footer.textContent='';
        p.family.ralena=pending==='kind'?1:-1;p.flags.ground=true;p.route='';
        say('Ralena',pending==='kind'?'“The other way round. He was left-handed.”':'“I remember him every time I make your bread.”',4.4);
        const person=campaignPerson70('Mira Vale');
        if(person)remember68(person,'mill16',pending==='kind'?'Lisuna asked how her father held the stone.':'We hurt each other again at the mill.',p.family.ralena);
      }else if(phase===4&&t>5.25){
        removeEventListener('keyup',up);removeEventListener('blur',blur);
        const fed=HH.openBody16;if(fed){fed.spend(p,fed.MET.grind,40);fed.meal(p,'mill')}
        ctx.direct(null);island.observeScene(null);footer.textContent='↑ ↓ Choose    A / Enter Act';
        done();
      }
    }
    ctx.direct({tick,input,key,locked:()=>true});
  }
  return {play};
})();

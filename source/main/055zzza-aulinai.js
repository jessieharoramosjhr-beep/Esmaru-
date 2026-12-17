// The ravine runs before island generation. Project the trail from metres, cache one cycle of Lisuna's rig.
HH.ravine=(wrap,knock,done)=>{
  const panel=document.createElement('div');
  panel.id='ravine';panel.style.cssText='position:absolute;inset:0;background:#101518;touch-action:none;user-select:none;overflow:hidden';
  panel.innerHTML='<canvas width="1120" height="630" style="mask-image:none;width:100%;height:100%;object-fit:contain"></canvas><div style="position:absolute;bottom:3%;width:100%;text-align:center;color:#fff2d7;text-shadow:0 2px 5px black;font:15px system-ui">Hold ↑ / W or push left stick forward to run · Touch and hold</div>';
  wrap.append(panel);
  const c=panel.firstChild.getContext('2d'),keys=new Set(),frames=[];
  let z=0,x=0,target=6,speed=0,t=0,step=0,touch=false,last=performance.now(),called=false;
  const key=e=>{if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code)};
  const release=()=>{touch=false;keys.clear()};
  window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);window.addEventListener('blur',release);
  panel.onpointerdown=e=>{panel.setPointerCapture(e.pointerId);touch=true};
  panel.onlostpointercapture=release;
  function close(){
    window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);window.removeEventListener('blur',release);
    panel.remove();
  }
  const path=d=>1.75*Math.sin(d*.19)+.8*Math.sin(d*.34);
  const rand=i=>{const f=Math.sin(i*83.21)*43758.5;return f-Math.floor(f)};
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
  }
  function limb(color,width,...points){
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.stroke();
  }
  // Aulinai runs folded forward, one arm pressed to her ribs. Two ochre ties at the wrist.
  function figure(u,v,s,pale,moving){
    const a=moving?Math.sin((pale?t:step)*9.24):0;
    oval(u,v,s*.43,s*.073,'#090e12a0');
    c.save();c.translate(u,v);c.scale(s,s);
    const skin=pale?'#c1beb2':'#885745',cloth=pale?'#514442':'#774431';
    for(const side of [-1,1]){
      const k=a*side;
      limb(skin,pale?.069:.11,.09*side,-.75,.14*side,-.39+.08*k,.15*side,-.035-.32*Math.max(0,k));
    }
    c.translate(0,-.04*a*a);
    oval(0,-1.04,pale?.143:.22,.31,cloth);
    limb(cloth,.32,-.055,-.8,.055,-.8);
    for(const side of [-1,1]){
      const h=pale&&side===1?-.99:-.78+.17*a*side;
      limb(skin,pale?.058:.088,.15*side,-1.24,.28*side,-1.03,.21*side,h);
      if(pale)limb('#da8841',.048,.18*side,h-.035,.245*side,h-.035);
    }
    oval(.04,-1.43,.126,.168,skin);oval(.02,-1.51,.135,.104,'#241f21');
    if(!pale)oval(0,-1.29,.17,.32,'#171318');
    c.restore();
  }
  function player(u,v,s){
    const k=speed<.3?16:Math.floor(step/.68*16)%16;
    if(!frames[k]){
      const tile=document.createElement('canvas');tile.width=tile.height=256;
      const ctx=tile.getContext('2d',{willReadFrequently:true});
      HH.lisuna.portrait({portrait:true,trail:true,x:0,y:0,z:0,yaw:Math.PI,time:k*.68/16,run:k!==16},ctx);
      const im=ctx.getImageData(0,0,256,256),d=im.data;
      if(d[3]){
        for(let j=0;j<d.length;j+=4)if(d[j]===d[0]&&d[j+1]===d[1]&&d[j+2]===d[2])d[j+3]=0;
        ctx.putImageData(im,0,0);frames[k]=tile;
      }
    }
    if(!frames[k])return figure(u,v,s,false,speed>.3);
    oval(u,v,s*.45,s*.08,'#0c1014aa');c.drawImage(frames[k],u-s,v-1.84*s,2*s,2*s);
  }
  function paint(){
    const cam=path(z)+x*.65, horizon=222;
    const sky=c.createLinearGradient(0,0,0,630);
    ['#162535','#577479','#e9ad79','#6a5951','#252629','#101518'].forEach((v,i)=>sky.addColorStop([0,.23,.35,.39,.68,1][i],v));
    c.fillStyle=sky;c.fillRect(0,0,1120,630);
    oval(630,152,34,34,'#ffe3b5');
    for(let i=0;i<100;i++){
      const u=(i*33-z*7+3300)%1150,h=62+80*rand(i);
      limb('#33454880',8,u,238,u+5,238-h);oval(u,238-h,26,18,'#34494b91');
    }
    const at=d=>{const s=610/(d-z+4.2);return [560+(path(d)-cam)*s,horizon+2.02*s,s]};
    let drawn=false;
    for(let i=Math.floor(z)+39;i>=Math.floor(z)-2;i--){
      const [u,v,s]=at(i);
      if(!drawn&&i<=target){
        const [ax,ay,scale]=at(target),moving=target-z<10.9||speed>.4;
        const sprite=frames[moving?Math.floor(t/.68*16)%16:16]||frames[Math.floor(step/.68*16)%16]||frames[16];
        if(sprite){
          oval(ax,ay,scale*.36,scale*.058,'#0c101488');
          c.save();c.filter='grayscale(95%) brightness(150%)';
          c.translate(ax,ay);c.transform(1,0,-.06,1,0,0);
          c.drawImage(sprite,-.7*scale,-1.8*scale,1.4*scale,1.96*scale);c.restore();
        }else figure(ax,ay,scale,true,moving);
        drawn=true;
      }
      for(const side of [-1,1]){
        const n=i*3+side,r=rand(n),b=u+side*s*(2.3+r*2),w=s*(.09+r*.19);
        c.globalAlpha=Math.min(1,s/54);
        const bark=r>.45?'#182528':'#253234';
        limb(bark,w,b,v,b+side*w,v-3*s,b-side*w,v-8*s);
        limb(bark,w*.42,b+side*w,v-2.5*s,b-side*s,v-4*s,b-side*s*2,v-4.6*s);
        for(let j=0;j<6;j++)oval(b+(rand(n+j)-.5)*s*3,v-s*(4+rand(n-j)*2),s*.94,s*.66,'#1b3030');
        for(let j=0;j<13;j++){
          const a=u+side*s*(1.48+rand(n*17+j)*3);
          limb(j%3?'#293b34':'#475344',s*.033,a,v,a+s*(rand(j)-.5),v-s*rand(j+n)*.53);
        }
        oval(u+side*s*(.4+r),v,s*.12,s*.035,'#13191d88');
        c.globalAlpha=1;
      }
    }
    const [u,v,s]=at(z);player(u+x*s,v,s);
    const [fx,fy,fs]=at(target),mx=Math.max(48,Math.min(1072,fx)),my=fy-fs*1.65-28;
    c.shadowColor='#090e11';c.shadowBlur=6;
    limb('#ffe2a3',3,mx,my-11,mx+8,my,mx,my+11,mx-8,my,mx,my-11);
    c.fillStyle='#fff1cd';c.font='bold 17px system-ui';c.textAlign='center';c.fillText(Math.ceil(target-z)+' m',mx,my-21);
    c.textAlign='left';c.font='bold 15px system-ui';c.fillStyle='#edc687';c.fillText('THE SECOND KNOCK',42,48);
    c.fillStyle='#fff1dc';c.font='29px Georgia';c.fillText('Follow Aulinai',42,85);
    c.shadowBlur=0;
  }
  knock();paint();
  function frame(g,buttons){
    const now=performance.now(),dt=Math.min(.25,(now-last)/1000);last=now;t+=dt;
    const run=touch||buttons[12]||keys.has('KeyW')||keys.has('ArrowUp')||g?.axes[1]<-.32;
    const steer=(g?.axes[0]||0)+Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
    speed+=(Number(run)*5.8-speed)*(1-Math.exp(-dt*9));
    z+=speed*dt;step+=speed*dt/5.8;x+=(Math.max(-1,Math.min(1,steer))-x)*dt*5;
    target=Math.min(z+11,target+(target>39?7:4.9)*dt);
    if(z>19&&!called){called=true;knock()}
    if(z>=38){close();done();return}
    paint();
  }
  return {frame,close};
};

// A second, walkable strand. Store the location on shore18, never on the quest tracker.
HH.firstStrand=(()=>{
  function choose(landing,wet){
    const candidates=[];
    for(let dz=-46;dz<=46;dz+=2)for(let dx=-46;dx<=46;dx+=2){
      const dist=Math.hypot(dx,dz),x=Math.floor(landing.x)+dx,z=Math.floor(landing.z)+dz;
      if(dist<21||dist>46||x<6||z<6||x>=SX-6||z>=SZ-6)continue;
      const y=groundY(x,z)+1;
      if(y<=SEA+1||y>SEA+4||!standOK(x,y,z)||canPlaceProp(PROP_TYPES.body,x,y,z,0)!==null)continue;
      if(![5,-5,5*SX,-5*SX].some(o=>wet[x+z*SX+o]))continue;
      candidates.push({x,y,z,score:Math.abs(dist-32)+3*(y-SEA)});
    }
    candidates.sort((a,b)=>a.score-b.score);
    for(const {x,y,z} of candidates.slice(0,24)){
      if(findPath(Math.floor(landing.x),Math.floor(landing.y),Math.floor(landing.z),nearGoal(x,z,y,2),x,y,z,5000)?.length)
        return {x,y,z,found:false};
    }
    return null;
  }
  function check(shore){
    const site=shore.aulinai;
    if(!site||site.found||!shore.on)return;
    const {x,y,z}=site;
    if(Math.hypot(P.x-x-.5,P.z-z-.5)>12||Math.abs(P.y-y)>6)return;
    // Keep her out of settlement notices and funeral jobs until the player returns.
    if(!site.placed){
      const dna=randomDNA('f',{skin:.12});
      Object.assign(dna,{fat:.01,fit:.06,hair:{style:'bob',col:0}});
      const body=addProp('body',x,y,z,0,{victim:'Aulinai',bodyAge63:19,bodyDNA63:dna,dayDied:shore.firstArrival,
        bornDay:shore.firstArrival,murdered:true,unseen:false,byPlayer:false,found:false});
      if(!body)return;
      site.placed=true;
    }
    const p=props.find(q=>q.tid==='body'&&q.victim==='Aulinai');
    if(!p||Math.hypot(P.x-p.cx,P.z-p.cz)>2.6||!lawLOS(P.x,P.y+1.4,P.z,p.cx,p.y+.35,p.cz))return;
    site.found=true;p.found=true;
    const decay=dayCount-shore.firstArrival>=2?'The tide has washed the flies away. They keep coming back.':'The tide has filled the heel marks around her.';
    toast('firstStrand',decay+' Two knots of ochre cord around her wrist. One loop has almost worked loose.',8500);
    campaignEvent70('firstStrand','On the black sand, a young woman lay among the boot prints. Two knots of ochre cord.');
  }
  let elapsed=0;
  HH.on('tick:after',dt=>{
    if(!running||paused||inMenu||(elapsed+=dt)<.25)return;
    elapsed=0;HH.shore18.checkStrand();
  },{id:'lisuna/first-strand',owner:'codex',order:180295});
  return {choose,check};
})();

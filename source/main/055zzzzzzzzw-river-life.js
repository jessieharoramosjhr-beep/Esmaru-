/* New shoots in the wash of the river. See docs/research/NW-RIVER.md.
   A stool is a bundle of flexible switches. No new tree-sized blockers. */
HH.riverLife16 = (() => {
  const {sin,cos,PI,min,max,sqrt,abs,floor} = Math;
  const M={sites:[],clock:0};
  function willow(s,variant,far) {
    const rand=(a,b)=>hash3(a,b,variant,3328);
    // A folded blade with a midrib, pointed apex and a silver reverse.
    function leaf(p,a,L,tip,roll,tone) {
      const dx=cos(a),dz=sin(a), rows=far?2:4;
      const col=scl82(roll>.65?[.207,.269,.157]:[.099,.188,.053],tone);
      let prev;
      for(let i=0;i<=rows;i++) {
        const t=i/rows, w=L*.173*(i===rows?0:sin(PI*t)**.74);
        const x=p[0]+dx*L*t,z=p[2]+dz*L*t,y=p[1]+L*(tip*t+.16*sin(PI*t));
        const row=[];
        for(let j=-1;j<=1;j++) {
          const r=roll+j*.27;
          row.push([x-dz*w*j*cos(roll),y+w*(j*sin(roll)+abs(j)*.24),z+dx*w*j*cos(roll),
            dz*sin(r),cos(r),-dx*sin(r),scl82(col,(j?.83:1.12)*(.62+.57*t))]);
        }
        if(prev) for(let k=0;k<2;k++){
          if(i>1)s.v(...prev[k]),s.v(...prev[k+1]),s.v(...row[k]);
          if(i<rows)s.v(...row[k]),s.v(...prev[k+1]),s.v(...row[k+1]);
        }
        prev=row;
      }
    }
    for(let i=0;i<9;i++) {
      const a=i*2.4+rand(i,3), h=.77+.65*rand(i,2), r=.16+.5*rand(i,4);
      const pos=t=>[cos(a)*r*(1.33*t-.32*t*t)+.045*sin(5*t+i),t*h,sin(a)*r*t+.076*sin(4*t+i)];
      const pts=[];
      for(let j=-1;j<=6;j++) pts.push({p:pos(j/6),r:.017-.0025*j});
      tube82(s,pts,{seg:far?3:5,col:(p,n,t,b)=>scl82([.151,.12,.071],(.5+.5*t)*(.8+.23*cos(b*3+i)))});
      for(let k=0;k<3;k++) {
        const b=a+(k===0?-1.25:1.25),root=pos(.32+.21*k);
        const at=t=>k===2?pos(.61+.39*t):[root[0]+cos(b)*.28*t,root[1]+.42*t,root[2]+sin(b)*.28*t];
        if(k!==2) tube82(s,[{p:at(0),r:.006},{p:at(1),r:.001}],{seg:3,col:()=>[.15,.108,.045]});
        for(let j=0;j<10;j+=far?3:1) {
          const t=.1+.098*j, m=i*33+10*k+j;
          leaf(at(t),b+j*2.73,(.091+.068*rand(m,7))*(far?1.42:1),
            rand(m,5)*.85-.65+.44*t,rand(m,6)*1.61-.74,.68+rand(m,8)*.46);
        }
      }
    }
  }
  for(let v=0;v<2;v++) for(let far=0;far<2;far++)
    ib82Def('sao16'+v+far,s=>willow(s,v,far),{sway:.053,H:1.48});
  ib82Def('washRoots16',s=>{
    // A pad of trapped fines and irregular gravel hides the root collar.
    // Some roots turn back into the cut, others split into finer strands.
    for(let i=0;i<7;i++){
      const u=hash3(i,3,2,481),r=.079+u*.115;
      lump82(s,{x:.27*sin(i*2.4),y:-.12-.11*u,z:.034*cos(i*2.4)-.038,
        rx:r,ry:r*1.61,rz:r,seg:7,ring:5,rough:.24,seed:i+3,
        col:(p,n)=>scl82([.265,.214,.134],(.71+.29*n[1])*(.5+.52*u))});
    }
    const bark=(p,n,t)=>scl82([.42,.302,.167],(.94-t*.26)*(.89+.25*n[1]));
    for(let i=0;i<10;i++){
      const x=(hash3(i,3,2,481)-.5)*.88, h=.27+hash3(i,4,2,823)*.59;
      const pts=[];
      for(let j=0;j<=8;j++){
        const t=j/8,back=i%3?.145:.32;
        pts.push({p:[x*(.19+t)+sin(i+t*9)*.033,.04-h*t*t,
          back*sin(t*2.75)-.044+.048*cos(i+5*t)],r:.021*(1-t)+.002});
      }
      tube82(s,pts,{seg:4,col:bark});
      for(let j=3;j<7;j+=2){
        const [u,v,w]=pts[j].p,sg=(i+j)%2?1:-1;
        tube82(s,[{p:[u,v,w],r:.006},{p:[u+sg*.05,v-.05,w+.024],r:.004},
          {p:[u+sg*.093,v-.14,w-.015],r:.002},{p:[u+sg*.12,v-.21,w-.058],r:.0005}],{seg:3,col:bark});
      }
    }
  });
  // Modelled in millimetres. The clear cells are open, only veins catch light.
  const red=[.44,.057,.018],ink=[.029,.019,.012],amber=[.53,.284,.075];
  function wire(s,a,b,r,col) {
    tube82(s,[{p:a,r},{p:b,r:r*.84}],{seg:3,col:()=>col});
  }
  ib82Def('darter16',s=>{
    function oval(x,y,z,rx,ry,rz,c) {
      lump82(s,{x,y,z,rx,ry,rz,seed:4,seg:8,ring:6,rough:.03,col:(p,n)=>scl82(c,.8+.32*n[1])});
    }
    oval(0,0,0,3.45,3.4,5,[.243,.079,.029]);
    for(let i=0;i<10;i++){
      const r=i===0?1.85:i<6?1.16:1.41;
      oval(0,.33+i*.23,-5-i*3.22,r,r,2.17,i===9?ink:red);
      wire(s,[-.7,r+.23*i,-6-i*3.22],[.7,r+.23*i,-6-i*3.22],.25,ink);
    }
    oval(0,.35,5.5,3.25,2.48,1.86,amber);
    for(const sign of [-1,1]){
      oval(sign*1.67,1.42,5.5,1.94,2.14,2,[.195,.052,.019]);
      oval(sign*2.3,2.72,6.6,.39,.27,.33,[.65,.47,.27]);
      for(let j=-1;j<=1;j++){
        const knee=[sign*4.1,-2,1+j*4];
        wire(s,[sign*1.4,-1,j*2],knee,.24,ink);
        wire(s,knee,[sign*1,-6.1,j*2],.193,ink);
        wire(s,[sign*3.14,-1,j*1.55],[sign*2.3,2,j*1.55+1.4],.34,amber);
      }
    }
  });
  ib82Def('darterWings16',s=>{
    for(const sign of [-1,1]) for(const f of [-1,1]){
      const pt=(t,u)=>[sign*(1.7+30*t),1.7+t*.55,1+f*(1.8+t*5.2)-u*(f>0?5:7.2)*sin(PI*(.07+.93*t))**.57];
      for(let j=0;j<13;j++){
        const a=j/13,b=(j+1)/13;
        for(const u of [0,.42,1])wire(s,pt(a,u),pt(b,u),u?.062:.105,u?ink:amber);
        wire(s,pt(a,0),pt(b,1),.044,[.166,.142,.104]);
      }
      wire(s,pt(.76,.09),pt(.88,.09),.32,red);
    }
  });
  // A snapped stem in the still margins. Use one local pivot for takeoff
  // and landing. Never make the player collide with a 4 mm switch.
  ib82Def('darterStem16',s=>{
    tube82(s,[{p:[.056,-.28,0],r:.009},{p:[-.022,.26,0],r:.005},{p:[0,.52,0],r:.002}],
      {seg:5,cap:true,col:(p,n,t)=>scl82([.28,.183,.067],.56+t*.6)});
  });
  const names=['sao1600','sao1610','sao1601','sao1611'];
  const {sites}=M;
  let line,next=9,cursor=0;
  function grow(R,from=9,to=68) {
    if(from===9) sites.length=0;
    for(let i=from;i<min(to,2*(R.length-1));i++) {
      const j=i>>1,a=R[j],b=R[j+1],dx=b[0]-a[0],dz=b[1]-a[1];
      const n=(i&1?1:-1)/(Math.hypot(dx,dz)||1),nx=-dz*n,nz=dx*n;
      // Broad bare intervals, and no willows on the brackish last bends.
      const wood=j<28 && hash3(i,4,35,SEED)>.32;
      const yaw=Math.atan2(-nx,-nz);
      const patches=wood?3:1;
      for(let u=0;u<patches;u++) {
        const t=.08+.23*u+.29*hash3(i,u,5,SEED);
        const baseX=a[0]+dx*t,baseZ=a[1]+dz*t;
        const target=SEA+.97+(wood?.09+.51*hash3(i,u,3,SEED):.06);
        for(let d=1.85;d<6.7;d+=.13) {
          const x=baseX+nx*d,z=baseZ+nz*d,y=terrainPoint111(x,z);
          if(y===null||y<target)continue;
          if(y>target+.31||roadG[floor(x)+floor(z)*SX]||st116FordSupport(x,z,1.26)!==null)break;
          const wet=terrainPoint111(x-nx*.53,z-nz*.53);
          if(wet===null||wet>=y||wet>SEA+1.22)break;
          const f=.46+.78*hash3(i,u,8,SEED);
          const fly=u===0 && i%5===1 && j<30;
          sites.push({x,y,z,f,wood,fly,yaw,nx,nz,v:(i+u)%2,press:0,
            phase:hash3(i,u,13,SEED)*9,escape:0,drop:min(.96,max(.28,y-wet)),
            version:worldVer,valid:true});
          break;
        }
      }
    }
  }
  function advance(dt) {
    if(!running||IN.on||paused)return;
    M.clock+=dt;
    for(let i=0;i<sites.length;i++) {
      const p=sites[i],d=(P.x-p.x)**2+(P.z-p.z)**2;
      const near=abs(P.y-p.y)<1.08;
      const contact=near?max(0,1-d/.34):0;
      p.press+=(contact-p.press)*min(1,dt*(contact>p.press?14:2.9));
      if(p.fly)p.escape+=((near&&d<1.8?1:0)-p.escape)*min(1,dt*(near&&d<1.8?6:1.12));
    }
  }
  HH.on('tick:filter',(r,dt)=>{advance(dt);return r;},
    {id:'tick@riverLife16',owner:'codex',order:18101,stage:'tick#25',direct:null});
  function darter(p,x,y,z,sun) {
    const hour=gameHour();
    ib82Add('darterStem16',x,y,z,p.yaw,1,1,1,1,1,1,sun,0);
    if(hour<8.6||hour>17.7||WX.r>.23||windNow()>1.15)return;
    const t=M.clock+p.phase;
    const fly=max(p.escape,sin(PI*min(1,(t%9)*.31))**2);
    const away=fly*(.71+p.escape+.28*sin(5*t)),side=fly*.49*sin(3*t);
    x-=p.nx*away-p.nz*side;
    z-=p.nz*away+p.nx*side;
    y+=.526+fly*(.26+.12*cos(6*t)+.55*p.escape);
    const yaw=p.yaw+1.21+fly*2.3*sin(3*t);
    ib82Add('darter16',x,y,z,yaw,.001,.001,.001,1,1,1,sun,0);
    ib82Add('darterWings16',x,y,z,yaw,.001,.001*(1+fly*.91*sin(t*121)),.001,1,1,1,sun,0);
  }
  function draw(){
    if(!running||IN.on||!rvOn113()||!IB.ext||camEy<SEA-2)return;
    const R=riverPts();
    if(R!==line){line=R;next=9;cursor=0;}
    // Spread the bank search across ticks of the renderer. Recheck edits
    // without regrowing the whole river whenever a block changes.
    if(next<68){
      const end=HH.photo16 && HH.photo16.on ? 68 : min(68,next+2);
      grow(R,next,end);next=end;
    }
    for(let k=0;k<min(4,sites.length);k++) {
      const p=sites[cursor++%sites.length];
      if(p.version===worldVer)continue;
      const g=terrainPoint111(p.x,p.z);
      p.valid=g!==null && abs(p.y-g)<.25 && !roadG[floor(p.x)+floor(p.z)*SX];
      if(p.valid)p.y=g;
      p.version=worldVer;
    }
    const range=S.quality===0?26:41,rain=min(1,WX.r||0);
    for(let i=0;i<sites.length;i++) {
      const p=sites[i],{x,y,z,yaw,f}=p;
      const d=(camEx-x)**2+(camEz-z)**2;
      if(!p.valid||d>range*range||!frusSphere(x,y+.64,z,1.85))continue;
      const sun=sunFrac(floor(x),floor(y)+1,floor(z)),shade=.75-.28*rain;
      if(p.wood){
        const dry=1-WEB16.F.green[WEB16.ci(x,z)],spread=f*(1+.32*p.press);
        ib82Add(names[p.v+(d>100?2:0)],x,y-.045,z,yaw+2.6*p.phase,spread,
          f*(1-.63*p.press-.08*rain),spread,1+dry*.42,1-dry*.18,1-dry*.08,sun,0);
        if(d<155) ib82Add('washRoots16',x,y,z,yaw,f,p.drop,f,shade,shade,shade,sun,0);
      }
      if(p.fly&&d<49)darter(p,x-.43*p.nx,y-p.drop*.46,z-.43*p.nz,sun);
    }
  }
  const scatter=scatterDraw82;
  scatterDraw82=function(){const r=scatter.apply(this,arguments);draw();return r;};
  M.advance=advance;
  return M;
})();

// Where a roof voxel meets the valley its lower corners can be pulled
// down to the bank. A side 4.3 m high then spans the air in the doorway.
// Test the finished quad, after terrain displacement. Preserve new walls
// built by a player and every other roof, including the coastal caves.
function riverDoor16(chunk,r){
  const c=RH113.cave;
  if(!c||c.closed||!r.I||!r.V)return;
  const x=c.mx-c.dx*.5,z=c.mz-c.dz*.5;
  if(Math.abs((chunk.cx+.5)*CH-x)>CH/2+1||Math.abs((chunk.cz+.5)*CH-z)>CH/2+1)return;
  const I=r.I,V=r.V;
  let keep=0;
  for(let i=0;i+5<I.length;i+=6) {
    let lo=Infinity,hi=-Infinity,s=0,plane=true;
    for(let k=i;k<i+6;k++){
      const a=I[k]*8;
      const dx=V[a]-x,dz=V[a+2]-z;
      if(Math.abs(dx*c.dx+dz*c.dz)>.001){plane=false;break;}
      s+=c.dx?dz:dx;lo=Math.min(lo,V[a+1]);hi=Math.max(hi,V[a+1]);
    }
    if(plane&&Math.abs(s)<3&&hi-lo>1.6&&lo<c.g+1.4&&hi>c.g+2.7 &&
       world[IDX(c.x,c.g+2,c.z)]===AIR) continue;
    for(let k=0;k<6;k++)I[keep++]=I[i+k];
  }
  // Preserve any triangles appended after the terrain quads.
  for(let i=I.length-I.length%6;i<I.length;i++)I[keep++]=I[i];
  if(keep<I.length)r.I=I.slice(0,keep);
}
{
  const make=meshChunk;
  meshChunk=function(c){const r=make.apply(this,arguments);riverDoor16(c,r);return r;};
}

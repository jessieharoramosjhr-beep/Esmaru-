/* The north-west stream · HH.riverBank16 · docs/research/NW-RIVER.md
   Keep the existing ford props, saves, shadow pass and current. The mesh and
   terrainSupport111 use the same worn shoulders, including the turned stones. */
HH.riverBank16 = (() => {
  const {sin, cos, PI, floor, max, min, abs, sqrt} = Math;
  // Last value encodes the skStone texture variant in blue/green
  // (mdSk16 in carpentry), so each rock keeps its own mineral pattern.
  const shapes = {
    ford116a: [.489, .448, 1.045, .252, .245, .8892],
    ford116b: [.444, .472, 1.036, .282, .268, .9282],
    ford116c: [.475, .491, 1.073, .212, .218, .9672]
  };
  // Distance from the centre in units of the two axes. Stop support
  // where the shoulder dives below the water. No invisible square corners.
  function crown(h, r) {
    return h - .042 * r - max(0, r - .60) * .155 - max(0, r - .84) * .58;
  }
  function support(p, x, z, hw) {
    const a = shapes[p.tid];
    if (!a) return null;
    const turn = p.rot & 1;
    const u = max(0, abs(x - p.cx) - hw) / a[turn];
    const v = max(0, abs(z - p.cz) - hw) / a[1-turn];
    const d = u*u + v*v;
    return d > 1 ? null : p.y + crown(a[2], sqrt(d));
  }

  function stone(s, a, seed) {
    const sides = 22, rings = [0, .32, .60, .75, .84, .94, 1, 1.17, 1.32, 1.18, 1.09, 1.22, 1.11];
    const points = [];
    for (let j = 0; j < rings.length; ++j) {
      const row = [], r = rings[j];
      for (let i = 0; i < sides; ++i) {
        const t = i * 2*PI/sides, grain = hash3(i, j, seed, 934);
        const rough = sin(t*3+seed)*.038 + sin(t*5-seed)*.024 + (grain-.5)*.027;
        const chip = sin(t*3+seed+.4*j)*.081 + cos(t*2+seed)*.127 + (grain-.5)*.15;
        const radius = j <= 6 ? r*(1+rough*.44) : max(1.035,r*(1+chip));
        const y = j < 7 ? crown(a[2], r) + rough * r * .11 :
          j === 7 ? .68+chip*.48 : j === 8 ? .44+chip*.56 :
          j === 9 ? .15+chip*.43 : j === 10 ? -.22+chip : j === 11 ? -.95+chip : -4.5;
        const shade = (.70 + .30 * min(1,max(0,(y-.68)*4))) * (.77+.42*grain);
        row.push([cos(t)*a[0]*radius, y, sin(t)*a[1]*radius, shade]);
      }
      points.push(row);
    }
    function tri(p, q, b) {
      const u=q[0]-p[0], v=q[1]-p[1], w=q[2]-p[2];
      const U=b[0]-p[0], V=b[1]-p[1], W=b[2]-p[2];
      const nx=v*W-w*V, ny=w*U-u*W, nz=u*V-v*U;
      const len = Math.hypot(nx,ny,nz);
      if (!len) return;
      for (const k of [p,q,b]) {
        const f=k[3];
        s.v(k[0], k[1], k[2], nx/len, ny/len, nz/len, [a[3]*f,a[4]*f,a[4]*a[5]*f]);
      }
    }
    for (let j=1; j<points.length; ++j) {
      const inner=points[j-1], outer=points[j];
      for (let i=0; i<sides; ++i) {
        const k=(i+1)%sides;
        tri(inner[i],outer[k],outer[i]);
        if(j>1) tri(inner[i],inner[k],outer[k]);
      }
    }
  }
  for (const tid in shapes) {
    HH.made16.HAND[tid] = (_, s) => stone(s, shapes[tid], tid.charCodeAt(7));
  }

  // Gravel is partly buried. Its local height is smaller than a step.
  ib82Def('riverCobble16', s => lump82(s, {
    x:0, y:0, z:0, rx:1, ry:.49, rz:.74, seed:39, seg:8, ring:5, sq:.84, rough:.18,
    col: (p,n) => scl82([.159,.147,.124], .69 + n[1]*.22 + .24*fbm82(p[0]*4, p[1]*3, p[2]*4))
  }));
  ib82Def('riverRush16', s => {
    for(let i=0; i<56; ++i) {
      const r=sqrt((i+.25)/56), t=i*2.4, x=cos(t)*r, z=sin(t)*r;
      const h=(.82+.46*hash3(i,18,28,91))*(1-.42*r*r);
      const colour = i%7 ? [.091,.137,.038] : [.295,.211,.091];
      tube82(s, [{p:[x*.115,-.13,z*.115],r:.009},
        {p:[x*.19,h*.46,z*.19],r:.0065}, {p:[x*.38,h,z*.38],r:.0006}],
        {seg:3,cap:false,col: (p,n,u) => scl82(colour,.42+u*.83)});
      if (i%8===1) lump82(s,{x:x*.32,y:h*.84,z:z*.32,rx:.022,ry:.035,rz:.019,
        seed:i,seg:5,ring:3,rough:.32,col:()=>[.204,.105,.049]});
    }
  },{sway:.065,H:1});
  // Maidenhair. A fine dark rachis arches off the rock, the pinnae hang
  // on hairlike alternating stalks. Each fan has a short cleft outer rim.
  ib82Def('riverFern16', s => {
    for(let i=0;i<9;i++) {
      const a=(i-4)*.33, size=.62+.38*hash3(i,2,41,91);
      const at=t=>[sin(a)*t*.24*size, size*(.25*t-.53*t*t), .028+size*cos(a)*(.22*t+.057*sin(PI*t))];
      const stalk=[{p:[0,-.045,-.085],r:.004}];
      for(let j=0;j<=9;j++){
        const p=at(j/9);
        stalk.push({p,r:.0024-j*.00018});
        if(j<2)continue;
        const sign=j%2?1:-1, phi=sign*.84+.53*a;
        const c=.74+.35*hash3(i,j,1,682);
        const q=[p[0]+sin(phi)*.024,p[1]-.015*cos(phi),p[2]+.008];
        tube82(s,[{p,r:.0011},{p:q,r:.00068}],{seg:3,col:()=>[.039,.022,.012]});
        for(let k=0;k<5;k++){
          const radius=size*(.032+.024*sin(PI*(k+.5)/5))*(j===9?.77:1);
          for(const u of [0,-1,1]){
            const b=phi+(k-2)*.29+u*.143,r=u?radius:0;
            const colour=scl82([.163,.317,.065],c*(u?1.17:.49));
            s.v(q[0]+sin(b)*r,q[1]-cos(b)*r,q[2]+r*(.41+.15*sin(i+j)),
              .34*sin(b),.57,.76,colour);
          }
        }
      }
      tube82(s,stalk,{seg:3,cap:false,col:()=>[.042,.027,.015]});
    }
  },{sway:.012,H:.32});
  // One small cache per reach. Walk outwards from the river spline to
  // find the real bank, including the levelled valley and the tidal mouth.
  const reach = new Float32Array(48*2*24*6), count = new Int8Array(96);
  const M = {support, shapes, reach, count, built:0, worst:0};
  let line, version;
  function patch(i, R) {
    const j=i>>1, a=R[j], b=R[j+1], dx=b[0]-a[0], dz=b[1]-a[1];
    const inv=(i&1?1:-1)/(Math.hypot(dx,dz)||1);
    let n=0;
    const t=.15+.70*hash3(i,1,0,SEED);
    let x=a[0]+dx*t, z=a[1]+dz*t;
    const w=2.6+a[2]*2.4;
    let found=false;
    for(let d=w-1.7; d<w+2.3; d+=.20) {
      const u=x-d*dz*inv, v=z+d*dx*inv, y=terrainPoint111(u,v);
      if (y!==null && y>SEA+.87 && y<SEA+1.27) {x=u;z=v;found=true;break;}
    }
    if(found) for(let k=0;k<24;++k) {
      const u=x+(hash3(i,k,2,SEED)-.5)*3.4, v=z+(hash3(i,k,3,SEED)-.5)*3.4;
      const y=terrainPoint111(u,v), f=hash3(i,k,4,SEED);
      if(y===null || y<SEA+.71 || y>SEA+1.72 || roadG[floor(u)+floor(v)*SX]) continue;
      const rush=k<7 && a[2]>.55 && y>SEA+.99 && hash3(i,4,6,SEED)>.32;
      if(rush && st116FordSupport(u,v,1)!==null) continue;
      const o=(i*24+n++)*6;
      reach[o]=u; reach[o+1]=y; reach[o+2]=v;
      reach[o+3]=rush ? .56+.57*f : .043+.174*f*f;
      reach[o+4]=hash3(i,k,5,SEED)*6.28;
      reach[o+5]=rush ? 1 : 0;
    }
    count[i]=n;
  }
  // The cliff overhangs. Root on the actual cave mesh, using exactly the
  // points and moving sun visibility that the cave renderer already keeps.
  const roots=new Int32Array(64);
  let face=null, next=0, total=0;
  // The cave mesh stops at the arch. The falling sheet outside is on the
  // terrain mesh (rhMesh113). Sample its flanks separately, once per edit.
  const sprays=new Float32Array(36*4);
  let ledge=null, mark=-1, plants=0;
  function spray(c) {
    if(c!==ledge || mark!==worldVer) {
      ledge=c; mark=worldVer; plants=0;
      for(let i=0;i<36;i++) {
        const d=-.8+hash3(i,1,18,SEED)*3.5;
        const side=c.fallS+(i&1?1:-1)*(.88+hash3(i,2,18,SEED)*.82);
        const x=c.mx+c.dx*d+(c.dx?0:side), z=c.mz+c.dz*d+(c.dx?side:0);
        const y=terrainPoint111(x,z);
        if(y===null || y<SEA+1.13 || y>c.fallTop-.8) continue;
        const front=terrainPoint111(x-.17*c.dx,z-.17*c.dz);
        if(front===null || front>y-.12) continue;
        const j=plants++*4;
        sprays[j]=x; sprays[j+1]=y; sprays[j+2]=z;
        sprays[j+3]=.69+.5*hash3(i,4,18,SEED);
      }
    }
    const angle=Math.atan2(-c.dx,-c.dz);
    for(let j=0;j<plants*4;j+=4) {
      const x=sprays[j],y=sprays[j+1],z=sprays[j+2],f=sprays[j+3];
      const sun=sunFrac(floor(x),floor(y)+1,floor(z));
      ib82Add('riverCobble16',x,y,z,angle,.18*f,.21*f,.14*f,.35,.62,.19,sun,0);
      ib82Add('riverFern16',x-.055*c.dx,y,z-.055*c.dz,angle,f,f,f,1,1,1,sun,0);
    }
  }
  function pockets(c) {
    if(!c.spray16)return;
    const yaw=Math.atan2(-c.dx,-c.dz);
    for(let i=0;i<c.spray16.length;i++){
      const {x,y,z,f}=c.spray16[i];
      // Sky over the pool lights the arch even where direct sun misses it.
      const sun=.32+.68*sunFrac(floor(x-c.dx),floor(y+.45),floor(z-c.dz));
      ib82Add('riverCobble16',x,y,z,yaw,.14*f,.16*f,.095*f,.45,.84,.24,sun,0);
      ib82Add('riverFern16',x-.025*c.dx,y,z-.025*c.dz,yaw,f,f,f,1.32,1.27,1.11,sun,0);
    }
  }
  function fern(c) {
    pockets(c);
    spray(c);
    let pt=null;
    for(let i=0;i<SC112.parts.length;i++) {
      if(SC112.parts[i].c===c) {pt=SC112.parts[i];break;}
    }
    if(!pt || !pt.rock || !pt.U) return;
    const U=pt.U;
    if(face!==U) {face=U; next=total=0;}
    const end=min(pt.nU,next+(HH.photo16 && HH.photo16.on ? pt.nU : 1200));
    for(;next<end && total<roots.length;next++) {
      const k=next*6, y=U[k+1];
      if(y<SEA+1.34 || y>c.fallTop-1 || abs(U[k+4])>.61) continue;
      const u=U[k]-c.mx, v=U[k+2]-c.mz;
      const across=abs((c.dx?v:u)-c.fallS), depth=u*c.dx+v*c.dz;
      if(across<.73 || across>2.85 || depth< -2.1 || depth>.18) continue;
      if(U[k+3]*c.dx+U[k+5]*c.dz>-.5 || hash3(next,1,8,SEED)>.44) continue;
      roots[total++]=next;
    }
    for(let i=0;i<total;i++) {
      const id=roots[i], k=id*6, f=.66+.47*hash3(id,7,31,SEED);
      const angle=Math.atan2(U[k+3],U[k+5]);
      const sun=pt.vis ? pt.vis[id] : 0;
      ib82Add('riverFern16',U[k],U[k+1],U[k+2],angle,f,f,f,1,1,1,sun,0);
    }
  }
  function draw() {
    if(!running || IN.on || !rvOn113() || !IB.ext) return;
    const R=riverPts();
    if(R!==line || version!==worldVer) {
      count.fill(-1); line=R; version=worldVer;
    }
    const c=RH113.cave;
    if(c && Math.abs(camEx-c.mx)<25 && Math.abs(camEz-c.mz)<25) fern(c);
    const low=S.quality===0, range=low?22:36;
    let budget=HH.photo16 && HH.photo16.on ? 96 : 4;
    for(let j=4;j<min(39,R.length-1);++j) {
      const a=R[j], dx=a[0]-camEx, dz=a[1]-camEz;
      if(dx*dx+dz*dz>(range+9)*(range+9) || !frusSphere(a[0],SEA+1,a[1],10)) continue;
      for(let i=2*j; i<2*j+2; ++i) {
        if(count[i]<0 && budget>0) {
          const start=performance.now();
          patch(i,R);
          M.worst=max(M.worst,performance.now()-start); M.built++; budget--;
        }
        for(let k=0;k<count[i];++k) {
          const o=(i*24+k)*6, x=reach[o], y=reach[o+1], z=reach[o+2], f=reach[o+3];
          const rush=reach[o+5], dist=(x-camEx)**2+(z-camEz)**2;
          const far=rush ? range : min(range,10+f*110);
          if(dist>far*far || (low && !rush && f<.079)) continue;
          const sun=sunFrac(floor(x),floor(y)+1,floor(z));
          if(rush) {
            const dry=1-WEB16.F.green[WEB16.ci(x,z)];
            // Flexible stems part under a passing leg. A swimmer below
            // the bank or somebody in the tube leaves the clump upright.
            const contact=abs(P.y-y)<.64 ? max(0,1-((P.x-x)**2+(P.z-z)**2)/.32) : 0;
            const spread=f*(1+.36*contact);
            ib82Add('riverRush16',x,y-.035,z,reach[o+4],spread,f*(1-.63*contact),spread,1+dry*.64,1-dry*.12,1,sun,0);
          } else {
            const tone=(.53+.47*min(1,max(0,(y-SEA-.84)*3)))*(.85+reach[o+4]*.045);
            ib82Add('riverCobble16',x,y-.06*f,z,reach[o+4],f,f*.83,f,tone,tone,tone,sun,0);
          }
        }
      }
    }
  }
  const scatter=scatterDraw82;
  scatterDraw82=function() {const result=scatter.apply(this,arguments); draw(); return result;};
  // Otherwise the leg solver and wading depth both look through the
  // stepping stone and find the submerged bed one metre below the heel.
  const footGround=rig97GroundY;
  rig97GroundY=function(x,z,fallback) {
    const g=footGround.apply(this,arguments);
    if(IN.on || CAS.on || (typeof CHARLAB_ON!=='undefined' && CHARLAB_ON)
       || abs(fallback-SEA-1)>.55) return g;
    const h=st116FordSupport(x,z,.075);
    return h===null ? g : max(g,h);
  };
  const step=sfx.step;
  sfx.step=function() {
    const h=st116FordSupport(P.x,P.z,.24);
    if(h===null || abs(P.y-h)>.12) return step.apply(this,arguments);
    noiseHit(.075,.082,520,'bandpass');
    noiseHit(.042,.036,2200,'highpass');
  };
  return M;
})();

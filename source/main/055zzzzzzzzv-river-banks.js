/* The north-west stream · HH.riverBank16 · docs/research/NW-RIVER.md
   Keep the existing ford props, saves, shadow pass and current. The mesh and
   terrainSupport111 use the same worn shoulders, including the turned stones. */
HH.riverBank16 = (() => {
  const {sin, cos, PI, floor, max, min, abs, sqrt} = Math;
  const shapes = {
    ford116a: [.489, .448, 1.045, .128, .125, .121],
    ford116b: [.444, .472, 1.036, .156, .137, .114],
    ford116c: [.475, .491, 1.073, .117, .120, .122]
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
    const sides = 22, rings = [0, .32, .60, .75, .84, .94, 1, 1.03, .95, .86];
    const points = [];
    for (let j = 0; j < rings.length; ++j) {
      const row = [], r = rings[j];
      for (let i = 0; i < sides; ++i) {
        const t = i * 2*PI/sides, grain = hash3(i, j, seed, 934);
        const rough = sin(t*3+seed)*.038 + sin(t*5-seed)*.024 + (grain-.5)*.027;
        const radius = r * (1 + rough * (j <= 6 ? .44 : 1));
        const y = j < 7 ? crown(a[2], r) + rough * r * .11 :
          j === 7 ? .58 + rough : j === 8 ? .07 + rough : -1.08;
        const shade = (.57 + .43 * min(1,max(0,(y-.855)*8))) * (.84+.30*grain);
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
        s.v(k[0], k[1], k[2], nx/len, ny/len, nz/len, [a[3]*f,a[4]*f,a[5]*f]);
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
  // Fronds project towards local +z, down the face. Fans divide at their tips.
  ib82Def('riverFern16', s => {
    for(let i=0; i<7; ++i) {
      const a=(i-3)*.41, h=.15+.16*hash3(i,27,41,6);
      const at=t=>[sin(a)*t*.22, .18*t-h*t*t*1.4, .035+cos(a)*(.12*t+.08*sin(PI*t))];
      const stalk=[{p:[0,-.065,-.04],r:.004}];
      for(let j=0; j<=6; ++j) {
        const p=at(j/6);
        stalk.push({p,r:.0026-j*.00024});
        if(!j) continue;
        for (const sign of [-1,1]) {
          const c=.7+.43*hash3(i,j,sign,41);
          for(let k=0; k<4; ++k) {
            const phi = sign*(.28+k*.31) + a*.55, length=.03+.014*sin(k*.9);
            for(const u of [0,-1,1]) {
              const b=phi+.155*u, r=u?length:0;
              s.v(p[0]+sin(b)*r,p[1]-cos(b)*r,p[2]+r*.37,0,.42,.91,
                scl82([.124,.245,.057],c*(u?1:.48)));
            }
          }
        }
      }
      tube82(s,stalk,{seg:3,cap:false,col:()=>[.035,.025,.019]});
    }
  });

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
      if(y===null || y<SEA+.71 || y>SEA+1.57 || roadG[floor(u)+floor(v)*SX]) continue;
      const rush=k<4 && a[2]>.58 && y>SEA+.99 && hash3(i,4,6,SEED)>.32;
      if(rush && st116FordSupport(u,v,1)!==null) continue;
      const o=(i*24+n++)*6;
      reach[o]=u; reach[o+1]=y; reach[o+2]=v;
      reach[o+3]=rush ? .56+.57*f : .038+.136*f*f;
      reach[o+4]=hash3(i,k,5,SEED)*6.28;
      reach[o+5]=rush ? 1 : 0;
    }
    count[i]=n;
  }
  function fern(c) {
    const angle=Math.atan2(-c.dx,-c.dz);
    for(let i=0;i<36;i++) {
      const d=-.8+hash3(i,1,18,SEED)*3.7;
      const side=c.fallS+(i&1?1:-1)*(.90+hash3(i,2,18,SEED)*.93);
      const x=c.mx+c.dx*d+(c.dx?0:side), z=c.mz+c.dz*d+(c.dx?side:0);
      const y=terrainPoint111(x,z);
      if(y===null || y<SEA+1.10 || y>c.fallTop-.65) continue;
      const front=terrainPoint111(x-.17*c.dx,z-.17*c.dz);
      if(front===null || front>y-.12) continue;
      const f=.54+.58*hash3(i,4,18,SEED);
      ib82Add('riverFern16',x,y-.02,z,angle,f,f,f,1,1,1,sunFrac(floor(x),floor(y)+1,floor(z)),0);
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
    let budget=4;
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

/* ===================== [NARRATIVE v116] END ===================== */

/* ===================== [VISUALS v116] BEGIN · LIGHT, WATER, TREES, EDGES AND THE MIRROR (owner claudeA) =====================
   One light model for the whole outdoor world, in the spirit of film and of games lit like films:
   1. A real shadow map from the sun by day and the moon by night. Terrain, houses, trees (village and island
      kinds), props, people and animals cast shadows onto everything: ground, walls, props, plants, trees, people, horses.
   2. Per-pixel light in every world shader (patched at link time): a warm key from the sun or a cool key from the
      moon, a sky fill that is cool and blue, warm bounce light from the ground below, less sky in the shade, and
      leaves and grass that glow when the sun is behind them.
   3. Night: fires, torches, campfires and lit doors are real flickering lights on the ground, walls and faces near them.
   4. Sky: a sun glow and a moon halo, haze that brightens toward the sun, a longer golden hour, and a blue hour
      with an afterglow after sunset (the same in reverse at dawn).
   5. Water highlights follow the real sun or moon, and deep stretches (a bed 3 or more below the surface) read darker from the bank.
   The inked, hand-drawn look (outlines, hatching, the drawn screen pass) is untouched and sits on top.
   With uL116On=0 (interiors, character creator, Town View, Settings > Shadows off) every patched expression falls
   back exactly to the old one. Opt a shader out with the comment nolight116 inside a block comment in its fragment source.
   Lights from others: HH.on('light116:lights', list => { list.push({x,y,z,r,c:[r,g,b],i}); return list; }, {id, owner}).
   Performance quality: a 1024 shadow map, one sample and four lights. Balanced and High: 2048, four or eight samples, eight lights. */
const L116 = { ok: false, der: false, progs: [], mk0: null, fbo: null, tex: null, rb: null, N: 0, R: 44, D: 110, M: new Float32Array(16),
  ivp: new Float32Array(16), dprog: null, iprog: null, ibuf: null, st: null, pl: new Float32Array(32), pc: new Float32Array(32), ph: new Float32Array(32), skyR: new Float32Array([1, 1, 1]), np: 0,
  lights: [], lightT: 0, active: false, lastOn: -1, frame: 0, cast: { n: 0 }, sky: null, stat: { casters: 0, ms: 0, lights: 0 } };
L116.NL = (S.quality ?? 1) === 0 ? 4 : 8;
function l116Enabled() { return S.shadows !== false && S.light116 !== false && !!IB.ext; }
/* ---------- 1. the shader patcher ---------- */
const L116WET = `/* weather that leaves marks (HH.marks16, 055zzzzzzzzq): what is wet is darker, because light that has gone into the film is thrown back down inside it, and dark things lose more than pale ones; it shines only where the film lies smooth.
   uWx: x how wet the top is, y rain falling now, z how full the puddles are, w snow. uWxD: the way the wind blows (x, z), z height above which snow lies, w time. uWxH: roofs near the eye (centre x, z, radius, top) */
uniform vec4 uWx,uWxD;uniform L116Q vec4 uWxH[4];vec3 L116N=vec3(0.,1.,0.);float L116O=1.,wxK=0.;vec3 wxS=vec3(1.);
L116Q float wxh(L116Q vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wxn(L116Q vec2 p){L116Q vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wxh(i),wxh(i+vec2(1.,0.)),f.x),mix(wxh(i+vec2(0.,1.)),wxh(i+vec2(1.,1.)),f.x),f.y);}
vec3 wet16(vec3 c){L116Q vec3 w=vL116W,e=uL116Cam-w;for(int i=0;i<4;i++){L116Q vec4 H=uWxH[i];if(H.z>.5){L116Q vec2 q=w.xz-H.xy;if(dot(q,q)<H.z*H.z&&w.y<H.w)return c;}}
 float D=length(e),up=clamp(L116N.y,0.,1.),n=wxn(w.xz*1.7+w.y*1.3)*.6+wxn(w.xz*6.1-w.y*4.)*.4,
 /* the side the wind blows on is wet, the other hardly; under a crown the rain comes later and less */
 f=uWx.x*mix(.30+.70*smoothstep(-.1,.75,-dot(L116N.xz,uWxD.xy)),1.,smoothstep(.12,.62,up))*mix(mix(.2,.70,smoothstep(.55,1.,uWx.x)),1.,smoothstep(.36,.74,L116O));
 /* dry places come first where it lies high and grow; a shower begins with single dark drops */
 float a=f*(1.-uWx.y*(1.-smoothstep(.22,.60,f))),k=smoothstep(n*.62,n*.62+.34,a*1.06);
 if(uWx.y>.02&&f>.01&&f<.62&&D<11.){L116Q vec2 g=(up>.5?w.xz:vec2(w.x+w.z,w.y))*19.;L116Q vec2 id=floor(g);vec2 o=fract(g)-.5-(vec2(wxh(id+3.1),wxh(id+7.7))-.5)*.6;float h=wxh(id),r=.13+.20*wxh(id+5.3);k=max(k,step(h,f*2.0)*smoothstep(r,r*.62,length(o)+(n-.5)*.10)*(1.-smoothstep(6.,11.,D)));}
 k*=WXK;vec3 q=c/(max(c.r,max(c.g,c.b))+.001)*.20;c*=mix(vec3(1.),vec3(.57)/(1.-.47*q),k);c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),k*.16);
 /* the film shines at a slant, in points and threads, where it fills the small hollows: never as a sheet, that is a puddle */
 vec3 v=e/max(D,.01);float ce=clamp(abs(dot(L116N,v)),0.,1.),/* rough things never mirror as a pane does, however flat one looks along them */fr=.02+.30*pow(1.-ce,4.),s=k*L116O*(D<14.?mix(smoothstep(.40,.75,wxn((up>.5?w.xz:vec2(w.x+w.z,w.y))*31.)),.4,smoothstep(5.,14.,D)):.4);
 c+=uL116F*wxS*fr*s*.20;if(L116S>.02&&uWx.y<.9)c+=uL116C*L116S*s*(1.-uWx.y)*pow(max(dot(L116N,normalize(v+uL116D)),0.),90.)*.40;/* no sun on it while it rains */
 wxK=k;
 /* snow lies on what looks up, above the line where it is cold enough */
 float sn=max(uWx.w,smoothstep(-1.5,3.5,w.y-uWxD.z+(n-.5)*5.));if(sn>.01){float y=smoothstep(.52,.80,up+(n-.5)*.36)*smoothstep(.02,.45,sn-(1.-n)*.5*(1.-sn));c=mix(c,(uL116F*.62+uL116C*L116S*max(dot(L116N,uL116D),0.)*.62)*wxS*vec3(.95,.97,1.),y);}
 return c;}/* marks16 end */
`;
function l116Header(fol) {
  const N = L116.NL;
  return `
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define L116Q highp
#else
#define L116Q mediump
#endif
uniform float uL116On,uL116Fl;uniform vec3 uL116D,uL116C,uL116F,uL116G,uL116Cam,uL116SD,uL116FS,uL116ST;uniform L116Q mat4 uL116M;uniform sampler2D uL116Sh;uniform vec4 uL116SP;uniform vec4 uL116PL[${N}],uL116PC[${N}],uL116PH[${N}];
uniform float uL116Rf;uniform vec4 uL116Cp;uniform sampler2D uL116X;uniform L116Q vec4 uL116XS;uniform vec4 uL116E;uniform L116Q vec4 uL116PS;
varying L116Q vec3 vL116W;
vec3 L116K,L116A,L116P,L116B,L116Ld;float L116S;vec4 L116R;vec3 L116Sp;
L116Q float l116u(L116Q vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
// Compare packed depths before interpolating. Linear filtering the packed
// RGBA texture itself would mix unrelated depths across silhouettes.
L116Q float l116depth(L116Q vec2 uv){return l116u(texture2D(uL116Sh,uv));}
/* the last row of the island in that table. Under it lie the eight rows of the fires (055zzzzzy): the sea beyond the south edge read those as shade, a dark band with black patches, 8 m wide, the whole length of the island (31 Dec 2026) */
#define L116ZE ${((SZ - .5) / (SZ + 8)).toFixed(6)}
/* the whole island's own shade (055zzzzzy): how high the shadow stands over this place, r from the hills alone, g with houses and trees */
float l116far(L116Q vec3 w,float inner){if(uL116XS.z<1.)return 1.;L116Q vec4 X=texture2D(uL116X,vec2((w.x+.5)*uL116XS.x,min((w.z+.5)*uL116XS.y,L116ZE)));
  return inner>.5?1.-smoothstep(1.4,3.4,X.r*uL116XS.z-w.y):1.-smoothstep(.3,1.7,X.g*uL116XS.z-w.y);}
/* how much sky the hills leave open here, less at the foot of a cliff than above it */
float l116open(L116Q vec3 w){if(uL116XS.z<1.)return 1.;L116Q vec4 X=texture2D(uL116X,vec2((w.x+.5)*uL116XS.x,min((w.z+.5)*uL116XS.y,L116ZE)));return mix(X.b,1.,clamp((w.y-X.a*uL116XS.z-.4)*.13,0.,1.));}
float l116sh(L116Q vec3 w,vec3 n){
  float grazing=1.-abs(clamp(dot(n,uL116D),-1.,1.));
  L116Q vec4 q=uL116M*vec4(w+n*uL116SP.z*(.24+.76*grazing),1.);
  L116Q vec3 p=q.xyz*.5+.5;
  vec2 e=abs(p.xy-.5)*2.;float ed=max(e.x,e.y);
  if(ed>=1.||p.z>=1.||p.z<=0.)return l116far(w,0.);
  L116Q float b=p.z-uL116SP.w*(1.+1.6*grazing);
  L116Q float t=uL116SP.x;
  float s;
  if(uL116SP.y<1.5){
    s=step(b,l116depth(p.xy));
  }else{
    L116Q vec2 f=fract(p.xy/t-.5);
    L116Q vec2 uv=p.xy-f*t;
    L116Q vec4 z=vec4(l116depth(uv),l116depth(uv+vec2(t,0.)),
                       l116depth(uv+vec2(0.,t)),l116depth(uv+vec2(t)));
    vec4 lit=step(vec4(b),z);
    vec2 row=mix(lit.xz,lit.yw,f.x);
    s=mix(row.x,row.y,f.y);
    if(uL116SP.y>5.5){
      // Orthographic depth is linear. Estimate blocker separation from
      // the four inner taps, then widen the outer ring for raised casters.
      float gap=dot(max(vec4(b)-z,vec4(0.)),vec4(.25));
      float pen=smoothstep(.0003,.018,gap);
      L116Q vec2 r=vec2(1.,.42)*t*(1.08+1.25*pen);
      L116Q vec2 v=vec2(-r.y,r.x);
      L116Q vec4 outerZ=vec4(l116depth(p.xy+r),l116depth(p.xy-r),
                            l116depth(p.xy+v),l116depth(p.xy-v));
      float outerLit=dot(step(vec4(b),outerZ),vec4(.25));
      s=mix(s,outerLit,.24+.26*pen);
    }
  }
  return mix(min(s,l116far(w,1.)),l116far(w,0.),smoothstep(.8,1.,ed));
}
/* a round house between a fire and this spot (055zzzzz9): H = centre x, z, wall radius, floor. Inside to out goes by the door (+z) only; outside to outside is cut by the chord through the wall, unless it passes over the roof */
float l116wall(L116Q vec3 w,L116Q vec3 p,L116Q vec4 H){if(H.z<.5)return 1.;L116Q vec2 a=p.xz-H.xy,b=w.xz-H.xy,d=b-a;float ra=length(a),rb=length(b),R=H.z;
 if(ra<R){if(rb<R+.02)return 1.;if(d.y<.02)return 0.;float t=(R-.35-a.y)/d.y;L116Q vec2 q=a+d*t;float h=p.y+(w.y-p.y)*t-H.w;return t>1.?0.:(1.-smoothstep(.5,.86,abs(q.x)))*(1.-smoothstep(1.7,2.15,h));}
 if(rb<R-.55){if(d.y>-.02)return 0.;float t=(R-.35-a.y)/d.y;L116Q vec2 q=a+d*t;return t<0.||t>1.?0.:1.-smoothstep(.5,.86,abs(q.x));}
 float t=clamp(-dot(a,d)/max(dot(d,d),.0001),0.,1.);if(t<.001||t>.999)return 1.;float m=length(a+d*t),h=p.y+(w.y-p.y)*t-H.w;return max(smoothstep(R-1.1,R+.15,m),smoothstep(3.2,5.2,h));}
/* what stands round a fire throws a shadow away from it: one row of the table a light, by angle: how far off it stands, its top and foot as a slope, how solid (055zzzzzy) */
float l116stand(L116Q vec3 w,L116Q vec3 p,float R,float row){L116Q vec2 e=w.xz-p.xz;float rr=length(e),da=e.x/max(abs(e.x)+abs(e.y),1e-3),a=e.y>=0.?.25-.25*da:.75+.25*da;
 float k=(w.y-p.y)/max(rr,.05);
#ifdef L116SOFT
 /* in a room the fire is close, and it is as wide as a hand span and a half: the edge of a shadow on the wall is as wide as the flame looks past whoever stands there (055zzzzzzh) */
 float dk=0.,o=.030*clamp(1.-.95/max(rr,.95),0.,1.);/* the taps start at another place in every pixel, so their steps turn into the grain a camera has in the dark, not into bands */float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;for(int j=0;j<7;j++){float q=(float(j)-3.+jt)/3.;vec4 t=texture2D(uL116X,vec2(fract(a+q*o)*uL116PS.x+uL116PS.y,uL116PS.z+row*uL116PS.w));dk+=max(0.,1.-.5*q*q)*t.a*smoothstep(t.r*R,t.r*R+.35,rr)*(1.-smoothstep(t.g*3.-1.25,t.g*3.-.75,k))*smoothstep(t.b*3.-1.1,t.b*3.-.95,k);}
 return 1.-min(1.,dk/5.42);
#endif
 vec4 t=texture2D(uL116X,vec2(a*uL116PS.x+uL116PS.y,uL116PS.z+row*uL116PS.w));
 return 1.-t.a*smoothstep(t.r*R,t.r*R+.35,rr)*(1.-smoothstep(t.g*3.-1.08,t.g*3.-.92,k))*smoothstep(t.b*3.-1.1,t.b*3.-.95,k);}
/* a fire is a small light: strong beside it and falling away with distance (the curve is 1/r on the screen, which is 1/r squared in light).
   The slope of a surface toward it is a square root for the same reason: ground that a flame only grazes is dim, never black, as in a photograph by a camp fire */
vec3 l116Pz=vec3(0.); /* what the fires give here, kept for l116air: by firelight the eye sees colour, however dark the night round it */
float l116Up=.06; /* how much of a low light a surface takes from the side: grass and rough soil have upright edges that catch it (the ground sets it, 038) */
vec3 l116pts(L116Q vec3 w,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${N};i++){vec4 p=uL116PL[i];if(p.w>0.){L116Q vec3 d=p.xyz-w;float r2=dot(d,d);float R2=p.w*p.w;if(r2<R2){float a=1.-r2/R2;float iq=inversesqrt(r2+.0001);a*=a*3.4*iq/(1.75*iq+1.);float nl=clamp(dot(n,d)*iq*(1.-l116Up)+l116Up,0.,1.);if(nl>0.){a*=sqrt(nl)*l116wall(w,p.xyz,uL116PH[i]);if(i<${N > 4 ? 4 : 2}&&uL116XS.w>float(i)+.5&&a>.01)a*=l116stand(w,p.xyz,p.w,float(i));s+=uL116PC[i].rgb*a;}}}}l116Pz=s;return s;}
/* the ground's own baked shade (which way a block faced, how much sky the cell saw) from before there was a sun: kept in caves and corners, eased outdoors, where the real light does that work */
float l116x(float x){return uL116On>.5?x+(1.-x)*.8*smoothstep(.35,.8,x):x;}
float l116z(float z){return uL116On>.5?mix(z,1.,.6):z;}
vec3 l116eye(vec3 c){return uL116On>.5?1.-pow(max(1.-c,0.),vec3(1.+(uL116E.x-1.)*.45)):c;} /* the sky is near white already: film holds it back */
/* and far land does not go as pale as the sky at the horizon: on a clear day a ridge is bluer and darker than the sky over it, and with the dark sea behind it it stood there like a white
   cut-out (1 Jan 2027). uL116ST is the sky overhead against the sky at the horizon: under a grey lid, in fog and in dust they are one colour, and nothing changes */
float l116Lnd=0.;
vec3 l116fog(vec3 fc){if(uL116On<.5)return fc;vec3 v=normalize(vL116W-uL116Cam);float mu=max(dot(v,uL116SD),0.),hi=smoothstep(-.02,.55,v.y);fc*=mix(vec3(1.),uL116ST,hi)*mix(vec3(1.),uL116ST*.35+.3,l116Lnd*mix(.72,1.,smoothstep(-.05,-.3,v.y))*(1.-hi)*smoothstep(.95,.5,uL116ST.r));/* looked at from above, what stands behind is the sea alone: then it is the sea's colour *//* far things fade into the sky that stands behind them, not into the horizon's colour */return l116eye(fc+uL116FS*(pow(mu,6.)*.42+pow(mu,40.)*.45));}
/* the air between the eye and what it sees (055zzzzzy). Haze takes a little of a thing's own light and gives back the sky's, blue away from the sun and bright toward it; the
   damp round a fire glows (the light a lamp gives along a line of sight has a closed form). uL116E: x how open the eye is, y haze a metre, z how far colour goes at night, w glow */
vec3 l116air(vec3 c,vec3 fc){if(uL116On<.5)return c;L116Q vec3 v=vL116W-uL116Cam;L116Q float D=length(v);v/=max(D,.001);
 if(uL116E.z>0.){float g=dot(c,vec3(.3,.59,.11)),f16=smoothstep(.015,.2,l116Pz.r);c=mix(c,c*vec3(1.2,1.05,.8),uL116E.z*f16);/* the night's blue is not in firelight */c=mix(c,g*vec3(.95,.99,1.08),uL116E.z*(1.-f16)*(1.-smoothstep(.16,.55,max(c.r,max(c.g,c.b))))*mix(.3,1.,smoothstep(-.02,.03,c.b-c.r)));}
 float t=D*uL116E.y;if(t>.012)fc*=mix(.62,1.03,l116far(uL116Cam+v*(D*.5),0.)); /* air that stands in shade sends back less: this is where shafts of light come from */
 c=c*exp(-t*vec3(.75,1.,1.3))+fc*(1.-exp(-t));
 if(uL116E.w>0.)for(int i=0;i<2;i++){vec4 p=uL116PL[i];if(p.w>0.){L116Q vec3 q=p.xyz-uL116Cam;L116Q float b=dot(q,v),h=sqrt(max(dot(q,q)-b*b,0.)+.4),e=max(0.,1.-h/max(p.w*.6,3.));float g=uL116E.w*e*e*(atan((D-b)/h)+atan(b/h))/h;c+=uL116PC[i].rgb*g/(1.+3.2*g);}}
 return c;}
${fol == null ? '' : '#define WXK ' + fol + '\n' + L116WET}`;
}
function l116Patch(vs, fs) {
  if (typeof vs !== 'string' || typeof fs !== 'string') return null;
  if (fs.indexOf('vec3 post(vec3') < 0 || fs.indexOf('nolight116') >= 0 || !/gl_Position\s*=\s*(?:\(?u(?:Garb|Bare)16[^;]*:\s*)?uVP\*/.test(vs)) return null; /* the old body puts away what is not worn with a condition in front (055zzz6zb, 055zzz7d): from the day that came, 24 Dec 2026, everybody on the old body stood in full sun in every shade (found 1 Jan 2027 by a dead man who shone at a cave mouth) */
  const pm = /precision\s+\w+\s+float\s*;/.exec(fs), mm = /void\s+main\s*\(\s*\)\s*\{/.exec(fs); if (!pm || !mm || mm.index < pm.index) return null;
  // Custom effects with their own lighting lack the sky uniform required by the shared pass.
  if (!/uniform\s+(?:(?:lowp|mediump|highp)\s+)?vec3\s+[^;]*\buSkyCol\b/.test(fs.slice(0, mm.index))) return null;
  /* vertex: world position from the clip position (one inverse view-projection per frame), so no world-position name is assumed */
  let v = 'uniform mat4 uL116IVP;uniform float uL116VOn;varying vec3 vL116W;\n' + vs;
  v = v.replace(/clamp\(uSun\.w,0\.,1\.\)/g, 'clamp(uSun.w,0.,1.)*(1.-uL116VOn)');
  const vnrm = v.indexOf('vec3 n=normalize(vec3(c*nq.x+s*nq.z,nq.y,-s*nq.x+c*nq.z));') >= 0;
  if (vnrm) v = 'varying vec3 vN116;\n' + v.replace('vec3 n=normalize(vec3(c*nq.x+s*nq.z,nq.y,-s*nq.x+c*nq.z));', 'vec3 n=normalize(vec3(c*nq.x+s*nq.z,nq.y,-s*nq.x+c*nq.z));vN116=n;');
  const e = v.lastIndexOf('}'); if (e < 0) return null;
  v = v.slice(0, e) + '{vec4 h116=uL116IVP*gl_Position;vL116W=h116.xyz/h116.w;}' + v.slice(e);
  /* fragment */
  const smooth = /varying\s+vec3[^;]*\bvN\b/.test(fs), ownKey = fs.indexOf('uShade') >= 0, terrain = fs.indexOf('uCut') >= 0 && fs.indexOf('vUV') >= 0;
  const grass = /attribute\s+float\s+aW/.test(vs), ibFol = fs.indexOf('uFoliage64') >= 0, inst = /attribute\s+vec4\s+iA/.test(vs);
  const loff = grass ? '.095' : inst ? '.15' : terrain ? '.014' : '.035';
  /* what takes water: earth, stone, wood and thatch all of it, leaves little (it runs off them); people, their clothes and animals have a wetness of their own */
  const wxk = ownKey || /lsOut\(|uWetH|uBrdT|uCloth/.test(fs) ? '' : grass || /uLeaf16|uForm16/.test(fs) ? '.42' : '1.';
  let head = fs.slice(0, mm.index), body = fs.slice(mm.index + mm[0].length);
  head = head.replace('return mix(c,fc,f*f*(3.-2.*f));', 'l116Lnd=1.;fc=l116fog(fc);l116Lnd=0.;if(dist>.01)c=l116air(c,fc);return mix(c,fc,f*f*(3.-2.*f));');
  head = head.replace('{c*=1.-uShd;', '{c*=1.-uShd;if(uL116On>.5)c*=uL116E.x;' + (wxk ? 'if(uL116On>.5&&vL116W.y>' + (SEA + .15).toFixed(2) + '&&uWx.x+uWx.w+step(uWxD.z,vL116W.y+2.)*step(1.,uWxD.z)>.004)c=wet16(c);' : '')); /* the eye opens in deep shade and closes in full sun (055zzzzzy) */
  body = body.replace(/\buSkyCol\b/g, 'L116K').replace(/vec3\(\.80,\.88,1\.\)\*uAmb/g, '(L116A*uAmb+L116P)').replace(/vec3\(1\.,\.74,\.44\)\*/g, 'L116B*')
    .replace(/uShOn>0\./g, 'uShOn*(1.-uL116On)>0.').replace(/uShK>0\./g, 'uShK*(1.-uL116On)>0.').replace(/normalize\(vec3\(\.4,\.8,-\.45\)\)/g, 'L116Ld');
  // Local light adds to daylight on terrain and walls even when the sky
  // is brighter. Leave the fallback and the shadowed ambient floor intact.
  if (terrain) body = body.replace('(vL.x*uSkyLevel)', '(l116x(vL.x)*uSkyLevel)').replace('*(uCut<.01&&vUV.x>-.5?min(vL.z,1.):vL.z>1.5?vL.z-2.:vL.z)', '*l116z(uCut<.01&&vUV.x>-.5?min(vL.z,1.):vL.z>1.5?vL.z-2.:vL.z)').replace('(L116A*uAmb+L116P)', '(L116A*uAmb)')
    .replace('max(sky,amb)+bl', 'max(sky,amb)+bl+L116P');
  let water = '';
  if (terrain && body.indexOf('vec3 Hh=normalize(Vv+L116Ld);') >= 0) {
    water = 'uniform float uL116RfOn;uniform sampler2D uL116RfT;uniform vec2 uL116RfPx;';
    body = body.replace('vec3 Hh=normalize(Vv+L116Ld);', 'if(uL116On>.5){float dp116=1.-HN16(vL116W.xz).a;t.rgb=mix(t.rgb,t.rgb*vec3(.42,.6,.72),dp116*.75);}if(uL116RfOn>.5){vec2 ru=gl_FragCoord.xy*uL116RfPx;ru.y=1.-ru.y;ru+=nw.xz*vec2(.9,1.3)*.05*(1.-clamp(vD/70.,0.,.75));vec3 rc=texture2D(uL116RfT,clamp(ru,.002,.998)).rgb;float fr=.2+.8*pow(1.-max(Vv.y,0.),4.);float pl=1.-smoothstep(.35,1.4,abs(vP.y+uL116Cp.w));L116R=vec4(rc,fr*.92*pl);}vec3 Hh=normalize(Vv+L116Ld);');
    body = body.replace('pow(max(dot(nw,Hh),0.),110.)*.55*uSkyLevel;', 'pow(max(dot(nw,Hh),0.),110.)*.55*uSkyLevel*(uL116On>.5?(.15+.85*L116S)*1.6:1.);if(uL116On>.5)L116Sp=uL116C*(pow(max(dot(nw,Hh),0.),700.)*4.+pow(max(dot(nw,Hh),0.),60.)*.25)*L116S;');
    body = body.replace('vec3 c=post(t.rgb*lit,vD);gl_FragColor=vec4(c,t.a*uAlpha);', 'vec3 c=post(t.rgb*lit,vD);float rf116=L116R.a*(1.-smoothstep(uFogNear,uFogFar,vD));c=mix(c,L116R.rgb,rf116)+L116Sp*(1.-smoothstep(uFogNear,uFogFar,vD));gl_FragColor=vec4(c,mix(t.a*uAlpha,1.,max(rf116*.7,min(1.,dot(L116Sp,vec3(.4))))));');
  }
  if (ownKey) body = body.replace(/uShade\*uSunUp/g, 'uShade*uSunUp*L116S');
  const nrm = grass ? 'vec3(0.,1.,0.)' : vnrm ? 'normalize(vN116)' : smooth ? 'normalize(vN)' : L116.der ? 'normalize(cross(dFdx(vL116W),dFdy(vL116W)))' : 'vec3(0.,1.,0.)';
  const isl = inst && /varying\s+vec3\s+vC;/.test(fs) && fs.indexOf('vSun') >= 0, green = '(smoothstep(.005,.06,vC.g-max(vC.r,vC.b)))';
  const wrap = grass ? '.6' : terrain ? '.12' : isl ? '(.4*' + green + ')' : ibFol ? '(uFoliage64>.5?.45:0.)' : '0.';
  const trans = grass ? '.5' : isl ? '(.55*' + green + ')' : ibFol ? '(uFoliage64>.5?.55:0.)' : '0.';
  let key;
  if (ownKey) key = 'float kI116=clamp(dot(uL116C,vec3(.45)),0.,1.);L116K=uSkyCol*mix(vec3(1.),mix(hem116*1.25,vec3(1.),sh116),kI116);';
  else key = `float w116=${wrap};float d116=clamp((dot(n116,uL116D)+w116)/(1.+w116),0.,1.);vec3 vd116=normalize(vL116W-uL116Cam);float tr116=${trans}*pow(max(dot(vd116,uL116D),0.),4.);`
    + 'L116K=uSkyCol*(hem116+uL116C*(d116*sh116+tr116*(.35+.65*sh116)));';
  const hnU = (terrain || grass) ? 'uniform sampler2D uL116Hn;uniform float uL116HW;\n#define HN16(q) texture2D(uL116Hn,vec2(min(((q).x+.5)*uL116HW,.9984)*.5,((q).y+.5)*uL116HW))\n' : '';
  const hnUse = (terrain || grass) ? `{vec4 hn116=HN16(vL116W.xz);vec2 q116=hn116.rg*2.-1.;vec3 g116=vec3(q116.x,sqrt(max(0.,1.-dot(q116,q116))),q116.y);` + (grass ? 'n116=g116;}' : 'if(n116.y>.3&&abs(vL116W.y-hn116.b*' + SY.toFixed(1) + ')<.45)n116=g116;}') : '';
  const pro = 'if(uL116Rf>.5&&dot(uL116Cp.xyz,vL116W)+uL116Cp.w<0.)discard;L116R=vec4(0.);L116Sp=vec3(0.);' + 'L116Ld=normalize(vec3(.4,.8,-.45));L116K=uSkyCol;L116A=vec3(.80,.88,1.);L116P=vec3(0.);L116B=vec3(1.,.74,.44);L116S=1.;'
    + `if(uL116On>.5){vec3 n116=${nrm};vec3 V116=uL116Cam-vL116W;if(dot(n116,V116)<0.)n116=-n116;` + hnUse
    + 'L116Ld=uL116D;float sh116=l116sh(vL116W+uL116D*' + loff + ',n116);L116S=sh116;float up116=clamp(n116.y*.5+.5,0.,1.);vec3 hem116=mix(uL116G,uL116F,up116);{float o16=l116open(vL116W);hem116*=o16;' + (wxk ? 'L116O=o16;' : '') + '}hem116*=mix(vec3(1.),vec3(1.34,1.37,1.42),up116*(1.-sh116)*clamp(uL116C.r,0.,1.));' + key
    + 'L116A=mix(vec3(.64,.62,.58),vec3(.82,.9,1.06),up116)*(.72+.28*sh116);L116P=l116pts(vL116W,n116);L116B=vec3(1.,.62,.32)*.3*uL116Fl;' + (wxk ? 'L116N=n116;wxS=uSkyCol;' : '') + '}';
  let f = head + mm[0] + pro + body;
  f = f.slice(0, pm.index + pm[0].length) + l116Header(wxk || null) + (vnrm ? 'varying vec3 vN116;' : '') + hnU + water + f.slice(pm.index + pm[0].length);
  if (L116.der) f = '#extension GL_OES_standard_derivatives : enable\n' + f;
  return { vs: v, fs: f };
}
function l116Link(vs, fs) {
  const P = l116Patch(vs, fs); if (!P) return null;
  try { const pr = L116.mk0(P.vs, P.fs); pr.l116 = true; L116.progs.push(pr); return pr; } catch (err) { try { console.warn('light116: shader left unlit', String(err && err.message || err).slice(0, 300)); } catch (_) {} return null; }
}
/* re-link a program that was built before this block, in place, keeping every uniform value it already had */
function l116Relink(pr) {
  if (!pr || !pr.p || pr.l116) return false;
  const sh = gl.getAttachedShaders(pr.p); if (!sh || sh.length < 2) return false; let vs = null, fs = null;
  for (const s of sh) { const t = gl.getShaderParameter(s, gl.SHADER_TYPE), src = gl.getShaderSource(s); if (t === gl.VERTEX_SHADER) vs = src; else fs = src; }
  const np = l116Link(vs, fs); if (!np) return false;
  const old = pr.p, n = gl.getProgramParameter(old, gl.ACTIVE_UNIFORMS), keep = [];
  gl.useProgram(old); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(old, i); if (a.size > 1) continue; const loc = gl.getUniformLocation(old, a.name); if (loc) keep.push([a, gl.getUniform(old, loc)]); }
  gl.useProgram(np.p);
  for (const [a, val] of keep) { const loc = np.u[a.name]; if (!loc || val == null) continue; const T = a.type;
    try { if (T === gl.FLOAT) gl.uniform1f(loc, val); else if (T === gl.FLOAT_VEC2) gl.uniform2fv(loc, val); else if (T === gl.FLOAT_VEC3) gl.uniform3fv(loc, val); else if (T === gl.FLOAT_VEC4) gl.uniform4fv(loc, val);
      else if (T === gl.INT || T === gl.SAMPLER_2D || T === gl.BOOL) gl.uniform1i(loc, +val); else if (T === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, val); else if (T === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, val); } catch (_) {} }
  for (const k of Object.keys(pr)) { if (k === 'p' || k === 'u' || k === 'a') continue; if (typeof WebGLUniformLocation !== 'undefined' && pr[k] instanceof WebGLUniformLocation) pr[k] = gl.getUniformLocation(np.p, k); }
  const i = L116.progs.indexOf(np); if (i >= 0) L116.progs[i] = pr;
  pr.p = np.p; pr.u = np.u; pr.a = np.a; pr.l116 = true; gl.deleteProgram(old); return true;
}
/* ---------- 2. light of the hour ---------- */
const l116Mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function l116State() {
  const ang = phaseOf(tod) * 6.28318, s = Math.sin(ang), c = Math.cos(ang);
  const wet = Math.min(1, Math.max(WX.r || 0, (WX.s || 0) * .8, (WX.fog || 0) * .55)), K = (typeof LOOK831 !== 'undefined' && LOOK831.k) || 0;
  const sunUp = smooth(-.035, .1, s), night = smooth(.0, -.16, s), gold = smooth(.42, .05, s) * smooth(-.05, .03, s);
  const sunV = (() => { const y = Math.max(.1, s), l = Math.hypot(c, y, .3); return [c / l, y / l, .3 / l]; })();
  const moonV = (() => { const x = -c * .7, y = .62, z = -.36, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; })();
  const sunC = l116Mix([1, .5, .2], [1, .94, .84], smooth(.02, .5, s));
  /* the moon has phases: a 30-day month that starts waxing gibbous on day 1 so the first nights are moonlit; its light follows how much of it is lit */
  const mph = ((((typeof dayCount === 'number' ? dayCount : 1) + 10 + (tod || 0)) % 30) + 30) % 30 / 30, mill = .5 - .5 * Math.cos(mph * 6.2832); L116.mph = mph;
  const dayI = sunUp * (1 - wet * .82) * 1.0, moonI = night * (1 - wet * .85) * .62 * (1 - K * .35) * (.35 + .65 * mill);
  const useSun = s > -.02 || dayI > .002, D = useSun ? sunV : moonV;
  const C = useSun ? sunC.map(v => v * dayI) : [.60 * moonI, .69 * moonI, .92 * moonI]; /* the moon is sunlight off grey rock: hardly blue (25 Dec; it was .5 .62 1) */
  /* sky fill (from above) and bounce (from below): cool fill, warm ground; overcast days fill more because the sun is gone */
  const tw = smooth(.08, -.02, s) * smooth(-.3, -.06, s);
  let F = l116Mix([.5, .58, .76], [.56, .6, .68], wet), G = l116Mix([.5, .45, .33], [.42, .41, .38], wet);
  F = F.map(v => v * (1 + wet * .4)); F = l116Mix(F, [.62, .56, .74], gold * .55); G = l116Mix(G, [.52, .36, .22], gold * .55);
  F = l116Mix(F, [.5, .53, .69], tw); /* was violet (.48 .5 .78), which turned grey bark purple (24 Dec) */ G = l116Mix(G, [.3, .27, .32], tw);
  F = l116Mix(F, [.45, .51, .66], night); G = l116Mix(G, [.21, .21, .24], night);
  { const b = Math.max(0, s) * dayI * .17; G = [G[0] + sunC[0] * b, G[1] + sunC[1] * b * .9, G[2] + sunC[2] * b * .72]; } /* sunlit ground lights what leans over it: undersides, chins, the shaded side of a wall (25 Dec) */
  const glowI = smooth(-.2, .02, s) * (1 - wet * .75), glowC = l116Mix([1, .42, .16], [1, .9, .72], smooth(.05, .5, s)).map(v => v * glowI * (.55 + .7 * gold));
  const fogS = glowC.map(v => v * (.38 + gold * .45));
  const sunT = (() => { const l = Math.hypot(c, s, .3); return [c / l, s / l, .3 / l]; })();
  return { s, D, C, F, G, sunV, sunT, moonV, glowC, fogS, moonI: night * (1 - wet * .9), useSun, gold, tw, wet, mph, mill };
}
/* ---------- 3. the shadow map ---------- */
function l116Init() {
  if (L116.ok) return true; if (!IB.ext) return false;
  const q = window.EsmaruPerf131?.enabled() ? 0 : S.quality ?? 1; L116.N = q === 0 ? 1024 : 2048; L116.R = q === 0 ? 34 : 44;
  L116.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, L116.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, L116.N, L116.N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindTexture(gl.TEXTURE_2D, null);
  L116.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, L116.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, L116.N, L116.N);
  L116.fbo = gl.createFramebuffer(); const was = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, L116.fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, L116.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, L116.rb);
  const okF = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, was); if (!okF) { L116.fail = 'fbo'; return false; }
  const PK = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
void main(){vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
  L116.PK = PK; L116.dprog = L116.mk0('attribute vec3 aPos;uniform mat4 uL;void main(){gl_Position=uL*vec4(aPos,1.);}', PK);
  L116.iprog = L116.mk0('attribute vec3 aPos;attribute vec4 iA;attribute vec3 iB;uniform mat4 uL;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 q=aPos*iB;gl_Position=uL*vec4(vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+iA.xyz,1.);}', PK);
  L116.ibuf = gl.createBuffer(); L116.ok = true; return true;
}
function l116Matrix(cx, cy, cz, L) {
  const R = L116.R, D = L116.D, f = [-L[0], -L[1], -L[2]];
  let up = Math.abs(f[1]) > .97 ? [1, 0, 0] : [0, 1, 0];
  let r = [up[1] * f[2] - up[2] * f[1], up[2] * f[0] - up[0] * f[2], up[0] * f[1] - up[1] * f[0]]; const rl = Math.hypot(...r); r = r.map(v => v / rl);
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const tx = 2 * R / L116.N; let sx = cx * r[0] + cy * r[1] + cz * r[2], sy = cx * u[0] + cy * u[1] + cz * u[2]; sx = Math.round(sx / tx) * tx; sy = Math.round(sy / tx) * tx;
  const ex = cx + L[0] * D, ey = cy + L[1] * D, ez = cz + L[2] * D, ef = ex * f[0] + ey * f[1] + ez * f[2], M = L116.M;
  M[0] = r[0] / R; M[4] = r[1] / R; M[8] = r[2] / R; M[12] = -sx / R;
  M[1] = u[0] / R; M[5] = u[1] / R; M[9] = u[2] / R; M[13] = -sy / R;
  M[2] = f[0] / D; M[6] = f[1] / D; M[10] = f[2] / D; M[14] = -ef / D - 1;
  M[3] = 0; M[7] = 0; M[11] = 0; M[15] = 1; return M;
}
/* casters: instance lists by mesh (x, y, z, yaw, sx, sy, sz) */
const L116C = { g: new Map() };
function l116Add(mesh, x, y, z, yaw, sx, sy, sz) { let g = L116C.g.get(mesh); if (!g) { g = { n: 0, d: new Float32Array(7 * 256) }; L116C.g.set(mesh, g); }
  if ((g.n + 1) * 7 > g.d.length) { const d = new Float32Array(g.d.length * 2); d.set(g.d); g.d = d; } const d = g.d, o = g.n * 7; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = yaw; d[o + 4] = sx; d[o + 5] = sy; d[o + 6] = sz; g.n++; }
function l116Mesh(name) {
  try { if (typeof IB82 !== 'undefined' && IB82.M[name]) { const m = ib82Mesh(name); return { buf: m.buf, n: m.n, st: 36 }; } } catch (_) {}
  const f = IB.meshes[name === 'cube' ? 'box' : name]; if (!f) return null; const m = f(); return m && m.buf ? { buf: m.buf, n: m.n, st: 24 } : null;
}
function l116Still(e) { return !(e.dead || e._dyT !== undefined || e._rag116 || e._swept116 || e.hold63 || e.carried63 || e.hidden || e.ko72 && !e.ko72.done); }
function l116Person(x, y, z, yaw, k) {
  l116Add('ell81', x, y + 1.06 * k, z, yaw, .25 * k, .5 * k, .16 * k); l116Add('ell81', x, y + .46 * k, z, yaw, .19 * k, .46 * k, .13 * k);
  l116Add('ell81', x, y + 1.62 * k, z, yaw, .11 * k, .13 * k, .11 * k); l116Add('ell81', x, y + 1.32 * k, z, yaw, .3 * k, .12 * k, .13 * k);
}
function l116Casters(cx, cz) {
  for (const g of L116C.g.values()) g.n = 0; const R = L116.R + 10, R2 = R * R; let n = 0;
  const season = typeof treeSeason === 'function' ? treeSeason() : 0;
  if (typeof treeCanopies !== 'undefined') for (const tr of treeCanopies) {
    const dx = tr.x - cx, dz = tr.z - cz; if (dx * dx + dz * dz > R2 || tr.felled) continue; const tall = treeTall(tr); if (!tall) continue;
    let sp = 'oak'; try { sp = spOf(tr); } catch (_) {}
    if (tall < tr.h) { const T = TSP[sp] || TSP.oak; l116Add('trunk', tr.x, tr.y, tr.z, 0, T.tw, tall, T.tw); n++; continue; }
    const key = season + ':' + tr.h + ':' + sp; let P = tr._mc && tr._mc.k === key ? tr._mc.P : null;
    if (!P) { if (!tr._l116 || tr._l116.k !== key) { try { tr._l116 = { k: key, P: treeModel(sp, tr.h, tr.seed || 0, season) }; } catch (_) { tr._l116 = { k: key, P: [] }; } } P = tr._l116.P; }
    for (const q of P) { let m = q[0]; const x = tr.x + q[1], y = tr.y + q[2], z = tr.z + q[3];
      let yaw = 0; try { const M = typeof IB82 !== 'undefined' && IB82.M[m]; if (M && M.yaw) yaw = hash81(Math.floor(x * 4), Math.floor(z * 4), 77) * 6.2832; } catch (_) {}
      l116Add(m, x, y, z, yaw, q[4], q[5], q[6]); n++; }
  }
  for (const p of props) { const dx = p.cx - cx, dz = p.cz - cz; if (dx * dx + dz * dz > R2 || !p.t || !p.t.parts) continue; const a = (p.rot || 0) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); if (HH.made16 && HH.made16.on && HH.made16.cast(p, p.visualYaw1 ?? a)) { n++; continue; }
    for (const q of p.t.parts) { if (q[7]) continue; const lx = q[0], lz = q[2]; l116Add('box', p.cx + c * lx + s * lz, p.y + q[1], p.cz - s * lx + c * lz, a, q[3], q[4], q[5]); n++; } }
  const RP = 40 * 40;
  for (const e of ents) { const dx = e.x - cx, dz = e.z - cz; if (dx * dx + dz * dz > RP || !l116Still(e)) continue;
    if (e.type === 'villager' || e.type === 'reeve' || e.type === 'husk' || e.v) { const k = e.v && (e.v.age ?? 30) < 13 ? .62 + Math.max(0, (e.v.age || 0)) * .028 : 1; l116Person(e.x, e.y, e.z, e.yaw || 0, k); n += 4; }
    else { const F = typeof FAUNA72 !== 'undefined' && FAUNA72[e.type]; const w = F && F.w || .35, h = F && F.h || .4; l116Add('ell81', e.x, e.y + h * .62, e.z, e.yaw || 0, w * .5, h * .42, w * 1.1); n++; } }
  /* horses cast their own shadow, as they stand in the picture: HORSE16 on light116:shadow */
  if (!bmOn && !P.dead && !(typeof KC !== 'undefined' && KC.on) && !(P.flying && !P.riding) && !(HH.bodyShadow16 && HH.bodyShadow16.own())) { if (P.riding && myHorse) l116Person(myHorse.x, myHorse.y + .95, myHorse.z, P.yaw, 1); else l116Person(P.x, P.y, P.z, P.yaw, 1); n += 4; }
  L116.stat.casters = n;
}
function l116ShadowPass(st) {
  const t0 = performance.now(), fw = [-Math.sin(P.yaw || 0), -Math.cos(P.yaw || 0)];
  const cx = (camEx || P.x) + fw[0] * L116.R * .42, cz = (camEz || P.z) + fw[1] * L116.R * .42, cy = typeof groundY === 'function' ? groundY(clamp(Math.floor(cx), 0, SX - 1), clamp(Math.floor(cz), 0, SZ - 1)) + 2 : 30;
  let C3 = [cx, cy, cz]; try { C3 = HH.filter('light116:center', C3) || C3; } catch (_) {}
  const M = l116Matrix(C3[0], C3[1], C3[2], st.D);
  const was = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT);
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, L116.fbo); gl.viewport(0, 0, L116.N, L116.N); gl.clearColor(1, 1, 1, 1); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.1, 2.0);
  /* terrain, houses, walls and cliffs: the chunk meshes */
  const dp = L116.dprog; gl.useProgram(dp.p); enableAttrs(dp.a.aPos); gl.uniformMatrix4fv(dp.u.uL, false, M);
  const RR = (L116.R + 22) * (L116.R + 22);
  for (const c of chunks) { if (!c.built || !c.op) continue; const x0 = c.cx * CH + CH / 2 - cx, z0 = c.cz * CH + CH / 2 - cz; if (x0 * x0 + z0 * z0 > RR) continue;
    const m = c.op; gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.vertexAttribPointer(dp.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.n, m.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); }
  /* trees, props, people and animals: instanced */
  l116Casters(cx, cz);
  const ip = L116.iprog, A = ip.a, ext = IB.ext; gl.useProgram(ip.p); enableAttrs(A.aPos, A.iA, A.iB); gl.uniformMatrix4fv(ip.u.uL, false, M);
  ext.vertexAttribDivisorANGLE(A.iA, 1); ext.vertexAttribDivisorANGLE(A.iB, 1);
  for (const [name, g] of L116C.g) { if (!g.n) continue; const me = l116Mesh(name); if (!me) continue;
    gl.bindBuffer(gl.ARRAY_BUFFER, me.buf); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, me.st, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, L116.ibuf); gl.bufferData(gl.ARRAY_BUFFER, g.d.subarray(0, g.n * 7), gl.STREAM_DRAW);
    gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(A.iB, 3, gl.FLOAT, false, 28, 16); ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, me.n, g.n); }
  ext.vertexAttribDivisorANGLE(A.iA, 0); ext.vertexAttribDivisorANGLE(A.iB, 0);
  /* other blocks' casters (the CINEMA v117 ship, sets and props) draw into the same depth map here */
  try { HH.run('light116:shadow', M, L116.PK); } catch (_) {}
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, was); gl.viewport(vp[0], vp[1], vp[2], vp[3]);
  L116.stat.ms = performance.now() - t0;
}
/* deep water (a bed 3 or more below the sea surface): Claude B's deep river stretches, and the deep sea, read darker from the bank */
function l116DeepAt(x, z) { try { return world[IDX(x, SEA, z)] === WATER && groundY(x, z) <= SEA - 3; } catch (_) { return false; } }
/* the ground's own smooth normal, from the walkable terrain surface (so slopes shade softly instead of in triangles) */
/* the shore's half of the picture, from the heights that were just worked out. The picture has to be the bound one (also called by 055zzzzzzza, which makes the heights in strips) */
function l116Shore(H) { const N = SX, R = HH.shore16; if (!R) return; try { if (R.lay(H, N, N + 1) || !L116.hnShore) { const d = R.data(); if (d) { gl.texSubImage2D(gl.TEXTURE_2D, 0, N, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, d); L116.hnShore = true; } } } catch (e) { R.err = 'map ' + (e && e.message); } }
function l116HeightTex() {
  const now = performance.now() / 1000; /* keyed on the road grade too (each rfBuild makes a new RF.y, as 001 WALK111 checks): a new road reshapes the ground without a block change (fix, 16 Dec) */ const rfy = typeof RF !== 'undefined' ? RF.y : null; if (L116.hnTex && ((L116.hnV === worldVer && L116.hnRF === rfy) || now - L116.hnT < 2.5)) return; L116.hnV = worldVer; L116.hnRF = rfy; L116.hnT = now;
  const N = SX, H = new Float32Array((N + 1) * (N + 1)), D = new Uint8Array(N * N * 4);
  for (let z = 0; z <= N; z++) for (let x = 0; x <= N; x++) { let h = null; try { h = terrainPoint111(Math.min(x, N - .001), Math.min(z, N - .001)); } catch (_) {} if (h == null) h = groundY(clamp(x, 0, N - 1), clamp(z, 0, N - 1)) + 1;
    /* under a road the mesh is graded flat (009 RF): take that surface, or the old voxel steps beneath it shade the road bed in stripes (fix, 16 Dec) */
    if (typeof RF !== 'undefined' && RF.w && RF.w[x + z * RFW] > 0) h = naturalCornerY(x, z, h);
    H[x + z * (N + 1)] = h; }
  const hAt = (x, z) => H[clamp(x, 0, N) + clamp(z, 0, N) * (N + 1)];
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const dx = (hAt(x - 1, z) - hAt(x + 1, z)) * .5, dz = (hAt(x, z - 1) - hAt(x, z + 1)) * .5, l = Math.hypot(dx, 1, dz), o = (x + z * N) * 4;
    D[o] = Math.round((dx / l * .5 + .5) * 255); D[o + 1] = Math.round((dz / l * .5 + .5) * 255); /* height over the whole world height SY (it was /48, from before the island grew to 80 m: ground above 48 m lost its smooth normals) */ D[o + 2] = Math.round(clamp(hAt(x, z) / SY, 0, 1) * 255); D[o + 3] = l116DeepAt(x, z) ? 0 : HH.light16 ? HH.light16.open(x, z) : 255; /* on land: how much open sky, 055zzzzz9 */ }
  if (!L116.hnTex) L116.hnTex = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, L116.hnTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  /* the picture is twice as wide as the island: on the left what is worked out here (HN16 reads it), on the right the shore, in steps of 2 cm (055zzzzz2b, SHO16). Every one of our sixteen places for pictures is taken, so the two share one */
  if (L116.hnN !== N) { L116.hnN = N; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N * 2, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); L116.hnShore = false; } gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, N, N, gl.RGBA, gl.UNSIGNED_BYTE, D);
  l116Shore(H);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.activeTexture(gl.TEXTURE0);
}
/* ---------- 4. fire, torches and lit doors ---------- */
function l116Lights(st) {
  const now = performance.now() / 1000, out = [];
  if (now - L116.lightT > .4 || !L116.srcs) { L116.lightT = now; const src = [];
    try { for (const F of vx84FireSources()) { const x = Math.floor(F.x), z = Math.floor(F.z); let roof = false; try { roof = topAny[clamp(x, 0, SX - 1) + clamp(z, 0, SZ - 1) * SX] > F.y + 1.5; } catch (_) {}
        if (roof) continue; const big = F.kind === 'big', torch = F.kind === 'torch'; src.push({ x: F.x, y: F.y + (torch ? .25 : .55), z: F.z, r: big ? 18 : torch ? 7.5 : Math.min(12, 7 + F.s * 5), c: [1, .38, .11], i: big ? 2.6 : torch ? 1.1 : 1.25 + F.s * .8, ph: (F.x * 1.7 + F.z * 2.3) % 6.28 }); } } catch (_) {}
    try { if (typeof homeLights831 === 'function') for (const L of homeLights831()) { if (!L.lit || !L.door) continue; const d = L.door; src.push({ x: d.cx ?? d.x + .5, y: d.y + 1.1, z: d.cz ?? d.z + .5, r: 4.8, c: [1, .55, .24], i: .6 * L.lit, ph: d.x * 3.1 }); } } catch (_) {}
    L116.srcs = HH.light16 ? HH.light16.sources(src) : src; }
  for (const s of L116.srcs) out.push(s);
  try { const h = typeof held === 'function' ? held() : null; if (h && /torch|lantern/.test(h.id || '') && !bmOn && !(typeof TORCH16 !== 'undefined' && TORCH16.dark())) out.push({ x: P.x - Math.sin(P.yaw) * .4, y: P.y + 1.45, z: P.z - Math.cos(P.yaw) * .4, r: 7.5, c: [1, .55, .24], i: 1.25, ph: 1.3 }); } catch (_) {}
  let list = out; try { list = HH.filter('light116:lights', out) || out; } catch (_) {}
  const nightK = 1 - smooth(.1, .45, st.s) * .75;
  for (const L of list) L.d2 = (L.x - camEx) ** 2 + (L.z - camEz) ** 2; list.sort((a, b) => a.d2 - b.d2);
  const N = L116.NL, PL = L116.pl, PC = L116.pc; let n = 0;
  for (const L of list) { if (n >= N) break; if (L.d2 > 60 * 60) break; if (!(L.d2 >= 0) || L.c && !(L.c[0] + L.c[1] + L.c[2] >= 0)) continue;   /* one that is not a number turns all it reaches black */ const ph = L.ph || 0, fl = .8 + .13 * Math.sin(now * 9.3 + ph) * Math.sin(now * 5.1 + ph * 2) + .07 * Math.sin(now * 23 + ph * 3) + .05 * Math.sin(now * 2.1 + ph);
    const k = (L.i || 1) * fl * nightK, o = n * 4; PL[o] = L.x; PL[o + 1] = L.y; PL[o + 2] = L.z; PL[o + 3] = L.r || 5; const c = L.c || [1, .55, .22]; PC[o] = c[0] * k; PC[o + 1] = c[1] * k; PC[o + 2] = c[2] * k; PC[o + 3] = 1; n++; }
  for (let i = n; i < N; i++) PL[i * 4 + 3] = 0; if (HH.light16) HH.light16.walls(PL, L116.ph, n); L116.np = n; L116.stat.lights = n;
  L116.flick = .92 + .05 * Math.sin(now * 7.1) * Math.sin(now * 3.3) + .03 * Math.sin(now * 17.3);
}
/* ---------- 5. per frame: before the world is drawn, and the moment the camera is known ---------- */
function l116Inv(m, o) {
  const a = m, b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6],
    b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
  let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return false; d = 1 / d;
  o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
  o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
  o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
  o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return true;
}
function l116SetOff() { for (const pr of L116.progs) { gl.useProgram(pr.p); if (pr.u.uL116On) gl.uniform1f(pr.u.uL116On, 0); if (pr.u.uL116Rf) gl.uniform1f(pr.u.uL116Rf, 0); if (pr.u.uL116RfOn) gl.uniform1f(pr.u.uL116RfOn, 0); if (pr.u.uL116VOn) gl.uniform1f(pr.u.uL116VOn, 0); } if (L116.sky && L116.sky.u.uL116On) { gl.useProgram(L116.sky.p); gl.uniform1f(L116.sky.u.uL116On, 0); } }
function l116Before() {
  if (L116.refl) { L116.active = !!L116.st; return; }
  L116.active = false;
  const on = l116Enabled() && running !== false && !IN.on && !CAS.on && !bmOn && !(typeof ARCH62 !== 'undefined' && ARCH62.on);
  if (!on) { if (L116.lastOn !== 0) { try { l116SetOff(); } catch (_) {} L116.lastOn = 0; } return; }
  if (!l116Init()) return;
  const st = L116.st = l116State();
  try { l116ShadowPass(st); } catch (err) { L116.fail = String(err && err.message || err); try { logErr && logErr('light116 ' + L116.fail, 'light116'); } catch (_) {} return; }
  try { l116Lights(st); } catch (_) { L116.np = 0; }
  try { l116HeightTex(); } catch (err) { L116.fail = 'height ' + (err && err.message); }
  if (L116.sky) { const pr = L116.sky; gl.useProgram(pr.p); gl.uniform1f(pr.u.uL116On, 1); gl.uniform3fv(pr.u.uL116SD, st.sunT); gl.uniform3fv(pr.u.uL116SC, st.glowC);
    gl.uniform3fv(pr.u.uL116MD, st.moonV); gl.uniform1f(pr.u.uL116MI, st.moonI); if (pr.u.uL116MP) gl.uniform1f(pr.u.uL116MP, st.mph); if (pr.u.uL116T) gl.uniform1f(pr.u.uL116T, (performance.now() / 1000) % 600); if (pr.u.uL116W) gl.uniform1f(pr.u.uL116W, st.wet); if (pr.u.uCl) gl.uniform2f(pr.u.uCl, L116.cloud || 0, (performance.now() / 1000 * .0045) % 600); if (typeof TLIGHT16 !== 'undefined') TLIGHT16.sky(pr.u); }
  L116.active = true; L116.lastOn = 1;
  L116.rfOk = false; try { l116Reflect(); } catch (err) { L116.refl = false; L116.fail = 'reflect ' + (err && err.message); }
}
/* ---------- 5b. water that mirrors the world: the sky, the hills, the houses, the trees, you and everyone near it ---------- */
function l116WaterNear() {
  if (P.headWater) return false; const cx = camEx, cz = camEz, R2 = 70 * 70;
  for (const c of chunks) { if (!c.built || !c.wt || !c.wt.n) continue; const x0 = c.cx * CH, z0 = c.cz * CH, dx = x0 + CH / 2 - cx, dz = z0 + CH / 2 - cz; if (dx * dx + dz * dz > R2) continue; if (frusBox(x0, SEA - 1, z0, x0 + CH, SEA + 2, z0 + CH)) return true; }
  return false;
}
function l116Reflect() {
  const q = S.quality ?? 1; if (q === 0 || S.reflect116 === false || !L116.ok) return;
  L116.frame++; if (q === 1 && (L116.frame & 1) && L116.rfTex && L116.rfLast > performance.now() - 200) { L116.rfOk = true; return; }
  if (!l116WaterNear()) return;
  const W = cv.width, H = cv.height;
  if (!L116.rfFbo || L116.rfW !== W || L116.rfH !== H) {
    if (!L116.rfFbo) { L116.rfFbo = gl.createFramebuffer(); L116.rfTex = gl.createTexture(); L116.rfRb = gl.createRenderbuffer(); }
    gl.bindTexture(gl.TEXTURE_2D, L116.rfTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindRenderbuffer(gl.RENDERBUFFER, L116.rfRb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H);
    const was = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, L116.rfFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, L116.rfTex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, L116.rfRb);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, was); L116.rfW = W; L116.rfH = H; if (!ok) { S.reflect116 = false; return; }
  }
  L116.rfY = typeof tideSurf1125 === 'function' ? tideSurf1125() : SEA + .88; /* the tide's level: it was the mean sea, and at high water every reflection hung a metre off */
  const was = gl.getParameter(gl.FRAMEBUFFER_BINDING), pl = postLvl, skip = window.__skipWt;
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, L116.rfFbo); L116.refl = true; postLvl = () => 0; window.__skipWt = true;
  try { render(); } finally { L116.refl = false; postLvl = pl; window.__skipWt = skip; gl.bindFramebuffer(gl.FRAMEBUFFER, was); }
  L116.rfOk = true; L116.rfLast = performance.now();
}
function l116Camera() {
  if (!L116.active) return; const st = L116.st; if (!l116Inv(mVP, L116.ivp)) return;
  const q = S.quality ?? 1, taps = q === 0 ? 1 : q === 1 ? 4 : 8, tx = 1 / L116.N;
  // Scale the normal offset in world units and depth offset in light space.
  const texel = 2 * L116.R * tx, bias = texel * 1.65;
  const depthBias = texel * .55 / (2 * L116.D);
  const sunDirN = st.sunT;
  const rf = !!L116.refl, rOn = !rf && L116.rfOk ? 1 : 0;
  for (const pr of L116.progs) { const u = pr.u; gl.useProgram(pr.p);
    if (u.uL116IVP) gl.uniformMatrix4fv(u.uL116IVP, false, L116.ivp); if (u.uL116VOn) gl.uniform1f(u.uL116VOn, 1);
    if (u.uL116Rf) { gl.uniform1f(u.uL116Rf, rf ? 1 : 0); gl.uniform4f(u.uL116Cp, 0, 1, 0, -(L116.rfY - .02)); }
    if (u.uL116RfOn) { gl.uniform1f(u.uL116RfOn, rOn); gl.uniform1i(u.uL116RfT, 5); gl.uniform2f(u.uL116RfPx, 1 / Math.max(1, L116.rfW), 1 / Math.max(1, L116.rfH)); }
    if (!u.uL116On) continue;
    gl.uniform1f(u.uL116On, 1); gl.uniform3fv(u.uL116D, st.D); gl.uniform3fv(u.uL116C, st.C); gl.uniform3fv(u.uL116F, st.F); gl.uniform3fv(u.uL116G, st.G); if (u.uL116V) gl.uniform4fv(u.uL116V, L116.side || (L116.side = new Float32Array(4)));
    gl.uniform3f(u.uL116Cam, camEx, camEy, camEz); if (u.uL116SD) gl.uniform3fv(u.uL116SD, sunDirN); if (u.uL116FS) gl.uniform3fv(u.uL116FS, st.fogS); if (u.uL116ST) gl.uniform3fv(u.uL116ST, L116.skyR);
    gl.uniformMatrix4fv(u.uL116M, false, L116.M); gl.uniform1i(u.uL116Sh, 6); gl.uniform4f(u.uL116SP, tx, taps, bias, depthBias); if (u.uL116Fl) gl.uniform1f(u.uL116Fl, L116.flick || 1); if (u.uL116X && typeof TLIGHT16 !== 'undefined') TLIGHT16.send(u); if (u.uL116Hn) { gl.uniform1i(u.uL116Hn, 7); gl.uniform1f(u.uL116HW, 1 / SX); }
    if (u['uL116PL[0]'] || u.uL116PL) { gl.uniform4fv(u['uL116PL[0]'] || u.uL116PL, L116.pl.subarray(0, L116.NL * 4)); gl.uniform4fv(u['uL116PC[0]'] || u.uL116PC, L116.pc.subarray(0, L116.NL * 4)); if (u['uL116PH[0]'] || u.uL116PH) gl.uniform4fv(u['uL116PH[0]'] || u.uL116PH, L116.ph.subarray(0, L116.NL * 4)); } }
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, rOn ? L116.rfTex : null); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, L116.tex); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, L116.hnTex || null); gl.activeTexture(gl.TEXTURE0);
  gl.useProgram(progT.p);
}
/* ---------- 6. the sky: a real sun, a real moon and the sea's far edge ----------
   v116 drew the sun with pen rings and rays and the moon with an ink outline and hatching, from when the whole game was a drawn picture.
   Jessie, 23 Dec 2026: "I'm going for realism". Now the sun is a small white-hot disc with a glow that the haze spreads, redder, dimmer
   and a little flattened as it sinks (the air lifts its lower edge more than its upper one); the moon has dark seas,
   bright young craters with rays, relief along the edge of the light and the faint earthshine on its dark side. Both are drawn about
   two and a half times their true size, as most games do, so they still read on a phone [G]. */
const L116_SKYFS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uTop,uHor,uL116SD,uL116SC,uL116MD;uniform vec4 uSea;uniform vec2 uCl;uniform float uL116MI,uL116On,uL116MP,uL116T,uL116W;uniform vec4 uL116E,uGl[2],uGc[2];varying vec3 vDir;
vec2 l116pl(vec3 d,vec3 c){vec3 up=abs(c.y)<.97?vec3(0.,1.,0.):vec3(1.,0.,0.);vec3 t1=normalize(cross(up,c));vec3 t2=cross(c,t1);float k=max(dot(d,c),.001);return vec2(dot(d,t1),dot(d,t2))/k;}
float mh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float mn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mh(i),mh(i+vec2(1.,0.)),f.x),mix(mh(i+vec2(0.,1.)),mh(i+vec2(1.,1.)),f.x),f.y);}
/* a crater: a bowl whose far wall catches the light, a low rim, and for a young one bright rays thrown over the ground round it */
void mcr(vec3 n,vec3 C,float sz,vec3 L,float ray,inout float rel,inout float br){float d=acos(clamp(dot(n,C),-1.,1.))/sz;if(d<1.5){vec3 o=normalize(n-C*dot(n,C)+vec3(1e-4));rel+=dot(o,L)*(.55*smoothstep(1.02,1.12,d)*(1.-smoothstep(1.12,1.5,d))-.8*smoothstep(.35,.85,d)*(1.-smoothstep(.92,1.04,d)));}
 if(ray>0.&&d<9.){vec3 e1=normalize(cross(C,vec3(.3,1.,.2)));float a=atan(dot(n,cross(C,e1)),dot(n,e1));br+=ray*(1.-smoothstep(1.,9.,d))*(.35+.65*smoothstep(.5,.85,mn(vec2(a*5.1+40.,C.x*7.))));}}
void main(){vec3 d=normalize(vDir);float y=d.y;float k=smoothstep(-.02,.55,y);vec3 c=mix(uHor,uTop,k);
if(uL116On>.5){float mu=max(dot(d,uL116SD),0.);float hz=1.-smoothstep(0.,.5,max(y,0.));float clr=1.-uL116W*.85;
// Low sun warms only the sunward horizon. Fade with cloud and sunset.
float twilight=smoothstep(-.09,.015,uL116SD.y)*(1.-smoothstep(.04,.32,uL116SD.y));
float band=twilight*clr*hz*hz*mu*mu*smoothstep(-.015,.04,y);
c=mix(c,vec3(1.,.53,.26),.22*band);
vec3 gl116=uL116SC*(pow(mu,6.)*.09*hz+pow(mu,24.)*.06+pow(mu,240.)*.10*clr+pow(mu,2200.)*.3*clr);c=c+gl116*(1.-c*.7);c=min(c,vec3(.93));c*=mix(.8,1.,smoothstep(-.28,0.,y));float above=smoothstep(-.0012,.0012,y);
/* high thin cloud, lit from under by a low sun: long combed streaks, closer together toward the horizon (uCl: how much of it, how far it has drifted). 0 in play; the title asks for it (055zzzzzzzn, 29 Dec 2026) */
if(uCl.x>0.&&y>.004){vec2 q=d.xz/(y+.10);q+=.35*mn(q*.8+4.);float n=mn(q*vec2(1.15,.62)+uCl.y)*.52+mn(q*vec2(2.9,1.5)+vec2(7.,2.)+uCl.y*1.4)*.30+mn(q*vec2(7.4,3.7)+3.)*.18;float a=smoothstep(.47,.78,n)*smoothstep(.012,.075,y)*(1.-smoothstep(.30,.75,y))*uCl.x;
 c=mix(c,min(mix(uTop,uHor,.72)*1.06+uL116SC*(.05+.42*pow(mu,10.)),vec3(1.)),a);}
if(mu>.98&&uL116SD.y>-.06){float low=1.-smoothstep(0.,.3,uL116SD.y);vec2 p=l116pl(d,uL116SD);p.y*=1.+.2*low*low;float r=length(p),R=.0112;
  vec3 hot=mix(vec3(1.,.985,.94),vec3(1.,.55,.22),low*low*.9);float set=smoothstep(-.06,-.004,uL116SD.y);float disc=(1.-smoothstep(R*.88,R*1.06,r))*above*set*mix(.35,1.,clr);
  float e=max(0.,r-R);c+=hot*(exp(-e*120.)*.5+exp(-e*30.)*.08)*(1.-c*.8)*above*set*clr;c=mix(c,max(c,mix(vec3(1.,.985,.94),vec3(1.,.91,.68),low*low)),disc);}   /* never darker than the sky it stands in: a low sun used to be a brown coin on a bright sky (29 Dec 2026) */
float mm=max(dot(d,uL116MD),0.);float ill=.5-.5*cos(uL116MP*6.2832);c+=vec3(.5,.62,.95)*uL116MI*(pow(mm,24.)*.035+pow(mm,420.)*.11)*(.25+.75*ill);
if(mm>.995&&uL116MI>.01){vec2 q=l116pl(d,uL116MD)/.0225;float r=length(q);
  if(r<1.06){float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(q,z);float ph=uL116MP*6.2832;vec3 L=normalize(vec3(sin(ph),.1,-cos(ph)));
    float seas=mn(q*1.55+vec2(4.3,1.7))*.62+mn(q*3.6+9.)*.28+mn(q*8.+2.)*.1;float maria=smoothstep(.47,.6,seas+.1*q.y-.06*q.x);
    float rel=(mn(q*13.)-.5)*.35+(mn(q*27.+3.)-.5)*.3,br=0.;
    mcr(n,normalize(vec3(-.12,-.72,.68)),.075,L,.2,rel,br);mcr(n,normalize(vec3(-.38,.16,.91)),.085,L,.16,rel,br);mcr(n,normalize(vec3(-.6,.12,.79)),.05,L,.14,rel,br);mcr(n,normalize(vec3(.05,-.35,.93)),.11,L,0.,rel,br);
    mcr(n,normalize(vec3(.34,-.52,.78)),.13,L,0.,rel,br);mcr(n,normalize(vec3(-.42,-.5,.75)),.1,L,0.,rel,br);mcr(n,normalize(vec3(.1,.62,.77)),.09,L,0.,rel,br);mcr(n,normalize(vec3(.62,-.2,.75)),.08,L,0.,rel,br);
    vec3 alb=mix(vec3(.86,.835,.78),vec3(.44,.44,.45),maria*.88)*(1.+.12*(mn(q*19.)-.5))+vec3(.9,.88,.84)*br;
    float dl=dot(n,L),lit=smoothstep(-.03,.2,dl+rel*.16*(1.-smoothstep(.1,.75,dl)))*(1.+rel*.1);
    float disc=1.-smoothstep(.965,1.03,r),vis=clamp(uL116MI*1.7,0.,1.)*above*(1.-uL116W*.75);
    c=mix(c,c*(1.-.8*lit)+alb*lit*.98+alb*vec3(.035,.045,.065),disc*vis);}}}
/* below the line it is the sea, in the colour 055zzzzz2 works out for its last miles, with the sun's path running on into it */
if(y<0.){vec3 sf=uSea.w<-.5?mix(uTop*vec3(.45,.65,.8),uHor,.35):mix(uHor,uSea.rgb,uSea.w);
 if(uL116On>.5&&uSea.w>0.){float az=max(dot(normalize(d.xz+1e-5),normalize(uL116SD.xz+1e-5)),0.);sf+=uL116SC*pow(az,110.)*.3*(1.-uL116W)*uSea.w*smoothstep(-.02,.03,uL116SD.y)*(1.-smoothstep(.25,.6,uL116SD.y));}
 c=mix(sf*mix(.8,1.,smoothstep(-.35,0.,y)),c,smoothstep(-.0022,0.,y));}
if(uL116On>.5&&uL116E.x>0.){c=1.-pow(max(1.-c,0.),vec3(1.+(uL116E.x-1.)*.45));if(uL116E.z>0.){float g=dot(c,vec3(.3,.59,.11));c=mix(c,g*vec3(.90,.98,1.22),uL116E.z*.72*(1.-smoothstep(.2,.6,max(c.r,max(c.g,c.b))))*mix(.2,1.,smoothstep(-.02,.03,c.b-c.r)));}if(uL116E.w>0.)for(int i=0;i<2;i++)if(uGc[i].w>0.){vec3 q=uGl[i].xyz;float b=dot(q,d),h=sqrt(max(dot(q,q)-b*b,0.)+.4),e=max(0.,1.-h/max(uGl[i].w,3.));float g=uL116E.w*e*e*(1.5708+atan(b/h))/h;c+=uGc[i].rgb*g/(1.+3.2*g);}}
gl_FragColor=vec4(c,1.);}`;
function l116Sky() {
  try { const sh = gl.getAttachedShaders(progS.p); let vs = null; for (const s of sh) if (gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.VERTEX_SHADER) vs = gl.getShaderSource(s); if (!vs) return;
    const np = L116.mk0(vs, L116_SKYFS);
    const old = progS.p; progS.p = np.p; progS.u = np.u; progS.a = np.a; gl.deleteProgram(old); L116.sky = progS; } catch (err) { try { console.warn('light116 sky', err); } catch (_) {} }
  /* the points: round, soft, twinkling stars; the sun and moon squares (the big sizes) are no longer drawn as points */
  try { const np = L116.mk0(`attribute vec3 aDir;uniform mat4 uVP;uniform float uSize;varying float vSz;varying vec3 vD;void main(){vec4 p=uVP*vec4(aDir,1.);gl_Position=p.xyww;gl_PointSize=uSize;vSz=uSize;vD=aDir;}`,
      `precision mediump float;uniform vec4 uCol;uniform float uL116T;varying float vSz;varying vec3 vD;void main(){if(vSz>14.)discard;vec2 q=gl_PointCoord*2.-1.;float r=length(q);float tw=.7+.3*sin(uL116T*2.3+vD.x*1.7+vD.z*2.9);
float a=(1.-smoothstep(.2,1.,r))*.85+(1.-smoothstep(0.,.12,min(abs(q.x),abs(q.y))))*(1.-smoothstep(.3,1.,r))*.35;gl_FragColor=vec4(uCol.rgb*vec3(.98,.98,1.04),uCol.a*a*tw);}`);
    const old = progP.p; progP.p = np.p; progP.u = np.u; progP.a = np.a; gl.deleteProgram(old); L116.pts = progP; } catch (err) { try { console.warn('light116 stars', err); } catch (_) {} }
}
HH.on('render:before', function () { try { if (L116.pts && L116.pts.u.uL116T) { gl.useProgram(L116.pts.p); gl.uniform1f(L116.pts.u.uL116T, (performance.now() / 1000) % 600); } } catch (_) {} }, { id: 'render@light116-stars', owner: 'claudeA' });
/* ---------- 7. the hour: golden light, blue hour and afterglow (colours only; the clock and the night rules are unchanged) ---------- */
function l116SkyFilter(k) {
  if (!k || IN.on || !l116Enabled()) return k; const s = k.s; if (typeof s !== 'number') return k;
  const wet = Math.min(1, Math.max(WX.r || 0, (WX.s || 0) * .8, (WX.fog || 0) * .55)), gold = smooth(.4, .04, s) * smooth(-.06, .02, s) * (1 - wet * .8);
  const blue = smooth(.04, -.03, s) * smooth(-.28, -.08, s) * (1 - wet * .6), glow = smooth(.03, -.02, s) * smooth(-.16, -.04, s) * (1 - wet * .7);
  let hor = l116Mix(k.hor, [1, .64, .38], gold * .42), top = l116Mix(k.top, [.34, .44, .7], gold * .14), sc = l116Mix(k.sc, [1, .84, .68], gold * .22);
  hor = l116Mix(hor, [.5, .41, .47], blue * .45); hor = l116Mix(hor, [.8, .5, .38], glow * .24); /* the red belongs to the sun's side (the sky shader's band), not all round */ top = l116Mix(top, [.12, .16, .36], blue * .55); sc = l116Mix(sc, [.72, .72, .84], blue * .4);
  const lvl = Math.max(k.lvl, k.lvl + (.6 - k.lvl) * blue * .85);
  for (let i = 0; i < 3; i++) L116.skyR[i] = Math.max(.15, Math.min(1.6, top[i] / Math.max(.02, hor[i])));
  return Object.assign(k, { hor, top, sc, lvl });
}

/* ---------- 9. trees that look like trees: crowns built from hundreds of drawn leaves around a shaded core ----------
   Every broadleaf crown lobe (oak, beech, laurel, apple, Scots pine), every drooping lobe (birch, willow, tree heath)
   and every spruce tier is rebuilt as a dark inner core wrapped in leaf blades that stick out past the silhouette:
   each leaf catches the sun on its own facet, the tips are lighter and the undersides darker, the ink pass draws the
   leaf edges, and the crowns cast dappled, leafy shadows. Three variants of each are turned by where the tree stands,
   so no two trees match. Past ~30 m a lighter version with fewer, larger leaves takes over. Performance quality keeps
   the old smooth crowns. Island pines and dragon trees already have their own needle and sword-leaf meshes. */
function l116LeafCol(sh, j) { return [sh * (1 + j * .07), sh * (1 + j * .02), sh * (1 - j * .06)]; }
function l116Leafy(s, v, o) {
  const sd = v * 7.3 + 1 + (o.seedK || 0);
  lump82(s, { x: 0, y: o.cy || -.04, z: 0, rx: o.core, ry: o.core * (o.coreY || .95), rz: o.core, seg: o.lite ? 8 : 11, ring: o.lite ? 5 : 7, rough: .3, seed: sd,
    col: (q, n) => { const k = vn82(q[0] * 3 + sd, q[1] * 3, q[2] * 3); const t = .66 + .3 * Math.max(0, n[1]) + .14 * k; return [t * .95, t, t * .9]; } });
  /* leaves grow in tufts at the twig ends, so the crown reads as clumps of foliage, not a sprinkle */
  const T = o.tufts, per = o.per, R0 = o.r0 || .78, R1 = o.r1 || .2;
  for (let i = 0; i < T; i++) {
    const y = 1 - 2 * (i + .5) / T, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + sd, h = k => hash81(i, v * 31 + (o.seedK || 0), k);
    if (y < (o.bottom ?? -.6) && h(116) < .5) continue;
    const rad = R0 + R1 * h(117), d = [Math.cos(a) * r, y * (o.squash || 1), Math.sin(a) * r], c = [d[0] * rad, d[1] * rad, d[2] * rad];
    const top = Math.max(0, y), base = (o.light || 1.0) + .32 * top - .2 * Math.max(0, -y) + .14 * (h(121) - .5), j = (h(124) - .5) * 2;
    for (let k = 0; k < per; k++) {
      const g = q => hash81(i * 13 + k, v * 7 + (o.seedK || 0), q);
      const up = o.droop ? -.45 - .5 * g(1) : .35 + (g(1) - .5) * .9;
      const dir = nrm82([d[0] * .85 + (g(2) - .5) * 1.1, d[1] * .5 + up, d[2] * .85 + (g(3) - .5) * 1.1]);
      const pp = [c[0] + (g(4) - .5) * o.spread, c[1] + (g(5) - .5) * o.spread, c[2] + (g(6) - .5) * o.spread], sh = base * (.9 + .2 * g(7));
      blade82(s, { p: pp, d: dir, len: o.len * (.75 + .5 * g(8)), w: o.w * (.8 + .4 * g(9)), seg: 2, shape: 'leaf', droop: o.droop ? .04 : .16, roll: (g(10) - .5) * 1.6, upN: .55,
        c0: l116LeafCol(sh * .82, j * .5), c1: l116LeafCol(sh * 1.12, j) });
    }
  }
}
function l116Cone(s, v, lite) {
  const sd = v * 5.1 + 2;
  [[.3, .78, .34], [.58, .52, .26], [.82, .26, .16]].forEach(([y, rx, ry], k) => lump82(s, { x: 0, y, z: 0, rx, ry, rz: rx, seg: lite ? 7 : 10, ring: lite ? 4 : 6, rough: .22, seed: sd + k,
    col: (q, n) => { const t = .62 + .26 * Math.max(0, n[1]) + .1 * vn82(q[0] * 4 + sd, q[1] * 4, q[2] * 4); return [t * .92, t, t * .94]; } }));
  const N = lite ? 70 : 220;
  for (let i = 0; i < N; i++) { const h = k => hash81(i, v * 17, k), t = Math.pow(h(130), .8), a = i * 2.39996 + sd, rad = (1 - t) * .98 + .04, y = t * .96 + .02;
    const p = [Math.cos(a) * rad * .92, y, Math.sin(a) * rad * .92], dir = nrm82([Math.cos(a), -.25 - .3 * h(131), Math.sin(a)]), sh = .98 + .28 * t + .1 * (h(132) - .5);
    blade82(s, { p, d: dir, len: (lite ? .34 : .22) * (1.1 - t * .5) * (.8 + .4 * h(133)), w: lite ? .06 : .035, seg: 2, shape: 'sword', droop: .1, roll: (h(134) - .5) * 1.5, upN: .4, c0: [sh * .78, sh * .82, sh * .76], c1: [sh * 1.08, sh * 1.12, sh * .98] }); }
}
const LEAF116 = { crown: 'leafy116', leafW: 'leafw116', cone: 'cone116' };
function l116TreeDefs() {
  if (typeof IB82 === 'undefined' || typeof ib82Def !== 'function' || typeof blade82 !== 'function') return false;
  const near = (S.quality ?? 1) >= 2 ? 34 : 24;
  for (let v = 0; v < 3; v++) {
    ib82Def('leafy116' + v, s => l116Leafy(s, v, { core: .8, tufts: 76, per: 5, len: .24, w: .08, spread: .16 }), { sway: .1, H: 1, near, yaw: true });
    ib82Def('leafy116' + v + 'L', s => l116Leafy(s, v, { core: .84, tufts: 30, per: 3, len: .4, w: .14, spread: .2, lite: 1 }), { sway: .1, H: 1, yaw: true });
    ib82Def('leafw116' + v, s => l116Leafy(s, v, { core: .66, coreY: 1, tufts: 70, per: 5, len: .2, w: .06, spread: .2, droop: 1, r0: .7, r1: .3, bottom: -1.1, light: 1.05, seedK: 50 }), { sway: .16, H: 1, near, yaw: true });
    ib82Def('leafw116' + v + 'L', s => l116Leafy(s, v, { core: .7, coreY: 1, tufts: 28, per: 3, len: .34, w: .11, spread: .22, droop: 1, r0: .7, r1: .3, bottom: -1.1, light: 1.05, seedK: 50, lite: 1 }), { sway: .16, H: 1, yaw: true });
    ib82Def('cone116' + v, s => l116Cone(s, v, false), { sway: .06, H: 1, near, yaw: true });
    ib82Def('cone116' + v + 'L', s => l116Cone(s, v, true), { sway: .06, H: 1, yaw: true });
  }
  return true;
}
function l116LeafName(q, i) {
  const base = LEAF116[q[0]]; if (!base) return null;
  if (Math.max(q[4], q[6]) < .3 || q[7] > .8 && q[8] > .8 && q[9] > .8) return null; /* fruit, blossom specks and snow caps stay smooth */
  return base + (((i * 7 + Math.floor((q[1] * 13 + q[3] * 7 + q[2] * 3) * 10)) % 3 + 3) % 3);
}
function l116Leafify(P) { if (!Array.isArray(P) || !L116.trees || S.leafy116 === false || (S.quality ?? 1) === 0) return P; let any = false;
  const out = P.map((q, i) => { const n = l116LeafName(q, i); if (!n) return q; any = true; const r = q.slice(); r[0] = n; return r; }); return any ? out : P; }
const UNLEAF116 = n => /^leafy116/.test(n) ? 'crown' : /^leafw116/.test(n) ? 'leafW' : /^cone116/.test(n) ? 'cone' : n;

/* ---------- 10. soft edges: grass, flowers and creeping green where grass meets stone, sand, earth and paths ----------
   Every grass column that touches bare stone, sand, earth or a path gets clumps planted right on the shared edge,
   half on each side, so the line between them is never a straight square: arching grass tufts with pale tips,
   white daisies, yellow and violet island flowers on fine stems, and low creeping mats that spill over the border.
   Built once per world change, kept in 16-block cells, drawn within ~44 m (fewer on Balanced, none on Performance). */
const EDGE116 = { cells: new Map(), ver: -1, t: 0, n: 0 };
function l116EdgeDefs() {
  for (let v = 0; v < 3; v++) {
    ib82Def('edgeg116' + v, s => { const n = 15 + v * 3;
      for (let i = 0; i < n; i++) { const h = k => hash81(i, v, 300 + k), a = i * 2.39996 + v, r = .03 + .14 * h(1), lean = .25 + .55 * h(2);
        const tip = mix82([.62, .72, .34], [.86, .82, .46], h(3) * .7);
        blade82(s, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], d: nrm82([Math.cos(a) * lean, 1, Math.sin(a) * lean]), len: .22 + .34 * h(4), w: .018 + .014 * h(5), seg: 3, droop: .25 + .35 * h(6), roll: (h(7) - .5) * .8, upN: .6, c0: [.2, .33, .12], c1: tip }); } }, { sway: .1, H: .5, yaw: true });
  }
  const PET = [[.96, .95, .9], [.98, .8, .22], [.62, .45, .86]], EYE = [[.95, .74, .16], [.86, .5, .12], [.98, .9, .55]];
  for (let v = 0; v < 3; v++) ib82Def('edgef116' + v, s => {
    for (let i = 0; i < 8; i++) { const h = k => hash81(i, v, 400 + k), a = i * 2.2 + v, r = .04 + .1 * h(1);
      blade82(s, { p: [Math.cos(a) * r, 0, Math.sin(a) * r], d: nrm82([Math.cos(a) * .7, 1, Math.sin(a) * .7]), len: .16 + .12 * h(2), w: .03, seg: 2, shape: 'leaf', droop: .3, c0: [.2, .32, .13], c1: [.36, .5, .2] }); }
    const heads = 4 + v;
    for (let i = 0; i < heads; i++) { const h = k => hash81(i, v, 500 + k), a = i * 2.39996 + v * 1.3, r = .05 + .12 * h(1), ht = .2 + .2 * h(2), hx = Math.cos(a) * r, hz = Math.sin(a) * r;
      blade82(s, { p: [hx * .4, 0, hz * .4], d: nrm82([hx * .6 / ht, 1, hz * .6 / ht]), len: ht, w: .007, seg: 2, droop: .05, c0: [.24, .36, .14], c1: [.32, .46, .18] });
      const cx = hx, cy = ht * .98, cz = hz, pc = PET[v], np = v === 0 ? 9 : 6;
      for (let k = 0; k < np; k++) { const b = k / np * 6.2832 + h(3) * 3, sh = .92 + .14 * hash81(i, k, 600 + v);
        blade82(s, { p: [cx, cy, cz], d: nrm82([Math.cos(b), .18, Math.sin(b)]), len: v === 0 ? .055 : .045, w: v === 0 ? .014 : .022, seg: 2, shape: 'leaf', droop: .1, upN: 1.2, c0: pc.map(c => c * sh * .92), c1: pc.map(c => Math.min(1, c * sh * 1.04)) }); }
      lump82(s, { x: cx, y: cy + .006, z: cz, rx: .016, ry: .01, rz: .016, seg: 6, ring: 3, col: () => EYE[v] }); }
  }, { sway: .12, H: .45, yaw: true });
  ib82Def('edgem116', s => {
    for (let i = 0; i < 5; i++) { const a = i * 1.9, r = i ? .16 : 0; lump82(s, { x: Math.cos(a) * r, y: .02, z: Math.sin(a) * r, rx: .22, ry: .06, rz: .19, seg: 8, ring: 4, rough: .35, seed: i * 3, flat: .2,
      col: (q, n) => { const k = vn82(q[0] * 9 + i, q[1] * 9, q[2] * 9); return mix82([.2, .32, .12], [.42, .54, .22], Math.max(0, n[1]) * .5 + k * .5); } }); }
    for (let i = 0; i < 14; i++) { const h = k => hash81(i, 7, 700 + k), a = i * 2.39996, r = .1 + .2 * h(1);
      blade82(s, { p: [Math.cos(a) * r, .04, Math.sin(a) * r], d: nrm82([Math.cos(a), .45, Math.sin(a)]), len: .1 + .06 * h(2), w: .03, seg: 2, shape: 'leaf', droop: .2, upN: .8, c0: [.26, .4, .15], c1: [.48, .6, .26] }); }
  }, { sway: .03, H: .2, yaw: true });
}
function l116EdgeBare(x, z) {
  if (x < 0 || z < 0 || x >= SX || z >= SZ) return false; const i = x + z * SX; if (typeof roadG !== 'undefined' && roadG[i]) return true;
  const g = groundY(x, z); if (g < SEA) return false; const b = world[IDX(x, g, z)]; return b === STONE || b === SAND || b === DIRT || (BID.gravel && b === BID.gravel) || (BID.cobble && b === BID.cobble) || (BID.path && b === BID.path);
}
function l116EdgeBuild() {
  EDGE116.cells.clear(); EDGE116.n = 0;
  const put = (x, z, m, sc) => { let y = null; try { y = terrainPoint111(x, z); } catch (_) {} if (y == null) y = groundY(Math.floor(x), Math.floor(z)) + 1; const k = (x >> 4) + ',' + (z >> 4);
    let c = EDGE116.cells.get(k); if (!c) { c = { x: (Math.floor(x / 16) + .5) * 16, z: (Math.floor(z / 16) + .5) * 16, y, it: [] }; EDGE116.cells.set(k, c); } c.it.push([m, x, y - .02, z, sc]); EDGE116.n++; };
  for (let z = 1; z < SZ - 1; z++) for (let x = 1; x < SX - 1; x++) {
    const g = groundY(x, z); if (g < SEA + 1 || world[IDX(x, g, z)] !== GRASS || (typeof roadG !== 'undefined' && roadG[x + z * SX])) continue;
    if (get(x, g + 1, z)) continue;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!l116EdgeBare(x + dx, z + dz)) continue;
      const n = 5 + Math.floor(hash81(x, z, dx * 3 + dz + 900) * 3);
      for (let k = 0; k < n; k++) { const h = q => hash81(x * 7 + k, z * 5 + dx, 910 + q + dz * 11), along = h(1), across = (h(2) - .4) * .95;
        const ex = dx ? x + .5 + dx * (.5 + across) : x + along, ez = dz ? z + .5 + dz * (.5 + across) : z + along, r = h(3);
        const m = r < .5 ? 'edgeg116' + Math.floor(h(4) * 3) : r < .72 ? 'edgem116' : 'edgef116' + Math.floor(h(5) * 3);
        put(ex, ez, m, .9 + .7 * h(6)); } }
    for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { if (!l116EdgeBare(x + dx, z + dz) || l116EdgeBare(x + dx, z) || l116EdgeBare(x, z + dz)) continue;
      for (let k = 0; k < 3; k++) { const h = q => hash81(x * 3 + k, z * 9 + dx, 950 + q + dz * 5); put(x + .5 + dx * (.42 + h(1) * .3), z + .5 + dz * (.42 + h(2) * .3), h(3) < .5 ? 'edgem116' : 'edgeg116' + Math.floor(h(4) * 3), .9 + .6 * h(5)); } }
  }
  EDGE116.ver = worldVer;
}
// On cliffs a clump on a higher shelf can stand between the lens and a
// speaker. Cull only decorative edge instances intersecting this sightline.
function edgeInShot116(it, ex, ez, dx, dz, inv, dy) {
  const t = Math.max(0, Math.min(1, (ex * dx + ez * dz) * inv));
  const x = ex - t * dx, z = ez - t * dz, radius = .18 + .43 * it[4];
  if (x * x + z * z > radius * radius) return false;
  const height = camEy + dy * t - it[2];
  return height > -.32 && height < .38 + .66 * it[4];
}
function l116EdgeDraw() {
  const q = S.quality ?? 1; if (q === 0 || S.edges116 === false || bmOn || IN.on || !L116.edges) return;
  const now = performance.now() / 1000; if (EDGE116.ver !== worldVer && (EDGE116.ver < 0 || now - EDGE116.t > 3)) { EDGE116.t = now; l116EdgeBuild(); }
  const D = q >= 2 ? 46 : 32, fx = camEx, fz = camEz, sea = typeof seasonNow === 'function' ? seasonNow() : 0, dry = sea === 1 ? [1.06, 1, .82] : sea === 2 ? [1.12, .94, .72] : sea === 3 ? [.92, .94, .9] : [1, 1, 1];
  const scene = CINE69.scene, actor = scene?.landingEye && scene.actor;
  const ax = actor ? actor.x - fx : 0, az = actor ? actor.z - fz : 0;
  const inv = actor ? 1 / Math.max(.001, ax * ax + az * az) : 0;
  const ay = actor ? actor.y + scene.landingEye - camEy : 0;
  for (const c of EDGE116.cells.values()) { const dx = c.x - fx, dz = c.z - fz; if (dx * dx + dz * dz > (D + 12) * (D + 12)) continue; if (!frusSphere(c.x, c.y + .5, c.z, 12)) continue;
    for (const it of c.it) { const ex = it[1] - fx, ez = it[3] - fz, d2 = ex * ex + ez * ez; if (d2 > D * D) continue; if (it[0][4] === 'f' && d2 > (D * .7) ** 2) continue;
      if (actor && edgeInShot116(it, ex, ez, ax, az, inv, ay)) continue;
      const fl = it[0][4] === 'f'; ib82Add(it[0], it[1], it[2], it[3], hash81(Math.floor(it[1] * 4), Math.floor(it[3] * 4), 77) * 6.2832, it[4], it[4], it[4], fl ? 1 : dry[0], fl ? 1 : dry[1], fl ? 1 : dry[2], 1, 0); } }
}

/* ---------- 11. the mirror at home is a real mirror ----------
   "Mirror: change your look" now stands as a tall framed looking glass against the front wall of your house, and it
   reflects the room, the fire light and you (and whoever is visiting) live: the interior is drawn a second time from
   the camera's reflection, clipped at the glass, and laid on the glass. Only in your own house, where the mirror is. */
const MIR116 = { x: 2.8, z: 6.86, w: .96, h: 1.78, y0: .14, fbo: null, tex: null, rb: null, W: 0, H: 0, prog: null, buf: null, on: false, ok: false, t: new Float32Array(16), iv: new Float32Array(16) };
function l116MirWanted() { return IN.on && IN.sc && IN.sc.kind === 'home' && S.reflect116 !== false && (S.quality ?? 1) > 0 && !CAS.on; }
function l116MirTarget() {
  const W = cv.width, H = cv.height; if (MIR116.fbo && MIR116.W === W && MIR116.H === H) return true;
  if (!MIR116.fbo) { MIR116.fbo = gl.createFramebuffer(); MIR116.tex = gl.createTexture(); MIR116.rb = gl.createRenderbuffer(); }
  gl.bindTexture(gl.TEXTURE_2D, MIR116.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindTexture(gl.TEXTURE_2D, null); gl.bindRenderbuffer(gl.RENDERBUFFER, MIR116.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H);
  const was = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, MIR116.fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, MIR116.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, MIR116.rb);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, was); MIR116.W = W; MIR116.H = H; return ok;
}
function l116MirClip(on) {
  for (const pr of L116.progs) { const u = pr.u; gl.useProgram(pr.p); if (u.uL116Rf) { gl.uniform1f(u.uL116Rf, on ? 1 : 0); gl.uniform4f(u.uL116Cp, 0, 0, -1, MIR116.z - .01); } if (on && u.uL116IVP) gl.uniformMatrix4fv(u.uL116IVP, false, MIR116.iv); if (u.uL116On) gl.uniform1f(u.uL116On, 0); }
}
function l116MirBefore() {
  MIR116.ok = false; if (MIR116.on || !l116MirWanted() || !l116MirTarget()) { if (!MIR116.on) l116MirClip(false); return; }
  const was = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, MIR116.fbo); MIR116.on = true;
  try { renderInterior(); } finally { MIR116.on = false; gl.bindFramebuffer(gl.FRAMEBUFFER, was); l116MirClip(false); }
  MIR116.ok = true;
}
function l116MirProg() {
  if (MIR116.prog) return MIR116.prog;
  MIR116.prog = L116.mk0('attribute vec3 aPos;uniform mat4 uVP;varying vec2 vQ;void main(){vQ=aPos.xy;gl_Position=uVP*vec4(aPos,1.);}',
    `precision mediump float;uniform sampler2D uT;uniform vec2 uPx;varying vec2 vQ;void main(){vec2 u=gl_FragCoord.xy*uPx;u.x=1.-u.x;vec3 c=texture2D(uT,u).rgb;
float e=smoothstep(.0,.08,min(min(vQ.x,1.-vQ.x),min(vQ.y,1.-vQ.y)));float st=.06*smoothstep(.0,.02,abs(fract((vQ.x*.7+vQ.y)*1.6)-.5)-.44);
c=c*vec3(.9,.93,.96)*mix(.8,1.,e)+vec3(.05,.055,.06)+st*vec3(.9,.95,1.);gl_FragColor=vec4(c,1.);}`);
  MIR116.buf = gl.createBuffer(); return MIR116.prog;
}
function l116MirDraw() {
  if (!IN.on || !IN.sc || IN.sc.kind !== 'home' || MIR116.on) return;
  const x0 = MIR116.x - MIR116.w / 2, x1 = MIR116.x + MIR116.w / 2, y0 = MIR116.y0, y1 = y0 + MIR116.h, z = MIR116.z;
  /* the frame: dark carved wood, a little proud of the glass */
  gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
  gl.uniformMatrix4fv(progE.u.uVP, false, mIn); gl.disable(gl.BLEND);
  const fr = [.27, .17, .09], hi = [.42, .29, .16];
  inBox(MIR116.x, y0 - .06, z, MIR116.w + .2, .12, .1, fr); inBox(MIR116.x, y1 + .06, z, MIR116.w + .2, .12, .1, fr); inBox(MIR116.x, y1 + .17, z, .34, .12, .08, hi);
  inBox(x0 - .06, (y0 + y1) / 2, z, .1, MIR116.h + .22, .1, fr); inBox(x1 + .06, (y0 + y1) / 2, z, .1, MIR116.h + .22, .1, fr); inBox(MIR116.x, .06, z - .12, MIR116.w + .3, .12, .3, fr);
  /* the glass */
  const pr = l116MirProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos);
  const V = new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0]); gl.bindBuffer(gl.ARRAY_BUFFER, MIR116.buf); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STREAM_DRAW);
  /* local quad (0..1) -> the glass rectangle, facing into the room */
  const M = MIR116.t; M.fill(0); M[0] = x0 - x1; M[5] = y1 - y0; M[10] = 1; M[12] = x1; M[13] = y0; M[14] = z - .055; M[15] = 1; const MVP = new Float32Array(16); mmul(MVP, mIn, M);
  gl.uniformMatrix4fv(pr.u.uVP, false, MVP); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, MIR116.ok ? MIR116.tex : null); gl.uniform1i(pr.u.uT, 5); gl.uniform2f(pr.u.uPx, 1 / cv.width, 1 / cv.height);
  gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
}
/* ---------- 8. wiring ---------- */
{
  L116.der = !!gl.getExtension('OES_standard_derivatives');
  L116.mk0 = mkProg;
  /* programs built later (instanced trees and props, grass, houses, people, horses, island pass) are lit when first linked */
  mkProg = HH.host('mkProg', mkProg, 'mkProg#light116');
  HH.on('mkProg:filter', function (pr, vs, fs) { const lit = l116Link(vs, fs); if (!lit) return pr; try { gl.deleteProgram(pr.p); } catch (_) {} return lit; }, { id: 'mkProg@light116', owner: 'claudeA', stage: 'mkProg#light116' });
  try { l116Relink(progT); } catch (err) { console.warn('light116 terrain', err); }
  try { l116Relink(progE); } catch (err) { console.warn('light116 entity', err); }
  try { if (typeof progO !== 'undefined') l116Relink(progO); } catch (_) {}
  l116Sky();
  render = HH.host('render', render, 'render#light116');
  HH.on('render:before', function () { try { l116Before(); } catch (err) { L116.active = false; } }, { id: 'render@light116', owner: 'claudeA', stage: 'render#light116' });
  shBind = HH.host('shBind', shBind, 'shBind#light116');
  HH.on('shBind:after', function () { try { l116Camera(); } catch (err) { L116.fail = String(err && err.message || err); } }, { id: 'shBind@light116', owner: 'claudeA', stage: 'shBind#light116' });
  skyState = HH.host('skyState', skyState, 'skyState#light116');
  HH.on('skyState:filter', function (k) { try { return l116SkyFilter(k); } catch (_) { return k; } }, { id: 'skyState@light116', owner: 'claudeA', stage: 'skyState#light116' });
  /* the reflected cameras: the water pass looks up from under the water plane, the mirror pass from behind the glass */
  { const vmBase = viewM; viewM = HH.host('viewM', viewM, 'viewM#light116');
    HH.on('viewM:filter', function (vb, o, ex, ey, ez, yaw, pitch) {
      if (L116.refl) { if (o === mView) { ey = 2 * L116.rfY - ey; camEy = ey; } return vmBase(o, ex, ey, ez, yaw, -pitch); }
      if (MIR116.on && o === mInV) { ez = 2 * MIR116.z - ez; camEz = ez; const r = vmBase(o, ex, ey, ez, Math.PI - yaw, pitch); mmul(MIR116.t, mInP, mInV); if (l116Inv(MIR116.t, MIR116.iv)) l116MirClip(true); return r; }
      return vb; }, { id: 'viewM@light116', owner: 'claudeA', stage: 'viewM#light116' }); }
  renderInterior = HH.host('renderInterior', renderInterior, 'renderInterior#mirror116');
  HH.on('renderInterior:before', function () { try { l116MirBefore(); } catch (err) { MIR116.on = false; L116.fail = 'mirror ' + (err && err.message); } }, { id: 'renderInterior@mirror116a', owner: 'claudeA', stage: 'renderInterior#mirror116' });
  HH.on('renderInterior:after', function () { try { l116MirDraw(); } catch (err) { L116.fail = 'mirror draw ' + (err && err.message); } }, { id: 'renderInterior@mirror116b', owner: 'claudeA', stage: 'renderInterior#mirror116' });
  /* in your own house the player is drawn in the mirror pass even in first person */
  homeCamera65 = HH.host('homeCamera65', homeCamera65, 'homeCamera65#mirror116');
  HH.on('homeCamera65:after', function () { if (MIR116.on && typeof HOME65 !== 'undefined') HOME65.drawPlayer = true; }, { id: 'homeCamera65@mirror116', owner: 'claudeA', stage: 'homeCamera65#mirror116' });
  try { L116.trees = l116TreeDefs(); } catch (err) { L116.trees = false; console.warn('leafy116', err); }
  if (L116.trees) {
    treeModel = HH.host('treeModel', treeModel, 'treeModel#leafy116');
    HH.on('treeModel:filter', function (P) { try { return l116Leafify(P); } catch (_) { return P; } }, { id: 'treeModel@leafy116', owner: 'claudeA', stage: 'treeModel#leafy116' });
    treeLOD = HH.host('treeLOD', treeLOD, 'treeLOD#leafy116');
    HH.on('treeLOD:filter', function (P) { try { if (!L116.trees || S.leafy116 === false || (S.quality ?? 1) === 0) return P; return P.map(q => q[0] === 'crown' && Math.max(q[4], q[6]) > .6 && !(q[7] > .8 && q[8] > .8) ? ['leafy116' + (Math.floor(Math.abs(q[4] * 37)) % 3) + 'L'].concat(q.slice(1)) : q); } catch (_) { return P; } }, { id: 'treeLOD@leafy116', owner: 'claudeA', stage: 'treeLOD#leafy116' });
    /* a falling tree is drawn by the plain entity pass, so it keeps the smooth crown pieces while it falls */
    treeFallStart = HH.host('treeFallStart', treeFallStart, 'treeFallStart#leafy116');
    HH.on('treeFallStart:after', function () { try { const f = TT.fall[TT.fall.length - 1]; if (f && f.P) f.P = f.P.map(q => { const n = UNLEAF116(q[0]); if (n === q[0]) return q; const r = q.slice(); r[0] = n; return r; }); } catch (_) {} }, { id: 'treeFallStart@leafy116', owner: 'claudeA', stage: 'treeFallStart#leafy116' });
  }
  try { if (typeof ib82Def === 'function' && typeof scatterDraw82 === 'function') { l116EdgeDefs(); L116.edges = true;
    scatterDraw82 = HH.host('scatterDraw82', scatterDraw82, 'scatterDraw82#edges116');
    HH.on('scatterDraw82:after', function () { try { l116EdgeDraw(); } catch (err) { L116.fail = 'edges ' + (err && err.message); } }, { id: 'scatterDraw82@edges116', owner: 'claudeA', stage: 'scatterDraw82#edges116' }); } } catch (err) { L116.edges = false; console.warn('edges116', err); }
  if (S.light116 === undefined) S.light116 = true;
  HH.light116 = { state: () => L116.st, stat: () => Object.assign({ active: L116.active, progs: L116.progs.length, fail: L116.fail || null, N: L116.N, R: L116.R }, L116.stat), L116 };
}
/* ===================== [VISUALS v116] END ===================== */

/* ===================== [CINEMA v117] SHIPS, SETS, ACTORS, ACTED CUTSCENES AND CINEMA MODE BEGIN · claudeA ===================== */
/* Claude A (visuals, cinematics). The cutscenes are now filmed, not painted: every opening still is acted out by people in
   built sets or in the real world, with a real caravel and longboat, practical lights, lens moves, depth of field and score cues.
   1  SET117 renderer: model-matrix meshes (pos, normal, colour) lit by the [VISUALS v116] patcher and cast into its shadow map.
   2  Mesh builder and the models: the caravel (set and furled sails), the slaver's boat, the longboat and oars, the wagon,
      the inn table things, the hold, the cabin, the road, Gil's fire.
   3  Actors (ACT117): people drawn from real DNA (the player, the seven, Willa) and posed through poseBones:pose.
   4  Stages: places off the map for scenes the island does not hold (Castile, the inn, the hold, the cabin) and the real
      island for the rest; time of day, rain and duplicates are swapped only while a frame draws, never in the simulation.
   5  The opening, acted (same tags, captions, beats and foley as v106), and the Dark Path and ending reels.
   6  Dialogue coverage for CINE69 scenes: a wide, then over-the-shoulder shot and reverse shot, reaction close-ups.
   7  Cinema mode (pause menu): free camera, lens, focus, grade, letterbox, time, weather, actors, keyframed shots, saved reels.
   Owner claudeA. Other agents: use HH.cinema117 (below) rather than reaching into the tables. */
const C117 = {
  on: true, prog: null, dprog: null, M: {}, mats: {}, q: [], stage: null, tod: null, wx: null, depth: 0, saved: null,
  t0: performance.now(), lastShot: null, dna: {}, hid: [], cast: [], lights: [], stat: { draws: 0, tris: 0 }
};
try { if (S.cinema117 === undefined) S.cinema117 = true; } catch (_) {}
function c117On() { return C117.on && S.cinema117 !== false && typeof gl !== 'undefined' && gl; }
const c117Now = () => (performance.now() - C117.t0) / 1000;
/* ---------- 1. the renderer ---------- */
function c117Prog() {
  if (C117.prog) return C117.prog;
  C117.prog = mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;uniform mat4 uVP,uM;uniform vec3 uCam;varying vec3 vN,vV,vC;varying float vD;
void main(){vec4 wp=uM*vec4(aPos,1.);gl_Position=uVP*wp;vN=normalize((uM*vec4(aNor,0.)).xyz);vV=uCam-wp.xyz;vD=length(vV);vC=aCol;}`,
`precision mediump float;uniform vec3 uSkyCol,uTint;uniform float uSkyLevel,uAmb,uSunF,uBL,uEm,uA;varying vec3 vN,vV,vC;varying float vD;${FOGF}
void main(){vec3 n=normalize(vN);vec3 V=normalize(vV);if(dot(n,V)<0.)n=-n;vec3 L=normalize(vec3(.4,.8,-.45));float d=clamp((dot(n,L)+.25)/1.25,0.,1.);
vec3 lit=max(uSkyCol*uSkyLevel*uSunF*(.6+.4*d),vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL;float rim=pow(1.-max(dot(n,V),0.),3.)*.12;
vec3 b=vC*uTint;vec3 c=b*lit*(1.+rim)*mix(vec3(.78,.83,.89),vec3(1.04,1.,.94),d);c=mix(c,b*1.25,uEm);gl_FragColor=vec4(post(c,vD),uA);}`);
  return C117.prog;
}
const C117_PK = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
void main(){vec4 e=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;

function c117Upload(name, d) {
  const f = new Float32Array(d), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < f.length; i += 9) { x0 = Math.min(x0, f[i]); x1 = Math.max(x1, f[i]); y0 = Math.min(y0, f[i + 1]); y1 = Math.max(y1, f[i + 1]); z0 = Math.min(z0, f[i + 2]); z1 = Math.max(z1, f[i + 2]); }
  return (C117.M[name] = { b, n: f.length / 9, box: [x0, y0, z0, x1, y1, z1], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2] });
}
/* queue: {m:'caravel', M:mat4, tint, em, a, sunF, amb, bl, add, cast} */
function c117Put(m, M, o) { if (!C117.M[m] && !c117Build(m)) return; const q = Object.assign({ m, M }, o || {}); C117.q.push(q); return q; }
function c117TRS(x, y, z, yaw, pitch, roll, s) { let M = mT(x, y, z); if (yaw) M = mM(M, mRy(yaw)); if (pitch) M = mM(M, mRx(pitch)); if (roll) M = mM(M, mRz(roll)); if (s && s !== 1) M = mM(M, typeof s === 'number' ? mS(s, s, s) : mS(s[0], s[1], s[2])); return M; }
function c117Draw(L) {
  if (!C117.q.length) return; const pr = c117Prog(); if (!pr) return; const F = HU.frame || L || {};
  gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol); gl.disable(gl.CULL_FACE);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz);
  const sk = (L && L.sk) || F.sk || skyState(); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl);
  const deck=C117.stage?.deck16;
  setFogU(pr, deck?.near || (L && L.fogNear) || F.fogNear || 60, deck?.far || (L && L.fogFar) || F.fogFar || 160, (L && L.fogCol) || F.fogCol || sk.hor);
  const amb0 = (L && L.amb) != null ? L.amb : F.amb != null ? F.amb : .4; let n = 0, tris = 0;
  const glow = [];
  for (const q of C117.q) { const me = C117.M[q.m] || (c117Build(q.m) ? C117.M[q.m] : null); if (!me) continue; if (q.add) { glow.push(q); continue; }
    const t = q.tint || [1, 1, 1]; gl.uniform3f(pr.u.uTint, t[0], t[1], t[2]); gl.uniform1f(pr.u.uEm, q.em || 0); gl.uniform1f(pr.u.uA, q.a == null ? 1 : q.a);
    gl.uniform1f(pr.u.uSunF, q.sunF == null ? (C117.stage && C117.stage.sunF != null ? C117.stage.sunF : 1) : q.sunF);
    gl.uniform1f(pr.u.uAmb, q.amb == null ? (C117.stage && C117.stage.amb != null ? C117.stage.amb : amb0) : q.amb); gl.uniform1f(pr.u.uBL, q.bl || 0);
    gl.uniformMatrix4fv(pr.u.uM, false, q.M); gl.bindBuffer(gl.ARRAY_BUFFER, me.b);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 36, 24);
    gl.drawArrays(gl.TRIANGLES, 0, me.n); n++; tris += me.n / 3; }
  if (glow.length) { /* flames, lantern glass and candle light: additive, no depth write, so they bloom over what is behind */
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE); gl.depthMask(false);
    for (const q of glow) { const me = C117.M[q.m]; const t = q.tint || [1, 1, 1]; gl.uniform3f(pr.u.uTint, t[0], t[1], t[2]); gl.uniform1f(pr.u.uEm, 1); gl.uniform1f(pr.u.uA, q.a == null ? 1 : q.a);
      gl.uniformMatrix4fv(pr.u.uM, false, q.M); gl.bindBuffer(gl.ARRAY_BUFFER, me.b);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 36, 24);
      gl.drawArrays(gl.TRIANGLES, 0, me.n); n++; }
    gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
  C117.stat.draws = n; C117.stat.tris = tris | 0;
  try { restoreProgE(); } catch (_) {}
}
/* the shadow pass: everything queued that is not a glow casts */
function c117Shadow(Mlight, PK) {
  if (!C117.q.length) return; if (!C117.dprog) { try { C117.dprog = L116.mk0('attribute vec3 aPos;uniform mat4 uL,uM;void main(){gl_Position=uL*(uM*vec4(aPos,1.));}', PK || C117_PK); } catch (_) { C117.dprog = { fail: 1 }; } }
  const dp = C117.dprog; if (!dp || dp.fail) return; gl.useProgram(dp.p); enableAttrs(dp.a.aPos); gl.uniformMatrix4fv(dp.u.uL, false, Mlight);
  for (const q of C117.q) { if (q.add || q.cast === false) continue; const me = C117.M[q.m]; if (!me) continue; gl.uniformMatrix4fv(dp.u.uM, false, q.M); gl.bindBuffer(gl.ARRAY_BUFFER, me.b); gl.vertexAttribPointer(dp.a.aPos, 3, gl.FLOAT, false, 36, 0); gl.drawArrays(gl.TRIANGLES, 0, me.n); }
}
/* ---------- 2. the mesh builder ---------- */
function c117H(a, b, c) { let h = (a * 374761393 + b * 668265263 + (c | 0) * 1274126177) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function c117J(col, k, s) { const j = (c117H(s | 0, (s * 7) | 0, 3) - .5) * k; return [Math.max(0, col[0] * (1 + j)), Math.max(0, col[1] * (1 + j)), Math.max(0, col[2] * (1 + j * .8))]; }
function mbN(a, b, c) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
function mbV(d, p, n, c) { d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]); }
function mbTri(d, a, b, c, col, n) { n = n || mbN(a, b, c); mbV(d, a, n, col); mbV(d, b, n, col); mbV(d, c, n, col); }
function mbQuad(d, a, b, c, e, col, n) { n = n || mbN(a, b, c); mbTri(d, a, b, c, col, n); mbTri(d, a, c, e, col, n); }
/* a box, rotated by yaw/pitch/roll about its centre; faces get a slight hand-painted tone each */
function mbBox(d, cx, cy, cz, sx, sy, sz, col, yaw, pitch, roll, seed) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2, cy0 = Math.cos(yaw || 0), sy0 = Math.sin(yaw || 0), cp = Math.cos(pitch || 0), sp = Math.sin(pitch || 0), cr = Math.cos(roll || 0), sr = Math.sin(roll || 0);
  const T = (x, y, z) => { let X = x * cr - y * sr, Y = x * sr + y * cr, Z = z; let Y2 = Y * cp - Z * sp, Z2 = Y * sp + Z * cp; Y = Y2; Z = Z2; return [cx + X * cy0 + Z * sy0, cy + Y, cz - X * sy0 + Z * cy0]; };
  const P = [T(-hx, -hy, -hz), T(hx, -hy, -hz), T(hx, hy, -hz), T(-hx, hy, -hz), T(-hx, -hy, hz), T(hx, -hy, hz), T(hx, hy, hz), T(-hx, hy, hz)];
  const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]], s0 = seed == null ? (cx * 13 + cz * 7 + cy * 3) * 10 : seed;
  F.forEach((f, i) => mbQuad(d, P[f[0]], P[f[1]], P[f[2]], P[f[3]], c117J(col, .08, s0 + i * 17)));
}
/* a tapered cylinder between two points (seg sides), with caps */
function mbCyl(d, a, b, r0, r1, seg, col, caps, seed) {
  seg = seg || 8; const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...ax) || 1, w = ax.map(v => v / L);
  let u = Math.abs(w[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]]; const vl = Math.hypot(...v); v = v.map(q => q / vl);
  u = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]];
  const ring = (c, r, k) => { const out = []; for (let i = 0; i <= seg; i++) { const t = i / seg * 6.2832, cs = Math.cos(t), sn = Math.sin(t); out.push({ p: [c[0] + (u[0] * cs + v[0] * sn) * r, c[1] + (u[1] * cs + v[1] * sn) * r, c[2] + (u[2] * cs + v[2] * sn) * r], n: [u[0] * cs + v[0] * sn, u[1] * cs + v[1] * sn, u[2] * cs + v[2] * sn] }); } return out; };
  const A = ring(a, r0), B = ring(b, r1), s0 = seed || 0;
  for (let i = 0; i < seg; i++) { const c = c117J(col, .07, s0 + i); mbV(d, A[i].p, A[i].n, c); mbV(d, B[i].p, B[i].n, c); mbV(d, B[i + 1].p, B[i + 1].n, c); mbV(d, A[i].p, A[i].n, c); mbV(d, B[i + 1].p, B[i + 1].n, c); mbV(d, A[i + 1].p, A[i + 1].n, c); }
  if (caps) { for (let i = 0; i < seg; i++) { mbTri(d, a, A[i + 1].p, A[i].p, col); mbTri(d, b, B[i].p, B[i + 1].p, col); } }
}
/* an ellipsoid; nz roughens it (leaf clumps, stones, a purse) */
function mbEll(d, c, r, col, seg, nz, seed) {
  seg = seg || 8; const rs = seg, cs = seg * 2, s0 = seed || 0, pts = [];
  for (let i = 0; i <= rs; i++) { const th = i / rs * Math.PI, row = []; for (let j = 0; j <= cs; j++) { const ph = j / cs * 6.2832, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const k = 1 + (nz ? (c117H(i + s0, j % cs, 9) - .5) * nz : 0); row.push({ p: [c[0] + n[0] * r[0] * k, c[1] + n[1] * r[1] * k, c[2] + n[2] * r[2] * k], n }); } pts.push(row); }
  for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) { const a = pts[i][j], b = pts[i + 1][j], e = pts[i + 1][j + 1], f = pts[i][j + 1], cc = c117J(col, nz ? .16 : .05, s0 + i * 31 + j);
    mbV(d, a.p, a.n, cc); mbV(d, b.p, b.n, cc); mbV(d, e.p, e.n, cc); mbV(d, a.p, a.n, cc); mbV(d, e.p, e.n, cc); mbV(d, f.p, f.n, cc); }
}
/* a surface from a function f(u,v) -> [x,y,z], colour g(u,v,i,j); smooth normals by differences */
function mbGrid(d, nu, nv, f, g, flip) {
  const P = []; for (let i = 0; i <= nu; i++) { const row = []; for (let j = 0; j <= nv; j++) row.push(f(i / nu, j / nv)); P.push(row); }
  const N = (i, j) => { const a = P[Math.max(0, i - 1)][j], b = P[Math.min(nu, i + 1)][j], c = P[i][Math.max(0, j - 1)], e = P[i][Math.min(nv, j + 1)];
    const du = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dv = [e[0] - c[0], e[1] - c[1], e[2] - c[2]]; let n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l * (flip ? -1 : 1)); return n; };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const c = g((i + .5) / nu, (j + .5) / nv, i, j); const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
    for (const k of [0, 1, 2, 0, 2, 3]) { const [a, b] = q[k]; mbV(d, P[a][b], N(a, b), c); } }
}
/* palette: warm, a little dusty, the art brief's colours */
const K117 = {
  oak: [.39, .265, .165], oakL: [.51, .365, .235], oakD: [.21, .145, .104], tar: [.07, .06, .055], tallow: [.78, .74, .62], canvas: [.88, .84, .74], canvasD: [.72, .67, .58],
  red: [.62, .1, .07], ochre: [.68, .26, .12], iron: [.16, .15, .15], rope: [.55, .45, .3], gold: [.95, .72, .26], goldD: [.7, .48, .14], stain: [.55, .08, .05],
  leather: [.35, .2, .1], paper: [.86, .8, .66], ink: [.12, .08, .07], wax: [.62, .07, .06], brass: [.78, .6, .28], straw: [.74, .63, .38], stone: [.36, .35, .315], stoneD: [.205, .212, .21],
  mud: [.3, .23, .16], mudW: [.22, .18, .14], grassN: [.2, .26, .14], flame: [1, .55, .18], flameC: [1, .85, .5], glass: [1, .62, .26], sea: [.08, .14, .18]
};
/* ---------- the models ---------- */
/* The caravel (a caravela redonda: square sails on the fore and main, a lateen on the mizzen) at the scale of the people:
   14 m on deck, 4.6 m in the beam. Origin at the waterline, the bow toward -z. Hull planks run in strakes with two black
   wales, a pitch-dark bottom, a raised sterncastle with lanterns and a small forecastle. */
function c117HullFn(Lh, B, H0, Hb, Hs, K0, opt) {
  opt = opt || {};
  const half = u => { const bow = u > .62 ? Math.pow(Math.cos((u - .62) / .38 * Math.PI / 2), .85) : 1, st = u < .2 ? .7 + .3 * Math.sin(u / .2 * Math.PI / 2) : 1; return Math.max(.02, B * bow * st); };
  const sheer = u => H0 + Hb * Math.pow(Math.max(0, (u - .45) / .55), 2) + Hs * Math.pow(Math.max(0, (.45 - u) / .45), 2);
  const keel = u => K0 + (-K0 + (opt.stemUp || .4)) * Math.pow(Math.max(0, (u - .78) / .22), 2) + (-K0 * .55) * Math.pow(Math.max(0, (.12 - u) / .12), 2);
  const pt = (u, v, sd) => { const b = half(u), h = sheer(u), k = keel(u), vv = Math.min(v / .72, 1), x = b * Math.pow(Math.sin(vv * Math.PI / 2), .75) * (v > .72 ? 1 - .06 * Math.pow((v - .72) / .28, 2) : 1);
    const y = v < .72 ? k + (0 - k) * (1 - Math.cos(vv * Math.PI / 2)) * 1.08 : k + (0 - k) * 1.08 + (h - (k + (0 - k) * 1.08)) * ((v - .72) / .28); return [x * sd, y, Lh / 2 - u * Lh]; };
  return { half, sheer, keel, pt };
}
function c117HullMesh(d, H, nu, nv, o) {
  o = o || {}; const wales = o.wales || [.8, .9];
  for (const sd of [-1, 1]) mbGrid(d, nu, nv, (u, v) => H.pt(u, v, sd), (u, v, i, j) => {
    const p = H.pt(u, v, sd); if (p[1] < .08) return c117J(o.bottom || K117.tar, .1, i * 5 + j);
    for (const w of wales) if (Math.abs(v - w) < .028) return c117J(K117.oakD, .06, i);
    const base = j % 2 ? (o.wood || K117.oak) : (o.woodL || K117.oakL); return c117J(base, .14, i * 13 + j * 7 + (sd > 0 ? 1 : 0)); }, sd > 0);
  /* stem and sternpost */
  const s0 = H.pt(1, 0, 1), s1 = H.pt(1, 1, 1); mbCyl(d, [0, H.keel(.995), s0[2] + .05], [0, s1[1] + .25, s1[2] - .1], .09, .07, 6, K117.oakD, true);
  const t0 = H.pt(0, 0, 1), t1 = H.pt(0, 1, 1); mbBox(d, 0, (t0[1] + t1[1]) / 2, t0[2] + .02, .14, t1[1] - t0[1] + .3, .14, K117.oakD);
}
function c117DeckMesh(d, H, off, u0, u1, col) {
  const n = 24; for (let i = 0; i < n; i++) { const ua = u0 + (u1 - u0) * i / n, ub = u0 + (u1 - u0) * (i + 1) / n, ba = H.half(ua) * .94, bb = H.half(ub) * .94, ya = H.sheer(ua) - off, yb = H.sheer(ub) - off, za = H.pt(ua, 1, 1)[2], zb = H.pt(ub, 1, 1)[2];
    const strips = 6; for (let k = 0; k < strips; k++) { const xa0 = -ba + 2 * ba * k / strips, xa1 = -ba + 2 * ba * (k + 1) / strips, xb0 = -bb + 2 * bb * k / strips, xb1 = -bb + 2 * bb * (k + 1) / strips;
      mbQuad(d, [xa0, ya, za], [xa1, ya, za], [xb1, yb, zb], [xb0, yb, zb], c117J(col || K117.oakL, .12, i * 3 + k * 11), [0, 1, 0]); } }
}
/* a square sail: a billowed grid hanging from its yard, with the red cross */
function c117Sail(d, cx, top, cz, w, h, belly, cross, lat) {
  mbGrid(d, 10, 8, (u, v) => { const x = (u - .5) * w * (1 - .12 * v), y = top - v * h, b = belly * Math.sin(u * Math.PI) * Math.sin(Math.min(1, v * 1.15) * Math.PI * .5 + .4) * (lat ? 0 : 1); return [cx + x, y, cz - b]; },
    (u, v) => { const cxu = Math.abs(u - .5) < .07 && v > .18 && v < .85, cyv = Math.abs(v - .45) < .06 && u > .22 && u < .78; if (cross && (cxu || cyv)) return K117.red; return c117J(v > .9 ? K117.canvasD : K117.canvas, .05, Math.floor(u * 10)); });
}
function c117Furled(d, cx, y, cz, w) { mbCyl(d, [cx - w / 2, y - .22, cz], [cx + w / 2, y - .22, cz], .17, .17, 8, K117.canvasD, true); for (let k = -2; k <= 2; k++) mbCyl(d, [cx + k * w / 5.5, y - .45, cz], [cx + k * w / 5.5, y, cz], .19, .19, 6, K117.rope); }
function c117Line(d, a, b, r) { mbCyl(d, a, b, r || .022, r || .022, 4, K117.ink); }
function c117Caravel(d, opt) {
  opt = opt || {}; const dark = opt.dark, S0 = opt.scale || 1;
  const H = c117HullFn(14 * S0, 2.3 * S0, 1.55 * S0, 1.0 * S0, .9 * S0, -1.45 * S0, { stemUp: .6 * S0 });
  c117HullMesh(d, H, 34, 12, dark ? { wood: [.2, .15, .11], woodL: [.26, .19, .13], bottom: [.05, .045, .04] } : {});
  c117DeckMesh(d, H, .32 * S0, .02, .97, dark ? [.32, .25, .17] : K117.oakL);
  /* the sterncastle: a raised deck with a rail and a lit stern */
  const zc0 = H.pt(0, 1, 1)[2], zc1 = H.pt(.27, 1, 1)[2], bw = H.half(.12) * 1.86, ys = H.sheer(.1) - .3 * S0, hc = 1.55 * S0;
  mbBox(d, 0, ys + hc / 2, (zc0 + zc1) / 2 - .1, bw, hc, zc0 - zc1, dark ? [.22, .16, .11] : K117.oak);
  mbBox(d, 0, ys + hc + .05, (zc0 + zc1) / 2 - .1, bw + .2, .1, zc0 - zc1 + .2, K117.oakD);
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) mbBox(d, s * (bw / 2 + .05), ys + hc + .38, zc1 + (zc0 - zc1) * (k + .5) / 6, .08, .62, .08, K117.oakD);
  for (const s of [-1, 1]) mbBox(d, s * (bw / 2 + .05), ys + hc + .7, (zc0 + zc1) / 2, .1, .08, zc0 - zc1, K117.oakD);
  for (const s of [-.55, .55]) mbBox(d, s * S0, ys + hc * .55, zc0 + .02, .45 * S0, .5 * S0, .04, [.95, .66, .3]); /* stern windows, lamplit */
  mbBox(d, 0, ys + hc * .55, zc0 + .03, bw * .9, .08, .05, K117.oakD);
  /* the forecastle */
  const zf0 = H.pt(.8, 1, 1)[2], zf1 = H.pt(.95, 1, 1)[2], fw = H.half(.84) * 1.7, yf = H.sheer(.86) - .3 * S0;
  mbBox(d, 0, yf + .45 * S0, (zf0 + zf1) / 2, fw, .9 * S0, zf0 - zf1, dark ? [.22, .16, .11] : K117.oak); mbBox(d, 0, yf + .95 * S0, (zf0 + zf1) / 2, fw + .14, .08, zf0 - zf1 + .1, K117.oakD);
  /* rails along the waist */
  for (const s of [-1, 1]) for (let i = 0; i <= 14; i++) { const u = .27 + (.8 - .27) * i / 14, p = H.pt(u, 1, s); mbBox(d, p[0] * .97, p[1] + .32, p[2], .07, .62, .07, K117.oakD); }
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const u0 = .27 + (.8 - .27) * i / 14, u1 = .27 + (.8 - .27) * (i + 1) / 14, a = H.pt(u0, 1, s), b = H.pt(u1, 1, s); mbCyl(d, [a[0] * .97, a[1] + .64, a[2]], [b[0] * .97, b[1] + .64, b[2]], .045, .045, 4, K117.oakD); }
  /* masts, yards and sails */
  const mast = (u, h, r) => { const p = H.pt(u, 1, 1), y0 = H.keel(u) + .2, top = H.sheer(u) + h; mbCyl(d, [0, y0, p[2]], [0, top, p[2]], r, r * .6, 10, K117.oakD, true); return { z: p[2], top, deck: H.sheer(u) - .32 * S0 }; };
  const MM = mast(.52, 12.5 * S0, .19 * S0), FM = mast(.79, 9 * S0, .15 * S0), ZM = mast(.2, 6.8 * S0, .12 * S0);
  mbCyl(d, [0, MM.top - 1.6 * S0, MM.z], [0, MM.top - .9 * S0, MM.z], .5 * S0, .55 * S0, 10, K117.oak, true); /* the crow's nest */
  const yard = (M, y, w) => mbCyl(d, [-w / 2, y, M.z - .22], [w / 2, y, M.z - .22], .09 * S0, .09 * S0, 6, K117.oakD, true);
  const mainY = MM.top - 2.4 * S0, foreY = FM.top - 1.2 * S0; yard(MM, mainY, 8.2 * S0); yard(FM, foreY, 5.6 * S0);
  /* mizzen lateen yard, slung diagonally */
  const lz0 = ZM.z + 3.2 * S0, lz1 = ZM.z - 3.4 * S0; mbCyl(d, [0, ZM.deck + 1.6 * S0, lz0], [0, ZM.top + 1.4 * S0, lz1], .07 * S0, .05 * S0, 6, K117.oakD);
  /* bowsprit */
  const bp = H.pt(.995, 1, 1); mbCyl(d, [0, bp[1] - .2, bp[2] + 1.2], [0, bp[1] + 1.7 * S0, bp[2] - 4.6 * S0], .13 * S0, .07 * S0, 8, K117.oakD, true);
  /* rudder */
  const rp = H.pt(0, 0, 1); mbBox(d, 0, (H.keel(0) + H.sheer(0)) / 2 - .5, rp[2] + .38, .14, (H.sheer(0) - H.keel(0)) * .8, .7, K117.oakD);
  /* standing rigging: shrouds to the rails and the stays fore and aft */
  for (const M of [MM, FM, ZM]) { const hb = H.half(.5) * .96; for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) c117Line(d, [0, M.top - (M === MM ? 1.7 : .6) * S0, M.z], [s * hb, M.deck + .7, M.z + k * .6 * S0], .018 * S0); }
  c117Line(d, [0, MM.top - .3, MM.z], [0, FM.top - .5, FM.z], .02); c117Line(d, [0, FM.top - .3, FM.z], [0, bp[1] + 1.65 * S0, bp[2] - 4.4 * S0], .02);
  c117Line(d, [0, MM.top - .3, MM.z], [0, ZM.top - .4, ZM.z], .02);
  /* stern lanterns (iron frames; the glass is a glow drawn apart) */
  for (const s of [-1, 1]) { mbBox(d, s * bw * .44, ys + hc + .95, zc0 - .05, .32, .5, .32, K117.iron); mbCyl(d, [s * bw * .44, ys + hc + .7, zc0 - .05], [s * bw * .44, ys + hc + 1.25, zc0 - .05], .03, .03, 4, K117.iron); }
  /* pennant */
  mbQuad(d, [0, MM.top + .05, MM.z], [0, MM.top + .5, MM.z], [0, MM.top + .32, MM.z + 2.4 * S0], [0, MM.top + .24, MM.z + 2.4 * S0], dark ? K117.ink : K117.red);
  /* an anchor at the cathead and coiled rope on deck */
  const ap = H.pt(.9, 1, 1); mbCyl(d, [ap[0] * .95, ap[1] - .1, ap[2]], [ap[0] * 1.02, ap[1] - 1.6, ap[2] - .1], .05, .05, 5, K117.iron); mbCyl(d, [ap[0] * 1.02 - .4, ap[1] - 1.6, ap[2] - .1], [ap[0] * 1.02 + .4, ap[1] - 1.45, ap[2] - .1], .05, .05, 5, K117.iron);
  for (const [u, s] of [[.4, .5], [.62, -.6]]) { const p = H.pt(u, 1, 1); mbCyl(d, [s * S0, H.sheer(u) - .3 * S0, p[2]], [s * S0, H.sheer(u) - .18 * S0, p[2]], .38, .36, 10, K117.rope, true); }
  /* cargo on the waist deck */
  for (const [u, x, w] of [[.36, -.9, .7], [.38, .8, .8], [.66, .9, .6]]) { const p = H.pt(u, 1, 1), y = H.sheer(u) - .32 * S0; mbBox(d, x * S0, y + w / 2, p[2], w, w, w, K117.oak); }
  for (const [u, x] of [[.45, -1.1], [.47, -.6]]) { const p = H.pt(u, 1, 1), y = H.sheer(u) - .32 * S0; mbCyl(d, [x * S0, y, p[2]], [x * S0, y + .8, p[2]], .3, .3, 10, K117.oakL, true); }
  return { H, MM, FM, ZM, mainY, foreY, bw, ys, hc, zc0, lz0, lz1, S0 };
}
function c117CaravelSails(d, R, set, dark) {
  const S0 = R.S0, sailC = dark ? null : true;
  if (set) { c117Sail(d, 0, R.mainY, R.MM.z - .25, 7.9 * S0, 6.4 * S0, 1.4 * S0, sailC); c117Sail(d, 0, R.MM.top - .9 * S0, R.MM.z - .25, 3.2 * S0, 1.4 * S0, .5 * S0, false); c117Sail(d, 0, R.foreY, R.FM.z - .2, 5.4 * S0, 4.6 * S0, 1.0 * S0, false);
    /* the lateen: a triangle on the diagonal yard, filled to leeward */
    mbGrid(d, 8, 6, (u, v) => { const a = [0, R.ZM.deck + 1.6 * S0, R.lz0], b = [0, R.ZM.top + 1.4 * S0, R.lz1], top = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], bot = [0, R.ZM.deck + .6 * S0, R.ZM.z + (R.lz0 - R.ZM.z) * .4];
        const w = v * (1 - u * .85); return [top[0] + .7 * S0 * Math.sin(v * Math.PI) * (1 - u), top[1] + (bot[1] - top[1]) * w, top[2] + (bot[2] - top[2]) * w]; }, (u, v) => c117J(K117.canvas, .05, Math.floor(u * 8) + Math.floor(v * 6) * 9)); }
  else { c117Furled(d, 0, R.mainY, R.MM.z - .25, 7.6 * S0); c117Furled(d, 0, R.foreY, R.FM.z - .2, 5.2 * S0); mbCyl(d, [0, R.ZM.deck + 1.7 * S0, R.lz0 - .1], [0, R.ZM.top + 1.2 * S0, R.lz1 + .3], .13, .1, 6, K117.canvasD); }
  if (dark && set) for (const q of d) {} /* slaver sails are tinted at draw time */
}
/* the longboat: 6 m, three thwarts, four oars drawn apart so they can stroke */
function c117Longboat(d) {
  const H = c117HullFn(6.2, .92, .5, .22, .12, -.38, { stemUp: .52 });
  c117HullMesh(d, H, 18, 7, { wales: [.86], bottom: [.12, .1, .08] });
  for (const u of [.28, .5, .72]) { const p = H.pt(u, 1, 1); mbBox(d, 0, H.sheer(u) - .2, p[2], H.half(u) * 1.85, .06, .26, K117.oakL); }
  c117DeckMesh(d, H, .42, .05, .95, K117.oakD);
  for (const s of [-1, 1]) for (const u of [.36, .62]) { const p = H.pt(u, 1, s); mbBox(d, p[0], p[1] + .07, p[2], .06, .14, .06, K117.oakD); }
  return H;
}
function c117Oar(d) { mbCyl(d, [0, 0, 0], [2.6, 0, 0], .028, .028, 5, K117.oakL, true); mbBox(d, 2.85, 0, 0, .55, .02, .14, K117.oakL); }
/* the wagon: a box bed on four spoked wheels under a hooped canvas cover, a lantern on the front bow */
function c117Wagon(d) {
  mbBox(d, 0, .85, 0, 1.25, .42, 3.2, K117.oak); mbBox(d, 0, .64, 0, 1.3, .06, 3.3, K117.oakD);
  for (const s of [-1, 1]) for (const z of [-1.15, 1.15]) { const r = z < 0 ? .5 : .6, c = [s * .74, r, z]; mbCyl(d, [c[0] - .06 * s, r, z], [c[0] + .06 * s, r, z], r, r, 14, K117.oakD, false);
    mbCyl(d, [c[0] - .07 * s, r, z], [c[0] + .07 * s, r, z], .1, .1, 8, K117.iron, true); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832; mbCyl(d, [c[0], r, z], [c[0], r + Math.sin(a) * r * .92, z + Math.cos(a) * r * .92], .025, .025, 4, K117.oak); } }
  mbCyl(d, [0, .55, -1.6], [0, .5, -3.6], .05, .05, 5, K117.oakD, true);
  mbGrid(d, 12, 10, (u, v) => { const a = (v - .5) * Math.PI, z = -1.55 + u * 3.1, sag = (Math.abs(Math.sin(u * 5 * Math.PI)) * .035); return [Math.sin(a) * (.68 - sag), 1.06 + Math.cos(a) * (.95 - sag), z]; }, (u, v, i) => c117J(K117.canvas, .1, i * 3 + Math.floor(v * 10)));
  for (let k = 0; k <= 4; k++) { const z = -1.55 + k * 3.1 / 4; for (let i = 0; i < 8; i++) { const a0 = (i / 8 - .5) * Math.PI, a1 = ((i + 1) / 8 - .5) * Math.PI; mbCyl(d, [Math.sin(a0) * .7, 1.06 + Math.cos(a0) * .97, z], [Math.sin(a1) * .7, 1.06 + Math.cos(a1) * .97, z], .02, .02, 4, K117.oakD); } }
  mbCyl(d, [0, 2.0, -1.55], [0, 2.3, -1.8], .02, .02, 4, K117.iron); mbBox(d, 0, 2.15, -1.85, .16, .24, .16, K117.iron);
  for (let k = 0; k < 3; k++) mbBox(d, (k - 1) * .35, 1.2, .9 - k * .4, .32, .3, .36, k % 2 ? K117.straw : K117.oakL); /* bundles inside */
}
/* the inn: a table with the gold, the purse, the charter, the seal and a candle; plain walls and a shuttered window */
function c117Inn(d) {
  mbBox(d, 0, -.05, 0, 7, .1, 6, [.3, .24, .18]); for (let i = 0; i < 14; i++) mbBox(d, -3.5 + .25 + i * .5, .005, 0, .48, .02, 6, c117J([.36, .27, .18], .15, i));
  for (const [x, z, w, dd] of [[0, -3, 7, .2], [0, 3, 7, .2], [-3.5, 0, .2, 6], [3.5, 0, .2, 6]]) mbBox(d, x, 1.6, z, w, 3.2, dd, [.55, .47, .37]);
  for (let i = 0; i < 5; i++) mbBox(d, -3 + i * 1.5, 3.1, 0, .22, .25, 6, K117.oakD);
  mbBox(d, 3.38, 1.8, -.6, .06, 1.1, .9, [.16, .12, .1]); for (const s of [-1, 1]) mbBox(d, 3.34, 1.8, -.6 + s * .5, .08, 1.15, .45, K117.oakD, s * .25); /* window, shutters ajar */
  mbBox(d, 0, .76, 0, 1.9, .07, 1.1, K117.oakL); for (const x of [-.85, .85]) for (const z of [-.45, .45]) mbBox(d, x, .37, z, .08, .74, .08, K117.oakD);
  mbBox(d, 0, .45, .95, 1.6, .06, .32, K117.oak); for (const x of [-.7, .7]) mbBox(d, x, .22, .95, .07, .44, .07, K117.oakD); /* bench */
  mbBox(d, 0, .45, -.95, 1.6, .06, .32, K117.oak); for (const x of [-.7, .7]) mbBox(d, x, .22, -.95, .07, .44, .07, K117.oakD);
  /* gold on the table: a spill of coins and a stack */
  for (let i = 0; i < 46; i++) { const a = c117H(i, 3, 1) * 6.28, r = Math.sqrt(c117H(i, 5, 2)) * .2, x = -.15 + Math.cos(a) * r, z = .05 + Math.sin(a) * r * .7, y = .8 + c117H(i, 7, 3) * .012;
    mbCyl(d, [x, y, z], [x + .002, y + .004, z], .016, .016, 9, c117J(K117.gold, .12, i), true); }
  for (let i = 0; i < 9; i++) mbCyl(d, [.12, .8 + i * .005, -.12], [.12, .8 + i * .005 + .004, -.12], .016, .016, 9, c117J(K117.gold, .1, i + 60), true);
  mbEll(d, [-.42, .86, -.15], [.09, .08, .08], K117.leather, 7, .12, 4); mbCyl(d, [-.42, .92, -.15], [-.42, .97, -.15], .03, .045, 6, K117.leather); mbCyl(d, [-.42, .945, -.15], [-.37, .955, -.1], .006, .006, 4, K117.rope);
  /* the charter and the seal */
  mbBox(d, .45, .8, .28, .3, .004, .4, K117.paper, .12); for (let i = 0; i < 9; i++) mbBox(d, .45 + Math.sin(.12) * (i - 4) * .035, .803, .28 - .14 + i * .03, .2, .002, .006, K117.ink, .12);
  mbCyl(d, [.5, .802, .44], [.5, .812, .44], .025, .025, 10, K117.wax, true);
  mbCyl(d, [.72, .8, -.05], [.72, .86, -.05], .03, .035, 8, [.08, .07, .07], true); mbCyl(d, [.72, .85, -.05], [.66, 1.04, .05], .004, .003, 4, [.86, .84, .8]);
  mbQuad(d, [.69, .94, -.0], [.68, .96, .01], [.645, 1.05, .07], [.65, 1.04, .06], [.9, .88, .84]);
  mbCyl(d, [-.6, .8, .2], [-.6, .83, .2], .05, .045, 10, K117.brass, true); mbCyl(d, [-.6, .83, .2], [-.6, .98, .2], .016, .016, 8, [.9, .86, .72], true);
  /* a jug and two cups */
  mbCyl(d, [.25, .8, -.38], [.25, .98, -.38], .07, .055, 10, [.55, .32, .2], true); mbCyl(d, [-.1, .8, -.35], [-.1, .88, -.35], .035, .04, 8, [.5, .42, .32], true);
}
function c117Hold(d) {
  /* the ship's hold: ribs, ceiling planks curving up to deck beams, a hatch of moonlight, a lantern, the sea chest, crates, sacks */
  const L = 9, W = 4.4, Hh = 2.6;
  mbGrid(d, 14, 10, (u, v) => { const a = (v - .5) * Math.PI * .92, z = -L / 2 + u * L; return [Math.sin(a) * W / 2, Hh * .45 - Math.cos(a) * Hh * .45 + (Math.abs(v - .5) > .4 ? (Math.abs(v - .5) - .4) * 8 : 0), z]; }, (u, v, i, j) => c117J(j % 2 ? K117.oak : K117.oakL, .16, i * 5 + j), true);
  for (let i = 0; i <= 12; i++) { const z = -L / 2 + i * L / 12; for (let k = 0; k < 10; k++) { const a0 = (k / 10 - .5) * Math.PI * .92, a1 = ((k + 1) / 10 - .5) * Math.PI * .92;
      mbCyl(d, [Math.sin(a0) * (W / 2 - .06), Hh * .45 - Math.cos(a0) * Hh * .45 + .02, z], [Math.sin(a1) * (W / 2 - .06), Hh * .45 - Math.cos(a1) * Hh * .45 + .02, z], .07, .07, 5, K117.oakD); } }
  mbBox(d, 0, .12, 0, W * .62, .06, L, K117.oakL); for (let i = 0; i < 6; i++) mbBox(d, -W * .3 + i * W * .12, .155, 0, .02, .01, L, K117.oakD);
  mbBox(d, 0, Hh + .05, 0, W, .1, L, K117.oak); for (let i = 0; i <= 8; i++) mbBox(d, 0, Hh - .08, -L / 2 + i * L / 8, W, .16, .2, K117.oakD);
  mbBox(d, 0, Hh + .02, 1.2, 1.0, .14, 1.1, [.06, .07, .09]); /* the hatch, a dark square in the deck */
  for (const z of [-L / 2, L / 2]) mbBox(d, 0, Hh / 2, z, W, Hh + .3, .15, K117.oakD);
  mbCyl(d, [0, .1, -1.6], [0, Hh + .1, -1.6], .2, .18, 10, K117.oakD, true); /* the mast step */
  for (const [x, z, w, h] of [[-1.4, -3.2, .8, .7], [-1.35, -2.4, .7, .6], [-1.2, -3.0, .6, .5], [-1.45, 3.5, .7, .7], [-1.35, 2.75, .8, .55]]) mbBox(d, x, .15 + h / 2, z, w, h, w * .9, c117J(K117.oak, .2, x * 9 + z), c117H(x * 10, z * 10, 1) * .4);
  for (const [x, z] of [[1.5, -3.4], [1.55, -2.6], [1.55, -1.8]]) { mbCyl(d, [x, .16, z], [x, 1.0, z], .3, .3, 10, K117.oakL, true); mbCyl(d, [x, .3, z], [x, .32, z], .315, .315, 10, K117.iron); mbCyl(d, [x, .84, z], [x, .86, z], .315, .315, 10, K117.iron); }
  for (const [x, z] of [[-1.5, 1.2], [-1.4, 1.75], [-1.15, 1.45]]) mbEll(d, [x, .42, z], [.3, .26, .34], K117.straw, 6, .25, x * 7 + z);
  for (const [x, z] of [[1.4, -.6], [1.5, .3]]) mbCyl(d, [x, .17, z], [x, .34, z], .34, .32, 10, K117.rope, true);
}
/* the sea chest: an iron-bound box; the lid is its own mesh hinged at the back edge */
function c117Chest(d) { mbBox(d, 0, .25, 0, 1.0, .5, .58, K117.oak); for (const x of [-.4, 0, .4]) mbBox(d, x, .25, 0, .06, .52, .6, K117.iron); mbBox(d, 0, .4, -.3, .14, .14, .03, K117.brass);
  for (let i = 0; i < 70; i++) { const x = (c117H(i, 1, 9) - .5) * .85, z = (c117H(i, 2, 9) - .5) * .45, y = .42 + c117H(i, 3, 9) * .06; mbCyl(d, [x, y, z], [x + .003, y + .005, z], .02, .02, 7, c117J(K117.gold, .14, i), true); } }
function c117ChestLid(d) { mbBox(d, 0, .07, .29, 1.02, .14, .6, K117.oak); for (const x of [-.4, 0, .4]) mbBox(d, x, .07, .29, .06, .16, .62, K117.iron); }
function c117Lantern(d) { mbBox(d, 0, .18, 0, .2, .3, .2, K117.iron); for (const [x, z] of [[-.1, -.1], [.1, -.1], [-.1, .1], [.1, .1]]) mbCyl(d, [x, 0, z], [x, .36, z], .012, .012, 4, K117.iron); mbCyl(d, [0, .34, 0], [0, .44, 0], .11, .02, 8, K117.iron, true); mbCyl(d, [0, .44, 0], [0, .62, 0], .01, .01, 4, K117.iron); }
function c117Glow(d, r) { mbEll(d, [0, 0, 0], [r, r * 1.25, r], [1, 1, 1], 8, 0); }
function c117Flame(d) { mbCyl(d, [0, 0, 0], [0, .1, 0], .03, .0, 8, [1, 1, 1], true); mbEll(d, [0, .03, 0], [.03, .045, .03], [1, 1, 1], 6, 0); }
/* the cabin: plank walls, a beam, a small stern window full of night, a chest and a candle */
function c117Cabin(d) {
  mbBox(d, 0, -.05, 0, 4, .1, 3.4, [.27, .2, .14]); for (let i = 0; i < 8; i++) mbBox(d, -2 + .25 + i * .5, .005, 0, .48, .02, 3.4, c117J([.33, .24, .16], .15, i + 40));
  for (const [x, z, w, dd] of [[0, -1.7, 4, .12], [0, 1.7, 4, .12], [-2, 0, .12, 3.4], [2, 0, .12, 3.4]]) { mbBox(d, x, 1.1, z, w, 2.2, dd, K117.oak); }
  for (let i = 0; i < 10; i++) mbBox(d, -1.94, .1 + i * .22, 0, .02, .02, 3.4, K117.oakD);
  mbBox(d, 0, 2.15, 0, 4, .1, 3.4, K117.oakD); for (let i = 0; i < 4; i++) mbBox(d, -1.5 + i, 2.05, 0, .16, .14, 3.4, K117.oakD);
  mbBox(d, 1.94, 1.35, .3, .04, .55, .7, [.1, .14, .24]); mbBox(d, 1.92, 1.35, .3, .06, .06, .74, K117.oakD); mbBox(d, 1.92, 1.35, .3, .06, .58, .06, K117.oakD);
  mbBox(d, .2, .3, -.9, 1.1, .6, .62, K117.oakD); mbBox(d, .2, .62, -.9, 1.14, .06, .66, K117.oak); for (const x of [-.25, .65]) mbBox(d, .2 + x - .2, .3, -.9, .05, .62, .64, K117.iron);
  mbCyl(d, [-.1, .65, -.95], [-.1, .68, -.95], .045, .04, 10, K117.brass, true); mbCyl(d, [-.1, .68, -.95], [-.1, .8, -.95], .014, .014, 8, [.9, .86, .72], true);
  mbBox(d, -1.2, .45, .9, .9, .5, 1.8, K117.oak); mbBox(d, -1.2, .72, .9, .82, .08, 1.7, K117.canvasD); /* a bunk */
}
/* Castile at night: a rutted road between dark fields, a hedge and a few dark trees */
function c117Road(d) {
  const N = 40, Sz = 90, h = (x, z) => .25 * Math.sin(x * .09 + 1) * Math.cos(z * .07) + .15 * Math.sin(x * .3 + z * .21) + (Math.abs(x) < 2.6 ? -.12 : 0) + Math.max(0, Math.abs(x) - 18) * .05;
  mbGrid(d, N, N, (u, v) => { const x = (u - .5) * Sz, z = (v - .5) * Sz; return [x, h(x, z), z]; }, (u, v, i, j) => { const x = (u - .5) * Sz; if (Math.abs(x) < 2.4) return c117J(K117.mud, .2, i * 7 + j); if (Math.abs(x) < 3.2) return c117J([.27, .25, .15], .2, i + j); return c117J(K117.grassN, .3, i * 3 + j * 5); }, true);
  for (let i = 0; i < 46; i++) { const z = -44 + i * 2, w = c117H(i, 1, 2) * .1; for (const x of [-1.05, 1.05]) mbBox(d, x + w, .02, z, .22, .04, 2.05, K117.mudW, 0, 0, 0, i * 3); }
  for (let i = 0; i < 30; i++) { const z = -44 + i * 3 + c117H(i, 3, 1) * 2, s = i % 2 ? -1 : 1, x = s * (7 + c117H(i, 9, 2) * 1.5); mbEll(d, [x, .55, z], [.9 + c117H(i, 4, 4) * .5, .6, 1.4], [.1, .14, .08], 6, .4, i); }
  for (let i = 0; i < 9; i++) { const s = i % 2 ? -1 : 1, x = s * (9 + c117H(i, 8, 1) * 10), z = -40 + i * 10; mbCyl(d, [x, 0, z], [x, 3.4, z], .22, .14, 6, [.14, .1, .08], true);
    for (let k = 0; k < 5; k++) mbEll(d, [x + (c117H(i, k, 1) - .5) * 2.4, 3.6 + c117H(i, k, 2) * 2.2, z + (c117H(i, k, 3) - .5) * 2.4], [1.5, 1.2, 1.5], [.09, .12, .08], 6, .5, i * 9 + k); }
  for (let i = 0; i < 12; i++) mbCyl(d, [-3.4, 0, -30 + i * 5], [-3.4, 1.1, -30 + i * 5], .06, .05, 5, [.2, .15, .1], true); mbCyl(d, [-3.4, .9, -30], [-3.4, .9, 25], .03, .03, 4, [.2, .15, .1]);
}
/* Gil's fire: a ring of stones, crossed logs, embers, a log seat */
function c117Camp(d) {
  mbEll(d, [0, -.2, 0], [7, .3, 7], [.2, .17, .12], 10, .2, 2); mbBox(d, 0, -.3, 0, 140, .2, 140, [.1, .12, .08]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; mbEll(d, [Math.cos(a) * .55, .08, Math.sin(a) * .55], [.13, .1, .12], K117.stoneD, 5, .3, i); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * 3.14 + .3; mbCyl(d, [Math.cos(a) * .45, .06, Math.sin(a) * .45], [-Math.cos(a) * .2, .32, -Math.sin(a) * .2], .06, .05, 6, [.15, .1, .07], true); }
  mbEll(d, [0, .05, 0], [.32, .06, .32], [.6, .2, .08], 6, .4, 7);
  mbCyl(d, [-1.6, .2, .3], [-1.4, .22, -.9], .2, .2, 8, [.3, .2, .12], true); mbCyl(d, [1.3, .2, 1.1], [1.7, .2, -.1], .18, .18, 8, [.3, .2, .12], true);
  for (let i = 0; i < 6; i++) { const a = i * 1.1; mbEll(d, [Math.cos(a) * 5, .7, Math.sin(a) * 5], [1.2, 1.1, 1.2], [.1, .13, .08], 6, .5, i); }
}
/* a beach crowd's hut or two for set dressing is not needed: the island is real. Small things: a hat, a headscarf, a cup, a quill in hand */
function c117Hat(d) { mbCyl(d, [0, 0, 0], [0, .02, 0], .3, .3, 12, [.18, .13, .1], true); mbCyl(d, [0, .02, 0], [0, .14, 0], .13, .11, 10, [.18, .13, .1], true); mbCyl(d, [0, .03, 0], [0, .05, 0], .135, .135, 10, [.4, .12, .08]); }
function c117Cup(d) { mbCyl(d, [0, 0, 0], [0, .1, 0], .04, .05, 8, [.5, .38, .25], true); }
function c117Knife(d) { mbBox(d, 0, 0, 0, .025, .1, .03, K117.oakD); mbBox(d, 0, .11, 0, .01, .13, .025, [.7, .7, .72]); }
function c117Stick(d) { mbCyl(d, [0, 0, 0], [0, .3, 0], .018, .014, 5, K117.oakL, true); }
function c117Quill(d) { mbCyl(d, [0, 0, 0], [0, .2, 0], .004, .003, 4, [.86, .84, .8]); mbQuad(d, [0, .06, 0], [.012, .08, 0], [.02, .2, 0], [0, .21, 0], [.9, .88, .84]); }
function c117Book(d) { mbBox(d, 0, 0, 0, .3, .03, .22, K117.leather); mbBox(d, 0, .02, 0, .28, .02, .2, K117.paper); }
function c117Paper(d) { mbBox(d, 0, 0, 0, .22, .003, .3, K117.paper); for (let i = 0; i < 7; i++) mbBox(d, 0, .002, -.11 + i * .033, .16, .002, .005, K117.ink); }
function c117CoinOne() {} /* 1.10.2: replaced; the working version is at 041-outlaw-v119-1.js:577 */
const C117_BUILD = {
  caravel: d => { C117.R = c117Caravel(d); }, caravelSet: d => { c117CaravelSails(d, C117.R || c117Caravel([]), true); }, caravelFurl: d => { c117CaravelSails(d, C117.R || c117Caravel([]), false); },
  slaver: d => { C117.RS = c117Caravel(d, { dark: true, scale: .8 }); }, slaverSet: d => { c117CaravelSails(d, C117.RS || c117Caravel([], { dark: true, scale: .8 }), true, true); }, slaverFurl: d => { c117CaravelSails(d, C117.RS || c117Caravel([], { dark: true, scale: .8 }), false, true); },
  longboat: d => { C117.LB = c117Longboat(d); }, oar: c117Oar, wagon: c117Wagon, inn: c117Inn, hold: c117Hold, chest: c117Chest, lid: c117ChestLid, lantern: c117Lantern,
  glow: d => c117Glow(d, .16), glowS: d => c117Glow(d, .045), glowL: d => c117Glow(d, .7), flame: c117Flame, cabin: c117Cabin, road: c117Road, camp: c117Camp,
  stool: d => { mbBox(d, 0, .44, 0, .46, .06, .4, K117.oak); for (const [x, z] of [[-.18, -.15], [.18, -.15], [-.18, .15], [.18, .15]]) mbBox(d, x, .21, z, .06, .42, .06, K117.oakD); }, hat: c117Hat, scarf: d => { mbEll(d, [0, .02, .015], [.152, .16, .158], [1, 1, 1], 8, .05, 5); mbCyl(d, [0, -.06, .1], [0, -.24, .2], .1, .05, 6, [1, 1, 1]); }, cup: c117Cup, knife: c117Knife, stick: c117Stick, quill: c117Quill, book: c117Book, paper: c117Paper, coin: d => c117CoinOne(d, false), coinRed: d => c117CoinOne(d, true),
  fireBig: d => { for (let i = 0; i < 5; i++) { const a = i * 1.26; mbCyl(d, [Math.cos(a) * .08, 0, Math.sin(a) * .08], [Math.cos(a) * .03, .55 + (i % 2) * .2, Math.sin(a) * .03], .14, 0, 7, [1, 1, 1], true); } mbEll(d, [0, .12, 0], [.24, .16, .24], [1, 1, 1], 6, 0); }
};
function c117Build(name) { const f = C117_BUILD[name]; if (!f) return false; if (name.indexOf('caravel') === 0 && name !== 'caravel' && !C117.M.caravel) c117Build('caravel');
  if (name.indexOf('slaver') === 0 && name !== 'slaver' && !C117.M.slaver) c117Build('slaver'); const d = []; try { f(d); } catch (err) { logErr?.(err && err.message, 'cinema117:' + name); return false; } if (!d.length) return false; c117Upload(name, d); return true; }
/* ---------- 3. actors ---------- */
/* An actor: { who:'player'|'Gil'|'Willa'|..., dna, age, ok, x,y,z, yaw, pose, k, mvf, anim, look, held:{m, hand:'r'|'l', off, rot} , hat, scarf }.
   Poses (final rig convention: arms and forearms forward-positive, spine and head forward-negative, legs [lHip,lKnee,rHip,rKnee]). */
function c117Dna(who) {
  if (who === 'player') return { dna: playerDNA(), age: (typeof FAM !== 'undefined' && FAM.age) || 30 };
  const e = c117Ent(who); if (e) { try { return { dna: dnaOf(e), age: e.v.age ?? 30, e }; } catch (_) {} }
  const sex = { 'Inés': 'f', 'Willa': 'f', 'Mira': 'f', 'Woman': 'f', 'Child': 'f' }[who] || 'm';
  if (!C117.dna[who]) { try { C117.dna[who] = randomDNA(sex); } catch (_) { C117.dna[who] = playerDNA(); } }
  return { dna: C117.dna[who], age: who === 'Child' ? 9 : who === 'Gil' ? 46 : 32 };
}
function c117Ent(who) {
  try { if (who === 'Willa') { const id = CAMP70.cast && CAMP70.cast['Willa Reed']; if (id != null) { const e = villagers().find(q => uid68(q) === id); if (e) return e; } return villagers().find(q => q.v && /^Willa/.test(q.v.name || '')) || null; }
    return villagers().find(q => !q.dead && q.v && q.v.name === who) || null; } catch (_) { return null; }
}
const C117_POSE = {
  sit: (A, D) => { A.P0[0] = .47; A.P0[1] = 0; A.legs = [1.5, -1.5, 1.45, -1.42]; A.T1[0] = -.06; },
  write: (A, D, k, t) => { C117_POSE.sit(A, D); A.la = .75; A.lf = 1.25; A.lz = -.12; A.ra = .72 + Math.sin(t * 2.6) * .04; A.rf = 1.3 + Math.sin(t * 4.1) * .06; A.rz = .16; A.T1[0] = -.26; A.H1[0] = -.38; },
  whittle: (A, D, k, t) => { C117_POSE.sit(A, D); const s = Math.sin(t * 5.5); A.la = .62; A.lf = 1.45; A.lz = -.18; A.ra = .5 + .12 * s; A.rf = 1.25 + .2 * s; A.rz = .18; A.T1[0] = -.3; A.H1[0] = -.42; },
  cup: (A, D, k, t) => { C117_POSE.sit(A, D); const ph = (t * .22) % 1, lift = Math.max(0, Math.sin(Math.min(1, ph / .35) * Math.PI)); A.la = .55; A.lf = .55; A.lz = -.05; A.ra = .55 + .75 * lift; A.rf = 1.1 + 1.05 * lift; A.rz = .2 + .1 * lift; A.H1[0] = -.08 + .22 * lift; A.T1[0] = -.12; },
  talkSit: (A, D, k, t) => { C117_POSE.sit(A, D); A.la = .5; A.lf = .6; A.ra = .7 + Math.sin(t * 2.2) * .25; A.rf = .9 + Math.sin(t * 3.1) * .25; A.rz = .1; A.T1[0] = -.15; A.H1[1] = Math.sin(t * .8) * .12; },
  row: (A, D, k, t) => { C117_POSE.sit(A, D); const s = Math.sin(t * 2.4); A.la = A.ra = .95 + .35 * s; A.lf = A.rf = .55 - .45 * s; A.lz = -.08; A.rz = .08; A.T1[0] = -.08 - .28 * s; A.H1[0] = .05 + .1 * s; },
  fold: (A, D, k, t) => { A.legs = [0, 0, .04, -.02]; A.la = .62; A.ra = .55; A.lf = 1.75; A.rf = 1.85; A.lz = -.7; A.rz = .7; A.T1[0] = .04; A.H1[0] = .04; },
  reach: (A, D, k) => { const e = Math.min(1, k * 1.6); A.ra = .4 + .75 * e; A.rf = .35 + .2 * (1 - e); A.rz = .12; A.T1[0] = -.08 - .25 * e; A.H1[0] = -.25 * e; },
  coin: (A, D, k, t) => { C117_POSE.sit(A, D); const e = Math.min(1, k * 1.4), up = Math.max(0, Math.min(1, (k - .45) / .35)); A.ra = .75 + .2 * e + .55 * up; A.rf = .6 + .9 * up; A.rz = .2; A.la = .7; A.lf = 1.05; A.lz = -.1; A.T1[0] = -.24; A.H1[0] = -.35 + .15 * up; },
  thumb: (A, D, k) => { C117_POSE.sit(A, D); const p = Math.max(0, Math.min(1, (k - .3) / .2)) * (k > .75 ? Math.max(0, 1 - (k - .75) / .2) : 1); A.ra = .95 - .12 * p; A.rf = .7 + .2 * p; A.rz = .1; A.la = .7; A.lf = 1.15; A.lz = -.15; A.T1[0] = -.3 - .06 * p; A.H1[0] = -.42; },
  lid: (A, D, k) => { const e = Math.min(1, k * 1.5); A.P0[0] = D.legLen * .72; A.legs = [.55, -1.0, .2, -.45]; A.T1[0] = -.55 - .1 * e; A.la = A.ra = 1.15 - .25 * e; A.lf = A.rf = .25; A.lz = -.1; A.rz = .1; A.H1[0] = -.3; },
  place: (A, D, k) => { const e = Math.max(0, Math.min(1, (k - .2) / .4)); A.ra = .5 + .55 * e; A.rf = .5 - .2 * e; A.rz = .1; A.T1[0] = -.1 - .25 * e; A.H1[0] = -.35 * e - .1; },
  step: (A, D, k) => { const e = Math.max(0, Math.min(1, (k - .3) / .35)); A.P0[0] = D.legLen * (.86 + .08 * e); A.legs = [.95 - .8 * e, -1.25 + 1.1 * e, .3, -.55 + .3 * e]; A.T1[0] = -.15; A.la = .35; A.ra = -.2; A.lf = A.rf = .4; },
  watch: (A, D, k, t) => { A.la = A.ra = .08; A.lf = A.rf = .3 + Math.sin(t * .7) * .02; A.lz = .04; A.rz = -.04; A.H1[0] = .08; },
  hold: (A, D, k, t) => { A.ra = .35; A.rf = 1.2; A.rz = .12; },
  point: (A, D) => { A.ra = 1.35; A.rf = .1; A.rz = -.05; },
  stand: () => {},
  kneel: (A, D) => { A.P0[0] = D.legLen * .55; A.legs = [.35, -2.3, 1.55, -1.6]; A.T1[0] = -.1; },
  grieve: (A, D, k, t) => { C117_POSE.kneel(A, D); A.la = A.ra = 1.2; A.lf = A.rf = 2.2; A.lz = -.25; A.rz = .25; A.T1[0] = -.55; A.H1[0] = -.55 + Math.sin(t * 1.3) * .04; },
  pray: (A, D, k, t) => { C117_POSE.kneel(A, D); A.la = A.ra = .65; A.lf = A.rf = 1.7; A.lz = -.3; A.rz = .3; A.H1[0] = -.35; },
  lie: (A, D) => { A.P0[0] = .18; A.P0[1] = -1.52; A.legs = [.05, -.1, -.05, -.05]; A.la = .2; A.ra = .1; A.lf = A.rf = .3; A.H1[0] = 0; },
  carry: (A, D) => { A.la = A.ra = .9; A.lf = A.rf = .9; A.lz = -.1; A.rz = .1; A.T1[0] = .06; },
  wave: (A, D, k, t) => { A.ra = 2.5; A.rf = .3 + .25 * Math.sin(t * 7); A.rz = -.3; },
  oath: (A, D) => { A.ra = 1.4; A.rf = 1.6; A.rz = .2; A.la = .1; A.lf = .3; A.H1[0] = .05; }
};
HH.on('poseBones:pose', function (A, D, dn, o) { if (!o || !o.pose117) return; const f = C117_POSE[o.pose117]; if (!f) return;
  try { f(A, D, o.k117 || 0, A.t || 0); if (o.look117 != null) A.H1[1] = o.look117; if (o.tilt117 != null) A.H1[0] += o.tilt117; } catch (_) {} }, { id: 'claudeA-cinema117-pose', owner: 'claudeA', order: 9000 });
/* the hand: a simple forward chain from the pose's own angles (shoulder pitch, elbow bend, torso lean, sitting height) */

function c117DrawActors(L) {
  if (!C117.cast.length && !(C117.horses && C117.horses.length)) return; const F = HU.frame || {}, sk = (L && L.sk) || F.sk || skyState(), t = c117Now(), st = C117.stage || {};
  const LL = { vp: mVP, sc: sk.sc, lvl: sk.lvl, amb: st.amb != null ? st.amb : (L && L.amb) ?? F.amb ?? .4, sunF: st.sunF != null ? st.sunF : 1, bl: st.bl || 0, fogNear: st.deck16?.near || (L && L.fogNear) || F.fogNear || 60, fogFar: st.deck16?.far || (L && L.fogFar) || F.fogFar || 160, fogCol: (L && L.fogCol) || F.fogCol || sk.hor, a: 1 };
  const res = HU.res; HU.res = Math.max(1.3, HU.res || 1); const att = [];
  for (const a of C117.cast) { if (!a.dna) continue;
    // All ten memory actors keep their marks. Only skin bodies in the lens.
    if(st.marine16&&!frusSphere(a.x,a.y+.84,a.z,1.66))continue;
    const o = { pose117: a.pose, noGround118: !!a.airborne, k117: a.k || 0, look117: a.look, tilt117: a.tilt, corpse63: a.corpse16 ? true : undefined, chase16: !!a.chase16, spd: a.spd ?? (a.mvf ? 1.2 : 0), talk: !!a.talk, face: a.face || undefined, wave: false }; if (a.held) o.held16 = a.held; if (a.swimmer16) o.swimmer16 = a.swimmer16; /* 055zzzzw: the hand that holds it closes on it */
    if(a.eyes16){
      if(S.viewmodel===false)continue;
      o.eyes16=true;
      const native=a.dna.castId==='orig.lisuna'?LISUNA_BODY.ready:a.dna.castId==='pc.founder'&&ALVARO_MESH.ready;
      if(!native)o.armsOnly63=true;
    }
    if (a.grip16) o.grip16 = a.grip16; if (a.fight) o.fight = a.fight; if (a.pale) o.pale = typeof a.pale === 'object' ? a.pale : { uid: 117, k: ['tilt', 'reach'] };
    try { drawHumanMesh(a.dna, a.age, a.ok || 'everyday', a.eff || null, a.x, a.y, a.z, a.yaw || 0, a.anim || 0, a.mvf || 0, t + (a.seed || 0), o, LL); } catch (err) { logErr?.(err && err.message, 'cinema117 actor ' + a.who); continue; }
    /* what the hands hold and what the head wears ride the drawn bones (rig97: 2 head, 19 left hand, 21 right hand) */
    const B = HU.bones, bm = i => B && B.length >= (i + 1) * 16 ? Float32Array.from(B.subarray(i * 16, i * 16 + 16)) : null;
    if (a.held) for (const h of [].concat(a.held)) { const m = bm(h.bone != null ? h.bone : h.belt ? 0 : h.hand === 'l' ? 19 : 21); if (!m) continue; const o2 = h.off || [0, 0, 0]; let M = mM(m, mT(o2[0], o2[1], o2[2])); if (h.rot) M = mM(M, mRx(h.rot[0] || 0), mRy(h.rot[1] || 0), mRz(h.rot[2] || 0)); if (h.s) M = mM(M, mS(h.s, h.s, h.s));
      // Keep liquid vessels upright while following the animated palm. The
      // vertical offset locates the grip on a handle or under a bowl.
      if (h.upright) M = c117TRS(M[12], M[13] - (h.grip || 0), M[14], a.yaw, 0, 0, h.s);
      att.push({ m: h.m, M, tint: h.tint }); if (h.glow) { const p = c117Pt(M, [0, h.glow.dy || .18, 0]); att.push({ m: 'glow', M: c117TRS(p[0], p[1], p[2], 0, 0, 0, h.glow.s || 1), add: true, tint: h.glow.c || K117.glass, a: .5 }); } }
    if (!a.eyes16 && (a.hat || a.scarf)) { const m = bm(2); if (m) { const D = a._D || (a._D = bodyDims(a.dna, a.age)); att.push({ m: a.scarf ? 'scarf' : 'hat', M: mM(m, mT(0, D.headH * (a.scarf ? .5 : .82), a.scarf ? .0 : -.01)), tint: a.scarfC }); } } }
  HU.res = res;
  if (C117.horses && C117.horses.length) for (const h of C117.horses) { try { drawHorse(h); } catch (_) {} }
  if (att.length) { const keep = C117.q; C117.q = att; try { c117Draw(L); } finally { C117.q = keep; } }
  try { restoreProgE(); } catch (_) {}
}
/* an actor in the cast list for this frame; held things and hats are queued as SET117 meshes */
function c117Cast(who, x, y, z, yaw, pose, o) {
  const d = c117Dna(who); const a = Object.assign({ who, dna: d.dna, age: d.age, x, y, z, yaw, pose, k: 0 }, o || {}); C117.cast.push(a);
  if (a.hide !== false && d.e) C117.hid.push(d.e);
  return a;
}
/* ---------- 4. stages: the frame override (time, weather, duplicates), queued every render ---------- */
function c117Light(x, y, z, r, c, i, fl) { (C117.lights || (C117.lights = [])).push({ x, y, z, r, c, i: i * (fl ? (.86 + .14 * Math.sin(c117Now() * 13 + x * 3) * Math.sin(c117Now() * 7.3 + z)) : 1), ph: x }); }
HH.on('light116:lights', function (list) { if (C117.lights && C117.lights.length) { if (C117.stage && C117.stage.only) return C117.lights.slice(); for (const l of C117.lights) list.unshift(l); } return list; }, { id: 'claudeA-cinema117-lights', owner: 'claudeA' });
HH.on('light116:center', function (c) { const st = C117.stage; if (st && st.centre) return st.centre; return c; }, { id: 'claudeA-cinema117-centre', owner: 'claudeA' });
HH.on('light116:shadow', function (M, PK) { try { c117Shadow(M, PK); c117ActorShadow(M); } catch (_) {} }, { id: 'claudeA-cinema117-shadow', owner: 'claudeA' });
let c117ShM = null; const c117DollAt = a => c117Doll(c117ShM, a);
function c117ActorShadow(M) { c117ShM = M; if (!C117.cast.length || HH.bodyShadow16 && HH.bodyShadow16.draw(M, c117DollAt)) return; for (const a of C117.cast) c117Doll(M, a); }
function c117Doll(M, one) { const dp = C117.dprog; if (!dp || dp.fail) return; if (!C117.M.pcap) { const d = []; mbEll(d, [0, 1.0, 0], [.2, .5, .14], [1, 1, 1], 6); mbEll(d, [0, 1.62, 0], [.11, .13, .11], [1, 1, 1], 5); mbCyl(d, [-.09, 0, 0], [-.09, .6, 0], .07, .08, 5, [1, 1, 1]); mbCyl(d, [.09, 0, 0], [.09, .6, 0], .07, .08, 5, [1, 1, 1]); c117Upload('pcap', d); }
  const me = C117.M.pcap; gl.useProgram(dp.p); enableAttrs(dp.a.aPos); gl.uniformMatrix4fv(dp.u.uL, false, M); gl.bindBuffer(gl.ARRAY_BUFFER, me.b); gl.vertexAttribPointer(dp.a.aPos, 3, gl.FLOAT, false, 36, 0);
  for (const a of [one]) { const sit = /sit|write|whittle|cup|row|coin|thumb|talkSit/.test(a.pose || ''), low = /^supper/.test(a.pose || '') ? Math.max(0, Math.min(1, -(a.k || 0))) : 1; const Mm = low < 1 ? c117TRS(a.x, a.y, a.z, a.yaw || 0, 0, 0, [1.7 - .7 * low, .5 + .5 * low, 1.6 - .6 * low]) : c117TRS(a.x, a.y + (sit ? -.42 : 0), a.z, a.yaw || 0, 0, 0, sit ? [1, .95, 1] : 1); gl.uniformMatrix4fv(dp.u.uM, false, Mm); gl.drawArrays(gl.TRIANGLES, 0, me.n); } }
/* the world pieces that are always there: the moored caravel at the dock replaces the old box ship */
function c117WorldShips() {
  if (S.cinema117 === false) return;
  for (const p of props) { if (p.tid !== 'settlership72' && p.tid !== 'slaveship72') continue; const D = (typeof society72 === 'function' && society72()) ? society72().dock72 : null; if (!D) continue;
    const dark = p.tid === 'slaveship72', sp = c117MoorSpot(D, dark ? .8 : 1); if (!sp) continue; const x = sp.x, z = sp.z, yaw = sp.yaw, sc = sp.s;
    const t = c117Now(), roll = Math.sin(t * .6 + x) * .018, pitch = Math.sin(t * .43 + z) * .008, bob = Math.sin(t * .8) * .04, M = c117TRS(x, SEA + .76 + bob, z, yaw, pitch, roll, sc);
    c117Put(dark ? 'slaver' : 'caravel', M); c117Put(dark ? 'slaverFurl' : 'caravelFurl', M, { tint: dark ? [.4, .36, .32] : null });
    if (skyDay() < .5) for (const sx of [-1, 1]) { const R = dark ? C117.RS : C117.R; if (!R) continue; const lp = c117Pt(M, [sx * R.bw * .44, R.ys + R.hc + .95, R.zc0 - .05]); c117Put('glow', c117TRS(lp[0], lp[1], lp[2], 0, 0, 0, 1.2), { add: true, tint: K117.glass, a: .55 }); c117Light(lp[0], lp[1], lp[2], 7, [1, .6, .25], .9, true); } }
}
/* where a ship of this size can lie at the dock: the nearest stretch of water at least two deep that holds its whole hull,
   broadside at the pier head or along the channel; a tight river mouth gets a smaller ship rather than one on the bank */
function c117Water(x, z, deep) { x = Math.floor(x); z = Math.floor(z); if (x < 0 || z < 0 || x >= SX || z >= SZ) return true; try { return groundY(x, z) <= SEA - deep && world[IDX(x, SEA, z)] === WATER; } catch (_) { return false; } }
function c117Fits(x, z, yaw, L, B, deep) { const c = Math.cos(yaw), s = Math.sin(yaw); for (let u = -L / 2; u <= L / 2; u += 1) for (let v = -B / 2; v <= B / 2; v += 1) { const wx = x + v * c + u * s, wz = z - v * s + u * c; if (!c117Water(wx, wz, deep)) return false; } return true; }
function c117MoorSpot(D, k) {
  const key = D.x + ',' + D.z + ',' + k; if (C117.moor && C117.moor.key === key) return C117.moor.v; let v = null;
  const along = Math.atan2(-D.dx, -D.dz), across = along + Math.PI / 2;
  for (const sc of [k, k * .8, k * .62, k * .5]) { if (v) break; const L = 16 * sc, B = 5 * sc;
    for (let r = D.len + 1; r < D.len + 40 && !v; r += 1) for (const lat of [0, 2, -2, 4, -4, 6, -6]) { const cx = D.x + .5 + D.dx * r - D.dz * lat, cz = D.z + .5 + D.dz * r + D.dx * lat;
      for (const yaw of [across, along]) { const off = yaw === across ? B / 2 + .6 : L / 2 + .6; const x = cx + D.dx * off, z = cz + D.dz * off; if (c117Fits(x, z, yaw, L, B, sc > .7 ? 2 : 1)) { v = { x, z, yaw, s: sc }; break; } } if (v) break; } }
  C117.moor = { key, v }; return v;
}
function c117Pt(M, p) { return [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14]]; }
/* the active acted shot, if any */
function c117Shot() { const s = typeof CINE84 !== 'undefined' && CINE84.on ? CINE84.shots[CINE84.i] : null; if (s && s.act117) return s; if (CM117.on && CM117.preview) return CM117.preview; return null; }
function c117Begin() {
  C117.depth++; if (C117.depth > 1) return; C117.q.length = 0; C117.cast.length = 0; HH.reach16?.clear(); C117.horses = []; C117.hid.length = 0; C117.lights = []; C117.stage = null; C117.saved = null;
  if (!c117On()) return;
  try { if (typeof CINE84 !== 'undefined' && CINE84.on) c117Restage(); } catch (_) {}
  const s = c117Shot(); let st = null;
  try { if (s) { const u = typeof CINE84 !== 'undefined' && CINE84.on ? Math.min(1, CINE84.st / s.dur) : (CM117.u || 0); st = s.act117(u, CINE84.on ? CINE84.st : (CM117.u || 0) * s.dur, s) || {}; } } catch (err) { logErr?.(err && err.message, 'cinema117 shot ' + (s && s.tag)); }
  try { CM117.on && CM117.stageFrame && CM117.stageFrame(); } catch (_) {}
  try { if (!st || !st.noWorld) c117WorldShips(); } catch (_) {}
  C117.stage = st; try { c117Grade(st && st.grade ? st.grade : (CM117.on && CM117.grade) || 'none'); } catch (_) {}
  const sv = C117.saved = { tod, wr: WX.r, wf: WX.fog, wk: WX.kind, frozen: null };
  if (st) { if (st.tod != null) tod = st.tod; if (st.rain != null) { WX.r = st.rain; if (st.rain > .05 && WX.kind === 'clear') WX.kind = 'rain'; } if (st.fog != null) WX.fog = st.fog; }
  if (CM117.on && CM117.tod != null) tod = CM117.tod; if (CM117.on && CM117.rain != null) { WX.r = CM117.rain; if (CM117.rain > .05) WX.kind = 'rain'; }
  for (const e of C117.hid) if (e && !e.hidden) { e.hidden = true; e._h117 = 1; }
}
function c117End() {
  C117.depth = Math.max(0, C117.depth - 1); if (C117.depth) return; const sv = C117.saved; if (sv) { tod = sv.tod; WX.r = sv.wr; WX.fog = sv.wf; WX.kind = sv.wk; }
  for (const e of C117.hid) if (e && e._h117) { e.hidden = false; delete e._h117; }
  C117.saved = null;
}
/* on the [VISUALS v116] render host when it is there (it is the outermost), so time, weather and the shot's lights are in
   place before the shadow map and the light list are made */
{ const o = { owner: 'claudeA' }; let st = null; try { HH.on('render:before', function () { try { c117Begin(); } catch (err) { logErr?.(err && err.message, 'cinema117 begin'); } }, Object.assign({ id: 'claudeA-cinema117-begin', order: -100000, stage: 'render#light116' }, o)); st = 'render#light116'; }
  catch (_) { HH.on('render:before', function () { try { c117Begin(); } catch (err) { logErr?.(err && err.message, 'cinema117 begin'); } }, Object.assign({ id: 'claudeA-cinema117-begin', order: -100000 }, o)); }
  HH.on('render:after', function () { try { c117End(); } catch (_) {} }, Object.assign({ id: 'claudeA-cinema117-end', order: 100000 }, st ? { stage: st } : {}, o)); }
HH.on('drawAmbient:after', function (L) { if (!c117On()) return; try { c117Draw(L); c117DrawActors(L); } catch (err) { logErr?.(err && err.message, 'cinema117 draw'); try { restoreProgE(); } catch (_) {} } }, { id: 'claudeA-cinema117-draw', owner: 'claudeA', order: 500 });
/* the player's own body is an actor when a shot casts them (or hides them) */
HH.on('drawViewModel:gate', function () { const s = c117Shot(); if (s && s.noBody !== false) return false; if (CM117.on && CM117.hideBody) return false; }, { id: 'claudeA-cinema117-body', owner: 'claudeA' });
/* the old box ships are drawn as the caravel now */
function c117HideBoxShips() { try { for (const id of ['settlership72', 'slaveship72']) { const t = PROP_TYPES[id]; if (t && !t._parts117) { t._parts117 = t.parts; t.parts = [[0, .02, 0, .01, .01, .01, [0, 0, 0], 1]]; } } } catch (_) {} }

if (S.cinema117 !== false) c117HideBoxShips();
/* ---------- 4b. cinematic light: beams, motes, rim lights and the grade ---------- */
/* Every acted shot is lit like a set: one motivated key (the candle, the lantern, the fire, the moon, the low sun), a soft
   fill of the opposite colour, and a rim behind the actor so a face never sinks into the background. Light you can see
   (moonlight through the hatch, a lantern in the rain) is a beam: an additive cone whose colour falls to black along its
   length, with dust turning in it. The grade is a per-shot overlay: tint, contrast, lifted or crushed blacks, vignette. */
function c117BeamMesh() { if (C117.M.beam) return; const d = [], seg = 16;
  for (let i = 0; i < seg; i++) { const a0 = i / seg * 6.2832, a1 = (i + 1) / seg * 6.2832; for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6, r0 = .5 + .5 * t0, r1 = .5 + .5 * t1, c0 = Math.pow(1 - t0, 1.6), c1 = Math.pow(1 - t1, 1.6);
      const p = (a, r, t) => [Math.cos(a) * r, -t, Math.sin(a) * r]; const C0 = [c0, c0, c0], C1 = [c1, c1, c1], n = [0, 1, 0];
      mbV(d, p(a0, r0, t0), n, C0); mbV(d, p(a1, r0, t0), n, C0); mbV(d, p(a1, r1, t1), n, C1); mbV(d, p(a0, r0, t0), n, C0); mbV(d, p(a1, r1, t1), n, C1); mbV(d, p(a0, r1, t1), n, C1); } }
  c117Upload('beam', d); const m = []; mbEll(m, [0, 0, 0], [.012, .012, .012], [1, 1, 1], 3, 0); c117Upload('mote', m); }
/* a beam from a (where the light enters) to b (where it lands); r0/r1 its radius at each end */
function c117Beam(a, b, r0, r1, col, alpha) {
  c117BeamMesh(); const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, w = [-dx / L, -dy / L, -dz / L];
  let u = Math.abs(w[1]) < .95 ? [0, 1, 0] : [1, 0, 0]; let x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const xl = Math.hypot(...x); x = x.map(v => v / xl);
  const z = [x[1] * w[2] - x[2] * w[1], x[2] * w[0] - x[0] * w[2], x[0] * w[1] - x[1] * w[0]], s = r1 * 2 - r0 * 0, k0 = r0 * 2;
  /* local: y runs 0 (top, radius .5) to -1 (bottom, radius 1); scale x/z so the top is r0 and the bottom r1 (a linear taper approximated by the mesh) */
  const sx = r1, sy = L; const M = new Float32Array([x[0] * sx, x[1] * sx, x[2] * sx, 0, w[0] * sy, w[1] * sy, w[2] * sy, 0, z[0] * sx, z[1] * sx, z[2] * sx, 0, a[0], a[1], a[2], 1]);
  c117Put('beam', M, { add: true, tint: col, a: alpha == null ? .12 : alpha, cast: false });
}
/* dust in a beam: slow specks that drift and catch the light */
function c117Motes(a, b, r, n, col, t) {
  c117BeamMesh(); for (let i = 0; i < n; i++) { const h1 = c117H(i, 7, 1), h2 = c117H(i, 3, 2), h3 = c117H(i, 5, 3), f = (h1 + t * .015 * (.5 + h2)) % 1, ang = h3 * 6.28 + t * .1 * (h2 - .5), rr = r * Math.sqrt(h2) * (.5 + .5 * f);
    const p = [a[0] + (b[0] - a[0]) * f + Math.cos(ang) * rr, a[1] + (b[1] - a[1]) * f + Math.sin(t * .3 + i) * .03, a[2] + (b[2] - a[2]) * f + Math.sin(ang) * rr], tw = .5 + .5 * Math.sin(t * 1.7 + i * 2.1);
    c117Put('mote', c117TRS(p[0], p[1], p[2], 0, 0, 0, .7 + h1), { add: true, tint: col, a: .55 * tw * (1 - Math.abs(f - .5) * 1.6) }); }
}
/* a rim (back) light: behind the subject as seen from the camera, above head height */
function c117Rim(sub, cam, col, i, r) { const dx = sub[0] - cam[0], dz = sub[2] - cam[2], l = Math.hypot(dx, dz) || 1; c117Light(sub[0] + dx / l * 1.3, sub[1] + 1.9, sub[2] + dz / l * 1.3, r || 3.2, col, i || .9, false); }
/* the camera position this frame (shots know it through CINE84.cur, cinema mode through its own camera) */
function c117Cam() { const c = typeof CINE84 !== 'undefined' && CINE84.cur; if (c) return [c.x, c.y, c.z]; return [camEx, camEy, camEz]; }
/* the grade: one overlay above the canvas, below the captions. */
const GRADE117 = {
  night:  { tint: 'rgba(40,70,140,.22)', blend: 'soft-light', con: 1.12, sat: .82, bri: .96, vig: .55 },
  rain:   { tint: 'rgba(30,60,110,.28)', blend: 'soft-light', con: 1.14, sat: .78, bri: .98, vig: .6 },
  candle: { tint: 'rgba(255,150,60,.18)', blend: 'soft-light', con: 1.16, sat: 1.06, bri: 1.0, vig: .62 },
  fire:   { tint: 'rgba(255,120,40,.16)', blend: 'soft-light', con: 1.14, sat: 1.05, bri: 1.0, vig: .58 },
  hold:   { tint: 'rgba(40,110,120,.16)', blend: 'soft-light', con: 1.15, sat: .96, bri: 1.02, vig: .6 },
  dawn:   { tint: 'rgba(255,170,120,.2)', blend: 'soft-light', con: 1.05, sat: 1.0, bri: 1.04, vig: .38 },
  day:    { tint: 'rgba(255,220,170,.1)', blend: 'soft-light', con: 1.06, sat: 1.06, bri: 1.0, vig: .32 },
  dusk:   { tint: 'rgba(255,120,80,.24)', blend: 'soft-light', con: 1.1, sat: 1.08, bri: .98, vig: .5 },
  gold:   { tint: 'rgba(255,175,80,.2)', blend: 'soft-light', con: 1.08, sat: 1.1, bri: 1.02, vig: .42 },
  grief:  { tint: 'rgba(90,100,120,.25)', blend: 'color', con: 1.06, sat: .6, bri: .95, vig: .55 },
  pale:   { tint: 'rgba(170,190,200,.22)', blend: 'soft-light', con: 1.1, sat: .55, bri: 1.0, vig: .6 },
  none: null
};
function c117Grade(name) {
  if (S.grade117 === false) name = 'none'; const g = GRADE117[name] || null; let el = document.getElementById('grade117'), vg = document.getElementById('grade117v');
  if (!el) { el = document.createElement('div'); el.id = 'grade117'; vg = document.createElement('div'); vg.id = 'grade117v';
    for (const e of [el, vg]) { e.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .6s'; document.body.appendChild(e); } }
  const key = name || 'none'; if (C117.gradeKey === key) return; C117.gradeKey = key; const cv0 = typeof cv !== 'undefined' ? cv : document.getElementById('gl');
  if (!g) { el.style.opacity = '0'; vg.style.opacity = '0'; if (cv0) cv0.style.filter = ''; return; }
  el.style.background = g.tint; el.style.mixBlendMode = g.blend; el.style.opacity = '1';
  vg.style.background = `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 48%, rgba(0,0,0,${g.vig}) 100%)`; vg.style.opacity = '1';
  if (cv0) cv0.style.filter = `contrast(${g.con}) saturate(${g.sat}) brightness(${g.bri})`;
}
/* ---------- 5. the opening, acted ---------- */
/* Sets that the island does not hold are built off the map, out over the sea, far enough apart that fog hides each from the
   next. The rest is filmed on the real island: the bay, the beach, Willa's door, the old tree. */
function c117Sets() { const X = SX + 260, Y = SEA + 8, Z = SZ / 2; return C117.sets || (C117.sets = { road: [X, Y, Z - 300], inn: [X, Y, Z - 150], camp: [X, Y, Z], hold: [X, Y, Z + 150], cabin: [X, Y, Z + 300] }); }
const c117F = (o, yaw) => { const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0); return (x, y, z) => [o[0] + x * c + z * s, o[1] + y, o[2] - x * s + z * c]; };
const W117 = () => SEA + .88;
function c117Gy(x, z) { let h = null; try { if (typeof terrainPoint111 === 'function') h = terrainPoint111(x, z); } catch (_) {} if (h == null || !isFinite(h)) h = groundY(Math.floor(x), Math.floor(z)) + 1; return h; } /* the sea surface */
const c117Sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const c117Yaw = (dx, dz) => Math.atan2(-dx, -dz); /* the yaw that faces a person (or a bow) along (dx,dz) */
function c117Horse(h) { (C117.horses || (C117.horses = [])).push(h); }
/* the bay: where the dock looks out to sea, the anchorage, the shoreline the boat runs up on */
function c117Bay() {
  /* an open-sea beach near the landing: a shore cell with the longest clear run of water out to sea (a river mouth will not
     do: the ship must be seen from the beach). Cached per world. */
  const key = (typeof SEED !== 'undefined' ? SEED : 0) + ':' + worldVer; if (C117.bay && C117.bay.key === key) return C117.bay.v;
  const D = typeof dock72 === 'function' ? dock72() : null; let L = null; try { L = landing72(); } catch (_) {}
  const c0 = D ? [D.x + .5, D.z + .5] : L ? [L.x, L.z] : null; if (!c0) return null;
  const land = (x, z) => { x = Math.floor(x); z = Math.floor(z); if (x < 0 || z < 0 || x >= SX || z >= SZ) return false; return groundY(x, z) >= SEA; };
  const run = (x, z, dx, dz) => { let n = 0; for (let k = 1; k <= 90; k++) { const X = x + dx * k, Z = z + dz * k; if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return 90; if (land(X, Z)) return n; n = k; } return n; };
  let best = null;
  for (let r = 0; r < 110; r += 2.5) for (let a = 0; a < 48; a++) { const t = a / 48 * 6.2832, x = c0[0] + Math.cos(t) * r, z = c0[1] + Math.sin(t) * r; if (!land(x, z)) continue; const gy = groundY(Math.floor(x), Math.floor(z)); if (gy > SEA + 2) continue;
    for (let q = 0; q < 16; q++) { const u = q / 16 * 6.2832, dx = Math.cos(u), dz = Math.sin(u); if (land(x + dx, z + dz) || land(x + dx * 2, z + dz * 2)) continue; const n = run(x, z, dx, dz); if (n < 60) continue;
      const sc = n - r * .45; if (!best || sc > best.sc) best = { sc, x, z, dx, dz }; } if (best && r > 30 && best.sc > 40) break; }
  let v = null;
  if (best) { const d = [best.dx, best.dz], side = [-d[1], d[0]], shore = [best.x + d[0] * 1.2, SEA, best.z + d[1] * 1.2];
    v = { d, side, base: [best.x, groundY(Math.floor(best.x), Math.floor(best.z)) + 1, best.z], shore, anch: { x: shore[0] + d[0] * 42, z: shore[2] + d[1] * 42 }, toLand: [-d[0], -d[1]] }; }
  C117.bay = { key, v }; return v;
}
function c117Natives(n) { try { return villagers().filter(e => !e.dead && e.v && e.v.native63 && !/^Willa/.test(e.v.name || '')).slice(0, n); } catch (_) { return []; } }
function c117CastEnt(e, x, y, z, yaw, pose, o) { let d; try { d = dnaOf(e); } catch (_) { return null; } const a = Object.assign({ who: e.v.name, dna: d, age: e.v.age ?? 30, x, y, z, yaw, pose, k: 0 }, o || {}); C117.cast.push(a); C117.hid.push(e); return a; }
/* the caravel at sea, with its sails set: position, heading and a slow roll; returns its matrix */
function c117ShipAt(x, z, yaw, t, sails, o) {
  o = o || {}; const roll = Math.sin(t * .55 + x * .1) * (o.roll ?? .035), pitch = Math.sin(t * .41 + 1) * (o.pitch ?? .015), bob = Math.sin(t * .7) * .08;
  const M = c117TRS(x, W117() - .12 + bob, z, yaw, pitch, roll, o.s || 1); c117Put(o.dark ? 'slaver' : 'caravel', M); c117Put(o.dark ? (sails ? 'slaverSet' : 'slaverFurl') : (sails ? 'caravelSet' : 'caravelFurl'), M, { tint: o.dark ? [.36, .32, .3] : null });
  if (o.lamps) { const R = o.dark ? C117.RS : C117.R; if (R) for (const sx of [-1, 1]) { const p = c117Pt(M, [sx * R.bw * .44, R.ys + R.hc + .95, R.zc0 - .05]); c117Put('glow', c117TRS(p[0], p[1], p[2], 0, 0, 0, 1.1), { add: true, tint: K117.glass, a: .6 }); c117Light(p[0], p[1], p[2], 7, [1, .58, .24], 1, true); } }
  return M;
}
function c117BoatAt(x, z, yaw, t, rowing, o) {
  o = o || {}; const bob = Math.sin(t * 1.3 + x) * .03, roll = Math.sin(t * 1.1) * .02, M = c117TRS(x, W117() + (o.y ?? 0) + bob, z, yaw, o.pitch || 0, roll, 1); c117Put('longboat', M);
  const H = C117.LB; if (H) for (const sd of [-1, 1]) for (const u of [.36, .62]) { const p = H.pt(u, 1, sd), ph = t * 2.4 + (u > .5 ? .25 : 0), sw = rowing ? Math.sin(ph) * .42 : .1, dip = rowing ? (Math.cos(ph) > 0 ? .28 : -.05) : -.12;
      const Mo = mM(M, mT(p[0], p[1] + .1, p[2]), mRy(sd > 0 ? sw : Math.PI - sw), mRz(-dip)); c117Put('oar', Mo); }
  return M;
}
/* the shots: every still from v106 becomes a filmed shot with the same tag and caption */
function c117OpeningShots(from, to) {
  const Sx = c117Sets(), B = c117Bay(), out = [], cap = t => caption105(t), fem = (playerDNA().sex || '') === 'f';
  const shot = (tag, dur, keys, act, o) => Object.assign({ tag, dur, keys, act117: act, force: true, cut: 'fade', caption: tag === 'title' ? '' : cap(tag) }, o || {});
  /* 1 · ruts: Castile, night, rain. Two wagons and a family on foot. */
  { const R = Sx.road, F = c117F(R, 0), wz = u => 9 - u * 8 * 1.15;
    out.push(shot('ruts', 8, [{ p: F(3.9, .55, 1.2), l: u => F(1.2, 1.0, wz(u) - .2) }, { p: F(4.3, .95, -1.6), l: u => F(1.0, 1.2, wz(u) + .6) }, { p: F(4.8, 1.9, -4.6), l: u => F(.6, 1.3, wz(u) + 2.4) }],
      (u, t) => { const z1 = wz(u), z2 = z1 + 9; c117Put('road', c117TRS(R[0], R[1], R[2], 0, 0, 0, 1));
        for (const [z, k] of [[z1, 0], [z2, 1]]) { const sway = Math.sin(t * 2.1 + k) * .015; c117Put('wagon', c117TRS(R[0] + (k ? .3 : 0), R[1] + Math.abs(Math.sin(t * 2.4 + k)) * .015, R[2] + z, 0, 0, sway, 1));
          const lp = F((k ? .3 : 0), 2.12, z - 1.85); c117Put('glow', c117TRS(lp[0], lp[1], lp[2], 0, 0, 0, .7), { add: true, tint: K117.glass, a: .45 }); c117Light(lp[0], lp[1] - .2, lp[2], 10, [1, .58, .25], 2.2, true);
          const hp = F((k ? .3 : 0), 0, z - 4.6); c117Horse({ x: hp[0], y: hp[1], z: hp[2], yaw: 0, spd: 1.35, ph: (t * .62 + k * .3) % 1, coat: k ? [.3, .2, .12] : [.42, .3, .2], seed: k + 1, harness: true, bridle: true }); }
        { const lp = F(0, 2.0, z1 - 1.85); c117Beam(lp, [lp[0], R[1], lp[2]], .9, 1.7, [1, .62, .3], .07); }
        const fz = z1 + 1.2, an = t * 6.4; c117Rim(F(1.8, 0, fz), c117Cam(), [.5, .62, 1], 1.1, 3.5); c117Cast('Inés', F(1.75, 0, 0)[0], R[1], F(0, 0, fz)[2], 0, 'stand', { mvf: 1, anim: an, scarf: 1, scarfC: [.62, .5, .38], ok: 'cold' });
        c117Cast('Child', F(2.35, 0, 0)[0], R[1], F(0, 0, fz + .2)[2], 0, 'stand', { mvf: 1, anim: an * 1.3 + 1, ok: 'cold' });
        c117Cast('Battista', F(1.55, 0, 0)[0], R[1], F(0, 0, fz + 2.2)[2], 0, 'carry', { mvf: 1, anim: an + 2, ok: 'cold' });
        return { tod: .84, rain: 1, fog: .35, sunF: .7, amb: .22, centre: F(0, 0, z1), noWorld: true, grade: 'rain' }; },
      { fov: 40, dof: .7, dofRange: 5, cut: 'cut', shake: .35, cue: { set: 'party', secs: 26 } }));
  }
  /* 2 · stained-gold: the inn. A hand in the coins, one coin red at the rim. */
  const inn = (u, t, extra) => { const I = Sx.inn, F = c117F(I, 0); c117Put('inn', c117TRS(I[0], I[1], I[2], 0, 0, 0, 1)); const cp = F(-.6, .99, .2), fl = 1 + Math.sin(t * 17) * .06 + Math.sin(t * 7.3) * .05;
    c117Put('flame', c117TRS(cp[0], cp[1], cp[2], 0, 0, 0, fl), { add: true, tint: K117.flame }); c117Put('glowS', c117TRS(cp[0], cp[1] + .04, cp[2], 0, 0, 0, 1.4 * fl), { add: true, tint: K117.flameC, a: .22 });
    c117Light(cp[0], cp[1] + .25, cp[2], 6.5, [1, .62, .3], 1.15, true); const wp = F(3.2, 1.8, -.6); c117Light(wp[0], wp[1], wp[2], 5, [.45, .55, .85], .35, false);
    c117Beam(F(3.3, 2.25, -.6), F(.9, .1, -.1), .5, 1.0, [.4, .5, .85], .07); c117Motes(F(-.6, 1.0, .2), F(-.3, 1.7, .1), .5, 18, [1, .75, .45], t);
    if (extra) extra(F); for (const a of C117.cast) if (a.who === 'player') c117Rim([a.x, a.y, a.z], c117Cam(), [1, .66, .4], .75, 2.6);
    return { tod: .86, sunF: .04, amb: .08, centre: F(0, 1, 0), only: true, noWorld: true, grade: 'candle' }; };
  { const I = Sx.inn, F = c117F(I, 0);
    out.push(shot('stained-gold', 8, [{ p: F(.55, 1.18, -.2), l: F(-.16, .86, .22) }, { p: F(.38, 1.06, -.12), l: F(-.18, .9, .3) }],
      (u, t) => inn(u, t, F => { const k = c117Sm(.05, .85, u); c117Cast('player', F(-.32, 0, .95)[0], I[1], F(0, 0, .95)[2], 0, 'coin', { k, held: k > .45 ? { m: 'coinRed', hand: 'r', off: [0, -.03, -.03], s: 2.2, rot: [1.2, 0, 0] } : null });
        if (k <= .45) { const p = F(-.12, .808, .06); c117Put('coinRed', c117TRS(p[0], p[1], p[2], 0, 0, 0, 1.2)); }
        c117Cast('Gil', F(.2, 0, -.95)[0], I[1], F(0, 0, -.95)[2], Math.PI, 'talkSit', { hat: true }); }),
      { fov: 30, dof: 1, dofRange: 1.6, cut: 'fade', cue: { set: 'gold', secs: 20 } }));
    /* 3 · charter-thumb: a dead man's charter, the thumb into the wax */
    out.push(shot('charter-thumb', 8, [{ p: F(1.1, 1.28, .2), l: F(.5, .84, .44) }, { p: F(.9, 1.12, .26), l: F(.5, .83, .44) }],
      (u, t) => inn(u, t, F => { c117Cast('player', F(.3, 0, .95)[0], I[1], F(0, 0, .95)[2], .05, 'thumb', { k: u }); c117Cast('Gil', F(-.1, 0, -.95)[0], I[1], F(0, 0, -.95)[2], Math.PI, 'sit', { hat: true, look: .3 }); }),
      { fov: 32, dof: 1, dofRange: 1.4, cut: 'cut' }));
  }
  /* 4 · gil-share: Gil at his fire, the cup, the share of the debt */
  { const G = Sx.camp, F = c117F(G, 0);
    out.push(shot('gil-share', 8, [{ p: F(2.9, .95, 1.9), l: F(-1.5, 1.05, -.3) }, { p: F(2.4, .92, 1.6), l: F(-1.5, 1.12, -.3) }],
      (u, t) => { c117Put('camp', c117TRS(G[0], G[1], G[2], 0, 0, 0, 1)); const fl = 1 + Math.sin(t * 11) * .08 + Math.sin(t * 5.7) * .06;
        c117Put('fireBig', c117TRS(G[0], G[1] + .05, G[2], t * .4, 0, 0, [.8 * fl, .8 * fl * (1 + Math.sin(t * 9) * .1), .8 * fl]), { add: true, tint: [1, .42, .12], a: .75 });
        c117Light(G[0], G[1] + .6, G[2], 10, [1, .5, .2], 2.4, true);
        c117Cast('Gil', F(-1.5, 0, -.3)[0], G[1], F(0, 0, -.3)[2], -Math.PI / 2, 'cup', { hat: true, held: { m: 'cup', hand: 'r', off: [0, -.03, 0] } });
        c117Cast('player', F(1.5, 0, .55)[0], G[1], F(0, 0, .55)[2], Math.PI / 2 + .25, 'sit', { look: -.2 });
        c117Rim(F(-1.5, 0, -.3), c117Cam(), [.45, .58, 1], 1.2, 3.4); c117Motes([G[0], G[1] + .3, G[2]], [G[0] + .2, G[1] + 2.6, G[2] - .1], .25, 14, [1, .5, .15], t * 6);
        return { tod: .86, sunF: .3, amb: .1, centre: F(0, 0, 0), noWorld: true, grade: 'fire' }; },
      { fov: 34, dof: .9, dofRange: 2.5, caption2: cap(fem ? 'gil-share-f' : 'gil-share-m'), cue: { set: 'night', secs: 14 } }));
  }
  /* 5 · sea-chest and 6 · seven-hands: the hold */
  const hold = (u, t, extra) => { const H = Sx.hold, F = c117F(H, 0); c117Put('hold', c117TRS(H[0], H[1], H[2], 0, 0, 0, 1));
    const sw = Math.sin(t * 1.1) * .2, lp = F(Math.sin(sw) * .55, 2.45 - .55 * Math.cos(sw), 1.9); c117Put('lantern', c117TRS(lp[0], lp[1] - .18, lp[2], 0, 0, sw, 1)); c117Put('glow', c117TRS(lp[0], lp[1], lp[2], 0, 0, 0, .7), { add: true, tint: K117.glass, a: .35 });
    c117Light(lp[0], lp[1], lp[2], 8, [1, .6, .28], 1.7, true); const hp = F(0, 2.5, 1.2); c117Light(hp[0], hp[1], hp[2], 4.5, [.5, .6, .9], .4, false);
    c117Beam(F(0, 2.62, 1.2), F(.35, .15, 1.75), .55, 1.05, [.55, .66, 1], .13); c117Motes(F(0, 2.5, 1.2), F(.3, .3, 1.7), .5, 26, [.75, .85, 1], t);
    if (extra) extra(F); return { tod: .87, sunF: .05, amb: .09, centre: F(0, 1, 0), only: true, noWorld: true, grade: 'hold' }; };
  { const H = Sx.hold, F = c117F(H, 0), y = H[1] + .15;
    out.push(shot('sea-chest', 8, [{ p: F(2.0, 1.25, 1.85), l: F(.3, .55, 2.6) }, { p: F(1.7, 1.05, 2.0), l: F(.3, .55, 2.6) }],
      (u, t) => hold(u, t, F => { const cp = F(.3, .15, 2.4), Mc = c117TRS(cp[0], cp[1], cp[2], .2, 0, 0, 1); c117Put('chest', Mc); const open = -1.75 * (1 - c117Sm(.38, .56, u)); c117Put('lid', mM(Mc, mT(0, .5, -.29), mRx(open)));
        c117Cast('player', F(.42, 0, 3.1)[0], y, F(0, 0, 3.1)[2], .2, 'lid', { k: u }); }),
      { fov: 34, dof: .9, dofRange: 1.8, cue: { set: 'repair', secs: 18 }, shake: .5 }));
    out.push(shot('seven-hands', 8, [{ p: F(-.4, 1.3, 3.7), l: F(-.2, .9, -.6) }, { p: F(.55, 1.38, 3.35), l: F(.1, .85, -.8) }],
      (u, t) => hold(u, t, F => { const P = (who, x, z, yaw, pose, o) => { const a = c117Cast(who, F(x, 0, z)[0], y, F(0, 0, z)[2], yaw, pose, o); if (/sit|write|whittle/.test(pose)) c117Put('stool', c117TRS(a.x, y, a.z, yaw + .3, 0, 0, 1)); return a; };
        P('Battista', -1.05, -.7, -Math.PI / 2, 'write', { held: [{ m: 'quill', hand: 'r', off: [0, 0, 0] }, { m: 'book', hand: 'l', off: [0, .02, 0] }] });
        P('Arkaitz', .98, .9, Math.PI / 2, 'whittle', { held: [{ m: 'knife', hand: 'r' }, { m: 'stick', hand: 'l' }] });
        P('Fray Tomás', -.25, -2.3, .3, 'pray'); P('Samuel', 1.15, -2.2, Math.PI * .7, 'sit', { look: .3 }); P('Diego', .45, -.9, Math.PI * .9, 'fold');
        P('Inés', -1.2, 1.45, -Math.PI / 2 + .4, 'sit', { scarf: 1, scarfC: [.62, .5, .38] }); P('Gil', 1.1, 2.55, Math.PI * .8, 'sit', { hat: true, look: -.25 }); }),
      { fov: 42, dof: .5, dofRange: 4, cut: 'cut', shake: .4 }));
  }
  /* 7 · green-shoulder: from the bow, the island at dawn */
  if (B) { const far = 38, A = [B.anch.x + B.d[0] * far, B.anch.z + B.d[1] * far], yaw = c117Yaw(B.toLand[0], B.toLand[1]), sp = 3.2,
      pos = (u, s) => { const k = u * 8 * sp; return [A[0] + B.toLand[0] * k, A[1] + B.toLand[1] * k]; }, M0 = u => { const p = pos(u); return c117TRS(p[0], SEA + .72, p[1], yaw, 0, 0, 1); },
      R = () => C117.R || (c117Build('caravel'), C117.R), look = [B.shore[0], SEA + 9, B.shore[2]];
    out.push(shot('green-shoulder', 8, [{ p: u => { const r = R(); return c117Pt(M0(u), [.7, r.H.sheer(.9) + 1.15, r.H.pt(.86, 1, 1)[2] + 1.6]); }, l: () => look }, { p: u => { const r = R(); return c117Pt(M0(u), [.45, r.H.sheer(.9) + 1.3, r.H.pt(.86, 1, 1)[2] + .6]); }, l: () => look }],
      (u, t) => { const p = pos(u), M = c117ShipAt(p[0], p[1], yaw, t, true, { roll: .02 }); const r = C117.R; if (r) { const dz = r.H.pt(.72, 1, 1)[2], dy = r.H.sheer(.72) - .32;
          for (const [who, x, dzz, pose] of [['Diego', -.8, -.3, 'stand'], ['Samuel', .85, .6, 'fold']]) { const w = c117Pt(M, [x, dy, dz + dzz]); c117Cast(who, w[0], w[1], w[2], yaw, pose, { look: .1 }); } }
        return { tod: .045 + u * .02, fog: 0, centre: [p[0], SEA + 3, p[1]], grade: 'dawn' }; },
      { fov: 46, dof: .35, dofRange: 30, shake: .7, cue: { set: 'dawn', secs: 14 } }));
  }
  /* 8 · name-taken: the cabin, the paper laid on the chest */
  { const C = Sx.cabin, F = c117F(C, 0);
    out.push(shot('name-taken', 7, [{ p: F(1.5, 1.25, -.75), l: F(.45, .8, -.7) }, { p: F(1.3, 1.08, -.95), l: F(.42, .72, -.82) }],
      (u, t) => { c117Put('cabin', c117TRS(C[0], C[1], C[2], 0, 0, 0, 1)); const cp = F(-.1, .82, -.95), fl = 1 + Math.sin(t * 15) * .07;
        c117Put('flame', c117TRS(cp[0], cp[1], cp[2], 0, 0, 0, fl), { add: true, tint: K117.flame }); c117Put('glowS', c117TRS(cp[0], cp[1] + .04, cp[2], 0, 0, 0, 1.3 * fl), { add: true, tint: K117.flameC, a: .22 });
        c117Light(cp[0], cp[1] + .1, cp[2], 5.5, [1, .62, .3], 1.7, true); const wp = F(1.7, 1.35, .3); c117Light(wp[0], wp[1], wp[2], 3.5, [.45, .58, .95], .55, false);
        const k = c117Sm(0, .9, u); c117Cast('player', F(.5, 0, -.05)[0], C[1], F(0, 0, -.05)[2], .1, 'place', { k, held: k < .6 ? { m: 'paper', hand: 'r', off: [0, -.02, -.06], rot: [1.2, 0, 0] } : null });
        if (k >= .6) { const pp = F(.45, .656, -.85); c117Put('paper', c117TRS(pp[0], pp[1], pp[2], .3, 0, 0, 1)); }
        c117Beam(F(1.92, 1.4, .3), F(.25, 0, .05), .3, .8, [.5, .62, 1], .12); c117Motes(F(1.8, 1.35, .3), F(.4, .15, .05), .35, 16, [.75, .85, 1], t); c117Rim([C[0] + .5, C[1], C[2] - .05], c117Cam(), [.5, .62, 1], .8, 2.5);
        return { tod: .88, sunF: .04, amb: .07, centre: F(0, 1, 0), only: true, noWorld: true, grade: 'candle' }; },
      { fov: 33, dof: 1, dofRange: 1.5, cue: { set: 'tension', secs: 10 } }));
  }
  /* 9 · to-shore: the longboat rows in; people are already on the beach */
  if (B) { const land = B.shore, tl = B.toLand, yaw = c117Yaw(tl[0], tl[1]), start = 34, end = 9, bp = u => { const k = start + (end - start) * u; return [land[0] - tl[0] * k, land[2] - tl[1] * k]; };
    const natives = c117Natives(5);
    out.push(shot('to-shore', 8, [{ p: u => { const b = bp(u); return [b[0] - tl[0] * 6.5 + B.side[0] * 1.2, SEA + 1.7, b[1] - tl[1] * 6.5 + B.side[1] * 1.2]; }, l: u => [land[0], SEA + 2.2, land[2]] },
                                  { p: u => { const b = bp(u); return [b[0] - tl[0] * 5.6 + B.side[0] * .8, SEA + 1.5, b[1] - tl[1] * 5.6 + B.side[1] * .8]; }, l: u => [land[0], SEA + 2.4, land[2]] }],
      (u, t) => { const b = bp(u), M = c117BoatAt(b[0], b[1], yaw, t, true); const H = C117.LB; if (H) {
          const seat = (uu, x) => c117Pt(M, [x, H.sheer(uu) - .62, H.pt(uu, 1, 1)[2]]); const s1 = seat(.36, 0), s2 = seat(.62, 0), s3 = seat(.16, 0), s4 = seat(.86, 0);
          c117Cast('Samuel', s1[0], s1[1], s1[2], yaw + Math.PI, 'row', { seed: 1 }); c117Cast('Diego', s2[0], s2[1], s2[2], yaw + Math.PI, 'row', { seed: 2 });
          c117Cast('Gil', s3[0], s3[1], s3[2], yaw, 'sit', { hat: true }); c117Cast('player', s4[0], s4[1], s4[2], yaw, 'sit', { look: .2 }); }
        natives.forEach((e, i) => { const off = (i - (natives.length - 1) / 2) * 1.6, x = land[0] + tl[0] * (3 + (i % 2) * 1.2) + B.side[0] * off, z = land[2] + tl[1] * (3 + (i % 2) * 1.2) + B.side[1] * off; c117CastEnt(e, x, c117Gy(x, z), z, yaw + Math.PI, i % 3 === 1 ? 'fold' : 'watch'); });
        return { tod: .14, centre: [b[0], SEA + 2, b[1]], grade: 'day' }; },
      { fov: 38, dof: .45, dofRange: 14, shake: .8, cue: { set: 'day', secs: 16 } }));
    /* 10 · landfall: the boot into the shallows */
    const g = [land[0] - tl[0] * 2.2, land[2] - tl[1] * 2.2];
    const fp = [g[0] + tl[0] * 1.75 + B.side[0] * .62, g[1] + tl[1] * 1.75 + B.side[1] * .62], camAt = (k, h) => { const x = fp[0] + B.side[0] * (1.7 - .3 * k) - tl[0] * (.6 - .2 * k), z = fp[1] + B.side[1] * (1.7 - .3 * k) - tl[1] * (.6 - .2 * k); return [x, Math.max(W117() + h, c117Gy(x, z) + .3), z]; };
    out.push(shot('landfall', 7, [{ p: camAt(0, .32), l: [fp[0], W117() + .02, fp[1]] }, { p: camAt(1, .28), l: [fp[0], W117() + .12, fp[1]] }],
      (u, t) => { const M = c117BoatAt(g[0], g[1], yaw, t, false, { y: .02, pitch: -.04 }); const H = C117.LB; if (H) { const s = (uu) => c117Pt(M, [0, H.sheer(uu) - .62, H.pt(uu, 1, 1)[2]]); const a = s(.36), b2 = s(.62), c = s(.16);
          c117Cast('Samuel', a[0], a[1], a[2], yaw, 'sit', { look: .3 }); c117Cast('Diego', b2[0], b2[1], b2[2], yaw, 'sit'); c117Cast('Gil', c[0], c[1], c[2], yaw, 'sit', { hat: true }); }
        const k = c117Sm(.1, .85, u), fx = g[0] + tl[0] * (1.55 + .4 * k) + B.side[0] * .62, fz = g[1] + tl[1] * (1.55 + .4 * k) + B.side[1] * .62;
        c117Cast('player', fx, W117() - .32 + .3 * (1 - k), fz, yaw, 'step', { k: u });
        return { tod: .15, centre: [g[0], SEA + 1, g[1]], grade: 'day' }; },
      { fov: 30, dof: 1, dofRange: 1.5, cut: 'cut', cue: { set: 'landfall', secs: 18 } }));
  }
  /* 11 · willa-door: she is counting what you brought */
  { let h = null; try { h = CAMP70.homes && CAMP70.homes[0]; } catch (_) {}
    if (h && h.door) { const cx = h.x + (h.W || 9) / 2, cz = h.z + (h.D || 9) / 2; let nx = h.door.x - cx, nz = h.door.z - cz; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      const wx = h.door.x + nx * .45, wz = h.door.z + nz * .45, wy = h.door.y, yaw = c117Yaw(nx, nz);
      out.push(shot('willa-door', 7, [{ p: [wx + nx * 4.4 + nz * .5, wy + 1.62, wz + nz * 4.4 - nx * .5], l: [wx, wy + 1.5, wz] }, { p: [wx + nx * 2.7 + nz * .3, wy + 1.6, wz + nz * 2.7 - nx * .3], l: [wx, wy + 1.55, wz] }],
        (u, t) => { c117Cast('Willa', wx, wy, wz, yaw, 'fold', { look: Math.sin(t * .4) * .05 }); c117Light(wx - nx * 1.4, wy + 1.5, wz - nz * 1.4, 3.6, [1, .55, .25], 1.3, true); c117Light(wx + nx * 2.5, wy + 2.2, wz + nz * 2.5, 4, [.7, .8, 1], .35, false); return { tod: .22, centre: [wx, wy + 1, wz], grade: 'day' }; },
        { fov: 32, dof: .8, dofRange: 2.4, cut: 'fade', cue: { set: 'landfall', secs: 14 } }));
    } }
  /* 12 · boat-away: they promised to return in a year */
  if (B) { const land = B.shore, tl = B.toLand, yawOut = c117Yaw(B.d[0], B.d[1]), sp = 2.6, stand = [B.base[0] + tl[0] * .5, B.base[2] + tl[1] * .5], sy = c117Gy(stand[0], stand[1]);
    const sh = u => [B.anch.x + B.d[0] * (12 + u * 8 * sp) + B.side[0] * 6, B.anch.z + B.d[1] * (12 + u * 8 * sp) + B.side[1] * 6], look = u => { const s = sh(u); return [s[0], SEA + 4, s[1]]; };
    const s5 = sh(.5), dv = [s5[0] - stand[0], s5[1] - stand[1]], dl = Math.hypot(dv[0], dv[1]) || 1, vd = [dv[0] / dl, dv[1] / dl], sd2 = [-vd[1], vd[0]];
    out.push(shot('boat-away', 8, [{ p: [stand[0] - vd[0] * 1.9 + sd2[0] * .5, sy + 1.62, stand[1] - vd[1] * 1.9 + sd2[1] * .5], l: look },
                                   { p: [stand[0] - vd[0] * 1.6 + sd2[0] * .42, sy + 1.6, stand[1] - vd[1] * 1.6 + sd2[1] * .42], l: look }],
      (u, t) => { const s = sh(u); c117ShipAt(s[0], s[1], yawOut, t, true, { lamps: true }); c117Cast('Inés', stand[0], sy, stand[1], c117Yaw(vd[0], vd[1]), 'watch', { scarf: 1, scarfC: [.62, .5, .38], look: .05 });
        return { tod: .565, centre: [stand[0], SEA + 2, stand[1]], grade: 'dusk' }; },
      { fov: 30, dof: .55, dofRange: 8, cue: { set: 'dusk', secs: 16 } }));
  }
  /* 13 · title: the old tree among the round houses, golden hour */
  { const tr = typeof treeCanopies !== 'undefined' && treeCanopies.find(t => t.sacred81);
    if (tr) { const a0 = c117H(tr.x | 0, tr.z | 0, 2) * 6.28; out.push(Object.assign(CAM84.orbit([tr.x, tr.y, tr.z], 15, 2.4, a0, a0 + .5, 9, { look: [tr.x, tr.y + 5, tr.z], fov: 40 }), { tag: 'title', force: true, cut: 'fade', caption: '', act117: (u) => ({ tod: .545 + u * .01, grade: 'gold' }), cue: { set: 'hope', secs: 18 } }));
      out[out.length - 1].keys.forEach((k, i) => { k.p = [k.p[0], k.p[1] + i * .9, k.p[2]]; }); }
  }
  const tags = OPENING_ART106.map(r => r.tag), list = out.filter(s => { const i = tags.indexOf(s.tag); return i >= from && i < to; });
  return list;
}
function c117Reel(from, to) { try { if (S.cinema117 === false || !c117On()) return openingShots106(from, to); const s = c117OpeningShots(from, to); return s.length ? s : openingShots106(from, to); } catch (err) { logErr?.(err && err.message, 'cinema117 opening'); return openingShots106(from, to); } }
reelCin01 = function () { return c117Reel(0, 9); };
reelCin02 = function () { return c117Reel(9, 13); };
/* ---------- 5b. the other painted reels, acted: the Dark Path landing and the endings ---------- */
/* Any reel shot that still names a painted plate this table knows is restaged at the moment it plays: the plate goes, the shot
   keeps its tag, length, captions and cues, and gets a camera and a scene in the world (or on a set). Shots with a plate
   this table does not know keep their plate. */
function c117Who(id) { if (!id) return null; if (id === 'pc.founder' || id === '@player' || id === 'player') return 'player'; let n = null; try { n = cast111Name(id); } catch (_) {} if (!n) return null; return n.split(' ')[0] === 'Willa' ? 'Willa' : n; }
function c117WhoE(id) { const w = c117Who(id); if (!w || w === 'player') return w; try { const e = cast111EntOf(id); if (e && e.v) return e.v.name; } catch (_) {} return w; }
const c117Pose2 = (st) => /stern|hard|cold|angry|guard/.test(st || '') ? 'fold' : /grief|sad|loss/.test(st || '') ? 'watch' : 'stand';
/* the ship at anchor in the bay, broadside to the shore */
function c117Anchored(t, sails) { const B = c117Bay(); if (!B) return null; const yaw = c117Yaw(B.side[0], B.side[1]); const M = c117ShipAt(B.anch.x, B.anch.z, yaw, t, sails, { roll: .02 });
  if (!C117.R) c117Build('caravel'); const R = C117.R, lx = [M[0], M[2]], land = Math.sign(lx[0] * B.toLand[0] + lx[1] * B.toLand[1]) || 1;
  const deck = (u, x) => c117Pt(M, [x, R.H.sheer(u) - .32, R.H.pt(u, 1, 1)[2]]); return { M, R, B, yaw, land, deck }; }
/* the door of the Steward's house (the home nearest the player), its outward normal */
function c117Door() { let best = null; try { for (const h of (CAMP70.homes || [])) { if (!h || !h.door) continue; const d = Math.hypot(h.door.x - P.x, h.door.z - P.z); if (!best || d < best.d) best = { h, d }; } } catch (_) {}
  if (!best) return null; const h = best.h, cx = h.x + (h.W || 9) / 2, cz = h.z + (h.D || 9) / 2; let nx = h.door.x - cx, nz = h.door.z - cz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  return { x: h.door.x + nx * .3, y: h.door.y, z: h.door.z + nz * .3, nx, nz, yaw: c117Yaw(nx, nz) }; }
const C117_PLATES = {
  'dp111-sea': (s) => ({ keys: u => null, stage: (u, t) => { const A = c117Anchored(t, true); if (!A) return null; const st = A.deck(.12, 0), fw = A.deck(.75, 0);
      s.keys = [{ p: [st[0], st[1] + 2.4, st[2]], l: [fw[0] + A.B.toLand[0] * 30, SEA + 4, fw[2] + A.B.toLand[1] * 30] }, { p: [st[0] + (fw[0] - st[0]) * .12, st[1] + 2.2, st[2] + (fw[2] - st[2]) * .12], l: [fw[0] + A.B.toLand[0] * 30, SEA + 5, fw[2] + A.B.toLand[1] * 30] }];
      ['Gil', 'Samuel', 'Diego'].forEach((w, i) => { const p = A.deck(.42 + i * .12, A.land * 1.6); c117Cast(w, p[0], p[1], p[2], c117Yaw(A.B.toLand[0], A.B.toLand[1]), i ? 'watch' : 'fold', { hat: w === 'Gil' }); });
      return { tod: .045 + u * .01, grade: 'dawn', centre: st }; } }),
  'dp111-pair': (s) => ({ stage: (u, t) => { const A = c117Anchored(t, true); if (!A) return null; const g = A.deck(.48, -.7 * A.land), p = A.deck(.48, .75 * A.land), gy = c117Yaw(p[0] - g[0], p[2] - g[2]);
      c117Cast('Gil', g[0], g[1], g[2], gy, s.stern111 ? 'fold' : 'stand', { hat: true, talk: s.who111 !== 'pc.founder' }); c117Cast('player', p[0], p[1], p[2], gy + Math.PI, 'stand', { talk: s.who111 === 'pc.founder' });
      const onP = s.who111 === 'pc.founder', a = onP ? g : p, b = onP ? p : g, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, k = s.stern111 ? .55 : .85, sx = -dz / l * .45, sz = dx / l * .45;
      s.keys = [{ p: [a[0] - dx / l * k + sx, a[1] + 1.72, a[2] - dz / l * k + sz], l: [b[0], b[1] + 1.55, b[2]] }, { p: [a[0] - dx / l * (k - .15) + sx * .9, a[1] + 1.7, a[2] - dz / l * (k - .15) + sz * .9], l: [b[0], b[1] + 1.58, b[2]] }];
      s.fov = s.stern111 ? 28 : 36; s.dof = .9; s.dofRange = 1.4; c117Rim(b, a, [1, .75, .5], .9, 3); return { tod: .05, grade: s.stern111 ? 'night' : 'dawn', centre: g }; } }),
  'dp111-glass': (s) => ({ stage: (u, t) => { const A = c117Anchored(t, true); if (!A) return null; const g = A.deck(.55, 1.55 * A.land), fy = c117Yaw(A.B.toLand[0], A.B.toLand[1]);
      c117Cast('Gil', g[0], g[1], g[2], fy, 'spy', { hat: true, held: { m: 'glass', hand: 'r', rot: [1.57, 0, 0], off: [0, .02, 0] } });
      s.keys = [{ p: [g[0] - A.B.toLand[0] * 1.5 + A.B.side[0] * .9, g[1] + 1.6, g[2] - A.B.toLand[1] * 1.6 + A.B.side[1] * .5], l: [g[0] + A.B.toLand[0] * 30, SEA + 4, g[2] + A.B.toLand[1] * 30] }, { p: [g[0] - A.B.toLand[0] * 1.2 + A.B.side[0] * .8, g[1] + 1.58, g[2] - A.B.toLand[1] * 1.3 + A.B.side[1] * .4], l: [g[0] + A.B.toLand[0] * 30, SEA + 4.5, g[2] + A.B.toLand[1] * 30] }];
      s.fov = 34; s.dof = .5; s.dofRange = 12; return { tod: .06, grade: 'dawn', centre: g }; } }),
  'dp111-lower': (s) => ({ stage: (u, t) => { const A = c117Anchored(t, false); if (!A) return null; const r = A.deck(.5, 1.6 * A.land), bx = r[0] + A.B.toLand[0] * 2.2, bz = r[2] + A.B.toLand[1] * 2.2, Mb = c117BoatAt(bx, bz, A.yaw, t, false);
      const H = C117.LB; if (H) { const a = c117Pt(Mb, [0, H.sheer(.36) - .62, H.pt(.36, 1, 1)[2]]), b = c117Pt(Mb, [0, H.sheer(.62) - .62, H.pt(.62, 1, 1)[2]]); c117Cast('Samuel', a[0], a[1], a[2], A.yaw, 'sit'); c117Cast('Diego', b[0], b[1], b[2], A.yaw + Math.PI, 'reach', { k: .6 }); }
      c117Cast('Gil', r[0], r[1], r[2], c117Yaw(A.B.toLand[0], A.B.toLand[1]), 'point', { hat: true });
      s.keys = [{ p: [r[0] - A.B.side[0] * 3.2 - A.B.toLand[0] * .4, r[1] + 2.4, r[2] - A.B.side[1] * 3.2 - A.B.toLand[1] * .4], l: [bx, W117(), bz] }, { p: [r[0] - A.B.side[0] * 2.8 - A.B.toLand[0] * .2, r[1] + 2.1, r[2] - A.B.side[1] * 2.8 - A.B.toLand[1] * .2], l: [bx, W117() + .3, bz] }];
      s.fov = 40; s.dof = .4; s.dofRange = 5; return { tod: .07, grade: 'dawn', centre: r }; } }),
  'dp111-single': (s) => ({ stage: (u, t) => { const A = c117Anchored(t, true); if (!A) return null; const w = c117WhoE(s.cast111 && s.cast111[0]) || 'Gil', p = A.deck(.36 + (c117H(w.length, 3, 1)) * .3, .2), fy = A.yaw + Math.PI / 2 * A.land;
      c117Cast(w, p[0], p[1], p[2], fy, c117Pose2(s.mood111), { hat: w === 'Gil', talk: true }); const fx = -Math.sin(fy), fz = -Math.cos(fy);
      s.keys = [{ p: [p[0] + fx * 1.25 + fz * .25, p[1] + 1.62, p[2] + fz * 1.25 - fx * .25], l: [p[0], p[1] + 1.55, p[2]] }, { p: [p[0] + fx * 1.05 + fz * .2, p[1] + 1.6, p[2] + fz * 1.05 - fx * .2], l: [p[0], p[1] + 1.56, p[2]] }];
      s.fov = 30; s.dof = 1; s.dofRange = 1.3; c117Rim(p, s.keys[0].p, [1, .78, .55], .8, 3); return { tod: .055, grade: 'dawn', centre: p }; } }),
  'dp111-boat': (s) => ({ stage: (u, t) => { const B = c117Bay(); if (!B) return null; const tl = B.toLand, yaw = c117Yaw(tl[0], tl[1]), k = 30 - u * 8, bx = B.shore[0] - tl[0] * k, bz = B.shore[2] - tl[1] * k, M = c117BoatAt(bx, bz, yaw, t, true); const H = C117.LB;
      const seat = uu => c117Pt(M, [0, H.sheer(uu) - .62, H.pt(uu, 1, 1)[2]]); const a = seat(.36), b = seat(.62), c = seat(.16), d = seat(.86);
      c117Cast('Samuel', a[0], a[1], a[2], yaw + Math.PI, 'row', { seed: 1 }); c117Cast('Diego', b[0], b[1], b[2], yaw + Math.PI, 'row', { seed: 2 }); c117Cast('Gil', c[0], c[1], c[2], yaw, 'sit', { hat: true }); c117Cast('player', d[0], d[1], d[2], yaw, s.sub111 === 'buckle' ? 'whittle' : 'sit', { look: .15 });
      const tgt = s.sub111 === 'buckle' ? d : s.sub111 === 'mask' ? a : null;
      if (tgt) s.keys = [{ p: [tgt[0] + B.side[0] * .45 + tl[0] * 1.5, tgt[1] + 1.1, tgt[2] + B.side[1] * .45 + tl[1] * 1.5], l: [tgt[0], tgt[1] + (s.sub111 === 'buckle' ? .55 : 1.1), tgt[2]] }, { p: [tgt[0] + B.side[0] * .4 + tl[0] * 1.3, tgt[1] + 1.05, tgt[2] + B.side[1] * .4 + tl[1] * 1.3], l: [tgt[0], tgt[1] + (s.sub111 === 'buckle' ? .55 : 1.12), tgt[2]] }];
      else s.keys = [{ p: [d[0] - tl[0] * 1.6 + B.side[0] * .5, d[1] + 1.55, d[2] - tl[1] * 1.6 + B.side[1] * .5], l: [B.shore[0], SEA + 2.5, B.shore[2]] }, { p: [d[0] - tl[0] * 1.3 + B.side[0] * .45, d[1] + 1.5, d[2] - tl[1] * 1.3 + B.side[1] * .45], l: [B.shore[0], SEA + 2.6, B.shore[2]] }];
      s.fov = tgt ? 30 : 38; s.dof = tgt ? 1 : .45; s.dofRange = tgt ? 1.2 : 12; s.shake = .7; return { tod: .08, grade: 'dawn', centre: [bx, SEA + 1, bz] }; } }),
  'dp111-caravel': (s) => ({ stage: (u, t) => { const A = c117Anchored(t, false); if (!A) return null; const B = A.B, c = [B.shore[0] - B.toLand[0] * 14 + B.side[0] * 9, W117() + 1.4, B.shore[2] - B.toLand[1] * 14 + B.side[1] * 9];
      s.keys = [{ p: c, l: [B.anch.x, SEA + 4, B.anch.z] }, { p: [c[0] + B.side[0] * 2, c[1] + .2, c[2] + B.side[1] * 2], l: [B.anch.x, SEA + 4.5, B.anch.z] }]; s.fov = 34; s.dof = .3; s.dofRange = 30; return { tod: .07, grade: 'dawn', centre: c }; } }),
  /* the endings */
  'end111-pale-knock': (s) => c117EndDoor(s, { pale: true, open: 0 }), 'end111-gentle-knock': (s) => c117EndDoor(s, { pale: true, open: 1, steward: 'door' }),
  'end111-gentle-go': (s) => c117EndDoor(s, { pale: true, go: true }), 'end111-pale-morning': (s) => c117EndDoor(s, { morning: true }), 'end111-pale-search': (s) => c117EndDoor(s, { search: true }),
  'end111-sick-knock': (s) => c117EndDoor(s, { pale: true, open: 0, heir: true }),
  'end111-pale-door': (s) => c117EndRoom(s, { empty: true }), 'end111-sick-fever': (s) => c117EndRoom(s, { bed: true }), 'end111-sick-out': (s) => c117EndRoom(s, { bed: true, out: true }),
  'end111-sick-prelude': (s) => c117EndDoor(s, { ill: true }), 'end111-orig-approach': (s) => c117EndDoor(s, { orig: 'approach' }), 'end111-orig-how': (s) => c117EndDoor(s, { orig: 'how' }),
  'end111-orig-refuse': (s) => c117EndDoor(s, { orig: 'refuse' }), 'end111-orig-after': (s) => c117EndDoor(s, { morning: true, crowd: true }),
  'end111-hand-kin': (s) => c117EndDoor(s, { kin: true }), 'end111-hand-custom': (s) => ({ stage: (u, t) => { const A = c117Anchored(t, false); if (!A) return null; const B = A.B, tl = B.toLand, k = c117Sm(0, 1, u);
      const nx = B.shore[0] + tl[0] * (k * 4 - .5), nz = B.shore[2] + tl[1] * (k * 4 - .5); c117Cast('Newcomer', nx, Math.max(W117() - .3, c117Gy(nx, nz)), nz, c117Yaw(tl[0], tl[1]), 'stand', { mvf: 1, anim: t * 6, ok: 'cold' });
      c117BoatAt(B.shore[0] - tl[0] * 2.4, B.shore[2] - tl[1] * 2.4, c117Yaw(tl[0], tl[1]), t, false, { pitch: -.04 });
      s.keys = [{ p: [nx + tl[0] * 6 + B.side[0] * 2, c117Gy(nx + tl[0] * 6, nz + tl[1] * 6) + 1.5, nz + tl[1] * 6 + B.side[1] * 2], l: [nx, W117() + 1.2, nz] }, { p: [nx + tl[0] * 5 + B.side[0] * 1.6, c117Gy(nx + tl[0] * 5, nz + tl[1] * 5) + 1.5, nz + tl[1] * 5 + B.side[1] * 1.6], l: [nx, W117() + 1.4, nz] }];
      s.fov = 34; s.dof = .6; s.dofRange = 6; return { tod: .2, grade: 'day', centre: [nx, SEA + 1, nz] }; } })
};
/* a clear camera spot near a wanted one: line of sight to the subject, nothing within 0.8 m of the lens, no tree trunk in the way */
function c117Clear(cam, tgt) {
  const ok = (c) => { try { if (cameraBlocked104(c[0], c[1], c[2], .8)) return false; if (typeof los105 === 'function' && !los105(c, tgt)) return false; } catch (_) {}
    try { for (const tr of treeCanopies) { if (tr.felled) continue; const r = tr.sacred81 ? 3.4 : 2.2, dx = tr.x - c[0], dz = tr.z - c[2]; if (dx * dx + dz * dz < r * r) return false;
      const vx = tgt[0] - c[0], vz = tgt[2] - c[2], L = Math.hypot(vx, vz) || 1, t = Math.max(0, Math.min(1, ((tr.x - c[0]) * vx + (tr.z - c[2]) * vz) / (L * L))), px = c[0] + vx * t - tr.x, pz = c[2] + vz * t - tr.z; if (t > .05 && t < .92 && px * px + pz * pz < (tr.sacred81 ? 2.6 : .6) ** 2) return false; } } catch (_) {} return true; };
  if (ok(cam)) return cam; const dx = cam[0] - tgt[0], dz = cam[2] - tgt[2], d = Math.hypot(dx, dz) || 1, a0 = Math.atan2(dx, dz);
  for (const da of [.35, -.35, .7, -.7, 1.05, -1.05, 1.4, -1.4]) for (const k of [1, .8, .62, 1.25]) { const a = a0 + da, c = [tgt[0] + Math.sin(a) * d * k, cam[1], tgt[2] + Math.cos(a) * d * k]; if (ok(c)) return c; }
  return cam;
}
function c117ClearKeys(s, tgtAt) { if (s._clr || !s.keys || !s.keys.length) return; s._clr = 1; const t = tgtAt || (k => typeof k.l === 'function' ? k.l(0) : k.l); const c0 = c117Clear(s.keys[0].p, t(s.keys[0])), off = [c0[0] - s.keys[0].p[0], 0, c0[2] - s.keys[0].p[2]];
  for (const k of s.keys) if (Array.isArray(k.p)) k.p = [k.p[0] + off[0], k.p[1], k.p[2] + off[2]]; s._off = off; }
/* the Steward's door, by night or morning: the knock, the open door, the search, the Originals coming */
function c117EndDoor(s, o) { const st0 = c117EndDoor0(s, o); return { stage: (u, t) => { const r = st0.stage(u, t); if (r && s.keys) { if (!s._off) c117ClearKeys(s); else for (const k of s.keys) if (Array.isArray(k.p) && !k._o) { k.p = [k.p[0] + s._off[0], k.p[1], k.p[2] + s._off[2]]; k._o = 1; } } return r; } }; }
function c117EndDoor0(s, o) { return { stage: (u, t) => { const D = c117Door(); if (!D) return null; const out = (k) => [D.x + D.nx * k, D.y, D.z + D.nz * k], night = !(o.morning || o.search || o.kin || o.ill), side = [-D.nz, D.nx];
  const I = (typeof END111 !== 'undefined' && END111.cur) || {}, stewardDna = { who: 'player' };
  if (night) { c117Light(D.x - D.nx * 1.2, D.y + 1.4, D.z - D.nz * 1.2, 4, [1, .55, .25], o.open ? 1.6 : .7, true); }
  if (o.pale) { const k = o.go ? 1.2 + u * 6 : 1.4; const p = out(k); const a = c117Cast('Pale', p[0] + side[0] * (o.go ? .4 : 0), c117Gy(p[0], p[2]), p[2] + side[1] * (o.go ? .4 : 0), o.go ? D.yaw : D.yaw + Math.PI, o.go ? 'stand' : 'watch', { pale: true, mvf: o.go ? 1 : 0, anim: t * 5, ok: 'cold' }); a.pale = 1;
    if (o.open || o.go) { const q = o.go ? out(.9 + u * 6) : out(.25); c117Cast(o.heir ? 'Heir' : 'player', q[0] - side[0] * (o.go ? .4 : 0), c117Gy(q[0], q[2]), q[2] - side[1] * (o.go ? .4 : 0), o.go ? D.yaw : D.yaw, o.go ? 'stand' : 'hold', { mvf: o.go ? 1 : 0, anim: t * 5 + 1, held: o.go ? null : { m: 'lantern', hand: 'r', off: [0, -.05, 0], glow: { dy: .2, s: .8 } } }); }
    if (o.go) { const lp = out(.6); c117Put('lantern', c117TRS(lp[0], lp[1], lp[2], .4, 0, 0, 1)); c117Put('glow', c117TRS(lp[0], lp[1] + .2, lp[2], 0, 0, 0, .7), { add: true, tint: K117.glass, a: .5 }); c117Light(lp[0], lp[1] + .3, lp[2], 6, [1, .6, .25], 1.4, true); }
    const c = out(5.2); s.keys = [{ p: [c[0] + side[0] * 0.7, c[1] + 1.5, c[2] + side[1] * 0.7], l: [D.x, D.y + 1.3, D.z] }, { p: [c[0] + side[0] * 0.7 - D.nx * .8, c[1] + 1.45, c[2] + side[1] * 0.7 - D.nz * .8], l: [D.x, D.y + 1.35, D.z] }];
    if (o.go) s.keys = [{ p: [D.x + D.nx * 1.5 - side[0] * 0.7, D.y + 1.4, D.z + D.nz * 1.5 - side[1] * 0.7], l: out(4) }, { p: [D.x + D.nx * 1.2 - side[0] * 0.7, D.y + 1.35, D.z + D.nz * 1.2 - side[1] * 0.7], l: out(6) }];
    s.fov = 34; s.dof = .7; s.dofRange = 3; return { tod: .82, grade: 'pale', fog: .25, centre: [D.x, D.y + 1, D.z] }; }
  if (o.morning || o.search) { const N = c117Natives(o.crowd ? 6 : 3); N.forEach((e, i) => { const ang = (i - (N.length - 1) / 2) * .45, r = o.search ? 3 + (i % 2) * 4 + u * 2 : 3.2, x = D.x + (D.nx * Math.cos(ang) + side[0] * Math.sin(ang)) * r, z = D.z + (D.nz * Math.cos(ang) + side[1] * Math.sin(ang)) * r;
      c117CastEnt(e, x, c117Gy(x, z), z, o.search ? D.yaw + ang * 2 + Math.sin(t * .5 + i) : c117Yaw(D.x - x, D.z - z), o.search ? 'stand' : (i % 2 ? 'fold' : 'watch'), { mvf: o.search ? .8 : 0, anim: t * 4 + i }); });
    const c = out(6.5); s.keys = [{ p: [c[0] - side[0] * 0.7, c[1] + 1.9, c[2] - side[1] * 0.7], l: [D.x, D.y + 1.1, D.z] }, { p: [c[0] - side[0] * 0.7, c[1] + 1.7, c[2] - side[1] * 0.7], l: [D.x, D.y + 1.2, D.z] }];
    s.fov = 36; s.dof = .5; s.dofRange = 5; return { tod: o.search ? .2 : .04, grade: o.search ? 'grief' : 'dawn', centre: [D.x, D.y + 1, D.z] }; }
  if (o.ill) { const p = out(.6); c117Cast('player', p[0], p[1], p[2], D.yaw, 'grieve', {}); const q = out(4 - u * 1.5); c117Cast('Finder', q[0], c117Gy(q[0], q[2]), q[2], D.yaw + Math.PI, 'stand', { mvf: .6, anim: t * 4 });
    s.keys = [{ p: [p[0] + side[0] * 0.7 + D.nx * 1.4, p[1] + 1.1, p[2] + side[1] * 0.7 + D.nz * 1.4], l: [p[0], p[1] + .7, p[2]] }, { p: [p[0] + side[0] * 0.7 + D.nx * 1.2, p[1] + 1.0, p[2] + side[1] * 0.7 + D.nz * 1.2], l: [p[0], p[1] + .72, p[2]] }];
    s.fov = 32; s.dof = .8; s.dofRange = 2.5; return { tod: .53, grade: 'grief', centre: p }; }
  if (o.kin) { const p = out(1.2); c117Cast('Heir', p[0], c117Gy(p[0], p[2]), p[2], D.yaw, 'oath', {}); c117Natives(5).forEach((e, i) => { const x = p[0] + D.nx * 4 + side[0] * (i - 2) * 1.3, z = p[2] + D.nz * 4 + side[1] * (i - 2) * 1.3; c117CastEnt(e, x, c117Gy(x, z), z, D.yaw + Math.PI, i % 2 ? 'watch' : 'fold'); });
    s.keys = [{ p: [p[0] + D.nx * 6.5 + side[0] * .8, p[1] + 1.1, p[2] + D.nz * 6.5 + side[1] * .8], l: [p[0], p[1] + 1.6, p[2]] }, { p: [p[0] + D.nx * 5.5 + side[0] * .6, p[1] + 1.0, p[2] + D.nz * 5.5 + side[1] * .6], l: [p[0], p[1] + 1.7, p[2]] }];
    s.fov = 34; s.dof = .6; s.dofRange = 4; return { tod: .2, grade: 'gold', centre: p }; }
  if (o.orig) { const N = c117Natives(o.orig === 'refuse' ? 4 : 3), st = c117Door(); const p = out(o.orig === 'how' ? .8 : .4);
    if (o.orig !== 'refuse') c117Cast('player', p[0], c117Gy(p[0], p[2]), p[2], D.yaw, o.orig === 'how' ? 'kneel' : 'stand', {});
    N.forEach((e, i) => { const k = o.orig === 'approach' ? 12 - u * 6 + i * .8 : o.orig === 'how' ? 2.1 : 7, x = D.x + D.nx * k + side[0] * (i - 1) * (o.orig === 'refuse' ? 1.4 : 1.1), z = D.z + D.nz * k + side[1] * (i - 1) * (o.orig === 'refuse' ? 1.4 : 1.1);
      c117CastEnt(e, x, c117Gy(x, z), z, o.orig === 'refuse' ? D.yaw + Math.PI + .6 : D.yaw + Math.PI, o.orig === 'refuse' ? 'fold' : 'stand', { mvf: o.orig === 'approach' ? 1 : 0, anim: t * 5 + i, fight: o.orig === 'how' && i === 1 ? { st: 'orig.staffGuard', k: .5 } : null }); });
    const c = out(o.orig === 'how' ? 1.2 : 4); s.keys = [{ p: [c[0] + side[0] * 0.7, c[1] + (o.orig === 'how' ? .7 : 1.4), c[2] + side[1] * 0.7], l: [D.x + D.nx * 2, D.y + 1.1, D.z + D.nz * 2] }, { p: [c[0] + side[0] * 0.7, c[1] + (o.orig === 'how' ? .6 : 1.35), c[2] + side[1] * 0.7], l: [D.x + D.nx * 2, D.y + 1.15, D.z + D.nz * 2] }];
    s.fov = 34; s.dof = .6; s.dofRange = 4; return { tod: o.orig === 'refuse' ? .56 : .58, grade: o.orig === 'how' ? 'night' : 'dusk', centre: [D.x, D.y + 1, D.z] }; }
  return null; } }; }
/* the room: an empty place at the table, or the sickbed by a candle that goes out */
function c117EndRoom(s, o) { return { stage: (u, t) => { const C = c117Sets().cabin, F = c117F(C, 0); c117Put('cabin', c117TRS(C[0], C[1], C[2], 0, 0, 0, 1)); const cp = F(-.1, .82, -.95), dim = o.out ? 1 - c117Sm(.35, .8, u) : 1, fl = (1 + Math.sin(t * 15) * .07) * dim;
  if (dim > .02) { c117Put('flame', c117TRS(cp[0], cp[1], cp[2], 0, 0, 0, fl), { add: true, tint: K117.flame }); c117Put('glowS', c117TRS(cp[0], cp[1] + .04, cp[2], 0, 0, 0, 1.3 * fl), { add: true, tint: K117.flameC, a: .22 }); c117Light(cp[0], cp[1] + .1, cp[2], 5.5, [1, .62, .3], 1.7 * dim, true); }
  const wp = F(1.7, 1.35, .3); c117Light(wp[0], wp[1], wp[2], 3.5, [.45, .58, .95], .55 + (1 - dim) * .3, false); c117Beam(F(1.92, 1.4, .3), F(.25, 0, .05), .3, .8, [.5, .62, 1], .1);
  if (o.bed) { const b = F(-1.2, .78, .9); c117Cast('player', b[0], b[1], b[2] + .5, Math.PI, 'lie', {}); const I = (typeof END111 !== 'undefined' && END111.cur) || {}; if (I.nursedBy && I.nursedBy.length || !o.out) { const n = F(-.45, 0, .7); c117Cast(c117WhoE(I.nursedBy && I.nursedBy[0]) || 'Inés', n[0], C[1], n[2], -Math.PI / 2, o.out ? 'grieve' : 'pray', { scarf: 1, scarfC: [.6, .5, .4] }); }
    s.keys = [{ p: F(.9, 1.25, -.2), l: F(-1.1, .85, .9) }, { p: F(.7, 1.15, -.05), l: F(-1.1, .85, .95) }]; }
  else { const b = F(.2, 0, -.2); c117Put('stool', c117TRS(b[0], C[1], b[2], .3, 0, 0, 1)); const bw = F(.35, .66, -.8); c117Put('cup', c117TRS(bw[0], bw[1], bw[2], 0, 0, 0, 1.2)); s.keys = [{ p: F(1.3, 1.2, .9), l: F(.25, .6, -.6) }, { p: F(1.1, 1.1, .7), l: F(.25, .62, -.62) }]; }
  s.fov = 34; s.dof = .8; s.dofRange = 2.2; return { tod: .88, sunF: .04, amb: .07, centre: F(0, 1, 0), only: true, noWorld: true, grade: o.out || o.empty ? 'grief' : 'candle' }; } }; }
/* restage a reel's plate shots before its first frame */
function c117Restage() {
  if (!CINE84.on || S.cinema117 === false) return; const list = CINE84.shots; if (!list || list._c117) return; list._c117 = 1;
  for (const s of list) { if (!s || !s.plate || s.act117) continue; const f = C117_PLATES[s.plate]; if (!f) continue; let st = null; try { st = f(s); } catch (_) {} if (!st || !st.stage) continue;
    const plate = s.plate; s.act117 = (u, t) => { const r = st.stage(u, t); if (!r) { if (!s._lost) { s._lost = 1; s.plate = plate; } } return r || {}; }; s._plate117 = plate; delete s.plate; s.force = true;
    /* a first camera so the reel's own checks pass; the stage writes the real keys on its first frame */
    try { const fr = c117Bay(); const c = fr ? [fr.shore[0], SEA + 3, fr.shore[2]] : [P.x, P.y + 2, P.z]; s.keys = s.keys && s.keys.length ? s.keys : [{ p: c, l: [c[0] + 1, c[1], c[2]] }, { p: c, l: [c[0] + 1, c[1], c[2]] }]; } catch (_) {} }
}
HH.on('cinematic:start', function () { try { c117Restage(); } catch (_) {} }, { id: 'claudeA-cinema117-restage', owner: 'claudeA' });
C117_POSE.spy = (A) => { A.ra = 1.5; A.rf = 2.0; A.rz = .25; A.la = 1.2; A.lf = 1.8; A.lz = -.3; A.H1[0] = .05; };
C117_BUILD.glass = d => { mbCyl(d, [0, 0, 0], [0, .32, 0], .025, .02, 8, K117.brass, true); mbCyl(d, [0, .3, 0], [0, .34, 0], .028, .028, 8, K117.oakD, true); };
/* ---------- 7. cinema mode (pause menu): the Director Mode / Rockstar Editor of Esmaru: Those Who Come Home ---------- */
/* Free camera (you fly as the lens: the usual move, look and fly controls on keyboard, pad or touch), focal length, the grade,
   letterbox and grain, time of day and weather (only on screen: the island's clock and weather are not touched), freeze time,
   actors (anyone from the island in any pose), keyframed camera moves with depth of field, reels saved on this device, and
   photos with the grade and bars burned in. Everything is put back when you leave. */
const CM117 = { on: false, preview: null, u: 0, fov: 50, tod: null, rain: null, grade: 'none', bars: 0, grain: false, hideBody: true, actors: [], keys: [], dur: 8, dof: .6, reel: [], saved: null, ui: true };
const CM117_KEY = 'hh117-reels';
function cm117Reels() { try { return JSON.parse(localStorage.getItem(CM117_KEY) || '[]') || []; } catch (_) { return []; } }
function cm117SaveReels(list) { try { localStorage.setItem(CM117_KEY, JSON.stringify(list.slice(-24))); return true; } catch (_) { return false; } }
function cm117Who() { const out = ['player', 'Gil', 'Inés', 'Willa', 'Battista', 'Samuel', 'Diego', 'Arkaitz', 'Fray Tomás']; try { for (const e of villagers()) { if (e.dead || !e.v || !e.v.name) continue; if (!out.includes(e.v.name)) out.push(e.v.name); if (out.length > 40) break; } } catch (_) {} return out; }
function cm117Enter() {
  if (CM117.on || !running) return; CM117.saved = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, pitch: P.pitch, flying: P.flying, vm: S.viewmodel, frozen: typeof timeFrozen !== 'undefined' ? timeFrozen : false, vbf: VB.fov };
  CM117.on = true; document.body.classList.add('cm117'); CM117.tod = null; CM117.rain = null; P.flying = true; S.viewmodel = false; try { setHud(false); } catch (_) {} cm117Dom(); cm117Sync(); toast('cm117', 'Cinema mode: fly to frame the shot. Leave with Exit.', 2600);
}
function cm117Exit() {
  if (!CM117.on) return; const v = CM117.saved || {}; CM117.on = false; document.body.classList.remove('cm117'); CM117.preview = null; if (typeof CINE84 !== 'undefined' && CINE84.on && /^cinema117/.test(CINE84.name)) cine84Stop('cinema');
  P.x = v.x; P.y = v.y; P.z = v.z; P.yaw = v.yaw; P.pitch = v.pitch; P.vx = P.vy = P.vz = 0; P.flying = v.flying; S.viewmodel = v.vm; VB.fov = v.vbf || 0; try { timeFrozen = v.frozen; } catch (_) {}
  CM117.tod = null; CM117.rain = null; c117Grade('none'); const el = document.getElementById('cm117'); if (el) el.remove(); for (const id of ['cm117bars', 'cm117grain', 'cm117show']) { const e = document.getElementById(id); if (e) e.remove(); }
  try { setHud(true); } catch (_) {}
}
/* the lens and the frame, every render */
CM117.stageFrame = function () { if (!CM117.on) return; for (const a of CM117.actors) c117Cast(a.who, a.x, a.y, a.z, a.yaw, a.pose, { hat: a.who === 'Gil', scarf: a.who === 'Inés' ? 1 : 0, scarfC: [.62, .5, .38], k: (c117Now() * .12) % 1 }); };
HH.on('render:before', function () { if (CM117.on && !document.getElementById('cm117')) { try { cm117Dom(); cm117Sync(); } catch (_) {} } if (!CM117.on || (typeof CINE84 !== 'undefined' && CINE84.on)) return; try { const was = VB.fov; VB.fov = 0; const asp = cv.width / Math.max(1, cv.height), base = camFovY(asp) * 180 / Math.PI; VB.fov = (asp < 1 ? CM117.fov + 13 : CM117.fov) - base; if (!isFinite(VB.fov)) VB.fov = was; } catch (_) {} }, { id: 'claudeA-cinema117-lens', owner: 'claudeA', order: -50 });
/* photos: read the frame right after it is drawn, then burn in the grade, the bars and a little grain */
HH.on('render:after', function () { if (!CM117.shoot || C117.depth > 1 || gl.getParameter(gl.FRAMEBUFFER_BINDING)) return;   /* the water's mirror ends here too, with the screen still empty: a black photograph */ const want = CM117.shoot; CM117.shoot = null; try { const W = cv.width, H = cv.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const g = GRADE117[CM117.grade] || null;
    if (g) x.filter = `contrast(${g.con}) saturate(${g.sat}) brightness(${g.bri})`; x.drawImage(cv, 0, 0); x.filter = 'none';
    if (g) { x.globalCompositeOperation = g.blend === 'color' ? 'color' : 'soft-light'; x.fillStyle = g.tint; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; const vg = x.createRadialGradient(W / 2, H * .48, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${g.vig})`); x.fillStyle = vg; x.fillRect(0, 0, W, H); }
    if (CM117.bars) { const h = Math.max(0, (H - W / CM117.bars) / 2); x.fillStyle = '#000'; x.fillRect(0, 0, W, h); x.fillRect(0, H - h, W, h); }
    if (CM117.grain) { const id = x.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 18; d[i] += n; d[i + 1] += n; d[i + 2] += n; } x.putImageData(id, 0, 0); }
    const url = c.toDataURL('image/jpeg', .92), a = document.createElement('a'); a.href = url; a.download = 'esmaru-' + new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19) + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); CM117.lastPhoto = url.length; toast('cm117', 'Photo saved.', 1600); } catch (err) { toast('cm117', 'The photo could not be saved here.', 2200); } }, { id: 'claudeA-cinema117-photo', owner: 'claudeA', order: 100001 });
function cm117Look() { const fx = -Math.sin(P.yaw) * Math.cos(P.pitch), fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * Math.cos(P.pitch), e = [P.x, P.y + (P.eye || 1.6), P.z]; return { p: e, l: [e[0] + fx * 6, e[1] + fy * 6, e[2] + fz * 6] }; }
/* shots: the recorded keys become a CINE84 shot; actors, time, weather and grade ride along */
function cm117Shot(rec) { const actors = (rec.actors || []).map(a => Object.assign({}, a)); return { keys: rec.keys.map(k => ({ p: k.p.slice(), l: k.l.slice() })), dur: rec.dur, fov: rec.fov, dof: rec.dof || 0, dofRange: 4, force: true, cut: 'fade', tag: 'cinema117', caption: '',
  act117: () => { for (const a of actors) c117Cast(a.who, a.x, a.y, a.z, a.yaw, a.pose, { hat: a.who === 'Gil', scarf: a.who === 'Inés' ? 1 : 0, scarfC: [.62, .5, .38], k: (c117Now() * .12) % 1 }); return { tod: rec.tod == null ? undefined : rec.tod, rain: rec.rain == null ? undefined : rec.rain, grade: rec.grade || 'none' }; } }; }
function cm117Rec() { if (CM117.keys.length < 2) return null; return { keys: CM117.keys.slice(), dur: CM117.dur, fov: CM117.fov, dof: CM117.dof, tod: CM117.tod, rain: CM117.rain, grade: CM117.grade, actors: CM117.actors.slice() }; }
function cm117Play(recs) { const shots = recs.map(cm117Shot); if (!shots.length) return; CM117.panelHidden = true; cm117Sync(); cine84Play('cinema117', shots, { skippable: true, onEnd: () => { CM117.panelHidden = false; cm117Sync(); } }); }
function cm117Dom() {
  let el = document.getElementById('cm117'); if (el) return el; el = document.createElement('div'); el.id = 'cm117';
  const st = document.createElement('style'); st.id = 'cm117css'; st.textContent = `#cm117{position:fixed;z-index:40;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:min(330px,88vw);max-height:84vh;overflow:auto;background:#15110dee;color:#f1e6cf;border:1px solid #d7bd8a55;border-radius:8px;padding:10px 12px;font:13px/1.35 Georgia,serif;touch-action:pan-y}
#cm117 h3{margin:8px 0 4px;font-size:13px;color:#e4c588;letter-spacing:.04em;text-transform:uppercase}#cm117 .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:3px 0}#cm117 button{min-height:36px;padding:6px 10px;border:1px solid #d7bd8a66;border-radius:5px;background:#2a2016;color:#f4e8ce;font:600 13px Georgia,serif;cursor:pointer}
#cm117 button:hover,#cm117 button:focus-visible{background:#3d2d1e;outline:2px solid #e4c588}#cm117 select,#cm117 input[type=text]{min-height:32px;background:#221a12;color:#f4e8ce;border:1px solid #d7bd8a55;border-radius:4px;font:13px Georgia,serif;max-width:100%}
#cm117 input[type=range]{flex:1;min-width:120px;accent-color:#e4c588}#cm117 label{min-width:64px}#cm117 .k{color:#cdb98f;font-size:12px}#cm117show{position:fixed;z-index:40;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-height:40px;padding:8px 12px;border-radius:6px;border:1px solid #d7bd8a66;background:#15110dcc;color:#f4e8ce;font:600 13px Georgia,serif}
#cm117bars:before,#cm117bars:after{content:'';position:fixed;left:0;right:0;background:#000;height:var(--bh,0);z-index:6;pointer-events:none}#cm117bars:before{top:0}#cm117bars:after{bottom:0}
body.cm117 #mm111,body.cm117 #compass837,body.cm117 #chev837,body.cm117 #qg837,body.cm117 #obj837,body.cm117 #cbPrompt,body.cm117 #lawMarks,body.cm117 #bubbles,body.cm117 #emotes{visibility:hidden!important}
#cm117grain{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:.07;background-size:180px 180px;animation:cm117g .25s steps(3) infinite}@keyframes cm117g{0%{background-position:0 0}33%{background-position:-60px 40px}66%{background-position:50px -30px}}`;
  if (!document.getElementById('cm117css')) document.head.appendChild(st);
  const opt = (arr, cur) => arr.map(v => `<option value="${String(v[0])}"${String(v[0]) === String(cur) ? ' selected' : ''}>${v[1]}</option>`).join('');
  el.innerHTML = `<div class="r"><b style="flex:1">Cinema mode</b><button data-c="hide">Hide</button><button data-c="photo">Photo</button><button data-c="exit">Exit</button></div>
<h3>Lens</h3><div class="r"><label>Focal</label><input type="range" min="14" max="90" step="1" data-v="fov"><span class="k" data-o="fov"></span></div>
<div class="r"><label>Focus</label><input type="range" min="0" max="1" step=".05" data-v="dof"><span class="k" data-o="dof"></span></div>
<h3>Look</h3><div class="r"><label>Grade</label><select data-v="grade">${opt(Object.keys(GRADE117).map(k => [k, k === 'none' ? 'None' : k[0].toUpperCase() + k.slice(1)]), CM117.grade)}</select></div>
<div class="r"><label>Bars</label><select data-v="bars">${opt([[0, 'None'], [2.39, '2.39 : 1'], [2, '2 : 1'], [1.85, '1.85 : 1'], [1.333, '4 : 3']], CM117.bars)}</select><button data-c="grain">Grain</button></div>
<h3>World (only on screen)</h3><div class="r"><label>Time</label><input type="range" min="-.01" max="1" step=".005" data-v="tod"><span class="k" data-o="tod"></span></div>
<div class="r"><label>Weather</label><select data-v="rain">${opt([['', 'As it is'], [0, 'Clear'], [.5, 'Rain'], [1, 'Downpour']], '')}</select><button data-c="freeze">Freeze</button></div>
<h3>Actors</h3><div class="r"><select data-v="who">${opt(cm117Who().map(w => [w, w === 'player' ? 'You' : w]), 'player')}</select><select data-v="pose">${opt(Object.keys(C117_POSE).map(k => [k, k]), 'stand')}</select></div>
<div class="r"><button data-c="place">Place in front</button><button data-c="clearA">Clear</button><span class="k" data-o="na"></span></div>
<h3>Shot</h3><div class="r"><button data-c="key">Add key</button><button data-c="play">Play</button><button data-c="clearK">Clear</button><span class="k" data-o="nk"></span></div>
<div class="r"><label>Length</label><input type="range" min="2" max="24" step="1" data-v="dur"><span class="k" data-o="dur"></span></div>
<h3>Reel</h3><div class="r"><button data-c="add">Add shot to reel</button><button data-c="playR">Play reel</button><span class="k" data-o="nr"></span></div>
<div class="r"><input type="text" maxlength="40" placeholder="Reel name" data-v="name"><button data-c="save">Save</button></div><div class="r"><select data-v="load"></select><button data-c="loadR">Load</button><button data-c="del">Delete</button></div>`;
  document.body.appendChild(el);
  const val = (k) => el.querySelector(`[data-v="${k}"]`);
  el.addEventListener('input', e => { const k = e.target.dataset.v; if (!k) return; const v = e.target.value;
    if (k === 'fov') CM117.fov = +v; else if (k === 'dof') CM117.dof = +v; else if (k === 'dur') CM117.dur = +v; else if (k === 'grade') CM117.grade = v; else if (k === 'bars') CM117.bars = +v; else if (k === 'tod') CM117.tod = +v < 0 ? null : +v; else if (k === 'rain') CM117.rain = v === '' ? null : +v; cm117Sync(); });
  el.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; e.stopPropagation(); const c = b.dataset.c; try { sfx.ui(); } catch (_) {}
    if (c === 'exit') return cm117Exit(); if (c === 'hide') { CM117.panelHidden = true; return cm117Sync(); } if (c === 'photo') { CM117.shoot = 1; return; } if (c === 'grain') CM117.grain = !CM117.grain;
    if (c === 'freeze') { try { timeFrozen = !timeFrozen; toast('cm117', timeFrozen ? 'Time frozen' : 'Time runs', 1200); } catch (_) {} }
    if (c === 'place') { const L = cm117Look(), fx = L.l[0] - L.p[0], fz = L.l[2] - L.p[2], fl = Math.hypot(fx, fz) || 1, x = L.p[0] + fx / fl * 2.6, z = L.p[2] + fz / fl * 2.6; CM117.actors.push({ who: val('who').value, pose: val('pose').value, x, y: c117Gy(x, z), z, yaw: c117Yaw(-fx, -fz) }); }
    if (c === 'clearA') CM117.actors.length = 0; if (c === 'key') CM117.keys.push(cm117Look()); if (c === 'clearK') CM117.keys.length = 0;
    if (c === 'play') { const r = cm117Rec(); if (!r) toast('cm117', 'Add at least two keys: frame, Add key, move, Add key.', 2600); else cm117Play([r]); }
    if (c === 'add') { const r = cm117Rec(); if (!r) toast('cm117', 'Add at least two keys first.', 2000); else { CM117.reel.push(r); CM117.keys = []; } }
    if (c === 'playR') { if (CM117.reel.length) cm117Play(CM117.reel); else toast('cm117', 'The reel is empty.', 1600); }
    if (c === 'save') { const n = (val('name').value || 'Reel').trim().slice(0, 40); if (!CM117.reel.length) toast('cm117', 'Add shots to the reel first.', 1800); else { const L = cm117Reels().filter(r => r.name !== n); L.push({ name: n, at: Date.now(), shots: CM117.reel }); toast('cm117', cm117SaveReels(L) ? 'Reel saved on this device.' : 'This device is full; the reel was not saved.', 2000); } }
    if (c === 'loadR' || c === 'del') { const n = val('load').value, L = cm117Reels(), r = L.find(q => q.name === n); if (r && c === 'loadR') { CM117.reel = r.shots || []; toast('cm117', 'Loaded ' + n, 1400); } if (r && c === 'del') { cm117SaveReels(L.filter(q => q.name !== n)); } }
    cm117Sync(); });
  return el;
}
function cm117Sync() {
  const el = document.getElementById('cm117'); if (!el) return; const set = (k, v) => { const o = el.querySelector(`[data-o="${k}"]`); if (o) o.textContent = v; }, val = (k) => el.querySelector(`[data-v="${k}"]`);
  val('fov').value = CM117.fov; val('dof').value = CM117.dof; val('dur').value = CM117.dur; val('tod').value = CM117.tod == null ? -.01 : CM117.tod;
  set('fov', Math.round(24 / Math.tan(CM117.fov * Math.PI / 360) / 2.0) + ' mm'); set('dof', CM117.dof ? Math.round(CM117.dof * 100) + '%' : 'off'); set('dur', CM117.dur + ' s');
  set('tod', CM117.tod == null ? 'live' : (() => { const h = (CM117.tod * 24 + 6) % 24; return String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(h % 1 * 60)).padStart(2, '0'); })());
  set('na', CM117.actors.length ? CM117.actors.length + ' placed' : ''); set('nk', CM117.keys.length + ' keys'); set('nr', CM117.reel.length + ' shots');
  const ld = val('load'); if (ld) ld.innerHTML = cm117Reels().map(r => `<option>${String(r.name).replace(/[<&"]/g, '')}</option>`).join('') || '<option value="">No saved reels</option>';
  el.style.display = CM117.panelHidden ? 'none' : ''; let sh = document.getElementById('cm117show');
  if (CM117.panelHidden && CM117.on && !(typeof CINE84 !== 'undefined' && CINE84.on)) { if (!sh) { sh = document.createElement('button'); sh.id = 'cm117show'; sh.textContent = 'Cinema'; sh.onclick = e => { e.stopPropagation(); CM117.panelHidden = false; cm117Sync(); }; document.body.appendChild(sh); } } else if (sh) sh.remove();
  let bars = document.getElementById('cm117bars'); if (!bars) { bars = document.createElement('div'); bars.id = 'cm117bars'; document.body.appendChild(bars); }
  const H = innerHeight, W = innerWidth; bars.style.setProperty('--bh', CM117.bars ? Math.max(0, (H - W / CM117.bars) / 2) + 'px' : '0px');
  let gr = document.getElementById('cm117grain'); if (CM117.grain) { if (!gr) { gr = document.createElement('div'); gr.id = 'cm117grain'; const n = document.createElement('canvas'); n.width = n.height = 90; const x = n.getContext('2d'), id = x.createImageData(90, 90); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } x.putImageData(id, 0, 0); gr.style.backgroundImage = `url(${n.toDataURL()})`; document.body.appendChild(gr); } } else if (gr) gr.remove();
}
HH.on('openPause:filter', function (r) { try { const p = scr && scr.querySelector('.panel'); if (p && !p.querySelector('#cm117b') && running && !bmOn && !IN.on && S.cinema117 !== false) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'cm117b'; b.innerHTML = 'Cinema mode<small>Free camera, lens, light, actors and your own shots. Nothing in the world changes.</small>'; b.onclick = e => { e.stopPropagation(); try { resumeGame(); } catch (_) {} setTimeout(() => { try { cm117Enter(); } catch (err) { logErr?.(err && err.message, 'cinema117 enter'); } }, 90); }; p.appendChild(b); } } catch (_) {} return r; }, { id: 'claudeA-cinema117-pause', owner: 'claudeA', order: 20117 });
/* leaving the game (title, a new world) leaves cinema mode */
HH.on('startGame:before', function () { if (CM117.on) cm117Exit(); }, { id: 'claudeA-cinema117-newgame', owner: 'claudeA', order: 117 });
try { window.HHC117 = { C117, CM117, enter: cm117Enter, exit: cm117Exit, opening: c117OpeningShots, restage: c117Restage, bay: c117Bay, put: c117Put, cast: c117Cast }; } catch (_) {}
try { HH.cinema117 = { put: c117Put, cast: c117Cast, light: c117Light, beam: c117Beam, grade: c117Grade, enter: cm117Enter, exit: cm117Exit }; } catch (_) {}

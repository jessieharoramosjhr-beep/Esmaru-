/* User-supplied Meshy character. Original UVs, PBR maps and four skin weights.
   Existing game pose evaluation owns movement, interactions and hand poses.
   23 Dec 2026, Jessie: "make a more masculine version of my hand for playing as Mateo". The model's own hands come off at the
   wrist when it loads and the masculine sculpt of Jessie's hand goes on (HANDSKIN, 055va), in third person and wherever his
   arms are drawn. Measured off mesh.bin: his wrist is 51 by 65 mm; 86 mm across the knuckles is the mean man's (docs/HANDS.md).
   If anything fails he keeps the hands he came with (api.handErr says why). */
const ALVARO_MESH=(()=>{
 const api={ready:false,error:null,draws:0,armDraws:0,meta:null,outfitReady:false,outfitError:null,outfitDraws:0,hatDraws:0,wearFor:null},root='characters/don-alvaro/';let data,body,arms,program,maps,empty,hair,hairMaps,scalp,garment,hat,garmentMaps,legs1411,hands=null;
 /* 1.14.11: the legs and feet alone (hips down), for first person: looking down at your own feet, and the kick */
 const LEG1411=new Set([7,8,9,10,22,23,24,25]);
 function legsOf1411(a){const out=[];for(let i=0;i<a.length;i+=75){let keep=true;for(let k=0;k<3&&keep;k++){const v=i+k*25;let best=17;for(let j=18;j<21;j++)if(a[v+j+4]>a[v+best+4])best=j;if(!LEG1411.has(Math.round(a[v+best])))keep=false;}if(keep)for(let k=0;k<75;k++)out.push(a[i+k]);}return new Float32Array(out);}
 const is=d=>d?.castId==='pc.founder';
 /* his wrists, measured on the mesh: the joint, the middle of the arm there, half its width each way; and the skin's colour round
    each one, twelve steps from the outside of the arm, read off albedo.png just above the cut */
 const WRISTS=[{h:19,e:4,c:[-.0015,.007],cut:.005,rx:.0248,rz:.0322},{h:21,e:6,c:[.0015,-.0005],cut:.005,rx:.0248,rz:.0325}];
 const RINGS=[[[.598,.343,.218],[.565,.325,.208],[.569,.331,.214],[.588,.353,.231],[.588,.341,.22],[.576,.345,.227],[.565,.335,.216],[.616,.365,.231],[.576,.337,.214],[.616,.361,.231],[.604,.349,.224],[.596,.337,.22]],[[.612,.357,.239],[.569,.322,.212],[.567,.325,.216],[.598,.353,.235],[.588,.347,.229],[.58,.349,.235],[.576,.341,.22],[.612,.369,.243],[.58,.335,.214],[.584,.341,.212],[.624,.365,.235],[.594,.335,.216]]];
 const SHARE=y=>{const t=Math.max(0,Math.min(1,(y+.014)/.044));return t*t*(3-2*t);};
 function handsOff(a,r){if(typeof HANDSKIN==='undefined'||!BHANDS.on)return[a,r];const O0=data.origins.map(v=>v.slice()),D0={...data.dims};
  try{for(const w of WRISTS){data.origins[w.h][0]+=w.c[0];data.origins[w.h][2]+=w.c[1];}data.dims.handW=1.2;const D=data.dims,O=data.origins,p=a.slice(),q=r.slice();HANDSKIN.moveWrists(p,25,WRISTS);HANDSKIN.moveWrists(q,25,WRISTS);
   HANDSKIN.fingers(D,O);const b=HANDSKIN.cutHands(p,oldFingers(O,O0),WRISTS,SHARE),m=HANDSKIN.cutHands(q,oldFingers(O,O0),WRISTS,SHARE);
   hands=HANDSKIN.fit({D,O,sex:'m',share:SHARE,fore:[4,6],sk:[.615,.365,.24],wr:WRISTS.map(w=>({cx:0,cz:0,rx:w.rx,rz:w.rz})),ring:RINGS});if(!hands)throw Error('no sculpted hand');
   api.hands={cut:(a.length-b.length)/75,vertices:hands.lod[0].vertices};data.vertices=b.length/25;data.armVertices=m.length/25;return[b,m];
  }catch(e){hands=null;data.origins=O0;data.dims=D0;api.handErr=String(e&&e.message||e);return[a,r];}}
 /* the mesh's own finger vertices are still stored from its own finger joints while it is being cut */
 function oldFingers(O,O0){return O.map((v,i)=>i>=26?O0[i]:v);}
 /* GPU-compressed maps first (000z-astc-textures.js), the PNG otherwise */
 function texture(name,ext='.png'){return ASTC1500.load(root+name).then(t=>t||png(name,ext));}
 function png(name,ext='.png'){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{const active=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);const prior=gl.getParameter(gl.TEXTURE_BINDING_2D),tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texFit1411(im));gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D);gl.bindTexture(gl.TEXTURE_2D,prior);gl.activeTexture(active);resolve(tx);};im.onerror=()=>reject(Error('Could not load Álvaro '+name));im.src=root+name+ext;});}
 function skinArr(a,belly){const out=new Float32Array(a.length/25*28);for(let i=0,j=0,k=0;i<a.length;i+=25,j+=28,k++){out.set(a.subarray(i,i+25),j);const b=Math.round(a[i+17]);out[j+25]=a[i+1]+data.origins[b][1];out[j+26]=[2,14,15].includes(b)?4:[3,5,16,17].includes(b)?1:[4,6,18,20].includes(b)?2:[19,21].includes(b)||b>=26?3:[7,9].includes(b)?5:[8,10].includes(b)?6:b>=22&&b<=25?7:0;if(belly&&out[j+26]===0)out[j+26]=Math.min(.45,belly[k]*.45);out[j+27]=a[i]+data.origins[b][0];}return out;}
 function skinBuffer(a){return buffer(skinArr(a));}
 /* ALVARO_BODY (055zzp) reshapes him with fat, muscle and hunger: the reshaped arrays go back into the same buffers, once a
    night. Region 0 (the torso) carries the belly's weight in its fraction (0..0.45, every test of it is r<.5), so his
    normal map's abs can fade under a gut (uGut). */
 function garmentArr(a){const out=new Float32Array(a.length/26*28);for(let i=0,j=0;i<a.length;i+=26,j+=28){out.set(a.subarray(i,i+25),j);out[j+25]=a[i+25];}return out;}
 api.upload=function(kind,a,belly){try{if(kind==='body'){gl.bindBuffer(gl.ARRAY_BUFFER,body);gl.bufferSubData(gl.ARRAY_BUFFER,0,skinArr(a,belly));gl.bindBuffer(gl.ARRAY_BUFFER,legs1411);gl.bufferSubData(gl.ARRAY_BUFFER,0,skinArr(legsOf1411(a)));}
   else if(kind==='arms'){gl.bindBuffer(gl.ARRAY_BUFFER,arms);gl.bufferSubData(gl.ARRAY_BUFFER,0,skinArr(a));}
   else if(kind==='outfit'&&garment){gl.bindBuffer(gl.ARRAY_BUFFER,garment);gl.bufferSubData(gl.ARRAY_BUFFER,0,garmentArr(a));}return true;}catch(e){api.uploadError=String(e&&e.message||e);return false;}};
 function buffer(a){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return b;}
 api.loading=(async()=>{const fetchOK=async u=>{const r=await fetch(root+u);if(!r.ok)throw Error(u+' '+r.status);return r;};
  try{
  data=await(await fetchOK('model.json')).json();const [b,a,h,c]=await Promise.all(['mesh.bin','arms.bin','hair.bin','scalp.bin'].map(u=>fetchOK(u).then(r=>r.arrayBuffer())));{const[p,q]=handsOff(new Float32Array(b),new Float32Array(a));api.src={body:p,arms:q,hair:new Float32Array(h)};}
  body=skinBuffer(api.src.body);{const lg=legsOf1411(api.src.body);legs1411=skinBuffer(lg);api.legVertices=lg.length/25;}arms=skinBuffer(api.src.arms);hair=buffer(new Float32Array(h));scalp=buffer(new Float32Array(c));maps=await Promise.all(['albedo','normal','roughness'].map(n=>texture(n)));hairMaps=await Promise.all(['hair-albedo','hair-normal','hair-roughness'].map(n=>texture(n)));empty=buffer(new Float32Array(0));api.meta=data;api.ready=true;
 }catch(e){api.error=e.message;console.error('Álvaro model:',e);return;}
  // The supplied outfit (tools/alvaro/export_outfit.py): 26 floats a vertex, the body's 25 plus a sway weight that
  // the clothing spring moves, like the native garments. Without it he keeps the native clothes.
  try{if(!data.outfit)throw Error('no outfit in model.json');const [g,h]=await Promise.all(['outfit.bin','hat.bin'].map(u=>fetchOK(u).then(r=>r.arrayBuffer())));
   api.src.outfit=new Float32Array(g);if(hands)HANDSKIN.moveWrists(api.src.outfit,26,WRISTS);garment=garmentBuffer(api.src.outfit);hat=garmentBuffer(new Float32Array(h));garmentMaps=await Promise.all([['outfit-albedo','.jpg'],['outfit-normal','.png'],['outfit-roughness','.png']].map(([n,e])=>texture(n,e)));api.outfitReady=true;
  }catch(e){api.outfitError=e.message;console.error('Álvaro outfit:',e);}
  // The shade kept in folds, under the arm, the coat and the belt (055zzzzzd), measured on the figure at rest. Vertices are
  // stored from their first bone, so the bone's rest place is added back. Meshes are plain triangle lists.
  if(typeof BLIGHT16!=='undefined'&&BLIGHT16.on)try{const O=data.origins,set=(f,st)=>f&&f.length?{n:f.length/st,p:(i,o)=>{const k=i*st,b=O[Math.round(f[k+17])];o[0]=f[k]+b[0];o[1]=f[k+1]+b[1];o[2]=f[k+2]+b[2];},q:(i,o)=>{const k=i*st;o[0]=f[k+12];o[1]=f[k+13];o[2]=f[k+14];},tri:()=>{const t=new Uint32Array(f.length/st);for(let i=0;i<t.length;i++)t[i]=i;return t;}}:null;
   const list=[['body',set(api.src.body,25)],['outfit',set(api.src.outfit,26)],['hair',set(api.src.hair,25)]].filter(v=>v[1]);BLIGHT16.shade(list.map(v=>v[1]),'mateo').forEach((b,i)=>{
    if(list[i][0]==='outfit'&&typeof SKIRT16!=='undefined')try{ /* the coat and the doublet's skirt below his belt hang from cloth guides (SKIRT16, 055zzz6y) */
     const f=api.src.outfit;coatM=SKIRT16.build({n:f.length/26,p:list[i][1].p,w:(j,J,W)=>{for(let q=0;q<4;q++){J[q]=Math.round(f[j*26+17+q]);W[q]=f[j*26+21+q];}},hang:j=>f[j*26+25]<=.02?0:Math.min(1,f[j*26+25]/.12),top:1.02,origins:O,bytes:b,areal:.95,size:1.72});api.coatModel=coatM;}catch(e){coatM=null;api.coatErr=String(e&&e.message||e);}
    shade16[list[i][0]]=BLIGHT16.buffer(b);});}catch(e){api.shadeErr=String(e&&e.message||e);}
  })();
 function garmentBuffer(a){return buffer(garmentArr(a));}
 const shade16={},coatState=new WeakMap(),coatWind=[0,0,0];let coatM=null,coat=0;
 const wearing=(d,ok,out)=>api.outfitReady&&is(d)&&!!api.wearFor?.(d,ok,out);
 const dims=bodyDims;bodyDims=function(d,age){const D=dims.apply(this,arguments);if(api.ready&&is(d))Object.assign(D,data.dims,{alvaroMesh:true,torso:data.origins[13][1]-data.dims.legLen-.075*data.dims.H/1.75});return D;};
 const origins=rig97Origins;rig97Origins=function(D){return D.alvaroMesh?data.origins.map(p=>p.slice()):origins.apply(this,arguments);};
 const mesh=meshFor,clothes=new Map();meshFor=function(d,age,ok,eff){if(!api.ready||!is(d))return mesh.apply(this,arguments);
  if(api.poseOnly)return{buf:empty,n:0,D:bodyDims(d,age),stride:16,makeHuman63:true,armVerts63:new Float32Array(0)};
  const out=eff||d.out[ok]||d.out.everyday;if(wearing(d,ok,out))return{buf:empty,n:0,D:bodyDims(d,age),stride:16,makeHuman63:true,armVerts63:new Float32Array(0)};
  const key=JSON.stringify(out)+':'+age;let m=clothes.get(key);if(m)return m;
  const src={...d,out:{...d.out,[ok]:out}},built=buildHuman(src,age,ok),v=[];
  // Keep the native garment surfaces; the supplied face, skin and hair stay intact.
  for(let i=0;i<built.v.length;i+=48)if([3,15].includes(built.v[i+12]%32))for(let k=0;k<48;k++)v.push(built.v[i+k]);
  const V=new Float32Array(v);for(let i=0;i<V.length;i+=16)for(let k=0;k<3;k++)V[i+k]+=V[i+3+k]*.018;
  m={buf:buffer(V),n:V.length/16,D:bodyDims(d,age),stride:16,makeHuman63:true,armVerts63:new Float32Array(0),legVerts1411:(()=>{const o=[];for(let i=0;i<V.length;i+=48){let keep=true;for(let k=0;k<3;k++)if(!LEG1411.has(Math.floor(V[i+k*16+9]+.02)))keep=false;if(keep)for(let k=0;k<48;k++)o.push(V[i+k]);}return new Float32Array(o);})(),used:performance.now()};clothes.set(key,m);if(clothes.size>24){const first=clothes.keys().next().value;gl.deleteBuffer(clothes.get(first).buf);clothes.delete(first);}api.clothingVertices=m.n;return m;};
 function prog(){if(program)return program;const deriv=!!gl.getExtension('OES_standard_derivatives');
  coat=typeof SKIRT16!=='undefined'&&(gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)||128)>=(RIG97.tex?0:224)+16+44?1:0;api.coatOn=coat;
  program=(typeof BLIGHT16!=='undefined'?BLIGHT16.mk:L116.mk0)(`precision highp float;
 attribute vec3 aP0,aP1,aP2,aP3,aNor,aBody;attribute vec2 aUV;attribute vec4 aJ,aW;
 uniform mat4 uVP;uniform vec3 uCam,uSw;uniform float uSwOn,uCover,uCollar,uWaist;${coat?SKIRT16.decl:''}varying vec2 vUV;varying vec3 vN,vP;varying float vD;varying vec4 vFace;varying vec3 vBody;
 ${rig97BoneSrc()}
 void main(){mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);
 vec4 p=(A*vec4(aP0,1.))*aW.x+(B*vec4(aP1,1.))*aW.y+(C*vec4(aP2,1.))*aW.z+(D*vec4(aP3,1.))*aW.w;
 vBody=aBody;vFace=vec4(aP0,float(abs(aJ.x-2.)<.5)*aW.x);vN=normalize((A*vec4(aNor,0.)).xyz*aW.x+(B*vec4(aNor,0.)).xyz*aW.y+(C*vec4(aNor,0.)).xyz*aW.z+(D*vec4(aNor,0.)).xyz*aW.w);
 /* the native clothing physics: the per-person hem spring and breeze (uSw) swing each vertex by its sway weight */
 if(uSwOn>.5){float fx=aBody.x;p.xyz+=uSw*fx*2.4;p.y+=length(uSw)*fx*.5;}
 ${coat?SKIRT16.VS:''}
 /* skin under the supplied outfit sits a little inside it, so the cloth never shows it through */
 if(uCover>.5){float r=aBody.y,y=aBody.x;bool cov=r<.5&&y>uWaist-.10&&y<uCollar||r>.5&&r<2.5||(r<.5&&y<uWaist+.08||r>4.5&&r<6.5)&&y>.065;if(cov)p.xyz-=vN*.016;}
 vP=p.xyz;vUV=aUV;vD=length(p.xyz-uCam);gl_Position=uVP*p;}`,
 `${deriv?'#extension GL_OES_standard_derivatives : enable\n':''}precision highp float;
 uniform highp float uWrist;uniform vec4 uWear;uniform float uCollar,uWaist,uCover,uCut,uGut;uniform vec3 uUnder;uniform sampler2D uAlbedo,uNormal,uRough;uniform vec3 uLight,uSky,uCam;uniform float uAmbient,uLevel,uKeyStrength,uDirt,uBlood,uWet,uAlpha,uFeet,uHair,uCloth;
 varying vec2 vUV;varying vec3 vN,vP;varying float vD;varying vec4 vFace;varying vec3 vBody;${FOGF}
 uniform float uEyes16;
 void main(){if(uEyes16>.5&&(vFace.w>.25||vD<.155))discard;if(uHair<.5){float r=vBody.y,y=vBody.x;
 bool torso=r<.5&&y>uWaist-.10&&y<uCollar;
 bool sleeve=r>.5&&r<2.5&&(uWear.y>1.5||r<1.5&&y>uCollar-.24)&&!(r>1.5&&y<uWrist);
 bool pants=(r<.5&&y<uWaist+.08||r>4.5&&r<6.5)&&y>.065;
 bool shoe=r>6.5&&r<7.5||r>5.5&&r<6.5&&y<uWear.w;
 if(uCover>.5&&!shoe&&(torso||sleeve||pants)){gl_FragColor=vec4(post(uUnder*(uSky*max(.16,uAmbient)*.55+.35)*max(.6,uLevel),vD),uAlpha);return;}
 if(uWear.x>.5&&(torso||sleeve)||uWear.z>.5&&pants||uWear.w>.01&&shoe)discard;}
 // Keep the root layer intact. Follow the supplied cap tilt and asymmetrical rim in head space.
 if(uCut>-9.&&uHair<1.5&&vFace.y>uCut+.017+.16*vFace.z-.11*vFace.x)discard;
 vec3 n=normalize(vN),g16=n;${deriv?`if(uHair<1.5){vec3 pX=dFdx(vP),pY=dFdy(vP);vec2 tX=dFdx(vUV),tY=dFdy(vUV);vec3 T=pX*tY.y-pY*tX.y,B=-pX*tY.x+pY*tX.x;float inv=inversesqrt(max(dot(T,T),dot(B,B))+.000001);vec3 nm=texture2D(uNormal,vUV).xyz*2.-1.;nm.y=-nm.y;float abs16=1.-uGut*clamp(vBody.y/.45,0.,1.)*float(vBody.y<.5)*float(uHair<.5);n=normalize(n*max(.2,nm.z)+(T*inv*nm.x+B*inv*nm.y)*.65*abs16);}`:''}
 vec3 c=uHair>1.5?vec3(.07,.035,.018):texture2D(uAlbedo,vUV).rgb;if(uHair<.5&&vFace.w>.7&&vFace.z<-.065){float mark=1.-smoothstep(.00065,.00115,length(vFace.xy-vec2(.047,.058)));c=mix(c,c*vec3(.28,.23,.20),mark*.9);}float diff=max(0.,(dot(n,normalize(uLight))+.15)/1.15);
 vec3 lit=uSky*max(.16,uAmbient)*.55+vec3(1.,.94,.84)*diff*max(.1,uKeyStrength)*.95;
 float h=vP.y-uFeet,grain=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.);float dirt=uDirt*(.3+.4*grain)*(.2+.8*(1.-smoothstep(.1,.9,h)));c=mix(c,c*vec3(.43,.34,.25),clamp(dirt,0.,.65));
 float stain=uBlood*(.35+.45*grain)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h));c=mix(c,vec3(.09,.003,.002),clamp(stain,0.,.85));
 float rough=uHair>1.5?.82:texture2D(uRough,vUV).g;
 #ifdef BL16
 // the island's own light (055zzzzzd): wool drinks it, hose and leather keep a dull shine, hair a band across the locks
 float ao=vX16.x;
 if(uCloth>.5){n=relief16(uAlbedo,vUV,n,.0022);c=bl16(c,n,g16,0.,clamp(rough*1.05,.42,.95),mix(.2,.75,rough),uWet,ao);}
 else if(uHair>.5)c=hair16(c,n,g16,rough,uWet,ao);
 else c=bl16(c,n,g16,1.,clamp(rough,.36,.8),0.,uWet,ao);
 #else
 vec3 H=normalize(normalize(uLight)+normalize(uCam-vP));float spec=pow(max(0.,dot(n,H)),mix(10.,75.,1.-rough*.8))*(.025+uWet*.16);c=c*lit*max(.6,uLevel)+spec;
 #endif
 gl_FragColor=vec4(post(c,vD),uAlpha);}`);
  program.uB=program.u['uB[0]'];return program;
 }
 const draw=drawHumanMesh;drawHumanMesh=function(d,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){
  if(!api.ready||!is(d))return draw.apply(this,arguments);
  const original=opts||{},args=[...arguments];args[11]={...original,armsOnly63:false};
  // Native clothes evaluate the same poses and held-object hooks as the imported body.
  let result;api.poseOnly=!!original.armsOnly63;try{result=draw.apply(this,args);}finally{api.poseOnly=false;}const pr=prog();gl.useProgram(pr.p);
  enableAttrs(...Object.values(pr.a));const legsOnly=!!original.legsOnly1411&&!original.armsOnly63;gl.bindBuffer(gl.ARRAY_BUFFER,original.armsOnly63?arms:legsOnly?legs1411:body);
  for(const [name,size,offset]of[['aP0',3,0],['aP1',3,12],['aP2',3,24],['aP3',3,36],['aNor',3,48],['aUV',2,60],['aJ',4,68],['aW',4,84]])gl.vertexAttribPointer(pr.a[name],size,gl.FLOAT,false,112,offset);gl.vertexAttribPointer(pr.a.aBody,3,gl.FLOAT,false,112,100);
  gl.uniformMatrix4fv(pr.u.uVP,false,L.vp);rig97Upload(pr);gl.uniform3f(pr.u.uCam,camEx,camEy,camEz);
  gl.uniform1f(pr.u.uEyes16,original.eyes16?1:0);
  const bindings=[];for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);bindings.push(gl.getParameter(gl.TEXTURE_BINDING_2D));gl.bindTexture(gl.TEXTURE_2D,maps[i]);gl.uniform1i(pr.u[['uAlbedo','uNormal','uRough'][i]],i);}gl.activeTexture(gl.TEXTURE0);
  const key=L.lab?.key||skyState().sd||[.4,.8,-.45];gl.uniform3fv(pr.u.uLight,key);gl.uniform3fv(pr.u.uSky,L.sc);gl.uniform1f(pr.u.uAmbient,L.amb);gl.uniform1f(pr.u.uLevel,L.lvl);gl.uniform1f(pr.u.uKeyStrength,L.sunF);gl.uniform1f(pr.u.uAlpha,L.a??1);gl.uniform1f(pr.u.uFeet,y);if(pr.bl16)BLIGHT16.set(pr,L);if(pr.u.uCloth)gl.uniform1f(pr.u.uCloth,0);const x16=(b,n)=>{if(pr.bl16)BLIGHT16.bind(pr,b,n);};
  const old=huProg();const dirt0=old.u.uDirt?Number(gl.getUniform(old.p,old.u.uDirt))||0:0,blood0=old.u.uBlood?Number(gl.getUniform(old.p,old.u.uBlood))||0:0,wet0=old.u.uBathWet?Number(gl.getUniform(old.p,old.u.uBathWet))||0:0;gl.uniform1f(pr.u.uDirt,dirt0);gl.uniform1f(pr.u.uBlood,blood0);gl.uniform1f(pr.u.uWet,wet0);
  const outfit=eff||d.out[ok]||d.out.everyday,cover=!original.armsOnly63,W=cover&&!legsOnly&&wearing(d,ok,outfit)?api.wearFor(d,ok,outfit):null;
  if(W)gl.uniform4f(pr.u.uWear,1,2,1,.30);else gl.uniform4f(pr.u.uWear,cover&&outfit.top!=='bare'?1:0,outfit.sleeves==='short'?1:2,cover&&['trousers','hose'].includes(outfit.bottom)?1:0,cover&&outfit.shoes!=='bare'?(outfit.shoes==='boots'?.30:.08):0);gl.uniform1f(pr.u.uCollar,data.origins[14][1]-.035);gl.uniform1f(pr.u.uWrist,hands?data.origins[19][1]+.075:-9); /* the skin at the wrist stays under a sleeve's cuff, so no gap shows above the hand */gl.uniform1f(pr.u.uWaist,data.origins[0][1]);
  const sw=old.uSw?gl.getUniform(old.p,old.uSw):null;gl.uniform3f(pr.u.uSw,sw?.[0]||0,sw?.[1]||0,sw?.[2]||0);const under=data.outfit?.sleeveColor||[.4,.3,.27];gl.uniform3f(pr.u.uUnder,under[0]*.45,under[1]*.45,under[2]*.45);
  gl.uniform1f(pr.u.uCover,W?1:0);gl.uniform1f(pr.u.uSwOn,0);gl.uniform1f(pr.u.uCut,-99);if(pr.u.uGut)gl.uniform1f(pr.u.uGut,api.gut||0);
  setFogU(pr,L.fogNear,L.fogFar,L.fogCol);const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.uniform1f(pr.u.uHair,0);x16(original.armsOnly63||legsOnly?null:shade16.body,original.armsOnly63?data.armVertices:legsOnly?api.legVertices:data.vertices);gl.drawArrays(gl.TRIANGLES,0,original.armsOnly63?data.armVertices:legsOnly?api.legVertices:data.vertices);gl.uniform1f(pr.u.uCover,0);
  const layout=stride=>{for(const [name,size,offset]of[['aP0',3,0],['aP1',3,12],['aP2',3,24],['aP3',3,36],['aNor',3,48],['aUV',2,60],['aJ',4,68],['aW',4,84]])gl.vertexAttribPointer(pr.a[name],size,gl.FLOAT,false,stride,offset);};
  const bindMaps=m=>{for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,m[i]);}gl.activeTexture(gl.TEXTURE0);};
  if(W){// the supplied outfit on the same skeleton; hanging cloth swings with the native clothing spring
   gl.bindBuffer(gl.ARRAY_BUFFER,garment);layout(112);gl.vertexAttribPointer(pr.a.aBody,3,gl.FLOAT,false,112,100);bindMaps(garmentMaps);gl.uniform1f(pr.u.uHair,1);if(pr.u.uCloth)gl.uniform1f(pr.u.uCloth,1);let live=0;if(coat){const B=HU.bones,now=performance.now()/1000;let st=coatState.get(d);if(!st)coatState.set(d,st=SKIRT16.state());if(S.cloth117!==false&&Math.hypot(B[12]-camEx,B[13]-camEy,B[14]-camEz)<22){if(typeof wind117==='function')wind117(B[12],B[13]-.2,B[14],coatWind);else coatWind[0]=coatWind[1]=coatWind[2]=0;SKIRT16.step(coatM,st,B,now,coatWind[0],coatWind[1],coatWind[2],y,wet0);}else if(st.live)SKIRT16.reset(st);SKIRT16.set(gl,pr.u,coatM,st);live=st.live&&SKIRT16.on&&pr.u.uSkOn?1:0;api.coat=st;}
   gl.uniform1f(pr.u.uSwOn,live?0:1);x16(shade16.outfit,data.outfit.vertices);gl.drawArrays(gl.TRIANGLES,0,data.outfit.vertices);gl.uniform1f(pr.u.uSwOn,0);api.outfitDraws++;
   if(W.hat&&!original.eyes16){gl.bindBuffer(gl.ARRAY_BUFFER,hat);layout(112);gl.vertexAttribPointer(pr.a.aBody,3,gl.FLOAT,false,112,100);x16(null,data.outfit.hatVertices);gl.drawArrays(gl.TRIANGLES,0,data.outfit.hatVertices);api.hatDraws++;}
   if(pr.u.uCloth)gl.uniform1f(pr.u.uCloth,0);
  }
  if(!original.armsOnly63&&!legsOnly&&!original.eyes16){enableAttrs(...Object.entries(pr.a).filter(([k])=>k!=='aBody').map(([,v])=>v));gl.vertexAttrib3f(pr.a.aBody,0,0,0);gl.uniform1f(pr.u.uCut,W?.hat?data.outfit.brim:-99);
   gl.bindBuffer(gl.ARRAY_BUFFER,scalp);layout(100);bindMaps(maps);gl.uniform1f(pr.u.uHair,2);x16(null,data.scalpVertices);gl.drawArrays(gl.TRIANGLES,0,data.scalpVertices);
   gl.bindBuffer(gl.ARRAY_BUFFER,hair);layout(100);bindMaps(hairMaps);gl.uniform1f(pr.u.uHair,1);x16(shade16.hair,data.hairVertices);gl.drawArrays(gl.TRIANGLES,0,data.hairVertices);gl.uniform1f(pr.u.uCut,-99);}
  if(cull)gl.enable(gl.CULL_FACE);for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,bindings[i]);}gl.activeTexture(gl.TEXTURE0);
  if(hands&&!legsOnly){const M=HU.bones;HANDSKIN.draw(hands,L,y,wet0,dirt0,blood0,!!(original.eyes16||original.armsOnly63),.6,M[316],M[317],M[318]);}
  api.draws++;if(original.armsOnly63)api.armDraws++;if(legsOnly)api.legDraws=(api.legDraws||0)+1;return result;
 };
 window.ALVARO_MESH=api;return api;
})();

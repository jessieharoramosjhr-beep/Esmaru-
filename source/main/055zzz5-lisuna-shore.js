/* =====================================================================================================================
   055zzz5 LISUNA16 body: Lisuna's own rigged model (game/models/lisuna/Lisuna-rig.glb, made by tools/lisuna/rig.py from
   the author's Balanced Form, Woven Warrior and Midnight Waves meshes): 20 joints, Watch and Retreat clips, and 12 face
   controls (blink, brows, smile, jaw, pucker, frown, cheeks, wide eyes) as sparse morph targets, drawn with the game's
   sun, sky and fog. Used for her portrait in the night chapter and on the early landing path, where she watches Mateo
   from the route to the well and retreats when he comes near or looks at her (HH.contact18.seen).
   Built by Codex; 17 Dec: bone matrices and attribute lists are reused (no allocation per frame), culled by frustum.
   Research: docs/LISUNA-FIRST-NIGHT.md (glTF morph targets, ARKit blendshape names), docs/concepts/lisuna/README.md.
   ===================================================================================================================== */
// Lisuna watches from the near path. Ivo's warning and household remain independent.
HH.lisuna = (() => {
  const api={draws:0,error:null,state:()=>actor && {...actor}};
  let actor=null, route=null, model=null, loading=null;
  // Reader for the packed, unstrided data and uniform animation samples in rig.py.
  async function load(){
    const res=await fetch('models/lisuna/Lisuna-rig.glb');
    if(!res.ok)throw Error('Lisuna GLB '+res.status);
    const buf=await res.arrayBuffer(), len=new DataView(buf).getUint32(12,true);
    const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));
    const view=i=>{const v=g.bufferViews[i];return new Uint8Array(buf,28+len+(v.byteOffset||0),v.byteLength)};
    const bytes=i=>view(g.accessors[i].bufferView);
    const floats=i=>{const a=bytes(i);return new Float32Array(buf,a.byteOffset,a.byteLength/4)};
    const skin=g.skins[0], bind=floats(skin.inverseBindMatrices);
    const bones=skin.joints.map((id,i)=>({
      side:g.nodes[id].name==='ArmL'?1:g.nodes[id].name==='ArmR'?-1:0,
      t:g.nodes[id].translation, parent:skin.joints.findIndex(j=>g.nodes[j].children?.includes(id)),
      inv:bind.subarray(i*16,i*16+16)
    }));
    const clips=g.animations.map(a=>a.channels.map(c=>{
      const s=a.samplers[c.sampler],clock=floats(s.input);
      return {i:skin.joints.indexOf(c.target.node),rot:c.target.path==='rotation',values:floats(s.output),last:clock.length-1,duration:clock[clock.length-1]};
    }));
    // Only vertices touched by the sparse facial controls change between poses.
    const body=g.meshes[0], base=floats(body.primitives[0].attributes.POSITION);
    let first=base.length,last=0;
    const targets=body.primitives[0].targets.map((target,i)=>{
      const s=g.accessors[target.POSITION].sparse;
      const ids=new Uint16Array(buf,view(s.indices.bufferView).byteOffset,s.count);
      first=Math.min(first,ids[0]*3);last=Math.max(last,ids[s.count-1]*3+3);
      return {name:body.extras.targetNames[i],ids,delta:new Float32Array(buf,view(s.values.bufferView).byteOffset,s.count*3)};
    });
    const face={targets,first,base:base.slice(first,last),work:new Float32Array(last-first),weights:{},frame:-1};
    const images=await Promise.all(g.images.slice(0,2).map(im=>createImageBitmap(new Blob([view(im.bufferView)],{type:im.mimeType}))));
    const old=gl.getParameter(gl.TEXTURE_BINDING_2D), ab=gl.getParameter(gl.ARRAY_BUFFER_BINDING), eb=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
    function upload(i,target=gl.ARRAY_BUFFER){
      const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,bytes(i),gl.STATIC_DRAW);return b;
    }
    try{
      const parts=g.meshes.map((m,i)=>{
        const p=m.primitives[0],a=p.attributes,tx=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,tx);
        if(i===2)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([25,20,19,255]));
        else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);
        for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
        const mip=i===0 || typeof gl.texStorage2D==='function';
        if(mip)gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
        return {tx,attrs:[upload(a.POSITION),upload(a.NORMAL),upload(a.TEXCOORD_0),upload(a.JOINTS_0),upload(a.WEIGHTS_0)],ib:upload(p.indices,gl.ELEMENT_ARRAY_BUFFER),n:g.accessors[p.indices].count};
      });
      const pr=L116.mk0(`precision highp float;
        attribute vec3 pos,nor;attribute vec4 joints,weights;attribute vec2 uv;
        uniform mat4 bones[20],vp;uniform vec3 eye;varying vec2 tex;varying vec3 normal;varying float dist;
        void main(){
          mat4 m=bones[int(joints.x)]*weights.x+bones[int(joints.y)]*weights.y+bones[int(joints.z)]*weights.z+bones[int(joints.w)]*weights.w;
          vec4 p=m*vec4(pos,1.);normal=mat3(m)*nor;dist=distance(eye,p.xyz);tex=uv;gl_Position=vp*p;
        }`,`precision highp float;
        varying vec2 tex;varying vec3 normal;varying float dist;
        uniform vec4 face;uniform sampler2D albedo;uniform vec3 sun,sky;uniform float level,amb,fade;
        ${FOGF}
        void main(){
          if(fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))>fade)discard;
          vec3 n=normalize(normal);float light=max(0.,dot(n,sun));
          vec3 base=texture2D(albedo,tex).rgb;
          if(face.x>.5){
            vec2 p=vec2((tex.x-.5)*.24,1.93-tex.y*.30);
            float r=abs(p.x),ex=(r-.033)/.018,ey=p.y-1.777-.0017*ex;
            float k=max(0.,1.-ex*ex);
            if(k>0. && abs(ey)<.009){
              float aperture=(1.-face.y)*k;
              float upper=.0068*aperture-.001*face.y;
              float lower=-.0049*aperture-.001*face.y;
              vec3 lid=texture2D(albedo,vec2(tex.x,.556)).rgb;
              vec3 iris=texture2D(albedo,tex-vec2(face.z/.24,0.)).rgb;
              float inside=smoothstep(-.0007,.0007,min(upper-ey,ey-lower));
              vec3 eye=mix(lid,iris,inside);
              eye=mix(eye,vec3(.076,.035,.022),1.-smoothstep(.0004,.0016,abs(ey-upper)));
              base=mix(base,eye,smoothstep(0.,.36,k)*(1.-smoothstep(.007,.009,abs(ey))));
            }
            float lip=r/.026, seam=p.y-1.710-.002*lip*lip;
            float open=face.w*.004*max(0.,1.-lip*lip);
            base=mix(base,vec3(.095,.022,.021),smoothstep(.0002,.0013,open-abs(seam)));
          }
          vec3 c=base*(.24+amb*.4+level*(.33+light*.52))*(.82+.18*sky);
          gl_FragColor=vec4(post(c,dist),1.);
        }`);
      model={face,parts,bones,clips,pr,palette:new Float32Array(320)};
    }finally{
      images.forEach(i=>i.close());gl.bindTexture(gl.TEXTURE_2D,old);gl.bindBuffer(gl.ARRAY_BUFFER,ab);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);
    }
  }
  function express(a){
    const f=model.face,t=a.time;
    const frame=Math.floor(t*(a.portrait?30:20));
    if(f.frame===frame&&f.actor===a)return;
    f.frame=frame;f.actor=a;
    const {sin,abs,max,min}=Math;
    const blinkAt=(p,c)=>max(0,1-abs(p-c)/(p<c?.075:.135));
    const blink=max(blinkAt(t%7.7,2.32),blinkAt(t%7.7,5.96),blinkAt(t%7.7,6.25));
    const w=f.weights, mood=a.mood|| (a.run?'fear':'guard');
    const fear=mood==='fear', grief=mood==='grief', warm=mood==='warm', hard=mood==='guard';
    const pulse=sin(t*2.25);
    const speak=a.speech>t?(.5+.5*sin(t*19))*(.62+.35*sin(t*8.7)):0;
    w.eyeBlinkLeft=blink;w.eyeBlinkRight=blink*.99;
    w.browUpLeft=fear?.84:grief?.64:warm?.38:.13+.09*pulse;
    w.browUpRight=w.browUpLeft*.73+.09;
    w.browKnit=hard?.78:grief?.55:fear?.25:0;
    w.eyeWide=(1-blink)*(fear?.94:warm?.2:0);
    w.mouthSmileLeft=warm?.74+.09*pulse:0;w.mouthSmileRight=w.mouthSmileLeft*.76;
    w.cheekRaise=warm?.75:hard?.21:0;
    w.mouthFrown=grief?.83:hard?.34:0;
    w.mouthPucker=speak*(.5+.5*sin(t*13));
    w.jawOpen=min(1,speak+(fear?.29+.06*pulse:grief?.1:0));
    f.gaze=.0031*Math.tanh(7*sin(t*1.97))+.0009*sin(t*3);
    f.work.set(f.base);
    for(const target of f.targets){
      const amount=w[target.name];if(!amount)continue;
      const {ids,delta}=target;
      for(let i=0;i<ids.length;i++){
        const k=3*ids[i]-f.first;
        for(let j=0;j<3;j++)f.work[k+j]+=amount*delta[i*3+j];
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,model.parts[0].attrs[0]);
    gl.bufferSubData(gl.ARRAY_BUFFER,f.first*4,f.work);
  }
  const SIZES=[3,3,2,4,4],W16=new Float32Array(16),L16=new Float32Array(16),P16=new Float32Array(16);
  // Shore GLB +X/-X bind arms: lower first, THEN pitch about the chest X axis.
  // The old order spun the humerus about its length instead of swinging the elbow.
  function shoreShoulder(q,side,phase,run){
    const drive=run?.56*side*Math.sin(phase):.048*Math.cos(phase+side*.4);
    const x=(drive-(run?.08:.04))*.5,z=-side*(1.44+.024*Math.cos(phase))*.5;
    const sx=Math.sin(x),cx=Math.cos(x),sz=Math.sin(z),cz=Math.cos(z);
    q[0]=sx*cz;q[1]=-sx*sz;q[2]=cx*sz;q[3]=cx*cz;
  }
  function pose(a){
    const {bones,clips,palette}=model;
    for(const track of clips[a.run?1:0]){
      const {i,rot,values,last,duration}=track, k=(a.time%duration)*last/duration, j=Math.floor(k), f=k-j;
      const b=bones[i], size=rot?4:3, v=rot?(b.q ||= [0,0,0,1]):b.t;
      if(rot&&b.side){shoreShoulder(v,b.side,k*2*Math.PI/last,a.run);continue}
      for(let n=0;n<size;n++)v[n]=values[j*size+n]*(1-f)+values[(j+1)*size+n]*f;
    }
    const ground=a.portrait?null:terrainSupport111(a.x,a.z,.11);
    const feet=ground!=null&&Math.abs(ground-a.y)<.8?ground:a.y;
    /* 17 Dec: the bone matrices are reused, not made anew every frame (she is drawn every frame now) */
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw);W16.fill(0);W16[0]=c;W16[2]=-s;W16[5]=1;W16[8]=s;W16[10]=c;W16[12]=a.x;W16[13]=feet;W16[14]=a.z;W16[15]=1;
    for(let i=0;i<bones.length;i++){
      const b=bones[i],m=L16;m.fill(0);m[0]=m[5]=m[10]=m[15]=1;m[12]=b.t[0];m[13]=b.t[1];m[14]=b.t[2];
      if(b.q){
        const x=b.q[0],y=b.q[1],z=b.q[2],w=b.q[3],h=2/(x*x+y*y+z*z+w*w);
        m[0]=1-h*(y*y+z*z);m[1]=h*(x*y+z*w);m[2]=h*(x*z-y*w);
        m[4]=h*(x*y-z*w);m[5]=1-h*(x*x+z*z);m[6]=h*(y*z+x*w);
        m[8]=h*(x*z+y*w);m[9]=h*(y*z-x*w);m[10]=1-h*(x*x+y*y);
      }
      if(!b.global||b.global.length!==16)b.global=new Float32Array(16);
      mmul(b.global,b.parent<0?W16:bones[b.parent].global,m);
      mmul(P16,b.global,b.inv);palette.set(P16,i*16);
    }
  }
  function render(a,L){
    pose(a);express(a);
    const {pr,parts,palette}=model,u=pr.u,sk=L.sk;
    const unit=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);
    const prev=gl.getParameter(gl.TEXTURE_BINDING_2D),ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING),cull=gl.isEnabled(gl.CULL_FACE);
    try{
      gl.useProgram(pr.p);gl.disable(gl.CULL_FACE);
      pr.ids||(pr.ids=['pos','nor','uv','joints','weights'].map(n=>pr.a[n]));enableAttrs(...pr.ids);
      gl.uniformMatrix4fv(u.vp,false,L.vp||mVP);gl.uniformMatrix4fv(u['bones[0]'],false,palette);
      gl.uniform3f(u.eye,camEx,camEy,camEz);gl.uniform3fv(u.sun,sk.sd||sunDir());gl.uniform3fv(u.sky,sk.sc);
      gl.uniform1f(u.level,sk.lvl);gl.uniform1f(u.amb,L.amb);gl.uniform1i(u.albedo,0);
      gl.uniform1f(u.fade,a.run?clamp((4-a.time)*2,0,1):1);setFogU(pr,L.fogNear,L.fogFar,L.fogCol);
      for(const p of parts){
        const f=model.face;gl.uniform4f(u.face,p===parts[0]?1:0,f.weights.eyeBlinkLeft,f.gaze,f.weights.jawOpen);
        gl.bindTexture(gl.TEXTURE_2D,p.tx);
        for(let i=0;i<p.attrs.length;i++){gl.bindBuffer(gl.ARRAY_BUFFER,p.attrs[i]);gl.vertexAttribPointer(pr.ids[i],SIZES[i],i===3?gl.UNSIGNED_BYTE:gl.FLOAT,false,0,0)}
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.ib);gl.drawElements(gl.TRIANGLES,p.n,gl.UNSIGNED_SHORT,0);
      }
      if(!a.portrait)api.draws++;
    }finally{
      gl.bindTexture(gl.TEXTURE_2D,prev);gl.activeTexture(unit);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
      if(cull)gl.enable(gl.CULL_FACE);restoreProgE();
    }
  }
  api.prepare=()=>loading ||= load().catch(e=>{api.error=String(e);console.error('Lisuna',e)});
  // During the prologue frame() is already suspended. Reuse the game context and
  // its skinned mesh instead of keeping another copy of the character on the GPU.
  const portraitVP=new Float32Array(16),proj=new Float32Array(16),view=new Float32Array(16);
  const studio={vp:portraitVP,sk:{sc:[1,.83,.68],sd:[-.65,.42,.61],lvl:1},amb:.54,
    fogNear:6,fogFar:15,fogCol:[.03,.04,.06]};
  api.portrait=(a,ctx)=>{
    if(!model||api.error||!cv.width||!cv.height)return;
    const side=Math.min(cv.width,cv.height,420);
    const viewport=gl.getParameter(gl.VIEWPORT),clear=gl.getParameter(gl.COLOR_CLEAR_VALUE);
    const depth=gl.isEnabled(gl.DEPTH_TEST),blend=gl.isEnabled(gl.BLEND),write=gl.getParameter(gl.DEPTH_WRITEMASK);
    try{
      persp(proj,.72,1,.04,6);viewM(view,0,1.516,.73,0,-.064);mmul(portraitVP,proj,view);
      gl.viewport(0,0,side,side);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
      gl.clearColor(.056,.071,.082,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      studio.sk.sd[0]=-.54+.06*Math.sin(a.time*5);
      render(a,studio);
      ctx.drawImage(cv,0,cv.height-side,side,side,0,0,ctx.canvas.width,ctx.canvas.height);
    }catch(e){api.error=String(e);console.error('Lisuna portrait',e)}
    finally{
      gl.viewport(...viewport);gl.clearColor(...clear);gl.depthMask(write);
      if(!depth)gl.disable(gl.DEPTH_TEST);if(blend)gl.enable(gl.BLEND);
    }
  };
  const hook=id=>({id:'lisuna/'+id,owner:'codex',order:180270});
  function tick(dt){
    if(!running||!HH.shore18.early()||actor?.gone||api.error)return;
    if(!loading)api.prepare();
    if(!model||inMenu||paused||IN.on||CINE84.on||CINE69.scene)return;
    if(!route){
      const s=HH.shore18.state();if(!s.land||!s.route.length)return;
      route=s.route;
      if(!actor){
        const i=s.watch16?route.findIndex(p=>p.x===s.watch16.x&&p.z===s.watch16.z&&p.y===s.watch16.y):
          route.findIndex(p=>Math.hypot(p.x-s.land.x,p.z-s.land.z)>=12);
        if(i<0||i+4>=route.length){actor={gone:true};return}
        const p=route[i];actor={...p,index:i,time:0,seen:0,run:false,yaw:Math.atan2(s.land.x-p.x,s.land.z-p.z)};
      }
    }
    const a=actor;a.time+=dt;
    if(!a.run){
      const dx=a.x-P.x,dz=a.z-P.z,d=Math.hypot(dx,dz),f=lookDir();
      a.yaw=Math.atan2(-dx,-dz);
      const looking=d<24&&(dx*f[0]+dz*f[2])>.94*d;
      a.seen=looking&&HH.contact18.seen(a)?a.seen+dt:0;
      if(d<6||a.seen>1.6){a.run=true;a.time=0}
      return;
    }
    if(a.time>=4){a.gone=true;return}
    let step=dt*3.85;
    while(step>0){
      const p=route[a.index+1];if(!p){a.gone=true;break}
      const dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz);
      if(d<.001){a.index++;continue}
      const k=Math.min(1,step/d);
      const delta=Math.atan2(dx,dz)-a.yaw;
      a.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*14);
      a.x+=k*dx;a.z+=k*dz;a.y+=k*(p.y-a.y);step-=d;
      if(k===1)a.index++;
    }
  }
  HH.on('tick:after',tick,hook('tick'));
  HH.on('drawAmbient:after',L=>{
    if(!actor||actor.gone||!model||api.error||!running||IN.on||bmOn||!HH.shore18.early()||S.people===false)return;
    if(!frusSphere(actor.x,actor.y+.86,actor.z,1.2))return;
    try{render(actor,L)}catch(e){api.error=String(e);console.error('Lisuna',e)}
  },hook('draw'));
  HH.on('extSave:filter',d=>{d.lisunaShore=actor&&{...actor};return d},hook('save'));
  HH.on('extLoad:after',d=>{actor=d?.lisunaShore?{...d.lisunaShore}:null;route=null},hook('load'));
  const reset=extReset;extReset=function(){actor=route=null;return reset.apply(this,arguments)};
  return api;
})();

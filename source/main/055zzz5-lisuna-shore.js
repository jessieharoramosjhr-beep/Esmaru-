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
      t:g.nodes[id].translation, parent:skin.joints.findIndex(j=>g.nodes[j].children?.includes(id)),
      inv:bind.subarray(i*16,i*16+16)
    }));
    const clips=g.animations.map(a=>a.channels.map(c=>{
      const s=a.samplers[c.sampler],clock=floats(s.input);
      return {i:skin.joints.indexOf(c.target.node),rot:c.target.path==='rotation',values:floats(s.output),last:clock.length-1,duration:clock[clock.length-1]};
    }));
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
        uniform sampler2D albedo;uniform vec3 sun,sky;uniform float level,amb,fade;
        ${FOGF}
        void main(){
          if(fract(dot(floor(gl_FragCoord.xy),vec2(.75487766,.56984029)))>fade)discard;
          vec3 n=normalize(normal);float light=max(0.,dot(n,sun));
          vec3 c=texture2D(albedo,tex).rgb*(.24+amb*.4+level*(.33+light*.52))*(.82+.18*sky);
          gl_FragColor=vec4(post(c,dist),1.);
        }`);
      model={parts,bones,clips,pr,palette:new Float32Array(320)};
    }finally{
      images.forEach(i=>i.close());gl.bindTexture(gl.TEXTURE_2D,old);gl.bindBuffer(gl.ARRAY_BUFFER,ab);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);
    }
  }
  function pose(a){
    const {bones,clips,palette}=model;
    for(const track of clips[a.run?1:0]){
      const {i,rot,values,last,duration}=track, k=(a.time%duration)*last/duration, j=Math.floor(k), f=k-j;
      const b=bones[i], size=rot?4:3, v=rot?(b.q ||= [0,0,0,1]):b.t;
      for(let n=0;n<size;n++)v[n]=values[j*size+n]*(1-f)+values[(j+1)*size+n]*f;
    }
    const ground=terrainSupport111(a.x,a.z,.11);
    const feet=ground!=null&&Math.abs(ground-a.y)<.8?ground:a.y;
    const world=c117TRS(a.x,feet,a.z,a.yaw);
    bones.forEach((b,i)=>{
      const m=mT(...b.t);
      if(b.q){
        let [x,y,z,w]=b.q;const h=2/(x*x+y*y+z*z+w*w);
        m[0]=1-h*(y*y+z*z);m[1]=h*(x*y+z*w);m[2]=h*(x*z-y*w);
        m[4]=h*(x*y-z*w);m[5]=1-h*(x*x+z*z);m[6]=h*(y*z+x*w);
        m[8]=h*(x*z+y*w);m[9]=h*(y*z-x*w);m[10]=1-h*(x*x+y*y);
      }
      b.global=mM(b.parent<0?world:bones[b.parent].global,m);
      palette.set(mM(b.global,b.inv),i*16);
    });
  }
  function render(a,L){
    pose(a);
    const {pr,parts,palette}=model,u=pr.u,sk=L.sk;
    const unit=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE0);
    const prev=gl.getParameter(gl.TEXTURE_BINDING_2D),ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING),cull=gl.isEnabled(gl.CULL_FACE);
    try{
      gl.useProgram(pr.p);gl.disable(gl.CULL_FACE);
      const ids=['pos','nor','uv','joints','weights'].map(n=>pr.a[n]);enableAttrs(...ids);
      gl.uniformMatrix4fv(u.vp,false,mVP);gl.uniformMatrix4fv(u['bones[0]'],false,palette);
      gl.uniform3f(u.eye,camEx,camEy,camEz);gl.uniform3fv(u.sun,sk.sd||sunDir());gl.uniform3fv(u.sky,sk.sc);
      gl.uniform1f(u.level,sk.lvl);gl.uniform1f(u.amb,L.amb);gl.uniform1i(u.albedo,0);
      gl.uniform1f(u.fade,a.run?clamp((4-a.time)*2,0,1):1);setFogU(pr,L.fogNear,L.fogFar,L.fogCol);
      for(const p of parts){
        gl.bindTexture(gl.TEXTURE_2D,p.tx);
        p.attrs.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(ids[i],[3,3,2,4,4][i],i===3?gl.UNSIGNED_BYTE:gl.FLOAT,false,0,0)});
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.ib);gl.drawElements(gl.TRIANGLES,p.n,gl.UNSIGNED_SHORT,0);
      }
      api.draws++;
    }finally{
      gl.bindTexture(gl.TEXTURE_2D,prev);gl.activeTexture(unit);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
      if(cull)gl.enable(gl.CULL_FACE);restoreProgE();
    }
  }
  const hook=id=>({id:'lisuna/'+id,owner:'codex',order:180270});
  function tick(dt){
    if(!running||!HH.shore18.early()||actor?.gone||api.error)return;
    if(!loading)loading=load().catch(e=>{api.error=String(e);console.error('Lisuna',e)});
    if(!model||inMenu||paused||IN.on||CINE84.on||CINE69.scene)return;
    if(!route){
      const s=HH.shore18.state();if(!s.land||!s.route.length)return;
      route=s.route;
      if(!actor){
        const i=route.findIndex(p=>Math.hypot(p.x-s.land.x,p.z-s.land.z)>=12);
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

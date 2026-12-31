// Studio --page check on island 905357006. Exercise the same Xbox axes,
// deadzone and body solver on the title island without starting a new story.
module.exports=async ({page,ev})=>{
  const pad=require(process.cwd()+'/tests/xbox-pad.cjs');
  await pad.install({addInitScript: fn=>page.evaluate(fn)});
  return ev(`(()=>{
    const list=props.filter(p=>p.tid.startsWith("ford116")&&p.cz>76&&p.cz<79);
    if(list.length!==10) throw Error("load reference island and st116Fords first");
    let stuck=0,air=0,under=0,steps=0;
    for(let dir=0;dir<2;dir++){
      if(dir) list.reverse();
      const first=list[0], p={x:first.cx,z:first.cz,y:terrainSupport111(first.cx,first.cz,.28)+.0001,onGround:true};
      for(let j=1;j<list.length;j++){
        const q=list[j];
        window.__padAxis(0,Math.sign(q.cx-list[j-1].cx));
        window.__padAxis(1,Math.sign(q.cz-list[j-1].cz));
        const g=navigator.getGamepads()[0],dx=dz(g.axes[0])/24,dz1=dz(g.axes[1])/24;
        for(let i=0;i<24;i++){
          moveBody(p,dx,-.012,dz1,.28,1.7);
          if(!p.onGround)air++;
          if(p.y<SEA+.88)under++;
          steps++;
        }
        if(Math.hypot(p.x-q.cx,p.z-q.cz)>.03)stuck++;
      }
    }
    window.__padAxis(0,0); window.__padAxis(1,0);
    const result={steps,stuck,air,under};
    if(stuck||air||under) throw Error(JSON.stringify(result));
    return JSON.stringify(result);
  })()`);
};

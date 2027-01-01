// Studio, island 905357006. Record survey legs separately, including any
// failed approach. A point comes from the same island as the support test.
module.exports=async ({page,ev})=>{
  await require(process.cwd()+'/tests/xbox-pad.cjs').install({addInitScript:fn=>page.evaluate(fn)});
  return ev(`(()=>{
    const routes=[],R=riverPts(),pad=navigator.getGamepads()[0];
    function walk(name,x,z,X,Z,y){
      const d=Math.hypot(X-x,Z-z),n=Math.ceil(24*d);
      const p={x,z,y:(y??terrainSupport111(x,z,.28))+.0001,onGround:true};
      window.__padAxis(0,(X-x)/d);window.__padAxis(1,(Z-z)/d);
      const vx=dz(pad.axes[0]),vz=dz(pad.axes[1]),v=Math.hypot(vx,vz);
      let wet=0,air=0;
      for(let i=0;i<n;i++){
        moveBody(p,d*vx/(n*v),-.027,d*vz/(n*v),.28,1.70);
        if(!p.onGround)air++;
        if(p.y<SEA+.88)wet++;
      }
      routes.push({name,x,z,X,Z,n,wet,air,end:[p.x,p.y,p.z],miss:Math.hypot(p.x-X,p.z-Z)});
    }
    for(let j=4;j<34;j++)for(let sign of [-1,1]){
      const a=R[j],b=R[j+1],dx=b[0]-a[0],dz=b[1]-a[1],d=sign*(4.75+2.4*a[2])/Math.hypot(dx,dz);
      walk(j+'/'+sign,a[0]-d*dz,a[1]+d*dx,b[0]-d*dz,b[1]+d*dx);
    }
    walk('in',131.5,139.5,131.5,146,19);
    walk('out',131.5,146,131.5,139.5,19);
    const T=CAVES16.river.path;
    for(let j=21;j<25;j++){
      const a=T[j],b=T[j+1];
      walk('tube'+j,a[0]+.5,a[1]+.5,b[0]+.5,b[1]+.5,a[2]+1);
    }
    window.__padAxis(0,0);window.__padAxis(1,0);
    return JSON.stringify({routes,quality:S.quality,counts:Array.from(HH.riverBank16.count),err:HH.made16.err});
  })()`);
};

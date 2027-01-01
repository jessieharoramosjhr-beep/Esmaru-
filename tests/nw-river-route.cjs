// A connected walk. Plan a detour only by testing the same movement as the
// player, then replay the selected line with the virtual Xbox stick. The
// player cannot jump, fly, teleport between targets or climb out of water.
module.exports=async ({page,ev})=>{
  await require(process.cwd()+'/tests/xbox-pad.cjs').install({addInitScript:fn=>page.evaluate(fn)});
  return ev(`(()=>{
    const R=riverPts(),pad=navigator.getGamepads()[0],dead=typeof padDeadzone71==='function'?padDeadzone71():.16;
    const axis=v=>Math.sign(v)*(dead+Math.abs(v)*(1-dead));
    const point=(i,off)=>{
      const a=R[i],b=R[i+1],dx=b[0]-a[0],dz=b[1]-a[1],r=off/Math.hypot(dx,dz);
      return {x:a[0]-dz*r,z:a[1]+dx*r}
    };
    let steps=0,wet=0,air=0,metres=0,attempts=0;
    function travel(start,q,replay){
      const p={...start},d=Math.hypot(q.x-p.x,q.z-p.z),n=Math.ceil(24*d);
      let dx=(q.x-p.x)/d,dz1=(q.z-p.z)/d;
      if(replay){
        window.__padAxis(0,axis(dx)); window.__padAxis(1,axis(dz1));
        dx=dz(pad.axes[0]); dz1=dz(pad.axes[1]);metres+=d;
      }
      for(let j=0;j<n;j++){
        moveBody(p,d*dx/n,-.027,d*dz1/n,.28,1.7);
        if(replay){steps++;if(p.y<SEA+.87)wet++;if(!p.onGround)air++;}
        if(p.y<SEA+.87||p.hitX||p.hitZ)return null;
      }
      return Math.hypot(q.x-p.x,q.z-p.z)<.035?p:null;
    }
    const seen=new Set(),line=[];
    function search(i,start,sign){
      if(i===34)return true;
      if(attempts>850)return false;
      for(const off of [5,5.8,4.2,6.6,7.4,8.2,9,3.4,9.8]){
        const key=i*100+Math.round(off*10);if(seen.has(key))continue;
        const q=point(i+1,off*sign); attempts++;
        const p=travel(start,q,false);if(!p)continue;
        seen.add(key);line.push(q);
        if(search(i+1,p,sign))return true;
        line.pop();
      }
      return false;
    }
    for(const sign of [1,-1]){
      seen.clear();attempts=0;
      for(const off of [5,6,7,8]){
        const p=point(4,sign*off);p.y=terrainSupport111(p.x,p.z,.28)+.0001;p.onGround=true;
        if(!search(4,p,sign))continue;
        const start={...p};let body=p;
        for(const q of line){
          body=travel(body,q,true);if(!body)throw Error('replay failed at '+JSON.stringify(q));
        }
        window.__padAxis(0,0);window.__padAxis(1,0);
        return JSON.stringify({steps,wet,air,metres,start,end:body,line});
      }
    }
    throw Error('no continuous walk found');
  })()`);
};

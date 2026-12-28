/* Stand the player on open, nearly level ground, with nothing in the way for `far` metres ahead, so that a test sees who it puts there (the landing canoe looks out over the sea).
   const s = await J(require('./open-ground.cjs')(12)) -> { found, blocked, r, ms }: how many of the looks ahead were blocked, how far off the place was, and how long the search took.
   A bush does not stop a look, but it hides who stands behind it: ground without one on the way is taken first (28 Dec 2026).
   The ground is asked first (cheap), the long looks only where the ground is good; after six seconds it takes the best it has. */
module.exports = (far = 12) => `(()=>{let best=1e9,to=null,R=0;const x0=P.x,z0=P.z,t0=performance.now(),D=[2,${far * .5},${far}];let G=[];try{G=plParents().filter(f=>Math.hypot(f.x-x0,f.z-z0)<330)}catch(_){}const d1=${far}+3;
  for(let r=20;r<=300&&best;r+=8)for(let k=0;k<10&&best;k++){if(performance.now()-t0>6000){r=999;break}const a=k*Math.PI/5+r,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r,y=surfaceY(x,z);if(!(y>SEA+1.5)||waterAt(x,y+.3,z))continue;
    for(let i=0;i<8&&best;i++){const w=i*Math.PI/4;let n=0;for(const d of D){const X=x-Math.sin(w)*d,Z=z-Math.cos(w)*d,Y=surfaceY(X,Z);if(!(Y>SEA+1)||Math.abs(Y-y)>.35+d*.13)n+=2}
      if(n<best)for(const d of D){const X=x-Math.sin(w)*d,Z=z-Math.cos(w)*d,Y=surfaceY(X,Z);if(!lawLOS(x,y+1.5,z,X,Y+.6,Z)||!rayClear(x,y+1.6,z,X,Y+1.2,Z))n++}
      if(n<best)for(const f of G){const X=f.x-x,Z=f.z-z,u=-X*Math.sin(w)-Z*Math.cos(w);if(u>.5&&u<d1&&Math.abs(X*Math.cos(w)-Z*Math.sin(w))<1.8)n+=.3}
      if(n<best){best=n;to=[x,z,w];R=r}}}
  if(!to)return{found:false,ms:Math.round(performance.now()-t0)};
  P.x=to[0];P.z=to[1];P.y=surfaceY(P.x,P.z)+.02;P.vx=P.vy=P.vz=0;P.yaw=to[2];P.pitch=0;return{found:true,blocked:best,r:R,ms:Math.round(performance.now()-t0)}})()`;

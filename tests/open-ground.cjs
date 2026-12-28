/* Stand the player on open, nearly level ground, with nothing in the way for `far` metres ahead, so that a test sees who it puts there (the landing canoe looks out over the sea).
   const s = await J(require('./open-ground.cjs')(12)) -> { found, blocked, r }: how many of the looks ahead were blocked, and how far off the place was */
module.exports = (far = 12) => `(()=>{let best=1e9,to=[P.x,P.z,P.yaw],R=0;const x0=P.x,z0=P.z,keep=[P.x,P.y,P.z,P.yaw];
  for(let r=20;r<=260&&best;r+=6)for(let k=0;k<12&&best;k++){const a=k*Math.PI/6+r,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r,y=surfaceY(x,z);if(!(y>SEA+1.5)||waterAt(x,y+.3,z))continue;P.x=x;P.z=z;P.y=y+.02;
    for(let i=0;i<12&&best;i++){const w=i*Math.PI/6;let n=0;for(let d=1.5;d<=${far};d+=1.5)for(let s=-1;s<=1;s++){const X=x-Math.sin(w)*d+Math.cos(w)*s*.7,Z=z-Math.cos(w)*d-Math.sin(w)*s*.7,Y=surfaceY(X,Z);if(!(Y>SEA+1)||waterAt(X,Y+.3,Z)||Math.abs(Y-y)>.35+d*.13||!lawLOS(x,y+1.5,z,X,Y+.6,Z)||!rayClear(x,y+1.6,z,X,Y+1.2,Z))n++}
      if(n<best){best=n;to=[x,z,w];R=r}}}
  if(best>1e8){P.x=keep[0];P.y=keep[1];P.z=keep[2];P.yaw=keep[3];return{found:false}}
  P.x=to[0];P.z=to[1];P.y=surfaceY(P.x,P.z)+.02;P.vx=P.vy=P.vz=0;P.yaw=to[2];P.pitch=0;return{found:true,blocked:best,r:R}})()`;

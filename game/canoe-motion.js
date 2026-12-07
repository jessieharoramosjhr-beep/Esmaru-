/* Esmaru 1.8. Small paddle craft: inertial motion, shallow-water collision and restrained buoyancy. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EsmaruCanoeMotion=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function create(o){return Object.assign({v:1,x:0,z:0,y:0,yaw:0,vx:0,vz:0,turn:0,phase:0,pitch:0,roll:0,vy:0,time:0,blocked:false},o||{});}
 function step(b,dt,input,env){dt=clamp(Number(dt)||0,0,.15);const n=Math.max(1,Math.ceil(dt/(1/60))),h=dt/n,throttle=clamp(input.throttle||0,-1,1),steer=clamp(input.steer||0,-1,1),power=clamp(input.power??1,0,1);b.blocked=false;
  for(let k=0;k<n;k++){b.time+=h;const sx=-Math.sin(b.yaw),sz=-Math.cos(b.yaw),rx=Math.cos(b.yaw),rz=-Math.sin(b.yaw),u=b.vx*sx+b.vz*sz,v=b.vx*rx+b.vz*rz;
   if(Math.abs(throttle)+Math.abs(steer)>.05)b.phase+=h*(1.05+.12*Math.abs(throttle));
   const stroke=.24+.76*Math.max(0,Math.sin(b.phase*Math.PI*2)),drive=throttle*(throttle<0?1.35:2.25)*stroke*power,nu=u+(drive-.28*u-.105*u*Math.abs(u))*h,nv=v*Math.exp(-3.2*h);
   b.turn+=(steer*(.65+.18*Math.abs(u))*power-b.turn*2.1)*h;const yaw=b.yaw+b.turn*h;
   if(env.canFloat(b.x,b.z,yaw))b.yaw=yaw;else{b.turn*=.2;b.blocked=true;}
   const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw),cx=Math.cos(b.yaw),cz=-Math.sin(b.yaw);b.vx=fx*nu+cx*nv;b.vz=fz*nu+cz*nv;
   const X=b.x+b.vx*h,Z=b.z+b.vz*h;
   if(env.canFloat(X,Z,b.yaw)){b.x=X;b.z=Z;}else{b.blocked=true;if(env.canFloat(X,b.z,b.yaw)){b.x=X;b.vz*=.25;}else if(env.canFloat(b.x,Z,b.yaw)){b.z=Z;b.vx*=.25;}else{b.vx*=.3;b.vz*=.3;}}
   const level=env.surface(b.x,b.z,b.time)-.06,front=env.surface(b.x+fx*2.8,b.z+fz*2.8,b.time),back=env.surface(b.x-fx*2.8,b.z-fz*2.8,b.time),right=env.surface(b.x+cx*.6,b.z+cz*.6,b.time),left=env.surface(b.x-cx*.6,b.z-cz*.6,b.time);
   b.vy+=(16*(level-b.y)-7*b.vy)*h;b.y+=b.vy*h;b.pitch+=(clamp((back-front)/5.6,-.045,.045)-b.pitch)*Math.min(1,h*4);const lean=clamp((left-right)/1.2+steer*Math.abs(nu)*.012+Math.sin(b.phase*6.283)*Math.abs(throttle)*.009,-.065,.065);b.roll+=(lean-b.roll)*Math.min(1,h*4);
  }return b;
 }
 return{create,step};
});

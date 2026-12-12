/* Esmaru 1.8. Small paddle craft: inertial motion, shallow-water collision and restrained buoyancy. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.EsmaruCanoeMotion=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function create(o){const b=Object.assign({v:2,x:0,z:0,y:0,yaw:0,vx:0,vz:0,turn:0,phase:0,pitch:0,roll:0,vy:0,time:0,blocked:false,hp:100,flood:0,status:'afloat',sinkT:0,impactT:0},o||{});b.hp=clamp(Number(b.hp)||0,0,100);b.flood=clamp(Number(b.flood)||0,0,1);return b;}
 function damage(b,amount){if(b.status!=='afloat')return false;b.hp=clamp(b.hp-Math.max(0,Number(amount)||0),0,100);return true;}
 function flooding(b,h,env){b.impactT=Math.max(0,(b.impactT||0)-h);if(b.status==='sunk')return true;
  if(b.status==='afloat'&&b.hp<35)b.flood=clamp(b.flood+h*(.015+(1-b.hp/35)*.065),0,1);
  if(b.flood>=1&&b.status==='afloat'){b.status='sinking';b.sinkT=0;b.vy=0;}
  if(b.status==='sinking'){b.sinkT+=h;b.vx*=Math.exp(-h);b.vz*=Math.exp(-h);b.vy=Math.max(-1.1,b.vy-h*.45);b.y+=b.vy*h;b.roll+=(.22-b.roll)*Math.min(1,h*.8);b.pitch+=(.12-b.pitch)*Math.min(1,h*.5);const floor=(env.bed?env.bed(b.x,b.z):env.surface(b.x,b.z,b.time)-4)-.12;if(b.y<=floor){b.y=floor;b.status='sunk';b.vy=b.vx=b.vz=0;}return true;}return false;}
 function step(b,dt,input,env){dt=clamp(Number(dt)||0,0,.15);const n=Math.max(1,Math.ceil(dt/(1/60))),h=dt/n,throttle=clamp(input.throttle||0,-1,1),steer=clamp(input.steer||0,-1,1),power=clamp(input.power??1,0,1);b.blocked=false;
  for(let k=0;k<n;k++){b.time+=h;if(flooding(b,h,env))continue;const sx=-Math.sin(b.yaw),sz=-Math.cos(b.yaw),rx=Math.cos(b.yaw),rz=-Math.sin(b.yaw),u=b.vx*sx+b.vz*sz,v=b.vx*rx+b.vz*rz;
   if(Math.abs(throttle)+Math.abs(steer)>.05)b.phase+=h*(1.05+.12*Math.abs(throttle));
   const stroke=.24+.76*Math.max(0,Math.sin(b.phase*Math.PI*2)),drive=throttle*(throttle<0?1.35:2.25)*stroke*power,nu=u+(drive-.28*u-.105*u*Math.abs(u))*h,nv=v*Math.exp(-3.2*h);
   b.turn+=(steer*(.65+.18*Math.abs(u))*power-b.turn*2.1)*h;const yaw=b.yaw+b.turn*h;
   if(env.canFloat(b.x,b.z,yaw))b.yaw=yaw;else{b.turn*=.2;b.blocked=true;}
   const fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw),cx=Math.cos(b.yaw),cz=-Math.sin(b.yaw);b.vx=fx*nu+cx*nv;b.vz=fz*nu+cz*nv;
   const X=b.x+b.vx*h,Z=b.z+b.vz*h;
   if(env.canFloat(X,Z,b.yaw)){b.x=X;b.z=Z;}else{b.blocked=true;const speed=Math.hypot(b.vx,b.vz);if(speed>1.1&&!b.impactT){damage(b,(speed-1)*18);b.impactT=1.2;}if(env.canFloat(X,b.z,b.yaw)){b.x=X;b.vz*=.25;}else if(env.canFloat(b.x,Z,b.yaw)){b.z=Z;b.vx*=.25;}else{b.vx*=.3;b.vz*=.3;}}
   const level=env.surface(b.x,b.z,b.time)-.06,front=env.surface(b.x+fx*2.8,b.z+fz*2.8,b.time),back=env.surface(b.x-fx*2.8,b.z-fz*2.8,b.time),right=env.surface(b.x+cx*.6,b.z+cz*.6,b.time),left=env.surface(b.x-cx*.6,b.z-cz*.6,b.time);
   b.vy+=(16*(level-b.y)-7*b.vy)*h;b.y+=b.vy*h;b.pitch+=(clamp((back-front)/5.6,-.045,.045)-b.pitch)*Math.min(1,h*4);const lean=clamp((left-right)/1.2+steer*Math.abs(nu)*.012+Math.sin(b.phase*6.283)*Math.abs(throttle)*.009,-.065,.065);b.roll+=(lean-b.roll)*Math.min(1,h*4);
  }return b;
 }
 return{create,step,damage};
});

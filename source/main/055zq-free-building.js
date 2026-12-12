/* Tap RB: quarter turn. Hold RB: continuous rotation, retained on release.
   Fractional quarter-turns persist in the existing blueprint/lot rotation field.
   Building skins rotate exactly; world construction/collision uses inverse-rasterized cells. */
const FREE_BUILD=(()=>{
 const api={hold:0,down:false,mask:false,key:null};const wrap=r=>((r%4)+4)%4;
 const dims=(W,D,r)=>{const a=r*Math.PI/2;return[Math.ceil(Math.abs(W*Math.cos(a))+Math.abs(D*Math.sin(a))-1e-7),Math.ceil(Math.abs(D*Math.cos(a))+Math.abs(W*Math.sin(a))-1e-7)];};
 function position(u,v,W,D,r){const a=r*Math.PI/2,c=Math.cos(a),s=Math.sin(a),[w,d]=dims(W,D,r),x=u-W/2,z=v-D/2;return[w/2+x*c-z*s,d/2+x*s+z*c];}
 const cell=(u,v,W,D,r)=>position(u+.5,v+.5,W,D,r).map(Math.floor);
 function inverse(x,z,W,D,r){const[w,d]=dims(W,D,r),a=r*Math.PI/2,c=Math.cos(a),s=Math.sin(a),dx=x+.5-w/2,dz=z+.5-d/2;return[Math.floor(W/2+dx*c+dz*s+1e-8),Math.floor(D/2-dx*s+dz*c+1e-8)];}
 function blocks(type,r,x0,z0,base){const d=BP_DEF[type],[w,h]=dims(d.W,d.D,r),map=new Map(),ys=new Set();for(const[u,y,v,name]of d.gen()){map.set(u+','+y+','+v,name);ys.add(y);}const out=[];for(const y of [...ys].sort((a,b)=>a-b))for(let z=0;z<h;z++)for(let x=0;x<w;x++){const[u,v]=inverse(x,z,d.W,d.D,r);if(u<0||u>=d.W||v<0||v>=d.D)continue;const name=map.get(u+','+y+','+v);if(name!==undefined)out.push([x0+x,base+y,z0+z,BID[name],BP_ITEM[name]]);}return out;}
 function footprint(lot){const r=wrap(4-lot.rot),[w,d]=dims(lot.W,lot.D,r),out=[];for(let z=0;z<d;z++)for(let x=0;x<w;x++){const[u,v]=inverse(x,z,lot.W,lot.D,r);if(u>=0&&u<lot.W&&v>=0&&v<lot.D)out.push([lot.x+x,lot.z+z]);}return out;}
 function point(lot,u,y,v){const p=position(u,v,lot.W,lot.D,wrap(4-lot.rot));return[lot.x+p[0],y,lot.z+p[1]];}
 function normal(lot,x,y,z){const a=wrap(4-lot.rot)*Math.PI/2;return[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)];}
 const prepare=HH.front1207.prepare;HH.front1207.prepare=function(type,r){return !Number.isInteger(r)?null:prepare.apply(this,arguments);};
 const auto=gpAutoRot;gpAutoRot=function(){if(!Number.isInteger(gp.rot))return;return auto.apply(this,arguments);};
 const front=planFrontOK;planFrontOK=function(d,r,x,z){if(Number.isInteger(r))return front.apply(this,arguments);const f=cell(d.W/2,d.D+1,d.W,d.D,r);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(roadG[x+f[0]+dx+(z+f[1]+dz)*SX])return true;return false;};
 const road=planRoadMsg;planRoadMsg=function(type,r,x,z){if(Number.isInteger(r))return road.apply(this,arguments);return isCreative()||!planNeedsRoad(BP_DEF[type])||planFrontOK(BP_DEF[type],r,x,z)?null:'The front door must face a road or footpath';};
 const fitting=bpProp2;bpProp2=function(bp){const p=fitting.apply(this,arguments);if(p&&!Number.isInteger(bp.rot))p.visualYaw1=(bp.rot+(arguments[5]||0))*Math.PI/2;return p;};
 const get=padGet;padGet=function(){const g=get.apply(this,arguments);if(!api.mask||!g)return g;const buttons=Array.from(g.buttons);buttons[5]={pressed:false,value:0,touched:false};return{...g,buttons};};
 const pad=padTick;padTick=function(dt){const g=rawController71(),on=running&&!paused&&!inMenu&&gp.on&&gp.kind==='bp';if(!on){api.hold=0;api.down=false;api.key=null;return pad.apply(this,arguments);}if(api.key!==gp.key){api.key=gp.key;api.hold=0;api.down=false;}
  const down=!!g?.buttons?.[5]?.pressed;if(down){api.hold+=Math.min(.1,dt||1/60);if(api.hold>=.28)gp.rot=wrap(gp.rot+(g.buttons[4]?.pressed?-1:1)*Math.min(.1,dt||1/60)*.65);}
  else if(api.down){if(api.hold<.28){const r=gp.rot;HH.front1207.rotate();if(!Number.isInteger(r))gp.rot=wrap(r+1);}api.hold=0;}
  api.down=down;api.mask=true;try{return pad.apply(this,arguments);}finally{api.mask=false;}
 };
 const end=gpEnd;gpEnd=function(){api.hold=0;api.down=false;api.key=null;return end.apply(this,arguments);};
 const bar=updGbar;updGbar=function(){const r=bar.apply(this,arguments);if(gp.on&&gp.kind==='bp'){const el=document.getElementById('gmsg');if(el)el.textContent+=' · '+Math.round(wrap(gp.rot)*90)+'° · hold RB to turn freely';}return r;};
 // Interior fittings retain their exact visual yaw; footprint checks use their closest cardinal size.
 const furniture=lotProp;lotProp=function(lot){const p=furniture.apply(this,arguments);if(p&&!Number.isInteger(lot.rot))p.visualYaw1=-lot.rot*Math.PI/2+(arguments[4]||0)*Math.PI/2;return p;};
 Object.assign(api,{dims,cell,blocks,footprint,point,normal,inverse});return api;
})();

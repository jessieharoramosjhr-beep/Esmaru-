/* Sofia and Lolo retain their behavior, sizes and canine gait; only their meshes change. */
const DOG_MESHES=(()=>{
 const assets={grey:{name:'Sofia',ready:false,error:null,draws:0},blonde:{name:'Lolo',ready:false,error:null,draws:0}};
 for(const asset of Object.values(assets))asset.loading=CHETO_MESH.loadAsset(asset,'characters/'+asset.name.toLowerCase()+'/');
 function pose(e,t){const A=a111(e),mode=A.mode,sp=A.sp||0,ph=(A.ph||0)*Math.PI*2,walk=Math.min(1,sp/.5),sit=mode==='sit',lie=mode==='lie',curl=mode==='curl',flat=mode==='flat'||mode==='down',play=mode==='play',q=pz129({});
  q.h=sit?-.10:lie||curl?-.105:flat?-.115:play?-.02+Math.max(0,Math.sin(t*7))*.035:Math.abs(Math.sin(ph))*.005*walk;
  q.pit=sit?.75:play?-.3:0;q.rol=flat?1.5*(e.side111||1):curl?.25:Math.sin(ph)*.025*walk;q.hy=curl?1.4:A.headYaw||0;q.hr=mode==='stand'&&Math.sin(t*.5+(e.seed111||0))>.75?.25:0;
  const phases=[0,.5,.5,0],amp=(sp>.7?.7:.45)*walk;
  for(let i=0;i<4;i++){const front=i<2,key=['fl','fr','hl','hr'][i],p=ph+phases[i]*Math.PI*2,swing=Math.sin(p)*amp,lift=Math.max(0,Math.cos(p))*walk;
   if(front){let a=-.15+swing,b=.05+swing*.4-lift*.6;if(sit){a=-.75;b=0;}if(lie){a=1.5;b=0;}if(curl){a=1.3;b=-1.6;}if(flat){a=.7;b=.2;}if(play){a=1.1+Math.sin(t*7+(i%2?1:-1))*.2;b=.2;}q[key+'0']=POSE129.stand[key+'0']+a+.15;q[key+'1']=POSE129.stand[key+'1']+b-.05;q[key+'2']=-lift*.5+(lie?-1.5:0);
   }else{let a=.35+swing,b=-.6+swing*.3-lift*.6,c=.25;if(sit){a=.82;b=-2.32;c=.82;}if(lie||curl){a=1.5;b=-2.7;c=1.5;}if(flat){a=.5;b=-.6;c=.2;}if(play){a=.25;b=-.5;c=.2;}q[key+'0']=POSE129.stand[key+'0']+a-.35;q[key+'1']=POSE129.stand[key+'1']+b+.6;q[key+'2']=POSE129.stand[key+'2']+c-.25;q[key+'3']=-lift*.4;}
  }
  q.na=POSE129.stand.na+(sit?-.3:lie?.05:curl?.6:flat?-.65:play?.45:Math.sin(ph*2)*.04*walk);q.hp=POSE129.stand.hp;q.tz=Math.sin(e.wag||0)*(play?.55:.2);q.br=Math.sin(t*1.7)*.006;return q;
 }
 const draw=drawDog111;drawDog111=function(e,B,t){const a=assets[e.kind];if(!a?.ready)return draw.apply(this,arguments);try{const q=pose(e,t);CHETO_MESH.render(e,B,q,a);return;}catch(error){a.error=String(error.stack||error);return draw.apply(this,arguments);}};
 window.DOG_MESHES={assets,pose};return{assets,pose};
})();

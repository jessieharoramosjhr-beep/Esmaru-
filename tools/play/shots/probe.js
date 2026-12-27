log(await store.to(store.leg||'ridge'));
log(await J(`(()=>{const L=HH.shots16.lab,R=L.RT,sin=Math.sin,cos=Math.cos,o=[];
 const why=(x0,y0,z0,o,d,h)=>{const ux=sin(o),uz=cos(o);let r=.4;for(let q=.75;;q+=.4){if(q>d)q=d;const x=x0+ux*q,z=z0+uz*q,g=c117Gy(x,z),y=Math.max(y0+.95+(h-.95)*q/d,g+.42);
  if(y>y0+2.4)return r.toFixed(1)+'high'+(g-y0).toFixed(1);if(coll(x,y-.2,z,.2,.4))return r.toFixed(1)+'coll';const m=L.room(x,y,z);if(m<.18)return r.toFixed(1)+'leaf'+m.toFixed(1);r=q;if(q>=d)return 'ok'}};
 for(let s=0;s<R.len;s+=4){const x=L.lerpAt(R.x,s),y=L.lerpAt(R.y,s),z=L.lerpAt(R.z,s),p=L.lerpAt(R.cam,s+.8);o.push('s'+s+' y'+y.toFixed(1)+' '+[-40,-20,0,20,40].map(a=>why(x,y,z,p+a*Math.PI/180,2.95,1.06)).join(' | '))}
 return o})()`).then(r=>r.replace?r.replace(/","/g,'\n'):JSON.stringify(r).replace(/","/g,'\n')));

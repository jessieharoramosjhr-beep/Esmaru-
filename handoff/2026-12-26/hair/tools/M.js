
const fovhook=()=>G(`if(!window.__fh){window.__fh=1;const f=camFovY;camFovY=function(a){return window.__fov?window.__fov*Math.PI/180:f.apply(this,arguments)}}1`);
const fov=v=>G(`window.__fov=${v||0};1`);
// lens by direction: deg (+ to her left), r metres, up, at [left,up,ahead], fov
const ring=async(n,deg,r,up,at,fv)=>{const t=deg*Math.PI/180;await fov(fv);await cam([at[0]+Math.sin(t)*r,up,at[2]+Math.cos(t)*r],at);await setts(1);await pic(n)};
const viewport=async(w,h)=>{await page.setViewportSize({width:w,height:h});await wait(300)};

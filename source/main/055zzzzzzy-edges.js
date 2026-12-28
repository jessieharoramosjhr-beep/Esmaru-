/* =====================================================================================================================
   055zzzzzzy OUTLINE16: outlines without stairs, on computers and on phones.
   What: every outline in the picture (a shoulder, a lock of hair, a rock against the sky) is found and smoothed along its
   own direction, so it reads as one clean line instead of a row of little steps.
   Why: Jessie, 28 Dec 2026, on the scenes by day that still look like a game: "fix the photorealism". Measured that day:
   the picture was drawn without any smoothing of its own on computers (it goes to an off-screen picture first, and the old
   pass only blurred each edge pixel with its two neighbours, which leaves the steps), and on an iPhone there was none at
   all: the browser's smoothing has been off there since 1.3.1 to save memory, and phones skip the screen pass (055zzc).
   No photograph has stairs in it.
   How: FXAA, the method of Timothy Lottes (NVIDIA, 2009 and 2011) [S]. It looks at brightness only: where neighbouring
   pixels differ enough there is an edge; it measures whether the edge lies flat or upright, walks along it both ways to
   see how far the step runs, and takes the colour that far across the edge. Computers walk up to eight pixels each way.
   Phones use the short form: four corners give the direction, four reads along it give the colour.
   Sources: Lottes, "FXAA" (NVIDIA white paper, 2009); the short form is the well-known console version of the same
   paper. How it reads step by step: https://blog.simonrodriguez.fr/articles/2016/07/implementing_fxaa.html
   Phones: this is the only pass over the screen there, at most nine reads a pixel and one picture the size of the screen
   (about 6 MB at an iPhone 13's largest size). It gives way first: it is off as soon as the frame rate has made
   the game fall back to 30 fps or to less detail (055zzc), and on the Performance setting. Nothing is allocated in a frame.
   Off with S.edge16 = false (everything as before), or S.edgePhone16 = false for phones only.
   Test: tests/edges.cjs
   ===================================================================================================================== */
const OUTLINE16 = (() => {
  const M = { ready: true, err: null, phone: 0, swapped: false }, on = () => S.edge16 !== false;
  const LUM = 'float eL(vec3 c){return dot(c,vec3(.3,.59,.11));}\n';
  /* the full form, in the screen pass of 009 */
  const FULL = LUM + `vec3 edge16(vec2 u,vec3 c){
float m=eL(c),n=eL(texture2D(uC,u+vec2(0.,uPx.y)).rgb),s=eL(texture2D(uC,u-vec2(0.,uPx.y)).rgb),e=eL(texture2D(uC,u+vec2(uPx.x,0.)).rgb),w=eL(texture2D(uC,u-vec2(uPx.x,0.)).rgb);
float mx=max(m,max(max(n,s),max(e,w))),mn=min(m,min(min(n,s),min(e,w))),rg=mx-mn;if(rg<max(.028,mx*.10))return c;
float ne=eL(texture2D(uC,u+uPx).rgb),sw=eL(texture2D(uC,u-uPx).rgb),nw=eL(texture2D(uC,u+vec2(-uPx.x,uPx.y)).rgb),se=eL(texture2D(uC,u+vec2(uPx.x,-uPx.y)).rgb);
float eh=abs(nw+sw-2.*w)+2.*abs(n+s-2.*m)+abs(ne+se-2.*e),ev=abs(nw+ne-2.*n)+2.*abs(w+e-2.*m)+abs(sw+se-2.*s);bool hz=eh>=ev;
float a=hz?s:w,b=hz?n:e,ga=abs(a-m),gb=abs(b-m),st=hz?uPx.y:uPx.x,av;bool lo=ga>=gb;float gs=.25*max(ga,gb);if(lo){st=-st;av=.5*(a+m);}else av=.5*(b+m);
vec2 k=u+(hz?vec2(0.,st*.5):vec2(st*.5,0.)),o=hz?vec2(uPx.x,0.):vec2(0.,uPx.y),p=k-o,q=k+o;float d1=eL(texture2D(uC,p).rgb)-av,d2=eL(texture2D(uC,q).rgb)-av;bool r1=abs(d1)>=gs,r2=abs(d2)>=gs;
for(int i=0;i<5;i++){if(r1&&r2)break;float g=i<2?1.:i<4?1.5:2.;if(!r1){p-=o*g;d1=eL(texture2D(uC,p).rgb)-av;r1=abs(d1)>=gs;}if(!r2){q+=o*g;d2=eL(texture2D(uC,q).rgb)-av;r2=abs(d2)>=gs;}}
float l1=hz?u.x-p.x:u.y-p.y,l2=hz?q.x-u.x:q.y-u.y,f=.5-min(l1,l2)/(l1+l2);f=((l1<l2?d1:d2)<0.)!=(m<av)?f:0.;
float z=clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m)/rg,0.,1.);z=(3.-2.*z)*z*z;f=max(f,z*z*.62);return texture2D(uC,u+(hz?vec2(0.,f*st):vec2(f*st,0.))).rgb;}
`;
  /* the short form, a pass of its own on phones */
  const SHORT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uC;uniform vec2 uPx;varying vec2 vU;
${LUM}void main(){vec3 c=texture2D(uC,vU).rgb;float m=eL(c),nw=eL(texture2D(uC,vU+vec2(-uPx.x,uPx.y)).rgb),ne=eL(texture2D(uC,vU+uPx).rgb),sw=eL(texture2D(uC,vU-uPx).rgb),se=eL(texture2D(uC,vU+vec2(uPx.x,-uPx.y)).rgb),mn=min(m,min(min(nw,ne),min(sw,se))),mx=max(m,max(max(nw,ne),max(sw,se)));
if(mx-mn>=max(.028,mx*.10)){vec2 d=vec2(nw+ne-sw-se,nw+sw-ne-se);   // along the edge
d*=1./(min(abs(d.x),abs(d.y))+max((nw+ne+sw+se)*.03125,.0078));d=clamp(d,-8.,8.)*uPx;
vec3 a=.5*(texture2D(uC,vU-d*.16667).rgb+texture2D(uC,vU+d*.16667).rgb),b=.5*a+.25*(texture2D(uC,vU-d*.5).rgb+texture2D(uC,vU+d*.5).rgb);float l=eL(b);c=l<mn||l>mx?a:b;}
gl_FragColor=vec4(c,1.);}`;
  /* 1. computers: the old smoothing in the screen pass gives way to the full form. The rest of that pass is untouched */
  const OLD = /vec3 a1=texture2D\(uC,u\+vec2\(uPx\.x,0\.\)\)[\s\S]*?c=mix\(c,\(av\+c\*2\.\)\*\.25,\.7\);\}/;
  const prog0 = postProg;
  postProg = function () {
    if (POST.prog || !on()) return prog0.apply(this, arguments); const mk = mkProg;
    mkProg = (v, f) => { const g = OLD.test(f) ? f.replace(OLD, 'c=edge16(u,c);').replace('void main(){vec2 u=vU;', FULL + 'void main(){vec2 u=vU;') : f; M.swapped = g !== f; try { return mk(v, g); } catch (e) { M.err = 'full ' + (e && e.message || e); M.swapped = false; return mk(v, f); } };
    try { return prog0.apply(this, arguments); } finally { mkProg = mk; }
  };
  /* 2. phones: a pass of its own, and only this one. Level .5 means: draw to the off-screen picture, then smooth it */
  let short = null;
  const phone = () => S.phone1202 === true, able = () => on() && S.edgePhone16 !== false && S.post !== false && !M.err && phone() && (S.quality ?? 1) > 0 && DTX && POST.ok !== false && !(typeof DR !== 'undefined' && DR.level > 0) && !(window.SMOOTH16 && SMOOTH16.Z.pace30);
  const lvl0 = postLvl; postLvl = function () { const l = lvl0.apply(this, arguments); return l || (able() ? .5 : 0); };
  const draw0 = postDraw;
  postDraw = function (l) {
    if (l !== .5) return draw0.apply(this, arguments);
    try {
      if (!short) short = mkProg('attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}', SHORT);
      gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true); gl.useProgram(short.p); enableAttrs(short.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(short.a.aQ, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, POST.ct); gl.uniform1i(short.u.uC, 4); gl.uniform2f(short.u.uPx, 1 / cv.width, 1 / cv.height); gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); M.phone++;
    } catch (e) { M.err = 'short ' + (e && e.message || e); throw e; }
  };
  return M;
})();

/* ===================== [TITLE SHORE 16] BEGIN · owner claudeA · HH.titleShore16 =====================
   The title: Lisuna on her rock at sunset, her back to us, the wind in her hair. It is Jessie's own picture, and it lives.

   Jessie, 28 and 29 Dec 2026: "I want her to be sitting on a rock on the shore with the wind blowing on her hair" · "it should be sunset because the supper is literally when it's about to
   be night" · "I want it to look like very like cinematic, like very much like that photo, but then like as she starts to walk, then it kind of switches back to how our gameplay actually is" ·
   "make sure that the UI kind of matches the one that is in the photo as well. I feel like it takes up too much space". The pictures: docs/reference/title. The plan: docs/plans/ROCK-AND-WALK-HOME.md.

   How: tools/title/living_picture.py takes the picture apart (the lettering out, her hair lifted off, a map of what is sea, leaf and fringe). One small shader puts it together again, moving:
     hair     every lock carries waves from her head to its tips, each lock a little out of step with the next; a gust lifts the whole fall. How far a spot is from her head says how far it may go.
     sea      two copies of the water slide toward the shore, one fading in as the other fades out, faster near us than far off; the sun's glitter comes and goes
     the rest leaves and the fringe of her skirt in the same gust, clouds that hardly move, and she breathes, thirteen times a minute
   Nothing in it is a loop anybody could see: the gusts are sums of waves that never meet again.
   Every screen: what she sits on and what she looks at keep their shape; the dark hill and sand right of her, the sky over her and the rock under her give way (pic()).

   The menu: letters straight on the picture, one column in the dark right of her, like the photo. A small dot stands by the choice. No box, no yellow frame.

   It takes the place of the village that used to be built behind the title. That was a whole island, made and drawn while the player only read a menu; this is one flat picture at 30 a second, so a phone
   stays cool and the title is up as soon as the game is. "Moving title" in Settings (S.menuWorld94) off, or a phone set to less motion: the same picture, standing still.
   Frame rules: its own small canvas; nothing is allocated per picture; it stops when the tab is hidden and is taken down when a game starts. Nothing is saved.
   Switch: ?village=1 brings the old village title back. Test: tests/title-shore.cjs */
HH.titleShore16 = (() => {
  const DIR = 'images/title/', T = { on: !/[?&]village=1/.test(location.search), up: false, ready: false, err: null, frames: 0, t: 0, cv: null };
  if (!T.on || (typeof CHARLAB_ON !== 'undefined' && CHARLAB_ON)) { T.on = false; return T; }
  const VS = 'attribute vec2 a;varying vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 q;uniform sampler2D uA,uB,uM,uF;uniform vec4 uV;uniform float uT,uG;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
const vec2 S=vec2(1672.,941.);
/* the screen to the picture: she is never stretched; what is right of her, the sky over her and the rock under her give way.
   gT: how much the sky is drawn out here, gB: how far under the picture's own rock we are (a phone held upright) */
float gT=0.,gB=0.;
vec2 pic(vec2 p){float x=p.x*uV.x,y=p.y*uV.y,X=x<1040.?x:1040.+(x-1040.)*uV.z,e=uV.w;if(e<=0.)return vec2(X,y+22.);
 if(uV.x>=1000.){float a=70.+e*.72,b=uV.y-50.-e*.28;return vec2(X,y<a?y*70./a:y<b?y-e*.72:891.+(y-b)*50./(uV.y-b));}
 float u=e*.42;y-=u;if(y<40.){gT=min(1.,(40.-y)/60.);y=40.*(y+u)/(40.+u);}else if(y>936.){gB=y-936.;y=816.+abs(mod(gB,240.)-120.);}return vec2(X,y);}
vec2 wave(vec2 p){float s=texture2D(uF,p/512.).r,c=p.y*.0125-p.x*.0045,a=pow(s,1.35),t=uT;
 float f1=1.3*sin(c*1.5)+c*1.5,f2=1.1*sin(c*2.1+1.)-c*1.7,f3=c*4.2;
 float w=.62*sin(6.2*s-2.7*t+f1)+.30*sin(10.5*s-4.6*t+f2)+.13*sin(17.*s-8.1*t+f3);
 return a*vec2(5.*sin(4.6*s-2.1*t+f2)-7.*(uG-.6),17.*w*(.45+.75*uG)-12.*(uG-.6)*s);}
void main(){vec2 p=pic(q);p+=(p-vec2(620.,400.))*(-.008-.008*sin(uT*.11));vec4 m=texture2D(uM,p/S);vec2 d=vec2(0.);float t=uT;
 float sea=m.r,near=max(0.,(p.y-345.)/560.);
 /* leaves, fringe, and her breath */
 float lf=m.g;d+=lf*(.5+uG)*vec2(1.6*sin(1.3*t+p.y*.011),2.6*sin(1.7*t+p.x*.009)+1.1*sin(4.1*t+p.x*.031+p.y*.02));
 d+=m.b*(.4+uG)*vec2(-2.2*sin(2.3*t+p.y*.02)-1.2,.9*sin(3.1*t+p.x*.05));
 vec2 br=(p-vec2(430.,330.))/vec2(120.,105.);d.y-=1.5*exp(-dot(br,br))*sin(t*1.38);
 vec2 r=p-d;vec3 c;
 if(sea>.01){vec2 v=vec2(p.x<700.?5.:-14.,24.)*near*(.55+near)*sea*2.2;r.x+=sea*(1.+8.*near)*.5*sin(p.y*(.9-.75*min(1.,near*2.))+t*1.9+sin(p.x*.02));
  float a=fract(t*.21),b=fract(a+.5);vec3 c1=texture2D(uA,(r-v*(a-.5)*2.)/S).rgb,c2=texture2D(uA,(r-v*(b-.5)*2.)/S).rgb;c=mix(c1,c2,abs(2.*a-1.));
  float hi=smoothstep(.42,.95,c.r)*step(p.x,860.),g=vn(vec2(p.x*.11/(.35+near*2.),p.y*.5/(.35+near*2.)-t*1.1)+vec2(0.,t*2.3));c*=1.+sea*hi*(g-.48)*1.5;}
 else if(p.y<250.&&p.x<720.){float k=smoothstep(720.,560.,p.x)*smoothstep(250.,185.,p.y),a=fract(t*.045),b=fract(a+.5);vec2 v=vec2(26.,0.)*k;c=mix(texture2D(uA,(r-v*(a-.5))/S).rgb,texture2D(uA,(r-v*(b-.5))/S).rgb,abs(2.*a-1.));}
 else c=texture2D(uA,r/S).rgb;
 if(p.x<512.&&p.y<512.){vec2 w=wave(p);for(int i=0;i<4;i++)w=mix(w,wave(p-w),.8);vec4 h=.5*(texture2D(uB,(p-w+vec2(.12,.36))/512.)+texture2D(uB,(p-w-vec2(.12,.36))/512.));h*=smoothstep(0.,6.,p.x-w.x);c=c*(1.-h.a)+h.rgb*(1.+.10*uG*smoothstep(.35,.8,h.r));}
 if(gT>0.){vec3 k=vec3(0.);for(int i=0;i<6;i++)k+=texture2D(uA,vec2(p.x+(float(i)-2.5)*13.,p.y)/S).rgb;c=mix(c,k/6.,gT);}
 if(uV.w>0.&&uV.x<1000.)c*=mix(1.,.2,smoothstep(-110.,260.,gB>0.?gB:p.y-936.));
 float rs=length(p-vec2(543.,281.));c+=vec3(1.,.52,.2)*exp(-rs/120.)*(.05+.035*sin(t*.43));
 c+=(h2(gl_FragCoord.xy+fract(t)*61.)-.5)*.018;gl_FragColor=vec4(c,1.);}`;
  let g = null, U = null, raf = 0, last = 0, gone = 0, tex = [];
  /* "Reduce motion" in Settings is on for everybody by default and means no shaking, not a still world; the phone's own setting does mean still */
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), still = () => S.menuWorld94 === false || calm.matches;
  function size() {
    const w = innerWidth, h = innerHeight, r = Math.min(window.devicePixelRatio || 1, 2, 2048 / Math.max(1, w)), W = Math.round(w * r), H = Math.round(h * r); if (T.cv.width !== W || T.cv.height !== H) { T.cv.width = W; T.cv.height = H; T.dirty = true; }
  }
  function draw(t) {
    size(); const a = T.cv.width / Math.max(1, T.cv.height); let h = 899, w = a * h, e = 0; const min = a < 1 ? 735 : 1480; if (w < min) { w = min; h = w / a; e = h - 941; }   /* e: what a tall screen has over the picture */
    g.viewport(0, 0, T.cv.width, T.cv.height); g.uniform4f(U.uV, w, h, w > 1040 ? Math.min(632 / (w - 1040), w < 1560 ? 1.4 : 9) : 1, e); g.uniform1f(U.uT, t);
    g.uniform1f(U.uG, Math.max(0, Math.min(1.25, .55 + .33 * Math.sin(t * .53) + .22 * Math.sin(t * 1.27 + 1.1) + .1 * Math.sin(t * 2.9)))); g.drawArrays(g.TRIANGLES, 0, 3); T.frames++; T.dirty = false;
  }
  function tick(ts) {
    raf = 0; if (!T.up) return; raf = requestAnimationFrame(tick); if (!T.ready || ts - last < 31) return; const dt = Math.min(.1, (ts - last) / 1000); last = ts;
    if (T.hold != null) { draw(T.t = T.hold); return; }   /* a test or a film sets the moment */
    if (still()) { size(); if (T.dirty || !T.frames) draw(T.t = 3); return; } T.t += dt; try { draw(T.t); } catch (e) { T.err = String(e && e.message || e); down(true); }
  }
  /* no picture to be had from the chip: the same moment, as a plain picture behind the menu */
  function plain(why) { T.err = why; T.ready = true; if (T.cv) { T.cv.style.background = 'url(' + DIR + 'still.jpg) 28% 40%/cover'; T.cv.style.opacity = 1; } }
  function make() {
    const c = T.cv = document.createElement('canvas'); c.id = 'shore16'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); T.frames = 0; T.ready = false; T.err = null; T.dirty = true;
    try { g = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch (_) { g = null; } if (!g) return plain('no webgl');
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (T.up && T.cv === c) plain('lost'); });
    const sh = (k, s) => { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); return o; }, p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p);
    const mine = g, load = (n, i) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { try { if (g !== mine) return ok(); g.activeTexture(g.TEXTURE0 + i); const t = tex[i] = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, i === 1);
      g.texImage2D(g.TEXTURE_2D, 0, i === 1 ? g.RGBA : g.RGB, i === 1 ? g.RGBA : g.RGB, g.UNSIGNED_BYTE, im); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); ok(); } catch (e) { no(e); } }; im.onerror = () => no(new Error(n)); im.src = DIR + n; });
    Promise.all(['shore.jpg', 'hair.webp', 'map.png', 'far.png'].map(load)).then(() => {
      if (g !== mine || T.cv !== c) return; if (!g.getProgramParameter(p, g.LINK_STATUS)) return plain('shader ' + (g.getProgramInfoLog(p) || '')); g.useProgram(p); U = {}; for (const n of ['uV', 'uT', 'uG']) U[n] = g.getUniformLocation(p, n); ['uA', 'uB', 'uM', 'uF'].forEach((n, i) => g.uniform1i(g.getUniformLocation(p, n), i));
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const l = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
      T.t = T.t || 3; draw(T.t); T.ready = true; c.style.opacity = 1; }).catch(e => { if (T.cv === c) plain('picture ' + (e && e.message)); });
  }
  function show() {
    if (T.up || !inMenu || (running && !DEMO94.live)) return; T.up = true; clearTimeout(gone); if (T.cv) down(true); T.up = true; document.body.classList.add('shore16'); make(); last = 0; if (!raf) raf = requestAnimationFrame(tick);
  }
  function free() { const c = T.cv; if (!c) return; try { const x = g && g.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch (_) {} c.remove(); T.cv = null; g = null; U = null; tex.length = 0; T.ready = false; }
  function down(now) { T.up = false; document.body.classList.remove('shore16'); if (raf) cancelAnimationFrame(raf); raf = 0; if (now) return free(); clearTimeout(gone); gone = setTimeout(free, 1600); }   /* it stays under the loading picture until that has covered it */

  /* no village behind the menu */
  clearTimeout(DEMO94.wait); DEMO94.wait = 0; { const was = demo94Start; demo94Start = function () { if (T.on) return; return was.apply(this, arguments); }; }
  HH.on('startGame:before', () => down(false), { id: 'startGame@titleshore16', owner: 'claudeA', order: -20010 });
  /* the loading picture holds until she is there (055zzzB waited for the village) */
  { const was = window.__bootHold16; window.__bootHold16 = function () { try { if (T.on && inMenu && !running && !DEMO94.realStart) return T.up && !T.ready && performance.now() < 20000; } catch (_) {} return was ? was() : false; }; }

  /* the menu */
  { const was = titleScreen; titleScreen = function () { const r = was.apply(this, arguments); try { show(); dress(); setTimeout(dress, 0); } catch (e) { T.err = String(e && e.message || e); } return r; }; }
  function dress() {
    const m = document.getElementById('m94'); if (!m) return; const b = m.querySelector('[data-a=new-creative] span'); if (b && b.textContent !== 'Sandbox') b.textContent = 'Sandbox'; const s = m.querySelector('[data-a=settings] small'); if (s) s.remove();
    const st = m.querySelector('#newCampaign70'); if (st) st.classList.toggle('first16', !m.querySelector('.cont1187,[data-a=continue]'));
  }
  HH.on('settingsScreen:after', () => { const b = scr.querySelector('[data-t=menuWorld94]'), l = b && b.closest('.row') && b.closest('.row').querySelector('label'); if (l) l.innerHTML = 'Moving title<small>The sea, the wind and her hair move behind the menu. Off, the picture stands still.</small>'; }, { id: 'settingsScreen@titleshore16', owner: 'claudeA', order: 99000 });
  { const st = document.createElement('style'); st.id = 'shore16css'; st.textContent = `
@font-face{font-family:"Esmaru Name";font-style:italic;src:url(${DIR}name.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Esmaru Menu";font-style:normal;src:url(${DIR}menu.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Esmaru Menu";font-style:italic;src:url(${DIR}menu-italic.woff2) format("woff2");font-display:swap}
#shore16{position:fixed;inset:0;width:100%;height:100%;z-index:8;opacity:0;transition:opacity .7s ease;pointer-events:none;background:#17120f;touch-action:none;user-select:none;-webkit-user-select:none}
html body.shore16 #screen{background:none}
html body.shore16 #screen:not(:has(#m94)),html body.shore16:not(.menu94) #screen{background:linear-gradient(180deg,rgba(14,12,12,.55),rgba(14,12,12,.72))}
html body.shore16.menu94 #screen{background:linear-gradient(270deg,rgba(6,8,9,.42),rgba(6,8,9,.2) 26%,rgba(6,8,9,0) 44%)}
html body.shore16 #m94{--v:min(1vh,.62vw);--x:min(70vw,calc(100vw - 44 * var(--v) - env(safe-area-inset-right)));font-family:"Esmaru Menu",Optima,Candara,"Segoe UI",sans-serif;color:#f4e8cf}
html body.shore16 #m94 .ttl{left:calc(var(--x) - 3.6 * var(--v));right:auto;top:calc(12 * var(--v) + env(safe-area-inset-top));width:auto;max-width:none;padding:0;margin:0;text-align:left;background:none;text-shadow:none;animation:s16in 1.6s .2s ease both}
html body.shore16 #m94 .ttl .esmaruName{font:italic 400 calc(11.7 * var(--v))/1 "Esmaru Name","Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.022em;margin:0;padding:.04em .1em .1em 0;-webkit-text-stroke:0;color:#eccf96;background:linear-gradient(178deg,#f7e6bd 18%,#eac98b 52%,#c99a58 86%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 .03em .05em rgba(0,0,0,.5))}
html body.shore16 #m94 .ttl .esmaruSubtitle{font:italic 400 max(11.5px,calc(3.4 * var(--v)))/1.1 "Esmaru Name","Iowan Old Style",Palatino,Georgia,serif;letter-spacing:.02em;margin:calc(.5 * var(--v)) 0 0 calc(4 * var(--v));color:#f2e3c3;text-shadow:0 1px 4px rgba(0,0,0,.7);white-space:nowrap}
html body.shore16 #m94 .ttl .ver{position:fixed;right:calc(4.2 * var(--v) + env(safe-area-inset-right));bottom:calc(5 * var(--v) + env(safe-area-inset-bottom));margin:0;font:400 max(10.5px,calc(2.1 * var(--v)))/1 "Esmaru Menu",Optima,sans-serif;letter-spacing:.03em;color:#e9dcc0;opacity:.82;text-shadow:0 1px 3px rgba(0,0,0,.8)}
html body.shore16 #m94 .col{left:var(--x);right:auto;top:calc(35 * var(--v) + env(safe-area-inset-top));bottom:auto;transform:none;width:max-content;max-width:calc(100vw - var(--x) - env(safe-area-inset-right));max-height:none;overflow:visible;gap:0;padding:0;background:none;border:0;border-radius:0;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html body.shore16 #m94 .col .btn,html body.shore16 #m94 .links .btn{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;cursor:pointer;white-space:nowrap;color:#f4e8cf;text-shadow:0 1px 5px rgba(0,0,0,.75),0 0 2px rgba(0,0,0,.5);-webkit-tap-highlight-color:transparent;transition:color .25s,opacity .25s;animation:s16in 1.4s .45s ease both}
html body.shore16 #m94 .col .btn[style*="none"],html body.shore16 #m94 .links .btn[style*="none"]{display:none!important}
html body.shore16 #m94 .col .btn svg,html body.shore16 #m94 .desc,html body.shore16 #m94 .sand1187>small{display:none}
html body.shore16 #m94 .col>.btn{font:500 max(18px,calc(4.5 * var(--v)))/1.12 "Esmaru Menu",Optima,sans-serif;letter-spacing:.022em;min-height:calc(9.6 * var(--v));padding:calc(1.3 * var(--v)) calc(3 * var(--v)) calc(1.3 * var(--v)) 0}
html body.shore16 #m94 .col>.btn small{display:block;font:italic 400 max(11px,calc(2.6 * var(--v)))/1.15 "Esmaru Menu",Optima,sans-serif;letter-spacing:.03em;margin:calc(.5 * var(--v)) 0 0 .15em;color:#e8dabb}
html body.shore16 #m94 .col>.cont1187,html body.shore16 #m94 .col>[data-a=continue]{order:-2}
html body.shore16 #m94 .col>#newCampaign70{order:-1}html body.shore16 #m94 .col>[data-a=settings]{order:1}html body.shore16 #m94 .col>.sand1187{order:2}html body.shore16 #m94 .col>.links{order:3}html body.shore16 #m94 .col>#bug1126c{order:-3;max-width:calc(44 * var(--v))}
html body.shore16 #m94 .col .sand1187{display:block;margin:calc(1.4 * var(--v)) 0 0}html body.shore16 #m94 .links{display:block;margin:0;padding:0}
html body.shore16 #m94 .col .btn.sm1187,html body.shore16 #m94 .links .btn{font:400 max(13px,calc(3.05 * var(--v)))/1 "Esmaru Menu",Optima,sans-serif;letter-spacing:.03em;min-height:max(29px,calc(5.6 * var(--v)));padding:calc(1.2 * var(--v)) calc(3 * var(--v)) calc(1.2 * var(--v)) calc(.7 * var(--v));border:0;color:#eadfc6;font-size:max(13px,calc(3.05 * var(--v)))}
html body.shore16 #m94 .btn::before{content:"";position:absolute;left:calc(-3.3 * var(--v));top:50%;width:calc(1.35 * var(--v));height:calc(1.35 * var(--v));margin-top:calc(-.68 * var(--v));border-radius:50%;background:#f8eed6;box-shadow:0 0 6px rgba(0,0,0,.6);opacity:0;transform:scale(.3);transition:opacity .25s,transform .35s cubic-bezier(.2,1.4,.4,1)}
html body.shore16 #m94 .col>.btn:has(small)::before{top:calc(1.3 * var(--v) + .56 * max(18px,calc(4.5 * var(--v))));top:max(calc(1.3 * var(--v) + 10px),calc(3.85 * var(--v)))}
html body.shore16 #m94 .btn.padfocus::before,html body.shore16 #m94 .btn:focus-visible::before,html body.shore16 #m94 .col:not(:has(.padfocus)):not(:has(:focus-visible)):not(:has(.btn:hover)) .cont1187::before,html body.shore16 #m94 .col:not(:has(.padfocus)):not(:has(:focus-visible)):not(:has(.btn:hover)) .first16::before{opacity:1;transform:none}
@media(hover:hover){html body.shore16 #m94 .btn:hover::before{opacity:1;transform:none}html body.shore16 #m94 .btn:hover{color:#fffaf0}}
html body.shore16 #m94 .btn.padfocus,html body.shore16 #m94 .btn:focus-visible{color:#fffaf0;transform:none;border-color:transparent;box-shadow:none;outline:0}
html body.shore16 #m94 .btn:active{opacity:.7;transform:none}
html body.shore16 #padCheck{display:none!important}
@keyframes s16in{from{opacity:0}to{opacity:1}}
@media(orientation:portrait){html body.shore16 #m94{--v:min(1.15vw,.62vh);--x:13vw}html body.shore16.menu94 #screen{background:none}html body.shore16 #m94 .ttl{top:calc(6vh + env(safe-area-inset-top))}html body.shore16 #m94 .ttl .esmaruName{font-size:15vw}html body.shore16 #m94 .ttl .esmaruSubtitle{font-size:4.4vw}html body.shore16 #m94 .col{top:auto;bottom:calc(6.5vh + env(safe-area-inset-bottom))}html body.shore16 #m94 .ttl .ver{bottom:calc(2.4vh + env(safe-area-inset-bottom))}}`; document.head.appendChild(st); }
  T.show = show; T.down = down; T.still = still;
  try { if (inMenu && !running && scr && !scr.classList.contains('hidden') && scr.querySelector('.panel')) titleScreen(); } catch (e) { T.err = String(e && e.message || e); }
  return T;
})();
/* ===================== [TITLE SHORE 16] END ===================== */

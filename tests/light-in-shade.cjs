// A controlled WebGL strip, complementary to the Xbox shots in true-light.cjs.
// Run with CHROME=/usr/bin/chromium node tests/light-in-shade.cjs.
// Hold the skin, view and terrain reflectance still while varying only the light.
// The samples are square roots of linear light, before the shared camera grade.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const read = name => fs.readFileSync(path.join(__dirname, '../source/main', name), 'utf8');
const world = read('031-narrative-v116.js');
const header = world.slice(world.indexOf('function l116Header('), world.indexOf('function l116Patch('));
const skin = read('055zzz7a-lead-skin.js');

// A long frame and unrelated edits must not keep cancelling the sky rows and
// directional sweep. The island below changes once more while both are in flight.
function checkSlowFrames() {
  const source = read('055zzzzzy-true-light.js');
  const module = source.slice(source.indexOf('const TLIGHT16 ='), source.indexOf('/* the lights are known'));
  const width = 96, depth = 100, ground = new Uint8Array(width * depth).fill(12);
  let now = 1000;
  const noop = () => {};
  const env = {
    SX: width, SZ: depth, SY: 80, SEA: 2, worldVer: 1, terrainHeights: ground,
    camEx: 12, camEy: 14, camEz: 12, topOpq: ground, treeCanopies: [], lots: [], WX: {},
    HH: { light16: { homes: () => [], open: () => 255 } }, L116: { np: 0, NL: 4 },
    performance: { now: () => now },
    gl: { activeTexture: noop, pixelStorei: noop, createTexture: () => ({}), bindTexture: noop,
      texImage2D: noop, texParameteri: noop, texSubImage2D: noop }
  };
  const api = vm.runInNewContext(module + '\nTLIGHT16', env);
  const day = { D: [1, .4, 0], s: .4 };
  api.frame(day);
  const last = ground.length - 1;
  for (let i = 0; i < 10; i++) {
    if (i === 0) ground[last] = 20;
    if (i === 1) ground[last] = 32;
    now += 7000;
    env.worldVer++;
    api.frame(day);
    if (i === 4) assert.equal(api.M.FAR[last * 4 + 3], Math.round(255 * 21 / 80));
  }
  assert.equal(api.M.FAR[last * 4 + 3], Math.round(255 * 33 / 80));
  assert(api.M.sweeps >= 3, 'finish the current sweep and apply later edits');
}

checkSlowFrames();

async function check(browser, lamps) {
  const glsl = vm.runInNewContext(header + skin + '\nl116Header() + LEADSKIN16.glsl',
    { gl: { getExtension: () => null }, L116: { NL: lamps } });
  const page = await browser.newPage();
  const samples = await page.evaluate(source => {
    const c = document.createElement('canvas');
    c.width = 5; c.height = 1;
    const gl = c.getContext('webgl'), program = gl.createProgram();
    function add(type, text) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    add(gl.VERTEX_SHADER, `attribute vec2 pos; varying highp vec3 vL116W;
      void main(){vL116W=vec3(0.);gl_Position=vec4(pos,0.,1.);}`);
    add(gl.FRAGMENT_SHADER, `precision highp float;
      uniform float direct;
      const vec2 uLk=vec2(0.);
      ${source}
      void main(){
        L116S=direct; L116B=vec3(0.);
        float i=floor(gl_FragCoord.x), y=i<1.?.75:i<2.?-.75:0.;
        vec3 n=vec3(0.,y,sqrt(1.-y*y));
        lsLight(0.); lsNew=1.;
        vec3 l=lsSkin(vec3(.31,.14,.07),n,n,n,.6,i==3.?.35:1.,0.,0.,1.);
        // Adjacent upward-facing grey ground in shadow, lit by the same sky opening.
        vec3 ground=uL116F*uLevel*l116open(vL116W);
        if(i==4.)l=.09*ground*ground;
        gl_FragColor=vec4(sqrt(max(l,vec3(0.))),1.);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'pos');
    gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    function draw(open, direct, night, flame, blocker, wall) {
      // The first texel holds sky visibility. The second holds the nearest fire blocker.
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 2, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
        new Uint8Array([0,0,Math.round(open*255),0, 8,255,0,blocker ? 255 : 0]));
      const values = {
        direct, uL116On: 1, uKeyStrength: 1, uSky: [1,1,1], uLevel: night ? .32 : 1,
        uAmbient: night ? .22 : .4, uL116D: [0,.6,.8], uL116C: night ? [.3,.35,.45] : [1,.94,.84],
        uL116G: night ? [.21,.21,.24] : [.64,.57,.42], uL116F: night ? [.45,.51,.66] : [.5,.58,.76],
        uL116XS: [.5,1,80,1], uL116PS: [0,.75,.5,0],
        'uL116PH[0]': [0,1,wall ? .75 : 0,0],
        'uL116PL[0]': [0,-.6,1,flame ? 8 : 0], 'uL116PC[0]': [.55,.27,.1,1]
      };
      for (const [name, value] of Object.entries(values)) {
        const loc = gl.getUniformLocation(program, name);
        if (Array.isArray(value)) gl['uniform'+value.length+'fv'](loc, value);
        else gl.uniform1f(loc, value);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const pixels = new Uint8Array(20);
      gl.readPixels(0, 0, 5, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      if (gl.getError()) throw Error('WebGL error reading lighting strip');
      return Array.from({length:5}, (_,i) => Array.from(pixels.slice(4*i, 4*i+3)));
    }
    return {
      sun: draw(1,1), shade: draw(.65,0), deep: draw(.35,0), moon: draw(.8,0,true),
      fire: draw(.8,0,true,true), blocked: draw(.8,0,true,true,true), wall: draw(.8,0,true,true,false,true)
    };
  }, glsl);
  await page.close();
  console.log(lamps, JSON.stringify(samples));
  const light = ([r,g,b]) => .3*r*r + .59*g*g + .11*b*b;
  for (const name of ['shade','deep','moon']) {
    const [top, bottom, cheek, fold, ground] = samples[name].map(light);
    assert(top > bottom * 1.5, name + ' shows form');
    assert(cheek > fold && ground > 0 && cheek > ground * .5 && cheek < ground * 2, name + ' follows shaded ground');
  }
  assert(light(samples.sun[2]) > light(samples.shade[2])*2);
  assert(samples.shade[2][0]/samples.shade[2][2] < samples.sun[2][0]/samples.sun[2][2]);
  assert(samples.fire[2][0] > samples.moon[2][0]*2);
  assert.deepEqual(samples.wall, samples.moon, 'a hearth behind a wall cannot light skin outside');
  assert.deepEqual(samples.blocked, samples.moon, 'an opaque blocker cuts the fire only');
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME,
    args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
  try { for (const lamps of [4,8]) await check(browser, lamps); }
  finally { await browser.close(); }
  console.log('PASS shade, moon and fire');
})().catch(e => { console.error(e); process.exitCode = 1; });

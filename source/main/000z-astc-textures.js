/* GPU-compressed character maps (Jessie, 15 Dec 2026: "make the game run smoothly, using the research about compressed games").
   tools/astc/build_astc.py writes NAME.astc (the 1024 level and below) and NAME.2k.astc (larger levels) beside every
   character map, plus characters/astc.json. Where the graphics card reads ASTC (iPhone, iPad, most Android phones,
   Apple-silicon Macs) the blocks go straight to it: nothing is decoded or resized on the main thread, a phone downloads
   about a fifth as much, and each map holds about a ninth of the graphics memory. Everywhere else, and on any failure,
   the loaders fall back to the PNG/JPG exactly as before. Settings: S.astc1500 === false turns it off. Debug: window.ASTC1500 */
const ASTC1500 = (() => {
  const api = { ext: null, used: 0, fallback: 0, bytes: 0, err: null, list: null };
  try { api.ext = gl.getExtension('WEBGL_compressed_texture_astc'); } catch (_) {}
  const FMT = { '4x4': 0x93B0, '5x5': 0x93B2, '6x6': 0x93B4, '8x8': 0x93B7 };
  /* a phone draws at most 1024 pixels (texFit1411 on iOS); small-memory devices are treated the same */
  const capped = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };
  let manifest = null;
  const list = () => manifest || (manifest = fetch('characters/astc.json').then(r => r.ok ? r.json() : null).then(j => (api.list = j && j.maps) || {}).catch(() => ({})));
  function parse(buf) {
    const v = new DataView(buf); if (v.getUint32(0, true) !== 0x31414848) throw Error('not an HHA1 file');
    const n = v.getUint32(4, true), bw = v.getUint32(8, true), bh = v.getUint32(12, true), L = []; let o = 16;
    for (let i = 0; i < n; i++) { const w = v.getUint32(o, true), h = v.getUint32(o + 4, true), len = v.getUint32(o + 8, true); o += 12; L.push({ w, h, data: new Uint8Array(buf, o, len) }); o += len; }
    return { fmt: FMT[bw + 'x' + bh], L };
  }
  const get = async url => { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); return parse(await r.arrayBuffer()); };
  /* base: the map's path without its extension, e.g. 'characters/don-alvaro/albedo'. Resolves a texture, or null to fall back. */
  api.load = async function (base) {
    if (!api.ext || (typeof S !== 'undefined' && S.astc1500 === false)) return null;
    try {
      const has = (await list())[base]; if (!has) return null;
      const small = await get(base + '.astc'); if (!small.fmt) return null;
      let levels = small.L;
      if (has === 2 && !capped()) { try { const big = await get(base + '.2k.astc'); if (big.fmt === small.fmt) levels = big.L.concat(levels); } catch (_) {} }
      while (gl.getError() !== gl.NO_ERROR) {}
      const active = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0);
      const prior = gl.getParameter(gl.TEXTURE_BINDING_2D), tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      let bytes = 0; levels.forEach((l, i) => { gl.compressedTexImage2D(gl.TEXTURE_2D, i, small.fmt, l.w, l.h, 0, l.data); bytes += l.data.length; });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindTexture(gl.TEXTURE_2D, prior); gl.activeTexture(active);
      const e = gl.getError(); if (e !== gl.NO_ERROR) { gl.deleteTexture(tx); throw Error('upload error ' + e); }
      api.used++; api.bytes += bytes; return tx;
    } catch (e) { api.err = String(e && e.message || e); api.fallback++; return null; }
  };
  /* 28 Dec 2026: pressed pictures for people, their clothes and hands (work sheet 58, docs/PERFORMANCE.md; made by tools/astc/press.py).
     Jessie: "make sure that the performance on iPhone 13 and 14 and Chromebook ... is like really good". At the birthday supper the people's pictures took about 130 MB of the chip's
     memory, and each one stopped the game while it was unpacked. api.image(address of a JPG) gives the pressed twin where this chip reads it and the JPG as an ordinary image everywhere
     else, or when anything goes wrong. A loader hands either to texImage2D as before: the two wrappers below put the blocks in place, every size of it, and leave out the halving that would follow. */
  let twins = null, just = null; const pressedList = () => twins || (twins = fetch('characters/pressed.json').then(r => r.ok ? r.json() : null).then(j => j && j.pictures || {}).catch(() => ({}))), able = () => api.ext && typeof DecompressionStream === 'function' && !(typeof S !== 'undefined' && S.astc1500 === false) && !/[?&]pressed=0/.test(location.search);
  api.pressed = 0; api.pressedBytes = 0; if (able()) pressedList();
  const plain = url => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(Error(url)); im.src = url; });
  api.image = async function (url) {
    if (able()) try {
      const name = url.split('?')[0].replace(/^(\.\/)?characters\//, '').replace(/\.jpg$/, ''), q = (await pressedList())[name]; if (!q) return plain(url);
      const r = await fetch('characters/' + name + '.astz?v=' + q[0]); if (!r.ok) throw Error(name + ' ' + r.status);
      const p = parse(await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); if (!p.fmt || !p.L.length) throw Error(name + ' blocks');
      return { pressed16: true, width: p.L[0].w, height: p.L[0].h, fmt: p.fmt, L: p.L, src: url };
    } catch (e) { api.err = 'pressed: ' + String(e && e.message || e); api.fallback++; }
    return plain(url);
  };
  if (api.ext) {
    const tex0 = gl.texImage2D.bind(gl), mip0 = gl.generateMipmap.bind(gl);
    gl.texImage2D = function (target, level, a, b, c, im) {
      if (arguments.length !== 6 || !im || !im.pressed16) return tex0.apply(null, arguments);
      for (let i = 0; i < im.L.length; i++) { const l = im.L[i]; gl.compressedTexImage2D(target, i, im.fmt, l.w, l.h, 0, l.data); api.pressedBytes += l.data.length; } just = gl.getParameter(gl.TEXTURE_BINDING_2D); api.pressed++;
    };
    gl.generateMipmap = function (target) { if (just && gl.getParameter(gl.TEXTURE_BINDING_2D) === just) { just = null; return; } mip0(target); };
  }
  window.ASTC1500 = api; return api;
})();

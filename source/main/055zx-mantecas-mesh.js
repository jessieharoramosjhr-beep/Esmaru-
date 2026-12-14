/* Mantecas's supplied model (Meshy, "fluffy cream cat"), rigged to the same 37-joint cat skeleton as Cheto's (055zv), so the
   captured cat poses, his low hooked plume and the gait of 055za move it. tools/mantecas/prepare_model.py faces the model forward
   and turns its head back to straight ahead; tools/cheto/export_model.py --pet mantecas fits the rig and writes characters/mantecas/.
   Only Mantecas (the cream stray) wears it; until it has loaded, or if it fails, he keeps the one-piece body of 055zb. */
const MANTECAS_MESH=(()=>{
 const asset={name:'Mantecas',ready:false,error:null,draws:0};
 CHETO_MESH.lazy(asset,'characters/mantecas/');
 const draw=catBody130;catBody130=function(e,B,Q){if(e.kind!=='cream'||e.K?.name!=='Mantecas')return draw.apply(this,arguments);if(!asset.ready){asset.load();return draw.apply(this,arguments);}try{return CHETO_MESH.render(e,B,Q,asset);}catch(error){asset.error=String(error.stack||error);return draw.apply(this,arguments);}};
 window.MANTECAS_MESH=asset;return asset;
})();

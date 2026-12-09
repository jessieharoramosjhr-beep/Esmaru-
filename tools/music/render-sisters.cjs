/* Rebuild the seven original Two Voices performances. Requires Chromium,
   Playwright, ffmpeg and ffprobe. No external samples or services.
   node tools/music/render-sisters.cjs [lossless-output-directory] */
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const {spawnSync}=require('child_process'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'game/audio/music/sisters');
const work=path.resolve(process.argv[2]||'/workspace/scratch/esmaru-sisters-masters');fs.mkdirSync(work,{recursive:true});
function run(bin,args){const p=spawnSync(bin,args,{encoding:'utf8',maxBuffer:5e6});if(p.status!==0)throw Error(p.stderr);return p.stdout||p.stderr;}
async function main(){
 const server=http.createServer((req,res)=>{
  if(req.method==='POST'&&/^\/render\/sisters[A-Za-z]+$/.test(req.url)){
   const file=path.join(work,req.url.split('/').pop()+'.wav'),stream=fs.createWriteStream(file);req.pipe(stream);stream.on('finish',()=>res.end('ok'));return;
  }
  res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Two Voices render</title>');
 }).listen(0,'127.0.0.1');await new Promise(r=>server.on('listening',r));
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port);
  for(const f of ['score','cultures','shared','production','instruments','clarity','soft-instruments','hand-drums','roots','ground','foundations','creator','raw-instruments'])await page.addScriptTag({path:path.join(root,'game/soundtrack/hearth-'+f+'.js')});
  for(const f of ['sisters-voices','sisters'])await page.addScriptTag({path:path.join(root,'source/soundtrack/hearth-'+f+'.js')});
  const ids=await page.evaluate(()=>Object.keys(HearthSistersMusic.titles)),tracks={};
  for(const id of ids){
   console.log('Rendering '+id+'…');
   const report=await page.evaluate(async id=>{
    let seed=20261210;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296;};
    const M=HearthSistersMusic,rate=44100,times=[.06];for(let i=0;i<M.bars;i++)times.push(times[i]+3*M.beatSeconds(id,i));
    const ctx=new OfflineAudioContext(2,Math.ceil((times.at(-1)+2.4)*rate),rate),dry=ctx.createGain(),send=ctx.createGain(),room=ctx.createConvolver(),wet=ctx.createGain(),mix=ctx.createGain();
    const held=id==='sistersWithheld',hearth=id==='sistersHearth';
    dry.gain.value=1;send.gain.value=held?.1:hearth?.13:.2;wet.gain.value=.36;dry.connect(mix);dry.connect(send);send.connect(room);room.connect(wet);wet.connect(mix);mix.connect(ctx.destination);
    // Close chamber, early reflections first; a short dark diffuse tail.
    const impulse=ctx.createBuffer(2,Math.floor(rate*(held?.65:hearth?.9:1.45)),rate);
    for(let ch=0;ch<2;ch++){const d=impulse.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-7*i/d.length)*.18;for(const [seconds,gain]of [[.024,.3],[.041,.21],[.067,.13]])d[Math.floor((seconds+ch*.003)*rate)]+=gain;}
    room.buffer=impulse;
    for(let bar=0;bar<M.bars;bar++)for(const e of HearthScore.compose(id,bar,.55))HearthInstruments.voice(ctx,{...e,secondsPerBeat:M.beatSeconds(id,bar)},times[bar],dry);
    const buffer=await ctx.startRendering(),n=buffer.length,channels=[buffer.getChannelData(0),buffer.getChannelData(1)];let peak=0,sum=0,delta=0,tail=0;
    const bytes=new ArrayBuffer(44+n*4),v=new DataView(bytes);const str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};str(0,'RIFF');v.setUint32(4,36+n*4,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,n*4,true);
    for(let i=0;i<n;i++)for(let ch=0;ch<2;ch++){const x=channels[ch][i];if(!Number.isFinite(x))throw Error('Nonfinite sample');peak=Math.max(peak,Math.abs(x));sum+=x*x;if(i)delta=Math.max(delta,Math.abs(x-channels[ch][i-1]));if(i>n-rate*.1)tail=Math.max(tail,Math.abs(x));v.setInt16(44+(i*2+ch)*2,Math.round(Math.max(-1,Math.min(1,x))*32767),true);}
    if(peak>=.98||peak<.001||tail>.001)throw Error('Render bounds '+JSON.stringify({id,peak,tail}));
    await fetch('/render/'+id,{method:'POST',body:bytes});
    return {id,title:M.titles[id],seconds:buffer.duration,revision:M.revision,bars:M.bars,tempo:M.tempos[id],sections:M.forms[id],peak,rms:Math.sqrt(sum/(n*2)),maxDelta:delta,tailPeak:tail};
   },id);
   const wav=path.join(work,id+'.wav'),file=path.join(out,id+'.m4a'),target=/Withheld|Hearth/.test(id)?-22:-20;
   const base='highpass=f=48,lowpass=f=8000';
   const scan=spawnSync('ffmpeg',['-hide_banner','-i',wav,'-af',base+',loudnorm=I='+target+':TP=-2:LRA=20:print_format=json','-f','null','-'],{encoding:'utf8'});
   if(scan.status!==0)throw Error(scan.stderr);const measured=JSON.parse(scan.stderr.slice(scan.stderr.lastIndexOf('{'),scan.stderr.lastIndexOf('}')+1));
   const norm='loudnorm=I='+target+':TP=-2:LRA=20:measured_I='+measured.input_i+':measured_TP='+measured.input_tp+':measured_LRA='+measured.input_lra+':measured_thresh='+measured.input_thresh+':offset='+measured.target_offset+':linear=true';
   run('ffmpeg',['-y','-hide_banner','-loglevel','error','-i',wav,'-af',base+','+norm,'-c:a','aac','-b:a','128k','-ar','32000','-movflags','+faststart','-metadata','title='+report.title,'-metadata','album=Esmaru · Two Voices','-metadata','comment=Original fictional score; modeled instruments; '+report.revision,file]);
   const final=spawnSync('ffmpeg',['-hide_banner','-i',file,'-af','loudnorm=I='+target+':TP=-2:LRA=20:print_format=json','-f','null','-'],{encoding:'utf8'});if(final.status!==0)throw Error(final.stderr);
   const stats=JSON.parse(final.stderr.slice(final.stderr.lastIndexOf('{'),final.stderr.lastIndexOf('}')+1)),probe=JSON.parse(run('ffprobe',['-v','quiet','-show_streams','-show_format','-of','json',file]));
   if(+stats.input_tp> -1||Math.abs(+stats.input_i-target)>1)throw Error('Master level '+JSON.stringify(stats));
   tracks[id]={...report,seconds:+probe.format.duration,file:'audio/music/sisters/'+id+'.m4a',bytes:fs.statSync(file).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),encoding:{codec:'AAC-LC',sampleRate:32000,channels:2,bitRate:128000},master:{integratedLUFS:+stats.input_i,truePeakDBTP:+stats.input_tp,loudnessRangeLU:+stats.input_lra}};
   console.log(id,tracks[id].seconds+'s',stats.input_i+' LUFS',stats.input_tp+' dBTP');
  }
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({title:'Two Voices',revision:'1.12.10',method:'Original score, modeled instruments, phrase rubato, chamber reflections, two-pass loudness mastering',tracks},null,2)+'\n');
  fs.writeFileSync(path.join(root,'source/soundtrack/hearth-sisters-performances.js'),'/* Generated by tools/music/render-sisters.cjs. Original modeled performances. */\n(function(root){\n "use strict";\n const tracks='+JSON.stringify(tracks)+';\n root.HearthSistersPerformances={revision:"1.12.10",tracks};\n const m=root.EsmaruRecordedManifest;if(!m)return;\n for(const [scene,track]of Object.entries(tracks)){const id="two-voices-"+scene;m.tracks[id]={...track,id,culture:"keilan",group:"sisters"};m.scenes[scene]=id;}\n})(globalThis);\n');
 }finally{await browser.close();server.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});

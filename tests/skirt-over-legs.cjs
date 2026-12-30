// A skirt goes over the thigh, not through it (055zzz7k, over(); docs/CLOTHING.md). Found on Halen Reed, 29 Dec 2026: when he ran or knelt his thigh came through the front of his tunic.
// In the lab, in every outfit whose json says `skirt`: standing, walking, running, kneeling. Each picture is drawn four times: as it is, and without the body; both again with the rule switched off.
// Skin that lies before cloth is what differs between a picture and the same one without the body: with the rule there has to be far less of it when somebody walks or runs, and no more when nobody moves.
// A bare knee rightly shows under a lifted hem and is counted too: a little of it in a run (so half is allowed there), most of it kneeling, which is only for the eye.
// So are hands that hang before a cloak: with halen-night they are nearly all that is left walking. Look at the pictures of a stride (EACH) before the limits are moved.
// Pictures in qa/skirt-over-legs (above: with the rule; below: without it): look at them. Run from the repository root: node tests/skirt-over-legs.cjs      (SET=halen-night takes one outfit; EACH=<folder> counts and draws every moment of the step by itself)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');const root=path.resolve(process.env.GAME||'game'),OUT='qa/skirt-over-legs';fs.mkdirSync(OUT,{recursive:true});
const T0=Date.now(),took=()=>((Date.now()-T0)/1000).toFixed(0)+' s',dir=path.join(root,'characters/wear'),all=JSON.parse(fs.readFileSync(path.join(dir,'sets.json'))),cast={};(function w(o){if(o&&typeof o==='object'){if(o.id&&(o.dna||o.hair))cast[o.id]=o;Object.values(o).forEach(w)}})(JSON.parse(fs.readFileSync(path.join(root,'story/cast.json'))));
const SETS=Object.keys(all).filter(n=>(!process.env.SET||process.env.SET===n)&&fs.existsSync(path.join(dir,n+'.json'))&&JSON.parse(fs.readFileSync(path.join(dir,n+'.json'))).skirt),STATES=['idle-neutral','walk','run','kneel'],AT={walk:[0,1.6,3.1,4.7],run:[0,1.6,3.1,4.7]};      // AT: moments of the step (a stride is 2 pi); the clock stands where we put it, or the count would be another one every time
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(f)]||'application/octet-stream'});r.end(d)})});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||400000));
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});let failed=false;
  try{
    assert.ok(SETS.length,'there are outfits with a skirt');console.log('outfits with a skirt:',SETS.join(', '));
    const ctx=await browser.newContext({viewport:{width:520,height:760},serviceWorkers:'block'});await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:2}))});
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});const ev=s=>page.evaluate(s=>__fix111.ev(s),s),ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what,'('+took()+')')};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?charlab&lisuna');await page.waitForFunction(()=>window.LISUNA_BODY&&(LISUNA_BODY.lab||LISUNA_BODY.error),null,{timeout:120000});await page.evaluate(()=>cancelAnimationFrame(CHARLAB.raf));
    // plain ground behind him, so that he and his clothes are all there is to count
    await ev(`(()=>{CHARLAB.alvaroReference=true;cbStudioProg=()=>{throw 0};const cc=gl.clearColor.bind(gl);gl.clearColor=(r,g,b,a)=>cc(.1,.2,.9,a);return 1})()`);
    for(const set of SETS){
      const slug=all[set].on[0],id='orig.'+slug,c=cast[id]||{};
      await page.evaluate(([w,js])=>{window.__who=w;return __fix111.ev(js)},[[id,c.dna,c.age||27,c.name||slug,set],`(()=>{const [id,dna,age,name,set]=window.__who,p=CHARLAB.people[0],d=castDNA112(id,'m');for(const k of ['skinRGB','hair','height','legs','fat','fit','frame'])if(dna&&dna[k]!==undefined)d[k]=dna[k];d.castId=id;d._v=(d._v||1)+1;d.uid=91500;d.charlabOriginal=true;d.hhOriginalWear=true;d.hhOriginalRole='walker';d.hhOriginalAge=age;d.out=originalWearPlainOutfits();d.wear16=set;p.dn=d;p.age=age;p.e.v.dna=d;p.e.v.name=name;p.e.v.age=age;p.e.v.native63=true;return 1})()`]);
      await ev(`Promise.all([(PEOPLE16.get('${slug}')||{}).wait,(STRAND16.set('${slug}')||{}).wait]).then(()=>1)`);let on=false;for(let k=0;k<80&&!on;k++){on=await ev(`WEAR16.take('${set}','${slug}',1);(()=>{window.__e=[...WEAR16.sets.values()].find(e=>e.key.startsWith('${set}')&&e.state===1);return !!window.__e})()`);await page.waitForTimeout(150)}assert.ok(on,set+' loads: '+await ev('String(WEAR16.err)'));
      const r=await page.evaluate(async([set,STATES,AT,EACH])=>{
        const e=window.__e,wait=ms=>new Promise(q=>setTimeout(q,ms)),shots=[],each=[],count={};
        const px=async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);return [g.getImageData(0,0,i.width,i.height),i]};
        const take=async()=>{for(let i=0;i<2;i++){__fix111.ev('typeof GARB16!=="undefined"&&GARB16.finish();0');CHARLAB.capture();await wait(5)}return px(CHARLAB.capture())};
        const now=performance.now.bind(performance);let t=1e7;performance.now=()=>t;
        for(const st of STATES)for(const yaw of [-.35,.45])for(const at of AT[st]||[0]){
          t=Math.ceil(t/1e5)*1e5+1e5;CHARLAB.set({state:st,view:'full',subject:0,hud:false,freeze:true});CHARLAB.people[0].yaw=yaw;CHARLAB.people[0].anim=at;for(let i=0;i<8;i++){t+=33;CHARLAB.capture();await wait(10)}
          const K=e.skin,n=K.n,far=K.far,head=K.head,fh=K.farHead,one=[];
          for(const rule of [1,0]){e.J.skirt=rule;K.n=n;K.far=far;K.head=head;K.farHead=fh;K.of=null;const a=await take();K.n=K.far=K.head=K.farHead=0;K.of=null;const b=await take();
            // between the belt and the hem: from a little under the middle of him down to the knee
            const W=a[0].width,H=a[0].height,A=a[0].data,B=b[0].data,blue=(D,i)=>D[i+2]>D[i]+40;let top=H,low=0;for(let i=0;i<A.length;i+=4)if(!blue(A,i)){const y=(i/4/W)|0;if(y<top)top=y;if(y>low)low=y}
            let skin=0,cloth=0;for(let y=Math.round(top+(low-top)*.48);y<top+(low-top)*.74;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(blue(B,i))continue;cloth++;if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>24)skin++}
            one.push([skin,cloth]);each.push([st,at,yaw,rule,skin]);if(EACH?rule&&AT[st]:at===(AT[st]||[0])[st==='walk'?1:0])shots.push([a[1],st,yaw,rule])}
          e.J.skirt=1;K.n=n;K.far=far;K.head=head;K.farHead=fh;K.of=null;const c=count[st]=count[st]||[0,0,0,0];c[0]+=one[0][0];c[1]+=one[0][1];c[2]+=one[1][0];c[3]+=one[1][1]}
        performance.now=now;const w=shots[0][0].width,h=shots[0][0].height,N=EACH?8:Math.ceil(shots.length/2),c=document.createElement('canvas');c.width=w*N*.6;c.height=h*1.2;const g=c.getContext('2d');shots.forEach(([im,,,rule],i)=>g.drawImage(im,(EACH?i%8:i>>1)*w*.6,(EACH?i>>3:1-rule)*h*.6,w*.6,h*.6));return {count,each,url:c.toDataURL('image/jpeg',.88)}},[set,STATES,AT,!!process.env.EACH]);
      fs.writeFileSync(path.join(process.env.EACH||OUT,set+'.jpg'),Buffer.from(r.url.split(',')[1],'base64'));const q=r.count;if(process.env.EACH)console.log(r.each.filter(x=>x[3]).map(x=>x.slice(0,3).join(' ')+': '+x[4]).join(' | '));console.log(set,STATES.map(s=>s+': '+q[s][0]+' of '+q[s][1]+' with, '+q[s][2]+' of '+q[s][3]+' without').join('; '));
      /* what is left is a knee or a hand before the cloth hanging BEHIND him (looked at in all sixteen moments, EACH=<folder>): it grows with a wide cloak, so it is held against the cloth, and against no rule at all only by half */ok(q.walk[0]<Math.min(q.walk[2]*.5,q.walk[1]*.035)&&q.run[0]<Math.min(q.run[2]*.5,q.run[1]*.085)/* 6 in a hundred before the open run of 1.14.59: now the knee comes up to the hip and stands bare before the lifted hem. Looked at again in all sixteen moments, 29 Dec 2026: no thigh through the cloth */,set+': walking and running, next to no leg comes through the skirt, and without the rule it does');ok(q['idle-neutral'][0]<=q['idle-neutral'][2]+q['idle-neutral'][1]*.02,set+': standing, nothing changes for the worse');      // two in a hundred: his hands hang before the skirt and are never quite still
    }
    const err=await ev(`JSON.stringify([PEOPLE16.err,STRAND16.err,LEADSKIN16.err,WEAR16.err].filter(Boolean))`);ok(err==='[]'&&!errors.length,'no errors '+err);console.log('ALL PASS',took());
  }catch(e){failed=true;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0);
})();

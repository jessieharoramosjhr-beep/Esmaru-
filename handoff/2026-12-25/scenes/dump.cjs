const fs=require('fs'),vm=require('vm');const R=process.argv[2]+'/source/main/';const all=fs.readdirSync(R).filter(f=>/^(000|00[1-9]|01[0-3])/.test(f)).map(f=>fs.readFileSync(R+f,'utf8')).join('\n');
const grab=n=>{const m=new RegExp('(?:function '+n+'\\s*\\([^)]*\\)\\s*\\{[^\\n]*|const '+n+'\\s*=[^\\n]*)').exec(all);if(!m)throw Error('no '+n);return m[0]};
const full=n=>{const i=all.search(new RegExp('function '+n+'\\s*\\('));if(i<0)return grab(n);let d=0,j=i;for(;;j++){if(all[j]=='{')d++;if(all[j]=='}'&&--d===0)break}return all.slice(i,j+1)};
const src=`const hash81=(a,b,c)=>{let h=Math.imul(a*73856093^b*19349663^c*83492791,2654435761)>>>0;return(h%10000)/10000;};
const scl82=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];const cross82=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];`;
const homes=fs.readFileSync(R+'055zzzzz7-homes.js','utf8');const a=homes.indexOf('const V3'),b=homes.indexOf('/* mostly dark basalt');
const c={HH:{},C117_BUILD:{},window:{},Math,Float32Array,console,performance};vm.createContext(c);
vm.runInContext(src+`;function clamp(v,a,b){return Math.max(a,Math.min(b,v))}HH.homes16=(()=>{${homes.slice(a,b)};return {block}})();`+fs.readFileSync(R+'055zzzzzw-fold-stone.js','utf8')+`;HH.C=C117_BUILD;HH.F=FOLD16;`,c);
for(const k of ['stoneRing16','post16','bowl16','band16']){const d=[];const t=performance.now();c.HH.C[k](d);fs.writeFileSync(k+'.bin',Buffer.from(new Float32Array(d).buffer));let bad=0,y0=9,y1=-9,r0=9,r1=0;for(const v of d)if(!isFinite(v))bad++;for(let i=0;i<d.length;i+=9){y0=Math.min(y0,d[i+1]);y1=Math.max(y1,d[i+1]);const r=Math.hypot(d[i],d[i+2]);r0=Math.min(r0,r);r1=Math.max(r1,r)}console.log(k,'tris',d.length/27,'bad',bad,'y',y0.toFixed(3),y1.toFixed(3),'r',r0.toFixed(3),r1.toFixed(3),Math.round(performance.now()-t)+'ms')}

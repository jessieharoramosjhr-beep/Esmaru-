/* Clips of the Eagle Eye for Jessie to choose the speed of speech from (28 Dec 2026, docs/EAGLE-EYE-SENSES.md section 7): wind, insects, sea, a walker behind and one voice, all the game's own
   recordings. World at half speed. stretch() is plain enough to run in the game. Not game code. Use: node tools/audio/eagle-eye-clip.cjs <folder for the mp3s> */
const {execFileSync}=require('child_process'),fs=require('fs');const A=require('path').join(__dirname,'../../game/audio/'),SR=48000;process.chdir(process.argv[2]||'.');
const load=f=>{const b=execFileSync('ffmpeg',['-v','error','-i',A+f,'-ac','1','-ar',SR,'-f','f32le','-'],{maxBuffer:1e9});return new Float32Array(b.buffer,b.byteOffset,b.length>>2).slice()};
const rms=(d,a=0,b=d.length)=>{let e=0;for(let i=a;i<b;i++)e+=d[i]*d[i];return Math.sqrt(e/(b-a))};
/* longer by 1/f, same pitch: windows of 40 ms laid where they fit the last one best (WSOLA) */
function stretch(x,f){if(f===1)return x;const N=Math.round(SR*.04)&~1,H=N/2,S=Math.round(SR*.012),n=Math.floor(x.length/f),y=new Float32Array(n+N),w=new Float32Array(N);for(let i=0;i<N;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/N);let p=0;
 for(let o=0,k=0;o<n;o+=H,k++){let c=Math.round(o*f),best=c;if(k){const t=p+H;let bs=-1e9;for(let s=-S;s<=S;s+=3){const q=c+s;if(q<0||q+N>=x.length)continue;let a=0,e=1e-9;for(let i=0;i<N;i+=4){a+=(x[t+i]||0)*x[q+i];e+=x[q+i]*x[q+i]}const v=a/Math.sqrt(e);if(v>bs){bs=v;best=q}}}
  for(let i=0;i<N;i++)y[o+i]+=(x[best+i]||0)*w[i];p=best}return y.subarray(0,n)}
const tape=(x,r)=>{const n=Math.floor(x.length/r),y=new Float32Array(n);for(let i=0;i<n;i++){const p=i*r,j=p|0,u=p-j;y[i]=x[j]*(1-u)+(x[j+1]||0)*u}return y};
/* speech: how fast, how high (1 = as recorded) */
const speak=(x,speed,pitch)=>tape(stretch(x,speed/pitch),pitch);
function trim(x){let a=0,b=x.length-1;while(Math.abs(x[a])<.01)a++;while(Math.abs(x[b])<.01)b--;return x.slice(Math.max(0,a-480),b+2400)}
const norm=(x,db)=>{const g=Math.pow(10,db/20)/rms(x);return x.map(v=>v*g)};
const wind=norm(load('amb/wind-trees.mp3'),-31),ins=norm(load('amb/day-insects.mp3'),-35),sea=norm(load('amb/surf-shingle.mp3'),-38),stepF=load('sfx/step-gravel.mp3'),heart=norm(load('sfx/heart.mp3'),-29),voice=norm(trim(load('voice/ivo/ivo_watch_04.mp3')),-22),br=load('voice/lisuna/lisuna_crawl_breath_01.mp3');
/* the separate steps in the recording */
const steps=[];{const h=480;let last=-1e9;let mx=0;for(const v of stepF)mx=Math.max(mx,Math.abs(v));for(let i=0;i<stepF.length-h;i+=h){let m=0;for(let j=i;j<i+h;j++)m=Math.max(m,Math.abs(stepF[j]));if(m>mx*.3&&i-last>SR*.28){steps.push(Math.max(0,i-300));last=i}}}
console.log('steps at',steps.map(v=>(v/SR).toFixed(2)).join(' '),'voice',(voice.length/SR).toFixed(2));
/* one breath in out of the long recording: its loudest 1.1 s in the first half */
let bi=0,bb=0;for(let i=0;i<br.length-SR*1.1;i+=2400){const e=rms(br,i,i+SR*1.1);if(e>bb){bb=e;bi=i}}const breath=norm(br.slice(bi,bi+SR*1.1),-25);
const peak=(x,p)=>{let m=0;for(const v of x)m=Math.max(m,Math.abs(v));return x.map(v=>v*p/m)};
const ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
function make(name,speed,pitch){
 const v=speak(voice,speed,pitch),open=3.4,vs=open+1.6,close=vs+v.length/SR+.7,T=close+2.8,n=Math.ceil(T*SR),L=new Float32Array(n),R=new Float32Array(n);
 const eye=t=>ss(open,open+.55,t)*(1-ss(close,close+.45,t));
 let w=0,lp=[0,0,0,0,0,0];
 for(let i=0;i<n;i++){const t=i/SR,e=eye(t),r=1-.5*e;w+=r;const at=(d,o)=>{const p=(w+o)%(d.length-1),j=p|0,u=p-j;return d[j]*(1-u)+d[j+1]*u};
  let l=at(wind,0)+at(ins,9000)*.9+at(sea,30000),q=at(wind,60000)+at(ins,99000)*.9+at(sea,200000);
  const hz=16000*Math.pow(850/16000,e),a=1-Math.exp(-6.283*hz/SR);lp[0]+=a*(l-lp[0]);lp[1]+=a*(lp[0]-lp[1]);lp[2]+=a*(q-lp[2]);lp[3]+=a*(lp[2]-lp[3]);const g=1+.15*e;L[i]+=lp[1]*g;R[i]+=lp[3]*g}
 const put=(d,t,g,pan,rate=1)=>{const x=rate===1?d:tape(d,rate),o=Math.round(t*SR),a=(pan+1)*Math.PI/4,gl=Math.cos(a)*g*1.3,gr=Math.sin(a)*g*1.3,dl=pan>0?Math.round(pan*30):0,dr=pan<0?Math.round(-pan*30):0;for(let i=0;i<x.length;i++){const p=o+i;if(p+30>=n)break;L[p+dl]+=x[i]*gl;R[p+dr]+=x[i]*gr}};
 /* somebody walking behind on the right: a step every .56 s of the world's own time, stopping when the line says they stopped */
 let ws=.3,k=0,wt=0,t=0;while(t<T-.5){if(wt>=ws){const e=eye(t),s=steps[k%steps.length];if(t<vs+v.length/SR*.74||t>close+.3){const one=stepF.slice(s,s+SR*.3).map((x,i)=>x*(1-ss(.18,.3,i/SR)));put(peak(one,.055+.2*e),t,1,.62,1-.28*e)}ws+=.56;k++}t+=.005;wt+=.005*(1-.5*eye(t))}
 put(breath,open-.15,1,0);for(let h=open+.7;h<close-.2;h+=1.35)put(heart,h,1,0,.82);
 put(v,vs,1.05,-.5);
 let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const G=.8/pk,out=new Float32Array(n*2);for(let i=0;i<n;i++){out[i*2]=L[i]*G;out[i*2+1]=R[i]*G}
 fs.writeFileSync('t.raw',Buffer.from(out.buffer));execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',SR,'-ac','2','-i','t.raw','-b:a','192k',name+'.mp3']);
 console.log(name,T.toFixed(1)+'s','voice',(v.length/SR).toFixed(1)+'s from',vs.toFixed(1),'peak',pk.toFixed(2),'close',close.toFixed(1));
 return v}
make('1-voice-80-percent',.8,.95);make('2-voice-70-percent',.7,.92);make('3-voice-60-percent',.6,.9);make('4-voice-as-slow-as-the-world',.5,.5);
fs.unlinkSync('t.raw');

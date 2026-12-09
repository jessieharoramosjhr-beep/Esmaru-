/* Intimate modeled breath, wood and bowed voices for Two Voices only.
   Delayed vibrato, soft consonants and phrase envelopes, without vocal samples. */
(function(root){
  'use strict';
  const I=root.HearthInstruments;if(!I)return;
  const previous=I.voice,noise=new WeakMap();
  function air(ctx){
    if(noise.has(ctx))return noise.get(ctx);
    const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0);let seed=76543;
    for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)|0;d[i]=(seed>>>0)/2147483648-1;}
    noise.set(ctx,b);return b;
  }
  I.voice=function(ctx,e,time,dest,ended){
    if(!e.sistersVoice||!['breath','bow','bamboo'].includes(e.kind))return previous.apply(this,arguments);
    const t=Math.max(ctx.currentTime,time+e.beat*e.secondsPerBeat+(e.offset||0)),duration=e.length*e.secondsPerBeat;
    const wood=e.kind==='bamboo',bow=e.kind==='bow',attack=Math.min(duration*.23,wood?.007:bow?.18:.045),release=e.releaseSeconds||.15,end=t+duration+release;
    const g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain(),body=ctx.createBiquadFilter(),sources=[],nodes=[body];
    if(p.pan)p.pan.value=e.pan||0;body.type='lowpass';body.frequency.value=bow?3300:wood?3600:2700;body.Q.value=.45;body.connect(g);g.connect(p);p.connect(dest);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.volume,t+attack);
    g.gain.linearRampToValueAtTime(e.volume*(wood?.38:.8),t+Math.max(attack,duration*.45));
    g.gain.linearRampToValueAtTime(e.volume*(wood?.13:.64),t+duration);g.gain.linearRampToValueAtTime(0,end);
    const f=440*Math.pow(2,(e.midi-69)/12),expression=e.expression??.7;
    function osc(ratio,level){
      const o=ctx.createOscillator(),a=ctx.createGain();o.type='sine';o.frequency.value=f*ratio;
      a.gain.setValueAtTime(level,t);if(wood&&ratio>1)a.gain.exponentialRampToValueAtTime(.0001,t+Math.min(duration,.14+.28/ratio));
      o.connect(a);a.connect(body);sources.push(o);nodes.push(o,a);return o;
    }
    const harmonics=wood?[[1,.78],[2.01,.15],[3.94,.075],[5.7,.025]]:bow?[[1,.52],[2,.22],[3,.115],[4,.06],[5,.03],[6,.012]]:[[1,.78],[2,.09],[3,.028]];
    const oscs=harmonics.map(([r,l])=>osc(r,l));
    if(!wood){
      const vibrato=ctx.createOscillator(),depth=ctx.createGain();vibrato.frequency.value=bow?4.7:4.3;
      depth.gain.setValueAtTime(0,t);depth.gain.linearRampToValueAtTime(0,t+Math.min(.18,duration*.35));depth.gain.linearRampToValueAtTime((bow?9:6)*expression,t+Math.min(.45,duration*.8));
      vibrato.connect(depth);for(const o of oscs)depth.connect(o.detune);sources.push(vibrato);nodes.push(vibrato,depth);
      const s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),a=ctx.createGain();s.buffer=air(ctx);s.loop=true;filter.type='bandpass';filter.frequency.value=bow?1700:1150;filter.Q.value=bow?.7:1.4;a.gain.value=bow?.022:.035;s.connect(filter);filter.connect(a);a.connect(body);sources.push(s);nodes.push(s,filter,a);
    }
    const v={sources,nodes,g,p,start:t,end};let pending=sources.length;
    for(const s of sources){s.onended=()=>{if(--pending===0){for(const n of nodes)n.disconnect();g.disconnect();p.disconnect();if(ended)ended(v);}};s.start(t);s.stop(end+.015);}
    return v;
  };
})(globalThis);

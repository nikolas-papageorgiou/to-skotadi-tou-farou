/* Το Σκοτάδι του Φάρου — audio (Δ1): a small Web Audio mixer (classic script; shares the global scope with the other js/ files).
   Graph:  sources → bus[amb|mus|sfx|voice] (level) → duck[ch] → master (level) → compressor/limiter → mute → destination
     amb   — the island, one bed per place (Δ2: sea, wind, rain, the cave's reverb, the lamp's hum, the store's fans; SND.scene(id),
             SND.amb() reports it), the whispers
     mus   — music: only the verdict stings for now (§5.7: music only when the lighthouse lights and at the verdict); SND.mood() is the Δ5 hook
     sfx   — foley: satchel, paper, keys, levers, the heartbeat… and (Δ3) footsteps per surface, doors, keypad, fuse, lantern,
             logbook, the phone, the camera — positioned in the scene (sfx(k,{x}), SND.step(surface,{x,run}))
     voice — ΑΡΓΟΣ: 50 Hz hum, the console's ticks, CRT on/off, glitches (never music)
   Ducking (§5.7): while a dialogue line is on #dlg (data-who ≠ idle) amb + mus (and voice, unless ΑΡΓΟΣ himself speaks) drop −9 dB
   (≈0.25 s down, ≈0.8 s up); nothing is ducked while the title or the ending card covers the dialogue.
   Settings: master + 4 channels 0–100 (dB-linear, 0 = silent) and mute, kept in localStorage 'faros-audio'; they work before the
   AudioContext exists (stored, applied when it is created). Legacy globals kept: AC, master, sndOn, audio(), sfx(k), burst(), tone().
   Everything is synthesised (oscillators, filtered noise, Karplus-Strong plucks); no audio files. */
let AC=null,master=null,sndOn=true;
let SND_OUT=null;   // the bus the sfx() being played routes to (burst()/tone() default to it, then to the sfx bus)
const SND=(()=>{
 const KEY='faros-audio',CH=['amb','mus','sfx','voice'],ALL=['master'].concat(CH);
 const DEF={master:90,amb:80,mus:75,sfx:85,voice:80};
 const NAME={master:'Συνολική ένταση',amb:'Περιβάλλον',mus:'Μουσική',sfx:'Εφέ',voice:'Φωνή ΑΡΓΟΥ'};
 const DUCK=Math.pow(10,-9/20),TC_DOWN=.25/3,TC_UP=.8/3;    // −9 dB; setTargetAtTime reaches ~95% in 3 time constants
 const MOODS=['calm','mystery','horror','drama','happy'];
 /* routing of the existing sfx keys: ΑΡΓΟΣ's sounds on the voice bus, the island's whisper on the ambience, the rest is foley */
 const ROUTE={glitch:'voice',crt:'voice',crtoff:'voice',tick:'voice',hum:'voice',whisper:'amb'};
 const lv=Object.assign({},DEF);
 const N={bus:{},duck:{},master:null,comp:null,mute:null,ambIn:null};
 const st={duck:false,argos:false,mood:null,scene:null,cue:null,cues:0,lastArgos:''};
 const clamp=v=>Math.max(0,Math.min(100,Math.round(+v||0)));
 /* 0–100 → gain: dB-linear over 36 dB, normalised so the default level of each channel is unity (master: 0.9, the old mix) */
 const dbg=v=>v<=0?0:Math.pow(10,(v-100)*.36/20);
 const gainOf=ch=>dbg(lv[ch])/dbg(DEF[ch])*(ch==='master'?.9:1);
 // storage (every access guarded: private windows, blocked site data)
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s==='object'){ALL.forEach(c=>{if(typeof s[c]==='number')lv[c]=clamp(s[c])});if(s.on===false)sndOn=false}}catch(e){}
 const save=()=>{try{const o={v:1,on:sndOn};ALL.forEach(c=>o[c]=lv[c]);localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
 const ramp=(p,v,tc)=>{if(!AC)return;const t=AC.currentTime;try{p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(v,t,tc)}catch(e){p.value=v}};
 function applyLevels(tc){if(!AC)return;CH.forEach(c=>ramp(N.bus[c].gain,gainOf(c),tc||.03));ramp(N.master.gain,gainOf('master'),tc||.03);ramp(N.mute.gain,sndOn?1:0,tc||.04)}
 function applyDuck(){if(!AC)return;const on=st.duck;
  CH.forEach(c=>{const d=on&&(c==='amb'||c==='mus'||(c==='voice'&&!st.argos))?DUCK:1;const p=N.duck[c].gain;
   if(Math.abs((p._tgt===undefined?1:p._tgt)-d)<1e-6)return;p._tgt=d;ramp(p,d,d<1?TC_DOWN:TC_UP)})}
 /* the graph, built once inside the first user gesture (audio()) */
 function build(){
  N.mute=AC.createGain();N.mute.gain.value=sndOn?1:0;N.mute.connect(AC.destination);
  N.comp=AC.createDynamicsCompressor();   // a gentle bus compressor that also catches peaks (a soft limiter)
  try{N.comp.threshold.value=-10;N.comp.knee.value=8;N.comp.ratio.value=6;N.comp.attack.value=.004;N.comp.release.value=.22}catch(e){}
  N.comp.connect(N.mute);
  N.master=AC.createGain();N.master.gain.value=gainOf('master');N.master.connect(N.comp);master=N.master;
  CH.forEach(c=>{const d=AC.createGain();d.gain.value=1;d.connect(N.master);const b=AC.createGain();b.gain.value=gainOf(c);b.connect(d);N.bus[c]=b;N.duck[c]=d});
  ambStart();applyDuck();
 }
 /* ---------- Δ2: the island, scene by scene (everything here lands on the amb bus) ----------
   Graph:  bed layers → bed.out (crossfade) → N.ambIn (the judgement draws the world back) → bus amb → duck → master…
   One bed per place: title | harbor | tower | inside | beach | cave | end. SND.scene(id) names the game's place; the bed that sounds
   is that place, or the title while #start shows, or the dawn/night of the verdict while #end shows. A change crossfades the beds
   over XF s (setTargetAtTime both ways ≈ equal power at the crossing); the old bed's nodes are stopped and disconnected after it.
   Sea (§5.7): a sub-120 Hz swell of brown noise that surges with each wave, and waves as filtered-noise swells scheduled
   irregularly (sets of 1–4, then a lull; a seeded PRNG per bed), each one panned on a StereoPanner that moves across the field.
   Wind: a broad band plus resonant whistles (iron railing, wires, a window), gusts retargeted at random intervals.
   Rain follows ATMO.level().rain (the in-game clock; low again at the judgement): full outside, on the glass inside, faint at
   the cave mouth. The cave rings in a ConvolverNode whose impulse response is made here (≈3.2 s of decaying, darkening noise).
   The lighthouse lit (S.f.lit): a warm 60/120/180 Hz electrical-mechanical hum inside (faint from the cape) — ΑΡΓΟΣ's 50 Hz
   stays on the voice bus. The warehouse on the cape breathes through its fans (louder as Aris nears the store).
   One timer (AMB_MS) runs it all while the context exists: a lookahead scheduler for the events (waves, gusts, drips, creaks,
   drops on the glass) and the polling of place / lit / rain / judgement. Noise buffers are made once and shared. */
 const XF=2.4,AMB_MS=250,LOOK=1.6;
 const A_={beds:[],cur:null,timer:0,rain:.1,judge:false,lit:false,seq:0,xfEnd:0,events:0,white:null,white2:null,brown:null,ir:null};
 function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
 function noiseBufs(){if(A_.white)return;const sr=AC.sampleRate,n=sr*4,k=Math.floor(sr*.08);
  /* a seamless loop: n+k samples, the first k cross-faded with the last k */
  const loop=(ch,gen)=>{const b=AC.createBuffer(ch,n,sr);for(let c=0;c<ch;c++){const x=new Float32Array(n+k);gen(x);const d=b.getChannelData(c);
    for(let i=0;i<n;i++)d[i]=i<k?x[i]*(i/k)+x[n+i]*(1-i/k):x[i]}return b};
  const white=x=>{for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1};
  A_.white=loop(1,white);A_.white2=loop(2,white);
  A_.brown=loop(1,x=>{let l=0;for(let i=0;i<x.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;x[i]=l*3.5}});
  /* the cave's impulse response: a few early reflections off wet rock, then a tail that falls 60 dB in ~3.2 s and darkens as it goes */
  const L=Math.floor(sr*3.4),ir=AC.createBuffer(2,L,sr);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;
   for(let i=0;i<L;i++){const t=i/sr,a=Math.min(1,t/.012)*Math.exp(-t*6.9/3.2),cf=.85-.75*Math.min(1,t/3);lp+=(Math.random()*2-1-lp)*cf;d[i]=lp*a*.6}
   [.011,.019,.027,.041,.058].forEach((t,j)=>{const i=Math.floor((t+c*.003)*sr);if(i<L)d[i]+=(j%2?-.5:.6)*(1-j*.12)})}
  A_.ir=ir}
 function loopSrc(buf,dest){const s=AC.createBufferSource();s.buffer=buf;s.loop=true;if(dest)s.connect(dest);s.start(AC.currentTime,Math.random()*(buf.duration-.2));return s}
 const pan=v=>{const p=AC.createStereoPanner();p.pan.value=v;return p};
 /* one wave: noise through a filter that opens as it builds and closes as it draws back, an envelope with the break at `att`,
    a pan that travels pan0 → pan1; `hiss` adds the long bright retreat (wash on sand, spray) */
 function wave(B,dest,t,o){if(!sndOn)return;
  const s=AC.createBufferSource();s.buffer=A_.white;s.loop=true;
  const f=AC.createBiquadFilter();f.type=o.type||'lowpass';f.Q.value=o.q||.7;
  f.frequency.setValueAtTime(o.f0,t);f.frequency.exponentialRampToValueAtTime(o.f1,t+o.att);f.frequency.exponentialRampToValueAtTime(Math.max(40,o.f0*.6),t+o.dur);
  const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g*.35,t+o.att*.75);g.gain.linearRampToValueAtTime(o.g,t+o.att);g.gain.setTargetAtTime(0,t+o.att,(o.dur-o.att)/4.5);
  const p=AC.createStereoPanner();p.pan.setValueAtTime(o.pan0,t);p.pan.linearRampToValueAtTime(o.pan1,t+o.dur);
  s.connect(f);f.connect(g);g.connect(p);p.connect(dest);
  if(o.hiss){const h=AC.createBiquadFilter();h.type='bandpass';h.Q.value=.6;h.frequency.setValueAtTime(o.hiss,t+o.att);h.frequency.exponentialRampToValueAtTime(o.hiss*.5,t+o.dur);
   const hg=AC.createGain();hg.gain.setValueAtTime(0,t+o.att*.9);hg.gain.linearRampToValueAtTime(o.hissG,t+o.att+.35);hg.gain.setTargetAtTime(0,t+o.att+.35,(o.dur-o.att)/3.6);
   s.connect(h);h.connect(hg);hg.connect(p)}
  s.start(t,Math.random()*3.5);s.stop(t+o.dur+.05);s.onended=()=>{try{s.disconnect();p.disconnect()}catch(e){}};
  if(B){B.waves++;if(B.swell){const w=B.swell,r=B.r;   // the low swell lifts under the wave and sinks after it breaks
   w.g.setTargetAtTime(w.base*(1.25+r()*.6),t,o.att*.4);w.g.setTargetAtTime(w.base*(.6+r()*.25),t+o.att,1.6)}}
  A_.events++}
 /* a bed: its own output (the crossfade), named layers (reported by SND.amb()), persistent nodes (stopped on dispose), scheduled
    event streams {next, fn(t) → next t} */
 function mkBed(id){const B={id,out:AC.createGain(),L:{},nodes:[],ev:[],waves:0,until:0,conv:null,swell:null,hum:null,rainL:null,fan:null,r:rng(hash(id)+(++A_.seq)*7919)};
  B.out.gain.value=0;B.trimG=AC.createGain();B.out.connect(B.trimG);B.trimG.connect(N.ambIn);return B}
 function layer(B,name,g,dest){const x=AC.createGain();x.gain.value=g;x.connect(dest||B.out);B.L[name]=x;B.nodes.push(x);return x}
 function swell(B,dest,base,cut){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=cut||110;f.Q.value=.5;const g=AC.createGain();g.gain.value=base;
  B.nodes.push(loopSrc(A_.brown,f),f,g);f.connect(g);g.connect(dest);B.swell={g:g.gain,base};B.L.swell=g}
 /* a stream of waves: sets of 1–4 at short gaps, then a lull; make(r) gives the wave and its gaps {s:[a,b], l:[a,b]} */
 function waves(B,dest,make,first){let left=0;const r=B.r;
  B.ev.push({next:AC.currentTime+(first||.2)+r()*1.2,fn(t){const o=make(r);wave(B,dest,t,o);
   if(left>0){left--;return t+o.s[0]+r()*(o.s[1]-o.s[0])}left=Math.floor(r()*4);return t+o.l[0]+r()*(o.l[1]-o.l[0])}})}
 const between=(r,a,b)=>a+r()*(b-a);
 const side=r=>{const p0=between(r,-.85,.85),d=(r()<.5?-1:1)*between(r,.3,.75);return [p0,Math.max(-.95,Math.min(.95,p0+d))]};
 /* wind: a broad band and resonant whistles; gusts retarget level, pitch and place */
 function wind(B,dest,o){const s=loopSrc(A_.white,null),wg=layer(B,'wind',o.g*.6,null),p=pan(0);wg.disconnect();wg.connect(p);p.connect(dest);B.nodes.push(s,p);
  const bb=AC.createBiquadFilter();bb.type='bandpass';bb.frequency.value=o.broad||380;bb.Q.value=.55;s.connect(bb);bb.connect(wg);B.nodes.push(bb);
  const wh=(o.whistle||[]).map(f=>{const b=AC.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=o.q||12;const g=AC.createGain();g.gain.value=0;
   s.connect(b);b.connect(g);g.connect(wg);B.nodes.push(b,g);return {b,g,f}});
  const r=B.r;B.ev.push({next:AC.currentTime+.5,fn(t){const k=between(r,.3,1.6),tc=between(r,.5,2);wg.gain.setTargetAtTime(o.g*k,t,tc);p.pan.setTargetAtTime(between(r,-.6,.6),t,3);
   wh.forEach((w,i)=>{w.b.frequency.setTargetAtTime(w.f*between(r,.9,1.14),t,tc*1.3);w.g.gain.setTargetAtTime((o.wh||4)*(k>1?(k-.6)*(k-.6):k*.12)*(i?.6:1),t,tc)});
   return t+between(r,1.4,6.5)}})}
 /* the warehouse fans (§7: the servers' room under the store breathes through them): two blade drones a hair apart (slow beating),
    the blade pass, the air they push. Ε1 (the warehouse interior) reuses fans() at full level. */
 function fans(B,dest,g){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=170;lp.Q.value=1.1;const am=AC.createGain();am.gain.value=.8;
  const fg=layer(B,'fans',g,dest),lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=13.3;lg.gain.value=.18;lfo.connect(lg);lg.connect(am.gain);lfo.start();
  [[47,'sawtooth',.5],[47.6,'sawtooth',.5],[94.3,'triangle',.16]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);o.start();B.nodes.push(o,og)});
  const s=loopSrc(A_.white,null),bp=AC.createBiquadFilter(),ng=AC.createGain();bp.type='bandpass';bp.frequency.value=260;bp.Q.value=.9;ng.gain.value=.22;s.connect(bp);bp.connect(ng);ng.connect(am);
  lp.connect(am);am.connect(fg);B.nodes.push(lp,am,lfo,lg,s,bp,ng);B.fan={g:fg,base:g};return fg}
 /* the lamp lit: a warm hum (60 Hz mains and its harmonics, a little grit of the turning gear), the 8 s turn of the lens in it */
 function hum(B,dest,k){const g=layer(B,'hum',0,dest),am=AC.createGain(),lp=AC.createBiquadFilter();am.gain.value=.85;lp.type='lowpass';lp.frequency.value=700;lp.connect(am);am.connect(g);
  [[60,'sine',.55],[120,'sine',.32],[180,'triangle',.12],[240,'sawtooth',.04]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);o.start();B.nodes.push(o,og)});
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.125;lg.gain.value=.15;lfo.connect(lg);lg.connect(am.gain);lfo.start();
  const s=loopSrc(A_.white,null),bp=AC.createBiquadFilter(),ng=AC.createGain();bp.type='bandpass';bp.frequency.value=330;bp.Q.value=7;ng.gain.value=.12;s.connect(bp);bp.connect(ng);ng.connect(am);
  B.nodes.push(am,lp,lfo,lg,s,bp,ng);B.hum={g,k}}
 /* rain: 'out' (on stone, sea and leaves: wide, brighter as it grows), 'glass' (the lamp room's window: high, thin, quiet, with
    drops ticking on the pane), 'mouth' (faint, far, at the cave mouth) */
 function rain(B,dest,mode,k){const s=loopSrc(A_.white2,null),hp=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),g=layer(B,'rain',0,dest);
  hp.type='highpass';lp.type='lowpass';hp.frequency.value=mode==='glass'?2600:mode==='mouth'?300:480;lp.frequency.value=mode==='glass'?9000:mode==='mouth'?1100:3000;
  s.connect(hp);hp.connect(lp);lp.connect(g);B.nodes.push(s,hp,lp);B.rainL={g,lp,mode,k};
  if(mode==='glass'){const r=B.r;B.ev.push({next:AC.currentTime+.3,fn(t){const lv=A_.rain;if(sndOn&&lv>.15){const d=AC.createBufferSource(),bp=AC.createBiquadFilter(),dg=AC.createGain(),p=pan(between(r,-.7,.7));
     d.buffer=A_.white;bp.type='bandpass';bp.frequency.value=between(r,3500,6500);bp.Q.value=5;dg.gain.setValueAtTime(.05*lv,t);dg.gain.exponentialRampToValueAtTime(.0005,t+.03);
     d.connect(bp);bp.connect(dg);dg.connect(p);p.connect(g);d.start(t,r()*3,.035);d.onended=()=>{try{p.disconnect()}catch(e){}};A_.events++}
    return t+(.08+r()*.5)/Math.max(.2,lv)}})}}
 /* a drip in the cave: a falling plink, dry and into the reverb */
 function drips(B,dest){const r=B.r;B.ev.push({next:AC.currentTime+.4,fn(t){if(sndOn){const o=AC.createOscillator(),g=AC.createGain(),p=pan(between(r,-.8,.8)),f=between(r,850,2300);
   o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.52,t+.05);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.07*(.35+r()*.65),t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+.16);
   o.connect(g);g.connect(p);p.connect(dest);o.start(t);o.stop(t+.18);o.onended=()=>{try{p.disconnect()}catch(e){}};A_.events++}
   return t+(r()<.25?between(r,.12,.35):between(r,.6,3))}})}
 /* the harbor: hulls knocking, a rope tightening on a bollard, old wood (sparse) */
 function creaks(B,dest){const r=B.r;B.ev.push({next:AC.currentTime+between(r,2,6),fn(t){if(sndOn){const p=pan(between(r,-.8,.8));p.connect(dest);
   if(r()<.6)burst(t,between(r,.45,.9),{type:'bandpass',f:between(r,340,620),f2:between(r,200,320),q:6,g:between(r,.05,.09),shape:'creak'},p);
   else{burst(t,.09,{type:'lowpass',f:260,q:1.2,g:.16,shape:'hit'},p);burst(t+between(r,.2,.5),.07,{type:'lowpass',f:240,q:1.2,g:.1,shape:'hit'},p)}
   setTimeout(()=>{try{p.disconnect()}catch(e){}},(t-AC.currentTime+2.5)*1000);A_.events++}
   return t+between(r,5,14)}})}
 /* the places */
 const BEDS={
  harbor(B){swell(B,B.out,.055,110);const sea=layer(B,'sea',1);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,1.6,3),att:between(r,.35,.8),g:between(r,.035,.07),type:'bandpass',q:.9,f0:330,f1:between(r,700,1100),pan0:a,pan1:b,s:[.8,2],l:[2,5]}});   // lapping on hulls and quay
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,6,9),att:between(r,2,3),g:between(r,.035,.055),f0:180,f1:between(r,550,800),pan0:a*.6,pan1:b*.6,s:[3,5],l:[7,13]}},2);   // the open sea beyond the mole
   wind(B,B.out,{g:.022,broad:320});creaks(B,layer(B,'creak',1));rain(B,B.out,'out',.075)},
  tower(B){swell(B,B.out,.09,100);const sea=layer(B,'sea',1);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,6,10),att:between(r,1.2,2.4),g:between(r,.09,.14),q:.6,f0:170,f1:between(r,900,1500),hiss:1900,hissG:between(r,.015,.03),pan0:a,pan1:b,s:[2.5,4.5],l:[6,11]}});   // surf under the cliff
   wind(B,B.out,{g:.045,broad:430,whistle:[830,1245],q:14,wh:.9});   // iron railing, the wires to the store
   fans(B,B.out,.016);hum(B,B.out,.15);rain(B,B.out,'out',.085)},
  inside(B){const stone=AC.createBiquadFilter();stone.type='lowpass';stone.frequency.value=260;stone.connect(B.out);B.nodes.push(stone);   // the sea through two metres of stone
   swell(B,stone,.075,80);const sea=layer(B,'sea',1,stone);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,6,9),att:between(r,1.5,2.5),g:between(r,.08,.12),f0:90,f1:between(r,240,320),pan0:a*.5,pan1:b*.5,s:[3,5],l:[7,12]}});
   wind(B,B.out,{g:.012,broad:700,whistle:[1580],q:22,wh:.5});   // at the window
   hum(B,B.out,.75);rain(B,B.out,'glass',.03)},
  beach(B){swell(B,B.out,.07,110);const sea=layer(B,'sea',1);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,7,11),att:between(r,1,2),g:between(r,.08,.12),f0:220,f1:between(r,1100,1700),hiss:3200,hissG:between(r,.035,.06),pan0:a,pan1:b,s:[3,5],l:[7,12]}});   // wash on sand, the long hiss back
   wind(B,B.out,{g:.028,broad:360});rain(B,B.out,'out',.08)},
  cave(B){const cv=AC.createConvolver();cv.buffer=A_.ir;const wet=layer(B,'reverb',.6);cv.connect(wet);B.conv=cv;B.nodes.push(cv);
   const both=(name,g)=>{const x=layer(B,name,g);x.connect(cv);return x};
   swell(B,both('swell-bus',.7),.045,90);
   waves(B,both('sea',1),r=>({dur:between(r,6,9),att:between(r,1.5,2.5),g:between(r,.05,.08),f0:120,f1:between(r,380,520),pan0:between(r,.35,.7),pan1:between(r,.5,.85),s:[3,5],l:[7,12]}));   // the sea, far, at the mouth (right)
   drips(B,both('drips',.45));wind(B,both('draught',1),{g:.007,broad:240});rain(B,both('rain-bus',1),'mouth',.016)},
  title(B){swell(B,B.out,.06,100);const sea=layer(B,'sea',1);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,6,10),att:between(r,1.2,2.4),g:between(r,.06,.1),f0:170,f1:between(r,800,1300),hiss:1900,hissG:.015,pan0:a,pan1:b,s:[2.5,4.5],l:[6,11]}});
   wind(B,B.out,{g:.032,broad:400,whistle:[910],q:12,wh:.6});rain(B,B.out,'out',.05)},
  end(B){const v=typeof S!=='undefined'&&S&&S.f&&S.f.verdict;swell(B,B.out,.05,100);const sea=layer(B,'sea',1);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,8,12),att:between(r,1.5,2.5),g:between(r,.05,.08),f0:200,f1:between(r,700,1100),hiss:2600,hissG:.025,pan0:a,pan1:b,s:[4,6],l:[8,13]}});
   wind(B,B.out,{g:.014,broad:340});rain(B,B.out,'out',v==='lost'?.07:.02)}   // dawn after the storm; for «lost», still night and rain
 };
 const TRIM={harbor:2.2,inside:1.5,cave:3.5,title:1.2,end:1.3};   // bed loudness, matched by ear-ish (RMS on the amb bus ≈ −27…−30 dBFS, peaks under the limiter)
 const PLACES=Object.keys(BEDS);
 function wantAmb(){if(document.querySelector('#start.show'))return 'title';if(document.querySelector('#end.show'))return 'end';
  const id=st.scene||(typeof S!=='undefined'&&S&&S.scene);return BEDS[id]?id:'harbor'}
 function dispose(B){B.ev.length=0;B.nodes.forEach(n=>{try{if(n.stop)n.stop()}catch(e){}try{n.disconnect()}catch(e){}});try{B.out.disconnect();B.trimG.disconnect()}catch(e){}B.nodes.length=0}
 function ambSwitch(id){const now=AC.currentTime,tc=XF/3.6;
  /* Δ3 (Reviewer Δ2 note 1): at most two beds at once — rapid scene changes stop the oldest fading bed at once (a 30 ms fade, no click) */
  while(A_.beds.length>=2){const O=A_.beds.shift();O.ev.length=0;try{O.out.gain.cancelScheduledValues(now);O.out.gain.setValueAtTime(O.out.gain.value,now);O.out.gain.setTargetAtTime(0,now,.01)}catch(e){}setTimeout(()=>dispose(O),90)}
  A_.beds.forEach(B=>{if(!B.until){B.until=now+XF+.8;B.out.gain.cancelScheduledValues(now);B.out.gain.setValueAtTime(B.out.gain.value,now);B.out.gain.setTargetAtTime(0,now,tc)}});
  const B=mkBed(id);try{BEDS[id](B)}catch(e){}B.trimG.gain.value=TRIM[id]||1;B.out.gain.setValueAtTime(0,now);B.out.gain.setTargetAtTime(1,now,tc);A_.beds.push(B);A_.cur=B;A_.xfEnd=now+XF;ambTick(true)}
 function ambSync(){if(!AC||!N.ambIn)return;const id=wantAmb();if(!A_.cur||A_.cur.id!==id)ambSwitch(id)}
 const tgt=(p,v,tc)=>{if(p._t!==undefined&&Math.abs(p._t-v)<1e-4)return;p._t=v;p.setTargetAtTime(v,AC.currentTime,tc)};   // only when the target moves
 function ambTick(inner){if(!AC||!N.ambIn)return;if(!inner)ambSync();const now=AC.currentTime,H=now+LOOK;
  const L=typeof ATMO!=='undefined'&&ATMO.level?ATMO.level():null;A_.rain=L&&typeof L.rain==='number'?L.rain:.1;
  const sg=$id('stage');A_.judge=!!(sg&&sg.classList.contains('judge'));A_.lit=!!(typeof S!=='undefined'&&S&&S.f&&S.f.lit);
  const jt=A_.judge?.5:1,jp=N.ambIn.gain;if(jp._tgt!==jt){jp._tgt=jt;ramp(jp,jt,.8)}   // while the conscience judges, the island draws back
  const heroX=typeof hx==='number'?hx:400;
  A_.beds=A_.beds.filter(B=>{if(B.until&&now>B.until){dispose(B);return false}return true});
  A_.beds.forEach(B=>{
   B.ev.forEach(e=>{let n=0;if(e.next<now-1)e.next=now;while(e.next<H&&n++<40){try{e.next=e.fn(Math.max(e.next,now+.01))}catch(err){e.next=H+1}}});
   const R=B.rainL;if(R){const lv=A_.rain;tgt(R.g.gain,R.k*Math.pow(lv,1.1),.6);if(R.mode==='out')tgt(R.lp.frequency,Math.round(2200+5200*lv),.8)}
   if(B.hum)tgt(B.hum.g.gain,A_.lit?.05*B.hum.k:0,.7);
   if(B.fan){const near=Math.max(0,1-Math.abs(heroX-660)/420);tgt(B.fan.g.gain,B.fan.base*(.55+.9*Math.round(near*20)/20),.8)}})}
 function ambStart(){noiseBufs();N.ambIn=AC.createGain();N.ambIn.gain.value=1;N.ambIn.connect(N.bus.amb);ambSync();A_.timer=setInterval(()=>{try{ambTick()}catch(e){}},AMB_MS)}
 /* tests / tools: what the island sounds like now */
 function amb(){const o={scene:A_.cur?A_.cur.id:null,want:AC?wantAmb():null,places:PLACES.slice(),beds:[],xf:false,rain:Math.round(A_.rain*1000)/1000,rainGain:0,hum:false,humGain:0,
   convolver:!!(A_.cur&&A_.cur.conv),judge:A_.judge,judgeGain:0,lit:A_.lit,events:A_.events,waves:A_.cur?A_.cur.waves:0};
  if(!AC)return o;const now=AC.currentTime;o.xf=now<A_.xfEnd||A_.beds.length>1;o.judgeGain=r3(N.ambIn.gain.value);
  A_.beds.forEach(B=>{const L={};for(const k in B.L)L[k]=r3(B.L[k].gain.value);o.beds.push({id:B.id,out:r3(B.out.gain.value),fading:!!B.until,layers:L,waves:B.waves,conv:!!B.conv})});
  const C=A_.cur;if(C){if(C.rainL)o.rainGain=+C.rainL.g.gain.value.toFixed(4);if(C.hum){o.humGain=+C.hum.g.gain.value.toFixed(4);o.hum=A_.lit&&o.humGain>.001}}
  return o}

 /* ---------- music material (the music bus): a lyre-like pluck, a bowed low string, an open-fifth pad ---------- */
 const KS={};
 function ksBuf(f,dur){const k=Math.round(f*10)+':'+dur;if(KS[k])return KS[k];
  const sr=AC.sampleRate,n=Math.floor(sr*dur),b=AC.createBuffer(1,n,sr),y=b.getChannelData(0),P=Math.max(2,Math.round(sr/f));
  let prev=0;for(let i=0;i<P&&i<n;i++){const r=Math.random()*2-1;prev=prev*.55+r*.45;y[i]=prev}
  for(let i=P;i<n;i++)y[i]=.4985*(y[i-P]+y[i-P-1>=0?i-P-1:0]);   // Karplus-Strong: the string loses its brightness as it rings
  return KS[k]=b}
 function pluck(t,f,g,dest){const s=AC.createBufferSource();s.buffer=ksBuf(f,3.2);const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(5200,f*7);
  const a=AC.createGain();a.gain.setValueAtTime(g,t);a.gain.setTargetAtTime(0,t+2.4,.35);s.connect(lp);lp.connect(a);a.connect(dest||N.bus.mus);s.start(t);s.stop(t+3.3)}
 function bow(t,f,dur,g,dest,cut){const o=AC.createOscillator(),o2=AC.createOscillator(),lp=AC.createBiquadFilter(),a=AC.createGain(),vib=AC.createOscillator(),vg=AC.createGain();
  o.type='sawtooth';o2.type='sawtooth';o.frequency.value=f;o2.frequency.value=f*1.003;lp.type='lowpass';lp.frequency.value=cut||f*5;lp.Q.value=.9;
  vib.frequency.value=4.6;vg.gain.value=f*.006;vib.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+Math.min(.9,dur*.25));a.gain.setValueAtTime(g,t+dur*.6);a.gain.linearRampToValueAtTime(0,t+dur);
  o.connect(lp);o2.connect(lp);lp.connect(a);a.connect(dest||N.bus.mus);[o,o2,vib].forEach(x=>{x.start(t);x.stop(t+dur+.05)})}
 function pad(t,fs,dur,g,dest,cut){const lp=AC.createBiquadFilter(),a=AC.createGain();lp.type='lowpass';lp.frequency.value=cut||900;
  a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+dur*.3);a.gain.setValueAtTime(g,t+dur*.55);a.gain.linearRampToValueAtTime(0,t+dur);lp.connect(a);a.connect(dest||N.bus.mus);
  fs.forEach(f=>[-1,1].forEach(s=>{const o=AC.createOscillator();o.type='triangle';o.frequency.value=f*(1+s*.0025);o.connect(lp);o.start(t);o.stop(t+dur+.05)}))}

 /* ---------- cues: the title's failing lamp, the verdict stings, the start of an ΑΡΓΟΣ line ---------- */
 const Hz=m=>440*Math.pow(2,(m-69)/12);   // MIDI → Hz (D3 = 50, A3 = 57, D4 = 62)
 const CUES={
  'title-flicker'(t){for(let i=0;i<5;i++)burst(t+i*.13+Math.random()*.06,.02,{type:'highpass',f:2800,q:.7,g:.05,shape:'hit'},N.bus.sfx);tone(t,100,.7,.012,'sawtooth',420,false,0,N.bus.sfx)},
  'title-sweep'(t){burst(t,3,{type:'bandpass',f:260,f2:620,q:.8,g:.07,shape:'swell'},N.bus.amb);tone(t+.2,55,2.6,.03,'sine',0,true,0,N.bus.amb)},
  'title-eye'(t){tone(t,50,1.8,.035,'sawtooth',300,true,0,N.bus.voice);tone(t,100,1.8,.015,'sine',0,true,0,N.bus.voice);burst(t+.5,.07,{type:'bandpass',f:1800,q:3,g:.06,shape:'rustle'},N.bus.voice)},
  'argos-line'(t){[0,.07].forEach((d,i)=>burst(t+d,.05+i*.03,{type:'bandpass',f:1100+Math.random()*2600,q:3,g:.1,shape:'rustle'},N.bus.voice));tone(t,320+Math.random()*500,.05,.018,'square',0,false,0,N.bus.voice)},
  /* clean: dawn, the lamp lit by human hands — open fifths, then a rising lyre with the major third arriving last */
  'end-clean'(t){pad(t,[Hz(50),Hz(57),Hz(62)],8,.035);[62,69,74,76,78].forEach((m,i)=>pluck(t+.6+i*.42,Hz(m),.22));pluck(t+3.4,Hz(81),.16);bow(t+1.2,Hz(50),6,.035)},
  /* forgiven: grey dawn — the open fifth only (no third), a slow Dorian turn on the lyre over a bowed low D */
  'end-forgiven'(t){pad(t,[Hz(50),Hz(57)],9,.04,null,700);bow(t+.3,Hz(38),7.5,.04);[69,67,69,74].forEach((m,i)=>pluck(t+1+i*.85,Hz(m),.2));pluck(t+5,Hz(62),.14)},
  /* lost: night and rain — a low bowed string rubbing a minor second, one far pluck that nobody answers */
  'end-lost'(t){bow(t,Hz(38),7,.045,null,380);bow(t+1.4,Hz(39),5.2,.022,null,360);pad(t,[Hz(26),Hz(33)],8,.03,null,260);pluck(t+3.2,Hz(81),.07)},
  'preview-mus'(t){pluck(t,Hz(69),.2);pluck(t+.18,Hz(76),.14)},
  /* the «Περιβάλλον» slider: one short wave crossing from left to right */
  'preview-amb'(t){wave(null,N.bus.amb,t,{dur:1.3,att:.45,g:.14,f0:240,f1:1400,q:.7,pan0:-.6,pan1:.6})}
 };
 const ready=()=>!!(AC&&N.master&&sndOn&&AC.state==='running');
 function cue(name){if(!CUES[name]||!ready())return false;try{CUES[name](AC.currentTime+.02);st.cue=name;st.cues++;return true}catch(e){return false}}

 /* ---------- ducking + cues follow the page: #dlg[data-who], the title and the end card ---------- */
 const $id=id=>document.getElementById(id);
 function sync(){const D=$id('dlg');if(!D)return;const who=D.dataset.who||'idle',covered=!!document.querySelector('#start.show,#end.show');
  const on=who!=='idle'&&!D.classList.contains('idle')&&!covered;ambSync();st.argos=on&&who==='argos';
  if(on!==st.duck||AC){st.duck=on;applyDuck()}
  if(st.argos){const tx=($id('txt')||{}).textContent||'';if(tx!==st.lastArgos){st.lastArgos=tx;cue('argos-line')}}else st.lastArgos=''}
 let endShown=false;
 function endSync(){const e=$id('end');const sh=!!(e&&e.classList.contains('show'));
  if(sh&&!endShown){const v=typeof S!=='undefined'&&S&&S.f&&S.f.verdict;if(v){mood({clean:'happy',forgiven:'calm',lost:'drama'}[v]||null);cue('end-'+v)}}
  endShown=sh;sync()}
 function watch(){const D=$id('dlg');if(D)new MutationObserver(sync).observe(D,{attributes:true,attributeFilter:['data-who','class']});
  const T=$id('txt');if(T)new MutationObserver(sync).observe(T,{childList:true,characterData:true,subtree:true});
  const E=$id('end');if(E)new MutationObserver(endSync).observe(E,{attributes:true,attributeFilter:['class']});
  const P=$id('start');if(P)new MutationObserver(sync).observe(P,{attributes:true,attributeFilter:['class']})}

 /* ---------- Δ3: foley — footsteps per surface, doors, keypad, fuse, lantern, papers, the phone, the photo (sfx bus) ----------
   Warm, close and dry (§5.7): every sound here is a «voice» — a few noise grains (slices of the shared 4 s white loop or of a
   pre-baked gravel crackle, never a new buffer per sound) and oscillators, through filters and short envelopes, into a gain and a
   StereoPanner on the sfx bus (pan from the place in the scene: x 0..800 → ±0.6). A voice frees itself: when its last source ends
   every node is disconnected (F.live counts the voices alive). Footsteps: one per heel strike of the rig (js/render.js), the
   surface from the place (harbor/tower stone, beach sand, inside wood, cave water), a seeded variation per step (pitch, filter,
   level, timing) and a run variant (harder, shorter, brighter); in the cave ~35% of each step also goes into the cave's convolver. */
 const PAN_MAX=.6,SURF={harbor:'stone',tower:'stone',beach:'sand',inside:'wood',cave:'water'};
 const F={count:{},steps:0,bySurf:{},last:null,live:0,made:0,rev:0,crackle:null,r:null};
 const panOf=x=>typeof x==='number'&&isFinite(x)?Math.round(Math.max(-PAN_MAX,Math.min(PAN_MAX,(x-400)/400*PAN_MAX))*1000)/1000:0;
 function fBufs(){if(F.crackle)return;noiseBufs();F.r=rng(hash('foley')+((Date.now()/1000)|0));
  /* gravel / grit / paper fibres: sparse clicks of random size, each ringing out in a few samples, over a faint floor */
  const sr=AC.sampleRate,n=Math.floor(sr*1.5),b=AC.createBuffer(1,n,sr),d=b.getChannelData(0);let e=0,s=1;
  for(let i=0;i<n;i++){if(Math.random()<.0045){e=.35+Math.random()*.65;s=Math.random()<.5?-1:1}e*=.93;d[i]=s*e*(Math.random()*.6+.4)+(Math.random()*2-1)*.04}
  F.crackle=b}
 function voice(o){o=o||{};const V={src:0,n:[],out:AC.createGain(),p:AC.createStereoPanner(),wet:null,done:false};
  V.out.gain.value=o.g==null?1:o.g;V.p.pan.value=panOf(o.x);V.out.connect(V.p);V.p.connect(N.bus.sfx);
  if(o.rev>0&&A_.cur&&A_.cur.conv){V.wet=AC.createGain();V.wet.gain.value=o.rev;V.out.connect(V.wet);V.wet.connect(A_.cur.conv);F.rev++}
  F.live++;F.made++;return V}
 function vEnd(V){if(--V.src>0||V.done)return;V.done=true;F.live--;
  V.n.forEach(x=>{try{x.disconnect()}catch(e){}});[V.out,V.p,V.wet].forEach(x=>{if(x)try{x.disconnect()}catch(e){}});V.n.length=0}
 function vSrc(V,s,t,dur,off,end){V.src++;V.n.push(s);s.onended=()=>vEnd(V);s.start(t,off||0,dur);s.stop(end)}
 /* a grain of noise: buf 'w' (white) | 'c' (crackle); filter type/f→f2/q; envelope: attack a, then decays to silence over len
    (shape 'hit' exponential, 'swell' rises to the middle and falls); rate = playback rate (pitch of the grain) */
 function grain(V,t,o){const buf=o.buf==='c'?F.crackle:A_.white,s=AC.createBufferSource();s.buffer=buf;s.playbackRate.value=o.rate||1;
  const f=AC.createBiquadFilter();f.type=o.type||'bandpass';f.Q.value=o.q||.8;f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+o.len);
  const g=AC.createGain(),a=Math.max(.001,o.a||.002),pk=o.g;g.gain.setValueAtTime(0,t);
  if(o.shape==='swell'){g.gain.linearRampToValueAtTime(pk,t+Math.max(a,o.len*.45));g.gain.linearRampToValueAtTime(0,t+o.len)}
  else{g.gain.linearRampToValueAtTime(pk,t+a);g.gain.setTargetAtTime(0,t+a,Math.max(.004,(o.len-a)/4.5))}
  s.connect(f);f.connect(g);g.connect(V.out);V.n.push(f,g);
  const room=buf.duration-o.len*(o.rate||1)-.05;vSrc(V,s,t,o.len*(o.rate||1),Math.max(0,Math.random()*room),t+o.len+.03)}
 /* a short tone: f→f2, peak g, decays over len; type; optional lowpass */
 function ping(V,t,o){const s=AC.createOscillator(),g=AC.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+o.len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.004));
  if(o.hold){g.gain.setValueAtTime(o.g,t+o.len-.03);g.gain.linearRampToValueAtTime(0,t+o.len)}else g.gain.setTargetAtTime(0,t+(o.a||.004),Math.max(.004,o.len/5));
  let n=s;if(o.lp){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;s.connect(l);n=l;V.n.push(l)}
  n.connect(g);g.connect(V.out);V.n.push(g);V.src++;V.n.push(s);s.onended=()=>vEnd(V);s.start(t);s.stop(t+o.len+.03)}
 /* the footsteps. v(a,b): a seeded value in a..b; R: run (0/1); each returns how much of it goes to the cave's reverb */
 const STEP={
  stone(V,t,v,R){const k=R?.75:1;grain(V,t,{type:'lowpass',f:v(150,230)*(R?1.2:1),q:.8,g:.55,a:.002,len:.07*k});   // the heel on packed earth / quay
   grain(V,t+v(0,.006),{buf:'c',f:v(2100,3300),q:.9,g:R?.5:.36,a:.003,len:v(.09,.13)*k,rate:v(.85,1.2)});   // the gravel's crunch
   grain(V,t+v(.05,.075)*k,{buf:'c',type:'highpass',f:v(3200,4800),q:.7,g:.12,a:.01,len:v(.05,.08)});   // the toe rolling off
   if(R||v(0,1)<.3)grain(V,t+v(.06,.09)*k,{f:v(900,1500),q:1.2,g:.05,a:.02,len:.09,shape:'swell'});return 0},   // a scuff
  sand(V,t,v,R){const k=R?.75:1;grain(V,t,{type:'lowpass',f:v(220,320),q:.6,g:R?.5:.38,a:.012,len:.11*k});   // a soft give
   grain(V,t+.005,{f:v(3000,4800),q:.6,g:R?.11:.075,a:.03,len:v(.13,.19)*k,shape:'swell'});   // the hiss of sand pushed aside
   grain(V,t+v(.02,.05),{buf:'c',type:'highpass',f:5200,q:.7,g:.06,a:.01,len:.08*k,rate:v(.9,1.1)});return 0},
  wood(V,t,v,R){const k=R?.8:1,f=v(175,245);grain(V,t,{f,q:6,g:R?1.25:.95,a:.001,len:.15*k});ping(V,t,{f:f*.82,f2:f*.7,g:R?.07:.05,len:.12*k,type:'triangle',lp:600});   // the hollow board (noise in a resonance + its body)
   grain(V,t,{f:f*v(2.4,2.8),q:9,g:.38,a:.001,len:.09*k});   // its ring
   grain(V,t,{type:'highpass',f:v(2400,3200),q:.7,g:.09,a:.001,len:.02});   // the heel's tap
   if(v(0,1)<.14)grain(V,t+v(.05,.1),{buf:'c',f:v(380,460),f2:v(260,320),q:12,g:.16,a:.07,len:v(.25,.4),shape:'swell',rate:v(.4,.6)});return 0},   // a board creaks
  water(V,t,v,R){const k=R?.75:1;grain(V,t,{type:'lowpass',f:v(1800,2600)*(R?1.2:1),f2:v(420,560),q:1,g:R?.55:.42,a:.002,len:.09*k});   // the wet slap
   grain(V,t+.006,{f:v(1100,1900),q:.8,g:R?.2:.13,a:.02,len:v(.18,.26)*k,shape:'swell'});   // the splash
   const n=v(0,1)<.5?1:2;for(let i=0;i<n;i++){const f=v(900,1800);ping(V,t+v(.07,.2),{f,f2:f*.6,g:v(.012,.024),len:.06})}   // drops falling back
   return .35}
 };
 const STRIM={stone:2.2,sand:2.4,wood:2,water:.65};   // the four surfaces matched by peak (headless measurement: walk ≈ −27…−24 dB on the sfx bus, the run ≈ 3 dB more)
 function step(surface,o){o=o||{};const sf=STEP[surface]?surface:'stone';
  F.steps++;F.bySurf[sf]=(F.bySurf[sf]||0)+1;F.last={surface:sf,pan:panOf(o.x),x:typeof o.x==='number'?Math.round(o.x):null,run:!!o.run,rev:0,played:false};
  if(!ready())return false;fBufs();const r=F.r,v=(a,b)=>a+r()*(b-a),R=o.run?1:0;
  const V=voice({x:o.x,g:(R?.62:.5)*(STRIM[sf]||1)*v(.82,1.12),rev:sf==='water'?.35:0});
  try{STEP[sf](V,AC.currentTime+.005+r()*.006,v,R)}catch(e){}F.last.rev=V.wet?V.wet.gain.value:0;F.last.played=true;if(!V.src)vEnd(Object.assign(V,{src:1}));return true}
 function surfaceAt(sc){return SURF[sc]||'stone'}
 /* the other foley; each fn(V, t, o) — o: the caller's options ({x}, {n} …) */
 const FOLEY={
  /* the lighthouse door: a long iron-hinged creak, the air of the night pushing in, then the latch and the heavy thud behind */
  door(V,t){const r=F.r,v=(a,b)=>a+r()*(b-a);grain(V,t,{buf:'c',f:v(330,390),f2:v(210,250),q:11,g:.5,a:.18,len:.85,shape:'swell',rate:.45});
   grain(V,t+.05,{f:720,f2:460,q:14,g:.09,a:.2,len:.7,shape:'swell'});grain(V,t,{f:480,f2:260,q:.6,g:.07,a:.35,len:1,shape:'swell'});
   grain(V,t+.95,{type:'lowpass',f:140,q:.9,g:.9,a:.003,len:.2});grain(V,t+.95,{type:'highpass',f:2800,q:.8,g:.16,a:.001,len:.03});ping(V,t+.96,{f:1520,g:.025,len:.07,type:'triangle'})},
  /* the shed's padlock and chain rattling against the boards */
  rattle(V,t){[0,.07,.16,.21,.33].forEach((d,i)=>{grain(V,t+d,{type:'highpass',f:2600+i*230,q:.8,g:.2,a:.001,len:.025});ping(V,t+d,{f:2100+((i*577)%900),g:.016,len:.07,type:'triangle'})});
   grain(V,t+.02,{type:'lowpass',f:220,q:.8,g:.35,a:.003,len:.1})},
  /* a key of the door's keypad: a stiff steel button, its body, the release */
  keypad(V,t,o){const n=+(o&&o.n)||0;grain(V,t,{f:1800+n*55,q:2.5,g:.45,a:.001,len:.018});grain(V,t,{type:'lowpass',f:420,q:.9,g:.4,a:.002,len:.04});
   grain(V,t+.075,{type:'highpass',f:2600,q:.8,g:.1,a:.001,len:.015})},
  /* the new fuse: ceramic sliding along the clips, the dry «clack», the contact closing with a crackle */
  fuse(V,t){grain(V,t,{buf:'c',f:2300,q:1.2,g:.22,a:.03,len:.15,shape:'swell'});
   grain(V,t+.17,{type:'highpass',f:2200,q:.8,g:.3,a:.001,len:.022});ping(V,t+.17,{f:3150,g:.04,len:.05,type:'triangle'});grain(V,t+.172,{type:'lowpass',f:300,q:.9,g:.5,a:.002,len:.07});
   grain(V,t+.27,{buf:'c',type:'highpass',f:4000,q:.7,g:.12,a:.005,len:.12});ping(V,t+.27,{f:100,g:.02,len:.14,type:'square',lp:500})},
  /* the oil lantern lifted: the wire bail squeaks, the chimney ticks in its cage, the flame breathes */
  lantern(V,t){ping(V,t,{f:1900,f2:2350,g:.018,len:.12,type:'triangle'});ping(V,t+.15,{f:2300,f2:1950,g:.014,len:.1,type:'triangle'});
   [.05,.11,.2].forEach((d,i)=>grain(V,t+d,{type:'highpass',f:3600+i*400,q:.9,g:.08,a:.001,len:.02}));
   grain(V,t+.02,{type:'lowpass',f:220,f2:520,q:.8,g:.3,a:.03,len:.3});grain(V,t+.1,{type:'lowpass',f:380,q:.7,g:.22,a:.25,len:.9,shape:'swell'})},
  /* paper: a sheet moving through the air, the dry crackle of its fibres, a second small rustle */
  paper(V,t){const r=F.r,v=(a,b)=>a+r()*(b-a);grain(V,t,{f:v(800,1000),f2:v(2300,2900),q:.8,g:.12,a:.05,len:.22,shape:'swell'});
   grain(V,t+.03,{buf:'c',type:'highpass',f:v(1600,2200),q:.7,g:.3,a:.01,len:v(.18,.28),shape:'swell',rate:v(.9,1.2)});
   grain(V,t+v(.24,.3),{buf:'c',f:v(3000,4200),q:1.2,g:.16,a:.01,len:.12,shape:'swell'})},
  /* the lighthouse's logbook: the heavy cover, then two pages turned */
  book(V,t){grain(V,t,{type:'lowpass',f:190,q:.9,g:.55,a:.003,len:.12});grain(V,t,{type:'highpass',f:2200,q:.7,g:.06,a:.002,len:.03});
   [.2,.5].forEach(d=>{grain(V,t+d,{f:700,f2:2200,q:.8,g:.13,a:.06,len:.26,shape:'swell'});grain(V,t+d+.05,{buf:'c',type:'highpass',f:1800,q:.7,g:.22,a:.01,len:.2,shape:'swell'})})},
  /* a photograph slipped out of an envelope (Danae's): a glossy flick, a dry edge */
  print(V,t){grain(V,t,{f:1500,f2:3800,q:1,g:.14,a:.04,len:.16,shape:'swell'});grain(V,t+.15,{type:'highpass',f:3800,q:.8,g:.16,a:.001,len:.02});grain(V,t+.03,{buf:'c',type:'highpass',f:2400,q:.7,g:.12,a:.01,len:.12})},
  /* the phone in his pocket: a motor buzzing against cloth and keys, n pulses (default 2) */
  vibrate(V,t,o){const n=Math.max(1,Math.min(5,+(o&&o.n)||2));
   for(let i=0;i<n;i++){const t0=t+i*.75;ping(V,t0,{f:162+i,g:.07,len:.42,type:'square',lp:780,a:.02,hold:1});ping(V,t0,{f:326,g:.03,len:.42,type:'sawtooth',lp:1300,a:.02,hold:1});
    grain(V,t0,{f:1100,q:3,g:.05,a:.03,len:.42,shape:'swell'})}},
  /* the phone's camera: a quiet focus chirp, then the electronic shutter (a two-part «ka-chk») */
  photo(V,t){ping(V,t,{f:2900,g:.008,len:.04});grain(V,t+.05,{type:'highpass',f:3000,q:.7,g:.28,a:.001,len:.022});grain(V,t+.052,{type:'lowpass',f:700,q:.8,g:.18,a:.002,len:.03});
   grain(V,t+.11,{type:'highpass',f:2400,q:.7,g:.2,a:.001,len:.025})}
 };
 const FGAIN={fuse:1.6,rattle:.35,photo:.5,print:.75};   // matched to the old foley (key, paper, lever: peaks ≈ −22…−15 dB on the sfx bus)
 function foley(k,o){if(!FOLEY[k])return false;F.count[k]=(F.count[k]||0)+1;if(!ready())return false;fBufs();
  const V=voice({x:o&&o.x,g:FGAIN[k]||1});try{FOLEY[k](V,AC.currentTime+.01,o||{})}catch(e){}if(!V.src)vEnd(Object.assign(V,{src:1}));return true}
 function foleyStats(){return {count:Object.assign({},F.count),steps:F.steps,bySurf:Object.assign({},F.bySurf),last:F.last?Object.assign({},F.last):null,
   live:F.live,made:F.made,rev:F.rev,keys:Object.keys(FOLEY),surfaces:Object.keys(STEP),map:Object.assign({},SURF)}}

 /* ---------- public API ---------- */
 function init(){if(AC){if(AC.state!=='running'&&AC.resume)AC.resume().catch(()=>{});return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();build();sync()}catch(e){AC=null;master=null}}
 function set(ch,v){if(!(ch in lv))return null;lv[ch]=clamp(v);applyLevels();save();ui();return lv[ch]}
 function get(ch){return ch in lv?lv[ch]:null}
 function mute(on){sndOn=!on;applyLevels();save();ui();return !sndOn}
 function mood(m){if(m===undefined)return st.mood;st.mood=MOODS.includes(m)?m:null;return st.mood}
 function scene(id){if(id!==undefined){st.scene=id;ambSync()}return st.scene}   // Δ2: the game's place → the ambience bed (crossfade)
 function duck(on,argos){if(on===undefined)return st.duck;st.duck=!!on;st.argos=!!(on&&argos);applyDuck();return st.duck}
 const r3=x=>Math.round(x*1000)/1000,db=x=>x>0?Math.round(20*Math.log10(x)*10)/10:-120;
 function state(){const o={ctx:AC?AC.state:'none',on:sndOn,levels:Object.assign({},lv),defaults:Object.assign({},DEF),
   buses:AC?CH.filter(c=>N.bus[c]):[],master:!!N.master,comp:!!N.comp,duck:st.duck,argos:st.argos,mood:st.mood,scene:st.scene,cue:st.cue,cues:st.cues,gains:{},duckDb:{},eff:{},amb:amb()};
  if(AC){const m=N.master.gain.value*N.mute.gain.value;o.gains.master=r3(N.master.gain.value);o.gains.mute=r3(N.mute.gain.value);
   CH.forEach(c=>{const b=N.bus[c].gain.value,d=N.duck[c].gain.value;o.gains[c]=r3(b);o.duckDb[c]=db(d);o.eff[c]=r3(b*d*m)})}
  return o}

 /* ---------- the mixer panel (#mix) and the header controls (#bSnd mute toggle, #bVol opens the panel) ---------- */
 let lastPrev=0;
 const PREV={master:()=>sfx('key'),amb:()=>cue('preview-amb'),mus:()=>cue('preview-mus'),sfx:()=>sfx('key'),voice:()=>sfx('tick')};
 function ui(){const t='Ήχος: '+(sndOn?'ναι':'όχι');['bSnd','mixMute'].forEach(id=>{const b=$id(id);if(b){b.textContent=t;b.setAttribute('aria-pressed',String(sndOn))}});
  const mx=$id('mix');if(!mx)return;mx.classList.toggle('muted',!sndOn);
  ALL.forEach(c=>{const r=mx.querySelector(`input[data-ch="${c}"]`);if(!r)return;if(+r.value!==lv[c])r.value=lv[c];r.style.setProperty('--p',lv[c]+'%');
   r.setAttribute('aria-valuetext',lv[c]+' στα 100');const out=mx.querySelector(`output[for="${r.id}"]`);if(out)out.textContent=lv[c]})}
 let opener=null;
 const isOpen=()=>{const m=$id('mix');return !!(m&&m.classList.contains('show'))};
 function open(){const m=$id('mix');if(!m||isOpen())return;init();opener=document.activeElement;ui();m.classList.add('show');m.setAttribute('aria-hidden','false');
  const b=$id('bVol');if(b)b.setAttribute('aria-expanded','true');const f=m.querySelector('input[type=range]');if(f)f.focus({preventScroll:true})}
 function close(){const m=$id('mix');if(!m||!isOpen())return;m.classList.remove('show');m.setAttribute('aria-hidden','true');
  const b=$id('bVol');if(b){b.setAttribute('aria-expanded','false')}const o=opener&&document.contains(opener)?opener:b;opener=null;if(o&&o.focus)o.focus({preventScroll:true})}
 function wire(){const m=$id('mix'),bv=$id('bVol');
  if(bv)bv.addEventListener('click',()=>isOpen()?close():open());
  if(m){
   m.addEventListener('pointerdown',()=>init());   // a touch on the panel is a user gesture: the context may start here
   m.addEventListener('click',e=>{if(e.target===m)close()});   // the backdrop
   m.addEventListener('contextmenu',e=>{if(e.target===m){e.preventDefault();close()}});
   const x=$id('mixClose');if(x)x.addEventListener('click',close);
   const mb=$id('mixMute');if(mb)mb.addEventListener('click',()=>{init();mute(sndOn)});
   m.querySelectorAll('input[type=range][data-ch]').forEach(r=>{
    r.addEventListener('input',()=>set(r.dataset.ch,r.value));
    r.addEventListener('change',()=>{const n=performance.now();if(n-lastPrev>250){lastPrev=n;try{PREV[r.dataset.ch]()}catch(e){}}})})}
  // Esc closes the panel before anything else sees it (the close-up and the satchel listen on document); Tab stays inside
  addEventListener('keydown',e=>{if(!isOpen())return;
   if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return}
   if(e.key==='Tab'){const F=[...m.querySelectorAll('button,input')].filter(b=>b.offsetParent);if(!F.length)return;const i=F.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}}
   e.stopImmediatePropagation()},true);   // no game shortcuts (I, keypad digits…) while the mixer is open
  ui();watch()}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',wire);else wire();
 return {ctx:()=>AC,bus:n=>n==='master'?N.master:N.bus[n]||null,channels:CH.slice(),names:Object.assign({},NAME),route:k=>ROUTE[k]||'sfx',
  init,set,get,mute,muted:()=>!sndOn,duck,ducked:()=>st.duck,mood,moods:MOODS.slice(),scene,amb,cue,cues:Object.keys(CUES),ready,state,open,close,isOpen,
  step,surfaceAt,foley,foleyKeys:Object.keys(FOLEY),foleyStats,panOf};
})();

/* legacy entry point: every user gesture that may start the sound calls audio() */
function audio(){SND.init()}
/* sfx(k) — the legacy signature still works; sfx(k,{x}) places the sound in the scene (x 0..800 → pan ±0.6). The Δ3 foley keys
   (door, rattle, keypad, fuse, lantern, paper, book, print, vibrate, photo) and footsteps (SND.step) live inside SND. */
function sfx(k,o){if(SND.foleyKeys.includes(k))return SND.foley(k,o);
 if(!AC||!sndOn||!master)return;const prev=SND_OUT;let pn=null;try{SND_OUT=SND.bus(SND.route(k));const t=AC.currentTime;
 if(o&&typeof o.x==='number'){pn=AC.createStereoPanner();pn.pan.value=SND.panOf(o.x);pn.connect(SND_OUT);SND_OUT=pn;const q=pn;setTimeout(()=>{try{q.disconnect()}catch(e){}},4000)}
 if(k==='beat'){[0,.28,1,1.28].forEach((dt,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=i%2?48:56;g.gain.setValueAtTime(0,t+dt);g.gain.linearRampToValueAtTime(.5,t+dt+.02);g.gain.exponentialRampToValueAtTime(.001,t+dt+.22);o.connect(g);g.connect(SND_OUT);o.start(t+dt);o.stop(t+dt+.25)})}
 if(k==='whisper'){const len=AC.sampleRate*1.6,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/len)*(.5+.5*Math.sin(i/900));
  const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=2600;f.Q.value=3;const g=AC.createGain();g.gain.value=.09;s.connect(f);f.connect(g);g.connect(SND_OUT);s.start()}
 /* the satchel (B4): leather creak + soft thump + brass buckle click; paper = a few dry rustles */
 if(k==='bagopen'||k==='bagclose'){const op=k==='bagopen';
  burst(t+(op?.07:0),.34,{type:'bandpass',f:op?520:440,f2:op?260:300,q:5,g:.16,shape:'creak'});
  burst(t+(op?0:.2),.12,{type:'lowpass',f:220,q:.7,g:.5,shape:'hit'});
  burst(t+(op?.03:.27),.035,{type:'highpass',f:3200,q:.8,g:.14,shape:'hit'});
  const o=AC.createOscillator(),og=AC.createGain(),ct=t+(op?.035:.275);o.type='triangle';o.frequency.setValueAtTime(op?2300:1900,ct);og.gain.setValueAtTime(.05,ct);og.gain.exponentialRampToValueAtTime(.0008,ct+.09);o.connect(og);og.connect(SND_OUT);o.start(ct);o.stop(ct+.1)}
 /* B5 close-ups. whoosh: the camera pushes in (a rising band of air); whooshout: it pulls back */
 if(k==='whoosh'||k==='whooshout'){const i=k==='whoosh';burst(t,.6,{type:'bandpass',f:i?300:1400,f2:i?1600:260,q:1.1,g:.22,shape:'swell'})}
 /* key: a worn brass key — a dry metal click with a tiny ring; buzz: the lock refuses; unlock: a heavy bolt slides */
 if(k==='key'){burst(t,.03,{type:'highpass',f:2400,q:.9,g:.2,shape:'hit'});tone(t,1750+Math.random()*120,.05,.03,'triangle');burst(t+.012,.05,{type:'lowpass',f:500,q:.7,g:.25,shape:'hit'})}
 if(k==='buzz'){tone(t,118,.42,.07,'sawtooth',900);tone(t,123,.42,.05,'square',600)}
 if(k==='unlock'){tone(t,880,.12,.05,'sine');tone(t+.1,1320,.18,.05,'sine');burst(t+.22,.16,{type:'lowpass',f:320,q:1,g:.6,shape:'hit'});burst(t+.3,.5,{type:'bandpass',f:180,f2:90,q:2,g:.35,shape:'creak'});burst(t+.5,.06,{type:'highpass',f:1800,q:.8,g:.12,shape:'hit'})}
 /* lever: a knife switch thrown home; drop: all of them fall back; spark: an arc; hum: the board under load (ΑΡΓΟΣ's 50 Hz → voice bus) */
 if(k==='lever'){burst(t,.05,{type:'bandpass',f:900,q:1.2,g:.3,shape:'hit'});burst(t+.03,.14,{type:'lowpass',f:260,q:.8,g:.45,shape:'hit'});tone(t+.03,2600,.08,.02,'triangle')}
 if(k==='drop'){[0,.07,.15].forEach(d=>burst(t+d,.12,{type:'lowpass',f:340,q:.9,g:.35,shape:'hit'}))}
 if(k==='spark'){burst(t,.45,{type:'highpass',f:2200,q:.6,g:.28,shape:'rustle'});burst(t,.08,{type:'lowpass',f:200,q:1,g:.5,shape:'hit'});tone(t,60,.3,.06,'sawtooth',400)}
 if(k==='hum'){tone(t,50,2.2,.07,'sawtooth',300,true);tone(t,100,2.2,.04,'sine',0,true);tone(t,150,2.2,.015,'sine',0,true)}
 /* crt: a tube warming — the click, the 15 kHz-ish whine (kept low), a thump of static; crtoff: it collapses */
 if(k==='crt'){burst(t,.05,{type:'lowpass',f:400,q:1,g:.4,shape:'hit'});tone(t+.02,7800,.7,.006,'sine');burst(t+.05,.35,{type:'bandpass',f:3000,q:.7,g:.12,shape:'rustle'})}
 if(k==='crtoff'){tone(t,7800,.4,.006,'sine');tone(t,420,.5,.05,'sine',0,false,90);burst(t,.12,{type:'bandpass',f:2000,q:.8,g:.15,shape:'hit'})}
 if(k==='tick'){burst(t,.015,{type:'highpass',f:4000,q:.7,g:.05,shape:'hit'})}
 if(k==='glitch'){burst(t,.09,{type:'bandpass',f:1200+Math.random()*2400,q:3,g:.16,shape:'rustle'});tone(t,200+Math.random()*600,.06,.025,'square')}
 if(k==='shutter'){burst(t,.025,{type:'highpass',f:3000,q:.7,g:.2,shape:'hit'});burst(t+.06,.03,{type:'highpass',f:2400,q:.7,g:.16,shape:'hit'})}
 /* grit: salt and stone dust under a fingertip */
 if(k==='grit'){[0,.11,.2,.34,.43].forEach((d,i)=>burst(t+d,.08+Math.random()*.06,{type:'bandpass',f:1800+i*400,q:2,g:.07,shape:'rustle'}))}
}catch(e){}finally{SND_OUT=prev}}
const sndDest=d=>d||SND_OUT||SND.bus('sfx')||master;
/* a filtered noise burst for the foley above: shape 'hit' (fast decay), 'swell' (smooth rise and fall), 'creak' (grainy swell, filter sweeps f→f2),
   'rustle' (crackly); dest = optional destination node (default: the bus of the sfx being played, else the sfx bus) */
function burst(t0,len,o,dest){
 const n=Math.max(1,Math.floor(AC.sampleRate*len)),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++){const x=i/n,r=Math.random()*2-1;
  d[i]=o.shape==='hit'?r*Math.pow(1-x,4):o.shape==='swell'?r*Math.pow(Math.sin(Math.PI*x),2):o.shape==='creak'?r*Math.sin(Math.PI*x)*(.35+.65*(Math.sin(i/(38+x*30))>.55?1:.15)):r*Math.sin(Math.PI*x)*(Math.random()<.2?1:.3)}
 const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type=o.type;f.frequency.setValueAtTime(o.f,t0);if(o.f2)f.frequency.linearRampToValueAtTime(o.f2,t0+len);f.Q.value=o.q;
 const g=AC.createGain();g.gain.value=o.g;s.connect(f);f.connect(g);g.connect(sndDest(dest));s.start(t0);
}
/* a short tone: frequency f, length len, peak gain g, wave type; lp = optional lowpass; sus = slow attack (a hum); f2 = glide to; dest as above */
function tone(t0,f,len,g,type,lp,sus,f2,dest){
 const o=AC.createOscillator(),a=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+len);
 a.gain.setValueAtTime(0,t0);a.gain.linearRampToValueAtTime(g,t0+(sus?len*.3:.008));a.gain.setValueAtTime(g,t0+(sus?len*.6:.01));a.gain.exponentialRampToValueAtTime(.0005,t0+len);
 let n=o;if(lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);n=fl}
 n.connect(a);a.connect(sndDest(dest));o.start(t0);o.stop(t0+len+.02);
}

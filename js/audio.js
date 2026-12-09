/* Το Σκοτάδι του Φάρου — audio (Δ1): a small Web Audio mixer (classic script; shares the global scope with the other js/ files).
   Graph:  sources → bus[amb|mus|sfx|voice] (level) → duck[ch] → master (level) → compressor/limiter → mute → destination
     amb   — the island, one bed per place (Δ2: sea, wind, rain, the cave's reverb, the lamp's hum, the store's fans; SND.scene(id),
             SND.amb() reports it), the whispers
     mus   — (Δ5) adaptive music: five moods crossfading with the place, the story's moments and the clock, sinking under ΑΡΓΟΣ;
             the verdict stings over the end themes — SND.mood(), SND.moment(name), SND.music() reports it
     sfx   — foley: satchel, paper, keys, levers, the heartbeat… and (Δ3) footsteps per surface, doors, keypad, fuse, lantern,
             logbook, the phone, the camera — positioned in the scene (sfx(k,{x}), SND.step(surface,{x,run}))
     voice — ΑΡΓΟΣ: (Δ4) his 50 Hz signature, the computed glitch at each of his lines, his synthetic metallic voice (and the warm
             mimicked «Μάρκος» sliding into metal), the console's ticks, CRT on/off (never music) — SND.argos.*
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
 const ROUTE={ping:'voice',glitch:'voice',crt:'voice',crtoff:'voice',tick:'voice',sig:'voice',hum:'sfx',whisper:'amb'};   // Δ4: the 1931 board's hum is a human moment (sfx); ΑΡΓΟΣ's 50 Hz is the key 'sig'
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
  ambStart();musBuild();applyDuck();
 }
 /* ---------- Δ2: the island, scene by scene (everything here lands on the amb bus) ----------
   Graph:  bed layers → bed.out (crossfade) → N.ambIn (the judgement draws the world back) → bus amb → duck → master…
   One bed per place: title | harbor | tower | inside | store | lamp | beach | cave | end (Ε2 lamp: wind on the glass, the sea far below, iron creaks, the clockwork while lit). SND.scene(id) names the game's place; the bed that sounds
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
 const A_={beds:[],cur:null,timer:0,rain:.1,judge:false,lit:false,seq:0,xfEnd:0,events:0,under:0,white:null,white2:null,brown:null,ir:null};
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
 function hum(B,dest,k){const g=layer(B,'hum',0,dest);B.hum={g,k,on:false};B.humMk=()=>humMk(B,g)}   // ΣΤ3: its oscillators start only once the lamp is lit (none running at gain 0)
 function humMk(B,g){B.hum.on=true;const am=AC.createGain(),lp=AC.createBiquadFilter();am.gain.value=.85;lp.type='lowpass';lp.frequency.value=700;lp.connect(am);am.connect(g);
  [[60,'sine',.55],[120,'sine',.32],[180,'triangle',.12],[240,'sawtooth',.04]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);o.start();B.nodes.push(o,og)});
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.125;lg.gain.value=.15;lfo.connect(lg);lg.connect(am.gain);lfo.start();
  const s=loopSrc(A_.white,null),bp=AC.createBiquadFilter(),ng=AC.createGain();bp.type='bandpass';bp.frequency.value=330;bp.Q.value=7;ng.gain.value=.12;s.connect(bp);bp.connect(ng);ng.connect(am);
  B.nodes.push(am,lp,lfo,lg,s,bp,ng)}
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
 /* Ε1 the store: the racks' mains hum (50 Hz, the island's grid — ΑΡΓΟΣ's own 50 Hz signature stays on the voice bus) */
 function mains(B,dest,g){const x=layer(B,'mains',g,dest),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.connect(x);B.nodes.push(lp);
  [[50,'sine',.55],[100,'sine',.35],[150,'triangle',.14],[250,'sawtooth',.035]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);o.start();B.nodes.push(o,og)})}
 /* relays and drive heads: dry ticks in a pattern that repeats exactly, for ever (the never-changing rhythm of the LEDs) */
 function relays(B,dest){const x=layer(B,'relay',1,dest),PAT=[.42,.18,.9,.42,.18,1.3],PN=[-.35,.3,-.1,.4,-.3,.15];let k=0;
  B.ev.push({next:AC.currentTime+.3,fn(t){if(sndOn){const s=AC.createBufferSource(),hp=AC.createBiquadFilter(),g=AC.createGain(),p=pan(PN[k%PN.length]);
    s.buffer=A_.white;hp.type='highpass';hp.frequency.value=k%3?3200:2100;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k%3?.05:.08,t+.001);g.gain.exponentialRampToValueAtTime(.0004,t+.014);
    s.connect(hp);hp.connect(g);g.connect(p);p.connect(x);s.start(t,(k*.37)%3,.02);s.onended=()=>{try{p.disconnect()}catch(e){}};A_.events++}
   return t+PAT[k++%PAT.length]}})}
 /* a breath under the floor, out of step with the fans: rare and very faint (Ε4 begins down there — nothing is revealed here) */
 function breathAt(t,dest,k){const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=A_.white;s.loop=true;
  bp.type='bandpass';bp.Q.value=1.3;bp.frequency.setValueAtTime(380,t);bp.frequency.linearRampToValueAtTime(560,t+1.1);bp.frequency.linearRampToValueAtTime(330,t+2.9);lp.type='lowpass';lp.frequency.value=900;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*k,t+1.05);g.gain.linearRampToValueAtTime(.12*k,t+1.25);g.gain.linearRampToValueAtTime(.7*k,t+1.55);g.gain.linearRampToValueAtTime(0,t+3);
  s.connect(bp);bp.connect(lp);lp.connect(g);g.connect(dest);s.start(t,Math.random()*3);s.stop(t+3.1);s.onended=()=>{try{g.disconnect()}catch(e){}};A_.under++;A_.events++}
 /* Ε4: once the screen has shown his pulse (S.f.vitals) the breath under the floor is plainly a man's — an inhale through the
    nose with a small catch, a longer exhale with a little voice in it — every few seconds, out of step with the fans */
 function humanBreath(t,dest,k){const a=AC.createBufferSource(),bi=AC.createBiquadFilter(),be=AC.createBiquadFilter(),gi=AC.createGain(),ge=AC.createGain(),lp=AC.createBiquadFilter();
  a.buffer=A_.white;a.loop=true;lp.type='lowpass';lp.frequency.value=2400;
  bi.type='bandpass';bi.Q.value=1.4;bi.frequency.setValueAtTime(1050,t);bi.frequency.linearRampToValueAtTime(1500,t+.85);
  gi.gain.setValueAtTime(0,t);gi.gain.linearRampToValueAtTime(.42*k,t+.55);gi.gain.linearRampToValueAtTime(.12*k,t+.66);gi.gain.linearRampToValueAtTime(.38*k,t+.82);gi.gain.linearRampToValueAtTime(0,t+.98);   // the catch
  be.type='bandpass';be.Q.value=.9;be.frequency.setValueAtTime(680,t+1.15);be.frequency.linearRampToValueAtTime(360,t+2.9);
  ge.gain.setValueAtTime(0,t+1.1);ge.gain.linearRampToValueAtTime(.62*k,t+1.4);ge.gain.linearRampToValueAtTime(.18*k,t+2.5);ge.gain.linearRampToValueAtTime(0,t+3);
  const v=AC.createOscillator(),vg=AC.createGain(),vl=AC.createBiquadFilter();v.type='triangle';v.frequency.setValueAtTime(112,t+1.15);v.frequency.linearRampToValueAtTime(96,t+2.6);   // a little voice in the sigh
  vl.type='lowpass';vl.frequency.value=380;vg.gain.setValueAtTime(0,t+1.15);vg.gain.linearRampToValueAtTime(.05*k,t+1.5);vg.gain.linearRampToValueAtTime(0,t+2.7);
  a.connect(bi);bi.connect(gi);gi.connect(lp);a.connect(be);be.connect(ge);ge.connect(lp);v.connect(vl);vl.connect(vg);vg.connect(lp);lp.connect(dest);
  a.start(t,Math.random()*3);a.stop(t+3.1);v.start(t+1.1);v.stop(t+2.8);a.onended=()=>{try{lp.disconnect()}catch(e){}};A_.under++;A_.human=(A_.human||0)+1;A_.events++}
 const vitals=()=>typeof S!=='undefined'&&S&&S.f&&S.f.vitals;
 function under(B,dest){const x=layer(B,'under',1,dest),r=B.r;B.under=x;
  B.ev.push({next:AC.currentTime+(vitals()?between(r,2,4):between(r,28,45)),fn(t){if(sndOn){if(vitals())humanBreath(t,x,.05);else breathAt(t,x,.03)}return t+(vitals()?between(r,4.6,7.2):between(r,70,130))}})}
 /* Ε4 the vault: the fluorescent tube's 100 Hz buzz with its rattle, the cell's maglock humming, the core's relays, the fans above
    through the duct, and the man breathing behind the glass — close, dry, human */
 function tube(B,dest,g){const x=layer(B,'tube',g,dest),lp=AC.createBiquadFilter(),am=AC.createGain();lp.type='bandpass';lp.frequency.value=1200;lp.Q.value=.6;am.gain.value=.7;lp.connect(am);am.connect(x);B.nodes.push(lp,am);
  [[100,'sawtooth',.5],[200,'square',.12],[300,'sawtooth',.08]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);o.start();B.nodes.push(o,og)});
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.089;lg.gain.value=.25;lfo.connect(lg);lg.connect(am.gain);lfo.start();B.nodes.push(lfo,lg)}
 function cellHum(B,dest,g){const x=layer(B,'maglock',g,dest);[[120,'sine',.6],[240,'sine',.18],[361,'triangle',.05]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(x);o.start();B.nodes.push(o,og)})}
 /* Ε4γ: a man's cough — a short breath in, then a dry burst with a voiced onset (the vocal folds slamming open: a low, falling
    buzz under a noisy «hk» through the chest), a smaller second one. Behind the store's racks it comes muffled through the floor
    (low-passed, quiet, towards the hatch) and can pass for a fan that stuttered; in the vault it is close and plain. No samples. */
 function humanCough(t,dest,k,cut){const out=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut||2600;lp.Q.value=.5;out.gain.value=k;lp.connect(out);out.connect(dest);
  const a=AC.createBufferSource(),ab=AC.createBiquadFilter(),ag=AC.createGain();a.buffer=A_.white;ab.type='bandpass';ab.Q.value=1.2;   // the breath in
  ab.frequency.setValueAtTime(1300,t);ab.frequency.linearRampToValueAtTime(1800,t+.3);ag.gain.setValueAtTime(0,t);ag.gain.linearRampToValueAtTime(.22,t+.22);ag.gain.linearRampToValueAtTime(0,t+.34);
  a.connect(ab);ab.connect(ag);ag.connect(lp);a.start(t,Math.random()*2,.4);
  [[.42,1],[.76,.6]].forEach(([d,v])=>{const c=t+d;
   const n=AC.createBufferSource(),b1=AC.createBiquadFilter(),b2=AC.createBiquadFilter(),g=AC.createGain();n.buffer=A_.white;
   b1.type='bandpass';b1.Q.value=.9;b1.frequency.setValueAtTime(980,c);b1.frequency.exponentialRampToValueAtTime(520,c+.2);
   b2.type='peaking';b2.frequency.value=2300;b2.gain.value=6;b2.Q.value=1.4;
   g.gain.setValueAtTime(0,c);g.gain.linearRampToValueAtTime(v,c+.012);g.gain.exponentialRampToValueAtTime(.25*v,c+.09);g.gain.exponentialRampToValueAtTime(.001,c+.24);
   n.connect(b1);b1.connect(b2);b2.connect(g);g.connect(lp);n.start(c,Math.random()*2,.28);
   const o=AC.createOscillator(),of=AC.createBiquadFilter(),og=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(165,c);o.frequency.exponentialRampToValueAtTime(105,c+.16);
   of.type='bandpass';of.frequency.value=620;of.Q.value=1.6;og.gain.setValueAtTime(0,c);og.gain.linearRampToValueAtTime(.32*v,c+.008);og.gain.exponentialRampToValueAtTime(.001,c+.15);
   o.connect(of);of.connect(og);og.connect(lp);o.start(c);o.stop(c+.18)});
  setTimeout(()=>{try{out.disconnect()}catch(e){}},(t-AC.currentTime+1.6)*1000);A_.cough=(A_.cough||0)+1;A_.events++}
 function cellBreath(B,dest){const x=layer(B,'breath',1,dest),r=B.r;B.ev.push({next:AC.currentTime+between(r,.8,2),fn(t){if(sndOn)humanBreath(t,x,.11);return t+between(r,4.4,6.2)}})}

 /* Ε2 the lamp room: the iron lantern working in the wind — long creaks of the frame, a dry tick of metal cooling (sparse) */
 function metal(B,dest){const r=B.r;B.ev.push({next:AC.currentTime+between(r,1.5,4),fn(t){if(sndOn){const p=pan(between(r,-.8,.8));p.connect(dest);
   if(r()<.55)burst(t,between(r,.5,1.1),{type:'bandpass',f:between(r,700,1300),f2:between(r,480,800),q:9,g:between(r,.03,.05),shape:'creak'},p);
   else{burst(t,.03,{type:'highpass',f:between(r,2600,3800),q:.8,g:.06,shape:'hit'},p);tone(t,between(r,1800,2600),.25,.012,'triangle',0,false,0,p)}
   setTimeout(()=>{try{p.disconnect()}catch(e){}},(t-AC.currentTime+2.5)*1000);A_.events++}
   return t+between(r,3,9)}})}
 /* Ε2: the 1931 clockwork while the lens turns (S.f.lit): the escapement's tick every half second, a gear's groan every 8 s */
 function clockwork(B,dest){let k=0;B.ev.push({next:AC.currentTime+.2,fn(t){if(sndOn&&A_.lit){burst(t,.012,{type:'highpass',f:k%2?2900:2300,q:.9,g:.05,shape:'hit'},dest);
   if(k%16===0)burst(t,.3,{type:'bandpass',f:240,f2:200,q:4,g:.05,shape:'creak'},dest);k++;A_.events++}return t+.5}})}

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
  store(B){const wood=AC.createBiquadFilter();wood.type='lowpass';wood.frequency.value=420;wood.connect(B.out);B.nodes.push(wood);   // Ε1: the sea through boards
   swell(B,wood,.05,90);const sea=layer(B,'sea',1,wood);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,6,9),att:between(r,1.5,2.4),g:between(r,.06,.09),f0:110,f1:between(r,320,420),pan0:a*.5,pan1:b*.5,s:[3,5],l:[7,12]}});
   wind(B,B.out,{g:.014,broad:560,whistle:[1240,1870],q:20,wh:.55});   // through the gaps between the boards
   fans(B,B.out,.05);mains(B,B.out,.022);relays(B,B.out);under(B,B.out);hum(B,B.out,.25);rain(B,B.out,'glass',.04)},
  vault(B){const steel=AC.createBiquadFilter();steel.type='lowpass';steel.frequency.value=300;steel.connect(B.out);B.nodes.push(steel);   // Ε4: under the store, under the ground
   swell(B,steel,.03,70);fans(B,steel,.05);tube(B,B.out,.016);cellHum(B,B.out,.012);mains(B,B.out,.016);relays(B,B.out);cellBreath(B,B.out)},
  lamp(B){const far=AC.createBiquadFilter();far.type='lowpass';far.frequency.value=520;far.connect(B.out);B.nodes.push(far);   // Ε2: the sea a hundred feet below, through glass
   swell(B,far,.05,90);const sea=layer(B,'sea',1,far);
   waves(B,sea,r=>{const[a,b]=side(r);return {dur:between(r,7,11),att:between(r,1.5,2.6),g:between(r,.06,.1),q:.6,f0:150,f1:between(r,500,800),hiss:1500,hissG:.01,pan0:a,pan1:b,s:[3,5],l:[7,12]}});
   wind(B,B.out,{g:.04,broad:620,whistle:[1180,1760,2350],q:18,wh:1.1});   // the wind whistling on the panes and the bronze astragals
   metal(B,layer(B,'metal',1));clockwork(B,layer(B,'clock',1));hum(B,B.out,1.2);rain(B,B.out,'glass',.075)},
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
 const TRIM={harbor:2.2,inside:1.5,cave:3.5,title:1.2,end:1.3,store:1.4,lamp:1.5,vault:1.6};   // bed loudness, matched by ear-ish (RMS on the amb bus ≈ −27…−30 dBFS, peaks under the limiter)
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
   if(B.hum){if(A_.lit&&!B.hum.on)B.humMk();tgt(B.hum.g.gain,A_.lit?.05*B.hum.k:0,.7)}
   if(B.fan){const near=B.id==='store'||B.id==='vault'?1:Math.max(0,1-Math.abs(heroX-660)/420),off=typeof S!=='undefined'&&S&&S.f&&S.f.argos==='kill';tgt(B.fan.g.gain,off?0:B.fan.base*(.55+.9*Math.round(near*20)/20),.8)}})}   // Ε1: inside the store, full; shut down, silent
 function ambStart(){noiseBufs();N.ambIn=AC.createGain();N.ambIn.gain.value=1;N.ambIn.connect(N.bus.amb);ambSync();A_.timer=setInterval(()=>{try{ambTick()}catch(e){}},AMB_MS)}
 /* tests / tools: what the island sounds like now */
 function amb(){const o={scene:A_.cur?A_.cur.id:null,want:AC?wantAmb():null,places:PLACES.slice(),beds:[],xf:false,rain:Math.round(A_.rain*1000)/1000,rainGain:0,hum:false,humGain:0,
   convolver:!!(A_.cur&&A_.cur.conv),judge:A_.judge,judgeGain:0,lit:A_.lit,events:A_.events,waves:A_.cur?A_.cur.waves:0,under:A_.under,human:A_.human||0,cough:A_.cough||0};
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

 /* ---------- Δ5: adaptive music (the music bus) ----------
   Graph:  notes → mood group[calm|mystery|horror|drama|happy] (crossfade) → MM.hush (ΑΡΓΟΣ / the silence before a revelation)
           → MM.tone (lowpass: opens with the clock) → MM.lvl (level: +5 dB from 02:10 to 03:40) → bus mus → duck → master…
   Generative and seeded (one PRNG per mood), scheduled with a look-ahead timer like the island's beds; every note is a «voice»
   that frees its nodes when its sources end (MM.live counts them, MAXV caps them). Material (all synthesised, D as the centre):
     calm    — open fifths in the pad (no third), a sparse D-Dorian lyre (Karplus–Strong) phrase, much space between
     mystery — low bowed tones, glassy harmonics far apart (A, E, B♭, E♭: nothing resolves), a bowed tritone now and then
     horror  — a low cluster that rubs a minor second (D–E♭ over A), sul-ponticello scrapes of bowed noise, irregular low pulses,
               a bowed D that sags a semitone — psychological, never a jump-scare
     drama   — a heartbeat ostinato (52 → 82 bpm with the clock), a bowed line climbing D–F–G–A–B♭, a low open fifth
     happy   — the major third, kept for the good moments (the lamp relit, «Καθαρή συνείδηση»): D–F♯–A lyre arpeggios over D–A–F♯
   Which mood (musWant): the title → mystery; the end card → its verdict (clean happy, forgiven calm, lost drama — under the
   verdict stings 'end-*'); the conscience's judgement → drama; a story moment (SND.moment / SND.mood(m,{hold})) for its hold;
   else the place: harbor/tower/inside mystery, beach calm, the cave horror until Nikos is found; from 03:15 (S.t ≥ 195) the
   open air turns to drama, after 03:40 (S.f.late) everything is drama at full intensity; once the lamp is lit the island is calm
   (ΑΡΓΟΣ's room stays mystery unless he was shut down). A change crossfades in 2–4 s, equal power (sin/cos, as linear segments
   from the value computed here, not read back from the param). §5.7: ΑΡΓΟΣ never gets music — while his line is on screen the
   music sinks to −24 dB; a revelation opens with 0.8–1.6 s of near silence (−34 dB), then the new mood comes in. */
 const MUS_MS=200,MLOOK=1.2,MAXV=40,HUSH_ARGOS=.06,HUSH_GAP=.02,PRESS=195;
 const MM={groups:{},cur:null,target:null,why:'',xf:{t0:0,d:0,from:null,to:null},timer:0,live:0,made:0,notes:0,I:0,ov:null,gapUntil:0,nextXf:0,
   hush:null,tone:null,lvl:null,hushV:1,switches:0,vs:new Set()};
 const wall=()=>performance.now()/1000;
 const SS=()=>typeof S!=='undefined'&&S?S:null;
 /* the story's moments: the mood, how long it holds (s), the silence before it (s), the crossfade (s) */
 const MOM={vault:{m:'horror',hold:70,gap:1.4,xf:3},mirror:{m:'drama',hold:60,gap:.9,xf:2.5},reveal:{m:'horror',hold:35,gap:1.6,xf:2.5},argos:{m:'horror',hold:30,gap:0,xf:2.5},threat:{m:'horror',hold:45,gap:1.2,xf:2.5},
   call:{m:'mystery',hold:40,gap:.8,xf:3},lit:{m:'happy',hold:50,gap:1.2,xf:3.5},late:{m:'drama',hold:60,gap:1.5,xf:2.5},report:{m:'drama',hold:90,gap:0,xf:3}};
 /* a voice: its own gain (and pan) into dest; freed when its last source ends */
 function mv(dest,g,pv){const V={src:0,n:[],s:[],out:AC.createGain(),done:false};V.out.gain.value=g;
  if(pv){const p=AC.createStereoPanner();p.pan.value=pv;V.out.connect(p);p.connect(dest);V.n.push(p)}else V.out.connect(dest);
  MM.live++;MM.made++;MM.notes++;MM.vs.add(V);return V}
 function mvEnd(V){if(--V.src>0||V.done)return;V.done=true;MM.live--;MM.vs.delete(V);V.n.forEach(x=>{try{x.disconnect()}catch(e){}});try{V.out.disconnect()}catch(e){}V.n.length=0;V.s.length=0}
 function mvSrc(V,s,t,end){V.src++;V.n.push(s);V.s.push(s);s.onended=()=>mvEnd(V);s.start(t);s.stop(end)}
 const full=()=>MM.live>=MAXV;
 /* the instruments */
 function iPluck(d,t,f,g,pv){if(full())return;const V=mv(d,g,pv),s=AC.createBufferSource(),lp=AC.createBiquadFilter(),e=AC.createGain();s.buffer=ksBuf(f,3.2);
  lp.type='lowpass';lp.frequency.value=Math.min(4800,f*6);e.gain.setValueAtTime(1,t);e.gain.setTargetAtTime(0,t+1.9,.3);s.connect(lp);lp.connect(e);e.connect(V.out);V.n.push(lp,e);mvSrc(V,s,t,t+3.1)}
 function iBow(d,t,f,dur,g,o){if(full())return;o=o||{};const V=mv(d,g,o.pan),a=AC.createOscillator(),b=AC.createOscillator(),lp=AC.createBiquadFilter(),e=AC.createGain(),vib=AC.createOscillator(),vg=AC.createGain();
  a.type='sawtooth';b.type='sawtooth';a.frequency.setValueAtTime(f,t);b.frequency.setValueAtTime(f*1.004,t);
  if(o.to){[a,b].forEach((x,i)=>{const k=i?1.004:1;x.frequency.setValueAtTime(f*k,t+dur*.45);x.frequency.exponentialRampToValueAtTime(o.to*k,t+dur*.85)})}   // the bowed note sags
  lp.type='lowpass';lp.frequency.value=o.cut||f*4;lp.Q.value=.7;vib.frequency.value=4.3+Math.random()*.6;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.005,t+dur*.5);
  vib.connect(vg);vg.connect(a.frequency);vg.connect(b.frequency);
  const at=Math.min(dur*.5,o.att||Math.min(2.5,dur*.35));e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+at);e.gain.setValueAtTime(1,t+Math.max(at,dur*.62));e.gain.linearRampToValueAtTime(0,t+dur);
  a.connect(lp);b.connect(lp);lp.connect(e);e.connect(V.out);V.n.push(lp,e,vg);[a,b,vib].forEach(x=>mvSrc(V,x,t,t+dur+.05))}
 function iPad(d,t,fs,dur,g,o){if(full())return;o=o||{};const V=mv(d,g,0),lp=AC.createBiquadFilter(),e=AC.createGain();lp.type='lowpass';lp.frequency.value=o.cut||900;
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+dur*.35);e.gain.setValueAtTime(1,t+dur*.6);e.gain.linearRampToValueAtTime(0,t+dur);lp.connect(e);e.connect(V.out);V.n.push(lp,e);
  fs.forEach((f,i)=>[-1,1].forEach(s=>{const x=AC.createOscillator();x.type=(o.types&&o.types[i])||'triangle';x.frequency.value=f*(1+s*(o.det||.0025));x.connect(lp);mvSrc(V,x,t,t+dur+.05)}))}
 /* glass: a soft sine with two faint upper partials, a long ring */
 function iGlass(d,t,f,dur,g,pv){if(full())return;const V=mv(d,g,pv),e=AC.createGain();e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+.25);e.gain.setTargetAtTime(0,t+.3,dur/4.5);e.connect(V.out);V.n.push(e);
  [[1,1],[2.003,.3],[3.01,.12]].forEach(([k,v])=>{const x=AC.createOscillator(),xg=AC.createGain();x.frequency.value=f*k;xg.gain.value=v;x.connect(xg);xg.connect(e);V.n.push(xg);mvSrc(V,x,t,t+dur)})}
 /* a low pulse (a heartbeat's half): a sine falling into its pitch, felt more than heard */
 function iThump(d,t,f,g){if(full())return;const V=mv(d,g,0),x=AC.createOscillator(),e=AC.createGain();x.frequency.setValueAtTime(f*1.9,t);x.frequency.exponentialRampToValueAtTime(f,t+.09);
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+.012);e.gain.setTargetAtTime(0,t+.02,.09);x.connect(e);e.connect(V.out);V.n.push(e);mvSrc(V,x,t,t+.6)}
 /* a scrape: bowed noise near the bridge — a narrow band that drifts down, a trembling bow pressure */
 function iScrape(d,t,dur,g,f,pv){if(full())return;const V=mv(d,g,pv),s=AC.createBufferSource(),bp=AC.createBiquadFilter(),hp=AC.createBiquadFilter(),e=AC.createGain(),tr=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();
  s.buffer=A_.white;s.loop=true;bp.type='bandpass';bp.Q.value=9;bp.frequency.setValueAtTime(f,t);bp.frequency.exponentialRampToValueAtTime(f*.78,t+dur);hp.type='highpass';hp.frequency.value=900;
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+dur*.45);e.gain.linearRampToValueAtTime(0,t+dur);tr.gain.value=.7;lfo.frequency.value=7+Math.random()*4;lg.gain.value=.3;lfo.connect(lg);lg.connect(tr.gain);
  s.connect(bp);bp.connect(hp);hp.connect(tr);tr.connect(e);e.connect(V.out);V.n.push(bp,hp,e,tr,lg);mvSrc(V,s,t,t+dur+.02);mvSrc(V,lfo,t,t+dur+.02)}
 /* the moods: event streams {next, first, fn(t, I) → next t}; I = intensity 0..1 */
 const MUSE={
  calm(G){const r=G.r,d=G.g;let k=0;const PADS=[[50,57],[43,50,57],[50,57,64],[45,52]];
   return [{fn(t,I){iPad(d,t,PADS[k++%PADS.length].map(Hz),13,.04,{cut:650+500*I});return t+between(r,8.5,11)}},
    {first:1.5,fn(t,I){const SC=[62,64,67,69,72,74];let i=Math.floor(r()*SC.length),x=t;const n=2+Math.floor(r()*3+I*1.5);
      for(let j=0;j<n;j++){iPluck(d,x,Hz(SC[i]),.065*(j?.85:1),between(r,-.35,.35));i=Math.max(0,Math.min(SC.length-1,i+(r()<.5?-1:1)*(r()<.7?1:2)));x+=between(r,.45,.85)}
      return x+between(r,4.5,9)*(1-.4*I)}}]},
  mystery(G){const r=G.r,d=G.g;let k=0;const LOW=[38,33,34,38,31],GL=[81,88,82,75,87];
   return [{fn(t,I){iBow(d,t,Hz(LOW[k++%LOW.length]),between(r,9,12),.05,{cut:260+200*I});return t+between(r,7,11)}},
    {first:1,fn(t,I){if(r()<.75)iGlass(d,t,Hz(GL[Math.floor(r()*GL.length)]),3.5,.03,between(r,-.7,.7));return t+between(r,2.5,7)*(1-.35*I)}},
    {first:8,fn(t,I){iBow(d,t,Hz(50),7,.022,{cut:700,pan:-.3});iBow(d,t+1.2,Hz(56),6,.018,{cut:700,pan:.3});return t+between(r,18,26)}}]},   // D against G♯: the tritone
  horror(G){const r=G.r,d=G.g;
   return [{fn(t,I){iPad(d,t,[Hz(38),Hz(39),Hz(33)],13,.032,{cut:200+220*I,types:['triangle','sawtooth','triangle'],det:.004});return t+between(r,9,11)}},
    {first:2,fn(t,I){iScrape(d,t,between(r,2.5,5),.035,between(r,1400,3200),between(r,-.8,.8));return t+between(r,4,10)*(1-.4*I)}},
    {first:1,fn(t,I){iThump(d,t,between(r,40,48),.15);if(r()<.35)iThump(d,t+between(r,.25,.45),42,.09);return t+between(r,1.3,4.2)*(1-.35*I)}},
    {first:6,fn(t,I){iBow(d,t,Hz(50),8,.03,{to:Hz(49),cut:500,pan:between(r,-.4,.4)});return t+between(r,12,20)}}]},
  drama(G){const r=G.r,d=G.g;let k=0;const LINE=[50,53,55,57,58,57,55,53];
   return [{fn(t,I){iThump(d,t,46,.15);iThump(d,t+.27,43,.095);return t+60/(52+30*I)}},
    {first:1.5,fn(t,I){const m=LINE[k++%LINE.length];iBow(d,t,Hz(m),5.5,.03,{cut:600+1000*I});if(I>.5)iBow(d,t,Hz(m-12),5.5,.018,{cut:400});return t+between(r,4.5,6)*(1-.3*I)}},
    {fn(t,I){iPad(d,t,[Hz(38),Hz(45)],12,.028,{cut:300+200*I});return t+10}}]},
  happy(G){const r=G.r,d=G.g;
   return [{fn(t){iPad(d,t,[Hz(50),Hz(57),Hz(66)],12,.045,{cut:1200});return t+9}},
    {first:.8,fn(t){const A=[62,66,69,74].concat(r()<.5?[76]:[78,76]);A.forEach((m,i)=>iPluck(d,t+i*.4,Hz(m),.085*(1-i*.06),i%2?.25:-.25));return t+between(r,5,8)}},
    {first:.3,fn(t){iBow(d,t,Hz(38),11,.03,{cut:400});return t+12}}]}
 };
 /* the crossfade: each group's gain follows a sin (in) / cos (out) curve from the value it has now */
 function gv(G,t){if(!G.d||t>=G.t0+G.d)return G.b;if(t<=G.t0)return G.a;const p=(t-G.t0)/G.d;
  return G.b>=G.a?G.a+(G.b-G.a)*Math.sin(p*Math.PI/2):G.b+(G.a-G.b)*Math.cos(p*Math.PI/2)}
 function fadeTo(G,v,d){const now=AC.currentTime,c=gv(G,now);G.a=c;G.b=v;G.t0=now;G.d=d;const p=G.g.gain;
  try{p.cancelScheduledValues(now);p.setValueAtTime(c,now);for(let i=1;i<=12;i++){const t=now+d*i/12;p.linearRampToValueAtTime(gv(G,t),t)}}catch(e){p.value=v}}
 function musSwitch(m,d){const now=AC.currentTime;MM.xf={t0:now,d,from:MM.cur,to:m};MM.cur=m;MM.switches++;
  MOODS.forEach(k=>{const G=MM.groups[k],v=k===m?1:0;if(Math.abs(G.b-v)<1e-4&&Math.abs(gv(G,now)-v)<1e-4)return;fadeTo(G,v,d);if(v)G.ev.forEach(e=>{e.next=0})})}
 function sceneMood(id){const s=SS(),f=(s&&s.f)||{},t=s?s.t:130;
  if(id==='cave')return f.lit?'calm':f.metN?'mystery':'horror';
  if(id==='store')return f.late?'drama':f.argos==='kill'?'mystery':'horror';   // Ε1: ΑΡΓΟΣ's own room
  if(id==='vault')return f.mk?'drama':'horror';   // Ε4: the cell; drama once Aris has decided
  if(f.lit)return id==='inside'&&f.argos!=='kill'?'mystery':'calm';
  if(f.late||(t>=PRESS&&id!=='inside'))return 'drama';
  return {beach:'calm'}[id]||'mystery'}
 function musWant(){if(document.querySelector('#start.show')){MM.ov=null;return ['mystery','title']}
  const s=SS();if(document.querySelector('#end.show')){const v=s&&s.f&&s.f.verdict;return [{clean:'happy',forgiven:'calm',lost:'drama'}[v]||'calm','end']}
  const sg=$id('stage');if(sg&&sg.classList.contains('judge'))return ['drama','judge'];
  if(MM.ov&&wall()<MM.ov.until)return [MM.ov.mood,'moment:'+MM.ov.name];
  const id=st.scene||(s&&s.scene);return [sceneMood(BEDS[id]?id:'harbor'),'scene:'+(id||'harbor')]}
 function musI(why){const s=SS();if(why==='title')return .1;if(why==='end')return .25;if(!s||!s.f)return 0;if(s.f.late)return 1;if(s.f.lit)return .15;
  const I=Math.max(0,Math.min(1,(s.t-130)/90));return why==='judge'?Math.max(.6,I):I}
 function musTick(){if(!AC||!MM.hush)return;const now=AC.currentTime,w=wall();if(MM.ov&&w>=MM.ov.until)MM.ov=null;
  const[m,why]=musWant();MM.target=m;st.mood=m;MM.why=why;const gap=w<MM.gapUntil;
  if(m!==MM.cur&&!gap){musSwitch(m,MM.cur?(MM.nextXf||(why==='end'?3.5:3)):2.5);MM.nextXf=0}
  const I=musI(why);MM.I=I;tgt(MM.tone.frequency,Math.round(1500+4500*I),1.2);tgt(MM.lvl.gain,r3(Math.pow(10,(-2.5+5*I)/20)),1.5);
  const hv=gap?HUSH_GAP:st.argos?HUSH_ARGOS:1;if(hv!==MM.hushV){MM.hushV=hv;ramp(MM.hush.gain,hv,hv<1?(gap?.08:.12):.6)}
  if(!sndOn||AC.state!=='running')return;
  const H=now+MLOOK;MOODS.forEach(k=>{const G=MM.groups[k];if(Math.max(gv(G,now),G.b)<.003)return;
   G.ev.forEach(e=>{let n=0;if(e.next<now-.5)e.next=now+.03+(e.first||0);while(e.next<H&&n++<12){try{e.next=e.fn(Math.max(e.next,now+.02),I)}catch(err){e.next=H+1}}})})}
 function musBuild(){MM.hush=AC.createGain();MM.tone=AC.createBiquadFilter();MM.lvl=AC.createGain();MM.tone.type='lowpass';MM.tone.frequency.value=1500;MM.tone.Q.value=.5;MM.lvl.gain.value=.75;
  MM.hush.connect(MM.tone);MM.tone.connect(MM.lvl);MM.lvl.connect(N.bus.mus);
  MOODS.forEach(m=>{const g=AC.createGain();g.gain.value=0;g.connect(MM.hush);const G=MM.groups[m]={id:m,g,a:0,b:0,t0:0,d:0,r:rng(hash('mus-'+m)+((Date.now()/1000)|0))};G.ev=MUSE[m](G);G.ev.forEach(e=>{e.next=0})});
  MM.timer=setInterval(()=>{try{musTick()}catch(e){}},MUS_MS);musTick()}
 /* every music voice stops now (the mute) */
 function musStop(){if(!AC)return;const now=AC.currentTime;MM.vs.forEach(V=>{try{V.out.gain.cancelScheduledValues(now);V.out.gain.setTargetAtTime(0,now,.01)}catch(e){}V.s.forEach(s=>{try{s.stop(now+.06)}catch(e){}})});
  MOODS.forEach(k=>{const G=MM.groups[k];if(G)G.ev.forEach(e=>{e.next=0})})}
 /* a story moment (or a mood held for o.hold seconds; mood(null) gives the music back to the place) */
 function moment(name){const M_=MOM[name]||(MOODS.includes(name)?{m:name,hold:30,gap:0,xf:3}:null);if(!M_)return false;
  MM.ov={name,mood:M_.m,until:wall()+M_.gap+M_.hold};if(M_.gap)MM.gapUntil=wall()+M_.gap;MM.nextXf=M_.xf;musTick();return true}
 /* the «Μουσική» slider: a short phrase of the mood that plays now (straight on the bus) */
 function musPreview(t){const d=N.bus.mus,m=MM.cur||MM.target||'calm';
  if(m==='happy')[62,66,69].forEach((x,i)=>iPluck(d,t+i*.3,Hz(x),.16,0));
  else if(m==='horror'){iPad(d,t,[Hz(38),Hz(39)],2.2,.07,{cut:300});iThump(d,t+.2,44,.35)}
  else if(m==='drama'){iThump(d,t,46,.4);iThump(d,t+.27,43,.26);iBow(d,t+.1,Hz(53),1.8,.05,{cut:900,att:.3})}
  else if(m==='mystery'){iGlass(d,t,Hz(81),1.8,.05,.2);iBow(d,t,Hz(38),2,.06,{cut:320,att:.4})}
  else{iPluck(d,t,Hz(69),.18,0);iPluck(d,t+.22,Hz(74),.14,0)}}
 function musState(){const now=AC?AC.currentTime:0,o={cur:MM.cur,target:MM.target,why:MM.why,xf:1,xfDur:r3(MM.xf.d),from:MM.xf.from,switches:MM.switches,
   intensity:r3(MM.I),live:MM.live,made:MM.made,notes:MM.notes,gains:{},hush:MM.hush?r3(MM.hush.gain.value):1,gap:wall()<MM.gapUntil,
   moment:MM.ov?{name:MM.ov.name,mood:MM.ov.mood,left:Math.round(MM.ov.until-wall())}:null,tone:MM.tone?Math.round(MM.tone.frequency.value):0,lvl:MM.lvl?r3(MM.lvl.gain.value):0,max:MAXV};
  if(AC&&MM.xf.d)o.xf=r3(Math.max(0,Math.min(1,(now-MM.xf.t0)/MM.xf.d)));
  MOODS.forEach(k=>{const G=MM.groups[k];o.gains[k]=G?r3(G.g.gain.value):0});return o}

 /* ---------- cues: the title's failing lamp, the verdict stings, the start of an ΑΡΓΟΣ line ---------- */
 const Hz=m=>440*Math.pow(2,(m-69)/12);   // MIDI → Hz (D3 = 50, A3 = 57, D4 = 62)
 const CUES={
  'title-flicker'(t){for(let i=0;i<5;i++)burst(t+i*.13+Math.random()*.06,.02,{type:'highpass',f:2800,q:.7,g:.05,shape:'hit'},N.bus.sfx);tone(t,100,.7,.012,'sawtooth',420,false,0,N.bus.sfx)},
  'title-sweep'(t){burst(t,3,{type:'bandpass',f:260,f2:620,q:.8,g:.07,shape:'swell'},N.bus.amb);tone(t+.2,55,2.6,.03,'sine',0,true,0,N.bus.amb)},
  'title-eye'(t){tone(t,50,1.8,.035,'sawtooth',300,true,0,N.bus.voice);tone(t,100,1.8,.015,'sine',0,true,0,N.bus.voice);burst(t+.5,.07,{type:'bandpass',f:1800,q:3,g:.06,shape:'rustle'},N.bus.voice)},
  /* Δ4: the start of an ΑΡΓΟΣ line — the computed glitch (80–200 ms: held noise, stutter, ring-mod, bit-crush); see glitchBurst() */
  'argos-line'(t){glitchBurst(t,.6+Math.random()*.25,N.bus.voice)},
  /* clean: dawn, the lamp lit by human hands — open fifths, then a rising lyre with the major third arriving last */
  'end-clean'(t){pad(t,[Hz(50),Hz(57),Hz(62)],8,.035);[62,69,74,76,78].forEach((m,i)=>pluck(t+.6+i*.42,Hz(m),.22));pluck(t+3.4,Hz(81),.16);bow(t+1.2,Hz(50),6,.035)},
  /* forgiven: grey dawn — the open fifth only (no third), a slow Dorian turn on the lyre over a bowed low D */
  'end-forgiven'(t){pad(t,[Hz(50),Hz(57)],9,.04,null,700);bow(t+.3,Hz(38),7.5,.04);[69,67,69,74].forEach((m,i)=>pluck(t+1+i*.85,Hz(m),.2));pluck(t+5,Hz(62),.14)},
  /* lost: night and rain — a low bowed string rubbing a minor second, one far pluck that nobody answers */
  'end-lost'(t){bow(t,Hz(38),7,.045,null,380);bow(t+1.4,Hz(39),5.2,.022,null,360);pad(t,[Hz(26),Hz(33)],8,.03,null,260);pluck(t+3.2,Hz(81),.07)},
  'preview-mus'(t){musPreview(t)},   // Δ5: a phrase of the mood that plays now
  /* the «Περιβάλλον» slider: one short wave crossing from left to right */
  'preview-amb'(t){wave(null,N.bus.amb,t,{dur:1.3,att:.45,g:.14,f0:240,f1:1400,q:.7,pan0:-.6,pan1:.6})}
 };
 const ready=()=>!!(AC&&N.master&&sndOn&&AC.state==='running');
 function cue(name){if(!CUES[name]||!ready())return false;try{CUES[name](AC.currentTime+.02);st.cue=name;st.cues++;return true}catch(e){return false}}

 /* ---------- ducking + cues follow the page: #dlg[data-who], the title and the end card ---------- */
 const $id=id=>document.getElementById(id);
 function sync(){const D=$id('dlg');if(!D)return;const who=D.dataset.who||'idle',covered=!!document.querySelector('#start.show,#end.show');
  const on=who!=='idle'&&!D.classList.contains('idle')&&!covered;ambSync();
  /* Δ4: the voice that speaks now is ΑΡΓΟΣ's (his lines, the mimicked «Μάρκος», the unmasking) → the voice bus is not ducked under it;
     when the line it belongs to is gone (skipped, idle, a card over it) the voice is cut and the signature dies away */
  const tx=($id('txt')||{}).textContent||'';
  if(VO.mode&&(!on||tx!==VO.text)){VO.mode=null;VO.text=null;hush();if(AC)sigTo(0,.25)}
  st.argos=on&&(who==='argos'||!!VO.mode);
  if(on!==st.duck||AC){st.duck=on;applyDuck()}}
 let endShown=false;
 function endSync(){const e=$id('end');const sh=!!(e&&e.classList.contains('show'));
  if(sh&&!endShown){const v=typeof S!=='undefined'&&S&&S.f&&S.f.verdict;if(v){musTick();cue('end-'+v)}}   // Δ5: the end theme (musWant) under the verdict sting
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
 const PAN_MAX=.6,SURF={harbor:'stone',tower:'stone',beach:'sand',inside:'wood',cave:'water',store:'wood',lamp:'iron',vault:'iron'};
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
   return .35},
  /* Ε2: the lamp room's chequer plate — a hollow iron note with a short ring, the heel's thud under it */
  iron(V,t,v,R){const k=R?.8:1,f=v(480,620);grain(V,t,{f,q:9,g:R?1:.8,a:.001,len:.14*k});ping(V,t,{f:f*1.62,f2:f*1.5,g:R?.05:.035,len:.18*k,type:'triangle'});
   grain(V,t,{type:'lowpass',f:v(150,200),q:1,g:.4,a:.002,len:.05*k});grain(V,t+v(.04,.07),{buf:'c',type:'highpass',f:3600,q:.7,g:.06,a:.005,len:.05});return 0}
 };
 const STRIM={stone:2.2,sand:2.4,wood:2,water:.65,iron:1.7};   // the four surfaces matched by peak (headless measurement: walk ≈ −27…−24 dB on the sfx bus, the run ≈ 3 dB more)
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
  /* Ε1: a wheel of the store's padlock turning one detent: a tiny dry click and its brass ring */
  dial(V,t){grain(V,t,{type:'highpass',f:3000,q:.9,g:.26,a:.001,len:.012});ping(V,t,{f:2450,g:.02,len:.045,type:'triangle'});grain(V,t,{type:'lowpass',f:520,q:.8,g:.14,a:.001,len:.025})},
  /* Ε1: the padlock opens — the shackle snaps up, the chain slithers through the hasp and falls on the threshold */
  chain(V,t){grain(V,t,{type:'highpass',f:2500,q:.8,g:.34,a:.001,len:.022});ping(V,t,{f:1760,g:.04,len:.12,type:'triangle'});grain(V,t,{type:'lowpass',f:300,q:.9,g:.3,a:.002,len:.05});
   for(let i=0;i<10;i++){const d=.28+i*.055+(i%3)*.012;ping(V,t+d,{f:1500+((i*733)%1700),g:.018,len:.06,type:'triangle'});grain(V,t+d,{type:'highpass',f:3400,q:.8,g:.08,a:.001,len:.012})}
   grain(V,t+.9,{type:'lowpass',f:170,q:.9,g:.6,a:.003,len:.16});grain(V,t+.92,{buf:'c',type:'highpass',f:2600,q:.7,g:.18,a:.002,len:.14})},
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
  /* Ε2 the lamp room. pin: ΑΡΓΟΣ's maintenance pin drawn out of his brake — steel on steel, a click, the brake's coil letting go */
  pin(V,t){grain(V,t,{buf:'c',f:3200,f2:2400,q:1.4,g:.22,a:.06,len:.28,shape:'swell'});grain(V,t+.3,{type:'highpass',f:2600,q:.8,g:.32,a:.001,len:.02});ping(V,t+.3,{f:2900,g:.035,len:.1,type:'triangle'});
   grain(V,t+.42,{type:'lowpass',f:180,q:1,g:.55,a:.002,len:.09});ping(V,t+.42,{f:50,g:.05,len:.25,type:'sawtooth',lp:300})},
  /* a bronze shutter sliding in its rails round the lens, and stopping */
  louvre(V,t){grain(V,t,{buf:'c',f:1500,f2:900,q:2.5,g:.2,a:.03,len:.22,shape:'swell',rate:.7});grain(V,t,{f:640,f2:420,q:6,g:.12,a:.04,len:.2,shape:'swell'});
   grain(V,t+.22,{type:'lowpass',f:260,q:1,g:.4,a:.002,len:.07});ping(V,t+.22,{f:1180,g:.022,len:.16,type:'triangle'})},
  /* one turn of the winding crank: the pawl ticking over the ratchet, the gear train's groan, the weight's chain */
  crank(V,t){for(let i=0;i<6;i++){const d=i*.11;grain(V,t+d,{type:'highpass',f:2400+i*60,q:.9,g:.14,a:.001,len:.015});ping(V,t+d,{f:1900-i*40,g:.012,len:.04,type:'triangle'})}
   grain(V,t,{buf:'c',f:320,f2:240,q:8,g:.3,a:.2,len:.7,shape:'swell',rate:.5});grain(V,t+.1,{type:'lowpass',f:150,q:1.2,g:.2,a:.1,len:.6,shape:'swell'})},
  /* the lens starts: the weight takes the load, the rollers rumble under a tonne of glass, a long rising groan */
  lensgo(V,t){grain(V,t,{type:'lowpass',f:90,f2:160,q:1,g:.7,a:.4,len:2.4,shape:'swell'});grain(V,t+.1,{buf:'c',f:260,f2:420,q:7,g:.25,a:.6,len:1.8,shape:'swell',rate:.45});
   ping(V,t+.2,{f:46,f2:58,g:.06,len:2,type:'sawtooth',lp:240,a:.5,hold:1});for(let i=0;i<8;i++)grain(V,t+.4+i*.23,{type:'highpass',f:2000,q:.8,g:.05,a:.001,len:.02})},
  /* refused: iron against a held axle — a dull thud and a short rattle */
  clunk(V,t){grain(V,t,{type:'lowpass',f:150,q:1.2,g:.7,a:.002,len:.14});grain(V,t,{f:700,q:5,g:.12,a:.002,len:.12});[.08,.13,.19].forEach((d,i)=>grain(V,t+d,{type:'highpass',f:2600+i*300,q:.8,g:.08,a:.001,len:.02}))},
  /* the iron spiral stair between the lighthouse room and the lamp: a run of hollow treads */
  stairs(V,t){for(let i=0;i<7;i++){const d=i*.17+(i%2)*.02,f=520+((i*137)%180);grain(V,t+d,{f,q:7,g:.32,a:.001,len:.12});ping(V,t+d,{f:f*1.9,g:.02,len:.09,type:'triangle'});grain(V,t+d,{type:'lowpass',f:160,q:1,g:.25,a:.002,len:.05})}},
  /* Ε4 the maglock let go: a relay's dry clack, the magnet's coil collapsing (a falling 50 Hz thud), the plate's steel ring */
  maglock(V,t){grain(V,t,{type:'highpass',f:2200,q:.8,g:.4,a:.001,len:.025});ping(V,t,{f:3100,g:.03,len:.06,type:'triangle'});
   ping(V,t+.02,{f:120,f2:45,g:.12,len:.35,type:'sawtooth',lp:300});grain(V,t+.03,{type:'lowpass',f:180,q:1.1,g:.7,a:.002,len:.16});
   grain(V,t+.06,{f:1450,q:14,g:.12,a:.002,len:.6});ping(V,t+.06,{f:1460,g:.012,len:.7,type:'sine'})},
  /* the steel hatch: hinges groaning under a heavy plate, the lid against its stop with a deep ring */
  hatch(V,t){grain(V,t,{buf:'c',f:300,f2:190,q:9,g:.5,a:.25,len:.9,shape:'swell',rate:.4});grain(V,t+.1,{f:820,f2:560,q:12,g:.08,a:.3,len:.7,shape:'swell'});
   grain(V,t+.95,{type:'lowpass',f:120,q:1.2,g:.95,a:.002,len:.3});ping(V,t+.96,{f:310,g:.05,len:.9,type:'triangle'});ping(V,t+.96,{f:787,g:.018,len:.7,type:'sine'});
   grain(V,t+.97,{type:'highpass',f:2600,q:.8,g:.14,a:.001,len:.03})},
  /* the steel ladder: thirteen rungs, hollow rings, hands on the rails */
  ladder(V,t){for(let i=0;i<8;i++){const d=i*.2+(i%2)*.03,f=700+((i*211)%240);grain(V,t+d,{f,q:9,g:.3,a:.001,len:.1});ping(V,t+d,{f:f*1.7,g:.018,len:.12,type:'triangle'});
   if(i%2)grain(V,t+d+.06,{buf:'c',type:'highpass',f:3000,q:.7,g:.06,a:.004,len:.05})}},
  /* the phone starts recording: two soft tones up */
  rec(V,t){ping(V,t,{f:880,g:.03,len:.09,type:'sine'});ping(V,t+.11,{f:1320,g:.03,len:.12,type:'sine'})},
  /* the phone's camera: a quiet focus chirp, then the electronic shutter (a two-part «ka-chk») */
  photo(V,t){ping(V,t,{f:2900,g:.008,len:.04});grain(V,t+.05,{type:'highpass',f:3000,q:.7,g:.28,a:.001,len:.022});grain(V,t+.052,{type:'lowpass',f:700,q:.8,g:.18,a:.002,len:.03});
   grain(V,t+.11,{type:'highpass',f:2400,q:.7,g:.2,a:.001,len:.025})}
 };
 const FGAIN={maglock:.9,hatch:.9,ladder:.7,rec:.8,fuse:1.6,rattle:.35,photo:.5,print:.75,dial:.8,chain:.7,pin:.9,louvre:1,crank:.9,lensgo:1.1,clunk:.8,stairs:.7};   // matched to the old foley (key, paper, lever: peaks ≈ −22…−15 dB on the sfx bus)
 function foley(k,o){if(!FOLEY[k])return false;F.count[k]=(F.count[k]||0)+1;if(!ready())return false;fBufs();
  const V=voice({x:o&&o.x,g:FGAIN[k]||1});try{FOLEY[k](V,AC.currentTime+.01,o||{})}catch(e){}if(!V.src)vEnd(Object.assign(V,{src:1}));return true}
 function foleyStats(){return {count:Object.assign({},F.count),steps:F.steps,bySurf:Object.assign({},F.bySurf),last:F.last?Object.assign({},F.last):null,
   live:F.live,made:F.made,rev:F.rev,keys:Object.keys(FOLEY),surfaces:Object.keys(STEP),map:Object.assign({},SURF)}}

 /* ---------- Δ4: ΑΡΓΟΣ's voice (voice bus) and the whispers around the player (amb bus) ----------
   Nothing recorded, no human voice anywhere: oscillators, the shared noise loop and buffers computed here.
   · the signature (sig): a 50 Hz sawtooth + 100/150/250 Hz and a beating 50.4 Hz, low-passed, a 6.25 Hz flutter — a key of its own
     on the voice bus (the lamp's 60 Hz hum stays on amb, the 1931 board's `hum` is foley now). It rises while ΑΡΓΟΣ speaks (≈−26 dB),
     rests low (≈−35 dB) while his words stay on screen, and dies away (then its nodes are stopped and freed) when anyone else speaks.
   · the glitch (glitchBurst): 80–200 ms computed into a buffer — sample-and-hold noise, a square buzz, dropouts and stutters
     (the last slice again), ring-modulated, bit-crushed to 2–5 bits. One at the start of every ΑΡΓΟΣ line (the cue 'argos-line'),
     fired from the same place as the WebGL glitch (engine.js say()/ask() → glCue + voCue), and one on every narration cue that
     pulses the picture (purge, dead, restore, blink, type — strengths mirrored from js/gl.js PULSE).
   · the voice (speak): a murmur that «reads» the line — one syllable per vowel group of the Greek text (α→a, ε/αι→e, η/ι/υ/ει/οι→i,
     ο/ω→o, ου→u; σ/ζ/ξ/ψ hiss, plosives click; commas and full stops pause) at ~8.6 syllables/s, capped at ~5.2 s. Source: a sawtooth
     + a square an octave up, on stepped pitches (no glide: a machine), ring-modulated by 147 Hz (metal), three bandpass formants
     (Q 9–14, shifted ×1.12 up), a 4.7 ms comb; sparse typewriter ticks (every 3rd syllable). The page shows it as a cursor ▌ (#dlg.speak).
     A new line, an idle box, the title/end card or the mute cut it in ~25 ms; every node is freed when its sources end (VO.live → 0).
   · the mimicry (theme 3): «Μάρκος Αλεξίου» on the phone is ΑΡΓΟΣ. The same synth starts warm (no ring, low-Q formants, vibrato,
     a falling human contour, 116 Hz) and slides, late in the line, towards the metal (ring, comb, high Q, flat 84 Hz) — further on
     each of his lines; a faint 50 Hz creeps in under the end. When the screen confesses «ΦΩΝΗ … ΣΥΝΘΕΤΙΚΗ» (cue 'type'), a short
     replay slides fully from warm to metal in under two seconds.
   · the whispers (amb bus, as decided in Δ1: they are the island's — and the conscience's — not ΑΡΓΟΣ's, and the «Περιβάλλον»
     slider names them): breathy formant noise (no voiced source) with syllables and sibilants, 1.5–2.4 s, travelling around the
     listener on a StereoPanner: an angle θ sweeps 100–250° (pan = sin θ), behind the head (cos θ < 0) it is darker and quieter, and
     40% of them have a faint echo on the other side — a whisper that passes from one ear to the other. */
 const VO={lines:0,glitches:0,syl:0,ticks:0,stops:0,live:0,made:0,mode:null,text:null,cur:null,sig:null,mimics:0,lastGlitch:null,tick:null,
   wh:{count:0,live:0,last:null,cur:null}};
 const VOW={a:[760,1180,2500],e:[520,1820,2550],i:[300,2250,3000],o:[560,900,2450],u:[330,820,2300]};
 const GPULSE={purge:.9,dead:.9,restore:.8,blink:.65,type:.35,corner:.8,temp:.45,vitals:.5};   // = js/gl.js PULSE
 const VLEV={argos:.36,mimic:.3,unmask:.3,preview:.36};   // headless: an ΑΡΓΟΣ line ≈ −33 dB RMS, peaks ≈ −14 dB on the voice bus (the glitch ≈ −18 dB)
 const SIG_TALK=.05,SIG_REST=.018;
 function vox(dest,g){const V={src:0,n:[],out:AC.createGain(),done:false,end:null};V.out.gain.value=g==null?1:g;V.out.connect(dest);VO.live++;VO.made++;return V}
 function voxEnd(V){if(--V.src>0||V.done)return;V.done=true;VO.live--;V.n.forEach(x=>{try{x.disconnect()}catch(e){}});try{V.out.disconnect()}catch(e){}V.n.length=0;if(V.end)try{V.end()}catch(e){}}
 function voxSrc(V,s,t,end,off){V.src++;V.n.push(s);s.onended=()=>voxEnd(V);if(off!==undefined)s.start(t,off);else s.start(t);s.stop(end)}
 /* the glitch, computed: segments of 4–26 ms, each a dropout, a stutter, held noise or a square buzz, ring-modulated and crushed */
 function glitchBuf(len){const sr=AC.sampleRate,n=Math.max(64,Math.floor(sr*len)),b=AC.createBuffer(1,n,sr),d=b.getChannelData(0),R=Math.random;let i=0;
  while(i<n){const seg=Math.max(8,Math.floor(sr*(.004+R()*.022))),mode=R(),q=Math.pow(2,2+Math.floor(R()*4)),hold=1+Math.floor(R()*R()*48),
    f=60+R()*R()*900,ring=R()<.55?120+R()*1400:0,amp=.45+R()*.55,from=i;let h=0;
   for(let j=0;j<seg&&i<n;j++,i++){let x;
    if(mode<.12)x=0;
    else if(mode<.3&&from>=seg)x=d[i-seg]/amp;
    else{if(j%hold===0)h=R()*2-1;x=mode<.65?h:.6*(Math.sin(2*Math.PI*f*i/sr)>0?1:-1)+.4*h}
    if(ring)x*=Math.sin(2*Math.PI*ring*i/sr);
    d[i]=Math.round(x*amp*q)/q}}
  const fa=Math.floor(sr*.002),fz=Math.floor(sr*.012);for(let j=0;j<fa&&j<n;j++)d[j]*=j/fa;for(let j=0;j<fz&&j<n;j++)d[n-1-j]*=j/fz;return b}
 function glitchBurst(t,k,dest){k=Math.max(.2,Math.min(1,k||.6));const len=.08+.12*k*(.6+Math.random()*.4);
  const V=vox(dest||N.bus.voice,.2*(.5+.5*k)),s=AC.createBufferSource(),hp=AC.createBiquadFilter(),p=AC.createStereoPanner();
  s.buffer=glitchBuf(len);hp.type='highpass';hp.frequency.value=110;p.pan.value=Math.round((Math.random()*2-1)*250)/1000;
  s.connect(hp);hp.connect(p);p.connect(V.out);V.n.push(hp,p);voxSrc(V,s,t,t+len+.02);
  VO.glitches++;VO.lastGlitch={at:r3(t),ms:Math.round(len*1000),k:r3(k)};return V}
 /* the signature: started on demand, stopped and freed after it has died away */
 function sigStart(){if(VO.sig)return VO.sig;const V=vox(N.bus.voice,1),g=AC.createGain(),lp=AC.createBiquadFilter(),am=AC.createGain(),fl=AC.createOscillator(),fg=AC.createGain();
  g.gain.value=0;lp.type='lowpass';lp.frequency.value=340;lp.Q.value=1.8;am.gain.value=1;fl.frequency.value=6.25;fg.gain.value=.12;
  fl.connect(fg);fg.connect(am.gain);lp.connect(am);am.connect(g);g.connect(V.out);V.n.push(g,lp,am,fg);const osc=[fl];
  [[50,'sawtooth',.55],[50.4,'sine',.3],[100,'sine',.35],[150,'square',.06],[250,'sine',.05]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();
   o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);V.n.push(og);osc.push(o)});
  const now=AC.currentTime;osc.forEach(o=>voxSrc(V,o,now,now+86400));
  return VO.sig={V,g:g.gain,osc,timer:0,lvl:0}}
 function sigStop(fast){const G=VO.sig;if(!G)return;VO.sig=null;clearTimeout(G.timer);const now=AC.currentTime;
  if(fast)try{G.g.cancelScheduledValues(now);G.g.setValueAtTime(G.g.value,now);G.g.setTargetAtTime(0,now,.008)}catch(e){}
  G.osc.forEach(o=>{try{o.stop(now+(fast?.05:.02))}catch(e){}})}
 function sigTo(v,tc){if(!AC||!N.master)return;if(v>0&&!ready())return;const G=v>0?sigStart():VO.sig;if(!G)return;clearTimeout(G.timer);G.lvl=v;tc=tc||.25;ramp(G.g,v,tc);
  if(v<=0)G.timer=setTimeout(()=>{if(VO.sig===G&&G.lvl<=0)sigStop()},Math.ceil(tc*5000)+150)}
 /* ΑΡΓΟΣ shut down (cue 'dead'): the signature sags an octave and more, and dies */
 function sigDie(){if(!ready())return;const G=sigStart(),now=AC.currentTime;clearTimeout(G.timer);G.lvl=0;
  try{G.g.cancelScheduledValues(now);G.g.setValueAtTime(Math.max(G.g.value,SIG_TALK),now);G.g.linearRampToValueAtTime(0,now+1.6)}catch(e){}
  G.osc.forEach((o,i)=>{if(i)try{o.frequency.cancelScheduledValues(now);o.frequency.setValueAtTime(o.frequency.value,now);o.frequency.exponentialRampToValueAtTime(o.frequency.value*.38,now+1.5)}catch(e){}});
  G.timer=setTimeout(()=>{if(VO.sig===G)sigStop()},1800)}
 /* a one-shot of the signature (the sfx key 'sig', the «Φωνή ΑΡΓΟΥ» slider's preview): a 1.6 s swell */
 function sigShot(t){t=t||AC.currentTime+.01;const V=vox(N.bus.voice,1),g=AC.createGain(),lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=340;lp.Q.value=1.8;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(SIG_TALK,t+.35);g.gain.setValueAtTime(SIG_TALK,t+1.1);g.gain.linearRampToValueAtTime(0,t+1.6);lp.connect(g);g.connect(V.out);V.n.push(g,lp);
  [[50,'sawtooth',.55],[50.4,'sine',.3],[100,'sine',.35],[150,'square',.06]].forEach(([f,ty,v])=>{const o=AC.createOscillator(),og=AC.createGain();o.type=ty;o.frequency.value=f;og.gain.value=v;o.connect(og);og.connect(lp);V.n.push(og);voxSrc(V,o,t,t+1.65)});return V}
 /* Greek text → syllables {v: vowel, c: consonant kind '' | 's' | 'p', p: pause after} */
 const FOLD=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ς/g,'σ');
 const V1={'α':'a','ε':'e','η':'i','ι':'i','υ':'i','ο':'o','ω':'o','a':'a','e':'e','i':'i','o':'o','u':'u','y':'i'};
 const ckind=c=>/[σζξψszx]/.test(c)?'s':/[πτκβγδφθχptkbgdfc]/.test(c)?'p':'';
 function syllables(text){const s=FOLD(text),out=[];let cons='',i=0;const push=(v,n)=>{out.push({v,c:ckind(cons),p:0});cons='';i+=n};
  while(i<s.length){const c=s[i],c2=s.slice(i,i+2);
   if(c2==='ου'){push('u',2);continue}if(c2==='αι'){push('e',2);continue}if(c2==='ει'||c2==='οι'||c2==='υι'){push('i',2);continue}
   if(c2==='αυ'||c2==='ευ'){push(V1[c],2);cons='β';continue}
   if(V1[c]){push(V1[c],1);continue}
   if(c>='0'&&c<='9'){cons='τ';push('ieaoiueaoi'[+c],1);continue}
   if(c==='%'){cons='τ';push('o',1);continue}
   if(/[.!;…:?]/.test(c)){if(out.length)out[out.length-1].p=Math.max(out[out.length-1].p,.26);cons=''}
   else if(/[,—–«»"]/.test(c)){if(out.length)out[out.length-1].p=Math.max(out[out.length-1].p,.12);cons=''}
   else if(!/\s/.test(c))cons+=c;
   i++}
  return out}
 function tickBuf(){if(VO.tick)return VO.tick;const sr=AC.sampleRate,n=Math.floor(sr*.012),b=AC.createBuffer(1,n,sr),d=b.getChannelData(0);let p=0;
  for(let i=0;i<n;i++){const r=Math.random()*2-1;d[i]=(r-p)*Math.pow(1-i/n,6);p=r}return VO.tick=b}
 /* the voice of one line. mode: 'argos' | 'mimic' (kEnd: how far into the metal it slides) | 'unmask' | 'preview' */
 function speak(text,mode,o){o=o||{};const syl=syllables(text);if(!syl.length||!ready())return null;noiseBufs();
  const M=mode==='argos'||mode==='preview';
  const P=M?{f0:84,rate:8.6,max:5.2}:{f0:116,rate:6.4,max:mode==='unmask'?1.9:6.8};
  let dur=0;syl.forEach(x=>dur+=1/P.rate+x.p);let rate=P.rate;if(dur>P.max){const k=Math.min(1.5,dur/P.max);rate*=k;dur/=k}
  const now=AC.currentTime,t0=now+(o.delay==null?.06:o.delay),stop=t0+Math.min(dur,P.max),tEnd=stop+.12;
  /* the morph warm → metal: k(t) 0..kEnd; the machine is 1 throughout */
  const kEnd=M?1:mode==='unmask'?1:Math.max(.2,Math.min(1,o.kEnd||.4)),kA=M?t0:mode==='unmask'?t0+.15:t0+(stop-t0)*.45,kB=M?t0:mode==='unmask'?t0+(stop-t0)*.75:stop;
  const kAt=t=>M?1:t<=kA?0:t>=kB?kEnd:kEnd*(t-kA)/(kB-kA);
  const lerp=(a,b,k)=>a+(b-a)*k;
  const V=vox(N.bus.voice,VLEV[mode]||VLEV.argos);
  const saw=AC.createOscillator(),sq=AC.createOscillator(),sqg=AC.createGain(),car=AC.createOscillator(),src=AC.createGain(),ring=AC.createGain(),wet=AC.createGain(),dry=AC.createGain();
  saw.type='sawtooth';sq.type='square';sqg.gain.value=.22;car.frequency.value=147;ring.gain.value=0;car.connect(ring.gain);
  saw.connect(src);sq.connect(sqg);sqg.connect(src);src.connect(ring);src.connect(dry);ring.connect(wet);
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=5.3;lfo.connect(lg);lg.connect(saw.frequency);lg.connect(sq.frequency);
  const env=AC.createGain();env.gain.value=0;
  const F=[0,1,2].map(j=>{const b=AC.createBiquadFilter(),g=AC.createGain();b.type='bandpass';b.frequency.value=VOW.a[j];g.gain.value=[1,.6,.32][j];
   wet.connect(b);dry.connect(b);b.connect(g);g.connect(env);V.n.push(b,g);return b});
  const comb=AC.createDelay(.05),fb=AC.createGain(),cg=AC.createGain(),hp=AC.createBiquadFilter();comb.delayTime.value=.0047;fb.gain.value=.45;
  env.connect(comb);comb.connect(fb);fb.connect(comb);comb.connect(cg);cg.connect(hp);env.connect(hp);hp.type='highpass';hp.frequency.value=130;hp.connect(V.out);
  /* consonants and typewriter ticks: one noise loop through two paths */
  const nz=AC.createBufferSource();nz.buffer=A_.white;nz.loop=true;const nb=AC.createBiquadFilter(),ng=AC.createGain(),tk=AC.createBiquadFilter(),tg=AC.createGain();
  nb.type='bandpass';nb.Q.value=1.3;nb.frequency.value=5200;ng.gain.value=0;tk.type='highpass';tk.frequency.value=3800;tg.gain.value=0;
  nz.connect(nb);nb.connect(ng);ng.connect(hp);nz.connect(tk);tk.connect(tg);tg.connect(V.out);
  V.n.push(sqg,src,ring,wet,dry,lg,env,comb,fb,cg,hp,nb,ng,tk,tg);
  /* the morph's parameters, as ramps between kA and kB */
  const MP=[wet.gain,dry.gain,cg.gain,lg.gain].concat(F.map(b=>b.Q));
  const mv=k=>[.8*k,1-.72*k,.5*k,M?0:P.f0*.022*(1-k)].concat([0,1,2].map(j=>lerp([4,6,8][j],[9,11,14][j],k)));
  const k0=mv(kAt(t0));MP.forEach((p,i)=>{p.value=k0[i];p.setValueAtTime(k0[i],now)});
  [kA,kB].forEach((tk,j)=>{if(j&&kB<=kA)return;if(tk<=now)return;const v=mv(kAt(tk));MP.forEach((p,i)=>{try{p.linearRampToValueAtTime(v[i],tk)}catch(e){}})});
  /* the syllables */
  const R=Math.random,STEPS=[1,1,1.06,.94,1,1.12,.89,1];let t=t0,n=0,cnt=0,phrase=0;
  saw.frequency.setValueAtTime(P.f0,now);sq.frequency.setValueAtTime(P.f0*2,now);
  for(const x of syl){if(t>=stop)break;const len=1/rate,k=kAt(t),sh=lerp(1,1.12,k),fv=VOW[x.v]||VOW.a;
   const human=P.f0*(1.08-.16*Math.min(1,phrase/10))*(1+(R()-.5)*.05),metal=84*STEPS[n%STEPS.length],f0=lerp(human,metal,k);
   if(k>.5){saw.frequency.setValueAtTime(f0,t);sq.frequency.setValueAtTime(f0*2,t)}else{saw.frequency.setTargetAtTime(f0,t,.04);sq.frequency.setTargetAtTime(f0*2,t,.04)}
   F.forEach((b,j)=>b.frequency.setTargetAtTime(fv[j]*sh,t,lerp(.03,.012,k)));
   const pk=lerp(.75+R()*.25,1,k),att=lerp(.022,.006,k),rel=lerp(.035,.01,k);
   env.gain.setTargetAtTime(pk,t,att);env.gain.setTargetAtTime(0,t+len*lerp(.85,.76,k),rel);
   if(x.c==='s'){nb.frequency.setValueAtTime(5200,t-.06);ng.gain.setTargetAtTime(.5,t-.06,.01);ng.gain.setTargetAtTime(0,t-.008,.008)}
   else if(x.c==='p'){nb.frequency.setValueAtTime(2600,t-.025);ng.gain.setTargetAtTime(.4,t-.025,.003);ng.gain.setTargetAtTime(0,t-.012,.005)}
   if(k>.5&&n%3===0){tg.gain.setValueAtTime(0,t);tg.gain.linearRampToValueAtTime(.35,t+.002);tg.gain.setTargetAtTime(0,t+.003,.004);cnt++}
   n++;phrase=x.p>.2?0:phrase+1;t+=len+x.p}
  env.gain.setTargetAtTime(0,Math.min(t,stop),.02);
  const all=[saw,sq,car,lfo,nz];all.forEach(s=>voxSrc(V,s,now,tEnd+.05,s===nz?R()*3:undefined));
  VO.syl+=n;VO.ticks+=cnt;
  return {V,mode,t0,tEnd,srcs:all,syl:n,ticks:cnt,kEnd}}
 const $dlg=()=>document.getElementById('dlg');
 function speakMark(C){const D=$dlg();if(!D)return;D.classList.add('speak');const ms=Math.max(0,(C.tEnd-AC.currentTime)*1000);
  clearTimeout(speakMark.t);speakMark.t=setTimeout(()=>{if(VO.cur===C){const d=$dlg();if(d)d.classList.remove('speak');if(VO.mode==='argos')sigTo(SIG_REST,.5)}},ms)}
 /* cut the voice now (a new line, a skip, idle, a covering card, the mute) */
 function hush(){const C=VO.cur;VO.cur=null;const D=$dlg();if(D)D.classList.remove('speak');clearTimeout(speakMark.t);if(!C||C.V.done||!AC)return;
  const now=AC.currentTime;if(now<C.tEnd)VO.stops++;
  try{const g=C.V.out.gain;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.setTargetAtTime(0,now,.006)}catch(e){}
  C.srcs.forEach(s=>{try{s.stop(now+.04)}catch(e){}})}
 /* every dialogue line, from engine.js say()/ask() right after the WebGL glitch cue: who, the text, the close-up/story cue */
 function line(w,t,c){VO.lines++;
  const mode=w==='ΑΡΓΟΣ'?'argos':w==='Μάρκος Αλεξίου'?'mimic':(!w&&c==='type'&&/ΣΥΝΘΕΤΙΚ/.test(t||''))?'unmask':null;
  hush();VO.mode=mode;VO.text=mode?String(t):null;
  if(!ready())return false;
  const now=AC.currentTime,k=GPULSE[c]||0;
  if(c==='dead')sigDie();
  if(mode==='argos'){cue('argos-line');if(k)glitchBurst(now+.09,k);sigTo(SIG_TALK,.12);VO.cur=speak(t,'argos',{delay:.11});if(!VO.cur)sigTo(SIG_REST,.5)}   // a line without vowels («...»): no voice → the signature rests
  else if(mode==='mimic'){sigTo(0,.3);const C=VO.cur=speak(t,'mimic',{kEnd:.3+.35*VO.mimics++});
   if(C){const G=sigStart();clearTimeout(G.timer);G.lvl=.02*C.kEnd;try{G.g.setTargetAtTime(.02*C.kEnd,C.t0+(C.tEnd-C.t0)*.6,.9)}catch(e){}}}
  else if(mode==='unmask'){glitchBurst(now+.01,Math.max(.6,k));sigTo(SIG_REST,.4);VO.cur=speak('Είμαι ο μηχανικός της Νηρεύς. Ξέρω τι λένε τα αρχεία.','unmask',{delay:.3})}
  else{if(k)glitchBurst(now+.01,k);if(c!=='dead')sigTo(0,.25)}
  if(VO.cur)speakMark(VO.cur);
  return !!VO.cur}
 function vPreview(){if(!ready())return false;const t=AC.currentTime+.02;glitchBurst(t,.6);sigShot(t+.05);
  if(!VO.mode){hush();VO.cur=speak('Άργος. Συμβάντα: μηδέν.','preview',{delay:.16})}return true}
 /* the whispers around the player */
 function whisper(o){VO.wh.count++;if(!ready())return false;noiseBufs();
  const R=Math.random,dur=1.5+R()*.9,now=AC.currentTime,t0=now+.02,th0=(R()*2-1)*Math.PI,dir=R()<.5?-1:1,th1=th0+dir*Math.PI*(.55+R()*.85),echo=R()<.4;
  const nr=Math.max(0,Math.min(1,+(o&&o.near)||0)),V=vox(N.bus.amb,.28*(1+.45*nr));VO.wh.live++;   /* ΣΤ5: o.near 0..1 — as 03:40 nears the whisper comes closer: up to +3,2 dB, brighter, less far behind */
  const s=AC.createBufferSource();s.buffer=A_.white;s.loop=true;
  const b1=AC.createBiquadFilter(),b2=AC.createBiquadFilter(),g1=AC.createGain(),g2=AC.createGain(),env=AC.createGain(),sib=AC.createBiquadFilter(),sg=AC.createGain(),shape=AC.createGain(),lp=AC.createBiquadFilter(),p=AC.createStereoPanner();
  b1.type='bandpass';b1.Q.value=5;b2.type='bandpass';b2.Q.value=6;b2.frequency.value=2900;g1.gain.value=1;g2.gain.value=.6;env.gain.value=0;
  sib.type='highpass';sib.frequency.value=4800;sg.gain.value=0;lp.type='lowpass';lp.frequency.value=7000;
  s.connect(b1);b1.connect(g1);g1.connect(env);s.connect(b2);b2.connect(g2);g2.connect(env);s.connect(sib);sib.connect(sg);sg.connect(shape);env.connect(shape);shape.connect(lp);lp.connect(p);p.connect(V.out);
  V.n.push(b1,b2,g1,g2,env,sib,sg,shape,lp,p);
  shape.gain.setValueAtTime(0,t0);shape.gain.linearRampToValueAtTime(1,t0+.25);shape.gain.setValueAtTime(1,t0+dur-.45);shape.gain.linearRampToValueAtTime(0,t0+dur);
  const vs=['a','e','i','o','u'];let t=t0+.05;
  while(t<t0+dur-.2){const len=1/(4.5+R()*2.5),v=VOW[vs[Math.floor(R()*5)]];b1.frequency.setTargetAtTime(v[1]*1.05,t,.03);
   env.gain.setTargetAtTime(.5+R()*.5,t,.02);env.gain.setTargetAtTime(.05,t+len*.7,.03);
   if(R()<.3){sg.gain.setTargetAtTime(.5,t-.02,.015);sg.gain.setTargetAtTime(0,t+.07,.02)}t+=len}
  const STEPS=16;p.pan.setValueAtTime(Math.sin(th0)*.92,t0);
  for(let j=1;j<=STEPS;j++){const tj=t0+dur*j/STEPS,th=th0+(th1-th0)*j/STEPS,back=Math.cos(th)<0;
   p.pan.linearRampToValueAtTime(Math.sin(th)*.92,tj);lp.frequency.linearRampToValueAtTime(back?2000+2600*nr:7000,tj)}
  if(echo){const d=AC.createDelay(.5),eg=AC.createGain(),p2=AC.createStereoPanner();d.delayTime.value=.16+R()*.14;eg.gain.value=.35;p2.pan.value=Math.max(-.9,Math.min(.9,-Math.sin(th0)*.8));
   shape.connect(d);d.connect(eg);eg.connect(p2);p2.connect(V.out);V.n.push(d,eg,p2)}
  V.end=()=>{VO.wh.live--;if(VO.wh.cur&&VO.wh.cur.p===p)VO.wh.cur=null};
  voxSrc(V,s,now,t0+dur+(echo?.4:.05),R()*3);
  VO.wh.last={pan0:r3(Math.sin(th0)*.92),pan1:r3(Math.sin(th1)*.92),dur:r3(dur),echo,near:r3(nr),cross:Math.sign(Math.sin(th0))!==Math.sign(Math.sin(th1)),t0:r3(t0)};
  VO.wh.cur={p};return true}
 function voState(){const G=VO.sig,C=VO.cur,now=AC?AC.currentTime:0;
  return {lines:VO.lines,glitches:VO.glitches,lastGlitch:VO.lastGlitch,stops:VO.stops,live:VO.live,made:VO.made,mode:VO.mode,syl:VO.syl,ticks:VO.ticks,
   speaking:!!(C&&!C.V.done&&now<C.tEnd),cur:C?{mode:C.mode,syl:C.syl,ticks:C.ticks,t0:r3(C.t0),tEnd:r3(C.tEnd),kEnd:r3(C.kEnd)}:null,now:r3(now),
   sig:{on:!!G,gain:G?+G.g.value.toFixed(4):0,lvl:G?G.lvl:0},
   wh:{count:VO.wh.count,live:VO.wh.live,last:VO.wh.last,pan:VO.wh.cur?r3(VO.wh.cur.p.pan.value):null}}}

 /* ---------- public API ---------- */
 /* ΣΤ3: the context sleeps (AC.suspend) while the sound is off or the page is hidden — no oscillators or timers working for
    silence on a phone — and wakes on unmute, on the page coming back, and on any touch / key (iOS keeps a context «suspended»
    or «interrupted» until a gesture resumes it; a one-sample silent buffer started inside the first gesture unlocks it). */
 let susT=0;
 const wake=()=>{if(!AC||!sndOn||document.hidden)return;clearTimeout(susT);if(AC.state!=='running'&&AC.state!=='closed'&&AC.resume)AC.resume().catch(()=>{})};
 const sleep=ms=>{clearTimeout(susT);susT=setTimeout(()=>{if(AC&&(!sndOn||document.hidden)&&AC.state==='running'&&AC.suspend)AC.suspend().catch(()=>{})},ms)};   // after the mute ramp (no click)
 function init(){if(AC){wake();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();build();sync()}catch(e){AC=null;master=null;return}
  try{const b=AC.createBuffer(1,1,22050),s=AC.createBufferSource();s.buffer=b;s.connect(N.mute);s.start(0)}catch(e){}   // iOS unlock (through the mixer: only the mute gain talks to the speakers)
  if(!sndOn)sleep(250)}
 function set(ch,v){if(!(ch in lv))return null;lv[ch]=clamp(v);applyLevels();save();ui();return lv[ch]}
 function get(ch){return ch in lv?lv[ch]:null}
 function mute(on){sndOn=!on;if(!sndOn&&AC){hush();sigStop(true);musStop()}applyLevels();save();ui();if(AC){if(sndOn)wake();else sleep(250)}return !sndOn}
 /* Δ5: mood() → the target mood; mood(m,{hold,gap,xf}) holds m (default until mood(null)); mood(null) gives it back to the place */
 function mood(m,o){if(m===undefined)return st.mood;o=o||{};
  if(MOODS.includes(m)){MM.ov={name:m,mood:m,until:wall()+(o.gap||0)+(o.hold>0?o.hold:1e9)};if(o.gap)MM.gapUntil=wall()+o.gap;MM.nextXf=o.xf||0}else MM.ov=null;
  if(AC)musTick();else st.mood=MOODS.includes(m)?m:null;return st.mood}
 function scene(id){if(id!==undefined){st.scene=id;ambSync();if(AC)musTick()}return st.scene}   // Δ2: the game's place → the ambience bed (crossfade)
 function duck(on,argos){if(on===undefined)return st.duck;st.duck=!!on;st.argos=!!(on&&argos);applyDuck();return st.duck}
 const r3=x=>Math.round(x*1000)/1000,db=x=>x>0?Math.round(20*Math.log10(x)*10)/10:-120;
 function state(){const o={ctx:AC?AC.state:'none',on:sndOn,levels:Object.assign({},lv),defaults:Object.assign({},DEF),
   buses:AC?CH.filter(c=>N.bus[c]):[],master:!!N.master,comp:!!N.comp,duck:st.duck,argos:st.argos,mood:st.mood,scene:st.scene,cue:st.cue,cues:st.cues,gains:{},duckDb:{},eff:{},amb:amb(),music:musState()};
  if(AC){const m=N.master.gain.value*N.mute.gain.value;o.gains.master=r3(N.master.gain.value);o.gains.mute=r3(N.mute.gain.value);
   CH.forEach(c=>{const b=N.bus[c].gain.value,d=N.duck[c].gain.value;o.gains[c]=r3(b);o.duckDb[c]=db(d);o.eff[c]=r3(b*d*m)})}
  return o}

 /* ---------- the mixer panel (#mix) and the header controls (#bSnd mute toggle, #bVol opens the panel) ---------- */
 let lastPrev=0;
 const PREV={master:()=>sfx('key'),amb:()=>cue('preview-amb'),mus:()=>cue('preview-mus'),sfx:()=>sfx('key'),voice:()=>vPreview()};   // Δ4: the glitch, the 50 Hz signature, two words of the voice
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
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep(0);else wake()});   // ΣΤ3: silent and idle in a background tab
 ['pointerup','touchend','keydown'].forEach(ev=>addEventListener(ev,()=>{if(AC&&sndOn&&AC.state!=='running')wake()},{capture:true,passive:true}));
 return {ctx:()=>AC,bus:n=>n==='master'?N.master:N.bus[n]||null,channels:CH.slice(),names:Object.assign({},NAME),route:k=>ROUTE[k]||'sfx',
  init,set,get,mute,muted:()=>!sndOn,duck,ducked:()=>st.duck,mood,moods:MOODS.slice(),music:musState,moment,moments:Object.keys(MOM),scene,amb,cue,cues:Object.keys(CUES),ready,state,open,close,isOpen,
  step,surfaceAt,foley,foleyKeys:Object.keys(FOLEY),foleyStats,panOf,
  /* Ε1 */ under:()=>{if(!ready()||!A_.white)return false;const B=A_.cur,d=B&&B.under?B.under:N.ambIn;if(!d)return false;breathAt(AC.currentTime+.6,d,.045);return true},
  /* Ε4 */ breath:k=>{if(!ready()||!A_.white)return false;const B=A_.cur,d=B&&B.under?B.under:N.ambIn;if(!d)return false;humanBreath(AC.currentTime+.4,d,.08*(k||1));return true},
  /* Ε4γ: the cough (sfx bus — it must not sink under the line that names it); store: muffled, towards the hatch; vault: close */
  cough:o=>{o=o||{};if(!ready()||!A_.white)return false;const v=o.place==='vault',p=pan(panOf(typeof o.x==='number'?o.x:v?498:470));p.connect(N.bus.sfx);
   humanCough(AC.currentTime+.05,p,v?.2:.1,v?3000:1100);setTimeout(()=>{try{p.disconnect()}catch(e){}},1800);return true},
  /* Δ4 */ whisper,argos:{line,hush,state:voState,preview:vPreview,syllables,
   glitch:k=>{if(!ready())return false;glitchBurst(AC.currentTime+.005,k);return true},sig:()=>{if(!ready())return false;sigShot();return true}}};
})();

/* legacy entry point: every user gesture that may start the sound calls audio() */
function audio(){SND.init()}
/* sfx(k) — the legacy signature still works; sfx(k,{x}) places the sound in the scene (x 0..800 → pan ±0.6). The Δ3 foley keys
   (door, rattle, keypad, fuse, lantern, paper, book, print, vibrate, photo) and footsteps (SND.step) live inside SND. */
function sfx(k,o){if(SND.foleyKeys.includes(k))return SND.foley(k,o);
 if(k==='whisper')return SND.whisper(o);   // Δ4: around the listener (amb bus)
 if(k==='glitch')return SND.argos.glitch(.45);   // Δ4: the computed glitch (voice bus), e.g. each purged row
 if(k==='sig')return SND.argos.sig();   // Δ4: ΑΡΓΟΣ's 50 Hz signature, a 1.6 s swell (voice bus)
 if(!AC||!sndOn||!master)return;const prev=SND_OUT;let pn=null;try{SND_OUT=SND.bus(SND.route(k));const t=AC.currentTime;
 if(o&&typeof o.x==='number'){pn=AC.createStereoPanner();pn.pan.value=SND.panOf(o.x);pn.connect(SND_OUT);SND_OUT=pn;const q=pn;setTimeout(()=>{try{q.disconnect()}catch(e){}},4000)}
 if(k==='beat'){[0,.28,1,1.28].forEach((dt,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=i%2?48:56;g.gain.setValueAtTime(0,t+dt);g.gain.linearRampToValueAtTime(.5,t+dt+.02);g.gain.exponentialRampToValueAtTime(.001,t+dt+.22);o.connect(g);g.connect(SND_OUT);o.start(t+dt);o.stop(t+dt+.25)})}
 /* Ε5: ΑΡΓΟΣ's traffic picture redraws (js/puzzle.js) — a soft, falling sine and a dry tick; the machine's channel */
 if(k==='ping'){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(1320,t);o.frequency.exponentialRampToValueAtTime(860,t+.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+.45);o.connect(g);g.connect(SND_OUT);o.start(t);o.stop(t+.5);burst(t+.015,.05,{type:'bandpass',f:2600,q:2,g:.05,shape:'hit'})}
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
 /* lever: a knife switch thrown home; drop: all of them fall back; spark: an arc; hum: the 1931 board under load (Δ4: sfx bus — ΑΡΓΟΣ's own 50 Hz is 'sig') */
 if(k==='lever'){burst(t,.05,{type:'bandpass',f:900,q:1.2,g:.3,shape:'hit'});burst(t+.03,.14,{type:'lowpass',f:260,q:.8,g:.45,shape:'hit'});tone(t+.03,2600,.08,.02,'triangle')}
 if(k==='drop'){[0,.07,.15].forEach(d=>burst(t+d,.12,{type:'lowpass',f:340,q:.9,g:.35,shape:'hit'}))}
 if(k==='spark'){burst(t,.45,{type:'highpass',f:2200,q:.6,g:.28,shape:'rustle'});burst(t,.08,{type:'lowpass',f:200,q:1,g:.5,shape:'hit'});tone(t,60,.3,.06,'sawtooth',400)}
 if(k==='hum'){tone(t,50,2.2,.07,'sawtooth',300,true);tone(t,100,2.2,.04,'sine',0,true);tone(t,150,2.2,.015,'sine',0,true)}
 /* crt: a tube warming — the click, the 15 kHz-ish whine (kept low), a thump of static; crtoff: it collapses */
 if(k==='crt'){burst(t,.05,{type:'lowpass',f:400,q:1,g:.4,shape:'hit'});tone(t+.02,7800,.7,.006,'sine');burst(t+.05,.35,{type:'bandpass',f:3000,q:.7,g:.12,shape:'rustle'})}
 if(k==='crtoff'){tone(t,7800,.4,.006,'sine');tone(t,420,.5,.05,'sine',0,false,90);burst(t,.12,{type:'bandpass',f:2000,q:.8,g:.15,shape:'hit'})}
 if(k==='tick'){burst(t,.015,{type:'highpass',f:4000,q:.7,g:.05,shape:'hit'})}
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

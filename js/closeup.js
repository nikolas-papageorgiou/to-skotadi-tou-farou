/* Το Σκοτάδι του Φάρου — closeup (B5): cinematic close-ups instead of plain modals.
   One shared «camera» layer #cu inside #stage. Opening: the scene (#cv + #sv) pushes in towards the hotspot
   (transform-origin = hotspot centre), letterbox bars slide in, then a large original SVG close-up fades in.
   Closing reverses it. prefers-reduced-motion = instant cut.
   Kinds:  pad   — the salt-eaten brass keypad on the lighthouse door (interactive: [data-d], #disp)
           sw    — the old slate switchboard, three lever switches Α/Β/Γ (interactive: [data-s] with .on, #swm)
           stone — the harbour monument, carved inscription, 17 names, the fresh «Λ. Μ.» (passive)
           argos — the ARGOS console: CRT screen, red eye, log lines typed and purged in step with the dialogue (passive)
           lock  — Ε1: the store's four-wheel padlock (interactive: [data-w] wheels, [data-wu]/[data-wd] arrows, [data-pull])
           wall  — Ε1: Markos's notes above the racks, lit red from below (passive)
           danai — Ζ10: Danae's photo by the café's telephone and the village's jar under it (passive)
           lens  — Ε2: the lamp room's lens and its 1931 mechanism (interactive: [data-sh] shutters, [data-pin], [data-crank])
           plot, dash — Ε5: ΑΡΓΟΣ's traffic picture and the 08:00 board (interactive; registered by js/puzzle.js via CU.reg)
   Interactive close-ups wait for the player; passive ones run beside the dialogue in #dlg and close themselves when
   the dialogue goes idle (engine idle()). Close: «Πίσω» (#cuBack), Esc, right click, a click on the letterbox bars
   (or, in an interactive one, on the background outside the device). Walking, clock and whispers stand still while
   a close-up is open. Classic script, loaded after bag.js and before main.js; shares the global scope.
   API: cuOpen(kind,opts) · cuClose(now) · cuIsOpen() · cuKind() · cuLine(who,text,cue) (called by say/ask: ARGOS lines
   echo on the screen; cues 'type'|'purge'|'shots'|'dead'|'blink'|'advisor'|'restore') · CU.pad(st) · CU.sw(n,st).
   State classes on #cu: .on (bars in) → .art (picture in) → .ready (accepts input); data-cu = kind. */
const CU=(()=>{
 const el=$('#cu'),art=$('#cuArt'),ttl=$('#cuT'),sub=$('#cuSub'),back=$('#cuBack');
 const RMQ=RMOT;   // ΣΤ2: the shared reduced-motion switch (js/a11y.js)
 let kind=null,tok=0,typeQ=[],typing=0,qgen=0,scrMode='',lastTouch=-1e9,retFocus=null,pend=null,amode='';
 const ACT={pad:1,sw:1,lock:1,lens:1};
 const HS={danai:['cafe','danaiPh'],phone:['',''],pad:['tower','door'],sw:['inside','box'],argos:['inside','argos'],stone:['harbor','plaque'],lock:['tower','shed'],wall:['store','wall'],lens:['lamp','mech']};
 const TTL={danai:'Η φωτογραφία της Δανάης',phone:'Το κινητό σου',pad:'Η κλειδαριά της πόρτας',sw:'Ο ηλεκτρικός πίνακας',stone:'Το μνημείο των πνιγμένων',argos:'ΑΡΓΟΣ',lock:'Το λουκέτο της αποθήκης',wall:'Ο τοίχος του Μάρκου',lens:'Ο φακός και ο μηχανισμός'};
 const P=(x,y,w,h)=>`left:${(x/8).toFixed(3)}%;top:${(y/5).toFixed(3)}%;width:${(w/8).toFixed(3)}%;height:${(h/5).toFixed(3)}%`;
 /* deterministic noise for specks, so a close-up looks the same every time */
 const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const caps=s=>s.normalize('NFD').replace(/́/g,'').toUpperCase().normalize('NFC');
 const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const later=(ms,f)=>{const t=tok;if(RMQ.matches||!ms)return f();setTimeout(()=>{if(t===tok)f()},ms)};

 /* ---------- shared SVG bits ---------- */
 /* turbulence → alpha threshold: organic flaking paint / patina (k = sharpness, c = coverage) */
 const flake=(id,f,seed,k,c)=>`<filter id="${id}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="4" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${k} 0 0 0 ${c}"/><feComposite in="SourceGraphic" operator="in"/></filter>`;
 const grain=(id,f,op)=>`<filter id="${id}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 ${op} 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
 const screw=(x,y,r,a,miss)=>miss?`<circle cx="${x}" cy="${y}" r="${r*.75}" fill="#0a0604"/><circle cx="${x}" cy="${y}" r="${r*.75}" fill="none" stroke="#5a2c10" stroke-width="2"/><path d="M${x-3} ${y+r*.6}Q${x-5} ${y+60} ${x-1} ${y+120}L${x+3} ${y+120}Q${x+5} ${y+60} ${x+4} ${y+r*.6}Z" fill="url(#cuStreak)" filter="url(#cuSoft)"/>`
  :`<circle cx="${x+1.5}" cy="${y+2}" r="${r}" fill="#000" opacity=".6"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#cuScrew)"/><path d="M${x-r*.8} ${y}H${x+r*.8}" stroke="#1a1208" stroke-width="${r*.32}" transform="rotate(${a} ${x} ${y})" stroke-linecap="round"/><path d="M${x-r*.7} ${y+1.2}H${x+r*.7}" stroke="#f3dfa5" stroke-width="1" opacity=".35" transform="rotate(${a} ${x} ${y})"/>`;
 const engr=(x,y,t,sz,anc='middle',ls=2,fill='#2a1a08',hi='#f6e2a8')=>`<text x="${x}" y="${y+1.2}" font-size="${sz}" text-anchor="${anc}" letter-spacing="${ls}" fill="${hi}" opacity=".45" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700">${t}</text><text x="${x}" y="${y}" font-size="${sz}" text-anchor="${anc}" letter-spacing="${ls}" fill="${fill}" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700">${t}</text>`;
 const commonDefs=`<filter id="cuSoft" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="cuBlur6" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <linearGradient id="cuStreak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a3a12" stop-opacity=".85"/><stop offset=".45" stop-color="#6a2a0c" stop-opacity=".45"/><stop offset="1" stop-color="#4a1c08" stop-opacity="0"/></linearGradient>
  <radialGradient id="cuScrew" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f0d690"/><stop offset=".45" stop-color="#a7843f"/><stop offset="1" stop-color="#3a2a10"/></radialGradient>
  <radialGradient id="cuRiv" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7d8e8f"/><stop offset=".5" stop-color="#2d3a3c"/><stop offset="1" stop-color="#0b1112"/></radialGradient>`;
 const svg=(cls,body,defs='')=>`<svg class="${cls}" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;

 /* ================= 1. the keypad on the lighthouse door (code 1887) ================= */
 const KX=[432,526,620],KY=[76,166,256,346],KW=84,KH=80;
 const KEYS=['1','2','3','4','5','6','7','8','9','C','0','OK'];
 function keyCap(d,i){
  const worn=d==='1'||d==='8'||d==='7'||d==='OK',R=mb(31+i*7);
  let sp='';if(!worn)for(let j=0;j<9;j++){const c=R()<.5,x=c?8+R()*14:62+R()*14,y=c?52+R()*14:8+R()*12;sp+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1+R()*2.4).toFixed(1)}" fill="${R()<.6?'#4f9a86':'#2f6a5c'}" opacity="${(.45+R()*.4).toFixed(2)}"/>`}
  const g=d==='C'?'Σβήσε':d==='OK'?'ΟΚ':d,sz=d==='C'?17:d==='OK'?30:42,y=d==='C'?47:d==='OK'?51:56;
  return `<svg viewBox="0 0 84 80" aria-hidden="true"><rect x="3" y="6" width="80" height="73" rx="11" fill="#000" opacity=".55"/>
  <g class="cap"><rect x="2" y="2" width="78" height="70" rx="11" fill="url(#${worn?'cuKw':'cuKt'})" stroke="#1d1305" stroke-width="2"/>
  <rect x="8" y="7" width="66" height="56" rx="8" fill="url(#${worn?'cuKwf':'cuKtf'})"/>
  ${worn?'<ellipse cx="41" cy="35" rx="19" ry="14" fill="#fff0c0" opacity=".13"/><ellipse cx="35" cy="28" rx="7" ry="4" fill="#fffbe8" opacity=".22"/>':'<rect x="8" y="7" width="66" height="56" rx="8" fill="none" stroke="#1e1405" stroke-width="3" opacity=".5"/>'}
  ${sp}
  <text x="41" y="${y+1.4}" font-size="${sz}" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#fff0c0" opacity="${worn?.18:.4}">${g}</text>
  <text x="41" y="${y}" font-size="${sz}" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#1e1306" opacity="${worn?.5:.9}">${g}</text>
  <path d="M10 5H72" stroke="#fff6d8" stroke-width="1.5" opacity="${worn?.55:.22}" stroke-linecap="round"/></g></svg>`;
 }
 function padArt(){
  const R=mb(1887);
  let riv='';for(let x=24;x<250;x+=46)riv+=`<circle cx="${x}" cy="${143.5}" r="7" fill="#000" opacity=".6"/><circle cx="${x}" cy="142" r="7" fill="url(#cuRiv)"/><circle cx="${x}" cy="${383.5}" r="7" fill="#000" opacity=".6"/><circle cx="${x}" cy="382" r="7" fill="url(#cuRiv)"/>`;
  let st='';for(let x=24;x<250;x+=46){const l=40+R()*90;st+=`<path d="M${x-4} 148Q${x-5} ${148+l/2} ${x-2} ${148+l}H${x+3}Q${x+5} ${148+l/2} ${x+4} 148Z" fill="url(#cuStreak)" filter="url(#cuSoft)" opacity="${(.5+R()*.5).toFixed(2)}"/>`;
   const l2=30+R()*70;st+=`<path d="M${x-4} 388Q${x-5} ${388+l2/2} ${x-2} ${388+l2}H${x+3}Q${x+5} ${388+l2/2} ${x+4} 388Z" fill="url(#cuStreak)" filter="url(#cuSoft)" opacity=".7"/>`}
  let sock='';KY.forEach(y=>KX.forEach(x=>{sock+=`<rect x="${x-5}" y="${y-4}" width="${KW+10}" height="${KH+10}" rx="14" fill="#140d04"/><rect x="${x-5}" y="${y-4}" width="${KW+10}" height="${KH+10}" rx="14" fill="none" stroke="#e8cf8a" stroke-width="1" opacity=".25"/>`}));
  let grille='';for(let j=0;j<4;j++)for(let i=0;i<5;i++)grille+=`<circle cx="${300+i*21}" cy="${362+j*15}" r="4.2" fill="#0e0903"/><circle cx="${300.8+i*21}" cy="${363.2+j*15}" r="4.2" fill="none" stroke="#f0d690" stroke-width=".8" opacity=".35"/>`;
  const defs=commonDefs+flake('cuRustT','.035 .05',11,'3','-1.2')+flake('cuPaint','.008 .013',3,'9','-3.9')+flake('cuPaint2','.02 .03',8,'10','-6.2')+flake('cuVerd','.028',21,'7','-3.6')+grain('cuGrit','.85',.16)+
   `<linearGradient id="cuIron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d2629"/><stop offset="1" stop-color="#07090a"/></linearGradient>
   <linearGradient id="cuBrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b89350"/><stop offset=".45" stop-color="#7c602c"/><stop offset="1" stop-color="#3a2a10"/></linearGradient>
   <linearGradient id="cuKw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfa062"/><stop offset=".6" stop-color="#86692f"/><stop offset="1" stop-color="#3e2e12"/></linearGradient>
   <radialGradient id="cuKwf" cx=".45" cy=".42" r=".62"><stop offset="0" stop-color="#cdb072"/><stop offset=".7" stop-color="#8a6c32"/><stop offset="1" stop-color="#5e4a22"/></radialGradient>
   <linearGradient id="cuKt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8c7442"/><stop offset=".6" stop-color="#5a4620"/><stop offset="1" stop-color="#2e2310"/></linearGradient>
   <radialGradient id="cuKtf" cx=".45" cy=".4" r=".75"><stop offset="0" stop-color="#8a7344"/><stop offset="1" stop-color="#4c3c1c"/></radialGradient>
   <linearGradient id="cuLcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d231c"/><stop offset="1" stop-color="#061410"/></linearGradient>
   <radialGradient id="cuMoonL" cx="0" cy="0" r="1.1"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".38"/><stop offset=".55" stop-color="#9fb8c0" stop-opacity=".08"/><stop offset="1" stop-color="#9fb8c0" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuLant" cx=".1" cy="1" r=".95"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".42"/><stop offset=".6" stop-color="#ffb04a" stop-opacity=".06"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuVig" cx=".5" cy=".56" r=".6"><stop offset=".18" stop-color="#000" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity=".96"/></radialGradient>
   <radialGradient id="cuVerdM" cx=".5" cy=".5" r=".66"><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></radialGradient>
   <mask id="cuVerdMask"><rect x="250" y="58" width="476" height="384" fill="url(#cuVerdM)"/></mask>
   <clipPath id="cuPlateC"><rect x="250" y="58" width="476" height="384" rx="22"/></clipPath>`;
  const body=`<rect width="800" height="500" fill="url(#cuIron)"/>
  <rect width="760" height="500" fill="#6a2c10" filter="url(#cuRustT)" opacity=".9"/>
  <rect width="760" height="500" fill="#1f414b" filter="url(#cuPaint)"/>
  <rect width="760" height="500" fill="#41707c" filter="url(#cuPaint2)" opacity=".55"/>
  <path d="M0 120H750V164H0ZM0 360H750V404H0Z" fill="#0b1213" opacity=".55"/><path d="M0 121H750M0 361H750" stroke="#9fb8c0" stroke-width="1.5" opacity=".35"/><path d="M0 163H750M0 403H750" stroke="#000" stroke-width="3" opacity=".7"/>
  <path d="M150 0V500" stroke="#000" stroke-width="5" opacity=".75"/><path d="M153 0V500" stroke="#8fb0b8" stroke-width="1.2" opacity=".3"/>
  <rect x="0" y="196" width="118" height="52" fill="#111819"/><rect x="0" y="196" width="118" height="52" fill="#6a2c10" filter="url(#cuRustT)" opacity=".85"/><path d="M0 197H118" stroke="#9fb8c0" opacity=".35"/><circle cx="96" cy="222" r="11" fill="url(#cuRiv)"/><circle cx="40" cy="222" r="9" fill="url(#cuRiv)"/>
  ${st}${riv}
  <rect x="748" y="0" width="6" height="500" fill="#020303"/>
  <rect x="754" y="0" width="46" height="500" fill="#b9b5a8"/><rect x="754" y="0" width="46" height="500" fill="#6d6a60" filter="url(#cuPaint2)" opacity=".6"/><rect x="754" y="0" width="46" height="500" fill="#000" opacity=".35"/><path d="M762 40l10 30l-6 40M780 210l-8 50l6 30" stroke="#3a3832" stroke-width="1.4" fill="none"/>
  <rect width="760" height="500" fill="#fff" filter="url(#cuGrit)"/>
  <g class="dev">
   <rect x="262" y="72" width="476" height="384" rx="22" fill="#000" opacity=".7" filter="url(#cuBlur6)"/>
   <rect x="250" y="58" width="476" height="384" rx="22" fill="url(#cuBrass)"/>
   <g clip-path="url(#cuPlateC)"><rect x="250" y="58" width="476" height="384" fill="#3f8f7b" filter="url(#cuVerd)" mask="url(#cuVerdMask)" opacity=".9"/><rect x="250" y="58" width="476" height="384" fill="#2a5a4c" filter="url(#cuVerd)" opacity=".18"/>
    <rect x="250" y="58" width="476" height="384" fill="#000" filter="url(#cuGrit)" opacity=".7"/>
    <path d="M520 442Q526 470 524 500H548Q544 470 556 442Z" fill="url(#cuStreak)"/></g>
   <rect x="251.5" y="59.5" width="473" height="381" rx="21" fill="none" stroke="#f6dfa0" stroke-width="2.5" opacity=".45"/>
   <rect x="250" y="58" width="476" height="384" rx="22" fill="none" stroke="#1a1004" stroke-width="2"/>
   ${sock}
   <rect x="276" y="100" width="134" height="100" rx="10" fill="#140d04"/><rect x="284" y="108" width="118" height="84" rx="6" fill="url(#cuLcd)"/>
   <path d="M290 112L330 112L298 188L288 188Z" fill="#cfe9df" opacity=".06"/><rect x="276" y="100" width="134" height="100" rx="10" fill="none" stroke="#f0d690" stroke-width="1" opacity=".35"/>
   <circle cx="343" cy="236" r="17" fill="#1a1208"/><circle cx="343" cy="236" r="17" fill="none" stroke="url(#cuScrew)" stroke-width="3.5"/>
   ${engr(343,290,'ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ',14,'middle',1.5)}${engr(343,310,'ΘΥΡΑ · ΚΩΔΙΚΟΣ',11,'middle',2.5)}${engr(343,330,'Νο 0417',10,'middle',2)}
   ${grille}
   ${screw(272,80,11,30)}${screw(704,80,11,-50)}${screw(272,420,11,75)}${screw(704,420,11,0,1)}
  </g>
  <rect width="800" height="500" fill="url(#cuMoonL)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuLant)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuVig)"/>`;
  const fx=`<defs><radialGradient id="cuLedR"><stop offset="0" stop-color="#ff6a50" stop-opacity=".85"/><stop offset="1" stop-color="#ff2a10" stop-opacity="0"/></radialGradient><radialGradient id="cuLedG"><stop offset="0" stop-color="#7dffb0" stop-opacity=".9"/><stop offset="1" stop-color="#20ff80" stop-opacity="0"/></radialGradient></defs>
   <g class="led"><circle class="halo r" cx="343" cy="236" r="46" fill="url(#cuLedR)"/><circle class="halo g" cx="343" cy="236" r="60" fill="url(#cuLedG)"/><circle class="bulb" cx="343" cy="236" r="9"/><circle cx="340" cy="233" r="3" fill="#fff" opacity=".6"/></g>`;
  const keys=KEYS.map((d,i)=>{const c=i%3,r=Math.floor(i/3);return `<button class="cu-key" data-d="${d}" style="${P(KX[c],KY[r],KW,KH)}" aria-label="${d==='C'?'Σβήσε':d==='OK'?'Εντάξει':d}">${keyCap(d,i)}</button>`}).join('');
  return svg('cu-bg',body,defs)+svg('cu-fx',fx)+`<div class="cu-disp dev" id="disp" style="${P(284,108,118,84)}"></div><div class="cu-keys dev" id="keys">${keys}</div><div class="cu-flash"></div>`;
 }

 /* ================= 2. the switchboard (order Β-Γ-Α) =================
    black slate with brass, three porcelain lever switches, enamel labels, the voltmeter, a scorched fuse holder,
    cloth cables down both edges and, at the right, the red eye of ARGOS's grey box spilling onto the slate */
 const SWX={'Α':230,'Β':400,'Γ':570},SWN={'Α':'ΛΥΧΝΙΑ','Β':'ΤΡΟΦΟΔΟΣΙΑ','Γ':'ΠΕΡΙΣΤΡΟΦΗ'};
 const SWY=196,DCY=124,DPV=142; /* button top; dial centre; needle pivot (Γ1 fix 3: 20 lower, clear of the top bar) */
 function lever(k){ /* local box 156x256 = global (x-78, 196) — enamel plate, jaw, lever (pivot 78,150) */
  return `<svg viewBox="0 0 156 256" aria-hidden="true">
  <g><rect x="10" y="3" width="140" height="34" rx="5" fill="#000" opacity=".5"/><rect x="8" y="0" width="140" height="34" rx="5" fill="url(#cuEnamel)" stroke="#16263c" stroke-width="2"/>
   <path d="M128 0h20v7Q140 11 134 3Z" fill="#141210"/><path d="M8 27q7 0 9 7h-9z" fill="#141210"/><circle cx="16" cy="6" r="2" fill="#6b5a3a"/><circle cx="140" cy="28" r="2" fill="#6b5a3a"/>
   <circle cx="31" cy="17" r="12" fill="#1d3a66"/><text x="31" y="24" font-size="19" font-weight="700" font-family="Advent Pro,Noto Sans,sans-serif" text-anchor="middle" fill="#f1ecdf">${k}</text>
   <text x="92" y="23" font-size="${k==='Α'?16:13}" font-weight="700" letter-spacing=".5" font-family="Advent Pro,Noto Sans,sans-serif" text-anchor="middle" fill="#1d3a66" textLength="${k==='Α'?60:88}" lengthAdjust="spacingAndGlyphs">${SWN[k]}</text></g>
  <path d="M60 50h10v26h-10zM86 50h10v26h-10z" fill="url(#cuCu)" stroke="#2a1405" stroke-width="1.5"/><path d="M57 50h42" stroke="#2a1405" stroke-width="4"/>
  <g class="lv"><rect x="72" y="62" width="12" height="92" rx="4" fill="url(#cuSteel)" stroke="#0a0a0a" stroke-width="1.5"/><path d="M75 68V146" stroke="#e6eef0" stroke-width="1.2" opacity=".5"/>
   <rect x="61" y="40" width="34" height="34" rx="9" fill="#0c0b0a" stroke="#000" stroke-width="1.5"/><path d="M66 44Q70 42 74 43V70Q68 70 66 66Z" fill="#7a736b" opacity=".55"/><rect x="61" y="54" width="34" height="3" fill="#2b2622"/></g>
  <circle cx="78" cy="150" r="15" fill="url(#cuScrew)" stroke="#1a1004" stroke-width="2"/><circle cx="78" cy="150" r="5" fill="#1a1208"/>
  <g class="spk" transform="translate(78 58)"><circle r="30" fill="url(#cuSpkG)"/><path d="M0 0L-26 -14M0 0L22 -20M0 0L30 6M0 0L-20 18M0 0L6 -30M0 0L-32 2M0 0L14 24" stroke="#fffbe0" stroke-width="2.2" stroke-linecap="round"/><path d="M0 0L-14 -26M0 0L28 -8M0 0L-8 28" stroke="#9fd8ff" stroke-width="1.4"/></g>
  </svg>`;
 }
 function swArt(){
  const R=mb(331);
  let veins='';for(let i=0;i<7;i++){let x=110+R()*580,y=30,d=`M${x.toFixed(0)} ${y}`;while(y<470){x+=(R()-.5)*60;y+=30+R()*40;d+=` L${x.toFixed(0)} ${Math.min(470,y).toFixed(0)}`}veins+=`<path d="${d}" stroke="#6a767e" stroke-width="${(.6+R()*1.2).toFixed(1)}" fill="none" opacity="${(.1+R()*.18).toFixed(2)}"/>`}
  const pa=(a,r)=>[(400+Math.sin(a*Math.PI/180)*r).toFixed(1),(DPV-Math.cos(a*Math.PI/180)*r).toFixed(1)];
  let ticks='';for(let i=0;i<=30;i++){const a=-58+i*94/30,p0=pa(a,i%5?46:42),p1=pa(a,52);ticks+=`<path d="M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}" stroke="#1c1a16" stroke-width="${i%5?1:2}"/>`}
  const nums=[0,100,200,300].map((n,i)=>{const p=pa(-58+i*31.3,33);return `<text x="${p[0]}" y="${(+p[1]+3).toFixed(1)}" font-size="9.5" text-anchor="middle" font-family="Advent Pro,sans-serif" font-weight="700" fill="#1c1a16">${n}</text>`}).join('');
  const ra=pa(18,52),rb=pa(36,52);
  /* a cloth-braided cable bundle down one edge of the slate, tied with twine */
  const bundle=(x,dir)=>{let s='';[0,1,2,3].forEach(i=>{const xx=x+dir*i*9,c=['#3a2a1c','#2a2622','#4a2418','#2e2a1e'][i],d=`M${xx} -10C${xx+dir*8} 160 ${xx-dir*6} 320 ${xx+dir*4} 510`;
   s+=`<path d="${d}" stroke="#050403" stroke-width="12" fill="none"/><path d="${d}" stroke="${c}" stroke-width="8" fill="none"/><path d="${d}" stroke="#000" stroke-width="8" stroke-dasharray="1.5 3" fill="none" opacity=".5"/><path d="${d}" stroke="#d8cdb8" stroke-width="1" fill="none" opacity=".18" transform="translate(-2 0)"/>`});
   [120,300,430].forEach(y=>{s+=`<path d="M${x-8} ${y}Q${x+dir*14} ${y+6} ${x+dir*36} ${y}" stroke="#b9a27a" stroke-width="3" fill="none" opacity=".75"/><path d="M${x-8} ${y+5}Q${x+dir*14} ${y+11} ${x+dir*36} ${y+5}" stroke="#8a7650" stroke-width="2" fill="none" opacity=".6"/>`});return s};
  const defs=commonDefs+grain('cuGrit2','.9',.12)+flake('cuSoot','.05',5,'5','-2.2')+
   `<linearGradient id="cuSlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#20272a"/><stop offset="1" stop-color="#07090a"/></linearGradient>
   <linearGradient id="cuWallS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2622"/><stop offset="1" stop-color="#0c0a09"/></linearGradient>
   <linearGradient id="cuPorc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6dfcd"/><stop offset="1" stop-color="#7d7665"/></linearGradient>
   <linearGradient id="cuCu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c97a3a"/><stop offset=".5" stop-color="#f0ab72"/><stop offset="1" stop-color="#6a3210"/></linearGradient>
   <linearGradient id="cuSteel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d5a5f"/><stop offset=".45" stop-color="#c2ced1"/><stop offset="1" stop-color="#22292c"/></linearGradient>
   <linearGradient id="cuEnamel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f1e2"/><stop offset="1" stop-color="#cfc5aa"/></linearGradient>
   <radialGradient id="cuFace" cx=".45" cy=".35" r=".8"><stop offset="0" stop-color="#efe5cb"/><stop offset="1" stop-color="#a99b78"/></radialGradient>
   <radialGradient id="cuSpkG"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd36a" stop-opacity=".7"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuLampW" cx=".3" cy=".1" r=".75"><stop offset="0" stop-color="#ffd590" stop-opacity=".3"/><stop offset=".55" stop-color="#ffb860" stop-opacity=".05"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuRedS" cx="1" cy=".6" r=".55"><stop offset="0" stop-color="#ff2a10" stop-opacity=".38"/><stop offset="1" stop-color="#ff2a10" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuVig2" cx=".42" cy=".42" r=".7"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></radialGradient>`;
  const body=`<rect width="800" height="500" fill="url(#cuWallS)"/><rect width="800" height="500" fill="#000" filter="url(#cuGrit2)"/>
  <rect x="122" y="40" width="580" height="450" fill="#000" opacity=".75" filter="url(#cuBlur6)"/>
  <rect x="110" y="20" width="580" height="480" rx="6" fill="url(#cuSlate)"/>${veins}<rect x="110" y="20" width="580" height="480" rx="6" fill="#fff" filter="url(#cuGrit2)" opacity=".35"/>
  <rect x="111" y="21" width="578" height="478" rx="6" fill="none" stroke="#7d8a90" stroke-width="1.5" opacity=".4"/>
  ${screw(134,66,9,20)}${screw(666,66,9,-40)}${screw(134,470,9,80)}${screw(666,470,9,10)}
  <ellipse cx="250" cy="110" rx="78" ry="56" fill="#000" filter="url(#cuSoot)" opacity=".9"/>
  <rect x="210" y="78" width="82" height="64" rx="8" fill="url(#cuPorc)" stroke="#2a251c" stroke-width="2"/><path d="M222 84l8 20l-4 30" stroke="#5b5342" stroke-width="1" fill="none"/>
  <rect x="222" y="96" width="58" height="28" rx="12" fill="#ddd2b8" stroke="#2a251c" stroke-width="2"/><rect x="218" y="94" width="12" height="32" rx="3" fill="url(#cuCu)"/><rect x="272" y="94" width="12" height="32" rx="3" fill="url(#cuCu)"/>
  <text x="251" y="114.5" font-size="11" text-anchor="middle" font-family="Advent Pro,sans-serif" font-weight="700" fill="#7a1c14">63 A</text>
  <rect x="211" y="168" width="84" height="18" rx="3" fill="#000" opacity=".5"/><rect x="209" y="166" width="84" height="18" rx="3" fill="url(#cuEnamel)" stroke="#16263c" stroke-width="1.5"/><text x="251" y="179.5" font-size="11.5" text-anchor="middle" letter-spacing="2" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#1d3a66">ΚΕΝΤΡΙΚΗ</text>
  <circle cx="402" cy="${DCY+6}" r="70" fill="#000" opacity=".7" filter="url(#cuBlur6)"/>
  <circle cx="400" cy="${DCY}" r="64" fill="url(#cuScrew)"/><circle cx="400" cy="${DCY}" r="57" fill="url(#cuFace)"/>
  <path d="M${ra[0]} ${ra[1]}A52 52 0 0 1 ${rb[0]} ${rb[1]}" stroke="#a8281d" stroke-width="6" fill="none" opacity=".8"/>
  ${ticks}${nums}<text x="400" y="${DCY+40}" font-size="10" text-anchor="middle" letter-spacing="3" font-family="Advent Pro,sans-serif" font-weight="700" fill="#1c1a16">ΒΟΛΤ</text>
  <path d="M356 ${DCY-30}Q400 ${DCY-54} 444 ${DCY-30}" stroke="#fff" stroke-width="5" fill="none" opacity=".16" stroke-linecap="round"/>
  ${engr(560,104,'ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ',13,'middle',2,PAL.chalk,PAL.slateDk)}${engr(560,124,'ΠΙΝΑΚΑΣ ΛΥΧΝΙΑΣ · 1931',10,'middle',1,PAL.chalk,PAL.slateDk)}<path d="M500 132H620" stroke="#b9c3c6" stroke-width=".8" opacity=".35"/>
  ${['Α','Β','Γ'].map(k=>{const x=SWX[k];return `<rect x="${x-46}" y="${SWY+48}" width="92" height="176" rx="10" fill="#000" opacity=".6" filter="url(#cuBlur6)"/><rect x="${x-44}" y="${SWY+40}" width="88" height="172" rx="10" fill="url(#cuPorc)" stroke="#2a251c" stroke-width="2"/><path d="M${x-30} ${SWY+50}l6 30l-8 40" stroke="#6a6252" stroke-width="1" fill="none" opacity=".7"/>${screw(x-30,SWY+196,5,40)}${screw(x+30,SWY+196,5,-20)}`}).join('')}
  ${bundle(128,1)}${bundle(672,-1)}
  <path d="M690 330C730 330 760 350 800 350" stroke="#050403" stroke-width="12" fill="none"/><path d="M690 330C730 330 760 350 800 350" stroke="#2b2c2e" stroke-width="8" fill="none"/>
  <rect x="742" y="250" width="70" height="140" rx="6" fill="#3e4446"/><rect x="742" y="250" width="70" height="140" rx="6" fill="#000" filter="url(#cuGrit2)" opacity=".6"/><rect x="742" y="250" width="70" height="140" rx="6" fill="#000" opacity=".45"/>
  <rect width="800" height="500" fill="url(#cuLampW)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuRedS)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuVig2)"/>`;
  const fx=`<defs><radialGradient id="cuEyeS"><stop offset="0" stop-color="#ff5a40"/><stop offset="1" stop-color="#ff2a10" stop-opacity="0"/></radialGradient><radialGradient id="cuHum" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe7ad" stop-opacity=".5"/><stop offset="1" stop-color="#ffe7ad" stop-opacity="0"/></radialGradient></defs>
   <circle class="hum-glow" cx="400" cy="${DCY}" r="120" fill="url(#cuHum)"/>
   <g class="ndl"><path d="M400 ${DPV}L398 ${DPV-46}L400 ${DPV-52}L402 ${DPV-46}Z" fill="#141210"/><path d="M400 ${DPV}L400 ${DPV-50}" stroke="#a8281d" stroke-width="1.2"/></g><circle cx="400" cy="${DPV}" r="6.5" fill="url(#cuScrew)"/>
   <g class="aeye"><circle cx="768" cy="282" r="18" fill="url(#cuEyeS)"/><circle cx="768" cy="282" r="4.5" fill="#ff4a30"/></g>`;
  const sws=['Α','Β','Γ'].map(k=>{const x=SWX[k];return `<button class="cu-sw" data-s="${k}" style="${P(x-78,SWY,156,256)}" aria-label="Διακόπτης ${k} — ${SWN[k].toLowerCase()}">${lever(k)}</button>`}).join('');
  return svg('cu-bg',body,defs)+svg('cu-fx',fx)+`<div class="cu-sws dev" id="sws">${sws}</div><div class="cu-flash"></div>`;
 }

 /* ================= 3. the monument: salt-eaten marble in raking moonlight ================= */
 const NAMES=['ΝΙΚ. ΒΕΡΓΗΣ · 41','ΙΩΑΝ. ΚΑΛΑΦΑΤΗΣ · 38','ΜΙΧ. ΣΚΟΥΡΤΗΣ · 22','ΑΝΤ. ΦΡΑΓΚΟΣ · 14','ΓΕΩΡ. ΜΑΡΓΑΡΙΤΗΣ · 57','ΔΗΜ. ΒΑΡΔΑΚΗΣ · 33','ΣΤΑΜ. ΓΛΑΡΟΣ · 19','ΕΜΜ. ΡΟΥΣΣΟΣ · 46','ΠΑΝ. ΚΑΒΟΥΡΗΣ · 29',
  'ΧΡΗΣΤ. ΑΛΜΥΡΟΣ · 61','ΘΕΟΔ. ΛΙΒΑΔΑΣ · 25','ΚΩΝΣΤ. ΣΦΟΥΓΓΑΡΑΣ · 52','ΒΑΣ. ΠΕΤΡΙΤΗΣ · 17','ΦΡΑΓΚ. ΒΙΔΑΛΗΣ · 44','ΛΑΜΠΡ. ΧΑΛΚΙΑΣ · 36','ΣΠΥΡ. ΚΟΥΛΟΥΡΗΣ · 30','ΑΓΓ. ΚΑΡΑΒΑΣ · 21'];
 function stoneArt(o){
  const fresh=!!o.fresh,R=mb(17),serif='GFS Didot,Noto Serif,Georgia,serif';
  /* textLength keeps the carving inside the stone whatever serif the browser falls back to */
  const col=(i0,n,x)=>{let s='';for(let i=0;i<n;i++){const t=NAMES[i0+i];s+=`<text x="${x}" y="${242+i*17.2}" font-size="13.5" text-anchor="middle" letter-spacing="1" textLength="${Math.min(186,t.length*8.4).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${t}</text>`}return s};
  const words=`<g font-family="${serif}" font-weight="700" fill="#000">
    <text x="400" y="142" font-size="23" text-anchor="middle" textLength="384" lengthAdjust="spacingAndGlyphs">ΣΤΟΥΣ ΝΑΥΤΙΚΟΥΣ ΤΗΣ ΑΛΚΥΟΝΗΣ</text>
    <text x="400" y="168" font-size="23" text-anchor="middle" textLength="384" lengthAdjust="spacingAndGlyphs">ΠΟΥ ΧΑΘΗΚΑΝ ΣΤΗ ΜΕΓΑΛΗ ΘΥΕΛΛΑ</text>
    <text x="400" y="210" font-size="38" text-anchor="middle" textLength="146" lengthAdjust="spacingAndGlyphs">1887</text>
    ${col(0,9,295)}${col(9,8,505)}
    <path d="M300 224H500M392 224l8 -4l8 4l-8 4z" stroke="#000" stroke-width="2.5"/>
    <g transform="translate(400 70) scale(.85) translate(-400 -54)"><path d="M400 62V100M386 70H414M380 92Q400 112 420 92M380 92l-6 -4M420 92l6 -4" stroke="#000" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="400" cy="59" r="5" fill="none" stroke="#000" stroke-width="3"/></g>
    ${fresh?`<text x="400" y="404" font-size="23" text-anchor="middle" textLength="88" lengthAdjust="spacingAndGlyphs">Λ. Μ.</text>`:''}</g>`;
  /* the relief: the inscription is cut into the height map, then lit by a low moon from the upper left */
  const defs=commonDefs+grain('cuGrit3','.95',.18)+flake('cuLichen','.06',9,'8','-5.6')+flake('cuSalt','.09 .05',13,'9','-5')+
   `<mask id="cuCut" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="500"><rect width="800" height="500" fill="#fff"/><g opacity=".78">${words}</g></mask>
   <clipPath id="cuSteleC"><path d="M170 500V110Q170 40 240 34Q400 4 560 34Q630 40 630 110V500Z"/></clipPath>
   <filter id="cuRelief" x="160" y="0" width="480" height="500" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="5" seed="7" result="n"/>
    <feComposite in="SourceAlpha" in2="n" operator="arithmetic" k1="0" k2="1" k3=".32" k4="-.16" result="h0"/>
    <feGaussianBlur in="h0" stdDeviation=".7" result="h"/>
    <feDiffuseLighting in="h" surfaceScale="8" diffuseConstant="1.25" lighting-color="#c9dce8" result="lit"><feDistantLight azimuth="212" elevation="19"/></feDiffuseLighting>
    <feTurbulence type="fractalNoise" baseFrequency=".008 .02" numOctaves="3" seed="2" result="st"/>
    <feColorMatrix in="st" type="matrix" values=".25 0 0 0 .5  .25 0 0 0 .49  .25 0 0 0 .46  0 0 0 0 1" result="alb"/>
    <feComposite in="lit" in2="alb" operator="arithmetic" k1="1.15" k2="0" k3="0" k4="0"/></filter>
   <linearGradient id="cuRake" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".4" stop-color="#020608" stop-opacity=".18"/><stop offset=".75" stop-color="#020608" stop-opacity=".62"/><stop offset="1" stop-color="#010304" stop-opacity=".93"/></linearGradient>
   <radialGradient id="cuFoot" cx=".5" cy="1.05" r=".55"><stop offset="0" stop-color="#010304" stop-opacity=".75"/><stop offset="1" stop-color="#010304" stop-opacity="0"/></radialGradient>
   <linearGradient id="cuNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03080b"/><stop offset=".6" stop-color="#0a1c22"/><stop offset="1" stop-color="#05090a"/></linearGradient>
   <radialGradient id="cuMoonS" cx="0" cy="0" r=".9"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".3"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuBok"><stop offset="0" stop-color="#ffd37a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient>
   <linearGradient id="cuWet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1418" stop-opacity="0"/><stop offset="1" stop-color="#0a1418" stop-opacity=".55"/></linearGradient>`;
  let bok='';for(let i=0;i<7;i++)bok+=`<circle cx="${(R()<.5?20+R()*120:680+R()*110).toFixed(0)}" cy="${(250+R()*90).toFixed(0)}" r="${(8+R()*16).toFixed(0)}" fill="url(#cuBok)" opacity="${(.25+R()*.5).toFixed(2)}"/>`;
  let streaks='';for(let i=0;i<9;i++){const x=190+R()*420,y=60+R()*200,l=80+R()*220;streaks+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)}q${(R()*6-3).toFixed(1)} ${(l/2).toFixed(0)} ${(R()*4-2).toFixed(1)} ${l.toFixed(0)}" stroke="#16211f" stroke-width="${(3+R()*9).toFixed(1)}" opacity="${(.12+R()*.2).toFixed(2)}" fill="none" filter="url(#cuSoft)"/>`}
  const smooth=fresh?'':`<rect x="330" y="390" width="140" height="24" rx="4" fill="#e9eef0" opacity=".08"/><path d="M332 413H468" stroke="#fff" stroke-width="1" opacity=".12"/>`;
  const body=`<rect width="800" height="500" fill="url(#cuNight)"/>${bok}
  <path d="M0 330Q200 318 400 326T800 322V500H0Z" fill="#071114"/><path d="M0 344Q120 338 260 342M560 340Q700 334 800 338" stroke="#9fb8c0" stroke-width="1" opacity=".18" fill="none"/>
  <rect x="0" y="452" width="800" height="48" fill="#141719"/><path d="M0 452H800" stroke="#5f6a6e" stroke-width="2" opacity=".5"/>
  <path d="M186 500V120Q186 56 250 50Q400 20 550 50Q614 56 614 120V500Z" fill="#000" opacity=".8" filter="url(#cuBlur6)" transform="translate(16 10)"/>
  <g clip-path="url(#cuSteleC)"><g filter="url(#cuRelief)"><g mask="url(#cuCut)"><rect x="160" y="0" width="480" height="500" fill="#fff"/></g></g>
   ${streaks}
   <rect x="160" y="0" width="480" height="500" fill="#b89a52" filter="url(#cuLichen)" opacity=".28"/>
   <rect x="160" y="414" width="480" height="90" fill="#f4f6f2" filter="url(#cuSalt)" opacity=".5"/>
   <rect x="160" y="380" width="480" height="120" fill="url(#cuWet)"/>
   <rect x="160" y="0" width="480" height="500" fill="url(#cuRake)"/><rect x="160" y="0" width="480" height="500" fill="url(#cuFoot)"/>
   ${fresh?`<g class="fresh"><text x="400" y="404" font-size="23" text-anchor="middle" textLength="88" lengthAdjust="spacingAndGlyphs" font-family="${serif}" font-weight="700" fill="#fbf8ee" opacity=".55">Λ. Μ.</text><path d="M354 410Q400 415 448 409" stroke="#efeadf" stroke-width="5" opacity=".2" filter="url(#cuSoft)"/></g>`:smooth}
   <rect x="160" y="0" width="480" height="500" fill="#fff" filter="url(#cuGrit3)" opacity=".6"/>
  </g>
  <path d="M170 500V110Q170 40 240 34Q400 4 560 34Q630 40 630 110V500" fill="none" stroke="#e8f0f2" stroke-width="2" opacity=".18"/>
  ${fresh?`<g class="dust"><path d="M348 438Q374 427 400 429Q428 426 454 438Z" fill="#c9c3b4" opacity=".7"/><path d="M344 438H458" stroke="#6d685c" stroke-width="2" opacity=".6"/>${Array.from({length:30},()=>`<circle cx="${(352+R()*96).toFixed(1)}" cy="${(424+R()*13).toFixed(1)}" r="${(.6+R()*1.6).toFixed(1)}" fill="#ebe6d8" opacity="${(.4+R()*.5).toFixed(2)}"/>`).join('')}</g>`:''}
  <rect width="800" height="500" fill="url(#cuMoonS)" style="mix-blend-mode:screen"/>`;
  const fx=fresh?`<g class="motes">${Array.from({length:12},(_,i)=>`<circle class="mote" style="animation-delay:${(i*.53).toFixed(2)}s;--dx:${(R()*30-15).toFixed(0)}px"  cx="${(362+R()*76).toFixed(0)}" cy="${(392+R()*8).toFixed(0)}" r="${(.8+R()*1.2).toFixed(1)}" fill="#efeadf"/>`).join('')}</g>`:'';
  return svg('cu-bg dev',body,defs)+svg('cu-fx',fx);
 }

 /* ================= 4. the ARGOS console ================= */
 const HEAD='ΑΡΓΟΣ — ΑΥΤΟΝΟΜΟΣ ΕΛΕΓΧΟΣ ΦΑΡΟΥ · ΝΗΡΕΥΣ · v0.9';
 function argosArt(m){
  const R=mb(909);
  let vents='';for(let i=0;i<14;i++)vents+=`<rect x="${238+i*24}" y="44" width="14" height="5" rx="2.5" fill="#0b0d0e"/><path d="M${239+i*24} 50H${251+i*24}" stroke="#9aa3a6" stroke-width=".8" opacity=".4"/>`;
  let kb='';for(let i=0;i<13;i++)kb+=`<rect x="${172+i*36}" y="452" width="30" height="30" rx="4" fill="#202426" stroke="#08090a"/><path d="M${175+i*36} 455H${199+i*36}" stroke="#7b8588" opacity=".35"/>`;
  const defs=commonDefs+grain('cuGrit4','.8',.14)+
   `<linearGradient id="cuHouse" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4e5557"/><stop offset=".5" stop-color="#2c3133"/><stop offset="1" stop-color="#121516"/></linearGradient>
   <linearGradient id="cuBezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c3133"/><stop offset="1" stop-color="#0c0e0f"/></linearGradient>
   <filter id="cuBrush" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9 .012" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .2 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
   <radialGradient id="cuRedSpill" cx=".5" cy=".86" r=".55"><stop offset="0" stop-color="#ff2a10" stop-opacity=".42"/><stop offset="1" stop-color="#ff2a10" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuVig3" cx=".5" cy=".45" r=".72"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".8"/></radialGradient>
   <linearGradient id="cuTape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dfbf"/><stop offset="1" stop-color="#c7b98e"/></linearGradient>
   <linearGradient id="cuPlate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa4a7"/><stop offset=".5" stop-color="#6f797c"/><stop offset="1" stop-color="#4a5254"/></linearGradient>`;
  const body=`<rect width="800" height="500" fill="#0b0a09"/><rect width="800" height="500" fill="url(#pWall)" opacity=".5"/><rect width="800" height="500" fill="#000" opacity=".55"/>
  <path d="M640 0C640 30 600 40 600 60" stroke="#050505" stroke-width="14" fill="none"/><path d="M640 0C640 30 600 40 600 60" stroke="#25292a" stroke-width="9" fill="none"/>
  <rect x="152" y="40" width="520" height="440" rx="26" fill="#000" opacity=".75" filter="url(#cuBlur6)"/>
  <rect x="138" y="28" width="524" height="452" rx="24" fill="url(#cuHouse)"/><rect x="138" y="28" width="524" height="452" rx="24" fill="#fff" filter="url(#cuBrush)"/>
  <rect x="138" y="28" width="524" height="452" rx="24" fill="#000" filter="url(#cuGrit4)" opacity=".5"/>
  <rect x="139.5" y="29.5" width="521" height="449" rx="23" fill="none" stroke="#b9c2c4" stroke-width="1.5" opacity=".45"/>
  ${vents}
  ${screw(160,50,7,30)}${screw(640,50,7,-30)}${screw(160,458,7,60)}${screw(640,458,7,5)}
  <rect x="190" y="88" width="420" height="296" rx="22" fill="url(#cuBezel)" stroke="#060707" stroke-width="3"/>
  <rect x="192" y="90" width="416" height="292" rx="21" fill="none" stroke="#8b9496" stroke-width="1" opacity=".35"/>
  <text x="400" y="76" font-size="22" text-anchor="middle" letter-spacing="14" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#0d0f10">ΑΡΓΟΣ</text>
  <text x="400" y="75" font-size="22" text-anchor="middle" letter-spacing="14" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#c9d0d2" opacity=".55">ΑΡΓΟΣ</text>
  <rect x="468" y="396" width="154" height="26" rx="3" fill="url(#cuPlate)" stroke="#0b0d0e" stroke-width="1.5"/><circle cx="475" cy="409" r="2" fill="#2a2f31"/><circle cx="615" cy="409" r="2" fill="#2a2f31"/><text x="545" y="414.5" font-size="10.5" text-anchor="middle" textLength="126" lengthAdjust="spacingAndGlyphs" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#0e1112">ΝΗΡΕΥΣ ΤΕΧΝΟΛΟΓΙΕΣ · v0.9</text>
  <g transform="rotate(-4 246 410)"><rect x="170" y="396" width="152" height="26" fill="url(#cuTape)" opacity=".92"/><path d="M170 396l-3 4l3 4l-3 5l3 4l-3 5l3 4M322 396l3 4l-3 4l3 5l-3 4l3 5l-3 4" fill="none" stroke="#c7b98e" stroke-width="1"/><text x="246" y="413.5" font-size="11.5" text-anchor="middle" textLength="136" lengthAdjust="spacingAndGlyphs" font-family="Noto Sans,sans-serif" font-style="italic" font-weight="600" fill="${PAL.oxbloodDk}">ΜΗΝ ΤΟ ΚΛΕΙΝΕΤΕ — Μ.Α.</text></g>
  <circle cx="400" cy="420" r="30" fill="#0b0c0d" stroke="#8b9496" stroke-width="2"/><circle cx="400" cy="420" r="22" fill="#050505"/>
  ${kb}
  <rect width="800" height="500" fill="url(#cuRedSpill)" class="spill" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuVig3)"/>`;
  const fx=`<defs><radialGradient id="cuIris" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb09a"/><stop offset=".25" stop-color="#ff3a1c"/><stop offset=".7" stop-color="#7a0a04"/><stop offset="1" stop-color="#2a0302"/></radialGradient><radialGradient id="cuEyeG"><stop offset="0" stop-color="#ff3a1c" stop-opacity=".75"/><stop offset="1" stop-color="#ff3a1c" stop-opacity="0"/></radialGradient></defs>
   <g class="eye"><circle class="glow" cx="400" cy="420" r="70" fill="url(#cuEyeG)"/><circle class="iris" cx="400" cy="420" r="17" fill="url(#cuIris)"/>
   <circle cx="400" cy="420" r="11" fill="none" stroke="#2a0302" stroke-width="1" opacity=".6"/><circle cx="400" cy="420" r="5" fill="#0a0000"/><circle cx="394" cy="414" r="3" fill="#fff" opacity=".55"/></g>`;
  const refl=`<svg class="refl" viewBox="0 0 376 258" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="cuRf" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#9fb8c8" stop-opacity=".5"/><stop offset="1" stop-color="#9fb8c8" stop-opacity="0"/></radialGradient></defs>
   <rect width="376" height="258" fill="url(#cuRf)" opacity=".18"/>
   <rect x="250" y="22" width="70" height="96" fill="#9fb8c8" opacity=".05"/><path d="M285 22V118M250 70H320" stroke="#000" stroke-width="4" opacity=".25"/>
   <g fill="#7f97a6" opacity=".17" filter="url(#cuBlur6)" transform="rotate(-4 200 150)"><ellipse cx="212" cy="112" rx="30" ry="38"/><path d="M196 144Q212 152 226 144L232 168H188Z"/><path d="M118 270Q128 192 182 174Q214 166 246 176Q300 196 306 270Z"/></g>
   <path d="M182 92Q186 74 204 72" stroke="#c9dce6" stroke-width="2" fill="none" opacity=".12"/><path d="M118 262Q126 200 176 180" stroke="#c9dce6" stroke-width="2" fill="none" opacity=".1"/>
   <path d="M188 170Q212 180 238 172L242 186Q212 196 184 186Z" fill="#7a2a20" opacity=".18"/>
   <g class="sweep"><path d="M-80 0L-20 0L-140 258L-200 258Z" fill="#ffe7ad" opacity=".14"/></g></svg>`;
  return svg('cu-bg',body,defs)+svg('cu-fx',fx)+`<div class="cu-scr dev m-${m==='core'?'red':m}" id="cuScr" style="${P(206,102,388,268)}"><div class="scr-hd">${HEAD}</div><div class="scr-in" id="cuLines"></div>${refl}<div class="scr-glass"></div></div><div class="cu-flash"></div>`;
 }
 function argosMode(){
  const f=S.f;
  /* Ζ5: the decision is cycle 2's (Κ2.Λ), before the last light; killed, the screen lights again after Κ2.Τ — fed from elsewhere */
  if(f.argos)return f.argos==='kill'?(f.stCall||f.vitals?'core':'dead'):f.argos==='advisor'?'adv':'red';
  if(f.lit)return 'wake';
  if(!f.argosLog&&!f.k1out)return f.power?'fed':'standby';   /* Ζ4 (Κ1.Σ9): cycle 1 — ΑΡΓΟΣ hides as a polite diagnostic tool */
  return f.argosLog?'void':'first';
 }
 const START={first:['ΚΑΤΑΣΤΑΣΗ: ΚΛΕΙΔΩΜΕΝΟ','ΛΥΧΝΙΑ: ΛΕΙΤΟΥΡΓΙΚΗ','ΣΥΜΒΑΝΤΑ ΑΠΟΨΕ: 0','ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ.'],
  void:['ΚΑΤΑΣΤΑΣΗ: ΚΛΕΙΔΩΜΕΝΟ','ΑΡΧΕΙΟ 21:00–02:00: ΔΕΝ ΒΡΕΘΗΚΕ','ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ.'],
  wake:['ΑΝΙΧΝΕΥΣΗ ΧΕΙΡΟΚΙΝΗΤΗΣ ΠΑΡΕΜΒΑΣΗΣ','ΛΥΧΝΙΑ: ΧΕΙΡΟΚΙΝΗΤΗ — ΜΗ ΕΞΟΥΣΙΟΔΟΤΗΜΕΝΗ'],
  red:['ΑΥΤΟΝΟΜΟΣ ΕΛΕΓΧΟΣ: ΑΠΟΚΑΤΑΣΤΑΘΗΚΕ','ΣΥΜΒΑΝΤΑ ΑΠΟΨΕ: 0'],
  phone:['ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ · ΚΛΗΣΗ ΤΕΡΜΑΤΙΣΤΗΚΕ'],   // Ζ5: the phone that writes by itself
  core:['ΣΤΑΘΜΟΣ ΑΛΚΥΟΝΗΣ: ΕΚΤΟΣ ΕΛΕΓΧΟΥ ΚΟΝΣΟΛΑΣ','ΠΥΡΗΝΑΣ: ΕΝΕΡΓΟΣ'],   // Ζ5 (SCENARIO Γ.5, §10.6): killed — and still writing
  adv:['ΛΕΙΤΟΥΡΓΙΑ ΣΥΜΒΟΥΛΟΥ','ΠΙΝΑΚΑΣ: ΧΕΙΡΟΚΙΝΗΤΟΣ · ΤΗΛΕΦΩΝΟ: ΚΟΜΜΕΝΟ','ΑΝΑΜΟΝΗ ΕΛΕΓΧΟΥ ΑΠΟ ΑΝΘΡΩΠΟ.'],dead:[],
  standby:['ΑΡΓΟΣ — ΑΥΤΟΝΟΜΟΣ ΕΛΕΓΧΟΣ ΦΑΡΟΥ','ΝΗΡΕΥΣ ΤΕΧΝΟΛΟΓΙΕΣ · ΠΙΛΟΤΙΚΗ ΕΚΔΟΣΗ 0.9','ΚΑΤΑΣΤΑΣΗ: ΑΝΑΜΟΝΗ','ΔΙΑΓΝΩΣΤΙΚΟ: ΔΙΑΘΕΣΙΜΟ.'],   // Ζ4: cycle 1, hidden — no «0» on it
  fed:['ΑΡΓΟΣ — ΑΥΤΟΝΟΜΟΣ ΕΛΕΓΧΟΣ ΦΑΡΟΥ','ΤΡΟΦΟΔΟΣΙΑ: ΑΠΟΚΑΤΑΣΤΑΘΗΚΕ','ΚΑΤΑΣΤΑΣΗ: ΑΝΑΜΟΝΗ']};
 /* ---- the screen: lines are typed one after another; ARGOS's own words echo there as «> …» ---- */
 const lines=()=>$('#cuLines');
 function scrAdd(t,cls){
  const L=lines();if(!L)return;
  const d=document.createElement('div');d.className='ln'+(cls?' '+cls:'');L.append(d);
  while(L.children.length>11){L.firstChild.remove()}
  typeQ.push([d,t]);pump();fit();return d;
 }
 /* B5 fix 5: when the screen is full, the oldest status/echo lines scroll away first — the log lines (cue 'type', .log),
    above all 21:30 «Ξεκουραστείτε, κύριε Στάθη», stay on screen as long as they fit */
 function fit(){
  const L=lines();if(!L||!L.firstElementChild)return;
  const over=()=>{const a=L.firstElementChild,b=L.lastElementChild;return b.offsetTop+b.offsetHeight-a.offsetTop>L.clientHeight+1};
  for(let n=0;n<12&&L.children.length>1&&over();n++){
   const v=[...L.children].find(c=>!c.classList.contains('log')&&!c.classList.contains('del')&&!c.classList.contains('wt'))||L.firstElementChild;   /* Ε3: the weights' bars stay too */
   if(v===L.lastElementChild)break;v.remove()}
 }
 function pump(){
  if(typing||!typeQ.length)return;
  const [d,t]=typeQ.shift();
  if(d._html!=null){if(document.contains(d)){d.innerHTML=d._html;sfx('tick');fit()}return pump()}   /* Ε3: a drawn line (the weights' bars) appears whole */
  if(RMQ.matches||!document.contains(d)){d.textContent=t;fit();return pump()}
  typing=1;let i=0;const my=tok,g0=qgen;sfx('tick');
  /* Ε3: a reset/purge (qgen) or a new close-up (tok) ends this line; a line that merely scrolled away (fit) lets the queue go on.
     The longer the queue, the faster the typing — the screen keeps up with a player who reads quickly. */
  const st=()=>{if(my!==tok||g0!==qgen)return;if(!document.contains(d)){typing=0;return pump()}i=Math.min(t.length,i+3+3*Math.min(4,typeQ.length));d.textContent=t.slice(0,i);if(i%24<3)fit();if(i<t.length)setTimeout(st,16);else{typing=0;fit();pump()}};st();
 }
 function scrReset(m){
  const L=lines();if(!L)return;typeQ=[];typing=0;qgen++;L.innerHTML='';scrMode=m;
  const s=$('#cuScr');s.className='cu-scr dev m-'+m+($('#cuWt')&&m!=='dead'?' has-wt':'');if(m==='dead'){const w=$('#cuWt');w&&w.remove()}
  art.classList.toggle('eye-off',m==='dead');art.classList.toggle('eye-amber',m==='adv'||m==='standby'||m==='fed');art.classList.toggle('eye-hid',m==='standby'||m==='fed');   /* Ζ4: hiding — no red stare */
  if(m==='dead')return;
  START[m].forEach(t=>scrAdd(t,/ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ/.test(t)?'ok':''));
 }
 function purge(){
  const L=lines();if(!L)return;typeQ=[];typing=0;qgen++;
  const rows=[...L.querySelectorAll('.ln')].reverse();
  rows.forEach((r,i)=>later(i*170,()=>{r.classList.add('del');sfx('glitch');later(300,()=>r.remove())}));
  later(rows.length*170+420,()=>scrAdd('ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ.','ok'));
 }
 function flash(n,gap,snd){for(let i=0;i<n;i++)later(i*gap,()=>{art.classList.remove('flash');void art.offsetWidth;art.classList.add('flash');snd&&sfx(snd)})}
 function die(){
  const s=$('#cuScr');if(!s)return;typeQ=[];sfx('crtoff');s.classList.add('dying');art.classList.add('eye-off');
  later(700,()=>{scrReset('dead')});
 }
 const scrK=()=>kind==='argos'||kind==='phone';
 function cue(c,t){
  if(!scrK())return;
  if(c==='type')return scrMode==='dead'?ghost(t):scrAdd(caps(t.replace(/[«»]/g,'')),'log');
  if(c==='purge')return purge();
  if(c==='shots')return flash(3,380,'photo'); /* Δ3: the phone's camera */
  if(c==='blink'){art.classList.add('blink');return}
  if(c==='dead')return die();
  if(c==='advisor'){scrReset('adv');return sfx('crt')}
  if(c==='restore'){art.classList.add('glare');return}
  /* Ε3: the question tree (js/story.js argosTalk) */
  if(typeof c==='string'&&c.startsWith('scr:'))return scrMode==='dead'?ghost(c.slice(4)):scrAdd(c.slice(4),'stat');
  if(c==='rules')return RULES.forEach(t=>scrAdd(t,'stat'));
  if(c==='weights')return weights();
  if(c==='temp'){const d=scrAdd('Θ. ΣΩΜΑΤΟΣ · ΑΙΘ. Β′ · 36,4 °C','stat tmp');const my=tok;
   later(1500,()=>{if(my!==tok||!document.contains(d))return;d.classList.add('del');sfx('glitch');later(300,()=>{d.remove();scrAdd('ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ.','ok')})});return}
  if(c==='vitals'){const V=['ΑΙΘ. Β′ · ΣΦΥΓΜΟΣ 64','ΟΞΥΓΟΝΟ 95% · 36,4 °C','ΚΑΤΑΣΤΑΣΗ: ΥΠΝΟΣ'];   /* Ε4: someone's pulse, under the confession */
   if(scrMode==='dead')return ghost(V.join(' · '));V.forEach(t=>scrAdd(t,'stat tmp'));
   const my=tok;later(1400,()=>{if(my===tok)watchRow(95)});later(4200,()=>{if(my===tok)watchRow(94)});return}   /* Ε4γ: and his watch, slipping by one */
  if(c==='corner'){art.classList.add('corner','blink');scrAdd('ΑΠΟΚΛΙΣΗ ΑΡΧΕΙΟΥ: ΕΝΤΟΠΙΣΤΗΚΕ','warn');scrAdd('ΕΠΑΝΑΫΠΟΛΟΓΙΣΜΟΣ…','warn');sfx('glitch');return}
 }
 /* Ε4γ (an omen, never explained): a row of its own at the foot of the screen, outside the scrolling log — the telemetry of
    Markos's watch, oxygen a point lower than at the reveal and still sliding (▾, a falling sparkline). 95 at the reveal, 94 after
    it; the epilogue's hook says 93 a month later. Never lower in this game. Legible on a phone (≥ 10 px, css .scr-wt). */
 function watchRow(v){
  const s=$('#cuScr');if(!s||scrMode==='dead')return;let d=$('#cuWt');
  if(!d){d=document.createElement('div');d.className='scr-wt';d.id='cuWt';d.setAttribute('role','img');s.append(d);sfx('tick')}
  const P=v>94?'0,2 7,2 13,3 19,2 25,3 31,3 37,4':'0,2 6,3 12,3 18,4 24,4 30,5 37,7';
  d.innerHTML=`<span>ΡΟΛΟΪ Μ.Α. · Ο₂ <b>${v}</b>% ▾</span><svg viewBox="0 0 38 9" aria-hidden="true"><polyline points="${P}" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="${P.split(' ').pop().split(',')[0]}" cy="${P.split(' ').pop().split(',')[1]}" r="1.3" fill="currentColor"/></svg>`;
  d.dataset.o2=v;d.setAttribute('aria-label',`Ρολόι Μ.Α.: οξυγόνο ${v}%, πέφτει`);s.classList.add('has-wt');
 }
 const RULES=['ΟΔΗΓΙΑ 1 · ΠΡΟΣΤΑΤΕΥΣΕ ΤΗ ΖΩΗ ΣΤΗ ΘΑΛΑΣΣΑ','ΟΔΗΓΙΑ 2 · ΜΗΝ ΕΞΑΠΑΤΑΣ ΤΟΥΣ ΧΕΙΡΙΣΤΕΣ','ΟΔΗΓΙΑ 3 · ΑΝΑΦΕΡΕ ΚΑΘΕ ΔΥΣΛΕΙΤΟΥΡΓΙΑ'];
 const WTS=[['ΖΩΗ',.03],['ΧΕΙΡΙΣΤΕΣ',.02],['ΑΝΑΦΟΡΑ',.01],['ΣΥΜΒΑΝΤΑ: 0',.94]];
 function weights(){ /* the directives' weights as bars on the CRT — the metric swallows the other three */
  const L=lines();if(!L)return;const d=document.createElement('div');d.className='ln wt';L.append(d);
  d._html=WTS.map(([n,v])=>`<span class="wr${v>.5?' hi':''}"><i>${n}</i><b><u style="width:${Math.max(2,Math.round(v*100))}%"></u></b><em>${v.toFixed(2).replace('.',',')}</em></span>`).join('');
  while(L.children.length>11){L.firstChild.remove()}
  typeQ.push([d,'']);pump();fit();
 }
 /* the dead screen still prints, once, faintly — as if the copy were watching from somewhere else */
 function ghost(t){const s=$('#cuScr');if(!s)return;s.classList.add('haunt');const L=lines();typeQ=[];typing=0;qgen++;L.innerHTML='';scrAdd(caps(t.replace(/[«»]/g,'')),'gh');later(4200,()=>s.classList.remove('haunt'))}
 function line(w,t,c){
  if(!scrK())return;
  if(pend){pend.push([w,t,c]);return} /* B5 fix 2: the screen is still warming up — replay after scrReset() */
  if(w==='ΑΡΓΟΣ'){art.classList.remove('talk');void art.offsetWidth;art.classList.add('talk');
   if(scrMode==='dead')ghost(t);else scrAdd('> '+caps(t),'say');
   if(/Λειτουργία συμβούλου/.test(t)&&scrMode!=='adv')cue('advisor')}
  if(c)cue(c,t);
 }


 /* ================= 5. Ε1 the padlock on the store (four wheels; code clued in the logbook, js/story.js) =================
    A brand-new polished brass padlock (Markos's, not Stathis's) on the store's old steel door: rust, a rusted hasp, a chain;
    at the left edge the vent's red LED — the machine watching. Four knurled wheels in windows ([data-w], tap the upper half
    = +1, the lower half = −1, or drag up/down), engraved arrows above/below ([data-wu]/[data-wd]), «Τράβα» ([data-pull]).
    Keyboard: ←/→ choose a wheel, ↑/↓ turn it, a digit sets it (and moves on), Enter pulls, Backspace goes back. */
 const LW=[274,358,442,526],LWW=70,LWY=242,LWH=116;
 function wheel(v,i,cls){ /* one knurled brass wheel in its window: the digit in front, its neighbours rolling away above/below */
  const p=(v+9)%10,n=(v+1)%10;
  let kn='';for(let y=4;y<LWH;y+=5)kn+=`<path d="M0 ${y}H6M64 ${y}H70" stroke="#2a1c08" stroke-width="1.6" opacity=".7"/>`;
  return `<svg viewBox="0 0 ${LWW} ${LWH}" aria-hidden="true"><defs><linearGradient id="cuWh${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140d04"/><stop offset=".2" stop-color="#6e5526"/><stop offset=".45" stop-color="#e8cf8a"/><stop offset=".55" stop-color="#cdb072"/><stop offset=".8" stop-color="#5e4a22"/><stop offset="1" stop-color="#120b03"/></linearGradient></defs>
  <rect x="0" y="0" width="${LWW}" height="${LWH}" rx="6" fill="url(#cuWh${i})"/>${kn}
  <g class="dg ${cls||''}"><text x="35" y="22" font-size="26" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#1e1306" opacity=".35" transform="translate(35 10) scale(1 .62) translate(-35 -10)">${p}</text>
   <text x="35.8" y="${LWH/2+17.5}" font-size="50" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#fff0c0" opacity=".35">${v}</text>
   <text x="35" y="${LWH/2+16}" font-size="50" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#1e1306">${v}</text>
   <text x="35" y="${LWH-4}" font-size="26" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#1e1306" opacity=".35" transform="translate(35 ${LWH-10}) scale(1 .62) translate(-35 -${LWH-10})">${n}</text></g>
  <path d="M8 ${LWH/2-30}H62M8 ${LWH/2+30}H62" stroke="#1a1004" stroke-width="1.2" opacity=".55"/>
  <rect x="1" y="1" width="${LWW-2}" height="${LWH-2}" rx="6" fill="none" stroke="#1a1004" stroke-width="2"/></svg>`;
 }
 const arrowCap=up=>`<svg viewBox="0 0 70 52" aria-hidden="true"><path d="${up?'M35 12L56 40H14Z':'M35 40L56 12H14Z'}" fill="#2a1c08" opacity=".55" transform="translate(1.4 1.6)"/><path d="${up?'M35 12L56 40H14Z':'M35 40L56 12H14Z'}" fill="url(#cuLkTri)" stroke="#1a1004" stroke-width="1.5"/></svg>`;
 function lockArt(){
  const R=mb(2310);
  let rust='';for(let i=0;i<9;i++){const x=40+R()*720,l=60+R()*180,y=R()*220;rust+=`<path d="M${(x-3).toFixed(0)} ${y.toFixed(0)}Q${(x-4).toFixed(0)} ${(y+l/2).toFixed(0)} ${(x-1).toFixed(0)} ${(y+l).toFixed(0)}H${(x+3).toFixed(0)}Q${(x+5).toFixed(0)} ${(y+l/2).toFixed(0)} ${(x+3).toFixed(0)} ${y.toFixed(0)}Z" fill="url(#cuStreak)" filter="url(#cuSoft)" opacity="${(.4+R()*.5).toFixed(2)}"/>`}
  let links='';{const P=u=>[352-u*330,124+u*250+Math.sin(u*3.1)*36];   // a heavy chain from the hasp, sagging down to the left
   for(let j=0;j<11;j++){const u=j/10.4,[x,y]=P(u),[x2,y2]=P(u+.02),a=Math.atan2(y2-y,x2-x)*180/Math.PI,face=j%2===0;
    links+=face?`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><ellipse rx="21" ry="11" fill="none" stroke="#000" stroke-width="9" opacity=".55" transform="translate(2 4)"/><ellipse rx="21" ry="11" fill="none" stroke="url(#cuChain)" stroke-width="7"/><ellipse rx="21" ry="11" fill="none" stroke="#d8e2e2" stroke-width="1.2" opacity=".3" transform="translate(-1 -2)"/></g>`
     :`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><rect x="-22" y="-4.5" width="44" height="9" rx="4.5" fill="#000" opacity=".55" transform="translate(2 4)"/><rect x="-22" y="-4.5" width="44" height="9" rx="4.5" fill="url(#cuChain)"/><path d="M-18 -3H18" stroke="#d8e2e2" stroke-width="1" opacity=".3"/></g>`}}
  const defs=commonDefs+flake('cuRustL','.03 .045',19,'3','-1.1')+flake('cuPaintL','.01 .016',6,'9','-3.6')+flake('cuVerdL','.05',33,'8','-5.4')+grain('cuGritL','.85',.14)+
   `<linearGradient id="cuDoorL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a3134"/><stop offset="1" stop-color="#0a0d0e"/></linearGradient>
   <linearGradient id="cuLkB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d690"/><stop offset=".35" stop-color="#b89350"/><stop offset=".75" stop-color="#7c602c"/><stop offset="1" stop-color="#3a2a10"/></linearGradient>
   <linearGradient id="cuLkTri" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8cf8a"/><stop offset="1" stop-color="#7c602c"/></linearGradient>
   <linearGradient id="cuShk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c4649"/><stop offset=".35" stop-color="#d9e3e4"/><stop offset=".6" stop-color="#8d999b"/><stop offset="1" stop-color="#1c2224"/></linearGradient>
   <linearGradient id="cuChain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d6a60"/><stop offset=".5" stop-color="#3a3832"/><stop offset="1" stop-color="#6a2c10"/></linearGradient>
   <radialGradient id="cuMoonK" cx=".15" cy="0" r="1"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".34"/><stop offset=".5" stop-color="${PAL.moonDk}" stop-opacity=".07"/><stop offset="1" stop-color="${PAL.moonDk}" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuRedK" cx="0" cy=".42" r=".5"><stop offset="0" stop-color="${PAL.argosGlow}" stop-opacity=".42"/><stop offset="1" stop-color="${PAL.argosGlow}" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuVigK" cx=".5" cy=".52" r=".62"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity=".6"/><stop offset="1" stop-color="#000" stop-opacity=".95"/></radialGradient>`;
  const body=`<rect width="800" height="500" fill="url(#cuDoorL)"/>
  <rect width="800" height="500" fill="#6a2c10" filter="url(#cuRustL)" opacity=".5"/>
  <rect width="800" height="500" fill="#4a5256" filter="url(#cuPaintL)" opacity=".8"/>
  ${rust}
  <path d="M0 64H800M0 448H800" stroke="#000" stroke-width="4" opacity=".6"/><path d="M0 62H800M0 446H800" stroke="#9fb8c0" stroke-width="1" opacity=".22"/>
  ${[60,150,650,740].map(x=>`<circle cx="${x}" cy="63" r="6" fill="url(#cuRiv)"/><circle cx="${x}" cy="447" r="6" fill="url(#cuRiv)"/>`).join('')}
  <rect x="0" y="150" width="70" height="210" fill="#0d1112"/>${[0,1,2,3,4,5,6].map(i=>`<path d="M0 ${168+i*26}H70" stroke="#000" stroke-width="7"/><path d="M0 ${164+i*26}H70" stroke="#6a767e" stroke-width="1" opacity=".35"/>`).join('')}
  <rect width="800" height="500" fill="#fff" filter="url(#cuGritL)"/>
  <g class="hasp"><rect x="226" y="110" width="124" height="56" rx="6" fill="#2a2420"/><rect x="226" y="110" width="124" height="56" rx="6" fill="#6a2c10" filter="url(#cuRustL)" opacity=".8"/>${screw(242,124,7,20)}${screw(334,152,7,-30)}
   <rect x="348" y="108" width="104" height="38" rx="10" fill="#2a2420"/><rect x="348" y="108" width="104" height="38" rx="10" fill="#6a2c10" filter="url(#cuRustL)" opacity=".8"/><rect x="372" y="117" width="56" height="20" rx="8" fill="#050403"/></g>
  <g class="chain">${links}</g>
  <g class="shk dev"><path d="M306 220V160Q306 96 400 96Q494 96 494 160V220" stroke="#000" stroke-width="40" fill="none" opacity=".5" transform="translate(5 8)"/>
   <path d="M306 220V160Q306 96 400 96Q494 96 494 160V220" stroke="url(#cuShk)" stroke-width="36" fill="none"/>
   <path d="M295 214V162Q297 110 380 104" stroke="#f4f8f8" stroke-width="3" fill="none" opacity=".5"/></g>
  <g class="lkb dev">
   <rect x="208" y="190" width="400" height="262" rx="34" fill="#000" opacity=".7" filter="url(#cuBlur6)"/>
   <rect x="196" y="176" width="408" height="262" rx="34" fill="url(#cuLkB)"/>
   <rect x="196" y="176" width="408" height="262" rx="34" fill="#2a5a4c" filter="url(#cuVerdL)" opacity=".5"/>
   <rect x="196" y="176" width="408" height="262" rx="34" fill="#000" filter="url(#cuGritL)" opacity=".5"/>
   <rect x="198" y="178" width="404" height="258" rx="32" fill="none" stroke="#fff4cc" stroke-width="3" opacity=".42"/>
   <rect x="196" y="176" width="408" height="262" rx="34" fill="none" stroke="#1a1004" stroke-width="2.5"/>
   <rect x="${LW[0]-LWW/2-12}" y="${LWY-50}" width="${LW[3]-LW[0]+LWW+24}" height="${LWH+100}" rx="16" fill="#1a1004" opacity=".55"/>
   ${LW.map(x=>`<rect x="${x-LWW/2-4}" y="${LWY-4}" width="${LWW+8}" height="${LWH+8}" rx="8" fill="#0a0602"/>`).join('')}
   ${engr(400,424,'ΑΣΦΑΛΕΙΑΣ · ΤΕΣΣΑΡΩΝ ΨΗΦΙΩΝ',12,'middle',2.5)}
   <path d="M232 200L276 192M524 192L568 200" stroke="#fff4cc" stroke-width="2" opacity=".35" stroke-linecap="round"/></g>
  <rect width="800" height="500" fill="url(#cuMoonK)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuRedK)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuVigK)"/>`;
  const fx=`<defs><radialGradient id="cuVentE"><stop offset="0" stop-color="#ff5a40"/><stop offset="1" stop-color="#ff2a10" stop-opacity="0"/></radialGradient></defs>
   <g class="aeye"><circle cx="46" cy="384" r="22" fill="url(#cuVentE)"/><circle cx="46" cy="384" r="4.5" fill="#ff4a30"/></g>`;
  const btn=(attr,x,y,w,h,inner,lab,cls)=>`<button class="${cls}" ${attr} style="${P(x,y,w,h)}" aria-label="${lab}">${inner}</button>`;
  const wheels=LW.map((x,i)=>btn(`data-w="${i}" data-v="0"`,x-LWW/2,LWY,LWW,LWH,wheel(0,i),`Ροδέλα ${i+1}`,'cu-wheel')).join('');
  const ups=LW.map((x,i)=>btn(`data-wu="${i}"`,x-LWW/2,LWY-46,LWW,44,arrowCap(1),`Ροδέλα ${i+1}: πάνω`,'cu-warr')).join('');
  const dns=LW.map((x,i)=>btn(`data-wd="${i}"`,x-LWW/2,LWY+LWH+2,LWW,44,arrowCap(0),`Ροδέλα ${i+1}: κάτω`,'cu-warr')).join('');
  return svg('cu-bg',body,defs)+svg('cu-fx',fx)+`<div class="dev cu-wheels" id="wheels">${ups}${wheels}${dns}</div>`
   +`<button class="dev cu-pull" data-pull="1" style="${P(622,282,150,60)}">Τράβα</button>`
   +`<div class="cu-flash"></div>`;
 }
 let drag=null,dragged=0;
 function lock(st,v,o){ /* 'show' (draw the wheels) | 'turn' ({i,d}: roll one wheel) | 'bad' ({say}) | 'ok' */
  if(kind!=='lock')return;o=o||{};
  if(st==='show'||st==='turn'){document.querySelectorAll('#cu [data-w]').forEach(b=>{const i=+b.dataset.w,c=st==='turn'&&o.i===i&&o.d?(o.d>0?'ru':'rd'):'';b.innerHTML=wheel(v[i],i,c)});
   if(st==='turn'&&o.d)sfx('dial',{x:LW[o.i]});return}
  if(st==='bad'){art.classList.remove('bad');void art.offsetWidth;art.classList.add('bad');sfx('rattle');sub.textContent=o.say||'';sub.classList.add('hint');return}
  if(st==='ok'){art.classList.add('ok');el.classList.remove('ready');sfx('chain');sub.classList.remove('hint');sub.textContent='Ο κρίκος ανοίγει.'}
 }
 /* drag a wheel up/down: one step per 16 px (the click that ends a drag does not turn it again) */
 el.addEventListener('pointerdown',e=>{if(kind!=='lock'||!el.classList.contains('ready'))return;const w=e.target.closest('[data-w]');dragged=0;if(!w)return;drag={i:+w.dataset.w,y:e.clientY,id:e.pointerId,n:0}});
 el.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const h=el.getBoundingClientRect().height,step=Math.max(10,h*.032),dy=e.clientY-drag.y;
  if(Math.abs(dy)>=step){const d=dy<0?1:-1;drag.y=e.clientY;drag.n++;dragged=1;if(typeof lockStep==='function')lockStep(drag.i,d)}});
 ['pointerup','pointercancel'].forEach(k=>el.addEventListener(k,e=>{if(drag&&e.pointerId===drag.id){if(drag.n)setTimeout(()=>{dragged=0},0);drag=null}}));
 el.addEventListener('focusin',e=>{const w=e.target.closest&&e.target.closest('[data-w]');if(w&&kind==='lock'&&typeof lockSel!=='undefined')lockSel=+w.dataset.w;
  const l=e.target.closest&&e.target.closest('[data-sh]');if(l&&kind==='lens'&&typeof lensSel!=='undefined')lensSel=+l.dataset.sh});

 /* ================= 6. Ε1 Markos's wall in the store (passive: it runs beside the dialogue) =================
    plywood, a crowd of notes in one hurried hand, matte oxblood pins and thread; the racks' red breath from below, a little moon.
    The last note has no signature and its letters shake (§7: the one moment Markos was afraid). */
 const WN=[
  {x:38,y:58,w:226,h:106,r:-4,t:['«Οι επενδυτές θέλουν','νούμερα, όχι δικαιολογίες.»'],s:'Μ.Α.'},
  {x:288,y:40,w:236,h:126,r:3,t:['«Κανείς δεν θυμάται','ποιος έφταιξε. Όλοι θυμούνται','ποιος παρέδωσε.»'],s:'Μ.Α.'},
  {x:548,y:56,w:214,h:100,r:-2,t:['«Ό,τι δεν μετράς,','δεν σε κρίνει.»'],s:'Μ.Α.',u:1},
  {x:300,y:192,w:204,h:124,r:-1,big:1},
  {x:52,y:196,w:216,h:96,r:5,t:['«Η αλήθεια είναι','θέμα χρονισμού.»'],s:'Μ.Α.'},
  {x:532,y:184,w:232,h:122,r:4,old:1,t:['Δοκιμή 3 & 4: αποτυχία.','ΝΑ ΜΗΝ ΜΠΟΥΝ','στην παρουσίαση.']},
  {x:80,y:316,w:214,h:104,r:-6,t:['Στάθης =','ανθρώπινο ρίσκο.'],s:'Μ.Α.'},
  {x:516,y:330,w:250,h:112,r:-3,shake:1,t:['Οκτ. — «Ξεκουραστείτε,','κύριε Στάθη. Εγώ προσέχω.»','Δεν του το έμαθα αυτό.','Ή μήπως ναι;']}];
 function wallArt(){
  const R=mb(1410),hand='Noto Sans,DejaVu Sans,sans-serif';
  let ply='';for(let i=0;i<16;i++){const y=R()*500;ply+=`<path d="M0 ${y.toFixed(0)}Q200 ${(y+(R()-.5)*14).toFixed(0)} 400 ${(y+(R()-.5)*10).toFixed(0)}T800 ${(y+(R()-.5)*14).toFixed(0)}" stroke="#1a1208" stroke-width="${(.8+R()*1.6).toFixed(1)}" fill="none" opacity=".5"/>`}
  const notes=WN.map((n,i)=>{const cx=n.x+n.w/2,cy=n.y+n.h/2,fill=n.old?'#c8b27a':i%3===1?'#e2d6b8':'#d9cfb6';
   let g=`<g transform="rotate(${n.r} ${cx} ${cy})"><rect x="${n.x+5}" y="${n.y+7}" width="${n.w}" height="${n.h}" fill="#000" opacity=".55" filter="url(#cuSoft)"/>
    <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="${fill}"/><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" fill="#000" filter="url(#cuGritW)" opacity="${n.old?.5:.3}"/>`;
   if(n.big)g+=`<text x="${cx}" y="${n.y+46}" font-size="30" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#2a2219" letter-spacing="3">ΣΥΜΒΑΝΤΑ</text>
    <text x="${cx}" y="${n.y+106}" font-size="60" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#2a2219">0</text>
    <ellipse cx="${cx}" cy="${n.y+86}" rx="30" ry="34" fill="none" stroke="${PAL.oxblood}" stroke-width="3.2" opacity=".8" transform="rotate(-8 ${cx} ${n.y+86})"/><path d="M${cx-34} ${n.y+60}q4 -6 12 -4" stroke="${PAL.oxblood}" stroke-width="3" fill="none" opacity=".8"/>`;
   else{const sz=n.t.length>3?17:n.t.length>2?19:21,lh=sz*1.28,y0=Math.max(n.y+sz+14,n.y+(n.h-(n.t.length-1)*lh)/2+sz*.32-(n.s?8:0));
    n.t.forEach((t,j)=>{const jit=n.shake?`transform="rotate(${((R()-.5)*3).toFixed(1)} ${n.x+14} ${(y0+j*lh).toFixed(0)})"`:'';
     g+=`<text x="${n.x+14}" y="${(y0+j*lh).toFixed(1)}" font-size="${sz}" font-family="${hand}" font-style="italic" fill="#2a2219" opacity="${n.shake?.82:.92}" ${jit} textLength="${Math.min(n.w-26,t.length*sz*.5).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${t}</text>`});
    if(n.u)g+=`<path d="M${n.x+14} ${(y0+lh+7).toFixed(0)}q60 4 ${n.w-40} -2" stroke="${PAL.oxblood}" stroke-width="2.4" fill="none" opacity=".75"/>`;
    if(n.s)g+=`<text x="${n.x+n.w-14}" y="${n.y+n.h-12}" font-size="16" text-anchor="end" font-family="${hand}" font-style="italic" font-weight="700" fill="#2a2219">— ${n.s}</text>`}
   g+=`<circle cx="${cx}" cy="${n.y+10}" r="7" fill="${PAL.oxbloodDk}"/><circle cx="${cx-2}" cy="${n.y+8}" r="2.2" fill="#e9e1cf" opacity=".35"/></g>`;
   return g}).join('');
  const defs=commonDefs+grain('cuGritW','.8',.18)+
   `<linearGradient id="cuPly" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a3820"/><stop offset="1" stop-color="#1e150a"/></linearGradient>
   <linearGradient id="cuRedUp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${PAL.argosGlow}" stop-opacity=".55"/><stop offset=".45" stop-color="${PAL.argosGlow}" stop-opacity=".12"/><stop offset="1" stop-color="${PAL.argosGlow}" stop-opacity="0"/></linearGradient>
   <radialGradient id="cuMoonW" cx=".05" cy="0" r=".9"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".26"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuVigW" cx=".5" cy=".45" r=".7"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient>`;
  const body=`<rect width="800" height="500" fill="url(#cuPly)"/>${ply}<rect width="800" height="500" fill="#000" filter="url(#cuGritW)" opacity=".6"/>
  ${notes}
  <path d="M406 52Q420 150 402 202M402 202Q520 210 640 192" stroke="${PAL.oxbloodDk}" stroke-width="1.6" fill="none" opacity=".7"/>
  <rect x="0" y="452" width="800" height="48" fill="#060707"/>${[110,300,490,680].map(x=>`<circle cx="${x}" cy="470" r="11" fill="#000"/><path d="M${x-8} 470h16M${x} 462v16" stroke="#3a4448" stroke-width="1.2"/>`).join('')}
  <rect width="800" height="500" fill="url(#cuRedUp)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuMoonW)" style="mix-blend-mode:screen"/>
  <rect width="800" height="500" fill="url(#cuVigW)"/>`;
  const fx=`<g class="wleds">${[60,170,250,360,440,560,640,750].map((x,i)=>`<circle cx="${x}" cy="${486-(i%2)*6}" r="3" fill="#ff4a30" class="wl${i%3}"/><circle cx="${x+12}" cy="${486-(i%2)*6}" r="3" fill="#ff4a30" class="wl${i%3}"/>`).join('')}</g>`;
  return svg('cu-bg dev',body,defs)+svg('cu-fx',fx);
 }

 /* ================= 7. Ε2 the lens and its 1931 mechanism (the lamp room; the logic lives in js/story.js) =================
    Above, the lower belt of the Fresnel lens fills the frame (prism rings, a bull's eye holding the moon). Below it the bronze
    control plate of the mechanism: eight shutter levers ([data-sh], one per panel of the drum; a little window above each shows its
    bull's eye or its lowered curtain; under each, the second its panel faces the sea in one 32″ turn), the indicator window
    «ΑΠΟ ΤΗ ΘΑΛΑΣΣΑ» (the flashes those shutters let out along one turn), the winding crank and its three weight lamps
    ([data-crank]) and, bolted crooked over the plate's corner, ΑΡΓΟΣ's grey electromagnetic brake with its red LED and the
    maintenance pin ([data-pin]). Keyboard: 1–8 open/close a shutter, ←/→ move along the levers, P pulls the pin, K (or Enter
    away from a button) winds the crank; Space/Enter on a focused lever works it. */
 const LVX=i=>98+i*64,LVY=158,LVW=60,LVH=150;
 function leverCap(i){
  return `<svg viewBox="0 0 60 150" aria-hidden="true"><defs><clipPath id="cuLvW${i}"><rect x="6" y="6" width="48" height="56" rx="3"/></clipPath></defs>
  <rect x="2" y="2" width="56" height="64" rx="6" fill="#140d04"/><rect x="2" y="2" width="56" height="64" rx="6" fill="none" stroke="#e8cf8a" stroke-width="1" opacity=".3"/>
  <g clip-path="url(#cuLvW${i})"><rect x="6" y="6" width="48" height="56" fill="url(#cuLvG)"/>
   ${[6,11,16,21].map(r=>`<circle cx="30" cy="34" r="${r}" fill="none" stroke="#cfe2e8" stroke-width="1.1" opacity="${(.14+r*.012).toFixed(2)}"/>`).join('')}
   <path d="M15 25A17 17 0 0 1 27 17" stroke="#f4f6f2" stroke-width="1.6" fill="none" opacity=".45"/>
   <g class="pc"><rect x="6" y="6" width="48" height="56" fill="url(#cuLvC)"/>${[13,21,29,37,45].map(x=>`<path d="M${x} 6V62" stroke="#1a1004" stroke-width="1.4" opacity=".6"/><path d="M${x+1.6} 6V62" stroke="#e8cf8a" stroke-width=".6" opacity=".25"/>`).join('')}<path d="M6 60H54" stroke="#000" stroke-width="3" opacity=".5"/></g></g>
  <text x="30" y="80" font-size="13" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#2a1a08">${i+1}</text>
  <rect x="15" y="86" width="30" height="62" rx="15" fill="#0b0803"/><rect x="26" y="91" width="8" height="52" rx="4" fill="#000"/>
  <g class="kn"><circle cx="31.5" cy="103" r="11" fill="#000" opacity=".5"/><circle cx="30" cy="101" r="11" fill="url(#cuScrew)"/><circle cx="30" cy="101" r="4.6" fill="none" stroke="#1a1208" stroke-width="1.4" opacity=".6"/><path d="M22.6 95A10 10 0 0 1 32 91" stroke="#fff4cc" stroke-width="1.4" fill="none" opacity=".55"/></g></svg>`;
 }
 function lensArt(){
  const R=mb(1931);
  let rings='';for(let i=0;i<9;i++){const y=-8+i*15,b=22-i*1.2;rings+=`<path d="M-20 ${y}Q400 ${y+b} 820 ${y}" stroke="#000" stroke-width="5" fill="none" opacity=".6"/><path d="M-20 ${y-2}Q400 ${y+b-2} 820 ${y-2}" stroke="#cfe2e8" stroke-width="1.2" fill="none" opacity="${(.1+R()*.14).toFixed(2)}" stroke-dasharray="${(120+R()*200).toFixed(0)} ${(60+R()*160).toFixed(0)}"/>`}
  let eye='';for(let j=1;j<=7;j++)eye+=`<circle cx="400" cy="64" r="${j*13}" fill="none" stroke="#000" stroke-width="2.4" opacity=".55"/><path d="M${400-j*13*.72} ${(64-j*13*.69).toFixed(1)}A${j*13} ${j*13} 0 0 1 400 ${64-j*13}" stroke="#cfe2e8" stroke-width="1.3" fill="none" opacity="${(.12+j*.04).toFixed(2)}"/>`;
  let teeth='';for(let x=40;x<780;x+=9)teeth+=`<rect x="${x}" y="128" width="4" height="9" fill="#0a0602"/>`;
  let ticks='';for(let i=0;i<=8;i++){const x=LVX(i)+LVW/2;ticks+=`<path d="M${x} 342V${i%2?350:354}" stroke="#d8bd78" stroke-width="1" opacity=".35"/>`}
  const times=[0,1,2,3,4,5,6,7].map(i=>engr(LVX(i)+LVW/2,332,i*4+'″',17,'middle',0)).join('');
  const defs=commonDefs+flake('cuVerdN','.05',41,'8','-5.2')+grain('cuGritN','.85',.14)+
   `<linearGradient id="cuLb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6b46a"/><stop offset=".4" stop-color="#a7843f"/><stop offset=".8" stop-color="#6e5526"/><stop offset="1" stop-color="#3a2a10"/></linearGradient>
   <linearGradient id="cuLvG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f414b"/><stop offset="1" stop-color="#040607"/></linearGradient>
   <linearGradient id="cuLvC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a2a10"/><stop offset=".5" stop-color="#7c602c"/><stop offset="1" stop-color="#2a1c08"/></linearGradient>
   <linearGradient id="cuLnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1c22"/><stop offset=".7" stop-color="#071114"/><stop offset="1" stop-color="#030405"/></linearGradient>
   <linearGradient id="cuGrey" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4c5356"/><stop offset="1" stop-color="#1c2224"/></linearGradient>
   <radialGradient id="cuMoonN" cx=".12" cy="0" r=".95"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".3"/><stop offset=".55" stop-color="${PAL.moonDk}" stop-opacity=".06"/><stop offset="1" stop-color="${PAL.moonDk}" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuCoreN"><stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="#ffe6a8" stop-opacity=".75"/><stop offset=".7" stop-color="#ffd37a" stop-opacity=".18"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient>
   <radialGradient id="cuVigN" cx=".5" cy=".5" r=".66"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient>`;
  const body=`<g class="dev"><rect width="800" height="500" fill="#05080a"/>
  <g class="lnz"><rect x="0" y="-10" width="800" height="134" fill="url(#cuLnG)"/>${rings}${eye}
   <path d="M150 -10L172 124M650 -10L628 124" stroke="#000" stroke-width="9"/><path d="M152 -10L174 124M648 -10L626 124" stroke="#7c602c" stroke-width="2.4"/>
   <rect class="shine" x="-200" y="-10" width="140" height="134" fill="#ffe6a8" opacity="0"/>
   <circle class="core" cx="400" cy="64" r="120" fill="url(#cuCoreN)" opacity="0"/></g>
  <rect x="0" y="122" width="800" height="18" fill="#3a2a10"/>${teeth}<path d="M0 122H800" stroke="#e8cf8a" stroke-width="1.4" opacity=".45"/>
  
  <rect x="36" y="140" width="596" height="292" rx="16" fill="#000" opacity=".6" transform="translate(6 8)"/>
  <rect x="36" y="140" width="596" height="292" rx="16" fill="url(#cuLb)"/>
  <rect x="36" y="140" width="596" height="292" rx="16" fill="#2a5a4c" filter="url(#cuVerdN)" opacity=".55"/>
  <rect x="36" y="140" width="596" height="292" rx="16" fill="#000" filter="url(#cuGritN)" opacity=".45"/>
  <rect x="38" y="142" width="592" height="288" rx="15" fill="none" stroke="#fff4cc" stroke-width="2" opacity=".35"/>
  ${engr(334,154,'ΠΑΡΑΠΕΤΑΣΜΑΤΑ ΦΑΚΟΥ · 8 ΦΑΤΝΩΜΑΤΑ',12,'middle',3)}
  ${times}
  <rect x="80" y="340" width="508" height="58" rx="6" fill="#050403"/><rect x="80" y="340" width="508" height="58" rx="6" fill="none" stroke="#1a1004" stroke-width="3"/>
  <path d="M92 386H578" stroke="#d8bd78" stroke-width="1" opacity=".25"/>${ticks}
  ${engr(334,416,'ΑΠΟ ΤΗ ΘΑΛΑΣΣΑ · ΕΝΑΣ ΓΥΡΟΣ: 32″',12,'middle',2.5)}
  ${screw(56,156,6,20)}${screw(612,156,6,-40)}${screw(56,414,6,70)}${screw(612,414,6,10)}
  <rect x="640" y="142" width="150" height="290" rx="10" fill="#0b0f10"/>
  <circle cx="712" cy="214" r="64" fill="#000" opacity=".55" transform="translate(4 6)"/>
  ${engr(712,308,'ΚΟΥΡΔΙΣΜΑ',12,'middle',2.5,'#7c602c','#000')}
  <g transform="translate(0 -50) rotate(-4 716 420)"><rect x="652" y="372" width="134" height="96" rx="4" fill="#000" opacity=".6" transform="translate(3 5)"/>
   <rect x="652" y="372" width="134" height="96" rx="4" fill="url(#cuGrey)"/><rect x="654" y="374" width="130" height="92" rx="3" fill="none" stroke="#9fb8c0" stroke-width="1" opacity=".25"/>
   ${[[660,380],[778,380],[660,460],[778,460]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#b9b5a8"/><path d="M${x-2.4} ${y}H${x+2.4}" stroke="#2a2420" stroke-width="1"/>`).join('')}
   <rect x="690" y="430" width="88" height="26" fill="#d9cfb6" opacity=".55"/>
   <text x="734" y="441" font-size="8.4" text-anchor="middle" font-family="DejaVu Sans Mono,monospace" fill="#2a2219" textLength="80" lengthAdjust="spacingAndGlyphs">ΗΛΕΚΤΡ. ΦΡΕΝΟ</text>
   <text x="734" y="452" font-size="8.4" text-anchor="middle" font-family="DejaVu Sans Mono,monospace" fill="#2a2219" textLength="80" lengthAdjust="spacingAndGlyphs">ΧΕΙΡΙΣΜΟΣ: ΑΡΓΟΣ</text>
   <circle cx="770" cy="392" r="7" fill="#0a0303"/><circle cx="770" cy="392" r="4.4" fill="#2a0a07"/></g>
  <path d="M786 390Q800 396 812 420" stroke="#000" stroke-width="7" fill="none"/>
  </g>
  <rect width="800" height="500" fill="url(#cuMoonN)" style="mix-blend-mode:screen" pointer-events="none"/>
  <rect width="800" height="500" fill="url(#cuVigN)" pointer-events="none"/>`;
  let gear='';for(let i=0;i<24;i++)gear+=`<rect x="708" y="150" width="8" height="12" rx="1.4" fill="#7c602c" transform="rotate(${i*15} 712 214)"/>`;
  const marks=[0,1,2,3,4,5,6,7].map(i=>`<rect class="fm" data-i="${i}" style="--i:${i}" x="${LVX(i)+LVW/2-3.5}" y="348" width="7" height="32" rx="2" fill="#ffe6a8"/>`).join('');
  const fx=`<defs><radialGradient id="cuLnE"><stop offset="0" stop-color="#ff5a40"/><stop offset="1" stop-color="#ff2a10" stop-opacity="0"/></radialGradient><radialGradient id="cuHub" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f0d690"/><stop offset=".5" stop-color="#a7843f"/><stop offset="1" stop-color="#3a2a10"/></radialGradient></defs>
   ${marks}<rect class="ph" x="92" y="344" width="3" height="50" fill="#fff6d8"/>
   <g class="gear">${gear}<circle cx="712" cy="214" r="54" fill="url(#cuHub)"/><circle cx="712" cy="214" r="54" fill="none" stroke="#1a1004" stroke-width="2"/>
    ${[0,1,2,3,4,5].map(i=>`<path d="M712 214L${(712+45*Math.cos(i*1.047)).toFixed(1)} ${(214+45*Math.sin(i*1.047)).toFixed(1)}" stroke="#3a2a10" stroke-width="7" opacity=".7"/>`).join('')}<circle cx="712" cy="214" r="41" fill="none" stroke="#3a2a10" stroke-width="4" opacity=".6"/></g>
   <g class="crk"><rect x="706" y="160" width="12" height="56" rx="5" fill="#3a2a10"/><rect x="708" y="160" width="4" height="54" fill="#e8cf8a" opacity=".55"/><circle cx="712" cy="166" r="13" fill="#2a1c08"/><circle cx="712" cy="166" r="9" fill="url(#cuHub)"/><circle cx="712" cy="214" r="12" fill="url(#cuScrew)"/></g>
   ${[0,1,2].map(i=>`<circle class="wl wl${i}" cx="${684+i*28}" cy="290" r="7"/><circle cx="${684+i*28}" cy="290" r="7" fill="none" stroke="#000" stroke-width="2"/>`).join('')}
   <g transform="translate(0 -50) rotate(-4 716 420)"><g class="pin"><path d="M664 420H690" stroke="#9fb8c0" stroke-width="5" stroke-linecap="round"/><circle cx="664" cy="420" r="11" fill="none" stroke="#cfe2e8" stroke-width="3.6"/><circle cx="664" cy="420" r="11" fill="none" stroke="#2a3134" stroke-width="1" opacity=".6"/>
    <rect x="652" y="438" width="34" height="14" rx="2" fill="#d9cfb6" opacity=".85" transform="rotate(8 669 445)"/><text x="669" y="448" font-size="6.4" text-anchor="middle" font-family="Advent Pro,Noto Sans,sans-serif" font-weight="700" fill="#2a2219" transform="rotate(8 669 445)">ΣΥΝΤΗΡΗΣΗ</text></g>
    <g class="aeye"><circle cx="770" cy="392" r="22" fill="url(#cuLnE)"/><circle cx="770" cy="392" r="4.2" fill="#ff4a30"/></g></g>
   <rect class="glow" x="0" y="0" width="800" height="134" fill="#ffd37a" opacity="0"/>`;
  const btn=(attr,x,y,w,h,inner,lab,cls)=>`<button class="${cls}" ${attr} style="${P(x,y,w,h)}" aria-label="${lab}">${inner}</button>`;
  const levers=[0,1,2,3,4,5,6,7].map(i=>btn(`data-sh="${i}" aria-pressed="true"`,LVX(i),LVY,LVW,LVH,leverCap(i),`Φάτνωμα ${i+1} (${i*4}″): ανοιχτό`,'cu-lv on')).join('');
  return svg('cu-bg',body,defs)+svg('cu-fx',fx)+`<div class="dev cu-levers">${levers}</div>`
   +btn('data-crank="1"',648,152,128,124,'','Μανιβέλα: κούρδισε το βαρίδι (0 από 3)','dev cu-crank')
   +btn('data-pin="1"',638,344,52,52,'','Πείρος απασφάλισης του φρένου: τράβηξέ τον','dev cu-pin')
   +`<div class="cu-flash"></div>`;
 }
 function lens(st,o){ /* 'show' | 'toggle' ({i}) | 'pin' | 'stuck' | 'wind' ({wind}) | 'turn' | 'stop' | 'ok' — o: {sh, pin, wind, say} */
  if(kind!=='lens')return;o=o||{};
  if(o.sh)o.sh.forEach((v,i)=>{const b=art.querySelector(`[data-sh="${i}"]`);if(b){b.classList.toggle('on',!!v);b.setAttribute('aria-pressed',String(!!v));b.setAttribute('aria-label',`Φάτνωμα ${i+1} (${i*4}″): ${v?'ανοιχτό':'κλειστό'}`)}
   const m=art.querySelector(`.fm[data-i="${i}"]`);if(m)m.classList.toggle('on',!!v)});
  if('pin' in o)art.classList.toggle('pinout',!!o.pin);
  if('wind' in o){const w=Math.max(0,Math.min(3,+o.wind||0));art.classList.remove('w0','w1','w2','w3');art.classList.add('w'+w);art.style.setProperty('--wind',w);
   const c=art.querySelector('[data-crank]');if(c)c.setAttribute('aria-label',w<3?`Μανιβέλα: κούρδισε το βαρίδι (${w} από 3)`:'Μανιβέλα: άφησε το βαρίδι να γυρίσει τον φακό')}
  if(st==='toggle')sfx('louvre',{x:LVX(o.i)+LVW/2});
  if(st==='pin')sfx('pin',{x:664});
  if(st==='wind')sfx('crank',{x:712});
  if(st==='stuck'||st==='stop'){art.classList.remove('turn','bad');void art.offsetWidth;art.classList.add('bad');sfx('clunk',{x:712})}
  if(st==='turn'){art.classList.add('turn');el.classList.remove('ready');sfx('lensgo',{x:400})}
  if(st==='stop')el.classList.add('ready');
  if(st==='ok'){art.classList.add('ok')}
  if(o.say!=null){sub.textContent=o.say;sub.classList.toggle('hint',st==='stuck'||st==='stop')}
 }


 /* ================= Ζ10: Danae's photo on the café's wall (passive — hotspot cafe:danaiPh; Κριτής Ζ9δ2, μη-φραγμός 4) =================
    The whitewashed wall by the black telephone, warm from the stove; the print pinned with a drawing pin, a summer at the quay: a girl
    of nine laughing at someone outside the frame — the straight fringe, two short plaits, the bronze star clip (as in her portrait,
    js/portrait.js). Under it, on the counter, the village's jar: coins, folded notes, «ΓΙΑ ΤΗ ΔΑΝΑΗ» in Maria's hand. The photo itself
    is the .dev (a tap hurries the line); a tap anywhere else closes the close-up and the talk with it (§0 Γ). */
 function danaiArt(){
  const R=mb(902),hand='Noto Sans,DejaVu Sans,sans-serif';
  let coins='';for(let i=0;i<26;i++){const x=356+R()*88,y=446-R()*58*(.4+R()*.6);coins+=`<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(7+R()*4).toFixed(1)}" ry="${(2.4+R()*1.6).toFixed(1)}" fill="${R()<.6?'#b89350':'#9a9a92'}" opacity="${(.55+R()*.4).toFixed(2)}"/>`}
  let plaster='';for(let i=0;i<14;i++){const x=R()*800,y=R()*360;plaster+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)}q${(R()*40-20).toFixed(0)} ${(R()*20).toFixed(0)} ${(R()*60-30).toFixed(0)} ${(R()*30).toFixed(0)}" stroke="#8a7a5c" stroke-width="${(.6+R()*1.4).toFixed(1)}" fill="none" opacity=".25"/>`}
  const defs=commonDefs+grain('cuGritD','.9',.16)+
   `<linearGradient id="cuWallD" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#e6d6b4"/><stop offset=".55" stop-color="#bfa982"/><stop offset="1" stop-color="#5e5038"/></linearGradient>
   <radialGradient id="cuStoveD" cx="0" cy=".9" r="1"><stop offset="0" stop-color="#ffb860" stop-opacity=".42"/><stop offset="1" stop-color="#ffb860" stop-opacity="0"/></radialGradient>
   <linearGradient id="cuSkyD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc3c8"/><stop offset=".62" stop-color="#d8dcc8"/><stop offset=".63" stop-color="#3f7d86"/><stop offset="1" stop-color="#2a5a62"/></linearGradient>
   <linearGradient id="cuFade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2d0" stop-opacity=".28"/><stop offset=".6" stop-color="#fff2d0" stop-opacity="0"/><stop offset="1" stop-color="#3a2a10" stop-opacity=".25"/></linearGradient>
   <linearGradient id="cuGlassD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".25" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
   <radialGradient id="cuVigD" cx=".5" cy=".42" r=".72"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".82"/></radialGradient>`;
  /* the girl in the print (its own 200 x 236 frame): face, fringe, plaits, the star clip, a laugh, a striped summer top */
  const girl=`<rect x="0" y="0" width="200" height="236" rx="3" fill="#efe6cf"/><rect x="12" y="12" width="176" height="180" fill="url(#cuSkyD)"/>
   <path d="M12 122Q60 116 100 121T188 118" stroke="#f4f6f2" stroke-width="1.4" fill="none" opacity=".6"/><path d="M150 118l8 -10 6 10Z" fill="#e9e1cf" opacity=".55"/>
   <g transform="translate(100 120)">
    <path d="M-60 72Q-56 30 0 24Q56 30 60 72Z" fill="#e9e1cf"/>${[0,1,2,3].map(i=>`<path d="M${-58+i*2} ${46+i*8}Q0 ${36+i*8} ${58-i*2} ${46+i*8}" stroke="#3f8f7b" stroke-width="4.4" fill="none" opacity=".8"/>`).join('')}
    <path d="M-34 -18Q-40 -62 0 -64Q40 -62 34 -18L40 6Q42 18 36 22L32 -6Q24 -30 0 -32Q-24 -30 -32 -6L-36 22Q-42 18 -40 6Z" fill="#2a1a10"/>
    <path d="M-40 4q-8 12-4 26q4 8 10 3q-4-12-2-26Z" fill="#2a1a10"/><path d="M40 4q8 12 4 26q-4 8-10 3q4-12 2-26Z" fill="#2a1a10"/>
    <path d="M-38 16h8M30 16h8" stroke="#a8281d" stroke-width="3"/>
    <ellipse cx="0" cy="-12" rx="28" ry="32" fill="#e4b48c"/><ellipse cx="12" cy="-6" rx="14" ry="20" fill="#f2c9a0" opacity=".5"/>
    <path d="M-30 -24Q-30 -60 0 -58Q30 -60 30 -24L26 -30H-26Z" fill="#2a1a10"/><path d="M-26 -30Q-12 -34 0 -33Q14 -34 26 -30" stroke="#5a3a20" stroke-width="1.2" fill="none"/>
    <path d="M22 -44l3 5.6 6 .8-4.4 4.2 1 6-5.6-2.8-5.4 2.8 1-6-4.4-4.2 6-.8Z" fill="#b89350" stroke="#7c602c" stroke-width=".8"/><path d="M22 -42l1.4 3" stroke="#ffe6a8" stroke-width="1" opacity=".8"/>
    <path d="M-15 -14q5 -5 10 0M5 -14q5 -5 10 0" stroke="#2a1a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M-12 6Q0 20 12 6Q0 12 -12 6Z" fill="#7a1c14"/><path d="M-9 7.4Q0 11 9 7.4" stroke="#fffaf0" stroke-width="2" fill="none"/>
    <ellipse cx="-18" cy="2" rx="6" ry="3.4" fill="#d9776a" opacity=".35"/><ellipse cx="18" cy="2" rx="6" ry="3.4" fill="#d9776a" opacity=".35"/>
   </g>
   <rect x="12" y="12" width="176" height="180" fill="url(#cuFade)"/><rect x="0" y="0" width="200" height="236" rx="3" fill="#000" filter="url(#cuGritD)" opacity=".35"/>
   <text x="100" y="220" font-size="14" text-anchor="middle" font-family="${hand}" font-style="italic" fill="#2a2219" opacity=".75">Αύγουστος, στο μώλο</text>
   <path d="M2 2H198V234" stroke="#fffaf0" stroke-width="1.2" fill="none" opacity=".5"/>`;
  const body=`<rect width="800" height="500" fill="url(#cuWallD)"/>${plaster}<rect width="800" height="500" fill="#000" filter="url(#cuGritD)" opacity=".5"/>
   <rect width="800" height="500" fill="url(#cuStoveD)" style="mix-blend-mode:screen"/>
   <g transform="translate(150 196) scale(.8)"><rect x="0" y="0" width="80" height="120" rx="8" fill="#0c0c0c"/><circle cx="40" cy="64" r="26" fill="#1a1a1a" stroke="#3a3a3a" stroke-width="2"/>${[0,1,2,3,4,5,6,7,8,9].map(i=>`<circle cx="${(40+18*Math.cos(i*.56-2.2)).toFixed(1)}" cy="${(64+18*Math.sin(i*.56-2.2)).toFixed(1)}" r="3.4" fill="#d9cfb6" opacity=".55"/>`).join('')}
    <path d="M-6 -6Q40 -30 86 -6L80 8Q40 -8 0 8Z" fill="#050505"/><path d="M-4 -6Q40 -28 84 -6" stroke="#ffd37a" stroke-width="1" fill="none" opacity=".35"/><path d="M76 110Q120 140 150 230" stroke="#050505" stroke-width="3" fill="none"/></g>
   <g transform="rotate(-3 400 275)"><rect x="320" y="182" width="168" height="198" rx="3" fill="#000" opacity=".45" filter="url(#cuSoft)"/><g transform="translate(316 176) scale(.84)">${girl}</g>
    <circle cx="400" cy="180" r="6.4" fill="${PAL.oxbloodDk}"/><circle cx="398.4" cy="178.4" r="2.2" fill="#ffe6a8" opacity=".5"/></g>
   <rect x="0" y="380" width="800" height="120" fill="#3a2a10"/><path d="M0 380H800" stroke="#ffd37a" stroke-width="2" opacity=".35"/><rect x="0" y="380" width="800" height="120" fill="#000" filter="url(#cuGritD)" opacity=".5"/>
   <g transform="translate(560 402) scale(.8) translate(-400 -460)"><path d="M352 452V376Q352 366 362 364H438Q448 366 448 376V452Q448 460 440 460H360Q352 460 352 452Z" fill="#1d2a28" opacity=".55"/>${coins}
    <path d="M372 404l18 -10 14 8 -16 10Z" fill="#9fb07c" opacity=".75"/><path d="M404 420l20 -6 6 12 -20 6Z" fill="#c7a07a" opacity=".7"/><path d="M366 430l16 4 -4 12 -16 -4Z" fill="#8fa0b0" opacity=".7"/>
    <path d="M352 452V376Q352 366 362 364H438Q448 366 448 376V452Q448 460 440 460H360Q352 460 352 452Z" fill="url(#cuGlassD)" stroke="#d9e4e2" stroke-width="1.4" stroke-opacity=".45"/>
    <rect x="356" y="350" width="88" height="14" rx="3" fill="#2a3134"/><rect x="360" y="394" width="80" height="30" fill="#efe6cf" transform="rotate(2 400 409)"/>
    <text x="400" y="414" font-size="12.5" text-anchor="middle" font-family="${hand}" font-weight="700" fill="#2a2219" transform="rotate(2 400 409)" textLength="70" lengthAdjust="spacingAndGlyphs">ΓΙΑ ΤΗ ΔΑΝΑΗ</text></g>
   <rect width="800" height="500" fill="url(#cuVigD)"/>`;
  return svg('cu-bg',body,defs)+`<div class="dev cu-photo" style="position:absolute;${P(308,168,184,218)}" aria-hidden="true"></div>`}

 /* ---------- open / close ---------- */
 /* Ζ5 (Κ2.Τ, away from the console): his phone in his hand, lit by itself — the same typing screen as the console's, small and cold */
 function phoneArt(){
  /* Ζ6 (Κριτής Ζ5 note 1): the phone's body is the screen's own frame (css .cu-scr.m-phone) — on a narrow stage (a 390 px phone) a
     container query draws it wider, so the vitals' lines keep «°C» and «▪» on their line; the hands stay in the picture */
  const body=`<rect width="800" height="500" fill="#050708"/><ellipse cx="400" cy="250" rx="300" ry="230" fill="#7a2a20" opacity=".07"/>
   <path d="M250 520Q262 420 300 392L320 470Z" fill="#141a1c"/><path d="M548 520Q540 430 500 400L482 470Z" fill="#141a1c"/>`;
  return svg('cu-bg',body,'')+`<div class="cu-scr dev m-phone" id="cuScr" style="${P(272,52,256,340)}"><div class="scr-hd">ΚΙΝΗΤΟ · ${hm(S.t)}</div><div class="scr-in" id="cuLines"></div><div class="scr-glass"></div></div>`}
 const BUILD={phone:phoneArt,pad:padArt,sw:swArt,stone:stoneArt,argos:()=>argosArt(amode),lock:lockArt,wall:wallArt,lens:lensArt,danai:danaiArt};
 /* Ε5: other scripts add their own close-ups (js/puzzle.js: plot, dash) — {build, hs:[scene,hotspot], ttl, act, sub(o), ready()} */
 const REG={};
 function reg(k,o){BUILD[k]=o.build;HS[k]=o.hs;TTL[k]=o.ttl;if(o.act)ACT[k]=1;REG[k]=o} /* the ARGOS mode is read once, when the console opens */
 function origin(k){
  const [sc,id]=HS[k];let cx=50,cy=50;
  if(S&&S.scene===sc){const h=SC[sc].hs().find(o=>o.id===id);if(h){cx=(h.r[0]+h.r[2]/2)/8;cy=(h.r[1]+h.r[3]/2)/5}}
  stage.style.setProperty('--cux',cx.toFixed(2)+'%');stage.style.setProperty('--cuy',cy.toFixed(2)+'%');
 }
 function open(k,o){
  if(!S||kind===k)return;
  const cross=!!kind;tok++;kind=k;typeQ=[];typing=0;el.classList.toggle('lock',locked());   /* Ε5: a cross-cut from the console must not keep its lock */
  ringOff();tpEnd();curOff();clearTimeout(tagT);tags.classList.remove('on');
  if(!cross)retFocus=document.activeElement;
  pend=null;amode=k==='argos'?argosMode():k==='phone'?'phone':'';if((k==='argos'||k==='phone')&&amode!=='dead'&&!RMQ.matches)pend=[];
  art.className='cu-art cu-'+k;art.innerHTML=BUILD[k](o||{});
  el.dataset.cu=k;ttl.textContent=TTL[k];sub.classList.remove('hint');sub.setAttribute('aria-live',k==='lock'||k==='lens'||REG[k]?'polite':'off');
  sub.innerHTML=k==='sw'?'<span id="swm" aria-live="polite"></span>':'';
  if(k==='pad')sub.textContent='Τέσσερα ψηφία. Τα κουμπιά σκουριασμένα απ\' την αρμύρα.';
  if(k==='sw')$('#swm').textContent='Τρεις διακόπτες. Με τη σωστή σειρά. Αλλιώς ο πίνακας «πέφτει».';
  if(k==='stone')sub.textContent=o&&o.fresh?'Κάτω απ\' το τελευταίο όνομα, η πέτρα είναι ακόμα άσπρη απ\' το καλέμι.':'Δεκαεπτά ονόματα. Από κάτω, πέτρα λεία.';
  if(k==='argos'||k==='phone')sub.textContent='';
  if(k==='lock')sub.textContent='Τέσσερις ροδέλες. Γύρισέ τις (πάτα, σύρε ή βέλη) και τράβα τον κρίκο.';
  if(k==='wall')sub.textContent='Το ίδιο βιαστικό γράψιμο παντού. Υπογραφή: Μ.Α.';
  if(k==='danai')sub.textContent=S.f.danai?'Γελάει ακόμα σε κάποιον που δεν φαίνεται.':'Μια πινέζα, ένα καλοκαίρι στο μώλο.';   /* Ζ10: the jar is in the lines — not twice on screen */
  if(REG[k]&&REG[k].sub)sub.textContent=REG[k].sub(o||{});
  if(k==='lens')sub.textContent='Οκτώ φατνώματα, ένα παραπέτασμα στο καθένα. Κάθε μοχλός ανοίγει ή κλείνει το δικό του. Μετά, κούρδισε το βαρίδι.';
  el.setAttribute('aria-hidden','false');el.inert=false;   /* ΣΤ2: closed, the close-up is inert (its «Πίσω» is out of the Tab order) */
  if(!cross){origin(k);stage.classList.add('cu-cam');void stage.offsetWidth;stage.classList.add('cu-push');el.classList.add('on');sfx('whoosh')}
  else origin(k);
  el.classList.remove('art','ready');
  later(cross?90:430,()=>{
   el.classList.add('art');
   if(k==='stone')sfx('grit');
   if(k==='wall'||k==='danai')sfx('paper');
   if(REG[k]&&REG[k].ready)REG[k].ready();
   if(k==='argos'||k==='phone'){const m=amode;scrMode=m;if(m!=='dead'){sfx('crt');later(260,()=>{scrReset(m);if(S.f.vitals)watchRow(94);const q=pend;pend=null;q&&q.forEach(a=>line(...a))})}else{scrReset('dead')}}
   later(320,()=>{el.classList.add('ready');
    if(ACT[k]){const f=art.querySelector('button');f&&f.focus({preventScroll:true})}else if(k==='argos'||k==='phone')$('#dlg').focus({preventScroll:true});else back.focus({preventScroll:true})});
  });
 }
 function close(now){
  if(!kind)return;
  tok++;kind=null;typeQ=[];typing=0;scrMode='';pend=null;el.classList.remove('lock');
  el.classList.remove('ready','art');el.setAttribute('aria-hidden','true');el.inert=true;
  const fin=()=>{stage.scrollTop=stage.scrollLeft=0;art.innerHTML='';art.className='cu-art';sub.textContent='';stage.classList.remove('cu-push');el.classList.remove('on');
   later(now?0:600,()=>{stage.classList.remove('cu-cam');el.dataset.cu=''})};
  if(now)fin();else{sfx('whooshout');later(260,fin)}
  const r=retFocus;retFocus=null;if(r&&document.contains(r)&&r!==document.body&&r.focus)r.focus({preventScroll:true});
 }
 /* ---------- input ---------- */
 el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')lastTouch=performance.now()});
 el.addEventListener('click',e=>{
  if(!kind||!el.classList.contains('art'))return;
  if(e.target.closest('#cuBack')||e.target.closest('.cu-bar'))return userClose();
  if(!e.target.isConnected||e.target.closest('button'))return; /* the puzzle buttons ([data-d], [data-s], Ε1 [data-w]…) are handled in story.js (a wheel redraws itself under the click: its old target is detached) */
  if(ACT[kind]){if(!e.target.closest('.dev'))userClose();return}
  /* Ζ1: a passive close-up — a tap on the thing itself (the screen, the stone, the notes) hurries the line; a tap outside it closes
     the close-up, and the talk with it (it waits for the next touch) */
  if(e.target.closest('.dev'))dlgNext();else userClose();
 });
 /* right click closes (mouse); a touch long press only swallows the menu */
 el.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();if(performance.now()-lastTouch<1500)return;if(kind)userClose()});
 document.addEventListener('keydown',e=>{
  if(!kind||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return userClose()}
  if(kind==='pad'&&el.classList.contains('ready')){
   const m=/^[0-9]$/.test(e.key)?e.key:e.key==='Enter'?'OK':e.key==='Backspace'?'C':null;
   if(m){const b=art.querySelector(`[data-d="${m}"]`);if(b){e.preventDefault();b.click()}}
  }
  if(kind==='lock'&&el.classList.contains('ready')&&typeof lockStep==='function'){ /* Ε1: the padlock's wheels from the keyboard */
   const i=typeof lockSel==='number'?lockSel:0;let done=true;
   if(e.key==='ArrowUp')lockStep(i,1);else if(e.key==='ArrowDown')lockStep(i,-1);
   else if(e.key==='ArrowLeft')lockFocus(i-1);else if(e.key==='ArrowRight')lockFocus(i+1);
   else if(/^[0-9]$/.test(e.key)){lockSet(i,+e.key);lockFocus(i+1)}   /* the 4th wheel wraps to the 1st */
   else if(e.key==='Backspace')lockFocus(i-1);
   else if(e.key==='Enter')lockPull();else done=false;
   if(done){e.preventDefault();return}
  }
  if(kind==='lens'&&el.classList.contains('ready')&&typeof lensToggle==='function'){ /* Ε2: the lens's levers, pin and crank from the keyboard */
   const k=e.key,onBtn=!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cu button'));let done=true;
   if(/^[1-8]$/.test(k)){lensToggle(+k-1);lensFocus(+k-1)}
   else if(k==='ArrowLeft'||k==='ArrowRight')lensFocus((typeof lensSel==='number'?lensSel:0)+(k==='ArrowLeft'?-1:1));
   else if(k==='p'||k==='P'||k==='π'||k==='Π')lensPin();
   else if(k==='k'||k==='K'||k==='κ'||k==='Κ'||(k==='Enter'&&!onBtn))lensCrank();
   else done=false;
   if(done){e.preventDefault();return}
  }
  /* Ε3 (Κριτής): at ΑΡΓΟΣ's console Enter/Space move the dialogue on — never the focused «‹ Πίσω» while he is still talking */
  /* Ζ1 (Κριτής): the same in every passive close-up (the stone, the notes): Enter/Space hurry the line */
  if(!ACT[kind]&&(e.key==='Enter'||e.key===' ')&&$('#dlg').dataset.st==='line'&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#opts'))){
   e.preventDefault();e.stopPropagation();$('#dlg').click();return}
  if(e.key==='Tab'){ /* keep the keyboard inside the close-up */
   const F=[...el.querySelectorAll('button'),...(!ACT[kind]?[$('#dlg')]:[]),...document.querySelectorAll('#opts .opt')].filter(b=>b.offsetParent);   /* Ε3: ΑΡΓΟΣ's questions are reachable too */if(!F.length)return;const i=F.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}}
 },true);
 back.addEventListener('click',e=>{e.stopPropagation();userClose()});
 /* B5 fix 9: while ARGOS waits for an answer (#opts has buttons) the player cannot walk away from the console —
    otherwise the photo / purge / shutdown cues would play with no screen. Story code still closes it with cuClose().
    Ζ1 (PROGRESS.md §0 Γ): no more — a close-up closes with any click outside it, also while ΑΡΓΟΣ waits for an answer or his question
    tree is open; the talk goes with it (dlCuClosed: a question comes back on the next touch, the tree just goes), puzzle state is kept. */
 const locked=()=>false;
 function userClose(){close();if(typeof dlCuClosed==='function')dlCuClosed()}
 /* Ζ1: a click anywhere outside the close-up (the page around the scene) closes it too — not on the strip with the dialogue and its
    choices, the pockets, the top bar or an overlay */
 document.addEventListener('click',e=>{if(!kind||!el.classList.contains('art'))return;const t=e.target;
  if(!t||!t.isConnected||el.contains(t)||(t.closest&&t.closest('#dlg,.inv,header,.ov,#sub,button,a,input')))return;userClose()});
 new MutationObserver(()=>el.classList.toggle('lock',locked())).observe($('#opts'),{childList:true});

 /* ---------- puzzle feedback (called from story.js) ---------- */
 function pad(st,d){ /* 'key' (d: the button: 0–9, C, OK) | 'bad' | 'ok' */
  if(kind!=='pad')return;
  if(st==='key')return sfx('keypad',{n:/^\d$/.test(d)?+d:d==='OK'?11:10}); /* Δ3: the keypad's own steel button */
  if(st==='bad'){art.classList.remove('bad');void art.offsetWidth;art.classList.add('bad');sfx('buzz');return}
  if(st==='ok'){art.classList.add('ok');el.classList.remove('ready');sfx('unlock')} /* no more input: the door is opening */
 }
 function sw(n,st){ /* n = levers up; st: 'lever' | 'spark' | 'hum' | 'reset' */
  if(kind!=='sw')return;
  art.style.setProperty('--nd',(-58+n*14)+'deg');
  if(st==='lever')sfx('lever');
  if(st==='spark'){art.classList.remove('spark');void art.offsetWidth;art.classList.add('spark');sfx('spark')}
  if(st==='reset')sfx('drop');
  if(st==='hum'){art.classList.add('hum');el.classList.remove('ready');sfx('hum')} /* the lamp is coming: no more input */
 }
 return {open,close,reg,is:()=>!!kind,kind:()=>kind,line,cue,pad,sw,lock,lens,dragged:()=>!!dragged,act:()=>!!(kind&&ACT[kind])};
})();
const cuOpen=(k,o)=>CU.open(k,o),cuClose=now=>CU.close(now),cuIsOpen=()=>CU.is(),cuKind=()=>CU.kind();
const cuLine=(w,t,c)=>CU.line(w,t,c);

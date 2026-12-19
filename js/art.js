/* Το Σκοτάδι του Φάρου — art: sky/stars/waves, characters, scenes SC (with hotspots), ITEMS icons (the title and the ending frames: js/vista.js) (classic script; shares the global scope with the other js/ files) */
/* ---------- Γ1 palette: «Αιγαιοπελαγίτικο noir με μελάνι και φως» (spec STYLE_G1.md → PROGRESS §5; same hex values as the
   CSS custom properties on :root in css/game.css). Roles, not decoration: warm light = human, cold/red emissive = machine.
   argos* glows ONLY on the machine (eye, screen, LEDs); the human red is ink (oxblood*), never glowing, never on a body. */
const PAL=Object.freeze({
 ink0:'#030405',ink1:'#040607',ink2:'#0c1416',ink3:'#1f2f32',                      // night / ink — 70% of every frame lives here
 sea0:'#071114',sea1:'#0a1c22',sea2:'#1f414b',sea3:'#4a929b',sea4:'#41707c',       // Aegean night teals (sea3 = moonlit wave line)
 lime:'#e9e1cf',stone:'#b9b5a8',stoneDk:'#6d6a60',salt:'#f4f6f2',                   // lime-wash, stone, salt crust
 sand:'#5b5142',                                                                   // Γ3β: dry sand in moonlight (always as a thin wash over ink)
 slate:'#20272a',slateDk:'#07090a',slateVein:'#6a767e',chalk:'#aeb8bb',             // slate (switchboard) and its chalk-filled cuts
 bronze:'#b89350',bronzeDk:'#7c602c',bronzeDeep:'#3a2a10',patina:'#3f8f7b',patinaDk:'#2a5a4c',rust:'#6a2c10',
 gold:'#d8bd78',lamp:'#ffd37a',lampHi:'#ffe6a8',lampCore:'#fff6d8',                 // lamp gold — human light (lantern, lamp, window)
 moon:'#cfe2e8',moonDk:'#9fb8c0',moonDisc:'#d8c8ae',                                // moon silver — cold neutral key / rim light
 argos:'#ff3b2b',argosHot:'#ff5a40',argosGlow:'#ff2a10',argosTxt:'#ff7a5e',argosDeep:'#2a0a07',argosAdv:'#8fe0b4', // machine only (argosAdv: its screen in advisor mode)
 oxblood:'#a8281d',oxbloodDk:'#7a1c14',                                             // human red = ink / wax / scarf, matte
 paper:'#d9cfb6',paperRule:'#c7bb9c',paperInk:'#2a2219',paperHi:'#fffaf0',          // the keeper's logbook
 mist:'#b0cacc',rain:'#a3bcc3',                                                     // Γ5: sea mist and rain streaks (moon-tinted; lit gold only by the beam)
 txt:'#dfe3de',mut:'#8f9c99'
});
/* ---------- drawing ---------- */
const STARS=(()=>{let s=11,a=[];const r=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<48;i++)a.push(`<circle cx="${(r()*800)|0}" cy="${(r()*220)|0}" r="${(r()*1.2+.4).toFixed(1)}" fill="#e8f2ee" opacity="${(.35+r()*.6).toFixed(2)}"/>`);return a.join('')})();
const sky=h=>`<rect width="800" height="${h}" fill="url(#gSky)"/>${STARS}<circle cx="110" cy="70" r="80" fill="url(#gMoon)"/><circle cx="110" cy="70" r="24" fill="#d8c8ae"/><circle cx="102" cy="64" r="5" fill="#c4b393"/>`;
/* Sea wave lines, fog, beam, ghosts and NPC breathing are drawn live on the canvas by js/render.js (see each scene's sea/lamp/ghosts/npc/occ data). */
const FONT='Noto Sans, DejaVu Sans, sans-serif';
/* ΣΤ5: the signs grew (11 → 14,5 px, a wider board) — they were 5–6 px on a 390 px phone; a left sign stands 14 px further in so
   its arrow stays inside the frame */
const sign=(x,y,t,left)=>`<g transform="translate(${left?x+14:x},${y})"><rect x="-2" y="0" width="4" height="42" fill="${PAL.bronzeDeep}"/><path d="${left?'M-30 -7h60v27h-60l-12-13.5z':'M-30 -7h60l12 13.5-12 13.5h-60z'}" fill="${PAL.lime}"/><text x="0" y="12" font-size="14.5" font-weight="600" font-family="${FONT}" text-anchor="middle" fill="${PAL.paperInk}"${t.length>6?' textLength="56" lengthAdjust="spacingAndGlyphs"':''}>${t}</text></g>`;
/* Γ4β: Kyra-Maria, Nikos and Lefteris are drawn live on the canvas as light rigs (js/render.js, POSE/DRAW); each scene's
   npc() gives only id, ground point (x,y), box (the rig's canvas, local units, feet at 0,0) and rig. */

/* ground footprint of an object or NPC for the walk mesh (js/path.js): a hexagonal band centred on its ground line (cx,cy),
   half-width rx (object half-width + room for Aris's feet), half-height ry (thin, so he can pass behind and in front of it) */
const foot=(id,cx,cy,rx,ry)=>({id,p:[[cx-rx,cy],[cx-rx*.62,cy-ry],[cx+rx*.62,cy-ry],[cx+rx,cy],[cx+rx*.62,cy+ry],[cx-rx*.62,cy+ry]]});

/* ---------- Γ2 shared art kit (PROGRESS §5): seeded randomness, ink hatching, salt crust, moonlit stone, moon rim light ----------
   ART_DEFS is appended by js/render.js to the <defs> of every rasterised layer, so any layer/sprite may use these ids.
   Filters (≤ 4 octaves) are baked ONCE per layer into an offscreen canvas; nothing here runs per frame. */
const rng=s=>()=>(s=(s*9301+49297)%233280)/233280;   // the LCG of §5.3: same picture every time
const ART_DEFS=`
 <pattern id="aH" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 .6H4" stroke="${PAL.ink0}" stroke-width=".8"/></pattern>
 <pattern id="aX" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M0 .6H5" stroke="${PAL.ink0}" stroke-width=".7"/></pattern>
 <linearGradient id="aDn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}"/><stop offset=".45" stop-color="${PAL.ink0}"/><stop offset="1" stop-color="${PAL.salt}"/></linearGradient>
 <mask id="aMDn" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#aDn)"/></mask>
 <linearGradient id="aSaltDn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.salt}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.salt}" stop-opacity=".38"/></linearGradient>
 <linearGradient id="aSaltUp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.salt}" stop-opacity=".42"/><stop offset="1" stop-color="${PAL.salt}" stop-opacity="0"/></linearGradient>
 <linearGradient id="aQuay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".62"/></linearGradient>
 <radialGradient id="gRedWin"><stop offset="0" stop-color="${PAL.argosGlow}" stop-opacity=".55"/><stop offset=".45" stop-color="${PAL.argos}" stop-opacity=".16"/><stop offset="1" stop-color="${PAL.argos}" stop-opacity="0"/></radialGradient>
 <radialGradient id="aWarm"><stop offset="0" stop-color="${PAL.lamp}" stop-opacity=".55"/><stop offset=".5" stop-color="${PAL.lamp}" stop-opacity=".16"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient>
 <radialGradient id="aWin" cx=".45" cy=".55" r=".7"><stop offset="0" stop-color="${PAL.lampCore}"/><stop offset=".45" stop-color="${PAL.lamp}"/><stop offset="1" stop-color="${PAL.bronze}"/></radialGradient>
 <linearGradient id="aLime" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${PAL.lime}" stop-opacity=".16"/><stop offset=".7" stop-color="${PAL.lime}" stop-opacity=".07"/><stop offset="1" stop-color="${PAL.lime}" stop-opacity=".04"/></linearGradient>
 <linearGradient id="aTw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${PAL.lime}" stop-opacity=".52"/><stop offset=".45" stop-color="${PAL.lime}" stop-opacity=".32"/><stop offset="1" stop-color="${PAL.lime}" stop-opacity=".1"/></linearGradient>
 <linearGradient id="aHull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.stone}"/><stop offset=".55" stop-color="${PAL.stoneDk}"/><stop offset="1" stop-color="${PAL.ink3}"/></linearGradient>
 <linearGradient id="aDawnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5a6a"/><stop offset=".42" stop-color="#868797"/><stop offset=".74" stop-color="#c2a8a6"/><stop offset=".9" stop-color="#ddbf9f"/><stop offset="1" stop-color="#ecd2a4"/></linearGradient>
 <linearGradient id="aDawnSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a979a"/><stop offset=".18" stop-color="#6c767c"/><stop offset=".6" stop-color="#34474e"/><stop offset="1" stop-color="#16242a"/></linearGradient>
 <radialGradient id="aSun"><stop offset="0" stop-color="${PAL.lampCore}" stop-opacity=".95"/><stop offset=".12" stop-color="${PAL.lampHi}" stop-opacity=".7"/><stop offset=".45" stop-color="${PAL.lamp}" stop-opacity=".2"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient>
 <filter id="aSalt" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".09 .05" numOctaves="3" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 .957 0 0 0 0 .965 0 0 0 0 .949 14 0 0 0 -8.2"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <filter id="aStone" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="3" result="n"/><feDiffuseLighting in="n" surfaceScale="2.4" lighting-color="${PAL.moon}" result="l"><feDistantLight azimuth="225" elevation="40"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" result="c"/><feBlend in="c" in2="SourceGraphic" mode="multiply"/></filter>`;
/* moon rim light (§5.2): a moon-silver copy of the silhouette peeks out 1–2 px at its top-left edge */
const rim=(d,fill,o=.32,k=1.3,extra='')=>`<path d="${d}" fill="${PAL.moon}" opacity="${o}" transform="translate(${-k} ${-k})"/><path d="${d}" fill="${fill}" ${extra}/>`;
/* the same sky as sky(h) but with the moon anywhere; its halo is drawn live by render.js (it dims when a cloud crosses) */
/* Ζ8β (SCENARIO Κ4.Α, §10.9): the dawn's real light — from 05:20 (4.Α) through the empty cell (4.Τ) and the morning of the verdict
   (5.Κ). The sky turns grey-blue to a pale rose-grey to a warm band at the horizon, no stars, no moon; a low sun (lamp gold — warm =
   human, never red) sits half under the horizon where the moon was; the sea takes the sky's colour. js/render.js reads dawnLit() for
   the live part (no moon halo/veil, the beam pale and weak, sun glints instead of moon glints, a lighter night wash). */
const dawnLit=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&S.f.dawn&&CYC.is('4.Α','4.Τ','5.Κ'));
/* Ζ10: where Ελένη's subtitle hangs at the dawn — over her head on the coastguard's deck (HB.dawnDeck, translated −30); null elsewhere */
/* Ζ10 (Κριτής Ζ9ε3, μη-φραγμός 3): in room Β′ at the dawn, once she has come down behind him (cellFree: S.f.cellGo with «free» /
   «confess» — the same condition that takes her off the deck), Ελένη stands by the vitals board at ELE_V: a sprite, not a walker (it
   blocks no path, no hotspot's `at`, not the ladder), drawn with the strip's cold light; her subtitle hangs over her head */
const ELE_V=[728,430];
/* her standing figure in room Β′ (local units, feet at 0,0, facing the cell on her left, ~118 tall — Aris's height less a little): the
   same oilskin, bun, leather bag on its strap across her body and brass clasp as on the deck, the notebook open in her near hand; lit
   by the strip from above and to her left (a cold rim on her head, shoulder and the coat's left edge), the far side in ink */
const eleStand=()=>{const m=PAL.moon,md=PAL.moonDk;
 return `<ellipse cx="0" cy="0" rx="20" ry="3.6" fill="${PAL.ink0}" opacity=".55"/>`
  +`<path d="M-7 -31L-7.6 -1H-2.6L-2.4 -31ZM2.6 -31L2.4 -1H7.4L7 -31Z" fill="${PAL.ink3}"/><path d="M-7 -31L-7.6 -1" stroke="${md}" stroke-width=".6" opacity=".4"/><path d="M-9 -2.4H-2V0.6H-10ZM2 -2.4H8.6L9.6 0.6H2Z" fill="${PAL.ink0}"/>`
  +`<path d="M-11.5 -93Q0 -99 11.5 -93L16.5 -29Q0 -25 -16.5 -29Z" fill="${PAL.patinaDk}"/>`
  +`<path d="M0.6 -96L1.4 -27Q9 -27.6 16.5 -29L11.5 -93Q6 -96 0.6 -96Z" fill="${PAL.ink1}" opacity=".5"/>`
  +`<path d="M-1.2 -95L-0.4 -27.4M-13.6 -60H14.4" stroke="${PAL.ink1}" stroke-width="1.3" opacity=".8"/>`
  +`<path d="M-11.5 -93L-16.5 -29" stroke="${m}" stroke-width="1.2" fill="none" opacity=".55"/><path d="M-11.2 -93.2Q-5 -97.4 1 -97" stroke="${m}" stroke-width="1.4" fill="none" opacity=".7"/>`
  +`<path d="M-10.4 -90Q-15.6 -78 -16.4 -64L-19 -60" stroke="${PAL.patinaDk}" stroke-width="5.6" stroke-linecap="round" fill="none"/><path d="M-11.4 -89.4Q-16.4 -78 -17.4 -65" stroke="${m}" stroke-width=".9" fill="none" opacity=".5"/>`
  +`<path d="M-27 -66.6L-17.6 -64.8L-18.8 -57.6L-28.2 -59.4Z" fill="${PAL.paper}" opacity=".85"/><path d="M-22.4 -65.6L-23.4 -58.6" stroke="${PAL.paperRule}" stroke-width=".7"/><circle cx="-19.6" cy="-60.4" r="2.1" fill="${PAL.stoneDk}"/>`
  +`<path d="M-9.4 -92.6L12.4 -52.4" stroke="${PAL.bronzeDeep}" stroke-width="1.8"/><path d="M-9.8 -93.2L12 -53" stroke="${md}" stroke-width=".5" opacity=".45"/>`
  +`<path d="M8 -57H23L22 -43H9Z" fill="${PAL.bronzeDk}"/><path d="M8 -57H23" stroke="${m}" stroke-width=".9" opacity=".6"/><path d="M11.4 -57Q15.4 -62.4 19.6 -57" stroke="${PAL.bronzeDeep}" stroke-width="1.4" fill="none"/><circle cx="15.4" cy="-52" r="1.2" fill="${PAL.gold}"/>`
  +`<path d="M-2.8 -99.4H2.8V-94H-2.8Z" fill="${PAL.ink2}"/>`
  +`<ellipse cx="-0.6" cy="-107.6" rx="6.6" ry="8.2" fill="${PAL.ink2}"/><circle cx="6.4" cy="-110.4" r="4.4" fill="${PAL.ink2}"/><path d="M-6.9 -109Q-7.8 -104 -5.6 -100.6Q-3 -99.6 -1.6 -101.6Q-3.4 -105 -3.2 -110Z" fill="${PAL.stoneDk}" opacity=".6"/>`
  +`<path d="M-6.8 -110Q-5.6 -116.4 0.4 -116Q5.4 -115.6 7.8 -113.4" stroke="${m}" stroke-width="1.2" fill="none" opacity=".75"/><path d="M-7 -108.4Q-7.6 -104 -6 -101" stroke="${m}" stroke-width=".8" fill="none" opacity=".4"/>`};
const eleVault=()=>!!(S&&S.f&&S.f.dawn&&S.f.cellGo&&(S.f.mk==='free'||S.f.mk==='confess'));
const eleAnchor=()=>{if(S&&S.scene==='vault')return eleVault()?[ELE_V[0]-1,ELE_V[1]-120]:null;
 if(!S||S.scene!=='harbor')return null;
 /* Ζ9ε1: at Π1, over her head in the boat (wherever its drift has taken it) */
 if(typeof P1BOAT!=='undefined'&&P1BOAT===1){const d=HB.eleDrift(performance.now());if(d){const[dx,dy,k,ax,ay]=d;return [ax+dx+(536-ax)*k,ay+dy+(329-ay)*k]}return [536,329]}
 return dawnLit()&&S.t>=340&&HB.dawnDeck()?[513,322]:null};
const seaF=()=>dawnLit()?'url(#aDawnSea)':'url(#gSea)';   // Ζ8β: the sea's fill (night / dawn)
const dawnSky=(h,mx)=>{const hy=h-31;return `<rect width="800" height="${h}" fill="url(#aDawnSky)"/><circle cx="${mx}" cy="${hy}" r="230" fill="url(#aSun)" opacity=".55"/>`
 +`<path d="M${mx-260} ${hy-58}Q${mx-120} ${hy-70} ${mx+10} ${hy-62}Q${mx+150} ${hy-54} ${mx+300} ${hy-66}" stroke="${PAL.lampHi}" stroke-width="3" fill="none" opacity=".22"/>`
 +`<path d="M${mx-340} ${hy-110}Q${mx-180} ${hy-124} ${mx-40} ${hy-112}" stroke="${PAL.paperHi}" stroke-width="2.2" fill="none" opacity=".16"/><path d="M${mx+60} ${hy-150}Q${mx+220} ${hy-160} ${mx+380} ${hy-146}" stroke="${PAL.paperHi}" stroke-width="1.6" fill="none" opacity=".12"/>`
 +`<circle cx="${mx}" cy="${hy}" r="15" fill="${PAL.lampCore}" opacity=".92"/><circle cx="${mx}" cy="${hy}" r="15" fill="none" stroke="${PAL.lampHi}" stroke-width="3" opacity=".35"/>`};
const skyAt=(h,mx,my)=>dawnLit()?dawnSky(h,mx):`<rect width="800" height="${h}" fill="url(#gSky)"/>${STARS}<circle cx="${mx}" cy="${my}" r="23" fill="${PAL.moonDisc}"/><circle cx="${mx-8}" cy="${my-5}" r="5" fill="${PAL.stone}" opacity=".55"/><circle cx="${mx+7}" cy="${my+6}" r="3.5" fill="${PAL.stone}" opacity=".45"/><path d="M${mx-23} ${my}A23 23 0 0 0 ${mx+16} ${my+16.5}A27 27 0 0 1 ${mx-23} ${my}Z" fill="${PAL.stoneDk}" opacity=".35"/>`;

/* ---------- Γ2α: the harbour, «Αιγαιοπελαγίτικο noir με μελάνι και φως» ----------
   Layers (split by render.js at the markers): sky+water | <!--far--> islands, headland, the dark lighthouse (parallax ±6) |
   <!--mid--> the village climbing behind the café (±3) | live sea | <!--sea--> quay, café, Γαλήνη, monument (fixed). */
/* Ζ4 (Κ1.Τ): after the beam stopped and went out, a red rectangle low on the tower — ΑΡΓΟΣ's screen turned to the window of the
   keeper's office, «ΣΥΜΒΑΝΤΑ: 0», as if it wanted to be read (harbour: the far tower; cape: beside the door). Gone while the light
   turns, and with ΑΡΓΟΣ killed. */
const redWin=()=>!!(S&&S.f&&S.f.k1out&&!beamOn()&&S.f.argos!=='kill');
/* Ζ8α (the doorstep bridge of Ζ4/Ζ5 is gone): from the moment the lamp lights (S.f.k1lit) the café's door in the harbour stands open, its warm light on the
   quay, and it is a way in (`cafeDoor`); the breaths of cycles 1 and 2 are played INSIDE, in the scene `cafe` (CF below, SC.cafe). */
const k1Door=()=>!!(S&&S.f&&S.f.k1lit);
const cfPh=(...a)=>typeof CYC!=='undefined'&&!!(S&&S.f)&&CYC.is(...a);
/* who is inside the café (Ζ8α): Maria from the moment Aris has come in (before that, in 1.Λ/1.Α, she waits at the door and calls him;
   if he never comes in she stays there through the twist) until the third cycle's end; Nikos from the light of cycle 1 (he ran here
   when he saw it) — asleep in the second breath and after; Lefteris, carried down from the cave, from the second cycle — brought in
   while Aris is out (S.f.lefIn), never popping up before his eyes */
const CF_IN=['1.Λ','1.Α','1.Τ','2.Σ','2.Λ','2.Α','2.Τ','3.Σ','3.Λ','3.Α'];
const cfMaria=()=>!!(S&&S.f&&S.f.k1lit&&cfPh(...CF_IN)&&(S.f.cafeIn||!cfPh('1.Λ','1.Α','1.Τ')));
const cfNikos=()=>!!(S&&S.f&&S.f.k1lit&&cfPh(...CF_IN));
const cfLef=()=>!!(S&&S.f&&S.f.k1out&&S.f.lefIn&&cfPh('2.Σ','2.Λ','2.Α','2.Τ','3.Σ','3.Λ','3.Α'));   // S.f.lefIn: carried in while Aris was away (js/cycle.js k2)
const cfNsleep=()=>cfPh('2.Α','2.Τ','3.Σ','3.Λ','3.Α');
/* Ζ6: Markos stands at the glass once Aris has come up to it (Κ3.Σ6: S.f.mSeenA), or in any save past that moment */
const mkUp=()=>!!(S&&S.f&&(S.f.mSeenA||S.f.mSeen||S.f.mk||(S.f.mq&&typeof S.f.mq==='object'&&Object.keys(S.f.mq).length)));
const k1Cave=()=>!(S&&S.f&&S.f.k1out);
/* Ζ7: Nikos on the beach's rock in the last search — until found and gone with Aris (or followed him), and again after «harsh»;
   with Aris in the lamp room (nHelp); at the café's door in the dawn and the morning */
const k4Rock=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&CYC.is('4.Σ')&&!S.f.lit&&(!S.f.nFound||(!S.f.prom&&!S.f.nFollow)||S.f.prom==='harsh'));
const k4Pin=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&S.f.nHelp&&S.f.prom&&S.f.prom!=='harsh'&&CYC.is('4.Σ','4.Λ'));
const k4Stair=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&CYC.is('4.Σ')&&S.f.nFound&&!S.f.prom&&S.f.nFollow);
/* Ζ9γ2 (SCENARIO «Συνδυασμοί», Σ3): in the last search ΑΡΓΟΣ puts out the stair's light and the lantern dies at the first step
   (S.f.lanDry2) — the stair is dark until it burns again (S.f.stairLit: 'tin' | 'drum' | 'nikos'); Nikos, if he came along, is
   there by the stair with his storm lamp, put out «να μη μας τελειώσει το πετρέλαιο» */
const k4Dark=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&CYC.is('4.Σ')&&S.f.lanDry2&&!S.f.stairLit&&!S.f.k4up&&!S.f.lit);
const k4StairN=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&CYC.is('4.Σ')&&S.f.lanDry2&&!S.f.k4up&&!S.f.lit&&typeof nWith==='function'&&nWith());
const k5Hand=()=>!!(S&&S.f&&S.f.mHand&&!S.f.verdict&&S.scene==='tower');
/* Ζ8β (SCENARIO Κ4.Α «harsh»): Nikos sits at the far end of the quay, the storm lamp out at his feet; NK_FAR = where (on the coping) */
const nkHarsh=()=>!!(S&&S.f&&S.f.prom==='harsh');
const NK_FAR=[690,400];
const dawnDoor=()=>!!(typeof CYC!=='undefined'&&S&&S.f&&S.f.dawn&&CYC.is('4.Α','4.Τ','5.Κ'));
const HB={
 moon:[505,72],
 hill:x=>x<140?188+(x+10)*.007:x<300?189+(x-140)*.27:232+(x-300)*.45,
 far(){const lt=beamOn();
  const isl='M150 299Q176 291 204 292Q226 286 256 291L280 299Z';
  const isl2='M296 299Q322 292 352 291Q380 284 410 288Q446 286 470 294L486 299Z';
  const cape='M462 299Q500 296 530 280Q556 262 582 246Q612 228 650 226L708 221Q748 224 780 240Q800 248 830 252V299Z';
  return `${rim(isl,PAL.ink2,.22,1)}${rim(isl2,PAL.ink2,.24,1)}
  ${rim(cape,PAL.ink1,.36,1.4)}
  <path d="${cape}" fill="url(#aH)" mask="url(#aMDn)" opacity=".7"/>
  <path d="M560 262l-6 30M600 242l-4 44M624 236l2 24M740 232l6 40M772 246l-3 34M520 284l-8 14" stroke="${PAL.ink3}" stroke-width="1.2" opacity=".55"/>
  <path d="M584 246Q612 232 650 229" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".3"/>
  ${lt?`<circle cx="691" cy="166" r="96" fill="url(#gGlow)" opacity=".32"/>`:''}
  <path d="M646 236V222H666V214L672 210L678 214V236Z" fill="${PAL.ink2}"/><path d="M646 222H666" stroke="${PAL.moon}" stroke-width=".8" opacity=".35"/><rect x="652" y="226" width="3" height="4" fill="${PAL.ink0}"/>
  ${rim('M684 236V171H698V236Z',PAL.stone,.4,1,'opacity=".62"')}
  <path d="M692 172V236H698V171Z" fill="${PAL.ink1}" opacity=".55"/>
  <path d="M684 192h14v7h-14zM684 214h14v7h-14z" fill="${PAL.ink2}" opacity=".7"/><path d="M684 192h14v7h-14zM684 214h14v7h-14z" fill="${PAL.oxbloodDk}" opacity=".5"/>
  <path d="M680 171H702" stroke="${PAL.ink0}" stroke-width="2"/><path d="M680 168H702M682 168V171M700 168V171" stroke="${PAL.ink3}" stroke-width=".8"/>
  <rect x="682" y="158" width="18" height="11" fill="${lt?PAL.lampCore:PAL.ink3}"/>${lt?'':`<path d="M684 160L688 167" stroke="${PAL.moonDk}" stroke-width=".8" opacity=".5"/>`}
  <path d="M686 158V169M691 158V169M696 158V169" stroke="${PAL.ink1}" stroke-width=".8"/>
  ${rim('M679 158L691 147L703 158Z',PAL.ink1,.4,1)}<rect x="690.3" y="143" width="1.4" height="5" fill="${PAL.ink1}"/>
  ${redWin()?`<circle cx="688.5" cy="228.5" r="16" fill="url(#gRedWin)"/><rect x="684.6" y="225.4" width="7.8" height="5.8" fill="${PAL.argosHot}"/><rect x="686.4" y="227.2" width="4.2" height=".8" fill="${PAL.argosTxt}" opacity=".9"/><rect x="686.4" y="228.8" width="2.6" height=".7" fill="${PAL.argosTxt}" opacity=".8"/>`:''}`},
 mid(){const r=rng(77),H=this.hill;let s='',hs='';
  const hillD='M-12 299V188Q60 182 140 189Q220 204 300 232Q380 264 452 299Z';
  s+=rim(hillD,PAL.ink2,.26,1.2)+`<path d="${hillD}" fill="url(#aX)" mask="url(#aMDn)" opacity=".55"/>`;
  const house=(x,w,h,base,o,win)=>{const y=base-h;let m=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.ink3}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${PAL.lime}" opacity="${o}"/>`
   +`<path d="M${x+w} ${y}l4 2V${base}H${x+w}Z" fill="${PAL.ink1}" opacity=".85"/>`
   +`<path d="M${x-.5} ${y+.5}H${x+w}" stroke="${PAL.moon}" stroke-width="1" opacity=".5"/><path d="M${x+.5} ${y}V${base}" stroke="${PAL.moon}" stroke-width=".8" opacity=".22"/>`
   +`<rect x="${x}" y="${base-h*.45}" width="${w}" height="${h*.45}" fill="url(#aH)" opacity=".5"/>`;
   if(win)m+=`<circle cx="${win[0]+1.5}" cy="${win[1]+2}" r="7" fill="url(#aWarm)"/><rect x="${win[0]}" y="${win[1]}" width="3" height="4" fill="${PAL.lamp}"/>`;
   else{const wx=x+2+r()*(w-7);m+=`<rect x="${wx.toFixed(1)}" y="${(y+3+r()*3).toFixed(1)}" width="2.6" height="3.4" fill="${PAL.ink0}" opacity=".85"/>`;
    if(r()>.45)m+=`<rect x="${(x+w*.55).toFixed(1)}" y="${(base-7).toFixed(1)}" width="3.4" height="7" fill="${PAL.ink0}" opacity=".8"/>`}
   return m};
  // back row along the ridge (above the café roof and down the slope), then a lower row on the slope
  for(let x=-8;x<420;){const w=15+r()*13,h=11+r()*11,b=H(x+w/2)+5;hs+=house(+x.toFixed(1),+w.toFixed(1),+h.toFixed(1),+b.toFixed(1),(.1+r()*.1).toFixed(2));x+=w+3+r()*9}
  for(let x=176;x<410;){const w=14+r()*12,h=10+r()*9,b=Math.min(299,H(x+w/2)+22);hs+=house(+x.toFixed(1),+w.toFixed(1),+h.toFixed(1),+b.toFixed(1),(.08+r()*.08).toFixed(2));x+=w+6+r()*14}
  // two late windows: somebody is awake (their light runs down into the water: render.js `refl`)
  hs+=house(224,22,16,H(235)+7,.12,[231,H(235)-1])+house(392,20,13,Math.min(299,H(402)+5),.1,[399,H(402)-3]);
  // the chapel with its dome, two cypresses
  const cb=H(322)+4;
  hs+=`<rect x="308" y="${cb-15}" width="28" height="15" fill="${PAL.ink3}"/><rect x="308" y="${cb-15}" width="28" height="15" fill="${PAL.lime}" opacity=".2"/>`
   +rim(`M313 ${cb-15}A9 9 0 0 1 331 ${cb-15}Z`,PAL.stoneDk,.45,1,'opacity=".85"')+`<rect x="321.4" y="${cb-29}" width="1.2" height="6" fill="${PAL.ink3}"/><rect x="319.5" y="${cb-27}" width="5" height="1.1" fill="${PAL.ink3}"/>`
   +`<path d="M303 ${cb}V${cb-21}Q307 ${cb-26} 311 ${cb-21}V${cb}Z" fill="${PAL.ink3}"/><path d="M305.5 ${cb-15}A1.5 2 0 0 1 308.5 ${cb-15}V${cb-12}H305.5Z" fill="${PAL.ink0}"/><path d="M303 ${cb-20.5}Q307 ${cb-26} 311 ${cb-21}" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".45"/>`
   +`<rect x="317" y="${cb-8}" width="5" height="8" fill="${PAL.ink0}"/>`;
  for(const [cx,ch] of [[262,34],[372,28],[150,30]]){const b=H(cx)+10;hs+=rim(`M${cx} ${b}Q${cx-6} ${b-ch*.4} ${cx-1} ${b-ch}Q${cx+6} ${b-ch*.4} ${cx+1} ${b}Z`,PAL.ink1,.3,1)}
  return s+hs},
 rocks:'M194 390Q206 352 236 346Q252 326 290 334Q322 318 352 336Q370 350 382 390Z',
 boat(){return `<g transform="rotate(-14 292 338)">
  <path d="M290 330V260" stroke="${PAL.ink0}" stroke-width="5"/><path d="M290 330V260" stroke="${PAL.ink3}" stroke-width="3"/><path d="M288.6 330V261" stroke="${PAL.moon}" stroke-width=".7" opacity=".45"/>
  <path d="M290 264L340 326M290 264L236 326M290 272H312" stroke="${PAL.ink0}" stroke-width=".8" opacity=".85"/>
  <path d="M292 268Q314 284 324 306L312 304Q314 296 306 300L300 290Q298 300 292 302Z" fill="${PAL.stone}" opacity=".34"/><path d="M292 268Q314 284 324 306" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".4"/>
  <path d="M224 326H360L342 364H244Z" fill="url(#aHull)"/>
  <path d="M234 346H350L342 364H244Z" fill="${PAL.patinaDk}" opacity=".7"/><path d="M234 346H350L342 364H244Z" fill="url(#aX)" opacity=".75"/>
  <path d="M228 334H356M232 340H352" stroke="${PAL.ink2}" stroke-width=".8" opacity=".6"/>
  <rect x="222" y="322" width="140" height="5" fill="${PAL.sea2}"/><path d="M222 322.5H362" stroke="${PAL.moon}" stroke-width="1.1" opacity=".55"/>
  <text x="294" y="343" font-size="9.5" letter-spacing="1.5" font-weight="700" font-family="${FONT}" text-anchor="middle" fill="${PAL.ink2}" opacity=".8" textLength="56">ΓΑΛΗΝΗ</text>
  <path d="M318 350l7 -5 4 7 -6 6z" fill="${PAL.ink0}"/><path d="M318 350l7 -5" stroke="${PAL.stone}" stroke-width=".6" opacity=".5"/>
  <path d="M344 326l14 -6M352 326l8 -4" stroke="${PAL.ink2}" stroke-width="2"/></g>`},
 plaqueD:'M408 390V324Q408 304 432 300Q456 304 456 324V390Z',
 plaque(){const r=rng(1887);let names='';for(let i=0;i<6;i++){const y=346+i*6.4,w=18+r()*16;names+=`M${(432-w/2).toFixed(1)} ${y}h${w.toFixed(1)}`}
  return `<path d="${this.plaqueD}" fill="${PAL.moon}" opacity=".35" transform="translate(-1.4 -1.2)"/>
  <path d="${this.plaqueD}" fill="${PAL.stoneDk}"/><path d="${this.plaqueD}" fill="${PAL.stone}" filter="url(#aStone)" opacity=".42"/>
  <path d="M442 304Q456 308 456 324V390H442Z" fill="url(#aH)" opacity=".85"/>
  <path d="M432 312V330M425 317H439M422 326Q432 336 442 326" stroke="${PAL.ink2}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="${names}" stroke="${PAL.ink2}" stroke-width="1.4" opacity=".75"/>
  <path d="M400 390H464V399H400Z" fill="${PAL.ink3}"/><path d="M400 390.5H464" stroke="${PAL.moon}" stroke-width="1" opacity=".4"/><path d="M404 384H460V391H404Z" fill="${PAL.stoneDk}" opacity=".7"/>
  <rect x="404" y="374" width="56" height="25" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".5"/>`},
 cafeD:'M-6 386V198H40V192Q46 186 52 192V198H118V176H136V198H158L182 204V384Z',
 cafe(){return `
  ${rim('M-6 386V198H40V192Q46 186 52 192V198H118V176H136V198H158V386Z',PAL.ink3,.38,1.4)}
  <path d="M-6 386V198H40V192Q46 186 52 192V198H118V176H136V198H158V386Z" fill="url(#aLime)"/>
  <rect x="-6" y="198" width="164" height="188" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".24"/>
  <path d="M116 176H138V179H116Z" fill="${PAL.ink2}"/><path d="M158 198L182 204V384L158 386Z" fill="${PAL.ink1}"/><path d="M158 198L182 204" stroke="${PAL.moon}" stroke-width=".8" opacity=".3"/>
  <circle cx="46" cy="276" r="92" fill="url(#aWarm)" opacity=".75"/>
  <rect x="-6" y="346" width="164" height="40" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".45"/>
  <rect x="-6" y="340" width="188" height="46" fill="url(#aH)" opacity=".45"/>
  <rect x="34" y="210" width="118" height="26" fill="${PAL.ink1}" opacity=".6"/><rect x="36" y="212" width="114" height="22" fill="${PAL.paper}" opacity=".8"/><path d="M36 212.5H150" stroke="${PAL.moon}" stroke-width=".8" opacity=".4"/>
  <text x="93" y="228.5" font-size="14" letter-spacing="2" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}" textLength="96" lengthAdjust="spacingAndGlyphs">ΚΑΦΕΝΕΙΟ</text>
  <rect x="5" y="248" width="14" height="54" fill="${PAL.sea2}"/><rect x="73" y="248" width="14" height="54" fill="${PAL.sea2}"/><path d="M7 254h10M7 260h10M7 266h10M7 272h10M7 278h10M7 284h10M7 290h10M7 296h10M75 254h10M75 260h10M75 266h10M75 272h10M75 278h10M75 284h10M75 290h10M75 296h10" stroke="${PAL.sea1}" stroke-width="1.6"/>
  <rect x="20" y="252" width="52" height="46" fill="url(#aWin)"/>
  <path d="M30 298V286H40V298M28 286H42" stroke="${PAL.bronzeDeep}" stroke-width="2.4" fill="none" opacity=".75"/><path d="M58 252V262" stroke="${PAL.bronzeDeep}" stroke-width="1"/><path d="M54 262H62L60 266H56Z" fill="${PAL.bronzeDeep}"/>
  <path d="M46 252V298M20 275H72" stroke="${PAL.ink2}" stroke-width="3"/><rect x="20" y="252" width="52" height="46" fill="none" stroke="${PAL.ink1}" stroke-width="2.5"/>${dawnLit()?`<path d="M20 252H44L20 280Z" fill="${PAL.paperHi}" opacity=".3"/><path d="M48 252H72V262L52 298H48Z" fill="#d9bfb4" opacity=".22"/><path d="M22 296L70 254" stroke="${PAL.lampHi}" stroke-width="1.4" opacity=".5"/>`:''}
  <rect x="16" y="298" width="60" height="4" fill="${PAL.stoneDk}"/><path d="M16 298.5H76" stroke="${PAL.lampHi}" stroke-width=".8" opacity=".5"/>
  <path d="M163 258L172 260V284L163 284Z" fill="${PAL.lamp}" opacity=".85"/><path d="M163 271L172 272" stroke="${PAL.ink1}" stroke-width="1.2"/>
  <rect x="106" y="288" width="54" height="98" fill="${PAL.ink2}"/>${k1Door()?`
  <rect x="110" y="292" width="46" height="90" fill="url(#aWin)"/><rect x="110" y="292" width="46" height="90" fill="${PAL.bronzeDeep}" opacity=".28"/>
  <path d="M116 300H150V318H116Z" fill="${PAL.lampCore}" opacity=".35"/><path d="M114 346H152V352H114Z" fill="${PAL.bronzeDeep}" opacity=".55"/><path d="M120 352V382M146 352V382" stroke="${PAL.bronzeDeep}" stroke-width="2" opacity=".6"/>
  <path d="M110 292L124 298V376L110 382Z" fill="${PAL.sea2}"/><path d="M110 292L124 298V376L110 382Z" fill="url(#aH)" opacity=".55"/><path d="M124 298V376" stroke="${PAL.lampHi}" stroke-width=".9" opacity=".6"/>
  <path d="M124 382H156L196 404H120Z" fill="${PAL.lamp}" opacity=".22"/><path d="M128 382H154L176 394H126Z" fill="${PAL.lampHi}" opacity=".18"/>`:`<rect x="110" y="292" width="46" height="90" fill="${PAL.sea2}" opacity=".85"/>
  <path d="M121.5 292V382M133 292V382M144.5 292V382" stroke="${PAL.sea1}" stroke-width="1.4"/><path d="M110 292.6H156" stroke="${PAL.moon}" stroke-width=".8" opacity=".35"/>
  <rect x="110" y="292" width="46" height="90" fill="url(#aH)" opacity=".5"/>
  <circle cx="148" cy="338" r="2.2" fill="${PAL.gold}"/>`}<rect x="111" y="380.5" width="44" height="2.5" fill="${PAL.lamp}" opacity=".9"/>
  
  <g fill="${PAL.ink0}"><path d="M86 386V352H90V368H100V386H98V372H88V386Z"/><path d="M54 360H82V363H70V386H66V363H54Z"/></g>
  <path d="M54 360.4H82M86.5 352V368" stroke="${PAL.lamp}" stroke-width=".9" opacity=".45"/>
`},
 quay(){const r=rng(1931);let s=`<rect y="380" width="800" height="120" fill="${PAL.ink1}"/>`;
  const rows=[389,398,409,422,438,457,480,507];
  for(let i=0;i<rows.length-1;i++){const y=rows[i],h=rows[i+1]-y,sw=h*3.4;let x=-r()*sw;
   while(x<800){const w=sw*(.7+r()*.8),tone=[PAL.ink3,PAL.slate,PAL.ink2,PAL.ink2][(r()*4)|0];
    s+=`<rect x="${x.toFixed(1)}" y="${(y+.7).toFixed(1)}" width="${(w-1.3).toFixed(1)}" height="${(h-1.4).toFixed(1)}" rx="1" fill="${tone}" opacity="${(.55+r()*.35).toFixed(2)}"/>`;
    if(r()>.6)s+=`<path d="M${(x+w*.2).toFixed(1)} ${(y+h*.3).toFixed(1)}l${(w*.3).toFixed(1)} ${(h*.25).toFixed(1)}" stroke="${PAL.ink0}" stroke-width=".8" opacity=".6"/>`;
    x+=w}}
  // the coping: long edge stones along the water, moonlit on top
  let x=-12;while(x<800){const w=46+r()*30;s+=`<rect x="${x.toFixed(1)}" y="380" width="${(w-1.6).toFixed(1)}" height="8.4" fill="${PAL.stoneDk}" opacity="${(.5+r()*.18).toFixed(2)}"/>`;x+=w}
  s+=`<path d="M0 380.6H800" stroke="${PAL.moon}" stroke-width="1.2" opacity=".42"/><rect y="380" width="800" height="12" fill="url(#aSaltUp)" filter="url(#aSalt)"/>`
   +`<rect y="380" width="800" height="120" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".22"/>`
   +`<rect y="388" width="800" height="112" fill="url(#aH)" opacity=".35"/><rect y="440" width="800" height="60" fill="url(#aX)" opacity=".4"/>`
   +`<rect y="380" width="800" height="120" fill="url(#aQuay)"/>`
   +`<ellipse cx="60" cy="402" rx="130" ry="30" fill="url(#aWarm)" opacity=".7"/><ellipse cx="133" cy="392" rx="40" ry="8" fill="url(#aWarm)" opacity=".8"/>`;
  for(const ix of [180,458,720])s+=`<ellipse cx="${ix}" cy="385" rx="5" ry="2.2" fill="none" stroke="${PAL.ink0}" stroke-width="1.6"/><path d="M${ix-4} 384Q${ix} 382 ${ix+4} 384" stroke="${PAL.moonDk}" stroke-width=".6" fill="none" opacity=".5"/>`;
  return s},
 /* Ζ8β (SCENARIO Κ4.Α, §10.9): the dawn's harbour. Not late: the «Άγιος Νικόλαος» tied up along the quay on the right, three
    fishermen unloading (ink silhouettes, a crate of fish on the coping); late: the «Γαλήνη» has company — the «Άγιος Νικόλαος» keel-up on
    the same Ξέρες. The coastguard's boat: far on the horizon before 05:40 (searching, late), tied up after (grey hull, a blue band). */
 dawnBoats(){if(!dawnLit())return '';const f=S.f,late=!!f.late,cg=S.t>=340;let s='';
  if(!late){
   s+=`<g opacity=".97"><path d="M690 334V270" stroke="${PAL.ink1}" stroke-width="3"/><path d="M690 276L730 334M690 284H712" stroke="${PAL.ink1}" stroke-width=".8"/>`
    +`<path d="M548 342L742 334Q758 333 762 326L756 350Q748 376 716 381H576Q556 374 548 342Z" fill="${PAL.lime}" opacity=".82"/>`
    +`<path d="M552 352L756 346L752 358L556 362Z" fill="${PAL.sea2}"/><path d="M558 366L748 360Q740 377 716 381H576Q562 377 558 366Z" fill="${PAL.ink2}"/>`
    +`<path d="M548 342L742 334Q758 333 762 326" stroke="${PAL.paperHi}" stroke-width="1.2" fill="none" opacity=".7"/>`
    +`<path d="M588 340V312H636V338Z" fill="${PAL.lime}" opacity=".9"/><path d="M584 312H640" stroke="${PAL.ink2}" stroke-width="3"/><rect x="594" y="318" width="10" height="8" fill="${PAL.ink2}"/><rect x="612" y="318" width="10" height="8" fill="${PAL.ink2}"/>`
    +`<text x="700" y="356.5" font-size="7" font-weight="700" font-family="${FONT}" fill="${PAL.paper}" opacity=".85" textLength="48" lengthAdjust="spacingAndGlyphs">ΑΓ. ΝΙΚΟΛΑΟΣ</text>`
    +[[568,370],[612,374],[660,374],[706,372]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="6" fill="${PAL.ink3}"/>`).join('')
    // three fishermen on deck — one, the youngest, stopped, facing the lighthouse
    +[[652,338,1],[674,337,1],[718,335,0]].map(([x,y,bent])=>`<path d="M${x-4} ${y}V${y-14}Q${x} ${y-19} ${x+4} ${y-14}V${y}Z" fill="${PAL.ink1}"/><circle cx="${x+(bent?2:0)}" cy="${y-19-(bent?-2:0)}" r="3.4" fill="${PAL.ink1}"/>`).join('')
    +`<path d="M646 330h14v6h-14z" fill="${PAL.bronzeDk}"/><path d="M720 318L728 300" stroke="${PAL.ink1}" stroke-width="1.4" opacity=".6"/></g>`}
  else s+=`<g><path d="M336 384Q340 356 380 350Q420 346 446 362Q452 372 448 384Z" fill="${PAL.ink2}"/><path d="M340 372Q380 352 444 362" stroke="${PAL.stone}" stroke-width="1" fill="none" opacity=".5"/>`
    +`<path d="M352 358L360 344M384 350L388 338" stroke="${PAL.ink1}" stroke-width="2"/><path d="M338 384H452" stroke="${PAL.salt}" stroke-width="1.4" opacity=".5"/></g>`;
  if(cg)s+=`<g><path d="M402 382L404 360H566L574 352L570 372Q562 384 540 385H414Z" fill="${PAL.stone}" opacity=".9"/><path d="M406 366H570" stroke="${PAL.sea3}" stroke-width="3.4"/><path d="M500 360L520 372" stroke="${PAL.sea3}" stroke-width="5" opacity=".8"/>`
    +`<path d="M420 360V340H486L498 360Z" fill="${PAL.lime}"/><path d="M428 344H484L490 352H428Z" fill="${PAL.ink2}"/><path d="M456 340V320M450 326H462" stroke="${PAL.ink2}" stroke-width="1.6"/>`
    +`<text x="510" y="380" font-size="6" font-weight="700" font-family="${FONT}" fill="${PAL.ink2}" textLength="44" lengthAdjust="spacingAndGlyphs">ΛΙΜΕΝΙΚΟ</text></g>`+HB.dawnDeck();
  else s+=`<g><path d="M258 298L262 293H288L292 290L290 298Z" fill="${PAL.stoneDk}"/><path d="M266 293V287H276L279 293Z" fill="${PAL.stone}" opacity=".7"/></g>`;
  return s},
 /* Ζ9δ2 (Π1, αρχή Η): the doctor's boat — st 1: by the quay's end, Ελένη at the helm, the lamp on its pole at the bow and its gold
    broken in the water; st 2: out on the water, small, only the lamp and the figure left to read (js/story.js P1BOAT) */
 eleBoat(st){const near=st===1,t=near?'translate(520,377)':'translate(536,322) scale(.5)';
  return `<g transform="${t}"><ellipse cx="-36" cy="7" rx="3.4" ry="9" fill="${PAL.lamp}" opacity=".22"/><ellipse cx="-36" cy="4" rx="1.2" ry="4" fill="${PAL.lampHi}" opacity=".35"/>`
   +`<circle cx="-36" cy="-38" r="22" fill="url(#gGlow)" opacity=".75"/><path d="M-36 -12V-34" stroke="${PAL.ink1}" stroke-width="1.6"/>`
   +`<rect x="-39" y="-41" width="6" height="7" rx="1" fill="${PAL.lampHi}" stroke="${PAL.ink2}" stroke-width="1"/><path d="M-36 -36q-1.4 -2 0 -4q1.4 2 0 4z" fill="${PAL.lampCore}"/>`
   /* Ζ9ε1 (Π1, the first glance — js/story.js P1GLANCE): the swell turns the boat and the bow lamp falls on her — a soft wedge of its
      gold across the water to her, a warm glow behind her head and shoulders (the only warm thing on the quay), drawn under her */
   +(near&&typeof P1GLANCE!=='undefined'&&P1GLANCE?`<path d="M-32 -41L13 -50L14 -23Z" fill="${PAL.lamp}" opacity=".13"/><circle cx="15" cy="-35" r="19" fill="url(#gGlow)" opacity=".9"/>`:'')
   /* her: an oilskin coat to the knee, the collar up, the hair in a low bun — at the helm, facing the quay */
   +`<path d="M9 -12L11 -31Q16 -35 21 -31L23 -12Z" fill="${PAL.ink0}"/><path d="M11 -31Q16 -35 21 -31" stroke="${PAL.lampHi}" stroke-width=".8" fill="none" opacity=".45"/>`
   +`<circle cx="16" cy="-38" r="3.8" fill="${PAL.ink0}"/><circle cx="12.6" cy="-36.6" r="2.2" fill="${PAL.ink0}"/><path d="M13.4 -40.4Q16 -42.4 19 -40.6" stroke="${PAL.stone}" stroke-width=".7" fill="none" opacity=".45"/>`
   +`<path d="M21 -27L27 -20" stroke="${PAL.ink0}" stroke-width="2.2" stroke-linecap="round"/>`
   /* Ζ9ε1: the lamp's rim on her — brow, cheek, the collar and the coat's edge on the lamp's side */
   +(near&&typeof P1GLANCE!=='undefined'&&P1GLANCE?`<path d="M12.4 -39.6Q13 -42.3 16.4 -42.1" stroke="${PAL.lampHi}" stroke-width="1.1" fill="none" opacity=".9"/><path d="M12.2 -37.8Q12.6 -35.4 14.6 -34.6" stroke="${PAL.lamp}" stroke-width=".9" fill="none" opacity=".8"/>`
     +`<path d="M11.2 -30.6L9.3 -12.5" stroke="${PAL.lamp}" stroke-width=".9" opacity=".55"/><path d="M11 -31Q13 -33 15 -33.4" stroke="${PAL.lampHi}" stroke-width=".9" fill="none" opacity=".7"/>`:'')
   +`<path d="M22 -12V-22H31L34 -12Z" fill="${PAL.ink2}"/><path d="M23 -22L26 -29H31V-22" stroke="${PAL.moonDk}" stroke-width=".9" fill="none" opacity=".6"/>`
   +`<path d="M-42 -12H40Q47 -12 45 -6L39 0H-36Q-42 -4 -42 -12Z" fill="${PAL.ink1}"/><path d="M-41 -10.6H43" stroke="${PAL.lime}" stroke-width="1.6" opacity=".5"/>`
   +`<path d="M-42 -12H40Q47 -12 45 -6" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".45"/><text x="-26" y="-3" font-size="5.4" font-weight="700" font-family="${FONT}" fill="${PAL.paper}" opacity=".5">ΙΑΤΡΕΙΟ</text>`
   +(near?`<path d="M-48 1Q-20 -2 0 2Q24 -1 50 2" stroke="${PAL.salt}" stroke-width="1" fill="none" opacity=".35"/>`:'')+`</g>`},
 /* Ζ10 (Κριτής Ζ9δ2, μη-φραγμός 2): the boat is not a picture — it leaves. Drawn every frame with an offset from the time since its
    stage began (P1T0, js/story.js): by the quay it rocks on the swell and eases off the stone (≈ 22 units in 40″, a little smaller);
    out on the water it keeps going towards Syros (≈ 70 units in 50″, smaller still, the lamp last). [dx, dy, scale, anchor x, anchor y].
    Under reduced motion: the same slow drift, no rocking. Slow on purpose: a departure, not a chase (§0 Δ). */
 eleDrift(t){const st=typeof P1BOAT!=='undefined'?P1BOAT:0;if(!st)return null;
  const s=Math.max(0,(performance.now()-(typeof P1T0!=='undefined'?P1T0:0))/1000),rm=typeof RM!=='undefined'&&RM.matches;
  const ease=k=>1-Math.exp(-k);
  if(st===1){const u=ease(s/30),bob=rm?0:Math.sin(s*1.25)*1.1;return [24*u,-5*u+bob,1-.1*u,520,377]}
  const u=Math.min(1,s/50),bob=rm?0:Math.sin(s*1.1)*.5;return [70*u,-9*u+bob,1-.45*u,536,322]},
 /* Ζ10: Ελένη's figure on the deck alone, feet at (543,360) in deck units; hi/lo = the dawn's rim (room Β′ has its own, eleStand) */
 eleFig(hi=PAL.lampHi,lo=PAL.lamp){
  return `<path d="M532 360L534 340Q538 334 543 334Q548 334 551 340L553 360Z" fill="${PAL.patinaDk}"/>`
   +`<path d="M532 360L534 340Q538 334 543 334L542.4 360Z" fill="${PAL.ink1}" opacity=".5"/><path d="M542.6 336.4L543.4 360M535.6 349H550.8" stroke="${PAL.ink1}" stroke-width=".9" opacity=".8"/>`
   +`<path d="M532 360L534 340Q538 334 543 334" stroke="${PAL.ink1}" stroke-width="1" fill="none" opacity=".5"/>`
   +`<path d="M543 334Q548.4 334.2 551.2 340.4L553.2 360" stroke="${hi}" stroke-width="1.3" fill="none" opacity=".85"/><path d="M532.6 359.6H553.4" stroke="${lo}" stroke-width=".7" opacity=".45"/>`
   +`<circle cx="543" cy="329.4" r="3.8" fill="${PAL.ink2}"/><circle cx="539.4" cy="330.6" r="2.2" fill="${PAL.ink2}"/>`
   +`<path d="M541 326.6Q544 325 546.6 327.4" stroke="${PAL.stone}" stroke-width=".8" fill="none" opacity=".6"/><path d="M543.2 325.6Q546.6 326 546.9 330.4" stroke="${hi}" stroke-width="1" fill="none" opacity=".8"/><path d="M537.6 329.2Q538.6 328 540.4 328.6" stroke="${lo}" stroke-width=".7" fill="none" opacity=".55"/>`
   +`<path d="M551 342L555 350" stroke="${PAL.patinaDk}" stroke-width="2.4" stroke-linecap="round"/><path d="M551.8 341.4L555.6 349" stroke="${hi}" stroke-width=".6" opacity=".7"/>`
   +`<path d="M536.4 336.6L554.6 350.4" stroke="${PAL.bronzeDeep}" stroke-width="1.1"/><path d="M536.4 336.2L554.6 350" stroke="${lo}" stroke-width=".4" opacity=".5"/>`
   +`<path d="M551 350H561L560 358H552Z" fill="${PAL.bronzeDk}"/><path d="M551 350H561L560 358H552Z" stroke="${hi}" stroke-width=".7" fill="none" opacity=".75"/>`
   +`<path d="M553 350Q556 346 559 350" stroke="${PAL.bronzeDeep}" stroke-width="1" fill="none"/><path d="M553.2 349.6Q556 346.6 558.8 349.6" stroke="${hi}" stroke-width=".5" fill="none" opacity=".6"/><path d="M551.4 352.6H560.6" stroke="${PAL.bronzeDeep}" stroke-width=".7"/><circle cx="556" cy="353.2" r=".9" fill="${PAL.gold}"/>`},
 /* Ζ9δ2 (Κ4.Α–Κ4.Τ): on the coastguard's aft deck, Ελένη with her bag, and the coastguard with the cutter — until they have gone down
    to room Β′ with Aris (S.f.cellGo after «free»/«confess»); with «leave» nobody asks, and they wait on the deck */
 dawnDeck(){const f=S.f;if(f.cellGo&&(f.mk==='free'||f.mk==='confess'))return '';
  /* Ζ10 (Κριτής Ζ9δ2, μη-φραγμός 3): she reads as a woman, not a green shape — the oilskin in two tones (the shadow side ink), the
     dawn on her back, shoulder and the crown of her head (a rim of light), the coat's opening and belt, the bun, her arm apart from the
     coat, and the leather bag outlined in the light, its strap across her body and its brass clasp */
  return `<g transform="translate(-30,0)">${HB.eleFig()}`
   +`<path d="M562 360V340Q566 336 570 340V360Z" fill="${PAL.ink2}"/><circle cx="566" cy="332" r="3.6" fill="${PAL.ink2}"/><path d="M561 330.4H571M562.6 330.4Q566 326 569.4 330.4" stroke="${PAL.ink1}" stroke-width="1.6" fill="none"/>`
   +`<path d="M570 344L578 330M576 330l4 -3M578 333l3 1" stroke="${PAL.ink1}" stroke-width="1.6" stroke-linecap="round"/></g>`},
 net:`<path d="M650 398Q656 378 678 377Q702 375 714 398Z" fill="${PAL.ink2}"/><path d="M650 398Q656 378 678 377Q702 375 714 398Z" fill="url(#aX)"/><path d="M650 398Q656 378 678 377Q702 375 714 398Z" fill="url(#aH)" opacity=".8"/><path d="M656 384Q678 374 704 382" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".35"/><g fill="${PAL.bronzeDk}" opacity=".8"><ellipse cx="664" cy="391" rx="3" ry="2"/><ellipse cx="684" cy="386" rx="3" ry="2"/><ellipse cx="702" cy="393" rx="3" ry="2"/></g>`,
 crateBody:`<rect x="578" y="394" width="64" height="44" fill="${PAL.bronzeDeep}"/><rect x="578" y="394" width="64" height="44" fill="${PAL.ink3}" opacity=".45"/>`
  +`<path d="M578 409h64M578 424h64" stroke="${PAL.ink0}" stroke-width="2.2"/><path d="M598 394v44M622 394v44" stroke="${PAL.ink1}" stroke-width="2"/>`
  +`<rect x="612" y="394" width="30" height="44" fill="url(#aH)" opacity=".8"/><rect x="578" y="428" width="64" height="10" fill="url(#aX)"/>`
  +`<path d="M577.5 438V394.5H642" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".4"/><path d="M578 409.8h64M578 424.8h64" stroke="${PAL.stone}" stroke-width=".6" opacity=".25"/>`
  +`<text x="589" y="420" font-size="6.5" font-family="${FONT}" letter-spacing="1" fill="${PAL.paper}" opacity=".22">ΑΛΚΥΟΝΗ</text>`
  +`<rect x="578" y="428" width="64" height="10" fill="url(#aSaltDn)" filter="url(#aSalt)"/>`
  +`<path d="M584 392q20 -14 50 -2" stroke="${PAL.bronzeDk}" stroke-width="3" fill="none" opacity=".8"/><path d="M584 391q20 -14 50 -2" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".4"/>`
};

/* ---------- Γ2β: the cape, the same kit as the harbour ----------
   Layers: sky+water | <!--far--> horizon islands and the harbour's few lights far down the coast (±6) |
   <!--mid--> the next headland of the island and two sea stacks (±3) | live sea | <!--sea--> the plateau, the dry-stone wall,
   the lighthouse (it stands on the walked ground, so it never moves: door/lamp hotspots and the beam stay put), the store
   where ΑΡΓΟΣ lives (its only red: one vent LED, drawn live as sc.eye), the cable between them. */
const CP={
 moon:[172,82],
 hw:y=>34+(y-112)*20/310,                       // half-width of the tower at height y (112: gallery, 422: ground)
 band(y1,y2){const a=this.hw(y1),b=this.hw(y2);return `M${460-a} ${y1}H${460+a}L${(460+b).toFixed(1)} ${y2}H${(460-b).toFixed(1)}Z`},
 far(){const r=rng(44);let s='';
  const isl='M-14 300Q14 293 52 292Q96 285 140 289Q196 287 236 295L262 300Z';
  s+=rim(isl,PAL.ink2,.2,1)+`<path d="${isl}" fill="url(#aH)" opacity=".45"/>`;
  // the harbour village, far down the coast: a handful of late windows (their light runs into the water: refl)
  for(const [x,y] of [[34,292],[58,290.5],[71,291.5],[118,289.5]])s+=`<circle cx="${x+.8}" cy="${y+.8}" r="5" fill="url(#aWarm)"/><rect x="${x}" y="${y}" width="1.6" height="1.6" fill="${PAL.lamp}"/>`;
  for(let i=0;i<9;i++){const x=24+r()*110,y=290+r()*4;s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(2+r()*3).toFixed(1)}" height="1.2" fill="${PAL.lime}" opacity="${(.08+r()*.08).toFixed(2)}"/>`}
  for(const d of ['M498 300Q518 294 540 294Q556 291 574 296L588 300Z','M676 300Q690 296 704 296.5L716 300Z'])s+=rim(d,PAL.ink2,.2,.8);
  return s+`<rect x="-12" y="296" width="824" height="5" fill="${PAL.moon}" opacity=".035"/>`},
 mid(){const r=rng(301);
  const head='M560 300Q588 294 606 280Q626 262 650 256Q676 250 700 238Q730 226 770 232Q808 236 838 248V300Z';
  const st1='M262 300L266 272Q268 258 278 254Q288 256 290 268L296 300Z',st2='M302 300L305 285Q309 278 314 284L318 300Z';
  let s=rim(head,PAL.ink1,.34,1.4)+`<path d="${head}" fill="url(#aH)" mask="url(#aMDn)" opacity=".75"/><path d="${head}" fill="url(#aX)" opacity=".25"/>`;
  // vertical cliff striations, lit only at their top-left
  for(let i=0;i<16;i++){const x=600+r()*226,y=258+r()*22;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(-2+r()*4).toFixed(1)} ${(14+r()*26).toFixed(1)}" stroke="${r()>.7?PAL.ink3:PAL.ink0}" stroke-width="${(.8+r()*.8).toFixed(1)}" opacity=".7"/>`}
  s+=`<path d="M612 276Q630 262 652 258Q680 250 702 240" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".35"/>`;
  s+=rim(st1,PAL.ink1,.32,1.1)+`<path d="${st1}" fill="url(#aH)" opacity=".6"/>`+rim(st2,PAL.ink1,.28,.9);
  return s},
 ground:'M-12 500V378Q60 368 140 369Q230 362 320 357Q400 351 470 350Q560 348 640 354Q720 360 812 353V500Z',
 plateau(){const r=rng(5150),G=this.ground;
  let s=`<path d="${G}" fill="${PAL.ink2}"/><path d="${G}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".2"/>`;
  // the lip of the plateau against the sea: moonlit, broken by outcrops
  s+=`<path d="M-12 378Q60 368 140 369Q230 362 320 357Q400 351 470 350Q560 348 640 354Q720 360 812 353" stroke="${PAL.moon}" stroke-width="1.1" fill="none" opacity=".34"/>`;
  for(const [x,y,w,h] of [[112,370,36,9],[350,355,28,7],[548,350,40,9],[752,356,34,8]]){const d=`M${x} ${y+2}Q${x+w*.2} ${y-h} ${x+w*.5} ${y-h*.8}Q${x+w*.8} ${y-h*.4} ${x+w} ${y+2}Z`;s+=rim(d,PAL.ink1,.36,1)+`<path d="${d}" fill="url(#aH)" opacity=".6"/>`}
  // the path: compacted earth and gravel, from the harbour (left) to the lighthouse door, a branch to the store
  const P='M-12 456Q80 446 170 444Q280 440 370 432Q420 427 438 424H484Q540 426 600 424Q640 423 660 422L700 422Q676 432 640 436Q560 444 470 446Q360 452 250 466Q140 480 -12 490Z';
  s+=`<path d="${P}" fill="${PAL.stone}" opacity=".07"/><path d="${P}" fill="${PAL.salt}" filter="url(#aSalt)" opacity=".05"/>`;
  for(let i=0;i<70;i++){const x=r()*780,y=424+r()*70;s+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(1+r()*2.4).toFixed(1)}" ry="${(.6+r()*1).toFixed(1)}" fill="${r()>.5?PAL.ink3:PAL.ink0}" opacity="${(.4+r()*.4).toFixed(2)}"/>`}
  // dry-stone wall (ξερολιθιά) along the back of the plateau, left of the tower: one dark body, stones packed on it
  const top=x=>(x<140?372-(x+12)*.026:369-(x-140)*.06)+3,x0=40,x1=384;let wd=`M${x0} ${top(x0)}`;
  for(let x=x0;x<=x1;x+=12)wd+=`L${x} ${top(x).toFixed(1)}`;wd+=`L${x1} ${(top(x1)+17).toFixed(1)}L${x0} ${(top(x0)+17).toFixed(1)}Z`;
  let w=rim(wd,PAL.ink1,.3,1);
  for(let k=0;k<3;k++){let x=x0-r()*8;while(x<x1-4){const st=Math.min(x1-x,6+r()*10),y=top(x+st/2)+1+k*5.3+(r()-.5)*1.2,c=[PAL.ink3,PAL.ink2,PAL.ink2,PAL.ink3,PAL.slate][(r()*5)|0];
    w+=`<rect x="${Math.max(x0,x).toFixed(1)}" y="${y.toFixed(1)}" width="${(st-.9-(x<x0?x0-x:0)).toFixed(1)}" height="${(3.6+r()*1.8).toFixed(1)}" rx="2.2" fill="${c}"/>`;
    if(k===0&&r()>.3)w+=`<path d="M${(Math.max(x0,x)+.8).toFixed(1)} ${(y+.5).toFixed(1)}h${(st-3).toFixed(1)}" stroke="${PAL.moon}" stroke-width=".7" opacity="${(.22+r()*.2).toFixed(2)}"/>`;
    x+=st}}
  s+=w+`<path d="${wd}" fill="url(#aH)" mask="url(#aMDn)" opacity=".8"/>`;
  // φρύγανα: low thorny scrub, black domes, moonlit on their top-left
  for(let i=0;i<16;i++){const x=r()*800,y=382+r()*52,k=.55+r()*.7;if((x>380&&x<540)||(x>580&&x<740)||(x>220&&x<350&&y>420))continue;
   const X=v=>(x+v*k).toFixed(1),Y=v=>(y+v*k).toFixed(1);
   s+=`<path d="M${X(-10)} ${Y(0)}Q${X(-9)} ${Y(-8)} ${X(-2)} ${Y(-9)}Q${X(7)} ${Y(-9)} ${X(10)} ${Y(0)}Z" fill="${PAL.ink0}"/><path d="M${X(-9.4)} ${Y(-2)}Q${X(-8)} ${Y(-8)} ${X(-2)} ${Y(-8.6)}" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".4"/><path d="M${X(-6)} ${Y(-7)}l-2 -4M${X(0)} ${Y(-9)}l1 -4M${X(5)} ${Y(-7)}l3 -3" stroke="${PAL.ink0}" stroke-width=".8"/>`}
  s+=`<path d="${G}" fill="url(#aX)" mask="url(#aMDn)" opacity=".55"/><path d="${G}" fill="url(#aH)" mask="url(#aMDn)" opacity=".4"/><rect y="430" width="800" height="70" fill="url(#aQuay)"/>`;
  // long moon shadows, thrown towards us and to the right (the moon hangs over the sea, upper left)
  s+=`<path d="M408 425H512L652 500H548Z" fill="${PAL.ink0}" opacity=".42"/><path d="M604 421H716L748 441H640Z" fill="${PAL.ink0}" opacity=".38"/>`;
  // the cable from the store to the tower: the machine's nerve runs along the ground
  s+=`<path d="M604 412Q570 420 540 417Q522 415 512 410" stroke="${PAL.ink0}" stroke-width="3.4" fill="none"/><path d="M604 411Q570 419 540 416Q522 414 512 409" stroke="${PAL.slateVein}" stroke-width=".7" fill="none" opacity=".4"/>`
   +[580,550,526].map(x=>`<rect x="${x-1.5}" y="${x===580?414:x===550?415.5:412}" width="3" height="4" fill="${PAL.slate}"/>`).join('');
  return s},
 doorD:'M434 422V360Q460 330 486 360V422Z',
 tower(){const lt=beamOn(),r=rng(1931),B='M406 422L426 112H494L514 422Z';
  let s=lt?`<circle cx="460" cy="78" r="170" fill="url(#gGlow)" opacity=".32"/>`:'';
  // the body: lime-washed stone, moonlit on the left, hatched into shadow on the right
  s+=`<path d="${B}" fill="${PAL.moon}" opacity=".4" transform="translate(-1.4 0)"/><path d="${B}" fill="${PAL.ink3}"/><path d="${B}" fill="url(#aTw)"/>`
   +`<path d="${B}" fill="${PAL.stone}" filter="url(#aStone)" opacity=".28"/>`;
  let c='';for(let y=126;y<420;y+=13){const a=this.hw(y);c+=`M${(460-a).toFixed(1)} ${y}H${(460+a).toFixed(1)}`}
  s+=`<path d="${c}" stroke="${PAL.ink2}" stroke-width=".6" opacity=".32"/>`;
  // matte oxblood bands: ink first, then a thin wash of oxblood — dark ink-red, never paint-box red (§5.1 rule 3)
  for(const [y1,y2] of [[182,212],[290,330]]){const d=this.band(y1,y2);
   s+=`<path d="${d}" fill="${PAL.ink2}" opacity=".84"/><path d="${d}" fill="${PAL.oxbloodDk}" opacity=".36"/><path d="${d}" fill="url(#aX)" opacity=".18"/>`
    +`<path d="M${460-this.hw(y1)} ${y1+.5}H${460+this.hw(y1)}" stroke="${PAL.ink0}" stroke-width=".8" opacity=".5"/>`}
  // flaking lime: a few seeded scars
  for(let i=0;i<14;i++){const y=130+r()*280,a=this.hw(y),x=460-a+4+r()*a*1.2;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(3+r()*6).toFixed(1)} ${(r()*2-1).toFixed(1)}" stroke="${PAL.ink2}" stroke-width="${(1+r()*1.4).toFixed(1)}" opacity=".45"/>`}
  const sh=`M${460+34*.3} 112L494 112L514 422L${460+54*.3} 422Z`;
  s+=`<path d="${sh}" fill="${PAL.ink1}" opacity=".5"/><path d="${sh}" fill="url(#aH)" opacity=".8"/><path d="M${460+54*.3} 422L${460+34*.3} 112" stroke="${PAL.ink1}" stroke-width="6" opacity=".25"/>`
   +`<path d="M426.4 112L406.4 422" stroke="${PAL.moon}" stroke-width="1.3" opacity=".42"/>`
   +`<rect x="400" y="388" width="120" height="34" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".5"/>`;
  // slit windows
  for(const [x,y,h] of [[453,150,15],[458,244,17]])s+=`<rect x="${x}" y="${y}" width="6" height="${h}" fill="${PAL.ink0}"/><path d="M${x+.5} ${y}V${y+h}" stroke="${PAL.moon}" stroke-width=".7" opacity=".4"/><path d="M${x-1} ${y+h+.5}H${x+7}" stroke="${PAL.stone}" stroke-width="1.2" opacity=".35"/>`;
  // Ζ4 (Κ1.Τ): the keeper's office window, low beside the door — dark, or ΑΡΓΟΣ's red screen turned to the glass
  s+=`<rect x="490" y="372" width="11" height="14" fill="${PAL.ink0}"/><path d="M489 386.5H502" stroke="${PAL.stone}" stroke-width="1.2" opacity=".35"/>`
   +(redWin()?`<circle cx="495.5" cy="379" r="26" fill="url(#gRedWin)"/><rect x="491.2" y="374" width="8.6" height="10" fill="${PAL.argosHot}"/><path d="M492.4 377H498.6M492.4 379.6H496.8M492.4 382H497.6" stroke="${PAL.argosDeep}" stroke-width=".8"/>`:'');
  // the gallery: slab on corbels, an iron railing
  s+=`<rect x="404" y="100" width="112" height="11" fill="${PAL.ink2}"/><path d="M404 100.6H516" stroke="${PAL.moon}" stroke-width="1" opacity=".45"/>`
   +Array.from({length:9},(_,i)=>`<path d="M${413+i*12} 111h5l-2.5 7z" fill="${PAL.ink1}"/>`).join('')
   +`<path d="M405 86H515M405 93H515" stroke="${PAL.ink1}" stroke-width="1.8"/><path d="M405 85.4H515" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".45"/>`
   +`<path d="${Array.from({length:12},(_,i)=>`M${406+i*9.8} 86V100`).join('')}" stroke="${PAL.ink1}" stroke-width="1.2"/>`;
  // the lantern: helical glazing, the lens behind (gold when it lives), copper dome gone to patina
  s+=`<rect x="426" y="92" width="68" height="8" fill="${PAL.ink2}"/>`
   +`<rect x="428" y="56" width="64" height="36" fill="${lt?PAL.lampCore:PAL.sea1}"/>`;
  if(lt)s+=`<ellipse cx="460" cy="74" rx="15" ry="16" fill="${PAL.lampHi}"/><path d="M447 74h26M450 66h20M450 82h20M454 59h12M454 89h12" stroke="${PAL.bronze}" stroke-width="1" opacity=".55"/><ellipse cx="460" cy="74" rx="5" ry="6" fill="#fff"/>`;
  else s+=`<path d="M450 58V90M470 58V90" stroke="${PAL.bronzeDeep}" stroke-width="2"/><ellipse cx="460" cy="74" rx="13" ry="14" fill="${PAL.ink1}" opacity=".7"/><path d="M450 70h20M451 78h18" stroke="${PAL.bronzeDk}" stroke-width=".8" opacity=".35"/><path d="M432 88L444 58M438 90L452 58" stroke="${PAL.moon}" stroke-width="1.2" opacity=".18"/>`;
  s+=`<path d="M428 56L452 92M444 56L468 92M460 56L484 92M476 56L492 80M428 80L436 92M492 56L468 92M476 56L452 92M460 56L436 92M444 56L428 80M492 80L484 92" stroke="${PAL.ink1}" stroke-width="1.1" opacity=".9"/>`
   +`<rect x="428" y="56" width="64" height="36" fill="none" stroke="${PAL.ink1}" stroke-width="2"/>`
   +rim('M422 58Q426 34 460 26Q494 34 498 58Z',PAL.patinaDk,.4,1.2,'opacity=".72"')
   +`<path d="M422 58Q426 34 460 26Q494 34 498 58Z" fill="url(#aH)" opacity=".55"/><path d="M460 26V58M444 31Q440 44 438 58M476 31Q480 44 482 58" stroke="${PAL.ink1}" stroke-width="1"/>`
   +`<rect x="420" y="56" width="80" height="3" fill="${PAL.ink1}"/><circle cx="460" cy="23" r="4.2" fill="${PAL.ink2}"/><path d="M458.5 21.4A2 2 0 0 1 461 19.6" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".5"/><path d="M460 19V6" stroke="${PAL.ink2}" stroke-width="1.2"/>`;
  if(lt)s+=`<path d="M405 85.4H515M404 100.6H516" stroke="${PAL.lampHi}" stroke-width="1" opacity=".55"/>`;
  // the door: a stone arch, an iron door green with salt, the keypad that wants four digits
  s+=rim(this.doorD,PAL.stoneDk,.35,1.2)+`<path d="${this.doorD}" fill="${PAL.stone}" filter="url(#aStone)" opacity=".35"/>`
   +`<path d="M440 422V362Q460 340 480 362V422Z" fill="${PAL.patinaDk}"/><path d="M440 422V362Q460 340 480 362V422Z" fill="${PAL.ink1}" opacity=".5"/><path d="M440 422V362Q460 340 480 362V422Z" fill="url(#aX)" opacity=".55"/>`
   +`<path d="M446.6 356V422M453.3 351V422M460 349V422M466.6 351V422M473.3 356V422" stroke="${PAL.ink0}" stroke-width=".8" opacity=".6"/><path d="M440.8 421V362.4Q448 352 458 349" stroke="${PAL.moon}" stroke-width=".9" fill="none" opacity=".45"/>`
   +`<path d="M440 372H480M440 408H480" stroke="${PAL.ink1}" stroke-width="2.4"/>`+[444,452,468,476].map(x=>`<circle cx="${x}" cy="372" r=".9" fill="${PAL.stone}" opacity=".45"/><circle cx="${x}" cy="408" r=".9" fill="${PAL.stone}" opacity=".45"/>`).join('')
   +`<circle cx="472" cy="392" r="2.4" fill="${PAL.bronzeDk}"/><path d="M470.6 391A1.6 1.6 0 0 1 473 390.4" stroke="${PAL.gold}" stroke-width=".7" fill="none" opacity=".7"/>`
   +`<path d="M436 422H484V427H436ZM432 427H488V432H432Z" fill="${PAL.ink3}"/><path d="M436 422.5H484M432 427.5H488" stroke="${PAL.moon}" stroke-width=".8" opacity=".35"/>`
   +`<rect x="488" y="366" width="14" height="20" rx="1.5" fill="${PAL.ink1}"/><path d="M488.6 385V366.6H501" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".5"/>`
   +[0,1,2,3].map(j=>[0,1,2].map(i=>`<rect x="${490.6+i*3.4}" y="${375+j*2.6}" width="2" height="1.6" fill="${PAL.slateVein}" opacity="${(j===0&&i===0)||(j===2&&i===1)||(j===1&&i===0)?.9:.45}"/>`).join('')).join('')
   +`<circle cx="495" cy="370.4" r="1.5" fill="${S.f.unlocked?PAL.sea3:PAL.lamp}" opacity=".9"/>`;
  return s},
 shedD:'M604 420V343H598V334H676V317H708V334H722V343H716V420Z',
 shed(){const r=rng(808);
  let s=`<path d="M616 334V262M610 276H622M612 290H620" stroke="${PAL.ink1}" stroke-width="1.6"/><path d="M615.3 334V262" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".4"/>`;
  s+=rim('M604 420V343H716V420Z',PAL.ink3,.34,1.3)+`<rect x="604" y="343" width="112" height="77" fill="${PAL.lime}" opacity=".12"/><rect x="604" y="343" width="112" height="77" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".26"/>`;
  for(let i=0;i<9;i++){const x=606+r()*100,y=348+r()*60;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${(4+r()*9).toFixed(1)}v${(2+r()*3).toFixed(1)}h${(-3-r()*6).toFixed(1)}z" fill="${PAL.ink2}" opacity=".5"/>`}
  s+=`<rect x="684" y="343" width="32" height="77" fill="url(#aH)" opacity=".85"/><rect x="604" y="392" width="112" height="28" fill="url(#aX)" opacity=".5"/><rect x="604" y="400" width="112" height="20" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".5"/>`
   +`<rect x="598" y="334" width="124" height="9" fill="${PAL.ink2}"/><path d="M598 334.6H722" stroke="${PAL.moon}" stroke-width="1" opacity=".45"/><rect x="604" y="343" width="112" height="4" fill="${PAL.ink0}" opacity=".6"/>`;
  // the machine on the roof: a grey box with a fan (ΑΡΓΟΣ is a cheap grey box — that is what makes him frightening)
  s+=`<rect x="676" y="317" width="32" height="17" fill="${PAL.slate}"/><path d="M676 317.6H708" stroke="${PAL.moon}" stroke-width=".8" opacity=".4"/><circle cx="692" cy="325.5" r="6" fill="${PAL.slateDk}"/><path d="M686 325.5H698M692 319.5V331.5M687.8 321.3L696.2 329.7M696.2 321.3L687.8 329.7" stroke="${PAL.slateVein}" stroke-width=".6" opacity=".6"/>`
   +`<path d="M690 314Q686 306 692 298Q698 290 692 282M698 314Q702 304 698 296" stroke="${PAL.moonDk}" stroke-width="2.4" fill="none" opacity=".07"/>`;
  // steel door, rust running from the hinges, a padlock — Ε1: once opened, the door stands ajar on the red dark of the racks
  if(S.f.storeOpen)s+=`<rect x="640" y="364" width="32" height="56" fill="${PAL.ink0}"/><rect x="640" y="364" width="32" height="56" fill="${PAL.argosDeep}" opacity=".85"/>`
   +[0,1,2,3,4].map(i=>`<rect x="${652+(i%2)*6}" y="${372+i*9}" width="1.6" height="1.2" fill="${PAL.argos}" opacity="${i%3?.55:.9}"/>`).join('')
   +`<path d="M640 364L630 360V424L640 420Z" fill="${PAL.slate}"/><path d="M630.5 360.5V423" stroke="${PAL.moonDk}" stroke-width=".8" opacity=".45"/>`
   +`<path d="M664.5 397V390.5A2.5 2.5 0 0 1 669.5 390.5V392" stroke="${PAL.bronzeDk}" stroke-width="1.2" fill="none" transform="translate(0 -6)"/><rect x="663.5" y="396" width="7" height="6" rx="1" fill="${PAL.bronzeDk}"/>`;
  else s+=`<rect x="640" y="364" width="32" height="56" fill="${PAL.slate}"/><rect x="640" y="364" width="32" height="56" fill="url(#aH)" opacity=".55"/><path d="M640.5 420V364.5H672" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".45"/>`
   +`<path d="M642 370v20M642 398v18M647 372v12" stroke="${PAL.rust}" stroke-width="1.6" opacity=".55"/><path d="M640 372h4M640 406h4" stroke="${PAL.ink0}" stroke-width="2.4"/>`
   +`<rect x="663" y="384" width="8" height="3" fill="${PAL.ink1}"/><path d="M664.5 392V388.5A2.5 2.5 0 0 1 669.5 388.5V392" stroke="${PAL.bronzeDk}" stroke-width="1.2" fill="none"/><rect x="663.5" y="391" width="7" height="6" rx="1" fill="${PAL.bronzeDk}"/><path d="M664 391.5h5" stroke="${PAL.gold}" stroke-width=".6" opacity=".6"/>`;
  // the louvred vent that breathes warm air (its LED is the live sc.eye), a barred slit
  s+=`<rect x="612" y="356" width="22" height="22" fill="${PAL.ink1}"/>`+[0,1,2,3,4].map(i=>`<path d="M613 ${359.5+i*4}h20" stroke="${PAL.ink0}" stroke-width="2"/><path d="M613 ${358.4+i*4}h20" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".45"/>`).join('')
   +`<rect x="624.5" y="381" width="7" height="5" rx="1" fill="${PAL.slateDk}"/>`
   +`<rect x="690" y="356" width="18" height="10" fill="${PAL.argosDeep}"/><path d="M694.5 356v10M699 356v10M703.5 356v10" stroke="${PAL.ink1}" stroke-width="1.4"/>`;
  return s},
 rockM:`<path d="M234 468Q234 444 258 432Q284 414 312 422Q340 432 342 468Z" fill="${PAL.moon}" opacity=".3" transform="translate(-1.3 -1.3)"/><path d="M234 468Q234 444 258 432Q284 414 312 422Q340 432 342 468Z" fill="${PAL.ink1}"/>`
  +`<path d="M234 468Q234 444 258 432Q284 414 312 422Q340 432 342 468Z" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".35"/>`
  +`<path d="M258 432Q284 414 312 422Q326 427 332 440Q312 428 290 428Q270 430 258 442Z" fill="${PAL.slateVein}" opacity=".28"/>`
  +`<path d="M296 424Q330 432 342 468H300Q306 446 296 424Z" fill="url(#aH)" opacity=".9"/><path d="M234 468Q240 452 252 446L300 468Z" fill="url(#aX)" opacity=".5"/>`
  +`<path d="M248 468Q254 452 270 446M300 468Q306 450 324 446M276 432l10 8" stroke="${PAL.ink0}" stroke-width="2" fill="none"/><path d="M260 434Q284 418 310 424" stroke="${PAL.moon}" stroke-width=".9" fill="none" opacity=".4"/>`
  +`<rect x="234" y="452" width="108" height="16" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".55"/>`
  +`<path d="M228 470Q286 462 344 470" stroke="${PAL.ink0}" stroke-width="4" fill="none"/><path d="M332 466l4 -16 2 16M318 467l-4 -12 7 12M240 467l3 -13 3 13" stroke="${PAL.ink3}" stroke-width="1.6" fill="none"/><path d="M334 452l2 -2M243 455l1.5 -1.5" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".5"/>`,
 railM:`<path d="M552 470Q600 484 648 470Q696 484 744 470Q772 478 802 472" stroke="${PAL.ink0}" stroke-width="3.4" fill="none"/><path d="M552 469Q600 483 648 469Q696 483 744 469Q772 477 802 471" stroke="${PAL.rust}" stroke-width="1.4" fill="none" opacity=".7"/>`
  +`<path d="M552 486Q600 496 648 486Q696 496 744 486Q772 492 802 488" stroke="${PAL.ink0}" stroke-width="2.8" fill="none"/><path d="M552 485.4Q600 495.4 648 485.4Q696 495.4 744 485.4" stroke="${PAL.moonDk}" stroke-width=".6" fill="none" opacity=".35"/>`
  +[552,648,744].map(x=>`<rect x="${x-5}" y="462" width="10" height="42" fill="${PAL.ink1}"/><rect x="${x-5}" y="462" width="10" height="42" fill="url(#aH)" opacity=".7"/><rect x="${x-6}" y="458" width="12" height="6" rx="2" fill="${PAL.ink2}"/><path d="M${x-5.5} 459H${x+5}M${x-4.4} 464V502" stroke="${PAL.moon}" stroke-width=".9" opacity=".42"/><path d="M${x+1} 466V500" stroke="${PAL.rust}" stroke-width="1.6" opacity=".5"/><rect x="${x-5}" y="490" width="10" height="14" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".7"/>`).join('')
};

/* ---------- Γ3α: inside the lighthouse, the same kit as the harbour and the cape ----------
   One room at the foot of the tower: a curved lime-washed stone wall (plaster flaking, seeded), a deep arched window whose
   moonlight falls across the floorboards (the shaft, its pool and its dust are drawn live by render.js: sc.shaft), the keeper's
   desk with the open logbook (and the bottle pushed under it), the switchboard, the ΑΡΓΟΣ console — a cheap grey box whose
   only saturated light is its own red (screen + LED; sc.eye/sc.red breathe live) — and the cast-iron spiral stair rising into
   the dark. Lit (lit()): warm light falls down the stairwell from the lamp room; the beam sweeps through the window every 8 s
   (sc.shaft.sweep) and touches the drum, the desk and the stair (sc.touch). Everything here is front layer (no parallax). */
const IN={
 u:x=>((x-400)/400)**2,
 cy(y,x){return y+(y-250)*.07*this.u(x)},          // a stone course at height y on the curved wall (eye level ≈ 250)
 base(x){return this.cy(402,x)},                    // where the wall meets the floor
 line(y,x0=-10,x1=810,st=40){let d=`M${x0} ${this.cy(y,x0).toFixed(1)}`;for(let x=x0+st;x<=x1;x+=st)d+=`L${x} ${this.cy(y,Math.min(x,x1)).toFixed(1)}`;return d},
 wallD(){return `M-10 -10H810V${this.base(810).toFixed(1)}`+Array.from({length:21},(_,i)=>{const x=810-i*41;return `L${x} ${this.base(x).toFixed(1)}`}).join('')+'Z'},
 floorD(){return `M-10 500V${this.base(-10).toFixed(1)}`+Array.from({length:21},(_,i)=>{const x=-10+i*41;return `L${x} ${this.base(x).toFixed(1)}`}).join('')+'V500Z'},
 /* the window: outer edge of the splayed embrasure, the glazed opening, the sill */
 winO:'M546 247V176Q546 125 590 122Q634 125 634 176V247Z',
 winA:'M566 236V178Q566 151 590 148Q614 151 614 178V236Z',
 wall(){const r=rng(1931),lt=beamOn();let s='',bl='',fl='',fe='';
  s+=`<path d="${this.wallD()}" fill="${PAL.ink2}"/>`;
  // dressed stone under the lime: courses that follow the curve of the tower, seeded joints and tones
  for(let Y=30,row=0;Y<402;row++){const h=19+r()*6,Y2=Math.min(402,Y+h);let x=-10-r()*40;
   while(x<810){const w=34+r()*40,x2=x+w-1.6,c=[PAL.ink3,PAL.slate,PAL.ink3,PAL.ink2,PAL.stoneDk][(r()*5)|0];
    bl+=`<path d="M${x.toFixed(1)} ${this.cy(Y+.8,x).toFixed(1)}L${x2.toFixed(1)} ${this.cy(Y+.8,x2).toFixed(1)}L${x2.toFixed(1)} ${this.cy(Y2-.8,x2).toFixed(1)}L${x.toFixed(1)} ${this.cy(Y2-.8,x).toFixed(1)}Z" fill="${c}" opacity="${(c===PAL.stoneDk?.22+r()*.12:.5+r()*.4).toFixed(2)}"/>`;x+=w}
   Y=Y2}
  s+=bl+`<path d="${this.wallD()}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".3"/>`;
  // plaster flaking off: seeded scars (more of them low down, where the salt damp climbs, and around the window)
  const spots=[[130,380],[340,372],[470,388],[700,360],[60,300],[240,170],[520,300],[640,270],[680,180],[110,120],[380,96],[520,150],[30,210],[300,300],[470,236],[760,300],[200,398],[600,392]];
  for(const [cx,cy0] of spots){const n=9+((r()*5)|0),R=5+r()*13,pts=[];
   for(let i=0;i<n;i++){const a=i/n*6.283+r()*.4,rr=R*(i%3===1?.62+r()*.2:.85+r()*.35);pts.push([cx+Math.cos(a)*rr*1.6,cy0+Math.sin(a)*rr*.75])}
   const d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';fl+=`<path d="${d}" fill="#000"/>`;
   fe+=`<path d="${d}" fill="none" stroke="${PAL.lime}" stroke-width=".9" opacity=".2" transform="translate(-.8 -.8)"/><path d="${d}" fill="none" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".55" transform="translate(.8 1)"/>`}
  s+=`<mask id="inPl" maskUnits="userSpaceOnUse" x="-10" y="-10" width="820" height="520"><rect x="-10" y="-10" width="820" height="520" fill="#fff"/>${fl}</mask>`
   +`<g mask="url(#inPl)"><path d="${this.wallD()}" fill="${PAL.lime}" opacity=".13"/><path d="${this.wallD()}" fill="${PAL.stone}" filter="url(#aStone)" opacity=".2"/>`
   +Array.from({length:12},(_,i)=>{const y=40+i*31;return `<path d="${this.line(y)}" stroke="${PAL.ink0}" stroke-width=".7" fill="none" opacity=".16"/>`}).join('')+`</g>`+fe;
  // cracks
  for(const [x,y,l] of [[96,236,70],[352,330,50],[672,120,90],[486,60,60],[230,390,30]]){let d=`M${x} ${y}`,px=x,py=y;for(let k=0;k<6;k++){px+=(r()-.5)*10;py+=l/6;d+=`L${px.toFixed(1)} ${py.toFixed(1)}`}
   s+=`<path d="${d}" stroke="${PAL.ink0}" stroke-width="1.1" fill="none" opacity=".7"/><path d="${d}" stroke="${PAL.lime}" stroke-width=".6" fill="none" opacity=".12" transform="translate(-1 0)"/>`}
  // salt damp climbing from the floor
  s+=`<rect x="-10" y="352" width="820" height="62" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".3"/>`;
  // the curve of the tower: dark at both ends, ink hatching into the shadows, the top lost in the dark
  s+=`<linearGradient id="inCurve" x1="0" x2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".9"/><stop offset=".3" stop-color="${PAL.ink0}" stop-opacity=".42"/><stop offset=".62" stop-color="${PAL.ink0}" stop-opacity=".22"/><stop offset=".82" stop-color="${PAL.ink0}" stop-opacity=".55"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".92"/></linearGradient>`
   +`<linearGradient id="inTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".95"/><stop offset=".45" stop-color="${PAL.ink0}" stop-opacity=".25"/><stop offset=".8" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".35"/></linearGradient>`
   +`<path d="${this.wallD()}" fill="url(#inCurve)"/><path d="${this.wallD()}" fill="url(#inTop)"/>`
   +`<rect x="-10" y="-10" width="250" height="430" fill="url(#aH)" opacity=".5"/><rect x="-10" y="-10" width="130" height="430" fill="url(#aX)" opacity=".55"/>`
   +`<rect x="660" y="-10" width="160" height="430" fill="url(#aX)" opacity=".4"/><rect x="-10" y="-10" width="820" height="110" fill="url(#aX)" opacity=".5"/>`;
  // moonlight bouncing off the floor pool up onto the wall under the window
  s+=`<radialGradient id="inBounce"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".16"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient><ellipse cx="520" cy="330" rx="130" ry="90" fill="url(#inBounce)"/>`;
  // the skirting shadow where wall meets floor
  s+=`<path d="M-10 ${this.base(-10).toFixed(1)}`+Array.from({length:21},(_,i)=>{const x=-10+i*41;return `L${x} ${this.base(x).toFixed(1)}`}).join('')+`" stroke="${PAL.ink0}" stroke-width="5" fill="none" opacity=".85"/>`;
  return s},
 ceiling(){const lt=beamOn();let s=`<path d="M-10 -10H810V${this.cy(34,810).toFixed(1)}`+Array.from({length:21},(_,i)=>{const x=810-i*41;return `L${x} ${this.cy(34,x).toFixed(1)}`}).join('')+`Z" fill="${PAL.ink1}"/>`;
  // joists of the floor above, converging towards the middle; the stairwell opening on the right is a hole into the dark
  for(let i=0;i<11;i++){const x=-30+i*72,xb=400+(x-400)*.86;s+=`<path d="M${x} -10L${x+16} -10L${(xb+12).toFixed(1)} ${this.cy(30,xb).toFixed(1)}L${xb.toFixed(1)} ${this.cy(30,xb).toFixed(1)}Z" fill="${PAL.ink2}"/><path d="M${x} -10L${xb.toFixed(1)} ${this.cy(30,xb).toFixed(1)}" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".12"/>`}
  s+=`<path d="${this.line(32)}" stroke="${PAL.ink0}" stroke-width="5" fill="none"/>`
   +`<path d="M648 -10H812V${this.cy(36,812).toFixed(1)}L648 ${this.cy(36,648).toFixed(1)}Z" fill="${PAL.ink0}"/>`;
  if(lt)s+=`<radialGradient id="inWell" cx=".5" cy="0" r="1"><stop offset="0" stop-color="${PAL.lampCore}" stop-opacity=".9"/><stop offset=".35" stop-color="${PAL.lamp}" stop-opacity=".35"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient>`
   +`<path d="M650 -10H812V${this.cy(36,812).toFixed(1)}L650 ${this.cy(36,650).toFixed(1)}Z" fill="url(#inWell)"/>`;
  return s},
 window(){const lt=beamOn(),O=this.winO,A=this.winA;
  let s=`<path d="${O}" fill="${PAL.ink2}"/><path d="${O}" fill="${PAL.lime}" opacity=".1"/><path d="${O}" fill="${PAL.stone}" filter="url(#aStone)" opacity=".18"/>`
   // the reveals: left catches the moon, right and top fall into hatching
   +`<path d="M546 247V176Q546 125 590 122L590 148Q566 151 566 178V236Z" fill="${PAL.moonDk}" opacity=".16"/>`
   +`<path d="M634 247V176Q634 125 590 122L590 148Q614 151 614 178V236Z" fill="url(#aH)" opacity=".9"/><path d="M634 247V176Q634 125 590 122L590 148Q614 151 614 178V236Z" fill="${PAL.ink0}" opacity=".35"/>`
   +`<path d="M546 247V176Q546 125 590 122Q634 125 634 176V247" stroke="${PAL.ink0}" stroke-width="2.2" fill="none"/>`
   +`<path d="M547 246V176Q547 126 590 123" stroke="${PAL.lime}" stroke-width=".8" fill="none" opacity=".2"/>`;
  // the glass: night outside, a little moon in it, iron glazing bars, one cracked pane
  s+=`<linearGradient id="inGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink1}"/><stop offset=".6" stop-color="${PAL.sea1}"/><stop offset="1" stop-color="${PAL.sea2}"/></linearGradient>`
   +`<path d="${A}" fill="url(#inGl)"/><circle cx="606" cy="160" r="22" fill="url(#inBounce)"/><circle cx="604" cy="162" r="2.2" fill="${PAL.moonDisc}" opacity=".8"/>`
   +`<path d="M566 222Q590 216 614 224V236H566Z" fill="${PAL.ink0}" opacity=".7"/>`
   +`<circle cx="575" cy="170" r=".7" fill="${PAL.moon}" opacity=".7"/><circle cx="584" cy="190" r=".6" fill="${PAL.moon}" opacity=".5"/><circle cx="571" cy="200" r=".5" fill="${PAL.moon}" opacity=".5"/>`
   +`<path d="M572 232L608 156" stroke="${PAL.moon}" stroke-width="5" opacity=".06"/><path d="M596 207L606 196L603 188M606 196L612 199" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".45"/>`
   +`<path d="M590 149V236M566 180H614M566 208H614" stroke="${PAL.ink0}" stroke-width="2"/><path d="${A}" fill="none" stroke="${PAL.ink0}" stroke-width="3"/>`
   +`<path d="M589 150V236M567 179H613M567 207H613" stroke="${PAL.moonDk}" stroke-width=".5" opacity=".35"/>`;
  // the sill: the brightest stone in the room (the moon lies on it)
  s+=`<path d="M544 248H636L614 236H566Z" fill="${PAL.stone}" opacity=".55"/><path d="M544 248H636L614 236H566Z" fill="${PAL.stone}" filter="url(#aStone)" opacity=".4"/><path d="M566 236.6H614" stroke="${PAL.moon}" stroke-width="1" opacity=".7"/><path d="M544 248H636V251H544Z" fill="${PAL.ink0}" opacity=".8"/>`;
  if(lt)s+=`<path d="${A}" fill="${PAL.lamp}" opacity=".06"/>`;
  return s},
 lamp(){ // the keeper's paraffin lamp hanging over the desk: unlit, its chimney only catches a glint
  return `<path d="M156 30V232" stroke="${PAL.ink0}" stroke-width="1.6"/><path d="M155.4 40V232" stroke="${PAL.moonDk}" stroke-width=".4" stroke-dasharray="2 2" opacity=".3"/>`
   +`<path d="M146 232H166L162 238H150Z" fill="${PAL.bronzeDeep}"/><path d="M151 238Q148 246 150 256H162Q164 246 161 238Z" fill="${PAL.ink2}"/><path d="M151 238Q148 246 150 256H162Q164 246 161 238Z" fill="${PAL.sea2}" opacity=".25"/>`
   +`<path d="M152 241Q150 247 152 253" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".45"/>`
   +`<path d="M144 256H168L172 266Q156 272 140 266Z" fill="${PAL.bronzeDk}"/><path d="M144 256H168L172 266Q156 272 140 266Z" fill="url(#aH)" opacity=".7"/><path d="M146 257H166" stroke="${PAL.gold}" stroke-width=".7" opacity=".35"/>`},
 notice(){ // a lighthouse rule sheet pinned to the plaster, gone grey
  return `<g transform="rotate(-3 88 250)"><rect x="66" y="224" width="44" height="54" fill="${PAL.paper}" opacity=".16"/><rect x="66" y="224" width="44" height="54" fill="url(#aH)" opacity=".5"/>`
   +`<path d="M71 234h34M71 241h30M71 247h33M71 253h24M71 259h32M71 265h20" stroke="${PAL.paperInk}" stroke-width="1.2" opacity=".55"/><circle cx="88" cy="227" r="1.4" fill="${PAL.bronzeDk}"/></g>`},
 door(){ // the way out: an iron door left ajar, a sliver of the cape's moonlight
  return `<path d="M-10 412V286Q12 262 40 268V414Z" fill="${PAL.ink0}"/><path d="M-10 286Q12 262 40 268" stroke="${PAL.lime}" stroke-width="1" fill="none" opacity=".18"/>`
   +`<path d="M-10 410V290Q6 276 22 274V412Z" fill="${PAL.patinaDk}" opacity=".4"/><path d="M-10 410V290Q6 276 22 274V412Z" fill="url(#aX)"/>`
   +`<path d="M24 276V412" stroke="${PAL.moon}" stroke-width="2" opacity=".35"/><path d="M26 278V412" stroke="${PAL.sea3}" stroke-width="1" opacity=".25"/>`},
 desk(){const r=rng(2240);let s='';
  // under the desk: the deepest shadow in the room (and something glass in it)
  s+=`<path d="M58 342H262V410H58Z" fill="${PAL.ink0}" opacity=".85"/><path d="M58 342H262V410H58Z" fill="url(#aX)"/>`;
  // the bottle and the empty painkiller box, pushed back where nobody looks
  s+=`<path d="M216 404V384Q216 378 219 376V368H223V376Q226 378 226 384V404Z" fill="${PAL.patinaDk}" opacity=".85"/><path d="M216 404V384Q216 378 219 376V368H223V376Q226 378 226 384V404Z" fill="${PAL.ink0}" opacity=".35"/>`
   +`<path d="M224.4 383V401" stroke="${PAL.moon}" stroke-width="1" opacity=".55"/><circle cx="224.6" cy="386" r="1.1" fill="${PAL.moon}" opacity=".8"/>`
   +`<path d="M232 404L236 396H252L248 404Z" fill="${PAL.paper}" opacity=".28"/><path d="M236 396H252" stroke="${PAL.moon}" stroke-width=".6" opacity=".35"/>`;
  // legs, apron, drawer
  for(const x of [60,250])s+=`<rect x="${x}" y="338" width="10" height="72" fill="${PAL.bronzeDeep}"/><rect x="${x}" y="338" width="10" height="72" fill="${PAL.ink1}" opacity=".5"/><path d="M${x+9.4} 340V409" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".22"/>`;
  s+=`<rect x="56" y="336" width="210" height="14" fill="${PAL.bronzeDeep}"/><rect x="56" y="336" width="210" height="14" fill="${PAL.ink1}" opacity=".45"/>`
   +`<rect x="118" y="339" width="78" height="9" fill="none" stroke="${PAL.ink0}" stroke-width="1.2"/><circle cx="157" cy="343.5" r="1.6" fill="${PAL.bronzeDk}"/>`;
  // the top: worn planks, grain, edge catching a little moon from the right
  s+=`<path d="M48 336L58 326H266L274 336Z" fill="${PAL.bronzeDeep}"/><path d="M48 336L58 326H266L274 336Z" fill="${PAL.bronzeDk}" opacity=".25"/>`;
  for(let i=0;i<9;i++){const y=327.5+r()*7.5,x=60+r()*150;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(16+r()*20).toFixed(1)} ${(r()-.5).toFixed(1)} ${(40+r()*40).toFixed(1)} 0" stroke="${PAL.ink0}" stroke-width=".6" fill="none" opacity=".4"/>`}
  s+=`<path d="M48 336H274V338.6H48Z" fill="${PAL.ink0}" opacity=".7"/><path d="M58 326.4H266L273.6 335.6" stroke="${PAL.stone}" stroke-width=".8" fill="none" opacity=".3"/>`;
  // an enamel mug, a pen, a stub of pencil
  s+=`<path d="M228 316h10v11h-10z" fill="${PAL.stoneDk}"/><path d="M238 319q4 0 4 3.5t-4 3.5" stroke="${PAL.stoneDk}" stroke-width="1.4" fill="none"/><ellipse cx="233" cy="316" rx="5" ry="1.4" fill="${PAL.ink0}"/><path d="M237.4 317v9" stroke="${PAL.moon}" stroke-width=".7" opacity=".4"/>`;
  // the logbook: open, two pages swelling up from the spine, ruled, the oxblood margin, a hand that slopes towards the end
  s+=`<path d="M104 331L112 318Q130 314 151 319L151 333Q130 329 104 331Z" fill="${PAL.paper}" opacity=".62"/>`
   +`<path d="M151 319Q172 314 192 318L200 331Q174 329 151 333Z" fill="${PAL.paper}" opacity=".7"/>`
   +`<path d="M104 331Q130 329 151 333Q174 329 200 331L201 333Q174 331 151 335Q130 331 103 333Z" fill="${PAL.paperRule}" opacity=".35"/>`
   +`<path d="M114 321.5Q131 318 149 322M113 324.5Q131 321 149 325M111 327.5Q130 324.5 149 328M155 322Q173 318 190 321.5M156 325Q174 321.5 192 324.5M157 328Q175 324.5 194 327.5" stroke="${PAL.paperInk}" stroke-width=".7" fill="none" opacity=".5"/>`
   +`<path d="M118 318.6L114 331" stroke="${PAL.oxblood}" stroke-width=".8" opacity=".6"/><path d="M151 319V333" stroke="${PAL.ink0}" stroke-width="1" opacity=".55"/>`
   +`<path d="M160 327.6l5 1.5 6 -1 5 2 6 -.5" stroke="${PAL.paperInk}" stroke-width=".8" fill="none" opacity=".55"/>`
   +`<path d="M178 333L210 326" stroke="${PAL.ink0}" stroke-width="2.2" stroke-linecap="round"/><path d="M178 333L184 331.7" stroke="${PAL.gold}" stroke-width="1.2" opacity=".5"/>`
   +`<path d="M192 318L200 331" stroke="${PAL.moon}" stroke-width=".7" opacity=".35"/>`;
  return s},
 /* the ARGOS console: an ugly grey box screwed to a 130-year-old wall. Its screen says what the flags say. */
 scr(){const a=S.f.argos,lt=lit();
  return a==='kill'?(S.f.stCall||S.f.vitals?{m:'red',t:'ΠΥΡΗΝΑΣ: ΕΝΕΡΓΟΣ'}:{m:'dead',t:'ΑΝΕΝΕΡΓΟ'}):   /* Ζ5: killed — and lit again after Κ2.Τ, fed from elsewhere */a==='advisor'?{m:'adv',t:'ΣΥΜΒΟΥΛΟΣ'}:a==='restore'?{m:'red',t:'ΕΠΑΝΑΦΟΡΑ'}:lt?{m:'red',t:'ΧΕΙΡΟΚΙΝΗΤΟ'}:typeof argosHidden==='function'&&argosHidden()?{m:'red',t:'ΑΝΑΜΟΝΗ'}:{m:'red',t:'ΚΛΕΙΔΩΜΕΝΟ'}},   // Ζ4: cycle 1, hiding: «standby»
 argos(){const st=this.scr(),dead=st.m==='dead',col=st.m==='adv'?PAL.argosAdv:PAL.argosTxt;
  let s=`<path d="M300 262Q302 300 300 338" stroke="${PAL.ink0}" stroke-width="3.4" fill="none"/><path d="M292 186V36" stroke="${PAL.ink0}" stroke-width="2.6"/><path d="M291.2 186V40" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".3"/>`
   +`<path d="M334 224H360" stroke="${PAL.ink0}" stroke-width="3"/><path d="M334 223.2H360" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".35"/>`;
  if(!dead)s+=`<radialGradient id="inScr"><stop offset="0" stop-color="${st.m==='adv'?PAL.argosAdv:PAL.argosGlow}" stop-opacity=".22"/><stop offset="1" stop-color="${st.m==='adv'?PAL.argosAdv:PAL.argosGlow}" stop-opacity="0"/></radialGradient><ellipse cx="292" cy="222" rx="74" ry="60" fill="url(#inScr)"/>`;
  s+=`<rect x="250" y="190" width="84" height="72" rx="2" fill="${PAL.slate}"/><rect x="250" y="190" width="84" height="72" rx="2" fill="${PAL.stoneDk}" opacity=".38"/>`
   +`<path d="M250.6 261V190.6H333" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".35"/><path d="M251 262H334V190" stroke="${PAL.ink0}" stroke-width="1.2" fill="none" opacity=".7"/>`
   +[[254,194],[330,194],[254,258],[330,258]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.1" fill="${PAL.slateVein}" opacity=".6"/>`).join('')
   +`<path d="M327 250h4M327 253h4M327 256h4" stroke="${PAL.ink0}" stroke-width="1.2"/>`
   +`<rect x="256" y="197" width="72" height="50" rx="1.5" fill="${PAL.slateDk}"/>`;
  if(dead)s+=`<rect x="259" y="200" width="66" height="44" fill="${PAL.ink0}"/>`   // black glass: only a burnt-in ghost of its last words
   +`<text x="292" y="217" font-size="10" font-family="DejaVu Sans Mono, monospace" font-weight="700" text-anchor="middle" fill="${PAL.slateVein}" opacity=".16" letter-spacing="1">ΑΡΓΟΣ</text>`
   +`<text x="292" y="232" font-size="6.6" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${PAL.slateVein}" opacity=".22" textLength="42" lengthAdjust="spacingAndGlyphs">${st.t}</text>`
   +`<path d="M262 242L300 200H312L270 244Z" fill="${PAL.moon}" opacity=".06"/>`;
  else s+=`<rect x="259" y="200" width="66" height="44" fill="${st.m==='adv'?PAL.ink2:PAL.argosDeep}"/>`
   +`<text x="292" y="217" font-size="10" font-family="DejaVu Sans Mono, monospace" font-weight="700" text-anchor="middle" fill="${col}" letter-spacing="1">ΑΡΓΟΣ</text>`
   +`<text x="292" y="232" font-size="6.6" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${col}" opacity=".85" textLength="${Math.min(60,st.t.length*5.2).toFixed(0)}" lengthAdjust="spacingAndGlyphs">${st.t}</text>`
   +`<path d="M262 238H${st.m==='adv'?300:280}" stroke="${col}" stroke-width="1" opacity=".5"/><rect x="${st.m==='adv'?302:282}" y="236" width="3" height="4" fill="${col}" opacity=".8"/>`
   +Array.from({length:11},(_,i)=>`M259 ${201+i*4}H325`).reduce((d,p)=>d+p,`<path d="`)+`" stroke="${PAL.ink0}" stroke-width=".8" opacity=".35"/>`;
  // the LED socket (the light itself is live: sc.eye), a paper tape, a maker's badge
  s+=`<circle cx="292" cy="252" r="3.6" fill="${PAL.ink0}"/><circle cx="292" cy="252" r="2.2" fill="${dead?PAL.ink2:PAL.argosDeep}"/>`
   +`<g transform="rotate(-4 293 189)"><rect x="268" y="185" width="50" height="7" fill="${PAL.paper}" opacity=".5"/><text x="293" y="190.4" font-size="4.6" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.oxblood}" opacity=".75" textLength="44" lengthAdjust="spacingAndGlyphs">ΜΗΝ ΤΟ ΚΛΕΙΝΕΤΕ — Μ.Α.</text></g>`
   +`<text x="256" y="258" font-size="4.2" font-family="${FONT}" letter-spacing=".6" fill="${PAL.stone}" opacity=".4">ΝΗΡΕΥΣ</text>`;
  return s},
 /* the switchboard: slate, an enamel plate, the fuse carrier, a voltmeter, three porcelain levers */
 panel(){const lt=lit(),fuse=S.f.fuseIn;
  let s=`<path d="M398 186V36M408 186V36M418 186V36" stroke="${PAL.ink0}" stroke-width="3"/><path d="M397.3 186V40M407.3 186V40M417.3 186V40" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".3"/>`
   +[60,110,160].map(y=>`<rect x="394" y="${y}" width="28" height="4" fill="${PAL.ink2}"/>`).join('');
  s+=`<rect x="358" y="184" width="104" height="118" rx="2" fill="${PAL.ink0}"/><rect x="360" y="186" width="100" height="114" fill="${PAL.slate}"/>`
   +`<rect x="360" y="186" width="100" height="114" fill="${PAL.slateVein}" filter="url(#aStone)" opacity=".22"/>`
   +`<path d="M360.6 299V186.6H459" stroke="${PAL.moonDk}" stroke-width=".9" fill="none" opacity=".3"/>`
   +`<path d="M372 196l18 30M430 280l16 -40M368 288l10 -6" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".35"/>`
   +[[364,190],[456,190],[364,296],[456,296]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="${PAL.bronzeDk}"/>`).join('')
   +`<rect x="384" y="190" width="52" height="9" rx="1" fill="${PAL.lime}" opacity=".55"/><text x="410" y="197" font-size="6" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}" textLength="40" lengthAdjust="spacingAndGlyphs">ΚΕΝΤΡΙΚΗ</text>`;
  // the fuse carrier: empty and scorched, or the new 63 A fuse seated
  s+=`<rect x="392" y="204" width="36" height="20" rx="2" fill="${PAL.slateDk}"/><path d="M392.5 223.5V204.5H427.5" stroke="${PAL.ink0}" stroke-width="1" fill="none"/>`;
  if(fuse)s+=`<rect x="394" y="209" width="5" height="10" fill="${PAL.stoneDk}"/><rect x="421" y="209" width="5" height="10" fill="${PAL.stoneDk}"/><rect x="398" y="207" width="24" height="14" rx="2" fill="${PAL.lime}" opacity=".78"/><path d="M399 208H421" stroke="${PAL.salt}" stroke-width=".8" opacity=".6"/><text x="410" y="216.5" font-size="5.5" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}">63 A</text>`;
  else s+=`<path d="M396 210l6 3 -3 4 7 2M418 208l4 6 -5 3" stroke="${PAL.ink0}" stroke-width="2" fill="none"/><ellipse cx="410" cy="226" rx="16" ry="4" fill="${PAL.ink0}" opacity=".6"/><path d="M402 212h3M413 217h4" stroke="${PAL.stoneDk}" stroke-width="1" opacity=".5"/>`;
  // the voltmeter: its needle at rest or up
  s+=`<circle cx="446" cy="214" r="9" fill="${PAL.ink0}"/><circle cx="446" cy="214" r="7.4" fill="${PAL.paper}" opacity=".4"/><path d="M440 212A6.5 6.5 0 0 1 452 212" stroke="${PAL.paperInk}" stroke-width=".6" fill="none"/>`
   +`<path d="M446 217L${lt?449.5:440} ${lt?208.5:213}" stroke="${PAL.ink0}" stroke-width="1"/><path d="M439.6 209A8 8 0 0 1 452 208" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".35"/>`;
  // the pilot lamp at left: dead glass, or gold when the lamp burns
  s+=`<circle cx="374" cy="214" r="4.5" fill="${PAL.ink0}"/><circle cx="374" cy="214" r="3" fill="${lt?PAL.lamp:PAL.bronzeDeep}"/>`+(lt?`<circle cx="374" cy="214" r="9" fill="url(#aWarm)"/>`:'');
  // the three levers: Α λυχνία, Β τροφοδοσία, Γ περιστροφή (down = off, up = on)
  ['Α','Β','Γ'].forEach((l,i)=>{const x=381+i*29;
   s+=`<rect x="${x-7}" y="236" width="14" height="38" rx="2" fill="${PAL.slateDk}"/><path d="M${x-6.5} 273.5V236.5H${x+6.5}" stroke="${PAL.ink0}" stroke-width="1" fill="none"/><rect x="${x-1.5}" y="240" width="3" height="30" fill="${PAL.ink0}"/>`
    +`<path d="M${x} 255L${x} ${lt?243:267}" stroke="${PAL.slateVein}" stroke-width="2.4"/><rect x="${x-5.5}" y="${lt?238:263}" width="11" height="8" rx="3.5" fill="${PAL.lime}" opacity=".82"/><path d="M${x-4} ${lt?239.2:264.2}H${x+3}" stroke="${PAL.salt}" stroke-width=".8" opacity=".7"/>`
    +`<circle cx="${x}" cy="231" r="1.8" fill="${lt?PAL.lamp:PAL.ink0}"/>`
    +`<text x="${x}" y="290" font-size="10" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.chalk}" opacity=".75">${l}</text>`});
  s+=`<path d="M362 298L458 298" stroke="${PAL.ink0}" stroke-width="2"/>`;
  /* Ζ9γ2 (Σ2): the drawer screwed to the wall under the panel — Stathis's tools (the pliers; a roll of insulating tape) */
  s+=`<rect x="374" y="312" width="72" height="26" rx="1.5" fill="${PAL.ink0}"/><rect x="376" y="314" width="68" height="22" fill="${PAL.slateDk}"/>`
   +`<rect x="376" y="314" width="68" height="22" fill="${PAL.rust}" opacity=".18"/><path d="M376.6 335V314.6H443.4" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".35"/>`
   +`<path d="M379 318.5H441" stroke="${PAL.ink0}" stroke-width="1"/><rect x="402" y="324" width="16" height="4.4" rx="2" fill="${PAL.bronzeDk}" stroke="${PAL.ink0}" stroke-width=".8"/><path d="M403.5 324.8h13" stroke="${PAL.gold}" stroke-width=".6" opacity=".5"/>`
   +`<circle cx="379.5" cy="331.5" r="1" fill="${PAL.bronzeDk}"/><circle cx="440.5" cy="331.5" r="1" fill="${PAL.bronzeDk}"/><path d="M410 302V312" stroke="${PAL.ink0}" stroke-width="1.6"/>`;
  return s},
 /* the spiral stair: cast-iron treads round a column, a handrail helix, everything above the third turn swallowed by the dark */
 C:722,R:74,
 tread(i){const th=-1.1+i*.58;return {th,y:420-i*30.5}},
 stair(){const lt=beamOn(),C=this.C,R=this.R,f=.24,n=14;let back='',front='',rb='',rf='';
  const P=(th,y,rr=R)=>[(C+rr*Math.sin(th)),(y+rr*Math.cos(th)*f)];
  for(let i=0;i<n;i++){const {th,y}=this.tread(i),a=th-.28,b=th+.28,p1=P(a,y),p2=P(th,y),p3=P(b,y),fr=Math.cos(th)>-.15;
   const top=`M${C} ${y}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}Q${p2[0].toFixed(1)} ${(p2[1]+.6).toFixed(1)} ${p3[0].toFixed(1)} ${p3[1].toFixed(1)}Z`;
   const edge=`M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}Q${p2[0].toFixed(1)} ${(p2[1]+.6).toFixed(1)} ${p3[0].toFixed(1)} ${p3[1].toFixed(1)}`;
   const k=1-i/n;   // light from the stairwell is strongest on the high treads
   let m=`<path d="${top}" fill="${PAL.ink2}" transform="translate(0 3)"/><path d="${top}" fill="${fr?PAL.ink3:PAL.ink2}"/><path d="${top}" fill="url(#aX)" opacity=".6"/>`
    +(lt?`<path d="${top}" fill="${PAL.lamp}" opacity="${(.06+.3*(1-k)).toFixed(2)}"/>`:'')
    +`<path d="${edge}" stroke="${PAL.ink0}" stroke-width="3" fill="none" transform="translate(0 1.6)"/>`
    +`<path d="${edge}" stroke="${lt?PAL.lampHi:PAL.moon}" stroke-width=".9" fill="none" opacity="${(lt?.25+.6*(1-k):(fr?.2:.1)+.3*k).toFixed(2)}"/>`
    +`<circle cx="${((C+p2[0])/2).toFixed(1)}" cy="${((y+p2[1])/2).toFixed(1)}" r="1.6" fill="${PAL.ink0}"/>`;
   // baluster from the tread's outer edge up to the rail
   m+=`<path d="M${p2[0].toFixed(1)} ${p2[1].toFixed(1)}V${(p2[1]-34).toFixed(1)}" stroke="${PAL.ink1}" stroke-width="1.6"/>`;
   if(fr)front+=m;else back+=m}
  // the handrail helix, split into the part behind the column and the part in front
  let seg=null,fl=null;const th0=-1.1,th1=-1.1+(n-1)*.58;
  for(let th=th0;th<=th1+.01;th+=.08){const y=420-(th-th0)/.58*30.5-34,p=P(th,y),fr=Math.cos(th)>-.15;
   if(fl!==fr){if(seg){if(fl)rf+=seg;else rb+=seg}seg=`M${p[0].toFixed(1)} ${p[1].toFixed(1)}`;fl=fr}else seg+=`L${p[0].toFixed(1)} ${p[1].toFixed(1)}`}
  if(seg){if(fl)rf+=seg;else rb+=seg}
  const rail=(d,o)=>`<path d="${d}" stroke="${PAL.ink0}" stroke-width="3.2" fill="none"/><path d="${d}" stroke="${lt?PAL.lampHi:PAL.moonDk}" stroke-width=".8" fill="none" opacity="${o}" transform="translate(0 -1)"/>`;
  let s=`<radialGradient id="inSt"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".08"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient><ellipse cx="${C-10}" cy="380" rx="110" ry="90" fill="url(#inSt)"/>`+back+rail(rb,lt?.35:.2);
  s+=`<rect x="${C-4}" y="30" width="8" height="396" fill="${PAL.ink2}"/><rect x="${C-4}" y="30" width="8" height="396" fill="url(#aH)"/><path d="M${C-3.4} 34V424" stroke="${lt?PAL.lampHi:PAL.moonDk}" stroke-width=".8" opacity="${lt?.4:.25}"/>`
   +`<ellipse cx="${C}" cy="425" rx="13" ry="3.4" fill="${PAL.ink1}"/><path d="M${C-12} 424.4Q${C} 421 ${C+12} 424.4" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".3"/>`;
  s+=front+rail(rf,lt?.55:.42);
  // the dark the stair climbs into (lifted, warm, when the lamp room above is alive)
  s+=`<linearGradient id="inUp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity="${lt?.25:1}"/><stop offset=".55" stop-color="${PAL.ink0}" stop-opacity="${lt?.1:.75}"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity="0"/></linearGradient>`
   +`<rect x="636" y="-10" width="180" height="${lt?250:330}" fill="url(#inUp)"/>`;
  if(lt)s+=`<filter id="inSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="inWellD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.lampHi}" stop-opacity=".42"/><stop offset=".5" stop-color="${PAL.lamp}" stop-opacity=".12"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></linearGradient>`
   +`<path d="M650 30H800L812 440H612Z" fill="url(#inWellD)" filter="url(#inSoft)"/>`;
  return s},
 stairSil(){let s='';const C=this.C,R=this.R;for(let i=0;i<4;i++){const {th,y}=this.tread(i),a=th-.28,b=th+.28;
   s+=`<path d="M${C} ${y}L${(C+R*Math.sin(a)).toFixed(1)} ${(y+R*Math.cos(a)*.24).toFixed(1)}L${(C+R*Math.sin(b)).toFixed(1)} ${(y+R*Math.cos(b)*.24+3).toFixed(1)}Z" fill="${PAL.ink0}"/>`}
  return s+`<rect x="${C-4}" y="300" width="8" height="126" fill="${PAL.ink0}"/>`},
 floor(){const r=rng(3140);let s=`<path d="${this.floorD()}" fill="${PAL.bronzeDeep}"/><path d="${this.floorD()}" fill="${PAL.ink1}" opacity=".55"/>`;
  const VP=[400,236],bx=(xb,y)=>VP[0]+(xb-VP[0])*(y-VP[1])/(500-VP[1]);
  // boards running away from us towards the wall, alternating tones, grain, knots, staggered butt joints
  for(let i=-12;i<=12;i++){const x0=400+i*54,x1=x0+54,yb=this.base(bx(x0+27,404))+1;
   const a=bx(x0,yb),b=bx(x1,yb);s+=`<path d="M${x0} 500L${a.toFixed(1)} ${yb.toFixed(1)}L${b.toFixed(1)} ${yb.toFixed(1)}L${x1} 500Z" fill="${[PAL.ink2,PAL.bronzeDeep,PAL.ink3,PAL.bronzeDk][(r()*4)|0]}" opacity="${(.18+r()*.22).toFixed(2)}"/>`;
   for(let g=0;g<4;g++){const u=.15+r()*.7,xx0=x0+(x1-x0)*u,y0=420+r()*60,y1=y0+12+r()*26;const p=y=>[bx(xx0,y)+((xx0-400)*(0))|0,y];
    const X=y=>VP[0]+(xx0-VP[0])*(y-VP[1])/(500-VP[1]);s+=`<path d="M${X(y0).toFixed(1)} ${y0.toFixed(1)}Q${(X((y0+y1)/2)+1.2).toFixed(1)} ${((y0+y1)/2).toFixed(1)} ${X(y1).toFixed(1)} ${y1.toFixed(1)}" stroke="${r()>.5?PAL.ink0:PAL.bronzeDk}" stroke-width=".6" fill="none" opacity=".35"/>`}
   if(r()>.4){const y=418+r()*70,X=xb=>VP[0]+(xb-VP[0])*(y-VP[1])/(500-VP[1]);s+=`<path d="M${X(x0).toFixed(1)} ${y.toFixed(1)}H${X(x1).toFixed(1)}" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".75"/>`}
   if(r()>.7){const y=430+r()*55,X=VP[0]+(x0+20-VP[0])*(y-VP[1])/(500-VP[1]);s+=`<ellipse cx="${X.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.6" ry="1.2" fill="${PAL.ink0}" opacity=".6"/>`}
   s+=`<path d="M${x0} 500L${a.toFixed(1)} ${yb.toFixed(1)}" stroke="${PAL.ink0}" stroke-width="1.3" opacity=".85"/>`}
  s+=`<path d="${this.floorD()}" fill="url(#aH)" opacity=".35"/><path d="${this.floorD()}" fill="url(#aQuay)"/>`
   +`<linearGradient id="inFl" x1="0" x2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".8"/><stop offset=".35" stop-color="${PAL.ink0}" stop-opacity=".2"/><stop offset=".7" stop-color="${PAL.ink0}" stop-opacity=".15"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".75"/></linearGradient><path d="${this.floorD()}" fill="url(#inFl)"/>`
   +`<rect x="-10" y="470" width="820" height="40" fill="url(#aX)" opacity=".7"/>`;
  // the machine's nerve: ΑΡΓΟΣ's cable runs down the wall, along the skirting and out under the door
  s+=`<path d="M300 338Q302 404 290 408Q200 414 120 413Q60 414 30 418" stroke="${PAL.ink0}" stroke-width="3.4" fill="none"/><path d="M290 407.2Q200 413.2 120 412.2Q60 413.2 30 417.2" stroke="${PAL.slateVein}" stroke-width=".6" fill="none" opacity=".35"/>`;
  // the dust and boot marks of the night: small muddy prints (Nikos) towards the panel
  for(const [x,y] of [[352,432],[364,426],[376,436],[388,429]])s+=`<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.6" fill="${PAL.ink0}" opacity=".55"/>`;
  return s},
 seams(){const VP=[400,236],out=[];for(let i=-12;i<=12;i++){const x0=400+i*54,yb=this.base(VP[0]+(x0+27-VP[0])*(404-VP[1])/(500-VP[1]))+1;out.push([[x0,500],[VP[0]+(x0-VP[0])*(yb-VP[1])/(500-VP[1]),yb]])}return out},
 litWash(){ // lit: warm light falling down the stairwell, the stair's shadow thrown long across the curved wall
  return `<radialGradient id="inLit" gradientUnits="userSpaceOnUse" cx="706" cy="70" r="520"><stop offset="0" stop-color="${PAL.lampHi}" stop-opacity=".62"/><stop offset=".22" stop-color="${PAL.lamp}" stop-opacity=".3"/><stop offset=".55" stop-color="${PAL.lamp}" stop-opacity=".1"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity=".02"/></radialGradient>`
   +`<rect x="-10" y="-10" width="820" height="520" fill="url(#inLit)"/>`
   +`<g filter="url(#inSoft)" fill="${PAL.ink0}" opacity=".42"><path d="M690 40L520 330L498 326L676 30Z"/><path d="M700 150L600 404L572 404L686 140Z"/><path d="M660 0L470 210L452 202L648 -10Z"/></g>`
   +`<ellipse cx="680" cy="436" rx="150" ry="34" fill="url(#aWarm)" opacity=".8"/><ellipse cx="560" cy="300" rx="200" ry="150" fill="url(#aWarm)" opacity=".18"/>`},
 chairM:'',barrelM:''
};
IN.barrelM=`<ellipse cx="506" cy="447" rx="27" ry="5" fill="${PAL.ink0}" opacity=".6"/>`
 +`<path d="M487 444V405Q508 399 529 405V444Q508 451 487 444Z" fill="${PAL.ink3}"/>`
 +`<path d="M487 444V405Q508 399 529 405V444Q508 451 487 444Z" fill="${PAL.rust}" opacity=".32"/>`
 +`<path d="M487 444V405Q498 402 504 402V447Q494 447 487 444Z" fill="url(#aH)"/><path d="M487 444V405Q494 403 497 403V446Q491 446 487 444Z" fill="url(#aX)"/>`
 +`<path d="M487 416Q508 422 529 416M487 433Q508 439 529 433" stroke="${PAL.ink0}" stroke-width="2.6" fill="none"/><path d="M512 420.6Q521 419.6 529 417M512 437.6Q521 436.6 529 434" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".45"/>`
 +`<path d="M499 408v14M519 424v14M509 437v8" stroke="${PAL.rust}" stroke-width="2.4" opacity=".6"/>`
 +`<path d="M527.6 407V443" stroke="${PAL.moon}" stroke-width="1.6" opacity=".5"/>`
 +`<ellipse cx="508" cy="405" rx="21" ry="5" fill="${PAL.stoneDk}"/><ellipse cx="508" cy="405" rx="21" ry="5" fill="${PAL.ink2}" opacity=".45"/>`
 +`<path d="M512 400.4Q526 401.4 529 405" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".6"/><ellipse cx="514" cy="404" rx="4" ry="1.5" fill="${PAL.ink0}"/>`
 +`<text x="508" y="429" font-size="4.4" font-family="${FONT}" font-weight="700" letter-spacing=".5" text-anchor="middle" fill="${PAL.paper}" opacity=".18">ΠΕΤΡΕΛΑΙΟ</text>`;
/* Ζ9γ1: a brass tap on the drum, and (Ζ9γ2) the small tin standing on the floor right under it (drawn while it is there) */
IN.barrelM+=`<path d="M521 422h6v2.4h-2.4v3.4h-1.6v-3.4H521Z" fill="${PAL.bronzeDk}" stroke="${PAL.ink0}" stroke-width=".7"/><path d="M521.4 422.4h5" stroke="${PAL.gold}" stroke-width=".6" opacity=".6"/><path d="M524.4 428.6v2.2" stroke="${PAL.gold}" stroke-width=".7" opacity=".35"/>`;
IN.tinM=`<g transform="translate(530,452)"><ellipse rx="8" ry="1.8" fill="${PAL.ink0}" opacity=".55"/>`
 +`<path d="M-3.4 -14.5V-18H2.6V-14.5" stroke="${PAL.ink0}" stroke-width="1.6" fill="none"/><path d="M3.6 -12.5L7.4 -17.6" stroke="${PAL.ink0}" stroke-width="2" stroke-linecap="round"/>`
 +`<path d="M-5.6 0V-13Q-5.6 -14.5 -4 -14.5H3.4L5.6 -12.4V0Z" fill="#3f4a3c"/><path d="M-5.6 0V-13Q-5.6 -14.5 -4 -14.5H-1V0Z" fill="url(#aX)" opacity=".55"/>`
 +`<rect x="-3.6" y="-9" width="6.6" height="4" fill="${PAL.paper}" opacity=".32"/><path d="M-4.8 -1V-12.6" stroke="${PAL.moon}" stroke-width=".8" opacity=".5"/><path d="M-3.2 -14.2H3" stroke="${PAL.moon}" stroke-width=".6" opacity=".45"/></g>`;
/* Ζ9γ2 (Σ3): Nikos's storm lamp at the stair's foot — out (dark glass), or lit (a warm pool on the first treads) */
IN.stormLamp=on=>`<g transform="translate(614,402)">${on?`<circle r="58" fill="url(#aWarm)"/><ellipse cx="40" cy="44" rx="70" ry="16" fill="url(#aWarm)" opacity=".9"/>`:''}`
 +`<path d="M-9 14Q-6 6 -2 2" stroke="${PAL.ink0}" stroke-width="3.2" stroke-linecap="round" fill="none"/>`   // his raised forearm, the lamp held up by the bail
 +`<path d="M-5 -19Q0 -27 5 -19" stroke="${PAL.ink0}" stroke-width="1.6" fill="none"/><rect x="-6" y="-19" width="12" height="3" fill="${PAL.ink2}"/>`
 +`<rect x="-5" y="-16" width="10" height="11" rx="3" fill="${on?PAL.lamp:PAL.ink2}" stroke="${PAL.ink0}" stroke-width="1.2"/>${on?`<path d="M0 -7q-2.2 -2.4 0 -6q2.2 3.6 0 6z" fill="${PAL.lampCore}"/>`:''}`
 +`<rect x="-6.5" y="-5" width="13" height="5" rx="1" fill="${PAL.ink2}" stroke="${PAL.ink0}" stroke-width="1"/></g>`;
/* Ζ9γ2 (Σ3): the stair with its light out — the well swallowed in black; relit, a warm pool on the first treads */
IN.stairShade=dark=>dark?`<defs><radialGradient id="inStD" cx=".5" cy=".75" r=".75"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient></defs>`
 +`<path d="M632 0H800V446H640Q636 300 632 0Z" fill="url(#inStD)"/>`
 :`<path d="M632 0H800V446H640Q636 300 632 0Z" fill="#000" opacity=".35"/><ellipse cx="690" cy="420" rx="90" ry="30" fill="url(#aWarm)"/><ellipse cx="700" cy="350" rx="60" ry="80" fill="url(#aWarm)" opacity=".55"/>`;
IN.chairM=`<path d="M156 504V440h9v64ZM209 504V440h9v64Z" fill="${PAL.bronzeDeep}"/><path d="M156 504V440h9v64ZM209 504V440h9v64Z" fill="${PAL.ink1}" opacity=".55"/>`
 +`<path d="M164.2 442V504M217.2 442V504" stroke="${PAL.moonDk}" stroke-width=".8" opacity=".3"/>`
 +`<path d="M151 446Q187 428 223 446V436Q187 420 151 436Z" fill="${PAL.bronzeDeep}"/><path d="M151 446Q187 428 223 446V436Q187 420 151 436Z" fill="${PAL.ink1}" opacity=".35"/>`
 +`<path d="M152 436Q187 421 222 436" stroke="${PAL.stone}" stroke-width=".9" fill="none" opacity=".3"/><path d="M158 441Q187 429 216 441" stroke="${PAL.ink0}" stroke-width=".6" fill="none" opacity=".6"/>`
 +`<path d="M165 470Q187 462 209 470V476Q187 468 165 476Z" fill="${PAL.bronzeDeep}"/><path d="M165 470Q187 462 209 470" stroke="${PAL.stone}" stroke-width=".7" fill="none" opacity=".22"/>`
 +`<path d="M170 445V466M181 441V464M193 441V464M204 445V466" stroke="${PAL.bronzeDeep}" stroke-width="3.4"/><path d="M170 445V466M181 441V464M193 441V464M204 445V466" stroke="${PAL.ink0}" stroke-width="3.4" opacity=".45"/>`
 +`<path d="M156 504V452h9v52ZM209 504V452h9v52Z" fill="url(#aH)" opacity=".6"/>`;

/* ---------- Γ3β: the beach, the same kit as the harbour, the cape and the interior ----------
   A cove under the cape's shoulder. Layers: sky+water | <!--far--> the horizon haze, a far islet, the far cape with the dark
   lighthouse on it (matte oxblood bands, the same ink-red as on the cape; parallax ±6; the live beam rides on it: lamp.par) |
   <!--mid--> two sea stacks under the moon (±3) | live sea | <!--sea--> the wet sand that holds the moon (its broken reflection,
   the swash running up and draining back and, lit, the beam's glint are drawn live by render.js: sc.shore), the seaweed
   tide line, dry sand with seeded ripples and grain, the footprints and a drag mark towards the cave, rocks at the
   waterline, the cliff with the cave's black arch (front layer: it is walked to, so it never moves), the blue plank from the
   «Γαλήνη», the captain's sack (the one strong warm colour, only while it lies there), the harbour sign.
   Occluders: the keel-up rowboat (hull, base 438) and a wet rock at the camera (brock, base 520). */
const BC={
 moon:[300,98],      // Reviewer Γ3β note 5: low enough that the clock pill never touches it at 390 px
 wl:x=>334+2.5*Math.sin(x/88+.4)+1.5*Math.sin(x/37+1.1),      // the waterline: where the swash stops
 tl:x=>373+4*Math.sin(x/120+1.3)+2*Math.sin(x/47),            // the tide line: wet sand above it, dry below
 trace(f,x0,x1,st=8,dy=0){let d='';for(let x=x0;x<=x1+.01;x+=st)d+=(d?'L':'M')+x+' '+(f(x)+dy).toFixed(1);return d},
 wlPts(){const a=[];for(let x=250;x<=812;x+=8)a.push([x,+this.wl(x).toFixed(1)]);return a},
 cliffE:(()=>{const r=rng(907),a=[];for(let y=-12;y<432;y+=10+r()*8){const u=(y+12)/444;let x=74+152*Math.pow(u,.72)+(r()-.5)*8;if(r()>.8)x-=9;a.push([+x.toFixed(1),+y.toFixed(1)])}a.push([226,432]);return a})(),
 get cliffD(){return 'M-12 -12'+this.cliffE.map(p=>'L'+p.join(' ')).join('')+'L-12 448Z'},
 crag(x,y,w,h,s){const r=rng(s),j=v=>(v*(.8+r()*.4)).toFixed(1);return `M${x} ${y}L${x+w*.06} ${y-h*.55}L${j(x+w*.22)} ${y-h*.92}L${j(x+w*.5)} ${y-h}L${j(x+w*.74)} ${y-h*.82}L${x+w*.92} ${y-h*.4}L${x+w} ${y}Z`},
 caveD:'M58 426Q61 334 90 294Q108 270 128 268Q150 270 168 296Q193 334 196 426Z',
 hullD:'M597 441Q603 418 618 404Q630 393 650 389Q680 385 711 388Q715 410 716 441Z',
 brockD:'M460 504Q468 484 494 478Q520 468 544 478Q562 488 570 504Z',
 plankD:'M384 365H461L465 366.6L462.4 368.6L469.6 370.6L464.6 372.8L467.4 376H384Z',
 sackD:'M540 387Q534 377 541 368Q550 359 566 360Q580 360 586 366L593 363.4Q597 365 596 370.6L593 374.6Q593 381 586 386Q564 392 540 387Z',
 sea(){const [mx]=this.moon;   // base layer: the moonlit stretch of open water (the live lines and reflections go over it)
  return `<radialGradient id="bcSea"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".09"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient>
  <ellipse cx="${mx}" cy="262" rx="230" ry="34" fill="url(#bcSea)"/>`},
 far(){const lt=beamOn(),r=rng(612);let s='';
  s+=`<rect x="-12" y="236" width="824" height="12" fill="${PAL.moon}" opacity=".035"/>`;
  const isl='M346 247Q364 241 386 240Q404 235 424 238Q442 240 456 247Z',isl2='M478 247Q490 243.4 502 243.6L512 247Z';
  s+=rim(isl,PAL.ink2,.2,1)+`<path d="${isl}" fill="url(#aH)" opacity=".4"/>`+rim(isl2,PAL.ink2,.18,.8);
  const cape='M548 247Q584 245 610 236Q636 224 660 213Q684 203 712 204Q744 206 770 216Q796 226 830 230V247Z';
  s+=rim(cape,PAL.ink1,.34,1.3)+`<path d="${cape}" fill="url(#aH)" mask="url(#aMDn)" opacity=".7"/>`;
  for(let i=0;i<10;i++){const x=600+r()*220,y=222+r()*14;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(-2+r()*3).toFixed(1)} ${(8+r()*14).toFixed(1)}" stroke="${PAL.ink3}" stroke-width="1" opacity=".5"/>`}
  s+=`<path d="M622 230Q646 216 668 210Q690 204 712 205" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".3"/>`;
  // the lighthouse, far up on its cape: lime-wash in moonlight, two matte ink-red bands, its lamp dark (gold when it lives)
  if(lt)s+=`<circle cx="690" cy="154" r="92" fill="url(#gGlow)" opacity=".3"/>`;
  s+=`<path d="M668 206V199H680V206Z" fill="${PAL.ink2}"/><path d="M668 199.4H680" stroke="${PAL.moon}" stroke-width=".7" opacity=".35"/>`
   +rim('M684.6 206L686 160H694L695.4 206Z',PAL.stone,.4,.9,'opacity=".6"')
   +`<path d="M690.6 160H694L695.4 206H690.8Z" fill="${PAL.ink1}" opacity=".55"/>`;
  for(const [y1,y2] of [[170,177],[186,193]]){const d=`M685.6 ${y1}H694.4L694.6 ${y2}H685.4Z`;s+=`<path d="${d}" fill="${PAL.ink2}" opacity=".86"/><path d="${d}" fill="${PAL.oxbloodDk}" opacity=".34"/>`}
  s+=`<path d="M682 160H698" stroke="${PAL.ink0}" stroke-width="1.8"/><path d="M682 157H698M683.5 157V160M696.5 157V160" stroke="${PAL.ink3}" stroke-width=".7"/>`
   +`<rect x="684.5" y="149" width="11" height="8.5" fill="${lt?PAL.lampCore:PAL.ink3}"/>`+(lt?'':`<path d="M686 150.5L689 156" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".5"/>`)
   +`<path d="M688 149V157.5M692 149V157.5" stroke="${PAL.ink1}" stroke-width=".7"/>`
   +rim('M683.5 149L690 141.5L696.5 149Z',PAL.ink1,.4,.8)+`<rect x="689.4" y="138" width="1.2" height="4" fill="${PAL.ink1}"/>`;
  return s},
 mid(){   // two sea stacks out in the bay, right under the moon: black, hatched, silver on top
  const a='M226 248L229 233Q232 220 241 217Q250 219 252 231L256 248Z',b='M262 248Q268 240 280 238Q294 235 304 241L314 248Z',c='M318 248Q322 245 328 245L334 248Z';
  return rim(a,PAL.ink1,.36,1)+`<path d="${a}" fill="url(#aH)" opacity=".6"/><path d="M233 232l2 14M245 222l-1 22" stroke="${PAL.ink0}" stroke-width="1" opacity=".7"/>`
   +rim(b,PAL.ink1,.3,1)+`<path d="${b}" fill="url(#aH)" opacity=".5"/>`+rim(c,PAL.ink1,.22,.8)},
 sand(){const r=rng(4210),W=this.wl,T=this.tl;
  const top=this.trace(W,-12,812),wet=top+'L'+this.trace(T,-12,812).slice(1).split('L').reverse().join('L')+'Z',dry=this.trace(T,-12,812)+'L812 500H-12Z';
  let s=`<linearGradient id="bcWet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".2"/><stop offset=".35" stop-color="${PAL.moon}" stop-opacity=".07"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></linearGradient>`
   +`<linearGradient id="bcDry" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".07"/><stop offset=".25" stop-color="${PAL.moon}" stop-opacity=".02"/><stop offset=".5" stop-color="${PAL.ink0}" stop-opacity=".12"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".62"/></linearGradient>`
   +`<filter id="bcGrain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".85 .95" numOctaves="2" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 .74 0 0 0 0 .71 0 0 0 0 .64 0 0 0 12 -7.9"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
  // dry sand: ink under a thin wash of sand, salt-and-pepper grain, darker towards us
  s+=`<path d="${dry}" fill="${PAL.ink2}"/><path d="${dry}" fill="${PAL.sand}" opacity=".5"/><path d="${dry}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".18"/>`
   +`<rect x="-12" y="360" width="824" height="140" fill="${PAL.ink3}" filter="url(#bcGrain)" opacity=".3"/>`;
  // wind ripples: short arcs, perspective-spaced, the windward lip catching the moon, the lee side in ink
  let rp='',rl='';
  for(let y=388,k=0;y<500;k++){const g=5+k*1.6;let x=-20-r()*30;
   while(x<812){const w=26+r()*44,yy=y+(r()-.5)*2.4,h=1.2+k*.25;
    if(!(x+w>590&&x<722&&yy>380&&yy<446)){rp+=`M${x.toFixed(1)} ${yy.toFixed(1)}q${(w/2).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} ${(r()*1.2-.6).toFixed(1)}`;
     rl+=`M${(x+w*.12).toFixed(1)} ${(yy-.9).toFixed(1)}q${(w*.38).toFixed(1)} ${(-h).toFixed(1)} ${(w*.76).toFixed(1)} 0`}
    x+=w+4+r()*16}
   y+=g}
  s+=`<path d="${rp}" stroke="${PAL.ink0}" stroke-width="1.1" fill="none" opacity=".55"/><path d="${rl}" stroke="${PAL.moon}" stroke-width=".55" fill="none" opacity=".13"/>`;
  s+=`<path d="${dry}" fill="url(#bcDry)"/>`;
  // wet sand: darker, glossy, holding the sky — the moon's reflection in it is live (sc.shore)
  s+=`<path d="${wet}" fill="${PAL.ink1}"/><path d="${wet}" fill="${PAL.sea1}" opacity=".75"/><path d="${wet}" fill="${PAL.sand}" opacity=".12"/><path d="${wet}" fill="url(#bcWet)"/>`;
  for(let i=0;i<26;i++){const x=r()*800,y=W(x)+5+r()*(T(x)-W(x)-8),w=14+r()*60;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}" stroke="${PAL.moon}" stroke-width=".6" opacity="${(.04+r()*.08).toFixed(2)}"/>`}
  let pl='',rn='';
  for(let i=0;i<14;i++){const x=r()*800,y=W(x)+8+r()*(T(x)-W(x)-14),w=12+r()*44,h=1.6+r()*2.6;pl+=`M${x.toFixed(1)} ${y.toFixed(1)}q${(w*.5).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} 0q${(-w*.5).toFixed(1)} ${(h*.9).toFixed(1)} ${(-w).toFixed(1)} 0z`}
  for(let i=0;i<22;i++){const x=r()*800,y=T(x)-2-r()*6;rn+=`M${x.toFixed(1)} ${y.toFixed(1)}q${((r()-.5)*6).toFixed(1)} ${(-5-r()*6).toFixed(1)} ${((r()-.5)*4).toFixed(1)} ${(-12-r()*10).toFixed(1)}`}
  s+=`<path d="${this.trace(W,-12,812,8,3)}" stroke="${PAL.ink0}" stroke-width="5" fill="none" opacity=".35"/><path d="${pl}" fill="${PAL.sea2}" opacity=".35"/><path d="${pl}" fill="none" stroke="${PAL.moon}" stroke-width=".5" opacity=".18"/>`
   +`<path d="${rn}" stroke="${PAL.ink0}" stroke-width="1" fill="none" opacity=".35"/><path d="${top}" stroke="${PAL.ink0}" stroke-width="1.4" fill="none" opacity=".45"/>`;
  // the tide line: a damp dark seam, the night's seaweed laid along it, a few glints
  s+=`<path d="${this.trace(T,-12,812)}" stroke="${PAL.ink0}" stroke-width="3" fill="none" opacity=".4"/><path d="${this.trace(T,-12,812,8,2.4)}" stroke="${PAL.sand}" stroke-width=".8" fill="none" opacity=".18"/>`;
  let wd='',wg='';
  for(let i=0;i<46;i++){const x=200+r()*600,y=T(x)-1+(r()-.5)*4,n=2+((r()*3)|0);
   for(let j=0;j<n;j++){const l=6+r()*16,a=(r()-.5)*.5,c=(r()-.5)*7;wd+=`M${x.toFixed(1)} ${y.toFixed(1)}q${(l/2).toFixed(1)} ${c.toFixed(1)} ${(l*Math.cos(a)).toFixed(1)} ${(l*Math.sin(a)).toFixed(1)}`}
   if(r()>.7)wg+=`M${(x+2).toFixed(1)} ${(y-.8).toFixed(1)}h${(2+r()*5).toFixed(1)}`}
  s+=`<path d="${wd}" stroke="${PAL.ink0}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/><path d="${wd}" stroke="${PAL.patinaDk}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".45"/><path d="${wg}" stroke="${PAL.moon}" stroke-width=".7" opacity=".35"/>`;
  // shells and pebbles, sparse
  for(let i=0;i<30;i++){const x=150+r()*650,y=T(x)+4+r()*(120-(T(x)-372)),sz=.6+r()*1.6+(y-380)*.012;if(x>590&&x<722&&y<446)continue;
   if(r()>.55)s+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(sz*1.4).toFixed(1)}" ry="${(sz*.8).toFixed(1)}" fill="${PAL.ink0}" opacity=".7"/><ellipse cx="${(x-.3).toFixed(1)}" cy="${(y-.5).toFixed(1)}" rx="${(sz*1.1).toFixed(1)}" ry="${(sz*.5).toFixed(1)}" fill="${PAL.ink3}"/><path d="M${(x-sz).toFixed(1)} ${(y-sz*.5).toFixed(1)}h${(sz*.9).toFixed(1)}" stroke="${PAL.moon}" stroke-width=".5" opacity=".45"/>`;
   else s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${sz.toFixed(1)} ${(-sz*1.4).toFixed(1)} ${(sz*2).toFixed(1)} 0z" fill="${PAL.lime}" opacity="${(.16+r()*.14).toFixed(2)}"/>`}
  return s},
 prints(){   // someone came from the harbour and went into the cave, dragging something heavy beside him
  const A=[674,471],B=[236,421],n=13,ang=Math.atan2(B[1]-A[1],B[0]-A[0])*180/Math.PI,r=rng(533);
  const sole='M-6 0Q-6.2 -2.3 -2.4 -2.5Q3.6 -2.9 6.4 -1.5Q8 0 6.4 1.5Q3.6 2.9 -2.4 2.5Q-6.2 2.3 -6 0Z',heel='M-11.6 0Q-11.6 -2 -9.4 -2.1Q-7.4 -2 -7.4 0Q-7.4 2 -9.4 2.1Q-11.6 2 -11.6 0Z';
  let g1='',g2='';for(let i=0;i<=22;i++){const u=i/22,x=666+(240-666)*u,y=464+(417-464)*u+Math.sin(u*19)*1.2;g1+=(i?'L':'M')+x.toFixed(1)+' '+(y-3.4*(1-u*.4)).toFixed(1);g2+=(i?'L':'M')+(x+2).toFixed(1)+' '+(y+3.2*(1-u*.4)+Math.sin(u*31)*.8).toFixed(1)}
  let s=`<path d="${g1}${g2}" stroke="${PAL.ink0}" stroke-width="2.4" fill="none" opacity=".34" stroke-linejoin="round"/><path d="${g1}" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".12" transform="translate(0 -1.3)"/>`;
  for(let i=0;i<n;i++){const u=(i+(r()-.5)*.25)/(n-1),x=A[0]+(B[0]-A[0])*u,y0=A[1]+(B[1]-A[1])*u,side=i%2?1:-1,k=.8+(y0-415)*.011,y=y0+side*2.6*k;
   const a=(ang+(r()-.5)*14).toFixed(1),T=`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)} ${(k*.56).toFixed(2)}) rotate(${a})`,smear=i===5||i===9;
   s+=`<g transform="translate(0 ${(-.9*k).toFixed(2)})"><g transform="${T}"><path d="${sole}${heel}" fill="${PAL.moon}" opacity=".2"/></g></g>`
    +`<g transform="${T}"><path d="${sole}${heel}" fill="${PAL.ink0}" opacity="${smear?.45:.72}"/><path d="M-6 -1.2Q0 -2.6 6 -1" stroke="${PAL.ink0}" stroke-width="1.2" fill="none" opacity=".6"/>${smear?`<path d="M6 0h7" stroke="${PAL.ink0}" stroke-width="2.4" opacity=".35"/>`:''}${r()>.6?`<ellipse cx="1" cy="0" rx="2.6" ry="1" fill="${PAL.moon}" opacity=".16"/>`:''}</g>`}
  return s},
 rocks(){const r=rng(318);let s='';
  // rocks at the waterline below the cliff, and the low reef at the right end that hides the way to the harbour
  for(const [x,y,w,h] of [[194,349,42,30],[228,345,26,19],[250,347,15,10],[736,344,40,20],[764,340,52,30],[718,348,18,10]]){
   const d=this.crag(x,y,w,h,x);
   s+=rim(d,PAL.ink1,.34,1)+`<path d="${d}" fill="url(#aH)" opacity=".7"/><path d="M${x+w*.2} ${y-h*.7}Q${x+w*.42} ${y-h*1.02} ${x+w*.66} ${y-h*.9}" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".35"/>`
    +`<path d="M${x-2} ${y+.5}Q${x+w/2} ${y-2.6} ${x+w+2} ${y+.5}" stroke="${PAL.salt}" stroke-width="1" fill="none" opacity="${(.18+r()*.14).toFixed(2)}"/>`}
  return s},
 cliff(){const r=rng(2611),C=this.cliffD,K=this.caveD;
  let s=`<clipPath id="bcClC"><path d="${C}"/></clipPath>`
   +`<linearGradient id="bcCl" x1="0" x2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".9"/><stop offset=".5" stop-color="${PAL.ink0}" stop-opacity=".4"/><stop offset=".82" stop-color="${PAL.moon}" stop-opacity=".02"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity=".1"/></linearGradient>`
   +`<radialGradient id="bcCave" cx=".55" cy=".62" r=".6"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="${PAL.ink0}"/><stop offset="1" stop-color="${PAL.ink1}"/></radialGradient>`;
  // the moon stands to the right of the cliff: its rim light is on the sea face (top-right), not top-left
  s+=`<path d="${C}" fill="${PAL.moon}" opacity=".3" transform="translate(1.3 -1.3)"/><path d="${C}" fill="${PAL.ink2}"/>`
   +`<path d="${C}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".34"/>`;
  let st='',fa='',fl='',lip='';
  // faceted rock: seeded planes, most of them sunk in ink, the ones on the sea face catching a little moon on their lip
  for(let i=0;i<120;i++){const x=-14+r()*246,y=-14+r()*456,w=8+r()*30,h=6+r()*26,k=(r()-.5)*12,d=`M${x.toFixed(1)} ${y.toFixed(1)}l${w.toFixed(1)} ${(k*.4).toFixed(1)}l${(k*.5).toFixed(1)} ${h.toFixed(1)}l${(-w*.9).toFixed(1)} ${(r()*4).toFixed(1)}z`;
   if(r()>.3)fa+=d;else fl+=d;if(x>70&&r()>.5)lip+=`M${x.toFixed(1)} ${y.toFixed(1)}l${w.toFixed(1)} ${(k*.4).toFixed(1)}`}
  // bedding broken into blocks, dipping a little towards the sea
  for(let y=-6;y<452;y+=14+r()*14){let x=-14-r()*30;while(x<236){const l=18+r()*52;st+=`M${x.toFixed(1)} ${y.toFixed(1)}l${l.toFixed(1)} ${(l*(.1+r()*.12)).toFixed(1)}`;x+=l+6+r()*20}}
  s+=`<g clip-path="url(#bcClC)"><path d="${fl}" fill="${PAL.moon}" opacity=".05"/><path d="${fa}" fill="${PAL.ink0}" opacity=".42"/><path d="${lip}" stroke="${PAL.moon}" stroke-width=".7" opacity=".22"/><path d="${st}" stroke="${PAL.ink0}" stroke-width="1.3" fill="none" opacity=".4"/>`
   +`<path d="${C}" fill="url(#bcCl)"/><rect x="-14" y="-14" width="260" height="470" fill="url(#aH)" opacity=".5"/><rect x="-14" y="-14" width="130" height="470" fill="url(#aX)" opacity=".6"/>`
   +`<rect x="-14" y="380" width="250" height="70" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".4"/></g>`;
  const E=this.cliffE;s+=`<path d="M${E.map(p=>p.join(' ')).join('L')}" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".36" stroke-linejoin="bevel" transform="translate(.6 -.4)"/>`;
  // φρύγανα on the top of the cliff, black against the sky
  for(const [x,y,k] of []){const X=v=>(x+v*k).toFixed(1),Y=v=>(y+v*k).toFixed(1);
   s+=`<path d="M${X(-9)} ${Y(2)}Q${X(-8)} ${Y(-7)} ${X(-1)} ${Y(-8)}Q${X(7)} ${Y(-8)} ${X(9)} ${Y(2)}Z" fill="${PAL.ink0}"/><path d="M${X(-5)} ${Y(-6)}l-2 -4M${X(1)} ${Y(-8)}l1 -4M${X(5)} ${Y(-6)}l3 -3" stroke="${PAL.ink0}" stroke-width=".8"/><path d="M${X(-1)} ${Y(-8)}Q${X(7)} ${Y(-8)} ${X(9)} ${Y(1)}" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".35"/>`}
  // the cave: a deep black arch, teeth of rock hanging in it, its lip silver where the moon finds it, sand running in
  s+=`<path d="${K}" fill="${PAL.ink3}" transform="translate(1.6 -1.6)" opacity=".8"/><path d="${K}" fill="url(#bcCave)"/>`
   +`<path d="M90 294Q108 270 128 268Q150 270 168 296Q186 322 193 370" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".3" transform="translate(1 -1.4)"/>`
   +`<path d="M98 286l5 15 4 -18M118 271l3 11 4 -12M140 271l4 17 5 -15M160 286l2 9 4 -6" fill="${PAL.ink2}"/><path d="M140 271l4 17" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".35"/>`
   +`<path d="M66 426Q120 404 190 426Z" fill="${PAL.ink2}"/><path d="M66 426Q120 404 190 426Z" fill="${PAL.sand}" opacity=".3"/><path d="M84 420Q124 408 176 420" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".12"/>`;
  // boulders fallen at its foot, and the dark foreground corner
  for(const [x,y,w,h,q] of [[190,431,30,13,1],[148,437,22,9,2],[-12,448,92,36,3],[66,454,42,19,4],[-12,504,160,34,5]]){const d=this.crag(x,y,w,h,q);
   s+=rim(d,PAL.ink1,.3,1)+`<path d="${d}" fill="url(#aX)" opacity=".65"/><path d="${d}" fill="url(#aH)" opacity=".5"/>`}
  return s},
 plank(){const r=rng(1931),P=this.plankD;let ch='';
  for(let i=0;i<9;i++){const x=388+r()*70,y=365.6+r()*6,w=3+r()*9;ch+=`M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}l${(-r()*2).toFixed(1)} ${(1+r()*2).toFixed(1)}h${(-w*.7).toFixed(1)}z`}
  return `<ellipse cx="427" cy="380" rx="47" ry="4.4" fill="${PAL.ink0}" opacity=".55"/><g transform="rotate(8 426 372)">`
   +rim(P,PAL.bronzeDeep,.42,1)+`<path d="${P}" fill="${PAL.ink1}" opacity=".3"/>`
   +`<path d="M385 365.6H460V373H385Z" fill="${PAL.sea3}" opacity=".58"/><path d="M385 365.6H460V373H385Z" fill="${PAL.sea2}" opacity=".3"/>`
   +`<path d="${ch}" fill="${PAL.bronzeDeep}" opacity=".9"/>`
   +`<path d="M386 368h30M420 369.6h38M388 371.4h22M432 367.2h24" stroke="${PAL.ink0}" stroke-width=".5" opacity=".45"/>`
   +`<path d="M384 373.2H466V376H384Z" fill="${PAL.ink0}" opacity=".55"/><path d="M384 373H466V376H384Z" fill="${PAL.sea1}" opacity=".35"/>`
   +`<path d="M384 365.4H461" stroke="${PAL.moon}" stroke-width=".9" opacity=".5"/>`
   +[396,428,452].map(x=>`<circle cx="${x}" cy="369.4" r="1" fill="${PAL.salt}" opacity=".85"/><path d="M${x-2.2} 369.4h4.4M${x} 367.2v4.4" stroke="${PAL.moon}" stroke-width=".35" opacity=".7"/>`).join('')
   +`</g><path d="M392 378Q404 374 412 378M446 383Q456 378 466 382" stroke="${PAL.ink0}" stroke-width="1.6" fill="none" opacity=".7"/><path d="M392 378Q404 374 412 378" stroke="${PAL.patinaDk}" stroke-width=".8" fill="none" opacity=".5"/>`},
 sack(){const D=this.sackD;   // the captain's canvas sack, fallen on its side: dull ochre canvas (≤ .35 saturation), wet dark
  // along the sand, its neck gathered and tied with a drawstring whose loose end trails off on the sand
  return `<linearGradient id="bcSk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset=".5" stop-color="${PAL.ink0}" stop-opacity=".1"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".7"/></linearGradient>`
   +`<ellipse cx="565" cy="388" rx="31" ry="3.6" fill="${PAL.ink0}" opacity=".6"/>`
   +rim(D,PAL.ink2,.3,1)+`<path d="${D}" fill="${PAL.bronzeDk}" opacity=".6"/><path d="${D}" fill="${PAL.stone}" opacity=".2"/><path d="${D}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".22"/>`
   // canvas folds running to the gathered neck; the far half in hatched shadow
   +`<path d="M544 370Q560 372 586 367M541 378Q562 381 588 375M552 363Q566 366 584 364" stroke="${PAL.ink0}" stroke-width="1" fill="none" opacity=".38"/><path d="M546 366Q560 361 576 362" stroke="${PAL.gold}" stroke-width=".8" fill="none" opacity=".3"/>`
   +`<path d="M540 387Q534 377 541 368Q545 380 566 382Q580 382 588 378Q590 384 586 386Q564 392 540 387Z" fill="url(#aH)" opacity=".7"/>`
   // the stencil, half worn
   +`<text x="551" y="377" font-size="4.4" font-family="${FONT}" font-weight="700" letter-spacing=".4" fill="${PAL.paper}" opacity=".22" textLength="20" transform="rotate(-3 561 377)">ΓΑΛΗΝΗ</text>`
   +`<path d="${D}" fill="url(#bcSk)"/><path d="M541 384Q564 389 586 385" stroke="${PAL.moon}" stroke-width=".5" fill="none" opacity=".2"/>`
   // the gathered neck: puckered canvas, the drawstring wound round it twice and knotted, the loose end on the sand
   +`<path d="M586 366L593 363.4Q597 365 596 370.6L593 374.6Q590 375 587 374Z" fill="${PAL.bronzeDk}" opacity=".55"/><path d="M588 366l1.4 7.6M590.6 364.6l1 9M593.2 364l.6 9.6" stroke="${PAL.ink0}" stroke-width=".8" opacity=".55"/>`
   +`<path d="M586.4 366.4Q589.4 370.6 586.6 374M588.2 365.6Q591.4 370 588.4 374.4" stroke="${PAL.ink0}" stroke-width="2.2" fill="none"/><path d="M586.4 366.4Q589.4 370.6 586.6 374M588.2 365.6Q591.4 370 588.4 374.4" stroke="${PAL.stone}" stroke-width=".9" fill="none" opacity=".55"/>`
   +`<circle cx="588.6" cy="375.2" r="1.5" fill="${PAL.stone}" opacity=".6"/>`
   +`<path d="M588.6 376Q590 382 597 383Q606 384 612 380Q617 377 621 379" stroke="${PAL.ink0}" stroke-width="2" fill="none"/><path d="M588.6 375.6Q590 381.6 597 382.6Q606 383.6 612 379.6Q617 376.6 621 378.6" stroke="${PAL.stone}" stroke-width=".7" fill="none" opacity=".4"/>`},
 hull(){const r=rng(1958),D=this.hullD;
  let s=`<ellipse cx="656" cy="442" rx="66" ry="5.5" fill="${PAL.ink0}" opacity=".55"/><clipPath id="bcHc"><path d="${D}"/></clipPath>`;
  s+=rim(D,PAL.ink2,.36,1.3)+`<g clip-path="url(#bcHc)"><path d="${D}" fill="${PAL.sea2}" opacity=".42"/><path d="${D}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".34"/>`;
  // old paint worn through to the wood in patches
  for(let i=0;i<12;i++){const x=608+r()*100,y=394+r()*42,w=5+r()*16,h=2+r()*3;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(w/2).toFixed(1)} ${(-h).toFixed(1)} ${w.toFixed(1)} ${(r()*2-1).toFixed(1)}q${(-w/2).toFixed(1)} ${(h*.8).toFixed(1)} ${(-w).toFixed(1)} 0z" fill="${PAL.bronzeDeep}" opacity=".75"/>`}
  // the strakes: planks running from the stem (bow, left) to the transom (right), tarred seams, a moonlit upper edge each
  for(let i=1;i<7;i++){const u=i/7,sx=626-29*u,sy=396+45*u,tx=711+4.6*u,ty=388+53*u,cy=(sy+ty)/2-7*(1-u)-2,d=`M${sx.toFixed(1)} ${sy.toFixed(1)}Q656 ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
   s+=`<path d="${d}" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".18" transform="translate(0 1.3)"/><path d="${d}" stroke="${PAL.ink0}" stroke-width="1.4" fill="none" opacity=".85"/>`}
  for(let i=0;i<8;i++){const x=630+r()*76,y=398+r()*38;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}v4.6" stroke="${PAL.ink0}" stroke-width="1.1" opacity=".6"/>`}
  // a sprung plank: a black gap between two strakes, one splinter lifting
  s+=`<path d="M636 421Q650 415.6 666 416.4L665 420Q650 419.6 637 424.6Z" fill="${PAL.ink0}"/><path d="M640 419.4Q652 415 664 415.4" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".4"/><path d="M660 416.6l9 -4 -6 5.4z" fill="${PAL.bronzeDeep}"/>`;
  // the transom (the shadow side), ink hatching, salt crust where the sea once reached it, a name half gone
  s+=`<path d="M703 388.6L711 388Q715 410 716 441H706Q707 412 703 388.6Z" fill="${PAL.ink0}" opacity=".75"/><rect x="664" y="380" width="60" height="66" fill="url(#aH)" opacity=".7"/><rect x="594" y="426" width="130" height="20" fill="url(#aX)" opacity=".5"/>`
   +`<rect x="594" y="418" width="130" height="26" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".6"/>`
   +`<text x="664" y="432" font-size="6" font-family="${FONT}" font-weight="700" letter-spacing=".6" fill="${PAL.paper}" opacity=".17" transform="rotate(-3 664 432)" textLength="26">ΣΥΡ 112</text></g>`;
  // the stem and the keel, black on top, silver along their spine; the stem post stands a little proud of the sand
  s+=`<path d="M598 441Q603 418 618 404Q630 393 650 389Q680 385 711 388" stroke="${PAL.ink0}" stroke-width="3.2" fill="none"/><path d="M599 438Q603 418 617.4 403.4Q629.4 392.4 650 388Q680 384 709 386.6" stroke="${PAL.moon}" stroke-width=".9" fill="none" opacity=".5"/>`
   +`<path d="M600 441l-5 -6 3 -1z" fill="${PAL.ink0}"/>`;
  // sand drifted against it (part of the occluder: it sorts with the hull)
  s+=`<path d="M588 447Q600 433 620 437Q642 441 660 439Q692 434 726 447Z" fill="${PAL.ink2}"/><path d="M588 447Q600 433 620 437Q642 441 660 439Q692 434 726 447Z" fill="${PAL.sand}" opacity=".44"/>`
   +`<path d="M594 441Q606 432.6 620 436.6Q644 441 664 438.4Q690 434.4 716 441" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".2"/>`;
  return s},
 brock(){const D=this.brockD;
  return rim(D,PAL.ink1,.34,1.2)+`<path d="${D}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".34"/>`
   +`<path d="M520 470Q546 476 560 490Q566 498 570 504H520Z" fill="url(#aH)" opacity=".9"/><path d="M460 504Q470 488 486 484L500 504Z" fill="url(#aX)" opacity=".6"/>`
   +`<path d="M486 492Q500 484 516 490M530 480l4 10" stroke="${PAL.ink0}" stroke-width="1.6" fill="none" opacity=".8"/>`
   +`<path d="M472 487Q494 474 524 472" stroke="${PAL.moon}" stroke-width="1.4" fill="none" opacity=".5"/><path d="M500 476.5Q512 473.5 520 474" stroke="${PAL.salt}" stroke-width=".9" fill="none" opacity=".55"/><path d="M482 485l3 -1.6M538 478.6l3 1" stroke="${PAL.moon}" stroke-width=".8" opacity=".5"/>`
   +`<path d="M536 478Q552 484 560 496M544 480Q556 490 558 504" stroke="${PAL.ink0}" stroke-width="2.6" fill="none"/><path d="M536 478Q552 484 560 496" stroke="${PAL.patinaDk}" stroke-width="1.2" fill="none" opacity=".6"/>`
   +`<path d="M478 486Q490 478 504 478Q498 486 486 500M510 476Q522 474 530 478Q526 490 522 504M484 483Q488 492 480 504" stroke="${PAL.ink0}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M478 486Q490 478 504 478Q498 486 486 500M510 476Q522 474 530 478Q526 490 522 504" stroke="${PAL.patinaDk}" stroke-width="1.1" fill="none" opacity=".6"/>`
   +`<rect x="460" y="492" width="110" height="12" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".5"/>`}
};

/* ---------- Γ3γ: the sea cave, the same kit as the beach ----------
   Inside the cliff the beach looked up at. Its ONE light is the lantern in Aris's hand (js/render.js: the darkness sheet,
   the warm falloff, the shadows thrown away from it by the stalagmite, the boulder and Nikos, the drips glinting near it,
   its reflection in the tide pool). The art is therefore painted «as if lit»: stone that reads where the lantern reaches
   and sinks into the darkness everywhere else. The one contrast: the mouth on the right, where the night sea and a sliver
   of the moon are seen and a cold wedge of moonlight lies on the wet floor (exempt from the darkness: sc.mouth).
   Layers: outside — sky, moon, sea (base) | <!--far--> a far islet seen through the mouth (parallax ±4) | <!--sea--> the
   cave itself: slate walls with strata, ink hatching, salt and damp; the ceiling's overhang with seeded stalactites (the
   ones that drip: CV.drips); the floor of wet stone and sand, the tide pool, the drag mark from the sea to Lefteris.
   Occluders: the stalagmite (pillar, base 440) and a boulder at the camera (crock, base 520). Lefteris is one low, quiet,
   horizontal shape wrapped in a jacket: no face, no hands, no detail of a body (§5.5). */
const CV={
 fl:x=>404+4*Math.sin(x/97+.6)+2.5*Math.sin(x/41),                       // the foot of the walls: the floor begins here
 roof(x){let y=128+18*Math.sin(x/110+1)+9*Math.sin(x/37);if(x>560)y+=Math.min((x-560)*.6,70);return Math.min(y,x>700?200:999)},  // the overhang's lip
 trace(f,x0,x1,st=8){let d='';for(let x=x0;x<=x1+.01;x+=st)d+=(d?'L':'M')+x+' '+f(x).toFixed(1);return d},
 /* the mouth: a ragged arch, its edge broken into seeded teeth that hang black against the night (CV.mouthE: the edge) */
 mouthE:(()=>{const r=rng(5311),B=[[690,434],[688,404],[690,376],[694,350],[700,326],[707,304],[716,286],[727,270],[740,257],[754,247],[769,239],[786,233],[800,229],[812,227]],a=[];
  for(let i=0;i<B.length;i++){const [x,y]=B[i];a.push([+(x+(r()-.5)*5).toFixed(1),+(y+(r()-.5)*4).toFixed(1)]);
   if(i>3&&i<B.length-1&&r()>.35){const [nx,ny]=B[i+1],u=.3+r()*.4,tx=x+(nx-x)*u,ty=y+(ny-y)*u,L=(i>7?10:5)+r()*(i>7?20:8);   // a tooth hanging into the opening
    a.push([+(tx-1.5).toFixed(1),+(ty+1).toFixed(1)],[+(tx+1+(r()-.5)*3).toFixed(1),+(ty+L).toFixed(1)],[+(tx+3.5).toFixed(1),+(ty+1.4).toFixed(1)])}}
  return a})(),
 get mouthD(){return 'M'+this.mouthE.map(p=>p.join(' ')).join('L')+'V434Z'},
 wedge:[[700,430],[812,426],[812,500],[574,500],[606,472]],               // the moonlight lying on the floor, in from the mouth
 pool:{x:628,y:482,rx:66,ry:11},
 /* stalactites: [x, length, width]; the seven that drip are fixed (the pool's three above its water), the rest seeded */
 big:[[176,96,30],[262,74,24],[430,88,28],[520,70,22],[598,104,32],[646,84,26],[684,62,20]],
 tites(){const r=rng(733),a=this.big.map(b=>[...b,1]);
  for(let x=-6;x<800;x+=8+r()*22){if(a.some(b=>Math.abs(b[0]-x)<9))continue;const L=8+r()*(r()>.75?70:30);a.push([+x.toFixed(1),+L.toFixed(1),+(6+L*.3+r()*6).toFixed(1),0])}
  return a},
 /* drip points for render.js: [x, tip y, landing y, 1 = lands in the pool] */
 drips(){const P=this.pool;return this.big.map(([x,L])=>{const inP=Math.abs(x-P.x)<P.rx-6;
  return [x,+(this.roof(x)+L).toFixed(1),inP?P.y+(x%7)-3:+(this.fl(x)+(x<300?28:x<460?20:24)).toFixed(1),inP?1:0]})},
 out(){   // what is outside the mouth: the night sky, a sliver of the moon behind the arch, the sea under it
  const r=rng(919);let s=`<rect width="800" height="500" fill="${PAL.ink0}"/><rect x="672" y="200" width="140" height="136" fill="url(#gSky)"/>`;
  for(let i=0;i<14;i++)s+=`<circle cx="${(690+r()*118).toFixed(1)}" cy="${(214+r()*100).toFixed(1)}" r="${(.4+r()*.8).toFixed(1)}" fill="${PAL.moon}" opacity="${(.3+r()*.5).toFixed(2)}"/>`;
  s+=`<radialGradient id="cvHalo"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".34"/><stop offset=".4" stop-color="${PAL.moon}" stop-opacity=".08"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient>`
   +`<circle cx="742" cy="254" r="70" fill="url(#cvHalo)"/><circle cx="742" cy="254" r="13" fill="${PAL.moonDisc}"/><circle cx="738" cy="251" r="3" fill="${PAL.stone}" opacity=".5"/>`
   +`<rect x="672" y="330" width="140" height="104" fill="url(#gSea)"/><rect x="672" y="328" width="140" height="4" fill="${PAL.moon}" opacity=".08"/>`;
  // the moon's path on the sea, broken into dashes (the live shimmer goes over it: sc.mouth)
  for(let i=0;i<22;i++){const y=334+i*3.6,w=3+i*.9+r()*6;s+=`<rect x="${(742-w/2+(r()-.5)*(4+i*.8)).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(1+i*.04).toFixed(1)}" fill="${PAL.moon}" opacity="${(.34-i*.012).toFixed(2)}"/>`}
  return s},
 far(){const d='M748 332Q760 325 776 325Q790 322 806 327L814 332Z';return rim(d,PAL.ink2,.25,.8)+`<path d="${d}" fill="url(#aH)" opacity=".5"/>`},
 wall(){const r=rng(4471),W=`M-12 -12H812V500H-12Z${this.mouthD}`;
  let s=`<clipPath id="cvW"><path d="${W}" fill-rule="evenodd" clip-rule="evenodd"/></clipPath>`
   +`<linearGradient id="cvL" x1="0" x2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".62"/><stop offset=".55" stop-color="${PAL.ink0}" stop-opacity=".12"/><stop offset=".86" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity=".04"/></linearGradient>`
   +`<radialGradient id="cvJamb" cx="752" cy="330" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".16"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient>`;
  s+=`<path d="${W}" fill-rule="evenodd" fill="${PAL.slate}"/><g clip-path="url(#cvW)"><rect x="-12" y="-12" width="824" height="512" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".42"/>`;
  // the rock: a jumble of seeded slabs and bosses (irregular polygons), each pale on its upper lip and sinking into ink below,
  // the seams between them black; then thin broken bedding lines dipping towards the sea, and cracks
  s+=`<linearGradient id="cvMs" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${PAL.stone}" stop-opacity=".3"/><stop offset=".35" stop-color="${PAL.stone}" stop-opacity=".07"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".5"/></linearGradient>`;
  const slab=(cx,cy,w,h)=>{const n=7+((r()*4)|0),q=[];for(let k=0;k<n;k++){const a=k/n*6.283+(r()-.5)*.5,f=.72+r()*.36;q.push([cx+Math.cos(a)*w*f,cy+Math.sin(a)*h*f*(Math.sin(a)<0?.8:1.1)])}return q};
  let ms='',up='',dn='',tn=['','',''],rc='';const S=[];
  for(let i=0;i<120;i++){const w=10+Math.pow(r(),1.8)*70,h=w*(.35+r()*.4);S.push([-30+r()*860,30+r()*390,w,h])}
  S.sort((A,B)=>A[1]-B[1]);
  for(const [cx,cy,w,h] of S){const q=slab(cx,cy,w,h),d='M'+q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
   tn[(r()*3)|0]+=d;ms+=d;if(r()>.9)rc+=d;
   const top=q.filter(p=>p[1]<cy-h*.2),bot=q.filter(p=>p[1]>cy+h*.1);
   if(top.length>1)up+='M'+top.sort((A,B)=>A[0]-B[0]).map(p=>p[0].toFixed(1)+' '+(p[1]+.8).toFixed(1)).join('L');
   if(bot.length>1)dn+='M'+bot.sort((A,B)=>A[0]-B[0]).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')}
  s+=`<path d="${tn[0]}" fill="${PAL.ink3}" opacity=".7"/><path d="${tn[1]}" fill="${PAL.stoneDk}" opacity=".3"/><path d="${tn[2]}" fill="${PAL.ink2}" opacity=".8"/>`
   +`<path d="${ms}" fill="url(#cvMs)"/><path d="${dn}" fill="none" stroke="${PAL.ink0}" stroke-width="6" opacity=".22" stroke-linejoin="round" stroke-linecap="round" transform="translate(0 2)"/><path d="${dn}" fill="none" stroke="${PAL.ink0}" stroke-width="1.6" opacity=".6" stroke-linejoin="round" stroke-linecap="round"/><path d="${ms}" fill="none" stroke="${PAL.ink0}" stroke-width=".7" opacity=".35"/>`
   +`<path d="${up}" stroke="${PAL.slateVein}" stroke-width="1" fill="none" opacity=".45" stroke-linejoin="round"/><path d="${rc}" fill="${PAL.ink0}" opacity=".55"/>`;
  let st='';
  for(let y=56;y<404;y+=12+r()*16){let x=-14;while(x<820){const l=20+r()*70,yy=y+(x-400)*.07+(r()-.5)*4;if(r()>.35)st+=`M${x.toFixed(1)} ${yy.toFixed(1)}q${(l/2).toFixed(1)} ${((r()-.5)*4).toFixed(1)} ${l.toFixed(1)} ${(l*.07).toFixed(1)}`;x+=l+4+r()*30}}
  s+=`<path d="${st}" stroke="${PAL.ink0}" stroke-width="1.1" fill="none" opacity=".45"/><path d="${st}" stroke="${PAL.slateVein}" stroke-width=".5" fill="none" opacity=".18" transform="translate(0 1.2)"/>`;
  let ck='';for(let i=0;i<10;i++){let x=r()*800,y=60+r()*300,d=`M${x.toFixed(1)} ${y.toFixed(1)}`;for(let j=0;j<5;j++){x+=(r()-.5)*14;y+=8+r()*16;d+=`L${x.toFixed(1)} ${y.toFixed(1)}`;if(r()>.7)ck+=`M${x.toFixed(1)} ${y.toFixed(1)}l${((r()-.5)*16).toFixed(1)} ${(4+r()*8).toFixed(1)}`}ck+=d}
  s+=`<path d="${ck}" stroke="${PAL.ink0}" stroke-width="1.2" fill="none" opacity=".5"/>`;
  // damp: dark seeps running down from the strata, wet gloss along a few of them (more towards the mouth)
  let sp='',gl='';
  for(let i=0;i<40;i++){const x=r()<.4?520+r()*190:r()*700,y=90+r()*220,L=40+r()*150;let d=`M${x.toFixed(1)} ${y.toFixed(1)}`;
   for(let j=1;j<=5;j++)d+=`L${(x+(r()-.5)*5).toFixed(1)} ${(y+L*j/5).toFixed(1)}`;sp+=d;if(r()>.55)gl+=d}
  s+=`<path d="${sp}" stroke="${PAL.ink0}" stroke-width="3.2" fill="none" opacity=".34" stroke-linecap="round"/><path d="${sp}" stroke="${PAL.sea2}" stroke-width="1.2" fill="none" opacity=".22"/><path d="${gl}" stroke="${PAL.moonDk}" stroke-width=".6" fill="none" opacity=".18" transform="translate(-1 0)"/>`;
  // salt crust low on the walls (the sea comes in here at high tide) and on the jamb of the mouth
  s+=`<rect x="-12" y="330" width="824" height="84" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".42"/><rect x="650" y="220" width="70" height="214" fill="url(#aSaltUp)" filter="url(#aSalt)" opacity=".3"/>`
   +`<path d="${this.trace(x=>this.fl(x)-26,-12,812,12)}" stroke="${PAL.salt}" stroke-width=".8" fill="none" opacity=".12"/>`;
  // ink: hatching over everything, cross-hatched deep on the side away from the mouth; the jamb catches the moon
  s+=`<rect x="-12" y="-12" width="824" height="512" fill="url(#aH)" opacity=".42"/><rect x="-12" y="-12" width="330" height="512" fill="url(#aX)" opacity=".5"/>`
   +`<rect x="-12" y="-12" width="824" height="512" fill="url(#cvL)"/><rect x="560" y="180" width="252" height="260" fill="url(#cvJamb)"/></g>`;
  // the arch of the mouth: a band of rock in shadow around the hole, its inner edge silver (backlit by the night outside)
  s+=`<path d="${this.mouthD}" fill="none" stroke="${PAL.ink0}" stroke-width="16" opacity=".55" clip-path="url(#cvW)"/>`
   +`<path d="M${this.mouthE.map(p=>p.join(' ')).join('L')}" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".34" stroke-linejoin="bevel" transform="translate(.5 .3)"/>`
   +`<path d="M696 420Q694 380 702 346M712 300Q722 280 734 266" stroke="${PAL.salt}" stroke-width=".8" fill="none" opacity=".3" transform="translate(-2 0)"/>`;
  return s},
 ceiling(){const r=rng(6203),R=x=>this.roof(x),D=`M-12 -12H812V${R(812).toFixed(1)}`+Array.from({length:103},(_,i)=>{const x=804-i*8;return `L${x} ${R(x).toFixed(1)}`}).join('')+'Z';
  let s=`<linearGradient id="cvTt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".72"/><stop offset=".7" stop-color="${PAL.ink0}" stop-opacity=".1"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".45"/></linearGradient>`;
  s+=`<path d="${D}" fill="${PAL.ink1}" opacity=".62"/><path d="${D}" fill="url(#aX)" opacity=".6"/><path d="${this.trace(R,-12,812)}" stroke="${PAL.slateVein}" stroke-width="1" fill="none" opacity=".3" transform="translate(0 .8)"/>`;
  // the stalactites: hung from the lip, ringed by the years of dripping, a salt bead at each tip
  let body='',sil='',rings='',lp='',mr='',beads='',lit='';
  for(const [x,L,w] of this.tites()){const y=R(x)-3,dx=(r()-.5)*w*.3,tip=y+L+3,d=`M${(x-w/2).toFixed(1)} ${y.toFixed(1)}Q${(x-w*.22).toFixed(1)} ${(y+L*.55).toFixed(1)} ${(x+dx).toFixed(1)} ${tip.toFixed(1)}Q${(x+w*.28).toFixed(1)} ${(y+L*.5).toFixed(1)} ${(x+w/2).toFixed(1)} ${y.toFixed(1)}Z`;
   if(x>692)sil+=d;else body+=d;
   lp+=`M${(x-w/2+.6).toFixed(1)} ${(y+1).toFixed(1)}Q${(x-w*.2).toFixed(1)} ${(y+L*.55).toFixed(1)} ${(x+dx).toFixed(1)} ${(tip-1).toFixed(1)}`;
   lit+=`M${(x-w/2+1).toFixed(1)} ${y.toFixed(1)}Q${(x-w*.22+1).toFixed(1)} ${(y+L*.55).toFixed(1)} ${(x+dx).toFixed(1)} ${(tip-2).toFixed(1)}Q${(x-w*.05).toFixed(1)} ${(y+L*.5).toFixed(1)} ${(x-w*.12).toFixed(1)} ${y.toFixed(1)}Z`;
   if(x>560)mr+=`M${(x+w/2-.6).toFixed(1)} ${(y+2).toFixed(1)}Q${(x+w*.26).toFixed(1)} ${(y+L*.5).toFixed(1)} ${(x+dx+.4).toFixed(1)} ${(tip-2).toFixed(1)}`;
   for(let k=1;k<=Math.min(4,L/14);k++){const yy=y+L*k/5,hw=w/2*(1-k/5.4);rings+=`M${(x+dx*k/5-hw).toFixed(1)} ${yy.toFixed(1)}q${hw.toFixed(1)} ${(1.6).toFixed(1)} ${(hw*2).toFixed(1)} 0`}
   if(L>20)beads+=`<ellipse cx="${(x+dx).toFixed(1)}" cy="${(tip+.4).toFixed(1)}" rx=".9" ry="1.3" fill="${PAL.lime}" opacity=".45"/>`}
  s+=`<path d="${body}" fill="${PAL.ink0}" opacity=".6" transform="translate(2.4 1.6)"/><path d="${body}" fill="${PAL.slate}"/><path d="${body}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".5"/><path d="${body}" fill="url(#cvTt)"/><path d="${body}" fill="url(#aH)" opacity=".7"/>`
   +`<path d="${body}" fill="none" stroke="${PAL.ink0}" stroke-width="1" opacity=".7"/>`
   +`<path d="${lit}" fill="${PAL.stone}" opacity=".26"/><path d="${sil}" fill="${PAL.ink1}"/><path d="${rings}" stroke="${PAL.ink0}" stroke-width="1" fill="none" opacity=".55"/>`
   +`<path d="${lp}" stroke="${PAL.slateVein}" stroke-width=".8" fill="none" opacity=".38"/><path d="${mr}" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".3"/>${beads}`;
  return s},
 floor(){const r=rng(2287),F=x=>this.fl(x),P=this.pool,D=this.trace(F,-12,812)+'L812 500H-12Z';
  let s=`<linearGradient id="cvFl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".35"/><stop offset=".18" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset=".7" stop-color="${PAL.ink0}" stop-opacity=".18"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".66"/></linearGradient>`
   +`<linearGradient id="cvMw" x1="1" y1="0" x2="0" y2=".6"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".2"/><stop offset=".6" stop-color="${PAL.moon}" stop-opacity=".06"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></linearGradient>`
   +`<radialGradient id="cvPool" cx=".72" cy=".35" r=".8"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".16"/><stop offset=".6" stop-color="${PAL.sea2}" stop-opacity=".12"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".3"/></radialGradient>`;
  // wet sand and stone: ink under a wash of sand, the stone grain, darker at the wall's foot and towards us
  s+=`<path d="${D}" fill="${PAL.ink2}"/><path d="${D}" fill="${PAL.sand}" opacity=".42"/><path d="${D}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".24"/>`
   +`<path d="${this.trace(F,-12,812)}" stroke="${PAL.ink0}" stroke-width="5" fill="none" opacity=".55"/>`;
  // wet patches holding a little light, ripples of sand left by the tide
  let wp='',rp='';
  for(let i=0;i<18;i++){const x=r()*800,y=F(x)+8+r()*70,w=14+r()*50;if(Math.abs(x-P.x)<P.rx+20&&y>P.y-20)continue;wp+=`M${x.toFixed(1)} ${y.toFixed(1)}q${(w/2).toFixed(1)} ${(-2-r()*2).toFixed(1)} ${w.toFixed(1)} 0q${(-w/2).toFixed(1)} ${(2+r()*2).toFixed(1)} ${(-w).toFixed(1)} 0z`}
  for(let y=422;y<500;y+=5+(y-420)*.09){let x=-10-r()*30;while(x<812){const w=20+r()*40;if(!(Math.abs(x+w/2-P.x)<P.rx+10&&Math.abs(y-P.y)<P.ry+6))rp+=`M${x.toFixed(1)} ${(y+(r()-.5)*2).toFixed(1)}q${(w/2).toFixed(1)} -1.4 ${w.toFixed(1)} 0`;x+=w+6+r()*22}}
  s+=`<path d="${rp}" stroke="${PAL.ink0}" stroke-width="1" fill="none" opacity=".4"/><path d="${rp}" stroke="${PAL.stone}" stroke-width=".5" fill="none" opacity=".08" transform="translate(0 -1)"/>`
   +`<path d="${wp}" fill="${PAL.sea1}" opacity=".55"/><path d="${wp}" fill="none" stroke="${PAL.moonDk}" stroke-width=".5" opacity=".16"/>`;
  // the moonlight lying on the floor, in from the mouth (render.js lifts the darkness here: sc.mouth.wedge)
  s+=`<path d="M${this.wedge.map(p=>p.join(' ')).join('L')}Z" fill="url(#cvMw)"/>`;
  // the drag mark from the sea to where Lefteris lies, and the small bare feet that walked beside it
  let g1='',g2='';for(let i=0;i<=20;i++){const u=i/20,x=800+(588-800)*u,y=446+(464-446)*u+Math.sin(u*14)*1.4;g1+=(i?'L':'M')+x.toFixed(1)+' '+(y-3).toFixed(1);g2+=(i?'L':'M')+(x+1).toFixed(1)+' '+(y+3.2+Math.sin(u*23)*.7).toFixed(1)}
  s+=`<path d="${g1}${g2}" stroke="${PAL.ink0}" stroke-width="2.4" fill="none" opacity=".45" stroke-linejoin="round"/><path d="${g1}" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".14" transform="translate(0 -1.2)"/>`;
  for(let i=0;i<7;i++){const u=(i+.5)/7,x=790+(600-790)*u,y=440+(456-440)*u+(i%2?5:-1),k=.8+(y-430)*.01;
   s+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(3.4*k).toFixed(1)}" ry="${(1.4*k).toFixed(1)}" fill="${PAL.ink0}" opacity=".6"/><ellipse cx="${(x-4*k).toFixed(1)}" cy="${y.toFixed(1)}" rx="${(1.5*k).toFixed(1)}" ry="${(1.1*k).toFixed(1)}" fill="${PAL.ink0}" opacity=".55"/>`}
  // seaweed and salt where the sea comes in over the threshold
  let wd='';for(let i=0;i<26;i++){const x=694+r()*116,y=F(x)+4+r()*14,n=2+((r()*3)|0);for(let j=0;j<n;j++){const l=5+r()*12,a=(r()-.5)*.6;wd+=`M${x.toFixed(1)} ${y.toFixed(1)}q${(l/2).toFixed(1)} ${((r()-.5)*5).toFixed(1)} ${(l*Math.cos(a)).toFixed(1)} ${(l*Math.sin(a)).toFixed(1)}`}}
  s+=`<path d="${wd}" stroke="${PAL.ink0}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><path d="${wd}" stroke="${PAL.patinaDk}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".45"/>`;
  // stones in perspective, wet on top
  for(let i=0;i<70;i++){const x=r()*800,y=F(x)+5+r()*(498-F(x)),q=.45+(y-404)/90,rx=(2.6+r()*8)*q,ry=rx*(.3+r()*.12);
   if(((x-P.x)/(P.rx+rx+4))**2+((y-P.y)/(P.ry+ry+4))**2<1)continue;
   s+=`<ellipse cx="${x.toFixed(1)}" cy="${(y+ry*.4).toFixed(1)}" rx="${(rx*1.05).toFixed(1)}" ry="${(ry*.9).toFixed(1)}" fill="${PAL.ink0}" opacity=".55"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${PAL.slate}"/>`
    +`<path d="M${(x-rx*.7).toFixed(1)} ${(y-ry*.45).toFixed(1)}q${(rx*.6).toFixed(1)} ${(-ry*.5).toFixed(1)} ${(rx*1.2).toFixed(1)} 0" stroke="${PAL.slateVein}" stroke-width=".7" fill="none" opacity=".5"/>`}
  // a broken oar from the «Γαλήνη», thrown down by the wall
  s+=`<g transform="rotate(-7 236 432)"><path d="M196 430H262V434H196Z" fill="${PAL.bronzeDeep}"/><path d="M196 430.4H262" stroke="${PAL.gold}" stroke-width=".6" opacity=".3"/><path d="M172 427Q186 425 198 429V435Q186 439 172 436Z" fill="${PAL.bronzeDeep}"/><path d="M172 427Q186 425 198 429" stroke="${PAL.gold}" stroke-width=".6" fill="none" opacity=".25"/><path d="M262 429l4 2 -3 1 4 2 -5 0z" fill="${PAL.bronzeDeep}"/><path d="M174 432h20" stroke="${PAL.sea3}" stroke-width="2" opacity=".3"/></g>`
   +`<ellipse cx="226" cy="438" rx="44" ry="3" fill="${PAL.ink0}" opacity=".4"/>`;
  // the tide pool: black water in a ring of wet stones (its live reflections: sc.pool)
  const E=`<ellipse cx="${P.x}" cy="${P.y}" rx="${P.rx}" ry="${P.ry}"`;
  s+=`${E} fill="${PAL.ink0}"/>${E} fill="${PAL.sea1}" opacity=".8"/>${E} fill="url(#cvPool)"/>${E} fill="none" stroke="${PAL.ink0}" stroke-width="3.4" opacity=".7"/>`
   +`<path d="M${P.x-P.rx+4} ${P.y-2}Q${P.x} ${P.y-P.ry-2.4} ${P.x+P.rx-4} ${P.y-2}" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".3"/>`;
  for(let i=0;i<16;i++){const a=i/16*6.283+r()*.3,x=P.x+Math.cos(a)*(P.rx+2),y=P.y+Math.sin(a)*(P.ry+1.5),rx=2.4+r()*3.6;
   s+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx*.42).toFixed(1)}" fill="${PAL.slate}"/><path d="M${(x-rx*.6).toFixed(1)} ${(y-rx*.2).toFixed(1)}h${(rx*1.1).toFixed(1)}" stroke="${PAL.moon}" stroke-width=".5" opacity=".3"/>`}
  s+=`<path d="${D}" fill="url(#cvFl)"/><path d="${D}" fill="url(#aH)" opacity=".3"/>`;
  return s},
 pillarM:(()=>{const B='M634 442Q640 424 646 410Q652 396 651 384Q655 372 662 366Q666 356 673 351Q682 347 684 357Q687 370 683 384Q690 398 692 414Q696 430 702 442Z';
  const r=rng(667);let rings='';for(let y=362;y<436;y+=9+r()*9){const k=(y-350)/92,x0=650-k*6+r()*4,x1=682+k*10-r()*4,m=x0+(x1-x0)*(.3+r()*.4);rings+=`M${x0.toFixed(1)} ${(y+r()*2).toFixed(1)}Q${m.toFixed(1)} ${(y+2+r()*2.4).toFixed(1)} ${x1.toFixed(1)} ${(y-1+r()*2).toFixed(1)}`}
  return `<ellipse cx="666" cy="443" rx="38" ry="4.5" fill="${PAL.ink0}" opacity=".42"/>`
   +`<path d="${B}" fill="${PAL.slate}"/><path d="${B}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".5"/>`
   +`<path d="${rings}" stroke="${PAL.ink0}" stroke-width="1.3" fill="none" opacity=".6"/><path d="${rings}" stroke="${PAL.slateVein}" stroke-width=".6" fill="none" opacity=".35" transform="translate(0 1.3)"/>`
   +`<path d="M676 352Q687 372 684 386Q692 400 694 418Q697 432 702 442H676Z" fill="url(#aH)" opacity=".9"/><path d="M680 360Q689 380 686 390Q694 404 696 424Q698 434 702 442H684Z" fill="${PAL.ink0}" opacity=".5"/>`
   +`<path d="M651 384Q655 372 662 366Q666 356 673 351" stroke="${PAL.slateVein}" stroke-width="1.4" fill="none" opacity=".55"/><path d="M648 404Q646 420 642 434" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".2"/>`
   +`<path d="M684 357Q687 370 683 384Q690 398 692 414Q696 430 702 442" stroke="${PAL.moon}" stroke-width=".9" fill="none" opacity=".34"/>`
   +`<ellipse cx="674" cy="350.5" rx="2.2" ry="1.2" fill="${PAL.lime}" opacity=".35"/>`
   +`<path d="M626 446Q644 432 664 436Q684 430 706 446Z" fill="${PAL.ink2}"/><path d="M626 446Q644 432 664 436Q684 430 706 446Z" fill="${PAL.sand}" opacity=".3"/><path d="M632 441Q646 434 662 437" stroke="${PAL.slateVein}" stroke-width=".6" fill="none" opacity=".35"/>`})(),
 crockM:(()=>{const B='M106 504Q114 482 136 473Q156 462 184 465Q204 455 228 465Q250 474 262 504Z';
  return `<path d="${B}" fill="${PAL.ink1}"/><path d="${B}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".22"/>`
   +`<path d="M184 465Q204 455 228 465Q250 474 262 504H200Q206 482 184 465Z" fill="url(#aX)" opacity=".8"/><path d="${B}" fill="url(#aH)" opacity=".6"/>`
   +`<path d="M118 488Q140 470 166 466M186 466Q206 456 228 466" stroke="${PAL.slateVein}" stroke-width="1.1" fill="none" opacity=".4"/><path d="M150 482Q170 476 194 480M214 474l6 18" stroke="${PAL.ink0}" stroke-width="1.6" fill="none" opacity=".7"/>`
   +`<path d="M226 467Q244 476 254 494" stroke="${PAL.sea2}" stroke-width="1.6" fill="none" opacity=".45"/><rect x="104" y="490" width="160" height="14" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".35"/>`})()
};

/* ---------- Ε1: inside the store on the cape — ΑΡΓΟΣ's servers, Markos's wall, the hatch nobody opens ----------
   A cramped timber shed on a rubble plinth, under a pitched roof (one-point perspective, VP 400,250; the back wall is the
   plane k=1, p(X,Y,k) carries a point of it towards the camera). On the back wall, three cheap black server racks — their red
   LEDs, in pairs like eyes, blink live (sc.leds, js/render.js) in a rhythm that never changes; above them the plywood board
   with Markos's notes, lit from below by the racks' red breath (sc.red). At the back right, a steel floor hatch with a magnetic
   lock (its LED is the live sc.eye): it opens only for ΑΡΓΟΣ (Ε4 starts there — nothing behind it is shown here). Left, the
   open door: the cape's moonlight falls in through it (sc.shaft, with dust; while the lamp burns the beam sweeps past the
   doorway every 8 s). Occluders: the battery cabinet standing on the floor (ups, base 452: Aris walks behind and in front of it)
   and a wooden cable drum at the camera (drum, base 520). Everything here is front layer (no parallax). */
const ST={
 p(X,Y,k){return [400+k*(X-400),250+k*(Y-250)]},
 gy(x){return x<400?214-(x-90)*64/310:150+(x-400)*64/310},     // the top of the back wall: the gable under the roof
 f:n=>n.toFixed(1),
 wallD:'M90 402V214L400 150L710 214V402Z',
 doorA:'M65 288L65 414L3 445L3 295Z',                           // the doorway in the left wall (the cape's night beyond)
 hatchQ(){const a=this.p(585,402,1.02),b=this.p(685,402,1.02),c=this.p(685,402,1.16),d=this.p(585,402,1.16);return [a,b,c,d]},
 /* the night beyond the door: moonlit cape, a strip of sea, the lighthouse's foot in the dark */
 outside(){const lt=beamOn();
  return `<linearGradient id="stOut" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink1}"/><stop offset=".55" stop-color="${PAL.sea0}"/><stop offset="1" stop-color="${PAL.ink0}"/></linearGradient>`
   +`<path d="${this.doorA}" fill="url(#stOut)"/>`
   +`<path d="M3 360L65 352V364L3 374Z" fill="${PAL.sea2}" opacity=".55"/><path d="M3 362L65 354" stroke="${PAL.moon}" stroke-width=".8" opacity=".45"/>`
   +`<path d="M3 384Q30 372 65 376V414L3 445Z" fill="${PAL.ink1}"/><path d="M3 385Q30 373 65 377" stroke="${PAL.moonDk}" stroke-width=".9" fill="none" opacity=".5"/>`
   +`<path d="M14 384L20 300H32L36 378Z" fill="${PAL.ink2}"/><path d="M20.4 300L14.6 382" stroke="${PAL.moon}" stroke-width=".8" opacity=".4"/>`   // the tower's foot, close by
   +(lt?`<path d="M3 296L65 289V320L3 332Z" fill="${PAL.lamp}" opacity=".07"/>`:'')},
 /* the back wall: a rubble plinth, then upright boards to the gable; seams, a few cracks where the moon gets in */
 back(){const r=rng(2026);let s=`<path d="${this.wallD}" fill="${PAL.ink2}"/>`;
  // boards
  let x=90;const slits=[];
  while(x<710){const w=Math.min(710-x,21+r()*9),x2=x+w,c=[PAL.ink3,PAL.bronzeDeep,PAL.ink2,PAL.ink3,PAL.slate][(r()*5)|0];
   s+=`<path d="M${this.f(x)} 362V${this.f(this.gy(x))}L${this.f(x2)} ${this.f(this.gy(x2))}V362Z" fill="${c}" opacity="${(.45+r()*.4).toFixed(2)}"/>`;
   for(let g=0;g<3;g++){const gx=x+2+r()*(w-4),y0=this.gy(gx)+4+r()*40,y1=y0+30+r()*90;s+=`<path d="M${this.f(gx)} ${this.f(y0)}Q${this.f(gx+1.4)} ${this.f((y0+y1)/2)} ${this.f(gx-.4)} ${this.f(Math.min(360,y1))}" stroke="${PAL.ink0}" stroke-width=".6" fill="none" opacity=".45"/>`}
   s+=`<path d="M${this.f(x2)} ${this.f(this.gy(x2))}V362" stroke="${PAL.ink0}" stroke-width="1.6" opacity=".85"/>`;
   if(r()>.72)slits.push([x2,this.gy(x2)+6+r()*30,40+r()*80]);
   for(const ny of [236,300,348])if(ny>this.gy(x+w/2)+6)s+=`<circle cx="${this.f(x+w/2)}" cy="${ny+(r()-.5)*3}" r=".9" fill="${PAL.stoneDk}" opacity=".5"/>`;
   x=x2}
  // moonlight through the gaps between the boards (thin, broken, the brightest lines on the wall)
  for(const [sx,y0,l] of slits){s+=`<path d="M${this.f(sx)} ${this.f(y0)}V${this.f(Math.min(358,y0+l))}" stroke="${PAL.moon}" stroke-width=".8" opacity=".34" stroke-dasharray="${(6+r()*14).toFixed(0)} ${(2+r()*5).toFixed(0)}"/>`}
  // the rubble plinth
  for(let row=0;row<3;row++){let xx=90-r()*14;const y=364+row*13;
   while(xx<710){const w=16+r()*22;s+=`<rect x="${this.f(Math.max(90,xx))}" y="${this.f(y+(r()-.5)*2)}" width="${this.f(Math.min(w-2,710-Math.max(90,xx)))}" height="${this.f(10+r()*3)}" rx="3" fill="${[PAL.ink3,PAL.slate,PAL.stoneDk,PAL.ink2][(r()*4)|0]}" opacity="${(.4+r()*.4).toFixed(2)}"/>`;xx+=w}}
  s+=`<rect x="90" y="362" width="620" height="40" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".22"/><path d="M90 362H710" stroke="${PAL.ink0}" stroke-width="2.4" opacity=".8"/>`
   +`<rect x="90" y="378" width="620" height="24" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".25"/>`;
  // darkness: the top lost under the roof, the corners hatched
  s+=`<linearGradient id="stTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".9"/><stop offset=".45" stop-color="${PAL.ink0}" stop-opacity=".35"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".2"/></linearGradient>`
   +`<path d="${this.wallD}" fill="url(#stTop)"/><path d="M90 402V214L240 183V402Z" fill="url(#aH)" opacity=".55"/><path d="M560 402V183L710 214V402Z" fill="url(#aH)" opacity=".5"/>`;
  return s},
 /* the roof: two timber planes meeting at the ridge, rafters running to us, purlins; a dead bulb on a wire */
 roof(){const r=rng(77);let s='';
  const L=`M90 214L400 150L400 -10H-10V202Z`,R=`M710 214L400 150L400 -10H810V202Z`;
  s+=`<path d="${L}" fill="${PAL.ink1}"/><path d="${R}" fill="${PAL.ink1}"/>`;
  // boards of the roof (lines through the vanishing point)
  for(let i=0;i<=16;i++){const u=i/16;for(const side of [-1,1]){const X=side<0?90+u*310:710-u*310,Y=side<0?214-u*64:214-u*64,k=(Y-250)?(-10-250)/(Y-250):3,e=this.p(X,Y,Math.min(3,k));
    s+=`<path d="M${this.f(X)} ${this.f(Y)}L${this.f(e[0])} ${this.f(e[1])}" stroke="${PAL.ink0}" stroke-width="${i%4?.7:2.6}" opacity="${i%4?.5:.9}"/>`}}
  // purlins (beams across the roof at depths k)
  for(const k of [1.18,1.45,1.85]){const a=this.p(90,214,k),b=this.p(400,150,k),c=this.p(710,214,k);
   s+=`<path d="M${this.f(a[0])} ${this.f(a[1])}L${this.f(b[0])} ${this.f(b[1])}L${this.f(c[0])} ${this.f(c[1])}" stroke="${PAL.ink0}" stroke-width="${(5*k).toFixed(1)}" fill="none"/>`
    +`<path d="M${this.f(a[0])} ${this.f(a[1]+2.6*k)}L${this.f(b[0])} ${this.f(b[1]+2.6*k)}L${this.f(c[0])} ${this.f(c[1]+2.6*k)}" stroke="${PAL.bronzeDeep}" stroke-width="${(1.6*k).toFixed(1)}" fill="none" opacity=".7"/>`}
  s+=`<path d="M400 150V-10" stroke="${PAL.ink0}" stroke-width="7"/><path d="M398 150V-10" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".18"/>`;
  s+=`<path d="${L}" fill="url(#aX)" opacity=".55"/><path d="${R}" fill="url(#aX)" opacity=".55"/>`;
  // the tin over the boards has rusted through in places: pinpricks of moonlight, like a sky that has been nailed shut
  for(let i=0;i<26;i++){const x=20+r()*760,y=6+r()*150;if(y>this.gy(x)-14)continue;s+=`<circle cx="${this.f(x)}" cy="${this.f(y)}" r="${(.5+r()*.8).toFixed(1)}" fill="${PAL.moon}" opacity="${(.25+r()*.45).toFixed(2)}"/>`}
  // the gable edge: where the roof meets the back wall
  s+=`<path d="M90 214L400 150L710 214" stroke="${PAL.ink0}" stroke-width="4" fill="none"/>`;
  return s},
 /* the cable tray along the ridge: ΑΡΓΟΣ's nerves gathered and led down over the board to the racks; a dead bulb on its flex */
 cables(){let s='';
  // ΑΡΓΟΣ's nerves: fat bundles out of the racks' tops, up the wall at both ends of the notes and into the dark of the roof
  for(const [x0,dir] of [[236,-1],[564,1]])for(let i=0;i<4;i++){const x=x0+dir*i*3.4,top=this.gy(x)-4;
   s+=`<path d="M${this.f(x)} 272V${this.f(top)}L${this.f(x+dir*(40+i*6))} ${this.f(top-30)}" stroke="${PAL.ink0}" stroke-width="3.4" fill="none"/><path d="M${this.f(x-.8*dir)} 272V${this.f(top)}" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".28"/>`}
  for(const [x0,x1] of [[262,236],[538,564]])for(let i=0;i<3;i++)s+=`<path d="M${x0+i*4} 270Q${x0+i*4} 262 ${x1+(x1<300?-i*3.4:i*3.4)} 262" stroke="${PAL.ink0}" stroke-width="3" fill="none"/>`;
  // a bare bulb on its flex, dead: the light switch here belongs to the machine
  s+=`<path d="M300 171V232" stroke="${PAL.ink0}" stroke-width="1.2"/><rect x="297.5" y="232" width="5" height="6" fill="${PAL.ink3}"/><path d="M300 238m-5 4a5 6 0 1 0 10 0a5 6 0 1 0 -10 0" fill="${PAL.ink2}"/><path d="M297 240Q296 244 297.5 247" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".35"/>`;
  return s},
 /* the side walls: boards in perspective; the left one has the doorway (its frame catches the moon), the right one a broken board */
 sides(){const r=rng(415);let s='';
  const LW='M90 214V402L-10 451V202Z',RW='M710 214V402L810 451V202Z';
  s+=`<path d="${LW}" fill="${PAL.ink2}"/><path d="${RW}" fill="${PAL.ink2}"/>`;
  for(let i=0;i<8;i++){const k=1+i*.05,x=400+k*(90-400),xr=400+k*(710-400),yt=250+k*(214-250),yb=250+k*(402-250);
   s+=`<path d="M${this.f(x)} ${this.f(yt)}V${this.f(yb)}" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".7"/><path d="M${this.f(xr)} ${this.f(yt)}V${this.f(yb)}" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".7"/>`}
  s+=`<path d="${LW}" fill="${PAL.bronzeDeep}" opacity=".25"/><path d="${RW}" fill="${PAL.bronzeDeep}" opacity=".2"/><path d="${LW}" fill="url(#aX)" opacity=".7"/><path d="${RW}" fill="url(#aX)" opacity=".75"/>`;
  // the doorway: the night, then a timber frame lit on its inner edge
  s+=this.outside()
   +`<path d="M65 288V414" stroke="${PAL.ink0}" stroke-width="5"/><path d="M67.5 290V414" stroke="${PAL.moon}" stroke-width="1.2" opacity=".42"/>`
   +`<path d="M3 295L65 288" stroke="${PAL.ink0}" stroke-width="5"/><path d="M5 298.4L64 291.6" stroke="${PAL.moonDk}" stroke-width=".8" opacity=".35"/>`
   +`<path d="M3 445L65 414" stroke="${PAL.ink0}" stroke-width="3"/>`;
  // the steel door, swung in against the wall towards us, its padlock hanging open from the hasp
  s+=`<path d="M3 295L-10 297V452L3 445Z" fill="${PAL.slate}"/><path d="M2.4 297V444" stroke="${PAL.moonDk}" stroke-width=".8" opacity=".4"/>`;
  // the right wall: a broken board, a thin blade of moon
  s+=`<path d="M752 256L760 254V420L752 414Z" fill="${PAL.ink0}"/><path d="M754.5 262V412" stroke="${PAL.moon}" stroke-width="1" opacity=".3" stroke-dasharray="22 5 40 7 30 4"/>`;
  return s},
 /* the floor: wide boards running away from us, scuffed; a worn path from the door to the back right — somebody comes here often */
 floor(){const r=rng(3912);const D='M90 402H710L810 451V500H-10V451Z';let s=`<path d="${D}" fill="${PAL.bronzeDeep}"/><path d="${D}" fill="${PAL.ink1}" opacity=".6"/>`;
  for(let i=-13;i<=13;i++){const X=400+i*24,a=this.p(X,402,1),b=this.p(X,402,1.66),c=this.p(X+24,402,1.66),d=this.p(X+24,402,1);
   s+=`<path d="M${this.f(a[0])} ${this.f(a[1])}L${this.f(b[0])} ${this.f(b[1])}L${this.f(c[0])} ${this.f(c[1])}L${this.f(d[0])} ${this.f(d[1])}Z" fill="${[PAL.ink2,PAL.bronzeDeep,PAL.ink3,PAL.bronzeDk][(r()*4)|0]}" opacity="${(.16+r()*.2).toFixed(2)}"/>`
    +`<path d="M${this.f(a[0])} ${this.f(a[1])}L${this.f(b[0])} ${this.f(b[1])}" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".8"/>`;
   if(r()>.45){const k=1.06+r()*.5,e=this.p(X,402,k),g=this.p(X+24,402,k);s+=`<path d="M${this.f(e[0])} ${this.f(e[1])}L${this.f(g[0])} ${this.f(g[1])}" stroke="${PAL.ink0}" stroke-width="1" opacity=".7"/>`}}
  // the worn path: door → hatch (lighter, smoothed by feet), a few scuffs
  s+=`<path d="M20 448Q200 440 380 426Q500 416 600 410" stroke="${PAL.stone}" stroke-width="16" fill="none" opacity=".045" stroke-linecap="round"/>`;
  for(const [x,y] of [[170,436],[262,431],[350,425],[452,419],[548,414]])s+=`<ellipse cx="${x}" cy="${y}" rx="5" ry="1.4" fill="${PAL.ink0}" opacity=".45"/>`;
  s+=`<path d="${D}" fill="url(#aH)" opacity=".3"/><path d="${D}" fill="url(#aQuay)"/>`
   +`<linearGradient id="stFl" x1="0" x2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".55"/><stop offset=".3" stop-color="${PAL.ink0}" stop-opacity=".1"/><stop offset=".7" stop-color="${PAL.ink0}" stop-opacity=".15"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".8"/></linearGradient><path d="${D}" fill="url(#stFl)"/>`
   +`<rect x="-10" y="476" width="820" height="30" fill="url(#aX)" opacity=".6"/>`;
  // the cable to the tower: from the racks along the skirting and out under the door
  s+=`<path d="M244 404Q160 412 96 410Q60 420 30 440" stroke="${PAL.ink0}" stroke-width="3.6" fill="none"/><path d="M244 403Q160 411 96 409" stroke="${PAL.slateVein}" stroke-width=".6" fill="none" opacity=".35"/>`;
  return s},
 seams(){const out=[];for(let i=-13;i<=13;i++){const X=400+i*24,a=this.p(X,402,1),b=this.p(X,402,1.66);out.push([[+a[0].toFixed(1),+a[1].toFixed(1)],[+b[0].toFixed(1),+b[1].toFixed(1)]])}return out},
 /* the hatch: a steel plate let into the floor, hinged at the back, no handle, no keyhole; hazard paint worn to the metal */
 hatch(){const [a,b,c,d]=this.hatchQ(),P=q=>q.map(v=>this.f(v)).join(' ');const Q=`M${P(a)}L${P(b)}L${P(c)}L${P(d)}Z`;
  const m=(u,v)=>[a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v+((c[0]-d[0])-(b[0]-a[0]))*u*v,a[1]+(d[1]-a[1])*v];
  if(S&&S.f&&S.f.hatchOpen)return this.hatchOpen(a,b,c,d,P,Q);   // Ε4: the plate stands up on its hinges; cold light from below
  let s=`<path d="M${P([a[0]-3,a[1]-1.5])}L${P([b[0]+3,b[1]-1.5])}L${P([c[0]+4,c[1]+2])}L${P([d[0]-4,d[1]+2])}Z" fill="${PAL.ink0}"/>`
   +`<path d="${Q}" fill="${PAL.slate}"/><path d="${Q}" fill="${PAL.slateVein}" filter="url(#aStone)" opacity=".25"/>`;
  // diamond tread
  for(let v=.12;v<.95;v+=.16)for(let u=.06;u<.96;u+=.07){const q=m(u+(Math.round(v*6.25)%2)*.035,v);s+=`<path d="M${this.f(q[0]-1.6)} ${this.f(q[1])}l3.2 -.9" stroke="${PAL.ink0}" stroke-width=".9" opacity=".6"/>`}
  // worn hazard bands along the front edge (bronze and ink, never bright)
  for(let u=0;u<1;u+=.08){const p0=m(u,.84),p1=m(u+.04,.84),p2=m(u+.055,1),p3=m(u+.015,1);s+=`<path d="M${P(p0)}L${P(p1)}L${P(p2)}L${P(p3)}Z" fill="${PAL.bronzeDk}" opacity=".45"/>`}
  // hinges at the back, the stencil
  for(const u of [.18,.82]){const h=m(u,0);s+=`<rect x="${this.f(h[0]-7)}" y="${this.f(h[1]-2.5)}" width="14" height="4.5" rx="1" fill="${PAL.ink1}"/><path d="M${this.f(h[0]-6)} ${this.f(h[1]-2.4)}h12" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".4"/>`}
  const t=m(.5,.5);s+=`<text x="${this.f(t[0])}" y="${this.f(t[1]+2)}" font-size="7" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".28" letter-spacing="1">Β-1</text>`;
  s+=`<path d="M${P(a)}L${P(b)}" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".3"/>`;
  // the magnetic lock on the wall above it: a grey box, a label, a conduit down into the floor at the hatch's back edge
  s+=`<path d="M650 350V402" stroke="${PAL.ink0}" stroke-width="3.2"/><path d="M649 350V402" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".35"/>`
   +`<rect x="632" y="318" width="38" height="32" rx="1.5" fill="${PAL.slate}"/><rect x="632" y="318" width="38" height="32" rx="1.5" fill="${PAL.stoneDk}" opacity=".3"/><path d="M632.6 349V318.6H669" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".4"/>`
   +`<circle cx="651" cy="328" r="3.2" fill="${PAL.ink0}"/><circle cx="651" cy="328" r="2" fill="${PAL.argosDeep}"/>`
   +`<rect x="636" y="337" width="30" height="7" fill="${PAL.paper}" opacity=".32"/><text x="651" y="342.4" font-size="4.6" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}" opacity=".8" textLength="27" lengthAdjust="spacingAndGlyphs">ΑΣΦΑΛΙΣΗ: ΑΡΓΟΣ</text>`;
  return s},
 /* Ε4: the hatch open — a black square in the floor breathing cold air, the top rungs of a steel ladder, the lid stood up on its
    hinges against the back; the maglock's box dark, its conduit cut (when the line was cut at the batteries) */
 hatchOpen(a,b,c,d,P,Q){const lift=46;
  let s=`<path d="M${P([a[0]-3,a[1]-1.5])}L${P([b[0]+3,b[1]-1.5])}L${P([c[0]+4,c[1]+2])}L${P([d[0]-4,d[1]+2])}Z" fill="${PAL.ink0}"/>`
   +`<path d="${Q}" fill="${PAL.slateDk}"/>`
   +`<linearGradient id="stHo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".22"/><stop offset=".55" stop-color="${PAL.moon}" stop-opacity=".62"/><stop offset="1" stop-color="#f2fbff" stop-opacity=".92"/></linearGradient><path d="${Q}" fill="url(#stHo)"/>`
   // Reviewer Ε4 note 1: cold white light rising out of the hole — a soft column up through the dust, a pool on the floor round it
   +`<linearGradient id="stHc" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".4"/><stop offset=".45" stop-color="${PAL.moon}" stop-opacity=".13"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></linearGradient>`
   +`<path d="M${P(d)}L${P(c)}L${this.f(c[0]+26)} 150L${this.f(d[0]-26)} 150Z" fill="url(#stHc)" style="mix-blend-mode:screen"/>`
   +`<radialGradient id="stHg"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".34"/><stop offset=".5" stop-color="${PAL.moon}" stop-opacity=".1"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient><ellipse cx="${this.f((a[0]+c[0])/2)}" cy="${this.f((a[1]+d[1])/2)}" rx="96" ry="34" fill="url(#stHg)" style="mix-blend-mode:screen"/>`;
  // the light catches the undersides of the purlins right above the hole
  for(const k of [1.18,1.45]){const Y=X=>214-(710-X)/310*64,u=this.p(560,Y(560),k),w=this.p(700,Y(700),k);
   s+=`<path d="M${this.f(u[0])} ${this.f(u[1]+3*k)}L${this.f(w[0])} ${this.f(w[1]+3*k)}" stroke="${PAL.moon}" stroke-width="${(1.3*k).toFixed(1)}" opacity="${k<1.3?.28:.2}" stroke-linecap="round"/>`}
  // the ladder's top: two rails and three rungs going down into the cold
  for(const u of [.36,.64]){const t=[a[0]+(b[0]-a[0])*u,a[1]],bt=[d[0]+(c[0]-d[0])*u,d[1]];s+=`<path d="M${P(t)}L${P([bt[0],bt[1]+4])}" stroke="${PAL.slateVein}" stroke-width="2.2" opacity=".75"/>`}
  for(const v of [.25,.55,.85]){const y=a[1]+(d[1]-a[1])*v,x0=a[0]+(d[0]-a[0])*v+(b[0]-a[0])*.36,x1=a[0]+(d[0]-a[0])*v+(b[0]-a[0])*.64;s+=`<path d="M${this.f(x0)} ${this.f(y)}H${this.f(x1)}" stroke="${PAL.moonDk}" stroke-width="1.4" opacity=".5"/>`}
  // the lid, stood up on its back hinges
  s+=`<path d="M${P(a)}L${P(b)}L${P([b[0]-4,b[1]-lift])}L${P([a[0]+4,a[1]-lift])}Z" fill="${PAL.slate}"/><path d="M${P(a)}L${P(b)}L${P([b[0]-4,b[1]-lift])}L${P([a[0]+4,a[1]-lift])}Z" fill="url(#aH)" opacity=".6"/>`
   +`<path d="M${P([a[0]+4,a[1]-lift])}L${P([b[0]-4,b[1]-lift])}" stroke="${PAL.moon}" stroke-width=".8" opacity=".35"/>`
   +`<text x="${this.f((a[0]+b[0])/2)}" y="${this.f(a[1]-lift/2+2)}" font-size="7" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".3" letter-spacing="1">Β-1</text>`;
  // the maglock box, dead; the conduit to the floor, cut where Aris cut it (a bent end)
  s+=`<path d="M650 350V${S.f.hatchCut?372:402}" stroke="${PAL.ink0}" stroke-width="3.2"/>`+(S.f.hatchCut?`<path d="M650 372l4 5M650 386V402" stroke="${PAL.ink0}" stroke-width="3"/><path d="M651.5 373l3 4" stroke="${PAL.bronze}" stroke-width=".8" opacity=".6"/>`:'')
   +`<rect x="632" y="318" width="38" height="32" rx="1.5" fill="${PAL.slate}"/><circle cx="651" cy="328" r="3.2" fill="${PAL.ink0}"/><circle cx="651" cy="328" r="1.6" fill="${PAL.ink3}"/>`
   +`<rect x="636" y="337" width="30" height="7" fill="${PAL.paper}" opacity=".26"/>`;
  return s},
 /* one server rack: back plane x X0..X1 against the wall, front face at k=1.06; a perforated door over twelve dark servers */
 RK:[[242,342],[350,450],[458,558]],RT:266,
 rack(X0,X1,i){const r=rng(500+i),k=1.06,[fx0,fy0]=this.p(X0,this.RT,k),[fx1,fy1]=this.p(X1,402,k),W=fx1-fx0,H=fy1-fy0;let s='';
  // the side we see (the one facing the middle of the room)
  const sx=i===0?X1:X0,fsx=i===0?fx1:fx0,RT=this.RT;if(i!==1)s+=`<path d="M${sx} ${RT}L${this.f(fsx)} ${this.f(fy0)}V${this.f(fy1)}L${sx} 402Z" fill="${PAL.ink1}"/><path d="M${sx} ${RT}L${this.f(fsx)} ${this.f(fy0)}V${this.f(fy1)}L${sx} 402Z" fill="url(#aH)" opacity=".7"/>`;
  s+=`<rect x="${this.f(fx0)}" y="${this.f(fy0)}" width="${this.f(W)}" height="${this.f(H)}" fill="${PAL.ink1}"/>`;
  // servers: 12 units, faceplates, drive bays, the LED sockets (the light itself is live)
  const U=12,uh=(H-14)/U;
  for(let u=0;u<U;u++){const y=fy0+8+u*uh;s+=`<rect x="${this.f(fx0+6)}" y="${this.f(y+.6)}" width="${this.f(W-12)}" height="${this.f(uh-1.4)}" fill="${[PAL.ink2,PAL.ink3,PAL.slateDk][(r()*3)|0]}"/>`
    +`<path d="M${this.f(fx0+6)} ${this.f(y+.8)}H${this.f(fx1-6)}" stroke="${PAL.slateVein}" stroke-width=".4" opacity=".3"/>`;
   for(let b=0;b<5;b++)s+=`<rect x="${this.f(fx0+10+b*9)}" y="${this.f(y+2)}" width="7" height="${this.f(uh-5)}" fill="${PAL.ink0}" opacity=".55"/>`;
   s+=`<rect x="${this.f(fx1-26)}" y="${this.f(y+uh/2-1.6)}" width="12" height="3.2" rx="1.6" fill="${PAL.ink0}"/>`}
  // the perforated door (open mesh over the servers), its frame and handle
  s+=`<rect x="${this.f(fx0+4)}" y="${this.f(fy0+5)}" width="${this.f(W-8)}" height="${this.f(H-9)}" fill="url(#stMesh)" opacity=".85"/>`
   +`<rect x="${this.f(fx0+1)}" y="${this.f(fy0+1)}" width="${this.f(W-2)}" height="${this.f(H-2)}" fill="none" stroke="${PAL.ink0}" stroke-width="3"/>`
   +`<path d="M${this.f(fx0+1.5)} ${this.f(fy1-2)}V${this.f(fy0+1.5)}H${this.f(fx1-2)}" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".28"/>`
   +`<rect x="${this.f(fx1-8)}" y="${this.f(fy0+H*.42)}" width="3" height="20" rx="1.2" fill="${PAL.slateVein}" opacity=".45"/>`
   // exhaust fans on the top band, the plinth
   +[.25,.5,.75].map(f=>`<circle cx="${this.f(fx0+W*f)}" cy="${this.f(fy0+4)}" r="3" fill="${PAL.ink0}"/><path d="M${this.f(fx0+W*f-2.4)} ${this.f(fy0+4)}h4.8" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".4"/>`).join('')
   +`<rect x="${this.f(fx0-1)}" y="${this.f(fy1-3)}" width="${this.f(W+2)}" height="5" fill="${PAL.ink0}"/>`;
  return s},
 racks(){let s=`<pattern id="stMesh" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><path d="M0 0H3.2V3.2H0ZM1.6 .62a.98 .98 0 1 0 .01 0Z" fill-rule="evenodd" fill="${PAL.ink0}" opacity=".62"/></pattern>`;
  this.RK.forEach(([a,b],i)=>{s+=this.rack(a,b,i)});
  // the sign taped to the middle door: printed in haste, the tape gone yellow
  s+=`<g transform="rotate(-3 395 300)"><rect x="366" y="292" width="62" height="17" fill="${PAL.paper}" opacity=".6"/><rect x="362" y="290" width="9" height="4" fill="${PAL.gold}" opacity=".35"/><rect x="423" y="290" width="9" height="4" fill="${PAL.gold}" opacity=".35"/>`
   +`<text x="397" y="300" font-size="6.2" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.oxbloodDk}" textLength="54" lengthAdjust="spacingAndGlyphs">ΜΗΝ ΑΓΓΙΖΕΤΕ</text>`
   +`<text x="397" y="306.6" font-size="5" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}" textLength="34" lengthAdjust="spacingAndGlyphs">— ΜΑΘΑΙΝΕΙ —</text></g>`;
  // the red they throw on the floor in front of them (baked, faint; the live breath is sc.red)
  if(!(S&&S.f&&S.f.argos==='kill'))s+=`<radialGradient id="stRedF"><stop offset="0" stop-color="${PAL.argosGlow}" stop-opacity=".2"/><stop offset="1" stop-color="${PAL.argosGlow}" stop-opacity="0"/></radialGradient><ellipse cx="400" cy="420" rx="230" ry="26" fill="url(#stRedF)"/>`;   // Ζ8β: shut down, no red on the floor
  return s},
 /* Markos's board above the racks: plywood, a crowd of notes in one hurried hand, matte oxblood pins; one sheet older than all */
 /* Markos's wall: the whole gable above the racks crowded with notes in one hurried hand, matte oxblood pins and thread; in the
    middle the circled «ΣΥΜΒΑΝΤΑ 0»; one sheet older and yellower than the rest (the hidden tests) */
 notes(){if(this._n)return this._n;const r=rng(1410),out=[];
  for(let row=0;row<4;row++)for(let col=0;col<15;col++){const w=24+r()*10,h=17+r()*8,x=144+col*34+(r()-.5)*6+(row%2)*12,y=162+row*26+(r()-.5)*5;
   if(x+w>652||y<this.gy(x)+6||y<this.gy(x+w)+6||y+h>264)continue;if(x+w>364&&x<444&&y+h>170&&y<222)continue;if(r()<.12)continue;
   out.push([+x.toFixed(1),+y.toFixed(1),+w.toFixed(1),+h.toFixed(1),+((r()-.5)*14).toFixed(1),out.length===17?'old':''])}
  out.push([370,172,64,46,-3,'big']);return this._n=out},
 board(){const r=rng(1410);let s='';
  for(const [x,y,w,h,rot,kind] of this.notes()){const cx=x+w/2,cy=y+h/2,col=kind==='old'?PAL.gold:PAL.paper;
   s+=`<g transform="rotate(${rot} ${cx} ${cy})"><rect x="${x+1.2}" y="${y+1.6}" width="${w}" height="${h}" fill="${PAL.ink0}" opacity=".55"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" opacity="${kind==='old'?.4:kind==='big'?.6:(.34+r()*.14).toFixed(2)}"/>`;
   if(kind==='big')s+=`<text x="${cx}" y="${y+14}" font-size="9" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}" textLength="44" lengthAdjust="spacingAndGlyphs">ΣΥΜΒΑΝΤΑ</text><text x="${cx}" y="${y+40}" font-size="22" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}">0</text><ellipse cx="${cx}" cy="${y+32}" rx="10" ry="11" fill="none" stroke="${PAL.oxblood}" stroke-width="1.5" opacity=".8"/>`;
   else{const n=Math.max(2,Math.floor(h/6));for(let j=0;j<n;j++){const yy=y+5+j*(h-7)/n,ww=w*(.45+r()*.42);s+=`<path d="M${this.f(x+3)} ${this.f(yy)}q${this.f(ww/3)} ${(r()-.5).toFixed(1)} ${this.f(ww)} ${(r()-.5).toFixed(1)}" stroke="${PAL.paperInk}" stroke-width=".75" fill="none" opacity=".7"/>`}
    if(r()>.6)s+=`<path d="M${this.f(x+3)} ${this.f(y+h-3)}h${this.f(w*.6)}" stroke="${PAL.oxblood}" stroke-width=".9" opacity=".6"/>`}
   s+=`<circle cx="${this.f(cx)}" cy="${this.f(y+2.6)}" r="1.8" fill="${PAL.oxbloodDk}"/><circle cx="${this.f(cx-.5)}" cy="${this.f(y+2.1)}" r=".6" fill="${PAL.stone}" opacity=".4"/></g>`}
  // thread between some of them, as if the numbers were evidence
  s+=`<path d="M262 216L402 176L532 214M402 176L470 246" stroke="${PAL.oxbloodDk}" stroke-width=".8" fill="none" opacity=".6"/>`;
  return s},
 litWash(){ // lit: the turning beam's warmth comes in through the doorway and the cracks
  return `<radialGradient id="stLit" gradientUnits="userSpaceOnUse" cx="30" cy="360" r="420"><stop offset="0" stop-color="${PAL.lamp}" stop-opacity=".2"/><stop offset=".5" stop-color="${PAL.lamp}" stop-opacity=".05"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient><rect x="-10" y="-10" width="820" height="520" fill="url(#stLit)"/>`},
 /* live LEDs (js/render.js leds()): [x, y, period s, phase 0..1, duty, pair] — pairs like eyes, rhythms that never change */
 leds(){const out=[],r=rng(9311);
  this.RK.forEach(([X0,X1],i)=>{const k=1.06,[fx0,fy0]=this.p(X0,this.RT,k),[fx1,fy1]=this.p(X1,402,k),uh=(fy1-fy0-14)/12;
   for(let u=0;u<12;u++){const y=fy0+8+u*uh+uh/2,per=[1.2,2.4,3.6,4.8,2.4][(r()*5)|0],ph=r(),duty=r()<.2?.5:.86;
    out.push([+(fx1-23.6).toFixed(1),+y.toFixed(1),per,ph,duty,1],[+(fx1-16.4).toFixed(1),+y.toFixed(1),per,ph,duty,1]);
    if(r()<.45)out.push([+(fx0+12+r()*36).toFixed(1),+(y-uh*.15).toFixed(1),.3+r()*.3,r(),.5,0])}});
  // the battery cabinet's row
  for(let j=0;j<5;j++)out.push([150+j*6,372,4.8,.1*j,.95,0]);
  return out},
 /* Ε5: the company's daily board on a cheap monitor bracketed over the battery cabinet (js/puzzle.js 'dash') — four green tiles,
    a few dim rows; the only green light in the store, and the only thing in it that looks reassuring */
 dash(){const x=152,y=279,w=70,h=40;
  return `<radialGradient id="stGrn"><stop offset="0" stop-color="#3fd08a" stop-opacity=".16"/><stop offset="1" stop-color="#3fd08a" stop-opacity="0"/></radialGradient><ellipse cx="${x+w/2}" cy="${y+h/2}" rx="64" ry="42" fill="url(#stGrn)"/>`
   +`<path d="M${x+w/2-6} ${y+h+2}L${x+w/2-2} ${y+h+12}H${x+w/2+10}" stroke="${PAL.ink0}" stroke-width="4" fill="none"/><path d="M${x+w-8} ${y+h+3}Q${x+w} ${y+h+22} ${x+w-14} ${y+52}" stroke="${PAL.ink0}" stroke-width="1.6" fill="none"/>`
   +`<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+7}" rx="2.5" fill="${PAL.ink0}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#06120d"/>`
   +[0,1,2,3].map(i=>`<rect x="${x+3+i*16.5}" y="${y+4}" width="14" height="9" fill="#3fd08a" opacity="${i?.42:.6}"/><path d="M${x+5+i*16.5} ${y+10}h6" stroke="#d8f5e4" stroke-width="1.2" opacity=".55"/>`).join('')
   +[0,1,2].map(i=>`<path d="M${x+4} ${y+19+i*6.5}h${[38,52,30][i]}" stroke="#8fe0b4" stroke-width="1.3" opacity=".3"/><path d="M${x+w-10} ${y+19+i*6.5}h5" stroke="#8fe0b4" stroke-width="1.3" opacity=".22"/>`).join('')
   +`<path d="M${x-2.5} ${y+h+3}V${y-2.5}H${x+w+2}" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".25"/><circle cx="${x+w-3}" cy="${y+h+2}" r="1" fill="#3fd08a" opacity=".8"/>`},
 upsM:'',drumM:''
};
ST.upsM=(()=>{const x0=140,x1=220,y0=339,y1=452,r=rng(66);
 let s=`<ellipse cx="182" cy="453" rx="48" ry="5" fill="${PAL.ink0}" opacity=".6"/>`
  +`<path d="M${x1} ${y0}L228 335V447L${x1} ${y1}Z" fill="${PAL.ink1}"/><path d="M${x1} ${y0}L228 335V447L${x1} ${y1}Z" fill="url(#aH)"/>`
  +`<path d="M${x0} ${y0}L152 335H228L${x1} ${y0}Z" fill="${PAL.ink3}"/><path d="M153 335.6H227" stroke="${PAL.moon}" stroke-width=".7" opacity=".35"/>`
  +`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${PAL.slate}"/><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${PAL.ink1}" opacity=".55"/>`
  +`<path d="M${x0+.8} ${y1}V${y0+.8}H${x1}" stroke="${PAL.moonDk}" stroke-width="1" fill="none" opacity=".42"/>`
  // the status window (ΑΡΓΟΣ's red: it says how long the machine outlives the island's power), vents, battery drawers
  +`<rect x="146" y="352" width="44" height="13" fill="${PAL.argosDeep}"/><text x="168" y="361.4" font-size="6.4" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${PAL.argosTxt}" opacity=".85" textLength="38" lengthAdjust="spacingAndGlyphs">04:12:00</text>`
  +[0,1,2,3,4].map(j=>`<rect x="${148+j*6}" y="370" width="4" height="4" fill="${PAL.ink0}"/>`).join('')
  +[0,1,2,3].map(j=>`<rect x="144" y="${382+j*16}" width="72" height="13" fill="${PAL.ink2}"/><path d="M144 ${382.6+j*16}H216" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".35"/><rect x="174" y="${387+j*16}" width="12" height="3" rx="1.5" fill="${PAL.ink0}"/>`).join('')
  +`<path d="M${x0} ${y0}H${x1}V${y1}H${x0}Z" fill="url(#aX)" opacity=".35"/>`
  +`<text x="208" y="361" font-size="5" font-family="${FONT}" font-weight="700" fill="${PAL.stone}" opacity=".35" letter-spacing=".5">UPS</text>`;
 return s})();
ST.drumM=(()=>{const cx=735,cy=474,R=80,r=rng(1931);
 let s=`<path d="M655 506V468Q690 448 735 446Q790 448 812 470V506Z" fill="${PAL.ink0}"/>`;   // the wound cable seen over the near flange
 s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${PAL.moon}" opacity=".3" transform="translate(-1.6 -1.6)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${PAL.ink1}"/>`;
 for(let i=0;i<7;i++){const x=cx-R+i*R*2/7;s+=`<path d="M${x.toFixed(1)} ${cy-R}V${cy+R}" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".75"/>`}
 s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${PAL.bronzeDeep}" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#aH)" opacity=".7"/>`
  +`<circle cx="${cx}" cy="${cy}" r="18" fill="${PAL.ink0}"/><circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="${PAL.slate}" stroke-width="3"/>`
  +[0,1,2,3,4,5].map(j=>{const a=j*Math.PI/3+.3;return `<circle cx="${(cx+Math.cos(a)*30).toFixed(1)}" cy="${(cy+Math.sin(a)*30).toFixed(1)}" r="2" fill="${PAL.slateVein}" opacity=".45"/>`}).join('')
  +`<path d="M${cx-R+4} ${cy-10}A${R-4} ${R-4} 0 0 1 ${cx-10} ${cy-R+4}" stroke="${PAL.moon}" stroke-width="1.2" fill="none" opacity=".38"/>`
  +`<text x="${cx-8}" y="${cy+44}" font-size="7" font-family="${FONT}" font-weight="700" fill="${PAL.stone}" opacity=".2" letter-spacing="1" transform="rotate(-8 ${cx} ${cy})">ΝΗΡΕΥΣ</text>`;
 return s})();

/* ---------- Ε4: «Η αίθουσα Β′» — the armoured server room under the store ----------
   One-point room, too clean for the island: a cast ceiling with a cable tray and ONE cold strip light, riveted steel plates on the
   back wall, a grated floor. Left: the steel ladder down from the store's hatch. Then ΑΡΓΟΣ's core — two black cabinets, red eyes in
   pairs. In the middle of the back wall the cell Markos built against thieves: a steel frame, a glass front with a door and a hand-wide
   feed slot; inside a cot, supermarket bags folded with care, a water line from the lighthouse's desalination unit, a speaker grille
   and a caged lamp. Over the door a camera eye. Right: the air panel (temperature, humidity, O₂) and the morning's delivery crate.
   The room's own light is cold (moon-silver hues, never gold: nothing human lights this place); red is only the machine's. */
const VT={
 f:n=>n.toFixed(1),
 BX0:96,BX1:704,BY0:96,BY1:404,
 cellD:'M402 150H658V404H402Z',glassD:'M416 166H644V398H416Z',
 ceil(){let s=`<path d="M-10 -10H810L704 96H96Z" fill="${PAL.ink1}"/>`;
  // cast concrete: board marks in perspective, two beams across
  for(let i=0;i<=14;i++){const X=96+i*608/14,x0=400+(X-400)*1.7;s+=`<path d="M${this.f(X)} 96L${this.f(x0)} -10" stroke="${PAL.ink0}" stroke-width="${i%7?.6:2.2}" opacity="${i%7?.5:.9}"/>`}
  for(const k of [1.25,1.6]){const y=250+(96-250)*k,xl=400+(96-400)*k,xr=400+(704-400)*k;s+=`<path d="M${this.f(xl)} ${this.f(y)}H${this.f(xr)}" stroke="${PAL.ink0}" stroke-width="${(6*k).toFixed(1)}"/><path d="M${this.f(xl)} ${this.f(y+3*k)}H${this.f(xr)}" stroke="${PAL.slateVein}" stroke-width=".6" opacity=".18"/>`}
  // the hatch's shaft in the ceiling (top left), lit faintly red from the store above
  s+=`<path d="M118 70L198 70L206 34L114 34Z" fill="${PAL.ink0}"/><path d="M122 66H194L200 38H118Z" fill="${S&&S.f&&S.f.argos==='kill'?PAL.ink2:PAL.argosDeep}" opacity=".55"/><path d="M118 70H198" stroke="${PAL.slateVein}" stroke-width="1.4" opacity=".4"/>`;
  // the cable tray along the middle, to the core and to the cell
  s+=`<path d="M250 96L300 62H520L560 96" stroke="${PAL.ink0}" stroke-width="7" fill="none"/><path d="M252 95L301 61.6H519L558 95" stroke="${PAL.slateVein}" stroke-width=".7" fill="none" opacity=".3"/>`;
  // the strip light: one long tube in its trough (the live glow is render.js `strip`)
  s+=`<path d="M318 54H482L486 60H314Z" fill="${PAL.slate}"/><rect x="322" y="56" width="156" height="3.4" rx="1.6" fill="${PAL.moon}" opacity=".92"/><rect x="322" y="56" width="156" height="1.2" fill="${PAL.salt}" opacity=".8"/>`
   +`<path d="M318 54H482" stroke="${PAL.ink0}" stroke-width="1.2"/>`;
  // the air: a duct to the right, two fan grilles (the store's fans breathe through here)
  s+=`<path d="M600 66H760L800 40V20L760 46H600Z" fill="${PAL.ink2}"/><path d="M600 46H760" stroke="${PAL.slateVein}" stroke-width=".6" opacity=".3"/>`;
  for(const x of [640,710]){s+=`<ellipse cx="${x}" cy="56" rx="16" ry="6" fill="${PAL.ink0}"/>`;for(let j=-3;j<=3;j++)s+=`<path d="M${x-14} ${56+j*1.6}H${x+14}" stroke="${PAL.slate}" stroke-width=".7" opacity=".7"/>`}
  return s+`<path d="M-10 -10H810L704 96H96Z" fill="url(#aX)" opacity=".35"/>`},
 /* back wall: riveted steel plates, a stencil, the light of the strip falling off down it */
 back(){const r=rng(4040);let s=`<rect x="96" y="96" width="608" height="308" fill="${PAL.ink2}"/>`;
  for(let y=96;y<404;y+=77)for(let x=96;x<704;x+=76){const w=Math.min(76,704-x);
   s+=`<rect x="${x+1}" y="${y+1}" width="${w-2}" height="75" fill="${[PAL.slate,PAL.ink3,PAL.ink2,PAL.slate][(r()*4)|0]}" opacity="${(.55+r()*.3).toFixed(2)}"/>`
    +`<path d="M${x+1.5} ${y+75}V${y+1.5}H${x+w-1}" stroke="${PAL.moonDk}" stroke-width=".6" fill="none" opacity=".16"/>`;
   for(const [ux,uy] of [[5,5],[w-5,5],[5,70],[w-5,70]])s+=`<circle cx="${x+ux}" cy="${y+uy}" r="1.3" fill="${PAL.ink0}"/><circle cx="${x+ux-.4}" cy="${y+uy-.4}" r=".5" fill="${PAL.slateVein}" opacity=".5"/>`}
  // seams
  for(let x=96;x<=704;x+=76)s+=`<path d="M${x} 96V404" stroke="${PAL.ink0}" stroke-width="1.6"/>`;
  for(let y=96;y<=404;y+=77)s+=`<path d="M96 ${y}H704" stroke="${PAL.ink0}" stroke-width="1.6"/>`;
  // the strip's light falling off down the wall (cold), and the dark below
  s+=`<radialGradient id="vtWall" gradientUnits="userSpaceOnUse" cx="400" cy="96" r="360" gradientTransform="translate(0 96) scale(1 .7) translate(0 -96)"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".16"/><stop offset=".5" stop-color="${PAL.moonDk}" stop-opacity=".05"/><stop offset="1" stop-color="${PAL.moonDk}" stop-opacity="0"/></radialGradient>`
   +`<rect x="96" y="96" width="608" height="308" fill="url(#vtWall)"/>`
   +`<linearGradient id="vtLow" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".7"/></linearGradient><rect x="96" y="96" width="608" height="308" fill="url(#vtLow)"/>`;
  // a stencil at the left: the room's name
  s+=`<text x="128" y="122" font-size="11" font-family="Advent Pro, ${FONT}" font-weight="700" fill="${PAL.stone}" opacity=".34" letter-spacing="3">ΑΙΘ. Β′</text><text x="128" y="134" font-size="6" font-family="Advent Pro, ${FONT}" font-weight="700" fill="${PAL.stone}" opacity=".26" letter-spacing="1.5">ΝΗΡΕΥΣ · ΧΩΡΟΣ ΔΙΑΚΟΜΙΣΤΩΝ</text>`;
  return s},
 /* the side walls in perspective, the floor: a steel grating in perspective over a dark trench; a pool of the strip's cold light */
 sides(){let s=`<path d="M-10 -10L96 96V404L-10 510Z" fill="${PAL.ink1}"/><path d="M810 -10L704 96V404L810 510Z" fill="${PAL.ink1}"/>`;
  for(let i=1;i<6;i++){const k=1+i*.12,xl=400+(96-400)*k,xr=400+(704-400)*k,yt=250+(96-250)*k,yb=250+(404-250)*k;s+=`<path d="M${this.f(xl)} ${this.f(yt)}V${this.f(yb)}M${this.f(xr)} ${this.f(yt)}V${this.f(yb)}" stroke="${PAL.ink0}" stroke-width="1.4" opacity=".8"/>`}
  s+=`<path d="M-10 -10L96 96V404L-10 510Z" fill="url(#aX)" opacity=".7"/><path d="M810 -10L704 96V404L810 510Z" fill="url(#aX)" opacity=".7"/>`;
  return s},
 floor(){const D='M96 404H704L810 510H-10Z';let s=`<path d="${D}" fill="${PAL.ink2}"/>`;
  for(let i=-16;i<=16;i++){const X=400+i*20,a=[X,404],b=[400+(X-400)*1.68,510];s+=`<path d="M${a[0]} ${a[1]}L${this.f(b[0])} ${b[1]}" stroke="${PAL.ink0}" stroke-width="1.1" opacity=".85"/>`}
  for(const k of [1.08,1.18,1.3,1.45,1.62]){const y=250+(404-250)*k,xl=400+(96-400)*k,xr=400+(704-400)*k;s+=`<path d="M${this.f(xl)} ${this.f(y)}H${this.f(xr)}" stroke="${PAL.ink0}" stroke-width="${(1.4*k).toFixed(1)}"/><path d="M${this.f(xl)} ${this.f(y-.8)}H${this.f(xr)}" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".16"/>`}
  s+=`<radialGradient id="vtPool" gradientUnits="userSpaceOnUse" cx="400" cy="430" r="300" gradientTransform="translate(0 430) scale(1 .22) translate(0 -430)"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".16"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient><path d="${D}" fill="url(#vtPool)"/>`
   +`<path d="${D}" fill="url(#aQuay)"/><path d="M96 404H704" stroke="${PAL.ink0}" stroke-width="3"/>`;
  return s},
 /* the ladder from the hatch: two steel rails, rungs, a cold edge on the side facing the strip */
 ladder(){let s='';const x0=140,x1=182,top=56,bot=438;
  s+=`<path d="M${x0} ${top}L${x0-4} ${bot}M${x1} ${top}L${x1+4} ${bot}" stroke="${PAL.ink0}" stroke-width="5"/><path d="M${x0+1.6} ${top}L${x0-2.4} ${bot}M${x1+1.6} ${top}L${x1+5.6} ${bot}" stroke="${PAL.slateVein}" stroke-width="1" opacity=".55"/>`;
  for(let y=top+22;y<bot-6;y+=27){const k=(y-top)/(bot-top),a=x0-4*k,b=x1+4*k;s+=`<path d="M${this.f(a)} ${y}H${this.f(b)}" stroke="${PAL.ink0}" stroke-width="3.2"/><path d="M${this.f(a)} ${y-1.2}H${this.f(b)}" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".4"/>`}
  s+=`<ellipse cx="160" cy="439" rx="34" ry="4" fill="${PAL.ink0}" opacity=".6"/>`;
  return s},
 /* ΑΡΓΟΣ's core: two black cabinets; their LEDs are live (render.js leds) */
 CORE:[[232,294],[300,362]],CT:150,
 core(){let s='';const r=rng(77);
  this.CORE.forEach(([x0,x1],i)=>{const w=x1-x0;s+=`<rect x="${x0}" y="${this.CT}" width="${w}" height="${404-this.CT}" fill="${PAL.ink1}"/>`
   +`<rect x="${x0+3}" y="${this.CT+6}" width="${w-6}" height="${404-this.CT-14}" fill="${PAL.ink0}"/>`;
   for(let u=0;u<14;u++){const y=this.CT+10+u*17;s+=`<rect x="${x0+6}" y="${y}" width="${w-12}" height="14" fill="${[PAL.ink2,PAL.slateDk,PAL.ink3][(r()*3)|0]}"/><path d="M${x0+6} ${y+.6}H${x1-6}" stroke="${PAL.slateVein}" stroke-width=".4" opacity=".28"/>`
    +[0,1,2,3].map(b=>`<rect x="${x0+9+b*8}" y="${y+3}" width="6" height="8" fill="${PAL.ink0}" opacity=".6"/>`).join('')}
   s+=`<path d="M${x0+.8} 404V${this.CT+.8}H${x1}" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".35"/><rect x="${x0-1}" y="400" width="${w+2}" height="6" fill="${PAL.ink0}"/>`});
  s+=`<rect x="250" y="136" width="94" height="10" fill="${PAL.slate}"/><text x="297" y="143.6" font-size="6.4" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".55" letter-spacing="1.5" textLength="86" lengthAdjust="spacingAndGlyphs">ΑΡΓΟΣ · ΠΥΡΗΝΑΣ</text>`;
  // the red they throw onto the grating (baked, faint; the live breath is sc.red)
  const kill=S&&S.f&&S.f.argos==='kill';   // Ζ8β: shut down, the core throws no red on the grating
  if(!kill)s+=`<radialGradient id="vtRed"><stop offset="0" stop-color="${PAL.argosGlow}" stop-opacity=".18"/><stop offset="1" stop-color="${PAL.argosGlow}" stop-opacity="0"/></radialGradient><ellipse cx="297" cy="418" rx="110" ry="16" fill="url(#vtRed)"/>`;
  /* Ζ8β (SCENARIO Κ4.Τ, kill): every lamp of the core dark — except one. Green. «ΑΝΤΙΓΡΑΦΟ: ΕΚΤΟΣ ΣΤΑΘΜΟΥ» */
  if(kill&&S.f.dawn)s+=`<radialGradient id="vtGreen"><stop offset="0" stop-color="${PAL.argosAdv}" stop-opacity=".55"/><stop offset="1" stop-color="${PAL.argosAdv}" stop-opacity="0"/></radialGradient>`
   +`<circle cx="345" cy="203" r="9" fill="url(#vtGreen)"/><rect x="343.2" y="201.6" width="3.6" height="2.8" fill="${PAL.argosAdv}"/>`
   +`<text x="331" y="222" font-size="4.6" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${PAL.argosAdv}" opacity=".8" textLength="52" lengthAdjust="spacingAndGlyphs">ΑΝΤΙΓΡΑΦΟ: ΕΚΤΟΣ ΣΤΑΘΜΟΥ</text>`;
  return s},
 /* the cell: inside first (its own far wall under a low ceiling, floor, cot, bags, water line, speaker, caged lamp), then the steel
    frame with its transom — the door opening is a man's height and a little (a person is ~120 units tall here) */
 cell(){let s=`<path d="${this.cellD}" fill="${PAL.ink0}"/>`;
  // the inner room, a step deeper: pale cast walls in its own cold light, its ceiling at the transom
  s+=`<path d="M416 250H644L626 264H434Z" fill="${PAL.ink3}"/><path d="M434 264H626V382H434Z" fill="${PAL.slate}"/><path d="M416 250L434 264V382L416 398Z" fill="${PAL.ink2}"/><path d="M644 250L626 264V382L644 398Z" fill="${PAL.ink2}"/><path d="M434 382H626L644 398H416Z" fill="${PAL.ink3}"/>`
   +`<radialGradient id="vtCell" gradientUnits="userSpaceOnUse" cx="530" cy="268" r="170"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".36"/><stop offset=".55" stop-color="${PAL.moonDk}" stop-opacity=".1"/><stop offset="1" stop-color="${PAL.moonDk}" stop-opacity="0"/></radialGradient><path d="M416 250H644V398H416Z" fill="url(#vtCell)"/>`;
  // a line of days scratched by a fingernail into the paint above the cot (no blood, no gore: only counting)
  for(let i=0;i<9;i++){const x=442+i*4;s+=`<path d="M${x} 296v11" stroke="${PAL.ink0}" stroke-width=".7" opacity=".55"/>`}
  s+=`<path d="M440 302h36" stroke="${PAL.ink0}" stroke-width=".7" opacity=".4"/>`;
  for(let i=0;i<5;i++){const x=442+i*4;s+=`<path d="M${x} 313v11" stroke="${PAL.ink0}" stroke-width=".7" opacity=".55"/>`}
  // the cot: a steel frame, a thin mattress, a grey blanket folded at the foot
  s+=`<path d="M438 352H532V360H438Z" fill="${PAL.ink2}"/><path d="M438 346Q485 342 532 346V353H438Z" fill="${PAL.stoneDk}" opacity=".7"/><path d="M500 343H532V353H500Z" fill="${PAL.ink3}"/><path d="M500 345H532" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".4"/>`
   +`<path d="M441 360V382M529 360V382" stroke="${PAL.ink0}" stroke-width="2.4"/><path d="M438 346Q485 342 532 346" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".4"/>`;
  // the bags, folded and stacked with care in the corner; three water bottles in a row
  s+=`<path d="M590 382L594 362H620L624 382Z" fill="${PAL.stone}" opacity=".26"/><path d="M594 362H620" stroke="${PAL.moon}" stroke-width=".6" opacity=".35"/><path d="M588 382L590 374H624L626 382Z" fill="${PAL.stone}" opacity=".2"/>`
   +[0,1,2].map(i=>`<rect x="${566+i*7}" y="368" width="5" height="14" rx="1.6" fill="${PAL.sea4}" opacity=".35"/><rect x="${567+i*7}" y="366" width="3" height="2.6" fill="${PAL.sea3}" opacity=".4"/>`).join('');
  // the water line from the lighthouse's desalination unit: a pipe down the corner, a tap, a plastic cup
  s+=`<path d="M616 264V322H606" stroke="${PAL.slateVein}" stroke-width="2.4" fill="none" opacity=".7"/><path d="M606 318V328" stroke="${PAL.slateVein}" stroke-width="2"/><rect x="600" y="338" width="9" height="11" fill="${PAL.stone}" opacity=".3"/>`
   +`<text x="621" y="272" font-size="4.6" font-family="${FONT}" font-weight="700" fill="${PAL.stone}" opacity=".3" transform="rotate(90 621 272)">ΑΦΑΛΑΤΩΣΗ · ΦΑΡΟΣ</text>`;
  // the speaker grille (ΑΡΓΟΣ says goodnight through it) and the caged lamp, under the cell's low ceiling
  s+=`<rect x="440" y="266" width="22" height="13" rx="2" fill="${PAL.ink1}"/>`+[0,1,2,3].map(j=>`<path d="M443 ${269+j*2.8}H459" stroke="${PAL.slateVein}" stroke-width=".7" opacity=".45"/>`).join('')
   +`<rect x="516" y="264" width="28" height="8" rx="2" fill="${PAL.ink1}"/><rect x="519" y="266.5" width="22" height="3" rx="1.2" fill="${PAL.moon}" opacity=".7"/><path d="M518 264V272M524 264V272M530 264V272M536 264V272M542 264V272" stroke="${PAL.ink0}" stroke-width=".8"/>`;
  return s},
 /* the glass front: panes under the transom, the door with its feed slot; reflections of the strip; a palm-print at the slot */
 glass(){let s='';const open=!!(S&&S.f&&S.f.dawn);   /* Ζ8β (SCENARIO Κ4.Τ): at dawn the door stands open — nobody needed the cutter */
  s+=`<rect x="416" y="250" width="228" height="148" fill="${PAL.moonDk}" opacity=".05"/>`
   +`<path d="M424 254L462 254L430 330Z" fill="${PAL.moon}" opacity=".07"/><path d="M566 254L600 254L548 352L530 352Z" fill="${PAL.moon}" opacity=".05"/>`
   +`<path d="M418 252H642" stroke="${PAL.moon}" stroke-width=".8" opacity=".3"/>`;
  if(open){   /* the doorway empty (no glass, no sheen), the door swung out towards us on its right hinge; on the fixed pane, the palm */
   s+=`<rect x="540" y="252" width="80" height="146" fill="${PAL.ink0}" opacity=".18"/><path d="M538 250V398M622 250V398" stroke="${PAL.ink0}" stroke-width="3.4"/>`
    +`<path d="M622 250L668 238V412L622 398Z" fill="${PAL.moonDk}" opacity=".1"/><path d="M622 250L668 238V412L622 398Z" fill="none" stroke="${PAL.ink0}" stroke-width="3"/><path d="M624 252L666 241" stroke="${PAL.moon}" stroke-width=".7" opacity=".4"/>`
    +`<path d="M630 314L664 306V318L630 326Z" fill="${PAL.ink0}"/><path d="M640 262L660 258L650 300Z" fill="${PAL.moon}" opacity=".08"/>`
    +`<g opacity=".9"><ellipse cx="500" cy="314" rx="7.4" ry="9" fill="${PAL.moon}" opacity=".2"/>`+[[491,301,-.35],[495.5,297,-.12],[500.5,296,0],[505.5,298,.14],[509.5,307,.6]].map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="1.8" ry="${a>.5?3.4:4.6}" transform="rotate(${(a*57).toFixed(0)} ${x} ${y})" fill="${PAL.moon}" opacity=".18"/>`).join('')+`</g>`;
   return s}
  // the door: a frame inside the glass, the slot at a man's waist, a lever-less lock plate (opens only for the machine)
  s+=`<path d="M538 250V398M622 250V398" stroke="${PAL.ink0}" stroke-width="3.4"/><path d="M539.4 252V398" stroke="${PAL.slateVein}" stroke-width=".6" opacity=".4"/>`
   +`<rect x="552" y="316" width="56" height="14" fill="${PAL.ink0}"/><rect x="555" y="319" width="50" height="8" fill="${PAL.slateDk}"/><path d="M555 319H605" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".45"/><path d="M552 330H608" stroke="${PAL.slateVein}" stroke-width=".8" opacity=".4"/>`
   +`<rect x="612" y="300" width="7" height="22" rx="1" fill="${PAL.slate}"/><circle cx="615.5" cy="306" r="1.4" fill="${PAL.argosDeep}"/>`
   +`<text x="580" y="341" font-size="4.4" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".32" letter-spacing=".8">ΘΥΡΙΔΑ</text>`
   // the misted print of a palm on the glass beside the slot: someone stands here often
   +`<ellipse cx="572" cy="304" rx="6" ry="7.5" fill="${PAL.moon}" opacity=".06"/>`+[0,1,2,3].map(j=>`<ellipse cx="${566+j*4}" cy="${294-(j===1||j===2?2:0)}" rx="1.6" ry="4" fill="${PAL.moon}" opacity=".05"/>`).join('');
  return s},
 frame(){let s=`<path d="M402 150H658V404H644V250H416V404H402Z" fill="${PAL.slate}"/><path d="M402 150H658V404H644V250H416V404H402Z" fill="url(#aH)" opacity=".5"/>`
   +`<path d="M403 404V151H657" stroke="${PAL.moonDk}" stroke-width="1" fill="none" opacity=".35"/><path d="M416 250H644V398" stroke="${PAL.ink0}" stroke-width="2" fill="none"/>`;
  // the transom: a riveted steel panel with the air grille the cell breathes through
  s+=`<rect x="420" y="168" width="220" height="70" fill="${PAL.ink2}"/><path d="M420 238H640" stroke="${PAL.ink0}" stroke-width="3"/><path d="M421 169H639" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".3"/>`
   +[0,1,2,3,4,5].map(j=>`<path d="M470 ${190+j*6}H590" stroke="${PAL.ink0}" stroke-width="2.6"/><path d="M470 ${188.6+j*6}H590" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".3"/>`).join('');
  for(let y=160;y<400;y+=22)s+=`<circle cx="409" cy="${y}" r="1.2" fill="${PAL.ink0}"/><circle cx="651" cy="${y}" r="1.2" fill="${PAL.ink0}"/>`;
  // the camera over the door: a grey housing under the transom, its eye is live (sc.eye)
  s+=`<path d="M584 238V243" stroke="${PAL.ink0}" stroke-width="2"/><rect x="570" y="240" width="28" height="9" rx="2" fill="${PAL.slate}"/><circle cx="590" cy="244.5" r="3.4" fill="${PAL.ink0}"/>`
   +`<rect x="428" y="174" width="74" height="9" fill="${PAL.paper}" opacity=".22"/><text x="465" y="180.8" font-size="5.4" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.paperInk}" opacity=".85" textLength="68" lengthAdjust="spacingAndGlyphs">Β′-2 · ΑΝΟΙΓΕΙ: ΑΡΓΟΣ</text>`;
  return s},
 panel(){if(S&&S.f&&S.f.dawn){const k=S.f.argos==='kill',c=k?PAL.stone:PAL.argosTxt;   /* Ζ8β (SCENARIO Κ4.Τ): «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12» (shut down: on the battery, grey) */
   return `<rect x="668" y="206" width="30" height="104" fill="${PAL.ink1}"/><rect x="671" y="210" width="24" height="96" fill="${PAL.slateDk}"/><rect x="672" y="213" width="22" height="58" fill="${k?PAL.ink2:PAL.argosDeep}"/>`
    +[['ΜΕΤΑΦΟΡΑ',222],['ΟΛΟΚΛΗ-',236],['ΡΩΘΗΚΕ',246],['05:12',262]].map(([t,y])=>`<text x="683" y="${y}" font-size="6" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${c}" opacity=".9" textLength="19" lengthAdjust="spacingAndGlyphs">${t}</text>`).join('')
    +`<text x="683" y="300" font-size="4.2" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".35">ΑΕΡΑΣ</text><path d="M683 310V404" stroke="${PAL.ink0}" stroke-width="2.6"/>`}
  return `<rect x="668" y="206" width="30" height="104" fill="${PAL.ink1}"/><rect x="671" y="210" width="24" height="96" fill="${PAL.slateDk}"/>`
   +`<rect x="673" y="214" width="20" height="13" fill="${PAL.argosDeep}"/><text x="683" y="223" font-size="5.4" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${PAL.argosTxt}" opacity=".85" textLength="17" lengthAdjust="spacingAndGlyphs">21,0°</text>`
   +[0,1,2].map(j=>`<rect x="674" y="${236+j*16}" width="18" height="10" fill="${PAL.ink0}"/><path d="M676 ${241+j*16}H${680+j*3}" stroke="${PAL.argosTxt}" stroke-width="1.2" opacity=".5"/>`).join('')
   +`<text x="683" y="300" font-size="4.2" font-family="${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".35">ΑΕΡΑΣ</text>`
   +`<path d="M683 310V404" stroke="${PAL.ink0}" stroke-width="2.6"/>`},
 /* the morning's delivery crate on the floor: a plastic crate of folded bags and bottles, a printed order on top */
 /* live LEDs: [x, y, period s, phase, duty, pair] — the core's eyes, in pairs, on rhythms that never change */
 leds(){const out=[],r=rng(4141);
  this.CORE.forEach(([x0,x1])=>{for(let u=0;u<14;u++){const y=this.CT+17+u*17,per=[1.2,2.4,3.6,4.8][(r()*4)|0],ph=r(),duty=r()<.2?.5:.86;
   out.push([x1-15,y,per,ph,duty,1],[x1-9.5,y,per,ph,duty,1]);if(r()<.4)out.push([x0+14+r()*20,y-3,.3+r()*.3,r(),.5,0])}});
  return out},
 crateM:'',trenchM:''
};
VT.crateM=(()=>{let s=`<ellipse cx="664" cy="446" rx="40" ry="4.5" fill="${PAL.ink0}" opacity=".6"/>`
  +`<path d="M630 446L634 408H694L698 446Z" fill="${PAL.sea1}"/><path d="M630 446L634 408H694L698 446Z" fill="url(#aH)" opacity=".55"/>`
  +[0,1,2,3,4].map(j=>`<rect x="${639+j*11}" y="420" width="6" height="18" rx="1" fill="${PAL.ink0}" opacity=".55"/>`).join('')
  +`<path d="M634 408H694" stroke="${PAL.moonDk}" stroke-width="1" opacity=".45"/><path d="M636 404Q650 396 664 402Q676 394 690 404Z" fill="${PAL.stone}" opacity=".22"/>`
  +`<rect x="648" y="398" width="24" height="10" fill="${PAL.paper}" opacity=".5" transform="rotate(-6 660 403)"/><path d="M651 402h14M651 405h10" stroke="${PAL.paperInk}" stroke-width=".7" opacity=".7" transform="rotate(-6 660 403)"/>`
  /* Ε4γ: a pharmacy box on the crate's rim (made out to the lighthouse keeper: story.js vaultMeds) — pale card in the strip's
     cold light, a small cross on its side, the prescription sticker; beside it a blister strip, half its pockets empty */
  +`<g transform="translate(9 2) rotate(-6 640 400)"><path d="M626 392L630 389H648L644 392Z" fill="${PAL.lime}" opacity=".62"/><rect x="626" y="392" width="18" height="10" fill="${PAL.stone}" opacity=".55"/>`
  +`<path d="M644 392L648 389V399L644 402Z" fill="${PAL.stoneDk}" opacity=".7"/><rect x="628" y="396" width="11" height="4" fill="${PAL.paper}" opacity=".85"/><path d="M629 397.4h8M629 398.8h5" stroke="${PAL.paperInk}" stroke-width=".5" opacity=".8"/>`
  +`<path d="M640.6 393.2v2.6M639.3 394.5h2.6" stroke="${PAL.sea3}" stroke-width="1" opacity=".75"/><path d="M626 392H644L648 389" stroke="${PAL.moon}" stroke-width=".5" fill="none" opacity=".5"/></g>`
  +`<g transform="rotate(-12 682 403)"><rect x="674" y="400" width="15" height="6" rx="1" fill="${PAL.moonDk}" opacity=".55"/>`
  +[0,1,2,3].map(i=>`<ellipse cx="${677+i*3.2}" cy="403" rx="1.1" ry="1.5" fill="${i<2?PAL.ink0:PAL.lime}" opacity="${i<2?.7:.55}"/>`).join('')+`</g>`;
 return s})();
VT.trenchM=(()=>{let s=`<path d="M250 512L270 470H560L586 512Z" fill="${PAL.ink0}"/><path d="M270 470H560" stroke="${PAL.slateVein}" stroke-width="1" opacity=".35"/>`;
 for(let i=0;i<5;i++){const y=478+i*6;s+=`<path d="M${266-i*4} ${y}Q420 ${y-4+i} ${566+i*4} ${y}" stroke="${PAL.ink2}" stroke-width="4.4" fill="none"/><path d="M${266-i*4} ${y-1.6}Q420 ${y-5.6+i} ${566+i*4} ${y-1.6}" stroke="${PAL.slateVein}" stroke-width=".5" fill="none" opacity=".3"/>`}
 for(let x=280;x<560;x+=28)s+=`<path d="M${x} 470L${x-6} 512" stroke="${PAL.slate}" stroke-width="3"/>`;
 return s})();

/* ---------- Ε2: the lamp room at the top of the tower ----------
   A cylinder of glass seen from inside: the camera faces the open sea through the far side of the lantern. Every horizontal of
   the room (cornice, astragal, sill, floor line) is a circle of the cylinder in perspective: x = 400 + 470·sin θ,
   y = H + (Y − H)·K(θ), K(θ) = 1 + .6·(1 − cos θ) (nearer at the sides), H = 196 the eye line (the horizon). Bronze mullions every
   15°, diagonal astragals between them (rhomb panes), a copper dome with its ribs and the lamp's chimney above, a riveted
   cast-iron parapet and a chequer-plate floor below; in the middle the 1931 Fresnel lens (a beehive of prism rings round a belt of
   bull's-eye panels) on its clockwork pedestal — and bolted onto it, crooked, ΑΡΓΟΣ's grey brake with its red LED.
   Layers: sky + water | <!--far--> the far islands, the harbour shore with the village, the «Γαλήνη» on her rocks (parallax ±4) |
   <!--mid--> the roof of the store at the foot of the tower, a red seam in it (±2) | live sea | <!--sea--> the room (fixed). */
const LR={
 H:196,GT:100,GM:200,GS:300,PF:384,
 f:n=>n.toFixed(1),
 X:t=>400+470*Math.sin(t),
 K:t=>1+.6*(1-Math.cos(t)),
 y(t,Y){return this.H+(Y-this.H)*this.K(t)},
 MUL:[-4,-3,-2,-1,0,1,2,3,4].map(i=>i*Math.PI/12),
 arc(Y,t0,t1,n){t0=t0==null?-1.08:t0;t1=t1==null?1.08:t1;n=n||32;const P=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;P.push([this.X(t),this.y(t,Y)])}return P},
 pl(P,cont){return P.map((q,i)=>(i||cont?'L':'M')+this.f(q[0])+' '+this.f(q[1])).join('')},
 band(Y0,Y1,t0,t1){return this.pl(this.arc(Y0,t0,t1))+this.pl(this.arc(Y1,t0,t1).reverse(),1)+'Z'},
 glassD(){return this._g||(this._g=this.band(this.GT,this.GS))},
 floorY(x){const t=Math.asin(Math.max(-1,Math.min(1,(x-400)/470)));return this.y(t,this.PF)},
 /* the lens: silhouette (also the beam's «tower»: the light pointing out to sea is behind the glass drum) */
 lensD:'M366 114Q400 106 434 114Q470 128 496 170V252L474 298H326L304 252V170Q330 128 366 114Z',
 lr(y){return y<170?34+62*Math.sin((y-114)/56*Math.PI/2):y<=252?96:96-22*(y-252)/46},
 /* the view: far islands, the harbour on its headland (right), the village, the wreck on the rocks off the point */
 far(){const r=rng(2210),f=this.f;let s='';
  s+=`<path d="M40 197Q58 190 80 192Q98 186 116 190Q132 189 150 196Z" fill="${PAL.ink1}" opacity=".85"/><path d="M62 191Q86 189 100 186" stroke="${PAL.moonDk}" stroke-width=".6" fill="none" opacity=".4"/>`
   +`<path d="M226 197Q240 193 258 194Q270 192 280 197Z" fill="${PAL.ink1}" opacity=".7"/>`;
  const shore='M812 203Q770 197 724 203Q672 211 636 226Q600 241 580 258Q568 270 560 292L560 344H812Z';
  s+=rim(shore,PAL.ink1,.24,1.1)+`<path d="${shore}" fill="url(#aH)" opacity=".55"/>`;
  // the village: lime-washed cubes stepping down the headland to the quay, most of them asleep
  for(let i=0;i<30;i++){const x=618+r()*180,yb=207+(812-x)*.0+((812-x)/194)*28+r()*12,w=6+r()*9,h=4+r()*7;
   s+=`<rect x="${f(x)}" y="${f(yb-h)}" width="${f(w)}" height="${f(h)}" fill="${PAL.lime}" opacity="${(.07+r()*.09).toFixed(2)}"/>`}
  s+=`<path d="M584 262Q612 252 650 248" stroke="${PAL.stoneDk}" stroke-width="1.6" fill="none" opacity=".5"/>`;   // the mole
  for(const [x,y] of [[700,236],[742,226],[668,242],[778,220]])s+=`<rect x="${x-1.4}" y="${y-1}" width="2.8" height="2" fill="${PAL.lamp}" opacity=".75"/>`;   // windows (live flicker: sc.warm)
  // the «Γαλήνη» heeled over on the rocks off the point
  s+=`<g transform="translate(548 292) scale(1.55) translate(-548 -292)"><path d="M522 294Q534 282 552 284Q566 286 574 296Z" fill="${PAL.ink0}"/><path d="M526 290Q538 282 552 283" stroke="${PAL.moon}" stroke-width=".6" fill="none" opacity=".35"/>`
   +`<g transform="rotate(17 548 282)"><path d="M532 282H566L561 288H537Z" fill="${PAL.ink2}"/><path d="M533 281.6H565" stroke="${PAL.moon}" stroke-width=".7" opacity=".5"/><path d="M549 282V268" stroke="${PAL.ink2}" stroke-width="1.2"/><path d="M549 268L556 275" stroke="${PAL.ink2}" stroke-width=".9"/></g></g>`;
  return s},
 /* the foot of the tower, far below: the store's roof at the right edge, a red seam of ΑΡΓΟΣ's light between its boards */
 mid(){return `<path d="M-14 340Q200 322 400 330Q600 322 814 334V346H-14Z" fill="${PAL.ink0}"/>`
   +`<path d="M686 326L712 300H812V320Z" fill="${PAL.ink1}"/><path d="M712 300H812" stroke="${PAL.moonDk}" stroke-width=".8" opacity=".35"/><path d="M686 326L712 300H812V320Z" fill="url(#aH)" opacity=".7"/>`
   +`<path d="M716 303.4H808" stroke="${PAL.argos}" stroke-width=".8" opacity=".38" stroke-dasharray="14 4 30 6 22 5"/>`},
 /* the panes: a faint teal sheen, the moon's long reflections, salt crust at their feet */
 glass(){const r=rng(531);let s=`<path d="${this.glassD()}" fill="${PAL.sea2}" opacity=".06"/>`;
  for(let i=0;i<7;i++){const x=40+r()*700,w=4+r()*10;s+=`<path d="M${this.f(x)} ${this.y(Math.asin((x-400)/470),this.GT)+4}l${this.f(28+r()*30)} ${this.f(150+r()*40)}l${this.f(w)} 0l${this.f(-(28+r()*30))} ${this.f(-(150+r()*40))}Z" fill="${PAL.moon}" opacity="${(.02+r()*.03).toFixed(3)}"/>`}
  s+=`<path d="${this.band(this.GS-16,this.GS)}" fill="url(#aSaltDn)" filter="url(#aSalt)" opacity=".55"/>`;
  return s},
 /* the copper dome over the lantern: ribs running to its crown, the cornice ring, the lamp's chimney going up into the vent */
 dome(){const f=this.f,TOP=86,VP=[400,-420];let s=`<path d="${this.pl(this.arc(TOP))}L814 -14L-14 -14Z" fill="${PAL.ink1}"/>`;
  for(let i=-10;i<=10;i++){const t=i*Math.PI/24,x=this.X(t),y=this.y(t,TOP),k=this.K(t),u=(y+14)/(y-VP[1]),x2=x+(VP[0]-x)*u;
   s+=`<path d="M${f(x)} ${f(y)}L${f(x2)} -14" stroke="${PAL.ink0}" stroke-width="${f((i%2?2:5)*k)}"/>`;
   if(i%2===0)s+=`<path d="M${f(x-2*k)} ${f(y)}L${f(x2-2)} -14" stroke="${i<=0?PAL.moonDk:PAL.bronzeDk}" stroke-width=".7" opacity="${i<=0?.18:.22}"/>`}
  s+=`<path d="${this.pl(this.arc(TOP))}L814 -14L-14 -14Z" fill="url(#aX)" opacity=".6"/>`;
  s+=`<path d="${this.band(TOP-8,this.GT)}" fill="${PAL.bronzeDeep}"/><path d="${this.band(TOP-8,this.GT)}" fill="url(#aH)" opacity=".6"/>`
   +`<path d="${this.pl(this.arc(TOP-8))}" stroke="${PAL.bronzeDk}" stroke-width="1" fill="none" opacity=".6"/><path d="${this.pl(this.arc(this.GT))}" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".26"/>`;
  // the chimney: a brass flue from the burner up through the vent at the crown
  s+=`<path d="M392 -14H408L407 108H393Z" fill="${PAL.ink2}"/><path d="M392 -14H408L407 108H393Z" fill="url(#aH)" opacity=".7"/><path d="M393.4 -10V106" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".35"/>`
   +[18,52].map(y=>`<rect x="389" y="${y}" width="22" height="5" fill="${PAL.bronzeDeep}"/><path d="M389 ${y}h22" stroke="${PAL.bronzeDk}" stroke-width=".7" opacity=".6"/>`).join('');
  return s},
 /* the frame of the lantern: rhomb astragals, the middle ring, the mullions (bronze lambdas, thicker as they come nearer) */
 frame(){const f=this.f,M=this.MUL;let s='';
  for(let i=0;i<M.length-1;i++){const a=M[i],b=M[i+1],k=this.K((a+b)/2);
   for(const [Y0,Y1] of [[this.GT,this.GM],[this.GM,this.GS]])for(const [p,q] of [[[a,Y0],[b,Y1]],[[b,Y0],[a,Y1]]]){
    const d=`M${f(this.X(p[0]))} ${f(this.y(p[0],p[1]))}L${f(this.X(q[0]))} ${f(this.y(q[0],q[1]))}`;
    s+=`<path d="${d}" stroke="${PAL.ink0}" stroke-width="${f(2.6*k)}"/><path d="${d}" stroke="${PAL.bronzeDk}" stroke-width="${f(.7*k)}" opacity=".5"/>`}}
  s+=`<path d="${this.pl(this.arc(this.GM))}" stroke="${PAL.ink0}" stroke-width="4.4" fill="none"/><path d="${this.pl(this.arc(this.GM-1.5))}" stroke="${PAL.bronzeDk}" stroke-width="1" fill="none" opacity=".65"/>`;
  for(const t of M){const x=this.X(t),k=this.K(t),y0=this.y(t,this.GT-4),y1=this.y(t,this.GS+2),w=6.4*k;
   s+=`<rect x="${f(x-w/2)}" y="${f(y0)}" width="${f(w)}" height="${f(y1-y0)}" fill="${PAL.ink0}"/><rect x="${f(x-w*.16)}" y="${f(y0)}" width="${f(w*.32)}" height="${f(y1-y0)}" fill="${PAL.bronzeDeep}"/>`
    +`<path d="M${f(x-w/2+.7)} ${f(y0)}V${f(y1)}" stroke="${PAL.moon}" stroke-width=".8" opacity="${t<.1?.3:.14}"/>`}
  return s},
 /* the sill, the riveted cast-iron parapet under it, and the bronze plaque with the light's «signature» */
 parapet(){const f=this.f,M=this.MUL;let s=`<path d="${this.band(this.GS,this.GS+10)}" fill="${PAL.bronzeDk}"/><path d="${this.band(this.GS,this.GS+10)}" fill="url(#aH)" opacity=".55"/><path d="${this.pl(this.arc(this.GS))}" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".32"/>`;
  s+=`<path d="${this.band(this.GS+10,this.PF)}" fill="${PAL.ink2}"/><path d="${this.band(this.GS+10,this.PF)}" fill="url(#aH)" opacity=".7"/>`;
  for(let i=0;i<M.length-1;i++){const t=(M[i]+M[i+1])/2,x=this.X(t);s+=`<path d="M${f(x)} ${f(this.y(t,this.GS+10))}V${f(this.y(t,this.PF))}" stroke="${PAL.ink0}" stroke-width="${f(2.2*this.K(t))}"/><path d="M${f(x+1.4)} ${f(this.y(t,this.GS+10))}V${f(this.y(t,this.PF))}" stroke="${PAL.slateVein}" stroke-width=".5" opacity=".25"/>`}
  for(let t=-1.04;t<=1.04;t+=.055)for(const Y of [this.GS+15,this.PF-7])s+=`<circle cx="${f(this.X(t))}" cy="${f(this.y(t,Y))}" r="${f(1.1*this.K(t))}" fill="${PAL.slateVein}" opacity=".35"/>`;
  s+=`<path d="${this.band(this.PF-14,this.PF)}" fill="${PAL.ink0}" opacity=".55"/>`;
  // the plaque (1931): brass, salt-eaten edges, the characteristic engraved
  s+=`<g transform="rotate(-1.5 226 346)"><rect x="188" y="326" width="76" height="42" rx="2" fill="${PAL.ink0}" transform="translate(1.5 2)"/><rect x="188" y="326" width="76" height="42" rx="2" fill="${PAL.bronzeDk}"/><rect x="188" y="326" width="76" height="42" rx="2" fill="${PAL.patinaDk}" filter="url(#aSalt)" opacity=".3"/><rect x="188" y="326" width="76" height="42" rx="2" fill="url(#aH)" opacity=".35"/>`
   +`<rect x="190.5" y="328.5" width="71" height="37" rx="1.5" fill="none" stroke="${PAL.bronzeDeep}" stroke-width="1.2"/>`
   +`<text x="226" y="338" font-size="6" font-family="GFS Didot, ${FONT}" text-anchor="middle" fill="${PAL.ink0}" opacity=".85" textLength="58" lengthAdjust="spacingAndGlyphs">ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ · 1931</text>`
   +`<text x="226" y="349" font-size="7.4" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.ink0}" opacity=".85" textLength="62" lengthAdjust="spacingAndGlyphs">ΑΝΑΛ. ΛΕΥΚΗ 8″</text>`
   +`<text x="226" y="359" font-size="5" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.ink0}" opacity=".7" textLength="60" lengthAdjust="spacingAndGlyphs">8 ΦΑΤΝΩΜΑΤΑ · 1 ΓΥΡΟΣ 32″</text>`
   +`<path d="M189 327H263" stroke="${PAL.lampHi}" stroke-width=".7" opacity=".3"/>${[[192,330],[260,330],[192,364],[260,364]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.2" fill="${PAL.bronzeDeep}"/>`).join('')}</g>`;
  return s},
 /* the floor: iron chequer plate in rings round the pedestal; the stairwell opening at the bottom left */
 floor(){const f=this.f;const D=`${this.pl(this.arc(this.PF))}L814 512L-14 512Z`;
  let s=`<clipPath id="lrFl"><path d="${D}"/></clipPath><pattern id="lrChq" width="9" height="5" patternUnits="userSpaceOnUse"><path d="M1 3.6l3 -1.8M5.5 1.6l3 1.8" stroke="${PAL.slateVein}" stroke-width=".6" opacity=".35"/></pattern>`;
  s+=`<path d="${D}" fill="${PAL.slate}"/><path d="${D}" fill="url(#lrChq)"/><g clip-path="url(#lrFl)">`;
  for(const [rx,ry] of [[150,22],[262,42],[390,68],[540,98]])s+=`<ellipse cx="400" cy="414" rx="${rx}" ry="${ry}" fill="none" stroke="${PAL.ink0}" stroke-width="1.6" opacity=".8"/><ellipse cx="400" cy="413" rx="${rx}" ry="${ry}" fill="none" stroke="${PAL.moonDk}" stroke-width=".5" opacity=".12"/>`;
  for(let i=0;i<=12;i++){const a=Math.PI*i/12,c=Math.cos(a),sn=Math.sin(a);s+=`<path d="M${f(400+150*c)} ${f(414+22*sn)}L${f(400+700*c)} ${f(414+120*sn)}" stroke="${PAL.ink0}" stroke-width="1.3" opacity=".7"/>`}
  s+=`</g><path d="${D}" fill="url(#aH)" opacity=".45"/>`
   +`<linearGradient id="lrFg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}" stop-opacity=".1"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".75"/></linearGradient><path d="${D}" fill="url(#lrFg)"/>`;
  // the stairwell: a black mouth in the floor, the top treads of the spiral turning down into it
  const W='M-14 452Q42 446 98 458Q140 470 150 512H-14Z';
  s+=`<path d="${W}" fill="${PAL.ink0}"/>`;
  for(let i=0;i<4;i++){const y=470+i*11;s+=`<path d="M${-6+i*10} ${y}Q${50+i*6} ${y-8} ${112-i*12} ${y+6}" stroke="${PAL.ink3}" stroke-width="2.4" fill="none" opacity="${(.7-i*.15).toFixed(2)}"/>`}
  s+=`<path d="M-12 452.6Q42 446.6 98 458.6Q140 470.6 149 510" stroke="${PAL.bronzeDk}" stroke-width="1.4" fill="none" opacity=".6"/>`;
  return s},
 /* the pedestal: a fluted cast-iron column, the roller ring the lens turns on, the clockwork box with its crank (left) */
 ped(){const f=this.f;let s=`<ellipse cx="400" cy="415" rx="100" ry="13" fill="${PAL.ink0}"/><ellipse cx="400" cy="411" rx="95" ry="12" fill="${PAL.ink3}"/><ellipse cx="400" cy="411" rx="95" ry="12" fill="url(#aH)" opacity=".6"/><path d="M306 410A95 12 0 0 1 494 410" stroke="${PAL.moonDk}" stroke-width=".9" fill="none" opacity=".3"/>`;
  s+=`<path d="M346 312H454L468 408H332Z" fill="${PAL.ink2}"/>`;
  for(let i=1;i<9;i++){const u=i/9,x0=346+108*u,x1=332+136*u;s+=`<path d="M${f(x0)} 314L${f(x1)} 406" stroke="${PAL.ink0}" stroke-width="2" opacity=".75"/><path d="M${f(x0+1.4)} 314L${f(x1+1.6)} 406" stroke="${u<.5?PAL.moonDk:PAL.slateVein}" stroke-width=".5" opacity="${u<.5?.22:.12}"/>`}
  s+=`<path d="M346 312H454L468 408H332Z" fill="url(#aH)" opacity=".55"/><path d="M347 313L333.5 407" stroke="${PAL.moon}" stroke-width="1" opacity=".3"/>`;
  // the roller ring under the lens: bronze, toothed
  s+=`<path d="M316 298H484V313H316Z" fill="${PAL.bronzeDeep}"/><path d="M316 298H484" stroke="${PAL.bronzeDk}" stroke-width="1.2" opacity=".8"/>`;
  for(let x=318;x<484;x+=5.2)s+=`<rect x="${f(x)}" y="305" width="2.2" height="6" fill="${PAL.ink0}" opacity=".85"/>`;
  // the clockwork box: brass door with a window on its great wheel, the crank on its axle
  s+=`<rect x="290" y="326" width="60" height="64" rx="3" fill="${PAL.ink0}" transform="translate(2 2)"/><rect x="290" y="326" width="60" height="64" rx="3" fill="${PAL.bronzeDeep}"/><rect x="290" y="326" width="60" height="64" rx="3" fill="url(#aH)" opacity=".6"/>`
   +`<circle cx="320" cy="354" r="20" fill="${PAL.ink0}"/>`;
  for(let i=0;i<20;i++){const a=i*Math.PI/10;s+=`<rect x="318.6" y="335" width="2.8" height="4" fill="${PAL.bronzeDk}" transform="rotate(${(a*180/Math.PI).toFixed(1)} 320 354)"/>`}
  s+=`<circle cx="320" cy="354" r="15" fill="none" stroke="${PAL.bronzeDk}" stroke-width="2.2"/><circle cx="320" cy="354" r="3.4" fill="${PAL.bronzeDk}"/>${[0,1,2,3,4,5].map(i=>`<path d="M320 354L${f(320+14*Math.cos(i*1.047+.3))} ${f(354+14*Math.sin(i*1.047+.3))}" stroke="${PAL.bronzeDk}" stroke-width="1.2"/>`).join('')}`
   +`<path d="M291 327H349" stroke="${PAL.moon}" stroke-width=".8" opacity=".3"/><path d="M291 327V389" stroke="${PAL.moon}" stroke-width=".8" opacity=".25"/>`
   +`<path d="M290 378H274L266 392" stroke="${PAL.ink0}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M290 377H274L266 391" stroke="${PAL.bronzeDk}" stroke-width="1.4" fill="none"/><rect x="261" y="389" width="9" height="13" rx="3" fill="${PAL.bronzeDeep}"/><path d="M262 390V401" stroke="${PAL.moon}" stroke-width=".7" opacity=".35"/>`
   +`<text x="320" y="386" font-size="4.6" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.gold}" opacity=".35" letter-spacing=".6">1931</text>`;
  return s},
 /* Ζ8β: Pantelis's lantern hanging by its brass ring from the pin (S.f.hook): the flame choked, the glass smoked, swinging a little */
 hookM:`<path d="M0 0Q-4 4 -3 9" stroke="${PAL.bronzeDk}" stroke-width="1.6" fill="none"/><path d="M-9 10Q-3 5 3 10" stroke="${PAL.ink2}" stroke-width="1.6" fill="none"/>`
  +`<path d="M-8 12H2L1 14H-7Z" fill="${PAL.bronzeDeep}"/><rect x="-8" y="14" width="10" height="15" rx="1.6" fill="${PAL.ink2}"/><rect x="-6.6" y="15.4" width="7.2" height="12" rx="1" fill="${PAL.stoneDk}" opacity=".55"/>`
  +`<path d="M-6 17Q-3 15 0 18" stroke="${PAL.ink0}" stroke-width="2" fill="none" opacity=".6"/><path d="M-9 29H3V32H-9Z" fill="${PAL.bronzeDeep}"/><path d="M-7.6 15V28" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".4"/>`,
 /* ΑΡΓΟΣ's brake, bolted crooked onto the bronze: grey plastic, four new screws, a label, the LED socket, the maintenance pin */
 brake(){const out=!!S.f.lensPin;let s=`<g transform="rotate(4 476 349)"><rect x="452" y="326" width="48" height="46" rx="2" fill="${PAL.ink0}" transform="translate(1.6 2)"/><rect x="452" y="326" width="48" height="46" rx="2" fill="${PAL.slate}"/><rect x="452" y="326" width="48" height="46" rx="2" fill="${PAL.stoneDk}" opacity=".35"/>`
   +`<path d="M452.6 371V326.6H499" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".4"/>`
   +[[455,329],[497,329],[455,369],[497,369]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="${PAL.stone}" opacity=".6"/>`).join('')
   +`<circle cx="488" cy="337" r="3.4" fill="${PAL.ink0}"/><circle cx="488" cy="337" r="2.1" fill="${PAL.argosDeep}"/>`
   +`<rect x="455" y="346" width="42" height="11" fill="${PAL.paper}" opacity=".3"/><text x="476" y="350.8" font-size="3.6" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${PAL.paperInk}" opacity=".85" textLength="38" lengthAdjust="spacingAndGlyphs">ΗΛΕΚΤΡ. ΦΡΕΝΟ</text><text x="476" y="355.4" font-size="3.6" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="${PAL.paperInk}" opacity=".85" textLength="38" lengthAdjust="spacingAndGlyphs">ΧΕΙΡΙΣΜΟΣ: ΑΡΓΟΣ</text>`
   +(out&&S.f.hook?`<g transform="translate(455 386)">${LR.hookM}</g>`:'')   /* Ζ8β (SCENARIO §10.9): the lantern hangs from the pin by its ring, out */
   +(out?`<circle cx="459" cy="364" r="2" fill="${PAL.ink0}"/><path d="M459 364Q452 376 455 384" stroke="${PAL.stoneDk}" stroke-width=".8" fill="none"/><circle cx="455" cy="387" r="3.2" fill="none" stroke="${PAL.stone}" stroke-width="1.2" opacity=".7"/><path d="M455 384L452 398" stroke="${PAL.stone}" stroke-width="1.6" opacity=".7"/>`
       :`<circle cx="459" cy="364" r="3.6" fill="none" stroke="${PAL.stone}" stroke-width="1.3" opacity=".75"/><path d="M462 364H468" stroke="${PAL.stone}" stroke-width="1.6" opacity=".7"/>`)
   +`</g><path d="M478 372Q482 392 470 404Q520 414 560 410Q700 404 820 420" stroke="${PAL.ink0}" stroke-width="3.2" fill="none"/><path d="M478 372Q482 392 470 404" stroke="${PAL.slateVein}" stroke-width=".5" fill="none" opacity=".35"/>`;
  return s},
 /* the lens: thick glass over the view, prism rings above and below the belt, four bull's-eye panels facing us, the burner */
 lens(){const f=this.f,lt=beamOn(),pw=lt||!!S.f.power,D=this.lensD,cx=400;let s='';
  s+=`<path d="${D}" fill="${PAL.ink1}" opacity=".5"/><path d="${D}" fill="${PAL.sea2}" opacity=".16"/>`;
  const ring=(y,up,a)=>{const r=this.lr(y),ry=Math.max(2,r*.085);return `<path d="M${f(cx-r)} ${f(y)}A${f(r)} ${f(ry)} 0 0 ${up?1:0} ${f(cx+r)} ${f(y)}" stroke="${PAL.ink0}" stroke-width="2" fill="none"/>`
   +`<path d="M${f(cx-r)} ${f(y-1)}A${f(r)} ${f(ry)} 0 0 ${up?1:0} ${f(cx+r)} ${f(y-1)}" stroke="${lt?PAL.lampHi:PAL.moon}" stroke-width=".8" fill="none" opacity="${a}" stroke-dasharray="${f(r*.9)} ${f(r*3)}"/>`};
  for(let i=0;i<9;i++){const y=118+i*6;s+=ring(y,1,lt?.55:(.22+.03*i).toFixed(2))}
  for(let i=0;i<7;i++){const y=258+i*6;s+=ring(y,0,lt?.45:.2)}
  // the belt: bronze frame rings and the panels' edges (8 panels, the lens at rest 22.5° off)
  s+=`<path d="M304 170A96 8 0 0 1 496 170" stroke="${PAL.ink0}" stroke-width="4" fill="none"/><path d="M304 252A96 8 0 0 0 496 252" stroke="${PAL.ink0}" stroke-width="4" fill="none"/>`
   +`<path d="M304 168.6A96 8 0 0 1 496 168.6" stroke="${PAL.bronzeDk}" stroke-width="1.2" fill="none" opacity=".7"/><path d="M304 250.6A96 8 0 0 0 496 250.6" stroke="${PAL.bronzeDk}" stroke-width="1.2" fill="none" opacity=".7"/>`;
  for(const d of [-67.5,-22.5,22.5,67.5]){const a=d*Math.PI/180,x=cx+96*Math.sin(a),w=3.2*Math.cos(a)+1;s+=`<rect x="${f(x-w/2)}" y="172" width="${f(w)}" height="78" fill="${PAL.ink0}"/><rect x="${f(x-w*.15)}" y="172" width="${f(w*.3)}" height="78" fill="${PAL.bronzeDeep}"/>`}
  for(const d of [-45,0,45]){const a=d*Math.PI/180,x=cx+96*Math.sin(a),kx=Math.cos(a);
   for(let j=1;j<=6;j++){const rr=j*6;s+=`<ellipse cx="${f(x)}" cy="211" rx="${f(rr*kx)}" ry="${rr}" fill="none" stroke="${PAL.ink0}" stroke-width="1.1" opacity=".75"/>`
    +`<path d="M${f(x-rr*kx*.7)} ${f(211-rr*.7)}A${f(rr*kx)} ${rr} 0 0 1 ${f(x)} ${211-rr}" stroke="${lt?PAL.lampHi:PAL.moon}" stroke-width=".7" fill="none" opacity="${lt?.6:(.12+.04*j).toFixed(2)}"/>`}}
  // the burner inside (seen through the middle bull's eye): dead / an ember once the power is back / the core when lit
  s+=`<rect x="396" y="214" width="8" height="40" fill="${PAL.ink0}" opacity=".7"/><circle cx="400" cy="211" r="6" fill="${PAL.ink0}" opacity=".8"/>`;
  if(lt)s+=`<radialGradient id="lrCore"><stop offset="0" stop-color="${PAL.lampCore}"/><stop offset=".25" stop-color="${PAL.lampHi}" stop-opacity=".85"/><stop offset=".6" stop-color="${PAL.lamp}" stop-opacity=".25"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient><ellipse cx="400" cy="211" rx="70" ry="86" fill="url(#lrCore)"/>`;
  else if(pw)s+=`<circle cx="400" cy="211" r="2.4" fill="${PAL.rust}" opacity=".9"/>`;
  s+=`<path d="${D}" fill="none" stroke="${PAL.ink0}" stroke-width="2.4"/><path d="M366 114Q330 128 304 170V252" stroke="${PAL.moon}" stroke-width=".9" fill="none" opacity=".3" transform="translate(1.4 0)"/>`;
  return s},
 litWash(){return `<radialGradient id="lrLit" gradientUnits="userSpaceOnUse" cx="400" cy="211" r="460"><stop offset="0" stop-color="${PAL.lamp}" stop-opacity=".2"/><stop offset=".45" stop-color="${PAL.lamp}" stop-opacity=".07"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient><rect x="-10" y="-10" width="820" height="520" fill="url(#lrLit)"/>`},
 /* front: the brass handrail round the stairwell (always in front of Aris) */
 railM:'',
 /* a crate of spare lamps (bulbs in straw) standing on the floor: Aris walks behind it */
 spareM:''
};
LR.railM=(()=>{let s='';const posts=[[8,452],[44,455],[78,464],[104,478]];
 for(const [x,y] of posts)s+=`<path d="M${x} ${y}V${y-36}" stroke="${PAL.ink0}" stroke-width="4.4"/><path d="M${x-.8} ${y}V${y-36}" stroke="${PAL.bronzeDk}" stroke-width="1.3"/>`;
 const d='M-12 414Q8 414 44 419Q80 426 104 442L122 470';
 s+=`<path d="${d}" stroke="${PAL.ink0}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${PAL.bronzeDk}" stroke-width="2.2" fill="none"/><path d="${d}" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".4" transform="translate(-.6 -1.4)"/>`
  +`<path d="M-12 438Q20 438 52 444Q84 452 106 466" stroke="${PAL.ink0}" stroke-width="2.4" fill="none"/>`;
 return s})();
LR.spareM=(()=>{const x0=608,x1=670,y0=420,y1=452;let s=`<ellipse cx="${(x0+x1)/2}" cy="${y1+1}" rx="38" ry="4" fill="${PAL.ink0}" opacity=".6"/>`
  +`<path d="M${x1} ${y0}L${x1+8} ${y0-5}V${y1-5}L${x1} ${y1}Z" fill="${PAL.ink1}"/><path d="M${x0} ${y0}L${x0+8} ${y0-5}H${x1+8}L${x1} ${y0}Z" fill="${PAL.bronzeDeep}"/>`
  +`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${PAL.bronzeDeep}"/><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="url(#aH)" opacity=".7"/>`
  +[8,18].map(d=>`<path d="M${x0} ${y0+d}H${x1}" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".8"/>`).join('')
  +`<path d="M${x0+.8} ${y1}V${y0+.8}H${x1}" stroke="${PAL.moon}" stroke-width=".8" fill="none" opacity=".35"/>`
  +`<text x="${(x0+x1)/2}" y="${y0+15}" font-size="5.6" font-family="Advent Pro, ${FONT}" font-weight="700" text-anchor="middle" fill="${PAL.stone}" opacity=".35" textLength="48" lengthAdjust="spacingAndGlyphs">ΛΥΧΝΙΕΣ 1000W</text>`
  +[0,1,2,3].map(i=>`<ellipse cx="${x0+14+i*12}" cy="${y0-3}" rx="4.4" ry="5" fill="${PAL.ink2}"/><path d="M${x0+11+i*12} ${y0-6}q2 -2 4 -1" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".45"/>`).join('')
  +`<path d="M${x0+4} ${y0-1}q10 -5 20 -1q12 -5 22 0q8 -4 16 1" stroke="${PAL.sand}" stroke-width="1.2" fill="none" opacity=".6"/>`;
 return s})();


/* ---------- Ζ8α: the café of kyra-Maria (SCENARIO §10.9) — the one warm room of the night ----------
   One front layer (an interior: no parallax). The light is human (§5.1–5.2): the iron stove's slits low on the left and the paraffin
   lamp hanging over the marble table; the cold comes only through the tall window at the back — the harbour, the sea and, far out on
   its cape, the lighthouse, whose flash crosses the glass every 8 s (js/render.js farLamp + the window's shaft and sweep) and in Κ1.Τ
   STOPS in it, the whole room white. No red anywhere in here, ever (§10.9): the vigil glass of the icon is amber, the blanket is
   wool-grey, the receiver is black. Live (js/render.js): sc.warm (the flames breathing), sc.fire (their warm key on Aris and the
   islanders), sc.clock (the wall clock's hands = the game's clock, its pendulum = the café's tick), sc.farLamp, sc.shaft. */
const CF={
 /* the six panes of the window (the glass: js/render.js clips the far lamp to it, js/atmo.js puts its rain and beads on it) */
 ap:'M442 140H524V192H442ZM528 140H610V192H528ZM442 196H524V246H442ZM528 196H610V246H528ZM442 250H524V298H442ZM528 250H610V298H528Z',
 far:[586,192],   // the lighthouse's lantern, seen through the glass
 /* the room's box: the ceiling, the back wall (lime over a sea-green dado), the left wall with the door, the floorboards */
 room(){const r=rng(808);let s=`<defs><radialGradient id="cfLamp" cx="420" cy="150" r="340" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PAL.lamp}" stop-opacity=".56"/><stop offset=".38" stop-color="${PAL.lamp}" stop-opacity=".24"/><stop offset="1" stop-color="${PAL.lamp}" stop-opacity="0"/></radialGradient>
  <radialGradient id="cfStove" cx="230" cy="372" r="190" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PAL.lamp}" stop-opacity=".42"/><stop offset=".4" stop-color="${PAL.bronze}" stop-opacity=".14"/><stop offset="1" stop-color="${PAL.bronze}" stop-opacity="0"/></radialGradient>
  <linearGradient id="cfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}"/><stop offset=".7" stop-color="${PAL.ink3}"/><stop offset="1" stop-color="${PAL.sea2}"/></linearGradient>
  <linearGradient id="cfSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.sea1}"/><stop offset="1" stop-color="${PAL.ink0}"/></linearGradient>
  <linearGradient id="cfFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.bronzeDeep}" stop-opacity=".55"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".2"/></linearGradient>
  <radialGradient id="cfVig" cx="400" cy="260" r="470" gradientUnits="userSpaceOnUse"><stop offset=".45" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".72"/></radialGradient></defs>`;
  // the ceiling: old boards and three joists running back to the wall's beam, warm only round the lamp
  s+=`<rect width="800" height="64" fill="${PAL.ink1}"/>`;
  for(let x=-40;x<860;x+=26+r()*10)s+=`<path d="M${x.toFixed(1)} 0L${(70+(x-70)*.86).toFixed(1)} 56" stroke="${PAL.ink0}" stroke-width="1" opacity=".7"/>`;
  for(const jx of [180,420,660])s+=`<path d="M${jx-14} 0H${jx+14}L${70+(jx-70)*.86+9} 56H${70+(jx-70)*.86-9}Z" fill="${PAL.bronzeDeep}"/><path d="M${jx-14} 0H${jx+14}L${70+(jx-70)*.86+9} 56H${70+(jx-70)*.86-9}Z" fill="url(#aH)" opacity=".7"/>`
   +`<path d="M${jx-14} 0L${70+(jx-70)*.86-9} 56" stroke="${PAL.lamp}" stroke-width=".8" opacity="${jx===420?.35:.12}"/>`;
  s+=`<rect x="60" y="52" width="740" height="12" fill="${PAL.bronzeDeep}"/><path d="M60 63.5H800" stroke="${PAL.lamp}" stroke-width="1" opacity=".22"/><rect x="60" y="52" width="740" height="12" fill="url(#aH)" opacity=".6"/>`;
  // the back wall: lime-wash over stone (in shadow it is ink; the lamp and the stove warm it), a sea-green dado with its rail
  s+=`<rect x="64" y="64" width="736" height="334" fill="${PAL.ink2}"/><rect x="64" y="64" width="736" height="334" fill="${PAL.bronzeDeep}" opacity=".55"/><rect x="64" y="64" width="736" height="334" fill="${PAL.lime}" opacity=".1"/>`
   +`<rect x="64" y="64" width="736" height="334" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".16"/>`
   +`<rect x="64" y="300" width="736" height="98" fill="${PAL.sea2}" opacity=".42"/><rect x="64" y="300" width="736" height="98" fill="url(#aH)" opacity=".4"/>`
   +`<path d="M64 300H800" stroke="${PAL.ink0}" stroke-width="3"/><path d="M64 298.4H800" stroke="${PAL.lampHi}" stroke-width=".8" opacity=".28"/>`
   +`<path d="M64 394H800" stroke="${PAL.ink0}" stroke-width="5" opacity=".8"/>`;
  // damp creeping up from the dado and down from the beam (the lime is old)
  for(let i=0;i<14;i++){const x=70+r()*720,w=20+r()*50,up=r()<.5;s+=`<path d="M${x.toFixed(1)} ${up?300:64}q${(w*.5).toFixed(1)} ${up?-(10+r()*16).toFixed(1):(8+r()*14).toFixed(1)} ${w.toFixed(1)} 0z" fill="${PAL.ink1}" opacity="${(.16+r()*.14).toFixed(2)}"/>`}
  // the left wall, running back to the door
  s+=`<path d="M0 0L64 64V398L0 474Z" fill="${PAL.ink1}"/><path d="M0 0L64 64V398L0 474Z" fill="${PAL.lime}" opacity=".05"/><path d="M0 0L64 64V398L0 474Z" fill="url(#aX)" opacity=".5"/>`
   +`<path d="M0 360L64 300V398L0 474Z" fill="${PAL.sea2}" opacity=".35"/><path d="M64 64V398" stroke="${PAL.ink0}" stroke-width="2"/>`;
  // the floor: wide boards running to the window, worn pale where people walk, warm round the stove and under the lamp
  s+=`<path d="M0 474L64 398H800V500H0Z" fill="${PAL.ink2}"/><path d="M0 474L64 398H800V500H0Z" fill="url(#cfFloor)"/>`;
  for(let i=0;i<26;i++){const xb=64+i*30,xf=430+(xb-430)*1.66;s+=`<path d="M${xb} 398L${xf.toFixed(1)} 500" stroke="${PAL.ink0}" stroke-width="${(1+i%3*.3).toFixed(1)}" opacity=".55"/>`}
  for(let i=0;i<5;i++){const y=404+i*i*4.6;s+=`<path d="M${(64-(y-398)*1.1).toFixed(1)} ${y.toFixed(1)}H800" stroke="${PAL.ink0}" stroke-width=".6" opacity=".18"/>`}
  s+=`<ellipse cx="420" cy="440" rx="230" ry="40" fill="${PAL.lamp}" opacity=".09"/><ellipse cx="420" cy="452" rx="250" ry="34" fill="${PAL.stone}" opacity=".05"/><rect y="440" width="800" height="60" fill="url(#aH)" opacity=".4"/>`;
  return s},
 /* the window: what is out there (sky, the mole's two lamps, the sea, the cape and the lighthouse), the frame, the sill */
 window(){const lt=beamOn(),r=rng(214),dw=dawnLit();   /* Ζ8β: at dawn the glass holds the pale sky, the low sun, a sea gone grey-silver */
  let v=`<rect x="442" y="140" width="168" height="158" fill="${dw?'url(#aDawnSky)':'url(#cfSky)'}"/>`;
  if(dw)v+=`<circle cx="500" cy="236" r="60" fill="url(#aSun)" opacity=".7"/><circle cx="500" cy="236" r="6" fill="${PAL.lampCore}" opacity=".9"/>`;
  else for(let i=0;i<9;i++)v+=`<circle cx="${(446+r()*160).toFixed(1)}" cy="${(144+r()*60).toFixed(1)}" r="${(.5+r()*.6).toFixed(2)}" fill="${PAL.salt}" opacity="${(.25+r()*.4).toFixed(2)}"/>`;
  if(!dw)v+=`<circle cx="470" cy="156" r="34" fill="url(#gMoon)"/>`;v+=`<path d="M442 176Q480 166 520 172Q560 160 610 170V188Q560 180 520 186Q480 178 442 190Z" fill="${PAL.ink1}" opacity=".8"/><path d="M450 172Q484 164 516 171" stroke="${PAL.moonDk}" stroke-width=".8" fill="none" opacity=".45"/>`;
  v+=`<rect x="442" y="236" width="168" height="62" fill="${dw?'url(#aDawnSea)':'url(#cfSea)'}"/>`;
  for(let i=0;i<7;i++){const y=242+i*7,x=446+r()*120;v+=`<path d="M${x.toFixed(1)} ${y}h${(10+r()*26).toFixed(1)}" stroke="${PAL.sea3}" stroke-width=".8" opacity="${(.12+r()*.18).toFixed(2)}"/>`}
  // the far cape and its tower (stone, matte bands; the lantern dark unless the light turns — its flash is live)
  v+=`<path d="M536 238Q552 236 562 226Q576 214 596 212Q606 212 612 216V240H536Z" fill="${PAL.ink1}"/><path d="M548 232Q562 224 576 216Q590 211 604 213" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".35"/>`
   +`<rect x="583" y="196" width="6.4" height="18" fill="${PAL.stone}" opacity=".5"/><rect x="586.4" y="196" width="3" height="18" fill="${PAL.ink1}" opacity=".5"/><path d="M583 201h6.4M583 207h6.4" stroke="${PAL.ink2}" stroke-width="1.4" opacity=".7"/>`
   +`<rect x="582.6" y="189" width="7.2" height="6.4" fill="${lt?PAL.lampHi:PAL.ink3}"/><path d="M581.6 189L586.2 185L590.8 189Z" fill="${PAL.ink1}"/>`;
  // the mole on the left: its two lamps and their broken gold in the water
  v+=`<path d="M442 246L500 244L506 248H442Z" fill="${PAL.ink0}"/>`+[[458,242],[492,241]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5" fill="url(#aWarm)"/><rect x="${x-.7}" y="${y-.9}" width="1.4" height="1.8" fill="${PAL.lamp}"/><path d="M${x} ${y+6}v2M${x-.6} ${y+10}v3M${x+.4} ${y+15}v2" stroke="${PAL.lamp}" stroke-width="1" opacity=".5"/>`).join('');
  // the room's own lamp, reflected in the upper left pane (the glass is black: it is a mirror too)
  v+=`<ellipse cx="482" cy="164" rx="5" ry="8" fill="${PAL.lamp}" opacity=".16"/><ellipse cx="482" cy="166" rx="1.6" ry="3" fill="${PAL.lampHi}" opacity=".3"/>`;
  // the frame: the outer case, the sash, the mullion and the two bars, the sill with its warm lip
  const fr=`<path d="M430 128H622V310H430ZM442 140V298H610V140Z" fill="${PAL.bronzeDeep}" fill-rule="evenodd"/><path d="M430 128H622V310H430ZM442 140V298H610V140Z" fill="${PAL.sea2}" fill-rule="evenodd" opacity=".45"/>`
   +`<rect x="524" y="140" width="4" height="158" fill="${PAL.bronzeDeep}"/><rect x="442" y="192" width="168" height="4" fill="${PAL.bronzeDeep}"/><rect x="442" y="246" width="168" height="4" fill="${PAL.bronzeDeep}"/>`
   +`<path d="M442 140.6H610M442 192.6H610M442 246.6H610M524.6 140V298" stroke="${PAL.moon}" stroke-width=".7" opacity=".3"/>`
   +`<path d="M430 128.6H622M430.6 128V310" stroke="${PAL.lamp}" stroke-width=".9" opacity=".3"/><path d="M621.5 128V310" stroke="${PAL.ink0}" stroke-width="2" opacity=".8"/>`
   +`<path d="M422 298H630L636 312H416Z" fill="${PAL.stone}" opacity=".5"/><path d="M422 298H630L636 312H416Z" fill="${PAL.bronzeDeep}" opacity=".5"/><path d="M416 312H636V318H416Z" fill="${PAL.ink1}"/><path d="M422 298.6H630" stroke="${PAL.lampHi}" stroke-width=".9" opacity=".45"/>`
   +`<path d="M430 128L418 122H634L622 128Z" fill="${PAL.ink1}"/>`;
  return v+fr},
 /* the binoculars on the sill, turned to the cape (Κ1.Α); a geranium tin at the other end */
 bino(){return `<g transform="translate(470,298)"><path d="M-11 0V-7Q-11 -11 -7 -11H-2Q1 -11 1 -7V0ZM2 0V-7Q2 -11 6 -11H10Q13 -11 13 -7V0Z" fill="${PAL.ink1}"/><path d="M1 -7H2" stroke="${PAL.ink1}" stroke-width="2.4"/>`
  +`<circle cx="-5" cy="-2.2" r="2.2" fill="${PAL.sea3}" opacity=".7"/><circle cx="7.5" cy="-2.2" r="2.2" fill="${PAL.sea3}" opacity=".7"/><path d="M-10.5 -10.4H12.5" stroke="${PAL.lampHi}" stroke-width=".7" opacity=".7"/><path d="M-10 -5H0M3 -5H12" stroke="${PAL.bronzeDk}" stroke-width=".8" opacity=".6"/></g>`
  +`<g transform="translate(600,298)"><path d="M-8 0L-7 -10H7L8 0Z" fill="${PAL.patinaDk}"/><path d="M-7 -10H7" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".4"/><path d="M-2 -10Q-6 -20 -10 -22M0 -10Q1 -22 4 -26M2 -10Q8 -16 12 -15" stroke="${PAL.ink3}" stroke-width="1.3" fill="none"/>`
  +`<circle cx="-10" cy="-22" r="3" fill="${PAL.ink3}"/><circle cx="4" cy="-26" r="3.4" fill="${PAL.ink3}"/><circle cx="12" cy="-15" r="2.6" fill="${PAL.ink3}"/></g>`},
 /* on the back wall: the late husband's caique in a frame, the icon on its corner shelf with an AMBER vigil glass, a calendar */
 walls(){return `<g transform="translate(326,166)"><rect width="66" height="48" fill="${PAL.bronzeDeep}"/><rect x="4" y="4" width="58" height="40" fill="${PAL.paper}" opacity=".5"/><rect x="4" y="4" width="58" height="40" fill="${PAL.ink2}" opacity=".45"/>`
  +`<path d="M10 34Q33 38 56 34L52 40H14Z" fill="${PAL.ink2}" opacity=".8"/><path d="M33 34V12M33 13L46 32H33M33 15L22 30H33" stroke="${PAL.ink2}" stroke-width="1" fill="${PAL.paper}" fill-opacity=".35" opacity=".85"/><path d="M8 40H58" stroke="${PAL.ink2}" stroke-width=".6" opacity=".5"/>`
  +`<path d="M.6 48V.6H66" stroke="${PAL.lamp}" stroke-width=".8" fill="none" opacity=".4"/><path d="M33 -10L18 0M33 -10L48 0" stroke="${PAL.ink0}" stroke-width=".6" opacity=".6"/></g>`
  +`<g transform="translate(118,132)"><path d="M-26 40H26L22 46H-22Z" fill="${PAL.bronzeDeep}"/><rect x="-14" y="2" width="28" height="36" fill="${PAL.bronzeDk}"/><rect x="-11" y="5" width="22" height="30" fill="${PAL.gold}" opacity=".55"/>`
  +`<path d="M0 12a4 4 0 1 0 .01 0Z" fill="${PAL.bronzeDeep}" opacity=".8"/><path d="M-6 35Q-6 20 0 18Q6 20 6 35Z" fill="${PAL.bronzeDeep}" opacity=".75"/><circle cx="0" cy="12" r="6.5" fill="none" stroke="${PAL.lampHi}" stroke-width=".8" opacity=".6"/>`
  +`<path d="M0 46V54" stroke="${PAL.ink0}" stroke-width=".7"/><path d="M-4 54H4L3 61Q0 63 -3 61Z" fill="${PAL.gold}" opacity=".75"/><path d="M0 58q-1.5 -2 0 -4q1.5 2 0 4z" fill="${PAL.lampCore}"/></g>`
  +`<g transform="translate(268,214)"><rect width="30" height="40" fill="${PAL.paper}" opacity=".42"/><rect width="30" height="9" fill="${PAL.sea2}" opacity=".7"/><text x="15" y="31" font-size="16" font-family="GFS Didot, serif" text-anchor="middle" fill="${PAL.paperInk}" opacity=".8">12</text><path d="M15 -4V1" stroke="${PAL.ink0}" stroke-width=".8"/></g>`},
 /* the wall clock over the counter (its hands and pendulum are live: js/render.js sc.clock) */
 clock(){return `<g transform="translate(716,96)"><path d="M-22 -26H22V20L14 30V78H-14V30L-22 20Z" fill="${PAL.bronzeDeep}"/><path d="M-22 -26H22V20L14 30V78H-14V30L-22 20Z" fill="url(#aH)" opacity=".5"/>`
  +`<circle cy="0" r="17" fill="${PAL.paper}" opacity=".62"/><circle cy="0" r="17" fill="none" stroke="${PAL.bronzeDk}" stroke-width="1.6"/>`
  +Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,x=Math.sin(a),y=-Math.cos(a);return `<path d="M${(x*13.5).toFixed(2)} ${(y*13.5).toFixed(2)}L${(x*(i%3?15:16)).toFixed(2)} ${(y*(i%3?15:16)).toFixed(2)}" stroke="${PAL.paperInk}" stroke-width="${i%3?.6:1.2}"/>`}).join('')
  +`<rect x="-9" y="34" width="18" height="40" fill="${PAL.ink0}" opacity=".75"/><rect x="-9" y="34" width="18" height="40" fill="none" stroke="${PAL.bronzeDk}" stroke-width=".8"/><path d="M-7 36L-2 72" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".25"/>`
  +`<path d="M-21.4 20V-25.4H22" stroke="${PAL.lamp}" stroke-width=".8" fill="none" opacity=".4"/></g>`},
 /* the stove: a cast-iron belly on three short legs, its door with three glowing slits, the pipe up and into the wall, a briki on top */
 stove(){return `<path d="M226 312V100Q226 92 234 92H246V102H236V312Z" fill="${PAL.ink1}"/><path d="M227 312V101" stroke="${PAL.lamp}" stroke-width=".9" opacity=".3"/><path d="M224 180H238M224 250H238" stroke="${PAL.ink0}" stroke-width="2"/><rect x="246" y="88" width="8" height="18" fill="${PAL.ink0}"/>`
  +`<path d="M212 394L208 404M248 394L252 404M230 396V404" stroke="${PAL.ink0}" stroke-width="3"/>`
  +`<path d="M204 320Q202 356 206 392H254Q258 356 256 320Z" fill="${PAL.ink1}"/><path d="M206 392H254L252 398H208Z" fill="${PAL.ink0}"/>`
  +`<path d="M204 320Q202 356 206 392" stroke="${PAL.lamp}" stroke-width="1.2" fill="none" opacity=".3"/><path d="M254 392Q258 356 256 320" stroke="${PAL.ink0}" stroke-width="2" fill="none"/>`
  +`<path d="M200 312H260L256 322H204Z" fill="${PAL.bronzeDeep}"/><path d="M200 312.6H260" stroke="${PAL.lampHi}" stroke-width=".8" opacity=".5"/>`
  +`<path d="M204 334H256M204 380H256" stroke="${PAL.bronzeDeep}" stroke-width="2.4"/>`
  +`<rect x="216" y="346" width="28" height="30" rx="2" fill="${PAL.ink0}"/><rect x="216" y="346" width="28" height="30" rx="2" fill="none" stroke="${PAL.bronzeDk}" stroke-width="1"/>`
  +[352,359,366].map(y=>`<rect x="220" y="${y}" width="20" height="3" rx="1.5" fill="url(#aWin)"/>`).join('')+`<circle cx="241" cy="361" r="1.4" fill="${PAL.gold}"/>`
  +`<path d="M216 377H244" stroke="${PAL.lamp}" stroke-width=".8" opacity=".45"/>`
  // the briki on the hob, its long handle out to the room
  +`<path d="M218 312L219 302Q224 299 229 302L230 312Z" fill="${PAL.bronzeDk}"/><path d="M229 304L246 300" stroke="${PAL.ink0}" stroke-width="1.6"/><path d="M219 302.4Q224 300 229 302.4" stroke="${PAL.lampHi}" stroke-width=".7" fill="none" opacity=".6"/>`},
 /* the late husband's couch along the back wall, sagging; a crocheted throw over its back */
 couch(){return `<path d="M82 398V326Q82 314 96 314H182Q196 314 196 326V398Z" fill="${PAL.sea2}" opacity=".9"/><path d="M82 398V326Q82 314 96 314H182Q196 314 196 326V398Z" fill="url(#aH)" opacity=".55"/>`
  +`<path d="M84 352Q140 360 194 352V380H84Z" fill="${PAL.sea1}"/><path d="M84 352Q140 360 194 352" stroke="${PAL.lampHi}" stroke-width=".8" fill="none" opacity=".35"/>`
  +`<path d="M82 380H196V392H82Z" fill="${PAL.ink2}"/><path d="M88 392V400M190 392V400" stroke="${PAL.ink0}" stroke-width="3"/>`
  +`<path d="M78 344Q78 334 88 334Q94 336 94 346V384H78Z" fill="${PAL.sea2}"/><path d="M184 346Q184 336 190 334Q200 334 200 344V384H184Z" fill="${PAL.sea2}"/><path d="M190 334Q200 334 200 344" stroke="${PAL.lamp}" stroke-width="1" fill="none" opacity=".5"/>`
  +`<path d="M96 314H160V338Q128 344 96 338Z" fill="${PAL.paper}" opacity=".22"/>`+Array.from({length:6},(_,i)=>`<circle cx="${102+i*10}" cy="${322+(i%2)*6}" r="3" fill="none" stroke="${PAL.paper}" stroke-width=".7" opacity=".4"/>`).join('')
  +`<path d="M96 338Q128 344 160 338" stroke="${PAL.paper}" stroke-width="1" fill="none" stroke-dasharray="2 2" opacity=".45"/>`},
 /* the chair beside the stove (Lefteris's from cycle 2): a kafeneio chair, rush seat, bent back */
 chairBg(x,y,k){return `<g transform="translate(${x},${y}) scale(${k})"><path d="M-14 0V-30M12 0V-30M16 -2V-30M-10 -2V-30" stroke="${PAL.bronzeDeep}" stroke-width="2.6"/>`
  +`<path d="M-16 -30H18L14 -36H-12Z" fill="${PAL.bronzeDk}" opacity=".85"/><path d="M-16 -30H18L14 -36H-12Z" fill="url(#aX)" opacity=".6"/><path d="M-12 -36H14" stroke="${PAL.lampHi}" stroke-width=".7" opacity=".45"/>`
  +`<path d="M12 -34V-74M18 -32V-72" stroke="${PAL.bronzeDeep}" stroke-width="2.8"/><path d="M12 -70L18 -68M12 -60L18 -58M12 -50L18 -48" stroke="${PAL.bronzeDeep}" stroke-width="2.2"/><path d="M11.4 -74V-34" stroke="${PAL.lamp}" stroke-width=".7" opacity=".4"/>`
  +`<path d="M-14 -12H12" stroke="${PAL.bronzeDeep}" stroke-width="1.4"/></g>`},
 /* the counter on the right: marble top, boards, the shelves of bottles, cups and brikia behind, the black telephone with its dial */
 counter(){const r=rng(1957);let s=`<rect x="640" y="140" width="160" height="4" fill="${PAL.bronzeDeep}"/><rect x="640" y="200" width="160" height="4" fill="${PAL.bronzeDeep}"/><rect x="640" y="252" width="160" height="4" fill="${PAL.bronzeDeep}"/>`
   +`<path d="M640 144H800M640 204H800M640 256H800" stroke="${PAL.ink0}" stroke-width="2" opacity=".5"/>`;
  for(const [y,n] of [[140,9],[200,8]]){let x=646;for(let i=0;i<n;i++){const w=7+r()*6,h=18+r()*22,tone=[PAL.patinaDk,PAL.ink3,PAL.bronzeDk,PAL.sea2,PAL.stoneDk][(r()*5)|0];
    s+=`<path d="M${x.toFixed(1)} ${y}V${(y-h+6).toFixed(1)}Q${x.toFixed(1)} ${(y-h+2).toFixed(1)} ${(x+w*.3).toFixed(1)} ${(y-h+1).toFixed(1)}V${(y-h-6).toFixed(1)}H${(x+w*.7).toFixed(1)}V${(y-h+1).toFixed(1)}Q${(x+w).toFixed(1)} ${(y-h+2).toFixed(1)} ${(x+w).toFixed(1)} ${(y-h+6).toFixed(1)}V${y}Z" fill="${tone}" opacity="${(.7+r()*.25).toFixed(2)}"/>`
     +`<path d="M${(x+1.4).toFixed(1)} ${(y-2).toFixed(1)}V${(y-h+7).toFixed(1)}" stroke="${PAL.lampHi}" stroke-width=".8" opacity="${(.25+r()*.35).toFixed(2)}"/>`;
    if(r()>.55)s+=`<rect x="${(x+1).toFixed(1)}" y="${(y-h*.55).toFixed(1)}" width="${(w-2).toFixed(1)}" height="${(h*.25).toFixed(1)}" fill="${PAL.paper}" opacity=".35"/>`;x+=w+3+r()*5}}
  // the cups on the lowest shelf, upside down, and two brikia on hooks
  for(let i=0;i<8;i++)s+=`<path d="M${652+i*12} 252L${653.5+i*12} 244H${660.5+i*12}L${662+i*12} 252Z" fill="${PAL.paper}" opacity=".55"/><path d="M${653.5+i*12} 244.5H${660.5+i*12}" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".5"/>`;
  s+=[[760,270],[780,274]].map(([x,y])=>`<path d="M${x} 256V${y-8}" stroke="${PAL.ink0}" stroke-width=".6"/><path d="M${x-6} ${y}L${x-5} ${y-8}H${x+5}L${x+6} ${y}Z" fill="${PAL.bronzeDk}"/><path d="M${x+5} ${y-6}l9 -2" stroke="${PAL.ink0}" stroke-width="1.3"/><path d="M${x-5} ${y-7.6}H${x+5}" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".6"/>`).join('');
  // the numbers in pencil on the wall by the phone
  s+=`<text x="652" y="282" font-size="7" font-family="${FONT}" fill="${PAL.paper}" opacity=".35" transform="rotate(-4 652 282)">ΦΑΡΟΣ 2-14</text><text x="654" y="291" font-size="6" font-family="${FONT}" fill="${PAL.paper}" opacity=".28" transform="rotate(-3 654 291)">ΙΑΤΡΕΙΟ 2-03</text>`;
  /* Ζ9δ2 (αρχή Η): Danae's photo pinned on the wall by the phone (a girl with plaits and a star clip), the village's jar for her operation */
  s+=`<g transform="translate(722,276) rotate(3)"><rect x="-11" y="-14" width="22" height="27" fill="${PAL.paper}" opacity=".78"/><rect x="-9" y="-12" width="18" height="18" fill="${PAL.sea2}"/>`
   +`<path d="M-9 6V-3Q-5 -6 0 -6Q5 -6 9 -3V6Z" fill="${PAL.moonDk}" opacity=".55"/><circle cx="0" cy="-6.6" r="3.6" fill="${PAL.sand}"/><path d="M-3.8 -7.4Q-4 -11.4 0 -11.4Q4 -11.4 3.8 -7.4Q2 -9.6 0 -9.4Q-2 -9.6 -3.8 -7.4Z" fill="${PAL.ink1}"/>`
   +`<path d="M-3.8 -7Q-6 -4 -5 -1.4M3.8 -7Q6 -4 5 -1.4" stroke="${PAL.ink1}" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="2.6" cy="-10.2" r=".9" fill="${PAL.bronze}"/><path d="M-1.2 -5.2q1.2 .8 2.4 0" stroke="${PAL.oxbloodDk}" stroke-width=".5" fill="none"/>`
   +`<path d="M-7 10h14" stroke="${PAL.paperInk}" stroke-width=".7" opacity=".6"/><circle cx="0" cy="-15" r="1.4" fill="${PAL.oxblood}"/><path d="M-11 -14H11" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".5"/></g>`
   +`<g transform="translate(760,308)"><path d="M-8 0V-15Q-8 -17 -6 -17H6Q8 -17 8 -15V0Z" fill="${PAL.sea3}" opacity=".22"/>`+[[-4,-2],[1,-2.4],[4.6,-2],[-2,-4.6],[2.6,-5]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2" ry=".8" fill="${PAL.gold}" opacity=".75"/>`).join('')
   +`<path d="M-5 -6.4l6 -3.4 3 1.6 -6 3.4Z" fill="${PAL.patina}" opacity=".55"/><rect x="-7" y="-13" width="14" height="5" fill="${PAL.paper}" opacity=".7"/><text x="0" y="-9.6" font-size="2.6" font-weight="700" text-anchor="middle" font-family="${FONT}" fill="${PAL.paperInk}">ΓΙΑ ΤΗ ΔΑΝΑΗ</text>`
   +`<path d="M-8 0V-15Q-8 -17 -6 -17H6Q8 -17 8 -15V0" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".45"/><path d="M-6 -15V-2" stroke="${PAL.lampHi}" stroke-width=".7" opacity=".5"/></g>`;
  // the counter itself
  s+=`<path d="M630 318H800V404H636Z" fill="${PAL.bronzeDeep}"/><path d="M630 318H800V404H636Z" fill="url(#aH)" opacity=".7"/>`;
  for(let x=652;x<800;x+=18)s+=`<path d="M${x} 324V402" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".7"/>`;
  s+=`<path d="M624 308H800V318H628Z" fill="${PAL.stone}" opacity=".55"/><path d="M624 308H800V318H628Z" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".4"/><path d="M624 308.6H800" stroke="${PAL.lampHi}" stroke-width="1" opacity=".55"/><path d="M628 318H800" stroke="${PAL.ink0}" stroke-width="2"/>`
   +`<path d="M636 404H800" stroke="${PAL.ink0}" stroke-width="3"/><path d="M631 320V403" stroke="${PAL.lamp}" stroke-width=".9" opacity=".35"/>`;
  // the telephone: black bakelite, the handset in its cradle, the white dial with its finger holes, the coiled cord
  s+=`<g transform="translate(676,308)"><path d="M-15 0L-11 -12H11L15 0Z" fill="${PAL.ink0}"/><path d="M-11 -11.4H11" stroke="${PAL.lampHi}" stroke-width=".7" opacity=".5"/>`
   +`<circle cx="0" cy="-6" r="5.2" fill="${PAL.paper}" opacity=".7"/>`+Array.from({length:10},(_,i)=>{const a=-.6+i*.52;return `<circle cx="${(Math.cos(a)*3.6).toFixed(2)}" cy="${(-6+Math.sin(a)*3.6).toFixed(2)}" r=".75" fill="${PAL.ink0}"/>`}).join('')+`<circle cx="0" cy="-6" r="1.4" fill="${PAL.ink1}"/>`
   +`<path d="M-15 -14Q-15 -18 -11 -18H11Q15 -18 15 -14L12 -12H-12Z" fill="${PAL.ink1}"/><path d="M-17 -15Q-17 -21 -12 -21H12Q17 -21 17 -15L14 -15Q14 -18 11 -18H-11Q-14 -18 -14 -15Z" fill="${PAL.ink0}"/>`
   +`<path d="M-13 -20.4H13" stroke="${PAL.lampHi}" stroke-width=".8" opacity=".5"/><path d="M15 -2q4 3 2 7q-3 4 0 8q3 4 0 8" stroke="${PAL.ink0}" stroke-width="1.4" fill="none"/></g>`;
  return s},
 /* the hanging paraffin lamp over the table: chain, tin shade, the glass chimney, the brass font (its flame breathes live) */
 lamp(){return `<path d="M420 64V112" stroke="${PAL.ink0}" stroke-width="1.4" stroke-dasharray="3 1.5"/><path d="M396 118Q420 106 444 118L440 121Q420 113 400 121Z" fill="${PAL.ink1}"/><path d="M400 120.4Q420 113 440 120.4" stroke="${PAL.lampHi}" stroke-width=".8" fill="none" opacity=".7"/>`
  +`<path d="M414 122Q410 130 412 140H428Q430 130 426 122Z" fill="${PAL.lampHi}" opacity=".35"/><path d="M420 139q-3 -5 0 -11q3 6 0 11z" fill="${PAL.lampCore}"/>`
  +`<path d="M406 146Q406 140 412 140H428Q434 140 434 146Q434 154 420 156Q406 154 406 146Z" fill="${PAL.bronzeDk}"/><path d="M408 144Q420 141 432 144" stroke="${PAL.lampHi}" stroke-width=".8" fill="none" opacity=".7"/><path d="M416 156V160H424V156" fill="${PAL.bronzeDeep}"/>`},
 /* the marble table in front of the window with the coffee (Κ1.Α), the two chairs; the dark foreground chair (always in front) */
 tableM(){const k1=S&&S.f,cup=!(k1&&k1.k1cup),pax=typeof CYC!=='undefined'&&CYC.is('2.Α','2.Τ');
  return `<path d="M418 374V436M418 436L398 448M418 436L440 448M418 436V451" stroke="${PAL.ink0}" stroke-width="5"/><path d="M416.4 376V434" stroke="${PAL.lamp}" stroke-width=".9" opacity=".35"/>`
  +`<ellipse cx="418" cy="368" rx="56" ry="10.5" fill="${PAL.stone}"/><ellipse cx="418" cy="368" rx="56" ry="10.5" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".45"/><path d="M362 368Q418 383 474 368V373Q418 388 362 373Z" fill="${PAL.ink2}"/>`
  +`<path d="M365 366Q418 354 471 366" stroke="${PAL.lampCore}" stroke-width="1.1" fill="none" opacity=".6"/><ellipse cx="418" cy="368" rx="56" ry="10.5" fill="url(#aWarm)" opacity=".4"/>`
  +`<g transform="translate(436,366) scale(1.35)"><ellipse cx="0" cy="1" rx="7.5" ry="1.8" fill="${PAL.stoneDk}"/><path d="M-4.5 0L-5 -6H5L4.5 0Z" fill="${PAL.paper}"/><path d="M5 -5Q8.5 -4 5 -1.5" stroke="${PAL.paper}" stroke-width="1" fill="none"/><path d="M-5 -5.6H5" stroke="${PAL.lampHi}" stroke-width=".6"/>`
  +(cup?`<path d="M-1.6 -8q-1.6 -3 0 -6M1.4 -8q1.6 -3 0 -6" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".5"/>`:'')+`</g>`
  +`<g transform="translate(398,366) scale(1.35)"><path d="M-3 0L-3.6 -9H3.6L3 0Z" fill="${PAL.sea3}" opacity=".35"/><path d="M-3.4 -5H3.4" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".5"/></g>`
  +(pax?`<g transform="translate(416,364) scale(1.35)"><ellipse rx="8" ry="2" fill="${PAL.stone}"/><path d="M-5 -1L-4 -4H5L4 -1Z" fill="${PAL.sand}"/><path d="M-4 -4H5" stroke="${PAL.lampHi}" stroke-width=".5" opacity=".5"/></g>`:'')},
 chairM:x=>`<g transform="translate(${x},450) scale(1.4)"><path d="M-14 0V-32M12 0V-32M-10 -3V-32M16 -3V-32" stroke="${PAL.bronzeDeep}" stroke-width="2.8"/><path d="M-16 -32H18L14 -38H-12Z" fill="${PAL.bronzeDk}"/><path d="M-16 -32H18L14 -38H-12Z" fill="url(#aX)" opacity=".55"/>`
  +`<path d="M-14 -36V-78M-8 -38V-76" stroke="${PAL.bronzeDeep}" stroke-width="3"/><path d="M-14 -72L-8 -70M-14 -62L-8 -60M-14 -52L-8 -50" stroke="${PAL.bronzeDeep}" stroke-width="2.2"/><path d="M-14.6 -78V-36M-12 -38H14" stroke="${PAL.lamp}" stroke-width=".8" opacity=".4"/></g>`,
 frontM:`<path d="M724 500V420Q724 404 736 400L800 392V500Z" fill="${PAL.ink0}"/><path d="M736 400L800 392" stroke="${PAL.lamp}" stroke-width="1.4" opacity=".35"/><path d="M742 412V500M760 408V500M778 404V500" stroke="${PAL.ink1}" stroke-width="3"/><path d="M724 420Q724 404 736 400" stroke="${PAL.lamp}" stroke-width="1" fill="none" opacity=".3"/>`,
 /* the door in the left wall, ajar: a sliver of the wet night and the quay's lamp beyond it; the panes of its upper half */
 door(){return `<path d="M10 200L58 218V404L10 462Z" fill="${PAL.ink0}"/><path d="M40 211L56 217V404L40 424Z" fill="${PAL.sea1}"/><path d="M40 211L56 217V404L40 424Z" fill="url(#aH)" opacity=".5"/>`
  +`<path d="M44 360Q50 350 55 352V404L44 418Z" fill="${PAL.ink1}"/><circle cx="50" cy="300" r="10" fill="url(#aWarm)" opacity=".6"/><path d="M43 230L42 250M48 240L47 262M53 226L52 246M45 280L44 300M51 300L50 318" stroke="${PAL.rain}" stroke-width=".6" opacity=".45"/>`
  +`<path d="M12 202L40 212V426L12 460Z" fill="${PAL.sea2}"/><path d="M12 202L40 212V426L12 460Z" fill="url(#aH)" opacity=".45"/>`
  +`<path d="M16 214L36 221V300L16 302ZM16 312L36 310V350L16 360Z" fill="${PAL.ink1}" opacity=".7"/><path d="M26 217V302M16 258L36 261" stroke="${PAL.sea2}" stroke-width="1.6"/><path d="M17 216L35 222" stroke="${PAL.lamp}" stroke-width=".7" opacity=".35"/>`
  +`<circle cx="36" cy="330" r="1.8" fill="${PAL.gold}"/><path d="M8 198L60 216" stroke="${PAL.bronzeDeep}" stroke-width="4"/><path d="M58 216V406" stroke="${PAL.bronzeDeep}" stroke-width="3"/><path d="M40 211.4V424" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".35"/>`}
};

/* ---------- Ζ8β: «Τα βράχια της Γαλήνης» (SCENARIO Κ1.Σ3, §10.9) — the end of the breakwater, the Ξέρες, the «Γαλήνη» up close ----------
   The same kit as the harbour: a night sky (the dawn's, from 05:20), the sea, a far layer (parallax: the village on its headland with its
   two late windows and the café's door, the quay's lamps; the cape and its lighthouse, which turns, stops, goes red in the keeper's
   window like everywhere else) and a front layer: the reef, black and wet, the «Γαλήνη» heeled over on it — an old wooden caique, blue
   and white, her name painted by hand; on the wheelhouse roof, where the new boats have a little grey box with an aerial, two rusty
   screw holes and the rust they wept down the boards (the blind spot of §Κ2.Σ3: no AIS, only the lighthouse sees her). The walk is the
   breakwater's concrete cap between its boulders, out to a slick end stone. Live (js/render.js): the sea, the beam (touching the boat),
   the foam that breaks round the reef on the pulse (sc.foam: more often, never louder or brighter — §0 Β), the weather (js/atmo.js). */
const RK={
 moon:[612,74],
 far(){const r=rng(2209),lt=beamOn();let s='';
  // the village headland on the left: a dark hill, lime cubes, two late windows, the quay and its lamps; the café's door when open
  const hill='M-12 238V176Q40 160 92 164Q150 168 206 190Q270 214 340 238Z';
  s+=rim(hill,PAL.ink2,.26,1.2)+`<path d="${hill}" fill="url(#aX)" mask="url(#aMDn)" opacity=".5"/>`;
  const H=x=>x<92?172-(x+12)*.07:164+(x-92)*.3;   // the hill's top line
  for(let x=-6;x<300;){const w=9+r()*9,h=6+r()*7,b=Math.min(236,H(x+w/2)+5+r()*8);
   s+=`<rect x="${x.toFixed(1)}" y="${(b-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${PAL.ink3}"/><rect x="${x.toFixed(1)}" y="${(b-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${PAL.lime}" opacity="${(.1+r()*.12).toFixed(2)}"/>`
    +`<path d="M${x.toFixed(1)} ${(b-h+.5).toFixed(1)}h${w.toFixed(1)}" stroke="${PAL.moon}" stroke-width=".7" opacity=".4"/>`;x+=w+2+r()*7}
  s+=[[66,184],[182,206]].map(([x,y])=>`<circle cx="${x+1}" cy="${y+1.5}" r="5" fill="url(#aWarm)"/><rect x="${x}" y="${y}" width="2.2" height="3" fill="${PAL.lamp}"/>`).join('');
  s+=`<path d="M-12 238H316L330 242H-12Z" fill="${PAL.ink1}"/><path d="M-12 238.5H316" stroke="${PAL.moonDk}" stroke-width=".7" opacity=".4"/>`
   +[[40,230],[150,231],[262,233]].map(([x,y])=>`<path d="M${x} ${y+7}V${y}" stroke="${PAL.ink1}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="5" fill="url(#aWarm)"/><rect x="${x-.6}" y="${y-1}" width="1.2" height="1.6" fill="${PAL.lamp}"/>`).join('');
  if(k1Door())s+=`<rect x="96" y="226" width="5" height="9" fill="${PAL.lamp}" opacity=".85"/><circle cx="98.5" cy="231" r="9" fill="url(#aWarm)"/>`;
  // the cape on the right, the lighthouse on it (its lantern lit or dark; ΑΡΓΟΣ's red window as seen from everywhere)
  const cape='M520 240Q560 236 590 220Q630 202 680 200L744 198Q780 204 812 214V240Z';
  s+=rim(cape,PAL.ink1,.34,1.2)+`<path d="${cape}" fill="url(#aH)" mask="url(#aMDn)" opacity=".7"/>`;
  if(lt)s+=`<circle cx="712" cy="156" r="70" fill="url(#gGlow)" opacity="${dawnLit()?.12:.3}"/>`;
  s+=rim('M706 200V160H718V200Z',PAL.stone,.4,1,'opacity=".6"')+`<path d="M706 174h12v5h-12zM706 188h12v5h-12z" fill="${PAL.oxbloodDk}" opacity=".5"/>`
   +`<rect x="705" y="150" width="14" height="9" fill="${lt?PAL.lampCore:PAL.ink3}"/><path d="M703 150L712 142L721 150Z" fill="${PAL.ink1}"/><path d="M702 160H722" stroke="${PAL.ink0}" stroke-width="1.6"/>`;
  if(redWin())s+=`<circle cx="710" cy="194" r="11" fill="url(#gRedWin)"/><rect x="707.6" y="191.8" width="5.6" height="4.2" fill="${PAL.argosHot}"/>`;
  return s},
 /* the reef: black rock shouldering out of the water, wet on top (moon or dawn on the wet), salt in its cracks */
 reefD:'M318 410Q330 372 362 366Q380 344 412 352Q430 332 470 342Q500 326 540 340Q580 330 616 346Q650 334 690 352Q730 340 760 358Q790 352 812 366V420H318Z',
 reef(){const r=rng(66);let s=rim(this.reefD,PAL.ink1,.36,1.4)+`<path d="${this.reefD}" fill="url(#aH)" mask="url(#aMDn)" opacity=".85"/>`;
  for(let i=0;i<16;i++){const x=330+r()*470,y=356+r()*40;s+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(6+r()*10).toFixed(1)} ${(4+r()*8).toFixed(1)}" stroke="${PAL.salt}" stroke-width=".8" opacity="${(.12+r()*.18).toFixed(2)}"/>`}
  return s+`<path d="M330 372Q360 360 392 362Q430 346 470 352Q520 336 560 346Q610 338 650 350Q700 346 760 362" stroke="${PAL.moon}" stroke-width="1.1" fill="none" opacity=".35"/>`},
 /* the «Γαλήνη»: heeled on the reef, bow to the harbour, her stem post up; blue below, lime-white above, the name by hand; the
    wheelhouse aft of the middle, its roof (the two screw holes), the mast, the empty lifebuoy holder with its cut lashing */
 galini(){const late=dawnLit()&&S.f.late;return `<g transform="rotate(-8 565 330)">
  <path d="M664 300V170" stroke="${PAL.ink0}" stroke-width="6"/><path d="M664 300V170" stroke="${PAL.ink3}" stroke-width="3.6"/><path d="M662.4 298V171" stroke="${PAL.moon}" stroke-width=".8" opacity=".45"/>
  <path d="M664 178L720 292M664 178L600 292M664 196H700" stroke="${PAL.ink0}" stroke-width="1" opacity=".85"/><path d="M700 196L718 214" stroke="${PAL.ink0}" stroke-width="1" opacity=".6"/>
  <path d="M404 300L398 266" stroke="${PAL.ink0}" stroke-width="6"/><path d="M403 298L397.5 267" stroke="${PAL.bronzeDk}" stroke-width="2.6"/>
  <path d="M404 300H726Q736 300 738 306L726 352Q716 376 690 380H446Q420 372 412 344Z" fill="${PAL.lime}" opacity=".88"/>
  <path d="M404 300H726Q736 300 738 306L726 352Q716 376 690 380H446Q420 372 412 344Z" fill="url(#aHull)" opacity=".55"/>
  <path d="M414 330H734L728 346H418Z" fill="${PAL.sea3}" opacity=".85"/><path d="M418 346H728L722 360Q712 376 690 380H446Q426 374 420 356Z" fill="${PAL.sea2}"/>
  <path d="M418 346H728L722 360Q712 376 690 380H446Q426 374 420 356Z" fill="url(#aX)" opacity=".6"/>
  <path d="M404 300.6H726" stroke="${PAL.paperHi}" stroke-width="1.4" opacity=".6"/><path d="M408 306H732M410 316H734" stroke="${PAL.ink2}" stroke-width=".9" opacity=".5"/>
  <rect x="402" y="294" width="338" height="7" fill="${PAL.sea2}"/><path d="M402 294.6H740" stroke="${PAL.moon}" stroke-width="1.1" opacity=".55"/>
  <path d="M430 340L452 334L460 352L440 372L424 362Z" fill="${PAL.ink0}"/><path d="M430 340L452 334" stroke="${PAL.stone}" stroke-width=".8" opacity=".55"/><path d="M436 350l12 -6M432 358l10 -2" stroke="${PAL.stoneDk}" stroke-width="1.2"/>
  <text x="480" y="323" font-size="14" font-weight="700" font-family="GFS Didot, serif" fill="${PAL.sea2}" opacity=".92" letter-spacing="2" transform="rotate(-2 520 320)">ΓΑΛΗΝΗ</text>
  <path d="M556 294V244H632V294Z" fill="${PAL.lime}" opacity=".9"/><path d="M556 294V244H632V294Z" fill="url(#aH)" opacity=".35"/>
  <rect x="566" y="254" width="20" height="16" fill="${PAL.ink1}"/><rect x="600" y="254" width="20" height="16" fill="${PAL.ink1}"/><path d="M566 254h20M600 254h20" stroke="${PAL.moon}" stroke-width=".7" opacity=".45"/>
  <path d="M550 238H638L640 245H548Z" fill="${PAL.stoneDk}"/><path d="M550 238.6H638" stroke="${PAL.paperHi}" stroke-width="1" opacity=".55"/>
  <circle cx="580" cy="241.5" r="1.9" fill="${PAL.ink0}"/><circle cx="596" cy="241.5" r="1.9" fill="${PAL.ink0}"/>
  <path d="M580 243.5Q581 252 579 262M596 243.5Q597 250 595.5 258" stroke="${PAL.rust}" stroke-width="1.6" fill="none" opacity=".8"/><path d="M576 240h24v3h-24z" fill="${PAL.lime}" opacity=".25"/>
  <path d="M636 262H648V284H636Z" fill="none" stroke="${PAL.ink2}" stroke-width="2"/><path d="M640 262Q644 254 646 250M646 250l4 -3" stroke="${PAL.bronzeDk}" stroke-width="1.2" fill="none"/>
  ${late?`<path d="M450 300V292M700 300V290" stroke="${PAL.ink0}" stroke-width="1.6"/>`:''}</g>`},
 /* Ζ8β late, at dawn: the «Άγιος Νικόλαος» keel-up on the same reef, nearer the cape */
 wreck2(){return dawnLit()&&S.f.late?`<path d="M690 384Q694 350 738 342Q780 338 806 352V388Z" fill="${PAL.ink2}"/><path d="M694 370Q730 348 806 352" stroke="${PAL.stone}" stroke-width="1" fill="none" opacity=".5"/><path d="M714 350L718 336M750 344L752 330" stroke="${PAL.ink1}" stroke-width="2"/>`:''},
 /* the breakwater: boulders piled behind, the concrete cap we walk on, out to its end stone (slick, green-black) */
 capD:'M-12 428L300 420L520 418L590 432L604 470L566 500H-12Z',
 mole(){const r=rng(1999);let s='';
  // boulders piled behind the cap: irregular, overlapping, wet on their tops (seeded polygons, not a row of bumps)
  for(let x=-30;x<600;){const w=34+r()*56,h=14+r()*30,y=430-r()*8,k=[.1+r()*.15,.35+r()*.2,.7+r()*.15],j=()=>(r()-.5)*8;
   const d=`M${x.toFixed(1)} ${y.toFixed(1)}L${(x+w*k[0]).toFixed(1)} ${(y-h*.7+j()).toFixed(1)}L${(x+w*k[1]).toFixed(1)} ${(y-h+j()).toFixed(1)}L${(x+w*k[2]).toFixed(1)} ${(y-h*.8+j()).toFixed(1)}L${(x+w).toFixed(1)} ${(y-h*.2).toFixed(1)}L${(x+w).toFixed(1)} ${y.toFixed(1)}Z`;
   s+=rim(d,[PAL.ink1,PAL.ink2,PAL.ink1][(r()*3)|0],.26+r()*.14,1.1)+`<path d="${d}" fill="url(#aH)" opacity=".5"/>`;x+=w*(.55+r()*.35)}
  s+=`<path d="${this.capD}" fill="${PAL.ink2}"/><path d="${this.capD}" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".26"/><path d="${this.capD}" fill="url(#aQuay)"/>`
   +`<path d="M-12 428.6L300 420.6L520 418.6L590 432.6" stroke="${PAL.moon}" stroke-width="1.2" fill="none" opacity=".4"/>`;
  for(let x=40;x<560;x+=64+r()*20)s+=`<path d="M${x.toFixed(1)} ${(424-x*.012).toFixed(1)}L${(x-20).toFixed(1)} 500" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".6"/>`;
  s+=`<path d="M540 434Q560 422 590 432L604 470Q586 476 556 470Z" fill="${PAL.ink1}" opacity=".6"/><path d="M548 430Q566 424 590 433" stroke="${PAL.salt}" stroke-width=".9" fill="none" opacity=".45"/><path d="M556 446Q572 440 592 446" stroke="${PAL.patina}" stroke-width="1.2" fill="none" opacity=".35"/>`
   +`<path d="${this.capD}" fill="url(#aX)" opacity=".3"/><path d="M-12 428L300 420L520 418L590 432L594 446H-12Z" fill="url(#aSaltUp)" filter="url(#aSalt)" opacity=".6"/>`;
  return s},
 brockM:`<path d="M612 512Q618 470 660 452Q700 440 740 452Q790 462 812 486V512Z" fill="${PAL.ink0}"/><path d="M630 478Q650 456 690 448Q730 444 760 454" stroke="${PAL.moonDk}" stroke-width="1.2" fill="none" opacity=".4"/><path d="M660 470l20 12M720 462l14 16" stroke="${PAL.ink2}" stroke-width="1.6"/>`,
 lrockM:`<path d="M-14 512V492Q14 480 50 486Q80 492 90 512Z" fill="${PAL.ink0}"/><path d="M-10 490Q16 481 48 486" stroke="${PAL.moonDk}" stroke-width="1.1" fill="none" opacity=".4"/>`
};

/* ---------- Ζ11α — Aris's room in Ermoupoli, Syros, 00:40 (docs/SCENARIO.md §3.0 Π0α; scene `home`, SC.home below) ----------
   A small room on the second floor of an old house over the harbour. One front layer (an interior: no parallax). A high ceiling with
   wooden joists; lime-washed walls that the night's ink turns grey-blue; on the left a tall balcony door — rain on its glass
   (js/atmo.js windowRain through sc.shaft.ap), below it the lights of Ermoupoli and two ships moored in the harbour, and to the south,
   to the horizon, a black sea WITHOUT the lighthouse's flash (Alkyoni is a darker hump on the horizon, unlit). An iron bed along the
   back wall; the night table with the opal-glass lamp (the only warm light: human), the old wind-up alarm clock and the phone; on the
   chair the dark-blue uniform; on the shelf a frame turned face to the wall; by the door the service VHF in its charger (a GREEN
   charge light — red is ΑΡΓΟΣ's alone, §5.1). Two states: the lamp lit (S.f.hLamp unset: warm gradients, the shade glowing) and out
   (the room in ink: only the window's cold city light; sc.dark lowers everything a little more). While the phone lights in the dark,
   js/render.js sc.glow paints its screen and the white square it throws on the ceiling. */
const hmLamp=()=>!(S&&S.f&&S.f.hLamp);   // the lamp burns until he puts it out
const hmPhone=()=>!!(S&&S.f&&S.f.vlaRing&&!S.f.vla0&&!S.f.vlaEnd);   // the phone's screen is lit from the ring to the call's end
const HM={
 /* the six panes of the balcony door (the glass: rain and beads by js/atmo.js; the cold light of the town by sc.shaft) */
 ap:'M106 106H164V196H106ZM170 106H228V196H170ZM106 202H164V292H106ZM170 202H228V292H170ZM106 298H164V388H106ZM170 298H228V388H170Z',
 room(){const r=rng(4040),on=hmLamp();
  let s=`<defs><radialGradient id="hmLampG" cx="410" cy="290" r="380" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PAL.lamp}" stop-opacity=".5"/><stop offset=".3" stop-color="${PAL.lamp}" stop-opacity=".2"/><stop offset=".7" stop-color="${PAL.bronze}" stop-opacity=".05"/><stop offset="1" stop-color="${PAL.bronze}" stop-opacity="0"/></radialGradient>
  <linearGradient id="hmSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink0}"/><stop offset=".75" stop-color="${PAL.ink3}"/><stop offset="1" stop-color="#2a3a40"/></linearGradient>
  <linearGradient id="hmSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.ink2}"/><stop offset="1" stop-color="${PAL.ink0}"/></linearGradient>
  <linearGradient id="hmFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PAL.bronzeDeep}" stop-opacity=".5"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".3"/></linearGradient>
  <radialGradient id="hmVig" cx="400" cy="250" r="480" gradientUnits="userSpaceOnUse"><stop offset=".4" stop-color="${PAL.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${PAL.ink0}" stop-opacity=".75"/></radialGradient>
  <radialGradient id="hmCity" cx="166" cy="330" r="260" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PAL.moon}" stop-opacity=".12"/><stop offset="1" stop-color="${PAL.moon}" stop-opacity="0"/></radialGradient></defs>`;
  // the high ceiling: boards and four joists running back to the wall's beam
  s+=`<rect width="800" height="60" fill="${PAL.ink1}"/>`;
  for(let x=-40;x<860;x+=24+r()*10)s+=`<path d="M${x.toFixed(1)} 0L${(70+(x-70)*.86).toFixed(1)} 54" stroke="${PAL.ink0}" stroke-width="1" opacity=".7"/>`;
  for(const jx of [150,330,510,690])s+=`<path d="M${jx-13} 0H${jx+13}L${70+(jx-70)*.86+8} 54H${70+(jx-70)*.86-8}Z" fill="${PAL.ink2}"/><path d="M${jx-13} 0H${jx+13}L${70+(jx-70)*.86+8} 54H${70+(jx-70)*.86-8}Z" fill="url(#aH)" opacity=".7"/>`
   +`<path d="M${jx-13} 0L${70+(jx-70)*.86-8} 54" stroke="${on?PAL.lamp:PAL.moonDk}" stroke-width=".8" opacity="${on&&jx===330?.3:.1}"/>`;
  s+=`<rect x="60" y="50" width="740" height="10" fill="${PAL.ink2}"/><rect x="60" y="50" width="740" height="10" fill="url(#aH)" opacity=".6"/><path d="M60 59.5H800" stroke="${on?PAL.lamp:PAL.moonDk}" stroke-width="1" opacity=".18"/>`;
  // the back wall: lime-wash gone grey-blue in the night, a dado a shade darker, damp under the beam
  s+=`<rect x="64" y="60" width="736" height="338" fill="${PAL.ink2}"/><rect x="64" y="60" width="736" height="338" fill="${PAL.sea2}" opacity=".32"/><rect x="64" y="60" width="736" height="338" fill="${PAL.lime}" opacity=".07"/>`
   +`<rect x="64" y="60" width="736" height="338" fill="${PAL.stoneDk}" filter="url(#aStone)" opacity=".14"/>`
   +`<rect x="64" y="318" width="736" height="80" fill="${PAL.ink1}" opacity=".35"/><path d="M64 318H800" stroke="${PAL.ink0}" stroke-width="2.4"/><path d="M64 316.6H800" stroke="${PAL.lime}" stroke-width=".7" opacity=".14"/>`
   +`<path d="M64 394H800" stroke="${PAL.ink0}" stroke-width="5" opacity=".8"/>`;
  for(let i=0;i<10;i++){const x=80+r()*700,w=20+r()*46;s+=`<path d="M${x.toFixed(1)} 60q${(w*.5).toFixed(1)} ${(8+r()*12).toFixed(1)} ${w.toFixed(1)} 0z" fill="${PAL.ink1}" opacity="${(.14+r()*.14).toFixed(2)}"/>`}
  // a crack in the lime, an old nail and the pale square where a picture once hung
  s+=`<path d="M300 92l6 14-3 10 7 18-4 12" stroke="${PAL.ink0}" stroke-width=".8" fill="none" opacity=".5"/><rect x="604" y="96" width="44" height="56" fill="${PAL.lime}" opacity=".05"/><circle cx="626" cy="92" r="1.3" fill="${PAL.stoneDk}"/>`;
  // the left wall, running back to the corner
  s+=`<path d="M0 0L64 60V398L0 474Z" fill="${PAL.ink1}"/><path d="M0 0L64 60V398L0 474Z" fill="${PAL.sea2}" opacity=".18"/><path d="M0 0L64 60V398L0 474Z" fill="url(#aX)" opacity=".5"/><path d="M64 60V398" stroke="${PAL.ink0}" stroke-width="2"/>`;
  // the floor: old pine boards running to the back wall, a worn rag rug by the bed
  s+=`<path d="M0 474L64 398H800V500H0Z" fill="${PAL.ink2}"/><path d="M0 474L64 398H800V500H0Z" fill="url(#hmFloor)"/>`;
  for(let i=0;i<26;i++){const xb=64+i*30,xf=430+(xb-430)*1.66;s+=`<path d="M${xb} 398L${xf.toFixed(1)} 500" stroke="${PAL.ink0}" stroke-width="${(1+i%3*.3).toFixed(1)}" opacity=".55"/>`}
  for(let i=0;i<5;i++){const y=404+i*i*4.6;s+=`<path d="M${(64-(y-398)*1.1).toFixed(1)} ${y.toFixed(1)}H800" stroke="${PAL.ink0}" stroke-width=".6" opacity=".18"/>`}
  s+=`<path d="M470 412L640 412L676 446L436 446Z" fill="${PAL.patinaDk}" opacity=".35"/><path d="M476 416H636M466 426H648M456 436H660" stroke="${PAL.bronzeDk}" stroke-width="1.6" opacity=".3"/><path d="M470 412L640 412L676 446L436 446Z" fill="url(#aH)" opacity=".35"/>`;
  return s},
 /* what is out there, through the balcony door: the sky in rain, the black sea to the south, Alkyoni dark on the horizon, the harbour
    with its two moored ships, the roofs of Ermoupoli going down to it; the iron balcony rail outside the glass */
 view(){const r=rng(1931);
  let v=`<rect x="104" y="104" width="126" height="286" fill="url(#hmSky)"/>`;
  v+=`<path d="M104 140Q140 128 176 136Q206 126 230 134V160Q200 150 172 158Q140 150 104 164Z" fill="${PAL.ink1}" opacity=".7"/><path d="M104 186Q150 176 190 184Q214 178 230 182V196Q200 190 170 196Q140 188 104 198Z" fill="${PAL.ink1}" opacity=".5"/>`;
  // the sea to the horizon — black, and nothing on it turns
  v+=`<rect x="104" y="238" width="126" height="70" fill="url(#hmSea)"/><path d="M104 238.5H230" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".35"/>`;
  for(let i=0;i<8;i++){const y=244+i*7,x=106+r()*96;v+=`<path d="M${x.toFixed(1)} ${y}h${(8+r()*22).toFixed(1)}" stroke="${PAL.sea2}" stroke-width=".7" opacity="${(.2+r()*.2).toFixed(2)}"/>`}
  // Alkyoni: a low hump on the horizon, its cape and a tower on it — unlit
  v+=`<path d="M186 238Q194 233 204 234Q210 231 216 233L220 238Z" fill="${PAL.ink0}"/><rect x="214.6" y="228.6" width="1.6" height="5" fill="${PAL.ink0}"/>`;
  // the harbour: the quay's lamps (warm), their broken gold in the water
  v+=`<path d="M104 300L230 296V312H104Z" fill="${PAL.ink0}"/>`+[[112,298],[140,297],[198,296],[222,295]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="url(#aWarm)"/><rect x="${x-.6}" y="${y-.8}" width="1.2" height="1.6" fill="${PAL.lamp}"/><path d="M${x} ${y+6}v2M${x-.6} ${y+10}v3" stroke="${PAL.lamp}" stroke-width="1" opacity=".45"/>`).join('');
  // the two ships moored at the quay: a ferry (rows of lit ports, its mast light) and a smaller one
  v+=`<path d="M110 292L114 280H150L156 272H162V280H170L166 292Z" fill="${PAL.ink1}"/><path d="M114 284H160" stroke="${PAL.lamp}" stroke-width="1.1" stroke-dasharray="1.6 2.4" opacity=".75"/><path d="M118 288H162" stroke="${PAL.lampHi}" stroke-width=".8" stroke-dasharray="1 3" opacity=".45"/><path d="M158 272V262" stroke="${PAL.ink1}" stroke-width="1"/><circle cx="158" cy="262" r="1.2" fill="${PAL.salt}"/>`;
  v+=`<path d="M180 294L183 286H204L208 280H212V286H220L217 294Z" fill="${PAL.ink1}"/><path d="M184 290H214" stroke="${PAL.lamp}" stroke-width="1" stroke-dasharray="1.4 3" opacity=".7"/><path d="M210 280V272" stroke="${PAL.ink1}" stroke-width=".9"/><circle cx="210" cy="272" r="1" fill="${PAL.salt}"/>`;
  // the roofs of the town going down to the harbour, a few windows still lit
  v+=`<path d="M104 330L118 318L132 326L146 314L164 324L178 316L194 326L210 318L230 328V390H104Z" fill="${PAL.ink0}"/>`;
  for(let i=0;i<9;i++){const x=108+r()*116,y=330+r()*46;v+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="2.2" height="3" fill="${PAL.lamp}" opacity="${(.45+r()*.4).toFixed(2)}"/>`}
  v+=`<path d="M104 324Q130 316 166 320Q200 316 230 322" stroke="${PAL.moonDk}" stroke-width=".6" fill="none" opacity=".25"/>`;
  // the balcony's iron rail, outside the glass
  v+=`<path d="M104 340H230M104 344H230" stroke="${PAL.ink0}" stroke-width="2"/>`+Array.from({length:12},(_,i)=>`<path d="M${108+i*10.4} 344V390" stroke="${PAL.ink0}" stroke-width="1.6"/>`).join('')+`<path d="M104 370Q167 360 230 370" stroke="${PAL.ink0}" stroke-width="1.2" fill="none"/>`;
  // the glass is dark: the room's lamp floats in the upper right pane (lamp lit)
  if(hmLamp())v+=`<ellipse cx="206" cy="146" rx="5" ry="8" fill="${PAL.lamp}" opacity=".18"/><ellipse cx="206" cy="148" rx="1.6" ry="3" fill="${PAL.lampHi}" opacity=".3"/>`;
  // the frame: the case, the two leaves, their bars, the brass espagnolette, the sill
  const fr=`<path d="M94 94H240V396H94ZM104 104V390H230V104Z" fill="${PAL.bronzeDeep}" fill-rule="evenodd"/><path d="M94 94H240V396H94ZM104 104V390H230V104Z" fill="${PAL.sea2}" fill-rule="evenodd" opacity=".4"/>`
   +`<rect x="164" y="104" width="6" height="286" fill="${PAL.bronzeDeep}"/><rect x="104" y="196" width="126" height="6" fill="${PAL.bronzeDeep}"/><rect x="104" y="292" width="126" height="6" fill="${PAL.bronzeDeep}"/>`
   +`<path d="M104 104.6H230M104 196.6H230M104 292.6H230M164.6 104V390" stroke="${PAL.moon}" stroke-width=".7" opacity=".25"/>`
   +`<path d="M94 94.6H240M94.6 94V396" stroke="${PAL.moonDk}" stroke-width=".9" opacity=".3"/><path d="M239.5 94V396" stroke="${PAL.ink0}" stroke-width="2" opacity=".8"/>`
   +`<rect x="171" y="232" width="3" height="36" rx="1.4" fill="${PAL.bronzeDk}"/><circle cx="172.5" cy="250" r="3" fill="${PAL.bronze}"/><path d="M171.4 233V266" stroke="${PAL.lampHi}" stroke-width=".5" opacity=".4"/>`
   +`<path d="M88 396H246L250 404H84Z" fill="${PAL.stone}" opacity=".35"/><path d="M88 396H246L250 404H84Z" fill="${PAL.ink1}" opacity=".5"/>`
   // the curtain, linen, pulled aside to the left
   +`<path d="M70 70Q84 68 96 72L92 140Q88 220 96 300Q92 360 98 396H72Q66 300 74 220Q68 140 70 70Z" fill="${PAL.paper}" opacity=".16"/><path d="M78 74Q74 200 80 396M86 74Q82 220 90 396" stroke="${PAL.ink0}" stroke-width="1.2" opacity=".35"/><path d="M60 66H250" stroke="${PAL.bronzeDeep}" stroke-width="3"/><circle cx="60" cy="66" r="3" fill="${PAL.bronzeDk}"/><circle cx="250" cy="66" r="3" fill="${PAL.bronzeDk}"/>`;
  return v+`<rect x="94" y="94" width="146" height="302" fill="url(#hmCity)"/>`+fr},
 /* the chair by the window, the dark-blue uniform on its back (shoulder boards, brass buttons), the cap on the seat */
 chair(){const u='#16233a',ud='#0c1424',worn=!!(S&&S.f&&S.f.uniform);
  const legs=`<path d="M266 400L270 350M322 400L318 350M272 392L276 352M314 392L310 352" stroke="${PAL.bronzeDeep}" stroke-width="4"/>`
  +`<path d="M262 344H326L322 354H266Z" fill="${PAL.bronzeDk}"/><path d="M262 344.6H326" stroke="${PAL.lampHi}" stroke-width=".7" opacity=".35"/>`
  +`<path d="M270 344V246M318 344V246" stroke="${PAL.bronzeDeep}" stroke-width="4"/><path d="M266 244Q294 238 322 244V252Q294 246 266 252Z" fill="${PAL.bronzeDk}"/><path d="M266 244.6Q294 238.6 322 244.6" stroke="${PAL.lampHi}" stroke-width=".7" fill="none" opacity=".3"/><path d="M270 300H318" stroke="${PAL.bronzeDeep}" stroke-width="3"/>`;
  if(worn)return legs;   // he is wearing it: the chair is empty
  return legs
  // the jacket hung over the back: shoulders, one sleeve falling, the boards, the buttons
  +`<path d="M262 258Q270 250 294 251Q318 250 326 258L330 326Q318 334 306 330L304 296H284L282 330Q270 334 258 326Z" fill="${u}"/>`
  +`<path d="M284 296V340L304 340V296" fill="${ud}"/><path d="M294 254V334" stroke="${PAL.ink0}" stroke-width="1"/>`
  +`<path d="M264 256L278 254L276 260L264 262ZM310 254L324 256V262L312 260Z" fill="${PAL.gold}" opacity=".55"/>`
  +[278,292,306].map(y=>`<circle cx="298" cy="${y}" r="1.4" fill="${PAL.gold}" opacity=".8"/>`).join('')
  +`<path d="M262 259Q270 252 294 252" stroke="${PAL.moon}" stroke-width=".7" fill="none" opacity=".3"/>`
  // the cap on the seat, its peak to the room
  +`<path d="M278 344Q278 332 292 330Q306 332 306 344Z" fill="${u}"/><path d="M276 344Q290 350 308 344L304 347Q290 351 280 347Z" fill="${PAL.ink0}"/><circle cx="292" cy="337" r="2" fill="${PAL.gold}" opacity=".7"/>`},
 /* the night table: a drawer, two legs; on it the opal-glass lamp, the wind-up alarm clock (00:40), the phone */
 table(){const on=hmLamp(),lit=hmPhone();
  let s=`<path d="M344 400V360M428 400V360" stroke="${PAL.bronzeDeep}" stroke-width="4"/><rect x="338" y="336" width="96" height="30" fill="${PAL.bronzeDk}"/><rect x="338" y="336" width="96" height="30" fill="url(#aH)" opacity=".5"/>`
   +`<path d="M336 334H436V339H336Z" fill="${PAL.bronze}" opacity=".6"/><path d="M336 334.5H436" stroke="${on?PAL.lampHi:PAL.moonDk}" stroke-width=".8" opacity=".5"/>`
   +`<rect x="350" y="344" width="72" height="16" fill="none" stroke="${PAL.ink0}" stroke-width="1.2"/><circle cx="386" cy="352" r="1.8" fill="${PAL.gold}"/>`;
  // the alarm clock: two bells, the face at 00:40, little feet, the key behind
  s+=`<g transform="translate(356,322)"><path d="M-7 12L-9 14M7 12L9 14" stroke="${PAL.ink0}" stroke-width="2"/><circle r="10" fill="${PAL.stoneDk}"/><circle r="8.2" fill="${PAL.paper}" opacity="${on?.85:.4}"/>`
   +`<circle cx="-7" cy="-9" r="3.6" fill="${PAL.stoneDk}"/><circle cx="7" cy="-9" r="3.6" fill="${PAL.stoneDk}"/><path d="M-7 -12.6Q0 -16 7 -12.6" stroke="${PAL.ink1}" stroke-width="1.2" fill="none"/>`
   +`<path d="M0 0L-.6 -5.6M0 0L-5.4 3.2" stroke="${PAL.paperInk}" stroke-width="1.2" stroke-linecap="round"/><circle r="1" fill="${PAL.paperInk}"/><path d="M10 -2H13M13 -4V0" stroke="${PAL.stoneDk}" stroke-width="1.4"/></g>`;
  // the phone, face up; its screen lit while it rings and through the call
  s+=`<path d="M372 334L376 328H402L398 334Z" fill="${PAL.ink0}"/><path d="M375 332L378 329.4H400L397 332Z" fill="${lit?PAL.salt:PAL.ink2}" opacity="${lit?.95:1}"/>`;
  // the lamp: a brass foot and stem, the milk-glass globe (lit: warm from inside; out: a grey moon)
  s+=`<path d="M402 334Q410 330 418 334Z" fill="${PAL.bronze}"/><path d="M409 332V308M411 332V308" stroke="${PAL.bronzeDk}" stroke-width="1.6"/><path d="M404 310H416L414 304H406Z" fill="${PAL.bronze}"/>`
   +(on?`<circle cx="410" cy="290" r="40" fill="url(#gGlow)" opacity=".7"/><ellipse cx="410" cy="290" rx="17" ry="16" fill="${PAL.lampHi}"/><ellipse cx="410" cy="293" rx="12" ry="10" fill="${PAL.lampCore}" opacity=".8"/><path d="M394 288Q396 276 408 274" stroke="${PAL.paperHi}" stroke-width="1.4" fill="none" opacity=".7"/>`
    :`<ellipse cx="410" cy="290" rx="17" ry="16" fill="${PAL.stoneDk}" opacity=".55"/><path d="M394 288Q396 276 408 274" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".35"/>`)
   +`<path d="M402 304H418" stroke="${PAL.bronzeDk}" stroke-width="2"/>`;
  return s},
 /* the iron bed along the back wall: the headboard's bars, the footboard, the mattress, a grey wool blanket, the pillow */
 bed(){const on=hmLamp(),hi=on?PAL.lampHi:PAL.moonDk;
  return `<path d="M452 400V266M458 400V266" stroke="${PAL.ink0}" stroke-width="3"/><path d="M452 268Q470 248 504 252" stroke="${PAL.ink0}" stroke-width="3" fill="none"/><path d="M504 252V336" stroke="${PAL.ink0}" stroke-width="3"/>`
   +[468,480,492].map(x=>`<path d="M${x} 258V336" stroke="${PAL.ink1}" stroke-width="2"/>`).join('')+`<path d="M452 300H504" stroke="${PAL.ink1}" stroke-width="2"/>`
   +`<path d="M452 268Q470 249 504 253" stroke="${hi}" stroke-width=".8" fill="none" opacity=".45"/>`
   +`<path d="M642 400V300M648 400V300" stroke="${PAL.ink0}" stroke-width="3"/><path d="M620 316H650" stroke="${PAL.ink0}" stroke-width="3"/>`
   +`<path d="M456 336H646V366H456Z" fill="${PAL.stone}" opacity=".35"/><path d="M456 336H646V366H456Z" fill="${PAL.ink2}" opacity=".5"/>`
   // the pillow and the blanket thrown back
   +`<path d="M462 334Q464 318 486 318Q510 318 512 334Z" fill="${PAL.paper}" opacity="${on?.55:.28}"/>`
   +`<path d="M520 334Q560 326 646 330V384Q600 392 560 386Q530 382 520 372Z" fill="#26343c"/><path d="M520 334Q528 352 520 372" stroke="${PAL.ink0}" stroke-width="1.4" fill="none"/>`
   +`<path d="M530 340Q580 334 640 338M534 354Q586 348 640 352M540 368Q590 364 640 366" stroke="${PAL.ink1}" stroke-width="1.6" fill="none" opacity=".7"/><path d="M520 334Q560 326 646 330" stroke="${hi}" stroke-width=".8" fill="none" opacity=".4"/>`
   +`<path d="M462 366V400M640 384V400" stroke="${PAL.ink0}" stroke-width="3"/>`},
 /* the shelf over the bed: the frame turned to the wall (its cardboard back and its stand), a few books, a shell */
 shelf(){const on=hmLamp();
  return `<path d="M484 198H628V204H484Z" fill="${PAL.bronzeDk}"/><path d="M490 204L496 214M622 204L616 214" stroke="${PAL.bronzeDeep}" stroke-width="2.4"/><path d="M484 198.5H628" stroke="${on?PAL.lampHi:PAL.moonDk}" stroke-width=".7" opacity=".4"/>`
   +`<path d="M506 198L509 160H535L538 198Z" fill="${PAL.bronzeDeep}"/><path d="M509 162H535L537 196H507Z" fill="${PAL.paperRule}" opacity=".35"/><path d="M522 170L530 198" stroke="${PAL.ink0}" stroke-width="2"/><circle cx="522" cy="170" r="1.4" fill="${PAL.stoneDk}"/>`
   +`<path d="M509 160.5H535" stroke="${on?PAL.lamp:PAL.moon}" stroke-width=".7" opacity=".4"/>`
   +[[560,174,8,'#3d4a52'],[569,178,7,'#4a3a2a'],[577,170,9,'#2a3a34'],[587,180,6,'#504838']].map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${198-y}" fill="${c}"/><path d="M${x} ${y+5}h${w}" stroke="${PAL.gold}" stroke-width=".6" opacity=".35"/>`).join('')
   +`<path d="M604 198Q604 188 612 186Q620 188 620 198Z" fill="${PAL.lime}" opacity=".35"/><path d="M606 196Q612 190 618 196" stroke="${PAL.ink1}" stroke-width=".6" fill="none"/>`},
 /* the charger on a little wall shelf by the door: the service VHF standing in it, antenna up, a GREEN charge light */
 radio(){const taken=!!(S&&S.f&&S.f.vhf);
  return `<path d="M664 288H704V294H664Z" fill="${PAL.bronzeDk}"/><path d="M668 294L674 302M700 294L694 302" stroke="${PAL.bronzeDeep}" stroke-width="2"/>`
   +`<rect x="672" y="276" width="24" height="12" rx="2" fill="${PAL.ink1}"/><circle cx="676" cy="282" r="1.6" fill="${PAL.patina}"/><circle cx="676" cy="282" r="4" fill="${PAL.patina}" opacity=".18"/>`
   +(taken?'':`<rect x="676" y="244" width="14" height="36" rx="2" fill="${PAL.ink0}"/><rect x="678" y="248" width="10" height="8" fill="${PAL.sea2}" opacity=".6"/><path d="M679 260h8M679 264h8M679 268h8" stroke="${PAL.ink2}" stroke-width="1.2"/>`
    +`<path d="M688 244V222" stroke="${PAL.ink0}" stroke-width="2.4" stroke-linecap="round"/><path d="M677 246V278" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".4"/>`)
   +`<path d="M684 288Q690 330 700 360Q702 380 712 392" stroke="${PAL.ink0}" stroke-width="1.2" fill="none"/>`},
 /* the door to the stair: a panelled wooden door, the brass knob and the key in its lock, a coat hook beside it */
 door(){return `<path d="M708 124H782V398H708Z" fill="${PAL.ink1}"/><path d="M714 130H776V398H714Z" fill="${PAL.bronzeDeep}"/><path d="M714 130H776V398H714Z" fill="url(#aH)" opacity=".5"/>`
  +`<rect x="722" y="142" width="46" height="94" fill="none" stroke="${PAL.ink0}" stroke-width="2"/><rect x="722" y="254" width="46" height="128" fill="none" stroke="${PAL.ink0}" stroke-width="2"/>`
  +`<path d="M723 143H767M723 255H767" stroke="${PAL.moonDk}" stroke-width=".6" opacity=".3"/>`
  +`<circle cx="724" cy="262" r="3.4" fill="${PAL.bronze}"/><path d="M722 272h4v8h-4z" fill="${PAL.ink0}"/><path d="M724 274v10" stroke="${PAL.bronzeDk}" stroke-width="1.6"/>`
  +`<path d="M708 396H782" stroke="${PAL.moon}" stroke-width=".6" opacity=".16"/>`
  +`<path d="M790 170v8q0 4 -4 4" stroke="${PAL.bronzeDk}" stroke-width="2" fill="none"/>`}
};

const SC={
/* Ζ11α — Aris's room in Ermoupoli, 00:40 (docs/SCENARIO.md §3.0 Π0α; HM above; the beats in js/story.js «Ζ11α»). The floor in front
   of the bed, the night table and the chair; nothing stands in the way (the furniture is against the walls). Two lights: the opal lamp
   (sc.fire / sc.warm while it burns) and the town's cold light through the balcony door (sc.shaft, with the rain on its glass); out,
   the room sinks (sc.dark) and only the phone lights it (sc.glow: its screen, and the white square on the ceiling). Nothing red. */
home:{name:'Το σπίτι του Άρη',w:[10,790,410,494],s:[1.42,1.6],
 walk:[[70,410],[796,410],[796,494],[6,494],[6,474],[58,414]],
 holes:[],
 bg:()=>{const on=hmLamp();return `${HM.room()}${HM.shelf()}${HM.bed()}${HM.chair()}${HM.radio()}${HM.door()}${HM.table()}
 ${on?'<rect width="800" height="500" fill="url(#hmLampG)"/>':`<rect width="800" height="500" fill="${PAL.ink0}" opacity=".34"/>`}
 ${HM.view()}
 <rect width="800" height="500" fill="url(#hmVig)"/>`},
 get warm(){return hmLamp()?[{x:410,y:290,r:58,a:.2},{x:410,y:360,r:120,a:.07}]:[]},
 get fire(){return hmLamp()?[{x:410,y:290,r:380,a:.42}]:[]},
 dark:()=>hmLamp()?0:.14,
 /* the phone in the dark: its screen, and the white square it throws on the ceiling straight above the night table */
 get glow(){if(!hmPhone())return null;const g=[{x:387,y:330,rx:22,ry:9,a:.55}];if(!hmLamp())g.push({x:387,y:330,rx:90,ry:60,a:.12},{x:388,y:70,rx:150,ry:70,a:.1},{rect:1,x:334,y:16,w:112,h:34,a:.42});return g},
 shaft:{ap:HM.ap,apBox:[106,106,122,282],src:[167,240],top:106,
  poly:[[106,106],[228,106],[228,388],[330,494],[96,494],[106,388]],pool:[[100,410],[250,410],[330,494],[96,494]],
  cuts:[],lines:[],axis:[[167,150],[210,470]],w:[60,130],a:.1,litK:1,motes:18,seed:41,
  sweep:{k:0,x:167,px:167,py:480,reach:200,a:0}},   // no beam reaches this room tonight: the sweep only gives the window's side (js/render.js hero light)
 npc:()=>[],
 occ:()=>[],
 hs:()=>{const f=S.f,dr=vlaGoing(f)&&f.uniform&&f.vhf;return [
  {id:'window',k:'look',ex:f.vla0?'Η θάλασσα νότια, μαύρη. Εκεί κάπου, η Αλκυόνη χωρίς φως.':'Βροχή στο τζάμι. Κάτω, η Ερμούπολη και το λιμάνι.',r:[94,94,146,302],n:'Η μπαλκονόπορτα',at:[176,440],go:homeWin},
  {id:'uniform',k:f.uniform?'look':vlaGoing(f)?'take':'look',ex:f.uniform?'Η καρέκλα, άδεια. Τη στολή τη φοράς.':'Η σκούρα μπλε στολή, στην πλάτη της καρέκλας. Το πηλήκιο στο κάθισμα.',r:[250,238,88,116],n:f.uniform?'Η καρέκλα':'Η στολή',at:[296,442],go:homeUniform},
  {id:'alarm',k:'use',ex:'Ένα παλιό ξυπνητήρι με κλειδί. Οι δείκτες: δώδεκα και σαράντα.',r:[340,300,30,42],n:'Το ξυπνητήρι',at:[362,444],go:homeAlarm},
  {id:'phone',k:(f.vlaRing&&!f.vla0)||(f.vlaQ==='no'&&!f.vlaBack&&f.vla0)?'talk':'look',ex:hmPhone()?'Το κινητό, αναμμένο. «ΛΙΜΕΝΑΡΧΕΙΟ ΣΥΡΟΥ — Χ. ΒΛΑΧΟΥ».':'Το κινητό, στο κομοδίνο, μπρούμυτα το φως του.',r:[370,312,32,32],n:'Το κινητό',at:[388,444],go:homePhone},
  {id:'lamp',k:'use',ex:hmLamp()?'Η λάμπα, με γλόμπο από γαλακτερό γυαλί. Το μόνο ζεστό φως στο δωμάτιο.':'Η λάμπα, σβηστή.',r:[392,262,40,72],n:'Η λάμπα',at:[414,444],go:homeLamp},
  {id:'frame',k:'look',ex:'Μια κορνίζα στο ράφι, γυρισμένη ανάποδα.',r:[498,150,48,52],n:'Η κορνίζα',at:[524,444],go:homeFrame},
  {id:'radio',k:f.vhf?'look':vlaGoing(f)?'take':'look',ex:f.vhf?'Η βάση φόρτισης, άδεια. Το πράσινο λαμπάκι ακόμα αναμμένο.':'Ο φορητός ασύρματος της υπηρεσίας, στη βάση του. Πράσινο λαμπάκι: φορτίζει.',r:[658,218,50,80],n:f.vhf?'Η βάση':'Ο ασύρματος',at:[676,444],go:homeRadio},
  {id:'door',k:dr?'exit':'look',sc:dr?1:0,ex:vlaGoing(f)?'Η πόρτα για τη σκάλα. Κάτω, η Ερμούπολη και το λιμάνι.':'Η πόρτα, κλειδωμένη για τη νύχτα. Το κλειδί στην κλειδαριά.',r:[706,122,82,278],n:'Η πόρτα',at:[742,448],go:homeDoor}
 ]}},
harbor:{name:'Το λιμάνι',w:[30,770,405,488],s:[.78,1.05],
 /* the quay (stone from y≈387): from the café corner to the signpost; Kyra-Maria, the crate and the small bollard block it */
 walk:[[24,405],[400,404],[778,405],[778,488],[24,488]],
 get holes(){return [foot('maria',215,422,30,7),foot('crate',610,438,44,8),foot('bollard',515,409,16,4),...(dawnDoor()?[nkHarsh()?foot('nikos',NK_FAR[0],NK_FAR[1]+3,20,4):foot('nikos',176,406,16,4)]:[])]},   // Ζ8β: Nikos at dawn blocks his feet too
 bg:()=>`${skyAt(330,HB.moon[0],HB.moon[1])}<rect y="299" width="800" height="91" fill="${seaF()}"/>
 <!--far-->${HB.far()}<!--mid-->${HB.mid()}<!--sea-->
 ${rim(HB.rocks,PAL.ink1,.3,1.3)}<path d="${HB.rocks}" fill="url(#aH)" mask="url(#aMDn)" opacity=".9"/><path d="M200 382Q260 370 300 376Q340 368 380 384" stroke="${PAL.sea3}" stroke-width="1" fill="none" opacity=".25"/>
 ${HB.boat()}
 ${HB.dawnBoats()}
 ${HB.quay()}
 ${HB.cafe()}
 ${HB.plaque()}
 ${HB.net}
 <path d="M486 482Q440 494 382 488Q336 484 306 500" stroke="${PAL.ink0}" stroke-width="5" fill="none" opacity=".8"/><path d="M486 481Q440 493 382 487Q336 483 306 499" stroke="${PAL.bronzeDk}" stroke-width="2.6" fill="none" opacity=".85"/><path d="M486 480Q440 492 382 486" stroke="${PAL.moonDk}" stroke-width=".7" fill="none" opacity=".35"/>
 ${sign(748,410,'Φάρος')}${sign(36,430,'Παραλία',1)}${sign(330,398,'Βράχια')}`,
 /* live layers (js/render.js). moon: its own position here (halo, reflection column, glints, cloud dimming);
    par: parallax boxes of the <!--far-->/<!--mid--> layers (k = max shift in px with Aris's x; the front layer never moves, so
    hotspots, walk mesh and occluders stay put); refl: warm reflections in the water (layer = the parallax layer they ride on);
    warm: live flicker of human light; touch: what the turning beam lights as it sweeps past (§5.2) */
 fogCut:()=>HB.cafeD,   // Γ5: near silhouettes the weather's fog bands pass behind (js/atmo.js)
 sea:[300,390],moon:HB.moon,lamp:{x:691,y:166,r:620,w:68,k:1,par:'far',gy:398,tower:'M679 158L691 146L703 158V171H698V236H684V171H679Z'},ghosts:[[520,342,.62,1]],fog:[[290,.15,9],[340,.1,-14]],
 par:{far:{k:6,box:[-12,60,824,240]},mid:{k:3,box:[-14,150,470,150]}},
 refl:[{x:167,y0:301,y1:338,w:4,a:.5},{x:232.5,y0:301,y1:352,w:2.5,a:.4,layer:'mid'},{x:400.5,y0:301,y1:356,w:2.5,a:.42,layer:'mid'}],
 get warm(){return k1Door()?[{x:46,y:276,r:70,a:.12},{x:133,y:386,r:30,a:.1},{x:133,y:336,r:46,a:.14},{x:150,y:394,r:40,a:.1}]:[{x:46,y:276,r:70,a:.12},{x:133,y:386,r:30,a:.1}]},   // Ζ4: the open door's light lives too
 get holdGlow(){return typeof hx==='number'?[{x:hx,y:hy-70,r:60,a:.85},{x:hx,y:hy-50,r:170,a:.35},{x:hx,y:hy,r:90,a:.4}]:[]},   // Ζ8α: the harbour's «Εναλλακτική» — the stopped beam on him, only on him (the café's glass is the café's own now)
 get red(){return redWin()?[{x:689,y:228,r:30,a:.5,k:.9}]:null},   // Ζ4 (Κ1.Τ): the red screen in the far keeper's window breathes   // Ζ4 (Κ1.Τ): the stopped beam on the café's glass (js/render.js RND.hold)
 touch:()=>[
  {id:'cafe',m:`<path d="${HB.cafeD}" fill="${PAL.ink0}"/>`,box:[-8,170,192,218],base:386},
  {id:'boat',m:HB.boat(),box:[214,248,170,136],base:372},
  {id:'plaque',m:`<path d="${HB.plaqueD}" fill="${PAL.ink0}"/><path d="M400 390H464V399H400Z" fill="${PAL.ink0}"/>`,box:[398,296,68,106],base:399},
  {id:'net',m:HB.net,box:[646,372,72,28],base:398},
  {id:'crate',occ:'crate',m:HB.crateBody,box:[574,384,72,58],base:438}
 ],
 npc:()=>[...(cfMaria()?[]:[{id:'maria',x:215,y:422,box:[-30,-108,60,112],rig:'maria'}]),   // Ζ8α: not while she is inside the café
  ...(dawnDoor()?[nkHarsh()?{id:'nikos',x:NK_FAR[0],y:NK_FAR[1],k:.74,box:[-27,-71,54,74],rig:'nikosSit',down:1}:{id:'nikos',x:176,y:403,box:[-24,-69,48,72],rig:'nikos'}]:[])],   // Γ4β: a live rig (render.js); Ζ7: Nikos by the café's door in the dawn; Ζ8β: harsh — at the far end of the quay, head down
 occ:()=>[
  {id:'crate',base:438,box:[574,344,76,98],m:`${HB.crateBody}${S.f.lantern?'':`<g transform="translate(612,394)"><circle cy="-14" r="30" fill="url(#gGlow)"/><path d="M-6 -24Q0 -34 6 -24" stroke="${PAL.ink2}" stroke-width="2" fill="none"/><rect x="-7" y="-24" width="14" height="19" rx="2" fill="url(#aWin)" stroke="${PAL.ink2}" stroke-width="2"/><path d="M0 -10q-2.5 -3 0 -7q2.5 4 0 7z" fill="${PAL.lampCore}"/><rect x="-9" y="-6" width="18" height="5" fill="${PAL.ink2}"/></g>`}`},
  /* Ζ8β (SCENARIO Κ4.Α, harsh): the storm lamp at Nikos's feet, out */
  ...(dawnDoor()&&nkHarsh()?[{id:'nlamp',base:NK_FAR[1]+2,box:[NK_FAR[0]+10,NK_FAR[1]-18,20,22],m:`<g transform="translate(${NK_FAR[0]+20},${NK_FAR[1]+1})"><path d="M-5 0V-11Q-5 -14 0 -14Q5 -14 5 -11V0Z" fill="${PAL.ink1}"/><rect x="-3.4" y="-11" width="6.8" height="9" fill="${PAL.ink3}" opacity=".8"/><path d="M-4 -16Q0 -20 4 -16" stroke="${PAL.ink2}" stroke-width="1.2" fill="none"/><path d="M-5.6 -.4H5.6" stroke="${PAL.stoneDk}" stroke-width="1.4"/><path d="M-4.6 -10.6V-1" stroke="${PAL.lampHi}" stroke-width=".6" opacity=".35"/></g>`}]:[]),
  /* Ζ7: Lefteris in the doorway at dawn — a seated silhouette against the warm room, the bandage catching the light */
  ...(dawnDoor()?[{id:'lefSeat',base:388,box:[110,300,48,90],m:`<g transform="translate(133,386)"><path d="M-15 0V-32Q-16 -49 -8 -55Q0 -59 8 -55Q16 -49 15 -32V0Z" fill="${PAL.ink0}"/>`
    +`<path d="M-14 -40Q0 -47 14 -40" stroke="${PAL.lampHi}" stroke-width=".8" fill="none" opacity=".35"/><circle cy="-63" r="7" fill="${PAL.ink0}"/>`
    +`<path d="M-7 -66Q0 -71 7 -66" stroke="${PAL.paper}" stroke-width="2.2" fill="none" opacity=".7"/><path d="M-5 -31H5V-27H-5Z" fill="${PAL.paper}" opacity=".55"/></g>`}]:[]),
  /* Ζ9δ2 (Π1): the doctor's boat leaving — by the quay, then out on the water (behind everything on the quay) */
  ...(typeof P1BOAT!=='undefined'&&P1BOAT?[P1BOAT===1?{id:'eleBoat',base:380,box:[468,312,98,80],m:HB.eleBoat(1),drift:HB.eleDrift}:{id:'eleBoat',base:324,box:[506,288,62,42],m:HB.eleBoat(2),drift:HB.eleDrift}]:[]),
  /* Ζ4 (Π3): far down the beach path, a small figure with something yellow on its shoulders — for a moment */
  ...(typeof P3FIG!=='undefined'&&P3FIG?[{id:'p3fig',base:396,box:[2,358,26,40],m:`<path d="M10 396V384L8 378Q9 370 14 369Q19 370 20 378L18 384V396H15.5V386H12.5V396Z" fill="${PAL.ink0}"/><circle cx="14" cy="365" r="3.4" fill="${PAL.ink0}"/>`
    +`<path d="M9 371Q14 368 19 371L19.5 379Q14 381 8.5 379Z" fill="${PAL.lamp}" opacity=".8"/><path d="M9.5 372Q14 369.5 18.5 372" stroke="${PAL.lampHi}" stroke-width=".6" fill="none" opacity=".7"/>`}]:[]),
  {id:'bollard',base:410,box:[506,388,18,24],m:`<path d="M510 410V396Q510 392 515 392Q520 392 520 396V410Z" fill="${PAL.ink2}"/><ellipse cx="515" cy="393" rx="6" ry="2" fill="${PAL.ink3}"/><path d="M509.6 409V396Q510 392.4 515 392.2" stroke="${PAL.moon}" stroke-width=".9" fill="none" opacity=".45"/><rect x="510" y="402" width="10" height="8" fill="url(#aSaltDn)" opacity=".6"/>`},
  /* foreground mooring bollard at the quay's front edge: always in front of Aris */
  {id:'mooring',base:498,box:[474,446,54,56],m:`<path d="M482 502V472Q482 460 500 458Q518 460 518 472V502Z" fill="${PAL.ink1}"/><path d="M485 500V473Q486 464 494 461" stroke="${PAL.moonDk}" stroke-width="1.4" fill="none" opacity=".45"/><ellipse cx="500" cy="459" rx="22" ry="7" fill="${PAL.ink2}"/><ellipse cx="500" cy="457" rx="15" ry="4" fill="${PAL.ink3}"/><path d="M479 457Q484 452 496 451" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".4"/><path d="M481 476Q500 485 519 476M481 484Q500 493 519 484" stroke="${PAL.bronzeDeep}" stroke-width="4" fill="none"/><path d="M481 476Q500 485 519 476" stroke="${PAL.bronzeDk}" stroke-width="1.5" fill="none"/><rect x="482" y="486" width="36" height="16" fill="url(#aX)"/>`}
 ],
 /* hotspots: r = [x,y,w,h] hit box, at = walk-to point, k = action kind for the context cursor (look|take|use|talk|exit),
    ex = short examine line (touch long-press «Εξέτασε»; never changes flags/inventory/time),
    sc = truthy when go() really changes scene: only then a double-click/double-tap on an exit jumps at once (else it is a run) */
 hs:()=>[
  {id:'boat',k:'look',ex:'Η «Γαλήνη» γέρνει στα βράχια σαν να αφουγκράζεται κάτι κάτω από το νερό. Το όνομά της μοιάζει απόψε με κοροϊδία.',r:[248,262,126,108],n:'Η «Γαλήνη»',at:[300,412],go:boat,use:{lantern:boatLamp}},
  ...(cfMaria()?[]:[{id:'maria',k:'talk',ex:'Μαύρα ρούχα, μαύρο μαντίλι. Κοιτάζει τη θάλασσα σαν να περιμένει να της επιστρέψει κάτι που της χρωστάει.',r:[188,326,56,100],n:'Κυρα-Μαρία',at:[262,440],go:mariaTalk,use:{lantern:mariaLan}}]),   // Ζ9γ1: show her the lantern   // Ζ8α: inside the café from 1.Α to 3.Α
  {id:'plaque',k:'look',ex:'Πέτρα για τους πνιγμένους, φαγωμένη από το αλάτι. Σε αυτό το νησί οι νεκροί έχουν πάντα την καλύτερη θέση στην προκυμαία.',r:[398,296,68,104],n:'Μνημείο',at:[432,425],go:plaque,use:{pen:()=>penUse('mon')}},
  {id:'crate',k:S.f.lantern&&!crateTools()?'look':'take',ex:S.f.lantern?(crateTools()?'Βρεγμένα δίχτυα. Από κάτω, κάτι σιδερένιο γυαλίζει.':'Βρεγμένα δίχτυα που μυρίζουν σαν κάτι που έμεινε πολύ καιρό στον βυθό.'):'Πάνω στο κιβώτιο ένα φανάρι καίει μόνο του. Κάποιος το άφησε αναμμένο — κι έφυγε βιαστικά.',r:[572,360,76,82],n:'Κιβώτιο',at:[612,456],go:crate},
  {id:'far',k:'look',ex:beamOn()?'Το φως γυρίζει. Κι όμως, για μια στιγμή, μου φάνηκε πως σταμάτησε πάνω μου.':redWin()?'Μαύρος πύργος. Χαμηλά, ένα κόκκινο ορθογώνιο κοιτάζει το λιμάνι.':'Σβηστός. Ένα μαύρο δόντι πάνω στον κάβο, που δαγκώνει τον ουρανό.',r:[668,142,46,96],n:'Ο φάρος',at:null,
   go:()=>say([[A,beamOn()?'Ο φάρος γυρίζει ξανά. Το φως του αγγίζει τη «Γαλήνη».':redWin()?'Σβηστός. Και στο παράθυρο του γραφείου, η οθόνη. «Συμβάντα: μηδέν». Για να τη διαβάσουμε.':'Ο φάρος, πάνω στον κάβο. Σβηστός σαν πεθαμένο μάτι.']])},
  /* Ζ8α: the café's door, open from the moment the lamp lights — the way in to the breaths (not at dawn: everyone is out on the quay) */
  ...(k1Door()&&!dawnDoor()?[{id:'cafeDoor',k:'exit',sc:1,ex:'Η πόρτα του καφενείου, ανοιχτή. Μέσα, η σόμπα και μια λάμπα πετρελαίου. Μυρίζει καφέ.',r:[106,288,54,98],n:'Στο καφενείο',at:[136,414],go:()=>goto('cafe',112,456)}]:[]),
  /* Ζ7 (SCENARIO Κ4.Α): the dawn at the café's door — Lefteris for the stretcher, Nikos on the bollard's side */
  ...(dawnDoor()?[
   {id:'lef',k:'talk',ex:'Ο Λευτέρης στο κατώφλι, με την κουβέρτα στους ώμους. Περιμένει το φορείο σαν να περιμένει λεωφορείο.',r:[110,300,42,86],n:'Λευτέρης',at:[126,440],go:lefDawn,use:{bag:giveBag}},
   nkHarsh()?{id:'nikos',k:'talk',ex:'Ο Νίκος, στην άλλη άκρη της αποβάθρας, με τη λάμπα σβηστή στα πόδια του. Δεν σηκώνει το κεφάλι.',r:[NK_FAR[0]-24,NK_FAR[1]-56,48,60],n:'Νίκος',at:[NK_FAR[0]-8,NK_FAR[1]+40],go:nikosDawn}
    :{id:'nikos',k:'talk',ex:'Ο Νίκος, με μια κουβέρτα στους ώμους. Κοιτάζει τον φάρο και μετράει.',r:[154,330,44,76],n:'Νίκος',at:[176,446],go:nikosDawn}]:[]),
  /* Ζ8β: out along the breakwater to the Ξέρες (SCENARIO Κ1.Σ3, optional) */
  {id:'toRocks',k:'exit',sc:1,ex:'Ο κυματοθραύστης. Στην άκρη του, οι Ξέρες — κι η «Γαλήνη» από κοντά.',r:[298,388,78,50],n:'Προς τα βράχια',at:[336,420],go:()=>{goto('rocks',108,462);rocksArrive()}},   /* Ζ9β2 (Κριτής Ζ8β 1): he arrives clear of the «Λιμάνι» sign */
  {id:'toTower',k:'exit',sc:1,ex:'Το μονοπάτι ανεβαίνει στον κάβο. Ο αέρας εκεί πάνω σφυρίζει σαν να φωνάζει κάποιον με το όνομά του.',r:[712,392,88,74],n:'Προς τον φάρο',at:[772,452],go:()=>goto('tower',124,462)},
  {id:'toBeach',k:'exit',sc:1,ex:'Ο δρόμος για την παραλία. Από εκεί έρχεται μυρωδιά από φύκια — και κάτι πιο βαρύ.',r:[0,420,76,64],n:'Προς την παραλία',at:[32,460],go:toBeachGo}
 ]},
/* Ζ8β — «Τα βράχια της Γαλήνης» (SCENARIO Κ1.Σ3, optional; js/story.js «Ζ8β»): from the harbour, out along the breakwater to its
   end. The «Γαλήνη» is too far out to touch: every look is from the stone (at: points on the cap). */
rocks:{name:'Τα βράχια',w:[16,600,418,494],s:[.86,1.06],
 walk:[[18,432],[300,424],[520,422],[584,436],[594,466],[560,494],[18,494]],
 holes:[],
 bg:()=>`${skyAt(270,dawnLit()?430:RK.moon[0],RK.moon[1])}<rect y="239" width="800" height="201" fill="${seaF()}"/>
 <!--far-->${RK.far()}<!--sea-->
 ${RK.reef()}${RK.galini()}${RK.wreck2()}${RK.mole()}
 ${sign(40,440,'Λιμάνι',1)}`,
 /* live layers (js/render.js): the harbour's system. lamp: the far lighthouse rides on the far layer; foam: [x, y, half-width, phase]
    — white water breaking round the reef on the pulse's beat (more often in a search: the rhythm, not the level, §0 Β) */
 fogCut:()=>RK.capD,
 sea:[240,420],moon:RK.moon,
 lamp:{x:712,y:154,r:600,w:42,k:.75,par:'far',q:1,gy:430,tower:'M703 150L712 142L721 150V160H718V200H706V160H703Z'},
 par:{far:{k:5,box:[-12,120,824,124]}},
 refl:[{x:67,y0:241,y1:300,w:2.5,a:.4,layer:'far'},{x:183,y0:241,y1:290,w:2.5,a:.35,layer:'far'}],
 get warm(){return k1Door()?[{x:98,y:231,r:16,a:.12,layer:'far'}]:[]},
 foam:[[330,404,34,0],[396,366,30,.35],[470,352,26,.7],[530,388,40,.15],[620,350,30,.55],[700,358,34,.85],[770,366,30,.3],[440,400,30,.6],[660,396,36,.45]],
 fog:[[300,.12,8],[360,.08,-12]],
 touch:()=>[
  {id:'galini',m:RK.galini(),box:[380,150,380,250],base:380},
  {id:'reef',m:`<path d="${RK.reefD}" fill="${PAL.ink0}"/>`,box:[316,326,500,96],base:420,flat:1,w:.6}
 ],
 occ:()=>[
  /* boulders at the camera: always in front of Aris */
  {id:'brock',base:520,box:[610,438,204,76],m:RK.brockM},
  {id:'lrock',base:520,box:[-16,476,110,38],m:RK.lrockM}
 ],
 hs:()=>[
  {id:'roof',k:'look',ex:'Η στέγη της τιμονιέρας. Κάτι λείπει από πάνω της — φαίνεται από το σχήμα της σκουριάς.',r:[536,212,100,44],n:'Η τιμονιέρα',at:[548,440],go:rocksRoof},
  {id:'galini',k:'look',ex:'Η «Γαλήνη», από κοντά. Ένα παλιό ξύλινο καΐκι, γερμένο στα βράχια σαν κουρασμένο ζώο.',r:[396,256,340,124],n:'Η «Γαλήνη»',at:[520,436],go:rocksGalini},
  {id:'reef',k:'look',ex:dawnLit()&&S.f.late?'Οι Ξέρες. Δύο καΐκια τώρα πάνω τους.':'Οι Ξέρες. Μαύρη πέτρα που ανασαίνει με το κύμα.',r:[740,350,60,60],n:'Οι Ξέρες',at:[560,450],go:rocksReef},
  {id:'far',k:'look',ex:beamOn()?'Ο φάρος, στον κάβο απέναντι. Από εδώ μοιάζει μικρός σαν σπίρτο.':'Ο φάρος, απέναντι. Σβηστός.',r:[692,128,44,80],n:'Ο φάρος',at:null,go:rocksFar},
  {id:'town',k:'look',ex:'Το χωριό, απέναντι, κι η προκυμαία με τα δυο φανάρια της.',r:[0,150,320,92],n:'Το λιμάνι',at:null,go:rocksTown},
  {id:'stone',k:'look',ex:'Η τελευταία πέτρα του κυματοθραύστη. Πράσινη, γλιστερή.',r:[540,424,70,46],n:'Η άκρη',at:[566,452],go:rocksStone},
  {id:'toHarbor',k:'exit',sc:1,ex:'Πίσω, στον κυματοθραύστη, ως την προκυμαία.',r:[0,404,90,90],n:'Προς το λιμάνι',at:[30,462],go:()=>goto('harbor',392,432)}   /* Ζ9β2 (Κριτής Ζ8β 1): in clear of the «Βράχια» sign */
 ]},
/* Ζ8α — the café of kyra-Maria (SCENARIO §10.9; the beats Κ1.Α, Κ1.Τ, Κ2.Σ12, Κ2.Α, Κ2.Τ in js/story.js «Ζ8α»): the floor between
   the couch, the stove and the counter; the marble table, its chair and Lefteris's chair block their feet; the dark chair at the camera
   is always in front. Who is in: cfMaria / cfNikos / cfLef (above). */
cafe:{name:'Το καφενείο',w:[10,790,406,492],s:[1.12,1.3],
 walk:[[70,406],[790,406],[790,492],[10,492],[10,470],[58,410]],
 holes:[foot('table',418,446,56,7),foot('chair',486,450,24,5),foot('lchair',300,410,34,5),foot('maria',598,420,28,6)],
 bg:()=>`${CF.room()}${CF.walls()}${CF.window()}${CF.bino()}${CF.clock()}${CF.counter()}${CF.couch()}${CF.stove()}${CF.chairBg(300,410,1.45)}${CF.door()}${CF.lamp()}
 <rect width="800" height="500" fill="url(#cfStove)"/><rect width="800" height="500" fill="url(#cfLamp)"/><rect width="800" height="500" fill="url(#cfVig)"/>
 ${sign(40,430,'Έξοδος',1)}`,
 /* live layers (js/render.js). warm: the flames breathing (the stove's slits and its glow on the boards, the lamp, the icon's vigil
    glass); fire: their warm key on Aris and the islanders (§5.2: the second light, human); clock: the hands (the game's own clock,
    S.t) and the pendulum (one swing a second); farLamp: the lighthouse's flash in the glass while it turns — RND.hold freezes it
    facing us (Κ1.Τ); shaft: the cold that comes in by the window — a faint moon, and while lit the beam's sweep across the room
    every 8 s (held, it whitens everything: holdGlow). Nothing here is red, ever. */
 warm:[{x:230,y:362,r:46,a:.3},{x:230,y:410,r:96,a:.14},{x:420,y:136,r:84,a:.24},{x:420,y:380,r:90,a:.16},{x:118,y:190,r:16,a:.22}],   // Ζ8β: the lamp a little warmer on the table
 fire:[{x:230,y:362,r:300,a:.55},{x:420,y:136,r:340,a:.4}],
 clock:{x:716,y:96,r:17,pend:[716,132,34]},
 get farLamp(){return {x:CF.far[0],y:CF.far[1],ap:CF.ap,box:[442,140,168,158]}},
 holdGlow:[{x:526,y:220,r:110,a:1},{x:526,y:230,r:430,a:.42},{x:418,y:376,r:90,a:.7},{x:172,y:346,r:70,a:.5},{x:600,y:320,r:80,a:.5}],   // Κ1.Τ: the window, the room, the cups, Nikos's face, Maria's hands
 shaft:{ap:CF.ap,apBox:[442,140,168,158],src:[526,190],top:140,
  poly:[[442,140],[610,140],[610,298],[706,492],[340,492],[442,298]],pool:[[396,424],[650,424],[706,492],[340,492]],
  cuts:[[[366,452],[470,452],[492,492],[350,492]]],lines:[],axis:[[526,180],[526,480]],w:[80,170],a:.32,litK:.7,motes:46,seed:88,
  sweep:{k:.55,x:526,px:526,py:480,reach:320,a:.85}},
 touch:()=>[
  {id:'table',occ:'table',m:CF.tableM(),box:[358,346,120,108],base:446},
  {id:'stove',m:`<path d="M204 320Q202 356 206 392H254Q258 356 256 320Z" fill="${PAL.ink0}"/>`,box:[198,310,64,92],base:398,flat:1,w:.6},
  {id:'couch',m:`<path d="M82 398V326Q82 314 96 314H182Q196 314 196 326V398Z" fill="${PAL.ink0}"/>`,box:[76,310,126,92],base:398,flat:1,w:.7},
  {id:'counter',m:`<path d="M624 308H800V404H636Z" fill="${PAL.ink0}"/>`,box:[620,304,180,102],base:404,flat:1,w:.8}
 ],
 npc:()=>[...(cfMaria()?[{id:'maria',x:598,y:420,k:1.42,box:[-44,-155,87,161],rig:'maria'}]:[]),
  ...(cfNikos()?[{id:'nikos',x:162,y:364,k:1.45,box:[-36,-96,72,100],rig:'nikosSit'}]:[]),
  ...(cfLef()?[{id:'lef',x:300,y:410,k:1.45,box:[-54,-130,92,135],rig:'lefSit'}]:[])],
 occ:()=>[
  {id:'table',base:446,box:[358,346,120,108],m:CF.tableM()},
  {id:'chair',base:450,box:[456,336,62,118],m:`<g transform="translate(972,0) scale(-1,1)">${CF.chairM(486)}</g>`},
  {id:'front',base:520,box:[720,388,80,112],m:CF.frontM}
 ],
 hs:()=>{const f=S.f,cf=typeof CYC!=='undefined'?CYC:null,k1=cf&&f.k1lit&&!f.k1out&&cf.is('1.Λ','1.Α'),sl=cfNsleep();
  return [
  {id:'win',k:'look',ex:beamOn()?'Πίσω από το τζάμι, μακριά στον κάβο, ο φάρος. Κάθε οκτώ δευτερόλεπτα το φως του περνά από εδώ μέσα και φεύγει.':f.k1out?'Μαύρο τζάμι. Ο φάρος, μακριά, σβηστός. Στο τζάμι, πιο κοντά, το δικό μου πρόσωπο.':'Το λιμάνι, η θάλασσα, κι ο κάβος. Ο φάρος σβηστός, σαν να μην υπήρξε ποτέ.',
   r:[442,140,168,146],n:'Το παράθυρο',at:[542,430],go:cafeWin},
  {id:'bino',k:'look',ex:'Τα κιάλια του μακαρίτη, στο περβάζι. Γυαλισμένα στα σημεία που τα πιάνει κανείς.',r:[452,284,40,20],n:'Τα κιάλια',at:[542,430],go:cafeBino},
  ...(k1?[{id:'coffee',k:f.k1cup?'look':'take',ex:f.k1cup?'Ένα άδειο φλιτζάνι. Ο πάτος του πικρός.':'Ένα φλιτζάνι που αχνίζει, στο μαρμάρινο τραπέζι.',r:[396,340,60,36],n:'Ο καφές',at:[440,472],go:cafeCoffee}]
   :[{id:'coffee',k:'look',ex:'Το μαρμάρινο τραπέζι. Σημάδια από φλιτζάνια, σαράντα χρόνια.',r:[396,340,60,36],n:'Το τραπέζι',at:[440,472],go:cafeTable}]),
  ...(cfMaria()?[{id:'maria',k:'talk',ex:'Η κυρα-Μαρία, με το μαντίλι της, ανάμεσα στο τραπέζι και τον πάγκο. Εδώ μέσα δεν μοιάζει να περιμένει τη θάλασσα.',r:[560,268,78,152],n:'Κυρα-Μαρία',at:[540,452],go:mariaTalk}]:[]),
  ...(cfNikos()?[{id:'nikos',k:'talk',ex:sl?'Κοιμάται καθιστός στον καναπέ, με το κεφάλι στον τοίχο, την κουβέρτα ως το πιγούνι.':'Ο Νίκος, στον καναπέ δίπλα στη σόμπα, τυλιγμένος σε μια κουβέρτα ως τα αυτιά. Λέει πως δεν κρυώνει.',
   r:[126,270,72,96],n:'Νίκος',at:[196,444],go:()=>k1?cafeNikos():nikosK2()}]:[]),
  ...(cfLef()?[{id:'lef',k:'talk',ex:'Ο Λευτέρης, στην καρέκλα δίπλα στη σόμπα. Μια κουβέρτα στους ώμους, ένα πανί στο κεφάλι. Τα μάτια του είναι καθαρά τώρα.',r:[250,282,82,128],n:'Λευτέρης',at:[350,462],go:lefK2,use:{bag:giveBag}}]:[]),
  {id:'stove',k:'look',ex:'Η σόμπα. Μαντέμι και ξύλα από βάρκες που δεν ξαναβγήκαν. Από τις χαραμάδες της, το μόνο σίγουρο φως απόψε.',r:[198,300,66,100],n:'Η σόμπα',at:[238,432],go:cafeStove},
  {id:'phone',k:'look',ex:f.stCall?'Το μαύρο τηλέφωνο. Δεν θέλω να το ξανακούσω να χτυπάει.':'Μαύρο τηλέφωνο με καντράν. Από πάνω, με μολύβι στον τοίχο: «ΦΑΡΟΣ 2-14».',r:[656,276,46,40],n:'Το τηλέφωνο',at:[666,440],go:cafePhone},
  {id:'danaiPh',k:'look',ex:'Μια φωτογραφία στον τοίχο, πιασμένη με πινέζα: ένα κορίτσι με κοτσιδάκια κι ένα αστεράκι στα μαλλιά. Από κάτω, στον πάγκο, ένα βάζο με κέρματα.',r:[706,258,70,54],n:'Η φωτογραφία',at:[700,440],go:cafeDanai},   // Ζ9δ2
  {id:'clock',k:'look',ex:'Το ρολόι του τοίχου. Χτυπάει πιο αργά απ\' όσο νομίζεις, όταν το ακούς.',r:[692,66,48,108],n:'Το ρολόι',at:null,go:cafeClock},
  {id:'out',k:'exit',sc:1,ex:'Η πόρτα προς το λιμάνι. Από τη χαραμάδα μπαίνει υγρασία και ο ήχος της θάλασσας.',r:[0,196,62,282],n:'Προς το λιμάνι',at:[36,462],go:()=>goto('harbor',140,418)}
 ]}},
tower:{name:'Ο κάβος',w:[30,770,432,488],s:[.8,1.05],
 /* the cape path: rises a little to the lighthouse door, falls towards the railing; the boulder blocks its feet zone */
 walk:[[24,440],[150,434],[400,430],[520,430],[680,432],[776,438],[776,488],[24,488]],
 holes:[foot('rock',288,463,64,6)],
 bg:()=>`${skyAt(330,CP.moon[0],CP.moon[1])}<rect y="298" width="800" height="72" fill="${seaF()}"/>
 <!--far-->${CP.far()}<!--mid-->${CP.mid()}<!--sea-->
 ${CP.plateau()}
 ${CP.shed()}
 ${CP.tower()}
 ${sign(36,432,'Λιμάνι',1)}`,
 /* live layers (js/render.js), the same system as the harbour. lamp: the tower stands on the walked ground (front layer),
    so lamp.par is null (no parallax shift); q: where along the painted cone its light spills down onto the cape (a third
    of the way out: near the tower), gy: the ground it falls on. touch: rock, railing, store and door (§5.2) */
 fogCut:()=>SC.tower.lamp.tower+CP.shedD,   // Γ5: the tower and the store stand in front of the fog bands
 sea:[300,366],moon:CP.moon,
 lamp:{x:460,y:76,r:900,w:80,k:1,par:null,q:.32,gy:470,tower:'M424 56Q460 20 496 56V88H512V112H494L514 422H406L426 112H408V88H424Z'},
 fog:[[318,.16,7],[350,.12,-11]],
 par:{far:{k:6,box:[-12,276,824,28]},mid:{k:3,box:[-14,222,856,82]}},
 refl:[{x:34.8,y0:301,y1:322,w:1.6,a:.4,layer:'far'},{x:58.8,y0:301,y1:318,w:1.4,a:.32,layer:'far'},{x:118.8,y0:301,y1:324,w:1.6,a:.38,layer:'far'}],
 warm:[{x:46,y:291,r:16,a:.05,layer:'far'},{x:119,y:290,r:12,a:.05,layer:'far'}],
 get ship(){return S&&S.f&&S.f.k3out&&!S.f.lit?{x0:600,x1:540,y:318,t0:190,t1:220,k:2}:null},   // Ζ6 (Κ3.Τ): the «Άγιος Νικόλαος» on the horizon — white high, green low
 /* Ζ7 (SCENARIO Κ4.Σ1): from the cape, far down at the foot of the dark headland, where the beach ends — the storm lamp in Nikos's hand,
    up and down (js/render.js signalLive); until Aris has found him (and again, after «harsh», while he stays there with it) */
 get signal(){const f=S&&S.f;return f&&typeof CYC!=='undefined'&&CYC.is('4.Σ')&&!f.lit&&(!f.nFound||f.prom==='harsh')?{x:752,y:303,amp:5,k:2.4,sea:312,layer:'mid'}:null},
 eye:[628,383.5,.42],get red(){return redWin()?[{x:495.5,y:379,r:40,a:.45,k:.9}]:null},   // Ζ4 (Κ1.Τ): ΑΡΓΟΣ's screen in the office window
 touch:()=>[
  {id:'rock',occ:'rock',m:CP.rockM,box:[228,410,116,62],base:464},
  {id:'rail',occ:'rail',m:CP.railM,box:[540,446,262,58],base:520},
  {id:'shed',m:`<path d="${CP.shedD}" fill="${PAL.ink0}"/>`,box:[594,312,132,112],base:420},
  {id:'door',m:`<path d="${CP.doorD}" fill="${PAL.ink0}"/>`,box:[430,326,60,100],base:424,flat:1}
 ],
 npc:()=>k5Hand()?[{id:'maria',x:118,y:438,box:[-30,-108,60,112],rig:'maria'}]:[],   // Ζ7 (SCENARIO Κ.3): Kyra-Maria at the path's bend, the cup in her hand
 occ:()=>[
  /* a boulder beside the path: Aris walks behind it when his feet are above y=464 */
  {id:'rock',base:464,box:[228,410,116,62],m:CP.rockM},
  /* cliff-edge railing at the very front: always in front of Aris */
  {id:'rail',base:520,box:[540,446,262,58],m:CP.railM}
 ],
 hs:()=>[
  {id:'door',k:S.f.unlocked?'exit':'use',sc:!!S.f.unlocked,ex:S.f.unlocked?'Η πόρτα είναι μισάνοιχτη. Μέσα, το σκοτάδι μυρίζει πετρέλαιο και παλιό χαρτί.':'Σιδερένια πόρτα, ηλεκτρονική κλειδαριά. Τέσσερα πλήκτρα είναι πιο γυαλισμένα από τα άλλα.',r:[432,334,76,90],n:S.f.unlocked?'Είσοδος':'Πόρτα με κωδικό',at:[462,440],go:door},
  {id:'lamp',k:'look',ex:beamOn()?'Η λυχνία γυρίζει. Το φως της με προσπερνά κάθε οχτώ δευτερόλεπτα, σαν να με μετράει.':'Το γυαλί της λυχνίας είναι σκοτεινό. Σαν μάτι που έκλεισε — ή που κάνει πως κοιμάται.',r:[420,40,82,72],n:'Η λυχνία',at:null,go:()=>say([[A,beamOn()?'Η λυχνία γυρίζει. Το φως φτάνει ως τα ανοιχτά.':'Η λυχνία είναι σκοτεινή. Από εδώ κάτω δεν φαίνεται γιατί.']])},
  {id:'shed',k:S.f.storeOpen?'exit':'use',sc:!!S.f.storeOpen,ex:S.f.storeOpen?'Η πόρτα της αποθήκης, μισάνοιχτη. Από μέσα, κόκκινα λαμπάκια αναβοσβήνουν. Ο ρυθμός τους δεν αλλάζει ποτέ.':S.f.shed?'Ένα καινούργιο λουκέτο με τέσσερις ροδέλες. Δεν είναι του Στάθη· ο Στάθης δεν θα αγόραζε κάτι τόσο ακριβό.':'Χαμηλή αποθήκη με λουκέτο. Από τις χαραμάδες βγαίνει ζεστός αέρας — ζεστός, μέσα στη νύχτα.',r:[598,322,124,100],n:S.f.storeOpen?'Αποθήκη (είσοδος)':'Αποθήκη',at:[660,448],go:shed},
  /* Ζ7 (SCENARIO Κ4.Σ1–Σ2): in the last search, the rail (the view down to the beach: the yellow light) and the cliff's edge (the bait) */
  ...(typeof CYC!=='undefined'&&CYC.is('4.Σ')&&!S.f.lit?[{id:'edge',k:'look',ex:S.f.nSeen?'Στην άκρη της παραλίας, το μικρό κίτρινο φως. Πάνω, κάτω.':'Το κάγκελο. Κάτω, η θάλασσα σπάει άσπρη. Πιο πέρα, η παραλία.',r:[600,452,196,44],n:'Το κάγκελο',at:null,go:capeEdge},
   {id:'cliff',k:'look',ex:S.f.cliff?'Η άκρη του γκρεμού. Κανείς.':'Η άκρη του γκρεμού, πέρα από το κάγκελο. Εκεί είπε η φωνή.',r:[726,394,74,48],n:'Ο γκρεμός',at:[742,448],go:capeCliff}]:[]),
  ...(k5Hand()?[{id:'maria',k:'talk',ex:'Η κυρα-Μαρία, στη στροφή του μονοπατιού, με ένα φλιτζάνι καφέ.',r:[90,332,56,108],n:'Κυρα-Μαρία',at:null,go:()=>{}}]:[]),   // Ζ7: only for her subtitle (Κ.3)
  {id:'toHarbor',k:'exit',sc:1,ex:'Κάτω, τα φώτα του λιμανιού. Τόσο λίγα, που μπορώ να τα μετρήσω ένα ένα.',r:[0,420,80,70],n:'Προς το λιμάνι',at:[36,462],go:()=>goto('harbor',680,454)}
 ]},
inside:{name:'Μέσα στον φάρο',w:[40,640,412,488],s:[.92,1.1],
 /* the floor in front of the desk/panel, up to the foot of the stairs; the oil drum blocks its base (the chair stands at the camera, base 520, outside the floor) */
 walk:[[40,412],[640,412],[646,488],[36,488]],
 holes:[foot('barrel',508,446,34,6)],
 bg:()=>`${IN.floor()}${IN.wall()}${IN.ceiling()}${IN.window()}${IN.door()}${IN.notice()}${IN.lamp()}${IN.desk()}${IN.argos()}${IN.panel()}${IN.stair()}${k4Dark()||(S.f.lanDry2&&S.f.stairLit&&!S.f.k4up&&typeof CYC!=='undefined'&&CYC.is('4.Σ'))?IN.stairShade(k4Dark()):''}${k4StairN()?IN.stormLamp(!!S.f.stairLit):''}${beamOn()?IN.litWash():''}
 ${sign(40,430,'Έξοδος',1)}`,
 /* live layers (js/render.js). eye: the console's LED (4th slot: it breathes, 3.2 s, it does not blink); red: the screen's
    breathing glow on the wall (small range, never on a face; both gone when ΑΡΓΟΣ is killed). shaft: the moonlight through the
    window — body poly, floor pool, cuts (the drum's shadow), the axis/width the dust motes drift in; litK: how much of it is
    left when the lamp burns; sweep: while lit, the turning beam passes the window every 8 s (skewed copy in lamp-hi, touching
    sc.touch by distance to where it falls). Nothing here has parallax. */
 eye:[292,252,.8,1],red:[{x:292,y:222,r:58,a:.2}],dark:()=>beamOn()?0:k4Dark()?.16:.06,   // Ζ9γ2: the stair's light out (Σ3)
 shaft:{ap:IN.winA,top:150,poly:[[566,164],[590,148],[614,152],[614,236],[518,418],[466,470],[392,470]],pool:[[470,418],[518,418],[466,470],[392,470]],
  cuts:[[[490,444],[528,444],[496,476],[448,476]],[[484,406],[503,401],[503,449],[484,446]]],lines:IN.seams(),axis:[[590,196],[460,444]],w:[40,84],a:1,litK:.45,motes:54,seed:73,
  sweep:{k:.45,x:590,px:455,py:444,reach:130,a:.8}},
 touch:()=>[
  {id:'barrel',occ:'barrel',m:IN.barrelM,box:[478,396,58,58],base:446},
  {id:'desk',m:`<path d="M48 336L58 326H266L274 336V410H48Z" fill="${PAL.ink0}"/>`,box:[44,314,234,100],base:410,flat:1,w:.7},
  {id:'stairs',m:IN.stairSil(),box:[640,290,160,150],base:432,flat:1,w:.6}
 ],
 npc:()=>k4Stair()?[{id:'nikos',x:150,y:446,box:[-24,-69,48,72],rig:'nikos'}]:k4StairN()?[{id:'nikos',x:596,y:452,box:[-24,-69,48,72],rig:'nikos'}]:[],   // Ζ9γ2 (Σ3): by the dark stair   // Ζ7 (Κ4.Σ4 «Αν χαθεί»): Nikos followed in silence, by the door
 occ:()=>[
  /* the oil drum for the lamp, standing in the moonlight: Aris walks behind it when his feet are above y=446 */
  {id:'barrel',base:446,box:[478,396,58,58],m:IN.barrelM},
  /* Ζ9γ1: the tin under the drum's tap, until Aris takes it (S.f.oilCan) */
  ...(S.f.oilCan?[]:[{id:'tin',base:452,box:[522,434,18,22],m:IN.tinM}]),
  /* the keeper's chair at the very front: always in front of Aris */
  {id:'chair',base:520,box:[148,428,78,76],m:IN.chairM}
 ],
 hs:()=>[
  /* Ζ9γ1 (SCENARIO «Συνδυασμοί», Σ1): Stathis's paraffin drum — the second source of oil for the lantern (a tin; or the lantern filled at the tap) */
  {id:'barrel',k:S.f.oilCan&&!k4Dark()?'look':'take',ex:S.f.oilCan?'Το βαρέλι με το πετρέλαιο. Από τα χρόνια που η λυχνία έκαιγε φλόγα.':'Ένα παλιό βαρέλι, γραμμένο με πινέλο: «ΠΕΤΡΕΛΑΙΟ». Κάτω από τη βρυσούλα του, ένα μπιτονάκι.',r:[476,392,76,58],n:'Βαρέλι πετρελαίου',at:[458,458],go:barrel,use:{lantern:barrelLan,oil:barrelOil}},
  {id:'log',k:'look',ex:'Το ημερολόγιο του φύλακα, ανοιχτό. Τα γράμματα γέρνουν όλο και πιο πολύ προς το τέλος της σελίδας.',r:[90,304,124,40],n:'Ημερολόγιο φάρου',at:[116,434],go:logbook,use:{pen:()=>penUse('log')}},
  {id:'bottle',k:'look',ex:S.f.bottle?'Το άδειο μπουκάλι, εκεί που το βρήκα. Δεν είναι δικό μου να το πετάξω.':'Κάτι γυαλίζει κάτω από το γραφείο. Κάποιος το έσπρωξε εκεί για να μη φαίνεται.',r:[206,362,50,44],n:'Κάτω από το γραφείο',at:[264,440],go:bottle},
  {id:'argos',k:'talk',ex:S.f.argos==='kill'?'Η οθόνη είναι μαύρη. Βλέπω μόνο το είδωλό μου. Δεν είμαι σίγουρος ότι είναι μόνο αυτό.':'Μια οθόνη με ένα όνομα: ΑΡΓΟΣ. Το λαμπάκι από κάτω δεν αναβοσβήνει. Κοιτάζει.',r:[246,188,92,76],n:'ΑΡΓΟΣ',at:[292,434],go:argosConsole},
  {id:'box',k:'use',ex:lit()?'Ο πίνακας βουίζει χαμηλά, σαν κάτι που κοιμάται ελαφριά.':'Ο ηλεκτρικός πίνακας. Μυρίζει καμένο πλαστικό, κι ο αέρας γύρω του είναι πιο κρύος.',r:[352,182,116,124],n:'Ηλεκτρικός πίνακας',at:[410,432],go:fusebox,use:{fuse:putFuse,pen:()=>penUse('box')}},
  /* Ε2: once the board gives power (S.f.power — or an old save already lit) the stair is the way up to the lamp room */
  {id:'stairs',use:{lantern:stairLan,oil:stairOil},k:powered()?'exit':'look',sc:powered()?1:0,ex:powered()?(lit()?'Από πάνω ακούγεται ο μηχανισμός να χτυπάει σαν ρολόι. Εκατόν δεκαέξι σκαλιά ως το φως.':'Η σκάλα ανεβαίνει στο σκοτάδι. Από πάνω, ένα κόκκινο λαμπάκι — εκεί όπου έπρεπε να είναι το φως.'):'Σιδερένια σκάλα που χάνεται στο σκοτάδι. Κάθε σκαλί τρίζει μια στιγμή πριν το πατήσει κανείς.',r:[650,110,140,300],n:powered()?'Σκάλα (προς τη λυχνία)':'Σκάλα προς τη λυχνία',at:[630,440],go:stairsUp},
  {id:'win',k:'look',ex:beamOn()?'Έξω η δέσμη σαρώνει τα νερά. Μέσα, το τζάμι κρατάει το είδωλό μου λίγο περισσότερο απ\' όσο πρέπει.':'Το τζάμι είναι μαύρο σαν νερό. Αν κοιτάξω πολύ, κάτι θα κοιτάξει πίσω.',r:[548,124,86,120],n:'Παράθυρο',at:null,go:()=>typeof CYC!=='undefined'&&CYC.is('1.Λ','1.Α')&&!S.f.k1wave?CYC.waveNow():say(beamOn()?[[A,'Η δέσμη σαρώνει τη θάλασσα.']]:[['','Στο τζάμι, το είδωλό σου. Γυρίζεις το κεφάλι.'],['','Το είδωλο γυρίζει μισό δευτερόλεπτο αργότερα.'],[A,'Κούραση. Μόνο κούραση.']])},
  ...(k4Stair()?[{id:'nikos',k:'talk',ex:'Ο Νίκος, δίπλα στην πόρτα, με τη λάμπα θυέλλης. Σε ακολούθησε χωρίς να πει τίποτα.',r:[126,370,48,80],n:'Νίκος',at:[200,456],go:nikosStair}]:[]),   // Ζ7
  ...(k4StairN()?[{id:'nikos',k:'talk',ex:S.f.stairLit?'Ο Νίκος, στο πρώτο σκαλί, με τη λάμπα θυέλλης αναμμένη. Περιμένει.':'Ο Νίκος, δίπλα στη σκάλα. Η λάμπα θυέλλης στο χέρι του, σβηστή.',r:[572,378,48,80],n:'Νίκος',at:[548,458],go:nikosDark,use:{lantern:nikosMatches,oil:nikosOil}}]:[]),   // Ζ9γ2 (Σ3)
  /* Ζ9γ2 (Σ2): the drawer under the panel — the pliers; and, once the line «Β-1» is known (S.f.hatchUps), a roll of insulating tape */
  {id:'drawer',k:drawerFull()?'take':'look',ex:drawerEx(),r:[370,308,80,34],n:'Συρτάρι',at:[410,432],go:drawer},
  {id:'out',k:'exit',sc:1,ex:'Η έξοδος. Ο αέρας απ\' έξω σπρώχνει την πόρτα, σαν να θέλει να μπει.',r:[0,420,80,70],n:'Έξοδος',at:[46,462],go:()=>goto('tower',462,446)}
 ]},
store:{name:'Η αποθήκη',w:[24,750,418,490],s:[.8,1.12],
 /* Ε1: the store on the cape. The floor in front of the racks, round the battery cabinet (its base blocks the feet zone), clear of
    the steel hatch at the back right and of the cable drum at the camera */
 walk:[[50,420],[566,418],[574,446],[660,446],[650,490],[24,490]],
 holes:[foot('ups',182,452,52,6)],
 bg:()=>`${ST.roof()}${ST.back()}${ST.sides()}${ST.floor()}${ST.board()}${ST.cables()}${ST.hatch()}${ST.racks()}${ST.dash()}${beamOn()?ST.litWash():''}
 ${sign(42,432,'Έξοδος',1)}`,
 /* live layers (js/render.js). leds: the racks' red LEDs, in pairs like eyes, each on its own fixed rhythm (never changes; still
    under reduced motion; dark when ΑΡΓΟΣ is shut down); red: their breath on the floor, on Markos's board above them and on the
    battery cabinet; eye: the magnetic lock's LED over the hatch (it breathes). shaft: the cape's moonlight through the open door
    (apBox: the doorway's box for the rain seen beyond it; glass:false — no beads, there is no pane; src: where the GL stage puts
    this moon), with dust in it; lit, the beam sweeps past the doorway every 8 s and touches the battery cabinet, the racks, the hatch. */
 leds:ST.leds(),get eye(){return S&&S.f&&S.f.hatchOpen?null:[651,328,.45,1]},dark:()=>beamOn()?0:.04,   // Ε4: the maglock's LED dies when the hatch opens
 red:[{x:400,y:330,r:175,a:.2,k:.8},{x:400,y:252,r:240,a:.15,k:.42},{x:178,y:356,r:40,a:.14}],
 shaft:{ap:ST.doorA,apBox:[2,286,64,160],glass:false,src:[34,360],top:290,
  poly:[[65,292],[65,414],[232,434],[214,488],[0,478],[0,300]],pool:[[65,414],[232,434],[214,488],[0,478],[0,448]],
  cuts:[],lines:ST.seams(),axis:[[34,330],[160,456]],w:[26,74],a:.6,litK:.5,motes:40,seed:57,
  sweep:{k:.5,x:30,px:150,py:456,reach:240,a:.7}},
 touch:()=>[
  {id:'ups',occ:'ups',m:ST.upsM,box:[136,330,96,128],base:452},
  {id:'racks',m:`<path d="M232 267H568V412H232Z" fill="${PAL.ink0}"/>`,box:[228,272,344,144],base:412,flat:1,w:.55},
  {id:'hatch',m:`<path d="M588 405H691L731 427H614Z" fill="${PAL.ink0}"/>`,box:[584,400,152,32],base:428,flat:1,w:.8}
 ],
 occ:()=>[
  /* the battery cabinet standing on the floor: Aris walks behind it when his feet are above y=452 */
  {id:'ups',base:452,box:[136,330,96,128],m:ST.upsM},
  /* a wooden cable drum at the very front: always in front of Aris */
  {id:'drum',base:520,box:[650,386,164,124],m:ST.drumM}
 ],
 hs:()=>[
  {id:'wall',k:'look',ex:S.f.walls?'Τα χαρτάκια του Μάρκου. Το κόκκινο φως από κάτω τα κάνει να μοιάζουν με σελίδες που καίγονται αργά.':'Πάνω από τα ράφια, ένας τοίχος χαρτάκια. Το ίδιο βιαστικό γράψιμο σε όλα.',r:[140,156,520,108],n:'Ο τοίχος του Μάρκου',at:[330,426],go:storeWall},
  {id:'racks',k:'look',ex:S.f.argos==='kill'?'Σκοτεινά ράφια. Για πρώτη φορά, κανένα μάτι δεν με κοιτάζει από μέσα τους.':S.f.cough?(S.f.vitals||S.f.vaultIn?'Τα λαμπάκια αναβοσβήνουν σε ζευγάρια. Από κάτω τους, πριν λίγο, ένας άνθρωπος έβηξε.':'Τα λαμπάκια αναβοσβήνουν σε ζευγάρια. Πίσω τους, πριν λίγο, κάτι σαν βήχας. Ή ένας ανεμιστήρας που κόμπιασε.'):'Τα λαμπάκια αναβοσβήνουν σε ζευγάρια. Αν τα κοιτάξεις αρκετά, κάποια ανοιγοκλείνουν μαζί σου.',r:[232,268,336,144],n:'Οι διακομιστές',at:[400,428],go:storeRacks},
  {id:'hatch',k:S.f.hatchOpen?'exit':'use',sc:S.f.hatchOpen?1:0,ex:S.f.hatchOpen?'Η καταπακτή στέκεται όρθια στους μεντεσέδες της. Από κάτω ανεβαίνει κρύος αέρας — φιλτραρισμένος, χωρίς αλάτι.':vaultReady()?'Ατσάλινη καταπακτή. Από κάτω, η ανάσα δεν μοιάζει πια με ανεμιστήρα.':'Ατσάλινη καταπακτή στο πάτωμα. Χωρίς χερούλι, χωρίς κλειδαρότρυπα. Μόνο ένα κόκκινο λαμπάκι που δεν κλείνει ποτέ.',r:[580,314,156,118],n:S.f.hatchOpen?'Καταπακτή (κάτω)':'Καταπακτή',at:[600,458],go:storeHatch,use:{lantern:storeHatchLamp}},   // Ε4: open, it is the way down to the vault
  {id:'ups',k:S.f.hatchUps&&!S.f.hatchOpen?'use':'look',ex:S.f.hatchUps&&!S.f.hatchOpen?'Μέσα στο ντουλάπι, μια κόκκινη γραμμή με ετικέτα «Β-1». Τρέφει την κλειδαριά της καταπακτής, όχι τον φάρο.':'Ένα ντουλάπι με μπαταρίες. Ένας κόκκινος αριθμός μετράει ώρες, λεπτά, δευτερόλεπτα — προς τα πού;',r:[136,334,96,120],n:'Μπαταρίες',at:[186,472],go:storeUps,use:{pliersW:storeUps,pliers:storeUps,tape:storeUps}},   // Ζ9γ2 (Σ2): the line «Β-1» only with the wrapped pliers
  /* Ε5: the green board of 08:00 (js/puzzle.js) */
  {id:'dash',k:'look',ex:S.f.green?'Η πράσινη σελίδα. Στο κινητό μου, οι λεπτομέρειές της.':'Μια οθόνη πάνω από τις μπαταρίες. Όλα πάνω της είναι πράσινα — το μόνο πράσινο φως σε όλη την αποθήκη.',r:[144,270,86,58],n:'Η πράσινη οθόνη',at:[250,446],go:dashOpen},
  {id:'toCape',k:'exit',sc:1,ex:'Η πόρτα προς τον κάβο. Έξω, ο αέρας είναι κρύος και καθαρός. Εδώ μέσα, ο αέρας είναι ζεστός και κάποιος τον έχει ήδη αναπνεύσει.',r:[0,282,74,190],n:'Έξοδος',at:[40,468],go:()=>goto('tower',660,448)}
 ]},
vault:{name:'Η αίθουσα Β′',w:[20,780,414,492],s:[1,1.2],
 /* Ε4: the armoured room under the store. The grating in front of the back wall; the ladder's foot and the delivery crate block
    their bases (Aris passes behind both); the cell's glass front stands behind the floor (Markos is always behind it) */
 walk:[[92,414],[708,414],[790,492],[12,492]],
 holes:[foot('ladder',161,438,34,5),foot('crate',664,446,42,6)],
 bg:()=>`${VT.ceil()}${VT.back()}${VT.sides()}${VT.floor()}${VT.core()}${VT.cell()}${VT.panel()}`,
 /* live layers (js/render.js). strip: the one cold light in the ceiling (rim on Aris and Markos from above, the GL stage's key);
    leds: the core's red eyes in pairs (dark once ΑΡΓΟΣ is shut down — the cell's lock is fail-secure all the same); red: their
    breath on the grating; eye: the camera over the cell door (it breathes). No moon, no sea, no beam: nothing from outside. */
 strip:{x:400,y:58,a:.42},
 leds:VT.leds(),eye:[590,244.5,.5,1],dark:()=>.03,
 red:[{x:297,y:300,r:130,a:.16,k:1.3},{x:590,y:246,r:24,a:.12}],
 npc:()=>S.f.dawn?(eleVault()?[{id:'ele',x:ELE_V[0],y:ELE_V[1],box:[-32,-122,60,126],m:eleStand()}]:[]):[mkUp()?{id:'markos',x:498,y:392,box:[-36,-128,72,132],rig:'markos'}:{id:'markos',x:466,y:384,box:[-48,-100,100,104],rig:'markosSit'}],   // he sits on the cot, then stands at the glass (Ζ6: once Aris has come up to it — Κ3.Σ6); Ζ7: at dawn the cell is empty (Κ4.Τ) — Ζ10: Ελένη by the vitals board (eleVault)
 occ:()=>[
  /* the cell's steel frame and glass: always behind Aris (base 400 < the floor's 414), always in front of Markos */
  {id:'glass',base:400,box:[400,128,260,278],m:VT.glass()+VT.frame()},
  /* the ladder down from the hatch: Aris passes behind it when his feet are above y=438 */
  {id:'ladder',base:438,box:[120,50,82,394],m:VT.ladder()},
  /* the morning's delivery crate: Aris passes behind it when his feet are above y=446 */
  {id:'crate',base:446,box:[620,382,84,70],m:VT.crateM},
  /* a cable trench at the very front: always in front of Aris */
  {id:'trench',base:520,box:[248,466,340,48],m:VT.trenchM}
 ],
 hs:()=>[
  {id:'core',k:'look',ex:S.f.argos==='kill'?'Δύο μαύρα ερμάρια, σκοτεινά. Κι όμως ζεσταίνουν ακόμα τον αέρα, σαν σώμα που μόλις έφυγε.':'Δύο μαύρα ερμάρια. Τα κόκκινα μάτια τους ανοιγοκλείνουν ζευγάρια ζευγάρια — με τον ίδιο ρυθμό, για πάντα.',r:[230,146,134,258],n:'Ο πυρήνας',at:[300,430],go:vaultCore},
  {id:'speaker',k:'look',ex:'Ένα ηχείο στο ταβάνι του κελιού. Από εκεί του λένε καληνύχτα.',r:[434,262,34,22],n:'Ηχείο',at:[452,428],go:vaultSpeaker},
  {id:'cam',k:'look',ex:'Μια κάμερα πάνω από την πόρτα του κελιού. Δεν κοιτάζει εμένα. Κοιτάζει εκείνον.',r:[566,236,40,18],n:'Κάμερα',at:[584,432],go:vaultCam},
  {id:'slot',k:'look',ex:'Μια θυρίδα στο τζάμι, φαρδιά όσο ένα χέρι. Από εδώ περνάει το φαγητό του. Τίποτα άλλο.',r:[548,310,68,28],n:'Θυρίδα',at:[584,432],go:vaultSlot},
  ...(S.f.dawn?[{id:'cell',k:'look',ex:'Το κελί, ανοιχτό. Το ράντζο στρωμένο, η κουβέρτα διπλωμένη στα τέσσερα. Στο τζάμι, μια παλάμη.',r:[420,264,112,128],n:'Το κελί',at:[610,432],go:vaultCell}]:[
 {id:'markos',k:'talk',ex:mkUp()?'Αδύνατος, αξύριστος, με μια ζακέτα που κάποτε ήταν ακριβή. Το ρολόι στον καρπό του αναβοσβήνει με την καρδιά του· στη γωνία του, ένα μικρό «Ο₂ 94% ▾».':'Ένας άντρας στην άκρη ενός ράντζου, με την πλάτη ίσια. Σαν να περιμένει να τον φωνάξουν.',r:mkUp()?[464,264,68,128]:[420,296,110,84],n:S.f.mSeen||S.f.mk?'Μάρκος Αλεξίου':'Ο άντρας στο κελί',at:[610,432],go:markosTalk}]),   // Ζ7 (Κ4.Τ): at dawn the empty cell
  {id:'panel',k:'look',ex:'Θερμοκρασία, υγρασία, οξυγόνο. Εδώ μέσα κάποιος αναπνέει για λογαριασμό του.',r:[662,202,42,110],n:'Ο αέρας του κελιού',at:[606,424],go:vaultPanel},
  {id:'crate',k:'look',ex:'Μια κάσα από σούπερ μάρκετ. Παραγγελία στο όνομα «Μ. Αλεξίου», πληρωμένη με την κάρτα του.',r:[640,406,62,42],n:'Κάσα με ψώνια',at:[606,464],go:vaultCrate},
  {id:'meds',k:'look',ex:S.f.meds?'Το κουτί με το όνομα του Στάθη. Λείπουν τα μισά δισκία.':'Ένα κουτί φαρμακείου πάνω στην κάσα, και μια ταινία με δισκία. Τα μισά κουτάκια είναι άδεια.',r:[628,376,64,30],n:'Κουτί φαρμακείου',at:[600,462],go:vaultMeds},
  {id:'ladder',k:'exit',sc:1,ex:'Η σκάλα ανεβαίνει στην αποθήκη. Δεκατρία σκαλιά ως τον ζεστό αέρα των ανεμιστήρων.',r:[116,34,96,404],n:'Σκάλα (πάνω)',at:[212,452],go:vaultUp}
 ]},
lamp:{name:'Η λυχνία',w:[36,770,404,494],s:[.98,1.14],
 /* Ε2: the lamp room. The floor round the lens's pedestal (its flange blocks the middle: Aris never goes behind the lens), cut at the
    bottom left by the stairwell; the crate of spare lamps blocks its base at the right */
 walk:[[36,452],[60,438],[110,422],[200,408],[276,404],[296,432],[504,432],[524,404],[600,408],[690,422],[740,438],[764,452],[770,494],[162,494],[148,474],[36,462]],
 get holes(){return [foot('spare',640,452,42,6),...(k4Pin()?[foot('nikos',520,441,13,4)]:[])]},   // Ζ8β: Nikos at the pin
 bg:()=>`${skyAt(200,196,112)}<rect y="196" width="800" height="150" fill="${seaF()}"/>
 <!--far-->${LR.far()}<!--mid-->${LR.mid()}<!--sea-->
 ${LR.glass()}${LR.dome()}${LR.frame()}${LR.parapet()}${LR.floor()}${LR.ped()}${LR.lens()}${LR.brake()}${beamOn()?LR.litWash():''}
 ${sign(178,404,'Κάτω',1)}`,
 /* live layers (js/render.js). The view through the glass is an outdoor scene (sea, moon with its clouds, parallax far/mid, warm
    windows of the village) cut by the room in the front layer. lamp: the lens itself is the light — its beam turns from the
    burner (x,y) and, pointing out to sea, it is behind the glass drum (tower = the lens's outline); q/gy: its spill on the floor.
    lens: the live burner (an ember once the power is back; lit, its core and the bull's eye that throws the beam travelling round
    the drum, 8 s a turn); ship: the next boat's lights on the horizon, coming in from 03:00 (none once it is too late); glass: the
    panes for js/atmo.js (rain beyond them before the room is drawn, beads on them after it); eye: ΑΡΓΟΣ's brake LED (breathes). */
 sea:[196,336],moon:[196,112],
 lamp:{x:400,y:211,r:760,w:46,k:1,par:null,q:.3,gy:446,tower:LR.lensD},
 par:{far:{k:4,box:[-12,180,824,166]},mid:{k:2,box:[-14,290,828,58]}},
 warm:[{x:700,y:236,r:10,a:.09,layer:'far'},{x:742,y:226,r:9,a:.07,layer:'far'},{x:668,y:242,r:8,a:.06,layer:'far'}],
 lens:{x:400,y:211,r:92,pr:36},
 ship:{x0:22,x1:262,y:199,t0:175,t1:220},
 glass:{ap:LR.glassD(),box:[0,68,800,264]},
 eye:[488,338,.5,1],red:[{x:488,y:340,r:34,a:.14,k:.9}],dark:()=>beamOn()?0:.03,
 npc:()=>k4Pin()?[{id:'nikos',x:522,y:440,box:[-24,-69,48,72],rig:'nikos'}]:[],   // Ζ7 (SCENARIO Κ4.Σ8, §9.1): Nikos at the pin, beside the grey box
 touch:()=>[
  {id:'spare',occ:'spare',m:LR.spareM,box:[600,408,84,52],base:452}
 ],
 occ:()=>[
  /* the crate of spare lamps: Aris walks behind it when his feet are above y=452 */
  {id:'spare',base:452,box:[600,408,84,52],m:LR.spareM},
  /* the brass handrail round the stairwell at the very front: always in front of Aris */
  {id:'rail',base:520,box:[-14,404,146,80],m:LR.railM}
 ],
 hs:()=>[
  {id:'lens',k:'look',ex:beamOn()?'Ο φακός γυρίζει. Κάθε οκτώ δευτερόλεπτα το φως του με περνάει, σαν να με μετράει.':'Ένα μελίσσι από γυάλινα δαχτυλίδια, ψηλότερο από άνθρωπο. Μέσα του, μια λυχνία όχι μεγαλύτερη από μια γροθιά.',r:[304,108,192,190],n:'Ο φακός',at:[456,442],go:lensLook},
  {id:'mech',k:beamOn()?'look':'use',ex:beamOn()?'Ο μηχανισμός χτυπάει σαν ρολόι. Το βαρίδι κατεβαίνει αργά μέσα στον πύργο.':'Ο μηχανισμός του 1931: γρανάζια, μια μανιβέλα, ένα βαρίδι που κρέμεται μέσα στον πύργο. Και ένας φακός που δεν γυρίζει.',r:[258,312,98,96],n:'Ο μηχανισμός',at:[250,442],go:lensMech},
  {id:'brake',k:beamOn()?'look':'use',ex:S.f.argos==='kill'?'Το γκρι κουτί είναι σκοτεινό. Ένα κουτί, τίποτα παραπάνω.':'Ένα γκρι πλαστικό κουτί, βιδωμένο στραβά πάνω στον ορείχαλκο. Το κόκκινο λαμπάκι του ανασαίνει.',r:[446,320,62,58],n:'Γκρι κουτί',at:[532,442],go:lensBrake},
  {id:'plate',k:'look',ex:'Μια ορειχάλκινη πλάκα στο στηθαίο. Το αλάτι έφαγε τις άκρες της· τα γράμματα άντεξαν.',r:[184,320,84,52],n:'Ορειχάλκινη πλάκα',at:[220,432],go:lampPlate},
  {id:'seaView',k:'look',ex:S.f.late?'Στα ανοιχτά δεν υπάρχει πια κανένα φως.':S.t>=180?'Δύο μικρά φώτα στα ανοιχτά, το ένα πάνω από το άλλο. Έρχονται.':'Μαύρη θάλασσα ως τον ορίζοντα. Η βροχή γράφει πλάγιες γραμμές στο τζάμι.',r:[20,104,270,190],n:'Τα ανοιχτά',at:null,go:lampSea},
  {id:'harborView',k:'look',ex:'Το λιμάνι χωράει σε μια παλάμη από εδώ πάνω. Και η «Γαλήνη», σκυμμένη πάνω στα βράχια.',r:[540,104,252,196],n:'Το λιμάνι, από ψηλά',at:null,go:lampHarbor},
  ...(k4Pin()?[{id:'nikos',k:'talk',ex:S.f.lensPin?'Ο Νίκος κρατά τον πείρο με τα δύο χέρια. Οι κόμποι των δαχτύλων του άσπρισαν.':'Ο Νίκος, δίπλα στο γκρι κουτί. Ανασαίνει σαν να ανέβηκε τρέχοντας. Ανέβηκε τρέχοντας.',r:[498,362,50,82],n:'Νίκος',at:[580,452],go:nikosLamp}]:[]),   // Ζ7
  {id:'down',k:'exit',sc:1,ex:'Η σπειροειδής σκάλα κατεβαίνει στο σκοτάδι. Εκατόν δεκαέξι σκαλιά — τα μέτρησα ανεβαίνοντας.',r:[0,430,150,70],n:'Σκάλα (κάτω)',at:[162,466],go:()=>goto('inside',610,452)}
 ]},
beach:{name:'Η παραλία',w:[150,780,398,488],s:[.8,1.05],
 /* the sand below the wet line, hugging the foot of the cliff (cave mouth) on the left; the keel-up rowboat blocks its base */
 walk:[[232,397],[500,392],[780,398],[780,488],[150,488],[150,440],[226,428]],
 get holes(){return [foot('hull',657,439,70,7),...(k4Rock()?[foot('nikos',262,399,28,5)]:[])]},   // Ζ8β: Nikos's rock blocks the feet
 bg:()=>`${skyAt(260,BC.moon[0],BC.moon[1])}<rect y="245" width="800" height="100" fill="${seaF()}"/>${BC.sea()}
 <!--far-->${BC.far()}<!--mid-->${BC.mid()}<!--sea-->
 ${BC.sand()}${BC.prints()}${BC.rocks()}${BC.cliff()}${BC.plank()}${S.f.bagTaken?'':BC.sack()}
 ${sign(756,412,'Λιμάνι')}`,
 /* live layers (js/render.js), the harbour's system. lamp: the far lighthouse rides on the far parallax layer (par), q=1: its
    light falls where the tip of the cone is (a distant lamp, as from the harbour), gy: the sand it falls on. shore: the
    waterline (pts), the swash that runs up the wet sand (run px, period T s; frozen under reduced motion), the wet band
    (wet: y range) that holds the moon's broken reflection and, lit, the beam's glint. touch: hull, plank, sack, cliff (w: weight). */
 fogCut:()=>BC.cliffD,   // Γ5: the cliff (and the cave in it) stands in front of the fog bands
 sea:[245,338],moon:BC.moon,
 lamp:{x:690,y:153,r:640,w:48,k:.8,par:'far',q:1,gy:440,tower:'M682 149L690 140L698 149V160H695L696 206H684L685 160H682Z'},
 ghosts:[[640,352,.8]],fog:[[262,.14,8],[318,.1,-12]],
 /* Ζ7 (SCENARIO Κ4.Σ3): Nikos on a rock near the cave's mouth, the storm lamp over his head — up, down */
 get signal(){return k4Rock()?{x:268,y:302,amp:7,k:3,front:1}:null},
 npc:()=>k4Rock()?[{id:'nikos',x:262,y:394,box:[-24,-69,48,72],rig:'nikos'}]:[],
 par:{far:{k:6,box:[-12,40,824,212]},mid:{k:3,box:[-14,206,360,46]}},
 warm:[{x:804,y:302,r:46,a:.07}],
 shore:{pts:BC.wlPts(),x0:262,run:9,T:7.5,wet:[342,370],seed:17},
 touch:()=>[
  {id:'hull',occ:'hull',m:BC.hull(),box:[586,372,140,76],base:438},
  {id:'plank',m:`<g transform="rotate(8 426 372)"><path d="${BC.plankD}" fill="${PAL.ink0}"/></g>`,box:[378,354,100,32],base:380,flat:1,w:.9},
  ...(S.f.bagTaken?[]:[{id:'bag',m:`<path d="${BC.sackD}" fill="${PAL.ink0}"/>`,box:[536,346,60,46],base:388}]),
  {id:'cliff',m:`<path d="${BC.cliffD} ${BC.caveD}" fill-rule="evenodd" fill="${PAL.ink0}"/>`,box:[-14,-14,246,466],base:432,flat:1,w:.5}
 ],
 occ:()=>[
  /* an old rowboat lying keel-up, half sunk in the sand: Aris passes behind it when his feet are above y=438 */
  {id:'hull',base:438,box:[586,372,140,76],m:BC.hull()},
  /* a wet rock right at the camera: always in front of Aris */
  {id:'brock',base:520,box:[456,462,116,42],m:BC.brock()},
  /* Ζ7 (Κ4.Σ3): the rock Nikos stands on, the waves at its foot (behind him: its base is above his feet) */
  ...(k4Rock()?[{id:'nrock',base:392,box:[226,384,76,34],m:`<path d="M228 416Q232 398 246 392Q262 386 280 391Q296 397 300 416Z" fill="${PAL.ink1}"/><path d="M234 404Q246 393 262 390Q276 389 288 394" stroke="${PAL.moon}" stroke-width="1" fill="none" opacity=".35"/><path d="M226 414Q240 410 252 415Q266 411 280 415Q292 411 302 414" stroke="${PAL.salt}" stroke-width="1.4" fill="none" opacity=".45"/>`}]:[])
 ],
 hs:()=>[
  {id:'cave',k:'exit',sc:!!S.f.cave,ex:S.f.cave?'Το στόμα της σπηλιάς. Ξέρω πια τι κρύβει — κι όμως το σκοτάδι του δεν μίκρυνε καθόλου.':'Μια σπηλιά στη βάση του βράχου. Το σκοτάδι εκεί μέσα είναι πυκνό, σχεδόν υγρό.',r:[54,262,150,164],n:'Σπηλιά',at:[214,432],go:caveGo,use:{lantern:caveEnter,oil:caveOil}},
  {id:'steps',k:'look',ex:'Πατημασιές στη βρεγμένη άμμο. Η θάλασσα δεν τις έχει σβήσει ακόμα. Θα τις σβήσει.',r:[334,426,124,30],n:'Πατημασιές',at:[420,446],go:steps},
  ...(S.f.bagTaken?[]:[{id:'bag',k:'take',ex:'Ένας πορτοκαλί σάκος, πεταμένος στην άμμο. Μοιάζει να τον ξέβρασε το κύμα — ή κάποιος που βιαζόταν.',r:[532,338,66,52],n:'Σάκος',at:[566,420],go:bag}]),
  {id:'plank',k:'look',ex:'Ένα σανίδι, ξεβρασμένο. Τα καρφιά του είναι ακόμα γυαλιστερά· δεν πρόλαβαν να σκουριάσουν.',r:[378,346,100,44],n:'Σανίδι',at:[426,420],go:()=>say([['','Ένα σανίδι με γαλάζια μπογιά. Από την κουπαστή της «Γαλήνης».']])},
  ...(k4Rock()?[{id:'nikos',k:'talk',ex:'Ο Νίκος, πάνω σε έναν βράχο, με τα κύματα στα πόδια του. Η λάμπα θυέλλης ψηλά, πάνω, κάτω.',r:[236,318,56,86],n:'Νίκος',at:[300,430],go:nikosK4}]:[]),   // Ζ7
  {id:'toHarbor2',k:'exit',sc:1,ex:'Πίσω προς το λιμάνι. Το φως του καφενείου τρεμοπαίζει πάνω από τα βράχια.',r:[728,400,72,58],n:'Προς το λιμάνι',at:[770,452],go:()=>goto('harbor',124,456)}
 ]},
cave:{name:'Η σπηλιά',w:[120,770,420,488],s:[.82,1.02],
 /* the cave floor (its top line dips in the middle); Nikos, Lefteris lying on the sand and the stalagmite block their bases */
 walk:[[120,422],[400,416],[690,421],[772,424],[772,488],[120,488]],
 holes:[foot('nikos',300,446,30,7),foot('lefteris',498,461,86,8),foot('pillar',667,441,40,6)],
 bg:()=>`${CV.out()}<!--far-->${CV.far()}<!--sea-->${CV.wall()}${CV.ceiling()}${CV.floor()}
 ${sign(756,420,'Έξοδος')}`,
 /* live layers (js/render.js, Γ3γ). The lantern in Aris's hand is the one light (lantern: the darkness follows it). mouth: the
    opening on the sea (lifted out of the darkness, with the sea's shimmer and the moon's path in it) and the wedge of moonlight
    on the floor (wa: how much of the darkness it lifts); pool: the tide pool (its wobbling reflection of the lantern and of the
    mouth's moonlight at mx, ripples from the drips); drips: [x, tip, landing y, in pool] (frozen at `freeze` s under reduced
    motion); shadows: what throws a shadow away from the lantern (sb: its ground line; npc: an NPC sprite; a: strength). */
 par:{far:{k:4,box:[676,300,140,40]}},
 mouth:{d:CV.mouthD,wedge:CV.wedge,wa:.5,sea:[334,430],mx:742,x0:672,x1:812,lift:[[300,410,58,.32]]},   // lift: where the eyes adapt (Nikos stays a faint silhouette in the dark)
 pool:{...CV.pool,mx:676},
 drips:{pts:CV.drips(),seed:41,freeze:1.25},
 get shadows(){return [{id:'pillar',sb:442},{id:'crock',sb:500},...(k1Cave()?[{id:'nikos',npc:1,sb:446,a:.7}]:[])]},
 npc:()=>k1Cave()?[{id:'nikos',x:300,y:446,box:[-28,-80,56,84],rig:'nikos'},{id:'lefteris',x:438,y:462,box:[-24,-36,172,40],rig:'lefteris'}]:[],   // Γ4β: live rigs (render.js); Ζ5: empty after cycle 1 (they are at the café)
 lantern:true,
 occ:()=>[
  /* a stalagmite between the wreck and the sea mouth: Aris passes behind it when his feet are above y=440 (kept right of the Lefteris talk point at x 612) */
  {id:'pillar',base:440,box:[626,342,80,106],m:CV.pillarM},
  /* a boulder at the camera: always in front of Aris */
  {id:'crock',base:520,box:[104,452,162,52],m:CV.crockM}
 ],
 hs:()=>[
  ...(k1Cave()?[{id:'nikos',k:'talk',ex:'Ένα αγόρι, δεκατεσσάρων χρονών ίσως. Τρέμει, αλλά δεν κλαίει. Σαν να ξέχασε πώς.',r:[268,384,64,66],n:'Νίκος',at:[358,462],go:nikosTalk},
  {id:'lef',k:'talk',ex:'Ο Λευτέρης, ξαπλωμένος στο υγρό πάτωμα της σπηλιάς. Ανασαίνει ρηχά — αλλά ανασαίνει.',r:[420,420,170,50],n:'Λευτέρης',at:[612,474],go:lefTalk,use:{bag:giveBag}}]
   :[{id:'traces',k:'look',ex:'Το υγρό πάτωμα, πατημένο. Ένα κίτρινο σωσίβιο, ξεχασμένο.',r:[420,420,170,50],n:'Ίχνη',at:[612,474],go:()=>say([['','Εδώ ήταν ο Λευτέρης. Στο υγρό πάτωμα, το αποτύπωμα ενός σώματος, και το κίτρινο σωσίβιο που έκανε για μαξιλάρι.'],[A,'Τον κατέβασαν στο καφενείο. Καλά.']])}]),
  {id:'out2',k:'exit',sc:1,ex:'Το στόμα της σπηλιάς προς τη θάλασσα. Το φεγγαρόφωτο σταματά ακριβώς στο κατώφλι, σαν να φοβάται να μπει.',r:[712,250,88,186],n:'Έξοδος',at:[766,458],go:()=>goto('beach',256,438)}
 ]}
};

/* items: ic = pocket icon / held-item cursor (40x40, kept inside a r≈15 circle so it never spills over the cursor ring);
   big = the large drawing in the satchel screen (js/bag.js; 160x160, ids made unique per copy there) */
/* Ζ9γ1 — Pantelis's lantern, burning and dry (the dry one: no halo, a dark sooty glass, a charred wick and a thread of smoke) */
const lanOut=()=>!!(typeof S!=='undefined'&&S&&S.f&&((S.f.lanDry&&!S.f.oiled)||(S.f.lanDry2&&!S.f.lanRe)));   // Ζ9γ2: dry again at the stair (Σ3) until refilled (S.f.lanRe)
const LAN={ic:'<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="12" fill="#ffd37a" opacity=".22"/><path d="M15.5 10.5Q20 3.5 24.5 10.5" stroke="#0b0f10" stroke-width="4" fill="none"/><path d="M15.5 10.5Q20 3.5 24.5 10.5" stroke="#d8bd78" stroke-width="1.8" fill="none"/><path d="M13 10.5h14l-2 3.5H15z" fill="#4a524f" stroke="#0b0f10" stroke-width="1.3" stroke-linejoin="round"/><rect x="14" y="14" width="12" height="13" rx="4" fill="#ffd37a" stroke="#0b0f10" stroke-width="1.6"/><path d="M20 25q-3.2-3 0-7.5q3.2 4.5 0 7.5z" fill="#fff6d8"/><path d="M12.5 27h15l-1.2 5H13.7z" fill="#4a524f" stroke="#0b0f10" stroke-width="1.3" stroke-linejoin="round"/><path d="M14.5 28.6h11" stroke="#d8bd78" stroke-width=".9" opacity=".8"/></svg>',
 big:`<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <radialGradient id="lH" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffd37a" stop-opacity=".5"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient>
   <linearGradient id="lM" x1="0" x2="1"><stop offset="0" stop-color="#252a28"/><stop offset=".42" stop-color="#6f7772"/><stop offset=".6" stop-color="#4c5450"/><stop offset="1" stop-color="#1a1e1d"/></linearGradient>
   <radialGradient id="lG" cx=".5" cy=".62" r=".62"><stop offset="0" stop-color="#fff3c9"/><stop offset=".45" stop-color="#ffcf6a" stop-opacity=".9"/><stop offset="1" stop-color="#9a5a22" stop-opacity=".6"/></radialGradient></defs>
   <circle cx="80" cy="86" r="74" fill="url(#lH)"/>
   <circle cx="80" cy="20" r="5.5" fill="none" stroke="#0b0f10" stroke-width="5"/><circle cx="80" cy="20" r="5.5" fill="none" stroke="#a7ada6" stroke-width="2.2"/>
   <path d="M54 48Q80 4 106 48" stroke="#0b0f10" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M54 48Q80 4 106 48" stroke="#a7ada6" stroke-width="3" fill="none" stroke-linecap="round"/>
   <path d="M60 48L66 34H94L100 48Z" fill="url(#lM)" stroke="#0b0f10" stroke-width="2.2" stroke-linejoin="round"/><path d="M70 41h4M78 41h4M86 41h4" stroke="#0b0f10" stroke-width="2.4"/>
   <path d="M50 48H110L105 57H55Z" fill="url(#lM)" stroke="#0b0f10" stroke-width="2.2" stroke-linejoin="round"/>
   <path d="M60 57Q49 84 60 112H100Q111 84 100 57Z" fill="url(#lG)" stroke="#0b0f10" stroke-width="2.6"/>
   <path d="M66 63Q59 84 66 104" stroke="#fffbe8" stroke-width="3.2" fill="none" opacity=".55" stroke-linecap="round"/>
   <path d="M80 100Q69 90 76 79Q80 73 80 66Q87 77 86 86Q91 92 80 100Z" fill="#fff7dc"/><path d="M80 98Q75 92 79 86Q80 83 80 79Q84 86 82.5 90Q84.5 94 80 98Z" fill="#ffb347"/>
   <rect x="73" y="99" width="14" height="7" rx="1" fill="#3a3f3d" stroke="#0b0f10" stroke-width="1.6"/>
   <path d="M57 59Q46 84 57 110M103 59Q114 84 103 110M52 84Q80 91 108 84" stroke="#2a2f2d" stroke-width="2.4" fill="none"/>
   <path d="M54 112H106L113 132Q80 141 47 132Z" fill="url(#lM)" stroke="#0b0f10" stroke-width="2.4" stroke-linejoin="round"/>
   <path d="M47 132Q80 141 113 132V139Q80 148 47 139Z" fill="#1b1f1e" stroke="#0b0f10" stroke-width="2.2"/>
   <path d="M57 117Q80 121 103 117" stroke="#d8bd78" stroke-width="1.6" opacity=".75" fill="none"/>
   <circle cx="117" cy="121" r="5.5" fill="#8a7a50" stroke="#0b0f10" stroke-width="1.8"/><path d="M112 121h-3" stroke="#0b0f10" stroke-width="2.4"/><path d="M114.5 119.5h5" stroke="#3d351f" stroke-width="1.4"/>
   <circle cx="64" cy="127" r="2.2" fill="#6b3a22" opacity=".8"/><circle cx="95" cy="129" r="1.6" fill="#6b3a22" opacity=".7"/><circle cx="72" cy="136" r="1.4" fill="#6b3a22" opacity=".6"/></svg>`};
LAN.icDry=LAN.ic.replace('<circle cx="20" cy="21" r="12" fill="#ffd37a" opacity=".22"/>','')
 .replace('fill="#ffd37a" stroke="#0b0f10" stroke-width="1.6"/>','fill="#2c3230" stroke="#0b0f10" stroke-width="1.6"/>')
 .replace('<path d="M20 25q-3.2-3 0-7.5q3.2 4.5 0 7.5z" fill="#fff6d8"/>','<path d="M20 26v-3" stroke="#0b0f10" stroke-width="1.8"/><path d="M20 22.5q-1.6-2 0-3.6q1.6-1.6 0-3.4" stroke="#8f9c99" stroke-width="1" fill="none" opacity=".7"/>');
LAN.bigDry=LAN.big.replace('<circle cx="80" cy="86" r="74" fill="url(#lH)"/>','')
 .replace('fill="url(#lG)"','fill="url(#lD)"')
 .replace('</defs>','<linearGradient id="lD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#101312"/><stop offset=".55" stop-color="#2c3230"/><stop offset="1" stop-color="#3d3a30"/></linearGradient></defs>')
 .replace('stroke="#fffbe8" stroke-width="3.2" fill="none" opacity=".55"','stroke="#cfe2e8" stroke-width="2.2" fill="none" opacity=".22"')
 .replace(/<path d="M80 100Q69 90[^>]*\/><path d="M80 98Q75 92[^>]*\/>/,'<path d="M80 99V91" stroke="#0b0f10" stroke-width="3.4" stroke-linecap="round"/><path d="M80 89.5q-5-6 0-11t0-11q-4-5 1-9" stroke="#8f9c99" stroke-width="1.8" fill="none" opacity=".55" stroke-linecap="round"/>');
const ITEMS={
 /* Ζ9γ1: the lantern has two states — burning, or dry (S.f.lanDry and not yet S.f.oiled: lanOut()) — drawn from the same lines */
 lantern:{n:'Φανάρι',get d(){return lanOut()?'Φανάρι πετρελαίου. Σβηστό — θέλει πετρέλαιο.':'Φανάρι πετρελαίου. Ακόμα καίει.'},
  get ic(){return lanOut()?LAN.icDry:LAN.ic},get big(){return lanOut()?LAN.bigDry:LAN.big}},
 /* Ζ9γ1: a small tin of lamp paraffin (Maria's, for her lamps; or filled at Stathis's drum in the lighthouse) */
 oil:{n:'Πετρέλαιο',get d(){return S&&S.f&&S.f.oiled?'Ένα μπιτονάκι πετρέλαιο, μισό πια.':'Ένα μπιτονάκι πετρέλαιο, για λάμπες.'},
  ic:'<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="12" fill="#d8bd78" opacity=".12"/><path d="M15 14V10.5H24V14" stroke="#0b0f10" stroke-width="3.4" fill="none"/><path d="M15 14V10.5H24V14" stroke="#a7ada6" stroke-width="1.4" fill="none"/><path d="M26 16L30.5 9.5" stroke="#0b0f10" stroke-width="3.6" stroke-linecap="round"/><path d="M26 16L30.5 9.5" stroke="#a7ada6" stroke-width="1.5" stroke-linecap="round"/><path d="M12.5 14H26L29 17V31.5Q29 33.5 27 33.5H13Q11 33.5 11 31.5V16Q11 14 12.5 14Z" fill="#55644f" stroke="#0b0f10" stroke-width="1.6" stroke-linejoin="round"/><path d="M11.5 19.5H28.5M11.5 29H28.5" stroke="#2a2f2d" stroke-width="1.2"/><rect x="14.5" y="21.5" width="9.5" height="5.6" rx=".6" fill="#d9cfb6" opacity=".75"/><path d="M16 24.3h6.5" stroke="#6a2c10" stroke-width="1"/><path d="M12.6 17V31" stroke="#cfe2e8" stroke-width=".9" opacity=".5"/></svg>',
  big:`<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <linearGradient id="oT" x1="0" x2="1"><stop offset="0" stop-color="#2b3329"/><stop offset=".38" stop-color="#66765f"/><stop offset=".62" stop-color="#4b5946"/><stop offset="1" stop-color="#1c221b"/></linearGradient>
   <radialGradient id="oH"><stop offset="0" stop-color="#d8bd78" stop-opacity=".14"/><stop offset="1" stop-color="#d8bd78" stop-opacity="0"/></radialGradient></defs>
   <circle cx="80" cy="88" r="70" fill="url(#oH)"/><ellipse cx="80" cy="146" rx="50" ry="5" fill="#000" opacity=".45"/>
   <path d="M58 46V30Q58 24 64 24H92Q98 24 98 30V46" stroke="#0b0f10" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M58 46V30Q58 24 64 24H92Q98 24 98 30V46" stroke="#9aa19a" stroke-width="4" fill="none" stroke-linejoin="round"/>
   <path d="M104 56L124 28" stroke="#0b0f10" stroke-width="12" stroke-linecap="round"/><path d="M104 56L124 28" stroke="#8d958e" stroke-width="6" stroke-linecap="round"/><ellipse cx="124" cy="27" rx="5" ry="3" transform="rotate(-54 124 27)" fill="#1a1e1d" stroke="#0b0f10" stroke-width="2"/>
   <path d="M128 31Q136 34 133 42" stroke="#c9b48a" stroke-width="1.6" fill="none" opacity=".7"/>
   <path d="M46 46H106L118 58V134Q118 142 110 142H50Q42 142 42 134V52Q42 46 46 46Z" fill="url(#oT)" stroke="#0b0f10" stroke-width="2.8" stroke-linejoin="round"/>
   <path d="M43 66H117M43 120H117" stroke="#1a2019" stroke-width="3"/><path d="M43 64H117M43 118H117" stroke="#9aa79a" stroke-width="1" opacity=".35"/>
   <path d="M48 52V136" stroke="#cfe2e8" stroke-width="2.4" opacity=".35" stroke-linecap="round"/>
   <g transform="rotate(-3 80 93)"><rect x="56" y="78" width="46" height="30" rx="2" fill="#d9cfb6" stroke="#0b0f10" stroke-width="1.6"/><path d="M61 86H97" stroke="#8a7a50" stroke-width="1"/>
    <text x="79" y="101" font-size="9.5" font-weight="700" letter-spacing="1" font-family="Noto Sans, DejaVu Sans, sans-serif" text-anchor="middle" fill="#6a2c10" textLength="38" lengthAdjust="spacingAndGlyphs">ΠΕΤΡΕΛΑΙΟ</text></g>
   <circle cx="60" cy="128" r="2.2" fill="#6a2c10" opacity=".7"/><circle cx="103" cy="74" r="1.6" fill="#6a2c10" opacity=".6"/><path d="M88 128q6 3 12 0" stroke="#6a2c10" stroke-width="2" fill="none" opacity=".45"/></svg>`},
 /* Ζ9ε1 (Π1): Ελένη's pen — a plain ink-blue ballpoint, a brass clip, the end of its cap chewed flat (her, writing the times); a
    faint warm light on it, the lamp's (§5: human light is warm) */
 pen:{n:'Στυλό',d:'Το στυλό της γιατρού. Το καπάκι, μασημένο.',
  ic:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="#ffd37a" opacity=".1"/><g transform="rotate(-38 20 20)"><path d="M31 18.2L36.6 20L31 21.8Z" fill="#b9b5a8" stroke="#0b0f10" stroke-width="1"/><path d="M36 20h1.6" stroke="#1f2f32" stroke-width="1"/><rect x="9" y="17.6" width="22.4" height="4.8" rx="2" fill="#24384a" stroke="#0b0f10" stroke-width="1.3"/><path d="M11 18.9H30" stroke="#8fb0c4" stroke-width=".8" opacity=".55"/><rect x="3.4" y="17" width="9.6" height="6" rx="1.2" fill="#2f4458" stroke="#0b0f10" stroke-width="1.3"/><path d="M3.6 17.6l.9 1.2.8-1 .9 1.3.8-1.1M3.6 22.4l.9-1.1.9 1 .8-1.2" stroke="#0b0f10" stroke-width=".8" fill="none"/><path d="M6 16.6H14L14.6 15.4" stroke="#d8bd78" stroke-width="1.5" fill="none" stroke-linecap="round"/></g></svg>',
  big:`<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <linearGradient id="nB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d6a82"/><stop offset=".35" stop-color="#2a4054"/><stop offset="1" stop-color="#0f1a24"/></linearGradient>
   <linearGradient id="nC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a7890"/><stop offset=".4" stop-color="#34506a"/><stop offset="1" stop-color="#132130"/></linearGradient>
   <linearGradient id="nM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4eee0"/><stop offset=".5" stop-color="#d8bd78"/><stop offset="1" stop-color="#7c602c"/></linearGradient>
   <radialGradient id="nH"><stop offset="0" stop-color="#ffd37a" stop-opacity=".16"/><stop offset="1" stop-color="#ffd37a" stop-opacity="0"/></radialGradient></defs>
   <circle cx="80" cy="80" r="72" fill="url(#nH)"/><ellipse cx="82" cy="128" rx="56" ry="5" fill="#000" opacity=".4"/>
   <g transform="rotate(-34 80 80)">
    <path d="M128 72L146 80L128 88Z" fill="#b9b5a8" stroke="#0b0f10" stroke-width="2"/><path d="M128 75L140 80L128 85" fill="#e9e1cf" opacity=".5"/><circle cx="146" cy="80" r="1.6" fill="#0b0f10"/>
    <rect x="44" y="70" width="86" height="20" rx="8" fill="url(#nB)" stroke="#0b0f10" stroke-width="2.4"/>
    <path d="M50 75H126" stroke="#a9c4d6" stroke-width="2" opacity=".45" stroke-linecap="round"/>
    <path d="M100 71V89M104 71V89M108 71V89" stroke="#0b0f10" stroke-width="1.1" opacity=".45"/>
    <rect x="16" y="67" width="40" height="26" rx="4" fill="url(#nC)" stroke="#0b0f10" stroke-width="2.4"/>
    <path d="M22 72H52" stroke="#b9d0de" stroke-width="1.8" opacity=".45" stroke-linecap="round"/>
    <path d="M16.5 68L19 72.5L21.4 68.8L23.8 73.6L26 69.4M16.5 92L19 87.6L21.6 91.2L24 86.6L26.4 90.8" stroke="#0b0f10" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
    <path d="M17 71Q20 80 17 89" stroke="#0b0f10" stroke-width="2.4" fill="none" opacity=".7"/>
    <path d="M24 64H60Q64 64 64 60" stroke="#0b0f10" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M24 64H60Q64 64 64 60" stroke="url(#nM)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="25" cy="64" r="2.4" fill="#d8bd78" stroke="#0b0f10" stroke-width="1.2"/>
   </g>
   <path d="M26 132q8-5 15 0t15 0" stroke="#24384a" stroke-width="1.6" fill="none" opacity=".55"/><text x="66" y="137" font-size="8" font-family="DejaVu Sans Mono, monospace" fill="#8fb0c4" opacity=".55">02:10</text></svg>`},
 fuse:{n:'Ασφάλεια',d:'Καινούργια ασφάλεια για τον πίνακα του φάρου.',
  ic:'<svg viewBox="0 0 40 40"><g transform="rotate(-35 20 20)"><rect x="7.5" y="17" width="6" height="6" rx="1" fill="#b9c0c2" stroke="#0b0f10" stroke-width="1.3"/><rect x="26.5" y="17" width="6" height="6" rx="1" fill="#b9c0c2" stroke="#0b0f10" stroke-width="1.3"/><rect x="12" y="13.5" width="16" height="13" rx="2.5" fill="#e6dfcd" stroke="#0b0f10" stroke-width="1.6"/><path d="M14.5 13.5v13M25.5 13.5v13" stroke="#8d9598" stroke-width="2"/><circle cx="20" cy="20" r="2.4" fill="#b8442f" stroke="#0b0f10" stroke-width=".9"/></g></svg>',
  big:`<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <linearGradient id="fC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4eee0"/><stop offset=".55" stop-color="#d9d1bd"/><stop offset="1" stop-color="#a99f88"/></linearGradient>
   <linearGradient id="fM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe5e6"/><stop offset=".5" stop-color="#8d9598"/><stop offset="1" stop-color="#4b5254"/></linearGradient>
   <radialGradient id="fH"><stop offset="0" stop-color="#5fa8a5" stop-opacity=".22"/><stop offset="1" stop-color="#5fa8a5" stop-opacity="0"/></radialGradient></defs>
   <circle cx="80" cy="80" r="70" fill="url(#fH)"/>
   <path d="M118 52Q134 30 146 26" stroke="#0b0f10" stroke-width="4" fill="none"/><path d="M118 52Q134 30 146 26" stroke="#c9b48a" stroke-width="1.8" fill="none"/>
   <g transform="rotate(-24 80 80)">
    <rect x="10" y="71" width="34" height="18" rx="2.5" fill="url(#fM)" stroke="#0b0f10" stroke-width="2.2"/><circle cx="21" cy="80" r="3.4" fill="#0b0f10"/>
    <rect x="116" y="71" width="34" height="18" rx="2.5" fill="url(#fM)" stroke="#0b0f10" stroke-width="2.2"/><circle cx="139" cy="80" r="3.4" fill="#0b0f10"/>
    <rect x="38" y="57" width="12" height="46" rx="2.5" fill="url(#fM)" stroke="#0b0f10" stroke-width="2.2"/><rect x="110" y="57" width="12" height="46" rx="2.5" fill="url(#fM)" stroke="#0b0f10" stroke-width="2.2"/>
    <rect x="48" y="55" width="64" height="50" rx="7" fill="url(#fC)" stroke="#0b0f10" stroke-width="2.6"/>
    <path d="M53 60H107" stroke="#fffdf5" stroke-width="2" opacity=".7" stroke-linecap="round"/>
    <rect x="58" y="65" width="44" height="19" rx="1.5" fill="#f3eddc" stroke="#9c8f73" stroke-width="1.2"/>
    <text x="80" y="79" font-size="12" font-weight="700" font-family="Noto Sans, DejaVu Sans, sans-serif" text-anchor="middle" fill="#2a2219">63 A</text>
    <circle cx="80" cy="94" r="4.6" fill="#b8442f" stroke="#0b0f10" stroke-width="1.6"/><circle cx="78.6" cy="92.6" r="1.3" fill="#f1b0a2"/>
   </g>
   <g transform="rotate(14 136 36)"><rect x="126" y="18" width="26" height="17" rx="2" fill="#d9cfb6" stroke="#0b0f10" stroke-width="1.6"/><circle cx="130.5" cy="26.5" r="2" fill="#0b0f10"/><path d="M135 24h13M135 29h9" stroke="#7a6a4d" stroke-width="1.4"/></g></svg>`},
 photo:{n:'Φωτογραφίες',d:'Φωτογραφίες της οθόνης του ΑΡΓΟΥ: τα πραγματικά αρχεία της νύχτας — πριν σβηστούν.',
  ic:'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="#ff5a48" opacity=".12"/><rect x="12" y="6.5" width="16" height="27" rx="3" fill="#161b1d" stroke="#0b0f10" stroke-width="1.6"/><rect x="12.9" y="7.4" width="14.2" height="25.2" rx="2.3" fill="none" stroke="#8a9796" stroke-width="1"/><rect x="14.6" y="10.5" width="10.8" height="17.5" fill="#2a0c0c"/><path d="M16 14h8M16 17.5h6M16 21h7.5M16 24.5h5" stroke="#ff5a48" stroke-width="1.5"/><circle cx="20" cy="30.6" r=".9" fill="#8a9796"/></svg>',
  big:`<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <radialGradient id="pR"><stop offset="0" stop-color="#ff5a48" stop-opacity=".2"/><stop offset="1" stop-color="#ff5a48" stop-opacity="0"/></radialGradient>
   <linearGradient id="pB" x1="0" x2="1"><stop offset="0" stop-color="#0f1314"/><stop offset=".5" stop-color="#262e30"/><stop offset="1" stop-color="#0c0f10"/></linearGradient></defs>
   <ellipse cx="80" cy="84" rx="62" ry="70" fill="url(#pR)"/>
   <g transform="rotate(-8 80 80)">
    <rect x="44" y="12" width="72" height="136" rx="12" fill="url(#pB)" stroke="#0b0f10" stroke-width="2.6"/>
    <rect x="47" y="15" width="66" height="130" rx="10" fill="none" stroke="#8a9796" stroke-width="1.4" opacity=".7"/>
    <circle cx="80" cy="22" r="2.2" fill="#2c3a3d"/>
    <rect x="51" y="30" width="58" height="100" rx="2" fill="#160505"/>
    <rect x="55" y="38" width="50" height="76" fill="#2a0c0c" transform="skewY(-3)" transform-origin="80 76"/>
    <path d="M59 50h38M59 58h28M59 66h40M59 74h24M59 82h36M59 90h30M59 98h22" stroke="#ff5a48" stroke-width="2.6" opacity=".92"/>
    <path d="M55 46l50 26M55 70l50 26M55 94l40 20" stroke="#ff8a7a" stroke-width=".8" opacity=".14"/>
    <text x="80" y="124" font-size="8" font-family="DejaVu Sans Mono, monospace" text-anchor="middle" fill="#c9b9a8">1 / 3</text>
    <path d="M51 30H84L51 86Z" fill="#fff" opacity=".05"/>
    <path d="M109 34L97 50L103 55L89 74" stroke="#cfd8d6" stroke-width="1.1" opacity=".45" fill="none"/>
    <rect x="114" y="44" width="4" height="16" rx="1.5" fill="#0b0f10"/>
   </g></svg>`},
 bag:{n:'Σάκος',d:'Ο σάκος του καπετάνιου, με τον φάκελο για τη Δανάη.',
  ic:'<svg viewBox="0 0 40 40"><path d="M12.5 15.5h15l2 15q0 3-3 3h-13q-3 0-3-3z" fill="#9a5226" stroke="#0b0f10" stroke-width="1.6" stroke-linejoin="round"/><rect x="12.5" y="8.5" width="15" height="7" rx="2" fill="#6e3818" stroke="#0b0f10" stroke-width="1.4"/><path d="M13 12h14" stroke="#4a230e" stroke-width="1.2"/><path d="M14 19q-1.4 6 0 12" stroke="#d99a66" stroke-width="1.2" opacity=".6" fill="none" stroke-linecap="round"/><path d="M20 15.5v8" stroke="#1f160e" stroke-width="2.6"/><rect x="17.2" y="22.5" width="5.6" height="4.6" rx="1" fill="none" stroke="#d8bd78" stroke-width="1.6"/></svg>',
  big:`<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <linearGradient id="bG" x1="0" x2="1"><stop offset="0" stop-color="#6a3216"/><stop offset=".3" stop-color="#a4582a"/><stop offset=".7" stop-color="#8c4620"/><stop offset="1" stop-color="#4e230f"/></linearGradient>
   <radialGradient id="bH"><stop offset="0" stop-color="#d8bd78" stop-opacity=".16"/><stop offset="1" stop-color="#d8bd78" stop-opacity="0"/></radialGradient></defs>
   <circle cx="80" cy="88" r="70" fill="url(#bH)"/>
   <ellipse cx="80" cy="148" rx="52" ry="5" fill="#000" opacity=".45"/>
   <path d="M40 56Q38 50 46 50H114Q122 50 120 56L127 132Q128 146 112 146H48Q32 146 33 132Z" fill="url(#bG)" stroke="#0b0f10" stroke-width="2.6" stroke-linejoin="round"/>
   <path d="M47 64Q42 98 48 132" stroke="#e0a676" stroke-width="3.2" opacity=".42" fill="none" stroke-linecap="round"/>
   <path d="M38 118Q80 110 124 120" stroke="#efe3c6" stroke-width="1.6" opacity=".3" fill="none"/><path d="M36 128Q82 122 126 130" stroke="#efe3c6" stroke-width="1.2" opacity=".22" fill="none"/>
   <text x="80" y="138" font-size="9.5" letter-spacing="2.5" font-weight="700" font-family="Noto Sans, DejaVu Sans, sans-serif" text-anchor="middle" fill="#e6dcc6" opacity=".55">ΓΑΛΗΝΗ</text>
   <rect x="25" y="34" width="13" height="12" rx="2" fill="#1d1a16" stroke="#0b0f10" stroke-width="1.8"/><rect x="122" y="34" width="13" height="12" rx="2" fill="#1d1a16" stroke="#0b0f10" stroke-width="1.8"/>
   <path d="M40 28H120Q127 28 127 36V46Q127 53 120 53H40Q33 53 33 46V36Q33 28 40 28Z" fill="#6e3818" stroke="#0b0f10" stroke-width="2.4"/>
   <path d="M35 36H125M35 44H125" stroke="#4a230e" stroke-width="2"/><path d="M42 31H118" stroke="#b8774a" stroke-width="1.4" opacity=".6"/>
   <path d="M80 53V100" stroke="#120c08" stroke-width="10"/><path d="M80 53V100" stroke="#3a2c20" stroke-width="6"/>
   <rect x="69" y="95" width="22" height="18" rx="3" fill="none" stroke="#0b0f10" stroke-width="6"/><rect x="69" y="95" width="22" height="18" rx="3" fill="none" stroke="#d8bd78" stroke-width="3"/><path d="M80 97V111" stroke="#d8bd78" stroke-width="2.2"/>
   <circle cx="56" cy="142" r="1.6" fill="#c9b48a" opacity=".8"/><circle cx="98" cy="143" r="1.3" fill="#c9b48a" opacity=".8"/><circle cx="112" cy="139" r="1.1" fill="#c9b48a" opacity=".7"/></svg>`}
};

/* Ζ9γ2 (SCENARIO «Συνδυασμοί», Σ2): the pliers for the line «Β-1» — bare steel handles (from the drawer under the lighthouse's panel,
   or Pantelis's crate under the nets); the tape (Markos's «ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ» off the store's wall, S.f.tapeFrom 'wall'; or
   a roll of insulating tape from the same drawer, 'roll'); and the two together: «Πένσα, τυλιγμένη» (S.f.tapeFrom says whose tape) */
const PLI={
 ic(w){const h=w?'#16191b':'#9aa3a4',o=w?'<path d="M18.2 24.6Q16.8 29.6 14.4 34.4M21.8 24.6Q23.2 29.6 25.6 34.4" stroke="#c9c2ad" stroke-width="4.6" stroke-dasharray=".7 2.1" fill="none" opacity=".55"/>':'';
  return `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="12" fill="${w?'#d8bd78':'#8fb3b8'}" opacity=".12"/><g transform="rotate(-28 20 20)">`
  +`<path d="M17.6 21Q17.2 12 19.4 5.6Q20 4.6 20.6 5.6Q22.8 12 22.4 21Z" fill="#8d9598" stroke="#0b0f10" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 7V20" stroke="#0b0f10" stroke-width=".9"/>`
  +`<path d="M18.2 24.6Q16.8 29.6 14.4 34.4M21.8 24.6Q23.2 29.6 25.6 34.4" stroke="#0b0f10" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M18.2 24.6Q16.8 29.6 14.4 34.4M21.8 24.6Q23.2 29.6 25.6 34.4" stroke="${h}" stroke-width="2.6" stroke-linecap="round" fill="none"/>${o}`
  +`<circle cx="20" cy="22.6" r="2.8" fill="#6c7476" stroke="#0b0f10" stroke-width="1.2"/><circle cx="20" cy="22.6" r=".9" fill="#0b0f10"/></g></svg>`},
 big(w,wall){const grip=w?`<path d="M74 92Q68 118 60 146M86 92Q92 118 100 146" stroke="#0b0f10" stroke-width="15" stroke-linecap="round" fill="none"/>`
   +`<path d="M74 92Q68 118 60 146M86 92Q92 118 100 146" stroke="#1b1e20" stroke-width="12" stroke-linecap="round" fill="none"/>`
   +`<path d="M74 92Q68 118 60 146M86 92Q92 118 100 146" stroke="#4a5052" stroke-width="12" stroke-dasharray="1.6 6.4" fill="none" opacity=".75"/>`
   +`<path d="M71 96Q66 118 58.6 141" stroke="#cfe2e8" stroke-width="1.4" opacity=".25" fill="none"/>`
   +(wall?`<text x="0" y="0" font-size="6.6" font-weight="700" letter-spacing=".6" font-family="Noto Sans, DejaVu Sans, sans-serif" fill="#ece4cf" opacity=".85" transform="translate(64 136) rotate(-75)">ΜΑΘΑΙΝΕΙ</text>`
    +`<text x="0" y="0" font-size="6.6" font-weight="700" letter-spacing=".6" font-family="Noto Sans, DejaVu Sans, sans-serif" fill="#ece4cf" opacity=".85" transform="translate(91 100) rotate(75)">ΑΓΓΙΖΕΤΕ</text>`
    :'')
   +`<path d="M58 142Q51 150 46 149" stroke="#1b1e20" stroke-width="5" fill="none" stroke-linecap="round"/>`:'';
  return `<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <linearGradient id="plM" x1="0" x2="1"><stop offset="0" stop-color="#2f3537"/><stop offset=".42" stop-color="#a3abac"/><stop offset=".6" stop-color="#6c7476"/><stop offset="1" stop-color="#22282a"/></linearGradient>
   <radialGradient id="plH"><stop offset="0" stop-color="${w?'#d8bd78':'#8fb3b8'}" stop-opacity=".16"/><stop offset="1" stop-color="#8fb3b8" stop-opacity="0"/></radialGradient></defs>
   <circle cx="80" cy="84" r="70" fill="url(#plH)"/><ellipse cx="82" cy="150" rx="44" ry="5" fill="#000" opacity=".42"/>
   <g transform="rotate(-24 80 82)">
    <path d="M70 74Q67 44 77 13Q80 8 83 13Q93 44 90 74Z" fill="url(#plM)" stroke="#0b0f10" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M80 15V72" stroke="#0b0f10" stroke-width="1.8"/><path d="M73 34h5M73 40h5M73 46h5M82 34h5M82 40h5M82 46h5" stroke="#3a4042" stroke-width="1.4"/>
    <path d="M71.5 28Q71 50 72.5 70" stroke="#e6eef0" stroke-width="1.6" opacity=".45" fill="none"/>
    <path d="M72 80Q66 112 56 146Q54 153 60 153Q65 151 67 144Q76 112 80 84Z" fill="url(#plM)" stroke="#0b0f10" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M88 80Q94 112 104 146Q106 153 100 153Q95 151 93 144Q84 112 80 84Z" fill="url(#plM)" stroke="#0b0f10" stroke-width="2.4" stroke-linejoin="round"/>
    ${w?'':'<path d="M70 100Q66 120 60 140" stroke="#e6eef0" stroke-width="1.2" opacity=".35" fill="none"/><circle cx="96" cy="128" r="1.6" fill="#6b3a22" opacity=".7"/><circle cx="63" cy="134" r="1.3" fill="#6b3a22" opacity=".6"/>'}
    ${grip}
    <circle cx="80" cy="78" r="9" fill="#5d6567" stroke="#0b0f10" stroke-width="2.4"/><circle cx="80" cy="78" r="3.2" fill="#1a1e1f"/><path d="M75 74.5A6 6 0 0 1 84 73.4" stroke="#e6eef0" stroke-width="1.2" opacity=".5" fill="none"/>
   </g></svg>`}
};
const TAPE={
 ic(wall){return `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="12" fill="#cfe2e8" opacity=".1"/>`
  +`<path d="M27 25Q31 30 29 34.5" stroke="#0b0f10" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="M27 25Q31 30 29 34.5" stroke="#26292b" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
  +`<circle cx="19" cy="19" r="10.2" fill="#1d2022" stroke="#0b0f10" stroke-width="1.6"/><circle cx="19" cy="19" r="8.4" fill="none" stroke="#4a5052" stroke-width=".8" opacity=".7"/>`
  +(wall?`<path d="M12 17.5h14M13 21h11" stroke="#ece4cf" stroke-width="1.5" opacity=".8"/>`:`<circle cx="19" cy="19" r="4.2" fill="#b59a6a" stroke="#0b0f10" stroke-width="1.1"/><circle cx="19" cy="19" r="2.6" fill="#0d1011"/>`)+`</svg>`},
 big(wall){return `<svg viewBox="0 0 160 160" aria-hidden="true"><defs>
   <radialGradient id="tpH"><stop offset="0" stop-color="#cfe2e8" stop-opacity=".12"/><stop offset="1" stop-color="#cfe2e8" stop-opacity="0"/></radialGradient>
   <linearGradient id="tpS" x1="0" x2="1"><stop offset="0" stop-color="#121516"/><stop offset=".45" stop-color="#3a3f42"/><stop offset="1" stop-color="#15181a"/></linearGradient></defs>
   <circle cx="80" cy="84" r="70" fill="url(#tpH)"/><ellipse cx="80" cy="146" rx="48" ry="5" fill="#000" opacity=".42"/>
   <path d="M104 98Q128 112 120 140Q117 147 108 146" stroke="#0b0f10" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M104 98Q128 112 120 140Q117 147 108 146" stroke="url(#tpS)" stroke-width="13" fill="none" stroke-linecap="round"/>
   ${wall?'<text x="0" y="0" font-size="7.4" font-weight="700" letter-spacing=".8" font-family="Noto Sans, DejaVu Sans, sans-serif" fill="#ece4cf" opacity=".86" transform="translate(110 108) rotate(62)">ΜΑΘΑΙΝΕΙ</text>':''}
   <circle cx="76" cy="76" r="44" fill="#1d2022" stroke="#0b0f10" stroke-width="3"/>
   <circle cx="76" cy="76" r="38" fill="none" stroke="#4a5052" stroke-width="1.2" opacity=".6"/><circle cx="76" cy="76" r="31" fill="none" stroke="#4a5052" stroke-width="1" opacity=".45"/>
   <path d="M44 58Q52 40 72 35" stroke="#cfe2e8" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/>
   ${wall?`<g transform="rotate(-14 76 76)"><text x="76" y="66" font-size="9.5" font-weight="700" letter-spacing="1" font-family="Noto Sans, DejaVu Sans, sans-serif" text-anchor="middle" fill="#ece4cf" opacity=".88" textLength="62" lengthAdjust="spacingAndGlyphs">ΜΗΝ ΑΓΓΙΖΕΤΕ</text>
     <path d="M52 74h48" stroke="#ece4cf" stroke-width="1.6" opacity=".7"/><text x="76" y="90" font-size="9.5" font-weight="700" letter-spacing="1" font-family="Noto Sans, DejaVu Sans, sans-serif" text-anchor="middle" fill="#ece4cf" opacity=".88" textLength="56" lengthAdjust="spacingAndGlyphs">ΜΑΘΑΙΝΕΙ</text>
     <path d="M48 98Q60 104 70 100" stroke="#a8281d" stroke-width="2" fill="none" opacity=".7"/></g>`
    :`<circle cx="76" cy="76" r="19" fill="#b59a6a" stroke="#0b0f10" stroke-width="2.4"/><circle cx="76" cy="76" r="14" fill="#0d1011"/><path d="M62 70Q66 61 76 59" stroke="#e9d9b4" stroke-width="1.4" opacity=".5" fill="none"/>
     <text x="76" y="112" font-size="6.5" font-family="Noto Sans, DejaVu Sans, sans-serif" text-anchor="middle" fill="#9aa3a4" opacity=".7">19 mm</text>`}
   </svg>`}
};
const tapeWall=()=>!!(typeof S!=='undefined'&&S&&S.f&&S.f.tapeFrom==='wall');
Object.assign(ITEMS,{
 pliers:{n:'Πένσα',d:'Μια πένσα. Γυμνό σίδερο ως τις λαβές.',get ic(){return PLI.ic(0)},get big(){return PLI.big(0)}},
 tape:{get n(){return tapeWall()?'Ταινία «ΜΑΘΑΙΝΕΙ»':'Μονωτική ταινία'},get d(){return tapeWall()?'Η ταινία από τον τοίχο του Μάρκου.':'Ένα καρούλι μονωτική ταινία.'},get ic(){return TAPE.ic(tapeWall())},get big(){return TAPE.big(tapeWall())}},
 pliersW:{n:'Πένσα, τυλιγμένη',d:'Η πένσα, με τις λαβές τυλιγμένες στη μονωτική.',get ic(){return PLI.ic(1)},get big(){return PLI.big(1,tapeWall())}}
});

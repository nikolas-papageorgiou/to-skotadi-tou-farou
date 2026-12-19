/* Το Σκοτάδι του Φάρου — Ζ3: the cycle engine (classic script; shares the global scope; loaded right after js/story.js). Exposes CYC.
   The night is four cycles of search → (apparent) resolution → breath → twist, then the judgement (PROGRESS.md §0 Α, §9;
   docs/SCENARIO.md §1, §10.1, §10.4). The state lives in S.cyc = {id, t0, rt, bt} (saved with the game): id = '<cycle>.<phase>'
   ('0.Π', '1.Σ' … '4.Τ', '5.Κ'), t0 = the clock when the phase began, rt = real seconds spent in it (paused under the menu, the end
   card and a hidden page), bt = how long the breath has waited for a twist that could not come yet.
   The phase drives, from the table P below (§10.1, one row per phase):
     · the clock — tick() in js/engine.js asks CYC.rate(): ×1 in a search, ×¼ in a breath, 0 in a resolution / twist beat; in cycles
       1–3 a soft limit (×½ in the 4 minutes before it, ×¼ from it on) so that only the last search has a real deadline (03:40);
       jumps: 3.Τ → max(S.t, 03:20), 4.Α → 05:30. tick() stops only with S.f.lit; S.f.late is only possible in the deadline phase.
     · the rain (ATMO.targets reads CYC.rain(): a density 0–1, eased; the ambience follows it as density/brightness, never level),
     · the light (#stage[data-cyl]: moon | beam | warm | dark | red | fluo | dawn | morning — css/game.css warms the frame in a breath;
       S.f.beam = the light turning right now, ≠ S.f.lit = the night's final light; js/render.js / js/art.js draw the beam by beamOn()),
     · the rhythm — on entry, the phase's code of SND.pulse (calm / tighten / loosen / break / double / cut / mech / human: «Λεξιλόγιο
       ρυθμού» §0), then CYC.want() is the pulse's resting rhythm (js/audio.js puWant); never a gain (principle B),
     · the whispers and the beats of js/tension.js (only in a search; whispers' cadence follows the pulse's density),
     · the goal (goal() in js/story.js returns CYC.goal()).
   A breath lasts ~2½′ of real time (BREATH) and never more than 3′ (CAP): then its twist comes wherever Aris is — unless a question
   is waiting for his answer (the one exception, §1), and it waits for a line on screen to end (a talk cut by it is kept, Ζ1).

   ── Ζ4: the prologue and cycle 1 are the scenario's (docs/SCENARIO.md §3–§4; the beats in js/story.js, «Ζ4» comments):
     0.Π  Π1 new game (the doctor's boat leaving, the 90 minutes) · Π2 Kyra-Maria (+ «a coffee first?», waits) · Π3 the small figure
          on the beach path (on the way to the beach, or 02:14 in the harbour) → the first move after she has spoken, or 02:14
     1.Σ  Κ1.Σ1–Σ14: crate, the «Γαλήνη» (+ the rope, the rocks by the lantern), monument, door, store (ΑΡΓΟΣ hidden: «άνεμος»),
          board, bottle, logbook, the grey box in standby (Κ1.Σ9, ΑΡΓΟΣ hiding: no «μηδέν» from him in cycle 1), beach, sack, cave
          (Nikos lies — his palm stays shut; «will they blame my father?» waits), Lefteris, steps behind you, fuse → switches
     1.Λ  powerUp: the switches light the LAMP (not only power), the beam turns (S.f.beam = 1, S.f.k1lit; E once); Maria waves on the
          cape / from the window; the goal sends him down to the café; in the harbour she calls him in from her open door (cafeCall)
     1.Α  Ζ8α: the breath INSIDE the café (scene `cafe`; cafeArrive etc. in js/story.js, SCENARIO Κ1.Α): it begins as he goes in
          (cafe() below) — warm light (the stove, the paraffin lamp), the rain almost stops, clock ×¼, Nikos's humour, the coffee, the
          binoculars, «will you stay?» (waits). The twist comes after ~2½′, or as he walks out of the café after the talk.
     1.Τ  the beam stops — in the café's window (RND.hold: held facing us, the room whitens) — then goes out (ΣΠΑΣΙΜΟ 5/4 at that line);
          a red screen in the keeper's window: «ΣΥΜΒΑΝΤΑ: 0» (art: redWin — told in the café, never drawn there: no red inside, §10.9).
          In the harbour: the scenario's «Εναλλακτική» (on him, Maria from her door); elsewhere on him; inside ΑΡΓΟΣ «Το ρεύμα δεν
          είναι φως» (or at once when he takes the stair up)
   ── Ζ5: cycle 2 is the scenario's (docs/SCENARIO.md §5, §10.6; the beats in js/story.js, «Ζ5» comments):
     2.Σ  Κ2.Σ1–Σ14: the console awake (the log; «photograph / ask» waits — walked away from, ΑΡΓΟΣ purges it), the creator, the tree;
          the store (padlock 0000, the wall, the racks: S.f.racks, the batteries, the 08:00 board, the hatch); the lamp seen close (the
          pin «wants two hands»: S.f.pinTwo — the lens is not solved here); Lefteris awake by the stove and Nikos on the café's couch (Ζ8α);
          the commander's voice and the pulse on the screen (js/tension.js); «Markos» calls (k2() below) → soft limit 03:10
     2.Λ  «Βρήκα πού ζεις» at the console (argosLog + racks + the call) → restore / kill / advisor: the light turns again (S.f.beam,
          S.f.k2lit), ΛΥΣΙΜΟ 88→58; then the café (or the harbour: Maria calls him in, k2Call), or ~40″ (Maria rings his phone)
     2.Α  the rain stops (0), clock ×¼: Ζ8α — in the café, Danae's call on its black telephone (k2Arrive, S.f.danai); Maria, Nikos
          asleep on the couch, Lefteris by the stove — ~2½′
     2.Τ  Stathis's voice from the lighthouse's number (k2Twist → stCall: ΔΙΠΛΑΣΙΑΣΜΟΣ + ΜΗΧΑΝΙΚΟ at «Ξεκουράσου»; S.f.stCall) — in the
          café its telephone rings and ΑΡΓΟΣ is only a voice in the receiver; then the screen: the three «ΣΥΝΘΕΤΙΚΕΣ» voices and the
          vitals (reveal → S.f.vitals → 3.Σ) — from the café only once he has stepped out (k2 below). With ΑΡΓΟΣ killed the dead screen
          lights.
   ── Ζ6: cycle 3 is the scenario's (docs/SCENARIO.md §6, §10.7; the beats in js/story.js, «Ζ6» comments):
     3.Σ  Κ3.Σ1 the console after the voice (k3Console) · Κ3.Σ2 the ear on the steel (the heart loses its second beat: SND.pulse.lone) ·
          Κ3.Σ3 the line «Β-1» (a stumble) · Κ3.Σ4 the hatch opens · Κ3.Σ5 thirteen steps (vaultIntro) · Κ3.Σ6 «Ζωντανός» when Aris walks
          up to the glass himself (k3() below) or touches the man (k3Seen: the pulse locks a bar to his breath, 52) · Κ3.Σ7 the room;
          the heart at 104 → 96 over the search, soft limit 03:18
     3.Λ  «Υπάρχει τρόπος» (k3Hope: the pin, the licence ending at 07:12 — S.f.mHope): ΛΥΣΙΜΟ 96→56 6/8, the clock stands for its lines
          (≥ 45″ away from it, the breath begins wherever he is)
     3.Α  the talk behind the glass ([ΘΕΜΑΤΑ] + the new «μισοτελειωμένο»), ΗΡΕΜΟ 56 6/8 ΑΝΘΡΩΠΙΝΟ, ×¼; silent at the glass, Markos's
          life lines (Γ.4); ~2½′ in, Markos asks the decision himself (k3Breath → mkDecide — it replaces the topics on screen); it
          waits while he stands before it (the exception); walked away from, the twist comes at ~3′ wherever he is
     3.Τ  k3Twist (js/story.js): after the decision, out on the cape — the beam goes out mid-turn (ΚΟΨΙΜΟ 112 7/8 on «Και σβήνει»; the
          clock jumps to max(S.t, 03:20)), ΑΡΓΟΣ from the store's speaker, two lights far out, a voice message in Nikos's voice («στον
          γκρεμό»), Maria's call (the storm lamp, «σινιάλο απ' την παραλία», three souls) → k3Done: S.f.k3out / nMsg / mCall / mUrg,
          every shutter open again (S.f.lsh) → 4.Σ
   ── Ζ7: cycle 4, the dawn and the judgement are the scenario's (docs/SCENARIO.md §7–§8, §10.8; the beats in js/story.js, «Ζ7»):
     4.Σ  the only real deadline (03:40, S.f.late). Κ4.Σ1 the message heard again (S.f.nDoubt) / the yellow light from the cape's rail
          (`edge`, S.f.nSeen — js/art.js tower.signal) · Κ4.Σ2 the cliff's bait (`cliff`: S.f.cliff, S.f.lure 'run', −6′, ΣΠΑΣΙΜΟ 7/8)
          · Κ4.Σ3 arriving at the beach, Nikos on the rock (k4() below → nikosRock: two bars at density 1, SND.pulse.thin; S.f.lure
          'refuse' if the cliff was not taken) · Κ4.Σ4 his truth and the promise (waits, the pulse KEEPS its tempo; S.f.prom,
          S.f.nHelp; walked away from, he follows: S.f.nFollow — asked again at the stair) · Κ4.Σ5 the engine at 03:25 (js/tension.js)
          · Κ4.Σ6 the climb (Nikos counts) · Κ4.Σ7 «Πετρονήσα» (one bar of 4/4, SND.pulse.shift) · Κ4.Σ8 the lens — the pin held by
          Nikos, or the lantern's ring (S.f.hook) · Κ4.Σ9 ΑΡΓΟΣ's last offer at the third turn (ΜΗΧΑΝΙΚΟ + the heart thinned, the pulse
          kept; the clock runs; S.f.defied / S.f.owned). ΣΦΙΞΙΜΟ 112→132 7/8, 7/16 from 03:33. Goal: «…Ο Νίκος λείπει. 03:40.» →
          «Ανεβείτε στη λυχνία.» (with Nikos) / «Ανέβα στη λυχνία.» → «Κάνε τον φάρο να λέει την αλήθεια.»
     4.Λ  lightUp (S.f.lit = 1: the clock stops; ΛΥΣΙΜΟ 132→60 in 16″, 4/4, the major third; rain .9 → .2): «Το φως». Down the stair
          (or ~2′ later wherever he is) → dawnGo
     4.Α  the dawn (the clock jumps to 05:20 and moves only with its beats: 05:40 the coastguard): ΗΡΕΜΟ 48 3/4 ΑΝΘΡΩΠΙΝΟ, no rain,
          the pale warm light (#stage[data-cyl=dawn]); Maria's coffee, Lefteris, Nikos; the promise (if never asked), Markos's
          decision (if left open: Maria asks it, waits). Once its talk is done (S.f.dawnDone) and ~40″ have passed — or at the cap,
          wherever he is, unless a question waits before him — dawnTwist
     4.Τ  05:45–05:50: free / confess — he takes the coastguard down to the vault (cellFree); leave / never decided — the silent
          store (cellLeave); after ~90″ anywhere, Maria's dock book (dockBook). ΣΠΑΣΙΜΟ(5/4) at 48 at the open door (CYC.rhythm) →
          S.f.k4end → 5.Κ
     5.Κ  Κ.1 the report at the café's door (or the harbour master's message after ~20″ standing still), Maria's word on the sheet;
          Κ.2 «Ανέβα στον κάβο. Κάθισε λίγο.» — the conscience on the lighthouse's steps (or where he stands still ~20″); Κ.3 Maria's
          hand; Κ.4 the ending (js/story.js ending()). Tests with no breath (__FAROS_BREATH = 0): each comes at once
   ── Ζ8α: kyra-Maria's café is a scene of its own (`cafe`: js/art.js CF + SC.cafe; its door in the harbour is a way in from the light of
     cycle 1 to the dawn): the breaths 1.Α and 2.Α, the main version of the twist 1.Τ (the beam stops in its window) and the call of 2.Τ
     (its black telephone) are played inside; Nikos on the couch, Lefteris by the stove, Maria between the table and the counter. No
     doorstep bridge is left.
   ── Ζ8β: the rocks of the «Γαλήνη» are a scene (`rocks`, Κ1.Σ3 — an outdoor place: OUTSIDE, FAR, the twist's «out» version); the
     dawn's real light (4.Α, 4.Τ, 5.Κ) is painted by js/art.js dawnLit()/skyAt() and js/render.js (DW), over the #stage[data-cyl] wash.
   ── Tests: window.__FAROS_BREATH = seconds (0 = the twist follows its resolution at once, as before Ζ3 — the old suites run so),
   window.__FAROS_CYC_SPEED = real-time multiplier; window.__FAROS_CYC() → the state. */
const CYC=(()=>{
 const ORDER=['0.Π0','0.Π','1.Σ','1.Λ','1.Α','1.Τ','2.Σ','2.Λ','2.Α','2.Τ','3.Σ','3.Λ','3.Α','3.Τ','4.Σ','4.Λ','4.Α','4.Τ','5.Κ'];
 const T=(h,m)=>h*60+m,DL=typeof DEAD!=='undefined'?DEAD:220;
 const BREATH=150,CAP=180;   // s of real time: ~2½′, never more than 3′
 const K1L=90;   // Ζ4: 1.Λ's longest stay (real s) before the breath begins wherever Aris is
 /* the §10.1 table. rate: the clock; lim: soft limit (S.t); dl: the real deadline; rain [from, to] over the phase (a search: with its
    progress; any other phase: over rs seconds); light; wh: whispers (1, or .5 = few); rhy: the entry code; want: the resting rhythm
    (bpm [a, b] over the search's real minutes `min`; den [a, b]); beam: S.f.beam on entry; goal (or a function); cap: breath cap */
 const P={
  /* Ζ11α (SCENARIO §3.0 Π0α): Aris's room in Ermoupoli, 00:40 — the night's clock stands (rate 0; the corner shows the scene's
     hour, no deadline), no whispers; ΗΡΕΜΟ 46 4/4 ΑΝΘΡΩΠΙΝΟ, then 56 once he has picked up the phone (the call's ΣΦΙΞΙΜΟ: js/story.js
     vlaPick); the rain on the glass; the light warm while the lamp burns. Sub-phases in S.cyc.sub: a (the house) — b, c in Ζ11β1. */
  '0.Π0':{rate:0,rain:[.55,.55],rs:10,light:()=>typeof hmLamp==='function'&&hmLamp()?'warm':'indoor',wh:0,rhy:['calm',46,'4/4'],human:1,
   get want(){const f=typeof S!=='undefined'&&S&&S.f||{};return {bpm:f.vlaOn?56:46,meter:'4/4',den:1,human:true}},
   goal:()=>{const f=S.f;if(f.vlaQ==='no'&&!f.vlaBack)return f.pavSms?'Ο Παύλος ξεκίνησε, κι η Άννα έμεινε μόνη με το μωρό. Το κινητό.':'Να κοιμηθώ. Ο Παύλος θα πάει.';return f.vlaQ?(f.uniform&&f.vhf?'Στην αποβάθρα του νοσοκομείου, στη μιάμιση. Η πόρτα.':'Στην αποβάθρα στη μιάμιση. Πρώτα η στολή και ο ασύρματος.')
    :f.vlaRing?'Το κινητό. Η λιμενάρχισσα, η κυρία Βλάχου, στη γραμμή.':'Να σβήσω τη λάμπα και να κοιμηθώ. Αύριο, βάρδια στις οχτώ.'}},
  '0.Π':{rate:1,rain:[.35,.35],light:'moon',wh:0,rhy:['calm',52,'4/4'],want:{bpm:52,meter:'4/4',den:1},
   goal:'Τι έγινε απόψε; Κάποιος στο λιμάνι θα ξέρει.'},
  '1.Σ':{rate:1,lim:T(2,48),rain:[.4,.75],light:'moon',wh:1,min:12,rhy:['tighten',56,76],want:{bpm:[56,76],meter:'4/4',den:[1,3]},
   goal:'Γιατί έσβησε ο φάρος; Πρέπει να ξανανάψει.'},
  '1.Λ':{rate:0,rain:[.75,.3],rs:60,light:'beam',beam:1,wh:0,rhy:['loosen',76,58,8,'3/4'],want:{bpm:58,meter:'3/4',den:1},
   goal:'Ο φάρος γυρίζει. Κάτω, στο καφενείο, μου χρωστάνε έναν καφέ.'},
  '1.Α':{rate:.25,rain:[.3,.15],rs:30,light:'warm',wh:0,breath:1,rhy:['calm',54,'3/4'],human:1,want:{bpm:54,meter:'3/4',den:1,human:true},
   goal:()=>S.scene==='cafe'?'Ο φάρος γυρίζει. Ο καφές μου, στο τραπέζι.':'Ο φάρος γυρίζει. Κάτω, στο καφενείο, μου χρωστάνε έναν καφέ.'},   // Ζ8α: inside, «go down to the café» no longer fits
  '1.Τ':{rate:0,rain:[.15,.6],rs:20,light:'dark',beam:0,wh:0,rhy:['break','5/4'],want:{bpm:66,meter:'5/4',den:1},
   goal:'Δεν έσβησε μόνος του. Κάτι μέσα στον φάρο τον σβήνει. Τι;'},
  '2.Σ':{rate:1,lim:T(3,10),rain:[.6,.85],light:'moon',wh:1,min:13,rhy:['tighten',66,88],want:{bpm:[66,88],meter:'5/4',nearA:'7/8',farH:1,den:[2,4]},
   goal:()=>!S.f.argosLog?'Κάτι μέσα στον φάρο τον σβήνει. Να το βρω — και να το σταματήσω.':S.f.racks&&S.f.k2call?'Ξέρω πού ζει. Να του το πω, στην κονσόλα. Και ν\' αποφασίσω.':'Ο ΑΡΓΟΣ σβήνει τον φάρο. Πού «ζει»; Και πώς σβήνει ο ίδιος;'},   // Ζ5: SCENARIO §5
  '2.Λ':{rate:0,rain:[.85,.12],rs:30,light:'beam',beam:1,wh:0,rhy:['loosen',88,58,10,'4/4'],color:'third',want:{bpm:58,meter:'4/4',den:1},
   goal:'Ο φάρος γυρίζει ξανά. Η κυρα-Μαρία φτιάχνει καφέ.'},
  '2.Α':{rate:.25,rain:[.12,0],rs:3,light:'warm',wh:0,breath:1,rhy:['calm',52,'4/4'],human:1,want:{bpm:52,meter:'4/4',den:1,human:true},
   goal:'Η βροχή κόπασε. Ο φάρος γυρίζει. Λίγο να κάτσω.'},
  '2.Τ':{rate:0,rain:[0,.5],rs:30,light:'beam',wh:0,rhy:['double'],mech:1,want:{bpm:52,meter:'4/4',den:1,mech:true},
   goal:()=>S.f.vitals?'Κάποιος ανασαίνει κάτω απ\' την αποθήκη. Ποιος;':'Ο φάρος γυρίζει.'},   // Ζ5: neutral until the screen has shown the vitals (the reveal is not told before); Ζ6 (Κριτής Ζ5 note 2): not «the rain stopped» — it rains again
  '3.Σ':{rate:1,lim:T(3,18),rain:[.55,.55],light:'red',wh:.5,min:8,rhy:null,want:{bpm:[104,96],meter:'4/4',den:[3,4]},   // Ζ6: the heart at 104, dragged down towards 96 by the man's breath
   goal:()=>{const f=S.f;return f.vaultIn&&f.mSeen?'Ο Μάρκος Αλεξίου περιμένει πίσω από το τζάμι.':f.vaultIn?'Πίσω απ\' το τζάμι, κάποιος ανασαίνει. Πιο κοντά.':f.hatchOpen?'Η καταπακτή άνοιξε. Κάτω.'
    :f.hatchUps?(f.upsNo&&!S.inv.includes('pliersW')?'Τη «Β-1» όχι με γυμνά χέρια. Μια πένσα, τυλιγμένη σε μονωτική.':'Η κλειδαριά της καταπακτής παίρνει ρεύμα απ\' τις μπαταρίες. Να το κόψω από κει.'):f.hatch?'Η καταπακτή. Να την ανοίξω.':'Κάποιος ανασαίνει κάτω απ\' την αποθήκη. Ποιος;'}},
  '3.Λ':{rate:0,rain:[.55,.55],light:'fluo',wh:0,rhy:['loosen',96,56,10,'6/8'],want:{bpm:56,meter:'6/8',den:1},
   goal:'Ο φάρος γυρίζει. Στις 07:12 ο ΑΡΓΟΣ σβήνει μόνος του. Λίγο ακόμα με τον Μάρκο.'},   // Ζ6: §10.1
  '3.Α':{rate:.25,rain:[.55,.55],light:'fluo',wh:0,breath:1,rhy:['calm',56,'6/8'],human:1,want:{bpm:56,meter:'6/8',den:1,human:true},
   goal:'Να ακούσω τον Μάρκο. Κι όταν είμαι έτοιμος, να του πω τι θα γίνει μ\' αυτόν.'},
  '3.Τ':{rate:1,jump:T(3,20),rain:[.85,.85],rs:5,light:'dark',beam:0,wh:0,rhy:['cut',112,'7/8'],want:{bpm:112,meter:'7/8',den:2},
   goal:'Σβηστός πάλι. Ο «Άγιος Νικόλαος» έρχεται. Ο Νίκος λείπει. 03:40.'},
  '4.Σ':{rate:1,dl:1,rain:[.9,.9],light:'moon',wh:1,min:10,rhy:['tighten',112,132],want:{bpm:[112,132],meter:'7/8',den:[2,4]},
   goal:()=>{const f=S.f;return typeof k4Dark==='function'&&k4Dark()?(nWith()?'Η σκάλα σκοτεινή. Η λάμπα του Νίκου θέλει φωτιά, το φανάρι μου πετρέλαιο.':'Η σκάλα σκοτεινή, το φανάρι στεγνό. 03:40.'):f.lensPin||S.scene==='lamp'?'Ο φάρος να πει την αλήθεια.':f.nHelp&&f.prom?'Στη λυχνία. Οι δυο μας.':f.prom?'Στη λυχνία. 03:40.'
    :f.nFound?'Ο Νίκος περιμένει μια απάντηση. 03:40.':f.nSeen?'Ο Νίκος κάνει σινιάλο απ\' την παραλία. 03:40.':'Σβηστός πάλι. Ο «Άγιος Νικόλαος» έρχεται. Ο Νίκος λείπει. 03:40.'}},   // Ζ7 (§7)
  '4.Λ':{rate:0,rain:[.9,.2],rs:60,light:'beam',beam:1,wh:0,rhy:['loosen',132,60,16,'4/4'],color:'third',want:{bpm:60,meter:'4/4',den:1},
   goal:'Ο φάρος λέει την αλήθεια. Τώρα, κάτω.'},
  '4.Α':{rate:0,jump:T(5,20),rain:[0,0],light:'dawn',wh:0,breath:1,dur:120,cap:0,rhy:['calm',48,'3/4'],want:{bpm:48,meter:'3/4',den:1,human:true},
   goal:'Ξημερώνει. Στο λιμάνι, με τους άλλους. Να περιμένουμε.'},
  '4.Τ':{rate:0,rain:[0,0],light:'dawn',wh:0,rhy:['break','5/4'],want:{bpm:48,meter:'5/4',den:1},
   goal:()=>S.f.mk==='free'||S.f.mk==='confess'?'Ήρθε το Λιμενικό. Να τους δείξω την αίθουσα Β′.':'Ξημέρωσε. Η αποθήκη του κάβου σωπαίνει.'},   // Ζ7 (§7 Κ4.Τ)
  '5.Κ':{rate:0,rain:[0,0],light:'morning',wh:0,rhy:['calm',44,'3/4'],want:{bpm:44,meter:'3/4',den:1},
   goal:()=>S.f.verdict?'Το φως γυρίζει ξανά. Περπάτα ελεύθερα ή ξεκίνα από την αρχή.':S.f.rep?'Πάνω, στον κάβο. Να κάτσω λίγο.':'Η αναφορά. Η Βλάχου τη θέλει πριν τις εφτά.'}   // Ζ7 (§10.1, §8)
 };
 /* the breath's twist, per breath (Ζ4: Κ1.Τ, Ζ5: Κ2.Τ, Ζ6: Κ3.Τ, Ζ7: the dawn's — Κ4.Τ) */
 const TWIST={'1.Α':k1Twist,'2.Α':k2Twist,'3.Α':k3Breath,'4.Α':()=>{if(typeof dawnTwist==='function')dawnTwist();else go('4.Τ')}};
 const ix=id=>ORDER.indexOf(id);
 const has=()=>typeof S!=='undefined'&&S&&S.f;
 const st=()=>{if(!S.cyc||!P[S.cyc.id])S.cyc=infer(S);return S.cyc};
 const row=()=>P[st().id];
 const speed=()=>{const v=+window.__FAROS_CYC_SPEED;return v>0?v:1};
 const breathS=()=>{const v=window.__FAROS_BREATH;return v!==undefined&&v!==null&&v!==''&&isFinite(+v)?Math.max(0,+v):BREATH};
 const capS=()=>Math.max(breathS(),Math.min(CAP,breathS()+30));
 const LOG=[];   // this page's phase changes (tests)
 /* a save without S.cyc (written by hand, or from the first Ζ3 drafts): the phase the flags point to */
 function infer(s){const f=(s&&s.f)||{};let id='0.Π';
  if(f.rep||f.verdict||f.k4end)id='5.Κ';else if(f.dawn)id=f.dawnDone&&(f.cellGo||f.dock)?'4.Τ':'4.Α';else if(f.lit)id='4.Λ';else if(f.k3out)id='4.Σ';else if(f.mk||f.mHope)id='3.Α';else if(f.vitals)id='3.Σ';else if(f.stCall)id='2.Τ';else if(f.argos)id='2.Α';
  else if(f.power)id=f.k1out?'2.Σ':'1.Α';else if(f.maria||(s&&s.t>=134))id='1.Σ';
  return {id,t0:s&&s.t||130,rt:0,bt:0}}
 /* how far the search has gone: real time over its expected minutes (the rhythm), the clock towards its limit (the rain, the beats) */
 function progRt(){const r=row(),c=st();return r.min?Math.max(0,Math.min(1,c.rt/(r.min*60))):1}
 function progT(){const r=row(),c=st(),end=dlOn()?DL:r.lim;if(!end)return Math.min(1,c.rt/Math.max(1,r.rs||20));return Math.max(0,Math.min(1,(S.t-c.t0)/Math.max(1,end-c.t0)))}
 /* the beats' thirds (js/tension.js): the clock towards the phase's own soft limit, even where the BRIDGE gave it the deadline */
 function progB(){const r=row(),c=st();if(!r.lim)return progT();return Math.max(0,Math.min(1,(S.t-c.t0)/Math.max(1,r.lim-c.t0)))}
 const dlOn=()=>!!row().dl;   // Ζ5/Ζ7: only the last search carries 03:40 (4.Σ)
 function lerp(a,p){return Array.isArray(a)?a[0]+(a[1]-a[0])*p:a}

 /* ---------- the clock ---------- */
 function rate(){if(!has())return 1;const r=row();let k=r.rate;
  if(k&&r.lim&&!dlOn()){const t=S.t;k*=t>=r.lim?.25:t>=r.lim-4?.5:1}
  return k}
 /* the clock never reaches 03:40 outside the deadline phase (a very slow player only feels the night heavier) */
 function clampT(t){if(!has())return t;return dlOn()||S.f.lit?t:Math.min(t,DL-6)}
 const deadline=()=>has()&&dlOn();

 /* ---------- the rain, the light ---------- */
 function rain(){if(!has())return .1;const r=row();const p=r.lim||dlOn()?progT():Math.min(1,st().rt/Math.max(1,r.rs||20));return lerp(r.rain,p)}
 function light(){if(!has())return 'moon';const l=row().light;return typeof l==='function'?l():l}   // Ζ11α: a phase's light may follow the room (the lamp at home)
 const OUTSIDE=['harbor','tower','beach','lamp','rocks'];   /* Ζ8β: and the breakwater */   /* Ζ7: the dawn's light reaches only where the sky is (not the vault, the store, inside) */
 function paint(){const sg=document.getElementById('stage');if(!sg||!has())return;let l=light();if((l==='dawn'||l==='morning')&&!OUTSIDE.includes(S.scene))l='indoor';if(sg.dataset.cyl!==l)sg.dataset.cyl=l;
  const b=document.documentElement;b.dataset.cyc=st().id}

 /* ---------- the rhythm ---------- */
 const FAR=['harbor','beach','cave','cafe','rocks'];   /* Ζ8β: the breakwater, too */   /* Ζ8α: and the café (SCENARIO §5: «μακριά του (καφενείο, παραλία)»)*/   /* Ζ5 (SCENARIO §5): away from ΑΡΓΟΣ the search's pulse turns ΑΝΘΡΩΠΙΝΟ (5/4); near him 7/8 ΜΗΧΑΝΙΚΟ */
 function want(){if(!has())return null;const r=row(),w=r.want,p=progRt();
  return {bpm:Math.round(lerp(w.bpm,p)),meter:w.meter,nearA:w.nearA||null,den:Math.max(1,Math.min(4,Math.round(lerp(w.den,p)))),human:!!w.human||(!!w.farH&&FAR.includes(S.scene)),mech:!!w.mech,color:r.color||null,
   t733:dlOn()&&S.t>=DL-7}}
 function enterRhythm(r){if(typeof SND==='undefined'||!SND.pulse)return;const p=SND.pulse,c=r.rhy;
  try{if(p.fold)p.fold();p.auto();
   if(c){const k=c[0];
    if(k==='calm')p.calm(c[1],c[2],{hold:600});
    else if(k==='tighten')p.tighten(c[1],c[2],r.min||10,{den:0});
    else if(k==='loosen')p.loosen(null,c[2],c[3],{meter:c[4],color:r.color||null});   // from the tempo that sounds now (c[1] is the table's nominal start)
    else if(k==='break')p.break(c[1]);
    else if(k==='double')p.double({hold:900});
    else if(k==='cut')p.cut(c[1],c[2]);}
   if(r.human)p.human(true,{hold:600});if(r.mech)p.mech(true,{hold:900});
  }catch(e){}}

 /* ---------- moving on ---------- */
 function go(id,o){if(!has()||!P[id])return false;o=o||{};const c=st();if(c.id===id)return false;
  const from=c.id,r=P[id];
  S.cyc={id,t0:S.t,rt:0,bt:0};
  if(r.jump){S.t=id==='3.Τ'?Math.max(S.t,r.jump):r.jump;S.cyc.t0=S.t}   // 3.Τ → max(S.t, 03:20); 4.Α → 05:30 (the dawn)
  if(r.beam!==undefined)S.f.beam=r.beam;
  if(id==='4.Σ')k4sc=S.scene;   /* Ζ9ε2: where Κ3.Τ left him — the VHF wakes at the first change of scene from here */
  LOG.push({from,to:id,t:S.t,at:Math.round(performance.now())});if(LOG.length>60)LOG.shift();
  if(!o.quiet)enterRhythm(r);
  paint();if(typeof clock==='function')clock();
  /* the strip shows the new goal at once (a phase often changes in the done() of a talk, after idle() wrote the old one) */
  try{const g='Στόχος: '+goal();if(D.dataset.st==='idle')txt.textContent=g;else if(D.dataset.st==='line')dlG.dataset.g=g}catch(e){}
  if(r.beam!==undefined&&typeof render==='function'&&started&&!o.noRender)try{if(!busy)render();else RND.build()}catch(e){}
  if(typeof save==='function'&&started)save();
  return true}
 /* forward only: a hook never takes the night back (old saves, tests that set flags by hand) */
 function reach(id){if(!has()||!P[id])return false;return ix(id)>ix(st().id)?go(id):false}
 const is=(...ids)=>has()&&ids.includes(st().id);
 const breath=()=>has()&&!!row().breath;

 /* ---------- every frame (engine loop) ---------- */
 let lastF=0,k1wave=false;
 function paused(){return document.hidden||!!document.querySelector('#start.show,#end.show')}
 function ready(){return !busy&&!DLC&&!moving&&!cuIsOpen()&&!document.querySelector('.ov.show')&&!(typeof bagIsOpen==='function'&&bagIsOpen())}
 function frame(now){const dt=lastF?Math.min(.25,(now-lastF)/1000):0;lastF=now;
  if(!has()||!started||paused())return;const c=st();if(c.id[0]==='4'||c.id==='5.Κ')paint();
  c.rt+=dt*speed();
  if(c.id==='0.Π0'){if(typeof homeTick==='function')homeTick(dt*speed());return}   // Ζ11α: the ring, the call's way back (js/story.js)
  if(c.id==='0.Π'&&S.t>=T(2,14)&&S.scene==='harbor'&&!S.f.sawN&&!S.f.metN&&!DLC&&!busy&&ready()&&typeof sawN==='function'){reach('1.Σ');return sawN()}   // Π3 at 02:14
  if(c.id==='0.Π'&&((S.f.maria&&!busy&&(moving||S.scene!=='harbor'))||S.t>=T(2,14)))return reach('1.Σ');
  if(c.id==='1.Λ'&&c.rt>=K1L&&!busy)return go('1.Α');   // the fallback: he lingered up at the cape; the breath begins where he is
  if(c.id==='1.Λ'||c.id==='1.Α'){wave();cafe(dt*speed())}
  if(c.id==='2.Σ'||c.id==='2.Λ'||c.id==='2.Α'||c.id==='2.Τ')k2(dt*speed());
  if(c.id==='3.Σ'||c.id==='3.Λ'||c.id==='3.Α')k3(dt*speed());
  if(c.id[0]==='4'||c.id==='5.Κ')k4(dt*speed());
  if(row().breath)breathTick(dt*speed())}
 /* Ζ5 — cycle 2's moments that come by themselves (js/story.js «Ζ5»): «Markos» calls at the first change of scene (or ~15″ standing
    about) once the log and the racks are known (Κ2.Σ13 — before the decision); after the decision the breath begins in the café or the
    harbour (Ζ8α), or ~40″ later wherever he is, with Maria's call (Κ2.Α); going into the café in the breath, the rain stopped and
    Danae's call; after the voice in the café's receiver (Κ2.Τ), the screen as he steps out */
 let k2sc=null,k2t=0;
 function k2(dt){const c=st(),f=S.f;
  if(f.k1out&&!f.lefIn&&S.scene!=='cafe'){f.lefIn=1;if(S.scene==='harbor'&&typeof render==='function'&&!busy)render()}   /* Ζ8α: Pantelis and Sotiris carry Lefteris into the café while Aris is away */
  if(c.id==='2.Σ'&&f.argosLog&&f.racks&&!f.k2call&&typeof markosCall==='function'){if(k2sc===null){k2sc=S.scene;k2t=0}k2t+=dt;
   if((S.scene!==k2sc||k2t>=15)&&ready()&&!(typeof RE_Q!=='undefined'&&RE_Q)){k2sc=null;return markosCall()}return}
  const noQ=!(typeof RE_Q!=='undefined'&&RE_Q);
  /* Ζ8α: the breath is the café's — going in starts it (Danae's call); in the harbour Maria calls him in from her door (and the breath
     begins there); anywhere else ~40″, her call on his phone */
  if(c.id==='2.Λ'&&f.argos&&ready()&&noQ){
   if(S.scene==='cafe'){go('2.Α');return k2Arrive()}
   if(S.scene==='harbor'){go('2.Α');return typeof k2Call==='function'?k2Call():undefined}
   if(c.rt>=40){go('2.Α');return k2Ring()}return}
  if(c.id==='2.Α'&&f.argos&&S.scene==='cafe'&&!f.k2cafe&&ready()&&noQ)return k2Arrive();
  if(c.id==='2.Α'&&f.argos&&S.scene==='harbor'&&!f.k2cafe&&!f.k2callC&&ready()&&noQ&&typeof k2Call==='function')return k2Call();
  /* Ζ8α (SCENARIO §10.9: no red in the café, ever): the voice was only a voice in the receiver — the screen with the «ΣΥΝΘΕΤΙΚΕΣ»
     voices and the vitals lights on his phone the moment he steps out of the café */
  if(c.id==='2.Τ'&&f.stCall&&!f.vitals&&S.scene!=='cafe'&&ready()&&noQ&&typeof reveal==='function')return reveal()}
 /* Ζ6 — cycle 3's moments that come by themselves (js/story.js «Ζ6»): Κ3.Σ6 when Aris has walked up to the glass himself; 3.Λ
    left in the middle — after ~45″ the breath begins wherever he is; in the breath, standing silent before the glass, Markos's
    life lines (SCENARIO Γ.4, ~20″ each); ~2½′ in, Markos's own question replaces the topics on screen (k3Breath) */
 let stillM=0;
 function k3(dt){const c=st(),f=S.f,noQ=!(typeof RE_Q!=='undefined'&&RE_Q);
  if(c.id==='3.Σ'){if(S.scene==='vault'&&f.vaultIn&&!f.mSeenA&&!f.mk&&hx>=440&&ready()&&noQ&&typeof k3Seen==='function')k3Seen(false);return}
  if(c.id==='3.Λ'){if(c.rt>=45&&!busy&&!DLC)go('3.Α');return}
  if(S.scene!=='vault'||f.mk||!f.mHope){stillM=0;return}
  if(breathS()>0&&!f.mkAsked&&c.rt>=breathS()&&DLC&&DLC.kind==='ask'&&DLC.o&&DLC.o.topics&&typeof mkDecide==='function')return mkDecide();
  if(ready()&&noQ&&!moving){stillM+=dt;if(stillM>=20){stillM=0;if(typeof markosLife==='function')markosLife()}}else stillM=0}
 /* the breath's end (3.Α): in the vault, undecided, Markos asks (it waits — the exception); walked away from, or elsewhere, the
    twist comes at ~3′ (the cap) wherever he is; decided (the outcome's lines cut by a walk), the twist */
 function k3Breath(){const f=S.f,c=st();if(breathS()===0)return false;   /* tests with no breath: the decision brings the twist */
  if(S.scene==='cafe')return false;   /* Ζ8α: «ο Νίκος λείπει» cannot happen before his eyes — the twist waits for the café's door */
  if(f.mk)return S.scene!=='vault'&&!f.k3out&&typeof k3Twist==='function'?k3Twist():false;
  if(S.scene==='vault'){if(f.mSeen&&!f.mkAsked&&typeof mkDecide==='function'){mkDecide();return true}return false}   /* before Markos, the question waits (the exception) */
  if(c.rt<capS())return false;
  return typeof k3Twist==='function'?k3Twist():false}
 /* Ζ7 — cycle 4's moments that come by themselves (js/story.js «Ζ7»): arriving at the beach, Nikos on the rock; walked away from his
    question, he follows (asked again at the stair); 4.Λ ends when Aris comes down (or ~2′); the dawn's twist once its talk is done;
    in 4.Τ the cell where he goes, or the dock book; in 5.Κ the report at the café's door and the conscience on the cape's steps — or,
    standing still ~20″ anywhere, where he is (at once in tests with no breath) */
 let still5=0,dq=0,dr=0,k4sc=null;
 function k4(dt){const c=st(),f=S.f,noQ=!(typeof RE_Q!=='undefined'&&RE_Q);
  if(c.id==='4.Σ'){
   /* Ζ9ε2 (SCENARIO §13 Κ3.Τ → Κ4.Σ): the VHF on his belt wakes at the first change of scene after Κ3.Τ — a cinematic; in a close-up, when it closes */
   if(f.k3out&&!f.eleRadio&&!f.lit&&typeof eleRadio==='function'){if(k4sc===null)k4sc=S.scene;else if(S.scene!==k4sc&&ready()&&noQ)return eleRadio()}   /* deferred: a close-up, a talk */
   if(f.nFound&&!f.prom&&!f.nFollow&&S.scene!=='beach'){f.nFollow=1;if(typeof render==='function'&&!busy)render()}
   if(S.scene==='beach'&&!f.nRock&&!f.lit&&ready()&&noQ&&typeof nikosRock==='function')return nikosRock();
   return}
  if(c.id==='4.Λ'){if(!busy&&!DLC&&(S.scene!=='lamp'||c.rt>=120)&&typeof dawnGo==='function')dawnGo();return}
  /* Ζ7 (Κριτής): the dawn's quiet counts from her answer (S.f.dawnDone), in this session — a reload waits again; with its talk walked
     away from and nothing waiting before him, the twist comes after ~2½′ (the cap) where he is */
  if(c.id==='4.Α'){if(!ready()||!noQ){if(!f.dawnDone)dq=0;return}if(f.dawnDone){dq+=dt;if(dq>=Math.min(40,breathS()))twist()}else{dr+=dt;if(dr>=Math.min(150,breathS())&&f.dawnT)twist()}return}
  if(c.id==='4.Τ'){if(f.k4end)return reach('5.Κ');
   if(!ready()||!noQ||f.cellGo||f.dock)return;
   const k=f.mk==='free'||f.mk==='confess';
   if(k&&S.scene==='vault'&&typeof cellFree==='function')return cellFree();
   if(!k&&S.scene==='store'&&typeof cellLeave==='function')return cellLeave();
   if(c.rt>=Math.min(90,breathS())&&typeof dockBook==='function')return dockBook();
   return}
  if(c.id==='5.Κ'&&f.k4end&&!f.verdict&&!document.querySelector('#end.show')){
   if(!ready()||!noQ){still5=0;return}
   still5+=dt;const now=breathS()===0||still5>=20;
   if(!f.rep&&!f.repAsked&&(S.scene==='harbor'||now)){still5=0;return report()}
   if(f.rep&&!f.reckon&&(S.scene==='tower'||now)){still5=0;return reckoning()}}}
 /* Ζ9ε2: a change of scene (js/engine.js goto) — the VHF at once, once the handler that moved him has finished (a talk it starts wins;
    then the frame above waits for him to be free) */
 function moved(){if(!has()||!is('4.Σ'))return;const f=S.f;if(f.eleRadio||!f.k3out||f.lit||k4sc===null||S.scene===k4sc||typeof eleRadio!=='function')return;
  queueMicrotask(()=>{if(is('4.Σ')&&!S.f.eleRadio&&ready()&&!(typeof RE_Q!=='undefined'&&RE_Q))eleRadio()})}
 /* the report's choice made: the conscience at once if he already sits on the cape's steps (or in tests with no breath) */
 function reckonNow(){if(!has())return true;return breathS()===0||S.scene==='tower'||!S.f.k4end}
 /* Ζ8α — the breath of cycle 1 in the café (js/story.js cafeCall, cafeArrive…; scene `cafe`): arriving in the harbour under the turning
    light, Maria calls him in from her open door (once); going in starts the breath (1.Λ → 1.Α) and its talk; once that talk has been
    had (S.f.cafe), walking out of the café is «leaving the café» — the twist comes where he arrives; standing still inside a while,
    once, Nikos counts the flashes (SCENARIO Κ1.Α «Αν ο Άρης απλώς στέκεται») */
 let stillC=0;
 function cafe(dt){if(!S.f.k1lit)return;const c=st(),noQ=!(typeof RE_Q!=='undefined'&&RE_Q);
  if(S.scene==='harbor'&&!S.f.cafeIn&&!S.f.cafeCall&&ready()&&noQ&&typeof cafeCall==='function')return cafeCall();
  if(S.scene==='cafe'&&!S.f.cafeIn&&!DLC&&!busy&&!cuIsOpen()&&typeof cafeArrive==='function'){if(c.id==='1.Λ')go('1.Α');return cafeArrive()}
  if(c.id==='1.Α'&&S.f.cafe&&S.scene!=='cafe'&&ready()&&breathS()>0)return twist();
  if(c.id==='1.Α'&&S.scene==='cafe'&&S.f.cafe&&!S.f.k1still&&ready()&&noQ){stillC+=dt;if(stillC>=14){stillC=0;S.f.k1still=1;
   say([[N,'Οκτώ. Το \'χω μετρήσει από μωρό. Η μάνα μου έλεγε ότι αποκοιμιόμουν στο έξι.'],[M,'Στο πέντε. Εγώ σε κρατούσα.']],null,{key:'cafe:nikos'})}}
  else stillC=0}
 /* the breath: ~2½′, then the twist wherever he is; at 3′ it does not wait for him to stand still any more (a line on screen ends
    first; a talk with someone is cut and kept, Ζ1), unless a question waits for his answer (§1: the one exception) */
 function breathTick(dt){const c=st(),r=row(),fn=TWIST[c.id];if(!fn||r.cap===0)return;
  const len=r.dur?Math.min(r.dur,breathS()):breathS(),cap=r.dur?len+30:capS();if(c.rt<len)return;   /* Ζ7: the dawn's ~2′ (shorter in tests) */
  if(c.id==='2.Α'&&S.f.k2call&&!S.f.k2callA&&c.rt<cap)return;   /* Ζ5 (SCENARIO Κ2.Σ13): «Markos»'s call, still unanswered, is asked again first */
  if(c.id==='3.Α'){if(breathS()===0)return;   /* Ζ6: tests with no breath — the decision itself leads up to the twist */
   const f=S.f;
   /* Κριτής #81: decided — the twist comes from vaultLeave (up on the cape), never over the decision's lines; only if he left the vault
      with them unheard does it come where he is */
   if(f.mk){if(S.scene!=='vault'&&!f.k3out&&ready())twist();return}
   /* the question and its intro line belong to the player: no timer cuts them (§0 Γ) */
   if(DLC&&DLC.key==='vault:markos'&&(f.mkAsked||DLC.kind==='ask'))return}
  if(ready())return twist();
  if(c.rt<cap)return;
  if(DLC&&DLC.kind==='ask')return;   // the exception
  if(DLC&&DLC.kind==='say'&&!DLC.key)return;   // a cinematic line: let it end
  if(c.id==='2.Α'&&DLC&&typeof ELECALL!=='undefined'&&ELECALL)return;   /* Ζ9ε2 — Κ2.Α: her part of the call (a minute) ends first; walked away from, it does not hold */
  if(DLC)dlAway();
  if(cuIsOpen()&&!(typeof CU!=='undefined'&&CU.act&&CU.act()))cuClose(1);
  if(typeof bagIsOpen==='function'&&bagIsOpen())bagClose();
  if(!busy&&!cuIsOpen())twist()}
 let inTwist=false;
 function twist(then){const c=st(),fn=TWIST[c.id];if(!fn||inTwist)return false;inTwist=true;try{fn(then)}finally{inTwist=false}return true}
 /* a resolution's talk has ended: into the breath; a breath of 0 s (tests) goes straight on to its twist, as before Ζ3 */
 function settle(id){reach(id);if(row().breath&&TWIST[st().id]&&row().cap!==0&&!row().dur&&breathS()===0)twist()}

 /* Kyra-Maria waves from the harbour the first time he steps out under the turning light (SCENARIO Κ1.Λ) */
 function wave(){if(k1wave||S.f.k1wave||S.scene!=='tower'||!ready())return;waveNow()}
 /* also «at once, if he looks from the window» (inside, `win`) */
 function waveNow(){k1wave=true;S.f.k1wave=1;
  say([['','Κάτω, στο λιμάνι, ανοίγει η πόρτα του καφενείου. Μια μικρή μαύρη φιγούρα κουνάει κάτι άσπρο. Μια πετσέτα.'],[M+' (από μακριά)','Άρηηη! Το φως! Το φωωως!'],[A,'Σ\' ακούω, κυρα-Μαρία. Σ\' ακούω.']],null,{key:null})}   // a cinematic: it goes on while he walks

 /* ---------- the twists ---------- */
 /* Κ1.Τ — the beam stops and goes out. In the café (Ζ8α, the scenario's main version): the beam comes in through the window and is
    held there (RND.hold: the far lantern stares, the window's sweep stands full — the room whitens), Nikos asks why — then dark (1.Τ:
    ΣΠΑΣΙΜΟ 5/4 on that line), the binoculars, the red screen in the keeper's window, «ΣΥΜΒΑΝΤΑ: 0» — told, never drawn in here. In
    the harbour, the scenario's «Εναλλακτική»: it stops on him, Maria reads the red screen from her door; on the cape / the beach it
    stops on him; inside, ΑΡΓΟΣ says what the board's power is worth (the old second half of powerUp). */
 function k1Twist(then){
  const sc=S.scene,inT=sc==='inside'||sc==='lamp',out=sc==='harbor'||sc==='tower'||sc==='beach'||sc==='rocks',fin=()=>{reach('2.Σ');if((S.scene==='harbor'||S.scene==='cafe')&&typeof render==='function'&&!busy)render();if(then)then()};   /* Ζ8α: Maria goes in from her door; the café's cycle-2 room */
  const hold=v=>{try{if(typeof RND!=='undefined'&&RND.hold)RND.hold(v)}catch(e){}};
  const dark=()=>{hold(false);go('1.Τ');S.f.k1out=1;if(typeof render==='function')render()};
  /* the light stops and stares (the clock stands, the beam held, ΚΡΑΤΗΜΑ: one held note at the same level, the goal still the
     breath's) — then out: ΣΠΑΣΙΜΟ(5/4) (enterRhythm's auto() lets the held note go), and only now the goal tells the twist */
  const stare=()=>{go('1.Τ',{quiet:1,noRender:1});S.f.beam=1;hold(true);try{SND.pulse.hold(true)}catch(e){}if(typeof render==='function')render()};
  const outNow=()=>{hold(false);S.f.beam=0;S.f.k1out=1;enterRhythm(P['1.Τ']);if(typeof render==='function')render();
   try{const g='Στόχος: '+goal();if(D.dataset.st==='idle')txt.textContent=g;else dlG.dataset.g=g}catch(e){}};
  if(sc==='cafe'&&!then){   // Ζ8α: the café's version — the beam through its window
   stare();   /* the twist has begun (the clock stands); the beam still burns — held, looking */
   return say([['','Η δέσμη έρχεται, όπως κάθε οκτώ δευτερόλεπτα. Περνά τη θάλασσα, το λιμάνι — και μπαίνει από το τζάμι.'],['','Και σταματά.'],
    ['','Το καφενείο ασπρίζει. Τα φλιτζάνια, τα χέρια της κυρα-Μαρίας, το πρόσωπο του Νίκου. Το φως δεν προχωρά. Κοιτάζει.'],[N,'Γιατί… γιατί σταμάτησε;']],()=>{
    outNow();
    note('Ο φάρος έσβησε μόνος του. Στο παράθυρο του γραφείου: «ΣΥΜΒΑΝΤΑ: 0».');
    say([['','Ένα δευτερόλεπτο. Δύο. Μετά σκοτάδι, από μια φορά. Σαν μάτι που κλείνει.'],[M,'Παναγία μου.'],[A,'Τα κιάλια.'],
     ['','Ο πύργος είναι μαύρος. Μόνο χαμηλά, στο παράθυρο του γραφείου, ένα κόκκινο ορθογώνιο. Μια οθόνη, γυρισμένη προς τα έξω. Σαν να θέλει να τη διαβάσουν.'],
     ['','«ΣΥΜΒΑΝΤΑ: 0».'],[A,'«Συμβάντα: μηδέν».'],[N,'Ο Αργύρης… Δεν το \'πιασε κανείς. Δεν είναι κανείς εκεί πάνω.'],[A,'Κανείς.'],
     [N,'Έρχομαι κι εγώ. Ξέρω τα—'],[M,'Εσύ κάθεσαι.'],[M,'Πήγαινε, Άρη. Ο μικρός μένει εδώ μαζί μου. Πήγαινε, παιδί μου.']],fin,{key:null})},{key:null})}   // cinematics: they go on while he walks
  if(sc==='harbor'&&!then){   // Ζ8α: the scenario's «Εναλλακτική στο λιμάνι» — on him; Maria reads the window from her door
   const MD=M+' (από την πόρτα)';stare();
   return say([['','Η δέσμη περνά πάνω από το νερό και σταματά πάνω σου. Μόνο πάνω σου. Το λιμάνι γύρω σκοτεινό.']],()=>{
    outNow();note('Ο φάρος έσβησε μόνος του. Στο παράθυρο του γραφείου: «ΣΥΜΒΑΝΤΑ: 0».');
    say([['','Ένα δευτερόλεπτο. Δύο. Μετά σκοτάδι.'],[MD,'Άρη… Στο παράθυρο του Στάθη. Κάτι κόκκινο. Γράμματα.'],[A,'Τι γράφει;'],[MD,'«Συμβάντα»… Και ένα μηδέν.'],
     [A,'Σβηστός. Πάλι. Και δεν είναι κανείς εκεί πάνω.']],fin,{key:null})},{key:null})}
  const L=out?[['','Η δέσμη περνά πάνω από το νερό — και σταματά. Πάνω σου. Μόνο πάνω σου. Γύρω σου όλα σκοτεινά.'],['','Ένα δευτερόλεπτο. Δύο. Μετά σκοτάδι, από μια φορά. Σαν μάτι που κλείνει.']]
   :inT?[['','Από το κλιμακοστάσιο, το φως της λυχνίας σταματά να γυρίζει. Μένει ακίνητο στον τοίχο. Πάνω σου.'],['','Ένα δευτερόλεπτο. Δύο. Μετά σκοτάδι, από μια φορά. Σαν μάτι που κλείνει.']]
   :[['','Η λάμψη που περνούσε κάθε οκτώ δευτερόλεπτα δεν ξανάρχεται.'],['','Μετράς. Δέκα. Είκοσι. Τίποτα.']];
  if(sc==='tower')L.push(['','Χαμηλά στον πύργο, στο παράθυρο του γραφείου, ανάβει ένα κόκκινο ορθογώνιο. Μια οθόνη, γυρισμένη προς τα έξω: «ΣΥΜΒΑΝΤΑ: 0».']);
  if(inT)L.push(['','Η οθόνη του γκρι κουτιού γυρίζει μόνη της προς το παράθυρο. Κόκκινη τώρα. «ΣΥΜΒΑΝΤΑ: 0».'],['ΑΡΓΟΣ','Τροφοδοσία: αποκαταστάθηκε. Φακός: υπό τον έλεγχό μου. Το ρεύμα δεν είναι φως, Άρη.'],[A,'Τότε θ\' ανέβω. Και θα τ\' ανάψω με τα χέρια μου.']);
  else L.push([A,'Σβηστός. Πάλι. Και δεν είναι κανείς εκεί πάνω.']);
  note(inT?'Ο πίνακας δίνει ρεύμα — αλλά ο ΑΡΓΟΣ κρατά τον φακό, ψηλά. Πρέπει να ανέβω στη λυχνία.':'Ο φάρος άναψε — και έσβησε μόνος του. Κανείς δεν τον άγγιξε. Κάτι ψηλά κρατά το φως.');
  if(out||inT){stare();return say([L[0]],()=>{outNow();say(L.slice(1),fin,{key:null})},{key:null})}   // it stops on him, stares — then out
  dark();say(L,fin,{key:null})}   // a cinematic (never kept at the console: the night must move on)
 /* Ζ5 — Κ2.Τ: Stathis's voice from the lighthouse's number, wherever he is (js/story.js stCall: in the café (Ζ8α) Maria answers;
    elsewhere his phone). The pulse stays at 52 while the «voice» speaks — the ΔΙΠΛΑΣΙΑΣΜΟΣ + ΜΗΧΑΝΙΚΟ comes at «Ξεκουράσου» (stRest
    → CYC.rhythm('2.Τ')); then the screen (reveal) → 3.Σ */
 function k2Twist(){go('2.Τ',{quiet:1});stCall()}

 /* ---------- hooks from js/story.js ---------- */
 const hook={
  /* the switches: the lamp lights from the board (Κ1.Λ); then the breath */
  /* Ζ4 (review): 1.Λ lasts until he reaches the harbour (cafe() → 1.Α), or ~90″ of real time (K1L) wherever he is — the breath's
     ≤3′ counts from there. Tests that play with no breath (__FAROS_BREATH = 0) still go straight on, as before Ζ3. */
  power(lines,done){reach('1.Λ');if(!S.f.k1lit){S.f.k1lit=1;E(0,0,1,'Ξανάναψες τον φάρο.')}if(typeof render==='function')render();say(lines,()=>{if(done)done();if(breathS()===0)settle('1.Α')})},
  /* the stair taken during the breath: the twist now, then up */
  stairs(up){if(is('1.Λ','1.Α')&&!S.f.lit){if(is('1.Λ'))reach('1.Α');return twist(up)}return false},
  lit(){reach('4.Λ')},   /* Ζ7: the lamp lit by hand is the night's last light (Κ4.Λ) */
  /* Ζ5 — Κ2.Λ answered and told: 2.Λ waits for the harbour (or ~40″, k2), then the breath; a breath of 0 s (tests): the call at once */
  decided(){reach('2.Λ');if(breathS()===0){reach('2.Α');return twist()}},
  call(){if(is('2.Α'))go('2.Τ');else reach('2.Τ')},
  vitals(){reach('3.Σ')},
  markos(){reach('3.Λ')},
  talk(){reach('3.Α')},
  report(){reach('5.Κ')}
 };
 /* after a load: a resolution or twist whose talk was cut by the save moves on; the light, the rhythm */
 function resume(){if(!has())return;const c=st();lastF=0;k1wave=!!S.f.k1wave;stillC=0;try{RND.hold(false);SND.pulse.hold(false)}catch(e){}
  if(c.id==='0.Π0'&&typeof homeResume==='function')homeResume();   // Ζ11α: a save made at home goes on at home
  else if(c.id==='1.Λ')go('1.Α',{quiet:1});
  else if(c.id==='1.Τ'){S.f.beam=0;S.f.k1out=1;go('2.Σ',{quiet:1})}   /* a save made while the beam was held: it has gone out */
  else if(c.id==='3.Λ')go('3.Α',{quiet:1});
  else if(c.id==='3.Τ'&&typeof k3Done==='function')k3Done();   /* Ζ6: a save in the middle of Κ3.Τ — its flags, then the last search */
  else if(c.id==='3.Τ')go('4.Σ',{quiet:1});
  /* Ζ7: a save in the last light — down already: the dawn; a save in the dawn before its talk began: the talk again; the report and
     the conscience come back by themselves in 5.Κ (k4) */
  else if(c.id==='4.Λ'&&S.scene!=='lamp'&&typeof dawnGo==='function')setTimeout(()=>{if(is('4.Λ')&&!busy)dawnGo()},0);
  else if(c.id==='4.Α'&&!S.f.dawnT&&typeof dawnArrive==='function')setTimeout(()=>{if(is('4.Α')&&!busy)dawnArrive()},0);
  if(S.f.k4end&&!S.f.rep)S.f.repAsked=0;if(S.f.rep&&!S.f.verdict)S.f.reckon=0;still5=0;dq=0;dr=0;k4sc=null;
  /* Ζ6: decided about Markos but the twist not come yet (a save in the decision's lines): up the ladder, the twist */
  if(st().id==='3.Α'&&S.f.mk&&!S.f.k3out&&!S.f.lit)setTimeout(()=>{if(!is('3.Α')||busy||S.f.k3out)return;if(S.scene==='vault'&&typeof vaultLeave==='function')vaultLeave();else if(typeof k3Twist==='function')k3Twist()},0);
  k2sc=null;k2t=0;
  /* Ζ5: a save made in the middle of the twist — the voice again, or the screen that waited */
  if(st().id==='2.Τ'&&!S.f.vitals)setTimeout(()=>{if(!is('2.Τ')||S.f.vitals||busy)return;if(!S.f.stCall&&typeof stCall==='function')stCall();else if(S.scene!=='cafe'&&typeof reveal==='function')reveal()},0);   /* Ζ8α: in the café the screen waits for the door (k2) */
  if(typeof SND!=='undefined'&&SND.pulse)try{SND.pulse.auto()}catch(e){}
  paint()}
 function reset(id){id=P[id]?id:'0.Π';S.cyc={id,t0:S.t,rt:0,bt:0};k1wave=false;stillC=0;stillM=0;still5=0;dq=0;dr=0;k4sc=null;k2sc=null;k2t=0;try{RND.hold(false)}catch(e){}lastF=0;LOG.length=0;enterRhythm(P[id]);paint()}   // Ζ11α: a night may begin at home (0.Π0)
 function state(){if(!has())return null;const c=st(),r=row();
  return {id:c.id,c:+c.id[0],ph:c.id.slice(2),sub:c.sub||null,t0:c.t0,rt:Math.round(c.rt*10)/10,rate:rate(),rain:Math.round(rain()*1000)/1000,light:light(),beam:!!S.f.beam,
   whispers:wh(),deadline:dlOn(),breath:!!r.breath,breathS:breathS(),cap:capS(),goal:goal(),want:want(),progT:Math.round(progT()*100)/100,log:LOG.slice()}}
 function goal(){if(!has())return '';if(st().id==='1.Τ'&&S.f.beam&&!S.f.k1out)return P['1.Α'].goal();   /* Ζ4: the held beam — the twist is not told before it is dark */
  const g=row().goal;return typeof g==='function'?g():g}
 const wh=()=>has()?row().wh:0;
 /* the whispers' cadence (s of stillness until the next one): it follows the pulse's density (§9.6) — none outside a search */
 function gap(){const R=Math.random(),d=want()?want().den:1;return Math.round([0,26,18,13,9][d]+R*[0,12,10,7,5][d])}
 window.__FAROS_CYC=()=>state();
 /* Ζ5: a phase's entry rhythm at a moment inside it (Κ2.Τ: the ΔΙΠΛΑΣΙΑΣΜΟΣ at «Ξεκουράσου») */
 function rhythm(id){if(P[id])enterRhythm(P[id])}
 return {go,reach,is,breath,moved,rate,clampT,deadline,rain,light,want,goal,gap,wh,frame,resume,reset,state,hook,twist,settle,paint,progT,progRt,progB,rhythm,reckonNow,
  waveNow,id:()=>has()?st().id:null,P,ORDER,BREATH,CAP};
})();

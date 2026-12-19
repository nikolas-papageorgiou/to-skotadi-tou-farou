/* Το Σκοτάδι του Φάρου — ΣΤ5: the rhythm of dread, the clock's fairness and the second-level hints (classic script; shares the
   global scope with the other js/ files; loaded after js/puzzle.js, before js/menu.js). Exposes TNS.
   The night's curve: quiet (02:10, the harbour) → unease (ΑΡΓΟΣ's log; a voice message in a voice Aris knows, that is not his
   commander's) → dread (steps behind him that stop when he stops; the screen that measures *him*) → peak (03:25: the lantern
   gutters, the boat's engine heard for the first time, the last fifteen minutes) → release (the lamp; the music already turns to
   the major third in js/audio.js) → the vault's own dread and the judgement (unchanged).
   Beats (TNS.idle, called from idle()'s microtask in js/engine.js, so a beat never cuts into a dialogue, a close-up, a walk or an
   overlay): each fires once (S.f.tb, saved), before the lamp is lit and before 03:40, only on its own condition of time *and*
   story (a beat about ΑΡΓΟΣ needs his log to have been seen), one per idle. They are ordinary dialogue: a click, a tap, Enter or
   Space moves them on, nothing in them is a choice and none costs a minute. Non-blocking ones (TNS.tick): a whisper at 03:33.
   The whispers (engine setInterval → TNS.gap/near): rarer in the quiet first minutes, then closer — brighter and less far behind
   (Ζ2: never louder), the words leaning in (#wh --wn) — and more often as 03:40 nears. Ζ2: no beat here changes a level — each
   calls a rhythm code through SND.moment (js/audio.js RHY: 'argos' → ΜΗΧΑΝΙΚΟ 7/8, 'threat' → ΚΟΨΙΜΟ, 'beat' → one more heartbeat). The clock (engine clock()) gets .crit in the last 7′.
   Reduced motion (RMOT): the lantern's gutter becomes one slow dim instead of two dips; never more than 3 flashes a second.
   Difficulty (Syberia: no hint button): a second look at something already seen is free (TNS.costs — first activations and every
   use of an item still cost their minute; scene changes cost 3′ in js/engine.js goto()), and once the same goal has stood for
   14 game minutes or 12 actions the «Σημειώσεις» show a plainer second thought (TNS.hint), announced once on the status line. */
/* Ζ3 — rebound to the cycles (docs/SCENARIO.md §9.6; js/cycle.js): the beats no longer fall by the clock but in their phase —
   `steps` in the last third of 1.Σ (Κ1.Σ13), `voice` in the first half of 2.Σ (Κ2.Σ4), `knows` in the last third of 2.Σ (Κ2.Σ14),
   `engine` at 03:25 and the 03:33 whisper in the search that carries the real deadline (Κ4.Σ5, 4.Σ), «the last
   third» measured on the clock towards the phase's soft limit (CYC.progB). The whispers only in a search, never in a breath, at one
   level always; their cadence follows the pulse's density (CYC.gap). `.hot` / `.crit` only in the deadline search (js/engine.js
   clock()). Nothing here is random in time any more except the whispers' small spread. TNS.phase() is the cycle's phase id. */
const TNS=(()=>{
 const tb=()=>{if(!S.f.tb||typeof S.f.tb!=='object')S.f.tb={};return S.f.tb};
 const out=k=>k==='harbor'||k==='tower'||k==='beach'||k==='rocks';   // Ζ8β
 const clamp=x=>Math.max(0,Math.min(1,x));
 const thou=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
 const ST=()=>document.getElementById('stage');
 let fired=[];   // this page's beats in order (for the tests: TNS.state())
 /* 0 until 02:45, 1 at 03:40; 0 once the lamp is lit or the boat has hit */
 function near(){if(!S||!S.f||S.f.lit||S.f.late||!CYC.deadline())return 0;return clamp(CYC.progT())}   // Ζ3: only the deadline search leans in
 function phase(){return S&&S.f?CYC.id():'0.Π'}
 /* the whispers' cadence (seconds of idle until the next one) */
 function gap(){if(!S||!S.f)return 26+Math.floor(Math.random()*12);return CYC.gap()}   // Ζ3: the pulse's density sets the cadence
 function ready(){return !!(S&&S.f&&started&&!busy&&!moving&&!S.f.lit&&!S.f.late&&(!S.f.argos||CYC.deadline())&&!cuIsOpen()&&!document.querySelector('.ov.show')   /* Ζ7: the decision about ΑΡΓΟΣ is cycle 2's; the engine beat is cycle 4's */
  &&!document.getElementById('start').classList.contains('show')&&!ST().classList.contains('dark')&&!ST().classList.contains('judge'))}
 /* the lantern gutters (or, under reduced motion, the scene dims once): CSS #stage.tflick / html.rm, ≤ 2 dips in 1.2 s */
 function gutter(){const s=ST();s.classList.remove('tflick');void s.offsetWidth;s.classList.add('tflick');setTimeout(()=>s.classList.remove('tflick'),1700)}
 const snd=f=>{try{f()}catch(e){}};

 /* ---------- the beats ---------- */
 function bVoice(){   // unease: the harbour master's voice, too calm, too exact — ΑΡΓΟΣ already speaks in other people's voices (Ζ9δ1: Βλάχου)
  /* Ζ9δ1 (SCENARIO Κ2.Σ4): «Βλάχου» on the voicemail is ΑΡΓΟΣ — the 4th slot 'fake' gives it a phone for a portrait and, in js/audio.js,
     her voice that slides to metal; the line marked 'tell' («Συμβάντα: μηδέν.») goes over to his own tempo and timbre at the same level.
     The tells for the attentive player: «παιδί μου» (she never says it), not one «Λοιπόν», a minute given without being asked (she
     asks for hours, she does not hand them out), his «Συμβάντα: μηδέν» and «Εμείς προσέχουμε». Aris reads them fully only if he heard
     the real one in the café (S.f.vla, Κ1.Α); the real one says it was not her at the dawn (js/story.js report, S.f.vlaOut). */
  const f=S.f,VF='Βλάχου';
  snd(()=>sfx('vibrate',{n:2}));snd(()=>SND.moment('argos'));
  note('Φωνητικό «από το Λιμεναρχείο», με τη φωνή της Βλάχου: «παιδί μου», «συμβάντα: μηδέν», «Εμείς προσέχουμε». Κάτω από τη φωνή, το βουητό του ΑΡΓΟΥ.');
  if(f.vla)f.vlaTell=1;
  say([['','Το κινητό δονείται στην τσέπη σου. Ένα φωνητικό μήνυμα, από τον αριθμό της βάρδιας του Λιμεναρχείου.'],
   ['','Η φωνή της κυρίας Βλάχου. Ήρεμη. Πολύ ήρεμη:'],
   [VF,'Άρη, παιδί μου. Μας ενημέρωσε το σύστημα του φάρου: όλα λειτουργούν κανονικά.','','fake'],
   [VF,'Η βλάβη αποκαταστάθηκε στις 02:31. Συμβάντα: μηδέν.','tell','fake'],
   [VF,'Γύρνα πίσω και ξεκουράσου. Εμείς προσέχουμε.','','fake'],
   ...(f.vla?[[A,'Η Βλάχου δεν λέει «παιδί μου». Σε κανέναν.'],[A,'Ούτε ένα «λοιπόν».'],[A,'Κι εκείνη ζητάει ώρες. Δεν τις μοιράζει. Στο λεπτό, μάλιστα.']]
    :[[A,'Η Βλάχου; «Παιδί μου»; Εμένα;'],[A,'Δεν λέει έτσι. Δεν μπορεί να λέει έτσι.']]),
   (f.vla?[A,'Και της το είπα με το στόμα μου: ο φάρος άναψε από μένα. «Όλα λειτουργούν κανονικά»;']:[A,'Και δεν ξέρει ότι ανέβηκα στον κάβο.'])],   /* Ζ9α2: short thoughts, as in SCENARIO Κ2.Σ4 */
   ()=>{snd(()=>sfx('sig'));say([['','Στο τέλος του μηνύματος, κάτω από μια ανάσα που δεν είναι ανάσα, ένα βουητό. Πενήντα κύκλοι. Το ίδιο με το γκρι κουτί στον φάρο.'],
    [A,'Δεν μπορεί να κάνει κι αυτό. …Μπορεί;']])})}
 function bSteps(){   // dread: steps behind him, in his own rhythm, that stop when he stops
  let sf='stone';try{sf=SND.surfaceAt(S.scene)}catch(e){}const bx=Math.max(40,Math.min(760,hx-face*280));
  for(let i=0;i<4;i++)setTimeout(()=>snd(()=>SND.step(sf,{x:bx+face*i*22})),120+i*480);
  const L2=[['','Πίσω σου, βήματα. Στον ίδιο ρυθμό με τα δικά σου. Μόνο που εσύ σταμάτησες.'],   // Ζ4: SCENARIO Κ1.Σ13
   ['','Γυρίζεις. Ο δρόμος άδειος. Βροχή, αέρας. Τίποτ\' άλλο.']];
  if(S.scene==='harbor')L2.push(['','Η κυρα-Μαρία κοιτάζει κάπου πάνω από τον ώμο σου. Μετά κάνει τον σταυρό της, αργά, και γυρίζει στη θάλασσα.']);
  else if(S.scene==='beach')L2.push(['','Στην υγρή άμμο, τα ίχνη σου. Τα μετράς χωρίς να το θες. Είναι περισσότερα απ\' όσα έκανες.']);
  else L2.push(['','Στο σκοτάδι του κάβου, πάνω από την πόρτα της αποθήκης, ένα κόκκινο λαμπάκι ανοιγοκλείνει. Σαν να μετράει κι αυτό.']);
  L2.push([A,'Ένα. Δύο. Εντάξει. Τα δικά μου ήταν.']);
  say(L2)}
 function bKnows(){   // dread: the screen shows what it should not know — him, measured
  const pulse=100+Math.round(near()*26),steps=thou(Math.round((S.t-130)*41.3)),pr=Math.max(4,Math.min(41,Math.round((DEAD-S.t)*1.1)));
  cuOpen('argos');snd(()=>SND.moment('threat'));
  note('Ο ΑΡΓΟΣ με μετράει: σφυγμό, ανάσα, βήματα. «Ξεκουραστείτε», μου είπε — όπως στον Στάθη.');
  say([['','Η οθόνη του ΑΡΓΟΥ ανάβει μόνη της, πριν πλησιάσεις. Γράμματα που δεν τα ζήτησε κανείς:'],
   ['ΑΡΓΟΣ','Παλμός '+pulse+', Άρη. Αναπνοή: γρήγορη. Βήματα από τις 02:10: '+steps+'.','scr:ΠΑΛΜΟΣ '+pulse+' · ΑΝΑΠΝΟΗ ↑'],
   ['ΑΡΓΟΣ','Σας προτείνω να καθίσετε. Ο κύριος Στάθης καθόταν σε αυτή την καρέκλα.'],   // Ζ5: SCENARIO Κ2.Σ14
   ['ΑΡΓΟΣ','Ξεκουραστείτε, Άρη. Εγώ προσέχω.'],
   [A,'Από πού με μετράει;'],
   ['',has('photo')?'Το κινητό στην τσέπη σου είναι ζεστό. Από τότε που φωτογράφισες την οθόνη, η μπαταρία πέφτει γρήγορα. Κάτι το διαβάζει από μέσα.':'Το κινητό στην τσέπη σου είναι ζεστό. Σαν να δουλεύει κάτι μέσα του. Δεν το \'χεις αγγίξει ώρα τώρα.'],
   [A,'Τον Στάθη τον μετρούσε ώσπου να κοιμηθεί. Τώρα εμένα.']])}
 /* Ζ7 (Κριτής): the minutes that really remain until 03:40, in words */
 const MINW=['Κανένα λεπτό','Ένα λεπτό','Δύο λεπτά','Τρία λεπτά','Τέσσερα λεπτά','Πέντε λεπτά','Έξι λεπτά','Επτά λεπτά','Οκτώ λεπτά','Εννιά λεπτά','Δέκα λεπτά','Έντεκα λεπτά','Δώδεκα λεπτά',
  'Δεκατρία λεπτά','Δεκατέσσερα λεπτά','Δεκαπέντε λεπτά','Δεκαέξι λεπτά','Δεκαεπτά λεπτά','Δεκαοκτώ λεπτά','Δεκαεννιά λεπτά','Είκοσι λεπτά'];
 function minsLeft(){return MINW[Math.max(0,Math.min(20,Math.floor(DEAD-S.t)))]}
 function bEngine(){   // Κ4.Σ5 (SCENARIO §7): 03:25 — time gets a sound. The engine comes in ON the pulse's tempo (no cut, no level);
  // the lantern's flame leans, shrinks, catches again (light, not sound). Ζ7: with Nikos along, he knows the engine by its cough.
  gutter();
  note(hm(S.t)+'. Ακούγεται η μηχανή του «Αγίου Νικολάου». Έρχεται τυφλός, όπως η «Γαλήνη».');
  say([['','Από τα ανοιχτά, για πρώτη φορά καθαρά: μια μηχανή. Αργή. Σίγουρη.'],
   ['',has('lantern')&&!lanOut()?'Η φλόγα του φαναριού γέρνει, μικραίνει, ξαναπιάνει.':'Το λίγο φως γύρω σου γέρνει, μικραίνει, ξαναπιάνει.'],   // Ζ9γ2: not a dry lantern (Σ3)
   [A,minsLeft()+'. Δεν φτάνουν.'],[A,'Πρέπει να φτάσουν.'],
   ...(typeof nWith==='function'&&nWith()?[[N,'Ο «Άγιος Νικόλαος», ρε. Τον ξέρω απ\' τη μηχανή.'],[N,'«Τουκ-τουκ-τουκ». Σαν να βήχει.']]:[])])}   /* Ζ9α3β: Nikos in two breaths */
 const BEATS=[
  {id:'voice',run:bVoice,when:f=>f.argosLog&&CYC.is('2.Σ')&&CYC.progB()<.5&&S.scene!=='cave'&&S.scene!=='vault'},
  {id:'steps',run:bSteps,when:f=>f.maria&&f.metN&&CYC.is('1.Σ')&&CYC.progB()>=2/3&&out(S.scene)},
  {id:'knows',run:bKnows,when:f=>f.argosLog&&CYC.is('2.Σ')&&CYC.progB()>=2/3&&S.scene==='inside'},
  {id:'engine',run:bEngine,when:f=>f.argosLog&&CYC.deadline()&&S.t>=DEAD-15&&S.scene!=='cave'},
 ];
 /* ---------- the second-level hints ---------- */
 const GS={g:'',t:0,n:0,told:''};
 function track(){if(!S||typeof stepGoal!=='function')return;const g=stepGoal();   /* Ζ3: the step, not the phase's goal */if(g!==GS.g){GS.g=g;GS.t=S.t;GS.n=0}}
 function stuck(){track();return S.t-GS.t>=14||GS.n>=12}
 function hint2(){const f=S.f;
  if(CYC.is('0.Π0'))return '';   /* Ζ11α: at home, before the island, nothing to be stuck on (the call comes by itself) */
  if(f.rep||CYC.is('4.Α','5.Κ'))return '';   /* Ζ7: the dawn and the judgement need no hint */
  /* Ζ7 — cycle 4 (SCENARIO §7) */
  if(CYC.is('4.Σ')){
   if(typeof k4Dark==='function'&&k4Dark())return nWith()?'Η λάμπα του Νίκου έχει πετρέλαιο και καθόλου φωτιά· το φανάρι σου έχει σπίρτα στη βάση του. Διάλεξε το φανάρι και πάτα τον Νίκο. Ή γέμισε το φανάρι: το μπιτονάκι στις Αποσκευές, ή το βαρέλι ανάμεσα στον πίνακα και τη σκάλα.'
    :has('oil')?'Το φανάρι στέγνωσε στη σκάλα. Στις Αποσκευές, σύρε το μπιτονάκι πάνω στο φανάρι — ή «Χρήση με…». Ή διάλεξε το φανάρι και πάτα το βαρέλι, ανάμεσα στον πίνακα και τη σκάλα.':'Το φανάρι στέγνωσε στη σκάλα. Διάλεξε το φανάρι και πάτα το βαρέλι του Στάθη, ανάμεσα στον πίνακα και τη σκάλα.';   /* Ζ9γ2 (Σ3) */
   if(S.scene==='lamp'||f.k4up)return f.lensPin?'Στον μηχανισμό: κάθε δεύτερο παραπέτασμα ανοιχτό — η πλάκα στο στηθαίο λέει μία αναλαμπή κάθε 8″. Μετά, η μανιβέλα, τρεις φορές.':'Ο πείρος δίπλα στο γκρι κουτί θέλει κάποιον να τον κρατάει — ή κάτι να τον σφηνώσει.';
   if(!f.nFound)return f.nSeen||f.nDoubt?'Το κίτρινο φως ήταν στην παραλία, όχι στον γκρεμό. Από το λιμάνι, ο δρόμος αριστερά.':'Από τον κάβο, πήγαινε στο κάγκελο δεξιά και κοίτα προς την παραλία. Ή άκου ξανά το μήνυμα στις Αποσκευές.';
   if(!f.prom)return 'Ο Νίκος περιμένει μια απάντηση.';
   return 'Η σκάλα της λυχνίας είναι δεξιά, μέσα στον φάρο.'}
  if(CYC.is('4.Λ'))return 'Η σκάλα (κάτω) είναι αριστερά, στη λυχνία.';
  if(CYC.is('4.Τ'))return f.mk==='free'||f.mk==='confess'?'Η αίθουσα Β′: από τον κάβο, η αποθήκη, η καταπακτή.':'Η αποθήκη είναι στον κάβο, δίπλα στον φάρο.';
  if(f.mk&&!f.lit)return 'Η σκάλα της λυχνίας είναι δεξιά, μέσα στον φάρο. Πάνω, η πινακίδα δίπλα στον φακό γράφει πώς πρέπει να «μιλάει» το σωστό φως.';
  if(vaultReady()){
   if(f.vaultIn)return 'Ο Μάρκος, πίσω απ\' το τζάμι. Ρώτα ό,τι θες να μάθεις. Όταν είσαι έτοιμος, πες του «Πρέπει να ανέβω».';
   if(f.hatchOpen)return 'Η καταπακτή είναι στο πάτωμα της αποθήκης, δεξιά, κάτω απ\' τα ράφια. Πάτα τη να κατέβεις.';
   if(f.hatchUps&&f.upsNo&&!has('pliersW'))return has('pliers')&&has('tape')?'Τύλιξε τις λαβές της πένσας με την ταινία: στις Αποσκευές, σύρε τη μία πάνω στην άλλη — ή «Χρήση με…».'   /* Ζ9γ2 (Σ2) */
    :has('pliers')?'Η πένσα θέλει μόνωση. Η ταινία «ΜΑΘΑΙΝΕΙ» στον τοίχο της αποθήκης — ή ένα καρούλι μονωτική στο συρτάρι κάτω από τον πίνακα του φάρου.'
    :'Για τη «Β-1», μια πένσα: στο συρτάρι κάτω από τον ηλεκτρικό πίνακα του φάρου, ή στο κιβώτιο του Παντελή στο λιμάνι. Και κάτι μονωτικό για τις λαβές.';
   if(f.hatchUps)return 'Το ντουλάπι με τις μπαταρίες είναι αριστερά, μέσα στην αποθήκη. Εκεί περνάει η γραμμή «Β-1» της κλειδαριάς.';
   if(!f.storeOpen)return '«Ο στόχος μας», είπε ο μηχανικός στον Στάθη για τον κωδικό. Τι μετράει ο ΑΡΓΟΣ, και πόσα θέλει να είναι;';
   return 'Από τον κάβο, μπες στην αποθήκη. Η καταπακτή είναι στο πάτωμα, δεξιά.'}
  if(f.lit)return '';
  /* Ζ5 — cycle 2 */
  if(f.k1out&&!f.argos){
   if(!f.argosLog)return 'Η γκρι κονσόλα δίπλα στον πίνακα, μέσα στον φάρο. Ξύπνησε. Πάτα πάνω της.';
   if(!f.storeOpen)return '«Ο στόχος μας», είπε ο μηχανικός στον Στάθη για τον κωδικό του λουκέτου. Τι μετράει ο ΑΡΓΟΣ, και πόσα θέλει να είναι;';
   if(!f.racks)return 'Μέσα στην αποθήκη, τα τρία μαύρα ράφια στη μέση. Ψάξε πού πάνε τα καλώδια.';
   if(!f.k2call)return 'Βγες από την αποθήκη. Κάποιος θέλει να σου μιλήσει.';
   return 'Στην κονσόλα του ΑΡΓΟΥ, διάλεξε «Βρήκα πού ζεις.»'}
  if(f.argos&&!f.vitals)return 'Ο φάρος γυρίζει. Κατέβα στο λιμάνι, στην πόρτα του καφενείου.';
  if(!f.cave&&lanOut())return has('oil')?'Το φανάρι στέγνωσε. Άνοιξε τις Αποσκευές και σύρε το πετρέλαιο πάνω στο φανάρι — ή «Χρήση με…».':f.unlocked?'Το φανάρι στέγνωσε. Πετρέλαιο έχει η κυρα-Μαρία στο λιμάνι, κι ο φάρος ένα βαρέλι, ανάμεσα στον ηλεκτρικό πίνακα και τη σκάλα.':'Το φανάρι στέγνωσε. Πετρέλαιο έχει η κυρα-Μαρία, για τις λάμπες της. Στο λιμάνι, στην πόρτα του καφενείου.';   /* Ζ9γ1; Ζ9γ2: first, and without the lighthouse open only Maria */
  if(f.power)return 'Η σκάλα είναι δεξιά, μέσα στον φάρο. Πάνω, η πινακίδα δίπλα στον φακό γράφει πώς πρέπει να «μιλάει» το σωστό φως.';
  if(f.fuseIn)return 'Η σειρά των διακοπτών είναι γραμμένη στο ημερολόγιο του Στάθη. Το βρίσκεις και στις Αποσκευές, στον Φάκελο.';
  if(has('fuse'))return 'Διάλεξε την ασφάλεια στις τσέπες σου και μετά πάτα τον ηλεκτρικό πίνακα, μέσα στον φάρο.';
  if(!f.maria)return 'Η κυρα-Μαρία, στο λιμάνι, κοιτάζει τη θάλασσα. Πάτα πάνω της να της μιλήσεις.';
  if(!f.unlocked)return 'Το μνημείο του λιμανιού έχει χαραγμένη μια χρονιά. Τέσσερα ψηφία — όσα ζητάει και το πληκτρολόγιο στην πόρτα του φάρου.';
  if(!f.box)return 'Μέσα στον φάρο, κοίτα τον ηλεκτρικό πίνακα. Κάτι έχουν να πουν και το ημερολόγιο του Στάθη, και η γκρι κονσόλα.';
  if(!f.cave)return has('lantern')?'Η σπηλιά στην άκρη της παραλίας είναι κατασκότεινη. Διάλεξε το φανάρι στις τσέπες σου και πάτα την είσοδό της.':'Η σπηλιά θέλει φως. Στο λιμάνι, πάνω από το κιβώτιο με τα δίχτυα, κρέμεται ένα φανάρι.';
  return 'Ο Νίκος είναι μέσα στη σπηλιά της παραλίας.'}
 function hint(){if(!S||!S.f)return '';return stuck()?hint2():''}
 function idle(){if(!S||!S.f)return;track();
  if(ready()){const d=S.f.tb||{};for(const b of BEATS){if(d[b.id])continue;let ok=false;try{ok=!!b.when(S.f)}catch(e){}
   if(ok){tb()[b.id]=1;fired.push({id:b.id,t:S.t,scene:S.scene,ph:CYC.id()});b.run();return}}}
  if(!busy&&GS.told!==GS.g&&stuck()&&hint2()){GS.told=GS.g;flash('Σημειώσεις: μια πιο καθαρή σκέψη για τον στόχο.')}}
 /* hit() asks whether this action costs its minute; counts actions for the hints */
 function costs(h){GS.n++;if(!S||!S.f||S.sel||!h)return true;const k=h.k||'look';if(k!=='look')return true;
  if(!S.f.hv||typeof S.f.hv!=='object')S.f.hv={};const key=S.scene+':'+h.id;if(S.f.hv[key])return false;S.f.hv[key]=1;return true}
 function tick(was,now){if(was<DEAD-7&&now>=DEAD-7&&!S.f.lit&&CYC.deadline())setTimeout(()=>{if(S&&!S.f.lit&&!S.f.late)whisper('Επτά λεπτά. Ακούς τη μηχανή του χωρίς να την ψάχνεις πια.')},2400)}
 function state(){return {phase:phase(),near:near(),done:Object.assign({},S&&S.f&&S.f.tb||{}),fired:fired.slice(),goal:GS.g,since:S?S.t-GS.t:0,acts:GS.n,stuck:!!(S&&stuck()),hint:hint()}}
 return {idle,tick,costs,near,gap,phase,hint,state,beats:BEATS.map(b=>b.id),reset(){fired=[];GS.g='';GS.told=''}};
})();

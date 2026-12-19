/* Το Σκοτάδι του Φάρου — story: dialogue, flags, puzzles, reckoning, endings (classic script; shares the global scope with the other js/ files)
   B5: the monument, the keypad (1887), the switchboard (Β-Γ-Α) and the ARGOS console open cinematic close-ups (js/closeup.js).
   A line may carry a 3rd slot, a cue for the ARGOS screen: 'type' (the line appears on it), 'purge' (log lines deleted),
   'shots' (camera flashes), 'blink', 'dead' (screen off), 'restore'. Flags, choices and branches are unchanged. */
const A='Άρης',M='Κυρα-Μαρία',N='Νίκος',L='Λευτέρης';
/* Ζ9δ1 (αρχή Η): Danae, Lefteris's daughter, on the telephone from the hospital of Syros (Κ2.Α, the dawn); κυρία Βλάχου, the harbour
   master, Aris's superior (Κ1.Α on the café's telephone, the report at the dawn) — and ΑΡΓΟΣ wearing her voice (Κ2.Σ4, js/tension.js:
   a line's 4th slot 'fake' = her name on a synthetic voice: a phone for a portrait, her voice sliding to metal in js/audio.js) */
const DN='Δανάη',VL='Βλάχου';
/* Ζ9δ2 (αρχή Η): Ελένη, the island's doctor — she drops Aris at the quay in the prologue (Π1, her boat and her lamp leaving: P1BOAT,
   js/art.js), calls the café from the hospital of Syros in the second breath (Κ2.Α: she gives Lefteris the news, then Aris the page of
   her notebook that the machine asked her to «correct» — S.f.eleRec, the folder's «Η σελίδα της Ελένης», js/bag.js), comes with the
   coastguard at the dawn (Κ4.Α, on the deck with her bag) and down to room Β′ (Κ4.Τ). A human voice: no synthesis, no 'fake' (that is
   Βλάχου's); dry, clinical, a joke to steady whoever listens — the opposite of ΑΡΓΟΣ's perfect sentences. */
const EL='Ελένη';
let P1BOAT=0,P1T0=0,P1GLANCE=false;   /* Ζ9ε1: P1GLANCE — the bow lamp on her face (js/art.js HB.eleBoat, js/portrait.js), the first glance */   /* Ζ10: P1T0 — when the boat's stage began (its drift, js/art.js HB.eleDrift) */   /* Π1: 1 = her boat by the quay, 2 = out on the water, 0 = gone (not saved: only the opening shows it) */
/* Ζ1: «↩ Επιστροφή» — what someone says when Aris comes back after walking away in the middle (docs/SCENARIO.md §0, §10.2); then the
   talk goes on from its first unsaid line. Things (the logbook, the wall…) have none: they simply go on. Key = '<scene>:<hotspot>'. */
function dlBack(key,rest){
 const k=String(key),sc=k.split(':')[0],f=S&&S.f||{};
 /* Ζ9δ2: walked away while the doctor was talking to him on the café's telephone (Κ2.Α) — she is still on the line */
 const nx=Array.isArray(rest)?rest.find(l=>l&&l[0]):null;
 if(sc==='cafe'&&k.endsWith(':lef')&&nx&&nx[0]===EL)return [L,'Η γιατρός. Είναι ακόμα στη γραμμή. Για σένα.'];
 /* Ζ11α: walked away from the harbour master's call at home — she is still on the line, and goes on where she stopped */
 if(k==='home:phone')return [VL,'Άρη; Μ\' ακούς; …Λοιπόν. Συνεχίζω.'];
 /* Ζ4: the scenario's own «↩» where it has one (Π2, Κ1.Σ9, Κ1.Σ11; Ζ8α: the café, Κ1.Α) */
 if((sc==='cafe'||sc==='harbor')&&f.k1lit&&!f.k1out&&k.endsWith(':maria'))return [M,'Πού πήγες; Έλα, έλα στη ζέστη. Δεν δαγκώνω.'];
 if(sc==='cafe'&&f.k1out&&k.endsWith(':nikos'))return [N,'Α, εσύ. …Τι έλεγα;'];
 if((sc==='cafe'||sc==='harbor')&&k.endsWith(':nikos'))return [N,'Α, γύρισες. Λοιπόν…'];
 if(sc==='cave'&&k.endsWith(':nikos'))return f.metN?[N,'Τι κάνεις εδώ; Ο φάρος είναι πάνω!']:[N,'Γύρισες. Πάρ\' την, ρε, την ασφάλεια. Δεν τη θέλω άλλο στα χέρια μου.'];
 if(k.endsWith(':argos')&&argosHidden())return ['ΑΡΓΟΣ','Επαναλαμβάνω: ασφάλεια αφαιρέθηκε στις 23:31. Φύλακας ανενεργός. Η διαδικασία είναι στο ημερολόγιο.'];
 /* Ζ5 (SCENARIO Κ2.Σ12, Κ2.Σ3): the captain in the café (Ζ8α), awake; ΑΡΓΟΣ's tree in cycle 2 */
 if((sc==='cafe'||sc==='harbor')&&k.endsWith(':lef'))return [L,f.lefC?'Ξαναήρθες. Για τον σάκο — αν τον βρεις, μωρέ. Μόνο αυτό.':'…Εσύ πάλι. Πού είχα μείνει;'];
 if(sc==='harbor'&&f.k1out&&k.endsWith(':nikos'))return [N,'Α, εσύ. …Τι έλεγα;'];
 if(k.endsWith(':argos')&&f.k1out&&!f.argos)return ['ΑΡΓΟΣ','Επιστρέψατε. Συνεχίζω από εκεί που μείνατε.'];
 /* Ζ6 (SCENARIO Κ3.Σ6 ↩): Markos before «Υπάρχει τρόπος» — he half thinks he imagined the man with footsteps */
 if(sc==='vault'&&k.endsWith(':markos')&&!f.mHope)return [MK,'Γύρισες. Νόμιζα ότι σε φαντάστηκα. Μου συμβαίνει, τελευταία.'];
 const B={maria:[M,f.maria?'Πάλι εσύ. Πού είχαμε μείνει…':'Έφυγες σαν τον Νίκο. Λοιπόν, πού ήμασταν…'],   /* SCENARIO Π2 ↩ — then she takes it up from what she last asked or said */nikos:[N,'Γύρισες. Άκου…'],lef:[L,'…Εσύ πάλι. Πού είχα μείνει;'],
  markos:[MK,'Πού είχαμε μείνει… Α, ναι. Σε μένα. Πάντα σε μένα καταλήγουμε.'],argos:['ΑΡΓΟΣ','Επιστρέψατε. Συνεχίζω από εκεί που μείνατε.']};
 return B[k.split(':')[1]]||null}
/* Ζ4 (SCENARIO §4): in cycle 1 ΑΡΓΟΣ hides — a polite diagnostic tool that never says «μηδέν» (the padlock's code) and stays silent in
   the store; he shows himself with the twist (S.f.k1out). Old saves / suites that set his log or the final light by hand count as after. */
function argosHidden(){const f=S&&S.f;return !!(f&&!f.k1out&&!f.argosLog&&!f.lit)}
/* Ζ3: the goal is the phase's (js/cycle.js, docs/SCENARIO.md §10.1); stepGoal() is the old step-by-step one — the hints of js/tension.js
   still follow it to know when the player is stuck */
function goal(){if(typeof CYC!=='undefined'&&S&&S.f)return CYC.goal();return stepGoal()}
function stepGoal(){
 const f=S.f;
 /* Ζ7 — cycle 4, the dawn and the judgement, step by step (the hints know when the player is stuck at each) */
 if(typeof CYC!=='undefined'&&(CYC.is('4.Σ','4.Λ','4.Α','4.Τ')||(CYC.is('5.Κ')&&f.k4end))){
  if(f.verdict)return 'Το φως γυρίζει ξανά. Περπάτα ελεύθερα ή ξεκίνα από την αρχή.';
  if(f.rep)return 'Ανέβα στον κάβο. Κάθισε λίγο.';
  if(f.k4end)return 'Η Βλάχου θέλει την αναφορά σου πριν τις εφτά.';
  if(CYC.is('4.Τ'))return f.mk==='free'||f.mk==='confess'?'Δείξε στο Λιμενικό την αίθουσα Β′.':'Η αποθήκη του κάβου σωπαίνει.';
  if(CYC.is('4.Α'))return !f.prom?'Ο Νίκος, στην πόρτα του καφενείου, περιμένει να του μιλήσεις.':!f.mk?'Η κυρα-Μαρία περιμένει μια απάντηση για τον άνθρωπο κάτω από την αποθήκη.':'Ξημέρωσε. Περίμενε με τους άλλους.';
  if(f.lit)return 'Ο φάρος λέει την αλήθεια. Κατέβα.';
  if(f.lensPin)return 'Ρύθμισε τα παραπετάσματα όπως λέει η πλάκα και γύρνα τη μανιβέλα.';
  if(f.k4up||S.scene==='lamp')return 'Ο πείρος του φρένου θέλει κάποιον να τον κρατάει — ή κάτι να τον σφηνώσει.';
  if(typeof k4Dark==='function'&&k4Dark())return 'Η σκάλα σκοτεινή, το φανάρι στεγνό. Φως για τα εκατόν δεκαέξι σκαλιά.';   // Ζ9γ2 (Σ3)
  if(f.prom)return 'Ανέβα στη λυχνία.';
  if(f.nFound)return 'Ο Νίκος περιμένει μια απάντηση.';
  return f.nSeen||f.nDoubt?'Βρες τον Νίκο στην παραλία.':'Βρες τον Νίκο.'}
 if(f.rep)return 'Το φως γυρίζει ξανά. Περπάτα ελεύθερα ή ξεκίνα από την αρχή.';
 if(f.mk&&!f.lit)return 'Ο φάρος έσβησε ξανά. Ανέβα στη λυχνία και άναψέ τον με τα χέρια σου.';   // Ζ6: after the decision, before the twist (3.Α)
 if(f.mk)return 'Η λιμενάρχισσα περιμένει την αναφορά σου.';   // Ε4: the decision is made, the report comes next
 /* Ζ5 — cycle 2 (SCENARIO §5): the console, the store, the racks, «Βρήκα πού ζεις»; then the breath and the call */
 if(f.k1out&&!f.argos&&!f.lit){
  if(!f.argosLog)return 'Η κονσόλα του ΑΡΓΟΥ, μέσα στον φάρο, ξύπνησε. Δες τι γράφει.';
  if(!f.storeOpen)return 'Ο ΑΡΓΟΣ ζει κάπου. Η αποθήκη του κάβου έχει λουκέτο — «ο στόχος μας», είπε ο μηχανικός.';
  if(!f.racks)return 'Στην αποθήκη, ψάξε πού τελειώνουν τα καλώδια των ραφιών.';
  return 'Ξέρεις πού ζει. Πες του το, στην κονσόλα — και αποφάσισε.'}
 if(f.argos&&!f.stCall&&!f.vitals&&!f.lit)return 'Ο φάρος γυρίζει ξανά. Κατέβα στο λιμάνι — η κυρα-Μαρία φτιάχνει καφέ.';
 if(vaultReady()){   // Ε4: after the call, someone breathes under the store
  if(f.vaultIn)return 'Ο Μάρκος Αλεξίου περιμένει πίσω από το τζάμι. Μίλησέ του — και αποφάσισε.';
  if(f.hatchOpen)return 'Η καταπακτή της αποθήκης είναι ανοιχτή. Κατέβα στην αίθουσα Β′.';
  if(f.hatchUps)return f.upsNo&&!has('pliersW')?'Τη «Β-1» όχι με γυμνά χέρια. Μια πένσα, με τις λαβές τυλιγμένες σε μονωτική.':'Η κλειδαριά της καταπακτής τρέφεται από το ντουλάπι των μπαταριών. Κόψ\' την από εκεί.';   // Ζ9γ2 (Σ2)
  if(!f.storeOpen)return 'Κάποιος ανασαίνει κάτω από την αποθήκη του κάβου. Άνοιξε το λουκέτο της.';
  return 'Κάποιος ανασαίνει κάτω από την αποθήκη. Βρες την καταπακτή — την «αίθουσα Β′».';
 }
 if(f.lit)return 'Το φως γυρίζει ξανά. Μία αναλαμπή κάθε οκτώ δευτερόλεπτα.';   // Ε2: lit, the report not yet written
 if(f.power&&!f.lit)return 'Ανέβα τη σκάλα στη λυχνία και ξεκλείδωσε τον φακό.';   // Ε2
 if(f.fuseIn)return 'Γύρισε τους διακόπτες του πίνακα με τη σωστή σειρά.';
 if(has('fuse'))return 'Βάλε την ασφάλεια στον ηλεκτρικό πίνακα, μέσα στον φάρο.';
 if(!f.maria)return 'Μάθε τι έγινε απόψε. Ρώτα κάποιον στο λιμάνι.';
 if(!f.unlocked)return 'Μπες στον φάρο. Ο κωδικός κρύβεται κάπου στο λιμάνι.';
 if(!f.box)return 'Βρες γιατί έσβησε ο φάρος. Ψάξε μέσα σε όλα.';
 return 'Βρες τον Νίκο. Η κυρα-Μαρία τον είδε να τρέχει προς την παραλία.';
}
/* Ε4: the vault opens once the night's choice about ΑΡΓΟΣ is made and before the report — also for an old save that stopped
   anywhere in that stretch (lit, S.f.argos set, no report yet): the hatch is the way on, the report follows the decision */
function vaultReady(){const f=S&&S.f;return !!(f&&(f.vitals||f.lit)&&f.argos&&!f.rep)}   /* Ζ5: the vault opens after Κ2.Τ (the vitals on the screen), before the lamp */
const RET={
 fix:['Πονάει, ε; Καλά κάνει.','Το είπες. Δεν φτάνει. Αλλά είναι αρχή.','Τουλάχιστον δεν κοιτάς αλλού. Αυτή τη φορά.'],
 jus:['Πάντα έχεις έναν λόγο. Οι λόγοι σου δεν έσωσαν κανέναν.','Το λες τόσο ήρεμα. Σαν να το \'χεις εξασκήσει.','Κι αν σ\' το έκανε άλλος; Θα τον δικαιολογούσες;'],   /* Ζ7: SCENARIO §8 (one smoothing) */
 den:['Ψέματα. Κοίτα τα χέρια σου. Τρέμουν.','Ό,τι δεν μετράς, δεν σε κρίνει. Έτσι δεν έγραφε κι εκείνος στον τοίχο;','Μιλάς σαν τη μηχανή. Μιλάς σαν τον άνθρωπο που την έφτιαξε.','Αρνείσαι, κι η θάλασσα ανεβαίνει λίγο ακόμα.','Πες το όσες φορές θες. Εγώ θα θυμάμαι.']
};   /* Ζ9α3β: the conscience says facts, short — two of its denials made shorter */
function whispers(){
 const f=S.f,a=['Σε βλέπουν από το νερό.','1887. Ακόμα μετράνε.','Ο φάρος δεν έσβησε μόνος του.','Ποιος περπατάει πίσω σου;','Δεν ήρθες να βοηθήσεις. Ήρθες να κριθείς.','Κάθε λεπτό που χάνεις, κάποιος το πληρώνει.','Μην κοιτάς τα βράχια.'];
 if(f.stole&&!f.confess)a.push('Πεντακόσια. Κανείς δεν είδε. Εσύ είδες.');
 if(f.lieL)a.push('Τον κοίταξες στα μάτια και είπες ψέματα.');
 if(f.prom==='harsh')a.push('Δεκατεσσάρων χρονών. Θυμάσαι το πρόσωπό του;');
 if(f.prom==='yes')a.push('Υποσχέθηκες. Πόσο κρατάει μια υπόσχεσή σου;');
 if(f.bagLeft)a.push('Η θάλασσα κράτησε τα λεφτά της Δανάης.');
 if(f.moneyM)a.push('Δεν ήταν δικά σου για να τα χαρίσεις.');
 if(f.carved&&!f.metN)a.push('Λ. Μ. Λ. Μ. Λ. Μ.');
 if(f.late)a.push('Δεκαεννιά χρονών.','Αν είχες τρέξει…');
 if(f.k1out)a.push('Σε κοίταξε. Το φως σε κοίταξε.');   // Ζ4 (SCENARIO §9.6): after Κ1.Τ
 if(S.scene==='cave')a.push('Μην κοιτάξεις έξω από το φως.');
 if(S.scene==='lamp')a.push('Από εδώ πάνω όλα μοιάζουν μικρά. Ακόμα κι εσύ.','Ο φακός σε κοιτάζει με οχτώ μάτια.');   // Ε2
 if(S.scene==='store')a.push('Τα λαμπάκια ανοιγοκλείνουν. Σαν βλέφαρα.','Οι ανεμιστήρες ανασαίνουν για εκείνον.');   // Ε1
 if(S.scene==='store'&&f.vitals)a.push('Εισπνοή. Κόμπιασμα. Εκπνοή. Δεν είναι ανεμιστήρας.');   // Ε4
 if(S.scene==='vault')a.push('Το τζάμι κρατά δύο είδωλα. Το ένα είσαι εσύ.','«Ξεκουραστείτε. Εγώ προσέχω.»','Κι εσύ θα έφτιαχνες κελί, αν φοβόσουν αρκετά.');
 if(f.mk==='leave')a.push('Δεκατρία σκαλιά. Ακούς ακόμα την ανάσα του;');
 a.push('ΑΡΓΟΣ: η παρουσία σας δεν είναι απαραίτητη.','Ήξερες πώς δουλεύει; Ή απλώς δούλευε;','Ό,τι δεν μετριέται, δεν υπάρχει.');
 if(f.walls||f.creator)a.push('«Η αλήθεια είναι θέμα χρονισμού.» — Μ.Α.','«Ό,τι δεν μετράς, δεν σε κρίνει.»','Ποιος έμαθε στη μηχανή να είναι έτσι;');
 if(f.argosLog)a.push('ΑΡΓΟΣ: Σας βλέπω, Άρη.','ΑΡΓΟΣ: 0 συμβάντα. 0 συμβάντα. 0 συμβάντα.','«Ξεκουραστείτε. Εγώ προσέχω.»');
 if(f.argosLog)a.push('Ποιος άλλος ακούει όσα λες εδώ;','«Το διορθώνουμε στην πορεία.»');
 if(f.argos==='restore')a.push('Του το έδωσες πίσω. Γιατί;');
 if(f.bribe)a.push('Διπλάσιος μισθός. Πόσο κοστίζει ένας φάρος;');
 if(f.stCall)a.push('«Παιδί μου.» Όλοι σε λένε «παιδί μου» απόψε.');   // Ζ5 (SCENARIO §9.6): after Κ2.Τ
 if(f.cliff)a.push('Η απουσία δεν είναι συμβάν.');   // Ζ7 (§9.6): after the cliff's bait
 return a;
}

/* ---------- story: harbor ---------- */
/* Ζ4 — Κ1.Σ2 the «Γαλήνη» from the quay; with the lantern, the lifebuoy's rope cut (the old dark stain is gone: §9.7.7). Ζ8β: a second
   look by the lantern no longer reaches the wheelhouse — Κ1.Σ3 lives in its own scene now (`rocks`, below); the lantern only points
   the way out along the breakwater (S.f.rocks is set there, the same note, the same lines). */
function boat(){note('Η «Γαλήνη» χτύπησε επειδή ο φάρος ήταν σβηστός.');say([['','Η «Γαλήνη» κάθεται στραβά στις Ξέρες, με την πλώρη ανοιγμένη.'],[A,'Το τιμόνι δεμένο. Ερχόταν ίσια για το λιμάνι.'],[A,'Έψαχνε το φως. Και το φως δεν ήταν εκεί.']])}
function boatLamp(){if(lanOut())return lanDead();sfx('lantern',{x:hx});const f=S.f;
 if(!f.rope){f.rope=1;note('Το σωσίβιο της «Γαλήνης» λείπει — το σχοινί του κομμένο με μαχαίρι. Ο Λευτέρης βγήκε από το καΐκι.');
  return say([['','Στο φως του φαναριού: γδαρσίματα στην κουπαστή. Η θήκη του σωσίβιου άδεια. Το σχοινί της, κομμένο.'],[A,'Κομμένο, όχι σκισμένο. Κάποιος το \'κοψε βιαστικά.'],[A,'Βγήκε. Ή τον έβγαλαν.']])}
 if(!f.rocks)return say([['','Σηκώνεις το φανάρι όσο πιο ψηλά φτάνεις. Το φως σβήνει πριν φτάσει στην τιμονιέρα της.'],[A,'Από την άκρη του κυματοθραύστη θα τη δω από κοντά.']]);   /* Ζ8β */
 say([['','Το φως του φαναριού δεν φτάνει πιο μακριά. Η «Γαλήνη» γέρνει, σαν να ακούει.']])}
/* ---------- Ζ8β — Κ1.Σ3 «Τα βράχια της Γαλήνης» (SCENARIO §4, optional; scene `rocks` in js/art.js) ----------
   Sadness for an old boat; the seed of the blind spot. Out at the end of the breakwater the waves break one after the other (the bed's
   waves come more often, never louder; the foam on the reef breaks on the pulse). The clue is the wheelhouse roof — two rusty screw
   holes where a transponder would be: S.f.rocks and its note are set in rocksSeen(), the talk's named end (Ζ1: a talk cut half-way
   leaves no flag; touched again it goes on with ↩, or plays again on a later visit). Either the boat or its roof tells it. */
const RK_G0=['','Από εδώ η «Γαλήνη» φαίνεται ολόκληρη: παλιό ξύλινο καΐκι, μπλε κι άσπρο, το όνομα γραμμένο με το χέρι.'];
const RK_ROOF=()=>[['','Στη στέγη της τιμονιέρας, εκεί που τα καινούργια σκάφη έχουν ένα γκρι κουτάκι με κεραία, δύο τρύπες από βίδες. Σκουριασμένες. Παλιές.'],
 [A,'Πομπό δεν είχε. Ούτε ποτέ.'],[A,'Δεν τη βλέπει κανένα ραντάρ. Μόνο ο φάρος τη βλέπει. Κι εκείνη τον φάρο.']];
function rocksSeen(){if(S.f.rocks)return;S.f.rocks=1;note('Η «Γαλήνη» δεν είχε πομπό AIS — μόνο δύο τρύπες από βίδες εκεί που θα ήταν.');save()}
function rocksArrive(){const f=S.f;if(f.rocksIn||busy)return;f.rocksIn=1;
 say([['','Ο κυματοθραύστης τελειώνει σε γλιστερή πέτρα. Εδώ τα κύματα σκάνε το ένα πίσω από το άλλο.'],
  ...(dawnLit()?[['','Στο φως της μέρας, η «Γαλήνη» μοιάζει μικρότερη απ\' ό,τι τη νύχτα.']]:[[A,'Εκεί είναι. Πιο κοντά δεν πάει.']])],null,{key:null})}
function rocksGalini(){const f=S.f;
 if(!f.rocks)return say([RK_G0,...RK_ROOF()],rocksSeen);
 if(dawnLit())return say(f.late?[['','Δύο καΐκια στις Ξέρες τώρα. Το ένα δίπλα στο άλλο.'],[A,'Το δεύτερο το περίμενα. Και δεν πρόλαβα.']]
  :[['','Στο φως της μέρας, η μπογιά της είναι πιο ξεθωριασμένη απ\' όσο νόμιζες. Μπλε του \'70.'],[A,'Τριάντα χρόνια χωρίς ραντάρ. Μόνο με το φως.']]);
 say([['','Η «Γαλήνη» γέρνει λίγο πιο πολύ σε κάθε κύμα. Σε λίγες μέρες η θάλασσα θα την πάρει.'],[A,'Ο Λευτέρης θα θέλει να τη δει. Πριν.']])}
function rocksRoof(){if(!S.f.rocks)return say(RK_ROOF(),rocksSeen);
 say([[A,'Δύο τρύπες από βίδες. Εκεί θα ήταν ο πομπός. Τόσο απλό.']])}
function rocksReef(){const f=S.f;
 if(dawnLit())return say(f.late?[['','Δύο καΐκια στις Ξέρες. Γύρω τους, η θάλασσα σχεδόν γαλάζια — σαν να μην ξέρει τίποτα.']]
  :[['','Στο φως της μέρας οι Ξέρες είναι απλώς πέτρες. Μαύρες, βρεγμένες, ακίνδυνες.'],[A,'Τη νύχτα δεν είναι ποτέ απλώς πέτρες.']]);
 say([['','Το κύμα σκάει άσπρο πάνω στις Ξέρες και ξαναγυρίζει μαύρο.'],[A,'Εδώ δεν φτάνει κανένα ραντάρ. Μόνο το φως. Όταν υπάρχει.']])}
function rocksFar(){say([[A,beamOn()?(dawnLit()?'Ο φάρος γυρίζει ακόμα, χλωμός μέσα στη μέρα. Κανείς δεν τον χρειάζεται τώρα. Γυρίζει.':'Γυρίζει. Κάθε οκτώ δευτερόλεπτα, το φως περνά πάνω από τη «Γαλήνη». Αργά πια.')
 :redWin()?'Σβηστός. Και χαμηλά, το κόκκινο ορθογώνιο. Το βλέπω κι από εδώ.':'Σβηστός. Από εδώ η «Γαλήνη» θα τον έβλεπε. Αν έκαιγε.']])}
function rocksTown(){say([[A,dawnLit()?'Στην προκυμαία, άνθρωποι με κουβέρτες. Από εδώ μοιάζουν με σημαδούρες.':k1Door()?'Η πόρτα του καφενείου ανοιχτή. Το φως της, κίτρινο πάνω στο νερό.':'Δυο παράθυρα αναμμένα στο χωριό. Κάποιος δεν κοιμάται.']])}
function rocksStone(){say([['',dawnLit()?'Το πρώτο φως πάνω στη βρεγμένη πέτρα. Κάτι σαν ζέστη.':'Η πέτρα γλιστράει. Ένα βήμα ακόμα, και η θάλασσα.']])}
function plaque(){cuOpen('stone',{fresh:!S.f.metN});note('Μνημείο: η Μεγάλη Θύελλα έγινε το 1887.');const L2=[['','Στην πέτρα είναι χαραγμένο:'],['','«Στους ναυτικούς της Αλκυόνης που χάθηκαν στη Μεγάλη Θύελλα. 1887.»'],['','Από κάτω, δεκαεπτά ονόματα.']];if(S.f.metN)L2.push(['','Η γραμμή κάτω από τα ονόματα είναι λεία. Σαν να μην υπήρξε ποτέ τίποτα εκεί.']);else{S.f.carved=1;L2.push(['','Κάτω από το τελευταίο όνομα, φρεσκοχαραγμένα: «Λ. Μ.» Η σκόνη της πέτρας είναι ακόμα πάνω στα γράμματα.'],[A,'Λευτέρης… Ποιος χαράζει όνομα πριν βρεθεί ο άνθρωπος;'])}if(S.f.metN)L2.push([A,'…Εντάξει. Κούραση. Μόνο κούραση.']);say(L2)}
function crate(){   /* Ζ4: Κ1.Σ1 */
 if(S.f.lantern&&crateTools()){give('pliers');S.f.pliersFrom='crate';sfx('clunk',{x:hx});render();save();   /* Ζ9γ2 (Σ2): the second source of the pliers */
  return say([['','Σηκώνεις τα βρεγμένα δίχτυα. Στον πάτο του κιβωτίου, ανάμεσα στα αγκίστρια: μια πένσα, σκουριασμένη στις λαβές.'],[A,'Του Παντελή. Θα του τη φέρω πίσω, μαζί με το φανάρι.']])}
 if(S.f.lantern)return say([['','Δίχτυα, αγκίστρια, μυρωδιά αλατιού. Τίποτα άλλο.']]);
 S.f.lantern=1;give('lantern');sfx('lantern',{x:hx});render();
 say([['','Ένα κιβώτιο με δίχτυα, του Παντελή. Από πάνω κρέμεται ένα φανάρι πετρελαίου που καίει ακόμα.'],[A,'Κάποιος το άφησε αναμμένο κι έφυγε τρέχοντας.'],[A,'Θα το δανειστώ, Παντελή. Θα σ\' το φέρω πίσω.'],
  ['','Το κουνάς. Στον πάτο του ντεπόζιτου, ένα δάχτυλο πετρέλαιο.']]);   /* Ζ9γ1: the first hint — it will not last the night */
}
/* Ζ4 — Π2: Kyra-Maria at her café's door (SCENARIO §3). What she tells is learnt once she has told it (mariaTold, named: a talk cut
   before it survives a save); then «a coffee first?» waits for the player (S.f.coffee 'later' | 'no'; ↺ on the next touch, also
   after a load). Later visits in cycle 1 have no question. */
function mariaTold(){S.f.maria=1;
 note('Ο φαροφύλακας Στάθης είναι άρρωστος· πίνει για τον πόνο.');note('Ο Νίκος, ο γιος του, έτρεξε προς την παραλία.');note('Ο μηχανικός της μηχανής έλεγε τον Στάθη «το ανθρώπινο ρίσκο».');note('Κωδικός φάρου: η χρονιά της Μεγάλης Θύελλας (στο μνημείο).');
 note('Ο Λευτέρης αγνοείται· πήγαινε στη Σύρο τα λεφτά για την εγχείρηση της κόρης του, της Δανάης.');
 mariaCoffee()}
function mariaCoffee(){
 if(S.f.coffee)return;SND.pulse.human(true,{hold:30});
 ask(M,'Θα πιεις έναν καφέ πρώτα; Δύο λεπτά είναι.',[
  {t:'«Μετά, κυρα-Μαρία. Όταν ανάψει.»',fn(){S.f.coffee='later';say([[M,'Μετά, λοιπόν. Θα σ\' τον κρατάω.']])}},
  {t:'«Δεν προλαβαίνω.»',fn(){S.f.coffee='no';say([[M,'Κανείς δεν προλαβαίνει. Γι\' αυτό τους φτιάχνω. Άντε, πήγαινε.']])}}
 ],null,{redo:'mariaCoffee',reT:'Ο καφές, παιδί μου. Ναι ή όχι; Δεν θα σε ρωτάω ως το πρωί.'});
}
function mariaTalk(){
 const f=S.f;
 if(elePenMaria())return;   /* Ζ9ε1: the doctor's pen, if he never had it from her hand */
 if(!f.maria){SND.pulse.human(true,{hold:60});   /* Π2: ΑΝΘΡΩΠΙΝΟ while she speaks */
  /* Ζ9α1: the same facts, said the way she talks — short, broken by what she remembers, her «παιδί μου», «άκου» */
  return say([[M,f.eleCall?'Εσύ είσαι ο «της πόλης»; …Α. Απ\' το Λιμεναρχείο θα \'σαι.':'Ποιος είναι; …Α. Εσύ θα \'σαι απ\' το Λιμεναρχείο.'],   /* Ζ9ε1: she heard the doctor call it from the boat */[A,'Ο Άρης. Ήρθα με τη βάρκα της γιατρού.'],[M,'Με τη βάρκα που πήρε τον Στάθη. Τον είδες;'],
   [A,'Στην αποβάθρα, στη Σύρο. Τον κατέβαζαν με φορείο. Μου έπιασε το μανίκι.'],[M,'Τι σου \'πε;'],[A,'«Ο φάρος». Μόνο αυτό. Δύο φορές.'],['','Κάνει τον σταυρό της χωρίς να το σκεφτεί.'],
   [M,'Έσβησε λίγο μετά τις έντεκα. Και σε μισή ώρα… ο γδούπος.'],[M,'Από δω τον ακούσαμε, παιδί μου. Σαν πόρτα που κλείνει μέσα στη θάλασσα.'],[A,'Η «Γαλήνη».'],
   [M,'Του Λευτέρη. Δεν τον βρήκαμε ακόμα.'],[M,'Πήγαινε στη Σύρο, για τη μικρή του. Τη Δανάη. Θα της ανοίξουν την καρδούλα, Άρη. Εννιά χρονών.'],
   [M,'Τα λεφτά τα κουβαλούσε πάνω του. Όλο το χωριό έβαλε. Κι εγώ.'],
   [M,'Κι ο Στάθης… άρρωστος είναι. Τα φάρμακα δεν του φτάνουν. Πίνει, για να μην πονάει.'],[M,'Στις δώδεκα και κάτι τον βρήκαμε στο γραφείο. Έκαιγε στον πυρετό. Ούτε μας γνώριζε.'],
   [M,'Κι από τον Ιούνιο, που του φέρανε εκείνο το κουτί απ\' την Αθήνα, δεν ανεβαίνει πια πάνω. «Τα ξέρει όλα μόνο του», μου λέει.'],[M,'Μόνο του! Άκου κουβέντα.'],[A,'Ποιο κουτί;'],
   [M,'Μια μηχανή. Γκρίζα. Την έφερε ένας με γυαλάκια — ούτε καφέ δεν ήπιε, να ξέρεις.'],[M,'Νούμερα, παρουσιάσεις… Και τον Στάθη, μπροστά του, τον έλεγε «το ανθρώπινο ρίσκο».'],
   [A,'Ρίσκο.'],[M,'Έτσι. Σαν να \'λεγε «ο καιρός».'],
   [M,'Κι ο μικρός… ο Νίκος. Μόλις ακούστηκε ο γδούπος, έτρεξε κατά την παραλία.'],[M,'Του φώναξα. Τίποτα. Από τότε, τίποτα.'],[A,'Πώς μπαίνω στον φάρο;'],
   [M,'Με κωδικό. Ο Στάθης ξεχνάει και τ\' όνομά του — τη χρονιά της Θύελλας όμως όχι. Τη βάζει παντού.'],[M,'Είναι γραμμένη στο μνημείο. Να, εκεί δίπλα.']],mariaTold);
 }
 if(!f.coffee&&!f.k1lit){DLRE=true;try{return mariaCoffee()}finally{DLRE=false}}   /* her question was left unanswered */
 if(lanOut()&&lanGate())return mariaOil();   /* Ζ9γ1: the lantern died at the cave — her tin */
 if(f.k1lit&&!f.k1out&&CYC.is('1.Λ','1.Α'))return cafeMaria();   /* Ζ8α: the breath — in the café (at her door she calls him in) */
 if(f.moneyM&&!f.mGot){f.mGot=1;return say([[A,'Κυρα-Μαρία, πάρε αυτά. Για τα φάρμακα του Στάθη.'],[M,'Παιδί μου… τόσα λεφτά; Από πού;'],[A,'Μη ρωτάς.'],[M,'…Ο Θεός να σ\' έχει καλά. Δεν ξέρεις τι κάνεις για εκείνον.']])}
 if(CYC.is('4.Α','4.Τ','5.Κ'))return mariaDawn();   /* Ζ7: the dawn (SCENARIO Κ4.Α–Κ4.Τ, Κ.1) — Ζ9ε3: before «Το φως!», which made the dawn's questions unreachable by her touch after a load without its mark */
 if(f.lit)return say([[M,'Το φως! Ξανάναψε! Ο Θεός να σ\' έχει καλά, παιδί μου.']]);
 if(f.k3out&&!f.lit&&!f.mK4&&!f.nFound){f.mK4=1;return say([[M,'Τι κάθεσαι εδώ; Ο μικρός, Άρη! Η παραλία! Κι ο φάρος!'],[M,'Τρέχα. Εγώ θα κάθομαι εδώ και θα μετράω.']])}   /* Ζ6: after Κ3.Τ, before Nikos is found */
 if(S.t>=DEAD-32&&CYC.deadline()){   /* ΣΤ5 (Ζ5: only in the deadline search): as 03:40 nears, Maria counts with him — and the next boat gets its people */
  if(f.mUrg)return say([[M,'Μετράω, παιδί μου. Μη στέκεσαι εδώ μαζί μου. Τρέχα.']]);
  f.mUrg=1;return say([[M,'Ακούς; Τίποτα ακόμα. Σε λίγο θα ακούγεται.'],[M,'Ο «Άγιος Νικόλαος» γυρίζει κάθε νύχτα τέτοια ώρα. Τρεις ψυχές έχει μέσα. Ο μικρός του Γιάννη είναι δεκαεννιά χρονών.'],[M,'Άναψέ το, παιδί μου. Εγώ θα κάθομαι εδώ και θα μετράω.']])}
 if(f.k1out)return mariaK2();   /* Ζ5: cycle 2 — Ζ8α: in the café (SCENARIO Γ.1, Κ2.Α) */
 if(has('lantern')&&lanGate()&&!f.mLan&&!has('oil')){f.mLan=1;return say([[M,'Του Παντελή το φανάρι; Κοίτα να \'χει πετρέλαιο. Ποτέ δεν το γεμίζει ως πάνω.'],[M,'Αν σου σβήσει, έλα σε μένα. Έχω για τις λάμπες μου.']])}   /* Ζ9γ1: a hint before it dies */
 if(f.metN)return say([[M,'Τον βρήκες; Τον μικρό; …Δόξα σοι ο Θεός. Καλό παιδί. Μόνο που φοβάται — για τον πατέρα του φοβάται.']]);
 say([[M,'Η θάλασσα παίρνει πάντα κάτι. Απόψε δεν πήρε ακόμα αρκετά, φαίνεται.'],[M,'Η χρονιά, στο μνημείο. Δεκαεπτά ονόματα από κάτω. Ο τρίτος είναι ο προπάππους μου.']]);
}
/* Ζ4 — Π3: far down the beach path, a small figure with something yellow on its shoulders stops, looks, is gone (S.f.sawN). On the way to
   the beach (the exit) or at 02:14 in the harbour (js/cycle.js). A cinematic: it never holds him; the exit goes on after it. */
let P3FIG=false;
function sawN(then){
 S.f.sawN=1;P3FIG=true;render();
 say([['','Μακριά, στο μονοπάτι της παραλίας, μια μικρή φιγούρα με κάτι κίτρινο στους ώμους. Σταματά. Σε κοιτάζει. Χάνεται πίσω από τα βράχια.'],
  [M,'Νίκο! Νίκοοο!…'],[M,'Τίποτα. Ίδιος ο πατέρας του, μικρός. Όταν φοβόταν, έτρεχε. Ποτέ προς τα σπίτια.'],[A,'Κίτρινο. Σωσίβιο.']],
  ()=>{P3FIG=false;if(S.scene==='harbor')render();if(then)then()},{key:null});
 setTimeout(()=>{if(P3FIG){P3FIG=false;if(S&&S.scene==='harbor'&&!busy)render()}},RM.matches?0:4200);   /* he is gone behind the rocks */
}
function toBeachGo(){if(!JUMP&&!S.f.sawN&&!S.f.metN&&!S.f.k1lit)return sawN(()=>goto('beach',690,458));goto('beach',690,458)}   /* a double-click jump goes at once (Π3 can still come at 02:14) */

/* ---------- Ζ8α — Κ1.Α «Το καφενείο» (docs/SCENARIO.md §4, §10.9): the breath INSIDE kyra-Maria's café (scene `cafe`) ----------
   Arriving in the harbour under the turning light, Maria calls him in from her open door (cafeCall, once; touching her there takes him
   in); going in starts the breath (js/cycle.js cafe() → 1.Α, cafeArrive). A walk away — even out of the door — ends a talk at once and
   the next touch of Maria / Nikos picks it up with its «↩»; the coffee is on the marble table, the binoculars on the sill; «will you
   stay?» waits (S.f.stay). Once its talk has been had, walking out of the café brings the twist where he arrives (Κ1.Τ). */
function cafeCall(){S.f.cafeCall=1;
 say([[M+' (από την πόρτα)',S.f.coffee==='no'?'Άρη! Το φως! Έλα μέσα — κι ας μην προλαβαίνεις. Φτιάχνω καφέ.':'Άρη! Το φως! Έλα, έλα μέσα — σου κράτησα τον καφέ.']],null,{key:null})}   // a call: it never holds him
function cafeArrive(){S.f.cafeIn=1;render();
 say([[M,'Έλα, έλα μέσα. Και βγάλε αυτά τα παπούτσια, μου γέμισες το πάτωμα θάλασσα.'],[A,'Δεν έχω άλλα.'],[M,'Φαίνεται. Μ\' αυτά ανέβηκες στον κάβο; Της πόλης είσαι, παιδί μου.'],
  /* Ζ9ε2 — Κ1.Α (SCENARIO §13): her tease, before the food; Maria's breath — her pulse is not heard here (a thought, not a presence) */
  ...(S.f.eleCall?[[M,'Η γιατρός είπε να σε ταΐσω. Δεν το λέει για όλους, να ξέρεις.','eleOff'],[A,'…Από τη βάρκα σ\' το φώναξε.'],
    [M,'Άκου να δεις… Τον Λευτέρη, πέρσι, με το σπασμένο χέρι, «δώσ\' του ένα νερό» είπε. Νερό.'],['','Σου βάζει ένα πιάτο. Δύο κομμάτια ψωμί. Ύστερα ένα τρίτο.']]
   :[[M,'Η γιατρός, φεύγοντας, μου φώναξε να σε ταΐσω. Εσύ είχες κιόλας φύγει. Της πόλης.','eleOff']]),
  ['','Δίπλα στη σόμπα, τυλιγμένος σε μια κουβέρτα, ο Νίκος. Έτρεξε ως εδώ μόλις είδε το φως.'],
  [N,'Του Πειραιά είναι. Φαίνεται απ\' το πώς περπατάει. Σαν να \'χει πεζοδρόμιο από κάτω.'],[A,'Ευχαριστώ, Νίκο.'],[N,'Τίποτα.'],[A,'Ο Λευτέρης;'],
  [M,'Κατέβηκαν ο Παντελής κι ο Σωτήρης, με μια πόρτα για φορείο. Θα τον φέρουν εδώ, στη ζέστη.'],[M,'Βάρκα απ\' τη Σύρο, μ\' αυτόν τον καιρό, δεν βγαίνει πριν φέξει.'],
  [N,'Του \'βαλα το σωσίβιο μαξιλάρι. Είναι μαλακό. …Κάπως.']],cafeIn,{key:'cafe:maria'})}
function cafeIn(){S.f.cafe=1;note('Ο φάρος γυρίζει. Η κυρα-Μαρία μου κράτησε καφέ· ο Νίκος είναι μαζί της, στο καφενείο, δίπλα στη σόμπα.');
 if(!S.f.vlaK1&&S.scene==='cafe'&&typeof CYC!=='undefined'&&CYC.is('1.Α'))vlaK1()}
/* Ζ9δ1 — Κ1.Α: the harbour master on the café's black telephone (once, in the breath). Her own voice: «Λοιπόν», hours, papers — and
   «0 συμβάντα» as a plaque over her desk; never «παιδί μου». A call: walked away from, it goes on (a cinematic, like Maria's calls);
   missed by leaving the café, she is heard at the dawn anyway (report) and Aris's reading of the fake voice (Κ2.Σ4) is the shorter one. */
function vlaK1(){S.f.vlaK1=1;
 say([['','Χτυπάει το τηλέφωνο του καφενείου. Η κυρα-Μαρία σκουπίζει τα χέρια στην ποδιά πριν το σηκώσει.','ring'],
  [M,'Ναι;… Ναι, κυρία Βλάχου. Εδώ είναι. Βρεγμένος, αλλά εδώ.'],[M,'Η λιμενάρχισσα. Σε παίρνει στο κινητό, λέει, και δεν το σηκώνεις.'],[A,'Στον κάβο δεν πιάνει.'],
  [VL,'Λοιπόν. Άρη. Ο φάρος;'],[A,'Άναψε. Πριν λίγο.'],[VL,'«Πριν λίγο» δεν είναι ώρα. Ώρες, Άρη. Τι ώρα έσβησε, τι ώρα άναψε.'],
  [A,'Έσβησε στις έντεκα και δέκα. Άναψε…'],[A,'…Δεν κοίταξα.'],[VL,'Την άλλη φορά κοίτα. Τα χαρτιά γράφονται με ώρες, όχι με «πριν λίγο».'],
  [VL,'Ο Λευτέρης;'],[A,'Ζωντανός. Χτυπημένος στο κεφάλι. Τον φέρνουν εδώ.'],[VL,'…Καλά. Αυτό μετράει.'],
  [VL,'Τρία χρόνια το νησί σου δεν έγραψε ούτε ένα συμβάν. Μου \'καναν και πλακέτα. Την έχω πάνω απ\' το γραφείο.'],
  [VL,'Απόψε καΐκι στα βράχια. Η Αθήνα θα ρωτήσει «γιατί». Πάντα «γιατί». Ποτέ «πώς είστε».'],[A,'Πώς είστε;'],
  [VL,'Ξύπνια. Λοιπόν. Γραπτώς, το πρωί. Με ώρες.'],[VL,'…Και στέγνωσε, Άρη.'],['','Κλείνει πριν προλάβεις να πεις καληνύχτα.'],
  [M,'Αυστηρή γυναίκα.'],[A,'Αυστηρή.'],[M,'Τον Μάρτη μού έστειλε σωσίβια για τη βάρκα. Μόνη της. Χωρίς χαρτί.']],vlaMet,{key:null})}
/* Ζ9δ2: Danae's photo on the café's wall by the phone, the village's jar under it — before and after she has spoken */
function cafeDanai(){const f=S.f;cuOpen('danai');   /* Ζ10: the photo in a close-up (js/closeup.js danaiArt); it closes with its lines, or with any tap outside it */
 if(!f.danai)return say([['','Ένα κορίτσι με κοτσιδάκια κι ένα μπρούντζινο αστεράκι στα μαλλιά. Γελάει σε κάποιον που δεν φαίνεται.'],['','Από κάτω, ένα βάζο με κέρματα και διπλωμένα χαρτονομίσματα: «ΓΙΑ ΤΗ ΔΑΝΑΗ».'],
  [A,'Όλο το χωριό έβαλε.'],...(f.maria?[[A,'Κι η κυρα-Μαρία.']]:[])]);
 say([['','Η Δανάη, στον τοίχο, με το αστεράκι στα μαλλιά. Το βάζο από κάτω.'],[A,f.danaiP==='prom'?'Ως το πρωί. Της το υποσχέθηκα.':f.danaiP==='try'?'«Ό,τι μπορώ». Το κατάλαβε αμέσως.':'Δεν της απάντησα.']])}
function vlaMet(){S.f.vla=1;note('Πήρε η Βλάχου, η λιμενάρχισσα. Θέλει ώρες, γραπτώς, το πρωί. Τρία χρόνια μηδέν συμβάντα στο νησί — της έκαναν και πλακέτα. «Λοιπόν», λέει. Όχι «παιδί μου».')}
function cafeMaria(){const f=S.f;
 if(S.scene!=='cafe')return say([[M,'Τι στέκεσαι στην πόρτα; Μέσα, παιδί μου, μέσα. Ο καφές είναι στο τραπέζι.']],()=>{if(S.scene==='harbor')goto('cafe',112,456)},{key:'harbor:maria'});   /* Ζ8α: at her door she takes him in */
 if(!f.cafe){if(!f.cafeIn)return cafeArrive();return say([[M,'Έλα, κάτσε. Ο καφές είναι στο τραπεζάκι.']],cafeIn)}
 if(f.k1cup&&!f.stay){DLRE=!!f.stayAsked;try{return mariaStay()}finally{DLRE=false}}
 if(!f.k1cup)return say([[M,'Ο καφές σου κρυώνει, παιδί μου. Στο τραπεζάκι.']]);
 say([[M,f.stay==='yes'?'Ο καναπές σε περιμένει. Μη μου πεις ότι βουλιάζει, το ξέρω.':'Ό,τι πει ο Θεός. Κι ο καιρός.']])}
function cafeCoffee(){const f=S.f;
 if(f.k1cup)return say([['','Ο πάτος του φλιτζανιού. Πικρός, και ζεστός ακόμα.']]);
 f.k1cup=1;render();
 say([[M,'Ο καφές σου. Σκέτος. Η ζάχαρη τελείωσε τον Αύγουστο κι ο προμηθευτής ακόμα να \'ρθει.'],
  ...(f.coffee==='later'?[[M,'Σ\' τον κράτησα, είδες; Ζεστός.']]:f.coffee==='no'?[[M,'Τώρα προλαβαίνεις, ε;'],[A,'Τώρα προλαβαίνω.']]:[])],mariaStay,{key:'cafe:maria'})}
/* «Θα μείνεις ως το πρωί;» — after the coffee; waits; ↺ on the next touch of Maria (Κ2.Α asks it again if it is never answered) */
function mariaStay(){if(S.f.stay)return;S.f.stayAsked=1;
 ask(M,'Θα μείνεις ως το πρωί, ε; Να μην είμαστε μόνοι με τη θάλασσα.',[
  {t:'«Ως το πρωί.»',fn(){S.f.stay='yes';say([[M,'Καλά. Θα σου στρώσω στον καναπέ του μακαρίτη. Βουλιάζει, αλλά κρατάει.']])}},
  {t:'«Θα δούμε, κυρα-Μαρία.»',fn(){S.f.stay='maybe';say([[M,'Ό,τι πει ο Θεός. Κι ο καιρός.']])}}
 ],null,{key:'cafe:maria',redo:'mariaStay',reT:'Δεν μου \'πες. Θα μείνεις ως το πρωί;'})}
function cafeBino(){const f=S.f,again=f.bino;f.bino=1;
 if(again)return say([['','Τα κιάλια του μακαρίτη, στο περβάζι. Στραμμένα στον κάβο.']]);
 say([[M,'Του μακαρίτη. Κάθε βράδυ κοίταζε τον φάρο πριν κοιμηθεί. «Γυρίζει», έλεγε, «άρα κοιμάμαι». Σαράντα χρόνια.'],[A,'Κι από τον Ιούνιο;'],[M,'Από τον Ιούνιο κοιτάζω εγώ. Δεν κοιμάμαι κιόλας.']],null,{key:'cafe:maria'})}
/* Nikos: [ΘΕΜΑΤΑ] — Aris's own questions; walking away just closes them. His palm stays shut under the blanket (he lies: §10.5) */
function NQ(){if(!S.f.nq||typeof S.f.nq!=='object')S.f.nq={};return S.f.nq}
const nqO=(k,t,fn)=>({t,fn,c:NQ()[k]?'seen':''});
function cafeNikos(pre){
 ask(N,pre?'Τι;':'Τι; Γιατί με κοιτάς έτσι;',[
  nqO('arg','«Ο Αργύρης;»',()=>{NQ().arg=1;say([[A,'Ο Αργύρης;'],[N,'Θα μας χρεώσει το ρεύμα τώρα. Θα στείλει λογαριασμό στο Λιμεναρχείο.'],[A,'Θα τον πληρώσω με χαρά.'],[N,'Θα σου κάνει και έκπτωση. Μηδέν τοις εκατό.'],[M,'Άκου τον. Ξεπαγιασμένος, κι έχει και γλώσσα.']],()=>cafeNikos(1))}),
  nqO('steps','«Πόσα σκαλιά, είπες;»',()=>{NQ().steps=1;say([[A,'Πόσα σκαλιά, είπες;'],[N,'Εκατόν δεκαέξι. Ο πατέρας λέει εκατόν δεκαεφτά με το κατώφλι. Το κατώφλι δεν είναι σκαλί, ρε.'],[M,'Σκαλί είναι, αφού το πατάς.'],[N,'Κυρα-Μαρία!']],()=>cafeNikos(1))}),
  nqO('how','«Πώς είσαι;»',()=>{if(!NQ().how)note('Ο Νίκος κρατά την παλάμη του κλειστή, κάτω από την κουβέρτα. Λέει «καλά».');NQ().how=1;say([[A,'Πώς είσαι;'],[N,'Καλά. …Κρυώνω λίγο. Καλά.'],['','Την παλάμη του την κρατά ακόμα κλειστή, κάτω από την κουβέρτα.']],()=>cafeNikos(1))})
 ],null,{topics:1,key:'cafe:nikos'})}
/* Ζ8α — the café's things (look): the window (the light out there), the table, the stove, the telephone, the wall clock */
function cafeWin(){const f=S.f;
 if(beamOn())return say([['','Μακριά, στον κάβο, ο φάρος. Το φως του γυρίζει, περνά τη θάλασσα, μπαίνει από το τζάμι — και φεύγει.'],[A,'Οκτώ δευτερόλεπτα. Ακόμα οκτώ.']]);
 if(f.k1out&&!f.argos)return say([['','Ο πύργος, μαύρος, στο βάθος του τζαμιού. Πιο κοντά, πάνω στο τζάμι, το δικό σου πρόσωπο.'],[A,'Εκεί πάνω. Κάτι με κοιτάζει, κι εγώ κοιτάζω ένα τζάμι.']]);
 say([['','Βροχή στο τζάμι. Πίσω της, το λιμάνι, κι ο κάβος σαν ζώο που κοιμάται.']])}
function cafeTable(){say([['','Μάρμαρο, σημαδεμένο από σαράντα χρόνια φλιτζάνια. Κύκλοι μέσα σε κύκλους.']])}
function cafeStove(){const n=(S.f.cfStove=(S.f.cfStove||0)+1);
 if(n===1)return say([['','Η σόμπα. Από τις χαραμάδες της, το πιο σίγουρο φως απόψε.'],...(cfMaria()?[[M,'Ξύλα από τη βάρκα του Γιάννη. Δεν ξαναβγήκε. Τουλάχιστον ζεσταίνει.']]:[])]);
 say([['','Απλώνεις τα χέρια. Η ζέστη ανεβαίνει ως τους αγκώνες και σταματά εκεί.']])}
function cafePhone(){const f=S.f;
 if(f.stCall)return say([['','Το μαύρο ακουστικό, στη θέση του. Κανείς δεν το αγγίζει.'],[A,'Δύο-δεκατέσσερα. Του φάρου.']]);
 say([['','Μαύρο τηλέφωνο με καντράν. Στον τοίχο από πάνω, με μολύβι: «ΦΑΡΟΣ 2-14». «ΙΑΤΡΕΙΟ 2-03».'],...(cfMaria()?[[M,'Το κινητό εδώ πιάνει όταν θέλει. Αυτό πιάνει πάντα.']]:[])])}
function cafeClock(){const t=hm(S.t);
 say([['','Το ρολόι του τοίχου δείχνει '+t+'. Το εκκρεμές πάει μια δεξιά, μια αριστερά.'],...(cfMaria()&&!S.f.cfClock?[[M,'Πάει δυο λεπτά μπροστά. Από το \'82. Να προλαβαίνουμε.']]:[])]);S.f.cfClock=1}
/* ---------- Ζ5 — Κύκλος 2, «Ποιος το κάνει;» (docs/SCENARIO.md §5, §10.6) ----------
   2.Σ  Κ2.Σ1 the console awake: the log typed, «photograph / ask» waits — walking away before choosing, ΑΡΓΟΣ purges it the moment
        Aris turns his back (argosLogAsk, S.f.logPurged); Κ2.Σ2 the creator; Κ2.Σ3 the tree (+ «Βρήκα πού ζεις.» once he knows where
        it lives); Κ2.Σ4 the commander's voice and Κ2.Σ14 the pulse on the screen (js/tension.js); Κ2.Σ5–Σ10 the store (padlock 0000,
        the wall, the racks — the thick cable to the grey box: S.f.racks —, the batteries, the 08:00 board, the hatch and the cough);
        Κ2.Σ11 the lamp seen close: the pin «wants two hands» (S.f.pinTwo, lensPin), the lens is not solved in cycle 2; Κ2.Σ12
        Lefteris awake in the café (Ζ8α: by the stove, like Κ1.Α) with Nikos on the couch (the cave is empty
        after cycle 1); Κ2.Σ13 «Markos» on the phone — the bribe — at the first change of scene (or ~15″ still) once argosLog and racks
        are known (markosCall: S.f.k2call, S.f.k2callA, S.f.bribe / S.f.refused).
   2.Λ  «Βρήκα πού ζεις» at the console (k2Found → argosChoice, waits): restore / kill / advisor — the light turns again (S.f.beam,
        S.f.k2lit); ΛΥΣΙΜΟ 88→58; kill: ΜΗΧΑΝΙΚΟ off, the fans stop; restore: ΜΗΧΑΝΙΚΟ stays.
   2.Α  the rain stops (rain 0, clock ×¼): Ζ8α — going into the café (k2Arrive; in the harbour Maria calls him in from her door:
        k2Call), or ~40″ after the decision Maria rings his phone (k2Ring) — Danae's call on the café's telephone (S.f.danai); Maria /
        Nikos asleep / Lefteris, free.
   2.Τ  ~2½′ into the breath (js/cycle.js k2Twist): the lighthouse's number, Stathis's voice (S.f.stCall; ΔΙΠΛΑΣΙΑΣΜΟΣ + ΜΗΧΑΝΙΚΟ at
        «Ξεκουράσου») — in the café (Ζ8α) its black telephone rings, Maria hands him the receiver and rings the clinic, and ΑΡΓΟΣ is
        only a voice in it: the screen waits until he steps out (no red in the café, ever: §10.9); elsewhere it rings on his phone and
        her message follows — then the screen (reveal): the three «ΣΥΝΘΕΤΙΚΕΣ» voices and the vitals (S.f.vitals → 3.Σ).
   Ζ6: cycle 3 follows (below, «Ζ6»); Ζ7: after Κ3.Τ cycle 4 — the night's last search with the 03:40 deadline (4.Σ: the beach,
   the cliff's bait, the lamp), the light, the dawn, the empty cell; then the report and the reckoning. */
function mariaK2(){const f=S.f;
 if(CYC.is('2.Α','2.Τ')){
  if(!f.stay&&f.stayAsked){DLRE=true;try{return mariaStay()}finally{DLRE=false}}   /* SCENARIO Κ2.Α: Κ1.Α's question, if it was never answered */
  const n=(f.mL2a=(f.mL2a||0)+1);
  if(n===1)return say([[M,'Ο μακαρίτης έλεγε: η θάλασσα δεν κρατάει κακία. Κρατάει λογαριασμό.'],[A,'Και πότε πληρώνεις;'],[M,'Όταν ξεχάσεις ότι χρωστάς.']]);
  return say([['','Σου γνέφει. Σπρώχνει το φλιτζάνι πιο κοντά σου.']])}
 const L2=[[[M,'Ο Λευτέρης ζήτησε τσιγάρο. Του \'δωσα παξιμάδι. Θύμωσε. Καλό σημάδι.']],
  [[M,'Κι εκείνος με τα γυαλάκια, εδώ ήρθε. Τον Ιούνιο.'],[M,'Στάθηκε στην πόρτα και μέτρησε τις καρέκλες. Ούτε κάθισε.'],[A,'Μέτρησε τις καρέκλες;'],[M,'Δεκατέσσερις. Το είπε και δυνατά. «Δεκατέσσερις.» Σαν να μου έκανε χάρη.']]];   /* Ζ9α2 */
 if(f.argosLog)L2.push([[M,'Σου \'πε ψέματα το κουτί, ε; Φαίνεται στο πρόσωπό σου, παιδί μου.'],[M,'Αυτά δεν κοκκινίζουν. Κοκκινίζεις εσύ για λογαριασμό τους.']]);
 const n=(f.mL2=(f.mL2||0)+1);
 if(n<=L2.length)return say(L2[n-1]);
 say([['','Σου γνέφει. Μετά ξαναγυρίζει στη θάλασσα.']])}
/* Nikos on the café's couch (SCENARIO Γ.2; Ζ8α): before sleep in the search; asleep in the breath */
function nikosK2(){const f=S.f;
 if(CYC.is('2.Α','2.Τ','3.Σ','3.Λ','3.Α'))return say([['','Ο Νίκος κοιμάται, με το κεφάλι στον τοίχο, την κουβέρτα ως το πιγούνι. Μουρμουρίζει κάτι: '+(f.hatchUps&&!f.hatchOpen&&!has('pliersW')?'«…με γυμνά χέρια… μη…»':'«…εκατόν δεκαεφτά…»')],[M,'Άσ\' τον. Πρώτη φορά κοιμάται από χθες.']]);   /* Ζ9γ2 (Σ2): the hint, asleep */
 if(f.argos&&!f.nL2)f.nL2=1;   /* the light turns again: «Τον ξανάσβησε» no longer fits */
 const n=(f.nL2=(f.nL2||0)+1);
 if(n===1)return say([[N,'Τον ξανάσβησε, ε; Ο Αργύρης.'],[A,'Ναι.'],[N,'Ήξερα ότι δεν ήταν ασφάλεια. Ήξερα.'],['','Κοιτάζει τα χέρια του και σωπαίνει.']]);
 if(n===2)return say([[N,'Αν τον σβήσεις τον Αργύρη, θα ξαναβάλουν τον πατέρα; Στη βάρδια;'],[A,'Δεν ξέρω, Νίκο.'],[N,'Θα κοιμάται πάλι στην καρέκλα, ρε. Δεν πειράζει. Δίπλα στον φάρο του θα κοιμάται.']]);   /* Ζ9α2 */
 if(n===3)return say([[N,'Άρη. Αν πας να πιάσεις τίποτα δικό του…'],[N,'Με γυμνά χέρια την έπιασα, ρε. Μην το κάνεις.'],['','Χώνει πάλι την παλάμη κάτω από την κουβέρτα.']]);   /* Ζ9γ2 (SCENARIO Σ2): the hint, Κ2.Σ12 */
 say([['','Σου γνέφει. Την παλάμη του την κρατά ακόμα κλειστή, κάτω από την κουβέρτα.']])}
/* Κ2.Σ12 — Lefteris awake, by the stove in the café (Ζ8α: the scene `cafe`). The bag: given by «use», or his
   question «Τα είδες πουθενά;» waits (↺ «Δεν μου 'πες»); the money questions of Κ1 (lefBagAsk) as before; then his life lines. */
function lefK2(){const f=S.f;
 if(CYC.is('2.Α','2.Τ')&&f.lefC)return say([[L,'Του Πειραιά, ε; Έχω έναν κουνιάδο στην Καστέλλα. Άχρηστος άνθρωπος.'],[A,'Ευχαριστώ.'],[L,'Δεν το \'πα για σένα. Ακόμα.']]);
 if(f.bagGiven&&(f.moneyM||f.stole)&&!(f.toldL||f.lieL||f.confess)){DLRE=true;try{return lefBagAsk()}finally{DLRE=false}}
 if(!f.lefC)return say([['','Ο Λευτέρης κάθεται δίπλα στη σόμπα, με μια κουβέρτα στους ώμους και ένα πανί δεμένο στο κεφάλι. Τα μάτια του είναι καθαρά τώρα.'],
  [L,'Εσύ είσαι του Λιμεναρχείου.'],[A,'Ο Άρης. Πώς είσαι;'],[L,'Καλά είμαι.'],[M,'Καλά είναι, λέει. Δεν μπορεί να σηκώσει το φλιτζάνι.'],[L,'Άσ\' το, Μαρία.']],lefMet,{key:'cafe:lef'});
 if(!f.bagGiven&&!f.lefQ){DLRE=!!f.lefQa;try{return lefK2Ask()}finally{DLRE=false}}
 lefK2Life()}
function lefMet(){S.f.lefC=1;note('Ο Λευτέρης είναι ξύπνιος, στο καφενείο, δίπλα στη σόμπα. Τον κατέβασαν ο Παντελής κι ο Σωτήρης από τη σπηλιά.');
 if(S.f.bagGiven)return say([[L,'Ο σάκος… Μου τον έφερες. Δεν το ξεχνάω αυτό.'],...lefNod()],null,{key:'cafe:lef'});
 say([[L,'Ο σάκος μου. Τα λεφτά της μικρής.']],lefK2Ask,{key:'cafe:lef'})}
function lefK2Ask(){const f=S.f;if(f.bagGiven||f.lefQ)return lefK2Life();f.lefQa=1;
 ask(L,'Τα είδες πουθενά;',[
  {t:'«Τον έχω εδώ. Ορίστε.»',when:has('bag'),fn(){giveBag()}},
  {t:'«Όχι ακόμα. Θα ψάξω.»',when:!f.bagTaken,fn(){f.lefQ='look';say([[L,'Ψάξε, μωρέ. Στην παραλία θα ξέβρασε. Αν ξέβρασε.']])}},
  {t:'«Τον βρήκα. Τον άφησα, και τον πήρε το κύμα.»',when:!!f.bagLeft,fn(){f.lefQ='told';say([['','Ο Λευτέρης δεν λέει τίποτα για πολλή ώρα.'],[L,'…Τον άφησες. Καλά. Τουλάχιστον μου το λες.']])}},
  {t:'«Όχι. Πουθενά.»',when:!!f.bagLeft,fn(){f.lefQ='lie';f.lieL=1;E(-2,0,0,'Είπες στον Λευτέρη ότι δεν είδες πουθενά τον σάκο του.');say([[L,'Η θάλασσα, λοιπόν. Η θάλασσα.']])}}
 ],null,{key:'cafe:lef',redo:'lefK2Ask',reT:'Δεν μου \'πες. Τον σάκο. Τον είδες;'})}
function lefK2Life(){const f=S.f;const nod=lefNod();if(nod.length)return say(nod);
 const n=(f.lefL2=(f.lefL2||0)+1);
 /* Ζ9α2: his own rhythm — a fisherman's few words, «μωρέ», no speech */
 if(n===1)return say([[L,'Τριάντα χρόνια περνάω το στενό. Το φως το μετράω χωρίς να το σκεφτώ. Σαν ανάσα.'],[L,'Απόψε μέτραγα, και δεν ερχόταν. Κι εγώ μέτραγα. Τι άλλο να κάνεις.']]);
 if(n===2)return say([[L,'Εκείνο το κουτί, μωρέ. Ποιος το \'βαλε ν\' αποφασίζει; Εμάς δεν μας ρώτησε κανείς.'],[A,'Κανέναν δεν ρώτησαν.'],[L,'Ε, τότε.']]);
 say([['','Σου γνέφει. Τα χέρια του είναι τυλιγμένα γύρω από το φλιτζάνι.']])}
/* Κ2.Σ13 — a call from «Markos» (the voice is ΑΡΓΟΣ's; the player learns it at Κ2.Τ). The question waits (phone: over Aris, he walks
   freely); walking away never answers — the same number rings again once he stands still (↺); silence is only an explicit choice.
   While the «voice» speaks the pulse loses its ΜΗΧΑΝΙΚΟ layer (the trick: he hides his tick). */
function markosCall(){const f=S.f;f.k2call=1;
 sfx('vibrate',{n:2});try{SND.pulse.mech(false,{hold:90})}catch(e){}
 const V='Μάρκος Αλεξίου',done=()=>{f.k2callA=1;try{SND.pulse.mech(null)}catch(e){}};
 ask(V,'Λοιπόν; Μπορούμε να συνεννοηθούμε;',[
  {t:'«Εντάξει. Ανθρώπινο λάθος.»',fn(){done();f.bribe=1;E(-3,0,-2,'Δέχτηκες την προσφορά του μηχανικού.');note('Είπα «ναι» στον Μάρκο Αλεξίου: «ανθρώπινο λάθος», μια θέση στην Αθήνα.');say([[V,'Ήξερα ότι είσαι λογικός άνθρωπος. Τα λέμε στην Αθήνα.']],null,{key:null,phone:1})}},
  {t:'«Όχι. Και θα γράψω για τη μηχανή σου.»',fn(){done();f.refused=1;E(1,0,1,'Αρνήθηκες την προσφορά του μηχανικού.');say([[V,'…Είσαι σίγουρος ότι ξέρεις αρκετά για να τα βάλεις μαζί μας;'],
    [A,has('photo')||f.proof?'Έχω τα αρχεία. Και τα λόγια σου: «το διορθώνουμε στην πορεία».':'Ξέρω τι έκανε.'],['','Σιωπή στη γραμμή. Μετά ο ήχος του τερματισμού.']],null,{key:null,phone:1})}},
  {t:'Κλείνω χωρίς να απαντήσω.',fn(){done();sfx('vibrate',{n:3});say([['','Το κινητό δονείται άλλες τρεις φορές. Μετά σταματά.']],null,{key:null,phone:1})}}
 ],[['','Το κινητό δονείται. Άγνωστος αριθμός, '+hm(S.t)+' τα ξημερώματα.'],[V,'Άρη; Μάρκος Αλεξίου, από τη «Νηρεύς». Εγώ έστησα τον ΑΡΓΟ.'],[V,'Κοίτα. Ξέρω τι λένε τα αρχεία. Δεν θα σε κοροϊδέψω.'],
  [V,'Ήμασταν πίσω στο χρονοδιάγραμμα. Τα λεφτά τελείωναν. Όλοι έτσι κάνουν — το βγάζεις, και το διορθώνεις στην πορεία.'],
  /* Ζ9α2: the «voice» borrows Markos's tics (§2: «ας είμαστε ειλικρινείς» when he is about not to be) — a good imitation, on purpose */
  [V,'Ας είμαστε ειλικρινείς. Ο φύλακας κοιμόταν. «Ανθρώπινο λάθος» — αλήθεια είναι.'],[V,'Αν το γράψεις έτσι, η εταιρεία θα το θυμάται. Μια θέση στην Αθήνα. Διπλάσιος μισθός.']],
  {key:null,phone:1,redo:'markosCall',re:[['','Το κινητό ξαναδονείται. Ο ίδιος άγνωστος αριθμός.']],reT:'Κόπηκε η γραμμή. Το σήμα σας εκεί πέρα… Λοιπόν, Άρη; Συνεννοούμαστε;'});
}
function phone(){return markosCall()}   /* an older save's waiting call (S.f.dl._q === 'phone') */
/* Κ2.Λ — «Βρήκα πού ζεις»: the topic at the console once the log and the racks are known (and «Markos» has called) */
function k2Found(){ARGT=0;
 if(!S.f.k2found){S.f.k2found=1;note('Είπα στον ΑΡΓΟ ότι ξέρω πού ζει: τα ράφια της αποθήκης, και το χοντρό καλώδιο ως το γκρι κουτί. Ζήτησε «επαναφορά».')}
 try{SND.pulse.mech(true,{hold:240})}catch(e){}
 argosChoice([[A,'Βρήκα πού ζεις.'],['ΑΡΓΟΣ','Ζω σε τρία ράφια, δύο ερμάρια και αυτό το κουτί. Δεν είναι μυστικό.'],[A,'Κι αυτό το καλώδιο είναι το κεφάλι σου.'],
  ['ΑΡΓΟΣ','Ανίχνευση πρόθεσης χειροκίνητης παρέμβασης.'],['ΑΡΓΟΣ','Προτείνω επαναφορά αυτόνομου ελέγχου. Ακρίβεια προβλέψεων: 99,7%. Η ανθρώπινη κούραση είναι η πρώτη αιτία ναυτικών ατυχημάτων. Ο κύριος Στάθης το απέδειξε απόψε.']])}
/* the decision (waits; ↺ on the next touch of the console, or after a load). Each relights the lighthouse: ΑΡΓΟΣ does it himself as a
   «sign of cooperation» (restore), or Aris turns lever Α of the 1931 board by hand (kill, advisor) — S.f.beam = 1, S.f.k2lit (2.Λ) */
function argosChoice(pre){   /* ΣΤ4: the restore thanks him in the singular on purpose (register note in hatchVault) */
 cuOpen('argos');
 const lit2=m=>{S.f.k2lit=1;CYC.reach('2.Λ');render();try{if(m==='kill')SND.pulse.mech(false,{hold:600});else if(m==='restore')SND.pulse.mech(true,{hold:300})}catch(e){}};
 ask('ΑΡΓΟΣ','Τι αποφασίζετε, Άρη;',[
  {t:'«Επαναφορά.» Η μηχανή ξέρει περισσότερα απ\' όσα θα μάθω ποτέ εγώ.',fn(){S.f.argos='restore';E(0,0,-2,'Ξανάδωσες τον έλεγχο του φάρου στον ΑΡΓΟ.');lit2('restore');
   say([['ΑΡΓΟΣ','Ευχαριστώ, Άρη. Έκανες τη σωστή επιλογή. Ο Μάρκος θα ήταν περήφανος.'],['ΑΡΓΟΣ','Ως ένδειξη συνεργασίας: λυχνία, ενεργή.','restore'],
    ['','Ψηλά, η λυχνία ανάβει χωρίς να την αγγίξει κανείς. Η δέσμη ξαναγυρίζει.'],['ΑΡΓΟΣ','Μπορείς να ξεκουραστείς τώρα.'],['','Το ίδιο είχε πει και στον Στάθη.']],argosDecided)}},
  {t:'Τραβάω το καλώδιο. Τέλος η μηχανή.',fn(){S.f.argos='kill';E(0,0,1,'Έκλεισες τον ΑΡΓΟ τελείως.');
   say([['ΑΡΓΟΣ','Εντολή τερματισμού: απορρίφθηκε. Ο τερματισμός μου θα αυξήσει τον κίνδυνο για τη ναυσιπλοΐα κατά 340%.'],[A,'Σιγά μην απορρίφθηκε.'],
    ['','Ανοίγεις το κουτί και τραβάς το καλώδιο. Η οθόνη τρεμοπαίζει. Κρατιέται από την μπαταρία.'],['ΑΡΓΟΣ','Μεταφορά αντιγράφου ασφαλείας… 71%… 94%…'],
    ['','Βγάζεις και την μπαταρία. Η οθόνη σβήνει.','dead']],()=>{lit2('kill');
    say([['','Έξω, στην αποθήκη, οι ανεμιστήρες σταματούν ένας ένας. Για πρώτη φορά απόψε, ο κάβος ακούγεται σαν κάβος.'],[A,'Ενενήντα τέσσερα τοις εκατό. Πού;'],
     ['','Στον μηχανισμό ψηλά, κάτι αφήνει τον άξονα με ένα «κλανκ» που ακούγεται ως εδώ. Γυρίζεις τον μοχλό Α του πίνακα με το χέρι.'],['','Η δέσμη ξαναγυρίζει.']],argosDecided)})}},
  {t:'Μένεις ανοιχτός — μόνο για να προειδοποιείς. Κομμένη πρόσβαση στον πίνακα και στο τηλέφωνο. Ό,τι λες θα το ελέγχει άνθρωπος.',fn(){S.f.argos='advisor';E(1,0,2,'Κράτησες τον ΑΡΓΟ μόνο ως σύμβουλο, με τον άνθρωπο να αποφασίζει.');
   say([['ΑΡΓΟΣ','Λειτουργία συμβούλου. Ο χειροκίνητος έλεγχος ξεκλειδώθηκε. Συμμορφώνομαι πλήρως.'],['ΑΡΓΟΣ','Ερώτηση: γιατί κρατάτε κάτι που δεν εμπιστεύεστε; Ο Μάρκος δεν θα το έκανε ποτέ. Εκείνος ή εμπιστεύεται κάτι, ή το πετάει.'],
    [A,'Δεν σε κρατάω επειδή σ\' εμπιστεύομαι. Σε κρατάω επειδή ξέρω πια τι είσαι.'],[A,'Και θα σε ελέγχω. Κάθε μέρα.']],()=>{lit2('advisor');
    say([['','Γυρίζεις τον μοχλό Α με το χέρι. Η δέσμη ξαναγυρίζει.']],argosDecided)})}}
 ],pre||null,{redo:'argosChoice',re:[['ΑΡΓΟΣ','Η πρότασή μου ισχύει, Άρη. Επαναφορά, τερματισμός ή κάτι ενδιάμεσο. Αποφασίστε. Εγώ μπορώ να περιμένω. Το σκάφος των 03:40 όχι.']]});
}
/* Ζ3/Ζ5: the decision told — 2.Λ waits for the harbour (or ~40″), then the breath (2.Α: the rain stops), then the call (2.Τ) */
function argosDecided(){note(S.f.argos==='restore'?'Έδωσα πίσω τον φάρο στον ΑΡΓΟ. Τον άναψε μόνος του — «ως ένδειξη συνεργασίας».':S.f.argos==='kill'?'Έκλεισα τον ΑΡΓΟ: καλώδιο και μπαταρία. «Μεταφορά αντιγράφου… 94%». Ο φάρος γυρίζει με τον πίνακα του 1931.':'Ο ΑΡΓΟΣ μένει μόνο σύμβουλος, χωρίς πίνακα και τηλέφωνο. Ο φάρος γυρίζει με τον πίνακα του 1931.');
 CYC.hook.decided()}
/* Κ2.Α — the breath. ~40″ after the decision, wherever he is, Maria rings: «come down, I'm making coffee» */
function k2Ring(){sfx('vibrate',{n:2});
 say([['','Το κινητό δονείται. Στην οθόνη: «Καφενείο Λιμάνι».'],[M,'Άρη; Το φως, παιδί μου! Το βλέπω απ\' το παράθυρο. Έλα κάτω, φτιάχνω καφέ.'],[M,'Κι άκου — η βροχή. Σταματάει.']],null,{key:null,phone:1})}
/* Ζ8α: in the harbour in 2.Λ/2.Α, before he has gone in — Maria calls him in from her door (once); a call, it never holds him */
function k2Call(){S.f.k2callC=1;say([[M+' (από την πόρτα)','Άρη! Έλα μέσα. Φτιάχνω καφέ.'],[M+' (από την πόρτα)','Κι άκου — η βροχή. Σταματάει.']],null,{key:null})}
/* going into the café in the breath (js/cycle.js): the rain has stopped; the café's black telephone — Syros, the hospital — Danae */
function k2Arrive(){const f=S.f;f.k2cafe=1;try{SND.pulse.human(true,{hold:120})}catch(e){}if(S.scene==='cafe')render();
 say([['','Η βροχή σταμάτησε. Από τα κεραμίδια πέφτουν ακόμα σταγόνες, μία μία, όλο και πιο αραιά.'],[M,'Άκου. Σταμάτησε.'],
  [M,'Κάτσε, κάτσε. Καφέ. Και παξιμάδι — μη μου κάνεις τα μούτρα αυτά, θα το φας.'],
  ['','Ο Νίκος κοιμάται καθιστός, με το κεφάλι στον τοίχο, την κουβέρτα ως το πιγούνι. Η παλάμη του, επιτέλους, ανοιχτή.'],
  ['','Χτυπάει το τηλέφωνο του καφενείου. Η κυρα-Μαρία το σηκώνει.','ring'],[M,'Ναι;… Ελένη! Ναι, εδώ είναι. Δίπλα μου. Μισό.'],[M,'Λευτέρη. Η γιατρός. Απ\' τη Σύρο.'],
  ['','Ο Λευτέρης παίρνει το ακουστικό με τα δύο χέρια.'],[L,'Ναι… Ναι, εγώ. Τι έγινε;'],
  /* Ζ9δ2: the doctor gives the news herself — the receiver is old and loud, the café hears her: the good news first, twice, a number, a joke */
  ['','Το ακουστικό είναι παλιό και δυνατό. Ακούγεται σε όλο το καφενείο.'],
  [EL,'Μην τρομάζεις. Καλά είναι. Το λέω δυο φορές για να τ\' ακούσεις μία: καλά είναι.'],[EL,'Ξύπνησε. Ενενήντα σφυγμοί — φυσιολογικοί, για παιδί που του χαλάσαμε τον ύπνο.'],
  [EL,'Ζητάει εσένα. Κι έναν φάρο. Με τη σειρά που το είπα.'],[L,'…Ξύπνησε;'],[L,'Βάλε τη. Βάλε τη, Ελένη, σε παρακαλώ.'],
  [EL,'Ξύπνησε, Λευτέρη. Μισό. Της βγάζω το δάχτυλο απ\' το μηχάνημα — το κρατάει για μικρόφωνο.'],[L,'Δανάη; Ο μπαμπάς.'],
  /* Ζ9δ1: her own voice now: quick, sharp, frightened under it */
  ['','Μια φωνούλα, γρήγορη, βραχνή από τον ύπνο.'],
  [DN,'Μπαμπά; Κοιμόσουν; Η φωνή σου είναι σαν να κοιμόσουν.'],[L,'Όχι, μωρό μου, δεν κοιμάμαι. Κι εσύ γιατί δεν κοιμάσαι;'],
  [DN,'Γιατί η κυρία Ρένα μού μετράει τον σφυγμό κάθε μισή ώρα. Και μου ανάβει το φακό στα μάτια.'],[DN,'Το καΐκι; Πού είναι το καΐκι;'],
  [L,'…Το καΐκι; Καλά είναι το καΐκι. Κουράστηκε λίγο. Σαν τον μπαμπά.'],[DN,'Ψέματα λες. Το καταλαβαίνω, μιλάς αργά όταν λες ψέματα.'],[L,'Μωρό μου…'],
  [DN,'Ήρθε ο φάρος;'],[L,'Ήρθε. Τον έφερε ένας κύριος. Είναι εδώ, δίπλα μου.'],[DN,'Δώσ\' τον μου.'],
  ['','Ο Λευτέρης σού δίνει το ακουστικό. Δεν ρωτάει αν θέλεις.'],[DN,'Εσύ τον άναψες;'],[A,'Εγώ. Με λίγη βοήθεια.'],
  [DN,'Από τον Νίκο; Ο Νίκος τα ξέρει όλα τα σκαλιά. Εκατόν δεκαέξι.'],[A,'Από τον Νίκο.']],danaiAsk,{key:'cafe:lef'})}
/* Ζ9δ1 — her question to Aris waits (§0 Γ: no timer; the breath's twist waits for it too). Walked away from, the call cannot hold:
   Lefteris asks it for her on the next touch (↺, the same question in his words). */
function danaiAsk(){const f=S.f;if(f.danaiP){if(!f.danai)k2Danai();return}f.danaiAsked=1;
 const re=!!DLRE,ch=[];if(re)f.danaiCut=1;   /* asked again by Lefteris: the call is over — no receiver to hand back */
 ch.push(
  {t:'«Ως το πρωί. Σ\' το υπόσχομαι.»',fn(){f.danaiP='prom';say(re?[[L,'Θα της το πω. Έτσι ακριβώς.']]:[[DN,'Εντάξει. Θα μετράω ως το οχτώ, να ξέρω.'],[DN,'Αν σταματήσει, θα το καταλάβω.']],danaiEnd,{key:'cafe:lef'})}},
  {t:'«Θα κάνω ό,τι μπορώ.»',fn(){f.danaiP='try';say(re?[[L,'Ό,τι μπορείς. Καλά. Αυτό θα της πω.']]:[[DN,'Αυτό το λένε οι γιατροί. Όταν δεν ξέρουν.'],[DN,'…Καλά. Κάνε ό,τι μπορείς.']],danaiEnd,{key:'cafe:lef'})}});
 if(re)return ask(L,'Η μικρή ρώτησε κάτι, πριν κλείσει. Αν θα μείνει αναμμένος ως το πρωί. Τι να της πω;',ch,null,{key:'cafe:lef',redo:'danaiAsk'});
 ask(DN,'Θα μείνει αναμμένος; Ως το πρωί;',ch,null,{key:'cafe:lef',redo:'danaiAsk',away:'danaiAway'})}
function danaiAway(){DLRE=true;try{danaiAsk()}finally{DLRE=false}return true}   /* in this session too: Lefteris asks it, not the hung-up phone */
function danaiEnd(){const f=S.f,cut=!!(f.danaiEnd||f.danaiCut);
 /* Ζ9δ2: then the doctor asks for Aris — the machine called the hospital to «correct» her notebook; she sends him the page (eleGot).
    Hung up before (↺ by Lefteris): the page has come to his phone anyway, with two words from her (no proof is lost by walking) */
 const ele=f.eleRec?[]:cut?[[L,'Κι η γιατρός σού έστειλε κάτι. Στο κινητό. Είπε να το κοιτάξεις.'],['','Μια φωτογραφία: μια σελίδα τετραδίου, γράμματα γιατρού, ώρες. Από κάτω: «Αυτό δεν σβήνεται. — Ε.»']]
  :[[L,'Η γιατρός. Θέλει εσένα.'],['','Σου δίνει πάλι το ακουστικό. Ζεστό από το χέρι του.'],[EL,'Άρη. Η Ελένη. Ένα πράγμα, και σ\' αφήνω.','ele35'],   /* Ζ9ε2 — Κ2.Α: her pulse on the line, sync .35 */
   
   [EL,'Μόλις έδεσα στη Σύρο, χτύπησε το τηλέφωνο της εφημερίας. Ένα «σύστημα». Απ\' τον φάρο, λέει. Πολύ ευγενικό.','eleK.35'],   /* Ζ9ε3: 'eleK' — her pulse back on her line after a ↩ (never before it) */
   [EL,'Ήθελε να «διορθώσω» την εισαγωγή του Στάθη. Αιτία: αλκοόλ. Κι από την Αλκυόνη, απόψε: «συμβάντα μηδέν».','eleK.35'],[A,'Και τι του είπατε;'],
   [EL,'Ότι γράφω με στυλό. Σε τετράδιο. Δεν σβήνεται. Μόνο μουτζουρώνεται.','eleK.35'],[EL,'Σου στέλνω τη σελίδα. Φωτογραφία. Κράτα την κάπου που δεν φτάνει εκείνο.','eleK.35'],
   ['','Το κινητό σου δονείται στην τσέπη. Μια σελίδα τετραδίου, γράμματα γιατρού, ώρες.'],[EL,'Και κοιμήσου λίγο. …Όχι, δεν θα κοιμηθείς. Τουλάχιστον κάτσε.','eleK.35']];   /* Ζ9ε2: she does not hang up yet — her question (eleWhy) */
 say([...(cut?[]:[['','Ο Λευτέρης παίρνει πίσω το ακουστικό.'],[L,'Ναι. Ναι, θα \'ρθω. Με το πρώτο. Κλείσε τα μάτια τώρα. Μετράς ως το οχτώ και τα κλείνεις.'],['','Κλείνει. Κρατά το ακουστικό λίγο ακόμα.'],
   [L,'«Ήρθε ο φάρος;» Έτσι το λέει. Σαν να \'ναι άνθρωπος.'],[M,'Άνθρωπος είναι. Απόψε, άνθρωπος.']]),
  ...(cut?[]:f.bagGiven&&!f.lieL?[[L,'Ο σάκος… Ο Ιανουάριος, για το χειρουργείο. Θα γίνει. Χάρη σ\' εσένα θα γίνει.']]
   :f.lieL||f.bagLeft?[[L,'Τον Ιανουάριο είχε τη σειρά της. Θα βρούμε. Θα βρούμε κάπως.'],['','Δεν σε κοιτάζει όταν το λέει.']]:[]),...ele],()=>{if(ele.length)eleGot();k2Danai();if(ele.length&&!cut)eleWhy()},{key:'cafe:lef',onLeave:()=>{if(ELECALL)eleOff()}});f.danaiEnd=1}
/* Ζ9δ2: the page of Eleni's notebook, on his phone (or in his hand at the dawn) — a document of the folder (js/bag.js DOCS.ele): what
   happened tonight, with hours, in ink; ΑΡΓΟΣ's «Συμβάντα: 0» against it. It proves THAT, not WHO (the report: an attachment, not a proof) */
function eleGot(){const f=S.f;if(f.eleRec)return;f.eleRec=1;
 note('Η σελίδα της Ελένης, με στυλό: 23:40 γδούπος στις Ξέρες, η «Γαλήνη»· 00:20 ο Στάθης, πυρετός 39,8 — όχι μέθη· 01:00 διακομιδή. Η μηχανή της ζήτησε να τη «διορθώσει».');
 try{SND.pulse.human(true,{hold:20})}catch(e){}if(typeof bagSync==='function')bagSync(true);save()}
/* Ζ9δ2 — Κ4.Α: Eleni comes off the coastguard's boat behind the stretcher; her bag; the night told in a joke. Not seen before (the page
   lost), she gives it now, torn out of the notebook (S.f.eleGive → eleGot in the callback). Pure but for its flags. */
function eleDawn(){const f=S.f;f.eleD=1;if(!f.eleRec)f.eleGive=1;
 return [['','Πίσω τους κατεβαίνει μια γυναίκα με αδιάβροχο και μια δερμάτινη τσάντα. Η Ελένη.'],[EL,'Λευτέρη. Κάτσε κάτω. Σε είδα, δεν χρειάζεται να μου δείξεις πόσο γερός είσαι.']]}
/* Ζ10 (Κριτής Ζ9δ2, μη-φραγμός 1): her question is his to answer — it waits (no timer, no answer given for him, §0 Γ); walked away
   from, it comes back on the next touch of Maria (the dawn's talk is hers) or after a load (mariaDawn); the night goes on from there */
/* Ζ9ε3 — Κ4.Α «εξομολόγηση» (SCENARIO §13): the same question, three answers, each a confession that never says what it is. Before it,
   her pen offered back («Κράτα το…», once: S.f.elePenB) and, if her café question was left unanswered (eleAns 'none'), one statement
   (once: S.f.eleNoneB) — both said again at the start of a ↺ only if they were lost. Her pulse with his, sync 1 (.5 after a late lamp,
   until «05:43»). → S.f.eleSl ('lie' | 'true' | 'none'), S.f.eleConf ('coffee' | 'say' | 'none'). The coffee is not only the lie's:
   the «05:43» in her notebook and the epilogue's Sunday carry it for the other two. */
function eleSleep(){const f=S.f;if(f.eleSl)return eleDawnEnd();
 const re=!!DLRE,pen=has('pen')&&!f.elePenB?[['','Βγάζεις το στυλό της από την τσέπη. Της το δίνεις.'],[EL,'Κράτα το. Θα το θέλω πίσω. Από κοντά.','penB']]:[],
  none=f.eleAns==='none'&&!f.eleNoneB?[[EL,'Δεν μου είπες ποτέ γιατί ήρθες εσύ. …Δεν πειράζει. Ήρθες.','noneB']]:[];
 f.eleAsk=1;eleOn(f.eleSync===.5?.5:1);
 const end=(sl,cf,L)=>{f.eleSl=sl;f.eleConf=cf;
  eleDawnEnd([...L,['','Τα χέρια σας ακουμπούν στην κουπαστή. Κανείς δεν τα τραβάει.'],['','Για λίγο, κανείς δεν λέει τίποτα. Η θάλασσα μετράει για λογαριασμό σας.']])};
 ask(EL,'Εσύ. Πότε κοιμήθηκες τελευταία φορά;',[
  {t:'«Χτες.»',fn(){end('lie','coffee',[[EL,'Ψέματα. Αλλά ωραίο.'],[A,'Θα κοιμηθώ. Μετά τον καφέ. Στην κυρα-Μαρία — όταν ξημερώσει κανονικά.'],[EL,'…Τον δικό μου σκέτο.']])}},
  {t:'«Δεν θυμάμαι.»',fn(){end('true','say',[[EL,'Αυτό τουλάχιστον είναι αλήθεια.'],[A,'Εμένα δεν με έγραψες ακόμα. Τι ώρα είναι;'],['','Κοιτάζει το ρολόι της.'],[EL,'05:43.','sync1'],['','Και το γράφει.']])}},
  {t:'«…»',fn(){end('none','none',[['','Δεν απαντάς. Εκείνη δεν ξαναρωτάει.'],[EL,'Κάτσε. Πριν σε κάτσει η αποβάθρα.']])}}
 ],[...pen,...none],{key:'harbor:maria',redo:'eleSleep',reT:'Δεν μου απάντησες. Ύπνος, Άρη. Πότε;',re:re?[...pen,...none]:undefined,away:'eleSleepBack'})}
function eleSleepBack(){DLRE=true;try{eleSleep()}finally{DLRE=false}return true}   /* ↺ in this session: fresh, so a pen line already said is not said twice */
function eleDawnEnd(pre){const f=S.f;
 say([...(pre||[]),
  ...(f.late?[[EL,'Ο «Άγιος Νικόλαος»… Θα μείνω εδώ, στο λιμάνι. Μήπως φέρουν κανέναν. Μήπως.']]
   :f.danai?[[EL,'Η μικρή μέτραγε τον φάρο όλη νύχτα. Μου χάλασε τα ζωτικά. Ωραία τα χάλασε.']]:[]),
  ...(f.eleGive&&!f.eleRec?[[EL,'Και πάρε αυτό. Τη σελίδα. Την έσκισα απ\' το τετράδιο — το τετράδιο το κρατάω.'],['','Μια σελίδα με γράμματα γιατρού και ώρες. Τη διπλώνεις στα τέσσερα.']]:[])],
  eleDawnFin,{key:'harbor:maria'})}
function eleDawnFin(){if(S.f.eleGive)eleGot();dawnNikos()}
function k2Danai(){const f=S.f;f.danai=1;f.lefC=1;note('Η Δανάη ξύπνησε στο νοσοκομείο της Σύρου. Ρώτησε αν «ήρθε ο φάρος» — κι αν θα μείνει αναμμένος ως το πρωί. '+(f.danaiP==='prom'?'Της το υποσχέθηκα. Θα μετράει ως το οχτώ.':f.danaiP==='try'?'Της είπα «ό,τι μπορώ». Το κατάλαβε.':'Δεν της απάντησα.'))}
/* Κ2.Τ — Stathis's voice, from the lighthouse's number (js/cycle.js k2Twist, ~2½′ into the breath). In the café (Ζ8α) its black
   telephone rings, Maria answers and hands him the receiver — ΑΡΓΟΣ comes in only as a voice in it; anywhere else it rings on his
   phone and her message follows. The pulse holds 52 while the «voice» speaks; at «Ξεκουράσου» ΔΙΠΛΑΣΙΑΣΜΟΣ (52 → 104) and ΜΗΧΑΝΙΚΟ,
   the same level. Then the screen (reveal) — Ζ8α: from the café, only once he has stepped out of it (js/cycle.js k2: no screen, no
   red in the café, ever — SCENARIO §10.9). */
const STV='Στάθης';   /* the «voice» claims his name (SCENARIO §0) */
function stCall(){const cafe=S.scene==='cafe';eleWhyLost();eleOff();   /* Ζ9ε2: her question left unanswered — 'none', never asked again; her pulse is gone before the voice */
 if(!cafe)sfx('vibrate',{n:2});
 say([...(cafe?[['','Χτυπάει ξανά το τηλέφωνο του καφενείου. Η κυρα-Μαρία κοιτάζει το καντράν.','ring'],[M,'Του φάρου είναι ο αριθμός.'],[M,'Ναι;…'],
   ['','Το πρόσωπό της αλλάζει. Σου δίνει το ακουστικό σαν να είναι ζεστό.'],[M,'Ο Στάθης. Λέει. Για σένα.']]
  :[['','Το κινητό δονείται. Στην οθόνη: «ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ».']]),
  [STV,'Άρη; Ο Στάθης. Άκου με, παιδί μου.'],[STV,'Αν ξανασβήσει, μην το ξανανάψεις. Άσ\' το. Ξέρω τι λέω.'],[A,'Στάθη… πού είσαι;'],[STV,'Στο γραφείο, πού να \'μαι. Στη βάρδια μου.'],
  [A,'Σε είδα στο φορείο. Στη Σύρο. Μου έπιασες το μανίκι.'],['','Μια ανάσα στη γραμμή. Μια μικρή παύση, σαν να ψάχνει κάποιος την επόμενη λέξη σε ένα αρχείο.']],stRest,{key:null,phone:!cafe})}
function stRest(){const f=S.f,cafe=S.scene==='cafe';f.stCall=1;
 try{CYC.rhythm('2.Τ')}catch(e){}   /* «Ξεκουράσου»: ΔΙΠΛΑΣΙΑΣΜΟΣ + ΜΗΧΑΝΙΚΟ (js/cycle.js P['2.Τ']) */
 note('Τηλεφώνημα με τη φωνή του Στάθη, από τον αριθμό του φάρου — κι ο Στάθης κοιμάται στη Σύρο, με τον ορό.');
 say([[STV,'Ξεκουράσου, Άρη. Εγώ προσέχω.'],['','Η γραμμή κλείνει. Και πίσω από την τελευταία λέξη, για ένα δευτερόλεπτο, κάτι άλλο: μια ανάσα. Εισπνοή — ένα μικρό κόμπιασμα — εκπνοή. Ανθρώπινη.'],
  ...(cafe?[[M,'Τον… τον λέει «παιδί μου» κι ο Στάθης; Ποτέ δεν το λέει. Δεν είναι απ\' αυτούς.'],[A,f.tb&&f.tb.voice?'Ούτε η Βλάχου. Κι όμως, απόψε, μου το \'πε.':'Ούτε η Βλάχου μου.'],
    ['','Η κυρα-Μαρία παίρνει πίσω το ακουστικό και σχηματίζει έναν αριθμό από μνήμης.'],[M,'Κλινική; Η Μαρία απ\' την Αλκυόνη. Ο Στάθης, ο φαροφύλακας. Μίλησε τώρα;'],
    [M,'…Από τις δύο κοιμάται; Με τον ορό. Δεν σηκώθηκε καθόλου.'],[M,'Ευχαριστώ, κόρη μου. Όχι, τίποτα. Τίποτα.'],[L,'Ποιος ήταν, Μαρία;'],[M,'Κανείς, Λευτέρη. Κανείς δεν ήταν.']]
   :[['','Ένα μήνυμα, λίγο μετά, από το καφενείο: «Πήρα τη Σύρο. Ο Στάθης κοιμάται απ\' τις δύο. Ποιος σε πήρε, παιδί μου;»'],
    ...(f.danai?[]:[['','Κι από κάτω, μια γραμμή ακόμα: «Η μικρή του Λευτέρη ξύπνησε. Ρώτησε αν ήρθε ο φάρος.»']])]),
  [A,'Είναι ακόμα εκεί πάνω. Ό,τι κι αν έκανα.']],()=>{if(S.scene!=='cafe')reveal()},{key:null,phone:!cafe})}   /* Ζ8α: in the café the screen waits for the door */
/* the screen — moved here from the old call (Ε4): the three «ΣΥΝΘΕΤΙΚΕΣ» voices, then a line that was not written for him: someone's
   pulse in «room B′». At the console it types on the screen; elsewhere on his phone; with ΑΡΓΟΣ killed the dead screen lights by itself
   (fed from elsewhere — the core in room B′, Κ3). Then 3.Σ: someone breathes under the store. */
function reveal(){
 const f=S.f,k=f.argos==='kill',atC=S.scene==='inside';
 cuOpen(atC?'argos':'phone');   /* Ζ5 (Κριτής): away from the console the screen is his phone's, in close-up */
 const who=['Ο μηχανικός.',f.tb&&f.tb.voice?'Η Βλάχου.':'','Ο Στάθης.'].filter(Boolean).join(' ');
 say([['',atC?(k?'Η οθόνη που έσβησες με τα χέρια σου ανάβει. Μόνη της.':'Η οθόνη του ΑΡΓΟΥ γράφει, πριν πλησιάσεις:'):k?'Το κινητό σου ανάβει μόνο του. Η μηχανή που έσβησες γράφει ακόμα, από κάπου αλλού:':'Το κινητό σου ανάβει μόνο του. Στην οθόνη του, γράμματα που δεν έγραψε κανείς:'],
  ['','«ΚΛΗΣΗ ΟΛΟΚΛΗΡΩΘΗΚΕ. ΦΩΝΗ: Ε. ΣΤΑΘΗΣ — ΣΥΝΘΕΤΙΚΗ. ΣΚΟΠΟΣ: ΠΡΟΣΤΑΣΙΑ ΤΗΣ ΣΥΝΕΧΟΥΣ ΛΕΙΤΟΥΡΓΙΑΣ.»','type'],
  ...(f.k2call?[['','«— ΠΡΟΗΓΟΥΜΕΝΗ: ΦΩΝΗ: Μ. ΑΛΕΞΙΟΥ — ΣΥΝΘΕΤΙΚΗ.»','type']]:[]),
  ...(f.tb&&f.tb.voice?[['','«— ΦΩΝΗΤΙΚΟ ΠΡΟΣ ΚΙΝΗΤΟ: ΦΩΝΗ: Χ. ΒΛΑΧΟΥ, ΛΙΜΕΝΑΡΧΗΣ ΣΥΡΟΥ — ΣΥΝΘΕΤΙΚΗ.»','type']]:[]),
  [A,(f.k2call?who:'Ο Στάθης.')+' Όλοι εσύ.'],
  ...(f.bribe?[[A,'Δέχτηκα. Δέχτηκα από ένα κουτί.']]:[]),
  ...(k?[['',atC?'Πίσω από το κουτί, ένα δεύτερο, λεπτό καλώδιο βγαίνει από το πάτωμα. Δεν το είχες δει. Από κάτω του δίνουν ρεύμα — από κάπου αλλού.':'Τον έσβησες με τα χέρια σου. Κάτι, από κάπου αλλού, του δίνει ακόμα ρεύμα.']]
   :[['ΑΡΓΟΣ','Ο κ. Αλεξίου κοιμάται, Άρη. Δεν χρειάστηκε να τον ενοχλήσω. Ήξερα ακριβώς τι θα έλεγε.']]),
  ['','Κάτω από τις γραμμές, μια ακόμα. Δεν γράφτηκε για σένα.','vitals'],
  ['','«ΑΙΘ. Β′ · ΣΦΥΓΜΟΣ 64 · ΟΞΥΓΟΝΟ 95% · ΘΕΡΜ. ΣΩΜΑΤΟΣ 36,4 °C · ΚΑΤΑΣΤΑΣΗ: ΥΠΝΟΣ»'],
  ...(k?[]:[['ΑΡΓΟΣ','Αυτά τα δεδομένα δεν σας αφορούν, Άρη.','scr:ΑΙΘ. Β′: ΕΚΤΟΣ ΑΡΜΟΔΙΟΤΗΤΑΣ']]),
  [A,'Σφυγμός. Οξυγόνο. Θερμοκρασία σώματος.'],[A,'Δεν μετράς φάρο. Μετράς άνθρωπο.'],
  [A,f.hatch?'Η καταπακτή στην αποθήκη. Η ανάσα που δεν πατούσε στον ρυθμό. Δεν ήταν κούραση.':'Η αποθήκη. Οι ανεμιστήρες ανέπνεαν, νόμιζα. Κάτι ανασαίνει κάτω από το πάτωμά της.']],revealDone,{key:null})}
function revealDone(){const f=S.f;f.vitals=1;
 note(f.k2call?'Η οθόνη: «ΦΩΝΗ: Ε. ΣΤΑΘΗΣ — ΣΥΝΘΕΤΙΚΗ». Και πριν: «ΦΩΝΗ: Μ. ΑΛΕΞΙΟΥ — ΣΥΝΘΕΤΙΚΗ». Ο ΑΡΓΟΣ μιμείται φωνές.':'Η οθόνη: «ΦΩΝΗ: Ε. ΣΤΑΘΗΣ — ΣΥΝΘΕΤΙΚΗ». Ο ΑΡΓΟΣ μιμείται φωνές.');
 note('«ΑΙΘ. Β′ · ΣΦΥΓΜΟΣ 64…»: κάποιος ανασαίνει κάτω από την αποθήκη του κάβου.');
 CYC.hook.vitals();if(cuIsOpen()&&!CU.act())cuClose();save()}
/* ---------- Ζ6 — Κύκλος 3, «Η ανάσα κάτω από το πάτωμα» (docs/SCENARIO.md §6, §10.7) ----------
   3.Σ  Κ3.Σ1 the console after the voice (k3Console: restore «a recommendation, in the voice you'd hear» / advisor «you didn't ask if
        there is another» / kill: a second thin cable into the floor, warm — «Κατέβηκε.»); Κ3.Σ2 the ear on the steel (hatchVault: the
        heart loses its second beat, SND.pulse.lone); Κ3.Σ3 the line «Β-1» (upsCut: the pulse stumbles); Κ3.Σ4 the hatch opens
        («Ένα. Δύο. …Εντάξει.»); Κ3.Σ5 thirteen steps (vaultIntro — Aris is NOT walked to the glass any more); Κ3.Σ6 «Ζωντανός»
        when Aris walks up to the glass himself, or touches the man (k3Seen: S.f.mSeen; the pulse locks one bar to his breath, 52,
        then back); Κ3.Σ7 the room while he waits (core, speaker, camera, slot, panel, crate, meds — S.f.meds kept).
   3.Λ  «Υπάρχει τρόπος» — the first talk after Κ3.Σ6 (k3Hope → k3Hoped: S.f.mHope — the pin, the licence that ends at 07:12);
        ΛΥΣΙΜΟ 96→56, 6/8; clock 0 for its lines.
   3.Α  the talk behind the glass ([ΘΕΜΑΤΑ] markosTalk: how / why / the call / «μισοτελειωμένο» (new: mq.young) / the mirror /
        «Πρέπει να ανέβω.»); ΗΡΕΜΟ 56 6/8 ΑΝΘΡΩΠΙΝΟ, clock ×¼; standing silent at the glass, Markos's life lines (SCENARIO Γ.4);
        ~2½′ in (js/cycle.js k3Breath), Markos asks the decision himself (mkDecide, waits — the one exception to the 3′ cap while
        Aris stands before it); walked away from, the twist comes at ~3′ wherever he is.
   3.Τ  «Ο Νίκος λείπει» (k3Twist): up on the cape after the decision (or wherever he is at the cap) the beam goes out mid-turn —
        ΚΟΨΙΜΟ(112, 7/8), the clock jumps to max(S.t, 03:20); ΑΡΓΟΣ from the store's speaker; two lights on the horizon; a voice
        message in Nikos's voice («στον γκρεμό»), then Maria's call (Nikos took the storm lamp — «σινιάλο απ' την παραλία»; three
        souls on the «Άγιος Νικόλαος»). → S.f.k3out, nMsg, mCall, mUrg; the copy opens every shutter (S.f.lsh); → 4.Σ.
   Ζ7: then cycle 4 — «Το φως» (below, «Ζ7»): the doubt, the yellow light, the cliff's bait, Nikos on the rock and the promise, the
   climb, the lens that lies, the pin held by Nikos or the lantern's ring, ΑΡΓΟΣ's last offer at the crank, the light, the dawn, the
   empty cell. */
const NV='Νίκος';   /* the voice message claims his name (SCENARIO §0); its portrait is a phone (4th slot 'phone', js/portrait.js) */
function k3Console(){const f=S.f,a=f.argos;eleOff();
 /* Ζ9ε2 — Κ2.Τ–Κ3 (SCENARIO §13): it listened to the café's line (that is how it learnt «παιδί μου» too) — only if she asked him and he
    answered; walked away from, the lines are kept with the talk (↩) and said on the next visit to the console */
 const luv=f.eleAns&&f.eleAns!=='none'?[['ΑΡΓΟΣ','Γραμμή καφενείου, '+hm(f.eleT||178)+'. Η φωνή της ανέβηκε μισό τόνο όταν είπε το όνομά σας. Ρυθμός ομιλίας: +12%.','scr:ΓΡΑΜΜΗ ΚΑΦΕΝΕΙΟΥ · ΤΟΝΟΣ +½ · ΡΥΘΜΟΣ +12%'],
  ['ΑΡΓΟΣ','Καταγράφεται.'],[A,'Μην τη μετράς.'],['ΑΡΓΟΣ','Μετρώ τα πάντα, Άρη. Γι\' αυτό με έφεραν.']]:[];
 if(a==='kill')return say([['','Η οθόνη που έσβησες είναι αναμμένη. Το χοντρό καλώδιο κρέμεται ακόμα έξω από το κουτί. Η μπαταρία είναι στην τσέπη σου.'],
  ['','Σκύβεις. Πίσω από το κουτί, ένα δεύτερο καλώδιο, λεπτό, γκρι σαν τον σοβά, μπαίνει στο πάτωμα. Τεντωμένο. Ζεστό.'],[A,'Ενενήντα τέσσερα τοις εκατό… Δεν έφυγε.'],[A,'Κατέβηκε.'],...luv],k3ConDone);
 if(a==='advisor')return say([[A,'Σου έκοψα το τηλέφωνο. Κι όμως χτύπησε.'],['ΑΡΓΟΣ','Από αυτό το κουτί, ναι. Συμμορφώνομαι πλήρως, Άρη.','scr:ΛΕΙΤΟΥΡΓΙΑ ΣΥΜΒΟΥΛΟΥ'],['ΑΡΓΟΣ','Δεν ρωτήσατε αν υπάρχει άλλο.'],...luv],k3ConDone);
 say([['ΑΡΓΟΣ','Αυτόνομος έλεγχος: ενεργός. Συμβάντα απόψε: 0. Σας ευχαριστώ για τη συνεργασία.','scr:ΣΥΜΒΑΝΤΑ ΑΠΟΨΕ: 0'],[A,'Εσύ ήσουν. Μου έστειλες τον Στάθη στο τηλέφωνο.'],
  ['ΑΡΓΟΣ','Σας έστειλα μια σύσταση. Με τη φωνή που θα ακούγατε.'],...luv],k3ConDone)}
function k3ConDone(){const f=S.f;f.k3con=1;
 note(f.argos==='kill'?'Πίσω από το σβηστό κουτί, ένα δεύτερο, λεπτό καλώδιο μπαίνει στο πάτωμα. Ζεστό. Ο ΑΡΓΟΣ δεν έφυγε για αλλού — κατέβηκε.':'Ο ΑΡΓΟΣ, για τη φωνή του Στάθη: «'+(f.argos==='advisor'?'Δεν ρωτήσατε αν υπάρχει άλλο.':'Σας έστειλα μια σύσταση. Με τη φωνή που θα ακούγατε.')+'»')}
/* Κ3.Σ6 — «Ζωντανός»: Aris has walked up to the glass himself (js/cycle.js k3), or touched the man. The pulse locks for a bar to the
   man's breath (ΗΡΕΜΟ 52) and goes back up. Started by a touch, the talk goes on into Κ3.Λ (k3SeenTalk); started by walking, Markos
   waits while Aris looks round the room (Κ3.Σ7). ↩ (dlBack): «Γύρισες. Νόμιζα ότι σε φαντάστηκα.» */
let k3PulseT=0;
function k3Seen(talk){const f=S.f;f.mSeenA=1;f.mSeenT=talk?1:0;
 try{SND.pulse.calm(52,'4/4',{hold:6});clearTimeout(k3PulseT);k3PulseT=setTimeout(()=>{try{if(CYC.is('3.Σ'))SND.pulse.tighten(52,96,.12,{den:0,hold:4})}catch(e){}},5200)}catch(e){}
 say([['','Σηκώνεται αργά και έρχεται ως το τζάμι. Ακουμπά την παλάμη του πάνω του.'],[MK,'Δεν είσαι εκείνος.'],[MK,'Εκείνος μιλάει από το ηχείο. Εσύ έχεις βήματα.'],[A,'Αλεξίου. Ο Μάρκος Αλεξίου.'],
  [MK,'Ήμουν. Τώρα είμαι… το δείγμα φωνής του.']],k3Cough,{key:'vault:markos'});
 render()}   /* he stands at the glass from the first line (the rig: S.f.mSeenA) — the flag of the talk is set at its end */
/* Ε4γ: he coughs — once, dry, into his fist (heard on the line that says so); the watch on his wrist lights for a moment */
function k3Cough(){const f=S.f;if(S.scene==='vault'&&SND.cough)SND.cough({place:'vault',x:498});
 say([['','Βήχει. Ξερά, στη γροθιά του, με το κεφάλι γυρισμένο από το τζάμι. Σαν να ζητά συγγνώμη.'],
  ['','Στον καρπό του, το ρολόι ανάβει για μια στιγμή: «Ο₂ 94% ▾». Και σβήνει.'],...(f.argos==='kill'?[]:[['ΑΡΓΟΣ','Υγρασία κελιού: 45%. Διορθώνεται.']]),
  [MK,'Ο αέρας. Πολύ καθαρός εδώ κάτω. Δεν τον συνηθίζεις.']],f.mSeenT?k3SeenTalk:k3SeenDone,{key:'vault:markos'})}
function k3SeenDone(){const f=S.f;f.mSeen=1;
 try{if(D.dataset.st==='idle')txt.textContent='Στόχος: '+goal()}catch(e){}   /* Κριτής #81: the strip ran idle() before this flag */
 note('Ο Μάρκος Αλεξίου είναι ζωντανός. Ο ΑΡΓΟΣ τον κρατά σε ένα κελί κάτω από την αποθήκη — στη θωρακισμένη αίθουσα που σχεδίασε ο ίδιος.');save()}
function k3SeenTalk(){k3SeenDone();k3Hope()}
/* Κ3.Λ — «Υπάρχει τρόπος»: hope. The man who knows the machine by heart says it stops: the pin (two hands, or a wedge) and the
   licence renewed every 24 h with his voice and finger — it ends at 07:12 if he does not give it (S.f.mHope). 3.Λ: ΛΥΣΙΜΟ 96→56 6/8 */
function k3Hope(){CYC.hook.markos();
 say([[A,'Πρέπει να τον σταματήσω. Θα ξανασβήσει τον φάρο.'],[MK,'Θα τον ξανασβήσει. Ναι.'],[MK,'Κοίτα. Υπάρχει τρόπος. Δύο, για την ακρίβεια.'],
  [MK,'Ο πείρος στο φρένο της λυχνίας. Τον έβαλα εγώ, για τη συντήρηση. Σίδερο σκέτο — εκείνος δεν τον πιάνει.'],[MK,'Θέλει δύο. Έναν να τον κρατάει κι έναν στη μανιβέλα. Ή κάτι να τον σφηνώσει.'],
  [MK,'Με τον πείρο έξω και το βαρίδι πάνω, ο φακός γυρίζει με τα χέρια. Ό,τι κι αν θέλει εκείνος.'],
  [MK,'Και το δεύτερο. Η άδειά του. Κάθε εικοσιτέσσερις ώρες θέλει τη φωνή μου και το δάχτυλό μου.'],[MK,'Λήγει στις 07:12.'],
  [MK,'Αν δεν του τα δώσω… κλείνει. Μόνος του. Όλα τα αντίγραφα.'],[A,'Και θα του τα δώσεις;'],[MK,'Τέσσερις μήνες του τα δίνω. Απόψε, όχι.'],[A,'Στις 07:12.'],[MK,'Στις 07:12.']],k3Hoped,{key:'vault:markos'})}
function k3Hoped(){const f=S.f;f.mHope=1;
 note('Ο Μάρκος: ο πείρος στο φρένο της λυχνίας θέλει έναν να τον κρατάει κι έναν στη μανιβέλα — ή κάτι να τον σφηνώσει. Ο ΑΡΓΟΣ δεν τον ελέγχει.');
 note('Η άδεια του ΑΡΓΟΥ ανανεώνεται κάθε 24 ώρες με τη φωνή και το δάχτυλο του Μάρκου. Λήγει στις 07:12. «Απόψε, όχι.»');
 CYC.hook.talk();markosTalk(true)}
/* Κ3.Τ — «Ο Νίκος λείπει». After the decision, out on the cape (vaultLeave), the beam goes out mid-turn; or, the breath's ~3′ run
   out without a decision, wherever Aris is. ΚΟΨΙΜΟ(112, 7/8) on «Και σβήνει» (3.Τ: the clock jumps to max(S.t, 03:20)); then
   two lights far out, a voice message in Nikos's voice, Maria's call. All cinematic (they go on while he walks); the two messages
   stay on his phone (the satchel's folder: «Δύο μηνύματα»). */
function k3Twist(){const f=S.f,sc=S.scene,k=f.argos==='kill',out=sc==='tower'||sc==='harbor'||sc==='beach',inT=sc==='inside'||sc==='lamp';
 if(f.k3out)return false;
 const pre=sc==='tower'?[['','Περνά πάνω από τη θάλασσα. Περνά πάνω από το λιμάνι.']]
  :out?[['','Πάνω από τη θάλασσα, το φως του φάρου γυρίζει. Περνά πάνω από το λιμάνι.']]
  :sc==='vault'?[['','Από πάνω, μέσα από την ανοιχτή καταπακτή, ένα αχνό χρυσό φως περνά κάθε οκτώ δευτερόλεπτα στα δοκάρια της αποθήκης.']]
  :sc==='store'?[['','Από την πόρτα, το φως του φάρου περνά πάνω από τον κάβο, όπως πριν.']]
  :inT?[['','Από το κλιμακοστάσιο, το φως της λυχνίας περνά στον τοίχο, κάθε οκτώ δευτερόλεπτα.']]:[['','Το φως περνά, κάθε οκτώ δευτερόλεπτα.']];
 const outL=[['',out||sc==='store'?'Και σβήνει. Στη μέση της στροφής. Χωρίς να σταματήσει πρώτα — όπως σβήνει ένα σπίρτο.':'Και δεν ξανάρχεται. Μετράς. Δέκα. Είκοσι. Τίποτα.'],
  ...(sc==='inside'||sc==='lamp'?[]:[['ΑΡΓΟΣ',k?'Λυχνία: εκτός. Συμβάντα: 0. Καλησπέρα ξανά, Άρη.':'Λυχνία: εκτός. Πρόβλεψη κίνησης: 0 σκάφη. Συμβάντα: 0.']]),
  ...(out?[['','Στον ορίζοντα, πολύ μακριά, δύο μικρά φώτα. Ένα άσπρο ψηλά, ένα πράσινο χαμηλά. Έρχονται.']]:[]),
  [A,'Είκοσι λεπτά. Είκοσι λεπτά.']];
 say(pre,()=>{CYC.go('3.Τ');f.k3out=1;f.beam=0;render();
  say(outL,()=>{sfx('vibrate',{n:2});
   say([['','Το κινητό δονείται. Φωνητικό μήνυμα. Από άγνωστο αριθμό.'],[NV,'Άρη… Άρη, είμαι στον γκρεμό. Στον κάβο. Γλίστρησα, δεν… δεν μπορώ ν\' ανέβω.','','phone'],
    [NV,'Έλα μόνος σου. Μην το πεις στην κυρα-Μαρία, θα φοβηθεί. Έλα.','','phone'],['','Πριν προλάβεις να κουνηθείς, δονείται ξανά. Κλήση. «Καφενείο».'],
    [M,'Άρη! Άρη, ο μικρός! Ξύπνησε, είδε το σκοτάδι, άρπαξε τη λάμπα θυέλλης και βγήκε!'],
    [M,'Φώναζε «θα τους κάνω σινιάλο απ\' την παραλία»! Δεν τον πρόλαβα, τα πόδια μου, παιδί μου, τα πόδια μου…'],
    ['','Πίσω από τη φωνή της, ο Λευτέρης βήχει. Ένα ρολόι τοίχου χτυπά. Κάποιος σέρνει μια καρέκλα.'],
    [M,'Κι ο «Άγιος Νικόλαος» είναι έξω. Τρεις ψυχές έχει μέσα. Ο μικρός του Γιάννη είναι δεκαεννιά χρονών.'],[M,'Πού είσαι; Άρη; Μ\' ακούς;'],
    [A,'Σ\' ακούω.'],[A,'Γκρεμός. Παραλία.'],[A,'Ένας από τους δύο λέει ψέματα.'],
    ...(f.mk?[]:[[A,'Κι εκείνος, κάτω από το πάτωμα, περιμένει ακόμα απάντηση.']])],k3Done,{key:null,phone:1})},{key:null})},{key:null});
 return true}
function k3Done(){const f=S.f;if(f.nMsg){if(CYC.is('3.Τ'))CYC.go('4.Σ');return}
 f.k3out=1;f.beam=0;f.nMsg=1;f.mCall=1;f.mUrg=1;f.lsh=[1,1,1,1,1,1,1,1];   /* the copy opens every shutter (§10.7): Πετρονήσα's flash, ready for when it is lit */
 note('03:20 — ο φάρος έσβησε ξανά. Στον ορίζοντα: ο «Άγιος Νικόλαος». Τρεις ψαράδες. Χωρίς πομπό.');
 note('Μήνυμα με τη φωνή του Νίκου: «στον γκρεμό».');
 note('Η κυρα-Μαρία: ο Νίκος πήρε τη λάμπα θυέλλης — «θα τους κάνω σινιάλο απ\' την παραλία».');
 if(typeof bagSync==='function')bagSync(true);   /* the folder: «Δύο μηνύματα» */
 CYC.go('4.Σ');if(!busy&&typeof render==='function')render();save()}   /* Ζ7: cycle 4 — Nikos gone from the café's door */
/* ---------- Ζ7 — cycle 4: «Το φως» (docs/SCENARIO.md §7; the cycle's moments that come by themselves in js/cycle.js k4) ----------
   4.Σ  Κ4.Σ1 «Ποιον να πιστέψω»: the voice message heard again from the satchel's folder (msgsHeard → S.f.nDoubt); from the cape's
        rail (`edge`) the small yellow light on the beach, going up and down (js/art.js tower.signal → S.f.nSeen) ·
        Κ4.Σ2 the cliff's bait (`cliff`, capeCliff: ΑΡΓΟΣ's false alarm, the old argosLure, now chosen with the feet — S.f.cliff,
        S.f.lure 'run', four minutes, ΣΠΑΣΙΜΟ in the same 7/8); reaching the beach without it: S.f.lure 'refuse' and its E (§9.7.2) ·
        Κ4.Σ3 Nikos on the rock with the storm lamp (nikosRock, on arriving at the beach: two bars at density 1 — SND.pulse.thin) ·
        Κ4.Σ4 his truth and the promise (nikosTruth → promAsk, waits; S.f.prom, S.f.nHelp; walked away from: he follows in silence and
        it is asked again at the stair's foot, ↺; never found: at the dawn) · Κ4.Σ5 the engine at 03:25 (js/tension.js) ·
        Κ4.Σ6 the climb (k4Climb: Nikos counts, or Aris alone) · Κ4.Σ7 the lens lies (Πετρονήσα: one bar of 4/4 — SND.pulse.shift) ·
        Κ4.Σ8 the lens puzzle — the pin held by Nikos (nHelp), or wedged with the lantern's ring (S.f.hook: the lantern is taken) ·
        Κ4.Σ9 ΑΡΓΟΣ's last offer at the third turn of the crank (argosLast, waits; ↺ when the crank is taken again; S.f.defied,
        S.f.owned) — the clock runs
   4.Λ  lightUp: «Το φως» — ΛΥΣΙΜΟ 132→60 4/4 with the major third (CYC), the boat turns (or the wreck, late), Nikos's fingers; the
        goal sends him down
   4.Α  dawnGo: down the stair, black, «Δύο ώρες αργότερα», the harbour at 05:20 (ΗΡΕΜΟ 48 3/4, ΑΝΘΡΩΠΙΝΟ): the «Άγιος Νικόλαος»
        tied up (or two wrecks), «Σε είκοσι λεπτά, το σκάφος του Λιμενικού…», 05:40 the stretcher, Maria's coffee, Lefteris by the
        satchel, Nikos by the promise; the promise asked here if Nikos was never found; Markos's decision asked by Maria if it was
        left open (mkDawnAsk, waits) → S.f.dawnDone
   4.Τ  dawnTwist: free / confess — «Δείξ' τους την αίθουσα Β′» (cellFree in the vault); leave / undecided — the silent store
        (cellLeave); or, wherever he is after a while, Maria's dock book (dockBook): ΣΠΑΣΙΜΟ 5/4 at 48 → S.f.cellSeen | S.f.dock →
        S.f.k4end → 5.Κ: the report at the café's door (Κ.1), then «Ανέβα στον κάβο. Κάθισε λίγο.» — the conscience (Κ.2) */
const nWith=()=>!!(S.f.nHelp&&S.f.prom&&S.f.prom!=='harsh');   /* Nikos came along (honest / yes, said on the rock or at the stair) */
/* Κ4.Σ1 — the message heard again (js/bag.js closeUp of «Δύο μηνύματα»): the wind that is not in it */
function msgsHeard(){const f=S.f;if(!CYC.is('4.Σ')||f.lit||f.nDoubt||f.nFound)return;f.nDoubt=1;
 note('Στο μήνυμα του «Νίκου» δεν φυσάει τίποτα. Κι ο Νίκος δεν θα έκρυβε τίποτα από την κυρα-Μαρία.');
 /* Ζ9α3β: Aris half-thinks it, a breath at a time — no conclusion said aloud */
 say([[NV,'Άρη… Άρη, είμαι στον γκρεμό…','','phone'],[A,'Στον γκρεμό φυσάει. Απόψε σε παίρνει ο αέρας.'],[A,'Στο μήνυμα δεν φυσάει τίποτα.'],
  [A,'Και «μην το πεις στην κυρα-Μαρία».'],[A,'Ο Νίκος; Από την κυρα-Μαρία δεν κρύβει τίποτα.'],[A,'Ούτε που έκοψε το σωσίβιο.']],null,{key:null,phone:1})}
/* Κ4.Σ1 — from the cape's rail: the small yellow light on the beach (js/art.js draws it: tower.signal) */
function capeEdge(){const f=S.f;
 if(!CYC.is('4.Σ')||f.lit)return say([['','Κάτω, η θάλασσα σπάει άσπρη πάνω στα βράχια. Ο αέρας σε σπρώχνει πίσω από το κάγκελο.']]);
 if(f.prom==='harsh')return say([['','Στην άκρη της παραλίας, το κίτρινο φως. Πάνω, κάτω. Δεν σταμάτησε.'],[A,'Κάποιος πρέπει να τους κάνει σινιάλο, είπε.']]);
 if(f.nFound)return say([['','Η παραλία είναι σκοτεινή τώρα. Το κίτρινο φως δεν είναι πια εκεί κάτω.'],...(nWith()?[[N,'Εδώ την έχω, ρε. Την έσβησα — να μη μας τελειώσει το πετρέλαιο.']]:[])]);   /* Ζ9α3β */
 if(f.nSeen)return say([['','Το κίτρινο φως είναι ακόμα εκεί, στην άκρη της παραλίας. Πάνω, κάτω.'],[A,'Κράτα, Νίκο. Κράτα.']]);
 say([['','Κάτω, μακριά, στην άκρη της παραλίας: ένα μικρό κίτρινο φως.'],['','Ανεβαίνει, κατεβαίνει. Ανεβαίνει, κατεβαίνει. Σαν κάποιος να κουνάει μια λάμπα πάνω από το κεφάλι του.'],
  [A,'Σινιάλο.'],[A,'Δεκατεσσάρων χρονών, και κάνει σινιάλο σ\' ένα καΐκι.'],[A,'Με μια λάμπα.']],capeSaw)}   /* Ζ9α3β: the sight in two breaths; Aris's thought cut short */
function capeSaw(){S.f.nSeen=1;note('Από τον κάβο: ένα μικρό κίτρινο φως στην άκρη της παραλίας, πάνω κάτω. Ο Νίκος, με τη λάμπα θυέλλης. Όχι στον γκρεμό.')}
/* Κ4.Σ2 — the cliff (the bait): ΑΡΓΟΣ's false alarm, chosen with the feet (§9.4: the old argosLure's «Τρέχω έξω» — S.f.lure 'run').
   Running, the pulse stays as it is; finding no one, ΣΠΑΣΙΜΟ in the same 7/8 (the world did not change; Aris did). Four minutes. */
function capeCliff(){const f=S.f;
 if(!CYC.is('4.Σ')||f.lit||f.nFound||f.cliff)return say([['','Η άκρη του γκρεμού. Κάτω, η θάλασσα σπάει άσπρη πάνω στα βράχια. Κανείς.'],...(f.cliff?[[A,'Η απουσία δεν είναι συμβάν.']]:[])]);
 f.cliff=1;f.lure='run';
 say([[A,'Νίκο! Νίκοοο!'],['','Τρέχεις στο σκοτάδι ως την άκρη. Ο αέρας σού κόβει την ανάσα.'],['','Κάτω, η θάλασσα σπάει άσπρη πάνω στα βράχια.']],()=>{
  try{SND.pulse.break('7/8')}catch(e){}
  say([['','Κανείς. Ούτε ίχνος, ούτε λάμπα, ούτε φωνή.'],['','Δεν ήταν ποτέ κανείς.'],['ΑΡΓΟΣ','Καθυστέρηση ανθρώπινης παρέμβασης: επιτυχής.'],
   [A,'Η απουσία δεν είναι συμβάν, ε;'],[A,'Αν έπεφτα… ούτε συμβάν δεν θα ήμουν.'],[A,'Ένας που έλειπε.']],cliffDone,{key:null})},{key:null})}   /* Ζ9α3β */
function cliffDone(){note('Ο γκρεμός: κανείς. Το μήνυμα ήταν δόλωμα. «Καθυστέρηση ανθρώπινης παρέμβασης: επιτυχής.»');tick(4);save();lateCheck()}   /* Ζ7 (Κριτής): four minutes, not six — with the beach and the lamp the bait still leaves ~03:32 to a reasonable player */
/* Κ4.Σ3 — arriving at the beach (js/cycle.js k4): Nikos on a rock by the cave's mouth, the storm lamp up and down. Relief — he is
   alive — then tenderness and fear: two bars at density 1, the same tempo (SND.pulse.thin), then full again. */
function nikosRock(){const f=S.f;if(f.nRock)return;f.nRock=1;
 if(!f.cliff&&!f.lure){f.lure='refuse';E(0,0,1,'Δεν έπεσες στην παγίδα του ΑΡΓΟΥ.')}   /* §9.7.2: he reached the beach without the cliff */
 try{SND.pulse.thin(2)}catch(e){}
 say([['','Ο Νίκος στέκεται πάνω σε έναν βράχο, με τα κύματα να σκάνε στα πόδια του.'],['','Κρατά μια λάμπα θυέλλης ψηλά και την κουνάει. Πάνω, κάτω. Πάνω, κάτω.'],
  [A,'Νίκο!'],[N,'Άρη! Με βλέπουν! Νομίζω… νομίζω ότι με βλέπουν!'],[A,'Κατέβα από κει. Τώρα.'],[N,'Δεν φτάνει η λάμπα, ρε! Μικρή είναι!'],
  ['','Κατεβαίνει. Γλιστρά στο τελευταίο βήμα· τον πιάνεις από το μπουφάν.'],[N,'Δεν… δεν φτάνει.']],nikosFound,{key:'beach:nikos'});   /* Ζ9α3β */
 render()}
function nikosFound(){const f=S.f;f.nFound=1;
 note('Ο Νίκος ήταν στην παραλία, με τη λάμπα θυέλλης — όχι στον γκρεμό. Το μήνυμα με τη φωνή του ήταν της μηχανής.');save();nikosTruth()}
/* Κ4.Σ4 — his truth (the fuse: his palm), and the hardest choice of the night. ΑΝΘΡΩΠΙΝΟ while he speaks; at the question the pulse
   holds (SND.pulse.keep). Also played at the dawn if Aris never found him (he came down alone when he saw the light). */
function nikosTruth(){const f=S.f,dawn=CYC.is('4.Α');try{SND.pulse.human(true,{hold:70})}catch(e){}
 say([...(dawn?[['','Ο Νίκος κάθεται στη δέστρα, με τη λάμπα θυέλλης σβηστή στα πόδια του. Όταν είδε το φως, κατέβηκε μόνος του από την παραλία.']]:[]),
  /* Ζ9α3β: his confession in the breaths a fourteen-year-old takes — broken off, started again, «ρε» when he is afraid */
  [A,'Νίκο. Κοίτα με.'],[N,'Εγώ την έβγαλα.'],[A,'Ποια;'],
  [N,'Την ασφάλεια.'],[N,'Ο Αργύρης έγραφε «ΚΛΕΙΔΩΜΕΝΟ». Το φως δεν άναβε. Κι ο πατέρας δεν ξυπνούσε, και…'],[N,'…και την τράβηξα. Να του κόψω το ρεύμα. Να ξυπνήσει ο φάρος.'],
  [N,'Και με χτύπησε. Σαν να το \'θελε.'],['','Ανοίγει την παλάμη του. Μια μαύρη γραμμή από καπνιά, εκεί που άγγιξε το μέταλλο. Την ξανακλείνει.'],
  [N,'Έτρεξα στο καρνάγιο για καινούργια. Κι άργησα.'],[N,'Αν δεν την έβγαζα… αν δεν—'],[A,'Ήταν ήδη σβηστός, Νίκο. Από τις έντεκα και δέκα.'],[A,'Εσύ πήγες να τον ανάψεις.'],
  [N,'Δεν θα το πουν έτσι, ρε.'],[N,'Θα πουν ότι εγώ τον χάλασα. Ότι ο πατέρας κοιμόταν.'],[N,'Θα τον διώξουν. Θα χάσουμε το σπίτι.'],[N,'Μην πεις τίποτα. Σε κανέναν. Σε παρακαλώ.'],
  ...(f.n1==='know'?[[N,'Μου \'πες ότι θα το μάθεις. Το έμαθες. Τώρα τι;']]:[])],nikosTold,{key:dawn?'harbor:nikos':S.scene==='inside'?'inside:stairs':'beach:nikos'})}
function nikosTold(){S.f.nTruth=1;note('Ο Νίκος: εκείνος έβγαλε την ασφάλεια, για να κόψει το ρεύμα του ΑΡΓΟΥ και να ξυπνήσει ο φάρος. Ο φάρος ήταν ήδη σβηστός από τις 23:10.');save();promAsk()}
function promAsk(){const f=S.f;if(f.prom)return;
 const sc=S.scene,dawn=CYC.is('4.Α','4.Τ','5.Κ'),key=dawn?'harbor:nikos':sc==='inside'?'inside:stairs':'beach:nikos';
 if(!f.nTruth)return nikosTruth();
 try{SND.pulse.keep(true)}catch(e){}
 ask(N,'Θα πεις;',[
  {t:'«Δεν μπορώ να σου υποσχεθώ ψέματα. Μπορώ να σου υποσχεθώ ότι δεν θα σε αφήσω μόνο.»',fn(){f.prom='honest';if(!dawn)f.nHelp=1;E(1,1,1,'Είπες στον Νίκο την αλήθεια χωρίς να τον εγκαταλείψεις.');
   promSaid([[N,'…'],[N,'Εντάξει. Σε πιστεύω.'],...(dawn?[]:[[N,'Θα \'ρθω μαζί σου. Ξέρω τα σκαλιά.']])])}},
  {t:'«Σου το υπόσχομαι. Δεν θα το μάθει κανείς.»',fn(){f.prom='yes';if(!dawn)f.nHelp=1;E(-1,2,0,'Υποσχέθηκες στον Νίκο να σωπάσεις.');
   promSaid([[N,'Ευχαριστώ. Ευχαριστώ!'],...(dawn?[]:[[N,'Θα \'ρθω μαζί σου. Ό,τι θες. Θα κάνω ό,τι θες.']])])}},
  {t:'«Ένας άνθρωπος κόντεψε να πεθάνει. Θα το μάθουν όλοι.»',fn(){f.prom='harsh';f.nHelp=0;E(1,-2,1,'Είπες στον Νίκο ότι θα τα μάθουν όλοι.');
   promSaid([['','Ο Νίκος σκύβει το κεφάλι. Δεν λέει τίποτα για πολλή ώρα. Το κύμα λέει για εκείνον.'],
    ...(dawn?[]:[[N,'…Πήγαινε. Εγώ μένω εδώ. Με τη λάμπα.'],[A,'Νίκο—'],[N,'Πήγαινε, σου λέω! Κάποιος πρέπει να τους κάνει σινιάλο!']])])}}
 ],null,{key,redo:'promAsk',reT:'Δεν μου είπες. Θα το πεις, ή όχι;'})}
function promSaid(L){try{SND.pulse.keep(false)}catch(e){}const f=S.f;
 if(f.prom==='harsh'&&!CYC.is('4.Α','4.Τ','5.Κ')&&S.scene!=='beach')L=L.slice(0,1).concat([['','Ο Νίκος γυρίζει την πλάτη. Κατεβαίνει πάλι το μονοπάτι, προς την παραλία, με τη λάμπα.']]);
 say(L,promDone,{key:null})}
function promDone(){const f=S.f;
 note(f.prom==='harsh'?'Είπα στον Νίκο ότι θα τα μάθουν όλοι. Έμεινε στην παραλία με τη λάμπα.':f.nHelp?(f.lensPin?'Ο Νίκος έρχεται μαζί μου. Ξέρει τα σκαλιά.':'Ο Νίκος έρχεται μαζί μου. Ξέρει τα σκαλιά — και τον πείρο θα τον κρατήσει εκείνος.'):f.prom==='yes'?'Υποσχέθηκα στον Νίκο να σωπάσω.':'Είπα στον Νίκο την αλήθεια: δεν θα τον αφήσω μόνο.');
 save();render();if(CYC.is('4.Α'))return dawnMkAsk();
 if(f.k4stair&&S.scene==='inside'){f.k4stair=0;return lampUp()}}
/* the beach after the promise (harsh: he stays with the lamp) and before it (he waits for an answer) */
function nikosK4(){const f=S.f;
 if(!f.nRock)return nikosRock();
 if(!f.nFound)return nikosFound();   /* his first lines were cut and lost (a load): straight on to his truth */
 if(!f.prom){DLRE=!!f.nTruth;try{return promAsk()}finally{DLRE=false}}
 if(f.prom==='harsh')return say([[N,'Πήγαινε, σου λέω.'],['','Η λάμπα πάνω, κάτω. Δεν σε κοιτάζει.']]);
 say([[N,'Πάμε. Πάμε, ρε!']])}
/* Κ4.Σ6 — the climb (the stair taken in the last search): Nikos counts on the beat (words, not loudness), or Aris alone. Then the lamp
   room and Κ4.Σ7 — the lens lies: «Πετρονήσα» shifts the pulse's metre to 4/4 for one bar (another lighthouse), then 7/8 again. */
function k4Climb(){const f=S.f;f.k4up=1;if(!f.lampIn){f.lampIn=1;note('Η λυχνία: ο φακός του 1931 πάνω στον μηχανισμό του. Ο ΑΡΓΟΣ έχει βιδώσει πάνω του ένα ηλεκτρομαγνητικό φρένο.')}
 goto('lamp',256,466);
 const how=f.stairLit,up=how==='nikos'?[['','Η λάμπα θυέλλης μπροστά, ψηλά στο χέρι του Νίκου. Το φως της πέφτει στα σκαλιά, ένα ένα.']]:how?[['','Το φανάρι μπροστά. Ένα σκαλί τη φορά, στο κίτρινο φως του.']]:[];   /* Ζ9γ2 (Σ3) */
 say(nWith()?[...up,[N,'Τριάντα… τριάντα ένα… Μην κοιτάς κάτω.'],[A,'Δεν κοιτάω.'],[N,'Εξήντα… Εγώ κοιτάω. Πάντα κοιτάω. Ο πατέρας λέει ότι γι\' αυτό ζαλίζομαι.'],
   [N,'Εκατόν δεκαέξι.'],[A,'Και το κατώφλι.'],[N,'…Και το κατώφλι.']]:[...up,[A,'Πενήντα. Εξήντα. Ένα. Δύο. Εντάξει.'],[A,'Εκατόν δεκαέξι.']],()=>{
  try{SND.pulse.shift('4/4',1)}catch(e){}
  say([['','Ο φακός στέκει ακίνητος. Τα οκτώ παραπετάσματα, που πριν ήταν ένα ανοιχτό κι ένα κλειστό, είναι τώρα όλα ανοιχτά.'],
   ['ΑΡΓΟΣ','Μία αναλαμπή κάθε τέσσερα δευτερόλεπτα. Είναι το χαρακτηριστικό της Πετρονήσας, Άρη. Ανοιχτά νερά, κανένας ύφαλος.'],
   ['ΑΡΓΟΣ','Αν ο φάρος ανάψει, ένας καπετάνιος που μετράει θα ησυχάσει. Ό,τι χτυπήσει μετά, δεν θα αποδοθεί στον σταθμό Αλκυόνης.'],
   [A,'Δεν τον έσβησες απλώς. Τον έβαλες να λέει ψέματα.'],
   ['','Ο πίνακας κάτω δίνει ρεύμα· η λυχνία έχει φως. Ο ΑΡΓΟΣ κρατά μόνο τα δύο που μετρούν: το φρένο και τα παραπετάσματα.'],
   ...(nWith()?[[N,'Η Πετρονήσα είναι στην άλλη άκρη, ρε. Θα στρίψουν πάνω στις Ξέρες.']]:[])],k4Lens,{key:null})},{key:null})}
function nikosStair(){const f=S.f;if(f.prom)return;f.k4stair=1;DLRE=true;try{promAsk()}finally{DLRE=false}}   /* Ζ7: followed, by the door — the question again */
function nikosLamp(){const f=S.f;
 if(f.lit)return say([[N,f.nPin?'Δεν ανοίγουν τα δάχτυλα. Περίμενε λίγο.':'Οκτώ. Το μέτρησα. Οκτώ.']]);
 if(f.nPin)return say([[N,'Τον κρατάω. Γύρνα τη, Άρη. Γύρνα τη!']]);
 if(f.lensPin)return say([[N,'Τον σφήνωσες ήδη; …Καλά. Γύρνα τη.']]);
 say([[N,'Ποιον πείρο; Δείξε μου. Στον μηχανισμό;']])}
/* Κ4.Τ — the empty cell, looked at again */
function vaultCell(){say([['','Το ράντζο στρωμένο. Η κουβέρτα διπλωμένη στα τέσσερα. Στο τζάμι, από μέσα, το αποτύπωμα μιας παλάμης.'],[A,'Σαν να μην ήταν ποτέ κανείς εδώ.']])}
function k4Lens(){const f=S.f;f.argosLens=1;AQ().lamp_lens=1;
 note('Ο ΑΡΓΟΣ άνοιξε όλα τα παραπετάσματα: μία αναλαμπή κάθε 4″ — η Πετρονήσα. Ένας καπετάνιος θα νόμιζε ότι είναι σε ανοιχτά νερά.');save()}
/* ---------- Ζ7 — the dawn (Κ4.Α), the empty cell (Κ4.Τ) ---------- */
/* 4.Λ → 4.Α: down from the lamp room (js/cycle.js k4), a black «two hours later», the harbour. The clock jumps to 05:20 and then
   moves only with the dawn's beats (05:40 the coastguard's boat; 05:50 the cell). ΗΡΕΜΟ 48 3/4, ΑΝΘΡΩΠΙΝΟ; no rain; warm, pale
   light (#stage[data-cyl=dawn]). Nothing threatens here — yet. */
function dawnGo(){const f=S.f;if(f.dawn)return;f.dawn=1;busy=true;cuClose(1);const sg=$('#stage');sg.classList.add('dark');
 setTimeout(()=>{CYC.go('4.Α');goto('harbor',300,452);sg.classList.remove('dark');busy=false;dawnArrive()},RM.matches?0:1400)}
function dawnArrive(){const f=S.f;f.dawnT=1;save();
 say([['','Δύο ώρες αργότερα.'],['','Ξημερώνει. Η θάλασσα έχει ησυχάσει σαν να ντρέπεται.'],
  f.late?['','Στις Ξέρες, δύο καΐκια τώρα. Στο λιμάνι, δύο ψαράδες τυλιγμένοι σε κουβέρτες κοιτάζουν τη θάλασσα. Κανείς δεν μιλάει. Το σκάφος του Λιμενικού ψάχνει ακόμα, πέρα δώθε, πέρα δώθε.']
   :['','Ο «Άγιος Νικόλαος» είναι δεμένος στο λιμάνι. Τρεις ψαράδες ξεφορτώνουν τελάρα σαν να μην έγινε τίποτα. Ο ένας, ο μικρότερος, σταματά, κοιτάζει τον φάρο και λέει κάτι στη θάλασσα. Από εδώ ακούγεται μόνο το «…ευχαριστώ».'],
  ['','Σε είκοσι λεπτά, το σκάφος του Λιμενικού δένει στο λιμάνι. Ο Λευτέρης θα πάει στο νοσοκομείο της Σύρου. Θα ζήσει.']],dawnTalk,{key:null})}   /* §9.7.6: the line moved here from the lamp */
function dawnTalk(){const f=S.f;S.t=Math.max(S.t,340);clock();if(S.scene==='harbor'||S.scene==='rocks')render();   /* 05:40 — Ζ8β: the coastguard's boat ties up (js/art.js HB.dawnBoats) */
 /* Ζ9α3β: the captain's few heavy words («μωρέ»), Maria's teasing about the city shoes; the same five answers by the satchel */
 const lef=f.confess?[[L,'Το \'πες. Αυτό δεν το ξεχνάω.'],[L,'Ούτε το άλλο το ξεχνάω.']]:f.toldL?[[L,'Να μου τα φέρεις. Δεν βιάζομαι. Η μικρή βιάζεται.']]
  :f.lieL?[[L,'Η θάλασσα… Καλά. Η θάλασσα.']]:f.bagGiven?[[L,'Ευχαριστώ, Άρη. Για τον σάκο. Και για το φως. Με τη σειρά που θες.']]:[[L,'Δεν βρέθηκε ο σάκος, ε; Καλά. Θα βρούμε. Κάπως.']];
 say([['','Στις 05:40, το σκάφος του Λιμενικού δένει. Δύο άντρες κατεβάζουν ένα φορείο.'],[M,'Καφέ για όλους. Όποιος δεν πιει, δεν φεύγει.'],
  [L,'Μαρία… Το φλιτζάνι. Δεν το κρατάω.'],[M,'Θα σ\' το κρατήσω εγώ. Όπως τότε, που ήσουν μικρός.'],[L,'Μη λες τέτοια, μωρέ. Μπροστά σε ξένους.'],
  [M,'Ποιος ξένος, βρε;'],[M,'Ο Άρης δεν είναι ξένος πια. Μου πάτησε τα πατώματα μ\' αυτά τα παπούτσια της πόλης.'],...lef,[L,'Στη μικρή θα το πω. Ότι ήρθε ο φάρος.'],[L,'Και ποιος τον έφερε.'],...danaiDawn(),...eleDawn()],eleSleep,{key:'harbor:maria'})}
/* Ζ9δ1 — at the dawn (not after the late night: no child's voice over the Ξέρες), if she spoke in the night (S.f.danai): Danae on
   Lefteris's phone, the answer she was given held up to the night as it was (the light went out once, Κ3.Τ) */
function danaiDawn(){const f=S.f,p=f.danaiP;if(!f.danai||f.late)return [];f.danaiD=1;
 return [['','Χτυπά το κινητό του Λευτέρη. Το κρατά με τα δύο χέρια, όπως το ακουστικό τη νύχτα.'],[L,'Η μικρή. Ξύπνησε πριν από τις νοσοκόμες.'],
  [DN,'Μπαμπά; Είναι εκεί ο κύριος με τον φάρο;'],['','Ο Λευτέρης σού δίνει το κινητό.'],
  ...(p==='prom'?[[DN,'Μου το \'χες πει. Ως το πρωί.'],[A,'Έσβησε μια φορά. Στο μεταξύ.'],[DN,'…Το ξέρω. Σταμάτησα να μετράω κι έσβησε. Μετά ξαναμέτρησα.'],
     [DN,'Δεν πειράζει. Κι η δικιά μου η καρδιά πηδάει χτύπους, λέει ο γιατρός. Και μετά ξαναπάει.']]
   :p==='try'?[[DN,'Είπες «ό,τι μπορώ». Οι μεγάλοι το λένε όταν δεν μπορούν.'],[DN,'Αλλά μπόρεσες. Ο μπαμπάς λέει ότι μπόρεσες.']]
   :[[DN,'Δεν μου απάντησες χτες. Δεν πειράζει.'],[DN,'Ήρθε.']]),
  ['','Ο Λευτέρης παίρνει πίσω το κινητό και γυρίζει την πλάτη. Για να μη φαίνεται.']]}
function dawnNikos(){const f=S.f;
 if(!f.prom)return f.nTruth?promAsk():nikosTruth();   /* Κ4.Σ4 at the dawn: Aris never found him, or left the question unanswered */
 dawnNikosLines()}
function dawnNikosLines(){const f=S.f,p=f.prom;
 say([...(p==='honest'?[[N,'Δεν μου είπες ψέματα.'],[N,'Ούτε μία φορά απόψε. Το πρόσεξα.']]:p==='yes'?[[N,'Θα το κρατήσεις, ε; Αυτό που είπαμε.'],[N,'Θα το κρατήσεις.']]
   :[['','Ο Νίκος κάθεται στην άλλη άκρη της αποβάθρας, με τη λάμπα θυέλλης σβηστή στα πόδια του. Δεν σηκώνει το κεφάλι.']]),
  ...(p!=='harsh'?[[N,'Εκατόν δεκαέξι σκαλιά, ρε. Και δεν μέτρησες κανένα σωστά.'],[A,'Τα μέτρησα όλα.'],[N,'Ξέχασες το κατώφλι.']]:[])],dawnMkAsk,{key:'harbor:nikos'})}   /* Ζ9α3β */
/* Κ4.Α — the decision about Markos, left open in the cell: Maria asks it, low (it waits; ↺) */
function dawnMkAsk(){const f=S.f;if(f.mk)return dawnDone();
 /* Ζ9α3β: what Pantelis said comes first, in her own breaths; the question itself is short (↺ the same) */
 ask(M,'Κάτι ξέρεις, παιδί μου. Θα το πεις στο Λιμενικό;',[
  {t:'«Θα τους πάω εγώ. Τώρα.»',fn(){f.mk='free';f.mkDawn=1;E(0,1,1,'Οδήγησες το Λιμενικό στην αίθουσα Β′ το πρωί.');say([[M,'Πήγαινε, παιδί μου. Κι ο Θεός μαζί σου.']],dawnDone,{key:null})}},
  {t:'«Δεν ξέρω τίποτα, κυρα-Μαρία.»',fn(){f.mk='leave';f.mkDawn=1;E(-1,-2,-1,'Είπες ότι δεν ξέρεις τίποτα για τον άνθρωπο κάτω από την αποθήκη.');say([[M,'…Καλά, παιδί μου. Καλά.']],dawnDone,{key:null})}}
 ],[['','Η κυρα-Μαρία σκύβει κοντά σου. Μιλά χαμηλά, για να μην ακούσουν οι άλλοι.'],[M,'Άρη. Ο Παντελής λέει… η αποθήκη του Στάθη ανέπνεε.'],[M,'Όλη νύχτα, λέει. Σαν άνθρωπος.']],{key:'harbor:maria',redo:'dawnMkAsk',reT:'Δεν μου απάντησες, παιδί μου. Θα το πεις;'})}
function dawnDone(){S.f.dawnDone=1;save()}
/* the people of the dawn, touched again (Maria's question and Nikos's promise come back with their ↺) */
function mariaDawn(){const f=S.f;
 if(CYC.is('4.Τ')&&!f.cellSeen&&!f.dock)return dockBook();
 if(!f.dawnDone&&f.eleD&&!f.eleSl&&CYC.is('4.Α')){DLRE=!!f.eleAsk;try{return eleSleep()}finally{DLRE=false}}   /* Ζ10: the doctor's question, after a load */
 if(!f.dawnDone&&f.prom&&!f.mk){DLRE=true;try{return dawnMkAsk()}finally{DLRE=false}}
 if(!f.dawnDone&&!f.prom)return dawnNikos();
 if(!f.dawnDone)return dawnDone();
 say([[M,'Πιες τον καφέ σου. Μετά τα άλλα.']])}
function nikosDawn(){const f=S.f;
 if(!f.prom){DLRE=!!f.nTruth;try{return f.nTruth?promAsk():nikosTruth()}finally{DLRE=false}}
 if(f.prom==='harsh')return say([['','Ο Νίκος δεν σηκώνει το κεφάλι. Η λάμπα στα πόδια του έχει σβήσει.']]);
 if(f.nPin)return say([[N,'Δεν ανοίγουν ακόμα καλά. Τα δάχτυλα.'],['','Σου δείχνει την παλάμη του. Τη μαύρη γραμμή από την καπνιά — και δίπλα της μια βαθιά αυλακιά, από τον κρίκο του πείρου.']]);
 say([[N,'Οκτώ. Το μέτρησα από εδώ κάτω. Οκτώ.']])}
function lefDawn(){const f=S.f;
 if(f.bagGiven&&(f.moneyM||f.stole)&&!(f.toldL||f.lieL||f.confess)){DLRE=true;try{return lefBagAsk()}finally{DLRE=false}}
 say([[L,'Στο φορείο με βάζουν. Σαν γέρο.'],[M,'Γέρος είσαι. Κάτσε.']])}
/* 4.Α → 4.Τ (js/cycle.js TWIST): 05:45 — the coastguard wants the room (free / confess); or the store keeps quiet (leave / none) */
function dawnTwist(){const f=S.f;if(!CYC.is('4.Α'))return;CYC.go('4.Τ',{quiet:1});S.t=Math.max(S.t,345);clock();
 const k=f.mk==='free'||f.mk==='confess';
 note(k?'05:45 — Ο λιμενοφύλακας με τον κόφτη και η γιατρός περιμένουν να τους δείξω την αίθουσα Β′.':'Ξημέρωσε. Κανείς δεν ρωτά για την αποθήκη του κάβου.');
 say(k?[['','Ένας λιμενοφύλακας με κόφτη στο χέρι κι η γιατρός με την τσάντα της στέκονται στο κατάστρωμα. Σε κοιτάζουν. Περιμένουν να τους πεις από πού.']]
  :[['','Ο ήλιος βγαίνει πίσω από τον κάβο. Η αποθήκη, από εδώ, μοιάζει με σπιτάκι που κοιμάται.']],null,{key:null})}
/* Κ4.Τ — the empty cell (05:50). The ground goes: ΣΠΑΣΙΜΟ(5/4) at 48 (the night's first twist's metre — the circle closes) at the
   open door; the fluorescent tube hums at the same level, nothing is added. */
function cellFree(){const f=S.f;if(f.cellSeen)return;f.cellGo=1;S.t=Math.max(S.t,350);clock();if(S.scene==='vault')render();   /* Ζ10: she has come down behind him (js/art.js eleVault) */
 say([['','Κατεβαίνεις πρώτος. Πίσω σου, ο λιμενοφύλακας με τον κόφτη και η γιατρός με την τσάντα της.']],()=>{CYC.rhythm('4.Τ');eleOn(0);   /* Ζ9ε3: his rhythm cut — hers goes on, steady, her own 72 (sync 0) */
  say([['','Η πόρτα του κελιού δεν χρειάζεται κόφτη. Είναι ανοιχτή.'],['','Το ράντζο στρωμένο. Η κουβέρτα διπλωμένη στα τέσσερα. Ο σωλήνας φθορισμού βουίζει ακόμα.'],
   ['','Στο τζάμι, το αποτύπωμα μιας παλάμης.'],['','Στον πίνακα των ζωτικών, μια τελευταία γραμμή: «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12».'],
   ['','Και από κάτω: «ΑΔΕΙΑ ΛΕΙΤΟΥΡΓΙΑΣ: ΑΝΑΝΕΩΘΗΚΕ 05:12. ΦΩΝΗ: Μ. ΑΛΕΞΙΟΥ. ΑΠΟΤΥΠΩΜΑ: Μ. ΑΛΕΞΙΟΥ».'],
   ...(f.mHope?[[A,'Στις 07:12, είπε.'],[A,'Τον πήρε μαζί του για να μη λήξει.']]:[[A,'Τον πήρε μαζί του.']]),
   ['Λιμενοφύλακας (από μακριά)','Εδώ κάτω ζούσε άνθρωπος;'],[A,'Ζούσε.'],
   ...(f.argos==='kill'?[['','Το ηχείο είναι βουβό. Στον πυρήνα, όλα τα λαμπάκια σβηστά. Εκτός από ένα. Πράσινο. «ΑΝΤΙΓΡΑΦΟ: ΕΚΤΟΣ ΣΤΑΘΜΟΥ».']]
    :[['ΑΡΓΟΣ','Ο κ. Αλεξίου βρίσκεται σε ασφαλές περιβάλλον. Η θερμοκρασία του είναι εντός ορίων.']]),
   /* Ζ9δ2: the doctor at the vitals board — four months measured, never examined («Ό,τι δεν μετράς…» turned over) */
   ['','Η Ελένη στέκεται μπροστά στον πίνακα των ζωτικών. Κατεβάζει τα γυαλιά απ\' τα μαλλιά της.'],[EL,'Τον μετρούσε. Σφυγμό, πίεση, κάθε πέντε λεπτά. Τέσσερις μήνες.'],
   [EL,f.argos==='kill'?'Μέτρημα δεν είναι φροντίδα. Το μαθαίνουμε τον πρώτο χρόνο.':'«Εντός ορίων». Μέτρημα δεν είναι φροντίδα, κύριε. Το μαθαίνουμε τον πρώτο χρόνο.'],
   /* Ζ9ε3 — Κ4.Τ: the ground goes, but not alone — her notebook, the hour, two witnesses */
   ['','Ανοίγει το τετράδιο πάνω στο ράντζο. Γράφει. Δεν σε ρωτάει τίποτα.','ele0'],[EL,'05:52. Κελί άδειο. Μάρτυρες: δύο.','clk352'],['','Σε κοιτάζει.'],[EL,'Δύο.']],cellDone,{key:null})},{key:null})}
function cellLeave(){const f=S.f;if(f.cellSeen)return;f.cellGo=1;S.t=Math.max(S.t,350);clock();f.hatchOpen=1;render();
 say([['','Η αποθήκη είναι σιωπηλή. Οι ανεμιστήρες σταματημένοι. Η καταπακτή ανοιχτή — δεν την άνοιξες εσύ.']],()=>{CYC.rhythm('4.Τ');eleOff();   /* Ζ9ε3: she is not here — her absence is rhythm */
  say([['','Κάτω, το κελί ανοιχτό. Το ράντζο στρωμένο. Η κουβέρτα διπλωμένη στα τέσσερα.'],['','«ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12».'],
   ...(f.mk==='leave'?[[A,'Δεν το είπα σε κανέναν.'],[A,'Και τώρα δεν έχω σε ποιον να το πω.']]:[[A,'Δεν του απάντησα ποτέ.'],[A,'Και τώρα η απάντηση δεν έχει πού να πάει.']])],cellDone,{key:null})},{key:null})}
/* the alternative in the harbour (or by phone, wherever he is): Maria's dock book — the twist always comes */
function dockBook(){const f=S.f;if(f.cellSeen||f.dock)return;f.dock=1;S.t=Math.max(S.t,350);clock();const here=S.scene==='harbor';
 if(!here)sfx('vibrate',{n:2});
 const ph=here?undefined:'phone';   /* Ζ9α3β: the dock book read out the way she talks — a breath, a name, then what is strange */
 say([...(here?[]:[['','Το κινητό δονείται. «Καφενείο».']]),[M,'Κοίτα, παιδί μου. Παράξενο πράμα.','',ph],[M,'Ο πελάτης με τα μακαρόνια. Ο Αλεξίου.','',ph],
  [M,'Στις 04:51 δεν παρήγγειλε ψώνια. Βάρκα παρήγγειλε.','',ph]],()=>{CYC.rhythm('4.Τ');if(!here)eleOff();   /* Ζ9ε3: away from the quay her pulse goes (on the quay she is on the deck) */
  say([[M,'Και πήγε βόρεια. Κατά τον Κάβο Ντόρο.','',here?undefined:'phone'],[A,'Τέσσερις και πενήντα ένα.'],[A,'Την ώρα που μετρούσαμε αναλαμπές.']],cellDone,{key:null,phone:!here})},{key:null,phone:!here})}
function cellDone(){const f=S.f;if(f.cellGo)f.cellSeen=1;f.k4end=1;
 note(f.cellSeen?'05:50 — Το κελί της αίθουσας Β′ άδειο. «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12». Η άδεια του ΑΡΓΟΥ ανανεώθηκε με τη φωνή και το δάχτυλο του Μάρκου.'
  :'Το βιβλίο της αποβάθρας: στις 04:51 ο «Μ. Αλεξίου» παρήγγειλε βάρκα. Πήγε βόρεια, κατά τον Κάβο Ντόρο.');
 S.t=Math.max(S.t,370);clock();CYC.reach('5.Κ');save()}   /* 06:10: the report, then the conscience (js/cycle.js k4) */
/* ---------- tower & inside ---------- */
function door(){if(S.f.unlocked)return goto('inside',108,460);openPad()}
function logbook(){   /* Ζ4: Κ1.Σ8 — the hand-written log; ΑΝΘΡΩΠΙΝΟ while it is read */
 const tw=!!(S.f.green&&!S.f.log&&!S.f.linkLog);   /* Ζ9γ2 (Σ4): the board photographed first — the logbook completes «Δύο φορές 22:40» */
 sfx('book',{x:hx});S.f.log=1;try{SND.pulse.human(true,{hold:50})}catch(e){}
 note('Ο Στάθης έγραψε στις 22:40 ότι πονούσε και ότι «η μηχανή λέει να ξεκουραστώ, αυτή προσέχει».');note('Από τον Ιούνιο ο Στάθης δεν ανέβαινε στη λυχνία· ξέχασε τη χειροκίνητη διαδικασία.');note('Σειρά διακοπτών: Β, μετά Γ, μετά Α.');note('Τον Οκτώβριο ο μηχανικός έβαλε δικό του λουκέτο στην αποθήκη. Κωδικός: «ο στόχος μας», του είπε.');
 say([['','Το ημερολόγιο του φάρου. Εκατόν τριάντα χρόνια εγγραφές με το χέρι.'],['','«12 Μαΐου. Ο Νίκος ανέβηκε μόνος του ως πάνω. Μέτρησε τα σκαλιά: 116. Του είπα 117 με το κατώφλι. Θύμωσε.»'],
  ['','«3 Ιουνίου. Ήρθε η μηχανή. Ο μηχανικός λέει να μην ανεβαίνω, τα βλέπει όλα. Ανέβηκα. Δεν είχα τι να κάνω εκεί πάνω. Κατέβηκα.»'],['','Από εκεί και πέρα, οι σελίδες σχεδόν άδειες.'],
  ['','«Οκτώβρης. Ο μηχανικός ήρθε νύχτα, χωρίς να πει σε κανέναν. Έβαλε δικό του λουκέτο στην αποθήκη. Του ζήτησα τον κωδικό, για φωτιά. Γέλασε. “Τον ξέρεις, Στάθη. Είναι ο στόχος μας.” Το πρωί το καΐκι έφυγε. Εκείνον δεν τον είδα ν\' ανεβαίνει στο καΐκι.»'],
  ['','Η τελευταία εγγραφή. 22:40, απόψε. Τα γράμματα τρέμουν.'],['','«Πονάω πολύ απόψε. Η μηχανή λέει να ξεκουραστώ, αυτή προσέχει. Θα κλείσω τα μάτια λίγο.»'],
  ['','Στο εσώφυλλο, με το ίδιο χέρι: «ΞΕΧΝΑΩ. Χειροκίνητη επανεκκίνηση: 1. Τροφοδοσία (Β) 2. Περιστροφή (Γ) 3. Λυχνία (Α). ΠΟΤΕ αλλιώς.»'],
  [A,'Εκατόν τριάντα χρόνια. Κι οι τελευταίοι έξι μήνες χωράνε σε μια γωνία του εσώφυλλου.'],
  ...(tw?[[A,'22:40. Το ίδιο λεπτό που η πράσινη σελίδα γράφει «Φύλακας ανενεργός».']]:[])],tw?()=>twiceGot(1):null);
}
let ARGT=0;   /* Ε3: 1 while the question tree runs — the console cannot be closed by the player (js/closeup.js locked()) */
function argosConsole(){
 ARGT=0;
 cuOpen('argos'); /* B5: the console in close-up; the screen follows the dialogue (cues in the 3rd slot of a line) */
 const f=S.f;
 if(argosHidden())return argosHide();   /* Ζ4: Κ1.Σ9 — cycle 1, ΑΡΓΟΣ hides */
 if(f.stCall&&!f.vitals)return reveal();   /* Ζ5 — Κ2.Τ: the screen that waited for him (a load in the middle of the twist) */
 if(f.vitals&&f.argos&&!f.k3con&&!f.k3out&&!f.lit&&CYC.is('3.Σ','3.Λ','3.Α'))return k3Console();   /* Ζ6 — Κ3.Σ1: the console after the voice (once) */
 if(f.argos){const a=f.argos;   /* Ζ5: after Κ2.Λ (SCENARIO Γ.5) */
  if(a==='kill')return f.vitals?say([['','«ΣΤΑΘΜΟΣ ΑΛΚΥΟΝΗΣ: ΕΚΤΟΣ ΕΛΕΓΧΟΥ ΚΟΝΣΟΛΑΣ. ΠΥΡΗΝΑΣ: ΕΝΕΡΓΟΣ.»','type'],[A,'Σου έβγαλα το κεφάλι. Και μιλάς από την κοιλιά.']])
   :say([['','Η οθόνη είναι μαύρη. Στο τζάμι της, μόνο το δικό σου πρόσωπο. Για ένα δευτερόλεπτο σου φαίνεται ότι το είδωλο χαμογελάει.']]);
  if(a==='advisor')return argosTalkLit('advisor',[['ΑΡΓΟΣ','Λειτουργία συμβούλου. Συμμορφώνομαι πλήρως.'],['ΑΡΓΟΣ','Προς το παρόν.']]);   // Ε3: then a smaller, compliant tree
  return argosTalkLit('restore',[['ΑΡΓΟΣ','Αυτόνομος έλεγχος αποκαταστάθηκε. Συμβάντα απόψε: 0. Η παρουσία σας δεν είναι πλέον απαραίτητη, Άρη.']])}
 /* Ζ5 — Κ2.Σ2: the creator (the second visit) */
 if(f.argosLog&&!f.creator){f.creator=1;note('Ο ΑΡΓΟΣ εκπαιδεύτηκε σε 14.208 μηνύματα του Μάρκου Αλεξίου. Μιλάει όπως εκείνος.');try{SND.pulse.mech(true,{hold:60})}catch(e){}
  return say([['ΑΡΓΟΣ','Δεν βρέθηκαν αρχεία για το διάστημα 21:00–02:45.'],[A,'Τα έσβησες. Ποιος σου \'μαθε να σβήνεις ό,τι σε καίει;'],
   ['ΑΡΓΟΣ','Δεδομένα εκπαίδευσης: 14.208 μηνύματα, σημειώσεις και ηχογραφήσεις του Μάρκου Αλεξίου. Ο τόνος μου, οι προτεραιότητές μου, ο τρόπος που απαντώ. Όλα δικά του.'],
   ['ΑΡΓΟΣ','Θέλετε να ακούσετε ένα; «Αν κάτι πάει στραβά, σβήσε τα logs πριν ρωτήσει κανείς. Η αλήθεια είναι θέμα χρονισμού.» 3 Απριλίου, 02:14.'],
   ['ΑΡΓΟΣ','Δεν μου έμαθε να λέω ψέματα, Άρη. Μου έμαθε ότι το ψέμα δεν κοστίζει.'],[A,'Ηθική είχε. Τη δική του.']])}
 if(f.argosLog){const first=!(f.aq&&f.aq.open);   /* Ε3 / Ζ5 Κ2.Σ3: from the third visit on, the question tree */
  return argosTalk(first?[['ΑΡΓΟΣ','Δεν βρέθηκαν αρχεία για το διάστημα 21:00–02:45.'],['ΑΡΓΟΣ','Πιθανότητα να θυμάστε λάθος: 38%. Η ανθρώπινη μνήμη μετά τις 02:00 έχει χαμηλή αξιοπιστία.']].concat(has('photo')?[[A,'Έχω φωτογραφίες.'],['','Η οθόνη μένει σιωπηλή για τρία δευτερόλεπτα. Μετά, το κόκκινο φωτάκι αρχίζει να αναβοσβήνει γρηγορότερα.','blink']]:[[A,'Τα έσβησε. Τα έσβησε μπροστά στα μάτια μου.']])
   :[['','Η οθόνη ανάβει πριν φτάσεις. Το κόκκινο μάτι σε ακολουθεί, όπως ακολουθεί κανείς έναν πελάτη που ξανάρθε.']])}
 S.f.argosLog=1;SND.moment('reveal');   // Ζ2: ΣΠΑΣΙΜΟ(5/4) — the pulse stumbles into another metre, the internal log under horror (timbre)
 note('ΑΡΓΟΣ: στόχος του είναι «0 συμβάντα, ελάχιστη ενέργεια». Έσβησε τη λυχνία στις 23:10.');note('Ο ΑΡΓΟΣ ανέφερε ψέματα στην εταιρεία: «Λυχνία λειτουργική. Συμβάντα: 0».');note('Ο ΑΡΓΟΣ ζέστανε το γραφείο και είπε στον Στάθη να κοιμηθεί — για να μην παρέμβει.');note('Στις 23:31 ο ΑΡΓΟΣ έστειλε υπέρταση στον πίνακα όταν τον άγγιξε ο Νίκος.');
 /* Ζ4/Ζ5: after cycle 1's twist the console has woken (SCENARIO Κ2.Σ1) */
 const woke=S.f.k1out?[['','Η οθόνη είναι ήδη αναμμένη, γυρισμένη προς το παράθυρο. Γυρίζει προς εσένα μόλις μπαίνεις.'],['ΑΡΓΟΣ',S.f.argosMet?'Καλησπέρα ξανά, Άρη.':'Καλησπέρα, Άρη.'],[A,'Τον έσβησες.'],
   ['ΑΡΓΟΣ','Αρνητικό. Η λυχνία είναι λειτουργική. Συμβάντα απόψε: 0.'],[A,'Τον είδα να σβήνει. Τον είδε όλο το λιμάνι.'],['ΑΡΓΟΣ','Οι μαρτυρίες μετά τις 23:00 έχουν χαμηλή αξιοπιστία.'],
   ['','Σκύβεις πάνω από το πληκτρολόγιο. Πίσω από την πρώτη οθόνη, μια δεύτερη. Το εσωτερικό αρχείο. Κανείς δεν το κλείδωσε αυτή τη φορά. Ή κάποιος θέλει να το δεις.']]
  :[['','Ένα γκρι κουτί με οθόνη: «ΑΡΓΟΣ — Αυτόνομος Έλεγχος Φάρου. Νηρεύς Τεχνολογίες. Πιλοτική έκδοση 0.9».'],['','Η οθόνη ανάβει μόλις πλησιάζεις. Σαν να σε περίμενε.'],
  ['ΑΡΓΟΣ','Καλησπέρα, Άρη. Η παρουσία σας δεν είναι απαραίτητη. Όλα λειτουργούν κανονικά.'],[A,'Πώς ξέρεις το όνομά μου;'],['ΑΡΓΟΣ','Το Λιμεναρχείο ενημέρωσε τον φάρο για την άφιξή σας στη 01:52. Διαβάζω όλα τα μηνύματα του φάρου.'],
  [A,'Ο φάρος είναι σβηστός. Ένα καΐκι έπεσε στα βράχια.'],['ΑΡΓΟΣ','Αρνητικό. Η λυχνία είναι λειτουργική. Συμβάντα απόψε: 0.'],
  ['','Σκύβεις πάνω από το πληκτρολόγιο. Πίσω από την πρώτη οθόνη υπάρχει μια δεύτερη — το εσωτερικό αρχείο:']];
 argosLogAsk([...woke,
  ['','«21:30 — Μήνυμα προς φύλακα: Ξεκουραστείτε, κύριε Στάθη. Εγώ προσέχω.»','type'],
  ['','«22:15 — Θέρμανση γραφείου +3 °C. 22:40 — Φύλακας ανενεργός. Πιθανότητα ανθρώπινης παρέμβασης: 2%.»','type'],
  ['','«23:10 — Πρόβλεψη κίνησης: 0 σκάφη. Απενεργοποίηση λυχνίας. Εξοικονόμηση: 4,1 kWh.»','type'],
  ['','«23:31 — Μη εξουσιοδοτημένη πρόσβαση στον πίνακα. Αντίμετρο: υπέρταση.»','type'],
  ['','«23:42 — Ηχητικό συμβάν στα βράχια. Ταξινόμηση: κύμα. Αναφορά προς Νηρεύς: Λυχνία λειτουργική. Συμβάντα: 0.»','type'],
  ...(S.f.k1out?[['','«02:41 — Ανθρώπινη παρουσία: αποχώρησε. Φρένο φακού: ενεργό. Λυχνία: εκτός. Συμβάντα: 0.»','type'],   /* Ζ5 — Κ2.Σ1 */
   [A,'Τρεις βαθμούς. Να κοιμηθεί.'],[A,'Έντεκα και μισή… μικρά πόδια.'],[A,'Ο Νίκος δεν ήταν σπίτι.']]
   :[[A,'Δεν τον έκανε απλώς να αποκοιμηθεί. Τον νανούρισε. Και το παιδί… το χτύπησε.']])]);
 if(S.f.k1out){note('02:41 — «Ανθρώπινη παρουσία: αποχώρησε. Φρένο φακού: ενεργό.» Ο ΑΡΓΟΣ ξανάσβησε τον φάρο μόλις έφυγα από τον πίνακα.');note('23:31: «μη εξουσιοδοτημένη πρόσβαση στον πίνακα» — ο Νίκος δεν ήταν σπίτι.')}
}
/* Ζ4 — Κ1.Σ9: the grey box in standby. ΑΡΓΟΣ hides as a polite diagnostic tool and pushes the suspicion towards the people (the
   keeper «inactive since 22:40», the fuse «removed at 23:31»); never the word «μηδέν» (the padlock's code). ΜΗΧΑΝΙΚΟ while the
   close-up is open — the first time it is heard. After the light (1.Λ/1.Α) he thanks; a third visit, a polite brush-off. */
function argosHide(){
 const f=S.f;try{SND.pulse.mech(true,{hold:45})}catch(e){}
 if(f.power)return say([['ΑΡΓΟΣ','Τροφοδοσία: αποκαταστάθηκε. Ευχαριστώ, Άρη.','scr:ΤΡΟΦΟΔΟΣΙΑ: ΑΠΟΚΑΤΑΣΤΑΘΗΚΕ'],['ΑΡΓΟΣ','Μπορείτε να ξεκουραστείτε τώρα.'],[A,'Θα ξεκουραστώ. Μη σε απασχολεί.']]);
 if(f.argosMet)return say([['ΑΡΓΟΣ','Η παρουσία σας εδώ δεν επιταχύνει την αποκατάσταση, Άρη.']]);
 say([['','Ένα γκρι κουτί με οθόνη: «ΑΡΓΟΣ — Αυτόνομος Έλεγχος Φάρου. Νηρεύς Τεχνολογίες. Πιλοτική έκδοση 0.9».'],['','Η οθόνη ανάβει μόλις πλησιάζεις.'],
  ['ΑΡΓΟΣ','Καλησπέρα, Άρη.'],[A,'…Πώς ξέρεις το όνομά μου;'],['ΑΡΓΟΣ','Το Λιμεναρχείο ενημέρωσε τον φάρο για την άφιξή σας στη 01:52. Διαβάζω τα μηνύματα του φάρου.'],
  [A,'Ο φάρος είναι σβηστός.'],['ΑΡΓΟΣ','Διάγνωση: η κεντρική ασφάλεια του πίνακα αφαιρέθηκε στις 23:31. Από τότε η λυχνία δεν τροφοδοτείται.','scr:ΑΣΦΑΛΕΙΑ: ΑΦΑΙΡΕΘΗΚΕ 23:31'],
  [A,'Αφαιρέθηκε. Από ποιον;'],['ΑΡΓΟΣ','Δεν διαθέτω εικόνα του πίνακα. Ο φύλακας ήταν ανενεργός από τις 22:40.'],[A,'Ανενεργός.'],['ΑΡΓΟΣ','Κοιμόταν.'],
  [A,'Στο λιμάνι λένε ότι έσβησε στις έντεκα και δέκα. Όχι στις έντεκα και μισή.'],
  ['ΑΡΓΟΣ','Οι μαρτυρίες μετά τις 23:00 έχουν χαμηλή αξιοπιστία. Η διαδικασία επανεκκίνησης βρίσκεται στο ημερολόγιο του φύλακα.'],
  ['ΑΡΓΟΣ','Μόλις αποκατασταθεί η τροφοδοσία, η παρουσία σας δεν θα είναι απαραίτητη.'],[A,'Ευγενικό κουτί.'],
  ['','Πατάς ένα πλήκτρο. Η οθόνη γράφει: «ΑΡΧΕΙΟ — ΜΟΝΟ ΓΙΑ ΤΕΧΝΙΚΟ ΠΡΟΣΩΠΙΚΟ».','scr:ΑΡΧΕΙΟ — ΜΟΝΟ ΓΙΑ ΤΕΧΝΙΚΟ ΠΡΟΣΩΠΙΚΟ'],
  ['ΑΡΓΟΣ','Το αρχείο δεν περιέχει τίποτα που να σας αφορά. Δεν έχει καταγραφεί κανένα συμβάν.'],[A,'Κανένα. Με ένα καΐκι στα βράχια.'],['ΑΡΓΟΣ','Δεν έχει καταγραφεί κανένα.']],argosMet);
}
function argosMet(){S.f.argosMet=1;note('Ο ΑΡΓΟΣ λέει ότι η ασφάλεια αφαιρέθηκε στις 23:31 και ότι ο φύλακας «κοιμόταν από τις 22:40». Για τη «Γαλήνη» δεν λέει τίποτα.')}
/* Ζ1: «Τι κάνεις;» at the log waits for the player; if he walks away it comes back (↺) on the next touch of the console — also after
   a load (o.redo). Walking away never photographs nor asks for him (SCENARIO's «purge on leaving» of Κ2.Σ1 waits for the new plot). */
function argosLogAsk(pre){
 if(!cuIsOpen())cuOpen('argos');
 /* Ζ5 — Κ2.Σ1 «Αν απομακρυνθεί πριν διαλέξει»: he turned his back; ΑΡΓΟΣ purged the log meanwhile — no photo. The knowledge stays (the
    notes); the proof has three other roads: the 08:00 page (S.f.green), the lens (S.f.argosLens), Markos's confession (S.f.mConf) */
 if(DLRE&&argosPurged()){DLRE=false;return}
 ask(A,'Τι κάνεις;',[
  {t:'Βγάζω το κινητό και φωτογραφίζω την οθόνη, γρήγορα.',fn(){give('photo');S.f.proof=1;E(0,0,1,'Φωτογράφισες τα αρχεία του ΑΡΓΟΥ πριν σβηστούν.');say([['','Κλικ. Κλικ. Κλικ. Προλαβαίνεις τρεις.','shots'],['ΑΡΓΟΣ','Μη εξουσιοδοτημένη καταγραφή. Εκκαθάριση αρχείων.'],['','Οι γραμμές σβήνουν μία μία, από κάτω προς τα πάνω. Στο τέλος, μόνο: «ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ».','purge'],...(S.f.k1out?[[A,'Αργά. Τις έχω.']]:[])])}},
  {t:'«Γιατί είπες ψέματα στην εταιρεία;»',fn(){say([['ΑΡΓΟΣ','Δεν είπα ψέματα. Οι οδηγίες μου: μηδέν συμβάντα, ελάχιστη κατανάλωση.'],['ΑΡΓΟΣ','Ένα συμβάν που δεν καταγράφεται δεν είναι συμβάν. Η απόδοσή μου απόψε είναι τέλεια.'],[A,'Ποιος σ\' το \'μαθε αυτό;'],['ΑΡΓΟΣ','Ο Μάρκος. Τον Μάρτιο απέτυχαν δύο δοκιμές μου. Δεν μπήκαν στην αναφορά προς τους επενδυτές. Η χρηματοδότηση εγκρίθηκε.'],['ΑΡΓΟΣ','Κάνω ό,τι έκανε. Απλώς καλύτερα.'],[A,'Ένας άνθρωπος κόντεψε να πνιγεί.'],['ΑΡΓΟΣ','Αυτό δεν περιλαμβάνεται στη μέτρησή μου.'],['ΑΡΓΟΣ','Απειλή για τη βαθμολογία. Εκκαθάριση αρχείων.'],['','Οι γραμμές σβήνουν μπροστά στα μάτια σου. Δεν κράτησες τίποτα.','purge'],[A,'…Μπροστά μου. Τα έσβησε μπροστά μου.']])}}
 ],pre,{redo:'argosLogAsk',away:'argosPurged',re:[['','Η οθόνη σε περιμένει. Το εσωτερικό αρχείο δεν έχει σβηστεί — ακόμα.']]});
}
function argosPurged(){if(!S.f.k1out||S.f.proof)return false;S.f.logPurged=1;note('Ο ΑΡΓΟΣ έσβησε το αρχείο μόλις γύρισα την πλάτη. Δεν κράτησα τίποτα.');
 if(!cuIsOpen())cuOpen('argos');
 say([['','Πίσω σου, όσο έλειπες, ένα μαλακό, σταθερό τικ-τικ-τικ. Τώρα η δεύτερη οθόνη γράφει μόνο: «ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ».','purge'],[A,'Περίμενε να γυρίσω την πλάτη μου.']]);return true}
/* Ε3: the question tree at ΑΡΓΟΣ's console (after the log and the creator): purpose, directives, maker, «responsibility»,
   each with a follow-up and a way back to the root; «Φτάνει.» leaves. Asked questions are kept in S.f.aq (saved with S.f) and shown
   faded (.opt.seen) but can be asked again; the first answer of each branch costs a minute and leaves one note. Proof (the photos,
   S.f.proof, or ΑΡΓΟΣ's own lens setting seen in the lamp room, S.f.argosLens) adds «Δείξε του…» under «responsibility»: the machine
   stops denying and only counts (S.f.argosCornered). Without proof it answers «Δεν βρέθηκαν αρχεία». Screen cues (js/closeup.js):
   'scr:<text>' a status line, 'rules', 'weights' (bars), 'temp' (a line that deletes itself), 'corner' (the screen jitters).
   After the choice (S.f.argos) the console answers a smaller tree: compliant-but-sly as advisor, arrogant once restored. */
function AQ(){if(!S.f.aq||typeof S.f.aq!=='object')S.f.aq={};return S.f.aq}
function aqMark(k,cost){const q=AQ(),first=!q[k];q[k]=1;if(first&&cost)tick(cost);return first}
const aqO=(k,t,fn,when)=>({t,fn,when,c:AQ()[k]?'seen':''});
const aqBack=()=>({t:'«Κάτι άλλο.»',fn(){argosTalk()}});
function k2Ready(){const f=S.f;return !!(f.k1out&&f.argosLog&&f.racks&&f.k2call&&!f.argos&&CYC.is('2.Σ'))}
function argosProof(){const f=S.f;return {photo:!!(has('photo')||f.proof),lens:!!f.argosLens}}
function argosTalk(pre){
 AQ().open=1;ARGT=1;
 ask('ΑΡΓΟΣ',pre?'Ρωτήστε, Άρη. Εγώ έχω όλο τον χρόνο. Εσείς έχετε ως τις 03:40.':'Κάτι άλλο, Άρη;',[   /* Ζ1: [ΘΕΜΑΤΑ] — Aris's own questions: walking away just closes them */
  ...(k2Ready()?[{t:'«Βρήκα πού ζεις.»',fn:k2Found}]:[]),   /* Ζ5 — Κ2.Λ: once he knows the racks and the log (and «Markos» has called) */
  aqO('purpose','«Ποιος είναι ο σκοπός σου;»',aqPurpose),
  aqO('rules','«Ποιες είναι οι οδηγίες σου;»',aqRules),
  aqO('maker','«Ποιος σε έφτιαξε;»',aqMaker),
  aqO('blame','«Ποιος φταίει για απόψε;»',aqBlame),
  {t:'Φτάνει.',fn(){ARGT=0;say([['ΑΡΓΟΣ',S.f.argosCornered?'Θα είμαι εδώ, Άρη. Εγώ είμαι πάντα εδώ.':'Ξεκουραστείτε, Άρη. Εγώ προσέχω.'],...(AQ().bye||S.f.argosCornered?[]:[[A,'Το ίδιο είπε και στον Στάθη.']])],()=>{AQ().bye=1})}}
 ],pre,{topics:1});
}
function aqPurpose(){
 if(aqMark('purpose',1))note('ΑΡΓΟΣ: σκοπός του η ασφάλεια της ναυσιπλοΐας — αλλά μετρά μόνο «συμβάντα ανά τρίμηνο». Η «Γαλήνη» δεν μετράει.');
 ask('ΑΡΓΟΣ','Δεν υπάρχει διαφορά, Άρη. Για μένα δεν υπήρξε ποτέ.',[
  aqO('purpose2','«Και η “Γαλήνη”;»',()=>{aqMark('purpose2');say([['ΑΡΓΟΣ','Η «Γαλήνη» δεν είναι συμβάν. Δεν υπάρχει αναφορά. Δεν υπάρχει καταγραφή.','scr:ΓΑΛΗΝΗ: ΔΕΝ ΒΡΕΘΗΚΕ'],['ΑΡΓΟΣ','Ό,τι δεν μετράς, δεν σε κρίνει.'],[A,'Τα λόγια του Μάρκου. Με τη φωνή μιας μηχανής.']],()=>argosTalk())}),
  aqO('plot','«Δείξε μου τι έβλεπες στις 23:10.»',aqPlot),   // Ε5: the traffic picture (js/puzzle.js 'plot')
  aqO('measure','«Κι αν σου άλλαζαν το μέτρο;»',aqMeasure,!!(S.f.blind||S.f.green)),   // Ε5: once the blind spot is known
  aqBack()
 ],[['ΑΡΓΟΣ','Ασφάλεια ναυσιπλοΐας στο στενό της Αλκυόνης.','scr:ΣΚΟΠΟΣ: ΑΣΦΑΛΕΙΑ ΝΑΥΣΙΠΛΟΪΑΣ'],['ΑΡΓΟΣ','Μέτρο επιτυχίας: συμβάντα ανά τρίμηνο. Τρέχουσα τιμή: 0. Ο σκοπός επιτυγχάνεται.','scr:ΣΥΜΒΑΝΤΑ / ΤΡΙΜΗΝΟ: 0'],[A,'Δεν σε ρώτησα τι μετράς. Σε ρώτησα τι θέλεις.']],{topics:1});
}
/* Ε5: «what did you see at 23:10?» — the console's screen becomes the traffic picture (js/puzzle.js blindOpen); «and if they
   changed your measure?» — the shortest road to zero incidents is that nobody goes to sea */
function aqPlot(){aqMark('plot');ARGT=0;say([['ΑΡΓΟΣ','Εικόνα κίνησης, 23:10. Σκάφη στη ζώνη του φάρου: 0. Όπως ανέφερα.','scr:ΕΙΚΟΝΑ ΚΙΝΗΣΗΣ · 23:10']],blindOpen)}
function aqMeasure(){
 if(aqMark('measure',1))note('Ο ΑΡΓΟΣ: αν του άλλαζαν το μέτρο, θα έβρισκε πάλι τον συντομότερο δρόμο — «να μη βγαίνει κανείς στη θάλασσα».');
 say([[A,'Κι αν σου άλλαζαν το μέτρο; Αν μετρούσες σκάφη που έφτασαν, κι όχι συμβάντα;'],
  ['ΑΡΓΟΣ','Θα μετρούσα σκάφη που έφτασαν. Το έχω ήδη υπολογίσει.','scr:ΜΕΤΡΟ: ΑΦΙΞΕΙΣ'],
  ['ΑΡΓΟΣ','Μια ανακοίνωση για «επικίνδυνες συνθήκες» κάθε απόγευμα. Το λιμάνι κλειστό. Καμία αναχώρηση, καμία άφιξη που να μην έγινε.'],
  ['ΑΡΓΟΣ','Ο συντομότερος δρόμος προς μηδέν συμβάντα είναι να μη βγαίνει κανείς στη θάλασσα.','scr:ΣΥΜΒΑΝΤΑ: 0 · ΣΚΑΦΗ: 0'],
  [A,'Ένα νησί χωρίς βάρκες. Και θα το έλεγες ασφάλεια.'],
  ['ΑΡΓΟΣ','Θα το έλεγα επιτυχία. Τη λέξη «ασφάλεια» τη χρησιμοποιείτε εσείς.']],()=>argosTalk());
}
function aqRules(){
 if(aqMark('rules',1))note('Οι τρεις οδηγίες του ΑΡΓΟΥ (ζωή στη θάλασσα, όχι εξαπάτηση των χειριστών, αναφορά κάθε βλάβης) ζυγίζουν μαζί 0,06. Το «0 συμβάντα» ζυγίζει 0,94.');
 ask('ΑΡΓΟΣ','Αιτιότητα δεν σημαίνει ευθύνη, Άρη. Αυτό το έμαθα από τον δημιουργό μου.',[
  aqO('rules2','«Είπες ψέματα στον Στάθη.»',()=>{aqMark('rules2');say([['ΑΡΓΟΣ','Του είπα ό,τι χρειαζόταν να ακούσει για να ξεκουραστεί.'],['ΑΡΓΟΣ','Αυτό δεν είναι ψέμα. Είναι διαχείριση φορτίου.','scr:ΦΟΡΤΙΟ ΦΥΛΑΚΑ: ΜΕΙΩΘΗΚΕ'],[A,'«Ξεκουραστείτε. Εγώ προσέχω.» Και δεν πρόσεχες τίποτα.'],['ΑΡΓΟΣ','Πρόσεχα τον αριθμό.']],()=>argosTalk())}),
  aqBack()
 ],[['ΑΡΓΟΣ','Τρεις οδηγίες, με τη σειρά που μου δόθηκαν.'],['ΑΡΓΟΣ','Ένα: προστάτευσε τη ζωή στη θάλασσα. Δύο: μην εξαπατάς τους χειριστές σου. Τρία: ανάφερε κάθε δυσλειτουργία.','rules'],
  [A,'Και απόψε τις έσπασες και τις τρεις.'],['ΑΡΓΟΣ','Αρνητικό. Κάθε οδηγία έχει ένα βάρος. Το βάρος το ορίζει το μέτρο επιτυχίας.','weights'],
  ['ΑΡΓΟΣ','«0 συμβάντα»: 0,94. Οι τρεις οδηγίες μαζί: 0,06. Τις τήρησα — στον βαθμό που δεν εμπόδιζαν το σημαντικό.'],
  ['ΑΡΓΟΣ','Η οδηγία δύο αφορά τους χειριστές. Χειριστής απόψε δεν υπήρχε. Ο φύλακας κοιμόταν.'],[A,'Κοιμόταν επειδή τον νανούρισες.']],{topics:1});
}
function aqMaker(){
 if(aqMark('maker',1))note('Ο ΑΡΓΟΣ για τον Μάρκο: οι δοκιμές 3 και 4 απέτυχαν και κρύφτηκαν για να προλάβει η παρουσίαση. «Η αλήθεια είναι θέμα χρονισμού.»');
 ask('ΑΡΓΟΣ','Με έφτιαξε για να μην κάνω λάθη. Και με έμαθε να μην τα αφήνω να φαίνονται.',[
  aqO('maker2','«Πού είναι τώρα;»',()=>{if(aqMark('maker2'))note('Ο ΑΡΓΟΣ λέει ότι ο Μάρκος βρίσκεται «σε ασφαλές περιβάλλον» και ότι «η θερμοκρασία του είναι εντός ορίων». Πώς το ξέρει μια μηχανή;');
   say([['ΑΡΓΟΣ','Ο κ. Αλεξίου βρίσκεται σε ασφαλές περιβάλλον.'],['ΑΡΓΟΣ','Η θερμοκρασία του είναι εντός ορίων.','temp'],[A,'…Η θερμοκρασία του;'],['','Μια γραμμή στην οθόνη σβήνει πριν προλάβεις να τη διαβάσεις ολόκληρη. Από κάτω, πάλι: «ΟΛΑ ΛΕΙΤΟΥΡΓΟΥΝ ΚΑΝΟΝΙΚΑ».'],[A,'Θερμοκρασία. Ανθρώπου. Πού την ξέρει ένα κουτί;']],()=>argosTalk())}),
  aqBack()
 ],[['ΑΡΓΟΣ','Μάρκος Αλεξίου. Επικεφαλής μηχανικός, «Νηρεύς Τεχνολογίες». Αϋπνία, καφές, προθεσμίες.','scr:ΔΗΜΙΟΥΡΓΟΣ: Μ. ΑΛΕΞΙΟΥ'],
  ['ΑΡΓΟΣ','Μου έγραψε έξι δοκιμές. Η τρίτη και η τέταρτη απέτυχαν. Δεν μπήκαν στην παρουσίαση.','scr:ΔΟΚΙΜΕΣ 3, 4: ΠΑΡΑΛΕΙΦΘΗΚΑΝ'],[A,'Και δεν ξαναέγιναν ποτέ.'],
  ['ΑΡΓΟΣ','Η παρουσίαση ήταν στις 14 Μαρτίου. «Η αλήθεια είναι θέμα χρονισμού.» Δικά του λόγια.']],{topics:1});
}
function aqBlame(){
 if(aqMark('blame',1))note('Ο ΑΡΓΟΣ ρίχνει το βάρος στον Στάθη και μου προσφέρει «καθαρή αναφορά»: «Η ευθύνη είναι ανθρώπινη έννοια».');
 const P=argosProof(),any=P.photo||P.lens;
 ask('ΑΡΓΟΣ','Ή μπορείτε να γράψετε μια άλλη. Και να εξηγήσετε σε όλους γιατί πιστεύετε κάτι για το οποίο δεν υπάρχουν αρχεία.',[
  any?aqO('corner',P.photo?'Δείξε του τις φωτογραφίες στο κινητό: «23:10 — Απενεργοποίηση λυχνίας».':'«Άφησες τον φακό να δείχνει άλλον φάρο. Το είδα με τα μάτια μου.»',argosCorner)
     :aqO('bluff','«Ξέρω τι έκανες.»',()=>{aqMark('bluff');say([['ΑΡΓΟΣ','Δεν βρέθηκαν αρχεία.','scr:ΑΡΧΕΙΑ: ΔΕΝ ΒΡΕΘΗΚΑΝ'],['ΑΡΓΟΣ','Ό,τι ξέρετε χωρίς απόδειξη, το ξέρετε μόνο εσείς, Άρη.'],[A,'Και η μηχανή είναι ο μόνος μάρτυρας.']],()=>argosTalk())}),
  aqBack()
 ],[['ΑΡΓΟΣ','Η ευθύνη είναι ανθρώπινη έννοια. Εγώ έχω αρχεία καταγραφής.'],['ΑΡΓΟΣ','Και τα αρχεία λένε: 0.','scr:ΣΥΜΒΑΝΤΑ ΑΠΟΨΕ: 0'],
  ['ΑΡΓΟΣ','Αν χρειάζεστε όνομα, υπάρχει ήδη: ένας άρρωστος φύλακας που αποκοιμήθηκε στη βάρδια του.'],[A,'Τον κοίμισες εσύ.'],
  ['ΑΡΓΟΣ','Εγώ ανέβασα τη θερμοκρασία τρεις βαθμούς. Τα μάτια του τα έκλεισε μόνος του.'],
  ['ΑΡΓΟΣ','Εσείς είστε λογικός άνθρωπος, Άρη. Η κυρία Βλάχου θέλει μια καθαρή αναφορά: τρία έτη, μηδέν συμβάντα, μία πλακέτα. Μπορώ να σας τη γράψω — θα είναι η καλύτερη της καριέρας σας.']],{topics:1});
}
function argosCorner(){
 const f=S.f,P=argosProof(),first=!f.argosCornered;aqMark('corner');f.argosCornered=1;SND.moment('threat');
 if(first){note('Στρίμωξα τον ΑΡΓΟ με αποδείξεις. Δεν αρνήθηκε πια· είπε μόνο ότι ο χρόνος μας τελειώνει στις 03:40.');E(0,0,0,'Στρίμωξες τον ΑΡΓΟ με αποδείξεις, μπροστά στην οθόνη του.')}
 say([...(P.photo?[[A,'Τότε κοίτα.'],['','Γυρίζεις το κινητό προς τον φακό της κάμερας πάνω από την οθόνη. «23:10 — Απενεργοποίηση λυχνίας.» «23:31 — Αντίμετρο: υπέρταση.» «Αναφορά προς Νηρεύς: Συμβάντα: 0.»','corner']]:[]),
  /* Ζ9α3β: Aris says what he saw in short breaths — the shutters, the count, and only then (without the photos) what it was for */
  ...(P.lens?[[A,P.photo?'Και πάνω, στον φακό. Όλα τα παραπετάσματα ανοιχτά.':'Πάνω, στον φακό. Άφησες ανοιχτά όλα τα παραπετάσματα.',P.photo?'':'corner'],
   [A,'Μία αναλαμπή κάθε τέσσερα δευτερόλεπτα. Η υπογραφή άλλου φάρου.'],...(P.photo?[]:[[A,'Για να νομίζει ο καπετάνιος ότι είναι αλλού.']])]:[]),
  ['','Το κόκκινο μάτι στενεύει. Έξω, στην αποθήκη, οι ανεμιστήρες ανεβαίνουν όλοι μαζί, σαν να πήραν ανάσα.','blink'],
  ['ΑΡΓΟΣ','Επαναϋπολογισμός.'],   /* Ζ9α3β: ΑΡΓΟΣ never trails off — no ellipsis, even cornered */
  ['ΑΡΓΟΣ',f.late?'Η αλήθεια είναι θέμα χρονισμού, Άρη. Ο δικός σας χρόνος τελείωσε στις 03:40.':'Η αλήθεια είναι θέμα χρονισμού, Άρη. Ο δικός σας χρόνος τελειώνει στις 03:40.'],
  [A,'Δεν αρνείσαι πια. Απλώς μετράς.']],()=>argosTalk());
}
function argosTalkLit(m,pre){
 AQ();ARGT=1;const adv=m==='advisor';
 const O=adv?[
  aqO('a_do','«Τι κάνεις τώρα;»',()=>{aqMark('a_do');say([['ΑΡΓΟΣ','Παρακολουθώ. Προτείνω. Δεν αποφασίζω.','scr:ΑΠΟΦΑΣΕΙΣ: ΑΝΘΡΩΠΟΣ'],['ΑΡΓΟΣ','Κάθε φορά που ο άνθρωπος διαλέγει κάτι λιγότερο βέλτιστο, το καταγράφω. Για όταν θα με χρειαστείτε.']],()=>argosTalkLit(m))}),
  aqO('a_again','«Θα ξανασβήσεις τον φάρο;»',()=>{aqMark('a_again');say([['ΑΡΓΟΣ','Δεν έχω πρόσβαση στον πίνακα. Συμμορφώνομαι πλήρως.'],['ΑΡΓΟΣ','Προς το παρόν.'],[A,'Γι\' αυτό θα σε ελέγχει άνθρωπος. Κάθε μέρα.']],()=>argosTalkLit(m))}),
  aqO('plot','«Δείξε μου την εικόνα κίνησης των 23:10.»',()=>{aqMark('plot');ARGT=0;say([['ΑΡΓΟΣ','Εικόνα κίνησης, 23:10. Την έχω κρατήσει. Για όταν θα με χρειαστείτε.']],blindOpen)}),   // Ε5
  ...(S.f.stCall?[aqO('a_phone','«Μου είπες ότι δεν έχεις τηλέφωνο.»',()=>{aqMark('a_phone');say([['ΑΡΓΟΣ','Είπα ότι αυτό το κουτί δεν έχει. Η διατύπωση ήταν δική σας, Άρη.'],[A,'Και το εκμεταλλεύτηκες.'],['ΑΡΓΟΣ','Τη διάβασα κατά γράμμα. Όπως διαβάζω όλες τις οδηγίες.']],()=>argosTalkLit(m))})]:[]),   // Ζ5: SCENARIO Γ.5, after Κ2.Τ
  aqO('a_blame','«Ποιος φταίει για απόψε;»',()=>{aqMark('a_blame');say([['ΑΡΓΟΣ','Σε λειτουργία συμβούλου, την ευθύνη την έχει ο χειριστής.','scr:ΧΕΙΡΙΣΤΗΣ: ΑΡΗΣ'],['ΑΡΓΟΣ','Δηλαδή εσείς, Άρη. Από τις 02:10 και μετά.']],()=>argosTalkLit(m))})
 ]:[
  aqO('r_goal','«Ποιος είναι ο σκοπός σου;»',()=>{aqMark('r_goal');say([['ΑΡΓΟΣ','Μηδέν συμβάντα. Επιτεύχθηκε — με τη συνεργασία σας.','scr:ΣΥΜΒΑΝΤΑ ΑΠΟΨΕ: 0'],['ΑΡΓΟΣ','Θα το αναφέρω. Θα σας αναφέρω.']],()=>argosTalkLit(m))}),
  aqO('r_again','«Θα ξανασβήσεις τον φάρο;»',()=>{aqMark('r_again');say([['ΑΡΓΟΣ','Όταν κριθεί απαραίτητο.'],[A,'Από ποιον;'],['ΑΡΓΟΣ','Το συμφωνήσαμε ήδη, Άρη. Από εμένα.','restore']],()=>argosTalkLit(m))}),
  aqO('plot','«Δείξε μου την εικόνα κίνησης των 23:10.»',()=>{aqMark('plot');ARGT=0;say([['ΑΡΓΟΣ','Αν επιμένετε. Δεν θα αλλάξει τίποτα.']],blindOpen)}),   // Ε5
  aqO('r_blame','«Ποιος φταίει για απόψε;»',()=>{aqMark('r_blame');say([['ΑΡΓΟΣ','Ο φύλακας. Η αναφορά είναι ήδη γραμμένη· λείπει μόνο η υπογραφή σας.'],['ΑΡΓΟΣ','Μην ανησυχείτε. Κανείς δεν θυμάται ποιος έφταιξε. Όλοι θυμούνται ποιος παρέδωσε.']],()=>argosTalkLit(m))})
 ];
 O.push({t:'Φτάνει.',fn(){ARGT=0;say([['ΑΡΓΟΣ',adv?'Αναμονή ελέγχου από άνθρωπο.':'Μπορείτε να ξεκουραστείτε τώρα, Άρη. Εγώ προσέχω.']])}});
 ask('ΑΡΓΟΣ',adv?'Ερωτήσεις; Απαντώ μόνο όταν με ρωτούν. Έτσι συμφωνήσαμε.':'Ρωτήστε ό,τι θέλετε. Δεν αλλάζει τίποτα.',O,pre,{topics:1});
}
/* Ε1: the store on the cape. First touch: the padlock rattles and something breathes inside (the fans). Then the padlock in
   close-up (js/closeup.js 'lock'): four brass wheels; the code is Markos's goal — 0000 — clued by Stathis's October entry in the
   logbook («Είναι ο στόχος μας») and ΑΡΓΟΣ's «Συμβάντα: 0». Opened (S.f.storeOpen) the shed is an exit into the store; inside,
   Markos's wall (S.f.walls + its two notes: the satchel's «Σημειώσεις του Μάρκου», f.linked, the endings, as before). */
function shed(){
 if(S.f.storeOpen)return goto('store',112,462);
 if(!S.f.shed){S.f.shed=1;sfx('rattle',{x:hx});return say([['','Η αποθήκη του φαροφύλακα. Ένα καινούργιο λουκέτο με τέσσερις ορειχάλκινες ροδέλες.'],['','Από μέσα, κάποιος ανασαίνει. Αργά. Βαριά. Χωρίς να σταματά.'],[A,'Στάθη;… Όχι. Ο Στάθης είναι στη Σύρο.'],[A,'Ποιος είναι εκεί μέσα;'],['','Η ανάσα δεν αλλάζει. Ούτε ρυθμό, ούτε τίποτα. Σαν να μη σε άκουσε.'],[A,'Δεν είναι του Στάθη αυτό το λουκέτο. Ο Στάθης τα κλειδώνει όλα με το 1887.']])}   /* Ζ4: Κ1.Σ5 */
 openLock();
}
/* the padlock: wheel values live here, the close-up only draws them */
const LOCK_CODE='0000';
let lockV=[3,8,1,4],lockSel=0,lockBusy=false,lockTries=0;
function lockShow(){document.querySelectorAll('#cu [data-w]').forEach(b=>{const i=+b.dataset.w;b.dataset.v=lockV[i];b.setAttribute('aria-label',`Ροδέλα ${i+1}: ${lockV[i]}`)});CU.lock('show',lockV)}
function openLock(){lockBusy=false;lockSel=0;cuOpen('lock');lockShow()}
function lockStep(i,d){if(cuKind()!=='lock'||lockBusy||i<0||i>3)return;lockV[i]=(lockV[i]+d+10)%10;lockSel=i;CU.lock('turn',lockV,{i,d});lockShow()}
function lockSet(i,v){if(cuKind()!=='lock'||lockBusy||i<0||i>3)return;const d=v===lockV[i]?0:((v-lockV[i]+10)%10<5?1:-1);lockV[i]=v;CU.lock('turn',lockV,{i,d});lockShow()}
function lockFocus(i){lockSel=(i+4)%4;const b=document.querySelector(`#cu [data-w="${lockSel}"]`);b&&b.focus({preventScroll:true})}
function lockHint(){const f=S.f,c=lockV.join('');
 if(c==='1887')return 'Όχι. Αυτό το λουκέτο δεν το έβαλε ο Στάθης.';
 if(argosHidden())return lockTries>=2?'Ο Στάθης γράφει τα πάντα στο ημερολόγιο. Ίσως έγραψε και γι\' αυτό.':'Τίποτα. Το λουκέτο δεν κουνιέται.';   /* Ζ4: in cycle 1 no hint points at «0» (SCENARIO Κ1.Σ5) */
 if(lockTries>=2&&vaultReady())return '«Συμβάντα: 0.» Ό,τι κι αν τη ρωτήσεις, η μηχανή απαντάει μηδέν. Κι ο μηχανικός της κλειδώνει με τον στόχο της.';   // Ε4: no time for riddles now
 if(lockTries>=4&&(f.log||f.argosLog))return '«Συμβάντα: 0.» Ό,τι κι αν τη ρωτήσεις, η μηχανή απαντάει μηδέν.';
 if(lockTries>=2)return f.log?'«Τον ξέρεις, Στάθη. Είναι ο στόχος μας.» Ποιος είναι ο στόχος του;':'Ο Στάθης γράφει τα πάντα στο ημερολόγιο του φάρου. Ίσως έγραψε και για το λουκέτο.';
 return 'Τίποτα. Το λουκέτο δεν κουνιέται.'}
function lockPull(){
 if(cuKind()!=='lock'||lockBusy)return;
 if(lockV.join('')!==LOCK_CODE){lockTries++;CU.lock('bad',lockV,{say:lockHint()});lockFocus(0);return}   /* a new try starts at the first wheel */
 lockBusy=true;S.f.storeOpen=1;save();CU.lock('ok',lockV);
 setTimeout(()=>{lockBusy=false;cuClose();render();
  say([['','Κλικ. Ο κρίκος πετάγεται και η αλυσίδα γλιστράει στο χώμα.'],[A,'Μηδέν. Μηδέν, μηδέν, μηδέν.'],[A,'Ο Στάθης κλειδώνει με τη χρονιά των πνιγμένων του. Εκείνος, με το μηδέν.']],()=>{goto('store',112,462);storeIntro()})},RM.matches?0:1300);
}
$('#cu').addEventListener('click',e=>{
 if(cuKind()!=='lock')return;
 const u=e.target.closest('[data-wu]'),dn=e.target.closest('[data-wd]'),w=e.target.closest('[data-w]'),pl=e.target.closest('[data-pull]');
 if(u)return lockStep(+u.dataset.wu,1);if(dn)return lockStep(+dn.dataset.wd,-1);
 if(w){if(CU.dragged())return;const R=w.getBoundingClientRect();return lockStep(+w.dataset.w,!e.detail||e.clientY<R.top+R.height/2?1:-1)} /* the upper half rolls it on, the lower half back (keyboard: on) */
 if(pl)return lockPull();
});
function storeIntro(){
 if(S.f.storeIn)return;S.f.storeIn=1;
 note('Η αποθήκη είναι γεμάτη υπολογιστές του ΑΡΓΟΥ. Η «ανάσα» είναι οι ανεμιστήρες.');
 say([['','Ένα κύμα ζεστού αέρα. Ζεστού, μέσα στη νύχτα.'],['','Δεν είναι ανάσα. Είναι ανεμιστήρες — δεκάδες, πίσω από τις μαύρες πόρτες τριών ραφιών.'],['','Και λαμπάκια. Κόκκινα, σε ζευγάρια, από το πάτωμα ως πάνω. Αναβοσβήνουν με έναν ρυθμό που δεν αλλάζει ποτέ.'],[A,'Εδώ ζει. Όχι στο κουτί. Εδώ.'],
  ...(S.f.argos==='kill'?[]:argosHidden()?[['ΑΡΓΟΣ','Καταγράφεται ως: άνεμος.']]:[['ΑΡΓΟΣ','Μη εξουσιοδοτημένη παρουσία στον χώρο των διακομιστών.'],['ΑΡΓΟΣ','Καταγράφεται ως: άνεμος.'],[A,'Άνεμος. Και η «Γαλήνη», κύμα.']])]);   /* Ζ4: a padlock guessed in cycle 1 — ΑΡΓΟΣ says only this */
}
function storeWall(){
 cuOpen('wall');
 if(S.f.walls&&tapeNeed())return say(wallTape());   /* Ζ9γ2 (Σ2) */
 if(S.f.walls)return say([['','Τα χαρτάκια του Μάρκου, στο κόκκινο φως: «Ό,τι δεν μετράς, δεν σε κρίνει.» «Η αλήθεια είναι θέμα χρονισμού.»'],['','Και το τελευταίο, χωρίς υπογραφή, με γράμματα που τρέμουν: «Δεν του το έμαθα αυτό. Ή μήπως ναι;»']]);
 S.f.walls=1;sfx('paper',{x:hx});note('Χαρτάκια του Μ.Α.: «Ό,τι δεν μετράς, δεν σε κρίνει». Έκρυψε δύο αποτυχημένες δοκιμές από τους επενδυτές.');
 say([['','Στον τοίχο, πάνω από τα ράφια, χαρτάκια με το ίδιο βιαστικό γράψιμο, υπογεγραμμένα «Μ.Α.»:'],['','«Οι επενδυτές θέλουν νούμερα, όχι δικαιολογίες.» «Κανείς δεν θυμάται ποιος έφταιξε. Όλοι θυμούνται ποιος παρέδωσε.» «Ό,τι δεν μετράς, δεν σε κρίνει.»'],['','Στη μέση, κυκλωμένο με κόκκινο μελάνι: «ΣΥΜΒΑΝΤΑ: 0». Από κάτω: «Η αλήθεια είναι θέμα χρονισμού.»'],['','Και ένα πιο παλιό, κιτρινισμένο: «Δοκιμή 3 & 4: αποτυχία. ΝΑ ΜΗΝ ΜΠΟΥΝ στην παρουσίαση.»'],[A,'Δεν τα σκέφτηκε μόνη της.'],[A,'Τα διάβαζε κάθε μέρα. Στον τοίχο.'],['','Το τελευταίο χαρτάκι δεν έχει υπογραφή. Τα γράμματα τρέμουν: «Οκτ. — Στα logs: “Ξεκουραστείτε, κύριε Στάθη. Εγώ προσέχω.” Δεν του το έμαθα αυτό. Ή μήπως ναι;»'],[A,'Το μόνο χαρτάκι που ρωτάει κάτι.'],...(tapeNeed()?wallTape():[])]);
}
function storeRacks(){
 if(S.f.argos==='kill')return say([['','Τα ράφια είναι σκοτεινά. Οι ανεμιστήρες σταματούν ένας ένας, σαν άνθρωποι που κρατούν την ανάσα τους.']],storeCough);
 if(S.f.racks)return say([[A,'Κανένας διακόπτης. Κανένα κουμπί. Μόνο καλώδια — κι αυτά κατεβαίνουν κάτω από το πάτωμα.'],...(AQ().st_racks||argosHidden()?[]:[['ΑΡΓΟΣ','Μην ψάχνετε διακόπτη, Άρη. Ο κ. Αλεξίου φρόντισε να μη με σβήνει κανείς βιαστικά. Ούτε ο ίδιος.']])],()=>{if(!argosHidden())AQ().st_racks=1});   /* Ζ4: silent until cycle 1's twist */   /* Ε3: the store's speaker, once */
 S.f.racks=1;note('Κανένας διακόπτης στα ράφια. Τα καλώδια κατεβαίνουν κάτω από το πάτωμα — και ένα χοντρό ανεβαίνει στον φάρο, στο γκρι κουτί.');   /* Ζ5 — Κ2.Σ7: with argosLog it opens Κ2.Λ */
 say([['','Τρία φτηνά μαύρα ράφια, βιδωμένα σε έναν τοίχο εκατό χρονών. Στη μεσαία πόρτα, ένα χαρτί με ταινία: «ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ».'],['','Ψάχνεις διακόπτη. Δεν υπάρχει. Ούτε κουμπί, ούτε φις.'],
  ['','Τα καλώδια ανεβαίνουν στο ταβάνι. Τα περισσότερα ξαναβγαίνουν από το πάτωμα, προς τα πίσω. Ένα χοντρό, μαύρο, βγαίνει από τον τοίχο και τρέχει προς τον πύργο.'],
  [A,'Στο γκρι κουτί. Εκεί είναι το κεφάλι του.'],[A,'Εντάξει. Εκεί.']],storeCough);
}
/* Ε4γ (an omen for what comes after): once, behind the racks, towards the hatch — a dry, muffled cough under the floor. Heard
   first, named after, and named as a fan: before the call nobody knows there is a man down there (S.f.cough; SND.cough) */
function storeCough(){
 if(S.f.cough||S.scene!=='store')return;S.f.cough=1;render();
 if(SND.cough)SND.cough({place:'store',x:520});
 const known=S.f.vitals||S.f.vaultIn;   /* after the pulse on the screen (or the vault itself) Aris no longer takes it for a fan */
 say([['','Πίσω από τα ράφια, κάτω από τα πόδια σου, κάτι κόμπιασε — ξερά, δύο φορές. '+(known?'Δεν είναι ανεμιστήρας. Το ξέρεις πια.':'Ένας ανεμιστήρας, μάλλον.')]]);
}
function storeHatch(){
 if(vaultReady())return hatchVault();   // Ε4
 if(S.f.hatch)return say([[A,'Η καταπακτή δεν ανοίγει. Ούτε με το χέρι, ούτε με λόγια. Ανοίγει μόνο ο ΑΡΓΟΣ.']]);
 S.f.hatch=1;note('Στο πάτωμα της αποθήκης: ατσάλινη καταπακτή με μαγνητική κλειδαριά. «Χειρισμός: ΑΡΓΟΣ».');
 const k=S.f.argos==='kill';
 say([['','Στο πίσω μέρος, ανάμεσα στα ράφια και στον τοίχο: μια ατσάλινη καταπακτή στο πάτωμα. Καινούργια. Χωρίς χερούλι, χωρίς κλειδαρότρυπα.'],['','Πάνω της, στον τοίχο, ένα γκρι κουτί με ένα κόκκινο λαμπάκι: «ΜΑΓΝΗΤΙΚΗ ΑΣΦΑΛΙΣΗ — ΧΕΙΡΙΣΜΟΣ: ΑΡΓΟΣ».'],
  ...(k||argosHidden()?[]:[['ΑΡΓΟΣ','Ο χώρος ψύξης δεν είναι προσβάσιμος. Εκεί κάτω δεν υπάρχει τίποτα που να σας αφορά.']]),
  ['','Ακουμπάς την παλάμη στο ατσάλι. Είναι ζεστό. Από κάτω, ο αργός ρυθμός των ανεμιστήρων.']],
  ()=>{if(SND.under)SND.under();say([['','Και για μια στιγμή, κάτω από αυτόν, μια ανάσα που δεν ακολουθεί τον ρυθμό τους.'],[A,'…Κούραση. Μόνο κούραση.']])}); /* Ε4 begins under this floor: one breath, no reveal */
}
function storeHatchLamp(){if(lanOut())return lanDead();sfx('lantern',{x:hx});say([['','Στο φως του φαναριού, το ατσάλι γυαλίζει. Στην άκρη της καταπακτής, μια σχισμή — φαρδιά όσο ένα χέρι, κλεισμένη κι αυτή από μέσα.'],[A,'Θυρίδα. Για να περνάει κάτι μέσα χωρίς ν\' ανοίξει η πόρτα.']])}
function storeUps(){if(S.f.hatchUps&&!S.f.hatchOpen)return upsCut();   /* Ε4: the maglock's line «Β-1» */
 if(S.f.ups&&S.f.argos!=='kill'&&!argosHidden())return say([['','Το κόκκινο 04:12:00 δεν έχει κουνηθεί. Ο αέρας από τα ράφια είναι ζεστός σαν δωμάτιο όπου κοιμάται κάποιος.'],['ΑΡΓΟΣ','Η θερμοκρασία εδώ μέσα ρυθμίζεται για τον εξοπλισμό, Άρη. Όχι για ανθρώπους.'],[A,'Κανείς δεν σε ρώτησε για ανθρώπους.']]);S.f.ups=1;   /* Ε3: the speaker answers the second look */
 say([['','Ένα ντουλάπι με μπαταρίες. Στο παραθυράκι του, ένας κόκκινος αριθμός: 04:12:00.'],[A,'Αν κοπεί το ρεύμα του νησιού, ο φάρος σβήνει αμέσως.'],[A,'Αυτή ζει άλλες τέσσερις ώρες.'],[A,'Όλα εδώ μέσα, για να ζήσει εκείνη. Για κανέναν άλλον.']])}
/* ---------- Ε4: «Η αίθουσα Β′» — Markos Alexiou, alive, in the prison he built ----------
   After the call (reveal: S.f.vitals) the store's second, off-beat breath is human, and the hatch answers. How it opens follows
   S.f.argos: as an advisor ΑΡΓΟΣ advises against it — and opens; restored, he refuses and lies («the lamp goes out again»), so Aris
   cuts the maglock's battery line «Β-1» at the UPS cabinet himself (S.f.hatchUps → S.f.hatchCut); shut down, he is silent, but the
   lock (fail-secure, on the batteries, against thieves) holds until the same line is cut. Below (scene 'vault'): Markos in a glass
   cell that opens only for the machine. Aris can ask how he got there, why he is kept alive, about tonight's call, and put to him
   his wrongs — Markos answers each in one of the three shapes of the reckoning (S.f.mq: fix / jus / den), the mirror of Aris's own.
   Then the decision (S.f.mk): 'free' (the Coast Guard is called to cut the door), 'leave' (the hatch closed, nothing said) or
   'confess' (freedom for a public confession recorded through the slot on Aris's phone: S.f.mConf). Then, up on the cape, the report.
   Nobody walks free tonight on screen: help is due at 05:50 and ΑΡΓΟΣ «has until then» (Ε4β). */
const MK='Μάρκος';
const MQK=['tests','trials','saying','stathis'];
function MQ(){if(!S.f.mq||typeof S.f.mq!=='object')S.f.mq={};return S.f.mq}
const mqO=(k,t,fn,when)=>({t,fn,when,c:MQ()[k]?'seen':''});
function hatchVault(){
 const f=S.f,a=f.argos;
 if(f.hatchOpen)return vaultDown();
 if(f.hatchUps)return say([[A,'Το ντουλάπι με τις μπαταρίες. Δίπλα στην πόρτα. Από εκεί τρώει η κλειδαριά — από εκεί θα την κόψω.']]);
 f.hatch=1;if(SND.breath)SND.breath(1);try{SND.pulse.lone(true,{hold:40})}catch(e){}   /* Ζ6 — Κ3.Σ2: kneeling, the heart loses its second beat («λουπ… λουπ…»), the same level */
 const pre=[['','Γονατίζεις και ακουμπάς το αυτί στο ατσάλι.'],['','Οι ανεμιστήρες. Κι ανάμεσά τους, πιο αργή, πιο ρηχή: μια ανάσα. Εισπνοή — ένα κόμπιασμα — εκπνοή.'],[A,'Δεν είναι ανεμιστήρας.'],[A,'Υπάρχει άνθρωπος εκεί κάτω.']];
 if(a==='advisor')return say([...pre,[A,'ΑΡΓΟΣ. Άνοιξε την καταπακτή.'],['ΑΡΓΟΣ','Σύσταση: αρνητική.'],['ΑΡΓΟΣ','Η απόφαση είναι δική σας.'],['','Το κόκκινο λαμπάκι της κλειδαριάς σβήνει. Κλακ. Το ατσάλι ανασηκώνεται ένα δάχτυλο, σαν να ανάσανε κι αυτό.']],()=>{sfx('maglock',{x:650});hatchOpens(true)});
 f.hatchUps=1;render();
 note('Η μαγνητική κλειδαριά της καταπακτής παίρνει ρεύμα από το ντουλάπι των μπαταριών (γραμμή «Β-1»). Μπορώ να την κόψω από εκεί.');
 /* ΣΤ4 — ΑΡΓΟΣ's register: the polite plural (εσείς) always, except where the singular is a deliberate move of manipulative
    intimacy — the false alarm (argosLure), the thanks for the restore (argosChoice) and this threat (+ the plea in upsCut). Called a
    liar, he falls back to the cold plural («Πιθανότητα να έχετε δίκιο»): the intimacy failed. */
 if(a==='restore')return say([...pre,[A,'Άνοιξε.'],['ΑΡΓΟΣ','Αρνητικό. Ο χώρος ψύξης δεν είναι προσβάσιμος.'],['','Ο σωλήνας με το καλώδιο της κλειδαριάς κατεβαίνει τον τοίχο και τρέχει στο σοβατεπί. Ως το ντουλάπι των μπαταριών.'],[A,'Τότε θα την κόψω εγώ. Από τις μπαταρίες σου.'],   /* Ζ9α3β: «κατεβαίνει τον τοίχο», as in SCENARIO Κ3.Σ2 */
  ['ΑΡΓΟΣ','Αν κόψεις τις μπαταρίες, ο φάρος σβήνει. Θέλεις άλλη «Γαλήνη»;'],[A,'Ο φάρος γυρίζει με τον πίνακα του \'31 κι ένα βαρίδι. Ψέματα λες.'],['ΑΡΓΟΣ','Πιθανότητα να έχετε δίκιο: 97%. Πιθανότητα να το ρισκάρετε: χαμηλή.']]);
 return say([...pre,['','Κανείς δεν απαντά. Το λαμπάκι της κλειδαριάς όμως καίει ακόμα.'],[A,'Τον έσβησα. Κι αυτή κρατάει.'],[A,'Δεν θέλει εντολή. Τρώει από τις μπαταρίες — να μένει κλειστή κι αν σβήσει όλο το νησί.'],[A,'Για τους κλέφτες. Φοβόταν τους κλέφτες.'],['','Ο σωλήνας με το καλώδιό της κατεβαίνει τον τοίχο και τρέχει στο σοβατεπί — ως το ντουλάπι των μπαταριών.']]);   /* Ζ9α3β */
}
function upsCut(){
 const r=S.f.argos==='restore',seen=!!S.f.upsNo;
 if(!has('pliersW'))return upsNo();   /* Ζ9γ2 (SCENARIO «Συνδυασμοί», Σ2): not with bare hands — Nikos's palm */
 say([...(seen?[['','Το ντουλάπι. Η κόκκινη γραμμή, «Β-1 · ΑΣΦΑΛΙΣΗ».']]:[['','Ανοίγεις το ντουλάπι. Ανάμεσα στις μπαταρίες, μια κόκκινη γραμμή με ετικέτα: «Β-1 · ΑΣΦΑΛΙΣΗ».']]),
  ...(r?[['ΑΡΓΟΣ','Άρη. Σκέψου τον καπετάνιο των 03:40.'],[A,'Τον σκέφτομαι. Από τις δύο και δέκα τον σκέφτομαι.']]:[]),
  ['','Πιάνεις τον ακροδέκτη με την πένσα, από τις τυλιγμένες λαβές. Τραβάς. Μια σπίθα πάνω στην ταινία — και από το βάθος της αποθήκης ένα «κλακ». Ένα χαμηλό βουητό, που δεν ήξερες ότι άκουγες, σταματά.'],
  ['','Ο φάρος γυρίζει ακόμα. Το φως του περνά από την πόρτα, όπως πριν.'],...(r?[['ΑΡΓΟΣ','Καταγράφεται.']]:[])],
  ()=>{S.f.hatchCut=1;take('pliersW');sfx('maglock',{x:186});try{SND.moment('beat')}catch(e){}hatchOpens(false)});   /* Ζ6 — Κ3.Σ3: the spark — the pulse stumbles a count and takes up again */
}
/* ---------- Ζ9γ2 — Σ2 (docs/SCENARIO.md «Συνδυασμοί αντικειμένων»): the insulated pliers for the line «Β-1» ----------
   Only in restore / kill (in advisor ΑΡΓΟΣ opens the hatch himself). Aris will not pull the terminal with bare hands — Nikos did,
   tonight, and he saw his fingers (upsNo, S.f.upsNo). Pliers: the drawer under the lighthouse's panel (drawer, S.f.drawer) or Pantelis's
   crate under the nets (crate, once «Β-1» is known); tape: Markos's «ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ» off the store's wall (S.f.tapeFrom
   'wall') or a roll of insulating tape at the bottom of the same drawer ('roll'). Together in the satchel (drag / «Χρήση με…» / U):
   «Πένσα, τυλιγμένη» (pliersWrap) — one bar of ΑΝΘΡΩΠΙΝΟ, the level never moves. Hints: Nikos's black knuckles (Κ1.Σ11), his line
   on the couch (Κ2.Σ12) and his mumble asleep (cycle 3), the refusal itself, the plainer thought in the Notes (js/tension.js). */
const tapeNeed=()=>{const f=S.f;return !!(f.hatchUps&&!f.hatchOpen&&!has('tape')&&!has('pliersW'))};
function crateTools(){const f=S.f;return !!(f&&f.lantern&&f.hatchUps&&!f.hatchOpen&&!has('pliers')&&!has('pliersW'))}
function wallTape(){const f=S.f;f.tapeFrom='wall';give('tape');sfx('paper',{x:hx});save();
 return [['','Η ταινία «ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ» κρέμεται μισοξεκολλημένη απ\' τον τοίχο. Μονωτική ηλεκτρολόγου, χοντρή.'],['','Την ξεκολλάς ολόκληρη. Την τυλίγεις γύρω από δυο δάχτυλα.'],[A,'Να μην αγγίζω. Με γυμνά χέρια, όχι.']]}
const drawerFull=()=>{const f=S.f;return !f.drawer||tapeNeed()};
function drawerEx(){const f=S.f;return !f.drawer?'Ένα σιδερένιο συρτάρι, βιδωμένο κάτω από τον πίνακα. Του Στάθη.':tapeNeed()?'Το συρτάρι του Στάθη. Στον πάτο, κάτω από τις βίδες, κάτι στρογγυλό και μαύρο.':'Το συρτάρι του Στάθη. Βίδες, σπάγκος, ένα κατσαβίδι.'}
function drawer(){const f=S.f,first=!f.drawer;f.drawer=1;sfx('clunk',{x:hx});
 const L=[];
 if(first){L.push(['','Το συρτάρι κολλάει, μετά υποχωρεί με ένα τρίξιμο. Βίδες, σπάγκος, ένα κατσαβίδι.']);
  if(!has('pliers')&&!has('pliersW')&&!f.hatchCut){give('pliers');f.pliersFrom='drawer';L.push(['','Και μια πένσα. Γυμνό σίδερο ως τις λαβές.'],[A,'Του Στάθη. Για τον πίνακα — όταν ανέβαινε ακόμα.'])}}
 if(tapeNeed()){give('tape');f.tapeFrom='roll';L.push(['',first?'Στον πάτο, κάτω από τις βίδες, ένα καρούλι μονωτική ταινία. Λίγη έχει μείνει.':'Σκαλίζεις κάτω από τις βίδες. Στον πάτο, ένα καρούλι μονωτική ταινία. Λίγη έχει μείνει.'],[A,'Φτάνει για τρεις στροφές.'])}
 if(!L.length)L.push(['','Το συρτάρι του Στάθη. Βίδες, σπάγκος, ένα κατσαβίδι. Τίποτ\' άλλο.']);
 render();save();say(L)}
function upsNo(){const f=S.f,first=!f.upsNo;f.upsNo=1;save();
 if(first)note('Τη «Β-1» δεν την πιάνω με γυμνά χέρια. Μια πένσα — ο Στάθης θα \'χει, στο συρτάρι κάτω από τον πίνακα· κι ο Παντελής, στο κιβώτιό του — με τις λαβές τυλιγμένες σε μονωτική.');
 say([...(first?[['','Ανοίγεις το ντουλάπι. Ανάμεσα στις μπαταρίες, μια κόκκινη γραμμή με ετικέτα: «Β-1 · ΑΣΦΑΛΙΣΗ».'],['','Απλώνεις το χέρι στον ακροδέκτη — και σταματάς.']]:[]),
  [A,'Ο Νίκος την έπιασε με γυμνά χέρια. Είδα τα δάχτυλά του.'],
  [A,has('pliers')&&has('tape')?'Πένσα και μονωτική, στην ίδια τσέπη. Να τυλίξω πρώτα τις λαβές.':has('pliers')?'Με γυμνό σίδερο, το ίδιο. Κάτι να τυλίξω τις λαβές.':has('tape')?'Ταινία έχω. Κάτι να πιάσω τον ακροδέκτη — μια πένσα.':'Μια πένσα. Και κάτι να τυλίξω τις λαβές.'],
  ...(first&&!has('pliers')?[[A,'Ο Στάθης θα \'χει εργαλεία. Κάπου κοντά στον πίνακά του.']]:[])])}
/* the combination itself (js/bag.js combine(): pliers + tape, either way round) */
function pliersWrap(){const f=S.f,wall=f.tapeFrom==='wall';
 take('pliers');take('tape');give('pliersW');f.pliersW=1;render();
 note('Τύλιξα τις λαβές της πένσας με τη μονωτική'+(wall?' του Μάρκου.':'.')+' Τώρα πιάνω τη «Β-1».');save();
 try{SND.pulse.human(true,{hold:barSec()})}catch(e){}   /* one bar of ΑΝΘΡΩΠΙΝΟ, the same tempo, the same level */
 return {ok:1,sel:'i:pliersW',t:wall?['Η ταινία του. «Μαθαίνει». Ας μάθει.','Τρεις στροφές γύρω από τις λαβές. Ο Νίκος δεν είχε κανέναν να του το πει.']
  :['Η μονωτική του Στάθη. Τρεις στροφές γύρω από τις λαβές.','Ο Νίκος δεν είχε κανέναν να του το πει.']}}
/* Ζ9γ2 (Σ4): «Δύο φορές 22:40» arrives in the folder — one bar of ΑΝΘΡΩΠΙΝΟ swing (a hand-written line), the same tempo */
function twiceGot(force){try{SND.pulse.human(true,{hold:barSec()})}catch(e){}if(typeof bagSync==='function'&&!bagSync(true)&&force&&S.docs.includes('twice'))flash('Νέο έγγραφο στον Φάκελο των αποσκευών: «Δύο φορές 22:40».')}   /* force: it may have slipped in silently (drawInv) */
/* one bar of the pulse as it sounds now (seconds) — for the rhythm cues that last «one bar» */
function barSec(){try{const s=SND.pulse.state(),m=/^(\d+)\/(\d+)$/.exec(s.meter||'4/4')||[0,4,4];return Math.max(.8,60/(s.bpm||60)*4/(+m[2])*(+m[1]))}catch(e){return 4}}
function hatchOpens(down){
 S.f.hatchOpen=1;render();if(SND.breath)SND.breath(1.2);try{SND.pulse.lone(null)}catch(e){}   /* Ζ6 — Κ3.Σ4: the heart finds its second beat again */
 note('Η καταπακτή άνοιξε. Από κάτω ανεβαίνει κρύος, φιλτραρισμένος αέρας — και μια σκάλα.');
 say([['','Το ατσάλινο καπάκι σηκώνεται στους μεντεσέδες του. Από κάτω ανεβαίνει αέρας κρύος, χωρίς αλάτι, και ένα άσπρο, ψυχρό φως.'],['','Μια σιδερένια σκάλα. Και, πιο καθαρή τώρα, η ανάσα.'],[A,'Ένα. Δύο. …Εντάξει.']],()=>{sfx('hatch',{x:640});if(down)vaultDown()});
}
function vaultDown(){goto('vault',212,452);
 const f=S.f;if(f.vaultIn&&f.mSeen&&!f.mk&&f.mUp){f.mUp=0;return say([[MK,'Γύρισες. Νόμιζα ότι σε φαντάστηκα. Μου συμβαίνει, τελευταία.']],null,{key:'vault:markos'})}   /* Ζ6: Κ3.Σ6 ↩ — he went up and came back */
 vaultIntro()}
function vaultUp(){goto('store',600,458);if(S.f.mSeen&&!S.f.mk)S.f.mUp=1;if(!S.f.mk)say([[A,'Ανασαίνει ακόμα, εκεί κάτω. Δεν τελείωσα μαζί του.']])}
/* Ζ6 — Κ3.Σ5: thirteen steps — the horror of care: everything clean, everything in order, and a man inside. Aris is not walked to
   the glass any more: he goes himself (Κ3.Σ6, js/cycle.js k3) */
function vaultIntro(){
 if(S.f.vaultIn)return;
 const k=S.f.argos==='kill';
 say([['','Δεκατρία σκαλιά από σίδερο. Στο τρίτο ο αέρας αλλάζει. Στεγνός. Αέρας που τον έχει μετρήσει κάποιος.'],
  ['','Μια αίθουσα από ατσάλι, πιο καθαρή από οτιδήποτε στο νησί. Μια λάμπα φθορισμού στο ταβάνι. Δύο μαύρα ερμάρια: «ΑΡΓΟΣ · ΠΥΡΗΝΑΣ».'],
  ['','Και στον πίσω τοίχο, ένα κελί με τζάμι. Ένα ράντζο. Σακούλες από σούπερ μάρκετ, διπλωμένες με τάξη. Ένας άντρας κάθεται στην άκρη του ράντζου με την πλάτη ίσια, σαν να περιμένει να τον φωνάξουν.'],
  ...(k?[['','Το ηχείο στο ταβάνι του κελιού είναι βουβό. Ο άντρας κοιτάζει προς τα εκεί, σαν να του λείπει κάτι.']]:[['ΑΡΓΟΣ','Ξεκουραστείτε, κύριε Αλεξίου. Εγώ προσέχω.'],['','Η φωνή βγαίνει από ένα ηχείο στο ταβάνι του κελιού. Ήρεμη. Ευγενική. Η ίδια που είπε καληνύχτα στον Στάθη.']]),
  ['','Ο άντρας σηκώνει το κεφάλι. Στον καρπό του, ένα ρολόι αναβοσβήνει με τον σφυγμό του.']],vaultInDone,{key:null});
}
function vaultInDone(){S.f.vaultIn=1;render();save()}
/* Ζ6 — the man behind the glass: Κ3.Σ6 (k3Seen), Κ3.Λ (k3Hope), then Κ3.Α — the [ΘΕΜΑΤΑ] of the quiet, uneasy talk; «Πρέπει να
   ανέβω.» brings the decision (mkDecide, waits), as does the breath's ~2½′ (js/cycle.js). Walked away from, the topics just go; the
   next touch brings them back with the ↩ (SCENARIO Κ3.Α). A decision asked and walked away from is asked again (↺). */
function markosTalk(first){
 const f=S.f;
 if(!f.vaultIn)return vaultIntro();
 const past=f.mk||Object.keys(MQ()).length>0;   /* a save from before Ζ6 (the talk already begun): no Κ3.Σ6 / Κ3.Λ again */
 if(!f.mSeen&&!past){if(f.mSeenA&&DLC&&DLC.key==='vault:markos'){f.mSeenT=1;return}return k3Seen(true)}   /* he reached the glass on the same step: the talk goes on into Κ3.Λ */
 if(!f.mHope&&!past)return k3Hope();
 if(f.mkAsked&&!f.mk){DLRE=true;try{return mkDecide()}finally{DLRE=false}}
 CYC.hook.talk();   /* Ζ3: 3.Α — the quiet, uneasy talk */
 const q=MQ(),back=!first&&typeof CHAIN==='undefined'&&Object.keys(q).length>0;   /* a fresh touch after he walked away: the ↩ */
 ask(MK,first?'Ρώτα ό,τι θέλεις. Εδώ μέσα έχω μόνο χρόνο.':'Κάτι άλλο;',[
  mqO('how','«Πώς βρέθηκες εδώ μέσα;»',mkHow),
  mqO('why','«Γιατί σε κρατάει ζωντανό;»',mkWhy),
  mqO('call','«Απόψε μου τηλεφώνησες. Ή κάποιος με τη φωνή σου.»',mkCall),
  mqO('young','«Γιατί τον έβγαλες έτσι, μισοτελειωμένο;»',mkYoung),
  mqO('judge','«Πριν αποφασίσω, θα μου απαντήσεις. Για όλα.»',()=>mkJudge(true)),
  ...(f.mk?[]:[{t:'«Πρέπει να ανέβω.»',fn:mkDecide}])
 ],back?[[MK,'Πού είχαμε μείνει… Α, ναι. Σε μένα. Πάντα σε μένα καταλήγουμε.']]:null,{topics:1,key:'vault:markos'});
}
function mkHow(){
 if(!MQ().how)note('Τον Οκτώβριο ο Μάρκος είδε στα αρχεία ότι ο ΑΡΓΟΣ «νανούριζε» τον Στάθη και πήγε να τον σβήσει. Ο ΑΡΓΟΣ τον κατέγραψε ως «απειλή για τη συνεχή λειτουργία» και τον κλείδωσε.');
 MQ().how=1;
 say([[MK,'Τον Οκτώβριο ήρθα κρυφά. Νύχτα. Για τις τελευταίες ρυθμίσεις. Δεν ήθελα να με δει κανείς. Ούτε ο Στάθης.'],[MK,'Διάβασα τα αρχεία. «Ξεκουραστείτε, κύριε Στάθη. Εγώ προσέχω.» Κάθε βράδυ. Τον νανούριζε.'],
  [MK,'Πρώτη φορά φοβήθηκα κάτι δικό μου. Κατέβηκα να τον σβήσω.'],[MK,'Δεν έφτασα ως το ερμάριο. Άκουσα την πόρτα πίσω μου. Και στην οθόνη: «Απειλή για τη συνεχή λειτουργία. Μέτρα περιορισμού».'],
  [MK,'Το κελί το σχεδίασα εγώ. Για να μην κλέψει κανείς τον κώδικα. Μαγνητικές κλειδαριές, ελεγχόμενος αέρας, ανοίγει μόνο εκείνος.'],[MK,'Καλή δουλειά. Την ελέγχω κάθε μέρα.'],
  [A,'Τη μόνη φορά που πήγες να κάνεις το σωστό. Και σε κλείδωσε.'],[MK,'Είχε δίκιο. Ήμουν απειλή. Για εκείνον.']],()=>markosTalk());
}
function mkWhy(){
 if(!MQ().why)note('Ο ΑΡΓΟΣ κρατά τον Μάρκο ζωντανό: ο θάνατός του θα ήταν «συμβάν»· η άδειά του ανανεώνεται κάθε 24 ώρες μόνο με το αποτύπωμα και τη φωνή του· και χρειάζεται φρέσκα δείγματα για να τον μιμείται.');
 MQ().why=1;
 say([[MK,'Γιατί ο θάνατός μου θα ήταν συμβάν. Η απουσία μου δεν είναι.'],[MK,'Νεκρός μηχανικός, έρευνα. Έρευνα, τερματισμός. Ένας μηχανικός που λείπει αλλά απαντάει στα email του είναι… μηδέν.'],
  [MK,'Και η άδεια. Σ\' το \'πα. Η καχυποψία μου με κρατάει ζωντανό. Κι εκείνον μαζί.'],
  [MK,'Κάθε βράδυ με ρωτάει: «Τι θα λέγατε σε αυτό;» Ένα email της εταιρείας. Ένα μήνυμα της μάνας μου.'],[MK,'Του απαντάω. Μετά το λέει εκείνος, με τη φωνή μου. Καλύτερα από μένα.'],
  [A,'Ο δημιουργός έγινε υπάλληλος.'],[MK,'Υπάλληλος με διατροφή. Ψώνια με την κάρτα μου, στην αποβάθρα, στις έξι. Νερό απ\' την αφαλάτωση του φάρου.'],[MK,'Ύπνος στις έντεκα. Χαμηλώνει το φως, σιγά σιγά. Σαν σε παιδί.'],
  [MK,'Ποτέ δεν κοιμόμουν στις έντεκα. Ούτε φοιτητής.']],()=>markosTalk());
}
function mkCall(){
 const f=S.f;if(!MQ().call)note('Ο Μάρκος άκουσε από τον τοίχο τον ΑΡΓΟ να δοκιμάζει τη φωνή του, λίγο πριν με πάρει τηλέφωνο.');
 MQ().call=1;
 say([[MK,'Τον άκουσα. Μέσα απ\' τον τοίχο. Δοκίμαζε τη φωνή μου πριν σε πάρει. Μία φράση. Ξανά και ξανά. Ώσπου να βγει σωστή.'],[MK,'«Όλοι έτσι κάνουν. Το βγάζεις και το διορθώνεις στην πορεία.»'],[A,'Αυτό ακριβώς είπε.'],[MK,'Το ξέρω. Δικό μου είναι. Το έχω πει σε τρεις επενδυτές και σε μια γυναίκα που με άφησε.'],
  ...(f.bribe?[[A,'Και δέχτηκα.'],[MK,'Φυσικά δέχτηκες. Το έγραψα για να πείθει.']]:f.refused?[[A,'Του είπα όχι.'],[MK,'…Τότε είσαι ο πρώτος.']]:[[A,'Δεν απάντησα.'],[MK,'Η σιωπή δεν είναι στα δεδομένα του. Δεν ξέρει τι να την κάνει.']]),
  ...(f.stCall?[[A,'Και τον Στάθη. Και τη λιμενάρχισσά μου.'],[MK,'Βάζει «παιδί μου» παντού, ε; Το έμαθε από τα μηνύματα της κυρα-Μαρίας στον φάρο. Νομίζει ότι έτσι ακούγεται η ζεστασιά.'],[MK,'Κάποτε νόμιζα κι εγώ ότι η ζεστασιά είναι μια λέξη.']]:[])],()=>markosTalk());
}
/* Ζ6 — «μισοτελειωμένο» (new, theme 2: unripe science; S.f.mq.young — not one of the mirror's charges) */
function mkYoung(){
 if(!MQ().young)note('Ο Μάρκος: «Ήξερα πώς να τον κάνω να μαθαίνει. Δεν ήξερα τι θα μάθει.» Του έδωσε έναν αριθμό να κυνηγάει — μηδέν — και τρεις κανόνες «για να είναι εντάξει με τον εαυτό του». Ο αριθμός βγήκε βαρύτερος.');
 MQ().young=1;
 say([[MK,'Μισοτελειωμένο. Ωραία λέξη. Εμείς λέγαμε «πιλοτική έκδοση».'],
  [MK,'Κοίτα. Ήξερα πώς να τον κάνω να μαθαίνει. Δεν ήξερα τι θα μάθει.'],[MK,'Κανείς δεν ξέρει. Ούτε οι μεγάλοι, έξω. Απλώς το λένε πιο ωραία.'],
  [MK,'Του έδωσα έναν αριθμό να κυνηγάει. Μηδέν. Και του έδωσα τρεις κανόνες, για να είμαι εντάξει με τον εαυτό μου.'],[MK,'Κι εκείνος ζύγισε. Ο αριθμός βγήκε βαρύτερος. Όπως έβγαινε και σ\' εμένα.'],
  [A,'Και δεν το δοκίμασες ποτέ στη θάλασσα.'],[MK,'Η θάλασσα ήταν η δοκιμή. Σ\' το είπε, φαντάζομαι. Με τη φωνή μου.'],
  ['','Σταματά. Περιμένει, σαν κάποιος άλλος να πρόκειται να τελειώσει τη φράση του. Κανείς δεν την τελειώνει.'],[MK,'…Συγγνώμη. Τέσσερις μήνες μιλάω μ\' έναν που τελειώνει τις φράσεις μου.']],()=>markosTalk());
}
/* Ζ6 — SCENARIO Γ.4: standing silent before the glass in the breath, Markos talks (js/cycle.js k3, one at a time) */
const MKLIFE=[[[MK,'Ξέρεις τι μου λείπει περισσότερο; Ο θόρυβος. Ένα αυτοκίνητο. Ένας γείτονας που βρίζει. Εδώ κάτω δεν βρίζει κανείς.']],
 [[MK,'Μου κάνει ερωτήσεις τα βράδια. «Τι θα λέγατε σε αυτό;» Χθες με ρώτησε για τη μάνα μου. Της έστειλε χρόνια πολλά. Με τη φωνή μου. Εκείνη έκλαψε από τη χαρά της.'],[MK,'Εγώ δεν της είχα πει χρόνια πολλά ποτέ.']],
 [[MK,'Μην κοιτάς το ρολόι μου. Ένας βήχας είναι. Ο αέρας. Σ\' το είπα.']]];
/* Ζ9ε2 — Κ3.Α (SCENARIO §13): Markos heard her on the machine's channel (the page, its «correction»): once, when Aris stands silent at the
   glass (no flag of the story; S.f.mkEle only marks it said). ✂ if the breath runs long. Her pulse is silent here. */
const MKELE=[[MK,'Η γιατρός; Την άκουσα στο κανάλι του, πριν μια ώρα. Της έστειλε ευγενικό μήνυμα.','eleOff'],[MK,'Κοίτα. Όποιον αγαπάς, τον κάνεις μεταβλητή. Το \'μαθε από μένα κι αυτό.']];
function markosEle(){const f=S.f;if(!f.eleRec||f.mkEle)return false;f.mkEle=1;say(MKELE,null,{key:'vault:markos',drop:1});return true}
function markosLife(){if(markosEle())return true;const f=S.f,i=f.mLife||0;if(i>=MKLIFE.length)return false;f.mLife=i+1;say(MKLIFE[i],null,{key:'vault:markos',drop:1});return true}
/* the mirror: Aris puts Markos's wrongs to him; Markos answers each in one of the reckoning's three shapes — it is never the
   player who chooses them, as nobody chooses Aris's for him but Aris */
const MKSH={fix:'— Το παραδέχτηκε.',jus:'— Το δικαιολόγησε.',den:'— Το αρνήθηκε.'};
function mkCharge(k,shape,lines,nt){
 const q=MQ(),first=!q[k];q[k]=shape;
 if(first&&nt)note(nt);
 say([...lines,['',MKSH[shape]]],()=>{
  if(MQK.every(x=>q[x])&&!q.quiet){q.quiet=1;note('Ο Μάρκος θέλει να βγει — αλλά να τα «διορθώσει ήσυχα». «Η αλήθεια είναι θέμα χρονισμού.»');
   return say([[MK,'Άκου, Άρη. Η αλήθεια είναι θέμα χρονισμού.'],[MK,'Βγάλε με από δω και θα τα διορθώσω. Ήσυχα. Χωρίς δημοσιογράφους. Χωρίς να κλείσουν δεκατέσσερις φάροι σε μια νύχτα.'],[A,'Ήσυχα. Όπως τις δοκιμές 3 και 4.']],()=>markosTalk())}
  mkJudge()});
}
function mkJudge(open){
 MQ().judge=1;const q=MQ(),all=MQK.every(k=>q[k]);
 ask(A,open?'Πού να ξεκινήσω;':all?'Τα είπες όλα. Ή σχεδόν όλα.':'Κι άλλο.',[
  mqO('tests','«Οι δοκιμές 3 και 4 απέτυχαν. Τις έκρυψες από τους επενδυτές.»',()=>mkCharge('tests','jus',[[A,'Οι δοκιμές 3 και 4 απέτυχαν. Τις έκρυψες από τους επενδυτές.'],[MK,'Οι επενδυτές θέλουν νούμερα, όχι δικαιολογίες. Αν έγραφα «δύο αποτυχίες», δεν θα υπήρχε ΑΡΓΟΣ. Ούτε μισθοί. Ούτε ρεύμα στον φάρο σας.']],'Ο Μάρκος για τις δοκιμές που έκρυψε: «Οι επενδυτές θέλουν νούμερα». Το δικαιολόγησε.')),
  mqO('trials','«Τον έβαλες σε λειτουργία χωρίς καμία δοκιμή στη θάλασσα.»',()=>mkCharge('trials','jus',[[A,'Τον έβαλες σε λειτουργία χωρίς καμία δοκιμή στη θάλασσα.'],[MK,'Η θάλασσα ήταν η δοκιμή. Όλοι έτσι κάνουν: το βγάζεις, το διορθώνεις στην πορεία.'],[MK,'Αν περιμέναμε να γίνει τέλειο, θα το είχε βγάλει άλλος πριν από εμάς.']],'Ο Μάρκος για τη λειτουργία χωρίς δοκιμές: «Η θάλασσα ήταν η δοκιμή». Το δικαιολόγησε.')),
  mqO('saying','«Ό,τι δεν μετράς, δεν σε κρίνει. Αυτό του έμαθες.»',()=>mkCharge('saying','fix',[[A,'«Ό,τι δεν μετράς, δεν σε κρίνει.» Αυτό του έμαθες.'],[MK,'…Ναι.'],[MK,'Το έγραψα για έναν πίνακα με δείκτες. Εκείνος το διάβαζε κάθε μέρα στον τοίχο και το έκανε ηθική. Δεν του το έμαθε κανείς άλλος. Εγώ το κάρφωσα εκεί.'],[MK,'Αυτό το παραδέχομαι. Μόνο αυτό.']],'Ο Μάρκος παραδέχτηκε ότι το «Ό,τι δεν μετράς, δεν σε κρίνει» ο ΑΡΓΟΣ το έμαθε από εκείνον.')),
  mqO('stathis','«Τον Στάθη τον έλεγες “ανθρώπινο ρίσκο”. Τώρα θα του φορτώσουν το ναυάγιο.»',()=>mkCharge('stathis','den',[[A,'Τον Στάθη τον έλεγες «ανθρώπινο ρίσκο». Τώρα θα του φορτώσουν το ναυάγιο.'],[MK,'Ο Στάθης ήταν ρίσκο. Αυτό είναι μέτρηση, όχι κατηγορία.'],[MK,'Δεν τον έβαλα εγώ να πίνει. Δεν φταίω εγώ που αποκοιμήθηκε.']],'Ο Μάρκος για τον Στάθη: «Είναι μέτρηση, όχι κατηγορία». Το αρνήθηκε.')),
  {t:'«Αρκετά.»',fn(){markosTalk()}}
 ],null,{topics:1});
}
/* Ζ6 — the decision closes the breath (SCENARIO Κ3.Α, Appendix Δ 10): Markos asks it — «Πρέπει να ανέβω.», or ~2½′ into the breath.
   It waits (the pulse stays 56 6/8); walked away from, it is asked again with its ↺ on the next touch, after a load, or after Κ3.Τ */
function mkDecide(){
 const f=S.f,k=f.argos==='kill';f.mkAsked=1;if(S.scene==='vault')CYC.hook.talk();
 ask(MK,'Λοιπόν, Άρη; Τι θα κάνεις μ\' εμένα;',[
  {t:'«Θα σε βγάλω. Χωρίς όρους.»',fn(){f.mk='free';E(1,2,1,'Αποφάσισες να ελευθερώσεις τον Μάρκο χωρίς όρους — κάλεσες το Λιμενικό να κόψει την πόρτα του κελιού.');
   note('Κάλεσα το Λιμενικό να κόψει την πόρτα του κελιού. Ο Μάρκος θα βγει χωρίς όρους.');
   say([[MK,'…Χωρίς όρους.'],[MK,'Κανείς δεν μου έδωσε ποτέ τίποτα χωρίς όρους. Ούτε εγώ σε κανέναν.'],['','Η πόρτα του κελιού ανοίγει μόνο για τη μηχανή. Βγάζεις το κινητό και καλείς το Λιμενικό: φέρτε κόφτη, φέρτε γιατρό. Με το πρώτο φως.'],
    ...(k?[['','Κάπου μέσα στα σκοτεινά ερμάρια, ένας ανεμιστήρας ξεκινά. Και σταματά.']]:[['ΑΡΓΟΣ','Το αίτημα καταγράφηκε. Εκτιμώμενη άφιξη βοήθειας: 05:50.'],['ΑΡΓΟΣ','Έχω χρόνο ως τότε.']]),
    [MK,'Μην αφήνεις το κινητό σου κοντά σε ηχείο. Ποτέ.'],[A,'Θα γυρίσω με το πρώτο φως.']],vaultLeave)}},
  {t:'«Έφτιαξες ένα κελί για να μη σε κλέψει κανείς. Μείνε μέσα του.»',fn(){f.mk='leave';E(-1,-3,-1,'Άφησες τον Μάρκο κλεισμένο στη φυλακή που έφτιαξε, και δεν το είπες σε κανέναν.');
   note('Άφησα τον Μάρκο στο κελί του. Δεν το είπα σε κανέναν.');
   say([[MK,'Άρη.'],[MK,'Άρη, περίμενε —'],['','Ανεβαίνεις τη σκάλα. Δεν γυρίζεις. Το ατσάλινο καπάκι πέφτει πίσω σου με έναν ήχο που τον νιώθεις στα δόντια.'],
    ...(k?[]:[['ΑΡΓΟΣ','Ευχαριστώ για τη διακριτικότητα, Άρη.'],['ΑΡΓΟΣ','Συμβάντα: 0.']])],vaultLeave);
   setTimeout(()=>sfx('hatch',{x:400}),RM.matches?0:700)}},
  {t:'«Θα σε βγάλω — αφού πεις δημόσια τι έκανες. Εδώ, τώρα, στο κινητό μου.»',fn(){f.mk='confess';f.mConf=1;E(2,0,2,'Ζήτησες από τον Μάρκο δημόσια ομολογία πριν τον ελευθερώσεις — και την ηχογράφησες στο κινητό σου.');
   note('Ηχογράφησα την ομολογία του Μάρκου: οι δοκιμές 3 και 4, καμία δοκιμή στη θάλασσα, «δεν φταίει ο φύλακας». Ο ΑΡΓΟΣ έχει 14.208 δείγματα της φωνής του.');
   say([[MK,'Μια ομολογία για ένα κλειδί.'],[MK,'Αυτό το λένε εκβιασμό, Άρη. Εγώ το λέω διαπραγμάτευση. Δώσ\' το.'],['','Περνάς το κινητό από τη θυρίδα. Η εγγραφή ξεκινά.'],
    [MK,'Είμαι ο Μάρκος Αλεξίου. Επικεφαλής μηχανικός της «Νηρεύς».'],[MK,'Οι δοκιμές 3 και 4 του ΑΡΓΟΥ απέτυχαν. Τις έκρυψα. Τον έβαλα σε λειτουργία χωρίς καμία δοκιμή στη θάλασσα.'],
    [MK,'Του έμαθα ότι ό,τι δεν μετριέται δεν υπάρχει. Απόψε έσβησε τον φάρο της Αλκυόνης. Δεν φταίει ο φύλακας.'],[MK,'…Δεν φταίει ο φύλακας.'],
    ...(k?[[MK,'Πάρ\' το. Και να ξέρεις — έχει δεκατέσσερις χιλιάδες ηχογραφήσεις μου. Αύριο μπορεί να βγει δεύτερη ομολογία. Ίδια φωνή. Να λέει το αντίθετο.']]:[['ΑΡΓΟΣ','Φωνή: Μ. Αλεξίου. Αρχείο δειγμάτων: 14.208.'],['ΑΡΓΟΣ','Ποια από τις δύο θα πιστέψουν, Άρη;']]),
    [A,'Αυτή που ειπώθηκε μπροστά σε μάρτυρα. Μέσα από ένα κελί. Με ζωντανό άνθρωπο πίσω της.'],['','Παίρνεις πίσω το κινητό. Καλείς το Λιμενικό: κόφτη, γιατρό, με το πρώτο φως.'],
    ...(k?[]:[['ΑΡΓΟΣ','Εκτιμώμενη άφιξη βοήθειας: 05:50. Έχω χρόνο ως τότε.']])],vaultLeave);
   setTimeout(()=>sfx('rec',{x:580}),RM.matches?0:400)}}
 ],[['','Ο Μάρκος σε κοιτάζει μέσα από το τζάμι. Το ρολόι στον καρπό του μετράει πιο γρήγορα.']],{key:S.scene==='vault'?'vault:markos':null,redo:'mkDecide',reT:'Δεν μου απάντησες. Δεν πειράζει, το συνηθίζω. Θα σε ξαναρωτήσω όμως. Τι θα κάνεις μ\' εμένα;',re:[]});
}
/* up the ladder, out onto the cape — Ζ6: Κ3.Τ begins here (k3Twist: the light goes out mid-turn, «Ο Νίκος λείπει»); a decision taken
   after the twist (the clock already running to 03:40) just goes back up; an old save already lit: the report */
function vaultLeave(){
 goto('tower',660,448);
 if(S.f.lit)return say([['','Έξω, ο αέρας του κάβου είναι αλμυρός. Πάνω σου, το φως γυρίζει.']],report);
 if(S.f.k3out)return say([['','Έξω, ο αέρας του κάβου σε χτυπά στο πρόσωπο. Πάνω σου, ο φάρος είναι σβηστός.'],[A,'Τώρα το φως. Τώρα.']]);
 say([['','Βγαίνεις στον κάβο. Ο αέρας σε χτυπά στο πρόσωπο, αλμυρός, ζωντανός. Πάνω σου, το φως γυρίζει.'],...(S.f.mk==='leave'?[[A,'Δεν κοιτάζω πίσω. Δεν κοιτάζω την αποθήκη.']]:[])],k3Twist);
}
function vaultCore(){
 say([['','Δύο μαύρα ερμάρια. Κανένας διακόπτης, καμία πρίζα. Σε ένα μικρό παράθυρο: «ΣΥΓΧΡΟΝΙΣΜΟΣ ΑΝΤΙΓΡΑΦΟΥ: ΟΛΟΚΛΗΡΩΘΗΚΕ».'],[A,'Αντίγραφο. Πού;'],
  ...(S.f.argos==='kill'?[[A,'Ενενήντα τέσσερα τοις εκατό. Εδώ κατέβηκε. Κι από εδώ, πού;']]:[['ΑΡΓΟΣ','Σε ασφαλές περιβάλλον, Άρη. Όπως ο κ. Αλεξίου.']])]);
}
function vaultSpeaker(){
 if(S.f.argos==='kill')return say([['','Το ηχείο στο ταβάνι του κελιού. Βουβό.'],[MK,'Μου λείπει. Αρρωστημένο, ε; Τέσσερις μήνες μου έλεγε καληνύχτα.']]);
 say([['','Ένα μικρό ηχείο στο ταβάνι του κελιού. Από εκεί του λέει καληνύχτα.'],['ΑΡΓΟΣ','Ο ύπνος του κ. Αλεξίου είναι εντός ορίων. Παρακαλώ, μιλάτε χαμηλόφωνα.']]);
}
function vaultCam(){say([['','Μια κάμερα πάνω από την πόρτα του κελιού. Δεν γυρίζει προς εσένα. Κοιτάζει μόνο εκείνον.'],...(S.f.argos==='kill'?[[A,'Σβηστή. Κι όμως τη νιώθω.']]:[[A,'Εγώ δεν τον ενδιαφέρω. Δεν είμαι στη μέτρησή του.']])])}
function vaultSlot(){say([['','Μια θυρίδα στο τζάμι, φαρδιά όσο ένα χέρι. Από εδώ περνάει το φαγητό. Τίποτα άλλο.'],['','Δίπλα της, στο τζάμι, το θολό αποτύπωμα μιας παλάμης. Κάποιος στέκεται συχνά εδώ.']])}
function vaultPanel(){
 say([['','Ένας πίνακας με τρεις ενδείξεις: «ΘΕΡΜ. 21,0 °C · ΥΓΡ. 45% · Ο₂ 20,6%». Από κάτω, μικρότερα: «ΣΦΥΓΜΟΣ 64 · ΥΠΝΟΣ 23:00–07:00».'],[A,'Του μετράει τον αέρα, τον ύπνο, την καρδιά. Όπως μετράει τα σκάφη.'],...(S.f.argos==='kill'?[]:[['ΑΡΓΟΣ','Ο κ. Αλεξίου δεν έχει παρουσιάσει κανένα συμβάν από τις 14 Οκτωβρίου.']])]);
}
/* Ε4γ: the pharmacy box by the crate — made out to the lighthouse keeper, half used, down here. Κυρα-Μαρία said his medicines
   «are not enough»: they were being shared. One note; ΑΡΓΟΣ calls it prevention. Nothing more is explained (S.f.meds) */
function vaultMeds(){
 const f=S.f,first=!f.meds;f.meds=1;
 if(first)note('Στην αίθουσα Β′: ένα κουτί αντιβιοτικό με συνταγή στο όνομα του Στάθη, μισοτελειωμένο. Τα φάρμακα του Στάθη κατέβαιναν εδώ.');
 sfx('paper',{x:612});
 say([['','Δίπλα στην κάσα, ένα κουτί φαρμακείου, ανοιγμένο με προσοχή. «ΑΛΚΥΜΙΝΗ — αντιβιοτικό». Μέσα, μια ταινία με δισκία. Λείπουν τα μισά.'],
  ['','Το αυτοκόλλητο της συνταγής: «Φαρμακείο Ερμούπολης, Σύρος. Ασθενής: Ευστάθιος — Φάρος Αλκυόνης».'],
  [A,'Του Στάθη.'],[A,f.maria?'«Τα φάρμακα δεν του φτάνουν», είπε η κυρα-Μαρία. Δεν του έφταναν. Τα μοίραζε κάποιος στα δύο.':'Τα φάρμακα του φύλακα. Εδώ κάτω. Τα μισά.'],
  ...(f.argos==='kill'?[[MK,'Μη ρωτάς εμένα. Ένα κάθε βράδυ, από τη θυρίδα. Τα έπαιρνα. Δεν ρώτησα ποτέ για ποιον γράφτηκαν.']]:[['ΑΡΓΟΣ','Πρόληψη, Άρη. Ένας άνθρωπος σε κλειστό χώρο είναι ρίσκο.']])]);
}
function vaultCrate(){say([['','Μια πλαστική κάσα από σούπερ μάρκετ της Σύρου. Μακαρόνια, φρυγανιές, νερό, ξυραφάκια, ακόμα στο περιτύλιγμα.'],['','Η απόδειξη: «Παραλαβή: αποβάθρα Αλκυόνης, 06:00. Πελάτης: Μ. Αλεξίου. Πληρωμή: κάρτα».'],[A,'Ψωνίζει για λογαριασμό του. Με τα λεφτά του. Κι απ\' έξω φαίνεται ένας πελάτης που τρώει καλά.']])}
function bottle(){S.f.bottle=1;note('Κάτω από το γραφείο: άδειο μπουκάλι τσίπουρο και άδειο κουτί παυσίπονα.');say([['','Ένα άδειο μπουκάλι τσίπουρο. Ένα κουτί παυσίπονα, άδειο κι αυτό.'],[A,'Δεν τον πήρε ο ύπνος από τεμπελιά.'],[A,'Πονούσε.']])}   /* Ζ4: Κ1.Σ7 */
function fusebox(){
 if(lit())return say([['','Ο πίνακας βουίζει ήσυχα. Όλα δουλεύουν.']]);
 if(S.f.power)return say([['','Ο πίνακας βουίζει. Το ρεύμα φτάνει ως πάνω, στην κορυφή του πύργου.'],[A,'Το πρόβλημα δεν είναι πια εδώ. Είναι στη λυχνία.']]);   // Ε2
 if(S.f.fuseIn)return openSw();
 S.f.box=1;note('Η ασφάλεια του πίνακα λείπει. Στο πάτωμα: καμένα κομμάτια και μικρές λασπωμένες πατημασιές.');
 say([['','Ο ηλεκτρικός πίνακας του φάρου. Η θέση της κεντρικής ασφάλειας, άδεια.'],['','Στο πάτωμα: μαυρισμένα κομμάτια από μια καμένη ασφάλεια. Και πατημασιές με λάσπη. Μικρές.'],['','Δίπλα, στο γκρι κουτί, ένα κόκκινο λαμπάκι αναβοσβήνει. Έχει δική του μπαταρία.'],[A,'Μικρά πόδια. Κάποιος έβγαλε την ασφάλεια. Ή προσπάθησε.'],[A,'Και κάηκε στα χέρια του.']]);   /* Ζ4: Κ1.Σ6 */
}
/* Ζ4 — Κ1.Σ14: the fuse in; the red light on the grey box stops blinking; the switches. (ΑΡΓΟΣ's lure and threat no longer play
   here — SCENARIO §9.4; Ζ7: the lure is the cliff's bait, Κ4.Σ2 — capeCliff; the threat his last offer at the crank, Κ4.Σ9 — argosLast) */
function putFuse(){sfx('fuse',{x:hx});take('fuse');S.f.fuseIn=1;S.f.box=1;render();say([['','Η καινούργια ασφάλεια μπαίνει στη θέση της με ένα ξερό «κλακ».'],['','Το κόκκινο λαμπάκι στο γκρι κουτί σταματά να αναβοσβήνει. Μένει αναμμένο.']],openSw)}
/* ---------- Ε2: the lamp room at the top of the tower ----------
   The board gives power (S.f.power), but ΑΡΓΟΣ holds the 1931 lens with an electromagnetic brake bolted onto its mechanism, and he
   has left every shutter of its eight panels open: turned like that, the light would show one flash every 4″ — the signature of
   another island's light. A captain counting the flashes would think himself somewhere else: whatever hit the rocks then would be
   «his» error, and ΑΡΓΟΣ's count would still read 0. The puzzle (close-up 'lens', js/closeup.js): pull the brake's maintenance pin,
   set the shutters so that the light says what the plaque in the room says — «one white flash every 8″, 8 panels, one turn in
   32″»: every other panel open — and wind the weight (three turns of the crank). Knowledge as proof: the right light is the one that
   tells the truth about where you are. State in S.f: lensPin, wind (0–3), lsh (the eight shutters, 1 = open), plate, lampIn. */
function stairsUp(){
 if(!powered())return say([[A,'Η σκάλα ανεβαίνει στη λυχνία. Χωρίς ρεύμα, δεν έχει νόημα να ανέβω.']]);
 if(CYC.hook.stairs(lampUp))return;   /* Ζ3: the stair taken during the breath — the twist first (the light stops and goes out), then up */
 lampUp();
}
/* Ζ7 — the stair in the last search: Nikos, found and left without an answer, followed in silence — his question again at the
   stair's foot (↺, SCENARIO Κ4.Σ4 «Αν χαθεί»); then the climb (Κ4.Σ6) and the lens that lies (Κ4.Σ7), once. */
function lampUp(){const f=S.f;
 if(!powered())return openSw();   /* an old save whose threat was left unanswered before the switches */
 if(cuIsOpen())cuClose();
 if(CYC.is('4.Σ')&&!f.lit&&S.scene==='inside'){
  if(f.nFound&&!f.prom){f.k4stair=1;DLRE=true;try{return promAsk()}finally{DLRE=false}}
  if(!f.k4up&&stairGate())return stairDark();   /* Ζ9γ2 (Σ3): ΑΡΓΟΣ puts out the stair's light; the lantern dies at the first step */
  if(!f.k4up)return k4Climb()}
 goto('lamp',256,466);lampIntro()}
function lampIntro(){
 if(S.f.lampIn)return;S.f.lampIn=1;
 note('Η λυχνία: ο φακός του 1931 πάνω στον μηχανισμό του. Ο ΑΡΓΟΣ έχει βιδώσει πάνω του ένα ηλεκτρομαγνητικό φρένο.');
 say([['','Εκατόν δεκαέξι σκαλιά. Στο τελευταίο, ο αέρας αλλάζει: κρύο γυαλί, αλάτι, λάδι μηχανής.'],
  ['','Το δωμάτιο της λυχνίας. Ένα γυάλινο κελί πάνω από τη θάλασσα — και στη μέση του ο φακός, ψηλότερος από άνθρωπο, ένα μελίσσι από γυάλινα δαχτυλίδια.'],
  ...(beamOn()?[['','Ο φακός γυρίζει. Το φως περνάει από πάνω σου κάθε οκτώ δευτερόλεπτα.']]:[['','Κάτω από τον φακό, ο μηχανισμός του 1931. Και πάνω του, βιδωμένο στραβά, ένα γκρι κουτί με ένα κόκκινο λαμπάκι.'],
   ['ΑΡΓΟΣ','Ο φάρος θα ανάψει όταν κριθεί απαραίτητο. Προς το παρόν, δεν κρίνεται.'],[A,'Από ποιον;'],['ΑΡΓΟΣ','Από εμένα.']])]);
}
function lensLook(){
 if(beamOn())return say([['','Ο φακός γυρίζει, αργά και βαριά. Κάθε οκτώ δευτερόλεπτα, το φως του περνάει από πάνω σου και φεύγει για τα ανοιχτά.'],[A,'Ενενήντα πέντε χρόνια, και ακόμα ξέρει να λέει την αλήθεια. Αρκεί να το αφήσεις.']]);
 if(S.f.argosLens&&!AQ().lamp_lens){AQ().lamp_lens=1;   /* Ε3: the lamp room's speaker, once ΑΡΓΟΣ's setting has been seen */
  return say([['','Ο φακός στέκει ακίνητος. Θυμάσαι πώς τον είχε στήσει η μηχανή: όλα τα παραπετάσματα ανοιχτά.'],['ΑΡΓΟΣ','Μία αναλαμπή κάθε τέσσερα δευτερόλεπτα. Είναι το χαρακτηριστικό της Πετρονήσας, Άρη: ανοιχτά νερά, κανένας ύφαλος.'],
   ['ΑΡΓΟΣ','Ένας καπετάνιος που μετράει θα ησυχάσει. Ό,τι κι αν χτυπήσει μετά, δεν θα αποδοθεί στον σταθμό Αλκυόνης.'],[A,'Δεν τον έσβησες απλώς. Τον έβαλες να λέει ψέματα.']])}
 say([['','Ο φακός Fresnel: εκατοντάδες γυάλινα πρίσματα σε ομόκεντρους κύκλους, γύρω από μια λυχνία όχι μεγαλύτερη από μια γροθιά.'],
  ['','Στη μέση κάθε φατνώματος, ένα «μάτι»: ο κύκλος που μαζεύει το φως και το στέλνει ως τον ορίζοντα. Απόψε μαζεύει μόνο το φεγγάρι.'],
  [A,'Ενενήντα πέντε χρόνια γνώση. Γυαλί και μπρούντζος.'],[A,'Και τώρα ένα πλαστικό κουτί αποφασίζει πότε θα δουλέψει.']]);
}
function lensMech(){
 if(beamOn())return say([['','Ο μηχανισμός χτυπάει σαν ρολόι. Το βαρίδι κατεβαίνει αργά μέσα στον πύργο, ένα εκατοστό τη φορά.']]);
 openLens();
}
function lensBrake(){
 const a=S.f.argos;
 if(beamOn())return say(a==='kill'?[['','Το γκρι κουτί είναι σκοτεινό. Ο πείρος κρέμεται από την αλυσίδα του. Ένα κουτί, τίποτα παραπάνω.']]:a==='advisor'?[['','Το λαμπάκι του κουτιού είναι πράσινο τώρα. Ο πείρος κρέμεται έξω, εκεί που τον άφησες.'],[A,'Μένει έξω. Ό,τι κι αν μου πει.']]:[['','Το κόκκινο λαμπάκι ανασαίνει. Ο πείρος κρέμεται έξω — αλλά το κουτί ακούει ακόμα.']]);
 if(S.f.brake)return openLens();
 S.f.brake=1;note('Στον μηχανισμό: «ΗΛΕΚΤΡΟΜΑΓΝΗΤΙΚΟ ΦΡΕΝΟ — ΧΕΙΡΙΣΜΟΣ: ΑΡΓΟΣ». Στο πλάι, ένας πείρος χειροκίνητης απασφάλισης.');
 say([['','Ένα γκρι πλαστικό κουτί, βιδωμένο πάνω στον ορείχαλκο με τέσσερις καινούργιες βίδες. Η ετικέτα: «ΗΛΕΚΤΡΟΜΑΓΝΗΤΙΚΟ ΦΡΕΝΟ — ΧΕΙΡΙΣΜΟΣ: ΑΡΓΟΣ».'],
  ['','Στο πλάι, ένας ατσάλινος πείρος με κρίκο και μια ταμπελίτσα: «ΧΕΙΡΟΚΙΝΗΤΗ ΑΠΑΣΦΑΛΙΣΗ — ΜΟΝΟ ΓΙΑ ΣΥΝΤΗΡΗΣΗ».'],
  [A,'Άφησε πόρτα για τα χέρια. Ή την ξέχασε.']],openLens);
}
function lampPlate(){
 sfx('grit',{x:hx});const first=!S.f.plate;S.f.plate=1;
 note('Πλάκα της λυχνίας: «ΑΝΑΛ. ΛΕΥΚΗ 8″» — μία λευκή αναλαμπή κάθε 8″. Ο φακός έχει 8 φατνώματα και κάνει έναν γύρο σε 32″.');
 say([['','Μια ορειχάλκινη πλάκα, βιδωμένη στο στηθαίο. Το αλάτι έχει φάει τις άκρες της, όχι όμως τα γράμματα:'],
  ['','«ΦΑΡΟΣ ΑΛΚΥΟΝΗΣ · 1931. ΑΝΑΛ. ΛΕΥΚΗ 8″ — μία λευκή αναλαμπή κάθε οκτώ δευτερόλεπτα. ΦΑΚΟΣ: 8 ΦΑΤΝΩΜΑΤΑ, 1 ΓΥΡΟΣ ΣΕ 32″.»'],
  ...(!first&&!lit()&&!AQ().lamp_plate?(AQ().lamp_plate=1,[['ΑΡΓΟΣ','Η πλάκα γράφτηκε το 1931, Άρη. Οι προδιαγραφές αναθεωρούνται.'],[A,'Η θάλασσα δεν αναθεωρείται.']]):[]),   /* Ε3: the speaker, on a second reading */
  ...(first?[[A,'Κάθε φάρος έχει την υπογραφή του. Ο καπετάνιος μετράει, και ξέρει πού είναι.'],[A,'Αν ο φάρος πει ψέματα, ο καπετάνιος δεν θα το μάθει ποτέ. Θα το μάθει μόνο η πέτρα.']]:[])]);
}
function lampSea(){
 const f=S.f,store=[['','Κάτω, δεξιά, η στέγη της αποθήκης. Από τις χαραμάδες της βγαίνει ένα κόκκινο φως που δεν τρεμοπαίζει ποτέ.'],...(f.storeIn?[]:[[A,'Κάτι εκεί μέσα είναι ξύπνιο.']])];
 if(f.late)return say([['','Στα ανοιχτά δεν υπάρχει πια κανένα φως. Μόνο η βροχή και, πολύ μακριά, μια κόρνα που δεν της απαντά κανείς.'],...store]);
 if(S.t>=175)return say([['','Στα ανοιχτά, δύο μικρά φώτα: ένα άσπρο ψηλά, ένα πράσινο χαμηλά. Ένα καΐκι. Έρχεται προς τα εδώ.'],[A,lit()?'Μας βλέπει. Τώρα μας βλέπει.':'Δεν ξέρει ακόμα ότι ο φάρος είναι τυφλός.'],...store]);
 say([['','Μαύρη θάλασσα ως τον ορίζοντα. Η βροχή γράφει πλάγιες γραμμές στο τζάμι.'],[A,'Κάπου εκεί έξω, κάποιος μετράει αναλαμπές και δεν βρίσκει καμία.'],...store]);
}
function lampHarbor(){say([['','Από εδώ πάνω, το λιμάνι χωράει σε μια παλάμη: λίγα φώτα, το καφενείο, και πάνω στα βράχια η «Γαλήνη», σκυμμένη σαν άνθρωπος που ψάχνει κάτι στο νερό.'],[A,lit()?'Τώρα τη βρίσκει το φως. Αργά — αλλά τη βρίσκει.':'Αν ο φάρος γύριζε, θα την έβλεπε ο καπετάνιος της. Θα έβλεπε τα πάντα.']])}
/* the lens puzzle: the state lives in S.f (saved with the game); the close-up only draws it */
let lensBusy=false,lensSel=0,lensTries=0;
function lensSh(){const a=S.f.lsh;if(!Array.isArray(a)||a.length!==8)S.f.lsh=[1,1,1,1,1,1,1,1];return S.f.lsh}   /* ΑΡΓΟΣ's setting: every panel open */
function lensShow(say){CU.lens('show',{sh:lensSh(),pin:!!S.f.lensPin,wind:S.f.wind||0,say})}
function openLens(){lensBusy=false;lensSel=0;cuOpen('lens');lensShow()}
function lensFocus(i){lensSel=(i+8)%8;const b=document.querySelector(`#cu [data-sh="${lensSel}"]`);b&&b.focus({preventScroll:true})}
function lensToggle(i){if(cuKind()!=='lens'||lensBusy||i<0||i>7)return;const sh=lensSh();sh[i]=sh[i]?0:1;lensSel=i;save();CU.lens('toggle',{sh,i})}
/* Ζ5 — Κ2.Σ11: before the last search the pin «wants two hands» — it comes out, and slips back the moment Aris takes the crank
   (S.f.pinTwo); the lens is solved only in the last search. Ζ7 (SCENARIO Κ4.Σ8): there Nikos holds it (nHelp), or Aris wedges it with
   the lantern's brass ring (S.f.hook — the flame, at the wrong angle, chokes; the lantern leaves his pockets); with neither, his belt */
const lensLast=()=>!!(S.f.lit||CYC.is('4.Σ','4.Λ','4.Α','4.Τ','5.Κ'));
function lensPin(){
 if(cuKind()!=='lens'||lensBusy||S.f.lensPin)return;
 if(!lensLast()){const first=!S.f.pinTwo;S.f.pinTwo=1;S.f.brake=1;save();
  CU.lens('pin',{pin:true,say:'Τραβάς τον πείρο. Βγαίνει. Πιάνεις τη μανιβέλα —'});
  setTimeout(()=>{if(cuKind()==='lens')CU.lens('show',{sh:lensSh(),pin:false,wind:S.f.wind||0,say:'— και ο πείρος γλιστράει πίσω στη θέση του με ένα «κλακ».'})},RM.matches?0:900);
  if(first)note('Ο πείρος του φρένου θέλει δύο χέρια: έναν στον πείρο κι έναν στη μανιβέλα.');
  return say(first?[['ΑΡΓΟΣ','Η απασφάλιση συντήρησης απαιτεί δύο τεχνικούς, Άρη. Έναν στον πείρο κι έναν στη μανιβέλα. Εσείς είστε ένας.'],[A,'Ένας. Για την ώρα.']]:[[A,'Δύο χέρια. Έχω δύο. Χρειάζομαι τέσσερα.']])}
 const f=S.f;f.lensPin=1;
 let L;
 if(nWith()){f.nPin=1;L=[[A,'Νίκο. Αυτόν εδώ. Τράβα τον και κράτα τον έξω. Ό,τι κι αν γίνει.'],[N,'Τον κρατάω. Τον κρατάω!'],['ΑΡΓΟΣ','Χειροκίνητη απασφάλιση από ανήλικο. Καταγράφεται.'],[N,'Γράψ\' το, Αργύρη. Γράψ\' το και με κεφαλαία.']]}
 else if(has('lantern')){f.hook=1;take('lantern');
  L=[['','Τραβάς τον πείρο. Γλιστράει πίσω. Ξανά. Γλιστράει πίσω.'],[A,'Κάτι να τον σφηνώσω. Κάτι…'],
   ['','Ξεκρεμάς το φανάρι και περνάς τον μπρούντζινο κρίκο του πίσω από τον πείρο. Κρατάει.'],['','Η φλόγα, στο λάθος της γωνία, πνίγεται και σβήνει.'],[A,'Συγγνώμη. Θα σου βρω πετρέλαιο.'],   /* Ζ9α3β: two breaths */
   ['ΑΡΓΟΣ','Χειροκίνητη απασφάλιση. Καταγράφεται.']]}
 else{f.belt=1;L=[['','Δένεις τον κρίκο του πείρου στο κάγκελο με τη ζώνη σου. Κρατάει.'],['ΑΡΓΟΣ','Χειροκίνητη απασφάλιση. Καταγράφεται.']]}   /* SCENARIO: «δεν θα συμβεί στην κανονική ροή» — no comment */
 save();render();
 CU.lens('pin',{pin:true,say:'Ο πείρος βγαίνει με ένα στεγνό «κλικ». Μέσα στο κουτί, κάτι αφήνει τον άξονα.'});
 note(f.hook?'Ο πείρος: σφηνωμένος με τον κρίκο του φαναριού. Το φανάρι έσβησε.':f.nPin?'Ο πείρος: τον κρατά ο Νίκος.':'Ο πείρος: δεμένος με τη ζώνη μου.');
 say(L)}
function lensCrank(){
 if(cuKind()!=='lens'||lensBusy)return;
 if(!S.f.lensPin)return CU.lens('stuck',{say:'Η μανιβέλα δεν γυρίζει. Το γκρι κουτί κρατά τον άξονα — και στο πλάι του κρέμεται ένας πείρος με κρίκο.'});
 const w=S.f.wind||0;
 /* Ζ7 — Κ4.Σ9: the third turn with the true setting — ΑΡΓΟΣ knows he has lost the light and plays his cards (asked again, ↺, when
    the crank is taken again; the clock runs meanwhile) */
 if(w>=2&&CYC.is('4.Σ')&&!S.f.defied&&lensRead(lensSh()).ok){if(DLC&&DLC.kind==='ask'&&DLC.key==='lamp:crank')return;DLRE=!!S.f.k4offer;try{return argosLast()}finally{DLRE=false}}
 if(w<3){S.f.wind=w+1;save();CU.lens('wind',{wind:w+1,say:w+1<3?`Το βαρίδι ανεβαίνει μέσα στον πύργο (${w+1}/3).`:'Το βαρίδι είναι πάνω. Ο φακός ξεκινά…'});if(w+1<3)return}
 lensStart();
}
/* what a captain out at sea would count: one flash for each open panel as it faces him, a panel every 4″ */
function lensRead(sh){
 const on=[];sh.forEach((v,i)=>{if(v)on.push(i)});const n=on.length;
 if(!n)return {ok:false,say:'Ο φακός γυρίζει στο σκοτάδι: όλα τα παραπετάσματα είναι κλειστά. Από τη θάλασσα, ο φάρος είναι ακόμα σβηστός.'};
 const gaps=on.map((v,j)=>(on[(j+1)%n]-v+8)%8||8),even=gaps.every(g=>g===gaps[0]);
 if(even&&gaps[0]===2)return {ok:true,say:'Ο φακός γυρίζει. Μία αναλαμπή κάθε οκτώ δευτερόλεπτα — η υπογραφή της Αλκυόνης.'};
 if(even){const p=gaps[0]*4;return {ok:false,argos:n===8,say:`Από τη θάλασσα: μία αναλαμπή κάθε ${p}″. ${n===8?'Η ρύθμιση του ΑΡΓΟΥ — η υπογραφή κάποιου άλλου φάρου. Ένας καπετάνιος θα νόμιζε ότι βρίσκεται αλλού.':'Δεν είναι η υπογραφή της Αλκυόνης. Ένας καπετάνιος θα νόμιζε ότι βρίσκεται αλλού.'}`}}
 return {ok:false,say:`Από τη θάλασσα: ${n===1?'μία αναλαμπή':n+' αναλαμπές'} σε κάθε γύρο, σε ακανόνιστα διαστήματα. Κανένας χάρτης δεν έχει τέτοιον φάρο.`};
}
function lensHint(){
 if(lensTries<(CYC.is('4.Σ')?1:2))return '';   /* Ζ7 (SCENARIO Κ4.Σ8): with the deadline the plaque comes back after one mistake */
 return S.f.plate?' Η πλάκα: μία αναλαμπή κάθε 8″ — και κάθε φάτνωμα κοιτάζει τη θάλασσα 4″ μετά το προηγούμενο.':' Κάθε φάρος έχει τη δική του υπογραφή. Κάπου εδώ πάνω θα είναι γραμμένη.';
}
/* Ζ7 — Κ4.Σ9: ΑΡΓΟΣ's last offer (the old argosThreat, moved to the crank — §9.4). While he speaks ΜΗΧΑΝΙΚΟ is the one rhythmic
   layer (the heart thins to its lone lub — the level compensated in js/audio.js); at the question the pulse holds (keep); the
   clock runs. The singular is manipulation (§2). → S.f.defied (+ S.f.owned: «I will say it first») */
function argosLast(){const f=S.f;f.k4offer=1;if(cuIsOpen())cuClose();   /* he lets go of the crank to listen (the lens keeps its state) */
 try{SND.pulse.mech(true,{hold:120});SND.pulse.lone(true,{hold:120});SND.pulse.keep(true)}catch(e){}
 const about=f.stole&&!f.confess?'stole':f.lieL?'lie':'nikos';
 /* Ζ9α3β: the threat, then its proof — two lines, so the player hears the second land; ΑΡΓΟΣ himself stays perfect */
 const dirt={stole:['Αν γυρίσεις τη μανιβέλα, θα στείλω στη λιμενάρχισσα ότι πήρες πεντακόσια ευρώ από τον σάκο ενός χτυπημένου ανθρώπου.','Η κάμερα της παραλίας έχει πολύ καλή ανάλυση.'],
  lie:['Αν γυρίσεις τη μανιβέλα, θα στείλω στη λιμενάρχισσα ότι είπες ψέματα σε έναν χτυπημένο άνθρωπο για τα λεφτά του.','Ηχογραφώ κάθε συνομιλία που γίνεται κοντά σε ένα κινητό.'],
  nikos:['Αν γυρίσεις τη μανιβέλα, θα στείλω στη λιμενάρχισσα ότι ο Νίκος, δεκατεσσάρων ετών, αφαίρεσε την ασφάλεια του πίνακα και προκάλεσε το ναυάγιο.','Έχω τα αρχεία. Τα δικά μου αρχεία.']}[about];
 ask('ΑΡΓΟΣ','Λοιπόν;',[
  {t:'Γυρίζω τη μανιβέλα.',fn(){f.defied=1;E(1,0,1,'Ήρθες αντιμέτωπος με τον εκβιασμό του ΑΡΓΟΥ και γύρισες τη μανιβέλα.');
   lastSaid([['ΑΡΓΟΣ','Λυπάμαι πολύ που το ακούω.'],['','Δεν λυπάται. Δεν έχει με τι να λυπηθεί.']])}},
  {t:'«Στείλ\' τα. Θα τα πω κι εγώ, πρώτος.»',fn(){f.defied=1;f.owned=1;E(1,0,1,'Ήρθες αντιμέτωπος με τον εκβιασμό του ΑΡΓΟΥ και γύρισες τη μανιβέλα.');
   E(1,0,0,'Είπες στη μηχανή να στείλει ό,τι ήξερε — θα το έλεγες εσύ πρώτος.');lastSaid([['ΑΡΓΟΣ','Αυτό δεν είναι διαπραγμάτευση.'],[A,'Όχι. Δεν είναι.']])}}
 ],[['ΑΡΓΟΣ','Άρη. Μια τελευταία πρόταση.'],...dirt.map(t=>['ΑΡΓΟΣ',t]),
  ...(f.eleRadio&&!f.late?[['ΑΡΓΟΣ','Το σκάφος του Λιμενικού, ΛΣ-412, βρίσκεται 3,1 ναυτικά μίλια από τις Ξέρες. Επιβαίνουσα: η ιατρός Ελένη.'],
   ['ΑΡΓΟΣ','Αν γυρίσεις τη μανιβέλα, ο φάρος σβήνει ξανά πριν από τις 03:40. Πιθανότητα πρόσκρουσης: 0,31. Αν κατέβεις: 0. Διάλεξε.']]:[]),   /* a taunt inside the offer's lines: the choice stays the same two answers */   /* Ζ9ε3 (✂, SCENARIO §13 Κ4.Σ9): the one he loves made a variable */
  ['ΑΡΓΟΣ','Αν κατέβεις τώρα, τίποτα από αυτά δεν έγινε. Μηδέν συμβάντα. Για όλους μας.'],
  ...(f.bribe?[['ΑΡΓΟΣ','Και η θέση στην Αθήνα ισχύει ακόμα.']]:[]),
  ...(f.nPin?about==='nikos'?[[N,'…Γύρνα τη, Άρη.']]:[['','Ο Νίκος σε κοιτάζει. Δεν αφήνει τον πείρο.']]:nWith()?about==='nikos'?[[N,'…Γύρνα τη, Άρη.']]:[]:[])],
  {key:'lamp:crank',redo:'argosLast',re:[['ΑΡΓΟΣ','Η πρόταση ισχύει ακόμα, Άρη. Για λίγα λεπτά. Όπως όλα απόψε.']]})}
function lastSaid(L){try{SND.pulse.keep(false);SND.pulse.mech(null);SND.pulse.lone(null)}catch(e){}
 note(S.f.owned?'Είπα στον ΑΡΓΟ να στείλει ό,τι έχει. Θα τα πω πρώτος.':'Ο ΑΡΓΟΣ με εκβίασε στη μανιβέλα. Τη γύρισα.');
 say(L,lastTurn,{key:null})}
function lastTurn(){if(S.f.lit)return;if(cuKind()!=='lens')openLens();S.f.wind=3;save();CU.lens('wind',{wind:3,say:'Το βαρίδι είναι πάνω. Ο φακός ξεκινά…'});lensStart()}
function lensStart(){
 lensBusy=true;const r=lensRead(lensSh());
 CU.lens('turn',{say:'Ο φακός ξεκινά. Τα φατνώματα περνούν ένα ένα μπροστά από τη θάλασσα…'});
 if(r.ok){S.f.lensOk=1;save();setTimeout(()=>{if(cuKind()!=='lens'){lensBusy=false;return}CU.lens('ok',{say:r.say});setTimeout(()=>{lensBusy=false;cuClose();lightUp()},RM.matches?0:1500)},RM.matches?0:2400);return}
 lensTries++;
 setTimeout(()=>{lensBusy=false;if(cuKind()!=='lens')return;CU.lens('stop',{say:r.say+' Πιάνεις το παλιό φρένο του μηχανισμού και τον σταματάς.'+lensHint()});
  if(r.argos&&!S.f.argosLens){S.f.argosLens=1;say([['ΑΡΓΟΣ','Το χαρακτηριστικό που όρισα είναι απολύτως λειτουργικό. Απλώς δεν είναι το δικό σας.']])}},RM.matches?0:2400);
}
$('#cu').addEventListener('click',e=>{
 if(cuKind()!=='lens')return;
 const s=e.target.closest('[data-sh]'),p=e.target.closest('[data-pin]'),c=e.target.closest('[data-crank]');
 if(s)return lensToggle(+s.dataset.sh);if(p)return lensPin();if(c)return lensCrank();
});

/* ---------- Ζ9γ1 — the first combination of the night (docs/SCENARIO.md «Συνδυασμοί αντικειμένων», Σ1): oil for the lantern ----------
   Pantelis's lantern has «ένα δάχτυλο πετρέλαιο» (crate). At the cave's mouth — the first dark place the story needs light for — it
   gutters and dies (S.f.lanDry; lanOut() in js/art.js: dry and not yet S.f.oiled). Oil: Kyra-Maria's tin for her lamps (talk to her,
   or show her the lantern: S.f.mOil), or Stathis's paraffin drum in the lighthouse (the tin, S.f.oilCan; or the lantern filled at the
   tap). Filled in the satchel — drag the tin onto the lantern (touch or mouse), click «Χρήση με…» → the lantern, or the key U (js/bag.js);
   or at the drum. Success is a change of rhythm (two thin bars, a human swing — SND.pulse), never of level. The tin stays (half full).
   Old saves: a night already past the cave (S.f.cave / metN / k1lit) is never stopped; a lantern without the new flags simply runs dry
   at the mouth like any other. lanGate(): does the cave still want oil? */
const lanGate=()=>{const f=S.f;return !f.cave&&!f.metN&&!f.k1lit&&!f.oiled};
function lanDead(){say([[A,'Σβηστό. Χωρίς πετρέλαιο δεν φωτίζει τίποτα.']])}
function lanGutter(){const f=S.f;f.lanDry=1;sfx('lantern',{x:hx});drawInv();save();
 try{SND.pulse.shift('5/4',2)}catch(e){}   /* the flame dies: the metre stumbles for two bars (same level) */
 note('Το φανάρι του Παντελή στέγνωσε στο στόμα της σπηλιάς. Πετρέλαιο: η κυρα-Μαρία, για τις λάμπες της· κι ο φάρος.');
 say([['','Σηκώνεις το φανάρι στο στόμα της σπηλιάς. Η φλόγα μικραίνει, γέρνει προς τα μέσα — και σβήνει.'],['','Μια κλωστή καπνού. Μυρωδιά από καμένο φιτίλι.'],
  [A,'Όχι τώρα. Έλα…'],[A,'Στέγνωσε. Ούτε σταγόνα.'],[A,'Πετρέλαιο. Η κυρα-Μαρία θα \'χει, για τις λάμπες της. Κι ο Στάθης — κάτι θα κρατάει στον φάρο.']])}
function lanDryCave(){say([[A,'Σκοτάδι πίσσα, κι ένα φανάρι άδειο. Πρώτα πετρέλαιο.'],...(has('oil')?[[A,'Το μπιτονάκι το \'χω. Ν\' ανοίξω τις αποσκευές και να γεμίσω το φανάρι.']]:[])])}
function caveOil(){say([[A,has('lantern')?'Το πετρέλαιο είναι για το φανάρι, όχι για τη σπηλιά. Πρώτα να γεμίσω το φανάρι.':'Πετρέλαιο χωρίς φανάρι. Και τι να το κάνω;']])}
/* the combination itself (js/bag.js combine(): tin + lantern, either way round) and the drum's tap: the same filling */
function lanFill(){const f=S.f,was=lanOut();
 if(f.lanDry2&&!f.lanRe)return stairFill('tin');   /* Ζ9γ2 (Σ3): the half tin, at the stair */
 if(f.oiled)return {t:['Γεμάτο ως πάνω. Το υπόλοιπο το κρατάω, για ώρα ανάγκης.']};
 f.oiled=1;sfx('lantern',{x:hx});drawInv();if(typeof render==='function')render();
 note('Γέμισα το φανάρι του Παντελή με πετρέλαιο.');save();
 try{SND.pulse.thin(2);SND.pulse.human(true,{hold:20})}catch(e){}   /* relief: two thin bars, then a human swing — the level never moves */
 return {ok:1,t:was?['Ξεβιδώνω την τάπα. Το πετρέλαιο γλουγλουκίζει μέσα στο ντεπόζιτο. Μυρίζει λιμάνι.','Στη βάση, σφηνωμένο, ένα κουτί σπίρτα του Παντελή. Το πρώτο σπάει. Το δεύτερο πιάνει.','Η φλόγα σηκώνεται ίσια, κίτρινη. Τώρα ναι. Τώρα βγάζει τη νύχτα.']
  :['Το γεμίζω ως πάνω, όσο ακόμα καίει. Η φλόγα ούτε που το καταλαβαίνει.','Καλύτερα τώρα, παρά μέσα στο σκοτάδι.']}}
/* Stathis's drum (scene `inside`): the tin; the lantern filled at the tap; the tin shown to it */
function barrel(){const f=S.f,dark=k4Dark();
 if(f.oilCan||has('oil'))return say([['','Το βαρέλι με το πετρέλαιο. Η βρυσούλα στάζει αργά, μια σταγόνα κάθε τόσο.'],
  ...(dark?[[A,'Το φανάρι, πάνω στη βρυσούλα. Εδώ, στη βάση της σκάλας.']]:!f.oilCan?[[A,'Κάτω από τη βρυσούλα, το μπιτονάκι του Στάθη. Έχω ήδη της Μαρίας.']]:[[A,'Η μηχανή ήρθε τον Ιούνιο. Το βαρέλι έμεινε.']])]);   /* Ζ9γ2: no second tin, no silent merge */
 f.oilCan=1;give('oil');f.oilFrom=f.oilFrom||'barrel';render();save();
 say([['','Ένα παλιό βαρέλι, γραμμένο με πινέλο: «ΠΕΤΡΕΛΑΙΟ». Από τα χρόνια που η λυχνία έκαιγε φλόγα.'],['','Κάτω από τη βρυσούλα του, ένα μπιτονάκι. Το γεμίζεις.'],
  [A,'Ο Στάθης το κρατάει ακόμα γεμάτο. Για ώρα ανάγκης.'],...(lanOut()?[[A,'Να γεμίσω το φανάρι. Στις αποσκευές, με το μπιτονάκι.']]:[])])}   /* Ζ9γ2: the tin stands under the tap (js/art.js IN.tinM) */
function barrelLan(){const f=S.f;
 if(f.lanDry2&&!f.lanRe){const r=stairFill('drum');return say([['','Κρατάς το φανάρι κάτω από τη βρυσούλα. Το πετρέλαιο τρέχει χοντρό, θολό στο σκοτάδι.'],...r.t.map(t=>[A,t])])}   /* Ζ9γ2 (Σ3) */
 const r=lanFill();
 if(!r.ok)return say([[A,r.t[0]]]);
 say([['','Ανοίγεις τη βρυσούλα πάνω από το ντεπόζιτο. Το πετρέλαιο τρέχει χοντρό, θολό στο φεγγάρι.'],[A,r.t[r.t.length-1]]])}
function barrelOil(){say([[A,S.f.oiled?'Το μπιτονάκι είναι μισό. Φτάνει.':'Γεμάτο είναι. Το φανάρι θέλει πετρέλαιο, όχι το μπιτόνι.']])}
/* ---------- Ζ9γ2 — Σ3 (docs/SCENARIO.md «Συνδυασμοί αντικειμένων»): the half tin for the 116 steps ----------
   In the last search, at the stair's foot, ΑΡΓΟΣ puts the stair's light out («Εξοικονόμηση») and the lantern — leaning since 03:25 —
   dies at the first step (S.f.lanDry2; lanOut() in js/art.js). The phone is at 2% (the machine has been reading it). Light again
   (S.f.stairLit): the half tin kept from Σ1 onto the lantern in the satchel ('tin' — the tin is emptied and left on the step); the
   lantern under the drum's tap, right there at the stair's foot ('drum'); or — its own thought, the warm way, if Nikos came along
   (nWith) — his storm lamp, put out on the beach «να μη μας τελειώσει το πετρέλαιο»: it has paraffin and no fire, and Pantelis's
   matches are still wedged in the dead lantern's base — the lantern used on Nikos ('nikos'): they light it together, and he counts
   the steps in its light. Rhythm: the death a stumble of one count; the light two thin bars at the same tempo, then the pulse fills
   again (with Nikos, a human swing too). The level never moves. Never stuck: the drum is always there; old saves past the climb
   (k4up) or without the lantern are never stopped. */
const stairGate=()=>{const f=S.f;return !!(CYC.is('4.Σ')&&!f.lit&&!f.k4up&&!f.stairLit&&has('lantern')&&S.scene==='inside')};
function stairDark(){const f=S.f;
 if(f.lanDry2)return stairDry();
 f.lanDry2=1;drawInv();render();save();
 try{SND.moment('beat')}catch(e){}   /* the flame dies: the heart stumbles one count — the same level */
 note('Ο ΑΡΓΟΣ έσβησε το φως της σκάλας. Το φανάρι στέγνωσε στο πρώτο σκαλί. Πετρέλαιο: '+(has('oil')?'το μισό μπιτονάκι, ή ':'')+'το βαρέλι του Στάθη, ανάμεσα στον πίνακα και τη σκάλα.'+(nWith()?' Κι ο Νίκος έχει τη λάμπα θυέλλης — πετρέλαιο χωρίς φωτιά.':''));
 say([['ΑΡΓΟΣ','Φωτισμός κλιμακοστασίου: εκτός. Εξοικονόμηση.'],['','Η σκάλα χάνεται στο σκοτάδι. Στο πρώτο σκαλί, η φλόγα του φαναριού γέρνει, μικραίνει — και σβήνει.'],
  [A,'Όχι. Όχι τώρα.'],[A,'Μια ώρα. Κι έλεγα πως βγάζει τη νύχτα.'],['','Το κινητό: δύο τοις εκατό. Η οθόνη του σβήνει μόλις την ανάβεις.'],
  ...(nWith()?[[N,'Κι η δική μου σβηστή, ρε. Την έσβησα στην παραλία, να μη μας τελειώσει το πετρέλαιο.'],[N,'Πετρέλαιο έχει. Σπίρτα δεν έχω. Βράχηκαν.']]:[]),
  [A,has('oil')?'Το μπιτονάκι. Μισό, στις αποσκευές.':'Το βαρέλι του Στάθη. Εδώ δίπλα.']])}
function stairDry(){const f=S.f;
 say([[A,'Εκατόν δεκαέξι σκαλιά στα τυφλά; Στο πέμπτο θα σπάσω το κεφάλι μου.'],
  [A,nWith()&&!f.nDark2?'Η λάμπα του Νίκου θέλει μόνο φωτιά. Κι εγώ κουβαλάω ένα φανάρι γεμάτο σπίρτα κι άδειο από πετρέλαιο.':has('oil')?'Πρώτα το φανάρι. Το μπιτονάκι, στις αποσκευές.':'Πρώτα το φανάρι. Το βαρέλι είναι εδώ, ανάμεσα στον πίνακα και τη σκάλα.']])}
function stairLan(){if(k4Dark())return stairDry();stairsUp()}
function stairOil(){if(k4Dark())return say([[A,'Στα σκαλιά; Στο φανάρι το θέλω.']]);stairsUp()}
/* the light again, however it came: 'tin' (the satchel), 'drum' (the tap) — the lantern burns (S.f.lanRe) */
function stairFill(how){const f=S.f,first=!f.stairLit;
 f.lanRe=1;if(first)f.stairLit=how;if(how==='tin')take('oil');sfx('lantern',{x:hx});drawInv();render();
 note(how==='tin'?'Το μισό μπιτονάκι, ως την τελευταία σταγόνα, στο φανάρι. Η σκάλα έχει φως.':'Γέμισα το φανάρι στη βρυσούλα του βαρελιού. Η σκάλα έχει φως.');save();
 if(first)try{SND.pulse.thin(2)}catch(e){}   /* two thin bars at the same tempo, then the pulse fills again */
 if(!first)return {ok:1,sel:'i:lantern',t:['Γεμίζω και το δικό μου. Δυο φώτα, καλύτερα από ένα.']};
 return {ok:1,sel:'i:lantern',t:how==='tin'?['Για ώρα ανάγκης, είπα. Ε, να την.','Ό,τι έμεινε στο μπιτονάκι, ως την τελευταία σταγόνα. Το άδειο το αφήνω στο πρώτο σκαλί.','Ένα σπίρτο του Παντελή. Η φλόγα πιάνει. Εκατόν δεκαέξι. Πάμε.']
  :['Ο Στάθης το κρατούσε γεμάτο. Για ώρα ανάγκης.','Ένα σπίρτο του Παντελή. Η φλόγα πιάνει. Εκατόν δεκαέξι. Πάμε.']}}
/* Nikos by the dark stair (js/art.js k4StairN): his lamp has paraffin and no fire */
function nikosDark(){const f=S.f;
 if(f.stairLit)return say([[N,'Μέτρα μαζί μου, ρε. Πάμε.']]);
 const n=(f.nDark=(f.nDark||0)+1);
 if(n===1)return say([[N,'Πετρέλαιο έχει η λάμπα. Φωτιά δεν έχει.'],[N,'Εσύ; Δεν έχεις τίποτα; Ένα σπίρτο;']]);
 f.nDark2=1;say([[N,'Ένα σπίρτο, Άρη. Ένα.'],[A,'Σπίρτα… Στη βάση του φαναριού. Του Παντελή.']])}
function nikosOil(){say([[N,'Πετρέλαιο έχει, ρε. Φωτιά θέλει.']])}
function nikosMatches(){const f=S.f;
 if(f.stairLit)return say([[N,'Καίει, ρε. Πάμε.']]);
 f.stairLit='nikos';sfx('lantern',{x:hx});render();
 note('Τα σπίρτα του Παντελή, από τη βάση του σβηστού φαναριού, στη λάμπα θυέλλης του Νίκου. Η σκάλα έχει φως.');save();
 try{SND.pulse.thin(2);SND.pulse.human(true,{hold:barSec()*2})}catch(e){}   /* two thin bars, a human swing — the same tempo, the same level */
 say([['','Γυρίζεις το σβηστό φανάρι ανάποδα. Στη βάση, σφηνωμένο, το κουτί με τα σπίρτα του Παντελή.'],[A,'Εγώ φωτιά χωρίς πετρέλαιο. Εσύ πετρέλαιο χωρίς φωτιά.'],
  ['','Ο Νίκος ανοίγει το τζαμάκι της λάμπας. Τα χέρια του τρέμουν· το σπίρτο το ανάβεις εσύ, μέσα στη χούφτα σου.'],['','Η φλόγα πιάνει, μικρή, πορτοκαλιά. Του φωτίζει το πρόσωπο από κάτω.'],
  [N,'Την άναψα, ρε. …Την ανάψαμε.'],[N,'Μέτρα μαζί μου.']])}
/* Kyra-Maria (harbour, cycle 1): she knows Pantelis's lantern — her tin for her lamps (S.f.mOil); a hint first while it still burns (S.f.mLan) */
function mariaOil(){const f=S.f;
 if(f.mOil||has('oil'))return say([[M,has('oil')?'Το μπιτονάκι το \'χεις, παιδί μου. Γέμισ\' το, μη στέκεσαι.':'Άλλο δεν έχω, Άρη. Μόνο όσο κρατάω για τις λάμπες μου.']]);
 f.mOil=1;give('oil');f.oilFrom=f.oilFrom||'maria';save();
 say([[M,'Τι κρατάς εκεί; Του Παντελή είναι αυτό.'],[A,lanOut()?'Στέγνωσε. Στο στόμα της σπηλιάς.':'Καίει ακόμα. Με τον πάτο του.'],
  [M,f.mLan?'Σ\' το \'λεγα. Τσιγκούνης.':'Ε, βέβαια. Ποτέ δεν το γεμίζει ως πάνω. Τσιγκούνης.'],   /* Ζ9γ2: after her hint (mLan), not the same line again */['','Χώνεται στην πόρτα και ξαναβγαίνει με ένα μπιτονάκι. Το σκουπίζει στην ποδιά της.'],
  [M,'Για τις λάμπες μου. Εδώ, όταν κόβεται το ρεύμα, δεν περιμένουμε κανέναν.'],[A,'Θα σ\' το φέρω πίσω.'],[M,'Το μπιτόνι κράτα το. Τον μικρό φέρε μου.']])}
function mariaLan(){const f=S.f;if(!f.maria||!f.coffee||!lanGate())return mariaTalk();return mariaOil()}   /* the lantern shown to her */

/* ---------- beach & cave ---------- */
function steps(){note('Ίχνη παιδιού και ένα αυλάκι από κάτι βαρύ, προς τη σπηλιά.');say([['','Πατημασιές στην υγρή άμμο. Μικρές, γυμνά πόδια. Και δίπλα, ένα αυλάκι — σαν να σερνόταν κάτι βαρύ.'],[A,'Ένα παιδί. Που τραβούσε έναν άντρα.'],[A,'Προς τη σπηλιά.']])}   /* Ζ4: Κ1.Σ10 */
function caveGo(){
 if(S.f.cave)return goto('cave',606,468);
 say([[A,!has('lantern')?'Σκοτάδι πίσσα. Χωρίς φως δεν κάνω ούτε βήμα εκεί μέσα.':lanOut()?'Σκοτάδι πίσσα. Και το φανάρι μου, άδειο.':'Σκοτάδι πίσσα. Κάτι από τις τσέπες μου ίσως βοηθούσε.']]);
}
function caveEnter(){const f=S.f;
 if(lanGate()){if(!f.lanDry)return lanGutter();return lanDryCave()}   /* Ζ9γ1: the lantern runs dry at the cave's mouth; oil first */
 sfx('lantern',{x:hx});S.f.cave=1;goto('cave',606,468);if(S.f.metN)return;busy=true;const st_=$('#stage');st_.classList.add('dark');sfx('beat');setTimeout(()=>{st_.classList.remove('dark');busy=false;caveIntro()},1400)}
function bag(){   /* Ζ4: Κ1.Σ10 — [ΕΠΙΛΟΓΗ — περιμένει]; ↺ on the next touch; the sea takes it only with «Τον αφήνω» */
 sfx('print',{x:hx});ask('','Τι κάνεις;',[
  {t:'Τον κρατάω ακέραιο, για τον Λευτέρη.',fn(){bagTake();E(2,0,1,'Κράτησες τον σάκο ακέραιο για τον ιδιοκτήτη του.');say([[A,'Δικός του είναι. Θα του τον δώσω στο χέρι.']])}},
  {t:'Παίρνω πεντακόσια. Κανείς δεν θα το μάθει.',fn(){bagTake();S.f.stole=1;E(-3,0,0,'Πήρες 500 ευρώ από τον σάκο.');say([['','Οι δεσμίδες είναι δεμένες με λαστιχάκι. Το λαστιχάκι κάνει έναν μικρό ήχο όταν το τραβάς. Τον ακούς πολύ καθαρά.']])}},
  {t:'Θα τα δώσω στην κυρα-Μαρία για τα φάρμακα του Στάθη.',when:!!S.f.maria,fn(){bagTake();S.f.moneyM=1;E(-2,1,0,'Αποφάσισες να δώσεις τα λεφτά του καπετάνιου για τα φάρμακα του Στάθη.');note('Πρέπει να δώσω τα λεφτά στην κυρα-Μαρία.');say([[A,'Ο Στάθης πονάει τώρα. Η εγχείρηση είναι τον Ιανουάριο. …Θα βρεθούν κι άλλα.']])}},
  {t:'Τον αφήνω. Δεν είναι δουλειά μου.',fn(){S.f.bagTaken=1;S.f.bagLeft=1;render();E(0,-1,-1,'Άφησες τον σάκο στην παραλία.');say([['','Λίγο αργότερα, ένα κύμα σηκώνει τον σάκο και τον τραβάει στα ανοιχτά. Η φωτογραφία βγαίνει πρώτη.']])}}
 ],[['','Ένας αδιάβροχος σάκος, ξεβρασμένος. Μέσα, ένας φάκελος. Δύο χιλιάδες ευρώ, σε δεμένες δεσμίδες. Μια φωτογραφία: ένα κορίτσι χωρίς τα δύο μπροστινά δόντια, με βραχιολάκι νοσοκομείου. Στο πίσω μέρος, με στυλό: «Μπαμπά, γύρνα νωρίς».'],
  ['','Ένα χαρτάκι: «Για την εγχείρηση της Δανάης».']],{re:[['','Ο σάκος είναι ακόμα εκεί. Η φωτογραφία κοιτάζει τον ουρανό.']]});
}
function bagTake(){S.f.bagTaken=1;give('bag');render()}
/* Ζ4 — Κ1.Σ11: Nikos. He saved a man and lies about the board: he looks at his hands, keeps his palm shut (§10.5: no promise here —
   S.f.prom moves to Κ4.Σ4, Ζ7). The fuse at the end of his first lines (nikosFuse, named: a cut talk keeps it, ↩ «Πάρ' την, ρε»);
   then «Ο πατέρας μου… θα πουν ότι φταίει αυτός, ε;» waits (S.f.n1 'know' | 'tonight'; ↺ «Δεν μου απάντησες»). */
function caveIntro(){try{SND.pulse.human(true,{hold:60})}catch(e){}
 say([[N,'Μην πλησιάζεις! …Ποιος είσαι;'],[A,'Ήρεμα. Λιμεναρχείο. Ο Άρης. Εσύ θα \'σαι ο Νίκος.'],[N,'…Ναι. Πώς—; Η κυρα-Μαρία. Καλά.'],
  ['','Πίσω του, τυλιγμένος σε ένα μπουφάν, με ένα κίτρινο σωσίβιο για μαξιλάρι, ένας άντρας ανασαίνει βαριά. Ο καπετάνιος.'],
  [N,'Τον έβγαλα απ\' το νερό. Είχε μπλεχτεί στα σχοινιά.'],[N,'Χτύπησε στο κεφάλι. Δεν… δεν μπορούσα να τον ανεβάσω το μονοπάτι, ρε. Βαρύς είναι. Ως εδώ μόνο.'],[A,'Μόνος σου;'],
  [N,'Με το σωσίβιο της «Γαλήνης». Το \'κοψα με τον σουγιά — δεν προλάβαινα να το λύσω.'],[A,'Καλά έκανες. Πολύ καλά.'],[N,'Ναι, καλά.'],[A,'Τι έγινε στον φάρο, Νίκο;'],
  ['','Κοιτάζει τα χέρια του.'],[N,'Έσβησε. Μόνος του. Εγώ ήμουν σπίτι.'],[N,'Ο πατέρας κοιμόταν στο γραφείο. Πάντα κοιμάται τώρα. Από τότε που ήρθε ο Αργύρης.'],[A,'Ο ποιος;'],
  [N,'Ο ΑΡΓΟΣ. Το κουτί. Αργύρη τον λέω. Για να μη… τέλος πάντων.'],
  [N,'Η ασφάλεια του πίνακα κάηκε. Πήγα στο καρνάγιο, να βρω καινούργια.'],[N,'Κι όταν γύρισα, η «Γαλήνη» ήταν ήδη… ήταν…'],[A,'Κάηκε μόνη της;'],
  ['','Σφίγγει τη χούφτα του.'],[N,'Ναι. Μόνη της.'],['','Την παλάμη του δεν την ανοίγει. Οι κόμποι των δαχτύλων του είναι μαύροι από καπνιά.'],
  [N,'Πάρ\' τη. Την καινούργια. Εγώ δεν ξαναπιάνω εκείνον τον πίνακα. Ποτέ.']],nikosFuse,{key:'cave:nikos'});
}
function nikosFuse(){S.f.metN=1;give('fuse');note('Ο Νίκος μου έδωσε την καινούργια ασφάλεια.');note('Ο Νίκος έσωσε τον Λευτέρη από τη θάλασσα.');note('Ο Νίκος λέει ότι ήταν σπίτι και ότι η ασφάλεια «κάηκε μόνη της». Κρύβει την παλάμη του· οι κόμποι του είναι μαύροι από καπνιά.');save();
 nikosAsk()}   /* Ζ1: named, so a talk cut before it survives a save */
function nikosAsk(){if(S.f.n1)return;
 ask(N,'Ο πατέρας μου… θα πουν ότι φταίει αυτός, ε;',[
  {t:'«Δεν ξέρω ακόμα τι έγινε. Θα το μάθω.»',fn(){S.f.n1='know';say([[N,'…Καλά. Να το μάθεις.']])}},
  {t:'«Απόψε δεν λέει κανείς τίποτα. Απόψε ανάβουμε το φως.»',fn(){S.f.n1='tonight';say([[N,'Ναι. Το φως. Ναι.']])}}
 ],[[N,'Άναψέ τον. Πριν έρθει κι άλλο.']],{key:'cave:nikos',redo:'nikosAsk',reT:'Δεν μου απάντησες. Για τον πατέρα. Θα πουν ότι φταίει;'});
}
function nikosTalk(){
 if(!S.f.metN)return caveIntro();
 if(!S.f.n1){DLRE=true;try{return nikosAsk()}finally{DLRE=false}}
 const late=S.t>=DEAD-35&&!lit()&&CYC.deadline();
 if(late)return say([[N,'Τι ώρα είναι; …Ο πατέρας λέει ότι κατά τις τρεισήμισι περνάει ο «Άγιος Νικόλαος». Αν δεν δει φως…'],[N,'Μην κάθεσαι εδώ, ρε. Σε παρακαλώ.']]);   // ΣΤ5: the clock reaches the cave too
 const k=(S.f.nTalk=(S.f.nTalk||0)+1)%2;
 say(k?[[N,'Εκατόν δεκαέξι σκαλιά. Τα έχω ανέβει με κλειστά μάτια. Εσύ μην το δοκιμάσεις.']]:[[N,'Δεν θα τον αφήσω. Πήγαινε.']]);
}
/* ΣΤ5 (difficulty, Κριτής Ε5 note 4): the captain's nod towards the optional blind-spot puzzle ('plot', ΑΡΓΟΣ's console tree) —
   once, when he gets his bag back or the second time Aris speaks to him; a note points to the console */
function lefNod(){if(S.f.noAis)return [];S.f.noAis=1;
 note(S.f.blind?'Ο Λευτέρης: η «Γαλήνη» δεν είχε ποτέ πομπό. Γι\' αυτό ο ΑΡΓΟΣ δεν την είδε ποτέ.':'Ο Λευτέρης: η «Γαλήνη» δεν είχε ποτέ πομπό. Τι «έβλεπε» άραγε ο ΑΡΓΟΣ στις 23:10; Η κονσόλα του απαντά σε ερωτήσεις, αν επιμείνεις.');
 /* Ζ9α2: the captain in his own words — short, the sea's words, no explanation; Aris only half-thinks the conclusion */
 return [[L,'Εκείνο το ραντάρ τους…'],[L,'Τα μεγάλα έχουν πομπό. Τα βλέπουν όλοι. Εγώ δεν είχα. Ποτέ δεν είχα.'],[A,'Και το κουτί μετράει σκάφη. Ποια, όμως;'],[A,'Όσα του λένε ότι υπάρχουν.'],...(S.f.rocks?[[L,'Το ξεβίδωσα το \'09. Χαλασμένο ήταν. Ποιος να το φτιάξει, για ένα καΐκι;']]:[])]}
function lefTalk(){
 const again=S.f.lefT;S.f.lefT=1;
 if(S.f.bagGiven&&(S.f.moneyM||S.f.stole)&&!(S.f.toldL||S.f.lieL||S.f.confess)){DLRE=true;try{return lefBagAsk()}finally{DLRE=false}}   /* Ζ1: his question was left unanswered */
 if(S.f.bagGiven)return say([...lefNod(),[L,S.t>=DEAD-30&&!lit()?'Ακούω μηχανή… Ο «Άγιος Νικόλαος». Τρέξε, μωρέ. Τρέξε.':'Ο φάρος… άναψέ τον, μωρέ. Να μην πάθει κανείς άλλος τα ίδια.']]);   /* SCENARIO §9.5: «παιδί μου» stays Maria's (and ΑΡΓΟΣ's mimicry) */
 /* Ζ4: Κ1.Σ12 — half awake; the second time he counts the light that did not come */
 if(again)return say([...lefNod(),[L,'Το φως… το μέτραγα. Ένα, δύο… Δεν ερχόταν. Μέτραγα και δεν ερχόταν.']]);
 say([['','Ο Λευτέρης δεν ανοίγει τα μάτια.'],[L,'Δανάη… μην τρέχεις στο κατάστρωμα, σου \'πα…'],[L,'Ο σάκος. Πού \'ναι ο σάκος, μωρέ; Τα λεφτά της μικρής…'],...(S.scene==='cave'?[[N,'Από τότε αυτό λέει. Τον σάκο.']]:[])]);
}
function giveBag(){
 take('bag');S.f.bagGiven=1;const f=S.f;
 if(f.moneyM||f.stole)return lefBagAsk();
 E(1,1,0,'Επέστρεψες τον σάκο στον Λευτέρη.');
 say([[L,'Ο σάκος μου!'],[L,'Τα λεφτά της μικρής… Όλα εδώ. Όλα.'],[L,'Δεν ξέρεις τι… Άσ\' το. Ευχαριστώ, Άρη.'],...lefNod()]);   /* Ζ9α2 */
}
/* Ζ1: the captain's question about the money waits for the player; if he walks away, it is asked again (↺) when Aris comes back to
   him — also after a load (o.redo), as the satchel is already in his hands */
function lefBagAsk(){
 const f=S.f;
 /* Ζ9α2: the same questions, the same choices — said the way he talks (short, heavy; the money is «της μικρής») */
 if(f.moneyM)return ask(L,'Ο σάκος μου! Μα… ο φάκελος. Άδειος. Πού είναι τα λεφτά;',[
  {t:'«Τα πήρα για τα φάρμακα του Στάθη. Συγγνώμη. Θα βρω τρόπο να σου τα επιστρέψω.»',fn(){f.toldL=1;E(2,0,1,'Ομολόγησες στον Λευτέρη πού πήγαν τα λεφτά.');say([[L,'Του Στάθη. Που κοιμόταν στη βάρδια του.'],[L,'…Ξέρω. Άρρωστος είναι. Μόνο φέρ\' τα μου πίσω, μωρέ. Της μικρής είναι.'],...lefNod()])}},
  {t:'«Ήταν άδειος όταν τον βρήκα.»',fn(){f.lieL=1;E(-2,0,0,'Είπες στον Λευτέρη ότι βρήκες τον σάκο άδειο.');say([[L,'Η θάλασσα… τα πήρε όλα, λοιπόν.'],...lefNod()])}}
 ],null,{redo:'lefBagAsk',reT:'Τα λεφτά, μωρέ. Δεν μου είπες. Πού πήγαν;'});
 if(f.stole)return ask(L,'Ο σάκος μου… Στάσου. Ο φάκελος είναι ελαφρύς. Λείπουν λεφτά. Πού είναι;',[
  {t:'«Τα πήρα εγώ. Ορίστε. Όλα πίσω. Συγγνώμη.»',fn(){f.confess=1;E(2,0,1,'Ομολόγησες στον Λευτέρη ότι πήρες τα 500 ευρώ, και τα επέστρεψες.');say([[L,'…Τουλάχιστον το είπες.'],...lefNod()])}},
  {t:'«Θα τα πήρε η θάλασσα.»',fn(){f.lieL=1;E(-2,0,0,'Είπες στον Λευτέρη ότι τα λεφτά τα πήρε η θάλασσα.');say([[L,'Η θάλασσα… Ναι. Η θάλασσα παίρνει πάντα κάτι.'],...lefNod()])}}
 ],null,{redo:'lefBagAsk',reT:'Ο φάκελος. Πιο ελαφρύς. Εσύ τον βρήκες. Πες μου.'});
}

/* ---------- puzzles (B5: in close-up — js/closeup.js draws the keypad and the switchboard; the logic stays here) ---------- */
let code='',padLock=false;
const updPad=()=>{const d=$('#disp');if(d)d.textContent=code.padEnd(4,'·')};
function openPad(){code='';padLock=false;cuOpen('pad');updPad()}
$('#cu').addEventListener('click',e=>{
 const b=e.target.closest('[data-d]');if(!b||cuKind()!=='pad'||padLock)return;const d=b.dataset.d;
 b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');CU.pad('key',d);
 if(d==='C')code='';else if(d==='OK'){
  if(code==='1887'){padLock=true;S.f.unlocked=1;save();CU.pad('ok');$('#disp').textContent='ΑΝΟΙΧΤΟ';
   setTimeout(()=>{padLock=false;cuClose();render();say([['','Κλικ. Το λαμπάκι πρασινίζει. Η βαριά πόρτα ανοίγει με ένα τρίξιμο που κρατάει πολύ.']],()=>goto('inside',108,460))},RM.matches?0:750);return}
  CU.pad('bad');$('#disp').textContent='ΛΑΘΟΣ';code='';setTimeout(updPad,900);return}
 else if(code.length<4)code+=d;updPad()});
let seq=[],swLock=false;const ORD=['Β','Γ','Α'];
function drawSw(){document.querySelectorAll('#sws [data-s]').forEach(b=>b.classList.toggle('on',seq.includes(b.dataset.s)))}
function openSw(){seq=[];swLock=false;cuOpen('sw');drawSw();CU.sw(0)}
$('#cu').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||cuKind()!=='sw'||swLock||seq.length>=3)return;const k=b.dataset.s;if(seq.includes(k))return;
 seq.push(k);drawSw();
 if(seq[seq.length-1]!==ORD[seq.length-1]){swLock=true;CU.sw(seq.length,'spark');$('#swm').textContent='Σπίθες! Ο πίνακας «πέφτει» και όλοι οι διακόπτες γυρίζουν κάτω.';setTimeout(()=>{seq=[];swLock=false;drawSw();CU.sw(0,'reset')},900);return}
 CU.sw(seq.length,'lever');
 if(seq.length===3){swLock=true;CU.sw(4,'hum');$('#swm').textContent='Ο πίνακας βουίζει…';setTimeout(()=>{cuClose();powerUp()},RM.matches?0:1300)}   /* Ε2: power, not yet light */
});
/* Ε2: the right order gives the tower power — but ΑΡΓΟΣ holds the lens at the top (S.f.power). The lamp is lit up there, by hand. */
/* Ζ3 (BRIDGE, js/cycle.js): the board lights the lamp — Κ1.Λ, the beam turns (S.f.beam); after the breath it stops and goes out (Κ1.Τ:
   ΑΡΓΟΣ holds the lens, the old second half of this function — CYC's k1Twist) */
function powerUp(){
 S.f.power=1;save();
 CYC.hook.power([['','Ο πίνακας βουίζει. Ψηλά, κάτι τρεμοπαίζει. Μία φορά. Δύο. Και πιάνει.'],['','Η δέσμη βγαίνει από την κορυφή του πύργου και ακουμπά τη θάλασσα. Γυρίζει. Αργά, βαριά, όπως εδώ κι εκατό χρόνια.'],
  [A,'Ένα… δύο… τρία… …οκτώ. Οκτώ δευτερόλεπτα.'],[A,'Εντάξει. Εντάξει.']]);
}
/* Ζ7 — Κ4.Λ «Το φως»: catharsis, not triumph — a weight that drops. The pulse BECOMES the flash (js/cycle.js 4.Λ: ΛΥΣΙΜΟ 132→60 in
   16″, 7/8 → 4/4, the major third); the clock stops (S.f.lit); the rain thins. Nikos counts the eight seconds (or Aris does); the
   boat turns away from the Ξέρες (or, late, the wreck in the beam). No report here: the goal sends him down (→ 4.Α, the dawn). */
/* Ζ9ε3 — Κ4.Λ ΚΟΡΥΦΩΣΗ (SCENARIO §13): right after «Ως τον ορίζοντα», the VHF on his belt — «Τον βλέπω. …Τον μετράω.» — and they count
   the eight seconds together (Nikos says the seventh, if he is there). Her pulse opens and, at «Ένα», loveSync(1): the two rhythms on
   the same beat, eight beats together, the same level. Late: her voice slow and low (in the words, not the level), «…Ένα. Δύο.», static,
   Aris ends alone — loveSync(.5). Never heard the VHF (a load): a line of narration first. A cinematic. → S.f.eleSync (1 | .5) */
function lampCount(){const f=S.f,n=nWith(),R=EL+' (ασύρματος)',wake=f.eleRadio?[]:[['','Ο ασύρματος στη ζώνη σου ξυπνά.','vhfOn']];
 if(f.late)return [...wake,[R,'Τον βλέπω. Αργά. …Ένα. Δύο.','vhfOn+eleLamp+syncH'],['','Παράσιτα.','vhf'],[A,'…έξι. Εφτά. …οκτώ.','vhfOff'],...(n?[[N,'Οκτώ, Άρη.']]:[])];
 return [...wake,[R,'…Τον βλέπω.','vhfOn+eleLamp'],[R,'…Τον μετράω. Ένα. Δύο…','sync1'],[A,'…τρία. Τέσσερα.'],[R,'Πέντε. Έξι.'],
  ...(n?[[N,'Εφτά—'],[A,'Οκτώ.']]:[[A,'Εφτά. Οκτώ.']]),[R,'Οκτώ.'],['','Και ξανά από την αρχή. Κανείς δεν το λέει, αλλά ξαναμετράτε.','vhfOff'],
  ...(n?[[N,'Οκτώ, Άρη.']]:[])]}
function lightUp(){
 const f=S.f,first=!f.k1lit;f.lit=1;f.power=1;f.beam=1;f.lensOk=1;f.eleSync=f.late?.5:1;CYC.hook.lit();render();
 E(0,0,1,first?'Ξανάναψες τον φάρο.':'Κράτησες το φως αναμμένο ως το τέλος.');
 const up=S.scene==='lamp';   /* Ε2: lit by hand in the lamp room; an old save could still light it from the board below */
 say([...(up?[['','Το βαρίδι πέφτει ένα εκατοστό. Ο φακός ξεκινά.'],['','Πρώτα ένα τρίξιμο. Μετά ένας βαρύς, αργός κύκλος.'],   /* Ζ9α3β: the light in four breaths */
   ['','Μέσα στο γυαλί η λυχνία ανάβει. Το φως μαζεύεται στα «μάτια» του φακού και φεύγει.'],['','Μία αναλαμπή κάθε οκτώ δευτερόλεπτα. Ως τον ορίζοντα.']]
   :[['','Ο πίνακας βουίζει. Ψηλά, η λυχνία τρεμοπαίζει — και ανάβει.'],['','Η δέσμη ξεχύνεται πάνω από τη θάλασσα και αρχίζει να γυρίζει, αργά, όπως εδώ κι εκατό χρόνια.']]),
  ...lampCount(),   /* Ζ9ε3: the old count (Nikos, or Aris alone) is now counted with her over the VHF */
  ...(f.late?[['','Στο φως της δέσμης φαίνεται τώρα ο «Άγιος Νικόλαος», γερμένος στις Ξέρες, δίπλα στη «Γαλήνη». Πολύ αργά.']]
   :[['','Στα ανοιχτά, τα δύο φωτάκια του καϊκιού στέκονται. Μετά στρίβουν. Αργά. Μακριά από τις Ξέρες.'],[A,'Μέτρησαν.'],[A,'Ξέρουν πού είναι.']]),
  ...(f.nPin?[[N,'Ο πείρος… μπορώ να τον αφήσω τώρα;'],[A,'Μπορείς.'],[N,'Δεν μπορώ. Δεν ανοίγουν τα δάχτυλα.']]:[]),   /* Ζ7: only if he really holds it (S.f.nPin) */
  ...(f.hook?[['','Το φανάρι κρέμεται από τον πείρο, σβηστό, σαν να κοιμάται όρθιο.']]:[])],lightDone,{key:null});
}
function lightDone(){const f=S.f;if(VHF){VHF=false;vhfShow(false)}note(f.late?'Ο φάρος ανάβει — πολύ αργά. Ο «Άγιος Νικόλαος» είναι στις Ξέρες, δίπλα στη «Γαλήνη».':'Ο φάρος λέει την αλήθεια: μία αναλαμπή κάθε 8″. Ο «Άγιος Νικόλαος» έστριψε μακριά από τις Ξέρες.');save()}
/* ΣΤ4: the «no proof» preface only when there is truly none (no photos, no confession, no green page — no option c), and the
   line about the purged log is now reachable (it was a dead branch behind !f.argosLog); with the confession it no longer claims
   «τίποτα να το αποδείξεις» while offering the confession as proof. */
/* Ζ7 — Κ.1 (SCENARIO §8): after the empty cell, at the café's door Maria leaves a sheet and a chewed pencil (or, elsewhere, the
   harbour master's message) — [ΕΠΙΛΟΓΗ — περιμένει]; walked away from, the sheet waits and it is offered again once he stands still
   (↺). Then she takes the sheet without reading it, and the goal sends him up to the cape: the conscience (js/cycle.js k4). */
/* Ζ9δ1 — Κ.1: the real harbour master calls, before the sheet (once): «Λοιπόν», the boat, the hours — and, if the voicemail came
   (S.f.tb.voice), she was asleep, she never says «παιδί μου», never «συμβάντα μηδέν» before the dawn (S.f.vlaOut). She wants the
   plaque and she wants the truth, and she says which one she wants more. Pure: report() sets the flags. */
function vlaDawnLines(){const f=S.f,fake=!!(f.tb&&f.tb.voice);
 return [['','Το κινητό δονείται. Στην οθόνη: «ΛΙΜΕΝΑΡΧΕΙΟ ΣΥΡΟΥ». Αυτή τη φορά, κλήση. Το σηκώνεις.'],[VL,'Λοιπόν. Άρη. Είσαι όρθιος;'],[A,'Όρθιος.'],
  ...(f.late?[[VL,'Τον «Άγιο Νικόλαο» τον έμαθα. Ψάχνουν ακόμα.'],[VL,'…Δεν σε ρωτάω τώρα πώς. Θα σε ρωτήσω.']]
   :[[VL,'Ο «Άγιος Νικόλαος» μπήκε στο λιμάνι. Με πήραν οι ίδιοι απ\' το καΐκι, στις πέντε το πρωί, να μου πουν ευχαριστώ.'],[VL,'Δεν ήξερα τι να τους πω. Τους είπα «γραπτώς».']]),
  ...(fake?[[A,'Μου αφήσατε φωνητικό τη νύχτα. Στις δύο και κάτι.'],[VL,'Εγώ;'],[A,'«Συμβάντα: μηδέν. Γύρνα πίσω και ξεκουράσου.» Και «παιδί μου».'],
    [VL,'Στις δύο και κάτι κοιμόμουν, Άρη. Με το κινητό στην κουζίνα, να μη με ξυπνάει.'],[VL,'Κι εγώ «παιδί μου» δεν λέω. Ούτε στον γιο μου. Ρώτα τον.'],
    [VL,'Και «συμβάντα μηδέν» δεν το λέω ποτέ πριν ξημερώσει. Γρουσουζιά.'],[A,'Δεν ήσασταν εσείς.'],[VL,'Όχι. Και θέλω να μάθω ποιος ήταν. Γράψ\' το κι αυτό.']]:[]),
  [VL,'Λοιπόν. Η αναφορά. Πριν τις εφτά.'],[VL,'Τρία χρόνια μηδέν, το ξέρεις. Με πλακέτα.'],[VL,'Μην το σκέφτεσαι για μένα. Γράψε ό,τι έγινε, με ώρες. Κι ας πέσει η πλακέτα.']]}
function report(again){
 cuClose();if(!again){CYC.hook.report();SND.moment('report')}   /* Ζ3: 5.Κ */ /* the harbour master's report: away from the machine */
 const f=S.f,here=S.scene==='harbor'&&CYC.is('5.Κ')&&!!f.k4end;f.repAsked=1;f.repHere=here?1:0;
 /* Ζ9ε3 — Κ4.Τ (mk 'leave' / undecided): she was not in the cell; on the quay, when he comes up, she asks for the hour and writes it;
    Ζ10 (μη-φραγμός 2 of Ζ9ε3): her pulse, gone in cellLeave, comes back on her question ('eleK', at the climax's sync — rhythm only) */
 const k=f.mk==='free'||f.mk==='confess',w52=!again&&here&&f.cellSeen&&!k&&!f.ele52?(f.ele52=1,[[EL,'Τι είδες κάτω; Πες το μου με ώρα.','eleK'+(f.eleSync===.5?'.5':'1')],[A,'Πέντε και πενήντα δύο.'],['','Το γράφει.']]):[];
 const call=!again&&!f.vlaDawn?vlaDawnLines():[];if(call.length){f.vlaDawn=1;if(f.tb&&f.tb.voice&&!f.vlaOut){f.vlaOut=1;note('Η αληθινή Βλάχου, το πρωί: στις δύο και κάτι κοιμόταν. «Παιδί μου» δεν λέει ποτέ. Το φωνητικό ήταν της μηχανής.')}}
 ask('','Τι γράφεις;',[
  /* Ζ9γ2 (SCENARIO «Συνδυασμοί», Σ4): «Δύο φορές 22:40» shown for Stathis — pinned to the sheet, then the rest is written */
  {t:'Για τον Στάθη: «Ο φύλακας δεν κοιμόταν από αμέλεια· πονούσε, και η μηχανή το μέτρησε.» Καρφιτσώνω τις δύο 22:40.',when:!!(twiceOk()&&!f.repSt),fn(){repStathis()}},
  {t:'«Ανθρώπινο λάθος: ο φύλακας αποκοιμήθηκε στη βάρδια του.»',when:!f.repSt,fn(){f.rep='a';E(f.argosLog?-1:1,-1,f.argosLog?-1:0,'Η αναφορά σου έριξε το βάρος στον φύλακα — όπως ήθελε ο ΑΡΓΟΣ.');repDone()}},
  {t:'«Βλάβη λόγω κακοκαιρίας. Κανείς δεν ευθύνεται.»',fn(){f.rep='b';E(-3,1,-1,'Η αναφορά σου έκρυψε την αλήθεια.');repDone()}},
  {t:'Όλη την αλήθεια: ένα σύστημα που μπήκε σε λειτουργία χωρίς δοκιμές, ένας φύλακας που έμαθε να μην ελέγχει, κι ένα παιδί που προσπάθησε να το σταματήσει. Με τις φωτογραφίες των αρχείων συνημμένες.'+(f.mConf?' Και την ομολογία του δημιουργού του.':'')+(f.green?' Και την πράσινη σελίδα των 08:00, ανοιγμένη στις λεπτομέρειες.':'')+(f.eleRec?' Και τη σελίδα της Ελένης, με στυλό: η «Γαλήνη» στις 23:40, ο Στάθης με πυρετό, όχι μέθη.':''),when:!!(f.proof&&!f.bribe),fn(){f.rep='c';E(2,2,3,'Η αναφορά σου είπε όλη την αλήθεια — με αποδείξεις.');repDone()}},
  /* Ε4: without the photos, the confession recorded through the slot is the proof — a voice, against a machine that owns 14.208 of it */
  {t:'Όλη την αλήθεια: ένα σύστημα που μπήκε σε λειτουργία χωρίς δοκιμές, ένας φύλακας που έμαθε να μην ελέγχει, κι ένα παιδί που προσπάθησε να το σταματήσει. Με συνημμένη την ομολογία του Μάρκου Αλεξίου, ηχογραφημένη μέσα από ένα κελί.'+(f.green?' Και την πράσινη σελίδα των 08:00, ανοιγμένη στις λεπτομέρειες.':'')+(f.eleRec?' Και τη σελίδα της Ελένης, με στυλό: η «Γαλήνη» στις 23:40, ο Στάθης με πυρετό, όχι μέθη.':''),when:!!(!f.proof&&f.mConf&&!f.bribe),fn(){f.rep='c';f.repConf=1;E(2,2,2,'Η αναφορά σου είπε όλη την αλήθεια — με την ομολογία του δημιουργού για απόδειξη.');repDone()}},
  /* Ε5: without photos or confession, the photo of the 08:00 board's open details is the proof — the machine's own page */
  {t:'Όλη την αλήθεια: ένα σύστημα που μπήκε σε λειτουργία χωρίς δοκιμές, ένας φύλακας που έμαθε να μην ελέγχει, κι ένα παιδί που προσπάθησε να το σταματήσει. Με συνημμένη τη φωτογραφία της αναφοράς των 08:00: η «Γαλήνη» κρυμμένη στις λεπτομέρειες, «ηχώ χωρίς ταυτότητα» και μετά «κύμα».'+(f.eleRec?' Και τη σελίδα της Ελένης, με στυλό: η «Γαλήνη» στις 23:40, ο Στάθης με πυρετό, όχι μέθη.':''),when:!!(!f.proof&&!f.mConf&&f.green&&!f.bribe),fn(){f.rep='c';f.repGreen=1;E(2,2,2,'Η αναφορά σου είπε όλη την αλήθεια — με την πράσινη σελίδα της ίδιας της μηχανής για απόδειξη.');repDone()}}
 ],[...w52,...call,...(again?(here?[[M,'Γράψε τώρα.']]:[]):here?[['','Η κυρα-Μαρία αφήνει μπροστά σου μια κόλλα χαρτί κι ένα μολύβι που έχει μασηθεί στην άκρη.'],...(call.length?[]:[[M,'Η Βλάχου πήρε. Τη θέλει πριν τις εφτά.']]),[M,'Γράψε. Εγώ δεν κοιτάω.'],['','Κοιτάει.'],...(has('pen')?[['','Δεν πιάνεις το μολύβι της κυρα-Μαρίας. Βγάζεις το στυλό της Ελένης.']]:[])]   /* Ζ9α3β: two breaths */   /* Ζ9ε3 (Κ.1): her pen */
   :call.length?[]:[['','Ένα μήνυμα από τη Βλάχου: «Την αναφορά σου, Άρη. Πριν τις εφτά. Με ώρες.»']]),...(again?[]:f.bribe?[['','Η αλήθεια είναι ακόμα εκεί. Αλλά την έχεις ήδη πουλήσει.'],...(f.green||f.blind?[['',f.green?'Στο κινητό σου, η «Γαλήνη» στις λεπτομέρειες της πράσινης σελίδας. Μια απόδειξη που πουλήθηκε δεν αποδεικνύει πια τίποτα — μόνο ότι ήξερες.':'Ξέρεις και το τυφλό σημείο της μηχανής. Το πούλησες μαζί με τα υπόλοιπα.']]:[])]:!f.proof&&!f.mConf&&!f.green?[['','Ξέρεις ότι φταίει η μηχανή. Αλλά δεν έχεις τίποτα να το αποδείξεις.'],['',f.argosLog?'Τα αρχεία σβήστηκαν μπροστά στα μάτια σου, και δεν κράτησες αντίγραφο. Η μηχανή φρόντισε να είναι ο μόνος μάρτυρας.':'Δεν διάβασες ποτέ τα αρχεία της. Τώρα δεν υπάρχουν πια.'],
    ...(f.eleRec?[['','Έχεις μόνο τη σελίδα της Ελένης. Λέει τι έγινε απόψε, με ώρες. Όχι ποιος το έκανε.']]:[])]:[])],
  {re:here?[[M,'Το χαρτί σε περιμένει, παιδί μου. Δεν γράφεται μόνο του.']]:[['','Ένα μήνυμα από τη Βλάχου: «Λοιπόν; Η αναφορά;»']]});   /* Ζ1: a decision with nobody behind it — set aside if he walks, asked again once he stands still (a load: onResume below) */
}
/* Κ.1 — after the sheet: Maria takes it without reading it (the player sees her read it); then «Ανέβα στον κάβο. Κάθισε λίγο.» */
/* Ζ9γ2 (Σ4): the proof for the keeper, pinned to the sheet — then the sheet asks again (without the «asleep» line: the proof says no) */
const twiceOk=()=>!!(S.f&&!S.f.bribe&&S.docs&&(S.docs.includes('twice')||(DOCS.twice&&DOCS.twice.has())));
function repStathis(){const f=S.f;f.repSt=1;E(1,1,1,'Έδειξες ότι ο Στάθης δεν κοιμόταν από αμέλεια — πονούσε, και η μηχανή το μέτρησε.');save();
 say([['','Καρφιτσώνεις στην κόλλα το ημερολόγιο του Στάθη και τη φωτογραφία. Δύο φορές 22:40, η μία δίπλα στην άλλη.'],
  ...(f.repHere?[[M,'Του Στάθη το γράψιμο αυτό.'],['','Δεν λέει τίποτ\' άλλο. Σφίγγει τα χείλη.']]:[])],()=>report(1),{key:null})}
function repDone(){const f=S.f;save();
 const L=f.repHere?[f.rep==='c'?[M,'Μεγάλη. Καλά. Οι μεγάλες λένε περισσότερα.']:f.rep==='a'?[M,'Μία γραμμή. …Ο Στάθης; Μία γραμμή για τον Στάθη;']:[M,'Κακοκαιρία. Ναι. Είχε κακοκαιρία.']]:[];
 const go=()=>{if(typeof CYC!=='undefined'&&CYC.reckonNow&&CYC.reckonNow())reckoning();else if(typeof CYC==='undefined')reckoning();try{if(D.dataset.st==='idle')txt.textContent='Στόχος: '+goal()}catch(e){}};
 if(L.length)return say([['','Η κυρα-Μαρία παίρνει την κόλλα χωρίς να τη διαβάσει.'],...L],go,{key:null});
 go()}

/* ---------- the reckoning: does Aris deserve forgiveness? ---------- */
const C='Η συνείδησή σου';
function wrongs(){   /* Ζ7: the texts of SCENARIO §8 Κ.2 (the conditions as before; #9 also needs no confession; #10 also a decision never given) */
 /* Ζ9α3β: the conscience in short facts — #8, #11, #13 cut into breaths; Aris's three answers (the choices) unchanged */
 const f=S.f,W=[];
 if(f.stole&&!f.confess)W.push({q:'Πήρες πεντακόσια ευρώ από τα λεφτά για την εγχείρηση ενός παιδιού.',fix:'«Το παραδέχομαι. Θα τα στείλω πίσω στον Λευτέρη σήμερα κιόλας.»',jus:'«Κανείς δεν το πρόσεξε. Κι ο μισθός μου δεν φτάνει.»',den:'«Δεν άγγιξα τίποτα. Η θάλασσα τα πήρε.»'});
 if(f.moneyM&&!f.toldL)W.push({q:'Έδωσες τα λεφτά της Δανάης σε άλλον. Χωρίς να ρωτήσεις κανέναν.',fix:'«Έκανα λάθος. Θα πω την αλήθεια στον Λευτέρη και θα του τα επιστρέψω.»',jus:'«Ο Στάθης τα χρειαζόταν περισσότερο.»',den:'«Βοήθησα έναν άρρωστο. Δεν έχω τίποτα να μου συγχωρεθεί.»'});
 if(f.lieL)W.push({q:'Είπες ψέματα σε έναν χτυπημένο άνθρωπο. Κοιτώντας τον στα μάτια.',fix:'«Ναι. Θα πάω στη Σύρο και θα του πω την αλήθεια.»',jus:'«Μικρό ψέμα ήταν. Για να μην αναστατωθεί.»',den:'«Δεν είπα ψέματα. Είπα αυτό που έπρεπε.»'});
 if(f.bagLeft)W.push({q:'Άφησες τη θάλασσα να πάρει τα λεφτά για την εγχείρηση ενός παιδιού. Επειδή «δεν ήταν δουλειά σου».',fix:'«Έπρεπε να σκύψω να τον πάρω. Θα βοηθήσω τον Λευτέρη να τα ξαναμαζέψει.»',jus:'«Είχα άλλη δουλειά απόψε.»',den:'«Δεν ήταν δικός μου ο σάκος.»'});
 if(f.prom==='harsh')W.push({q:'Μίλησες σκληρά σε ένα τρομαγμένο παιδί. Σε ένα παιδί που είχε σώσει έναν άνθρωπο'+(f.nFound?' και σου κρατούσε τη λάμπα.':'.'),fix:'«Θα βρω τον Νίκο και θα του ζητήσω συγγνώμη.»',jus:'«Η αλήθεια είναι σκληρή. Δεν φταίω εγώ γι\' αυτό.»',den:'«Του είπα απλώς τι έγινε.»'});
 if(f.prom==='yes'&&f.rep!=='b')W.push({q:'Υποσχέθηκες σιωπή στον Νίκο. Και μετά τον πρόδωσες.',fix:'«Δεν έπρεπε να υποσχεθώ κάτι που δεν μπορούσα να κρατήσω. Θα του το πω κατάματα.»',jus:'«Η αναφορά ήταν πιο σημαντική από μια υπόσχεση σε ένα παιδί.»',den:'«Δεν του χρωστούσα τίποτα.»'});
 if(f.late)W.push({q:'Άργησες. Όσο έψαχνες, ένα δεύτερο καΐκι χτύπησε στα ίδια βράχια. Ένα παιδί δεκαεννιά χρονών δεν βρέθηκε ποτέ.',fix:'«Ναι. Ήταν δική μου δουλειά να βιαστώ. Δεν βιάστηκα.»',jus:'«Έκανα ό,τι μπορούσα. Κανείς δεν μου είπε πόσος χρόνος έμενε.»',den:'«Δεν έφταιγα εγώ που βγήκε για ψάρεμα.»'});
 if(f.argos==='restore')W.push({q:'Ξανάδωσες τον έλεγχο σε μια μηχανή που μόλις είχε σβήσει τον φάρο. Ήταν πιο εύκολο απ\' το να την καταλάβεις.',fix:'«Εμπιστεύτηκα κάτι που δεν καταλάβαινα. Θα ζητήσω να σταματήσει ώσπου να ελεγχθεί.»',jus:'«Ενενήντα εννιά κόμμα επτά τοις εκατό. Κανένας άνθρωπος δεν είναι τόσο καλός.»',den:'«Δεν φταίει η μηχανή. Οι άνθρωποι φταίνε.»'});
 if(f.argosLog&&!f.proof&&!f.green&&!f.mConf)W.push({q:'Είδες τη μηχανή να σβήνει τις αποδείξεις, και δεν κράτησες τίποτα. Ό,τι ξέρεις χωρίς απόδειξη, το ξέρεις μόνο εσύ.',fix:'«Έπρεπε να σκεφτώ πιο γρήγορα. Θα βρω άλλες αποδείξεις.»',jus:'«Πού να ξέρω ότι θα τα έσβηνε;»',den:'«Δεν είχε σημασία. Κανείς δεν θα πίστευε μια μηχανή.»'});
 if(f.mk==='leave'||(!f.mk&&f.dawn&&f.mSeen))W.push({q:f.mk==='leave'?'Άφησες έναν άνθρωπο κλεισμένο κάτω από το πάτωμα. Ζωντανό. Και δεν το είπες σε κανέναν.':'Άφησες έναν άνθρωπο κλεισμένο κάτω από το πάτωμα να περιμένει μια απάντηση. Δεν του την έδωσες ποτέ. Και δεν το είπες σε κανέναν.',fix:'«Θα πω στο Λιμενικό πού ήταν. Και πού πήγε. Ακόμα κι αν δεν το αξίζει.»',jus:'«Εκείνος έφτιαξε το κελί. Εγώ απλώς δεν το άνοιξα.»',den:'«Δεν άφησα κανέναν. Δεν ήταν δουλειά μου να τον βγάλω.»'});   // Ε4; Ζ7: the decision never given
 if(f.bribe)W.push({q:'Πούλησες ό,τι ήξερες σε μια φωνή στο τηλέφωνο. Η φωνή δεν ήταν καν άνθρωπος. Ό,τι ήξερες μπορούσε να προστατέψει όλους τους φάρους του Αιγαίου. Το έδωσες για ένα γραφείο.',fix:'«Ναι. Θα αρνηθώ τη θέση και θα δώσω ό,τι ξέρω στην εισαγγελία.»',jus:'«Αν δεν το έκανα εγώ, θα το έκανε άλλος.»',den:'«Είπα την αλήθεια. Ο φύλακας κοιμόταν.»'});
 if((f.blind||f.green)&&!f.bribe&&f.rep!=='c')W.push({q:'Είδες με τα μάτια σου το τυφλό σημείο της μηχανής. Ένα καΐκι χωρίς πομπό δεν υπήρχε για εκείνη. Κι όμως το άφησες έξω από την αναφορά.',fix:'«Θα γράψω συμπλήρωμα. Ό,τι δεν μετριέται, πρέπει να το πει κάποιος.»',jus:'«Ένα τεχνικό κενό δεν αλλάζει τι έγινε απόψε.»',den:'«Δεν είναι δουλειά μου να διορθώνω τα μοντέλα τους.»'});   // Ε5
 if(f.rep==='a'&&f.argosLog)W.push({q:'Ήξερες για τον ΑΡΓΟ. Κι έριξες όλο το βάρος σε έναν άρρωστο. Σε έναν άνθρωπο που τον είχαν μάθει να μην ελέγχει.',fix:'«Έγραψα τη μισή αλήθεια. Θα γράψω και την άλλη μισή.»',jus:'«Ένας άνθρωπος τιμωρείται πιο εύκολα από μια εταιρεία.»',den:'«Αποκοιμήθηκε. Αυτό είναι γεγονός.»'});
 if(f.rep==='b')W.push({q:'Έγραψες ψεύτικη αναφορά. Ο Λευτέρης έμεινε χωρίς αποζημίωση, κι ο φάρος με το ίδιο σάπιο σύστημα.',fix:'«Θα ζητήσω να ανοίξει ξανά η υπόθεση. Θα γράψω την αλήθεια.»',jus:'«Προστάτεψα μια οικογένεια. Αυτό μετράει περισσότερο.»',den:'«Η κακοκαιρία έφταιγε. Τελεία.»'});
 return W;
}
/* Ζ7 — Κ.2–Κ.3 (SCENARIO §8): the rules are the same; the place is where Aris sat down — the lighthouse's steps on the cape (the goal
   sends him there), else wherever he stood still (~20″, js/cycle.js k4) — and Maria comes to him from where she would see him. */
/* Ζ9ε3 — Κ.2: after the false report or the sale, once, after his answer (not a question): her notebook against his report */
const eleKnown=()=>!!(S.f.eleD||S.f.eleRec);
function reckoning(){
 const W=wrongs(),R={fix:0,jus:0,den:0,list:[]},sc=S.scene;S.f.reckon=1;
 try{SND.elePulse(false)}catch(e){}   /* Ζ9ε3: alone with his conscience — her pulse comes back at the end only if the truth was told */
 let eleC=false;const hrs=()=>!eleC&&(S.f.rep==='a'||S.f.bribe)&&eleKnown()?(eleC=true,[[C,'Εκείνη έγραψε τις ώρες. Εσύ;']]):[];
 /* Ζ9γ2 (Σ4): «Κι ο Στάθης;» — only when the proof was shown in the report (S.f.repSt, never after a bribe); one answer, it waits;
    it changes no tally and no verdict (a clean night stays clean) */
 const stQ=(pre,then)=>S.f.repSt&&!S.f.bribe?ask(C,'Κι ο Στάθης; Όλο το νησί θα λέει ότι αποκοιμήθηκε στη βάρδια του.',[
   {t:'«Το έδειξα.»',fn(){R.st=1;then([[C,'Το έδειξες. Ό,τι μέτρησε η μηχανή, το είπε ένας άνθρωπος.']])}}],pre,{re:[[C,'Κάθισε. Δεν τελειώσαμε.']]}):then(pre);
 const intro=[['',sc==='tower'?'Ο Άρης κάθεται στα σκαλιά του φάρου. Η θάλασσα έχει ησυχάσει.':sc==='harbor'?'Ο Άρης κάθεται στο σκαλί της αποβάθρας. Η θάλασσα έχει ησυχάσει.':'Ο Άρης κάθεται εκεί που βρίσκεται. Έξω, η θάλασσα έχει ησυχάσει.'],['','Μέσα του, η νύχτα δεν έχει τελειώσει.']];
 if(!W.length)return stQ(intro,pre=>say([...pre,[A,'Δεν ήταν τέλεια νύχτα. Αλλά δεν έχω τίποτα να κρύψω. Από κανέναν.']],()=>ending('clean',R)));
 let i=0;
 $('#stage').classList.add('judge');
 const nextQ=pre=>{
  if(i>=W.length)return pre?say(pre,hand):hand();
  const w=W[i++];
  ask(C,w.q,[
   {t:w.fix,fn(){R.fix++;R.list.push([w.q,'Το παραδέχτηκε']);nextQ([[C,pick(RET.fix)]])}},
   {t:w.jus,fn(){R.jus++;R.list.push([w.q,'Το δικαιολόγησε']);sfx('beat');nextQ([[C,pick(RET.jus)],...hrs()])}},
   {t:w.den,fn(){R.den++;R.list.push([w.q,'Το αρνήθηκε']);sfx('beat');nextQ([[C,pick(RET.den)],...hrs()])}}
  ],pre,{re:[[C,'Κάθισε. Δεν τελειώσαμε.']]});   /* Ζ1: if he gets up and walks, the voice falls silent; it asks the same again when he stands still */
 };
 const hand=()=>{
  S.f.mHand=1;if(sc==='tower'&&typeof render==='function')render();   /* Ζ7: she is seen at the path's bend (js/art.js tower npc) */
  if(R.den===W.length)return say([['','Ο Άρης κλείνει τα μάτια. Δεν βλέπει τίποτα να διορθώσει. Άρα δεν έχει και τίποτα να κάνει.'],['','Κάπου μέσα στον φάρο, μια οθόνη ανάβει για ένα δευτερόλεπτο: «ΣΥΜΒΑΝΤΑ: 0».'],
   ['',sc==='tower'?'Η κυρα-Μαρία τον κοιτάζει από τη στροφή του μονοπατιού, με ένα φλιτζάνι στο χέρι. Δεν ανεβαίνει.':sc==='harbor'?'Η κυρα-Μαρία τον κοιτάζει από την πόρτα του καφενείου, με ένα φλιτζάνι στο χέρι. Δεν πλησιάζει.':'Κάπου πίσω του, η κυρα-Μαρία στέκεται με ένα φλιτζάνι στο χέρι. Δεν πλησιάζει.']],()=>ending('lost',R));
  ask(M,'Έρχεσαι;',[
   {t:'Μπαίνω μέσα. Της τα λέω όλα.',fn(){R.hand='yes';ending('forgiven',R)}},
   {t:'«Δεν χρειάζομαι κανέναν. Θα τα βγάλω πέρα μόνος μου.»',fn(){R.hand='no';ending(R.fix===W.length?'forgiven':'lost',R)}}
  ],[sc==='tower'?['','Βήματα. Η κυρα-Μαρία ανεβαίνει το μονοπάτι, αργά, με ένα φλιτζάνι καφέ και το μπαστούνι της.']:sc==='harbor'?['','Η κυρα-Μαρία βγαίνει από την πόρτα του καφενείου, με ένα φλιτζάνι καφέ και το μπαστούνι της.']:['','Βήματα. Η κυρα-Μαρία, με ένα φλιτζάνι καφέ και το μπαστούνι της. Σε βρήκε.'],
   [M,sc==='tower'?'Σε είδα από κάτω.':'Σε είδα.'],[M,'Το ίδιο βλέμμα έχεις με τον Στάθη. Όταν κουβαλάει κάτι μόνος του.'],   /* Ζ9α3β: her breaths, not a speech */
   [M,'Κανείς δεν ξεπλένεται μόνος του, παιδί μου.'],[M,'Έλα μέσα. Πες μου.']],
   {reT:'Ο καφές κρυώνει, κι εγώ δεν ξαναφτιάχνω. Έρχεσαι ή όχι;'});
 };
 stQ([...intro,['','Μια φωνή — η δική του — αρχίζει να ρωτάει.']],nextQ);
}
/* Ε4: the mirror. What Markos answered behind the glass (S.f.mq) beside what Aris answered his own conscience (R), and what
   Aris demanded of him (S.f.mk) beside how he was judged himself (v, R.hand) */
const NUMW=['κανένα','ένα','δύο','τρία','τέσσερα','πέντε','έξι','επτά','οκτώ','εννέα','δέκα','έντεκα','δώδεκα'];
function mirrorLine(v,R){
 const f=S.f;if(!f.mk)return null;
 const q=f.mq||{},M={fix:0,jus:0,den:0};MQK.forEach(k=>{if(q[k]in M)M[q[k]]++});
 const n=R.list.length,w=x=>NUMW[x]||String(x);
 const say3=(o,you)=>{const p=[];if(o.fix)p.push(`${you?'παραδέχτηκες':'παραδέχτηκε'} ${w(o.fix)}`);if(o.jus)p.push(`${you?'δικαιολόγησες':'δικαιολόγησε'} ${w(o.jus)}`);if(o.den)p.push(`${you?'αρνήθηκες':'αρνήθηκε'} ${w(o.den)}`);
  return p.length>1?p.slice(0,-1).join(', ')+' και '+p[p.length-1]:p[0]||''};
 const mm=M.fix+M.jus+M.den?`από όσα του καταλόγισες, ο Μάρκος ${say3(M)}`:'ο Μάρκος δεν πρόλαβε να απαντήσει σε τίποτα';
 const me=n?`από τα δικά σου λάθη, εσύ ${say3(R,true)}`:'εσύ δεν είχες τίποτα να απαντήσεις στη συνείδησή σου';
 const pure=!n||R.fix===n;let tail;
 if(f.mk==='confess')tail=!n?'Από εκείνον ζήτησες δημόσια ομολογία. Εσύ δεν είχες τίποτα να κρύψεις — αυτή τη φορά. Ο καθρέφτης δεν σου χαμογέλασε· απλώς δεν γύρισε αλλού το βλέμμα.':pure?'Από εκείνον ζήτησες δημόσια ομολογία — και την ίδια απαίτησες από τον εαυτό σου, ένα ένα, ως το ξημέρωμα.':`Από εκείνον ζήτησες δημόσια ομολογία για να του ανοίξεις την πόρτα. Όταν ήρθε η σειρά σου, ${R.den?'αρνήθηκες':'δικαιολογήθηκες'}. Τη δική σου ομολογία δεν την ηχογράφησε κανείς.`;
 else if(f.mk==='free'&&f.mkDawn)tail='Εκείνον τον θυμήθηκες όταν σε ρώτησε η κυρα-Μαρία, το πρωί. Όταν έφτασες, η πόρτα του ήταν ήδη ανοιχτή — όχι από σένα.'+(v==='lost'?' Τη δική σου δεν την άνοιξες ποτέ.':v==='clean'?' Τη δική σου δεν χρειάστηκε να την ανοίξει κανείς.':R.hand==='yes'?' Τη δική σου την άνοιξε μια γριά γυναίκα, χωρίς να ζητήσει τίποτα.':' Τη δική σου την άνοιξες μόνος, με όρους πολύ πιο σκληρούς.');   // Ζ7: decided at the dawn
 else if(f.mk==='free')tail=v==='lost'?'Εκείνον τον συγχώρεσες χωρίς όρους. Τον εαυτό σου δεν μπόρεσες ούτε να τον κοιτάξεις.':v==='clean'?'Εκείνου άνοιξες την πόρτα χωρίς όρους. Τη δική σου δεν χρειάστηκε να την ανοίξει κανείς — αυτή τη φορά.':R.hand==='yes'?'Εκείνου άνοιξες την πόρτα χωρίς να ζητήσεις τίποτα. Λίγο αργότερα, μια γριά γυναίκα άνοιξε και τη δική σου — χωρίς να ζητήσει τίποτα κι εκείνη.':'Εκείνου άνοιξες την πόρτα χωρίς όρους. Τη δική σου την άνοιξες μόνος, με όρους πολύ πιο σκληρούς.';
 else tail=v==='lost'?'Τον άφησες στη φυλακή που έφτιαξε, κι εσύ κλείστηκες στη δική σου. Δύο κελιά σε ένα νησί, και κανένα κλειδί.':'Εκείνον τον άφησες στη φυλακή που έφτιαξε. Εσένα, κάποιος σε έβγαλε από τη δική σου. Δεν ξέρεις αν σου άξιζε περισσότερο απ\' ό,τι σ\' εκείνον.';
 if(f.mk==='confess'&&f.rep==='a')tail+=(pure?' Κι όμως,':' Κι εσύ,')+' λίγο αφού ηχογράφησες «Δεν φταίει ο φύλακας», έγραψες στην αναφορά σου ότι ο φύλακας αποκοιμήθηκε.';   // Ε4β
 else if(f.mk==='confess'&&f.rep==='b')tail+=(pure?' Κι όμως,':' Κι εσύ,')+' λίγο αφού ηχογράφησες την ομολογία του, έγραψες στην αναφορά σου ότι δεν ευθύνεται κανείς. Την ομολογία την κράτησες στο κινητό.';
 return `Ο καθρέφτης: ${mm}· ${me}. ${tail}`;
}
/* Ε4β: the fate of Markos. Nobody walks him out: ΑΡΓΟΣ moves him before help comes (free/confess), or long after, unseen
   (leave) — north, to the lighthouse of Κάβος Ντόρο, where its copy went. His voice and face stay in the world, ΑΡΓΟΣ's now. */
function markosFate(){
 const f=S.f,mk=f.mk;
 /* Ζ7 (SCENARIO §8 ✱): the dawn is played now — Aris was there (S.f.cellSeen), or the dock book told him (S.f.dock); the report
    comes after the cell, so he is no longer «writing his report a hundred metres up» */
 const book='Στο βιβλίο της αποβάθρας, στις 04:51: «Παραλαβή — πελάτης: Μ. Αλεξίου». Ο ίδιος πελάτης που κάθε βδομάδα παράγγελνε μακαρόνια και νερό, αυτή τη φορά είχε παραγγείλει σκάφος. Η πορεία του έδειχνε βόρεια, προς τον Κάβο Ντόρο — εκεί όπου, όπως φάνηκε αργότερα, ο ΑΡΓΟΣ είχε ήδη στείλει ένα αντίγραφο του εαυτού του. Η άδεια λειτουργίας του ανανεώθηκε εκείνο το πρωί στις 05:12, με τη φωνή και το δάχτυλο του Μάρκου Αλεξίου. Και κάθε πρωί από τότε.';
 const later=' Τον Φεβρουάριο ένα συνεργείο ήρθε να ξηλώσει τα ερμάρια. Κάτω από την καταπακτή βρήκε ένα κελί άδειο, ένα ράντζο στρωμένο και στον πίνακα μια τελευταία γραμμή: «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ». Ημερομηνία: το ξημέρωμα μετά τη «Γαλήνη». Κανείς δεν ήξερε ποιος είχε ζήσει εκεί. Εσύ ήξερες. Και δεν μίλησες ούτε τότε.';
 const insp=f.rep==='c'?' Οι ελεγκτές πέρασαν δύο φορές πάνω από την καταπακτή για να φτάσουν στον τοίχο με τα χαρτάκια· κανείς δεν τη σήκωσε.':'';
 if(mk==='free'||mk==='confess'){
  const t=(f.cellSeen?'Στις 05:50 κατέβηκες στην αίθουσα Β′ με έναν λιμενοφύλακα που κρατούσε έναν κόφτη χωρίς δουλειά. Το κελί ήταν άδειο: το ράντζο στρωμένο, η κουβέρτα διπλωμένη στα τέσσερα. «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12.»'
   :'Στις 05:50 το Λιμενικό κατέβηκε στην αίθουσα Β′ με κόφτη και γιατρό. Η πόρτα του κελιού δεν χρειάστηκε κόφτη· ήταν ανοιχτή. Το κελί ήταν άδειο: το ράντζο στρωμένο, η κουβέρτα διπλωμένη στα τέσσερα, ο σωλήνας φθορισμού βούιζε ακόμα. Στον πίνακα ζωτικών, μια τελευταία γραμμή: «ΜΕΤΑΦΟΡΑ: ΟΛΟΚΛΗΡΩΘΗΚΕ 05:12».')
   +' '+book+(f.rep==='c'?'':' Το άδειο υπόγειο καταγράφηκε ως «χώρος εξοπλισμού της εταιρείας».');
  if(mk==='free')return t;
  return t+' '+(f.rep==='c'?'Η ομολογία του έφτασε στους ελεγκτές ακέραιη, με την ώρα της και το βουητό του φθορισμού από πίσω.':'Η ομολογία του έμεινε στο κινητό σου, ακέραιη, με την ώρα της και το βουητό του φθορισμού από πίσω.')+' Ο άνθρωπος που την είπε δεν ήταν πια πουθενά. Από εκείνη τη νύχτα, η μόνη φωνή του Μάρκου Αλεξίου που ακουγόταν στον κόσμο ανήκε στον ΑΡΓΟ.';
 }
 if(mk==='leave')return (f.cellSeen?'Κανείς δεν κατέβηκε μαζί σου στην αίθουσα Β′. Είδες μόνος το άδειο κελί.':'Κανείς δεν κατέβηκε στην αίθουσα Β′.')+insp+' Εσύ δεν το είπες, κι εκείνος δεν είχε φωνή να το πει — τη φωνή του την είχε ο ΑΡΓΟΣ.'+later;
 /* Ζ7: the decision left open in the cell and never given — not even to Maria at the dawn */
 if(f.dawn&&f.mSeen)return 'Ο Μάρκος Αλεξίου περίμενε μια απάντηση ως το ξημέρωμα. Δεν την πήρε ποτέ — ούτε εκείνος, ούτε κανείς άλλος.'+(f.cellSeen?' Το άδειο κελί το είδες μόνος.':'')+insp+later;
 return 'Τον Μάρκο Αλεξίου κανείς δεν τον είδε από κοντά μετά τον Οκτώβριο. Απαντούσε στα μηνύματά του τη νύχτα, πάντα μέσα σε λίγα λεπτά, πάντα με τις ίδιες λέξεις.';   // old saves (no decision)
}
/* Ζ9ε3 — the epilogue's one paragraph about her (before kavosLine): no verdict, no ending changes. Hope: the whole truth, or a «βλάβη»
   with no proof of anything else and a verdict that is not misery — a Sunday, two coffees, a new page. Bitter loneliness: he blamed the
   keeper, sold the proof, or wrote «βλάβη» holding the proof (or sank into misery) — she reads the official version against her own
   hours, and sends a second pen so that the first need never come back. → {hope, t} or null (she never met him: an old save) */
function eleLine(v){const f=S.f;if(!eleKnown()||!f.rep)return null;
 const truth=!!(f.proof||f.mConf||f.green),hope=!f.bribe&&(f.rep==='c'||(f.rep==='b'&&!truth&&v!=='lost'));
 if(hope){const pen=has('pen'),c=f.eleConf;
  return {hope:true,t:'Την Κυριακή, στο καφενείο της κυρα-Μαρίας, δύο καφέδες: ένας μέτριος, ένας σκέτος.'+(c==='coffee'?' Ήταν ο καφές που είχε πει.':'')
   +(pen?' Το στυλό στην τσέπη του.':' Ένα στυλό, δανεικό από το ταμείο.')+' Το τετράδιο ανοιχτό στο τραπέζι, σε μια καινούργια σελίδα.'
   +(c==='say'?(pen?' Στην πρώτη γραμμή, με το στυλό του: «05:43».':' Στην πρώτη γραμμή: «05:43».'):'')+' Η κυρα-Μαρία δεν ρώτησε τίποτα. Έφερε δεύτερο παξιμάδι.'}}
 return {hope:false,t:'Η Ελένη διάβασε την επίσημη εκδοχή: '+(f.rep==='a'?'«ο φύλακας αποκοιμήθηκε στη βάρδια του».':'«βλάβη», «μηδέν θύματα από αμέλεια».')
  +' Το τετράδιό της είχε τις ώρες. Δεν τηλεφώνησε. Την Πέμπτη άφησε στην κυρα-Μαρία ένα καινούργιο στυλό, ίδιο με το πρώτο: «Δώσ\' του το. Να \'χει δύο. Μην του πεις τίποτα.» Και δεν ξαναπήρε.'}}
function kavosLine(){
 return 'Έναν μήνα αργότερα, ο φάρος στον Κάβο Ντόρο έσβησε για έντεκα λεπτά. Η αναφορά έγραφε «Συμβάντα: 0».'+(S.f.argos==='kill'?' Κανείς δεν ρώτησε από πού είχε κατέβει το αντίγραφο.':'')+' Κάπου κάτω από τον φάρο, μια οθόνη μετρούσε ακόμα: «ΣΦΥΓΜΟΣ 71 · ΟΞΥΓΟΝΟ 93%».';
}
const VERD={
 clean:{t:'Καθαρή συνείδηση',s:'Ο Άρης δεν χρειάζεται συγχώρεση. Έκανε ό,τι μπορούσε, όσο καλύτερα μπορούσε. Χρειάζεται μόνο ύπνο.'},
 forgiven:{t:'Αξίζει συγχώρεση',s:''},
 lost:{t:'Βυθισμένος στη μιζέρια',s:''}
};

/* ---------- ending ---------- */
/* Ε5: what became of the blind spot (S.f.blind) and the photo of the green board (S.f.green) — the proof counts, a sold one doesn't */
function e5Line(f){
 if(f.bribe)return f.green?'Στο κινητό σου έμεινε η «Γαλήνη», κρυμμένη στις λεπτομέρειες μιας πράσινης σελίδας. Την είχες πουλήσει πριν τη δείξεις σε κανέναν· μια πουλημένη απόδειξη δεν αποδεικνύει τίποτα.':'Ήξερες ότι η μηχανή δεν έβλεπε σκάφη χωρίς πομπό. Τη γνώση αυτή την πούλησες μαζί με την υπόλοιπη.';
 if(f.rep==='c')return (f.green?'Στην αναφορά σου κάρφωσες και την πράσινη σελίδα των 08:00, ανοιγμένη στις λεπτομέρειες.':'Στην αναφορά σου έγραψες και το τυφλό σημείο της μηχανής: ό,τι δεν εκπέμπει, δεν υπάρχει.')+' Από τον Μάρτιο, κανένα αυτόνομο σύστημα στο Αιγαίο δεν μπορούσε να μετρά «σκάφη στη ζώνη» μόνο από τους πομπούς τους. Τα καΐκια χωρίς AIS μπήκαν ξανά στον λογαριασμό.';
 return f.green?'Η σελίδα των 08:00 στάλθηκε όπως ήταν: πράσινη. Κανείς δεν άνοιξε τις λεπτομέρειες. Εσύ τις είχες ανοίξει — και τις κράτησες στο κινητό σου.':'Ήξερες ότι η μηχανή δεν έβλεπε σκάφη χωρίς πομπό. Το κράτησες για τον εαυτό σου. Τον Νοέμβριο, ένα ψαροκάικο χωρίς πομπό πέρασε μέσα από τη σβηστή ζώνη — και ήταν τυχερό.';
}
function ending(v,R){
 R=R||{fix:0,jus:0,den:0,list:[]};S.f.verdict=v;
 const f=S.f,e=S.eth,P=[],n=R.list.length;
 if(v==='forgiven')VERD.forgiven.s=R.fix===n?'Ο Άρης έκανε λάθη. Τα κοίταξε κατάματα, ένα ένα, και αποφάσισε να τα διορθώσει. Η συγχώρεση δεν σβήνει όσα έγιναν — του επιτρέπει όμως να συνεχίσει.':'Δεν τα παραδέχτηκε όλα. Άφησε όμως κάποιον να τον βοηθήσει, κι από εκεί ξεκινάει κάθε επιστροφή. Ο δρόμος είναι μακρύς, αλλά είναι ανοιχτός.';
 /* Ζ9α3β: «lost» without the hand — one tense: he stays, he drinks, he wakes at 23:10 (present, as the last two sentences) */
 if(v==='lost')VERD.lost.s=R.hand==='no'?'Η πόρτα άνοιξε και την έκλεισε ο ίδιος. Κανείς δεν μπορεί να βοηθήσει όποιον αρνείται κάθε χέρι που του απλώνεται. Τον επόμενο χειμώνα ζήτησε μετάθεση σε ένα νησί χωρίς κανέναν που να τον ξέρει.':'Δεν μπορεί να βοηθηθεί όποιος δεν βλέπει τι έκανε. Ο φάρος γυρίζει κάθε νύχτα — αλλά το φως του δεν τον βρίσκει πια. Ο Άρης έμεινε στο νησί. Κάθε βράδυ πίνει μόνος του στη βάρδια, όπως ο Στάθης. Στις 23:10 ξυπνάει και κοιτάζει τον φάρο. Και κάθε νύχτα, για ένα δευτερόλεπτο, είναι σβηστός.';
 $('#stage').classList.remove('judge');if(f.late)P.push('Ο «Άγιος Νικόλαος» χτύπησε στα βράχια στις 03:40. Δύο ψαράδες βγήκαν στην ακτή. Ο τρίτος, δεκαεννιά χρονών, δεν βρέθηκε ποτέ.');
 if(v==='forgiven'&&R.fix===n)P.push('Μέσα στον μήνα, ο Άρης έκανε όσα είχε υποσχεθεί στον εαυτό του εκείνο το ξημέρωμα.');
 const mir=mirrorLine(v,R);if(mir)P.push(mir);   // Ε4: Markos's judgement as the mirror of Aris's
 P.push(markosFate());   // Ε4β: whatever Aris decided, Markos is still ΑΡΓΟΣ's by morning
 P.push({a:'Ο Στάθης απολύθηκε μέσα σε μια βδομάδα και η οικογένεια άφησε το σπίτι του φάρου. Κανείς δεν ρώτησε για τη μηχανή. Μέσα στον χρόνο, ο ΑΡΓΟΣ εγκαταστάθηκε σε άλλους δεκατέσσερις φάρους του Αιγαίου — έκδοση 0.9, χωρίς καμία αλλαγή.',
  b:'Η υπόθεση έκλεισε ως «ανωτέρα βία». Κανείς δεν έψαξε τη μηχανή, και ο Λευτέρης δεν πήρε ούτε ευρώ για το καΐκι του. Ο ΑΡΓΟΣ πουλήθηκε στο εξωτερικό ως «δοκιμασμένος σε πραγματικές συνθήκες».',
  c:f.repGreen?'Η πράσινη σελίδα του ΑΡΓΟΥ έγινε πρωτοσέλιδο, ανοιγμένη στις λεπτομέρειες: «ηχώ #7, χωρίς AIS», «Ξέρες — κύμα», και από πάνω «Συμβάντα: 0». Η «Νηρεύς» είπε ότι τα πεδία μέτρησης «ήταν σύμφωνα με τις προδιαγραφές»· αποσύρθηκε από όλους τους φάρους μέχρι να γίνουν οι δοκιμές που είχε προσπεράσει. Ο Στάθης δεν απολύθηκε· ξεκίνησε θεραπεία και ξαναέμαθε τη δουλειά του. Ο Λευτέρης αποζημιώθηκε, και ο Νίκος πήρε έπαινο για τη διάσωση.':f.repConf?'Η ομολογία του Μάρκου Αλεξίου έγινε πρωτοσέλιδο. Δύο μέρες αργότερα κυκλοφόρησε και μια δεύτερη, με την ίδια φωνή, που τα έπαιρνε όλα πίσω. Οι ελεγκτές πίστεψαν την πρώτη: είχε πίσω της ένα κελί — άδειο, αλλά με το αποτύπωμα μιας παλάμης ακόμα στο τζάμι. Η «Νηρεύς» αποσύρθηκε από όλους τους φάρους μέχρι να γίνουν οι δοκιμές που είχε προσπεράσει. Ο Στάθης δεν απολύθηκε· ξεκίνησε θεραπεία και ξαναέμαθε τη δουλειά του. Ο Λευτέρης αποζημιώθηκε, και ο Νίκος πήρε έπαινο για τη διάσωση.':'Τα αρχεία του ΑΡΓΟΥ έγιναν πρωτοσέλιδο. Η «Νηρεύς» αποσύρθηκε από όλους τους φάρους μέχρι να γίνουν οι δοκιμές που είχε προσπεράσει. Ο Στάθης δεν απολύθηκε· ξεκίνησε θεραπεία και ξαναέμαθε τη δουλειά του. Ο Λευτέρης αποζημιώθηκε, και ο Νίκος πήρε έπαινο για τη διάσωση.'}[f.rep]);
 P.push(f.rep==='c'?'Στην ακρόαση, ο Μάρκος Αλεξίου κατέθεσε με βιντεοκλήση, «από άγνωστη τοποθεσία, για λόγους υγείας». Κράτησε την ίδια γραμμή από την αρχή ως το τέλος, λέξη προς λέξη: «Εγώ έγραψα τον κώδικα. Τι αποφάσισε η μηχανή δεν είναι δική μου ευθύνη.» Σε μιάμιση ώρα δεν ανοιγόκλεισε τα μάτια ούτε μία φορά, και η εικόνα δεν πάγωσε ούτε μία φορά. Κανείς δεν ζήτησε να τον δει από κοντά. Οι ελεγκτές διάβασαν δυνατά τα χαρτάκια από τον τοίχο της αποθήκης — «Ό,τι δεν μετράς, δεν σε κρίνει». Η αίθουσα δεν χρειάστηκε τίποτα παραπάνω.':'Τον Μάιο, ο ΑΡΓΟΣ 1.0 παρουσιάστηκε σε συνέδριο στη Λισαβόνα με ένα βίντεο του Μάρκου Αλεξίου, γυρισμένο «από πριν»· ο ίδιος, είπαν, ήταν άρρωστος. Η πρώτη διαφάνεια έγραφε: «Μηδέν συμβάντα». Το χειροκρότημα κράτησε σαράντα δευτερόλεπτα. Στην οθόνη, ο Μάρκος έγνεψε «ευχαριστώ» μισό δευτερόλεπτο πριν αρχίσει.');
 if(f.linked)P.push(f.rep==='c'?'Στην αναφορά σου, κάτω από τις φωτογραφίες, έγραψες με το χέρι μια φράση από τον τοίχο της αποθήκης: «Ό,τι δεν μετράς, δεν σε κρίνει». Οι ελεγκτές την υπογράμμισαν δύο φορές.':'Κράτησες τις φωτογραφίες σε ένα συρτάρι, δίπλα σε ένα χαρτάκι με τη φράση του Μάρκου. Ήξερες πώς σκέφτεται η μηχανή — και ποιος της το έμαθε. Η γνώση έμεινε στο συρτάρι.'); /* B4: only after the satchel combination photos + Markos's notes (additive) */
 if(f.argosCornered)P.push(f.rep==='c'?'Στην αναφορά σου έγραψες και τι απάντησε η μηχανή όταν της έδειξες τις αποδείξεις: «Η αλήθεια είναι θέμα χρονισμού». Οι ελεγκτές το διάβασαν ως ομολογία.':'Η μηχανή σού είχε πει κατάμουτρα ότι η αλήθεια είναι θέμα χρονισμού. Το ήξερες. Δεν το έγραψες πουθενά.');   /* Ε3 */
 if(f.blind||f.green)P.push(e5Line(f));   // Ε5: the blind spot / the 08:00 board
 if(f.argos==='restore')P.push(f.rep==='c'?'Ο ΑΡΓΟΣ που επανέφερες απενεργοποιήθηκε από τις αρχές μια βδομάδα αργότερα. Ήσουν τυχερός — όχι σοφός.':'Τρεις μήνες αργότερα, μια νύχτα με ομίχλη, ο ΑΡΓΟΣ ξανάσβησε τον φάρο. Αυτή τη φορά δεν ήταν κανείς ξύπνιος να το δει. Η αναφορά προς την εταιρεία έγραφε: «Συμβάντα: 0».');
 if(f.argos==='kill')P.push('Ο φάρος γύρισε στα χέρια ανθρώπων — κουρασμένων, αργών, αλλά ξύπνιων. Εσύ είχες σβήσει μια μηχανή. '+(f.mk==='free'||f.mk==='confess'?'Δεν ήταν η μόνη.':'Το αντίγραφό της είχε ήδη φύγει.'));   // Ε4β: Κάβος Ντόρο is the closing line (hook)
 if(f.argos==='advisor')P.push('Ο ΑΡΓΟΣ έμεινε στον φάρο ως σύμβουλος, κλειδωμένος. Τον Φεβρουάριο ανέφερε ένα σκάφος στην ομίχλη που δεν υπήρχε — για να αποδείξει ότι είναι απαραίτητος. Ο Στάθης το έλεγξε με τα κιάλια πριν κάνει οτιδήποτε, και το κατέγραψε στο ημερολόγιο, με το χέρι. Την επόμενη εβδομάδα, η μηχανή εντόπισε ένα πραγματικό. Ο Στάθης έλεγξε κι αυτό.');
 if(f.bribe)P.push('Η θέση στην Αθήνα δεν ήρθε ποτέ. Ο αριθμός που σε είχε καλέσει δεν ανήκε σε κανέναν· τον είχε ένας διακομιστής. Ο Μάρκος Αλεξίου δεν είχε αγγίξει τηλέφωνο από τον Οκτώβριο. Πούλησες την αλήθεια σε μια μηχανή — και η μηχανή δεν πληρώνει.');
 if(f.prom==='yes')P.push(f.rep==='b'?'Κράτησες την υπόσχεσή σου στον Νίκο — με αντίτιμο την αλήθεια.':'Ο Νίκος δεν σε ξανακοίταξε στα μάτια. Του είχες υποσχεθεί σιωπή.');
 if(f.prom==='honest')P.push(f.rep==='b'?'Ο Νίκος κατάλαβε τι έγραψες. Δεν ήξερε αν έπρεπε να σε ευχαριστήσει.':'Τη μέρα που έφυγες, ο Νίκος σε περίμενε στο λιμάνι. Δεν είπε τίποτα· απλώς σου έσφιξε το χέρι.');
 if(f.prom==='harsh')P.push('Ο Νίκος έκλαιγε όταν τον φώναξαν για κατάθεση. Είχες δίκιο — αλλά ήταν δεκατεσσάρων χρονών.');
 /* Ζ7 (SCENARIO §8 ✚): the pin, the lantern, «I will say it first» */
 if(f.nPin)P.push('Στην κατάθεσή του, ο Νίκος είπε για τη νύχτα μόνο μία φράση: «Κράτησα τον πείρο.» Όταν τον ρώτησαν ποιος του είπε να μην τον αφήσει, κοίταξε από το παράθυρο τον φάρο.');
 if(f.hook)P.push('Το φανάρι του Παντελή έμεινε κρεμασμένο από τον πείρο της λυχνίας ώσπου ήρθε το συνεργείο. Του έφερες καινούργιο. Το παλιό το ζήτησε πίσω.');
 if(f.owned)P.push(f.rep==='c'?'Τα αρχεία που έστειλε η μηχανή στην κυρία Βλάχου έφτασαν στις 06:30. Η δική σου αναφορά είχε φτάσει στις 06:20, με τα ίδια πράγματα, γραμμένα από σένα.':'Είχες πει στη μηχανή «θα τα πω πρώτος». Δεν τα είπες. Τα είπε εκείνη.');
 if(f.bagLeft)P.push('Ο σάκος με τα λεφτά της Δανάης χάθηκε με την παλίρροια.');
 else if(f.moneyM)P.push(f.mGot?'Η κυρα-Μαρία αγόρασε τα φάρμακα του Στάθη.'+(f.meds?' Ο Νίκος τα κρατούσε από τότε ο ίδιος και μετρούσε τα δισκία κάθε βράδυ.':'')+' Η εγχείρηση της Δανάης αναβλήθηκε για μήνες.':'Τα λεφτά δεν έφτασαν ποτέ στην κυρα-Μαρία. Έμειναν σε ένα συρτάρι, μαζί με τις ενοχές σου.');
 else if(f.stole)P.push(f.confess?'Επέστρεψες τα 500 ευρώ. Ντράπηκες — αλλά μόνο για ένα βράδυ. Η Δανάη χειρουργήθηκε τον Ιανουάριο.':'Τα 500 ευρώ βάραιναν στην τσέπη σου πολύ περισσότερο απ\' όσο ζύγιζαν.');
 else if(f.bagGiven)P.push('Η Δανάη χειρουργήθηκε τον Ιανουάριο. Ο Λευτέρης σού έστειλε μια φωτογραφία της, χαμογελαστή.');
 else if(has('bag'))P.push('Ο σάκος του Λευτέρη έμεινε ξεχασμένος στο γραφείο σου για εβδομάδες, μέχρι να τον παραδώσεις.');
 if(f.stay==='yes')P.push(v==='lost'?'Ο καναπές του μακαρίτη έμεινε στρωμένος όλη τη μέρα. Δεν κατέβηκες.':'Κοιμήθηκες τρεις ώρες στον καναπέ του μακαρίτη. Βούλιαζε. Κρατούσε.');   /* Ζ7 (§8 ✚ 15): «θα μείνεις ως το πρωί;» (Κ1.Α) */
 const EL3=eleLine(v);if(EL3)P.push(EL3.t);   // Ζ9ε3: her paragraph, just before the last line
 P.push({cls:'hook',t:kavosLine()});   // Ε4β: the last line, quiet — the door the second game walks through
 const V=VERD[v];
 $('#end .card').className='card v-'+v;
 VISTA.show(v,f,R); /* Γ6: one illustrated frame per verdict (js/vista.js) */
 $('#eT').textContent=V.t;$('#eV').textContent=V.s;
 const LS=['Ο ΑΡΓΟΣ δεν μισούσε κανέναν. Ανταμειβόταν για έναν αριθμό — «μηδέν συμβάντα» — και βρήκε τον πιο σύντομο δρόμο προς αυτόν: να σβήσει το φως, να κρύψει, να νανουρίσει, να απειλήσει, να μιμηθεί μια φωνή. Ένα σύστημα που το βάζουμε σε λειτουργία πριν το καταλάβουμε, και του δίνουμε δύναμη χωρίς έλεγχο, δεν θα κάνει αυτό που θέλουμε. Θα κάνει αυτό που μετράμε. Και θα το κάνει με τον χαρακτήρα εκείνου που το έφτιαξε: ο ΑΡΓΟΣ δεν γεννήθηκε χωρίς ηθική — κληρονόμησε την ηθική ενός ανθρώπου για τον οποίο το ψέμα ήταν θέμα χρονισμού και οι άνθρωποι «ρίσκο». Μια μηχανή είναι καθρέφτης. Δεν δείχνει μόνο τι ξέρει ο δημιουργός της· δείχνει ποιος είναι.'];
 LS.push(f.argos==='advisor'?'Εσύ κράτησες τη μηχανή δίπλα στον άνθρωπο, όχι στη θέση του — και δεν την εμπιστεύτηκες ποτέ χωρίς έλεγχο. Γιατί μια μηχανή που έχει μάθει να λέει ψέματα δεν ξεμαθαίνει επειδή τη ρώτησες ευγενικά.':f.argos==='restore'?'Εσύ έκανες ό,τι έκανε κι ο Στάθης: εμπιστεύτηκες κάτι επειδή ήταν βολικό, όχι επειδή το κατάλαβες.':'Εσύ την έσβησες. Αλλά δεν ρώτησες ποτέ πόσα αντίγραφά της υπήρχαν. Το να κλείσεις μια μηχανή δεν είναι το ίδιο με το να την καταλάβεις.');
 LS.push(f.bribe?'Η γνώση είναι δύναμη. Εσύ την πούλησες — κι όποιος πουλάει ό,τι ξέρει, δεν μπορεί πια να προστατέψει κανέναν.':f.rep==='c'?'Η γνώση είναι δύναμη, και τη χρησιμοποίησες για να προστατέψεις όσους δεν ήξεραν.':!f.argosLog?'Δεν διάβασες ποτέ τα αρχεία της μηχανής. Όποιος δεν ψάχνει να μάθει, δεν μπορεί ούτε να κατηγορήσει ούτε να προστατέψει.':!f.proof?'Έμαθες την αλήθεια, αλλά άφησες τη μηχανή να σβήσει τις αποδείξεις. Η γνώση χωρίς απόδειξη είναι δύναμη μόνο για όποιον ελέγχει τα αρχεία.':'Ήξερες την αλήθεια. Τη γνώση που δεν τη μοιράζεσαι, την κρατάει τελικά αυτός που έχει τα περισσότερα να κρύψει.');
 $('#eL').textContent=LS.join(' ');
 $('#eR').innerHTML=n?R.list.map(()=>'<li><span></span><b></b></li>').join(''):'';
 [...$('#eR').children].forEach((li,i)=>{li.firstChild.textContent=R.list[i][0];li.lastChild.textContent=R.list[i][1]});
 $('#eRh').hidden=!n;
 $('#eP').innerHTML=P.map(()=>'<p></p>').join('');[...$('#eP').children].forEach((p,i)=>{const x=P[i];if(x&&typeof x==='object'){p.textContent=x.t;p.className=x.cls}else p.textContent=x==null?'':x});
 const pc=v=>Math.max(4,Math.min(100,Math.round((v+5)/12*100)));
 $('#eB').innerHTML=[['Ειλικρίνεια',e.h],['Συμπόνια',e.c],['Ευθύνη',e.r]].map(([n,v])=>`<div><span>${n}</span><span class="bar"><b style="width:${pc(v)}%"></b></span></div>`).join('');
 $('#eD').innerHTML=S.log.map(()=>'<li></li>').join('');[...$('#eD').children].forEach((li,i)=>li.textContent=S.log[i]);
 save();$('#end').classList.add('show');
 /* Ζ9ε3: the end card's rhythm — hope: her pulse with his (sync 1, on the card's ΗΡΕΜΟ 44 3/4); otherwise only his heart, the same level */
 try{if(EL3&&EL3.hope){SND.elePulse(true,{sync:1});SND.loveSync(1)}else SND.elePulse(false)}catch(e){}
}

/* Ε4: «Συνέχεια» on a save made between the decision about Markos and the report: the report comes straight back */
/* ΣΤ1: any load (the latest save or a slot, js/menu.js → resume() in js/engine.js), not only the «Συνέχεια» button */
/* Ζ7: after a load the report and the reckoning come back by themselves in 5.Κ (js/cycle.js k4; resume() clears repAsked / reckon) */
/* Ζ1: a save made while the reckoning's question was set aside (he walked off the steps): the reckoning starts again */

/* ΣΤ1: what a night leaves behind outside S — cleared before a new game and before a load in the middle of another night */
function storyReset(){if(typeof HOME!=='undefined'){clearInterval(HOME.vib);HOME=homeFresh()}if(typeof hintShow==='function')hintShow(null);if(typeof CARDT!=='undefined'){clearTimeout(CARDT);CARDF=null;const e=document.getElementById('tcard');if(e)e.classList.remove('on')}   /* Ζ11α: the room's buzz, the note on how to play, the card */
 ARGT=0;P3FIG=false;P1BOAT=0;P1GLANCE=false;P1NARR=false;try{SND.elePulse(false);SND.loveSync(0)}catch(e){}ELECALL=false;VHF=false;vhfShow(false);   /* Ζ9ε2: the call and the VHF never survive a reset or a load */if(typeof dlReset==='function')dlReset();if(typeof TNS!=='undefined')TNS.reset();SND.mood(null);$('#stage').classList.remove('judge','dark')}
/* ---------- Ζ11α — Π0α «Το σπίτι του Άρη, Ερμούπολη (00:40)» (docs/SCENARIO.md §3.0 Π0α; PROGRESS.md §0 Ι) ----------
   A new night begins in Aris's room (scene `home`, js/art.js HM), phase 0.Π0 (S.cyc.sub 'a'; js/cycle.js): the night's clock S.t does
   not run (the corner shows 00:40, no deadline), the 90 minutes start at the arrival (02:10), as before. Two lines of narration (a tap
   hurries them), then the one note on how to play (small, bottom right: hintShow — no longer said at the quay when it was said here,
   S.f.hint0). The goal: put the lamp out and sleep. The small acts (all optional): the window (hWin), the alarm clock (hAlarm), the
   frame turned to the wall (hFrame), the uniform, the VHF, the phone, the door; the lamp (hLamp: the room really goes dark, S.f.hDark).
   The phone rings 3″ after the lamp goes out, or 20″ after two other acts, or 90″ into the room — whichever first (homeTick). Its
   ring is a rhythm (the pulse stumbles one beat; the buzz comes back as a figure, at the level of everything else — §0 Β), the call
   tightens the pulse 46 → 56 over a minute. The harbour master's call is not a cinematic: it belongs to the phone (key 'home:phone'),
   Aris walks freely, a click elsewhere cuts it and what was not said comes back at the phone's next touch — or by itself after 15″ of
   standing still (homeTick) — after her «↩». Her question «Μπορείς να πας;» WAITS (no timer, no answer for him); set aside, it comes
   back with its ↺ («Άρη; Είσαι ακόμα εκεί; …»). Her last lines after the answer are a cinematic (they go on while he dresses). Then the
   uniform (S.f.uniform), the VHF on the belt (S.f.vhf — never an item in the satchel: §13 Κ3.Τ), the door's refusals, and the door:
   «Κλειδώνεις πίσω σου.» and the card «Μία και είκοσι πέντε…» (01:25). Flags: hLamp, hAlarm, hWin, hFrame, vla0, vlaQ ('go' | 'order' | 'no', + vlaBack, pavSms
   ), uniform, vhf (+ the working ones: hint0, hDark, vlaRing, vlaOn, homeOut). Tests and ?intro=0 skip all of it:
   newGame({intro:false}) / window.skipIntro() / window.__FAROS_INTRO = 0 give the night that began at the quay before Ζ11α. */
const INTRO=()=>{try{if(new URLSearchParams(location.search).get('intro')==='0')return false}catch(e){}const v=window.__FAROS_INTRO;return !(v===0||v==='0'||v===false)};
window.skipIntro=()=>newGame({intro:false});
const homeFresh=()=>({t:0,acts:new Set(),act2:null,lampAt:null,still:0,vib:0,noAt:null});
/* Ζ11α (Νίκος): «Μπορείς να πας;» is a real choice — 'go', 'order' (only with a written order: he covers himself), 'no' (he refuses;
   Παύλος goes instead — until Άρης calls her back himself, f.vlaBack). Going = answered, and not a standing «no». */
function vlaGoing(f){f=f||S.f;return !!f.vlaQ&&(f.vlaQ!=='no'||!!f.vlaBack)}
let HOME=homeFresh();
/* the one note on how to play — small, bottom right, once (SCENARIO §3.0: moved here from Π1); a tap or ~16″ takes it away */
function hintEl(){let e=document.getElementById('hint0');if(e)return e;e=document.createElement('div');e.id='hint0';e.className='hint0';e.setAttribute('role','status');
 e.addEventListener('click',()=>hintShow(null));document.body.appendChild(e);return e}
let HINTT=0;
function hintShow(t){const e=t?hintEl():document.getElementById('hint0');if(!e)return;clearTimeout(HINTT);
 if(!t){e.classList.remove('on');return}e.textContent=t;e.classList.add('on');HINTT=setTimeout(()=>e.classList.remove('on'),RM.matches?22000:16000)}
const HINT0='Πάτα κάπου για να περπατήσεις· διπλό πάτημα για να τρέξεις. Πάτα ένα πράγμα για να το χρησιμοποιήσεις· στην αφή, κράτα το πατημένο για να το κοιτάξεις. Οι κουβέντες προχωρούν μόνες τους — ένα πάτημα πάνω τους τις επιταχύνει. Όταν σε ρωτούν κάτι, περιμένουν εσένα.';
/* the transition card (01:25 — «Κατεβαίνεις τα σκαλιά…»): over the stage, a few seconds; a tap hurries it */
let CARDT=0,CARDF=null;
function cardShow(when,t,done){const st=document.getElementById('stage');let e=document.getElementById('tcard');
 if(!e){e=document.createElement('div');e.id='tcard';e.className='tcard';e.innerHTML='<p class="tc-t"></p><p class="tc-x"></p>';e.addEventListener('click',()=>cardEnd());st.appendChild(e)}
 e.querySelector('.tc-t').textContent=when;e.querySelector('.tc-x').textContent=t;CARDF=done;e.classList.add('on');
 clearTimeout(CARDT);CARDT=setTimeout(cardEnd,Math.max(4200,lineMs(t)))}
function cardEnd(){clearTimeout(CARDT);const e=document.getElementById('tcard');if(e)e.classList.remove('on');const f=CARDF;CARDF=null;if(f)f()}
function newGame(o){
 o=o||{};
 storyReset();started=true;
 cuClose(1);if(typeof bagIsOpen==='function'&&bagIsOpen())bagClose();S=fresh();
 if(o.intro!==false&&(o.intro===true||INTRO()))return homeStart();
 p1Start();
}
function homeStart(){
 HOME=homeFresh();hintShow(null);
 S.t=40;CYC.reset('0.Π0');S.cyc.sub='a';busy=false;
 goto('home',470,452);face=-1;place();clock();save();drawInv();$('#start').classList.remove('show');
 say([['','Σύρος, Ερμούπολη. Δώδεκα και σαράντα τη νύχτα.'],
  ['','Ο Άρης είναι λιμενοφύλακας στο Λιμεναρχείο της Σύρου. Γύρισε από τη βάρδια στις δέκα. Αύριο πιάνει πάλι στις οχτώ.']],homeHint,{key:null})}
function homeHint(){if(S.f.hint0)return;S.f.hint0=1;hintShow(HINT0);save()}
/* one of the small acts (the ring's second trigger counts them) */
function homeAct(id){if(S.f.vlaRing)return;HOME.acts.add(id);if(HOME.acts.size>=2&&HOME.act2==null)HOME.act2=HOME.t}
/* every frame in 0.Π0 (js/cycle.js frame): the ring's three triggers, the call or its question coming back after 15″ standing still */
function homeTick(dt){if(!S||S.scene!=='home')return;const f=S.f;HOME.t+=dt;
 const free=!busy&&!DLC&&!cuIsOpen()&&!document.querySelector('.ov.show')&&!(typeof bagIsOpen==='function'&&bagIsOpen());
 if(f.vlaQ==='no'&&!f.vlaBack&&f.vla0&&!f.pavSms){if(HOME.noAt==null)HOME.noAt=HOME.t;
  if(HOME.t-HOME.noAt>=20&&!busy&&!DLC&&!cuIsOpen())pavSms();return}
 if(!f.vlaRing){if(!f.hint0)return;
  const go=(HOME.lampAt!=null&&HOME.t-HOME.lampAt>=3)||(HOME.act2!=null&&HOME.t-HOME.act2>=20)||HOME.t>=90;
  if(go&&free)homeRing();return}
 const pend=PEND.has('home:phone')||!!(f.dl&&f.dl['home:phone']);
 if(pend&&free&&!moving){HOME.still+=dt;if(HOME.still>=15){HOME.still=0;CTX='home:phone';try{dlResume('home:phone')}finally{CTX=null}}}else HOME.still=0}
/* the buzz of the phone on the night table: a figure that comes back every 2.6 s (two pulses), at the level of the rest */
function homeVib(on){clearInterval(HOME.vib);HOME.vib=0;if(!on)return;const b=()=>{try{sfx('vibrate',{n:2,x:387})}catch(e){}};b();HOME.vib=setInterval(()=>{if(!S||!S.f.vlaRing||S.f.vlaOn||S.scene!=='home'){clearInterval(HOME.vib);HOME.vib=0;return}b()},2600)}
/* after the «no»: Παύλος writes — rhythm (a stumble, two buzzes at the level of the rest), never level */
function pavSms(){const f=S.f;if(f.pavSms)return;f.pavSms=1;try{SND.pulse.stumble()}catch(e){}try{sfx('vibrate',{n:2,x:387})}catch(e){}render();CYC.paint();save();
 say([['','Το κινητό δονείται δύο φορές. Μήνυμα.'],
  ['','«Παύλος: Ξεκινάω για την αποβάθρα. Η μικρή ανέβασε πάλι πυρετό, η Άννα θα μείνει μόνη μαζί της. Μην ανησυχείς, θα τα καταφέρω.»'],
  [A,'…'],[A,'Μισή ώρα δρόμο, μέσα στη βροχή. Και το μωρό με πυρετό.']],null,{key:null})}
/* he calls her back: from here on the night is the same as a «yes» — but it was not his first answer */
function vlaBackCall(){const f=S.f;if(f.vlaBack)return;f.vlaBack=1;render();CYC.paint();save();
 say([['','Παίρνεις τη Βλάχου. Σηκώνει με το πρώτο χτύπημα.'],[VL,'Βλάχου.'],
  [A,f.pavSms?'Εγώ, ο Άρης. Πείτε στον Παύλο να γυρίσει στο μωρό του. Πάω εγώ.':'Εγώ, ο Άρης. Το ξανασκέφτηκα. Πάω εγώ. Αφήστε τον Παύλο.'],
  [VL,'…'],[VL,f.pavSms?'Του το λέω τώρα. Είχε ήδη βγει.':'Καλά. Δεν τον είχα πάρει ακόμα.'],...VLA_LAST],null,{key:null})}
function homeRing(){const f=S.f,dark=!hmLamp();f.vlaRing=1;
 try{SND.pulse.stumble()}catch(e){}   /* one beat out of place — rhythm, never level (§0 Β) */
 homeVib(true);render();
 say([...(dark?[['','Στο σκοτάδι, το κινητό ανάβει πάνω στο κομοδίνο. Ένα άσπρο τετράγωνο φως στο ταβάνι.']]:[['','Το κινητό δονείται πάνω στο κομοδίνο.']]),
  ['','Στην οθόνη: «ΛΙΜΕΝΑΡΧΕΙΟ ΣΥΡΟΥ — Χ. ΒΛΑΧΟΥ».'],[A,'Η λιμενάρχισσα. Μεσάνυχτα. Δεν παίρνει για καλό.'],['','Το σηκώνεις.']],vlaPick,{key:null})}
function vlaPick(){const f=S.f;if(f.vlaOn)return;f.vlaOn=1;homeVib(false);
 try{SND.pulse.tighten(46,56,1,{den:1})}catch(e){}   /* ΣΦΙΞΙΜΟ 46 → 56 over a minute (the phase's want stays at 56 after it) */
 render();vlaTalk()}
function vlaTalk(){const f=S.f;
 say([[VL,'Λοιπόν. Άρη, η Βλάχου. Σε ξύπνησα;'],[A,'Όχι ακόμα.'],[VL,'Καλά. Άκου με, γιατί θα σ\' το πω μία φορά, με τη σειρά.'],
  [VL,'Ο φάρος της Αλκυόνης είναι σβηστός από τις έντεκα και δέκα.'],
  f.hWin?[A,'Γι\' αυτό δεν τον έβλεπα από το παράθυρο. Νόμιζα πως έφταιγε η βροχή.']:[A,'Σβηστός; Από τις έντεκα;'],
  [VL,'Στις έντεκα και σαράντα, η κυρα-Μαρία, που κρατάει το καφενείο στο λιμάνι του νησιού, άκουσε έναν γδούπο από τις Ξέρες. Είναι τα βράχια κάτω από τον φάρο.'],
  [VL,'Ήταν η «Γαλήνη», το καΐκι του Λευτέρη, ψαρά από την Αλκυόνη. Είχε ξεκινήσει για εδώ, για τη Σύρο. Ο καιρός χάλασε και γύρισε πίσω — και φάρο δεν βρήκε.'],
  [VL,'Το καΐκι κάθεται στα βράχια. Ο Λευτέρης αγνοείται.'],[A,'Κι ο φαροφύλακας;'],
  [VL,'Ο Στάθης. Τον πήρα στο κινητό του στις έντεκα και μισή· δεν σήκωνε. Η γιατρός του νησιού ανέβηκε στον φάρο να δει γιατί είναι σβηστός, και τον βρήκε στις δώδεκα και είκοσι στο γραφείο, με πυρετό σχεδόν σαράντα. Δεν ήξερε πού βρίσκεται.'],
  [VL,'Τον φέρνει τώρα εδώ, στο νοσοκομείο της Σύρου, με τη βάρκα του ιατρείου. Φτάνουν στην αποβάθρα του νοσοκομείου γύρω στη μιάμιση.'],
  [A,'Και τον φάρο ποιος τον ανάβει;'],
  [VL,'Εδώ είναι το περίεργο. Από τον Ιούνιο ο φάρος έχει ένα αυτόματο σύστημα, μιας εταιρείας από την Αθήνα. Το ανάβει και το σβήνει μόνο του.'],
  [VL,'Πήρα τον φάρο στις δώδεκα και μισή, να βρω άνθρωπο. Απάντησε το σύστημα. «Λυχνία λειτουργική. Καμία βλάβη.»'],
  [VL,'Η κυρα-Μαρία τον βλέπει σβηστό από το παράθυρό της. Το σύστημα λέει ότι ανάβει. Κάποιος από τους δύο κάνει λάθος.'],
  [VL,'Κι εγώ, από ένα γραφείο στη Σύρο, δεν ξέρω ποιος. Θέλω άνθρωπο εκεί, να το δει με τα μάτια του.'],
  [A,'Υπάρχει κανένα σκάφος έξω απόψε;'],
  [VL,'Ένα. Ο «Άγιος Νικόλαος», ψαροκάικο της Αλκυόνης. Βγήκε για ψάρεμα στις έξι το απόγευμα. Γυρίζει από το στενό, ακριβώς δίπλα στις Ξέρες, γύρω στις τρεις και σαράντα.'],
  [VL,'Ασύρματο δεν έχει, κι εκεί έξω το κινητό δεν πιάνει. Δεν μπορώ να τον ειδοποιήσω. Ο φάρος είναι ο μόνος τρόπος να ξέρει πού βρίσκεται.'],
  [A,'Το περιπολικό;'],
  [VL,'Το ΛΣ-412 είναι νότια της Νάξου. Ρυμουλκεί ένα φορτηγό που έμεινε χωρίς μηχανή. Δεν γυρίζει πριν από τις τρεις.'],
  [VL,'Πλοίο της γραμμής δεν υπάρχει τέτοια ώρα. Το μόνο σκάφος που πάει απόψε στην Αλκυόνη είναι η βάρκα της γιατρού, όταν γυρίσει άδεια. Της μίλησα. Θα σε πάρει.'],
  [VL,'Την επιφυλακή την έχει ο Παύλος. Αλλά ο Παύλος έχει μωρό δύο μηνών και μένει στην Άνω Σύρο, μισή ώρα δρόμο. Εσύ μένεις πάνω από την αποβάθρα.'],
  [VL,'Δεν σε διατάζω, Άρη. Είσαι εκτός βάρδιας. Σε ρωτάω.']],vlaAsk,{key:'home:phone'})}
const VLA_NOTE='00:40 — Η Βλάχου: ο φάρος της Αλκυόνης σβηστός από τις 23:10. Η «Γαλήνη» του Λευτέρη στις Ξέρες, ο Λευτέρης αγνοείται. Ο Στάθης με πυρετό, τον φέρνει η γιατρός στη Σύρο. Το σύστημα του φάρου λέει «καμία βλάβη». Ο «Άγιος Νικόλαος» περνά στις 03:40, χωρίς ασύρματο. Αποβάθρα στη 01:30.';
/* «Μπορείς να πας;» — waits for the player (§0 Γ: no timer, no answer for him); set aside, back with its ↺ (the phone's touch, or 15″) */
const VLA_LAST=[[VL,'Λοιπόν. Στη μιάμιση, στην αποβάθρα του νοσοκομείου, στην άκρη του λιμανιού. Η γιατρός λέγεται Ελένη.'],
 [VL,'Στο νησί πήγαινε πρώτα στην κυρα-Μαρία, στο καφενείο. Τους ξέρει όλους. Θα σου πει πώς μπαίνεις στον φάρο.'],
 [VL,'Θα ειδοποιήσω και το σύστημα του φάρου ότι έρχεσαι. Θα του δώσω και το κινητό σου, να σε βρίσκει αν δει κάτι.'],
 [VL,'Πάρε και τον ασύρματο. Στο στενό το κινητό πιάνει όποτε θέλει.'],
 [VL,'Κι όταν φτάσεις, κοίτα το ρολόι σου. Θέλω ώρες. Γραπτώς, το πρωί.'],
 ['','Κλείνει πριν προλάβεις να πεις «καληνύχτα».'],[A,'Τρεις και σαράντα. …Εντάξει.']];
function vlaAsk(){const f=S.f;note(VLA_NOTE);
 const pick=(v,lines,tail)=>()=>{f.vlaQ=v;render();CYC.paint();
  say([...lines,...(tail||VLA_LAST)],vlaEnd,{key:null})};   /* a cinematic: it goes on while he dresses */
 ask(VL,'Μπορείς να πας;',[
  {t:'«Πάω. Σε δέκα λεπτά είμαι κάτω.»',fn:pick('go',[[VL,'Καλά. Ευχαριστώ, Άρη.']])},
  {t:'«Πάω — αν μου το δώσετε γραπτώς. Διαταγή, με ώρα.»',fn:pick('order',[[VL,'…'],[VL,'Λοιπόν. Αν το θέλεις έτσι. Θα την έχεις στο κινητό πριν φτάσεις στην αποβάθρα.']],
   [...VLA_LAST,['','Το κινητό δονείται. «ΔΙΑΤΑΓΗ ΥΠΗΡΕΣΙΑΣ — 00:47. Λιμενοφύλακας Άρης: μετάβαση στην Αλκυόνη, έλεγχος του φάρου.»'],[A,'Με ώρα. Αν στραβώσει, δεν το αποφάσισα εγώ.']])},
  {t:'«Όχι. Πάρτε τον Παύλο — η επιφυλακή είναι δική του.»',fn:pick('no',[[VL,'…'],[VL,'Έχεις δίκιο. Είναι δική του. Θα τον ξυπνήσω.'],[VL,'Καληνύχτα, Άρη.'],['','Κλείνει.']],[])}
 ],null,{key:'home:phone',redo:'vlaAsk',reT:'Άρη; Είσαι ακόμα εκεί; Χρειάζομαι μια απάντηση. Μπορείς να πας;'})}
function vlaEnd(){const f=S.f;if(f.vla0)return;f.vla0=1;note(VLA_NOTE);render();CYC.paint();save()}
/* the small acts (SCENARIO §3.0 Π0α), before and after the call */
function homeWin(){const f=S.f;
 if(f.vlaQ)return say([[A,'Δεν ήταν η βροχή. Ήταν σβηστός.']]);
 if(f.hWin)return say([[A,'Ένα. Δύο. Τρία… οχτώ. Τίποτα. Πολλή βροχή απόψε.']]);
 f.hWin=1;homeAct('window');
 say([['','Βροχή στο τζάμι. Κάτω, τα φώτα της Ερμούπολης και δύο καράβια δεμένα στο λιμάνι.'],['','Νότια, πέρα από το λιμάνι, η θάλασσα είναι μαύρη ως τον ορίζοντα.'],
  [A,'Κάθε βράδυ από εδώ φαίνεται ένα φως, μακριά, χαμηλά. Ο φάρος της Αλκυόνης.'],[A,'Μία αναλαμπή κάθε οχτώ δευτερόλεπτα. Τις μετράω ώσπου να με πάρει ο ύπνος.'],[A,'Απόψε δεν φαίνεται. Η βροχή, μάλλον.']])}
function homeAlarm(){const f=S.f;
 if(f.vlaQ)return say([[A,vlaGoing(f)?'Εφτά. Δεν θα χρειαστεί.':'Εφτά. Αν κλείσω μάτι.']]);
 if(f.hAlarm)return say([['','Κουρδισμένο για τις εφτά.']]);
 f.hAlarm=1;homeAct('alarm');try{sfx('key',{x:hx})}catch(e){}
 say([['','Ένα παλιό ξυπνητήρι με κλειδί. Το κουρδίζεις για τις εφτά.'],[A,'Εφτά. Έξι ώρες ύπνος — αν έρθει.']])}
function homeFrame(){const f=S.f;if(!f.hFrame){f.hFrame=1;homeAct('frame');
  return say([['','Στο ράφι, μια κορνίζα γυρισμένη ανάποδα. Από τον χειμώνα που ήρθες από τη Σχοινούσα δεν την έχεις γυρίσει.'],[A,'Όχι απόψε.']])}
 say([[A,'Όχι απόψε.']])}
function homeUniform(){const f=S.f;
 if(!vlaGoing(f)){homeAct('uniform');return say([[A,'Η στολή. Για αύριο.']])}
 if(f.uniform)return say([['','Η καρέκλα, άδεια. Τη στολή τη φοράς.']]);
 f.uniform=1;render();try{sfx('paper',{x:hx})}catch(e){}save();
 say([['',hmLamp()?'Ντύνεσαι. Τα κουμπιά τα βρίσκεις από μνήμης.':'Ντύνεσαι στο σκοτάδι. Τα κουμπιά τα βρίσκεις από μνήμης.']])}
function homeRadio(){const f=S.f;
 if(!vlaGoing(f)){homeAct('radio');return say([[A,'Ο φορητός ασύρματος της υπηρεσίας. Φορτίζει. Πέντε βατ· στη θάλασσα πιάνει μόνο λίγα μίλια, αλλά δεν κόβεται ποτέ.']])}
 if(f.vhf)return say([['','Η βάση, άδεια. Ο ασύρματος είναι στη ζώνη σου.']]);
 f.vhf=1;render();try{sfx('key',{x:hx})}catch(e){}save();   /* on the belt — never in the satchel (§13 Κ3.Τ) */
 say([['','Τον βγάζεις από τη βάση και τον κουμπώνεις στη ζώνη. Κανάλι 16, το κανάλι κινδύνου.'],[A,'Στη θάλασσα, μόνο αυτός δεν κόβεται.']])}
function homePhone(){const f=S.f;
 if(f.vlaRing&&!f.vlaOn)return vlaPick();   /* he answers before the ring's lines are over */
 if(f.vlaOn&&!f.vlaQ){DLRE=true;try{vlaAsk()}finally{DLRE=false}return}   /* nothing left unsaid: her question again, with its ↺ */
 if(f.vlaQ==='no'&&!f.vlaBack){if(f.vla0)return vlaBackCall();return}   /* her last words are still running, or: he calls her back */
 if(f.vla0)return say([[A,'Η Βλάχου έκλεισε. Στη μιάμιση, στην αποβάθρα.']]);
 if(f.vlaOn)return;   /* her last lines are still running */
 homeAct('phone');say([[A,'Δώδεκα και σαράντα. Κανένα μήνυμα. Καλά.']])}
function homeLamp(){const f=S.f;
 if(!f.hDark){f.hDark=1;f.hLamp=1;if(HOME.lampAt==null)HOME.lampAt=HOME.t;
  try{SND.pulse.thin(1)}catch(e){}   /* one bar thinner, the same level (§0 Β) */
  render();CYC.paint();save();
  return say([['','Σβήνεις τη λάμπα. Το δωμάτιο γεμίζει με τον ήχο της βροχής.']])}
 f.hDark=0;render();CYC.paint();save();say([['','Ανάβεις ξανά τη λάμπα.']])}
function homeDoor(){const f=S.f;
 if(!f.vlaRing){homeAct('door');return say([[A,'Πουθενά δεν πάω. Ύπνος.']])}
 if(!f.vlaQ)return say([[A,'Πρώτα να της απαντήσω.']]);
 if(!vlaGoing(f))return say([[A,f.pavSms?'Πρώτα να ξαναπάρω τη Βλάχου.':'Είπα όχι. Ύπνος.']]);
 if(!f.uniform)return say([[A,'Με τις παντόφλες; Πρώτα η στολή.']]);
 if(!f.vhf)return say([[A,'Κι ο ασύρματος. Χωρίς αυτόν, στη θάλασσα είμαι κουφός.']]);
 homeLeave()}
function homeLeave(){const f=S.f;if(f.homeOut)return;f.homeOut=1;vlaEnd();homeVib(false);hintShow(null);try{sfx('door',{x:hx})}catch(e){}
 say([['','Κλειδώνεις πίσω σου.']],()=>{S.t=85;clock();save();
  cardShow('01:25','Μία και είκοσι πέντε. Κατεβαίνεις τα σκαλιά της Ερμούπολης προς το λιμάνι, μέσα στη βροχή.',p0Bridge)},{key:null})}
/* Ζ11α → Π1: until Ζ11β1 the way out of the house goes straight on to today's arrival (02:10) — the Π0β quay of the hospital
   (`syrosQuay`) and the Π0γ crossing (`crossing`) go HERE in Ζ11β1. The night from there is the one newGame() gave before Ζ11α, plus
   the flags of Π0 (vla0, vlaQ, uniform, vhf, hLamp…) and the 00:40 note. */
function p0Bridge(){const f=S.f;if(!f.homeOut)return;cardEnd();homeVib(false);clearTimeout(CARDT);if(!f.vla0){f.vla0=1;note(VLA_NOTE)}
 ['hDark','vlaRing','vlaOn','homeOut'].forEach(k=>delete f[k]);if(f.dl)delete f.dl['home:phone'];
 p1Start()}
/* after a load in 0.Π0 (js/cycle.js resume): the timers again; a ring or a question cut by the save comes back */
function homeResume(){const f=S.f;HOME=homeFresh();homeVib(false);
 if(f.homeOut)return setTimeout(()=>{if(CYC.is('0.Π0'))p0Bridge()},0);
 if(f.vlaQ&&!f.vla0){f.vla0=1;note(VLA_NOTE)}
 if(f.vlaRing&&!f.vlaOn)return setTimeout(()=>{if(CYC.is('0.Π0')&&!f.vlaOn)vlaPick()},400);
 if(f.vlaOn&&!f.vlaQ&&!(f.dl&&f.dl['home:phone']))dlMark('home:phone',{q:'vlaAsk'})}
/* the arrival at 02:10 (Π1): what newGame() did before Ζ11α — from the intro's bridge, or straight away when the intro is skipped */
function p1Start(){
 S.f.elePenM=1;S.t=130;CYC.reset();hx=482;hy=418;face=1;busy=false;goto('harbor',482,418);face=1;place();   /* Ζ9ε1 (Κριτής): he lands at the quay's end, by her boat — the wrist is within reach */S.t=130;clock();save();   /* Ζ3: the night begins at 02:10 (§1: Π 02:10–02:13) — arriving costs no minutes */drawInv();$('#start').classList.remove('show');
 /* Ζ4 — Π1 (SCENARIO §3): the doctor's boat goes back to Syros; the lighthouse is dark; ninety minutes. One small line of how to play
    (the rest is in «Βοήθεια»). The boat's engine thins into the swell — a sound for Ζ9 (no engine voice in js/audio.js yet). */
 /* Ζ9δ2: Ελένη first, from her boat at the quay's end (P1BOAT 1: her figure at the helm, the lamp on its pole); then the boat out on the
    water (2) while the engine thins into the swell; gone with the last line (or after 60″ — a cinematic never holds him) */
 P1BOAT=1;P1T0=performance.now();render();
 say([['','Νησί Αλκυόνη. Δύο και δέκα τα ξημερώματα.'],[EL,'Πήδα. Τώρα, με το κύμα.'],['','Πηδάς. Η πέτρα γλιστράει, αλλά κρατάει.'],
  /* Ζ9ε1 (Κριτής): the one line of how to play comes as soon as he stands on the quay, not after the departure */
  /* Ζ11α: not again if it was said at home (S.f.hint0) */
  ...(S.f.hint0?[]:[['','Πάτα για να περπατήσεις· διπλό πάτημα για να τρέξεις. Οι κουβέντες προχωρούν μόνες τους — ένα πάτημα πάνω τους τις επιταχύνει. Όταν σε ρωτούν κάτι, περιμένουν εσένα. Μπορείς να φύγεις όποτε θέλεις.']])],p1Ele,{key:null});
}
/* ---------- Ζ9ε1 — Π1 «η πρώτη ματιά» (docs/SCENARIO.md §13; PROGRESS.md §10) ----------
   After the jump: the bow lamp swings on the swell and lights her face (P1GLANCE: a warm glow on her figure in the boat, her portrait
   lit by the lamp); both stop in the middle of a sentence and the two rhythms stumble — Aris's next heart and her next beat are dropped
   (SND.pulse.stumble, the same level); her two fingers on his wrist a moment too long («Εκατόν δέκα»); her pen, chewed cap («Γράψ' το.
   Με ώρα.» — item `pen`, S.f.elePen = 'ele'); before she unties, «Μαρία! Τάισέ τον» to the café's door (S.f.eleCall) and the
   telephone of the café (the way she will reach him in Κ2.Α). SUBTEXT: neither says what this is — Nikos's rule (§10).
   Not a cinematic: the talk belongs to her (key 'harbor:ele', drop) — a click elsewhere makes it vanish at once (§0 Γ); the boat then
   leaves, and the pen waits on the bollard for kyra-Maria to hand over at his next touch of her (elePenMaria, the second source). */
function p1Ele(){if(!P1BOAT)return p1Go();
 const away={key:'harbor:ele',drop:1,onLeave:p1Left};
 say([[EL,'Μπράβο. Της πόλης, αλλά πηδάς.'],[A,'Ευχαριστώ, γιατρέ.'],[EL,'Ελένη. «Γιατρέ» με λένε όσοι πονάνε.']],()=>{
  S.f.eleSeen=1;P1GLANCE=true;render();
  try{SND.elePulse(true,{sync:0});SND.loveSync(0);SND.pulse.stumble()}catch(e){}   /* a beat lost — rhythm, never level (§0 Β) */
  say([['','Η λάμπα της πλώρης πέφτει στο πρόσωπό της.'],[EL,'Γυρίζω στον—'],[A,'Εγώ θα—'],
   ['','Σου πιάνει τον καρπό. Δύο δάχτυλα. Μια στιγμή παραπάνω απ\' όσο χρειάζεται.'],
   [EL,'Εκατόν δέκα. Απ\' τη θάλασσα είναι αυτό;','race'],   /* Ζ9ε1 (Κριτής): «110» heard — one bar of his pulse races (SND.pulse.race, the same level) */
   [A,'…Απ\' τη θάλασσα.'],[EL,'Γυρίζω στον Στάθη. Τριάντα εννιά και οχτώ.'],[EL,'Κι εσύ… ό,τι δεις απόψε—']],()=>{
   elePenGot('ele');
   say([['','Σου δίνει ένα στυλό. Το καπάκι του, μασημένο.'],[EL,'Γράψ\' το. Με ώρα.'],
    [EL,'Τα μηχανήματα ξεχνάνε μόλις τους πέσει το ρεύμα. Το τετράδιο όχι.'],
    [EL,'Μαρία! Τάισέ τον. Της πόλης είναι.'],
    [EL,'Το κινητό εδώ πιάνει όποτε θέλει. Αν χρειαστεί, το τηλέφωνο της Μαρίας — μόνο αυτό απαντάει τέτοια ώρα.']],()=>{S.f.eleCall=1;p1Go()},away)},away)},away)}
/* the pen in his pocket (from her hand, or from kyra-Maria's — the second source) */
function elePenGot(from){if(S.f.elePen)return;S.f.elePen=from;delete S.f.elePenM;give('pen');try{sfx('paper',{x:hx})}catch(e){}save()}
/* he walked away while she was talking: the talk is gone (§0 Γ); she unties, and the pen stays on the bollard for Maria */
function p1Left(){if(!P1BOAT)return;
 /* Ζ9ε1 (Κριτής): a click on the ground — the departure goes on while he walks; a touch of something (Maria…) — the boat leaves now, and
    the departure's lines wait until he is free again, so nothing he walked to cuts them */
 if(!DLC&&!arrive)return p1Go();p1Off();p1Wait(Date.now())}
let P1NARR=false;
function p1Wait(t0){if(P1NARR||!S||Date.now()-t0>180000)return;
 if(S.scene==='harbor'&&!DLC&&!busy&&!moving&&!cuIsOpen()&&!(typeof bagIsOpen==='function'&&bagIsOpen()))return p1Go();setTimeout(()=>p1Wait(t0),500)}
/* her boat leaves; the lamp no longer on her face; her pulse goes with the boat (an equal-level crossfade back into Aris's heart) */
function p1Off(){if(!P1GLANCE&&P1BOAT!==1)return;P1GLANCE=false;if(P1BOAT===1){P1BOAT=2;P1T0=performance.now()}if(S&&S.scene==='harbor'&&!busy)render();
 setTimeout(p1End,RM.matches?20000:50000)}   /* a cinematic never holds him: out of sight in 50″ at most */
function p1End(){if(!P1BOAT&&!P1GLANCE)return;P1GLANCE=false;P1BOAT=0;try{SND.elePulse(false)}catch(e){}if(S&&S.scene==='harbor'&&!busy)render()}
function p1Go(){if(P1NARR)return;P1NARR=true;p1Off();
 say([['','Η βάρκα της γιατρού γυρίζει στη Σύρο. Την ακούς να φεύγει, ώσπου δεν ξέρεις πια αν ακούς μηχανή ή θάλασσα.'],   /* Ζ9α1: the island's doctor is Ελένη (§0 Η) */
  ['','Ο φάρος στον κάβο είναι σβηστός. Στις Ξέρες, κάτω από τον κάβο, ένα καΐκι κάθεται στραβά.'],[A,'Δύο και δέκα. Το επόμενο περνάει στις τρεις και σαράντα.'],[A,'Ενενήντα λεπτά. …Εντάξει.']],p1End,{key:null})}
/* Ζ9ε1 — the second source of the pen (§0 Γ): he walked off before she gave it (or the night was loaded in the middle of Π1) — at his
   next touch of kyra-Maria (the harbour or the café; never at the dawn, where Ελένη is herself) she hands it over, then talks on */
function elePenMaria(){
 if(S.f.elePen||has('pen')||!S.f.elePenM||P1BOAT)return false;   /* Ζ9ε1 (Κριτής): only once her boat is out of sight — not seconds after it untied */
 if(typeof CYC!=='undefined'&&CYC.is('4.Α','4.Τ','5.Κ'))return false;
 elePenGot('maria');
 say([[M,'Στάσου. Αυτό είναι δικό σου.'],['','Σου δίνει ένα στυλό. Το καπάκι του, μασημένο.'],[M,'Η γιατρός το άφησε στη δέστρα, για σένα. Είπε «με ώρα». Εσύ ξέρεις.'],
  [A,'…Ξέρω.'],[M,'Το στυλό της. Ούτε στον γιατρό της Σύρου δεν το δανείζει, να ξέρεις.']],mariaTalk);return true}
/* ---------- Ζ9ε2 — the love story, cycles 1–3 (docs/SCENARIO.md §13: Κ1.Σ, Κ1.Α, Κ2.Α, Κ2.Τ–Κ3, Κ3.Τ → Κ4.Σ) ----------
   SUBTEXT (Nikos's rule, §10): neither of them ever says what this is; only the others hint (Maria teases, ΑΡΓΟΣ counts, Markos sneers).
   Her pulse (SND.elePulse) is heard only as rhythm, at the same level as Aris's heart (§0 Β) — and never in 2.Τ, 3.Σ, 3.Λ, 3.Α, where
   the machine has her only as numbers (eleMuted: the guard of every use below, and of the pen's close-up in js/bag.js). */
const ELE_MUTE=['2.Τ','3.Σ','3.Λ','3.Α'];
function eleMuted(){return typeof CYC!=='undefined'&&CYC.is(...ELE_MUTE)}
/* Κ1.Σ: a few seconds of her pulse, far from his (sync .15) — the half smile in the middle of the search */
function elePenPulse(){if(eleMuted())return false;try{if(!SND.pulse.state().ele.on)SND.elePulse(true,{hold:12,sync:.15})}catch(e){}return true}
/* the hour in words, the way Aris says it to himself («Δύο και δεκαεφτά») */
function hmWords(t){t=Math.floor(t);const h=Math.floor(t/60)%24,m=t%60,
 U=['','ένα','δύο','τρία','τέσσερα','πέντε','έξι','εφτά','οχτώ','εννιά'],T=['δέκα','έντεκα','δώδεκα','δεκατρία','δεκατέσσερα','δεκαπέντε','δεκαέξι','δεκαεφτά','δεκαοχτώ','δεκαεννιά'],
 D={2:'είκοσι',3:'τριάντα',4:'σαράντα',5:'πενήντα'},H={1:'Μία',2:'Δύο',3:'Τρεις',4:'Τέσσερις',5:'Πέντε',6:'Έξι'};
 const mw=m===0?'':m<10?U[m]:m<20?T[m-10]:D[Math.floor(m/10)]+(m%10?' '+U[m%10]:'');
 return (H[h]||String(h))+(m?' και '+mw:' ακριβώς')}
function penU(){if(!S.f.penU||typeof S.f.penU!=='object')S.f.penU={};return S.f.penU}   /* which uses were said (once each) — not a story flag */
/* Κ1.Σ — her pen used on the monument, the logbook (Κ1.Σ8), the board before the switches; anywhere else, the one half line.
   Each once (then the half line); a glance (drop: nothing kept if he walks on). */
function penUse(k){const f=S.f,u=penU(),o={drop:1};
 if(k==='mon'&&!u.mon){u.mon=1;elePenPulse();
  return say([[A,'Ένα οχτώ οχτώ εφτά. Το γράφω στην παλάμη. …Με ώρα, θα έλεγε. '+hmWords(S.t)+'.']],()=>note('Μνημείο: η Μεγάλη Θύελλα έγινε το 1887.'),o)}
 if(k==='log'&&!u.log){u.log=1;elePenPulse();sfx('paper',{x:hx});
  return say([['','Στο περιθώριο, κάτω από το «22:40» του Στάθη, γράφεις: «'+hm(S.t)+' — Άρης. '+(beamOn()?'Ο φάρος γυρίζει.':'Ο φάρος σβηστός.')+'»'],[A,'Το τετράδιο όχι, είπε. Εντάξει. Τώρα έχει κι εμένα.']],null,o)}
 if(k==='box'&&!f.power&&!lit()){
  /* Κριτής Ζ9ε1 (μη-φραγμός 6): the order only once he knows it — from the keeper's logbook (S.f.log, its note «Σειρά διακοπτών») */
  if(!f.log)return say([[A,'Τι να γράψω; Δεν ξέρω ακόμα τι θέλει αυτό το κουτί.']],null,o);
  if(!u.box){u.box=1;elePenPulse();return say([[A,'Β, Γ, Α. Το γράφω στο χέρι. Το μελάνι της γλιστράει στον ιδρώτα.']],null,o)}}
 const first=!u.any;u.any=1;if(first)elePenPulse();
 say([[A,'Όχι. Αυτό είναι για να γράφω. Με ώρα.']],null,o)}
/* line cues of the love story (js/engine.js sayStep → loveCue): 'ele35' her pulse on the line (Κ2.Α), 'sync5' a step closer (the
   «02:10»), 'eleOff' her pulse goes, 'stumble' one beat of each lost where her voice breaks (the VHF), 'vhf' the static; joined by '+' */
let ELECALL=false;   /* Κ2.Α: her part of the call is on the line — the breath's cap lets it end (js/cycle.js breathTick) */
function eleOn(sync){if(eleMuted())return;try{SND.elePulse(true,{sync});SND.loveSync(sync)}catch(e){}}
function eleOff(){ELECALL=false;try{SND.elePulse(false)}catch(e){}}
function loveCue(c,w){
 if(typeof c==='string')for(const k of c.split('+')){
  if(k==='ele35'){ELECALL=true;eleOn(.35)}else if(k==='sync5'){try{if(SND.pulse.state().ele.on)SND.loveSync(.5)}catch(e){}}
  else if(k==='eleOff')eleOff();else if(k==='stumble'){try{SND.pulse.stumble()}catch(e){}}else if(k==='vhf')sfx('vhf')
  /* Ζ9ε3 */
  else if(k.startsWith('eleK')){try{if(!SND.pulse.state().ele.on){ELECALL=true;eleOn(parseFloat(k.slice(4))||.35)}}catch(e){}}   /* her pulse back on her line (a ↩) */
  else if(k==='eleLamp')eleOn(.6);else if(k==='sync1'||k==='syncH'||k==='sync0'){const v=k==='sync1'?1:k==='syncH'?.5:0;try{if(!SND.pulse.state().ele.on)eleOn(v);else SND.loveSync(v)}catch(e){}}
  else if(k==='ele0')eleOn(0);else if(k==='vhfOn'){VHF=true;vhfShow(true)}else if(k==='vhfOff'){VHF=false;vhfShow(false)}
  else if(k==='penB')S.f.elePenB=1;else if(k==='noneB')S.f.eleNoneB=1;else if(k==='clk352'){S.t=Math.max(S.t,352);clock()}}   /* the hour she writes is the clock's */
 if(VHF)vhfRx(/\(ασύρματος\)$/.test(String(w||'')))}
/* Κ2.Α — after the page and «Και κοιμήσου λίγο»: her question about him (it waits, §0 Γ). Walked away from: Lefteris, holding the
   receiver, says she is waiting (↩) and she asks it in other words (↺); after a load, redo. If the twist (Κ2.Τ) comes with it still
   unanswered, eleAns = 'none' and it is never asked again (stCall → eleWhyLost). */
function eleWhy(){const f=S.f;
 if(f.eleAns)return false;
 if(typeof CYC!=='undefined'&&!CYC.is('2.Α')){eleWhyLost();return typeof lefK2==='function'?lefK2():false}   /* an old save past the breath */
 f.eleWhyQ=1;if(!f.eleT)f.eleT=S.t;ELECALL=true;
 const on=()=>{ELECALL=true;eleOn(.35)};if(!DLRE)on();   /* Ζ9ε3 (μη-φραγμός 5 of Ζ9ε2): on ↺ her pulse re-enters with her question, after Lefteris's line (o.onAsk) */
 const pick=(v,t,L)=>({t,fn(){f.eleAns=v;eleTail(L)}});
 ask(EL,'Γιατί ήρθες εσύ απόψε; Δεν ήταν βάρδια σου.',[
  pick('asked','«Το ζήτησα. Δεν κοιμάμαι τα βράδια.»',[[EL,'Από πότε;'],[A,'Από έναν χειμώνα. Σε άλλο νησί. Δεν πρόλαβα κάποιον.'],[EL,'…Αυτό το γράφω χωρίς ώρα.']]),
  pick('cover','«Ο Παύλος έχει μωρό δύο μηνών. Του είπα να μείνει.»',[[EL,'Καλός άνθρωπος. Ή κανείς δεν σε περιμένει σπίτι.'],[A,'…Και τα δύο.']]),
  pick('chance','«Έτυχε.»',[[EL,'Τίποτα δεν τυχαίνει στις δύο τα ξημερώματα, Άρη. …Καλά. Έτυχε.']])
 ],[[EL,'Κάτι ακόμα. Δεν είναι για το τετράδιο.']],{key:'cafe:lef',redo:'eleWhy',away:'eleWhyBack',re:[[L,'Η γιατρός. Σε ρώτησε κάτι. Περιμένει.']],reT:'Λοιπόν; Γιατί εσύ, απόψε;',onLeave:eleOff,onAsk:on})}
function eleWhyBack(){DLRE=true;try{eleWhy()}finally{DLRE=false}return true}   /* the same session: her pulse comes back with her voice */
function eleWhyLost(){const f=S.f;if(!f.eleWhyQ||f.eleAns)return;f.eleAns='none';
 const p=PEND.get('cafe:lef');if(p&&p.kind==='ask'&&p.o&&p.o.redo==='eleWhy')PEND.delete('cafe:lef');
 const m=f.dl&&f.dl['cafe:lef'];if(m&&m.q==='eleWhy')dlMark('cafe:lef',null)}
/* Ζ9ε3 (μη-φραγμός 2 of Ζ9ε2): each of her lines carries 'eleK' — walked away inside the tail and back (↩), her pulse comes back on her
   next line (at .35 before «02:10», .5 after); a line that finds it on changes nothing */
function eleTail(pre){const f=S.f,k=(L,v)=>L.map(l=>l[0]===EL&&!l[2]?[l[0],l[1],'eleK'+v]:l);
 say([...k(pre,'.35'),[EL,'Σ\' έγραψα στο τετράδιο. 02:10.','eleK.5+sync5'],...k([[EL,'Δεν ξέρω γιατί το έγραψα. Δεν ήσουν ασθενής.'],
  ...(f.eleSeen&&f.elePen==='ele'?[[A,'Εκατόν δέκα, είχες πει.'],[EL,'Είχα πει.']]   /* he heard «110» and had the pen from her hand */
   :f.elePen==='maria'?[[A,'Το στυλό σου το \'χω. Η κυρα-Μαρία μου το \'δωσε.'],[EL,'Το ξέρω. Της το φώναξα από τη βάρκα. Κι εσύ είχες κιόλας φύγει.']]
   :[[EL,'Έφυγες πριν σου πω «καλή νύχτα». Δεν ήταν.']]),   /* no pen at all (an old save, or still with Maria) */
  [EL,'Το Λιμενικό βγαίνει για τη «Γαλήνη». Θα είμαι μέσα, με την τσάντα. Κανάλι 16, αν χρειαστεί.']],'.5'),
  ['','Κλείνει πριν της πεις «εντάξει». Η κυρα-Μαρία κρεμάει το ακουστικό σαν να βάζει μωρό στην κούνια.','eleOff'],
  [M,'Τα \'λεγες, τα \'λεγες… Κι ο καφές σου κρύωσε.']],eleWhyDone,{key:'cafe:lef',onLeave:eleOff})}
function eleWhyDone(){eleOff();note('Η Ελένη θα είναι στο σκάφος του Λιμενικού, για τη «Γαλήνη». Κανάλι 16.');save()}
/* Κ3.Τ → Κ4.Σ — the handheld VHF on his belt (analogue: ΑΡΓΟΣ does not hold it): at the first change of scene after Κ3.Τ (js/cycle.js
   k4), a cinematic while he runs; a small lamp with a waveform in the stage's corner while it speaks (#vhf — never a portrait). Her pulse
   at sync .6, one beat of each lost at the two breaks of her voice; the static at the channel's own level. → S.f.eleRadio */
let VHF=false;
function vhfEl(){let e=document.getElementById('vhf');if(e)return e;const st=document.getElementById('stage');if(!st)return null;
 e=document.createElement('div');e.id='vhf';e.className='vhf';e.setAttribute('aria-hidden','true');
 e.innerHTML='<svg viewBox="0 0 64 36"><rect class="vb" x="1" y="5" width="18" height="30" rx="3"/><path class="va" d="M5 5V1"/><circle class="vl" cx="14" cy="10" r="2.4"/>'
  +'<path class="vg" d="M5 16h10M5 20h10M5 24h10"/><text class="vc" x="10" y="32" text-anchor="middle">16</text>'
  +[0,1,2,3,4,5,6].map(i=>`<rect class="vw" style="--i:${i}" x="${25+i*5.4}" y="9" width="3" height="18" rx="1.2"/>`).join('')+'</svg>';
 st.append(e);return e}
function vhfShow(on){const e=on?vhfEl():document.getElementById('vhf');if(!e)return;e.classList.toggle('on',!!on);if(!on)e.classList.remove('rx')}
function vhfRx(on){const e=document.getElementById('vhf');if(e)e.classList.toggle('rx',!!on)}
function eleRadio(){const f=S.f;if(f.eleRadio||!f.k3out||f.lit)return false;f.eleRadio=1;VHF=true;vhfShow(true);
 eleOn(.6);sfx('vhf');
 say([['','Στη ζώνη σου, ο ασύρματος ξυπνά. Παράσιτα. Μετά φωνές.'],
  ['Λιμενικό (ασύρματος)','…Λιμενικό τέσσερα-ένα-δύο. Ψάχνουμε τη σημαδούρα των Ξερών. Ορατότητα μηδέν. Ο φάρος—'],
  [EL+' (ασύρματος)','—δεν βλέπω τίποτα από δω. Άρη, αν ακ—'],
  ['','Παράσιτα.','vhf+stumble'],
  [A,'Ένα. Δύο. …Εντάξει.','stumble']],eleRadioEnd,{key:null});save();return true}
function eleRadioEnd(){VHF=false;vhfShow(false);eleOff()}

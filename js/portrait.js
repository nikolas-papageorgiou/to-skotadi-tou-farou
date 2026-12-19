/* Το Σκοτάδι του Φάρου — Γ4β dialogue portraits (classic script; shares the global scope with the other js/ files).
   A small dark ink-and-light portrait beside the speaker's name in #dlg (#pt), lit from ONE side by the scene's key light
   (moon silver outside, lantern gold in the cave / once the lamp burns inside). Original SVG built in code, unique ids.
   Speakers: Άρης, Κυρα-Μαρία, Νίκος, Λευτέρης, Δανάη, Βλάχου (faces with expressions: neutral, fear, grief, hard, relief);
   Ζ9δ1: Δανάη (9, a hospital bed in Syros: fringe and two short plaits, a star clip, the gown and the hospital bracelet) and
   κυρία Βλάχου (the harbour master, fifties: short grey hair, navy uniform with a shoulder board, reading glasses on a cord);
   Ζ9δ2: Ελένη, the island's doctor (Ζ9ε1: about thirty-eight: dark hair pulled back into a low bun with one grey streak and a loose strand,
   reading glasses pushed up into the hair, an oilskin coat with its collar up over a jumper, a stethoscope round the neck);
   a line whose 4th slot is 'fake' is ΑΡΓΟΣ wearing her voice — a phone and a waveform, as every synthetic voice (never her face);
   ΑΡΓΟΣ: no face — a cheap grey box with its red eye (green phosphor in «σύμβουλος», dim after «kill»);
   Μάρκος Αλεξίου: a phone and a voice waveform (a synthetic voice — never a face); Η συνείδησή σου: Aris's own face in
   a cracked mirror, cold; the narrator ('') has none.
   Expression: an optional 4th slot of a dialogue line ([who,text,cue,expr]), else a table keyed by the line's opening
   words (PEX), else a keyword heuristic. Story text, flags, choices and endings are untouched.
   API: ptShow(who,text,expr) · ptHide(). Classes on #pt: .pt.on.p-<who>.x-<expr>; data-who / data-x for tests. */
const PT=(()=>{
 const el=document.getElementById('pt');
 const WHO={'Άρης':'aris','Κυρα-Μαρία':'maria','Νίκος':'nikos','Λευτέρης':'lef','ΑΡΓΟΣ':'argos','Μάρκος Αλεξίου':'marcos','Μάρκος':'mark','Η συνείδησή σου':'self','Δανάη':'danai','Βλάχου':'vla','Ελένη':'ele'};   // Ε4: «Μάρκος» is the real man in the cell (a face); «Μάρκος Αλεξίου» stays ΑΡΓΟΣ's synthetic voice (a phone)
 /* explicit expressions, keyed by speaker + the opening words of the line */
 const PEX={   /* Ζ9β2: matched again to the lines as they are now (Ζ9α–Ζ9β1 rewrote many openings): the dead keys went, the strong
                beats (fear, grief, anger, relief — and the warm jokes of the breaths, drawn as relief) are named; `--only pex` fails on a key
                that no line of that speaker starts with. First match wins, so a longer prefix sits before a shorter one. */
  maria:[['Με τη βάρκα που πήρε','grief'],['Τι σου','fear'],['Έσβησε λίγο μετά','grief'],['Του Λευτέρη. Δεν τον βρήκαμε','grief'],['Πήγαινε στη Σύρο','grief'],
   ['Κι ο Στάθης…','grief'],['Στις δώδεκα και κάτι','grief'],['Κι από τον Ιούνιο','hard'],['Νούμερα, παρουσιάσεις','hard'],['Κι ο μικρός… ο Νίκος','fear'],['Του φώναξα','fear'],
   ['Παιδί μου… τόσα','fear'],['…Ο Θεός να σ\'','relief'],['Το φως!','relief'],['Τι κάθεσαι εδώ;','fear'],['Τρέχα.','fear'],['Μετράω, παιδί μου','grief'],['Ακούς; Τίποτα','fear'],
   ['Ο «Άγιος Νικόλαος» γυρίζει','fear'],['Κι ο «Άγιος Νικόλαος»','fear'],['Άναψέ το, παιδί μου','fear'],['Τον βρήκες; Τον μικρό','relief'],['Η θάλασσα παίρνει','grief'],
   ['Η χρονιά, στο μνημείο','grief'],['Νίκο! Νίκοοο','fear'],['Τίποτα. Ίδιος ο πατέρας','grief'],['Τώρα προλαβαίνεις','relief'],['Του μακαρίτη','grief'],['Από τον Ιούνιο κοιτάζω','grief'],
   ['Άκου τον. Ξεπαγιασμένος','relief'],['Σκαλί είναι','relief'],['Ξύλα από τη βάρκα','grief'],['Πάει δυο λεπτά μπροστά','relief'],['Ο Λευτέρης ζήτησε τσιγάρο','relief'],
   ['Κι εκείνος με τα γυαλάκια','hard'],['Στάθηκε στην πόρτα','hard'],['Δεκατέσσερις. Το είπε','hard'],['Καλά είναι, λέει','grief'],['Άρη; Το φως','relief'],['Κι άκου','relief'],
   ['Άκου. Σταμάτησε','relief'],['Κάτσε, κάτσε','relief'],['Άνθρωπος είναι. Απόψε','relief'],['Τον Μάρτη μού έστειλε','relief'],['Ο Στάθης. Λέει','fear'],['Τον… τον λέει','fear'],['Κλινική;','fear'],['…Από τις δύο','fear'],
   ['Ευχαριστώ, κόρη μου','fear'],['Κανείς, Λευτέρη','fear'],['Άρη! Άρη, ο μικρός','fear'],['Φώναζε','fear'],['Πού είσαι; Άρη','fear'],['Καφέ για όλους','relief'],
   ['Ο Άρης δεν είναι ξένος','relief'],['Άρη. Ο Παντελής','fear'],['Όλη νύχτα, λέει','fear'],['Κακοκαιρία. Ναι','grief'],['Σε είδα','grief'],['Το ίδιο βλέμμα','grief'],
   ['Κανείς δεν ξεπλένεται','relief'],['Στο πέντε','grief'],['Παναγία μου','fear']],
  nikos:[['Τι; Γιατί','fear'],['Θα μας χρεώσει','relief'],['Θα σου κάνει και έκπτωση','relief'],['Εκατόν δεκαέξι. Ο πατέρας','relief'],['Καλά. …Κρυώνω','fear'],['Τον ξανάσβησε','fear'],
   ['Ήξερα ότι δεν ήταν','hard'],['Αν τον σβήσεις','grief'],['Θα κοιμάται πάλι','grief'],['Άρη! Με βλέπουν','fear'],['Δεν φτάνει η λάμπα','fear'],['Δεν… δεν φτάνει','grief'],
   ['Εγώ την έβγαλα','grief'],['Την ασφάλεια.','grief'],['Ο Αργύρης έγραφε','fear'],['…και την τράβηξα','fear'],['Και με χτύπησε','fear'],['Έτρεξα στο','grief'],['Αν δεν την έβγαζα','grief'],
   ['Δεν θα το πουν','fear'],['Θα πουν ότι','fear'],['Θα τον διώξουν','fear'],['Μου','hard'],['Θα πεις;','fear'],['Εντάξει. Σε πιστεύω','relief'],['Ευχαριστώ','relief'],
   ['Θα \'ρθω μαζί σου. Ό,τι','fear'],['…Πήγαινε. Εγώ μένω','hard'],['Πήγαινε, σου λέω','hard'],['Πάμε. Πάμε','hard'],['…Και το κατώφλι','relief'],['Δεν ανοίγουν','fear'],['Οκτώ. Το μέτρησα','hard'],
   ['Τον κρατάω','hard'],['Δεν μου είπες ψέματα','relief'],['Ούτε μία φορά απόψε','relief'],['Θα το κρατήσεις, ε','fear'],['Θα το κρατήσεις.','hard'],['Εκατόν δεκαέξι σκαλιά, ρε','relief'],
   ['Ξέχασες το κατώφλι','relief'],['Γράψ','anger'],['…Γύρνα τη','hard'],['Μην πλησιάζεις','fear'],['…Ναι. Πώς','fear'],['Τον έβγαλα','fear'],['Χτύπησε στο κεφάλι','fear'],['Με το σωσίβιο','fear'],
   ['Έσβησε. Μόνος του','hard'],['Ο πατέρας κοιμόταν','grief'],['Η ασφάλεια του πίνακα κάηκε','hard'],['Κι όταν γύρισα','grief'],['Ναι. Μόνη της','hard'],['Πάρ','hard'],
   ['Ο πατέρας μου','grief'],['Άναψέ τον. Πριν','hard'],['Τι ώρα είναι','fear'],['Δεν θα τον αφήσω','hard'],['Ένα… δύο… τρία','fear'],['Οκτώ. Οκτώ, Άρη','fear'],['Ο πείρος… μπορώ','fear'],
   ['Δεν μπορώ. Δεν ανοίγουν','fear'],['Οκτώ. Το','grief'],['Γιατί… γιατί σταμάτησε','fear'],['Ο Αργύρης… Δεν','fear'],['Ο «Άγιος Νικόλαος», ρε','relief']],
  lef:[['Καλά είμαι','hard'],['Άσ\'','hard'],['Ο σάκος μου. Τα λεφτά','grief'],['Τα είδες πουθενά','fear'],['Ψάξε, μωρέ','grief'],['…Τον άφησες','hard'],['Τριάντα χρόνια','grief'],
   ['Απόψε μέτραγα','grief'],['Εκείνο το κουτί, μωρέ','anger'],['Ναι… Ναι, εγώ','fear'],['…Ξύπνησε','fear'],['Βάλε τη. Βάλε','fear'],['Δανάη; Ο μπαμπάς','relief'],['Όχι, μωρό μου','relief'],
   ['…Το καΐκι','relief'],['Ναι. Ναι, θα','relief'],['«Ήρθε ο φάρος;» Έτσι','grief'],['Μωρό μου…','grief'],['Ήρθε. Τον έφερε','relief'],['Η μικρή. Ξύπνησε','relief'],['Θα της το πω','relief'],['Ό,τι μπορείς','relief'],['Η μικρή ρώτησε','grief'],['Ο σάκος… Ο Ιανουάριος','relief'],['Τον Ιανουάριο','grief'],['Ποιος ήταν, Μαρία','fear'],
   ['Μαρία… Το φλιτζάνι','grief'],['Στο φορείο','hard'],['Το φως… το μέτραγα','grief'],['Δανάη… μην τρέχεις','grief'],['Ο σάκος. Πού','fear'],
   ['Ο σάκος μου…','fear'],['Ο σάκος μου! Μα','fear'],['Ο σάκος μου!','relief'],['Τα λεφτά της μικρής… Όλα','relief'],['Ο φάρος… άναψέ','grief'],['Του Στάθη','hard'],['…Ξέρω. Άρρωστος','grief'],
   ['…Τουλάχιστον','hard'],['Η θάλασσα…','grief']],
  mark:[['Γύρισες. Νόμιζα','grief'],['Δεν είσαι εκείνος','fear'],['Εκείνος μιλάει','neutral'],['Ήμουν.','grief'],['Ο αέρας. Πολύ','fear'],['Θα τον ξανασβήσει','fear'],['Λήγει στις','hard'],
   ['Τέσσερις μήνες του τα δίνω','hard'],['Ρώτα','neutral'],['Πρώτη φορά φοβήθηκα','fear'],['Δεν έφτασα','fear'],['Το κελί το σχεδίασα','hard'],['Είχε δίκιο','grief'],
   ['Γιατί ο θάνατός','hard'],['Νεκρός μηχανικός','hard'],['Και η άδεια','hard'],['Κάθε βράδυ','grief'],['Υπάλληλος','hard'],['Ύπνος στις','grief'],['Ποτέ δεν κοιμόμουν','grief'],['Τον άκουσα','fear'],
   ['Το ξέρω. Δικό μου','grief'],['Φυσικά δέχτηκες','hard'],['…Τότε είσαι','relief'],['Κοίτα. Ήξερα','grief'],['Ξέρεις τι μου λείπει','grief'],['Μου κάνει ερωτήσεις','grief'],['Εγώ δεν της είχα','grief'],
   ['Οι επενδυτές','hard'],['Η θάλασσα ήταν','hard'],['Αν περιμέναμε','hard'],['…Ναι.','grief'],['Το έγραψα για','grief'],['Αυτό το παραδέχομαι','grief'],['Ο Στάθης ήταν','hard'],['Δεν τον έβαλα','anger'],
   ['Άκου, Άρη','hard'],['Λοιπόν','fear'],['…Χωρίς όρους','relief'],['Κανείς δεν μου έδωσε','grief'],['Μην αφήνεις','fear'],['Άρη.','fear'],['Άρη, περίμενε','fear'],['Μια ομολογία','hard'],['Αυτό το λένε','hard'],
   ['Διάβασα τα αρχεία','grief'],['Είμαι ο Μάρκος','grief'],['Οι δοκιμές 3','grief'],['Του έμαθα','grief'],['…Δεν φταίει','grief'],['Πάρ','hard'],['Μου λείπει','grief']],
  /* Ζ9δ1: Danae — nine, awake in a hospital bed: quick, sharp, frightened underneath (the fear is in the questions, the sharpness
     in catching a lie); Vlachou — dry, the hours and the papers, decent underneath (the relief comes in one word) */
  danai:[['Μπαμπά; Κοιμόσουν','neutral'],['Γιατί η κυρία Ρένα','hard'],['Το καΐκι; Πού','fear'],['Ψέματα λες','hard'],['Ήρθε ο φάρος','fear'],['Δώσ\' τον','hard'],
   ['Εσύ τον άναψες','neutral'],['Από τον Νίκο','relief'],['Εντάξει. Θα μετράω','relief'],['Αν σταματήσει','fear'],['Αυτό το λένε οι γιατροί','hard'],['…Καλά. Κάνε','relief'],
   ['Μπαμπά; Είναι εκεί','neutral'],['Μου το \'χες πει','relief'],['…Το ξέρω. Σταμάτησα','grief'],['Δεν πειράζει. Κι η δικιά','relief'],['Είπες «ό,τι μπορώ»','hard'],['Αλλά μπόρεσες','relief'],['Δεν μου απάντησες χτες','hard'],['Ήρθε.','relief']],
  vla:[['Λοιπόν. Άρη. Ο φάρος','hard'],['«Πριν λίγο» δεν','hard'],['Την άλλη φορά','hard'],['Ο Λευτέρης;','fear'],['…Καλά. Αυτό μετράει','relief'],['Τρία χρόνια το νησί','neutral'],
   ['Απόψε καΐκι','grief'],['Ξύπνια','hard'],['…Και στέγνωσε','relief'],['Λοιπόν. Άρη. Είσαι όρθιος','neutral'],['Τον «Άγιο Νικόλαο» τον','grief'],['…Δεν σε ρωτάω','hard'],
   ['Ο «Άγιος Νικόλαος» μπήκε','relief'],['Δεν ήξερα τι','relief'],['Εγώ;','fear'],['Στις δύο και κάτι','hard'],['Κι εγώ «παιδί μου»','anger'],['Και «συμβάντα μηδέν»','hard'],
   ['Όχι. Και θέλω','anger'],['Λοιπόν. Η αναφορά','hard'],['Τρία χρόνια μηδέν','grief'],['Μην το σκέφτεσαι','relief']],
  /* Ζ9δ2: Eleni — dry, clinical, a joke to steady whoever is listening; warm underneath (relief), hard only at the machine's «correction» */
  ele:[['Πήδα. Τώρα','hard'],['Μπράβο. Της πόλης','relief'],['Ελένη. «Γιατρέ»','relief'],['Γυρίζω στον Στάθη','hard'],['Κι εσύ… ό,τι','neutral'],['Γυρίζω στον—','neutral'],['Εκατόν δέκα','neutral'],['Γράψ\' το. Με ώρα','relief'],['Μαρία! Τάισέ','relief'],['Το κινητό εδώ','neutral'],['Τα μηχανήματα ξεχνάνε','hard'],
   ['Μην τρομάζεις','relief'],['Ξύπνησε. Ενενήντα','relief'],['Ζητάει εσένα','relief'],['Ξύπνησε, Λευτέρη','relief'],['Άρη. Η Ελένη','neutral'],['Μόλις έδεσα','hard'],
   ['Ήθελε να «διορθώσω»','anger'],['Ότι γράφω με στυλό','hard'],['Σου στέλνω τη σελίδα','neutral'],['Και κοιμήσου λίγο','relief'],['Λευτέρη. Κάτσε','hard'],['Εσύ. Πότε','neutral'],
   ['Ψέματα. Αλλά','relief'],['Αυτό τουλάχιστον','relief'],['Κάτσε. Πριν σε κάτσει','relief'],['Η μικρή μέτραγε','relief'],['Ο «Άγιος Νικόλαος»… Θα','grief'],['Και πάρε αυτό','neutral'],['Τον μετρούσε','grief'],['Μέτρημα δεν είναι','hard'],['«Εντός ορίων»','anger']],
  aris:[['Όχι. Όχι','fear'],['…Απ\' τη θάλασσα','neutral'],['Εγώ θα—','neutral'],['Έχω φωτογραφίες','hard'],['Τα έσβησε','hard'],['Σιγά μην','hard'],['Ένας άνθρωπος κόντεψε','grief'],['Στάθη','fear'],
   ['Λευτέρης… Ποιος','fear'],['Ήρεμα.','neutral'],['Δεν σε κρατάω','hard'],['Εδώ ζει','hard'],['Δεν τον έκανε απλώς','hard'],['Πονούσε','grief'],['…Μπροστά μου','grief']]
 };
 const HEUR=[
  ['fear',/Μη[!ν]|φοβ|τρέμ|Όχι[.!]|βοήθεια|γλιστρ|Γλιστρ|Ποιος περπατ|Πού;|άργησα|πνιγ/],
  ['relief',/Ευχαριστ|Ξανάναψε|Σε πιστεύω|Θεός να σ|είναι όλα εδώ|Εντάξει\./],
  ['grief',/πέθαν|έχασ|άρρωστ|Πονάει|πονούσε|Πονούσε|συγγνώμη|Συγγνώμη|η θάλασσα|Η θάλασσα|νεκρ/],
  ['hard',/Ψέματα|κάθαρμα|ποτέ|Ποτέ|Δεν φτάνει|ελέγχω|Τέλος|έσβησ/]   /* Ζ9δ1 (non-blocker Ζ9β2): a line ending in «;» or a «Γιατί» is a question, not a hard face — neutral unless its words say more */
 ];
 const RETX=typeof RET==='object'?RET:null;
 function expr(k,t,e){
  if(e)return e;
  if(k==='argos')return /Εκκαθάριση|απορρίφθηκε|απειλή|Ανίχνευση|Εντοπίστηκε|Αρνητικό|Δεν βρέθηκαν|Μεταφορά/.test(t)?'glitch':'calm';
  if(k==='marcos')return 'voice';
  if(k==='self'){const R=RETX||(typeof RET==='object'?RET:null);if(R){if(R.fix.includes(t))return 'grief';if(R.jus.includes(t))return 'hard';if(R.den.includes(t))return 'anger'}return 'neutral'}
  for(const [p,x] of PEX[k]||[])if(t.startsWith(p))return x;
  for(const [x,re] of HEUR)if(re.test(t))return x;
  return 'neutral';
 }
 /* expression geometry: brows (inner/outer y offset), eye opening, lid, mouth curve (+ smile) and opening, tear */
 const XG={neutral:{bi:0,bo:0,eo:1,mc:0,mo:0},fear:{bi:-3.2,bo:-1.6,eo:1.45,mc:-1,mo:2.6,wh:1},grief:{bi:-2.6,bo:2,eo:.5,mc:-2.6,mo:0,tear:1},
  hard:{bi:2.8,bo:-1.2,eo:.62,mc:-.4,mo:0,jaw:1},anger:{bi:3.6,bo:-1.8,eo:.55,mc:-1.6,mo:1.4,jaw:1},relief:{bi:-1,bo:.4,eo:.3,mc:2.2,mo:0}};
 let uid=0;
 const P=PAL;
 function light(){
  const sc=typeof S==='object'&&S?S.scene:'harbor';
  if(sc==='cave')return {c:P.lamp,k:.8,warm:1};
  if(sc==='cafe')return {c:P.lamp,k:.74,warm:1};   // Ζ8α: the stove and the paraffin lamp
  if(sc==='home')return typeof hmLamp==='function'&&hmLamp()?{c:P.lamp,k:.7,warm:1}:{c:P.moon,k:.66,warm:0};   // Ζ11α: the opal lamp — or, put out, the phone's cold screen
  if(sc==='inside'&&S.f&&S.f.lit)return {c:P.lampHi,k:.78,warm:1};
  if(typeof dawnLit==='function'&&dawnLit()&&['harbor','tower','beach','lamp','rocks'].includes(sc))return {c:P.lampHi,k:.7,warm:1};   // Ζ8β: the low sun of the dawn
  return {c:P.moon,k:.78,warm:0};
 }
 /* one human face, 3/4 to the right, lit from the right; ch: per-character options */
 function face(u,L,x,ch){
  const g=XG[x]||XG.neutral,o=[];
  const rx=ch.rx||16.5,ry=ch.ry||21,cx=40,cy=ch.cy||46;
  const head=ch.soft   /* Ζ9ε1 (Κριτής): a softer jaw and chin — no hard angle under the cheekbone */
   ?`M${cx-rx} ${cy-2}Q${cx-rx} ${cy-ry} ${cx+1} ${cy-ry}Q${cx+rx+1} ${cy-ry+1} ${cx+rx+1} ${cy-3}Q${cx+rx+2.6} ${cy+3} ${cx+rx+.4} ${cy+6.5}Q${cx+rx-2} ${cy+ry-2} ${cx+4} ${cy+ry}Q${cx-rx+4} ${cy+ry-3} ${cx-rx} ${cy-2}Z`
   :`M${cx-rx} ${cy-2}Q${cx-rx} ${cy-ry} ${cx+1} ${cy-ry}Q${cx+rx+1} ${cy-ry+1} ${cx+rx+1} ${cy-3}L${cx+rx+3.2} ${cy+4}L${cx+rx+.6} ${cy+6.5}Q${cx+rx-1} ${cy+ry-1} ${cx+4} ${cy+ry}Q${cx-rx+3} ${cy+ry-2} ${cx-rx} ${cy-2}Z`;
  o.push(`<defs><linearGradient id="l${u}" x1="1" y1=".2" x2="0" y2=".5"><stop offset="0" stop-color="${L.c}" stop-opacity="${L.k}"/><stop offset=".5" stop-color="${L.c}" stop-opacity="${L.k*.45}"/><stop offset=".8" stop-color="${L.c}" stop-opacity="0"/></linearGradient>`
   +`<clipPath id="c${u}"><path d="${head}"/></clipPath></defs>`);
  if(ch.back)o.push(ch.back);
  o.push(`<path d="${head}" fill="${ch.skin}"/><path d="${head}" fill="url(#l${u})"/>`);
  // the far side of the face in its own shadow: ink hatching
  o.push(`<g clip-path="url(#c${u})"><path d="M${cx-rx-2} ${cy-ry}H${cx-3}Q${cx-7} ${cy} ${cx-2} ${cy+ry+2}H${cx-rx-2}Z" fill="${P.ink0}" opacity=".54"/></g>`);   /* Ζ9δ2: .38 → .54 now that the skins are real colours (skinOf fix): the ink side stays ink */
  const ey=cy-3,ex1=cx+8,ex2=cx-6.5,eh=2.3*g.eo;
  // eyes: sockets, lids; a speck of light only in the near (lit) eye, both in fear
  const eye=(X,w,lit)=>`<ellipse cx="${X}" cy="${ey}" rx="${w}" ry="${Math.max(.35,eh)}" fill="${P.ink0}" opacity=".9"/>`
   +(lit&&g.eo>.4?`<circle cx="${X+.9}" cy="${ey-.4}" r=".7" fill="${L.c}" opacity=".85"/>`:'')
   +`<path d="M${X-w-.6} ${ey-eh*.7}Q${X} ${ey-eh-1.1} ${X+w+.6} ${ey-eh*.7}" stroke="${P.ink0}" stroke-width="1.1" fill="none"/>`;
  o.push(eye(ex1,3.4,1),eye(ex2,2.5,0));   // a speck of light only in the lit eye (fear = wider eyes + open mouth)
  if(g.eo<.4)o.push(`<path d="M${ex1-3.4} ${ey}Q${ex1} ${ey+1.6} ${ex1+3.4} ${ey}M${ex2-2.4} ${ey}Q${ex2} ${ey+1.2} ${ex2+2.4} ${ey}" stroke="${P.ink0}" stroke-width="1" fill="none"/>`);
  // brows
  const by=ey-5.2;o.push(`<path d="M${ex1-4} ${by+g.bi}L${ex1+4.2} ${by+g.bo}M${ex2-3.4} ${by+g.bo*.8}L${ex2+3} ${by+g.bi*.9}" stroke="${ch.brow||P.ink0}" stroke-width="${ch.browW||1.7}" stroke-linecap="round"/>`);
  // nose: the lit ridge and its shadow
  o.push(`<path d="M${cx+2.4} ${ey+1}Q${cx+4.6} ${cy+6} ${cx+6.6} ${cy+9}L${cx+3.2} ${cy+10.4}" stroke="${P.ink0}" stroke-width="1" fill="none" opacity=".8"/><path d="M${cx+3.4} ${ey+1.4}Q${cx+5.4} ${cy+5.6} ${cx+7.2} ${cy+8.4}" stroke="${L.c}" stroke-width=".8" fill="none" opacity="${L.k*.7}"/>`);
  // mouth
  const my=cy+14.5,mx0=cx-3.5,mx1=cx+8.5,mm=(mx0+mx1)/2;
  if(g.mo>0)o.push(`<ellipse cx="${mm}" cy="${my+.4}" rx="${2.6+g.mo*.3}" ry="${g.mo*.7}" fill="${P.ink0}"/>`);
  o.push(`<path d="M${mx0} ${my-g.mc*.5}Q${mm} ${my+g.mc*.9} ${mx1} ${my-g.mc*.5}" stroke="${P.ink0}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);
  if(g.jaw)o.push(`<path d="M${cx+rx-1} ${cy+8}Q${cx+rx-3} ${cy+15} ${cx+8} ${cy+ry-1}" stroke="${P.ink0}" stroke-width="1.2" fill="none" opacity=".6"/>`);
  if(g.tear)o.push(`<path d="M${ex1-1} ${ey+3}Q${ex1-1.6} ${ey+8} ${ex1-.6} ${ey+11}" stroke="${L.c}" stroke-width=".9" fill="none" opacity="${L.k*1.1}"/>`);
  if(ch.lines)o.push(ch.lines(cx,cy,ey,my));
  if(ch.front)o.push(ch.front);
  return o.join('');
 }
 const skinOf=(a,b,k)=>{const h=v=>v[0]==='#'?[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)):(v.match(/[\d.]+/g)||[0,0,0]).slice(0,3).map(Number);   /* Ζ9δ2: a nested skinOf returns rgb() — it used to parse as NaN (an invalid fill: black under the light) */ const A=h(a),B=h(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')})`};
 const SKIN=skinOf(skinOf(P.sand,P.stoneDk,.55),P.ink2,.12);
 const CH={
  aris:()=>({skin:SKIN,
   back:`<path d="M14 96Q16 76 28 70L40 76L54 70Q66 76 68 96Z" fill="${skinOf(P.sea1,P.sea2,.3)}"/><path d="M22 74L30 64L40 76L32 84Z" fill="${skinOf(P.sea1,P.ink3,.3)}"/>`
    +`<path d="M24 44Q20 20 38 19Q60 18 58 38L55 32Q46 28 40 33Q33 28 28 34L26 50Z" fill="${P.ink1}"/>`,
   front:`<path d="M24 22Q34 14 50 18Q60 22 58 34Q52 26 44 28Q40 33 36 27Q30 30 27 40Q22 30 24 22Z" fill="${P.ink1}"/><path d="M27 23Q38 16 52 21" stroke="${P.ink3}" stroke-width=".8" fill="none"/>`
    +`<path d="M27 70Q40 78 56 69L58 75Q42 85 26 76Z" fill="${skinOf(skinOf(P.oxbloodDk,P.ink2,.45),P.stoneDk,.1)}"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx+12} ${my-2}l1.4 .6M${cx+10} ${my+3}l1.4 .5M${cx+6} ${my+5}l1.2 .5" stroke="${P.ink1}" stroke-width=".7" opacity=".5"/>`}),
  maria:()=>({skin:skinOf(SKIN,P.stoneDk,.25),rx:14.5,ry:19,cy:47,brow:P.ink2,
   back:`<path d="M10 96Q12 74 40 70Q68 74 70 96Z" fill="${skinOf(P.ink3,P.sea1,.35)}"/><path d="M16 64Q14 26 40 20Q66 22 64 62Q60 80 40 80Q18 80 16 64Z" fill="${skinOf(P.ink2,P.ink3,.6)}"/>`,
   front:`<path d="M20 50Q18 24 41 22Q62 24 60 46Q56 30 41 30Q26 30 22 52Z" fill="${skinOf(P.ink2,P.ink3,.6)}"/><path d="M24 30Q40 22 58 32" stroke="${P.moonDk}" stroke-width=".6" fill="none" opacity=".35"/>`
    +`<path d="M25 58Q30 72 44 70Q54 68 58 58Q54 76 41 78Q28 76 25 58Z" fill="${skinOf(P.ink2,P.ink3,.6)}"/><path d="M38 72L42 80L46 72Z" fill="${P.ink1}"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx+12} ${ey+1}l2.4 1.2M${cx+12} ${ey+3}l2 1.6M${cx-4} ${my-3}q-1 3 .6 5M${cx+12} ${my-3}q1 3 -.4 5M${cx-2} ${ey-9}h9" stroke="${P.ink0}" stroke-width=".6" opacity=".55" fill="none"/>`}),
  nikos:()=>({skin:skinOf(SKIN,P.sea2,.15),rx:15.5,ry:18.5,cy:49,
   back:`<path d="M12 96Q14 76 40 72Q66 76 68 96Z" fill="${skinOf(P.bronzeDk,P.ink2,.45)}"/><path d="M16 78Q40 66 64 78L64 84Q40 74 16 84Z" fill="${skinOf(P.bronzeDeep,P.ink1,.4)}"/>`
    +`<path d="M25 48Q22 28 40 28Q58 28 57 46L56 40Q48 36 40 39Z" fill="${P.ink1}"/>`,
   front:`<path d="M24 46Q22 30 40 29Q57 29 57 42L54 37l-1 7-3-7-2 8-3-8-2 7-3-7-2 6-2-6-2 8-2-8-2 6-2-4Z" fill="${P.ink1}"/>`
    +`<path d="M51 44q.8 2.6 0 4" stroke="${P.moonDk}" stroke-width=".9" fill="none" opacity=".6"/><circle cx="51" cy="50" r=".9" fill="${P.moonDk}" opacity=".6"/>`}),
  /* Ε4 Markos in the cell: grey from four months without sun, unshaven, hair grown out, rectangular glasses (§5.5: ΑΡΓΟΣ's right
     angles on a human face), a cardigan over a slept-in shirt; lit cold from above (the strip light) */
  mark:()=>({skin:skinOf(skinOf(P.stone,P.stoneDk,.55),P.ink2,.22),rx:15,ry:21,cy:47,brow:P.ink2,
   back:`<path d="M10 96Q12 76 26 71L40 78L54 71Q68 76 70 96Z" fill="${skinOf(P.ink3,P.sea1,.45)}"/><path d="M33 74L40 86L47 74Z" fill="${skinOf(P.stone,P.ink3,.6)}"/>`
    +`<path d="M23 46Q19 20 39 18Q61 17 59 40L57 34Q48 27 39 30Q31 27 26 36L25 52Z" fill="${skinOf(P.ink3,P.stoneDk,.3)}"/>`,
   front:`<path d="M24 26Q31 14 46 16Q60 19 59 33Q53 24 45 25Q41 30 36 25Q30 28 27 38Q22 32 24 26Z" fill="${skinOf(P.ink3,P.stoneDk,.3)}"/><path d="M26 24Q36 15 52 19" stroke="${P.moonDk}" stroke-width=".7" fill="none" opacity=".45"/>`
    +`<rect x="41" y="39.5" width="12.5" height="8" fill="none" stroke="${P.ink0}" stroke-width="1.3"/><rect x="28.5" y="39.5" width="9" height="8" fill="none" stroke="${P.ink0}" stroke-width="1.2"/><path d="M37.5 42.5H41M53.5 42.5L57 41" stroke="${P.ink0}" stroke-width="1.1"/>`
    +`<path d="M42.5 40.5H48" stroke="${P.moon}" stroke-width=".7" opacity=".7"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx-12} ${my-6}Q${cx-10} ${my+8} ${cx+3} ${my+7}Q${cx+15} ${my+5} ${cx+16} ${my-6}Q${cx+12} ${my+1} ${cx+3} ${my+2}Q${cx-6} ${my+2} ${cx-12} ${my-6}Z" fill="${P.ink2}" opacity=".42"/>`
    +`<path d="M${cx-1} ${my-4.6}Q${cx+3} ${my-6.4} ${cx+8} ${my-4.6}" stroke="${P.ink2}" stroke-width="1.6" fill="none" opacity=".5"/><path d="M${cx+11} ${ey+6}l2 3M${cx-5} ${ey+7}l-1 3" stroke="${P.ink0}" stroke-width=".6" opacity=".5"/>`}),
  /* Ζ9δ1 Danae, nine: a small round face low in the frame, a straight fringe and two short plaits tied with a bronze star clip, the
     hospital gown (dim, a faint dot pattern), a thin rim of the lamp on her hair (the bracelet is in Lefteris's photo, js/bag.js) */
  danai:()=>({skin:skinOf(skinOf(SKIN,P.sand,.15),P.lime,.5),rx:14,ry:16.5,cy:52,brow:P.ink2,   /* Ζ9δ2: lighter skin and a paler gown (Κριτής Ζ9δ1, 2) */
   back:`<path d="M12 96Q14 78 40 74Q66 78 68 96Z" fill="${skinOf(skinOf(P.moonDk,P.sea2,.62),P.ink2,.2)}"/><path d="M40 74Q66 78 68 96H48Q50 84 40 74Z" fill="${P.lamp}" opacity=".12"/><path d="M22 84h2M30 88h2M46 86h2M56 90h2M38 92h2" stroke="${P.moonDk}" stroke-width="1.1" opacity=".3"/>`
    +`<path d="M33 74Q40 79 47 74L46 77Q40 81 34 77Z" fill="${skinOf(P.moon,P.sea2,.4)}" opacity=".55"/>`
    +`<path d="M24 50Q20 30 40 30Q60 30 57 50L60 66Q62 74 58 78L55 60Q52 48 40 44Q28 48 25 60L22 78Q18 72 20 64Z" fill="${P.ink1}"/>`
    +`<path d="M21 64q-3 6-1 12q2 5 5 2q-2-6-1-12Z" fill="${P.ink1}"/><path d="M58 64q4 6 2 12q-2 5-5 2q2-6 1-12Z" fill="${P.ink1}"/>`,
   front:`<path d="M25 46Q24 32 40 32Q56 32 56 45L54 41H26Z" fill="${P.ink1}"/><path d="M27 43Q33 40 40 41Q47 40 54 43" stroke="${P.ink3}" stroke-width=".7" fill="none"/>`
    +`<path d="M53 37l1.4 2.6 2.8.4-2 2 .5 2.8-2.7-1.3-2.5 1.3.5-2.8-2-2 2.8-.4Z" fill="${P.bronze}" opacity=".9"/>`
    +`<path d="M24 44Q26 32 40 31Q54 32 56 42" stroke="${P.moonDk}" stroke-width=".7" fill="none" opacity=".35"/><path d="M58 66q3 5 1 10" stroke="${P.moonDk}" stroke-width=".6" fill="none" opacity=".3"/>`
    /* Ζ9δ2 (Κριτής Ζ9δ1, μη-φραγμός 2): a warm rim of the night lamp on her hair, cheek and plait — at 390 px she reads as a child, not a grey shape */
    +`<path d="M46 32Q56 33 56.6 44" stroke="${P.lampHi}" stroke-width="1.2" fill="none" opacity=".5"/><path d="M55.4 50Q55 60 48 66" stroke="${P.lamp}" stroke-width="1" fill="none" opacity=".38"/><path d="M59 65q3.4 5 1.2 10.6" stroke="${P.lamp}" stroke-width=".9" fill="none" opacity=".4"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx+9} ${my-5}q2.6 1 4 0M${cx-7} ${my-5}q1.6 .8 3 0" stroke="${P.oxbloodDk}" stroke-width="1.1" fill="none" opacity=".28"/>`}),
  /* Ζ9δ1 Vlachou, the harbour master, fifties: short grey hair cut above the ears, a navy uniform jacket over a white collar, one
     shoulder board with its gold stripes, reading glasses hanging on a cord; two hard lines from the nose — and the eyes tired, not hard */
  vla:()=>({skin:skinOf(SKIN,P.stone,.12),rx:15,ry:20,cy:47,brow:P.ink3,
   back:`<path d="M8 96Q10 76 26 71L40 77L54 71Q70 76 72 96Z" fill="${skinOf(P.sea1,P.ink2,.2)}"/><path d="M31 72L40 82L49 72L46 70L40 76L34 70Z" fill="${P.lime}" opacity=".42"/>`
    +`<path d="M56 74L70 80L68 86L54 80Z" fill="${P.ink2}"/><path d="M58 77.5l9 4M57.6 79.6l9 4" stroke="${P.gold}" stroke-width=".9" opacity=".85"/>`
    +`<path d="M30 80Q40 92 50 80" stroke="${P.stoneDk}" stroke-width=".6" fill="none"/><circle cx="36" cy="88" r="3" fill="none" stroke="${P.stoneDk}" stroke-width=".9"/><circle cx="44" cy="88" r="3" fill="none" stroke="${P.stoneDk}" stroke-width=".9"/>`
    +`<path d="M23 50Q19 24 40 22Q61 22 58 48L55 40Q48 34 40 36Q31 34 26 42Z" fill="${skinOf(P.stone,P.stoneDk,.45)}"/>`,
   front:`<path d="M23 40Q24 22 42 22Q58 23 58 38Q54 30 46 29Q38 34 30 30Q26 34 25 44Z" fill="${skinOf(P.stone,P.stoneDk,.45)}"/><path d="M27 31Q38 24 54 29" stroke="${P.moon}" stroke-width=".7" fill="none" opacity=".45"/>`
    +`<path d="M57 40q2 5 0 10" stroke="${skinOf(P.stone,P.stoneDk,.45)}" stroke-width="2.4" fill="none"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx+4} ${ey+8}Q${cx+1} ${my-4} ${cx-3} ${my-1}M${cx+12} ${ey+8}Q${cx+14} ${my-4} ${cx+11} ${my}M${cx+1} ${ey-8}l1 3M${cx+4} ${ey-8.5}l-.4 3" stroke="${P.ink0}" stroke-width=".65" opacity=".5" fill="none"/>`}),
  /* Ζ9δ2 Eleni, the island's doctor, about thirty-eight (Ζ9ε1, PROGRESS.md §10): warm dark-brown hair with volume, swept back into a low bun behind the nape
     (one early grey streak, a strand loose at the temple — the night), reading glasses pushed up into her hair, an oilskin coat with the
     collar up, a jumper under it, the stethoscope still round her neck, a small gold stud; a softer jaw, fine brows, a lash at the lit
     eye, the lower lip a touch of colour; one faint tired line, no more */
  ele:()=>{const H=skinOf(skinOf(P.bronzeDeep,P.rust,.25),P.ink2,.3),HL=skinOf(P.bronzeDk,P.bronzeDeep,.25);return {skin:skinOf(SKIN,P.sand,.22),rx:14.6,ry:19.4,cy:47,brow:P.ink1,browW:1.2,soft:1,
   back:`<path d="M8 96Q10 76 26 70L40 78L54 70Q70 76 72 96Z" fill="${skinOf(P.patinaDk,P.ink2,.55)}"/><path d="M34 72L40 82L46 72Z" fill="${skinOf(P.oxbloodDk,P.ink2,.45)}"/>`
    +`<path d="M24 71L29 61L40 78L33 85Z" fill="${skinOf(P.patinaDk,P.ink3,.35)}"/><path d="M56 71L51 61L40 78L47 85Z" fill="${skinOf(P.patinaDk,P.ink3,.2)}"/><path d="M56 71L51 61" stroke="${P.moonDk}" stroke-width=".7" opacity=".45"/>`
    +`<path d="M31 75Q27 87 34 90Q38 92 40 93M49 75Q53 87 46 90Q42 92 40 93" stroke="${P.stoneDk}" stroke-width="1.5" fill="none"/><circle cx="40" cy="93" r="2.6" fill="${P.stone}" opacity=".85"/><path d="M49 76Q52 84 48 89" stroke="${P.moon}" stroke-width=".5" fill="none" opacity=".5"/>`
    /* Ζ9ε1 (Κριτής): the hair is a warm dark brown that parts from the skin and the night — a full crown, the mass swept back to a low
       bun BEHIND THE NAPE (bottom left, never where an ear would be), the hair falling to the jaw on the lit side, a loose strand */
    +`<path d="M20 60Q13 34 27 22Q40 13 54 19Q64 25 62 41Q61 50 57.5 55L56.5 41Q51 31 40.5 31Q31 31 27 42L25.5 62Z" fill="${H}"/>`
    +`<ellipse cx="18.5" cy="62" rx="8" ry="7" fill="${H}"/><path d="M12 60Q18 55.5 25 60M12.6 64.5Q18.5 60 24.6 65" stroke="${HL}" stroke-width=".8" fill="none" opacity=".75"/>`
    +`<path d="M21 50Q19 30 32 23M24 56Q22 38 30 28" stroke="${HL}" stroke-width=".9" fill="none" opacity=".6"/><path d="M59.5 33Q62 44 58 53" stroke="${HL}" stroke-width=".9" fill="none" opacity=".55"/>`,
   front:`<path d="M24.5 45Q22 24 41 20.4Q58 20 59.6 36Q55 27.5 47.5 26.6Q44.5 31.5 36 31.4Q28.5 33 26.5 45Z" fill="${H}"/>`
    +`<path d="M28 33Q33 25 46.5 24M47.5 26.6Q52 25 57.5 31M30 37Q34 30 41 29" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>`
    +`<path d="M33 27.6Q40 22.8 50 23.4" stroke="${P.stone}" stroke-width=".9" fill="none" opacity=".45"/>`
    +`<path d="M55.4 30Q61 39.5 57 48.5Q55.6 52.5 58 56" stroke="${H}" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M56.2 31Q60.6 39.5 57.2 47.6" stroke="${HL}" stroke-width=".6" fill="none" opacity=".8"/>`
    +`<ellipse cx="45" cy="22.6" rx="3.6" ry="1.8" fill="${P.ink2}" fill-opacity=".4" stroke="${P.gold}" stroke-width=".8" opacity=".7"/><ellipse cx="37.4" cy="23" rx="2.8" ry="1.6" fill="${P.ink2}" fill-opacity=".4" stroke="${P.gold}" stroke-width=".8" opacity=".55"/><path d="M40.2 23H42" stroke="${P.gold}" stroke-width=".7" opacity=".7"/>`
    +`<circle cx="26.6" cy="56" r="1" fill="${P.gold}" opacity=".85"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx+11.4} ${ey-.8}l2 -1.5M${cx+11.8} ${ey+.2}l1.8 -.6" stroke="${P.ink0}" stroke-width=".8" stroke-linecap="round"/>`
    +`<path d="M${cx-1.5} ${my+1.9}Q${cx+2.5} ${my+3.6} ${cx+6.5} ${my+1.9}" stroke="${P.oxblood}" stroke-width="1.1" fill="none" opacity=".45" stroke-linecap="round"/>`
    +`<path d="M${cx+5.4} ${ey+4.4}q2.6 1 5 0" stroke="${P.ink0}" stroke-width=".5" opacity=".3" fill="none"/>`}},
  lef:()=>({skin:skinOf(SKIN,P.ink2,.3),rx:16,ry:20,cy:46,
   back:`<path d="M6 96Q10 74 40 70Q70 74 74 96Z" fill="${skinOf(P.sea1,P.sea2,.4)}"/><path d="M12 60Q10 22 40 18Q70 22 68 60Q64 82 40 82Q16 82 12 60Z" fill="${skinOf(P.sea1,P.ink3,.45)}"/>`,
   front:`<path d="M24 30Q34 22 50 24Q58 28 58 36Q48 28 36 30Q30 32 26 38Z" fill="${skinOf(P.ink3,P.stoneDk,.35)}"/>`,
   lines:(cx,cy,ey,my)=>`<path d="M${cx-9} ${my-3}Q${cx-6} ${my+7} ${cx+5} ${my+6.5}Q${cx+14} ${my+4} ${cx+15} ${my-5}Q${cx+12} ${my+2} ${cx+4} ${my+3}Q${cx-4} ${my+3} ${cx-9} ${my-3}Z" fill="${skinOf(P.ink2,P.stoneDk,.3)}" opacity=".55"/><path d="M${cx-3} ${ey-8}h10M${cx-2} ${ey-10.5}h8" stroke="${P.ink0}" stroke-width=".6" opacity=".5"/>`})
 };
 function frame(u,L,inner,tilt){
  return `<svg viewBox="0 0 80 96" aria-hidden="true"><defs><radialGradient id="b${u}" cx=".85" cy=".3" r=".9"><stop offset="0" stop-color="${L.c}" stop-opacity="${L.warm?.16:.12}"/><stop offset=".55" stop-color="${P.ink2}" stop-opacity=".4"/><stop offset="1" stop-color="${P.ink0}" stop-opacity="0"/></radialGradient>`
   +`<radialGradient id="v${u}" cx=".5" cy=".45" r=".72"><stop offset=".6" stop-color="${P.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${P.ink0}" stop-opacity=".85"/></radialGradient></defs>`
   +`<rect width="80" height="96" fill="${P.ink1}"/><rect width="80" height="96" fill="url(#b${u})"/>`
   +`<g${tilt?` transform="rotate(${tilt} 40 50)"`:''}>${inner}</g><rect width="80" height="96" fill="url(#v${u})"/></svg>`;
 }
 function human(k,x,L,u){
  const ch=CH[k](),inner=face(u,L,k==='lef'&&x==='neutral'?'relief':x,ch);
  return frame(u,L,inner,k==='lef'?-14:0);
 }
 function argos(x,L,u){
  const st=typeof S==='object'&&S&&S.f?S.f.argos:'',adv=st==='advisor',dead=st==='kill';
  const eye=adv?P.argosAdv:P.argos,glow=adv?P.argosAdv:P.argosGlow,gl=x==='glitch';
  let scan='';for(let y=24;y<68;y+=2.2)scan+=`M14 ${y.toFixed(1)}H66`;
  const bars=gl?`<rect x="14" y="38" width="52" height="3" fill="${eye}" opacity=".35" transform="translate(4 0)"/><rect x="14" y="52" width="30" height="2" fill="${eye}" opacity=".3" transform="translate(-3 0)"/>`:'';
  return `<svg viewBox="0 0 80 96" aria-hidden="true"><defs><radialGradient id="g${u}"><stop offset="0" stop-color="${glow}" stop-opacity="${dead?.15:.75}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>`
   +`<rect width="80" height="96" fill="${P.ink1}"/><rect x="8" y="16" width="64" height="58" fill="${P.slate}" stroke="${P.ink3}" stroke-width="1.4"/>`
   +`<rect x="13" y="21" width="54" height="48" fill="${adv?P.ink2:P.argosDeep}"/><path d="${scan}" stroke="${P.ink0}" stroke-width=".7" opacity=".6"/>`
   +`<g class="pt-eye"><circle cx="40" cy="45" r="20" fill="url(#g${u})"/><circle cx="40" cy="45" r="${gl?5.6:4.6}" fill="${eye}" opacity="${dead?.35:1}"/><circle cx="40" cy="45" r="1.6" fill="${P.ink0}" opacity=".5"/></g>${bars}`
   +`<rect x="30" y="74" width="20" height="5" fill="${P.ink3}"/><rect x="22" y="79" width="36" height="3" fill="${P.ink2}"/><circle cx="64" cy="70.8" r=".9" fill="${eye}"/></svg>`;
 }
 function marcos(L,u){
  let b='';const r=(()=>{let s=77;return()=>(s=(s*9301+49297)%233280)/233280})();
  for(let i=0;i<13;i++){const h=3+r()*16*(i>2&&i<11?1:.5);b+=`<rect class="pt-wv" style="animation-delay:-${(r()*1.2).toFixed(2)}s" x="${23.5+i*2.6}" y="${50-h/2}" width="1.4" height="${h.toFixed(1)}" fill="${P.moon}" opacity=".75"/>`}
  return `<svg viewBox="0 0 80 96" aria-hidden="true"><defs><linearGradient id="p${u}" x1="1" x2="0"><stop offset="0" stop-color="${L.c}" stop-opacity=".35"/><stop offset=".6" stop-color="${L.c}" stop-opacity="0"/></linearGradient></defs>`
   +`<rect width="80" height="96" fill="${P.ink1}"/><rect x="20" y="14" width="40" height="70" rx="6" fill="${P.ink2}" stroke="${P.ink3}" stroke-width="1.2"/><rect x="20" y="14" width="40" height="70" rx="6" fill="url(#p${u})"/>`
   +`<rect x="23" y="22" width="34" height="54" rx="2" fill="${P.ink0}"/>${b}<path d="M23 50H57" stroke="${P.moon}" stroke-width=".4" opacity=".35"/>`
   +`<circle cx="54" cy="27" r=".9" fill="${P.argos}" opacity=".85"/><rect x="35" y="17.5" width="10" height="1.4" rx=".7" fill="${P.ink3}"/></svg>`;
 }
 function self(x,L,u){
  const cold={c:P.moon,k:.68,warm:0},ch=CH.aris(),inner=face(u,cold,x==='anger'?'anger':x,ch);
  const shard='M40 0L52 30L80 34V96H44L36 58Z';
  return `<svg viewBox="0 0 80 96" aria-hidden="true"><defs><clipPath id="s${u}"><path d="${shard}"/></clipPath><radialGradient id="v${u}" cx=".5" cy=".45" r=".72"><stop offset=".55" stop-color="${P.ink0}" stop-opacity="0"/><stop offset="1" stop-color="${P.ink0}" stop-opacity=".9"/></radialGradient></defs>`
   +`<rect width="80" height="96" fill="${P.ink1}"/><g opacity=".78">${inner}</g>`
   +`<g clip-path="url(#s${u})"><rect width="80" height="96" fill="${P.ink1}"/><g transform="translate(2.6 -1.8) rotate(1.5 40 48)" opacity=".7">${face(u+'b',cold,x==='anger'?'anger':x,ch)}</g></g>`
   +`<path d="${shard}" stroke="${P.moon}" stroke-width=".8" fill="none" opacity=".55"/><path d="M52 30L64 12M36 58L10 70M44 96L48 74L60 66" stroke="${P.moon}" stroke-width=".55" fill="none" opacity=".4"/>`
   +`<rect width="80" height="96" fill="url(#v${u})"/></svg>`;
 }
 function show(who,text,e){
  let k=WHO[who];if(!k||!el){hide();return}
  if(e==='phone'||e==='fake')k='marcos';   /* Ζ9δ1: 'fake' — ΑΡΓΟΣ in the harbour master's voice (js/audio.js speaks it as her, sliding to metal) */   /* Ζ6: a voice on the phone that claims a name (Κ3.Τ «Νίκος») — a phone and a waveform, never his face */
  /* Ζ9ε1 (Π1, the first glance): while the bow lamp is on her face, her portrait — and his, facing her — is lit by its warm gold */
  const glance=typeof P1GLANCE!=='undefined'&&P1GLANCE&&(k==='ele'||k==='aris');
  const x=k==='marcos'?'voice':expr(k,text||'',e),u='pt'+(++uid),L=glance?{c:P.lamp,k:.9,warm:1}:light();
  el.innerHTML=k==='argos'?argos(x,L,u):k==='marcos'?marcos(L,u):k==='self'?self(x,L,u):human(k,x,L,u);
  el.className=`pt on p-${k} x-${x}`+(glance?' lamp':'')+(k==='argos'&&typeof argosHidden==='function'&&argosHidden()?' hid':'');   // Ζ4: cycle 1, ΑΡΓΟΣ hiding — amber, not red
  el.dataset.who=k;el.dataset.x=x;   /* Ζ6: this used to sit inside the comment above (the old «p-mark» failure of --only vault) */
  if(el.parentNode)el.parentNode.classList.add('has-pt');
 }
 function hide(){if(!el)return;el.className='pt';el.innerHTML='';el.dataset.who='';el.dataset.x='';if(el.parentNode)el.parentNode.classList.remove('has-pt')}
 return {show,hide,expr};
})();
function ptShow(w,t,e){PT.show(w,t,e)}
function ptHide(){PT.hide()}

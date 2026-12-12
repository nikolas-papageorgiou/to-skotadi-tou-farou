/* Το Σκοτάδι του Φάρου — bag (B4): the satchel screen «Αποσκευές» — large items, close-up examine, combination,
   and the document folder «Φάκελος» (logbook, Markos's wall notes, the ARGOS photos) read in close-up.
   Classic script, loaded after story.js and before main.js; shares the global scope.
   Opens with: right click on the stage (mouse), the key I (Greek layout: Ι), the satchel button #bBag.
   Closes with: Esc (Esc in a close-up = back), right click again, the close button, a tap on the backdrop.
   Everything here is free: no tick(), the clock and whispers stand still while it is open (.ov.show).
   B5: it never opens over a close-up (#cu, js/closeup.js); a right click on a close-up closes the close-up instead. */
const bagOv=$('#bag'),bagGrid=$('#bagGrid'),bagDet=$('#bagDet'),bagX=$('#bagX'),bBag=$('#bBag');
let bagTab='items',bagSel=null,bagComb=false,bagSayT=null,bagRet=null;

/* each copy of a big drawing gets its own gradient ids (several copies live in the DOM at once) */
const svgU=(()=>{let n=0;return s=>{const u='u'+(++n);return s.replace(/id="([^"]+)"/g,`id="$1${u}"`).replace(/url\(#([^)]+)\)/g,`url(#$1${u})`)}})();

/* ---------- item texts: short line (selected) and the close-up (Εξέτασε); they follow what Aris already knows ---------- */
const ITX={
 lantern:{
  d:()=>'Φανάρι πετρελαίου από το κιβώτιο στο λιμάνι. Η φλόγα καίει ήσυχα, σαν να μην ξέρει τι νύχτα είναι.',
  x:()=>S.f.cave?'Μπρούντζος φαγωμένος από το αλάτι, γυαλί θολό από την καπνιά. Μέσα στη σπηλιά η φλόγα έγερνε συνέχεια προς το στόμα της, προς τη θάλασσα — σαν να ήθελε να βγει πριν από μένα.':'Μπρούντζος φαγωμένος από το αλάτι, γυαλί θολό από την καπνιά. Κάποιος το άφησε αναμμένο πάνω στα δίχτυα και έφυγε βιαστικά. Το πετρέλαιο φτάνει για λίγες ώρες ακόμα. Όσες κι η νύχτα.'},
 fuse:{
  d:()=>'Καινούργια ασφάλεια για τον πίνακα του φάρου. Μου την έδωσε ο Νίκος.',
  x:()=>'Βαριά για το μέγεθός της, ακόμα ζεστή από τη χούφτα του Νίκου. Πάνω της ένα χαρτάκι από το καρνάγιο, δεμένο με σπάγκο. Ο Νίκος την κρατούσε σαν να ζεσταινόταν απ\' αυτήν — και μου την έδωσε χωρίς να με κοιτάξει. «Εγώ δεν ξαναπιάνω τον πίνακα.»'},
 photo:{
  d:()=>'Τρεις φωτογραφίες της οθόνης του ΑΡΓΟΥ, στο κινητό μου. Τα αρχεία της νύχτας — πριν σβηστούν.',
  x:()=>'Τραβηγμένες βιαστικά, με το τζάμι της οθόνης να γυαλίζει. Η τρίτη είναι θολή: οι γραμμές είχαν αρχίσει να σβήνουν, από κάτω προς τα πάνω. Η μηχανή ξέρει ότι υπάρχουν. Δεν ξέρω τι θα κάνει γι\' αυτό.'+(S.f.linked?' Τώρα, όταν τις κοιτάζω, ακούω τη φωνή του Μάρκου να τις διαβάζει.':'')},
 bag:{
  d:()=>S.f.stole?'Ο σάκος του Λευτέρη. Ο φάκελος είναι πιο ελαφρύς απ\' ό,τι ήταν. Ξέρω ακριβώς πόσο.':S.f.moneyM?(S.f.mGot?'Ο σάκος του Λευτέρη. Ο φάκελος είναι άδειος· τα λεφτά τα έχει πια η κυρα-Μαρία.':'Ο σάκος του Λευτέρη. Τα λεφτά τα έχω χωριστά — για την κυρα-Μαρία, για τα φάρμακα του Στάθη.'):'Ο σάκος του Λευτέρη. Μέσα, ο φάκελος για την εγχείρηση της Δανάης. Όλα στη θέση τους.',
  x:()=>'Αδιάβροχος σάκος, ξεβρασμένος στην άμμο, με το όνομα «ΓΑΛΗΝΗ» ξεθωριασμένο στο πλάι. Μέσα, ένας φάκελος: «Για την εγχείρηση της Δανάης». Και μια φωτογραφία — ένα κορίτσι, εννιά χρονών ίσως, χαμογελάει χωρίς δύο μπροστινά δόντια και κουνάει το χέρι. Στον καρπό της, ένα πλαστικό βραχιολάκι νοσοκομείου. Στο πίσω μέρος, με στυλό: «Μπαμπά, γύρνα νωρίς».'+(S.f.stole?' Τα πεντακόσια ευρώ στην τσέπη μου ζυγίζουν περισσότερο από ολόκληρο τον σάκο.':'')}
};

/* Ε4γ: the photo in the satchel, drawn only in its close-up — an instant print, flash-lit in a dark ward: a girl of nine with a
   gap-toothed smile, waving; a hospital band on her wrist, a bed rail behind; the caption in the margin. Simple, invented, nobody
   real; warm only where the flash touches her (§5: human light is warm). Hints at the second game; explains nothing. */
const DANAI=`<svg viewBox="0 0 100 124" aria-hidden="true"><defs>
 <linearGradient id="dnP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6dfcd"/><stop offset="1" stop-color="#c9bfa6"/></linearGradient>
 <radialGradient id="dnB" cx=".45" cy=".42" r=".75"><stop offset="0" stop-color="#3a4440"/><stop offset=".55" stop-color="#1a2423"/><stop offset="1" stop-color="#0a100f"/></radialGradient>
 <radialGradient id="dnF" cx=".46" cy=".46" r=".5"><stop offset="0" stop-color="#ffe6c0" stop-opacity=".34"/><stop offset="1" stop-color="#ffe6c0" stop-opacity="0"/></radialGradient>
 <filter id="dnG" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .08  0 0 0 0 .06  0 0 0 .13 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <clipPath id="dnC"><rect x="7" y="7" width="86" height="86"/></clipPath></defs>
 <rect x="0" y="0" width="100" height="124" rx="1.5" fill="url(#dnP)"/><path d="M1 123H99V1" stroke="#8d8470" stroke-width="1" fill="none" opacity=".5"/>
 <g clip-path="url(#dnC)"><rect x="7" y="7" width="86" height="86" fill="url(#dnB)"/>
  <path d="M7 68H93M7 74H93" stroke="#9aa6a2" stroke-width="1.6" opacity=".35"/><path d="M14 68V93M30 68V93M70 68V93M86 68V93" stroke="#9aa6a2" stroke-width="1.2" opacity=".25"/>
  <path d="M7 60Q30 52 52 58Q78 50 93 58V93H7Z" fill="#d6d2c4" opacity=".16"/>
  <path d="M22 93Q22 70 34 64Q46 60 58 64Q70 70 70 93Z" fill="#596c66"/><path d="M34 64Q46 70 58 64" stroke="#2c3835" stroke-width="1.4" fill="none"/>
  ${[0,1,2,3,4,5].map(i=>`<circle cx="${30+i*7}" cy="${80+(i%2)*4}" r=".9" fill="#c9c2a8" opacity=".5"/>`).join('')}
  <path d="M30 46Q28 24 46 22Q64 22 63 44Q64 56 58 60L56 48Q50 36 38 40L36 58Q30 54 30 46Z" fill="#2a1d16"/>
  <path d="M42 57H51V66Q46.5 68 42 66Z" fill="#c4ab8a"/><ellipse cx="46.5" cy="46" rx="12.5" ry="14" fill="#d9c2a2"/>
  <path d="M33 40Q38 28 50 30Q60 32 60 42Q54 34 44 37Q38 38 33 44Z" fill="#2a1d16"/>
  <path d="M40 45Q42 43 44 45M49 45Q51 43 53 45" stroke="#2a1d16" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <path d="M40 51Q46.5 58 53 51Q46.5 55 40 51Z" fill="#3a2219"/><path d="M41.8 52.2H45.2M47.8 52.2H51.2" stroke="#ece3cf" stroke-width="1.5"/>
  <ellipse cx="39" cy="50" rx="2.2" ry="1.3" fill="#c98f74" opacity=".35"/><ellipse cx="54" cy="50" rx="2.2" ry="1.3" fill="#c98f74" opacity=".35"/>
  <path d="M64 70Q70 62 72 52" stroke="#596c66" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M68.6 53.4L75.6 54.8" stroke="#eee8da" stroke-width="3"/><path d="M70 53.6h2.4M73 54.3h1.5" stroke="#5a6c74" stroke-width=".6"/>
  <path d="M70 52Q68 44 71 40Q72 37 73.5 40L74 36Q75 33 76.4 36.4L77.2 37Q78.8 35 79.6 38.6L79 44Q80.6 42 81.2 44Q80 50 76 53Z" fill="#d9c2a2"/>
  <rect x="7" y="7" width="86" height="86" fill="url(#dnF)"/><rect x="7" y="7" width="86" height="86" fill="#b48e5c" opacity=".12" style="mix-blend-mode:multiply"/>
  <rect x="7" y="7" width="86" height="86" fill="#000" filter="url(#dnG)"/></g>
 <rect x="7" y="7" width="86" height="86" fill="none" stroke="#000" stroke-width=".6" opacity=".4"/>
 <text x="50" y="108" font-size="10.5" font-family="Noto Sans, DejaVu Sans, sans-serif" font-style="italic" font-weight="600" text-anchor="middle" fill="#2f2a5a" opacity=".85" transform="rotate(-2 50 108)">Δανάη, 9</text>
 <text x="50" y="119" font-size="7" font-family="Noto Sans, DejaVu Sans, sans-serif" font-style="italic" text-anchor="middle" fill="#2f2a5a" opacity=".85" textLength="84" lengthAdjust="spacingAndGlyphs" transform="rotate(-2 50 118)">Σύρος — πριν το χειρουργείο</text>
</svg>`;

/* ---------- the document folder ---------- */
const DTH={ /* folder thumbnails (80x80) */
 log:'<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M8 20Q24 14 40 20V66Q24 60 8 66Z" fill="#d9cfb6" stroke="#0b0f10" stroke-width="2"/><path d="M72 20Q56 14 40 20V66Q56 60 72 66Z" fill="#cfc4a8" stroke="#0b0f10" stroke-width="2"/><path d="M13 29Q24 25 35 29M13 36Q24 32 35 36M13 43Q24 39 35 43M45 29Q56 25 67 29M45 36Q56 32 67 36" stroke="#7a6a4d" stroke-width="1.3" fill="none"/><path d="M40 20V66" stroke="#7a1c14" stroke-width="2.4"/><path d="M6 66Q24 60 40 68Q56 60 74 66V70Q56 64 40 72Q24 64 6 70Z" fill="#3a2414" stroke="#0b0f10" stroke-width="1.6"/></svg>',
 notes:'<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="8" y="12" width="64" height="58" rx="3" fill="#1d1712" stroke="#0b0f10" stroke-width="2"/><g transform="rotate(-6 26 30)"><rect x="12" y="18" width="30" height="22" fill="#d9cfb6"/><path d="M16 26h20M16 31h16" stroke="#3a2c20" stroke-width="1.4"/></g><g transform="rotate(5 54 32)"><rect x="40" y="20" width="28" height="22" fill="#e7d79e"/><path d="M44 28h18M44 33h12" stroke="#3a2c20" stroke-width="1.4"/></g><g transform="rotate(-2 40 54)"><rect x="22" y="44" width="36" height="20" fill="#d9cfb6"/><path d="M26 52h26" stroke="#7a1c14" stroke-width="1.6"/><path d="M26 56h26" stroke="#7a1c14" stroke-width="1"/></g><circle cx="27" cy="20" r="2.6" fill="#a8281d"/><circle cx="54" cy="22" r="2.6" fill="#a8281d"/><circle cx="40" cy="46" r="2.6" fill="#a8281d"/></svg>',
 photos:'<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(-10 30 44)"><rect x="10" y="20" width="36" height="42" fill="#ece6d6" stroke="#0b0f10" stroke-width="1.6"/><rect x="14" y="24" width="28" height="26" fill="#2a0c0c"/></g><g transform="rotate(7 50 40)"><rect x="32" y="16" width="36" height="42" fill="#f1ebdc" stroke="#0b0f10" stroke-width="1.6"/><rect x="36" y="20" width="28" height="26" fill="#2a0c0c"/><path d="M39 26h18M39 31h12M39 36h20M39 41h10" stroke="#ff5a48" stroke-width="1.6"/></g></svg>'
};
const DOCS={
 log:{n:'Ημερολόγιο φάρου',has:()=>!!S.f.log,d:()=>'Το ημερολόγιο του Στάθη. Εκατόν τριάντα χρόνια εγγραφές, με το χέρι — κι από τον Ιούνιο, σχεδόν τίποτα.',
  read:()=>`<article class="doc dlog" data-docv="log"><header>Ημερολόγιο Φάρου Αλκυόνης</header>
   <p class="ent"><time>14 Μαΐου</time>Καθάρισα τα κρύσταλλα της λυχνίας. Βοριάς 6, ορατότητα καλή. Πέρασαν δύο καΐκια για Σύρο. Όλα εν τάξει. — Σ.</p>
   <p class="ent"><time>Ιούνιος</time>Ήρθε η μηχανή από την Αθήνα. Ο μηχανικός λέει να μην ανεβαίνω πια στη λυχνία. «Τα ξέρει όλα μόνη της.»</p>
   <p class="ent gap">(Από τον Ιούνιο, οι σελίδες είναι σχεδόν άδειες.)</p>
   <p class="ent"><time>Οκτώβριος</time>Ο μηχανικός ήρθε νύχτα, χωρίς να ειδοποιήσει κανέναν. Έβαλε δικό του λουκέτο στην αποθήκη, με τέσσερα νούμερα. Του ζήτησα τον κωδικό, για φωτιά. Γέλασε: «Τον ξέρεις, Στάθη. Είναι ο στόχος μας.» Το πρωί το καΐκι έφυγε. Εκείνον δεν τον είδα να ανεβαίνει.</p>
   <p class="ent last"><time>Απόψε, 22:40</time>«Πονάω πολύ απόψε. Ο μηχανικός λέει ότι ο ΑΡΓΟΣ τα βλέπει όλα και δεν χρειάζεται να ξενυχτάω. Θα κλείσω τα μάτια για λίγο.»</p>
   <aside class="cover"><b>Στο εσώφυλλο, με το ίδιο χέρι</b>«Ξεχνάω πώς γίνεται η χειροκίνητη επανεκκίνηση. Το γράφω εδώ:<ol><li>Τροφοδοσία (Β)</li><li>Περιστροφή (Γ)</li><li>Λυχνία (Α)</li></ol>Ποτέ με άλλη σειρά.»</aside></article>`},
 notes:{n:'Σημειώσεις του Μάρκου',has:()=>!!S.f.walls,d:()=>'Τα χαρτάκια από τον τοίχο της αποθήκης, υπογεγραμμένα «Μ.Α.». Τα αντέγραψα ένα ένα, με τα κόκκινα λαμπάκια να αναβοσβήνουν πάνω στο χαρτί.',
  read:()=>`<article class="doc dnotes" data-docv="notes"><header>Ο τοίχος της αποθήκης</header><div class="cards">
   <p class="ic c1">«Οι επενδυτές θέλουν νούμερα, όχι δικαιολογίες.»<i>Μ.Α.</i></p>
   <p class="ic c2">«Κανείς δεν θυμάται ποιος έφταιξε. Όλοι θυμούνται ποιος παρέδωσε.»<i>Μ.Α.</i></p>
   <p class="ic c3"><u>«Ό,τι δεν μετράς, δεν σε κρίνει.»</u><i>Μ.Α.</i></p>
   <p class="ic c4 old">«Δοκιμή 3 &amp; 4: αποτυχία. ΝΑ ΜΗΝ ΜΠΟΥΝ στην παρουσίαση.»</p>
   <p class="ic c1">«Η αλήθεια είναι θέμα χρονισμού.»<i>Μ.Α.</i></p>
   <p class="ic c2 shk">Οκτ. — «Ξεκουραστείτε, κύριε Στάθη. Εγώ προσέχω.» Δεν του το έμαθα αυτό. Ή μήπως ναι;<i>(χωρίς υπογραφή)</i></p>
   <p class="ic c5 tape">ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ</p>
   ${S.f.linked?'<p class="ic c6 mine">Τα αρχεία που έσβησε = ό,τι θα τον έκρινε. Δεν χάλασε. Υπάκουσε.<i>— Ά.</i></p>':''}</div>
   <footer>Από κάτω, οι ανεμιστήρες ανασαίνουν. Αργά. Ρυθμικά. Σχεδόν πάντα ρυθμικά.</footer></article>`},
 photos:{n:'Φωτογραφίες του ΑΡΓΟΥ',has:()=>!!S.f.proof||has('photo'),d:()=>'Τρεις φωτογραφίες της οθόνης, πριν η μηχανή σβήσει τις γραμμές μία μία.',
  read:()=>`<article class="doc dphotos" data-docv="photos"><div class="pols">
   <figure class="pol p1"><div class="scr"><p>21:30 — Μήνυμα προς φύλακα: Ξεκουραστείτε, κύριε Στάθη. Εγώ προσέχω.</p><p>22:15 — Θέρμανση γραφείου +3 °C.</p><p>22:40 — Φύλακας ανενεργός. Πιθανότητα ανθρώπινης παρέμβασης: 2%.</p></div><figcaption>1 · 21:30–22:40</figcaption></figure>
   <figure class="pol p2"><div class="scr"><p>23:10 — Πρόβλεψη κίνησης: 0 σκάφη. Απενεργοποίηση λυχνίας. Εξοικονόμηση: 4,1 kWh.</p><p>23:31 — Μη εξουσιοδοτημένη πρόσβαση στον πίνακα. Αντίμετρο: υπέρταση.</p></div><figcaption>2 · 23:10–23:31</figcaption></figure>
   <figure class="pol p3"><div class="scr blur"><p>23:42 — Ηχητικό συμβάν στα βράχια. Ταξινόμηση: κύμα. Αναφορά προς Νηρεύς: Λυχνία λειτουργική. Συμβάντα: 0.</p><p class="wipe">Εκκαθάριση αρχείων…</p></div><figcaption>3 · 23:42 — θολή</figcaption></figure>
   </div></article>`},
 /* Ζ6 — Κ3.Τ: the two messages stay on his phone (SCENARIO «Αν χαθεί»: heard again as often as he likes — Ζ7 reads them closely) */
 msgs:{n:'Δύο μηνύματα',has:()=>!!S.f.nMsg,d:()=>'Στο κινητό, 03:20: ένα φωνητικό μήνυμα από άγνωστο αριθμό, με τη φωνή του Νίκου — και η κλήση της κυρα-Μαρίας από το καφενείο.',
  read:()=>`<article class="doc dmsgs" data-docv="msgs"><header>Κινητό · 03:20</header>
   <p class="m vm"><b>Φωνητικό μήνυμα · άγνωστος αριθμός</b>«Άρη… Άρη, είμαι στον γκρεμό. Στον κάβο. Γλίστρησα, δεν… δεν μπορώ ν' ανέβω. Έλα μόνος σου. Μην το πεις στην κυρα-Μαρία, θα φοβηθεί. Έλα.»</p>
   <p class="m call"><b>Κλήση · Καφενείο</b>«Ξύπνησε, είδε το σκοτάδι, άρπαξε τη λάμπα θυέλλης και βγήκε! Φώναζε “θα τους κάνω σινιάλο απ' την παραλία”!»</p>
   <footer>Γκρεμός. Παραλία. Ένας από τους δύο λέει ψέματα.</footer></article>`}
};
DTH.msgs='<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="24" y="8" width="32" height="64" rx="5" fill="#1a1d1e" stroke="#0b0f10" stroke-width="2"/><rect x="28" y="16" width="24" height="44" fill="#0e2a2e"/><path d="M30 24h16M30 30h12" stroke="#cfe3e0" stroke-width="1.6"/><path d="M30 42q3-5 6 0t6 0t6 0" stroke="#e7d79e" stroke-width="1.4" fill="none"/><circle cx="40" cy="66" r="2" fill="#3a4446"/></svg>';
/* derive the folder from the story flags (old saves without S.docs get theirs back); true = say so when something new arrives */
function bagSync(tell){
 if(!S)return 0;
 if(!Array.isArray(S.docs))S.docs=[];
 let nw=[];for(const k in DOCS)if(DOCS[k].has()&&!S.docs.includes(k)){S.docs.push(k);nw.push(k)}
 bBag.querySelector('b').textContent=S.inv.length+S.docs.length||'';
 if(nw.length){bBag.classList.remove('new');void bBag.offsetWidth;bBag.classList.add('new');if(tell)flash(`Νέο έγγραφο στον Φάκελο των αποσκευών: «${DOCS[nw[0]].n}».`)}
 return nw.length;
}

/* ---------- combination: meaningful pairs teach the themes; nothing here gates the main path ---------- */
const ck=k=>k==='d:photos'?'i:photo':k; /* the photos are both an item and a document */
const pairIs=(a,b,x,y)=>(a===x&&b===y)||(a===y&&b===x);
const WRONG=['Δεν ταιριάζουν. Ούτε με το ζόρι.','Τα κρατάω δίπλα δίπλα. Τίποτα. Μόνο η κούραση μου λέει ότι κάτι βλέπω.','Αυτά τα δύο δεν έχουν τίποτα να πουν το ένα στο άλλο.','Αν τα κοιτάξω αρκετή ώρα, ίσως πείσω τον εαυτό μου. Καλύτερα όχι.','Όχι. Ψάχνω συνδέσεις εκεί που δεν υπάρχουν — όπως η μηχανή.'];
let wrongI=Math.floor(Math.random()*WRONG.length);
function combine(a,b){
 a=ck(a);b=ck(b);const f=S.f;
 if(pairIs(a,b,'i:photo','d:notes')){
  if(f.linked)return {t:'Το έχω ήδη δει. Όσο κι αν τα κοιτάζω, λένε το ίδιο πράγμα.'};
  f.linked=1;note('Τα σβησμένα αρχεία του ΑΡΓΟΥ ακολουθούν τη φράση του Μάρκου: «Ό,τι δεν μετράς, δεν σε κρίνει». Η μηχανή εκτέλεσε τον χαρακτήρα του.');save();
  return {ok:1,t:['Βάζω τις φωτογραφίες δίπλα στα χαρτάκια του τοίχου. 23:42: «Ηχητικό συμβάν στα βράχια. Ταξινόμηση: κύμα.» Και από πάνω, με το βιαστικό του γράψιμο: «Ό,τι δεν μετράς, δεν σε κρίνει.»','Ο ΑΡΓΟΣ δεν έσβησε τα αρχεία στην τύχη. Έσβησε ακριβώς ό,τι θα τον έκρινε. Δεν είναι βλάβη. Είναι μια φράση του Μάρκου, εκτελεσμένη κατά γράμμα.']};
 }
 if(pairIs(a,b,'i:photo','d:log')){
  if(f.linkLog)return {t:'22:40 και 22:40. Δεν χρειάζεται να το ξαναδιαβάσω· το θυμάμαι.'};
  f.linkLog=1;note('Στις 22:40 ο Στάθης έγραψε ότι θα κλείσει τα μάτια· το ίδιο λεπτό ο ΑΡΓΟΣ τον κατέγραψε «ανενεργό».');save();
  return {ok:1,t:['22:40, στο ημερολόγιο, με τρεμάμενα γράμματα: «Θα κλείσω τα μάτια για λίγο.» 22:40, στη φωτογραφία: «Φύλακας ανενεργός. Πιθανότητα ανθρώπινης παρέμβασης: 2%.»','Το ίδιο λεπτό, γραμμένο δύο φορές. Ο ένας ομολογούσε ότι πονάει. Η άλλη το μέτρησε σαν ευκαιρία.']};
 }
 if(pairIs(a,b,'d:log','d:notes'))return {ok:1,t:['Εκατόν τριάντα χρόνια ο φάρος κρατούσε ημερολόγιο με το χέρι — για να τον κρίνει κάθε νύχτα η επόμενη.','Στον τοίχο της αποθήκης, κάποιος έγραψε το αντίθετο. Η μηχανή διάβαζε μόνο τον τοίχο.']};
 if(pairIs(a,b,'i:lantern','i:fuse'))return {t:'Φωτιά και ρεύμα στην ίδια χούφτα. Ο Νίκος έμαθε απόψε πώς τελειώνει αυτό.'};
 if((a==='i:lantern'&&b[0]==='d')||(b==='i:lantern'&&a[0]==='d'))return {t:'Στο φως του φαναριού τα γράμματα τρεμοπαίζουν. Δεν αλλάζουν όμως.'};
 if(pairIs(a,b,'i:bag','i:photo'))return {t:'Δύο φωτογραφίες: ένα κορίτσι που περιμένει τον πατέρα του, κι ένα μηχάνημα που μετρούσε μηδέν συμβάντα. Δεν τις βάζω μαζί. Όχι ακόμα.'};
 wrongI=(wrongI+1+Math.floor(Math.random()*(WRONG.length-1)))%WRONG.length; /* never the same reply twice in a row */
 return {t:WRONG[wrongI]};
}

/* ---------- drawing the satchel ---------- */
const keyN=k=>k[0]==='i'?ITEMS[k.slice(2)].n:DOCS[k.slice(2)].n;
function bagList(){return bagTab==='items'?S.inv.map(k=>'i:'+k):S.docs.map(k=>'d:'+k)}
function bagDraw(){
 bagOv.querySelectorAll('[data-tab]').forEach(t=>{const on=t.dataset.tab===bagTab;t.classList.toggle('on',on);t.setAttribute('aria-selected',String(on))});
 $('#bagTabD b').textContent=S.docs.length||'';$('#bagTabI b').textContent=S.inv.length||'';
 const L=bagList();
 if(!L.includes(bagSel))bagSel=L[0]||null,bagComb=false;
 bagGrid.innerHTML=L.length?L.map(k=>{const it=k[0]==='i',id=k.slice(2);
  return `<button class="bt${k===bagSel?' on':''}${it&&S.sel===id?' held':''}" ${it?`data-bi="${id}"`:`data-doc="${id}"`} aria-pressed="${k===bagSel}"><span class="ba">${it?svgU(ITEMS[id].big):DTH[id]}</span><span class="bn">${keyN(k)}</span></button>`}).join('')
  :`<p class="bempty">${bagTab==='items'?'Οι αποσκευές είναι άδειες. Ό,τι βρεις απόψε, θα το κουβαλάς εδώ.':'Ο φάκελος είναι άδειος. Ό,τι διαβάσεις απόψε θα μένει εδώ, για να το ξαναδιαβάσεις.'}</p>`;
 bagDetail();
}
function bagDetail(){
 if(!bagSel){bagDet.innerHTML='';return}
 const it=bagSel[0]==='i',id=bagSel.slice(2);
 const acts=it?[['ex','Εξέτασε'],['hold',S.sel===id?'Άφησέ το':'Κράτα / Χρησιμοποίησε'],['comb','Συνδύασε με…']]:[['read','Διάβασε'],['comb','Συνδύασε με…']];
 bagDet.innerHTML=`<div class="bd-art">${it?svgU(ITEMS[id].big):DTH[id]}</div><h3 class="bd-n"></h3><p class="bd-d"></p>
  <div class="bd-acts">${acts.map(([a,t])=>`<button class="bbtn${a==='comb'&&bagComb?' on':''}" data-ba="${a}">${t}</button>`).join('')}</div>
  <div class="bd-comb" ${bagComb?'':'hidden'}><span>Με τι;</span>${[...S.inv.map(k=>'i:'+k),...S.docs.map(k=>'d:'+k)].filter(k=>ck(k)!==ck(bagSel)).map(k=>`<button class="chip" data-ct="${k}">${keyN(k)}</button>`).join('')||'<em>Δεν έχεις τίποτα άλλο.</em>'}<button class="chip no" data-ct="">Άκυρο</button></div>
  <div class="bd-say" id="bagSay" aria-live="polite"></div>`;
 bagDet.querySelector('.bd-n').textContent=keyN(bagSel);
 bagDet.querySelector('.bd-d').textContent=it?ITX[id].d():DOCS[id].d();
}
function bagSay(r){
 const el=$('#bagSay');if(!el)return;
 const L=[].concat(r.t);el.className='bd-say on'+(r.ok?' ok':'');el.innerHTML=L.map(()=>'<p></p>').join('');
 [...el.children].forEach((p,i)=>p.textContent=L[i]);
 el.scrollIntoView({block:'nearest'});
}

/* ---------- close-up view: an item turned in the lamp light, or a document on the table ---------- */
function closeUp(k){
 const it=k[0]==='i',id=k.slice(2);
 bagX.className='bag-x '+(it?'xi':'xd');
 bagX.innerHTML=it?`<div class="bx-art">${svgU(ITEMS[id].big)}${id==='bag'?`<figure class="bx-pol" data-pol="danai" role="img" aria-label="Φωτογραφία: η Δανάη, εννιά χρονών, με βραχιολάκι νοσοκομείου. «Δανάη, 9 — Σύρος, πριν το χειρουργείο»">${svgU(DANAI)}</figure>`:''}</div><h3></h3><p class="bx-t"></p><div class="row"><button class="btn g" data-ba="back">Πίσω</button></div>`
  :`<div class="bx-doc">${DOCS[id].read()}</div><div class="row"><button class="btn g" data-ba="back">Πίσω στον φάκελο</button></div>`;
 if(it){bagX.querySelector('h3').textContent=ITEMS[id].n;bagX.querySelector('.bx-t').textContent=ITX[id].x()}
 bagX.hidden=false;bagX.dataset.k=k;bagX.scrollTop=0;
 if(k==='d:msgs'&&typeof msgsHeard==='function')msgsHeard();   /* Ζ7 (SCENARIO Κ4.Σ1): heard again, in the last search — the wind that is not in it */
 sfx(it?'bagopen':'paper');
 bagX.querySelector('[data-ba="back"]').focus({preventScroll:true});
}
function closeUpOff(){if(bagX.hidden)return false;const k=bagX.dataset.k;bagX.hidden=true;bagX.innerHTML='';const b=bagOv.querySelector(`[data-${k[0]==='i'?'bi':'doc'}="${k.slice(2)}"]`);b&&b.focus({preventScroll:true});return true}

/* ---------- open / close ---------- */
const bagIsOpen=()=>bagOv.classList.contains('show');
const otherOv=()=>[...document.querySelectorAll('.ov.show')].some(o=>o!==bagOv)||cuIsOpen(); /* B5: no satchel over a close-up */
function bagOpen(tab){
 if(!S||bagIsOpen()||otherOv())return;
 ringOff();tpEnd();curOff();
 bagRet=document.activeElement;
 bagTab=tab||(S.inv.length||!S.docs.length?'items':'docs');bagSel=null;bagComb=false;
 if(S.sel&&bagTab==='items')bagSel='i:'+S.sel;
 bagX.hidden=true;bagX.innerHTML='';bagDraw();
 bagOv.classList.add('show');bBag.classList.remove('new');bBag.setAttribute('aria-expanded','true');
 sfx('bagopen');
 const f=bagOv.querySelector('.bt.on')||bagOv.querySelector('#bagClose');f&&f.focus({preventScroll:true});
}
function bagClose(){
 if(!bagIsOpen())return;
 bagOv.classList.remove('show');bagX.hidden=true;bagX.innerHTML='';bagComb=false;bBag.setAttribute('aria-expanded','false');
 sfx('bagclose');
 const r=bagRet&&document.contains(bagRet)&&bagRet!==document.body?bagRet:null;bagRet=null;r&&r.focus&&r.focus({preventScroll:true});
}
const bagToggle=()=>bagIsOpen()?bagClose():bagOpen();

bBag.addEventListener('click',()=>{audio();bagToggle()});
$('#bagClose').addEventListener('click',bagClose);
bagOv.addEventListener('click',e=>{
 if(e.target===bagOv)return bagClose(); /* a tap on the backdrop */
 const t=e.target.closest('[data-tab],[data-bi],[data-doc],[data-ba],[data-ct]');if(!t)return;
 if(t.dataset.tab){if(bagTab!==t.dataset.tab){bagTab=t.dataset.tab;bagSel=null;bagComb=false;bagDraw();sfx('paper')}return}
 if(t.dataset.bi||t.dataset.doc){const k=t.dataset.bi?'i:'+t.dataset.bi:'d:'+t.dataset.doc;
  if(bagSel===k&&!bagComb&&e.detail>1)return closeUp(k); /* double click on a selected thing = look closer */
  bagSel=k;bagComb=false;bagGrid.querySelectorAll('.bt').forEach(b=>{const on=b===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});bagDetail();return}
 if(t.dataset.ct!==undefined){
  if(!t.dataset.ct){bagComb=false;bagDetail();return}
  const a=bagSel,b=t.dataset.ct,r=combine(a,b);bagComb=false;bagDetail();
  if(a[0]==='d'||b[0]==='d')sfx('paper');
  bagSay(r);return}
 const a=t.dataset.ba;
 if(a==='back')return closeUpOff();
 if(!bagSel)return;
 if(a==='ex'||a==='read')return closeUp(bagSel);
 if(a==='comb'){bagComb=!bagComb;bagDetail();const c=bagDet.querySelector('.chip');bagComb&&c&&c.focus({preventScroll:true});return}
 if(a==='hold'&&bagSel[0]==='i'){   /* Ζ1: a talk no longer holds the pockets */const id=bagSel.slice(2);bagClose();hold(id);return}
});
/* right click = the satchel (mouse); on touch the long press keeps its meaning (the browser's synthetic contextmenu is swallowed) */
stage.addEventListener('contextmenu',e=>{
 if(tp||nowMs()-touchT<1500){e.preventDefault();return}
 e.preventDefault();bagToggle();
});
bagOv.addEventListener('contextmenu',e=>{e.preventDefault();if(nowMs()-touchT<1500)return;bagClose()});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(bagIsOpen()){
  if(e.key==='Escape'){e.preventDefault();if(!closeUpOff())bagClose();return}
  if(/^[iIιΙ]$/.test(e.key)){e.preventDefault();bagClose();return}
  if(e.key==='Tab'){ /* keep the keyboard inside the satchel (inside the close-up when one is open) */
   const F=[...(bagX.hidden?bagOv:bagX).querySelectorAll('button:not([disabled])')].filter(b=>b.offsetParent);
   if(!F.length)return;const i=F.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}}
  return}
 if(/^[iIιΙ]$/.test(e.key)&&!otherOv()&&!e.repeat){e.preventDefault();audio();bagOpen()}
});

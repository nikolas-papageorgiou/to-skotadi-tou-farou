/* Το Σκοτάδι του Φάρου — bag (B4): the satchel screen «Αποσκευές» — large items, close-up examine, combination,
   and the document folder «Φάκελος» (logbook, Markos's wall notes, the ARGOS photos) read in close-up.
   Classic script, loaded after story.js and before main.js; shares the global scope.
   Opens with: right click on the stage (mouse), the key I (Greek layout: Ι), the satchel button #bBag.
   Closes with: Esc (Esc in a close-up = back), right click again, the close button, a tap on the backdrop.
   Everything here is free: no tick(), the clock and whispers stand still while it is open (.ov.show).
   B5: it never opens over a close-up (#cu, js/closeup.js); a right click on a close-up closes the close-up instead. */
const bagOv=$('#bag'),bagGrid=$('#bagGrid'),bagDet=$('#bagDet'),bagX=$('#bagX'),bBag=$('#bBag');
let bagTab='items',bagSel=null,bagComb=false,bagSayT=null,bagRet=null,bagDrag=null,bagNoClick=false;

/* each copy of a big drawing gets its own gradient ids (several copies live in the DOM at once) */
const svgU=(()=>{let n=0;return s=>{const u='u'+(++n);return s.replace(/id="([^"]+)"/g,`id="$1${u}"`).replace(/url\(#([^)]+)\)/g,`url(#$1${u})`)}})();

/* ---------- item texts: short line (selected) and the close-up (Εξέτασε); they follow what Aris already knows ---------- */
const ITX={
 lantern:{   /* Ζ9γ1: burning with a finger of oil, dry at the cave's mouth, or filled */
  d:()=>lanOut()?(S.f.lanDry2?'Φανάρι πετρελαίου, του Παντελή. Σβηστό ξανά. Στέγνωσε στο πρώτο σκαλί.':'Φανάρι πετρελαίου, του Παντελή. Σβηστό. Στέγνωσε στο στόμα της σπηλιάς.'):S.f.oiled||S.f.cave?'Φανάρι πετρελαίου, απ\' το κιβώτιο στο λιμάνι. Καίει ήσυχα. Σαν να μην ξέρει τι νύχτα είναι.':'Φανάρι πετρελαίου, απ\' το κιβώτιο στο λιμάνι. Καίει ακόμα — με τον πάτο του ντεπόζιτου.',
  x:()=>lanOut()?'Μπρούντζος φαγωμένος απ\' το αλάτι. Το γυαλί μαύρο απ\' την καπνιά, το φιτίλι καψαλισμένο. Το ντεπόζιτο, άδειο'+(S.f.lanDry2?' ξανά':'')+'. Στη βάση, σφηνωμένο, ένα κουτί σπίρτα. Πετρέλαιο θέλει μόνο — και θα ξαναπιάσει.':S.f.cave?'Μπρούντζος φαγωμένος απ\' το αλάτι. Γυαλί θολό απ\' την καπνιά. Στη σπηλιά η φλόγα έγερνε όλο προς το στόμιο, προς τη θάλασσα. Λες κι ήθελε να βγει πριν από μένα.':'Μπρούντζος φαγωμένος απ\' το αλάτι. Γυαλί θολό απ\' την καπνιά. Κάποιος το \'φησε αναμμένο πάνω στα δίχτυα κι έφυγε τρέχοντας.'+(S.f.oiled?' Το γέμισα ως πάνω. Τώρα βγάζει τη νύχτα.':' Το κουνάω: ένα δάχτυλο πετρέλαιο στον πάτο. Δεν θα βγάλει τη νύχτα.')},
 oil:{   /* Ζ9γ1: Maria's tin, or filled at Stathis's drum */
  d:()=>S.f.oiled?'Ένα μπιτονάκι πετρέλαιο, μισό πια. Το υπόλοιπο, για ώρα ανάγκης.':S.f.oilFrom==='maria'?'Το μπιτονάκι της κυρα-Μαρίας. Πετρέλαιο για τις λάμπες της.':'Ένα μπιτονάκι, γεμάτο απ\' το βαρέλι του Στάθη.',
  x:()=>'Τενεκές, βαμμένος πράσινος κάποτε. Το πώμα δεμένο με σπάγκο, να μη χαθεί. Μυρίζει όπως μύριζαν τα σπίτια πριν έρθει το ρεύμα.'+(S.f.oilFrom==='maria'?' Στο πλάι, με μαρκαδόρο: «ΜΑΡΙΑ».':' Στο πλάι, με μπογιά: «ΦΑΡΟΣ».')},
 /* Ζ9γ2 (Σ2): the pliers, the tape, the two together */
 pliers:{
  d:()=>S.f.pliersFrom==='crate'?'Η πένσα του Παντελή, απ\' το κιβώτιο με τα δίχτυα. Γυμνό σίδερο.':'Η πένσα του Στάθη, απ\' το συρτάρι κάτω από τον πίνακα. Γυμνό σίδερο.',
  x:()=>'Βαριά, παλιά. Τα σαγόνια φαγωμένα στις άκρες. Οι λαβές, σκέτο σίδερο — καμιά μόνωση. Στο χέρι μου κρυώνει γρήγορα.'},
 tape:{
  d:()=>S.f.tapeFrom==='wall'?'Η ταινία απ\' τον τοίχο του Μάρκου: «ΜΗΝ ΑΓΓΙΖΕΤΕ — ΜΑΘΑΙΝΕΙ».':'Ένα καρούλι μονωτική ταινία, απ\' το συρτάρι του Στάθη. Λίγη έχει μείνει.',
  x:()=>S.f.tapeFrom==='wall'?'Μονωτική ηλεκτρολόγου, μαύρη, χοντρή. Τα γράμματα με άσπρο μαρκαδόρο, βιαστικά, σαν όλα του. Την κόλλησε για να μην αγγίζει κανείς. Μονώνει όμως το ίδιο.':'Μαύρη μονωτική, δεκαεννιά χιλιοστά. Το χαρτόνι στη μέση μαλακό απ\' την υγρασία. Λίγη έχει μείνει — για τρεις στροφές.'},
 pliersW:{
  d:()=>'Η πένσα, με τις λαβές τυλιγμένες στη μονωτική. Για τη «Β-1».',
  x:()=>S.f.tapeFrom==='wall'?'Τρεις στροφές γύρω από κάθε λαβή. Στη μία διαβάζεται ακόμα «ΜΑΘΑΙΝΕΙ», στην άλλη «ΑΓΓΙΖΕΤΕ». Με αυτήν τα χέρια μου δεν αγγίζουν τίποτα.':'Τρεις στροφές μονωτική γύρω από κάθε λαβή, σφιχτά. Με αυτήν τα χέρια μου δεν αγγίζουν τίποτα.'},
 /* Ζ9ε1 (Π1, SCENARIO §13): the doctor's pen — from her hand, or from kyra-Maria's (the second source); Aris's half thoughts:
    subtext only — never what it is (Nikos's rule, PROGRESS.md §10) */
 pen:{
  d:()=>S.f.elePen==='maria'?'Το στυλό της γιατρού. Το άφησε στη δέστρα, για μένα. Μου το \'δωσε η κυρα-Μαρία.':'Το στυλό της γιατρού. «Γράψ\' το. Με ώρα.»',
  x:()=>'Φτηνό, μπλε, απ\' αυτά που χάνονται σε κάθε τσέπη. Το καπάκι μασημένο στην άκρη — όταν σκέφτεται, φαίνεται. Ζεστό ακόμα; Όχι. Η ιδέα μου.'
   +(S.f.elePen==='maria'?' Δεν μου το \'δωσε στο χέρι. Το άφησε. Δεν είναι το ίδιο. …Ή είναι.':' Εκατόν δέκα, είπε. Απ\' τη θάλασσα. Εντάξει.')+' Με ώρα, είπε. Δύο και δέκα. Το θυμάμαι χωρίς να το γράψω.'},
 fuse:{
  d:()=>'Καινούργια ασφάλεια, για τον πίνακα του φάρου. Απ\' τον Νίκο.',
  x:()=>'Βαριά για το μέγεθός της. Ζεστή ακόμα απ\' τη χούφτα του Νίκου. Ένα χαρτάκι απ\' το καρνάγιο, δεμένο με σπάγκο. Την κρατούσε σφιχτά, σαν να ζεσταινόταν. Μου τη \'δωσε χωρίς να με κοιτάξει. «Εγώ δεν ξαναπιάνω εκείνον τον πίνακα.»'},
 photo:{
  d:()=>'Τρεις φωτογραφίες της οθόνης του ΑΡΓΟΥ, στο κινητό μου. Τα αρχεία της νύχτας — πριν σβηστούν.',
  x:()=>'Βιαστικές. Το τζάμι γυαλίζει πάνω στα γράμματα. Η τρίτη βγήκε θολή — οι γραμμές είχαν αρχίσει να σβήνουν, από κάτω προς τα πάνω. Η μηχανή ξέρει ότι τις έχω. Τι θα κάνει γι\' αυτό… δεν ξέρω.'+(S.f.linked?' Και τώρα, όποτε τις κοιτάζω, τις ακούω με τη φωνή του Μάρκου.':'')},
 bag:{
  d:()=>S.f.stole?'Ο σάκος του Λευτέρη. Ο φάκελος είναι πιο ελαφρύς απ\' ό,τι ήταν. Ξέρω ακριβώς πόσο.':S.f.moneyM?(S.f.mGot?'Ο σάκος του Λευτέρη. Ο φάκελος, άδειος. Τα λεφτά τα \'χει πια η κυρα-Μαρία.':'Ο σάκος του Λευτέρη. Τα λεφτά τα κρατάω χωριστά. Για την κυρα-Μαρία. Για τα φάρμακα του Στάθη.'):'Ο σάκος του Λευτέρη. Μέσα, ο φάκελος για την εγχείρηση της Δανάης. Όλα στη θέση τους.',
  x:()=>'Αδιάβροχος σάκος, ξεβρασμένος στην άμμο. Στο πλάι, ξεθωριασμένο: «ΓΑΛΗΝΗ». Μέσα, ένας φάκελος: «Για την εγχείρηση της Δανάης». Και μια φωτογραφία. Ένα κορίτσι, εννιά χρονών να \'ναι. Της λείπουν τα δυο μπροστινά δόντια, γελάει, κουνάει το χέρι. Στον καρπό, πλαστικό βραχιολάκι νοσοκομείου. Πίσω, με στυλό: «Μπαμπά, γύρνα νωρίς».'+(S.f.stole?' Τα πεντακόσια στην τσέπη μου ζυγίζουν πιο πολύ απ\' όλο τον σάκο.':'')}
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
   <p class="ent"><time>12 Μαΐου</time>Ο Νίκος ανέβηκε μόνος του ως πάνω. Μέτρησε τα σκαλιά: 116. Του είπα 117 με το κατώφλι. Θύμωσε.</p>
   <p class="ent"><time>14 Μαΐου</time>Καθάρισα τα κρύσταλλα της λυχνίας. Βοριάς 6, ορατότητα καλή. Πέρασαν δύο καΐκια για Σύρο. Όλα εν τάξει. — Σ.</p>
   <p class="ent"><time>3 Ιουνίου</time>Ήρθε η μηχανή. Ο μηχανικός λέει να μην ανεβαίνω, τα βλέπει όλα. Ανέβηκα. Δεν είχα τι να κάνω εκεί πάνω. Κατέβηκα.</p>
   <p class="ent gap">(Από εκεί και πέρα, οι σελίδες σχεδόν άδειες.)</p>
   <p class="ent"><time>Οκτώβρης</time>Ο μηχανικός ήρθε νύχτα, χωρίς να πει σε κανέναν. Έβαλε δικό του λουκέτο στην αποθήκη, με τέσσερα νούμερα. Του ζήτησα τον κωδικό, για φωτιά. Γέλασε. «Τον ξέρεις, Στάθη. Είναι ο στόχος μας.» Το πρωί το καΐκι έφυγε. Εκείνον δεν τον είδα ν' ανεβαίνει στο καΐκι.</p>
   <p class="ent last"><time>Απόψε, 22:40</time>«Πονάω πολύ απόψε. Η μηχανή λέει να ξεκουραστώ, αυτή προσέχει. Θα κλείσω τα μάτια λίγο.»</p>
   <aside class="cover"><b>Στο εσώφυλλο, με το ίδιο χέρι</b>«ΞΕΧΝΑΩ. Χειροκίνητη επανεκκίνηση:<ol><li>Τροφοδοσία (Β)</li><li>Περιστροφή (Γ)</li><li>Λυχνία (Α)</li></ol>ΠΟΤΕ αλλιώς.»</aside></article>`},
 notes:{n:'Σημειώσεις του Μάρκου',has:()=>!!S.f.walls,d:()=>'Τα χαρτάκια απ\' τον τοίχο της αποθήκης. Υπογραφή: «Μ.Α.». Τα αντέγραψα ένα ένα, με τα κόκκινα λαμπάκια ν\' αναβοσβήνουν πάνω στο χαρτί.',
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
 msgs:{n:'Δύο μηνύματα',has:()=>!!S.f.nMsg,d:()=>'Στο κινητό, 03:20. Ένα φωνητικό από άγνωστο αριθμό, με τη φωνή του Νίκου. Και η κλήση της κυρα-Μαρίας απ\' το καφενείο.',
  read:()=>`<article class="doc dmsgs" data-docv="msgs"><header>Κινητό · 03:20</header>
   <p class="m vm"><b>Φωνητικό μήνυμα · άγνωστος αριθμός</b>«Άρη… Άρη, είμαι στον γκρεμό. Στον κάβο. Γλίστρησα, δεν… δεν μπορώ ν' ανέβω. Έλα μόνος σου. Μην το πεις στην κυρα-Μαρία, θα φοβηθεί. Έλα.»</p>
   <p class="m call"><b>Κλήση · Καφενείο</b>«Ξύπνησε, είδε το σκοτάδι, άρπαξε τη λάμπα θυέλλης και βγήκε! Φώναζε “θα τους κάνω σινιάλο απ' την παραλία”!»</p>
   <footer>Γκρεμός. Παραλία. Ένας από τους δύο λέει ψέματα.</footer></article>`}
};
/* Ζ9γ2 (SCENARIO «Συνδυασμοί», Σ4): «Δύο φορές 22:40» — the logbook's last line beside the machine's, the same minute: from the
   photos (photo + log in the satchel: S.f.linkLog) or from the 08:00 board's photo (S.f.green — its «Ενέργεια» has the keeper's 22:40
   too) with the logbook read (S.f.log). Proof that the keeper was in pain, not careless: in the report (Κ.1) it can be shown for
   Stathis (S.f.repSt) and the conscience then asks about him (js/story.js) — never after a bribe (sold knowledge proves nothing). */
const twiceSrc=()=>S.f.linkLog&&S.f.linkLog!=='board'?'photo':'board';
DTH.twice='<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(-6 26 40)"><rect x="6" y="16" width="34" height="46" fill="#d9cfb6" stroke="#0b0f10" stroke-width="1.8"/><path d="M10 26h24M10 32h20M10 38h24" stroke="#7a6a4d" stroke-width="1.2"/><path d="M10 47h22" stroke="#2f2a5a" stroke-width="1.6"/></g><g transform="rotate(5 54 40)"><rect x="40" y="16" width="34" height="46" fill="#160505" stroke="#0b0f10" stroke-width="1.8"/><path d="M44 26h22M44 32h16M44 38h24" stroke="#ff5a48" stroke-width="1.2" opacity=".7"/><path d="M44 47h22" stroke="#ff5a48" stroke-width="1.8"/></g><text x="40" y="74" font-size="10" font-weight="700" text-anchor="middle" font-family="DejaVu Sans Mono, monospace" fill="#e7d79e">22:40</text></svg>';
DOCS.twice={n:'Δύο φορές 22:40',has:()=>!!(S.f.linkLog||(S.f.green&&S.f.log)),d:()=>'Το ημερολόγιο του Στάθη και το αρχείο της μηχανής, το ίδιο λεπτό. Ο ένας πονούσε. Η άλλη μετρούσε.',
 read:()=>`<article class="doc dtwice" data-docv="twice"><header>Δύο φορές 22:40</header><div class="two">
  <figure class="hand"><figcaption>Ημερολόγιο φάρου · με το χέρι του Στάθη</figcaption><p><time>22:40</time>«Πονάω πολύ απόψε. Η μηχανή λέει να ξεκουραστώ, αυτή προσέχει. Θα κλείσω τα μάτια λίγο.»</p></figure>
  <figure class="mach"><figcaption>${twiceSrc()==='photo'?'Αρχείο ΑΡΓΟΥ · φωτογραφία 1':'Αναφορά 08:00 · Ενέργεια · φωτογραφία'}</figcaption><p><time>22:40</time>${twiceSrc()==='photo'?'Φύλακας ανενεργός. Πιθανότητα ανθρώπινης παρέμβασης: 2%.':'Φύλακας ανενεργός · φωτισμός γραφείου εκτός · εξοικονόμηση 0,2 kWh'}</p></figure></div>
  <footer>Ο φύλακας δεν κοιμόταν από αμέλεια. Πονούσε — και η μηχανή το μέτρησε.${S.f.bribe?'<br><i>Την ξέρω αυτή την απόδειξη. Την πούλησα μαζί με τα υπόλοιπα.</i>':''}</footer></article>`};
DTH.msgs='<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="24" y="8" width="32" height="64" rx="5" fill="#1a1d1e" stroke="#0b0f10" stroke-width="2"/><rect x="28" y="16" width="24" height="44" fill="#0e2a2e"/><path d="M30 24h16M30 30h12" stroke="#cfe3e0" stroke-width="1.6"/><path d="M30 42q3-5 6 0t6 0t6 0" stroke="#e7d79e" stroke-width="1.4" fill="none"/><circle cx="40" cy="66" r="2" fill="#3a4446"/></svg>';
/* Ζ9δ2 (αρχή Η): «Η σελίδα της Ελένης» — the island doctor's notebook, in ink, sent to Aris's phone in the second breath (Κ2.Α) or torn
   out for him at the dawn (S.f.eleRec, js/story.js eleGot). What happened tonight, with hours: against ΑΡΓΟΣ's «Συμβάντα: 0» and its
   «αιτία: αλκοόλ». It proves THAT, not WHO — in the report it rides along with the proof, it is not one (no new way to the truth). */
DTH.ele='<svg viewBox="0 0 80 80" aria-hidden="true"><g transform="rotate(-5 40 40)"><rect x="14" y="8" width="52" height="64" fill="#e6e1d2" stroke="#0b0f10" stroke-width="1.8"/><path d="M14 18H66M14 26H66M14 34H66M14 42H66M14 50H66M14 58H66" stroke="#9fb8c0" stroke-width=".7"/><path d="M24 8V72" stroke="#a8281d" stroke-width=".9" opacity=".7"/>'
 +'<path d="M27 15h22M27 23h30M27 31h18M27 39h28M27 47h24" stroke="#1f2a5a" stroke-width="1.5"/><path d="M27 50h26" stroke="#a8281d" stroke-width="1.6"/><path d="M27 63h20" stroke="#1f2a5a" stroke-width="1.5"/><path d="M44 60l10 6M54 60l-10 6" stroke="#1f2a5a" stroke-width="1.2"/></g></svg>';
DOCS.ele={n:'Η σελίδα της Ελένης',has:()=>!!S.f.eleRec,d:()=>'Μια σελίδα από το τετράδιο του ιατρείου. Γράμματα γιατρού, με στυλό. Ό,τι έγινε απόψε, με ώρες — κι η «διόρθωση» που της ζήτησε η μηχανή.',
 read:()=>`<article class="doc dele" data-docv="ele"><header>Ιατρείο Αλκυόνης · Ε.</header>
  <p class="ent"><time>23:40</time>Γδούπος από τις Ξέρες. Ο φάρος σβηστός από τις 23:10, λέει η Μαρία. Η «Γαλήνη» — ο Λευτέρης αγνοείται.</p>
  <p class="ent"><time>00:20</time>Στάθης, ο φύλακας. Γραφείο φάρου. Πυρετός 39,8. Πόνος — μήνες τώρα, δεν το λέει. Μυρίζει ούζο. <u>Δεν είναι μέθη.</u></p>
  <p class="ent"><time>01:00</time>Διακομιδή στη Σύρο, με τη βάρκα του ιατρείου.</p>
  <p class="ent"><time>02:10</time>Άφησα στην Αλκυόνη τον λιμενοφύλακα (Άρη). Παπούτσια πόλης.</p>
  <p class="ent"><time>Σύρος</time>Δανάη (του Λευτέρη): ξύπνησε. Σφυγμοί 90. Ζητά τον πατέρα της. Και «τον φάρο».</p>
  <p class="ent sys"><time>Εφημερία</time>Τηλέφωνο από «σύστημα ΑΡΓΟΣ, φάρος Αλκυόνης». Ζητά να διορθωθεί: αιτία «αλκοόλ», Αλκυόνη «συμβάντα: 0». <s>Διόρθωση</s> ΟΧΙ.</p>
  <footer>Με στυλό. Δεν σβήνεται. Μόνο μουτζουρώνεται.${S.f.bribe?'<br><i>Κι εγώ πούλησα ό,τι ήξερα. Η σελίδα της λέει την αλήθεια· εγώ όχι.</i>':''}</footer></article>`};
/* derive the folder from the story flags (old saves without S.docs get theirs back); true = say so when something new arrives */
function bagSync(tell){
 if(!S)return 0;
 if(!Array.isArray(S.docs))S.docs=[];
 let nw=[];for(const k in DOCS)if(DOCS[k].has()&&!S.docs.includes(k)){S.docs.push(k);nw.push(k)}
 bBag.querySelector('b').textContent=S.inv.length+S.docs.length||'';
 if(nw.length){bBag.classList.remove('new');void bBag.offsetWidth;bBag.classList.add('new');if(tell)flash(`Νέο έγγραφο στον Φάκελο των αποσκευών: «${DOCS[nw[0]].n}».`)}
 return nw.length;
}

/* ---------- combination: meaningful pairs teach the themes; Ζ9γ1: the first one that the story needs (oil + lantern, before the cave;
   docs/SCENARIO.md «Συνδυασμοί αντικειμένων») — the rest stay free. A pair that makes no sense gets a reply in Aris's own words. ---------- */
const ck=k=>k==='d:photos'?'i:photo':k; /* the photos are both an item and a document */
const pairIs=(a,b,x,y)=>(a===x&&b===y)||(a===y&&b===x);
const WRONG=['Δεν ταιριάζουν. Ούτε με το ζόρι.','Τα κρατάω δίπλα δίπλα. Τίποτα. Η κούραση μόνο μου λέει πως κάτι βλέπω.','Αυτά τα δυο δεν έχουν να πουν τίποτα μεταξύ τους.','Αν τα κοιτάζω πολλή ώρα, θα πείσω τον εαυτό μου. Καλύτερα όχι.','Όχι. Βλέπω συνδέσεις εκεί που δεν υπάρχουν. Σαν τη μηχανή.'];
let wrongI=Math.floor(Math.random()*WRONG.length);
function combine(a,b){
 a=ck(a);b=ck(b);const f=S.f;
 if(pairIs(a,b,'i:photo','d:notes')){
  if(f.linked)return {t:'Το \'χω δει. Όσο κι αν τα κοιτάζω, το ίδιο λένε.'};
  f.linked=1;note('Τα σβησμένα αρχεία του ΑΡΓΟΥ ακολουθούν τη φράση του Μάρκου: «Ό,τι δεν μετράς, δεν σε κρίνει». Η μηχανή εκτέλεσε τον χαρακτήρα του.');save();
  return {ok:1,t:['Οι φωτογραφίες δίπλα στα χαρτάκια του τοίχου. 23:42: «Ηχητικό συμβάν στα βράχια. Ταξινόμηση: κύμα.» Και από πάνω, με το βιαστικό του γράψιμο: «Ό,τι δεν μετράς, δεν σε κρίνει.»','Δεν τα \'σβησε στην τύχη. Έσβησε ακριβώς ό,τι θα τον έκρινε. Δεν είναι βλάβη. Είναι μια κουβέντα του Μάρκου. Κατά γράμμα.']};
 }
 if(pairIs(a,b,'i:photo','d:log')){
  if(f.linkLog)return {t:'22:40 και 22:40. Δεν θέλει ξαναδιάβασμα. Το θυμάμαι.'};
  f.linkLog=1;note('Στις 22:40 ο Στάθης έγραψε ότι θα κλείσει τα μάτια· το ίδιο λεπτό ο ΑΡΓΟΣ τον κατέγραψε «ανενεργό».');save();
  twiceGot();   /* Ζ9γ2 (Σ4): a document of the folder now — «Δύο φορές 22:40» (js/story.js) */
  return {ok:1,t:['22:40, στο ημερολόγιο, με γράμματα που τρέμουν: «Θα κλείσω τα μάτια λίγο.» 22:40, στη φωτογραφία: «Φύλακας ανενεργός. Πιθανότητα ανθρώπινης παρέμβασης: 2%.»','Το ίδιο λεπτό, γραμμένο δυο φορές. Ο Στάθης έγραφε ότι πονάει. Η μηχανή το μέτρησε. Σαν ευκαιρία.']};
 }
 /* Ζ9γ2 (Σ4): the second source — the 08:00 board's photo has the keeper's 22:40 too */
 if(pairIs(a,b,'d:board','d:log')){
  if(f.linkLog||S.docs.includes('twice'))return {t:'22:40 και 22:40. Το \'χω ήδη στον Φάκελο.'};
  f.linkLog='board';note('Στις 22:40 ο Στάθης έγραψε ότι πονούσε· το ίδιο λεπτό, στην αναφορά των 08:00, «Φύλακας ανενεργός».');save();twiceGot();
  return {ok:1,t:['22:40, στο ημερολόγιο: «Θα κλείσω τα μάτια λίγο.» 22:40, στην πράσινη σελίδα, στην «Ενέργεια»: «Φύλακας ανενεργός».','Το ίδιο λεπτό. Ο Στάθης έγραφε ότι πονάει. Η μηχανή το έγραψε για κέρδος.']};
 }
 /* Ζ9δ2: Eleni's page beside the machine's own words — the same night, two ledgers */
 if(pairIs(a,b,'d:ele','i:photo')){
  if(f.linkEle)return {t:'23:40 και 23:42. Τα \'χω βάλει δίπλα δίπλα. Το ίδιο λένε.'};
  f.linkEle=1;note('23:40, στο τετράδιο της Ελένης: «Γδούπος από τις Ξέρες». 23:42, στο αρχείο του ΑΡΓΟΥ: «Ταξινόμηση: κύμα. Συμβάντα: 0.» Δύο λεπτά διαφορά. Ένα καΐκι.');save();
  return {ok:1,t:['23:40, με στυλό: «Γδούπος από τις Ξέρες. Η “Γαλήνη”.» 23:42, στη φωτογραφία της οθόνης: «Ηχητικό συμβάν στα βράχια. Ταξινόμηση: κύμα. Συμβάντα: 0.»','Δύο λεπτά. Η γιατρός άκουσε ένα καΐκι. Η μηχανή άκουσε κύμα — γιατί το κύμα δεν μετράει.']};
 }
 if(pairIs(a,b,'d:ele','d:log')||pairIs(a,b,'d:ele','d:twice'))return {ok:1,t:['22:40, ο Στάθης: «Πονάω πολύ απόψε.» 00:20, η Ελένη: «Πυρετός 39,8. Δεν είναι μέθη.»','Ο ένας το έγραψε για να το πει σε κάποιον. Η άλλη το διάβασε. Κανείς από τους δύο δεν ήταν μηχανή.']};
 if(pairIs(a,b,'d:ele','d:board'))return {ok:1,t:['Στην πράσινη σελίδα, στις λεπτομέρειες: «ηχώ χωρίς ταυτότητα» — μετά «κύμα». Στο τετράδιο: «Η “Γαλήνη”».','Η ίδια νύχτα, γραμμένη από δυο χέρια. Το ένα έχει όνομα.']};
 if(pairIs(a,b,'d:ele','d:notes'))return {ok:1,t:['«Ό,τι δεν μετράς, δεν σε κρίνει», στον τοίχο. Κι εκείνη γράφει τα πάντα, με ώρα. Για να κριθεί.']};
 if(pairIs(a,b,'d:twice','i:photo')||pairIs(a,b,'d:twice','d:log')||pairIs(a,b,'d:twice','d:board'))return {t:'Δύο φορές 22:40. Τα \'χω ήδη βάλει δίπλα δίπλα.'};
 /* Ζ9ε1: the doctor's pen — with her page, the same blue; with the logbook, the keeper wrote too; with anything else, a half thought */
 if(pairIs(a,b,'i:pen','d:ele'))return {ok:1,t:['Το ίδιο μπλε. Το ίδιο βιαστικό εφτά, με την παύλα στη μέση.','Γράφει όπως μιλάει. Γρήγορα, με ώρα, χωρίς να κοιτάζει αν την ακούς.']};
 if(pairIs(a,b,'i:pen','d:log')||pairIs(a,b,'i:pen','d:twice'))return {t:'Ο Στάθης έγραφε με μολύβι. Κι εκείνη με στυλό. Οι μηχανές δεν γράφουν. Σβήνουν.'};
 if(a==='i:pen'||b==='i:pen'){const o=a==='i:pen'?b:a;return {t:o==='i:photo'?'Οι φωτογραφίες είναι για τη μηχανή. Το στυλό είναι για μένα. Για ό,τι δεν θα σβηστεί.':o==='i:lantern'?'Στο φως του φαναριού το καπάκι γυαλίζει εκεί που το \'χει δαγκώσει. Τίποτα. Πάμε.':'Όχι. Αυτό είναι για να γράφω. Με ώρα.'}}
 /* Ζ9γ2 (Σ2): the pliers and the tape — «Πένσα, τυλιγμένη» */
 if(pairIs(a,b,'i:pliers','i:tape'))return pliersWrap();   /* js/story.js */
 if(a==='i:pliersW'||b==='i:pliersW'){const o=a==='i:pliersW'?b:a;
  return {t:o==='i:fuse'?'Η ασφάλεια μπαίνει με το χέρι. Η πένσα είναι για ό,τι δεν πρέπει ν\' αγγίξω.':o==='i:lantern'?'Το φανάρι το κρατάω απ\' το χερούλι. Η πένσα είναι για τη «Β-1».':'Τυλιγμένη είναι. Για τη «Β-1», στις μπαταρίες. Όχι γι\' αυτό.'}}
 if(pairIs(a,b,'i:pliers','i:fuse'))return {t:'Η ασφάλεια μπαίνει με το χέρι. Η πένσα είναι για ό,τι δεν πρέπει ν\' αγγίξω.'};
 if(pairIs(a,b,'i:tape','i:fuse'))return {t:'Ο Νίκος δεν χρειαζόταν ταινία. Χρειαζόταν κάποιον να του πει «μην».'};
 if(pairIs(a,b,'i:tape','d:notes'))return {t:'Από εκεί την ξεκόλλησα. Ο τοίχος λέει το ίδιο και χωρίς αυτήν.'};
 if((a==='i:pliers'||b==='i:pliers')&&(a==='i:oil'||b==='i:oil'||a==='i:lantern'||b==='i:lantern'))return {t:'Σίδερο και πετρέλαιο. Δεν φτιάχνουν τίποτα μαζί.'};
 if(pairIs(a,b,'d:log','d:notes'))return {ok:1,t:['Εκατόν τριάντα χρόνια ημερολόγιο, με το χέρι. Κάθε νύχτα γραμμένη, για να την κρίνει η επόμενη.','Στον τοίχο της αποθήκης, κάποιος έγραψε το αντίθετο. Η μηχανή διάβαζε μόνο τον τοίχο.']};
 if(pairIs(a,b,'i:oil','i:lantern'))return lanFill();   /* js/story.js */
 if(pairIs(a,b,'i:oil','i:fuse'))return {t:'Πετρέλαιο και ασφάλεια. Ο Νίκος κάηκε με λιγότερα.'};
 if(pairIs(a,b,'i:oil','i:bag'))return {t:'Να μυρίζουν πετρέλαιο τα λεφτά της μικρής; Όχι.'};
 if(pairIs(a,b,'i:oil','i:photo'))return {t:'Το κινητό μου μέσα στο πετρέλαιο. Θα χαιρόταν η μηχανή.'};
 if((a==='i:oil'&&b[0]==='d')||(b==='i:oil'&&a[0]==='d'))return {t:'Πετρέλαιο πάνω στο χαρτί, κι ένα σπίρτο. Έτσι σβήνουν τα αρχεία. Όχι εγώ.'};
 if(pairIs(a,b,'i:lantern','i:fuse'))return {t:'Φωτιά και ρεύμα στην ίδια χούφτα. Ο Νίκος το \'μαθε απόψε πού βγάζει αυτό.'};
 if((a==='i:lantern'&&b[0]==='d')||(b==='i:lantern'&&a[0]==='d'))return {t:lanOut()?'Χωρίς φλόγα, το φανάρι δεν μου διαβάζει τίποτα.':'Στο φως του φαναριού τα γράμματα τρεμοπαίζουν. Δεν αλλάζουν όμως.'};
 if(pairIs(a,b,'i:bag','i:photo'))return {t:'Ένα κορίτσι που περιμένει τον πατέρα του. Μια οθόνη που μετράει μηδέν συμβάντα. Δεν τις βάζω μαζί. Όχι ακόμα.'};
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
  :`<p class="bempty">${bagTab==='items'?'Άδειες ακόμα. Ό,τι βρεις απόψε, εδώ θα το κουβαλάς.':'Άδειος ακόμα. Ό,τι διαβάσεις απόψε μένει εδώ, να το ξαναδιαβάζεις.'}</p>`;
 bagDetail();
}
function bagDetail(){
 bagGrid.classList.toggle('picking',!!(bagComb&&bagSel));   /* Ζ9γ1: while «Χρήση με…» is open the other things are targets too */
 bagGrid.querySelectorAll('.bt').forEach(b=>{const k=b.dataset.bi?'i:'+b.dataset.bi:'d:'+b.dataset.doc;b.classList.toggle('tgt',!!(bagComb&&bagSel&&ck(k)!==ck(bagSel)))});
 if(!bagSel){bagDet.innerHTML='';return}
 const it=bagSel[0]==='i',id=bagSel.slice(2);
 const acts=it?[['ex','Εξέτασε'],['hold',S.sel===id?'Άφησέ το':'Κράτα / Χρησιμοποίησε'],['comb','Χρήση με…']]:[['read','Διάβασε'],['comb','Χρήση με…']];
 bagDet.innerHTML=`<div class="bd-art">${it?svgU(ITEMS[id].big):DTH[id]}</div><h3 class="bd-n"></h3><p class="bd-d"></p>
  <div class="bd-acts">${acts.map(([a,t])=>`<button class="bbtn${a==='comb'&&bagComb?' on':''}" data-ba="${a}"${a==='comb'?` aria-expanded="${bagComb}" aria-controls="bagCombL" aria-keyshortcuts="U"`:''}>${t}</button>`).join('')}</div>
  <div class="bd-comb" id="bagCombL" role="group" aria-label="Χρήση με: διάλεξε με τι (βέλη, Enter· Esc για άκυρο)" ${bagComb?'':'hidden'}><span>Με τι;</span>${[...S.inv.map(k=>'i:'+k),...S.docs.map(k=>'d:'+k)].filter(k=>ck(k)!==ck(bagSel)).map(k=>`<button class="chip" data-ct="${k}">${keyN(k)}</button>`).join('')||'<em>Δεν έχεις τίποτα άλλο.</em>'}<button class="chip no" data-ct="">Άκυρο</button></div>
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

/* Ζ9γ1: one combination, however it was asked for (a chip, a target clicked in the grid, a drag): the reply sits in the detail of the
   first thing, the grid is drawn again (a filled lantern changes its picture), the keyboard stays where it was useful */
function bagCombine(a,b,focus){
 if(!a||!b||ck(a)===ck(b))return null;
 const r=combine(a,b);bagSel=r.sel||a;bagComb=false;bagDraw();   /* Ζ9γ2: a combination that makes a new thing selects it (r.sel) */
 if(a[0]==='d'||b[0]==='d')sfx('paper');
 bagSay(r);
 const t=bagGrid.querySelector(`[data-${b[0]==='i'?'bi':'doc'}="${b.slice(2)}"]`);
 if(t){t.classList.remove('hit');void t.offsetWidth;t.classList.add('hit')}
 if(focus){const f=bagDet.querySelector('[data-ba="comb"]')||bagGrid.querySelector('.bt.on');f&&f.focus({preventScroll:true})}
 return r;
}
const btKey=b=>b.dataset.bi?'i:'+b.dataset.bi:'d:'+b.dataset.doc;
function bagCombOpen(){if(!bagSel||!bagX.hidden)return;bagComb=true;bagDetail();const c=bagDet.querySelector('.chip');c&&c.focus({preventScroll:true})}
function bagCombShut(){bagComb=false;bagDetail();const c=bagDet.querySelector('[data-ba="comb"]');c&&c.focus({preventScroll:true})}

/* ---------- Ζ9γ1: drag one thing onto another — Pointer Events, so touch and mouse alike. A plain press stays a selection (the
   pointer must travel 7 px with a mouse, 12 with a finger before it is a drag); a «ghost» of the picture follows the pointer, the
   thing under it lights up; let go on it = the combination, anywhere else = nothing. The drag only joins things of the open tab. ---------- */
function bagDragEnd(e,cancel){
 const d=bagDrag;if(!d||(e&&e.pointerId!==d.id))return;bagDrag=null;
 if(!d.on)return;
 d.ghost.remove();d.el.classList.remove('drag');bagGrid.classList.remove('dragging');if(d.over)d.over.classList.remove('drop');
 bagNoClick=true;setTimeout(()=>{bagNoClick=false},0);   /* the click that the browser may send with the release is not a selection */
 if(!cancel&&d.over)bagCombine(d.k,btKey(d.over),true);
}
bagGrid.addEventListener('pointerdown',e=>{
 if(e.button>0||bagDrag)return;const t=e.target.closest('.bt');if(!t)return;
 if(e.pointerType==='touch')touchT=nowMs();   /* a long press here is not the stage's (no context menu closing the satchel) */
 bagDrag={k:btKey(t),el:t,id:e.pointerId,x0:e.clientX,y0:e.clientY,t0:nowMs(),on:false,ghost:null,over:null,touch:e.pointerType!=='mouse',pan:false,grab:false};
});
window.addEventListener('pointermove',e=>{
 const d=bagDrag;if(!d||e.pointerId!==d.id)return;
 if(!d.on){
  if(d.touch&&!bagGrabs(d,e.clientX,e.clientY)){bagDrag=null;return}   /* Ζ9γ2: a quick vertical swipe is a scroll */
  if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<(d.touch?12:7))return;
  if(!bagIsOpen()||!bagX.hidden){bagDrag=null;return}
  d.on=true;try{d.el.setPointerCapture(e.pointerId)}catch(err){}
  const g=document.createElement('div');g.className='bag-ghost';g.setAttribute('aria-hidden','true');g.innerHTML=d.k[0]==='i'?svgU(ITEMS[d.k.slice(2)].big):DTH[d.k.slice(2)];
  document.body.appendChild(g);d.ghost=g;d.el.classList.add('drag');bagGrid.classList.add('dragging');bagComb=false;bagDetail();
  sfx('bagopen')}
 if(e.cancelable)e.preventDefault();
 const gw=d.ghost.offsetWidth||80;d.ghost.style.transform=`translate(${(e.clientX-gw/2).toFixed(0)}px,${(e.clientY-gw/2-(d.touch?gw*.55:0)).toFixed(0)}px)`;   /* a finger would hide it: lifted above it */
 const el=document.elementFromPoint(e.clientX,e.clientY),tg=el&&el.closest('#bagGrid .bt'),over=tg&&tg!==d.el&&ck(btKey(tg))!==ck(d.k)?tg:null;
 if(over!==d.over){if(d.over)d.over.classList.remove('drop');if(over)over.classList.add('drop');d.over=over}
},{passive:false});
/* Ζ9γ2 (Κριτής Ζ9γ1, note 7): the tiles allow a vertical pan (css .bag-grid .bt: pan-y), so a quick vertical swipe from a tile
   scrolls the satchel at 390 when the list overflows; a finger held still ~0.2 s first, or moved sideways, is a drag — then its
   first touchmove is cancelled and the page does not scroll under it */
function bagGrabs(d,x,y){if(d.grab)return true;if(d.pan)return false;
 const dx=Math.abs(x-d.x0),dy=Math.abs(y-d.y0);if(dx+dy<3)return true;
 if(nowMs()-d.t0>=200||dx>=dy){d.grab=true;return true}d.pan=true;return false}
bagGrid.addEventListener('touchmove',e=>{const d=bagDrag,t=e.touches[0];if(!d||!d.touch||!t)return;
 if(d.on||bagGrabs(d,t.clientX,t.clientY)){if(e.cancelable)e.preventDefault()}else bagDrag=null},{passive:false});
window.addEventListener('pointerup',e=>bagDragEnd(e));
window.addEventListener('pointercancel',e=>bagDragEnd(e,true));

/* ---------- close-up view: an item turned in the lamp light, or a document on the table ---------- */
function closeUp(k){
 const it=k[0]==='i',id=k.slice(2);
 bagX.className='bag-x '+(it?'xi':'xd');
 bagX.innerHTML=it?`<div class="bx-art">${svgU(ITEMS[id].big)}${id==='bag'?`<figure class="bx-pol" data-pol="danai" role="img" aria-label="Φωτογραφία: η Δανάη, εννιά χρονών, με βραχιολάκι νοσοκομείου. «Δανάη, 9 — Σύρος, πριν το χειρουργείο»">${svgU(DANAI)}</figure>`:''}</div><h3></h3><p class="bx-t"></p><div class="row"><button class="btn g" data-ba="back">Πίσω</button></div>`
  :`<div class="bx-doc">${DOCS[id].read()}</div><div class="row"><button class="btn g" data-ba="back">Πίσω στον φάκελο</button></div>`;
 if(it){bagX.querySelector('h3').textContent=ITEMS[id].n;bagX.querySelector('.bx-t').textContent=ITX[id].x()}
 /* Ζ9ε1 (SCENARIO §13 Κ1.Σ): turning her pen in the lamp light — her pulse for a few seconds, far from his (rhythm, never level) */
 /* …never in Κ2.Τ–Κ3, where §13 wants her pulse silent (the machine has her only as numbers) */
 if(it&&id==='pen'){if(typeof elePenPulse==='function')elePenPulse();else if(!(typeof CYC!=='undefined'&&CYC.is('2.Τ','3.Σ','3.Λ','3.Α'))){try{const E=SND.pulse.state().ele;if(!E.on)SND.elePulse(true,{hold:12,sync:.15})}catch(e){}}}   /* Ζ9ε2: the one guard (js/story.js eleMuted) */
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
  if(bagNoClick)return;   /* Ζ9γ1: the release of a drag */
  if(bagComb&&bagSel&&ck(k)!==ck(bagSel)){bagCombine(bagSel,k,true);return}   /* Ζ9γ1: «Χρήση με…» → a thing in the grid */
  if(bagSel===k&&!bagComb&&e.detail>1)return closeUp(k); /* double click on a selected thing = look closer */
  bagSel=k;bagComb=false;bagGrid.querySelectorAll('.bt').forEach(b=>{const on=b===t;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});bagDetail();return}
 if(t.dataset.ct!==undefined){
  if(!t.dataset.ct)return bagCombShut();
  bagCombine(bagSel,t.dataset.ct,true);return}
 const a=t.dataset.ba;
 if(a==='back')return closeUpOff();
 if(!bagSel)return;
 if(a==='ex'||a==='read')return closeUp(bagSel);
 if(a==='comb'){if(bagComb)return bagCombShut();return bagCombOpen()}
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
  if(e.key==='Escape'){e.preventDefault();if(bagDrag&&bagDrag.on)return bagDragEnd({pointerId:bagDrag.id},true);if(closeUpOff())return;if(bagComb)return bagCombShut();bagClose();return}   /* Ζ9γ1: Esc first cancels a drag, then «Χρήση με…» */
  if(/^[uUθΘ]$/.test(e.key)&&bagX.hidden&&bagSel&&!e.repeat){e.preventDefault();if(bagComb)bagCombShut();else bagCombOpen();return}   /* Ζ9γ1: U (Greek layout: θ) = «Χρήση με…» */
  if(/^Arrow(Left|Right|Up|Down)$/.test(e.key)&&bagX.hidden){   /* Ζ9γ1: the arrows walk the choices of «Χρήση με…», or the things of the grid */
   const inC=document.activeElement&&document.activeElement.closest('.bd-comb'),L=[...(inC?bagDet.querySelectorAll('.bd-comb .chip'):bagGrid.querySelectorAll('.bt'))];
   const i=L.indexOf(document.activeElement);if(i<0||!L.length)return;e.preventDefault();
   const n=(i+(/Left|Up/.test(e.key)?-1:1)+L.length)%L.length;L[n].focus({preventScroll:true});return}
  if(/^[iIιΙ]$/.test(e.key)){e.preventDefault();bagClose();return}
  if(e.key==='Tab'){ /* keep the keyboard inside the satchel (inside the close-up when one is open) */
   const F=[...(bagX.hidden?bagOv:bagX).querySelectorAll('button:not([disabled])')].filter(b=>b.offsetParent);
   if(!F.length)return;const i=F.indexOf(document.activeElement);
   if(e.shiftKey&&i<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&i===F.length-1){e.preventDefault();F[0].focus()}}
  return}
 if(/^[iIιΙ]$/.test(e.key)&&!otherOv()&&!e.repeat){e.preventDefault();audio();bagOpen()}
});

/* Glow – tréningový plán.
   Každý cvik má: k (kľúč ukážky v data-exercise-media.js), name, sets, reps, easy, tip. */
window.GLOW_DATA = window.GLOW_DATA || {};

GLOW_DATA.planTypes = {
  sila:     { label: 'Sila',     emoji: '🏋️‍♀️', tone: 'pink' },
  pilates:  { label: 'Pilates',  emoji: '🧘🏼‍♀️', tone: 'lav' },
  chodza:   { label: 'Chôdza',   emoji: '🚶🏼‍♀️', tone: 'sage' },
  strecing: { label: 'Strečing', emoji: '🌿',    tone: 'peach' },
  oddych:   { label: 'Oddych',   emoji: '☁️',    tone: 'cream' }
};

/* Predvolené poradie, ktorým sa zaplnia dni bez trénera (utorok, streda, piatok, sobota, nedeľa). */
GLOW_DATA.scheduleSlots = ['walk', 'pilates', 'stretch', 'walkLong', 'rest'];
GLOW_DATA.defaultGymDays = [1, 4]; /* 0 = nedeľa, 1 = pondelok, … 6 = sobota */

GLOW_DATA.planWorkouts = {
  silaA: {
    type: 'sila',
    name: 'Sila A – celé telo',
    min: 50,
    place: 'Fitko s trénerom',
    focus: 'Zadok, nohy a stred tela',
    desc: 'Návrh na deň s trénerom. Ak sa s trénerom dohodnete na iných cvikoch, riaď sa ním – tento zoznam je opora, nie príkaz.',
    exercises: [
      { k: 'goblet', name: 'Drep s kettlebellom (goblet)', sets: 3, reps: '10', easy: 'drep na stoličku bez závažia', tip: 'Kolená v smere špičiek, váha na celých chodidlách, chrbát vzpriamený.' },
      { k: 'hip-thrust', name: 'Hip thrust na lavičke', sets: 3, reps: '12', easy: 'glute bridge na zemi', tip: 'Hore stlač zadok a vydrž 1 sekundu, neprehýbaj spodný chrbát.' },
      { k: 'lunge', name: 'Výpad vpred s jednoručkami', sets: 3, reps: '8 na nohu', easy: 'výpad s oporou o stenu, len do polovičnej hĺbky', tip: 'Predné koleno nad pätou, trup vzpriamený, pozeraj dopredu.' },
      { k: 'rdl', name: 'Rumunský mŕtvy ťah', sets: 3, reps: '10', easy: 's 2 kg jednoručkami alebo len s palicou', tip: 'Spúšťaj cez zadok, chrbát zostáva rovný.' },
      { k: 'pulldown', name: 'Príťah na kladke (lat pulldown)', sets: 3, reps: '10', easy: 'ľahšia váha, sed s oporou', tip: 'Ťahaj lakte k telu, ramená drž dole od uší.' },
      { k: 'chest-press', name: 'Tlaky na hrudník (chest press)', sets: 3, reps: '10', easy: 'na stroji s najľahšou váhou', tip: 'Nadychuj pri spúšťaní, vytláčaj pri výdychu.' },
      { k: 'abduct', name: 'Odnožovanie na stroji', sets: 3, reps: '12 na nohu', easy: 'bez závažia alebo s gumou', tip: 'Pomaly hore, pomaly dole, bez švihu.' },
      { k: 'plank', name: 'Plank', sets: 3, reps: '20–30 s', easy: 'plank na kolenách alebo s oporou o stenu', tip: 'Telo v jednej línii, dýchaj plynule, sťahuj stred tela.' }
    ],
    tips: [
      'Váhu pridávaj len vtedy, keď zvládneš všetky série čisto a bez bolesti.',
      'Medzi sériami si daj 60–90 s oddych.',
      'Ostrá bolesť znamená stop – povedz to trénerovi.'
    ]
  },

  silaB: {
    type: 'sila',
    name: 'Sila B – celé telo',
    min: 50,
    place: 'Fitko s trénerom',
    focus: 'Chrbát, ramená, zadok a brucho',
    desc: 'Druhý návrh na deň s trénerom. Striedaj A a B – ale ak tréner rozhodne inak, jeho plán má prednosť.',
    exercises: [
      { k: 'leg-press', name: 'Leg press', sets: 3, reps: '10', easy: 'najľahšia váha, nohy vyššie na opierke', tip: 'Nepreťahuj kolená v hornej pozícii.' },
      { k: 'pull-through', name: 'Zákop na kladke (pull-through)', sets: 3, reps: '12', easy: 'glute bridge na zemi', tip: 'Pohyb ide z bedrového kĺbu, na konci stlač zadok.' },
      { k: 'shoulder-press', name: 'Tlaky nad hlavu s jednoručkami', sets: 3, reps: '10', easy: 'v sede s oporou a ľahšími jednoručkami', tip: 'Neprehýbaj spodný chrbát, rebrá drž stiahnuté.' },
      { k: 'row', name: 'Príťah veslovaním na stroji', sets: 3, reps: '10', easy: 's gumou alebo ľahšou váhou', tip: 'Lakte ťahaj popri tele, lopatky k sebe.' },
      { k: 'chest-press', name: 'Tlaky na hrudník na stroji', sets: 3, reps: '10', easy: 'najľahšia váha', tip: 'Zápästia drž rovno, lakte mierne od tela.' },
      { k: 'hip-adduct', name: 'Zakopávanie na stroji', sets: 3, reps: '12', easy: 'bez závažia alebo s gumou', tip: 'Stehná k sebe plynulo, bez švihu.' },
      { k: 'lateral-raise', name: 'Bočné zdvihy s 2 kg jednoručkami', sets: 3, reps: '12', easy: 'bez závažia', tip: 'Zdvihaj len po úroveň ramien, ramená nadvihuj.' },
      { k: 'dead-bug', name: 'Mŕtvy chrobák (dead bug)', sets: 3, reps: '8 na stranu', easy: 'iba nohy alebo iba paže', tip: 'Spodný chrbát tlač do podložky, dýchaj.' },
      { k: 'side-plank', name: 'Plank na boku na kolenách', sets: 2, reps: '20 s na stranu', easy: 'bez zdvihnutia hornej nohy', tip: 'Boky nad sebou, trup v jednej línii.' }
    ],
    tips: [
      'Ak je stroj obsadený, nahraď cvik podobným – alebo sa spýtaj trénera.',
      'Tempo drž plynulé: 2 sekundy dole, 1 sekunda hore.',
      'Bolesť v kolenách či krížoch neprehliadaj – uprav rozsah alebo cvik vynechaj.'
    ]
  },

  pilates: {
    type: 'pilates',
    name: 'Pilates doma – stred tela a zadok',
    min: 22,
    place: 'Doma na podložke',
    focus: 'Hlboký stred tela, mobilita, držanie tela',
    desc: 'Pomalé, kontrolované pohyby s dychom. Nie je to trest – je to 20 minút pre seba. Stačí podložka alebo deka.',
    exercises: [
      { k: 'breathing', name: 'Dýchanie do hrudníka v ľahu', sets: 1, reps: '8 nádychov', easy: 'v sede na stoličke', tip: 'Nádych do strán rebier, výdych cez našpúlené pery.' },
      { k: 'cat-cow', name: 'Mačací chrbát (cat-cow)', sets: 1, reps: '8', easy: 'menší rozsah pohybu', tip: 'Pohyb plynulo s dychom, bez tlaku do bolesti.' },
      { k: 'dead-bug', name: 'Mŕtvy chrobák (dead bug)', sets: 2, reps: '8 na stranu', easy: 'iba nohy alebo iba paže', tip: 'Bedrová časť sa neodlepuje od podložky.' },
      { k: 'bridge', name: 'Glute bridge', sets: 2, reps: '12', easy: 'bez výdrže, menší rozsah', tip: 'Hore stlač zadok, rebrá tlač dole.' },
      { k: 'clamshell', name: 'Školka (clamshell)', sets: 2, reps: '12 na stranu', easy: 'bez gumy, menší rozsah', tip: 'Boky sa nepreklápajú, pohyb je len z bedra.' },
      { k: 'bird-dog', name: 'Bird-dog', sets: 2, reps: '8 na stranu', easy: 'iba noha alebo iba paža', tip: 'Panva zostáva rovná ako stolík.' },
      { k: 'plank', name: 'Modifikovaný plank', sets: 3, reps: '20 s', easy: 'na kolenách alebo s oporou o stenu', tip: 'Zapni stred tela, sťahuj pupok k chrbtici.' },
      { k: 'side-leg', name: 'Side-lying leg lift', sets: 2, reps: '12 na stranu', easy: 'menší rozsah, bez výponu', tip: 'Noha ide rovno, bez hojdania a bez preklopenia panvy.' },
      { k: 'child-pose', name: 'Detská póza s dychom', sets: 1, reps: '5 nádychov', easy: 's vankúšom pod čelo', tip: 'Uvoľni ramená, nechaj chrbát klesnúť.' }
    ],
    tips: [
      'Cvič naboso alebo v protišmykových ponožkách.',
      'Kvalita preváži kvantitu – radšej menej opakovaní čisto.',
      'Ak cítiš tlak v krížoch, zmenši rozsah a viac zapni stred tela.'
    ]
  },

  walk: {
    type: 'chodza',
    name: 'Pás – svižná chôdza',
    min: 30,
    place: 'Fitko / pás (alebo vonku)',
    focus: 'Kondička a spaľovanie bez skokov',
    desc: 'Jednoduchý návod na pás. Ak ideš vonku, drž rovnaké tempo – svižne, ale ešte vieš rozprávať.',
    exercises: [
      { k: 'treadmill', name: 'Rozcvička', sets: 1, reps: '5 min', easy: '3,5–4 km/h, sklon 0 %', tip: 'Krok pomaly, rozhýb členky a bedrá.' },
      { k: 'treadmill', name: 'Svižná chôdza', sets: 1, reps: '20 min', easy: '5 km/h, sklon 0–2 %, 15 min', tip: 'Tempo, pri ktorom sa vieš zhovávať, ale spievať už nie. Sklon 3–5 %, ak ti to je príjemné.' },
      { k: 'cooldown-stretch', name: 'Upokojenie a strečing', sets: 1, reps: '5 min', easy: '3 min pokojnej chôdze', tip: 'Streč lýtka, zadné stehno a bedrové svaly po 20–30 s.' }
    ],
    tips: [
      'Drž sa pohodlne, nevešaj sa na madlá.',
      'Prvých 6 týždňov stačí chôdza. Potom môžeš pridať intervaly: 1 min klus / 2 min chôdza × 6.',
      'Ak ťa bolia kolená, zníž sklon a uber tempo – alebo zostaň pri chôdzi.'
    ]
  },

  walkLong: {
    type: 'chodza',
    name: 'Chôdza vonku',
    min: 35,
    place: 'Vonku alebo na páse',
    focus: 'Vytrvalosť, hlava v pohode',
    optional: true,
    desc: 'Dlhšia prechádzka, ktorá Ti vyčistí hlavu. Slúchadlá, podcast alebo len ticho – podľa chuti.',
    exercises: [
      { k: 'walk-outdoor', name: 'Prechádzka svižným tempom', sets: 1, reps: '30–40 min', easy: '20 min pokojne', tip: 'Ideálne v prírode alebo po novej trase.' }
    ],
    tips: [
      'Toto je voliteľný tréning – ak nestíhaš, nič sa nedeje.',
      'V zime sa obleč o vrstvu viac, po pár minútach ti bude teplo.',
      'Nepočúvaj hlasné slúchadlá pri ceste – bezpečnosť predovšetkým.'
    ]
  },

  stretch: {
    type: 'strecing',
    name: 'Jemný strečing',
    min: 15,
    place: 'Doma',
    focus: 'Mobilita, uvoľnenie a lepší spánok',
    desc: 'Krátke rozhýbanie po týždni. Žiadne výkony – len príjemný ťah a pomalý dych.',
    exercises: [
      { k: 'cat-cow', name: 'Mačací chrbát', sets: 1, reps: '6', easy: 'menší rozsah', tip: 'Plynulo s dychom, bez tlaku.' },
      { k: 'child-pose', name: 'Detská póza s výdržou', sets: 1, reps: '30 s', easy: 's vankúšom pod čelo', tip: 'Uvoľni ramená a dýchaj do chrbta.' },
      { k: 'calf-stretch', name: 'Streč lýtka v stoji', sets: 1, reps: '30 s na nohu', easy: 's oporou o stenu', tip: 'Zadná päta tlačí do zeme, špička smeruje dopredu.' },
      { k: 'seated-hamstring', name: 'Streč zadného stehna v sede', sets: 1, reps: '30 s na nohu', easy: 's pokrčeným kolenom', tip: 'Chrbát drž rovno, ťahaj od bedra.' },
      { k: 'hip-flexor', name: 'Streč bedrového svalu v polokľaku', sets: 1, reps: '30 s na stranu', easy: 'menší krok', tip: 'Zadok stlač, panvu tlač dopredu.' },
      { k: 'doorway-chest', name: 'Otvorenie hrudníka cez dvere', sets: 1, reps: '30 s', easy: 's menším rozpažením', tip: 'Lakte do úrovne ramien, hrudník dopredu.' }
    ],
    tips: [
      'Strečuj len do príjemného ťahu, nie do bolesti.',
      'Dýchaj pomaly, nevydržuj dych.',
      'Ak máš po cvičení veľa energie, pridaj 10 minút prechádzky.'
    ]
  },

  rest: {
    type: 'oddych',
    name: 'Oddych',
    min: 0,
    place: 'Voľno',
    focus: 'Regenerácia',
    desc: 'Dnes netreba nič. Oddych je súčasť plánu – svaly rastú, keď sa zotavuješ.',
    exercises: [],
    tips: [
      'Daj si 10–15 minútovú prechádzku na čerstvom vzduchu.',
      'Vypi vodu a choď skôr spať.',
      'Priprav si jedlo na ďalší deň – ušetríš rozhodovanie.'
    ]
  }
};

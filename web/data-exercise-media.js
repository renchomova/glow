/* Glow – ukážky cvikov.
   - 2-fázové animácie (prvá a koncová fáza) – .jpg z Free Exercise DB (Unlicense; github.com/yuhonas/free-exercise-db)
   - vlastné SVG ilustrácie pre cviky, ktoré v databáze nie sú (školka, side-lying leg lift, bird-dog)
   - chôdza vonku: Pexels (licencia Pexels)
   - dýchanie: animovaný kruh priamo v appke (typ 'breath') */
window.GLOW_DATA = window.GLOW_DATA || {};

GLOW_DATA.exerciseMedia = {
  'goblet':        { frames: ['cviky/goblet-1.jpg', 'cviky/goblet-2.jpg'],                alt: 'Drep s kettlebellom – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'hip-thrust':    { frames: ['cviky/hip-thrust-1.jpg', 'cviky/hip-thrust-2.jpg'],        alt: 'Hip thrust na lavičke – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'lunge':         { frames: ['cviky/lunge-1.jpg', 'cviky/lunge-2.jpg'],                  alt: 'Výpad vpred s jednoručkami – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'rdl':           { frames: ['cviky/rdl-1.jpg', 'cviky/rdl-2.jpg'],                      alt: 'Rumunský mŕtvy ťah – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'pulldown':      { frames: ['cviky/pulldown-1.jpg', 'cviky/pulldown-2.jpg'],            alt: 'Príťah na kladke – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'chest-press':   { frames: ['cviky/chest-press-1.jpg', 'cviky/chest-press-2.jpg'],      alt: 'Tlaky na hrudník na stroji – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'abduct':        { frames: ['cviky/abduct-1.jpg', 'cviky/abduct-2.jpg'],                alt: 'Odnožovanie na stroji – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'plank':         { frames: ['cviky/plank-1.jpg', 'cviky/plank-2.jpg'],                  alt: 'Plank – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'leg-press':     { frames: ['cviky/leg-press-1.jpg', 'cviky/leg-press-2.jpg'],          alt: 'Leg press – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'pull-through':  { frames: ['cviky/pull-through-1.jpg', 'cviky/pull-through-2.jpg'],    alt: 'Zákop na kladke – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'shoulder-press':{ frames: ['cviky/shoulder-press-1.jpg', 'cviky/shoulder-press-2.jpg'],alt: 'Tlaky nad hlavu s jednoručkami – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'row':           { frames: ['cviky/row-1.jpg', 'cviky/row-2.jpg'],                      alt: 'Príťah veslovaním – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'hip-adduct':    { frames: ['cviky/hip-adduct-1.jpg', 'cviky/hip-adduct-2.jpg'],        alt: 'Zakopávanie na stroji – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'lateral-raise': { frames: ['cviky/lateral-raise-1.jpg', 'cviky/lateral-raise-2.jpg'],  alt: 'Bočné zdvihy s jednoručkami – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'dead-bug':      { frames: ['cviky/dead-bug-1.jpg', 'cviky/dead-bug-2.jpg'],            alt: 'Mŕtvy chrobák – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'side-plank':    { frames: ['cviky/side-plank-1.jpg', 'cviky/side-plank-2.jpg'],        alt: 'Plank na boku – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'cat-cow':       { frames: ['cviky/cat-cow-1.jpg', 'cviky/cat-cow-2.jpg'],              alt: 'Mačací chrbát – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'bridge':        { frames: ['cviky/bridge-1.jpg', 'cviky/bridge-2.jpg'],                alt: 'Glute bridge – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'child-pose':    { frames: ['cviky/child-pose-1.jpg', 'cviky/child-pose-2.jpg'],        alt: 'Detská póza – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'treadmill':     { frames: ['cviky/treadmill-1.jpg', 'cviky/treadmill-2.jpg'],          alt: 'Chôdza na páse – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'cooldown-stretch': { frames: ['cviky/cooldown-stretch-1.jpg', 'cviky/cooldown-stretch-2.jpg'], alt: 'Strečing po chôdzi – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'calf-stretch':  { frames: ['cviky/calf-stretch-1.jpg', 'cviky/calf-stretch-2.jpg'],    alt: 'Streč lýtka o stenu – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'seated-hamstring': { frames: ['cviky/seated-hamstring-1.jpg', 'cviky/seated-hamstring-2.jpg'], alt: 'Streč zadného stehna v sede – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'hip-flexor':    { frames: ['cviky/hip-flexor-1.jpg', 'cviky/hip-flexor-2.jpg'],        alt: 'Streč bedrového svalu – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'doorway-chest': { frames: ['cviky/doorway-chest-1.jpg', 'cviky/doorway-chest-2.jpg'],  alt: 'Otvorenie hrudníka – prvá a koncová fáza', credit: 'Free Exercise DB' },
  'clamshell':     { frames: ['cviky/skolka-1.svg', 'cviky/skolka-2.svg'],                alt: 'Školka – ilustrácia, prvá a koncová fáza', credit: 'Ilustrácia Glow' },
  'side-leg':      { frames: ['cviky/side-leg-1.svg', 'cviky/side-leg-2.svg'],            alt: 'Side-lying leg lift – ilustrácia, prvá a koncová fáza', credit: 'Ilustrácia Glow' },
  'bird-dog':      { frames: ['cviky/bird-dog-1.svg', 'cviky/bird-dog-2.svg'],            alt: 'Bird-dog – ilustrácia, prvá a koncová fáza', credit: 'Ilustrácia Glow' },
  'walk-outdoor':  { frames: ['cviky/walk-outdoor.jpg'],                                  alt: 'Prechádzka vonku v jesennom parku', credit: 'Pexels' },
  'breathing':     { type: 'breath',                                                      alt: 'Dýchanie do hrudníka v ľahu', credit: 'Glow' }
};

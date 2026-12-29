/* Glow – jednoduché jedlá, nákupný zoznam a sprievodca krabičkovou stravou.
   kcal a bielkoviny sú orientačné hodnoty na porciu (nie laboratórne presné). */
window.GLOW_DATA = window.GLOW_DATA || {};

GLOW_DATA.mealCats = { ranajky: 'Raňajky', obed: 'Obed', vecera: 'Večera', snack: 'Snack' };

GLOW_DATA.meals = [
  /* Raňajky */
  { id: 'b1', img: 'jedlo/b1.jpg', thumb: 'jedlo/t-b1.jpg', cat: 'ranajky', name: 'Ovsená kaša s jablkom a škoricou', kcal: 380, protein: 16, min: 10, tags: ['rýchle'],
    desc: '50 g ovsených vločiek, 200 ml polotučného mlieka, jablko, štipka škorice. Vločky uvar v mlieku, pridaj nastrúhané jablko a škoricu.',
    swap: 'Namiesto jablka skús hrušku alebo hrsť mrazených čučoriedok.' },
  { id: 'b2', img: 'jedlo/b2.jpg', thumb: 'jedlo/t-b2.jpg', cat: 'ranajky', name: 'Grécky jogurt s lesným ovocím a mandľami', kcal: 260, protein: 20, min: 3, tags: ['rýchle'],
    desc: '200 g gréckeho jogurtu (2 %), 100 g lesného ovocia, 10 g mandlí.',
    swap: 'Namiesto mandlí slnečnicové alebo vlašské orechy.' },
  { id: 'b3', img: 'jedlo/b3.jpg', thumb: 'jedlo/t-b3.jpg', cat: 'ranajky', name: 'Praženica s celozrnným chlebom', kcal: 350, protein: 22, min: 10, tags: ['rýchle'],
    desc: '2 vajcia, 1 plátok celozrnného chleba, paradajka, kvapka olivového oleja. Vajcia rob na nepriľnavej panvici.',
    swap: 'Ak chceš menej tuku, daj 2 bielky a 1 celé vajce.' },
  { id: 'b4', img: 'jedlo/b4.jpg', thumb: 'jedlo/t-b4.jpg', cat: 'ranajky', name: 'Celozrnný toast s tvarohom a paradajkou', kcal: 300, protein: 24, min: 5, tags: ['rýchle'],
    desc: '1 plátok celozrnného chleba, 120 g jemného tvarohu, 2 kolieska paradajky, bazalka alebo oregano.',
    swap: 'Tvaroh môžeš vymeniť za cottage cheese.' },
  { id: 'b5', img: 'jedlo/b5.jpg', thumb: 'jedlo/t-b5.jpg', cat: 'ranajky', name: 'Overnight oats s tvarohom a jahodami', kcal: 370, protein: 21, min: 5, tags: ['pripraviť vopred'],
    desc: '40 g ovsených vločiek, 100 g jemného tvarohu, 100 ml mlieka, 100 g jahôd, 1 lyžička chia. Zmiešaj večer, ráno je hotovo.',
    swap: 'Jahody môžu byť mrazené – nechaj ich cez noc rozmraziť.' },
  { id: 'b6', img: 'jedlo/b6.jpg', thumb: 'jedlo/t-b6.jpg', cat: 'ranajky', name: 'Banánové palacinky z 2 surovín', kcal: 290, protein: 16, min: 10, tags: ['rýchle'],
    desc: '2 vajcia, 1 zrelý banán, štipka škorice. Rozmixuj a peč na nepriľnavej panvici.',
    swap: 'Pridaj 1 lyžicu ovsených vločiek, ak chceš hutnejšie palacinky.' },

  /* Obedy */
  { id: 'm1', img: 'jedlo/m1.jpg', thumb: 'jedlo/t-m1.jpg', cat: 'obed', name: 'Kuracie prsia s ryžou a brokolicou', kcal: 520, protein: 42, min: 25, tags: ['klasika'],
    desc: '150 g kuracích pŕs, 150 g varenej ryže, 150 g brokolice, 1 lyžička olivového oleja. Mäso opeč na grilovacej panvici, brokolicu uduste na pare.',
    swap: 'Ryžu vymeň za quinoa alebo bulgur.' },
  { id: 'm2', img: 'jedlo/m2.jpg', thumb: 'jedlo/t-m2.jpg', cat: 'obed', name: 'Losos s pečenými zemiakmi a špargľou', kcal: 560, protein: 36, min: 30, tags: ['omega-3'],
    desc: '150 g lososa, 200 g zemiakov, 150 g špargľe, olivový olej, citrón. Zemiaky upeč pri 200 °C, lososa 12–15 min.',
    swap: 'Lososa vymeň za pstruha alebo makrelu.' },
  { id: 'm3', img: 'jedlo/m3.jpg', thumb: 'jedlo/t-m3.jpg', cat: 'obed', name: 'Cestoviny s tuniakom a paradajkovou omáčkou', kcal: 480, protein: 35, min: 20, tags: ['rýchle'],
    desc: '70 g celozrnných cestovín (suchá hmotnosť), 120 g tuniaka vo vlastnej šťave, 200 g pasírovaných paradajok, cesnak, bazalka.',
    swap: 'Tuniaka vymeň za 100 g kuracieho prsného rezňa.' },
  { id: 'm4', img: 'jedlo/m4.jpg', thumb: 'jedlo/t-m4.jpg', cat: 'obed', name: 'Hovädzí stir-fry s ryžou', kcal: 520, protein: 34, min: 20, tags: ['rýchle'],
    desc: '120 g hovädzieho na pásiky, 150 g varenej ryže, 200 g zeleninového mixu, 1 polievková lyžica sójovej omáčky, zázvor.',
    swap: 'Hovädzie vymeň za tofu alebo kuracie.' },
  { id: 'm5', img: 'jedlo/m5.jpg', thumb: 'jedlo/t-m5.jpg', cat: 'obed', name: 'Šošovicové curry s ryžou', kcal: 500, protein: 22, min: 30, tags: ['bez mäsa'],
    desc: '80 g suchej šošovice, 150 g varenej ryže, 100 ml ľahkého kokosového mlieka, 200 g paradajok, curry korenie, špenát.',
    swap: 'Namiesto ryže skús celozrnný chlieb alebo placku.' },
  { id: 'm7', img: 'jedlo/m7.jpg', thumb: 'jedlo/t-m7.jpg', cat: 'obed', name: 'Pečená zelenina s cícerom a bylinkovým jogurtom', kcal: 430, protein: 19, min: 30, tags: ['bez mäsa'],
    desc: '200 g cukety, 1 paprika, 1 mrkva, 150 g uvareného cícera, olivový olej, 100 g gréckeho jogurtu s kôprom. Zeleninu upeč pri 200 °C na 20 min.',
    swap: 'Cícer vymeň za bielu fazuľu.' },
  { id: 'm8', img: 'jedlo/m8.jpg', thumb: 'jedlo/t-m8.jpg', cat: 'obed', name: 'Rybie filé s quinoou a hráškom', kcal: 480, protein: 38, min: 25, tags: ['klasika'],
    desc: '150 g tresky alebo inej bielej ryby, 60 g suchej quinoy, 100 g hrášku, citrón, kôpor.',
    swap: 'Quinou vymeň za bulgur alebo ryžu.' },
  { id: 'm9', img: 'jedlo/m9.jpg', thumb: 'jedlo/t-m9.jpg', cat: 'obed', name: 'Plnená paprika s mletým hovädzím', kcal: 490, protein: 33, min: 40, tags: ['klasika'],
    desc: '150 g mletého hovädzieho (10 % tuku), 60 g suchej ryže, 1 veľká paprika, 200 g pasírovaných paradajok, cibuľa.',
    swap: 'Namiesto hovädzieho môžeš dať mleté morčacie alebo kuracie.' },

  /* Večere */
  { id: 'm6', img: 'jedlo/m6.jpg', thumb: 'jedlo/t-m6.jpg', cat: 'vecera', name: 'Kurací wrap s tzatziki', kcal: 450, protein: 35, min: 15, tags: ['rýchle'],
    desc: '1 celozrnná tortilla, 120 g kuracích pŕs, 3 lyžice gréckeho jogurtu s uhorkou a cesnakom, šalát, paradajka.',
    swap: 'Tzatziki z gréckeho jogurtu je bez kozieho syra – skontroluj etiketu.' },
  { id: 'm10', img: 'jedlo/m10.jpg', thumb: 'jedlo/t-m10.jpg', cat: 'vecera', name: 'Šalát s kuracím mäsom, quinoou a avokádom', kcal: 480, protein: 35, min: 20, tags: ['klasika'],
    desc: '130 g kuracích pŕs, 50 g suchej quinoy, 1/2 avokáda, šalát, uhorka, citrónovo-olivový dresing.',
    swap: 'Avokádo vymeň za 10 g pražených tekvicových semien.' },
  { id: 'm11', img: 'jedlo/m11.jpg', thumb: 'jedlo/t-m11.jpg', cat: 'vecera', name: 'Omeleta so špenátom a celozrnným chlebom', kcal: 340, protein: 21, min: 10, tags: ['rýchle', 'bez mäsa'],
    desc: '2 vajcia, 2 hrste čerstvého špenátu, 1 plátok celozrnného chleba, kvapka oleja.',
    swap: 'Skvelá aj vtedy, keď sa ti po dni nechce variť.' },
  { id: 'm12', img: 'jedlo/m12.jpg', thumb: 'jedlo/t-m12.jpg', cat: 'vecera', name: 'Krémová šošovicová polievka', kcal: 380, protein: 18, min: 30, tags: ['bez mäsa'],
    desc: '80 g červenej šošovice, 1 mrkva, 1 zemiak, cibuľa, cesnak, 100 ml mlieka, rasca. Uvar a rozmixuj.',
    swap: 'Podávaj s 1 plátkom celozrnného chleba.' },

  /* Snacky */
  { id: 's1', img: 'jedlo/s1.jpg', thumb: 'jedlo/t-s1.jpg', cat: 'snack', name: 'Skyr s medom a orechmi', kcal: 200, protein: 20, min: 2, tags: ['rýchle'],
    desc: '150 g skyr, 1 lyžička medu, 10 g vlašských orechov.',
    swap: 'Med vymeň za čerstvé ovocie.' },
  { id: 's2', img: 'jedlo/s2.jpg', thumb: 'jedlo/t-s2.jpg', cat: 'snack', name: 'Jablko s arašidovým maslom', kcal: 220, protein: 6, min: 2, tags: ['rýchle'],
    desc: '1 jablko, 1 polievková lyžica arašidového masla (100 % arašidy).',
    swap: 'Namiesto jablka hruška alebo banán.' },
  { id: 's3', img: 'jedlo/s3.jpg', thumb: 'jedlo/t-s3.jpg', cat: 'snack', name: 'Mrkvové paličky s hummusom', kcal: 180, protein: 6, min: 5, tags: ['rýchle', 'bez mäsa'],
    desc: '2 mrkvy, 60 g hummusu.',
    swap: 'Hummus vymeň za tzatziki.' },
  { id: 's4', img: 'jedlo/s4.jpg', thumb: 'jedlo/t-s4.jpg', cat: 'snack', name: 'Tvaroh s kakaom', kcal: 190, protein: 21, min: 2, tags: ['rýchle'],
    desc: '150 g jemného tvarohu, 1 lyžička kakaa, štipka medu alebo sladidla.',
    swap: 'Kakao môžeš nahradiť štipkou škorice.' },
  { id: 's5', img: 'jedlo/s5.jpg', thumb: 'jedlo/t-s5.jpg', cat: 'snack', name: 'Celozrnný chlieb s cottage cheese', kcal: 210, protein: 17, min: 3, tags: ['rýchle'],
    desc: '1 plátok celozrnného chleba, 80 g cottage cheese, pažítka, reďkovky.',
    swap: 'Cottage cheese vymeň za jemný tvaroh.' }
];

GLOW_DATA.mealFilters = [
  { id: 'vsetky', label: 'Všetky' },
  { id: 'ranajky', label: 'Raňajky' },
  { id: 'obed', label: 'Obed' },
  { id: 'vecera', label: 'Večera' },
  { id: 'snack', label: 'Snack' },
  { id: 'rychle', label: 'Rýchle do 15 min' }
];

GLOW_DATA.boxGuide = [
  'Vyber si jedálniček na 1 400–1 500 kcal denne – presne v pásme tvojho mierneho deficitu.',
  'Skontroluj bielkoviny: aspoň 90 g denne (ideálne 95–100 g). Ak ich má menej, dobi skyrom, vajcom alebo tvarohom.',
  'Pozeraj na zeleninu: aspoň 2 porcie denne. Vláknina drží sýtosť a trávenie.',
  'Kozí syr? Ak ho neješ, jednoducho si vyber iné menu alebo jedlo vymeň. Nie je to prekážka.',
  'Pite vodu – sladké nápoje a džúsy sa rátajú do kalórií.',
  'Ak ti menu nechutí, nevydržíš ho. Radšej si vymeň jedlá, než by si trpela. Krabičková strava je pomôcka, nie pravidlo.'
];

GLOW_DATA.shoppingCats = [
  { id: 'zelenina', name: 'Zelenina a ovocie', emoji: '🥬' },
  { id: 'bielkoviny', name: 'Bielkoviny', emoji: '🍗' },
  { id: 'sacharidy', name: 'Sacharidy a prílohy', emoji: '🌾' },
  { id: 'mliecne', name: 'Mliečne výrobky', emoji: '🥛' },
  { id: 'tuky', name: 'Tuky a orechy', emoji: '🥜' },
  { id: 'ostatne', name: 'Dochutenie a ostatné', emoji: '🧂' }
];

GLOW_DATA.shopping = [
  { id: 'jablka', cat: 'zelenina', name: 'Jablká (1 kg)' },
  { id: 'banany', cat: 'zelenina', name: 'Banány (5 ks)' },
  { id: 'jahody', cat: 'zelenina', name: 'Jahody mrazené (500 g)' },
  { id: 'lesne-ovocie', cat: 'zelenina', name: 'Lesné ovocie mrazené (500 g)' },
  { id: 'citrony', cat: 'zelenina', name: 'Citróny (3 ks)' },
  { id: 'paradajky', cat: 'zelenina', name: 'Paradajky (500 g)' },
  { id: 'paprika', cat: 'zelenina', name: 'Paprika (2 ks)' },
  { id: 'brokolica', cat: 'zelenina', name: 'Brokolica (1 ks)' },
  { id: 'spanat', cat: 'zelenina', name: 'Čerstvý špenát (200 g)' },
  { id: 'spargla', cat: 'zelenina', name: 'Špargľa (250 g)' },
  { id: 'cuketa', cat: 'zelenina', name: 'Cuketa (2 ks)' },
  { id: 'mrkva', cat: 'zelenina', name: 'Mrkva (1 kg)' },
  { id: 'zeleninovy-mix', cat: 'zelenina', name: 'Zeleninový mix mrazený (750 g)' },
  { id: 'cesnak', cat: 'zelenina', name: 'Cesnak (1 ks)' },
  { id: 'cibula', cat: 'zelenina', name: 'Cibuľa (1 kg)' },
  { id: 'zemiaky', cat: 'zelenina', name: 'Zemiaky (1 kg)' },
  { id: 'avokado', cat: 'zelenina', name: 'Avokádo (1 ks)' },
  { id: 'salat', cat: 'zelenina', name: 'Šalátová mix (200 g)' },

  { id: 'kuracie-prsia', cat: 'bielkoviny', name: 'Kuracie prsia (600 g)' },
  { id: 'hovadzie-mlete', cat: 'bielkoviny', name: 'Hovädzie mleté (300 g)' },
  { id: 'hovadzie-pasiky', cat: 'bielkoviny', name: 'Hovädzie na pásiky (200 g)' },
  { id: 'losos', cat: 'bielkoviny', name: 'Losos (300 g)' },
  { id: 'biele-ryby', cat: 'bielkoviny', name: 'Biele rybie filé (300 g)' },
  { id: 'tuniak', cat: 'bielkoviny', name: 'Tuniak vo vlastnej šťave (3 ks)' },
  { id: 'vajcia', cat: 'bielkoviny', name: 'Vajcia (10 ks)' },
  { id: 'sosovica', cat: 'bielkoviny', name: 'Červená šošovica (500 g)' },
  { id: 'cicier', cat: 'bielkoviny', name: 'Cícer v konzerve (2 ks)' },

  { id: 'ovsene-vlocky', cat: 'sacharidy', name: 'Ovsené vločky (500 g)' },
  { id: 'ryza', cat: 'sacharidy', name: 'Ryža (500 g)' },
  { id: 'quinoa', cat: 'sacharidy', name: 'Quinoa (300 g)' },
  { id: 'celozrnne-cestoviny', cat: 'sacharidy', name: 'Celozrnné cestoviny (500 g)' },
  { id: 'celozrnny-chlieb', cat: 'sacharidy', name: 'Celozrnný chlieb (1 ks)' },
  { id: 'tortilly', cat: 'sacharidy', name: 'Celozrnné tortilly (4 ks)' },

  { id: 'grecky-jogurt', cat: 'mliecne', name: 'Grécky jogurt (1 kg)' },
  { id: 'skyr', cat: 'mliecne', name: 'Skyr (4 ks)' },
  { id: 'tvaroh', cat: 'mliecne', name: 'Jemný tvaroh (1 kg)' },
  { id: 'cottage', cat: 'mliecne', name: 'Cottage cheese (200 g)' },
  { id: 'mlieko', cat: 'mliecne', name: 'Polotučné mlieko (1 l)' },

  { id: 'olivovy-olej', cat: 'tuky', name: 'Olivový olej' },
  { id: 'mandle', cat: 'tuky', name: 'Mandle (100 g)' },
  { id: 'vlasaky', cat: 'tuky', name: 'Vlašské orechy (100 g)' },
  { id: 'arasidove-maslo', cat: 'tuky', name: 'Arašidové maslo (100 % arašidy, 250 g)' },
  { id: 'tekvicove-semienka', cat: 'tuky', name: 'Tekvicové semienka (100 g)' },

  { id: 'med', cat: 'ostatne', name: 'Med' },
  { id: 'skorica', cat: 'ostatne', name: 'Škorica' },
  { id: 'kakao', cat: 'ostatne', name: 'Kakao (nesladené)' },
  { id: 'sojova', cat: 'ostatne', name: 'Sójová omáčka' },
  { id: 'hummus', cat: 'ostatne', name: 'Hummus (200 g)' },
  { id: 'chia', cat: 'ostatne', name: 'Chia semienka (150 g)' },
  { id: 'bylinky', cat: 'ostatne', name: 'Čerstvé bylinky (kôpor, bazalka, pažítka)' },
  { id: 'hrasok', cat: 'ostatne', name: 'Mrazený hrášok (400 g)' },
  { id: 'kokosove-mlieko', cat: 'ostatne', name: 'Ľahké kokosové mlieko (200 ml)' }
];

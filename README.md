# Glow – osobný wellness denník 🩷

Statická PWA (HTML/CSS/JS, bez frameworku a bez CDN) na tréning, jedlo, pokrok, návyky a vision board.
Všetko po slovensky, mobile-first, funguje offline a dá sa nainštalovať na plochu iPhonu.

- **Live:** https://renchomova.github.io/glow/
- **Repo:** https://github.com/renchomova/glow
- **Priečinok:** `~/Projects/glow`

## Čo to vie

| Sekcia | Obsah |
|---|---|
| **Dnes** | tréning dňa (spustiť / označiť hotovo), pitný režim (klikacie kvapky), kroky, spánok, nálada, denný checklist prepojený s návykmi, motivačná veta dňa a denná motivačná kartička (9 plagátov, „Ďalšia“ + zväčšenie). Pred štartom (do 31. 12. 2026) beží prípravný režim s vstupnou váhou, mierami, fotkou a nákupom. |
| **Plán** | týždenný kalendár (2× sila s trénerom, pilates, 2× chôdza/pás, strečing, oddych), detail dňa so sériami, opakovaniami, ľahšou verziou a tipom; režim tréningu krok za krokom s odpočinkovým časovačom (60 s, +15 s, preskočiť). |
| **Jedlo** | denné ciele kcal / bielkoviny / voda, 23 jednoduchých jedál s kcal a bielkovinami + zámeny, sprievodca krabičkovou stravou, nákupný zoznam (52 položiek v 6 kategóriách, vlastné položky, kopírovanie), denník kcal/bielkovín a história 7 dní. |
| **Pokrok** | váha (voliteľná; 7-dňový priemer, graf, cieľová čiara, míľniky −2,5 a −5 kg), miery (pás, boky, stehno, paža, hrudník) s grafmi, fotky (kompresia, galéria, pred/po porovnanie), sila a kondícia (4 testy s rekordmi a grafom), víťazstvá, ktoré váha neukáže. |
| **Návyky** | 5 prednastavených návykov s týždenným cieľom + vlastné; siete dní v aktuálnom týždni, séria v celých týždňoch, rekord; malé odmeny za aktívne týždne (2/4/8/12/16/24), vlastné odmeny. |
| **Vision board** | ciele s „prečo“ a dátumom, moje pravidlá, motivačná galéria 9 plagátov s lightboxom, nástenná koláž vlastných obrázkov, list pre budúcu seba. |
| **Záloha & nastavenia** | export JSON (vrátane fotiek), export váhy a mier do CSV, import so spätnou kontrolou, pripomienka zálohy, profil a ciele, dni trénera, sledovanie váhy, vymazanie všetkých dát. |

## Prednastavené údaje

- Vek 33 r, výška 156 cm, štartová váha 54,5 kg, cieľová váha 49,5 kg (−5 kg), štart **1. 1. 2027**.
- Ciele: 1 450 kcal/deň, 95 g bielkovín, 2 l vody, 7 000 krokov, 7,5 h spánku.
- Dni trénera: pondelok a štvrtok (dajú sa zmeniť v nastaveniach). Ostatné dni sa doplnia automaticky: utorok pás, streda pilates, piatok strečing, sobota chôdza vonku (voliteľná), nedeľa oddych.
- BMI 22,4 (zdravá váha); po −5 kg BMI 20,3. Tempo ~0,3–0,4 kg/týždeň ≈ 4–5 mesiacov; 5 kg tuku ≈ 38 500 kcal. Mierny deficit, žiadne hladovky.
- Všetko sa dá upraviť v **Záloha & nastavenia** (meno, vek, výška, váhy, kcal, bielkoviny, voda, kroky, spánok, dni trénera, sledovanie váhy).

## Obsahové dáta

| Súbor | Počet | Čo obsahuje |
|---|---|---|
| `web/data-plan.js` | 7 tréningov / 36 cvikov | `planTypes`, `planWorkouts` (sila A/B, pilates, pás, chôdza vonku, strečing, oddych), `scheduleSlots`, `defaultGymDays` |
| `web/data-meals.js` | 23 jedál, 52 položiek nákupu, 6 rád | `meals`, `mealCats`, `mealFilters`, `boxGuide`, `shoppingCats`, `shopping` |
| `web/data-vision.js` | 5 cieľov, 6 pravidiel | predvolený vision board |
| `web/data-quotes.js` | 24 viet | motivačné vety dňa |
| `web/data-motiv.js` | 9 plagátov | `motiv` – denná kartička, galéria a lightbox (obrázky v `web/motiv/`) |

### Formáty a ako pridať obsah

- **Cvik** v `planWorkouts[wid].exercises`: `{ name, sets, reps, easy, tip }` — `sets` je počet sérií (číslo ≥ 1), `reps` text („10“, „20–30 s“, „8 na nohu“), `easy` ľahšia verzia, `tip` technická poznámka. Každý tréning má `type` (kľúč z `planTypes`), `name`, `min`, `place`, `focus`, `desc`, `exercises`, `tips`; `optional: true` znamená voliteľný (nepočíta sa do týždenného súhrnu).
- **Jedlo**: `{ id, cat, name, kcal, protein, min, tags, desc, swap }`; `cat` je `ranajky|obed|vecera|snack`. kcal a bielkoviny sú orientačné na porciu.
- **Nákup**: `{ id, cat, name }`; `cat` je `zelenina|bielkoviny|sacharidy|mliecne|tuky|ostatne`.
- **Cieľ / pravidlo / veta**: jednoduché stringy; ciele `{ title, why, date }`.
- **Motivačný plagát** v `motiv`: `{ id, src, title, sub, alt }` — `src` je relatívna cesta k obrázku 4:5 (800×1000, JPEG); `alt` je slovný popis pre čítačky. Pridanie: nahraj obrázok do `web/motiv/`, pridaj záznam do `data-motiv.js` a súbor do `ASSETS` v `sw.js`. Denná kartička vyberá plagát podľa dátumu (`deň + 3`) a „Ďalšia“ ho posúva; galéria je vo Vision boarde.
- Po zmenách dát over syntax a referencie (Node `vm`, `window = ctx`):

```bash
node --check web/app.js
for f in web/data-*.js; do node --check "$f"; done
```

- Po každej zmene webu bumpni `CACHE` v `web/sw.js` (`glow-vN`), nové súbory pridaj do `ASSETS` a do `index.html` (ak sú to skripty).

## Štruktúra

```
glow/
├── README.md
├── publish.sh                  # gh CLI: repo + push + Pages (REPO="glow")
├── .gitignore
├── .github/workflows/pages.yml # deploy web/ na GitHub Pages
└── web/
    ├── index.html              # shell, SVG sprite, tabbar, sidebar, topbar
    ├── style.css               # pastelový dizajn, dark mode, responzivita
    ├── fonts.css + fonts/      # lokálne fonty Fraunces + DM Sans (OFL)
    ├── app.js                  # stav, výpočty, grafy, views, session, export/import
    ├── data-plan.js
    ├── data-meals.js
    ├── data-vision.js
    ├── data-quotes.js
    ├── data-motiv.js
    ├── motiv/                  # 9 motivačných plagátov (800×1000 JPEG)
    ├── sw.js                   # service worker (glow-vN, network-first + offline fallback)
    ├── manifest.webmanifest
    ├── icon.svg, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png
    └── og.png                  # 1200×630
```

## Dáta a súkromie

- Všetko zostáva v prehliadači: štruktúrované dáta v `localStorage['glow.v1']`, fotky v IndexedDB `glow-photos` (store `photos`; kľúče `p:<id>` pre fotky pokroku, `v:<id>` pre vision board).
- Žiadny účet, cloud, analytika ani externé requesty (fonty sú lokálne, bez CDN).
- **Export JSON** obsahuje celý stav aj fotky (data URL). **Import** nahradí všetky dáta v tomto prehliadači a fotky vráti do IndexedDB.
- Dáta sa medzi zariadeniami nesynchronizujú – prenos je cez zálohu (export/import). Vymazanie dát prehliadača zmaže aj Glow dáta.
- Záloha je pripomínaná po 14 dňoch (bodka na ikone nastavení + banner v Záloha).

## Lokálne spustenie

```bash
cd ~/Projects/glow/web
python3 -m http.server 8765 --bind 127.0.0.1
# otvor http://127.0.0.1:8765/
```

Service worker a inštalácia PWA potrebujú `http://localhost` alebo `https://` (nie `file://`).

## Nasadenie

```bash
cd ~/Projects/glow
./publish.sh
gh run list -R renchomova/glow
```

- Pages workflow nasadzuje `web/` pri pushi do `main`.
- Na iPhone: Safari → **Zdieľať** → **Pridať na plochu**. Po pridaní na plochu sa appka otvára na celú obrazovku a funguje offline.
- Po zmene webu bumpni `CACHE` v `web/sw.js`; ak by sa zmena nezobrazila, pomôže reload (GitHub Pages má ~10 min HTTP cache).

## Testovanie / checklist pri zmene

Stavy: **pred štartom** (dnešný dátum < `startDate`, napr. 28.–31. 12. 2026) a **po štarte** (napr. 5. 1. 2027; v DevTools sa dá simulovať `Date`). Vždy testuj mobil 390×844 (aj 360 px) a desktop 1280×900, svetlý aj tmavý režim; `document.body.scrollWidth === innerWidth`.

- **Prvý štart:** privítanie (meno, Preskočiť), uloženie `flags.welcomed`; prípravný režim Dnes so 4 krokmi a odkazmi na Váhu, Miery, Fotky, Nákup.
- **Dnes:** klikacie kvapky (pridávanie/odpočítanie, auto-checklist „Voda“ pri dosiahnutí cieľa), kroky a spánok (uloženie po `change`, auto „Spánok“), nálada (toggle), checklist (prepojený s Návykmi), iná veta.
- **Plán:** výber dňa, dnešok zvýraznený, budúce dni bez „Spustiť“; zmena dní trénera v nastaveniach preusporiada týždeň (Sila A/B, Pás, Pilates, Strečing, Chôdza, Oddych); „Označiť hotovo“ + „Zrušiť hotovo“; spustenie tréningu → `body.in-session` skryje tabbar aj sidebar, série, odpočítavanie (`+15 s`, `Preskočiť`), `Ďalší cvik`, dokončenie → Hotovo + konfety + zápis `days[k].done` a návyku „Pohyb“; ukončenie tréningu s potvrdením nezapíše nič.
- **Jedlo:** ciele + „Prečo tieto čísla?“; filtre (Všetky/Raňajky/Obed/Večera/Snack/Rýchle do 15 min), rozkliknutie jedla; nákup (odškrtnutie, vlastná položka, mazanie, kopírovanie, vyčistenie); denník (uloženie kcal/bielkovín, 7-dňová tabuľka, vymazanie dneška).
- **Pokrok – Váha:** zápis, 7-dňový priemer, graf (body + čiara + cieľ), história, mazanie; míľniky −2,5 a −5 kg (konfety, odznak); vypnutie váhy v nastaveniach skryje tab Váha a prepne na Miery.
- **Pokrok – Miery:** 5 kariet s rozdielom od štartu, prepínanie miery v grafe, história, mazanie, prázdne stavy.
- **Pokrok – Fotky:** nahratie viacerých fotiek (kompresia do JPEG, IndexedDB), galéria, popis, zobrazenie, mazanie, porovnanie Pred/po (vyčistenie pri zmazaní fotky), prázdny stav.
- **Pokrok – Sila / Víťazstvá:** testy (plank, kľuky na kolenách, sed pri stene, 12-min chôdza), rekord, graf, história, mazanie; pridávanie a mazanie víťazstiev.
- **Návyky:** rozbiehací týždeň (pred 4. 1. 2027) sa nepočíta; 7 dní v týždni, budúce dni disabled; série v celých týždňoch (aj s históriou), aktívne týždne (≥ 3 splnené návyky) odomykajú odmeny; „Užiť si ju“, mazanie, pridanie/úprava/mazanie návyku (týždenný cieľ 1–7).
- **Vision board:** pridať/upraviť/zmazať cieľ, upraviť pravidlá (po riadkoch), uložiť list, nahrať/zmazať obrázok, popis; motivačná galéria (9 dlaždíc, klik → lightbox, šípky v lightboxe).
- **Záloha:** export JSON (obsahuje `data` aj `photos` data URL), CSV (BOM, `;`), import (potvrdenie, obnoví dáta aj fotky), neplatný súbor → toast bez zmeny, reset všetkých dát (localStorage + IndexedDB), banner a bodka zálohy po 14 dňoch.
- **Motivácia:** Dnes – denná kartička („Ďalšia“ zmení plagát, „Zobraziť“ otvorí lightbox; `←`/`→` v modáli prepínajú, `Esc` zavrie). Vision board – 9 dlaždíc v galérii, klik otvorí správny index, lightbox sa dá prepínať dopredu/dozadu; všetko aj offline.
- **Offline/PWA:** `caches.keys()` obsahuje aktuálny `CACHE`, počet requestov = `ASSETS.length` (32 položiek vrátane `./`), reload bez siete vykreslí appku vrátane fontov a motivačných plagátov; `manifest.webmanifest` a ikony 192/512/maskable + `apple-touch-icon` sedia.
- **Vzhľad:** 390×844 aj 1280×900 bez horizontálneho scrollu, tabbar na mobile (5 položiek, skrytý počas tréningu), sidebar na desktope, čitateľný kontrast v dark mode, `prefers-reduced-motion` vypne animácie/konfety.

## Známe obmedzenia

- Žiadna synchronizácia medzi zariadeniami (zámerne – bez účtu a bez platených služieb); používaj zálohu.
- Fotky sú komprimované na max. 1200 px (JPEG ~78 %), takže export so zálohou môže mať niekoľko MB.
- Glow nie je medicínska pomôcka; pri zdravotných ťažkostiach sa poraď s lekárom alebo výživovým poradcom.

## Licencie

- Fonty: Fraunces a DM Sans sú pod SIL Open Font License (texty v `web/fonts/OFL-*.txt`).
- Fotky v motivačných plagátoch (`web/motiv/`): Pexels, licencia Pexels (bezplatné použitie, bez povinnej atribúcie). Zdrojové fotky boli upravené do plagátov s textami Glow. Pexels ID: 6453423 (naťahovanie), 14623619 (posilňovňa), 6303519 (voda s citrónom), 7992685 (jogurt s ovocím), 6209916 (jesenná prechádzka), 39229571 (káva a deka), 7992681 (zápisník a káva) — `https://www.pexels.com/photo/<ID>/`.
- Kód a obsah: © renchomova.

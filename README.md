# Pregled

Dnevni pregled za Android: prognoza, obaveze, kalendar i vesti, ujutru, popodne i uveče. Uz aplikaciju idu četiri widgeta: dnevni pregled, vreme sada, vreme po satima i vreme po danima.

## APK bez računara

Svaka promena na grani `main` (i na granama `claude/`) pokreće build na GitHub-u. Gotov `Pregled.apk` je u delu Releases.

## Napravi APK na računaru (Node.js)

1. `npm install`
2. `npx eas-cli@latest login` (besplatan nalog na expo.dev)
3. `npm run apk` i potvrdi ponuđena pitanja
4. Otvori dobijeni link na telefonu i instaliraj APK

## Brza proba bez APK-a

`npx expo start`, pa skeniraj QR kod aplikacijom Expo Go. Kalendar i widget rade samo u APK-u.

## Gde se šta menja

- `src/brief.ts`: rečenice, saveti, raspored i kartice pregleda (`feed`, testovi: `npm test`)
- `src/screens/`: ekrani, `src/ui.tsx`: zajednički delovi
- `src/VremeSada.tsx`, `src/VremeSati.tsx`, `src/VremeDani.tsx`: widgeti sa vremenom, `src/widgetWeather.ts`: njihovi podaci
- `src/glyphs.ts`: sličice (posle izmene pokreni `scripts/slike.mjs`, a za slike u biraču widgeta `scripts/widgeti.mjs`)
- `src/data.ts`: prognoza, vesti (novi izvor dodaješ u `SOURCES`), kalendar
- `src/notify.ts`: obaveštenja
- `src/PregledWidget.tsx`: izgled widgeta, `src/widgetData.ts`: šta na njemu piše
- `src/background.native.ts`: osvežavanje u pozadini
- `src/assistant.ts`: komande asistenta i razumevanje vremena za alarm, `src/phone.ts`: alarm, glas i Ollama, `src/listen.ts`: mikrofon
- `src/theme.ts`: boje i fontovi

Prognozu daje Open-Meteo. Besplatan pristup je za nekomercijalnu upotrebu, pa za prodaju aplikacije treba njihov plaćeni plan.

## Etcode

Kartica Etcode je aplikacija Etcode Mobile: AI koji radi na tvojim GitHub projektima preko Claude, OpenAI, Gemini ili Ollama modela. Izmene vidiš pre nego što ih primeniš.

- `src/etcode/core`, `state`, `components`, `screens`: kod iz Etcode Mobile, sa Pregledovim bojama i fontom (`components/theme.ts`)
- `src/etcode/Etcode.tsx`, `router.ts`: veza sa ostatkom aplikacije
- Razgovori i izmene se čuvaju u bazi na telefonu, a ključevi i GitHub token u bezbednom skladištu telefona. Brišu se samo ručno, brisanjem podataka aplikacije ili deinstaliranjem.

Glasovne komande i alarm otvara mikrofon na kartici Pregled.

## Fotografije

Fotografije u `assets/photos` i `assets/widget` su sa Unsplash-a, pod [Unsplash licencom](https://unsplash.com/license) (besplatna upotreba u aplikacijama, bez prodaje samih fotografija). Oznake na `images.unsplash.com/photo-…`:

vedro_dan 1464822759023-fed622ff2c3b, vedro_zora 1470252649378-9c29740c9fa8, vedro_noc 1419242902214-272b3f66ee7a, oblacno_dan 1470071459604-3b5ec3a7fe05, oblacno_noc 1504608524841-42fe6f032b4b, magla 1487621167305-5d248087c724, kisa_dan 1433863448220-78aaa064ff47, kisa_noc 1515694346937-94d85e41e6f0, sneg_dan 1491002052546-bf38f186af56, sneg_noc 1551582045-6ec9c11d8697, grom 1605727216801-e27ce1d0cc28

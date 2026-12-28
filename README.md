# Pregled

Dnevni pregled za Android: prognoza, obaveze, kalendar i vesti, ujutru, popodne i uveče.

## APK bez računara

Svaka promena na grani `main` pokreće build na GitHub-u. Gotov `Pregled.apk` je u delu Releases.

## Napravi APK na računaru (Node.js)

1. `npm install`
2. `npx eas-cli@latest login` (besplatan nalog na expo.dev)
3. `npm run apk` i potvrdi ponuđena pitanja
4. Otvori dobijeni link na telefonu i instaliraj APK

## Brza proba bez APK-a

`npx expo start`, pa skeniraj QR kod aplikacijom Expo Go. Kalendar i widget rade samo u APK-u.

## Gde se šta menja

- `src/brief.ts`: rečenice, saveti, raspored (testovi: `npm test`)
- `src/data.ts`: prognoza, vesti (novi izvor dodaješ u `SOURCES`), kalendar
- `src/notify.ts`: obaveštenja
- `src/PregledWidget.tsx`: izgled widgeta, `src/widgetData.ts`: šta na njemu piše
- `src/background.native.ts`: osvežavanje u pozadini
- `src/theme.ts`: boje i fontovi

Prognozu daje Open-Meteo. Besplatan pristup je za nekomercijalnu upotrebu, pa za prodaju aplikacije treba njihov plaćeni plan.

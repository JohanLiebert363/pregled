// Prevodi. Svaki red: srpski | engleski | nemački | mađarski. {0} je mesto za podatak. Posle # stoji objašnjenje za reč sa dva značenja.
export const WORDS = `
Pregled|Pregled|Pregled|Pregled
Sam prati grad u kom sam|Follow the city I am in|Der Stadt folgen, in der ich bin|Kövesse a várost, ahol vagyok
Podaci|Data|Daten|Adatok
Vreme|Weather|Wetter|Időjárás
Vreme#sat|Time|Uhrzeit|Időpont
Obaveze|To-dos|Aufgaben|Teendők
Vesti|News|Nachrichten|Hírek
Kupovina|Shopping|Einkauf|Bevásárlás
Datumi|Dates|Termine|Dátumok
Glasom|Voice|Sprache|Hanggal
Jutro|Morning|Morgen|Reggel
Dan|Day|Tag|Nap
Veče|Evening|Abend|Este
Danas|Today|Heute|Ma
Sutra|Tomorrow|Morgen|Holnap
danas|today|heute|ma
sutra|tomorrow|morgen|holnap
prekosutra|the day after tomorrow|übermorgen|holnapután
za {0}|in {0}|in {0}|{0} múlva
Sada|Now|Jetzt|Most
nedelja|Sunday|Sonntag|vasárnap
ponedeljak|Monday|Montag|hétfő
utorak|Tuesday|Dienstag|kedd
sreda|Wednesday|Mittwoch|szerda
četvrtak|Thursday|Donnerstag|csütörtök
petak|Friday|Freitag|péntek
subota|Saturday|Samstag|szombat
januar|January|Januar|január
februar|February|Februar|február
mart|March|März|március
april|April|April|április
maj|May|Mai|május
jun|June|Juni|június
jul|July|Juli|július
avgust|August|August|augusztus
septembar|September|September|szeptember
oktobar|October|Oktober|október
novembar|November|November|november
decembar|December|Dezember|december
{0}. {1}|{0} {1}|{0}. {1}|{1} {0}.
{0}, {1}|{0}, {1}|{0}, {1}|{1} {0}
Dobro jutro|Good morning|Guten Morgen|Jó reggelt
Dobar dan|Good afternoon|Guten Tag|Szép napot
Dobro veče|Good evening|Guten Abend|Jó estét
{0}, evo šta te čeka sutra|{0}, here is your tomorrow|{0}, das erwartet dich morgen|{0}, ez vár rád holnap
vedro|clear|klar|derült
oblačno|cloudy|bewölkt|felhős
magla|fog|Nebel|köd
kiša|rain|Regen|eső
sneg|snow|Schnee|hó
grmljavina|thunderstorms|Gewitter|zivatar
suvo|dry|trocken|száraz
Sutra {0}|Tomorrow: {0}|Morgen: {0}|Holnap: {0}
{0}, najviše {1}°.|{0}, high of {1}°.|{0}, höchstens {1}°.|{0}, legfeljebb {1}°.
{0} do kraja dana|{0} for the rest of the day|{0} bis Tagesende|{0} a nap végéig
{0} od {1}h|{0} from {1}:00|{0} ab {1} Uhr|{0} {1} órától
{0} do {1}h|{0} until {1}:00|{0} bis {1} Uhr|{0} {1} óráig
{0} od {1}h do {2}h|{0} from {1}:00 to {2}:00|{0} von {1} bis {2} Uhr|{0} {1} és {2} óra között
Obuj nepromočivu obuću.|Wear waterproof shoes.|Zieh wasserfeste Schuhe an.|Vegyél vízálló cipőt.
Ponesi kišobran.|Take an umbrella.|Nimm einen Schirm mit.|Vigyél esernyőt.
Subjektivni osećaj pada na {0}°, obuci se slojevito.|It will feel like {0}°, so dress in layers.|Gefühlt sinkt es auf {0}°, zieh dich in Schichten an.|A hőérzet {0}°-ig csökken, öltözz rétegesen.
Treba ti topla jakna.|You will need a warm jacket.|Du brauchst eine warme Jacke.|Meleg kabát kell.
Biće vrelo, ponesi vodu.|It will be very hot, take water.|Es wird heiß, nimm Wasser mit.|Nagy meleg lesz, vigyél vizet.
Sunce je jako, nanesi kremu.|The sun is strong, use sunscreen.|Die Sonne ist stark, creme dich ein.|Erős a nap, használj naptejet.
Bez naslova|Untitled|Ohne Titel|Cím nélkül
Ostalo od ranije|Left over from earlier|Von früher übrig|Korábbról maradt
Sledeće: {0} u {1}.|Next: {0} at {1}.|Als Nächstes: {0} um {1}.|Következő: {0}, {1}.
Prva obaveza je u {0}.|Your first plan is at {0}.|Dein erster Termin ist um {0}.|Az első programod: {0}.
Na spisku {0} {1}.|On your list: {1}.|Auf deiner Liste: {1}.|A listádon: {1}.
Dan ti je slobodan.|Your day is free.|Dein Tag ist frei.|Szabad a napod.
Do kraja dana si slobodan.|You are free for the rest of the day.|Du hast für heute nichts mehr vor.|A nap hátralévő része szabad.
Nemaš zakazanih obaveza.|You have nothing planned.|Du hast nichts geplant.|Nincs mára programod.
za {0} min|in {0} min|in {0} Min.|{0} perc múlva
za {0} h {1} min|in {0} h {1} min|in {0} Std. {1} Min.|{0} óra {1} perc múlva
za {0} h|in {0} h|in {0} Std.|{0} óra múlva
{0}, u {1}|{0}, at {1}|{0}, um {1}|{0}, {1}
dobar|good|gut|jó
prihvatljiv|fair|ausreichend|megfelelő
umeren|moderate|mäßig|közepes
loš|poor|schlecht|rossz
veoma loš|very poor|sehr schlecht|nagyon rossz
izuzetno loš|extremely poor|extrem schlecht|rendkívül rossz
slabo|low|niedrig|gyenge
umereno|moderate|mittel|mérsékelt
jako|high|hoch|erős
veoma jako|very high|sehr hoch|nagyon erős
ekstremno|extreme|extrem|extrém
Večeras još traje {0}|Still going this evening: {0}|Heute Abend noch: {0}|Este még tart: {0}
Večeras stiže {0}|Coming this evening: {0}|Heute Abend kommt: {0}|Este érkezik: {0}
Do kraja dana neće stati.|It will last for the rest of the day.|Es hört heute nicht mehr auf.|A nap végéig nem áll el.
Trebalo bi da stane oko {0}.|It should stop around {0}.|Gegen {0} sollte es aufhören.|{0} körül állhat el.
Počinje oko {0}.|It starts around {0}.|Es beginnt gegen {0}.|{0} körül kezdődik.
Danas je toplije za {0}°|Today is {0}° warmer|Heute ist es {0}° wärmer|Ma {0}°-kal melegebb van
Danas je hladnije za {0}°|Today is {0}° colder|Heute ist es {0}° kälter|Ma {0}°-kal hidegebb van
Sutra je toplije za {0}°|Tomorrow is {0}° warmer|Morgen wird es {0}° wärmer|Holnap {0}°-kal melegebb lesz
Sutra je hladnije za {0}°|Tomorrow is {0}° colder|Morgen wird es {0}° kälter|Holnap {0}°-kal hidegebb lesz
Najviše {0}°, a juče je bilo {1}°.|High of {0}°, yesterday it was {1}°.|Höchstens {0}°, gestern waren es {1}°.|Legfeljebb {0}°, tegnap {1}° volt.
Najviše {0}°, a danas je {1}°.|High of {0}°, today it is {1}°.|Höchstens {0}°, heute sind es {1}°.|Legfeljebb {0}°, ma {1}° van.
Vazduh je {0}|Air quality is {0}|Die Luft ist {0}|A levegő {0}
Indeks je {0}. Zatvori prozore.|The index is {0}. Close the windows.|Der Index ist {0}. Schließ die Fenster.|Az index {0}. Csukd be az ablakokat.
Indeks je {0}. Zatvori prozore i ne treniraj napolju.|The index is {0}. Close the windows and do not exercise outside.|Der Index ist {0}. Schließ die Fenster und trainiere nicht draußen.|Az index {0}. Csukd be az ablakokat, és ne sportolj kint.
Tvoj dan do sada|Your day so far|Dein Tag bis jetzt|A napod eddig
Sve je završeno|Everything is done|Alles erledigt|Minden kész
Završeno: {0}.|Done: {0}.|Erledigt: {0}.|Kész: {0}.
Iza tebe: {0}.|Behind you: {0}.|Hinter dir: {0}.|Mögötted: {0}.
Ostalo: {0}.|Left: {0}.|Offen: {0}.|Maradt: {0}.
{0} i još {1}|{0} and {1} more|{0} und {1} weitere|{0} és még {1}
Alarm za {0}?|Alarm at {0}?|Wecker um {0}?|Ébresztő: {0}?
Prva obaveza je {0} u {1}.|Your first plan is {0} at {1}.|Dein erster Termin ist {0} um {1}.|Az első programod: {0}, {1}.
Spremi se za sneg|Get ready for snow|Bereite dich auf Schnee vor|Készülj a hóra
Ponesi kišobran|Take an umbrella|Schirm mitnehmen|Vigyél esernyőt
puni {0}|turns {0}|wird {0}|{0} éves lesz
svaki dan|every day|jeden Tag|minden nap
radnim danima|on weekdays|werktags|hétköznap
vikendom|at weekends|am Wochenende|hétvégén
Podaci su stari. Dodirni da osvežiš.|This is out of date. Tap to refresh.|Die Daten sind alt. Tippe zum Aktualisieren.|Régi adatok. Koppints a frissítéshez.
Padavine|Rain|Regen|Eső
Padavine od {0}|Rain from {0}|Regen ab {0}|Eső {0}-tól
od {0}|from {0}|ab {0}|{0}-tól
{0}° do {1}°|{0}° to {1}°|{0}° bis {1}°|{0}° és {1}° között
Nema prognoze|No forecast|Keine Prognose|Nincs előrejelzés
Dodirni da je učitaš|Tap to load it|Tippe zum Laden|Koppints a betöltéshez
{0}h|{0}:00|{0} Uhr|{0}:00
Pitaj AI|Ask AI|KI fragen|Kérdezd az AI-t
Traka na zaključanom ekranu|Bar on the lock screen|Leiste auf dem Sperrbildschirm|Sáv a zárolási képernyőn
Moja lokacija|My location|Mein Standort|Saját hely
breza|birch|Birke|nyír
trava|grass|Gräser|fű
ambrozija|ragweed|Ambrosia|parlagfű
{0} stepeni|{0} degrees|{0} Grad|{0} fok
Dodato u datume: {0}|Added to dates: {0}|Zu Terminen hinzugefügt: {0}|Hozzáadva a dátumokhoz: {0}
U probi alarm ne zvoni.|The alarm does not ring in the demo.|In der Demo klingelt der Wecker nicht.|A próbában nem szól az ébresztő.
Alarm za {0} je poslat aplikaciji Sat.|The alarm for {0} was sent to the Clock app.|Der Wecker für {0} wurde an die Uhr-App gesendet.|A(z) {0} ébresztő átkerült az Óra alkalmazásba.
Aplikacija Sat nije primila alarm. Navij ga u njoj ručno.|The Clock app did not take the alarm. Set it there yourself.|Die Uhr-App hat den Wecker nicht angenommen. Stell ihn dort selbst.|Az Óra alkalmazás nem fogadta az ébresztőt. Állítsd be ott kézzel.
Aplikacija Sat nije pronađena.|The Clock app was not found.|Die Uhr-App wurde nicht gefunden.|Az Óra alkalmazás nem található.
Alarm mogu da navijem samo za narednih 24 sata.|I can only set an alarm for the next 24 hours.|Ich kann den Wecker nur für die nächsten 24 Stunden stellen.|Csak a következő 24 órára tudok ébresztőt állítani.
Izaberi vreme za alarm.|Pick a time for the alarm.|Wähle eine Uhrzeit für den Wecker.|Válassz időpontot az ébresztőhöz.
Reci i šta da zapišem, na primer: dodaj sutra u 18h trening.|Say what to add too, for example: add training tomorrow at 18:00.|Sag auch, was ich notieren soll, zum Beispiel: notiere morgen um 18 Uhr Training.|Mondd azt is, mit írjak fel, például: írd fel holnap 18 órakor edzés.
Zapisano: {0}, {1}{2}.|Saved: {0}, {1}{2}.|Notiert: {0}, {1}{2}.|Felírva: {0}, {1}{2}.
 u {0}| at {0}| um {0}| {0}
Reci šta da dodam, na primer: dodaj mleko i hleb na spisak.|Say what to add, for example: add milk and bread to the list.|Sag, was ich hinzufügen soll, zum Beispiel: setze Milch und Brot auf die Liste.|Mondd, mit adjak hozzá, például: tedd a tejet és a kenyeret a listára.
Na spisku je: {0}.|On the list: {0}.|Auf der Liste: {0}.|A listán: {0}.
Treba da kupiš: {0}.|You need to buy: {0}.|Du musst kaufen: {0}.|Ezt kell venned: {0}.
Spisak za kupovinu je prazan.|The shopping list is empty.|Die Einkaufsliste ist leer.|A bevásárlólista üres.
Reci i datum, na primer: dodaj rođendan Ane 12. marta.|Say the date too, for example: add Ana birthday March 12.|Sag auch das Datum, zum Beispiel: notiere Geburtstag Ana 12. März.|Mondd a dátumot is, például: írd fel Anna születésnap március 12.
Zapisano: {0}, {1}, {2}.|Saved: {0}, {1}, {2}.|Notiert: {0}, {1}, {2}.|Felírva: {0}, {1}, {2}.
Taj datum je prošao.|That date has passed.|Dieses Datum ist vorbei.|Ez a dátum már elmúlt.
Još nema upisanih datuma.|No dates saved yet.|Noch keine Termine gespeichert.|Még nincs mentett dátum.
Sada je {0}.|It is {0}.|Es ist {0}.|Most {0} van.
Prognoza još nije učitana.|The forecast has not loaded yet.|Die Prognose ist noch nicht geladen.|Az előrejelzés még nem töltődött be.
{0} u {1}|{0} at {1}|{0} um {1}|{0}, {1}
Otvaram vesti.|Opening the news.|Ich öffne die Nachrichten.|Megnyitom a híreket.
Otvaram kalkulator.|Opening the calculator.|Ich öffne den Rechner.|Megnyitom a számológépet.
Otvaram {0}.|Opening {0}.|Ich öffne {0}.|Megnyitom: {0}.
AI nije odgovorio. {0}|The AI did not answer. {0}|Die KI hat nicht geantwortet. {0}|Az AI nem válaszolt. {0}
Tu komandu ne znam.|I do not know that command.|Diesen Befehl kenne ich nicht.|Ezt a parancsot nem ismerem.
Adresa računara u podešavanjima nije ispravna. Treba adresa iz tvoje mreže, na primer 192.168.1.5.|The computer address in settings is not valid. Use an address from your network, for example 192.168.1.5.|Die Adresse des Computers in den Einstellungen ist ungültig. Nimm eine Adresse aus deinem Netz, zum Beispiel 192.168.1.5.|A beállításokban a számítógép címe hibás. A saját hálózatod egyik címe kell, például 192.168.1.5.
Model na računaru se ne javlja. Proveri da li je Ollama uključena i da li ste na istoj mreži.|The model on your computer is not responding. Check that Ollama is running and that you are on the same network.|Das Modell auf dem Computer antwortet nicht. Prüfe, ob Ollama läuft und ihr im selben Netz seid.|A számítógépen futó modell nem válaszol. Ellenőrizd, hogy fut-e az Ollama, és ugyanazon a hálózaton vagytok-e.
svom računaru|your own computer|deinen eigenen Computer|a saját számítógépedre
AI-ju ({0})|the AI ({0})|die KI ({0})|az AI-hoz ({0})
Rezime uz AI|AI summary|KI-Zusammenfassung|AI-összefoglaló
Osveži|Refresh|Aktualisieren|Frissítés
AI ti u par rečenica kaže šta je važno.|The AI tells you what matters in a few sentences.|Die KI sagt dir in ein paar Sätzen, was wichtig ist.|Az AI néhány mondatban elmondja, mi a fontos.
AI piše|The AI is writing|Die KI schreibt|Az AI ír
Dozvoli i sažmi|Allow and sum up|Erlauben und zusammenfassen|Engedélyezés és összefoglalás
Sažmi mi sutra|Sum up tomorrow|Morgen zusammenfassen|Holnap összefoglalása
Sažmi mi dan|Sum up my day|Tag zusammenfassen|A napom összefoglalása
Poslednji navijen: {0}.|Last set: {0}.|Zuletzt gestellt: {0}.|Legutóbb beállítva: {0}.
{0}, više|{0}, more|{0}, mehr|{0}, több
{0}, manje|{0}, less|{0}, weniger|{0}, kevesebb
Zatvori|Close|Schließen|Bezárás
Alarm|Alarm|Wecker|Ébresztő
Sati|Hours|Stunden|Óra
Minuti|Minutes|Minuten|Perc
Zvoni sutra.|Rings tomorrow.|Klingelt morgen.|Holnap szól.
Zvoni danas.|Rings today.|Klingelt heute.|Ma szól.
Navij alarm za {0}|Set alarm for {0}|Wecker auf {0} stellen|Ébresztő beállítása: {0}
Svi alarmi|All alarms|Alle Wecker|Minden ébresztő
Upiši naziv.|Enter a name.|Gib einen Namen ein.|Írj be egy nevet.
Godina nije ispravna.|The year is not valid.|Das Jahr ist ungültig.|Az év hibás.
Taj dan ne postoji u izabranom mesecu.|That day does not exist in the chosen month.|Diesen Tag gibt es im gewählten Monat nicht.|Ez a nap nem létezik a választott hónapban.
Izmeni datum|Edit date|Termin bearbeiten|Dátum szerkesztése
Novi datum|New date|Neuer Termin|Új dátum
Obriši|Delete|Löschen|Törlés
Na primer: Rođendan Ane|For example: Ana's birthday|Zum Beispiel: Geburtstag Ana|Például: Anna születésnapja
Naziv datuma|Date name|Name des Termins|A dátum neve
Svake godine|Every year|Jedes Jahr|Minden évben
Jednom|Once|Einmal|Egyszer
Mesec|Month|Monat|Hónap
Godina rođenja ili početka|Year of birth or start|Geburts- oder Startjahr|Születési vagy kezdő év
Godina|Year|Jahr|Év
Ne mora|Optional|Optional|Nem kötelező
Prva sledeća|Next one|Die nächste|A következő
Podsetnik stiže dan ranije u 18:00 i tog dana u 9:00.|You get a reminder the day before at 18:00 and on the day at 9:00.|Du wirst am Vortag um 18:00 und am Tag selbst um 9:00 erinnert.|Előző nap 18:00-kor és aznap 9:00-kor kapsz emlékeztetőt.
Sačuvaj|Save|Speichern|Mentés
Kao aplikacija|Same as app|Wie die App|Mint az alkalmazás
Izgled|Appearance|Aussehen|Megjelenés
Tema|Theme|Design|Téma
Boja naglaska|Accent color|Akzentfarbe|Kiemelőszín
Slika prati temu: dnevna uz svetlu, noćna uz tamnu. Isto važi za widgete i traku na zaključanom ekranu.|The photo follows the theme: day with light, night with dark. The same goes for widgets and the lock screen bar.|Das Foto folgt dem Design: Tag bei hell, Nacht bei dunkel. Das gilt auch für Widgets und die Leiste auf dem Sperrbildschirm.|A kép követi a témát: világosnál nappali, sötétnél éjszakai. Ez a widgetekre és a zárolási képernyő sávjára is érvényes.
Izgled widgeta|Widget appearance|Aussehen der Widgets|Widgetek megjelenése
Pozadina|Background|Hintergrund|Háttér
Fotografija|Photo|Foto|Fénykép
Boja|Color|Farbe|Szín
Providnost|Transparency|Transparenz|Átlátszóság
Puna|None|Keine|Nincs
Blaga|Light|Leicht|Enyhe
Jaka|Strong|Stark|Erős
Bez pozadine|No background|Kein Hintergrund|Nincs háttér
Tema widgeta|Widget theme|Widget-Design|Widget témája
Tamna|Dark|Dunkel|Sötét
Svetla|Light|Hell|Világos
Widget ne može da meri osvetljenje, pa se menja po dobu dana.|A widget cannot measure light, so it changes by time of day.|Ein Widget kann kein Licht messen, daher wechselt es nach Tageszeit.|A widget nem tud fényt mérni, ezért napszak szerint vált.
Boja naglaska widgeta|Widget accent color|Akzentfarbe der Widgets|Widget kiemelőszíne
Uglovi|Corners|Ecken|Sarkok
Oštri|Sharp|Eckig|Éles
Blagi|Soft|Weich|Lágy
Okrugli|Round|Rund|Kerek
Dugmad na visokom widgetu Pregled, najviše tri|Buttons on a tall Pregled widget, up to three|Tasten im hohen Pregled-Widget, höchstens drei|Gombok a magas Pregled widgeten, legfeljebb három
Dodavanje: zadrži prst na početnom ekranu, otvori Widgets i izaberi Pregled. Ima ih jedanaest, i spisak obaveza sa kvačicama, kupovina, koliko možeš da potrošiš do plate i Asistent, koji pitaš bez otvaranja aplikacije. Za drugu veličinu zadrži prst na widgetu i povuci ivicu: sadržaj se prilagođava. Izgled važi za sve.|To add one: hold a finger on the home screen, open Widgets and choose Pregled. There are eleven, including a to-do list you can tick, the shopping list, what you can spend until payday and the Assistant, which you can ask without opening the app. To resize, hold the widget and drag its edge: the content adapts. The look applies to all of them.|Hinzufügen: Finger auf dem Startbildschirm halten, Widgets öffnen und Pregled wählen. Es gibt elf, darunter Aufgaben zum Abhaken, die Einkaufsliste, was bis zum Gehalt bleibt und der Assistent, den du fragst, ohne die App zu öffnen. Zum Ändern der Größe Widget halten und am Rand ziehen: Der Inhalt passt sich an. Das Aussehen gilt für alle.|Hozzáadás: tartsd az ujjad a kezdőképernyőn, nyisd meg a Widgetek menüt, és válaszd a Pregledet. Tizenegy van, köztük a kipipálható teendők, a bevásárlólista, a fizetésig elkölthető összeg és az Asszisztens, amelyet az alkalmazás megnyitása nélkül kérdezhetsz. Átméretezéshez tartsd az ujjad a widgeten, és húzd a szélét: a tartalom igazodik. A kinézet mindegyikre érvényes.
Otvori aplikaciju|Open the app|App öffnen|Alkalmazás megnyitása
Danas završeno {0} od {1}|Done today: {0} of {1}|Heute erledigt: {0} von {1}|Ma kész: {0} / {1}
Reci i u koliko, na primer: probudi me sutra u 7.|Say the time too, for example: wake me up tomorrow at 7.|Sag auch die Uhrzeit, zum Beispiel: weck mich morgen um 7.|Mondd az időpontot is, például: ébressz holnap 7-kor.
Razgovor je obrisan.|Chat cleared.|Chat gelöscht.|Beszélgetés törölve.
Obrisano: {0}|Deleted: {0}|Gelöscht: {0}|Törölve: {0}
Vrati|Undo|Rückgängig|Visszavonás
Šta ti treba?|What do you need?|Was brauchst du?|Miben segíthetek?
Sjaj pri dnu|Glow at the bottom|Leuchten am unteren Rand|Fény az alján
Plavo-ljubičast|Blue and violet|Blau-Violett|Kék-lila
U boji naglaska|Accent color|Akzentfarbe|Kiemelőszín
Pokretne pozadine i prelazi|Moving backgrounds and transitions|Bewegte Hintergründe und Übergänge|Mozgó hátterek és átmenetek
Kupljeno je obrisano.|Bought items deleted.|Gekauftes gelöscht.|A megvett tételek törölve.
Zaustavljeno.|Stopped.|Angehalten.|Leállítva.
Izmeni|Edit|Bearbeiten|Szerkesztés
Prestani da čitaš|Stop reading|Vorlesen beenden|Felolvasás leállítása
Pročitaj naglas|Read aloud|Vorlesen|Felolvasás
Telefon nema glas za ovaj jezik.|This phone has no voice for this language.|Dieses Telefon hat keine Stimme für diese Sprache.|A telefonon nincs hang ehhez a nyelvhez.
Odgovori ponovo|Answer again|Erneut antworten|Válaszolj újra
Novi razgovor|New chat|Neuer Chat|Új beszélgetés
Prikazuje dugmad za poruku|Shows the message buttons|Zeigt die Nachrichtentasten|Megmutatja az üzenet gombjait
Na kraj razgovora|To the end of the chat|Zum Ende des Chats|A beszélgetés végére
Otkaži|Cancel|Abbrechen|Mégse
Zaustavi odgovor|Stop the answer|Antwort anhalten|Válasz leállítása
Prikaz widgeta|Widget preview|Widget-Vorschau|Widget előnézete
Po dobu dana|Time of day|Tageszeit|Napszak szerint
Svetla od izlaska do zalaska sunca, pa tamna.|Light from sunrise to sunset, then dark.|Hell von Sonnenaufgang bis Sonnenuntergang, dann dunkel.|Napkeltétől napnyugtáig világos, utána sötét.
Po osvetljenju|Room brightness|Umgebungslicht|Fényerő szerint
Tamna u mračnoj prostoriji, svetla napolju i pod jakim svetlom. Meri senzor telefona dok je aplikacija otvorena.|Dark in a dim room, light outside and in bright light. The phone's sensor measures it while the app is open.|Dunkel im dunklen Raum, hell draußen und bei starkem Licht. Der Sensor des Telefons misst, solange die App offen ist.|Sötét szobában sötét, kint és erős fényben világos. A telefon érzékelője méri, amíg az alkalmazás nyitva van.
Kao telefon|Same as phone|Wie das Handy|Mint a telefon
Prati tamni režim telefona.|Follows the phone's dark mode.|Folgt dem Dunkelmodus des Telefons.|A telefon sötét módját követi.
Uvek tamna.|Always dark.|Immer dunkel.|Mindig sötét.
Uvek svetla.|Always light.|Immer hell.|Mindig világos.
Limeta|Lime|Limette|Lime
Narandžasta|Orange|Orange|Narancs
Plava|Blue|Blau|Kék
Roze|Pink|Rosa|Rózsaszín
Zelena|Green|Grün|Zöld
Ljubičasta|Purple|Lila|Lila
Nema mesta sa tim imenom.|No place with that name.|Kein Ort mit diesem Namen.|Nincs ilyen nevű hely.
Pretraga nije uspela. Proveri internet.|The search failed. Check your internet connection.|Die Suche ist fehlgeschlagen. Prüfe deine Internetverbindung.|A keresés nem sikerült. Ellenőrizd az internetet.
Gradovi|Cities|Städte|Városok
Upiši grad|Enter a city|Stadt eingeben|Írj be egy várost
Pretraga grada|City search|Stadtsuche|Városkeresés
Glavno mesto|Main place|Hauptort|Fő hely
Glavno|Main|Haupt|Fő
Pregled, widgeti i obaveštenja prate glavno mesto.|The brief, widgets and notifications follow the main place.|Überblick, Widgets und Benachrichtigungen folgen dem Hauptort.|Az áttekintés, a widgetek és az értesítések a fő helyet követik.
Sledeća obaveza|Next plan|Nächster Termin|Következő program
Predlog alarma uveče|Alarm suggestion in the evening|Weckervorschlag am Abend|Esti ébresztőjavaslat
Promene vremena|Weather changes|Wetteränderungen|Időjárás-változások
Večernji rezime dana|Evening recap|Tagesrückblick am Abend|Esti összegzés
Obaveze za dan|To-dos for the day|Aufgaben des Tages|A nap teendői
Narednih dana|Coming days|Nächste Tage|A következő napok
Važni datumi|Important dates|Wichtige Termine|Fontos dátumok
Podešavanja|Settings|Einstellungen|Beállítások
Gotovo|Done|Fertig|Kész
Jezik|Language|Sprache|Nyelv
Etcode je na engleskom, a imena widgeta u spisku telefona ostaju na srpskom.|Etcode is in English, and widget names in the phone's list stay in Serbian.|Etcode ist auf Englisch, und die Widget-Namen in der Liste des Telefons bleiben serbisch.|Az Etcode angol nyelvű, a widgetek neve a telefon listájában szerb marad.
Kako da te oslovljavam|What should I call you|Wie soll ich dich nennen|Hogy szólítsalak
Ime|Name|Name|Név
Mesto za prognozu: {0}|Forecast for: {0}|Prognose für: {0}|Előrejelzés helye: {0}
Lokacija nije dozvoljena. Upiši grad ručno.|Location is not allowed. Enter a city.|Der Standort ist nicht erlaubt. Gib eine Stadt ein.|A helymeghatározás nincs engedélyezve. Írj be egy várost.
Lokacija nije pronađena. Uključi GPS ili upiši grad.|Location not found. Turn on GPS or enter a city.|Standort nicht gefunden. Schalte GPS ein oder gib eine Stadt ein.|A hely nem található. Kapcsold be a GPS-t, vagy írj be egy várost.
Lociraj me|Locate me|Mich orten|Itt vagyok
Obaveštenja|Notifications|Benachrichtigungen|Értesítések
Dozvoli obaveštenja za Pregled u podešavanjima telefona.|Allow notifications for Pregled in the phone settings.|Erlaube Benachrichtigungen für Pregled in den Telefoneinstellungen.|Engedélyezd a Pregled értesítéseit a telefon beállításaiban.
Obaveštenja nisu uključena. Pokušaj ponovo.|Notifications were not turned on. Try again.|Benachrichtigungen wurden nicht eingeschaltet. Versuch es noch einmal.|Az értesítések nem kapcsolódtak be. Próbáld újra.
{0}, ranije|{0}, earlier|{0}, früher|{0}, korábban
{0}, kasnije|{0}, later|{0}, später|{0}, később
Traka nije uključena. Pokušaj ponovo.|The bar was not turned on. Try again.|Die Leiste wurde nicht eingeschaltet. Versuch es noch einmal.|A sáv nem kapcsolódott be. Próbáld újra.
Temperatura, vreme i sledeća obaveza na dnu zaključanog ekrana, uz dugmad za obaveze i AI. Ako je skloniš prstom, vraća se u sledećem delu dana.|The temperature, weather and your next to-do at the bottom of the lock screen, with buttons for to-dos and the AI. If you swipe it away, it comes back in the next part of the day.|Temperatur, Wetter und die nächste Aufgabe unten auf dem Sperrbildschirm, mit Tasten für Aufgaben und KI. Wischst du sie weg, kommt sie im nächsten Tagesabschnitt wieder.|A hőmérséklet, az időjárás és a következő teendő a zárolási képernyő alján, gombokkal a teendőkhöz és az AI-hoz. Ha elhúzod, a következő napszakban visszatér.
Da bi temperatura bila u Now Bar-u, Samsung traži One UI 8 ili noviji i jedno podešavanje: u Developer options uključi „Live notifications for all apps“. Bez toga je običan red među obaveštenjima, a temperatura piše pored sata.|To show the temperature in the Now Bar, Samsung needs One UI 8 or newer and one setting: in Developer options, turn on “Live notifications for all apps”. Without it, this is a normal notification and the temperature is next to the clock.|Für die Temperatur in der Now Bar braucht Samsung One UI 8 oder neuer und eine Einstellung: Schalte in den Developer options „Live notifications for all apps“ ein. Sonst ist es eine normale Benachrichtigung und die Temperatur steht neben der Uhr.|A hőmérséklethez a Now Barban a Samsung One UI 8 vagy újabb kell, és egy beállítás: a Developer options menüben kapcsold be a „Live notifications for all apps” lehetőséget. Enélkül sima értesítés lesz, a hőmérséklet pedig az óra mellett látszik.
Otvori Developer options|Open Developer options|Developer options öffnen|Developer options megnyitása
Developer options još nisu otključane. Otvori „Software information“, sedam puta dodirni „Build number“, pa se vrati ovde.|Developer options are still locked. Open “Software information”, tap “Build number” seven times, then come back here.|Die Developer options sind noch gesperrt. Öffne „Software information“, tippe siebenmal auf „Build number“ und komm hierher zurück.|A Developer options még zárolva van. Nyisd meg a „Software information” menüt, koppints hétszer a „Build number” sorra, majd gyere vissza ide.
Dozvoli obaveštenja uživo|Allow live notifications|Live-Benachrichtigungen erlauben|Élő értesítések engedélyezése
Kalendar|Calendar|Kalender|Naptár
Povezan|Connected|Verbunden|Csatlakoztatva
Poveži|Connect|Verbinden|Csatlakoztatás
Kalendar radi u instaliranoj aplikaciji, ne u Expo Go.|The calendar works in the installed app, not in Expo Go.|Der Kalender funktioniert in der installierten App, nicht in Expo Go.|A naptár a telepített alkalmazásban működik, az Expo Go-ban nem.
Alarm pre prve obaveze|Alarm before the first plan|Wecker vor dem ersten Termin|Ébresztő az első program előtt
Kraće|Shorter|Kürzer|Rövidebb
Duže|Longer|Länger|Hosszabb
Asistent|Assistant|Assistent|Asszisztens
Komande rade i bez ovoga. Ako na računaru imaš Ollamu, upiši njegovu adresu, pa asistent odgovara i na druga pitanja dok ste na istoj mreži.|Commands work without this. If your computer runs Ollama, enter its address and the assistant can answer other questions while you are on the same network.|Befehle funktionieren auch ohne das. Läuft auf deinem Computer Ollama, gib seine Adresse ein. Dann beantwortet der Assistent im selben Netz auch andere Fragen.|A parancsok enélkül is működnek. Ha a számítógépeden fut az Ollama, írd be a címét, és az asszisztens ugyanazon a hálózaton más kérdésekre is válaszol.
npr. 192.168.1.5|e.g. 192.168.1.5|z. B. 192.168.1.5|pl. 192.168.1.5
Adresa računara sa Ollamom|Address of the computer with Ollama|Adresse des Computers mit Ollama|Az Ollamát futtató gép címe
Rezervna kopija|Backup|Sicherung|Biztonsági mentés
Fajl sa obavezama, datumima, spiskom, podešavanjima i razgovorima. Sačuvaj ga van telefona, na primer na Google Drive. Nije šifrovan. AI ključevi i GitHub token nisu u njemu, pa ih posle vraćanja upisuješ ponovo.|A file with your to-dos, dates, shopping list, settings and chats. Save it off the phone, for example to Google Drive. It is not encrypted. AI keys and the GitHub token are not in it, so you enter them again after restoring.|Eine Datei mit Aufgaben, Terminen, Einkaufsliste, Einstellungen und Chats. Speichere sie außerhalb des Telefons, zum Beispiel in Google Drive. Sie ist nicht verschlüsselt. KI-Schlüssel und GitHub-Token fehlen darin, du gibst sie nach dem Wiederherstellen neu ein.|Egy fájl a teendőkkel, dátumokkal, bevásárlólistával, beállításokkal és beszélgetésekkel. Mentsd a telefonon kívülre, például a Google Drive-ra. Nincs titkosítva. Az AI-kulcsok és a GitHub-token nincs benne, ezeket visszaállítás után újra be kell írni.
Kopija od {0}: {1} i {2}. Zameniće sadašnje obaveze, datume, spisak i podešavanja. Etcode razgovori ostaju i dopunjuju se.|Backup from {0}: {1} and {2}. It replaces your current to-dos, dates, list and settings. Etcode chats stay and are added to.|Sicherung vom {0}: {1} und {2}. Sie ersetzt deine Aufgaben, Termine, Liste und Einstellungen. Etcode-Chats bleiben und werden ergänzt.|Mentés ({0}): {1} és {2}. Lecseréli a mostani teendőket, dátumokat, listát és beállításokat. Az Etcode-beszélgetések megmaradnak és kiegészülnek.
Vraćanje nije uspelo. Pokušaj ponovo.|Restoring failed. Try again.|Das Wiederherstellen ist fehlgeschlagen. Versuch es noch einmal.|A visszaállítás nem sikerült. Próbáld újra.
Vrati ovu kopiju|Restore this backup|Diese Sicherung wiederherstellen|Mentés visszaállítása
Odustani|Cancel|Abbrechen|Mégse
Kopija je sačuvana.|Backup saved.|Sicherung gespeichert.|A mentés elkészült.
Kopija nije sačuvana. Izaberi drugo mesto.|The backup was not saved. Choose another place.|Die Sicherung wurde nicht gespeichert. Wähle einen anderen Ort.|A mentés nem sikerült. Válassz másik helyet.
Sačuvaj kopiju|Save backup|Sicherung speichern|Mentés készítése
Taj fajl nije kopija Pregleda.|That file is not a Pregled backup.|Diese Datei ist keine Pregled-Sicherung.|Ez a fájl nem Pregled-mentés.
Fajl nije otvoren. Pokušaj ponovo.|The file could not be opened. Try again.|Die Datei ließ sich nicht öffnen. Versuch es noch einmal.|A fájlt nem sikerült megnyitni. Próbáld újra.
Vrati iz kopije|Restore backup|Wiederherstellen|Visszaállítás
Izvor vesti|News source|Nachrichtenquelle|Hírforrás
Izmeni obavezu|Edit to-do|Aufgabe bearbeiten|Teendő szerkesztése
Naziv|Name|Name|Név
Naziv obaveze|To-do name|Name der Aufgabe|A teendő neve
Sat ranije|One hour earlier|Eine Stunde früher|Egy órával korábban
Pet minuta ranije|Five minutes earlier|Fünf Minuten früher|Öt perccel korábban
Pet minuta kasnije|Five minutes later|Fünf Minuten später|Öt perccel később
Sat kasnije|One hour later|Eine Stunde später|Egy órával később
Bez vremena|No time|Ohne Uhrzeit|Időpont nélkül
Dodaj vreme|Add time|Uhrzeit hinzufügen|Időpont hozzáadása
Ponavljanje|Repeat|Wiederholung|Ismétlés
Izmena važi za sva ponavljanja.|The change applies to every repeat.|Die Änderung gilt für alle Wiederholungen.|A módosítás minden ismétlésre érvényes.
Nova obaveza|New to-do|Neue Aufgabe|Új teendő
Dodaj: sutra u 18h trening|Add: gym tomorrow 6 pm|Neu: Sport morgen 18 Uhr|Új: holnap 18:00 edzés
Glasovna komanda|Voice command|Sprachbefehl|Hangparancs
Dodaj|Add|Hinzufügen|Hozzáadás
Ceo dan|All day|Ganzer Tag|Egész nap
Otvara izmenu|Opens editing|Öffnet die Bearbeitung|Megnyitja a szerkesztést
Obriši: {0}|Delete: {0}|Löschen: {0}|Törlés: {0}
Dozvoli mikrofon za Pregled u podešavanjima telefona.|Allow the microphone for Pregled in the phone settings.|Erlaube Pregled das Mikrofon in den Telefoneinstellungen.|Engedélyezd a mikrofont a Pregled számára a telefon beállításaiban.
Ništa nisam čuo. Pokušaj ponovo.|I did not hear anything. Try again.|Ich habe nichts gehört. Versuch es noch einmal.|Nem hallottam semmit. Próbáld újra.
Za prepoznavanje govora treba internet.|Speech recognition needs the internet.|Die Spracherkennung braucht Internet.|A beszédfelismeréshez internet kell.
Ovaj telefon ne prepoznaje srpski govor. Upiši komandu.|This phone does not recognize English speech. Type the command.|Dieses Telefon erkennt kein Deutsch. Tippe den Befehl.|Ez a telefon nem ismeri fel a magyar beszédet. Írd be a parancsot.
Prepoznavanje govora nije uključeno na telefonu. Upiši komandu.|Speech recognition is off on this phone. Type the command.|Die Spracherkennung ist auf diesem Telefon aus. Tippe den Befehl.|A beszédfelismerés ki van kapcsolva. Írd be a parancsot.
Prepoznavanje govora nije uspelo. Upiši komandu.|Speech recognition failed. Type the command.|Die Spracherkennung ist fehlgeschlagen. Tippe den Befehl.|A beszédfelismerés nem sikerült. Írd be a parancsot.
Pregledi i podsetnici|Briefs and reminders|Überblicke und Erinnerungen|Áttekintések és emlékeztetők
Tvoj pregled je spreman.|Your brief is ready.|Dein Überblick ist fertig.|Elkészült az áttekintésed.
Zakazano za {0}.|Planned for {0}.|Geplant für {0}.|Időpont: {0}.
Sutra: {0}|Tomorrow: {0}|Morgen: {0}|Holnap: {0}
Danas: {0}|Today: {0}|Heute: {0}|Ma: {0}
Još imaš vremena da se spremiš.|You still have time to prepare.|Du hast noch Zeit, dich vorzubereiten.|Még van időd felkészülni.
Ne zaboravi da se javiš.|Do not forget to get in touch.|Vergiss nicht, dich zu melden.|Ne felejts el jelentkezni.
Stigao je dan koji čekaš.|The day you were waiting for is here.|Der Tag, auf den du wartest, ist da.|Eljött a nap, amire vártál.
Poveži kalendar telefona|Connect the phone calendar|Telefonkalender verbinden|Telefon naptárának csatlakoztatása
Slobodan dan.|Free day.|Freier Tag.|Szabad nap.
Kasnije|Later|Später|Később
Probudi me sutra u 7|Wake me up tomorrow at 7|Weck mich morgen um 7|Ébressz holnap 7 órakor
Kakvo je vreme sutra|What is the weather tomorrow|Wie wird das Wetter morgen|Milyen idő lesz holnap
Dodaj sutra u 18h trening|Add training tomorrow at 18:00|Notiere morgen um 18 Uhr Training|Írd fel holnap 18 órakor edzés
Šta imam danas|What do I have today|Was habe ich heute|Mi a programom ma
Otvori YouTube|Open YouTube|Öffne YouTube|Nyisd meg a YouTube-ot
Nije uspelo. Pokušaj ponovo.|That did not work. Try again.|Das hat nicht geklappt. Versuch es noch einmal.|Nem sikerült. Próbáld újra.
Prestani da slušaš|Stop listening|Nicht mehr zuhören|Hallgatás leállítása
Govori|Speak|Sprechen|Beszélj
Slušam|Listening|Ich höre zu|Hallgatlak
Ili upiši komandu|Or type a command|Oder tippe einen Befehl|Vagy írj be egy parancsot
Komanda|Command|Befehl|Parancs
Pošalji|Send|Senden|Küldés
Navij|Set|Stellen|Beállítás
Prebaci na sutra|Move to tomorrow|Auf morgen verschieben|Áthelyezés holnapra
Sve obaveze|All to-dos|Alle Aufgaben|Minden teendő
Još ništa nije upisano.|Nothing here yet.|Noch nichts eingetragen.|Még nincs semmi.
Svi datumi|All dates|Alle Termine|Minden dátum
Sve vesti|All news|Alle Nachrichten|Minden hír
Vesti nisu učitane. Povuci nadole da pokušaš ponovo.|The news did not load. Pull down to try again.|Die Nachrichten wurden nicht geladen. Zieh nach unten, um es erneut zu versuchen.|A hírek nem töltődtek be. Húzd le az újrapróbáláshoz.
Učitavam vesti.|Loading the news.|Nachrichten werden geladen.|Hírek betöltése.
Tvoj dan|Your day|Dein Tag|A napod
Sutra te čeka|Your tomorrow|Das erwartet dich morgen|Ez vár holnap
Cela prognoza|Full forecast|Ganze Prognose|Teljes előrejelzés
Prognoza nije učitana.|The forecast did not load.|Die Prognose wurde nicht geladen.|Az előrejelzés nem töltődött be.
Učitavam prognozu.|Loading the forecast.|Prognose wird geladen.|Előrejelzés betöltése.
Ovo je proba sa izmišljenim podacima.|This is a demo with made-up data.|Das ist eine Demo mit erfundenen Daten.|Ez egy próba kitalált adatokkal.
Nema veze, prognoza je od {0}.|No connection, the forecast is from {0}.|Keine Verbindung, die Prognose ist von {0}.|Nincs kapcsolat, az előrejelzés ekkori: {0}.
Proveri internet.|Check your internet connection.|Prüfe deine Internetverbindung.|Ellenőrizd az internetet.
Pokušaj ponovo|Try again|Erneut versuchen|Próbáld újra
Nova stavka|New item|Neuer Eintrag|Új tétel
Dodaj: mleko, hleb i jaja|Add: milk, bread and eggs|Neu: Milch, Brot und Eier|Új: tej, kenyér és tojás
Sve je kupljeno.|Everything is bought.|Alles gekauft.|Minden megvan.
Spisak je prazan.|The list is empty.|Die Liste ist leer.|A lista üres.
Pošalji spisak|Share list|Liste senden|Lista küldése
Obriši kupljeno|Delete bought items|Gekauftes löschen|Megvettek törlése
Dodaj: rođendan Ane 12. marta|Add: Ana's birthday March 12|Neu: Geburtstag Ana 12. März|Új: Anna születésnapja március 12.
Dodaj rođendan, godišnjicu ili dan koji čekaš, na primer „odbrojavaj do 15. jula more".|Add a birthday, an anniversary or a day you look forward to, for example “countdown to July 15 seaside”.|Füge einen Geburtstag, einen Jahrestag oder einen Tag hinzu, auf den du dich freust, zum Beispiel „Countdown bis 15. Juli Meer“.|Adj hozzá születésnapot, évfordulót vagy egy várt napot, például „visszaszámlálás július 15. tenger”.
Uredi gradove|Edit cities|Städte bearbeiten|Városok szerkesztése
Prognoza nije učitana. Proveri internet.|The forecast did not load. Check your internet connection.|Die Prognose wurde nicht geladen. Prüfe deine Internetverbindung.|Az előrejelzés nem töltődött be. Ellenőrizd az internetet.
Prognoza je zastarela.|The forecast is out of date.|Die Prognose ist veraltet.|Az előrejelzés elavult.
Vetar|Wind|Wind|Szél
Vlažnost|Humidity|Feuchte|Pára
Kvalitet vazduha|Air quality|Luftqualität|Levegőminőség
Evropski indeks {0}|European index {0}|Europäischer Index {0}|Európai index: {0}
Evropski indeks {0}, u podne|European index {0}, at noon|Europäischer Index {0}, mittags|Európai index: {0}, délben
UV zračenje|UV index|UV-Strahlung|UV-sugárzás
Najviše {0} tokom dana|Up to {0} during the day|Bis zu {0} am Tag|Napközben legfeljebb {0}
Polen|Pollen|Pollen|Pollen
Do {0} zrna po m³|Up to {0} grains per m³|Bis zu {0} Pollen pro m³|Legfeljebb {0} szem/m³
{0}, {1}, najviše {2} stepeni|{0}, {1}, high of {2} degrees|{0}, {1}, höchstens {2} Grad|{0}, {1}, legfeljebb {2} fok
Narednih sati|Next hours|Nächste Stunden|A következő órák
Po satima|By hour|Stündlich|Óránként
Za danas|For today|Für heute|Mára
Za taj dan|For that day|Für diesen Tag|Aznapra
Izlazak sunca je u {0}, a zalazak u {1}.|Sunrise is at {0} and sunset at {1}.|Sonnenaufgang ist um {0}, Sonnenuntergang um {1}.|Napkelte: {0}, napnyugta: {1}.
Vazduh i sunce|Air and sun|Luft und Sonne|Levegő és nap
Podsetnik je zakazan za {0}.|The reminder is set for {0}.|Die Erinnerung ist für {0} gestellt.|Az emlékeztető ideje: {0}.
Podseti me u {0}: {1}|Remind me at {0}: {1}|Erinnere mich um {0}: {1}|Emlékeztess {0}: {1}
Ceo dan u jednom pogledu|Your whole day at a glance|Dein ganzer Tag auf einen Blick|Az egész napod egy pillantásra
Vreme, obaveze i vesti, ujutru, popodne i uveče. Radi odmah, bez naloga i bez podešavanja.|Weather, to-dos and news in the morning, afternoon and evening. Works right away, with no account and no setup.|Wetter, Aufgaben und Nachrichten am Morgen, Nachmittag und Abend. Funktioniert sofort, ohne Konto und ohne Einrichtung.|Időjárás, teendők és hírek reggel, délután és este. Azonnal működik, fiók és beállítás nélkül.
Kreni|Start|Los|Kezdés
Oblačno|Cloudy|Bewölkt|Felhős
Šta je važno za sutra?|What matters tomorrow?|Was ist morgen wichtig?|Mi a fontos holnap?
Šta mi je danas najvažnije?|What matters most today?|Was ist heute am wichtigsten?|Mi a legfontosabb ma?
Predloži mi plan za slobodno vreme|Suggest a plan for my free time|Schlag mir einen Plan für meine freie Zeit vor|Javasolj programot a szabadidőmre
Zapamtio sam: {0}|I will remember: {0}|Gemerkt: {0}|Megjegyeztem: {0}
Kako da se spremim za: {0}?|How do I get ready for: {0}?|Wie bereite ich mich vor auf: {0}?|Hogyan készüljek fel erre: {0}?
Proveri mejl adresu.|Check the email address.|Prüfe die E-Mail-Adresse.|Ellenőrizd az e-mail-címet.
Upiši lozinku.|Enter your password.|Gib dein Passwort ein.|Írd be a jelszavad.
Kod od 6 cifara|6-digit code|6-stelliger Code|6 jegyű kód
Upiši svih 6 cifara.|Enter all 6 digits.|Gib alle 6 Ziffern ein.|Írd be mind a 6 számjegyet.
Odjavi se|Sign out|Abmelden|Kijelentkezés
Prijava|Sign in|Anmelden|Bejelentkezés
iPhone ne dozvoljava aplikacijama da naviju alarm. Navij ga u aplikaciji Sat.|iPhone does not let apps set an alarm. Set it in the Clock app.|Das iPhone lässt Apps keinen Wecker stellen. Stell ihn in der Uhr-App.|Az iPhone nem engedi, hogy az appok ébresztőt állítsanak be. Állítsd be az Óra appban.
iPhone ne dozvoljava aplikacijama da otvore kalkulator.|iPhone does not let apps open the calculator.|Das iPhone lässt Apps den Rechner nicht öffnen.|Az iPhone nem engedi, hogy az appok megnyissák a számológépet.
Nazad|Back|Zurück|Vissza
Korak {0} od {1}|Step {0} of {1}|Schritt {0} von {1}|{0}. lépés, összesen {1}
Koji je tvoj mejl?|What is your email?|Wie ist deine E-Mail?|Mi az e-mail-címed?
Smisli lozinku|Choose a password|Wähle ein Passwort|Válassz jelszót
Upiši lozinku|Enter your password|Gib dein Passwort ein|Írd be a jelszavad
Potvrdi mejl|Confirm your email|Bestätige deine E-Mail|Erősítsd meg az e-mailt
Izaberi jezik|Choose a language|Wähle eine Sprache|Válassz nyelvet
Izaberi izgled|Choose a look|Wähle ein Aussehen|Válassz megjelenést
Napravi novi nalog|Create a new account|Neues Konto erstellen|Új fiók létrehozása
Na njega stiže link za potvrdu.|We send a confirmation link to it.|Dorthin schicken wir einen Bestätigungslink.|Ide küldjük a megerősítő linket.
Mejl sa kojim je nalog napravljen.|The email you created the account with.|Die E-Mail, mit der du das Konto erstellt hast.|Az e-mail-cím, amellyel a fiókot létrehoztad.
Sačekaj|Wait|Warte|Várj
Dalje|Next|Weiter|Tovább
Mejl je potvrđen|I confirmed my email|E-Mail ist bestätigt|Megerősítettem az e-mailt
Možeš da ga promeniš i kasnije, u podešavanjima.|You can change it later in settings.|Du kannst sie später in den Einstellungen ändern.|Később is módosíthatod a beállításokban.
Tema se menja odmah, pa vidiš kako izgleda.|The theme changes right away, so you can see how it looks.|Das Design ändert sich sofort, damit du siehst, wie es aussieht.|A téma azonnal változik, így látod, hogyan néz ki.
Bar {0} znakova.|At least {0} characters.|Mindestens {0} Zeichen.|Legalább {0} karakter.
Poslali smo link na {0}. Otvori ga na ovom telefonu, pa nastavi ovde. Ako već imaš nalog, samo se prijavi.|We sent a link to {0}. Open it on this phone, then continue here. If you already have an account, just sign in.|Wir haben einen Link an {0} geschickt. Öffne ihn auf diesem Handy und mach dann hier weiter. Wenn du schon ein Konto hast, melde dich einfach an.|Küldtünk egy linket ide: {0}. Nyisd meg ezen a telefonon, majd folytasd itt. Ha már van fiókod, csak jelentkezz be.
Još jedan korak|One more step|Noch ein Schritt|Még egy lépés
Nova lozinka|New password|Neues Passwort|Új jelszó
Nalog|Account|Konto|Fiók
Mejl|Email|E-Mail|E-mail
Lozinka|Password|Passwort|Jelszó
Napravi nalog|Create account|Konto erstellen|Fiók létrehozása
Prijavi se|Sign in|Anmelden|Bejelentkezés
Ako nalog postoji, stići će ti mejl sa linkom za novu lozinku.|If the account exists, you will get an email with a link for a new password.|Wenn das Konto existiert, bekommst du eine E-Mail mit einem Link für ein neues Passwort.|Ha a fiók létezik, kapsz egy e-mailt az új jelszó linkjével.
Zaboravljena lozinka|Forgot password|Passwort vergessen|Elfelejtett jelszó
Potvrdi|Confirm|Bestätigen|Megerősítés
Sačuvaj lozinku|Save password|Passwort speichern|Jelszó mentése
Lozinka je promenjena.|Your password was changed.|Das Passwort wurde geändert.|A jelszó megváltozott.
Prijava u dva koraka|Two-factor sign-in|Anmeldung in zwei Schritten|Kétlépcsős bejelentkezés
Uključena je. Posle lozinke upisuješ i kod iz aplikacije za kodove.|It is on. After your password you also enter a code from your authenticator app.|Sie ist an. Nach dem Passwort gibst du auch einen Code aus deiner Authenticator-App ein.|Be van kapcsolva. A jelszó után a hitelesítő alkalmazás kódját is beírod.
Prijava u dva koraka je isključena.|Two-factor sign-in is off.|Die Anmeldung in zwei Schritten ist aus.|A kétlépcsős bejelentkezés ki van kapcsolva.
Da, isključi|Yes, turn it off|Ja, ausschalten|Igen, kikapcsolom
Isključi|Turn off|Ausschalten|Kikapcsolás
1. Otvori aplikaciju za kodove, na primer Google Authenticator, i dodaj Pregled. 2. Upiši kod koji pokaže.|1. Open an authenticator app, such as Google Authenticator, and add Pregled. 2. Enter the code it shows.|1. Öffne eine Authenticator-App, zum Beispiel Google Authenticator, und füge Pregled hinzu. 2. Gib den angezeigten Code ein.|1. Nyiss meg egy hitelesítő alkalmazást, például a Google Authenticator appot, és add hozzá a Pregled appot. 2. Írd be a megjelenő kódot.
Dodaj u aplikaciju za kodove|Add to authenticator app|Zur Authenticator-App hinzufügen|Hozzáadás a hitelesítőhöz
Nema aplikacije za kodove. Instaliraj je, ili prepiši ključ.|There is no authenticator app. Install one, or type in the key.|Keine Authenticator-App gefunden. Installiere eine oder gib den Schlüssel ein.|Nincs hitelesítő alkalmazás. Telepíts egyet, vagy írd be a kulcsot.
Ključ je kopiran.|The key was copied.|Der Schlüssel wurde kopiert.|A kulcs a vágólapon van.
Kopiraj ključ|Copy key|Schlüssel kopieren|Kulcs másolása
Ili skeniraj ovaj kod drugim telefonom:|Or scan this code with another phone:|Oder scanne diesen Code mit einem anderen Telefon:|Vagy olvasd be ezt a kódot egy másik telefonnal:
Prijava u dva koraka je uključena.|Two-factor sign-in is on.|Die Anmeldung in zwei Schritten ist an.|A kétlépcsős bejelentkezés be van kapcsolva.
Uključi|Turn on|Einschalten|Bekapcsolás
Sačuvaj ključ na sigurnom mestu. Ako izgubiš telefon, bez njega ne možeš da se prijaviš.|Keep the key somewhere safe. If you lose your phone, you cannot sign in without it.|Bewahre den Schlüssel sicher auf. Wenn du dein Telefon verlierst, kannst du dich ohne ihn nicht anmelden.|Őrizd meg a kulcsot biztonságos helyen. Ha elveszíted a telefonod, nélküle nem tudsz bejelentkezni.
Pored lozinke traži i kod sa tvog telefona, pa ukradena lozinka nije dovoljna.|It asks for a code from your phone as well as your password, so a stolen password is not enough.|Neben dem Passwort wird auch ein Code von deinem Telefon verlangt, ein gestohlenes Passwort reicht also nicht.|A jelszó mellett a telefonod kódját is kéri, így egy ellopott jelszó nem elég.
Uključi prijavu u dva koraka|Turn on two-factor sign-in|Anmeldung in zwei Schritten einschalten|Kétlépcsős bejelentkezés bekapcsolása
Odjava i brisanje|Sign out and delete|Abmelden und löschen|Kijelentkezés és törlés
Nalog je obrisan.|The account was deleted.|Das Konto wurde gelöscht.|A fiók törölve.
Obriši zauvek|Delete for good|Endgültig löschen|Végleges törlés
Obriši nalog|Delete account|Konto löschen|Fiók törlése
Lozinka treba da ima bar {0} znakova.|The password needs at least {0} characters.|Das Passwort braucht mindestens {0} Zeichen.|A jelszó legalább {0} karakter legyen.
Upiši kod za {0} iz aplikacije za kodove.|Enter the code for {0} from your authenticator app.|Gib den Code für {0} aus deiner Authenticator-App ein.|Írd be a hitelesítő alkalmazás kódját ehhez: {0}.
Dodaj mleko i hleb na spisak|Add milk and bread to the list|Setze Milch und Brot auf die Liste|Tedd a tejet és a kenyeret a listára
Predloži mi|Suggest something|Schlag mir etwas vor|Javasolj valamit
Uključi lični AI, pa ti ovde sažme dan. Ne treba ti ključ.|Turn on your personal AI and it will sum up your day here. You do not need a key.|Schalte deine persönliche KI ein, dann fasst sie hier deinen Tag zusammen. Du brauchst keinen Schlüssel.|Kapcsold be a személyes AI-t, és itt összefoglalja a napod. Nem kell hozzá kulcs.
Uključi AI|Turn on AI|KI einschalten|AI bekapcsolása
Vreme, kalendar i obaveze za danas i sutra idu {0}, uz rezime, predloge i razgovore. Isključuješ to u kartici Asistent, pod Tvoj AI.|The weather, calendar and to-dos for today and tomorrow go to {0}, with the summary, suggestions and chats. You can turn this off on the Assistant tab, under Your AI.|Wetter, Kalender und Aufgaben für heute und morgen gehen an {0}, für Zusammenfassung, Vorschläge und Gespräche. Das schaltest du im Tab Assistent unter Deine KI aus.|A mai és holnapi időjárás, naptár és teendők ide kerülnek: {0}, az összefoglalóhoz, a javaslatokhoz és a beszélgetésekhez. Az Asszisztens lapon, A te AI-d alatt kapcsolhatod ki.
Mejl ili lozinka nisu tačni.|The email or password is wrong.|E-Mail oder Passwort ist falsch.|Hibás e-mail vagy jelszó.
Nalog sa tim mejlom već postoji. Prijavi se.|An account with that email already exists. Sign in.|Ein Konto mit dieser E-Mail gibt es schon. Melde dich an.|Ezzel az e-maillel már van fiók. Jelentkezz be.
Lozinka je preslaba. Uzmi dužu, sa slovima i brojevima.|The password is too weak. Use a longer one with letters and numbers.|Das Passwort ist zu schwach. Nimm ein längeres mit Buchstaben und Zahlen.|A jelszó túl gyenge. Válassz hosszabbat, betűkkel és számokkal.
Nova lozinka mora da bude drugačija od stare.|The new password must be different from the old one.|Das neue Passwort muss sich vom alten unterscheiden.|Az új jelszó nem egyezhet a régivel.
Kod nije tačan. Sačekaj novi, pa pokušaj ponovo.|The code is wrong. Wait for a new one and try again.|Der Code ist falsch. Warte auf einen neuen und versuche es noch einmal.|Hibás kód. Várd meg az újat, és próbáld újra.
Poslato je previše mejlova. Pokušaj ponovo za sat vremena.|Too many emails were sent. Try again in an hour.|Es wurden zu viele E-Mails verschickt. Versuche es in einer Stunde wieder.|Túl sok e-mail ment ki. Próbáld újra egy óra múlva.
Previše pokušaja. Sačekaj malo.|Too many attempts. Wait a little.|Zu viele Versuche. Warte kurz.|Túl sok próbálkozás. Várj egy kicsit.
Slanje mejlova na ovu adresu još nije podešeno.|Sending email to this address is not set up yet.|Der E-Mail-Versand an diese Adresse ist noch nicht eingerichtet.|Erre a címre még nincs beállítva az e-mail-küldés.
Novi nalozi su trenutno zatvoreni.|New accounts are closed for now.|Neue Konten sind gerade geschlossen.|Új fiók most nem hozható létre.
Link je istekao. Zatraži novi.|The link has expired. Request a new one.|Der Link ist abgelaufen. Fordere einen neuen an.|A link lejárt. Kérj újat.
Otvori link na telefonu na kom si ga zatražio.|Open the link on the phone you requested it from.|Öffne den Link auf dem Handy, auf dem du ihn angefordert hast.|A linket azon a telefonon nyisd meg, amelyiken kérted.
Nema veze sa serverom. Proveri internet.|Cannot reach the server. Check your internet.|Keine Verbindung zum Server. Prüfe dein Internet.|A szerver nem érhető el. Ellenőrizd az internetet.
Prvo potvrdi mejl. Poslali smo ti novi link.|Confirm your email first. We sent you a new link.|Bestätige zuerst deine E-Mail. Wir haben dir einen neuen Link geschickt.|Először erősítsd meg az e-mail-címed. Új linket küldtünk.
Prijavi se ponovo.|Sign in again.|Melde dich erneut an.|Jelentkezz be újra.
Prvo upiši kod za prijavu u dva koraka.|Enter your two-factor code first.|Gib zuerst den Code für die Anmeldung in zwei Schritten ein.|Először írd be a kétlépcsős bejelentkezés kódját.
AI je danas dostigao zajedničko ograničenje. Sutra ponovo radi.|The AI has reached its shared limit for today. It works again tomorrow.|Die KI hat ihr gemeinsames Tageslimit erreicht. Morgen geht es weiter.|Az AI elérte a mai közös korlátot. Holnap újra működik.
Pregled AI još nije uključen na serveru.|Pregled AI is not turned on at the server yet.|Pregled AI ist auf dem Server noch nicht eingeschaltet.|A Pregled AI még nincs bekapcsolva a szerveren.
AI ne može da odgovori na to. Pokušaj drugim rečima.|The AI cannot answer that. Try wording it differently.|Darauf kann die KI nicht antworten. Versuche es mit anderen Worten.|Erre az AI nem tud válaszolni. Próbáld más szavakkal.
Pitanje je predugačko.|The question is too long.|Die Frage ist zu lang.|Túl hosszú a kérdés.
AI je trenutno zauzet. Pokušaj ponovo za minut.|The AI is busy right now. Try again in a minute.|Die KI ist gerade ausgelastet. Versuche es in einer Minute wieder.|Az AI most foglalt. Próbáld újra egy perc múlva.
Pripremam AI na telefonu.|Preparing the AI on the phone.|Die KI auf dem Handy wird vorbereitet.|A telefon AI-jának előkészítése.
Uključi AI na telefonu|Turn on the phone's AI|KI auf dem Handy einschalten|A telefon AI-jának bekapcsolása
Tvoj AI|Your AI|Deine KI|A te AI-d
Što više zna o tebi, to su predlozi korisniji. Sve se čuva na ovom telefonu i ide samo AI-ju koji odgovara.|The more it knows about you, the better its suggestions. It is all kept on this phone and only goes to the AI that answers.|Je mehr sie über dich weiß, desto besser sind die Vorschläge. Alles bleibt auf diesem Telefon und geht nur an die KI, die antwortet.|Minél többet tud rólad, annál hasznosabbak a javaslatok. Minden ezen a telefonon marad, és csak a válaszoló AI kapja meg.
O tebi|About you|Über dich|Rólad
Čime se baviš, šta te zanima, šta treniraš i kakve savete voliš.|What you do, what interests you, which sports you do and what kind of advice you like.|Was du machst, was dich interessiert, welchen Sport du treibst und welche Tipps du magst.|Mivel foglalkozol, mi érdekel, mit sportolsz, és milyen tanácsokat szeretsz.
Šta pamti|What it remembers|Was sie sich merkt|Mire emlékszik
Na primer: utorkom treniram|For example: I train on Tuesdays|Zum Beispiel: Dienstags trainiere ich|Például: keddenként edzek
Šta sme|What it may do|Was sie darf|Mit tehet
Da zna moj dan|Know my day|Meinen Tag kennen|Ismerheti a napomat
AI na telefonu radi bez interneta, pa podaci ne napuštaju telefon.|The phone's AI works offline, so your data never leaves the phone.|Die KI auf dem Handy arbeitet offline, deine Daten verlassen das Handy also nicht.|A telefon AI-ja internet nélkül működik, így az adatok nem hagyják el a telefont.
Vreme, kalendar i obaveze za danas i sutra idu AI-ju uz pitanje. Pregled ih ne čuva na serveru.|The weather, calendar and to-dos for today and tomorrow go to the AI with your question. Pregled does not store them on the server.|Wetter, Kalender und Aufgaben für heute und morgen gehen mit deiner Frage an die KI. Pregled speichert sie nicht auf dem Server.|A mai és holnapi időjárás, naptár és teendők a kérdéseddel együtt az AI-hoz kerülnek. A Pregled nem tárolja őket a szerveren.
Da sam pravi predloge|Make suggestions on its own|Von selbst Vorschläge machen|Magától készíthet javaslatokat
Rezime dana, savet uz vreme, plan obaveza i vesti za tebe spremni su kad otvoriš karticu.|The day summary, weather tip, to-do plan and news for you are ready when you open the tab.|Tagesüberblick, Wettertipp, Aufgabenplan und Nachrichten für dich sind fertig, wenn du den Tab öffnest.|A napi összefoglaló, az időjárási tipp, a teendőterv és a neked való hírek készen várnak, amikor megnyitod a lapot.
Koji AI odgovara|Which AI answers|Welche KI antwortet|Melyik AI válaszol
Na telefonu|On this phone|Auf dem Handy|A telefonon
Moj računar|My computer|Mein Computer|A számítógépem
Pregled AI je uz nalog i ne traži ključ.|Pregled AI comes with an account and needs no key.|Pregled AI gehört zum Konto und braucht keinen Schlüssel.|A Pregled AI a fiókhoz jár, és nem kell hozzá kulcs.
Isključi AI na telefonu|Turn off the phone's AI|KI auf dem Handy ausschalten|A telefon AI-jának kikapcsolása
Tvoj telefon ima i svoj AI. Besplatan je i radi bez interneta, najbolje za kratka pitanja.|Your phone has its own AI too. It is free and works offline, best for short questions.|Dein Telefon hat auch eine eigene KI. Sie ist kostenlos und arbeitet offline, am besten für kurze Fragen.|A telefonodnak saját AI-ja is van. Ingyenes és internet nélkül működik, rövid kérdésekhez a legjobb.
Preuzimam: {0}%|Downloading: {0}%|Wird geladen: {0}%|Letöltés: {0}%
Prijavi se za Pregled AI|Sign in for Pregled AI|Für Pregled AI anmelden|Jelentkezz be a Pregled AI-hoz
Šta zna o tebi i šta sme|What it knows about you and may do|Was sie über dich weiß und darf|Mit tud rólad, és mit tehet
Otvori Etcode|Open Etcode|Etcode öffnen|Etcode megnyitása
Pitaj bilo šta|Ask anything|Frag irgendetwas|Kérdezz bármit
Uključi lični AI|Turn on your personal AI|Persönliche KI einschalten|Személyes AI bekapcsolása
Komande rade i bez njega. Sa njim možeš da pitaš bilo šta, a predlozi se prave prema tvom danu. Ne treba ti nikakav ključ.|Commands work without it. With it you can ask anything and get suggestions based on your day. You do not need any key.|Befehle funktionieren auch ohne sie. Mit ihr kannst du alles fragen und bekommst Vorschläge zu deinem Tag. Du brauchst keinen Schlüssel.|A parancsok nélküle is működnek. Vele bármit kérdezhetsz, és a napodhoz illő javaslatokat kapsz. Nem kell hozzá kulcs.
Da te bolje upozna|Help it get to know you|Damit sie dich besser kennenlernt|Hogy jobban megismerjen
Dozvoli da zna vreme, kalendar i obaveze, i reci mu nešto o sebi.|Let it know your weather, calendar and to-dos, and tell it something about yourself.|Lass sie Wetter, Kalender und Aufgaben kennen und erzähl ihr etwas über dich.|Engedd, hogy lássa az időjárást, a naptárat és a teendőket, és mesélj neki magadról.
Podesi|Set up|Einrichten|Beállítás
AI može da pogreši. Važne stvari proveri.|AI can make mistakes. Check anything important.|KI kann Fehler machen. Prüfe wichtige Dinge.|Az AI tévedhet. A fontos dolgokat ellenőrizd.
AI za kod i projekte|AI for code and projects|KI für Code und Projekte|AI kódhoz és projektekhez
Za tebe|For you|Für dich|Neked
Predlog plana|Suggested plan|Planvorschlag|Tervjavaslat
Sopstvena boja|Custom color|Eigene Farbe|Saját szín
Jačina boje|Color strength|Farbstärke|A szín erőssége
Nijansa|Hue|Farbton|Színárnyalat
Kod boje|Color code|Farbcode|Színkód
Prevuci prstom ili upiši kod.|Drag, or type a code.|Ziehen oder Code eingeben.|Húzd az ujjad, vagy írj be kódot.
Ovaj plan trenutno ne može da se promeni u aplikaciji.|This plan can't be changed in the app right now.|Dieser Tarif lässt sich gerade nicht in der App ändern.|Ez a csomag most nem módosítható az alkalmazásban.
Probni period: izaberi bilo koji plan, besplatno. Promena važi odmah.|Test period: choose any plan for free. The change takes effect at once.|Testphase: Wähle kostenlos einen beliebigen Tarif. Die Änderung gilt sofort.|Tesztidőszak: válassz ingyen bármelyik csomagot. A váltás azonnal érvényes.
Probni period: kad se prijaviš, možeš da izabereš bilo koji plan, besplatno.|Test period: once you sign in, you can choose any plan for free.|Testphase: Nach der Anmeldung kannst du kostenlos jeden Tarif wählen.|Tesztidőszak: bejelentkezés után ingyen bármelyik csomagot választhatod.
Pređi na {0}|Switch to {0}|Zu {0} wechseln|Váltás erre: {0}
Šta još treba da stane u nedelju? Može i prazno.|What else has to fit into the week? You can leave this empty.|Was muss noch in die Woche passen? Kann leer bleiben.|Mi férjen még bele a hétbe? Üresen is hagyhatod.
Na primer: poruka komšiji da u subotu imam goste|For example: a message to my neighbour that I have guests on Saturday|Zum Beispiel: eine Nachricht an den Nachbarn, dass ich am Samstag Gäste habe|Például: üzenet a szomszédnak, hogy szombaton vendégeim lesznek
Nalepi tekst|Paste the text|Text einfügen|Illeszd be a szöveget
Upiši tekst.|Enter some text.|Gib einen Text ein.|Írj be szöveget.
AI alati|AI tools|KI-Werkzeuge|AI-eszközök
Isplaniraj nedelju|Plan my week|Woche planen|Heti terv
Tvoje želje|Your wishes|Deine Wünsche|Kívánságaid
Šta da napišem|What should I write|Was soll ich schreiben|Mit írjak
Tekst|Text|Text|Szöveg
AI dobija tvoje obaveze, kalendar i vreme za narednih sedam dana.|The AI gets your to-dos, calendar and weather for the next seven days.|Die KI bekommt deine Aufgaben, den Kalender und das Wetter für die nächsten sieben Tage.|Az AI megkapja a következő hét nap teendőit, naptárát és időjárását.
Isplaniraj|Plan it|Planen|Tervezd meg
Napiši|Write|Schreiben|Írás
Sažmi|Summarize|Zusammenfassen|Összefoglalás
Prevedi|Translate|Übersetzen|Fordítás
Kopirano|Copied|Kopiert|Másolva
Kopiraj|Copy|Kopieren|Másolás
Podeli|Share|Teilen|Megosztás
Uz nalog dobijaš Pregled AI, bez ikakvog ključa, i beleške koje su samo tvoje. Obaveze, datumi i razgovori ostaju na ovom telefonu.|With an account you get Pregled AI without any key, and notes that are only yours. To-dos, dates and conversations stay on this phone.|Mit einem Konto bekommst du Pregled AI ohne Schlüssel und Notizen, die nur dir gehören. Aufgaben, Termine und Gespräche bleiben auf diesem Handy.|A fiókkal kulcs nélkül kapod a Pregled AI-t, és a jegyzeteid csak a tieid. A teendők, dátumok és beszélgetések ezen a telefonon maradnak.
Nastavi uz Google|Continue with Google|Weiter mit Google|Folytatás Google-lal
Nastavi uz Apple|Continue with Apple|Weiter mit Apple|Folytatás Apple-lel
Nalog je za starije od 18 godina. Ako ga napraviš, prihvataš politiku privatnosti.|The account is for people over 18. By creating it you accept the privacy policy.|Das Konto ist für Personen über 18. Mit dem Anlegen akzeptierst du die Datenschutzerklärung.|A fiók 18 éven felülieknek szól. A létrehozásával elfogadod az adatvédelmi szabályzatot.
Jezik i izgled|Language and look|Sprache und Aussehen|Nyelv és megjelenés
Politika privatnosti|Privacy policy|Datenschutzerklärung|Adatvédelmi szabályzat
Prognoza je za: {0}|The forecast is for: {0}|Die Vorhersage gilt für: {0}|Az előrejelzés helye: {0}
Ako si negde drugde, Pregled može sam da nađe tvoj grad ili da ga izabereš.|If you are somewhere else, Pregled can find your city, or you can pick it.|Wenn du woanders bist, kann Pregled deine Stadt finden, oder du wählst sie aus.|Ha máshol vagy, a Pregled megkeresi a városodat, vagy te is kiválaszthatod.
Izaberi grad|Pick a city|Stadt wählen|Város választása
Tu sam|I am here|Ich bin hier|Itt vagyok
Bez obaveštenja podsetnici ne stižu. Uključi ih kad hoćeš u podešavanjima.|Without notifications, reminders do not arrive. Turn them on any time in the settings.|Ohne Benachrichtigungen kommen keine Erinnerungen an. Du kannst sie jederzeit in den Einstellungen einschalten.|Értesítések nélkül nem érkeznek emlékeztetők. A beállításokban bármikor bekapcsolhatod őket.
Nešto je puklo|Something broke|Etwas ist schiefgelaufen|Valami elromlott
Ovaj ekran nije mogao da se prikaže. Obaveze i ostalo što si upisao su i dalje na telefonu.|This screen could not be shown. Your to-dos and everything else you entered are still on the phone.|Dieser Bildschirm konnte nicht angezeigt werden. Deine Aufgaben und alles andere, was du eingetragen hast, sind weiterhin auf dem Handy.|Ezt a képernyőt nem sikerült megjeleníteni. A teendőid és minden más, amit beírtál, továbbra is a telefonon van.
Šalji prijave grešaka|Send error reports|Fehlerberichte senden|Hibajelentések küldése
Samo opis greške, verzija aplikacije i model telefona. Bez tvojih podataka.|Only the error description, the app version and the phone model. None of your data.|Nur die Fehlerbeschreibung, die App-Version und das Handymodell. Keine deiner Daten.|Csak a hiba leírása, az alkalmazás verziója és a telefon típusa. Az adataid nélkül.
Uslovi korišćenja|Terms of use|Nutzungsbedingungen|Felhasználási feltételek
Nalog je za starije od 18 godina. Ako ga napraviš, prihvataš uslove korišćenja i politiku privatnosti.|The account is for people over 18. By creating it you accept the terms of use and the privacy policy.|Das Konto ist für Personen über 18. Mit dem Anlegen akzeptierst du die Nutzungsbedingungen und die Datenschutzerklärung.|A fiók 18 éven felülieknek szól. A létrehozásával elfogadod a felhasználási feltételeket és az adatvédelmi szabályzatot.
Iznos mora da bude veći od nule, bez minusa.|The amount must be above zero, without a minus.|Der Betrag muss über null sein, ohne Minus.|Az összeg nullánál nagyobb legyen, mínusz nélkül.
Taj datum ne postoji. Proveri dan i mesec.|That date does not exist. Check the day and month.|Dieses Datum gibt es nicht. Prüfe Tag und Monat.|Ilyen dátum nincs. Ellenőrizd a napot és a hónapot.
Planovi|Plans|Tarife|Csomagok
Nalog, beleške o tebi, klijenti, plan i usklađeni spiskovi se brišu sa servera zauvek. Obaveze i datumi na telefonu ostaju.|Your account, notes about you, clients, plan and synced lists are deleted from the server forever. To-dos and dates on your phone stay.|Dein Konto, Notizen über dich, Kunden, Tarif und abgeglichene Listen werden für immer vom Server gelöscht. Aufgaben und Termine auf dem Handy bleiben.|A fiókod, a rólad szóló jegyzetek, az ügyfelek, a csomag és a szinkronizált listák végleg törlődnek a szerverről. A telefonon lévő teendők és dátumok megmaradnak.
Isto na svim telefonima|The same on all your phones|Auf allen Handys gleich|Ugyanaz minden telefonodon
Uskladi spiskove|Sync my lists|Listen abgleichen|Listák szinkronizálása
Obaveze, datumi, kupovina, navike, računi i ljudi se čuvaju i na serveru, uz tvoj nalog, pa su isti na svakom telefonu na kom ovo uključiš. Razgovori, zdravlje i tekst poruka ostaju samo na telefonu.|To-dos, dates, shopping, habits, bills and people are also kept on the server with your account, so they match on every phone where you turn this on. Conversations, health and message texts stay only on the phone.|Aufgaben, Termine, Einkauf, Gewohnheiten, Rechnungen und Menschen werden auch auf dem Server bei deinem Konto gespeichert und sind auf jedem Handy gleich, auf dem du das einschaltest. Gespräche, Gesundheit und Nachrichtentexte bleiben nur auf dem Handy.|A teendők, dátumok, bevásárlás, szokások, számlák és emberek a szerveren is tárolódnak a fiókodhoz, így minden telefonon egyeznek, ahol ezt bekapcsolod. A beszélgetések, az egészségadatok és az üzenetek szövege csak a telefonon marad.
Usklađeno u {0}.|Synced at {0}.|Abgeglichen um {0}.|Szinkronizálva: {0}.
Usklađujem.|Syncing.|Wird abgeglichen.|Szinkronizálás.
Kopija na serveru je obrisana.|The copy on the server is deleted.|Die Kopie auf dem Server ist gelöscht.|A szerveren lévő másolat törölve.
Spiskovi na telefonima ostaju. Usklađivanje se isključuje na ovom telefonu, a na drugima ga isključi sam.|Lists on your phones stay. Syncing turns off on this phone. On your other phones, turn it off yourself.|Die Listen auf den Handys bleiben. Der Abgleich wird auf diesem Handy ausgeschaltet. Auf den anderen schalte ihn selbst aus.|A telefonokon lévő listák megmaradnak. Ezen a telefonon kikapcsol a szinkronizálás, a többin kapcsold ki te.
Obriši sa servera|Delete from server|Vom Server löschen|Törlés a szerverről
Obriši kopiju sa servera|Delete the copy on the server|Kopie auf dem Server löschen|Szerveren lévő másolat törlése
Plan {0}|{0} plan|Tarif {0}|{0} csomag
Za ovo treba Business plan.|This needs the Business plan.|Dafür brauchst du den Tarif Business.|Ehhez Business csomag kell.
Za ovo treba plan Pro ili Business.|This needs the Pro or Business plan.|Dafür brauchst du den Tarif Pro oder Business.|Ehhez Pro vagy Business csomag kell.
Dostigao si najveći broj. Obriši nešto staro.|You have reached the limit. Delete something old.|Die Höchstzahl ist erreicht. Lösche etwas Altes.|Elérted a határt. Törölj valami régit.
Nije sačuvano. Proveri polja i pokušaj ponovo.|Not saved. Check the fields and try again.|Nicht gespeichert. Prüfe die Felder und versuche es noch einmal.|Nem sikerült menteni. Ellenőrizd a mezőket, és próbáld újra.
Potrošio si današnja AI pitanja. Sutra ih ponovo ima, a Pro i Business plan imaju više.|You have used today's AI questions. There are more tomorrow, and the Pro and Business plans have more.|Deine KI-Fragen für heute sind aufgebraucht. Morgen gibt es neue, und Pro und Business haben mehr.|A mai AI-kérdéseid elfogytak. Holnap újra lesz, a Pro és Business csomagban pedig több van.
To nije u tvom planu. Pogledaj Planovi u podešavanjima.|That is not in your plan. See Plans in the settings.|Das ist nicht in deinem Tarif. Sieh unter Tarife in den Einstellungen nach.|Ez nincs benne a csomagodban. Nézd meg a Csomagok részt a beállításokban.
Prijava preko {0} još nije uključena. Za sada koristi mejl.|Sign-in with {0} is not on yet. Use email for now.|Die Anmeldung mit {0} ist noch nicht aktiv. Nutze vorerst die E-Mail.|A(z) {0} bejelentkezés még nincs bekapcsolva. Egyelőre használj e-mailt.
Što više zna o tebi, to su predlozi korisniji. Beleške su uz tvoj nalog, drugi korisnici ih ne vide, i idu AI-ju koji odgovara.|The more it knows about you, the more useful its suggestions. The notes belong to your account, other users cannot see them, and they go to the AI that answers.|Je mehr sie über dich weiß, desto nützlicher sind die Vorschläge. Die Notizen gehören zu deinem Konto, andere Nutzer sehen sie nicht, und sie gehen an die KI, die antwortet.|Minél többet tud rólad, annál hasznosabbak a javaslatok. A jegyzetek a fiókodhoz tartoznak, más felhasználók nem látják, és a válaszoló AI kapja meg őket.
Pošta nije pročitana. Pokušaj ponovo.|Your mail was not read. Try again.|Die Post wurde nicht gelesen. Versuche es noch einmal.|A leveleket nem sikerült beolvasni. Próbáld újra.
Server za poštu nije prihvatio mejl ili lozinku. Proveri da je to lozinka za aplikacije.|The mail server did not accept the email or password. Check that it is an app password.|Der Mailserver hat E-Mail oder Passwort nicht akzeptiert. Prüfe, ob es ein App-Passwort ist.|A levelezőszerver nem fogadta el az e-mailt vagy a jelszót. Ellenőrizd, hogy alkalmazásjelszó-e.
Server za poštu se ne javlja. Proveri internet i ime servera.|The mail server does not answer. Check the internet and the server name.|Der Mailserver antwortet nicht. Prüfe das Internet und den Servernamen.|A levelezőszerver nem válaszol. Ellenőrizd az internetet és a szerver nevét.
Server za poštu je odgovorio neočekivano.|The mail server sent an unexpected answer.|Der Mailserver hat unerwartet geantwortet.|A levelezőszerver váratlan választ adott.
Proveri ime servera, na primer imap.firma.rs.|Check the server name, for example imap.company.com.|Prüfe den Servernamen, zum Beispiel imap.firma.de.|Ellenőrizd a szerver nevét, például imap.ceg.hu.
Poslovna pošta|Work email|Geschäftliche E-Mail|Céges e-mail
Novih mejlova: {0}|New emails: {0}|Neue E-Mails: {0}|Új levelek: {0}
Nema aplikacije za to na telefonu.|There is no app for that on the phone.|Dafür gibt es keine App auf dem Handy.|Nincs hozzá alkalmazás a telefonon.
Pozovi|Call|Anrufen|Hívás
Upiši naziv firme.|Enter the business name.|Gib den Firmennamen ein.|Írd be a cég nevét.
Firma|Business|Firma|Cég
Nova firma|New business|Neue Firma|Új cég
Naziv firme|Business name|Firmenname|Cég neve
Telefon|Phone|Telefon|Telefon
Valuta|Currency|Währung|Pénznem
Obriši firmu|Delete business|Firma löschen|Cég törlése
Upiši ime klijenta.|Enter the client's name.|Gib den Namen des Kunden ein.|Írd be az ügyfél nevét.
Klijent|Client|Kunde|Ügyfél
Klijenti|Clients|Kunden|Ügyfelek
Novi klijent|New client|Neuer Kunde|Új ügyfél
Ime klijenta|Client name|Name des Kunden|Ügyfél neve
Adresa|Address|Adresse|Cím
Beleška|Note|Notiz|Jegyzet
Novi upit|New inquiry|Neue Anfrage|Új érdeklődés
Upiti|Inquiries|Anfragen|Érdeklődések
Obriši klijenta|Delete client|Kunden löschen|Ügyfél törlése
Upit|Inquiry|Anfrage|Érdeklődés
Upiši šta klijent traži.|Enter what the client wants.|Gib ein, was der Kunde möchte.|Írd be, mit kér az ügyfél.
Iznos upiši samo brojem.|Enter the amount as a number only.|Gib den Betrag nur als Zahl ein.|Az összeget csak számmal írd be.
Šta traži|What they want|Was gewünscht wird|Mit kér
Na primer: krečenje stana od 60 m²|For example: painting a 60 m² flat|Zum Beispiel: eine Wohnung mit 60 m² streichen|Például: 60 m²-es lakás festése
Može i kasnije|You can add it later|Geht auch später|Később is ráér
Odakle je stigao|Where it came from|Woher sie kam|Honnan jött
Poruka klijenta|Client's message|Nachricht des Kunden|Az ügyfél üzenete
Ovaj upit više ne postoji.|This inquiry no longer exists.|Diese Anfrage gibt es nicht mehr.|Ez az érdeklődés már nem létezik.
Za tri dana|In three days|In drei Tagen|Három nap múlva
Za nedelju dana|In a week|In einer Woche|Egy hét múlva
Za mesec dana|In a month|In einem Monat|Egy hónap múlva
Dokle je stiglo|Where it stands|Aktueller Stand|Hol tart
Zašto je izgubljen|Why it was lost|Warum verloren|Miért veszett el
Na primer: preskupo|For example: too expensive|Zum Beispiel: zu teuer|Például: túl drága
Podsetnik|Reminder|Erinnerung|Emlékeztető
Tog dana upit izlazi na vrh spiska za danas.|On that day the inquiry moves to the top of today's list.|An dem Tag steht die Anfrage oben auf der Liste für heute.|Aznap az érdeklődés a mai lista elejére kerül.
Šta treba|What to do|Was zu tun ist|Teendő
Na primer: pitaj da li je odlučio|For example: ask if they have decided|Zum Beispiel: nach der Entscheidung fragen|Például: kérdezd meg, döntött-e
Skloni|Remove|Entfernen|Eltávolítás
Beleške|Notes|Notizen|Jegyzetek
Nova beleška|New note|Neue Notiz|Új jegyzet
Na primer: traži ponudu do petka|For example: wants an offer by Friday|Zum Beispiel: möchte bis Freitag ein Angebot|Például: péntekig kér ajánlatot
Obriši upit|Delete inquiry|Anfrage löschen|Érdeklődés törlése
Brišu se i beleške uz njega.|Its notes are deleted too.|Auch die Notizen dazu werden gelöscht.|A hozzá tartozó jegyzetek is törlődnek.
Dodaj kao upit|Add as inquiry|Als Anfrage anlegen|Felvétel érdeklődésként
Odgovor|Reply|Antwort|Válasz
Šta želiš da kažeš|What you want to say|Was du sagen möchtest|Mit szeretnél mondani
Na primer: mogu u petak u 10|For example: Friday at 10 works for me|Zum Beispiel: Freitag um 10 passt mir|Például: pénteken 10-kor jó
Predloži odgovor|Suggest a reply|Antwort vorschlagen|Válasz javaslata
Predlog, slobodno ga izmeni|Suggestion, change it as you like|Vorschlag, ändere ihn gern|Javaslat, nyugodtan módosítsd
Otvori u mejlu|Open in email|In E-Mail öffnen|Megnyitás e-mailben
Pregled ne šalje mejlove. Ti ga pošalješ iz svoje aplikacije za poštu.|Pregled does not send emails. You send it from your own mail app.|Pregled verschickt keine E-Mails. Du sendest sie aus deiner Mail-App.|A Pregled nem küld leveleket. Te küldöd el a saját levelezőappodból.
Početak mejla|Start of the email|Anfang der E-Mail|A levél eleje
Telefon na 15 minuta proveri novu poštu, a AI ti kaže ko šta traži. Pregled samo čita: ništa ne briše, ne šalje i ne označava kao pročitano.|Your phone checks for new mail about every 15 minutes, and the AI tells you who wants what. Pregled only reads: it deletes nothing, sends nothing and marks nothing as read.|Dein Handy prüft etwa alle 15 Minuten auf neue Post, und die KI sagt dir, wer was möchte. Pregled liest nur: Es löscht, sendet und markiert nichts als gelesen.|A telefon nagyjából 15 percenként megnézi az új leveleket, az AI pedig elmondja, ki mit kér. A Pregled csak olvas: nem töröl, nem küld, és semmit nem jelöl olvasottnak.
Microsoft ne dozvoljava ovu vrstu prijave za Outlook i Hotmail. Možeš da preusmeriš tu poštu na Gmail, pa povežeš njega.|Microsoft does not allow this kind of sign-in for Outlook and Hotmail. You can forward that mail to Gmail and connect that instead.|Microsoft erlaubt diese Art der Anmeldung für Outlook und Hotmail nicht. Du kannst die Post an Gmail weiterleiten und das verbinden.|A Microsoft nem engedi ezt a bejelentkezést az Outlooknál és a Hotmailnél. Átirányíthatod a leveleket Gmailre, és azt kötheted be.
Treba ti lozinka za aplikacije, ne obična lozinka. Napravi je u podešavanjima naloga, uz uključenu prijavu u dva koraka.|You need an app password, not your normal password. Create it in the account settings, with two-step sign-in turned on.|Du brauchst ein App-Passwort, nicht dein normales Passwort. Erstelle es in den Kontoeinstellungen bei aktivierter Anmeldung in zwei Schritten.|Alkalmazásjelszó kell, nem a rendes jelszavad. A fiók beállításaiban hozhatod létre, bekapcsolt kétlépcsős bejelentkezéssel.
Otvori podešavanja naloga|Open account settings|Kontoeinstellungen öffnen|Fiókbeállítások megnyitása
Server za poštu (IMAP)|Mail server (IMAP)|Mailserver (IMAP)|Levelezőszerver (IMAP)
Lozinka za aplikacije|App password|App-Passwort|Alkalmazásjelszó
Lozinka za poštu|Mail password|E-Mail-Passwort|Levelezés jelszava
Poveži poštu|Connect mail|E-Mail verbinden|Levelezés bekötése
Lozinka ostaje samo na ovom telefonu, šifrovana, i ide samo tvom serveru za poštu. Pošiljalac, naslov i početak novog mejla idu AI-ju da ga sažme. Naš server ih ne čuva.|The password stays only on this phone, encrypted, and goes only to your mail server. The sender, subject and start of a new email go to the AI to be summarized. Our server does not store them.|Das Passwort bleibt verschlüsselt nur auf diesem Handy und geht nur an deinen Mailserver. Absender, Betreff und Anfang einer neuen E-Mail gehen zum Zusammenfassen an die KI. Unser Server speichert sie nicht.|A jelszó titkosítva csak ezen a telefonon marad, és csak a levelezőszerveredhez jut el. Az új levél feladóját, tárgyát és elejét az AI kapja meg összefoglalásra. A szerverünk nem tárolja őket.
Iznos, {0}|Amount, {0}|Betrag, {0}|Összeg, {0}
Privatnost|Privacy|Datenschutz|Adatvédelem
Koji podaci idu gde|Which data goes where|Welche Daten wohin gehen|Milyen adat hová kerül
Pitanja i zahtevi|Questions and requests|Fragen und Anträge|Kérdések és kérések
Nov|New|Neu|Új
Javljeno|Contacted|Kontaktiert|Felhívva
Ponuda|Quoted|Angebot|Ajánlat
Dogovor|Negotiating|Verhandlung|Egyeztetés
Dobijen|Won|Gewonnen|Megnyert
Izgubljen|Lost|Verloren|Elveszett
Preporuka|Referral|Empfehlung|Ajánlás
Sajt|Website|Website|Weboldal
Drugo|Other|Andere|Egyéb
manje od sata|less than an hour|weniger als eine Stunde|kevesebb mint egy órája
1 dan|1 day|1 Tag|1 napja
{0} h|{0} h|{0} Std.|{0} órája
{0} dana|{0} days|{0} Tage|{0} napja
Pregled dana i lični AI.|Your day at a glance and a personal AI.|Dein Tag auf einen Blick und eine persönliche KI.|A napod egy pillantásra és személyes AI.
Vreme, obaveze, datumi, vesti i widgeti|Weather, to-dos, dates, news and widgets|Wetter, Aufgaben, Termine, Nachrichten und Widgets|Időjárás, teendők, dátumok, hírek és widgetek
Beleške o tebi, samo za tvoj nalog|Notes about you, only for your account|Notizen über dich, nur für dein Konto|Rólad szóló jegyzetek, csak a fiókodhoz
Sve iz plana Free|Everything in Free|Alles aus Free|Minden, ami a Free csomagban van
Jači AI model i duži odgovori|A stronger AI model and longer answers|Ein stärkeres KI-Modell und längere Antworten|Erősebb AI-modell és hosszabb válaszok
Etcode, AI za kod i projekte|Etcode, AI for code and projects|Etcode, KI für Code und Projekte|Etcode, AI kódhoz és projektekhez
Za one koji vode firmu.|For people who run a business.|Für alle, die eine Firma führen.|Azoknak, akik céget vezetnek.
Sve iz plana Pro|Everything in Pro|Alles aus Pro|Minden, ami a Pro csomagban van
Firme, klijenti i upiti, sa podsetnicima kome da se javiš|Businesses, clients and inquiries, with reminders of who to contact|Firmen, Kunden und Anfragen, mit Erinnerungen, bei wem du dich melden sollst|Cégek, ügyfelek és érdeklődések, emlékeztetővel, kit keress
Mejl: AI sam pročita nove mejlove i javi ti šta je važno|Email: the AI reads new emails by itself and tells you what matters|E-Mail: Die KI liest neue Nachrichten von selbst und meldet, was wichtig ist|E-mail: az AI magától elolvassa az új leveleket, és szól, mi fontos
Poslovna pošta: mejlovi klijenata postaju upiti, a AI predloži odgovor|Work email: client emails become inquiries, and the AI suggests a reply|Geschäftliche E-Mail: Kundenmails werden zu Anfragen, und die KI schlägt eine Antwort vor|Céges e-mail: az ügyfelek leveleiből megkeresés lesz, és az AI választ javasol
Tvoj plan|Your plan|Dein Tarif|A te csomagod
Kupovina još nije otvorena. Kad bude, plan će važiti za tvoj nalog.|You can't buy a plan yet. When you can, it will belong to your account.|Der Kauf ist noch nicht möglich. Danach gilt der Tarif für dein Konto.|Még nem lehet vásárolni. Ha elindul, a csomag a fiókodhoz fog tartozni.
{0} poruka asistentu dnevno|{0} assistant messages a day|{0} Nachrichten an den Assistenten pro Tag|Napi {0} üzenet az asszisztensnek
{0} AI predloga dnevno|{0} AI suggestions a day|{0} KI-Vorschläge pro Tag|Napi {0} AI-javaslat
{0} poruka asistentu i {1} AI predloga dnevno|{0} assistant messages and {1} AI suggestions a day|{0} Nachrichten an den Assistenten und {1} KI-Vorschläge pro Tag|Napi {0} üzenet az asszisztensnek és {1} AI-javaslat
AI alati {0} puta dnevno|AI tools {0} times a day|KI-Werkzeuge {0}-mal pro Tag|AI-eszközök napi {0} alkalommal
AI za kod i projekte, uz plan Pro|AI for code and projects, with the Pro plan|KI für Code und Projekte, im Tarif Pro|AI kódhoz és projektekhez, a Pro csomagban
Preostalo danas: {0}|Left today: {0}|Heute noch übrig: {0}|Ma még maradt: {0}
Posao|Work|Arbeit|Munka
Pošta|Mail|Post|Levelek
Sve firme|All businesses|Alle Firmen|Minden cég
Dodaj firmu|Add business|Firma hinzufügen|Cég hozzáadása
Podaci nisu učitani.|The data was not loaded.|Die Daten wurden nicht geladen.|Az adatok nem töltődtek be.
Dodaj svoju firmu|Add your business|Füge deine Firma hinzu|Add hozzá a cégedet
Posle toga upisuješ klijente i upite, a Pregled te podseti kome da se javiš. Možeš da vodiš i više firmi.|Then you enter clients and inquiries, and Pregled reminds you who to contact. You can run more than one business.|Danach trägst du Kunden und Anfragen ein, und Pregled erinnert dich, bei wem du dich melden sollst. Du kannst auch mehrere Firmen führen.|Utána felveheted az ügyfeleket és érdeklődéseket, a Pregled pedig emlékeztet, kit keress. Több céget is vezethetsz.
Na tebe čeka|Waiting for you|Wartet auf dich|Rád vár
Svima si se javio.|You have answered everyone.|Du hast allen geantwortet.|Mindenkinek válaszoltál.
Važna pošta|Important mail|Wichtige Post|Fontos levelek
Sva pošta|All mail|Alle Post|Összes levél
Vrednost poslova|Value of jobs|Wert der Aufträge|Munkák értéke
Otvoreni|Open|Offen|Nyitott
Dobijeni za 30 dana|Won in 30 days|Gewonnen in 30 Tagen|30 nap alatt megnyert
Ovde još nema upita.|No inquiries here yet.|Hier gibt es noch keine Anfragen.|Itt még nincs érdeklődés.
Traži po imenu, mejlu ili telefonu|Search by name, email or phone|Nach Name, E-Mail oder Telefon suchen|Keresés név, e-mail vagy telefon szerint
Traži klijenta|Search clients|Kunden suchen|Ügyfél keresése
Nema klijenta sa tim podacima.|No client matches that.|Kein Kunde passt dazu.|Nincs ilyen ügyfél.
Još nema klijenata.|No clients yet.|Noch keine Kunden.|Még nincsenek ügyfelek.
Poveži poslovni mejl|Connect your work email|Verbinde deine geschäftliche E-Mail|Kösd be a céges e-mailedet
AI sam čita nove mejlove i javi ti ko šta traži i do kada.|The AI reads new emails by itself and tells you who wants what and by when.|Die KI liest neue E-Mails von selbst und meldet, wer was bis wann möchte.|Az AI magától olvassa az új leveleket, és szól, ki mit kér és mikorra.
Pošta radi samo u instaliranoj aplikaciji na Androidu.|Mail works only in the installed Android app.|E-Mail funktioniert nur in der installierten Android-App.|A levelezés csak a telepített androidos alkalmazásban működik.
Čitam poštu|Reading mail|Post wird gelesen|Levelek olvasása
Nema novih mejlova.|No new emails.|Keine neuen E-Mails.|Nincs új levél.
Lozinka i sažeci se brišu sa telefona. Mejlovi u sandučetu ostaju.|The password and summaries are deleted from the phone. The emails in your mailbox stay.|Passwort und Zusammenfassungen werden vom Handy gelöscht. Die E-Mails im Postfach bleiben.|A jelszó és az összefoglalók törlődnek a telefonról. A postafiókban lévő levelek megmaradnak.
Prekini vezu|Disconnect|Trennen|Leválasztás
Prekini vezu sa poštom|Disconnect mail|E-Mail trennen|Levelezés leválasztása
Otvori|Open|Öffnen|Megnyitás
Podsetnik za {0}|Reminder for {0}|Erinnerung für {0}|Emlékeztető: {0}
Čeka tvoj odgovor {0}|Waiting for your reply: {0}|Wartet auf deine Antwort: {0}|Válaszra vár: {0}
Nema veze, podaci su od {0}.|No connection, the data is from {0}.|Keine Verbindung, die Daten sind von {0}.|Nincs kapcsolat, az adatok ekkoriak: {0}.
Cilj za danas je ispunjen.|You have reached today's goal.|Das Tagesziel ist erreicht.|A mai cél teljesült.
Prvo poveži korake i san na kartici Pregled.|Connect steps and sleep on the Pregled tab first.|Verbinde zuerst Schritte und Schlaf im Tab Pregled.|Előbb kapcsold össze a lépéseket és az alvást a Pregled lapon.
Za danas još nema koraka.|There are no steps for today yet.|Für heute gibt es noch keine Schritte.|Mára még nincsenek lépések.
Za prošlu noć nema podatka o snu.|There is no sleep data for last night.|Für letzte Nacht gibt es keine Schlafdaten.|A tegnap éjszakáról nincs alvásadat.
{0} min|{0} min|{0} Min|{0} perc
{0} h#trajanje|{0} h|{0} Std.|{0} óra
{0} h {1} min|{0} h {1} min|{0} Std. {1} Min|{0} óra {1} perc
Do cilja još {0}.|{0} to go.|Noch {0} bis zum Ziel.|Még {0} a célig.
Od {0} do {1}|From {0} to {1}|Von {0} bis {1}|{0} és {1} között
{0}, {1} duže nego inače.|{0}, {1} longer than usual.|{0}, {1} länger als sonst.|{0}, a szokásosnál {1} hosszabb.
{0}, {1} kraće nego inače.|{0}, {1} shorter than usual.|{0}, {1} kürzer als sonst.|{0}, a szokásosnál {1} rövidebb.
Danas je {0}.|Today: {0}.|Heute: {0}.|Ma: {0}.
Prosek je {0} dnevno.|The average is {0} a day.|Der Durchschnitt ist {0} am Tag.|Az átlag napi {0}.
San: {0}.|Sleep: {0}.|Schlaf: {0}.|Alvás: {0}.
Glas radi samo u instaliranoj aplikaciji. Upiši komandu.|Voice works only in the installed app. Type the command.|Sprache funktioniert nur in der installierten App. Tippe den Befehl.|A hang csak a telepített appban működik. Írd be a parancsot.
Zdravlje|Health|Gesundheit|Egészség
Koraci i san|Steps and sleep|Schritte und Schlaf|Lépések és alvás
Koraci, san i dnevni cilj|Steps, sleep and daily goal|Schritte, Schlaf und Tagesziel|Lépések, alvás és napi cél
Još nema koraka|No steps yet|Noch keine Schritte|Még nincsenek lépések
Koraci do cilja|Steps towards the goal|Schritte bis zum Ziel|Lépések a célig
Nema podatka o snu|No sleep data|Keine Schlafdaten|Nincs alvásadat
Pojavi se kad ga upiše sat ili Samsung Health.|It appears once a watch or Samsung Health records it.|Erscheint, sobald eine Uhr oder Samsung Health ihn einträgt.|Akkor jelenik meg, ha egy óra vagy a Samsung Health rögzíti.
Dodaj korake i san|Add steps and sleep|Schritte und Schlaf hinzufügen|Lépések és alvás hozzáadása
Iz Samsung Health-a, sata ili samog telefona. Podaci ostaju na telefonu.|From Samsung Health, a watch or the phone itself. The data stays on the phone.|Aus Samsung Health, einer Uhr oder dem Handy selbst. Die Daten bleiben auf dem Handy.|A Samsung Healthből, óráról vagy magáról a telefonról. Az adatok a telefonon maradnak.
Ne sada|Not now|Nicht jetzt|Most nem
Sedam dana|Seven days|Sieben Tage|Hét nap
Koraci i san nisu pročitani. Povuci nadole da pokušaš ponovo.|Steps and sleep could not be read. Pull down to try again.|Schritte und Schlaf konnten nicht gelesen werden. Zum erneuten Versuch nach unten ziehen.|A lépések és az alvás nem olvasható. Húzd le az újrapróbáláshoz.
Dozvola za korake i san nije uključena.|Permission for steps and sleep is not turned on.|Die Berechtigung für Schritte und Schlaf ist nicht aktiviert.|A lépések és az alvás engedélye nincs bekapcsolva.
Nema podatka|No data|Keine Daten|Nincs adat
Juče|Yesterday|Gestern|Tegnap
Kako stižu podaci|Where the data comes from|Woher die Daten kommen|Honnan jönnek az adatok
Koraci i san dolaze iz Health Connect-a, dela Androida preko kog aplikacije dele zdravstvene podatke. Pregled ih samo čita.|Steps and sleep come from Health Connect, the part of Android that apps use to share health data. Pregled only reads them.|Schritte und Schlaf kommen aus Health Connect, dem Teil von Android, über den Apps Gesundheitsdaten teilen. Pregled liest sie nur.|A lépések és az alvás a Health Connectből jönnek, az Android azon részéből, amelyen át az appok egészségadatokat osztanak meg. A Pregled csak olvassa őket.
Za Samsung Health: otvori ga, pa Podešavanja, Health Connect, i dozvoli mu da upisuje korake i san. San postoji samo ako ga meri sat, prsten ili telefon.|For Samsung Health: open it, go to Settings, Health Connect, and allow it to write steps and sleep. Sleep is there only if a watch, a ring or the phone measures it.|Für Samsung Health: öffne es, dann Einstellungen, Health Connect, und erlaube das Schreiben von Schritten und Schlaf. Schlaf gibt es nur, wenn eine Uhr, ein Ring oder das Handy ihn misst.|A Samsung Healthhez: nyisd meg, majd Beállítások, Health Connect, és engedélyezd a lépések és az alvás írását. Alvás csak akkor van, ha óra, gyűrű vagy a telefon méri.
Otvori Health Connect|Open Health Connect|Health Connect öffnen|A Health Connect megnyitása
Pregled može da pokaže tvoje korake i san, za danas i za poslednjih sedam dana.|Pregled can show your steps and sleep, for today and the last seven days.|Pregled kann deine Schritte und deinen Schlaf zeigen, für heute und die letzten sieben Tage.|A Pregled meg tudja mutatni a lépéseidet és az alvásodat, mára és az elmúlt hét napra.
Čita samo korake i san, i samo dok je aplikacija otvorena. Podaci ostaju na telefonu: ne idu na server ni AI-ju na internetu.|It reads only steps and sleep, and only while the app is open. The data stays on the phone: it does not go to the server or to an AI on the internet.|Es liest nur Schritte und Schlaf, und nur solange die App offen ist. Die Daten bleiben auf dem Handy: Sie gehen weder an den Server noch an eine KI im Internet.|Csak a lépéseket és az alvást olvassa, és csak amíg az app nyitva van. Az adatok a telefonon maradnak: nem mennek a szerverre, sem az internetes MI-hez.
Na ovom telefonu prvo treba instalirati ili ažurirati Health Connect iz Play prodavnice.|On this phone you first need to install or update Health Connect from the Play Store.|Auf diesem Telefon musst du zuerst Health Connect aus dem Play Store installieren oder aktualisieren.|Ezen a telefonon előbb telepíteni vagy frissíteni kell a Health Connectet a Play Áruházból.
Instaliraj Health Connect|Install Health Connect|Health Connect installieren|A Health Connect telepítése
Poveži korake i san|Connect steps and sleep|Schritte und Schlaf verbinden|Lépések és alvás összekapcsolása
Ovaj telefon nema Health Connect. Potreban je Android 9 ili noviji.|This phone does not have Health Connect. It needs Android 9 or newer.|Dieses Telefon hat kein Health Connect. Nötig ist Android 9 oder neuer.|Ezen a telefonon nincs Health Connect. Android 9 vagy újabb kell hozzá.
Nije dozvoljeno. Ako se prozor više ne pojavljuje, otvori Health Connect, pa dozvole za aplikacije, i uključi Pregled.|Not allowed. If the window no longer appears, open Health Connect, then app permissions, and turn on Pregled.|Nicht erlaubt. Wenn das Fenster nicht mehr erscheint, öffne Health Connect, dann App-Berechtigungen, und aktiviere Pregled.|Nincs engedélyezve. Ha az ablak már nem jelenik meg, nyisd meg a Health Connectet, majd az appengedélyeket, és kapcsold be a Pregledet.
Koraci i san nisu pročitani. Zatvori aplikaciju i pokušaj ponovo.|Steps and sleep could not be read. Close the app and try again.|Schritte und Schlaf konnten nicht gelesen werden. Schließe die App und versuche es erneut.|A lépések és az alvás nem olvasható. Zárd be az appot, és próbáld újra.
Koraci|Steps|Schritte|Lépések
Linija je dnevni cilj.|The line is the daily goal.|Die Linie ist das Tagesziel.|A vonal a napi cél.
Dnevni cilj|Daily goal|Tagesziel|Napi cél
Manji cilj|Lower goal|Kleineres Ziel|Kisebb cél
Veći cilj|Higher goal|Höheres Ziel|Nagyobb cél
San|Sleep|Schlaf|Alvás
Noć se računa u dan buđenja.|A night counts towards the day you wake up.|Eine Nacht zählt zum Tag des Aufwachens.|Az éjszaka az ébredés napjához számít.
Prošla noć|Last night|Letzte Nacht|Tegnap éjszaka
Dubok san|Deep sleep|Tiefschlaf|Mély alvás
REM faza|REM sleep|REM-Schlaf|REM-alvás
Lagan san|Light sleep|Leichter Schlaf|Könnyű alvás
Budno vreme|Awake|Wach|Ébren
San nije dozvoljen.|Sleep is not allowed.|Schlaf ist nicht erlaubt.|Az alvás nincs engedélyezve.
Koraci nisu dozvoljeni.|Steps are not allowed.|Schritte sind nicht erlaubt.|A lépések nincsenek engedélyezve.
Dozvoli i to|Allow that too|Auch das erlauben|Ezt is engedélyezem
Kartica u pregledu|Card in the brief|Karte in der Übersicht|Kártya az áttekintésben
Kad prekineš vezu, Pregled odmah prestaje da čita korake i san.|When you disconnect, Pregled stops reading steps and sleep at once.|Wenn du trennst, liest Pregled Schritte und Schlaf sofort nicht mehr.|Ha megszakítod a kapcsolatot, a Pregled azonnal nem olvassa többé a lépéseket és az alvást.
Ovo nije medicinski uređaj ni zdravstveni savet.|This is not a medical device or health advice.|Dies ist kein Medizinprodukt und kein Gesundheitsrat.|Ez nem orvosi eszköz és nem egészségügyi tanács.
Cilj je {0}.|The goal is {0}.|Das Ziel ist {0}.|A cél {0}.
{0} sna|{0} of sleep|{0} Schlaf|{0} alvás
Prosek je {0} dnevno. Linija je dnevni cilj.|The average is {0} a day. The line is the daily goal.|Der Durchschnitt ist {0} am Tag. Die Linie ist das Tagesziel.|Az átlag napi {0}. A vonal a napi cél.
Prosek je {0}. Noć se računa u dan buđenja.|The average is {0}. A night counts towards the day you wake up.|Der Durchschnitt ist {0}. Eine Nacht zählt zum Tag des Aufwachens.|Az átlag {0}. Az éjszaka az ébredés napjához számít.
Dogovor je sklonjen iz rasporeda.|The plan was removed from your schedule.|Die Verabredung wurde aus dem Plan entfernt.|A program lekerült a naptáradról.
Telefon nema glas za ovaj jezik. Dodaj ga u podešavanjima, pod Glas.|Your phone has no voice for this language. Add one in the settings, under Voice.|Dein Handy hat keine Stimme für diese Sprache. Füge sie in den Einstellungen unter Stimme hinzu.|A telefonon nincs hang ehhez a nyelvhez. Adj hozzá egyet a beállításokban, a Hang alatt.
Glas nije preuzet. Proveri internet, pa pokušaj ponovo.|The voice wasn't downloaded. Check your internet and try again.|Die Stimme wurde nicht geladen. Prüfe dein Internet und versuche es erneut.|A hang nem töltődött le. Ellenőrizd az internetet, és próbáld újra.
preuzima se|downloading|wird geladen|letöltés folyamatban
dodirni da ga preuzmeš|tap to download|zum Laden antippen|koppints a letöltéshez
Još nijedan nije preuzet|None downloaded yet|Noch keine geladen|Még nincs letöltve egy sem
Računi ove nedelje|Bills this week|Rechnungen diese Woche|E heti számlák
Svi računi|All bills|Alle Rechnungen|Összes számla
Računi|Bills|Rechnungen|Számlák
Računi i pretplate|Bills and subscriptions|Rechnungen und Abos|Számlák és előfizetések
Navike|Habits|Gewohnheiten|Szokások
Sve navike|All habits|Alle Gewohnheiten|Összes szokás
Plaćeno: {0}|Paid: {0}|Bezahlt: {0}|Kifizetve: {0}
Uzvrati poziv: {0}|Call back: {0}|Zurückrufen: {0}|Visszahívás: {0}
Podsetiću te u {0}.|I will remind you at {0}.|Ich erinnere dich um {0}.|Emlékeztetlek {0}-kor.
Dodato u raspored: {0}|Added to your schedule: {0}|In deinen Plan eingetragen: {0}|Naptárba írva: {0}
Upisano: {0}|Added: {0}|Eingetragen: {0}|Beírva: {0}
Slika je prevelika. Probaj da slikaš bliže.|The photo is too large. Try taking it closer.|Das Foto ist zu groß. Geh näher heran.|A kép túl nagy. Próbáld közelebbről.
Za čitanje slike treba nalog. Prijavi se, pa pokušaj ponovo.|Reading a photo needs an account. Sign in and try again.|Zum Lesen eines Fotos brauchst du ein Konto. Melde dich an und versuche es erneut.|A kép olvasásához fiók kell. Jelentkezz be, és próbáld újra.
Na slici nisam našao ništa za upis. Slikaj bliže i pri boljem svetlu.|I found nothing to add in the photo. Take it closer and in better light.|Auf dem Foto war nichts zum Eintragen. Geh näher heran und sorge für mehr Licht.|Nem találtam semmit a képen. Próbáld közelebbről, jobb fényben.
Dozvoli kameru za Pregled u podešavanjima telefona, ili izaberi sliku iz galerije.|Allow the camera for Pregled in the phone settings, or pick a photo from the gallery.|Erlaube Pregled die Kamera in den Einstellungen oder wähle ein Foto aus der Galerie.|Engedélyezd a kamerát a Pregled számára a beállításokban, vagy válassz képet a galériából.
Slika nije otvorena. Pokušaj ponovo.|The photo did not open. Try again.|Das Foto wurde nicht geöffnet. Versuche es erneut.|A kép nem nyílt meg. Próbáld újra.
U tekstu nema ničega za upis.|There is nothing to add in the text.|Im Text ist nichts zum Eintragen.|A szövegben nincs mit beírni.
Podeljeno nije pročitano. Pokušaj ponovo.|What you shared could not be read. Try again.|Das Geteilte konnte nicht gelesen werden. Versuche es erneut.|A megosztott tartalmat nem sikerült beolvasni. Próbáld újra.
Obaveza|To-do|Aufgabe|Teendő
Račun|Bill|Rechnung|Számla
Sa slike ili teksta|From a photo or text|Aus Foto oder Text|Képből vagy szövegből
Slikaj listu, tablu, poziv ili račun, a Pregled od toga napravi obaveze.|Take a photo of a list, board, invitation or bill, and Pregled turns it into to-dos.|Fotografiere eine Liste, Tafel, Einladung oder Rechnung, und Pregled macht daraus Aufgaben.|Fényképezz le egy listát, táblát, meghívót vagy számlát, és a Pregled teendőket készít belőle.
Slikaj|Take a photo|Fotografieren|Fényképezz
Iz galerije|From gallery|Aus Galerie|Galériából
Slika ide preko našeg servera do kompanije čiji AI je čita. Server je ne čuva.|The photo goes through our server to the company whose AI reads it. The server does not keep it.|Das Foto geht über unseren Server an die Firma, deren KI es liest. Der Server speichert es nicht.|A kép a szerverünkön át ahhoz a céghez kerül, amelynek MI-je beolvassa. A szerver nem tárolja.
Promena nije sačuvana. Oslobodi prostor na telefonu, pa ponovo otvori aplikaciju.|Your change was not saved. Free up space on the phone, then open the app again.|Deine Änderung wurde nicht gespeichert. Gib Speicherplatz auf dem Handy frei und öffne die App erneut.|A módosítás nem lett elmentve. Szabadíts fel helyet a telefonon, majd nyisd meg újra az alkalmazást.
Ili nalepi tekst|Or paste text|Oder Text einfügen|Vagy illessz be szöveget
Svaki red postaje jedna obaveza|Each line becomes one to-do|Jede Zeile wird eine Aufgabe|Minden sor egy teendő lesz
Pročitaj tekst|Read the text|Text lesen|Szöveg beolvasása
Čitam sliku.|Reading the photo.|Foto wird gelesen.|Kép olvasása.
Šta da upišem|What to add|Was eintragen|Mit írjak be
Menja vrstu|Changes the type|Ändert die Art|Típus váltása
Upiši ({0})|Add ({0})|Eintragen ({0})|Beírás ({0})
Dogovori iz poruka|Plans from messages|Pläne aus Nachrichten|Programok az üzenetekből
Poništi|Undo|Rückgängig|Visszavonás
Da upišem? {0}|Add this? {0}|Eintragen? {0}|Beírjam? {0}
Kad ti neko napiše „večera kod mene u 12“, Pregled to sam upiše u raspored i podseti te sat ranije. Čita nove poruke i mejlove iz obaveštenja: WhatsApp, Viber, Messenger, Instagram, Telegram, SMS, Gmail, Outlook i druge.|When someone texts you “date my house at 12”, Pregled adds it to your schedule by itself and reminds you an hour before. It reads new messages and emails from notifications: WhatsApp, Viber, Messenger, Instagram, Telegram, SMS, Gmail, Outlook and others.|Wenn dir jemand „Essen bei mir um 12“ schreibt, trägt Pregled es selbst ein und erinnert dich eine Stunde vorher. Es liest neue Nachrichten und Mails aus Benachrichtigungen: WhatsApp, Viber, Messenger, Instagram, Telegram, SMS, Gmail, Outlook und andere.|Ha valaki azt írja: „vacsora nálam 12-kor”, a Pregled magától beírja a naptáradba, és egy órával előtte emlékeztet. Az új üzeneteket és leveleket az értesítésekből olvassa: WhatsApp, Viber, Messenger, Instagram, Telegram, SMS, Gmail, Outlook és mások.
iPhone ne dozvoljava aplikacijama da čitaju poruke i obaveštenja drugih aplikacija. Ovo radi samo na Androidu.|iPhone does not let apps read messages or notifications from other apps. This works only on Android.|Das iPhone lässt Apps keine Nachrichten oder Benachrichtigungen anderer Apps lesen. Das geht nur auf Android.|Az iPhone nem engedi, hogy egy app más appok üzeneteit vagy értesítéseit olvassa. Ez csak Androidon működik.
Ovo radi samo u instaliranoj aplikaciji na Androidu.|This works only in the installed Android app.|Das geht nur in der installierten Android-App.|Ez csak a telepített androidos appban működik.
Upisuj dogovore iz poruka|Add plans from messages|Pläne aus Nachrichten eintragen|Programok beírása üzenetekből
Uključeno. Jasan dogovor se upiše sam, a nesiguran čeka tvoju potvrdu u pregledu.|On. A clear plan is added by itself, and an unclear one waits for your OK in the overview.|An. Klare Pläne werden selbst eingetragen, unklare warten in der Übersicht auf dein OK.|Bekapcsolva. A világos program magától bekerül, a bizonytalan az áttekintésben vár a jóváhagyásodra.
U Android podešavanjima koja su se otvorila uključi „Pregled“, pa se vrati ovde.|In the Android settings that opened, turn on “Pregled”, then come back here.|Schalte in den geöffneten Android-Einstellungen „Pregled“ ein und komm hierher zurück.|A megnyílt Android-beállításokban kapcsold be a „Pregled” appot, majd gyere vissza ide.
Ako Android kaže da je podešavanje ograničeno: otvori podatke o aplikaciji, dodirni tri tačke gore desno, izaberi „Dozvoli ograničena podešavanja“, pa pokušaj ponovo.|If Android says the setting is restricted: open the app info, tap the three dots at the top right, choose “Allow restricted settings”, then try again.|Wenn Android sagt, die Einstellung sei eingeschränkt: Öffne die App-Info, tippe oben rechts auf die drei Punkte, wähle „Eingeschränkte Einstellungen zulassen“ und versuche es erneut.|Ha az Android szerint a beállítás korlátozott: nyisd meg az appinformációt, koppints a jobb felső három pontra, válaszd a „Korlátozott beállítások engedélyezése” lehetőséget, és próbáld újra.
Otvori podatke o aplikaciji|Open app info|App-Info öffnen|Appinformáció megnyitása
Šta se čita|What is read|Was gelesen wird|Mit olvas be
Android daje pristup svim obaveštenjima, a Pregled gleda samo poruke, mejlove, propuštene pozive i pošiljke. Sve se obradi na telefonu. Tekst poruka se ne šalje nikome i ne čuva, ostaje samo ono što vidiš u rasporedu.|Android gives access to all notifications, but Pregled looks only at messages, emails, missed calls and parcels. Everything is handled on the phone. The text of messages is not sent to anyone and not kept, only what you see in the schedule stays.|Android gibt Zugriff auf alle Benachrichtigungen, Pregled beachtet aber nur Nachrichten, Mails, verpasste Anrufe und Pakete. Alles geschieht auf dem Handy. Der Text wird niemandem gesendet und nicht gespeichert, es bleibt nur, was du im Plan siehst.|Az Android minden értesítéshez hozzáférést ad, de a Pregled csak az üzeneteket, leveleket, nem fogadott hívásokat és csomagokat nézi. Minden a telefonon történik. Az üzenetek szövegét senkinek nem küldi el és nem tárolja, csak az marad, amit a naptárban látsz.
Vidi samo poruke za koje stigne obaveštenje. Utišani razgovori i oni koje već čitaš se ne vide.|It sees only messages that show a notification. Muted chats and ones you already have open are not seen.|Es sieht nur Nachrichten mit Benachrichtigung. Stumme und gerade geöffnete Chats sieht es nicht.|Csak azokat az üzeneteket látja, amelyekről értesítés jön. A némított és a már megnyitott beszélgetéseket nem.
Iz poruka|From messages|Aus Nachrichten|Üzenetekből
Odbaci|Dismiss|Verwerfen|Elvetés
Pošiljka|Parcel|Paket|Csomag
Podseti me da uzvratim|Remind me to call back|Ans Zurückrufen erinnern|Emlékeztess a visszahívásra
Propušten poziv: {0}|Missed call: {0}|Verpasster Anruf: {0}|Nem fogadott hívás: {0}
Vreme je da kreneš|Time to leave|Zeit loszugehen|Ideje indulni
Proveri iznos.|Check the amount.|Prüfe den Betrag.|Ellenőrizd az összeget.
{0}, u {1}.|{0}, at {1}.|{0}, um {1}.|{0}, {1}-kor.
{0} u {1}. Put traje oko {2} min.|{0} at {1}. The trip takes about {2} min.|{0} um {1}. Der Weg dauert etwa {2} Min.|{0}, {1}-kor. Az út kb. {2} perc.
Sutra je rok: {0}|Due tomorrow: {0}|Morgen fällig: {0}|Holnap esedékes: {0}
Danas je rok: {0}|Due today: {0}|Heute fällig: {0}|Ma esedékes: {0}
Podseti me|Remind me|Erinnere mich|Emlékeztess
U zakazano vreme|At the time|Zur Uhrzeit|Az időpontban
15 min ranije|15 min before|15 Min. vorher|15 perccel előtte
Dva sata ranije|Two hours earlier|Zwei Stunden früher|Két órával korábban
Dan ranije|A day earlier|Einen Tag früher|Egy nappal korábban
Danas te čeka: {0}.|Today you have: {0}.|Heute steht an: {0}.|Ma ez vár: {0}.
Bez vremena: {0}.|Without a time: {0}.|Ohne Uhrzeit: {0}.|Időpont nélkül: {0}.
Vesti: {0}|News: {0}|Nachrichten: {0}|Hírek: {0}
Kasni|Overdue|Überfällig|Lejárt
Račun: {0}|Bill: {0}|Rechnung: {0}|Számla: {0}
Iznos nije ispravan.|The amount is not valid.|Der Betrag ist ungültig.|Az összeg érvénytelen.
Dan je od 1 do 31.|The day is from 1 to 31.|Der Tag liegt zwischen 1 und 31.|A nap 1 és 31 közötti.
Izmeni račun|Edit bill|Rechnung bearbeiten|Számla szerkesztése
Novi račun|New bill|Neue Rechnung|Új számla
Na primer: Struja|For example: Electricity|Zum Beispiel: Strom|Például: Villany
Iznos|Amount|Betrag|Összeg
Dan u mesecu|Day of the month|Tag im Monat|A hónap napja
Svakog meseca|Every month|Jeden Monat|Minden hónapban
Podsetnik stiže dan ranije i na dan roka, u 10:00.|A reminder comes the day before and on the due date, at 10:00.|Eine Erinnerung kommt am Vortag und am Fälligkeitstag um 10:00.|Emlékeztető jön előző nap és az esedékesség napján, 10:00-kor.
Uključeno|On|An|Bekapcsolva
Poruke i mejlovi sami u raspored|Messages and emails into your schedule|Nachrichten und Mails in den Plan|Üzenetek és levelek a naptárba
Pročitaj mi jutarnji pregled|Read me the morning briefing|Morgenüberblick vorlesen|Reggeli áttekintés felolvasása
Naglas, kad prvi put otvoriš aplikaciju ujutru|Out loud, when you first open the app in the morning|Laut, wenn du die App morgens zum ersten Mal öffnest|Hangosan, amikor reggel először megnyitod az appot
Mesto nije pronađeno, pa podesi sam koliko ti treba.|The place was not found, so set the travel time yourself.|Der Ort wurde nicht gefunden, stelle die Wegzeit selbst ein.|A hely nem található, állítsd be magad az utazási időt.
Procena bez gužve. Popravi je ako znaš bolje.|An estimate without traffic. Change it if you know better.|Schätzung ohne Verkehr. Ändere sie, wenn du es besser weißt.|Becslés forgalom nélkül. Javítsd, ha jobban tudod.
Mesto|Place|Ort|Hely
Adresa ili naziv, ne mora|Address or name, optional|Adresse oder Name, optional|Cím vagy név, nem kötelező
Javi mi kad treba da krenem|Tell me when to leave|Sag mir, wann ich losmuss|Szólj, mikor induljak
Kolima|By car|Mit dem Auto|Autóval
Prevozom|By transit|Mit Bus und Bahn|Tömegközlekedéssel
Peške|On foot|Zu Fuß|Gyalog
Računam put.|Working out the trip.|Weg wird berechnet.|Út kiszámítása.
Pet minuta kraće|Five minutes less|Fünf Minuten weniger|Öt perccel kevesebb
Pet minuta duže|Five minutes more|Fünf Minuten mehr|Öt perccel több
Put i gužva u Google mapama|Route and traffic in Google Maps|Route und Verkehr in Google Maps|Útvonal és forgalom a Google Térképen
Počni danas|Start today|Fang heute an|Kezdd ma
Dodaj prvu naviku u aplikaciji.|Add your first habit in the app.|Füge deine erste Gewohnheit in der App hinzu.|Add hozzá az első szokásod az appban.
{0} zaredom|{0} in a row|{0} in Folge|{0} egymás után
Lista ili račun sa fotografije, {0} dnevno|A list or bill from a photo, {0} a day|Liste oder Rechnung vom Foto, {0} pro Tag|Lista vagy számla fotóról, napi {0}
Nova navika|New habit|Neue Gewohnheit|Új szokás
Dodaj: čitanje 20 minuta|Add: read for 20 minutes|Hinzufügen: 20 Minuten lesen|Add hozzá: 20 perc olvasás
Dodaj nešto što želiš da radiš svaki dan. Kvačica svakog dana produžava niz.|Add something you want to do every day. A check each day keeps the streak going.|Füge etwas hinzu, das du täglich tun willst. Jeder Haken verlängert die Serie.|Adj hozzá valamit, amit minden nap meg akarsz tenni. Minden napi pipa növeli a sorozatot.
Plaćeno|Paid|Bezahlt|Kifizetve
Dodaj: struja 4500 din 15.|Add: rent 300 eur 15th|Hinzufügen: Strom 45 eur 15.|Add hozzá: villany 9000 ft 15.
Mesečno|Per month|Pro Monat|Havonta
Dodaj račun ili pretplatu sa iznosom i danom u mesecu, pa stiže podsetnik pred rok.|Add a bill or subscription with its amount and day of the month, and a reminder comes before it is due.|Füge eine Rechnung oder ein Abo mit Betrag und Tag hinzu, dann kommt vor Fälligkeit eine Erinnerung.|Adj hozzá számlát vagy előfizetést összeggel és nappal, és esedékesség előtt emlékeztetünk.
Zaustavi čitanje|Stop reading|Vorlesen stoppen|Felolvasás leállítása
Pročitaj mi pregled|Read me the overview|Überblick vorlesen|Áttekintés felolvasása
Link nije otvoren.|The link did not open.|Der Link wurde nicht geöffnet.|A link nem nyílt meg.
Za parking treba tačna lokacija. Izaberi „Tačna“ kad telefon pita.|Parking needs your precise location. Choose “Precise” when the phone asks.|Fürs Parken braucht es den genauen Standort. Wähle „Genau“, wenn das Handy fragt.|A parkoláshoz pontos hely kell. Válaszd a „Pontos” lehetőséget, amikor a telefon kérdez.
Lokacija nije dozvoljena.|Location is not allowed.|Der Standort ist nicht erlaubt.|A hely nincs engedélyezve.
Zapamćeno gde je auto.|Saved where your car is.|Gemerkt, wo dein Auto steht.|Megjegyeztem, hol az autó.
Lokacija nije pronađena. Izađi na otvoreno i probaj ponovo.|Location not found. Step outside and try again.|Standort nicht gefunden. Geh ins Freie und versuch es noch einmal.|Nem találom a helyet. Menj ki a szabadba, és próbáld újra.
Poveži i ostalo|Connect the rest|Den Rest verbinden|Kösd össze a többit is
Poruke, vreme uz ekran i baterije slušalica. Biraš šta želiš.|Messages, screen time and earbud batteries. You choose what you want.|Nachrichten, Bildschirmzeit und Akkus der Kopfhörer. Du wählst, was du willst.|Üzenetek, képernyőidő és fülhallgató-akku. Te döntöd el, mi kell.
Izaberi|Choose|Auswählen|Kiválasztom
Auto je parkiran|Your car is parked|Dein Auto ist geparkt|Az autó leparkolva
Vodi me do auta|Take me to the car|Zum Auto führen|Vezess az autóhoz
Parking je sklonjen.|Parking spot removed.|Parkplatz entfernt.|Parkolóhely eltávolítva.
Otvori mapu|Open map|Karte öffnen|Térkép megnyitása
Put do kuće|Way home|Weg nach Hause|Út hazafelé
Put do posla|Way to work|Weg zur Arbeit|Út a munkába
Vidi gužvu|See traffic|Verkehr ansehen|Forgalom megnézése
Čuli smo se|We talked|Wir haben gesprochen|Beszéltünk
Zapamćeno.|Saved.|Gemerkt.|Megjegyezve.
Vreme uz ekran|Screen time|Bildschirmzeit|Képernyőidő
Baterije|Batteries|Akkus|Akkumulátorok
Ovaj telefon|This phone|Dieses Handy|Ez a telefon
telefon|phone|Handy|telefon
Pametan dom|Smart home|Smart Home|Okosotthon
Otvori SmartThings da upravljaš uređajima.|Open SmartThings to control your devices.|Öffne SmartThings, um deine Geräte zu steuern.|Nyisd meg a SmartThingst az eszközök vezérléséhez.
Muzika za sada|Music for now|Musik für jetzt|Zene mostanra
Kanali|Channels|Kanäle|Csatornák
Novi snimci se učitavaju kad ima interneta.|New videos load when you are online.|Neue Videos laden, sobald du online bist.|Az új videók internetkapcsolattal töltődnek be.
Napravi u Gemini-ju|Make it in Gemini|In Gemini erstellen|Készítsd el Geminiben
Opis je kopiran. Nalepi ga u Gemini.|Description copied. Paste it into Gemini.|Beschreibung kopiert. Füge sie in Gemini ein.|A leírás másolva. Illeszd be a Geminibe.
Danas u {0}|Today at {0}|Heute um {0}|Ma {0}
Ponesi: {0}.|Pack: {0}.|Einpacken: {0}.|Vidd magaddal: {0}.
Uskoro napuni: {0}.|Charge soon: {0}.|Bald aufladen: {0}.|Hamarosan töltsd fel: {0}.
sada|now|jetzt|most
Grmljavina|Thunderstorm|Gewitter|Zivatar
Skloni se sa otvorenog i isključi osetljive uređaje.|Stay indoors and unplug sensitive devices.|Bleib drinnen und zieh empfindliche Geräte aus der Steckdose.|Menj fedél alá, és húzd ki az érzékeny készülékeket.
Olujni vetar|Storm wind|Sturm|Viharos szél
Obilan sneg|Heavy snow|Starker Schneefall|Erős havazás
Obilna kiša|Heavy rain|Starkregen|Heves eső
Ledena kiša|Freezing rain|Eisregen|Ónos eső
Putevi i trotoari mogu da budu klizavi.|Roads and pavements may be icy.|Straßen und Gehwege können glatt sein.|Az utak és járdák csúszósak lehetnek.
Velika vrućina|Extreme heat|Große Hitze|Nagy hőség
Jak mraz|Severe frost|Strenger Frost|Erős fagy
kišobran|an umbrella|Regenschirm|esernyő
zimsku jaknu, kapu i rukavice|a winter coat, hat and gloves|Winterjacke, Mütze und Handschuhe|télikabát, sapka és kesztyű
toplu jaknu|a warm jacket|warme Jacke|meleg dzseki
nešto s dugim rukavima|something with long sleeves|etwas Langärmliges|hosszú ujjú felső
obuću za sneg|snow shoes|Schuhe für Schnee|hóba való cipő
naočare i kremu za sunce|sunglasses and sunscreen|Sonnenbrille und Sonnencreme|napszemüveg és naptej
dokumenta|your documents|Ausweise|iratok
punjač|a charger|Ladegerät|töltő
Čuli ste se danas|You talked today|Ihr habt heute gesprochen|Ma beszéltetek
Čuli ste se juče|You talked yesterday|Ihr habt gestern gesprochen|Tegnap beszéltetek
Za buđenje|Wake up|Zum Aufwachen|Ébredéshez
Uz kafu|With coffee|Zum Kaffee|Kávé mellé
Za fokus|Focus|Zum Konzentrieren|Koncentráláshoz
Za trening|Workout|Zum Training|Edzéshez
Za opuštanje|Relax|Zum Entspannen|Lazításhoz
Pred spavanje|Before sleep|Vor dem Schlafen|Elalváshoz
Za kišni dan|Rainy day|Für Regentage|Esős napra
Za sneg|Snowy day|Für Schneetage|Havas napra
Za leto|Summer|Für den Sommer|Nyárra
Novo|New|Neu|Új
Kanal|Channel|Kanal|Csatorna
Tvoj grad kao minijatura|Your city in miniature|Deine Stadt als Miniatur|A városod miniatűrben
Poster za danas|Poster of the day|Poster des Tages|A nap posztere
Ti kao figurica|You as a figurine|Du als Figur|Te mint figura
Od fotografije koju ću dodati napravi realističnu figuricu u kutiji, na radnom stolu, kao u prodavnici igračaka.|Turn the photo I add into a realistic boxed figurine on a desk, like in a toy shop.|Mach aus dem Foto, das ich hinzufüge, eine realistische Figur in einer Schachtel auf einem Schreibtisch, wie im Spielzeugladen.|A hozzáadott fényképből készíts valósághű, dobozos figurát egy íróasztalon, mint a játékboltban.
Stara fotografija kao nova|An old photo like new|Altes Foto wie neu|Régi fénykép újjá varázsolva
Popravi staru fotografiju koju ću dodati: ukloni ogrebotine, izoštri lica i vrati prirodne boje.|Restore the old photo I add: remove scratches, sharpen the faces and bring back natural colors.|Restauriere das alte Foto, das ich hinzufüge: Kratzer entfernen, Gesichter schärfen, natürliche Farben zurückbringen.|Állítsd helyre a hozzáadott régi fényképet: tüntesd el a karcokat, élesítsd az arcokat, és hozd vissza a természetes színeket.
Pozadina za telefon|Phone wallpaper|Hintergrund fürs Handy|Háttérkép a telefonra
Soba iz mašte|Dream room|Traumzimmer|Álomszoba
Preuredi sobu sa fotografije koju ću dodati u toplom skandinavskom stilu, a raspored prozora i vrata ostavi isti.|Redesign the room in the photo I add in a warm Scandinavian style, and keep the windows and doors where they are.|Gestalte das Zimmer auf dem Foto, das ich hinzufüge, im warmen skandinavischen Stil um. Fenster und Türen bleiben, wo sie sind.|Rendezd át a hozzáadott fényképen látható szobát meleg skandináv stílusban, az ablakok és ajtók maradjanak a helyükön.
Čestitka|Greeting card|Grußkarte|Üdvözlőlap
Napravi čestitku sa cvećem i praznim mestom na sredini za tekst koji ću upisati.|Make a greeting card with flowers and an empty space in the middle for the text I will write.|Erstelle eine Grußkarte mit Blumen und einer freien Fläche in der Mitte für meinen Text.|Készíts üdvözlőlapot virágokkal, középen üres hellyel a szövegemnek.
Otprilike kao juče u ovo doba.|About the same as yesterday at this time.|Etwa wie gestern um diese Zeit.|Nagyjából annyi, mint tegnap ilyenkor.
danas od {0}|today from {0}|heute ab {0}|ma {0} órától
sutra od {0}|tomorrow from {0}|morgen ab {0}|holnap {0} órától
Udari do {0} km/h. Skloni stvari sa terase.|Gusts up to {0} km/h. Bring things in from the balcony.|Böen bis {0} km/h. Räum Sachen vom Balkon.|A széllökések elérik a {0} km/h-t. Vidd be a holmikat a teraszról.
Oko {0} cm. Kreni ranije i pazi na putu.|About {0} cm. Leave early and take care on the road.|Etwa {0} cm. Fahr früher los und pass auf der Straße auf.|Körülbelül {0} cm. Indulj korábban, és vigyázz az úton.
Oko {0} litara po kvadratu. Moguće su bujice.|About {0} mm. Flash floods are possible.|Etwa {0} Liter pro Quadratmeter. Sturzfluten sind möglich.|Körülbelül {0} mm. Villámárvíz lehetséges.
Subjektivno do {0}°. Pij vodu i izbegavaj sunce.|Feels like up to {0}°. Drink water and avoid the sun.|Gefühlt bis {0}°. Trink Wasser und meide die Sonne.|Hőérzet akár {0}°. Igyál vizet, és kerüld a napot.
Subjektivno do {0}°. Obuci se u slojevima.|Feels like down to {0}°. Dress in layers.|Gefühlt bis {0}°. Zieh dich in Schichten an.|Hőérzet akár {0}°. Öltözz rétegesen.
Niste se čuli {0} dana|You haven’t talked for {0} days|Ihr habt seit {0} Tagen nicht gesprochen|{0} napja nem beszéltetek
Napravi izometrijsku 3D minijaturu grada {0}, sa poznatim zgradama. Vreme na slici: {1}. Meko svetlo, čista pozadina.|Make an isometric 3D miniature of {0} with its famous buildings. Weather in the picture: {1}. Soft light, clean background.|Erstelle eine isometrische 3D-Miniatur von {0} mit bekannten Gebäuden. Wetter im Bild: {1}. Weiches Licht, klarer Hintergrund.|Készíts izometrikus 3D miniatűrt {0} városáról, híres épületeivel. Időjárás a képen: {1}. Lágy fény, tiszta háttér.
Napravi ilustrovani poster za današnji dan u gradu {0}. Vreme na slici: {1}. Jake boje i jednostavni oblici.|Make an illustrated poster of today in {0}. Weather in the picture: {1}. Bold colors and simple shapes.|Erstelle ein illustriertes Poster für den heutigen Tag in {0}. Wetter im Bild: {1}. Kräftige Farben und einfache Formen.|Készíts illusztrált posztert a mai napról, helyszín: {0}. Időjárás a képen: {1}. Élénk színek és egyszerű formák.
Napravi mirnu pozadinu za telefon, uspravnu, inspirisanu gradom {0}. Vreme na slici: {1}. Bez teksta.|Make a calm vertical phone wallpaper inspired by {0}. Weather in the picture: {1}. No text.|Erstelle einen ruhigen Handy-Hintergrund im Hochformat, inspiriert von {0}. Wetter im Bild: {1}. Ohne Text.|Készíts nyugodt, álló telefonháttérképet, ihlető város: {0}. Időjárás a képen: {1}. Szöveg nélkül.
{0} više nego juče u ovo doba.|{0} more than yesterday at this time.|{0} mehr als gestern um diese Zeit.|{0}, ennyivel több, mint tegnap ilyenkor.
{0} manje nego juče u ovo doba.|{0} less than yesterday at this time.|{0} weniger als gestern um diese Zeit.|{0}, ennyivel kevesebb, mint tegnap ilyenkor.
Dozvola nije data. Možeš da je uključiš u podešavanjima telefona, pod Aplikacije, Pregled, Dozvole.|Permission was not given. You can turn it on in the phone’s settings, under Apps, Pregled, Permissions.|Die Berechtigung wurde nicht erteilt. Du kannst sie in den Handyeinstellungen unter Apps, Pregled, Berechtigungen einschalten.|Nincs engedély. A telefon beállításaiban, az Alkalmazások, Pregled, Engedélyek alatt bekapcsolhatod.
U podešavanjima koja su se otvorila uključi „Pregled“, pa se vrati ovde.|In the settings that opened, turn on “Pregled”, then come back here.|Schalte in den geöffneten Einstellungen „Pregled“ ein und komm dann zurück.|A megnyílt beállításokban kapcsold be a „Pregled” appot, majd gyere vissza ide.
Ovde sam parkirao|I parked here|Hier geparkt|Itt parkoltam
Sadržaj pregleda|What Pregled shows|Was Pregled zeigt|Mit mutat a Pregled
Poruke, mejlovi, propušteni pozivi i pošiljke|Messages, emails, missed calls and parcels|Nachrichten, Mails, verpasste Anrufe und Pakete|Üzenetek, e-mailek, nem fogadott hívások és csomagok
Analiza vožnje i živa gužva u saobraćaju nisu dostupne drugim aplikacijama, pa za gužvu otvaramo Google mape.|Driving analysis and live traffic are not available to other apps, so we open Google Maps for traffic.|Fahranalyse und Live-Verkehr sind für andere Apps nicht verfügbar, deshalb öffnen wir für den Verkehr Google Maps.|A vezetéselemzés és az élő forgalom más appok számára nem elérhető, ezért a forgalomhoz a Google Térképet nyitjuk meg.
Adresa kuće|Home address|Adresse zu Hause|Otthoni cím
Adresa posla ili škole|Work or school address|Adresse der Arbeit oder Schule|Munkahely vagy iskola címe
Ujutru radnim danom vidiš put do posla, a uveče do kuće. Adrese ostaju na telefonu.|On weekday mornings you see the way to work, and in the evening the way home. Addresses stay on your phone.|Werktags morgens siehst du den Weg zur Arbeit, abends den Weg nach Hause. Die Adressen bleiben auf dem Handy.|Hétköznap reggel a munkába vezető utat látod, este a hazautat. A címek a telefonon maradnak.
Ta osoba je već na spisku.|That person is already on the list.|Diese Person ist schon auf der Liste.|Ez a személy már a listán van.
Ime, kako piše u imeniku|Name, as in your contacts|Name, wie in deinen Kontakten|Név, ahogy a névjegyek között szerepel
Kad ti ta osoba piše ili zove, brojanje kreće ispočetka samo.|When that person writes or calls you, the count starts over by itself.|Wenn dir diese Person schreibt oder anruft, beginnt die Zählung von selbst neu.|Ha az illető ír vagy hív, a számlálás magától újraindul.
Ako uključiš dogovore iz poruka, brojanje kreće ispočetka čim ti ta osoba piše ili pozove.|If you turn on plans from messages, the count starts over as soon as that person writes or calls.|Wenn du Pläne aus Nachrichten einschaltest, beginnt die Zählung neu, sobald dir diese Person schreibt oder anruft.|Ha bekapcsolod a programokat az üzenetekből, a számlálás újraindul, amint az illető ír vagy hív.
To nije YouTube kanal.|That is not a YouTube channel.|Das ist kein YouTube-Kanal.|Ez nem YouTube-csatorna.
Kanal nije pronađen, pa dodir otvara pretragu na YouTube-u.|Channel not found, so a tap opens a YouTube search.|Kanal nicht gefunden, deshalb öffnet ein Tippen die YouTube-Suche.|A csatorna nem található, ezért a koppintás YouTube-keresést nyit.
Link ili @ime kanala|Channel link or @name|Kanal-Link oder @Name|Csatorna linkje vagy @neve
Šta se prikazuje: vreme, putovanja, ljudi, muzika i još|What is shown: weather, trips, people, music and more|Was gezeigt wird: Wetter, Reisen, Menschen, Musik und mehr|Mi látszik: időjárás, utazás, emberek, zene és más
Događaji i zadaci|Events and tasks|Termine und Aufgaben|Események és teendők
Šta je sledeće i za koliko|What is next and how soon|Was als Nächstes kommt und wann|Mi következik, és mikor
Obaveze i kalendar|To-dos and calendar|Aufgaben und Kalender|Teendők és naptár
Šta te čeka ove nedelje|What is coming this week|Was diese Woche ansteht|Mi vár rád a héten
Rođendani i odbrojavanja|Birthdays and countdowns|Geburtstage und Countdowns|Születésnapok és visszaszámlálások
Šta uskoro treba da platiš|What you need to pay soon|Was du bald bezahlen musst|Mit kell hamarosan befizetned
Rutina|Routine|Routine|Rutin
Koliko dana zaredom ih držiš|How many days in a row you keep them|Wie viele Tage in Folge du dranbleibst|Hány napja tartod őket egymás után
Prema prvoj obavezi sutra|Based on tomorrow’s first to-do|Nach deinem ersten Termin morgen|A holnapi első programod alapján
Šta je završeno, a šta ostaje|What is done and what is left|Was erledigt ist und was bleibt|Mi készült el, és mi maradt
Tvoj dan u par rečenica|Your day in a few sentences|Dein Tag in ein paar Sätzen|A napod néhány mondatban
Zdravlje i dobrobit|Health and wellbeing|Gesundheit und Wohlbefinden|Egészség és jóllét
Iz Samsung Health-a, preko Health Connect-a|From Samsung Health, through Health Connect|Aus Samsung Health, über Health Connect|A Samsung Healthből, a Health Connecten át
Koliko danas koristiš telefon i koje aplikacije|How much you use your phone today, and which apps|Wie viel du dein Handy heute nutzt und welche Apps|Mennyit használod ma a telefont, és mely appokat
Vremenske prilike|Weather|Wetter|Időjárás
Kiša, zahlađenje i kvalitet vazduha|Rain, colder days and air quality|Regen, Abkühlung und Luftqualität|Eső, lehűlés és levegőminőség
Upozorenja na opasno vreme|Severe weather warnings|Unwetterwarnungen|Veszélyes időjárás
Oluja, grmljavina, sneg, led, vrućina i mraz|Storms, thunder, snow, ice, heat and frost|Sturm, Gewitter, Schnee, Eis, Hitze und Frost|Vihar, zivatar, hó, jég, hőség és fagy
Putovanje i saobraćaj|Travel and traffic|Reisen und Verkehr|Utazás és közlekedés
Putovanja|Trips|Reisen|Utazások
Let, voz ili hotel iz kalendara: prognoza i šta poneti|A flight, train or hotel from your calendar: forecast and what to pack|Flug, Zug oder Hotel aus dem Kalender: Wetter und was du einpackst|Repülő, vonat vagy szálloda a naptárból: előrejelzés és mit vigyél
Gužva do posla i kuće|Traffic to work and home|Verkehr zur Arbeit und nach Hause|Forgalom a munkába és haza
Otvara put u Google mapama|Opens the route in Google Maps|Öffnet die Route in Google Maps|Megnyitja az utat a Google Térképen
Gde je auto parkiran|Where your car is parked|Wo dein Auto steht|Hol parkol az autó
Zapamti mesto i vodi te nazad|Saves the spot and takes you back|Merkt sich den Ort und führt dich zurück|Megjegyzi a helyet, és visszavezet
Komunikacija|Communication|Kommunikation|Kapcsolattartás
Ljudi sa kojima želiš da se čuješ|People you want to keep in touch with|Menschen, mit denen du in Kontakt bleiben willst|Akikkel tartani szeretnéd a kapcsolatot
Podseti te kad se dugo niste čuli|Reminds you when it has been a while|Erinnert dich, wenn ihr lange nicht gesprochen habt|Szól, ha rég nem beszéltetek
Uređaji|Devices|Geräte|Eszközök
Baterije slušalica i sata|Earbud and watch batteries|Akkus von Kopfhörern und Uhr|Fülhallgató és óra akkuja
Povezani Bluetooth uređaji i telefon|Paired Bluetooth devices and the phone|Gekoppelte Bluetooth-Geräte und das Handy|Párosított Bluetooth-eszközök és a telefon
Prečica do SmartThings-a|Shortcut to SmartThings|Verknüpfung zu SmartThings|Parancsikon a SmartThingshez
Zabava|Entertainment|Unterhaltung|Szórakozás
Iz izvora koji izabereš|From the source you choose|Aus der Quelle, die du wählst|Az általad választott forrásból
Muzika|Music|Musik|Zene
Predlozi za Spotify prema danu i vremenu|Spotify ideas for the time of day and weather|Spotify-Ideen passend zu Tageszeit und Wetter|Spotify-ötletek a napszakhoz és az időjáráshoz
YouTube|YouTube|YouTube|YouTube
Novi snimci kanala koje izabereš|New videos from channels you choose|Neue Videos von Kanälen, die du wählst|Új videók a választott csatornáktól
Ideja za sliku|Picture idea|Bildidee|Képötlet
Svaki dan opis za Gemini (Nano Banana)|A new prompt for Gemini every day (Nano Banana)|Jeden Tag eine Beschreibung für Gemini (Nano Banana)|Minden nap egy leírás a Gemininek (Nano Banana)
Nedeljno|Weekly|Wöchentlich|Hetente
Na dve nedelje|Every two weeks|Alle zwei Wochen|Kéthetente
Podsetnici ne stižu|Reminders are not arriving|Erinnerungen kommen nicht an|Az emlékeztetők nem érkeznek meg
Podsetnici mogu da kasne|Reminders can be late|Erinnerungen können zu spät kommen|Az emlékeztetők késhetnek
Telefon je isključio obaveštenja za Pregled.|Your phone turned off notifications for Pregled.|Dein Handy hat die Mitteilungen für Pregled ausgeschaltet.|A telefonod kikapcsolta a Pregled értesítéseit.
Telefon sme da ih pomeri za više minuta.|Your phone may delay them by several minutes.|Dein Handy darf sie um mehrere Minuten verschieben.|A telefonod több perccel is eltolhatja őket.
Popravi|Fix|Beheben|Javítás
Otvori put|Open route|Route öffnen|Útvonal megnyitása
Kalendar nije povezan, pa vidi samo obaveze.|Your calendar is not connected, so it only sees your to-dos.|Dein Kalender ist nicht verbunden, deshalb zählen nur deine Aufgaben.|A naptárad nincs csatlakoztatva, ezért csak a teendőidet látja.
Danas nema ničega u rasporedu.|There is nothing on the schedule today.|Heute steht nichts an.|Mára nincs semmi a programban.
Pojavi se ujutru i uveče.|Shows up in the morning and evening.|Erscheint morgens und abends.|Reggel és este jelenik meg.
Narednih dana nema ničega u rasporedu.|There is nothing on the schedule in the next few days.|In den nächsten Tagen steht nichts an.|A következő napokban nincs semmi a programban.
Još nema upisanih datuma. Dodaj ih u Obavezama.|No dates yet. Add them under To-dos.|Noch keine Daten. Füge sie unter Aufgaben hinzu.|Még nincs dátum. A Teendőknél adhatsz hozzá.
Još nema upisanih računa. Dodaj ih u Obavezama.|No bills yet. Add them under To-dos.|Noch keine Rechnungen. Füge sie unter Aufgaben hinzu.|Még nincs számla. A Teendőknél adhatsz hozzá.
Ništa ne treba da platiš narednih 7 dana.|Nothing is due in the next 7 days.|In den nächsten 7 Tagen ist nichts fällig.|A következő 7 napban semmit nem kell fizetned.
Još nema navika. Dodaj ih u Obavezama.|No habits yet. Add them under To-dos.|Noch keine Gewohnheiten. Füge sie unter Aufgaben hinzu.|Még nincs szokás. A Teendőknél adhatsz hozzá.
Pojavi se uveče.|Shows up in the evening.|Erscheint abends.|Este jelenik meg.
Još nije povezano.|Not connected yet.|Noch nicht verbunden.|Még nincs csatlakoztatva.
Trenutno nema opasnog vremena.|No dangerous weather right now.|Zurzeit kein gefährliches Wetter.|Jelenleg nincs veszélyes időjárás.
Nema putovanja u kalendaru ni u obavezama.|No trips in your calendar or to-dos.|Keine Reise im Kalender oder in den Aufgaben.|Nincs utazás a naptárban vagy a teendők között.
Upiši adrese ispod.|Enter your addresses below.|Trag unten deine Adressen ein.|Írd be lent a címeidet.
Dodaj prvu osobu ispod.|Add the first person below.|Füge unten die erste Person hinzu.|Add hozzá lent az első személyt.
Ni sa kim još nije prošlo previše vremena.|It has not been too long with anyone yet.|Bei niemandem ist es schon zu lange her.|Még senkivel sem telt el túl sok idő.
Dodaj prvi kanal ispod.|Add the first channel below.|Füge unten den ersten Kanal hinzu.|Add hozzá lent az első csatornát.
Podsetnici|Reminders|Erinnerungen|Emlékeztetők
Ovde vidiš da li podsetnici i widgeti zaista rade na ovom telefonu.|See here whether reminders and widgets really work on this phone.|Hier siehst du, ob Erinnerungen und Widgets auf diesem Handy wirklich funktionieren.|Itt látod, hogy az emlékeztetők és a widgetek tényleg működnek-e ezen a telefonon.
Uključena su.|They are on.|Sie sind an.|Be vannak kapcsolva.
Isključena su, pa podsetnici ne stižu.|They are off, so reminders do not arrive.|Sie sind aus, deshalb kommen keine Erinnerungen an.|Ki vannak kapcsolva, ezért nem érkeznek emlékeztetők.
Tačno u minut|On the minute|Auf die Minute genau|Percre pontosan
Podsetnik stiže u zakazano vreme.|Reminders arrive at the set time.|Erinnerungen kommen zur eingestellten Zeit.|Az emlékeztetők a beállított időben érkeznek.
Telefon sme da ga pomeri za više minuta.|Your phone may delay them by several minutes.|Dein Handy darf sie um mehrere Minuten verschieben.|A telefonod több perccel is eltolhatja őket.
Baterija|Battery|Akku|Akkumulátor
Štednja baterije ne gasi Pregled.|Battery saving does not stop Pregled.|Der Akkusparmodus stoppt Pregled nicht.|Az energiatakarékosság nem állítja le a Pregledet.
Telefon sme da uspava Pregled, pa podsetnici i widgeti kasne.|Your phone may put Pregled to sleep, which delays reminders and widgets.|Dein Handy darf Pregled schlafen legen. Dann kommen Erinnerungen und Widgets zu spät.|A telefonod elaltathatja a Pregledet, ezért az emlékeztetők és a widgetek késnek.
Dodirni dugme, pa „Baterija“, i izaberi „Neograničeno“. Na Samsungu proveri i da Pregled nije među uspavanim aplikacijama.|Tap the button, then “Battery”, and choose “Unrestricted”. On a Samsung, also check that Pregled is not among the sleeping apps.|Tippe auf den Knopf, dann auf „Akku“, und wähle „Nicht eingeschränkt“. Prüfe bei Samsung auch, dass Pregled nicht bei den Apps im Standby steht.|Koppints a gombra, majd az „Akkumulátor” pontra, és válaszd a „Nem korlátozott” lehetőséget. Samsungon nézd meg azt is, hogy a Pregled nincs-e az alvó alkalmazások között.
Otvori podešavanja|Open settings|Einstellungen öffnen|Beállítások megnyitása
Trenutno nijedan podsetnik nije zakazan.|No reminder is scheduled right now.|Zurzeit ist keine Erinnerung geplant.|Jelenleg nincs beállított emlékeztető.
Pošalji probni podsetnik|Send a test reminder|Testerinnerung senden|Próbaemlékeztető küldése
Stiže za 10 sekundi. Zaključaj ekran i sačekaj.|It arrives in 10 seconds. Lock the screen and wait.|Sie kommt in 10 Sekunden. Sperr den Bildschirm und warte.|10 másodperc múlva érkezik. Zárold a képernyőt, és várj.
Javi mi i za|Also notify me about|Informiere mich auch über|Erről is értesíts
Račune i pretplate|Bills and subscriptions|Rechnungen und Abos|Számlák és előfizetések
Rođendane i datume|Birthdays and dates|Geburtstage und Daten|Születésnapok és dátumok
Opasno vreme|Dangerous weather|Gefährliches Wetter|Veszélyes időjárás
Kad se više podsetnika poklopi, stižu kao jedno obaveštenje.|When several reminders fall at the same time, they arrive as one notification.|Fallen mehrere Erinnerungen zusammen, kommen sie als eine Mitteilung.|Ha több emlékeztető egybeesik, egy értesítésként érkeznek.
Sledeće: {0}, {1}{2} u {3}. Ukupno zakazano: {4}.|Next: {0}, {1}{2} at {3}. Scheduled in total: {4}.|Als Nächstes: {0}, {1}{2} um {3}. Insgesamt geplant: {4}.|Következő: {0}, {1}{2}, {3}. Összesen beállítva: {4}.
Prethodni mesec|Previous month|Vorheriger Monat|Előző hónap
Sledeći mesec|Next month|Nächster Monat|Következő hónap
Svaki dan|Every day|Jeden Tag|Minden nap
poslednjeg dana|on the last day|am letzten Tag|az utolsó napon
Poslednjeg dana u mesecu|On the last day of the month|Am letzten Tag des Monats|A hónap utolsó napján
Na {0}|Every {0}|Im Abstand von {0}|Ismétlődés: {0}
Svakog {0}. u mesecu|Monthly on day {0}|Monatlich am {0}.|Minden hónap {0}. napján
Podsetnici rade|Reminders work|Erinnerungen funktionieren|Az emlékeztetők működnek
Ovo je proba iz Pregleda.|This is a test from Pregled.|Das ist ein Test von Pregled.|Ez egy próba a Pregledtől.
Sva ponavljanja|All repeats|Alle Wiederholungen|Minden ismétlődés
Počinje|Starts|Beginnt|Kezdete
Drugi dan|Another day|Anderer Tag|Másik nap
Poslednji dan|Last day|Letzter Tag|Utolsó nap
Češće|More often|Öfter|Gyakrabban
Ređe|Less often|Seltener|Ritkábban
Ostala ponavljanja ostaju kako jesu.|The other repeats stay as they are.|Die anderen Wiederholungen bleiben, wie sie sind.|A többi ismétlődés változatlan marad.
Samo {0} {1}|Only {0} {1}|Nur {0} {1}|Csak {0} {1}
{0}. u mesecu|Day {0} of the month|{0}. des Monats|A hónap {0}. napja
Kartica se pojavi samo kada ima šta da kaže. Ispod uključene piše zašto je sada nema.|A card appears only when it has something to say. If one is on but not showing, the reason is under it.|Eine Karte erscheint nur, wenn sie etwas zu sagen hat. Ist sie an, aber nicht zu sehen, steht der Grund darunter.|Egy kártya csak akkor jelenik meg, ha van mondanivalója. Ha be van kapcsolva, de nem látszik, alatta olvasod az okát.
Da li podsetnici stižu|Are reminders arriving|Kommen Erinnerungen an|Megérkeznek-e az emlékeztetők
Provera, proba i o čemu da te obavesti|Check, test and choose what to be told about|Prüfen, testen und auswählen, worüber|Ellenőrzés, próba és az értesítések témái
{0} od {1} ove nedelje|{0} of {1} this week|{0} von {1} diese Woche|{0} / {1} ezen a héten
Koliko puta nedeljno|How many times a week|Wie oft pro Woche|Hetente hányszor
Sve vesti su sakrivene rečima ispod.|All news is hidden by the words below.|Alle Nachrichten sind durch die Wörter unten ausgeblendet.|Az alábbi szavak minden hírt elrejtenek.
Ne prikazuj vesti o|Hide news about|Nachrichten ausblenden über|Hírek elrejtése erről
Reč, na primer fudbal|A word, for example football|Ein Wort, zum Beispiel Fußball|Egy szó, például foci
Reč koju ne želiš u vestima|A word you do not want in the news|Ein Wort, das du nicht in den Nachrichten willst|Egy szó, amelyet nem szeretnél a hírekben
Sakrij|Hide|Ausblenden|Elrejtés
Ponovo prikazuj: {0}|Show again: {0}|Wieder anzeigen: {0}|Újra mutasd: {0}
Ne ponavlja se|Does not repeat|Einmalig|Nem ismétlődik
Na više dana|Every few days|Alle paar Tage|Néhány naponta
Sakriveno: {0}.|Hidden: {0}.|Ausgeblendet: {0}.|Elrejtve: {0}.
Obnavlja se: {0}|Renews on {0}|Verlängert sich am {0}|Megújul: {0}
Važi do: {0}|Valid until {0}|Gültig bis {0}|Érvényes: {0}
Otkazano. Važi do: {0}|Cancelled. Valid until {0}|Gekündigt. Gültig bis {0}|Lemondva. Érvényes: {0}
Plaćanje nije prošlo. Proveri karticu u Google Play-u da ne izgubiš plan.|The payment failed. Check your card in Google Play so you don't lose the plan.|Die Zahlung ist fehlgeschlagen. Prüfe deine Karte in Google Play, damit du den Tarif nicht verlierst.|A fizetés nem sikerült. Ellenőrizd a kártyádat a Google Playben, hogy ne veszítsd el a csomagot.
Plaćanje nije prošlo, pa plan ne važi. Proveri karticu u Google Play-u.|The payment failed, so the plan is off. Check your card in Google Play.|Die Zahlung ist fehlgeschlagen, daher ist der Tarif aus. Prüfe deine Karte in Google Play.|A fizetés nem sikerült, ezért a csomag nem él. Ellenőrizd a kártyádat a Google Playben.
Pretplata je pauzirana. Nastavi je u Google Play-u.|Your subscription is paused. Resume it in Google Play.|Dein Abo ist pausiert. Setze es in Google Play fort.|Az előfizetésed szünetel. Folytasd a Google Playben.
Provera kupovine trenutno ne radi. Plan će se pojaviti sam čim proradi.|The purchase can't be checked right now. Your plan will appear by itself once it can.|Der Kauf kann gerade nicht geprüft werden. Dein Tarif erscheint von selbst, sobald es wieder geht.|A vásárlás most nem ellenőrizhető. A csomagod magától megjelenik, amint újra működik.
Na ovom Google nalogu nema pretplate za Pregled.|This Google account has no Pregled subscription.|Dieses Google-Konto hat kein Pregled-Abo.|Ezen a Google-fiókon nincs Pregled-előfizetés.
Ova pretplata više ne važi.|This subscription is no longer valid.|Dieses Abo ist nicht mehr gültig.|Ez az előfizetés már nem érvényes.
Ova pretplata pripada drugom Pregled nalogu. Prijavi se njim, ili je tamo otkaži.|This subscription belongs to another Pregled account. Sign in with that one, or cancel it there.|Dieses Abo gehört zu einem anderen Pregled-Konto. Melde dich damit an oder kündige es dort.|Ez az előfizetés egy másik Pregled-fiókhoz tartozik. Jelentkezz be azzal, vagy mondd le ott.
Već imaš pretplatu na ovom nalogu. Novu Google vraća sam za tri dana.|You already have a subscription on this account. Google refunds the new one by itself within three days.|Du hast auf diesem Konto schon ein Abo. Google erstattet das neue innerhalb von drei Tagen von selbst.|Ezen a fiókon már van előfizetésed. Az újat a Google három napon belül magától visszatéríti.
Google čeka uplatu. Plan počinje čim stigne.|Google is waiting for the payment. Your plan starts as soon as it arrives.|Google wartet auf die Zahlung. Dein Tarif beginnt, sobald sie da ist.|A Google a fizetésre vár. A csomagod azonnal indul, amint megérkezik.
Plan je aktivan.|Your plan is active.|Dein Tarif ist aktiv.|A csomagod aktív.
Hvala! Plan je aktivan.|Thank you! Your plan is active.|Danke! Dein Tarif ist aktiv.|Köszönjük! A csomagod aktív.
Nema veze sa Google Play-om. Proveri internet.|Can't reach Google Play. Check your internet.|Google Play ist nicht erreichbar. Prüfe deine Internetverbindung.|A Google Play nem érhető el. Ellenőrizd az internetet.
Google Play nije završio kupovinu. Pokušaj ponovo.|Google Play did not finish the purchase. Try again.|Google Play hat den Kauf nicht abgeschlossen. Versuch es noch einmal.|A Google Play nem fejezte be a vásárlást. Próbáld újra.
Google Play nije otvoren.|Google Play did not open.|Google Play wurde nicht geöffnet.|A Google Play nem nyílt meg.
Probaj besplatno|Try it for free|Kostenlos testen|Próbáld ki ingyen
Upravljaj pretplatom|Manage subscription|Abo verwalten|Előfizetés kezelése
Novi plan važi odmah, a Google preračuna ono što si već platio.|The new plan starts right away, and Google counts what you already paid towards it.|Der neue Tarif gilt sofort, und Google rechnet an, was du schon bezahlt hast.|Az új csomag azonnal él, és a Google beszámítja, amit már kifizettél.
{0} godišnje|{0} a year|{0} pro Jahr|{0} évente
{0} mesečno|{0} a month|{0} pro Monat|{0} havonta
Pretplata se sama obnavlja dok je ne otkažeš. Otkazuješ je kad hoćeš u Google Play-u, a plan važi do kraja plaćenog perioda. Plaćanje i kartica su kod Google-a, Pregled ih ne vidi.|The subscription renews by itself until you cancel it. You can cancel any time in Google Play, and the plan stays until the end of the period you paid for. Google handles the payment and your card, Pregled never sees them.|Das Abo verlängert sich, bis du es kündigst. Du kannst jederzeit in Google Play kündigen, und der Tarif gilt bis zum Ende des bezahlten Zeitraums. Zahlung und Karte liegen bei Google, Pregled sieht sie nie.|Az előfizetés magától megújul, amíg le nem mondod. Bármikor lemondhatod a Google Playben, és a csomag a kifizetett időszak végéig él. A fizetést és a kártyádat a Google kezeli, a Pregled sosem látja.
Na iPhone-u se plan još ne može kupiti. Plan kupljen na Android telefonu važi i ovde, uz isti nalog.|Plans can't be bought on iPhone yet. A plan bought on an Android phone works here too, with the same account.|Auf dem iPhone kann man noch keinen Tarif kaufen. Ein auf einem Android-Handy gekaufter Tarif gilt auch hier, mit demselben Konto.|iPhone-on még nem lehet csomagot venni. Az androidos telefonon vett csomag itt is él, ugyanazzal a fiókkal.
Vrati kupovinu|Restore purchase|Kauf wiederherstellen|Vásárlás visszaállítása
Google i dalje naplaćuje pretplatu kad obrišeš nalog. Prvo je otkaži u Google Play-u.|Google keeps charging for the subscription after you delete your account. Cancel it in Google Play first.|Google berechnet das Abo weiter, auch wenn du dein Konto löschst. Kündige es zuerst in Google Play.|A Google a fiókod törlése után is felszámítja az előfizetést. Előbb mondd le a Google Playben.
Koraci#cilj|Steps|Schritte|Lépések
Završeno|Done|Erledigt|Kész
Složi mi dan|Plan my day|Plane meinen Tag|Tervezd meg a napomat
Složi|Plan it|Planen|Tervezés
Tvoja nedelja|Your week|Deine Woche|A heted
Pogledaj|View|Ansehen|Megnézem
{0} bez vremena. Pregled ih stavlja u slobodno vreme.|{0} without a time. Pregled fits them into your free time.|{0} ohne Uhrzeit. Pregled legt sie in deine freie Zeit.|{0} időpont nélkül. A Pregled beilleszti őket a szabad idődbe.
Raspored je upisan: {0}|Schedule saved: {0}|Zeitplan gespeichert: {0}|Napirend mentve: {0}
Još nije završeno, a bilo je u {0}.|Not done yet, it was due at {0}.|Noch nicht erledigt, war um {0} geplant.|Még nincs kész, {0}-ra volt tervezve.
Već imaš Google pretplatu, pa besplatni dani ne važe.|You already have a Google subscription, so the free days don't apply.|Du hast schon ein Google-Abo, daher gelten die Gratistage nicht.|Már van Google-előfizetésed, ezért az ingyenes napok nem érvényesek.
Upiši cilj.|Type your goal.|Gib dein Ziel ein.|Írd be a célod.
AI nije mogao da podeli ovo na korake. Napiši cilj malo konkretnije.|AI couldn't split this into steps. Make the goal a bit more specific.|Die KI konnte das nicht in Schritte teilen. Beschreibe das Ziel etwas genauer.|Az AI nem tudta ezt lépésekre bontani. Írd le a célt kicsit pontosabban.
Cilj u plan|Goal to plan|Vom Ziel zum Plan|Célból terv
Napiši šta hoćeš da postigneš. AI to podeli na male korake sa datumom, a ti izabereš koje da upišeš.|Write what you want to achieve. AI splits it into small steps with dates, and you pick which ones to add.|Schreib, was du erreichen willst. Die KI teilt es in kleine Schritte mit Datum, und du wählst, welche du übernimmst.|Írd le, mit szeretnél elérni. Az AI kis lépésekre bontja dátummal, te pedig kiválasztod, melyiket veszed fel.
Tvoj cilj|Your goal|Dein Ziel|A célod
Na primer: da spremim ispit iz matematike, ili da istrčim 5 km|For example: get ready for my maths exam, or run 5 km|Zum Beispiel: die Matheprüfung vorbereiten oder 5 km laufen|Például: felkészülni a matekvizsgára, vagy lefutni 5 km-t
Koliko vremena imaš|How much time you have|Wie viel Zeit du hast|Mennyi időd van
Nedelju dana|One week|Eine Woche|Egy hét
Dve nedelje|Two weeks|Zwei Wochen|Két hét
Mesec dana|One month|Einen Monat|Egy hónap
Tri meseca|Three months|Drei Monate|Három hónap
Napravi plan, uz Pro|Make a plan, with Pro|Plan erstellen, mit Pro|Terv készítése, Pro csomaggal
Napravi plan|Make a plan|Plan erstellen|Terv készítése
Delim cilj na korake.|Splitting your goal into steps.|Ich teile dein Ziel in Schritte.|Lépésekre bontom a célod.
Napravi drugačiji|Make a different one|Anderen Plan erstellen|Másikat kérek
AI dobija cilj, rok, ono što si mu rekao o sebi i samo broj tvojih obaveza po danu.|AI gets the goal, the deadline, what you told it about yourself and only the number of your to-dos per day.|Die KI bekommt das Ziel, die Frist, was du ihr über dich gesagt hast, und nur die Anzahl deiner Aufgaben pro Tag.|Az AI megkapja a célt, a határidőt, amit magadról mondtál neki, és csak a napi teendőid számát.
Dok ne završim, uz Pro|Until I'm done, with Pro|Bis ich fertig bin, mit Pro|Amíg kész nem lesz, Pro csomaggal
Dok ne završim|Until I'm done|Bis ich fertig bin|Amíg kész nem lesz
Podseća ponovo posle 10 i 30 minuta, pa posle 1, 2 i 4 sata, dok ne štikliraš.|Reminds you again after 10 and 30 minutes, then after 1, 2 and 4 hours, until you tick it off.|Erinnert dich nach 10 und 30 Minuten wieder, dann nach 1, 2 und 4 Stunden, bis du es abhakst.|Újra szól 10 és 30 perc múlva, majd 1, 2 és 4 óra múlva, amíg ki nem pipálod.
Isto kao prethodne nedelje|Same as the week before|Wie in der Woche davor|Ugyanannyi, mint az előző héten
od svega sa spiska|of everything on your list|von allem auf deiner Liste|a listád egészéből
najbolji dan|best day|bester Tag|legjobb nap
najbolji dan: {0}|best day: {0}|bester Tag: {0}|legjobb nap: {0}
Ova nedelja|This week|Diese Woche|Ez a hét
Prošla nedelja|Last week|Letzte Woche|Múlt hét
Pre dve nedelje|Two weeks ago|Vor zwei Wochen|Két hete
završenih obaveza|to-dos done|erledigte Aufgaben|elvégzett teendő
Kad štikliraš obavezu, ovde se broji.|When you tick off a to-do, it counts here.|Wenn du eine Aufgabe abhakst, zählt sie hier.|Ha kipipálsz egy teendőt, itt számít.
Najviše završavaš ujutru|You get the most done in the morning|Morgens schaffst du am meisten|Reggel végzel a legtöbbel
Najviše završavaš preko dana|You get the most done during the day|Tagsüber schaffst du am meisten|Napközben végzel a legtöbbel
Najviše završavaš uveče|You get the most done in the evening|Abends schaffst du am meisten|Este végzel a legtöbbel
Tada stavi ono što je najteže.|Put the hardest things there.|Leg das Schwerste in diese Zeit.|Tedd akkorra a legnehezebbet.
Savet za narednu nedelju|Advice for next week|Tipp für nächste Woche|Tanács a jövő hétre
Ceo izveštaj je uz Pro|The full report comes with Pro|Den ganzen Bericht gibt es mit Pro|A teljes jelentés a Pro csomagban van
Poređenje sa prošlom nedeljom, tvoj najbolji dan i deo dana, navike i savet AI-ja za narednu nedelju.|A comparison with last week, your best day and time of day, habits, and AI advice for next week.|Vergleich mit letzter Woche, dein bester Tag und deine beste Tageszeit, Gewohnheiten und ein KI-Tipp für nächste Woche.|Összevetés a múlt héttel, a legjobb napod és napszakod, szokások és AI-tanács a jövő hétre.
Pogledaj planove|View plans|Pläne ansehen|Csomagok megtekintése
Izveštaj se pravi na telefonu. Za savet AI dobija brojeve i nazive navika, uz ono što inače zna o tebi.|The report is made on your phone. For the advice, AI gets the numbers and habit names, plus what it already knows about you.|Der Bericht entsteht auf deinem Handy. Für den Tipp bekommt die KI die Zahlen und die Namen der Gewohnheiten, dazu das, was sie sonst über dich weiß.|A jelentés a telefonodon készül. A tanácshoz az AI a számokat és a szokások nevét kapja meg, azzal együtt, amit amúgy is tud rólad.
{0} više nego prethodne nedelje|{0} more than the week before|{0} mehr als in der Woche davor|{0} több, mint az előző héten
{0} manje nego prethodne nedelje|{0} fewer than the week before|{0} weniger als in der Woche davor|{0} kevesebb, mint az előző héten
{0} od {1}|{0} of {1}|{0} von {1}|{0} / {1}
Obaveze bez vremena staju u slobodno vreme između onoga što je već zakazano. Ništa se ne menja dok ne dodirneš Upiši.|To-dos without a time go into the free time between what's already scheduled. Nothing changes until you tap Add.|Aufgaben ohne Uhrzeit kommen in die freie Zeit zwischen dem, was schon geplant ist. Nichts ändert sich, bis du auf Eintragen tippst.|Az időpont nélküli teendők a már beütemezettek közti szabad időbe kerülnek. Semmi sem változik, amíg a Beírás gombra nem koppintasz.
Počinjem u|I start at|Ich beginne um|Kezdek
Završavam do|I finish by|Ich höre auf um|Végzek eddig
Šta treba da stane|What needs to fit|Was hineinpassen soll|Minek kell beleférnie
Trajanje: {0} min|Duration: {0} min|Dauer: {0} min|Időtartam: {0} perc
Menja trajanje|Changes the duration|Ändert die Dauer|Módosítja az időtartamot
Nema obaveza bez vremena. Dodaj ih u Obaveze, pa se vrati.|No to-dos without a time. Add them in To-dos, then come back.|Keine Aufgaben ohne Uhrzeit. Füge sie unter Aufgaben hinzu und komm zurück.|Nincs időpont nélküli teendő. Vedd fel őket a Teendőknél, aztán gyere vissza.
Dodirni minute da promeniš koliko traje.|Tap the minutes to change how long it takes.|Tippe auf die Minuten, um die Dauer zu ändern.|Koppints a percekre az időtartam módosításához.
Predlog rasporeda|Suggested schedule|Vorgeschlagener Zeitplan|Javasolt napirend
Već zakazano|Already scheduled|Schon geplant|Már beütemezve
do {0}|until {0}|bis {0}|eddig: {0}
Nije stalo: {0}. Skrati trajanje, završi kasnije ili ostavi za sutra.|Didn't fit: {0}. Shorten it, finish later or leave it for tomorrow.|Passte nicht hinein: {0}. Kürze die Dauer, höre später auf oder lass es für morgen.|Nem fért bele: {0}. Rövidítsd le, végezz később, vagy hagyd holnapra.
Upiši uz Pro|Add with Pro|Eintragen mit Pro|Beírás Pro csomaggal
Besplatno još: {0}. Uz Pro nema ograničenja.|Free uses left: {0}. No limit with Pro.|Noch gratis: {0}. Mit Pro ohne Limit.|Ingyenes még: {0}. A Pro csomagban nincs korlát.
Besplatna slaganja su potrošena. Uz Pro nema ograničenja.|You've used your free plans. No limit with Pro.|Deine Gratisplanungen sind aufgebraucht. Mit Pro ohne Limit.|Az ingyenes tervezések elfogytak. A Pro csomagban nincs korlát.
Pregled planira umesto tebe.|Pregled does the planning for you.|Pregled plant für dich.|A Pregled tervez helyetted.
Složi mi dan: obaveze same stanu u slobodno vreme, bez ograničenja|Plan my day: to-dos fit themselves into your free time, no limit|Plane meinen Tag: Aufgaben legen sich selbst in deine freie Zeit, ohne Limit|Tervezd meg a napomat: a teendők maguktól beférnek a szabad idődbe, korlát nélkül
Složi mi dan, {0} puta za probu|Plan my day, {0} tries|Plane meinen Tag, {0} Mal zum Testen|Tervezd meg a napomat, {0} próba
Cilj u plan: AI ga podeli na korake sa datumom|Goal to plan: AI splits it into steps with dates|Vom Ziel zum Plan: die KI teilt es in Schritte mit Datum|Célból terv: az AI dátumozott lépésekre bontja
Podsetnik koji ne odustaje dok ne završiš|A reminder that doesn't give up until you're done|Eine Erinnerung, die nicht aufgibt, bis du fertig bist|Emlékeztető, amely nem adja fel, amíg kész nem vagy
Nedeljni izveštaj, sa savetom za narednu nedelju|Weekly report, with advice for next week|Wochenbericht mit Tipp für nächste Woche|Heti jelentés, tanáccsal a jövő hétre
Besplatni dani važe jednom. Ako otkažeš pre kraja, ništa se ne naplaćuje.|The free days work once. Cancel before they end and you pay nothing.|Die Gratistage gelten einmal. Kündigst du vor dem Ende, zahlst du nichts.|Az ingyenes napok egyszer járnak. Ha a végük előtt lemondod, nem fizetsz semmit.
{0} dana besplatno, pa {1}|{0} days free, then {1}|{0} Tage gratis, dann {1}|{0} nap ingyen, aztán {1}
AI alati: ciljevi, plan nedelje, pisanje, sažimanje i prevod, {0} dnevno|AI tools: goals, week plan, writing, summaries and translation, {0} a day|KI-Werkzeuge: Ziele, Wochenplan, Schreiben, Zusammenfassen und Übersetzen, {0} pro Tag|AI-eszközök: célok, heti terv, írás, összefoglalás és fordítás, napi {0}
Za ciljeve, plan nedelje, pisanje, sažimanje i prevod.|For goals, week plans, writing, summaries and translation.|Für Ziele, Wochenplan, Schreiben, Zusammenfassen und Übersetzen.|Célokhoz, heti tervhez, íráshoz, összefoglaláshoz és fordításhoz.
Za ciljeve, plan nedelje, pisanje, sažimanje i prevod, uz plan Pro.|For goals, week plans, writing, summaries and translation, with the Pro plan.|Für Ziele, Wochenplan, Schreiben, Zusammenfassen und Übersetzen, mit dem Pro-Plan.|Célokhoz, heti tervhez, íráshoz, összefoglaláshoz és fordításhoz, a Pro csomaggal.
Kad ima više obaveza bez vremena|When several to-dos have no time|Wenn mehrere Aufgaben keine Uhrzeit haben|Ha több teendőnek nincs időpontja
Nedeljni izveštaj|Weekly report|Wochenbericht|Heti jelentés
Nedeljom uveče i ponedeljkom|Sunday evening and Monday|Sonntagabend und Montag|Vasárnap este és hétfőn
Pojavi se kad imaš bar dve obaveze bez vremena, do 20h.|Shows up when you have at least two to-dos without a time, until 20:00.|Erscheint, wenn du mindestens zwei Aufgaben ohne Uhrzeit hast, bis 20 Uhr.|Akkor jelenik meg, ha legalább két időpont nélküli teendőd van, 20 óráig.
Stiže nedeljom uveče i ponedeljkom, kad nešto završiš.|Comes on Sunday evening and Monday, once you've finished something.|Kommt Sonntagabend und Montag, sobald du etwas erledigt hast.|Vasárnap este és hétfőn érkezik, ha már elvégeztél valamit.
Rezime dana|Day summary|Tagesüberblick|Napi összefoglaló
Zdravo! Ovako ću ti čitati pregled dana i odgovore.|Hi! This is how I'll read your day and my answers.|Hallo! So lese ich dir deinen Tag und meine Antworten vor.|Szia! Így fogom felolvasni a napodat és a válaszaimat.
Ovaj glas trenutno ne radi. Izaberi drugi.|This voice isn't working right now. Pick another one.|Diese Stimme funktioniert gerade nicht. Wähle eine andere.|Ez a hang most nem működik. Válassz másikat.
Vrlo prirodan|Very natural|Sehr natürlich|Nagyon természetes
Prirodan|Natural|Natürlich|Természetes
Osnovni|Basic|Einfach|Alap
treba mu internet|needs internet|braucht Internet|internet kell hozzá
radi bez interneta|works offline|funktioniert offline|internet nélkül is működik
Glas|Voice|Stimme|Hang
Dodirni glas da ga čuješ. Ovim glasom ti asistent odgovara i čita pregled dana.|Tap a voice to hear it. The assistant uses it to answer you and read your day.|Tippe auf eine Stimme, um sie zu hören. Damit antwortet der Assistent und liest deinen Tag vor.|Koppints egy hangra, hogy meghallgasd. Ezzel válaszol az asszisztens, és ezzel olvassa fel a napodat.
Najbolji na telefonu|Best on this phone|Beste auf diesem Handy|A legjobb ezen a telefonon
Uz glas kome treba internet, tekst koji se čita ide firmi koja je napravila glas, najčešće Google-u.|With a voice that needs internet, the text being read goes to the company that made the voice, usually Google.|Bei einer Stimme, die Internet braucht, geht der vorgelesene Text an den Anbieter der Stimme, meist Google.|Ha a hanghoz internet kell, a felolvasott szöveg a hang készítőjéhez kerül, ez többnyire a Google.
Brzina|Speed|Tempo|Sebesség
Sporije|Slower|Langsamer|Lassabb
Obično|Normal|Normal|Normál
Brže|Faster|Schneller|Gyorsabb
Još glasova|More voices|Weitere Stimmen|További hangok
Glasovi se besplatno preuzimaju u podešavanjima telefona. Izaberi „Google“, pa zupčanik, pa „Instaliraj glasovne podatke“.|Voices are free to download in the phone settings. Choose “Google”, then the gear, then “Install voice data”.|Stimmen lädst du kostenlos in den Handy-Einstellungen. Wähle „Google“, dann das Zahnrad, dann „Sprachdaten installieren“.|A hangok ingyen letölthetők a telefon beállításaiban. Válaszd a „Google” lehetőséget, majd a fogaskereket, végül a „Hangadatok telepítése” pontot.
Otvori podešavanja glasa|Open voice settings|Stimmeinstellungen öffnen|Hangbeállítások megnyitása
Podešavanja nisu otvorena. Potraži „Tekst u govor“ u podešavanjima telefona.|The settings didn't open. Look for “Text-to-speech” in the phone settings.|Die Einstellungen wurden nicht geöffnet. Suche in den Handy-Einstellungen nach „Text-in-Sprache“.|A beállítások nem nyíltak meg. Keresd a „Szövegfelolvasás” pontot a telefon beállításaiban.
Ništa hitno ne čeka. Uživaj u danu.|Nothing urgent is waiting. Enjoy your day.|Nichts Dringendes wartet. Genieß den Tag.|Semmi sürgős nem vár. Élvezd a napot.
Ništa hitno ne čeka. Odmori se.|Nothing urgent is waiting. Get some rest.|Nichts Dringendes wartet. Ruh dich aus.|Semmi sürgős nem vár. Pihenj egyet.
Bez vremena: {0}{1}.|No time set: {0}{1}.|Ohne Uhrzeit: {0}{1}.|Időpont nélkül: {0}{1}.
Sutra prvo: {0} u {1}.|First thing tomorrow: {0} at {1}.|Morgen zuerst: {0} um {1}.|Holnap először: {0}, {1}.
I još {0}.|And {0} more.|Und {0} weitere.|És még {0}.
Poveži svoj mejl|Connect your email|Verbinde deine E-Mail|Kösd be az e-mailedet
Odgovori|Reply|Antworten|Válasz
Tvoj mejl|Your email|Deine E-Mail|Az e-mailed
AI sam čita nove mejlove|The AI reads new emails by itself|Die KI liest neue E-Mails von selbst|Az AI magától elolvassa az új leveleket
Kako asistent zvuči|How the assistant sounds|Wie der Assistent klingt|Hogyan szól az asszisztens
Sažetke važnih mejlova AI koristi i u rezimeu dana i u razgovoru, ako si dozvolio da zna tvoj dan.|The AI also uses summaries of important emails in your day summary and in chat, if you let it know your day.|Die KI nutzt Zusammenfassungen wichtiger E-Mails auch im Tagesüberblick und im Gespräch, wenn du ihr deinen Tag freigegeben hast.|Az AI a fontos levelek összefoglalóit a napi összefoglalóban és a beszélgetésben is használja, ha engedélyezted, hogy ismerje a napodat.

Troškovi|Spending|Ausgaben|Kiadások
Svi troškovi|All spending|Alle Ausgaben|Összes kiadás
Novi trošak|New expense|Neue Ausgabe|Új kiadás
Izmeni trošak|Edit expense|Ausgabe bearbeiten|Kiadás szerkesztése
Dodaj: kafa 250|Add: coffee 4.50|Neu: Kaffee 3,50|Új: kávé 900
Ovaj mesec|This month|Dieser Monat|Ez a hónap
Prošli mesec|Last month|Letzter Monat|Múlt hónap
Potrošeno, {0}|Spent, {0}|Ausgegeben, {0}|Elköltve, {0}
i još {0}|plus {0}|plus {0}|és még {0}
{0} više nego do ovog dana prethodnog meseca.|{0} more than by this day last month.|{0} mehr als bis zu diesem Tag im Vormonat.|{0}: ennyivel több, mint az előző hónapban eddig a napig.
{0} manje nego do ovog dana prethodnog meseca.|{0} less than by this day last month.|{0} weniger als bis zu diesem Tag im Vormonat.|{0}: ennyivel kevesebb, mint az előző hónapban eddig a napig.
Limit i plaćanja sa kartice, uz Pro|Limit and card payments, with Pro|Limit und Kartenzahlungen, mit Pro|Limit és kártyás fizetések, Próval
Limit i plaćanja sa kartice|Limit and card payments|Limit und Kartenzahlungen|Limit és kártyás fizetések
Postavi mesečni limit|Set a monthly limit|Monatslimit festlegen|Havi limit beállítása
Na šta ide|Where it goes|Wofür|Mire megy el
Vidi na šta ti ide novac|See where your money goes|Sieh, wofür dein Geld draufgeht|Nézd meg, mire megy el a pénzed
Pro deli troškove po grupama, čuva mesečni limit i sam upisuje plaćanja iz poruka banke.|Pro sorts your spending into groups, keeps a monthly limit and adds payments from your bank's messages by itself.|Pro ordnet deine Ausgaben in Gruppen, achtet auf ein Monatslimit und trägt Zahlungen aus Banknachrichten selbst ein.|A Pro csoportokba rendezi a kiadásaidat, figyeli a havi limitet, és magától beírja a fizetéseket a bank üzeneteiből.
Iz poruke|From a message|Aus einer Nachricht|Üzenetből
Upiši na šta je otišlo i koliko, na primer „gorivo 5000 juče“. Troškovi ostaju na telefonu.|Write what it was for and how much, for example “fuel 40 yesterday”. Spending stays on your phone.|Schreib, wofür und wie viel, zum Beispiel „Tanken 60 gestern“. Ausgaben bleiben auf dem Handy.|Írd be, mire ment el és mennyi, például „benzin 15000 tegnap”. A kiadások a telefonon maradnak.
Grupa|Group|Gruppe|Csoport
Limit i kartica|Limit and card|Limit und Karte|Limit és kártya
Mesečni limit|Monthly limit|Monatslimit|Havi limit
Na primer: 60000|For example: 600|Zum Beispiel: 600|Például: 200000
Na pregledu vidiš koliko je ostalo i koliko je to dnevno. Kad pređeš 80% ili ceo limit zbog plaćanja karticom, stiže obaveštenje. Prazno polje isključuje limit.|Your brief shows how much is left and how much that is per day. When a card payment takes you over 80% or the whole limit, you get a notification. An empty field turns the limit off.|In der Übersicht siehst du, wie viel übrig ist und wie viel das pro Tag ist. Wenn eine Kartenzahlung 80 % oder das ganze Limit überschreitet, kommt eine Benachrichtigung. Ein leeres Feld schaltet das Limit aus.|Az áttekintésben látod, mennyi maradt, és az mennyi naponta. Ha egy kártyás fizetéssel átléped a 80%-ot vagy a teljes limitet, értesítést kapsz. Az üres mező kikapcsolja a limitet.
Sačuvaj limit|Save limit|Limit speichern|Limit mentése
Plaćanja sa kartice|Card payments|Kartenzahlungen|Kártyás fizetések
Kad platiš karticom i stigne poruka banke, Google Wallet-a ili Samsung Wallet-a, Pregled sam upiše iznos i prodavnicu.|When you pay by card and a message from your bank, Google Wallet or Samsung Wallet arrives, Pregled adds the amount and the shop by itself.|Wenn du mit Karte zahlst und eine Nachricht von deiner Bank, Google Wallet oder Samsung Wallet kommt, trägt Pregled Betrag und Geschäft selbst ein.|Ha kártyával fizetsz, és üzenet jön a banktól, a Google Wallettől vagy a Samsung Wallettől, a Pregled magától beírja az összeget és az üzletet.
Upisuj plaćanja sama|Add payments automatically|Zahlungen automatisch eintragen|Fizetések automatikus beírása
Sve se čita na telefonu, bez AI-ja i bez interneta. Tekst poruke se odmah briše, a ostaju samo iznos, prodavnica i dan. Banke pišu različito, pa povremeno proveri da li je sve tačno.|Everything is read on your phone, without AI and without the internet. The text of the message is deleted right away, and only the amount, the shop and the day stay. Banks write differently, so check now and then that everything is right.|Alles wird auf dem Handy gelesen, ohne KI und ohne Internet. Der Text der Nachricht wird sofort gelöscht, nur Betrag, Geschäft und Tag bleiben. Banken schreiben unterschiedlich, also prüfe ab und zu, ob alles stimmt.|Minden a telefonon történik, AI és internet nélkül. Az üzenet szövege azonnal törlődik, csak az összeg, az üzlet és a nap marad meg. A bankok eltérően írnak, ezért néha ellenőrizd, hogy minden pontos-e.
Reci šta i koliko, na primer: potrošio sam 500 dinara na gorivo.|Say what and how much, for example: I spent 20 dollars on fuel.|Sag, wofür und wie viel, zum Beispiel: Ich habe 20 Euro für Benzin ausgegeben.|Mondd meg, mire és mennyit, például: elköltöttem 5000 forintot benzinre.
Upisan trošak: {0}, {1}.|Expense added: {0}, {1}.|Ausgabe eingetragen: {0}, {1}.|Kiadás beírva: {0}, {1}.
Plaćanje karticom|Card payment|Kartenzahlung|Kártyás fizetés
Limit je potrošen.|The limit is used up.|Das Limit ist aufgebraucht.|A limit elfogyott.
Danas nema upisanih troškova.|No spending written down today.|Heute sind keine Ausgaben eingetragen.|Ma nincs beírt kiadás.
Ovog meseca nema upisanih troškova.|No spending written down this month.|Diesen Monat sind keine Ausgaben eingetragen.|Ebben a hónapban nincs beírt kiadás.
Ostalo je {0}, oko {1} dnevno.|{0} left, about {1} a day.|Noch {0}, etwa {1} pro Tag.|Maradt {0}, naponta körülbelül {1}.
Limit je pređen za {0}.|You are {0} over the limit.|Das Limit ist um {0} überschritten.|{0} összeggel túllépted a limitet.
Danas je potrošeno: {0}.|Spent today: {0}.|Heute ausgegeben: {0}.|Ma elköltve: {0}.
Ovog meseca: {0}.|This month: {0}.|Diesen Monat: {0}.|Ebben a hónapban: {0}.
Mesečni limit je potrošen|Monthly limit used up|Monatslimit aufgebraucht|A havi limit elfogyott
Potrošeno je 80% mesečnog limita|80% of the monthly limit is spent|80 % des Monatslimits sind ausgegeben|A havi limit 80%-a elfogyott
Namirnice|Groceries|Lebensmittel|Élelmiszer
Kafa i hrana napolju|Eating out|Essen gehen|Étterem és kávé
Prevoz|Transport|Verkehr|Közlekedés
Dom i računi|Home and bills|Wohnen und Rechnungen|Otthon és számlák
Zdravlje i nega|Health and care|Gesundheit und Pflege|Egészség és ápolás
Odeća|Clothes|Kleidung|Ruházat
Ostalo|Other|Sonstiges|Egyéb
Pojavi se kad postaviš mesečni limit u Troškovima, uz Pro.|Appears once you set a monthly limit in Spending, with Pro.|Erscheint, sobald du unter Ausgaben ein Monatslimit festlegst, mit Pro.|Akkor jelenik meg, ha a Kiadásoknál havi limitet állítasz be, Próval.
Koliko je ostalo od mesečnog limita|How much of the monthly limit is left|Wie viel vom Monatslimit übrig ist|Mennyi maradt a havi limitből
Fokus|Focus|Fokus|Fókusz
u fokusu|in focus|im Fokus|fókuszban
Fokus je gotov|Focus is done|Fokus ist fertig|A fókusz kész
Pauza|Break|Pause|Szünet
Pauza je gotova|The break is over|Die Pause ist vorbei|Vége a szünetnek
Vreme je za nastavak.|Time to carry on.|Zeit weiterzumachen.|Ideje folytatni.
Još {0}|{0} left|Noch {0}|Még {0}
Možeš da zaključaš telefon. Javiću ti kad bude gotovo.|You can lock your phone. I'll tell you when it's done.|Du kannst das Handy sperren. Ich sage dir Bescheid, wenn es fertig ist.|Lezárhatod a telefont. Szólok, ha kész.
Preskoči pauzu|Skip the break|Pause überspringen|Szünet kihagyása
Prekini|Stop|Beenden|Leállítás
Bravo!|Well done!|Gut gemacht!|Szép munka!
Štikliraj obavezu|Check off the to-do|Aufgabe abhaken|Teendő kipipálása
Novi fokus|New focus|Neuer Fokus|Új fókusz
Izaberi jednu stvar i radi samo nju dok se krug ne isprazni.|Pick one thing and do only that until the circle runs out.|Wähle eine Sache und mach nur die, bis der Kreis leer ist.|Válassz egy dolgot, és csak azzal foglalkozz, amíg a kör ki nem ürül.
Koliko dugo|How long|Wie lange|Mennyi ideig
Besplatno je 25 minuta. Druga trajanja, pauze i pregled nedelje su uz Pro.|25 minutes is free. Other lengths, breaks and the weekly view come with Pro.|25 Minuten sind kostenlos. Andere Längen, Pausen und die Wochenansicht gibt es mit Pro.|A 25 perc ingyenes. A többi időtartam, a szünetek és a heti nézet a Próval jár.
Na čemu radiš|What are you working on|Woran arbeitest du|Min dolgozol
Počni|Start|Starten|Indítás
Pro pokazuje celu nedelju po danima i poređenje sa prošlom.|Pro shows the whole week day by day and compares it with the last one.|Pro zeigt die ganze Woche Tag für Tag und den Vergleich mit der letzten.|A Pro napokra bontva mutatja a hetet, és összeveti az előzővel.
{0}: {1}|{0}: {1}|{0}: {1}|{0}: {1}
Pauza {0} min|{0} min break|{0} Min. Pause|{0} perc szünet
Pauza {0} min, uz Pro|{0} min break, with Pro|{0} Min. Pause, mit Pro|{0} perc szünet, Próval
Prošle nedelje: {0}|Last week: {0}|Letzte Woche: {0}|Múlt héten: {0}
Dnevnik|Diary|Tagebuch|Napló
Uveče pita kakav je bio dan|Asks in the evening how your day was|Fragt abends, wie dein Tag war|Este megkérdezi, milyen volt a napod
Kakav je bio dan?|How was your day?|Wie war dein Tag?|Milyen volt a napod?
Kakav je bio dan, {0}?|How was the day, {0}?|Wie war der Tag, {0}?|Milyen volt a nap, {0}?
Rečenica o danu|A sentence about the day|Ein Satz zum Tag|Egy mondat a napról
Obriši ovaj dan|Delete this day|Diesen Tag löschen|Nap törlése
Upisuješ {0} zaredom.|You've written {0} in a row.|Du schreibst seit {0} in Folge.|{0} óta írsz folyamatosan.
Mesec u bojama|Your month in colors|Dein Monat in Farben|A hónapod színekben
Prosek: {0} od 5|Average: {0} out of 5|Durchschnitt: {0} von 5|Átlag: {0} az 5-ből
Šta ti prija|What does you good|Was dir guttut|Ami jót tesz neked
Vidi šta ti prija|See what does you good|Sieh, was dir guttut|Nézd meg, mi tesz jót neked
Za sada nema jasne razlike između boljih i lošijih dana.|So far there's no clear difference between better and worse days.|Bisher gibt es keinen klaren Unterschied zwischen besseren und schlechteren Tagen.|Egyelőre nincs egyértelmű különbség a jobb és a rosszabb napok között.
Upiši još {0}, pa Pregled poredi bolje i lošije dane.|Write {0} more, and Pregled will compare better and worse days.|Schreib noch {0}, dann vergleicht Pregled bessere und schlechtere Tage.|Írj be még {0}, és a Pregled összeveti a jobb és a rosszabb napokat.
Ovo je poređenje iz tvojih upisa, a ne dokaz da jedno izaziva drugo.|This is a comparison of what you wrote, not proof that one causes the other.|Das ist ein Vergleich deiner Einträge, kein Beweis, dass das eine das andere verursacht.|Ez a bejegyzéseid összevetése, nem bizonyíték arra, hogy az egyik okozza a másikat.
Pro pokazuje mesec u bojama i koje navike, obaveze i dani idu uz tvoje bolje raspoloženje.|Pro shows your month in colors and which habits, to-dos and days go with your better mood.|Pro zeigt deinen Monat in Farben und welche Gewohnheiten, Aufgaben und Tage zu besserer Stimmung gehören.|A Pro színekben mutatja a hónapodat, és azt, mely szokások, teendők és napok járnak jobb hangulattal.
Dnevnik ostaje na telefonu. AI ga ne vidi.|Your diary stays on your phone. The AI doesn't see it.|Dein Tagebuch bleibt auf dem Handy. Die KI sieht es nicht.|A naplód a telefonon marad. Az AI nem látja.
Današnji dan je već upisan.|Today is already written.|Der heutige Tag ist schon eingetragen.|A mai nap már be van írva.
Bolji su ti dani kad je tu: {0}.|Your days are better with: {0}.|Deine Tage sind besser mit: {0}.|Jobbak a napjaid, ha megvan: {0}.
Bolji su ti dani kad završiš bar tri obaveze.|Your days are better when you finish at least three to-dos.|Deine Tage sind besser, wenn du mindestens drei Aufgaben erledigst.|Jobbak a napjaid, ha legalább három teendőt elvégzel.
Bolji su ti dani sa manje obaveza.|Your days are better with fewer to-dos.|Deine Tage sind besser mit weniger Aufgaben.|Jobbak a napjaid, ha kevesebb a teendőd.
Bolji su ti dani kad imaš vreme za fokus.|Your days are better when you have focus time.|Deine Tage sind besser, wenn du Fokuszeit hast.|Jobbak a napjaid, ha van időd a fókuszra.
Vikend ti je bolji od radnih dana.|Your weekends are better than your workdays.|Deine Wochenenden sind besser als deine Arbeitstage.|A hétvégéid jobbak, mint a munkanapjaid.
Radni dani su ti bolji od vikenda.|Your workdays are better than your weekends.|Deine Arbeitstage sind besser als deine Wochenenden.|A munkanapjaid jobbak, mint a hétvégéid.
Najbolji dan u nedelji ti je {0}.|Your best day of the week is {0}.|Dein bester Wochentag ist {0}.|A hét legjobb napja nálad: {0}.
Loš|Bad|Schlecht|Rossz
Slab|Not great|Mäßig|Gyenge
Onako|Okay|Geht so|Elmegy
Dobar|Good|Gut|Jó
Odličan|Great|Super|Kiváló
Troškovi, fokus od 25 minuta i dnevnik|Spending, a 25-minute focus timer and a diary|Ausgaben, 25 Minuten Fokus und ein Tagebuch|Kiadások, 25 perces fókusz és napló
Fokus do 90 minuta, sa pauzama i satima po nedelji|Focus for up to 90 minutes, with breaks and weekly hours|Fokus bis zu 90 Minuten, mit Pausen und Wochenstunden|Fókusz akár 90 percig, szünetekkel és heti óraszámmal
Osvojio si {0}% popusta|You earned {0}% off|Du hast {0}% Rabatt bekommen|{0}% kedvezményt szereztél
Pozovi {0} prijatelja, dobij {1}% popusta|Invite {0} friends, get {1}% off|Lade {0} Freunde ein und erhalte {1}% Rabatt|Hívj meg {0} barátot, és kapsz {1}% kedvezményt
Popust te čeka. Važi za novu pretplatu, kad ova istekne.|Your discount is waiting. It works for a new subscription, once this one ends.|Dein Rabatt wartet. Er gilt für ein neues Abo, sobald dieses endet.|A kedvezményed megvár. Új előfizetésre érvényes, amikor ez lejár.
Cena sa popustom je ispod, uz plan. Važi jednom, za novu pretplatu.|The discounted price is below, next to the plan. It works once, for a new subscription.|Der Preis mit Rabatt steht unten beim Plan. Er gilt einmal, für ein neues Abo.|A kedvezményes ár lent van, a csomagnál. Egyszer, új előfizetésre érvényes.
Prijatelj se računa kad instalira Pregled preko tvog linka, napravi nalog i otvori ga i sutradan.|A friend counts once they install Pregled through your link, create an account and open it again the next day.|Ein Freund zählt, wenn er Pregled über deinen Link installiert, ein Konto erstellt und die App am nächsten Tag wieder öffnet.|Egy barát akkor számít, ha a linkeden keresztül telepíti a Pregledet, fiókot hoz létre, és másnap is megnyitja.
{0} od {1} prijatelja|{0} of {1} friends|{0} von {1} Freunden|{0} barát a(z) {1}-ból
Instalirali su, a čeka se da se vrate sutradan: {0}|Installed, waiting for them to come back the next day: {0}|Installiert, Rückkehr am nächsten Tag steht noch aus: {0}|Telepítették, másnapi visszatérésre vár: {0}
Uzmi uz {0}% popusta|Get it at {0}% off|Mit {0}% Rabatt holen|Kérem {0}% kedvezménnyel
Pošalji link|Send link|Link senden|Link küldése
Deljenje nije otvoreno.|Sharing did not open.|Teilen wurde nicht geöffnet.|A megosztás nem nyílt meg.
Računaju se novi korisnici na Android telefonima, svaki na svom. Popust važi jednom, za novu pretplatu.|New users on Android phones count, each on their own phone. The discount works once, for a new subscription.|Es zählen neue Nutzer mit Android-Handys, jeder auf dem eigenen. Der Rabatt gilt einmal, für ein neues Abo.|Az új, androidos felhasználók számítanak, mindenki a saját telefonján. A kedvezmény egyszer, új előfizetésre érvényes.
Prva godina {0}, pa {1} godišnje|First year {0}, then {1} a year|Erstes Jahr {0}, danach {1} pro Jahr|Az első év {0}, utána évi {1}
Prvi mesec {0}, pa {1} mesečno|First month {0}, then {1} a month|Erster Monat {0}, danach {1} pro Monat|Az első hónap {0}, utána havi {1}
{0} po {1}, pa {2} mesečno|{0} at {1} each, then {2} a month|In den ersten {0} je {1}, danach {2} pro Monat|{0} havi {1}, utána havi {2}
Koristim Pregled za plan dana. Preuzmi ga ovde: {0}|I plan my day with Pregled. Get it here: {0}|Ich plane meinen Tag mit Pregled. Hier herunterladen: {0}|A Pregleddel tervezem a napomat. Itt töltheted le: {0}
Popust važi za novu pretplatu, kad nemaš drugu.|The discount works for a new subscription, when you have no other.|Der Rabatt gilt für ein neues Abo, wenn du kein anderes hast.|A kedvezmény új előfizetésre érvényes, ha nincs másik.
Ovaj popust nije otključan za tvoj nalog. Google vraća novac sam za tri dana.|This discount is not unlocked for your account. Google refunds you automatically within three days.|Dieser Rabatt ist für dein Konto nicht freigeschaltet. Google erstattet das Geld automatisch innerhalb von drei Tagen.|Ez a kedvezmény nincs feloldva a fiókodban. A Google három napon belül magától visszatéríti a pénzt.
Niz i poeni|Streak and points|Serie und Punkte|Sorozat és pontok
Dani zaredom i poeni za završene obaveze|Days in a row and points for finished to-dos|Tage in Folge und Punkte für erledigte Aufgaben|Egymást követő napok és pontok a kész teendőkért
Poeni|Points|Punkte|Pontok
Pojavi se kad završiš prvu obavezu.|Shows up once you finish your first to-do.|Erscheint, sobald du deine erste Aufgabe erledigt hast.|Akkor jelenik meg, ha kész az első teendőd.
Danas: {0}|Today: {0}|Heute: {0}|Ma: {0}
Završi jednu obavezu danas da nastaviš niz.|Finish one to-do today to keep your streak.|Erledige heute eine Aufgabe, um deine Serie fortzusetzen.|Végezz el ma egy teendőt, hogy folytasd a sorozatot.
Današnji dan je u nizu.|Today counts toward your streak.|Der heutige Tag zählt zu deiner Serie.|A mai nap már beleszámít a sorozatba.
Završi jednu obavezu i počni niz.|Finish one to-do to start a streak.|Erledige eine Aufgabe und starte eine Serie.|Végezz el egy teendőt, és kezdj sorozatot.
ove nedelje|this week|diese Woche|ezen a héten
ukupno|in total|insgesamt|összesen
najduži niz|longest streak|längste Serie|leghosszabb sorozat
Kako radi|How it works|So funktioniert es|Hogyan működik
Dan se računa u niz kad završiš bar jednu obavezu. Dok današnji dan traje, niz se ne prekida.|A day counts toward your streak when you finish at least one to-do. Your streak doesn't break while today is still going.|Ein Tag zählt zur Serie, wenn du mindestens eine Aufgabe erledigst. Solange der heutige Tag läuft, reißt die Serie nicht ab.|Egy nap akkor számít a sorozatba, ha legalább egy teendőt elvégzel. Amíg a mai nap tart, a sorozat nem szakad meg.
Obaveza donosi {0}. Dodirni je u spisku i sam izaberi koliko vredi.|A to-do earns {0}. Tap it in the list to choose what it's worth.|Eine Aufgabe bringt {0}. Tippe sie in der Liste an und wähle selbst, was sie wert ist.|Egy teendő {0}. Koppints rá a listában, és válaszd ki, mennyit érjen.
Niz i zbir poena ostaju na ovom telefonu i ulaze u rezervnu kopiju.|Your streak and total points stay on this phone and are included in your backup.|Deine Serie und dein Punktestand bleiben auf diesem Handy und sind in der Sicherung enthalten.|A sorozatod és a pontjaid ezen a telefonon maradnak, és bekerülnek a biztonsági mentésbe.
Tvoj niz: {0}|Your streak: {0}|Deine Serie von {0}|A sorozatod: {0}
Završi jednu obavezu do ponoći da ga sačuvaš.|Finish one to-do before midnight to keep it.|Erledige vor Mitternacht eine Aufgabe, um sie zu retten.|Végezz el egy teendőt éjfélig, hogy megmaradjon.
Niz koji ističe|Streak about to end|Serie in Gefahr|Veszélyben lévő sorozat
Niz i poeni, uz jedno oživljavanje niza mesečno|Streak and points, with one streak revive a month|Serie und Punkte, mit einer Serienrettung im Monat|Sorozat és pontok, havi egy sorozat-újraélesztéssel
Tri oživljavanja niza mesečno|Three streak revives a month|Drei Serienrettungen im Monat|Havi három sorozat-újraélesztés
Niz je oživljen|Your streak is back|Deine Serie ist zurück|A sorozatod visszatért
Niz od {0} je prekinut|Your streak was {0} long|Deine Serie von {0} ist gerissen|A sorozatod {0} volt
Oživi ga i nastavi gde si stao: {0}.|Revive it and pick up where you left off: {0}.|Rette sie und mach nach {0} weiter.|Éleszd újra, és folytasd, ahol abbahagytad: {0}.
Za ovo treba {0}, a ovog meseca imaš još {1}.|This takes {0}, and you have {1} left this month.|Dafür brauchst du {0}, diesen Monat hast du noch {1}.|Ehhez {0} kell, ebben a hónapban még {1} maradt.
Oživi niz|Revive streak|Serie retten|Újraélesztés
Uz Pro imaš 3 mesečno|Get 3 a month with Pro|Mit Pro 3 im Monat|Próval havi 3
Kreni ispočetka|Start over|Neu anfangen|Újrakezdem
Oživljavanje niza|Streak revives|Serienrettungen|Sorozat-újraélesztés
Ostalo ovog meseca: {0} od {1}|Left this month: {0} of {1}|Diesen Monat übrig: {0} von {1}|Ebben a hónapban maradt: {0} / {1}
Jedno oživljavanje pokriva jedan propušten dan. Prvog u mesecu ih opet imaš sve.|One revive covers one missed day. You get them all back on the 1st of the month.|Eine Rettung gleicht einen verpassten Tag aus. Am Monatsersten hast du wieder alle.|Egy újraélesztés egy kihagyott napot pótol. Minden hónap elsején újra mind megvan.
Sledeća prekretnica: {0}|Next milestone: {0}|Nächster Meilenstein nach {0}|Következő mérföldkő: {0}
Nova prekretnica!|New milestone!|Neuer Meilenstein!|Új mérföldkő!
Vidimo se sutra. Jedna obaveza dnevno je dovoljna.|See you tomorrow. One to-do a day is enough.|Bis morgen. Eine Aufgabe am Tag genügt.|Holnap találkozunk. Napi egy teendő elég.
Prvi dan niza. Vrati se sutra da ga produžiš.|Day one of your streak. Come back tomorrow to keep it going.|Tag eins deiner Serie. Komm morgen wieder und mach weiter.|A sorozat első napja. Gyere vissza holnap, és folytasd.
Upiši šta se radi.|Enter what the job is.|Gib an, was gemacht wird.|Írd be, mi a munka.
Izaberi klijenta.|Pick a client.|Wähle einen Kunden.|Válassz ügyfelet.
Izaberi postojećeg|Choose existing|Vorhandenen wählen|Meglévő választása
Popust i PDV su brojevi od 0 do 100.|Discount and VAT are numbers from 0 to 100.|Rabatt und MwSt. sind Zahlen von 0 bis 100.|A kedvezmény és az áfa 0 és 100 közötti szám.
Klijent nema ni telefon ni mejl. Podeli poruku kroz aplikaciju koju koristiš.|The client has no phone or email. Share the message through an app you use.|Der Kunde hat weder Telefon noch E-Mail. Teile die Nachricht über eine App, die du nutzt.|Az ügyfélnek nincs se telefonja, se e-mailje. Oszd meg az üzenetet egy általad használt alkalmazással.
{0} {1}.|{0} {1}|{0} {1}|{1}. {0}
Tvoje firme|Your businesses|Deine Firmen|A cégeid
Tvoja firma|Your business|Deine Firma|A céged
Dodaj telefon, mejl i račun za uplatu|Add a phone, email and payment account|Telefon, E-Mail und Zahlungskonto hinzufügen|Adj hozzá telefont, e-mailt és fizetési számlát
Poslednjih 7 dana|Last 7 days|Letzte 7 Tage|Elmúlt 7 nap
Sa firmom se brišu i svi njeni klijenti, upiti, poslovi, ponude i računi.|All its clients, inquiries, jobs, quotes and invoices are deleted with it.|Mit der Firma werden alle ihre Kunden, Anfragen, Aufträge, Angebote und Rechnungen gelöscht.|A céggel együtt minden ügyfele, érdeklődése, munkája, ajánlata és számlája törlődik.
Sa klijentom se brišu i svi njegovi upiti, poslovi, ponude i računi.|All of the client's inquiries, jobs, quotes and invoices are deleted too.|Mit dem Kunden werden auch alle seine Anfragen, Aufträge, Angebote und Rechnungen gelöscht.|Az ügyféllel együtt minden érdeklődése, munkája, ajánlata és számlája törlődik.
Poslovi|Jobs|Aufträge|Munkák
Ponude i računi|Quotes and invoices|Angebote und Rechnungen|Ajánlatok és számlák
Iznos nije sačuvan, upiši ga samo brojem.|The amount was not saved. Use numbers only.|Der Betrag wurde nicht gespeichert. Gib nur Zahlen ein.|Az összeg nem lett elmentve. Csak számot írj be.
Prijavljen si kao|You are signed in as|Du bist angemeldet als|Bejelentkezve mint
Poveži ovaj nalog|Connect with this account|Mit diesem Konto verbinden|Összekötés ezzel a fiókkal
Google traži posebnu lozinku za aplikacije. Otvori stranicu ispod, upiši ime Pregled, dodirni Napravi i kopiraj lozinku. Kad se vratiš ovde, pošta se poveže sama. Potrebna je uključena prijava u dva koraka na Google nalogu.|Google asks for a separate app password. Open the page below, type the name Pregled, tap Create and copy the password. When you come back here, the mail connects by itself. Your Google account needs two-step sign-in turned on.|Google verlangt ein eigenes App-Passwort. Öffne die Seite unten, gib den Namen Pregled ein, tippe auf Erstellen und kopiere das Passwort. Wenn du hierher zurückkommst, verbindet sich die Post von selbst. In deinem Google-Konto muss die Anmeldung in zwei Schritten aktiviert sein.|A Google külön alkalmazásjelszót kér. Nyisd meg a lenti oldalt, írd be a Pregled nevet, koppints a Létrehozás gombra, és másold ki a jelszót. Amikor visszatérsz ide, a levelezés magától összekapcsolódik. A Google-fiókodban legyen bekapcsolva a kétlépcsős azonosítás.
Napravi lozinku|Create the password|Passwort erstellen|Jelszó létrehozása
Taj telefon ili mejl već ima klijent {0}.|The client {0} already has that phone or email.|Diese Telefonnummer oder E-Mail gehört schon zu {0}.|Ez a telefonszám vagy e-mail már {0} ügyfélnél szerepel.
Drugi mejl|Another email|Andere E-Mail|Másik e-mail
Ovo je u međuvremenu obrisano.|This was deleted in the meantime.|Das wurde inzwischen gelöscht.|Ezt közben törölték.
Vreme upiši kao 9:30.|Enter the time like 9:30.|Gib die Uhrzeit so ein: 9:30.|Az időt így írd be: 9:30.
Datum upiši kao 15.1.|Enter the date as day.month, like 15.1.|Gib das Datum so ein: 15.1.|A dátumot így írd be: nap.hónap, például 15.1.
Mapa|Map|Karte|Térkép
Poruka|Message|Nachricht|Üzenet
Šta se radi|What is the job|Was wird gemacht|Mi a munka
Bez termina|No date yet|Ohne Termin|Időpont nélkül
Drugi datum|Another date|Anderes Datum|Másik dátum
Koliko traje|How long it takes|Wie lange es dauert|Mennyi ideig tart
Ko ide|Who goes|Wer fährt hin|Ki megy
Ime radnika ili ekipe|Name of the worker or team|Name des Mitarbeiters oder Teams|A dolgozó vagy a csapat neve
Materijal, gorivo, saradnik|Material, fuel, helper|Material, Sprit, Helfer|Anyag, üzemanyag, segítő
Zakaži|Schedule|Einplanen|Ütemezés
Svakoj stavci treba opis, količina i cena.|Every item needs a description, quantity and price.|Jeder Posten braucht Beschreibung, Menge und Preis.|Minden tételhez kell leírás, mennyiség és ár.
Ukupno|Total|Gesamt|Összesen
Opis|Description|Beschreibung|Leírás
Količina|Quantity|Menge|Mennyiség
Dodaj stavku|Add item|Posten hinzufügen|Tétel hozzáadása
Popust, %|Discount, %|Rabatt, %|Kedvezmény, %
PDV, %|VAT, %|MwSt., %|ÁFA, %
Rok za plaćanje|Payment due|Zahlbar bis|Fizetési határidő
Ponuda važi|Quote valid until|Angebot gültig bis|Az ajánlat érvényes
Napomena|Note|Hinweis|Megjegyzés
Pošalji poruku|Send message|Nachricht senden|Üzenet küldése
Označi kao poslato|Mark as sent|Als gesendet markieren|Megjelölés elküldöttként
Plaćeno je|It is paid|Ist bezahlt|Kifizették
Prihvaćena|Accepted|Angenommen|Elfogadva
Odbijena|Declined|Abgelehnt|Elutasítva
Vrati u nacrt|Back to draft|Zurück zum Entwurf|Vissza piszkozatba
Ovo nije fiskalni račun. Ako ti zakon traži fiskalni ili eFakturu, izdaj ih posebno.|This is not a fiscal receipt. If the law requires a fiscal receipt or an e-invoice, issue it separately.|Das ist kein Kassenbeleg. Wenn das Gesetz einen Kassenbeleg oder eine E-Rechnung verlangt, stelle sie separat aus.|Ez nem adóügyi bizonylat. Ha a törvény nyugtát vagy e-számlát ír elő, azt külön állítsd ki.
Upiši poruku.|Write a message.|Schreib eine Nachricht.|Írj üzenetet.
Poruka se otvori spremna u toj aplikaciji, a ti je pošalješ. U Viberu izabereš kome.|The message opens ready in that app, and you send it. In Viber you pick the person.|Die Nachricht öffnet sich fertig in der App, und du sendest sie. In Viber wählst du die Person aus.|Az üzenet készen nyílik meg az alkalmazásban, és te küldöd el. A Viberben te választod ki, kinek.
Koliko dana ranije|How many days before|Wie viele Tage vorher|Hány nappal előtte
Posle koliko dana|After how many days|Nach wie vielen Tagen|Hány nap után
Reči u zagradama se same popune podacima klijenta i posla.|The words in brackets are filled in with the client and job details.|Die Wörter in Klammern werden mit den Daten von Kunde und Auftrag gefüllt.|A zárójeles szavak helyére az ügyfél és a munka adatai kerülnek.
Vrati početni tekst|Restore the original text|Ursprünglichen Text zurückholen|Eredeti szöveg vissza
Uključeno.|Turned on.|Eingeschaltet.|Bekapcsolva.
Isključeno.|Turned off.|Ausgeschaltet.|Kikapcsolva.
Dodato u raspored.|Added to the schedule.|Zum Plan hinzugefügt.|Hozzáadva a beosztáshoz.
Sačuvano.|Saved.|Gespeichert.|Mentve.
Označeno kao plaćeno.|Marked as paid.|Als bezahlt markiert.|Megjelölve kifizetettként.
Upit je dodat.|The inquiry was added.|Die Anfrage wurde hinzugefügt.|Az érdeklődés hozzáadva.
Poruka je spremna.|The message is ready.|Die Nachricht ist fertig.|Az üzenet kész.
Evo predloga:|Here is what I suggest:|Mein Vorschlag:|A javaslatom:
Nisam razumeo. Napiši malo drugačije.|I did not understand. Try writing it differently.|Das habe ich nicht verstanden. Formuliere es anders.|Nem értettem. Írd le másképp.
Jedan predlog nije bio ispravan, pa ga nema.|One suggestion was not valid, so it is left out.|Ein Vorschlag war ungültig und fehlt deshalb.|Egy javaslat hibás volt, ezért kimaradt.
Pitaj šta te zanima ili reci šta da uradi. Svaku radnju prvo vidiš i potvrdiš.|Ask a question or say what to do. You see and confirm every action first.|Stell eine Frage oder sag, was zu tun ist. Jede Aktion siehst und bestätigst du zuerst.|Kérdezz, vagy mondd meg, mit tegyen. Minden műveletet előbb látsz és jóváhagysz.
Ko mi duguje i koliko?|Who owes me and how much?|Wer schuldet mir wie viel?|Ki tartozik nekem és mennyivel?
Šta je sutra na rasporedu?|What is on the schedule tomorrow?|Was steht morgen im Plan?|Mi lesz holnap a beosztásban?
Isključi molbu za ocenu|Turn off the review request|Schalte die Bitte um Bewertung aus|Kapcsold ki az értékeléskérést
Koje ponude čekaju odgovor?|Which quotes are waiting for an answer?|Welche Angebote warten auf Antwort?|Mely ajánlatok várnak válaszra?
Pitanje za upravnika|Question for the manager|Frage an den Manager|Kérdés a menedzsernek
Na primer: napravi račun za Anu|For example: make an invoice for Ana|Zum Beispiel: Rechnung für Ana erstellen|Például: készíts számlát Annának
AI dobija imena klijenata, poslove, upite i iznose ove firme, bez telefona i adresa.|The AI gets this business's client names, jobs, inquiries and amounts, without phones and addresses.|Die KI bekommt Kundennamen, Aufträge, Anfragen und Beträge dieser Firma, ohne Telefon und Adressen.|Az AI a cég ügyfeleinek nevét, munkáit, érdeklődéseit és összegeit kapja meg, telefon és cím nélkül.
Zakaži posao|Schedule a job|Auftrag einplanen|Munka ütemezése
Upravnik|Manager|Manager|Menedzser
{0} je tada već na poslu: {1}, {2}.|{0} already has a job then: {1}, {2}.|{0} hat dann schon einen Auftrag: {1}, {2}.|{0} akkor már dolgozik: {1}, {2}.
Cena, {0}|Price, {0}|Preis, {0}|Ár, {0}
Trošak, {0}|Cost, {0}|Kosten, {0}|Költség, {0}
Zarada: {0}|Profit: {0}|Gewinn: {0}|Haszon: {0}
Popust {0}%|Discount {0}%|Rabatt {0}%|Kedvezmény {0}%
Platiti do: {0}|Pay by: {0}|Zahlbar bis: {0}|Fizetendő eddig: {0}
Uplata na račun: {0}|Pay to account: {0}|Zahlung auf das Konto: {0}|Fizetés erre a számlára: {0}
Stavka {0}|Item {0}|Posten {0}|{0}. tétel
Nacrt {0} je napravljen.|Draft {0} was created.|Entwurf {0} wurde erstellt.|A(z) {0} piszkozat elkészült.
Gotovo. Nacrt računa {0} te čeka.|Done. Draft invoice {0} is waiting for you.|Erledigt. Der Rechnungsentwurf {0} wartet auf dich.|Kész. A(z) {0} számlapiszkozat rád vár.
Danas još {0} pitanja.|Questions left today: {0}.|Fragen heute übrig: {0}.|Ma még {0} kérdés.
Zakazan|Scheduled|Geplant|Ütemezve
Na putu|On the way|Unterwegs|Úton
U toku|In progress|In Arbeit|Folyamatban
Gotov|Done|Fertig|Kész
Otkazan|Cancelled|Abgesagt|Lemondva
Nacrt|Draft|Entwurf|Piszkozat
Čeka uplatu|Awaiting payment|Wartet auf Zahlung|Fizetésre vár
Poslata|Sent|Gesendet|Elküldve
Plaćen|Paid|Bezahlt|Kifizetve
Cena|Price|Preis|Ár
Osnovica|Subtotal|Zwischensumme|Részösszeg
Odgovor na nov upit|Reply to a new inquiry|Antwort auf neue Anfrage|Válasz új érdeklődésre
Kad upišeš nov upit, spremi odgovor da je stigao.|When you add a new inquiry, prepare a reply that it arrived.|Wenn du eine neue Anfrage einträgst, bereite eine Eingangsbestätigung vor.|Ha új érdeklődést írsz be, készítsen választ, hogy megérkezett.
Zdravo {ime}, hvala na upitu za: {posao}. Javljamo se uskoro sa detaljima. {firma}|Hi {ime}, thank you for your inquiry about: {posao}. We will be in touch soon with details. {firma}|Hallo {ime}, danke für Ihre Anfrage: {posao}. Wir melden uns bald mit Details. {firma}|Kedves {ime}, köszönjük az érdeklődést: {posao}. Hamarosan jelentkezünk a részletekkel. {firma}
Podsetnik za ponudu|Quote follow-up|Nachfassen zum Angebot|Emlékeztető az ajánlatról
Kad na ponudu nema odgovora, spremi kratak podsetnik.|When a quote has no answer, prepare a short follow-up.|Wenn auf ein Angebot keine Antwort kommt, bereite eine kurze Erinnerung vor.|Ha az ajánlatra nincs válasz, készítsen rövid emlékeztetőt.
Zdravo {ime}, da li ste stigli da pogledate ponudu {broj} od {iznos}? Tu smo za sva pitanja. {firma}|Hi {ime}, did you get a chance to look at quote {broj} for {iznos}? We are happy to answer any questions. {firma}|Hallo {ime}, konnten Sie sich das Angebot {broj} über {iznos} ansehen? Bei Fragen sind wir gern da. {firma}|Kedves {ime}, sikerült megnézni a(z) {broj} ajánlatot, {iznos} összegben? Kérdés esetén szívesen segítünk. {firma}
Potvrda termina|Booking confirmation|Terminbestätigung|Időpont visszaigazolása
Kad zakažeš posao, spremi potvrdu sa danom i vremenom.|When you schedule a job, prepare a confirmation with the day and time.|Wenn du einen Auftrag einplanst, bereite eine Bestätigung mit Tag und Uhrzeit vor.|Ha munkát ütemezel, készítsen visszaigazolást a nappal és az idővel.
Zdravo {ime}, termin je zakazan: {posao}, {dan} {vreme}. {firma}|Hi {ime}, you are booked in: {posao}, {dan} {vreme}. {firma}|Hallo {ime}, der Termin steht: {posao}, {dan} {vreme}. {firma}|Kedves {ime}, az időpont rögzítve: {posao}, {dan} {vreme}. {firma}
Podsetnik pre dolaska|Reminder before the visit|Erinnerung vor dem Besuch|Emlékeztető érkezés előtt
Kad se termin približi, spremi podsetnik da ga klijent ne zaboravi.|When the visit gets close, prepare a reminder so the client does not forget.|Wenn der Termin näher rückt, bereite eine Erinnerung für den Kunden vor.|Ha közeledik az időpont, készítsen emlékeztetőt, hogy az ügyfél ne felejtse el.
Zdravo {ime}, podsećamo na termin: {posao}, {dan} {vreme}. Vidimo se! {firma}|Hi {ime}, a reminder of your booking: {posao}, {dan} {vreme}. See you then! {firma}|Hallo {ime}, wir erinnern an den Termin: {posao}, {dan} {vreme}. Bis dann! {firma}|Kedves {ime}, emlékeztetjük az időpontra: {posao}, {dan} {vreme}. Viszlát! {firma}
Krećemo ka vama|On our way|Wir sind unterwegs|Úton vagyunk
Kad posao označiš sa „Na putu”, spremi poruku da krećete.|When you mark a job "On the way", prepare a message that you are coming.|Wenn du einen Auftrag auf „Unterwegs“ setzt, bereite eine Nachricht vor, dass ihr kommt.|Ha a munkát „Úton” állapotra teszed, készítsen üzenetet, hogy indultok.
Zdravo {ime}, krećemo ka vama. {firma}|Hi {ime}, we are on our way to you. {firma}|Hallo {ime}, wir sind auf dem Weg zu Ihnen. {firma}|Kedves {ime}, úton vagyunk Önhöz. {firma}
Račun kad je posao gotov|Invoice when the job is done|Rechnung nach Abschluss|Számla a munka végén
Kad je posao gotov, sam napravi nacrt računa od cene posla.|When a job is done, create a draft invoice from its price by itself.|Wenn ein Auftrag fertig ist, erstelle von selbst einen Rechnungsentwurf aus dem Preis.|Ha kész a munka, magától készítsen számlapiszkozatot az árából.
Podsetnik za uplatu|Payment reminder|Zahlungserinnerung|Fizetési emlékeztető
Kad računu prođe rok, spremi učtiv podsetnik.|When an invoice is overdue, prepare a polite reminder.|Wenn eine Rechnung überfällig ist, bereite eine höfliche Erinnerung vor.|Ha a számla határideje lejárt, készítsen udvarias emlékeztetőt.
Zdravo {ime}, račun {broj} od {iznos} je imao rok {rok}. Ako ste već platili, zanemarite poruku. Hvala! {firma}|Hi {ime}, invoice {broj} for {iznos} was due on {rok}. If you have already paid, please ignore this message. Thank you! {firma}|Hallo {ime}, die Rechnung {broj} über {iznos} war am {rok} fällig. Falls Sie schon bezahlt haben, ignorieren Sie diese Nachricht bitte. Danke! {firma}|Kedves {ime}, a(z) {broj} számla ({iznos}) határideje {rok} volt. Ha már fizetett, kérjük, hagyja figyelmen kívül az üzenetet. Köszönjük! {firma}
Molba za ocenu|Review request|Bitte um Bewertung|Értékelés kérése
Kad je posao gotov, a utisak svež, spremi molbu za ocenu.|When the job is done and still fresh in mind, prepare a review request.|Wenn der Auftrag fertig und der Eindruck frisch ist, bereite eine Bitte um Bewertung vor.|Ha kész a munka és friss az élmény, készítsen értékeléskérést.
Zdravo {ime}, hvala na poverenju! Ako ste zadovoljni, značila bi nam vaša ocena. {firma}|Hi {ime}, thank you for choosing us! If you are happy with the work, a review would mean a lot. {firma}|Hallo {ime}, danke für Ihr Vertrauen! Wenn Sie zufrieden sind, freuen wir uns über eine Bewertung. {firma}|Kedves {ime}, köszönjük a bizalmát! Ha elégedett, sokat jelentene egy értékelés. {firma}
Javljanje starom klijentu|Contact a past client|Früheren Kunden anschreiben|Jelentkezés régi ügyfélnél
Kad klijent dugo nema nov posao, spremi poruku da se javiš.|When a client has had no new job for a long time, prepare a message.|Wenn ein Kunde lange keinen Auftrag hatte, bereite eine Nachricht vor.|Ha egy ügyfélnek rég nem volt munkája, készítsen üzenetet.
Zdravo {ime}, prošlo je neko vreme od: {posao}. Treba li vam nešto novo? {firma}|Hi {ime}, it has been a while since: {posao}. Is there anything new you need? {firma}|Hallo {ime}, es ist eine Weile her seit: {posao}. Brauchen Sie etwas Neues? {firma}|Kedves {ime}, eltelt egy kis idő ez óta: {posao}. Szüksége van valami újra? {firma}
Posao je gotov, a račun nije napravljen.|The job is done, but there is no invoice.|Der Auftrag ist fertig, aber es gibt keine Rechnung.|A munka kész, de nincs számla.
Dogovoreno je, a nije zakazano.|It is agreed, but not scheduled.|Es ist vereinbart, aber nicht eingeplant.|Megegyeztetek, de nincs ütemezve.
Niko mu još nije odgovorio.|Nobody has replied yet.|Noch niemand hat geantwortet.|Még senki sem válaszolt.
Ponuda čeka odgovor.|The quote is waiting for an answer.|Das Angebot wartet auf Antwort.|Az ajánlat válaszra vár.
Javili ste se, ali nema ponudu.|You got in touch, but there is no quote.|Ihr habt euch gemeldet, aber es gibt kein Angebot.|Jelentkeztetek, de nincs ajánlat.
Odbio je. Probaj sa boljom cenom.|It was declined. Try a better price.|Abgelehnt. Versuch es mit einem besseren Preis.|Elutasítva. Próbáld jobb árral.
Zadovoljan klijent. Ponudi još nešto.|A recent client. Offer something more.|Ein aktueller Kunde. Biete noch etwas an.|Friss ügyfél. Ajánlj még valamit.
Davno nije ništa naručio.|No orders for a long time.|Hat lange nichts bestellt.|Rég nem rendelt semmit.
Zdravo {ime}, posao je gotov: {posao}. Račun vam šaljemo uskoro. Hvala! {firma}|Hi {ime}, the job is done: {posao}. We will send your invoice soon. Thank you! {firma}|Hallo {ime}, der Auftrag ist fertig: {posao}. Die Rechnung kommt in Kürze. Danke! {firma}|Kedves {ime}, a munka elkészült: {posao}. Hamarosan küldjük a számlát. Köszönjük! {firma}
Zdravo {ime}, možemo da zakažemo: {posao}. Koji dan vam odgovara? {firma}|Hi {ime}, we can book this in: {posao}. Which day suits you? {firma}|Hallo {ime}, wir können einplanen: {posao}. Welcher Tag passt Ihnen? {firma}|Kedves {ime}, egyeztethetünk időpontot: {posao}. Melyik nap felel meg? {firma}
Zdravo {ime}, spremamo ponudu za: {posao}. Da li ima još nešto što treba da znamo? {firma}|Hi {ime}, we are preparing a quote for: {posao}. Is there anything else we should know? {firma}|Hallo {ime}, wir erstellen ein Angebot für: {posao}. Gibt es noch etwas, das wir wissen sollten? {firma}|Kedves {ime}, készítjük az ajánlatot: {posao}. Van még valami, amit tudnunk kell? {firma}
Zdravo {ime}, pogledali smo ponovo: {posao}, i možemo da ponudimo bolju cenu. Da li vam to još treba? {firma}|Hi {ime}, we took another look at: {posao}, and can offer a better price. Do you still need it? {firma}|Hallo {ime}, wir haben noch einmal nachgesehen: {posao}, und können einen besseren Preis anbieten. Brauchen Sie das noch? {firma}|Kedves {ime}, újra átnéztük: {posao}, és jobb árat tudunk ajánlani. Szüksége van még rá? {firma}
Zdravo {ime}, nadamo se da ste zadovoljni: {posao}. Kao našem klijentu možemo da ponudimo i redovno održavanje. Da pošaljemo ponudu? {firma}|Hi {ime}, we hope you are happy with: {posao}. As our client, you can also get regular maintenance. Shall we send a quote? {firma}|Hallo {ime}, wir hoffen, Sie sind zufrieden mit: {posao}. Als unser Kunde können Sie auch regelmäßige Wartung bekommen. Sollen wir ein Angebot senden? {firma}|Kedves {ime}, reméljük, elégedett: {posao}. Ügyfelünkként rendszeres karbantartást is ajánlunk. Küldjünk ajánlatot? {firma}
Bez računa|Not invoiced|Ohne Rechnung|Nincs számla
Nije zakazano|Not scheduled|Nicht eingeplant|Nincs ütemezve
Bez odgovora|Not answered|Ohne Antwort|Nincs válasz
Ponuda čeka|Quote waiting|Angebot offen|Ajánlat vár
Bez ponude|No quote yet|Ohne Angebot|Nincs ajánlat
Odbijeno|Declined offers|Abgelehnte|Elutasított
Dodatna ponuda|Offer more|Zusatzangebot|További ajánlat
Stari klijent|Past client|Früherer Kunde|Régi ügyfél
Napravi račun|Make an invoice|Rechnung erstellen|Számla készítése
Napravi ponudu|Make a quote|Angebot erstellen|Ajánlat készítése
Označi kao plaćen|Mark as paid|Als bezahlt markieren|Megjelölés kifizetettként
Poruka za|Message for|Nachricht an|Üzenet neki
PIB: {0}|Tax number: {0}|Steuernummer: {0}|Adószám: {0}
PDV {0}%|VAT {0}%|MwSt. {0}%|ÁFA {0}%
u {0}|at {0}|um {0}|{0}
Novi posao|New job|Neuer Auftrag|Új munka
Svi upiti|All inquiries|Alle Anfragen|Minden érdeklődés
Otvoreni upiti|Open inquiries|Offene Anfragen|Nyitott érdeklődések
Pitaj|Ask|Fragen|Kérdezz
Raspored, računi i automatika trenutno nisu dostupni. Upiti i klijenti rade.|The schedule, invoices and automations are not available right now. Inquiries and clients work.|Plan, Rechnungen und Automatik sind gerade nicht verfügbar. Anfragen und Kunden funktionieren.|A beosztás, a számlák és az automatika most nem érhető el. Az érdeklődések és az ügyfelek működnek.
Krećem|On my way|Los geht’s|Indulok
Počinjem|Start|Beginnen|Kezdem
Završi|Finish|Abschließen|Befejezés
Bez imena|No name|Ohne Namen|Név nélkül
Termin je prošao|The date has passed|Der Termin ist vorbei|Az időpont elmúlt
Ne treba|Not needed|Nicht nötig|Nem kell
Danas nema zakazanih poslova|No jobs scheduled today|Heute sind keine Aufträge geplant|Mára nincs ütemezett munka
Sada na terenu|On site now|Gerade vor Ort|Most a helyszínen
završeno|done|erledigt|kész
Duguju ti|Owed to you|Dir geschuldet|Neked tartoznak
Ništa ne kasni|Nothing is overdue|Nichts ist überfällig|Semmi sem késik
Sledeće|Next up|Als Nächstes|Következő
od gotovih poslova|from finished jobs|aus fertigen Aufträgen|kész munkákból
Prilike|Opportunities|Chancen|Lehetőségek
čekaju tvoj potez|waiting for your move|warten auf dich|rád várnak
Zakaži prvi posao, pa se ovde vidi ko je gde.|Schedule your first job to see who is where.|Plane den ersten Auftrag ein, dann siehst du hier, wer wo ist.|Ütemezd az első munkát, és itt látod, ki hol van.
Raspored|Schedule|Einsatzplan|Beosztás
Ekipa danas|Team today|Team heute|A csapat ma
Automatika ih je spremila, ti ih pošalješ.|The automations prepared them, you send them.|Die Automatik hat sie vorbereitet, du sendest sie.|Az automatika előkészítette, te küldöd el.
Sve|All|Alle|Mind
Poruke za slanje|Messages to send|Nachrichten zum Senden|Küldendő üzenetek
Svi|Everyone|Alle|Mindenki
Ovaj dan je slobodan.|This day is free.|Dieser Tag ist frei.|Ez a nap szabad.
Završi ih ili im daj nov termin.|Finish them or give them a new date.|Schließe sie ab oder gib ihnen einen neuen Termin.|Fejezd be, vagy adj új időpontot.
Otvori ponudu|Open the quote|Angebot öffnen|Ajánlat megnyitása
Nađene u tvojim upitima, poslovima i ponudama.|Found in your inquiries, jobs and quotes.|Gefunden in deinen Anfragen, Aufträgen und Angeboten.|Az érdeklődéseidben, munkáidban és ajánlataidban találtuk.
Ako svi pristanu|If everyone says yes|Wenn alle zusagen|Ha mindenki igent mond
Vrsta prilike|Kind of opportunity|Art der Chance|A lehetőség fajtája
Ništa ti ne promiče. Kad neki upit, ponuda ili račun zapne, pojaviće se ovde.|Nothing is slipping through. When an inquiry, quote or invoice gets stuck, it shows up here.|Dir entgeht nichts. Wenn eine Anfrage, ein Angebot oder eine Rechnung hängen bleibt, steht es hier.|Semmi sem marad ki. Ha egy érdeklődés, ajánlat vagy számla elakad, itt jelenik meg.
Naplaćeno za 30 dana|Collected in 30 days|In 30 Tagen eingenommen|30 nap alatt befolyt
Zarada za 30 dana|Profit in 30 days|Gewinn in 30 Tagen|30 napi haszon
gotovi poslovi bez troška|finished jobs minus costs|fertige Aufträge ohne Kosten|kész munkák költség nélkül
Vrsta|Kind|Art|Fajta
Računi#posao|Invoices|Rechnungen|Számlák
Ponude|Quotes|Angebote|Ajánlatok
Nov račun|New invoice|Neue Rechnung|Új számla
Nova ponuda|New quote|Neues Angebot|Új ajánlat
Ovde još nema ničega.|Nothing here yet.|Hier ist noch nichts.|Itt még nincs semmi.
Obrisano|Deleted|Gelöscht|Törölve
Automatika|Automations|Automatik|Automatika
Spisak|List|Liste|Lista
Poslato|Sent messages|Gesendete|Elküldött
Još ništa nije poslato.|Nothing has been sent yet.|Noch nichts gesendet.|Még semmi sincs elküldve.
Traži automatiku|Search automations|Automatik suchen|Automatika keresése
Pre posla|Before the job|Vor dem Auftrag|A munka előtt
Na dan posla|On the day|Am Tag des Auftrags|A munka napján
Posle posla|After the job|Nach dem Auftrag|A munka után
Danas poslova: {0}|Jobs today: {0}|Aufträge heute: {0}|Mai munkák: {0}
poruka za slanje: {0}|messages to send: {0}|Nachrichten zu senden: {0}|küldendő üzenet: {0}
računa kasni: {0}|overdue invoices: {0}|überfällige Rechnungen: {0}|késő számla: {0}
Kasni: {0}|Overdue: {0}|Überfällig: {0}|Késik: {0}
ako svi pristanu ({0})|if everyone says yes ({0})|wenn alle zusagen ({0})|ha mindenki igent mond ({0})
Dana: {0}.|Days: {0}.|Tage: {0}.|Napok: {0}.
Uključeno: {0} od {1}|On: {0} of {1}|An: {0} von {1}|Bekapcsolva: {1}/{0}
poslato za 30 dana: {0}|sent in 30 days: {0}|in 30 Tagen gesendet: {0}|30 nap alatt elküldve: {0}
Poslednja: {0}, za 30 dana {1}.|Last: {0}, in 30 days {1}.|Zuletzt: {0}, in 30 Tagen {1}.|Utoljára: {0}, 30 nap alatt {1}.
PIB|Tax number|Steuernummer|Adószám
Broj računa za uplatu|Account number for payments|Kontonummer für Zahlungen|Számlaszám a fizetéshez
Dnevnik#posao|Log|Protokoll|Napló
Za slanje|To send|Zu senden|Küldendő
Sve je poslato.|Everything is sent.|Alles ist gesendet.|Minden elküldve.
Početna|Home|Start|Kezdőlap
Novac|Money|Geld|Pénz
Mogu, na primer: „kakvo je vreme sutra”, „zubar u petak u 10”, „kupi hleb i jaja”, „šta imam danas” ili „probudi me u 7”.|Try for example: “weather tomorrow”, “dentist Friday at 10”, “buy bread and eggs”, “what do I have today” or “wake me up at 7”.|Zum Beispiel: „Wetter morgen“, „Zahnarzt am Freitag um 10“, „kaufe Brot und Eier“, „was habe ich heute“ oder „weck mich um 7“.|Például: „időjárás holnap”, „fogorvos pénteken 10-kor”, „vegyél kenyeret és tojást”, „mi vár ma” vagy „ébressz 7-kor”.
To još ne umem. {0} Za sva druga pitanja se prijavi, pa odgovara AI.|I can't do that yet. {0} For any other question, sign in and the AI will answer.|Das kann ich noch nicht. {0} Für alle anderen Fragen melde dich an, dann antwortet die KI.|Ezt még nem tudom. {0} Minden más kérdéshez jelentkezz be, és az AI válaszol.
Nema na čemu!|You're welcome!|Gern geschehen!|Szívesen!
Danas je {0}.|Today is {0}.|Heute ist {0}.|Ma {0} van.
Brisanje ne radim ja, da se ništa ne obriše greškom. Dodirni stavku na spisku, pa Obriši.|I don't delete things, so nothing disappears by mistake. Tap the item in the list, then Delete.|Ich lösche nichts, damit nichts aus Versehen verschwindet. Tippe auf den Eintrag in der Liste und dann auf Löschen.|Nem törlök semmit, nehogy véletlenül eltűnjön valami. Koppints a tételre a listában, majd a Törlésre.
Prognozu imam samo za narednih nekoliko dana.|I only have the forecast for the next few days.|Ich habe die Vorhersage nur für die nächsten Tage.|Csak a következő napokra van előrejelzésem.
Kiša se ne očekuje.|No rain expected.|Kein Regen erwartet.|Eső nem várható.
Ovde znam samo prognozu za mesto {0}: {1} Druga mesta dodaj u kartici Vreme.|Here I only know the forecast for {0}: {1} Add other places in the Weather tab.|Hier kenne ich nur die Vorhersage für {0}: {1} Weitere Orte fügst du im Tab Wetter hinzu.|Itt csak {0} előrejelzését ismerem: {1} Más helyeket az Időjárás lapon adhatsz hozzá.
{0}: ništa nije upisano.|{0}: nothing planned.|{0}: nichts eingetragen.|{0}: nincs semmi beírva.
Napiši šta da dodam. {0}|Type what to add. {0}|Schreib, was ich hinzufügen soll. {0}|Írd be, mit adjak hozzá. {0}
Dodaj i iznos, na primer: kafa 250.|Add the amount too, for example: coffee 250.|Gib auch den Betrag an, zum Beispiel: Kaffee 250.|Írd be az összeget is, például: kávé 250.
Dodaj i iznos, na primer: struja 4500.|Add the amount too, for example: electricity 4500.|Gib auch den Betrag an, zum Beispiel: Strom 4500.|Írd be az összeget is, például: áram 4500.
Spisak je pun. Obriši nešto staro.|The list is full. Delete something old.|Die Liste ist voll. Lösche etwas Altes.|A lista megtelt. Törölj valami régit.
Možeš da imaš najviše 30 navika.|You can have up to 30 habits.|Du kannst höchstens 30 Gewohnheiten haben.|Legfeljebb 30 szokásod lehet.
Već imam nalog|I already have an account|Ich habe schon ein Konto|Már van fiókom
Prikaži lozinku|Show password|Passwort anzeigen|Jelszó mutatása
Sakrij lozinku|Hide password|Passwort verbergen|Jelszó elrejtése
Raspored poslova, ponude i fakture u PDF-u, i Upravnik koji predlaže sledeći korak|Job schedule, quotes and invoices as PDF, and a Manager that suggests the next step|Einsatzplan, Angebote und Rechnungen als PDF und ein Manager, der den nächsten Schritt vorschlägt|Munkabeosztás, ajánlatok és számlák PDF-ben, és egy Menedzser, aki javasolja a következő lépést
Dodaj: šifra kapije 4512|Add: gate code 4512|Hinzufügen: Torcode 4512|Hozzáadás: kapukód 4512
Zakačena|Pinned|Angeheftet|Kitűzve
Ovde stoji ono što nije obaveza: šifra kapije, mere za zavese, ideja za poklon.|This is for things that are not to-dos: a gate code, curtain sizes, a gift idea.|Hier steht, was keine Aufgabe ist: Torcode, Vorhangmaße, eine Geschenkidee.|Ide kerül, ami nem teendő: kapukód, függönyméret, ajándékötlet.
Napiši dužu belešku|Write a longer note|Längere Notiz schreiben|Hosszabb jegyzet írása
Beleške ostaju na telefonu. AI ih ne vidi.|Notes stay on your phone. The AI does not see them.|Notizen bleiben auf dem Handy. Die KI sieht sie nicht.|A jegyzetek a telefonon maradnak. Az AI nem látja őket.
Tekst beleške|Note text|Text der Notiz|A jegyzet szövege
Prvi red je naslov|The first line is the title|Die erste Zeile ist der Titel|Az első sor a cím
Čuva se samo, dok pišeš.|Saves by itself as you type.|Speichert sich beim Schreiben von selbst.|Írás közben magától mentődik.
Otkači|Unpin|Loslösen|Kitűzés törlése
Zakači na vrh|Pin to top|Oben anheften|Kitűzés felülre
Napravi obavezu|Make a to-do|Aufgabe daraus machen|Teendő készítése
Od ovoga ne umem da napravim obavezu. Upiši je ručno.|I can't turn this into a to-do. Add it by hand.|Daraus kann ich keine Aufgabe machen. Trage sie von Hand ein.|Ebből nem tudok teendőt készíteni. Írd be kézzel.
Reci i šta da zapišem, na primer: zapiši belešku šifra kapije 4512.|Say what to write down, for example: add a note gate code 4512.|Sag auch, was ich notieren soll, zum Beispiel: neue Notiz Torcode 4512.|Mondd meg azt is, mit írjak fel, például: új jegyzet kapukód 4512.
Zapisano u beleške, u kartici Obaveze.|Saved to your notes, in the To-dos tab.|In deinen Notizen gespeichert, im Tab Aufgaben.|Elmentve a jegyzetek közé, a Teendők lapon.
Voda|Water|Wasser|Víz
Broji čaše, jednim dodirom|Counts glasses with one tap|Zählt Gläser mit einem Tipp|Egy érintéssel számolja a poharakat
Pojavi se kad upišeš prvu čašu, u Obavezama pod Voda.|Appears once you add your first glass, in To-dos under Water.|Erscheint, sobald du das erste Glas einträgst, unter Aufgaben bei Wasser.|Akkor jelenik meg, ha beírod az első poharat, a Teendők között, a Víz alatt.
{0}, cilj je ispunjen|{0}, goal reached|{0}, Ziel erreicht|{0}, a cél teljesült
Čaše: {0} od {1}|Glasses: {0} of {1}|Gläser: {0} von {1}|Poharak: {0} / {1}
Dodaj čašu|Add a glass|Glas hinzufügen|Pohár hozzáadása
Skini čašu|Remove a glass|Glas entfernen|Pohár levonása
Čaša dnevno|Glasses a day|Gläser pro Tag|Pohár naponta
Cilj biraš sam, a potrebe se razlikuju od osobe do osobe. Brojanje ostaje na telefonu i AI ga ne vidi.|You choose the goal, and needs differ from person to person. The count stays on your phone and the AI does not see it.|Das Ziel wählst du selbst, und der Bedarf ist bei jedem anders. Die Zählung bleibt auf dem Handy, und die KI sieht sie nicht.|A célt te választod, és mindenkinek másra van szüksége. A számláló a telefonon marad, és az AI nem látja.
Danas: {0} vode, a cilj je {1}.|Today: {0} of water, and the goal is {1}.|Heute: {0} Wasser, das Ziel ist {1}.|Ma: {0} víz, a cél {1}.
Pretraga|Search|Suche|Keresés
Šta tražiš|What are you looking for|Wonach suchst du|Mit keresel
Na primer: zubar|For example: dentist|Zum Beispiel: Zahnarzt|Például: fogorvos
Još {0}. Dopiši reč da suziš pretragu.|{0} more. Add a word to narrow the search.|Noch {0}. Ergänze ein Wort, um die Suche einzugrenzen.|Még {0}. Írj hozzá egy szót a szűkítéshez.
Traži kroz obaveze, kalendar, beleške, datume, kupovinu, račune, troškove, navike i dnevnik. Sve ostaje na telefonu.|Searches to-dos, calendar, notes, dates, shopping, bills, spending, habits and diary. Everything stays on your phone.|Durchsucht Aufgaben, Kalender, Notizen, Termine, Einkauf, Rechnungen, Ausgaben, Gewohnheiten und Tagebuch. Alles bleibt auf dem Handy.|Keres a teendők, a naptár, a jegyzetek, a dátumok, a bevásárlás, a számlák, a kiadások, a szokások és a napló között. Minden a telefonon marad.
Ništa nije nađeno. Probaj kraću reč.|Nothing found. Try a shorter word.|Nichts gefunden. Versuche ein kürzeres Wort.|Nincs találat. Próbálj rövidebb szót.
Kupljeno|Bought|Gekauft|Megvéve
Koraci: {0} od {1}|Steps: {0} of {1}|Teilschritte: {0} von {1}|Lépések: {0} / {1}
Koraci#obaveza|Steps|Teilschritte|Lépések
Korak {0}|Step {0}|Schritt {0}|{0}. lépés
Na primer: spakuj punjač|For example: pack the charger|Zum Beispiel: Ladegerät einpacken|Például: töltő bepakolása
Novi korak|New step|Neuer Schritt|Új lépés
Dodaj korak|Add step|Schritt hinzufügen|Lépés hozzáadása
Sređeno: {0}|Sorted: {0}|Geregelt: {0}|Elrendezve: {0}
Godina u bojama|Your year in colors|Dein Jahr in Farben|Az éved színekben
U ovoj godini još nema upisa.|No entries this year yet.|In diesem Jahr gibt es noch keine Einträge.|Ebben az évben még nincs bejegyzés.
Upisanih dana u {0}: {1}|Days logged in {0}: {1}|Eingetragene Tage in {0}: {1}|Bejegyzett napok, {0}: {1}
Upisanih dana: {0}, prosek {1} od 5|Days logged: {0}, average {1} of 5|Eingetragene Tage: {0}, Durchschnitt {1} von 5|Bejegyzett napok: {0}, átlag {1} az 5-ből
Ostavi|Leave it|Lassen|Marad
Završi dan|Wrap up the day|Tag abschließen|Nap lezárása
Sredi ono što je ostalo, pa sutra kreni ispočetka.|Sort out what is left and start fresh tomorrow.|Regle, was übrig ist, und starte morgen neu.|Rendezd el, ami maradt, és holnap kezdd tiszta lappal.
Šta sa ovim|What about these|Was ist damit|Mi legyen ezekkel
Ništa nije ostalo. Dan je gotov.|Nothing is left. The day is done.|Nichts ist übrig. Der Tag ist geschafft.|Nem maradt semmi. A nap kész.
To je mnogo za jedan dan. Prebaci nešto za kasnije.|That is a lot for one day. Move something to later.|Das ist viel für einen Tag. Verschiebe etwas auf später.|Ez sok egy napra. Tegyél át valamit későbbre.
Računa se sa kalendarom i onim što prebaciš na sutra.|Includes your calendar and what you move to tomorrow.|Mit deinem Kalender und dem, was du auf morgen verschiebst.|A naptáraddal és azzal együtt, amit holnapra teszel.
Besplatno sve ide na sutra. Uz Pro za svaku obavezu biraš dan, ostavljaš je ili brišeš.|For free, everything moves to tomorrow. With Pro you pick a day for each to-do, leave it or delete it.|Kostenlos wandert alles auf morgen. Mit Pro wählst du für jede Aufgabe einen Tag, lässt sie stehen oder löschst sie.|Ingyen minden holnapra kerül. Próval minden teendőhöz napot választasz, meghagyod vagy törlöd.
Upiši kakav je bio dan|Log how the day was|Eintragen, wie der Tag war|Írd be, milyen volt a nap
Završeno danas: {0}. Bravo.|Done today: {0}. Well done.|Heute erledigt: {0}. Gut gemacht.|Ma kész: {0}. Szép munka.
Zakazano za {0}|Was planned for {0}|War geplant für {0}|Eredetileg: {0}
oko {0}|about {0}|etwa {0}|kb. {0}
Potvrdi ({0})|Confirm ({0})|Bestätigen ({0})|Megerősítés ({0})
ukupno puta|times in total|Mal insgesamt|alkalom összesen
od cilja, za 30 dana|of your goal, 30 days|vom Ziel, 30 Tage|a célból, 30 nap
najčešći dan|most frequent day|häufigster Tag|leggyakoribb nap
najviše dana zaredom|most days in a row|meiste Tage in Folge|legtöbb nap egymás után
Poslednjih 26 nedelja|Last 26 weeks|Letzte 26 Wochen|Az elmúlt 26 hét
Svaka kolona je jedna nedelja, od ponedeljka gore do nedelje dole.|Each column is one week, from Monday at the top to Sunday at the bottom.|Jede Spalte ist eine Woche, von Montag oben bis Sonntag unten.|Minden oszlop egy hét, fent hétfőtől lent vasárnapig.
Kvačica za 26 nedelja: {0}|Check marks in 26 weeks: {0}|Häkchen in 26 Wochen: {0}|Pipák 26 hét alatt: {0}
Završi dan i jedan šablon obaveza|Wrap up the day and one to-do template|Tag abschließen und eine Aufgabenvorlage|Nap lezárása és egy teendősablon
Završi dan: za svaku obavezu biraš dan, i do 30 šablona|Wrap up the day: pick a day for each to-do, and up to 30 templates|Tag abschließen: für jede Aufgabe einen Tag wählen, und bis zu 30 Vorlagen|Nap lezárása: minden teendőhöz napot választasz, és akár 30 sablon
Statistika navika: najduži niz i 26 nedelja u kvadratićima|Habit statistics: your longest streak and 26 weeks at a glance|Statistik zu Gewohnheiten: längste Serie und 26 Wochen auf einen Blick|Szokásstatisztika: a leghosszabb sorozat és 26 hét egy pillantásra
Troškovi: limit za mesec i po grupama, izveštaj u PDF-u i plaćanja karticom koja se sama upišu|Spending: limits per month and per group, a PDF report, and card payments that add themselves|Ausgaben: Limits pro Monat und Gruppe, ein PDF-Bericht und Kartenzahlungen, die sich selbst eintragen|Kiadások: havi és csoportos limit, PDF-jelentés és maguktól bekerülő kártyás fizetések
Dnevnik: mesec i godina u bojama i šta ti prija|Diary: your month and year in colors and what does you good|Tagebuch: Monat und Jahr in Farben und was dir guttut|Napló: a hónapod és az éved színekben, és ami jót tesz neked
Upiši bar jednu obavezu.|Enter at least one to-do.|Gib mindestens eine Aufgabe ein.|Írj be legalább egy teendőt.
Izmeni šablon|Edit template|Vorlage bearbeiten|Sablon szerkesztése
Nov šablon|New template|Neue Vorlage|Új sablon
Na primer: Pakovanje za put|For example: Packing for a trip|Zum Beispiel: Packen für die Reise|Például: Csomagolás az útra
Obaveze, svaka u svom redu|To-dos, one per line|Aufgaben, eine pro Zeile|Teendők, soronként egy
Na primer: 18:00 trening|For example: 18:00 workout|Zum Beispiel: 18:00 Training|Például: 18:00 edzés
Šabloni|Templates|Vorlagen|Sablonok
Spisak koji ti stalno treba sačuvaj jednom, pa ga dodirom upiši u dan koji izabereš.|Save a list you keep needing once, then add it to any day with one tap.|Speichere eine Liste, die du oft brauchst, einmal und trage sie mit einem Tippen in einen Tag ein.|Mentsd el egyszer a gyakran kellő listát, aztán egy érintéssel tedd be a választott napra.
Za koji dan|For which day|Für welchen Tag|Melyik napra
Upiši#dugme|Add|Eintragen|Beírás
Kreni od primera|Start from an example|Mit einem Beispiel beginnen|Indulj egy példából
Šabloni ostaju na telefonu.|Templates stay on your phone.|Vorlagen bleiben auf dem Handy.|A sablonok a telefonon maradnak.
Najviše {0}. Vreme na početku reda, na primer 18:00, postaje vreme obaveze.|Up to {0}. A time at the start of a line, such as 18:00, becomes the time of the to-do.|Höchstens {0}. Eine Uhrzeit am Zeilenanfang, zum Beispiel 18:00, wird zur Zeit der Aufgabe.|Legfeljebb {0}. A sor elején álló időpont, például 18:00, a teendő időpontja lesz.
Besplatno čuvaš {0}. Uz Pro do 30.|You can keep {0} for free. Up to 30 with Pro.|Kostenlos speicherst du {0}. Mit Pro bis zu 30.|Ingyen {0} menthető. Próval akár 30.
PDF nije napravljen. Probaj ponovo.|The PDF was not created. Try again.|Das PDF wurde nicht erstellt. Versuch es noch einmal.|A PDF nem készült el. Próbáld újra.
Izveštaj u PDF-u|PDF report|PDF-Bericht|PDF-jelentés
Limit po grupama|Limit per group|Limit pro Gruppe|Limit csoportonként
Upiši samo za grupe koje želiš da pratiš. Kad pređeš limit, grupa postane crvena.|Fill in only the groups you want to watch. When you go over the limit, the group turns red.|Fülle nur die Gruppen aus, die du beobachten willst. Über dem Limit wird die Gruppe rot.|Csak a követni kívánt csoportokat töltsd ki. Ha túlléped a limitet, a csoport piros lesz.
Iznos nije ispravan: {0}|The amount is not valid: {0}|Der Betrag ist ungültig: {0}|Hibás összeg: {0}
Limit za: {0}|Limit for: {0}|Limit für: {0}|Limit: {0}
Statistika|Statistics|Statistik|Statisztika
Statistika: {0}|Statistics: {0}|Statistik: {0}|Statisztika: {0}
Pakovanje za put|Packing for a trip|Packen für die Reise|Csomagolás az útra
Pasoš i lična karta|Passport and ID|Reisepass und Ausweis|Útlevél és személyi
Punjač|Charger|Ladegerät|Töltő
Lekovi|Medicine|Medikamente|Gyógyszerek
Garderoba|Clothes|Kleidung|Ruhák
Zatvori vodu i prozore|Turn off the water and close the windows|Wasser abdrehen und Fenster schließen|Víz elzárása, ablakok becsukása
Jutarnja rutina|Morning routine|Morgenroutine|Reggeli rutin
Istezanje|Stretching|Dehnen|Nyújtás
Doručak|Breakfast|Frühstück|Reggeli
Pogledaj plan dana|Check the plan for the day|Tagesplan ansehen|A napi terv átnézése
Čišćenje stana|Cleaning the flat|Wohnung putzen|Lakástakarítás
Usisaj|Vacuum|Staubsaugen|Porszívózás
Kupatilo|Bathroom|Badezimmer|Fürdőszoba
Kuhinja|Kitchen|Küche|Konyha
Izbaci smeće|Take out the trash|Müll rausbringen|Szemét kivitele
Alati|Tools|Werkzeuge|Eszközök
Svi alati|All tools|Alle Werkzeuge|Minden eszköz
Telo|Body|Körper|Test
Napredak|Progress|Fortschritt|Haladás
Glava|Mind|Kopf|Fej
Moj dan|My day|Mein Tag|Napom
Krugovi, tri najvažnije i bašta|Rings, top three and your garden|Ringe, die wichtigsten drei und dein Garten|Körök, a három legfontosabb és a kert
Krugovi, tri najvažnije stvari i biljka|Rings, your top three things and a plant|Ringe, die drei wichtigsten Dinge und eine Pflanze|Körök, a három legfontosabb dolog és egy növény
Dan po satima, prevlačenjem|Your day by the hour, drag to move|Dein Tag nach Stunden, zum Ziehen|A nap óráról órára, húzással
Energija|Energy|Energie|Energia
Lakši dan kad nemaš snage|A lighter day when you are low|Ein leichterer Tag, wenn die Kraft fehlt|Könnyebb nap, ha nincs erőd
Obaveze u slobodno vreme|To-dos into your free time|Aufgaben in die freie Zeit|Teendők a szabadidődbe
Šta ostaje za sutra|What is left for tomorrow|Was für morgen bleibt|Mi marad holnapra
Spiskovi koje ponavljaš|Lists you use again and again|Listen, die du oft brauchst|Listák, amiket ismételsz
Trening|Workout|Training|Edzés
Serije, mišići i trčanje|Sets, muscles and runs|Sätze, Muskeln und Läufe|Sorozatok, izmok és futás
Čaše za danas|Glasses for today|Gläser für heute|A mai poharak
Kofein|Caffeine|Koffein|Koffein
Koliko ga ostaje pred san|How much is left at bedtime|Wie viel zur Schlafenszeit bleibt|Mennyi marad lefekvéskor
Vitamini i lekovi|Vitamins and medicine|Vitamine und Medikamente|Vitaminok és gyógyszerek
Vitamini i lekovi, {0} od {1}|Vitamins and medicine, {0} of {1}|Vitamine und Medikamente, {0} von {1}|Vitaminok és gyógyszerek, {0} / {1}
Uzeto, i u koliko sati|Taken, and at what time|Genommen, und um wie viel Uhr|Bevéve, és hány órakor
Šta je danas uzeto|What was taken today|Was heute genommen wurde|Mit vettél be ma
Brojači|Counters|Zähler|Számlálók
Strane, proteini, šetnja|Pages, protein, walking|Seiten, Protein, Spazieren|Oldalak, fehérje, séta
Strane, proteini i ostalo što brojiš|Pages, protein and whatever else you count|Seiten, Protein und was du sonst zählst|Oldalak, fehérje és amit még számolsz
Ciljevi|Goals|Ziele|Célok
Zarada, štednja, težina|Earnings, savings, weight|Einkommen, Sparen, Gewicht|Kereset, megtakarítás, súly
Dani zaredom i godina|Days in a row and your year|Tage in Folge und dein Jahr|Egymást követő napok és az éved
AI ga podeli na korake|AI splits it into steps|KI teilt es in Schritte|Az AI lépésekre bontja
Šta je urađeno|What got done|Was geschafft wurde|Mi készült el
Po meri|Made for you|Auf dich zugeschnitten|Rád szabva
Tri pitanja, pa predlog|Three questions, then a suggestion|Drei Fragen, dann ein Vorschlag|Három kérdés, aztán egy javaslat
Odbrojavanje za jednu stvar|A countdown for one thing|Ein Countdown für eine Sache|Visszaszámlálás egy dologra
Kakav je bio dan|How your day was|Wie dein Tag war|Milyen volt a nap
Igre za glavu|Brain games|Denkspiele|Agyjátékok
Račun i pamćenje|Maths and memory|Rechnen und Gedächtnis|Számolás és memória
Mapa beleški|Map of notes|Notizkarte|Jegyzettérkép
Kako su povezane|How they connect|Wie sie zusammenhängen|Hogyan kapcsolódnak
Nedelja|Week|Woche|Hét
Nedelja uz Pro|Week with Pro|Woche mit Pro|Hét a Próval
Dan je krenuo bez tebe?|Did the day start without you?|Hat der Tag ohne dich angefangen?|Nélküled indult a nap?
Pomeri sve što čeka od sada, istim redom.|Move everything that is waiting to start from now, in the same order.|Verschiebe alles Offene ab jetzt, in derselben Reihenfolge.|Minden várakozót mostantól kezdve tol el, ugyanabban a sorrendben.
Pomeri dan|Shift my day|Tag verschieben|Nap eltolása
Novi raspored|New schedule|Neuer Plan|Új beosztás
Ne staje danas, prelazi na sutra: {0}|Does not fit today, moves to tomorrow: {0}|Passt heute nicht, geht auf morgen: {0}|Ma nem fér bele, holnapra kerül: {0}
Pomeri|Move|Verschieben|Áthelyezés
Dan je pomeren.|Your day has been shifted.|Der Tag ist verschoben.|A nap eltolva.
Tog dana više nema slobodnog mesta.|There is no free time left that day.|An dem Tag ist nichts mehr frei.|Aznap már nincs szabad hely.
Preklapa se {0}|Overlaps by {0}|Überschneidet sich um {0}|Átfedés: {0}
preklapa {0}|{0} clash|{0} Konflikt|{0} ütközés
Preklapa se sa: {0}.|Clashes with: {0}.|Überschneidet sich mit: {0}.|Ütközik ezzel: {0}.
Nađi slobodno vreme|Find a free time|Freie Zeit finden|Szabad idő keresése
Dodirni da stane u prvo slobodno mesto.|Tap to drop it into the first free slot.|Tippe, um es in die erste freie Lücke zu setzen.|Koppints, és az első szabad helyre kerül.
Uhvati obavezu za ručicu desno i prevuci je. Dodir na nju otvara izmenu. Ono iz kalendara telefona se ne pomera.|Hold a to-do by the handle on the right and drag it. Tap it to edit. Phone calendar events do not move.|Zieh eine Aufgabe am Griff rechts. Tippen öffnet sie. Termine aus dem Handykalender bleiben stehen.|Fogd meg a teendőt a jobb oldali fogantyúnál, és húzd. Koppintásra szerkeszthető. A telefon naptárának eseményei nem mozdulnak.
Pomeri: {0}|Move: {0}|Verschieben: {0}|Áthelyezés: {0}
Prebaci na: {0}|Move to: {0}|Verschieben auf: {0}|Áthelyezés ide: {0}
{0}: dodirni dan na koji ide.|{0}: tap the day it goes to.|{0}: tippe den neuen Tag an.|{0}: koppints az új napra.
Dodirni obavezu, pa dan na koji ide. Dodir na dan otvara njegov raspored.|Tap a to-do, then the day it goes to. Tapping a day opens its schedule.|Tippe eine Aufgabe an, dann den neuen Tag. Tippen auf einen Tag öffnet seinen Plan.|Koppints egy teendőre, aztán az új napra. A napra koppintva megnyílik a beosztása.
Ukupno zakazano, {0} – {1}: {2}|Booked in total, {0} – {1}: {2}|Insgesamt geplant, {0} – {1}: {2}|Összesen beütemezve, {0} – {1}: {2}
Lakši dan|Lighter day|Leichterer Tag|Könnyebb nap
Ciljevi za danas su upola manji, osim sna.|Today's goals are halved, except sleep.|Die Ziele für heute sind halbiert, außer Schlaf.|A mai célok feleződnek, az alvás kivételével.
Tri najvažnije|Top three|Die wichtigsten drei|A három legfontosabb
Skini: {0}|Remove: {0}|Entfernen: {0}|Levétel: {0}
Izaberi do tri stvari zbog kojih bi dan bio dobar.|Pick up to three things that would make today a good day.|Wähle bis zu drei Dinge, die den Tag gut machen würden.|Válassz legfeljebb három dolgot, amitől jó lenne a nap.
Dodaj obaveze za danas, pa izaberi najvažnije.|Add to-dos for today, then pick the most important.|Füge Aufgaben für heute hinzu und wähle die wichtigsten.|Adj hozzá mai teendőket, aztán válaszd ki a legfontosabbakat.
Bašta|Garden|Garten|Kert
Do cveta još: {0}|Until it blooms: {0}|Bis zur Blüte: {0}|Virágzásig: {0}
U bašti: {0}|In the garden: {0}|Im Garten: {0}|A kertben: {0}
Svaka završena obaveza i svaka navika je jedna kvačica. Propušten dan ništa ne oduzima.|Every finished to-do and every habit is one tick. A missed day takes nothing away.|Jede erledigte Aufgabe und jede Gewohnheit ist ein Haken. Ein verpasster Tag nimmt nichts weg.|Minden kész teendő és minden szokás egy pipa. A kihagyott nap semmit sem vesz el.
Medalje za navike|Habit medals|Medaillen für Gewohnheiten|Szokásérmek
Ove nedelje: {0}|This week: {0}|Diese Woche: {0}|Ezen a héten: {0}
Obeleži sve dnevne navike i dan dobija medalju.|Tick all daily habits and the day earns a medal.|Hake alle täglichen Gewohnheiten ab, dann bekommt der Tag eine Medaille.|Pipáld ki az összes napi szokást, és a nap érmet kap.
Cilj za fokus, minuta dnevno|Focus goal, minutes a day|Fokusziel, Minuten am Tag|Fókuszcél, perc naponta
Cilj za san, sati|Sleep goal, hours|Schlafziel, Stunden|Alvási cél, óra
San i koraci se pojave kad ih povežeš na kartici Koraci i san. Sve ostaje na telefonu.|Sleep and steps appear once you connect them on the Steps and sleep card. Everything stays on your phone.|Schlaf und Schritte erscheinen, sobald du sie auf der Karte Schritte und Schlaf verbindest. Alles bleibt auf dem Handy.|Az alvás és a lépések megjelennek, ha összekapcsolod őket a Lépések és alvás kártyán. Minden a telefonon marad.
Sve ostaje na telefonu.|Everything stays on your phone.|Alles bleibt auf dem Handy.|Minden a telefonon marad.
Svi krugovi su zatvoreni|All rings are closed|Alle Ringe sind geschlossen|Minden kör bezárult
Zatvoreno: {0} od {1}|Closed: {0} of {1}|Geschlossen: {0} von {1}|Bezárva: {0} / {1}
{0}: do cveta još {1}|{0}: {1} ticks to bloom|{0}: noch {1} bis zur Blüte|{0}: még {1} a virágzásig
{0} od {1} h|{0} of {1} h|{0} von {1} Std.|{0} / {1} óra
{0} od {1} min|{0} of {1} min|{0} von {1} Min.|{0} / {1} perc
Tratinčica|Daisy|Gänseblümchen|Százszorszép
Lala|Tulip|Tulpe|Tulipán
Suncokret|Sunflower|Sonnenblume|Napraforgó
Lavanda|Lavender|Lavendel|Levendula
Ruža|Rose|Rose|Rózsa
Seme čeka prvu kvačicu.|The seed is waiting for its first tick.|Der Samen wartet auf den ersten Haken.|A mag az első pipára vár.
Nikla je prva stabljika.|The first sprout is up.|Der erste Trieb ist da.|Kibújt az első hajtás.
Dobila je prve listove.|It has its first leaves.|Sie hat die ersten Blätter.|Megjöttek az első levelek.
Raste i jača.|Growing stronger.|Sie wächst und wird kräftiger.|Nő és erősödik.
Pojavio se pupoljak.|A bud has appeared.|Eine Knospe ist da.|Megjelent egy bimbó.
Samo što nije procvetala.|Almost in bloom.|Kurz vor der Blüte.|Mindjárt virágzik.
Koliko energije imaš danas|How much energy you have today|Wie viel Energie du heute hast|Mennyi energiád van ma
Koliko energije imaš danas?|How much energy do you have today?|Wie viel Energie hast du heute?|Mennyi energiád van ma?
Energija: {0}%|Energy: {0}%|Energie: {0}%|Energia: {0}%
Malo snage. Dve stvari, pa odmor.|Low power. Two things, then rest.|Wenig Kraft. Zwei Dinge, dann Pause.|Kevés erő. Két dolog, aztán pihenés.
Pola dana. Ostaje ono što je važno.|Half a day. What matters stays.|Halber Tag. Was wichtig ist, bleibt.|Fél nap. Marad, ami fontos.
Pun dan. Sve staje.|A full day. Everything fits.|Ein voller Tag. Alles passt.|Teljes nap. Minden belefér.
Prevuci bateriju. Možeš i da upišeš „umoran sam” kao obavezu.|Drag the battery. You can also type “tired” as a to-do.|Zieh die Batterie. Du kannst auch „müde” als Aufgabe eintippen.|Húzd az akkumulátort. Teendőként is beírhatod: „fáradt vagyok”.
Lakši plan za danas|A lighter plan for today|Ein leichterer Plan für heute|Könnyebb terv mára
Ostaje: {0}|Stays: {0}|Bleibt: {0}|Marad: {0}
Za danas ne ostaje ništa.|Nothing stays for today.|Für heute bleibt nichts.|Mára nem marad semmi.
Ostaje danas|Stays today|Bleibt heute|Ma marad
Prebaci ({0})|Move ({0})|Verschieben ({0})|Áthelyezés ({0})
Zakazano, ponavljano i tvoje tri najvažnije stvari se ne diraju.|Timed and repeating to-dos and your top three are left alone.|Termine, Wiederholungen und deine wichtigsten drei bleiben unberührt.|Az időponthoz kötött, az ismétlődő és a három legfontosabb teendő marad.
Prebačeno: {0}. Danas ti je lakše.|Moved: {0}. Today is lighter.|Verschoben: {0}. Heute ist es leichter.|Áthelyezve: {0}. Könnyebb a mai nap.
Odmor|Rest|Pause|Pihenés
Tri mirna minuta|Three quiet minutes|Drei ruhige Minuten|Három csendes perc
Prati krug: udahni dok raste, izdahni dok se smanjuje.|Follow the circle: breathe in as it grows, out as it shrinks.|Folge dem Kreis: einatmen, wenn er wächst, ausatmen, wenn er schrumpft.|Kövesd a kört: lélegezz be, amíg nő, ki, amíg kisebb lesz.
Udahni|Breathe in|Einatmen|Belégzés
Izdahni|Breathe out|Ausatmen|Kilégzés
Gotovo. Polako dalje.|Done. Take it easy.|Fertig. Ganz in Ruhe weiter.|Kész. Nyugodtan tovább.
Večeras|Tonight|Heute Abend|Ma este
Ležeš u|In bed at|Ins Bett um|Lefekvés
Spavaš oko|You sleep about|Du schläfst etwa|Alvás kb.
Kad ležeš|Your bedtime|Deine Schlafenszeit|Mikor fekszel le
Sutra nemaš ništa zakazano, pa računam buđenje u {0}.|Nothing is booked tomorrow, so I count on waking up at {0}.|Morgen ist nichts geplant, also rechne ich mit Aufstehen um {0}.|Holnapra nincs semmi, ezért {0}-kor ébredéssel számolok.
Buđenje u {0}, a prva obaveza je u {1}.|Wake up at {0}, first thing is at {1}.|Aufstehen um {0}, das Erste ist um {1}.|Ébredés: {0}, az első program: {1}.
Ovo ostaje na telefonu i AI ga ne vidi.|This stays on your phone and AI does not see it.|Das bleibt auf dem Handy, die KI sieht es nicht.|Ez a telefonon marad, az AI nem látja.
Energija je na {0}%.|Energy is at {0}%.|Energie steht bei {0}%.|Az energia {0}%.
Energija je na {0}%. Otvori Energija da rasteretiš dan.|Energy is at {0}%. Open Energy to lighten your day.|Energie steht bei {0}%. Öffne Energie, um den Tag zu entlasten.|Az energia {0}%. Nyisd meg az Energiát, hogy könnyebb legyen a napod.
Trčanje: {0} km, {1}.|Run: {0} km, {1}.|Lauf: {0} km, {1}.|Futás: {0} km, {1}.
još je u telu kad legneš u {0}|still in your body when you go to bed at {0}|noch im Körper, wenn du um {0} ins Bett gehst|van még a szervezetedben, amikor {0}-kor lefekszel
Dodirni piće i vidi kako se troši.|Tap a drink and see how it wears off.|Tippe ein Getränk an und sieh, wie es nachlässt.|Koppints egy italra, és nézd, hogyan ürül ki.
Ne bi trebalo da smeta snu.|It should not disturb your sleep.|Das sollte den Schlaf nicht stören.|Nem zavarhatja az alvást.
Može da odloži san.|It may keep you awake.|Das kann dich wach halten.|Ébren tarthat.
Kofein u telu, kad legneš: {0} mg|Caffeine in your body at bedtime: {0} mg|Koffein im Körper zur Schlafenszeit: {0} mg|Koffein a szervezetben lefekvéskor: {0} mg
krevet|bed|Bett|ágy
Kada|When|Wann|Mikor
pre {0} min|{0} min ago|vor {0} Min.|{0} perce
pre {0} h|{0} h ago|vor {0} Std.|{0} órája
Danas još ništa.|Nothing yet today.|Heute noch nichts.|Ma még semmi.
Za danas je dosta, ako hoćeš da zaspiš na vreme.|That is enough for today if you want to fall asleep on time.|Für heute reicht es, wenn du pünktlich einschlafen willst.|Mára elég, ha időben el akarsz aludni.
Poslednja kafa koja ne bi trebalo da smeta: do {0}.|Last coffee that should not get in the way: by {0}.|Letzter Kaffee, der nicht stören sollte: bis {0}.|Az utolsó kávé, ami nem zavarhat: {0}-ig.
Procena: polovina kofeina nestane za oko pet sati, a to se razlikuje od osobe do osobe. Nije medicinski savet. Ostaje na telefonu i AI ga ne vidi.|An estimate: half the caffeine is gone in about five hours, and that differs from person to person. Not medical advice. It stays on your phone and AI does not see it.|Eine Schätzung: Die Hälfte des Koffeins ist nach etwa fünf Stunden abgebaut, das ist bei jedem anders. Kein medizinischer Rat. Es bleibt auf dem Handy, die KI sieht es nicht.|Becslés: a koffein fele kb. öt óra alatt ürül ki, ez személyenként eltér. Nem orvosi tanács. A telefonon marad, az AI nem látja.
Kafa|Coffee|Kaffee|Kávé
Espreso|Espresso|Espresso|Eszpresszó
Crni čaj|Black tea|Schwarztee|Fekete tea
Energetsko piće|Energy drink|Energydrink|Energiaital
Kola|Cola|Cola|Kóla
Nov vitamin ili lek|New vitamin or medicine|Neues Vitamin oder Medikament|Új vitamin vagy gyógyszer
Dodaj: vitamin D|Add: vitamin D|Hinzufügen: Vitamin D|Hozzáadás: D-vitamin
To je već na spisku.|That is already on the list.|Das steht schon auf der Liste.|Ez már a listán van.
Upiši šta uzimaš svaki dan, pa samo štikliraj.|Write down what you take every day, then just tick it.|Trag ein, was du täglich nimmst, und hake es nur ab.|Írd fel, mit szedsz naponta, aztán csak pipáld.
Uzeto u {0}, dodirni da poništiš|Taken at {0}, tap to undo|Genommen um {0}, tippen zum Rückgängigmachen|Bevéve: {0}, koppints a visszavonáshoz
Pregled samo beleži šta je uzeto. Za doze i kombinacije pitaj lekara ili farmaceuta. Ostaje na telefonu i AI ga ne vidi.|Pregled only records what was taken. Ask a doctor or pharmacist about doses and combinations. It stays on your phone and AI does not see it.|Pregled notiert nur, was genommen wurde. Zu Dosis und Kombinationen frag Arzt oder Apotheke. Es bleibt auf dem Handy, die KI sieht es nicht.|A Pregled csak feljegyzi, mit vettél be. Az adagokról és kombinációkról kérdezz orvost vagy gyógyszerészt. A telefonon marad, az AI nem látja.
Pojavi se kad upišeš prvi vitamin ili lek, u Alatima.|Appears once you add the first vitamin or medicine, in Tools.|Erscheint, sobald du das erste Vitamin oder Medikament einträgst, unter Werkzeuge.|Akkor jelenik meg, ha felveszed az első vitamint vagy gyógyszert az Eszközökben.
Pojavi se kad dodaš prvi brojač, u Alatima.|Appears once you add the first counter, in Tools.|Erscheint, sobald du den ersten Zähler anlegst, unter Werkzeuge.|Akkor jelenik meg, ha felveszed az első számlálót az Eszközökben.
Nova serija|New set|Neuer Satz|Új sorozat
Dodaj: čučanj 60x8|Add: squat 60x8|Hinzufügen: Kniebeuge 60x8|Hozzáadás: guggolás 60x8
Napiši vežbu i brojeve: „čučanj 60x8”, „sklekovi 3x15” ili „trčanje 5 km 27 min”.|Write the exercise and the numbers: “squat 60x8”, “push-ups 3x15” or “run 5 km 27 min”.|Schreib Übung und Zahlen: „Kniebeuge 60x8”, „Liegestütze 3x15” oder „laufen 5 km 27 min”.|Írd be a gyakorlatot és a számokat: „guggolás 60x8”, „fekvőtámasz 3x15” vagy „futás 5 km 27 min”.
dana sa treningom|days with a workout|Tage mit Training|edzésnap
Vežba|Exercise|Übung|Gyakorlat
Nova vežba|New exercise|Neue Übung|Új gyakorlat
Naziv vežbe|Exercise name|Name der Übung|A gyakorlat neve
Šta radi|What it works|Was sie trainiert|Mit dolgoztat meg
Obriši vežbu|Delete exercise|Übung löschen|Gyakorlat törlése
Obriši seriju {0}|Delete set {0}|Satz {0} löschen|{0}. sorozat törlése
Upiši {0}. seriju|Log set {0}|Satz {0} eintragen|{0}. sorozat beírása
Prošli put, {0}: {1}|Last time, {0}: {1}|Letztes Mal, {0}: {1}|Legutóbb, {0}: {1}
Prvi put. Kreni lagano.|First time. Start easy.|Das erste Mal. Fang leicht an.|Első alkalom. Kezdd könnyedén.
bolje|better|besser|jobb
puta|reps|Wdh.|ismétlés
Mišići|Muscles|Muskeln|Izmok
Mapa mišića|Muscle map|Muskelkarte|Izomtérkép
Napred i pozadi: šta je radilo danas, šta pre dan ili dva, a šta čeka.|Front and back: what worked today, a day or two ago, and what is waiting.|Vorne und hinten: was heute dran war, was vor ein, zwei Tagen und was wartet.|Elöl és hátul: mi dolgozott ma, mi egy-két napja, és mi vár.
Vidi uz Pro|See it with Pro|Mit Pro ansehen|Megnézem a Próval
pre 1 do 2 dana|1 to 2 days ago|vor 1 bis 2 Tagen|1-2 napja
Upiši prvu seriju i vidi koji mišići su radili.|Log your first set and see which muscles worked.|Trag den ersten Satz ein und sieh, welche Muskeln gearbeitet haben.|Írd be az első sorozatot, és nézd meg, mely izmok dolgoztak.
Ove nedelje još ništa: {0}|Nothing yet this week: {0}|Diese Woche noch nichts: {0}|Ezen a héten még semmi: {0}
Celo telo je radilo ove nedelje.|Your whole body worked this week.|Diese Woche war der ganze Körper dran.|Ezen a héten az egész tested dolgozott.
Trčanje|Running|Laufen|Futás
najbrže|fastest|schnellster|leggyorsabb
najduže|longest|längster|leghosszabb
Upiši gore, na primer: trčanje 5 km 27 min.|Type it above, for example: run 5 km 27 min.|Oben eintippen, zum Beispiel: laufen 5 km 27 min.|Írd be fent, például: futás 5 km 27 min.
Trening ostaje na telefonu i AI ga ne vidi.|Workouts stay on your phone and AI does not see them.|Trainings bleiben auf dem Handy, die KI sieht sie nicht.|Az edzések a telefonon maradnak, az AI nem látja őket.
Grudi|Chest|Brust|Mell
Ramena|Shoulders|Schultern|Váll
Biceps|Biceps|Bizeps|Bicepsz
Triceps|Triceps|Trizeps|Tricepsz
Stomak|Abs|Bauch|Has
Leđa|Back|Rücken|Hát
Donja leđa|Lower back|Unterer Rücken|Alsó hát
Zadnjica|Glutes|Gesäß|Farizom
Butine|Quads|Oberschenkel vorn|Comb
Zadnja loža|Hamstrings|Oberschenkel hinten|Combhajlító
Listovi|Calves|Waden|Vádli
Čučanj|Squat|Kniebeuge|Guggolás
Potisak sa klupe|Bench press|Bankdrücken|Fekvenyomás
Mrtvo dizanje|Deadlift|Kreuzheben|Felhúzás
Zgibovi|Pull-ups|Klimmzüge|Húzódzkodás
Sklekovi|Push-ups|Liegestütze|Fekvőtámasz
Veslanje|Rowing|Rudern|Evezés
Potisak iznad glave|Overhead press|Schulterdrücken|Vállból nyomás
Bočno podizanje|Lateral raise|Seitheben|Oldalemelés
Pregib za biceps|Biceps curl|Bizepscurl|Bicepszhajlítás
Ekstenzija za triceps|Triceps extension|Trizepsstrecken|Tricepsznyújtás
Iskorak|Lunge|Ausfallschritt|Kitörés
Nožna presa|Leg press|Beinpresse|Lábtoló
Pregib za zadnju ložu|Leg curl|Beincurl|Lábhajlítás
Podizanje kukova|Hip thrust|Hüftheben|Csípőemelés
Podizanje na prste|Calf raise|Wadenheben|Vádliemelés
Trbušnjaci|Crunches|Crunches|Felülés
Podizanje nogu|Leg raise|Beinheben|Lábemelés
Propadanja|Dips|Dips|Tolódzkodás
Cilj je ispunjen.|Goal reached.|Ziel erreicht.|A cél teljesült.
 od {0} {1}| of {0} {1}| von {0} {1}| / {0} {1}
Još {0} {1} za {2}, oko {3} dnevno.|{0} {1} to go in {2}, about {3} a day.|Noch {0} {1} in {2}, etwa {3} am Tag.|Még {0} {1}, hátravan {2}, kb. {3} naponta.
Fali još {0} {1}.|{0} {1} to go.|Es fehlen noch {0} {1}.|Még {0} {1} hiányzik.
Dodaj iznos|Add an amount|Betrag hinzufügen|Összeg hozzáadása
Novo stanje|New value|Neuer Stand|Új érték
Poništi poslednje|Undo last entry|Letzten Eintrag zurücknehmen|Utolsó visszavonása
Poslednji upis: {0}, {1}|Last entry: {0}, {1}|Letzter Eintrag: {0}, {1}|Utolsó bejegyzés: {0}, {1}
Zarada, štednja, težina, pratioci: upiši broj do kog hoćeš i prati dokle si.|Earnings, savings, weight, followers: set the number you want and watch how far you are.|Einkommen, Sparen, Gewicht, Follower: Trag deine Zielzahl ein und sieh, wie weit du bist.|Kereset, megtakarítás, súly, követők: írd be a célszámot, és kövesd, hol tartasz.
Nov cilj|New goal|Neues Ziel|Új cél
Više ciljeva uz Pro|More goals with Pro|Mehr Ziele mit Pro|Több cél a Próval
Spisak je pun|The list is full|Die Liste ist voll|A lista tele van
Cilj|Goal|Ziel|Cél
Jedinica|Unit|Einheit|Mértékegység
Jednom do kraja|One finish line|Einmaliges Ziel|Egyszeri cél
Odakle krećeš|Where you start|Dein Startwert|Honnan indulsz
Novo stanje možeš da upišeš i kao obavezu, na primer „zarada 5000”. Ciljevi ostaju na telefonu i AI ih ne vidi.|You can also type a new value as a to-do, for example “earnings 5000”. Goals stay on your phone and AI does not see them.|Du kannst den Stand auch als Aufgabe eintippen, zum Beispiel „Einkommen 5000”. Ziele bleiben auf dem Handy, die KI sieht sie nicht.|Az új értéket teendőként is beírhatod, például „kereset 5000”. A célok a telefonon maradnak, az AI nem látja őket.
Zarada|Earnings|Einkommen|Kereset
Štednja|Savings|Sparen|Megtakarítás
Težina|Weight|Gewicht|Súly
Pratioci|Followers|Follower|Követők
Knjige ove godine|Books this year|Bücher dieses Jahr|Könyvek idén
Čitanje|Reading|Lesen|Olvasás
Proteini|Protein|Protein|Fehérje
Šetnja|Walking|Spazieren|Séta
Učenje|Studying|Lernen|Tanulás
Voće i povrće|Fruit and veg|Obst und Gemüse|Gyümölcs és zöldség
strana|pages|Seiten|oldal
porcija|portions|Portionen|adag
min|min|Min.|perc
g|g|g|g
Cilj je ispunjen {0}|Goal reached {0}|Ziel erreicht: {0}|A cél teljesült: {0}
Drži plus da ide brže.|Hold plus to go faster.|Halte Plus gedrückt, dann geht es schneller.|Tartsd nyomva a pluszt, és gyorsabb lesz.
Dodaj još|Add more|Mehr hinzufügen|Még több
Šta hoćeš da brojiš?|What do you want to count?|Was möchtest du zählen?|Mit szeretnél számolni?
Cilj dnevno|Daily goal|Tagesziel|Napi cél
Po dodiru|Per tap|Pro Tippen|Koppintásonként
Napravi svoj|Make your own|Eigenen anlegen|Saját létrehozása
Više brojača uz Pro|More counters with Pro|Mehr Zähler mit Pro|Több számláló a Próval
Možeš i da upišeš „čitanje 12” kao obavezu. Brojači ostaju na telefonu i AI ih ne vidi.|You can also type “reading 12” as a to-do. Counters stay on your phone and AI does not see them.|Du kannst auch „Lesen 12” als Aufgabe eintippen. Zähler bleiben auf dem Handy, die KI sieht sie nicht.|Teendőként is beírhatod: „olvasás 12”. A számlálók a telefonon maradnak, az AI nem látja őket.
Nov rekord!|New record!|Neuer Rekord!|Új rekord!
Vreme je isteklo|Time is up|Die Zeit ist um|Lejárt az idő
Tačnih: {0}, talas {1}. Najbolje: {2}|Correct: {0}, wave {1}. Best: {2}|Richtig: {0}, Welle {1}. Bestwert: {2}|Helyes: {0}, {1}. hullám. Legjobb: {2}
Talas {0}|Wave {0}|Welle {0}|{0}. hullám
Ovaj put nije|Not this time|Diesmal nicht|Most nem sikerült
Broj je bio {0}, a upisano je {1}.|The number was {0}, you typed {1}.|Die Zahl war {0}, eingegeben wurde {1}.|A szám {0} volt, te ezt írtad: {1}.
cifara zapamćeno. Najbolje: {0}|digits remembered. Best: {0}|Ziffern gemerkt. Bestwert: {0}|megjegyzett számjegy. Legjobb: {0}
Zapamti broj|Remember the number|Merk dir die Zahl|Jegyezd meg a számot
Koji je bio broj?|What was the number?|Wie war die Zahl?|Mi volt a szám?
Proveri|Check|Prüfen|Ellenőrzés
Brzi račun|Quick maths|Schnellrechnen|Gyors számolás
Minut vremena i četiri ponuđena odgovora. Brži odgovor vredi više, a svaki peti diže talas.|One minute and four answers to choose from. Faster is worth more, and every fifth raises the wave.|Eine Minute und vier Antworten zur Wahl. Schneller zählt mehr, und jede fünfte hebt die Welle.|Egy perc és négy válaszlehetőség. A gyorsabb többet ér, és minden ötödik emeli a hullámot.
Broj se pokaže na trenutak, pa ga upišeš. Svaki put je za cifru duži.|A number shows for a moment, then you type it. Each one is a digit longer.|Eine Zahl erscheint kurz, dann tippst du sie ein. Jede ist eine Ziffer länger.|Egy szám felvillan, aztán beírod. Mindegyik egy számjeggyel hosszabb.
Igraj|Play|Spielen|Játék
Igraj#broj|Play|Spielen|Játék
Najbolje: {0}|Best: {0}|Bestwert: {0}|Legjobb: {0}
Pauza od minut dva, bez interneta i bez reklama.|A break of a minute or two, no internet and no ads.|Eine Pause von ein, zwei Minuten, ohne Internet und ohne Werbung.|Egy-két perc szünet, internet és reklám nélkül.
Ovde će se pojaviti tvoje beleške. Napiši prvu u kartici Obaveze.|Your notes will appear here. Write the first one in the To-dos tab.|Hier erscheinen deine Notizen. Schreib die erste im Tab Aufgaben.|Itt jelennek meg a jegyzeteid. Írd meg az elsőt a Teendők fülön.
Dodirni tačku da otvoriš belešku.|Tap a dot to open the note.|Tippe auf einen Punkt, um die Notiz zu öffnen.|Koppints egy pontra a jegyzet megnyitásához.
Beleške se povežu kad jedna pomene naslov druge. Vezu možeš da dodaš i kad otvoriš belešku.|Notes connect when one mentions the title of another. You can also add a link when you open a note.|Notizen verbinden sich, wenn eine den Titel der anderen erwähnt. In der geöffneten Notiz kannst du auch selbst verknüpfen.|A jegyzetek összekapcsolódnak, ha az egyik említi a másik címét. Megnyitott jegyzetnél te is hozzáadhatsz kapcsolatot.
Povezane beleške|Linked notes|Verknüpfte Notizen|Kapcsolt jegyzetek
Šta ti je važno?|What matters to you?|Was ist dir wichtig?|Mi fontos neked?
Kojim tempom?|At what pace?|In welchem Tempo?|Milyen tempóban?
Predlog za tebe|A suggestion for you|Ein Vorschlag für dich|Javaslat neked
Uključi ({0})|Turn on ({0})|Einschalten ({0})|Bekapcsolás ({0})
Uključeno: {0}|Turned on: {0}|Eingeschaltet: {0}|Bekapcsolva: {0}
Izaberi koliko hoćeš. Ništa se ne uključuje dok ne potvrdiš.|Pick as many as you like. Nothing turns on until you confirm.|Wähle so viele du willst. Nichts wird eingeschaltet, bevor du bestätigst.|Válassz, amennyit szeretnél. Semmi sem kapcsol be, amíg meg nem erősíted.
Koliko hoćeš da zaradiš mesečno, {0}|How much you want to earn a month, {0}|Wie viel du im Monat verdienen willst, {0}|Mennyit szeretnél keresni havonta, {0}
Vrati se i izaberi bar jednu stvar.|Go back and pick at least one thing.|Geh zurück und wähle mindestens eine Sache.|Menj vissza, és válassz legalább egyet.
Sve možeš kasnije da promeniš. Odgovori se ne čuvaju i nikome se ne šalju.|You can change everything later. Your answers are not stored or sent to anyone.|Du kannst alles später ändern. Die Antworten werden weder gespeichert noch verschickt.|Később mindent megváltoztathatsz. A válaszokat nem tároljuk, és senkinek sem küldjük el.
Više vode|More water|Mehr Wasser|Több víz
Redovan trening|Regular workouts|Regelmäßig trainieren|Rendszeres edzés
Manje odlaganja|Less putting off|Weniger aufschieben|Kevesebb halogatás
Bolji san|Better sleep|Besser schlafen|Jobb alvás
Manje trošenja|Spending less|Weniger ausgeben|Kevesebb költés
Veća zarada|Earning more|Mehr verdienen|Több kereset
Više čitanja|Reading more|Mehr lesen|Több olvasás
Mirnija glava|A calmer mind|Ein ruhigerer Kopf|Nyugodtabb fej
Lagano|Easy|Locker|Lazán
Redovno|Steady|Regelmäßig|Rendszeresen
Jako|Hard|Intensiv|Erősen
Mali koraci, lako za držanje.|Small steps, easy to keep up.|Kleine Schritte, leicht durchzuhalten.|Kis lépések, könnyű tartani.
Nešto svaki dan.|Something every day.|Jeden Tag etwas.|Minden nap valami.
Za one koji baš hoće.|For those who really want it.|Für alle, die es wirklich wollen.|Azoknak, akik nagyon akarják.
Navika: {0}|Habit: {0}|Gewohnheit: {0}|Szokás: {0}
Cilj: {0} čaša vode dnevno|Goal: {0} glasses of water a day|Ziel: {0} Gläser Wasser am Tag|Cél: napi {0} pohár víz
Cilj: {0} min fokusa dnevno|Goal: {0} min of focus a day|Ziel: {0} Min. Fokus am Tag|Cél: napi {0} perc fókusz
Mesečna zarada: {0}|Monthly earnings: {0}|Monatliches Einkommen: {0}|Havi kereset: {0}
U krevetu do 23h|In bed by 11 pm|Bis 23 Uhr im Bett|Ágyban 23 óráig
Dan bez nepotrebne kupovine|A day without needless shopping|Ein Tag ohne unnötige Käufe|Felesleges vásárlás nélküli nap
Pročitaj 5 strana|Read 5 pages|5 Seiten lesen|Olvass 5 oldalt
Pročitaj 10 strana|Read 10 pages|10 Seiten lesen|Olvass 10 oldalt
Pročitaj 20 strana|Read 20 pages|20 Seiten lesen|Olvass 20 oldalt
Pet minuta tišine|Five quiet minutes|Fünf Minuten Stille|Öt perc csend
Deset minuta tišine|Ten quiet minutes|Zehn Minuten Stille|Tíz perc csend
Dvadeset minuta tišine|Twenty quiet minutes|Zwanzig Minuten Stille|Húsz perc csend
{0}. godina|{0}|{0}|{0}
Dana sa završenom obavezom: {0}|Days with a finished to-do: {0}|Tage mit erledigter Aufgabe: {0}|Napok kész teendővel: {0}
Svaki kvadratić je jedan dan. Prvi čeka tebe.|Each square is one day. The first is waiting for you.|Jedes Kästchen ist ein Tag. Das erste wartet auf dich.|Minden kocka egy nap. Az első rád vár.
Brojke|Numbers|Zahlen|Számok
Period|Period|Zeitraum|Időszak
Naplaćeno|Collected|Eingenommen|Befolyt
Uspešnost|Win rate|Erfolgsquote|Nyerési arány
Novi upiti|New leads|Neue Anfragen|Új megkeresések
Od upita do posla|From lead to job|Von Anfrage bis Auftrag|Megkereséstől a munkáig
Još nema zatvorenih upita.|No closed leads yet.|Noch keine abgeschlossenen Anfragen.|Még nincs lezárt megkeresés.
{0} dobijeno, {1} izgubljeno|{0} won, {1} lost|{0} gewonnen, {1} verloren|{0} nyert, {1} elvesztett
{0}% prema periodu pre|{0}% against the period before|{0}% zum Zeitraum davor|{0}% az előző időszakhoz képest
Naplata po mesecima|Collected by month|Einnahmen nach Monat|Bevétel havonta
Gde stoje upiti|Where leads stand|Wo Anfragen stehen|Hol tartanak a megkeresések
Ko je koliko uradio|Who did how much|Wer wie viel geschafft hat|Ki mennyit végzett
, cilj {0} {1}|, goal {0} {1}|, Ziel {0} {1}|, cél {0} {1}
Raspored#dan|Schedule|Tagesplan|Napirend
RSD|RSD|RSD|RSD
Moj dan, raspored po satima, energija, trening, kofein i vitamini|My day, schedule by the hour, energy, workouts, caffeine and vitamins|Mein Tag, Plan nach Stunden, Energie, Training, Koffein und Vitamine|Napom, óránkénti beosztás, energia, edzés, koffein és vitaminok
Dva cilja, tri brojača i igre za glavu|Two goals, three counters and brain games|Zwei Ziele, drei Zähler und Denkspiele|Két cél, három számláló és agyjátékok
Raspored za celu nedelju, mapa mišića i mapa beleški|Schedule for the whole week, muscle map and map of notes|Plan für die ganze Woche, Muskelkarte und Notizkarte|Beosztás egész hétre, izomtérkép és jegyzettérkép
Više ciljeva, brojača i špilova kartica|More goals, counters and flashcard decks|Mehr Ziele, Zähler und Kartenstapel|Több cél, számláló és kártyapakli
Ciklus|Cycle|Zyklus|Ciklus
GPS put, tempo i kilometri|GPS route, pace and kilometers|GPS-Strecke, Tempo und Kilometer|GPS-útvonal, tempó és kilométerek
Horoskop|Horoscope|Horoskop|Horoszkóp
Hrana|Food|Essen|Étkezés
Kalendar, procena i simptomi|Calendar, estimate and symptoms|Kalender, Schätzung und Symptome|Naptár, becslés és tünetek
Kalorije, proteini i trener|Calories, protein and a coach|Kalorien, Eiweiß und ein Coach|Kalória, fehérje és edző
Koliko si danas za napor|How ready you are for effort today|Wie belastbar du heute bist|Mennyire vagy ma terhelhető
Serije, mišići i rekordi|Sets, muscles and records|Sätze, Muskeln und Rekorde|Sorozatok, izmok és rekordok
Spremnost|Readiness|Bereitschaft|Készenlét
Tvoj znak i mesečeve mene|Your sign and the moon phases|Dein Sternzeichen und die Mondphasen|A csillagjegyed és a holdfázisok
Ciklus ostaje samo na ovom telefonu. Ne ide na server, ne usklađuje se i AI ga ne vidi. Ulazi u rezervnu kopiju koju sam napraviš.|Your cycle stays on this phone only. It never goes to the server, is not synced, and the AI never sees it. It is included in a backup you make yourself.|Dein Zyklus bleibt nur auf diesem Handy. Er geht nicht an den Server, wird nicht synchronisiert und die KI sieht ihn nicht. Er ist in einer Sicherung enthalten, die du selbst erstellst.|A ciklusod csak ezen a telefonon marad. Nem kerül a szerverre, nem szinkronizálódik, és az AI nem látja. Bekerül a biztonsági mentésbe, amelyet te készítesz.
Dodirni još jednom da obrišeš sve|Tap again to delete everything|Noch einmal tippen, um alles zu löschen|Koppints újra a teljes törléshez
Dok ne upišeš dva ciklusa, računa se sa 28 dana.|Until you log two cycles, 28 days is assumed.|Bis du zwei Zyklen eingetragen hast, wird mit 28 Tagen gerechnet.|Amíg nem írsz be két ciklust, 28 nappal számolunk.
Kad je počela poslednja?|When did the last one start?|Wann hat die letzte begonnen?|Mikor kezdődött az utolsó?
Kako je bilo, {0}|How it was, {0}|Wie es war, {0}|Milyen volt, {0}
Kako je danas|How today feels|Wie es heute ist|Milyen a mai nap
Kasni {0}.|{0} late.|{0} überfällig.|{0} késés.
Može da odstupi oko {0}.|It can be off by about {0}.|Abweichung von etwa {0} möglich.|Körülbelül {0} eltérés lehet.
Najčešće: {0}.|Most often: {0}.|Am häufigsten: {0}.|Leggyakrabban: {0}.
Naredna se očekuje danas.|The next one is expected today.|Die nächste wird heute erwartet.|A következő mára várható.
Naredna za {0}, oko {1}|Next in {0}, around {1}|Nächste in {0}, um den {1}|Következő {0} múlva, {1} körül
Obeleži dane u kalendaru, pa ćeš videti kad se očekuje naredna.|Mark the days in the calendar to see when the next one is expected.|Markiere die Tage im Kalender, dann siehst du, wann die nächste erwartet wird.|Jelöld a napokat a naptárban, és látod, mikor várható a következő.
Obriši sve o ciklusu|Delete all cycle data|Alle Zyklusdaten löschen|Minden ciklusadat törlése
Ovo je procena po prethodnim ciklusima. Nije zaštita od trudnoće ni medicinski savet. Ako kasni, jako boli ili se naglo promeni, javi se lekaru.|This is an estimate from past cycles. It is not birth control or medical advice. If it is late, very painful or suddenly changes, see a doctor.|Das ist eine Schätzung aus früheren Zyklen. Sie ist keine Verhütung und kein medizinischer Rat. Wenn sie sich verspätet, stark schmerzt oder sich plötzlich ändert, geh zum Arzt.|Ez becslés a korábbi ciklusokból. Nem fogamzásgátlás és nem orvosi tanács. Ha késik, nagyon fáj vagy hirtelen megváltozik, fordulj orvoshoz.
Počela je danas|It started today|Sie hat heute begonnen|Ma kezdődött
Skini današnji dan|Unmark today|Heute entfernen|A mai nap törlése
Traje i danas|Still going today|Heute noch|Ma is tart
ciklus|cycle|Zyklus|ciklus
dan ciklusa|day of cycle|Zyklustag|ciklusnap
krvarenje|bleeding|Blutung|vérzés
upisano|logged|eingetragen|beírva
{0}. dan ciklusa|Day {0} of the cycle|{0}. Zyklustag|A ciklus {0}. napja
Upisano|Logged|Eingetragen|Beírva
Očekivano|Expected|Erwartet|Várható
Horoskop je za zabavu: tekst se bira po znaku i danu, na telefonu, bez AI-ja. Mesečeve mene se zaista računaju.|The horoscope is for fun: the text is picked by sign and day, on your phone, without AI. The moon phases are really calculated.|Das Horoskop ist zum Spaß: Der Text wird nach Sternzeichen und Tag gewählt, auf dem Handy, ohne KI. Die Mondphasen sind echt berechnet.|A horoszkóp szórakoztatás: a szöveget jegy és nap szerint választjuk, a telefonon, AI nélkül. A holdfázisokat valóban kiszámoljuk.
Izaberi svoj znak.|Pick your sign.|Wähle dein Sternzeichen.|Válaszd ki a csillagjegyed.
Mlad mesec: oko {0}|New moon: around {0}|Neumond: um den {0}|Újhold: {0} körül
Osvetljeno {0}%|{0}% lit|{0}% beleuchtet|{0}% megvilágítva
Pun mesec: oko {0}|Full moon: around {0}|Vollmond: um den {0}|Telihold: {0} körül
Srećan broj: {0}|Lucky number: {0}|Glückszahl: {0}|Szerencseszám: {0}
Ljubav|Love|Liebe|Szerelem
Posao#život|Work|Arbeit|Munka
Drugi znak|Another sign|Anderes Zeichen|Másik jegy
Znakovi|Signs|Sternzeichen|Csillagjegyek
 od {0} kcal| of {0} kcal| von {0} kcal| / {0} kcal
AI nije prepoznao obrok. Opiši ga malo drugačije ili upiši kalorije.|The AI did not recognize the meal. Describe it differently or enter the calories.|Die KI hat die Mahlzeit nicht erkannt. Beschreibe sie anders oder gib die Kalorien ein.|Az AI nem ismerte fel az ételt. Írd le másképp, vagy add meg a kalóriát.
Brojevi su procene po uobičajenim porcijama. Nije medicinski savet. Ako imaš bolest, alergiju, trudnoću ili težak odnos sa hranom, pitaj lekara. Dnevnik hrane ostaje na telefonu, a AI vidi samo ono što mu pošalješ dugmetom.|The numbers are estimates for usual portions. This is not medical advice. If you have an illness, an allergy, a pregnancy or a difficult relationship with food, ask a doctor. The food log stays on your phone, and the AI sees only what you send with the button.|Die Zahlen sind Schätzungen für übliche Portionen. Das ist kein medizinischer Rat. Bei Krankheit, Allergie, Schwangerschaft oder einem schwierigen Verhältnis zum Essen frag einen Arzt. Das Essenstagebuch bleibt auf dem Handy, und die KI sieht nur, was du per Knopf sendest.|A számok szokásos adagokra vonatkozó becslések. Ez nem orvosi tanács. Betegség, allergia, terhesség vagy az étkezéshez fűződő nehéz viszony esetén kérdezz orvost. Az étkezési napló a telefonon marad, az AI csak azt látja, amit gombbal elküldesz.
Dodaj: 2 jaja i parče hleba|Add: 2 eggs and a slice of bread|Neu: 2 Eier und eine Scheibe Brot|Új: 2 tojás és egy szelet kenyér
Kalorije|Calories|Kalorien|Kalória
Masti|Fat|Fett|Zsír
Ugljeni hidrati|Carbs|Kohlenhydrate|Szénhidrát
Ostaje još {0} kcal.|{0} kcal left.|Noch {0} kcal übrig.|Még {0} kcal maradt.
Ovo nije u tablici na telefonu. Neka proceni AI, ili upiši kalorije.|This is not in the table on your phone. Let the AI estimate it, or enter the calories.|Das steht nicht in der Tabelle auf dem Handy. Lass die KI schätzen oder gib die Kalorien ein.|Ez nincs a telefonon lévő táblázatban. Becsülje meg az AI, vagy írd be a kalóriát.
Pita AI šta ti danas još treba. Šalju se današnji obroci, cilj i tvoje pitanje, i to samo kad dodirneš dugme.|Asks the AI what you still need today. It sends today's meals, your goal and your question, and only when you tap the button.|Fragt die KI, was du heute noch brauchst. Gesendet werden die heutigen Mahlzeiten, dein Ziel und deine Frage, und nur wenn du auf den Knopf tippst.|Megkérdezi az AI-t, mire van még ma szükséged. A mai étkezéseket, a célodat és a kérdésedet küldi el, és csak akkor, ha megnyomod a gombot.
Pitaj trenera|Ask the coach|Coach fragen|Edző kérdezése
Pitaj: šta za večeru?|Ask: what's for dinner?|Frag: Was zum Abendessen?|Kérdezd: mi legyen vacsorára?
Pitanje za trenera|Question for the coach|Frage an den Coach|Kérdés az edzőnek
Proceni uz AI|Estimate with AI|Mit KI schätzen|Becslés AI-jal
Trener za hranu|Food coach|Ernährungscoach|Étkezési edző
Upiši gore šta je na tanjiru, na primer: 150 g piletine i pirinač.|Type above what is on your plate, for example: 150 g chicken and rice.|Schreib oben, was auf dem Teller ist, zum Beispiel: 150 g Hähnchen und Reis.|Írd be fent, mi van a tányéron, például: 150 g csirke és rizs.
procenio AI|estimated by AI|von der KI geschätzt|AI becslése
{0} g proteina|{0} g protein|{0} g Eiweiß|{0} g fehérje
Šta je na tanjiru|What is on the plate|Was ist auf dem Teller|Mi van a tányéron
{0}: oko {1} kcal. Danas ukupno {2}.|{0}: about {1} kcal. {2} in total today.|{0}: etwa {1} kcal. Heute insgesamt {2}.|{0}: kb. {1} kcal. Ma összesen {2}.
Dodaj puls|Add heart rate|Puls hinzufügen|Pulzus hozzáadása
Još nema broja za danas|No score for today yet|Noch kein Wert für heute|Ma még nincs érték
Kako ti se spremnost menja iz dana u dan.|How your readiness changes day by day.|Wie sich deine Bereitschaft von Tag zu Tag ändert.|Hogyan változik a készenléted napról napra.
Nije dozvoljeno. Uključi puls za Pregled u Health Connect-u.|Not allowed. Turn on heart rate for Pregled in Health Connect.|Nicht erlaubt. Aktiviere den Puls für Pregled in Health Connect.|Nincs engedélyezve. Kapcsold be a pulzust a Pregled számára a Health Connectben.
Podaci nisu pročitani.|The data could not be read.|Die Daten konnten nicht gelesen werden.|Az adatokat nem sikerült beolvasni.
Pojavi se kad sat ili telefon upiše san ili puls za prošlu noć.|It appears once your watch or phone saves sleep or heart rate for last night.|Er erscheint, sobald Uhr oder Handy Schlaf oder Puls der letzten Nacht speichern.|Akkor jelenik meg, ha az óra vagy a telefon menti az előző éjszaka alvását vagy pulzusát.
Poslednjih 14 dana|Last 14 days|Letzte 14 Tage|Az utolsó 14 nap
Puls se poredi sa tvojih poslednjih {0}, a ne sa drugima. To je procena, ne medicinski savet. Ostaje na telefonu i AI na internetu je ne vidi.|Your heart rate is compared with your own last {0}, not with other people. This is an estimate, not medical advice. It stays on your phone and online AI never sees it.|Dein Puls wird mit deinen letzten {0} verglichen, nicht mit anderen. Das ist eine Schätzung, kein medizinischer Rat. Sie bleibt auf dem Handy und Online-KI sieht sie nicht.|A pulzusodat a saját utolsó {0} adataihoz hasonlítjuk, nem másokéhoz. Ez becslés, nem orvosi tanács. A telefonon marad, az online AI nem látja.
Puls u mirovanju|Resting heart rate|Ruhepuls|Nyugalmi pulzus
Rastereti dan|Lighten the day|Tag entlasten|Könnyíts a napon
Računa se iz sna i pulsa koje meri sat, a svaki se poredi sa tvojim prosekom. Zato prvo poveži korake i san.|It is calculated from the sleep and heart rate your watch measures, each compared with your own average. So connect steps and sleep first.|Er wird aus Schlaf und Puls deiner Uhr berechnet, jeweils verglichen mit deinem Durchschnitt. Verbinde also zuerst Schritte und Schlaf.|Az órád által mért alvásból és pulzusból számoljuk, a saját átlagodhoz képest. Ezért előbb kapcsold össze a lépéseket és az alvást.
Skuplja se tvoj prosek: {0} od {1} dana.|Building your average: {0} of {1} days.|Dein Durchschnitt entsteht: {0} von {1} Tagen.|Készül az átlagod: {0} / {1} nap.
Spremnost: {0} od 100|Readiness: {0} out of 100|Bereitschaft: {0} von 100|Készenlét: {0} / 100
Tačnije je uz puls. Pregled ga samo čita, i to na telefonu.|It is more accurate with heart rate. Pregled only reads it, on your phone.|Mit Puls ist es genauer. Pregled liest ihn nur, und zwar auf dem Handy.|Pulzussal pontosabb. A Pregled csak olvassa, a telefonon.
Tvoj prosek je {0}.|Your average is {0}.|Dein Durchschnitt ist {0}.|Az átlagod {0}.
Varijabilnost pulsa|Heart rate variability|Herzfrequenzvariabilität|Pulzusvariabilitás
Za prošlu noć nema podatka.|No data for last night.|Keine Daten für letzte Nacht.|Nincs adat az előző éjszakáról.
Za sada se računa iz jednog podatka.|For now it is based on one measurement.|Vorerst beruht er auf einem Messwert.|Egyelőre egy adatból számoljuk.
od 100|out of 100|von 100|100-ból
{0}/min|{0} bpm|{0}/min|{0}/perc
GPS nije krenuo. Proveri da li je lokacija uključena.|GPS did not start. Check that location is turned on.|GPS ist nicht gestartet. Prüfe, ob der Standort eingeschaltet ist.|A GPS nem indult el. Ellenőrizd, hogy be van-e kapcsolva a helymeghatározás.
Kratko trčanje nije sačuvano.|The short run was not saved.|Der kurze Lauf wurde nicht gespeichert.|A rövid futás nem lett mentve.
Kreni, pa će se ovde videti put.|Start, and your route will show here.|Lauf los, dann erscheint hier deine Strecke.|Indulj el, és itt látszik majd az útvonalad.
Možeš da zaključaš telefon i staviš ga u džep. Put se beleži dok stoji obaveštenje.|You can lock the phone and put it in your pocket. The route is recorded while the notification is showing.|Du kannst das Handy sperren und einstecken. Die Strecke wird aufgezeichnet, solange die Benachrichtigung da ist.|Lezárhatod a telefont és zsebre teheted. Az útvonal rögzül, amíg az értesítés látszik.
Nastavi|Resume|Weiter|Folytatás
Ostavi ekran uključen, jer se put beleži samo dok je aplikacija otvorena.|Keep the screen on, because the route is recorded only while the app is open.|Lass den Bildschirm an, denn die Strecke wird nur aufgezeichnet, solange die App offen ist.|Hagyd bekapcsolva a képernyőt, mert az útvonal csak nyitott alkalmazásnál rögzül.
Po kilometru|Per kilometer|Pro Kilometer|Kilométerenként
Prekratko je, odbaci|Too short, discard|Zu kurz, verwerfen|Túl rövid, elvetés
Prethodna|Previous|Frühere|Korábbiak
Put ostaje na telefonu. Ne ide na server, AI ga ne vidi, a crta se bez mape da ne bi išao ni njoj.|The route stays on your phone. It never goes to the server or the AI, and it is drawn without a map so no map service gets it either.|Die Strecke bleibt auf dem Handy. Sie geht weder an den Server noch an die KI und wird ohne Karte gezeichnet, damit auch kein Kartendienst sie bekommt.|Az útvonal a telefonon marad. Nem kerül a szerverre, az AI nem látja, és térkép nélkül rajzoljuk, hogy térképszolgáltató se kapja meg.
Tražim signal. Izađi na otvoreno.|Looking for a signal. Go outside.|Suche Signal. Geh ins Freie.|Jelet keresek. Menj a szabadba.
Za put treba tačna lokacija. Uključi „Koristi tačnu lokaciju” za Pregled.|The route needs precise location. Turn on “Use precise location” for Pregled.|Für die Strecke wird der genaue Standort gebraucht. Aktiviere „Genauen Standort verwenden“ für Pregled.|Az útvonalhoz pontos hely kell. Kapcsold be a „Pontos hely használata” beállítást a Pregled számára.
prosek|average|Schnitt|átlag
put|distance|Strecke|táv
tempo|pace|Tempo|tempó
vreme|time|Zeit|idő
Bol u leđima|Back pain|Rückenschmerzen|Hátfájás
Bubuljice|Acne|Pickel|Pattanások
Folikularna faza|Follicular phase|Follikelphase|Follikuláris fázis
Glavobolja|Headache|Kopfschmerzen|Fejfájás
Grčevi|Cramps|Krämpfe|Görcsök
Jači apetit|Stronger appetite|Mehr Appetit|Nagyobb étvágy
Loš san|Poor sleep|Schlechter Schlaf|Rossz alvás
Lutealna faza|Luteal phase|Lutealphase|Luteális fázis
Menstruacija|Period|Periode|Menstruáció
Nadutost|Bloating|Blähbauch|Puffadás
Osetljive grudi|Tender breasts|Empfindliche Brüste|Érzékeny mellek
Plodni dani|Fertile days|Fruchtbare Tage|Termékeny napok
Promene raspoloženja|Mood swings|Stimmungsschwankungen|Hangulatingadozás
Umor|Fatigue|Müdigkeit|Fáradtság
Pregled beleži put. Dodirni da se vratiš.|Pregled is recording your route. Tap to return.|Pregled zeichnet deine Strecke auf. Tippe, um zurückzukehren.|A Pregled rögzíti az útvonalat. Koppints a visszatéréshez.
Trčanje je u toku|Run in progress|Lauf läuft|Futás folyamatban
Ako nešto smeta, reci to blago i odmah.|If something bothers you, say it gently and right away.|Wenn dich etwas stört, sag es sanft und gleich.|Ha valami zavar, mondd el kedvesen és azonnal.
Bik|Taurus|Stier|Bika
Blizanci|Gemini|Zwillinge|Ikrek
Dan traži red: prvo najteže, pa sve ostalo.|The day asks for order: the hardest first, then the rest.|Der Tag verlangt Ordnung: erst das Schwerste, dann der Rest.|A nap rendet kér: előbb a legnehezebb, aztán a többi.
Danas ti najviše prija da završiš nešto sitno što dugo čeka.|Finishing something small that has waited long will feel best today.|Heute tut es gut, etwas Kleines zu beenden, das lange wartet.|Ma az esik a legjobban, ha befejezel valami aprót, ami rég vár.
Danas vredi pitati, a ne pretpostaviti.|Today it pays to ask, not assume.|Heute lohnt es sich zu fragen, statt zu vermuten.|Ma érdemes kérdezni, nem feltételezni.
Deset minuta na vazduhu menja ceo dan.|Ten minutes outside changes the whole day.|Zehn Minuten an der Luft ändern den ganzen Tag.|Tíz perc a levegőn az egész napot megváltoztatja.
Devica|Virgo|Jungfrau|Szűz
Dobar dan da kažeš ne jednoj stvari, a da ne objašnjavaš zašto.|A good day to say no to one thing without explaining why.|Ein guter Tag, zu einer Sache Nein zu sagen, ohne Erklärung.|Jó nap arra, hogy magyarázat nélkül nemet mondj valamire.
Dobar dan za poruku koju odlažeš.|A good day for the message you keep putting off.|Ein guter Tag für die Nachricht, die du aufschiebst.|Jó nap arra az üzenetre, amit halogatsz.
Drži se svog tempa, tuđa žurba nije tvoja.|Keep your own pace, other people's rush is not yours.|Bleib bei deinem Tempo, fremde Eile ist nicht deine.|Tartsd a saját tempód, mások sietsége nem a tiéd.
Dvadeset minuta bez prekida danas vredi kao dva sata.|Twenty minutes without interruption are worth two hours today.|Zwanzig ungestörte Minuten sind heute zwei Stunden wert.|Húsz zavartalan perc ma két órát ér.
Ideja koja ti padne na pamet ujutru zaslužuje da je zapišeš.|The idea you get in the morning deserves to be written down.|Die Idee vom Morgen verdient es, notiert zu werden.|A reggeli ötleted megérdemli, hogy leírd.
Jarac|Capricorn|Steinbock|Bak
Jedan razgovor može da ti promeni plan, i to nabolje.|One conversation can change your plan, and for the better.|Ein Gespräch kann deinen Plan ändern, und zwar zum Besseren.|Egy beszélgetés megváltoztathatja a terved, méghozzá jó irányba.
Lav|Leo|Löwe|Oroszlán
Lepa reč bez povoda danas vredi najviše.|A kind word for no reason is worth the most today.|Ein nettes Wort ohne Anlass zählt heute am meisten.|Egy ok nélküli kedves szó ma a legtöbbet éri.
Lezi pola sata ranije nego juče.|Go to bed half an hour earlier than yesterday.|Geh eine halbe Stunde früher ins Bett als gestern.|Feküdj le fél órával korábban, mint tegnap.
Mali ustupak danas donosi mir za celu nedelju.|A small compromise today brings peace for the whole week.|Ein kleines Zugeständnis bringt heute Ruhe für die ganze Woche.|Egy kis engedmény ma egész hétre békét hoz.
Mesec opada|Waning gibbous|Abnehmender Mond|Fogyó hold
Mesec raste|Waxing gibbous|Zunehmender Mond|Növekvő hold
Mlad mesec|New moon|Neumond|Újhold
Mlad srp|Waxing crescent|Zunehmende Sichel|Növekvő sarló
Najbolja ideja dolazi na pauzi.|The best idea comes during a break.|Die beste Idee kommt in der Pause.|A legjobb ötlet szünetben jön.
Ne obećavaj rok pre nego što pogledaš kalendar.|Don't promise a deadline before checking your calendar.|Versprich keinen Termin, bevor du in den Kalender schaust.|Ne ígérj határidőt, mielőtt megnéznéd a naptárad.
Ne čekaj savršen trenutak da se javiš.|Don't wait for the perfect moment to get in touch.|Warte nicht auf den perfekten Moment, um dich zu melden.|Ne várj a tökéletes pillanatra, hogy jelentkezz.
Ne žuri. Ono što radiš polako danas ispadne najbolje.|Don't rush. What you do slowly turns out best today.|Keine Eile. Was du heute langsam machst, wird am besten.|Ne siess. Amit ma lassan csinálsz, az sikerül a legjobban.
Neko će ti se javiti u pravo vreme.|Someone will get in touch at the right time.|Jemand wird sich im richtigen Moment melden.|Valaki a legjobbkor fog jelentkezni.
Odložena stvar se vraća, ali lakša nego što misliš.|Something you put off comes back, but easier than you think.|Etwas Aufgeschobenes kommt zurück, aber leichter als gedacht.|Egy elhalasztott dolog visszatér, de könnyebb, mint hinnéd.
Ovan|Aries|Widder|Kos
Pojedi nešto zeleno.|Eat something green.|Iss etwas Grünes.|Egyél valami zöldet.
Pokaži da ti je stalo jednim malim delom.|Show you care with one small act.|Zeig mit einer kleinen Tat, dass dir etwas daran liegt.|Mutasd meg egy apró tettel, hogy fontos neked.
Popij čašu vode pre sledeće kafe.|Drink a glass of water before your next coffee.|Trink ein Glas Wasser vor dem nächsten Kaffee.|Igyál egy pohár vizet a következő kávé előtt.
Poslednja četvrt|Last quarter|Letztes Viertel|Utolsó negyed
Predloži nešto novo, makar samo drugu šetnju.|Suggest something new, even just a different walk.|Schlag etwas Neues vor, und sei es nur ein anderer Spaziergang.|Javasolj valami újat, akár csak egy másik sétát.
Protegni leđa, duže si za stolom nego što misliš.|Stretch your back, you've been at the desk longer than you think.|Streck den Rücken, du sitzt länger am Tisch, als du denkst.|Nyújtsd ki a hátad, régebb óta ülsz az asztalnál, mint hinnéd.
Proveri brojeve još jednom.|Check the numbers once more.|Prüf die Zahlen noch einmal.|Ellenőrizd még egyszer a számokat.
Prva četvrt|First quarter|Erstes Viertel|Első negyed
Pun mesec|Full moon|Vollmond|Telihold
Pusti muziku i pospremi jednu policu.|Put on music and tidy one shelf.|Mach Musik an und räum ein Regal auf.|Tegyél be zenét, és rakj rendet egy polcon.
Rak|Cancer|Krebs|Rák
Reci jasno šta ti treba i dobićeš to.|Say clearly what you need and you will get it.|Sag klar, was du brauchst, und du bekommst es.|Mondd ki világosan, mire van szükséged, és megkapod.
Ribe|Pisces|Fische|Halak
Saslušaj do kraja pre nego što odgovoriš.|Listen to the end before you answer.|Hör bis zum Ende zu, bevor du antwortest.|Hallgasd végig, mielőtt válaszolsz.
Skloni jednu stvar sa spiska i dan je odmah lakši.|Take one thing off the list and the day gets lighter at once.|Streich eine Sache von der Liste und der Tag wird gleich leichter.|Vegyél le egy dolgot a listáról, és a nap máris könnyebb.
Smeh danas rešava više od rasprave.|Laughter solves more than arguing today.|Lachen löst heute mehr als Streit.|A nevetés ma többet old meg, mint a vita.
Stari srp|Waning crescent|Abnehmende Sichel|Fogyó sarló
Stepenice umesto lifta, makar jednom.|Stairs instead of the elevator, at least once.|Treppe statt Aufzug, wenigstens einmal.|Lépcső lift helyett, legalább egyszer.
Strelac|Sagittarius|Schütze|Nyilas
Traži pomoć ranije nego obično.|Ask for help sooner than usual.|Bitte früher als sonst um Hilfe.|Kérj segítséget korábban, mint szoktál.
Udahni polako tri puta pre važnog razgovora.|Take three slow breaths before an important talk.|Atme vor einem wichtigen Gespräch dreimal langsam ein.|Végy három lassú lélegzetet egy fontos beszélgetés előtt.
Vaga|Libra|Waage|Mérleg
Veče bez telefona radi čuda.|An evening without the phone works wonders.|Ein Abend ohne Handy wirkt Wunder.|Egy este telefon nélkül csodákat tesz.
Vodolija|Aquarius|Wassermann|Vízöntő
Zatvori jednu staru stvar pre nego što otvoriš novu.|Close one old thing before you open a new one.|Schließ etwas Altes ab, bevor du Neues beginnst.|Zárj le egy régi dolgot, mielőtt újat kezdesz.
Škorpija|Scorpio|Skorpion|Skorpió
Telo je odmorno. Dobar dan za nešto teško.|Your body is rested. A good day for something hard.|Dein Körper ist ausgeruht. Ein guter Tag für etwas Schweres.|A tested kipihent. Jó nap valami nehézhez.
Telo traži lakši dan.|Your body asks for a lighter day.|Dein Körper braucht einen leichteren Tag.|A tested könnyebb napot kér.
Uobičajen dan. Drži svoj tempo.|A usual day. Keep your pace.|Ein normaler Tag. Halte dein Tempo.|Átlagos nap. Tartsd a tempód.
Mesec#nebo|Moon|Mond|Hold
Pauza#dugme|Pause|Pause|Szünet
Spremnost kroz poslednjih 14 dana|Readiness over the last 14 days|Bereitschaft der letzten 14 Tage|Készenlét az utolsó 14 napban
Hitno, važno i ono što može da čeka|Urgent, important and what can wait|Dringend, wichtig und was warten kann|Sürgős, fontos és ami várhat
I deljenje računa|And splitting a bill|Und Rechnungen teilen|És számlafelezés
Kartice|Flashcards|Lernkarten|Tanulókártyák
Ko kome duguje|Who owes whom|Wer schuldet wem|Ki kinek tartozik
Koliko sati bez jela|How many hours without food|Wie viele Stunden ohne Essen|Hány óra étkezés nélkül
Matrica|Matrix|Matrix|Mátrix
Post|Fasting|Fasten|Böjt
Učenje reči i ispita|Learn words and exam material|Vokabeln und Prüfungen lernen|Szavak és vizsgák tanulása
Dodaj: Ana mi duguje 500 din|Add: Ana owes me 500 din|Neu: Ana schuldet mir 500 din|Új: Ana tartozik nekem 500 din
Duguje mi|Owes me|Schuldet mir|Tartozik nekem
Duguje ti|Owes you|Schuldet dir|Tartozik neked
duguje ti|owes you|schuldet dir|tartozik neked
Dugujem|I owe|Ich schulde|Tartozom
Duguješ|You owe|Du schuldest|Tartozol
duguješ|you owe|du schuldest|tartozol
Izmireno|Settled|Beglichen|Rendezve
izmireno|settled|beglichen|rendezve
Kad nekom pozajmiš ili neko plati za tebe, upiši ovde.|When you lend someone money or someone pays for you, write it here.|Wenn du jemandem Geld leihst oder jemand für dich zahlt, schreib es hier auf.|Ha kölcsönadsz valakinek, vagy valaki fizet helyetted, írd ide.
Ko, na primer Ana, Marko|Who, for example Ana, Marko|Wer, zum Beispiel Ana, Marko|Ki, például Ana, Marko
Napiši, na primer: Ana mi duguje 500 din, ili dugujem Marku 20 eur.|Type, for example: Ana owes me 500 din, or I owe Marko 20 eur.|Schreib zum Beispiel: Ana schuldet mir 500 din, oder ich schulde Marko 20 eur.|Írd például: Ana tartozik nekem 500 din, vagy tartozom Marko 20 eur.
Nov dug|New debt|Neue Schuld|Új tartozás
Ostaje samo na ovom telefonu. Druga osoba ne dobija ništa dok joj sam ne pošalješ poruku. Valute se ne mešaju.|It stays on this phone only. The other person gets nothing until you send a message yourself. Currencies are not mixed.|Es bleibt nur auf diesem Handy. Die andere Person bekommt nichts, bis du selbst eine Nachricht sendest. Währungen werden nicht vermischt.|Csak ezen a telefonon marad. A másik ember semmit sem kap, amíg te nem küldesz üzenetet. A pénznemek nem keverednek.
Podeli račun|Split the bill|Rechnung teilen|Számla elosztása
Podeli račun ili upiši iznos|Split a bill or enter an amount|Rechnung teilen oder Betrag eingeben|Számla elosztása vagy összeg beírása
Podeljeno na {0}: po {1}|Split {0} ways: {1} each|Durch {0} geteilt: je {1}|{0} felé osztva: fejenként {1}
Podseti|Remind|Erinnern|Emlékeztető
Upiši ime i iznos.|Enter a name and an amount.|Gib einen Namen und einen Betrag ein.|Írj be egy nevet és egy összeget.
Za šta, ako hoćeš|What for, optional|Wofür, optional|Mire, ha szeretnéd
Zdravo! Da te podsetim na {0}. Hvala!|Hi! A quick reminder about {0}. Thanks!|Hallo! Kurze Erinnerung an {0}. Danke!|Szia! Csak emlékeztetlek: {0}. Köszi!
Besplatno je {0} špila, a uz Pro koliko hoćeš.|{0} decks are free, and as many as you like with Pro.|{0} Stapel sind kostenlos, mit Pro so viele du willst.|{0} pakli ingyenes, Próval annyi, amennyit szeretnél.
Bez odgovora: {0}. Popravi ih ispod.|Without an answer: {0}. Fix them below.|Ohne Antwort: {0}. Korrigiere sie unten.|Válasz nélkül: {0}. Javítsd ki lent.
Danas: {0}.|Today: {0}.|Heute: {0}.|Ma: {0}.
Dodaj kartice|Add cards|Karten hinzufügen|Kártyák hozzáadása
Dodirni da vidiš odgovor|Tap to see the answer|Tippe für die Antwort|Koppints a válaszért
Dodirni još jednom da obrišeš|Tap again to delete|Noch einmal tippen zum Löschen|Koppints újra a törléshez
Gotovo za danas|Done for today|Fertig für heute|Mára kész
Kartice ostaju na telefonu.|The cards stay on your phone.|Die Karten bleiben auf dem Handy.|A kártyák a telefonon maradnak.
Kartice se vraćaju kad im dođe vreme.|Cards come back when it is time.|Die Karten kommen wieder, wenn es Zeit ist.|A kártyák akkor térnek vissza, amikor itt az idejük.
Lako|Easy|Leicht|Könnyű
Napravi špil, pa dodaj pitanja i odgovore. Ono što ne znaš vraća se češće.|Make a deck, then add questions and answers. What you don't know comes back more often.|Erstelle einen Stapel und füge Fragen und Antworten hinzu. Was du nicht weißt, kommt öfter.|Készíts egy paklit, majd adj hozzá kérdéseket és válaszokat. Amit nem tudsz, gyakrabban jön vissza.
Naučeno {0} od {1}|{0} of {1} learned|{0} von {1} gelernt|{0} / {1} megtanulva
Nazad na špil|Back to the deck|Zurück zum Stapel|Vissza a paklihoz
Ne znam|Don't know|Weiß nicht|Nem tudom
Nov špil|New deck|Neuer Stapel|Új pakli
Nov špil: nemački, ispit iz prava|New deck: German, law exam|Neuer Stapel: Englisch, Juraprüfung|Új pakli: német, jogi vizsga
Obriši špil|Delete deck|Stapel löschen|Pakli törlése
Ostalo: {0}|Left: {0}|Übrig: {0}|Hátravan: {0}
Pokaži odgovor|Show the answer|Antwort zeigen|Válasz mutatása
Prazan špil|Empty deck|Leerer Stapel|Üres pakli
Svaki red: pitanje - odgovor|Each line: question - answer|Jede Zeile: Frage - Antwort|Minden sor: kérdés - válasz
Svaki red: pitanje - odgovor.|Each line: question - answer.|Jede Zeile: Frage - Antwort.|Minden sor: kérdés - válasz.
Uči|Study|Lernen|Tanulás
Znam|I know|Weiß ich|Tudom
na redu danas|due today|heute dran|ma esedékes
opet danas|again today|heute noch mal|ma újra
Dodirni obavezu da je premestiš.|Tap a to-do to move it.|Tippe auf eine Aufgabe, um sie zu verschieben.|Koppints egy teendőre az áthelyezéshez.
Dok ne premestiš sam, hitno je ono do sutra, a važno su tri najvažnije i obaveze sa više poena.|Until you move them yourself, urgent means due by tomorrow, and important means your top three and to-dos with more points.|Bis du sie selbst verschiebst, gilt als dringend, was bis morgen fällig ist, und als wichtig deine Top 3 und Aufgaben mit mehr Punkten.|Amíg te nem helyezed át, sürgős az, ami holnapig esedékes, fontos pedig a három legfontosabb és a több pontot érő teendő.
Kad upišeš obaveze, ovde se same rasporede.|Once you add to-dos, they sort themselves here.|Sobald du Aufgaben einträgst, ordnen sie sich hier selbst.|Ha teendőket írsz be, itt maguktól elrendeződnek.
Prazno|Empty|Leer|Üres
Premesti u: {0}|Move to: {0}|Verschieben nach: {0}|Áthelyezés ide: {0}
Rasporedi ponovo samo|Sort automatically again|Wieder automatisch ordnen|Automatikus rendezés újra
Bez jela: {0}|Without food: {0}|Ohne Essen: {0}|Étkezés nélkül: {0}
Cilj je ispunjen. Jedi kad hoćeš.|Goal reached. Eat whenever you like.|Ziel erreicht. Iss, wann du willst.|A cél teljesült. Egyél, amikor szeretnél.
Cilj: {0} h|Goal: {0} h|Ziel: {0} Std.|Cél: {0} óra
Koliko sati|How many hours|Wie viele Stunden|Hány óra
Kreni posle poslednjeg obroka.|Start after your last meal.|Starte nach deiner letzten Mahlzeit.|Indítsd az utolsó étkezésed után.
Od {0}, do {1}|From {0} to {1}|Von {0} bis {1}|{0} és {1} között
Ovo samo broji vreme i nije medicinski savet. Nije za trudnice, dojilje, mlađe od 18, osobe sa dijabetesom ni one koji imaju ili su imali poremećaj ishrane. Voda je uvek u redu. Ako ti je loše, jedi i javi se lekaru.|This only counts time and is not medical advice. It is not for anyone who is pregnant, breastfeeding, under 18, has diabetes, or has or had an eating disorder. Water is always fine. If you feel unwell, eat and see a doctor.|Das zählt nur die Zeit und ist kein medizinischer Rat. Es ist nichts für Schwangere, Stillende, unter 18-Jährige, Menschen mit Diabetes oder mit einer jetzigen oder früheren Essstörung. Wasser ist immer in Ordnung. Wenn dir schlecht ist, iss und geh zum Arzt.|Ez csak az időt számolja, nem orvosi tanács. Nem való várandósoknak, szoptatóknak, 18 év alattiaknak, cukorbetegeknek, sem azoknak, akiknek étkezési zavaruk van vagy volt. Vizet mindig ihatsz. Ha rosszul vagy, egyél és fordulj orvoshoz.
Pola sata kasnije|Half an hour later|Halbe Stunde später|Fél órával később
Post je gotov|The fast is over|Das Fasten ist vorbei|A böjt véget ért
Počelo je sat ranije|It started an hour earlier|Begann eine Stunde früher|Egy órával korábban kezdődött
Prošlo je {0} sati.|{0} hours have passed.|{0} Stunden sind vergangen.|{0} óra telt el.
Završi post|End the fast|Fasten beenden|Böjt befejezése
cilj|goal|Ziel|cél
od {0} h|of {0} h|von {0} Std.|/ {0} óra
Duguješ: {0}, {1}.|You owe {0} {1}.|Du schuldest {0} {1}.|Tartozol: {0}, {1}.
{0} ti duguje {1}.|{0} owes you {1}.|{0} schuldet dir {1}.|{0} tartozik neked: {1}.
Hitno i važno|Urgent and important|Dringend und wichtig|Sürgős és fontos
Hitno, nije važno|Urgent, not important|Dringend, nicht wichtig|Sürgős, nem fontos
Nije ni hitno ni važno|Neither urgent nor important|Weder dringend noch wichtig|Se nem sürgős, se nem fontos
Pusti|Let go|Loslassen|Engedd el
Skrati ili predaj|Shorten or delegate|Kürzen oder abgeben|Rövidítsd vagy add át
Uradi odmah|Do now|Sofort erledigen|Csináld most
Važno, nije hitno|Important, not urgent|Wichtig, nicht dringend|Fontos, nem sürgős
Sve#liste|All|Alle|Mind
Ništa na ovoj listi.|Nothing on this list.|Nichts auf dieser Liste.|Semmi ezen a listán.
Na spisku: {0}.|On the list: {0}.|Auf der Liste: {0}.|A listán: {0}.
Filter, zubar, posteljina|Filter, dentist, bed linen|Filter, Zahnarzt, Bettwäsche|Szűrő, fogorvos, ágynemű
Jela za nedelju i spisak|Meals for the week and a list|Essen für die Woche und Liste|Heti ételek és lista
Meni i recepti|Menu and recipes|Speiseplan und Rezepte|Menü és receptek
Obrazac, zamene i sati|Pattern, swaps and hours|Muster, Tausch und Stunden|Minta, cserék és órák
Poslednji put|Last time|Das letzte Mal|Utoljára
Raspored časova|Class timetable|Stundenplan|Órarend
Smene|Shifts|Schichten|Műszakok
Škola i fakultet, A i B nedelja|School and college, A and B weeks|Schule und Uni, A- und B-Woche|Iskola és egyetem, A és B hét
Do {0}|Until {0}|Bis {0}|Eddig: {0}
Dodaj: pon 8:00-8:45 matematika, 12|Add: mon 8:00-8:45 math, 12|Neu: Mo 8:00-8:45 Mathe, 12|Új: hétfő 8:00-8:45 matek, 12
Izaberi dan|Choose a day|Tag wählen|Nap választása
Napiši dan, vreme i predmet, na primer: pon 8:00-8:45 matematika, kabinet 12.|Type the day, time and subject, for example: mon 8:00-8:45 math, room 12.|Schreib Tag, Zeit und Fach, zum Beispiel: Mo 8:00-8:45 Mathe, Raum 12.|Írd be a napot, az időt és a tantárgyat, például: hétfő 8:00-8:45 matek, 12-es terem.
Nedelja {0}|Week {0}|Woche {0}|{0} hét
Nema više časova|No more classes|Keine Stunden mehr|Nincs több óra
Nov čas|New class|Neue Stunde|Új óra
Ova nedelja je {0}|This is week {0}|Diese Woche ist {0}|Ez a hét: {0}
Ove nedelje je {0} raspored.|This week uses timetable {0}.|Diese Woche gilt Plan {0}.|Ezen a héten az {0} órarend van.
Pokaži među obavezama|Show among to-dos|Bei den Aufgaben zeigen|Mutasd a teendők között
Raspust|School break|Ferien|Szünidő
Raspust do {0}|Break until {0}|Ferien bis {0}|Szünidő eddig: {0}
Sledeći danas|Next today|Heute als Nächstes|Ma következik
Slovo desno znači da je čas samo svake druge nedelje. Dodirni ga da promeniš.|The letter on the right means the class is only every other week. Tap it to change.|Der Buchstabe rechts heißt, dass die Stunde nur jede zweite Woche ist. Tippe ihn zum Ändern an.|A jobb oldali betű azt jelenti, hogy az óra csak kéthetente van. Koppints rá a módosításhoz.
Svake nedelje|Every week|Jede Woche|Minden héten
Za ovaj dan nema časova. Ovde možeš da pišeš i samo: 9:50 fizika.|No classes on this day. Here you can also type just: 9:50 physics.|Keine Stunden an diesem Tag. Hier reicht auch: 9:50 Physik.|Ezen a napon nincs óra. Itt elég ennyi is: 9:50 fizika.
Zameni|Swap|Tauschen|Csere
300 g brašna|300 g flour|300 g Mehl|300 g liszt
2 jaja|2 eggs|2 Eier|2 tojás
Bez sastojaka.|No ingredients.|Keine Zutaten.|Nincsenek hozzávalók.
Dodirni jelo ispod da ga staviš u ovaj dan.|Tap a meal below to put it on this day.|Tippe unten auf ein Gericht, um es an diesem Tag einzuplanen.|Koppints lent egy ételre, hogy erre a napra tedd.
Ista namirnica iz više jela se sabere u jedan red. Recepti ostaju na telefonu.|The same ingredient from several meals is added up in one line. Recipes stay on your phone.|Dieselbe Zutat aus mehreren Gerichten wird in einer Zeile addiert. Rezepte bleiben auf dem Handy.|Ugyanaz a hozzávaló több ételből egy sorban összeadódik. A receptek a telefonon maradnak.
Izmeni recept|Edit recipe|Rezept ändern|Recept szerkesztése
Naziv jela|Meal name|Name des Gerichts|Étel neve
Nov recept|New recipe|Neues Rezept|Új recept
Ovde stoje tvoja jela i šta treba za njih.|Your meals and what they need go here.|Hier stehen deine Gerichte und was du dafür brauchst.|Itt vannak az ételeid és a hozzávalóik.
Priprema, ako hoćeš|Preparation, optional|Zubereitung, optional|Elkészítés, ha szeretnéd
Prvo dodaj recept.|Add a recipe first.|Füge zuerst ein Rezept hinzu.|Előbb adj hozzá egy receptet.
Recepti|Recipes|Rezepte|Receptek
Sastojci, svaki u svom redu|Ingredients, one per line|Zutaten, eine pro Zeile|Hozzávalók, soronként egy
Skloni: {0}|Remove: {0}|Entfernen: {0}|Eltávolítás: {0}
Stavi na spisak|Put on the list|Auf die Liste setzen|Listára tesz
Upiši naziv jela.|Enter the meal name.|Gib den Namen des Gerichts ein.|Írd be az étel nevét.
Za narednih 7 dana|For the next 7 days|Für die nächsten 7 Tage|A következő 7 napra
Bez roka|No due date|Ohne Frist|Határidő nélkül
Dodaj u obaveze|Add to to-dos|Zu den Aufgaben|Hozzáadás a teendőkhöz
Dodaj: zamena filtera|Add: replace the filter|Neu: Filter wechseln|Új: szűrőcsere
Ideje|Ideas|Ideen|Ötletek
Kad je bilo|When it was|Wann es war|Mikor volt
Kad je poslednji put zamenjen filter? A zubar? Upiši jednom, pa više ne moraš da pamtiš.|When was the filter last replaced? And the dentist? Log it once and you no longer have to remember.|Wann wurde der Filter zuletzt gewechselt? Und der Zahnarzt? Trag es einmal ein, dann musst du es dir nicht mehr merken.|Mikor volt utoljára szűrőcsere? És a fogorvos? Írd be egyszer, és többé nem kell fejben tartanod.
Na koliko|How often|Wie oft|Milyen gyakran
Ostaje na telefonu.|It stays on your phone.|Bleibt auf dem Handy.|A telefonon marad.
Pre {0}|{0} ago|Vor {0}|{0} ezelőtt
Sada#uradjeno|Done now|Jetzt erledigt|Most kész
U proseku na {0}.|Every {0} on average.|Im Schnitt alle {0}.|Átlag: {0}.
Zapisano: {0}, {1}.|Saved: {0}, {1}.|Notiert: {0}, {1}.|Feljegyezve: {0}, {1}.
još nije upisano|not logged yet|noch nicht eingetragen|még nincs beírva
još {0}|{0} left|noch {0}|még {0}
juče|yesterday|gestern|tegnap
kasni {0}|{0} overdue|{0} überfällig|{0} késés
pre {0}|{0} ago|vor {0}|{0} ezelőtt
vreme je|it's time|es ist Zeit|itt az idő
Šta pratiš|What you track|Was du verfolgst|Mit követsz
Dodirni dan u nizu koji je danas.|Tap the day in the pattern that is today.|Tippe im Muster auf den Tag, der heute ist.|Koppints a mintában arra a napra, amelyik a mai.
Dodirni dan za zamenu, godišnji ili bolovanje.|Tap a day for a swap, vacation or sick leave.|Tippe auf einen Tag für Tausch, Urlaub oder Krankheit.|Koppints egy napra csere, szabadság vagy betegség miatt.
Gotovo sa izmenom|Done editing|Fertig mit Ändern|Szerkesztés kész
Izaberi kako radiš. Sve može posle da se menja.|Choose how you work. You can change everything later.|Wähle, wie du arbeitest. Du kannst später alles ändern.|Válaszd ki, hogyan dolgozol. Később minden módosítható.
Izmeni smene i obrazac|Edit shifts and pattern|Schichten und Muster ändern|Műszakok és minta szerkesztése
Naredna smena: {0}|Next shift: {0}|Nächste Schicht: {0}|Következő műszak: {0}
Nova smena|New shift|Neue Schicht|Új műszak
Obrazac koji se vrti|Repeating pattern|Wiederkehrendes Muster|Ismétlődő minta
Obriši smene|Delete shifts|Schichten löschen|Műszakok törlése
Skini poslednji dan|Remove the last day|Letzten Tag entfernen|Utolsó nap törlése
Slobodan dan|Day off|Freier Tag|Szabadnap
Slobodno|Off|Frei|Szabad
slobodno|off|frei|szabad
Smena|Shift|Schicht|Műszak
Tada ih vide i raspored i predlog alarma.|Then the schedule and the alarm suggestion see them too.|Dann sehen sie auch der Tagesplan und der Wecker-Vorschlag.|Ekkor a napirend és az ébresztőjavaslat is látja őket.
radnih dana|working days|Arbeitstage|munkanap
slobodnih|days off|freie Tage|szabadnap
u mesecu|this month|im Monat|a hónapban
Kontrola kod lekara|Medical check-up|Arztkontrolle|Orvosi ellenőrzés
Nova četkica za zube|New toothbrush|Neue Zahnbürste|Új fogkefe
Poziv roditeljima|Call your parents|Eltern anrufen|Szülők felhívása
Promena posteljine|Change the bed linen|Bettwäsche wechseln|Ágyneműcsere
Servis auta|Car service|Auto-Service|Autószerviz
Zamena filtera|Replace the filter|Filter wechseln|Szűrőcsere
Zubar|Dentist|Zahnarzt|Fogorvos
Čišćenje frižidera|Clean the fridge|Kühlschrank putzen|Hűtőtisztítás
Dan, noć, pa dva slobodna|Day, night, then two days off|Tag, Nacht, dann zwei freie Tage|Nappal, éjszaka, majd két szabadnap
Dnevna smena|Day shift|Tagschicht|Nappali műszak
Druga smena|Second shift|Spätschicht|Második műszak
Dve smene|Two shifts|Zwei Schichten|Két műszak
Nedelja prve, nedelja druge|A week of first, a week of second|Eine Woche früh, eine Woche spät|Egy hét első, egy hét második
Noćna smena|Night shift|Nachtschicht|Éjszakai műszak
Od ponedeljka do petka|Monday to Friday|Montag bis Freitag|Hétfőtől péntekig
Prva smena|First shift|Frühschicht|Első műszak
Prva, druga, treća, po nedelju|First, second, third, a week each|Früh, spät, Nacht, je eine Woche|Első, második, harmadik, egy-egy hét
Treća smena|Third shift|Nachtschicht|Harmadik műszak
Tri smene|Three shifts|Drei Schichten|Három műszak
Uvek ista|Always the same|Immer gleich|Mindig ugyanaz
Nađi alat|Find a tool|Werkzeug finden|Eszköz keresése
Na primer: trčanje|For example: running|Zum Beispiel: Laufen|Például: futás
Omiljeni|Favorites|Favoriten|Kedvencek
Izmeni omiljene|Edit favorites|Favoriten ändern|Kedvencek módosítása
Izaberi omiljene|Choose favorites|Favoriten wählen|Kedvencek kiválasztása
Dodirni do {0} alata. Stoje na vrhu i među prečicama u Obavezama.|Tap up to {0} tools. They stay at the top and among the shortcuts in To-dos.|Tippe auf bis zu {0} Werkzeuge. Sie stehen oben und bei den Kurzwahlen unter Aufgaben.|Koppints legfeljebb {0} eszközre. Felül és a Teendők gyorsgombjai között jelennek meg.
Čeka te|Waiting for you|Wartet auf dich|Rád vár
Kartice, jela, post i ono što je opet vreme da se uradi|Flashcards, meals, fasting and things that are due again|Karteikarten, Gerichte, Fasten und was wieder fällig ist|Kártyák, ételek, böjt és ami újra esedékes
Pojavi se kad u Alatima nešto bude na redu.|Appears when something in Tools is due.|Erscheint, wenn unter Werkzeuge etwas ansteht.|Akkor jelenik meg, ha az Eszközökben valami esedékes.
Post traje {0}|Fasting for {0}|Fasten seit {0}|Böjt: {0}
Cilj je {0} h|The goal is {0} h|Das Ziel sind {0} Std.|A cél {0} óra
Danas na meniju|On today's menu|Heute auf dem Speiseplan|A mai menün
Kasni {0}|{0} overdue|{0} überfällig|Késés: {0}
Danas je vreme|Due today|Heute fällig|Ma esedékes
Za ponavljanje danas|To review today|Heute zu wiederholen|Mai ismétlés
Prošlo je {0} od poslednjeg puta.|It has been {0} since the last time.|Seit dem letzten Mal: {0}.|A legutóbbi óta eltelt: {0}.
Traži kroz sve što je upisano, i kroz alate. Sve ostaje na telefonu.|Searches everything you entered, and the tools. It all stays on the phone.|Durchsucht alles, was du eingetragen hast, und die Werkzeuge. Alles bleibt auf dem Handy.|Mindenben keres, amit beírtál, és az eszközökben is. Minden a telefonon marad.
Auto|Car|Auto|Autó
Auto: {0}|Car: {0}|Auto: {0}|Autó: {0}
Dodaj: 45 l 8500 din 123450 km|Add: 45 l 8500 din 123450 km|Neu: 45 l 8500 din 123450 km|Új: 45 l 8500 din 123450 km
Dodirni i izaberi dan|Tap and choose a day|Tippe und wähle einen Tag|Koppints, és válassz napot
Gorivo ovog meseca|Fuel this month|Kraftstoff diesen Monat|Üzemanyag ebben a hónapban
Kad sipaš do punog, upiši litre i kilometražu. Od drugog sipanja vidiš koliko auto troši.|When you fill the tank, enter the liters and the odometer. From the second fill-up you see how much the car uses.|Wenn du volltankst, trag Liter und Kilometerstand ein. Ab der zweiten Tankfüllung siehst du den Verbrauch.|Teletankoláskor írd be a litereket és a kilométerállást. A második tankolástól látod a fogyasztást.
Kilometraža je manja od prethodne, {0}.|The odometer is lower than last time, {0}.|Der Kilometerstand ist niedriger als zuletzt, {0}.|A kilométerállás kisebb az előzőnél, {0}.
Na koliko kilometara ide servis?|How often is the car serviced?|Nach wie vielen Kilometern ist Service?|Hány kilométerenként van szerviz?
Napiši litre i kilometražu, na primer: 45 l 8500 din 123450 km.|Write the liters and the odometer, for example: 45 l 8500 din 123450 km.|Schreib Liter und Kilometerstand, zum Beispiel: 45 l 8500 din 123450 km.|Írd be a litereket és a kilométerállást, például: 45 l 8500 din 123450 km.
Novo sipanje|New fill-up|Neue Tankfüllung|Új tankolás
Potrošnja je tačna ako svaki put sipaš do punog. Podsetnik stiže dve nedelje i dva dana pre roka. Ostaje na telefonu.|The consumption is right if you fill the tank each time. Reminders come two weeks and two days before a date. It stays on the phone.|Der Verbrauch stimmt, wenn du immer volltankst. Erinnerungen kommen zwei Wochen und zwei Tage vor dem Termin. Alles bleibt auf dem Handy.|A fogyasztás akkor pontos, ha mindig teletankolsz. Az emlékeztető két héttel és két nappal a határidő előtt érkezik. A telefonon marad.
Prosečna potrošnja|Average consumption|Durchschnittsverbrauch|Átlagfogyasztás
Rokovi|Dates to remember|Fristen|Határidők
Servis|Service|Service|Szerviz
Servis je urađen|Service is done|Service ist erledigt|A szerviz kész
Servis kasni {0}|Service is overdue by {0}|Service überfällig seit {0}|A szerviz késik: {0}
Servis na {0}|Service at {0}|Service bei {0}|Szerviz ennyinél: {0}
Sipanja|Fill-ups|Tankfüllungen|Tankolások
Sledeći za {0}|Next in {0}|Nächster in {0}|Következő: {0} múlva
Ukloni rok|Remove date|Frist entfernen|Határidő törlése
Upiši i sledeće sipanje, pa se vidi potrošnja.|Enter the next fill-up too, and the consumption will show.|Trag auch die nächste Tankfüllung ein, dann siehst du den Verbrauch.|Írd be a következő tankolást is, és látszik a fogyasztás.
isteklo pre {0}|expired {0} ago|seit {0} abgelaufen|{0} óta lejárt
ističe danas|expires today|läuft heute ab|ma jár le
{0} l na 100 km|{0} l per 100 km|{0} l auf 100 km|{0} l / 100 km
{0} na 100 km|{0} per 100 km|{0} auf 100 km|{0} / 100 km
Ako ti se zavrti u glavi, stani i diši normalno. Ovo je opuštanje, a ne lečenje.|If you feel dizzy, stop and breathe normally. This is relaxation, not treatment.|Wenn dir schwindlig wird, hör auf und atme normal. Das ist Entspannung, keine Behandlung.|Ha szédülsz, hagyd abba, és lélegezz normálisan. Ez ellazulás, nem kezelés.
Danas {0}|Today {0}|Heute {0}|Ma {0}
Disanje|Breathing|Atmen|Légzés
Gotovo. Kako si sada?|Done. How do you feel now?|Fertig. Wie geht es dir jetzt?|Kész. Hogy érzed magad?
Kako|How|Wie|Hogyan
Garancije|Warranties|Garantien|Garanciák
Gde je račun, ako hoćeš|Where the receipt is, if you like|Wo der Beleg liegt, wenn du magst|Hol a számla, ha szeretnéd
Isteklo|Expired|Abgelaufen|Lejárt
Ističe danas|Expires today|Läuft heute ab|Ma jár le
Kad se nešto pokvari, ovde vidiš da li je još pod garancijom i gde je račun.|When something breaks, you see here if it is still under warranty and where the receipt is.|Wenn etwas kaputtgeht, siehst du hier, ob noch Garantie besteht und wo der Beleg liegt.|Ha valami elromlik, itt látod, hogy garanciális-e még, és hol a számla.
Koliko važi|How long it lasts|Wie lange sie gilt|Meddig érvényes
Na primer: fioka u hodniku|For example: drawer in the hallway|Zum Beispiel: Schublade im Flur|Például: fiók az előszobában
Na primer: frižider|For example: fridge|Zum Beispiel: Kühlschrank|Például: hűtő
Nova garancija|New warranty|Neue Garantie|Új garancia
Podsetnik stiže mesec dana pre kraja. Ostaje na telefonu.|A reminder comes a month before the end. It stays on the phone.|Eine Erinnerung kommt einen Monat vor Ende. Alles bleibt auf dem Handy.|Egy hónappal a vége előtt emlékeztető érkezik. A telefonon marad.
Upiši šta je kupljeno.|Enter what was bought.|Trag ein, was gekauft wurde.|Írd be, mit vettél.
Važi do {0}|Valid until {0}|Gültig bis {0}|Érvényes eddig: {0}
Šta je kupljeno|What was bought|Was gekauft wurde|Mit vettél
Dodaj: 2 knjige|Add: 2 books|Neu: 2 Bücher|Új: 2 könyv
Gde ideš|Where you are going|Wohin du fährst|Hová mész
Još nešto za put|Something else for the trip|Noch etwas für die Reise|Még valami az útra
Kakav je put|What kind of trip|Art der Reise|Milyen út
Koliko dana|How many days|Wie viele Tage|Hány nap
Manje|Less|Weniger|Kevesebb
Više|More|Mehr|Több
Na primer: Zlatibor|For example: Zlatibor|Zum Beispiel: Zlatibor|Például: Zlatibor
Napravi spisak|Make the list|Liste erstellen|Lista készítése
Nov put|New trip|Neue Reise|Új út
Obriši spisak|Delete the list|Liste löschen|Lista törlése
Pakovanje|Packing|Packen|Csomagolás
Ponovo za sledeći put|Reuse for the next trip|Für die nächste Reise nutzen|Újra a következő útra
Reci gde ideš i na koliko dana, a spisak se sastavi sam. Posle ga samo štikliraš.|Say where you are going and for how many days, and the list makes itself. Then you just tick it off.|Sag, wohin und für wie viele Tage, und die Liste entsteht von selbst. Danach hakst du nur noch ab.|Mondd meg, hová mész és hány napra, és a lista magától elkészül. Utána csak kipipálod.
Spakovano {0} od {1}|Packed {0} of {1}|{0} von {1} gepackt|Becsomagolva: {0} / {1}
Spisak je ponovo prazan.|The list is unticked again.|Die Liste ist wieder offen.|A lista újra kipipálatlan.
Sve je spakovano|Everything is packed|Alles ist gepackt|Minden be van csomagolva
Do kada važe i gde je račun|Until when and where the receipt is|Wie lange und wo der Beleg liegt|Meddig érvényes, és hol a számla
Gorivo, servis i registracija|Fuel, service and registration|Tanken, Service und Zulassung|Tankolás, szerviz, forgalmi
Kuća i put|Home and travel|Haushalt und Reisen|Otthon és utazás
Par minuta da se smiriš|A few minutes to calm down|Ein paar Minuten zur Ruhe|Pár perc megnyugvás
Spisak za put koji se sam sastavi|A trip list that makes itself|Eine Packliste, die von selbst entsteht|Útlista, ami magától elkészül
Osiguranje|Insurance|Versicherung|Biztosítás
Registracija|Registration|Zulassung|Forgalmi engedély
Tehnički pregled|Technical inspection|Hauptuntersuchung|Műszaki vizsga
Vinjeta|Vignette|Vignette|Autópálya-matrica
Zamena guma|Tire change|Reifenwechsel|Gumicsere
Kvadrat|Box|Quadrat|Négyzet
Pred san|Before sleep|Vor dem Schlafen|Alvás előtt
Smiri se|Calm down|Beruhige dich|Nyugodj meg
Udah 4, izdah 6|In 4, out 6|Ein 4, aus 6|Be 4, ki 6
Udah 4, zadrži 7, izdah 8|In 4, hold 7, out 8|Ein 4, halten 7, aus 8|Be 4, tartsd 7, ki 8
Zadrži|Hold|Halten|Tartsd
Četiri puta po 4|Four times 4|Viermal 4|Négyszer 4
Adapter za struju|Power adapter|Reiseadapter|Hálózati adapter
Balzam za usne|Lip balm|Lippenbalsam|Ajakbalzsam
Baterijska lampa|Flashlight|Taschenlampe|Zseblámpa
Debele čarape|Thick socks|Dicke Socken|Vastag zokni
Dezodorans|Deodorant|Deo|Dezodor
Dečja presvlaka|Child's change of clothes|Wechselkleidung fürs Kind|Gyerek váltóruha
Dečja zdravstvena knjižica|Child's health card|Gesundheitskarte des Kindes|Gyerek egészségügyi kártyája
Dokumenta i novac|Documents and money|Dokumente und Geld|Iratok és pénz
Donji veš|Underwear|Unterwäsche|Alsónemű
Duks|Sweatshirt|Pullover|Pulóver
Eksterna baterija|Power bank|Powerbank|Külső akkumulátor
Grickalice i voda|Snacks and water|Snacks und Wasser|Nasi és víz
Higijena|Toiletries|Hygiene|Tisztálkodás
Hrana za ljubimca|Pet food|Tierfutter|Állateledel
Igračke i knjiga|Toys and a book|Spielzeug und ein Buch|Játékok és könyv
Inostranstvo|Abroad|Ausland|Külföld
Kabanica|Raincoat|Regenjacke|Esőkabát
Kampovanje|Camping|Camping|Kempingezés
Kapa za sunce|Sun hat|Sonnenhut|Napsapka
Kapa, šal i rukavice|Hat, scarf and gloves|Mütze, Schal und Handschuhe|Sapka, sál és kesztyű
Karte i rezervacije|Tickets and bookings|Tickets und Buchungen|Jegyek és foglalások
Kiša|Rain|Regen|Eső
Kišobran|Umbrella|Regenschirm|Esernyő
Ključevi|Keys|Schlüssel|Kulcsok
Košulje|Shirts|Hemden|Ingek
Kratke pantalone|Shorts|Kurze Hosen|Rövidnadrág
Krema za sunce|Sunscreen|Sonnencreme|Naptej
Kupaći kostim|Swimsuit|Badesachen|Fürdőruha
Laptop i punjač|Laptop and charger|Laptop und Ladegerät|Laptop és töltő
Lekovi koje koristiš|Medicines you take|Deine Medikamente|A gyógyszereid
Lična karta|ID card|Ausweis|Személyi igazolvány
Majice|T-shirts|T-Shirts|Pólók
More|Seaside|Meer|Tenger
Naočare za sunce|Sunglasses|Sonnenbrille|Napszemüveg
Nepromočive cipele|Waterproof shoes|Wasserdichte Schuhe|Vízálló cipő
Novac i kartice|Money and cards|Geld und Karten|Pénz és kártyák
Pantalone|Trousers|Hosen|Nadrágok
Papuče|Flip-flops|Badeschuhe|Papucs
Pasoš|Passport|Reisepass|Útlevél
Pasoš za ljubimca|Pet passport|Heimtierausweis|Kisállat-útlevél
Peškir za plažu|Beach towel|Strandtuch|Strandtörölköző
Pidžama|Pajamas|Schlafanzug|Pizsama
Povodac|Leash|Leine|Póráz
Punjač za telefon|Phone charger|Handyladegerät|Telefontöltő
Put|Trip|Reise|Út
Putno osiguranje|Travel insurance|Reiseversicherung|Utasbiztosítás
Sa detetom|With a child|Mit Kind|Gyerekkel
Sa ljubimcem|With a pet|Mit Haustier|Kisállattal
Slušalice|Headphones|Kopfhörer|Fülhallgató
Sprej protiv komaraca|Mosquito spray|Mückenspray|Szúnyogriasztó
Strana valuta|Foreign currency|Fremdwährung|Külföldi valuta
Svečane cipele|Dress shoes|Elegante Schuhe|Alkalmi cipő
Tehnika|Electronics|Technik|Elektronika
Udobne cipele|Comfortable shoes|Bequeme Schuhe|Kényelmes cipő
Vizitke|Business cards|Visitenkarten|Névjegykártyák
Vlažne maramice|Wet wipes|Feuchttücher|Nedves törlőkendő
Vreća za spavanje|Sleeping bag|Schlafsack|Hálózsák
Zima|Winter|Winter|Tél
Zimska jakna|Winter jacket|Winterjacke|Télikabát
Zimske cipele|Winter shoes|Winterschuhe|Téli cipő
Čarape|Socks|Socken|Zoknik
Četkica i pasta za zube|Toothbrush and toothpaste|Zahnbürste und Zahnpasta|Fogkefe és fogkrém
Činija za vodu|Water bowl|Wassernapf|Itatótál
Šampon|Shampoo|Shampoo|Sampon
Šator|Tent|Zelt|Sátor
Šibice ili upaljač|Matches or a lighter|Streichhölzer oder Feuerzeug|Gyufa vagy öngyújtó
Garancija: {0}|Warranty: {0}|Garantie: {0}|Garancia: {0}
Ističe {0}, za {1}.|Expires {0}, in {1}.|Läuft am {0} ab, in {1}.|Lejár: {0}, {1} múlva.
Ističe {0}. Ako nešto nije u redu, sad je vreme za servis.|Expires {0}. If something is wrong, now is the time for repair.|Läuft am {0} ab. Wenn etwas nicht stimmt, ist jetzt Zeit für die Reparatur.|Lejár: {0}. Ha valami nincs rendben, most vidd szervizbe.
+1 min|+1 min|+1 Min.|+1 perc
Bez kupovine na brzinu|No impulse buying|Keine Spontankäufe|Nincs hirtelen vásárlás
Bez slatkiša|No sweets|Keine Süßigkeiten|Édesség nélkül
Bez telefona u krevetu|No phone in bed|Kein Handy im Bett|Nincs telefon az ágyban
10 minuta čitanja|10 minutes of reading|10 Minuten lesen|10 perc olvasás
5 novih reči stranog jezika|5 new foreign words|5 neue Fremdwörter|5 új idegen szó
Broj na kraju je broj epizoda, ali ne mora.|The number at the end is the number of episodes, but it is optional.|Die Zahl am Ende ist die Anzahl der Folgen, muss aber nicht sein.|A végén lévő szám az epizódok száma, de nem kötelező.
Broj na kraju je broj strana, ali ne mora.|The number at the end is the number of pages, but it is optional.|Die Zahl am Ende ist die Seitenzahl, muss aber nicht sein.|A végén lévő szám az oldalak száma, de nem kötelező.
Da li ti još treba?|Do you still need it?|Brauchst du es noch?|Még mindig kell?
Dan {0} od {1}|Day {0} of {1}|Tag {0} von {1}|{0}. nap / {1}
Danas jesam|Did it today|Heute geschafft|Ma megvolt
Dodaj: 10 minuta čitanja|Add: 10 minutes of reading|Neu: 10 Minuten lesen|Új: 10 perc olvasás
Dodaj: Dark 26|Add: Dark 26|Neu: Dark 26|Új: Dark 26
Dodaj: Na Drini ćuprija 320|Add: The Little Prince 96|Neu: Der kleine Prinz 96|Új: A kis herceg 96
Dodaj: naslov filma|Add: film title|Neu: Filmtitel|Új: filmcím
Dodaj: slušalice 15000 din|Add: headphones 120 eur|Neu: Kopfhörer 120 Euro|Új: fejhallgató 40000 ft
Dodaj: testenina 9 min|Add: pasta 9 min|Neu: Nudeln 9 Min|Új: tészta 9 perc
Dodirni naslov da upišeš dokle si, oceniš ili završiš. Ostaje na telefonu.|Tap a title to enter where you are, rate it or finish it. It stays on the phone.|Tippe auf einen Titel, um den Stand einzutragen, zu bewerten oder abzuschließen. Alles bleibt auf dem Handy.|Koppints egy címre, hogy beírd, hol tartasz, értékeld vagy befejezd. A telefonon marad.
Dodirni raniji dan da ga ispraviš. Ostaje na telefonu.|Tap an earlier day to correct it. It stays on the phone.|Tippe auf einen früheren Tag, um ihn zu ändern. Alles bleibt auf dem Handy.|Koppints egy korábbi napra a javításhoz. A telefonon marad.
Epizoda {0}|Episode {0}|Folge {0}|{0}. epizód
Epizoda {0} od {1}|Episode {0} of {1}|Folge {0} von {1}|{0}. epizód / {1}
Filmovi|Films|Filme|Filmek
Hladan tuš|Cold shower|Kalte Dusche|Hideg zuhany
I ovoliko se računa. Probaj ponovo, kraće.|This counts too. Try again, a shorter one.|Auch das zählt. Versuch es noch einmal, kürzer.|Ez is számít. Próbáld újra, rövidebben.
Ipak ne treba|I don't need it after all|Brauche ich doch nicht|Mégsem kell
Ipak nije gotovo|Not finished after all|Doch nicht fertig|Mégsincs kész
Izazovi|Challenges|Herausforderungen|Kihívások
Jedna mala stvar, svaki dan, određen broj dana. Propušten dan se ne briše, samo nastaviš.|One small thing, every day, for a set number of days. A missed day is not erased, you just carry on.|Eine kleine Sache, jeden Tag, eine feste Zahl von Tagen. Ein verpasster Tag wird nicht gelöscht, du machst einfach weiter.|Egy apróság, minden nap, adott számú napig. A kihagyott nap nem törlődik, csak folytatod.
Jedna stvar manje u kući|One thing less at home|Ein Ding weniger im Haus|Eggyel kevesebb tárgy otthon
Jedna stvar svaki dan, 7 do 100 dana|One thing every day, 7 to 100 days|Jeden Tag eine Sache, 7 bis 100 Tage|Minden nap egy dolog, 7-100 napig
Knjige|Books|Bücher|Könyvek
Knjige, serije i filmovi|Books, shows and films|Bücher, Serien und Filme|Könyvek, sorozatok és filmek
Koliko nove želje čekaju|How long new wishes wait|Wie lange neue Wünsche warten|Meddig várnak az új kívánságok
Kratak odmor|Short rest|Kurze Pause|Rövid pihenő
Kupljeno i upisano u troškove: {0}|Bought and added to spending: {0}|Gekauft und bei Ausgaben eingetragen: {0}|Megvéve és a kiadásokhoz írva: {0}
Kupljeno: {0}|Bought: {0}|Gekauft: {0}|Megvéve: {0}
Lista želja|Wishlist|Wunschliste|Kívánságlista
Meko kuvano jaje|Soft-boiled egg|Weiches Ei|Lágy tojás
Na jedan dodir|One tap|Mit einem Tipp|Egy koppintás
Na kojoj si epizodi|Which episode you are on|Bei welcher Folge du bist|Hányadik epizódnál tartasz
Na kojoj si strani|Which page you are on|Auf welcher Seite du bist|Hányadik oldalon tartasz
Na redu|Up next|Als Nächstes|Következő
Napiši koliko, na primer: testenina 9 min, 1 h 20 min ili samo 9.|Write how long, for example: pasta 9 min, 1 h 20 min or just 9.|Schreib wie lange, zum Beispiel: Nudeln 9 Min, 1 h 20 min oder nur 9.|Írd be, mennyi, például: tészta 9 perc, 1 h 20 min vagy csak 9.
Nedavno|Recent|Zuletzt|Legutóbbi
Nije kupljeno|Not bought|Nicht gekauft|Nem vetted meg
Nije potrošeno, jer je želja prošla|Not spent, because the wish passed|Nicht ausgegeben, weil der Wunsch verging|Nem költötted el, mert elmúlt a vágy
Nov izazov|New challenge|Neue Herausforderung|Új kihívás
Nov naslov|New title|Neuer Titel|Új cím
Nov tajmer|New timer|Neuer Timer|Új időzítő
Nova želja|New wish|Neuer Wunsch|Új kívánság
Ocena {0}|Rating {0}|Bewertung {0}|Értékelés: {0}
Odgledano|Watched|Gesehen|Megnézve
Odluka za {0}|Decide in {0}|Entscheidung in {0}|Döntés {0} múlva
Odlučeno|Decided|Entschieden|Eldöntve
Pauzirano|Paused|Pausiert|Szünetel
Pet odjednom, svaki sa imenom|Five at once, each with a name|Fünf gleichzeitig, jeder mit Namen|Öt egyszerre, mind névvel
Pet tajmera već radi. Skloni jedan, pa dodaj nov.|Five timers are already running. Remove one, then add a new one.|Es laufen schon fünf Timer. Entferne einen und füge dann einen neuen hinzu.|Már öt időzítő fut. Törölj egyet, majd adj hozzá újat.
Pirinač|Rice|Reis|Rizs
Ponovo|Again|Nochmal|Újra
Pročitano|Read|Gelesen|Elolvasva
Prošlo je dovoljno vremena. Da li ti još treba?|Enough time has passed. Do you still need it?|Es ist genug Zeit vergangen. Brauchst du es noch?|Elég idő telt el. Még mindig kell?
Prošlo je: {0}|It passed: {0}|Vergangen: {0}|Elmúlt: {0}
Sačekaj, pa odluči da li ti treba|Wait, then decide if you need it|Warte ab, dann entscheide|Várj, aztán döntsd el, kell-e
Serije|Shows|Serien|Sorozatok
Skoro svaki dan. To je već navika.|Almost every day. That is a habit now.|Fast jeden Tag. Das ist schon eine Gewohnheit.|Szinte minden nap. Ez már szokás.
Strana {0}|Page {0}|Seite {0}|{0}. oldal
Strana {0} od {1}|Page {0} of {1}|Seite {0} von {1}|{0}. oldal / {1}
Svaki dan, bez izuzetka. Svaka čast!|Every single day. Well done!|Jeden einzelnen Tag. Hut ab!|Minden egyes nap. Szép munka!
Tajmer|Timer|Timer|Időzítő
Tajmeri|Timers|Timer|Időzítők
Testenina|Pasta|Nudeln|Tészta
Upiši film, a kad ga odgledaš, oceni ga.|Add a film, and rate it once you have watched it.|Trag einen Film ein und bewerte ihn, wenn du ihn gesehen hast.|Írj be egy filmet, és értékeld, ha megnézted.
Upiši ono što bi odmah da kupiš i sačekaj. Ako ti i posle toga treba, kupi bez griže savesti.|Write down what you want to buy right away, and wait. If you still need it after that, buy it with a clear conscience.|Schreib auf, was du sofort kaufen möchtest, und warte. Brauchst du es danach noch, kauf es mit gutem Gewissen.|Írd fel, amit azonnal megvennél, és várj. Ha utána is kell, vedd meg nyugodt szívvel.
Urađeno|Done|Erledigt|Kész
Urađeno {0} od {1}|Done {0} of {1}|{0} von {1} geschafft|Teljesítve: {0} / {1}
Veš mašina|Washing machine|Waschmaschine|Mosógép
Vreme je isteklo.|Time is up.|Die Zeit ist um.|Lejárt az idő.
Završeni|Finished|Abgeschlossen|Befejezettek
Završeno {0}. godine|Finished in {0}|Abgeschlossen {0}|Befejezve: {0}
Zvoni u {0}|Rings at {0}|Klingelt um {0}|Csörög: {0}
Zvonio u {0}|Rang at {0}|Hat um {0} geklingelt|Csörgött: {0}
Zvuk stiže kao obaveštenje, i kad je aplikacija zatvorena.|The sound comes as a notification, even when the app is closed.|Der Ton kommt als Benachrichtigung, auch bei geschlossener App.|A hang értesítésként érkezik, zárt alkalmazásnál is.
Čaj|Tea|Tee|Tea
Čitam i gledam|Reading and watching|Lesen und Schauen|Olvasok és nézek
Šetnja od 20 minuta|20-minute walk|20 Minuten spazieren|20 perc séta
Ceo mesec, troškovi, navike i raspoloženje|The whole month, spending, habits and mood|Der ganze Monat, Ausgaben, Gewohnheiten und Stimmung|Az egész hónap, kiadások, szokások és hangulat
Datum|Date|Datum|Dátum
Dodaj: u 18h trening|Add: workout at 6 pm|Neu: um 18 Uhr Training|Új: 18 órakor edzés
Mesec#kalendar|Month|Monat|Hónap
Najčešće|Most often|Am häufigsten|Leggyakrabban
Nađi urađeno|Find something done|Erledigtes finden|Elvégzett keresése
Nova obaveza za taj dan|New to-do for that day|Neue Aufgabe für diesen Tag|Új teendő arra a napra
Ovde ostaje sve što završiš, godinu dana unazad.|Everything you finish stays here for a year.|Alles, was du erledigst, bleibt hier ein Jahr lang.|Minden, amit befejezel, egy évig itt marad.
Ovog meseca nema upisanih dana.|No days written this month.|Diesen Monat ist kein Tag eingetragen.|Ebben a hónapban nincs beírt nap.
Pokaži ranije|Show earlier|Frühere zeigen|Korábbiak
Pošalji dan|Share the day|Tag senden|Nap küldése
Prošli dani pokazuju šta je tada urađeno.|Past days show what was done then.|Vergangene Tage zeigen, was damals erledigt wurde.|Az elmúlt napok azt mutatják, mi készült el akkor.
Raspoloženje|Mood|Stimmung|Hangulat
Sve završeno, po danima|Everything finished, by day|Alles Erledigte, nach Tagen|Minden befejezett, naponként
Ukupno {0}|Total {0}|Insgesamt {0}|Összesen {0}
Upisano {0}|Written on {0}|Eingetragen: {0}|Beírva: {0}
Urađeno za {0}|Done in {0}|Erledigt in {0}|Elvégezve {0} alatt
Za ovaj dan nema ničega.|Nothing for this day.|Nichts an diesem Tag.|Erre a napra nincs semmi.
ništa|nothing|nichts|semmi
Čas|Class|Stunde|Óra
Bačeno|Thrown away|Weggeworfen|Kidobva
Bačeno: {0}|Thrown away: {0}|Weggeworfen: {0}|Kidobva: {0}
Bira se|Choosing|Wird gewählt|Választás
Cilj je dostignut.|The goal is reached.|Das Ziel ist erreicht.|A cél teljesült.
Cilj {0} je daleko, ni dvadeset najboljih ocena ne bi bilo dovoljno.|The goal of {0} is far off, even twenty top grades would not be enough.|Das Ziel {0} ist weit weg, selbst zwanzig Bestnoten würden nicht reichen.|A {0} cél messze van, húsz legjobb jegy sem lenne elég.
Da|Yes|Ja|Igen
Da ili ne|Yes or no|Ja oder nein|Igen vagy nem
Do tog dana pismo ne može ni da se pročita ni da se menja. Može samo da se obriše.|Until that day the letter can't be read or changed. It can only be deleted.|Bis dahin kann der Brief weder gelesen noch geändert werden. Er kann nur gelöscht werden.|Addig a levél nem olvasható és nem módosítható. Csak törölni lehet.
Dodaj ocenu {0}|Add grade {0}|Note {0} hinzufügen|{0} jegy hozzáadása
Dodaj predmete i ocene, pa vidi prosek, koliko fali do cilja i kad treba učiti za ispit.|Add subjects and grades to see your average, what is missing to your goal and when to study for an exam.|Füge Fächer und Noten hinzu und sieh Durchschnitt, Abstand zum Ziel und wann du lernen solltest.|Add hozzá a tantárgyakat és jegyeket, és lásd az átlagot, mi hiányzik a célig és mikor kell tanulni.
Dodaj učenje u obaveze|Add studying to to-dos|Lernen zu Aufgaben hinzufügen|Tanulás a teendőkhöz
Dodaj: matematika|Add: maths|Neu: Mathematik|Új: matematika
Dodaj: mleko do petka|Add: milk by Friday|Neu: Milch bis Freitag|Új: tej péntek
Dodaj: pica, riba ili salata|Add: pizza, fish or salad|Neu: Pizza, Fisch oder Salat|Új: pizza, hal vagy saláta
Dodato u obaveze: {0}|Added to to-dos: {0}|Zu Aufgaben hinzugefügt: {0}|Teendőkhöz adva: {0}
Dodirni da otvoriš|Tap to open|Tippe zum Öffnen|Érintsd meg a nyitáshoz
Dodirni pa vidi|Tap and see|Tippe und sieh|Érintsd meg és lásd
Draga budućnosti|Dear future|Liebe Zukunft|Kedves jövő
Gde sam sada, šta me muči i čemu se nadam|Where I am now, what troubles me and what I hope for|Wo ich gerade stehe, was mich beschäftigt und worauf ich hoffe|Hol tartok most, mi bánt és miben reménykedem
Glava#novcic|Heads|Kopf|Fej
Ispit ili kontrolni|Exam or test|Prüfung oder Test|Vizsga vagy dolgozat
Ispit je danas|The exam is today|Die Prüfung ist heute|Ma van a vizsga
Ispit je sutra|The exam is tomorrow|Die Prüfung ist morgen|Holnap van a vizsga
Ispit za {0}|Exam in {0}|Prüfung, noch {0}|Vizsga, még {0}
Ispit: {0}|Exam: {0}|Prüfung: {0}|Vizsga: {0}
Ispod ocene piše prosek koji bi bio s njom.|Under each grade is the average it would give.|Unter jeder Note steht der Durchschnitt, der sich ergäbe.|A jegy alatt az az átlag áll, ami vele lenne.
Isteklo pre {0}|Expired, {0} ago|Abgelaufen, seit {0}|Lejárt, {0}
Izaberi dan posle današnjeg.|Choose a day after today.|Wähle einen Tag nach heute.|Válassz egy mai utáni napot.
Još nema ocena|No grades yet|Noch keine Noten|Még nincs jegy
Još {0}, do {1}|{0} left, until {1}|Noch {0}, bis {1}|Még {0}, eddig: {1}
Kada se otvara|When it opens|Wann er sich öffnet|Mikor nyílik
Kocka|Dice|Würfel|Kocka
Kupi opet|Buy again|Wieder kaufen|Újra venni
Na brzinu|Quick pick|Auf die Schnelle|Gyorsan
Napiši bar jednu rečenicu.|Write at least one sentence.|Schreib mindestens einen Satz.|Írj legalább egy mondatot.
Napiši sebi pismo za mesec, pola godine ili godinu. Do tada ostaje zatvoreno, a onda stigne obaveštenje.|Write yourself a letter for a month, half a year or a year from now. It stays sealed until then, and then a notification comes.|Schreib dir einen Brief für in einem Monat, einem halben oder einem ganzen Jahr. Bis dahin bleibt er zu, dann kommt eine Mitteilung.|Írj magadnak levelet egy hónapra, fél évre vagy egy évre. Addig zárva marad, aztán értesítés érkezik.
Ne|No|Nein|Nem
Ne znaš šta ćeš? Upiši mogućnosti i pusti točak da izabere. Kad stane, odmah znaš i da li ti je žao.|Can't decide? Write the options and let the wheel choose. When it stops, you will also know if you regret it.|Unentschlossen? Schreib die Möglichkeiten auf und lass das Rad wählen. Wenn es hält, merkst du auch, ob es dir leidtut.|Nem tudsz dönteni? Írd be a lehetőségeket, és válasszon a kerék. Amikor megáll, azt is tudod, hogy sajnálod-e.
Nov izbor|New choice|Neue Auswahl|Új választás
Nov predmet|New subject|Neues Fach|Új tantárgy
Nova namirnica|New food|Neues Lebensmittel|Új élelmiszer
Nova ocena|New grade|Neue Note|Új jegy
Novo pismo|New letter|Neuer Brief|Új levél
Novčić|Coin|Münze|Érme
Obriši pismo od {0}|Delete the letter from {0}|Brief vom {0} löschen|{0} írt levél törlése
Obriši predmet|Delete subject|Fach löschen|Tantárgy törlése
Ocene|Grades|Noten|Jegyek
Ocene i ispiti|Grades and exams|Noten und Prüfungen|Jegyek és vizsgák
Od 1 do 5|1 to 5|1 bis 5|1-től 5-ig
Od 5 do 10|5 to 10|5 bis 10|5-től 10-ig
Od 6 do 1|6 to 1|6 bis 1|6-tól 1-ig
Odgovori sebi|Write back|Dir selbst antworten|Válasz magadnak
Odluka|Decision|Entscheidung|Döntés
Okreni|Spin|Drehen|Pörgetés
Okreni opet|Spin again|Nochmal drehen|Pörgesd újra
Ostava|Pantry|Vorrat|Kamra
Otvara se tek za mesec ili godinu|Opens only in a month or a year|Öffnet sich erst in einem Monat oder Jahr|Csak egy hónap vagy év múlva nyílik
Otvara se za {0}, {1}|Opens in {0}, {1}|Öffnet sich in {0}, {1}|Kinyílik: {0}, {1}
Otvara se {0}|Opens {0}|Öffnet sich am {0}|Kinyílik: {0}
Otvoreno posle {0}|Open since {0}|Offen seit {0}|Nyitva ettől: {0}
Ovog meseca|This month|Diesen Monat|Ebben a hónapban
Pisano {0}|Written {0}|Geschrieben am {0}|Írva: {0}
Pisano {0} {1}.|Written {0} {1}.|Geschrieben am {0} {1}.|Írva: {0} {1}.
Pisma ostaju na telefonu i u rezervnoj kopiji koju praviš. U obaveštenju se tekst nikad ne vidi.|Letters stay on the phone and in the backup you make. The notification never shows the text.|Briefe bleiben auf dem Handy und in der Sicherung, die du machst. Die Mitteilung zeigt den Text nie.|A levelek a telefonon és az általad készített mentésben maradnak. Az értesítés sosem mutatja a szöveget.
Pismo je obrisano.|The letter is deleted.|Der Brief ist gelöscht.|A levél törölve.
Pismo nije sačuvano.|The letter was not saved.|Der Brief wurde nicht gespeichert.|A levél nincs mentve.
Pismo od {0}|Letter from {0}|Brief vom {0}|Levél, {0}
Pismo sebi|Letter to myself|Brief an mich|Levél magamnak
Pismo#novcic|Tails|Zahl|Írás
Podsetnik za ispit stiže nedelju i dan ranije. Ostaje na telefonu.|The exam reminder comes a week and a day before. Stays on the phone.|Die Erinnerung kommt eine Woche und einen Tag vorher. Bleibt auf dem Handy.|A vizsga emlékeztetője egy héttel és egy nappal előtte jön. A telefonon marad.
Poslednji dan je danas|Today is the last day|Heute ist der letzte Tag|Ma van az utolsó nap
Potrošeno|Used up|Verbraucht|Elfogyott
Potrošeno i na spisku za kupovinu: {0}|Used up and on the shopping list: {0}|Verbraucht und auf der Einkaufsliste: {0}|Elfogyott, és a bevásárlólistán: {0}
Potrošeno {0}, bačeno {1}|Used {0}, thrown away {1}|Verbraucht {0}, weggeworfen {1}|Elfogyott {0}, kidobva {1}
Potrošeno: {0}|Used up: {0}|Verbraucht: {0}|Elfogyott: {0}
Potroši prvo|Use first|Zuerst verbrauchen|Ezt fogyaszd először
Potroši uskoro|Use soon|Bald verbrauchen|Hamarosan fogyaszd el
Prosek|Average|Durchschnitt|Átlag
Prosek svih predmeta|Average of all subjects|Durchschnitt aller Fächer|Minden tantárgy átlaga
Prosek, cilj i dani za učenje|Average, goal and study days|Durchschnitt, Ziel und Lerntage|Átlag, cél és tanulónapok
Skala ocena|Grading scale|Notenskala|Jegyskála
Stiglo je|It arrived|Angekommen|Megérkezett
Stiglo ti je pismo|A letter arrived for you|Ein Brief für dich ist da|Leveled érkezett
Sutra je. Ponovi najvažnije i naspavaj se.|It's tomorrow. Review the key points and sleep well.|Sie ist morgen. Wiederhole das Wichtigste und schlaf gut.|Holnap lesz. Ismételd át a legfontosabbat, és aludd ki magad.
Taj predmet već postoji.|That subject already exists.|Dieses Fach gibt es schon.|Ez a tantárgy már létezik.
Točak koji bira umesto tebe|A wheel that chooses for you|Ein Rad, das für dich wählt|Kerék, ami helyetted választ
Tvoji izbori|Your choices|Deine Auswahlen|Választásaid
U ostavi|In the pantry|Im Vorrat|A kamrában
Upiši bar dve mogućnosti, sa zarezom između.|Write at least two options, separated by a comma.|Schreib mindestens zwei Möglichkeiten, mit Komma getrennt.|Írj legalább két lehetőséget, vesszővel elválasztva.
Upiši šta je u frižideru i do kada traje. Dva dana pre roka stiže podsetnik, pa se manje baca.|Write what is in the fridge and how long it lasts. A reminder comes two days before, so less is thrown away.|Schreib auf, was im Kühlschrank ist und wie lange es hält. Zwei Tage vorher kommt eine Erinnerung, damit weniger weggeworfen wird.|Írd be, mi van a hűtőben és meddig áll el. Két nappal előtte emlékeztető jön, így kevesebb megy a kukába.
Učenje: {0}|Study: {0}|Lernen: {0}|Tanulás: {0}
Učenje: {0}. Što je bliže, to češće.|Study: {0}. The closer, the more often.|Lernen: {0}. Je näher, desto öfter.|Tanulás: {0}. Minél közelebb, annál gyakrabban.
Vidimo se {0}|See you {0}|Bis {0}|Találkozunk: {0}
Vredi duplo|Counts double|Zählt doppelt|Duplán számít
Za cilj {0} treba još: {1} {2}.|For the goal of {0} you need {1} {2} more.|Für das Ziel {0} fehlen noch: {1} {2}.|A {0} célhoz még kell: {1} {2}.
Za godinu dana|In a year|In einem Jahr|Egy év múlva
Za pola godine|In half a year|In einem halben Jahr|Fél év múlva
Za tri meseca|In three months|In drei Monaten|Három hónap múlva
Za {0}, {1}.|In {0}, {1}.|Noch {0}, {1}.|Még {0}, {1}.
Zatvoreno|Sealed|Verschlossen|Lezárva
Zatvori pismo|Seal the letter|Brief verschließen|Levél lezárása
duplo|double|doppelt|dupla
{0}: rok je {1}.|{0}: best before {1}.|{0}: haltbar bis {1}.|{0}: lejár {1}.
Šta ističe i šta potrošiti prvo|What expires and what to use first|Was abläuft und was zuerst weg muss|Mi jár le és mit fogyassz először
Željeni prosek|Target average|Wunschdurchschnitt|Kívánt átlag
Bez podsetnika: {0}|No reminder: {0}|Ohne Erinnerung: {0}|Emlékeztető nélkül: {0}
Brzo pospremanje|Quick tidy-up|Kurz aufräumen|Gyors rendrakás
Danas je gotovo|Done today|Heute erledigt|Mára kész
Dodaj bar jedan korak.|Add at least one step.|Füge mindestens einen Schritt hinzu.|Adj hozzá legalább egy lépést.
Dodaj: istezanje 5|Add: stretching 5|Neu: Dehnen 5|Új: nyújtás 5
Dodaj: jutro: voda 1, tuš 10|Add: morning: water 1, shower 10|Neu: Morgen: Wasser 1, Dusche 10|Új: reggel: víz 1, zuhany 10
Gotove rutine|Ready-made routines|Fertige Routinen|Kész rutinok
Gotovo, dalje|Done, next|Fertig, weiter|Kész, tovább
Gotovo. {0}: {1} zaredom.|Done. {0}: {1} in a row.|Fertig. {0}: {1} in Folge.|Kész. {0}: {1} egymás után.
Gotovo: {0}.|Done: {0}.|Fertig: {0}.|Kész: {0}.
Izmeni: {0}|Edit: {0}|Bearbeiten: {0}|Szerkesztés: {0}
Jutro i veče, korak po korak|Morning and evening, step by step|Morgen und Abend, Schritt für Schritt|Reggel és este, lépésről lépésre
Kilometraža je manja od prošle. Proveri broj.|The mileage is lower than last time. Check the number.|Der Kilometerstand ist niedriger als zuletzt. Prüfe die Zahl.|A kilométeróra kevesebb, mint legutóbb. Ellenőrizd a számot.
Kraj: {0}|End: {0}|Ende: {0}|Vége: {0}
Kreni opet|Start again|Nochmal starten|Kezdd újra
Mirno jutro|Calm morning|Ruhiger Morgen|Nyugodt reggel
Na primer: jutro|For example: morning|Zum Beispiel: Morgen|Például: reggel
Najviše {0} koraka, od 1 do 180 minuta.|At most {0} steps, 1 to 180 minutes each.|Höchstens {0} Schritte, je 1 bis 180 Minuten.|Legfeljebb {0} lépés, egyenként 1–180 perc.
Nov korak|New step|Neuer Schritt|Új lépés
Nova rutina|New routine|Neue Routine|Új rutin
Odmor bez ekrana|Rest without a screen|Pause ohne Bildschirm|Pihenés képernyő nélkül
Ovo je poslednji korak|This is the last step|Das ist der letzte Schritt|Ez az utolsó lépés
Podsetnik svaki dan|Reminder every day|Erinnerung jeden Tag|Napi emlékeztető
Pogled na dan|Look at the day|Blick auf den Tag|Nap áttekintése
Pomeri gore: {0}|Move up: {0}|Nach oben: {0}|Feljebb: {0}
Posle: {0}|Then: {0}|Danach: {0}|Utána: {0}
Preskočeno. Sutra je nova prilika.|Skipped. Tomorrow is a new chance.|Übersprungen. Morgen ist eine neue Chance.|Kihagyva. Holnap új esély.
Preskoči|Skip|Überspringen|Kihagyás
Presvlačenje|Change clothes|Umziehen|Átöltözés
Priprema za sutra|Prepare for tomorrow|Morgen vorbereiten|Készülés holnapra
Rutina te vodi korak po korak, sa odbrojavanjem i zvukom kad je vreme za sledeći. Počni od gotove ili napravi svoju.|A routine guides you step by step, with a countdown and a sound when it's time for the next one. Start from a ready-made one or make your own.|Eine Routine führt dich Schritt für Schritt, mit Countdown und Ton für den nächsten. Starte mit einer fertigen oder erstelle deine eigene.|A rutin lépésről lépésre vezet, visszaszámlálással és hanggal a következőhöz. Kezdj egy késszel, vagy készítsd el a sajátodat.
Rutine|Routines|Routinen|Rutinok
Sipanje: {0} l na {1} km.|Refuel: {0} l at {1} km.|Getankt: {0} l bei {1} km.|Tankolás: {0} l, {1} km.
Sledeće: {0}|Next: {0}|Nächstes: {0}|Következő: {0}
Ta ocena nije u tvojoj skali.|That grade is not on your scale.|Diese Note ist nicht in deiner Skala.|Ez a jegy nincs a skáládban.
Telefon na punjač|Phone on the charger|Handy ans Ladegerät|Telefon a töltőre
Tuš|Shower|Dusche|Zuhany
U ostavi: {0}, do {1}.|In the pantry: {0}, until {1}.|Im Vorrat: {0}, bis {1}.|A kamrában: {0}, eddig: {1}.
U ostavi: {0}.|In the pantry: {0}.|Im Vorrat: {0}.|A kamrában: {0}.
Ukupno {0} min|Total {0} min|Insgesamt {0} min|Összesen {0} perc
Užina i voda|Snack and water|Snack und Wasser|Uzsonna és víz
Vreme je za naviku.|Time for your habit.|Zeit für deine Gewohnheit.|Ideje a szokásodnak.
Završi rutinu|Finish the routine|Routine beenden|Rutin befejezése
Zubi i lice|Teeth and face|Zähne und Gesicht|Fog és arc
kraj oko {0}|ends around {0}|Ende gegen {0}|vége kb. {0}
Na listi želja: {0}. Odluka za {1}.|On the wishlist: {0}. Decision in {1}.|Auf der Wunschliste: {0}. Entscheidung in {1}.|A kívánságlistán: {0}. Döntés: {1}.
{0}, korak {1} od {2}|{0}, step {1} of {2}|{0}, Schritt {1} von {2}|{0}, {1}. lépés / {2}
{0}, {1} min. Dodirni i kreni.|{0}, {1} min. Tap and start.|{0}, {1} min. Tippe und leg los.|{0}, {1} perc. Érintsd meg és kezdd.
{0}: ocena {1}.|{0}: grade {1}.|{0}: Note {1}.|{0}: {1} jegy.
{0}: upisano za danas.|{0}: noted for today.|{0}: für heute eingetragen.|{0}: mára beírva.
{0}: {1}, kreće sad.|{0}: {1}, starting now.|{0}: {1}, läuft ab jetzt.|{0}: {1}, most indul.
Čaša vode|Glass of water|Ein Glas Wasser|Pohár víz
Bez iznosa|No amount|Ohne Betrag|Összeg nélkül
Bez ometanja|No distractions|Ohne Ablenkung|Zavartalanul
Bez onoga što ne koristiš ostaje ti {0} godišnje.|Without what you don't use, you keep {0} a year.|Ohne das Ungenutzte bleiben dir {0} im Jahr.|A nem használtak nélkül évente {0} marad nálad.
Bistra glava|Clear head|Klarer Kopf|Tiszta fej
Bronza|Bronze|Bronze|Bronz
Bronza, srebro i zlato|Bronze, silver and gold|Bronze, Silber und Gold|Bronz, ezüst és arany
Bronza, srebro i zlato za sve što ovde radiš.|Bronze, silver and gold for everything you do here.|Bronze, Silber und Gold für alles, was du hier tust.|Bronz, ezüst és arany mindenért, amit itt csinálsz.
Celzijus|Celsius|Celsius|Celsius
Daleki put|Long road|Langer Weg|Hosszú út
Dodirni meru iz koje pretvaraš. Radi i bez interneta.|Tap the unit you convert from. Works offline too.|Tippe auf die Ausgangseinheit. Geht auch offline.|Érintsd meg a kiinduló mértékegységet. Internet nélkül is működik.
Druga priroda|Second nature|Zweite Natur|Második természet
Dužina|Length|Länge|Hosszúság
Farenhajt|Fahrenheit|Fahrenheit|Fahrenheit
Godina u brojevima|Year in numbers|Jahr in Zahlen|Az év számokban
Godišnje odlazi|Spent per year|Kosten pro Jahr|Évente elmegy
Gvožđe|Iron|Eisen|Vas
Hladna glava|Cool head|Kühler Kopf|Hideg fej
Hroničar|Chronicler|Chronist|Krónikás
Izvor|Spring|Quelle|Forrás
Kao sat|Like clockwork|Wie ein Uhrwerk|Mint az óramű
Kelvin|Kelvin|Kelvin|Kelvin
Koliko je koristiš?|How much do you use it?|Wie oft nutzt du es?|Mennyit használod?
Koliko koštaju godišnje i šta otkazati|What they cost a year and what to cancel|Was sie im Jahr kosten und was kündigen|Mennyibe kerülnek évente és mit mondj le
Koliko: {0}|How many: {0}|Wie viel: {0}|Mennyi: {0}
Mera|Measure|Maß|Mérték
Milje, unce, šolje i stepeni|Miles, ounces, cups and degrees|Meilen, Unzen, Tassen und Grad|Mérföld, uncia, csésze és fok
Miran vetar|Calm wind|Stiller Wind|Csendes szél
Moja {0}. u brojevima|My {0} in numbers|Mein {0} in Zahlen|Az én {0}-em számokban
Moljac|Bookworm|Bücherwurm|Könyvmoly
Najvernija navika|Most faithful habit|Treueste Gewohnheit|Leghűségesebb szokás
Najviše je završeno u mesecu: {0}, {1}.|Most was finished in {0}: {1}.|Am meisten erledigt im {0}: {1}.|A legtöbb elkészült: {0}, {1}.
Najčešća obaveza|Most frequent to-do|Häufigste Aufgabe|Leggyakoribb teendő
Ne koristim|Not used|Nutze ich nicht|Nem használom
Novo#znacka|New|Neu|Új
Osvojena značka ostaje i kad se stari dani obrišu sa telefona.|An earned badge stays even when old days are deleted from the phone.|Ein verdientes Abzeichen bleibt, auch wenn alte Tage vom Handy gelöscht werden.|A megszerzett jelvény akkor is megmarad, ha a régi napok törlődnek a telefonról.
Osvojene|Earned|Verdient|Megszerzett
Otkaži: {0}|Cancel: {0}|Kündigen: {0}|Lemondani: {0}
Otvori račune|Open bills|Rechnungen öffnen|Számlák megnyitása
Ovo ne mogu da otkažem|I can't cancel this|Das kann ich nicht kündigen|Ezt nem tudom lemondani
Plamen|Flame|Flamme|Láng
Podseti me da otkažem|Remind me to cancel|Ans Kündigen erinnern|Emlékeztess a lemondásra
Podsetnik za otkazivanje stoji tri dana pre naplate. Ocene ostaju na telefonu.|The cancel reminder is set three days before the charge. Your ratings stay on the phone.|Die Erinnerung steht drei Tage vor der Abbuchung. Deine Angaben bleiben auf dem Handy.|A lemondási emlékeztető három nappal a terhelés előtt van. Az értékeléseid a telefonon maradnak.
Ponekad|Sometimes|Manchmal|Néha
Potrošeno#novac|Spent|Ausgegeben|Elköltve
Površina|Area|Fläche|Terület
Pošalji prijateljima|Send to friends|An Freunde senden|Küldés barátoknak
Pretplate|Subscriptions|Abos|Előfizetések
Pretvarač mera|Unit converter|Einheiten umrechnen|Mértékváltó
Prosek {0} od 5, upisano {1}|Average {0} of 5, written on {1}|Durchschnitt {0} von 5, eingetragen: {1}|Átlag {0} / 5, beírva: {1}
Ruke od zlata|Golden hands|Goldene Hände|Aranykéz
Sledeća na {0}|Next at {0}|Nächstes bei {0}|Következő: {0}
Srebro|Silver|Silber|Ezüst
Stalni troškovi|Fixed costs|Fixkosten|Állandó költségek
Sve što je stalo u jednu godinu|Everything that fit into one year|Alles, was in ein Jahr gepasst hat|Minden, ami egy évbe belefért
Temperatura|Temperature|Temperatur|Hőmérséklet
U poruku ne ulaze novac i raspoloženje. Sve se računa na telefonu.|Money and mood are not in the message. Everything is counted on the phone.|Geld und Stimmung sind nicht in der Nachricht. Alles wird auf dem Handy berechnet.|A pénz és a hangulat nincs az üzenetben. Minden a telefonon számolódik.
Upiši račune i pretplate, pa ovde vidi koliko koštaju godišnje i koje se ne isplate.|Add bills and subscriptions, then see here what they cost a year and which are not worth it.|Trage Rechnungen und Abos ein und sieh hier, was sie im Jahr kosten und welche sich nicht lohnen.|Írd be a számlákat és előfizetéseket, és itt látod, mennyibe kerülnek évente és melyik nem éri meg.
Upiši: 5 milja|Type: 5 miles|Schreib: 5 Meilen|Írd be: 5 mérföld
Vremeplov|Time machine|Zeitmaschine|Időgép
Za {0}. još nema ničega. Kvačice, trčanja, knjige i dnevnik se ovde saberu sami.|Nothing for {0} yet. Ticks, runs, books and the diary add up here on their own.|Für {0} gibt es noch nichts. Häkchen, Läufe, Bücher und Tagebuch summieren sich hier von selbst.|{0}: még nincs semmi. A pipák, futások, könyvek és a napló itt maguktól összeadódnak.
Zapremina|Volume|Volumen|Térfogat
Zlato|Gold|Gold|Arany
Značke|Badges|Abzeichen|Jelvények
dana kad je bar nešto upisano|days with at least one entry|Tage mit mindestens einem Eintrag|nap legalább egy bejegyzéssel
filmova i serija|films and shows|Filme und Serien|film és sorozat
kvačica uz navike|habit ticks|Häkchen bei Gewohnheiten|pipa a szokásoknál
naplata {0}|charged {0}|Abbuchung {0}|terhelés: {0}
odgovorenih kartica|flashcards answered|beantwortete Karten|megválaszolt kártya
pretrčano|run|gelaufen|lefutva
pročitanih knjiga|books read|gelesene Bücher|elolvasott könyv
sati fokusa|hours of focus|Stunden Fokus|óra fókusz
Često|Often|Oft|Gyakran
čaša vode|glasses of water|Gläser Wasser|pohár víz
dana zaredom|days in a row|Tage in Folge|nap egymás után
završenih rutina|finished routines|beendete Routinen|befejezett rutin
pretrčanih kilometara|kilometres run|gelaufene Kilometer|lefutott kilométer
minuta disanja|minutes of breathing|Minuten Atmen|perc légzés
dana u dnevniku|days in the diary|Tage im Tagebuch|nap a naplóban
želja koje su prošle|wishes that passed|vergangene Wünsche|elmúlt kívánság
otvorenih pisama|opened letters|geöffnete Briefe|felbontott levél
milimetar|millimetre|Millimeter|milliméter
centimetar|centimetre|Zentimeter|centiméter
metar|metre|Meter|méter
kilometar|kilometre|Kilometer|kilométer
inč|inch|Zoll|hüvelyk
stopa|foot|Fuß|láb
jard|yard|Yard|yard
milja|mile|Meile|mérföld
gram|gram|Gramm|gramm
kilogram|kilogram|Kilogramm|kilogramm
tona|tonne|Tonne|tonna
unca|ounce|Unze|uncia
funta|pound|Pfund|font
mililitar|millilitre|Milliliter|milliliter
decilitar|decilitre|Deziliter|deciliter
litar|litre|Liter|liter
američka pinta|US pint|US-Pinte|amerikai pint
američki galon|US gallon|US-Gallone|amerikai gallon
kvadratni metar|square metre|Quadratmeter|négyzetméter
hektar|hectare|Hektar|hektár
kvadratni kilometar|square kilometre|Quadratkilometer|négyzetkilométer
kvadratna stopa|square foot|Quadratfuß|négyzetláb
kilometar na sat|kilometres per hour|Kilometer pro Stunde|kilométer per óra
metar u sekundi|metres per second|Meter pro Sekunde|méter per másodperc
milja na sat|miles per hour|Meilen pro Stunde|mérföld per óra
čvor|knot|Knoten|csomó
čv|kn|kn|csomó
ar|are|Ar|ár
kašičica|teaspoon|Teelöffel|teáskanál
kašika|tablespoon|Esslöffel|evőkanál
šolja|cup|Tasse|csésze
g brašna|g of flour|g Mehl|g liszt
g šećera|g of sugar|g Zucker|g cukor
g ulja|g of oil|g Öl|g olaj
oko 0,53 g u mililitru|about 0.53 g per millilitre|etwa 0,53 g pro Milliliter|kb. 0,53 g milliliterenként
oko 0,85 g u mililitru|about 0.85 g per millilitre|etwa 0,85 g pro Milliliter|kb. 0,85 g milliliterenként
oko 0,92 g u mililitru|about 0.92 g per millilitre|etwa 0,92 g pro Milliliter|kb. 0,92 g milliliterenként
Besplatno sve ide u jedan dan: {0}. Uz Pro za svaku obavezu biraš dan.|For free everything goes to one day: {0}. With Pro you pick a day for each to-do.|Kostenlos geht alles auf einen Tag: {0}. Mit Pro wählst du für jede Aufgabe einen Tag.|Ingyen minden egy napra kerül: {0}. Próval minden teendőhöz külön napot választasz.
Cilj {0}|Goal {0}|Ziel {0}|{0}. cél
Ciljevi ostaju na telefonu.|Goals stay on your phone.|Ziele bleiben auf dem Handy.|A célok a telefonodon maradnak.
Dodirni dan, pa upiši šta ide u njega. Crveno znači više od osam sati posla.|Tap a day, then type what goes into it. Red means more than eight hours of work.|Tippe auf einen Tag und schreib, was hineinkommt. Rot heißt mehr als acht Stunden Arbeit.|Koppints egy napra, és írd be, mi kerül bele. A piros nyolc óránál több munkát jelent.
I bez ovog|This one too|Dieses auch|Ez is elhagyható
Koliko je koji dan pun|How full each day is|Wie voll jeder Tag ist|Melyik nap mennyire tele
Koliko je koji dan pun?|How full is each day?|Wie voll ist jeder Tag?|Melyik nap mennyire van tele?
Manje je bolje. I jedan cilj je plan.|Less is more. One goal is a plan too.|Weniger ist mehr. Auch ein Ziel ist ein Plan.|A kevesebb több. Egy cél is terv.
Može i bez ovog|You can skip this one|Kann auch leer bleiben|Ez kihagyható
Nova obaveza: {0}|New to-do: {0}|Neue Aufgabe: {0}|Új teendő: {0}
Od {0}, ispunjeno {1} od {2}|From {0}, {1} of {2} reached|Ab {0}, {1} von {2} erreicht|{0} óta, {2}-ból {1} teljesült
Ostalo je nezavršeno: {0}. Plan ide u tri koraka i traje par minuta.|Left unfinished: {0}. Planning takes three steps and a couple of minutes.|Noch offen: {0}. Die Planung hat drei Schritte und dauert ein paar Minuten.|Befejezetlen: {0}. A tervezés három lépés, pár perc.
Plan ide u tri koraka i traje par minuta.|Planning takes three steps and a couple of minutes.|Die Planung hat drei Schritte und dauert ein paar Minuten.|A tervezés három lépés, pár perc.
Plan nedelje|Weekly plan|Wochenplan|Heti terv
Planiraj ponovo|Plan again|Neu planen|Újratervezés
Ranije nedelje|Earlier weeks|Frühere Wochen|Korábbi hetek
Sačuvaj plan|Save the plan|Plan speichern|Terv mentése
Sledeća nedelja|Next week|Nächste Woche|Jövő hét
Tri cilja za nedelju|Three goals for the week|Drei Ziele für die Woche|Három cél a hétre
prazno|empty|leer|üres
{0}: u 18h trening|{0}: workout at 6 pm|{0}: um 18 Uhr Training|{0}: 18 órakor edzés
Šta bi nedelju učinilo dobrom?|What would make it a good week?|Was würde die Woche gut machen?|Mitől lenne jó a hét?
Šta je ostalo?|What is left over?|Was ist übrig?|Mi maradt?
Cilj ove nedelje|This week's goal|Ziel dieser Woche|E heti cél
Ostalo, puni dani i tri cilja|Leftovers, full days and three goals|Offenes, volle Tage und drei Ziele|Maradék, teli napok és három cél
Par minuta, pa ponedeljak kreće lakše|A couple of minutes and Monday starts easier|Ein paar Minuten und der Montag startet leichter|Pár perc, és könnyebben indul a hétfő
Gde je danas trebalo hrabrosti?|Where did you need courage today?|Wo brauchte es heute Mut?|Mihez kellett ma bátorság?
Kakav je bio najbolji zalogaj danas?|What was the best bite today?|Was war heute der beste Bissen?|Mi volt ma a legjobb falat?
Ko je danas kome pomogao?|Who helped whom today?|Wer hat heute wem geholfen?|Ki kinek segített ma?
Ko ti danas nedostaje?|Who do you miss today?|Wer fehlt dir heute?|Ki hiányzik ma neked?
Koja misao ti se danas vraćala?|Which thought kept coming back today?|Welcher Gedanke kam heute immer wieder?|Melyik gondolat tért vissza ma?
Koji trenutak vredi ponoviti?|Which moment is worth repeating?|Welcher Moment ist es wert, wiederholt zu werden?|Melyik pillanatot érdemes megismételni?
Za šta ti je danas drago?|What are you glad about today?|Worüber freust du dich heute?|Minek örülsz ma?
Šta bi sutra drugačije?|What would you do differently tomorrow?|Was würdest du morgen anders machen?|Mit csinálnál holnap másképp?
Šta je danas bilo novo?|What was new today?|Was war heute neu?|Mi volt ma új?
Šta je danas bilo samo za tebe?|What was just for you today?|Was war heute nur für dich?|Mi volt ma csak a tiéd?
Šta je danas bilo teže nego što je trebalo?|What was harder than it should have been?|Was war heute schwerer als nötig?|Mi volt ma nehezebb a kelleténél?
Šta je danas prošlo bolje od očekivanog?|What went better than expected today?|Was lief heute besser als erwartet?|Mi ment ma jobban a vártnál?
Šta možeš da ostaviš za sutra bez griže savesti?|What can you leave for tomorrow without guilt?|Was kannst du ohne schlechtes Gewissen auf morgen schieben?|Mit hagyhatsz holnapra bűntudat nélkül?
Šta te je danas nasmejalo?|What made you laugh today?|Was hat dich heute zum Lachen gebracht?|Min nevettél ma?
Šta te je danas umorilo?|What tired you out today?|Was hat dich heute müde gemacht?|Mi fárasztott el ma?
Skorije|Recent|Zuletzt|Legutóbbi
30 dana|30 days|30 Tage|30 nap
7 dana|7 days|7 Tage|7 nap
Adrese i rezervacije|Addresses and bookings|Adressen und Buchungen|Címek és foglalások
Ana: crveni šal 2000|Ana: red scarf 20|Ana: roter Schal 20|Anna: piros sál 5000
Budžet treba da bude broj.|The budget has to be a number.|Das Budget muss eine Zahl sein.|A keret csak szám lehet.
Budžet, ako hoćeš|Budget, if you like|Budget, wenn du magst|Keret, ha szeretnéd
Ceo put na jednom mestu: šta se gleda kog dana, koliko je potrošeno i gde je rezervacija.|The whole trip in one place: what to see each day, what you spent and where the booking is.|Die ganze Reise an einem Ort: was an welchem Tag ansteht, was ausgegeben wurde und wo die Buchung ist.|Az egész út egy helyen: melyik nap mit nézel meg, mennyit költöttél és hol a foglalás.
Dodaj rođendan u Datume|Add the birthday to Dates|Geburtstag zu Daten hinzufügen|Születésnap felvétele a Dátumokhoz
Dodaj trošak puta|Add a trip expense|Reiseausgabe hinzufügen|Úti költség hozzáadása
Dodaj u plan|Add to the plan|Zum Plan hinzufügen|Hozzáadás a tervhez
Dodaj: u 10h muzej|Add: museum at 10 am|Neu: um 10 Uhr Museum|Új: 10 órakor múzeum
Dodaj: večera 25 {0}|Add: dinner 25 {0}|Neu: Abendessen 25 {0}|Új: vacsora 25 {0}
Dodirni „Ideja” kad kupiš poklon, pa još jednom kad ga daš. Podsetnik stiže deset dana ranije. Ostaje na telefonu.|Tap “Idea” once you buy the gift, and again once you give it. A reminder comes ten days before. It stays on your phone.|Tippe auf „Idee“, wenn du das Geschenk kaufst, und noch einmal, wenn du es gibst. Die Erinnerung kommt zehn Tage vorher. Alles bleibt auf dem Handy.|Koppints az „Ötlet” gombra, ha megvetted, és még egyszer, ha átadtad. Tíz nappal előtte emlékeztet. A telefonodon marad.
Ideja|Idea|Idee|Ötlet
Kupljen|Bought|Gekauft|Megvan
Dat|Given|Geschenkt|Átadva
Hotel, broj rezervacije, broj leta|Hotel, booking number, flight number|Hotel, Buchungsnummer, Flugnummer|Hotel, foglalási szám, járatszám
Ideje pred rođendane|Ideas ahead of birthdays|Ideen vor Geburtstagen|Ötletek születésnapok előtt
Izmeni put|Edit trip|Reise bearbeiten|Út szerkesztése
Kad neko pomene šta bi voleo, upiši to ovde. Pred rođendan će te ideja sačekati.|When someone mentions something they would love, write it here. The idea will be waiting before the birthday.|Wenn jemand einen Wunsch erwähnt, schreib ihn hier auf. Vor dem Geburtstag wartet die Idee auf dich.|Ha valaki megemlít egy kívánságot, írd ide. A születésnap előtt itt vár majd az ötlet.
Kuda ideš|Where to|Wohin geht es|Hová mész
Merenja|Measurements|Messwerte|Mérések
Merenja: {0}|Readings: {0}|Messungen: {0}|Mérések: {0}
Na primer: Beč|For example: Vienna|Zum Beispiel: Wien|Például: Bécs
Nova ideja za poklon|New gift idea|Neue Geschenkidee|Új ajándékötlet
Novi put|New trip|Neue Reise|Új út
Novo merenje|New reading|Neue Messung|Új mérés
Obriši put|Delete trip|Reise löschen|Út törlése
Obriši {0}|Delete {0}|{0} löschen|{0} törlése
Ostaje {0} dnevno|{0} left per day|{0} pro Tag übrig|Naponta {0} marad
Ovaj put se vodi u {0}. Upiši iznos u toj valuti.|This trip is kept in {0}. Enter the amount in that currency.|Diese Reise läuft in {0}. Gib den Betrag in dieser Währung ein.|Ez az út {0} pénznemben fut. Abban add meg az összeget.
Ovo je beležnica, ne dijagnoza. Šta brojevi znače za tebe kaže lekar. Merenja ostaju na telefonu i ne idu ni AI-ju.|This is a notebook, not a diagnosis. Your doctor says what the numbers mean for you. Readings stay on your phone and never go to an AI.|Das ist ein Notizbuch, keine Diagnose. Was die Werte für dich bedeuten, sagt dein Arzt. Die Messungen bleiben auf dem Handy und gehen auch an keine KI.|Ez jegyzetfüzet, nem diagnózis. Hogy a számok mit jelentenek neked, az orvos mondja meg. A mérések a telefonodon maradnak, MI-hez sem kerülnek.
Ovo je nizak šećer. Uzmi nešto slatko, na primer sok, i izmeri ponovo za petnaest minuta. Ako se stanje pogoršava, zovi hitnu pomoć.|This is low sugar. Have something sweet, such as juice, and measure again in fifteen minutes. If it gets worse, call an ambulance.|Das ist niedriger Zucker. Nimm etwas Süßes, zum Beispiel Saft, und miss in fünfzehn Minuten erneut. Wird es schlimmer, ruf den Notarzt.|Ez alacsony vércukor. Egyél vagy igyál valami édeset, például gyümölcslevet, és mérd újra tizenöt perc múlva. Ha rosszabbodik, hívj mentőt.
Ovo je veoma niska temperatura. Izmeri ponovo, pa se javi lekaru ako ostane ovolika.|This is a very low temperature. Measure again and contact a doctor if it stays this low.|Das ist eine sehr niedrige Temperatur. Miss erneut und wende dich an einen Arzt, wenn sie so bleibt.|Ez nagyon alacsony testhő. Mérd újra, és ha ilyen marad, fordulj orvoshoz.
Ovo je veoma visok pritisak. Odmori pet minuta i izmeri ponovo. Ako ostane ovoliki, ili uz njega boli u grudima, slabi vid, govor ili snaga, zovi hitnu pomoć.|This is very high blood pressure. Rest five minutes and measure again. If it stays this high, or comes with chest pain or trouble with sight, speech or strength, call an ambulance.|Das ist sehr hoher Blutdruck. Ruh dich fünf Minuten aus und miss erneut. Bleibt er so hoch oder kommen Brustschmerz, Seh-, Sprach- oder Kraftprobleme dazu, ruf den Notarzt.|Ez nagyon magas vérnyomás. Pihenj öt percet, és mérd újra. Ha ilyen marad, vagy mellkasi fájdalom, látás-, beszéd- vagy erőgyengülés is jár vele, hívj mentőt.
Ovo je veoma visok šećer. Javi se lekaru danas. Ako ima povraćanja, pospanosti ili teškog disanja, zovi hitnu pomoć.|This is very high sugar. Contact a doctor today. With vomiting, drowsiness or trouble breathing, call an ambulance.|Das ist sehr hoher Zucker. Wende dich heute an einen Arzt. Bei Erbrechen, Schläfrigkeit oder Atemnot ruf den Notarzt.|Ez nagyon magas vércukor. Még ma fordulj orvoshoz. Hányás, aluszékonyság vagy nehéz légzés esetén hívj mentőt.
Ovo je veoma visoka temperatura. Javi se lekaru odmah.|This is a very high temperature. Contact a doctor right away.|Das ist sehr hohes Fieber. Wende dich sofort an einen Arzt.|Ez nagyon magas láz. Azonnal fordulj orvoshoz.
Plan po danima i trošak puta|A plan by day and the trip cost|Tagesplan und Reisekosten|Napi terv és úti költség
Poklon: {0}|Gift: {0}|Geschenk: {0}|Ajándék: {0}
Pokloni|Gifts|Geschenke|Ajándékok
Polazak|Departure|Abreise|Indulás
Polazak {0}|Leaving {0}|Abreise {0}|Indulás {0}
Poslednjih {0} merenja|Last {0} readings|Letzte {0} Messungen|Utolsó {0} mérés
Povratak|Return|Rückkehr|Visszatérés
Pošalji lekaru|Send to my doctor|An den Arzt senden|Küldés az orvosnak
Pošalji plan|Send the plan|Plan senden|Terv küldése
Preko budžeta za {0}|Over budget by {0}|{0} über dem Budget|{0} a kereten felül
Prikaži sve|Show all|Alle anzeigen|Összes mutatása
Pritisak|Blood pressure|Blutdruck|Vérnyomás
Šećer|Blood sugar|Blutzucker|Vércukor
Pritisak, šećer i temperatura|Blood pressure, sugar and temperature|Blutdruck, Zucker und Temperatur|Vérnyomás, vércukor és testhő
Prosek, {0}|Average, {0}|Schnitt, {0}|Átlag, {0}
Prosek za 30 dana: {0}|30 day average: {0}|Schnitt über 30 Tage: {0}|30 napos átlag: {0}
Proveri broj, ovo ne izgleda kao merenje.|Check the number, this does not look like a reading.|Prüf die Zahl, das sieht nicht wie eine Messung aus.|Ellenőrizd a számot, ez nem tűnik mérésnek.
Proveri kofer, dokumenta i rezervacije.|Check your bag, documents and bookings.|Prüf Koffer, Dokumente und Buchungen.|Ellenőrizd a bőröndöt, az iratokat és a foglalásokat.
Prošlo|Past|Vorbei|Elmúlt
Prvo ime, pa dve tačke, pa poklon.|First the name, then a colon, then the gift.|Erst der Name, dann ein Doppelpunkt, dann das Geschenk.|Előbb a név, aztán kettőspont, aztán az ajándék.
Puls {0}|Pulse {0}|Puls {0}|Pulzus {0}
puls {0}|pulse {0}|Puls {0}|pulzus {0}
Spakuj se|Pack|Koffer packen|Pakolás
Stavke sa vremenom se vide i u tvom danu. Sve ostaje na telefonu.|Items with a time also show in your day. Everything stays on your phone.|Punkte mit Uhrzeit erscheinen auch in deinem Tag. Alles bleibt auf dem Handy.|Az időponttal rendelkező tételek a napodban is látszanak. Minden a telefonodon marad.
Sva merenja|All readings|Alle Messungen|Összes mérés
Troškovi puta|Trip expenses|Reisekosten|Úti költségek
Upiši gornji i donji, na primer 128/82.|Enter the upper and lower value, such as 128/82.|Gib den oberen und unteren Wert ein, zum Beispiel 128/82.|Add meg a felső és alsó értéket, például 128/82.
Upiši kuda ideš.|Enter where you are going.|Gib ein, wohin es geht.|Írd be, hová mész.
Upiši na šta i koliko, na primer: večera 25.|Enter what and how much, such as: dinner 25.|Gib ein, wofür und wie viel, zum Beispiel: Abendessen 25.|Írd be, mire és mennyit, például: vacsora 25.
Upiši prvo merenje. Posle nekoliko dana vidiš prosek i kretanje, a spisak možeš da pošalješ lekaru.|Enter your first reading. After a few days you see the average and the trend, and you can send the list to your doctor.|Trag die erste Messung ein. Nach ein paar Tagen siehst du Schnitt und Verlauf und kannst die Liste dem Arzt senden.|Írd be az első mérést. Pár nap múlva látod az átlagot és a változást, a listát pedig elküldheted az orvosnak.
Upiši: 128/82 70|Enter: 128/82 70|Neu: 128/82 70|Írd be: 128/82 70
Upiši: 5,6 pre jela|Enter: 5.6 before a meal|Neu: 5,6 vor dem Essen|Írd be: 5,6 étkezés előtt
Upiši: 37,2|Enter: 37.2|Neu: 37,2|Írd be: 37,2
Valuta se ne menja kad već ima troškova.|The currency cannot change once there are expenses.|Die Währung lässt sich nicht ändern, wenn es schon Ausgaben gibt.|A pénznem nem változtatható, ha már van költség.
Za ovaj dan još nema plana.|No plan for this day yet.|Für diesen Tag gibt es noch keinen Plan.|Erre a napra még nincs terv.
Za poklone ove godine|On gifts this year|Für Geschenke in diesem Jahr|Idén ajándékokra
{0} je za {1}. Ideja: {2}.|{0} is in {1}. Idea: {2}.|{0} ist in {1}. Idee: {2}.|{0}: {1} múlva. Ötlet: {2}.
Ideja za poklon, {0}: {1}.|Gift idea, {0}: {1}.|Geschenkidee, {0}: {1}.|Ajándékötlet, {0}: {1}.
Upisano merenje: {0}.|Reading saved: {0}.|Messung gespeichert: {0}.|Mérés mentve: {0}.
Niko ti ne duguje.|Nobody owes you.|Niemand schuldet dir etwas.|Senki sem tartozik neked.
Nikome ne duguješ.|You owe nobody.|Du schuldest niemandem etwas.|Senkinek sem tartozol.
{0}: garancija je istekla {1} {2}.|{0}: the warranty ended {1} {2}.|{0}: die Garantie endete am {1} {2}.|{0}: a garancia lejárt, {1} {2}.
{0}: garancija važi do {1} {2}.|{0}: the warranty lasts until {1} {2}.|{0}: die Garantie gilt bis {1} {2}.|{0}: a garancia eddig él: {1} {2}.
Račun: {0}.|Receipt: {0}.|Beleg: {0}.|Számla: {0}.
{0}: rok je prošao, {1}.|{0}: overdue since {1}.|{0}: abgelaufen am {1}.|{0}: lejárt, {1}.
{0}: {1}, {2}.|{0}: {1}, {2}.|{0}: {1}, {2}.|{0}: {1}, {2}.
{0}: polazak {1}, {2}.|{0}: leaving {1}, {2}.|{0}: Abreise {1}, {2}.|{0}: indulás {1}, {2}.
dan {0} od {1}|day {0} of {1}|Tag {0} von {1}|{1}/{0}. nap
{0}: prosek {1}.|{0}: average {1}.|{0}: Schnitt {1}.|{0}: átlag {1}.
Ukupan prosek je {0}.|Your overall average is {0}.|Dein Gesamtschnitt ist {0}.|Az összesített átlagod {0}.
{0}: ispit je {1}, {2}.|{0}: the exam is {1}, {2}.|{0}: die Prüfung ist {1}, {2}.|{0}: a vizsga {1}, {2}.
Poslednje merenje: {0}, {1}.|Last reading: {0}, {1}.|Letzte Messung: {0}, {1}.|Utolsó mérés: {0}, {1}.
Duguje ti: {0}.|They owe you: {0}.|Dir schulden: {0}.|Neked tartozik: {0}.
Duguješ: {0}.|You owe: {0}.|Du schuldest: {0}.|Te tartozol: {0}.
Godišnje na sve račune i pretplate: {0}.|All bills and subscriptions per year: {0}.|Alle Rechnungen und Abos pro Jahr: {0}.|Minden számla és előfizetés évente: {0}.
Prvo potroši: {0}.|Use first: {0}.|Zuerst verbrauchen: {0}.|Ezt fogyaszd el előbb: {0}.
Ima: {0}, rok je {1}.|Yes: {0}, use by {1}.|Ja: {0}, haltbar bis {1}.|Van: {0}, lejárat: {1}.
Ima: {0}.|Yes: {0}.|Ja: {0}.|Van: {0}.
Na tvom spisku: {0}.|On your list: {0}.|Auf deiner Liste: {0}.|A listádon: {0}.
Danas na meniju: {0}.|On the menu today: {0}.|Heute auf dem Speiseplan: {0}.|Ma az étlapon: {0}.
do {0} {1}.|until {0} {1}|bis {0} {1}|eddig: {0} {1}
Ana, Marko|Anna, Mark|Anna, Mark|Anna, Márk
Biljke|Plants|Pflanzen|Növények
Brisanje prašine|Dusting|Staub wischen|Portörlés
Brisanje šporeta|Wiping the stove|Herd abwischen|Tűzhely letörlése
Dnevna soba|Living room|Wohnzimmer|Nappali
Dodaj poslove po sobama. Vidiš koja soba čeka, a kad imaš malo vremena, dobiješ ono što u njega staje.|Add chores room by room. You see which room is waiting, and when you have a little time you get what fits into it.|Füge Aufgaben nach Räumen hinzu. Du siehst, welcher Raum wartet, und bekommst bei wenig Zeit das, was hineinpasst.|Adj hozzá teendőket szobánként. Látod, melyik szoba vár, és ha van egy kis időd, azt kapod, ami belefér.
Gde|Where|Wo|Hol
Gotovo: {0}, {1}.|Done: {0}, {1}.|Erledigt: {0}, {1}.|Kész: {0}, {1}.
Imam {0} min|I have {0} min|Ich habe {0} min|Van {0} percem
Imaš 15 minuta? Evo šta staje|Have 15 minutes? See what fits|15 Minuten Zeit? Das passt hinein|Van 15 perced? Ez belefér
Iznošenje smeća|Taking out the trash|Müll rausbringen|Szemét kivitele
Jednom mesečno|Once a month|Einmal im Monat|Havonta egyszer
Jednom nedeljno|Once a week|Einmal pro Woche|Hetente egyszer
Kad upišeš dvoje ili više, poslovi idu u krug.|With two or more people, chores take turns.|Ab zwei Personen wechseln sich alle ab.|Két vagy több embernél a teendők körbejárnak.
Ko živi u kući|Who lives at home|Wer wohnt im Haushalt|Kik laknak otthon
Koliko imaš vremena?|How much time do you have?|Wie viel Zeit hast du?|Mennyi időd van?
Koliko često|How often|Wie oft|Milyen gyakran
Kupanje|Bath|Baden|Fürdetés
Kuća je sređena|Your home is tidy|Dein Zuhause ist ordentlich|Az otthonod rendben
Kuća, na redu: {0}|Home, due now: {0}|Haushalt, fällig: {0}|Otthon, esedékes: {0}
Kućni poslovi|Chores|Haushalt|Házimunka
Ljubimci|Pets|Haustiere|Háziállatok
Na primer: usisavanje|For example: vacuuming|Zum Beispiel: Staubsaugen|Például: porszívózás
Navika|Habit|Gewohnheit|Szokás
Ne sad: {0}|Not now: {0}|Nicht jetzt: {0}|Most ne: {0}
Ništa ne staje u to vreme. Probaj duže.|Nothing fits into that time. Try longer.|In diese Zeit passt nichts. Probier es länger.|Ennyi időbe semmi sem fér bele. Próbálj többet.
Ništa ne čeka. Ovo vreme je tvoje.|Nothing is waiting. This time is yours.|Nichts wartet. Diese Zeit gehört dir.|Semmi sem vár. Ez az idő a tiéd.
Nov peškir|Fresh towel|Frisches Handtuch|Tiszta törölköző
Nov posao|New chore|Neue Aufgabe im Haushalt|Új házimunka
Nova posteljina|Fresh bed linen|Frische Bettwäsche|Tiszta ágynemű
Od koje sobe krećeš?|Which room first?|Mit welchem Raum beginnst du?|Melyik szobával kezded?
Par mirnih udaha|A few calm breaths|Ein paar ruhige Atemzüge|Pár nyugodt lélegzet
Ponovi kartice|Review flashcards|Karten wiederholen|Kártyák ismétlése
Pošalji šta je na redu|Send what is due|Fälliges senden|Esedékesek küldése
Pranje WC šolje|Cleaning the toilet|Toilette putzen|WC takarítása
Pranje poda|Mopping|Boden wischen|Felmosás
Pranje prozora|Washing windows|Fenster putzen|Ablakmosás
Pranje sudova|Washing dishes|Abwasch|Mosogatás
Pranje veša|Laundry|Wäsche waschen|Mosás
Presađivanje|Repotting|Umtopfen|Átültetés
Prikaži opet|Show again|Wieder anzeigen|Mutasd újra
Ranije: {0}|Before: {0}|Früher: {0}|Korábban: {0}
Sat vremena|An hour|Eine Stunde|Egy óra
Soba po soba, i ko je na redu|Room by room, and whose turn it is|Raum für Raum, und wer dran ist|Szobáról szobára, és ki következik
Spavaća soba|Bedroom|Schlafzimmer|Hálószoba
Sređivanje ormara|Tidying the wardrobe|Schrank aufräumen|Szekrény rendezése
Sve je sređeno. Odmori.|Everything is tidy. Take a rest.|Alles ist ordentlich. Ruh dich aus.|Minden rendben. Pihenj.
To je sve za ovoliko vremena. Odmor se isto računa.|That is all for this much time. Rest counts too.|Das ist alles für diese Zeit. Ausruhen zählt auch.|Ennyi időre ez minden. A pihenés is számít.
Uradi|Do it|Erledigen|Megcsinálom
Usisavanje|Vacuuming|Staubsaugen|Porszívózás
Već je gotovo|Already done|Schon erledigt|Már kész
Zalivanje|Watering|Gießen|Öntözés
još nije rađeno|not done yet|noch nicht gemacht|még nem volt
strana {0}|page {0}|Seite {0}|{0}. oldal
za danas|for today|für heute|mára
Čišćenje lavaboa|Cleaning the sink|Waschbecken putzen|Mosdó takarítása
Čišćenje posipa|Cleaning the litter box|Katzenklo reinigen|Alom takarítása
Čišćenje posude za hranu|Washing the food bowl|Futternapf reinigen|Etetőtál mosása
Čišćenje tuša|Cleaning the shower|Dusche putzen|Zuhany takarítása
čeka od ranije|waiting from before|wartet schon länger|korábbról vár
Đubrenje|Fertilizing|Düngen|Tápoldatozás
Šta sad?|What now?|Was jetzt?|Mi legyen most?
„Kreni” pokreće tajmer. Predlozi su iz tvojih obaveza, kuće, navika, kartica i knjiga.|“Start” starts a timer. Ideas come from your to-dos, chores, habits, flashcards and books.|„Los“ startet einen Timer. Die Vorschläge kommen aus deinen Aufgaben, Haushalt, Gewohnheiten, Karten und Büchern.|A „Kezdés” időzítőt indít. Az ötletek a teendőidből, a házimunkából, a szokásaidból, kártyáidból és könyveidből jönnek.
52, po jedna nedeljno|52, one a week|52, eine pro Woche|52, hetente egy
Broj koverti|Number of envelopes|Anzahl der Umschläge|Borítékok száma
Broj {0}: odvoji {1}.|Number {0}: set aside {1}.|Nummer {0}: leg {1} zurück.|{0}. szám: tegyél félre ennyit: {1}.
Da li je odlazak zaboravljen?|Forgot to clock out?|Ausstempeln vergessen?|Elfelejtetted a távozást?
Dodirni broj kad odvojiš toliko, a još jednom da vratiš. Novac ostaje kod tebe, ovde je samo evidencija.|Tap a number once you set that much aside, and again to take it back. The money stays with you, this is only a record.|Tippe auf eine Zahl, wenn du so viel zurücklegst, und noch einmal zum Zurücknehmen. Das Geld bleibt bei dir, hier wird nur mitgeschrieben.|Koppints egy számra, ha félretettél ennyit, és még egyszer a visszavonáshoz. A pénz nálad marad, ez csak nyilvántartás.
Dolazak na posao|Clock in|Arbeitsbeginn|Munka kezdése
Dolazak, pauza, sati i satnica|Clock in, breaks, hours and pay|Beginn, Pause, Stunden und Lohn|Érkezés, szünet, órák és órabér
Druga|Another|Eine andere|Másik
Iznosi|Amounts|Beträge|Összegek
Izvuci kovertu|Draw an envelope|Umschlag ziehen|Boríték húzása
Koliko želiš da skupiš|How much do you want to save|Wie viel willst du sparen|Mennyit szeretnél összegyűjteni
Koverte idu od {0} do {1}, ukupno {2}.|Envelopes go from {0} to {1}, {2} in total.|Die Umschläge gehen von {0} bis {1}, zusammen {2}.|A borítékok {0} és {1} között vannak, összesen {2}.
Koverte koje popunjavaš polako|Envelopes you fill step by step|Umschläge, die du nach und nach füllst|Borítékok, amiket lassan megtöltesz
Koverte: {0} od {1}|Envelopes: {0} of {1}|Umschläge: {0} von {1}|Borítékok: {1}-ből {0}
Kraj posla|Clock out|Feierabend|Munka vége
Manje od norme: {0}|Under the norm: {0}|Unter dem Soll: {0}|Norma alatt: {0}
Na poslu od {0}|At work since {0}|Bei der Arbeit seit {0}|Munkában {0} óta
Na primer: more|For example: seaside|Zum Beispiel: Urlaub|Például: nyaralás
Napravi koverte|Make the envelopes|Umschläge anlegen|Borítékok készítése
Nazad na posao|Back to work|Zurück an die Arbeit|Vissza a munkához
Ne znaš koju? Neka odluči slučaj.|Not sure which one? Let chance decide.|Unsicher, welchen? Lass den Zufall entscheiden.|Nem tudod, melyiket? Döntsön a véletlen.
Nisi na poslu|Not at work|Nicht bei der Arbeit|Nem dolgozol
Norma na dan|Hours per day|Soll pro Tag|Napi norma
Nova štednja|New savings|Neues Sparziel|Új megtakarítás
Obriši štednju|Delete savings|Sparziel löschen|Megtakarítás törlése
Od malih do velikih|From small to large|Von klein bis groß|Kicsitől a nagyig
Odvojeno|Set aside|Zurückgelegt|Félretettem
Ostaje na telefonu. Zarada je bruto računica: sati puta satnica.|It stays on your phone. Pay is a gross estimate: hours times the hourly rate.|Bleibt auf dem Handy. Der Lohn ist brutto gerechnet: Stunden mal Stundenlohn.|A telefonodon marad. A bér bruttó számítás: óra szorozva az órabérrel.
Ovog meseca još nema ničega.|Nothing this month yet.|Diesen Monat noch nichts.|Ebben a hónapban még nincs semmi.
Pauza od {0}|On a break since {0}|Pause seit {0}|Szünet {0} óta
Pošalji izveštaj|Send the report|Bericht senden|Jelentés küldése
Preko norme: {0}|Over the norm: {0}|Über dem Soll: {0}|Norma felett: {0}
Radno vreme|Work hours|Arbeitszeit|Munkaidő
Satnica, ako hoćeš|Hourly rate, if you like|Stundenlohn, wenn du magst|Órabér, ha szeretnéd
Svaka koverta je {0}, ukupno {1}.|Each envelope is {0}, {1} in total.|Jeder Umschlag ist {0}, zusammen {1}.|Minden boríték {0}, összesen {1}.
Sve koverte su pune. Svaka čast!|All envelopes are full. Well done!|Alle Umschläge sind voll. Respekt!|Minden boríték tele van. Szép munka!
Svi isti|All the same|Alle gleich|Mind egyforma
To vreme se preklapa sa onim što je već upisano.|That time overlaps with something already entered.|Diese Zeit überschneidet sich mit einem Eintrag.|Ez az idő átfed egy meglévő bejegyzéssel.
Upiši dan|Enter a day|Tag eintragen|Nap beírása
Upiši koliko želiš da skupiš.|Enter how much you want to save.|Gib ein, wie viel du sparen willst.|Írd be, mennyit gyűjtenél.
Upiši od kad do kad, na primer: juče 8-16 pauza 30.|Enter from when to when, such as: yesterday 8-16 break 30.|Gib von wann bis wann ein, zum Beispiel: gestern 8-16 Pause 30.|Írd be, mettől meddig, például: tegnap 8-16 szünet 30.
Upiši za šta štediš.|Enter what you are saving for.|Gib ein, wofür du sparst.|Írd be, mire gyűjtesz.
Veliki iznos se podeli na koverte sa malim brojevima. Svaki put popuniš onu koju možeš, i na kraju je sve tu.|A large amount is split into envelopes with small numbers. Each time you fill the one you can, and in the end it is all there.|Ein großer Betrag wird auf Umschläge mit kleinen Zahlen verteilt. Du füllst jedes Mal, was geht, und am Ende ist alles da.|A nagy összeg kis borítékokra oszlik. Mindig azt töltöd meg, amelyiket tudod, és a végén minden együtt van.
Za šta štediš|What are you saving for|Wofür sparst du|Mire gyűjtesz
juče 8-16 pauza 30|yesterday 8-16 break 30|gestern 8-16 Pause 30|tegnap 8-16 szünet 30
pauza {0} min|break {0} min|Pause {0} min|szünet {0} perc
Ukupno: {0}|Total: {0}|Gesamt: {0}|Összesen: {0}
Počni od|Start from|Beginnen mit|Kezdd ezzel
Sastanak|Meeting|Besprechung|Megbeszélés
Ko je bio|Who was there|Wer dabei war|Kik voltak ott
Dogovoreno|Agreed|Vereinbart|Megállapodás
Šta|What|Was|Mit
Zašto|Why|Warum|Miért
Prvi korak|First step|Erster Schritt|Első lépés
Za i protiv|For and against|Dafür und dagegen|Mellette és ellene
Za|For|Dafür|Mellette
Protiv|Against|Dagegen|Ellene
Urađeno: {0} od {1}|Done: {0} of {1}|Erledigt: {0} von {1}|Kész: {0} / {1}
Skloni urađeno|Clear finished|Erledigtes entfernen|Kész elemek törlése
Urađeno je sklonjeno.|Finished items cleared.|Erledigtes entfernt.|A kész elemek törölve.
Dodaj: kupi sijalice|Add: buy light bulbs|Hinzufügen: Glühbirnen kaufen|Hozzáadás: izzót venni
Čuva se samo, dok pišeš. Red koji počinje sa [ ] je stavka spiska, a #kuća svrstava belešku.|It saves by itself as you type. A line starting with [ ] is a checklist item, and #home files the note.|Wird beim Schreiben gespeichert. Eine Zeile mit [ ] am Anfang ist ein Listenpunkt, und #haus ordnet die Notiz ein.|Írás közben magától mentődik. A [ ] jellel kezdődő sor listaelem, az #otthon pedig besorolja a jegyzetet.
Pretvori u spisak|Turn into a checklist|In Checkliste umwandeln|Átalakítás listává
Kredit|Loan|Kredit|Hitel
Novi kredit|New loan|Neuer Kredit|Új hitel
Izmeni kredit|Edit loan|Kredit bearbeiten|Hitel szerkesztése
Na primer: auto|For example: car|Zum Beispiel: Auto|Például: autó
Koliko se pozajmljuje|Amount borrowed|Kreditbetrag|Hitelösszeg
Kamata godišnje, u procentima|Yearly interest, in percent|Zinsen pro Jahr, in Prozent|Éves kamat, százalékban
Rok u godinama|Term in years|Laufzeit in Jahren|Futamidő években
Koliko rata je već plaćeno|Payments already made|Bereits gezahlte Raten|Már befizetett részletek
Mesečna rata|Monthly payment|Monatsrate|Havi részlet
Kamata za ceo rok: {0}|Interest over the whole term: {0}|Zinsen über die ganze Laufzeit: {0}|Kamat a teljes futamidőre: {0}
Kamata za ceo rok|Interest over the whole term|Zinsen insgesamt|Kamat összesen
Upiši koliko se pozajmljuje.|Enter the amount borrowed.|Gib den Kreditbetrag ein.|Írd be a hitelösszeget.
Upiši godišnju kamatu, na primer 6,5.|Enter the yearly interest, for example 6.5.|Gib den Jahreszins ein, zum Beispiel 6,5.|Írd be az éves kamatot, például 6,5.
Upiši rok od 1 meseca do 40 godina.|Enter a term from 1 month to 40 years.|Gib eine Laufzeit von 1 Monat bis 40 Jahren ein.|Adj meg 1 hónap és 40 év közötti futamidőt.
Još duguješ|Still owed|Noch offen|Még tartozol
Otplaćeno|Paid off|Abbezahlt|Visszafizetve
Plaćeno rata: {0} od {1}|Payments made: {0} of {1}|Gezahlte Raten: {0} von {1}|Befizetett részletek: {0} / {1}
Ukupno vraćaš|You pay back in total|Gesamtrückzahlung|Összes visszafizetés
Poslednja rata|Last payment|Letzte Rate|Utolsó részlet
Ako svakog meseca platiš više|If you pay more each month|Wenn du jeden Monat mehr zahlst|Ha minden hónapban többet fizetsz
Gotovo si ranije za: {0}|Finished earlier by: {0}|Früher fertig um: {0}|Ennyivel hamarabb kész: {0}
Manje kamate: {0}|Less interest: {0}|Weniger Zinsen: {0}|Kevesebb kamat: {0}
Poslednja rata bi bila: {0}|The last payment would be: {0}|Die letzte Rate wäre: {0}|Az utolsó részlet ekkor lenne: {0}
Dodirni iznos i vidi koliko vremena i kamate se uštedi.|Tap an amount to see how much time and interest it saves.|Tippe auf einen Betrag und sieh, wie viel Zeit und Zinsen du sparst.|Koppints egy összegre, és nézd meg, mennyi időt és kamatot takarítasz meg.
Računica je za jednake rate i istu kamatu do kraja. Banka dodaje troškove i može da naplati raniju otplatu, pa pitaj pre nego što platiš više.|This assumes equal payments and the same interest to the end. The bank adds fees and may charge for early repayment, so ask before paying more.|Gerechnet mit gleichen Raten und festem Zins bis zum Ende. Die Bank rechnet Gebühren dazu und kann eine vorzeitige Rückzahlung berechnen, frag also vorher nach.|A számítás egyenlő részletekkel és végig azonos kamattal készült. A bank díjakat számol fel, és az előtörlesztésért is kérhet pénzt, ezért kérdezd meg előbb.
{0} mesečno, još {1}|{0} per month, {1} left|{0} pro Monat, noch {1}|{0} havonta, még {1}
Upiši iznos, kamatu i rok. Vidiš ratu, koliko kamate ukupno platiš i koliko se uštedi ako daš malo više svakog meseca.|Enter the amount, interest and term. You see the payment, the total interest, and what you save by paying a little more each month.|Gib Betrag, Zins und Laufzeit ein. Du siehst die Rate, die Zinsen insgesamt und was du sparst, wenn du jeden Monat etwas mehr zahlst.|Írd be az összeget, a kamatot és a futamidőt. Látod a részletet, az összes kamatot, és hogy mennyit spórolsz, ha havonta kicsit többet fizetsz.
Ostaje na telefonu. Pregled ne daje i ne posreduje kredite.|It stays on your phone. Pregled does not lend money or arrange loans.|Bleibt auf dem Handy. Pregled vergibt und vermittelt keine Kredite.|A telefonon marad. A Pregled nem ad és nem közvetít hitelt.
Rata, kamata i ranija otplata|Payment, interest and paying early|Rate, Zinsen und frühere Tilgung|Részlet, kamat és előtörlesztés
{0} god|{0} yr|{0} J.|{0} év
{0} mes|{0} mo|{0} Mon.|{0} hó
zajam, rata, kamata, banka, dug|loan, installment, interest, bank, debt|Darlehen, Rate, Zinsen, Bank, Schulden|kölcsön, részlet, kamat, bank, adósság
Da je pasoš istekao, obično se vidi tek pred put. Upiši do kada važi, a podsetnik stiže na vreme.|People often notice an expired passport just before a trip. Enter the expiry date, and the reminder comes in time.|Dass der Pass abgelaufen ist, merkt man oft erst kurz vor der Reise. Trag das Ablaufdatum ein, und die Erinnerung kommt rechtzeitig.|Az útlevél lejárta sokszor csak utazás előtt derül ki. Írd be, meddig érvényes, és az emlékeztető időben érkezik.
Dokumenta|Documents|Dokumente|Okmányok
Gde stoji, ako hoćeš|Where you keep it, if you like|Wo es liegt, wenn du magst|Hol tartod, ha szeretnéd
Godinu kasnije|A year later|Ein Jahr später|Egy évvel később
Godinu ranije|A year earlier|Ein Jahr früher|Egy évvel korábban
Izaberi dokument ili upiši naziv.|Choose a document or enter a name.|Wähle ein Dokument oder gib einen Namen ein.|Válassz okmányt, vagy írj be egy nevet.
Koji dokument|Which document|Welches Dokument|Melyik okmány
Na primer: pasoš, Ana|For example: passport, Ana|Zum Beispiel: Reisepass, Ana|Például: útlevél, Ana
Ne upisuj broj dokumenta. Za podsetnik je dovoljan dan.|Do not enter the document number. The date is enough for a reminder.|Gib die Dokumentnummer nicht ein. Für die Erinnerung reicht das Datum.|Ne írd be az okmány számát. Az emlékeztetőhöz elég a dátum.
Neke države traže da pasoš važi još šest meseci.|Some countries require six more months on the passport.|Manche Länder verlangen, dass der Pass noch sechs Monate gilt.|Egyes országok kérik, hogy az útlevél még hat hónapig érvényes legyen.
Novi dokument|New document|Neues Dokument|Új okmány
Podsetnik stiže dva meseca, dve nedelje i dva dana ranije. Ostaje na telefonu.|Reminders come two months, two weeks and two days ahead. It stays on your phone.|Erinnerungen kommen zwei Monate, zwei Wochen und zwei Tage vorher. Bleibt auf dem Handy.|Az emlékeztető két hónappal, két héttel és két nappal előbb érkezik. A telefonon marad.
Važi do|Valid until|Gültig bis|Érvényes eddig
Alergije|Allergies|Allergien|Allergiák
Bolesti|Conditions|Erkrankungen|Betegségek
Broj hitne pomoći|Ambulance number|Notrufnummer|Mentők száma
Dodaj: Ana 064 123 45 67|Add: Ana 064 123 45 67|Hinzufügen: Ana 064 123 45 67|Hozzáadás: Ana 064 123 45 67
Dugme otvara tastaturu za poziv sa upisanim brojem. Ne vidi se dok je telefon zaključan, pa popuni i medicinske podatke u podešavanjima telefona.|The button opens the dialer with the number filled in. This card is not visible while the phone is locked, so fill in the medical info in your phone settings too.|Die Taste öffnet die Telefon-App mit der Nummer. Bei gesperrtem Handy ist die Karte nicht sichtbar, fülle also auch die Notfalldaten in den Handyeinstellungen aus.|A gomb megnyitja a tárcsázót a beírt számmal. Zárolt telefonon ez a kártya nem látszik, ezért töltsd ki a telefon beállításaiban is az orvosi adatokat.
Hitna pomoć {0}|Ambulance {0}|Notruf {0}|Mentők {0}
Ime i prezime|Full name|Vor- und Nachname|Teljes név
Koga pozvati|Who to call|Wen anrufen|Kit hívjanak
Krvna grupa|Blood type|Blutgruppe|Vércsoport
Krvna grupa, alergije i broj nekog bliskog na jednom mestu. Pokaži telefon kad je nekome potrebno da zna.|Blood type, allergies and the number of someone close, in one place. Show your phone when someone needs to know.|Blutgruppe, Allergien und die Nummer einer nahen Person an einem Ort. Zeig das Handy, wenn es jemand wissen muss.|Vércsoport, allergiák és egy közeli ember száma egy helyen. Mutasd meg a telefont, ha valakinek tudnia kell.
Na primer: astma|For example: asthma|Zum Beispiel: Asthma|Például: asztma
Na primer: lek za pritisak|For example: blood pressure tablets|Zum Beispiel: Blutdruckmittel|Például: vérnyomáscsökkentő
Na primer: penicilin|For example: penicillin|Zum Beispiel: Penicillin|Például: penicillin
Nova osoba|New person|Neue Person|Új személy
Popuni karticu|Fill in the card|Karte ausfüllen|Kártya kitöltése
Pozovi broj {0}.|Call {0}.|Ruf {0} an.|Hívd ezt a számot: {0}.
Pozovi hitnu pomoć, {0}|Call an ambulance, {0}|Notruf wählen, {0}|Mentők hívása, {0}
Srbija 194, Bosna i Hercegovina i Crna Gora 124, Evropska unija 112.|Serbia 194, Bosnia and Herzegovina and Montenegro 124, European Union 112.|Serbien 194, Bosnien und Herzegowina und Montenegro 124, Europäische Union 112.|Szerbia 194, Bosznia-Hercegovina és Montenegró 124, Európai Unió 112.
Upiši ime i broj telefona, na primer: Ana 064 123 45 67.|Enter a name and a phone number, such as: Ana 064 123 45 67.|Gib Namen und Telefonnummer ein, zum Beispiel: Ana 064 123 45 67.|Írj be egy nevet és telefonszámot, például: Ana 064 123 45 67.
Uredi karticu|Edit the card|Karte bearbeiten|Kártya szerkesztése
Za hitne slučajeve|For emergencies|Für Notfälle|Vészhelyzetre
Čuva se samo, dok pišeš. Ostaje na telefonu i u rezervnoj kopiji koju ti praviš.|It saves by itself as you type. It stays on your phone and in a backup you make yourself.|Wird beim Schreiben gespeichert. Bleibt auf dem Handy und in einer Sicherung, die du selbst machst.|Írás közben magától mentődik. A telefonon marad, és abban a mentésben, amelyet te készítesz.
Šest osoba je dovoljno.|Six people are enough.|Sechs Personen reichen.|Hat személy elég.
Danas nema sata koji svima odgovara.|No hour today suits everyone.|Heute passt keine Stunde für alle.|Ma nincs mindenkinek jó óra.
Dodaj grad|Add a city|Stadt hinzufügen|Város hozzáadása
Isto vreme|Same time|Gleiche Zeit|Ugyanannyi az idő
Kad je kod tebe|When it is this time for you|Wenn es bei dir so spät ist|Amikor nálad ennyi az idő
Kod tebe je sada|Your time now|Bei dir ist es jetzt|Nálad most
Letnje i zimsko računanje je uračunato. Radi bez interneta.|Daylight saving time is included. Works offline.|Sommer- und Winterzeit sind eingerechnet. Funktioniert ohne Internet.|A nyári és téli időszámítást figyelembe veszi. Internet nélkül is működik.
Računa se od 8 do 22h u svakom gradu.|Counted from 8 am to 10 pm in each city.|Gerechnet von 8 bis 22 Uhr in jeder Stadt.|Minden városban 8 és 22 óra között számolva.
Svet|World|Welt|Világ
Svi su budni, po tvom vremenu|Everyone is awake, in your time|Alle sind wach, nach deiner Zeit|Mindenki ébren van, a te időd szerint
Telefon ne zna ovu zonu.|The phone does not know this time zone.|Das Handy kennt diese Zeitzone nicht.|A telefon nem ismeri ezt az időzónát.
verovatno spava|probably asleep|schläft wohl|valószínűleg alszik
Ističe za {0}|Expires in {0}|Läuft ab in {0}|Lejár: {0}
Kad ističu pasoš, dozvola i kartice|When your passport, license and cards expire|Wann Pass, Führerschein und Karten ablaufen|Mikor jár le az útlevél, a jogosítvány és a kártya
Koliko je sati negde drugde|What time it is somewhere else|Wie spät es anderswo ist|Hány óra van máshol
Krvna grupa, alergije i koga zvati|Blood type, allergies and who to call|Blutgruppe, Allergien und wen anrufen|Vércsoport, allergiák és kit hívjanak
Bankovna kartica|Bank card|Bankkarte|Bankkártya
Boravak|Residence permit|Aufenthaltstitel|Tartózkodási engedély
Saobraćajna dozvola|Vehicle registration|Fahrzeugschein|Forgalmi engedély
Viza|Visa|Visum|Vízum
Vozačka dozvola|Driving license|Führerschein|Jogosítvány
Zdravstvena kartica|Health card|Gesundheitskarte|Egészségügyi kártya
Atina|Athens|Athen|Athén
Bangkok|Bangkok|Bangkok|Bangkok
Beograd|Belgrade|Belgrad|Belgrád
Berlin|Berlin|Berlin|Berlin
Beč|Vienna|Wien|Bécs
Budimpešta|Budapest|Budapest|Budapest
Cirih|Zurich|Zürich|Zürich
Dablin|Dublin|Dublin|Dublin
Delhi|Delhi|Delhi|Delhi
Denver|Denver|Denver|Denver
Dubai|Dubai|Dubai|Dubaj
Istanbul|Istanbul|Istanbul|Isztambul
London|London|London|London
Los Anđeles|Los Angeles|Los Angeles|Los Angeles
Madrid|Madrid|Madrid|Madrid
Melburn|Melbourne|Melbourne|Melbourne
Moskva|Moscow|Moskau|Moszkva
Njujork|New York|New York|New York
Okland|Auckland|Auckland|Auckland
Oslo|Oslo|Oslo|Oslo
Pariz|Paris|Paris|Párizs
Peking|Beijing|Peking|Peking
Pert|Perth|Perth|Perth
Rim|Rome|Rom|Róma
Sao Paulo|São Paulo|São Paulo|São Paulo
Sidnej|Sydney|Sydney|Sydney
Singapur|Singapore|Singapur|Szingapúr
Stokholm|Stockholm|Stockholm|Stockholm
Tokio|Tokyo|Tokio|Tokió
Toronto|Toronto|Toronto|Toronto
Vankuver|Vancouver|Vancouver|Vancouver
Čikago|Chicago|Chicago|Chicago
pasoš, lična karta, vozačka, viza|passport, ID card, license, visa|Pass, Ausweis, Führerschein, Visum|útlevél, személyi, jogosítvány, vízum
hitna pomoć, krvna grupa, alergije, kontakt|ambulance, blood type, allergies, contact|Notarzt, Blutgruppe, Allergien, Kontakt|mentő, vércsoport, allergia, kapcsolat
vremenska zona, sat, inostranstvo, poziv|time zone, clock, abroad, call|Zeitzone, Uhr, Ausland, Anruf|időzóna, óra, külföld, hívás
Gotov izbor omiljenih|Ready-made favorites|Fertige Favoriten|Kész kedvencek
Omiljeni su sada: {0}|Favorites are now: {0}|Favoriten sind jetzt: {0}|A kedvencek most: {0}
10 min ranije|10 min earlier|10 Min. früher|10 perccel előbb
Beba|Baby|Baby|Baba
Budna je|Awake now|Aufgewacht|Felébredt
Zaspala je|Fell asleep|Eingeschlafen|Elaludt
Dodirni dugme i vreme se upiše samo.|Tap a button and the time is filled in.|Tippe auf eine Taste, die Zeit trägt sich selbst ein.|Koppints egy gombra, az idő magától bekerül.
Flašica|Bottle|Fläschchen|Cumisüveg
Leva|Left|Links|Bal
Desna|Right|Rechts|Jobb
Mokra pelena|Wet nappy|Nasse Windel|Pisis pelenka
Puna pelena|Dirty nappy|Volle Windel|Kakis pelenka
Od poslednjeg obroka|Since the last feed|Seit der letzten Mahlzeit|Az utolsó etetés óta
Ovo je dnevnik, a ne savet. Ako te nešto brine, pozovi pedijatra. Ostaje na telefonu.|This is a log, not advice. If something worries you, call the pediatrician. It stays on your phone.|Das ist ein Tagebuch, kein Rat. Wenn dir etwas Sorgen macht, ruf die Kinderarztpraxis an. Bleibt auf dem Handy.|Ez napló, nem tanács. Ha valami aggaszt, hívd a gyermekorvost. A telefonon marad.
Po danima|Day by day|Tag für Tag|Naponként
Poslednje|Latest|Zuletzt|Legutóbb
Promeni ime|Change the name|Namen ändern|Név módosítása
San#beba|Sleep|Schlaf|Alvás
Spava od {0}|Asleep since {0}|Schläft seit {0}|Alszik {0} óta
Upiši ime|Enter a name|Namen eingeben|Név beírása
na redu|next|dran|következik
obično na {0}|usually every {0}|meist alle {0}|általában {0} időközönként
pelene {0}|nappies {0}|Windeln {0}|pelenka {0}
san {0}|sleep {0}|Schlaf {0}|alvás {0}
Godinu dana|One year|Ein Jahr|Egy év
Još nije upisano|Not entered yet|Noch nicht eingetragen|Még nincs beírva
Ko je|Who is it|Wer ist es|Ki ő
Na primer: Maza|For example: Bella|Zum Beispiel: Bella|Például: Cirmi
Ne prati ovo|Stop tracking this|Nicht mehr verfolgen|Ne kövesd ezt
Novi ljubimac|New pet|Neues Haustier|Új kisállat
Pas|Dog|Hund|Kutya
Mačka|Cat|Katze|Macska
Drugo#ljubimac|Other|Anderes|Egyéb
Ponavlja se na|Repeats every|Wiederholt sich alle|Ismétlődik
Razmaci su okvirni. Veterinar zna šta važi za tvog ljubimca.|The intervals are a rough guide. Your vet knows what is right for your pet.|Die Abstände sind Richtwerte. Die Tierarztpraxis weiß, was für dein Tier gilt.|Az időközök tájékoztató jellegűek. Az állatorvos tudja, mi való a kedvencednek.
Težina u kilogramima|Weight in kilograms|Gewicht in Kilogramm|Súly kilogrammban
Težina, {0}|Weight, {0}|Gewicht, {0}|Súly, {0}
Težina: 4,2 kg|Weight: 4.2 kg|Gewicht: 4,2 kg|Súly: 4,2 kg
Od prethodnog merenja: {0}|Since the last weighing: {0}|Seit dem letzten Wiegen: {0}|Az előző mérés óta: {0}
Upiši broj, na primer 4,2.|Enter a number, such as 4.2.|Gib eine Zahl ein, zum Beispiel 4,2.|Írj be egy számot, például 4,2.
Upiši ime ljubimca.|Enter the pet's name.|Gib den Namen des Tiers ein.|Írd be a kisállat nevét.
Uskoro|Coming up|Demnächst|Hamarosan
Vakcina, zaštita od krpelja i težina, za svakog ljubimca posebno. Podsetnik stiže na vreme.|Vaccines, tick protection and weight, for each pet separately. The reminder comes in time.|Impfung, Zeckenschutz und Gewicht, für jedes Tier einzeln. Die Erinnerung kommt rechtzeitig.|Oltás, kullancsvédelem és súly, minden kedvencnek külön. Az emlékeztető időben érkezik.
Za {0}|In {0}|In {0}|{0} múlva
{0}, poslednji put {1}|{0}, last time {1}|{0}, zuletzt {1}|{0}, utoljára {1}
Kuća i novac|Home and money|Haushalt und Geld|Otthon és pénz
Mir u glavi|Peace of mind|Ruhe im Kopf|Lelki béke
Obroci, san i pelene|Feeds, sleep and nappies|Mahlzeiten, Schlaf und Windeln|Etetés, alvás és pelenka
Porodica|Family|Familie|Család
Vakcina, zaštita i težina|Vaccines, protection and weight|Impfung, Schutz und Gewicht|Oltás, védelem és súly
Zdravlje i sport|Health and sport|Gesundheit und Sport|Egészség és sport
Škola i fakultet|School and university|Schule und Uni|Iskola és egyetem
Nokti|Nails|Krallen|Karmok
Pregled kod veterinara|Vet check-up|Tierarztkontrolle|Állatorvosi vizsgálat
Protiv buva i krpelja|Flea and tick protection|Floh- und Zeckenschutz|Bolha- és kullancsvédelem
Protiv glista|Deworming|Entwurmung|Féreghajtás
Vakcina|Vaccine|Impfung|Oltás
Danas je na redu.|Due today.|Heute fällig.|Ma esedékes.
Na redu je {0}, za {1}.|Due {0}, in {1}.|Fällig am {0}, in {1}.|Esedékes: {0}, {1} múlva.
dojenje, pelene, flašica, spavanje|feeding, nappies, bottle, sleep|Stillen, Windeln, Fläschchen, Schlaf|szoptatás, pelenka, cumisüveg, alvás
pas, mačka, veterinar, vakcina, krpelji|dog, cat, vet, vaccine, ticks|Hund, Katze, Tierarzt, Impfung, Zecken|kutya, macska, állatorvos, oltás, kullancs
Budna od {0}|Awake since {0}|Wach seit {0}|Ébren {0} óta
San nije bio upisan.|No sleep was being logged.|Es war kein Schlaf eingetragen.|Nem volt beírt alvás.
Dolazak na posao nije upisan|You have not clocked in|Der Arbeitsbeginn ist nicht eingetragen|A munkakezdés nincs beírva
Kraj posla, odrađeno {0}|Work finished, {0} done|Arbeit beendet, {0} geschafft|Munka vége, ledolgozva {0}
Sve je otplaćeno.|Everything is paid off.|Alles ist abbezahlt.|Minden vissza van fizetve.
U kući je sve sređeno.|Everything at home is done.|Zu Hause ist alles erledigt.|Otthon minden rendben van.
{0}: isteklo {1}.|{0}: expired on {1}.|{0}: abgelaufen am {1}.|{0}: lejárt, {1}.
{0}: važi do {1}.|{0}: valid until {1}.|{0}: gültig bis {1}.|{0}: érvényes eddig: {1}.
Danas pelena: {0}.|Nappies today: {0}.|Windeln heute: {0}.|Pelenkák ma: {0}.
Poslednji obrok: {0}, {1}.|Last feed: {0}, {1}.|Letzte Mahlzeit: {0}, {1}.|Utolsó etetés: {0}, {1}.
Danas obroka: {0}.|Feeds today: {0}.|Mahlzeiten heute: {0}.|Etetések ma: {0}.
Na redu je {0} strana.|Next is the {0} side.|Als Nächstes ist {0} dran.|A következő oldal: {0}.
leva|left|links|bal
desna|right|rechts|jobb
Danas na poslu: {0}.|At work today: {0}.|Heute bei der Arbeit: {0}.|Ma a munkában: {0}.
Na poslu: {0}, dana {1}.|At work: {0}, days {1}.|Bei der Arbeit: {0}, Tage {1}.|A munkában: {0}, napok: {1}.
Zarada: {0}.|Pay: {0}.|Verdienst: {0}.|Kereset: {0}.
{0}: rata {1}, još {2}.|{0}: payment {1}, {2} left.|{0}: Rate {1}, noch {2}.|{0}: részlet {1}, még {2}.
Na redu u kući: {0}.|Due at home: {0}.|Zu Hause fällig: {0}.|Otthon esedékes: {0}.
Moji alati|My tools|Meine Werkzeuge|Eszközeim
Omiljeni alati i šta je u njima novo|Favorite tools and what is new in them|Lieblingswerkzeuge und was es Neues gibt|Kedvenc eszközök és ami bennük új
Danas slobodno|Off today|Heute frei|Ma szabad
Današnji dan je upisan|Today is written down|Heute ist eingetragen|A mai nap be van írva
Nema više časova danas|No more classes today|Heute kein Unterricht mehr|Ma nincs több óra
Sve je ponovljeno|All reviewed|Alles wiederholt|Minden átismételve
Sve je sređeno|All done|Alles erledigt|Minden rendben
Pojavi se kad u Alatima izabereš omiljene.|Appears once you choose favorites in Tools.|Erscheint, sobald du unter Werkzeuge Favoriten wählst.|Akkor jelenik meg, ha az Eszközökben kedvenceket választasz.
Obrok pre {0}|Fed {0} ago|Mahlzeit vor {0}|Etetés: {0}
Na poslu {0}|At work {0}|Bei der Arbeit {0}|Munkában {0}
Na redu: {0}|Due: {0}|Fällig: {0}|Esedékes: {0}
kasni|overdue|überfällig|késik
isteklo|expired|abgelaufen|lejárt
Prosek {0}|Average {0}|Schnitt {0}|Átlag {0}
{0}, dan {1}|{0}, day {1}|{0}, Tag {1}|{0}, {1}. nap
Za ponavljanje: {0}|To review: {0}|Zu wiederholen: {0}|Ismétlésre vár: {0}
Preseli se|Move in|Umziehen|Költözz át
Obaveze iz druge aplikacije|To-dos from another app|Aufgaben aus einer anderen App|Teendők másik alkalmazásból
Preneto: {0}|Moved: {0}|Übernommen: {0}|Áthozva: {0}
To je ZIP. Raspakuj ga u aplikaciji za fajlove, pa izaberi fajl iz njega.|This is a ZIP. Unpack it in your files app, then choose a file from it.|Das ist eine ZIP-Datei. Entpacke sie in der Dateien-App und wähle dann eine Datei daraus.|Ez egy ZIP. Csomagold ki a fájlkezelőben, majd válassz belőle egy fájlt.
Taj fajl ne prepoznajem. Pogledaj ispod kako se izvozi.|I don't recognize this file. See below how to export.|Diese Datei erkenne ich nicht. Unten steht, wie man exportiert.|Ezt a fájlt nem ismerem fel. Lent látod, hogyan kell exportálni.
Završeno, ne prenosi se|Done, not moved|Erledigt, wird nicht übernommen|Kész, nem kerül át
Kasni, ide na danas|Overdue, goes to today|Überfällig, kommt auf heute|Késésben, a mai napra kerül
Već imaš|You already have it|Hast du schon|Már megvan
Prošli događaji|Past events|Vergangene Termine|Elmúlt események
Ponavljanje ili datum koji ne umem da pročitam|A repeat or date I can't read|Wiederholung oder Datum, das ich nicht lesen kann|Olyan ismétlés vagy dátum, amit nem tudok elolvasni
Preko granice od 500|Over the limit of 500|Über der Grenze von 500|Az 500-as határ felett
Izvezi obaveze iz stare aplikacije u fajl, pa ga izaberi ovde. Fajl ostaje na telefonu.|Export your to-dos from the old app to a file, then choose it here. The file stays on your phone.|Exportiere deine Aufgaben aus der alten App in eine Datei und wähle sie hier aus. Die Datei bleibt auf deinem Handy.|Exportáld a teendőidet a régi alkalmazásból egy fájlba, majd válaszd ki itt. A fájl a telefonon marad.
Izaberi drugi fajl|Choose another file|Andere Datei wählen|Másik fájl választása
Izaberi fajl|Choose a file|Datei wählen|Fájl választása
Nalepi sadržaj fajla|Paste the file's contents|Inhalt der Datei einfügen|Illeszd be a fájl tartalmát
Pročitaj|Read it|Lesen|Beolvasás
Obaveze bez datuma idu u beleške kao spisak.|To-dos without a date go to notes as a checklist.|Aufgaben ohne Datum kommen als Liste in die Notizen.|A dátum nélküli teendők listaként a jegyzetekbe kerülnek.
U ovom fajlu nema ničega novog.|There is nothing new in this file.|In dieser Datei ist nichts Neues.|Ebben a fájlban nincs semmi új.
Dodaj naziv liste kao oznaku|Add the list name as a tag|Listennamen als Tag anfügen|A lista neve legyen címke
Prenesi ({0})|Move ({0})|Übernehmen ({0})|Áthozás ({0})
Kako se izvozi|How to export|So exportierst du|Így exportálj
Tabela|Spreadsheet|Tabelle|Táblázat
Na računaru otvori projekat, pa u meniju sa tri tačke izaberi izvoz u CSV. Svaki projekat je poseban fajl.|On a computer, open a project, then choose export to CSV in the three dots menu. Each project is its own file.|Öffne am Computer ein Projekt und wähle im Menü mit den drei Punkten den Export als CSV. Jedes Projekt ist eine eigene Datei.|Számítógépen nyiss meg egy projektet, majd a hárompontos menüben válaszd a CSV exportot. Minden projekt külön fájl.
Na računaru otvori podešavanja, pa nalog, i napravi rezervnu kopiju. Dobija se jedan CSV fajl.|On a computer, open settings, then account, and make a backup. You get one CSV file.|Öffne am Computer die Einstellungen, dann das Konto, und erstelle ein Backup. Du bekommst eine CSV-Datei.|Számítógépen nyisd meg a beállításokat, azon belül a fiókot, és készíts biztonsági mentést. Egy CSV fájlt kapsz.
Na takeout.google.com izaberi samo Tasks. Raspakuj preuzeti fajl i izaberi Tasks.json.|On takeout.google.com choose only Tasks. Unpack the downloaded file and choose Tasks.json.|Wähle auf takeout.google.com nur Tasks. Entpacke die Datei und wähle Tasks.json.|A takeout.google.com oldalon csak a Tasks elemet válaszd. Csomagold ki a letöltött fájlt, és válaszd a Tasks.json fájlt.
Na takeout.google.com izaberi samo Keep. Svaka beleška je poseban JSON fajl.|On takeout.google.com choose only Keep. Each note is its own JSON file.|Wähle auf takeout.google.com nur Keep (Notizen). Jede Notiz ist eine eigene JSON-Datei.|A takeout.google.com oldalon csak a Keep elemet válaszd. Minden jegyzet külön JSON fájl.
U meniju table izaberi štampanje i izvoz, pa JSON.|In the board menu choose print and export, then JSON.|Wähle im Board-Menü Drucken und Exportieren, dann JSON.|A tábla menüjében válaszd a nyomtatás és exportálás pontot, majd a JSON-t.
Google, Apple i Outlook kalendar izvoze ICS fajl. Prošli događaji se ne prenose.|Google, Apple and Outlook calendars export an ICS file. Past events are not moved.|Google, Apple und Outlook Kalender exportieren eine ICS-Datei. Vergangene Termine werden nicht übernommen.|A Google, az Apple és az Outlook naptár ICS fájlt exportál. Az elmúlt események nem kerülnek át.
CSV sa kolonom Naziv ili Title. Kolone za datum, vreme i listu nisu obavezne.|A CSV with a Title column. Date, time and list columns are optional.|Eine CSV mit einer Spalte Titel. Spalten für Datum, Zeit und Liste sind freiwillig.|CSV egy Cím vagy Title oszloppal. A dátum, az idő és a lista oszlopa nem kötelező.
Brz upis|Quick add|Schnell hinzufügen|Gyors hozzáadás
Pločica u brzim podešavanjima otvara upis obaveze. Drži ikonu aplikacije za prečice, a označen tekst pošalji preko „Dodaj u Pregled”.|The Quick Settings tile opens a new to-do. Hold the app icon for shortcuts, and send selected text with “Add to Pregled”.|Die Kachel in den Schnelleinstellungen öffnet eine neue Aufgabe. Halte das App-Symbol für Kurzbefehle und sende markierten Text mit „Zu Pregled hinzufügen”.|A gyorsbeállítások csempéje új teendőt nyit. Tartsd nyomva az alkalmazás ikonját a parancsikonokért, a kijelölt szöveget pedig a „Hozzáadás: Pregled” ponttal küldd el.
Kad urediš brza podešavanja, tu je i pločica Nova obaveza. Drži ikonu aplikacije za prečice, a označen tekst pošalji preko „Dodaj u Pregled”.|When you edit Quick Settings, you'll find a New to-do tile. Hold the app icon for shortcuts, and send selected text with “Add to Pregled”.|Beim Bearbeiten der Schnelleinstellungen findest du die Kachel Neue Aufgabe. Halte das App-Symbol für Kurzbefehle und sende markierten Text mit „Zu Pregled hinzufügen”.|A gyorsbeállítások szerkesztésekor ott az Új teendő csempe. Tartsd nyomva az alkalmazás ikonját a parancsikonokért, a kijelölt szöveget pedig a „Hozzáadás: Pregled” ponttal küldd el.
Pločica nije dodata. Pokušaj ponovo.|The tile wasn't added. Try again.|Die Kachel wurde nicht hinzugefügt. Versuche es noch einmal.|A csempe nem lett hozzáadva. Próbáld újra.
Dodaj pločicu|Add the tile|Kachel hinzufügen|Csempe hozzáadása
Godišnji odmor|Time off|Urlaub|Szabadság
Praznici i kako da ih spojiš|Holidays and how to join them|Feiertage und Brückentage|Ünnepek és hosszú hétvégék
Srbija|Serbia|Serbien|Szerbia
Hrvatska|Croatia|Kroatien|Horvátország
Slovenija|Slovenia|Slowenien|Szlovénia
Mađarska|Hungary|Ungarn|Magyarország
Nemačka|Germany|Deutschland|Németország
Austrija|Austria|Österreich|Ausztria
Druga zemlja|Another country|Anderes Land|Másik ország
Čije praznike da računam|Whose holidays should count|Welche Feiertage sollen zählen|Melyik ország ünnepei számítsanak
Dana odmora u godini|Days off per year|Urlaubstage pro Jahr|Szabadnapok száma egy évben
Saberi i dane koji su ostali od prošle godine.|Include days left over from last year.|Rechne auch Resttage vom letzten Jahr dazu.|Számítsd bele a tavalyról maradt napokat is.
Radim i subotom|I work on Saturdays too|Ich arbeite auch samstags|Szombaton is dolgozom
Novi odmor|New time off|Neuer Urlaub|Új szabadság
Od: {0}|From: {0}|Von: {0}|Ettől: {0}
Do: {0}|To: {0}|Bis: {0}|Eddig: {0}
Troši {0} odmora|Uses {0} of leave|Kostet {0} Urlaub|{0} szabadságot használ
Slobodno zaredom: {0}, {1}|Off in a row: {0}, {1}|Am Stück frei: {0}, {1}|Egymás után szabad: {0}, {1}
To je više nego što je ostalo.|That's more than you have left.|Das ist mehr, als noch übrig ist.|Ez több, mint amennyi maradt.
Ostalo za {0}. godinu|Left for {0}|Übrig für {0}|Maradt {0} évre
Iskorišćeno i zakazano: {0} od {1}|Used and booked: {0} of {1}|Genommen und geplant: {0} von {1}|Felhasznált és tervezett: {0} / {1}
Odmor traje do {0}.|Time off lasts until {0}.|Der Urlaub dauert bis {0}.|A szabadság eddig tart: {0}.
Do odmora: {0}|Until time off: {0}|Bis zum Urlaub: {0}|A szabadságig: {0}
Zakazano|Booked|Geplant|Tervezett
Spoji dane|Longer breaks|Brückentage|Hosszú hétvégék
Jedan dan|One day|Ein Tag|Egy nap
Dva ili tri|Two or three|Zwei oder drei|Kettő vagy három
Četiri ili pet|Four or five|Vier oder fünf|Négy vagy öt
{0} za {1}|{0} gives you {1}|{0} Urlaub, {1} frei|{0} helyett {1}
Uzmi|Take it|Nehmen|Kiveszem
Dani za ovu godinu su potrošeni.|This year's days are used up.|Die Tage für dieses Jahr sind aufgebraucht.|Az idei napok elfogytak.
Nema praznika koji se ovako spaja. Probaj sa više dana.|No holiday joins up this way. Try more days.|So lässt sich kein Feiertag verbinden. Probiere mehr Tage.|Így egyik ünnep sem köthető össze. Próbáld több nappal.
Neradni dani|Days off work|Freie Tage|Munkaszüneti napok
Svoj neradni dan|Your own day off|Eigener freier Tag|Saját szabadnap
Dodaj: slava 19. decembra|Add: company day 19 December|Neu: Betriebsfeier 19. Dezember|Új: céges nap december 19.
Napiši naziv i datum, na primer: slava 19. decembra.|Write a name and a date, for example: company day 19 December.|Schreibe Name und Datum, zum Beispiel: Betriebsfeier 19. Dezember.|Írj nevet és dátumot, például: céges nap december 19.
Neradni dan: {0}, {1}|Day off: {0}, {1}|Freier Tag: {0}, {1}|Szabadnap: {0}, {1}
Upiši praznike svoje zemlje, pa se računaju i oni.|Add your country's holidays so they count too.|Trage die Feiertage deines Landes ein, dann zählen sie mit.|Írd be az országod ünnepeit, hogy azok is számítsanak.
Praznici važe za celu zemlju. Pokrajinske, verske i dane svoje firme dodaj gore. Ostaje na telefonu.|Holidays are the nationwide ones. Add regional, religious and company days above. Stays on your phone.|Es gelten die bundesweiten Feiertage. Regionale, religiöse und betriebliche Tage trägst du oben ein. Bleibt auf dem Handy.|Az országos ünnepek szerepelnek. A regionális, vallási és céges napokat fent add hozzá. A telefonon marad.
Odmor: {0}|Time off: {0}|Urlaub: {0}|Szabadság: {0}
Odmor do {0}|Off until {0}|Urlaub bis {0}|Szabadság eddig: {0}
Odmor {0}|Time off {0}|Urlaub {0}|Szabadság {0}
Ostalo {0}|{0} left|Noch {0}|Még {0}
Odmora ostalo: {0}.|Time off left: {0}.|Resturlaub: {0}.|Maradt szabadság: {0}.
Sledeći odmor je {0}.|Your next time off starts {0}.|Dein nächster Urlaub beginnt am {0}.|A következő szabadság kezdete: {0}.
Nova godina|New Year|Neujahr|Újév
Božić|Christmas|Weihnachten|Karácsony
Drugi dan Božića|Second day of Christmas|Zweiter Weihnachtstag|Karácsony másnapja
Dan državnosti|Statehood Day|Tag der Staatlichkeit|Az államiság napja
Veliki petak|Good Friday|Karfreitag|Nagypéntek
Uskrs|Easter|Ostern|Húsvét
Uskršnji ponedeljak|Easter Monday|Ostermontag|Húsvéthétfő
Praznik rada|Labour Day|Tag der Arbeit|A munka ünnepe
Dan primirja|Armistice Day|Tag des Waffenstillstands|A fegyverszünet napja
Sveta tri kralja|Epiphany|Heilige Drei Könige|Vízkereszt
Telovo|Corpus Christi|Fronleichnam|Úrnapja
Dan antifašističke borbe|Anti-Fascist Struggle Day|Tag des antifaschistischen Kampfes|Az antifasiszta harc napja
Dan pobede|Victory Day|Tag des Sieges|A győzelem napja
Velika Gospa|Assumption Day|Mariä Himmelfahrt|Nagyboldogasszony
Svi sveti|All Saints' Day|Allerheiligen|Mindenszentek
Dan sećanja|Remembrance Day|Gedenktag|Emléknap
Prešernov dan|Prešeren Day|Prešeren-Tag|Prešeren-nap
Dan otpora|Day of Uprising|Tag des Widerstands|Az ellenállás napja
Dan reformacije|Reformation Day|Reformationstag|A reformáció napja
Dan samostalnosti|Independence Day|Tag der Unabhängigkeit|A függetlenség napja
Nacionalni praznik|National Day|Nationalfeiertag|Nemzeti ünnep
Drugi dan Duhova|Whit Monday|Pfingstmontag|Pünkösdhétfő
Badnje veče|Christmas Eve|Heiligabend|Szenteste
Spasovdan|Ascension Day|Christi Himmelfahrt|Mennybemenetel
Dan nemačkog jedinstva|German Unity Day|Tag der Deutschen Einheit|A német egység napja
Bezgrešno začeće|Immaculate Conception|Mariä Empfängnis|Szeplőtelen fogantatás
Broj uz ime je koliko ih dolazi.|The number next to a name is how many are coming.|Die Zahl neben dem Namen sagt, wie viele kommen.|A név melletti szám azt jelenti, hányan jönnek.
Dan: {0}|Day: {0}|Tag: {0}|Nap: {0}
Dodaj: Petrovići 4, Ana, Marko|Add: The Smiths 4, Anna, Mark|Neu: Familie Müller 4, Anna, Mark|Új: Kovács család 4, Anna, Márk
Dodaj: pozajmi stolice|Add: borrow chairs|Neu: Stühle ausleihen|Új: székeket kölcsönkérni
Dodaj: torta 5000|Add: cake 50|Neu: Torte 50|Új: torta 15000
Dodirni ime kad neko odgovori.|Tap a name when someone replies.|Tippe auf einen Namen, wenn jemand antwortet.|Koppints a névre, ha valaki válaszol.
Dolazi {0}|{0} coming|Zusagen: {0}|Jön: {0}
Gruba mera za ceo obrok odraslih. Ako ima više jela ili dece, treba manje.|A rough guide for a full adult meal. With more dishes or children you need less.|Grobe Menge für ein ganzes Essen für Erwachsene. Bei mehr Gerichten oder Kindern reicht weniger.|Durva becslés egy teljes felnőtt étkezéshez. Több fogásnál vagy gyerekeknél kevesebb is elég.
Kad neko potvrdi da dolazi, ovde piše koliko hrane treba.|Once someone says they're coming, you'll see how much food you need.|Sobald jemand zusagt, steht hier, wie viel Essen du brauchst.|Ha valaki visszaigazol, itt látod, mennyi étel kell.
Menja odgovor gosta|Changes the guest's reply|Ändert die Antwort des Gastes|Módosítja a vendég válaszát
Napiši šta i koliko, na primer: torta 5000.|Write what and how much, for example: cake 50.|Schreibe was und wie viel, zum Beispiel: Torte 50.|Írd be, mi és mennyi, például: torta 15000.
Nova proslava|New party|Neue Feier|Új ünnepség
Novi gosti|New guests|Neue Gäste|Új vendégek
Pozivam te: {0}, {1}. Javi mi da li dolaziš i koliko vas je.|You're invited: {0}, {1}. Let me know if you're coming and how many of you.|Du bist eingeladen: {0}, {1}. Sag mir Bescheid, ob du kommst und wie viele ihr seid.|Meghívlak: {0}, {1}. Írd meg, hogy jössz-e, és hányan lesztek.
Pošalji pozivnicu|Send an invitation|Einladung senden|Meghívó küldése
Pošalji pozivnice|Send invitations|Einladungen verschicken|Meghívók elküldése
Proslava|Party|Feier|Ünnepség
Rođendan, slava ili svadba: ko dolazi, šta kad treba da se uradi i koliko košta. Spisak poslova se sastavi sam.|A birthday, party or wedding: who's coming, what to do when, and what it costs. The to-do list writes itself.|Geburtstag, Feier oder Hochzeit: wer kommt, was wann zu tun ist und was es kostet. Die Aufgabenliste entsteht von selbst.|Születésnap, buli vagy esküvő: ki jön, mit mikor kell megcsinálni és mennyibe kerül. A teendőlista magától elkészül.
Trošak: {0}|Cost: {0}|Kosten: {0}|Költség: {0}
Upiši u obaveze|Add to to-dos|Zu Aufgaben hinzufügen|Hozzáadás a teendőkhöz
Već je vreme|It's already time|Es ist schon Zeit|Már itt az ideje
dolazi {0}|{0} coming|Zusagen: {0}|jön: {0}
nije plaćeno|not paid|nicht bezahlt|nincs kifizetve
ostalo poslova: {0}|to-dos left: {0}|offene Aufgaben: {0}|hátralévő teendő: {0}
plaćeno|paid|bezahlt|kifizetve
po osobi {0}|{0} per person|{0} pro Person|fejenként {0}
Čeka se: {0}|Waiting: {0}|Offen: {0}|Válaszra vár: {0}
Šta slaviš|What are you celebrating|Was feierst du|Mit ünnepelsz
Dodaj: izaberi pločice|Add: choose the tiles|Neu: Fliesen aussuchen|Új: csempét választani
Dodaj: renoviranje kupatila|Add: bathroom renovation|Neu: Bad renovieren|Új: fürdőszoba-felújítás
Mnogo toga je započeto. Lakše je kad se prvo nešto završi.|A lot has been started. It's easier to finish something first.|Vieles ist angefangen. Es ist leichter, erst etwas abzuschließen.|Sok minden elkezdődött. Könnyebb, ha előbb befejezel valamit.
Napiši naziv table, na primer: renoviranje kupatila.|Write a name for the board, for example: bathroom renovation.|Gib der Tafel einen Namen, zum Beispiel: Bad renovieren.|Adj nevet a táblának, például: fürdőszoba-felújítás.
Nova kartica|New card|Neue Karte|Új kártya
Nova tabla|New board|Neue Tafel|Új tábla
Obriši tablu|Delete board|Tafel löschen|Tábla törlése
Skloni gotovo|Clear done|Fertige entfernen|Készek eltüntetése
Sklonjeno: {0}|Cleared: {0}|Entfernt: {0}|Eltüntetve: {0}
Sve table|All boards|Alle Tafeln|Minden tábla
Tabla|Board|Tafel|Tábla
U obaveze|To to-dos|Zu Aufgaben|Teendőkhöz
Za veći posao sa mnogo sitnih stvari. Svaka prelazi iz kolone Čeka u Radi se, pa u Gotovo.|For bigger work with many small parts. Each one moves from Waiting to Doing, then to Done.|Für größere Vorhaben mit vielen kleinen Teilen. Jedes wandert von Offen zu In Arbeit und dann zu Fertig.|Nagyobb munkához, sok apró résszel. Mindegyik a Várból a Folyamatba, majd a Készbe kerül.
Gosti, troškovi i šta kad treba|Guests, costs and what to do when|Gäste, Kosten und was wann zu tun ist|Vendégek, költségek és teendők
Čeka, radi se, gotovo|Waiting, doing, done|Offen, in Arbeit, fertig|Vár, folyamatban, kész
Čeka|Waiting|Offen|Vár
Radi se|Doing|In Arbeit|Folyamatban
Gotovo#kolona|Done|Fertig|Kész
{0}, radi se {1}|{0}, doing {1}|{0}, in Arbeit: {1}|{0}, folyamatban: {1}
Čeka se|Waiting|Noch offen|Válaszra vár
Dolazi|Coming|Kommt|Jön
Ne dolazi|Not coming|Kommt nicht|Nem jön
Gosti|Guests|Gäste|Vendégek
Koliko hrane|How much food|Wie viel Essen|Mennyi étel
Rođendan|Birthday|Geburtstag|Születésnap
Dečiji rođendan|Child's birthday|Kindergeburtstag|Gyerekszülinap
Slava|Slava|Slava|Szláva
Svadba|Wedding|Hochzeit|Esküvő
Krštenje|Christening|Taufe|Keresztelő
Žurka|House party|Party|Házibuli
Naruči tortu|Order the cake|Torte bestellen|Tortát rendelni
Kupi piće|Buy drinks|Getränke kaufen|Italt venni
Kupi hranu|Buy food|Essen kaufen|Ételt venni
Napuni telefon za slike|Charge your phone for photos|Handy für Fotos laden|Telefont feltölteni a fotókhoz
Izaberi mesto|Choose a place|Ort aussuchen|Helyszínt választani
Pozovi goste|Invite the guests|Gäste einladen|Vendégeket meghívni
Pitaj ko dolazi|Ask who's coming|Fragen, wer kommt|Megkérdezni, ki jön
Rezerviši igraonicu|Book the play area|Spielhalle reservieren|Játszóházat foglalni
Pitaj za alergije|Ask about allergies|Nach Allergien fragen|Allergiákról kérdezni
Kupi balone i svećice|Buy balloons and candles|Ballons und Kerzen kaufen|Lufit és gyertyát venni
Spremi pakete za decu|Prepare party bags|Tütchen für die Kinder packen|Ajándékcsomagokat készíteni
Kupi grickalice i sokove|Buy snacks and juice|Snacks und Saft kaufen|Rágcsát és üdítőt venni
Naruči kolač i žito|Order the slava bread and wheat|Slava-Brot und Weizen bestellen|Szlávakalácsot és búzát rendelni
Dogovori se sa sveštenikom|Arrange it with the priest|Mit dem Priester absprechen|Egyeztetni a pappal
Kupi sveću i vino|Buy the candle and wine|Kerze und Wein kaufen|Gyertyát és bort venni
Napravi kolače|Bake the cookies|Kuchen backen|Süteményt sütni
Spremi sto|Set the table|Tisch decken|Megteríteni
Rezerviši salu|Book the venue|Saal reservieren|Termet foglalni
Nađi muziku|Find the music|Musik finden|Zenét keresni
Nađi fotografa|Find a photographer|Fotografen finden|Fotóst keresni
Izaberi odeću|Choose the outfits|Kleidung aussuchen|Ruhát választani
Zakaži venčanje|Book the ceremony|Trauung anmelden|Szertartást foglalni
Napravi raspored sedenja|Make the seating plan|Sitzplan machen|Ülésrendet készíteni
Potvrdi sve dogovore|Confirm all bookings|Alle Absprachen bestätigen|Minden foglalást megerősíteni
Zakaži u crkvi|Book the church|Termin in der Kirche machen|Időpontot kérni a templomban
Dogovori se sa kumom|Talk to the godparent|Mit dem Paten absprechen|Egyeztetni a keresztszülővel
Kupi odeću za krštenje|Buy the christening outfit|Taufkleidung kaufen|Keresztelőruhát venni
Pozovi društvo|Invite your friends|Freunde einladen|Barátokat meghívni
Napravi listu pesama|Make a playlist|Playlist erstellen|Lejátszási listát készíteni
Kupi grickalice|Buy snacks|Snacks kaufen|Rágcsát venni
Javi komšijama|Tell the neighbors|Nachbarn Bescheid sagen|Szólni a szomszédoknak
Spremi led|Get ice ready|Eis bereitstellen|Jeget készíteni
Meso|Meat|Fleisch|Hús
Salata|Salad|Salat|Saláta
Hleb|Bread|Brot|Kenyér
Torta i kolači|Cake and sweets|Torte und Kuchen|Torta és sütemény
Voda i sokovi|Water and soft drinks|Wasser und Säfte|Víz és üdítő
Ako čitač ne vidi kod, pojačaj svetlo ekrana ili pokaži broj.|If the scanner cannot see the code, turn up the brightness or show the number.|Wenn der Scanner den Code nicht erkennt, mach den Bildschirm heller oder zeig die Nummer.|Ha az olvasó nem látja a kódot, növeld a fényerőt, vagy mutasd meg a számot.
Apoteka kod kuće|Corner pharmacy|Apotheke um die Ecke|Sarki gyógyszertár
Boja {0}|Color {0}|Farbe {0}|{0}. szín
Broj ispod barkoda|Number under the barcode|Nummer unter dem Strichcode|Szám a vonalkód alatt
Dodaj karticu|Add a card|Karte hinzufügen|Kártya hozzáadása
Izmeni karticu|Edit card|Karte bearbeiten|Kártya szerkesztése
Kako izgleda kod|What the code looks like|So sieht der Code aus|Így néz ki a kód
Klub kartice|Loyalty cards|Kundenkarten|Hűségkártyák
Linije|Lines|Striche|Vonalak
Nova kartica#klub|New card|Neue Karte|Új kártya
Ovo ne može u linije. Probaj kvadrat.|This does not fit into lines. Try the square.|Das geht nicht als Striche. Versuch das Quadrat.|Ez nem fér vonalakba. Próbáld a négyzetet.
Poslednja cifra se ne slaže sa ostalima. Proveri da li je broj dobro prepisan.|The last digit does not match the others. Check that you copied the number correctly.|Die letzte Ziffer passt nicht zu den anderen. Prüfe, ob die Nummer richtig abgeschrieben ist.|Az utolsó számjegy nem illik a többihez. Ellenőrizd, hogy jól másoltad-e le.
Prepiši broj sa kartice i barkod je u telefonu. Na kasi samo otvori karticu.|Copy the number from the card and the barcode is on your phone. At the checkout just open the card.|Schreib die Nummer von der Karte ab, dann ist der Strichcode im Handy. An der Kasse öffnest du nur die Karte.|Másold le a kártya számát, és a vonalkód már a telefonodon van. A kasszánál csak nyisd meg a kártyát.
Prodavnica|Store|Geschäft|Üzlet
Samo za kartice popusta. Broj bankovne kartice ne upisuj ovde.|For loyalty cards only. Do not enter a bank card number here.|Nur für Kundenkarten. Trag hier keine Bankkartennummer ein.|Csak hűségkártyákhoz. Bankkártyaszámot ne írj ide.
Uporedi sa karticom. Linije treba da budu iste, a prvi put ponesi i nju.|Compare it with the card. The lines should match, and take the card along the first time.|Vergleich es mit der Karte. Die Striche sollten gleich sein, und nimm sie beim ersten Mal mit.|Hasonlítsd össze a kártyával. A vonalaknak egyezniük kell, és elsőre vidd magaddal a kártyát is.
Ime mreže|Network name|Name des Netzwerks|Hálózat neve
Kod se crta na telefonu i ne ide na internet.|The code is drawn on your phone and does not go online.|Der Code entsteht auf deinem Handy und geht nicht ins Internet.|A kód a telefonodon készül, és nem kerül fel az internetre.
Lozinka mreže|Network password|Passwort des Netzwerks|Hálózat jelszava
Lozinka za Wi-Fi ima bar 8 znakova.|A Wi-Fi password has at least 8 characters.|Ein WLAN-Passwort hat mindestens 8 Zeichen.|A wifi jelszó legalább 8 karakter.
Ovo je predugačko za jedan kod.|This is too long for one code.|Das ist zu lang für einen Code.|Ez túl hosszú egy kódhoz.
QR kod|QR code|QR-Code|QR-kód
Barkod|Barcode|Strichcode|Vonalkód
Sačuvaj za kasnije|Save for later|Für später speichern|Mentés későbbre
Sačuvani kodovi|Saved codes|Gespeicherte Codes|Mentett kódok
Telefon#broj|Phone|Telefonnummer|Telefonszám
Veza ili tekst|Link or text|Link oder Text|Link vagy szöveg
Kontakt|Contact|Kontakt|Névjegy
Wi-Fi|Wi-Fi|WLAN|Wifi
Gost uperi kameru u kod i telefon ponudi da se poveže.|A guest points the camera at the code and the phone offers to connect.|Der Gast richtet die Kamera auf den Code, und das Handy bietet die Verbindung an.|A vendég ráirányítja a kamerát a kódra, és a telefon felajánlja a csatlakozást.
Ko skenira, dobija ime i broj spremne za imenik.|Whoever scans it gets the name and number ready for their contacts.|Wer scannt, bekommt Name und Nummer fertig für die Kontakte.|Aki beolvassa, a nevet és a számot rögtön elmentheti.
Veza se otvara kad se skenira, a tekst se prikaže.|A link opens when scanned, and text is shown.|Ein Link öffnet sich beim Scannen, Text wird angezeigt.|A link beolvasáskor megnyílik, a szöveg megjelenik.
Kartice popusta, spremne za kasu|Discount cards, ready for the checkout|Rabattkarten, bereit für die Kasse|Kedvezménykártyák, készen a kasszához
Wi-Fi za goste, kontakt ili veza|Wi-Fi for guests, a contact or a link|WLAN für Gäste, Kontakt oder Link|Wifi vendégeknek, névjegy vagy link
barkod, popust, lojalnost, kartice popusta, novčanik|barcode, discount, loyalty, store card, wallet|strichcode, rabatt, treuekarte, payback, geldbörse|vonalkód, kedvezmény, pontgyűjtő, pénztárca
wifi, lozinka, kod, barkod, kontakt|wifi, password, code, barcode, contact|wlan, wifi, passwort, code, kontakt|wifi, jelszó, kód, névjegy
{0}: dodato {1}.|{0}: added {1}.|{0}: {1} hinzugefügt.|{0}: hozzáadva: {1}.
{0}: čeka se odgovor od: {1}.|{0}: still waiting to hear from: {1}.|{0}: Es fehlt noch die Antwort von: {1}.|{0}: még nem válaszolt: {1}.
{0}: svi su odgovorili.|{0}: everyone has replied.|{0}: Alle haben geantwortet.|{0}: mindenki válaszolt.
{0}: dolazi {1}, čeka se {2}.|{0}: coming {1}, waiting for {2}.|{0}: Zusagen: {1}, offen: {2}.|{0}: jön: {1}, válaszra vár: {2}.
radi se {0}|in progress: {0}|in Arbeit: {0}|folyamatban: {0}
ništa nije započeto|nothing has been started|noch nichts begonnen|még semmi sincs elkezdve
Kvadrat#kod|Square|Quadrat|Négyzet
Brojila|Meters|Zähler|Mérőórák
Cena za 1 {0}|Price for 1 {0}|Preis für 1 {0}|1 {0} ára
Dodaj brojilo|Add a meter|Zähler hinzufügen|Mérőóra hozzáadása
Iznos je okviran, bez taksi i fiksnih stavki sa računa. Ostaje na telefonu.|The amount is a rough figure, without taxes and fixed charges from the bill. It stays on your phone.|Der Betrag ist ein grober Wert, ohne Abgaben und feste Posten der Rechnung. Er bleibt auf deinem Handy.|Az összeg hozzávetőleges, adók és alapdíjak nélkül. A telefonodon marad.
Manje je od prethodnog stanja, {0}.|This is less than the previous reading, {0}.|Das ist weniger als der letzte Stand, {0}.|Ez kevesebb, mint az előző állás, {0}.
Mesečno, po poslednjem stanju|Per month, from the latest reading|Pro Monat, nach dem letzten Stand|Havonta, a legutóbbi állás szerint
Ne mora, piše na računu|Optional, it is on the bill|Optional, steht auf der Rechnung|Nem kötelező, a számlán megtalálod
Nema stanja|No readings yet|Noch kein Stand|Még nincs állás
Obriši brojilo|Delete meter|Zähler löschen|Mérőóra törlése
Oko {0} mesečno|About {0} a month|Etwa {0} im Monat|Havonta kb. {0}
Podseti svakog meseca|Remind me every month|Jeden Monat erinnern|Emlékeztess havonta
Stanja|Readings|Stände|Állások
Upiši brojke koje sada pišu na brojilu.|Enter the digits the meter shows now.|Trag die Ziffern ein, die der Zähler jetzt zeigt.|Írd be a mérőóra mostani állását.
Upiši brojke sa brojila|Enter the digits on the meter|Zählerstand eintragen|Írd be a mérőóra állását
Upiši samo brojke, na primer: 12345.|Enter digits only, for example: 12345.|Trag nur Ziffern ein, zum Beispiel: 12345.|Csak számokat írj, például: 12345.
Upiši stanje jednom mesečno i vidi koliko se stvarno troši, pre nego što stigne račun.|Enter the reading once a month and see how much is really used, before the bill arrives.|Trag den Stand einmal im Monat ein und sieh den echten Verbrauch, bevor die Rechnung kommt.|Írd be havonta egyszer az állást, és lásd a valódi fogyasztást, még a számla előtt.
Upiši stanje opet za koju nedelju, pa se vidi potrošnja.|Enter the reading again in a few weeks to see the usage.|Trag den Stand in ein paar Wochen noch einmal ein, dann siehst du den Verbrauch.|Pár hét múlva írd be újra az állást, és látszik a fogyasztás.
Upiši stanje: {0}|Read the meter: {0}|Zählerstand eintragen: {0}|Mérőóra leolvasása: {0}
Upiši: {0} ili više|Enter: {0} or more|Eintragen: {0} oder mehr|Írd be: {0} vagy több
upisano danas|entered today|heute eingetragen|ma beírva
upisano pre {0}|entered {0} ago|vor {0} eingetragen|{0} óta beírva
{0} {1} mesečno|{0} {1} a month|{0} {1} im Monat|havonta {0} {1}
{0}% manje nego ranije|{0}% less than before|{0}% weniger als davor|{0}%-kal kevesebb, mint korábban
{0}% više nego ranije|{0}% more than before|{0}% mehr als davor|{0}%-kal több, mint korábban
Struja|Electricity|Strom|Áram
Struja, viša tarifa|Electricity, day rate|Strom, Hochtarif|Áram, nappali
Struja, niža tarifa|Electricity, night rate|Strom, Niedertarif|Áram, éjszakai
Topla voda|Hot water|Warmwasser|Meleg víz
Gas|Gas|Gas|Gáz
Grejanje|Heating|Heizung|Fűtés
Dan u mesecu kad stiže|Day of the month it arrives|Tag im Monat, an dem es kommt|A hónap melyik napján érkezik
Danas je otišlo više za|Over today's share by|Heute zu viel ausgegeben|Ma ennyivel több ment el
Danas još možeš|You can still spend today|Heute kannst du noch ausgeben|Ma még elkölthetsz
Do plate|Until payday|Bis zum Gehalt|Fizetésig
Do plate nedostaje|Short until payday|Bis zum Gehalt fehlen|Fizetésig hiányzik
Imaš od {0}|What you had on {0}|Dein Stand vom {0}|Ennyid volt: {0}
Kad se iznos ne slaže sa novčanikom, upiši koliko stvarno imaš.|If the amount does not match your wallet, enter what you really have.|Wenn der Betrag nicht zum Geldbeutel passt, trag ein, was du wirklich hast.|Ha az összeg nem egyezik a tárcáddal, írd be, mennyid van valójában.
Kako je izračunato|How it is calculated|So wird gerechnet|Így számoltuk
Koliko sada imaš|What you have now|Was du jetzt hast|Mennyid van most
Na stranu|Put aside|Zur Seite gelegt|Félretéve
Na stranu ide manje od cele plate.|Put aside less than the whole pay.|Leg weniger als das ganze Gehalt zur Seite.|Kevesebbet tegyél félre a teljes fizetésnél.
Odmah na stranu, za štednju|Put aside right away, for savings|Gleich zur Seite, zum Sparen|Rögtön félre, megtakarításra
Ostaje do plate|Left until payday|Bleibt bis zum Gehalt|Marad fizetésig
Ostaje na telefonu. Ne ide na server ni AI-ju.|It stays on your phone. It does not go to the server or to an AI.|Bleibt auf deinem Handy. Geht weder an den Server noch an eine KI.|A telefonodon marad. Nem kerül a szerverre, sem AI-hoz.
Plata|Pay|Gehalt|Fizetés
Plata ili drugi prihod|Pay or other income|Gehalt oder anderes Einkommen|Fizetés vagy más bevétel
Plata stiže {0}, za {1}.|Payday is {0}, in {1}.|Das Gehalt kommt am {0}, in {1}.|A fizetés {0} érkezik, {1} múlva.
Računa se od ovog iznosa do sledeće plate.|Counting from this amount until the next payday.|Ab jetzt zählt dieser Betrag bis zum nächsten Gehalt.|Innen számolunk a következő fizetésig.
Računa se samo ono što je u {0}. Ostale valute nisu uračunate.|Only amounts in {0} are counted. Other currencies are left out.|Gezählt wird nur, was in {0} ist. Andere Währungen fehlen.|Csak a(z) {0} összegek számítanak. Más pénznemek kimaradnak.
U proseku {0} na dan.|That is {0} a day on average.|Im Schnitt {0} pro Tag.|Átlagosan napi {0}.
Upiši dan od 1 do 31.|Enter a day from 1 to 31.|Trag einen Tag von 1 bis 31 ein.|Írj be egy napot 1 és 31 között.
Upiši kolika je plata.|Enter how much you are paid.|Trag ein, wie hoch das Gehalt ist.|Írd be, mennyi a fizetésed.
Upiši platu i dan kad stiže. Svaki dan vidiš koliko možeš da potrošiš, a da računi budu plaćeni.|Enter your pay and the day it arrives. Every day you see how much you can spend with the bills still covered.|Trag dein Gehalt und den Tag ein, an dem es kommt. Jeden Tag siehst du, wie viel du ausgeben kannst, ohne dass Rechnungen offen bleiben.|Írd be a fizetésed és a napját. Minden nap látod, mennyit költhetsz úgy, hogy a számlákra is jusson.
Upiši samo iznos, na primer: 35000.|Enter the amount only, for example: 35000.|Trag nur den Betrag ein, zum Beispiel: 35000.|Csak az összeget írd be, például: 35000.
Upiši: 35000|Enter: 35000|Eintragen: 35000|Írd be: 35000
kasni, rok je bio {0}|overdue, it was due {0}|überfällig seit {0}|késik, a határidő {0} volt
Koliko danas smeš da potrošiš|How much you can spend today|Wie viel du heute ausgeben kannst|Mennyit költhetsz ma
Struja, voda i gas po mesecu|Electricity, water and gas per month|Strom, Wasser und Gas pro Monat|Áram, víz és gáz havonta
budžet, plata, prihod, koliko smem da potrošim, novac|budget, salary, income, safe to spend, money|budget, gehalt, lohn, einkommen, geld|költségvetés, fizetés, bevétel, pénz
struja, voda, gas, grejanje, potrošnja, strujomer, vodomer|electricity, water, gas, heating, usage, meter|strom, wasser, gas, heizung, verbrauch, zählerstand|áram, víz, gáz, fűtés, fogyasztás
nedostaje do plate|short until payday|fehlt bis zum Gehalt|hiányzik fizetésig
danas još {0}|{0} left today|heute noch {0}|ma még {0}
Do plate nedostaje {0}.|You are {0} short until payday.|Bis zum Gehalt fehlen {0}.|Fizetésig hiányzik {0}.
Danas je otišlo {0} više od današnjeg dela.|Today you spent {0} more than today's share.|Heute hast du {0} mehr als den heutigen Anteil ausgegeben.|Ma {0} összeggel többet költöttél a mai résznél.
Danas još možeš {0}.|You can still spend {0} today.|Heute kannst du noch {0} ausgeben.|Ma még {0} elkölthető.
Do plate, {0}, ostaje {1}.|Until payday, {0}, you have {1} left.|Bis zum Gehalt am {0} bleiben {1}.|Fizetésig, {0}, marad {1}.

Obično kupuješ|You usually buy|Das kaufst du oft|Ezt szoktad venni
Po policama|By aisle|Nach Regalen|Polcok szerint
Pekara|Bakery|Backwaren|Pékáru
Meso i riba|Meat and fish|Fleisch und Fisch|Hús és hal
Mleko i jaja|Dairy and eggs|Milch und Eier|Tejtermék és tojás
Ostava#polica|Pantry|Vorrat|Kamra
Slatko i grickalice|Sweets and snacks|Süßes und Snacks|Édesség és nasi
Piće|Drinks|Getränke|Italok
Zamrznuto|Frozen|Tiefkühl|Fagyasztott
Kućna hemija|Household|Haushalt|Háztartás
Nega|Personal care|Pflege|Ápolás
Beba i ljubimci|Baby and pets|Baby und Haustiere|Baba és kisállat
Ostalo#polica|Other|Sonstiges|Egyéb
Probaj danas|Try today|Heute ausprobieren|Próbáld ki ma
Plata: {0}|Payday: {0}|Gehalt: {0}|Fizetés: {0}
Dodirni i upiši platu.|Tap and enter your pay.|Tippen und Gehalt eintragen.|Koppints, és írd be a fizetésed.
Nedostaje|You are short|Es fehlen|Hiányzik
Previše danas|Too much today|Heute zu viel|Ma túl sok
Danas još|Today you have|Heute noch|Ma még
Cilj na nedelju|Weekly goal|Ziel pro Woche|Heti cél
Danas ukupno|Total today|Heute gesamt|Ma összesen
Danas ukupno: {0}|Total today: {0}|Heute gesamt: {0}|Ma összesen: {0}
Gde ide vreme|Where time goes|Wohin die Zeit geht|Hová megy az idő
Kreni {0}|Start {0}|{0} starten|{0} indítása
Merenje ide i kad je aplikacija zatvorena. Sve ostaje na telefonu.|The clock keeps running when the app is closed. Everything stays on your phone.|Die Zeit läuft auch bei geschlossener App weiter. Alles bleibt auf deinem Handy.|Az óra zárt alkalmazásnál is jár. Minden a telefonodon marad.
Na primer: nemački|For example: German|Zum Beispiel: Spanisch|Például: német
Ništa se ne meri|Nothing is being tracked|Nichts wird gemessen|Most semmit sem mérsz
Obriši sve ovo|Delete all of this|Alles davon löschen|Mindennek a törlése
Otvori {0}|Open {0}|{0} öffnen|{0} megnyitása
Ove nedelje|This week|Diese Woche|Ezen a héten
Prethodna nedelja|Previous week|Vorige Woche|Előző hét
Te nedelje nema ničega.|Nothing that week.|In dieser Woche ist nichts.|Azon a héten nincs semmi.
To već postoji.|That already exists.|Das gibt es schon.|Ez már létezik.
Upisano vreme|Logged time|Erfasste Zeit|Rögzített idő
Upiši od kad do kad, na primer: juče 14-15:30.|Write from when to when, for example: yesterday 14-15:30.|Schreib von wann bis wann, zum Beispiel: gestern 14-15:30.|Írd be, mettől meddig, például: tegnap 14-15:30.
Upiši ručno|Add by hand|Von Hand eintragen|Kézi beírás
Zaustavi|Stop|Stopp|Leállítás
Zaustavi {0}|Stop {0}|{0} stoppen|{0} leállítása
juče 14-15:30|yesterday 14-15:30|gestern 14-15:30|tegnap 14-15:30
{0} od {1} h ove nedelje|{0} of {1} h this week|{0} von {1} h diese Woche|{0} / {1} óra ezen a héten
{0} ove nedelje|{0} this week|{0} diese Woche|{0} ezen a héten
Ove nedelje {0}|This week {0}|Diese Woche {0}|Ezen a héten {0}
Šta još meriš|What else to track|Was misst du noch|Mit mérsz még
90 dana|90 days|90 Tage|90 nap
Crtež od {0} merenja|Chart of {0} entries|Diagramm mit {0} Messungen|Grafikon {0} mérésből
Dnevni broj skače zbog vode i hrane. Posle nekoliko merenja linija pokazuje šta se stvarno menja.|The daily number jumps because of water and food. After a few entries the line shows what is really changing.|Die tägliche Zahl schwankt durch Wasser und Essen. Nach ein paar Messungen zeigt die Linie, was sich wirklich ändert.|A napi szám a víz és az étel miatt ugrál. Néhány mérés után a vonal megmutatja, mi változik valójában.
Kretanje|Trend|Trend|Trend
Obrisano: {0} {1}|Deleted: {0} {1}|Gelöscht: {0} {1}|Törölve: {0} {1}
Obriši {0} {1}, {2}|Delete {0} {1}, {2}|{0} {1}, {2} löschen|{0} {1}, {2} törlése
Ostaje na telefonu. Ne ide na server ni AI-ju. Može i lb ili in, pretvara se samo.|Stays on your phone. It never goes to a server or AI. lb and in work too and are converted for you.|Bleibt auf deinem Handy. Geht nie an einen Server oder eine KI. Auch lb und in gehen und werden umgerechnet.|A telefonodon marad. Nem megy szerverre, sem AI-hoz. Az lb és az in is jó, magától átváltja.
Poslednje merenje: {0} {1}, {2}|Last entry: {0} {1}, {2}|Letzte Messung: {0} {1}, {2}|Utolsó mérés: {0} {1}, {2}
Težina i obimi|Weight and size|Gewicht und Maße|Súly és méretek
Upiši broj u centimetrima, na primer 84.|Enter a number in centimetres, for example 84.|Gib eine Zahl in Zentimetern ein, zum Beispiel 84.|Írj be egy számot centiméterben, például 84.
Upiši broj u kilogramima, na primer 72,4.|Enter a number in kilograms, for example 72.4.|Gib eine Zahl in Kilogramm ein, zum Beispiel 72,4.|Írj be egy számot kilogrammban, például 72,4.
Da li je zaustavljanje zaboravljeno?|Did you forget to stop it?|Hast du das Stoppen vergessen?|Elfelejtetted leállítani?
Kretanje, a ne dnevni skokovi|The trend, not daily jumps|Der Trend, nicht das tägliche Auf und Ab|A trend, nem a napi ugrálás
Meri se: {0}|Tracking: {0}|Läuft: {0}|Mérés: {0}
Pokreni i vidi koliko na šta ide|Tap start and see what takes how long|Starten und sehen, was wie lange dauert|Indítsd el, és lásd, mi mennyi időt visz
Merenje je zaustavljeno|Tracking stopped|Messung gestoppt|A mérés leállt
Hobi|Hobby|Hobby|Hobbi
Kuća|Home|Haushalt|Otthon
Vežbanje|Exercise|Sport|Edzés
Butina|Thigh|Oberschenkel|Comb
Kukovi|Hips|Hüfte|Csípő
Nadlaktica|Upper arm|Oberarm|Felkar
Struk|Waist|Taille|Derék
{0}: danas {1}.|{0}: {1} today.|{0}: heute {1}.|{0}: ma {1}.
{0}: ove nedelje {1}.|{0}: {1} this week.|{0}: diese Woche {1}.|{0}: ezen a héten {1}.
{0}: prošle nedelje {1}.|{0}: {1} last week.|{0}: letzte Woche {1}.|{0}: múlt héten {1}.
Težina: {0} kg, {1}.|Weight: {0} kg, {1}.|Gewicht: {0} kg, {1}.|Súly: {0} kg, {1}.
Za 30 dana: {0} kg.|Over 30 days: {0} kg.|In 30 Tagen: {0} kg.|30 nap alatt: {0} kg.
Više odjednom|Select several|Mehrere auf einmal|Többet egyszerre
Označi, pa pomeri, složi u listu ili završi|Pick some, then move, list or finish them|Auswählen, dann verschieben, einsortieren oder abhaken|Jelöld ki, aztán tedd át, listázd vagy fejezd be
Jednog dana|Someday|Irgendwann|Egyszer majd
Ideje i planovi bez datuma|Ideas and plans without a date|Ideen und Pläne ohne Datum|Ötletek és tervek dátum nélkül
Izabrano: {0}|Selected: {0}|Ausgewählt: {0}|Kijelölve: {0}
Nova lista|New list|Neue Liste|Új lista
Na primer: posao|For example: work|Zum Beispiel: Arbeit|Például: munka
U listu|To a list|In eine Liste|Listába
Poništi izbor|Clear selection|Auswahl aufheben|Kijelölés törlése
Izaberi sve|Select all|Alle auswählen|Összes kijelölése
Ovde nema ničega.|Nothing here.|Hier ist nichts.|Itt nincs semmi.
Nema otvorenih obaveza.|No open to-dos.|Keine offenen Aufgaben.|Nincs nyitott teendő.
Obaveze koje se ponavljaju imaju svoj raspored, pa ih nema ovde.|Repeating to-dos have their own schedule, so they are not here.|Wiederkehrende Aufgaben haben ihren eigenen Plan und fehlen deshalb hier.|Az ismétlődő teendőknek saját rendjük van, ezért nincsenek itt.
Šta bi jednog dana|What would you like someday|Was möchtest du irgendwann|Mit szeretnél egyszer
Na primer: naučiti gitaru|For example: learn the guitar|Zum Beispiel: Gitarre lernen|Például: gitározni tanulni
Ovde idu stvari koje hoćeš, ali ne znaš kad. Ne podsećaju i ne kasne. Kad dođe vreme, daj im dan.|Things you want to do but don't know when go here. They never remind you and are never late. When the time comes, give them a day.|Hierher kommt, was du möchtest, aber noch ohne Termin. Nichts erinnert dich, nichts ist überfällig. Wenn es passt, gib ihm einen Tag.|Ide kerül, amit szeretnél, de nem tudod, mikor. Nem emlékeztet és nem jár le. Ha eljött az ideje, adj neki napot.
I asistentu možeš da kažeš: jednog dana naučiti gitaru.|You can also tell the assistant: someday learn the guitar.|Du kannst auch dem Assistenten sagen: irgendwann Gitarre lernen.|Az asszisztensnek is mondhatod: egyszer gitározni tanulni.
Jednog dana: {0}.|Someday: {0}.|Irgendwann: {0}.|Egyszer majd: {0}.
Kopirano: {0}|Copied: {0}|Kopiert: {0}|Másolva: {0}
Fajl je sačuvan.|The file is saved.|Die Datei ist gespeichert.|A fájl mentve.
Fajl nije sačuvan. Pokušaj ponovo.|The file was not saved. Try again.|Die Datei wurde nicht gespeichert. Versuch es noch einmal.|A fájl nem lett mentve. Próbáld újra.
Fajl nije zaključan. Čuvaj ga kao i druga lična dokumenta. Za prelazak na nov telefon koristi rezervnu kopiju u podešavanjima.|The file is not locked. Keep it as safe as other personal documents. To move to a new phone, use the backup in settings.|Die Datei ist nicht verschlüsselt. Bewahre sie auf wie andere persönliche Dokumente. Für den Wechsel auf ein neues Handy nimm die Sicherung in den Einstellungen.|A fájl nincs zárolva. Őrizd úgy, mint a többi személyes iratot. Új telefonra a beállításokban lévő biztonsági mentéssel költözz.
Izvoz|Export|Export|Exportálás
Još nema šta da se izveze.|Nothing to export yet.|Noch gibt es nichts zu exportieren.|Még nincs mit exportálni.
Sačuvaj: {0}|Save: {0}|Speichern: {0}|Mentés: {0}
Tvoji podaci su tvoji. Tabele otvara Excel ili Google Sheets, a obaveze može da primi svaki kalendar.|Your data is yours. Excel or Google Sheets open the tables, and any calendar can take the to-dos.|Deine Daten gehören dir. Excel oder Google Sheets öffnen die Tabellen, und jeder Kalender nimmt die Aufgaben an.|Az adataid a tieid. A táblázatokat az Excel vagy a Google Sheets nyitja meg, a teendőket bármelyik naptár átveszi.
stavki: {0}|items: {0}|Einträge: {0}|tételek: {0}
Detalji|Details|Details|Részletek
Detalji: adresa, broj, šta poneti|Details: address, number, what to bring|Details: Adresse, Nummer, was mitnehmen|Részletek: cím, szám, mit vigyél
Napravi kopiju|Make a copy|Kopie erstellen|Másolat készítése
Nema aplikacije koja ovo otvara.|No app can open this.|Keine App kann das öffnen.|Nincs alkalmazás, amely ezt megnyitja.
Piši na {0}|Email {0}|Mail an {0}|Írj ide: {0}
Pozovi {0}|Call {0}|{0} anrufen|{0} hívása
Excel, kalendar ili običan tekst|Excel, calendar or plain text|Excel, Kalender oder einfacher Text|Excel, naptár vagy sima szöveg
Do|To|Bis|Eddig
Od|From|Von|Ettől
Liste|Lists|Listen|Listák
Obaveze za kalendar|To-dos for a calendar|Aufgaben für den Kalender|Teendők a naptárba
Obaveze#izvoz|To-dos|Aufgaben|Teendők
Pauza, minuti|Break, minutes|Pause, Minuten|Szünet, perc
Sledeći rok|Next due|Nächster Termin|Következő határidő
Vrednost|Value|Wert|Érték
Advent|Advent|Advent|Advent
Andrejevdan|Saint Andrew|Andreastag|Szent András napja
Aranđelovdan|Saint Michael the Archangel|Erzengel Michael|Szent Mihály arkangyal
Badnjak|Christmas Eve|Heiligabend|Szenteste
Badnji dan|Christmas Eve|Heiligabend|Szenteste
Bela nedelja|Cheese week|Butterwoche|Vajhagyó hét
Bele poklade|Cheesefare Sunday|Sonntag der Butterwoche|Vajhagyó vasárnap
Bez mesa|No meat|Ohne Fleisch|Hús nélkül
Blaga Marija|Mary Magdalene|Maria Magdalena|Mária Magdolna
Blagovest|Annunciation|Mariä Verkündigung|Gyümölcsoltó Boldogasszony
Blagovesti|Annunciation|Mariä Verkündigung|Örömhírvétel
Bogojavljenje|Theophany|Theophanie|Vízkereszt
Božićni post|Nativity fast|Weihnachtsfasten|Karácsonyi böjt
Car Konstantin i carica Jelena|Saints Constantine and Helena|Konstantin und Helena|Szent Konstantin és Ilona
Crkveni kalendar|Church calendar|Kirchenkalender|Egyházi naptár
Cveti|Palm Sunday|Palmsonntag|Virágvasárnap
Cvetnica|Palm Sunday|Palmsonntag|Virágvasárnap
Detinjci|Children's Day (Detinjci)|Detinjci (Kindertag)|Detinjci (gyermekek napja)
Dodaj ({0})|Add ({0})|Hinzufügen ({0})|Hozzáadás ({0})
Dodato datuma: {0}|Dates added: {0}|Daten hinzugefügt: {0}|Hozzáadott dátumok: {0}
Dozvoljena je riba.|Fish is allowed.|Fisch ist erlaubt.|Hal megengedett.
Prva nedelja Adventa|First Sunday of Advent|Erster Advent|Advent első vasárnapja
Druga nedelja Adventa|Second Sunday of Advent|Zweiter Advent|Advent második vasárnapja
Treća nedelja Adventa|Third Sunday of Advent|Dritter Advent|Advent harmadik vasárnapja
Četvrta nedelja Adventa|Fourth Sunday of Advent|Vierter Advent|Advent negyedik vasárnapja
Duhovi|Pentecost|Pfingsten|Pünkösd
Duhovski ponedeljak|Pentecost Monday|Pfingstmontag|Pünkösdhétfő
Duhovski utorak|Pentecost Tuesday|Pfingstdienstag|Pünkösdi kedd
Dušni dan|All Souls' Day|Allerseelen|Halottak napja
Fajl se čita na telefonu i ne čuva se. Ostaju samo imena i datumi koje izabereš.|The file is read on your phone and is not kept. Only the names and dates you pick stay.|Die Datei wird auf dem Handy gelesen und nicht gespeichert. Es bleiben nur die Namen und Daten, die du auswählst.|A fájlt a telefon olvassa be, és nem őrzi meg. Csak a kiválasztott nevek és dátumok maradnak.
Godišnjica: {0}|Anniversary: {0}|Jahrestag: {0}|Évforduló: {0}
Gospojinski post|Dormition fast|Marienfasten|Nagyboldogasszony-böjt
Ilindan|Saint Elijah|Eliastag|Szent Illés napja
Ivanjdan|Nativity of John the Baptist|Johannistag|Keresztelő Szent János születése
Izaberi kalendar, pa vidiš praznike, postove i svoju slavu. Izbor ostaje na telefonu.|Pick a calendar to see feasts, fasts and your family feast day. The choice stays on your phone.|Wähle einen Kalender und sieh Feiertage, Fastenzeiten und dein Familienfest. Die Auswahl bleibt auf deinem Handy.|Válassz naptárt, és látod az ünnepeket, a böjtöket és a családi védőszent napját. A választás a telefonodon marad.
Jovanjdan|Saint John the Baptist|Johannes der Täufer|Keresztelő Szent János
Katolički|Catholic|Katholisch|Katolikus
Korizma|Lent|Fastenzeit|Nagyböjt
Korizma i Advent|Lent and Advent|Fastenzeit und Advent|Nagyböjt és advent
Krstovdan|Exaltation of the Cross|Kreuzerhöhung|A Szent Kereszt felmagasztalása
Lučindan|Saint Luke|Lukastag|Szent Lukács napja
Mala Gospa|Nativity of Mary|Mariä Geburt|Kisboldogasszony
Mala Gospojina|Nativity of the Theotokos|Mariä Geburt|Kisboldogasszony
Mali Božić|Circumcision of the Lord|Beschneidung des Herrn|Az Úr körülmetélése
Markovdan|Saint Mark|Markustag|Szent Márk napja
Martinje|Saint Martin's Day|Martinstag|Márton-nap
Materice|Mothers' Day (Materice)|Materice (Müttertag)|Materice (anyák napja)
Mesne poklade|Meatfare Sunday|Sonntag des Fleischverzichts|Húshagyó vasárnap
Miholjdan|Saint Cyriacus|Kyriakos der Einsiedler|Szent Kiriák napja
Mitrovdan|Saint Demetrius|Demetriustag|Szent Demeter napja
Mladenci|Forty Martyrs|Vierzig Märtyrer|Negyven vértanú
Mrsno|Not a fast day|Kein Fastentag|Nem böjti nap
Na primer: Nikoljdan|For example: Saint Nicholas|Zum Beispiel: Nikolaus|Például: Szent Miklós
Na primer: Velika Gospa|For example: Assumption Day|Zum Beispiel: Mariä Himmelfahrt|Például: Nagyboldogasszony
Narednih sedam dana|Next seven days|Die nächsten sieben Tage|A következő hét nap
Nađi praznik ili slavu|Find a feast|Feiertag suchen|Ünnep keresése
Nema praznika sa tim nazivom.|No feast with that name.|Kein Feiertag mit diesem Namen.|Nincs ilyen nevű ünnep.
Nije moja slava|Not my family feast|Nicht mein Familienfest|Nem a mi ünnepünk
Nikoljdan|Saint Nicholas|Nikolaustag|Szent Miklós napja
Oci|Fathers' Day (Oci)|Oci (Vätertag)|Oci (apák napja)
Ognjena Marija|Saint Marina|Heilige Marina|Szent Marina
Ovo je moja slava|This is my family feast|Das ist mein Familienfest|Ez a mi családi ünnepünk
Ovo je opšti raspored. Za ulje, ribu i posebne slučajeve pitaj u svojoj crkvi. Izbor ostaje na telefonu, a praznik koji dodaš u datume postaje običan datum.|This is the general schedule. For oil, fish and special cases ask at your church. The choice stays on your phone, and a feast you add to dates becomes an ordinary date.|Das ist der allgemeine Plan. Zu Öl, Fisch und Sonderfällen frag in deiner Kirche. Die Auswahl bleibt auf deinem Handy, und ein Feiertag, den du zu den Daten hinzufügst, wird ein normales Datum.|Ez az általános rend. Olajról, halról és különleges esetekről kérdezd a templomodat. A választás a telefonodon marad, a dátumokhoz adott ünnep pedig sima dátum lesz.
Dodaj u datume|Add to dates|Zu den Daten|Dátumokhoz adás
Pepelnica|Ash Wednesday|Aschermittwoch|Hamvazószerda
Petak|Friday|Freitag|Péntek
Petak u korizmi|Friday in Lent|Freitag in der Fastenzeit|Nagyböjti péntek
Petrovdan|Saints Peter and Paul|Peter und Paul|Szent Péter és Pál
Petrovski post|Apostles' fast|Apostelfasten|Apostolok böjtje
Pokrov Presvete Bogorodice|Protection of the Theotokos|Mariä Schutz und Fürbitte|Az Istenszülő oltalma
Posno|Fast day|Fastentag|Böjti nap
Post i nemrs|Fast and no meat|Fasten ohne Fleisch|Böjt, hús nélkül
Postovi|Fasts|Fastenzeiten|Böjtök
Pravoslavni|Orthodox|Orthodox|Ortodox
Praznici|Feasts|Feiertage|Ünnepek
Praznici, postovi i slava|Feasts, fasts and your family feast|Feiertage, Fasten und dein Familienfest|Ünnepek, böjtök és családi ünnep
Preobraženje|Transfiguration|Verklärung des Herrn|Az Úr színeváltozása
Prokopije|Saint Procopius|Heiliger Prokopios|Szent Prokóp
Rođendan: {0}|Birthday: {0}|Geburtstag: {0}|Születésnap: {0}
Rođendani iz kontakata|Birthdays from contacts|Geburtstage aus Kontakten|Születésnapok a névjegyekből
Sabor Arhangela Gavrila|Archangel Gabriel|Erzengel Gabriel|Gábriel arkangyal
Sabor Presvete Bogorodice|Synaxis of the Theotokos|Fest der Gottesmutter|Az Istenszülő ünnepe
Savindan|Saint Sava|Heiliger Sava|Szent Száva
Slava: {0}, {1}|Family feast: {0}, {1}|Familienfest: {0}, {1}|Családi ünnep: {0}, {1}
Sreda|Wednesday|Mittwoch|Szerda
Sretenje|Presentation of the Lord|Darstellung des Herrn|Az Úr bemutatása
Srđevdan|Saints Sergius and Bacchus|Sergios und Bakchos|Szent Szergiosz és Bakkhosz
Stevanjdan|Saint Stephen|Stephanstag|Szent István első vértanú
Sveta Ana|Saint Anne|Heilige Anna|Szent Anna
Sveta Lucija|Saint Lucy|Heilige Lucia|Szent Luca
Sveta Petka|Saint Paraskeva|Heilige Paraskeva|Szent Paraszkeva
Sveta tri jerarha|Three Holy Hierarchs|Drei Hierarchen|Három főpap
Sveti Antun|Saint Anthony|Heiliger Antonius|Szent Antal
Sveti Blaž|Saint Blaise|Heiliger Blasius|Szent Balázs
Sveti Franjo|Saint Francis|Heiliger Franziskus|Szent Ferenc
Sveti Ivan Krstitelj|Saint John the Baptist|Johannes der Täufer|Keresztelő Szent János
Sveti Josip|Saint Joseph|Heiliger Josef|Szent József
Sveti Marko|Saint Mark|Heiliger Markus|Szent Márk
Sveti Mihovil|Saint Michael|Heiliger Michael|Szent Mihály
Sveti Mrata|Saint Stefan of Dečani|Heiliger Stefan von Dečani|Dečani Szent István
Sveti Nikola|Saint Nicholas|Nikolaus|Mikulás
Sveti Pantelejmon|Saint Panteleimon|Heiliger Panteleimon|Szent Pantaleon
Sveti Petar i Pavle|Saints Peter and Paul|Peter und Paul|Péter és Pál
Sveti Stjepan|Saint Stephen|Stephanstag|Szent István vértanú
Sveti Trifun|Saint Tryphon|Heiliger Tryphon|Szent Trifon
Sveti Vasilije Ostroški|Saint Basil of Ostrog|Heiliger Basilius von Ostrog|Ostrogi Szent Vazul
Sveti Vrači|Saints Cosmas and Damian|Kosmas und Damian|Kozma és Damján
Sveti Vrači, letnji|Cosmas and Damian, summer|Kosmas und Damian, Sommer|Kozma és Damján, nyári
Svećnica|Candlemas|Mariä Lichtmess|Gyertyaszentelő
Svi odjednom, iz jednog fajla|All at once, from one file|Alle auf einmal, aus einer Datei|Mind egyszerre, egy fájlból
To nije fajl sa kontaktima. Treba fajl koji se završava na .vcf.|That is not a contacts file. It should end in .vcf.|Das ist keine Kontaktdatei. Sie muss auf .vcf enden.|Ez nem névjegyfájl. A fájlnévnek .vcf-re kell végződnie.
Tomindan|Saint Thomas|Thomastag|Szent Tamás napja
Trapava sedmica|Fast-free week|Fastenfreie Woche|Böjtmentes hét
Tvoja slava|Your family feast|Dein Familienfest|A családi ünneped
U aplikaciji Kontakti otvori podešavanja ili meni, izaberi izvoz u .vcf fajl, pa ga izaberi ovde. Pregled ne traži pristup kontaktima.|In the Contacts app open settings or the menu, choose export to a .vcf file, then pick it here. Pregled does not ask for access to your contacts.|Öffne in der Kontakte-App die Einstellungen oder das Menü, exportiere eine .vcf-Datei und wähle sie hier aus. Pregled verlangt keinen Zugriff auf deine Kontakte.|A Névjegyek alkalmazásban nyisd meg a beállításokat vagy a menüt, exportálj .vcf fájlba, majd válaszd ki itt. A Pregled nem kér hozzáférést a névjegyekhez.
U tom fajlu nijedan kontakt nema rođendan.|No contact in that file has a birthday.|Kein Kontakt in dieser Datei hat einen Geburtstag.|A fájlban egyik névjegynek sincs születésnapja.
Uoči Bogojavljenja|Eve of Theophany|Vorabend der Theophanie|Vízkereszt előestéje
Usekovanje glave Svetog Jovana|Beheading of John the Baptist|Enthauptung Johannes des Täufers|Keresztelő Szent János fejvétele
Uskršnji post|Great Lent|Große Fastenzeit|Nagyböjt
Uskršnji utorak|Easter Tuesday|Osterdienstag|Húsvéti kedd
Uzašašće|Ascension Day|Christi Himmelfahrt|Áldozócsütörtök
Varindan|Saint Barbara|Barbaratag|Szent Borbála napja
Vavedenje|Presentation of Mary|Mariä Tempelgang|Mária bemutatása
Velika Gospojina|Dormition of the Theotokos|Mariä Entschlafung|Nagyboldogasszony
Velika subota|Holy Saturday|Karsamstag|Nagyszombat
Veliki četvrtak|Holy Thursday|Gründonnerstag|Nagycsütörtök
Već upisano: {0}|Already added: {0}|Schon eingetragen: {0}|Már szerepel: {0}
Vidovdan|Vidovdan|Vidovdan|Vidovdan
Vrbica|Lazarus Saturday|Lazarus-Samstag|Lázár szombatja
Zadušnice|Memorial Saturday|Totengedenken|Halottak szombatja
godišnjica|anniversary|Jahrestag|évforduló
traje|now on|läuft|most tart
Ćirilo i Metodije|Cyril and Methodius|Kyrill und Method|Cirill és Metód
Čisti ponedeljak|Clean Monday|Reiner Montag|Tiszta hétfő
Đurđevdan|Saint George|Georgstag|Szent György napja
Đurđic|Saint George (Đurđic)|Georg (Đurđic)|Szent György (Đurđic)
Bilans|Balance|Bilanz|Mérleg
Dodaj i iznos, na primer: plata 90000.|Add the amount too, for example: salary 90000.|Gib auch den Betrag an, zum Beispiel: Gehalt 2000.|Add meg az összeget is, például: fizetés 400000.
Dodaj: plata 90000|Add: salary 90000|Neu: Gehalt 2000|Új: fizetés 400000
Izmena iznosa menja i ranije mesece. Kad se plata promeni, prekini ovu i dodaj novu.|Changing the amount also changes earlier months. When your salary changes, end this one and add a new one.|Ein neuer Betrag ändert auch frühere Monate. Wenn sich dein Gehalt ändert, beende diesen Eintrag und füge einen neuen hinzu.|Az összeg módosítása a korábbi hónapokat is megváltoztatja. Ha változik a fizetésed, zárd le ezt, és adj hozzá újat.
Izmeni prihod|Edit income|Einnahme bearbeiten|Bevétel szerkesztése
Kilogram, litar i komad ne mogu da se porede, pa su odvojeni.|Kilograms, litres and pieces cannot be compared, so they are separate.|Kilogramm, Liter und Stück lassen sich nicht vergleichen, deshalb stehen sie getrennt.|A kilogramm, a liter és a darab nem hasonlítható össze, ezért külön vannak.
Koje pakovanje je jeftinije|Which pack is cheaper|Welche Packung günstiger ist|Melyik csomag olcsóbb
Količina i cena|Amount and price|Menge und Preis|Mennyiség és ár
Najviše dvanaest pakovanja odjednom.|Twelve packs at most.|Höchstens zwölf Packungen auf einmal.|Egyszerre legfeljebb tizenkét csomag.
Novi prihod|New income|Neue Einnahme|Új bevétel
Obično ode {0} više nego što stigne ({1}).|Usually {0} more goes out than comes in ({1}).|Meist geht {0} mehr raus als reinkommt ({1}).|Általában {0} összeggel több megy ki, mint amennyi bejön ({1}).
Obično ostane {0} mesečno ({1}).|Usually {0} is left each month ({1}).|Meist bleiben {0} im Monat ({1}).|Általában {0} marad havonta ({1}).
Ostalo je#mesec|Left over|Übrig geblieben|Megmaradt
Otišlo|Out|Ausgaben|Kiadás
Otišlo je više za|Overspent by|Zu viel ausgegeben|Túlköltés
Ovog meseca još stiže {0}.|{0} more is coming this month.|Diesen Monat kommen noch {0}.|Ebben a hónapban még érkezik: {0}.
Plata svakog meseca, {0}|Salary every month, {0}|Gehalt jeden Monat, {0}|Fizetés havonta, {0}
Po kilogramu|Per kilogram|Pro Kilogramm|Kilogrammonként
Po komadu|Per piece|Pro Stück|Darabonként
Po litru|Per litre|Pro Liter|Literenként
Podela po grupama, uz Pro|Split by group, with Pro|Aufteilung nach Gruppen, mit Pro|Csoportok szerinti bontás, Próval
Poslednji put stiglo: {0}|Last time it came: {0}|Zuletzt gekommen: {0}|Utoljára érkezett: {0}
Poslednjih šest meseci|Last six months|Die letzten sechs Monate|Az utolsó hat hónap
Prihod|Income|Einnahme|Bevétel
Prihodi|Income|Einnahmen|Bevételek
Prihodi i troškovi ostaju na telefonu. Ne idu na server ni AI-ju.|Income and expenses stay on your phone. They go to neither the server nor AI.|Einnahmen und Ausgaben bleiben auf dem Handy. Sie gehen weder an den Server noch an eine KI.|A bevételek és kiadások a telefonon maradnak. Nem kerülnek sem szerverre, sem AI-hoz.
Prikaži sve ({0})|Show all ({0})|Alle anzeigen ({0})|Összes megjelenítése ({0})
Prvi put stiglo|First time it came|Zum ersten Mal gekommen|Először érkezett
Stiglo|In|Einnahmen|Bevétel
Stiže svakog meseca|Comes every month|Kommt jeden Monat|Minden hónapban érkezik
U drugim valutama: {0}|In other currencies: {0}|In anderen Währungen: {0}|Más pénznemben: {0}
Upisan prihod: {0}, {1}.|Income added: {0}, {1}.|Einnahme eingetragen: {0}, {1}.|Bevétel rögzítve: {0}, {1}.
Upiši bar dva pakovanja, jedno po jedno. Može i „6x0,33 l 420” ili „10 kom 320”.|Enter at least two packs, one at a time. “6x0.33 l 420” or “10 pcs 320” works too.|Gib mindestens zwei Packungen ein, eine nach der anderen. Auch „6x0,33 l 4,20“ oder „10 Stk 3,20“ geht.|Írj be legalább két csomagot, egyenként. A „6x0,33 l 420” vagy a „10 db 320” is jó.
Upiši količinu i cenu, na primer: 500 g 250.|Enter the amount and the price, for example: 500 g 250.|Gib Menge und Preis ein, zum Beispiel: 500 g 2,50.|Írd be a mennyiséget és az árat, például: 500 g 250.
Upiši: 500 g 250|Enter: 500 g 250|Eingeben: 500 g 2,50|Írd be: 500 g 250
Uporedi cene|Compare prices|Preise vergleichen|Árak összehasonlítása
Više ne stiže: {0}|No longer coming: {0}|Kommt nicht mehr: {0}|Már nem érkezik: {0}
Za sada ostaje|Left so far|Bisher übrig|Eddig maradt
dodaj još jedno|add one more|noch eine hinzufügen|adj hozzá még egyet
doplata {0}|{0} extra|{0} Aufpreis|{0} felár
najjeftinije|cheapest|am günstigsten|legolcsóbb
stiže {0}|comes {0}|kommt am {0}|érkezik: {0}
svakog meseca|every month|jeden Monat|minden hónapban
{0}% od onoga što je stiglo.|{0}% of what came in.|{0} % der Einnahmen.|A bevétel {0}%-a.
{0}% skuplje|{0}% more|{0} % teurer|{0}%-kal drágább
Šta je stiglo, otišlo i ostalo|What came in, went out and is left|Was reinkam, rausging und übrig blieb|Mi jött be, ment ki és maradt
ostaje {0}|{0} left|{0} übrig|{0} marad
otišlo više za {0}|overspent by {0}|{0} zu viel ausgegeben|túlköltés: {0}
stiglo {0}, otišlo {1}|{0} in, {1} out|{0} Einnahmen, {1} Ausgaben|{0} bevétel, {1} kiadás
a otišlo je više za {0}|overspent by {0}|{0} zu viel ausgegeben|túlköltés: {0}
Ako je piće bilo svakodnevno i mnogo, nagli prekid može da bude opasan. Prvo razgovaraj sa lekarom.|If you drank a lot every day, stopping suddenly can be dangerous. Talk to a doctor first.|Wenn du täglich viel getrunken hast, kann plötzliches Aufhören gefährlich sein. Sprich zuerst mit einem Arzt.|Ha naponta sokat ittál, a hirtelen leállás veszélyes lehet. Előbb beszélj orvossal.
Alkohol|Alcohol|Alkohol|Alkohol
Aloja|Aloe|Aloe|Aloé
Bez toga|Without it|Ohne das|Nélküle
Bez toga već|Without it for|Schon ohne seit|Nélküle már
Bez toga: {0}|Without: {0}|Ohne: {0}|Nélküle: {0}
Bosiljak|Basil|Basilikum|Bazsalikom
Cigarete|Cigarettes|Zigaretten|Cigaretta
Da vidiš uštedu|To see your savings|Damit du siehst, was du sparst|Hogy lásd a megtakarítást
Da, kreni ispočetka|Yes, start over|Ja, neu beginnen|Igen, kezdjük újra
Danas je {0}. Bravo.|Today makes {0}. Well done.|Heute sind es {0}. Bravo.|Ma van {0}. Bravó.
Danas niko nije žedan|No plant is thirsty today|Heute hat keine Pflanze Durst|Ma egyik növény sem szomjas
Danas zalij|Water today|Heute gießen|Ma öntözd meg
danas zalij|water today|heute gießen|ma öntözd meg
zalij {0}|water on {0}|gießen am {0}|öntözd: {0}
žednih: {0}|thirsty: {0}|durstig: {0}|szomjas: {0}
Dani bez cigareta, slatkiša i sličnog|Days without cigarettes, sweets and the like|Tage ohne Zigaretten, Süßes und Ähnliches|Napok cigaretta, édesség és hasonlók nélkül
Desilo se|It happened|Es ist passiert|Megtörtént
Diši dva minuta|Breathe for two minutes|Zwei Minuten atmen|Lélegezz két percig
Dodaj biljke koje imaš. Pregled kaže koja je žedna, a zimi pita ređe.|Add the plants you have. Pregled says which one is thirsty, and asks less often in winter.|Füge deine Pflanzen hinzu. Pregled sagt dir, welche Durst hat, und fragt im Winter seltener.|Add hozzá a növényeidet. A Pregled szól, melyik szomjas, télen pedig ritkábban kérdez.
Dodaj: fikus u dnevnoj|Add: ficus in the living room|Neu: Ficus im Wohnzimmer|Új: fikusz a nappaliban
Dodaj: kafa posle 16h|Add: coffee after 4 pm|Neu: Kaffee nach 16 Uhr|Új: kávé 16 óra után
Društvene mreže|Social media|Soziale Medien|Közösségi média
Fikus|Ficus|Ficus|Fikusz
Gazirani sokovi|Soft drinks|Limonaden|Szénsavas üdítők
Grickalice|Salty snacks|Knabberzeug|Rágcsálnivaló
Izaberi šta ostavljaš. Pregled broji dane i uštedu, a ako se desi da popustiš, ono što je prošlo se ne briše.|Choose what you are giving up. Pregled counts the days and the savings, and if you slip, what you already did is not erased.|Wähle, was du aufgibst. Pregled zählt die Tage und das Gesparte, und wenn du mal nachgibst, geht nichts davon verloren.|Válaszd ki, miről mondasz le. A Pregled számolja a napokat és a megtakarítást, és ha megbotlasz, az eddigiek nem törlődnek.
Kad postane teško|When it gets hard|Wenn es schwer wird|Ha nehézzé válik
Kaktus|Cactus|Kaktus|Kaktusz
Ko je žedan, i zimi ređe|Who is thirsty, less often in winter|Wer Durst hat, im Winter seltener|Ki szomjas, télen ritkábban
Kockanje|Gambling|Glücksspiel|Szerencsejáték
Koliko je koštao jedan dan|What one day cost|Was ein Tag gekostet hat|Mennyibe került egy nap
Koliko puta dnevno|How many times a day|Wie oft am Tag|Naponta hányszor
Kreće ispočetka. Ono što je prošlo i dalje važi.|Starting over. What you already did still counts.|Es geht von vorn los. Was du geschafft hast, zählt weiter.|Újrakezdődik. Ami eddig volt, továbbra is számít.
Kupovina bez potrebe|Needless shopping|Unnötige Einkäufe|Felesleges vásárlás
Monstera|Monstera|Monstera|Monstera
Muškatla|Geranium|Geranie|Muskátli
Najduže|Longest|Am längsten|Leghosszabb
Nova biljka|New plant|Neue Pflanze|Új növény
Od aprila do septembra, na koliko|From April to September, every|Von April bis September, alle|Áprilistól szeptemberig, ennyi időnként
Od oktobra do marta, na koliko|From October to March, every|Von Oktober bis März, alle|Októbertől márciusig, ennyi időnként
Od {0} {1}|Since {0} {1}|Seit {0} {1}|Kezdete: {0} {1}
Orhideja|Orchid|Orchidee|Orchidea
Ostaje samo na telefonu i u kopiji koju sam napraviš. Ne ide na server ni AI-ju.|Stays only on your phone and in a backup you make yourself. It goes to neither the server nor AI.|Bleibt nur auf deinem Handy und in einer Sicherung, die du selbst machst. Geht weder an den Server noch an eine KI.|Csak a telefonodon és az általad készített mentésben marad. Nem kerül sem szerverre, sem AI-hoz.
Paradajz|Tomato|Tomate|Paradicsom
Preskočeno|Skipped|Ausgelassen|Kihagyva
Prihrana jednom mesečno, od marta do septembra|Feed once a month, from March to September|Einmal im Monat düngen, von März bis September|Tápoldat havonta egyszer, márciustól szeptemberig
Prihranjena|Fed|Gedüngt|Tápoldatozva
Promeni#dan|Change|Ändern|Módosítás
Razmaci su okvirni. Pre zalivanja stavi prst u zemlju: ako je vlažna, sačekaj. Podsetnik stiže ujutru, a spisak ostaje na telefonu.|The intervals are approximate. Before watering, put a finger in the soil: if it is damp, wait. The reminder comes in the morning, and the list stays on your phone.|Die Abstände sind Richtwerte. Prüfe vor dem Gießen mit dem Finger die Erde: Ist sie feucht, warte noch. Die Erinnerung kommt morgens, und die Liste bleibt auf dem Handy.|Az időközök tájékoztató jellegűek. Öntözés előtt nyúlj a földbe: ha nedves, várj. Az emlékeztető reggel érkezik, a lista a telefonon marad.
Sansevierija|Snake plant|Bogenhanf|Anyósnyelv
Slatkiši|Sweets|Süßigkeiten|Édesség
Sledeća: {0}, {1}|Next: {0}, {1}|Nächste: {0}, {1}|Következő: {0}, {1}
Sledeći cilj: {0}|Next goal: {0}|Nächstes Ziel: {0}|Következő cél: {0}
Spatifil|Peace lily|Einblatt|Vitorlavirág
Sve je zaliveno|All watered|Alles gegossen|Mind megöntözve
Ti je zalivaš na {0}.|You water it every {0}.|Dein Abstand beim Gießen: {0}.|Te ennyi időnként öntözöd: {0}.
Uzmi taj razmak|Use that interval|Diesen Abstand nehmen|Legyen ez az időköz
Ušteđeno|Saved|Gespart|Megtakarítva
Vreme je za zalivanje|Time to water|Zeit zum Gießen|Ideje öntözni
Zaliveno|Watered|Gegossen|Megöntözve
Zaliveno biljaka: {0}|Plants watered: {0}|Gegossene Pflanzen: {0}|Megöntözött növények: {0}
Zaliveno: {0}|Watered: {0}|Gegossen: {0}|Megöntözve: {0}
Zamija|ZZ plant|Glücksfeder|Agglegénypálma
Zemlja je još vlažna|Soil is still damp|Erde ist noch feucht|Még nedves a föld
sledeće: {0}|next: {0}|nächstes: {0}|következő: {0}
ušteđeno {0}|{0} saved|{0} gespart|{0} megtakarítva
vreme je za prihranu|time to feed it|Zeit zum Düngen|ideje tápoldatozni
zalivena {0}|watered {0}|gegossen am {0}|öntözve: {0}
{0}: pitam ponovo za dva dana.|{0}: I will ask again in two days.|{0}: Ich frage in zwei Tagen wieder.|{0}: két nap múlva újra kérdezem.
Česte biljke|Common plants|Häufige Pflanzen|Gyakori növények
Šta ostavljaš|What you are giving up|Was du aufgibst|Miről mondasz le
Želja obično popusti posle nekoliko minuta. Popij vodu, prošetaj ili diši sa nama.|The urge usually fades after a few minutes. Drink some water, take a walk or breathe with us.|Das Verlangen lässt meist nach ein paar Minuten nach. Trink Wasser, geh ein Stück oder atme mit uns.|A vágy általában néhány perc után enyhül. Igyál vizet, sétálj egyet, vagy lélegezz velünk.
Bez roka#obaveza|No deadline|Ohne Frist|Nincs határidő
Bliži se rok|Deadline coming up|Frist rückt näher|Közeleg a határidő
Danas je krajnji rok.|The deadline is today.|Heute ist die Frist.|Ma van a határidő.
Sutra je krajnji rok.|The deadline is tomorrow.|Morgen ist die Frist.|Holnap van a határidő.
Dodaj rok|Add deadline|Frist hinzufügen|Határidő hozzáadása
Krajnji rok|Deadline|Frist|Határidő
Krajnje rokove|Deadlines|Fristen|Határidők
Rok je pre dana kad je zakazano.|The deadline is before the planned day.|Die Frist liegt vor dem geplanten Tag.|A határidő a tervezett nap előtt van.
rok je danas|due today|Frist heute|határidő ma
rok je sutra|due tomorrow|Frist morgen|határidő holnap
rok je prošao pre {0}|overdue by {0}|Frist vor {0} abgelaufen|a határidő {0} lejárt
rok je za {0}|due in {0}|Frist in {0}|határidő: {0} múlva
rok je {0}|due {0}|Frist am {0}|határidő: {0}
zakazano {0}|planned for {0}|geplant am {0}|tervezve: {0}
danas nije na redu|not due today|heute nicht dran|ma nem soros
Ili samo ovih dana|Or only on these days|Oder nur an diesen Tagen|Vagy csak ezeken a napokon
Koliko dnevno|How much a day|Wie viel pro Tag|Mennyi naponta
Na primer: 20 strana|For example: 20 pages|Zum Beispiel: 20 Seiten|Például: 20 oldal
{0}, dodaj {1}|{0}, add {1}|{0}, {1} hinzufügen|{0}, {1} hozzáadása
Dajem nekome|I lend it|Ich verleihe|Kölcsönadom
Do kada|Until when|Bis wann|Meddig
Dodaj ljude do kojih ti je stalo i na koliko želiš da se čujete. Pregled javi kad prođe previše vremena.|Add the people you care about and how often you want to talk. Pregled tells you when it has been too long.|Füge Menschen hinzu, die dir wichtig sind, und wie oft ihr sprechen wollt. Pregled meldet sich, wenn es zu lange her ist.|Add hozzá a számodra fontos embereket, és hogy milyen gyakran szeretnétek beszélni. A Pregled szól, ha túl sok idő telt el.
Dodaj: baka|Add: grandma|Hinzufügen: Oma|Add hozzá: nagyi
Dodaj: bušilica, Marko do petka|Add: drill, Marko until Friday|Neu: Bohrer, Marko bis Freitag|Add hozzá: fúró, Marko
Dogovor je do danas|Agreed until today|Vereinbart bis heute|A megállapodás máig szól
Dogovor je do sutra|Agreed until tomorrow|Vereinbart bis morgen|A megállapodás holnapig szól
Dugo se niste čuli|It has been a while|Ihr habt lange nicht gesprochen|Rég beszéltetek
Dugo se niste čuli. Dodirni da vidiš ko te čeka.|It has been a while. Tap to see who is waiting.|Ihr habt lange nicht gesprochen. Tippe, um zu sehen, wer wartet.|Rég beszéltetek. Koppints, hogy lásd, ki vár.
Ipak nije|Not yet|Doch nicht|Mégsem
Javi se|Get in touch|Melde dich|Jelentkezz
Javi se nekom svom|Call someone close|Melde dich bei jemandem|Hívj fel valakit, aki közel áll
Knjiga, alat, punjač. Upiši stvar i kod koga je, pa Pregled javi kad je vreme da se vrati.|A book, a tool, a charger. Enter the thing and who has it, and Pregled tells you when it is due back.|Buch, Werkzeug, Ladegerät. Trage ein, was es ist und wer es hat, und Pregled meldet, wann es zurück soll.|Könyv, szerszám, töltő. Írd be, mi az és kinél van, a Pregled pedig szól, mikor kell visszaadni.
Kod drugih|With others|Bei anderen|Másoknál
Kod koga je|Who has it|Wer hat es|Kinél van
Kod mene|With me|Bei mir|Nálam
Kome se dugo ne javljaš|Who you have not called in a while|Bei wem du dich lange nicht gemeldet hast|Kit nem hívtál már régóta
Na koliko želiš da se čujete|How often you want to talk|Wie oft ihr sprechen wollt|Milyen gyakran szeretnétek beszélni
Na primer: Marko|For example: Marko|Zum Beispiel: Marko|Például: Marko
Na primer: kako je prošao ispit|For example: how the exam went|Zum Beispiel: wie die Prüfung lief|Például: hogy sikerült a vizsga
Nije vraćeno: {0}|Not returned: {0}|Nicht zurück: {0}|Nincs visszaadva: {0}
Novac je u „Ko kome duguje”|Money is in “Who owes whom”|Geld steht in „Wer schuldet wem“|A pénz a „Ki kinek tartozik” részben van
Od koga je|Who it is from|Von wem es ist|Kitől van
Ostani u kontaktu|Keep in touch|In Kontakt bleiben|Maradj kapcsolatban
Podseti porukom|Remind by message|Per Nachricht erinnern|Emlékeztetés üzenetben
Podsetnik stiže dan ranije i na dan vraćanja. Spisak ostaje na telefonu.|A reminder comes the day before and on the day it is due back. The list stays on your phone.|Eine Erinnerung kommt am Tag davor und am Tag der Rückgabe. Die Liste bleibt auf dem Handy.|Emlékeztető jön előző nap és a visszaadás napján. A lista a telefonon marad.
Poruka: {0}|Message: {0}|Nachricht: {0}|Üzenet: {0}
Pozajmljeno|Lent and borrowed|Verliehen und geliehen|Kölcsönadva
Pozovi: {0}|Call: {0}|Anrufen: {0}|Hívás: {0}
Pregled ne čita pozive, poruke ni imenik. Zna samo ono što ovde upišeš, i to ostaje na telefonu. Podsetnik stiže u 18h i ne piše ime.|Pregled does not read your calls, messages or contacts. It knows only what you enter here, and that stays on your phone. The reminder comes at 6 pm and shows no name.|Pregled liest keine Anrufe, Nachrichten oder Kontakte. Es kennt nur, was du hier einträgst, und das bleibt auf dem Handy. Die Erinnerung kommt um 18 Uhr und nennt keinen Namen.|A Pregled nem olvassa a hívásaidat, üzeneteidet vagy névjegyeidet. Csak azt tudja, amit ide beírsz, és az a telefonon marad. Az emlékeztető 18 órakor jön, és nem ír nevet.
Sa svima si u toku|You are up to date with everyone|Du bist mit allen auf dem Laufenden|Mindenkivel naprakész vagy
Sledeći razgovor: {0}, za {1}|Next call: {0}, in {1}|Nächstes Gespräch: {0}, in {1}|Következő beszélgetés: {0}, {1} múlva
To ime je već na spisku.|That name is already on the list.|Dieser Name steht schon auf der Liste.|Ez a név már a listán van.
Upisan razgovor: {0}|Call noted: {0}|Gespräch eingetragen: {0}|Beszélgetés beírva: {0}
Uzimam od nekoga|I borrow it|Ich leihe es mir|Kölcsönkérem
Vrati: {0}|Return: {0}|Zurückgeben: {0}|Add vissza: {0}
Vraća se: {0}|Due back: {0}|Kommt zurück: {0}|Visszajár: {0}
Vraćeno|Returned|Zurück|Visszaadva
Vraćeno: {0}|Returned: {0}|Zurück: {0}|Visszaadva: {0}
Vreme je da vratiš|Time to give it back|Zeit, es zurückzugeben|Ideje visszaadni
Zdravo! Da te podsetim: {0}. Dogovor je bio do {1}.|Hi! A reminder: {0}. We agreed until {1}.|Hallo! Kurze Erinnerung: {0}. Vereinbart war bis {1}.|Szia! Emlékeztetőül: {0}. Eddig beszéltük meg: {1}.
Zdravo! Da te podsetim: {0}. Kad ti odgovara da mi vratiš?|Hi! A reminder: {0}. When could you give it back?|Hallo! Kurze Erinnerung: {0}. Wann kannst du es mir zurückgeben?|Szia! Emlékeztetőül: {0}. Mikor tudnád visszaadni?
danas se vraća|due back today|heute zurück|ma jár vissza
još nema upisanog razgovora|no call noted yet|noch kein Gespräch eingetragen|még nincs beírt beszélgetés
kod: {0}|with: {0}|bei: {0}|nála: {0}
od danas|since today|seit heute|mától
od: {0}|from: {0}|von: {0}|tőle: {0}
poslednji razgovor pre {0}|last talked {0} ago|zuletzt gesprochen vor {0}|utoljára {0} ezelőtt beszéltetek
razgovor je bio danas|you talked today|heute gesprochen|ma beszéltetek
već {0}|for {0} already|schon {0}|már {0}
Čuli smo se: {0}|We talked: {0}|Gesprochen: {0}|Beszéltünk: {0}
Šta je kod koga i do kada|Who has what and until when|Wer hat was und bis wann|Kinél mi van és meddig
Šta pitati sledeći put|What to ask next time|Was du nächstes Mal fragen willst|Mit kérdezz legközelebb
Šta se pozajmljuje|What is being lent|Was wird verliehen|Mi a kölcsönadott dolog
stvari: {0}|things: {0}|Dinge: {0}|dolgok: {0}
javi se: {0}|get in touch: {0}|melde dich: {0}|jelentkezz: {0}
Odloženo, a bilo je u {0}.|Postponed, it was at {0}.|Verschoben, es war um {0}.|Elhalasztva, {0}-kor volt.
Za 10 min|In 10 min|In 10 Min.|10 perc múlva
Za 1 h|In 1 h|In 1 Std.|1 óra múlva
Podsetiću te kasnije|I will remind you later|Ich erinnere dich später|Később emlékeztetlek
Pomereno za sutra|Moved to tomorrow|Auf morgen verschoben|Holnapra áthelyezve
Danas nije na redu|Not due today|Heute nicht dran|Ma nincs soron
Za {0} min|In {0} min|In {0} Min.|{0} perc múlva
3 dana|3 days|3 Tage|3 nap
14 dana|14 days|14 Tage|14 nap
{0} posle završetka|{0} after completion|{0} nach dem Erledigen|{0} a befejezés után
Posle završetka|After completion|Nach dem Erledigen|Befejezés után
Ponovo {0}.|Again {0}.|Erneut {0}.|Újra {0}.
Broji se od dana kad štikliraš, pa kašnjenje ne pravi gužvu.|It counts from the day you tick it, so being late does not pile things up.|Gezählt wird ab dem Tag, an dem du abhakst. So staut sich bei Verspätung nichts an.|A kipipálás napjától számol, így a késés nem torlódik fel.
Predah|Quiet time|Ruhepause|Csendes időszak
Podsetnici ćute. Poslednji tih dan: {0}. Obaveze sa vremenom i opasno vreme i dalje stižu.|Reminders are silent. Last quiet day: {0}. To-dos with a time and dangerous weather still come through.|Erinnerungen schweigen. Letzter ruhiger Tag: {0}. Aufgaben mit Uhrzeit und Unwetter kommen weiterhin.|Az emlékeztetők hallgatnak. Az utolsó csendes nap: {0}. Az időponttal rendelkező teendők és a veszélyes időjárás továbbra is megérkezik.
Za odmor i mirne dane: ćuti sve osim obaveza sa vremenom i opasnog vremena.|For holidays and calm days: everything is silent except to-dos with a time and dangerous weather.|Für Urlaub und ruhige Tage: Alles schweigt außer Aufgaben mit Uhrzeit und Unwetter.|Nyaralásra és nyugodt napokra: minden hallgat, kivéve az időponttal rendelkező teendőket és a veszélyes időjárást.
Prekini predah|End quiet time|Ruhepause beenden|Csendes időszak vége
Dugme za odlaganje|Snooze button|Schlummertaste|Halasztás gomb
Koliko da sačeka podsetnik kad ga odložiš iz obaveštenja.|How long a reminder waits when you snooze it from the notification.|Wie lange eine Erinnerung wartet, wenn du sie in der Mitteilung verschiebst.|Mennyit várjon az emlékeztető, ha az értesítésből elhalasztod.
Pametne liste|Smart lists|Intelligente Listen|Okos listák
Spiskovi koji se sami pune|Lists that fill themselves|Listen, die sich selbst füllen|Maguktól telő listák
Nova pametna lista|New smart list|Neue intelligente Liste|Új okos lista
Dodaj: telefonski pozivi|Add: phone calls|Neu: Telefonate|Új: telefonhívások
Može najviše 12 pametnih lista.|You can have up to 12 smart lists.|Höchstens 12 intelligente Listen sind möglich.|Legfeljebb 12 okos lista lehet.
Otvori {0}, {1}|Open {0}, {1}|{0} öffnen, {1}|{0} megnyitása, {1}
Bilo kad|Any time|Jederzeit|Bármikor
Kakve|Which ones|Welche|Milyenek
Lista|List|Liste|Lista
Sadrži reč|Contains the word|Enthält das Wort|Tartalmazza a szót
Na primer: klijent|For example: client|Zum Beispiel: Kunde|Például: ügyfél
Izabereš pravila, a lista se dalje sama puni. Stoji kao dugme iznad obaveza.|You choose the rules and the list fills itself. It sits as a button above your to-dos.|Du wählst die Regeln, die Liste füllt sich selbst. Sie steht als Knopf über deinen Aufgaben.|Kiválasztod a szabályokat, a lista magától telik. Gombként áll a teendők felett.
„Važno” je ono što nosi 20 ili više poena, ili podseća dok ne završiš. „Koliko traje” gleda samo obaveze kojima je trajanje upisano.|“Important” means worth 20 points or more, or reminding until done. “How long it takes” only looks at to-dos with a length set.|„Wichtig” heißt: 20 Punkte oder mehr, oder erinnert bis erledigt. Die Dauer zählt nur bei Aufgaben, bei denen sie eingetragen ist.|A „Fontos” legalább 20 pontot ér, vagy addig emlékeztet, amíg kész nem lesz. Az időtartam csak azoknál számít, ahol meg van adva.
Do danas|Up to today|Bis heute|Máig
Narednih 7 dana|Next 7 days|Nächste 7 Tage|Következő 7 nap
Narednih 30 dana|Next 30 days|Nächste 30 Tage|Következő 30 nap
Važno|Important|Wichtig|Fontos
Ima vreme|Has a time|Mit Uhrzeit|Van időpontja
Ima rok|Has a deadline|Mit Frist|Van határideje
Ponavlja se|Repeats|Wiederholt sich|Ismétlődik
Ima korake|Has steps|Mit Teilschritten|Vannak lépései
Ima mesto|Has a place|Mit Ort|Van helyszíne
Do {0} min|Up to {0} min|Bis {0} Min.|Legfeljebb {0} perc
Sve otvoreno|Everything open|Alles Offene|Minden nyitott
Brzo|Quick|Schnell|Gyors
Zaostalo|Left behind|Liegengeblieben|Elmaradt
Važno ove nedelje|Important this week|Wichtig diese Woche|Fontos ezen a héten
Sa rokom|With a deadline|Mit Frist|Határidős
Danas bez vremena|Today, no time|Heute ohne Uhrzeit|Ma, időpont nélkül
Gotove|Ready made|Fertige|Készen
Trenutno ništa ne odgovara ovim pravilima.|Nothing matches these rules right now.|Gerade passt nichts zu diesen Regeln.|Most semmi sem felel meg ezeknek a szabályoknak.
Izmeni pravila|Edit rules|Regeln ändern|Szabályok módosítása
Završeno: {0}|Done: {0}|Erledigt: {0}|Kész: {0}
filter, filteri, sačuvana pretraga, pravila|filter, filters, saved search, rules|Filter, gespeicherte Suche, Regeln|szűrő, mentett keresés, szabályok
Kad napolje|When to go out|Wann nach draußen|Mikor menj ki
Kad mogu|When I am free|Wann ich kann|Mikor érek rá
Najbolje vreme za šetnju, veš ili roštilj|Best time for a walk, laundry or a barbecue|Beste Zeit für Spaziergang, Wäsche oder Grill|A legjobb idő sétára, mosásra vagy grillezésre
Slobodni termini, spremni za poruku|Free slots, ready to send|Freie Termine, fertig zum Senden|Szabad időpontok, küldésre készen
Mesto: {0}. Gleda se i vlažnost, a veš se suši i dok radiš nešto drugo.|Place: {0}. Humidity counts too, and laundry dries while you do something else.|Ort: {0}. Auch die Feuchtigkeit zählt, und die Wäsche trocknet, während du etwas anderes machst.|Hely: {0}. A páratartalom is számít, a ruha pedig akkor is szárad, ha mással foglalkozol.
Mesto: {0}. Posle pranja mora da ostane suvo ceo dan.|Place: {0}. It has to stay dry for a whole day after washing.|Ort: {0}. Nach dem Waschen muss es einen ganzen Tag trocken bleiben.|Hely: {0}. Mosás után egy teljes napig száraznak kell maradnia.
Mesto: {0}. Preskače se ono što ti je već zakazano.|Place: {0}. Times you already have something planned are skipped.|Ort: {0}. Bereits verplante Zeiten werden übersprungen.|Hely: {0}. A már foglalt időpontok kimaradnak.
Najbolje vreme|Best time|Beste Zeit|Legjobb idő
Prognoza još nije stigla. Otvori Vreme, pa probaj ponovo.|The forecast has not arrived yet. Open Weather and try again.|Die Vorhersage ist noch nicht da. Öffne Wetter und versuche es erneut.|Az előrejelzés még nem érkezett meg. Nyisd meg az Időjárást, és próbáld újra.
U naredna četiri dana nema dobrog vremena za ovo, ili je baš tada sve zauzeto.|There is no good time for this in the next four days, or those hours are all taken.|In den nächsten vier Tagen gibt es keine gute Zeit dafür, oder genau dann ist alles belegt.|A következő négy napban nincs erre jó idő, vagy éppen akkor minden foglalt.
Upiši|Add|Eintragen|Felírás
Upiši {0}, {1} {2}|Add {0}, {1} {2}|{0} eintragen, {1} {2}|{0} felírása, {1} {2}
kiša {0}%|rain {0}%|Regen {0}%|eső {0}%
vetar {0} km/h|wind {0} km/h|Wind {0} km/h|szél {0} km/h
Dodirni termin koji ne želiš da ponudiš. Druga strana vidi samo sate, a ne i šta imaš zakazano.|Tap a slot you do not want to offer. The other person sees only the hours, not what you have planned.|Tippe auf einen Termin, den du nicht anbieten willst. Die andere Person sieht nur die Uhrzeiten, nicht deine Pläne.|Koppints arra az időpontra, amit nem ajánlanál fel. A másik fél csak az órákat látja, a terveidet nem.
I vikend|Weekend too|Auch Wochenende|Hétvégén is
Koji dani|Which days|Welche Tage|Mely napokon
Nema slobodnog termina sa ovim pravilima. Skrati trajanje ili proširi sate.|No free slot with these rules. Shorten the length or widen the hours.|Kein freier Termin mit diesen Regeln. Kürze die Dauer oder erweitere die Uhrzeiten.|Ezekkel a szabályokkal nincs szabad időpont. Rövidítsd az időtartamot, vagy bővítsd az órákat.
Ostavi bar jedan termin.|Keep at least one slot.|Lass mindestens einen Termin stehen.|Hagyj meg legalább egy időpontot.
Pošalji termine|Send slots|Termine senden|Időpontok küldése
Radni dani|Workdays|Werktage|Munkanapok
Bicikl|Cycling|Radfahren|Kerékpározás
Dobro#napolju|Good|Gut|Jó
Lepo svetlo za slike|Good light for photos|Schönes Licht für Fotos|Szép fény fotózáshoz
Može|Fine|Geht|Elmegy
Odlično|Great|Super|Kiváló
Pranje auta|Car wash|Auto waschen|Autómosás
Roštilj|Barbecue|Grillen|Grillezés
Sušenje veša|Drying laundry|Wäsche trocknen|Ruhaszárítás
Mogu u ovim terminima:|I can make these times:|Diese Termine passen mir:|Ezek az időpontok jók nekem:
Treba nam oko {0} min. Šta ti odgovara?|We need about {0} min. What suits you?|Wir brauchen etwa {0} Min. Was passt dir?|Körülbelül {0} percre van szükségünk. Mi felel meg neked?
termin, sastanak, dogovor, slobodno vreme, zakaži|slot, meeting, appointment, free time, schedule|Termin, Treffen, freie Zeit, verabreden|időpont, találkozó, szabadidő, egyeztetés
šetnja, veš, pranje auta, bicikl, roštilj, prognoza|walk, laundry, car wash, cycling, barbecue, forecast|Spaziergang, Wäsche, Autowäsche, Fahrrad, Grillen, Vorhersage|séta, mosás, autómosás, kerékpár, grill, előrejelzés
{0}: u naredna četiri dana nema dobrog vremena.|{0}: no good time in the next four days.|{0}: in den nächsten vier Tagen keine gute Zeit.|{0}: a következő négy napban nincs jó idő.
{0}: najbolje {1}, {2}–{3}. Oko {4}°, kiša {5}%.|{0}: best {1}, {2}–{3}. About {4}°, rain {5}%.|{0}: am besten {1}, {2}–{3}. Etwa {4}°, Regen {5}%.|{0}: legjobb {1}, {2}–{3}. Körülbelül {4}°, eső {5}%.
Šta se vidi|What is shown|Was man sieht|Mi látszik
Redosled|Order|Reihenfolge|Sorrend
Strelice pomeraju karticu za jedno mesto, a dodir na naziv je vodi na vrh. Upozorenja i ono što upravo traje uvek stoje iznad svega.|The arrows move a card by one place, and tapping its name takes it to the top. Warnings and anything running right now always stay above everything.|Die Pfeile verschieben eine Karte um einen Platz, ein Tippen auf den Namen bringt sie nach oben. Warnungen und Laufendes stehen immer ganz oben.|A nyilak egy hellyel mozdítják a kártyát, a névre koppintva pedig felülre kerül. A figyelmeztetések és az éppen zajló dolgok mindig legfelül vannak.
Put, ljudi, muzika i video|Route, people, music and video|Weg, Leute, Musik und Video|Út, emberek, zene és videó
{0}, mesto {1}|{0}, place {1}|{0}, Platz {1}|{0}, {1}. hely
Vodi karticu na vrh|Moves the card to the top|Bringt die Karte nach oben|Felülre viszi a kártyát
Gore: {0}|Up: {0}|Nach oben: {0}|Fel: {0}
Dole: {0}|Down: {0}|Nach unten: {0}|Le: {0}
Vrati redosled aplikacije|Back to the app's order|Standardreihenfolge|Az alkalmazás sorrendje
Prvi#red|First|Erster|Első
Prva#red|First|Erster|Első
Drugi#red|Second|Zweiter|Második
Druga#red|Second|Zweiter|Második
Treći#red|Third|Dritter|Harmadik
Treća#red|Third|Dritter|Harmadik
Četvrti#red|Fourth|Vierter|Negyedik
Četvrta#red|Fourth|Vierter|Negyedik
Poslednji#red|Last|Letzter|Utolsó
Poslednja#red|Last|Letzter|Utolsó
{0} u mesecu|{0} of the month|{0} im Monat|{0} a hónapban
Svake godine, {0}|Every year, {0}|Jedes Jahr, {0}|Minden évben, {0}
Do kog dana|Until when|Bis wann|Meddig
Bez kraja|No end|Ohne Ende|Nincs vége
Do tog dana nema nijednog ponavljanja. Pomeri kraj.|It never comes up before that day. Move the end.|Bis zu diesem Tag kommt es nie vor. Verschiebe das Ende.|Addig a napig egyszer sem fordul elő. Told el a végét.
Istorija i statistika|History and statistics|Verlauf und Statistik|Előzmények és statisztika
Istorija i statistika: {0}|History and statistics: {0}|Verlauf und Statistik: {0}|Előzmények és statisztika: {0}
Urađeno dana: {0}|Days done: {0}|Tage geschafft: {0}|Teljesített napok: {0}
{0}, oduzmi {1}|{0}, subtract {1}|{0}, {1} abziehen|{0}, levonás: {1}
Dodirni dan koji je ostao bez kvačice ili je ima greškom.|Tap a day that is missing its tick, or has one by mistake.|Tippe auf einen Tag, dem das Häkchen fehlt oder der es aus Versehen hat.|Koppints arra a napra, amelyről hiányzik a pipa, vagy tévedésből van rajta.
U proseku {0}{1} dnevno|{0}{1} a day on average|Im Schnitt {0}{1} am Tag|Naponta átlagosan {0}{1}
Zašto ti je ovo važno|Why this matters to you|Warum dir das wichtig ist|Miért fontos ez neked
Na primer: da imam snage za decu|For example: to have energy for my kids|Zum Beispiel: damit ich Kraft für die Kinder habe|Például: hogy legyen erőm a gyerekekhez
Po mesecima|By month|Nach Monaten|Havonta
Statistika je uz Pro|Statistics come with Pro|Statistik gibt es mit Pro|A statisztika a Pro része
Najduži niz, koliko držiš cilj, poređenje meseci i poslednjih 26 nedelja.|Your longest streak, how well you keep the goal, months compared and the last 26 weeks.|Längste Serie, wie gut du das Ziel hältst, Monate im Vergleich und die letzten 26 Wochen.|A leghosszabb sorozat, mennyire tartod a célt, hónapok összehasonlítva és az utolsó 26 hét.
Ovo piše i u podsetniku za naviku.|This also appears in the habit reminder.|Das steht auch in der Erinnerung an die Gewohnheit.|Ez a szokás emlékeztetőjében is megjelenik.
Šta je novo|What's new|Was ist neu|Újdonságok
Novine i alati koji su stigli|New things and tools that have arrived|Neues und neue Werkzeuge|Újdonságok és új eszközök
Novi alati|New tools|Neue Werkzeuge|Új eszközök
Ovu stranu uvek možeš da nađeš među alatima.|You can always find this page among the tools.|Diese Seite findest du immer bei den Werkzeugen.|Ezt az oldalt mindig megtalálod az eszközök között.
Istorija navike|Habit history|Verlauf einer Gewohnheit|Szokás előzményei
Ispravi bilo koji dan unazad godinu dana i zapiši zašto ti je navika važna.|Correct any day of the past year and note why the habit matters to you.|Korrigiere jeden Tag des letzten Jahres und notiere, warum dir die Gewohnheit wichtig ist.|Javítsd az elmúlt év bármely napját, és jegyezd fel, miért fontos neked a szokás.
Ponavljanje kako god treba|Repeat any way you need|Wiederholen, wie du es brauchst|Ismétlés, ahogy kell
Svakog prvog ponedeljka u mesecu, ili svaki dan do datuma koji izabereš.|Every first Monday of the month, or daily until a date you choose.|Jeden ersten Montag im Monat oder täglich bis zu einem Datum deiner Wahl.|Minden hónap első hétfőjén, vagy naponta egy általad választott dátumig.
Tvoj redosled kartica|Your card order|Deine Kartenreihenfolge|A kártyák saját sorrendje
Složi pregled tako da prvo vidiš ono što ti je važno.|Arrange the overview so you see what matters first.|Ordne die Übersicht so, dass du zuerst siehst, was dir wichtig ist.|Rendezd úgy az áttekintést, hogy először a fontosat lásd.
Utišaj sve podsetnike do dana koji izabereš, na primer na odmoru.|Silence all reminders until a day you choose, for example on holiday.|Schalte alle Erinnerungen bis zu einem Tag deiner Wahl stumm, zum Beispiel im Urlaub.|Némíts el minden emlékeztetőt egy választott napig, például nyaraláskor.
Kvačice na početnom ekranu|Ticks on the home screen|Häkchen auf dem Startbildschirm|Pipák a kezdőképernyőn
Obaveze, navike i kupovina se čekiraju sa widgeta, bez otvaranja aplikacije.|Tick off to-dos, habits and shopping from the widget, without opening the app.|Hake Aufgaben, Gewohnheiten und Einkäufe im Widget ab, ohne die App zu öffnen.|Pipáld ki a teendőket, szokásokat és a bevásárlást a widgetről, az app megnyitása nélkül.
Dugmad na podsetniku|Buttons on reminders|Knöpfe an der Erinnerung|Gombok az emlékeztetőn
Završeno, Za 10 min ili Sutra, pravo sa obaveštenja.|Done, In 10 min or Tomorrow, straight from the notification.|Erledigt, In 10 Min. oder Morgen, direkt aus der Benachrichtigung.|Kész, 10 perc múlva vagy Holnap, közvetlenül az értesítésről.
Navike sa količinom|Habits with an amount|Gewohnheiten mit Menge|Szokások mennyiséggel
Na primer 20 strana ili 2 litra, i samo danima koje izabereš.|For example 20 pages or 2 litres, and only on the days you choose.|Zum Beispiel 20 Seiten oder 2 Liter, und nur an den Tagen deiner Wahl.|Például 20 oldal vagy 2 liter, és csak az általad választott napokon.
Odvojen od dana kad planiraš da radiš. Dodaj ga u izmeni obaveze.|Separate from the day you plan to work on it. Add it when editing a to-do.|Getrennt von dem Tag, an dem du daran arbeiten willst. Füge sie beim Bearbeiten der Aufgabe hinzu.|Külön a naptól, amikor dolgozni tervezel rajta. A teendő szerkesztésekor add meg.
Kupovina po policama|Shopping by aisle|Einkauf nach Regalen|Bevásárlás polcok szerint
Spisak se sam složi redom kojim ideš kroz prodavnicu.|The list sorts itself the way you walk through the store.|Die Liste ordnet sich so, wie du durch den Laden gehst.|A lista abban a sorrendben áll össze, ahogy a boltban haladsz.
Pločica u brzim podešavanjima telefona, prečice na ikoni i „Dodaj u Pregled” za označen tekst.|A tile in the phone's quick settings, shortcuts on the icon and “Add to Pregled” for selected text.|Eine Kachel in den Schnelleinstellungen, Kurzbefehle am Symbol und „Zu Pregled hinzufügen“ für markierten Text.|Csempe a telefon gyorsbeállításaiban, gyorsparancsok az ikonon és „Hozzáadás: Pregled” a kijelölt szöveghez.
Pitaj za svoje stvari|Ask about your own things|Frag nach deinen Sachen|Kérdezz a saját dolgaidról
„Kad ističe pasoš?” ili „Ko mi duguje?” Asistent odgovara iz alata na telefonu.|“When does my passport expire?” or “Who owes me?” The assistant answers from the tools on your phone.|„Wann läuft mein Reisepass ab?“ oder „Wer schuldet mir Geld?“ Der Assistent antwortet aus den Werkzeugen auf dem Handy.|„Mikor jár le az útlevelem?” vagy „Ki tartozik nekem?” Az asszisztens a telefonon lévő eszközökből válaszol.
Jedna rečenica je dosta|One sentence is enough|Ein Satz genügt|Elég egy mondat
„Marko mi duguje 1500” ide pravo u Ko kome duguje.|“Marko owes me 1500” goes straight to Who owes whom.|„Marko schuldet mir 1500“ landet direkt bei Wer schuldet wem.|„Marko tartozik nekem 1500-zal” egyenesen a Ki kinek tartozik közé kerül.
Novina: {0}|New things: {0}|Neuerungen: {0}|Újdonságok: {0}
Škola|School|Schule|Iskola
Prijatelji|Friends|Freunde|Barátok
Sport|Sport|Sport|Sport
Priroda|Nature|Natur|Természet
Film i serije|Films and series|Filme und Serien|Filmek és sorozatok
Dobra hrana|Good food|Gutes Essen|Jó étel
Gužva|Rush|Hektik|Rohanás
Stres|Stress|Stress|Stressz
Bolest|Illness|Krankheit|Betegség
Šta je bilo tog dana|What the day was about|Was an dem Tag war|Mi történt aznap
Dodaj svoje|Add your own|Eigenes hinzufügen|Saját hozzáadása
Dodaj: pecanje|Add: fishing|Neu: Angeln|Hozzáadás: horgászat
Nekad na ovaj dan|This day in the past|Dieser Tag früher|Ezen a napon régen
Najčešće, {0}|Most often, {0}|Am häufigsten, {0}|Leggyakrabban, {0}
Podseti me uveče da upišem dan|Remind me in the evening to log the day|Erinnere mich abends, den Tag einzutragen|Este emlékeztess, hogy beírjam a napot
Ne podsećaj me|Don't remind me|Nicht erinnern|Ne emlékeztess
Jedan dodir je dosta. Dnevnik ostaje na telefonu.|One tap is enough. The diary stays on your phone.|Ein Tippen genügt. Das Tagebuch bleibt auf dem Handy.|Egy koppintás elég. A napló a telefonon marad.
Lošiji su ti dani kad je tu: {0}.|Your days are worse with: {0}.|Deine Tage sind schlechter mit: {0}.|Rosszabbak a napjaid, ha ott van: {0}.
Dnevnik zna šta je bilo|The diary knows what happened|Das Tagebuch weiß, was war|A napló tudja, mi történt
Označi šetnju, prijatelje ili gužvu, pa vidi uz šta su ti dani bolji.|Mark a walk, friends or a rush and see what goes with your better days.|Markiere Spaziergang, Freunde oder Hektik und sieh, was zu deinen besseren Tagen gehört.|Jelöld meg a sétát, a barátokat vagy a rohanást, és lásd, mihez kötődnek a jobb napjaid.
Trening po planu|Workouts by plan|Training nach Plan|Edzés terv szerint
Vežbe i serije redom, odmor koji se sam odbrojava i predlog težine.|Exercises and sets in order, a rest timer that starts itself and a suggested weight.|Übungen und Sätze der Reihe nach, eine Pause, die von selbst zählt, und ein Gewichtsvorschlag.|Gyakorlatok és sorozatok sorban, magától induló pihenő és súlyjavaslat.
Plan treninga|Workout plan|Trainingsplan|Edzésterv
Celo telo|Full body|Ganzkörper|Teljes test
Gornji deo|Upper body|Oberkörper|Felsőtest
Donji deo|Lower body|Unterkörper|Alsótest
Kod kuće, bez tegova|At home, no weights|Zu Hause, ohne Gewichte|Otthon, súlyok nélkül
Naziv plana|Plan name|Name des Plans|A terv neve
Na primer: ponedeljak, noge|For example: Monday, legs|Zum Beispiel: Montag, Beine|Például: hétfő, láb
Serije i ponavljanja|Sets and reps|Sätze und Wiederholungen|Sorozatok és ismétlések
{0}, serije|{0}, sets|{0}, Sätze|{0}, sorozat
{0}, ponavljanja|{0}, reps|{0}, Wiederholungen|{0}, ismétlés
{0}, pomeri gore|{0}, move up|{0}, nach oben|{0}, feljebb
Dodaj vežbu|Add an exercise|Übung hinzufügen|Gyakorlat hozzáadása
Dodaj bar jednu vežbu.|Add at least one exercise.|Füge mindestens eine Übung hinzu.|Adj hozzá legalább egy gyakorlatot.
Moj plan|My plan|Mein Plan|Saját terv
Još planova|More plans|Weitere Pläne|További tervek
Izaberi gotov ili napravi svoj|Pick a ready one or make your own|Wähle einen fertigen oder erstelle deinen eigenen|Válassz egy készet, vagy készíts sajátot
Pregled onda vodi redom kroz vežbe i pamti dokle se stiglo.|Pregled then takes you through the exercises and remembers where you are.|Pregled führt dich dann durch die Übungen und merkt sich, wo du bist.|A Pregled ezután végigvezet a gyakorlatokon, és megjegyzi, hol tartasz.
Svoj plan|Own plan|Eigener Plan|Saját terv készítése
Serija {0} od {1}|Set {0} of {1}|Satz {0} von {1}|{0}. sorozat, összesen {1}
Poslednji put {0}|Last time {0}|Zuletzt {0}|Utoljára: {0}
Odmor između serija|Rest between sets|Pause zwischen den Sätzen|Pihenő a sorozatok között
Bez#odmor|None|Ohne|Nincs
Odmor je gotov|Rest is over|Pause vorbei|Vége a pihenőnek
Sledi: {0}|Next: {0}|Als Nächstes: {0}|Következik: {0}
Vreme je za sledeću seriju.|Time for the next set.|Zeit für den nächsten Satz.|Ideje a következő sorozatnak.
Plan: {0} × {1}|Plan: {0} × {1}|Plan: {0} × {1}|Terv: {0} × {1}
Plan: {0} × {1}. Prošli put je sve izašlo, pa probaj {2} kg.|Plan: {0} × {1}. Last time every set went to the end, so try {2} kg.|Plan: {0} × {1}. Letztes Mal hat alles geklappt, also probiere {2} kg.|Terv: {0} × {1}. Múltkor minden sikerült, ezért próbáld meg: {2} kg.
Na šipku sa svake strane: {0}|On the bar, each side: {0}|Auf die Stange, je Seite: {0}|A rúdra oldalanként: {0}
Najviše za jedno ponavljanje, procena: {0} kg|Estimated one-rep max: {0} kg|Geschätztes Maximum für eine Wiederholung: {0} kg|Becsült maximum egy ismétlésre: {0} kg
U redu|OK|OK|Rendben
Skloni {0}|Remove {0}|{0} entfernen|{0} eltávolítása
Dodaj datum koji čekaš.|Add a date you look forward to.|Füge ein Datum hinzu, auf das du wartest.|Adj hozzá egy dátumot, amit vársz.
Widgeti Voda i Odbrojavanje|Water and Countdown widgets|Widgets Wasser und Countdown|Víz és Visszaszámláló widget
Dodaj čašu jednim dodirom sa početnog ekrana i vidi koliko je dana do onoga što čekaš.|Add a glass with one tap from the home screen and see how many days are left until what you look forward to.|Füge ein Glas mit einem Tippen vom Startbildschirm hinzu und sieh, wie viele Tage es noch bis zu deinem Ereignis sind.|Adj hozzá egy pohárral egy koppintással a kezdőképernyőről, és lásd, hány nap van hátra addig, amit vársz.
Izvod iz banke|Bank statement|Kontoauszug|Bankszámlakivonat
Plaćanja iz CSV fajla u troškove|Payments from a CSV file into spending|Zahlungen aus einer CSV-Datei in die Ausgaben|Fizetések CSV-fájlból a kiadásokba
Uvezi izvod iz banke|Import a bank statement|Kontoauszug importieren|Bankszámlakivonat importálása
Dodir na naziv menja grupu za sve troškove tog naziva. Pregled je pamti i za ubuduće.|Tap a name to change the category for every expense with that name. Pregled remembers it for next time.|Ein Tippen auf den Namen ändert die Gruppe für alle Ausgaben mit diesem Namen. Pregled merkt sie sich.|A névre koppintva az összes ilyen nevű kiadás csoportja megváltozik. A Pregled megjegyzi.
Menja grupu|Changes the category|Ändert die Gruppe|Megváltoztatja a csoportot
Novo: {0}|New: {0}|Neu: {0}|Új: {0}
Redova koji nisu plaćanje: {0}|Rows that aren't payments: {0}|Zeilen ohne Zahlung: {0}|Nem fizetést tartalmazó sorok: {0}
Sa budućim datumom, preskače se: {0}|With a future date, skipped: {0}|Mit Datum in der Zukunft, übersprungen: {0}|Jövőbeli dátummal, kihagyva: {0}
Sve je već upisano|Everything is already there|Alles ist schon eingetragen|Már minden be van írva
To je Excel ili ZIP. U aplikaciji banke izaberi izvoz u CSV.|That's Excel or a ZIP. Choose CSV export in your bank's app.|Das ist Excel oder ein ZIP. Wähle in der Bank-App den CSV-Export.|Ez Excel vagy ZIP. A bank alkalmazásában válaszd a CSV-exportot.
To je PDF, a iz njega se iznosi ne čitaju pouzdano. Izaberi izvoz u CSV.|That's a PDF, and amounts can't be read from it reliably. Choose CSV export.|Das ist ein PDF, daraus lassen sich Beträge nicht zuverlässig lesen. Wähle den CSV-Export.|Ez PDF, abból az összegek nem olvashatók megbízhatóan. Válaszd a CSV-exportot.
U aplikaciji ili na sajtu banke izaberi izvod ili promet, pa izvoz u CSV. Fajl ostaje na telefonu i nigde se ne šalje.|In your bank's app or website, open statements or transactions and export them as CSV. The file stays on your phone and isn't sent anywhere.|Öffne in der App oder auf der Website deiner Bank Umsätze oder Auszüge und exportiere sie als CSV. Die Datei bleibt auf dem Handy und wird nirgendwohin gesendet.|A bankod alkalmazásában vagy oldalán nyisd meg a kivonatot vagy a forgalmat, és exportáld CSV-be. A fájl a telefonon marad, sehová nem küldjük.
U fajlu nema minusa, pa se sve računa kao trošak. Skini kvačicu sa onoga što je stiglo.|The file has no minus signs, so everything counts as spending. Untick what came in.|Die Datei enthält keine Minuszeichen, also zählt alles als Ausgabe. Entferne das Häkchen bei Eingängen.|A fájlban nincs mínuszjel, ezért minden kiadásnak számít. Vedd ki a pipát a beérkezett tételeknél.
U tom fajlu ne vidim kolone sa datumom i iznosom.|I can't see date and amount columns in that file.|In dieser Datei sehe ich keine Spalten mit Datum und Betrag.|Ebben a fájlban nem látok dátum- és összegoszlopot.
Upiši i prihode: {0}|Add income too: {0}|Auch Einnahmen eintragen: {0}|Bevételek beírása is: {0}
Već upisano, preskače se: {0}|Already there, skipped: {0}|Schon eingetragen, übersprungen: {0}|Már be van írva, kihagyva: {0}
Izaberi CSV fajl, a Pregled upiše samo ono čega još nema i zapamti grupu za svako mesto.|Pick a CSV file and Pregled adds only what isn't there yet and remembers the category for each place.|Wähle eine CSV-Datei, und Pregled trägt nur ein, was noch fehlt, und merkt sich die Gruppe für jeden Ort.|Válassz egy CSV-fájlt, a Pregled csak azt írja be, ami még hiányzik, és megjegyzi a helyek csoportját.
`;
/** Oblici uz broj: jednina i množina. Prazno znači da ostaje samo broj. */
export const COUNTS: Record<string, [string, string][]> = {
  trošak: [['expense', 'expenses'], ['Ausgabe', 'Ausgaben'], ['kiadás', 'kiadás']], vežba: [['exercise', 'exercises'], ['Übung', 'Übungen'], ['gyakorlat', 'gyakorlat']], serija: [['set', 'sets'], ['Satz', 'Sätze'], ['sorozat', 'sorozat']],
  obrok: [['meal', 'meals'], ['Mahlzeit', 'Mahlzeiten'], ['étkezés', 'étkezés']],
  'radni dan': [['work day', 'work days'], ['Arbeitstag', 'Arbeitstage'], ['munkanap', 'munkanap']],
  namirnica: [['item', 'items'], ['Lebensmittel', 'Lebensmittel'], ['élelmiszer', 'élelmiszer']],
  beleška: [['note', 'notes'], ['Notiz', 'Notizen'], ['jegyzet', 'jegyzet']],
  osoba: [['person', 'people'], ['Person', 'Personen'], ['fő', 'fő']],
  kartica: [['flashcard', 'flashcards'], ['Karte', 'Karten'], ['kártya', 'kártya']],
  odgovor: [['answer', 'answers'], ['Antwort', 'Antworten'], ['válasz', 'válasz']],
  'završena obaveza': [['finished to-do', 'finished to-dos'], ['erledigte Aufgabe', 'erledigte Aufgaben'], ['elvégzett teendő', 'elvégzett teendő']],
  ocena: [['grade', 'grades'], ['Note', 'Noten'], ['jegy', 'jegy']],
  red: [['line', 'lines'], ['Zeile', 'Zeilen'], ['sor', 'sor']],
  jelo: [['meal', 'meals'], ['Gericht', 'Gerichte'], ['étel', 'étel']],
  šablon: [['template', 'templates'], ['Vorlage', 'Vorlagen'], ['sablon', 'sablon']],
  kvačica: [['tick', 'ticks'], ['Haken', 'Haken'], ['pipa', 'pipa']], cvet: [['flower', 'flowers'], ['Blume', 'Blumen'], ['virág', 'virág']], medalja: [['medal', 'medals'], ['Medaille', 'Medaillen'], ['érem', 'érem']], cifra: [['digit', 'digits'], ['Ziffer', 'Ziffern'], ['számjegy', 'számjegy']], posao: [['job', 'jobs'], ['Auftrag', 'Aufträge'], ['munka', 'munka']],
  čaša: [['glass', 'glasses'], ['Glas', 'Gläser'], ['pohár', 'pohár']],
  korak: [['step', 'steps'], ['Schritt', 'Schritte'], ['lépés', 'lépés']], obaveza: [['to-do', 'to-dos'], ['Aufgabe', 'Aufgaben'], ['teendő', 'teendő']], stavka: [['item', 'items'], ['Eintrag', 'Einträge'], ['tétel', 'tétel']], dan: [['day', 'days'], ['Tag', 'Tage'], ['nap', 'nap']],
  godinu: [['', ''], ['', ''], ['', '']], godina: [['year', 'years'], ['Jahr', 'Jahre'], ['év', 'év']], događaj: [['event', 'events'], ['Termin', 'Termine'], ['esemény', 'esemény']], mesec: [['month', 'months'], ['Monat', 'Monate'], ['hónap', 'hónap']], nedelju: [['week', 'weeks'], ['Woche', 'Wochen'], ['hét', 'hét']], nedelja: [['week', 'weeks'], ['Woche', 'Wochen'], ['hét', 'hét']], vest: [['story', 'stories'], ['Nachricht', 'Nachrichten'], ['hír', 'hír']], razgovor: [['chat', 'chats'], ['Chat', 'Chats'], ['beszélgetés', 'beszélgetés']],
  'propušten dan': [['missed day', 'missed days'], ['verpasster Tag', 'verpasste Tage'], ['kihagyott nap', 'kihagyott nap']], oživljavanje: [['revive', 'revives'], ['Rettung', 'Rettungen'], ['újraélesztés', 'újraélesztés']], 'dan zaredom': [['day in a row', 'days in a row'], ['Tag in Folge', 'Tage in Folge'], ['nap egymás után', 'nap egymás után']], poen: [['point', 'points'], ['Punkt', 'Punkte'], ['pont', 'pont']], minut: [['minute', 'minutes'], ['Minute', 'Minuten'], ['perc', 'perc']], put: [['use', 'uses'], ['Mal', 'Mal'], ['alkalom', 'alkalom']], 'obaveza završena': [['to-do done', 'to-dos done'], ['Aufgabe erledigt', 'Aufgaben erledigt'], ['teendő kész', 'teendő kész']],
};

// Spisak svih alata, pretraga, omiljeni i „otvori …” iz asistenta. Čista logika.
import { reached, type Quits } from "./bez.ts";
import { type Plants, thirsty } from "./biljke.ts";
import { type Circle, toCall } from "./krug.ts";
import { late, lentText, type Lents } from "./pozajmljeno.ts";
import type { UI } from "./glyphs.ts";
import { plain } from "./assistant.ts";
import { dayKey, hhmm } from "./brief.ts";
import { plural, tr } from "./i18n.ts";
import { active, type Challenges, stateOf } from "./izazovi.ts";
import { type Decks, dueOf } from "./kartice.ts";
import { type Grades, toExam } from "./ocene.ts";
import { byDate, type Pantry } from "./ostava.ts";
import { type Letters, ready } from "./pismo.ts";
import { mealsFor, type Menu } from "./meni.ts";
import { dueThings, type Things } from "./poslednji.ts";
import { type Routines, runOf } from "./rutine.ts";
import { thisMonday, timeToPlan, type Weeks } from "./nedelja.ts";
import { inDays, type Special } from "./dates.ts";
import { daysTo, type Papers } from "./dokumenta.ts";
import { CARE, type Pets, upcoming } from "./ljubimci.ts";
import { long, minutes, running, type Work } from "./radno.ts";
import { due, type Home } from "./kucni.ts";
import { live, type Times } from "./projekti.ts";
import { type Gifts, toBuy } from "./pokloni.ts";
import { type Trips, whenOf } from "./putovanja.ts";
import { clockOf, type Fasts } from "./post.ts";
import { open as openWishes, type Wishes } from "./zelje.ts";

export type ProWin =
  | "slozi"
  | "cilj"
  | "izvestaj"
  | "fokus"
  | "dnevnik"
  | "niz"
  | "voda"
  | "kraj"
  | "sabloni"
  | "alati"
  | "danas"
  | "raspored"
  | "energija"
  | "trening"
  | "kofein"
  | "lekovi"
  | "brojaci"
  | "ciljevi"
  | "pomeri"
  | "igre"
  | "mapa"
  | "horoskop"
  | "ciklus"
  | "hrana"
  | "trka"
  | "spremnost"
  | "matrica"
  | "dugovi"
  | "kartice"
  | "post"
  | "smene"
  | "casovi"
  | "meni"
  | "poslednji"
  | "pakovanje"
  | "auto"
  | "garancije"
  | "disanje"
  | "izazovi"
  | "tajmeri"
  | "zelje"
  | "gledam"
  | "mesec"
  | "uradjeno"
  | "ostava"
  | "ocene"
  | "pismo"
  | "odluka"
  | "rutine"
  | "godina"
  | "znacke"
  | "pretplate"
  | "mere"
  | "nedelja"
  | "putovanja"
  | "pokloni"
  | "merenja"
  | "kucni"
  | "sad"
  | "radno"
  | "stednja"
  | "kredit"
  | "dokumenta"
  | "hitno"
  | "svet"
  | "beba"
  | "ljubimci"
  | "selidba"
  | "odmor"
  | "tabla"
  | "proslava"
  | "klub"
  | "qr"
  | "plata"
  | "brojila"
  | "projekti"
  | "telo"
  | "vise"
  | "jednom"
  | "izvoz"
  | "crkva"
  | "rodjendani"
  | "bilans"
  | "uporedi"
  | "biljke"
  | "bez"
  | "pozajmljeno"
  | "krug"
  | "pametne"
  | "slobodan"
  | "napolju"
  | "novo"
  | "izvod";
export type Tool = [ProWin, string, keyof typeof UI, string, boolean?];
export const GROUPS: [string, Tool[]][] = [
  [
    "Dan",
    [
      ["danas", "Moj dan", "biljka", "Krugovi, tri najvažnije i bašta"],
      ["sad", "Šta sad?", "munja", "Imaš 15 minuta? Evo šta staje"],
      ["rutine", "Rutine", "koraci2", "Jutro i veče, korak po korak"],
      ["nedelja", "Plan nedelje", "pregled", "Ostalo, puni dani i tri cilja"],
      ["raspored", "Raspored#dan", "raspored", "Dan po satima, prevlačenjem"],
      [
        "mesec",
        "Mesec#kalendar",
        "kalendar",
        "Ceo mesec, troškovi, navike i raspoloženje",
      ],
      ["uradjeno", "Urađeno", "kvaka", "Sve završeno, po danima"],
      ["energija", "Energija", "baterija", "Lakši dan kad nemaš snage"],
      [
        "projekti",
        "Gde ide vreme",
        "stoperica",
        "Pokreni i vidi koliko na šta ide",
      ],
      ["matrica", "Matrica", "matrica", "Hitno, važno i ono što može da čeka"],
      ["tabla", "Tabla", "tabla", "Čeka, radi se, gotovo"],
      ["slozi", "Složi mi dan", "sat", "Obaveze u slobodno vreme", true],
      ["pametne", "Pametne liste", "levak", "Spiskovi koji se sami pune"],
      [
        "slobodan",
        "Kad mogu",
        "termini",
        "Slobodni termini, spremni za poruku",
      ],
      [
        "napolju",
        "Kad napolje",
        "suncobran",
        "Najbolje vreme za šetnju, veš ili roštilj",
      ],
      [
        "vise",
        "Više odjednom",
        "slojevi",
        "Označi, pa pomeri, složi u listu ili završi",
      ],
      ["jednom", "Jednog dana", "sijalica", "Ideje i planovi bez datuma"],
      ["kraj", "Završi dan", "san", "Šta ostaje za sutra"],
      ["sabloni", "Šabloni", "kopiraj", "Spiskovi koje ponavljaš"],
      ["odmor", "Godišnji odmor", "odmor", "Praznici i kako da ih spojiš"],
      ["smene", "Smene", "smena", "Obrazac, zamene i sati"],
      ["radno", "Radno vreme", "sat", "Dolazak, pauza, sati i satnica"],
      ["casovi", "Raspored časova", "skola", "Škola i fakultet, A i B nedelja"],
      ["ocene", "Ocene i ispiti", "ocena", "Prosek, cilj i dani za učenje"],
      ["izvoz", "Izvoz", "izvoz", "Excel, kalendar ili običan tekst"],
      ["selidba", "Preseli se", "selidba", "Obaveze iz druge aplikacije"],
    ],
  ],
  [
    "Kuća i put",
    [
      ["crkva", "Crkveni kalendar", "sveca", "Praznici, postovi i slava"],
      [
        "rodjendani",
        "Rođendani iz kontakata",
        "torta",
        "Svi odjednom, iz jednog fajla",
      ],
      ["proslava", "Proslava", "proslava", "Gosti, troškovi i šta kad treba"],
      ["krug", "Ostani u kontaktu", "krug", "Kome se dugo ne javljaš"],
      ["pozajmljeno", "Pozajmljeno", "ruke", "Šta je kod koga i do kada"],
      ["qr", "QR kod", "qr", "Wi-Fi za goste, kontakt ili veza"],
      ["kucni", "Kućni poslovi", "metla", "Soba po soba, i ko je na redu"],
      ["beba", "Beba", "beba", "Obroci, san i pelene"],
      ["ljubimci", "Ljubimci", "sapa", "Vakcina, zaštita i težina"],
      ["biljke", "Biljke", "saksija", "Ko je žedan, i zimi ređe"],
      ["brojila", "Brojila", "brojilo", "Struja, voda i gas po mesecu"],
      ["tajmeri", "Tajmeri", "alarm", "Pet odjednom, svaki sa imenom"],
      ["meni", "Meni i recepti", "lonac", "Jela za nedelju i spisak"],
      ["ostava", "Ostava", "tegla", "Šta ističe i šta potrošiti prvo"],
      ["poslednji", "Poslednji put", "vraceno", "Filter, zubar, posteljina"],
      ["putovanja", "Putovanja", "avion", "Plan po danima i trošak puta"],
      ["pokloni", "Pokloni", "masna", "Ideje pred rođendane"],
      ["pakovanje", "Pakovanje", "kofer", "Spisak za put koji se sam sastavi"],
      ["auto", "Auto", "auto", "Gorivo, servis i registracija"],
      ["garancije", "Garancije", "stit", "Do kada važe i gde je račun"],
      [
        "dokumenta",
        "Dokumenta",
        "isprava",
        "Kad ističu pasoš, dozvola i kartice",
      ],
      ["svet", "Svet", "globus", "Koliko je sati negde drugde"],
    ],
  ],
  [
    "Novac",
    [
      ["plata", "Do plate", "novcanik", "Koliko danas smeš da potrošiš"],
      ["bilans", "Bilans", "vaga2", "Šta je stiglo, otišlo i ostalo"],
      ["izvod", "Izvod iz banke", "banka", "Plaćanja iz CSV fajla u troškove"],
      ["stednja", "Štednja", "koverta2", "Koverte koje popunjavaš polako"],
      ["kredit", "Kredit", "procenat", "Rata, kamata i ranija otplata"],
      ["dugovi", "Ko kome duguje", "dug", "I deljenje računa"],
      [
        "pretplate",
        "Pretplate",
        "kartica",
        "Koliko koštaju godišnje i šta otkazati",
      ],
      ["uporedi", "Uporedi cene", "cenovnik", "Koje pakovanje je jeftinije"],
      ["zelje", "Lista želja", "poklon", "Sačekaj, pa odluči da li ti treba"],
      ["klub", "Klub kartice", "barkod", "Kartice popusta, spremne za kasu"],
    ],
  ],
  [
    "Telo",
    [
      ["spremnost", "Spremnost", "srce", "Koliko si danas za napor"],
      ["trka", "Trčanje", "ruta", "GPS put, tempo i kilometri"],
      ["trening", "Trening", "teg", "Serije, mišići i rekordi"],
      ["hrana", "Hrana", "hrana", "Kalorije, proteini i trener"],
      ["post", "Post", "pesak", "Koliko sati bez jela"],
      ["voda", "Voda", "kap", "Čaše za danas"],
      ["kofein", "Kofein", "solja", "Koliko ga ostaje pred san"],
      ["lekovi", "Vitamini i lekovi", "pilula", "Uzeto, i u koliko sati"],
      ["ciklus", "Ciklus", "ciklus", "Kalendar, procena i simptomi"],
      ["merenja", "Merenja", "merac", "Pritisak, šećer i temperatura"],
      ["telo", "Težina i obimi", "vaga", "Kretanje, a ne dnevni skokovi"],
      [
        "hitno",
        "Za hitne slučajeve",
        "krst",
        "Krvna grupa, alergije i koga zvati",
      ],
      ["brojaci", "Brojači", "zbir", "Strane, proteini, šetnja"],
    ],
  ],
  [
    "Napredak",
    [
      ["novo", "Šta je novo", "iskra", "Novine i alati koji su stigli"],
      ["ciljevi", "Ciljevi", "cilj", "Zarada, štednja, težina"],
      ["niz", "Niz i poeni", "vatra", "Dani zaredom i godina"],
      [
        "godina",
        "Godina u brojevima",
        "kalendar",
        "Sve što je stalo u jednu godinu",
      ],
      ["znacke", "Značke", "medalja", "Bronza, srebro i zlato"],
      ["izazovi", "Izazovi", "zastava", "Jedna stvar svaki dan, 7 do 100 dana"],
      ["bez", "Bez toga", "prekid", "Dani bez cigareta, slatkiša i sličnog"],
      ["cilj", "Cilj u plan", "iskra", "AI ga podeli na korake", true],
      ["izvestaj", "Tvoja nedelja", "kvaka", "Šta je urađeno", true],
      ["pomeri", "Po meri", "podesi", "Tri pitanja, pa predlog"],
    ],
  ],
  [
    "Glava",
    [
      ["fokus", "Fokus", "meta", "Odbrojavanje za jednu stvar"],
      ["dnevnik", "Dnevnik", "knjiga", "Kakav je bio dan"],
      ["pismo", "Pismo sebi", "koverta", "Otvara se tek za mesec ili godinu"],
      ["mere", "Pretvarač mera", "lenjir", "Milje, unce, šolje i stepeni"],
      ["odluka", "Odluka", "tocak", "Točak koji bira umesto tebe"],
      ["disanje", "Disanje", "vetar", "Par minuta da se smiriš"],
      ["kartice", "Kartice", "spil", "Učenje reči i ispita"],
      ["gledam", "Čitam i gledam", "polica", "Knjige, serije i filmovi"],
      ["igre", "Igre za glavu", "igra", "Račun i pamćenje"],
      ["mapa", "Mapa beleški", "mreza", "Kako su povezane", true],
      ["horoskop", "Horoskop", "zvezda", "Tvoj znak i mesečeve mene"],
    ],
  ],
];
export const TOOLS: Tool[] = GROUPS.flatMap((g) => g[1]);
export const PROBANO = "probano",
  NO_TRIED: { l: ProWin[] } = { l: [] };
/** Jedan alat dnevno koji još nije otvoren. Zdravlje i dugovi se ne nude sami, a ni ono što traži Pro. */
export function tryToday(
  tried: ProWin[],
  now: Date,
  plus: boolean,
): Tool | undefined {
  const skip = new Set<ProWin>([
      ...tried,
      ...QUIET,
      "hitno",
      "novo",
      "hrana",
      "post",
      "selidba",
      "izvoz",
      "rodjendani",
      "uporedi",
    ]),
    l = TOOLS.filter((t) => !skip.has(t[0]) && (plus || !t[4])),
    day = Math.floor((now.getTime() - now.getTimezoneOffset() * 6e4) / 864e5);
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let by = 7;
  while (l.length > 1 && gcd(by, l.length) > 1) by++;
  /* korak bez zajedničkog delioca, da svaki dođe na red */ return l.length
    ? l[(day * by) % l.length]
    : undefined;
}
/** Gotovi izbori omiljenih, da se ne bira među svima odjednom. */
export const PACKS: { name: string; icon: Tool[2]; tools: ProWin[] }[] = [
  {
    name: "Škola i fakultet",
    icon: "skola",
    tools: ["casovi", "ocene", "kartice", "fokus", "gledam", "raspored"],
  },
  {
    name: "Posao",
    icon: "posao",
    tools: ["smene", "radno", "nedelja", "matrica", "fokus", "svet"],
  },
  {
    name: "Porodica",
    icon: "beba",
    tools: ["beba", "ljubimci", "kucni", "meni", "pokloni", "hitno"],
  },
  {
    name: "Kuća i novac",
    icon: "kuca",
    tools: ["plata", "kucni", "ostava", "pretplate", "dugovi", "stednja"],
  },
  {
    name: "Zdravlje i sport",
    icon: "srce",
    tools: ["trening", "trka", "hrana", "voda", "spremnost", "merenja"],
  },
  {
    name: "Mir u glavi",
    icon: "biljka",
    tools: ["dnevnik", "disanje", "rutine", "pismo", "danas", "izazovi"],
  },
];
export const PINS = "alati",
  NO_PINS: { l: ProWin[] } = { l: [] },
  MOST_PINS = 6;
export const pin = (l: ProWin[], k: ProWin): ProWin[] =>
  l.includes(k) ? l.filter((q) => q !== k) : [...l, k].slice(-MOST_PINS);
/** Četiri poslednja otvorena alata, za brz povratak. */
export const SKORIJE = "skorije",
  lately = (l: ProWin[], k: ProWin): ProWin[] =>
    TOOLS.some((t) => t[0] === k)
      ? [k, ...l.filter((q) => q !== k)].slice(0, 4)
      : l;
/** Omiljeni redom kojim su dodati. Nepoznati iz stare kopije se preskaču. */
export const pinned = (l: ProWin[]): Tool[] =>
  l.flatMap((k) => TOOLS.filter((t) => t[0] === k));
/** Ime ovih alata se ne vidi van aplikacije, ni kad stoje među omiljenima. */
const QUIET: ProWin[] = [
  "izvod",
  "ciklus",
  "crkva",
  "telo",
  "merenja",
  "lekovi",
  "spremnost",
  "dugovi",
  "kredit",
  "plata",
  "bilans",
  "bez",
];
/** Prečice kad se drži ikona aplikacije: uvek upis i asistent, pa dva omiljena. Alati uz Pro nemaju svoju adresu. */
export function launcher(
  pins: ProWin[],
): { id: string; label: string; icon: "plus" | "glas" | "alat" }[] {
  const own = pinned(pins)
      .filter((t) => !t[4] && !QUIET.includes(t[0]))
      .map((t) => ({
        id: t[0] as string,
        label: tr(t[1]),
        icon: "alat" as const,
      })),
    rest = [
      { id: "kupovina", label: tr("Kupovina"), icon: "alat" as const },
      { id: "fokus", label: tr("Fokus"), icon: "alat" as const },
    ].filter((q) => !own.some((o) => o.id === q.id));
  return [
    { id: "dodaj", label: tr("Nova obaveza"), icon: "plus" },
    { id: "asistent", label: tr("Asistent"), icon: "glas" },
    ...[...own, ...rest].slice(0, 2),
  ];
}
const flat = (s: string) =>
  plain(s)
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
/** Reči po kojima se alat traži, pored naziva i opisa. */
const ALSO: Partial<Record<ProWin, string>> = {
  izvod: "csv, uvoz, promet, kartica, račun u banci, plaćanja, revolut, import",
  novo: "novosti, verzija, ažuriranje, izmene, update, changelog",
  slobodan: "termin, sastanak, dogovor, slobodno vreme, zakaži",
  napolju: "šetnja, veš, pranje auta, bicikl, roštilj, prognoza",
  pametne: "filter, filteri, sačuvana pretraga, pravila",
  krug: "prijatelji, porodica, poziv, zvati, čuti se, ljudi, baka",
  pozajmljeno: "pozajmica, knjiga, alat, vrati, posuđeno",
  biljke: "cveće, saksije, zalivanje, bašta",
  bez: "pušenje, cigarete, alkohol, slatkiši, navika, prestanak, ostavljanje",
  bilans: "prihodi, zarada, plata, budžet, uštedeo, troškovi po mesecima",
  uporedi: "cena po kilogramu, litru, popust, pakovanje, prodavnica",
  crkva:
    "slava, post, posno, mrsno, praznici, uskrs, vaskrs, pravoslavni, katolički",
  rodjendani: "kontakti, vcf, vcard, imenik",
  izvoz: "csv, excel, ics, tabela, export, sheets, podaci",
  vise: "označi, izaberi više, pomeri sve, bulk",
  jednom: "someday, ideje, bez datuma, nekad, inbox",
  projekti: "merenje vremena, štoperica, projekat, sati, učenje",
  telo: "težina, kilaža, vaga, struk, kilogrami, mere",
  plata: "budžet, plata, prihod, koliko smem da potrošim, novac",
  brojila: "struja, voda, gas, grejanje, potrošnja, strujomer, vodomer",
  klub: "barkod, popust, lojalnost, kartice popusta, novčanik",
  qr: "wifi, lozinka, kod, barkod, kontakt",
  tabla: "kanban, projekat, kolone",
  proslava: "rođendan, svadba, slava, krštenje, žurka, gosti, pozivnice",
  odmor: "godišnji, slobodni dani, praznici, neradni dani, raspust, slava",
  selidba:
    "todoist, ticktick, google tasks, trello, keep, kalendar, uvoz, uvezi, ics, csv, prebaci",
  dugovi: "dugovi, pozajmice",
  trening: "teretana, vežbe",
  hrana: "kalorije, dijeta",
  kofein: "kafa",
  lekovi: "lekovi, vitamini",
  igre: "igre",
  ciklus: "menstruacija, period",
  voda: "čaše",
  kucni: "čišćenje, sređivanje, biljke, usisavanje",
  radno: "posao, sati, plata, prekovremeno",
  stednja: "štednja, koverte, kasica",
  beba: "dojenje, pelene, flašica, spavanje",
  ljubimci: "pas, mačka, veterinar, vakcina, krpelji",
  dokumenta: "pasoš, lična karta, vozačka, viza",
  hitno: "hitna pomoć, krvna grupa, alergije, kontakt",
  svet: "vremenska zona, sat, inostranstvo, poziv",
  kredit: "zajam, rata, kamata, banka, dug",
  sad: "predlog, vreme, dosadno",
  putovanja: "put, letovanje, odmor, trip",
  pokloni: "poklon, rođendan",
  merenja: "pritisak, šećer, temperatura, lekar",
  meni: "recepti, kuvanje, ručak",
  casovi: "škola, časovi, fakultet",
  smene: "posao, noćna",
  kartice: "učenje, flashcards",
  fokus: "pomodoro",
  poslednji: "održavanje",
  niz: "niz, poeni",
  pakovanje: "kofer, putovanje",
  auto: "kola, gorivo, benzin",
  garancije: "račun, kvar",
  disanje: "meditacija, opuštanje, stres",
  izazovi: "navika",
  tajmeri: "tajmer, štoperica, kuhinja",
  zelje: "želje, štednja, kupovina",
  gledam: "knjige, filmovi, serije",
  mesec: "kalendar",
  uradjeno: "istorija, završeno",
  ostava: "frižider, rok trajanja, hrana",
  ocene: "ispit, prosek, škola, kontrolni",
  pismo: "pismo",
  odluka: "točak, kocka, novčić, izbor",
  rutine: "jutro, navika, priprema",
  godina: "rezime, statistika, pregled godine",
  znacke: "nagrade, medalje, dostignuća",
  pretplate: "računi, netflix, otkaži",
  mere: "mere, kilometri, kilogrami, recept, farenhajt",
};
/** Svaka reč mora da se nađe u nazivu, opisu ili dodatnim rečima, na izabranom jeziku ili na srpskom. */
export function findTools(q: string): Tool[] {
  const w = flat(q).split(" ").filter(Boolean);
  if (!w.length) return [];
  const hit = (s: string) =>
    w.every((p) =>
      flat(s)
        .split(" ")
        .some((x) => x.startsWith(p)),
    );
  const names = TOOLS.filter(([, l]) => hit(tr(l)) || hit(l)),
    rest = TOOLS.filter(
      (t) =>
        !names.includes(t) &&
        hit([tr(t[1]), tr(t[3]), t[1], t[3], ALSO[t[0]] ?? ""].join(" ")),
    );
  return [...names, ...rest];
}

const LISTS: [string, string][] = [
  ["kupovina", "Kupovina"],
  ["beleske", "Beleške"],
  ["navike", "Navike"],
  ["troskovi", "Troškovi"],
  ["racuni", "Računi"],
  ["datumi", "Datumi"],
];
/** Samo alati na koje se stiže bez Pro plana i bez dodatnih pitanja. */
const ASIDE: ProWin[] = ["slozi", "cilj", "izvestaj", "mapa", "kraj"];
/** „Smenu”, „smene”: poslednji samoglasnik sme da se promeni. Reči na suglasnik moraju da budu iste. */
const same = (said: string, name: string) =>
  said === name ||
  (/[aeiou]$/.test(name) &&
    name.length > 3 &&
    new RegExp(`^${name.slice(0, -1)}[aeiou]{1,2}$`).test(said));
/** „Otvori smene”, „open flashcards”. Naziv alata bez glagola radi samo kad je tačan. */
export function toolCommand(
  text: string,
): { win: string; name: string } | null {
  const t = flat(text);
  if (!t) return null;
  if (
    /^(?:imam|i have|i ve got|ich habe|van) (?:samo |only |just |nur |csak )?\d+ ?(?:min|m|sat|perc)[a-z]*(?: (?:vremena|slobodno|free|time|zeit|idom|sta da radim))*$/.test(
      t,
    )
  )
    return { win: "sad", name: tr("Šta sad?") };
  const m = t.match(
      /^(?:otvori|pokreni|open|start|launch|offne|oeffne|starte|nyisd meg)(?: mi| the| my| die| den| das| a| az)? (.+)$/,
    ),
    said = m?.[1] ?? t;
  const all: [string, string][] = [
    ...LISTS,
    ...TOOLS.filter((q) => !ASIDE.includes(q[0])).map(
      (q) => [q[0], q[1]] as [string, string],
    ),
  ];
  for (const [win, name] of all) {
    const names = [tr(name), name.replace(/#.*$/, "")].map(flat);
    if (
      m
        ? names.some((n) => same(said, n))
        : win !== "raspored" &&
          !LISTS.some((l) => l[0] === win) &&
          names.includes(said)
    )
      return { win, name: tr(name) };
  }
  if (!m) return null;
  for (const [win] of all)
    if (
      (ALSO[win as ProWin] ?? "")
        .split(", ")
        .some((a) => a && same(said, flat(a)))
    )
      return { win, name: tr(all.find((q) => q[0] === win)![1]) };
  return null;
}

export type Wait = {
  win: ProWin;
  icon: keyof typeof UI;
  title: string;
  sub: string;
};
/** Šta danas čeka u alatima, da ne mora da se otvara jedan po jedan. Ciklus i dugovi namerno nisu ovde. */
export function waiting(
  v: {
    decks: Decks;
    things: Things;
    fasts: Fasts;
    menu: Menu;
    challenges?: Challenges;
    wishes?: Wishes;
    pantry?: Pantry;
    grades?: Grades;
    letters?: Letters;
    routines?: Routines;
    weeks?: Weeks;
    gifts?: Gifts;
    dates?: Special[];
    travels?: Trips;
    home?: Home;
    /** Jutros je nešto već trebalo da počne. */ behind?: boolean;
    work?: Work;
    papers?: Papers;
    pets?: Pets;
    times?: Times;
    plants?: Plants;
    quits?: Quits;
    lents?: Lents;
    circle?: Circle;
  },
  now: Date,
): Wait[] {
  const today = dayKey(now),
    out: Wait[] = [],
    n = v.decks.decks.reduce((a, d) => a + dueOf(d, today).length, 0),
    meals = mealsFor(v.menu, today),
    f = v.fasts.now;
  if (f)
    out.push({
      win: "post",
      icon: "pesak",
      title: tr`Post traje ${clockOf(now.getTime() - f.from)}`,
      sub: tr`Cilj je ${f.goal} h`,
    });
  const r = v.routines && runOf(v.routines);
  if (r)
    out.push({
      win: "rutine",
      icon: "koraci2",
      title: r.step.t,
      sub: tr`${r.r.name}, korak ${r.run.i + 1} od ${r.r.steps.length}`,
    });
  if (meals.length)
    out.push({
      win: "meni",
      icon: "lonac",
      title: meals.map((r) => r.name).join(", "),
      sub: tr("Danas na meniju"),
    });
  for (const { t, s } of dueThings(v.things, now).slice(0, 2))
    out.push({
      win: "poslednji",
      icon: "vraceno",
      title: t.title,
      sub: s.left
        ? tr`Kasni ${plural(-s.left, "dan", "dana", "dana")}`
        : tr("Danas je vreme"),
    });
  const todo = active(v.challenges ?? { list: [] }, now).filter(
      (c) => !c.done.includes(today),
    ),
    ripe = openWishes(v.wishes ?? { list: [], wait: 30 }, now).filter(
      (q) => q.left <= 0,
    );
  for (const c of todo.slice(0, 2))
    out.push({
      win: "izazovi",
      icon: "zastava",
      title: c.title,
      sub: tr`Dan ${stateOf(c, now).day} od ${c.len}`,
    });
  if (v.letters && ready(v.letters, now).length)
    out.push({
      win: "pismo",
      icon: "koverta",
      title: tr("Stiglo ti je pismo"),
      sub: tr("Dodirni da otvoriš"),
    });
  for (const p of v.papers?.list ?? []) {
    const n = daysTo(p, now);
    if (n <= 30)
      out.push({
        win: "dokumenta",
        icon: "isprava",
        title: p.title,
        sub:
          n < 0
            ? tr("Isteklo")
            : n === 0
              ? tr("Ističe danas")
              : tr`Ističe za ${plural(n, "dan", "dana", "dana")}`,
      });
  }
  const dry = v.plants ? thirsty(v.plants, now) : [];
  if (dry.length)
    out.push({
      win: "biljke",
      icon: "saksija",
      title: dry
        .slice(0, 3)
        .map((p) => p.name)
        .join(", "),
      sub: tr("Danas zalij"),
    });
  const call = v.circle ? toCall(v.circle, now) : [];
  if (call.length)
    out.push({
      win: "krug",
      icon: "krug",
      title: call
        .slice(0, 3)
        .map((f) => f.name)
        .join(", "),
      sub: tr("Dugo se niste čuli"),
    });
  for (const l of v.lents ? late(v.lents, now).slice(0, 2) : [])
    out.push({
      win: "pozajmljeno",
      icon: "ruke",
      title: l.what,
      sub: l.mine ? tr("Vreme je da vratiš") : lentText(l, now),
    });
  for (const { q, m } of v.quits ? reached(v.quits, now) : [])
    out.push({
      win: "bez",
      icon: "prekid",
      title: tr`Bez toga: ${q.title}`,
      sub: tr`Danas je ${plural(m, "dan", "dana", "dana")}. Bravo.`,
    });
  for (const q of v.pets
    ? upcoming(v.pets, now)
        .filter((c) => c.left <= 2)
        .slice(0, 2)
    : [])
    out.push({
      win: "ljubimci",
      icon: "sapa",
      title: `${q.p.name}: ${tr(CARE[q.k][0])}`,
      sub:
        q.left < 0
          ? tr`Kasni ${plural(-q.left, "dan", "dana", "dana")}`
          : q.left === 0
            ? tr("Danas")
            : tr`Za ${plural(q.left, "dan", "dana", "dana")}`,
    });
  for (const s of v.grades?.list ?? []) {
    const q = toExam(s, now);
    if (q !== null && q >= 0 && q <= 7)
      out.push({
        win: "ocene",
        icon: "ocena",
        title: s.title,
        sub:
          q === 0
            ? tr("Ispit je danas")
            : q === 1
              ? tr("Ispit je sutra")
              : tr`Ispit za ${plural(q, "dan", "dana", "dana")}`,
      });
  }
  const spoils = v.pantry
    ? byDate(v.pantry, now)
        .filter((q) => q.left !== null && q.left <= 2)
        .map((q) => q.q.title)
    : [];
  if (spoils.length)
    out.push({
      win: "ostava",
      icon: "tegla",
      title: spoils.slice(0, 3).join(", "),
      sub: tr("Potroši uskoro"),
    });
  for (const { w } of ripe.slice(0, 1))
    out.push({
      win: "zelje",
      icon: "poklon",
      title: w.title,
      sub: tr("Da li ti još treba?"),
    });
  const aim = v.weeks?.[thisMonday(now)]?.find((a) => !a.done);
  if (v.weeks && timeToPlan(v.weeks, now))
    out.push({
      win: "nedelja",
      icon: "pregled",
      title: tr("Isplaniraj nedelju"),
      sub: tr("Par minuta, pa ponedeljak kreće lakše"),
    });
  else if (aim)
    out.push({
      win: "nedelja",
      icon: "pregled",
      title: aim.t,
      sub: tr("Cilj ove nedelje"),
    });
  if (v.behind)
    out.push({
      win: "raspored",
      icon: "raspored",
      title: tr("Dan je krenuo bez tebe?"),
      sub: tr("Pomeri sve što čeka od sada, istim redom."),
    });
  const job = v.work && running(v.work);
  if (job)
    out.push({
      win: "radno",
      icon: "sat",
      title: job.rest
        ? tr`Pauza od ${hhmm(job.rest)}`
        : tr`Na poslu od ${hhmm(job.from)}`,
      sub:
        minutes(job, now.getTime()) > 14 * 60
          ? tr("Da li je odlazak zaboravljen?")
          : long(minutes(job, now.getTime())),
    });
  const span = v.times && live(v.times),
    proj = span && v.times!.list.find((p) => p.id === span.p),
    gone = span ? Math.round((now.getTime() - span.from) / 6e4) : 0;
  if (proj)
    out.push({
      win: "projekti",
      icon: "stoperica",
      title: proj.name,
      sub:
        gone > 8 * 60
          ? tr("Da li je zaustavljanje zaboravljeno?")
          : tr`Meri se: ${long(gone)}`,
    });
  const chores = v.home ? due(v.home, now) : [];
  if (chores.length)
    out.push({
      win: "kucni",
      icon: "metla",
      title: chores
        .slice(0, 3)
        .map((c) => c.title)
        .join(", "),
      sub: tr`Kuća, na redu: ${chores.length}`,
    });
  for (const t of v.travels?.list ?? []) {
    const w = whenOf(t, now);
    if (w.kind === "sad" || (w.kind === "pre" && w.n <= 7))
      out.push({
        win: "putovanja",
        icon: "avion",
        title: t.title,
        sub:
          w.kind === "sad"
            ? tr`Dan ${w.n} od ${w.of}`
            : tr`Polazak ${inDays(w.n)}`,
      });
  }
  for (const p of v.gifts ? toBuy(v.gifts, v.dates ?? [], now).slice(0, 2) : [])
    out.push({
      win: "pokloni",
      icon: "masna",
      title: tr`Poklon: ${p.who}`,
      sub: `${p.next!.title}, ${inDays(p.next!.days)}`,
    });
  if (n)
    out.push({
      win: "kartice",
      icon: "spil",
      title: plural(n, "kartica", "kartice", "kartica"),
      sub: tr("Za ponavljanje danas"),
    });
  return out;
}

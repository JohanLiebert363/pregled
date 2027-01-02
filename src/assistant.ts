// Razume komande, isto kao naš glasovni agent za računar (agent.py): prvo po ključnim rečima, a tek onda pita model.
// Čista logika bez mreže i React-a, pa se lako testira.
import { toolCommand } from "./alati.ts";
import { shopCommand, splitItems } from "./shop.ts";
import { toSerbian } from "./govor.ts";
import { inLanguage } from "./i18n.ts";
import { noteCommand } from "./zapisi.ts";
import { waterCommand } from "./voda.ts";
import { addDays, dayKey, pad, parseTask, type Task } from "./brief.ts";
import { isSpecial, parseSpecial, type Special } from "./dates.ts";
import { isPrivateHost } from "./etcode/core/providers/ollama.ts";

export type Action =
  | { id: "alarm"; at: number | null; late?: boolean }
  | { id: "zapisi"; task: Omit<Task, "id"> | null }
  | { id: "kupi"; items: string[] }
  | { id: "spisak" }
  | { id: "datum"; date: Omit<Special, "id"> | null }
  | { id: "datumi" }
  | { id: "trosak"; text: string }
  | { id: "troskovi"; today: boolean }
  /** Beleška bez teksta je prazna. `n` je broj čaša, a nula pitanje koliko ih je bilo. */
  | { id: "beleska"; text: string }
  | { id: "voda"; n: number }
  /** `day` je dan u nedelji ili prekosutra, `rain` pitanje „hoće li kiša", a `where` pomenuto mesto. */
  | { id: "sat" }
  | {
      id: "vreme";
      tomorrow: boolean;
      day?: string;
      rain?: true;
      where?: string;
    }
  | { id: "obaveze"; tomorrow: boolean; day?: string }
  | { id: "pomoc" }
  | { id: "hvala" }
  | { id: "dan" }
  | { id: "brisanje" }
  | { id: "racun"; n: number }
  | { id: "vesti" }
  | { id: "zdravlje"; what: "koraci" | "san" }
  | { id: "otvori"; name: string; url: string }
  | { id: "kalkulator" }
  | { id: "alat"; win: string; name: string };

const CYR: Record<string, string> = Object.fromEntries(
  [..."абвгдђежзијклљмнњопрстћуфхцчџш"].map((c, i) => [
    c,
    "a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š".split(" ")[
      i
    ],
  ]),
);
export const latin = (s: string) =>
  [...s]
    .map((c) => {
      const l = CYR[c.toLowerCase()];
      return l
        ? c === c.toLowerCase()
          ? l
          : l[0].toUpperCase() + l.slice(1)
        : c;
    })
    .join("");
/** Mala slova, latinica, bez kvačica. */
export const plain = (s: string) =>
  latin(s)
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const LINKS: Record<
  string,
  { name: string; url: string; words: string[]; about: string }
> = {
  berza: {
    name: "TradingView",
    url: "https://www.tradingview.com/markets/",
    words: ["berz", "akcij", "tradingview"],
    about: "berza, akcije, kripto",
  },
  jutjub: {
    name: "YouTube",
    url: "https://www.youtube.com",
    words: ["jutjub", "youtube"],
    about: "YouTube, video snimci",
  },
  mejl: {
    name: "Gmail",
    url: "https://mail.google.com",
    words: ["mejl", "mail", "gmail", "post"],
    about: "elektronska pošta",
  },
  github: {
    name: "GitHub",
    url: "https://github.com",
    words: ["github", "githab"],
    about: "GitHub, kod",
  },
};
/** Komande koje model sme da izabere. Alarm i zapis traže tačne reči, pa ih model ne pokreće. */
export const MODEL_COMMANDS: Record<string, string> = {
  sat: "koliko je sati",
  vreme: "vremenska prognoza za danas",
  vreme_sutra: "vremenska prognoza za sutra",
  obaveze: "raspored i obaveze za danas",
  obaveze_sutra: "raspored i obaveze za sutra",
  spisak: "spisak za kupovinu",
  datumi: "rođendani i važni datumi",
  vesti: "najnovije vesti",
  troskovi: "koliko je korisnik potrošio novca ovog meseca",
  koraci: "broj koraka danas",
  san: "koliko je korisnik spavao",
  kalkulator: "računanje",
  ...Object.fromEntries(Object.entries(LINKS).map(([k, v]) => [k, v.about])),
};
export function byName(name: unknown): Action | null {
  if (typeof name !== "string") return null;
  if (Object.hasOwn(LINKS, name))
    return { id: "otvori", name: LINKS[name].name, url: LINKS[name].url };
  switch (name) {
    case "sat":
    case "vesti":
    case "kalkulator":
    case "spisak":
    case "datumi":
      return { id: name };
    case "troskovi":
      return { id: name, today: false };
    case "koraci":
    case "san":
      return { id: "zdravlje", what: name };
    case "vreme":
    case "obaveze":
      return { id: name, tomorrow: false };
    case "vreme_sutra":
      return { id: "vreme", tomorrow: true };
    case "obaveze_sutra":
      return { id: "obaveze", tomorrow: true };
    default:
      return null;
  }
}

const NUM = [
  "nula",
  "jedan",
  "dva",
  "tri",
  "cetiri",
  "pet",
  "sest",
  "sedam",
  "osam",
  "devet",
  "deset",
  "jedanaest",
  "dvanaest",
];
const digits = (s: string) =>
  s.replace(/[a-z]+/g, (w) => {
    const i = NUM.indexOf(w);
    return i > 0 ? String(i) : w;
  });

/** "sutra u pola 8", "u 7 i 30", "za 20 minuta" → trenutak zvona. Sat na telefonu prima samo naredna 24 sata. */
export function alarmTime(
  text: string,
  now: Date,
): { at: number | null; late?: boolean } {
  const s = ` ${digits(plain(text))} `;
  const rel = s.match(
    / za (\d+|pola|sat|sata|sati)\s*(minut\w*|min|sat\w*|h)?(?=\W)/,
  );
  if (rel) {
    const n =
      rel[1] === "pola"
        ? 30
        : rel[1].startsWith("sat")
          ? 60
          : +rel[1] * (/^(sat|h)/.test(rel[2] ?? "") ? 60 : 1);
    if (
      rel[1] !== "pola"
        ? rel[2] || rel[1].startsWith("sat")
        : /^(sat|h)/.test(rel[2] ?? "")
    ) {
      if (n < 1) return { at: null };
      if (n >= 24 * 60) return { at: null, late: true };
      const d = new Date(now.getTime() + n * 60e3);
      d.setSeconds(0, 0);
      return { at: d.getTime() };
    }
  }
  const half = s.match(/ pola (\d{1,2})(?=\W)/),
    m = s.match(
      / (\d{1,2})(?:(?::|\.| i )([0-5]?\d)|\s*(?:h|sat\w*|cas\w*) i ([0-5]?\d))?(?=\W)/,
    );
  let h: number, min: number;
  if (half) {
    h = (+half[1] + 23) % 24;
    min = 30;
  } else if (m) {
    h = +m[1];
    min = +(m[2] ?? m[3] ?? 0);
    if (/ i (po|pol|pola)\W/.test(s)) min = 30;
  } else return { at: null };
  if (h > 23) return { at: null };
  if (h < 12 && /uvece|vecer|popodne|posle podne/.test(s)) h += 12;
  const day = (n: number) =>
    new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + n,
      h,
      min,
    ).getTime();
  const tomorrow = / sutra /.test(s),
    at = tomorrow ? day(1) : day(0) > now.getTime() ? day(0) : day(1);
  if (/prekosutra/.test(s) || at - now.getTime() >= 24 * 3600e3)
    return { at: null, late: true };
  return { at };
}

/** „5+5”, „20 posto od 500”, „100 podeljeno sa 4”. Sam računa, bez izvršavanja teksta. null ako to nije račun. */
export function count(text: string): number | null {
  const q = plain(text)
    .replace(/[?=\s]+$/, "")
    .match(
      /^(?:(koliko (?:je|iznosi)|izracunaj|what(?:'s| is)|calculate|how much is|(?:wie ?viel|was) ist|mennyi)\s+)?(.+)$/,
    );
  if (!q) return null;
  const say: [RegExp, string][] = [
    [
      /(\d)\s*(?:%|posto|procenata|percent|prozent|szazaleka?)\s*(?:od|of|von|a)?\s*(?=\d)/g,
      "$1/100*",
    ],
    [/\b(?:puta|times|mal|szor)\b|(?<=[\d)\s])[x×](?=[\s\d(])/g, "*"],
    [/\b(?:podeljeno sa?|kroz|divided by|geteilt durch)\b|[:÷]/g, "/"],
    [/\bplus\b/g, "+"],
    [/\bminus\b/g, "-"],
    [/(\d),(\d)/g, "$1.$2"],
    [/\s+/g, ""],
  ];
  const s = say.reduce((v, [re, to]) => v.replace(re, to), q[2]);
  if (
    !/^[\d.+*/()-]+$/.test(s) ||
    !/\d\)*[+*/-]\(*-?\d/.test(s) ||
    (!q[1] && !/[+*]/.test(s))
  )
    return null;
  let i = 0;
  const unit = (): number => {
    if (s[i] === "-") {
      i++;
      return -unit();
    }
    if (s[i] === "(") {
      i++;
      const v = sum();
      return s[i++] === ")" ? v : NaN;
    }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (!m) return NaN;
    i += m[0].length;
    return +m[0];
  };
  const product = (): number => {
    let v = unit();
    while (s[i] === "*" || s[i] === "/")
      v = s[i++] === "*" ? v * unit() : v / unit();
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (s[i] === "+" || s[i] === "-")
      v = s[i++] === "+" ? v + product() : v - product();
    return v;
  };
  const v = sum();
  return i === s.length && Number.isFinite(v)
    ? Math.round(v * 1e6) / 1e6
    : null;
}
const HELLO =
  /^(?:zdravo|cao|hej|pozdrav|dobar dan|dobro (?:jutro|vece)|hi|hello|hey|hallo|guten (?:tag|morgen|abend)|szia|hello|jo napot|pomoc|pomozi(?: mi)?|help(?: me)?|hilfe|segitseg|(?:sta|sto) (?:sve )?(?:umes|mozes|znas)(?: da (?:radis|uradis))?|what can (?:you|i) do|was kannst du(?: alles)?|mit tudsz)$/;
const ASKS =
  /^(?:k(?:ad|ak|oj|oli|o |uda)|sta |sto |gde|zasto|cij|da li|hoce|mogu|mozes|jesam|ima[ms]? li|preporuc|predloz|ispric|reci|objasn|napis|nadji|pronadj|pokaz|what|when|where|who|why|how|which|is |are |do |does |did |can |could |should |will |tell|show|find|write|explain|recommend|suggest|was |wann|wo |wer|warum|wie |welch|ist |kann|soll|habe|zeig|sag|erzahl|empfiehl|mi |mikor|hol |ki |miert|hogy|melyik|van |mutas|mondd|ajanl)|\?|\bli\b|\bjuce\b|yesterday|gestern|tegnap/;
const BUY =
  /^(?:molim te\s+)?(?:(?:(?:ja\s+)?(?:treba|trebalo bi|moram|hoću|hocu)\s+)?(?:da\s+)?kup(?:im|i|iti)|(?:i\s+)?(?:(?:need|have|want)\s+to\s+)?buy|kaufe?|vegy[eé]l|vegyek)\s+(.+?)[.!]*$/i;
/** Dan iz pitanja „šta imam u petak”. null: danas ili sutra. */
function askedDay(s: string, now: Date): string | null {
  if (/\bprekosutra\b/.test(s)) return dayKey(addDays(now, 2));
  const i = [
    "nedelju(?! dana)",
    "ponedeljak",
    "utorak",
    "sred[ua]",
    "cetvrtak",
    "petak",
    "subot[ua]",
  ].findIndex((d) => new RegExp(`\\b${d}\\b`).test(s));
  return i < 0 ? null : dayKey(addDays(now, (i - now.getDay() + 7) % 7));
}
/** Mesto iz „kakvo je vreme u Nišu”. Reči kao „u petak” i „u toku dana” nisu mesta. */
const WHERE =
  /(?:^|\s)(?:u|in)\s+(?!(?:tok|podne|ponoc|ponedelj|utor|sred|cetvrt|pet|subot|nedelj|narednih|sledec|grad|moj|mom|okolin|januar|februar|mart|april|maj|jun|jul|avgust|septemb|oktob|novemb|decemb|the |der |den |dem |meine|a |an |\d))(\p{L}{3,}(?:\s+\p{Lu}\p{L}+)?)/iu;

export function understand(
  input: string,
  now: Date,
  today: string,
): Action | null {
  const text = toSerbian(latin(input).trim(), true),
    words: string[] = plain(text).match(/[a-z0-9]+/g) ?? [];
  const has = (...p: string[]) =>
    words.some((w) => p.some((x) => w.startsWith(x)));
  const tomorrow = words.includes("sutra"),
    asked = askedDay(plain(text), now),
    day = asked === today ? null : asked;
  if (has("alarm", "budilnik", "probud", "navij"))
    return { id: "alarm", ...alarmTime(text, now) };
  const raw = plain(input).trim(),
    bare = raw.replace(/[!?.,\s]+$/, "");
  if (HELLO.test(bare)) return { id: "pomoc" };
  if (
    /^(?:hvala|thanks|thank you|danke|koszonom|koszi)\b/.test(bare) &&
    bare.length < 32
  )
    return { id: "hvala" };
  if (
    /\bkoji (?:je |smo )?(?:danas )?(?:je )?(?:dan|datum)\b|\bwhat(?:'s| is)? (?:the |today's )?(?:date|day)\b(?! after)|\bwelche[rs] (?:tag|datum)\b|\bmilyen nap\b|\bhanyadika\b/.test(
      raw,
    )
  )
    return { id: "dan" };
  const tool = toolCommand(input);
  if (tool) return { id: "alat", ...tool };
  const n = count(input);
  if (n !== null) return { id: "racun", n };
  if (/^(?:obrisi|izbrisi|ukloni|delete|remove|losch|torold)/.test(raw))
    return { id: "brisanje" };
  if (
    /\b(?:koliko|sta)\b.*\bpotrosi(?:o|la)\b|\bmoji troskovi\b|\bhow much\b.*\b(?:spen[dt])\b|\bwie ?viel\b.*\bausgegeben\b|\bmennyit\b.*\bkoltottem\b/.test(
      raw,
    )
  )
    return { id: "troskovi", today: /\b(?:danas|today|heute|ma)\b/.test(raw) };
  if (
    /\d/.test(raw) &&
    /^(?:(?:dodaj|upisi|zapisi)\s+)?(?:trosak|potrosi(?:o|la)|(?:ja\s+)?(?:sam\s+)?plati(?:o|la)|i spent|i paid|spent|paid|elkoltottem|fizettem)\b|^ich habe\b.*\b(?:ausgegeben|bezahlt)\b/.test(
      raw,
    )
  )
    return {
      id: "trosak",
      text: input.replace(/^\s*(?:dodaj|upiši|upisi|zapiši|zapisi)\s+/i, ""),
    };
  const jot = noteCommand(latin(input));
  if (jot !== null) return { id: "beleska", text: jot };
  const cups = waterCommand(input);
  if (cups !== null) return { id: "voda", n: cups };
  const items = shopCommand(text);
  if (items) return { id: "kupi", items };
  const buy = latin(input).trim().match(BUY);
  if (buy && !raw.includes("?")) {
    const t = parseTask(latin(input), now, today);
    return t?.time || (t && t.date !== today)
      ? { id: "zapisi", task: t }
      : { id: "kupi", items: splitItems(buy[1]) };
  }
  const note = text.match(
    /^(?:dodaj|zapiši|zapisi|upiši|upisi|podseti(?:\s+me)?)(?:\s+(?:obavezu|podsetnik))?(?:\s+|$)(.*)$/i,
  );
  if (
    isSpecial(note ? note[1] : text) &&
    (note || /\d/.test(text) || /^odbroj/i.test(text))
  )
    return { id: "datum", date: parseSpecial(note ? note[1] : text, now) };
  if (note) {
    const t = parseTask(
      note[1].replace(
        /(\d)\s*(?:sati|sata|sat|časova|casova|časa|casa)(?=\W|$)/gi,
        "$1h",
      ),
      now,
      today,
    );
    if (t)
      t.title = t.title
        .replace(/^(?:da|na|za)\s+/i, "")
        .replace(/^./, (c) => c.toUpperCase());
    return { id: "zapisi", task: t };
  }
  // Samo pitanja o sopstvenim podacima. „Kako da bolje spavam” ide AI-ju.
  if (/\b(koliko|broj)\b.*\bkoraka\b|\bmoji koraci\b/.test(plain(text)))
    return { id: "zdravlje", what: "koraci" };
  if (
    /\bspava(o|la)\b|\bkoliko\b.*\bsna\b|\bkakav\b.*\bsan\b/.test(plain(text))
  )
    return { id: "zdravlje", what: "san" };
  if (
    has("spisak", "spisk", "kupovin") ||
    /\bsta (treba|imam) da kupim\b/.test(plain(text))
  )
    return { id: "spisak" };
  if (has("rodjendan", "rodendan", "godisnjic")) return { id: "datumi" };
  if (
    has("vreme", "vrijeme", "prognoz", "napolju", "kis", "sneg", "temperatur")
  ) {
    const where = latin(input).match(WHERE)?.[1];
    return {
      id: "vreme",
      tomorrow: tomorrow && !day,
      ...(day && { day }),
      ...(/\bkis\w*\b|\bpada(?:ti)?\b|\brain|\bregn|\besik\b|\beso\b/.test(
        raw,
      ) && { rain: true as const }),
      ...(where && { where }),
    };
  }
  // „zubar u petak u 10” bez reči „dodaj” je obaveza, a ne pitanje.
  if (
    !ASKS.test(raw) &&
    words.length < 12 &&
    !has("raspored", "obavez", "otvori", "vest")
  ) {
    const t = parseTask(latin(input), now, today);
    if (t?.time) return { id: "zapisi", task: t };
  }
  if (
    has("obavez", "raspored", "kalendar", "sastan") ||
    /\bsta (imam|me ceka)\b/.test(plain(text))
  )
    return { id: "obaveze", tomorrow: tomorrow && !day, ...(day && { day }) };
  if (has("vest", "vijest")) return { id: "vesti" };
  if (has("kalkulator", "digitron")) return { id: "kalkulator" };
  for (const l of Object.values(LINKS))
    if (has(...l.words)) return { id: "otvori", name: l.name, url: l.url };
  if (words.includes("sati")) return { id: "sat" };
  return null;
}

/** "192.168.1.5" → "http://192.168.1.5:11434". Prazno ako adresa nije ispravna. Bez šifrovanja (http) samo u kućnoj mreži. */
export function ollamaBase(v: string): string {
  const m = v.trim().match(/^(https?:\/\/)?([a-z0-9.-]+)(:\d{1,5})?\/?$/i);
  if (m && m[1]?.toLowerCase() !== "https://" && !isPrivateHost(m[2]))
    return "";
  return m
    ? `${m[1]?.toLowerCase() ?? "http://"}${m[2]}${m[3] ?? (m[1]?.toLowerCase() === "https://" ? "" : ":11434")}`
    : "";
}
export const askPrompt = (text: string) =>
  `Korisnik je rekao: ${JSON.stringify(text)}\nKomande:\n${Object.entries(
    MODEL_COMMANDS,
  )
    .map(([k, v]) => `- ${k}: ${v}`)
    .join(
      "\n",
    )}\n- nista: ako nijedna ne odgovara\nAko nijedna komanda ne odgovara, kratko odgovori na pitanje ${inLanguage()}.\nOdgovori samo JSON-om: {"komanda": "ime", "odgovor": "tekst ili prazno"}`;
export const clock = (t: number) => {
  const d = new Date(t);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

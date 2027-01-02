// Kupovina po policama: svaka stavka ide na svoj red u prodavnici, a ono što se često kupuje se samo predloži. Na telefonu, bez AI-ja.
import { plain } from './assistant.ts';
import { atTime, dayKey } from './brief.ts';
import type { Buy } from './shop.ts';

/** Redom kojim se obično ide kroz prodavnicu. Prvo što se prepozna važi, pa su izuzeci napred. */
const RULES: [string, RegExp][] = [
  ['Zamrznuto', /zamrz|smrz|riblji stapic|fish fingers|fischstab|sladoled|frozen|ice cream|tiefkuhl|\beis\b|fagyaszt|jegkrem|lisnato/],
  ['Beba i ljubimci', /pelen|bebi|bebe|za bebu|diaper|nappy|nappies|windel|pelenka|baby|hran[au] za (?:pse|psa|mac|rib)|granul|posip|cat food|dog food|katzen|hunde|macska|kutya/],
  ['Kućna hemija', /deterdz|omeksiv|prasak za ves|sundjer|sunder|kese|kesa za|folij|papirni ubrus|za peglu|sapun za sud|reinigung|ubrus|toalet|wc|sredstvo|varikin|domestos|sijalic|baterij|salvet|detergent|bleach|sponge|trash bag|toilet|paper towel|foil|battery|batteries|waschmittel|spul|mullbeutel|klopapier|kuchenrolle|schwamm|alufolie|mososzer|oblito|mosogat|szivacs|wc-papir|szemeteszsak/],
  ['Nega', /sampon|sapun|pasta za zube|cetkic|dezodor|krem[au] za|gel za|brijac|zilet|ulos|tampon|maramic|stapic.*us|shampoo|soap|toothpaste|toothbrush|deodor|razor|tissues|seife|zahn|duschgel|rasier|taschentuch|samponh?|szappan|fogkrem|fogkefe|tusfurdo|zsebkendo/],
  ['Piće', /\bsok|\bvod[aeu]\b|kisela vod|mineraln|pivo|piva|vino|vina|rakij|koka|coca|cola|pepsi|energets|juice|\bwater\b|beer|\bwine|saft|wasser|\bbier|\bwein|limunad|limonad|vodk|almale|udito|asvanyviz|\bsor\b|\bbor\b|\bviz\b/],
  ['Slatko i grickalice', /cokolad|keks|bombon|cips|smoki|napolitan|grickal|krem\b|eurokrem|nutel|kikiriki|stapici|kokice|vafl|zvak|chocolat|cookie|biscuit|candy|chips|crisps|schoko|kekse|gummibar|csoki|keksz|cukork/],
  ['Mleko i jaja', /mlek|jogurt|pavlak|\bsir(?:a|evi|eva)?\b|kajmak|maslac|margarin|puter|\bjaj[ae]|kefir|milk|yog|cheese|butter|\beggs?\b|cream|milch|joghurt|kase|sahne|\beier\b|quark|\btej|sajt|tojas|vaj\b|tejfol/],
  ['Meso i riba', /mes[oa]|pilet|svinj|junet|govedj|govedi|slanin|kobasic|salam|sunk|virsl|cevap|pljeskav|rib[aeu]\b|losos|skus|tunjev|pastet|chicken|beef|pork|\bham\b|bacon|sausage|\bfish|salmon|tuna|fleisch|hahnchen|\bhuhn|rind|schwein|schinken|wurst|speck|fisch|lachs|\bhus|csirke|sertes|marha|sonka|kolbasz|\bhal\b/],
  ['Pekara', /hleb|hljeb|kifl|pecivo|burek|sendvic|pogac|lepinj|tortilj|tost|bread|bun|rolls?\b|bagel|brot|brotchen|toast|semmel|kenyer|zsemle|kifli/],
  ['Voće i povrće', /jabuk|banan|pomorandz|limun|mandarin|grozdj|grozd|jagod|malin|borovnic|breskv|krusk|sljiv|lubenic|dinj|kivi|avokad|paradaj|krastav|paprik(?!a u prahu)|krompir|\bluk|sargarep|kupus|salat|spanac|brokol|karfiol|tikvic|patlidz|pecurk|cvekl|celer|persun|zelen|kupin|ribizl|visnj|tresnj|kajsij|djumbir|dumbir|melon|narancs|ingwer|ginger|voce|povrce|apple|banana|orange|lemon|grape|berr|peach|pear\b|tomato|cucumber|pepper|potato|onion|garlic|carrot|cabbage|lettuce|spinach|broccoli|mushroom|apfel|zitrone|traube|beere|gurke|kartoffel|zwiebel|knoblauch|karotte|mohre|salat|gemuse|obst|alma\b|citrom|szolo|paradicsom|uborka|krumpli|burgonya|hagyma|repa\b|gyumolcs|zoldseg|gomba/],
  ['Ostava#polica', /brasn|maslin|sirup(?! za kas)|orah|orasi|badem|lesnik|susam|cimet|sojin|sos\b|soda bik|corn\b|bruhe|broth|\bsecer|\bso\b|ulje|\bulja|sirce|testenin|makaron|spaget|pirinac|pasulj|sociv|kukuruz|grasak|konzerv|supa|kaf[aeu]\b|\bcaj|med\b|dzem|musli|ovsen|zacin|biber|kecap|majonez|senf|kvasac|gris|palent|flour|sugar|\bsalt\b|\boil\b|pasta|\brice|beans|lentil|coffee|\btea\b|honey|\bjam\b|cereal|oats|ketchup|mayo|mustard|mehl|zucker|\bsalz|\bol\b|essig|nudeln|\breis\b|bohnen|linsen|kaffee|\btee\b|honig|marmelade|haferflocken|gewurz|liszt|cukor|\bso\b|olaj|ecet|teszta|rizs|\bbab\b|kave|\btea\b|\bmez\b|lekvar/],
];
export const ORDER: string[] = ['Voće i povrće', 'Pekara', 'Meso i riba', 'Mleko i jaja', 'Ostava#polica', 'Slatko i grickalice', 'Piće', 'Zamrznuto', 'Kućna hemija', 'Nega', 'Beba i ljubimci', 'Ostalo#polica'];
/** Kokosovo mleko i kikiriki puter nisu u frižideru, a pasta za zube nije testenina. */
const ODD: [RegExp, string][] = [[/kokosov\w* mlek|coconut milk|kokosmilch|paradajz pire|pelat|sos od paradajz|tomato (?:sauce|paste)|tomatenmark|passat/, 'Ostava#polica'], [/kikiriki (?:puter|maslac)|peanut butter|erdnussbutter/, 'Ostava#polica'], [/vlazn\w* maramic|baby wipes/, 'Nega'], [/prasak za (?:pecivo|kolac)|baking powder|backpulver|sutopor/, 'Ostava#polica'], [/kisel\w* (?:krastav|kupus|paprik)|ajvar|pickle|turs/, 'Ostava#polica'], [/krem sir|cream cheese|frischkase|buttermilk|buttermilch/, 'Mleko i jaja'], [/peppermint|black pepper|pfefferminz|cokoladn\w* mlek/, 'Ostava#polica'], [/eggplant/, 'Voće i povrće']];
export const shelf = (title: string): string => { const t = plain(title); return ODD.find(([r]) => r.test(t))?.[1] ?? RULES.find(([, r]) => r.test(t))?.[0] ?? 'Ostalo#polica'; };
export const byShelf = (l: Buy[]): { name: string; items: Buy[] }[] => ORDER.map(name => ({ name, items: l.filter(b => shelf(b.title) === name) })).filter(g => g.items.length);

/** Dani kad je nešto kupljeno, po nazivu bez količine. */
export type Bought = { /** Bez polica. */ flat?: boolean; log: Record<string, { t: string; d: string[] }> };
export const KUPLJENO = 'kupljeno', NO_BOUGHT: Bought = { log: {} };
const QTY = /(?:^|\s)\d+(?:[.,]\d+)?\s*(?:x|kom\w*|kg|g|gr|dkg|l|dl|ml|pak\w*|kutij\w*|flas\w*|pcs?|pack\w*|stuck|db)?(?=\s|$)/giu;
const bare = (t: string) => t.replace(QTY, ' ').replace(/\s+/g, ' ').trim() || t.trim(), key = (t: string) => plain(bare(t));
export function bought(v: Bought, title: string, now: Date): Bought {
  const k = key(title), d = dayKey(now), was = v.log[k]; if (!k || was?.d.includes(d)) return v; const name = bare(title), log = { ...v.log, [k]: { t: name[0].toUpperCase() + name.slice(1), d: [...(was?.d ?? []), d].slice(-8) } };
  return { ...v, log: Object.fromEntries(Object.entries(log).sort(([, a], [, b]) => b.d.at(-1)!.localeCompare(a.d.at(-1)!)).slice(0, 200)) };
}
/** Štiklirano greškom pa vraćeno. */
export const unbought = (v: Bought, title: string, now: Date): Bought => { const k = key(title), was = v.log[k], d = dayKey(now); if (!was?.d.includes(d)) return v; const rest = was.d.filter(q => q !== d), { [k]: _, ...log } = v.log; return { ...v, log: rest.length ? { ...log, [k]: { ...was, d: rest } } : log }; };
/** Kupljeno bar dvaput, nije na spisku, a prošlo je skoro koliko obično prođe između dve kupovine. */
export function suggest(v: Bought, list: Buy[], now: Date, most = 6): string[] {
  const on = new Set(list.filter(b => !b.done).map(b => key(b.title))), today = atTime(dayKey(now), '12:00'), day = (k: string) => atTime(k, '12:00') / 864e5;
  return Object.entries(v.log).flatMap(([k, { t, d }]) => { if (on.has(k) || d.length < 2) return []; const gap = (day(d.at(-1)!) - day(d[0])) / (d.length - 1), since = today / 864e5 - day(d.at(-1)!), late = since / Math.max(1, gap); return since >= 1 && late >= 0.8 && since < Math.max(60, gap * 3) ? [{ t, late: Math.min(late, 2), n: d.length }] : []; }).sort((a, b) => b.n - a.n || b.late - a.late).slice(0, most).map(q => q.t);
}

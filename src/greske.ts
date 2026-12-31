// Prijava greške: šta u njoj piše i šta iz nje mora da ispadne. Čuvanje i slanje su u src/dojave.ts, a server u supabase/functions/greske.
export type Dojava = { /** Kad se desilo. */ at: number; /** Rušenje gasi aplikaciju, a „ekran” je uhvatio ekran za greške. */ vrsta: 'rusenje' | 'ekran'; poruka: string; trag: string; /** Delovi ekrana, od onog koji je pao naviše. */ deo: string; verzija: string; sistem: string; telefon: string };
export type Uredjaj = Pick<Dojava, 'verzija' | 'sistem' | 'telefon'>;
export const MOST = { poruka: 300, trag: 1500, deo: 400, kratko: 60, ceka: 5, dana: 14 };

/** U poruci ume da stoji ono što je korisnik upisao. Ostaje samo ime polja iz koda, kao u „Cannot read property 'title' of undefined”. */
export function scrub(text: string): string {
  return text.split('\n')[0]
    .replace(/((?:property|properties of|reading|method|variable) )(['"`])([\w$]{1,40})\2/g, '$1‹$3›')
    .replace(/(["`]).*\1|["`].*$/g, '[tekst]').replace(/„.*[”“]|„.*$/g, '[tekst]').replace(/(^|[\s(:=[])'(?:.*'|.*$)/g, '$1[tekst]') // od prvog do poslednjeg navodnika, jer i u tekstu ume da bude navodnik
    .replace(/[a-z][\w+.-]*:\/\/\S+/gi, '[adresa]').replace(/\S+@\S+/g, '[mejl]')
    .replace(/\d[\d\s.,/-]{3,}\d|\d{5,}/g, '[broj]').replace(/\s+/g, ' ').trim().slice(0, MOST.poruka);
}
/** Samo redovi sa mestima u kodu. Prvi redovi traga ponavljaju poruku, pa bi vratili ono što je `scrub` izbacio. */
export function frames(stack: unknown, max: number): string {
  if (typeof stack !== 'string') return '';
  const out: string[] = [];
  for (const line of stack.split('\n')) {
    const m = /^\s*(?:at|in)\s+([\w$.<>[\] ]{1,80}?)\s*(?:\((?:address at )?([^()]*)\))?$/.exec(line); if (!m) continue;
    const where = /([\w.-]+)(?:\?[^:]*)?((?::\d+){1,2})$/.exec(m[2] ?? ''), row = `${m[1]}${where ? ` ${where[1]}${where[2]}` : ''}`;
    if (out.join('\n').length + row.length + 1 > max) break; out.push(row);
  }
  return out.join('\n');
}
const short = (s: string) => s.replace(/[^\p{L}\p{N} ._()+-]/gu, '').slice(0, MOST.kratko);
export function report(e: unknown, vrsta: Dojava['vrsta'], u: Uredjaj, at: number, deo?: unknown): Dojava {
  const x = e instanceof Error ? e : null, name = x && /^\w{1,40}$/.test(x.name) ? x.name : 'Error';
  return { at, vrsta, poruka: scrub(`${name}: ${x ? x.message : typeof e === 'string' ? e : 'nepoznato'}`), trag: frames(x?.stack, MOST.trag), deo: frames(deo, MOST.deo), verzija: short(u.verzija), sistem: short(u.sistem), telefon: short(u.telefon) };
}
/** Ista greška se u jednom danu prijavljuje jednom. Čeka ih najviše pet, a posle dve nedelje više ne vrede. */
export function queue(list: Dojava[], d: Dojava | null, now: number): Dojava[] {
  const live = (Array.isArray(list) ? list : []).filter(q => q && now - q.at < MOST.dana * 864e5);
  if (!d || live.some(q => q.poruka === d.poruka && q.trag === d.trag && Math.abs(d.at - q.at) < 864e5)) return live;
  return [...live, d].slice(-MOST.ceka);
}

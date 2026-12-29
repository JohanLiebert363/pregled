// Čišćenje teksta koji korisnik ukuca ili nalepi. Slova svih jezika, znakovi i emodžiji prolaze, a nevidljivi i upravljački znakovi ne.
// SQL ovde nije u pitanju: baza tekst uvek dobija kao podatak, nikad kao naredbu. Ovo čuva prikaz, i AI od skrivenih uputstava.
const between = (c: number, ...r: number[]) => { for (let i = 0; i < r.length; i += 2) if (c >= r[i] && c <= r[i + 1]) return true; return false; };
/** Upravljački znakovi, nevidljivi razmaci, okretanje smera teksta, skrivene oznake, privatna i nepostojeća slova. */
const hidden = (c: number) => between(c, 0, 8, 0xb, 0x1f, 0x7f, 0x9f, 0xad, 0xad, 0x34f, 0x34f, 0x61c, 0x61c, 0x115f, 0x1160, 0x17b4, 0x17b5, 0x180b, 0x180f, 0x200b, 0x200c, 0x200e, 0x200f, 0x2028, 0x202e, 0x2060, 0x206f, 0x3164, 0x3164, 0xd800, 0xf8ff, 0xfeff, 0xfeff, 0xffa0, 0xffa0, 0xfff0, 0xffff, 0xe0000, 0x10ffff) || (c & 0xfffe) === 0xfffe;
/** Crtice koje se slažu na slovo. Gomila njih na jednom slovu prelazi preko celog ekrana. */
const mark = (c: number) => between(c, 0x300, 0x36f, 0x483, 0x489, 0x1ab0, 0x1aff, 0x1dc0, 0x1dff, 0x20d0, 0x20ff, 0xfe20, 0xfe2f);
const emoji = (c: number) => between(c, 0x1f000, 0x1faff, 0x2190, 0x2bff, 0xfe0f, 0xfe0f);

export function cleanText(s: string, /** Ostaju novi redovi. */ lines = false): string {
  let out = '', marks = 0; const all = Array.from(s);
  all.forEach((ch, i) => {
    const c = ch.codePointAt(0)!;
    if (c === 10 || c === 9) { out += lines ? ch : ' '; marks = 0; return; }
    if (c === 0x200d) { if (emoji(all[i - 1]?.codePointAt(0) ?? 0) && emoji(all[i + 1]?.codePointAt(0) ?? 0)) out += ch; return; } // spaja emodžije, na primer porodicu
    if (hidden(c)) return;
    marks = mark(c) ? marks + 1 : 0;
    if (marks <= 2) out += ch;
  });
  return out;
}
/** Isto za sve što ide na server: svaki tekst u objektu. */
export const cleanBody = (body: unknown): string => JSON.stringify(body, (_, v) => (typeof v === 'string' ? cleanText(v, true) : v));

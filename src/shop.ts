// Spisak za kupovinu.
export type Buy = { id: string; title: string; done: boolean };
const same = (a: string, b: string) => a.toLocaleLowerCase('sr') === b.toLocaleLowerCase('sr');

/** "mleko, hleb i jaja" → tri stavke. */
export const splitItems = (text: string) => text.split(/\s*[,;\n]\s*|\s+(?:i|and|und|és)\s+/i).map(s => s.replace(/^\s*(?:(?:i|and|und|és)\s+)?|[\s.]+$/g, '')).filter(Boolean).map(s => s[0].toUpperCase() + s.slice(1));

/** Stavka koja već postoji se ne duplira, nego se vraća među one koje treba kupiti. */
export function addItems(list: Buy[], items: string[], stamp: number): Buy[] {
  const out = [...list];
  items.forEach((title, i) => {
    const at = out.findIndex(b => same(b.title, title));
    if (at < 0) out.push({ id: `${stamp}-${i}`, title, done: false }); else out[at] = { ...out[at], done: false };
  });
  return out;
}
const LIST = /(?:^|\s)na\s+(?:spisak|listu)(?:\s+za\s+kupovinu)?(?=\s|$)|^\s*(?:u|za)\s+kupovinu(?=\s|$)/i;
/** "dodaj mleko i hleb na spisak" → stavke. null ako rečenica nije o spisku. */
export function shopCommand(text: string): string[] | null {
  const m = text.match(/^\s*(?:dodaj|zapiši|zapisi|upiši|upisi|stavi|ubaci)\s+(.*)$/i);
  return m && LIST.test(m[1]) ? splitItems(m[1].replace(LIST, ' ').replace(/^\s*:?\s*|[.!]+\s*$/g, '')) : null;
}

// Čita jedan mejl (RFC 822 i MIME): ko je poslao, naslov i čist tekst. Ulaz je tekst u kom je svaki znak jedan bajt.
export type Mail = { from: string; name: string; subject: string; at: number; text: string };

// Gornjih 128 znakova za dva stara srednjoevropska i dva zapadna zapisa. Ostali zapisi se čitaju kao UTF-8.
const CP1250 = '€\u0081‚\u0083„…†‡\u0088‰Š‹ŚŤŽŹ\u0090‘’“”•–—\u0098™š›śťžź\u00a0ˇ˘Ł¤Ą¦§¨©Ş«¬\u00ad®Ż°±˛ł´µ¶·¸ąş»Ľ˝ľżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙';
const LATIN2 = Array.from({ length: 32 }, (_, i) => String.fromCharCode(128 + i)).join('') + '\u00a0Ą˘Ł¤ĽŚ§¨ŠŞŤŹ\u00adŽŻ°ą˛ł´ľśˇ¸šşťź˝žżŔÁÂĂÄĹĆÇČÉĘËĚÍÎĎĐŃŇÓÔŐÖ×ŘŮÚŰÜÝŢßŕáâăäĺćçčéęëěíîďđńňóôőö÷řůúűüýţ˙';
const CP1252 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
const bytes = (s: string) => Uint8Array.from(s, c => c.charCodeAt(0) & 255);
export function decodeCharset(raw: string, charset: string): string {
  const c = charset.toLowerCase().replace(/["']/g, '').trim(), table = /1250/.test(c) ? CP1250 : /8859-2|latin2/.test(c) ? LATIN2 : null;
  if (table) return raw.replace(/[\x80-\xff]/g, x => table[x.charCodeAt(0) - 128]);
  if (/1252|8859-1$|latin1/.test(c)) return raw.replace(/[\x80-\x9f]/g, x => CP1252[x.charCodeAt(0) - 128]);
  return new TextDecoder('utf-8').decode(bytes(raw));
}
const fromBase64 = (s: string) => { const c = s.replace(/[^A-Za-z0-9+/]/g, ''); try { return atob(c.slice(0, c.length - (c.length % 4 === 1 ? 1 : 0))); } catch { return ''; } };
const fromQuoted = (s: string) => s.replace(/=\r?\n/g, '').replace(/=([\da-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));

/** =?utf-8?B?...?= u naslovu i imenu. Razmak između dva takva dela se ne računa. */
export const decodeWords = (s: string) => (/[\x80-\xff]/.test(s) ? decodeCharset(s, 'utf-8') : s).replace(/(=\?[^?\s]+\?[bq]\?[^?\s]*\?=)\s+(?==\?)/gi, '$1')
  .replace(/=\?([^?\s*]+)(?:\*[^?\s]*)?\?([bq])\?([^?\s]*)\?=/gi, (_, c, e, t) => decodeCharset(e.toLowerCase() === 'b' ? fromBase64(t) : fromQuoted(t.replace(/_/g, ' ')), c));

type Headers = Record<string, string>;
function split(raw: string): { h: Headers; body: string } {
  const m = /\r?\n\r?\n/.exec(raw), head = m ? raw.slice(0, m.index) : raw, h: Headers = {};
  for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) { const i = line.indexOf(':'); if (i > 0) h[line.slice(0, i).trim().toLowerCase()] ??= line.slice(i + 1).trim(); }
  return { h, body: m ? raw.slice(m.index + m[0].length) : '' };
}
const param = (v: string, name: string) => { const m = new RegExp(`;\\s*${name}="([^"]*)"|;\\s*${name}=([^;\\s]+)`, 'i').exec(v); return m?.[1] ?? m?.[2] ?? ''; };

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', euro: '€', copy: '©', zwnj: '', shy: '' };
export function htmlToText(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(style|script|head|title)\b[\s\S]*?<\/\1\s*>/gi, ' ')
    // Sakriven tekst čovek ne vidi, pa ga ne dobija ni AI.
    .replace(/<(\w+)\b[^>]*(?:display\s*:\s*none|visibility\s*:\s*hidden|font-size\s*:\s*0(?![.\d]))[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<(?:br|\/p|\/div|\/tr|\/li|\/h\d)\b[^>]*>/gi, '\n').replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[\da-f]{1,6}|#\d{1,7}|\w{2,8});/gi, (m, e: string) => { if (e[0] !== '#') return NAMED[e.toLowerCase()] ?? m; const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 31 && n <= 0x10ffff && (n < 0xd800 || n > 0xdfff) ? String.fromCodePoint(n) : ' '; });
}

/** Prvi tekst u poruci: običan ako postoji, inače iz HTML-a. Prilozi se preskaču. */
function body(raw: string, depth = 0): { plain: string; html: string } {
  const { h, body: b } = split(raw), type = h['content-type'] ?? 'text/plain', out = { plain: '', html: '' };
  if (/^attachment/i.test(h['content-disposition'] ?? '')) return out;
  if (/^multipart\//i.test(type)) {
    const mark = param(type, 'boundary');
    if (!mark || depth > 4) return out;
    for (const part of b.split(`--${mark}`).slice(1, 20)) {
      if (part.startsWith('--')) break;
      const p = body(part.replace(/^[ \t]*\r?\n/, ''), depth + 1); out.plain ||= p.plain; out.html ||= p.html;
    }
    return out;
  }
  if (!/^text\/(plain|html)/i.test(type)) return out;
  const how = (h['content-transfer-encoding'] ?? '').toLowerCase(), said = decodeCharset(how === 'base64' ? fromBase64(b) : how === 'quoted-printable' ? fromQuoted(b) : b, param(type, 'charset') || 'utf-8');
  if (/^text\/html/i.test(type)) out.html = htmlToText(said); else out.plain = said;
  return out;
}
const MAX_TEXT = 3500;
/** Bez nevidljivih znakova, praznih redova i citata prethodnih poruka. */
const tidy = (s: string) => s.replace(/[\u0000-\u0008\u000b-\u001f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').split('\n').map(l => l.replace(/[ \t\u00a0]+/g, ' ').trim()).filter(l => !l.startsWith('>')).join('\n').replace(/\n{3,}/g, '\n\n').trim();

export function address(v: string): { address: string; name: string } {
  const s = v.replace(/[\r\n]/g, ' '), m = /<([^<>\s]+@[^<>\s]+)>\s*$/.exec(s), a = (m?.[1] ?? /[^\s<>"(),;]+@[^\s<>"(),;]+/.exec(s)?.[0] ?? '').toLowerCase();
  return { address: a, name: tidy(decodeWords(m ? s.slice(0, m.index).trim().replace(/^"([\s\S]*)"$/, '$1').replace(/\\(.)/g, '$1') : '')).slice(0, 120) };
}
export function parseMail(raw: string, received = 0): Mail {
  const { h } = split(raw), a = address(h.from ?? ''), b = body(raw);
  return { from: a.address, name: a.name || a.address, subject: tidy(decodeWords(h.subject ?? '')).replace(/\n/g, ' ').slice(0, 300), at: received || Date.parse(h.date ?? '') || 0, text: (tidy(b.plain) || tidy(b.html)).slice(0, MAX_TEXT) };
}

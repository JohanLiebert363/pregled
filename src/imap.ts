// Mali IMAP klijent koji samo čita: prijava, otvaranje sandučeta u režimu za čitanje (EXAMINE) i preuzimanje novih poruka.
// Poruke zato ostaju nepročitane, a ništa se ne briše i ne šalje. Vezu (uvek TLS) daje telefon, vidi posta.ts.
export type Line = { write(data: string): Promise<void>; /** Sledeći bajtovi, prazno kad je veza zatvorena. */ read(): Promise<string>; close(): void };
export type Seen = { validity: number; last: number };
export type Fetched = { uid: number; at: number; raw: string };
/** prijava: pogrešan mejl ili lozinka; server: neočekivan odgovor; veza: prekid. */
export class ImapError extends Error { kind: 'prijava' | 'server' | 'veza'; constructor(kind: ImapError['kind'], message = '') { super(message || kind); this.kind = kind; } }

const MAX_TOTAL = 3_000_000, PART = 24_576, FIRST = 5, AT_ONCE = 10;

class Reader {
  private rest = ''; private total = 0; private line: Line;
  constructor(line: Line) { this.line = line; }
  private async more() {
    const s = await this.line.read();
    if (!s) throw new ImapError('veza', 'Veza je zatvorena');
    this.total += s.length; if (this.total > MAX_TOTAL) throw new ImapError('server', 'Previše podataka');
    this.rest += s;
  }
  async until(): Promise<string> { for (;;) { const i = this.rest.indexOf('\r\n'); if (i >= 0) { const s = this.rest.slice(0, i); this.rest = this.rest.slice(i + 2); return s; } await this.more(); } }
  async take(n: number): Promise<string> { if (n > MAX_TOTAL) throw new ImapError('server', 'Previše podataka'); while (this.rest.length < n) await this.more(); const s = this.rest.slice(0, n); this.rest = this.rest.slice(n); return s; }
  /** Jedan odgovor. Podaci najavljeni sa {broj} izdvajaju se u `data`, a na njihovom mestu ostaje {0}, {1}… */
  async answer(): Promise<{ text: string; data: string[] }> {
    let text = await this.until(); const data: string[] = [];
    for (;;) { const m = /\{(\d+)\}$/.exec(text); if (!m) return { text, data }; data.push(await this.take(+m[1])); text = `${text.slice(0, m.index)}{${data.length - 1}} ${await this.until()}`; }
  }
}

const plain = (s: string) => /^[\x20-\x7e]*$/.test(s);
const quote = (s: string) => `"${s.replace(/[\\"]/g, '\\$&')}"`;
const utf8 = (s: string) => String.fromCharCode(...new TextEncoder().encode(s));

/** Nove poruke, od najstarije, najviše deset odjednom. Prvi put samo poslednjih pet. */
export async function fetchNew(line: Line, user: string, password: string, seen: Seen | null): Promise<{ mails: Fetched[]; seen: Seen }> {
  const r = new Reader(line); let n = 0;
  const finish = async (tag: string, each: (a: { text: string; data: string[] }) => void, kind: 'prijava' | 'server') => {
    for (;;) {
      const a = await r.answer();
      if (a.text.startsWith('* ')) { if (/^\* BYE/i.test(a.text)) throw new ImapError(kind, 'BYE'); each(a); continue; }
      if (!a.text.startsWith(`${tag} `)) continue;
      if (!/^\S+ OK/i.test(a.text)) throw new ImapError(kind, a.text.slice(tag.length + 1, 120));
      return;
    }
  };
  const run = async (command: string, each: (a: { text: string; data: string[] }) => void = () => {}) => { const tag = `a${++n}`; await line.write(`${tag} ${command}\r\n`); await finish(tag, each, 'server'); };
  try {
    if (!/^\* OK/i.test((await r.answer()).text)) throw new ImapError('server', 'Nema pozdrava');
    // Tekst koji nije običan ASCII ide sa najavljenom dužinom, pa ništa iz lozinke ne može da postane komanda.
    const tag = `a${++n}`; let sent = `${tag} LOGIN`;
    for (const v of [user, password]) {
      if (plain(v)) { sent += ` ${quote(v)}`; continue; }
      const b = utf8(v); await line.write(`${sent} {${b.length}}\r\n`); const go = await r.answer();
      if (!go.text.startsWith('+')) throw new ImapError('prijava', go.text.slice(0, 120));
      sent = b;
    }
    await line.write(`${sent}\r\n`); await finish(tag, () => {}, 'prijava');

    let validity = 0, next = 0, exists = 0;
    await run('EXAMINE INBOX', ({ text }) => {
      validity = +(/UIDVALIDITY (\d+)/i.exec(text)?.[1] ?? validity); next = +(/UIDNEXT (\d+)/i.exec(text)?.[1] ?? next); exists = +(/^\* (\d+) EXISTS/i.exec(text)?.[1] ?? exists);
    });
    const known = seen && seen.validity === validity ? seen.last : null, uids: number[] = [];
    if (exists && (known === null || !next || next > known + 1)) await run(known === null ? `FETCH ${Math.max(1, exists - FIRST + 1)}:* (UID)` : `UID FETCH ${known + 1}:* (UID)`, ({ text }) => { const u = +(/\bUID (\d+)/i.exec(text)?.[1] ?? 0); if (u > (known ?? 0)) uids.push(u); });
    const want = [...new Set(uids)].sort((a, b) => a - b).slice(0, AT_ONCE), mails: Fetched[] = [];
    if (want.length) await run(`UID FETCH ${want.join(',')} (UID INTERNALDATE BODY.PEEK[]<0.${PART}>)`, ({ text, data }) => {
      const uid = +(/\bUID (\d+)/i.exec(text)?.[1] ?? 0), at = /INTERNALDATE "([^"]+)"/i.exec(text)?.[1], i = /BODY\[\](?:<\d+>)? \{(\d+)\}/i.exec(text)?.[1];
      if (uid && i !== undefined && want.includes(uid)) mails.push({ uid, at: date(at), raw: data[+i] });
    });
    await line.write(`a${++n} LOGOUT\r\n`).catch(() => {});
    return { mails: mails.sort((a, b) => a.uid - b.uid), seen: { validity, last: want.at(-1) ?? Math.max(known ?? 0, next - 1, 0) } };
  } finally { line.close(); }
}
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
/** " 9-Dec-2026 08:15:02 +0100" */
export function date(s = ''): number {
  const m = /^\s*(\d{1,2})-(\w{3})-(\d{4}) (\d\d):(\d\d):(\d\d) ([+-])(\d\d)(\d\d)$/.exec(s), month = MONTHS.indexOf(m?.[2].toLowerCase() ?? '');
  return m && month >= 0 ? Date.UTC(+m[3], month, +m[1], +m[4], +m[5], +m[6]) - (m[7] === '-' ? -1 : 1) * (+m[8] * 60 + +m[9]) * 60e3 : 0;
}

/** Server za poznate adrese. Za ostale je pogodak koji korisnik može da ispravi. */
export function guessHost(email: string): string {
  const d = email.split('@')[1]?.trim().toLowerCase() ?? '';
  if (/^(gmail|googlemail)\.com$/.test(d)) return 'imap.gmail.com';
  if (/^(yahoo|ymail|rocketmail)\./.test(d)) return 'imap.mail.yahoo.com';
  if (/^(icloud|me|mac)\.com$/.test(d)) return 'imap.mail.me.com';
  return d ? `imap.${d}` : '';
}
/** Microsoft je ukinuo prijavu lozinkom za IMAP, pa ni lozinka za aplikacije ne radi. */
export const noPassword = (email: string) => /@(outlook|hotmail|live|msn)\./i.test(email);
export const validHost = (h: string) => /^(?=.{4,253}$)(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(h) && !/^\d+(\.\d+){3}$/.test(h);

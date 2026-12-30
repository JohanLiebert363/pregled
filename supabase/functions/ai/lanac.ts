// Više kompanija za AI u nizu. Pita se prva, a ako ne uspe ili kasni, pita se i sledeća. Ovde nema mreže, da može da se proveri bez servera.
export type Name = 'claude' | 'gemini' | 'gemini-jaci' | 'mistral' | 'openrouter';
/** Cena u dolarima za milion tokena: ulaz, izlaz. To je isto što i milioniti deo dolara po tokenu. */
export const PRICE: Record<Name, [number, number]> = { claude: [0.1, 0.5], gemini: [0.3, 2.5], 'gemini-jaci': [1.5, 7.5], mistral: [0.15, 0.6], openrouter: [0.06, 0.25] };
export type Used = { in: number; out: number };
export const micro = (n: Name, u: Used): number => Math.ceil(u.in * PRICE[n][0] + u.out * PRICE[n][1]);
/** Kad kompanija ne javi potrošnju, na primer jer je odgovor prekinut. Naš jezik ima oko 2,5 slova po tokenu. Slika je oko 1500 tokena. */
export const guess = (chars: number, image = false): number => Math.ceil(chars / 2.5) + (image ? 1500 : 0);

/** Koliko čekamo prvi tekst pre nego što pitamo i sledeću kompaniju. */
const WAIT: Record<Name, number> = { claude: 2500, gemini: 1500, 'gemini-jaci': 1000, mistral: 2500, openrouter: 2500 };
/** Ko odgovara kom planu. Claude dobijaju samo Pro i Business, a besplatan plan najjeftiniji model. */
export const ORDER: Record<'free' | 'paid', Name[]> = { free: ['openrouter', 'gemini', 'mistral'], paid: ['claude', 'gemini-jaci', 'gemini', 'mistral', 'openrouter'] };
export type Step = { name: Name; wait: number };
/** Redosled za jedno pitanje. Preskočena kompanija ide na kraj, kao poslednja nada. Kad je kompanija samo jedna, pita se do tri puta. */
export function plan(have: Name[], strong: boolean, skip: Partial<Record<string, string>>, now: number): Step[] {
  const all = have.filter((n) => strong || n !== 'gemini-jaci'), off = (n: Name) => Date.parse(skip[n] ?? '') > now;
  const list = [...all.filter((n) => !off(n)), ...all.filter(off)];
  for (let i = 0; list.length && list.length < 3; i++) list.push(list[i]);
  return list.map((name) => ({ name, wait: WAIT[name] }));
}

/** Greška kompanije, sa HTTP brojem ako ga ima. */
export class Down extends Error { status: number; constructor(ko: Name, status: number) { super(`${ko} ${status}`); this.status = status; } }
/** Koliko sekundi da svi preskaču kompaniju posle greške. Bez ključa ili novca nema svrhe pokušavati brzo. Kad je loše samo pitanje, ne preskače se, inače bi jedan korisnik isključio AI svima. */
export const pause = (status: number): number => (status === 400 || status === 413 || status === 422 ? 0 : status === 401 || status === 402 || status === 403 ? 600 : status === 429 || status === 529 ? 60 : 30);

type Run<T> = (step: Step, off: AbortSignal) => Promise<T>;
export type Told = { failed?: (n: Name, e: unknown) => void; slow?: (n: Name) => void; started?: (n: Name) => void };
/** Vraća prvi odgovor koji počne i ko ga je dao, a ostale prekida da ne troše. Greška samo kad nijedna ne uspe. */
export function chain<T>(steps: Step[], run: Run<T>, told: Told = {}, again = 400): Promise<{ got: T; by: Name }> {
  return new Promise((done, fail) => {
    const ctls: AbortController[] = [], dead = new Set<number>();
    let next = 0, open = 0, over = false, why: unknown = new Error('nema kompanije'), timer: ReturnType<typeof setTimeout> | undefined;
    const go = () => {
      clearTimeout(timer);
      if (over || next >= steps.length) return;
      const i = next++, step = steps[i], ctl = ctls[i] = new AbortController(); open++;
      told.started?.(step.name);
      if (next < steps.length) timer = setTimeout(go, step.wait);
      run(step, ctl.signal).then((got) => {
        if (over) return;
        over = true; clearTimeout(timer);
        ctls.forEach((c, k) => { if (k !== i) c.abort(); });
        // Ranija koja još ćuti je spora. Ona koja je već pala javljena je kao greška.
        for (let k = 0; k < i; k++) if (!dead.has(k)) told.slow?.(steps[k].name);
        done({ got, by: step.name });
      }, (e) => {
        if (over) return;
        open--; dead.add(i); why = e; told.failed?.(step.name, e);
        // Ista kompanija tek posle kratkog predaha, druga odmah.
        if (next < steps.length) { clearTimeout(timer); timer = setTimeout(go, steps[next].name === step.name ? again : 0); }
        else if (!open) { over = true; fail(why); }
      });
    };
    go();
  });
}

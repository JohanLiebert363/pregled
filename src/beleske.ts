// Beleške o korisniku (ime, „O tebi" i šta AI pamti) pripadaju nalogu. Ovde se odlučuje čije važe kad se neko prijavi, da se beleške dva čoveka ne pomešaju.
export type Notes = { name: string; about: string; memory: string[] };
export const EMPTY: Notes = { name: '', about: '', memory: [] };
export const hasNotes = (n: Notes | null | undefined): n is Notes => !!n && !!(n.name.trim() || n.about.trim() || n.memory.length);
export const same = (a: Notes, b: Notes) => a.name === b.name && a.about === b.about && a.memory.length === b.memory.length && a.memory.every((m, i) => m === b.memory[i]);

/** `owner` je nalog čije su beleške sada na telefonu, '' ako su upisane bez naloga. `dirty`: ima izmena koje server još nema. */
export function settle(p: { owner: string; uid: string; local: Notes; row: Notes | null; dirty: boolean }): { use: Notes; push: boolean; /** Beleške upisane bez naloga, koje se čuvaju za posle odjave. */ stash: Notes | null } {
  const { owner, uid, local, row, dirty } = p;
  if (owner === uid) return dirty || !row ? { use: local, push: true, stash: null } : { use: row, push: false, stash: null };
  if (owner) return { use: row ?? EMPTY, push: false, stash: null }; // tuđe beleške nikad ne prelaze na drugi nalog
  if (hasNotes(row)) return { use: row, push: false, stash: hasNotes(local) ? local : null };
  return { use: local, push: hasNotes(local), stash: null };
}
export const clean = (n: Notes): Notes => ({ name: n.name.slice(0, 24), about: n.about.slice(0, 1500), memory: n.memory.slice(-40).map(m => m.slice(0, 300)) });

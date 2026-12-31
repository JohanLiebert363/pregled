// Šta se čita za Posao i kako se zna da se nešto promenilo. Čista logika, bez mreže.
export type TableName = 'firme' | 'klijenti' | 'upiti' | 'poslovi' | 'dokumenti' | 'automatika_dnevnik';
export const READ: Record<TableName, string> = {
  firme: 'select=id,naziv,mejl,telefon,valuta,adresa,pib,ziro,automatika&order=napravljeno,id',
  klijenti: 'select=id,firma_id,ime,mejl,telefon,adresa,beleska&order=ime,id',
  upiti: 'select=id,firma_id,klijent_id,posao,poruka,izvor,faza,vrednost,razlog,podseti,podseti_sta,javljeno,zatvoreno,napravljeno&order=napravljeno.desc,id',
  poslovi: 'select=id,firma_id,klijent_id,upit_id,naziv,dan,vreme,minuta,adresa,radnik,status,cena,trosak,beleska,poceto,gotovo,napravljeno&order=napravljeno.desc,id',
  dokumenti: 'select=id,firma_id,klijent_id,upit_id,posao_id,vrsta,broj,stavke,popust,pdv,iznos,status,rok,napomena,poslato,placeno,napravljeno&order=napravljeno.desc,id',
  automatika_dnevnik: 'select=id,firma_id,kljuc,meta,ishod,napravljeno&order=napravljeno.desc,id',
};
export type Marks = Partial<Record<TableName, string>>;
/** Uz otisak ide i spisak kolona, pa nova verzija koja čita više kolona ne ostane na starim redovima. */
export function marksOf(v: unknown): Marks {
  const got = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>, out: Marks = {};
  for (const t of Object.keys(READ) as TableName[]) if (typeof got[t] === 'string' && got[t]) out[t] = `${READ[t]}|${got[t]}`;
  return out;
}
/** Bez otiska sa servera se uvek čita ponovo. */
export const changed = (t: TableName, old: Marks, fresh: Marks): boolean => !fresh[t] || old[t] !== fresh[t];

// „Po meri": nekoliko pitanja o ciljevima, a iz odgovora predlog šta uključiti. Otvara se samo kad korisnik to traži, nikad pri prvom otvaranju.
import type { Goal } from './ciljevi';

export const WISHES = { voda: 'Više vode', trening: 'Redovan trening', fokus: 'Manje odlaganja', san: 'Bolji san', stednja: 'Manje trošenja', zarada: 'Veća zarada', citanje: 'Više čitanja', mir: 'Mirnija glava' } as const;
export type Wish = keyof typeof WISHES;
export type Pace = 'lagano' | 'redovno' | 'jako';
export const PACES: [Pace, string, string][] = [['lagano', 'Lagano', 'Mali koraci, lako za držanje.'], ['redovno', 'Redovno', 'Nešto svaki dan.'], ['jako', 'Jako', 'Za one koji baš hoće.']];
export type Offer = { id: string; icon: 'kap' | 'kvaka' | 'meta' | 'cilj'; /** Ključ za prevod, pa podatak. */ text: string; n?: number } & ({ do: 'voda'; goal: number } | { do: 'navika'; title: string; goal?: number } | { do: 'fokus'; min: number } | { do: 'cilj'; goal: Omit<Goal, 'id'> });
const at = <T,>(p: Pace, a: T, b: T, c: T) => (p === 'lagano' ? a : p === 'redovno' ? b : c);
export function offers(wishes: Wish[], pace: Pace, earn: number | null, unit: string): Offer[] {
  const habit = (id: string, title: string, goal?: number): Offer => ({ id, icon: 'kvaka', text: 'Navika: {0}', do: 'navika', title, ...(goal && { goal }) }), by: Record<Wish, Offer[]> = {
    voda: [{ id: 'voda', icon: 'kap', text: 'Cilj: {0} čaša vode dnevno', n: at(pace, 6, 8, 10), do: 'voda', goal: at(pace, 6, 8, 10) }],
    trening: [habit('trening', 'Trening', at(pace, 2, 3, 5))],
    fokus: [{ id: 'fokus', icon: 'meta', text: 'Cilj: {0} min fokusa dnevno', n: at(pace, 25, 50, 90), do: 'fokus', min: at(pace, 25, 50, 90) }],
    san: [habit('san', 'U krevetu do 23h', at(pace, 4, 5, undefined))],
    stednja: [habit('stednja', 'Dan bez nepotrebne kupovine', at(pace, 3, 5, 6))],
    zarada: earn ? [{ id: 'zarada', icon: 'cilj', text: 'Mesečna zarada: {0}', n: earn, do: 'cilj', goal: { title: 'Zarada', unit, target: earn, start: 0, month: true, log: [] } }] : [],
    citanje: [habit('citanje', at(pace, 'Pročitaj 5 strana', 'Pročitaj 10 strana', 'Pročitaj 20 strana'))],
    mir: [habit('mir', at(pace, 'Pet minuta tišine', 'Deset minuta tišine', 'Dvadeset minuta tišine'))],
  };
  return (Object.keys(WISHES) as Wish[]).filter(w => wishes.includes(w)).flatMap(w => by[w]);
}

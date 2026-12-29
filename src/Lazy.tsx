import { type ReactNode, useRef } from 'react';

/** Prozor koji se pravi tek kad se prvi put otvori, a zatvoren se više ne crta. Ono što je u njemu upisano ostaje. */
export function Lazy({ open, children }: { open: boolean; children: () => ReactNode }) {
  const kept = useRef<ReactNode>(null), was = useRef(false);
  if (open || was.current) kept.current = children(); // još jednom i pri zatvaranju, da prozor sazna da je zatvoren
  was.current = open;
  return kept.current;
}

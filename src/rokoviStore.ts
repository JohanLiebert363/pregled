// Rokovi iz alata, sa telefona. Čita ih i glavni ekran i osvežavanje u pozadini.
import { AUTO, type Car, NO_CAR } from './auto';
import { GARANCIJE, NO_WARRANTIES, type Warranties } from './garancije';
import { type Grades, NO_GRADES, OCENE } from './ocene';
import { NO_PANTRY, OSTAVA, type Pantry } from './ostava';
import { type Letters, NO_LETTERS, PISMO } from './pismo';
import { NO_THINGS, POSLEDNJI, type Things } from './poslednji';
import type { Dues } from './rokovi';
import { loadStored } from './store';

export const loadDues = async (): Promise<Dues> => { const [things, car, warranties, pantry, grades, letters] = await Promise.all([loadStored<Things>(POSLEDNJI, NO_THINGS), loadStored<Car>(AUTO, NO_CAR), loadStored<Warranties>(GARANCIJE, NO_WARRANTIES), loadStored<Pantry>(OSTAVA, NO_PANTRY), loadStored<Grades>(OCENE, NO_GRADES), loadStored<Letters>(PISMO, NO_LETTERS)]); return { things, car, warranties, pantry, grades, letters }; };

// Rokovi iz alata, sa telefona. Čita ih i glavni ekran i osvežavanje u pozadini.
import { AUTO, type Car, NO_CAR } from './auto';
import { GARANCIJE, NO_WARRANTIES, type Warranties } from './garancije';
import { NO_THINGS, POSLEDNJI, type Things } from './poslednji';
import type { Dues } from './rokovi';
import { loadStored } from './store';

export const loadDues = async (): Promise<Dues> => { const [things, car, warranties] = await Promise.all([loadStored<Things>(POSLEDNJI, NO_THINGS), loadStored<Car>(AUTO, NO_CAR), loadStored<Warranties>(GARANCIJE, NO_WARRANTIES)]); return { things, car, warranties }; };

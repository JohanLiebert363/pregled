// Rokovi iz alata, sa telefona. Čita ih i glavni ekran i osvežavanje u pozadini.
import { JOURNAL, type Journal } from './dnevnik';
import { AUTO, type Car, NO_CAR } from './auto';
import { KASNIJE, type Later, NO_LATER } from './dugmad';
import { type Circle, KRUG, NO_CIRCLE } from './krug';
import { type Lents, NO_LENTS, POZAJMLJENO } from './pozajmljeno';
import { BILJKE, NO_PLANTS, type Plants } from './biljke';
import { DOKUMENTA, NO_PAPERS, type Papers } from './dokumenta';
import { LJUBIMCI, NO_PETS, type Pets } from './ljubimci';
import { GARANCIJE, NO_WARRANTIES, type Warranties } from './garancije';
import { type Grades, NO_GRADES, OCENE } from './ocene';
import { NO_PANTRY, OSTAVA, type Pantry } from './ostava';
import type { Habit } from './navike';
import { type Letters, NO_LETTERS, PISMO } from './pismo';
import { NO_THINGS, POSLEDNJI, type Things } from './poslednji';
import type { Dues } from './rokovi';
import { NO_ROUTINES, type Routines, RUTINE } from './rutine';
import type { Special } from './dates';
import { type Gifts, NO_GIFTS, POKLONI } from './pokloni';
import { NO_TRIPS, PUTOVANJA, type Trips } from './putovanja';
import { loadStored } from './store';

export const loadDues = async (): Promise<Dues> => { const [things, car, warranties, pantry, grades, letters, habits, routines, gifts, dates, travels, papers, pets, plants, lents, circle, later, journal] = await Promise.all([loadStored<Things>(POSLEDNJI, NO_THINGS), loadStored<Car>(AUTO, NO_CAR), loadStored<Warranties>(GARANCIJE, NO_WARRANTIES), loadStored<Pantry>(OSTAVA, NO_PANTRY), loadStored<Grades>(OCENE, NO_GRADES), loadStored<Letters>(PISMO, NO_LETTERS), loadStored<Habit[]>('navike', []), loadStored<Routines>(RUTINE, NO_ROUTINES), loadStored<Gifts>(POKLONI, NO_GIFTS), loadStored<Special[]>('datumi', []), loadStored<Trips>(PUTOVANJA, NO_TRIPS), loadStored<Papers>(DOKUMENTA, NO_PAPERS), loadStored<Pets>(LJUBIMCI, NO_PETS), loadStored<Plants>(BILJKE, NO_PLANTS), loadStored<Lents>(POZAJMLJENO, NO_LENTS), loadStored<Circle>(KRUG, NO_CIRCLE), loadStored<Later>(KASNIJE, NO_LATER), loadStored<Journal>(JOURNAL, {})]); return { things, car, warranties, pantry, grades, letters, habits, routines, gifts, dates, travels, papers, pets, plants, lents, circle, later, diary: Object.keys(journal).sort().slice(-10) }; };

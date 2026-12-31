// Pravi docs/PRIVACY.md i docs/TERMS.md od teksta iz aplikacije.
import { writeFileSync } from 'node:fs';
import { markdown } from '../src/privatnost.ts';
import { terms } from '../src/uslovi.ts';
writeFileSync(new URL('../docs/PRIVACY.md', import.meta.url), markdown());
writeFileSync(new URL('../docs/TERMS.md', import.meta.url), terms());

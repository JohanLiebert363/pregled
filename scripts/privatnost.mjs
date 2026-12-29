// Pravi docs/PRIVACY.md od teksta iz aplikacije.
import { writeFileSync } from 'node:fs';
import { markdown } from '../src/privatnost.ts';
writeFileSync(new URL('../docs/PRIVACY.md', import.meta.url), markdown());

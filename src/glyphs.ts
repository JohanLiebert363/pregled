import type { IconKey } from './brief';
const cloud = 'M7 17.5a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.2 9.1a4.2 4.2 0 0 1 .3 8.4z';
const up = 'M7 14a3.7 3.7 0 0 1-.4-7.38A5.3 5.3 0 0 1 16.9 6.1 4 4 0 0 1 17.2 14z';
/** Puni oblici, da se vide i na widgetu od 24dp. */
export const GLYPHS: Record<IconKey, string> = {
  sunce: '<circle cx="12" cy="12" r="4.8" fill="C"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/>',
  mesec: '<path d="M20 14.2A8.3 8.3 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z" fill="C"/>',
  oblak: `<path d="${cloud}" fill="C"/>`,
  magla: '<path d="M4 7h11M8 11h12M4 15h13M9 19h9"/>',
  kisa: `<path d="${up}" fill="C"/><path d="M8.5 17.5l-1 3M12.7 17.5l-1 3M16.9 17.5l-1 3"/>`,
  sneg: `<path d="${up}" fill="C"/><g fill="C" stroke="none"><circle cx="7.5" cy="18" r="1.3"/><circle cx="12" cy="20.5" r="1.3"/><circle cx="16.5" cy="18" r="1.3"/></g>`,
  grom: `<path d="${up}" fill="C"/><path d="M12.6 16l-2.4 3.2h3.2L11 22.4"/>`,
};
export const UI = {
  pregled: '<path d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" fill="C"/>',
  vreme: `<path d="${cloud}" fill="C"/>`,
  obaveze: '<path d="M4.5 7l1.6 1.6L9 5.6M4.5 16l1.6 1.6L9 14.6M13 7.2h7M13 16.2h7"/>',
  vesti: '<path d="M5 5h14v14H5zM8.5 9h7M8.5 12.2h7M8.5 15.4h4"/>',
  podesi: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.6"/><circle cx="8" cy="16" r="2.6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  kvaka: '<path d="M6 12.5l4 4 8-9"/>',
  vetar: '<path d="M3 9.5h11a2.7 2.7 0 1 0-2.6-3.4M3 14h15a2.7 2.7 0 1 1-2.6 3.4"/>',
  kap: '<path d="M12 3.5c3.4 4 5.6 6.9 5.6 10a5.6 5.6 0 0 1-11.2 0c0-3.1 2.2-6 5.6-10z" fill="C"/>',
  kisobran: '<path d="M3.5 12a8.5 8.5 0 0 1 17 0z" fill="C"/><path d="M12 12v6.2a2 2 0 0 0 4 0"/>',
  asistent: '<rect x="8.7" y="3" width="6.6" height="11" rx="3.3" fill="C"/><path d="M5.5 11.500a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  iskra: '<path d="M11 3.500c.9 4.700 2.800 6.600 7.500 7.500-4.700.9-6.600 2.800-7.500 7.500-.9-4.700-2.800-6.600-7.500-7.500 4.700-.9 6.600-2.800 7.500-7.500z" fill="C"/><path d="M18.500 16v5M16 18.500h5"/>',
  nalog: '<circle cx="12" cy="8.2" r="4" fill="C"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0z" fill="C"/>',
  posao: '<path d="M4 8.500h16V19H4z" fill="C"/><path d="M9 8.500V6a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 6v2.500"/>',
  mejl: '<path d="M4 6.500h16v11H4zM4.500 7l7.500 6 7.500-6"/>',
  etcode: '<path d="M8.5 6.500 3 12l5.500 5.500M15.500 6.500 21 12l-5.500 5.500"/>',
  alarm: '<circle cx="12" cy="13" r="7"/><path d="M12 9.500V13l2.5 1.500M4 6.5 6.8 4M20 6.5 17.2 4"/>',
  datum: '<path d="M5 11h14v9H5zM3.500 7h17v4h-17z"/><path d="M12 7v13M12 7C10.500 3.500 6.500 3.500 7 5.500S10 7 12 7c2 0 4.500.500 5-1.500S13.500 3.500 12 7"/>',
  minus: '<path d="M5 12h14"/>',
  strelica: '<path d="M9 5.5 15.5 12 9 18.5"/>',
  koraci: '<path d="M8.600 4.200c1.900 0 2.900 2 2.700 4.600-.1 1.700-.6 2.900-.7 4.200H6.400C6.200 11 5.500 9.800 5.600 7.800c.1-2.100 1.200-3.600 3-3.600zM6.600 15.500h3.900c.1 1.600-.7 2.600-2 2.600s-2-1-1.900-2.600zM16 7.200c1.800.1 2.700 1.700 2.700 3.700 0 1.900-.8 3-1.100 4.700h-4c0-1.300-.4-2.400-.4-4 0-2.500.9-4.500 2.800-4.400zM13.600 18h3.900c0 1.500-.8 2.500-2.100 2.500s-2-1-1.800-2.500z" fill="C" stroke-width="0.600"/>',
  san: '<path d="M19.500 14.200A8 8 0 1 1 10 4.300a6.400 6.400 0 0 0 9.500 9.900z" fill="C"/><path d="M15 4.500h4.500L15 9.500h4.500"/>',
  kopiraj: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M5.5 15.5h-1V6A1.500 1.500 0 0 1 6 4.500h9.500v1"/>',
  zvuk: '<path d="M4 9.500h3.500L12 5.500v13L7.500 14.500H4z" fill="C"/><path d="M15.500 9a4.300 4.300 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/>',
  podeli: '<path d="M12 15V4M8 7.500 12 3.500l4 4M5 12.500V19h14v-6.500"/>',
  ponovi: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4"/>',
  izmeni: '<path d="M4.500 19.500l1-4L16 5l3 3L8.500 18.500z"/>',
  novi: '<path d="M20 11.500V19a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19V6a1.500 1.500 0 0 1 1.500-1.500H12M11 13l1-3 7-7 2 2-7 7z"/>',
  stani: '<rect x="7" y="7" width="10" height="10" rx="2" fill="C"/>',
  zatvori: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
  dole: '<path d="M5.500 9 12 15.500 18.500 9"/>',
  telefon: '<path d="M6.500 4.500h3l1.500 4-2 1.500a11 11 0 0 0 5 5l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A15.500 15.500 0 0 1 4.500 6.700a2 2 0 0 1 2-2.200z" fill="C"/>',
  paket: '<path d="M4.500 8 12 4.500 19.500 8v8L12 19.500 4.500 16z"/><path d="M4.500 8 12 11.500 19.500 8M12 11.500v8"/>',
  slika: '<path d="M4.500 8H8l1.500-2.500h5L16 8h3.500v11h-15z"/><circle cx="12" cy="13" r="3.200"/>',
  sat: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.5V12l3 2"/>',
};
export const svg = (body: string, color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body.replaceAll('"C"', `"${color}"`)}</svg>`;

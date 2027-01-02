// „Šta je novo”: krupnije novine i novi alati, po verziji u kojoj su stigli. Čista logika, tekst je u aplikaciji.
import { type ProWin, type Tool, TOOLS, type Wait } from './alati.ts';
import { tr } from './i18n.ts';

/** `n` je redni broj verzije: 2.70 je 70. `to` je prozor koji se otvara dodirom. */
export type News = { n: number; icon: Tool[2]; title: string; text: string; to?: ProWin | 'sadrzaj' | 'podsetnici' };
export const NEWS: News[] = [
  { n: 75, icon: 'banka', title: 'Izvod iz banke', text: 'Izaberi CSV fajl, a Pregled upiše samo ono čega još nema i zapamti grupu za svako mesto.', to: 'izvod' },
  { n: 74, icon: 'kap', title: 'Widgeti Voda i Odbrojavanje', text: 'Dodaj čašu jednim dodirom sa početnog ekrana i vidi koliko je dana do onoga što čekaš.' },
  { n: 73, icon: 'teg', title: 'Trening po planu', text: 'Vežbe i serije redom, odmor koji se sam odbrojava i predlog težine.', to: 'trening' },
  { n: 72, icon: 'knjiga', title: 'Dnevnik zna šta je bilo', text: 'Označi šetnju, prijatelje ili gužvu, pa vidi uz šta su ti dani bolji.', to: 'dnevnik' },
  { n: 70, icon: 'kalendar', title: 'Istorija navike', text: 'Ispravi bilo koji dan unazad godinu dana i zapiši zašto ti je navika važna.' },
  { n: 69, icon: 'vraceno', title: 'Ponavljanje kako god treba', text: 'Svakog prvog ponedeljka u mesecu, ili svaki dan do datuma koji izabereš.' },
  { n: 68, icon: 'podesi', title: 'Tvoj redosled kartica', text: 'Složi pregled tako da prvo vidiš ono što ti je važno.', to: 'sadrzaj' },
  { n: 65, icon: 'san', title: 'Predah', text: 'Utišaj sve podsetnike do dana koji izabereš, na primer na odmoru.', to: 'podsetnici' },
  { n: 64, icon: 'kvaka', title: 'Kvačice na početnom ekranu', text: 'Obaveze, navike i kupovina se čekiraju sa widgeta, bez otvaranja aplikacije.' },
  { n: 62, icon: 'alarm', title: 'Dugmad na podsetniku', text: 'Završeno, Za 10 min ili Sutra, pravo sa obaveštenja.' },
  { n: 60, icon: 'zbir', title: 'Navike sa količinom', text: 'Na primer 20 strana ili 2 litra, i samo danima koje izabereš.' },
  { n: 59, icon: 'zastava', title: 'Krajnji rok', text: 'Odvojen od dana kad planiraš da radiš. Dodaj ga u izmeni obaveze.' },
  { n: 51, icon: 'polica', title: 'Kupovina po policama', text: 'Spisak se sam složi redom kojim ideš kroz prodavnicu.' },
  { n: 46, icon: 'plus', title: 'Brz upis', text: 'Pločica u brzim podešavanjima telefona, prečice na ikoni i „Dodaj u Pregled” za označen tekst.' },
  { n: 37, icon: 'iskra', title: 'Pitaj za svoje stvari', text: '„Kad ističe pasoš?” ili „Ko mi duguje?” Asistent odgovara iz alata na telefonu.' },
  { n: 33, icon: 'munja', title: 'Jedna rečenica je dosta', text: '„Marko mi duguje 1500” ide pravo u Ko kome duguje.' },
];
/** Alati koji su stigli od 2.25, najnoviji prvi. */
export const ARRIVED: [number, ProWin[]][] = [
  [75, ['izvod']], [67, ['slobodan', 'napolju']], [66, ['pametne']], [61, ['krug', 'pozajmljeno']], [58, ['biljke', 'bez']], [57, ['bilans', 'uporedi']], [56, ['crkva', 'rodjendani']], [55, ['izvoz']], [54, ['vise', 'jednom']], [53, ['projekti', 'telo']], [50, ['plata', 'brojila']], [49, ['klub', 'qr']], [48, ['tabla', 'proslava']], [47, ['odmor']], [45, ['selidba']], [42, ['beba', 'ljubimci']], [41, ['dokumenta', 'hitno', 'svet']], [40, ['kredit']], [39, ['radno', 'stednja']], [38, ['kucni', 'sad']], [36, ['putovanja', 'pokloni', 'merenja']], [35, ['nedelja']], [34, ['godina', 'znacke', 'pretplate', 'mere']], [33, ['rutine']], [32, ['ostava', 'ocene', 'pismo', 'odluka']], [31, ['mesec', 'uradjeno']], [30, ['izazovi', 'tajmeri', 'zelje', 'gledam']], [29, ['pakovanje', 'auto', 'garancije', 'disanje']], [27, ['smene', 'casovi', 'meni', 'poslednji']], [26, ['matrica', 'dugovi', 'kartice', 'post']], [25, ['horoskop', 'ciklus', 'hrana', 'trka', 'spremnost']],
];
export const LATEST = Math.max(...NEWS.map(q => q.n), ...ARRIVED.map(q => q[0]));
export const newTools = (since = 0): Tool[] => ARRIVED.filter(q => q[0] > since).flatMap(q => q[1]).flatMap(k => TOOLS.filter(t => t[0] === k));
export const fresh = (since = 0) => NEWS.filter(q => q.n > since).length + newTools(since).length;
/** Red u „Čeka te”, dok se strana ne otvori. */
export const newsWait = (seen?: number): Wait[] => { const n = fresh(seen); return n ? [{ win: 'novo', icon: 'iskra', title: tr('Šta je novo'), sub: tr`Novina: ${n}` }] : []; };

export const C = {
  ground: '#1B1310',
  raised: '#2A1E18',
  line: '#46342A',
  text: '#FBEFE2',
  soft: '#C9B09C',
  sun: '#FFB347',
  ember: '#F47B20',
};
export const F = {
  head: 'SofiaSansExtraCondensed_800ExtraBold',
  body: 'SofiaSans_400Regular',
  strong: 'SofiaSans_700Bold',
};
export type Slot = 'jutro' | 'dan' | 'vece';
export const SKY: Record<Slot, [string, string, string]> = {
  jutro: ['#4A1F17', '#B4501C', '#F9B25A'],
  dan: ['#7A3510', '#C96A1B', '#F6BE62'],
  vece: ['#150F1C', '#3B1A24', '#A4431C'],
};

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openStored } from './citanje.ts';

const now = () => Promise.resolve();
function disk(first: Record<string, string>, fails = 0) { const d = new Map(Object.entries(first)); let left = fails; return { d, get: async (k: string) => { if (left-- > 0) throw new Error('zauzeto'); return d.get(k) ?? null; }, set: async (k: string, v: string) => { d.set(k, v); } }; }
test('prolazna greška pri čitanju se ponovi, pa spisak ostaje', async () => {
  assert.deepEqual(await openStored(disk({ tasks: '[{"id":"1"}]' }, 2), 'tasks', [], now), { v: [{ id: '1' }], safe: true, broken: false });
});
test('kad čitanje nikako ne uspe, vrednost nije sigurna i ne sme da se upiše preko stare', async () => {
  assert.deepEqual(await openStored(disk({ tasks: '[{"id":"1"}]' }, 99), 'tasks', [], now), { v: [], safe: false, broken: false });
});
test('oštećen zapis se skloni u kopiju pre nego što se krene ispočetka', async () => {
  const s = disk({ tasks: '[{"id":"1"' }); assert.deepEqual(await openStored(s, 'tasks', [], now), { v: [], safe: true, broken: true }); assert.equal(s.d.get('tasks.osteceno'), '[{"id":"1"');
  const full = { ...disk({ tasks: '[{' }), set: async () => { throw new Error('nema mesta'); } }; assert.equal((await openStored(full, 'tasks', [], now)).safe, false);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isBlocked, isSensitive, resolvePath } from '../core/safety.ts';
import { diffChange, diffStats } from '../core/diff.ts';
import { workspace } from './helpers.ts';

test('secret files are recognised', () => {
  for (const name of ['.env', '.ENV.local', 'server.key', 'cert.pem', 'id_rsa', 'id_rsa.pub', 'api.json', 'credentials.json', '.npmrc', 'release.keystore', 'secrets.yaml', 'service-account-prod.json', 'prod.tfvars']) assert.ok(isSensitive(name), name);
  for (const name of ['.env.example', 'environment.ts', 'keys.ts', 'my-api.json', 'secrets.ts', 'credentials.ts']) assert.ok(!isSensitive(name), name);
  assert.ok(isBlocked('.GIT/config') && isBlocked('a/.etcode/x.md') && isBlocked('config/.env'));
});

test('paths cannot leave the project', () => {
  assert.equal(resolvePath('./src//a/../b.ts'), 'src/b.ts');
  assert.equal(resolvePath('src\\b.ts'), 'src/b.ts');
  assert.equal(resolvePath('.', true), '');
  for (const path of ['../x', 'a/../../x', '/etc/passwd', 'C:\\x', '.git/config', 'a/.env', '', '.']) assert.throws(() => resolvePath(path), path);
});

test('secrets never show up in lists, searches or reads', async () => {
  const w = workspace({ '.env': 'TOKEN=abc', 'src/a.ts': 'const TOKEN = 1', 'node_modules/x/i.js': 'TOKEN' });
  assert.equal(w.listFiles({}), 'src/\nsrc/a.ts');
  assert.equal(await w.searchFiles({ pattern: 'token' }), 'src/a.ts:1: const TOKEN = 1');
  await assert.rejects(w.readFile({ path: '.env' }), /secrets file/);
  assert.ok(!w.reads.includes('.env'));
});

test('reading gives line numbers and ranges', async () => {
  const w = workspace({ 'a.txt': 'one\ntwo\nthree\n' });
  assert.equal(await w.readFile({ path: 'a.txt', start_line: 2, end_line: 2 }), 'a.txt: 3 lines\n    2| two');
  await assert.rejects(w.readFile({ path: 'a.txt', start_line: 9 }), /past the end/);
});

test('an edit must match exactly once', async () => {
  const w = workspace({ 'a.ts': 'x\nx\ny\n' });
  await assert.rejects(w.prepare('edit_file', { path: 'a.ts', old_text: 'x', new_text: 'z' }), /matches 2 places/);
  await assert.rejects(w.prepare('edit_file', { path: 'a.ts', old_text: 'q', new_text: 'z' }), /not found/);
  const all = await w.prepare('edit_file', { path: 'a.ts', old_text: 'x', new_text: '$&', replace_all: true });
  assert.equal(all.new, '$&\n$&\ny\n');
});

test('line endings are kept', async () => {
  const w = workspace({ 'a.ts': 'one\r\ntwo\r\n' });
  assert.equal((await w.prepare('edit_file', { path: 'a.ts', old_text: 'one\ntwo', new_text: 'one\n2' })).new, 'one\r\n2\r\n');
  assert.equal((await w.prepare('write_file', { path: 'a.ts', content: 'a\nb\n' })).new, 'a\r\nb\r\n');
});

test('apply, undo and revert', async () => {
  const w = workspace({ 'a.ts': 'one\n', 'b.ts': 'b\n' });
  await w.apply(await w.prepare('edit_file', { path: 'a.ts', old_text: 'one', new_text: 'two' }));
  await w.apply(await w.prepare('write_file', { path: 'new.ts', content: 'n\n' }));
  await w.apply(await w.prepare('delete_file', { path: 'b.ts' }));
  assert.deepEqual((await w.changes()).map((c) => [c.path, c.old, c.new]), [['a.ts', 'one\n', 'two\n'], ['b.ts', 'b\n', null], ['new.ts', null, 'n\n']]);
  assert.equal(w.listFiles({}), 'a.ts\nnew.ts');
  assert.equal((await w.undo())?.path, 'b.ts');
  assert.ok(w.exists('b.ts'));
  await w.undo();
  assert.ok(!w.exists('new.ts'));
  w.revert('a.ts');
  assert.deepEqual(w.state, { overlay: {}, undo: [] });
  assert.equal(await w.undo(), null);
});

test('a stale change is not applied', async () => {
  const w = workspace({ 'a.ts': 'one\n' });
  const first = await w.prepare('write_file', { path: 'a.ts', content: 'A\n' });
  const second = await w.prepare('write_file', { path: 'a.ts', content: 'B\n' });
  await w.apply(first);
  await assert.rejects(w.apply(second), /changed in the meantime/);
});

test('files, folders and links do not get mixed up', async () => {
  const w = workspace({ 'src/a.ts': 'a' }, [{ path: 'link', sha: 'l', size: 3, mode: '120000' }]);
  await assert.rejects(w.prepare('write_file', { path: 'src', content: 'x' }), /is a folder/);
  await assert.rejects(w.prepare('write_file', { path: 'src/a.ts/b.ts', content: 'x' }), /not a folder/);
  await assert.rejects(w.prepare('write_file', { path: 'link', content: 'x' }), /link/);
  await assert.rejects(w.prepare('write_file', { path: 'link/x', content: 'x' }), /not a folder/);
  assert.equal((await w.prepare('write_file', { path: '__proto__', content: 'x' })).old, null);
});

test('binary files are refused', async () => {
  const w = workspace({ 'a.dat': 'a\0b', 'b.txt': 'caf\uFFFD' });
  await assert.rejects(w.readFile({ path: 'a.dat' }), /binary/);
  await assert.rejects(w.prepare('edit_file', { path: 'b.txt', old_text: 'caf', new_text: 'x' }), /UTF-8/);
});

test('diffs show changes with context', () => {
  const old = Array.from({ length: 20 }, (_, i) => `l${i}`).join('\n');
  const change = { path: 'a', old, new: old.replace('l10', 'changed') };
  assert.deepEqual(diffStats(change), { added: 1, removed: 1 });
  assert.deepEqual(diffChange(change, 1).map((l) => `${l.kind}:${l.text}`), ['gap:9 unchanged lines', 'same:l9', 'del:l10', 'add:changed', 'same:l11', 'gap:8 unchanged lines']);
  assert.deepEqual(diffStats({ path: 'a', old: null, new: 'a\nb\n' }), { added: 2, removed: 0 });
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GitHub, pollDeviceLogin } from '../core/github.ts';
import { parseInline, parseMarkdown } from '../core/markdown.ts';
import { parseSlash, renderSkill } from '../core/skills.ts';

function fake(answers: Record<string, unknown>) {
  const calls: { method: string; path: string; body: any }[] = [];
  const github = new GitHub('TOKEN', async (url: string, init: any) => {
    const path = url.replace('https://api.github.com', '');
    calls.push({ method: init.method, path, body: init.body && JSON.parse(init.body) });
    const answer = answers[`${init.method} ${path}`];
    return answer === undefined ? new Response('{"message":"Not Found"}', { status: 404 }) : new Response(JSON.stringify(answer));
  });
  return { github, calls };
}
const options = {
  branch: 'etcode/fix-1', isNew: true, parent: 'P', tree: 'T', message: 'm', mode: (p: string) => (p === 'run.sh' ? '100755' : '100644'),
  changes: [{ path: 'run.sh', old: 'a', new: 'b' }, { path: 'gone.ts', old: 'x', new: null }],
};

test('changes become one commit on a new branch', async () => {
  const { github, calls } = fake({ 'POST /repos/o/r/git/trees': { sha: 'T2' }, 'POST /repos/o/r/git/commits': { sha: 'C2' }, 'POST /repos/o/r/git/refs': {} });
  assert.equal(await github.commit('o/r', options), 'C2');
  assert.deepEqual(calls[0].body, { base_tree: 'T', tree: [
    { path: 'run.sh', mode: '100755', type: 'blob', content: 'b' }, { path: 'gone.ts', mode: '100644', type: 'blob', sha: null },
  ] });
  assert.deepEqual(calls[1].body.parents, ['P']);
  assert.equal(calls[2].body.ref, 'refs/heads/etcode/fix-1');
});

test('later changes are added without force', async () => {
  const { github, calls } = fake({ 'POST /repos/o/r/git/trees': { sha: 'T2' }, 'POST /repos/o/r/git/commits': { sha: 'C2' }, 'PATCH /repos/o/r/git/refs/heads/etcode/fix-1': {} });
  await github.commit('o/r', { ...options, isNew: false });
  assert.deepEqual(calls[2].body, { sha: 'C2', force: false });
});

test('no other branch can be written', async () => {
  const { github, calls } = fake({});
  for (const branch of ['main', 'master', 'feature/x']) await assert.rejects(github.commit('o/r', { ...options, branch }), /own branches/);
  assert.equal(calls.length, 0);
});

test('files are loaded in one request and remembered', async () => {
  const { github, calls } = fake({ 'POST /graphql': { data: { repository: { f0: { text: 'A', isBinary: false, isTruncated: false }, f1: { text: null, isBinary: true } } } } });
  const source = github.source('o/r');
  const file = (path: string, sha: string) => ({ path, sha, size: 1, mode: '100644' });
  const files = [file('a', 'aa'), file('copy', 'aa'), file('b.bin', 'bb')];
  assert.deepEqual([...await source.readMany(files)], [['a', 'A'], ['copy', 'A']]);
  assert.equal(await source.read(files[0]), 'A');
  assert.equal(calls.length, 1);
});

test('device sign-in', async () => {
  const code = { deviceCode: 'd', userCode: 'u', url: '', interval: 5, expiresAt: Date.now() + 1e4 };
  const poll = (body: object) => pollDeviceLogin(async () => new Response(JSON.stringify(body)), 'id', code);
  assert.deepEqual(await poll({ error: 'authorization_pending' }), { wait: 5 });
  assert.deepEqual(await poll({ error: 'slow_down', interval: 10 }), { wait: 10 });
  assert.deepEqual(await poll({ access_token: 't' }), { token: 't' });
  await assert.rejects(poll({ error: 'access_denied' }), /cancelled/);
});

test('markdown', () => {
  const blocks = parseMarkdown('# Hi\ntext **b** `c*d*`\n- one\n  1. two\n```ts\nlet a = 1\n\n|x|\n');
  assert.deepEqual(blocks.map((b) => b.kind), ['heading', 'paragraph', 'item', 'item', 'code']);
  assert.equal((blocks[4] as any).text, 'let a = 1\n\n|x|\n');
  assert.deepEqual(parseInline('a **b** `c*d*` [x](javascript:1) [y](https://y.io) some_var_name'), [
    { kind: 'text', text: 'a ' }, { kind: 'bold', text: 'b' }, { kind: 'text', text: ' ' }, { kind: 'code', text: 'c*d*' },
    { kind: 'text', text: ' [x](javascript:1) ' }, { kind: 'link', text: 'y', url: 'https://y.io' }, { kind: 'text', text: ' some_var_name' },
  ]);
  assert.equal((parseMarkdown('|a|bb|\n|--|--|\n|ccc|d|')[0] as any).text, 'a    bb\nccc  d');
});

test('skills', () => {
  const parsed = parseSlash('/fix the $& login')!;
  assert.match(renderSkill(parsed.skill, parsed.args), /problem: the \$& login\./);
  assert.equal(parseSlash('/unknown x'), null);
  assert.equal(parseSlash('look at /fix'), null);
});

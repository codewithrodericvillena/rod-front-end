// Run with: node --test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseBoard } from './board.mjs';
import { totp } from './chrome.mjs';
import { openBugs, pagesNotChecked, routeProblems, untestedRequirements } from './gate.mjs';
import { reasonToContinue } from './loop.mjs';

const board = (status, tasks, session = '') => parseBoard(`# Board\nStatus: ${status}\nSession: ${session}\n\n${tasks}`);

test('the next task is the first open one whose needs are done', () => {
    const b = board('running', '- [x] T01 Login | needs: - | req: R01\n- [ ] T02 Report | needs: T03\n- [ ] T03 Stock | needs: T01 | req: R02, R03 | tries: 1');
    assert.equal(b.next.id, 'T03');
    assert.deepEqual(b.next.req, ['R02', 'R03']);
    assert.equal(b.next.title, 'Stock');
});

test('a blocked task holds back only what needs it', () => {
    const b = board('running', '- [!] T01 Login | needs: -\n- [ ] T02 Users | needs: T01\n- [ ] T03 Landing page | needs: -');
    assert.equal(b.next.id, 'T03');
    assert.deepEqual(b.blocked.map((t) => t.id), ['T01']);
});

test('the loop continues only while running', () => {
    const open = '- [ ] T01 Login | needs: -';
    for (const status of ['planning', 'waiting', 'done']) assert.equal(reasonToContinue(board(status, open)), null, status);
    assert.match(reasonToContinue(board('running', open)), /T01 Login/);
    assert.match(reasonToContinue(board('running', '- [x] T01 Login')), /gate\.mjs/);
    assert.match(reasonToContinue(board('running', '- [!] T01 Login\n- [ ] T02 Users | needs: T01')), /T01, T02/);
    assert.match(reasonToContinue(board('running', '')), /no tasks/);
});

test('the loop leaves other sessions and working agents alone', () => {
    const open = '- [ ] T01 Login | needs: -';
    assert.equal(reasonToContinue(board('running', open, 'aaaa-1111'), { session_id: 'bbbb-2222' }), null);
    assert.ok(reasonToContinue(board('running', open, 'aaaa-1111'), { session_id: 'aaaa-1111' }));
    assert.equal(reasonToContinue(board('running', open), { background_tasks: [{ type: 'subagent', status: 'running' }] }), null);
    // A development server runs all day and must not stop the loop.
    assert.ok(reasonToContinue(board('running', open), { background_tasks: [{ type: 'shell', status: 'running' }] }));
});

test('the hook finds the board from a subfolder and is silent elsewhere', () => {
    const script = fileURLToPath(new URL('./loop.mjs', import.meta.url));
    const run = (cwd) => spawnSync(process.execPath, [script], { input: JSON.stringify({ cwd }), encoding: 'utf8' });
    const project = mkdtempSync(join(tmpdir(), 'rod-kit-'));
    mkdirSync(join(project, 'docs/ship'), { recursive: true });
    mkdirSync(join(project, 'app/Models'), { recursive: true });
    writeFileSync(join(project, 'docs/ship/BOARD.md'), 'Status: running\n- [ ] T01 Login | needs: -\n');
    assert.equal(JSON.parse(run(join(project, 'app/Models')).stdout).decision, 'block');
    const elsewhere = run(mkdtempSync(join(tmpdir(), 'rod-kit-')));
    assert.deepEqual([elsewhere.stdout, elsewhere.status], ['', 0]);
});

test('requirements without a test are found', () => {
    const requirements = '### R01 Log in\n### R02 Stock never below zero\n### R03 Looks calm (by eye)\n### R10 Export';
    assert.deepEqual(untestedRequirements(requirements, '// R01\n// R10', ''), ['R02', 'R03']);
    assert.deepEqual(untestedRequirements(requirements, 'R01 R02 R10', 'R03 looked at by the designer'), []);
    assert.equal(untestedRequirements('nothing', '', '').length, 1);
    const byCheck = '### R34 Daily backup (by check: backup)\n### R35 Fast lists (by check: sped)';
    assert.deepEqual(untestedRequirements(byCheck, '', '', ['backup', 'speed']), ['R35']);
});

test('two-step codes follow the standard', () => {
    // RFC 6238, appendix B, last six digits.
    const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
    assert.deepEqual([59, 1111111109, 20000000000].map((seconds) => totp(secret, seconds)), ['287082', '081804', '353130']);
});

test('the starter moves a fresh Laravel into the planned folder and keeps the plan', () => {
    const project = mkdtempSync(join(tmpdir(), 'rod-kit-'));
    const write = (file, text) => { mkdirSync(join(project, file, '..'), { recursive: true }); writeFileSync(join(project, file), text); };
    write('docs/ship/BOARD.md', 'Status: running');
    write('CLAUDE.md', 'the plan');
    write('.claude/settings.local.json', '{}');
    write('laravel-new/CLAUDE.md', 'from Laravel');
    write('laravel-new/artisan', 'artisan');
    write('laravel-new/composer.json', '{}');
    write('laravel-new/.env', 'DB_CONNECTION=sqlite\n');
    write('laravel-new/.claude/skills/x.md', 'x');
    const script = fileURLToPath(new URL('./starter.mjs', import.meta.url));
    const { status, stderr } = spawnSync(process.execPath, [script, project, '--db', 'my_system'], { encoding: 'utf8' });
    assert.equal(status, 0, stderr);
    const read = (file) => readFileSync(join(project, file), 'utf8');
    assert.equal(read('CLAUDE.md'), 'the plan');
    assert.equal(read('docs/ship/BOARD.md'), 'Status: running');
    assert.equal(read('.claude/skills/x.md'), 'x');
    assert.match(read('.env'), /DB_DATABASE=my_system\n/);
    assert.ok(existsSync(join(project, 'artisan')) && !existsSync(join(project, 'laravel-new')));
});

test('only serious open bugs stop the gate', () => {
    assert.deepEqual(openBugs('- [ ] B01 | high | x\n- [x] B02 | critical | y\n- [ ] B03 | low | z\n- [ ] B04 | Medium | w'), ['B01 (high)', 'B04 (medium)']);
});

test('open addresses and deleting by link are found', () => {
    const routes = [
        { method: 'GET|HEAD', uri: '/', middleware: ['web'] },
        { method: 'GET|HEAD', uri: 'stock', middleware: ['web', 'Illuminate\\Auth\\Middleware\\Authenticate'] },
        { method: 'POST', uri: 'stock', middleware: ['web'] },
        { method: 'GET|HEAD', uri: 'stock/{item}/delete', name: 'stock.remove', middleware: ['web', 'auth:web'] },
        { method: 'DELETE', uri: 'stock/{item}', name: 'stock.destroy', middleware: ['web', 'auth'] },
        { method: 'GET|HEAD', uri: 'removed-items', middleware: ['auth'] },
        { method: 'GET|HEAD', uri: 'guests', middleware: ['authorize-nothing'] },
    ];
    const found = routeProblems(routes, ['/']);
    assert.equal(found.length, 3);
    assert.match(found[0], /POST \/stock/);
    assert.match(found[1], /\/guests/);
    assert.match(found[2], /\/stock\/\{item\}\/delete/);
});

test('pages missing from the screen check are found', () => {
    const routes = ['/', 'stock', 'stock/{item}/edit', 'reports/{year?}', 'up', 'files/{file}.pdf'].map((uri) => ({ method: 'GET|HEAD', uri }));
    const pages = [{ path: '/' }, { path: '/stock?page=2' }, { path: '/stock/4/edit' }, { path: '/reports' }];
    assert.deepEqual(pagesNotChecked(routes, pages, ['up']), ['/files/{file}.pdf']);
    assert.deepEqual(pagesNotChecked(routes, pages.slice(0, 2), ['up', 'files/{file}.pdf']), ['/stock/{item}/edit', '/reports/{year?}']);
});

test('every role file names its model and cannot start more agents', () => {
    const folder = fileURLToPath(new URL('../agents/', import.meta.url));
    const models = Object.fromEntries(readdirSync(folder).map((file) => {
        const text = readFileSync(join(folder, file), 'utf8');
        assert.match(text, /^disallowedTools: .*\bAgent\b/m, file);
        return [file.replace('.md', ''), text.match(/^model: (\w+)$/m)?.[1]];
    }));
    assert.deepEqual(models, { analyst: 'opus', architect: 'opus', designer: 'opus', developer: 'sonnet', tester: 'sonnet', writer: 'sonnet' });
});

#!/usr/bin/env node
// The only thing that may set "Status: done". Runs the real checks, so finished means proven.
//   node gate.mjs [project]
// Settings are in docs/ship/gate.json:
//   publicRoutes  addresses open without login, exactly as "php artisan route:list" shows them
//   notPages      GET addresses that are not pages (downloads, JSON, /up), left out of the screen check
//   commands      project checks that must pass. "backup" and "speed" are required.
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readBoard, SHIP } from './board.mjs';
import { checkScreens } from './screens.mjs';

const DOCUMENTS = ['README.md', 'CHANGELOG.md', 'docs/INSTALL.md', 'docs/DEPLOY.md', 'docs/USER-GUIDE.md', 'docs/ADMIN-GUIDE.md',
    ...['requirements', 'architecture', 'design', 'test-report', 'evaluation'].map((name) => `${SHIP}/${name}.md`)];

// Each requirement heading (### R01 ...) needs its number in a test. "(by eye)" ones need it in the test report.
// "(by check: backup)" ones are proven by that command in gate.json, which runs further down.
export function untestedRequirements(requirements, tests, report, checks = []) {
    const found = [...requirements.matchAll(/^#+\s*(R\d+)\b(.*)$/gm)];
    if (!found.length) return ['no "### R01 ..." headings found in requirements.md'];
    return found.filter(([, id, rest]) => {
        const check = rest.match(/\(by check:\s*([\w-]+)\s*\)/i)?.[1];
        return check ? !checks.includes(check) : !new RegExp(`\\b${id}\\b`).test(/\(by eye\)/i.test(rest) ? report : tests);
    }).map(([, id]) => id);
}

// - [ ] B01 | high | what is wrong
export const openBugs = (report) => [...report.matchAll(/^\s*- \[ \] (B\d+)\s*\|\s*(critical|high|medium)\b/gim)].map(([, id, level]) => `${id} (${level.toLowerCase()})`);

const path = (uri) => `/${uri.replace(/^\/+/, '')}`;
const isGet = (route) => /\bGET\b/.test(route.method);

export function routeProblems(routes, publicRoutes = []) {
    const open = new Set(publicRoutes.map(path));
    const signedIn = (route) => [].concat(route.middleware ?? []).some((name) => /(^|\\)(auth|Authenticate)(:|$)/.test(name));
    return [
        ...routes.filter((r) => !signedIn(r) && !open.has(path(r.uri))).map((r) => `${r.method} ${path(r.uri)} is open to everyone but not listed in publicRoutes`),
        ...routes.filter((r) => isGet(r) && /(^|[./@-])(destroy|delete|remove)($|[./@-])/i.test(`${r.name ?? ''} ${r.uri} ${r.action ?? ''}`.replace(/\s+/g, '/')) && !/confirm/i.test(r.uri)).map((r) => `GET ${path(r.uri)} looks like it deletes: use a form with @method('DELETE')`),
    ];
}

export function pagesNotChecked(routes, pages, notPages = []) {
    const skip = new Set(notPages.map(path));
    const paths = pages.map((page) => page.path.split('?')[0]);
    return routes.filter((r) => isGet(r) && !skip.has(path(r.uri))).map((r) => path(r.uri)).filter((uri) => {
        const pattern = new RegExp(`^${uri.split(/(\/?\{[^}]+\})/).map((part) => (/^\/?\{/.test(part) ? (part.includes('?}') ? '(/[^/]+)?' : `${part[0] === '/' ? '/' : ''}[^/]+`) : part.replace(/[.*+?^$()|[\]\\]/g, '\\$&'))).join('')}$`);
        return !paths.some((p) => pattern.test(p));
    });
}

const filesIn = (folder) => (existsSync(folder) ? readdirSync(folder, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)) : []);

async function main(project) {
    const read = (file) => (existsSync(join(project, file)) ? readFileSync(join(project, file), 'utf8') : '');
    const results = [];
    const check = async (name, work) => {
        process.stdout.write(`${name} ... `);
        let problems;
        try {
            problems = (await work()) ?? [];
        } catch (error) {
            problems = [error.message];
        }
        results.push({ name, problems });
        console.log(problems.length ? `FAIL\n  - ${problems.join('\n  - ')}` : 'pass');
    };
    const run = (command) => {
        try {
            return execSync(command, { cwd: project, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64e6, timeout: 45 * 60e3 });
        } catch (error) {
            const output = `${error.stdout ?? ''}\n${error.stderr ?? ''}`.trim().split('\n').slice(-25).join('\n    ');
            throw new Error(`"${command}" failed:\n    ${output || error.message}`);
        }
    };
    const config = JSON.parse(read(`${SHIP}/gate.json`) || '{}');
    const board = readBoard(project);
    const report = read(`${SHIP}/test-report.md`);
    let routes = [];

    await check('All tasks are done', () => [...board.open, ...board.blocked].map((t) => `${t.id} ${t.title} is ${t.state}`).concat(board.tasks.length ? [] : ['the board has no tasks']));
    await check('Documents are complete', () => DOCUMENTS.flatMap((file) => {
        const text = read(file);
        if (text.trim().length < 200) return [`${file} is missing or nearly empty`];
        return /\b(FILL_IN|TODO|TBD)\b/.test(text) ? [`${file} still has FILL_IN, TODO or TBD`] : [];
    }));
    await check('Every requirement has a test', () => untestedRequirements(read(`${SHIP}/requirements.md`), filesIn(join(project, 'tests')).filter((f) => /\.(php|m?js)$/.test(f)).map((f) => readFileSync(f, 'utf8')).join('\n'), report, Object.keys(config.commands ?? {})));
    await check('Final check passed, no bugs left', () => [...(/^Final check:\s*pass\b/im.test(report) ? [] : ['test-report.md does not say "Final check: pass"']), ...openBugs(report)]);
    await check('Work is saved in Git, secrets are not', () => {
        const changed = run('git status --porcelain').split('\n').filter((line) => line && !/docs\/ship\/(BOARD|GATE)\.md/.test(line));
        const secret = run('git ls-files').split('\n').filter((file) => /(^|\/)(\.env(\.(local|production|backup))?|auth\.json|.*\.(pem|key|sql))$/.test(file));
        return [...changed.slice(0, 10).map((line) => `not committed: ${line.trim()}`), ...secret.map((file) => `${file} must not be in Git`)];
    });
    await check('Every address is protected', () => {
        routes = JSON.parse(run('php artisan route:list --json'));
        return routeProblems(routes, config.publicRoutes);
    });
    await check('Code style (Pint)', () => void run('php vendor/bin/pint --test'));
    await check('Code analysis (Larastan)', () => void run('php vendor/bin/phpstan analyse --no-progress --memory-limit=2G'));
    await check('Known weaknesses in packages', () => {
        run('composer audit --no-interaction');
        run('npm audit --omit=dev --audit-level=high');
    });
    await check('Production build', () => void run('npm run build'));
    await check('All tests', () => void run('php artisan test'));
    for (const name of new Set(['backup', 'speed', ...Object.keys(config.commands ?? {})])) {
        await check(`Project check: ${name}`, () => (config.commands?.[name] ? void run(config.commands[name]) : [`gate.json has no "${name}" command`]));
    }
    await check('Every page on five sizes, light and dark', async () => {
        const { pages } = JSON.parse(read(`${SHIP}/screens.json`) || '{"pages":[]}');
        const missing = pagesNotChecked(routes, pages, config.notPages).map((uri) => `${uri} is not in screens.json`);
        if (missing.length) return missing;
        const { problems } = await checkScreens(project);
        return [...new Set(problems.map((p) => `${p.page}: ${p.rule}, found ${p.found} ${p.element} (${p.where})`))].slice(0, 30);
    });

    const failed = results.filter((result) => result.problems.length);
    const commit = run('git rev-parse --short HEAD').trim();
    writeFileSync(join(project, SHIP, 'GATE.md'), [
        '# Gate result', '', `${failed.length ? 'FAIL' : 'PASS'} on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, commit ${commit}. Written by gate.mjs, not by hand.`, '',
        '| Check | Result |', '|---|---|', ...results.map(({ name, problems }) => `| ${name} | ${problems.length ? `FAIL: ${problems.length} problem(s)` : 'pass'} |`), '',
    ].join('\n'));
    if (!failed.length) {
        const file = join(project, SHIP, 'BOARD.md');
        writeFileSync(file, readFileSync(file, 'utf8').replace(/^Status:.*$/m, 'Status: done'));
    }
    console.log(`\nSHIP GATE: ${failed.length ? `FAIL (${failed.map((f) => f.name).join('; ')})` : 'PASS'}`);
    process.exit(failed.length ? 1 : 0);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(resolve(process.argv[2] ?? '.'));

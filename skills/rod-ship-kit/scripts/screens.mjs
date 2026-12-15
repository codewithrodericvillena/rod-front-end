#!/usr/bin/env node
// Opens every page in docs/ship/screens.json as the right person, on five screen sizes, light and dark,
// and measures it with the rod-front-end audit. Starts its own local server on the project's own database.
// An account with two-step login also has its demo "secret". An address that only forwards to another page belongs in
// "notPages" of gate.json, not here: every page must open at its own address.
//   node screens.mjs [project] [--shots folder] [--only stock]      without the first slash: Git Bash rewrites it
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { openBrowser, totp } from './chrome.mjs';

const WIDTHS = [320, 375, 768, 1024, 1440];

const freePort = () => new Promise((done) => {
    const server = createServer().listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        server.close(() => done(port));
    });
});

async function startServer(project) {
    const port = await freePort();
    const base = `http://127.0.0.1:${port}`;
    // The built-in server directly: "artisan serve" starts a second process that stays behind when stopped.
    const server = spawn('php', ['-S', `127.0.0.1:${port}`, join(project, 'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php')], {
        cwd: join(project, 'public'), stdio: 'ignore', env: { ...process.env, APP_URL: base },
    });
    for (let i = 0; i < 60; i++) {
        if (await fetch(`${base}/up`).then((r) => r.ok, () => false)) return { base, stop: () => server.kill() };
        await new Promise((done) => setTimeout(done, 500));
    }
    server.kill();
    throw new Error('The site did not answer on /up. Check that the database is running and storage/logs.');
}

async function logIn(browser, base, { path = '/login', submit = 'form button[type="submit"]' } = {}, who, account) {
    if (!account) throw new Error(`screens.json has no account called "${who}"`);
    const { secret, ...fields } = account;
    await browser.goto(base + path);
    for (const [name, value] of Object.entries(fields)) await browser.fill(`[name="${name}"]`, value);
    await browser.submit(submit);
    if ((await browser.path()) === path) throw new Error(`Could not log in as "${who}". Is the demo data seeded?`);

    const asksForCode = () => browser.run('!!document.querySelector(\'[name="code"]\') && location.pathname.includes("challenge")');
    if (!(await asksForCode())) return;
    if (!secret) throw new Error(`"${who}" has two-step login. Add its demo "secret" to the account in screens.json.`);
    for (let attempt = 0; attempt < 2; attempt++) {
        // A code works only once. After a run just before this one, wait for the next code.
        if (attempt) await new Promise((done) => setTimeout(done, 30500 - (Date.now() % 30000)));
        await browser.fill('[name="code"]', totp(secret));
        await browser.navigate(() => browser.run('document.querySelector(\'[name="code"]\').form.requestSubmit()'));
        if (!(await asksForCode())) return;
    }
    throw new Error(`The two-step code of "${who}" was refused. Is the "secret" in screens.json the one in the demo data?`);
}

const address = (path) => decodeURI(path.split(/[?#]/)[0]).replace(/(.)\/$/, '$1');

export async function checkScreens(project, { shots, only } = {}) {
    const config = JSON.parse(readFileSync(join(project, 'docs/ship/screens.json'), 'utf8'));
    const wanted = only?.replace(/^[A-Z]:\/.*?\/Git(?=\/)/i, '').replace(/^\/*/, '/');
    const pages = config.pages.filter((page) => !wanted || page.path.split('?')[0] === wanted);
    if (!pages.length) throw new Error(only ? `"${wanted}" is not in screens.json` : 'screens.json has no pages');
    const problems = [];
    let measured = 0;
    const { base, stop } = await startServer(project);
    let browser;
    try {
        browser = await openBrowser();
        if (shots) mkdirSync(shots, { recursive: true });
        // Grouped by person, so everyone logs in once.
        for (const who of new Set(pages.map((page) => page.as ?? null))) {
            await browser.send('Network.clearBrowserCookies');
            if (who) await logIn(browser, base, config.login, who, config.accounts?.[who]);
            for (const page of pages.filter((p) => (p.as ?? null) === who)) {
                const label = `${page.path}${page.click ? ` (${page.click})` : ''} as ${who ?? 'visitor'}`;
                const add = (where, rule, found = '', element = '') => problems.push({ page: label, where, rule, found, element });
                browser.log.errors.length = browser.log.external.length = 0;
                await browser.width(WIDTHS.at(-1));
                await browser.goto(base + page.path);
                if (browser.log.status !== (page.status ?? 200)) {
                    add('any', `Answers ${page.status ?? 200}`, browser.log.status);
                    continue;
                }
                const landed = address(await browser.path());
                if (landed !== address(page.path)) {
                    add('any', 'Opens at its own address, not another page', landed);
                    continue;
                }
                for (const width of WIDTHS) {
                    await browser.width(width);
                    for (const theme of config.themes ?? ['light', 'dark']) {
                        await browser.run(`document.documentElement.dataset.bsTheme = ${JSON.stringify(theme)}`);
                        if (page.click) await browser.click(page.click);
                        await browser.run('document.fonts.ready.then(() => new Promise((done) => setTimeout(done, 350)))');
                        const { issues } = await browser.audit();
                        for (const issue of issues) add(`${width}px ${theme}`, issue.rule, issue.found, issue.element);
                        if (shots) await browser.shot(join(shots, `${label.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}-${width}-${theme}.png`));
                        if (page.click) await browser.goto(base + page.path); // closed again for the next size
                        measured++;
                    }
                }
                for (const error of new Set(browser.log.errors)) add('any', 'No script errors', error.split('\n')[0]);
                for (const url of new Set(browser.log.external)) add('any', 'Nothing is loaded from other sites', url);
            }
        }
    } finally {
        stop();
        await browser?.close();
    }
    return { pages: pages.length, measured, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const { values, positionals } = parseArgs({ allowPositionals: true, options: { shots: { type: 'string' }, only: { type: 'string' } } });
    const { pages, measured, problems } = await checkScreens(resolve(positionals[0] ?? '.'), values);
    // The same problem on several sizes is one line.
    const grouped = new Map();
    for (const { page, where, rule, found, element } of problems) {
        const key = `${page}  ${rule}  ${element}`;
        grouped.set(key, { found, where: [...(grouped.get(key)?.where ?? []), where] });
    }
    for (const [key, { found, where }] of grouped) console.log(`${key}  found ${found}  at ${where.join(', ')}`);
    console.log(`${problems.length ? 'FAIL' : 'PASS'}: ${pages} page(s), ${measured} measurements, ${grouped.size} different problem(s)`);
    process.exit(problems.length ? 1 : 0);
}

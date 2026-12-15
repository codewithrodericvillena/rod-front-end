// Drives the installed Chrome over its DevTools protocol. Node only, no packages.
// Used by screens.mjs and by the tester for steps in a real browser.
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find((path) => path && existsSync(path));
const AUDIT = fileURLToPath(new URL('../../rod-front-end/scripts/audit.js', import.meta.url));
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function until(check, what, ms = 15000) {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) {
        const value = await check();
        if (value) return value;
    }
    throw new Error(`Timed out waiting for ${what}`);
}

// The six numbers an authenticator app shows for this secret (RFC 6238).
export function totp(secret, seconds = Date.now() / 1000) {
    const bits = [...secret.toUpperCase().replace(/[^A-Z2-7]/g, '')].map((letter) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(letter).toString(2).padStart(5, '0')).join('');
    const step = Buffer.alloc(8);
    step.writeBigUInt64BE(BigInt(Math.floor(seconds / 30)));
    const hash = createHmac('sha1', Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)))).update(step).digest();
    return String((hash.readUInt32BE(hash.at(-1) & 15) & 0x7fffffff) % 1e6).padStart(6, '0');
}

export async function openBrowser() {
    if (!CHROME) throw new Error('Chrome or Edge was not found. Set the CHROME environment variable to its full path.');
    const profile = mkdtempSync(join(tmpdir(), 'rod-chrome-'));
    const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
    const portFile = join(profile, 'DevToolsActivePort');
    const port = await until(() => {
        try {
            return existsSync(portFile) && readFileSync(portFile, 'utf8').split('\n')[0];
        } catch {
            return null; // Chrome is still writing the file
        }
    }, 'Chrome to start');
    const target = await until(async () => (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page'), 'a tab');

    const socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });

    let nextId = 0;
    const waiting = new Map();
    const log = { status: null, errors: [], external: [], posts: [], dialogs: [], accept: true };
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id) {
            const { done, fail } = waiting.get(message.id);
            waiting.delete(message.id);
            return message.error ? fail(new Error(message.error.message)) : done(message.result);
        }
        const { method, params } = message;
        if (method === 'Network.responseReceived' && params.type === 'Document') log.status = params.response.status;
        if (method === 'Network.requestWillBeSent' && /^https?:\/\/(?!127\.0\.0\.1|localhost)/.test(params.request.url)) log.external.push(params.request.url);
        if (method === 'Network.requestWillBeSent' && params.request.method === 'POST') log.posts.push(new URL(params.request.url).pathname);
        if (method === 'Page.javascriptDialogOpening') {
            log.dialogs.push(params.message);
            send('Page.handleJavaScriptDialog', { accept: log.accept });
        }
        if (method === 'Runtime.exceptionThrown') log.errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
    };

    const send = (method, params = {}) => new Promise((done, fail) => {
        waiting.set(++nextId, { done, fail });
        socket.send(JSON.stringify({ id: nextId, method, params }));
    });
    for (const domain of ['Page', 'Runtime', 'Network']) await send(`${domain}.enable`);

    const run = async (expression) => {
        const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
    };
    // Marks the current page, acts, then waits for the next page to finish loading.
    const navigate = async (act) => {
        await run('window.__old = true');
        await act();
        await until(() => run('!window.__old && document.readyState === "complete"').catch(() => false), 'the next page');
    };
    const q = JSON.stringify;

    return {
        log,
        run,
        send,
        navigate,
        width: (width, height = 900) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 }),
        goto: (url) => navigate(() => send('Page.navigate', { url })),
        path: () => run('location.pathname'),
        text: () => run('document.body.innerText'),
        fill: (selector, value) => run(`{ const el = document.querySelector(${q(selector)}); el.value = ${q(String(value))}; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }`),
        click: (selector) => run(`document.querySelector(${q(selector)}).click()`),
        submit: (selector) => navigate(() => run(`document.querySelector(${q(selector)}).click()`)),
        key: async (key, code = key, keyCode = 0, text) => {
            await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, text });
            await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode });
        },
        audit: () => run(readFileSync(AUDIT, 'utf8')),
        async shot(file) {
            const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
            writeFileSync(file, Buffer.from(data, 'base64'));
        },
        async close() {
            const gone = new Promise((done) => chrome.once('exit', done));
            send('Browser.close').catch(() => {}); // closes its helper processes too, a plain kill does not
            await Promise.race([gone, sleep(5000)]);
            chrome.kill();
            try {
                rmSync(profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
            } catch {
                // Windows still holds a file. It is an empty profile in the temporary folder, so leave it.
            }
        },
    };
}

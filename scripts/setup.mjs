#!/usr/bin/env node
// Installs the rod-front-end theme into a Laravel (Vite) project. Safe to run twice:
// it never overwrites a file that already exists.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const COLORS = {
    'turquoise': '#1abc9c', 'green sea': '#16a085', 'emerald': '#2ecc71', 'nephritis': '#27ae60',
    'peter river': '#3498db', 'belize hole': '#2980b9', 'amethyst': '#9b59b6', 'wisteria': '#8e44ad',
    'wet asphalt': '#34495e', 'midnight blue': '#2c3e50', 'sun flower': '#f1c40f', 'orange': '#f39c12',
    'carrot': '#e67e22', 'pumpkin': '#d35400', 'alizarin': '#e74c3c', 'pomegranate': '#c0392b',
};

// headline = lightest weight the font has, because big headlines look better light.
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const FONTS = {
    'lato': { family: 'Lato', headline: 300, fallback: SANS },
    'open-sans': { family: 'Open Sans', headline: 300, fallback: SANS },
    'raleway': { family: 'Raleway', headline: 300, fallback: SANS },
    'montserrat': { family: 'Montserrat', headline: 300, fallback: SANS },
    'pt-sans': { family: 'PT Sans', headline: 400, fallback: SANS },
    'cardo': { family: 'Cardo', headline: 400, fallback: SERIF },
    'merriweather': { family: 'Merriweather', headline: 300, fallback: SERIF },
    'pt-serif': { family: 'PT Serif', headline: 400, fallback: SERIF },
};

const stop = (message) => {
    console.error(`\nStopped: ${message}`);
    process.exit(1);
};

const HELP = `Installs the rod-front-end theme into a Laravel (Vite) project. Never overwrites existing files.

Usage: node setup.mjs [project-folder] [options]

  --color  a "#rrggbb" code or a name (default: belize hole)
           ${Object.keys(COLORS).join(', ')}
  --font   ${Object.keys(FONTS).join(', ')} (default: lato)
  --demo   also add a sample page that shows every component
  --help   show this text`;

let args;
try {
    args = parseArgs({
        allowPositionals: true,
        options: {
            color: { type: 'string', default: 'belize hole' },
            font: { type: 'string', default: 'lato' },
            demo: { type: 'boolean', default: false },
            help: { type: 'boolean', default: false },
        },
    });
} catch (error) {
    stop(`${error.message}\n\n${HELP}`);
}
const { values, positionals } = args;
if (values.help) {
    console.log(HELP);
    process.exit(0);
}

const project = resolve(positionals[0] ?? '.');
const assets = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const color = COLORS[values.color.toLowerCase()] ?? values.color.toLowerCase();
const font = FONTS[values.font.toLowerCase()];

if (!/^#[0-9a-f]{6}$/.test(color)) stop(`unknown color "${values.color}". Use a #rrggbb code or one of: ${Object.keys(COLORS).join(', ')}`);
if (!font) stop(`unknown font "${values.font}". Use one of: ${Object.keys(FONTS).join(', ')}`);
if (!existsSync(join(project, 'artisan'))) stop(`${project} is not a Laravel project (no artisan file).`);
const viteConfig = ['vite.config.js', 'vite.config.ts', 'vite.config.mjs'].map((f) => join(project, f)).find(existsSync);
if (!viteConfig) stop('no vite.config file found. This setup needs Laravel 9.19 or newer with Vite.');

// 1. Starter files
const copy = (from, to = from) => {
    if (existsSync(join(project, to))) return console.log(`kept     ${to} (already there)`);
    mkdirSync(dirname(join(project, to)), { recursive: true });
    cpSync(join(assets, from), join(project, to));
    console.log(`added    ${to}`);
};

const settings = 'resources/scss/_rod-settings.scss';
if (existsSync(join(project, settings))) {
    console.log(`kept     ${settings} (--color and --font ignored; edit that file to change them)`);
} else {
    const weights = [...new Set([font.headline, 400, 700])];
    mkdirSync(join(project, 'resources/scss'), { recursive: true });
    writeFileSync(join(project, settings), [
        '// The two brand decisions: one base color and one typeface.',
        ...weights.map((w) => `@import "@fontsource/${values.font.toLowerCase()}/${w}.css";`),
        '',
        `$rod-base: ${color};`,
        `$rod-font: "${font.family}", ${font.fallback};`,
        `$rod-headline-weight: ${font.headline};`,
        '',
    ].join('\n'));
    console.log(`added    ${settings}`);
}
copy('resources/scss/rod.scss');
copy('resources/js/rod.js');
for (const name of ['layout', 'hero', 'section', 'feature', 'field', 'quote']) copy(`resources/views/components/rod/${name}.blade.php`);
if (values.demo) {
    copy('public/images/rod-placeholder.svg');
    copy('resources/views/rod-demo.blade.php');
}

// 2. Vite entry points
const before = readFileSync(viteConfig, 'utf8');
let config = before;
if (!config.includes('resources/scss/rod.scss')) {
    config = config.replace(/(input:\s*\[|laravel\(\s*\[)/, "$1'resources/scss/rod.scss', 'resources/js/rod.js', ");
    if (config === before) stop(`could not edit ${viteConfig}. Add 'resources/scss/rod.scss' and 'resources/js/rod.js' to the laravel plugin's input list, then run this again.`);
    // Bootstrap 5.3 still uses old Sass syntax; this only hides the harmless warnings.
    if (!/\bcss\s*:/.test(config)) {
        config = config.replace(/defineConfig\(\{\r?\n/, (m) => `${m}    css: {
        preprocessorOptions: {
            scss: { quietDeps: true, silenceDeprecations: ['import', 'color-functions', 'global-builtin', 'if-function'] },
        },
    },\n`);
    }
    writeFileSync(viteConfig, config);
    console.log(`changed  ${viteConfig}`);
}

// 3. Downloads, saved in the project (no CDN)
const manager = existsSync(join(project, 'pnpm-lock.yaml')) ? 'pnpm' : existsSync(join(project, 'yarn.lock')) ? 'yarn' : 'npm';
const run = (command) => {
    console.log(`\n> ${command}`);
    try {
        execSync(command, { cwd: project, stdio: 'inherit' });
    } catch {
        stop(`"${command}" failed. Fix the error above and run this again.`);
    }
};
run(`${manager} add bootstrap@5.3 @popperjs/core@2 bootstrap-icons@1 @fontsource/${values.font.toLowerCase()}@5`);
run(`${manager} add -D sass@1`);

console.log(`\nDone. Start with:  ${manager} run dev`);
if (values.demo) console.log("See the demo: add  Route::view('/rod-demo', 'rod-demo');  to routes/web.php and open /rod-demo");

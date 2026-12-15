#!/usr/bin/env node
// Installs the rod-front-end theme into a Laravel project (Blade, Bootstrap) or a React project
// (Next.js or Vite, Tailwind CSS 4). Safe to run twice: it never overwrites a file that already exists.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { palette } from './palette.mjs';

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

const HELP = `Installs the rod-front-end theme. Never overwrites existing files. It finds out by itself which one you have:
  Laravel with Vite                          Blade components and Bootstrap 5.3
  Next.js or Vite React with Tailwind CSS 4  React components and a Tailwind theme

Usage: node setup.mjs [project-folder] [options]

  --color  a "#rrggbb" code or a name (default: belize hole)
           ${Object.keys(COLORS).join(', ')}
  --font   ${Object.keys(FONTS).join(', ')} (default: lato)
  --demo   also add a sample page that shows every component
  --admin  also add the admin panel: page shell, tables, filters, numbers (Laravel only)
  --help   show this text`;

let args;
try {
    args = parseArgs({
        allowPositionals: true,
        options: {
            color: { type: 'string', default: 'belize hole' },
            font: { type: 'string', default: 'lato' },
            demo: { type: 'boolean', default: false },
            admin: { type: 'boolean', default: false },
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

const copy = (from, to = from) => {
    if (existsSync(join(project, to))) return console.log(`kept     ${to} (already there)`);
    mkdirSync(dirname(join(project, to)), { recursive: true });
    cpSync(join(assets, from), join(project, to));
    console.log(`added    ${to}`);
};

const keepOrWrite = (to, content) => {
    if (existsSync(join(project, to))) return console.log(`kept     ${to} (--color and --font ignored; delete it and run this again to change them)`);
    mkdirSync(dirname(join(project, to)), { recursive: true });
    writeFileSync(join(project, to), content);
    console.log(`added    ${to}`);
};

// Downloads are saved in the project (no CDN)
const manager = existsSync(join(project, 'pnpm-lock.yaml')) ? 'pnpm' : existsSync(join(project, 'yarn.lock')) ? 'yarn' : 'npm';
const run = (command) => {
    console.log(`\n> ${command}`);
    try {
        execSync(command, { cwd: project, stdio: 'inherit' });
    } catch {
        stop(`"${command}" failed. Fix the error above and run this again.`);
    }
};
const weights = [...new Set([font.headline, 400, 700])];
const fontName = values.font.toLowerCase();

function laravel() {
    const viteConfig = ['vite.config.js', 'vite.config.ts', 'vite.config.mjs'].map((f) => join(project, f)).find(existsSync);
    if (!viteConfig) stop('no vite.config file found. This setup needs Laravel 9.19 or newer with Vite.');

    keepOrWrite('resources/scss/_rod-settings.scss', [
        '// The two brand decisions: one base color and one typeface.',
        ...weights.map((w) => `@import "@fontsource/${fontName}/${w}.css";`),
        '',
        `$rod-base: ${color};`,
        `$rod-font: "${font.family}", ${font.fallback};`,
        `$rod-headline-weight: ${font.headline};`,
        '',
    ].join('\n'));
    copy('resources/scss/rod.scss');
    copy('resources/js/rod.js');
    for (const name of ['layout', 'hero', 'section', 'feature', 'field', 'quote']) copy(`resources/views/components/rod/${name}.blade.php`);
    if (values.demo) {
        copy('public/images/rod-placeholder.svg');
        copy('resources/views/rod-demo.blade.php');
    }
    if (values.admin) {
        copy('resources/scss/rod-admin.scss');
        copy('resources/js/rod-admin.js');
        for (const file of readdirSync(join(assets, 'resources/views/components/rod/admin'))) copy(`resources/views/components/rod/admin/${file}`);
        if (values.demo) copy('resources/views/rod-admin-demo.blade.php');
    }

    // Vite entry points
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
    if (values.admin && !config.includes('rod-admin.scss')) {
        const withAdmin = config.replace("'resources/js/rod.js'", "'resources/js/rod.js', 'resources/scss/rod-admin.scss', 'resources/js/rod-admin.js'");
        if (withAdmin === config) stop(`could not edit ${viteConfig}. Add 'resources/scss/rod-admin.scss' and 'resources/js/rod-admin.js' to the laravel plugin's input list, then run this again.`);
        writeFileSync(viteConfig, withAdmin);
        console.log(`changed  ${viteConfig} for the admin panel`);
    }

    run(`${manager} add bootstrap@5.3 @popperjs/core@2 bootstrap-icons@1 @fontsource/${fontName}@5`);
    run(`${manager} add -D sass@1`);

    console.log(`\nDone. Start with:  ${manager} run dev`);
    if (values.demo) console.log("See the demo: add  Route::view('/rod-demo', 'rod-demo');  to routes/web.php and open /rod-demo");
    if (values.demo && values.admin) console.log("Admin demo: add  Route::view('/rod-admin-demo', 'rod-admin-demo');  to routes/web.php and open /rod-admin-demo");
}

function react(packages) {
    if (values.admin) console.log('note     --admin is for Laravel, so it is left out here');
    const tailwind = /@import\s+(["'])tailwindcss\1[^;]*;/;
    const css = ['src/app/globals.css', 'app/globals.css', 'src/index.css', 'src/App.css', 'src/styles/globals.css', 'styles/globals.css']
        .find((f) => existsSync(join(project, f)) && tailwind.test(readFileSync(join(project, f), 'utf8')));
    if (!css) stop('no CSS file with  @import "tailwindcss";  found. This setup needs Tailwind CSS 4. For Tailwind 3, apply the rules by hand with references/react-tailwind.md.');

    const before = readFileSync(join(project, css), 'utf8');
    const installed = before.includes('rod.css');
    // Colors beyond the two in the Next.js starter mean somebody already designed this project.
    const own = [...before.matchAll(/--color-([\w-]+)\s*:/g)].map((m) => m[1]).filter((name) => !['background', 'foreground'].includes(name));
    if (!installed && (own.length || existsSync(join(project, 'components.json')))) {
        stop(`this project already has its own design (${own.length ? `${own.length} colors in ${css}` : 'components.json'}), so nothing was changed. Keep that design and follow "A project that already has a design" in references/react-tailwind.md.`);
    }

    const root = existsSync(join(project, 'src')) ? 'src/' : '';
    const folder = dirname(css);
    keepOrWrite(`${folder}/rod-settings.css`, [
        '/* The two brand decisions: one base color and one typeface. The shades are worked out from the color,',
        '   so do not edit them by hand: delete this file and run setup.mjs again with another --color or --font. */',
        ...weights.map((w) => `@import "@fontsource/${fontName}/${w}.css";`),
        '',
        '@theme static {',
        ...Object.entries(palette(color)).map(([name, value]) => `  --color-rod-${name}: ${value};`),
        `  --font-rod: "${font.family}", ${font.fallback};`,
        '}',
        '',
        ':root {',
        `  --rod-headline-weight: ${font.headline};`,
        '}',
        '',
    ].join('\n'));
    copy('react/rod.css', `${folder}/rod.css`);
    for (const name of ['header', 'hero', 'section', 'feature', 'field', 'quote']) copy(`react/components/rod/${name}.tsx`, `${root}components/rod/${name}.tsx`);

    const demo = values.demo && folder.endsWith('app');
    if (demo) {
        copy('public/images/rod-placeholder.svg');
        copy('react/demo/page.tsx', `${folder}/rod-demo/page.tsx`);
    }
    if (!installed) {
        writeFileSync(join(project, css), before.replace(tailwind, (line) => `${line}\n@import "./rod.css";`));
        console.log(`changed  ${css}`);
    }

    const wanted = [`@fontsource/${fontName}@5`, 'lucide-react@1'].filter((name) => !packages[name.slice(0, name.lastIndexOf('@'))]);
    if (wanted.length) run(`${manager} add ${wanted.join(' ')}`);

    console.log(`\nDone. Start with:  ${manager} run dev`);
    if (/^\s*body\s*\{/m.test(before)) console.log(`Next: remove the starter styles (:root, @theme, body) from ${css}. They come after this theme and would override it.`);
    if (demo) console.log('See the demo at /rod-demo');
    if (values.demo && !demo) console.log('The demo page was left out: it needs the Next.js App Router.');
}

const packageFile = join(project, 'package.json');
const packages = existsSync(packageFile) ? (({ dependencies, devDependencies }) => ({ ...dependencies, ...devDependencies }))(JSON.parse(readFileSync(packageFile, 'utf8'))) : {};

if (existsSync(join(project, 'artisan'))) laravel();
else if (packages.react && packages.tailwindcss) react(packages);
else stop(`${project} is not a Laravel project, or a React project with Tailwind CSS. Run this from the project folder.`);

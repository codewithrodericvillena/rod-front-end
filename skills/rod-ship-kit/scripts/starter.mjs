#!/usr/bin/env node
// Puts the kit's safety files into a new Laravel project and wires them up.
// Never overwrites your work: it changes a file only when it still has Laravel's own starting content.
//   node starter.mjs <project> --db my_system [--driver mysql]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { db: { type: 'string' }, driver: { type: 'string', default: 'mariadb' } } });
const project = resolve(positionals[0] ?? '.');
const assets = fileURLToPath(new URL('../assets/laravel/', import.meta.url));
const stop = (message) => { console.error(`Stopped: ${message}`); process.exit(1); };

// Composer refuses a folder that already holds the plan. So Laravel is installed in laravel-new and moved up here.
// What the project already has stays, such as its own CLAUDE.md.
const fresh = join(project, 'laravel-new');
if (existsSync(join(fresh, 'composer.json')) || existsSync(join(fresh, 'vendor'))) {
    for (const name of readdirSync(fresh)) {
        const [from, to] = [join(fresh, name), join(project, name)];
        try {
            if (existsSync(to)) throw new Error('merge');
            renameSync(from, to);
        } catch { // already there, or a virus scanner holds the folder: copy what is missing
            cpSync(from, to, { recursive: true, force: false });
        }
    }
    try {
        rmSync(fresh, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
    } catch {
        console.log('note     delete the folder laravel-new yourself, Windows still holds a file in it');
    }
    console.log('moved    Laravel from laravel-new into the project');
}

if (!existsSync(join(project, 'artisan'))) stop(`${project} is not a Laravel project.`);
if (!/^[a-z][a-z0-9_]{1,40}$/.test(values.db ?? '')) stop('give the database name with --db, small letters, numbers and _ only.');
if (!['mariadb', 'mysql'].includes(values.driver)) stop('--driver is mariadb or mysql.');

const byHand = [];
const change = (file, why, edit) => {
    const path = join(project, file);
    const before = existsSync(path) ? readFileSync(path, 'utf8') : '';
    const after = before && edit(before.replaceAll('\r\n', '\n'));
    if (!after) return byHand.push(`${file}: ${why}`);
    if (after === before.replaceAll('\r\n', '\n')) return console.log(`kept     ${file}`);
    writeFileSync(path, after);
    console.log(`changed  ${file}`);
};

for (const entry of readdirSync(assets, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())) {
    const from = join(entry.parentPath, entry.name);
    const file = from.slice(assets.length).replaceAll('\\', '/');
    const to = join(project, file);
    // Laravel's own TestCase is empty, so replacing it loses nothing.
    const untouched = file === 'tests/TestCase.php' && existsSync(to) && readFileSync(to, 'utf8').length < 250;
    if (existsSync(to) && !untouched) { console.log(`kept     ${file} (already there)`); continue; }
    mkdirSync(dirname(to), { recursive: true });
    cpSync(from, to);
    console.log(`added    ${file}`);
}

change('config/database.php', "add 'testing_database' => env('DB_TESTING_DATABASE') and 'tools_path' => env('DB_TOOLS_PATH')", (text) => (text.includes("'testing_database'") ? text
    : text.replace(/^( {4}'default' => env\('DB_CONNECTION'.*\n)/m, "$1\n    // Used by backup:check and speed:check, which empty it.\n    'testing_database' => env('DB_TESTING_DATABASE'),\n\n    // Folder of mysqldump and mysql when they are not in the path.\n    'tools_path' => env('DB_TOOLS_PATH'),\n")));

for (const file of ['.env.example', '.env']) {
    change(file, `set DB_CONNECTION=${values.driver}, DB_DATABASE=${values.db} and DB_TESTING_DATABASE=${values.db}_testing`, (text) => {
        if (!/^DB_CONNECTION=sqlite/m.test(text)) return /^DB_TESTING_DATABASE=/m.test(text) ? text : null;
        return text.replace(/^DB_CONNECTION=sqlite\n(#? ?DB_\w+=.*\n)*/m, [
            `DB_CONNECTION=${values.driver}`, 'DB_HOST=127.0.0.1', 'DB_PORT=3306', `DB_DATABASE=${values.db}`, `DB_TESTING_DATABASE=${values.db}_testing`,
            'DB_USERNAME=root', 'DB_PASSWORD=', '# Folder of mysqldump, when it is not in the path. XAMPP: C:/xampp/mysql/bin', 'DB_TOOLS_PATH=', '',
        ].join('\n'));
    });
}

change('phpunit.xml', `tests must use ${values.driver} and ${values.db}_testing, with force="true"`, (text) => (text.includes('_testing"') ? text
    : text.replace(/ *<env name="DB_CONNECTION".*\n *<env name="DB_DATABASE".*\n( *<env name="DB_URL".*\n)?/, [
        `        <env name="DB_CONNECTION" value="${values.driver}" force="true"/>`, `        <env name="DB_DATABASE" value="${values.db}_testing" force="true"/>`, '        <env name="DB_URL" value="" force="true"/>', '',
    ].join('\n'))));

change('bootstrap/app.php', 'add SecurityHeaders, EnsureAccountIsUsable and a general request limit (see references/laravel-build.md)', (text) => {
    if (text.includes('SecurityHeaders')) return text;
    const edited = text.replace(/(->withMiddleware\(function \(Middleware \$middleware\)(?:: void)? \{\n)\s*\/\/\n/, [
        '$1        $middleware->append(SecurityHeaders::class);',
        '        // Far above what busy people do; it stops scripts hammering the site.',
        "        $middleware->web(append: ['throttle:300,1,web', EnsureAccountIsUsable::class]);",
        '        // Refuses requests that name another site as the host. Off on your own computer.',
        '        $middleware->trustHosts();', '',
    ].join('\n'));
    return edited === text ? null : edited.replace('<?php\n\n', '<?php\n\nuse App\\Http\\Middleware\\EnsureAccountIsUsable;\nuse App\\Http\\Middleware\\SecurityHeaders;\n');
});

change('app/Providers/AppServiceProvider.php', 'in boot(): Model::shouldBeStrict(! $this->app->isProduction()) and Paginator::useBootstrapFive()', (text) => {
    if (text.includes('shouldBeStrict')) return text;
    const edited = text.replace(/(public function boot\(\): void\n {4}\{\n)\s*\/\/\n/, [
        '$1        Paginator::useBootstrapFive();', '',
        '        // Repeated queries, missing columns and ignored form fields are errors while developing.',
        '        Model::shouldBeStrict(! $this->app->isProduction());', '',
        '        // Nobody wipes the real database by accident.',
        '        DB::prohibitDestructiveCommands($this->app->isProduction());', '',
    ].join('\n'));
    return edited === text ? null : edited.replace('use Illuminate\\Support\\ServiceProvider;', 'use Illuminate\\Database\\Eloquent\\Model;\nuse Illuminate\\Pagination\\Paginator;\nuse Illuminate\\Support\\Facades\\DB;\nuse Illuminate\\Support\\ServiceProvider;');
});

console.log(`\nDone. Next:
  1. Create two empty databases: ${values.db} and ${values.db}_testing
  2. composer require laravel/fortify spatie/laravel-permission spatie/laravel-activitylog
  3. composer require --dev larastan/larastan
  4. Add deactivated_at and must_change_password to the users table, and to $attributes in the User model (see EnsureAccountIsUsable)`);
if (byHand.length) console.log(`\nDo by hand, these files were already changed:\n  - ${byHand.join('\n  - ')}`);

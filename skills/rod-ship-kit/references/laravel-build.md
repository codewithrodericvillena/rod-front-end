# Building with Laravel and Blade

For Laravel 13 and PHP 8.4+. Older tutorials mention `app/Http/Kernel.php`, `RouteServiceProvider` and `routes.php`; those are gone. Middleware is registered in `bootstrap/app.php`, routes live in `routes/web.php`.

Contents: [How a request travels](#how-a-request-travels) | [New project](#new-project) | [One module from start to finish](#one-module-from-start-to-finish) | [Access](#access) | [Login](#login) | [Two people at once](#two-people-at-once) | [Money and quantities](#money-and-quantities) | [Activity log](#activity-log) | [Files](#files) | [Lists, search and reports](#lists-search-and-reports) | [Queues and schedules](#queues-and-schedules) | [Tests](#tests) | [Public pages](#public-pages) | [Done means](#done-means)

## How a request travels

Browser → `public/index.php` → middleware (login, access, limits) → route → controller → form request checks the input → model talks to the database → Blade shows the result. Know where a problem belongs: access in middleware and policies, input in form requests, rules in models and the database, display in Blade. A controller only connects them and stays short.

## New project

```
composer create-project laravel/laravel laravel-new
node "KIT/scripts/starter.mjs" . --db my_system
composer require laravel/fortify spatie/laravel-permission spatie/laravel-activitylog
composer require --dev larastan/larastan
node "KIT/../rod-front-end/scripts/setup.mjs" . --color "belize hole" --font lato --admin
git init
```

Run this in the project folder. `KIT` is the folder of the rod-ship-kit skill. Composer only installs into an empty folder and the plan is already in this one, so the starter moves Laravel up from `laravel-new` and keeps every file you already have. The starter also adds and connects: security headers, the account check, the branch trait, backup and speed commands, the access test, a test database guard, Larastan settings and GitHub checks. Read what it prints at the end.

- Remove the default SQLite file, the welcome page and Tailwind (`@tailwindcss/vite`, `resources/css/app.css`) from a new project. The pages use Bootstrap.
- Create the two databases yourself, for example `mysql -u root -e "create database my_system; create database my_system_testing"`. Ask first if a database with that name exists.
- Delete `BelongsToBranch` if records are not separated, or rename it to what separates them.
- Run locally with `php artisan serve`. Under XAMPP's `htdocs`, the root `.htaccess` blocks Apache from showing `.env`.

## One module from start to finish

Every module does **create, read, update, delete and search**, in this order:

1. **Migration.** Foreign keys with `constrained()`, unique keys, the right length, `not null` unless empty has a meaning. Add indexes for the columns the list filters and sorts by. A migration that already ran elsewhere is never edited; write a new one.
2. **Model.** `$fillable` lists only what a form may set, never `branch_id`, `user_id`, `status` or a price. Casts for dates and enums. Relations. Rules that must always hold live here as methods (`$request->approve($user)`), not in the controller.
3. **Form request.** All rules in one place, used as `$request->validated()`, never `$request->all()`. For updates, `Rule::unique(...)->ignore($item)`. Limit length and range of everything.
4. **Controller.** A resource controller with route model binding: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`. Other actions get their own POST route with a verb: `requests.approve`.
5. **Views.** `{{ }}` always; `{!! !!}` never for anything a person typed. Forms have `@csrf`, keep typed values with `old('name', $item->name)`, show errors next to the field, and send `@method('PUT')` or `@method('DELETE')`. Success returns to the list with a short message. Lists use `@forelse` with a helpful empty state.
6. **Delete only by a form with confirmation**, never by a link: browsers and search robots open links by themselves. Records used elsewhere are archived (`archived_at`) and keep showing in old documents.
7. **Tests and demo data.** Factory, seeder rows that look real but are clearly demo, and the tests below.

```php
Route::middleware('auth')->group(function () {
    Route::resource('items', ItemController::class)->middlewareFor(['index', 'show'], 'can:items.view')
        ->middlewareFor(['create', 'store', 'edit', 'update'], 'can:items.manage')
        ->middlewareFor('destroy', 'can:items.archive');
    Route::post('requests/{request}/approve', ApproveRequestController::class)->middleware('can:requests.approve')->name('requests.approve');
});
```

## Access

- Permissions are small verbs: `items.view`, `items.manage`, `requests.approve`. Roles are groups of permissions. Code asks for permissions, never for role names.
- List permissions once in a class, and create them in a **migration**, so every server has them.
- Check on the server for every address. Hiding a button is only politeness.
- "May this person do this to **this** record?" belongs in a policy: own request, same branch, right state.
- Records of another branch answer 404, not 403, so nobody learns that they exist. `BelongsToBranch` does this through route model binding. Form fields that name a record use `Item::existsInBranch()`.
- Nobody approves their own request, changes their own role or removes the last administrator.

## Login

Fortify does the work; the pages are yours.

- Fortify opens many addresses at once (registration, password reset, passkeys). Keep only what you use in `features` of `config/fortify.php`, or call `Fortify::ignoreRoutes()` and list yours in `routes/web.php`. `AccessTest` shows what is open.
- Laravel itself opens `/storage/{path}` for signed links to the private disk. Set `'serve' => false` for the `local` disk in `config/filesystems.php` unless you use `temporaryUrl()`.
- Registration is off unless the requirements say people may sign up. Administrators create accounts with a temporary password and `must_change_password`.
- Two-step login (`Features::twoFactorAuthentication`) is available to everyone and required for administrators. Test the whole path, including recovery codes.
- Never switch two-step login off so that the page check can get in. Give the demo administrator a secret in the demo seeder (`'two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP')`, `'two_factor_confirmed_at' => now()`, which are not fillable, so use `forceFill`) and put the same text as `"secret"` next to the password in `docs/ship/screens.json`. The check then types a real code.
- Limit tries per account (Fortify) **and** per address (`throttle:20,1,login` on the login route).
- The same message for a wrong name and a wrong password. Passwords: at least 12 characters, `Password::defaults()` with `uncompromised()` in production.
- The User model has `protected $attributes = ['deactivated_at' => null, 'must_change_password' => false];`. Without it, accounts made by a factory fail in strict mode.
- Turning an account off sets `deactivated_at`; `EnsureAccountIsUsable` ends the session on the next click. Resetting a password also deletes that person's rows in `sessions`.
- The first administrator is created by a command, never by a web page or a fixed password.

## Two people at once

Reading a value, deciding, then saving is wrong as soon as two people do it together. Lock the row first:

```php
DB::transaction(function () use ($itemId, $quantity) {
    $item = Item::lockForUpdate()->findOrFail($itemId);
    if ($item->on_hand < $quantity) {
        throw ValidationException::withMessages(['quantity' => "Only {$item->on_hand} left."]);
    }
    $item->decrement('on_hand', $quantity);
    $item->movements()->create([...]);
}, attempts: 3);
```

- Lock several rows always in the same order (by id), or two people wait for each other forever.
- **Pressing Save twice:** put `Str::uuid()` in a hidden field, store it in a `unique` column, and return the first record when it comes again.
- **Running numbers** (`REQ-0001`): lock the counter row of that branch and year, plus a unique key.
- **Changed by someone else meanwhile:** send `updated_at` with the edit form and refuse to overwrite a newer version.
- **Same new code or name at the same moment:** the `unique` rule lets both through and the database stops the second one. Catch `UniqueConstraintViolationException` and answer "already taken" instead of a server error.
- Keep history in a table that only grows (stock movements, payments). A mistake is corrected with an opposite entry and a reason, not by editing. Test that the sum of the movements equals the number shown.

## Money and quantities

Whole numbers in the smallest unit: centavos, grams, pieces. `bigInteger`, never `float`. Work out totals on the server, and save the price and the name inside the document, so a later change does not rewrite old papers.

## Activity log

`spatie/laravel-activitylog` on every model that matters, with before and after:

```php
public function getActivitylogOptions(): LogOptions
{
    return LogOptions::defaults()->logFillable()->logOnlyDirty()->dontSubmitEmptyLogs();
}
```

Also log logins, failed logins, approvals, exports and permission changes. Leave out passwords and tokens. Nobody can edit or delete the log in the application, and administrators can search it by person, record and date. Method names differ between versions: check the installed one.

## Files

Validate with `File::types([...])->max('10mb')`, keep them on the private disk with a generated name, and store the original name in a column. Send them through a controller that checks access, as a download unless the type is known to be safe to show. Never put uploads in `public/`. Save the file first and stop when `store()` returns `false`, then write the record in a transaction: a full disk must not leave a record without its file.

## Lists, search and reports

- `paginate(20)->withQueryString()` so filters survive the next page. Load relations with `with()`.
- Search with bound values only: `where('name', 'like', '%'.$escaped.'%')`, escaping `%` and `_`. A sort column comes from a fixed list, never straight from the address.
- With many records, search by the beginning of a word or with a full-text index; `%word%` reads the whole table.
- Totals come from the database (`sum`, `groupBy`), not from loading all rows.
- Exports stream row by row (`lazyById`), respect the same access rules and filters, and are safe for Excel: put `'` in front of text that starts with `=`, `+`, `-`, `@` or a tab.

## Queues and schedules

Mail, big exports and reports run in a queue: `ShouldQueue`, `tries`, `backoff`, `afterCommit()`. A job may run twice, so make the second run harmless. Schedule in `routes/console.php`: `backup:run` daily, `queue:prune-failed`, cleaning of old logs if the requirements allow it. On hosting without a worker, the scheduler can run `queue:work --stop-when-empty` every minute.

## Tests

Each requirement number appears in a comment next to its test (`// R07`); the gate checks this. A requirement that a gate command proves says so in its heading, for example `### R34 Daily backup (by check: backup)`; the name must be one of the `commands` in `gate.json`.

- Git does not keep empty folders. If you delete the example in `tests/Unit` and have no other unit test, take the `Unit` suite out of `phpunit.xml`, or `php artisan test` fails on every fresh copy.
- **Access:** fill `tests/Feature/AccessTest.php`. It fails when a new address has no rule.
- **Other branch:** for every address with a record in it, and for every form field that names a record.
- **Rules:** allowed and refused, with what is in the database afterwards.
- **Same moment:** `RunsAtOnce` sends a real request from several processes together (`$this->atOnce(6, $user, "POST /items/5/issue", [...])`). Use it for stock, numbers, balances and approvals.
- Use the real database, not SQLite: locks, keys and text comparison behave differently.

## Public pages

Only pages open to everyone need this: one `h1` with the words people search for, headings in order, a title under 60 characters and a description under 155, meaningful addresses, `alt` text, images in WebP with a size, a `sitemap.xml`, and `noindex` for login pages. Measure speed with PageSpeed Insights once it is online. Never invent reviews or numbers.

## Done means

- [ ] The main job works in a browser, also at 375px
- [ ] Search, filter, sort, pages, empty state and errors work
- [ ] Every address is in the access test, with the other branch tried
- [ ] Input is checked on the server, by rules and by database keys
- [ ] Changes are in the activity log
- [ ] Used records are archived, not deleted
- [ ] New pages are in `docs/ship/screens.json`, with demo data
- [ ] All tests, Pint, Larastan and the build pass

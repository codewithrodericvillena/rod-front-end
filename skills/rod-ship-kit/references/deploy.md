# Putting a Laravel system online

The base for a project's own `docs/DEPLOY.md`. Keep only what applies, and fill in real names. Going live always needs the owner's yes.

Contents: [Choose a server](#choose-a-server) | [Before the first time](#before-the-first-time) | [.env](#env) | [Install](#install) | [Shared hosting](#shared-hosting) | [Update](#update) | [Scheduler and queue](#scheduler-and-queue) | [Backups](#backups) | [After going live](#after-going-live) | [When something goes wrong](#when-something-goes-wrong)

## Choose a server

| Kind | Good for | Mind |
|---|---|---|
| Shared hosting (cPanel) | Small systems, low cost | Ask for PHP 8.4, SSH, cron and a document root you can set |
| VPS | Full control, queue workers | You install updates and security yourself |
| Managed Laravel cloud | Little care needed | Costs more as it grows |

A domain name points to the server through DNS (an `A` record). Changes can take some hours. HTTPS needs a certificate; Let's Encrypt is free and most hosts switch it on with one button.

## Before the first time

- PHP 8.4+ with `pdo_mysql`, `mbstring`, `openssl`, `dom`, `fileinfo`, `ctype`, `zip`, `gd` if images are handled
- A MySQL or MariaDB version that still gets security updates
- The web server shows **only the `public/` folder**. Everything else, above all `.env`, must be unreachable
- Its own database user with rights on this one database, not `root`

## .env

```ini
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain
LOG_STACK=daily
LOG_LEVEL=warning
DB_USERNAME=my_system
DB_PASSWORD=a-long-random-password
SESSION_SECURE_COOKIE=true
QUEUE_CONNECTION=database
```

Leave `DB_TESTING_DATABASE` empty on the server. Read settings with `config()`, never `env()` outside the `config` folder, because `.env` is not read once the settings are cached.

## Install

```sh
composer install --no-dev --optimize-autoloader
php artisan key:generate      # once only, and keep a copy of the key: encrypted data needs it
npm ci && npm run build       # or build on your computer and upload public/build
php artisan migrate --force
php artisan optimize
```

`storage/` and `bootstrap/cache/` must be writable. Create the first administrator with the project's own command. Never run `migrate:fresh` or the demo seeder on the server.

## Shared hosting

1. Put the project **next to** the web folder, not inside it: `/home/you/my-system`, and point the domain's document root to `/home/you/my-system/public`.
2. If the document root cannot be changed, copy the content of `public/` into `public_html/` and correct the two paths in `index.php`. Repeat this after updates that change `public/`.
3. Without SSH: build and install on your computer with the same PHP version, upload the files including `vendor/` and `public/build/`, and import the database with phpMyAdmin.
4. Add one cron job: `* * * * * cd /home/you/my-system && php artisan schedule:run >> /dev/null 2>&1`

## Update

```sh
php artisan backup:run
php artisan down
git pull
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize
php artisan reload            # restarts queue workers
php artisan up
```

If something is wrong: `php artisan down`, go back to the last version in Git, restore the backup if a migration changed data, `php artisan up`.

## Scheduler and queue

The cron line above runs everything planned in `routes/console.php`. A queue worker must keep running: use Supervisor or systemd on a VPS with `php artisan queue:work --tries=3 --max-time=3600`. On shared hosting let the scheduler start `queue:work --stop-when-empty` every minute.

## Backups

`php artisan backup:run` writes one zip with the database and all uploaded files and removes copies older than 14 days. Schedule it daily. **A backup on the same machine is lost with the machine,** so copy it elsewhere every day; the files hold personal data, so protect that place too. On Linux servers, `spatie/laravel-backup` is a good choice when copies should go straight to cloud storage with a warning by mail.

To restore: `php artisan down`, unzip, `mysql my_system < database.sql`, put `uploads/private/` and `uploads/public/` back into `storage/app/`, check the system, `php artisan up`. Practise this once on another machine before you need it.

## After going live

- `https://your-domain/up` answers; let a free uptime service watch it
- `/.env` and `/.git/config` answer "Not found"
- `http://` sends to `https://`
- The main job of each role works, with a real account
- `storage/logs/` shows no new errors after the first day
- Behind a proxy or load balancer: set trusted proxies, or the login limits see all visitors as one

## When something goes wrong

| You see | Look at |
|---|---|
| A white page or 500 | `storage/logs/`, folder rights of `storage/`, `php artisan config:clear` |
| Page without styling | `public/build` is missing: run `npm run build` |
| "Page expired" on every form | `APP_URL`, HTTPS and `SESSION_SECURE_COOKIE` do not fit together |
| Mails or reports never arrive | The queue worker is not running: `php artisan queue:failed` |
| Old settings after a change | `php artisan optimize:clear`, then `php artisan optimize` |

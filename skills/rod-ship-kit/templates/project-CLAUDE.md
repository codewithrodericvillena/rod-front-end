# FILL_IN project name

One sentence: what it is and for whom. The plan is in `docs/ship/`: requirements, architecture, design, BOARD (tasks) and test-report. Follow it. New ideas go under "Ideas" on the board, not into the code.

## Rules this system must never break
The few rules that would hurt people or data if broken, each with its requirement number.

## Technology
- Laravel 13, Blade, Bootstrap 5.3 with the Rod theme, all installed locally. No CDN.
- Database: FILL_IN name, tests use FILL_IN name_testing. Never touch any other database.
- No new packages unless docs/ship/architecture.md lists them.

## Commands
- PHP to use: FILL_IN, for example a line that puts the right PHP first in the path
- Run: `php artisan serve` and `npm run dev`
- Check: `php artisan test`, `php vendor/bin/pint`, `php vendor/bin/phpstan analyse`, `npm run build`

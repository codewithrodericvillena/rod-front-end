# Enterprise checklist

What "ready for real work" means in this kit. The final check goes through every line and writes the evidence in `docs/ship/test-report.md`: a test name, a command with its result, or what was seen on which page. "Looks fine" is not evidence. A line that does not apply says why.

Based on the OWASP Laravel cheat sheet, OWASP ASVS 5.0, ISO/IEC 25010:2023 and lessons from real projects. It is a working list, not a certificate.

## 1. Access
- Every address needs a login unless it is meant to be public, and checks a permission on the server. `AccessTest` lists all of them.
- Another branch's or owner's record cannot be seen, searched, counted, exported, changed or named in a form. Tried with two branches.
- Own request cannot be approved by the same person. Nobody raises their own rights. The last administrator cannot be removed.
- Extra form fields (`role`, `branch_id`, `status`, `price`) are ignored.

## 2. Login
- Two-step login works, with recovery codes, and is required for administrators.
- Tries are limited per account and per address. Messages do not reveal which names exist.
- Temporary passwords must be changed. A deactivated account is out on the next click.
- Login creates a new session; logout ends it. Cookies are `HttpOnly`, `SameSite`, and `Secure` online.

## 3. Data that stays right
- Rules are also in the database: foreign keys, unique keys, checks.
- Things that belong together are saved in one transaction.
- Pressing Save twice makes one record. Two people at the same moment break no rule. Proven with real processes.
- Money and quantities are whole numbers. The history adds up to the balance.
- Used records are archived. Old documents keep their names and prices.

## 4. Trace
- Who did what and when, with before and after, for every important record, login, approval, export and permission change.
- The log cannot be changed in the application, holds no passwords, and can be searched.

## 5. Recovery
- `backup:check` made a backup, restored it and found every table and file identical.
- The guide says where backups go, that a copy leaves the machine, and how to restore, step by step.

## 6. Attacks
- Nothing a person typed is shown unescaped. No raw SQL with input in it. Sort and filter names come from a fixed list.
- Forms have CSRF protection. Nothing changes through a GET address.
- Uploads: type and size checked by content, private, generated name, sent through an access check.
- Security headers on every answer, error pages included. No secrets in Git, in pages or in logs.
- Error pages show no technical details with `APP_DEBUG=false`.
- `composer audit` and `npm audit` are clean.

## 7. Speed and growth
- `speed:check` with 100,000 records: every list, search, dashboard and report under 500 ms, at most 40 queries, none repeated in a loop.
- Long work runs in a queue, can be repeated safely, and a failure is visible to someone.

## 8. Screens
- `screens.mjs` finds nothing on five sizes, light and dark, for every page.
- The most used action of each role is visible without scrolling at 375x812 and 1024x768.
- Everything works with the keyboard. Status is never shown by color alone.
- Empty, error, no-permission, not-found, expired-page and maintenance states exist and help the person on.
- Dangerous actions are confirmed and say what will happen.

## 9. Code
- All tests pass, each requirement has one, and the tests fail when the rule is broken (try three on a throwaway copy).
- Larastan and Pint pass without new exceptions. No dead code, no debug output, no unused packages.

## 10. Running it
- A new person installs it on a fresh copy with only the guide.
- `APP_DEBUG=false`, HTTPS, `/up` watched, logs rotated, scheduler and queue running: all described.
- Guides for users and administrators match the real screens.

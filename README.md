# Rod Ship Kit

**A team of AI agents that plans, builds, tests and documents Laravel web systems, and keeps going until a real quality gate passes.**

You describe the system in your own words and approve one plan. [Claude Code](https://claude.com/claude-code) then works as seven roles: project manager, business analyst, system architect, UI/UX designer, developer, tester and documentation writer. Scripts decide when the work is finished, not the AI.

The kit includes **rod-front-end**, a design skill for Laravel with Bootstrap and for Next.js or React with Tailwind. It works [on its own](#rod-front-end-the-design-skill) too.

![The admin panel in light and dark mode, and on a phone](docs/admin.png)

## Contents

- [How it works](#how-it-works)
- [The team](#the-team)
- [What "finished" means](#what-finished-means)
- [What has been tested](#what-has-been-tested)
- [Requirements](#requirements)
- [Install](#install)
- [Build a system](#build-a-system)
- [Cost and limits](#cost-and-limits)
- [Other AI tools](#other-ai-tools)
- [rod-front-end, the design skill](#rod-front-end-the-design-skill)
- [Project structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Credits](#credits)
- [License](#license)

## How it works

1. **Plan.** The analyst writes numbered requirements, the architect designs the data and the access rules, and the designer plans the screens.
2. **You approve once.** You see a short plan and all open questions in one message.
3. **Loop.** For every task the developer builds it with tests, then the tester tries to break it. Failed work goes back. After two failed tries a stronger model takes over. After three, the task is marked blocked and the team continues with what it can do.
4. **Finish.** The guides are written, the whole system is checked again, and the gate runs.

The plan, the task board, the decisions and the bugs are normal files in `docs/ship/` of your project. If a session ends or you reach a usage limit, say "continue" and the work goes on from the board.

Nothing is pushed, deployed or paid for without your yes.

## The team

| Role | Model | What it does |
|---|---|---|
| Project manager | Your main session, Opus recommended | Talks to you, splits the work, runs the loop, commits |
| Business and system analyst | Opus | Users, rules, permissions, requirements that can be tested |
| System design architect | Opus | Database, modules, security risks, speed |
| UI/UX designer | Opus | Screens and their states, reviews the finished pages |
| Developer | Sonnet, Opus on the third try | Builds one task at a time, with tests |
| Tester | Sonnet, Opus for the final check | Tries to break it, never edits the application |
| Documentation writer | Sonnet | Install, deploy, user and administrator guides |

The agents use the names `opus` and `sonnet`, so they follow new versions by themselves.

## What "finished" means

Only `gate.mjs` can set a project to done. It runs these checks:

- every task is done, and every requirement has a test
- all tests, Larastan, Pint and the production build pass
- every address needs a login unless it is on the public list
- no known weaknesses in Composer and npm packages
- a backup is made, **restored**, and compared table by table
- lists are measured with 100,000 rows: under 500 ms and no query repeated in a loop
- every page is measured at five sizes, in light and dark mode
- the guides are complete, no bug above "low" is open, and no secrets are in Git

The tester's checklist adds what a script cannot judge: two people saving at the same moment, records of another branch, wrong files, and wrong steps. It is in [enterprise-checklist.md](skills/rod-ship-kit/references/enterprise-checklist.md).

## What has been tested

Results so far, including what is missing.

| Test | Result |
|---|---|
| **Finding hidden bugs.** A small Laravel app with 8 serious hidden bugs and passing tests, given to the tester without a hint | Found 8 of 8, twice. It listed 30 and 26 problems in total, also real ones nobody had planted. |
| **The loop.** Real Claude Code sessions | Continues when a session stops early, waits while an agent works, works around a blocked task, stops to ask |
| **Agent models** | Confirmed: Opus as project manager, Sonnet as developer and tester |
| **Backup and restore** on MariaDB | Restored copy identical. A deliberately broken backup is noticed. |
| **Speed check** with 100,000 rows | Works, and catches a repeated query |
| **Admin panel** | 0 problems in 20 measurements, 320 to 1440px, light and dark |
| **rod-front-end** | Setup gives the same files as before the kit, for Laravel and Next.js |
| **A complete system from one paragraph** | **Not finished yet.** Three test systems are planned; the first is being planned. |

So the parts are tested, but the kit has not yet delivered a whole system from start to finish. Review what it builds before real people depend on it. It does not replace a professional security test.

## Requirements

- A recent [Claude Code](https://claude.com/claude-code) (tested with 2.1.347), with access to Opus and Sonnet
- PHP 8.4 or newer, Composer, Node.js 22 or newer, Git
- MySQL or MariaDB
- Chrome or Edge, for measuring the pages

On Windows with XAMPP, check `php -v` first. An old PHP is often the first one found. [Laravel Herd](https://herd.laravel.com) is an easy way to get a new one.

## Install

In Claude Code:

```
/plugin marketplace add codewithrodericvillena/rod-ship-kit
/plugin install rod-ship-kit@rod-ship-kit
```

Start a new session afterwards. To update later, run this in a terminal:

```
claude plugin marketplace update rod-ship-kit
claude plugin update rod-ship-kit@rod-ship-kit
```

**You had `rod-front-end` before?** The repository has a new name and the skill moved to `skills/rod-front-end`. Delete your old copy and install again as shown here or under [Other AI tools](#other-ai-tools). Projects you already built with it keep working.

## Build a system

Open an empty folder in Claude Code, choose Opus, and describe what you need:

> Use rod-ship-kit to build a booking system for a dental clinic with two branches. Patients are registered at the desk, dentists see only their own day, and the owner wants a report every month.

Write it the way you would tell a person: who uses it, what they do now, and what goes wrong. The analyst asks about the rest.

To go on later, open the same folder and say:

> continue

To stop for a while, say "pause".

## Cost and limits

- Agents use far more of your plan than a normal chat. In our tests, one careful test of a small app took 40 minutes and about 3.30 US dollars at API prices. A whole system is many times that and can take several sessions.
- It is made for Laravel with Blade, Bootstrap and MySQL or MariaDB. Other frameworks may follow.
- One developer works at a time, because coding steps depend on each other.
- Some things need real people: user ratings, legal questions, a professional security test, and other browsers than Chrome and Edge.

## Other AI tools

Copy both skills and the AI plays the roles one after another. There are no separate agents and no automatic loop, so say "continue" after each step.

```
git clone https://github.com/codewithrodericvillena/rod-ship-kit.git "$HOME/rod-ship-kit"
```

Then copy the two folders inside `skills` into the place where your tool looks for skills:

| Tool | For one project | For all projects |
|---|---|---|
| Google Antigravity | `.agents/skills` | `~/.gemini/config/skills` |
| OpenAI Codex | `.agents/skills` | `~/.agents/skills` |
| GitHub Copilot | `.agents/skills` | `~/.copilot/skills` |
| OpenCode | `.agents/skills` | `~/.config/opencode/skills` |
| Cursor | `.agents/skills` | `~/.cursor/skills` |

These folders can change. If a tool does not find the skills, check its own documentation. What has been tried:

| Tool | Team and loop | rod-front-end |
|---|---|---|
| Claude Code | Yes | Tested |
| Google Antigravity | One role after another, not tested yet | Tested with the Antigravity CLI |
| Codex, GitHub Copilot, OpenCode, Cursor | One role after another, not tested yet | Not tested yet |

A chat window without skills also works for design: paste [SKILL.md](skills/rod-front-end/SKILL.md) and the recipes for your stack, then describe your page.

---

## rod-front-end, the design skill

**Clean, flat, responsive front ends for Laravel with Bootstrap 5.3, and for Next.js and React with Tailwind CSS 4.** It decides the design first, builds the page with reusable components, and then measures the result against real design rules.

![The demo page on a desktop and on a phone](docs/main.png)

- **Two stacks, one skill.** It looks at your project and never mixes Bootstrap and Tailwind.
- **One setup command,** and everything is served from your own site. No CDN.
- **Readable colors by default.** Pick any color and the theme works out shades with at least 4.5:1 contrast.
- **Respects your design.** On a site that has its own look, it improves the page and keeps your colors and fonts.
- **Safe to run.** Setup never overwrites a file you already have.

It needs Laravel 9.19 or newer with Vite, or Next.js (App Router) or Vite React with Tailwind CSS 4, and Node.js 20 or newer.

### With an AI tool

> Use rod-front-end to build a landing page for my bakery. Green, friendly, main action is "Order online".

> Redesign this dashboard. It looks crowded.

> Use rod-front-end to improve my portfolio. Keep my colors and fonts.

### By hand

Run this from your project folder. Change the path to where the kit is:

```
node "$HOME/rod-ship-kit/skills/rod-front-end/scripts/setup.mjs" . --color "belize hole" --font lato --demo
```

| Option | What it does | Default |
|---|---|---|
| `--color` | A color name from the list below, or a `#rrggbb` code in quotes | `belize hole` |
| `--font` | One of the eight fonts below | `lato` |
| `--demo` | Adds a sample page that shows every component | off |
| `--admin` | Laravel: adds the admin panel with side menu, tables, filters, numbers and dark mode | off |

To see the demo, run `npm run dev` and open `/rod-demo`. In Laravel, first add the pages to `routes/web.php`:

```php
Route::view('/rod-demo', 'rod-demo');
Route::view('/rod-admin-demo', 'rod-admin-demo'); // with --admin
```

In a new Next.js project, remove the starter styles and the Geist fonts as the setup tells you, or they override the theme. The demo page needs Next.js; Vite projects get everything else.

### Components

In Laravel:

```blade
<x-rod.layout title="Home" description="Fresh bread, ready when you are.">
    <x-slot:nav>
        <li class="nav-item"><a class="nav-link" href="#how">How it works</a></li>
    </x-slot:nav>
    <x-slot:cta><a class="btn btn-primary" href="/order">Order online</a></x-slot:cta>

    <x-rod.hero :image="asset('images/bread.webp')" title="Fresh bread, ready when you are" lead="Order tonight, collect at seven.">
        <a class="btn btn-primary btn-lg" href="/order">Order online</a>
    </x-rod.hero>

    <x-rod.section id="how" title="How it works">
        <div class="row g-5">
            <div class="col-md-4">
                <x-rod.feature icon="basket" step="1" title="Choose">Pick your bread before midnight.</x-rod.feature>
            </div>
        </div>
    </x-rod.section>
</x-rod.layout>
```

In React:

```tsx
<Hero title="Fresh bread, ready when you are" lead="Order tonight, collect at seven." image={<Image src={bread} alt="" fill sizes="100vw" priority />}>
  <Link className="rod-btn rod-btn-lg" href="/order">Order online</Link>
</Hero>

<Section id="how" title="How it works">
  <div className="grid gap-12 md:grid-cols-3">
    <Feature icon={ShoppingBasket} step={1} title="Choose">Pick your bread before midnight.</Feature>
  </div>
</Section>
```

| Laravel | React | Use it for |
|---|---|---|
| `<x-rod.layout>` | `<Header>` | The page shell with the navbar. In Next.js the rest of the shell is your `layout.tsx`. |
| `<x-rod.hero>` | `<Hero>` | A headline on a photo, in six styles |
| `<x-rod.section>` | `<Section>` | A page section with the whitespace built in |
| `<x-rod.feature>` | `<Feature>` | An icon with a title and text, as a feature or a numbered step |
| `<x-rod.field>` | `<Field>` | A form field with its label, help text and error message |
| `<x-rod.quote>` | `<Quote>` | A testimonial |
| `<x-rod.admin.*>` | | Admin panels: 14 components, explained in [admin-panels.md](skills/rod-front-end/references/admin-panels.md) |

The files are copied into your project, so you can change them freely. Every option is in [laravel-bootstrap.md](skills/rod-front-end/references/laravel-bootstrap.md) and [react-tailwind.md](skills/rod-front-end/references/react-tailwind.md).

### Colors and fonts

![The same page in green, yellow, purple and red](docs/themes.png)

**Colors:** turquoise, green sea, emerald, nephritis, peter river, belize hole, amethyst, wisteria, wet asphalt, midnight blue, sun flower, orange, carrot, pumpkin, alizarin, pomegranate, or any `#rrggbb` code.

**Sans-serif fonts:** `lato`, `open-sans`, `raleway`, `montserrat`, `pt-sans`

**Serif fonts:** `cardo`, `merriweather`, `pt-serif`

To change them later:

- **Laravel:** edit `resources/scss/_rod-settings.scss`. A new font must also be installed, for example `npm install @fontsource/raleway`.
- **React:** delete `rod-settings.css` next to your global CSS file and run the setup again with the new `--color` and `--font`. It works out the readable shades for you.

### Text on images

![Dark overlay, brand overlay, text in a box, blurred image and floor fade](docs/images.png)

| `treatment` | Choose it when |
|---|---|
| `overlay` | You are not sure. This is the default. |
| `brand` | The photo should take on your color |
| `box` | The photo is busy or must keep its real colors |
| `blur` | The photo is only there for mood |
| `fade` | The photo is the star and the text can sit at the bottom |
| `text` | The photo is already calm and dark behind the text |

### Design rules

| Topic | Rule |
|---|---|
| Body text | 15 to 25px, line spacing 120 to 150%, 45 to 90 characters per line |
| Headlines | Really big, and lighter in weight as they grow |
| Typeface | Only one |
| Color | One base color, saved for what needs attention. No pure black. |
| Icons | Recognizable, labelled, and never the star of the page |
| Whitespace | Between elements, groups and sections, without exaggerating |
| Conversion | Repeat the main action, name the benefit, ask for little |
| Work screens | The most-used action is visible without scrolling, on phones and tablets |
| Honesty | Reviews, deadlines and stock counts must come from real data |

The full set, with the reasons, is in [design-rules.md](skills/rod-front-end/references/design-rules.md). Fonts, photos, icons and inspiration sites are in [resources.md](skills/rod-front-end/references/resources.md).

### Check a page

1. Open the page in your browser and open the developer console (F12).
2. Paste the contents of [audit.js](skills/rod-front-end/scripts/audit.js) and press Enter.
3. Fix what it lists, then repeat at 320, 375, 768, 1024 and 1440px wide.

It cannot judge text on photos or whether a page is beautiful. Look at those yourself.

### Browser support

- **Laravel theme**, from Bootstrap 5.3: current Chrome, Edge, Firefox, Safari and Opera, iOS 12+ and Android 6+.
- **Admin panel:** Chrome and Edge 111+, Firefox 121+ and Safari 16.2+.
- **React theme**, from Tailwind CSS 4: Chrome 111+, Firefox 128+ and Safari 16.4+.

Everything was tested in Chrome-based browsers: the Laravel demo on Laravel 13 from 320 to 2560px, the React pages on Next.js 15, Next.js 16 and Vite from 320 to 1440px. If you find a problem in Safari or Firefox, please open an issue.

---

## Project structure

```
rod-ship-kit/
├── .claude-plugin/          What Claude Code needs to install the kit
├── hooks/                   Keeps the loop going while the board says "running"
├── skills/
│   ├── rod-ship-kit/
│   │   ├── SKILL.md         The project manager's playbook
│   │   ├── agents/          The six other roles
│   │   ├── references/      Building, security checklist, deployment, evaluation
│   │   ├── templates/       Board, requirements, architecture, design, test report
│   │   ├── scripts/         Loop, gate, page measuring, project starter, and their tests
│   │   └── assets/laravel/  Access test, backup, speed check, security headers and more
│   └── rod-front-end/
│       ├── SKILL.md         Instructions for design work
│       ├── references/      Design rules, Laravel, React, admin panels, resources
│       ├── scripts/         Setup, color shades, page audit
│       └── assets/          Themes, components and demo pages
└── docs/                    Screenshots for this README
```

To check the kit after changing it, run `node --test` in `skills/rod-ship-kit/scripts` and `claude plugin validate .` in the main folder.

## Troubleshooting

**The team does not start**
Start a new session after installing, then name it: "Use rod-ship-kit to...". `/plugin` shows whether it is switched on.

**It keeps working when I want it to stop**
Say "pause", or change `Status: running` to `Status: waiting` in `docs/ship/BOARD.md`.

**It stopped in the middle**
Usually a usage limit. Open the folder later and say "continue".

**The backup check says `mysqldump` was not found**
Set `DB_TOOLS_PATH` in `.env` to the folder that holds it, for example `C:/xampp/mysql/bin`.

**The AI does not use the design skill**
Name it in your request: "Use rod-front-end to...".

**"Not a Laravel project, or a React project with Tailwind CSS"**
Run the setup from the project folder: the one with the `artisan` file, or with the `package.json` that lists `react` and `tailwindcss`.

**"This project already has its own design"**
Nothing is wrong and nothing was changed. The setup is only for new projects. Ask the AI to improve the pages with the design you have.

**The React page keeps the old font or colors**
Remove the starter styles (`:root`, `@theme`, `body`) from your global CSS file and the Geist fonts from `layout.tsx`.

**"No vite.config file found"** (Laravel)
The project uses Laravel Mix. Move it to Vite first, or copy the rules and components by hand.

**"Could not edit vite.config"** (Laravel)
Add the files it names to the `input` list yourself, then run the setup again.

**The page has no styling**
Run `npm run dev` while you work, or `npm run build` before you deploy.

**My Laravel project uses Tailwind**
Both can stay. Pages that use `<x-rod.layout>` load only this theme. Do not mix Tailwind classes into those pages.

## Credits

Created by [Roderic Villena](https://github.com/codewithrodericvillena).

The design rules are notes from Jonas Schmedtmann's course *Amazing Web Design in 1 Hour: 25+ Guidelines*, written in my own words. The course slides are not included, and this project is not affiliated with the author. The admin panel rules come from the public guidelines of Carbon, Primer, PatternFly, Shopify, Tabler and Filament.

Built on [Laravel](https://laravel.com), [Bootstrap](https://getbootstrap.com), [Bootstrap Icons](https://icons.getbootstrap.com), [Next.js](https://nextjs.org), [React](https://react.dev), [Tailwind CSS](https://tailwindcss.com), [Lucide](https://lucide.dev), [Fontsource](https://fontsource.org), and packages by [Spatie](https://spatie.be).

## License

[MIT](LICENSE). Free to use, change and share, including in commercial projects, as long as the copyright notice stays.

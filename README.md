# rod-front-end

**Clean, flat, responsive front ends for Laravel Blade and Bootstrap 5.3.**

A skill for AI coding tools, including [Claude Code](https://claude.com/claude-code) and [Google Antigravity](https://antigravity.google). It plans the design before writing the code, builds the page with reusable Blade components, and then measures the finished page against real design rules.

![The demo page on a desktop and on a phone](docs/main.png)

## Contents

- [Why](#why)
- [Features](#features)
- [Requirements](#requirements)
- [Install](#install)
- [Use it with any AI](#use-it-with-any-ai)
- [Quick start](#quick-start)
- [Blade components](#blade-components)
- [Colors and fonts](#colors-and-fonts)
- [Text on images](#text-on-images)
- [Design rules](#design-rules)
- [Check a page](#check-a-page)
- [Project structure](#project-structure)
- [Browser support](#browser-support)
- [Troubleshooting](#troubleshooting)
- [Credits](#credits)
- [License](#license)

## Why

Most pages look unprofessional for the same few reasons: small text, too many colors, unreadable text on photos and no breathing room. These problems have known answers with real numbers. This skill puts those answers into a workflow:

1. **Design first.** Decide the goal, the main action, one color, one font and the reading order.
2. **Build second.** Use the Blade components and Bootstrap, with as little custom CSS as possible.
3. **Check last.** Measure the page at five screen widths and fix what fails.

## Features

- **One setup command.** Downloads Bootstrap, Bootstrap Icons, Sass and your font into the project.
- **No CDN.** Everything is served from your own site.
- **Six Blade components** for layouts, heroes, sections, features, form fields and testimonials.
- **Recipes** for landing pages, login, dashboards, tables, product cards, empty states and dark mode.
- **Readable colors by default.** Pick any color and the theme works out a button and link shade with at least 4.5:1 contrast.
- **A page audit** that reports small text, long lines, weak contrast, sideways scrolling and more.
- **Not tied to one AI.** Plain Markdown in the open [Agent Skills](https://agentskills.io) format, with no model-specific features.
- **Safe to run.** Setup never overwrites a file you already have.

## Requirements

- Laravel 9.19 or newer, using Vite
- Node.js 20 or newer
- Any AI tool you like. The setup script, theme and components also work without one.

## Install

Pick your tool and run its command. They work in PowerShell, macOS and Linux.

**Claude Code**, for all your projects:

```
git clone https://github.com/codewithrodericvillena/rod-front-end.git "$HOME/.claude/skills/rod-front-end"
```

**Google Antigravity** (app, IDE and CLI), for all your projects:

```
git clone https://github.com/codewithrodericvillena/rod-front-end.git "$HOME/.gemini/config/skills/rod-front-end"
```

**Codex, Cursor, GitHub Copilot, OpenCode, Antigravity and others**, for one project. Run it from the project folder:

```
git clone https://github.com/codewithrodericvillena/rod-front-end.git .agents/skills/rod-front-end
```

Start a new session afterwards so the skill is picked up. To update it later, run `git pull` inside the folder you cloned.

If you commit your project to Git, delete the `.git` folder inside the copy first, or Git will treat it as a separate repository.

## Use it with any AI

| Tool | Project folder | Folder for all projects | Tested |
|---|---|---|---|
| Claude Code | `.claude/skills` | `~/.claude/skills` | Yes |
| Google Antigravity | `.agents/skills` | `~/.gemini/config/skills` | Yes, with the Antigravity CLI |
| OpenAI Codex | `.agents/skills` | `~/.agents/skills` | Not yet |
| GitHub Copilot | `.agents/skills` | `~/.copilot/skills` | Not yet |
| OpenCode | `.agents/skills` | `~/.config/opencode/skills` | Not yet |
| Cursor | `.agents/skills` | `~/.cursor/skills` | Not yet |

Folders come from each tool's documentation or the [Skills CLI list](https://github.com/vercel-labs/skills/blob/main/docs/agents.md) and can change. If a tool does not find the skill, check its own documentation.

**A tool without skills, or a chat window** such as ChatGPT, Gemini or a local model: attach or paste `SKILL.md` and `references/blade-recipes.md`, then describe your page. The AI gives you the commands and files, and you run them yourself.

Any model can follow the instructions, but stronger models give better pages. [Check the page](#check-a-page) whichever one you use.

## Quick start

### With an AI tool

Open your Laravel project and describe the page:

> Use rod-front-end to build a landing page for my bakery. Green, friendly, main action is "Order online".

> Make my login and register pages look clean and work on phones.

> Redesign this dashboard. It looks crowded.

The AI runs the setup the first time, builds the page and checks it.

### By hand

From your Laravel project folder. Change the path if you installed the skill somewhere else:

```
node "$HOME/.claude/skills/rod-front-end/scripts/setup.mjs" . --color "belize hole" --font lato --demo
```

| Option | What it does | Default |
|---|---|---|
| `--color` | A color name from the list below, or a `#rrggbb` code in quotes | `belize hole` |
| `--font` | One of the eight fonts below | `lato` |
| `--demo` | Adds a sample page that shows every component | off |

To see the demo, add this line to `routes/web.php`:

```php
Route::view('/rod-demo', 'rod-demo');
```

Then run `npm run dev`, start Laravel and open `/rod-demo`.

## Blade components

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

| Component | Use it for |
|---|---|
| `<x-rod.layout>` | The page shell: head, navbar, main content, footer |
| `<x-rod.hero>` | A headline on a photo, in six styles |
| `<x-rod.section>` | A page section with the whitespace built in |
| `<x-rod.feature>` | An icon with a title and text, as a feature or a numbered step |
| `<x-rod.field>` | A form field with its label, old input and Laravel validation error |
| `<x-rod.quote>` | A testimonial |

The files are copied into your project, so you can change them freely. Every option is in [references/blade-recipes.md](references/blade-recipes.md).

## Colors and fonts

![The same page in green, yellow, purple and red](docs/themes.png)

**Colors:** turquoise, green sea, emerald, nephritis, peter river, belize hole, amethyst, wisteria, wet asphalt, midnight blue, sun flower, orange, carrot, pumpkin, alizarin, pomegranate, or any `#rrggbb` code.

**Sans-serif fonts:** `lato`, `open-sans`, `raleway`, `montserrat`, `pt-sans`

**Serif fonts:** `cardo`, `merriweather`, `pt-serif`

To change them later, edit `resources/scss/_rod-settings.scss`. A new font must also be installed, for example `npm install @fontsource/raleway`.

## Text on images

![Dark overlay, brand overlay, text in a box, blurred image and floor fade](docs/images.png)

| `treatment` | Choose it when |
|---|---|
| `overlay` | You are not sure. This is the default. |
| `brand` | The photo should take on your color |
| `box` | The photo is busy or must keep its real colors |
| `blur` | The photo is only there for mood |
| `fade` | The photo is the star and the text can sit at the bottom |
| `text` | The photo is already calm and dark behind the text |

## Design rules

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

The full set, with the reasons, is in [references/design-rules.md](references/design-rules.md). Fonts, photos, icons and inspiration sites are in [references/resources.md](references/resources.md).

## Check a page

1. Open the page in your browser and open the developer console (F12).
2. Paste the contents of [scripts/audit.js](scripts/audit.js) and press Enter.
3. Fix what it lists, then repeat at 320, 375, 768, 1024 and 1440px wide.

It cannot judge text on photos or whether a page is beautiful. Look at those yourself.

## Project structure

```
rod-front-end/
├── SKILL.md               Instructions the AI follows
├── references/
│   ├── design-rules.md    Every rule, with numbers and reasons
│   ├── blade-recipes.md   Components and page patterns
│   └── resources.md       Fonts, colors, images, icons, inspiration
├── scripts/
│   ├── setup.mjs          Installs the theme into a Laravel project
│   └── audit.js           Measures a page against the rules
├── assets/                Theme, Blade components and demo page
└── docs/                  Screenshots for this README
```

## Browser support

The theme follows Bootstrap 5.3: current Chrome, Edge, Firefox, Safari and Opera, iOS 12+ and Android 6+. Internet Explorer is not supported.

The demo was tested on Laravel 13 in Chrome-based browsers, at widths from 320 to 2560px. If you find a problem in Safari or Firefox, please open an issue.

## Troubleshooting

**The AI does not use the skill**
Start a new session, check that `SKILL.md` is directly inside the `rod-front-end` folder, and name the skill in your request: "Use rod-front-end to...".

**"This is not a Laravel project"**
Run the command from the folder that contains the `artisan` file.

**"No vite.config file found"**
The project uses Laravel Mix. Move it to Vite first, or copy the rules and components by hand.

**"Could not edit vite.config"**
Add `'resources/scss/rod.scss'` and `'resources/js/rod.js'` to the `input` list yourself, then run the setup again.

**The page has no styling**
Run `npm run dev` while you work, or `npm run build` before you deploy.

**My project uses Tailwind**
Both can stay. Pages that use `<x-rod.layout>` load only this theme. Do not mix Tailwind classes into those pages.

## Credits

Created by [Roderic Villena](https://github.com/codewithrodericvillena).

The design rules are notes from Jonas Schmedtmann's course *Amazing Web Design in 1 Hour: 25+ Guidelines*, written in my own words. The course slides are not included, and this project is not affiliated with the author.

Built on [Laravel](https://laravel.com), [Bootstrap](https://getbootstrap.com), [Bootstrap Icons](https://icons.getbootstrap.com) and [Fontsource](https://fontsource.org).

## License

[MIT](LICENSE). Free to use, change and share, including in commercial projects, as long as the copyright notice stays.

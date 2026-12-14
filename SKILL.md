---
name: rod-front-end
description: Design and build clean, flat, responsive front ends in Laravel Blade with a locally installed Bootstrap 5.3 (never a CDN). Covers typography, one-color palettes, text on images, icons, whitespace, visual hierarchy, UX and conversion. Use this skill whenever the user wants to create, redesign, restyle or fix how a Laravel page looks, including landing pages, login and register forms, dashboards, product pages, navbars, heroes and Blade components, or mentions Blade views, Bootstrap, "make it look professional", "make it responsive", "clean design" or "flat design", even if they do not name the skill. Front end only, not for controllers, migrations or APIs.
license: MIT
compatibility: Works with any AI agent or model. The setup script needs Node.js 20+, npm and a Laravel 9.19+ project with Vite.
---

# rod-front-end

The designer creates the look and feel. The developer builds it. Do both jobs, in that order: decide the design first, then write Blade.

Scope is the front end: Blade views, SCSS, small JavaScript. Leave controllers, models, migrations and business logic alone. When a page needs data, list the variables it expects and let the user wire them up.

## 1. Design before code

Look at the project first: existing layout, colors, logo, views that already work. Then settle these and tell the user in a few lines before building:

- **Goal**: what the user of the page wants, what the business wants, and where those two overlap. The page serves the overlap.
- **Primary action**: the one thing a visitor should do. It gets the base color and is repeated down the page.
- **Reading order**: what they see first, second and third. Sections follow the message, not the database.
- **Base color**: one. Use the brand's if it has one, otherwise pick from the flat palette in [design-rules.md](references/design-rules.md).
- **Typeface**: one. Sans-serif for most sites, serif for storytelling and long reading.
- **Images**: which photo, and which of the five text-on-image treatments suits it.

For a vague brief, look at two or three sites in the same field (galleries are in [resources.md](references/resources.md)). Ask why they look good, what they share and how they are built, then use the principles. Never copy their text, images or logo.

## 2. Set up once per project

If `resources/scss/rod.scss` does not exist, run [setup.mjs](scripts/setup.mjs) from the project folder. Replace `SKILL_FOLDER` with the full path of the folder that contains this SKILL.md file:

```
node "SKILL_FOLDER/scripts/setup.mjs" . --color "belize hole" --font lato
```

`--color` takes a flat color name or a `#rrggbb` code. `--font` takes `lato`, `open-sans`, `raleway`, `montserrat`, `pt-sans`, `cardo`, `merriweather` or `pt-serif`. Add `--demo` to get a sample page showing every component. `--help` lists everything.

It downloads Bootstrap, Popper, Bootstrap Icons, the font and Sass into the project with npm, adds the theme and the `<x-rod.*>` components, and registers both entry files in the Vite config. It never overwrites an existing file. Everything is served from the project, so pages work offline and without third-party requests.

It needs Node and Laravel 9.19+ with Vite. New Laravel projects also ship Tailwind: leave it installed, because old pages may use it, but never mix Tailwind classes into a page that uses `<x-rod.layout>`.

If the project already has its own Bootstrap build or design system, do not run the setup over it. Apply the design rules with what is there.

## 3. Build

Read [blade-recipes.md](references/blade-recipes.md) for the components and for patterns such as login pages, dashboards, tables and pop-ups. Read [design-rules.md](references/design-rules.md) when choosing colors, type or image treatments, or when explaining a choice.

Reach for things in this order: an `<x-rod.*>` component, a Bootstrap component, Bootstrap utilities, and custom SCSS in `rod.scss` last. Avoid inline styles, ID selectors and `!important`, since they make the next change harder.

The rules that matter most:

| Topic | Rule |
|---|---|
| Flat | No decorative shadows, gradients or textures. The only gradients allowed are the ones that keep text on a photo readable. |
| Body text | 15-25px (the theme uses 16px on phones, 18px from tablets up). Line spacing 120-150%. 45-90 characters per line. |
| Headlines | Really big, and the bigger they are the lighter the weight. Use `display-*` classes. |
| Typeface | Only one. Build hierarchy with size and weight. |
| Color | One base color plus its shades and greys. Save it for what needs attention. Never pure black; the text color is Midnight Blue. Black surfaces are fine only in dark mode. |
| Text on images | Always one of: overlay, box, blur, floor fade. Text directly on the photo only if the photo is calm there. |
| Icons | For features, steps, actions and links. Recognizable, labelled, smaller than the content they support. Icon font (`bi bi-*`), never PNG. |
| Whitespace | Between elements, more between groups, most between sections. Do not exaggerate: related things must still look related. |
| Conversion | Repeat the primary action, name the benefit on the button, ask for few fields, show real social proof. |
| Work screens | On screens people use all day (POS, order lists, dashboards), the most-used action is visible without scrolling on a phone and a tablet. Order choices by how often they are used, not by alphabet. |

**Be honest in the interface.** Urgency, scarcity, reviews, customer counts and logos work because people believe them. Bind them to real data (`$product->stock`, `$offer->ends_at`) and hide them when the data does not support them. Without real data, leave a clearly marked placeholder and tell the user. Never invent a review or a countdown that resets.

## 4. Make it work on every device

- Write for the phone first, then add `md` and `lg` columns. Stack below `md` unless the items are very small.
- Nothing scrolls sideways at 320px. Wrap wide tables in `.table-responsive`.
- Touch targets are at least 44px. Inputs keep 16px text or iOS zooms in.
- Every `<img>` has `alt`, `width` and `height`. Lazy-load all images except the first hero.
- Use `svh` with a `vh` line before it for full-height areas, because phone toolbars change the height.
- Everything works with the keyboard, and focus stays visible.
- Never disable zoom.

Bootstrap 5.3 supports current Chrome, Edge, Firefox, Safari and Opera, plus iOS 12+ and Android 6+. It does not support Internet Explorer. Check caniuse.com before using newer CSS, and keep the page usable without it.

## 5. Check before saying it is done

1. Run `npm run build`. It must finish without errors.
2. Open the page in a browser at 320, 375, 768, 1024 and 1440px wide. 
3. At each width, run [audit.js](scripts/audit.js) in the page (browser tool or console). It measures text size, line length, contrast, overflow, touch targets, labels, headings and CDN files. Fix every problem or explain why it stays.
4. Look at the page yourself. The audit cannot judge text on photos, hierarchy or beauty. Squint: the first thing that stands out should be the headline or the primary action.
5. On a work screen, open it at 375x812 and 1024x768 and do not scroll. If the most-used action is hidden, also behind a fixed bar, move it up. The audit cannot know which action that is; if you do not know either, ask the user.
6. Try the states people forget: validation errors, empty lists, very long names, open mobile menu.

Report what was built, which widths were checked, and any placeholder content the user still has to replace.

## If you are missing a tool

This skill works with any AI model. Do every step you can, and hand the rest to the user instead of skipping it or pretending it was done.

- **Cannot run commands:** give the user the exact setup and build commands, one at a time, and wait for the result before relying on it.
- **Cannot edit files:** give complete files, each with its path. Never shorten code with "rest stays the same".
- **Cannot open a browser:** ask the user to open the page, paste `scripts/audit.js` into the console (F12) and send back the result. Until then, say the page is not checked yet.
- **Cannot read the other files of this skill:** the table in step 3 has the rules that matter most. Ask the user for `references/blade-recipes.md` before using an `<x-rod.*>` component, and do not guess its options.

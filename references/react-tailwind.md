# React and Tailwind recipes

For Next.js (App Router) and Vite React projects with Tailwind CSS 4. Never add Bootstrap here: two CSS frameworks fight over the same elements and double the download.

Contents: [New or existing design?](#new-or-existing-design) | [A project that already has a design](#a-project-that-already-has-a-design) | [Components](#components) | [Theme classes](#theme-classes) | [Landing page](#landing-page) | [Login](#login-or-register) | [Dashboard](#dashboard) | [Table](#table) | [Cards](#cards) | [Pop-up](#pop-up-that-grabs-attention) | [Urgency and scarcity](#urgency-and-scarcity) | [Empty state](#empty-state) | [Images](#images) | [Dark mode](#dark-mode) | [Vite](#vite-instead-of-nextjs)

## New or existing design?

Open the global CSS file (`globals.css` or `index.css`) and look for a design document (`DESIGN.md`, `docs/`, `CLAUDE.md`, `AGENTS.md`).

- **New project**, with only the starter styles: run the setup. Afterwards delete the starter's `:root`, `@theme` and `body` blocks from that CSS file, and the Geist fonts from `layout.tsx`, or they override the theme.
- **Own colors, fonts or components already**: do not run the setup. Follow the next section.

## A project that already has a design

Somebody made those choices on purpose. The job is to make the design better, not to replace it with this theme.

**Keep** the colors, typefaces, component library, icon set and layout ideas. Use the project's own tokens and components, and follow its design document. Do not add `rod-` classes next to them.

**Apply** the rules that decide whether people can read and use the page: text size, contrast, line length, whitespace, touch targets, no sideways scrolling, labels, focus, a clear primary action, honest content, all the forgotten states.

**Ask** before changing a choice that is written down but breaks a rule of taste here, such as two typefaces instead of one. Say what the rule gains, give a recommendation, and let the user decide. If the design document changes, update it in the same work.

How to go about it:

1. Run the audit on every public page first, in light and dark mode, and keep the numbers. They show what is really wrong and prove the improvement later.
2. Fix the cause once, in the theme, before touching single components. Small text is the usual example. Tailwind's `text-xs` is 12px and `text-sm` is 14px. Two lines in the project's `@theme` lift every use to the 15px minimum:
   ```css
   --text-xs: 0.9375rem;
   --text-sm: 0.9375rem;
   ```
   Then open the pages, because tight rows, badges and menus may now wrap. Labels that relied on being smaller need another difference, such as color or weight.
3. Sizes in brackets (`text-[11px]`) ignore the theme. Search for `text-\[` and change them one by one.
4. Fix what is left page by page, the most visited page first. One small commit per topic is easy to check and to undo.
5. Run the project's own checks (type check, lint, tests, build), then the audit again.

Documents made for paper, such as a résumé or an invoice, follow paper sizes (9-11pt) and not the 15px rule. Give phone users a readable version or a download as well.

## Components

The setup copies these to `components/rod/` (or `src/components/rod/`). They belong to the project, so edit them freely. All of them work in server components except `Header`, which is a client component because its menu opens and closes.

| Component | Props | Notes |
|---|---|---|
| `<Header>` | `brand`, `children` | Children are the links (`rod-nav-link`) and the main button. Becomes a menu below `lg`. |
| `<Hero>` | `title`, `image`, `lead`, `treatment`, `heading`, `children` | `image` is an `<Image>` or `<img>`, children are the buttons. Treatments: `overlay`, `brand`, `box`, `blur`, `fade`, `text`. For two buttons, wrap them in `<div className="flex flex-wrap gap-4">` and give the second one `rod-btn-outline`, which turns white on photos. |
| `<Section>` | `id`, `title`, `lead`, `soft`, `className`, `children` | Adds the section whitespace. Alternate `soft` sections. |
| `<Feature>` | `icon`, `title`, `step`, `children` | `icon` is the Lucide component itself: `icon={Map}`. `step` adds the number. |
| `<Field>` | `name`, `label`, `type`, `help`, `error`, `rows` | Label, help and error included, also for `type="textarea"`. Other props go to the input. |
| `<Quote>` | `name`, `role`, `photo`, `children` | Real quotes only. |

Icon names are at lucide.dev. Lucide has no brand logos; use `react-icons/si` for those.

## Theme classes

| Use | Class |
|---|---|
| Headlines | `rod-display` (page), `rod-title` (section), `rod-lead` (the sentence under them) |
| Buttons, for `<button>`, `<a>` and `<Link>` | `rod-btn`, `rod-btn-outline`, and `rod-btn-lg` next to one of them |
| Links inside text | `rod-link` |
| Inputs and selects without `<Field>` | `rod-input` |
| Page width and side padding | `rod-container` |
| Space between sections | `py-rod-gap` |
| Colors, with any prefix such as `bg-`, `text-`, `border-` | `rod-page`, `rod-soft`, `rod-ink`, `rod-muted`, `rod-line`, `rod-danger`, `rod-strong` (readable base color), `rod-base` (exact base color, for shapes) |

Everything else is plain Tailwind. The color classes change by themselves in dark mode, so they need no `dark:` twin. Tailwind's own `text-xs` and `text-sm` are 15px in this theme.

The theme limits text in `<main>` to a readable width. Add `max-w-none` where an element must be wider.

## Landing page

A reliable order: hero with the primary action, social proof or logos, features or steps, one section in detail, testimonials, final call to action. Run the setup with `--demo` for a full working example at `/rod-demo`.

```tsx
import { Map } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Feature } from '@/components/rod/feature';
import { Header } from '@/components/rod/header';
import { Hero } from '@/components/rod/hero';
import { Section } from '@/components/rod/section';
import photo from '@/public/images/rod-placeholder.svg';

export const metadata: Metadata = { title: 'Home', description: 'One sentence that says what this is and for whom.' };

export default function Home() {
  return (
    <>
      <Header brand={<Link href="/">Name</Link>}>
        <a className="rod-nav-link" href="#features">Features</a>
        <Link className="rod-btn" href="/register">Start for free</Link>
      </Header>
      <main>
        <Hero title="Big, light, and about the visitor" lead="One sentence of support." image={<Image src={photo} alt="" fill sizes="100vw" priority />}>
          <Link className="rod-btn rod-btn-lg" href="/register">Start for free</Link>
        </Hero>
        <Section id="features" title="What you get">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            <Feature icon={Map} title="One benefit">Say what people gain, not what the feature is called.</Feature>
          </div>
        </Section>
        <Section soft className="text-center" title="Ready to start?">
          <Link className="rod-btn rod-btn-lg" href="/register">Start for free</Link>
        </Section>
      </main>
    </>
  );
}
```

Each page has one `<main>` and one `<h1>`. If `layout.tsx` already has the header and `<main>`, leave them out of the page.

## Login or register

The form needs a client component to show errors. The server action is back-end work: say what it receives and returns, and let the user wire it up.

```tsx
'use client';

import { useActionState } from 'react';
import { Field } from '@/components/rod/field';

type State = { errors?: { email?: string; password?: string } };

export function LoginForm({ action }: { action: (state: State, data: FormData) => Promise<State> }) {
  const [state, submit, pending] = useActionState(action, {});

  return (
    <form action={submit}>
      <Field name="email" label="Email" type="email" autoComplete="username" error={state.errors?.email} required />
      <Field name="password" label="Password" type="password" autoComplete="current-password" error={state.errors?.password} required />
      <button className="rod-btn w-full" type="submit" disabled={pending}>{pending ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
```

Center it with `<div className="mx-auto max-w-md">` inside a `<Section>`. React clears the form after the action, so return the typed email too and pass it as `defaultValue`. On a register form use `autoComplete="new-password"`. Never block pasting.

## Dashboard

Dashboards are for work, so drop the hero, keep the typography and tighten the spacing. Put the one number or task that matters most at the top left. Base color goes to the main button and the active menu item, not to every card.

```tsx
<main className="rod-container py-12">
  <div className="mb-12 flex flex-wrap items-center justify-between gap-4">
    <h1 className="rod-title">Orders</h1>
    <Link className="rod-btn" href="/orders/new"><Plus className="size-5" aria-hidden="true" /> New order</Link>
  </div>
  <dl className="mb-12 grid grid-cols-2 gap-6 lg:grid-cols-4">
    {stats.map(({ label, value }) => (
      <div key={label}>
        <dt className="text-rod-muted">{label}</dt>
        <dd className="rod-title">{value}</dd>
      </div>
    ))}
  </dl>
</main>
```

Mark the active menu item with `aria-current="page"`.

## Table

```tsx
<div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Orders">
  <table className="w-full text-left">
    <thead>
      <tr className="border-b border-rod-line">
        <th scope="col" className="py-3 pr-6">Customer</th>
        <th scope="col" className="py-3 text-right">Total</th>
      </tr>
    </thead>
    <tbody>
      {orders.map((order) => (
        <tr key={order.id} className="border-b border-rod-line">
          <td className="py-3 pr-6">{order.customer}</td>
          <td className="py-3 text-right tabular-nums">{order.total}</td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

Numbers align right. Skip vertical lines and heavy striping.

## Cards

Flat cards have a border or a soft background, never both and no shadow. Use cards only for items that are separate objects (products, posts). A feature list reads better without boxes.

```tsx
<ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
  {products.map((product) => (
    <li key={product.id} className="flex max-w-none flex-col border border-rod-line">
      <Image className="aspect-4/3 w-full object-cover" src={product.image} alt={product.name} width={600} height={450} sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw" />
      <div className="flex grow flex-col p-6">
        <h3 className="text-xl font-bold">{product.name}</h3>
        <p className="mb-6">{product.price}</p>
        <Link className="rod-btn-outline mt-auto" href={`/products/${product.id}`}>View {product.name}</Link>
      </div>
    </li>
  ))}
</ul>
```

## Pop-up that grabs attention

Use the browser's `<dialog>` with `showModal()`: it handles Esc, focus and the backdrop without a library. Open it after something the visitor did (a click, or reaching the end of an article), and once. A pop-up on arrival hides the content people came for, and Google ranks mobile pages with intrusive ones lower.

```tsx
'use client';

import { X } from 'lucide-react';
import { useRef } from 'react';

export function Guide() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button className="rod-btn" type="button" onClick={() => dialog.current?.showModal()}>Get the free guide</button>
      <dialog ref={dialog} aria-labelledby="guide-title" className="m-auto w-[min(100%-2rem,32rem)] bg-rod-page p-8 text-rod-ink backdrop:bg-rod-ink/75">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="guide-title" className="text-2xl font-bold">The free guide</h2>
          <button className="rod-btn-outline size-11 shrink-0 p-0" type="button" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" /><span className="sr-only">Close</span>
          </button>
        </div>
        <p>What the visitor gets, in one sentence.</p>
      </dialog>
    </>
  );
}
```

## Urgency and scarcity

Read the real value and show nothing when it is not true:

```tsx
{product.stock > 0 && product.stock <= 5 && (
  <p className="flex items-center gap-2"><Package className="size-5" aria-hidden="true" /> Only {product.stock} left in stock</p>
)}
```

A page that is built ahead of time shows old values. Read stock and deadlines at request time, or revalidate often enough that the number is true.

## Empty state

```tsx
{orders.length === 0 && (
  <div className="py-12 text-center">
    <Inbox className="mx-auto mb-4 size-9 text-rod-strong" strokeWidth={1.5} aria-hidden="true" />
    <h2 className="text-2xl font-bold">No orders yet</h2>
    <p className="mb-6">Your first order will show up here.</p>
    <Link className="rod-btn" href="/orders/new">Create an order</Link>
  </div>
)}
```

Next.js also has a file for the other states: `loading.tsx`, `error.tsx` and `not-found.tsx`. Design them too.

## Images

Use `next/image`, which sends phones a smaller file. It needs `width` and `height`, or `fill` inside a box with a size. Say how wide the image is shown in `sizes`, and give `priority` to the first hero only (from Next.js 16 it is called `preload`; the old name still works there). Photos from another server must be listed in `images.remotePatterns` in `next.config`.

## Dark mode

The theme turns dark when `<html>` has the class `dark`. To follow the visitor's system and let them choose, use `next-themes` with `attribute="class"` and `suppressHydrationWarning` on `<html>`. Stay with the `rod-` colors, because `bg-white` and fixed hex values break in the other mode. Check both modes with the audit.

## Vite instead of Next.js

Use `<img>` with `width`, `height` and `loading="lazy"` instead of `<Image>`, and your router's link or `<a>` instead of `<Link>`. The page title goes in `index.html`, or in a `<title>` inside the component with React 19. The components are the same.

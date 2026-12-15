# Laravel and Bootstrap recipes

All components live in `resources/views/components/rod/` and belong to the project, so edit them freely.

Contents: [Components](#components) | [Landing page](#landing-page) | [Login](#login-or-register) | [Dashboard](#dashboard) | [Table](#table) | [Cards](#cards) | [Pop-up](#pop-up-that-grabs-attention) | [Urgency and scarcity](#urgency-and-scarcity) | [Empty state](#empty-state) | [Responsive images](#responsive-images) | [Dark mode](#dark-mode) | [Adding color](#adding-a-second-color)

## Components

| Component | Props | Slots and notes |
|---|---|---|
| `<x-rod.layout>` | `title`, `description` | Slots `nav`, `cta`, `footer`, `head`. Loads the theme. Use once per page. |
| `<x-rod.hero>` | `image`, `title`, `alt`, `lead`, `treatment`, `heading`, `srcset`, `width`, `height` | Slot holds the buttons. On a photo, a second button is `btn-outline-light`. Treatments: `overlay`, `brand`, `box`, `blur`, `fade`, `text`. |
| `<x-rod.section>` | `title`, `lead`, `soft` | Adds the section whitespace. Alternate `soft` sections. |
| `<x-rod.feature>` | `icon`, `title`, `step` | Put inside a column. `step` adds the number. Pass inline content only. |
| `<x-rod.field>` | `name`, `label`, `type`, `value`, `help` | Label, old input and validation error included. Other attributes go to the input. |
| `<x-rod.quote>` | `name`, `role`, `photo` | Real quotes only. |

Anything else is plain Bootstrap: grid, navbar, modal, accordion, alert, pagination. Icon names are at icons.getbootstrap.com.

## Landing page

A reliable order: hero with the primary action, social proof or logos, features or steps, one section in detail, testimonials, final call to action. Run the setup with `--demo` for a full working example.

```blade
<x-rod.layout title="Home" description="One sentence that says what this is and for whom.">
    <x-slot:nav>
        <li class="nav-item"><a class="nav-link" href="#features">Features</a></li>
    </x-slot:nav>
    <x-slot:cta><a class="btn btn-primary" href="{{ route('register') }}">Start for free</a></x-slot:cta>

    <x-rod.hero :image="asset('images/hero.webp')" title="Big, light, and about the visitor" lead="One sentence of support.">
        <a class="btn btn-primary btn-lg" href="{{ route('register') }}">Start for free</a>
    </x-rod.hero>

    <x-rod.section id="features" title="What you get">
        <div class="row g-5">
            @foreach ($features as $feature)
                <div class="col-sm-6 col-lg-4">
                    <x-rod.feature :icon="$feature['icon']" :title="$feature['title']">{{ $feature['text'] }}</x-rod.feature>
                </div>
            @endforeach
        </div>
    </x-rod.section>

    <x-rod.section soft class="text-center" title="Ready to start?">
        <a class="btn btn-primary btn-lg" href="{{ route('register') }}">Start for free</a>
    </x-rod.section>
</x-rod.layout>
```

Use `asset()` for files in `public/` and `Vite::asset('resources/images/x.webp')` for files in `resources/`.

## Login or register

```blade
<x-rod.layout title="Log in">
    <x-rod.section>
        <div class="row justify-content-center">
            <div class="col-sm-10 col-md-7 col-lg-5">
                <h1 class="display-5 mb-4">Welcome back</h1>
                <form method="post" action="{{ route('login') }}">
                    @csrf
                    <x-rod.field name="email" label="Email" type="email" autocomplete="username" required autofocus />
                    <x-rod.field name="password" label="Password" type="password" autocomplete="current-password" required />
                    <button class="btn btn-primary w-100" type="submit">Log in</button>
                </form>
                <p class="mt-4 mb-0">New here? <a href="{{ route('register') }}">Create an account</a></p>
            </div>
        </div>
    </x-rod.section>
</x-rod.layout>
```

On a register form use `autocomplete="new-password"`. Never block pasting.

## Dashboard

Dashboards are for work, so drop the hero, keep the typography and tighten the spacing. Put the one number or task that matters most at the top left. Base color goes to the main button and the active menu item, not to every card.

This is the simple version, for one page. For a whole system that people log in to, use the admin components in [admin-panels.md](admin-panels.md).

```blade
<div class="container py-5">
    <div class="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-5">
        <h1 class="display-6 mb-0">Orders</h1>
        <a class="btn btn-primary" href="{{ route('orders.create') }}"><i class="bi bi-plus-lg" aria-hidden="true"></i> New order</a>
    </div>
    <dl class="row g-4 mb-5">
        @foreach ($stats as $label => $value)
            <div class="col-6 col-lg-3">
                <dt class="fw-normal text-body-secondary">{{ $label }}</dt>
                <dd class="display-6 mb-0">{{ $value }}</dd>
            </div>
        @endforeach
    </dl>
</div>
```

For a side menu that becomes a drawer on phones, use Bootstrap's `offcanvas-lg`.

## Table

```blade
<div class="table-responsive" tabindex="0" role="region" aria-label="Orders">
    <table class="table align-middle">
        <thead><tr><th scope="col">Customer</th><th scope="col" class="text-end">Total</th></tr></thead>
        <tbody>
            @foreach ($orders as $order)
                <tr><td>{{ $order->customer }}</td><td class="text-end">{{ number_format($order->total, 2) }}</td></tr>
            @endforeach
        </tbody>
    </table>
</div>
```

Numbers align right. Skip vertical lines and heavy striping.

## Cards

Flat cards have a border or a soft background, never both and no shadow. Use cards only for items that are separate objects (products, posts). A feature list reads better without boxes.

```blade
<div class="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
    @foreach ($products as $product)
        <div class="col">
            <article class="card h-100">
                <div class="ratio ratio-4x3">
                    <img class="card-img-top object-fit-cover" src="{{ $product->image_url }}" alt="{{ $product->name }}" width="600" height="450" loading="lazy">
                </div>
                <div class="card-body d-flex flex-column">
                    <h3 class="h5">{{ $product->name }}</h3>
                    <p class="mb-4">{{ $product->price }}</p>
                    <a class="btn btn-outline-primary mt-auto" href="{{ route('products.show', $product) }}">View {{ $product->name }}</a>
                </div>
            </article>
        </div>
    @endforeach
</div>
```

## Pop-up that grabs attention

Use a Bootstrap modal, opened by something the visitor did (a click, or reaching the end of an article), and shown once. A pop-up on arrival hides the content people came for, and Google ranks mobile pages with intrusive ones lower. Bootstrap already handles the close button, Esc and focus.

## Urgency and scarcity

Read the real value and show nothing when it is not true:

```blade
@if ($offer->ends_at?->isFuture())
    <p><i class="bi bi-clock" aria-hidden="true"></i> Offer ends {{ $offer->ends_at->diffForHumans() }}</p>
@endif

@if ($product->stock > 0 && $product->stock <= 5)
    <p><i class="bi bi-box-seam" aria-hidden="true"></i> Only {{ $product->stock }} left in stock</p>
@endif
```

## Empty state

```blade
@forelse ($orders as $order)
    ...
@empty
    <div class="text-center py-5">
        <i class="bi bi-inbox rod-feature-icon" aria-hidden="true"></i>
        <h2 class="h4">No orders yet</h2>
        <p>Your first order will show up here.</p>
        <a class="btn btn-primary" href="{{ route('orders.create') }}">Create an order</a>
    </div>
@endforelse
```

## Responsive images

Give phones a smaller file:

```blade
<x-rod.hero :image="asset('images/hero-1920.webp')" srcset="{{ asset('images/hero-800.webp') }} 800w, {{ asset('images/hero-1920.webp') }} 1920w" title="..." />
```

## Dark mode

Set `data-bs-theme="dark"` on `<html>` in the layout, or on one section. Stay with Bootstrap's theme-aware classes (`bg-body`, `bg-body-tertiary`, `text-body-secondary`, `border`). `bg-white`, `text-dark` and fixed hex values break in the other mode. Check both modes with the audit.

## Adding a second color

Only when one base color is not enough. Pick it with Adobe Color or Paletton, then add it in `rod.scss` above the Bootstrap import:

```scss
$secondary: rod-readable(#8e44ad);
```

{{-- Page shell. Slots: nav (li.nav-item items), cta (the primary action), footer, head. --}}
@props(['title', 'description' => null])
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-bs-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title }} | {{ config('app.name') }}</title>
    @if ($description)
        <meta name="description" content="{{ $description }}">
    @endif
    @vite(['resources/scss/rod.scss', 'resources/js/rod.js'])
    {{ $head ?? '' }}
</head>
<body>
    <a class="visually-hidden-focusable position-absolute top-0 start-0 z-3 btn btn-primary m-2" href="#content">Skip to content</a>

    <header class="navbar navbar-expand-lg sticky-top bg-body border-bottom">
        <nav class="container" aria-label="Main">
            <a class="navbar-brand fw-bold" href="{{ url('/') }}">{{ config('app.name') }}</a>
            @if (isset($nav) || isset($cta))
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#main-nav" aria-controls="main-nav" aria-expanded="false" aria-label="Menu">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="main-nav">
                    <ul class="navbar-nav ms-auto me-lg-3">{{ $nav ?? '' }}</ul>
                    <div class="py-2 py-lg-0">{{ $cta ?? '' }}</div>
                </div>
            @endif
        </nav>
    </header>

    <main id="content">{{ $slot }}</main>

    <footer class="py-5 border-top">
        <div class="container">
            {{ $footer ?? '' }}
            <p class="mb-0 text-body-secondary">&copy; {{ date('Y') }} {{ config('app.name') }}</p>
        </div>
    </footer>
</body>
</html>

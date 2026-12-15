{{-- Shell of every signed-in page: side menu (a drawer below lg), top bar, quick search (Ctrl+K), messages, confirmation.
     menu: ['Group name' => [['label' => 'Items', 'icon' => 'box', 'route' => 'items.index', 'can' => 'items.view', 'badge' => 3]]]
     Slots: actions (the main button of the page), account (extra li items in the account menu), brand. --}}
@props(['title', 'menu' => [], 'crumbs' => [], 'lead' => null, 'searchUrl' => null])
@php
    // Set by rod-admin.js. Read directly, because Laravel only hands out cookies it encrypted itself.
    $theme = ($_COOKIE['rod_theme'] ?? '') === 'dark' ? 'dark' : 'light';
    $density = ($_COOKIE['rod_density'] ?? '') === 'compact' ? 'compact' : 'comfortable';
    $user = auth()->user();
    $groups = collect($menu)
        ->map(fn ($items) => collect($items)->filter(fn ($item) => ! isset($item['can']) || $user?->can($item['can'])))
        ->filter->isNotEmpty();
@endphp
<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" data-bs-theme="{{ $theme }}" data-rod-density="{{ $density }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>{{ $title }} | {{ config('app.name') }}</title>
    @vite(['resources/scss/rod.scss', 'resources/scss/rod-admin.scss', 'resources/js/rod.js', 'resources/js/rod-admin.js'])
    {{ $head ?? '' }}
</head>
<body class="rod-admin">
    <a class="visually-hidden-focusable position-absolute top-0 start-0 z-3 btn btn-primary m-2" href="#content">Skip to content</a>

    <div class="offcanvas-lg offcanvas-start rod-side d-print-none" tabindex="-1" id="rod-menu" aria-label="Main menu">
        <div class="rod-side-head">
            <a class="rod-brand" href="{{ url('/') }}">{{ $brand ?? config('app.name') }}</a>
            <button class="btn rod-icon-btn d-lg-none" type="button" data-bs-dismiss="offcanvas" data-bs-target="#rod-menu" aria-label="Close menu"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        </div>
        <nav class="rod-side-nav" aria-label="Main">
            @foreach ($groups as $name => $items)
                @if (is_string($name) && $name !== '')
                    <p class="rod-side-group" id="rod-group-{{ $loop->index }}">{{ $name }}</p>
                @endif
                <ul class="list-unstyled" @if (is_string($name) && $name !== '') aria-labelledby="rod-group-{{ $loop->index }}" @endif>
                    @foreach ($items as $item)
                        @php($active = isset($item['route']) ? request()->routeIs($item['route'], Str::beforeLast($item['route'], '.index').'.*') : url()->current() === url($item['href']))
                        <li>
                            <a @class(['rod-side-link', 'active' => $active]) @if ($active) aria-current="page" @endif href="{{ isset($item['route']) ? route($item['route']) : $item['href'] }}">
                                <i class="bi bi-{{ $item['icon'] }}" aria-hidden="true"></i>
                                <span>{{ $item['label'] }}</span>
                                @if (! empty($item['badge']))
                                    <span class="rod-side-badge">{{ $item['badge'] }}<span class="visually-hidden"> waiting</span></span>
                                @endif
                            </a>
                        </li>
                    @endforeach
                </ul>
            @endforeach
        </nav>
    </div>

    <div class="rod-main">
        <header class="rod-top d-print-none">
            <button class="btn rod-icon-btn d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#rod-menu" aria-controls="rod-menu" aria-label="Menu"><i class="bi bi-list" aria-hidden="true"></i></button>
            <button class="btn rod-search-btn" type="button" data-bs-toggle="modal" data-bs-target="#rod-search">
                <i class="bi bi-search" aria-hidden="true"></i><span>Search</span><kbd class="d-none d-md-inline">Ctrl K</kbd>
            </button>
            <div class="ms-auto d-flex align-items-center gap-1">
                {{ $top ?? '' }}
                <button class="btn rod-icon-btn" type="button" data-rod-theme aria-pressed="{{ $theme === 'dark' ? 'true' : 'false' }}" aria-label="Dark mode"><i class="bi bi-circle-half" aria-hidden="true"></i></button>
                @if ($user)
                    <div class="dropdown">
                        <button class="btn rod-account" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <span class="rod-avatar" aria-hidden="true">{{ Str::upper(Str::substr($user->name, 0, 1)) }}</span>
                            <span class="d-none d-sm-inline text-truncate">{{ $user->name }}</span>
                            <span class="visually-hidden d-sm-none">{{ $user->name }}, account</span>
                            <i class="bi bi-chevron-down" aria-hidden="true"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end">
                            {{ $account ?? '' }}
                            <li>
                                <form method="post" action="{{ Route::has('logout') ? route('logout') : '#' }}">
                                    @csrf
                                    <button class="dropdown-item" type="submit"><i class="bi bi-box-arrow-right" aria-hidden="true"></i> Log out</button>
                                </form>
                            </li>
                        </ul>
                    </div>
                @endif
            </div>
        </header>

        <main id="content" class="rod-page">
            <div class="rod-page-head">
                <div class="min-w-0">
                    @if ($crumbs)
                        <nav aria-label="Breadcrumb" class="d-print-none">
                            <ol class="breadcrumb mb-1">
                                @foreach ($crumbs as $label => $href)
                                    <li class="breadcrumb-item"><a href="{{ $href }}">{{ $label }}</a></li>
                                @endforeach
                            </ol>
                        </nav>
                    @endif
                    <h1 class="rod-title">{{ $title }}</h1>
                    @if ($lead)
                        <p class="text-body-secondary mb-0">{{ $lead }}</p>
                    @endif
                </div>
                @isset($actions)
                    <div class="rod-actions d-print-none">{{ $actions }}</div>
                @endisset
            </div>

            @foreach (['success' => 'check-circle', 'error' => 'exclamation-triangle', 'warning' => 'exclamation-circle'] as $kind => $icon)
                @if (session($kind))
                    <div class="alert alert-{{ $kind === 'error' ? 'danger' : $kind }} d-flex gap-2" role="{{ $kind === 'success' ? 'status' : 'alert' }}">
                        <i class="bi bi-{{ $icon }}" aria-hidden="true"></i><div>{{ session($kind) }}</div>
                    </div>
                @endif
            @endforeach
            @if ($errors->any())
                <div class="alert alert-danger d-flex gap-2" role="alert">
                    <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                    <div>{{ $errors->count() === 1 ? $errors->first() : "Please correct {$errors->count()} fields below." }}</div>
                </div>
            @endif

            {{ $slot }}
        </main>
    </div>

    {{-- Quick search: goes to any menu page by typing, and to a full search when searchUrl is set. --}}
    <div class="modal fade" id="rod-search" tabindex="-1" aria-label="Search">
        <div class="modal-dialog">
            <div class="modal-content">
                <form class="modal-body" action="{{ $searchUrl ?? '#' }}" data-rod-search @if ($searchUrl) data-full @endif>
                    <label class="visually-hidden" for="rod-search-text">Search pages{{ $searchUrl ? ' and records' : '' }}</label>
                    <input class="form-control form-control-lg" id="rod-search-text" name="q" type="search" autocomplete="off" placeholder="Go to a page{{ $searchUrl ? ' or find a record' : '' }}">
                    <div class="rod-search-list" data-rod-results></div>
                </form>
            </div>
        </div>
    </div>

    {{-- One confirmation for every form with data-confirm="What will happen" and data-confirm-button="Archive". --}}
    <div class="modal fade" id="rod-confirm" tabindex="-1" aria-labelledby="rod-confirm-title" aria-describedby="rod-confirm-text">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-body">
                    <h2 class="h5" id="rod-confirm-title">Are you sure?</h2>
                    <p class="mb-0" id="rod-confirm-text"></p>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline-secondary" type="button" data-bs-dismiss="modal">Cancel</button>
                    <button class="btn btn-danger" type="button" data-rod-yes>Yes</button>
                </div>
            </div>
        </div>
    </div>
</body>
</html>

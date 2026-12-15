{{-- A titled block of the page. Slot actions: small links on the right of the title. flush: no inner space, for tables. --}}
@props(['title' => null, 'flush' => false])
<section {{ $attributes->class(['rod-card', 'rod-card-flush' => $flush]) }}>
    @if ($title || isset($actions))
        <div class="rod-card-head">
            @if ($title)<h2 class="rod-card-title">{{ $title }}</h2>@endif
            @isset($actions)<div class="rod-actions">{{ $actions }}</div>@endisset
        </div>
    @endif
    {{ $slot }}
</section>

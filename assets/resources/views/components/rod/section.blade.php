{{-- A page section with the whitespace built in. Alternate "soft" to separate neighbours. --}}
@props(['title' => null, 'lead' => null, 'soft' => false])
<section {{ $attributes->class(['rod-section', 'bg-body-tertiary' => $soft]) }}>
    <div class="container">
        @if ($title)
            <div class="rod-section-head">
                <h2 class="display-5">{{ $title }}</h2>
                @if ($lead)
                    <p class="lead mb-0">{{ $lead }}</p>
                @endif
            </div>
        @endif
        {{ $slot }}
    </div>
</section>

{{--
    Text on an image. treatment:
    overlay (default) | brand | box | blur | fade | text (no protection: only for a calm, dark photo)
    Use heading="h2" for every hero after the first one on a page.
--}}
@props([
    'image', 'title', 'alt' => '', 'lead' => null, 'treatment' => 'overlay', 'heading' => 'h1',
    'width' => 1920, 'height' => 1080, 'srcset' => null,
])
<section {{ $attributes->class(['rod-hero', "rod-hero-$treatment"]) }}>
    <img class="rod-hero-media" src="{{ $image }}" alt="{{ $alt }}" width="{{ $width }}" height="{{ $height }}"
        @if ($srcset) srcset="{{ $srcset }}" sizes="100vw" @endif
        @if ($heading === 'h1') fetchpriority="high" @else loading="lazy" @endif>
    <div class="container rod-hero-content">
        <div class="rod-hero-copy">
            <{{ $heading }} class="display-2 mb-4">{{ $title }}</{{ $heading }}>
            @if ($lead)
                <p class="lead mb-4">{{ $lead }}</p>
            @endif
            {{ $slot }}
        </div>
    </div>
</section>

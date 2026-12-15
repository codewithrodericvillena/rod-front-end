{{-- One number that matters, with what it is compared to. change: "+12%". good: is that change good news? --}}
@props(['label', 'value', 'change' => null, 'good' => null, 'than' => null, 'href' => null, 'icon' => null, 'main' => false])
<div {{ $attributes->class(['rod-card rod-stat', 'rod-stat-main' => $main]) }}>
    <p class="rod-stat-label">@if ($icon)<i class="bi bi-{{ $icon }}" aria-hidden="true"></i> @endif{{ $label }}</p>
    <p class="rod-stat-value">{{ $value }}</p>
    @if ($change !== null || $than)
        <p class="rod-stat-note">
            @if ($change !== null)
                <span @class(['fw-bold', 'rod-text-success' => $good === true, 'rod-text-danger' => $good === false])>@if (Str::startsWith($change, '+'))<i class="bi bi-arrow-up" aria-hidden="true"></i>@elseif (Str::startsWith($change, ['-', '−']))<i class="bi bi-arrow-down" aria-hidden="true"></i>@endif {{ $change }}</span>
            @endif
            {{ $than }}
        </p>
    @endif
    @if ($href)
        <a class="rod-stat-link" href="{{ $href }}">View<span class="visually-hidden"> {{ $label }}</span> <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
    @endif
</div>

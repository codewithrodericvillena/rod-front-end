{{-- A state with a color, an icon and a word, so it never depends on color alone. tone: success, warning, danger, info, neutral. --}}
@props(['tone' => 'neutral', 'icon' => null])
@php($icon ??= ['success' => 'check-circle-fill', 'warning' => 'exclamation-circle-fill', 'danger' => 'x-octagon-fill', 'info' => 'clock-fill', 'neutral' => 'dash-circle'][$tone])
<span {{ $attributes->class(["rod-status rod-status-$tone"]) }}><i class="bi bi-{{ $icon }}" aria-hidden="true"></i> {{ $slot }}</span>

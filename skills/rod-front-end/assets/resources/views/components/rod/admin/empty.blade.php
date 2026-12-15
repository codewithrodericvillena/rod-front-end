{{-- What to show instead of an empty list. Slot: one short sentence and the button that fills it. --}}
@props(['title', 'icon' => 'inbox'])
<div {{ $attributes->class(['rod-empty']) }}>
    <i class="bi bi-{{ $icon }}" aria-hidden="true"></i>
    <h2 class="h5">{{ $title }}</h2>
    {{ $slot }}
</div>

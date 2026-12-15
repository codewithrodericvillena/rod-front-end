{{-- One feature or step. icon is a Bootstrap Icons name without "bi-". Put it inside a .col. --}}
@props(['icon', 'title', 'step' => null])
<div {{ $attributes }}>
    <i class="bi bi-{{ $icon }} rod-feature-icon" aria-hidden="true"></i>
    <h3 class="h4">{{ $step ? "$step. " : '' }}{{ $title }}</h3>
    <p class="mb-0">{{ $slot }}</p>
</div>

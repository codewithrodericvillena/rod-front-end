{{-- Social proof. Only for something a real person said and agreed to publish. --}}
@props(['name', 'role' => null, 'photo' => null])
<figure {{ $attributes->class('mb-0') }}>
    <blockquote class="mb-3">{{ $slot }}</blockquote>
    <figcaption class="d-flex align-items-center gap-3">
        @if ($photo)
            <img class="rounded-circle object-fit-cover" src="{{ $photo }}" alt="" width="48" height="48" loading="lazy">
        @endif
        <span>
            <span class="d-block fw-bold">{{ $name }}</span>
            @if ($role)
                <span class="small text-body-secondary">{{ $role }}</span>
            @endif
        </span>
    </figcaption>
</figure>

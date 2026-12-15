{{-- Facts about one record: ['Serial number' => 'A-102']. Empty values are left out of the list. Put HTML in the slot as dt and dd. --}}
@props(['items' => []])
<dl {{ $attributes->class(['rod-details']) }}>
    @foreach (array_filter($items, fn ($value) => $value !== null && $value !== '') as $label => $value)
        <div><dt>{{ $label }}</dt><dd>{{ $value }}</dd></div>
    @endforeach
    {{ $slot }}
</dl>

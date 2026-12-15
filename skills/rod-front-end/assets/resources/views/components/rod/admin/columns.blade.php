{{-- Amounts over time: ['Jan' => 12, 'Feb' => 18]. The exact numbers are in a table for screen readers and on hover. --}}
@props(['data', 'label', 'format' => null])
@php
    $most = max([1, ...array_values($data)]);
    $show = fn ($value) => $format ? $format($value) : number_format($value);
    $step = max(1, (int) ceil(count($data) / 12)); // at most 12 names under the columns
@endphp
<figure {{ $attributes->class(['rod-columns']) }}>
    <p class="rod-columns-max" aria-hidden="true">{{ $show($most) }}</p>
    <div class="rod-columns-plot" aria-hidden="true">
        @foreach ($data as $name => $value)
            <div title="{{ $name }}: {{ $show($value) }}"><span style="height: {{ round(max(0, $value) / $most * 100, 1) }}%"></span></div>
        @endforeach
    </div>
    <div class="rod-columns-names" aria-hidden="true">
        @foreach (array_keys($data) as $i => $name)
            <span>{{ $i % $step === 0 ? $name : '' }}</span>
        @endforeach
    </div>
    <table class="visually-hidden">
        <caption>{{ $label }}</caption>
        <tbody>@foreach ($data as $name => $value)<tr><th scope="row">{{ $name }}</th><td>{{ $show($value) }}</td></tr>@endforeach</tbody>
    </table>
</figure>

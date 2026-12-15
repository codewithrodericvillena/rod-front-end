{{-- Compares amounts: ['Aparri' => 120, 'Gonzaga' => 80]. Sort them first. format: a function for the text of a value. --}}
@props(['data', 'label', 'format' => null])
@php($most = max([1, ...array_values($data)]))
<ul {{ $attributes->class(['rod-bars']) }} aria-label="{{ $label }}">
    @foreach ($data as $name => $value)
        <li>
            <span class="rod-bars-name">{{ $name }}</span>
            <span class="rod-bars-value">{{ $format ? $format($value) : number_format($value) }}</span>
            <span class="rod-bars-track" aria-hidden="true"><span style="width: {{ round(max(0, $value) / $most * 100, 1) }}%"></span></span>
        </li>
    @endforeach
</ul>

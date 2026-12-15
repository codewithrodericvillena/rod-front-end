{{-- Labelled choice list with old input and errors. options: ['value' => 'Text']. compact: no bottom space, for filters. --}}
@props(['name', 'label', 'options', 'value' => null, 'empty' => null, 'help' => null, 'compact' => false])
@php
    $id = $attributes->get('id', $name);
    $invalid = ! $compact && $errors->has($name);
    $chosen = (string) ($compact ? request()->query($name, $value) : old($name, $value instanceof \BackedEnum ? $value->value : $value));
    $describedBy = trim(($help ? "$id-help " : '').($invalid ? "$id-error" : ''));
@endphp
<div @class(['mb-4' => ! $compact, 'rod-filter' => $compact])>
    <label @class(['form-label fw-bold' => ! $compact, 'visually-hidden' => $compact]) for="{{ $id }}">{{ $label }}</label>
    <select {{ $attributes->except('id')->class(['form-select', 'is-invalid' => $invalid]) }} id="{{ $id }}" name="{{ $name }}" @if ($describedBy) aria-describedby="{{ $describedBy }}" @endif @if ($invalid) aria-invalid="true" @endif>
        @if ($empty !== null)<option value="">{{ $empty }}</option>@endif
        @foreach ($options as $key => $text)
            <option value="{{ $key }}" @selected($chosen === (string) $key)>{{ $text }}</option>
        @endforeach
    </select>
    @if ($help)<div class="form-text" id="{{ $id }}-help">{{ $help }}</div>@endif
    @if ($invalid)<div class="invalid-feedback" id="{{ $id }}-error">{{ $errors->first($name) }}</div>@endif
</div>

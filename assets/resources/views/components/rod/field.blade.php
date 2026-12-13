{{-- Labelled form field with Laravel validation errors. type="textarea" is supported. --}}
@props(['name', 'label', 'type' => 'text', 'value' => null, 'help' => null])
@php
    $invalid = $errors->has($name);
    $describedBy = trim(($help ? "$name-help " : '').($invalid ? "$name-error" : ''));
    $control = $attributes->class(['form-control', 'is-invalid' => $invalid])->merge(array_filter([
        'id' => $name,
        'name' => $name,
        'aria-describedby' => $describedBy,
        'aria-invalid' => $invalid ? 'true' : null,
    ]));
@endphp
<div class="mb-4">
    <label class="form-label fw-bold" for="{{ $attributes->get('id', $name) }}">{{ $label }}</label>
    @if ($type === 'textarea')
        <textarea {{ $control->merge(['rows' => 5]) }}>{{ old($name, $value) }}</textarea>
    @else
        <input type="{{ $type }}" {{ $control }} @if ($type !== 'password') value="{{ old($name, $value) }}" @endif>
    @endif
    @if ($help)
        <div class="form-text" id="{{ $name }}-help">{{ $help }}</div>
    @endif
    @error($name)
        <div class="invalid-feedback" id="{{ $name }}-error">{{ $message }}</div>
    @enderror
</div>

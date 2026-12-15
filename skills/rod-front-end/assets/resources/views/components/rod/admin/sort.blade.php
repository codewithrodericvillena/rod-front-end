{{-- A column title that sorts. The controller reads ?sort=name or ?sort=-name and accepts only names from its own list. --}}
@props(['column', 'end' => false, 'default' => null])
@php
    $now = request()->query('sort', $default);
    $state = $now === $column ? 'ascending' : ($now === "-$column" ? 'descending' : 'none');
    $next = $state === 'ascending' ? "-$column" : $column;
@endphp
<th scope="col" aria-sort="{{ $state }}" @class(['text-end' => $end])>
    <a class="rod-sort" href="{{ request()->fullUrlWithQuery(['sort' => $next, 'page' => null]) }}">{{ $slot }}<i class="bi bi-{{ ['ascending' => 'arrow-up', 'descending' => 'arrow-down', 'none' => 'arrow-down-up'][$state] }}" aria-hidden="true"></i></a>
</th>

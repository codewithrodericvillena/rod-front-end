{{-- Search and filters above a list. Sends a GET form, so a filtered list can be bookmarked and shared.
     active: ['status' => 'Status: Low stock'] shows each used filter as a label that can be removed.
     Slot: selects and dates (they need a name and a label). --}}
@props(['search' => true, 'placeholder' => 'Search', 'active' => []])
<form class="rod-filters d-print-none" method="get" role="search">
    @if (request()->filled('sort'))<input type="hidden" name="sort" value="{{ request()->query('sort') }}">@endif
    @if ($search)
        <div class="rod-filter-search">
            <label class="visually-hidden" for="filter-q">{{ $placeholder }}</label>
            <i class="bi bi-search" aria-hidden="true"></i>
            <input class="form-control" id="filter-q" type="search" name="q" value="{{ request()->query('q') }}" placeholder="{{ $placeholder }}" maxlength="100">
        </div>
    @endif
    {{ $slot }}
    <button class="btn btn-outline-primary" type="submit">{{ $slot->isEmpty() ? 'Search' : 'Apply' }}</button>
    @if (($active = array_filter($active)) || request()->filled('q'))
        <div class="rod-filter-active">
            @if (request()->filled('q'))
                <a class="rod-chip" href="{{ request()->fullUrlWithQuery(['q' => null, 'page' => null]) }}">“{{ Str::limit(request()->query('q'), 30) }}” <i class="bi bi-x" aria-hidden="true"></i><span class="visually-hidden">remove</span></a>
            @endif
            @foreach ($active as $name => $label)
                <a class="rod-chip" href="{{ request()->fullUrlWithQuery([$name => null, 'page' => null]) }}">{{ $label }} <i class="bi bi-x" aria-hidden="true"></i><span class="visually-hidden">remove</span></a>
            @endforeach
            <a class="rod-chip-clear" href="{{ url()->current() }}">Clear all</a>
        </div>
    @endif
</form>

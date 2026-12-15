{{-- A list of records. On phones each row becomes a small card, with the column names next to the values.
     rows: the paginator or collection. label: what the list holds, for screen readers.
     Slots: head (th cells), default (tr rows), empty (shown when there is nothing). scroll: keep the table shape on phones. --}}
@props(['rows', 'label', 'scroll' => false, 'density' => true])
@php($paged = $rows instanceof \Illuminate\Contracts\Pagination\Paginator)
@if (count($rows) === 0)
    {{ $empty ?? '' }}
@else
    <div class="table-responsive" @if ($scroll) tabindex="0" role="region" aria-label="{{ $label }}" @endif>
        <table {{ $attributes->class(['table rod-table', 'rod-table-stack' => ! $scroll]) }}>
            <caption class="visually-hidden">{{ $label }}</caption>
            <thead><tr>{{ $head }}</tr></thead>
            <tbody>{{ $slot }}</tbody>
        </table>
    </div>
    @if ($paged || $density)
        <div class="rod-table-foot d-print-none">
            <p class="text-body-secondary mb-0">
                @if ($rows instanceof \Illuminate\Contracts\Pagination\LengthAwarePaginator)
                    {{ number_format($rows->firstItem()) }} to {{ number_format($rows->lastItem()) }} of {{ number_format($rows->total()) }}
                @else
                    {{ number_format(count($rows)) }} {{ Str::plural('row', count($rows)) }}
                @endif
            </p>
            @if ($density)
                <button class="btn rod-link-btn d-none d-md-inline-flex" type="button" data-rod-density-toggle><i class="bi bi-arrows-collapse" aria-hidden="true"></i> Row height</button>
            @endif
            @if ($paged && $rows->hasPages())
                <nav class="ms-md-auto" aria-label="Pages of {{ $label }}">
                    <ul class="pagination mb-0">
                        @if ($rows->onFirstPage())
                            <li class="page-item disabled"><span class="page-link">Previous</span></li>
                        @else
                            <li class="page-item"><a class="page-link" rel="prev" href="{{ $rows->previousPageUrl() }}">Previous</a></li>
                        @endif
                        @if (method_exists($rows, 'lastPage'))
                            <li class="page-item disabled d-none d-sm-block"><span class="page-link">Page {{ $rows->currentPage() }} of {{ $rows->lastPage() }}</span></li>
                        @endif
                        @if ($rows->hasMorePages())
                            <li class="page-item"><a class="page-link" rel="next" href="{{ $rows->nextPageUrl() }}">Next</a></li>
                        @else
                            <li class="page-item disabled"><span class="page-link">Next</span></li>
                        @endif
                    </ul>
                </nav>
            @endif
        </div>
    @endif
@endif

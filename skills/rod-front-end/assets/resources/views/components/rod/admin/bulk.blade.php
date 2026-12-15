{{-- Actions for several rows at once. Appears when a row is ticked.
     In the table: <x-rod.admin.tick all /> in the head, <x-rod.admin.tick :value="$item->id" :label="$item->name" /> in each row.
     Slot: submit buttons, for example <button class="btn btn-outline-primary" name="action" value="archive">Archive</button> --}}
@props(['action', 'id' => 'bulk'])
<form class="rod-bulk" id="{{ $id }}" method="post" action="{{ $action }}" data-rod-bulk hidden {{ $attributes }}>
    @csrf
    <p class="mb-0" role="status"><strong data-rod-count>0</strong> selected</p>
    {{ $slot }}
    <button class="btn rod-link-btn" type="button" data-rod-clear>Clear</button>
</form>

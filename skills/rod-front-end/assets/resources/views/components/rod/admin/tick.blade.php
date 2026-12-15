{{-- A checkbox for <x-rod.admin.bulk>. all: the one in the table head. --}}
@props(['all' => false, 'value' => null, 'label' => null, 'form' => 'bulk'])
@if ($all)
    <th scope="col" class="rod-tick"><label><input class="form-check-input" type="checkbox" data-rod-all="{{ $form }}"><span class="visually-hidden">Select all rows on this page</span></label></th>
@else
    <td class="rod-tick"><label><input class="form-check-input" type="checkbox" name="ids[]" value="{{ $value }}" form="{{ $form }}"><span class="visually-hidden">Select {{ $label }}</span></label></td>
@endif

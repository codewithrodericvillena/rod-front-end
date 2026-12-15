{{-- Every admin component on one page, with made-up data. Add  Route::view('/rod-admin-demo', 'rod-admin-demo');  to see it, and delete both when you are done. --}}
@php
    $menu = [
        '' => [['label' => 'Dashboard', 'icon' => 'speedometer2', 'href' => '/rod-admin-demo']],
        'Stock' => [
            ['label' => 'Items', 'icon' => 'box-seam', 'href' => '#items'],
            ['label' => 'Requests', 'icon' => 'clipboard-check', 'href' => '#requests', 'badge' => 4],
            ['label' => 'Movements', 'icon' => 'arrow-left-right', 'href' => '#movements'],
        ],
        'Administration' => [
            ['label' => 'People and roles', 'icon' => 'people', 'href' => '#people'],
            ['label' => 'Activity log', 'icon' => 'journal-text', 'href' => '#log'],
        ],
    ];
    $items = [
        ['id' => 1, 'name' => 'Bond paper, A4, 80 gsm', 'code' => 'PAP-004', 'branch' => 'Main office', 'stock' => 1240, 'tone' => 'success', 'state' => 'In stock'],
        ['id' => 2, 'name' => 'Whiteboard marker, blue, refillable, box of twelve', 'code' => 'MRK-011', 'branch' => 'North branch', 'stock' => 18, 'tone' => 'warning', 'state' => 'Low'],
        ['id' => 3, 'name' => 'Printer toner, black', 'code' => 'TON-002', 'branch' => 'Main office', 'stock' => 0, 'tone' => 'danger', 'state' => 'Out of stock'],
        ['id' => 4, 'name' => 'Extension cord, 5 m', 'code' => 'ELC-020', 'branch' => 'South branch', 'stock' => 36, 'tone' => 'info', 'state' => 'On order'],
        ['id' => 5, 'name' => 'Office chair', 'code' => 'FUR-007', 'branch' => 'North branch', 'stock' => 5, 'tone' => 'neutral', 'state' => 'Archived'],
    ];
@endphp
<x-rod.admin.layout title="Dashboard" :menu="$menu" lead="Sample data, to show the components.">
    <x-slot:actions>
        <a class="btn btn-outline-primary" href="#export"><i class="bi bi-download" aria-hidden="true"></i> Export</a>
        <a class="btn btn-primary" href="#new"><i class="bi bi-plus-lg" aria-hidden="true"></i> New request</a>
    </x-slot:actions>

    <div class="rod-stack">
        <div class="rod-stats">
            <x-rod.admin.stat main label="Requests waiting" value="4" change="+1" :good="false" than="since yesterday" href="#requests" />
            <x-rod.admin.stat label="Items low or out" value="12" change="-3" :good="true" than="than last week" href="#items" />
            <x-rod.admin.stat label="Issued this month" value="1,846" change="+12%" than="than last month" />
            <x-rod.admin.stat label="Stock value" value="₱482,300" than="3 branches" />
        </div>

        <x-rod.admin.card title="Items" flush id="items">
            <x-slot:actions><a class="btn rod-link-btn" href="#all">See all</a></x-slot:actions>
            <x-rod.admin.filters placeholder="Name or code" :active="['status' => request()->query('status') ? 'Status: '.request()->query('status') : null]">
                <x-rod.admin.select compact name="branch" label="Branch" empty="All branches" :options="['1' => 'Main office', '2' => 'North branch', '3' => 'South branch']" />
                <x-rod.admin.select compact name="status" label="Status" empty="Any status" :options="['low' => 'Low', 'out' => 'Out of stock']" />
            </x-rod.admin.filters>
            <x-rod.admin.table :rows="$items" label="Items">
                <x-slot:head>
                    <x-rod.admin.tick all />
                    <x-rod.admin.sort column="name" default="name">Item</x-rod.admin.sort>
                    <th scope="col">Code</th>
                    <th scope="col">Branch</th>
                    <x-rod.admin.sort column="stock" end>In stock</x-rod.admin.sort>
                    <th scope="col">Status</th>
                    <th scope="col"><span class="visually-hidden">Actions</span></th>
                </x-slot:head>
                @foreach ($items as $item)
                    <tr>
                        <x-rod.admin.tick :value="$item['id']" :label="$item['name']" />
                        <th scope="row" class="fw-normal"><a href="#item-{{ $item['id'] }}">{{ $item['name'] }}</a></th>
                        <td>{{ $item['code'] }}</td>
                        <td>{{ $item['branch'] }}</td>
                        <td class="text-end">{{ number_format($item['stock']) }}</td>
                        <td><x-rod.admin.status :tone="$item['tone']">{{ $item['state'] }}</x-rod.admin.status></td>
                        <td class="text-end"><a class="btn btn-link" href="#edit-{{ $item['id'] }}">Edit<span class="visually-hidden"> {{ $item['name'] }}</span></a></td>
                    </tr>
                @endforeach
            </x-rod.admin.table>
            <x-rod.admin.bulk action="#">
                <button class="btn btn-outline-primary" type="submit" data-confirm="The ticked items disappear from lists and keep their history." data-confirm-button="Archive">Archive</button>
            </x-rod.admin.bulk>
        </x-rod.admin.card>

        <div class="rod-split">
            <x-rod.admin.card title="Issued per month">
                <x-rod.admin.columns label="Items issued per month" :data="['Jan' => 980, 'Feb' => 1120, 'Mar' => 1340, 'Apr' => 1010, 'May' => 1460, 'Jun' => 1846]" />
            </x-rod.admin.card>
            <x-rod.admin.card title="Issued by branch">
                <x-rod.admin.bars label="Items issued by branch" :data="['Main office' => 1120, 'North branch' => 486, 'South branch' => 240]" />
            </x-rod.admin.card>
        </div>

        <div class="rod-split">
            <x-rod.admin.card title="Edit item" id="new">
                <form method="post" action="#" data-confirm="This changes the item for every branch." data-confirm-button="Save changes">
                    @csrf
                    <x-rod.field name="name" label="Name" value="Printer toner, black" maxlength="120" required />
                    <x-rod.admin.select name="unit" label="Unit" value="piece" :options="['piece' => 'Piece', 'box' => 'Box', 'ream' => 'Ream']" help="How it is counted in stock." />
                    <x-rod.field name="minimum" label="Warn below" type="number" min="0" value="5" help="You see a warning when stock falls under this number." />
                    <div class="rod-actions">
                        <button class="btn btn-primary" type="submit">Save</button>
                        <a class="btn btn-link" href="#items">Cancel</a>
                    </div>
                </form>
            </x-rod.admin.card>
            <div class="rod-stack align-content-start">
                <x-rod.admin.card title="Details">
                    <x-rod.admin.details :items="['Code' => 'TON-002', 'Last counted' => '3 Dec 2026', 'Counted by' => 'Demo Clerk', 'Notes' => null]" />
                </x-rod.admin.card>
                <x-rod.admin.card flush>
                    <x-rod.admin.empty title="No damaged items" icon="shield-check"><p class="mb-0">Reports of damage appear here.</p></x-rod.admin.empty>
                </x-rod.admin.card>
            </div>
        </div>
    </div>
</x-rod.admin.layout>

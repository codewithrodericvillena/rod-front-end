# Admin panels (Laravel and Bootstrap)

For screens people use all day: dashboards, lists, forms, approvals, reports. The rules come from the public guidelines of Carbon, Primer, PatternFly, Shopify, Tabler and Filament (links at the end), checked against this skill's own rules.

Contents: [Set up](#set-up) · [Components](#components) · [The shell of your project](#the-shell-of-your-project) · [Dashboard](#dashboard) · [List page](#list-page) · [Form page](#form-page) · [Record page](#record-page) · [States](#states) · [Dark mode](#dark-mode)

## Set up

Add `--admin` to the setup command. It works for a new project and for one that already has the rod theme:

```
node "SKILL_FOLDER/scripts/setup.mjs" . --color "belize hole" --font lato --admin --demo
```

`--demo` adds `/rod-admin-demo`, one page with every component. Look at it before building, and delete it afterwards.

## Components

The first lines of each file in `resources/views/components/rod/admin/` explain its options.

| Component | For |
|---|---|
| `layout` | Side menu, top bar, account menu, quick search (Ctrl+K), messages, confirmation pop-up, dark mode |
| `stat` | One number with its comparison |
| `card` | A titled block. `flush` for tables |
| `table`, `sort`, `tick` | A list. On phones each row becomes a small card |
| `filters`, `select` | Search and filters that stay in the address |
| `bulk` | Actions for the ticked rows |
| `status` | A state: color, icon and word together |
| `empty` | What to show when there is nothing |
| `details` | Facts about one record |
| `bars`, `columns` | Simple charts without a chart library |

Forms use the normal `<x-rod.field>`. Page blocks are spaced by `rod-stack`, numbers by `rod-stats`, a wide and a narrow block side by side by `rod-split`.

## The shell of your project

Write the menu once, in a small component of the project. Every page then starts with `<x-app title="Items">`.

`resources/views/components/app.blade.php`:

```blade
@props(['title', 'crumbs' => [], 'lead' => null])
@php
    $menu = [
        '' => [['label' => 'Dashboard', 'icon' => 'speedometer2', 'route' => 'dashboard']],
        'Stock' => [
            ['label' => 'Items', 'icon' => 'box-seam', 'route' => 'items.index', 'can' => 'items.view'],
            ['label' => 'Requests', 'icon' => 'clipboard-check', 'route' => 'requests.index', 'can' => 'requests.view', 'badge' => $waiting ?? null],
        ],
    ];
@endphp
<x-rod.admin.layout :$title :$menu :$crumbs :$lead :search-url="route('search')">
    @isset($actions)
        <x-slot:actions>{{ $actions }}</x-slot:actions>
    @endisset
    {{ $slot }}
</x-rod.admin.layout>
```

- Keep `@isset` and `@endisset` on their own lines. Blade misses a directive glued to `</x-slot>` and the page ends in a parse error.
- `can` hides what a person may not open. Hiding is for comfort: the route must refuse them too.
- Group by the work people do, not by database table. The most used entries come first. Past about 12 entries, use groups.
- A badge means something waits for this person. No badges for decoration.
- Leave out `search-url` when there is no search over all records. Ctrl+K then finds pages only.

## Dashboard

Answer one question: what needs me now?

- The number to act on sits top left, with `main`. Five to seven numbers at most.
- Every number has a comparison (`change` and `than`) or a note that gives it meaning. `good` says whether the change is good news; more complaints is not green.
- A number links to the list behind it, already filtered.
- Then the list of things waiting, then the charts. A chart only if it changes what someone does.
- Amounts over time: `columns`. Comparing things: `bars`, sorted, largest first. No pies, no gauges.
- Show each role its own dashboard. A clerk does not need the totals of the company.

## List page

```blade
<x-app title="Items">
    <x-slot:actions><a class="btn btn-primary" href="{{ route('items.create') }}"><i class="bi bi-plus-lg" aria-hidden="true"></i> New item</a></x-slot:actions>
    <x-rod.admin.card flush>
        <x-rod.admin.filters placeholder="Name or code" :active="['status' => $statuses[request()->query('status')] ?? null]">
            <x-rod.admin.select compact name="status" label="Status" empty="Any status" :options="$statuses" />
        </x-rod.admin.filters>
        <x-rod.admin.table :rows="$items" label="Items">
            <x-slot:head>
                <x-rod.admin.sort column="name" default="name">Item</x-rod.admin.sort>
                <x-rod.admin.sort column="stock" end>In stock</x-rod.admin.sort>
                <th scope="col">Status</th>
            </x-slot:head>
            @foreach ($items as $item)
                <tr>
                    <th scope="row" class="fw-normal"><a href="{{ route('items.show', $item) }}">{{ $item->name }}</a></th>
                    <td class="text-end">{{ number_format($item->stock) }}</td>
                    <td><x-rod.admin.status :tone="$item->status->tone()">{{ $item->status->label() }}</x-rod.admin.status></td>
                </tr>
            @endforeach
            <x-slot:empty>
                <x-rod.admin.empty title="No items yet"><a class="btn btn-primary" href="{{ route('items.create') }}">Add the first item</a></x-rod.admin.empty>
            </x-slot:empty>
        </x-rod.admin.table>
    </x-rod.admin.card>
</x-app>
```

- About 20 rows per page, pages at the bottom, filters kept while paging (`->paginate(20)->withQueryString()`).
- The first column names the record and links to it. Column titles have one or two words.
- Numbers, money and dates line up: `text-end` for numbers, one date format everywhere. An empty value stays empty.
- Order columns by how often people need them. More than seven columns usually means some belong on the record page.
- One or two actions per row stay visible. More go into a menu (Bootstrap dropdown) at the end of the row.
- Tick boxes only when there is something to do with many rows at once.
- "Nothing found" after a filter offers to clear the filter. "Nothing yet" offers to add the first one.
- More than ten choices in a filter: use a text field with suggestions (`<datalist>`) instead of a long list.
- `scroll` on the table is for real grids, such as a month by branch. Everything else stacks on phones.
- Never put a table inside a table.

## Form page

- One column, in the order people think. Long forms are split into cards with titles.
- Labels above fields, always visible. Help text says what the field does, not its name again.
- Mark the optional fields when most are required.
- The main button names the result ("Send request", not "Submit"). Cancel is a link next to it.
- Errors stand next to the field and what was typed is kept.
- The button can be pressed once; `rod-admin.js` sees to that for every `post` form. The server still guards against sending twice.

## Record page

- Title is the name of the record, with its status next to it. The next action for its status is the main button: "Approve" when it waits, nothing when it is closed.
- Facts in `details`, then what belongs to it (lines, files), then its history: who did what, when.
- Dangerous actions ask first: `data-confirm="What will happen"` and `data-confirm-button="Archive"` on the form or the button. Say the consequence, not "Are you sure?".
- Archive instead of delete wherever records have a history.

## States

| Tone | Means | Examples |
|---|---|---|
| `success` | Done, fine | Approved, In stock, Published |
| `warning` | Needs attention soon | Waiting, Low |
| `danger` | Wrong or stopped | Rejected, Out of stock, Overdue |
| `info` | Moving | In review, On order |
| `neutral` | Not active | Draft, Archived |

Same word, same tone, on every page: put `label()` and `tone()` on the enum, not in the views. Color is for states and the main action only.

Every page with data needs four looks: filled, empty, with errors, and with very long names. Content that arrives after the page gets a Bootstrap `placeholder`; normal pages need none.

## Dark mode

It has its own colors in `rod-admin.scss`; it is not the light theme inverted. Use the variables (`--rod-surface`, `--rod-canvas`, `--rod-line`, `--rod-active`, `--rod-success-bg` and so on) in your own styles, and both themes work. Check both. Text needs 4.5:1 and borders of fields 3:1.

The choice and the row height are kept in two cookies that the server reads, so no inline script is needed. Only the very first visit on a dark computer starts light for a moment.

## Sources

[Carbon data table](https://carbondesignsystem.com/components/data-table/usage/) · [Primer data table](https://primer.style/product/components/data-table/guidelines/) · [PatternFly dashboard](https://www.patternfly.org/patterns/dashboard/design-guidelines/) · [Shopify index table](https://shopify.dev/docs/api/app-home/latest/patterns/compositions/index-table.md) · [Tabler](https://tabler.io/admin-template) · [Filament](https://filamentphp.com/docs) · [AdminLTE on dashboards](https://adminlte.io/blog/admin-dashboard-design/)

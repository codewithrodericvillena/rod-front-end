{{-- Demo page: shows every component. All content is placeholder text; replace it before using it. --}}
@php
    // In a real page these come from the controller. Never hard-code urgency or scarcity.
    $trip = ['closes' => now()->addDays(5), 'seats' => 4];
    $image = asset('images/rod-placeholder.svg');
@endphp
<x-rod.layout title="Guided weekend hikes" description="Pick a trail, reserve your seat and we bring the guide, the map and the lunch.">
    <x-slot:nav>
        <li class="nav-item"><a class="nav-link" href="#how">How it works</a></li>
        <li class="nav-item"><a class="nav-link" href="#included">What you get</a></li>
        <li class="nav-item"><a class="nav-link" href="#styles">Image styles</a></li>
    </x-slot:nav>
    <x-slot:cta><a class="btn btn-primary" href="#reserve">Reserve my seat</a></x-slot:cta>

    <x-rod.hero :image="$image" title="Weekend trails, planned for you" lead="You bring the shoes. We bring the guide, the map and the lunch.">
        <a class="btn btn-primary btn-lg" href="#reserve">Reserve my seat</a>
    </x-rod.hero>

    <x-rod.section id="how" title="Three steps to the summit" lead="Reserving takes about a minute.">
        <div class="row g-5">
            <div class="col-md-4"><x-rod.feature icon="map" step="1" title="Pick a trail">Choose by distance and difficulty. Every trail lists its real walking time.</x-rod.feature></div>
            <div class="col-md-4"><x-rod.feature icon="calendar-check" step="2" title="Reserve a seat">Leave your name and email. You pay on the day, not now.</x-rod.feature></div>
            <div class="col-md-4"><x-rod.feature icon="signpost-split" step="3" title="Meet and walk">Find your guide at the trailhead. Groups stay small so nobody is left behind.</x-rod.feature></div>
        </div>
    </x-rod.section>

    <x-rod.section id="included" soft title="Everything you need is included">
        <div class="row g-5 align-items-center">
            <div class="col-lg-6">
                <p>Planning a hike usually means an evening of comparing maps, checking the weather and guessing how much water to carry. We do that part. Each trip has a certified guide who walked the route that same week, so you get current trail conditions instead of old reviews.</p>
                <ul class="list-unstyled d-grid gap-3 mb-0">
                    <li class="d-flex gap-3"><i class="bi bi-check-lg" aria-hidden="true"></i> Guide and first-aid kit</li>
                    <li class="d-flex gap-3"><i class="bi bi-check-lg" aria-hidden="true"></i> Printed trail map</li>
                    <li class="d-flex gap-3"><i class="bi bi-check-lg" aria-hidden="true"></i> Packed lunch and water refills</li>
                </ul>
            </div>
            <div class="col-lg-6"><img class="img-fluid" src="{{ $image }}" alt="Layers of mountains under a pale sun" width="1920" height="1080" loading="lazy"></div>
        </div>
    </x-rod.section>

    <x-rod.section title="What hikers say">
        <div class="row g-5">
            <div class="col-md-6"><x-rod.quote name="Customer name" role="Placeholder">Replace this with a real quote from a real customer, used with their permission.</x-rod.quote></div>
            <div class="col-md-6"><x-rod.quote name="Customer name" role="Placeholder">If you have no quotes yet, remove this section. An invented review costs more trust than it earns.</x-rod.quote></div>
        </div>
    </x-rod.section>

    <div id="styles">
        <x-rod.hero heading="h2" treatment="brand" :image="$image" title="Brand overlay" lead="The base color, darkened, over the photo." />
        <x-rod.hero heading="h2" treatment="box" :image="$image" title="Text in a box" lead="Works on any photo, even a busy one." />
        <x-rod.hero heading="h2" treatment="blur" :image="$image" title="Blurred image" lead="The photo becomes a mood instead of a subject." />
        <x-rod.hero heading="h2" treatment="fade" :image="$image" title="Floor fade" lead="The photo stays clear and only its floor gets darker." />
    </div>

    <x-rod.section id="reserve" soft title="Reserve your seat" lead="Free to cancel until the day before.">
        <div class="row g-5">
            <div class="col-lg-6">
                <form method="post" action="#">
                    @csrf
                    <x-rod.field name="name" label="Name" autocomplete="name" required />
                    <x-rod.field name="email" label="Email" type="email" autocomplete="email" help="Only for your confirmation." required />
                    <button class="btn btn-primary btn-lg" type="submit">Reserve my seat</button>
                </form>
            </div>
            <div class="col-lg-5 offset-lg-1">
                <p class="d-flex gap-3"><i class="bi bi-clock" aria-hidden="true"></i> Booking closes {{ $trip['closes']->format('l, F j') }}</p>
                @if ($trip['seats'] <= 5)
                    <p class="d-flex gap-3"><i class="bi bi-people" aria-hidden="true"></i> {{ $trip['seats'] }} {{ Str::plural('seat', $trip['seats']) }} left on this trip</p>
                @endif
                <p class="d-flex gap-3 mb-0"><i class="bi bi-shield-check" aria-hidden="true"></i> We never share your email</p>
            </div>
        </div>
    </x-rod.section>
</x-rod.layout>

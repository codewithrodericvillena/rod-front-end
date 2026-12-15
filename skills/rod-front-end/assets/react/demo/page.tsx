// Demo page: shows every component. All content is placeholder text; replace it before using it.
import { CalendarCheck, Check, Clock, Map, ShieldCheck, Signpost, Users } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Feature } from '../../components/rod/feature';
import { Field } from '../../components/rod/field';
import { Header } from '../../components/rod/header';
import { Hero } from '../../components/rod/hero';
import { Quote } from '../../components/rod/quote';
import { Section } from '../../components/rod/section';

export const metadata: Metadata = {
  title: 'Guided weekend hikes',
  description: 'Pick a trail, reserve your seat and we bring the guide, the map and the lunch.',
};

const photo = '/images/rod-placeholder.svg';
const background = <Image src={photo} alt="" fill sizes="100vw" />;
// On a real page this comes from the database. Never hard-code urgency or scarcity.
const trip = { closes: 'Friday, March 6', seats: 4 };

export default function Demo() {
  return (
    <>
      <Header brand={<Link href="/rod-demo">Weekend Trails</Link>}>
        <a className="rod-nav-link" href="#how">How it works</a>
        <a className="rod-nav-link" href="#included">What you get</a>
        <a className="rod-nav-link" href="#styles">Image styles</a>
        <a className="rod-btn" href="#reserve">Reserve my seat</a>
      </Header>

      <main>
        <Hero
          title="Weekend trails, planned for you"
          lead="You bring the shoes. We bring the guide, the map and the lunch."
          image={<Image src={photo} alt="" fill sizes="100vw" priority />}
        >
          <a className="rod-btn rod-btn-lg" href="#reserve">Reserve my seat</a>
        </Hero>

        <Section id="how" title="Three steps to the summit" lead="Reserving takes about a minute.">
          <div className="grid gap-12 md:grid-cols-3">
            <Feature icon={Map} step={1} title="Pick a trail">Choose by distance and difficulty. Every trail lists its real walking time.</Feature>
            <Feature icon={CalendarCheck} step={2} title="Reserve a seat">Leave your name and email. You pay on the day, not now.</Feature>
            <Feature icon={Signpost} step={3} title="Meet and walk">Find your guide at the trailhead. Groups stay small so nobody is left behind.</Feature>
          </div>
        </Section>

        <Section id="included" soft title="Everything you need is included">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-6">Planning a hike usually means an evening of comparing maps, checking the weather and guessing how much water to carry. We do that part. Each trip has a certified guide who walked the route that same week, so you get current trail conditions instead of old reviews.</p>
              <ul className="grid gap-4">
                {['Guide and first-aid kit', 'Printed trail map', 'Packed lunch and water refills'].map((item) => (
                  <li key={item} className="flex items-center gap-3"><Check className="size-5 shrink-0" aria-hidden="true" /> {item}</li>
                ))}
              </ul>
            </div>
            <Image className="h-auto w-full" src={photo} alt="Layers of mountains under a pale sun" width={1920} height={1080} />
          </div>
        </Section>

        <Section title="What hikers say">
          <div className="grid gap-12 md:grid-cols-2">
            <Quote name="Customer name" role="Placeholder">Replace this with a real quote from a real customer, used with their permission.</Quote>
            <Quote name="Customer name" role="Placeholder">If you have no quotes yet, remove this section. An invented review costs more trust than it earns.</Quote>
          </div>
        </Section>

        <div id="styles">
          <Hero heading="h2" treatment="brand" image={background} title="Brand overlay" lead="The base color, darkened, over the photo." />
          <Hero heading="h2" treatment="box" image={background} title="Text in a box" lead="Works on any photo, even a busy one." />
          <Hero heading="h2" treatment="blur" image={background} title="Blurred image" lead="The photo becomes a mood instead of a subject." />
          <Hero heading="h2" treatment="fade" image={background} title="Floor fade" lead="The photo stays clear and only its floor gets darker." />
        </div>

        <Section id="reserve" soft title="Reserve your seat" lead="Free to cancel until the day before.">
          <div className="grid gap-12 lg:grid-cols-2">
            <form>
              <Field name="name" label="Name" autoComplete="name" required />
              <Field name="email" label="Email" type="email" autoComplete="email" help="Only for your confirmation." required />
              <Field name="notes" label="Anything we should know?" type="textarea" rows={3} error="Example of an error: say how to fix the problem." />
              <button className="rod-btn rod-btn-lg" type="submit">Reserve my seat</button>
            </form>
            <ul className="grid content-start gap-4">
              <li className="flex items-center gap-3"><Clock className="size-5 shrink-0" aria-hidden="true" /> Booking closes {trip.closes}</li>
              {trip.seats <= 5 && <li className="flex items-center gap-3"><Users className="size-5 shrink-0" aria-hidden="true" /> {trip.seats} seats left on this trip</li>}
              <li className="flex items-center gap-3"><ShieldCheck className="size-5 shrink-0" aria-hidden="true" /> We never share your email</li>
            </ul>
          </div>
        </Section>
      </main>

      <footer className="border-t border-rod-line py-8">
        <p className="rod-container text-sm text-rod-muted">A rod-front-end demo. All content is made up.</p>
      </footer>
    </>
  );
}

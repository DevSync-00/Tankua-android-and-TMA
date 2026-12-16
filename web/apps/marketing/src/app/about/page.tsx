import Link from "next/link";
import { ArrowRight } from "lucide-react";

const parts = [
  {
    title: "Tour booking",
    text: "Ethiopian tour operators list their departures on Tankua. Travelers book seats, pick a pickup point, pay through Chapa and get a QR ticket, in Telegram or the Android app.",
    link: { label: "How booking works", href: "/how-it-works" },
  },
  {
    title: "Travel guides",
    text: "Free guides to Ethiopia written for visitors: money, SIM cards, getting around Addis Ababa, food, festivals and the main destinations. Each guide shows the date it was last checked.",
    link: { label: "Read the guides", href: "/guides" },
  },
  {
    title: "Weekend planner",
    text: "Half-day, full-day and overnight outings in and around Addis Ababa, with costs and directions. Groups can share a poll and vote on a plan.",
    link: { label: "Plan a weekend", href: "/weekend" },
  },
  {
    title: "Travel Passport",
    text: "Every completed trip adds a stamp and a card to your passport in the app. At the end of the year you can print your trips as a yearbook.",
    link: { label: "Get the app", href: "/download" },
  },
];

export default function AboutPage() {
  return (
    <main className="field-page">
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">About Tankua</h1>
          <p className="mt-5 max-w-[60ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            Tankua is a booking platform for tours in Ethiopia, based in Bole, Addis Ababa. Ethiopian tour operators run the trips. Tankua handles booking, payment, tickets and refunds, and publishes free travel guides and weekend plans for Addis Ababa.
          </p>
        </header>

        <div className="mx-auto max-w-[46rem]">
          <section className="mt-12 sm:mt-14" aria-labelledby="what-title">
            <h2 id="what-title" className="field-display">What does Tankua do?</h2>
            <div className="mt-7 divide-y divide-[var(--field-line)] border-y border-[var(--field-line)]">
              {parts.map((part) => (
                <div key={part.title} className="py-6">
                  <h3 className="text-lg font-semibold">{part.title}</h3>
                  <p className="mt-2 text-base leading-7 text-[var(--field-muted)]">{part.text}</p>
                  <Link href={part.link.href} className="field-link mt-3 inline-flex items-center gap-1.5 text-sm">{part.link.label} <ArrowRight size={15} aria-hidden="true" /></Link>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-14" aria-labelledby="why-title">
            <h2 id="why-title" className="field-display">Why the name Tankua?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Tankua is named after the tankwa, the papyrus reed boat that fishermen and traders still paddle on Lake Tana. The boat in the logo is a tankwa.</p>
          </section>

          <section className="mt-14" aria-labelledby="operators-title">
            <h2 id="operators-title" className="field-display">Who runs the tours?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Every tour on Tankua is run by an Ethiopian operator, who provides the vehicle, driver, guide and itinerary. Before an operator&apos;s tours go live, they send Tankua their trade license and tour operator license for review.</p>
            <p className="mt-5 text-base leading-7">Operators manage departures, bookings, drivers and vehicles in the provider portal and receive weekly payouts to their bank account. <Link href="/providers" className="field-link">List your tours on Tankua</Link>.</p>
          </section>

          <section className="mt-14" aria-labelledby="money-title">
            <h2 id="money-title" className="field-display">How does Tankua make money?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Tankua adds a 5% service fee to each booking. Checkout shows it as its own line before you pay. The guides and the weekend planner are free to use.</p>
          </section>

          <section className="mt-14 border-t border-[var(--field-line)] pt-10" aria-labelledby="contact-title">
            <h2 id="contact-title" className="field-display">Get in touch</h2>
            <p className="mt-5 text-base leading-7">Email <a href="mailto:support@tankua.et" className="field-link">support@tankua.et</a> or use the <Link href="/contact" className="field-link">contact form</Link>.</p>
          </section>
        </div>
      </div>
    </main>
  );
}

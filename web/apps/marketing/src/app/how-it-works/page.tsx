import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SITE_URL } from "@/lib/seo";
import { PLAY_STORE_URL } from "@/lib/app-stores";
import { TELEGRAM_MINI_APP_URL } from "@/lib/telegram";

const steps = [
  {
    title: "Find a departure",
    text: "Browse tours on tankua.co or in the app. Each departure shows the date, the operator, the price per person and whether it's open for booking.",
  },
  {
    title: "Open it in Telegram or the Android app",
    text: "The button on the tour page opens the same departure in Tankua on Telegram, where your Telegram account signs you in with no password to create. On Android you can also book in the Tankua app.",
  },
  {
    title: "Choose seats and a pickup point",
    text: "Pick how many seats you need and where you'll be picked up. Pickup times are in East Africa Time, the international clock.",
  },
  {
    title: "Pay through Chapa",
    text: "Checkout shows the full price, including the 5% service fee, before you pay. Birr prices take telebirr, CBE Birr, cards or bank transfer.",
  },
  {
    title: "Show your QR ticket at pickup",
    text: "Once the payment goes through, your QR ticket appears in the Trips tab. Show it to the driver when you board.",
  },
];

const bookingStates = [
  {
    button: "Book in Telegram",
    meaning: "The operator has confirmed the departure. Choose seats and a pickup point and pay right away.",
  },
  {
    button: "Reserve in Telegram",
    meaning: "The departure is scheduled but not yet confirmed. Hold your seats now for free. When the operator confirms, we message you in Telegram and you have 2 hours to pay.",
  },
  {
    button: "Register interest in Telegram",
    meaning: "The trip runs only if enough people sign up. Pledge your seats and pickup point for free. When the group goal is reached, your seats are reserved automatically, in the order people pledged.",
  },
];

const refunds = [
  { when: "48 hours or more before departure", refund: "Full refund" },
  { when: "24 to 48 hours before departure", refund: "50% refund" },
  { when: "Less than 24 hours before departure", refund: "No refund" },
  { when: "The operator cancels the trip", refund: "Full refund" },
];

const faqs: { question: string; answer: string }[] = [
  {
    question: "How do I book a tour on Tankua?",
    answer:
      "Find a departure on tankua.co, open it in Tankua on Telegram, choose your seats and pickup point, and pay through Chapa. Your QR ticket then appears in the Trips tab. Show it to the driver at pickup.",
  },
  {
    question: "Does Tankua charge a booking fee?",
    answer:
      "Yes. Tankua adds a 5% service fee to the tour price and any pickup supplement. Checkout shows the fee and the total before you pay.",
  },
  {
    question: "How long do I have to pay for a reservation?",
    answer:
      "When the operator confirms a departure you reserved, Tankua messages you in Telegram, and you have 2 hours to pay to keep your seats. The message gives the deadline in Addis Ababa time.",
  },
  {
    question: "Can I cancel a paid booking?",
    answer:
      "Yes, from the Trips tab. You get a full refund 48 hours or more before departure, 50% between 24 and 48 hours, and nothing in the last 24 hours. If the operator cancels the trip, you get a full refund.",
  },
  {
    question: "Can I change the date, seats or pickup point?",
    answer:
      "Yes. Open the booking in the Trips tab and select Change pickup, seats or date. Paid bookings can move to another departure up to 48 hours before departure. If the change costs more, you pay the difference. If it costs less, the difference is refunded under the same rules as a cancellation.",
  },
  {
    question: "Who runs the tours?",
    answer:
      "Ethiopian tour operators run every tour. Tankua reviews each operator's application and credentials before their tours go live, and handles booking, payment and tickets.",
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  url: `${SITE_URL}/how-it-works`,
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function HowItWorksPage() {
  return (
    <main className="field-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">How booking a tour works on Tankua</h1>
          <p className="mt-5 max-w-[60ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            Find a departure on tankua.co, then book it in Tankua on Telegram or the Android app. Choose your seats and pickup point, pay through Chapa with telebirr, CBE Birr or a card, and show the QR ticket to the driver. Paid bookings can be cancelled for a full refund up to 48 hours before departure.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="field-button">
              Download the app <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a href={TELEGRAM_MINI_APP_URL} target="_blank" rel="noopener noreferrer" className="field-button field-button--light border border-[var(--field-line)]">
              Open in Telegram <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <Link href="/tours" className="field-link sm:ml-2">
              Browse tours <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-[46rem]">
          <section className="mt-12 sm:mt-14" aria-labelledby="steps-title">
            <h2 id="steps-title" className="field-display">How do I book a tour?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Booking takes five steps. You can browse on the website, but seats, payment and tickets live in the app.</p>
            <ol className="mt-7 space-y-6">
              {steps.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-t border-[var(--field-line)] pt-5">
                  <span className="text-2xl font-semibold tabular-nums text-[var(--field-muted)]">{index + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-base leading-7 text-[var(--field-muted)]">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-14" aria-labelledby="states-title">
            <h2 id="states-title" className="field-display">What do Book, Reserve and Register interest mean?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">The button on a tour page tells you how far along the departure is. Only Book takes payment straight away. Reserving and registering interest are free.</p>
            <dl className="mt-7 divide-y divide-[var(--field-line)] border-y border-[var(--field-line)]">
              {bookingStates.map((state) => (
                <div key={state.button} className="py-5">
                  <dt className="font-semibold">{state.button}</dt>
                  <dd className="mt-2 text-base leading-7 text-[var(--field-muted)]">{state.meaning}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-base leading-7">Changed your mind before paying? Open the reservation in the Trips tab and select Release seats. Nothing is charged, and the seats go back on sale.</p>
          </section>

          <section className="mt-14" aria-labelledby="cost-title">
            <h2 id="cost-title" className="field-display">How much does booking cost?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">You pay the operator&apos;s price per person, plus a pickup supplement if your pickup point has one, plus a 5% Tankua service fee. Checkout lists each line and the total before you pay.</p>
            <p className="mt-5 text-base leading-7">Tours priced in birr can be paid with telebirr, CBE Birr, a card or a bank transfer through Chapa. Some tours for international visitors are priced in US dollars and use a dollar checkout.</p>
          </section>

          <section className="mt-14" aria-labelledby="change-title">
            <h2 id="change-title" className="field-display">Can I change or cancel my booking?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Yes, from the Trips tab, without contacting anyone. Select Change pickup, seats or date to move a booking, or Cancel booking to get a refund.</p>
            <p className="mt-5 text-base leading-7">Paid bookings can move to another departure up to 48 hours before departure. If the new choice costs more, you pay the difference. If it costs less, the difference is refunded using the table below.</p>
            <div className="mt-7 overflow-x-auto">
              <table className="w-full border-collapse text-left text-base">
                <caption className="sr-only">Refunds when you cancel a paid booking</caption>
                <thead>
                  <tr className="border-b border-[var(--field-line)]">
                    <th scope="col" className="py-3 pr-4 font-semibold">When you cancel</th>
                    <th scope="col" className="py-3 font-semibold">Refund</th>
                  </tr>
                </thead>
                <tbody>
                  {refunds.map((row) => (
                    <tr key={row.when} className="border-b border-[var(--field-line)]">
                      <td className="py-3 pr-4 text-[var(--field-muted)]">{row.when}</td>
                      <td className="py-3 font-medium">{row.refund}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-5 text-base leading-7">Tankua messages you in Telegram when the refund is sent. The full terms are in the <Link href="/terms" className="field-link">terms of service</Link>.</p>
          </section>

          <section className="mt-14" aria-labelledby="day-title">
            <h2 id="day-title" className="field-display">What happens on the day of the trip?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Open the Trips tab before you leave. Your booking shows the QR ticket, the pickup point and the pickup time. Show the ticket to the driver when you board.</p>
            <p className="mt-5 text-base leading-7">Pickup times use the international clock. Ethiopians often count hours from sunrise, so 7 in the morning can be called 1 o&apos;clock. If a driver calls to confirm a time, check which clock they mean. The <Link href="/guides/ethiopian-calendar-and-time-guide" className="field-link">Ethiopian time guide</Link> explains how it works.</p>
          </section>

          <section className="mt-14" aria-labelledby="operators-title">
            <h2 id="operators-title" className="field-display">Who runs the tours?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Ethiopian tour operators run every trip: the vehicle, the driver, the guide and the itinerary. Tankua reviews each operator&apos;s application and credentials before their tours go live, then handles the booking, payment, ticket and refunds.</p>
            <p className="mt-5 text-base leading-7">Run tours yourself? <Link href="/providers" className="field-link">See how to list them on Tankua</Link>.</p>
          </section>

          <section className="mt-14" aria-labelledby="apps-title">
            <h2 id="apps-title" className="field-display">Where can I use Tankua?</h2>
            <p className="mt-5 text-base leading-7 sm:text-lg sm:leading-8">Tankua runs inside Telegram on any phone or computer, and there&apos;s an Android app on Google Play. On iPhone, use Telegram. Both show the same tours, bookings and tickets.</p>
            <p className="mt-5 text-base leading-7"><Link href="/download" className="field-link">Get the app</Link></p>
          </section>

          <section className="mt-14 border-t border-[var(--field-line)] pt-10" aria-labelledby="faq-title">
            <h2 id="faq-title" className="field-display">Common questions</h2>
            <div className="mt-6 divide-y divide-[var(--field-line)]">
              {faqs.map((faq) => (
                <div key={faq.question} className="py-5">
                  <h3 className="text-lg font-semibold">{faq.question}</h3>
                  <p className="mt-2 text-base leading-7 text-[var(--field-muted)]">{faq.answer}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-base leading-7">More answers are on the <Link href="/faq" className="field-link">FAQ page</Link>, or <Link href="/contact" className="field-link">contact support</Link>.</p>
          </section>
        </div>
      </div>
    </main>
  );
}

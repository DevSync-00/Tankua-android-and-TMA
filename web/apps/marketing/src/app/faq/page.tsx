import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { SITE_URL } from "@/lib/seo";

type Faq = { question: string; answer: string; link?: { label: string; href: string } };

const groups: { title: string; id: string; faqs: Faq[] }[] = [
  {
    title: "Booking and payment",
    id: "booking",
    faqs: [
      {
        question: "How do I book a tour?",
        answer:
          "Choose a departure on tankua.co and select Book in Telegram. Tankua opens in Telegram, where you pick your seats and pickup point and pay through Chapa. If the button says Reserve in Telegram, you can hold seats for free and pay once the operator confirms the trip.",
        link: { label: "Browse tours", href: "/tours" },
      },
      {
        question: "What payment methods do you accept?",
        answer:
          "Payment goes through Chapa checkout. Tours priced in birr can be paid with telebirr, CBE Birr, a card or a bank transfer. Tours priced in US dollars use a dollar checkout.",
      },
      {
        question: "Does Tankua charge a booking fee?",
        answer:
          "Yes. Tankua adds a 5% service fee to the tour price and any pickup supplement. Checkout shows the fee and the total before you pay.",
      },
      {
        question: "How long do I have to pay for a reservation?",
        answer:
          "When the operator confirms a departure you reserved, Tankua messages you in Telegram. You then have 2 hours to pay to keep your seats.",
      },
      {
        question: "Can I cancel my booking?",
        answer:
          "Yes, from the Trips tab in the app. Cancel 48 hours or more before departure for a full refund, or between 24 and 48 hours for 50%. There's no refund in the last 24 hours. If the operator cancels the trip, you get a full refund. Unpaid reservations can be released at no cost.",
        link: { label: "How booking works", href: "/how-it-works" },
      },
      {
        question: "Can I change the date, seats or pickup point?",
        answer:
          "Yes. Open the booking in the Trips tab and select Change pickup, seats or date. Paid bookings can move to another departure up to 48 hours before departure. If the change costs more you pay the difference, and if it costs less the difference is refunded.",
      },
      {
        question: "How do I get my ticket?",
        answer:
          "Once your payment is confirmed, open the Trips tab to see your QR ticket with the pickup point and time. Show it to the driver when you board.",
      },
    ],
  },
  {
    title: "Tours and operators",
    id: "tours",
    faqs: [
      {
        question: "Who runs the tours on Tankua?",
        answer:
          "Ethiopian tour operators run every tour, including the vehicle, driver, guide and itinerary. Tankua handles booking, payment, tickets and refunds.",
      },
      {
        question: "Are the tour operators verified?",
        answer:
          "Yes. Each operator sends Tankua their trade license and tour operator license, and Tankua reviews them before the operator's tours go live.",
      },
      {
        question: "What does Register interest mean?",
        answer:
          "Some trips run only if enough people sign up. Registering interest pledges your seats and pickup point for free. When the group goal is reached, Tankua reserves your seats and messages you in Telegram.",
      },
      {
        question: "Do tours include meals and entrance fees?",
        answer:
          "It depends on the tour. Each tour page lists what the price includes, such as transport, a guide, entrance fees or meals. Check it before you book.",
      },
      {
        question: "What should I bring on a tour?",
        answer:
          "Bring water, sun protection, a warm layer for the highlands and clothes that cover your shoulders and knees for church visits. The tour page lists anything specific to that trip.",
        link: { label: "Ethiopia packing list", href: "/guides/ethiopia-packing-list" },
      },
    ],
  },
  {
    title: "The app and your account",
    id: "app",
    faqs: [
      {
        question: "Where can I get the Tankua app?",
        answer:
          "Tankua is on Google Play for Android, and it runs inside Telegram on any phone or computer. There's no App Store version yet, so on iPhone use Tankua in Telegram.",
        link: { label: "Get the app", href: "/download" },
      },
      {
        question: "Do I need to create an account?",
        answer:
          "Not in Telegram. Your Telegram account signs you in, so there's no separate password to create. Your bookings, tickets and saved places stay linked to it.",
      },
      {
        question: "Can I book on the website?",
        answer:
          "You can browse every tour on tankua.co. To book, the tour page sends you to Tankua in Telegram, where you choose seats, pay and get your ticket.",
      },
    ],
  },
  {
    title: "For tour operators",
    id: "providers",
    faqs: [
      {
        question: "How do I list my tours on Tankua?",
        answer:
          "Apply on the providers page with your business details, trade license and tour operator license. Review usually takes 1 to 2 business days, and you get an email when your account is approved.",
        link: { label: "Tankua for tour operators", href: "/providers" },
      },
      {
        question: "How do operators get paid?",
        answer:
          "Tankua collects payment from travelers and sends weekly payouts to the operator's bank account. The provider portal shows earnings for each trip.",
      },
      {
        question: "What can I manage in the provider portal?",
        answer:
          "Trips and departures, bookings, cancellations and refunds, drivers and vehicles, earnings and payouts, and traveler reviews.",
      },
    ],
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  url: `${SITE_URL}/faq`,
  mainEntity: groups.flatMap((group) =>
    group.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  ),
};

export default function FaqPage() {
  return (
    <main className="field-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">Questions about booking with Tankua</h1>
          <p className="mt-5 max-w-[60ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            Answers about booking Ethiopia tours in Telegram, paying with telebirr, CBE Birr or a card, cancellations and refunds, tickets, and listing your tours as an operator.
          </p>
          <nav aria-label="FAQ sections" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {groups.map((group) => (
              <a key={group.id} href={`#${group.id}`} className="field-link">{group.title}</a>
            ))}
          </nav>
        </header>

        <div className="mx-auto max-w-[46rem]">
          {groups.map((group) => (
            <section key={group.id} id={group.id} className="mt-12 scroll-mt-24 sm:mt-14" aria-labelledby={`${group.id}-title`}>
              <h2 id={`${group.id}-title`} className="field-display">{group.title}</h2>
              <div className="mt-6 divide-y divide-[var(--field-line)] border-y border-[var(--field-line)]">
                {group.faqs.map((faq) => (
                  <details key={faq.question} className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                      <h3>{faq.question}</h3>
                      <ChevronDown size={20} aria-hidden="true" className="flex-none transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="pb-5">
                      <p className="text-base leading-7 text-[var(--field-muted)]">{faq.answer}</p>
                      {faq.link && (
                        <p className="mt-3 text-sm">
                          <Link href={faq.link.href} className="field-link">{faq.link.label} <ArrowRight size={15} aria-hidden="true" className="inline" /></Link>
                        </p>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}

          <section className="mt-14 border-t border-[var(--field-line)] pt-10" aria-labelledby="support-title">
            <h2 id="support-title" className="field-display">Still need help?</h2>
            <p className="mt-5 text-base leading-7">Contact the Tankua team and we&apos;ll get back to you.</p>
            <Link href="/contact" className="field-button mt-6">Contact support <ArrowRight size={18} aria-hidden="true" /></Link>
          </section>
        </div>
      </div>
    </main>
  );
}

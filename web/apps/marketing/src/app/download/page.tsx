import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AppDownloadLink } from "@/components/AppDownloadLink";
import { PLAY_STORE_URL } from "@/lib/app-stores";
import { SITE_URL } from "@/lib/seo";
import { TELEGRAM_MINI_APP_URL } from "@/lib/telegram";

const screenshots = [
  { src: "/images/app/tankua-app-01-home.webp", caption: "Browse destinations by type", alt: "Tankua app home screen with destination cards filtered by Nature, Religious, Historical and Cultural" },
  { src: "/images/app/tankua-app-02-place.webp", caption: "Read about a place before you go", alt: "Tankua app destination page with photos and details about the place" },
  { src: "/images/app/tankua-app-03-search.webp", caption: "Search places and cities", alt: "Tankua app search screen with results for places and cities in Ethiopia" },
  { src: "/images/app/tankua-app-04-map.webp", caption: "See destinations on a map", alt: "Tankua app map screen with destinations marked across Ethiopia" },
  { src: "/images/app/tankua-app-05-guides.webp", caption: "Read travel guides in the app", alt: "Tankua app screen listing Ethiopia travel guides" },
];

const options = [
  {
    name: "Android app",
    bestFor: "Android phones, if you'll use Tankua often",
    where: "Google Play",
    points: [
      "Install once and open it from your home screen",
      "Trip updates arrive as phone notifications",
      "Search, map, saved destinations and travel guides in one place",
    ],
    href: PLAY_STORE_URL,
    action: "Get it on Google Play",
  },
  {
    name: "Tankua in Telegram",
    bestFor: "iPhone, computers, or trying Tankua without installing anything",
    where: "Telegram, on any phone or computer",
    points: [
      "Nothing to install if you already use Telegram",
      "Works on iPhone, Android and Telegram Desktop",
      "Tour pages on tankua.co open the booking straight in Telegram",
    ],
    href: TELEGRAM_MINI_APP_URL,
    action: "Open in Telegram",
  },
];

const faqs: { question: string; answer: string; link?: { label: string; href: string } }[] = [
  {
    question: "Is there a Tankua app for iPhone?",
    answer:
      "Not yet. On iPhone and iPad, use Tankua inside Telegram. Install Telegram from the App Store, open the Tankua bot, and start the app from the chat. You can browse, book, pay and see your ticket there.",
  },
  {
    question: "How do I open Tankua in Telegram?",
    answer:
      "Open t.me/tankua_tma_bot on your phone or computer. Telegram opens the Tankua bot, and the app starts inside the chat. Your Telegram account signs you in, so there's no separate password.",
  },
  {
    question: "How do I pay for a trip?",
    answer:
      "Payment goes through Chapa checkout inside the app. For prices in birr, you can pay with telebirr, CBE Birr, a card or a bank transfer. Trips priced in US dollars use a dollar checkout.",
  },
  {
    question: "Where do I find my ticket?",
    answer:
      "Open the Trips tab once your payment is confirmed. Your booking has a QR ticket with the departure and pickup details. Show it to the driver at pickup.",
    link: { label: "How booking works, step by step", href: "/how-it-works" },
  },
  {
    question: "What is the Travel Passport?",
    answer:
      "Each completed, paid trip adds a card and a stamp to your Travel Passport in the app. Cards collect into routes and milestones, and at the end of the year you can print them as a yearbook.",
  },
  {
    question: "Can I book without the app?",
    answer:
      "You can browse every tour on tankua.co. To book, the tour page sends you to Tankua in Telegram, so you need Telegram or the Android app to pay and get a ticket.",
    link: { label: "Browse tours", href: "/tours" },
  },
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MobileApplication",
      name: "Tankua",
      operatingSystem: "Android",
      applicationCategory: "TravelApplication",
      url: PLAY_STORE_URL,
      description: "Find tours across Ethiopia, book seats with local providers, pay through Chapa and keep your QR ticket.",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "FAQPage",
      url: `${SITE_URL}/download`,
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

export default function DownloadPage() {
  return (
    <main className="field-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">Get the Tankua app</h1>
          <p className="mt-5 max-w-[56ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            Tankua is on Google Play for Android, and it runs inside Telegram on any phone or computer with nothing to install. On iPhone, use Telegram, because there&apos;s no App Store version yet. Both let you find tours across Ethiopia, book seats, pay and keep your QR ticket.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <AppDownloadLink className="field-button">
              Get it on Google Play <ArrowUpRight size={18} aria-hidden="true" />
            </AppDownloadLink>
            <a href={TELEGRAM_MINI_APP_URL} target="_blank" rel="noopener noreferrer" className="field-button field-button--light border border-[var(--field-line)]">
              Open in Telegram <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </header>

        <section className="py-10 sm:py-14" aria-labelledby="screens-heading">
          <h2 id="screens-heading" className="sr-only">Screens from the Tankua app</h2>
          <ul className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 lg:grid lg:grid-cols-5 lg:overflow-visible">
            {screenshots.map((shot) => (
              <li key={shot.src} className="w-[62vw] max-w-[15rem] flex-none snap-start lg:w-auto lg:max-w-none">
                <figure>
                  <div className="relative aspect-[9/16] overflow-hidden rounded-xl border border-[var(--field-line)] bg-[var(--field-wash)]">
                    <Image src={shot.src} alt={shot.alt} fill className="object-cover" sizes="(max-width: 1023px) 62vw, 240px" />
                  </div>
                  <figcaption className="mt-3 text-sm leading-6 text-[var(--field-muted)]">{shot.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-[var(--field-line)] py-10 sm:py-14" aria-labelledby="which-heading">
          <h2 id="which-heading" className="field-display">Should I use the Android app or Telegram?</h2>
          <p className="mt-4 max-w-[60ch] leading-7 text-[var(--field-muted)]">
            Use the Android app if you have an Android phone and plan to book more than once. Use Telegram on iPhone, on a computer, or if you&apos;d rather not install another app. Both show the same tours and departures.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {options.map((option) => (
              <article key={option.name} className="flex flex-col rounded-xl border border-[var(--field-line)] bg-white p-6 sm:p-8">
                <h3 className="field-display text-3xl">{option.name}</h3>
                <dl className="mt-5 grid gap-3 text-sm leading-6">
                  <div><dt className="font-semibold">Best for</dt><dd className="text-[var(--field-muted)]">{option.bestFor}</dd></div>
                  <div><dt className="font-semibold">Where to get it</dt><dd className="text-[var(--field-muted)]">{option.where}</dd></div>
                </dl>
                <ul className="mt-5 grid list-disc gap-2 pl-5 leading-7 text-[var(--field-muted)]">
                  {option.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
                <a href={option.href} target="_blank" rel="noopener noreferrer" className="field-link mt-auto pt-5">
                  {option.action} <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="border-t border-[var(--field-line)] pt-10 sm:pt-14" aria-labelledby="questions-heading">
          <h2 id="questions-heading" className="field-display">Questions about the app</h2>
          <div className="mt-8 grid gap-x-12 gap-y-9 md:grid-cols-2">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-xl font-semibold leading-7">{faq.question}</h3>
                <p className="mt-3 leading-7 text-[var(--field-muted)]">{faq.answer}</p>
                {faq.link ? (
                  <Link href={faq.link.href} className="field-link mt-1">
                    {faq.link.label} <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

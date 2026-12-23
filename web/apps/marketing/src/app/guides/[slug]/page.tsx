import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, MapPin } from "lucide-react";
import { formatDepartureDate } from "@/lib/departure-date";
import { getTours } from "@/lib/queries";
import { getGuide, getRelatedGuides, travelGuides } from "@/lib/travel-guides";
import { SITE_URL } from "@/lib/seo";

type Props = { params: { slug: string } };

export const revalidate = 300;

const sectionId = (heading: string) => heading.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function generateStaticParams() {
  // Generate guides with live inventory on their first request.
  return travelGuides.filter((guide) => !guide.showRelatedDepartures).map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const guide = getGuide(params.slug);
  if (!guide) return { title: "Guide Not Found", robots: { index: false, follow: false } };
  const path = `/guides/${guide.slug}`;
  // 1200x630 share card made by scripts/make-og-images.py; the build fails if one is missing.
  const image = { url: `/images/og/${guide.slug}.jpg`, width: 1200, height: 630, type: "image/jpeg", alt: guide.title };
  return {
    // Without the " | Tankua" suffix, which pushed long titles past what search results show.
    title: { absolute: guide.title },
    description: guide.description,
    alternates: { canonical: path },
    openGraph: { title: guide.title, description: guide.description, url: path, type: "article", publishedTime: guide.publishedAt, modifiedTime: guide.updatedAt, siteName: "Tankua", images: [image] },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description, images: [image] },
  };
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide(params.slug);
  if (!guide) notFound();
  const { imageCredit } = guide;
  const relatedDepartures = guide.showRelatedDepartures
    ? await getTours({ search: guide.relatedTourQuery, limit: 3, bookableOnly: true })
    : null;
  const tours = relatedDepartures?.tours ?? [];
  const showAllTours = relatedDepartures && !relatedDepartures.error && tours.length === 0;
  const catalogHref = showAllTours ? "/tours" : `/tours?q=${encodeURIComponent(guide.relatedTourQuery)}`;
  const canonicalUrl = `${SITE_URL}/guides/${guide.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", "@id": `${canonicalUrl}#article`, headline: guide.title, description: guide.description, datePublished: guide.publishedAt, dateModified: guide.updatedAt, image: [`${SITE_URL}/images/og/${guide.slug}.jpg`, `${SITE_URL}${guide.image}`], mainEntityOfPage: canonicalUrl, inLanguage: "en", isPartOf: { "@id": `${SITE_URL}/#website` }, author: { "@type": "Organization", name: "Tankua Travel Team", url: `${SITE_URL}/about` }, publisher: { "@id": `${SITE_URL}/#organization` }, articleSection: guide.category, about: { "@type": "Place", name: guide.location }, ...(guide.sources ? { citation: guide.sources.map((source) => source.url) } : {}) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Travel guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: canonicalUrl },
      ] },
    ],
  };

  return (
    <main className="field-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <article>
        <header className="field-wrap pb-10 pt-8 sm:pt-12 lg:pb-14">
          <div className="max-w-4xl">
            <Link href="/guides" className="field-link mb-4"><ArrowLeft size={17} aria-hidden="true" />All travel guides</Link>
            <h1 className="field-display field-display--detail">{guide.title}</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-[var(--field-muted)] sm:text-xl">{guide.description}</p>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 border-t border-[var(--field-line)] pt-5 text-sm text-[var(--field-muted)]">
              <span>By Tankua Travel Team</span><span className="flex items-center gap-2"><Clock size={16} aria-hidden="true" />{guide.readingMinutes} min read</span><span className="flex items-center gap-2"><MapPin size={16} aria-hidden="true" />{guide.location}</span><time dateTime={guide.updatedAt}>Updated {new Date(`${guide.updatedAt}T00:00:00Z`).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time>
            </div>
          </div>
        </header>

        <figure className="field-wrap">
          <div className="relative aspect-[9/7] overflow-hidden bg-[var(--field-wash)] sm:aspect-[2/1]">
            <Image src={guide.image} alt={guide.imageAlt} fill priority className="object-cover" sizes="(max-width: 1280px) 100vw, 1280px" />
          </div>
          {imageCredit && (
            <figcaption className="mt-2 text-sm text-[var(--field-muted)]">
              <a href={imageCredit.url} className="underline">{imageCredit.label}</a>
              {imageCredit.license && (
                <>
                  {" · "}
                  <a href={imageCredit.license.url} className="underline">{imageCredit.license.label}</a>
                </>
              )}
            </figcaption>
          )}
        </figure>

        <div className="field-wrap grid gap-12 py-10 sm:py-14 lg:grid-cols-[minmax(0,760px)_minmax(14rem,1fr)] lg:gap-20 lg:py-20">
          <div className="max-w-[72ch] text-[17px] leading-8">
            {guide.advisory && (
              <aside role="note" aria-labelledby="travel-advisory" className="mb-10 border-l-4 border-[var(--field-accent)] bg-[var(--field-wash)] p-6">
                <h2 id="travel-advisory" className="text-base font-semibold leading-6">
                  Travel advisory, checked {new Date(`${guide.advisory.checkedAt}T00:00:00Z`).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}
                </h2>
                <p className="mt-2 text-base leading-7">{guide.advisory.text}</p>
                {guide.advisory.links && (
                  <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm leading-6">
                    {guide.advisory.links.map(({ label, url }) => (
                      <li key={url}>
                        {url.startsWith("/") ? <Link href={url} className="field-link">{label}</Link> : <a href={url} className="field-link">{label}</a>}
                      </li>
                    ))}
                  </ul>
                )}
              </aside>
            )}
            <p className="text-xl font-medium leading-9">{guide.intro}</p>
            <nav aria-labelledby="on-this-page" className="mt-10 border-y border-[var(--field-line)] py-6">
              <h2 id="on-this-page" className="text-base font-semibold leading-6">On this page</h2>
              <ul className="mt-3 space-y-1 text-base leading-7">
                {guide.sections.map(({ heading }) => (
                  <li key={heading}><a href={`#${sectionId(heading)}`} className="underline decoration-[var(--field-line)] underline-offset-4 hover:decoration-current">{heading}</a></li>
                ))}
              </ul>
            </nav>
            {guide.sections.map((section) => (
              <section key={section.heading} id={sectionId(section.heading)} className="mt-12 scroll-mt-24">
                <h2 className="field-display">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-5">{paragraph}</p>)}
                {section.bullets && <ul className="mt-6 space-y-3 border border-[var(--field-line)] bg-[var(--field-wash)] p-6 pl-8">{section.bullets.map((bullet) => <li key={bullet} className="list-disc pl-1">{bullet}</li>)}</ul>}
                {section.links && (
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm leading-6">
                    {section.links.map(({ label, url }) => (
                      <li key={url}>
                        {url.startsWith("/") ? (
                          <Link href={url} className="field-link">{label}</Link>
                        ) : (
                          <a href={url} className="field-link">{label}</a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
            {guide.sources && (
              <section className="mt-14 border-t border-[var(--field-line)] pt-9" aria-labelledby="sources">
                <h2 id="sources" className="field-display">Sources</h2>
                <p className="mt-3 text-base leading-7 text-[var(--field-muted)]">Prices, opening hours and travel advice can change. We last checked these sources on {new Date(`${guide.updatedAt}T00:00:00Z`).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}.</p>
                <ul className="mt-5 space-y-3 text-base">
                  {guide.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} target="_blank" rel="noopener noreferrer" className="field-link">{source.label}</a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className="mt-14 border-t border-[var(--field-line)] pt-9" aria-labelledby="related-guides">
              <h2 id="related-guides" className="field-display">Read next</h2>
              <ul className="mt-5 divide-y divide-[var(--field-line)] border-y border-[var(--field-line)]">
                {getRelatedGuides(guide).map((related) => (
                  <li key={related.slug} className="py-4">
                    <Link href={`/guides/${related.slug}`} className="font-semibold hover:underline">{related.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          <aside className="h-fit border border-[var(--field-line)] bg-[var(--field-wash)] p-6 lg:sticky lg:top-24">
            <h2 className="text-xl font-semibold leading-tight">Tours in {guide.location}</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--field-muted)]">Compare options from local providers and review the itinerary before booking.</p>
            {tours.length > 0 && (
              <ul className="mt-4 divide-y divide-[var(--field-line)] border-y border-[var(--field-line)]">
                {tours.map((tour) => (
                  <li key={tour.id}>
                    <Link href={`/tours/${encodeURIComponent(tour.id)}`} className="block py-3 text-sm font-semibold hover:underline">
                      {tour.name}
                      {tour.departureDate && (
                        <time dateTime={tour.departureDate} className="mt-1 block font-normal text-[var(--field-muted)]">
                          {formatDepartureDate(tour.departureDate)}
                        </time>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href={catalogHref} className="field-button mt-5">
              {showAllTours ? "Browse all tours" : "Find related tours"}<ArrowRight size={17} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </article>
    </main>
  );
}

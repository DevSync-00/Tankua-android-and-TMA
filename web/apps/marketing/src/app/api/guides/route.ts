import { NextResponse } from "next/server";
import { travelGuides } from "@/lib/travel-guides";
import { SITE_URL } from "@/lib/seo";

// Guide list for the mobile app's Home screen. Built from the same data as /guides,
// so a new guide shows in the app as soon as the site deploys, with no app update.
export const dynamic = "force-static";

const absolute = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export function GET() {
  const guides = [...travelGuides]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map((guide) => ({
      slug: guide.slug,
      title: guide.title,
      description: guide.description,
      category: guide.category,
      readingMinutes: guide.readingMinutes,
      publishedAt: guide.publishedAt,
      image: absolute(guide.image),
      imageAlt: guide.imageAlt,
      url: `${SITE_URL}/guides/${guide.slug}`,
    }));

  return NextResponse.json(
    { guides },
    { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}

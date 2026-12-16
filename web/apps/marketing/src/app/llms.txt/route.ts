import { SITE_URL } from "@/lib/seo";
import { travelGuides } from "@/lib/travel-guides";
import { weekendPlans } from "@/lib/weekend-plans";

// Built from the same data as the sitemap, so new guides and outings appear here automatically.
export const dynamic = "force-static";

const plain = (text: string) => text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, ", ");

const link = (title: string, path: string, note?: string) => `- [${plain(title)}](${SITE_URL}${path})${note ? `: ${plain(note)}` : ""}`;

export function GET() {
  const guides = [...travelGuides].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const body = [
    "# Tankua",
    "",
    "> Tankua is a booking platform for tours in Ethiopia run by Ethiopian tour operators. Travelers find departures on tankua.co and book them in Tankua on Telegram or the Android app, paying through Chapa with telebirr, CBE Birr, a card or a bank transfer. Tankua also publishes free travel guides for Ethiopia and weekend outing plans for Addis Ababa.",
    "",
    "Key facts:",
    "",
    "- Booking happens in Tankua on Telegram (t.me/tankua_tma_bot) or the Android app on Google Play. There is no iPhone app; iPhone users book through Telegram.",
    "- Tankua adds a 5% service fee to the tour price. Checkout shows the fee and total before payment.",
    "- Paid bookings get a full refund if cancelled 48 hours or more before departure, 50% between 24 and 48 hours, and none in the last 24 hours. If the operator cancels, the refund is full.",
    "- Some departures can be reserved for free before the operator confirms them. Once confirmed, the traveler has 2 hours to pay.",
    "- Operators upload a trade license and a tour operator license, and Tankua reviews them before their tours go live.",
    "- Each travel guide shows the date it was last updated. Guides to places under current government travel warnings say so at the top.",
    "",
    "## Booking with Tankua",
    "",
    link("How booking works", "/how-it-works", "Steps, booking states, fees, payment window, changes, refunds and tickets"),
    link("FAQ", "/faq", "Booking, payment, refunds, tickets, the app and listing tours as an operator"),
    link("Tours", "/tours", "Current departures with dates, prices and operators"),
    link("Destinations", "/destinations", "Places in Ethiopia with tours on Tankua"),
    link("Get the app", "/download", "Android app on Google Play, or Tankua in Telegram on any device"),
    "",
    "## Travel guides",
    "",
    ...guides.map((guide) => link(guide.title, `/guides/${guide.slug}`, guide.description)),
    "",
    "## Weekend outings in Addis Ababa",
    "",
    link("Weekend planner", "/weekend", "Half-day, full-day and overnight plans in and around Addis Ababa"),
    link("This weekend", "/weekend/this-weekend", "Events and outings for the coming weekend"),
    ...weekendPlans.map((plan) => link(plan.title, `/weekend/outings/${plan.slug}`, plan.description)),
    "",
    "## Optional",
    "",
    link("For tour operators", "/providers", "How Ethiopian operators list tours and manage bookings"),
    link("About Tankua", "/about"),
    link("Contact", "/contact"),
    link("Terms of service", "/terms"),
    link("Privacy policy", "/privacy"),
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

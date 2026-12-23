type TourAdvisory = { checkedAt: string; text: string; links: { label: string; url: string }[] };

// Update the date and wording here when the UK advice for these regions changes.
const northernAdvisory = (region: string): TourAdvisory => ({
  checkedAt: "2026-12-23",
  text: `This trip goes to ${region} region. The UK government advises against all travel there. Your travel insurance may not cover you if you go against official advice, including for medical evacuation. Check your own government's advice, your policy and the flights before you pay for anything.`,
  links: [
    { label: "UK travel advice for Ethiopia", url: "https://www.gov.uk/foreign-travel-advice/ethiopia/warnings-and-insurance" },
    { label: "Tankua's holiday travel update", url: "/guides/genna-timkat-2027-holiday-travel" },
  ],
});

export function getTourAdvisory(region: string | null): TourAdvisory | null {
  const match = region?.match(/\b(amhara|tigray)\b/i)?.[1].toLowerCase();
  if (!match) return null;
  return northernAdvisory(match === "amhara" ? "Amhara" : "Tigray");
}

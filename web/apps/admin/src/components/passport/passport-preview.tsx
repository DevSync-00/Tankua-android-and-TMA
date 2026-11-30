"use client";

import { cardMarkup, stampMarkup } from "@/lib/passportArt";

export type PreviewDesign = {
  title: string;
  native_name?: string | null;
  motif: string;
  palette: string;
  edition: string;
  serial_number?: number;
  stamp_key?: string;
};

// The markup builders escape every text value, and the rest comes from the
// artwork module's own constants, so it is safe to inject.
export function CardPreview({ design, width = 200 }: { design: PreviewDesign; width?: number }) {
  const markup = cardMarkup({ ...design, serial_number: design.serial_number ?? 1, travelled_on: new Date().toISOString() }, { width });
  return <div aria-label={`${design.title} card preview`} role="img" dangerouslySetInnerHTML={{ __html: markup }} />;
}

export function StampPreview({ design, size = 110 }: { design: PreviewDesign; size?: number }) {
  const markup = stampMarkup({ ...design, stamp_key: design.stamp_key ?? design.title, first_visit: new Date().toISOString() }, { size });
  return <div aria-label={`${design.title} stamp preview`} role="img" dangerouslySetInnerHTML={{ __html: markup }} />;
}

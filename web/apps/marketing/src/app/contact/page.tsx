"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

const SUPPORT_EMAIL = "support@tankua.co";

const inputClass =
  "mt-2 w-full rounded-lg border border-[var(--field-line)] bg-white px-4 py-3 text-base text-[var(--field-ink)] outline-none focus-visible:border-[var(--field-ink)] focus-visible:ring-2 focus-visible:ring-[var(--field-ink)]/20";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", subject: "", message: "" });
  const [opened, setOpened] = useState(false);

  const mailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(`${form.message}\n\n${form.name}`)}`;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    window.location.href = mailto;
    setOpened(true);
  };

  return (
    <main className="field-page">
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">Contact Tankua</h1>
          <p className="mt-5 max-w-[60ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            Email <a href={`mailto:${SUPPORT_EMAIL}`} className="field-link">{SUPPORT_EMAIL}</a> for help with a booking, a refund or listing your tours. Include your booking details if you have them. Tankua is based in Bole, Addis Ababa.
          </p>
        </header>

        <div className="mx-auto grid max-w-[60rem] gap-12 pt-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section aria-labelledby="form-title">
            <h2 id="form-title" className="field-display">Write to us</h2>
            <p className="mt-4 text-base leading-7 text-[var(--field-muted)]">This form opens your email app with the message ready to send to {SUPPORT_EMAIL}.</p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="contact-name" className="text-sm font-semibold">Your name</label>
                <input id="contact-name" required autoComplete="name" className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label htmlFor="contact-subject" className="text-sm font-semibold">Subject</label>
                <input id="contact-subject" required placeholder="For example: change my pickup point" className={inputClass} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div>
                <label htmlFor="contact-message" className="text-sm font-semibold">Message</label>
                <textarea id="contact-message" required rows={6} className={`${inputClass} resize-y`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button type="submit" className="field-button">
                <Mail size={18} aria-hidden="true" /> Open in my email app
              </button>
              {opened && (
                <p role="status" className="text-sm leading-6 text-[var(--field-muted)]">
                  Your email app should now have the message ready. Press send there. If nothing opened, email <a href={`mailto:${SUPPORT_EMAIL}`} className="field-link">{SUPPORT_EMAIL}</a> directly.
                </p>
              )}
            </form>
          </section>

          <aside className="h-fit space-y-6 border-t border-[var(--field-line)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" aria-label="Other ways to get help">
            <div>
              <h2 className="text-lg font-semibold">Booking help</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--field-muted)]">You can cancel, change or release a booking yourself from the Trips tab in the app.</p>
              <Link href="/how-it-works" className="field-link mt-2 inline-flex items-center gap-1.5 text-sm">How booking works <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div>
              <h2 className="text-lg font-semibold">Common questions</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--field-muted)]">Payments, refunds, tickets and the app.</p>
              <Link href="/faq" className="field-link mt-2 inline-flex items-center gap-1.5 text-sm">Read the FAQ <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div>
              <h2 className="text-lg font-semibold">Tour operators</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--field-muted)]">Apply to list your tours, or sign in to the provider portal.</p>
              <Link href="/providers" className="field-link mt-2 inline-flex items-center gap-1.5 text-sm">Tankua for operators <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
            <div>
              <h2 className="text-lg font-semibold">Legal questions</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--field-muted)]"><a href="mailto:support@tankua.co" className="field-link">support@tankua.co</a></p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

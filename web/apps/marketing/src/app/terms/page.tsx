import Link from "next/link";

const updated = "December 16, 2026";

const refunds = [
  { when: "48 hours or more before departure", refund: "Full refund" },
  { when: "24 to 48 hours before departure", refund: "50% refund" },
  { when: "Less than 24 hours before departure", refund: "No refund" },
  { when: "The provider cancels the trip", refund: "Full refund" },
];

export default function TermsPage() {
  return (
    <main className="field-page">
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">Terms of service</h1>
          <p className="mt-5 max-w-[60ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            These terms cover booking tours through Tankua on the website, in Telegram and in the Android app: payments, cancellations and refunds, and what Tankua and tour providers are each responsible for.
          </p>
          <p className="mt-4 text-sm text-[var(--field-muted)]">Last updated {updated}</p>
        </header>

        <article className="legal-copy mx-auto max-w-[46rem]">
          <section>
            <h2>1. Acceptance of terms</h2>
            <p>By accessing and using Tankua, you accept and agree to be bound by these Terms of Service. If you do not agree, please do not use our services.</p>
          </section>

          <section>
            <h2>2. Use of the service</h2>
            <h3>Eligibility</h3>
            <p>You must be at least 18 years old to book tours. Travelers under 18 must be accompanied by an adult.</p>
            <h3>Account responsibility</h3>
            <p>You are responsible for keeping access to your account secure. In Telegram, your Telegram account signs you in to Tankua, so keep that account secure too.</p>
          </section>

          <section>
            <h2>3. Bookings and payments</h2>
            <ul>
              <li>All bookings are subject to availability.</li>
              <li>Prices are shown in Ethiopian birr (ETB) or US dollars (USD) and may change without notice.</li>
              <li>Tankua adds a 5% service fee to the tour price and any pickup supplement. Checkout shows the fee and the total before you pay.</li>
              <li>Payments are processed by Chapa. A booking is confirmed only when payment is complete.</li>
              <li>Some departures can be reserved before the provider confirms them. Once the provider confirms, you have 2 hours to pay. After that, the reservation can no longer be paid in the app.</li>
              <li>Refunds follow the cancellation policy in section 4.</li>
            </ul>
          </section>

          <section>
            <h2>4. Cancellations, changes and refunds</h2>
            <p>You can cancel a paid booking from the Trips tab in the app. The refund depends on how long before departure you cancel:</p>
            <div className="overflow-x-auto">
              <table>
                <caption className="sr-only">Refunds when a paid booking is cancelled</caption>
                <thead>
                  <tr>
                    <th scope="col">When the booking is cancelled</th>
                    <th scope="col">Refund</th>
                  </tr>
                </thead>
                <tbody>
                  {refunds.map((row) => (
                    <tr key={row.when}>
                      <td>{row.when}</td>
                      <td>{row.refund}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>Unpaid reservations can be released at any time at no cost.</p>
            <p>Paid bookings can be moved to another departure up to 48 hours before departure. If the new booking costs more, you pay the difference. If it costs less, the difference is refunded using the table above.</p>
            <p>For help with a refund, <Link href="/contact">contact support</Link>.</p>
          </section>

          <section>
            <h2>5. Provider services</h2>
            <p>Tankua is a platform connecting travelers with tour providers. Providers operate the tours. We are not responsible for:</p>
            <ul>
              <li>Provider service quality or safety</li>
              <li>Delays or cancellations by providers</li>
              <li>Accidents or incidents during tours</li>
              <li>Disputes between users and providers</li>
            </ul>
          </section>

          <section>
            <h2>6. User conduct</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Use the service for illegal purposes</li>
              <li>Impersonate others or provide false information</li>
              <li>Interfere with the service&apos;s operation</li>
              <li>Harass or harm other users or providers</li>
            </ul>
          </section>

          <section>
            <h2>7. Limitation of liability</h2>
            <p>Tankua is not liable for any indirect, incidental, or consequential damages arising from your use of the service.</p>
          </section>

          <section>
            <h2>8. Contact</h2>
            <p>For questions about these terms, email <a href="mailto:support@tankua.co">support@tankua.co</a>. How we handle personal information is covered in the <Link href="/privacy">privacy policy</Link>.</p>
          </section>
        </article>
      </div>
    </main>
  );
}

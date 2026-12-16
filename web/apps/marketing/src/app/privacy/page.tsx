import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({ title: "Privacy Policy", description: "How Tankua collects, uses, shares and protects information across its website, Android app and Telegram Mini App, and how to access or delete your data.", path: "/privacy" });

const sections = [
  {
    title: "1. Who this policy applies to",
    content: (
      <p>
        This policy applies when you use Tankua&apos;s website, mobile applications,
        Telegram Mini App, booking services, customer support, or other services
        that link to this page (together, the &quot;Services&quot;).
      </p>
    ),
  },
  {
    title: "2. Information we collect",
    content: (
      <>
        <p>Depending on how you use the Services, we may collect:</p>
        <ul>
          <li><strong>Account details:</strong> name, phone number, email address, profile photo, and account preferences.</li>
          <li><strong>Telegram details:</strong> Telegram user ID, username, display name, language, profile photo, and signed authentication data provided when you open our Mini App.</li>
          <li><strong>Booking details:</strong> destinations, dates, pickup points, passenger names and ages, booking status, tickets, and booking history.</li>
          <li><strong>Payment details:</strong> transaction identifiers, amounts, currency, and payment status. Payment card and mobile-money credentials are processed by our payment providers and are not stored by Tankua.</li>
          <li><strong>Location information:</strong> location you provide or permit us to access for pickup points, maps, nearby destinations, and navigation.</li>
          <li><strong>Support and feedback:</strong> messages, trip suggestions, complaints, reviews, and other communications.</li>
          <li><strong>Technical information:</strong> IP address, browser or device type, app version, language, timestamps, diagnostic logs, and security events.</li>
        </ul>
      </>
    ),
  },
  {
    title: "3. How we use information",
    content: (
      <ul>
        <li>Create and secure your account and authenticate Telegram sessions.</li>
        <li>Show destinations and trips, process bookings, and issue QR tickets.</li>
        <li>Share necessary booking details with the travel provider fulfilling your trip.</li>
        <li>Process payments, refunds, rewards, and promotions.</li>
        <li>Send booking, payment, departure, safety, and customer-support updates.</li>
        <li>Personalize and improve the Services and troubleshoot technical problems.</li>
        <li>Prevent fraud, abuse, unauthorized access, and other harmful activity.</li>
        <li>Meet legal, accounting, tax, and regulatory requirements.</li>
      </ul>
    ),
  },
  {
    title: "4. When we share information",
    content: (
      <>
        <p>We do not sell your personal information. We may share it with:</p>
        <ul>
          <li><strong>Travel providers</strong> when needed to operate and confirm your booked trip.</li>
          <li><strong>Payment processors</strong> to complete payments, refunds, and fraud checks.</li>
          <li><strong>Technology vendors</strong> that provide hosting, databases, maps, analytics, messaging, and customer support on our behalf.</li>
          <li><strong>Authorities or other parties</strong> when required by law, necessary to protect rights and safety, or involved in a business reorganization.</li>
        </ul>
        <p>These recipients receive only the information reasonably needed for their role.</p>
      </>
    ),
  },
  {
    title: "5. Telegram and third-party services",
    content: (
      <p>
        The Telegram Mini App runs inside Telegram. Telegram independently processes
        information under its own privacy policy. The Services may also link to maps,
        payment providers, travel providers, and other third parties. Their handling of
        information is governed by their own policies, not this policy.
      </p>
    ),
  },
  {
    title: "6. Data retention and security",
    content: (
      <>
        <p>
          We keep information only as long as needed to provide the Services, maintain
          business and financial records, resolve disputes, prevent fraud, and meet legal
          obligations. Retention periods vary by the type of information and applicable law.
        </p>
        <p>
          We use reasonable administrative, technical, and organizational safeguards.
          However, no online service can guarantee absolute security.
        </p>
      </>
    ),
  },
  {
    title: "7. Your choices and rights",
    content: (
      <>
        <p>Subject to applicable law, you may ask us to:</p>
        <ul>
          <li>Provide access to or a copy of your personal information.</li>
          <li>Correct inaccurate or incomplete information.</li>
          <li>Delete your account and associated personal information.</li>
          <li>Object to or restrict certain processing.</li>
          <li>Withdraw consent or opt out of promotional messages.</li>
        </ul>
        <p>
          You can edit profile information and request account deletion from the Tankua
          app. You may also contact us using the address below. We may retain limited
          records when required by law or necessary for security and dispute resolution.
        </p>
      </>
    ),
  },
  {
    title: "8. Children",
    content: (
      <p>
        Tankua is not intended for children to create independent accounts or make
        bookings without a parent or legal guardian. Passenger information for a minor
        must be provided by an authorized adult. Contact us if you believe a child has
        submitted information without appropriate permission.
      </p>
    ),
  },
  {
    title: "9. International processing",
    content: (
      <p>
        Our service providers may process information in countries other than the one
        where you live. Where required, we use appropriate safeguards for those transfers.
      </p>
    ),
  },
  {
    title: "10. Changes to this policy",
    content: (
      <p>
        We may update this policy as our Services or legal obligations change. We will
        post the revised policy here and update the effective date. We may provide an
        additional notice when a change materially affects your rights.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="field-page">
      <div className="field-wrap py-12 sm:py-16 lg:py-20">
        <header className="border-b border-[var(--field-line)] pb-9 sm:pb-12">
          <h1 className="field-display">Privacy policy</h1>
          <p className="mt-5 max-w-[60ch] text-base leading-7 text-[var(--field-muted)] sm:text-lg sm:leading-8">
            This policy explains what information Tankua handles, why we use it, and the choices available to you. We use information to operate bookings and protect your account. We do not sell personal information.
          </p>
          <p className="mt-4 text-sm text-[var(--field-muted)]">Effective September 8, 2026</p>
        </header>

        <article className="legal-copy mx-auto max-w-[46rem]">
          <section>
            <h2>Introduction</h2>
            <p>
              Tankua (&quot;Tankua,&quot; &quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) provides a travel marketplace that helps people discover Ethiopian destinations and book trips with travel providers. We respect your privacy and aim to handle personal information responsibly and transparently.
            </p>
          </section>
          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.content}
            </section>
          ))}
          <section>
            <h2>11. Contact us</h2>
            <p>
              For privacy questions or requests, email us at <a href="mailto:support@tankua.et">support@tankua.et</a>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}

'use client';

import { useEffect, useState } from 'react';
import { buildAnnualPassportHtml } from '../passport/annualHtml';

const TOOLBAR = `<style>
.tk-print-bar { position: fixed; left: 0; right: 0; bottom: 0; display: flex; justify-content: center; padding: 14px; background: rgba(15,34,56,0.94); z-index: 10; }
.tk-print-bar button { font: 700 15px 'Manrope', Arial, sans-serif; padding: 13px 22px; border-radius: 14px; border: 0; background: #ffb800; color: #0a1a2f; }
@media print { .tk-print-bar { display: none; } }
@media screen { body { padding-bottom: 80px; } .page { margin: 0 auto 16px; box-shadow: 0 6px 24px rgba(0,0,0,0.18); } }
</style><div class="tk-print-bar"><button id="tk-print" type="button">Print or save as PDF</button></div>`;

// Opened from the Mini App in the phone's browser with a signed, short-lived
// link. Builds the annual passport from the same shared module the mobile app
// prints with, then replaces this page with it.
export default function PassportPrintPage() {
  const [message, setMessage] = useState('Preparing your passport…');

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');
    if (!token) {
      setMessage('This link is incomplete. Open your passport from Tankua again.');
      return;
    }
    fetch(`/api/passport/print-data?token=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || 'Your passport could not be loaded.');
        const html = buildAnnualPassportHtml(data.passport, data.year);
        if (!html) throw new Error(`There are no trips in ${data.year} to print yet.`);
        document.open();
        document.write(html.replace('</body>', `${TOOLBAR}</body>`));
        document.close();
        document.getElementById('tk-print')?.addEventListener('click', () => window.print());
      })
      .catch((error) => setMessage(error.message));
  }, []);

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f7f0df', color: '#2b2418', textAlign: 'center' }}>
      <p role="status">{message}</p>
    </main>
  );
}

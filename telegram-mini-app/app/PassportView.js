'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Printer, RotateCcw, X } from 'lucide-react';
import { cardMarkup, editionFor, emblemMarkup, guillochePaths, mapMarkup, motifMarkup, stampMarkup } from './passport/art';
import {
  cardDateRange, formatDay, formatSerial, nextGoal, normalizePassport, passportTimeline, passportYears,
} from './passport/model';

// Every SVG below comes from the shared passport art module, which escapes
// all text it is given; the rest is its own constants.
const Svg = ({ markup, className, label }) => (
  <span className={className} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
    dangerouslySetInnerHTML={{ __html: markup }} />
);

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function PassportBanner({ onOpen }) {
  return (
    <button className="passport-banner" onClick={onOpen} aria-label="Open your travel passport">
      <Svg markup={emblemMarkup(52)} className="passport-banner-emblem" />
      <span className="passport-banner-text">
        <small>TRAVEL PASSPORT</small>
        <b>Your cards & stamps</b>
        <em>A card for every trip you complete</em>
      </span>
      <ChevronRight size={18} />
    </button>
  );
}

function Guilloche({ className }) {
  const lines = useMemo(() => guillochePaths(300, 80, { lines: 14, waves: 4, amplitude: 0.2 }), []);
  return (
    <svg className={className} viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true">
      {lines.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

function CardModal({ card, close }) {
  const [flipped, setFlipped] = useState(false);
  const rows = [
    ['Travelled', cardDateRange(card) || '—'],
    ['Place', [card.destination_name, card.city].filter(Boolean).join(', ') || card.title],
    ['Region', card.region || '—'],
    ['With', card.provider_name || '—'],
    ['Card', `${formatSerial(card.serial_number)} · ${editionFor(card.edition).label}`],
    ['Issued', formatDay(card.issued_at) || '—'],
  ];
  return (
    <div className="passport-modal" role="dialog" aria-modal="true" aria-label={`${card.title} card`}>
      <button className="passport-modal-close" onClick={close} aria-label="Close"><X size={20} /></button>
      <button className={`passport-flip ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? 'Show the front of the card' : 'Turn the card over'}>
        <span className="passport-flip-inner">
          <Svg markup={cardMarkup(card, { width: 300 })} className="passport-flip-front" label={`${card.title} card`} />
          <span className="passport-flip-back">
            <small>TANKUA TRAVEL PASSPORT</small>
            <b>{card.title}</b>
            <span className="passport-rule" />
            {rows.map(([label, value]) => <span key={label} className="passport-back-row"><i>{label}</i><span>{value}</span></span>)}
            <em>{card.verification === 'attendance_verified'
              ? 'Attendance verified by your trip provider.'
              : 'Issued when your provider completed the trip and your paid booking was closed.'}</em>
          </span>
        </span>
      </button>
      <p className="passport-modal-hint"><RotateCcw size={13} /> Tap the card to turn it over</p>
    </div>
  );
}

export default function PassportView({ api, back, notify }) {
  const [raw, setRaw] = useState(null);
  const [error, setError] = useState('');
  const [opened, setOpened] = useState(false);
  const [card, setCard] = useState(null);
  const [linking, setLinking] = useState(false);
  const [year, setYear] = useState(null);

  const load = () => {
    setError('');
    api('/api/passport').then((data) => setRaw(data.passport)).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const passport = useMemo(() => normalizePassport(raw), [raw]);
  const years = useMemo(() => passportYears(passport), [passport]);
  const timeline = useMemo(() => passportTimeline(passport), [passport]);
  const goal = nextGoal(passport);
  const hasCards = passport.cards.length > 0;
  const printYear = year || years[0];
  const latest = [...passport.stamps].sort((a, b) => Date.parse(b.latest_visit) - Date.parse(a.latest_visit))[0];

  const openPrintable = async () => {
    setLinking(true);
    try {
      const { url } = await api('/api/passport/print-link', { method: 'POST', body: JSON.stringify({ year: printYear }) });
      const tg = window.Telegram?.WebApp;
      if (tg?.openLink) tg.openLink(url);
      else window.open(url, '_blank', 'noopener');
    } catch (e) {
      notify(e.message);
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="flow-page passport-page">
      <header className="simple-head passport-head">
        <button onClick={back} aria-label="Go back"><ArrowLeft /></button>
        <h1>Travel passport</h1>
        <span />
      </header>
      <div className="flow-body passport-body">
        {!raw && !error ? <div className="passport-loading" role="status">Opening your passport…</div> : null}
        {error && !raw ? (
          <div className="passport-empty">
            <h2>Your passport could not be opened</h2>
            <p>{error}</p>
            <button className="continue" onClick={load}>Try again</button>
          </div>
        ) : null}

        {raw ? (
          <>
            <div className="passport-book">
              <div className="passport-holder">
                <Guilloche className="passport-guilloche" />
                <small className="passport-eyebrow">HOLDER</small>
                <h2>{passport.holder?.name || 'Tankua traveller'}</h2>
                <div className="passport-fields">
                  <div><small>PASSPORT NO.</small><b>{passport.holder?.passport_number || '—'}</b></div>
                  <div><small>TRAVELLING SINCE</small><b>{formatDay(passport.holder?.member_since) || '—'}</b></div>
                </div>
                <div className="passport-stats">
                  {[['Trips', passport.stats.trips], ['Places', passport.stats.places], ['Regions', passport.stats.regions], ['Days', passport.stats.days_travelled]].map(([label, value]) => (
                    <div key={label}><b>{value}</b><small>{label.toUpperCase()}</small></div>
                  ))}
                </div>
              </div>
              <button className={`passport-cover ${opened ? 'open' : ''}`} onClick={() => setOpened(true)} aria-label="Open your travel passport" tabIndex={opened ? -1 : 0}>
                <Guilloche className="passport-cover-guilloche" />
                <Svg markup={emblemMarkup(108)} />
                <b className="passport-cover-brand">TANKUA</b>
                <span className="passport-cover-kind">Travel Passport</span>
                <span className="passport-cover-native">የጉዞ ፓስፖርት</span>
                <span className="passport-cover-hint">Tap to open</span>
              </button>
            </div>

            {!hasCards ? (
              <div className="passport-empty">
                <h2>Your first stamp is waiting</h2>
                <p>Every trip you complete with Tankua adds a collectible card and a stamp to this passport. A card is added once your provider marks the trip completed and your paid booking is closed.</p>
              </div>
            ) : null}

            {goal ? (
              <div className="passport-goal">
                <div><small>NEXT MILESTONE</small><b>{goal.title}</b><span>{goal.description}</span></div>
                <strong>{goal.progress}/{goal.goal}</strong>
                <i><span style={{ width: `${Math.round((goal.progress / goal.goal) * 100)}%` }} /></i>
              </div>
            ) : null}

            {hasCards ? (
              <section className="passport-section">
                <small className="passport-eyebrow">COLLECTION</small>
                <h2>{plural(passport.cards.length, 'card')}</h2>
                <div className="passport-cards">
                  {passport.cards.map((c) => (
                    <button key={c.id} onClick={() => setCard(c)} aria-label={`${c.title} card, ${cardDateRange(c)}`}>
                      <Svg markup={cardMarkup(c, { width: 180 })} />
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {hasCards ? (
              <section className="passport-section">
                <small className="passport-eyebrow">VISAS & ENTRIES</small>
                <h2>Stamps</h2>
                <div className="passport-stamps">
                  {passport.stamps.map((s) => (
                    <figure key={s.stamp_key}>
                      <Svg markup={stampMarkup(s, { size: 120 })} label={`${s.title} stamp`} />
                      <figcaption>{s.visits > 1 ? `${s.visits} visits` : formatDay(s.first_visit)}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            {hasCards ? (
              <section className="passport-section">
                <small className="passport-eyebrow">WHERE YOU HAVE BEEN</small>
                <h2>Your Ethiopia</h2>
                <div className="passport-map">
                  <Svg markup={mapMarkup(passport.stamps, { width: 320 })} label={`Map of Ethiopia with ${plural(passport.stamps.length, 'stamped place')}`} />
                  {latest ? <p>Latest stamp: {latest.title}</p> : null}
                </div>
              </section>
            ) : null}

            {passport.collections.length ? (
              <section className="passport-section">
                <small className="passport-eyebrow">COLLECTIONS</small>
                <h2>Routes to complete</h2>
                {passport.collections.map((col) => (
                  <div key={col.slug} className="passport-collection">
                    <div className="passport-collection-head"><b>{col.title}</b><span>{col.collected} of {col.total}</span></div>
                    {col.description ? <p>{col.description}</p> : null}
                    <div className="passport-minis">
                      {col.places.map((p) => (
                        <figure key={p.place_key} className={p.collected ? '' : 'locked'}>
                          <Svg markup={cardMarkup({ ...p, id: p.place_key }, { width: 74 })} label={`${p.title}, ${p.collected ? 'collected' : 'not collected yet'}`} />
                          <figcaption>{p.title}</figcaption>
                        </figure>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ) : null}

            {passport.achievements.length ? (
              <section className="passport-section">
                <small className="passport-eyebrow">MILESTONES</small>
                <h2>Achievements</h2>
                <div className="passport-badges">
                  {passport.achievements.map((a) => (
                    <figure key={a.slug} className={a.earned ? 'earned' : ''}>
                      <span className="passport-badge-disc">
                        <Svg markup={motifMarkup(a.motif, a.earned ? 'gold' : 'mist', { size: 40 })} />
                        {!a.earned ? <i style={{ '--share': `${Math.round((a.progress / a.goal) * 100)}%` }} /> : null}
                      </span>
                      <b>{a.title}</b>
                      <small>{a.earned ? formatDay(a.earned_at) : `${a.progress} of ${a.goal}`}</small>
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            {timeline.length ? (
              <section className="passport-section">
                <small className="passport-eyebrow">JOURNEY LOG</small>
                <h2>Timeline</h2>
                {timeline.map((y) => (
                  <div key={y.year} className="passport-year">
                    <b className="passport-year-label">{y.year}</b>
                    {y.months.map((m) => (
                      <div key={m.month} className="passport-month">
                        <small>{m.label.toUpperCase()}</small>
                        {m.cards.map((c) => (
                          <button key={c.id} onClick={() => setCard(c)}>
                            <span><b>{c.title}</b><em>{[cardDateRange(c), c.region].filter(Boolean).join(' · ')}</em></span>
                            <ChevronRight size={15} />
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </section>
            ) : null}

            {hasCards ? (
              <section className="passport-annual">
                <Svg markup={emblemMarkup(56)} />
                <div>
                  <small>ANNUAL PASSPORT</small>
                  <b>Your {printYear} yearbook</b>
                  <span>Opens in your browser, ready to print or save as PDF.</span>
                </div>
                {years.length > 1 ? (
                  <div className="passport-years" role="group" aria-label="Year">
                    {years.map((y) => <button key={y} className={y === printYear ? 'active' : ''} onClick={() => setYear(y)}>{y}</button>)}
                  </div>
                ) : null}
                <button className="continue" disabled={linking} onClick={openPrintable}>
                  {linking ? 'Opening…' : <><Printer size={17} /> Open printable passport</>}
                </button>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
      {card ? <CardModal card={card} close={() => setCard(null)} /> : null}
    </div>
  );
}


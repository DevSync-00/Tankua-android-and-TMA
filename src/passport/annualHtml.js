// The annual passport: a print-ready A4 yearbook of one year's travel, built
// as HTML for expo-print (mobile) or a browser's print dialog.
import {
  COVER, PAPER, cardMarkup, emblemMarkup, guillochePaths, mapMarkup, motifMarkup, stampMarkup,
} from './art.js';
import { annualPassport, cardDateRange, formatDay, formatSerial, tripDays } from './model.js';

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function guilloche(width, height, color, opacity) {
  return `<svg class="guilloche" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${
    guillochePaths(width, height, { lines: 18, waves: 4, amplitude: 0.18 })
      .map((d) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="0.5" opacity="${opacity}"/>`).join('')
  }</svg>`;
}

const emblem = (size, color) => emblemMarkup(size, color);

const STYLE = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: ${PAPER.page}; }
body { font-family: 'DM Sans', 'Helvetica Neue', Arial, sans-serif; color: ${PAPER.ink}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; break-after: page; padding: 18mm 16mm; background: ${PAPER.page}; }
.page:last-child { page-break-after: auto; break-after: auto; }
.paper { background: radial-gradient(circle at 20% 15%, #fbf6e9 0, ${PAPER.page} 45%, ${PAPER.pageDeep} 100%); }
.guilloche { position: absolute; left: 0; width: 100%; pointer-events: none; }
.serif { font-family: 'Fraunces', 'Georgia', serif; }
.ethiopic { font-family: 'Noto Sans Ethiopic', 'Abyssinica SIL', 'Kefa', sans-serif; }
.eyebrow { font-family: 'Manrope', Arial, sans-serif; font-weight: 800; font-size: 8.5pt; letter-spacing: 2.4pt; text-transform: uppercase; color: ${PAPER.muted}; }
.folio { position: absolute; bottom: 10mm; left: 16mm; right: 16mm; display: flex; justify-content: space-between; font-family: 'Manrope', Arial, sans-serif; font-size: 7.5pt; letter-spacing: 1.6pt; color: ${PAPER.muted}; text-transform: uppercase; }
h2.title { font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: 28pt; line-height: 1.1; margin: 3mm 0 8mm; min-height: 1px; }
h2.title:empty { margin: 0 0 4mm; }
.rule { height: 1px; background: ${PAPER.line}; margin: 6mm 0; }

.cover { background: radial-gradient(circle at 30% 20%, #1b3556 0, ${COVER.leather} 55%, ${COVER.leatherDeep} 100%); color: ${COVER.gold}; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.cover .frame { position: absolute; inset: 10mm; border: 1.2pt solid ${COVER.goldSoft}; border-radius: 4mm; }
.cover .frame.inner { inset: 12.5mm; border-width: 0.5pt; }
.cover .brand { font-family: 'Manrope', Arial, sans-serif; font-weight: 800; font-size: 13pt; letter-spacing: 9pt; margin-top: 12mm; }
.cover .kind { font-family: 'Fraunces', Georgia, serif; font-size: 30pt; font-weight: 500; margin-top: 4mm; letter-spacing: 1pt; }
.cover .native { font-size: 15pt; margin-top: 3mm; opacity: 0.9; }
.cover .year { font-family: 'Fraunces', Georgia, serif; font-size: 64pt; font-weight: 300; margin-top: 18mm; letter-spacing: 6pt; }
.cover .holder { position: absolute; bottom: 24mm; left: 0; right: 0; font-family: 'Manrope', Arial, sans-serif; font-size: 9pt; letter-spacing: 3pt; text-transform: uppercase; opacity: 0.85; }

.holder-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm 10mm; margin-top: 4mm; }
.field .label { font-family: 'Manrope', Arial, sans-serif; font-size: 7pt; letter-spacing: 1.8pt; text-transform: uppercase; color: ${PAPER.muted}; }
.field .value { font-family: 'Fraunces', Georgia, serif; font-size: 15pt; margin-top: 1mm; }
.stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3mm; margin: 8mm 0; }
.stat { border: 0.6pt solid ${PAPER.line}; border-radius: 3mm; padding: 4mm 3mm; text-align: center; background: rgba(255,255,255,0.35); }
.stat .n { font-family: 'Fraunces', Georgia, serif; font-size: 24pt; line-height: 1; }
.stat .l { font-family: 'Manrope', Arial, sans-serif; font-size: 7pt; letter-spacing: 1.2pt; text-transform: uppercase; color: ${PAPER.muted}; margin-top: 2mm; }
.map { display: flex; justify-content: center; margin-top: 4mm; }

.stamps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm 4mm; margin-top: 2mm; }
.stamp { text-align: center; }
.stamp .caption { font-family: 'Manrope', Arial, sans-serif; font-size: 7.5pt; letter-spacing: 0.8pt; color: ${PAPER.muted}; margin-top: 1mm; }
.stamp .new { color: #a3402a; font-weight: 800; letter-spacing: 1.4pt; }

.cards { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm 10mm; margin-top: 0; }
.card { text-align: center; }
.card svg { width: 60mm; height: auto; filter: drop-shadow(0 2mm 2.5mm rgba(43,36,24,0.22)); }
.card .name { font-family: 'Fraunces', Georgia, serif; font-size: 12.5pt; margin-top: 3mm; }
.card .meta { font-size: 8pt; color: ${PAPER.muted}; margin-top: 1mm; line-height: 1.45; }

table.log { width: 100%; border-collapse: collapse; font-size: 9pt; }
table.log th { font-family: 'Manrope', Arial, sans-serif; font-size: 7pt; letter-spacing: 1.4pt; text-transform: uppercase; color: ${PAPER.muted}; text-align: left; padding: 0 2mm 3mm; border-bottom: 0.8pt solid ${PAPER.ink}; }
table.log td { padding: 3mm 2mm; border-bottom: 0.5pt solid ${PAPER.line}; vertical-align: top; }
table.log td.place { font-family: 'Fraunces', Georgia, serif; font-size: 11pt; }
table.log td.num { text-align: right; white-space: nowrap; }

.badges { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm 8mm; }
.badge { display: flex; gap: 4mm; align-items: center; }
.badge .disc { width: 18mm; height: 18mm; border-radius: 50%; background: ${COVER.leather}; display: flex; align-items: center; justify-content: center; border: 1pt solid ${COVER.goldSoft}; flex-shrink: 0; }
.badge .t { font-family: 'Fraunces', Georgia, serif; font-size: 12pt; }
.badge .d { font-size: 8pt; color: ${PAPER.muted}; margin-top: 0.5mm; }
.collection { margin-top: 4mm; }
.collection .row { display: flex; justify-content: space-between; font-size: 9.5pt; }
.bar { height: 2mm; border-radius: 1mm; background: ${PAPER.line}; margin-top: 1.5mm; overflow: hidden; }
.bar span { display: block; height: 100%; background: ${COVER.goldSoft}; }
.empty { font-size: 10pt; color: ${PAPER.muted}; font-style: italic; }

.back { background: radial-gradient(circle at 70% 80%, #1b3556 0, ${COVER.leather} 55%, ${COVER.leatherDeep} 100%); color: ${COVER.gold}; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.back .line { font-family: 'Fraunces', Georgia, serif; font-size: 22pt; font-weight: 400; margin-top: 10mm; }
.back .site { font-family: 'Manrope', Arial, sans-serif; font-size: 9pt; letter-spacing: 3pt; margin-top: 6mm; text-transform: uppercase; opacity: 0.8; }
`;

const FONTS = 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Manrope:wght@600;700;800&family=Noto+Sans+Ethiopic:wght@400;600&display=swap';

function folio(year, label, page) {
  return `<div class="folio"><span>Tankua Travel Passport · ${year}</span><span>${esc(label)}</span><span>${page}</span></div>`;
}

export function buildAnnualPassportHtml(passport, year) {
  const annual = annualPassport(passport, year);
  if (!annual) return null;
  const name = annual.holder?.name || 'Tankua traveller';
  const number = annual.holder?.passport_number || '';
  let page = 1;
  const pages = [];

  pages.push(`<section class="page cover">
<div class="frame"></div><div class="frame inner"></div>
${guilloche(600, 300, COVER.goldSoft, 0.35).replace('class="guilloche"', 'class="guilloche" style="top: 34%; height: 32%;"')}
${emblem(150, COVER.gold)}
<div class="brand">TANKUA</div>
<div class="kind">Travel Passport</div>
<div class="native ethiopic">የጉዞ ፓስፖርት</div>
<div class="year">${year}</div>
<div class="holder">${esc(name)}</div>
</section>`);

  page += 1;
  pages.push(`<section class="page paper">
${guilloche(600, 200, PAPER.line, 0.9).replace('class="guilloche"', 'class="guilloche" style="top: 0; height: 60mm;"')}
<div style="position: relative;">
<div class="eyebrow">Holder</div>
<h2 class="title">${esc(name)}</h2>
<div class="holder-grid">
  <div class="field"><div class="label">Passport no.</div><div class="value">${esc(number)}</div></div>
  <div class="field"><div class="label">Year</div><div class="value">${year}</div></div>
  <div class="field"><div class="label">Travelling with Tankua since</div><div class="value">${esc(formatDay(annual.holder?.member_since) || '—')}</div></div>
  <div class="field"><div class="label">Issued</div><div class="value">${esc(formatDay(new Date().toISOString()))}</div></div>
</div>
<div class="stats">
  <div class="stat"><div class="n">${annual.stats.trips}</div><div class="l">${annual.stats.trips === 1 ? 'Trip' : 'Trips'}</div></div>
  <div class="stat"><div class="n">${annual.stats.places}</div><div class="l">${annual.stats.places === 1 ? 'Place' : 'Places'}</div></div>
  <div class="stat"><div class="n">${annual.stats.newPlaces}</div><div class="l">New</div></div>
  <div class="stat"><div class="n">${annual.stats.regions}</div><div class="l">${annual.stats.regions === 1 ? 'Region' : 'Regions'}</div></div>
  <div class="stat"><div class="n">${annual.stats.days}</div><div class="l">${annual.stats.days === 1 ? 'Day' : 'Days'}</div></div>
</div>
<div class="eyebrow">Where ${year} took you</div>
<div class="map">${mapMarkup(annual.stamps, { width: 560, land: '#efe5cc', line: '#b8a77d' }).replace(/width="560" height="[^"]+"/, 'style="width: 150mm; height: auto;"')}</div>
</div>
${folio(year, 'Holder', page)}
</section>`);

  chunk(annual.stamps, 12).forEach((stamps, i) => {
    page += 1;
    pages.push(`<section class="page paper stamps-page">
<div class="eyebrow">Stamps${i ? ' · continued' : ''}</div>
<h2 class="title">${i ? '' : `${plural(annual.stamps.length, 'place')} stamped`}</h2>
<div class="stamps">${stamps.map((s) => `<div class="stamp">${stampMarkup(s, { size: 150 }).replace('width="150" height="150"', 'style="width: 50mm; height: 50mm;"')}
<div class="caption">${s.isNew ? '<span class="new">FIRST VISIT</span> · ' : ''}${plural(s.visitsThisYear, 'visit')} in ${year}</div></div>`).join('')}</div>
${folio(year, 'Stamps', page)}
</section>`);
  });

  chunk(annual.cards, 4).forEach((cards, i) => {
    page += 1;
    pages.push(`<section class="page paper cards-page">
<div class="eyebrow">Collected cards${i ? ' · continued' : ''}</div>
<h2 class="title">${i ? '' : plural(annual.cards.length, 'card')}</h2>
<div class="cards">${cards.map((c) => `<div class="card">${cardMarkup(c, { width: 300 })}
<div class="name">${esc(c.title)}</div>
<div class="meta">${esc([cardDateRange(c), formatSerial(c.serial_number)].filter(Boolean).join(' · '))}<br/>${esc([c.region, c.provider_name ? `with ${c.provider_name}` : null].filter(Boolean).join(' · '))}</div></div>`).join('')}</div>
${folio(year, 'Cards', page)}
</section>`);
  });

  chunk(annual.cards, 18).forEach((cards, i) => {
    page += 1;
    pages.push(`<section class="page paper">
<div class="eyebrow">Journey log${i ? ' · continued' : ''}</div>
<h2 class="title">${i ? '' : `The year, trip by trip`}</h2>
<table class="log"><thead><tr><th>When</th><th>Where</th><th>Region</th><th>With</th><th class="num">Days</th></tr></thead><tbody>
${cards.map((c) => `<tr><td>${esc(cardDateRange(c))}</td><td class="place">${esc(c.title)}</td><td>${esc(c.region || '—')}</td><td>${esc(c.provider_name || '—')}</td><td class="num">${tripDays(c)}</td></tr>`).join('')}
</tbody></table>
${folio(year, 'Journey log', page)}
</section>`);
  });

  page += 1;
  const collections = annual.collections.filter((c) => c.total > 0);
  pages.push(`<section class="page paper">
<div class="eyebrow">Milestones</div>
<h2 class="title">Earned in ${year}</h2>
${annual.achievements.length ? `<div class="badges">${annual.achievements.map((a) => `<div class="badge"><div class="disc">${
    motifMarkup(a.motif, 'gold', { size: 48 })}</div><div><div class="t">${esc(a.title)}</div><div class="d">${esc(a.description)}</div><div class="d">${esc(formatDay(a.earned_at))}</div></div></div>`).join('')}</div>`
    : '<p class="empty">No new milestones this year. The road is long.</p>'}
${collections.length ? `<div class="rule"></div><div class="eyebrow">Collections so far</div>
${collections.map((c) => `<div class="collection"><div class="row"><span class="serif">${esc(c.title)}</span><span>${c.collected} of ${c.total}</span></div><div class="bar"><span style="width: ${Math.round((c.collected / c.total) * 100)}%"></span></div></div>`).join('')}` : ''}
${folio(year, 'Milestones', page)}
</section>`);

  pages.push(`<section class="page back">
${emblem(90, COVER.gold)}
<div class="line">Until the next road.</div>
<div class="site">tankua.co</div>
</section>`);

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Tankua Travel Passport ${year} · ${esc(name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link rel="stylesheet" href="${FONTS}"/>
<style>${STYLE}</style></head>
<body>${pages.join('\n')}</body></html>`;
}

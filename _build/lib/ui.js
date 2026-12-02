// Petits composants HTML partagés (icônes, boutons, blocs).
const fs = require('fs');
const path = require('path');
const { BIZ, REVIEWS } = require('./business');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// --- Icônes Lucide (ISC) inlinées ---
const ICON_DIR = path.join(__dirname, '..', 'icons');
const iconCache = {};
function icon(name, cls = 'i') {
  if (!iconCache[name]) {
    const raw = fs.readFileSync(path.join(ICON_DIR, `lucide-${name}.svg`), 'utf8');
    const inner = raw.replace(/<!--.*?-->/gs, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '');
    iconCache[name] = inner;
  }
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconCache[name]}</svg>`;
}

// --- Vraies icônes d'applications (Simple Icons CC0 + logos officiels) ---
const BRANDS = JSON.parse(fs.readFileSync(path.join(ICON_DIR, 'brands.json'), 'utf8'));
const GOOGLE_G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
const APP = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>',
  wa: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="${BRANDS.whatsapp}"/></svg>`,
  sms: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 3C6.5 3 2 6.6 2 11c0 2.5 1.4 4.7 3.7 6.2-.2 1.3-.8 2.6-1.8 3.6 2 0 3.8-.7 5.1-1.8.9.2 2 .3 3 .3 5.5 0 10-3.6 10-8.2S17.5 3 12 3z"/></svg>',
  maps: `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4285F4"/><stop offset=".4" stop-color="#34A853"/><stop offset=".7" stop-color="#FBBC04"/><stop offset="1" stop-color="#EA4335"/></linearGradient></defs><path fill="url(#gm)" d="${BRANDS.googlemaps}"/></svg>`,
  waze: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="${BRANDS.waze}"/></svg>`,
  google: GOOGLE_G,
};
const app = (k, size = '') => `<span class="app app-${k}${size ? ' app-' + size : ''}" aria-hidden="true">${APP[k]}</span>`;

const PAY = `<div class="pay" aria-label="Moyens de paiement acceptés : carte bancaire (CB, Visa, Mastercard) et espèces">
<svg class="card-logo" viewBox="0 0 46 30" aria-hidden="true"><defs><linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1ea69a"/><stop offset=".55" stop-color="#1b6fb3"/><stop offset="1" stop-color="#1d3f8f"/></linearGradient></defs><rect width="46" height="30" rx="4" fill="url(#cbg)"/><text x="23" y="21" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="15" font-weight="900" fill="#fff">CB</text></svg>
<svg class="card-logo" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1A1F71" d="${BRANDS.visa}"/></svg>
<svg class="card-logo" viewBox="0 0 38 24" aria-hidden="true"><circle cx="14" cy="12" r="9" fill="#EB001B"/><circle cx="24" cy="12" r="9" fill="#F79E1B"/><path fill="#FF5F00" d="M19 4.5a9 9 0 0 1 0 15 9 9 0 0 1 0-15z"/></svg>
<span class="cash">${icon('banknote')}Espèces</span></div>`;

// --- Liens d'action ---
const TEL = `tel:${BIZ.phoneIntl}`;
const WA_TXT = "Bonjour, j'ai un pneu crevé, je suis à ";
const waHref = (txt = WA_TXT) => `https://wa.me/${BIZ.wa}?text=${encodeURIComponent(txt)}`;
const SMS = `sms:${BIZ.phoneIntl}?&body=${encodeURIComponent("Bonjour, j'ai un pneu crevé, je suis à ")}`;

const btnUrg = (label = 'Appeler le ' + BIZ.phone, extra = '') =>
  `<a class="btn btn-call btn-xl btn-urg js-call ${extra}" href="${TEL}"><span class="u1">${icon('phone')}URGENCE PNEU</span><span class="u2">${esc(label)}</span></a>`;
const btnWa = (label = 'Envoyer ma position') =>
  `<a class="btn btn-wa btn-xl js-wa" href="${waHref()}" target="_blank" rel="noopener">${app('wa', 'md')}${esc(label)}</a>`;

const reviewCards = (n = 5) => REVIEWS.slice(0, n).map(([name, color, txt]) => `<li class="rv rv-in">
<div class="rv-who"><span class="av" style="background:${color}" aria-hidden="true">${name[0]}</span><div><div class="rv-name">${esc(name)}</div><div class="stars" aria-label="5 étoiles sur 5">★★★★★</div></div></div>
<blockquote>« ${esc(txt)} »</blockquote>
<div class="rv-src">${app('google')}Avis Google</div></li>`).join('');

const faqHtml = (items) => `<div class="faq">${items.map(([q, a], i) => `<details${i === 0 ? ' open' : ''} class="rv-in"><summary>${esc(q)}<span class="pm">${icon('chevron-down')}</span></summary><div class="ans">${esc(a)}</div></details>`).join('')}</div>`;
const faqSchema = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

const picture = (name, alt, { w, h, cls = '', eager = false, sizes = '100vw' } = {}) =>
  `<img${cls ? ` class="${cls}"` : ''} src="/images/${name}.webp" width="${w}" height="${h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" sizes="${sizes}">`;

module.exports = { esc, slugify, icon, app, PAY, TEL, SMS, waHref, btnUrg, btnWa, reviewCards, faqHtml, faqSchema, picture };

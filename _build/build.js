#!/usr/bin/env node
// Génère le site statique multi-pages de SOS Pneus 24/7.
// Usage : node _build/build.js   (écrit les pages à la racine du dépôt)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { BIZ, SERVICES, DEPTS, FAQ } = require('./lib/business');
const { esc, slugify, icon, app, PAY } = require('./lib/ui');

const ROOT = path.join(__dirname, '..');
const TODAY = new Date().toISOString().slice(0, 10);
const TEL = `tel:${BIZ.phoneIntl}`;
const WA = (t = "Bonjour SOS Pneus, j'ai besoin d'aide pour un pneu, je suis à ") => `https://wa.me/${BIZ.wa}?text=${encodeURIComponent(t)}`;
const SMS = `sms:${BIZ.phoneIntl}?&body=${encodeURIComponent("Bonjour SOS Pneus, j'ai un pneu crevé, je suis à ")}`;
const hasEmail = BIZ.formEmail.includes('@');
const hasForm = true; // formulaire toujours affiché : envoi par e-mail (FormSubmit) si formEmail est renseigné, sinon par WhatsApp
const hasReviews = !!(BIZ.google.rating && BIZ.google.count && BIZ.google.maps);

// ------------------------------------------------------------ données géographiques
DEPTS.forEach((d) => { d.url = `/pneu-creve/${d.slug}/`; });
const deptBy = Object.fromEntries(DEPTS.map((d) => [d.code, d]));
const ALL = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'communes-idf.json'), 'utf8'));
ALL.forEach((c) => {
  const m = c.nom.match(/^Paris (\d+)(?:er|e) Arrondissement$/);
  c.arr = m ? +m[1] : null;
  c.label = m ? `Paris ${m[1]}${m[1] === '1' ? 'er' : 'e'}` : c.nom;
  c.d = deptBy[c.dep];
});
const keep = () => true; // une page pour chaque commune d'Île-de-France
const CITIES = ALL.filter(keep);
const seenSlug = new Set();
CITIES.forEach((c) => { let sl = slugify(c.label); if (seenSlug.has(c.dep + sl)) sl += '-' + c.code; seenSlug.add(c.dep + sl); c.slug = sl; c.url = `${c.d.url}${c.slug}/`; });
const byPop = (a, b) => b.pop - a.pop;
const citiesOf = (code) => CITIES.filter((c) => c.dep === code).sort((a, b) => (a.arr && b.arr ? a.arr - b.arr : byPop(a, b)));
const hash = (s) => [...s].reduce((h, ch) => (h * 33 + ch.charCodeAt(0)) >>> 0, 11);
const pick = (arr, seed, salt = 0) => arr[(hash(seed) + salt * 5) % arr.length];
const listFr = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} et ${a[a.length - 1]}`);
const fmt = (n) => n.toLocaleString('fr-FR').replace(/ /g, ' ');
function near(c, n = 6) {
  if (c.arr) return ALL.filter((x) => x.arr && x.arr !== c.arr).sort((a, b) => Math.abs(a.arr - c.arr) - Math.abs(b.arr - c.arr)).slice(0, n);
  const g = c.grp ? ALL.filter((x) => x.grp === c.grp && x.code !== c.code) : [];
  return (g.length >= 3 ? g : ALL.filter((x) => x.dep === c.dep && x.code !== c.code)).sort(byPop).slice(0, n);
}
const pageOf = (x) => CITIES.find((c) => c.code === x.code);
const svcUrl = (s, d) => (d ? `/services/${s.slug}/${d.slug}/` : `/services/${s.slug}/`);

// ------------------------------------------------------------ photos
const PH = {
  'pneus-neufs': { src: '/assets/img/photo-f58963082-960.webp', set: '/assets/img/photo-f58963082-500.webp 500w, /assets/img/photo-f58963082-960.webp 960w', w: 960, h: 1279, alt: 'Pile de quatre pneus neufs montés sur jantes dans un atelier' },
  'pneus-occasion': { src: '/assets/img/photo-f87364011-960.webp', set: '/assets/img/photo-f87364011-500.webp 500w, /assets/img/photo-f87364011-960.webp 960w', w: 960, h: 638, alt: 'Piles de pneus d\'occasion de voiture' },
  crevaison: { src: '/images/services/pneu-creve-cric.webp', w: 392, h: 220, alt: 'Pneu crevé à plat sur une voiture, cric et clé posés au sol' },
  atelier: { src: '/images/services/changement-pneu-atelier.webp', w: 330, h: 220, alt: 'Technicien démontant la roue d\'une voiture levée pour changer le pneu' },
  'neufs-rayon': { src: '/images/services/pneus-neufs-rayon.webp', w: 165, h: 220, alt: 'Rayonnages de pneus neufs étiquetés' },
  'occasion-pile': { src: '/images/services/pneus-occasion-pile.webp', w: 392, h: 220, alt: 'Piles de pneus d\'occasion contrôlés' },
  'cle-choc': { src: '/images/services/cle-a-choc-roue.webp', w: 330, h: 220, alt: 'Technicien serrant une roue à la clé à choc' },
  'intervention-nuit': { src: '/images/services/intervention-nuit-carte.webp', w: 615, h: 384, alt: 'Technicien SOS Pneus changeant une roue de nuit avec un cric, au bord de la route', full: '/images/services/intervention-nuit.webp', fw: 675, fh: 1200 },
  'route-nuit': { src: '/images/sos-route-nuit-960.webp', w: 960, h: 362, alt: 'Route éclairée la nuit, dépannage pneu 24h/24' },
  equilibrage: { src: '/assets/img/photo-f36837716-960.webp', set: '/assets/img/photo-f36837716-500.webp 500w, /assets/img/photo-f36837716-960.webp 960w', w: 960, h: 540, alt: 'Machine d\'équilibrage de roues avec un pneu' },
};
const photo = (k, sizes = '(min-width:640px) 33vw, 100vw') => { const p = PH[k]; return `<img src="${p.src}"${p.set ? ` srcset="${p.set}" sizes="${sizes}"` : ''} width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="lazy" decoding="async">`; };
const CREDITS = 'Photos : Santeri Viinamäki (CC BY-SA 4.0), SAgbley (CC BY-SA 4.0), ProjectManhattan (CC BY-SA 3.0), via Wikimedia Commons.';

// ------------------------------------------------------------ composants
const v = crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, 'assets', 'sos.css')) + fs.readFileSync(path.join(__dirname, 'assets', 'sos.js'))).digest('hex').slice(0, 8);
const callBtn = (cls = 'b b-call b-lg b-stack', label = 'Appeler maintenant') => `<a class="${cls}" href="${TEL}"><span style="display:inline-flex;gap:10px;align-items:center">${icon('phone')}${esc(label)}</span><small>24h/24 · 7j/7</small></a>`;
const waBtn = (txt) => `<a class="b b-wa b-lg" href="${WA(txt)}" target="_blank" rel="noopener">${app('wa', 'md')}WhatsApp</a>`;
const formBtn = (cls = 'b b-teal b-lg', service = '') => `<a class="${cls}" href="/contact/#demande" data-open-form${service ? ` data-service="${esc(service)}"` : ''}>${icon('clipboard-list')}Demander un devis</a>`;
const actions = (service = '') => `<div class="actions">${callBtn()}${waBtn()}${formBtn('b b-teal b-lg', service)}</div>`;

function hero({ crumbs, label, h1, sub, small = true, extra = '', service = '' }) {
  return `<section class="hero hero-photo${small ? ' hero-small' : ''}"><picture class="hero-bg" aria-hidden="true"><source media="(max-width: 700px)" srcset="/images/sos-route-nuit-mobile.webp"><img src="/images/sos-route-nuit-1600.webp" srcset="/images/sos-route-nuit-960.webp 960w, /images/sos-route-nuit-1600.webp 1600w" sizes="100vw" width="1600" height="603" alt="" fetchpriority="high"></picture><div class="wrap"><div class="hero-txt enter">
${crumbs ? crumbsHtml(crumbs) : ''}<span class="label">${esc(label)}</span><h1>${h1}</h1><p class="sub">${sub}</p>${actions(service)}${extra}</div></div></section>`;
}
const crumbsHtml = (cr) => `<nav class="crumbs" aria-label="Fil d'Ariane"><ol>${cr.map(([n, u], i) => (i === cr.length - 1 ? `<li><span aria-current="page">${esc(n)}</span></li>` : `<li><a href="${u}">${esc(n)}</a></li>`)).join('')}</ol></nav>`;
const facts = () => `<section class="facts" aria-label="SOS Pneus en bref"><div class="wrap"><ul>
<li><b>24/7</b><span>Jour et nuit</span></li><li><b>100 %</b><span>Mobile</span></li><li><b>Neufs</b><span>& occasion en stock</span></li><li><b>8 dép.</b><span>Île-de-France</span></li></ul></div></section>`;

const tiles = (d, c) => `<ul class="svc four">${SERVICES.map((s, i) => { const where = c ? ` à ${c.label}` : d ? ` ${d.in}` : ''; const wa = `Bonjour SOS Pneus, j'ai besoin d'un service « ${s.name} »${c ? ' à ' + c.label : ''}, je suis à `; return `<li><div class="tile">${s.photo ? `<span class="tile-ph">${photo(s.photo, '(min-width:980px) 300px, (min-width:640px) 50vw, 100vw')}</span>` : ''}<div class="tile-in"><span class="n">${String(i + 1).padStart(2, '0')} · ${esc(s.tag)}</span><span class="ic">${icon(s.icon)}</span><h3><a class="tile-link" href="${svcUrl(s, d)}">${esc(s.name)}${esc(where)}</a></h3><p>${esc(s.hook)}</p>
<div class="tile-cta"><a class="b b-call" href="${TEL}">${icon('phone')}Appeler</a><a class="b b-wa" href="${WA(wa)}" target="_blank" rel="noopener">${app('wa')}WhatsApp</a><a class="b b-teal" href="/contact/#demande" data-open-form data-service="${esc(s.name)}">${icon('clipboard-list')}Demander un devis</a></div>
<span class="go">Voir le service${icon('arrow-right')}</span></div></div></li>`; }).join('')}
<li><a class="tile tile-sos" href="${TEL}"><div class="tile-in"><span class="n">SOS · Urgence</span><span class="ic">${icon('phone-call')}</span><h3>Un doute ? Appelez</h3><p>On vous dit au téléphone quelle intervention il vous faut et à quel prix.</p><span class="go">${icon('phone')}Appeler${icon('arrow-right')}</span></div></a></li></ul>`;

const stock = () => `<section class="s s-black" aria-labelledby="stock-t"><div class="wrap">
<div class="title"><span class="label">En stock dans nos véhicules</span><h2 id="stock-t">Pneus neufs & d'occasion au meilleur prix</h2><p>Un large choix de pneus toutes marques, pour tous les budgets, posés sur place.</p></div>
<div class="stock">${['pneus-neufs', 'pneus-occasion', 'montage-equilibrage'].map((slug) => { const s = SERVICES.find((x) => x.slug === slug); return `<a href="${svcUrl(s)}"><figure>${photo(s.photo)}<figcaption class="cap"><b>${esc(s.name)}</b><span>Découvrir${icon('arrow-right')}</span></figcaption></figure></a>`; }).join('')}</div></div></section>`;

const steps = (where = 'où vous êtes') => `<ol class="steps">
<li><h3>Appel ou WhatsApp</h3><p>Expliquez le problème et envoyez votre position. On répond 24h/24.</p></li>
<li><h3>Prix et solution annoncés</h3><p>Réparation, pneu neuf ou d'occasion : vous validez avant qu'on intervienne.</p></li>
<li><h3>Intervention sur place</h3><p>Le technicien se déplace ${esc(where)} et vous remet sur la route.</p></li></ol>`;

const reach = () => `<div class="reach">
<button type="button" class="js-geo">${app('wa', 'lg')}<span>Ma position sur WhatsApp<small>Votre position GPS exacte, en un geste</small></span></button>
<a href="${TEL}">${app('phone', 'lg')}<span>Appeler SOS Pneus<small>24h/24 et 7j/7</small></span></a>
<a href="${SMS}">${app('sms', 'lg')}<span>Envoyer un SMS<small>On vous rappelle</small></span></a>
<p class="reach-msg" aria-live="polite"></p></div>`;

const zonesList = (active) => `<ul class="zones">${DEPTS.map((d) => `<li><a class="zone" href="${d.url}"${d.code === active ? ' aria-current="page"' : ''}><span class="no">${d.code}</span><b>${esc(d.name)}</b><small>${citiesOf(d.code).length} villes · ${esc(d.code === '75' ? 'tous les arrondissements' : 'tout le département')}</small></a></li>`).join('')}</ul>`;

const MAP = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'idf-map.json'), 'utf8'));
const LBL = { '92': [-16, 2], '93': [16, -4], '94': [14, 12] };
function idfMap(active) {
  const order = ['77', '78', '91', '95', '94', '93', '92', '75'];
  const paths = order.map((k) => `<a href="${deptBy[k].url}" class="map-dep${k === active ? ' is-on' : ''}" aria-label="Pneu crevé ${esc(deptBy[k].name)} (${k})"><path d="${MAP.deps[k].d}"/></a>`).join('');
  const labels = order.map((k) => { const m = MAP.deps[k], o = LBL[k] || [0, 0]; return `<text x="${m.cx + o[0]}" y="${m.cy + o[1] + 4}" class="map-lbl${['75', '92', '93', '94'].includes(k) ? ' sm' : ''}">${k}</text>`; }).join('');
  const base = `<circle cx="${MAP.deps['91'].cx + 8}" cy="${MAP.deps['91'].cy - 34}" r="6" class="map-base"/><circle cx="${MAP.deps['91'].cx + 8}" cy="${MAP.deps['91'].cy - 34}" r="6" class="map-pulse"/>`;
  return `<figure class="idf-map"><svg viewBox="-10 -10 ${MAP.w + 20} ${MAP.h + 20}" role="img" aria-label="Carte des départements d'Île-de-France desservis par SOS Pneus 24/7"><defs><linearGradient id="mapg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8FF5A"/><stop offset="1" stop-color="#8FD400"/></linearGradient></defs>${paths}<g aria-hidden="true">${base}${labels}</g></svg><figcaption class="map-leg"><span class="map-dot"></span>Basés à ${BIZ.city} (91) · cliquez sur un département</figcaption></figure>`;
}
const mapBlock = (active) => `<div class="map-split"><div>${idfMap(active)}</div>${zonesList(active)}</div>`;

const qa = (items) => `<div class="qa">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="a">${esc(a)}</div></details>`).join('')}</div>`;
const qaSchema = (items) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const qaSection = (items, t = 'Vos questions', grey = true) => `<section class="s${grey ? ' s-grey' : ''}" aria-labelledby="qa-t"><div class="wrap"><div class="title"><span class="label">FAQ</span><h2 id="qa-t">${t}</h2></div>${qa(items)}</div></section>`;
const moreLinks = (t, links) => `<section class="s" style="padding-block:56px"><div class="wrap"><div class="title"><h2 style="font-size:clamp(24px,3vw,32px)">${t}</h2></div><ul class="more">${links.map(([n, u]) => `<li><a href="${u}">${esc(n)}${icon('arrow-right')}</a></li>`).join('')}</ul></div></section>`;
const callBand = (h = 'Pneu crevé ? Appelez SOS Pneus') => `<section class="call" aria-labelledby="call-t"><div class="wrap"><h2 id="call-t">${h}</h2><p>Dépannage 24h/24 et 7j/7, avec ou sans rendez-vous</p>${callBtn('b b-lg b-stack', 'Urgence crevaison')}</div></section>`;
const warn = () => `<div class="warn">${icon('triangle-alert')}<p><b>En attendant :</b> warnings allumés, gilet sur le dos, mettez-vous à l'abri derrière la glissière ou sur le trottoir. Sur autoroute, borne orange.</p></div>`;
const aside = (s) => `<aside class="aside"><h3>${s ? esc(s.name) : 'Besoin d\'aide maintenant ?'}</h3><ul>${(s ? s.points : ['Disponible 24h/24 et 7j/7', 'Pneus neufs et d\'occasion en stock', 'Intervention à domicile ou sur la route', 'Prix annoncé avant l\'intervention']).map((p) => `<li>${icon('check')}<span>${esc(p)}</span></li>`).join('')}</ul>${callBtn('b b-call b-stack', 'Appeler')}${formBtn('b b-teal', s ? s.name : '')}</aside>`;
const reviewsSection = () => (!hasReviews ? '' : `<section class="s" aria-labelledby="rv-t"><div class="wrap"><div class="title"><span class="label">Avis Google</span><h2 id="rv-t">${esc(BIZ.google.rating)}/5 sur Google, ${BIZ.google.count} avis</h2></div>
<ul class="revs">${BIZ.google.reviews.map(([n, t]) => `<li class="rev"><span class="stars">★★★★★</span><p>« ${esc(t)} »</p><b>${esc(n)}</b></li>`).join('')}</ul><div class="actions"><a class="b b-line" href="${BIZ.google.maps}" target="_blank" rel="noopener">${app('google')}Voir tous les avis</a></div></div></section>`);

// ------------------------------------------------------------ formulaire
const chipsR = (name, items, req) => `<div class="f-choices">${items.map((x, i) => `<label class="f-chip"><input type="radio" name="${name}" value="${esc(x)}"${req && i === 0 ? ' required' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`;
function form(p, service = '') {
  return `<form class="lead-form" action="${hasEmail ? `https://formsubmit.co/${BIZ.formEmail}` : '#'}" method="POST" data-lead-form${hasEmail ? '' : ` data-wa="${BIZ.wa}"`}>
<input type="hidden" name="_subject" value="Nouvelle demande — site SOS Pneus 24/7"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false"><input type="hidden" name="_next" value="${BIZ.domain}/merci/"><input type="hidden" name="Page" data-page><input type="text" name="_honey" class="f-honey" tabindex="-1" autocomplete="off" aria-hidden="true">
<fieldset class="f-step"><legend><span class="f-n">1</span>Vous</legend><div class="f-grid">
<div class="f-field"><label for="${p}-n">Nom <b>*</b></label><input id="${p}-n" name="Nom" autocomplete="name" required></div>
<div class="f-field"><label for="${p}-t">Téléphone <b>*</b></label><input id="${p}-t" name="Téléphone" type="tel" autocomplete="tel" required pattern="[0-9+ .()-]{10,}" placeholder="06 00 00 00 00"></div></div></fieldset>
<fieldset class="f-step"><legend><span class="f-n">2</span>Le besoin</legend><div class="f-grid">
<div class="f-field"><label for="${p}-s">Service <b>*</b></label><select id="${p}-s" name="Service" required>${SERVICES.map((s) => `<option${s.name === service ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
<div class="f-field"><label for="${p}-v">Véhicule <b>*</b></label><input id="${p}-v" name="Véhicule" required placeholder="Marque et modèle"></div>
<div class="f-field"><label for="${p}-d">Dimension du pneu</label><input id="${p}-d" name="Dimension" placeholder="Ex. 195/65 R15"><small>Écrite sur le flanc du pneu.</small></div>
<div class="f-field"><label for="${p}-q">Nombre de pneus <b>*</b></label><select id="${p}-q" name="Nombre de pneus" required><option>1</option><option>2</option><option>3</option><option>4</option><option>Je ne sais pas</option></select></div></div>
<div class="f-field"><span class="f-lbl">Pneu souhaité <b>*</b></span>${chipsR('Type de pneu', ['Neuf', 'Occasion', 'Je fournis le pneu', 'Réparation seulement', 'À conseiller'], true)}</div>
<div class="f-field"><span class="f-lbl">Pneu(s) concerné(s)</span><div class="f-choices">${['Avant gauche', 'Avant droit', 'Arrière gauche', 'Arrière droit'].map((x) => `<label class="f-chip"><input type="checkbox" name="Position" value="${x}"><span>${x}</span></label>`).join('')}</div></div>
<div class="f-grid"><div class="f-field"><span class="f-lbl">Écrous antivol ?</span>${chipsR('Écrous antivol', ['Oui, j\'ai la clé', 'Oui, clé perdue', 'Non', 'Je ne sais pas'])}</div>
<div class="f-field"><span class="f-lbl">Roue de secours ?</span>${chipsR('Roue de secours', ['Oui', 'Galette', 'Non', 'Je ne sais pas'])}</div></div>
<div class="f-field"><span class="f-lbl">Situation <b>*</b></span>${chipsR('Situation', ['Pneu crevé', 'Pneu éclaté', 'Pneu usé', 'Changement été / hiver', 'Autre'], true)}</div></fieldset>
<fieldset class="f-step"><legend><span class="f-n">3</span>Où et quand</legend>
<div class="f-field"><label for="${p}-a">Adresse de l'intervention <b>*</b></label><div class="f-loc"><input id="${p}-a" name="Adresse" autocomplete="street-address" required placeholder="Rue, ville ou repère"><button type="button" class="b b-line f-geo" data-geo="${p}-a">${icon('locate-fixed')}<span>Position</span></button></div><small></small></div>
<div class="f-field"><span class="f-lbl">Lieu <b>*</b></span>${chipsR('Lieu', ['Domicile', 'Bureau', 'Route', 'Parking'], true)}</div>
<div class="f-field"><span class="f-lbl">Quand <b>*</b></span>${chipsR('Quand', ['Urgence, maintenant', "Aujourd'hui", 'Plus tard'], true)}</div>
<div class="f-field f-when"><label for="${p}-w">Date et heure souhaitées</label><input id="${p}-w" name="Date souhaitée" type="datetime-local"></div>
<div class="f-field"><label for="${p}-m">Précisions <span class="f-opt">(facultatif)</span></label><textarea id="${p}-m" name="Message" rows="3" placeholder="Couleur de la voiture, accès, étage du parking…"></textarea></div>
<label class="f-consent"><input type="checkbox" name="Accord" value="Oui" required><span>J'accepte d'être recontacté au sujet de ma demande. <b>*</b></span></label></fieldset>
<button class="b b-call b-lg f-submit" type="submit">${hasEmail ? `${icon('send')}Envoyer la demande` : `${app('wa')}Envoyer la demande`}</button>${hasEmail ? '' : '<p class="f-note">La demande s\'ouvre dans WhatsApp, déjà rédigée : il ne reste qu\'à appuyer sur Envoyer.</p>'}
<p class="f-note">Urgence ? Plus rapide par téléphone : <a href="${TEL}">${icon('phone')} Appeler</a></p></form>`;
}
const formSection = (service = '', t = 'Demandez votre devis') => `<section class="s s-grey" id="demande" aria-labelledby="dv-t"><div class="wrap form-wrap">
<div><div class="title" style="margin-bottom:20px"><span class="label">Devis gratuit</span><h2 id="dv-t">${t}</h2><p>Réparation, pneu neuf ou d'occasion, montage : décrivez votre besoin, on vous rappelle avec un prix.</p></div>${warn()}</div>
${hasForm ? form('f', service) : `<div class="aside"><h3>Contactez-nous</h3><p>Le plus rapide : un appel ou un message WhatsApp avec la dimension de votre pneu.</p>${callBtn('b b-call b-lg b-stack', 'Appeler')}${waBtn()}</div>`}</div></section>`;
const dialog = () => (!hasForm ? '' : `<dialog class="lead-dialog" id="lead-dialog" aria-labelledby="dlg-t"><div class="ld-head"><h2 id="dlg-t">Demande de devis</h2><button class="burger" type="button" data-close-form aria-label="Fermer">${icon('x')}</button></div><div class="ld-body">${form('d')}</div></dialog>`);

// ------------------------------------------------------------ gabarit
const org = () => ({
  '@context': 'https://schema.org', '@type': 'AutoRepair', '@id': `${BIZ.domain}/#sos`, name: BIZ.name, url: `${BIZ.domain}/`,
  telephone: BIZ.phoneIntl, image: `${BIZ.domain}/images/sos-pneus-og.jpg`, logo: `${BIZ.domain}/images/logo-sos-pneus-512.webp`,
  description: "Dépannage pneu mobile 24h/24 et 7j/7 en Île-de-France : réparation de pneu crevé, changement de pneu, pneus neufs et d'occasion, montage et équilibrage sur place.",
  address: { '@type': 'PostalAddress', addressLocality: BIZ.city, postalCode: '91210', addressRegion: 'Île-de-France', addressCountry: 'FR' },
  geo: { '@type': 'GeoCoordinates', latitude: BIZ.geo.lat, longitude: BIZ.geo.lng },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' }],
  areaServed: DEPTS.map((d) => ({ '@type': 'AdministrativeArea', name: `${d.name} (${d.code})` })),
  makesOffer: SERVICES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: BIZ.domain + svcUrl(s) } })),
});
const crumbSchema = (cr) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: cr.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: BIZ.domain + u })) });

function layout(p) {
  const url = BIZ.domain + p.path;
  const schemas = [org(), ...(p.crumbs && p.crumbs.length > 1 ? [crumbSchema(p.crumbs)] : []), ...(p.schema || [])];
  const cur = (k) => (p.nav === k ? ' aria-current="page"' : '');
  const tag = BIZ.adsId || BIZ.ga4 ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${BIZ.adsId || BIZ.ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${BIZ.adsId ? `gtag('config','${BIZ.adsId}');` : ''}${BIZ.ga4 ? `gtag('config','${BIZ.ga4}');` : ''}</script>` : '';
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<meta name="robots" content="${p.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0a0a0b">
<meta name="format-detection" content="telephone=no">
<link rel="icon" href="/images/logo-sos-pneus-256.webp" type="image/webp">
<link rel="apple-touch-icon" href="/images/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="${BIZ.name}">
<meta property="og:url" content="${url}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}">
<meta property="og:image" content="${BIZ.domain}/images/sos-pneus-og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@500..900&amp;family=DM+Sans:opsz,wght@9..40,400..700&amp;display=swap">
<link rel="stylesheet" href="/assets/sos.css?v=${v}">
${tag}
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
${schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Aller au contenu</a>
<div class="sos-bar"><div class="wrap"><span class="blink" aria-hidden="true"></span>Urgence crevaison 24/7 · <a href="${TEL}" aria-label="Appeler SOS Pneus">${icon('phone')} Appeler</a></div></div>
<header class="top"><div class="wrap">
<a class="brand" href="/"><img src="/images/logo-sos-pneus-256.webp" width="52" height="52" alt=""><span><b>SOS Pneus <span>24/7</span></b><small>Dépannage pneu mobile · Île-de-France</small></span></a>
<nav class="menu" aria-label="Menu principal"><div class="dd"><a href="/services/"${cur('services')} aria-haspopup="true">Services${icon('chevron-down')}</a><div class="dd-menu"><span class="dd-t">Nos services</span>${SERVICES.map((x) => `<a href="${svcUrl(x)}"><b>${icon(x.icon)}</b><span>${esc(x.name)}<small>${esc(x.tag)}</small></span></a>`).join('')}<a class="dd-all" href="/services/">Tous nos services${icon('arrow-right')}</a></div></div><div class="dd"><a href="/pneu-creve/"${cur('zones')} aria-haspopup="true">Zones${icon('chevron-down')}</a><div class="dd-menu"><span class="dd-t">Départements</span>${DEPTS.map((d) => `<a href="${d.url}"><b>${d.code}</b><span>${esc(d.name)}<small>${citiesOf(d.code).length} ${d.code === '75' ? 'arrondissements' : 'villes'}</small></span></a>`).join('')}<a class="dd-all" href="/pneu-creve/">Toutes les villes${icon('arrow-right')}</a></div></div><a href="/que-faire-pneu-creve/"${cur('guide')}>Pneu crevé ?</a><a href="/faq/"${cur('faq')}>FAQ</a><a href="/contact/"${cur('contact')}>Contact</a></nav>
<div class="top-cta"><a class="b b-call" href="${TEL}">${icon('phone')}<span>Appeler</span></a><button class="burger" type="button" data-open-menu aria-controls="panel" aria-expanded="false" aria-label="Ouvrir le menu">${icon('menu')}</button></div>
</div></header>
<div class="panel" id="panel" role="dialog" aria-modal="true" aria-label="Menu"><div class="panel-top"><a class="brand" href="/" style="color:#fff"><img src="/images/logo-sos-pneus-256.webp" width="44" height="44" alt=""><b>SOS Pneus <span style="color:var(--crimson)">24/7</span></b></a><button class="burger" type="button" data-close-menu aria-label="Fermer le menu">${icon('x')}</button></div>
<div class="panel-body"><h3>Services</h3><ul>${SERVICES.map((s) => `<li><a href="${svcUrl(s)}">${esc(s.name)}${icon('arrow-right')}</a></li>`).join('')}</ul>
<h3>Zones</h3><ul>${DEPTS.map((d) => `<li><a href="${d.url}">${d.code} · ${esc(d.name)}${icon('arrow-right')}</a></li>`).join('')}</ul>
<h3>Infos</h3><ul><li><a href="/que-faire-pneu-creve/">Pneu crevé : que faire ?${icon('arrow-right')}</a></li><li><a href="/faq/">FAQ${icon('arrow-right')}</a></li><li><a href="/contact/">Contact et devis${icon('arrow-right')}</a></li></ul></div>
<div class="panel-foot">${callBtn('b b-call b-stack', 'Appeler')}<a class="b b-wa" href="${WA()}" target="_blank" rel="noopener" aria-label="WhatsApp">${app('wa', 'md')}</a></div></div>
<main id="main">
${p.body}
</main>
<footer class="foot"><div class="wrap"><div class="foot-g">
<div><a class="brand" href="/"><img src="/images/logo-sos-pneus-256.webp" width="52" height="52" alt="" loading="lazy"><span><b>SOS Pneus <span>24/7</span></b></span></a><p style="margin-top:14px">Dépannage pneu mobile en Île-de-France. Pneus neufs et d'occasion, réparation et montage sur place. Basés à ${BIZ.city} (91).</p>
<p style="margin-top:16px"><a class="b b-call" href="${TEL}">${icon('phone')}Appeler 24h/24</a></p></div>
<div><h4>Services</h4><ul>${SERVICES.map((s) => `<li><a href="${svcUrl(s)}">${esc(s.name)}</a></li>`).join('')}</ul></div>
<div><h4>Zones</h4><ul>${DEPTS.map((d) => `<li><a href="${d.url}">Pneu crevé ${esc(d.name)} (${d.code})</a></li>`).join('')}</ul></div>
<div><h4>Horaires</h4><table class="hours"><tbody>${['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'].map((j) => `<tr><td>${j}</td><td>24h/24</td></tr>`).join('')}</tbody></table></div>
</div>
<div class="foot-b"><span>© ${new Date().getFullYear()} ${BIZ.name} · ${BIZ.city}, Île-de-France<br><small>${CREDITS}</small></span><span><a href="/contact/">Contact</a> · <a href="/faq/">FAQ</a> · <a href="/plan-du-site/">Plan du site</a> · <a href="/mentions-legales/">Mentions légales</a></span></div>
</div></footer>
<nav class="mbar" aria-label="Appel rapide"><a class="b b-call b-stack" href="${TEL}"><span style="display:inline-flex;gap:8px;align-items:center">${icon('phone')}Appeler</span><small>24h/24</small></a><a class="b b-wa sq" href="${WA()}" target="_blank" rel="noopener" aria-label="WhatsApp">${app('wa')}</a><a class="b b-teal sq" href="/contact/#demande" data-open-form aria-label="Demander un devis">${icon('clipboard-list')}</a></nav>
${dialog()}
<script src="/assets/sos.js?v=${v}" defer></script>
</body>
</html>
`;
}

// ------------------------------------------------------------ pages
const pages = [];
const add = (p) => pages.push(p);
const H = ['Accueil', '/'];

add({
  path: '/', nav: 'home',
  title: 'SOS Pneus 24/7 · Pneu crevé ? Dépannage pneu 24h/24 en Île-de-France',
  desc: 'Pneu crevé ? SOS Pneus 24/7 intervient jour et nuit à Paris et dans toute l\'Île-de-France : réparation, changement de pneu, pneus neufs et d\'occasion posés sur place.',
  schema: [qaSchema(FAQ)],
  body: `<section class="hero hero-photo"><picture class="hero-bg" aria-hidden="true"><source media="(max-width: 700px)" srcset="/images/sos-route-nuit-mobile.webp"><img src="/images/sos-route-nuit-1600.webp" srcset="/images/sos-route-nuit-960.webp 960w, /images/sos-route-nuit-1600.webp 1600w, /images/sos-route-nuit-2400.webp 2400w" sizes="100vw" width="1600" height="603" alt="" fetchpriority="high"></picture><div class="wrap"><div class="hero-txt enter">
<span class="label">🆘 Urgence crevaison</span>
<h1>Pneu crevé ? <em>Dépannage 24/7</em> à Paris et en Île-de-France</h1>
<p class="sub">Pneus neufs & d'occasion au meilleur prix. On intervient à domicile, au bureau ou sur la route, avec ou sans rendez-vous.</p>
${actions()}
<ul class="ticks-h"><li>${icon('clock-3')}Jour et nuit, 7j/7</li><li>${icon('truck')}Service 100 % mobile</li><li>${icon('package')}Pneus neufs & occasion</li><li>${icon('badge-euro')}Prix annoncé avant</li></ul></div>
<div class="badge" aria-hidden="true"><svg viewBox="0 0 400 400"><defs><path id="ring" d="M200,200 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0"/></defs><text><textPath href="#ring">Dépannage pneu 24/7 • Pneus neufs & occasion • Île-de-France • </textPath></text></svg><img src="/images/logo-sos-pneus-512.webp" width="512" height="512" alt="" fetchpriority="high"></div>
</div></section>
${facts()}
<section class="s" aria-labelledby="svc-t"><div class="wrap"><div class="title"><span class="label">Nos services</span><h2 id="svc-t">Tout se fait sur place, sans vous déplacer</h2><p>Nos véhicules professionnels permettent de réparer, remplacer, monter et équilibrer vos pneus là où est votre voiture.</p></div>${tiles()}</div></section>
${stock()}
<section class="s" aria-labelledby="how-t"><div class="wrap"><div class="title"><span class="label">Comment ça marche</span><h2 id="how-t">Trois étapes, et vous repartez</h2></div>${steps()}</div></section>
<section class="s s-grey" aria-labelledby="z-t"><div class="wrap"><div class="title"><span class="label">Zones d'intervention rapide</span><h2 id="z-t">Paris et les 7 départements d'Île-de-France</h2><p>Basés à ${BIZ.city} (91), nos techniciens se déplacent dans toute la région.</p></div>${mapBlock()}
<h3 style="font-size:20px;margin:36px 0 14px">Villes les plus demandées</h3><ul class="chips">${[...citiesOf('91').slice(0, 10), ...CITIES.filter((c) => !c.arr && c.dep !== '91').sort(byPop).slice(0, 12)].map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}<li><a href="/pneu-creve/"><b>Toutes les villes →</b></a></li></ul></div></section>
<section class="s s-black" aria-labelledby="r-t"><div class="wrap cols"><div><div class="title"><span class="label">Le plus rapide</span><h2 id="r-t">Dites-nous où vous êtes</h2><p>Un geste suffit : votre position GPS part sur WhatsApp, le technicien arrive au bon endroit. Pensez à indiquer la dimension de votre pneu (écrite sur le flanc).</p></div>${warn()}</div>${reach()}</div></section>
${reviewsSection()}
${formSection()}
${qaSection(FAQ, 'Questions fréquentes')}
${callBand()}`,
});

// Services
add({
  path: '/services/', nav: 'services', crumbs: [H, ['Services', '/services/']],
  title: 'Services : crevaison, changement de pneu, pneus neufs et d\'occasion | SOS Pneus 24/7',
  desc: 'Réparation de pneu crevé, changement de pneu, pneus neufs et d\'occasion, montage et équilibrage, urgence 24/7 : tous les services mobiles de SOS Pneus 24/7.',
  body: `${hero({ crumbs: [H, ['Services', '/services/']], label: 'Nos services', h1: 'Un atelier pneu <em>mobile</em>, 24h/24', sub: 'Réparer, remplacer, monter, équilibrer : tout se fait sur place, en Île-de-France.' })}
${facts()}<section class="s"><div class="wrap">${tiles()}</div></section>${stock()}${formSection()}${callBand()}`,
});

for (const s of SERVICES) {
  const cr = [H, ['Services', '/services/'], [s.name, svcUrl(s)]];
  const faq = [...s.faq, FAQ[0], FAQ[1]];
  add({
    path: svcUrl(s), nav: 'services', crumbs: cr,
    title: `${s.title} | SOS Pneus 24/7`, desc: s.desc,
    schema: [qaSchema(faq), { '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.desc, provider: { '@id': `${BIZ.domain}/#sos` }, areaServed: { '@type': 'State', name: 'Île-de-France' }, url: BIZ.domain + svcUrl(s) }],
    body: `${hero({ crumbs: cr, label: s.tag, h1: esc(s.h1), sub: esc(s.hook) + ' Partout en Île-de-France, 24h/24.', service: s.name })}
${facts()}
<section class="s"><div class="wrap cols"><div class="prose">${s.photo ? (PH[s.photo].full ? `<figure class="svc-fig svc-fig-tall"><img src="${PH[s.photo].full}" width="${PH[s.photo].fw}" height="${PH[s.photo].fh}" alt="${esc(PH[s.photo].alt)}" loading="lazy" decoding="async"></figure>` : `<figure class="svc-fig">${photo(s.photo, '(min-width:980px) 520px, 100vw')}</figure>`) : ''}
${s.text.map(([t, p]) => `<h2>${esc(t)}</h2><p>${esc(p)}</p>`).join('')}${warn()}</div>${aside(s)}</div></section>
<section class="s s-black"><div class="wrap"><div class="title"><span class="label">Le déroulé</span><h2>${esc(s.name)} : comment ça se passe</h2></div>${steps()}</div></section>
<section class="s s-grey"><div class="wrap"><div class="title"><span class="label">Partout en Île-de-France</span><h2>${esc(s.name)} par département</h2></div><ul class="zones">${DEPTS.map((d) => `<li><a class="zone" href="${svcUrl(s, d)}"><span class="no">${d.code}</span><b>${esc(d.name)}</b><small>${esc(s.name)}</small></a></li>`).join('')}</ul></div></section>
${formSection(s.name, `Devis : ${esc(s.name.toLowerCase())}`)}
${qaSection(faq, `${esc(s.name)} : questions fréquentes`, false)}
${moreLinks('Nos autres services', SERVICES.filter((x) => x !== s).map((x) => [x.name, svcUrl(x)]))}
${callBand()}`,
  });
  for (const d of DEPTS) {
    const dc = citiesOf(d.code);
    const c2 = [...cr, [`${d.name} (${d.code})`, svcUrl(s, d)]];
    const f2 = [[`${s.name} : vous venez partout ${d.in} ?`, `Oui, ${d.zone}. Le délai dépend de votre localisation et du trafic, on vous le donne à l'appel.`], ...s.faq.slice(0, 2), FAQ[0]];
    add({
      path: svcUrl(s, d), nav: 'services', crumbs: c2,
      title: `${s.name} ${d.in} (${d.code}) · 24h/24 | SOS Pneus 24/7`,
      desc: `${s.name} ${d.in} (${d.code}) avec SOS Pneus 24/7 : ${s.hook.charAt(0).toLowerCase() + s.hook.slice(1)} Jour et nuit, avec ou sans rendez-vous.`,
      schema: [qaSchema(f2), { '@context': 'https://schema.org', '@type': 'Service', name: `${s.name} ${d.name}`, provider: { '@id': `${BIZ.domain}/#sos` }, areaServed: { '@type': 'AdministrativeArea', name: `${d.name} (${d.code})` }, url: BIZ.domain + svcUrl(s, d) }],
      body: `${hero({ crumbs: c2, label: `${d.code} · ${d.name}`, h1: `${esc(s.name)} <em>${esc(d.in)}</em>`, sub: `${esc(s.hook)} Nous intervenons ${esc(d.zone)}.`, service: s.name })}
<section class="s"><div class="wrap cols"><div class="prose"><h2>${esc(s.name)} ${esc(d.in)}</h2><p>${esc(s.text[0][1])}</p>
<p>Nos techniciens circulent chaque jour ${esc(d.in)}, par ${esc(listFr(d.roads))}, et rejoignent votre adresse avec un véhicule équipé et du stock de pneus.</p>
<h3>${esc(s.text[1][0])}</h3><p>${esc(s.text[1][1])}</p>${warn()}</div>${aside(s)}</div></section>
<section class="s s-grey"><div class="wrap"><div class="title"><span class="label">Villes ${esc(d.de)}</span><h2>${esc(s.name)} dans les villes ${esc(d.de)}</h2></div><ul class="chips">${dc.map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul></div></section>
${qaSection(f2, `${esc(s.name)} ${esc(d.in)} : FAQ`, false)}
${moreLinks(`Autres services ${esc(d.in)}`, [...SERVICES.filter((x) => x !== s).map((x) => [`${x.name} ${d.in}`, svcUrl(x, d)]), [`Pneu crevé ${d.in}`, d.url]])}
${callBand(`${esc(s.name)} ${esc(d.in)} ? Appelez`)}`,
    });
  }
}

// Zones
add({
  path: '/pneu-creve/', nav: 'zones', crumbs: [H, ['Pneu crevé : zones', '/pneu-creve/']],
  title: 'Pneu crevé en Île-de-France : nos zones d\'intervention | SOS Pneus 24/7',
  desc: `SOS Pneus 24/7 intervient pour votre pneu crevé à Paris et dans les 7 départements d'Île-de-France : ${CITIES.length} villes desservies, 24h/24.`,
  body: `${hero({ crumbs: [H, ['Pneu crevé : zones', '/pneu-creve/']], label: 'Zones d\'intervention', h1: 'Pneu crevé ? On vient <em>partout en Île-de-France</em>', sub: `Paris, 91, 92, 93, 94, 95, 77 et 78 : ${CITIES.length} villes desservies jour et nuit.` })}
<section class="s"><div class="wrap">${mapBlock()}</div></section>
${DEPTS.map((d, i) => `<section class="s${i % 2 ? '' : ' s-grey'}" style="padding-block:52px"><div class="wrap"><div class="title" style="margin-bottom:20px"><h2 style="font-size:clamp(24px,3vw,32px)"><a href="${d.url}" style="text-decoration:none">${d.code} · ${esc(d.name)}</a></h2></div><ul class="chips">${citiesOf(d.code).map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul></div></section>`).join('')}
${callBand()}`,
});

for (const d of DEPTS) {
  const dc = citiesOf(d.code);
  const all = ALL.filter((c) => c.dep === d.code).sort((a, b) => (a.arr && b.arr ? a.arr - b.arr : a.label.localeCompare(b.label, 'fr')));
  const cr = [H, ['Pneu crevé : zones', '/pneu-creve/'], [`${d.name} (${d.code})`, d.url]];
  const faq = [[`Vous intervenez dans tout le ${d.code} ?`, `Oui : ${d.zone}. De jour comme de nuit, avec ou sans rendez-vous.`], [`Vous avez des pneus en stock pour intervenir ${d.in} ?`, "Oui, nos véhicules transportent des pneus neufs et d'occasion dans les dimensions courantes."], FAQ[0], FAQ[1]];
  add({
    path: d.url, nav: 'zones', crumbs: cr,
    title: `Pneu crevé ${d.name} (${d.code}) · dépannage 24h/24 | SOS Pneus 24/7`,
    desc: `Pneu crevé ${d.in} (${d.code}) ? SOS Pneus 24/7 intervient 24h/24 : réparation, changement, pneus neufs et d'occasion posés sur place, avec ou sans rendez-vous.`,
    schema: [qaSchema(faq)],
    body: `${hero({ crumbs: cr, label: `Département ${d.code}`, h1: `Pneu crevé <em>${esc(d.in)}</em>`, sub: `Dépannage pneu mobile 24/7 : ${esc(d.zone)}.` })}
${facts()}
<section class="s"><div class="wrap"><div class="title"><span class="label">${esc(d.name)}</span><h2>Nos services ${esc(d.in)}</h2></div>${tiles(d)}</div></section>
<section class="s s-grey"><div class="wrap"><div class="title"><span class="label">Villes desservies</span><h2>Pneu crevé dans les villes ${esc(d.de)}</h2></div><ul class="chips">${dc.map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul>
</div></section>
<section class="s"><div class="wrap"><div class="title"><span class="label">Autres départements</span><h2>Partout en Île-de-France</h2></div>${mapBlock(d.code)}</div></section>
${qaSection(faq, `Pneu crevé ${esc(d.in)} : FAQ`)}
${callBand(`Pneu crevé ${esc(d.in)} ? Appelez`)}`,
  });
}

// Villes : textes propres à SOS Pneus
const A = [
  (c) => `Crevaison à ${c.label} ? SOS Pneus 24/7 envoie un technicien avec un véhicule équipé et du stock de pneus, de jour comme de nuit.`,
  (c) => `À ${c.label}, plus besoin de chercher un garage ouvert : on répare ou on remplace votre pneu directement là où est la voiture.`,
  (c) => `Un pneu à plat devant chez vous à ${c.label}, sur un parking ou au bord de la route ? Un appel suffit, on se déplace avec ou sans rendez-vous.`,
  (c) => `${c.label} fait partie de nos zones d'intervention rapide : réparation de crevaison, pneu neuf ou d'occasion, tout est fait sur place.`,
];
const B = [
  (c, r) => `Depuis ${BIZ.city}, nos techniciens rejoignent ${c.label} par ${r}. Le délai dépend du trafic : on vous le donne à l'appel.`,
  (c, r) => `Nos véhicules circulent ${c.d.in} par ${r} et arrivent à ${c.label} avec les outils pour démonter, monter et équilibrer.`,
  (c, r) => `Que vous soyez près de ${r} ou dans une rue calme de ${c.label}, on vient jusqu'à votre voiture.`,
];
for (const c of CITIES) {
  const d = c.d, nb = near(c), cp = c.cp[0] || d.code;
  const cr = [H, ['Pneu crevé : zones', '/pneu-creve/'], [`${d.name} (${d.code})`, d.url], [c.label, c.url]];
  const rs = [...d.roads].sort((a, b) => hash(c.code + a) - hash(c.code + b)).slice(0, 2);
  const faq = [
    [`Vous intervenez la nuit à ${c.label} ?`, `Oui, 24h/24 et 7j/7 à ${c.label} (${c.cp.join(', ') || d.code}), jours fériés compris.`],
    [`Vous avez des pneus neufs et d'occasion pour ${c.label} ?`, "Nos véhicules transportent un stock de pneus neufs et d'occasion. Donnez-nous la dimension au téléphone pour qu'on vérifie."],
    [`Combien coûte un dépannage pneu à ${c.label} ?`, "Le prix dépend de l'intervention et du pneu choisi. Il est annoncé avant l'intervention."],
    [`Vous allez aussi autour de ${c.label} ?`, `Oui, notamment à ${listFr(nb.slice(0, 5).map((x) => x.label))}.`],
  ];
  add({
    path: c.url, nav: 'zones', crumbs: cr,
    title: `Pneu crevé ${c.label} (${cp}) · dépannage 24/7 | SOS Pneus`,
    desc: `Pneu crevé à ${c.label} ? SOS Pneus 24/7 se déplace jour et nuit : réparation, changement de pneu, pneus neufs et d'occasion posés sur place, 24h/24.`,
    schema: [qaSchema(faq), { '@context': 'https://schema.org', '@type': 'Service', name: `Dépannage pneu ${c.label}`, provider: { '@id': `${BIZ.domain}/#sos` }, areaServed: { '@type': 'City', name: c.label, address: { '@type': 'PostalAddress', postalCode: c.cp[0], addressLocality: c.label, addressCountry: 'FR' } }, url: BIZ.domain + c.url }],
    body: `${hero({ crumbs: cr, label: `${c.label} · ${cp}`, h1: `Pneu crevé à <em>${esc(c.label)}</em>`, sub: esc(pick(A, c.code)(c)) })}
${facts()}
<section class="s"><div class="wrap"><div class="title"><span class="label">À ${esc(c.label)}</span><h2>Nos interventions à ${esc(c.label)}</h2></div>${tiles(d, c)}</div></section>
<section class="s s-grey"><div class="wrap cols"><div class="prose"><h2>Dépannage pneu à ${esc(c.label)} et autour</h2>
<p>${esc(pick(A, c.code, 1)(c))}</p><p>${esc(pick(B, c.code)(c, listFr(rs)))}${c.arr || c.pop < 5000 ? '' : ` ${esc(c.label)} compte ${fmt(c.pop)} habitants : crevaisons et pneus abîmés y arrivent à toute heure.`}</p>
<p>On intervient aussi ${c.arr ? 'dans les arrondissements voisins' : 'dans les communes voisines'} : ${nb.map((x) => { const pg = pageOf(x); return pg ? `<a href="${pg.url}">${esc(pg.label)}</a>` : esc(x.label); }).join(', ')}.</p>
<p>Besoin d'un pneu ? Choisissez un <a href="${svcUrl(SERVICES[2], d)}">pneu neuf</a> ou un <a href="${svcUrl(SERVICES[3], d)}">pneu d'occasion contrôlé</a>, monté et équilibré sur place.</p>${warn()}</div>${aside()}</div></section>
<section class="s s-black"><div class="wrap cols"><div><div class="title"><span class="label">Le plus rapide</span><h2>Votre position en un geste</h2></div>${steps(`à ${c.label}`)}</div>${reach()}</div></section>
<section class="s s-grey"><div class="wrap"><div class="title"><span class="label">Zone d'intervention</span><h2>${esc(c.label)} et toute l'Île-de-France</h2></div>${mapBlock(d.code)}</div></section>
${formSection('', `Devis à ${esc(c.label)}`)}
${qaSection(faq, `Pneu crevé à ${esc(c.label)} : FAQ`, false)}
${moreLinks(`Autour de ${esc(c.label)}`, [...nb.map(pageOf).filter(Boolean).slice(0, 5).map((x) => [`Pneu crevé ${x.label}`, x.url]), [`Pneu crevé ${d.in}`, d.url]])}
${callBand(`Pneu crevé à ${esc(c.label)} ? Appelez`)}`,
  });
}

// Guide, FAQ, contact, légal, plan, merci, 404
const GUIDE = [['Je peux finir mon trajet avec un pneu à plat ?', "Non : quelques centaines de mètres suffisent pour détruire le pneu, parfois la jante. Arrêtez-vous dès que possible."], ['La bombe anti-crevaison suffit ?', "Elle peut dépanner pour un tout petit trou, mais ne remplace pas un contrôle du pneu."], ['Crevaison sur autoroute ?', "Utilisez la borne d'appel orange ou le 112 : seul le dépanneur agréé peut intervenir sur autoroute."]];
add({
  path: '/que-faire-pneu-creve/', nav: 'guide', crumbs: [H, ['Pneu crevé : que faire ?', '/que-faire-pneu-creve/']],
  title: 'Pneu crevé : que faire ? Les 5 bons gestes | SOS Pneus 24/7',
  desc: 'Pneu crevé sur la route ou au réveil : les 5 bons gestes pour rester en sécurité, les erreurs à éviter et comment être dépanné sur place en Île-de-France.',
  schema: [qaSchema(GUIDE)],
  body: `${hero({ crumbs: [H, ['Pneu crevé : que faire ?', '/que-faire-pneu-creve/']], label: 'Guide', h1: 'Pneu crevé : <em>les 5 bons gestes</em>', sub: 'Ce qu\'il faut faire, ce qu\'il faut éviter, et comment repartir vite.' })}
<section class="s"><div class="wrap cols"><div class="prose">
<h2>1. Ralentir sans freiner fort</h2><p>Le volant tire, la voiture vibre ou le voyant de pression s'allume : tenez fermement le volant, allumez les warnings et ralentissez progressivement.</p>
<h2>2. Se garer au bon endroit</h2><p>Le plus à droite possible, sur une zone plane et dégagée, loin d'un virage. Sur autoroute, sur la bande d'arrêt d'urgence.</p>
<h2>3. S'équiper et se protéger</h2><p>Gilet jaune avant de sortir, triangle à 30 mètres si c'est sans danger, passagers à l'abri derrière la glissière.</p>
<h2>4. Ne pas rouler à plat</h2><p>Rouler sur un pneu dégonflé le rend irréparable en quelques centaines de mètres.</p>
<h2>5. Appeler SOS Pneus</h2><p><a href="${TEL}">Appelez-nous</a> ou envoyez votre position sur WhatsApp. On <a href="${svcUrl(SERVICES[0])}">répare la crevaison</a> ou on <a href="${svcUrl(SERVICES[1])}">change le pneu</a> sur place, avec un <a href="${svcUrl(SERVICES[2])}">pneu neuf</a> ou <a href="${svcUrl(SERVICES[3])}">d'occasion</a>.</p>${warn()}</div>${aside()}</div></section>
${qaSection(GUIDE, 'Pneu crevé : vos questions')}${callBand()}`,
});
add({
  path: '/faq/', nav: 'faq', crumbs: [H, ['FAQ', '/faq/']],
  title: 'FAQ dépannage pneu, pneus neufs et d\'occasion | SOS Pneus 24/7',
  desc: 'Horaires, prix, pneus neufs et d\'occasion, zones, réparation de crevaison : les réponses à vos questions sur SOS Pneus 24/7.',
  schema: [qaSchema([...FAQ, ...SERVICES.flatMap((s) => s.faq)])],
  body: `${hero({ crumbs: [H, ['FAQ', '/faq/']], label: 'FAQ', h1: 'Questions <em>fréquentes</em>', sub: 'Une autre question ? Appelez-nous, on répond 24h/24.' })}
${qaSection(FAQ, 'Généralités', false)}${SERVICES.map((s, i) => qaSection(s.faq, esc(s.name), i % 2 === 0)).join('')}${callBand()}`,
});
add({
  path: '/contact/', nav: 'contact', crumbs: [H, ['Contact', '/contact/']],
  title: 'Contact et devis : dépannage pneu 24h/24 | SOS Pneus 24/7',
  desc: `Appelez SOS Pneus 24/7, écrivez sur WhatsApp ou demandez un devis en ligne. Dépannage pneu 24h/24 en Île-de-France.`,
  body: `${hero({ crumbs: [H, ['Contact', '/contact/']], label: 'Contact', h1: 'Un pneu à changer ? <em>Parlons-en</em>', sub: `Par téléphone ou sur WhatsApp, 24h/24 et 7j/7.` })}
${formSection()}
<section class="s s-black"><div class="wrap cols"><div class="prose"><h2>Nous joindre</h2><p><a class="b b-call" href="${TEL}">${icon('phone')}Appeler SOS Pneus</a></p><p>Basés à ${BIZ.city} (91), nous intervenons dans toute l'Île-de-France, 24h/24 et 7j/7, avec ou sans rendez-vous.</p></div>${reach()}</div></section>${callBand()}`,
});
add({
  path: '/mentions-legales/', noindex: true, crumbs: [H, ['Mentions légales', '/mentions-legales/']],
  title: 'Mentions légales | SOS Pneus 24/7', desc: 'Mentions légales du site sospneus247.com.',
  body: `${hero({ crumbs: [H, ['Mentions légales', '/mentions-legales/']], label: 'Informations', h1: 'Mentions légales', sub: '' })}<section class="s"><div class="wrap"><div class="prose">
<h2>Éditeur</h2><p>${BIZ.name} — ${BIZ.city}, France. Téléphone : ${BIZ.phone}.<!-- À compléter : raison sociale, SIRET, adresse, directeur de la publication. --></p>
<h2>Données personnelles</h2><p>Les informations envoyées par téléphone, WhatsApp ou formulaire servent uniquement à traiter votre demande.</p>
<h2>Crédits</h2><p>${CREDITS} Icônes : Lucide (ISC) et Simple Icons (CC0).</p></div></div></section>`,
});
add({
  path: '/plan-du-site/', crumbs: [H, ['Plan du site', '/plan-du-site/']],
  title: 'Plan du site | SOS Pneus 24/7', desc: 'Toutes les pages du site SOS Pneus 24/7 : services, départements et villes.',
  body: `${hero({ crumbs: [H, ['Plan du site', '/plan-du-site/']], label: 'Plan du site', h1: 'Plan du site', sub: '' })}<section class="s"><div class="wrap prose" style="max-width:none">
<h2>Services</h2><ul class="chips">${SERVICES.map((s) => `<li><a href="${svcUrl(s)}">${esc(s.name)}</a></li>`).join('')}</ul>
${SERVICES.map((s) => `<h3>${esc(s.name)} par département</h3><ul class="chips">${DEPTS.map((d) => `<li><a href="${svcUrl(s, d)}">${esc(d.name)}</a></li>`).join('')}</ul>`).join('')}
${DEPTS.map((d) => `<h2><a href="${d.url}">Pneu crevé ${esc(d.name)} (${d.code})</a></h2><ul class="chips">${citiesOf(d.code).map((c) => `<li><a href="${c.url}">${esc(c.label)}</a></li>`).join('')}</ul>`).join('')}
<h2>Infos</h2><ul class="chips"><li><a href="/que-faire-pneu-creve/">Pneu crevé : que faire ?</a></li><li><a href="/faq/">FAQ</a></li><li><a href="/contact/">Contact</a></li></ul></div></section>`,
});
add({ path: '/merci/', noindex: true, title: 'Demande envoyée | SOS Pneus 24/7', desc: 'Votre demande a bien été envoyée.', body: `${hero({ label: 'Merci', h1: 'Demande <em>envoyée</em>', sub: 'On vous rappelle très vite avec un prix. Si c\'est urgent, appelez directement.' })}` });
add({ path: '/404.html', file: '404.html', noindex: true, title: 'Page introuvable | SOS Pneus 24/7', desc: 'Cette page n\'existe pas.', body: `${hero({ label: 'Erreur 404', h1: 'Cette page est <em>à plat</em>', sub: 'Elle n\'existe pas ou a été déplacée. Votre pneu aussi ? On arrive.' })}` });

// ------------------------------------------------------------ écriture
const MAN = path.join(__dirname, '.generated.json');
const prev = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : [];
for (const f of prev) { const p = path.join(ROOT, f); if (fs.existsSync(p)) fs.rmSync(p); }
const dirs = [...new Set(prev.map((f) => path.dirname(f)))].sort((a, b) => b.length - a.length);
for (const dir of dirs) { const p = path.join(ROOT, dir); if (dir !== '.' && fs.existsSync(p) && !fs.readdirSync(p).length) fs.rmdirSync(p); }
const written = [];
const out = (rel, c) => { const p = path.join(ROOT, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, c); written.push(rel); };
const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) throw new Error('URL en double : ' + p.path);
  seen.add(p.path);
  p.body = p.body.replace(/>([^<]+)</g, (m, t) => '>' + t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ') + '<');
  out(p.file || path.join(p.path.slice(1), 'index.html'), layout(p).replace(/\n{2,}/g, '\n'));
}
out('assets/sos.css', fs.readFileSync(path.join(__dirname, 'assets', 'sos.css'), 'utf8'));
out('assets/sos.js', fs.readFileSync(path.join(__dirname, 'assets', 'sos.js'), 'utf8').replace('33630571760', BIZ.wa));
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => !p.noindex).map((p) => `<url><loc>${BIZ.domain}${p.path}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`);
out('robots.txt', `User-agent: *\nAllow: /\nDisallow: /_build/\n\nSitemap: ${BIZ.domain}/sitemap.xml\n`);
fs.writeFileSync(MAN, JSON.stringify(written));
if (!hasEmail) console.warn('Formulaire envoyé par WhatsApp : renseignez formEmail dans _build/lib/business.js pour un envoi par e-mail.');
if (!hasReviews) console.warn('Avis Google non affichés : renseignez google.rating / count / maps.');
console.log(`${pages.length} pages générées (${CITIES.length} villes, ${SERVICES.length * DEPTS.length} services × départements).`);

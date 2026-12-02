# SOS Pneus 24/7 — site web

Site statique multi-pages (1 366 pages), identité propre à SOS Pneus 24/7 (noir, blanc, turquoise, cramoisi, League Spartan).
Généré par `_build/build.js` (Node.js, sans dépendance).

## Modifier
- Contenu : `_build/lib/business.js` — services, départements, FAQ, **`formEmail`** (active le formulaire de devis), **`google`** (note, nombre et lien des avis Google), `adsId` / `ga4` (mesure).
- Style : `_build/assets/sos.css` · Script : `_build/assets/sos.js`
- Régénérer : `node _build/build.js`

## Pages
- `/services/` + 7 services (`/services/pneus-neufs/`…) + 56 pages service × département (`/services/pneus-neufs/essonne-91/`…)
- `/pneu-creve/` + 8 départements (`/pneu-creve/essonne-91/`) + 1 285 communes, une page chacune (`/pneu-creve/essonne-91/draveil/`…)
- `/que-faire-pneu-creve/`, `/faq/`, `/contact/`, `/plan-du-site/`, `/mentions-legales/`, `/merci/`, `/404.html`

## Mise en ligne
Le site actuel est fait avec le constructeur GoDaddy, qui n'accepte pas de fichiers. Héberger ces fichiers chez un hébergeur
classique (GoDaddy cPanel, Hostinger, Netlify, Cloudflare Pages…) puis faire pointer le domaine sospneus247.com dessus.

Photos de détail : Wikimedia Commons (crédits en pied de page). Icônes : Lucide (ISC), Simple Icons (CC0).

// Bannière cookies + Google Consent Mode v2 (CNIL : refuser aussi simple qu'accepter,
// rien de non essentiel avant le choix, choix modifiable à tout moment, redemandé après 6 mois).
// headScript() : à placer AVANT le snippet GTM. banner() : juste avant </body>.
// Un lien/bouton avec l'attribut data-cc rouvre la bannière (pied de page).

const KEY = 'cc_v1';
const SIX_MONTHS = 1000 * 60 * 60 * 24 * 182;

function headScript() {
  return `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}(function(){var g={ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'},c=null;try{c=JSON.parse(localStorage.getItem('${KEY}'))}catch(e){}if(c&&Date.now()-c.t>${SIX_MONTHS})c=null;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true);if(c&&c.v==='y')gtag('consent','update',g);window.__cc=c})();</script>`;
}

// theme : { bg, text, muted, line, accent, accentText, radius, font }
function banner(t) {
  const css = `#cc{position:fixed;z-index:2147483000;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top,0px));bottom:auto;max-width:440px;margin:0 auto;background:${t.bg};color:${t.text};border:1px solid ${t.line};border-radius:${t.radius};box-shadow:0 12px 40px rgba(0,0,0,.35);padding:12px 14px;font:400 13.5px/1.45 ${t.font}}#cc[hidden]{display:none}#cc h2{display:none}#cc p{margin:0 0 10px;color:${t.muted}}#cc p a{color:inherit;text-decoration:underline}#cc .cc-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}#cc button{appearance:none;font:inherit;font-weight:700;font-size:14px;min-height:40px;border-radius:${t.radius};cursor:pointer;border:1.5px solid ${t.accent};padding:0 12px}#cc .cc-n{background:transparent;color:${t.text}}#cc .cc-y{background:${t.accent};color:${t.accentText}}#cc button:focus-visible{outline:3px solid ${t.accent};outline-offset:2px}@media (min-width:700px){#cc{top:auto;left:20px;right:auto;bottom:20px;margin:0;padding:18px 18px 16px;font-size:14.5px}#cc h2{display:block;font:inherit;font-weight:700;font-size:15.5px;margin:0 0 6px;color:${t.text}}#cc p{margin-bottom:14px}#cc button{min-height:46px;font-size:15px}}`;
  const js = `(function(){var b=document.getElementById('cc');if(!b)return;var g={ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'},d={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};function save(v){try{localStorage.setItem('${KEY}',JSON.stringify({v:v,t:Date.now()}))}catch(e){}gtag('consent','update',v==='y'?g:d);dataLayer.push({event:'consent_update',consent_choice:v==='y'?'accepte':'refuse'});b.hidden=true}b.querySelector('.cc-y').onclick=function(){save('y')};b.querySelector('.cc-n').onclick=function(){save('n')};if(!window.__cc)b.hidden=false;document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-cc]');if(a){e.preventDefault();b.hidden=false;b.querySelector('.cc-n').focus()}})})();`;
  return `<style>${css}</style>
<div id="cc" role="dialog" aria-labelledby="cc-t" aria-describedby="cc-d" hidden><h2 id="cc-t">Cookies</h2><p id="cc-d">Avec votre accord, des cookies Google (Analytics et Ads) mesurent l'audience et l'efficacité de nos annonces. Refuser n'empêche pas d'appeler ni d'utiliser le site. Modifiable à tout moment via « Gérer les cookies » en bas de page. <a href="/mentions-legales/#cookies">En savoir plus</a></p><div class="cc-b"><button type="button" class="cc-n">Tout refuser</button><button type="button" class="cc-y">Tout accepter</button></div></div>
<script>${js}</script>`;
}

const legal = (siteName) => `<h2 id="cookies">Cookies</h2><p>${siteName} n'utilise aucun cookie publicitaire ou de mesure d'audience sans votre accord. Si vous cliquez sur « Tout accepter », Google Analytics (mesure d'audience) et Google Ads (mesure des appels et demandes issus de nos annonces) peuvent déposer des cookies. Si vous refusez, ces outils ne déposent pas de cookies et ne transmettent que des signaux anonymes sans identifiant. Votre choix est conservé 6 mois sur votre appareil, puis vous est redemandé. Vous pouvez le modifier à tout moment : <a href="#" data-cc>gérer les cookies</a>.</p>`;

module.exports = { headScript, banner, legal };

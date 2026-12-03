/* SOS Pneus 24/7 — interactions (sans dépendance) */
(function () {
  var d = document, WA = 'https://wa.me/33630571760?text=';
  var panel = d.getElementById('panel'), opener = d.querySelector('[data-open-menu]');
  function menu(open) {
    if (!panel) return;
    panel.classList.toggle('open', open); d.body.style.overflow = open ? 'hidden' : '';
    if (opener) opener.setAttribute('aria-expanded', open);
  }
  d.querySelectorAll('[data-open-menu]').forEach(function (b) { b.addEventListener('click', function () { menu(true); }); });
  d.querySelectorAll('[data-close-menu]').forEach(function (b) { b.addEventListener('click', function () { menu(false); }); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });

  /* Position GPS -> WhatsApp */
  d.querySelectorAll('.js-geo').forEach(function (b) {
    b.addEventListener('click', function () {
      var msg = d.querySelector('.reach-msg');
      var plain = function () { location.href = WA + encodeURIComponent("Bonjour SOS Pneus, j'ai un pneu crevé, je suis à "); };
      if (!navigator.geolocation) return plain();
      if (msg) msg.textContent = 'Recherche de votre position…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var url = 'https://maps.google.com/?q=' + p.coords.latitude.toFixed(6) + ',' + p.coords.longitude.toFixed(6);
        location.href = WA + encodeURIComponent("Bonjour SOS Pneus, j'ai un pneu crevé. Ma position : " + url);
      }, function () { if (msg) msg.textContent = 'Position refusée : indiquez votre adresse dans WhatsApp.'; plain(); }, { enableHighAccuracy: true, timeout: 9000 });
    });
  });

  /* Formulaire en fenêtre */
  var dlg = d.getElementById('lead-dialog');
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open-form]');
    if (!b) return;
    if (!dlg || typeof dlg.showModal !== 'function') return; // lien de repli vers /contact/
    e.preventDefault(); menu(false);
    var s = b.getAttribute('data-service'), sel = dlg.querySelector('select[name="Service"]');
    if (s && sel) sel.value = s;
    dlg.showModal(); d.body.style.overflow = 'hidden';
  });
  if (dlg) {
    dlg.addEventListener('close', function () { d.body.style.overflow = ''; });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('[data-close-form]').forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  }
  d.querySelectorAll('[data-lead-form]').forEach(function (f) {
    var pg = f.querySelector('[data-page]'); if (pg) pg.value = location.href;
    f.addEventListener('submit', function () { var b = f.querySelector('.f-submit'); if (b) { b.disabled = true; b.textContent = 'Envoi en cours…'; } });
  });
  d.querySelectorAll('.f-geo').forEach(function (b) {
    b.addEventListener('click', function () {
      var input = d.getElementById(b.getAttribute('data-geo')), msg = b.closest('.f-field').querySelector('small');
      if (!navigator.geolocation) return;
      msg.textContent = 'Recherche de votre position…';
      navigator.geolocation.getCurrentPosition(function (p) {
        input.value = (input.value ? input.value + ' — ' : '') + 'GPS : https://maps.google.com/?q=' + p.coords.latitude.toFixed(6) + ',' + p.coords.longitude.toFixed(6);
        msg.textContent = 'Position ajoutée.';
      }, function () { msg.textContent = 'Position refusée : tapez votre adresse.'; });
    });
  });

  /* Mesure : événements envoyés à Google Tag Manager (balises Google Ads configurées dans GTM) */
  function push(n, a) {
    window.dataLayer = window.dataLayer || [];
    var z = a.closest('header,footer,section,.sos-bar,.panel');
    window.dataLayer.push({ event: n, link_url: a.href, link_location: z ? (z.className.split(' ')[0] || z.tagName.toLowerCase()) : 'page', page_path: location.pathname });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('tel:') === 0) push('clic_appel', a);
    else if (h.indexOf('wa.me') > -1 || h.indexOf('whatsapp') > -1) push('clic_whatsapp', a);
  });
})();

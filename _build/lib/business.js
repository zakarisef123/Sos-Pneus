// SOS Pneus 24/7 — données de l'entreprise, services et départements.
// Contenu propre à SOS Pneus (ne pas recopier celui d'un autre site).

const BIZ = {
  name: 'SOS Pneus 24/7',
  short: 'SOS Pneus',
  domain: 'https://sospneus247.com',
  phone: '06 30 57 17 60',
  phoneIntl: '+33630571760',
  wa: '33630571760',
  city: 'Draveil',
  geo: { lat: 48.6847, lng: 2.4147 },
  // E-mail qui reçoit les demandes du formulaire (FormSubmit). Vide = formulaire remplacé par Appel / WhatsApp.
  formEmail: '',
  // Avis Google : renseigner note, nombre et lien pour afficher la section avis (rien n'est inventé).
  google: { rating: '', count: 0, maps: '', reviews: [] },
  // Mesure : tout passe par Google Tag Manager (conteneur ci-dessous). Les balises Google Ads
  // (AW-17653868205 : clic appel, clic WhatsApp, appels depuis le site) sont configurées dans GTM,
  // pas dans le code. Le site envoie seulement des événements dataLayer : clic_appel, clic_whatsapp.
  gtm: 'GTM-P5CN637X',
};

const SERVICES = [
  {
    slug: 'reparation-pneu-creve', icon: 'wrench', photo: 'crevaison',
    name: 'Réparation de pneu crevé', tag: 'Crevaison',
    h1: 'Réparation de pneu crevé sur place',
    title: 'Réparation de pneu crevé sur place, 24h/24',
    desc: 'Pneu crevé ? SOS Pneus 24/7 répare votre crevaison sur place, à domicile, au bureau ou sur la route, partout en Île-de-France, jour et nuit.',
    hook: 'Clou, vis, fuite lente : on contrôle le pneu sur place et on le répare quand il est réparable.',
    points: ['Diagnostic du pneu sur place', 'Réparation si le trou est sur la bande de roulement', 'Regonflage à la bonne pression', 'Sinon, remplacement immédiat (neuf ou occasion)'],
    text: [
      ['Réparable ou pas ?', "Un trou de petite taille sur la bande de roulement se répare. Un flanc entaillé, une hernie ou un pneu qui a roulé à plat ne se répare pas : la structure est touchée. Le technicien vous montre ce qu'il voit avant de vous proposer une solution."],
      ['Si le pneu est à changer', "Pas besoin d'attendre une commande : nos véhicules transportent des pneus neufs et d'occasion. On vous propose une solution adaptée à votre budget et on la monte sur place."],
      ['Ce qu\'il faut éviter', "Ne roulez pas sur un pneu à plat, même quelques centaines de mètres : la carcasse s'écrase et le pneu devient irrécupérable. Mettez-vous en sécurité et appelez."],
    ],
    faq: [
      ['Vous réparez tous les pneus crevés ?', "Seulement ceux qui peuvent l'être en sécurité : petit trou sur la bande de roulement, pneu qui n'a pas roulé à plat. Sinon, on le remplace sur place."],
      ['La réparation tient longtemps ?', "Une réparation faite dans les règles, sur un pneu réparable, permet de continuer à rouler normalement. Le technicien vous dit sur place si c'est le cas."],
      ['Je ne sais pas ce qui a crevé le pneu, c\'est grave ?', "Pas besoin de le savoir : le technicien cherche la fuite (clou, vis, valve, jante) et vous explique."],
    ],
  },
  {
    slug: 'changement-pneu', icon: 'disc-3', photo: 'atelier',
    name: 'Changement de pneu', tag: 'Remplacement',
    h1: 'Changement de pneu sur place',
    title: 'Changement de pneu sur place, sans rendez-vous',
    desc: 'Pneu éclaté, entaillé ou usé ? SOS Pneus 24/7 change votre pneu sur place avec ou sans rendez-vous, partout en Île-de-France, 24h/24 et 7j/7.',
    hook: 'Pneu éclaté ou abîmé : on remplace le pneu là où est votre voiture, avec un pneu neuf ou d\'occasion.',
    points: ['Pneus neufs ou d\'occasion en stock', 'Démontage et montage sur place', 'Équilibrage de la roue', 'Avec ou sans rendez-vous'],
    text: [
      ['Un remplacement complet, sur site', "Démontage de la roue, dépose du vieux pneu, montage du nouveau, équilibrage et remontage : tout est fait sur place grâce à nos véhicules équipés. Vous n'avez pas à déplacer la voiture."],
      ['Neuf ou occasion, à vous de choisir', "On vous propose un pneu neuf de marque ou un pneu d'occasion contrôlé, selon votre budget. Donnez-nous la dimension inscrite sur le flanc (par exemple 205/55 R16) pour qu'on prépare le bon pneu."],
      ['Le bon conseil', "Si l'usure de l'autre pneu du même essieu est très différente, on vous le signale : deux pneus homogènes, c'est une voiture qui freine et tient mieux la route."],
    ],
    faq: [
      ['Vous avez ma dimension de pneu ?', "Nos véhicules transportent un stock de pneus neufs et d'occasion dans les dimensions courantes. Donnez-nous la dimension au téléphone pour qu'on vérifie."],
      ['Je peux prendre rendez-vous ?', "Oui, avec ou sans rendez-vous : pour une urgence on part tout de suite, sinon on fixe l'heure qui vous arrange."],
      ['Vous changez les pneus à domicile ?', "Oui, chez vous, au bureau, sur un parking ou au bord de la route, partout en Île-de-France."],
    ],
  },
  {
    slug: 'pneus-neufs', icon: 'package', photo: 'neufs-rayon',
    name: 'Pneus neufs', tag: 'Vente et pose',
    h1: 'Pneus neufs livrés et posés sur place',
    title: 'Pneus neufs toutes marques, posés à domicile',
    desc: 'Achetez vos pneus neufs toutes marques au meilleur prix et faites-les poser sur place, à domicile ou au travail, partout en Île-de-France.',
    hook: 'Un large choix de pneus neufs toutes marques, au meilleur prix, posés là où vous êtes.',
    points: ['Toutes marques, tous budgets', 'Pose et équilibrage compris sur place', 'Été, hiver ou 4 saisons', 'Conseil sur la bonne dimension'],
    text: [
      ['Le pneu adapté à votre voiture', "Dites-nous la dimension et l'indice inscrits sur le flanc de votre pneu actuel : on vous propose plusieurs marques et plusieurs prix, du premier prix au premium."],
      ['Pose à domicile', "Une fois le pneu choisi, on vient le poser chez vous ou sur votre lieu de travail : démontage, montage, équilibrage. Pas de centre auto, pas d'attente."],
      ['Été, hiver ou 4 saisons', "Vous hésitez ? Pour rouler surtout en ville en Île-de-France, un pneu été ou 4 saisons suffit dans la plupart des cas. On vous conseille selon votre usage."],
    ],
    faq: [
      ['Quelles marques proposez-vous ?', "Un large choix de marques, du premier prix aux grandes marques. Le choix dépend de votre dimension : appelez-nous pour connaître les disponibilités."],
      ['La pose est-elle comprise ?', "La pose sur place (montage et équilibrage) fait partie de notre service. Le prix total vous est annoncé avant l'intervention."],
      ['Je dois changer mes 4 pneus ?', "Pas forcément. On vous conseille au minimum de changer les deux pneus d'un même essieu en même temps."],
    ],
  },
  {
    slug: 'pneus-occasion', icon: 'recycle', photo: 'occasion-pile',
    name: 'Pneus d\'occasion', tag: 'Petit budget',
    h1: 'Pneus d\'occasion contrôlés et posés sur place',
    title: 'Pneus d\'occasion contrôlés, pas chers, posés sur place',
    desc: 'Des pneus d\'occasion contrôlés et testés, toutes marques, à petit prix. SOS Pneus 24/7 les pose sur place partout en Île-de-France.',
    hook: 'Des pneus d\'occasion de qualité, contrôlés un par un, pour rouler en sécurité sans se ruiner.',
    points: ['Chaque pneu contrôlé et testé', 'Profondeur de gomme vérifiée', 'Toutes marques, petits prix', 'Pose et équilibrage sur place'],
    text: [
      ['Contrôlés avant d\'être proposés', "Chaque pneu d'occasion est inspecté : profondeur de gomme, absence de coupure ou de hernie, flancs sains, réparations éventuelles. Seuls les pneus en bon état sont proposés."],
      ['La bonne solution pour dépanner', "Un pneu d'occasion permet de remplacer rapidement un pneu crevé ou éclaté à petit prix, notamment quand l'autre pneu de l'essieu est encore en bon état."],
      ['Posé sur place', "Comme pour un pneu neuf, on monte et on équilibre le pneu d'occasion directement là où est votre voiture."],
    ],
    faq: [
      ['Un pneu d\'occasion, c\'est sûr ?', "Oui, s'il est contrôlé : gomme suffisante, pas de coupure, pas de hernie, flancs en bon état. C'est ce qu'on vérifie sur chaque pneu."],
      ['Combien coûte un pneu d\'occasion ?', "Le prix dépend de la dimension et de l'état du pneu. On vous l'annonce au téléphone, avant de venir."],
      ['Vous reprenez mon vieux pneu ?', "Demandez-le au technicien lors de l'intervention."],
    ],
  },
  {
    slug: 'montage-equilibrage', icon: 'scale', photo: 'equilibrage',
    name: 'Montage et équilibrage', tag: 'Atelier mobile',
    h1: 'Montage, démontage et équilibrage de pneus sur place',
    title: 'Montage et équilibrage de pneus à domicile',
    desc: 'Vous avez déjà vos pneus ? SOS Pneus 24/7 les monte, les démonte et les équilibre sur place, à domicile ou au bureau, en Île-de-France.',
    hook: 'Vous avez acheté vos pneus ? On vient les monter et les équilibrer chez vous.',
    points: ['Démontage et montage sur jante', 'Équilibrage de chaque roue', 'Serrage au bon couple', 'Pneus été / hiver'],
    text: [
      ['Vos pneus, notre atelier mobile', "Pneus achetés en ligne ou passage été / hiver : on se déplace avec notre véhicule équipé pour démonter les anciens pneus, monter les nouveaux et équilibrer chaque roue."],
      ['Pourquoi équilibrer ?', "Une roue mal équilibrée fait vibrer le volant à vitesse élevée, use les pneus de façon irrégulière et fatigue la direction. L'équilibrage est fait à chaque montage."],
      ['Le serrage, ça compte', "Les écrous sont serrés au couple prévu par le constructeur : ni trop, ni pas assez."],
    ],
    faq: [
      ['Je fournis mes pneus, vous les montez ?', "Oui. Dites-nous combien de pneus et leur dimension, on vient les monter et les équilibrer sur place."],
      ['Vous faites le changement été / hiver ?', "Oui, sur jantes ou en démontant les pneus, selon votre équipement."],
      ['Combien de temps ça prend ?', "Comptez en général entre 30 minutes et une heure pour quatre roues, selon le véhicule."],
    ],
  },
  {
    slug: 'urgence-crevaison-24-7', icon: 'siren', photo: 'intervention-nuit',
    name: 'Urgence crevaison 24/7', tag: 'Jour et nuit',
    h1: 'Urgence crevaison 24h/24, 7j/7',
    title: 'Urgence crevaison 24h/24 et 7j/7 en Île-de-France',
    desc: 'Crevaison la nuit, le week-end ou un jour férié ? SOS Pneus 24/7 se déplace en urgence partout en Île-de-France, avec ou sans rendez-vous.',
    hook: 'De jour comme de nuit, un technicien se déplace en urgence pour remettre votre voiture sur la route.',
    points: ['Disponible 24h/24 et 7j/7', 'Nuits, week-ends et jours fériés', 'Départ immédiat', 'Réparation ou remplacement sur place'],
    text: [
      ['Une crevaison n\'attend pas', "Retour de soirée, départ très tôt, dimanche soir : notre équipe mobile répond 24h/24 et part tout de suite. Le délai d'arrivée dépend de votre localisation et du trafic, on vous le donne au téléphone."],
      ['Pendant l\'attente', "Garez-vous le plus à droite possible, allumez vos warnings, enfilez votre gilet et restez à l'abri, derrière la glissière ou sur le trottoir. Sur autoroute, utilisez la borne d'appel orange."],
      ['Sur place', "Le technicien répare la crevaison si c'est possible, sinon il remplace le pneu par un neuf ou un occasion. Vous repartez sans remorquage."],
    ],
    faq: [
      ['Vous venez vraiment la nuit ?', "Oui, 24h/24 et 7j/7, jours fériés compris."],
      ['En combien de temps arrivez-vous ?', "Cela dépend de votre localisation et du trafic. On vous donne une estimation au téléphone, avant de partir."],
      ['Et sur l\'autoroute ?', "Sur autoroute et voie rapide concédée, seul le dépanneur agréé peut intervenir (borne orange). Dès la sortie, on intervient."],
    ],
  },
  {
    slug: 'domicile-bureau-route', icon: 'truck', photo: 'cle-choc',
    name: 'À domicile, au bureau ou sur la route', tag: '100 % mobile',
    h1: 'Dépannage pneu à domicile, au bureau ou sur la route',
    title: 'Dépannage pneu à domicile, au bureau ou sur la route',
    desc: 'Service 100 % mobile : SOS Pneus 24/7 intervient chez vous, sur votre lieu de travail ou au bord de la route, partout en Île-de-France.',
    hook: 'Service 100 % mobile : on vient où est votre voiture, vous n\'avez pas à vous déplacer.',
    points: ['Chez vous, dans la rue ou l\'allée', 'Sur le parking du bureau', 'Au bord de la route', 'Avec ou sans rendez-vous'],
    text: [
      ['Où que soit la voiture', "Devant chez vous, dans une résidence, sur le parking de votre entreprise, d'un supermarché ou au bord d'une départementale : nos véhicules professionnels permettent de tout faire sur site."],
      ['Gagnez du temps', "Pas de remorquage, pas de rendez-vous au garage, pas de demi-journée perdue. Vous continuez votre journée pendant qu'on s'occupe des pneus."],
      ['Dites-nous où vous êtes', "Envoyez votre position sur WhatsApp en un geste : le technicien arrive directement au bon endroit."],
    ],
    faq: [
      ['Vous venez sur le parking de mon travail ?', "Oui. Indiquez l'adresse, l'emplacement de la voiture, son modèle et sa couleur."],
      ['Il faut être présent ?', "C'est préférable pour valider l'intervention et ouvrir le véhicule. On s'organise au téléphone selon votre situation."],
      ['Vous intervenez en parking souterrain ?', "Souvent oui : précisez-le à l'appel pour qu'on vérifie l'accès et la hauteur."],
    ],
  },
];

const DEPTS = [
  { code: '75', slug: 'paris-75', name: 'Paris', in: 'à Paris', de: 'de Paris', roads: ['le périphérique', 'les quais', 'les boulevards des Maréchaux'], zone: 'tous les arrondissements' },
  { code: '91', slug: 'essonne-91', name: 'Essonne', in: 'dans l\'Essonne', de: 'de l\'Essonne', roads: ['la N6', 'la N7', 'la N104', 'la N20', 'l\'A6'], zone: 'de Draveil, où nous sommes basés, à Évry, Corbeil, Massy et Grigny' },
  { code: '93', slug: 'seine-saint-denis-93', name: 'Seine-Saint-Denis', in: 'en Seine-Saint-Denis', de: 'de Seine-Saint-Denis', roads: ['la N2', 'la N3', 'l\'A86', 'l\'A3'], zone: 'Saint-Denis, Montreuil, Aulnay, Drancy et tout le département' },
  { code: '92', slug: 'hauts-de-seine-92', name: 'Hauts-de-Seine', in: 'dans les Hauts-de-Seine', de: 'des Hauts-de-Seine', roads: ['l\'A86', 'la N118', 'la N13', 'l\'A14'], zone: 'Nanterre, Boulogne, Courbevoie, Colombes et tout le département' },
  { code: '94', slug: 'val-de-marne-94', name: 'Val-de-Marne', in: 'dans le Val-de-Marne', de: 'du Val-de-Marne', roads: ['la N6', 'la N19', 'l\'A86', 'l\'A4'], zone: 'Créteil, Vitry, Ivry, Maisons-Alfort et tout le département' },
  { code: '78', slug: 'yvelines-78', name: 'Yvelines', in: 'dans les Yvelines', de: 'des Yvelines', roads: ['la N10', 'la N12', 'l\'A13', 'la N184'], zone: 'Versailles, Mantes, Poissy, Rambouillet et tout le département' },
  { code: '77', slug: 'seine-et-marne-77', name: 'Seine-et-Marne', in: 'en Seine-et-Marne', de: 'de Seine-et-Marne', roads: ['la N104', 'la N4', 'la N36', 'l\'A5'], zone: 'Melun, Meaux, Chelles, Fontainebleau et tout le département' },
  { code: '95', slug: 'val-d-oise-95', name: 'Val-d\'Oise', in: 'dans le Val-d\'Oise', de: 'du Val-d\'Oise', roads: ['la N184', 'la N1', 'l\'A15', 'l\'A115'], zone: 'Argenteuil, Cergy, Sarcelles, Goussainville et tout le département' },
];

const FAQ = [
  ['Vous intervenez à quelle heure ?', "24h/24 et 7j/7, avec ou sans rendez-vous, jours fériés compris."],
  ['Combien coûte une intervention ?', "Le prix dépend de l'intervention (réparation, pneu neuf ou d'occasion, montage) et de votre véhicule. Il vous est annoncé avant l'intervention."],
  ['Vous vendez des pneus ?', "Oui : pneus neufs toutes marques et pneus d'occasion contrôlés, posés sur place."],
  ['Où intervenez-vous ?', "Dans toute l'Île-de-France : Paris, Essonne, Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne, Seine-et-Marne, Yvelines et Val-d'Oise."],
  ['Comment vous indiquer ma position ?', "Le plus simple : le bouton « Ma position sur WhatsApp » envoie votre position GPS exacte."],
  ['Quels véhicules ?', "Les voitures particulières. Pour un autre type de véhicule, appelez-nous pour vérifier."],
];

module.exports = { BIZ, SERVICES, DEPTS, FAQ };

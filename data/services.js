/*
 * Soins en cabine et techniques — mêmes règles que data/products.js :
 * uniquement des informations vérifiées, rien de déduit du nom.
 *
 * Sources (relevées le 2026-11-29) :
 *  - flyer de la marque « Catalogue des techniques et soins visage » : descriptions, durées, tarifs, Bar à LED ;
 *  - https://grainedepastel.com/collections/soins-cabines : soins réalisés uniquement dans la
 *    boutique-institut de Toulouse (27 rue de la Pomme), « à partir de 45 € ».
 * Les descriptions sont reformulées. Zone, types et états de peau et préoccupations ne sont
 * renseignés que lorsque le flyer les cite (ex. « peaux mixtes à grasses », « cernes », « pores »).
 *
 * Modèle d'un soin (kind: "soin") :
 * {
 *   id, kind: "soin", name,
 *   zone: "visage",              // visage | yeux
 *   skinTypes: [], skinStates: [], concerns: [],   // mêmes référentiels que les produits
 *   options: [{ duration: "30 min", price: 45 }],  // durées et tarifs proposés
 *   booking: "",                 // modalités (ex. « avec ou sans rendez-vous »)
 *   techniques: [],              // id des techniques utilisées, seulement si la source le dit
 *   fragranceFree: null, suitableFor: [],          // précautions : jamais déduites
 *   activeIngredients: [], benefits: [], description: "",
 *   officialUrl, source, verifiedAt, informationStatus
 * }
 * Modèle d'une technique (kind: "technique") : mêmes champs, sans options ni booking ;
 * zones: [] quand la technique concerne plusieurs zones ; brandName : nom commercial cité.
 */
window.SERVICES_INFO = {
  place: "Boutique-institut Graine de Pastel, 27 rue de la Pomme, 31000 Toulouse",
  booking: "https://www.planity.com/laboratoire-graine-de-pastel-31000-toulouse",
  collectionUrl: "https://grainedepastel.com/collections/soins-cabines"
};

window.TREATMENTS = [
  {
    id: "soin-eclat", kind: "soin", name: "Soin Éclat", zone: "visage",
    skinTypes: [], skinStates: [], concerns: ["éclat"],
    options: [{ duration: "30 min", price: 45 }, { duration: "1 h", price: 90 }, { duration: "1 h 30", price: 120 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: ["Polyphénols de pastel (brevetés)"],
    benefits: ["réveille la peau", "teint plus lumineux"],
    description: "Soin qui redonne de l'éclat au teint.",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "soin-fermete-rides", kind: "soin", name: "Soin Fermeté & Rides", zone: "visage",
    skinTypes: [], skinStates: [], concerns: ["fermeté/rides"],
    options: [{ duration: "30 min", price: 45 }, { duration: "1 h", price: 90 }, { duration: "1 h 30", price: 120 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: ["Pro-collagène de pastel (breveté)"],
    benefits: ["renouvellement cellulaire", "synthèse du collagène"],
    description: "Soin qui cible la fermeté et les rides.",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "soin-anti-taches", kind: "soin", name: "Soin Anti-taches", zone: "visage",
    skinTypes: [], skinStates: [], concerns: ["taches"],
    options: [{ duration: "30 min", price: 45 }, { duration: "1 h", price: 90 }, { duration: "1 h 30", price: 120 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: ["Bioflavonoïdes de pastel (brevetés)"],
    benefits: ["taches pigmentaires moins marquées et plus petites"],
    description: "Soin des taches pigmentaires (âge, soleil, grossesse).",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "soin-purifiant-imperfections", kind: "soin", name: "Soin Purifiant Imperfections", zone: "visage",
    skinTypes: ["mixte", "grasse"], skinStates: [], concerns: ["imperfections"],
    options: [{ duration: "30 min", price: 45 }, { duration: "1 h", price: 90 }, { duration: "1 h 30", price: 120 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: [],
    benefits: ["purifie", "resserre les pores", "affine le grain de peau", "régule l'excès de sébum"],
    description: "Soin purifiant pour les peaux mixtes à grasses.",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "soin-reparation", kind: "soin", name: "Soin Réparation", zone: "visage",
    skinTypes: ["sèche alipidique"], skinStates: [], concerns: ["réparation", "inconfort", "sécheresse"],
    options: [{ duration: "30 min", price: 45 }, { duration: "1 h", price: 90 }, { duration: "1 h 30", price: 120 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: [],
    benefits: ["renforce", "apaise", "redonne du confort"],
    description: "Soin des peaux fragilisées, sèches à très sèches.",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "soin-regard-defatigue", kind: "soin", name: "Soin Regard Défatigué", zone: "yeux",
    skinTypes: [], skinStates: [], concerns: ["cernes", "poches"],
    options: [{ duration: "30 min", price: 45 }, { duration: "1 h", price: 90 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: [],
    benefits: ["anti-cernes", "anti-poches", "fermeté"],
    description: "Soin du contour de l'œil à triple action.",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "soin-lift-drainage", kind: "soin", name: "Soin Lift et Drainage Facial", zone: "visage",
    skinTypes: [], skinStates: [], concerns: ["éclat"],
    options: [{ duration: "30 min", price: 45 }],
    booking: "", techniques: [], fragranceFree: null, suitableFor: [],
    activeIngredients: [],
    benefits: ["décongestionne", "sculpte les traits", "illumine le teint"],
    description: "Soin manuel au gua sha qui relance la circulation lymphatique.",
    officialUrl: "https://grainedepastel.com/collections/soins-cabines", source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "bar-a-led", kind: "soin", name: "Bar à LED", zone: "visage",
    skinTypes: [], skinStates: [], concerns: ["éclat", "fermeté/rides", "imperfections"],
    options: [{ duration: "30 min", price: 30 }],
    booking: "Avec ou sans rendez-vous", techniques: ["led-rouge"], fragranceFree: null, suitableFor: [],
    activeIngredients: [],
    benefits: ["éclat", "traits lissés", "signes de l'âge et imperfections atténués"],
    description: "Démaquillage, séance de LED rouge, puis application par la dermo-consultante de la routine adaptée à la peau (sérum, contour des yeux, crème).",
    officialUrl: "", source: "flyer de la marque (absent de la collection en ligne)", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  }
];

window.TECHNIQUES = [
  {
    id: "electrophorese", kind: "technique", name: "Électrophorèse & Ionophorèse", zones: ["visage"],
    skinTypes: [], skinStates: [], concerns: ["hydratation", "déshydratation"],
    benefits: ["meilleure pénétration des actifs", "hydratation ciblée"],
    description: "Un micro-courant fait pénétrer les actifs cosmétiques à travers la barrière cutanée.",
    source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "cryotherapie", kind: "technique", name: "Cryothérapie ciblée", zones: ["visage", "yeux"],
    skinTypes: [], skinStates: [], concerns: ["poches", "cernes", "fermeté/rides"],
    benefits: ["effet tenseur immédiat", "poches et cernes réduits", "microcirculation stimulée", "peau raffermie"],
    description: "Froid intense appliqué de façon très localisée.",
    source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "dermabrasion", kind: "technique", name: "Peeling par dermabrasion", zones: ["visage"],
    skinTypes: [], skinStates: [], concerns: ["imperfections", "éclat", "fermeté/rides"],
    benefits: ["grain de peau lissé", "pores resserrés", "ridules et cicatrices atténuées", "peau plus douce et lumineuse"],
    description: "Exfoliation mécanique qui favorise ensuite la pénétration des actifs.",
    source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "microcirculation", kind: "technique", name: "Microcirculation", zones: ["visage", "yeux"],
    skinTypes: [], skinStates: [], concerns: ["cernes", "rougeurs", "éclat"],
    benefits: ["peau oxygénée", "cernes et rougeurs atténués", "teint terne réveillé"],
    description: "Un courant spécifique relance la microcirculation sanguine.",
    source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "electrostimulation", kind: "technique", name: "Électrostimulation musculaire", zones: ["visage"],
    skinTypes: [], skinStates: [], concerns: ["fermeté/rides"],
    benefits: ["tonification", "effet tenseur", "lutte contre le relâchement cutané"],
    description: "Stimulation des muscles du visage pour un effet raffermissant global.",
    source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  },
  {
    id: "led-rouge", kind: "technique", name: "Lumière LED rouge (photobiomodulation)", brandName: "Technologie Lucibel", zones: ["visage"],
    skinTypes: [], skinStates: [], concerns: ["fermeté/rides", "imperfections"],
    benefits: ["rides lissées", "ovale raffermi", "pores resserrés", "sébum régulé"],
    description: "Lumière rouge à 635 nm qui relance la production de collagène, d'élastine et d'acide hyaluronique.",
    source: "flyer de la marque", verifiedAt: "2026-11-29", informationStatus: "vérifié"
  }
];

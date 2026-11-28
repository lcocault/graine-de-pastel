/*
 * Règles de composition des routines, d'après les cours CAP Esthétique :
 *  - « Vente – Produits de soin visage » : § 6 Construire une routine, § 8 Règles de conseil, § 11 Vente additionnelle ;
 *  - « Vente – Produits d'hygiène » : § 7 Règles de conseil, § 10 Produits complémentaires ;
 *  - « Les types et états de peaux », « La peau normale », « La peau sèche alipidique », « La peau séborrhéique » ;
 *  - « Les masques », « Les produits gommants ».
 *
 * Chaque étape décrit les produits candidats (select) :
 *   zone, category : valeurs acceptées (voir data/products.js) ;
 *   area           : sous-zone du produit ("mains", "pieds" ; absent = aucune) ;
 *   concerns       : true = tenir compte des préoccupations de la cliente ;
 *   moment         : "matin" ou "soir" (écarte les produits réservés à l'autre moment) ;
 *   prefer         : { champ: [valeurs] } donne un léger avantage (ex. texture).
 * Le site choisit le produit le mieux noté : préoccupation indiquée par la marque (+3 chacune),
 * type de peau indiqué par la marque (+2), produit dédié au moment (+4 s'il est déjà pertinent), préférence (+1).
 * À égalité, le moins cher. Une étape sans "select" affiche seulement le texte "missing".
 */
window.ROUTINE_RULES = {
  visage: {
    title: "Routine visage",
    moments: [
      {
        name: "Matin",
        steps: [
          { label: "Nettoyant doux", select: { zone: ["visage"], category: ["nettoyant"] } },
          { label: "Lotion", optional: "si souhaitée", select: { zone: ["visage"], category: ["tonique"] } },
          { label: "Sérum adapté", select: { zone: ["visage"], category: ["sérum"], concerns: true } },
          { label: "Crème de jour", select: { zone: ["visage"], category: ["crème"], concerns: true, moment: "matin" } },
          { label: "Protection solaire", missing: "Pas de protection solaire dans la gamme relevée : conseiller un produit adapté (indice 30, ou 50+ pour une très haute protection)." }
        ]
      },
      {
        name: "Soir",
        steps: [
          { label: "Démaquillant", optional: "si maquillage", select: { zone: ["visage"], category: ["démaquillant"], prefer: { texture: ["huile", "baume"] } } },
          { label: "Nettoyant visage", select: { zone: ["visage"], category: ["nettoyant"] } },
          { label: "Lotion", optional: "si souhaitée", select: { zone: ["visage"], category: ["tonique"] } },
          { label: "Sérum adapté", select: { zone: ["visage"], category: ["sérum"], concerns: true } },
          { label: "Crème de nuit ou soin hydratant", select: { zone: ["visage"], category: ["crème"], concerns: true, moment: "soir" } }
        ]
      },
      {
        name: "En complément",
        steps: [
          { label: "Gommage ou masque", optional: "selon la tolérance et le mode d'emploi, en général une fois par semaine", select: { zone: ["visage"], category: ["masque/gommage"], concerns: true } },
          { label: "Soin contour des yeux", optional: "si souhaité", select: { zone: ["yeux"] } }
        ]
      }
    ]
  },

  corps: {
    title: "Routine corps",
    moments: [
      {
        name: "Au quotidien",
        steps: [
          { label: "Produit lavant (douche)", select: { zone: ["hygiène/fragrance"], category: ["nettoyant"], prefer: { texture: ["crème"] } } },
          { label: "Soin du corps après la douche", optional: "si la peau en ressent le besoin", select: { zone: ["corps"], category: ["soin corps", "baume"], concerns: true, prefer: { texture: ["baume", "crème"] } } }
        ]
      },
      {
        name: "En complément",
        steps: [
          { label: "Lavage des mains", optional: "lavages fréquents", select: { zone: ["hygiène/fragrance"], category: ["nettoyant"], area: "mains" } },
          { label: "Soin des mains", optional: "après le lavage", select: { zone: ["corps"], area: "mains", concerns: true } },
          { label: "Soin des pieds", optional: "si besoin", select: { zone: ["corps"], area: "pieds" } },
          { label: "Gommage du corps", optional: "selon la tolérance, en général une fois par semaine", select: { zone: ["corps"], category: ["masque/gommage"] } }
        ]
      }
    ],
    advice: [
      "Si la peau tiraille après la douche, choisir un produit lavant doux, adapté aux peaux sèches et sensibles.",
      "Compléter le lavage par un soin du corps si la cliente en ressent le besoin.",
      "En cas de lavages des mains fréquents, compléter par une crème pour les mains."
    ],
    /* Conseils corps par type de peau. */
    skinAdvice: {
      "sèche": "Peau sèche : produit lavant doux (crème de douche, savon surgras), douche tiède et courte, bien sécher la peau, puis soin nourrissant.",
      "sèche/alipidique": "Peau sèche alipidique : éviter savons et détergents décapants ; privilégier un produit lavant doux puis un soin relipidant.",
      "sensible": "Peau sensible : formules douces, vérifier les intolérances connues ; gommage seulement selon la tolérance.",
      "tendance atopique": "Peau à tendance atopique : soins relipidants pour restaurer la barrière cutanée. En cas d'eczéma, de poussée ou de doute, demander l'avis d'un professionnel de santé."
    }
  },

  /* Besoin retenu par défaut quand aucune préoccupation n'est choisie (cours : « Les types et états de peaux »). */
  defaultConcerns: {
    "normale": ["hydratation"],
    "sèche": ["hydratation", "réparation"],
    "sèche/alipidique": ["réparation", "hydratation"],
    "mixte": ["imperfections"],
    "grasse": ["imperfections"],
    "sensible": ["réparation"],
    "tendance atopique": ["réparation"],
    "mature": ["fermeté/rides", "éclat"]
  },

  /* Conseils visage par type de peau (cours CAP, reformulés). */
  skinAdvice: {
    "normale": "Peau équilibrée : entretenir l'hydratation et protéger. Gommage et masque adaptés une fois par semaine.",
    "sèche": "Nourrir et hydrater. Nettoyage doux, sans savon ni lotion alcoolisée ; bien sécher la peau après le lavage ; masque crème une fois par semaine ; protection solaire indispensable.",
    "sèche/alipidique": "Reconstituer le film hydrolipidique : nettoyant doux (lait ou crème), lotion sans alcool, soin de nuit riche (éventuellement en cure, 3 soirs par semaine), masque crème qui ne sèche pas. Éviter savons, détergents, masques terreux et lotions alcoolisées.",
    "mixte": "Rééquilibrer : zone T plus grasse, joues normales à sèches. Adapter les soins à chaque zone, par exemple un masque purifiant sur la zone T seulement.",
    "grasse": "Réguler le sébum sans décaper : nettoyer matin et soir avec un produit doux, gommage non abrasif s'il n'y a pas d'acné, masque purifiant (argile, kaolin), crème légère. En cas d'acné importante, orienter vers un dermatologue.",
    "sensible": "Apaiser, protéger et restaurer la barrière cutanée. Privilégier des formules douces ; gommage seulement selon la tolérance.",
    "tendance atopique": "Restaurer la barrière cutanée avec des soins relipidants. En cas d'eczéma, de poussée ou de doute, demander l'avis d'un professionnel de santé.",
    "mature": "Repulper, nourrir et redonner du tonus ; la peau mature est souvent sèche aussi."
  },

  /* Règles de conseil communes (cours « Vente – Produits de soin visage » § 8 et « Vente – Produits d'hygiène » § 7). */
  general: [
    "Demander à la cliente ses sensibilités ou allergies connues avant de conseiller.",
    "Lire le mode d'emploi et les précautions de chaque produit sur sa fiche (fréquence, moment d'utilisation) et les expliquer.",
    "Ne pas promettre de résultat médical ; orienter vers un professionnel de santé en cas de problème cutané suspect ou persistant."
  ]
};

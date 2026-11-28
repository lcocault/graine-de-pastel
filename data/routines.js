/*
 * Règles de composition des routines, d'après les cours CAP Esthétique :
 *  - « Vente – Produits de soin visage » : § 6 Construire une routine, § 8 Règles de conseil, § 11 Vente additionnelle ;
 *  - « Vente – Produits d'hygiène » : § 7 Règles de conseil, § 10 Produits complémentaires ;
 *  - « Les types et états de peaux », « La peau normale », « La peau sèche alipidique », « La peau séborrhéique » ;
 *  - « Les masques », « Les produits gommants », « Les produits nettoyants », « Les produits de soin ».
 *
 * Chaque étape a un identifiant (id, utilisé par concernRules) et décrit les produits candidats (select) :
 *   zone, category           : valeurs acceptées (voir data/products.js) ;
 *   area                     : sous-zone du produit ("mains", "pieds" ; absent = aucune) ;
 *   adapterALaPreoccupation  : true = choisir le produit selon la préoccupation de la cliente
 *                              (celle du conseiller, sinon le besoin par défaut de son type de peau) ;
 *   moment                   : "matin" ou "soir" (écarte les produits réservés à l'autre moment) ;
 *   prefer                   : { champ: [valeurs] } donne un léger avantage (ex. texture).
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
          { id: "nettoyant", label: "Nettoyant doux", select: { zone: ["visage"], category: ["nettoyant"] } },
          { id: "lotion", label: "Lotion", optional: "si souhaitée", select: { zone: ["visage"], category: ["tonique"] } },
          { id: "serum", label: "Sérum adapté", select: { zone: ["visage"], category: ["sérum"], adapterALaPreoccupation: true } },
          { id: "creme-jour", label: "Crème de jour", select: { zone: ["visage"], category: ["crème"], adapterALaPreoccupation: true, moment: "matin" } },
          { id: "solaire", label: "Protection solaire", missing: "Pas de protection solaire dans la gamme relevée : conseiller un produit adapté (indice 30, ou 50+ pour une très haute protection)." }
        ]
      },
      {
        name: "Soir",
        steps: [
          { id: "demaquillant", label: "Démaquillant", optional: "si maquillage", select: { zone: ["visage"], category: ["démaquillant"], prefer: { texture: ["huile", "baume"] } } },
          { id: "nettoyant", label: "Nettoyant visage", select: { zone: ["visage"], category: ["nettoyant"] } },
          { id: "lotion", label: "Lotion", optional: "si souhaitée", select: { zone: ["visage"], category: ["tonique"] } },
          { id: "serum", label: "Sérum adapté", select: { zone: ["visage"], category: ["sérum"], adapterALaPreoccupation: true } },
          { id: "creme-nuit", label: "Crème de nuit ou soin hydratant", select: { zone: ["visage"], category: ["crème"], adapterALaPreoccupation: true, moment: "soir" } }
        ]
      },
      {
        name: "En complément",
        steps: [
          { id: "masque", label: "Gommage ou masque", optional: "selon la tolérance et le mode d'emploi, en général une fois par semaine", select: { zone: ["visage"], category: ["masque/gommage"], adapterALaPreoccupation: true } },
          { id: "contour-yeux", label: "Soin contour des yeux", optional: "si souhaité", select: { zone: ["yeux"] } }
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
          { id: "lavant", label: "Produit lavant (douche)", select: { zone: ["hygiène/fragrance"], category: ["nettoyant"], prefer: { texture: ["crème"] } } },
          { id: "soin-corps", label: "Soin du corps après la douche", optional: "si la peau en ressent le besoin", select: { zone: ["corps"], category: ["soin corps", "baume"], adapterALaPreoccupation: true, prefer: { texture: ["baume", "crème"] } } }
        ]
      },
      {
        name: "En complément",
        steps: [
          { id: "lavage-mains", label: "Lavage des mains", optional: "lavages fréquents", select: { zone: ["hygiène/fragrance"], category: ["nettoyant"], area: "mains" } },
          { id: "soin-mains", label: "Soin des mains", optional: "après le lavage", select: { zone: ["corps"], area: "mains", adapterALaPreoccupation: true } },
          { id: "soin-pieds", label: "Soin des pieds", optional: "si besoin", select: { zone: ["corps"], area: "pieds" } },
          { id: "gommage-corps", label: "Gommage du corps", optional: "selon la tolérance, en général une fois par semaine", select: { zone: ["corps"], category: ["masque/gommage"] } }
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

  /*
   * Règles propres à chaque préoccupation (celle choisie, ou le besoin par défaut du type de peau) :
   *   objective : objectif de soin affiché en tête de routine ;
   *   emphasize : { id d'étape: texte } met l'étape en avant avec ce conseil ;
   *   add       : étapes ajoutées { moment, routine ("visage" ou "corps", absent = les deux), step } ;
   *   advice    : conseils à donner.
   * Préoccupations sans règle (non traitées dans les cours) : vergetures, après-soleil, autre.
   */
  concernRules: {
    "hydratation": {
      objective: "Maintenir l'hydratation : reconstituer le film hydrolipidique et ralentir l'évaporation de l'eau.",
      emphasize: {
        "serum": "sérum hydratant (actifs humectants : acide hyaluronique, glycérine), sous la crème.",
        "masque": "masque hydratant (crème ou gel), une fois par semaine.",
        "soin-corps": "soin hydratant après chaque douche."
      },
      advice: [
        "Boire suffisamment d'eau.",
        "Limiter ce qui dessèche la peau : savons et détergents, eau calcaire, climatisation, excès de soleil."
      ]
    },
    "déshydratation": {
      objective: "Réhydrater : rétablir les facteurs naturels d'hydratation (NMF) et ralentir l'évaporation de l'eau.",
      emphasize: {
        "serum": "sérum hydratant (acide hyaluronique, glycérine), matin et soir sous la crème.",
        "masque": "masque crème ou gel hydratant, une fois par semaine."
      },
      advice: [
        "La déshydratation est un état passager qui peut toucher tous les types de peau, même grasse.",
        "Boire suffisamment d'eau ; limiter les contacts répétés avec l'eau, la climatisation et le soleil."
      ]
    },
    "sécheresse": {
      objective: "Nourrir et reconstituer le film hydrolipidique.",
      emphasize: {
        "nettoyant": "nettoyant doux, sans savon.",
        "creme-nuit": "soin de nuit plus riche et nourrissant.",
        "masque": "masque crème nourrissant, une fois par semaine ; éviter le masque terreux.",
        "lavant": "produit lavant doux (crème de douche, savon surgras).",
        "soin-corps": "soin nourrissant chaque jour après la douche."
      },
      add: [
        { moment: "En complément", routine: "visage", step: { id: "levres", label: "Baume pour les lèvres", optional: "si les lèvres sont sèches", select: { zone: ["lèvres"] } } }
      ],
      advice: ["Éviter les savons décapants et les lotions alcoolisées ; bien sécher la peau après le lavage."]
    },
    "tiraillements": {
      objective: "Retrouver le confort après la douche.",
      emphasize: {
        "lavant": "produit lavant doux, adapté aux peaux sèches et sensibles.",
        "soin-corps": "soin du corps après chaque douche."
      },
      advice: ["Préférer une douche tiède et courte."]
    },
    "inconfort": {
      objective: "Calmer, apaiser, protéger et restaurer la barrière cutanée.",
      emphasize: {
        "nettoyant": "nettoyant doux.",
        "lotion": "lotion apaisante, sans alcool.",
        "masque": "masque crème ou gel apaisant ; gommage seulement selon la tolérance."
      },
      advice: [
        "Repérer les facteurs déclenchants : froid, vent, écarts de température, climatisation, application de cosmétiques.",
        "Ne pas confondre peau sensible et allergie : en cas de démangeaisons ou de réaction violente, orienter vers un professionnel de santé."
      ]
    },
    "rougeurs": {
      objective: "Calmer et protéger la peau réactive.",
      emphasize: {
        "nettoyant": "nettoyant doux.",
        "lotion": "lotion apaisante, sans alcool.",
        "masque": "masque crème ou gel apaisant ; éviter les gommages irritants.",
        "solaire": "protéger la peau du soleil, du froid et du vent."
      },
      advice: [
        "Repérer les facteurs déclenchants : alimentation, alcool, stress, froid, écarts de température, cosmétiques.",
        "Rougeurs persistantes ou vaisseaux visibles (couperose) : orienter vers un professionnel de santé."
      ]
    },
    "imperfections": {
      objective: "Assainir, purifier et matifier sans irriter ; limiter l'apparition des imperfections.",
      emphasize: {
        "nettoyant": "nettoyer matin et soir sans décaper.",
        "serum": "sérum purifiant (par exemple niacinamide, acide salicylique).",
        "masque": "masque purifiant (argile, kaolin) selon le mode d'emploi ; gommage non abrasif, seulement s'il n'y a pas d'acné."
      },
      advice: [
        "Éviter les produits trop décapants et les gommages irritants.",
        "En cas d'acné importante, conseiller de consulter un dermatologue."
      ]
    },
    "éclat": {
      objective: "Redonner de l'éclat : éliminer les cellules mortes qui ternissent le teint.",
      emphasize: {
        "serum": "sérum éclat (vitamine C et dérivés).",
        "masque": "gommage pour lisser et illuminer le teint, puis masque éclat."
      },
      advice: ["Une exfoliation trop fréquente fragilise la barrière cutanée : respecter la fréquence indiquée."]
    },
    "taches": {
      objective: "Atténuer l'apparence des taches et éviter qu'elles ne s'accentuent.",
      emphasize: {
        "serum": "sérum anti-taches (dépigmentant).",
        "solaire": "indispensable chaque matin, toute l'année : les UV accentuent les taches."
      },
      advice: [
        "Limiter les expositions au soleil.",
        "Un cosmétique améliore l'apparence des taches mais ne garantit pas leur disparition ; une tache qui change d'aspect doit être montrée à un médecin."
      ]
    },
    "fermeté/rides": {
      objective: "Repulper les rides et ridules, redonner du tonus et nourrir.",
      emphasize: {
        "serum": "sérum anti-âge sous la crème.",
        "creme-nuit": "soin de nuit nourrissant.",
        "contour-yeux": "conseillé : la peau des paupières est fine et ses mouvements accentuent les rides.",
        "solaire": "l'excès de soleil accélère le vieillissement de la peau."
      },
      add: [
        { moment: "En complément", routine: "visage", step: { id: "modelage", label: "Modelage du visage", optional: "quelques minutes, en appliquant le soin", select: { zone: ["visage"], category: ["accessoire"] } } }
      ],
      advice: ["Le modelage assouplit les tissus et stimule la microcirculation."]
    },
    "réparation": {
      objective: "Restaurer la barrière cutanée et le confort.",
      emphasize: {
        "serum": "soin réparateur.",
        "soin-corps": "soin relipidant."
      },
      advice: ["Éviter les produits agressifs (savons décapants, lotions alcoolisées) le temps que la peau retrouve son confort."]
    },
    "fermeté": {
      objective: "Redonner du tonus et de l'élasticité à la peau.",
      emphasize: { "soin-corps": "appliquer le soin en massant." },
      add: [
        { moment: "En complément", routine: "corps", step: { id: "massage", label: "Massage", optional: "en appliquant le soin", select: { zone: ["visage"], category: ["accessoire"] } } }
      ],
      advice: ["Éviter les bains chauds et trop longs, qui favorisent le relâchement de la peau."]
    },
    "massage": {
      objective: "Détendre et assouplir les tissus.",
      emphasize: { "soin-corps": "appliquer le soin en massant." },
      add: [
        { moment: "En complément", routine: "corps", step: { id: "massage", label: "Massage", optional: "en appliquant le soin", select: { zone: ["visage"], category: ["accessoire"] } } }
      ]
    },
    "cernes": {
      objective: "Améliorer l'apparence des cernes.",
      emphasize: { "contour-yeux": "soin contour des yeux matin et soir, selon le mode d'emploi." },
      advice: ["Les cernes ont des origines multiples : un cosmétique peut améliorer leur apparence mais ne garantit pas leur disparition."]
    },
    "poches": {
      objective: "Améliorer l'apparence des poches.",
      emphasize: { "contour-yeux": "soin contour des yeux décongestionnant, matin et soir, selon le mode d'emploi." },
      advice: ["Un cosmétique peut améliorer l'apparence des poches mais ne garantit pas leur disparition."]
    },
    "ridules": {
      objective: "Lisser les ridules du contour de l'œil.",
      emphasize: { "contour-yeux": "soin contour des yeux matin et soir : la peau des paupières est fine et très mobile." }
    },
    "sensibilité / port de lentilles": {
      objective: "Respecter la fragilité du contour de l'œil.",
      emphasize: {
        "demaquillant": "démaquillant doux pour les yeux, au pH proche de celui des larmes.",
        "contour-yeux": "soin spécifique au contour des yeux, texture légère."
      },
      advice: ["La peau du contour de l'œil est environ 7 fois plus fine que celle du visage : n'y appliquer que des produits prévus pour cette zone."]
    },
    "gerçures": {
      objective: "Réparer et protéger les lèvres.",
      add: [
        { moment: "En complément", routine: "visage", step: { id: "levres", label: "Baume pour les lèvres", optional: "plusieurs fois par jour si besoin", select: { zone: ["lèvres"] } } }
      ],
      advice: ["Protéger les lèvres du froid et du vent."]
    },
    "protection (froid, soleil)": {
      objective: "Protéger les lèvres du froid, du vent et du soleil.",
      add: [
        { moment: "En complément", routine: "visage", step: { id: "levres", label: "Baume pour les lèvres", optional: "avant de sortir", select: { zone: ["lèvres"] } } }
      ]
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

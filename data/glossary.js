/*
 * Glossaire — termes peu courants employés dans les fiches (actifs, bénéfices, descriptions),
 * dans les routines et sur la page « Histoire ».
 *
 * Définitions générales rédigées dans nos mots pour l'apprentissage (cours CAP, culture
 * générale) : elles ne décrivent pas l'action d'un produit précis. Les entrées marquées
 * brand: true reprennent la présentation de la marque (page « Notre histoire », fiches).
 *
 * Modèle d'une entrée :
 * {
 *   id: "collagene",              // ancre : #glossaire-collagene
 *   term: "Collagène",            // libellé affiché
 *   match: ["collagène"],         // formes repérées dans les textes (sans tenir compte de la casse ;
 *                                 // un « s » ou un « x » final est accepté)
 *   exact: false,                 // true : respecter la casse (sigles : AHA, LED…)
 *   brand: false,                 // true : définition reprenant les indications de la marque
 *   definition: ""
 * }
 * Les termes repérés dans une définition renvoient aussi vers leur propre entrée. Quand deux
 * formes se chevauchent (« pro-collagène » et « collagène »), la plus longue l'emporte.
 */
window.GLOSSARY = [
  { id: "aha", term: "AHA (acides alpha-hydroxylés)", match: ["AHA"], exact: true,
    definition: "Acides dits « de fruits » (glycolique, lactique, malique, citrique…). Ils desserrent les liens entre les cellules mortes de la couche cornée et favorisent leur élimination : c'est une exfoliation chimique, sans grains. Ils peuvent rendre la peau plus sensible au soleil." },
  { id: "pha", term: "PHA (polyhydroxyacides)", match: ["PHA"], exact: true,
    definition: "Acides de la même famille que les AHA, aux molécules plus grosses qui pénètrent plus lentement : l'exfoliation est plus douce et souvent mieux tolérée par les peaux sensibles." },
  { id: "acide-hyaluronique", term: "Acide hyaluronique", match: ["acide hyaluronique"],
    definition: "Molécule naturellement présente dans le derme, capable de retenir une grande quantité d'eau. Elle participe à l'hydratation et au volume de la peau ; sa quantité diminue avec l'âge." },
  { id: "antioxydant", term: "Antioxydant", match: ["antioxydant", "antioxydante"],
    definition: "Qui neutralise les radicaux libres, molécules instables produites notamment sous l'effet des UV et de la pollution, qui abîment les cellules et accélèrent le vieillissement de la peau." },
  { id: "argile-blanche", term: "Argile blanche (kaolin)", match: ["argile blanche", "kaolin"],
    definition: "Argile douce qui absorbe l'excès de sébum et les impuretés sans assécher. Elle convient aux peaux mixtes à grasses comme aux peaux sensibles." },
  { id: "barriere-cutanee", term: "Barrière cutanée", match: ["barrière cutanée"],
    definition: "Rôle de protection assuré par la couche cornée et le film hydrolipidique : elle limite les pertes en eau et freine la pénétration des agents extérieurs. Une barrière abîmée rend la peau sèche, sensible et inconfortable." },
  { id: "billes-de-silice", term: "Billes de silice", match: ["billes de silice"],
    definition: "Petites sphères d'origine minérale. Selon la formule, elles exfolient en douceur (gommage) ou donnent un toucher poudré et un effet matifiant." },
  { id: "bioflavonoides", term: "Bioflavonoïdes", match: ["bioflavonoïdes", "bioflavonoïde"], brand: true,
    definition: "Pigments végétaux de la famille des polyphénols, aux propriétés antioxydantes. Selon la marque, ceux du pastel freinent la production de mélanine (brevet de 2018) : ils sont proposés contre les taches pigmentaires." },
  { id: "cameline", term: "Cameline (huile de)", match: ["cameline"],
    definition: "Huile végétale tirée des graines de la cameline (Camelina sativa), plante de la famille du chou. Elle est riche en oméga 3." },
  { id: "circulation-lymphatique", term: "Circulation lymphatique, drainage", match: ["circulation lymphatique", "drainage"],
    definition: "La lymphe est un liquide qui circule sous la peau dans des vaisseaux propres et évacue l'eau en excès et les déchets des tissus. Le drainage, fait de gestes lents, légers et rythmés, aide la lymphe à circuler : il dégonfle et décongestionne (poches, visage bouffi)." },
  { id: "collagene", term: "Collagène", match: ["collagène"],
    definition: "Protéine en fibres du derme qui donne à la peau sa fermeté et sa résistance. Sa production ralentit avec l'âge : la peau se relâche et les rides se creusent." },
  { id: "couche-cornee", term: "Couche cornée", match: ["couche cornée"],
    definition: "Couche la plus superficielle de l'épiderme, formée de cellules mortes aplaties (cornéocytes) qui se détachent peu à peu : c'est la desquamation." },
  { id: "cynorrhodon", term: "Cynorrhodon", match: ["cynorrhodon"],
    definition: "Fruit rouge de l'églantier (rosier sauvage), aussi appelé « gratte-cul ». Il est riche en vitamine C." },
  { id: "decongestionner", term: "Décongestionner", match: ["décongestionne", "décongestionner", "décongestionnant"],
    definition: "Réduire un gonflement des tissus dû à une accumulation de liquides ou à un ralentissement de la circulation (poches sous les yeux, visage gonflé au réveil)." },
  { id: "derme", term: "Derme", match: ["derme", "dermique"],
    definition: "Couche de la peau située sous l'épiderme. Il contient les fibres de collagène et d'élastine, l'acide hyaluronique, les vaisseaux sanguins et lymphatiques, les glandes et les terminaisons nerveuses." },
  { id: "dermabrasion", term: "Dermabrasion", match: ["dermabrasion"],
    definition: "Exfoliation mécanique de la surface de l'épiderme réalisée avec un appareil (embout abrasif ou microcristaux). En institut, on parle souvent de microdermabrasion." },
  { id: "dermo-consultante", term: "Dermo-consultante", match: ["dermo-consultante", "dermo-consultant"],
    definition: "Conseillère formée à l'observation de la peau et au conseil en soins cosmétiques. Ce n'est pas une professionnelle de santé." },
  { id: "desquamation", term: "Desquamation", match: ["desquamation"],
    definition: "Élimination naturelle et continue des cellules mortes de la couche cornée. L'épiderme se renouvelle ainsi en un mois environ, plus lentement avec l'âge." },
  { id: "eau-florale", term: "Eau florale, hydrolat", match: ["eau florale", "hydrolat"],
    definition: "Eau recueillie lors de la distillation d'une plante à la vapeur d'eau. Elle contient une petite quantité des composés aromatiques de la plante, d'où un parfum léger ; on l'utilise comme tonique ou comme base de formule." },
  { id: "eau-thermale", term: "Eau thermale", match: ["eau thermale"],
    definition: "Eau de source naturellement chargée en minéraux et en oligoéléments, utilisée en cosmétique pour son effet apaisant." },
  { id: "effet-tenseur", term: "Effet tenseur", match: ["effet tenseur"],
    definition: "Sensation immédiate de peau tendue et lissée. Elle est temporaire : elle disparaît lorsque l'action du soin ou du produit cesse." },
  { id: "elastine", term: "Élastine", match: ["élastine"],
    definition: "Protéine du derme qui donne à la peau son élasticité, c'est-à-dire sa capacité à reprendre sa forme après avoir été étirée." },
  { id: "epiderme", term: "Épiderme", match: ["épiderme"],
    definition: "Couche superficielle de la peau, sans vaisseaux sanguins. Elle se renouvelle en permanence, des cellules profondes jusqu'à la couche cornée." },
  { id: "exfoliation", term: "Exfoliation", match: ["exfoliation", "exfolient", "exfolie"],
    definition: "Élimination des cellules mortes de la surface de la peau. Elle est mécanique (grains de gommage, appareil) ou chimique (acides, enzymes). Elle affine le grain de peau et facilite la pénétration des soins appliqués ensuite." },
  { id: "film-hydrolipidique", term: "Film hydrolipidique", match: ["film hydrolipidique"],
    definition: "Fine émulsion de sueur et de sébum qui recouvre la peau. Il la protège et limite l'évaporation de l'eau." },
  { id: "grain-de-peau", term: "Grain de peau", match: ["grain de peau"],
    definition: "Aspect de la surface de la peau : finesse, régularité, visibilité des pores. Un grain « épais » ou irrégulier est fréquent sur les peaux grasses." },
  { id: "gua-sha", term: "Gua sha", match: ["gua sha"],
    definition: "Outil venu de la tradition chinoise, le plus souvent une pierre plate aux bords arrondis, que l'on fait glisser sur la peau pour masser, drainer et détendre les traits." },
  { id: "led", term: "LED (lumière)", match: ["LED"], exact: true,
    definition: "Diodes électroluminescentes. En esthétique, on expose la peau à une lumière d'une couleur précise (longueur d'onde) sans chaleur ni UV ; la lumière rouge est associée à la stimulation du collagène." },
  { id: "matifiant", term: "Matifiant", match: ["matifiant", "matifiante"],
    definition: "Qui atténue la brillance de la peau, en général en absorbant l'excès de sébum." },
  { id: "melanine", term: "Mélanine", match: ["mélanine"],
    definition: "Pigment fabriqué par les mélanocytes de l'épiderme, qui colore la peau et les cheveux et protège des UV. Une production excessive ou mal répartie donne des taches pigmentaires." },
  { id: "microcirculation", term: "Microcirculation", match: ["microcirculation"],
    definition: "Circulation du sang dans les plus petits vaisseaux de la peau (capillaires), qui apportent oxygène et nutriments aux cellules. Quand elle ralentit, le teint devient terne et les cernes plus visibles." },
  { id: "mitochondries", term: "Mitochondries", match: ["mitochondrie"],
    definition: "Petits éléments présents dans chaque cellule, qui utilisent l'oxygène pour produire l'énergie dont la cellule a besoin : on les compare à des « centrales énergétiques »." },
  { id: "nanometre", term: "nm (nanomètre)", match: ["nm"], exact: true,
    definition: "Milliardième de mètre. Sert à exprimer la longueur d'onde d'une lumière, qui en détermine la couleur : la lumière rouge visible se situe entre 620 et 750 nm environ." },
  { id: "omegas", term: "Oméga 3, 6 et 9", match: ["oméga", "omégas"],
    definition: "Acides gras insaturés qui entrent dans la composition des lipides de la peau. Ils nourrissent, assouplissent et renforcent la barrière cutanée. Les oméga 3 et 6 sont dits essentiels : le corps ne sait pas les fabriquer." },
  { id: "ovale", term: "Ovale du visage", match: ["ovale"],
    definition: "Contour du visage, des pommettes à la mâchoire. Il se relâche avec l'âge, quand la peau perd sa fermeté." },
  { id: "petit-epeautre", term: "Petit épeautre", match: ["petit épeautre"],
    definition: "Céréale ancienne, proche du blé, cultivée notamment en Haute-Provence." },
  { id: "polyphenols", term: "Polyphénols", match: ["polyphénols", "polyphénol"], brand: true,
    definition: "Grande famille de molécules végétales antioxydantes. Selon la marque, ceux du pastel agissent sur l'oxygénation des mitochondries (brevet de 2019) : ils sont proposés pour l'éclat du teint." },
  { id: "pores", term: "Pores", match: ["pores"],
    definition: "Petits orifices à la surface de la peau par lesquels le sébum s'écoule. Ils paraissent dilatés quand la peau produit beaucoup de sébum, surtout sur la zone T." },
  { id: "pro-collagene", term: "Pro-collagène de pastel", match: ["pro-collagène"], brand: true,
    definition: "Nom donné par la marque à son actif de protéines extraites du pastel, objet de son brevet de 2013 sur leur action sur la synthèse du collagène. Ce n'est pas du collagène : il est proposé pour la fermeté." },
  { id: "relachement-cutane", term: "Relâchement cutané", match: ["relâchement cutané"],
    definition: "Perte de fermeté et d'élasticité de la peau, qui « tombe » (ovale, paupières, cou). Il est lié à la diminution du collagène et de l'élastine avec l'âge." },
  { id: "renouvellement-cellulaire", term: "Renouvellement cellulaire", match: ["renouvellement cellulaire"],
    definition: "Remplacement continu des cellules de l'épiderme : de nouvelles cellules se forment en profondeur et remontent jusqu'à la couche cornée, où elles s'éliminent par desquamation. Il ralentit avec l'âge." },
  { id: "ridules", term: "Ridules", match: ["ridules"],
    definition: "Rides fines et peu profondes, souvent liées au manque d'hydratation ; on les voit d'abord autour des yeux et de la bouche." },
  { id: "sebum", term: "Sébum", match: ["sébum"],
    definition: "Substance grasse fabriquée par les glandes sébacées. Avec la sueur, il forme le film hydrolipidique qui protège la peau. En excès, il fait briller la peau, dilate les pores et favorise les imperfections." },
  { id: "taches-pigmentaires", term: "Taches pigmentaires", match: ["taches pigmentaires", "tache pigmentaire"],
    definition: "Zones plus foncées de la peau, dues à un excès localisé de mélanine. Elles apparaissent sous l'effet du soleil, de l'âge ou des hormones (masque de grossesse)." },
  { id: "zinc-pca", term: "Zinc PCA", match: ["zinc PCA"],
    definition: "Sel de zinc de l'acide pyrrolidone carboxylique (PCA, composant naturel de la peau qui retient l'eau). Il est utilisé pour réguler le sébum et purifier la peau." },
  { id: "ecocert", term: "Ecocert", match: ["Ecocert"], exact: true,
    definition: "Organisme indépendant qui contrôle et certifie, entre autres, les cosmétiques biologiques et naturels selon des cahiers des charges comme COSMOS." },
  { id: "cosmebio", term: "Cosmebio", match: ["Cosmebio"], exact: true,
    definition: "Association professionnelle française de la cosmétique écologique et biologique, qui attribue un label à ses adhérents dont les produits sont certifiés." },
  { id: "entreprise-a-mission", term: "Entreprise à mission", match: ["entreprise à mission"],
    definition: "Statut créé par la loi PACTE de 2019 : l'entreprise inscrit dans ses statuts une raison d'être et des objectifs sociaux et environnementaux, dont le suivi est contrôlé par un organisme tiers indépendant." }
];

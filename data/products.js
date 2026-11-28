/*
 * Données produits — à compléter à la main, uniquement avec des informations vérifiées.
 * Ne rien déduire du nom d'un produit (type de peau, actifs, bénéfices).
 * Laisser null / [] / "" quand l'information n'est pas vérifiée.
 *
 * Modèle d'un produit (exemple de structure, à copier dans PRODUCTS) :
 * {
 *   id: "identifiant-produit",
 *   name: "Nom exact du produit",
 *   brand: "Graine de Pastel",
 *   zone: "visage",              // visage | corps | lèvres | yeux | hygiène/fragrance | autre
 *   category: "crème",           // nettoyant | tonique | sérum | crème | baume | soin corps | parfum | accessoire | autre
 *   skinTypes: ["sèche"],        // sensible | normale | sèche | sèche/alipidique | mixte | grasse | tendance atopique | mature
 *                                // (sans objet pour lèvres, parfum, accessoire ; voir ZONE_RULES dans js/app.js)
 *   concerns: ["hydratation"],   // selon la zone :
 *                                //   visage : hydratation | déshydratation | sécheresse | inconfort | rougeurs | imperfections | éclat | taches | fermeté/rides
 *                                //   corps : sécheresse | tiraillements | inconfort | fermeté | vergetures | après-soleil | massage
 *                                //   yeux : cernes | poches | ridules | sensibilité / port de lentilles
 *                                //   lèvres : sécheresse | gerçures | protection (froid, soleil)
 *                                //   hygiène/fragrance : sécheresse | tiraillements | inconfort
 *                                //   toutes zones : autre
 *   texture: "",                 // huile | baume | crème | lait | gel | fluide | mousse | autre
 *   fragranceFree: null,         // true = sans parfum, false = parfumé, null = non vérifié
 *   suitableFor: [],             // "femme enceinte", "enfant" — uniquement si la marque l'indique explicitement
 *   scentFamily: "",             // parfums : florale | boisée | hespéridée | ambrée | fougère | chyprée | aromatique | gourmande | autre
 *   concentration: "",           // parfums : extrait de parfum | eau de parfum | eau de toilette | eau de Cologne | brume | autre
 *   format: "",                  // parfums : vaporisateur | roll-on | solide | miniature | recharge | autre
 *   routineMoment: [],           // ["matin"], ["soir"] ou les deux — seulement si vérifié
 *   price: null,                 // nombre (ex. 24.9) ou null
 *   currency: "EUR",
 *   activeIngredients: [],
 *   benefits: [],
 *   description: "",
 *   officialUrl: "",             // URL de la fiche produit ; vide si inconnue
 *   verifiedAt: "",              // AAAA-MM-JJ
 *   informationStatus: "à vérifier"  // "vérifié" ou "à vérifier"
 * }
 */
window.SITE_DATA = {
  lastVerified: "", // AAAA-MM-JJ ; vide = « à vérifier »
  officialUrl: "https://grainedepastel.com/",
  // Pages du site officiel : compléter après vérification (sinon la page d'accueil est utilisée).
  officialPages: { visage: "", corps: "", histoire: "" }
};

window.PRODUCTS = [];

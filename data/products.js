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
 *   concerns: ["hydratation"],   // hydratation | inconfort | rougeurs | imperfections | éclat | taches | fermeté/rides | déshydratation | sécheresse | autre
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

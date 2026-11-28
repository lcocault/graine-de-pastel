(function () {
  "use strict";
  var PRODUCTS = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  var SITE = window.SITE_DATA || {};
  var OFFICIAL = SITE.officialUrl || "https://grainedepastel.com/";

  /* Référentiels */
  var ZONES = ["visage", "corps", "lèvres", "yeux", "hygiène/fragrance", "autre"];
  var CATS = ["nettoyant", "tonique", "sérum", "crème", "baume", "masque/gommage", "soin corps", "parfum", "accessoire", "autre"];
  var SKINS = ["sensible", "normale", "sèche", "sèche/alipidique", "mixte", "grasse", "tendance atopique", "mature"];
  var TEXTURES = ["huile", "baume", "crème", "lait", "gel", "fluide", "mousse", "autre"];
  var SCENTS = ["florale", "boisée", "hespéridée", "ambrée", "fougère", "chyprée", "aromatique", "gourmande", "autre"];
  var CONCENTRATIONS = ["extrait de parfum", "eau de parfum", "eau de toilette", "eau de Cologne", "brume", "autre"];
  var FORMATS = ["vaporisateur", "roll-on", "solide", "miniature", "recharge", "autre"];
  var AUDIENCES = ["femme enceinte", "enfant"];

  /* Catégories pour lesquelles type de peau, préoccupation, texture et « sans parfum » n'ont pas de sens. */
  var NO_SKIN_CATS = ["parfum", "accessoire"];

  /* Critères propres à chaque zone.
     skins : types de peau pertinents ([] = critère masqué).
     concerns : préoccupations proposées (null = toutes). */
  var ZONE_RULES = {
    "visage": {
      skins: SKINS,
      concerns: ["hydratation", "déshydratation", "sécheresse", "inconfort", "rougeurs", "imperfections", "éclat", "taches", "fermeté/rides", "réparation", "autre"]
    },
    "corps": {
      skins: ["sensible", "normale", "sèche", "sèche/alipidique", "tendance atopique"],
      concerns: ["hydratation", "sécheresse", "tiraillements", "inconfort", "réparation", "fermeté", "vergetures", "après-soleil", "massage", "autre"]
    },
    "yeux": {
      skins: ["sensible"],
      concerns: ["cernes", "poches", "ridules", "sensibilité / port de lentilles", "autre"]
    },
    "lèvres": {
      skins: [],
      concerns: ["sécheresse", "gerçures", "protection (froid, soleil)", "autre"]
    },
    "hygiène/fragrance": {
      skins: ["sensible", "normale", "sèche", "tendance atopique"],
      concerns: ["sécheresse", "tiraillements", "inconfort", "autre"]
    },
    "autre": { skins: SKINS, concerns: null }
  };

  /* Toutes les préoccupations, sans doublon, « autre » en dernier. */
  var CONCERNS = (function () {
    var all = [];
    ZONES.forEach(function (z) {
      var r = ZONE_RULES[z];
      if (r && r.concerns) r.concerns.forEach(function (c) { if (c !== "autre" && all.indexOf(c) === -1) all.push(c); });
    });
    all.push("autre");
    return all;
  })();

  /* Critères applicables pour une zone et une catégorie (vides = indifférentes). */
  function context(zone, cat) {
    var rule = ZONE_RULES[zone] || {};
    var skinCat = NO_SKIN_CATS.indexOf(cat) === -1;
    return {
      skins: skinCat ? (rule.skins || SKINS) : [],
      concerns: skinCat ? (rule.concerns || CONCERNS) : [],
      texture: skinCat,
      fragranceFree: skinCat,
      audience: cat !== "accessoire",
      perfume: cat === "parfum" || (!cat && zone === "hygiène/fragrance")
    };
  }

  function $(id) { return document.getElementById(id); }
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function list(v) { return Array.isArray(v) ? v : []; }
  function hasPrice(p) { return typeof p.price === "number" && isFinite(p.price); }
  function fmtPrice(p) {
    return hasPrice(p) ? p.price.toFixed(2).replace(".", ",") + " " + (p.currency === "EUR" || !p.currency ? "€" : p.currency) : "Prix à vérifier";
  }
  function isVerified(p) { return p.informationStatus === "vérifié"; }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function safeUrl(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  function parseBudget(input, errEl) {
    var raw = input.value.trim().replace(",", ".");
    errEl.textContent = "";
    if (raw === "") return null;
    var n = Number(raw);
    if (!isFinite(n) || n < 0) {
      errEl.textContent = "Veuillez saisir un montant positif, par exemple 30.";
      return undefined;
    }
    return n;
  }
  function fillSelect(sel, label, values) {
    sel.innerHTML = "";
    var o = el("option", label); o.value = ""; sel.appendChild(o);
    values.forEach(function (v) { var x = el("option", v); x.value = v; sel.appendChild(x); });
  }
  /* Remplit à nouveau une liste en conservant la valeur choisie si elle reste proposée. */
  function refill(sel, label, values) {
    var cur = sel.value;
    fillSelect(sel, label, values);
    sel.value = values.indexOf(cur) !== -1 ? cur : "";
  }
  /* Affiche ou masque un champ ; un champ masqué est remis à zéro. */
  function show(ctrl, on) {
    ctrl.closest(".field").hidden = !on;
    if (!on) {
      if (ctrl.type === "checkbox") ctrl.checked = false;
      else ctrl.value = "";
    }
  }

  /* Formulaires (catalogue et conseiller partagent les mêmes critères) */
  var FIELDS = ["zone", "cat", "skin", "concern", "texture", "scent", "conc", "format", "audience", "ff"];
  var SOURCES = { zone: ZONES, cat: CATS, texture: TEXTURES, scent: SCENTS, conc: CONCENTRATIONS, format: FORMATS, audience: AUDIENCES };

  function setupForm(prefix, labels) {
    var F = { labels: labels };
    FIELDS.forEach(function (k) { F[k] = $(prefix + "-" + k); });
    Object.keys(SOURCES).forEach(function (k) { fillSelect(F[k], labels[k], SOURCES[k]); });
    applyContext(F);
    return F;
  }
  function applyContext(F) {
    var c = context(F.zone.value, F.cat.value);
    refill(F.skin, F.labels.skin, c.skins);
    refill(F.concern, F.labels.concern, c.concerns);
    show(F.skin, c.skins.length > 0);
    show(F.concern, c.concerns.length > 0);
    show(F.texture, c.texture);
    show(F.ff, c.fragranceFree);
    show(F.audience, c.audience);
    show(F.scent, c.perfume);
    show(F.conc, c.perfume);
    show(F.format, c.perfume);
  }
  function bindForm(id, F, render, errId) {
    var form = $(id);
    function onEdit(e) {
      if (e.target === F.zone || e.target === F.cat) applyContext(F);
      render();
    }
    form.addEventListener("input", onEdit);
    form.addEventListener("change", onEdit);
    form.addEventListener("reset", function () {
      setTimeout(function () { $(errId).textContent = ""; applyContext(F); render(); }, 0);
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  /* Critères renseignés : ok(p) indique si le produit convient, miss(p) explique le compromis sinon. */
  function criteria(F, budget) {
    var crit = [];
    function add(val, label, ok, miss) {
      if (val) crit.push({ label: label, ok: ok, miss: typeof miss === "function" ? miss : function () { return miss; } });
    }
    function sameField(field, v, what) {
      return [function (p) { return p[field] === v; },
        function (p) { return p[field] ? what + " différente (" + p[field] + ")" : what + " non renseignée"; }];
    }
    var z = F.zone.value, k = F.cat.value, s = F.skin.value, cn = F.concern.value, t = F.texture.value,
      au = F.audience.value, sc = F.scent.value, co = F.conc.value, fo = F.format.value;
    var r;

    add(z, "zone « " + z + " »", function (p) { return p.zone === z; }, "zone différente ou non renseignée");
    add(k, "type « " + k + " »", function (p) { return p.category === k; }, "type de produit différent");
    add(s, "peau « " + s + " »", function (p) { return list(p.skinTypes).indexOf(s) !== -1; }, function (p) {
      return context(p.zone, p.category).skins.indexOf(s) === -1 ? "type de peau sans objet pour ce produit" : "type de peau non indiqué dans les données";
    });
    add(cn, "préoccupation « " + cn + " »", function (p) { return list(p.concerns).indexOf(cn) !== -1; }, function (p) {
      return context(p.zone, p.category).concerns.indexOf(cn) === -1 ? "préoccupation sans objet pour ce produit" : "préoccupation non indiquée dans les données";
    });
    r = sameField("texture", t, "texture"); add(t, "texture « " + t + " »", r[0], r[1]);
    r = sameField("scentFamily", sc, "famille olfactive"); add(sc, "famille « " + sc + " »", r[0], r[1]);
    r = sameField("concentration", co, "concentration"); add(co, "concentration « " + co + " »", r[0], r[1]);
    add(fo, "format « " + fo + " »", function (p) { return p.format === fo; }, function (p) {
      return p.format ? "format différent (" + p.format + ")" : "format non renseigné";
    });
    add(au, "indiqué : " + au, function (p) { return list(p.suitableFor).indexOf(au) !== -1; }, "non indiqué comme adapté (" + au + ")");
    add(F.ff.checked, "sans parfum", function (p) { return p.fragranceFree === true; }, function (p) {
      return p.fragranceFree === false ? "contient du parfum" : "absence de parfum non vérifiée";
    });
    if (budget != null) add(true, "budget ≤ " + budget + " €", function (p) { return hasPrice(p) && p.price <= budget; }, function (p) {
      return hasPrice(p) ? "prix (" + fmtPrice(p) + ") au-dessus du budget" : "prix à vérifier";
    });
    return crit;
  }

  function tags(items) {
    var ul = el("ul", null, "tags");
    items.forEach(function (t) { ul.appendChild(el("li", t)); });
    return ul;
  }

  function card(p, why) {
    var c = el("article", null, "card");
    c.appendChild(el("h3", p.name || "Produit sans nom"));
    var meta = [p.zone, p.category, p.texture, p.scentFamily, p.concentration, p.format].filter(Boolean);
    if (meta.length) c.appendChild(tags(meta));
    c.appendChild(el("p", fmtPrice(p) + (hasPrice(p) ? " (indicatif)" : ""), "price"));
    if (isVerified(p)) {
      if (list(p.activeIngredients).length) c.appendChild(el("p", "Actifs : " + p.activeIngredients.join(", ")));
      if (list(p.benefits).length) c.appendChild(el("p", "Bénéfices : " + p.benefits.join(", ")));
      if (p.fragranceFree === true) c.appendChild(el("p", "Sans parfum"));
      if (list(p.suitableFor).length) c.appendChild(el("p", "Indiqué par la marque pour : " + p.suitableFor.join(", ")));
      if (p.description) c.appendChild(el("p", p.description));
    }
    c.appendChild(el("p", isVerified(p) ? "Informations vérifiées" + (p.verifiedAt ? " le " + p.verifiedAt : "") : "Informations à vérifier", "status"));
    if (why) c.appendChild(el("p", why, "why"));
    var url = safeUrl(p.officialUrl);
    if (url) {
      var a = el("a", "Voir la fiche sur le site officiel", "btn ghost");
      a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.setAttribute("aria-label", "Voir la fiche « " + (p.name || "produit") + " » sur le site officiel (nouvel onglet)");
      c.appendChild(a);
    }
    return c;
  }

  function emptyState(msg) {
    var d = el("div", null, "empty");
    d.appendChild(el("p", msg));
    var a = el("a", "Consulter le site de la marque", "btn ghost");
    a.href = OFFICIAL; a.target = "_blank"; a.rel = "noopener noreferrer";
    d.appendChild(a);
    return d;
  }

  /* Catalogue : filtres stricts */
  var f = setupForm("f", {
    zone: "Toutes", cat: "Toutes", skin: "Tous", concern: "Toutes", texture: "Toutes",
    scent: "Toutes", conc: "Toutes", format: "Tous", audience: "Tous publics"
  });
  var fq = $("f-q"), fprice = $("f-price"), fsort = $("f-sort");

  function renderCatalogue() {
    var max = parseBudget(fprice, $("f-price-err"));
    var q = norm(fq.value.trim());
    var crit = criteria(f, max === undefined ? null : max);
    var res = PRODUCTS.filter(function (p) {
      if (q && norm(p.name).indexOf(q) === -1) return false;
      return crit.every(function (c) { return c.ok(p); });
    });
    var s = fsort.value;
    res.sort(function (a, b) {
      if (s.indexOf("price") === 0) {
        var pa = hasPrice(a) ? a.price : Infinity, pb = hasPrice(b) ? b.price : Infinity;
        if (pa === pb) return String(a.name).localeCompare(String(b.name), "fr");
        return s === "price-asc" ? pa - pb : (pa === Infinity ? 1 : pb === Infinity ? -1 : pb - pa);
      }
      var r = String(a.name).localeCompare(String(b.name), "fr");
      return s === "name-desc" ? -r : r;
    });
    var box = $("cat-list");
    box.innerHTML = "";
    $("cat-count").textContent = res.length + " produit" + (res.length > 1 ? "s" : "") + " affiché" + (res.length > 1 ? "s" : "") + " sur " + PRODUCTS.length;
    if (!res.length) {
      box.appendChild(emptyState(PRODUCTS.length
        ? "Aucun produit ne correspond à ces critères. Essayez d'élargir la recherche ou de réinitialiser les filtres."
        : "Aucun produit n'a encore été renseigné dans ce catalogue (données à compléter dans data/products.js)."));
      return;
    }
    res.forEach(function (p) { box.appendChild(card(p)); });
  }
  bindForm("filters", f, renderCatalogue, "f-price-err");

  /* Conseiller : classement par nombre de critères satisfaits, avec explication */
  var a = setupForm("a", {
    zone: "Indifférent", cat: "Indifférent", skin: "Non précisé", concern: "Aucune en particulier", texture: "Indifférente",
    scent: "Indifférente", conc: "Indifférente", format: "Indifférent", audience: "Indifférent"
  });
  var abudget = $("a-budget");

  function renderAdvisor() {
    var box = $("adv-results");
    box.innerHTML = "";
    var budget = parseBudget(abudget, $("a-budget-err"));
    if (budget === undefined) return;
    var crit = criteria(a, budget);

    if (!crit.length) {
      box.appendChild(el("p", "Choisissez au moins un critère pour obtenir des suggestions.", "empty"));
      return;
    }
    var scored = PRODUCTS.map(function (p) {
      var okc = [], ko = [];
      crit.forEach(function (c) {
        if (c.ok(p)) okc.push(c.label);
        else ko.push(c.miss(p));
      });
      return { p: p, ok: okc, ko: ko };
    });
    var exact = scored.filter(function (s) { return !s.ko.length; });
    var shown = exact, intro;
    if (exact.length) {
      intro = exact.length + " produit" + (exact.length > 1 ? "s compatibles" : " compatible") + " avec tous les critères renseignés.";
    } else {
      shown = scored.filter(function (s) { return s.ok.length; }).sort(function (x, y) { return y.ok.length - x.ok.length; });
      intro = shown.length
        ? "Aucun produit ne correspond exactement. Voici les résultats les plus proches, avec le compromis indiqué."
        : "Aucun produit ne correspond, même partiellement.";
    }
    box.appendChild(el("p", intro, "count"));
    if (!shown.length) {
      box.appendChild(emptyState(PRODUCTS.length
        ? "Essayez de retirer un critère ou d'augmenter le budget."
        : "Aucun produit n'a encore été renseigné (données à compléter dans data/products.js)."));
      return;
    }
    shown.forEach(function (s) {
      var why = "Pourquoi : " + s.ok.join(", ") + ".";
      if (s.ko.length) why += " Compromis : " + s.ko.join(" ; ") + ".";
      box.appendChild(card(s.p, why));
    });
  }
  bindForm("advisor", a, renderAdvisor, "a-budget-err");

  /* Routines : uniquement produits vérifiés avec moment d'utilisation renseigné */
  function renderRoutines() {
    var box = $("routine-list");
    box.innerHTML = "";
    var order = CATS.slice();
    var any = false;
    SKINS.forEach(function (skin) {
      var prods = PRODUCTS.filter(function (p) { return isVerified(p) && list(p.skinTypes).indexOf(skin) !== -1 && list(p.routineMoment).length; });
      if (!prods.length) return;
      any = true;
      var sec = el("div", null, "panel");
      sec.appendChild(el("h3", "Peau " + skin));
      ["matin", "soir"].forEach(function (m) {
        var ps = prods.filter(function (p) { return p.routineMoment.indexOf(m) !== -1; })
          .sort(function (x, y) { return order.indexOf(x.category) - order.indexOf(y.category); });
        if (!ps.length) return;
        sec.appendChild(el("h4", m.charAt(0).toUpperCase() + m.slice(1)));
        var ol = el("ol");
        ps.forEach(function (p) { ol.appendChild(el("li", p.name + (p.category ? " (" + p.category + ")" : ""))); });
        sec.appendChild(ol);
      });
      box.appendChild(sec);
    });
    if (!any) box.appendChild(emptyState("Aucune routine n'est proposée pour l'instant : elles nécessitent des produits vérifiés avec type de peau et moment d'utilisation renseignés."));
  }

  /* À propos */
  $("last-verified").textContent = SITE.lastVerified || "à vérifier";
  var pages = SITE.officialPages || {};
  [["visage", "l-visage"], ["corps", "l-corps"], ["histoire", "l-histoire"]].forEach(function (x) {
    var u = safeUrl(pages[x[0]]);
    if (u) $(x[1]).href = u;
  });

  /* Menu mobile */
  var btn = $("menu-btn"), menu = $("menu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
  }
  btn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); }
  });

  renderCatalogue();
  renderAdvisor();
  renderRoutines();
})();

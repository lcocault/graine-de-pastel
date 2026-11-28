(function () {
  "use strict";
  var PRODUCTS = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  var SITE = window.SITE_DATA || {};
  var OFFICIAL = SITE.officialUrl || "https://grainedepastel.com/";

  /* Référentiels */
  var ZONES = ["visage", "corps", "lèvres", "yeux", "hygiène/fragrance", "autre"];
  var CATS = ["démaquillant", "nettoyant", "tonique", "sérum", "crème", "baume", "masque/gommage", "soin corps", "parfum", "accessoire", "autre"];
  /* Types et états de peau : cours CAP « Les types et états de peaux » ; « tendance atopique » : classement de la marque. */
  var SKINS = ["normale", "sèche alipidique", "mixte", "grasse"];
  var STATES = ["déshydratée", "sensible", "ridée", "atone", "mature / sénescente", "tendance atopique"];
  var TEXTURES = ["huile", "baume", "crème", "lait", "gel", "fluide", "mousse", "autre"];
  var SCENTS = ["florale", "boisée", "hespéridée", "ambrée", "fougère", "chyprée", "aromatique", "gourmande", "autre"];
  var CONCENTRATIONS = ["extrait de parfum", "eau de parfum", "eau de toilette", "eau de Cologne", "brume", "autre"];
  var FORMATS = ["vaporisateur", "roll-on", "solide", "miniature", "recharge", "autre"];
  var AUDIENCES = ["femme enceinte", "enfant"];

  /* Catégories pour lesquelles type et état de peau, préoccupation, texture et « sans parfum » n'ont pas de sens. */
  var NO_SKIN_CATS = ["parfum", "accessoire"];

  /* Critères propres à chaque zone.
     skins, states : types et états de peau pertinents ([] = critère masqué).
     concerns : préoccupations proposées (null = toutes). */
  var ZONE_RULES = {
    "visage": {
      skins: SKINS,
      states: STATES,
      concerns: ["hydratation", "déshydratation", "sécheresse", "inconfort", "rougeurs", "imperfections", "éclat", "taches", "fermeté/rides", "réparation", "autre"]
    },
    "corps": {
      skins: ["normale", "sèche alipidique"],
      states: ["déshydratée", "sensible", "atone", "tendance atopique"],
      concerns: ["hydratation", "sécheresse", "tiraillements", "inconfort", "réparation", "fermeté", "vergetures", "après-soleil", "massage", "autre"]
    },
    "yeux": {
      skins: [],
      states: ["sensible", "ridée"],
      concerns: ["cernes", "poches", "ridules", "sensibilité / port de lentilles", "autre"]
    },
    "lèvres": {
      skins: [],
      states: [],
      concerns: ["sécheresse", "gerçures", "protection (froid, soleil)", "autre"]
    },
    "hygiène/fragrance": {
      skins: ["normale", "sèche alipidique"],
      states: ["sensible", "tendance atopique"],
      concerns: ["sécheresse", "tiraillements", "inconfort", "autre"]
    },
    "autre": { skins: SKINS, states: STATES, concerns: null }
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
      states: skinCat ? (rule.states || STATES) : [],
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
  var FIELDS = ["zone", "cat", "skin", "state", "concern", "texture", "scent", "conc", "format", "audience", "ff"];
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
    refill(F.state, F.labels.state, c.states);
    refill(F.concern, F.labels.concern, c.concerns);
    show(F.skin, c.skins.length > 0);
    show(F.state, c.states.length > 0);
    show(F.concern, c.concerns.length > 0);
    show(F.texture, c.texture);
    show(F.ff, c.fragranceFree);
    show(F.audience, c.audience);
    show(F.scent, c.perfume);
    show(F.conc, c.perfume);
    show(F.format, c.perfume);
  }
  /* Nombre de critères renseignés, affiché dans le titre du formulaire repliable. */
  function updateBadge(form) {
    var badge = form.querySelector(".badge");
    if (!badge) return;
    var n = 0;
    Array.prototype.forEach.call(form.querySelectorAll("input, select"), function (c) {
      if (c.hasAttribute("data-nocount")) return;
      var f = c.closest(".field");
      if (f && f.hidden) return;
      if (c.type === "checkbox" ? c.checked : c.value.trim() !== "") n++;
    });
    badge.textContent = n ? n + " critère" + (n > 1 ? "s" : "") : "";
  }
  function bindForm(id, F, render, errId) {
    var form = $(id);
    function onEdit(e) {
      if (e.target === F.zone || e.target === F.cat) applyContext(F);
      render();
      updateBadge(form);
    }
    form.addEventListener("input", onEdit);
    form.addEventListener("change", onEdit);
    form.addEventListener("reset", function () {
      setTimeout(function () { $(errId).textContent = ""; applyContext(F); render(); updateBadge(form); }, 0);
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
  }

  /* Critères renseignés : ok(p) indique si le produit convient, miss(p) explique le compromis sinon.
     Un critère strict (précaution : public particulier, sans parfum) n'est jamais assoupli ;
     none est le message affiché quand aucun produit ne le remplit. */
  function criteria(F, budget) {
    var crit = [];
    function add(val, label, ok, miss, none) {
      if (val) crit.push({ label: label, ok: ok, miss: typeof miss === "function" ? miss : function () { return miss; }, strict: !!none, none: none });
    }
    function sameField(field, v, what) {
      return [function (p) { return p[field] === v; },
        function (p) { return p[field] ? what + " différente (" + p[field] + ")" : what + " non renseignée"; }];
    }
    var z = F.zone.value, k = F.cat.value, s = F.skin.value, st = F.state.value, cn = F.concern.value, t = F.texture.value,
      au = F.audience.value, sc = F.scent.value, co = F.conc.value, fo = F.format.value;
    var r;

    add(z, "zone « " + z + " »", function (p) { return p.zone === z; }, "zone différente ou non renseignée");
    add(k, "type « " + k + " »", function (p) { return p.category === k; }, "type de produit différent");
    add(s, "peau « " + s + " »", function (p) { return list(p.skinTypes).indexOf(s) !== -1; }, function (p) {
      return context(p.zone, p.category).skins.indexOf(s) === -1 ? "type de peau sans objet pour ce produit" : "type de peau non indiqué dans les données";
    });
    add(st, "état « " + st + " »", function (p) { return list(p.skinStates).indexOf(st) !== -1; }, function (p) {
      return context(p.zone, p.category).states.indexOf(st) === -1 ? "état de peau sans objet pour ce produit" : "état de peau non indiqué dans les données";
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
    add(au, "indiqué : " + au, function (p) { return list(p.suitableFor).indexOf(au) !== -1; }, "non indiqué comme adapté (" + au + ")",
      "La marque n'indique aucun produit comme adapté (" + au + ") : demander l'avis d'un professionnel de santé.");
    add(F.ff.checked, "sans parfum", function (p) { return p.fragranceFree === true; }, function (p) {
      return p.fragranceFree === false ? "contient du parfum" : "absence de parfum non vérifiée";
    }, "Aucun produit n'est indiqué sans parfum dans les données de la marque.");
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
      var sn = p.scentNotes || {};
      [["top", "Notes de tête"], ["heart", "Notes de cœur"], ["base", "Notes de fond"]].forEach(function (x) {
        if (list(sn[x[0]]).length) c.appendChild(el("p", x[1] + " : " + sn[x[0]].join(", "), "notes"));
      });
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
    zone: "Toutes", cat: "Toutes", skin: "Tous", state: "Tous", concern: "Toutes", texture: "Toutes",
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
    zone: "Indifférent", cat: "Indifférent", skin: "Non précisé", state: "Non précisé", concern: "Aucune en particulier", texture: "Indifférente",
    scent: "Indifférente", conc: "Indifférente", format: "Indifférent", audience: "Indifférent"
  });
  var abudget = $("a-budget");

  function renderAdvisor() {
    renderRoutine();
    var box = $("adv-results");
    box.innerHTML = "";
    var budget = parseBudget(abudget, $("a-budget-err"));
    if (budget === undefined) return;
    var crit = criteria(a, budget);

    if (!crit.length) {
      box.appendChild(el("p", "Choisissez au moins un critère pour obtenir des suggestions.", "empty"));
      return;
    }
    /* Les critères stricts filtrent d'abord : ils ne font jamais l'objet d'un compromis. */
    var strict = crit.filter(function (c) { return c.strict; });
    var soft = crit.filter(function (c) { return !c.strict; });
    var pool = PRODUCTS.filter(function (p) { return strict.every(function (c) { return c.ok(p); }); });
    if (strict.length && !pool.length) {
      strict.forEach(function (c) { box.appendChild(el("p", c.none, "notice strong")); });
      box.appendChild(emptyState(PRODUCTS.length
        ? "Aucun produit ne peut être proposé avec ces critères."
        : "Aucun produit n'a encore été renseigné (données à compléter dans data/products.js)."));
      return;
    }
    var strictLabels = strict.map(function (c) { return c.label; });
    var scored = pool.map(function (p) {
      var okc = [], ko = [];
      soft.forEach(function (c) {
        if (c.ok(p)) okc.push(c.label);
        else ko.push(c.miss(p));
      });
      return { p: p, ok: strictLabels.concat(okc), nOk: okc.length, ko: ko };
    });
    var exact = scored.filter(function (s) { return !s.ko.length; });
    var shown = exact, intro;
    if (exact.length) {
      intro = exact.length + " produit" + (exact.length > 1 ? "s compatibles" : " compatible") + " avec tous les critères renseignés.";
    } else {
      /* Résultats les plus proches : seulement ceux auxquels il manque le moins de critères. */
      var near = scored.filter(function (s) { return s.nOk; });
      var minKo = near.reduce(function (m, s) { return Math.min(m, s.ko.length); }, Infinity);
      shown = near.filter(function (s) { return s.ko.length === minKo; });
      intro = shown.length
        ? "Aucun produit ne correspond exactement. Voici les plus proches : il leur manque " + minKo + " critère" + (minKo > 1 ? "s" : "") + ", indiqué" + (minKo > 1 ? "s" : "") + " en compromis."
          + (strict.length ? " Les critères « public particulier » et « sans parfum » ne sont jamais assouplis." : "")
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
  /* Onglets « Produits » / « Routine proposée » sous le formulaire du conseiller. */
  var advTab = "results";
  function updateAdvTabs() {
    var hasRoutine = !!$("adv-routine").firstChild;
    var showRoutine = hasRoutine && advTab === "routine";
    $("adv-tabs").hidden = !hasRoutine;
    $("adv-results").hidden = showRoutine;
    $("adv-routine").hidden = !showRoutine;
    $("tab-results").setAttribute("aria-pressed", String(!showRoutine));
    $("tab-routine").setAttribute("aria-pressed", String(showRoutine));
    $("tab-results").textContent = "Produits (" + $("adv-results").querySelectorAll(".card").length + ")";
  }
  function renderAdvisorView() { renderAdvisor(); updateAdvTabs(); }
  $("tab-results").addEventListener("click", function () { advTab = "results"; updateAdvTabs(); });
  $("tab-routine").addEventListener("click", function () { advTab = "routine"; updateAdvTabs(); });
  bindForm("advisor", a, renderAdvisorView, "a-budget-err");

  /* Routine proposée : trame des cours CAP (data/routines.js) remplie avec les produits du catalogue */
  var RULES = window.ROUTINE_RULES || null;
  var KNOWN_SKINS = [];
  PRODUCTS.forEach(function (p) { list(p.skinTypes).forEach(function (s) { if (KNOWN_SKINS.indexOf(s) === -1) KNOWN_SKINS.push(s); }); });
  function skinLabel(st) { return st === "tendance atopique" ? "à tendance atopique" : st; }
  function byPrice(x, y) {
    var px = hasPrice(x.p) ? x.p.price : Infinity, py = hasPrice(y.p) ? y.p.price : Infinity;
    return px - py || String(x.p.name).localeCompare(String(y.p.name), "fr");
  }

  /* Produits candidats pour une étape, du plus adapté au moins adapté. */
  function candidates(sel, prof) {
    var t = prof.skin, st = prof.state;
    /* On n'écarte un produit pour son type de peau que si la marque classe ce type de peau.
       L'état de peau ne fait qu'avantager les produits que la marque indique pour cet état. */
    var known = !!t && KNOWN_SKINS.indexOf(t) !== -1;
    return PRODUCTS.filter(function (p) {
      if (sel.zone && sel.zone.indexOf(p.zone) === -1) return false;
      if (sel.category && sel.category.indexOf(p.category) === -1) return false;
      if ((p.area || "") !== (sel.area || "")) return false;
      if (!prof.strict.every(function (c) { return c.ok(p); })) return false;
      var m = list(p.routineMoment);
      if (sel.moment && m.length && m.indexOf(sel.moment) === -1) return false;
      if (known && list(p.skinTypes).length && p.skinTypes.indexOf(t) === -1) return false;
      return true;
    }).map(function (p) {
      var skinOk = !!t && list(p.skinTypes).indexOf(t) !== -1;
      var stateOk = !!st && list(p.skinStates).indexOf(st) !== -1;
      var conc = sel.adapterALaPreoccupation ? prof.concerns.filter(function (c) { return list(p.concerns).indexOf(c) !== -1; }) : [];
      var score = conc.length * 3 + (skinOk ? 2 : 0) + (stateOk ? 2 : 0);
      var momentOk = !!sel.moment && list(p.routineMoment).indexOf(sel.moment) !== -1;
      if (momentOk && score > 0) score += 4;
      if (sel.prefer) Object.keys(sel.prefer).forEach(function (f) { if (sel.prefer[f].indexOf(p[f]) !== -1) score += 1; });
      return { p: p, score: score, skinOk: skinOk, stateOk: stateOk, conc: conc, momentOk: momentOk };
    }).sort(function (x, y) { return y.score - x.score || byPrice(x, y); });
  }

  function productLink(p) {
    var url = safeUrl(p.officialUrl);
    if (!url) return el("span", p.name);
    var l = el("a", p.name);
    l.href = url; l.target = "_blank"; l.rel = "noopener noreferrer";
    l.setAttribute("aria-label", p.name + " (fiche sur le site officiel, nouvel onglet)");
    return l;
  }

  function renderRoutine() {
    var box = $("adv-routine");
    box.innerHTML = "";
    if (!RULES) return;
    var zone = a.zone.value, skin = a.skin.value, state = a.state.value, concern = a.concern.value;
    if (!zone && !skin && !state && !concern) return;
    if (NO_SKIN_CATS.indexOf(a.cat.value) !== -1) return;
    var kind = zone === "corps" || zone === "hygiène/fragrance" ? "corps" : "visage";
    var R = RULES[kind];
    if (!R) return;
    var byDefault = !concern;
    /* Besoins par défaut du type et de l'état de peau, limités aux préoccupations de la routine (visage ou corps). */
    var allowed = (ZONE_RULES[kind] || {}).concerns || CONCERNS, defaults = [];
    [skin, state].forEach(function (k) {
      list((RULES.defaultConcerns || {})[k]).forEach(function (c) { if (allowed.indexOf(c) !== -1 && defaults.indexOf(c) === -1) defaults.push(c); });
    });
    var prof = {
      skin: skin,
      state: state,
      concerns: concern ? [concern] : defaults,
      /* Mêmes critères stricts que le conseiller (public particulier, sans parfum). */
      strict: criteria(a, null).filter(function (c) { return c.strict; })
    };

    var sec = el("div", null, "panel routine");
    var peau = [skin, state ? skinLabel(state) : ""].filter(Boolean).join(", ");
    sec.appendChild(el("h3", "Routine proposée : " + R.title.toLowerCase() + (peau ? ", peau " + peau : "")));
    var unmet = prof.strict.filter(function (c) { return !PRODUCTS.some(function (p) { return c.ok(p); }); });
    if (unmet.length) {
      unmet.forEach(function (c) { sec.appendChild(el("p", c.none, "notice strong")); });
      sec.appendChild(el("p", "Aucune routine ne peut être composée avec les produits de la gamme pour ces critères.", "hint"));
      box.appendChild(sec);
      return;
    }
    var basis = "Trame du cours CAP, remplie avec les produits dont la marque indique le type de peau ou la préoccupation.";
    if (prof.concerns.length) basis += (byDefault ? " Besoin retenu par défaut pour ce type et cet état de peau : " : " Préoccupation : ") + prof.concerns.join(", ") + ".";
    var only = [];
    if (a.audience.value) only.push("adaptés (" + a.audience.value + ")");
    if (a.ff.checked) only.push("sans parfum");
    if (only.length) basis += " Seuls les produits indiqués par la marque comme " + only.join(" et ") + " sont retenus.";
    sec.appendChild(el("p", basis, "hint"));

    /* Règles propres aux préoccupations retenues (data/routines.js, concernRules). */
    var focus = {}, added = {}, objectives = [], concernTips = [];
    prof.concerns.forEach(function (c) {
      var r = (RULES.concernRules || {})[c];
      if (!r) return;
      if (r.objective) objectives.push({ c: c, text: r.objective });
      Object.keys(r.emphasize || {}).forEach(function (id) { (focus[id] = focus[id] || []).push({ c: c, text: r.emphasize[id] }); });
      list(r.add).forEach(function (x) {
        if (x.routine && x.routine !== kind) return;
        var lst = added[x.moment] = added[x.moment] || [];
        if (!lst.some(function (s) { return s.id === x.step.id; })) lst.push(x.step);
      });
      list(r.advice).forEach(function (t) { if (concernTips.indexOf(t) === -1) concernTips.push(t); });
    });
    if (objectives.length) {
      var obj = el("ul", null, "objectives");
      objectives.forEach(function (o) {
        var li = el("li");
        li.appendChild(el("strong", "Objectif (" + o.c + ") : "));
        li.appendChild(document.createTextNode(o.text));
        obj.appendChild(li);
      });
      sec.appendChild(obj);
    }

    var chosen = {};
    var grid = el("div", null, "moments");
    R.moments.forEach(function (m) {
      var col = el("div", null, "moment");
      col.appendChild(el("h4", m.name));
      var ol = el("ol");
      m.steps.concat(added[m.name] || []).forEach(function (step) {
        var li = el("li");
        var head = el("p", null, "step");
        head.appendChild(el("strong", step.label));
        if (step.optional) head.appendChild(document.createTextNode(" (" + step.optional + ")"));
        li.appendChild(head);
        if (step.id && focus[step.id]) {
          li.className = "step-focus";
          li.appendChild(el("p", focus[step.id].map(function (f) { return "Pour « " + f.c + " » : " + f.text; }).join(" "), "step-focus-note"));
        }
        var c = step.select ? candidates(step.select, prof) : [];
        if (!c.length) {
          li.appendChild(el("p", step.missing || "Aucun produit de la gamme relevée ne convient à ces critères pour cette étape.", "step-missing"));
          ol.appendChild(li);
          return;
        }
        var best = c[0];
        chosen[best.p.id || best.p.name] = best.p;
        var prod = el("p", null, "step-product");
        prod.appendChild(productLink(best.p));
        prod.appendChild(document.createTextNode(" — " + fmtPrice(best.p)));
        li.appendChild(prod);
        if (isVerified(best.p) && list(best.p.activeIngredients).length) {
          li.appendChild(el("p", "Actifs : " + best.p.activeIngredients.join(", "), "step-actives"));
        }
        var why = [];
        if (best.skinOk) why.push("indiqué par la marque pour la peau " + skin);
        if (best.stateOk) why.push("indiqué par la marque pour la peau " + skinLabel(state));
        if (best.conc.length) why.push("préoccupation « " + best.conc.join(" », « ") + " »");
        if (best.momentOk) why.push("soin du " + step.select.moment);
        li.appendChild(el("p", why.length
          ? "Pourquoi : " + why.join(", ") + "."
          : "Pas d'indication particulière de la marque pour ces critères : choix à valider avec la cliente.", "step-why"));
        if (c.length > 1) li.appendChild(el("p", "Autres possibilités : " + c.slice(1, 3).map(function (x) { return x.p.name; }).join(", ") + ".", "step-alt"));
        ol.appendChild(li);
      });
      col.appendChild(ol);
      grid.appendChild(col);
    });
    sec.appendChild(grid);

    var total = 0, n = 0;
    Object.keys(chosen).forEach(function (k) { if (hasPrice(chosen[k])) { total += chosen[k].price; n++; } });
    if (n) sec.appendChild(el("p", "Coût des " + n + " produits proposés : " + total.toFixed(2).replace(".", ",") + " € (prix indicatifs, chaque produit compté une fois ; les étapes facultatives sont incluses).", "count"));

    var tips = [];
    var adv = kind === "visage" ? RULES : R;
    if (skin && adv.typeAdvice && adv.typeAdvice[skin]) tips.push(adv.typeAdvice[skin]);
    if (state && adv.stateAdvice && adv.stateAdvice[state]) tips.push(adv.stateAdvice[state]);
    concernTips.forEach(function (t) { tips.push(t); });
    list(R.advice).forEach(function (t) { tips.push(t); });
    list(RULES.general).forEach(function (t) { tips.push(t); });
    if (tips.length) {
      sec.appendChild(el("h4", "Conseils à donner"));
      var ul = el("ul");
      tips.forEach(function (t) { ul.appendChild(el("li", t)); });
      sec.appendChild(ul);
    }
    box.appendChild(sec);
  }

  /* Section « Routines » : trame générale des cours, sans produits */
  function renderTrame() {
    var box = $("routine-list");
    box.innerHTML = "";
    if (!RULES) return;
    ["visage", "corps"].forEach(function (kind) {
      var R = RULES[kind];
      if (!R) return;
      var sec = el("div", null, "panel");
      sec.appendChild(el("h3", R.title));
      var grid = el("div", null, "moments");
      R.moments.forEach(function (m) {
        var col = el("div", null, "moment");
        col.appendChild(el("h4", m.name));
        var ol = el("ol");
        m.steps.forEach(function (s) { ol.appendChild(el("li", s.label + (s.optional ? " (" + s.optional + ")" : ""))); });
        col.appendChild(ol);
        grid.appendChild(col);
      });
      sec.appendChild(grid);
      box.appendChild(sec);
    });
  }

  /* À propos */
  $("last-verified").textContent = SITE.lastVerified || "à vérifier";
  var pages = SITE.officialPages || {};
  [["visage", "l-visage"], ["corps", "l-corps"], ["histoire", "l-histoire"]].forEach(function (x) {
    var u = safeUrl(pages[x[0]]);
    if (u) $(x[1]).href = u;
  });

  /* Navigation par vues : une seule section affichée à la fois (#accueil, #catalogue, …). */
  var VIEWS = ["accueil", "catalogue", "conseiller", "routines", "apropos"];
  var BASE_TITLE = document.title, current = null;
  function showView(id, focus) {
    current = id;
    VIEWS.forEach(function (v) { $(v).hidden = v !== id; });
    Array.prototype.forEach.call(document.querySelectorAll("#menu a"), function (l) {
      if (l.getAttribute("href") === "#" + id) l.setAttribute("aria-current", "page");
      else l.removeAttribute("aria-current");
    });
    var h = $(id).querySelector("h1, h2");
    document.title = (id === "accueil" || !h ? "" : h.textContent + " — ") + BASE_TITLE;
    window.scrollTo(0, 0);
    if (focus && h) h.focus({ preventScroll: true });
  }
  function route(focus) {
    var id = location.hash.slice(1);
    if (VIEWS.indexOf(id) !== -1) showView(id, focus);
    else if (!current) showView("accueil", false);
  }
  window.addEventListener("hashchange", function () { route(true); });
  route(false);
  /* Filtres du catalogue ouverts d'emblée sur grand écran seulement. */
  if (window.matchMedia && window.matchMedia("(min-width: 48rem)").matches) $("f-details").open = true;

  renderCatalogue();
  renderAdvisorView();
  renderTrame();
})();

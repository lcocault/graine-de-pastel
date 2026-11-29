(function () {
  "use strict";
  var PRODUCTS = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  var SITE = window.SITE_DATA || {};
  var OFFICIAL = SITE.officialUrl || "https://grainedepastel.com/";
  /* Soins en cabine et techniques (data/services.js) : nouveaux types d'items du catalogue. */
  var TREATMENTS = Array.isArray(window.TREATMENTS) ? window.TREATMENTS : [];
  var TECHNIQUES = Array.isArray(window.TECHNIQUES) ? window.TECHNIQUES : [];
  var SVC = window.SERVICES_INFO || {};
  /* Prix d'un soin = tarif le plus bas, pour le tri et le budget (« à partir de »). */
  TREATMENTS.forEach(function (s) {
    var ps = (Array.isArray(s.options) ? s.options : []).map(function (o) { return o.price; })
      .filter(function (x) { return typeof x === "number" && isFinite(x); });
    if (ps.length) { s.price = Math.min.apply(null, ps); s.priceFrom = ps.length > 1; s.currency = "EUR"; }
  });
  var SERVICES = TREATMENTS.concat(TECHNIQUES);
  var ITEMS = PRODUCTS.concat(SERVICES);
  var KINDS = [["produit", "Produits"], ["soin", "Soins en cabine"], ["technique", "Techniques"]];
  var KIND_TAG = { soin: "Soin en cabine", technique: "Technique" };
  function kindOf(p) { return p.kind === "soin" || p.kind === "technique" ? p.kind : "produit"; }
  /* Zones d'un item : une technique peut en concerner plusieurs (zones). */
  function zonesOf(p) { return Array.isArray(p.zones) ? p.zones : (p.zone ? [p.zone] : []); }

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

  /* Critères applicables pour une zone, une catégorie et un type d'item (vides = indifférents).
     Soins et techniques n'ont ni catégorie, ni texture, ni critères de parfum ; une technique n'a pas de tarif propre. */
  function context(zone, cat, kind) {
    var rule = ZONE_RULES[zone] || {};
    var svc = kind === "soin" || kind === "technique";
    var skinCat = NO_SKIN_CATS.indexOf(cat) === -1;
    return {
      cat: !svc,
      skins: skinCat ? (rule.skins || SKINS) : [],
      states: skinCat ? (rule.states || STATES) : [],
      concerns: skinCat ? (rule.concerns || CONCERNS) : [],
      texture: skinCat && !svc,
      fragranceFree: skinCat && kind !== "technique",
      audience: cat !== "accessoire",
      perfume: !svc && (cat === "parfum" || (!cat && zone === "hygiène/fragrance")),
      price: kind !== "technique"
    };
  }
  function itemContext(p) { return context(zonesOf(p)[0], p.category, kindOf(p)); }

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
    if (kindOf(p) === "technique") return "Sans tarif propre";
    return hasPrice(p) ? (p.priceFrom ? "À partir de " : "") + p.price.toFixed(2).replace(".", ",") + " " + (p.currency === "EUR" || !p.currency ? "€" : p.currency) : "Prix à vérifier";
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

  function setupForm(prefix, labels, moneyId) {
    var F = { labels: labels, money: $(moneyId) };
    FIELDS.forEach(function (k) { F[k] = $(prefix + "-" + k); });
    Object.keys(SOURCES).forEach(function (k) { fillSelect(F[k], labels[k], SOURCES[k]); });
    /* Type d'item (catalogue seulement) : valeur technique, libellé lisible. */
    F.kind = $(prefix + "-kind");
    if (F.kind) {
      fillSelect(F.kind, labels.kind, []);
      KINDS.forEach(function (k) { var o = el("option", k[1]); o.value = k[0]; F.kind.appendChild(o); });
    }
    applyContext(F);
    return F;
  }
  function applyContext(F) {
    var c = context(F.zone.value, F.cat.value, F.kind ? F.kind.value : "");
    show(F.cat, c.cat);
    if (F.money) show(F.money, c.price);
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
      if (e.target === F.zone || e.target === F.cat || e.target === F.kind) applyContext(F);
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
    var key = "";
    function add(val, label, ok, miss, none) {
      if (val) crit.push({ key: key, label: label, ok: ok, miss: typeof miss === "function" ? miss : function () { return miss; }, strict: !!none, none: none });
    }
    function sameField(field, v, what) {
      return [function (p) { return p[field] === v; },
        function (p) { return p[field] ? what + " différente (" + p[field] + ")" : what + " non renseignée"; }];
    }
    var z = F.zone.value, k = F.cat.value, s = F.skin.value, st = F.state.value, cn = F.concern.value, t = F.texture.value,
      au = F.audience.value, sc = F.scent.value, co = F.conc.value, fo = F.format.value;
    var r;

    var kd = F.kind ? F.kind.value : "";
    key = "kind"; add(kd, (KINDS.filter(function (x) { return x[0] === kd; })[0] || [0, kd])[1].toLowerCase(), function (p) { return kindOf(p) === kd; }, "type d'item différent");
    key = "zone"; add(z, "zone « " + z + " »", function (p) { return zonesOf(p).indexOf(z) !== -1; }, "zone différente ou non renseignée");
    key = "cat"; add(k, "type « " + k + " »", function (p) { return p.category === k; }, "type de produit différent");
    key = "skin"; add(s, "peau « " + s + " »", function (p) { return list(p.skinTypes).indexOf(s) !== -1; }, function (p) {
      return itemContext(p).skins.indexOf(s) === -1 ? "type de peau sans objet ici" : "type de peau non indiqué dans les données";
    });
    key = "state"; add(st, "état « " + st + " »", function (p) { return list(p.skinStates).indexOf(st) !== -1; }, function (p) {
      return itemContext(p).states.indexOf(st) === -1 ? "état de peau sans objet ici" : "état de peau non indiqué dans les données";
    });
    key = "concern"; add(cn, "préoccupation « " + cn + " »", function (p) { return list(p.concerns).indexOf(cn) !== -1; }, function (p) {
      return itemContext(p).concerns.indexOf(cn) === -1 ? "préoccupation sans objet ici" : "préoccupation non indiquée dans les données";
    });
    key = "texture"; r = sameField("texture", t, "texture"); add(t, "texture « " + t + " »", r[0], r[1]);
    key = "scent"; r = sameField("scentFamily", sc, "famille olfactive"); add(sc, "famille « " + sc + " »", r[0], r[1]);
    key = "conc"; r = sameField("concentration", co, "concentration"); add(co, "concentration « " + co + " »", r[0], r[1]);
    key = "format"; add(fo, "format « " + fo + " »", function (p) { return p.format === fo; }, function (p) {
      return p.format ? "format différent (" + p.format + ")" : "format non renseigné";
    });
    key = "audience"; add(au, "indiqué : " + au, function (p) { return list(p.suitableFor).indexOf(au) !== -1; }, "non indiqué comme adapté (" + au + ")",
      "La marque n'indique aucun produit ni soin comme adapté (" + au + ") : demander l'avis d'un professionnel de santé.");
    key = "ff"; add(F.ff.checked, "sans parfum", function (p) { return p.fragranceFree === true; }, function (p) {
      return p.fragranceFree === false ? "contient du parfum" : "absence de parfum non vérifiée";
    }, "Aucun produit ni soin n'est indiqué sans parfum dans les données de la marque.");
    key = "budget"; if (budget != null) add(true, "budget ≤ " + budget + " €", function (p) { return hasPrice(p) && p.price <= budget; }, function (p) {
      return hasPrice(p) ? "prix (" + fmtPrice(p) + ") au-dessus du budget" : kindOf(p) === "technique" ? "technique sans tarif propre" : "prix à vérifier";
    });
    return crit;
  }

  function tags(items) {
    var ul = el("ul", null, "tags");
    items.forEach(function (t) { ul.appendChild(el("li", t)); });
    return ul;
  }

  function euros(n) { return n.toFixed(2).replace(".", ",") + " €"; }
  function extLink(text, url, label) {
    var a = el("a", text, "btn ghost");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    if (label) a.setAttribute("aria-label", label);
    return a;
  }
  var TECH_BY_ID = {};
  TECHNIQUES.forEach(function (t) { TECH_BY_ID[t.id] = t; });

  /* Glossaire (data/glossary.js) : les termes peu courants renvoient vers leur définition. */
  var GLOSSARY = Array.isArray(window.GLOSSARY) ? window.GLOSSARY : [];
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var GLOSS_RE = GLOSSARY.map(function (g) {
    var alt = list(g.match).map(escRe).sort(function (a, b) { return b.length - a.length; }).join("|");
    return alt ? { g: g, re: new RegExp("(^|[^\\p{L}\\p{N}])(" + alt + ")[sx]?(?![\\p{L}\\p{N}])", "gu" + (g.exact ? "" : "i")) } : null;
  }).filter(Boolean);
  /* Texte -> fragment où la première occurrence de chaque terme (non encore vu dans « seen ») devient un lien. */
  function glossText(text, seen) {
    var frag = document.createDocumentFragment();
    text = String(text);
    var hits = [];
    GLOSS_RE.forEach(function (x) {
      x.re.lastIndex = 0;
      var m;
      while ((m = x.re.exec(text))) {
        var start = m.index + m[1].length;
        hits.push({ g: x.g, start: start, end: m.index + m[0].length });
      }
    });
    hits.sort(function (a, b) { return a.start - b.start || (b.end - b.start) - (a.end - a.start); });
    var pos = 0;
    hits.forEach(function (h) {
      if (h.start < pos || seen[h.g.id]) return;
      seen[h.g.id] = true;
      if (h.start > pos) frag.appendChild(document.createTextNode(text.slice(pos, h.start)));
      var a = el("a", text.slice(h.start, h.end), "gloss");
      a.href = "#glossaire-" + h.g.id;
      a.title = "Définition dans le glossaire";
      frag.appendChild(a);
      pos = h.end;
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    return frag;
  }
  function glossPara(label, text, seen, cls) {
    var p = el("p", label, cls);
    p.appendChild(glossText(text, seen));
    return p;
  }

  function card(p, why) {
    var kind = kindOf(p);
    var c = el("article", null, "card" + (kind !== "produit" ? " card-" + kind : ""));
    c.appendChild(el("h3", p.name || "Produit sans nom"));
    var meta = [KIND_TAG[kind]].concat(zonesOf(p), [p.category, p.texture, p.scentFamily, p.concentration, p.format]).filter(Boolean);
    if (meta.length) c.appendChild(tags(meta));
    if (kind === "soin" && list(p.options).length) {
      var ul = el("ul", null, "options");
      p.options.forEach(function (o) {
        var li = el("li");
        li.appendChild(el("span", o.duration));
        li.appendChild(el("strong", typeof o.price === "number" ? euros(o.price) : "à vérifier"));
        ul.appendChild(li);
      });
      c.appendChild(ul);
      c.appendChild(el("p", "Tarifs indicatifs selon la durée choisie.", "hint small"));
    } else if (kind === "technique") {
      c.appendChild(el("p", "Technique utilisée dans les soins en cabine : pas de tarif propre.", "price"));
    } else {
      c.appendChild(el("p", fmtPrice(p) + (hasPrice(p) ? " (indicatif)" : ""), "price"));
    }
    if (isVerified(p)) {
      var seen = {};
      if (p.brandName) c.appendChild(el("p", p.brandName, "notes"));
      if (p.booking) c.appendChild(el("p", p.booking + ".", "notes"));
      if (list(p.activeIngredients).length) c.appendChild(glossPara("Actifs : ", p.activeIngredients.join(", "), seen));
      var sn = p.scentNotes || {};
      [["top", "Notes de tête"], ["heart", "Notes de cœur"], ["base", "Notes de fond"]].forEach(function (x) {
        if (list(sn[x[0]]).length) c.appendChild(el("p", x[1] + " : " + sn[x[0]].join(", "), "notes"));
      });
      if (list(p.benefits).length) c.appendChild(glossPara("Bénéfices : ", p.benefits.join(", "), seen));
      if (p.fragranceFree === true) c.appendChild(el("p", "Sans parfum"));
      if (list(p.suitableFor).length) c.appendChild(el("p", "Indiqué par la marque pour : " + p.suitableFor.join(", ")));
      if (p.description) c.appendChild(glossPara("", p.description, seen));
      var used = list(p.techniques).map(function (id) { return TECH_BY_ID[id]; }).filter(Boolean);
      if (used.length) c.appendChild(el("p", "Technique utilisée : " + used.map(function (t) { return t.name; }).join(", ")));
    }
    if (kind === "soin" && SVC.place) c.appendChild(el("p", "Lieu : " + SVC.place + ".", "notes"));
    c.appendChild(el("p", isVerified(p)
      ? "Informations vérifiées" + (p.verifiedAt ? " le " + p.verifiedAt : "") + (p.source ? " (" + p.source + ")" : "")
      : "Informations à vérifier", "status"));
    if (why) c.appendChild(el("p", why, "why"));
    var url = safeUrl(p.officialUrl);
    if (url) c.appendChild(extLink(kind === "soin" ? "Voir les soins cabine sur le site officiel" : "Voir la fiche sur le site officiel", url,
      "Voir « " + (p.name || "produit") + " » sur le site officiel (nouvel onglet)"));
    var book = safeUrl(SVC.booking);
    if (kind === "soin" && book) c.appendChild(extLink("Prendre rendez-vous", book, "Prendre rendez-vous pour « " + p.name + " » (Planity, nouvel onglet)"));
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
    kind: "Tous", zone: "Toutes", cat: "Toutes", skin: "Tous", state: "Tous", concern: "Toutes", texture: "Toutes",
    scent: "Toutes", conc: "Toutes", format: "Tous", audience: "Tous publics"
  }, "f-price");
  var fq = $("f-q"), fprice = $("f-price"), fsort = $("f-sort");

  function renderCatalogue() {
    var max = parseBudget(fprice, $("f-price-err"));
    var q = norm(fq.value.trim());
    var crit = criteria(f, max === undefined ? null : max);
    var res = ITEMS.filter(function (p) {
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
    var nb = { produit: 0, soin: 0, technique: 0 };
    res.forEach(function (p) { nb[kindOf(p)]++; });
    var parts = [];
    if (nb.produit) parts.push(nb.produit + " produit" + (nb.produit > 1 ? "s" : ""));
    if (nb.soin) parts.push(nb.soin + " soin" + (nb.soin > 1 ? "s" : ""));
    if (nb.technique) parts.push(nb.technique + " technique" + (nb.technique > 1 ? "s" : ""));
    $("cat-count").textContent = res.length + " résultat" + (res.length > 1 ? "s" : "") + " sur " + ITEMS.length + (parts.length ? " : " + parts.join(", ") : "") + ".";
    if (!res.length) {
      box.appendChild(emptyState(ITEMS.length
        ? "Aucun résultat ne correspond à ces critères. Essayez d'élargir la recherche ou de réinitialiser les filtres."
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
  }, "a-budget");
  var abudget = $("a-budget");
  var W_PRODUCTS = { sg: "produit", pl: "produits", none: "Aucun produit" };

  /* Classe pool selon crit : messages dans box, cartes dans grid (box par défaut).
     Les critères stricts filtrent d'abord : ils ne font jamais l'objet d'un compromis. */
  function suggest(box, pool, crit, w, grid) {
    grid = grid || box;
    var strict = crit.filter(function (c) { return c.strict; });
    var soft = crit.filter(function (c) { return !c.strict; });
    var kept = pool.filter(function (p) { return strict.every(function (c) { return c.ok(p); }); });
    if (strict.length && !kept.length) {
      strict.forEach(function (c) { box.appendChild(el("p", c.none, "notice strong")); });
      box.appendChild(emptyState(pool.length
        ? "Rien ne peut être proposé avec ces critères."
        : "Rien n'a encore été renseigné (données à compléter dans data/)."));
      return;
    }
    var strictLabels = strict.map(function (c) { return c.label; });
    var scored = kept.map(function (p) {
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
      intro = exact.length + " " + (exact.length > 1 ? w.pl + " compatibles" : w.sg + " compatible") + " avec tous les critères renseignés.";
    } else {
      /* Résultats les plus proches : seulement ceux auxquels il manque le moins de critères. */
      var near = scored.filter(function (s) { return s.nOk; });
      var minKo = near.reduce(function (m, s) { return Math.min(m, s.ko.length); }, Infinity);
      shown = near.filter(function (s) { return s.ko.length === minKo; });
      intro = shown.length
        ? "Aucune correspondance exacte. Voici les plus proches : il leur manque " + minKo + " critère" + (minKo > 1 ? "s" : "") + ", indiqué" + (minKo > 1 ? "s" : "") + " en compromis."
          + (strict.length ? " Les critères « public particulier » et « sans parfum » ne sont jamais assouplis." : "")
        : w.none + " ne correspond, même partiellement.";
    }
    box.appendChild(el("p", intro, "count"));
    if (!shown.length) {
      box.appendChild(emptyState(pool.length
        ? "Essayez de retirer un critère ou d'augmenter le budget."
        : "Rien n'a encore été renseigné (données à compléter dans data/)."));
      return;
    }
    shown.forEach(function (s) {
      var why = "Pourquoi : " + s.ok.join(", ") + ".";
      if (s.ko.length) why += " Compromis : " + s.ko.join(" ; ") + ".";
      grid.appendChild(card(s.p, why));
    });
  }

  /* Critères propres aux produits, sans objet pour les soins et techniques. */
  var PRODUCT_ONLY = ["cat", "texture", "scent", "conc", "format"];
  var SERVICE_ZONES = ["", "visage", "yeux", "autre"];

  function renderAdvisor() {
    renderRoutine();
    var box = $("adv-results"), sbox = $("adv-services");
    box.innerHTML = "";
    sbox.innerHTML = "";
    var budget = parseBudget(abudget, $("a-budget-err"));
    if (budget === undefined) return;
    var crit = criteria(a, budget);

    if (!crit.length) {
      box.appendChild(el("p", "Choisissez au moins un critère pour obtenir des suggestions.", "empty"));
      return;
    }
    suggest(box, PRODUCTS, crit, W_PRODUCTS);

    /* Soins en cabine et techniques : visage et yeux, hors parfums et accessoires. */
    if (SERVICE_ZONES.indexOf(a.zone.value) === -1 || NO_SKIN_CATS.indexOf(a.cat.value) !== -1) return;
    var scrit = crit.filter(function (c) { return PRODUCT_ONLY.indexOf(c.key) === -1; });
    if (!scrit.some(function (c) { return c.key !== "budget"; })) return;
    var intro = el("div", null, "notice");
    intro.appendChild(el("p", "Les soins sont réalisés par les dermo-consultantes" + (SVC.place ? " à la " + SVC.place.charAt(0).toLowerCase() + SVC.place.slice(1) : "") + ". "
      + "Les techniques ne se réservent pas seules : elles entrent dans les protocoles personnalisés des soins en cabine.", null));
    var book = safeUrl(SVC.booking);
    if (book) intro.appendChild(extLink("Prendre rendez-vous", book, "Prendre rendez-vous pour un soin (Planity, nouvel onglet)"));
    sbox.appendChild(intro);
    var tcrit = scrit.filter(function (c) { return c.key !== "budget" && c.key !== "ff"; });
    [["Soins en cabine", TREATMENTS, scrit, { sg: "soin", pl: "soins", none: "Aucun soin" }],
     ["Techniques", TECHNIQUES, tcrit, { sg: "technique", pl: "techniques", none: "Aucune technique" }]].forEach(function (g) {
      if (!g[1].length) return;
      sbox.appendChild(el("h3", g[0]));
      var msg = el("div"), grid = el("div", null, "cards");
      sbox.appendChild(msg);
      sbox.appendChild(grid);
      suggest(msg, g[1], g[2], g[3], grid);
    });
  }
  /* Onglets « Produits » / « Soins en cabine » / « Routine proposée » sous le formulaire du conseiller. */
  var TABS = [["results", "adv-results", "Produits"], ["services", "adv-services", "Soins et techniques"], ["routine", "adv-routine", "Routine proposée"]];
  var advTab = "results";
  function updateAdvTabs() {
    var avail = TABS.filter(function (t) { return t[0] === "results" || !!$(t[1]).firstChild; });
    var ids = avail.map(function (t) { return t[0]; });
    var cur = ids.indexOf(advTab) !== -1 ? advTab : "results";
    $("adv-tabs").hidden = avail.length < 2;
    TABS.forEach(function (t) {
      var on = t[0] === cur, btn = $("tab-" + t[0]);
      $(t[1]).hidden = !on;
      btn.hidden = ids.indexOf(t[0]) === -1;
      btn.setAttribute("aria-pressed", String(on));
      var n = t[0] === "routine" ? -1 : $(t[1]).querySelectorAll(".card").length;
      btn.textContent = t[2] + (n >= 0 ? " (" + n + ")" : "");
    });
  }
  function renderAdvisorView() { renderAdvisor(); updateAdvTabs(); }
  TABS.forEach(function (t) {
    $("tab-" + t[0]).addEventListener("click", function () { advTab = t[0]; updateAdvTabs(); });
  });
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
          li.appendChild(glossPara("Actifs : ", best.p.activeIngredients.join(", "), {}, "step-actives"));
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

    /* En complément, en institut : soins en cabine du visage répondant aux besoins retenus (mêmes critères stricts). */
    if (kind === "visage") {
      var known = !!skin && TREATMENTS.some(function (t) { return list(t.skinTypes).indexOf(skin) !== -1; });
      var spa = TREATMENTS.filter(function (t) {
        if (!prof.strict.every(function (c) { return c.ok(t); })) return false;
        if (zone && zone !== "autre" && t.zone !== zone && !(zone === "visage" && t.zone === "yeux")) return false;
        return !(known && list(t.skinTypes).length && t.skinTypes.indexOf(skin) === -1);
      }).map(function (t) {
        var conc = prof.concerns.filter(function (c) { return list(t.concerns).indexOf(c) !== -1; });
        var skinOk = !!skin && list(t.skinTypes).indexOf(skin) !== -1;
        var stateOk = !!state && list(t.skinStates).indexOf(state) !== -1;
        return { p: t, conc: conc, skinOk: skinOk, stateOk: stateOk, score: conc.length * 3 + (skinOk ? 2 : 0) + (stateOk ? 2 : 0) };
      }).filter(function (x) { return x.conc.length || x.skinOk || x.stateOk; })
        .sort(function (x, y) { return y.score - x.score || byPrice(x, y); }).slice(0, 2);
      if (spa.length) {
        var inst = el("div", null, "institute");
        inst.appendChild(el("h4", "En complément, en institut"));
        var ul2 = el("ul");
        spa.forEach(function (x) {
          var li = el("li");
          var head = el("p", null, "step-product");
          head.appendChild(el("strong", x.p.name));
          head.appendChild(document.createTextNode(" — " + list(x.p.options).map(function (o) { return o.duration + " : " + euros(o.price); }).join(" · ")));
          li.appendChild(head);
          var why = [];
          if (x.conc.length) why.push("préoccupation « " + x.conc.join(" », « ") + " »");
          if (x.skinOk) why.push("indiqué pour la peau " + skin);
          if (x.stateOk) why.push("indiqué pour la peau " + skinLabel(state));
          li.appendChild(el("p", "Pourquoi : " + why.join(", ") + ".", "step-why"));
          ul2.appendChild(li);
        });
        inst.appendChild(ul2);
        inst.appendChild(el("p", "Soins réalisés par les dermo-consultantes" + (SVC.place ? " (" + SVC.place + ")" : "") + " : détails dans l'onglet « Soins et techniques ». Non compris dans le coût ci-dessous.", "hint small"));
        sec.appendChild(inst);
      }
    }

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

  /* Histoire : actifs de pastel liés aux brevets, et produits ou soins qui les contiennent. */
  var PATENT_ACTIVES = [
    ["2013", "Pro-collagène de pastel"],
    ["2015", "Omégas 3, 6, 9 de pastel"],
    ["2018", "Bioflavonoïdes de pastel"],
    ["2019", "Polyphénols de pastel"]
  ];
  var hist = $("hist-actives");
  if (hist) PATENT_ACTIVES.forEach(function (x) {
    var key = norm(x[1]);
    var found = ITEMS.filter(function (p) {
      return isVerified(p) && list(p.activeIngredients).some(function (i) { return norm(i).indexOf(key) === 0; });
    }).map(function (p) { return p.name; });
    if (!found.length) return;
    var li = el("li");
    li.appendChild(el("strong", x[1] + " (brevet " + x[0] + ") : "));
    var shown = found.slice(0, 6).join(", ");
    li.appendChild(document.createTextNode(shown + (found.length > 6 ? " et " + (found.length - 6) + " autres" : "") + "."));
    hist.appendChild(li);
  });

  /* À propos */
  $("last-verified").textContent = SITE.lastVerified || "à vérifier";
  var pages = SITE.officialPages || {};
  [["visage", "l-visage"], ["corps", "l-corps"], ["histoire", "l-histoire"]].forEach(function (x) {
    var u = safeUrl(pages[x[0]]);
    if (u) $(x[1]).href = u;
  });

  /* Glossaire : liste des définitions ; les termes cités dans une définition y renvoient aussi. */
  var glossList = $("gloss-list");
  if (glossList) GLOSSARY.slice().sort(function (a, b) { return norm(a.term).localeCompare(norm(b.term), "fr"); }).forEach(function (g) {
    var dt = el("dt", g.term);
    dt.id = "glossaire-" + g.id;
    dt.tabIndex = -1;
    var dd = el("dd");
    var own = {}; own[g.id] = true;
    dd.appendChild(glossText(g.definition, own));
    if (g.brand) dd.appendChild(el("span", " D'après les indications de la marque.", "hint small"));
    glossList.appendChild(dt);
    glossList.appendChild(dd);
  });
  /* Textes fixes de la page « Histoire » marqués data-gloss : termes reliés au glossaire. */
  Array.prototype.forEach.call(document.querySelectorAll("[data-gloss]"), function (box) {
    var seen = {};
    Array.prototype.forEach.call(box.querySelectorAll("p, li"), function (n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (t) {
        if (t.nodeType === 3 && t.nodeValue.trim()) n.replaceChild(glossText(t.nodeValue, seen), t);
      });
    });
  });

  /* Navigation par vues : une seule section affichée à la fois (#accueil, #catalogue, …).
     #glossaire-<terme> ouvre le glossaire sur ce terme ; « Revenir » ramène là où l'on était. */
  var VIEWS = ["accueil", "catalogue", "conseiller", "routines", "histoire", "apropos", "glossaire"];
  var BASE_TITLE = document.title, current = null, returnTo = null;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.gloss");
    if (a && current !== "glossaire") returnTo = { view: current, y: window.scrollY, el: a };
  });
  var glossBack = $("gloss-back");
  if (glossBack) glossBack.addEventListener("click", function () { history.back(); });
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
    var id = decodeURIComponent(location.hash.slice(1));
    var term = /^glossaire-/.test(id) ? $(id) : null;
    if (term) {
      showView("glossaire", false);
      if (glossBack) glossBack.hidden = !returnTo;
      term.scrollIntoView();
      term.focus({ preventScroll: true });
    } else if (VIEWS.indexOf(id) !== -1) {
      var back = returnTo && returnTo.view === id ? returnTo : null;
      if (id !== "glossaire") returnTo = null;
      if (glossBack) glossBack.hidden = !returnTo;
      showView(id, focus && !back);
      if (back) {
        window.scrollTo(0, back.y);
        if (document.contains(back.el)) back.el.focus({ preventScroll: true });
      }
    } else if (!current) showView("accueil", false);
  }
  window.addEventListener("hashchange", function () { route(true); });
  route(false);
  /* Filtres du catalogue ouverts d'emblée sur grand écran seulement. */
  if (window.matchMedia && window.matchMedia("(min-width: 48rem)").matches) $("f-details").open = true;

  renderCatalogue();
  renderAdvisorView();
  renderTrame();
})();

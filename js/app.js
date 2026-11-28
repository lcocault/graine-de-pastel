(function () {
  "use strict";
  var PRODUCTS = Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  var SITE = window.SITE_DATA || {};
  var OFFICIAL = SITE.officialUrl || "https://grainedepastel.com/";

  var ZONES = ["visage", "corps", "lèvres", "yeux", "hygiène/fragrance", "autre"];
  var CATS = ["nettoyant", "tonique", "sérum", "crème", "baume", "soin corps", "parfum", "accessoire", "autre"];
  var SKINS = ["sensible", "normale", "sèche", "sèche/alipidique", "mixte", "grasse", "tendance atopique", "mature"];
  var CONCERNS = ["hydratation", "inconfort", "rougeurs", "imperfections", "éclat", "taches", "fermeté/rides", "déshydratation", "sécheresse", "autre"];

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
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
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

  function tags(items) {
    var ul = el("ul", null, "tags");
    items.forEach(function (t) { ul.appendChild(el("li", t)); });
    return ul;
  }

  function card(p, why) {
    var c = el("article", null, "card");
    c.appendChild(el("h3", p.name || "Produit sans nom"));
    var meta = [p.zone, p.category].filter(Boolean);
    if (meta.length) c.appendChild(tags(meta));
    c.appendChild(el("p", fmtPrice(p) + (hasPrice(p) ? " (indicatif)" : ""), "price"));
    if (isVerified(p)) {
      if (list(p.activeIngredients).length) c.appendChild(el("p", "Actifs : " + p.activeIngredients.join(", ")));
      if (list(p.benefits).length) c.appendChild(el("p", "Bénéfices : " + p.benefits.join(", ")));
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

  /* Catalogue */
  var f = {
    q: $("f-q"), cat: $("f-cat"), zone: $("f-zone"), skin: $("f-skin"),
    concern: $("f-concern"), price: $("f-price"), sort: $("f-sort")
  };
  fillSelect(f.cat, "Toutes", CATS);
  fillSelect(f.zone, "Toutes", ZONES);
  fillSelect(f.skin, "Tous", SKINS);
  fillSelect(f.concern, "Tous", CONCERNS);

  function renderCatalogue() {
    var max = parseBudget(f.price, $("f-price-err"));
    var q = norm(f.q.value.trim());
    var res = PRODUCTS.filter(function (p) {
      if (q && norm(p.name).indexOf(q) === -1) return false;
      if (f.cat.value && p.category !== f.cat.value) return false;
      if (f.zone.value && p.zone !== f.zone.value) return false;
      if (f.skin.value && list(p.skinTypes).indexOf(f.skin.value) === -1) return false;
      if (f.concern.value && list(p.concerns).indexOf(f.concern.value) === -1) return false;
      if (max != null && max !== undefined && !(hasPrice(p) && p.price <= max)) return false;
      return true;
    });
    var s = f.sort.value;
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
  Object.keys(f).forEach(function (k) {
    f[k].addEventListener("input", renderCatalogue);
    f[k].addEventListener("change", renderCatalogue);
  });
  $("filters").addEventListener("reset", function () { setTimeout(renderCatalogue, 0); $("f-price-err").textContent = ""; });
  $("filters").addEventListener("submit", function (e) { e.preventDefault(); });

  /* Conseiller */
  var a = { zone: $("a-zone"), cat: $("a-cat"), skin: $("a-skin"), concern: $("a-concern"), budget: $("a-budget") };

  function renderAdvisor() {
    var box = $("adv-results");
    box.innerHTML = "";
    var budget = parseBudget(a.budget, $("a-budget-err"));
    if (budget === undefined) return;
    var crit = [];
    if (a.zone.value) crit.push({ k: "zone", label: "zone « " + a.zone.value + " »", ok: function (p) { return p.zone === a.zone.value; }, miss: "zone différente ou non renseignée" });
    if (a.cat.value) crit.push({ k: "cat", label: "type « " + a.cat.value + " »", ok: function (p) { return p.category === a.cat.value; }, miss: "type de produit différent" });
    if (a.skin.value) crit.push({ k: "skin", label: "peau « " + a.skin.value + " »", ok: function (p) { return list(p.skinTypes).indexOf(a.skin.value) !== -1; }, miss: "type de peau non indiqué dans les données" });
    if (a.concern.value) crit.push({ k: "concern", label: "préoccupation « " + a.concern.value + " »", ok: function (p) { return list(p.concerns).indexOf(a.concern.value) !== -1; }, miss: "préoccupation non indiquée dans les données" });
    if (budget != null) crit.push({ k: "budget", label: "budget ≤ " + budget + " €", ok: function (p) { return hasPrice(p) && p.price <= budget; }, miss: function (p) { return hasPrice(p) ? "prix (" + fmtPrice(p) + ") au-dessus du budget" : "prix à vérifier"; } });

    if (!crit.length) {
      box.appendChild(el("p", "Choisissez au moins un critère pour obtenir des suggestions.", "empty"));
      return;
    }
    var scored = PRODUCTS.map(function (p) {
      var okc = [], ko = [];
      crit.forEach(function (c) {
        if (c.ok(p)) okc.push(c.label);
        else ko.push(typeof c.miss === "function" ? c.miss(p) : c.miss);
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
  Object.keys(a).forEach(function (k) { a[k].addEventListener("input", renderAdvisor); a[k].addEventListener("change", renderAdvisor); });
  $("advisor").addEventListener("reset", function () { setTimeout(renderAdvisor, 0); $("a-budget-err").textContent = ""; });
  $("advisor").addEventListener("submit", function (e) { e.preventDefault(); });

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

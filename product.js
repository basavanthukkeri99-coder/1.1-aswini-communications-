/* ==========================================================================
   Product detail page — reads ?id= and renders from window.AC_PRODUCTS
   ========================================================================== */
(function () {
  "use strict";

  function dict() {
    var lang = document.documentElement.lang === "kn" ? "kn" : "en";
    return (window.AC_I18N && window.AC_I18N[lang]) || {};
  }
  function L(k, fb) {
    var v = dict()[k];
    return typeof v === "string" ? v : (fb || k);
  }
  function inr(n) {
    try { return "\u20b9" + Number(n).toLocaleString("en-IN"); }
    catch (e) { return "\u20b9" + n; }
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function stars(r) {
    var full = Math.round(r);
    var out = "";
    for (var i = 1; i <= 5; i++) out += i <= full ? "\u2605" : "\u2606";
    return out;
  }

  var GALS = ["gal0", "gal1", "gal2", "gal3", "gal4", "gal5"];
  var slideTimer = null;

  function tile(product, label, kind, idx) {
    var cls = GALS[idx % GALS.length];
    var shape = kind === "back"
      ? '<div class="pdp-phone back"><span class="cam"></span></div>'
      : '<div class="pdp-phone"><span class="notch"></span></div>';
    var photo = '<img class="pdp-photo" src="assets/img/' + product.id + '-' + (idx + 1) +
      '.webp?v=5" alt="" loading="lazy" onerror="this.remove()">';
    return '<div class="pdp-tile ' + cls + '">' + photo + shape +
      '<span class="tile-label">' + esc(label) + "</span></div>";
  }

  function render() {
    var root = document.getElementById("pdpRoot");
    if (!root) return;
    document.body.classList.remove("has-pdp-bar");

    var id = new URLSearchParams(location.search).get("id") || "";
    var all = window.AC_DATA || window.AC_PRODUCTS || [];
    var p = all.filter(function (x) { return x.id === id; })[0];

    if (!p) {
      root.innerHTML =
        '<div class="empty-state show" style="margin-top:1rem">' +
        '<h2 style="margin:0 0 .4rem">' + esc(L("pd.notfound", "Product not found")) + "</h2>" +
        '<a class="btn btn-primary" href="mobiles.html" style="margin-top:1rem">' +
        esc(L("pd.back", "Back to all phones")) + "</a></div>";
      return;
    }

    document.title = p.name + " | Ashwini Communications";
    document.body.classList.add("has-pdp-bar");
    var crumb = document.getElementById("pdpCrumb");
    if (crumb) crumb.textContent = p.name;

    var brandCount = all.filter(function (x) { return x.brand === p.brand; }).length;
    var off = p.mrp > p.price ? Math.round((p.mrp - p.price) * 100 / p.mrp) : 0;

    /* ---------- gallery ---------- */
    var gallery = [];
    gallery.push({ label: p.colors[0] + " \u00b7 Front", kind: "front" });
    gallery.push({ label: p.colors[0] + " \u00b7 Back", kind: "back" });
    for (var i = 1; i < Math.min(p.colors.length, 4); i++) {
      gallery.push({ label: p.colors[i], kind: "front" });
    }

    var mainTile = tile(p, gallery[0].label, gallery[0].kind, 0);
    var thumbs = gallery.map(function (g, i) {
      return '<button class="pdp-thumb ' + GALS[i % GALS.length] + (i === 0 ? " active" : "") +
        '" data-idx="' + i + '" type="button" aria-label="' + esc(g.label) + '">' +
        (g.kind === "back" ? '<span class="mini-cam"></span>' : '<span class="mini-phone"></span>') +
        "</button>";
    }).join("");
    var dots = gallery.map(function (g, i) {
      return '<span class="dot' + (i === 0 ? " on" : "") + '" data-dot="' + i + '"></span>';
    }).join("");

    /* ---------- variants ---------- */
    var variants = p.variants.map(function (v, i) {
      var lbl = v.ram ? (v.ram + " + " + v.storage) : L("pd.standard", "Standard");
      return '<button class="variant' + (i === 0 ? " active" : "") + '" type="button" data-variant="' + i +
        '"><span>' + esc(lbl) + "</span><strong>" + inr(v.price) + "</strong></button>";
    }).join("");

    /* ---------- colours ---------- */
    var colours = p.colors.map(function (c, i) {
      return '<button class="colour' + (i === 0 ? " active" : "") + '" type="button" data-colour="' + i +
        '" title="' + esc(c) + '"><span class="sw sw' + (i % 5) + '"></span>' + esc(c) + "</button>";
    }).join("");

    /* ---------- highlights ---------- */
    var highlights = [
      p.specs.display, p.specs.camera, p.specs.battery, p.specs.processor
    ].filter(function (h) { return h; }).map(function (h) {
      return '<li><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' + esc(h) + "</li>";
    }).join("");

    /* ---------- specs ---------- */
    var specRows = [
      ["spec.display", p.specs.display], ["spec.processor", p.specs.processor],
      ["spec.camera", p.specs.camera], ["spec.battery", p.specs.battery],
      ["spec.os", p.specs.os]
    ].filter(function (r) { return r[1]; }).map(function (r) {
      return "<tr><th>" + esc(L(r[0], r[0].split(".")[1])) + "</th><td>" + esc(r[1]) + "</td></tr>";
    }).join("");

    /* ---------- similar ---------- */
    var similar = all.filter(function (x) { return x.brand === p.brand && x.id !== p.id; }).slice(0, 4);
    if (similar.length < 4) {
      similar = similar.concat(all.filter(function (x) {
        return x.brand !== p.brand && x.band === p.band;
      }).slice(0, 4 - similar.length));
    }
    var simHtml = similar.map(function (s) {
      var offS = s.mrp > s.price ? Math.round((s.mrp - s.price) * 100 / s.mrp) : 0;
      return '<a class="product" href="product.html?id=' + s.id + '" style="text-decoration:none">' +
        '<div class="product-art"><div class="ph"></div><span class="initials">' +
        esc(s.brand.slice(0, 2).toUpperCase()) + "</span></div>" +
        '<div class="product-body"><div class="product-brand">' + esc(s.brand) + "</div>" +
        '<h3 class="product-name">' + esc(s.name) + "</h3>" +
        '<div class="price-row"><span class="p-now">' + inr(s.price) + "</span>" +
        (offS ? '<span class="p-off">' + offS + "% " + esc(L("pd.off", "off")) + "</span>" : "") +
        "</div></div></a>";
    }).join("");

    var waText = (window.AC_WA_LANG === "kn" ? "\u0ca8\u0cae\u0cb8\u0ccd\u0c95\u0cbe\u0cb0, \u0c88 \u0cab\u0ccb\u0ca8\u0ccd\u0ca8 \u0cac\u0c97\u0ccd\u0c97\u0cc6 \u0cae\u0cbe\u0cb9\u0cbf\u0ca4\u0cbf \u0cac\u0cc7\u0c95\u0cc1: " : "Hello, I would like to know more about this phone: ") + p.name;

    root.innerHTML =
      '<div class="pdp">' +
        '<div class="pdp-gallery">' +
          '<div class="pdp-main" id="pdpMain">' + mainTile + "</div>" +
          '<div class="pdp-dots">' + dots + "</div>" +
          '<div class="pdp-thumbs">' + thumbs + "</div>" +
        "</div>" +
        '<div class="pdp-info">' +
          '<a class="pdp-brand" href="mobiles.html?brand=' + encodeURIComponent(p.brand) + '">' +
            esc(p.brand) + " \u00b7 " + brandCount + " " + esc(L("pd.models", "models")) + "</a>" +
          "<h1>" + esc(p.name) + "</h1>" +
          '<div class="pdp-price">' +
            (p.price > 0
              ? '<span class="now">' + inr(p.price) + "</span>" +
                (p.mrp > p.price ? '<span class="mrp">' + inr(p.mrp) + "</span>" : "") +
                (off ? '<span class="off">' + off + "% " + esc(L("pd.off", "off")) + "</span>" : "")
              : '<span class="now ask" data-i18n="price.ask">' + esc(L("price.ask", "Call for price")) + "</span>") +
            "</div>" +
          (variants ? '<div class="pdp-block"><h3>' + esc(L("pd.variants", "Variants")) + '</h3><div class="variants">' + variants + "</div></div>" : "") +
          (colours ? '<div class="pdp-block"><h3>' + esc(L("pd.colours", "Colours")) + '</h3><div class="colours">' + colours + "</div></div>" : "") +
          (highlights ? '<div class="pdp-block"><h3>' + esc(L("pd.highlights", "Highlights")) + '</h3><ul class="highlights">' + highlights + "</ul></div>" : "") +
          '<div class="pdp-cta">' +
            '<a class="btn btn-wa btn-block" href="https://wa.me/' + window.AC.whatsapp + "?text=" + encodeURIComponent(waText) + '" target="_blank" rel="noopener">' +
              esc(L("pd.waorder", "Order on WhatsApp")) + "</a>" +
            '<a class="btn btn-ghost btn-block" href="tel:' + window.AC.phoneRaw + '">' + esc(L("pd.callorder", "Call to order")) + " " + esc(window.AC.phoneDisplay) + "</a>" +
          "</div>" +
          '<ul class="pdp-trust"><li>' + esc(L("pd.trust1", "")) + "</li><li>" + esc(L("pd.trust2", "")) + "</li><li>" + esc(L("pd.trust3", "")) + "</li></ul>" +
        "</div>" +
      "</div>" +
      (specRows ? '<section class="pdp-specs"><h2>' + esc(L("pd.specs", "Specifications")) + "</h2><table>" + specRows + "</table></section>" : "") +
      (simHtml ? '<section class="pdp-similar"><h2>' + esc(L("pd.similar", "Similar products")) + '</h2><div class="grid g-4">' + simHtml + "</div></section>" : "") +
      '<div class="pdp-bar"><div><span class="bar-price">' + (p.price > 0 ? inr(p.price) : esc(L("price.ask", "Call for price"))) + "</span><small>" + esc(p.name) + "</small></div>" +
        '<a class="btn btn-wa" href="https://wa.me/' + window.AC.whatsapp + "?text=" + encodeURIComponent(waText) + '" target="_blank" rel="noopener">' +
        esc(L("pd.order", "Order")) + "</a></div>";

    /* gallery interaction */
    var mainEl = document.getElementById("pdpMain");
    var allDots = root.querySelectorAll("[data-dot]");
    var thumbs = root.querySelectorAll("[data-idx]");
    var cur = 0;

    function show(i) {
      cur = ((i % gallery.length) + gallery.length) % gallery.length;
      mainEl.innerHTML = tile(p, gallery[cur].label, gallery[cur].kind, cur);
      thumbs.forEach(function (x, k) { x.classList.toggle("active", k === cur); });
      allDots.forEach(function (d) { d.classList.toggle("on", +d.getAttribute("data-dot") === cur); });
    }

    function startSlide() {
      if (slideTimer) clearInterval(slideTimer);
      if (gallery.length < 2) return;
      slideTimer = setInterval(function () { show(cur + 1); }, 2000);
    }

    thumbs.forEach(function (b) {
      b.addEventListener("click", function () {
        show(+b.getAttribute("data-idx"));
        startSlide();
      });
    });
    startSlide();
    root.querySelectorAll("[data-variant]").forEach(function (b) {
      b.addEventListener("click", function () {
        root.querySelectorAll("[data-variant]").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        var v = p.variants[+b.getAttribute("data-variant")];
        if (!v || !v.price) return;
        var now = root.querySelector(".pdp-price .now");
        if (now) { now.textContent = inr(v.price); now.classList.remove("ask"); }
        var bar = root.querySelector(".bar-price");
        if (bar) bar.textContent = inr(v.price);
        var mrp = root.querySelector(".pdp-price .mrp");
        if (mrp && p.mrp > v.price) mrp.textContent = inr(p.mrp);
      });
    });
    root.querySelectorAll("[data-colour]").forEach(function (b) {
      b.addEventListener("click", function () {
        root.querySelectorAll("[data-colour]").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
      });
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    if (window.AC_DATA) { render(); return; }
    fetch("/api/products", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.products && d.products.length) window.AC_DATA = d.products;
        render();
      })
      .catch(function () { render(); });
  }

  document.addEventListener("ac:lang", render);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

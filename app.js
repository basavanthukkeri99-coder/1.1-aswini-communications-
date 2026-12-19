/* ==========================================================================
   Ashwini Communications — site behaviour
   ========================================================================== */
(function () {
  "use strict";

  var STORE_KEY = "ac_lang";
  var lang = "en";

  /* ---------- WhatsApp pre-filled messages ---------- */
  var WA_MSG = {
    en: {
      general: "Hello Ashwini Communications, I would like to know more about your phones and offers.",
      repair: "Hello, I need a repair. My phone model is ",
      exchange: "Hello, I want to know the exchange value of my old phone. Model: ",
      product: "Hello, I would like to know the price of ",
      accessory: "Hello, I would like to know the price of this accessory: ",
      quote: "Hello, I would like a quote for a repair. My phone model is ",
      visit: "Hello, is this model available in the shop today? "
    },
    kn: {
      general: "ನಮಸ್ಕಾರ ಅಶ್ವಿನಿ ಕಮ್ಯುನಿಕೇಷನ್ಸ್, ನಿಮ್ಮ ಫೋನ್ ಮತ್ತು ಆಫರ್‌ಗಳ ಬಗ್ಗೆ ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಬೇಕು.",
      repair: "ನಮಸ್ಕಾರ, ನನಗೆ ರಿಪೇರಿ ಬೇಕು. ನನ್ನ ಫೋನ್ ಮಾಡೆಲ್ ",
      exchange: "ನಮಸ್ಕಾರ, ನನ್ನ ಹಳೆಯ ಫೋನ್‌ನ ವಿನಿಮಯ ಮೌಲ್ಯ ತಿಳಿಯಬೇಕು. ಮಾಡೆಲ್: ",
      product: "ನಮಸ್ಕಾರ, ಈ ಫೋನ್‌ನ ಬೆಲೆ ತಿಳಿಯಬೇಕು: ",
      accessory: "ನಮಸ್ಕಾರ, ಈ ಪರಿಕರದ ಬೆಲೆ ತಿಳಿಯಬೇಕು: ",
      quote: "ನಮಸ್ಕಾರ, ರಿಪೇರಿಗೆ ಅಂದಾಜು ಬೆಲೆ ಬೇಕು. ನನ್ನ ಫೋನ್ ಮಾಡೆಲ್ ",
      visit: "ನಮಸ್ಕಾರ, ಈ ಮಾಡೆಲ್ ಇಂದು ಅಂಗಡಿಯಲ್ಲಿ ಇದೆಯೇ? "
    }
  };

  /* ---------- language ---------- */
  function dict() {
    return (window.AC_I18N && window.AC_I18N[lang]) || {};
  }

  function applyLang(next, remember) {
    lang = next === "kn" ? "kn" : "en";
    var d = dict();
    document.documentElement.lang = lang === "kn" ? "kn" : "en";

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = d[el.getAttribute("data-i18n")];
      if (typeof v === "string") el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      var v = d[el.getAttribute("data-i18n-ph")];
      if (typeof v === "string") el.setAttribute("placeholder", v);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var v = d[el.getAttribute("data-i18n-aria")];
      if (typeof v === "string") el.setAttribute("aria-label", v);
    });

    // address text switches language too
    document.querySelectorAll("[data-addr]").forEach(function (el) {
      el.textContent = lang === "kn" ? window.AC.addressKn : window.AC.address;
    });

    // language button always shows the OTHER language
    document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      b.textContent = lang === "kn" ? "English" : "ಕನ್ನಡ";
      b.setAttribute("aria-label", lang === "kn" ? "Switch to English" : "ಕನ್ನಡಕ್ಕೆ ಬದಲಿಸಿ");
    });

    window.AC_WA_LANG = lang;

    if (remember) {
      try { localStorage.setItem(STORE_KEY, lang); } catch (e) {}
    }
    buildWhatsAppLinks();
    document.dispatchEvent(new CustomEvent("ac:lang"));
  }

  /* ---------- WhatsApp links ---------- */
  function buildWhatsAppLinks() {
    var num = window.AC.whatsapp;
    var msgs = WA_MSG[lang];
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      var key = el.getAttribute("data-wa");
      var extra = el.getAttribute("data-wa-extra") || "";
      var text = (msgs[key] || msgs.general) + extra;
      el.setAttribute("href", "https://wa.me/" + num + "?text=" + encodeURIComponent(text));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });
  }


  /* ---------- intro splash + chime ---------- */
  function initSplash() {
    var el = document.getElementById("splash");
    if (!el) return;
    var seen = false;
    try { seen = sessionStorage.getItem("ac_splash") === "1"; } catch (e) {}
    if (seen) { el.classList.add("hide"); return; }
    try { sessionStorage.setItem("ac_splash", "1"); } catch (e) {}

    var audio = document.getElementById("splashAudio");
    var played = false;
    function play() {
      if (!audio || played) return;
      played = true;
      audio.volume = 0.32;
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(function () {});
    }
    play();
    function once() {
      play();
      document.removeEventListener("pointerdown", once);
      document.removeEventListener("keydown", once);
    }
    document.addEventListener("pointerdown", once);
    document.addEventListener("keydown", once);

    setTimeout(function () { el.classList.add("hide"); }, 1400);
  }


  /* ---------- hero phone slide show ---------- */
  function initHeroSlides() {
    var slides = document.querySelectorAll(".ps-slide");
    if (slides.length < 2) return;
    var i = 0;
    setInterval(function () {
      slides[i].classList.remove("active");
      i = (i + 1) % slides.length;
      slides[i].classList.add("active");
    }, 2000);
  }

  /* ---------- mobile drawer ---------- */
  function initDrawer() {
    var drawer = document.getElementById("drawer");
    var open = document.getElementById("menuBtn");
    var close = document.getElementById("drawerClose");
    var bg = document.getElementById("drawerBg");
    if (!drawer || !open) return;

    function show(on) {
      drawer.classList.toggle("open", on);
      document.body.classList.toggle("nav-open", on);
      open.setAttribute("aria-expanded", on ? "true" : "false");
    }
    open.addEventListener("click", function () { show(true); });
    if (close) close.addEventListener("click", function () { show(false); });
    if (bg) bg.addEventListener("click", function () { show(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") show(false);
    });
  }

  /* ---------- search + chip filters + sort ---------- */
  function initCatalog() {
    document.querySelectorAll("[data-catalog]").forEach(function (cat) {
      var name = cat.getAttribute("data-catalog");
      var items = [];
      function refresh() {
        items = Array.prototype.slice.call(cat.querySelectorAll("[data-item]"));
      }
      refresh();
      if (!items.length) return;
      window.AC_APPLY = window.AC_APPLY || {};
      window.AC_APPLY[name] = function () { refresh(); apply(); };

      var searchEl = document.querySelector('[data-search="' + name + '"]');
      var sortEl = document.querySelector('[data-sort="' + name + '"]');
      var emptyEl = document.querySelector('[data-empty="' + name + '"]');
      var chipGroups = Array.prototype.slice.call(
        document.querySelectorAll('[data-chipgroup="' + name + '"]')
      );
      var state = { q: "", brand: "", band: "", cat: "" };

      function apply() {
        var shown = 0;
        refresh();
        items.forEach(function (it) {
          var hay = (it.getAttribute("data-name") || "").toLowerCase();
          var okQ = !state.q || hay.indexOf(state.q) !== -1;
          var okB = !state.brand || it.getAttribute("data-brand") === state.brand;
          var okBand = !state.band || it.getAttribute("data-band") === state.band;
          var okCat = !state.cat || it.getAttribute("data-cat") === state.cat;
          var ok = okQ && okB && okBand && okCat;
          it.style.display = ok ? "" : "none";
          if (ok) shown++;
        });
        if (emptyEl) emptyEl.classList.toggle("show", shown === 0);
        cat.setAttribute("data-shown", String(shown));
        var line = document.querySelector('[data-result="' + name + '"]');
        if (line) {
          var d = dict();
          var tpl = (state.brand || state.cat)
            ? (d["mob.showingbrand"] || "{n} models of {brand}")
            : (d["mob.showing"] || "Showing {n} models");
          var brandName = state.brand || state.cat || "";
          line.textContent = tpl.replace("{n}", shown).replace("{brand}", brandName);
        }
      }

      if (searchEl) {
        searchEl.addEventListener("input", function () {
          state.q = searchEl.value.trim().toLowerCase();
          apply();
        });
      }

      chipGroups.forEach(function (group) {
        var key = group.getAttribute("data-key");
        group.querySelectorAll(".chip").forEach(function (chip) {
          chip.addEventListener("click", function () {
            group.querySelectorAll(".chip").forEach(function (c) {
              c.classList.remove("active");
              c.setAttribute("aria-pressed", "false");
            });
            chip.classList.add("active");
            chip.setAttribute("aria-pressed", "true");
            state[key] = chip.getAttribute("data-value") || "";
            apply();
          });
        });
      });

      if (sortEl) {
        sortEl.addEventListener("change", function () {
          var mode = sortEl.value;
          refresh();
          var sorted = items.slice();
          if (mode === "low" || mode === "high") {
            sorted.sort(function (a, b) {
              var pa = parseFloat(a.getAttribute("data-price") || "0");
              var pb = parseFloat(b.getAttribute("data-price") || "0");
              return mode === "low" ? pa - pb : pb - pa;
            });
            sorted.forEach(function (el) { cat.appendChild(el); });
          } else {
            items.forEach(function (el) { cat.appendChild(el); });
          }
        });
      }
      apply();
    });
  }

  /* ---------- open / closed now (IST) ---------- */
  function initStatus() {
    var pills = document.querySelectorAll("[data-status]");
    if (!pills.length) return;
    var now = new Date();
    // convert to IST (UTC + 5:30) regardless of the visitor's timezone
    var ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
    var day = ist.getDay();
    var mins = ist.getHours() * 60 + ist.getMinutes();
    var today = window.AC.hours[day];
    var isOpen = false;
    if (today) {
      isOpen = mins >= today[0] * 60 && mins < today[1] * 60;
    }
    pills.forEach(function (p) {
      var d = dict();
      p.classList.toggle("closed", !isOpen);
      p.innerHTML = '<span class="dot"></span>' + (isOpen ? (d["open.now"] || "Open now") : (d["open.closed"] || "Closed now"));
      p.setAttribute("data-open", isOpen ? "1" : "0");
    });
  }

  /* ---------- EMI calculator ---------- */
  function initEmi() {
    var box = document.getElementById("emi");
    if (!box) return;

    var amount = document.getElementById("emiAmount");
    var down = document.getElementById("emiDown");
    var tenure = document.getElementById("emiTenure");
    var rate = document.getElementById("emiRate");
    var outAmount = document.getElementById("outAmount");
    var outDown = document.getElementById("outDown");
    var outTenure = document.getElementById("outTenure");
    var outRate = document.getElementById("outRate");
    var outEmi = document.getElementById("outEmi");
    var outTotal = document.getElementById("outTotal");
    var outInterest = document.getElementById("outInterest");

    function inr(n) {
      n = Math.round(n);
      try {
        return "₹" + n.toLocaleString("en-IN");
      } catch (e) {
        return "₹" + n;
      }
    }

    function calc() {
      var price = +amount.value;
      var dp = Math.min(+down.value, price);
      var n = +tenure.value;
      var r = +rate.value / 12 / 100;
      var principal = price - dp;

      outAmount.textContent = inr(price);
      outDown.textContent = inr(dp);
      outTenure.textContent = n + (lang === "kn" ? " ತಿಂಗಳು" : " months");
      outRate.textContent = (+rate.value).toFixed(1) + "%";

      var emi;
      if (principal <= 0) {
        emi = 0;
      } else if (r > 0) {
        var f = Math.pow(1 + r, n);
        emi = (principal * r * f) / (f - 1);
      } else {
        emi = principal / n;
      }
      var total = emi * n;
      outEmi.textContent = inr(emi);
      outTotal.textContent = inr(total + dp);
      outInterest.textContent = inr(Math.max(0, total - principal));
    }

    [amount, down, tenure, rate].forEach(function (el) {
      el.addEventListener("input", calc);
    });
    box.addEventListener("ac:lang", calc);
    calc();
    window.AC_recalcEmi = calc;
  }

  /* ---------- forms (works locally too) ---------- */
  function initForms() {
    document.querySelectorAll("form[data-netlify]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        if (location.protocol === "file:") {
          e.preventDefault();
          var d = dict();
          var note = form.querySelector("[data-form-msg]");
          if (note) {
            note.textContent = d["form.thanks"] || "Thank you. We will call you back soon.";
            note.style.display = "block";
          }
          form.reset();
        }
      });
    });
  }

  /* ---------- misc ---------- */
  function initMisc() {
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());

    var top = document.getElementById("toTop");
    if (top) {
      window.addEventListener("scroll", function () {
        top.classList.toggle("show", window.scrollY > 480);
      }, { passive: true });
      top.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }
  }


  /* ---------- live catalogue from the Google Sheet ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function inr(n) {
    try { return "\u20b9" + Number(n).toLocaleString("en-IN"); }
    catch (e) { return "\u20b9" + n; }
  }
  function initialsOf(brand) {
    return String(brand).replace(/[^A-Za-z]/g, " ").trim().split(/\s+/)
      .map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  }
  function cardHTML(p) {
    var bandKey = p.band ? "band" + p.band.slice(1) : "";
    var hasPrice = p.price > 0;
    var off = hasPrice && p.mrp > p.price ? Math.round((p.mrp - p.price) * 100 / p.mrp) : 0;
    return '<article class="product" data-item data-name="' + esc(p.name.toLowerCase()) +
      '" data-brand="' + esc(p.brand) + '" data-band="' + esc(p.band) +
      '" data-price="' + p.price + '">' +
      '<a class="product-link" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
      '<div class="product-art"><img class="card-photo" src="assets/img/' + encodeURIComponent(p.id) +
      '-1.webp?v=5" alt="" loading="lazy" onerror="this.remove()"><div class="ph"></div><span class="initials">' +
      initialsOf(p.brand) + '</span></div>' +
      '<div class="product-body">' +
      '<div class="product-brand">' + esc(p.brand) + '</div>' +
      '<h3 class="product-name">' + esc(p.name) + '</h3>' +
      '<div class="product-meta">' +
      (bandKey ? '<span class="tag" data-i18n="' + bandKey + '"></span>' : '') +
      (p.popular ? '<span class="tag hot" data-i18n="tag.popular"></span>' : '') + '</div>' +
      '<div class="price-row">' +
      (hasPrice ? '<span class="p-now">' + inr(p.price) + '</span>' : '<span class="p-ask" data-i18n="price.ask"></span>') +
      (hasPrice && p.mrp > p.price ? '<span class="p-mrp">' + inr(p.mrp) + '</span>' : '') +
      (off ? '<span class="p-off">' + off + '% <span data-i18n="pd.off"></span></span>' : '') +
      '</div></div></a>' +
      '<div class="product-foot"><span class="price-note" data-i18n="price.call"></span>' +
      '<a class="mini-wa" href="https://wa.me/' + window.AC.whatsapp + '" data-wa="product" data-wa-extra="' +
      esc(p.name) + '" aria-label="WhatsApp">' + WA_ICON + '</a></div></article>';
  }
  var ACC_DESC_KEY = {
    "Covers and Cases": "accd.covers",
    "Tempered Glass": "accd.glass",
    "Chargers and Cables": "accd.chargers",
    "Earphones and Speakers": "accd.audio",
    "Smartwatches": "accd.watch",
    "Power Banks": "accd.power",
    "More Accessories": "accd.more"
  };

  function accHTML(a) {
    var dk = ACC_DESC_KEY[a.category];
    return '<article class="card" data-item data-name="' + esc(a.name.toLowerCase()) +
      '" data-cat="' + esc(a.category) + '" style="display:flex;flex-direction:column">' +
      '<div class="icon-box">' + BOX_ICON + '</div>' +
      '<h3 style="font-size:.98rem">' + esc(a.name) + '</h3>' +
      '<p class="acc-desc"' + (dk ? ' data-i18n="' + dk + '"' : '') + '></p>' +
      '<div class="product-meta" style="margin-top:.6rem"><span class="tag">' + esc(a.category) + '</span></div>' +
      '<div style="margin-top:auto;padding-top:.8rem;display:flex;align-items:center;justify-content:space-between;gap:.5rem">' +
      '<span class="p-now">' + inr(a.price) + '</span>' +
      '<a class="mini-wa" href="https://wa.me/' + window.AC.whatsapp + '" data-wa="accessory" data-wa-extra="' +
      esc(a.name) + '" aria-label="WhatsApp">' + WA_ICON + '</a></div></article>';
  }
  var WA_ICON = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.34M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.42Z"/></svg>';
  var BOX_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>';

  function repairHTML(r) {
    var price = r.price
      ? '<div class="rep-price"><span data-i18n="rep.from"></span> ' + inr(r.price) + '</div>'
      : '';
    return '<div class="repair-item reveal"><div class="icon-box">' + TOOL_ICON + '</div>' +
      '<div style="flex:1"><h3>' + esc(r.name) + '</h3>' +
      '<p>' + esc(r.description) + '</p>' + price +
      '<a class="btn btn-ghost btn-sm" href="https://wa.me/' + window.AC.whatsapp +
      '" data-wa="quote" data-wa-extra="' + esc(r.name) + '"><span data-i18n="cta.quote"></span></a>' +
      '</div></div>';
  }
  var TOOL_ICON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8z"/></svg>';

  function renderFeatured(list) {
    var box = document.querySelector("[data-featured]");
    if (!box || !list) return;
    var iphones = list.filter(function (p) { return p.brand === "Apple"; }).slice(0, 4);
    if (!iphones.length) return;
    box.innerHTML = iphones.map(cardHTML).join("");
  }


  function rebuildBrands(products) {
    var counts = {};
    products.forEach(function (p) {
      if (!p.brand) return;
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });
    var brands = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a] || a.localeCompare(b);
    });

    var group = document.querySelector('[data-chipgroup][data-key="brand"]');
    if (group) {
      var activeEl = group.querySelector(".chip.active");
      var activeVal = activeEl ? activeEl.getAttribute("data-value") : "";
      var d = dict();
      var html = '<button class="chip' + (activeVal ? "" : " active") +
        '" type="button" data-value="" data-i18n="filter.all">' + esc(d["filter.all"] || "All") + "</button>";
      brands.forEach(function (b) {
        html += '<button class="chip' + (activeVal === b ? " active" : "") +
          '" type="button" data-value="' + esc(b) + '">' + esc(b) + "</button>";
      });
      var label = group.querySelector(".chip-label");
      group.innerHTML = (label ? label.outerHTML : "") + html;
      group.style.display = brands.length ? "" : "none";
    }

    var strip = document.querySelector("[data-brandstrip]");
    if (strip) {
      strip.innerHTML = brands.map(function (b) {
        return '<span class="tag" style="padding:.5rem 1rem;font-size:.86rem">' + esc(b) + "</span>";
      }).join("");
    }
  }

  function loadCatalogue() {
    var grid = document.querySelector('[data-catalog="mobiles"]');
    var accGrid = document.querySelector('[data-catalog="acc"]');
    var repGrid = document.querySelector('[data-repairs]');
    var featuredBox = document.querySelector('[data-featured]');
    if (!grid && !accGrid && !repGrid && !featuredBox) return;
    fetch("/api/products", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d) return;
        if (grid && d.products && d.products.length) grid.innerHTML = d.products.map(cardHTML).join("");
        if (accGrid && d.accessories && d.accessories.length) {
          accGrid.innerHTML = d.accessories.map(accHTML).join("");
        }
        if (repGrid && d.repairs && d.repairs.length) {
          repGrid.innerHTML = d.repairs.map(repairHTML).join("");
        }
        if (d.products && d.products.length) {
          rebuildBrands(d.products);
          renderFeatured(d.products);
        }
        applyLang(lang, false);
        if (window.AC_APPLY) {
          Object.keys(window.AC_APPLY).forEach(function (k) { window.AC_APPLY[k](); });
        }
      })
      .catch(function () { /* keep the catalogue built into the page */ });
  }

  /* ---------- boot ---------- */
  function boot() {
    var saved = null;
    try { saved = localStorage.getItem(STORE_KEY); } catch (e) {}
    var qs = new URLSearchParams(location.search).get("lang");
    applyLang(qs || saved || "en", false);

    document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      b.addEventListener("click", function () {
        applyLang(lang === "kn" ? "en" : "kn", true);
        if (window.AC_recalcEmi) window.AC_recalcEmi();
        initStatus();
      });
    });

    initSplash();
    initHeroSlides();
    initDrawer();
    initCatalog();

    var brandParam = new URLSearchParams(location.search).get("brand");
    if (brandParam) {
      var chip = document.querySelector('[data-chipgroup][data-key="brand"] .chip[data-value="' + brandParam.replace(/"/g, "") + '"]');
      if (chip) chip.click();
    }
    initStatus();
    initEmi();
    initForms();
    initMisc();
    loadCatalogue();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

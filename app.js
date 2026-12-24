// KORA CLUB — logique du site de démonstration
// Tout le contenu (produits, tailles, FAQ, avis, téléphone) vient de settings.js
(function () {
  "use strict";

  var CFG = window.KORA_CONFIG;
  var html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- langue ---------- */
  var STORAGE_LANG = "koraclub-lang";
  var lang = "fr";
  try { lang = localStorage.getItem(STORAGE_LANG) || "fr"; } catch (e) {}
  function t(o) { return o ? (o[lang] != null ? o[lang] : o.fr) : ""; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- couleurs de settings.js -> variables CSS ---------- */
  (function applyColors() {
    var c = CFG.colors || {};
    var map = { ink: "--ink", ink2: "--ink-2", lime: "--lime", limeDeep: "--lime-deep", cream: "--cream", paper: "--paper" };
    Object.keys(map).forEach(function (k) { if (c[k]) html.style.setProperty(map[k], c[k]); });
  })();

  /* ---------- petits textes d'interface ---------- */
  var UI = {
    add: { fr: "Ajouter", ar: "زيد" },
    added: { fr: "Ajouté au panier", ar: "تزاد للسلة" },
    empty: { fr: "Ton panier est vide. Choisis un article dans la boutique.", ar: "السلة خاوية. ختار شي حاجة من المتجر." },
    size: { fr: "Taille", ar: "المقاس" },
    total: { fr: "Total", ar: "المجموع" },
    remove: { fr: "Retirer", ar: "حيّد" },
    kid: { fr: "enfant", ar: "درّي" },
    adult: { fr: "adulte", ar: "كبير" },
    dh: { fr: "DH", ar: "درهم" },
    printName: { fr: "Nom du flocage", ar: "الإسم المطبوع" },
    printNum: { fr: "Numéro", ar: "الرقم" },
    printLabel: { fr: "Floquage", ar: "طباعة" },
    look: { fr: "Voir les modèles", ar: "شوف الموديلات" },
    note: { fr: "Paiement à la livraison partout au Maroc.", ar: "الخلاص عند التوصيل فجميع المدن." },
    needPrint: { fr: "Écris d'abord un nom ou un numéro.", ar: "كتب سميّة ولا رقم قبل." },
    finderAsk: { fr: "Entre une hauteur en cm (80 à 220).", ar: "دخّل الطول بالصنتيمتر (80 حتى 220)." },
    finderFor: { fr: "pour", ar: "لـ" },
    finderKid: { fr: "Enfant", ar: "درّي" },
    finderAdult: { fr: "Adulte", ar: "كبير" },
    clear: { fr: "Vider le panier", ar: "خوّي السلة" },
    goShop: { fr: "Voir la boutique", ar: "شوف المتجر" },
    sample_order: { fr: "Maillot Domicile", ar: "قميص الملعب" }
  };

  /* ---------- liens config ---------- */
  function waLink(text) {
    return "https://wa.me/" + CFG.contact.whatsappIntl + "?text=" + encodeURIComponent(text);
  }
  function agencyLink() {
    var msg = lang === "ar"
      ? "السلام، شفت موقع KORA CLUB التجريبي وبغيت موقع بحال هادا."
      : "Bonjour Web Lik, j'ai vu le site démo KORA CLUB et je veux un site comme ça.";
    return "https://wa.me/" + CFG.contact.agencyIntl + "?text=" + encodeURIComponent(msg);
  }

  /* ---------- prix ---------- */
  function isKid(size) { return CFG.sizes.kid.indexOf(String(size)) !== -1; }
  function priceFor(p, size) {
    if (p.priceKid && isKid(size)) return p.priceKid;
    return p.price;
  }
  function dh(n) { return n + " " + t(UI.dh); }

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* =========================================================
     BOUTIQUE
     ========================================================= */
  var grid = $("#grid");
  var currentCat = "all";

  function sizeOptions(p) {
    var kind = p.kind || "adult";
    if (kind === "both") return CFG.sizes.kid.concat(CFG.sizes.adult);
    if (kind === "kid") return CFG.sizes.kid.slice();
    if (kind === "shoes") return CFG.sizes.shoes.slice();
    if (kind === "one") return CFG.sizes.one.slice();
    return CFG.sizes.adult.slice();
  }

  function priceHtml(p) {
    if (p.priceKid) {
      return         p.price + " <small>" + t(UI.dh) + "</small> <span>" + t(UI.adult) + "</span> · " +
        p.priceKid + " <small>" + t(UI.dh) + "</small> <span>" + t(UI.kid) + "</span>";
    }
    return p.price + " <small>" + t(UI.dh) + "</small>";
  }

  function renderProducts() {
    if (!grid) return;
    grid.innerHTML = CFG.products.map(function (p) {
      var opts = sizeOptions(p).map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
      var kind = p.kind || "adult";
      var isKidOnly = kind === "kid";
      var sizeLabelTxt = isKidOnly ? t(UI.size) + " (" + t(UI.kid) + ")" : t(UI.size);
      var tag = p.tag ? '<span class="tag tag--lime">' + esc(t(p.tag)) + "</span>" : "";
      var look = p.hasModels ? '<span class="product__look">' + esc(t(UI.look)) + "</span>" : "";
      return (
        '<article class="product' + (p.wide ? " product--wide" : "") + '" data-id="' + esc(p.id) + '" data-cat="' + esc((p.cats || []).join(" ")) + '" tabindex="0" role="button" aria-label="' + esc(t(p.name) + " — " + t(UI.look)) + '"' + (currentCat !== "all" && (p.cats || []).indexOf(currentCat) === -1 ? " hidden" : "") + ">" +
          '<div class="product__img' + (p.ball ? " product__img--ball" : "") + '"><img src="' + esc(p.img) + '" alt="' + esc(t(p.name)) + '" loading="lazy" width="800" height="800">' + tag + look + "</div>" +
          "<h3>" + esc(t(p.name)) + "</h3>" +
          '<p class="product__meta">' + esc(t(p.meta)) + "</p>" +
          '<p class="product__price">' + priceHtml(p) + "</p>" +
          '<div class="product__row">' +
            '<label class="sr-only" for="size-' + esc(p.id) + '">' + esc(sizeLabelTxt) + "</label>" +
            '<select class="product__size" id="size-' + esc(p.id) + '" data-size="' + esc(p.id) + '">' + opts + "</select>" +
            '<button class="btn btn--lime btn--sm product__add" type="button" data-add="' + esc(p.id) + '">' + esc(t(UI.add)) + "</button>" +
          "</div>" +
        "</article>"
      );
    }).join("");
  }

  function applyFilter(cat) {
    currentCat = cat;
    $$(".grid-products .product").forEach(function (el) {
      var cats = (el.getAttribute("data-cat") || "").split(" ");
      el.hidden = !(cat === "all" || cats.indexOf(cat) !== -1);
    });
    $$(".tab").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-cat") === cat ? "true" : "false"); });
  }

  if (grid) {
    grid.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-add]");
      if (btn) {
        var id = btn.getAttribute("data-add");
        var sel = grid.querySelector('select[data-size="' + id + '"]');
        addToCart(id, sel ? sel.value : "");
        return;
      }
      // clic sur la carte (hors select et bouton) : ouvre le popup produit
      if (e.target.closest("select, option")) return;
      var card = e.target.closest(".product");
      if (card) openProduct(card.getAttribute("data-id"));
    });
    grid.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest(".product");
      if (!card || e.target.closest("select, button")) return;
      e.preventDefault();
      openProduct(card.getAttribute("data-id"));
    });
  }

  /* =========================================================
     POPUP PRODUIT + MODÈLES QUI GRANDISSENT
     ========================================================= */
  var pmodal = $("#pmodal"), pmClose = $("#pmClose");
  var pmModels = $("#pmModels"), pmImg = $("#pmImg"), pmControl = $("#pmControl");
  var pmRange = $("#pmRange"), pmTicks = $("#pmTicks"), pmAge = $("#pmAge"), pmSize = $("#pmSize");
  var pmName = $("#pmName"), pmMeta = $("#pmMeta"), pmPrice = $("#pmPrice");
  var pmSizeSel = $("#pmSizeSel"), pmAdd = $("#pmAdd"), pmNote = $("#pmNote");
  var pmProduct = null;
  var pmModelImgs = [];

  function pmIsOpen() { return pmodal && !pmodal.hidden; }

  function pmPriceHtml() {
    if (!pmProduct) return "";
    var size = pmSizeSel ? pmSizeSel.value : "";
    if (pmProduct.priceKid) {
      var kid = isKid(size);
      return (kid ? pmProduct.priceKid : pmProduct.price) + " " + t(UI.dh) + " <span>" + t(kid ? UI.kid : UI.adult) + "</span>";
    }
    return pmProduct.price + " " + t(UI.dh);
  }

  // Affiche les modèles selon la position du curseur (fondu entre deux âges)
  function updateModelSlider() {
    var list = CFG.models || [];
    if (!list.length || !pmRange) return;
    var v = parseFloat(pmRange.value);
    if (isNaN(v)) v = 0;
    pmModelImgs.forEach(function (img, i) {
      var o = clamp(1 - Math.abs(v - i), 0, 1);
      img.style.opacity = String(o);
    });
    var idx = clamp(Math.round(v), 0, list.length - 1);
    var ar = lang === "ar";
    var m = list[idx];
    if (pmAge) pmAge.textContent = ar ? m.age.ar : m.age.fr;
    if (pmSize) pmSize.textContent = (ar ? "المقاس " : "Taille ") + m.size + " · " + m.cm;
    pmRange.style.setProperty("--fill", clamp((v / (list.length - 1)) * 100, 0, 100) + "%");
    pmRange.setAttribute("aria-valuetext", (ar ? m.age.ar : m.age.fr) + ", " + m.cm);
    // propose la taille du modèle affiché
    if (pmSizeSel && pmSizeSel.querySelector('option[value="' + m.size + '"]')) {
      pmSizeSel.value = m.size;
      if (pmPrice) pmPrice.innerHTML = pmPriceHtml();
    }
  }

  function renderPmSlider() {
    if (!pmModels || !pmRange) return;
    var list = CFG.models || [];
    pmModels.innerHTML = list.map(function (m) {
      return '<img class="pmodal__model" src="' + esc(m.img) + '" alt="" width="640" height="800">';
    }).join("");
    pmModelImgs = $$(".pmodal__model", pmModels);
    pmRange.min = "0";
    pmRange.max = String(Math.max(0, list.length - 1));
    if (pmTicks) {
      pmTicks.innerHTML = list.map(function (m) {
        return "<span>" + (m.size === "6" || m.size === "10" || m.size === "12" ? m.size : "+") + "</span>";
      }).join("");
    }
  }

  function openProduct(id) {
    var p = findProduct(id);
    if (!p || !pmodal) return;
    pmProduct = p;
    if (pmName) pmName.textContent = t(p.name);
    if (pmMeta) pmMeta.textContent = t(p.meta);
    if (pmSizeSel) {
      pmSizeSel.innerHTML = sizeOptions(p).map(function (s) { return '<option value="' + esc(s) + '">' + esc(s) + "</option>"; }).join("");
    }
    var withModels = !!p.hasModels && (CFG.models || []).length > 0;
    if (pmImg) {
      pmImg.hidden = withModels;
      pmImg.src = withModels ? "" : p.img;
      pmImg.alt = t(p.name);
      pmImg.className = "pmodal__img" + (p.ball ? " pmodal__img--ball" : "");
    }
    if (pmModels) pmModels.hidden = !withModels;
    if (pmControl) pmControl.hidden = !withModels;
    if (withModels) {
      renderPmSlider();
      if (pmRange) pmRange.value = "1";
      updateModelSlider();
    }
    if (pmPrice) pmPrice.innerHTML = pmPriceHtml();
    if (pmNote) {
      pmNote.textContent = p.canPrint ? t(CFG.printing.text) : t(UI.note);
    }
    pmodal.hidden = false;
    document.body.style.overflow = "hidden";
    if (pmClose) pmClose.focus();
  }

  function closeProduct() {
    if (!pmIsOpen()) return;
    pmodal.hidden = true;
    pmProduct = null;
    document.body.style.overflow = "";
  }

  if (pmRange) pmRange.addEventListener("input", updateModelSlider);
  if (pmClose) pmClose.addEventListener("click", closeProduct);
  if (pmodal) pmodal.addEventListener("click", function (e) {
    if (e.target.closest("[data-pmclose]")) closeProduct();
  });
  if (pmSizeSel) pmSizeSel.addEventListener("change", function () { if (pmPrice) pmPrice.innerHTML = pmPriceHtml(); });
  if (pmAdd) pmAdd.addEventListener("click", function () {
    if (!pmProduct) return;
    addToCart(pmProduct.id, pmSizeSel ? pmSizeSel.value : "");
    closeProduct();
    openCart();
  });
  $$(".tab").forEach(function (b) {
    b.addEventListener("click", function () { applyFilter(b.getAttribute("data-cat")); });
  });

  /* =========================================================
     APERÇU MAILLOT FLOQUÉ
     ========================================================= */
  var pvName = $("#pvName"), pvNumber = $("#pvNumber");
  var pvNameText = $("#pvNameText"), pvNumText = $("#pvNumText"), pvBrand = $("#pvBrand");

  function cleanName(v) { return String(v || "").toUpperCase().replace(/[^A-Z0-9 .\-]/g, "").slice(0, CFG.printing.maxName || 10); }
  function cleanNum(v) {
    var n = String(v || "").replace(/[^0-9]/g, "").slice(0, 2);
    return n;
  }
  function updatePreview() {
    if (!pvNameText) return;
    var name = cleanName(pvName && pvName.value);
    var num = cleanNum(pvNumber && pvNumber.value);
    if (pvBrand) pvBrand.textContent = CFG.brand.name;
    pvNameText.textContent = name || (lang === "ar" ? "سميتك" : "TON NOM");
    pvNameText.setAttribute("opacity", name ? "1" : ".28");
    pvNameText.setAttribute("font-size", name.length > 7 ? "30" : "40");
    pvNumText.textContent = num || "10";
    pvNumText.setAttribute("opacity", num ? "1" : ".28");
  }
  if (pvName) pvName.addEventListener("input", updatePreview);
  if (pvNumber) pvNumber.addEventListener("input", updatePreview);
  var pvAdd = $("#pvAdd");
  if (pvAdd) pvAdd.addEventListener("click", function () {
    var name = cleanName(pvName.value);
    var num = cleanNum(pvNumber.value);
    if (!name && !num) { toast(t(UI.needPrint)); return; }
    cart.push({ id: "__print__", name: name, num: num, qty: 1 });
    saveCart(); renderCart(); toast(t(UI.added));
    openCart();
  });

  /* =========================================================
     GUIDE DES TAILLES + CHERCHEUR DE TAILLE
     ========================================================= */
  function renderSizeTable() {
    var box = $("#sizeTable");
    if (!box) return;
    var head = '<div class="size-table__head" role="row">' +
      '<span role="columnheader">' + (lang === "ar" ? "العمر" : "Âge") + "</span>" +
      '<span role="columnheader">' + (lang === "ar" ? "المقاس" : "Taille") + "</span>" +
      '<span role="columnheader">' + (lang === "ar" ? "الطول" : "Stature") + "</span></div>";
    box.innerHTML = head + CFG.sizeChart.map(function (r) {
      return '<div class="size-table__row' + (r.adult ? " size-table__row--adult" : "") + '" role="row">' +
        '<span role="cell">' + esc(t(r.age)) + "</span>" +
        '<span role="cell">' + esc(r.size) + "</span>" +
        '<span role="cell">' + esc(r.cm) + "</span></div>";
    }).join("");
  }

  var finderCm = $("#finderCm"), finderSize = $("#finderSize"), finderNote = $("#finderNote");
  function runFinder() {
    if (!finderCm) return;
    var v = parseFloat(finderCm.value);
    if (isNaN(v) || v < 80 || v > 220) {
      finderSize.textContent = "—";
      finderNote.textContent = finderCm.value === "" ? "" : t(UI.finderAsk);
      return;
    }
    var row = CFG.sizeFinder.filter(function (r) { return v <= r.max; })[0] || CFG.sizeFinder[CFG.sizeFinder.length - 1];
    finderSize.textContent = row.size;
    finderNote.textContent = t(UI.finderFor) + " " + v + " cm · " + t(row.label);
  }
  if (finderCm) finderCm.addEventListener("input", runFinder);

  /* =========================================================
     AVIS + FAQ
     ========================================================= */
  function renderReviews() {
    var box = $("#reviews");
    if (!box) return;
    var tag = lang === "ar" ? "مثال" : "Exemple";
    box.innerHTML = CFG.reviews.map(function (r) {
      return '<article class="review" style="position:relative">' +
        '<span class="review__tag">' + tag + "</span>" +
        '<span class="review__stars" aria-hidden="true">★★★★★</span>' +
        '<p class="review__text">“' + esc(t(r.text)) + '”</p>' +
        '<p class="review__who"><b>' + esc(r.name) + "</b> · " + esc(t(r.city)) + "</p>" +
      "</article>";
    }).join("");
  }

  function renderFaq() {
    var box = $("#faqList");
    if (!box) return;
    box.innerHTML = CFG.faq.map(function (f) {
      return '<details class="faq__item"><summary>' + esc(t(f.q)) + '</summary><p class="faq__a">' + esc(t(f.a)) + "</p></details>";
    }).join("");
  }

  /* =========================================================
     PANIER
     ========================================================= */
  var STORAGE_CART = "koraclub-cart";
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(STORAGE_CART) || "[]") || []; } catch (e) { cart = []; }

  function saveCart() {
    try { localStorage.setItem(STORAGE_CART, JSON.stringify(cart)); } catch (e) {}
  }

  function findProduct(id) {
    for (var i = 0; i < CFG.products.length; i++) if (CFG.products[i].id === id) return CFG.products[i];
    return null;
  }

  function addToCart(id, size) {
    var p = findProduct(id);
    if (!p) return;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].id === id && cart[i].size === size) { cart[i].qty += 1; saveCart(); renderCart(); toast(t(UI.added)); return; }
    }
    cart.push({ id: id, size: size, qty: 1 });
    saveCart(); renderCart(); toast(t(UI.added));
  }

  function lineLabel(it) {
    if (it.id === "__print__") {
      var parts = [];
      if (it.name) parts.push(it.name);
      if (it.num) parts.push(it.num);
      return t(UI.printLabel) + " " + parts.join(" ");
    }
    var p = findProduct(it.id);
    return p ? t(p.name) : it.id;
  }
  function linePrice(it) {
    if (it.id === "__print__") return CFG.printing.price;
    var p = findProduct(it.id);
    return p ? priceFor(p, it.size) : 0;
  }
  function lineSize(it) {
    if (it.id === "__print__") return "";
    if (!it.size || (findProduct(it.id) && findProduct(it.id).kind === "one")) return "";
    return t(UI.size) + " " + it.size;
  }
  function lineImg(it) {
    if (it.id === "__print__") return CFG.products[0].img;
    var p = findProduct(it.id);
    return p ? p.img : "";
  }
  function cartTotal() {
    return cart.reduce(function (s, it) { return s + linePrice(it) * it.qty; }, 0);
  }
  function cartCount() {
    return cart.reduce(function (s, it) { return s + it.qty; }, 0);
  }

  function renderCart() {
    var box = $("#cartItems");
    var count = $("#cartCount");
    var totalEl = $("#cartTotal");
    if (count) count.textContent = String(cartCount());
    if (totalEl) totalEl.textContent = dh(cartTotal());
    if (box) {
      if (!cart.length) {
        box.innerHTML = '<p class="cart__empty">' + esc(t(UI.empty)) + "</p>";
      } else {
        box.innerHTML = cart.map(function (it, i) {
          var meta = [lineSize(it)].filter(Boolean).join(" · ");
          return '<div class="cart-item">' +
            '<div class="cart-item__img"><img src="' + esc(lineImg(it)) + '" alt=""></div>' +
            "<div>" +
              '<p class="cart-item__name">' + esc(lineLabel(it)) + "</p>" +
              '<p class="cart-item__meta">' + esc(meta || " ") + "</p>" +
              '<div class="cart-item__qty">' +
                '<button type="button" data-qty="-1" data-i="' + i + '" aria-label="-">−</button>' +
                "<span>" + it.qty + "</span>" +
                '<button type="button" data-qty="1" data-i="' + i + '" aria-label="+">+</button>' +
              "</div>" +
            "</div>" +
            '<div class="cart-item__right">' +
              '<span class="cart-item__price">' + esc(dh(linePrice(it) * it.qty)) + "</span>" +
              '<button type="button" class="cart-item__rm" data-rm="' + i + '">' + esc(t(UI.remove)) + "</button>" +
            "</div>" +
          "</div>";
        }).join("");
      }
    }
    renderWa();
  }

  var cartItemsBox = $("#cartItems");
  if (cartItemsBox) {
    cartItemsBox.addEventListener("click", function (e) {
      var q = e.target.closest("[data-qty]");
      var rm = e.target.closest("[data-rm]");
      if (q) {
        var i = parseInt(q.getAttribute("data-i"), 10);
        cart[i].qty += parseInt(q.getAttribute("data-qty"), 10);
        if (cart[i].qty <= 0) cart.splice(i, 1);
        saveCart(); renderCart();
      } else if (rm) {
        cart.splice(parseInt(rm.getAttribute("data-rm"), 10), 1);
        saveCart(); renderCart();
      }
    });
  }

  /* ---------- tiroir panier ---------- */
  var cartEl = $("#cart"), overlay = $("#cartOverlay");
  function openCart() {
    if (!cartEl) return;
    cartEl.classList.add("is-open");
    cartEl.setAttribute("aria-hidden", "false");
    if (overlay) overlay.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    if (!cartEl) return;
    cartEl.classList.remove("is-open");
    cartEl.setAttribute("aria-hidden", "true");
    if (overlay) overlay.hidden = true;
    document.body.style.overflow = "";
  }
  var cartBtn = $("#cartBtn"), cartClose = $("#cartClose"), cartClear = $("#cartClear");
  if (cartBtn) cartBtn.addEventListener("click", openCart);
  if (cartClose) cartClose.addEventListener("click", closeCart);
  if (overlay) overlay.addEventListener("click", closeCart);
  if (cartClear) cartClear.addEventListener("click", function () { cart = []; saveCart(); renderCart(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeCart(); if (typeof closeProduct === "function") closeProduct(); }
  });

  /* =========================================================
     MESSAGE WHATSAPP
     ========================================================= */
  function waMessage(sample) {
    var list = cart;
    var total = cartTotal();
    if (sample || !list.length) {
      // message d'exemple quand le panier est vide
      var p = CFG.products[0];
      list = [{ id: p.id, size: "M", qty: 1 }];
      total = priceFor(p, "M");
      sample = true;
    }
    var lines = [];
    if (lang === "ar") {
      lines.push("السلام، بغيت نطلب من KORA CLUB:");
      list.forEach(function (it) {
        var bits = [it.qty + " × " + lineLabel(it)];
        if (lineSize(it)) bits.push("(" + lineSize(it) + ")");
        bits.push("— " + dh(linePrice(it) * it.qty));
        lines.push("• " + bits.join(" "));
      });
      lines.push("المجموع: " + dh(total));
      if (sample) lines.push("(هاد الرسالة مثال، بدّل الكيت باللي بغيت)");
      else lines.push("الخلاص عند التوصيل.");
    } else {
      lines.push("Bonjour KORA CLUB, je veux commander :");
      list.forEach(function (it) {
        var bits = [it.qty + " × " + lineLabel(it)];
        if (lineSize(it)) bits.push("(" + lineSize(it) + ")");
        bits.push("— " + dh(linePrice(it) * it.qty));
        lines.push("• " + bits.join(" "));
      });
      lines.push("Total : " + dh(total));
      if (sample) lines.push("(Ce message est un exemple, remplace par ce que tu veux.)");
      else lines.push("Je paie à la livraison.");
    }
    return lines.join("\n");
  }

  function renderWa() {
    var bubble = $("#waPreview"), send = $("#waSend"), cartWa = $("#cartWa");
    var msg = waMessage(cart.length === 0);
    if (bubble) bubble.textContent = msg;
    if (send) send.href = waLink(msg);
    if (cartWa) cartWa.href = waLink(waMessage(false));
  }

  /* =========================================================
     TOAST
     ========================================================= */
  var toastEl = $("#toast"), toastTimer = null;
  function toast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1900);
  }

  /* =========================================================
     LIENS DE LA CONFIG
     ========================================================= */
  function applyConfig() {
    var phone = $("#infoPhone"); if (phone) phone.textContent = CFG.contact.whatsappLocal;
    var waName = $("#waName"); if (waName) waName.textContent = CFG.brand.name;
    var links = { linkInsta: CFG.social.instagram, linkTiktok: CFG.social.tiktok, linkMaps: CFG.social.maps };
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) el.href = links[id]; });
    var agency = $("#agencyBtn"); if (agency) agency.href = agencyLink();
    var title = document.querySelector("title");
    if (title) title.textContent = CFG.brand.name + " — " + t(CFG.brand.tagline);
  }

  /* =========================================================
     LANGUE
     ========================================================= */
  var langBtn = $("#lang");
  function applyLang(next) {
    lang = next === "ar" ? "ar" : "fr";
    var ar = lang === "ar";
    html.lang = ar ? "ar" : "fr";
    html.dir = ar ? "rtl" : "ltr";
    $$("[data-fr]").forEach(function (el) {
      var txt = ar ? el.getAttribute("data-ar") : el.getAttribute("data-fr");
      if (txt) el.textContent = txt;
    });
    if (langBtn) {
      langBtn.textContent = ar ? "FR" : "AR";
      langBtn.setAttribute("aria-label", ar ? "Passer en français" : "التحويل إلى العربية");
    }
    try { localStorage.setItem(STORAGE_LANG, lang); } catch (e) {}
    // re-rendu de tout ce qui vient de settings.js
    renderProducts(); applyFilter(currentCat);
    updatePreview(); renderSizeTable(); runFinder(); renderReviews(); renderFaq();
    renderCart(); applyConfig();
    // popup produit ouvert : on rafraîchit les textes sans perdre la position du curseur
    if (pmIsOpen() && pmProduct) {
      var openId = pmProduct.id;
      var v = pmRange ? parseFloat(pmRange.value) : 0;
      openProduct(openId);
      if (pmRange && !isNaN(v)) { pmRange.value = String(v); updateModelSlider(); }
    }
    var wa_title = $(".wa__title");
    if (wa_title) wa_title.textContent = ar ? "هادا هو الرسالة اللي كيتوصل بيها المتجر" : "Aperçu du message reçu par la boutique";
    var bubble = $(".wa__bubble");
    if (bubble) bubble.dir = ar ? "rtl" : "ltr";
  }
  if (langBtn) langBtn.addEventListener("click", function () { applyLang(lang === "ar" ? "fr" : "ar"); });

  /* =========================================================
     APPARITION DOUCE
     ========================================================= */
  function reveal() {
    if (!("IntersectionObserver" in window)) return;
    var targets = $$(".sec-head, .product, .review, .faq__item, .guide > div, .preview__grid > div, .infos__grid > div");
    targets.forEach(function (el) {
      if (el.dataset.revealed) return;
      el.dataset.revealed = "1";
      el.style.opacity = "0";
      el.style.transform = "translateY(18px)";
      el.style.transition = "opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1)";
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.style.opacity = "1";
        entry.target.style.transform = "none";
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- démarrage ---------- */
  applyLang(lang);
  reveal();
})();

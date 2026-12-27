/* ===== وصلة | ui.js — سلوك الواجهة الجديدة (ما بيغيّرش حسابات الأدوات) ===== */
"use strict";
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); };
  var fire = function (el, ev) { el.dispatchEvent(new Event(ev, { bubbles: true })); };

  /* ---------- 1) نتيجة حية من غير ما نغيّر منطق الأداة ---------- */
  function live(formId, resultId, msgId) {
    var form = $(formId);
    if (!form) return;
    var fields = function () {
      return [].filter.call(form.querySelectorAll("input,select,textarea"), function (el) {
        return el.type !== "hidden" && !el.disabled;
      });
    };
    on(form, "input", function () {
      var ready = fields().every(function (el) {
        return el.hasAttribute("data-optional") || el.value.trim() !== "";
      });
      var res = resultId ? $(resultId) : null;
      var msg = msgId ? $(msgId) : null;
      if (!ready) {
        if (res) res.classList.add("hidden");
        if (msg) msg.textContent = "";
        return;
      }
      form.dataset.live = "1";
      form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      delete form.dataset.live;
      if (res && res.classList.contains("hidden") && msg) msg.textContent = "";
    });
  }
  live("discForm", "discResult", "discMsg");
  live("profitForm", "profitResult", "profitMsg");
  live("sizeForm", "sizeResult", "sizeMsg");

  /* ---------- 2) حالة الخسارة في حاسبة الربح ---------- */
  var netEl = $("netProfit"), profitBox = $("profitResult");
  if (netEl && profitBox) {
    var loss = function () { profitBox.classList.toggle("is-loss", netEl.classList.contains("neg")); };
    new MutationObserver(loss).observe(netEl, { attributes: true, attributeFilter: ["class"] });
    loss();
  }

  /* ---------- 3) مولد الفاتورة: التاريخ بالعربي + شريط المجموع ---------- */
  var MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  var invDate = $("invDate"), invDateAr = $("invDateAr");
  function fmtDate() {
    if (!invDate || !invDateAr) return;
    if (!invDate.value) { invDateAr.textContent = ""; return; }
    var p = invDate.value.split("-").map(Number);
    if (p.length !== 3 || !p[0]) { invDateAr.textContent = ""; return; }
    invDateAr.textContent = p[2] + " " + MONTHS[p[1] - 1] + " " + p[0];
  }
  if (invDate) { on(invDate, "input", fmtDate); on(invDate, "change", fmtDate); setTimeout(fmtDate, 80); }

  var invTotal = $("invTotal"), stickyTotal = $("invStickyTotal");
  if (invTotal && stickyTotal) {
    var mirror = function () { stickyTotal.textContent = invTotal.textContent; };
    new MutationObserver(mirror).observe(invTotal, { childList: true, characterData: true, subtree: true });
    mirror();
  }
  var stickyDl = $("invStickyDownload"), invDl = $("invDownload");
  if (stickyDl && invDl) on(stickyDl, "click", function () { invDl.click(); });
  if ($("invSticky")) document.body.classList.add("has-sticky");

  /* ---------- 4) QR: ألوان جاهزة + تعطيل التحميل وهو فاضي ---------- */
  var swatches = document.querySelectorAll(".swatch");
  var qrColor = $("qrColor");
  if (swatches.length && qrColor) {
    var markColor = function (hex) {
      [].forEach.call(swatches, function (b) {
        var hit = (b.dataset.color || "").toLowerCase() === hex.toLowerCase();
        b.classList.toggle("is-on", hit);
        b.setAttribute("aria-pressed", hit ? "true" : "false");
      });
    };
    [].forEach.call(swatches, function (b) {
      on(b, "click", function () {
        qrColor.value = b.dataset.color;
        markColor(b.dataset.color);
        fire(qrColor, "input");
      });
    });
    on(qrColor, "input", function () { markColor(qrColor.value); });
  }
  var qrBtn = $("qrDownload"), qrCanvas = $("qrCanvas");
  if (qrBtn && qrCanvas) {
    var syncQr = function () { qrBtn.disabled = qrCanvas.classList.contains("hidden"); };
    new MutationObserver(syncQr).observe(qrCanvas, { attributes: true, attributeFilter: ["class"] });
    syncQr();
  }

  /* ---------- 5) المقاسات: اختيار النوع + تعليم عمود الجدول ---------- */
  var seg = document.querySelector(".seg");
  if (seg) {
    var gender = $("gender");
    [].forEach.call(seg.querySelectorAll(".seg-btn"), function (b) {
      on(b, "click", function () {
        if (gender) gender.value = b.dataset.gender;
        [].forEach.call(seg.querySelectorAll(".seg-btn"), function (x) {
          var hit = x === b;
          x.classList.toggle("is-on", hit);
          x.setAttribute("aria-pressed", hit ? "true" : "false");
        });
        var form = $("sizeForm");
        if (form && $("height").value.trim() && $("weight").value.trim()) {
          form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        }
      });
    });
  }
  function markSize() {
    var table = document.querySelector(".size-table");
    if (!table) return;
    [].forEach.call(table.querySelectorAll(".is-pick"), function (el) { el.classList.remove("is-pick"); });
    var box = $("sizeResult");
    if (!box || box.classList.contains("hidden")) return;
    var size = ($("sizeValue").textContent || "").trim();
    var g = ($("gender") && $("gender").value) || "m";
    if (!size) return;
    [].forEach.call(table.querySelectorAll("[data-size='" + size + "']"), function (el) {
      var row = el.closest("tr");
      var isHead = !row || !row.dataset.g;
      if (isHead || row.dataset.g === g) el.classList.add("is-pick");
    });
  }
  var sizeForm = $("sizeForm"), sizeBox = $("sizeResult");
  if (sizeForm && sizeBox) {
    on(sizeForm, "input", function () { setTimeout(markSize, 0); });
    new MutationObserver(markSize).observe(sizeBox, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------- 6) لينك واتساب: تحقق مباشر + تعبئة من الرئيسية ---------- */
  var waPhone = $("waPhone"), waHint = $("waPhoneHint"), waCountry = $("waCountry");
  if (waPhone && waHint) {
    var check = function () {
      var raw = waPhone.value.trim();
      if (!raw) {
        waHint.textContent = "";
        waHint.classList.remove("ok", "bad");
        waPhone.removeAttribute("aria-invalid");
        return;
      }
      var code = waCountry ? waCountry.value : "20";
      var ok = typeof cleanPhone === "function" ? !!cleanPhone(raw, code) : false;
      var rule = typeof PHONE_RULES !== "undefined" ? PHONE_RULES[code] : null;
      waHint.textContent = ok ? "الرقم صح" : (rule ? rule.hint : "الرقم مش مظبوط");
      waHint.classList.toggle("ok", ok);
      waHint.classList.toggle("bad", !ok);
      waPhone.setAttribute("aria-invalid", ok ? "false" : "true");
    };
    on(waPhone, "input", check);
    on(waCountry, "change", check);
    var from = new URLSearchParams(location.search).get("phone");
    if (from) {
      waPhone.value = from;
      check();
      var waForm = $("waForm");
      if (waForm && waHint.classList.contains("ok")) {
        waForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }
    }
  }

  /* ---------- 7) الرئيسية: رقم الواتساب يفتح الأداة معبّأة ---------- */
  var homeForm = $("homeWaForm");
  if (homeForm) {
    on(homeForm, "submit", function (e) {
      e.preventDefault();
      var input = $("homeWaPhone"), hint = $("homeWaHint");
      var v = (input.value || "").trim();
      if (!v) {
        if (hint) { hint.textContent = "اكتب رقم الواتساب الأول."; hint.classList.add("bad"); }
        if (input) input.focus();
        return;
      }
      location.href = "whatsapp-link.html?phone=" + encodeURIComponent(v);
    });
  }

  /* ---------- 8) ضغط الصور: اسم الملف + معاينة قبل ---------- */
  var fileInput = $("imgFile");
  if (fileInput) {
    var nameEl = $("imgFileName"), before = $("imgBefore"), beforeUrl = "";
    on(fileInput, "change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) {
        if (nameEl) { nameEl.textContent = "مفيش صورة مختارة"; nameEl.classList.remove("has-file"); }
        if (before) before.removeAttribute("src");
        return;
      }
      var kb = f.size / 1024;
      var size = kb >= 1024 ? (kb / 1024).toFixed(1) + " ميجا" : Math.max(1, Math.round(kb)) + " ك.ب";
      if (nameEl) { nameEl.textContent = f.name + " · " + size; nameEl.classList.add("has-file"); }
      if (before) {
        if (beforeUrl) URL.revokeObjectURL(beforeUrl);
        beforeUrl = URL.createObjectURL(f);
        before.src = beforeUrl;
      }
    });
  }

  /* ---------- 9) رسائل واتساب: تابات + بيانات مشتركة ---------- */
  var tabs = document.querySelectorAll(".tab");
  if (tabs.length) {
    [].forEach.call(tabs, function (t) {
      on(t, "click", function () {
        [].forEach.call(tabs, function (x) {
          var hit = x === t;
          x.classList.toggle("is-on", hit);
          x.setAttribute("aria-selected", hit ? "true" : "false");
        });
        [].forEach.call(document.querySelectorAll(".panel"), function (p) {
          p.classList.toggle("hidden", p.id !== "panel-" + t.dataset.tab);
        });
      });
    });
    var sharedName = $("sharedName"), sharedNum = $("sharedNum");
    var sync = function () {
      [["orderName", "orderNum"], ["shipName", "shipNum"], ["followName", "followNum"]].forEach(function (pair) {
        var a = $(pair[0]), b = $(pair[1]);
        if (a && sharedName) { a.value = sharedName.value; fire(a, "input"); }
        if (b && sharedNum) { b.value = sharedNum.value; fire(b, "input"); }
      });
    };
    on(sharedName, "input", sync);
    on(sharedNum, "input", sync);
  }

  /* ---------- 10) رسالة الغلط لازم تبان: انزل لها لو برا الشاشة ---------- */
  function reveal(msgId) {
    var m = $(msgId);
    if (m && m.textContent && !m.classList.contains("ok")) m.scrollIntoView({ block: "nearest" });
  }
  [["discForm", "discMsg"], ["profitForm", "profitMsg"], ["sizeForm", "sizeMsg"], ["waForm", "waMsg"], ["capForm", "capMsg"]].forEach(function (p) {
    var form = $(p[0]);
    on(form, "submit", function () {
      if (form.dataset.live) return;
      setTimeout(function () { reveal(p[1]); }, 0);
    });
  });

  /* ---------- 11) الفاتورة: منتج بسعر من غير اسم ما يتشالش من الصورة في السكوت ---------- */
  if ($("invDownload")) {
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("#invDownload")) return;
      var nameless = [].filter.call(document.querySelectorAll("#invItems .inv-row"), function (row) {
        return !row.querySelector(".it-name").value.trim() &&
          Number(toEnglish(row.querySelector(".it-price").value).trim()) > 0;
      })[0];
      var store = $("invStore");
      if (nameless && store.value.trim()) {
        e.stopPropagation();
        say("invMsg", "في منتج ليه سعر من غير اسم، اكتب اسمه أو امسحه.");
        nameless.querySelector(".it-name").focus({ preventScroll: true });
        reveal("invMsg");
        return;
      }
      setTimeout(function () {
        if (!store.value.trim()) store.focus({ preventScroll: true });
        reveal("invMsg");
      }, 0);
    }, true);
  }

  /* ---------- 12) زرار مشاركة (بيظهر بس لو الموبايل بيدعمه) ---------- */
  if (navigator.share) {
    var shareBtn = function (label, getText) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn line share-btn";
      b.textContent = label;
      on(b, "click", function () {
        var text = getText();
        if (text) navigator.share({ text: text }).catch(function () { /* المستخدم قفل المشاركة */ });
      });
      return b;
    };
    ["order", "ship", "follow"].forEach(function (k) {
      var copy = $(k + "Copy");
      if (!copy) return;
      copy.after(shareBtn("مشاركة الرسالة", function () {
        if (!$(k + "Name").value.trim() || !$(k + "Num").value.trim()) {
          say(k + "Msg", "اكتب اسم العميل ورقم الأوردر الأول.");
          return "";
        }
        say(k + "Msg", "");
        return $(k + "Preview").textContent;
      }));
    });
    var captions = $("captions");
    if (captions) {
      new MutationObserver(function () {
        [].forEach.call(captions.querySelectorAll(".caption"), function (box) {
          if (box.querySelector(".share-btn")) return;
          var text = box.querySelector("p").textContent;
          box.appendChild(shareBtn("مشاركة", function () { return text; }));
        });
      }).observe(captions, { childList: true });
    }
  }

  /* ---------- 13) الرئيسية: اللينك في معاينة الشات بيتكتب مع الرقم ---------- */
  var preview = $("homeWaPreview");
  if (preview) {
    on($("homeWaPhone"), "input", function (e) {
      var digits = toEnglish(e.target.value).replace(/\D/g, "").replace(/^00/, "").replace(/^0/, "20");
      preview.textContent = digits || "201012345678";
    });
  }

  /* ---------- 14) الفاتورة: معاينة حية بنفس رسمة الصورة اللي هتتحمّل ---------- */
  var invForm = $("invForm");
  if (invForm && typeof drawInvoice === "function") {
    var card = document.createElement("section");
    card.className = "card inv-preview";
    card.innerHTML = "<h2>معاينة الفاتورة</h2>";
    $("invoice-generator").after(card);
    var timer = 0, shown = null;
    var render = function () {
      var items = readItems().filter(function (it) { return it.name && it.qty > 0 && it.price >= 0; });
      var sub = round2(items.reduce(function (s, it) { return s + it.qty * it.price; }, 0));
      var ship = shipping();
      var canvas = drawInvoice({
        store: $("invStore").value.trim() || "اسم متجرك",
        number: $("invNumber").value.trim() || "1",
        date: $("invDate").value.split("-").reverse().join("/"),
        customer: $("invCustomer").value.trim(),
        items: items, subtotal: sub, shipping: ship, total: round2(sub + ship)
      });
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", "معاينة الفاتورة، الإجمالي " + money(round2(sub + ship)));
      if (shown) shown.replaceWith(canvas); else card.appendChild(canvas);
      shown = canvas;
    };
    var later = function () { clearTimeout(timer); timer = setTimeout(render, 150); };
    on(invForm, "input", later);
    on(invForm, "change", later);
    on(invForm, "click", function (e) { if (e.target.closest("button")) later(); });
    render();
    if (document.fonts) document.fonts.ready.then(render);
  }

  /* ---------- 15) الموبايل: كل الأدوات في شاشة واحدة بدل سحب القائمة ---------- */
  var headerIn = document.querySelector(".header-in"), theme = $("themeToggle");
  if (headerIn && theme && window.HTMLDialogElement) {
    var opener = document.createElement("button");
    opener.type = "button";
    opener.className = "theme menu-btn";
    opener.setAttribute("aria-label", "كل الأدوات");
    opener.setAttribute("aria-haspopup", "dialog");
    opener.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>';
    var dialog = document.createElement("dialog");
    dialog.className = "menu";
    dialog.setAttribute("aria-label", "كل الأدوات");
    dialog.innerHTML = '<div class="menu-head"><h2>كل الأدوات</h2><button type="button" class="theme" aria-label="اقفل">✕</button></div><div class="menu-grid"></div>';
    var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    [].forEach.call(document.querySelectorAll("header nav a"), function (a) {
      var link = document.createElement("a");
      link.href = a.getAttribute("href");
      link.textContent = a.textContent;
      if (link.getAttribute("href") === here) link.setAttribute("aria-current", "page");
      dialog.querySelector(".menu-grid").appendChild(link);
    });
    var tools = document.createElement("div");
    tools.className = "header-tools";
    theme.before(tools);
    tools.append(opener, theme);
    document.body.appendChild(dialog);
    on(opener, "click", function () { dialog.showModal(); });
    on(dialog.querySelector("button"), "click", function () { dialog.close(); });
    on(dialog, "click", function (e) { if (e.target === dialog) dialog.close(); });
  }
})();

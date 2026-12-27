/* ===== وصلة | message.js =====
   1) صفحة الرسالة (message.html) اللي العميل بيفتحها من اللينك
   2) باني لينك الرسالة في صفحة لينك واتساب
   اللينك بيشيل الرسالة جواه، فمفيش سيرفر ولا تخزين. */
"use strict";
(function () {
  var $id = function (id) { return document.getElementById(id); };

  /* ---------- ترميز النص في اللينك ---------- */
  // base64 آمن للـ URL، والنص العربي بيتحوّل UTF-8 الأول عشان يرجع زي ما هو
  function b64e(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  // fatal:true يعني لينك اتقطع في النص بيرجع غلط بدل ما يعرض كلام مكسّر
  function b64d(str) {
    var s = String(str).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }
  function readParam(params, key) {
    var raw = params.get(key);
    if (!raw) return "";
    try { return b64d(raw); } catch (e) { return ""; }
  }

  /* ============================================================
     1) صفحة الرسالة
     ============================================================ */
  var view = $id("viewCard");
  if (view) {
    var params = new URLSearchParams(location.search);
    var to = (params.get("to") || "").replace(/\D/g, "");
    var biz = readParam(params, "n").replace(/\s+/g, " ").trim();
    var text = readParam(params, "m").replace(/\s+$/, "");
    var empty = $id("viewEmpty");

    if (!text.trim()) {
      // لينك ناقص أو اتقطع: رسالة واضحة بدل صفحة فاضية
      view.classList.add("hidden");
      if (empty) empty.classList.remove("hidden");
    } else {
      var shownName = biz || "رسالة من صاحب الشغل";
      var nameEl = $id("viewName"), av = $id("viewAvatar"), textEl = $id("viewText");
      if (nameEl) nameEl.textContent = shownName;
      if (av) av.textContent = biz ? biz.charAt(0) : "و";
      if (textEl) textEl.textContent = text;
      document.title = (biz ? "رسالة من " + biz : "رسالة من صاحب الشغل") + " | وصلة";

      var reply = $id("viewReply"), note = $id("viewReplyNote");
      if (reply) {
        if (/^\d{8,15}$/.test(to)) {
          reply.href = "https://wa.me/" + to;
          if (note) note.textContent = "هيفتح واتساب على شات " + (biz || "صاحب الشغل") + "، وانت اللي بتكتب الرسالة وتدوس إرسال.";
        } else {
          reply.classList.add("hidden");
          if (note) note.textContent = "اللينك ده مفيهوش رقم للرد، رد على الرسالة اللي وصلتك في واتساب.";
        }
      }

      var copyBtn = $id("viewCopy");
      if (copyBtn) copyBtn.addEventListener("click", function () { copyText(text, copyBtn); });

      var shareBtn = $id("viewShare");
      if (shareBtn && navigator.share) {
        shareBtn.classList.remove("hidden");
        shareBtn.addEventListener("click", function () {
          navigator.share({ title: shownName, text: text }).catch(function () { /* العميل قفل المشاركة */ });
        });
      }
    }
  }

  /* ============================================================
     2) باني لينك الرسالة (في صفحة لينك واتساب)
     ============================================================ */
  var form = $id("msgForm");
  if (form) {
    var MAX = 1000;
    var bizIn = $id("msgBiz"), codeIn = $id("msgCountry"), phoneIn = $id("msgPhone"),
        textIn = $id("msgBody"), hint = $id("msgPhoneHint"), count = $id("msgCount"),
        share = $id("msgShare");
    var url = "";

    // أي تعديل يخفي اللينك القديم
    [bizIn, codeIn, phoneIn, textIn].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", function () {
        show("msgResult", false);
        say("msgMsg", "");
      });
      el.addEventListener("change", function () {
        show("msgResult", false);
        say("msgMsg", "");
      });
    });

    function checkPhone() {
      var raw = phoneIn.value.trim();
      if (!raw) {
        hint.textContent = "";
        hint.classList.remove("ok", "bad");
        phoneIn.removeAttribute("aria-invalid");
        return false;
      }
      var code = codeIn.value;
      var ok = typeof cleanPhone === "function" && !!cleanPhone(raw, code);
      var rule = typeof PHONE_RULES !== "undefined" ? PHONE_RULES[code] : null;
      hint.textContent = ok ? "الرقم صح" : (rule ? rule.hint : "الرقم مش مظبوط");
      hint.classList.toggle("ok", ok);
      hint.classList.toggle("bad", !ok);
      phoneIn.setAttribute("aria-invalid", ok ? "false" : "true");
      return ok;
    }
    if (phoneIn) {
      phoneIn.addEventListener("input", checkPhone);
      codeIn.addEventListener("change", checkPhone);
    }

    function countUp() {
      var n = Array.from(textIn.value).length;
      if (count) count.textContent = n + " من " + MAX + " حرف";
    }
    if (textIn) {
      textIn.addEventListener("input", countUp);
      countUp();
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      show("msgResult", false);
      say("msgMsg", "");

      if (!phoneIn.value.trim()) return say("msgMsg", "اكتب رقم الواتساب بتاعك، عشان العميل يعرف يرد عليك.");
      if (!checkPhone()) {
        return say("msgMsg", "الرقم غلط. " + (PHONE_RULES[codeIn.value] ? PHONE_RULES[codeIn.value].hint : ""));
      }
      var body = textIn.value.replace(/\s+$/, "");
      if (!body.trim()) return say("msgMsg", "اكتب الرسالة اللي العميل هيشوفها.");

      var phone = cleanPhone(phoneIn.value, codeIn.value);
      var biz = bizIn.value.replace(/\s+/g, " ").trim().slice(0, 40);

      try {
        // Cloudflare Pages (waslatools.pages.dev) serves /message and redirects /message.html;
        // GitHub Pages needs the real file name. Each host gets its own clean form.
        var messagePage = /\.pages\.dev$/i.test(location.hostname) ? "message" : "message.html";
        var link = new URL(messagePage, location.href);
        link.searchParams.set("to", phone);
        if (biz) link.searchParams.set("n", b64e(biz));
        link.searchParams.set("m", b64e(body));
        url = link.href;
      } catch (err) {
        return say("msgMsg", "في رمز مش مفهوم في الرسالة، امسحه وجرب تاني.");
      }

      $id("msgLink").textContent = url;
      $id("msgOpen").href = url;
      var longNote = $id("msgLongNote");
      if (longNote) show("msgLongNote", url.length > 1400);
      if (share) {
        if (navigator.share) share.classList.remove("hidden");
        else share.classList.add("hidden");
      }
      show("msgResult", true);
    });

    var copyLink = $id("msgCopyLink");
    if (copyLink) copyLink.onclick = function (e) { if (url) copyText(url, e.currentTarget); };

    if (share) {
      share.onclick = function () {
        if (!url) return;
        navigator.share({ title: "رسالة من " + (bizIn.value.trim() || "صاحب الشغل"), url: url })
          .catch(function () { /* العميل قفل المشاركة */ });
      };
    }
  }
})();

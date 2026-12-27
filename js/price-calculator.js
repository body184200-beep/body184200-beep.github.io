/* ===== صفحة "أبيع بكام؟" ===== */
"use strict";

(function () {
  const form = $("priceForm");
  let mode = "amount"; // "amount": ربح بالجنيه، "percent": نسبة من سعر البيع
  const optional = id => $(id).value.trim() ? num(id) : 0;
  const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

  function calc(showErrors) {
    show("priceResult", false);
    const fail = text => { say("priceMsg", showErrors ? text : ""); };
    const cost = num("prCost"), want = num("prWant");
    const ship = optional("prShip"), pct = optional("prPct"), fixed = optional("prFixed");

    if (!(cost >= 0)) return fail("اكتب تكلفة المنتج (صفر لو مش دافع حاجة).");
    if (!(want >= 0)) return fail(mode === "amount" ? "اكتب الربح اللي عايزه بالجنيه." : "اكتب نسبة الربح اللي عايزها.");
    if (!(ship >= 0)) return fail("مصاريف الشحن لازم تكون رقم.");
    if (!(pct >= 0 && pct < 100)) return fail("نسبة العمولة لازم تكون من 0 لأقل من 100.");
    if (!(fixed >= 0)) return fail("العمولة الثابتة لازم تكون رقم.");

    const cut = pct + (mode === "percent" ? want : 0);
    if (cut >= 100) return fail("نسبة الربح مع العمولة لازم يكونوا أقل من 100%.");
    const base = cost + ship + fixed + (mode === "amount" ? want : 0);
    // نقرّب لفوق لأقرب قرش، عشان الربح ما يقلش عن المطلوب
    const price = Math.ceil(base / (1 - cut / 100) * 100 - 1e-6) / 100;
    if (!(price > 0)) return fail("اكتب تكلفة أو ربح أكبر من صفر.");

    const fee = round2(price * pct / 100 + fixed);
    say("priceMsg", "");
    $("prPrice").textContent = money(price);
    $("prNet").textContent = money(round2(price - cost - ship - fee));
    $("prFee").textContent = money(fee);
    $("prTotal").textContent = money(round2(cost + ship + fee));
    show("priceResult", true);
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    calc(true);
    const msg = $("priceMsg");
    (msg.textContent ? msg : $("priceResult")).scrollIntoView({ block: "nearest" });
  });
  form.addEventListener("input", () => calc(false));

  form.querySelectorAll(".seg-btn").forEach(button => button.addEventListener("click", () => {
    mode = button.dataset.mode;
    form.querySelectorAll(".seg-btn").forEach(other => {
      other.classList.toggle("is-on", other === button);
      other.setAttribute("aria-pressed", other === button ? "true" : "false");
    });
    $("prWantLabel").textContent = mode === "amount" ? "عايز تكسب كام في القطعة؟" : "نسبة الربح % من سعر البيع";
    $("prWant").placeholder = mode === "amount" ? "175" : "35";
    $("prWant").value = "";
    calc(false);
  }));
})();

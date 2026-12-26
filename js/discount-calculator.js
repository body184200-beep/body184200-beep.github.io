/* ===== صفحة حاسبة الخصم ===== */
"use strict";

$("discForm").addEventListener("submit", e => {
  e.preventDefault();
  show("discResult", false);
  const price = num("price"), pct = num("percent");
  const ship = $("shipping").value.trim() ? num("shipping") : 0;
  if (!(price > 0)) return say("discMsg", "اكتب سعر أصلي أكبر من صفر.");
  if (!(pct >= 0 && pct <= 100)) return say("discMsg", "نسبة الخصم لازم تكون من 0 لـ 100.");
  if (!(ship >= 0)) return say("discMsg", "سعر الشحن لازم يكون رقم.");
  say("discMsg", "");
  const saved = Math.round(price * pct + Number.EPSILON) / 100; // تقريب لقرشين
  $("saved").textContent = money(saved);
  $("after").textContent = money(price - saved);
  $("total").textContent = money(price - saved + ship);
  show("discResult", true);
});

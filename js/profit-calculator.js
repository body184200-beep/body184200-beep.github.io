/* ===== صفحة حاسبة الربح ===== */
"use strict";

// رقم من نص، ويرجع NaN لو فاضي أو غلط
const parseNum = v => {
  const s = toEnglish(v).trim();
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

$("profitForm").addEventListener("submit", e => {
  e.preventDefault();
  show("profitResult", false);

  const sell  = num("sellPrice");
  const cost  = num("buyCost");
  const ship  = $("shipCost").value.trim() ? num("shipCost") : 0;
  const pct   = $("feePct").value.trim()   ? num("feePct")   : 0;
  const fixed = $("feeFixed").value.trim() ? num("feeFixed") : 0;

  if (!(sell > 0)) return say("profitMsg", "اكتب سعر بيع أكبر من صفر.");
  if (!(cost >= 0)) return say("profitMsg", "اكتب تكلفة المنتج (صفر لو مش دافع حاجة).");
  if (!(ship >= 0)) return say("profitMsg", "مصاريف الشحن لازم تكون رقم.");
  if (!(pct >= 0 && pct <= 100)) return say("profitMsg", "نسبة العمولة لازم تكون من 0 لـ 100.");
  if (!(fixed >= 0)) return say("profitMsg", "العمولة الثابتة لازم تكون رقم.");
  say("profitMsg", "");

  const fee = round2(sell * pct / 100 + fixed);
  const totalCost = round2(cost + ship + fee);
  const net = round2(sell - totalCost);
  const margin = round2(net / sell * 100);

  $("feeValue").textContent = money(fee);
  $("totalCost").textContent = money(totalCost);

  const netEl = $("netProfit");
  netEl.textContent = (net < 0 ? "خسارة: " : "صافي الربح: ") + money(Math.abs(net));
  netEl.classList.toggle("neg", net < 0);

  const pctEl = $("profitPct");
  pctEl.textContent = "نسبة الربح " + money(Math.abs(margin)) + "% من سعر البيع" + (net < 0 ? " (بتخسر في البيعة دي)" : "");
  pctEl.classList.toggle("neg", net < 0);

  show("profitResult", true);
});

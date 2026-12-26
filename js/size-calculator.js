/* ===== صفحة حاسبة المقاسات ===== */
"use strict";

const SIZES = ["S", "M", "L", "XL", "XXL"];
const LIMITS = { m: [62, 72, 82, 92], f: [55, 65, 75, 85] }; // حدود الوزن
const TALL = { m: 185, f: 172 };                              // فوقه نزود مقاس

function getSize(height, weight, gender) {
  let i = LIMITS[gender].findIndex(max => weight <= max);
  if (i === -1) i = 4;
  const tall = height > TALL[gender] && i < 4;
  return { size: SIZES[i + (tall ? 1 : 0)], tall };
}

$("sizeForm").addEventListener("submit", e => {
  e.preventDefault();
  show("sizeResult", false);
  const h = num("height"), w = num("weight");
  if (!(h >= 130 && h <= 220)) return say("sizeMsg", "اكتب طول صحيح من 130 لـ 220 سم.");
  if (!(w >= 35 && w <= 200)) return say("sizeMsg", "اكتب وزن صحيح من 35 لـ 200 كجم.");
  say("sizeMsg", "");
  const g = $("gender").value, r = getSize(h, w, g);
  $("sizeValue").textContent = r.size;
  let note = "المقاس المقترح حسب وزنك" + (r.tall ? "، وزودنا مقاس عشان طولك." : ".") + " لو بتحب الواسع خد مقاس أكبر.";
  if (w > (g === "m" ? 110 : 100)) note += " ممكن تحتاج أكبر من XXL، راجع مقاسات البائع.";
  $("sizeNote").textContent = note;
  show("sizeResult", true);
});

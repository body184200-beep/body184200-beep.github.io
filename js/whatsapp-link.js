/* ===== صفحة لينك واتساب ===== */
"use strict";

const PHONE_RULES = {
  "20":  { re: /^1\d{9}$/,      len: 10, hint: "الرقم المصري: 11 رقم يبدأ بـ 01" },
  "966": { re: /^5\d{8}$/,      len: 9,  hint: "الرقم السعودي: 9 أرقام يبدأ بـ 5" },
  "971": { re: /^5\d{8}$/,      len: 9,  hint: "الرقم الإماراتي: 9 أرقام يبدأ بـ 5" },
  "965": { re: /^[4569]\d{7}$/, len: 8,  hint: "الرقم الكويتي: 8 أرقام" },
  "962": { re: /^7\d{8}$/,      len: 9,  hint: "الرقم الأردني: 9 أرقام يبدأ بـ 7" }
};

// يرجع الرقم الدولي كامل، أو null لو غلط
function cleanPhone(raw, code) {
  let n = toEnglish(raw).replace(/[\s\-().\u200e\u200f]/g, "");
  const intl = /^(\+|00)/.test(n);
  n = n.replace(/^(\+|00)/, "");
  if (!/^\d+$/.test(n)) return null;
  const rule = PHONE_RULES[code];
  if (n.startsWith(code) && (intl || n.length > rule.len + 1)) n = n.slice(code.length);
  else if (intl) return null; // كود دولة تانية
  n = n.replace(/^0/, "");
  return rule.re.test(n) ? code + n : null;
}

let waUrl = "";

// أي تعديل يخفي اللينك القديم
["waCountry", "waPhone", "waText"].forEach(id => $(id).addEventListener("input", () => { show("waResult", false); say("waMsg", ""); }));

$("waForm").addEventListener("submit", e => {
  e.preventDefault();
  show("waResult", false);
  const code = $("waCountry").value;
  if (!$("waPhone").value.trim()) return say("waMsg", "اكتب رقم الواتساب الأول.");
  const phone = cleanPhone($("waPhone").value, code);
  if (!phone) return say("waMsg", "الرقم غلط. " + PHONE_RULES[code].hint);
  const text = $("waText").value.trim();
  try { waUrl = "https://wa.me/" + phone + (text ? "?text=" + encodeURIComponent(text) : ""); }
  catch (err) { return say("waMsg", "في رمز مش مفهوم في الرسالة، امسحه وجرب تاني."); }
  $("waLink").textContent = waUrl;
  $("waOpen").href = waUrl;
  const ok = drawQR($("waCanvas"), waUrl, "#000000");
  show("waCanvas", ok); show("waDownload", ok);
  say("waMsg", ok ? "" : "اللينك اتعمل، بس من غير QR: " + qrError());
  show("waResult", true);
});

$("waCopy").onclick = e => copyText(waUrl, e.currentTarget);
$("waDownload").onclick = () => downloadCanvas($("waCanvas"), "wasla-whatsapp-qr.png");

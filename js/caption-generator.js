/* ===== صفحة مولد الكابشن ===== */
"use strict";

const PRODUCTS = {
  clothes:   { emoji: "👕", line: "خامة مريحة وشكل شيك يليق عليك", tags: "#هدوم #لبس #موضة #ستايل" },
  shoes:     { emoji: "👟", line: "خطوتك هتبقى أشيك ومريحة طول اليوم", tags: "#أحذية #كوتشي #شوزات #ستايل" },
  accessory: { emoji: "✨", line: "التفصيلة اللي هتكمل طقمك", tags: "#إكسسوارات #هدايا #شياكة #ستايل" },
  perfume:   { emoji: "🌸", line: "ريحة تخلي حضورك مميز", tags: "#عطور #برفيوم #هدايا #ريحة_حلوة" }
};

const TEMPLATES = [
  (p, n, c) => `${p.emoji} وصل حديثاً: ${n}\n${p.line}\nالسعر: ${c}\nابعتلنا رسالة واطلب دلوقتي 📩`,
  (p, n, c) => `بتدور على حاجة مميزة؟ ${p.emoji}\n${n} بـ ${c} بس\n${p.line}\nاكتب "تم" وهنكلمك 👇`,
  (p, n, c) => `🔥 ${n}\n${p.line} ${p.emoji}\n💰 ${c}\nللحجز كلمنا على الواتساب`
];

$("capForm").addEventListener("submit", e => {
  e.preventDefault();
  $("captions").textContent = "";
  const name = $("capName").value.trim(), price = $("capPrice").value.trim();
  if (!name) return say("capMsg", "اكتب اسم المنتج.");
  if (!price) return say("capMsg", "اكتب سعر المنتج.");
  say("capMsg", "");
  const p = PRODUCTS[$("capType").value];
  TEMPLATES.forEach(make => {
    const text = make(p, name, price) + "\n\n" + p.tags + " #تسوق_اونلاين";
    const box = document.createElement("div"), para = document.createElement("p"), btn = document.createElement("button");
    box.className = "caption"; para.textContent = text;
    btn.className = "btn"; btn.type = "button"; btn.textContent = "نسخ";
    btn.onclick = () => copyText(text, btn);
    box.append(para, btn); $("captions").append(box);
  });
});

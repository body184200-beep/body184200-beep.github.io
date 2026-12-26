/* ===== صفحة رسائل واتساب الجاهزة ===== */
"use strict";

const val = id => $(id).value.trim();

/* ---------- ١) تأكيد أوردر ---------- */
function orderMessage() {
  const name = val("orderName"), num = val("orderNum"), item = val("orderItem"), price = val("orderPrice");
  const lines = [];
  lines.push(name ? `أهلاً ${name} 👋` : "أهلاً 👋");
  lines.push(num ? `تم تأكيد أوردرك رقم ${num} ✅` : "تم تأكيد أوردرك ✅");
  if (item) lines.push(`المنتج: ${item}`);
  if (price) lines.push(`الإجمالي: ${price}`);
  lines.push("هنبدأ نجهزه ونبلغك أول ما يتشحن.");
  lines.push("شكراً لثقتك فينا 🌿");
  return lines.join("\n");
}

/* ---------- ٢) إشعار شحن ---------- */
function shipMessage() {
  const name = val("shipName"), num = val("shipNum"), courier = val("shipCourier"),
        track = val("shipTrack"), when = val("shipWhen");
  const lines = [];
  lines.push(name ? `أهلاً ${name} 👋` : "أهلاً 👋");
  lines.push(num ? `أوردرك رقم ${num} اتحرك النهاردة 🚚` : "أوردرك اتحرك النهاردة 🚚");
  if (courier) lines.push(`شركة الشحن: ${courier}`);
  if (track) lines.push(`رقم التتبع: ${track}`);
  if (when) lines.push(`متوقع يوصلك ${when}.`);
  lines.push("لو في أي استفسار كلمني على طول.");
  return lines.join("\n");
}

/* ---------- ٣) متابعة ---------- */
function followMessage() {
  const name = val("followName"), num = val("followNum"), item = val("followItem");
  const lines = [];
  lines.push(name ? `أهلاً ${name} 👋` : "أهلاً 👋");
  lines.push(num ? `عايز أطمن على أوردرك رقم ${num}` : "عايز أطمن على أوردرك");
  if (item) lines.push(`المنتج: ${item}`);
  lines.push("وصل معاك تمام؟ وعاجبك؟");
  lines.push("لو في أي مشكلة أو عايز تغيير، قولي وأنا أحلها على طول 🙏");
  return lines.join("\n");
}

/* ---------- ربط الرسايل بالفورم ---------- */

const CARDS = [
  {
    build: orderMessage,
    preview: "orderPreview",
    copy: "orderCopy",
    msg: "orderMsg",
    fields: ["orderName", "orderNum", "orderItem", "orderPrice"],
    need: ["orderName", "orderNum"],
    hint: "اكتب اسم العميل ورقم الأوردر الأول."
  },
  {
    build: shipMessage,
    preview: "shipPreview",
    copy: "shipCopy",
    msg: "shipMsg",
    fields: ["shipName", "shipNum", "shipCourier", "shipTrack", "shipWhen"],
    need: ["shipName", "shipNum"],
    hint: "اكتب اسم العميل ورقم الأوردر الأول."
  },
  {
    build: followMessage,
    preview: "followPreview",
    copy: "followCopy",
    msg: "followMsg",
    fields: ["followName", "followNum", "followItem"],
    need: ["followName", "followNum"],
    hint: "اكتب اسم العميل ورقم الأوردر الأول."
  }
];

CARDS.forEach(card => {
  const update = () => { $(card.preview).textContent = card.build(); };
  card.fields.forEach(id => $(id).addEventListener("input", update));
  update();

  $(card.copy).addEventListener("click", e => {
    const empty = card.need.some(id => !val(id));
    if (empty) return say(card.msg, card.hint);
    say(card.msg, "");
    copyText(card.build(), e.currentTarget);
  });
});

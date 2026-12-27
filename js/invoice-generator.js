/* ===== صفحة مولد الفاتورة ===== */
"use strict";

const parseNum = v => {
  const s = toEnglish(v).trim();
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
};
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
const pad2 = n => String(n).padStart(2, "0");

/* ---------- صفوف المنتجات ---------- */

function addRow(name = "", qty = "1", price = "") {
  const row = document.createElement("div");
  row.className = "inv-row";

  const n = document.createElement("input");
  n.className = "it-name"; n.placeholder = "منتج"; n.value = name;
  n.setAttribute("aria-label", "اسم المنتج");

  const q = document.createElement("input");
  q.className = "it-qty"; q.inputMode = "numeric"; q.value = qty;
  q.setAttribute("aria-label", "الكمية");

  const p = document.createElement("input");
  p.className = "it-price"; p.inputMode = "decimal"; p.value = price;
  p.setAttribute("aria-label", "السعر");

  const d = document.createElement("button");
  d.type = "button"; d.className = "btn line del"; d.textContent = "✕";
  d.setAttribute("aria-label", "امسح المنتج");
  d.onclick = () => { row.remove(); updateTotal(); };

  row.append(n, q, p, d);
  row.addEventListener("input", updateTotal);
  $("invItems").append(row);
  updateTotal();
}

function readItems() {
  return [...$("invItems").querySelectorAll(".inv-row")].map(row => ({
    name: row.querySelector(".it-name").value.trim(),
    qty: parseNum(row.querySelector(".it-qty").value),
    price: parseNum(row.querySelector(".it-price").value)
  }));
}

// المجموع الفرعي (من غير شحن)
function itemsTotal() {
  return round2(readItems().reduce((sum, it) => {
    if (it.qty > 0 && it.price >= 0) return sum + it.qty * it.price;
    return sum;
  }, 0));
}

function shipping() {
  const s = parseNum($("invShip").value);
  return s > 0 ? s : 0;
}

function updateTotal() {
  $("invTotal").textContent = money(round2(itemsTotal() + shipping()));
}

/* ---------- رسم الفاتورة على canvas ---------- */

const INK = "#111111";
const MUTED = "#56625b";
const LINE = "#dde5e0";
const GREEN = "#25D366";
const FONT = 'Cairo, system-ui, "Segoe UI", Tahoma, Arial, sans-serif';

// يقسم النص على سطور حسب العرض المتاح
function wrapLines(ctx, text, maxWidth, maxLines) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width <= maxWidth) line = test;
    else {
      if (line) lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines) {
    // لو في كلام زيادة، نقطعه ونحط نقاط
    let last = lines[maxLines - 1];
    while (last.length > 1 && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1);
    lines[maxLines - 1] = last + "…";
  }
  return lines;
}

function drawInvoice(data) {
  const W = 1000, PAD = 56;
  const RIGHT = W - PAD;   // حد المحتوى على اليمين
  const LEFT = PAD;

  // نقيس أول حاجة عشان نعرف ارتفاع الصورة
  const measure = document.createElement("canvas").getContext("2d");
  const rowHeights = data.items.map(it => {
    measure.font = "26px " + FONT;
    return wrapLines(measure, it.name, 330, 2).length > 1 ? 92 : 62;
  });
  const tableTop = 300;
  const tableH = 56 + rowHeights.reduce((a, b) => a + b, 0) + 20;
  const totalsH = 190;
  const H = tableTop + tableH + totalsH + 90;

  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.direction = "rtl";
  ctx.textBaseline = "alphabetic";

  // الخلفية
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = GREEN; ctx.fillRect(0, 0, W, 14);

  // اسم المتجر + كلمة فاتورة
  ctx.textAlign = "right"; ctx.fillStyle = INK;
  ctx.font = "bold 44px " + FONT;
  ctx.fillText(data.store, RIGHT, 100);
  ctx.textAlign = "left"; ctx.fillStyle = GREEN;
  ctx.font = "bold 34px " + FONT;
  ctx.fillText("فاتورة", LEFT, 100);
  ctx.fillStyle = MUTED; ctx.font = "22px " + FONT;
  ctx.fillText("Wasla", LEFT, 134);

  // بيانات الفاتورة
  ctx.textAlign = "right"; ctx.fillStyle = MUTED; ctx.font = "24px " + FONT;
  const meta = [
    "رقم الفاتورة: " + data.number,
    "التاريخ: " + data.date,
    data.customer ? "العميل: " + data.customer : ""
  ].filter(Boolean);
  meta.forEach((line, i) => ctx.fillText(line, RIGHT, 180 + i * 38));

  // خط فاصل
  ctx.strokeStyle = LINE; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(LEFT, tableTop - 34); ctx.lineTo(RIGHT, tableTop - 34); ctx.stroke();

  // رأس الجدول
  const COL = { name: RIGHT, qty: 520, price: 340, total: 160 };
  ctx.fillStyle = "#f4f7f5"; ctx.fillRect(LEFT, tableTop, W - PAD * 2, 56);
  ctx.fillStyle = INK; ctx.font = "bold 24px " + FONT;
  ctx.textAlign = "right";
  ctx.fillText("المنتج", COL.name - 16, tableTop + 38);
  ctx.fillText("الكمية", COL.qty, tableTop + 38);
  ctx.fillText("السعر", COL.price, tableTop + 38);
  ctx.fillText("الإجمالي", COL.total, tableTop + 38);

  // صفوف المنتجات
  let y = tableTop + 56;
  ctx.font = "26px " + FONT;
  data.items.forEach((it, i) => {
    const h = rowHeights[i];
    const lines = wrapLines(ctx, it.name, 330, 2);
    ctx.fillStyle = INK; ctx.textAlign = "right";
    lines.forEach((ln, k) => ctx.fillText(ln, COL.name - 16, y + 40 + k * 32));
    ctx.fillStyle = INK;
    ctx.fillText(String(it.qty), COL.qty, y + 40);
    ctx.fillText(money(it.price), COL.price, y + 40);
    ctx.fillText(money(round2(it.qty * it.price)), COL.total, y + 40);
    ctx.strokeStyle = LINE; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(LEFT, y + h); ctx.lineTo(RIGHT, y + h); ctx.stroke();
    y += h;
  });

  // المجاميع
  let ty = y + 60;
  ctx.font = "26px " + FONT; ctx.textAlign = "right";
  ctx.fillStyle = MUTED; ctx.fillText("المجموع الفرعي", RIGHT, ty);
  ctx.fillStyle = INK; ctx.fillText(money(data.subtotal), COL.total, ty);
  ty += 44;
  ctx.fillStyle = MUTED; ctx.fillText("الشحن", RIGHT, ty);
  ctx.fillStyle = INK; ctx.fillText(data.shipping > 0 ? money(data.shipping) : "مجاني", COL.total, ty);
  ty += 56;

  // الإجمالي في مربع أخضر فاتح
  ctx.fillStyle = "#eaf9ef"; ctx.fillRect(LEFT, ty - 40, W - PAD * 2, 66);
  ctx.fillStyle = INK; ctx.font = "bold 30px " + FONT; ctx.textAlign = "right";
  ctx.fillText("الإجمالي", RIGHT - 16, ty + 6);
  ctx.fillText(money(data.total), COL.total, ty + 6);

  // الفوتر
  ctx.textAlign = "center";
  ctx.fillStyle = MUTED; ctx.font = "22px " + FONT;
  ctx.fillText("شكراً لتعاملك معنا", W / 2, H - 46);
  ctx.fillStyle = "#8b968f"; ctx.font = "18px " + FONT;
  ctx.fillText("اتعملت بأداة وصلة", W / 2, H - 18);

  return canvas;
}

/* ---------- تجهيز الصفحة ---------- */

const now = new Date();
$("invDate").value = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
$("invNumber").value = String(now.getFullYear()).slice(2) + pad2(now.getMonth() + 1) + pad2(now.getDate());
addRow();
$("invAdd").onclick = () => addRow();
$("invShip").addEventListener("input", updateTotal);

$("invDownload").onclick = async () => {
  const store = $("invStore").value.trim();
  const items = readItems().filter(it => it.name && it.qty > 0 && it.price >= 0);
  if (!store) return say("invMsg", "اكتب اسم المتجر أو اسمك الأول.");
  if (!items.length) return say("invMsg", "ضيف منتج واحد على الأقل بالاسم والكمية والسعر.");
  say("invMsg", "");

  // نستنى الخطوط تتحمل عشان القياس يبقى مضبوط
  try { await document.fonts.ready; } catch (e) { /* مش مشكلة */ }

  const sub = round2(items.reduce((s, it) => s + it.qty * it.price, 0));
  const ship = shipping();
  const dateVal = $("invDate").value;
  const dateText = dateVal
    ? dateVal.split("-").reverse().join("/")
    : pad2(now.getDate()) + "/" + pad2(now.getMonth() + 1) + "/" + now.getFullYear();

  const canvas = drawInvoice({
    store,
    number: $("invNumber").value.trim() || "1",
    date: dateText,
    customer: $("invCustomer").value.trim(),
    items,
    subtotal: sub,
    shipping: ship,
    total: round2(sub + ship)
  });

  downloadCanvas(canvas, "wasla-invoice-" + (($("invNumber").value.trim() || "1")) + ".png");
  say("invMsg", "الفاتورة اتحملت صورة PNG.", true);
};

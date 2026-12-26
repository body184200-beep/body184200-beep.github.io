"use strict";
/* ============================================================
   وصلة | common.js — الحاجات المشتركة بين كل الصفحات
   الملف ده بيتحمّل في الهيدر، عشان الوضع الليلي يشتغل
   قبل ما الصفحة ترسم (من غير وميض أبيض)
   ============================================================ */

/* ===== 1) الوضع الليلي ===== */
const THEME_KEY = "wasla-theme";
const root = document.documentElement;
let savedTheme = null;
try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { /* المتصفح مانع التخزين */ }
const systemDark = !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
  const btn = document.getElementById("themeToggle");
  if (!btn) return; // الزرار لسه ما اترسمش، وهنظبطه في initCommon
  const dark = theme === "dark";
  const label = dark ? "شغّل الوضع النهاري" : "شغّل الوضع الليلي";
  btn.setAttribute("aria-pressed", dark ? "true" : "false");
  btn.setAttribute("aria-label", label);
  btn.title = label;
}
applyTheme(savedTheme === "dark" || savedTheme === "light"
  ? savedTheme
  : (systemDark ? "dark" : "light"));

/* ===== 2) اللينكات القديمة (#whatsapp-link وأخواتها) تتحول لصفحتها ===== */
const HASH_PAGES = {
  "#whatsapp-link": "whatsapp-link.html",
  "#qr-code": "qr-code.html",
  "#size-calculator": "size-calculator.html",
  "#image-compressor": "image-compressor.html",
  "#discount-calculator": "discount-calculator.html",
  "#caption-generator": "caption-generator.html",
  "#profit-calculator": "profit-calculator.html",
  "#invoice-generator": "invoice-generator.html",
  "#whatsapp-messages": "whatsapp-messages.html"
};
function redirectOldHash() {
  const hash = location.hash.toLowerCase();
  const target = HASH_PAGES[hash];
  if (!target) return;
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (here === target) return; // إحنا في الصفحة الصح
  location.replace(target + hash);
}
redirectOldHash();
addEventListener("hashchange", redirectOldHash); // لو اللينك القديم اتفتح والصفحة شغالة

/* ===== 3) أدوات صغيرة بتستخدمها كل الأدوات ===== */
const $ = id => document.getElementById(id);

// رسالة تحت الفورم
const say = (id, text, ok) => {
  const el = $(id);
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("ok", !!ok);
};

// إظهار/إخفاء عنصر
const show = (id, on) => {
  const el = $(id);
  if (el) el.classList.toggle("hidden", !on);
};

// تحويل الأرقام العربي والفارسي لإنجليزي
const toEnglish = s => s.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x0660)
                        .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x06F0)
                        .replace(/٫/g, ".");

// قراءة رقم من خانة (NaN لو فاضية أو غلط)
const num = id => {
  const v = toEnglish($(id).value).trim();
  return /^\d+(\.\d+)?$/.test(v) ? Number(v) : NaN;
};

// رقم بفاصلة عشرية، وبحد أقصى قرشين
const money = n => (Math.round((n + Number.EPSILON) * 100) / 100).toLocaleString("en-US");

/* ===== 4) نسخ وتحميل و QR ===== */
async function copyText(text, button) {
  let done = false;
  try { await navigator.clipboard.writeText(text); done = true; }
  catch (e) { // طريقة احتياطية
    const t = document.createElement("textarea");
    t.value = text; document.body.appendChild(t); t.select();
    done = document.execCommand("copy"); t.remove();
  }
  const old = button.dataset.label || (button.dataset.label = button.textContent);
  button.textContent = done ? "اتنسخ ✓" : "النسخ فشل، انسخ يدوي";
  setTimeout(() => { button.textContent = old; }, 1500);
  return done;
}

// يرسم QR بهامش أبيض على canvas، ويرجع false لو النص أطول من اللازم
function drawQR(canvas, text, color) {
  if (typeof QRCode === "undefined") return false;
  for (const level of [QRCode.CorrectLevel.M, QRCode.CorrectLevel.L]) {
    try {
      const box = document.createElement("div");
      new QRCode(box, { text, width: 960, height: 960, colorDark: color, colorLight: "#ffffff", correctLevel: level });
      const src = box.querySelector("canvas");
      canvas.width = canvas.height = 1120; // 80 بكسل هامش من كل ناحية
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1120, 1120);
      ctx.drawImage(src, 80, 80);
      return true;
    } catch (e) { /* جرّب مستوى تصحيح أقل */ }
  }
  return false;
}

const qrError = () => typeof QRCode === "undefined"
  ? "مكتبة الـ QR ما حملتش، اتأكد من النت وحدّث الصفحة."
  : "النص طويل أوي على الـ QR، قصّره شوية.";

function downloadCanvas(canvas, name) {
  canvas.toBlob(blob => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }, "image/png");
}

/* ===== 5) تجهيز الهيدر والفوتر بعد ما الصفحة تحمّل ===== */
function initCommon() {
  applyTheme(root.getAttribute("data-theme") || "light");

  const btn = $("themeToggle");
  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* مفيش تخزين */ }
    });
  }

  const year = $("year");
  if (year) year.textContent = new Date().getFullYear();

  // اللينك النشط في القائمة
  const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll("header nav a").forEach(a => {
    if ((a.getAttribute("href") || "").toLowerCase() === here) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initCommon);
else initCommon();

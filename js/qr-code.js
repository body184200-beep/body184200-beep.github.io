/* ===== صفحة QR كود ===== */
"use strict";

let qrReady = false;

// يتأكد إن اللون غامق كفاية على الأبيض
function isDark(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const c = parseInt(hex.substr(i, 2), 16) / 255;
    return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
  });
  return 1.05 / (.2126 * r + .7152 * g + .0722 * b + .05) >= 4;
}

function updateQR() {
  const text = $("qrText").value.trim(), color = $("qrColor").value;
  let error = "";
  if (text && !isDark(color)) error = "اللون فاتح ومش هيتقري، اختار لون أغمق.";
  qrReady = !!text && !error && drawQR($("qrCanvas"), text, color);
  if (text && !error && !qrReady) error = qrError();
  show("qrCanvas", qrReady);
  say("qrMsg", error);
}

$("qrText").oninput = $("qrColor").oninput = updateQR;

$("qrDownload").onclick = () => {
  if (qrReady) return downloadCanvas($("qrCanvas"), "wasla-qr.png");
  if (!$("qrText").value.trim()) say("qrMsg", "اكتب لينك أو نص الأول.");
};

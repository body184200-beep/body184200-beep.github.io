/* ===== صفحة ضغط الصور ===== */
"use strict";

let image = null, original = null, blobUrl = "", job = 0, loadJob = 0;
const formatSize = b => b < 1048576 ? (b / 1024).toFixed(1) + " كيلوبايت" : (b / 1048576).toFixed(2) + " ميجابايت";

function compress() {
  if (!image) return;
  const current = ++job;
  show("imgResult", false);
  // نحدد أكبر بُعد بـ 4096 عشان الموبايل ميقعش
  const scale = Math.min(1, 4096 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  canvas.toBlob(blob => {
    if (current !== job) return; // في طلب أحدث
    if (!blob) return say("imgMsg", "معرفناش نضغط الصورة دي، جرب صورة أصغر.");
    URL.revokeObjectURL(blobUrl);
    blobUrl = URL.createObjectURL(blob);
    $("sizeBefore").textContent = formatSize(original.size);
    $("sizeAfter").textContent = formatSize(blob.size);
    $("imgPreview").src = $("imgDownload").href = blobUrl;
    $("imgDownload").download = original.name.replace(/\.[^.]+$/, "") + "-wasla.jpg";
    const bigger = blob.size >= original.size;
    say("imgMsg", bigger ? "الناتج مش أصغر من الأصل، قلل الجودة أو استخدم صورتك الأصلية."
                         : "وفرت " + Math.round((1 - blob.size / original.size) * 100) + "% من الحجم.", !bigger);
    show("imgResult", true);
  }, "image/jpeg", $("imgQuality").value / 100);
}

$("imgFile").onchange = e => {
  const file = e.target.files[0], current = ++loadJob;
  image = null; job++; show("imgResult", false); say("imgMsg", "");
  if (!file) return say("imgMsg", "اختار صورة الأول.");
  if (!file.type.startsWith("image/")) return say("imgMsg", "الملف ده مش صورة.");
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); if (current !== loadJob) return; image = img; original = file; compress(); };
  img.onerror = () => { URL.revokeObjectURL(url); if (current === loadJob) say("imgMsg", "الصيغة دي المتصفح مش بيقراها، جرب JPG أو PNG."); };
  img.src = url;
};

$("imgQuality").oninput = e => { $("qualityValue").textContent = e.target.value; compress(); };

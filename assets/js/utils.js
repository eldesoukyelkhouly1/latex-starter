'use strict';

/* ==========================================================================
   مولّد قوالب لاتك — LaTeX Starter
   --------------------------------------------------------------------------
   هذا الجزء: الدوال المساعدة العامة (utils) — نقية بلا حالة ولا اعتماد
   على بقية الأجزاء، وتعمل في المتصفح وفي Node للاختبارات على حد سواء.
   كل شيء داخل IIFE حتى لا تتسرب الأسماء إلى النطاق العام؛
   يُعرَّف كائن واحد فقط: window.LX في المتصفح، وmodule.exports في Node.
   ========================================================================== */

(() => {

/* ---------- HTML ---------- */

/**
 * يحول نصاً عشوائياً إلى نص آمن يمكن إدراجه داخل HTML.
 * يستبدل الرموز الخاصة بعناصر HTML قبل تعويض DOM، ولا يزيل النص الأصلي.
 * @param {*} s النص أو القيمة المراد تحويلها إلى سلسلة آمنة.
 * @returns {string} تمثيل HTML النصي بعد ترميز الرموز الخاصة.
 */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ---------- نصوص ---------- */

/**
 * يحول اسماً إلى مقطع مسار لاتيني بسيط يمكن استخدامه في مجلدات المشروع.
 * يحذف الفراغات والأحرف غير المقبولة ويزيل الشرطات الزائدة من الطرفين.
 * @param {string} name الاسم الذي يمكن إدخاله من المستخدم.
 * @returns {string} مقطع آمن للاستخدام في اسم مجلد، أو `latex-project` كخيار افتراضي.
 */
function slugify(name) {
  return (
    name
      .trim()
      .replace(/[^A-Za-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'latex-project'
  );
}

/**
 * ينظف اسم ملف ويزيل الامتداد والرموز غير المقبولة على أنظمة الملفات.
 * الاسم الناتج لا يحتوي امتداداً؛ تستخدم الدالة مع لاحقة `.tex` عند التنزيل.
 * @param {string} name اسم الملف الذي كتبه المستخدم.
 * @returns {string} اسم ملف آمن لا ينتهي بنقاط أو لاحقة `.tex`، أو `main` افتراضياً.
 */
function sanitizeFileName(name) {
  let s = String(name).trim().replace(/[\\/:*?"<>|\s]/g, '_');
  s = s.replace(/\.+$/, '').replace(/(?:\.tex)+$/i, '');
  return s || 'main';
}

/* ---------- المتصفح (تنزيل وحافظة) ---------- */

/**
 * يبدأ تنزيل blob محلياً داخل المتصفح دون إرسال أي ملف إلى خادم.
 * ينشئ رابطاً مؤقتاً، يضغطه على DOM لتشغيل مربع التنزيل، ثم ينظف الرابط والعنصر.
 * @param {Blob} blob محتوى الملف الثنائي المراد تنزيله.
 * @param {string} name اسم الملف الذي يقترحه المتصفح للمستخدم.
 * @returns {void}
 */
function saveBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * يحاول نسخ نص إلى حافظة النظام باستخدام Clipboard API.
 * عند رفض الصلاحية أو عدم توفر API يستخدم textarea مؤقتاً وخيار النسخ القديم كبديل.
 * @param {string} text النص الكامل المراد نسخه.
 * @returns {Promise<boolean>} قيمة منطقية تدل على نجاح عملية النسخ.
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  }
}

/* ---------- التصدير: وحدة في Node، وكائن عام LX في المتصفح ---------- */

const LX = { escapeHtml, slugify, sanitizeFileName, saveBlob, copyToClipboard };

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LX;
} else {
  (typeof window !== 'undefined' ? window : globalThis).LX = LX;
}

})();

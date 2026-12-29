
/* === v2.27.0: عرض كل حقول التاريخ بأرقام إنجليزية YYYY/MM/DD مهما كانت لغة الهاتف === */
// منتقي التاريخ نفسه يظل منتقي النظام؛ نغيّر فقط النص الظاهر داخل الحقل.
function paintDateInput(el) {
  const text = el.value ? el.value.replace(/-/g, '/') : 'YYYY/MM/DD';
  const color = getComputedStyle(el).color;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="24"><text x="70" y="17" text-anchor="middle" direction="ltr" font-family="Roboto,Arial,sans-serif" font-size="16" font-weight="700" fill="' + color + '" fill-opacity="' + (el.value ? 1 : 0.65) + '">' + text + '</text></svg>';
  el.style.setProperty('background-image', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', 'important');
  el.style.setProperty('background-repeat', 'no-repeat', 'important');
  el.style.setProperty('background-position', 'center', 'important');
  el.style.setProperty('background-size', '140px 24px', 'important');
}

function setupDateInput(el) {
  if (el.dataset.enDate) return;
  el.dataset.enDate = '1';
  const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  // الكود يغيّر القيمة أحياناً (اليوم / أمس) دون حدث، فنعيد الرسم عند الإسناد.
  Object.defineProperty(el, 'value', { configurable: true, get() { return native.get.call(this); }, set(v) { native.set.call(this, v); paintDateInput(this); } });
  el.addEventListener('input', () => paintDateInput(el));
  el.addEventListener('change', () => paintDateInput(el));
  paintDateInput(el);
}

if (typeof document !== 'undefined' && typeof MutationObserver === 'function' && document.documentElement) {
  const scan = () => document.querySelectorAll('input[type="date"]').forEach(setupDateInput);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
}

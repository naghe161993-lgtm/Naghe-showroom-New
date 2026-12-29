
/* === v2.27.0: عرض كل حقول التاريخ بأرقام إنجليزية YYYY/MM/DD مهما كانت لغة الهاتف === */
// منتقي التاريخ نفسه يظل منتقي النظام؛ نغيّر فقط النص الظاهر داخل الحقل.
function paintDateInput(el, force) {
  if (!el || el.tagName !== 'INPUT') return;
  const text = el.value ? el.value.replace(/-/g, '/') : 'YYYY/MM/DD';
  const color = typeof getComputedStyle === 'function' ? getComputedStyle(el).color : '#000';
  const filled = el.value ? '1' : '0.65';
  const sig = text + '|' + color + '|' + filled;
  if (!force && el.dataset && el.dataset.enDateSig === sig) return;
  if (el.dataset) el.dataset.enDateSig = sig;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="24">' +
    '<text x="70" y="17" text-anchor="middle" direction="ltr" font-family="Roboto,Arial,sans-serif" font-size="16" font-weight="700" fill="' +
    color +
    '" fill-opacity="' +
    filled +
    '">' +
    text +
    '</text></svg>';
  el.style.setProperty('background-image', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', 'important');
  el.style.setProperty('background-repeat', 'no-repeat', 'important');
  el.style.setProperty('background-position', 'center', 'important');
  el.style.setProperty('background-size', '140px 24px', 'important');
}

function setupDateInput(el) {
  if (!el || el.dataset.enDate) return;
  el.dataset.enDate = '1';
  const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  // الكود يغيّر القيمة أحياناً (اليوم / أمس) دون حدث، فنعيد الرسم عند الإسناد.
  if (native && native.get && native.set) {
    Object.defineProperty(el, 'value', {
      configurable: true,
      get() {
        return native.get.call(this);
      },
      set(v) {
        native.set.call(this, v);
        paintDateInput(this, false);
      }
    });
  }
  el.addEventListener('input', () => paintDateInput(el, false));
  el.addEventListener('change', () => paintDateInput(el, false));
  paintDateInput(el, true);
}

function scanDateInputsIn(node) {
  if (!node || node.nodeType !== 1) return;
  if (node.matches && node.matches('input[type="date"]')) setupDateInput(node);
  if (node.querySelectorAll) node.querySelectorAll('input[type="date"]').forEach(setupDateInput);
}

function repaintAllDateInputs() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('input[type="date"]').forEach(el => {
    setupDateInput(el);
    paintDateInput(el, true);
  });
}

if (typeof document !== 'undefined' && typeof MutationObserver === 'function' && document.documentElement) {
  // نراقب العقد المضافة فقط بدلاً من مسح كامل الصفحة مع كل تغيير DOM.
  new MutationObserver(records => {
    for (const rec of records) {
      if (rec.type === 'childList') {
        for (const node of rec.addedNodes) scanDateInputsIn(node);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  // عند تغيير الثيم أو الوضع الليلي نعيد رسم ألوان النصوص داخل حقول التاريخ فوراً.
  new MutationObserver(() => repaintAllDateInputs()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class']
  });
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('nageh-theme-change', () => repaintAllDateInputs());
  }
  scanDateInputsIn(document.documentElement);
}

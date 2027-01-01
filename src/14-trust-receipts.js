
/* === إيصالات الأمانة والكمبيالات والشيكات المرتبطة بالعقود والزبائن === */
const TRUST_RECEIPT_TYPES = ['إيصال أمانة', 'كمبيالة', 'شيك'];
const TRUST_RECEIPT_STATUSES = [
  { id: 'kept', label: 'محفوظ بالمعرض', cls: 'gold' },
  { id: 'delivered', label: 'مُسلّم للعميل', cls: 'green' },
  { id: 'legal', label: 'تحت الإجراء', cls: 'red' },
  { id: 'cancelled', label: 'لاغي / مرتد', cls: 'mut' }
];
let trustReceiptFilter = 'all';
let activeTrustReceiptDocs = [];
let activeTrustReceiptPhotoId = '';

function ensureTrustReceipts() {
  if (!Array.isArray(db.trustReceipts)) db.trustReceipts = [];
  return db.trustReceipts;
}


function snapshotTrustReceiptState() {
  return {
    receipts: structuredClone(ensureTrustReceipts()),
    logs: structuredClone(Array.isArray(db.logs) ? db.logs : [])
  };
}
function restoreTrustReceiptState(snapshot) {
  db.trustReceipts = snapshot.receipts;
  db.logs = snapshot.logs;
}

function trustStatusMeta(id) {
  return TRUST_RECEIPT_STATUSES.find(s => s.id === id) || TRUST_RECEIPT_STATUSES[0];
}

function trustReceiptStats(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const res = {
    total: list.length,
    keptCount: 0,
    keptAmount: 0,
    deliveredCount: 0,
    deliveredAmount: 0,
    legalCount: 0,
    legalAmount: 0,
    cancelledCount: 0
  };
  for (const x of list) {
    const amt = N(x.amount);
    if (x.status === 'delivered') {
      res.deliveredCount++;
      res.deliveredAmount = r(res.deliveredAmount + amt);
    } else if (x.status === 'legal') {
      res.legalCount++;
      res.legalAmount = r(res.legalAmount + amt);
    } else if (x.status === 'cancelled') {
      res.cancelledCount++;
    } else {
      res.keptCount++;
      res.keptAmount = r(res.keptAmount + amt);
    }
  }
  return res;
}

function contractTrustReceipts(contractId) {
  return ensureTrustReceipts().filter(x => String(x.contractId || '') === String(contractId));
}

function paidContractsWithKeptReceipts() {
  const keptByContract = new Set(
    ensureTrustReceipts()
      .filter(x => x.contractId && (x.status || 'kept') === 'kept')
      .map(x => String(x.contractId))
  );
  return (db.contracts || []).filter(c => keptByContract.has(String(c.id)) && remain(c) <= 0);
}

function trustReceiptContractInline(c) {
  const list = contractTrustReceipts(c.id);
  const kept = list.filter(x => (x.status || 'kept') === 'kept');
  const paidAndPending = remain(c) <= 0 && kept.length > 0;
  return `<div class="card" style="margin-top:10px">
    <div class="row between">
      <div>
        <b>إيصالات الأمانة والكمبيالات (${fmt(list.length)})</b>
        <div class="small mut">${kept.length ? `محفوظ بالمعرض: ${fmt(kept.length)} بقيمة ${fmt(sum(kept.map(x => x.amount)))} ${esc(S().currency)}` : 'لا توجد إيصالات محفوظة حالياً'}</div>
      </div>
      ${ib('plus', `trustReceiptForm('','${esc(c.id)}')`, 'إضافة إيصال أمانة')}
    </div>
    ${paidAndPending ? `<div class="tile" style="margin-top:8px;border-right:4px solid var(--gold,#C59B27)"><b class="small">تنبيه: هذا العقد مسدد بالكامل وما زالت توجد إيصالات محفوظة تحتاج تسليماً للعميل.</b></div>` : ''}
    ${list.length ? `<div style="display:grid;gap:6px;margin-top:8px">${list.map(x => {
      const st = trustStatusMeta(x.status);
      return `<div class="row between" style="padding:7px 10px;border:1px solid var(--line);border-radius:10px;font-size:12.5px">
        <div class="grow">
          <b>${esc(x.type || 'إيصال أمانة')}${x.serial ? ' #' + esc(x.serial) : ''}</b>
          <div class="small mut"><span class="num-ltr">${fmt(x.amount)} ${esc(S().currency)}</span> • ${dateStr(x.date || '')}${Array.isArray(x.docs) && x.docs.length ? ` • ${fmt(x.docs.length)} صورة` : ''}</div>
        </div>
        <div class="row" style="gap:6px">
          <span class="chip ${st.id === 'delivered' ? 'on' : ''}" style="padding:3px 8px;font-size:11px;cursor:default">${st.label}</span>
          ${ib('edit', `trustReceiptForm('${esc(x.id)}')`, 'تعديل')}
        </div>
      </div>`;
    }).join('')}</div>` : ''}
  </div>`;
}

function trustReceiptsPage() {
  const all = ensureTrustReceipts();
  const st = trustReceiptStats(all);
  const q = globalSearchNorm(query || '');
  const filtered = all.filter(x => {
    if (trustReceiptFilter !== 'all' && (x.status || 'kept') !== trustReceiptFilter) return false;
    if (!q) return true;
    return globalSearchNorm([x.serial, x.customerName, x.guarantorName, x.type, x.notes].join(' ')).includes(q);
  });
  const pendingReturn = paidContractsWithKeptReceipts();
  const filterChip = (id, label) =>
    `<button type="button" class="chip ${trustReceiptFilter === id ? 'on' : ''}" onclick="trustReceiptFilter='${id}';render()">${label}</button>`;
  const body = `
    <div class="grid2">
      ${stat('محفوظ بالمعرض', fmt(st.keptCount) + ' • ' + fmt(st.keptAmount) + ' ' + esc(S().currency), 'blue')}
      ${stat('مُسلّم للعميل', fmt(st.deliveredCount), 'green')}
    </div>
    ${st.legalCount ? `<div class="tile" style="margin:8px 0;border-right:4px solid var(--red,#DC2626)"><b class="red">تحت الإجراء القانوني: ${fmt(st.legalCount)} بقيمة ${fmt(st.legalAmount)} ${esc(S().currency)}</b></div>` : ''}
    ${pendingReturn.length ? `<div class="tile" style="margin:8px 0;border-right:4px solid var(--gold,#C59B27)"><b>تنبيه تسليم:</b> يوجد ${fmt(pendingReturn.length)} عقد مسدد بالكامل وما زالت إيصالاته محفوظة بالمعرض.</div>` : ''}
    <input class="search" value="${esc(query)}" placeholder="بحث باسم العميل أو الضامن أو رقم الإيصال" oninput="query=this.value;render()">
    <div class="chips" style="margin-bottom:10px">
      ${filterChip('all', `الكل (${fmt(st.total)})`)}
      ${filterChip('kept', `محفوظ (${fmt(st.keptCount)})`)}
      ${filterChip('delivered', `مُسلّم (${fmt(st.deliveredCount)})`)}
      ${filterChip('legal', `تحت الإجراء (${fmt(st.legalCount)})`)}
      ${filterChip('cancelled', `لاغي (${fmt(st.cancelledCount)})`)}
    </div>
    ${filtered.length ? filtered.map(x => {
      const sm = trustStatusMeta(x.status);
      return `<article class="card" style="margin-bottom:10px">
        <div class="row between">
          <div class="grow">
            <b>${esc(x.type || 'إيصال أمانة')}${x.serial ? ' #' + esc(x.serial) : ''}</b>
            <div class="small mut">${esc(x.customerName || 'غير محدد')}${x.guarantorName ? ' • الضامن: ' + esc(x.guarantorName) : ''}</div>
          </div>
          <div style="text-align:left">
            <b class="num-ltr blue">${fmt(x.amount)} ${esc(S().currency)}</b>
            <div class="small ${sm.cls}">${sm.label}</div>
          </div>
        </div>
        <div class="small mut" style="margin-top:6px">
          تحرير: <span class="num-ltr">${dateStr(x.date || '—')}</span>
          ${x.dueDate ? ` • استحقاق: <span class="num-ltr">${dateStr(x.dueDate)}</span>` : ''}
          ${x.deliveredAt ? ` • سُلّم في: <span class="num-ltr">${dateStr(x.deliveredAt)}</span>` : ''}
        </div>
        ${x.notes ? `<div class="small" style="margin-top:4px">${esc(x.notes)}</div>` : ''}
        <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
          ${(x.status || 'kept') === 'kept' ? btn('تسليم للعميل', `setTrustReceiptStatus('${esc(x.id)}','delivered')`, 'soft small') : ''}
          ${(x.status || 'kept') === 'delivered' ? btn('إرجاع لمحفوظ', `setTrustReceiptStatus('${esc(x.id)}','kept')`, 'out small') : ''}
          ${(x.status || 'kept') === 'kept' ? btn('تحت الإجراء', `setTrustReceiptStatus('${esc(x.id)}','legal')`, 'out small') : ''}
          ${btn(Array.isArray(x.docs) && x.docs.length ? `الصور (${fmt(x.docs.length)})` : 'إرفاق صورة', `openTrustReceiptPhotos('${esc(x.id)}')`, 'soft small')}
          ${btn('طباعة / مخالصة', `printTrustReceiptHandover('${esc(x.id)}')`, 'out small')}
          ${ib('edit', `trustReceiptForm('${esc(x.id)}')`, 'تعديل')}
          ${ib('trash', `confirmDeleteTrustReceipt('${esc(x.id)}')`, 'حذف')}
        </div>
      </article>`;
    }).join('') : `<div class="card center mut">لا توجد إيصالات أمانة مطابقة للعرض الحالي.</div>`}
  `;
  page(header('إيصالات الأمانة والكمبيالات', ib('plus', "trustReceiptForm()", 'إضافة إيصال'), "backPage()"), body);
}

function trustReceiptForm(id = '', presetContractId = '') {
  const existing = id ? ensureTrustReceipts().find(x => String(x.id) === String(id)) : null;
  activeTrustReceiptPhotoId = existing?.id || '';
  activeTrustReceiptDocs = Array.isArray(existing?.docs) ? [...existing.docs] : [];
  const contractId = existing?.contractId || presetContractId || '';
  const linkedCon = contractId ? con(contractId) : null;
  const customerName = existing?.customerName || (linkedCon ? customer(linkedCon).name : '') || '';
  const guarantorName = existing?.guarantorName || (linkedCon ? guar(linkedCon).name : '') || '';
  const contracts = (db.contracts || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  openSheet(
    existing ? 'تعديل مستند أمانة' : 'إضافة إيصال أمانة / كمبيالة',
    `<label class="field"><span>النوع</span><select id="trType">${TRUST_RECEIPT_TYPES.map(t => `<option value="${t}" ${(existing?.type || 'إيصال أمانة') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
     <label class="field"><span>ربط بعقد (اختياري)</span><select id="trContract" onchange="trustReceiptContractChanged()">
       <option value="">بدون ربط بعقد</option>
       ${contracts.map(c => `<option value="${esc(c.id)}" ${String(c.id) === String(contractId) ? 'selected' : ''}>${esc(customer(c).name || 'زبون')} — ${esc(c.item || '')} (${fmt(c.total)})</option>`).join('')}
     </select></label>
     ${field('trCustomer', 'اسم العميل / المحرّر', customerName, 'text', 'اسم العميل / المحرّر')}
     ${field('trGuarantor', 'اسم الضامن / الكفيل (اختياري)', guarantorName, 'text', 'اسم الضامن (اختياري)')}
     <div class="grid2">
       ${field('trSerial', 'رقم الإيصال / التسلسل', existing?.serial || '', 'text', 'رقم المستند')}
       ${field('trAmount', 'المبلغ', existing?.amount ?? (linkedCon ? remain(linkedCon) : ''), 'number', 'المبلغ')}
     </div>
     <div class="grid2">
       ${field('trDate', '', existing?.date || today(), 'date', 'تاريخ التحرير')}
       ${field('trDue', '', existing?.dueDate || '', 'date', 'تاريخ الاستحقاق (اختياري)')}
     </div>
     <label class="field"><span>الحالة</span><select id="trStatus">${TRUST_RECEIPT_STATUSES.map(s => `<option value="${s.id}" ${(existing?.status || 'kept') === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
     ${field('trNotes', 'ملاحظات إضافية', existing?.notes || '', 'textarea', 'ملاحظات')}
     ${typeof photoSection === 'function' ? photoSection('صور الإيصال / الكمبيالة / الشيك', activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto') : ''}
     ${btn(existing ? 'حفظ التعديلات' : 'حفظ المستند', `saveTrustReceipt('${esc(existing?.id || '')}')`, 'full')}`
  );
  if (typeof hydrateMedia === 'function') hydrateMedia(document.getElementById('modal'));
}

function addTrustReceiptPhoto() {
  if (typeof pickImage !== 'function') return toast('إرفاق الصور غير متاح حالياً', true);
  pickImage(mediaId => {
    const prevDocs = activeTrustReceiptDocs.slice();
    activeTrustReceiptDocs.push(mediaId);
    if (activeTrustReceiptPhotoId) {
      const target = ensureTrustReceipts().find(x => String(x.id) === String(activeTrustReceiptPhotoId));
      if (target) {
        const oldTargetDocs = (target.docs || []).slice();
        target.docs = activeTrustReceiptDocs.slice();
        if (!save()) {
          target.docs = oldTargetDocs;
          activeTrustReceiptDocs = prevDocs;
          return;
        }
      }
    }
    if (typeof refreshPhotoGrid === 'function') refreshPhotoGrid(activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto');
  });
}

function delTrustReceiptPhoto(mediaId) {
  const prevDocs = activeTrustReceiptDocs.slice();
  const next = prevDocs.filter(x => String(x) !== String(mediaId));
  activeTrustReceiptDocs = next;
  if (activeTrustReceiptPhotoId) {
    const target = ensureTrustReceipts().find(x => String(x.id) === String(activeTrustReceiptPhotoId));
    if (target) {
      const oldTargetDocs = (target.docs || []).slice();
      target.docs = activeTrustReceiptDocs.slice();
      if (!save()) {
        target.docs = oldTargetDocs;
        activeTrustReceiptDocs = prevDocs;
        return;
      }
    }
  }
  if (typeof mediaDel === 'function') { try { mediaDel(mediaId); } catch (_) {} }
  if (typeof refreshPhotoGrid === 'function') refreshPhotoGrid(activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto');
  toast('تم حذف الصورة');
}

function openTrustReceiptPhotos(id) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  activeTrustReceiptPhotoId = x.id;
  activeTrustReceiptDocs = Array.isArray(x.docs) ? [...x.docs] : [];
  const title = `صور ${x.type || 'مستند أمانة'}${x.serial ? ' #' + x.serial : ''}`;
  openSheet(title, `<div class="small mut" style="margin-bottom:8px">${esc(x.customerName || '')} — <span class="num-ltr">${fmt(x.amount)} ${esc(S().currency)}</span></div>${typeof photoSection === 'function' ? photoSection('المرفقات المصوّرة', activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto') : ''}<div style="margin-top:10px">${btn('إغلاق', 'closeSheet();render()', 'out full')}</div>`);
  if (typeof hydrateMedia === 'function') hydrateMedia(document.getElementById('modal'));
}

function trustReceiptContractChanged() {
  const c = con(V('trContract'));
  if (!c) return;
  const cu = document.getElementById('trCustomer');
  const gu = document.getElementById('trGuarantor');
  const am = document.getElementById('trAmount');
  if (cu && !cu.value.trim()) cu.value = customer(c).name || '';
  if (gu && !gu.value.trim()) gu.value = guar(c).name || '';
  if (am && !am.value.trim()) am.value = remain(c) > 0 ? remain(c) : c.total;
}

function saveTrustReceipt(id = '') {
  const customerName = V('trCustomer').trim();
  const amount = r(N(V('trAmount')));
  if (!customerName) return toast('أدخل اسم العميل أو المحرّر', true);
  if (amount <= 0) return toast('أدخل مبلغاً صحيحاً أكبر من صفر', true);
  const contractId = V('trContract') || '';
  const linkedCon = contractId ? con(contractId) : null;
  const list = ensureTrustReceipts();
  const rollback = snapshotTrustReceiptState();
  const old = id ? list.find(x => String(x.id) === String(id)) : null;
  const status = V('trStatus') || 'kept';
  const entry = {
    id: old?.id || uid(),
    contractId,
    customerId: linkedCon?.customer || old?.customerId || '',
    customerName,
    guarantorName: V('trGuarantor').trim(),
    type: V('trType') || 'إيصال أمانة',
    serial: V('trSerial').trim(),
    amount,
    date: V('trDate') || today(),
    dueDate: V('trDue') || '',
    status,
    deliveredAt: status === 'delivered' ? old?.deliveredAt || today() : '',
    notes: V('trNotes').trim(),
    docs: Array.isArray(activeTrustReceiptDocs) ? activeTrustReceiptDocs.slice() : (Array.isArray(old?.docs) ? old.docs.slice() : []),
    createdAt: old?.createdAt || new Date().toISOString()
  };
  if (old) Object.assign(old, entry);
  else list.unshift(entry);
  if (!logSavedTrustReceipt(old ? 'تعديل إيصال أمانة' : 'إضافة إيصال أمانة', `${entry.type} — ${entry.customerName}`, entry.amount, rollback)) return;
  activeTrustReceiptDocs = [];
  activeTrustReceiptPhotoId = '';
  closeSheet();
  render();
  toast(old ? 'تم تحديث المستند' : 'تم حفظ المستند');
}

function logSavedTrustReceipt(title, detail, amount, rollback) {
  if (log(title, detail, amount, 'المستندات')) return true;
  restoreTrustReceiptState(rollback);
  toast('تعذر حفظ إيصال الأمانة؛ أُعيدت البيانات إلى حالتها السابقة. حرر مساحة التخزين ثم أعد المحاولة.', true);
  return false;
}

function setTrustReceiptStatus(id, nextStatus) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  if (!TRUST_RECEIPT_STATUSES.some(s => s.id === nextStatus)) return;
  const rollback = snapshotTrustReceiptState();
  x.status = nextStatus;
  x.deliveredAt = nextStatus === 'delivered' ? today() : '';
  if (!logSavedTrustReceipt('تحديث حالة إيصال أمانة', `${x.customerName} ← ${trustStatusMeta(nextStatus).label}`, x.amount, rollback)) return;
  render();
  toast('تم تحديث الحالة إلى: ' + trustStatusMeta(nextStatus).label);
}

function confirmDeleteTrustReceipt(id) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  confirmBox(`حذف ${esc(x.type)} الخاص بـ ${esc(x.customerName)} (${fmt(x.amount)})؟`, `deleteTrustReceipt('${esc(id)}')`);
}

function deleteTrustReceipt(id) {
  const list = ensureTrustReceipts();
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx < 0) return;
  const rollback = snapshotTrustReceiptState();
  const [removed] = list.splice(idx, 1);
  if (!logSavedTrustReceipt('حذف إيصال أمانة', `${removed.type} — ${removed.customerName}`, removed.amount, rollback)) return;
  if (typeof mediaDel === 'function' && Array.isArray(removed.docs)) {
    removed.docs.forEach(mid => { try { mediaDel(mid); } catch (_) {} });
  }
  closeSheet();
  render();
  toast('تم حذف المستند');
}

function printSheetPaper(title) {
  const el = document.querySelector('#modal .paper');
  if (!el) return toast('لا يوجد مستند للطباعة', true);
  if (typeof isApk === 'function' && isApk() && typeof printHtmlNative === 'function') {
    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Cairo,Arial,sans-serif;direction:rtl;margin:12px;color:#000}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px;text-align:right}</style></head><body>${el.outerHTML}</body></html>`;
    printHtmlNative(html, title || 'مستند معرض الناجح').then(ok => {
      if (!ok) window.print();
    });
    return;
  }
  window.print();
}

function printTrustReceiptHandover(id) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  const sm = trustStatusMeta(x.status);
  const title = x.status === 'delivered' ? 'إقرار تسليم واستلام مستند أمانة' : 'بيان حفظ مستند أمانة';
  const html = `<div class="paper" dir="rtl" style="padding:18px;background:#fff;color:#000">
    ${docTop(title, x.serial || '', x.deliveredAt || x.date || today())}
    <table class="tbl" style="width:100%;margin-top:12px">
      <tr><th>نوع المستند</th><td>${esc(x.type)}</td><th>الرقم / التسلسل</th><td>${esc(x.serial || '—')}</td></tr>
      <tr><th>اسم العميل / المحرّر</th><td>${esc(x.customerName)}</td><th>اسم الضامن</th><td>${esc(x.guarantorName || '—')}</td></tr>
      <tr><th>المبلغ</th><td><b>${fmt(x.amount)} ${esc(S().currency)}</b></td><th>الحالة</th><td>${sm.label}</td></tr>
      <tr><th>تاريخ التحرير</th><td>${dateStr(x.date || '—')}</td><th>تاريخ الاستحقاق</th><td>${dateStr(x.dueDate || '—')}</td></tr>
      ${x.deliveredAt ? `<tr><th>تاريخ التسليم</th><td colspan="3">${dateStr(x.deliveredAt)}</td></tr>` : ''}
      ${Array.isArray(x.docs) && x.docs.length ? `<tr><th>المرفقات المصوّرة</th><td colspan="3">${fmt(x.docs.length)} صورة محفوظة في التطبيق</td></tr>` : ''}
      ${x.notes ? `<tr><th>ملاحظات</th><td colspan="3">${esc(x.notes)}</td></tr>` : ''}
    </table>
    <p style="margin-top:14px;font-size:13px">${x.status === 'delivered' ? 'يقر الطرف المستلم بأنه استلم أصل المستند الموضح أعلاه بحالة سليمة ولا توجد عليه مطالبات تخص هذا المستند.' : 'يُحفظ أصل المستند الموضح أعلاه طرف المعرض كضمان وفق الاتفاق المبرم بين الطرفين.'}</p>
    <div style="display:flex;justify-content:space-between;margin-top:34px;font-size:13px;font-weight:700">
      <span>توقيع المستلم: ________________</span>
      <span>توقيع إدارة المعرض: ________________</span>
    </div>
  </div>`;
  openSheet(title, `${html}<div class="grid2" style="margin-top:12px">${btn('إرسال واتساب (صورة)', `shareSheetPaperAsImage('${esc(title)}')`, 'good full')}${btn('إرسال واتساب (PDF)', `shareSheetPaperAsPdf('${esc(title)}')`, 'soft full')}</div><div class="grid2" style="margin-top:8px">${btn('طباعة', `printSheetPaper('${esc(title)}')`, 'full')}${btn('إغلاق', 'closeSheet()', 'out full')}</div>`);
}

async function shareSheetPaperAsImage(title) {
  const el = document.querySelector('#modal .paper');
  if (!el) return toast('لا يوجد مستند للمشاركة', true);
  try {
    toast('جارٍ تجهيز صورة المستند...');
    const { canvas } = await captureReportCanvas(el, false);
    const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('فشل تجهيز الصورة')), 'image/png'));
    await sharePreviewBlob(blob, 'nageh-doc-' + Date.now() + '.png', 'image/png', title || 'مستند معرض الناجح');
  } catch (e) {
    if (typeof isShareCancelError === 'function' && isShareCancelError(e)) return;
    toast('تعذر إرسال صورة المستند: ' + (e.message || e), true);
  }
}

async function shareSheetPaperAsPdf(title) {
  const el = document.querySelector('#modal .paper');
  if (!el) return toast('لا يوجد مستند للمشاركة', true);
  try {
    toast('جارٍ تجهيز ملف PDF...');
    const { canvas } = await captureReportCanvas(el, false);
    const pageW = 595.28, pageH = 841.89, margin = 22.68, contentW = pageW - margin * 2, contentH = pageH - margin * 2;
    const maxSliceH = Math.max(1, Math.floor(canvas.width * (contentH / contentW)));
    const slices = [];
    for (let y = 0; y < canvas.height; y += maxSliceH) {
      slices.push({ y, h: Math.min(maxSliceH, canvas.height - y) });
    }
    const pageCount = slices.length, chunks = [], offsets = [];
    let offset = 0;
    const encoder = new TextEncoder();
    const addBytes = b => { chunks.push(b); offset += b.length; };
    const addText = t => addBytes(encoder.encode(t));
    const beginObj = id => { offsets[id] = offset; addText(id + ' 0 obj\n'); };
    addText('%PDF-1.4\n');
    beginObj(1); addText('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    beginObj(2);
    addText(`<< /Type /Pages /Kids [${Array.from({ length: pageCount }, (_, i) => (3 + i * 3) + ' 0 R').join(' ')}] /Count ${pageCount} >>\nendobj\n`);
    for (let i = 0; i < pageCount; i++) {
      const s = slices[i];
      const part = document.createElement('canvas');
      part.width = canvas.width; part.height = s.h;
      const ctx = part.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, part.width, part.height);
      ctx.drawImage(canvas, 0, s.y, canvas.width, s.h, 0, 0, canvas.width, s.h);
      const dataUrl = part.toDataURL('image/jpeg', 0.9);
      const binStr = atob(dataUrl.split(',')[1] || '');
      const imgBytes = new Uint8Array(binStr.length);
      for (let k = 0; k < binStr.length; k++) imgBytes[k] = binStr.charCodeAt(k);
      const drawW = contentW, drawH = Math.min(contentH, (s.h / canvas.width) * contentW);
      const drawY = pageH - margin - drawH;
      const imgObj = 4 + i * 3, contentObj = 5 + i * 3, pageObj = 3 + i * 3;
      beginObj(pageObj); addText(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`);
      beginObj(imgObj); addText(`<< /Type /XObject /Subtype /Image /Width ${part.width} /Height ${part.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`); addBytes(imgBytes); addText('\nendstream\nendobj\n');
      const stream = `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${margin.toFixed(2)} ${drawY.toFixed(2)} cm /Im0 Do Q`;
      beginObj(contentObj); addText(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
    }
    const xrefOffset = offset, size = 3 + pageCount * 3;
    addText(`xref\n0 ${size}\n0000000000 65535 f \n`);
    for (let i = 1; i < size; i++) addText(String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n');
    addText(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
    const blob = new Blob(chunks, { type: 'application/pdf' });
    await sharePreviewBlob(blob, 'nageh-doc-' + Date.now() + '.pdf', 'application/pdf', title || 'مستند معرض الناجح');
  } catch (e) {
    if (typeof isShareCancelError === 'function' && isShareCancelError(e)) return;
    toast('تعذر إرسال ملف PDF: ' + (e.message || e), true);
  }
}

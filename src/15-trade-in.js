
/* === الاستبدال (بدل القديم بالجديد): بيع وحدة جديدة + إدخال وحدة مستعملة للمخزون === */
const TRADE_IN_CONDITIONS = ['ممتاز', 'جيد جداً', 'جيد', 'يحتاج صيانة'];

// Snapshot only collections touched by a trade-in operation. If localStorage
// refuses the commit, restore the in-memory graph instead of showing success.
const TRADE_IN_MUTABLE_KEYS = ['products','productUnits','stockMoves','cashMoves','creditSales','tradeIns','logs'];
function snapshotTradeInState() {
  const snap = {};
  for (const key of TRADE_IN_MUTABLE_KEYS) snap[key] = structuredClone(Array.isArray(db[key]) ? db[key] : []);
  return snap;
}
function restoreTradeInState(snap) {
  for (const key of TRADE_IN_MUTABLE_KEYS) db[key] = snap[key];
}

function ensureTradeIns() {
  if (!Array.isArray(db.tradeIns)) db.tradeIns = [];
  return db.tradeIns;
}

function computeTradeInTotals(newPrice, tradeInValue, paidNow) {
  const np = Math.max(0, r(N(newPrice)));
  const ov = Math.max(0, r(N(tradeInValue)));
  const diff = r(np - ov);
  const rawPaid = r(N(paidNow));
  const overpayment = r(Math.max(0, rawPaid - Math.max(0, diff)));
  const invalidPayment = rawPaid < 0 || (diff <= 0 && rawPaid > 0);
  const paid = diff > 0 ? Math.min(diff, Math.max(0, rawPaid)) : 0;
  const remaining = diff > 0 ? Math.max(0, r(diff - paid)) : 0;
  const payout = diff < 0 ? r(Math.abs(diff)) : 0;
  return { newPrice: np, tradeInValue: ov, diff, rawPaid, overpayment, invalidPayment, paid, remaining, payout };
}

function ensureTradeInProduct() {
  db.products = db.products || [];
  let p = db.products.find(x => x.isTradeInBucket || x.name === 'مستعمل / استبدال');
  if (!p) {
    p = {
      id: uid(),
      name: 'مستعمل / استبدال',
      buy: 0,
      sell: 0,
      qty: 0,
      category: 'مستعمل',
      isTradeInBucket: true,
      notes: 'مادة تلقائية للوحدات المستعملة المستلمة في عمليات الاستبدال'
    };
    db.products.push(p);
  }
  return p;
}

function tradeInsPage() {
  const list = ensureTradeIns();
  const q = globalSearchNorm(query || '');
  const rows = list.filter(x => {
    if (!q) return true;
    return globalSearchNorm([x.customerName, x.newUnitLabel, x.oldModel, x.oldChassis, x.oldEngine, x.notes].join(' ')).includes(q);
  });
  const totalOld = sum(list.map(x => x.tradeInValue));
  const totalDiff = sum(list.map(x => Math.max(0, N(x.diff))));
  const body = `
    <div class="grid2">
      ${stat('عمليات الاستبدال', fmt(list.length), 'blue')}
      ${stat('قيمة المستعمل المستلم', fmt(totalOld) + ' ' + esc(S().currency), 'green')}
    </div>
    <div class="card" style="margin-bottom:10px">
      <div class="row between">
        <span class="small mut">إجمالي الفروق المستحقة من العملاء</span>
        <b class="num-ltr blue">${fmt(totalDiff)} ${esc(S().currency)}</b>
      </div>
    </div>
    <input class="search" value="${esc(query)}" placeholder="بحث بالعميل أو الموديل أو رقم الشاسيه" oninput="query=this.value;render()">
    ${rows.length ? rows.map(x => `
      <article class="card" style="margin-bottom:10px">
        <div class="row between">
          <div class="grow">
            <b>${esc(x.customerName || 'عميل')}</b>
            <div class="small mut"><span class="num-ltr">${dateStr(x.date || '')}</span> • ${esc(x.method || 'نقدي')}</div>
          </div>
          <div style="text-align:left">
            <b class="num-ltr ${N(x.diff) >= 0 ? 'blue' : 'red'}">${N(x.diff) >= 0 ? 'فرق للعميل: ' : 'فرق على المعرض: '}${fmt(Math.abs(N(x.diff)))} ${esc(S().currency)}</b>
          </div>
        </div>
        <div class="tile" style="margin-top:8px;font-size:12.5px">
          <div><b>الجديدة (مباعة):</b> ${esc(x.newUnitLabel || '—')} — <span class="num-ltr">${fmt(x.newPrice)}</span></div>
          <div style="margin-top:4px"><b>المستعملة (للمخزون):</b> ${esc(x.oldModel || '—')}${x.oldChassis ? ' • شاسيه ' + esc(x.oldChassis) : ''} — <span class="num-ltr">${fmt(x.tradeInValue)}</span> (${esc(x.oldCondition || 'جيد')})</div>
          ${x.settlementMode === 'installment' ? `<div class="${x.contractId ? 'green' : 'gold'}" style="margin-top:4px"><b>${x.contractId ? `مرتبط بعقد تقسيط ${x.contractNo ? '#' + esc(x.contractNo) : ''}` : 'بانتظار إكمال عقد التقسيط'}</b> — المقدم المحتسب: <span class="num-ltr">${fmt(x.totalAdvance ?? x.tradeInValue)} ${esc(S().currency)}</span></div>` : (N(x.remaining) > 0 ? `<div class="red" style="margin-top:4px">متبقي آجل على العميل: <span class="num-ltr">${fmt(x.remaining)} ${esc(S().currency)}</span></div>` : '')}
        </div>
        <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
          ${x.settlementMode === 'installment' && x.contractId ? btn('فتح العقد', `cid='${esc(x.contractId)}';go('detail')`, 'soft small') : ''}
          ${x.settlementMode === 'installment' && !x.contractId ? btn('إكمال عقد التقسيط', `startWizardFromTradeIn('${esc(x.id)}')`, 'full small') : ''}
          ${btn('طباعة محضر الاستبدال', `printTradeInReport('${esc(x.id)}')`, 'out small')}
          ${ib('trash', `confirmDeleteTradeIn('${esc(x.id)}')`, 'إلغاء وحذف الاستبدال')}
        </div>
      </article>
    `).join('') : `<div class="card center mut">لا توجد عمليات استبدال مسجلة بعد.</div>`}
  `;
  page(header('الاستبدال (بدل القديم بالجديد)', ib('plus', 'tradeInForm()', 'عملية استبدال جديدة'), "backPage()"), body);
}

function tradeInForm() {
  ensureUnitInventoryMigration();
  const avail = (db.productUnits || []).filter(isUnitInStock);
  if (!avail.length) {
    return openSheet('عملية استبدال جديدة', `<div class="notice">لا توجد وحدات متاحة في المخزون حالياً لاستبدالها. أضف وحدة متاحة أولاً.</div>${btn('فتح الوحدات', "closeSheet();go('units')", 'full')}`);
  }
  const customers = (db.customers || []).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar'));
  openSheet(
    'عملية استبدال جديدة (بدل)',
    `<label class="field"><span>الوحدة الجديدة (المباعة من المخزون)</span><select id="tiNewUnit" onchange="tradeInUnitChanged()">
       <option value="">اختر الوحدة الجديدة</option>
       ${avail.map(u => `<option value="${esc(u.id)}" data-price="${N(u.expectedSalePrice || u.cost || 0)}">${esc(unitOptionLabel(u))}</option>`).join('')}
     </select></label>
     <label class="field"><span>العميل المسجل (اختياري)</span><select id="tiCustomer" onchange="tradeInCustomerChanged()">
       <option value="">عميل مباشر / إدخال يدوي</option>
       ${customers.map(c => `<option value="${esc(c.id)}">${esc(c.name || '')}${c.phone ? ' — ' + esc(c.phone) : ''}</option>`).join('')}
     </select></label>
     <div class="grid2">
       ${field('tiCustomerName', 'اسم العميل', '', 'text', 'اسم العميل')}
       ${field('tiCustomerPhone', 'رقم الهاتف', '', 'tel', 'رقم الهاتف')}
     </div>
     <div class="grid2">
       ${field('tiNewPrice', 'سعر الجديدة', '', 'number', 'سعر الوحدة الجديدة', false, 'oninput="updateTradeInCalc()"')}
       ${field('tiDate', '', today(), 'date', 'التاريخ')}
     </div>
     <div class="line"></div>
     <b>بيانات الوحدة المستعملة (ستُضاف للمخزون تلقائياً)</b>
     <div class="grid2">
       ${field('tiOldModel', 'الموديل / النوع', '', 'text', 'الموديل والماركة')}
       ${field('tiOldColor', 'اللون', '', 'text', 'اللون')}
     </div>
     <div class="grid2">
       ${field('tiOldChassis', 'رقم الشاسيه (اختياري)', '', 'text', 'رقم الشاسيه')}
       ${field('tiOldEngine', 'رقم الموتور (اختياري)', '', 'text', 'رقم الموتور')}
     </div>
     <div class="grid2">
       <label class="field"><span>الحالة</span><select id="tiOldCond">${TRADE_IN_CONDITIONS.map(c => `<option value="${c}">${c}</option>`).join('')}</select></label>
       ${field('tiOldValue', 'تقييم المستعمل', '', 'number', 'قيمة الاستبدال', false, 'oninput="updateTradeInCalc()"')}
     </div>
     <label class="field"><span>طريقة تسوية الفرق</span><select id="tiSettlementMode" onchange="updateTradeInCalc()">
       <option value="cash">نقدي / بيع آجل مباشر</option>
       <option value="installment">ربط بعقد تقسيط جديد (تقييم المستعمل كمقدم)</option>
     </select></label>
     <div id="tiSummaryBox" class="tile" style="margin:8px 0"></div>
     <div class="grid2">
       ${paymentMethodField('tiMethod', 'نقدي')}
       ${field('tiPaidNow', 'مدفوع نقدي إضافي الآن (اختياري)', '', 'number', 'مدفوع نقدي إضافي', false, 'oninput="updateTradeInCalc()"')}
     </div>
     <p class="small mut" id="tiModeHint">ملاحظة: إذا بقي فرق آجل وتم اختيار عميل مسجل، يُسجل الفرق تلقائياً كبيع آجل في حسابه.</p>
     ${field('tiNotes', 'ملاحظات إضافية', '', 'textarea', 'ملاحظات')}
     ${btn('تنفيذ عملية الاستبدال', 'saveTradeIn()', 'full')}`
  );
  updateTradeInCalc();
}

function tradeInUnitChanged() {
  const sel = document.getElementById('tiNewUnit');
  const priceEl = document.getElementById('tiNewPrice');
  if (!sel || !priceEl) return;
  const opt = sel.options[sel.selectedIndex];
  const p = Number(opt?.dataset?.price || 0);
  if (p > 0) priceEl.value = p;
  updateTradeInCalc();
}

function tradeInCustomerChanged() {
  const cu = get('customers', V('tiCustomer'));
  if (!cu) return;
  const nEl = document.getElementById('tiCustomerName');
  const pEl = document.getElementById('tiCustomerPhone');
  if (nEl) nEl.value = cu.name || '';
  if (pEl) pEl.value = cu.phone || '';
}

function updateTradeInCalc() {
  const box = document.getElementById('tiSummaryBox');
  if (!box) return;
  const t = computeTradeInTotals(V('tiNewPrice'), V('tiOldValue'), V('tiPaidNow'));
  const mode = (typeof document !== 'undefined' && document.getElementById('tiSettlementMode')?.value) || 'cash';
  const hint = document.getElementById('tiModeHint');
  const cur = esc(S().currency);
  if (mode === 'installment') {
    const totalAdvance = r(t.tradeInValue + Math.max(0, t.rawPaid));
    const financed = Math.max(0, r(t.newPrice - totalAdvance));
    box.innerHTML = `<div class="row between"><span>إجمالي المقدم (مستعمل + نقدي إضافي)</span><b class="green num-ltr">${fmt(totalAdvance)} ${cur}</b></div>
      <div class="row between small" style="margin-top:4px"><span>المبلغ المطلوب تقسيطه</span><b class="blue num-ltr">${fmt(financed)} ${cur}</b></div>
      <div class="small mut" style="margin-top:4px">تُحسب قيمة المستعمل (${fmt(t.tradeInValue)} ${cur}) كمقدم غير نقدي فلا تدخل الخزينة، ويدخل فقط المدفوع النقدي الإضافي.</div>
      ${t.diff <= 0 ? '<div class="small red" style="margin-top:5px">قيمة المستعمل تغطي أو تتجاوز سعر الجديدة؛ لا حاجة لعقد تقسيط.</div>' : (t.overpayment > 0 ? '<div class="small red" style="margin-top:5px">تنبيه: المدفوع النقدي الإضافي يتجاوز الفرق المتبقي.</div>' : '')}`;
    if (hint) hint.textContent = 'عند الحفظ ستُضاف الوحدة المستعملة للمخزون ويُفتح معالج عقد التقسيط الجديد مباشرةً مع ربط الوحدة الجديدة والمقدم.';
    return;
  }
  if (hint) hint.textContent = 'ملاحظة: إذا بقي فرق آجل وتم اختيار عميل مسجل، يُسجل الفرق تلقائياً كبيع آجل في حسابه.';
  if (t.diff > 0) {
    box.innerHTML = `<div class="row between"><span>الفرق المطلوب من العميل</span><b class="blue num-ltr">${fmt(t.diff)} ${cur}</b></div>
      <div class="row between small" style="margin-top:4px"><span>المتبقي بعد المدفوع الآن</span><b class="${t.remaining > 0 ? 'red' : 'green'} num-ltr">${fmt(t.remaining)} ${cur}</b></div>
      ${t.invalidPayment||t.overpayment>0?'<div class="small red" style="margin-top:5px">تنبيه: المدفوع الآن يتجاوز فرق الاستبدال.</div>':''}`;
  } else if (t.diff < 0) {
    box.innerHTML = `<div class="row between"><span>الفرق يُصرف من المعرض للعميل</span><b class="red num-ltr">${fmt(t.payout)} ${cur}</b></div>`;
  } else {
    box.innerHTML = `<div class="row between"><span>العملية</span><b class="green">بدل متساوي (صفر فرق)</b></div>`;
  }
}

function saveTradeIn() {
  ensureUnitInventoryMigration();
  const newUnit = unitById(V('tiNewUnit'));
  if (!newUnit || !isUnitInStock(newUnit)) return toast('اختر وحدة جديدة متاحة في المخزون', true);
  const customerId = V('tiCustomer') || '';
  const customerName = V('tiCustomerName').trim();
  const customerPhone = V('tiCustomerPhone').trim();
  if (!customerName) return toast('أدخل اسم العميل', true);
  const oldModel = V('tiOldModel').trim();
  if (!oldModel) return toast('أدخل موديل أو نوع الوحدة المستعملة', true);
  const oldChassis = V('tiOldChassis').trim();
  const oldEngine = V('tiOldEngine').trim();
  const norm = v => String(v || '').trim().toLowerCase();
  if (
    (oldChassis || oldEngine) &&
    (db.productUnits || []).some(
      u => (oldChassis && norm(u.chassisNumber) === norm(oldChassis)) || (oldEngine && norm(u.engineNumber) === norm(oldEngine))
    )
  ) {
    return toast('رقم الشاسيه أو الموتور للوحدة المستعملة مسجل مسبقاً في المخزون', true);
  }
  const settlementMode = (typeof document !== 'undefined' && document.getElementById('tiSettlementMode')?.value) || 'cash';
  const calc = computeTradeInTotals(V('tiNewPrice'), V('tiOldValue'), V('tiPaidNow'));
  if (calc.newPrice <= 0 || calc.tradeInValue <= 0) return toast('أدخل سعر الجديدة وتقييم المستعملة بشكل صحيح', true);
  if (calc.invalidPayment || calc.overpayment > 0) return toast('المبلغ المدفوع الآن لا يجوز أن يكون سالباً أو أكبر من فرق الاستبدال المطلوب', true);
  if (settlementMode === 'installment') {
    if (!customerId) return toast('لربط الاستبدال بعقد تقسيط، اختر عميلاً مسجلاً أولاً', true);
    if (calc.diff <= 0) return toast('قيمة المستعمل تغطي سعر الجديدة؛ اختر تسوية نقدية بدل التقسيط', true);
  } else if (calc.remaining > 0 && !customerId) {
    return toast('لوجود فرق آجل متبقٍ، اختر عميلاً مسجلاً أو أدخل كامل الفرق', true);
  }

  const rollback = snapshotTradeInState();
  const id = uid();
  const date = V('tiDate') || today();
  const method = normalizePaymentMethod(V('tiMethod') || 'نقدي');
  const oldColor = V('tiOldColor').trim();
  const oldCondition = V('tiOldCond') || 'جيد';
  const notes = V('tiNotes').trim();

  // 1) إضافة الوحدة المستعملة للمخزون
  const bucket = ensureTradeInProduct();
  const beforeBucket = availableUnitCount(bucket.id);
  const oldUnitId = uid();
  const usedUnit = {
    id: oldUnitId,
    productId: bucket.id,
    productName: bucket.name,
    unitModel: oldModel,
    color: oldColor,
    chassisNumber: oldChassis,
    engineNumber: oldEngine,
    cost: calc.tradeInValue,
    purchasePrice: calc.tradeInValue,
    expectedSalePrice: null,
    purchaseDate: date,
    status: 'available',
    stockCounted: true,
    condition: 'مستعمل - ' + oldCondition,
    source: 'trade_in',
    tradeInId: id,
    notes: `مستلمة بالاستبدال من ${customerName}${notes ? ' — ' + notes : ''}`,
    created: new Date().toISOString()
  };
  db.productUnits.push(usedUnit);
  syncMaterialUnitCount(bucket.id);
  db.stockMoves.unshift({
    id: uid(),
    product: bucket.id,
    productName: bucket.name,
    type: 'in',
    qty: 1,
    before: beforeBucket,
    after: availableUnitCount(bucket.id),
    date,
    note: `استبدال وارد: ${oldModel} (${customerName})`,
    tradeInId: id,
    created: new Date().toISOString()
  });

  const newUnitLabel = unitIdentity(newUnit);
  if (settlementMode === 'installment') {
    const totalAdvance = r(calc.tradeInValue + calc.paid);
    const financed = r(Math.max(0, calc.newPrice - totalAdvance));
    const record = {
      id,
      date,
      settlementMode: 'installment',
      contractId: '',
      contractNo: '',
      customerId,
      customerName,
      customerPhone,
      newUnitId: newUnit.id,
      newUnitLabel,
      newPrice: calc.newPrice,
      newUnitCost: r(Math.max(0, N(newUnit.cost ?? newUnit.purchasePrice ?? 0))),
      oldUnitId,
      oldModel,
      oldColor,
      oldChassis,
      oldEngine,
      oldCondition,
      tradeInValue: calc.tradeInValue,
      cashAdvance: calc.paid,
      totalAdvance,
      diff: calc.diff,
      paid: calc.paid,
      remaining: financed,
      payout: 0,
      method,
      cashMoveId: '',
      creditSaleId: '',
      notes,
      createdAt: new Date().toISOString()
    };
    ensureTradeIns().unshift(record);
    if (!log('استبدال مرتبط بتقسيط', `${customerName}: ${newUnitLabel} ← ${oldModel}`, calc.tradeInValue, 'الاستبدال')) {
      restoreTradeInState(rollback);
      return toast('تعذر حفظ عملية الاستبدال؛ أُعيدت البيانات إلى حالتها السابقة.', true);
    }
    closeSheet();
    toast('تم تسجيل الاستبدال؛ أكمل بيانات عقد التقسيط الآن');
    startWizardFromTradeIn(id);
    return;
  }

  // 2) بيع الوحدة الجديدة وإخراجها من المخزون
  const beforeNew = availableUnitCount(newUnit.productId);
  Object.assign(newUnit, {
    status: 'sold',
    stockCounted: true,
    soldTo: customerName,
    soldPhone: customerPhone,
    soldDate: date,
    salePrice: calc.newPrice,
    unitCostAtSale: r(Math.max(0,N(newUnit.cost??newUnit.purchasePrice??0))),
    salePaid: calc.diff > 0 ? calc.paid : calc.newPrice,
    saleRemaining: calc.remaining,
    saleSourceType: 'trade_in',
    saleSourceId: id
  });
  syncMaterialUnitCount(newUnit.productId);
  db.stockMoves.unshift({
    id: uid(),
    product: newUnit.productId,
    productName: newUnit.productName || '',
    type: 'out',
    qty: 1,
    before: beforeNew,
    after: availableUnitCount(newUnit.productId),
    date,
    note: `استبدال صادر: ${newUnitLabel} (${customerName})`,
    tradeInId: id,
    created: new Date().toISOString()
  });

  // 3) حركة الخزينة المرتبطة بالفرق
  db.cashMoves = db.cashMoves || [];
  let cashMoveId = '';
  if (calc.diff > 0 && calc.paid > 0) {
    cashMoveId = uid();
    db.cashMoves.push({
      id: cashMoveId,
      type: 'in',
      sourceType: 'trade_in',
      sourceId: id,
      title: `فرق استبدال من ${customerName}`,
      amount: calc.paid,
      date,
      method,
      notes: methodNote(method, `استبدال ${newUnitLabel} مقابل ${oldModel}${notes ? ' — ' + notes : ''}`),
      created: new Date().toISOString()
    });
  } else if (calc.diff < 0 && calc.payout > 0) {
    cashMoveId = uid();
    db.cashMoves.push({
      id: cashMoveId,
      type: 'out',
      sourceType: 'trade_in',
      sourceId: id,
      title: `فرق استبدال مصروف للعميل ${customerName}`,
      amount: calc.payout,
      date,
      method,
      notes: methodNote(method, `صرف فرق استبدال ${oldModel} مقابل ${newUnitLabel}${notes ? ' — ' + notes : ''}`),
      created: new Date().toISOString()
    });
  }

  // 4) تسجيل المتبقي الآجل في حساب العميل إن وجد
  let creditSaleId = '';
  if (calc.remaining > 0 && customerId) {
    creditSaleId = uid();
    db.creditSales = db.creditSales || [];
    db.creditSales.push({
      id: creditSaleId,
      customerId,
      item: `فرق استبدال: ${newUnitLabel} مقابل ${oldModel}`,
      productId: newUnit.productId || '',
      unitId: newUnit.id,
      unitName: newUnitLabel,
      qty: 1,
      unitPrice: calc.remaining,
      total: calc.remaining,
      date,
      invoice: '',
      notes: notes || 'متبقي عملية استبدال',
      sourceType: 'trade_in',
      sourceId: id,
      createdAt: Date.now()
    });
  }

  const record = {
    id,
    date,
    customerId,
    customerName,
    customerPhone,
    newUnitId: newUnit.id,
    newUnitLabel,
    newPrice: calc.newPrice,
    newUnitCost: r(Math.max(0,N(newUnit.cost??newUnit.purchasePrice??0))),
    oldUnitId,
    oldModel,
    oldColor,
    oldChassis,
    oldEngine,
    oldCondition,
    tradeInValue: calc.tradeInValue,
    diff: calc.diff,
    paid: calc.paid,
    remaining: calc.remaining,
    payout: calc.payout,
    method,
    cashMoveId,
    creditSaleId,
    notes,
    createdAt: new Date().toISOString()
  };
  ensureTradeIns().unshift(record);
  if (!log('عملية استبدال', `${customerName}: ${newUnitLabel} ← ${oldModel}`, calc.diff, 'الاستبدال')) {
    restoreTradeInState(rollback);
    return toast('تعذر حفظ عملية الاستبدال؛ أُعيدت البيانات إلى حالتها السابقة. حرر مساحة التخزين ثم أعد المحاولة.', true);
  }
  closeSheet();
  render();
  toast('تم تنفيذ الاستبدال وإضافة الوحدة المستعملة للمخزون');
}

function confirmDeleteTradeIn(id) {
  const x = ensureTradeIns().find(item => String(item.id) === String(id));
  if (!x) return;
  confirmBox(`إلغاء وحذف عملية الاستبدال مع ${esc(x.customerName)}؟ ستعود الوحدة الجديدة للمخزون وتُحذف المستعملة والحركة المالية المرتبطة.`, `deleteTradeIn('${esc(id)}')`);
}

function deleteTradeIn(id) {
  const list = ensureTradeIns();
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx < 0) return;
  const x = list[idx];
  if (x.contractId && typeof con === 'function' && con(x.contractId)) {
    return toast('لا يمكن إلغاء الاستبدال لأنه مرتبط بعقد تقسيط قائم. احذف العقد أولاً إذا أردت إلغاء الاستبدال.', true);
  }
  const sale = (db.creditSales || []).find(s => String(s.id) === String(x.creditSaleId || '') || (s.sourceType === 'trade_in' && String(s.sourceId) === String(x.id)));
  if (sale) {
    const customerId = String(sale.customerId || x.customerId || '');
    const saleUnit = sale.unitId ? unitById(sale.unitId) : null;
    const allocatedPaymentIds = new Set((saleUnit?.salePayments || []).map(p => String(p.sourcePaymentId || '')).filter(Boolean));
    const isLinked = row => [row.saleId,row.creditSaleId,row.sourceSaleId,row.tradeInId,row.sourceId].some(ref => ref !== undefined && ref !== null && [String(sale.id),String(x.id)].includes(String(ref)));
    const linkedPayments = (db.creditPayments || []).some(p => isLinked(p) || allocatedPaymentIds.has(String(p.id)));
    const linkedDiscounts = (db.creditDiscounts || []).some(d => isLinked(d));
    const otherSalesTotal = sum((db.creditSales || []).filter(s => String(s.customerId || '') === customerId && String(s.id) !== String(sale.id)).map(s => N(s.total ?? s.amount ?? s.unitPrice ?? 0)));
    const customerSettlements = sum((db.creditPayments || []).filter(p => String(p.customerId || '') === customerId).map(p => p.amount)) + sum((db.creditDiscounts || []).filter(d => String(d.customerId || '') === customerId).map(d => d.amount));
    if (linkedPayments || linkedDiscounts || customerSettlements > otherSalesTotal + 0.01) {
      return toast('لا يمكن إلغاء الاستبدال: توجد دفعات أو خصومات مرتبطة بمبيعات العميل. عالج كشف الحساب أولاً حتى لا تصبح الدفعات أكبر من المبيعات المتبقية.', true);
    }
  }
  const rollback = snapshotTradeInState();
  const oldUnit = unitById(x.oldUnitId);
  if (oldUnit && oldUnit.status === 'sold') {
    return toast('لا يمكن إلغاء الاستبدال لأن الوحدة المستعملة تم بيعها بالفعل', true);
  }
  if (oldUnit) {
    db.productUnits = (db.productUnits || []).filter(u => String(u.id) !== String(oldUnit.id));
    syncMaterialUnitCount(oldUnit.productId);
  }
  const newUnit = unitById(x.newUnitId);
  if (newUnit && x.settlementMode !== 'installment') {
    Object.assign(newUnit, {
      status: 'available',
      soldTo: '',
      soldPhone: '',
      soldDate: '',
      salePrice: null,
      unitCostAtSale: null,
      salePaid: null,
      saleRemaining: null,
      saleSourceType: '',
      saleSourceId: ''
    });
    syncMaterialUnitCount(newUnit.productId);
  }
  db.cashMoves = (db.cashMoves || []).filter(m => !(m.sourceType === 'trade_in' && String(m.sourceId) === String(id)));
  db.stockMoves = (db.stockMoves || []).filter(m => String(m.tradeInId || '') !== String(id));
  if (x.creditSaleId) {
    db.creditSales = (db.creditSales || []).filter(s => String(s.id) !== String(x.creditSaleId));
  }
  list.splice(idx, 1);
  if (!log('إلغاء استبدال', `${x.customerName}: ${x.newUnitLabel}`, x.diff, 'الاستبدال')) {
    restoreTradeInState(rollback);
    return toast('تعذر حفظ إلغاء الاستبدال؛ أُعيدت البيانات إلى حالتها السابقة. حرر مساحة التخزين ثم أعد المحاولة.', true);
  }
  closeSheet();
  render();
  toast('تم إلغاء عملية الاستبدال وإرجاع المخزون');
}

function printTradeInReport(id) {
  const x = ensureTradeIns().find(item => String(item.id) === String(id));
  if (!x) return;
  const cur = esc(S().currency);
  const html = `<div class="paper" dir="rtl" style="padding:18px;background:#fff;color:#000">
    ${docTop('محضر وفاتورة استبدال')}
    <table class="tbl" style="width:100%;margin-top:12px">
      <tr><th>اسم العميل</th><td>${esc(x.customerName)}</td><th>الهاتف</th><td>${esc(x.customerPhone || '—')}</td></tr>
      <tr><th>التاريخ</th><td>${dateStr(x.date || '—')}</td><th>طريقة الدفع</th><td>${esc(x.method || 'نقدي')}</td></tr>
    </table>
    <h4 style="margin:12px 0 6px">1) الوحدة الجديدة (المباعة للعميل)</h4>
    <table class="tbl" style="width:100%">
      <tr><th>البيان</th><td>${esc(x.newUnitLabel)}</td><th>سعر البيع</th><td><b>${fmt(x.newPrice)} ${cur}</b></td></tr>
    </table>
    <h4 style="margin:12px 0 6px">2) الوحدة المستعملة (المستلمة من العميل)</h4>
    <table class="tbl" style="width:100%">
      <tr><th>الموديل</th><td>${esc(x.oldModel)}</td><th>اللون</th><td>${esc(x.oldColor || '—')}</td></tr>
      <tr><th>الشاسيه</th><td>${esc(x.oldChassis || '—')}</td><th>الموتور</th><td>${esc(x.oldEngine || '—')}</td></tr>
      <tr><th>الحالة</th><td>${esc(x.oldCondition || 'جيد')}</td><th>تقييم الاستبدال</th><td><b>${fmt(x.tradeInValue)} ${cur}</b></td></tr>
    </table>
    <h4 style="margin:12px 0 6px">3) التسوية المالية</h4>
    <table class="tbl" style="width:100%">
      <tr><th>الفرق الصافي</th><td><b>${N(x.diff) >= 0 ? 'مطلوب من العميل: ' : 'مصروف للعميل: '}${fmt(Math.abs(N(x.diff)))} ${cur}</b></td>
          <th>المدفوع / المتبقي</th><td>${fmt(x.paid)} / ${fmt(x.remaining)} ${cur}</td></tr>
      ${x.notes ? `<tr><th>ملاحظات</th><td colspan="3">${esc(x.notes)}</td></tr>` : ''}
    </table>
    <div style="display:flex;justify-content:space-between;margin-top:34px;font-size:13px;font-weight:700">
      <span>توقيع العميل: ________________</span>
      <span>توقيع المعرض: ________________</span>
    </div>
  </div>`;
  openSheet('محضر استبدال', `${html}<div class="grid2" style="margin-top:12px">${btn('إرسال واتساب (صورة)', "shareSheetPaperAsImage('محضر وفاتورة استبدال')", 'good full')}${btn('إرسال واتساب (PDF)', "shareSheetPaperAsPdf('محضر وفاتورة استبدال')", 'soft full')}</div><div class="grid2" style="margin-top:8px">${btn('طباعة', "printSheetPaper('محضر وفاتورة استبدال')", 'full')}${btn('إغلاق', 'closeSheet()', 'out full')}</div>`);
}


function startWizardFromTradeIn(tradeInId) {
  const x = ensureTradeIns().find(item => String(item.id) === String(tradeInId));
  if (!x) return toast('عملية الاستبدال غير موجودة', true);
  if (x.contractId && typeof con === 'function' && con(x.contractId)) {
    cid = x.contractId;
    go('detail');
    return;
  }
  const newUnit = typeof unitById === 'function' ? unitById(x.newUnitId) : null;
  if (!newUnit || !isUnitInStock(newUnit)) {
    return toast('الوحدة الجديدة المرتبطة بالاستبدال لم تعد متاحة في المخزون', true);
  }
  startWizard();
  if (!draft) return;
  const prod = get('products', newUnit.productId);
  draft.customer = x.customerId || '';
  draft.productId = newUnit.productId;
  draft.unitId = newUnit.id;
  draft.unitName = unitIdentity(newUnit);
  draft.item = (prod ? prod.name + ' — ' : '') + unitIdentity(newUnit);
  draft.cost = r(Math.max(0, N(newUnit.cost ?? newUnit.purchasePrice ?? 0)));
  draft.priceMode = 'direct';
  draft.total = r(N(x.newPrice));
  draft.advance = r(N(x.totalAdvance ?? x.tradeInValue));
  draft.advanceMethod = x.method || 'نقدي';
  draft.date = x.date || today();
  draft.first = addDate(draft.date, draft.period || 'monthly', Math.max(1, Math.floor(N(draft.repeat) || 1)));
  draft.tradeInId = x.id;
  draft.tradeInValue = r(N(x.tradeInValue));
  draft.tradeInCashAdvance = r(N(x.cashAdvance ?? x.paid ?? 0));
  draft.notes = `مرتبط بعملية استبدال (${x.oldModel}${x.oldChassis ? ' — شاسيه ' + x.oldChassis : ''}) بقيمة ${fmt(x.tradeInValue)} ${S().currency}${x.notes ? ' | ' + x.notes : ''}`;
  step = 0;
  render();
  if (typeof window !== 'undefined') window.scrollTo(0, 0);
}

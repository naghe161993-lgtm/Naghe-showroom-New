const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('www/main.js', 'utf8');
const css = fs.readFileSync('www/styles.css', 'utf8');
function bodyOf(name, nextName) {
  const start = source.indexOf(`function ${name}(`);
  const end = source.indexOf(`\nfunction ${nextName}(`, start);
  assert(start >= 0 && end > start, `could not locate ${name}`);
  return source.slice(start, end);
}
function runFunction(name, nextName, sandbox, expression = '') {
  const code = bodyOf(name, nextName) + (expression ? `\n${expression}` : '');
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  return sandbox;
}

// List/profile grids: exact action count and order, with no destructive card action.
const list = bodyOf('suppliersPage', 'supplierForm');
const listGrid = list.slice(list.indexOf('class="merchant-list-actions is-4-row"'), list.indexOf('</article>'));
assert.strictEqual((listGrid.match(/class="merchant-action-btn/g) || []).length, 4);
const listLabels = ['شراء', 'بيع', 'الدفع', 'تحصيل'];
let last = -1;
for (const label of listLabels) {
  const at = listGrid.indexOf(`<span>${label}</span>`);
  assert(at > last, `merchant card action order mismatch at ${label}`);
  last = at;
}
assert(!listGrid.includes('supplierDelete('), 'delete must not be available on merchant cards');

const profile = bodyOf('supplierDetail', 'callSupplier');
const profileGrid = profile.slice(profile.indexOf('class="supplier-detail-action-grid merchant-profile-actions merchant-profile-actions-6 pill-action-grid-3"'), profile.indexOf('حركة الحساب'));
assert.strictEqual((profileGrid.match(/class="supplier-detail-action(?:\s|\")/g) || []).length, 6);
const profileLabels = ['شراء', 'بيع', 'كشف حساب', 'دفع للتاجر', 'تحصيل من تاجر', 'خصم'];
last = -1;
for (const label of profileLabels) {
  const at = profileGrid.indexOf(`<b>${label}</b>`);
  assert(at > last, `merchant profile action order mismatch at ${label}`);
  last = at;
}
assert(profile.includes('supplierProfileMenuAction(\'edit\''));
assert(profile.includes('supplierProfileMenuAction(\'delete\''));
assert(!profile.includes('supplierForm(\'') && !profile.includes('deleteSupplier('), 'profile should not have duplicate edit/delete buttons outside menu');
assert(profile.includes("I('more')"), 'profile options menu icon should be present');

// Dedicated new payment / collection flows are locked; edit form remains editable.
const paymentForm = bodyOf('supplierPaymentForm', 'saveSupplierPayment');
assert(!paymentForm.includes('spDirection'), 'new payment forms must not render a direction switch');
assert(paymentForm.includes('supplierPaymentLockedDirection=lockedDirection'));
assert(paymentForm.includes('تسجيل تحصيل من تاجر'));
assert(paymentForm.includes('تسجيل دفع مبلغ للتاجر'));
const editPayment = bodyOf('supplierPaymentEditForm', 'updateSupplierPayment');
assert(editPayment.includes('speDirection'), 'historic payment edit must preserve direction correction');

// Run actual save handler with a deliberately conflicting hidden switch value.
function paymentSimulation(lockedDirection, formDirection) {
  const fields = {spay: '250', spdate: '2026-12-27', spnote: 'test', spmethod: 'نقدي', spDirection: formDirection};
  const box = {
    db: {suppliers: [{id: 's1', name: 'تاجر'}], supplierPayments: [], cashMoves: []},
    supplierPaymentLockedDirection: lockedDirection,
    V: key => fields[key] ?? '',
    document: {getElementById: id => id === 'spSupplierId' ? {value: 's1'} : null},
    findSupplierById: id => id === 's1' ? {id: 's1', name: 'تاجر'} : null,
    normalizeSupplierId: id => String(id),
    N: value => Number(value) || 0,
    normalizePaymentMethod: value => value,
    uid: (() => {let n=0; return () => `id${++n}`})(),
    save: () => true,
    log: () => {}, closeAll: () => {}, supplierDetail: () => {}, toast: () => {}
  };
  runFunction('saveSupplierPayment', 'supplierPaymentEditForm', box, 'saveSupplierPayment(\'s1\')');
  return box;
}
let paid = paymentSimulation('toTrader', 'fromTrader');
assert.strictEqual(paid.db.supplierPayments[0].direction, 'toTrader');
assert.strictEqual(paid.db.cashMoves[0].type, 'out');
let collected = paymentSimulation('fromTrader', 'toTrader');
assert.strictEqual(collected.db.supplierPayments[0].direction, 'fromTrader');
assert.strictEqual(collected.db.cashMoves[0].type, 'in');

// WhatsApp phone normalization (including Arabic numerals) and balance semantics.
const phoneSandbox = {toLatinDigits: value => String(value ?? '').replace(/[٠-٩۰-۹]/g, c => {const k=c.charCodeAt(0);return String(k>=0x06F0&&k<=0x06F9?k-0x06F0:k-0x0660);})};
runFunction('normalizeMerchantWhatsAppPhone', 'merchantBalanceWhatsAppStatus', phoneSandbox,
  "resultLocal=normalizeMerchantWhatsAppPhone('01012345678'); resultArabic=normalizeMerchantWhatsAppPhone('٠١٠١٢٣٤٥٦٧٨'); resultInternational=normalizeMerchantWhatsAppPhone('+20 111 234 5678'); resultInvalid=normalizeMerchantWhatsAppPhone('12345');");
assert.strictEqual(phoneSandbox.resultLocal, '201012345678');
assert.strictEqual(phoneSandbox.resultArabic, '201012345678');
assert.strictEqual(phoneSandbox.resultInternational, '201112345678');
assert.strictEqual(phoneSandbox.resultInvalid, '');
const balanceSandbox = {};
runFunction('merchantBalanceWhatsAppStatus', 'merchantLatestTransaction', balanceSandbox,
  'statusPositive=merchantBalanceWhatsAppStatus(100); statusNegative=merchantBalanceWhatsAppStatus(-100); statusZero=merchantBalanceWhatsAppStatus(0);');
assert.strictEqual(balanceSandbox.statusPositive, 'لنا لديكم');
assert.strictEqual(balanceSandbox.statusNegative, 'لكم لدينا');
assert.strictEqual(balanceSandbox.statusZero, 'خالص');

// The latest WhatsApp transaction is selected by transaction date, not insertion time.
const latestSandbox = {
  normalizeSupplierId: String,
  sameSupplierId: (a,b) => String(a) === String(b),
  N: value => Number(value) || 0,
  db: {
    purchases: [{supplier:'s1', total:80, date:'2026-12-20', created:'2026-12-27T12:00:00Z'}],
    supplierSales: [{supplier:'s1', total:90, date:'2026-12-26', created:'2026-12-26T10:00:00Z'}],
    supplierReturns: [], supplierPayments: [], supplierDiscounts: []
  },
  supplierPaymentSupplierId: x => x.supplier,
  traderPaymentDirection: x => x.direction || 'toTrader',
  traderDiscountDirection: x => x.direction || 'forShowroom'
};
runFunction('merchantLatestTransaction', 'sendMerchantWhatsAppSummary', latestSandbox,
  "latest=merchantLatestTransaction('s1');");
assert.strictEqual(latestSandbox.latest.type, 'بيع للتاجر');
assert.strictEqual(latestSandbox.latest.amount, 90);

// Purchase/sale layout alignment and blank paid input default.
const purchase = source.slice(source.indexOf('function purchaseForm('), source.indexOf('\nfunction ', source.indexOf('function purchaseForm(')+10));
const sale = source.slice(source.indexOf('function saleForm('), source.indexOf('\nfunction ', source.indexOf('function saleForm(')+10));
assert(purchase.includes("field('ppaid','اختياري','','number','المدفوع الآن')"));
assert(sale.includes("field('treceived','اختياري','','number','المدفوع الآن')"));
for (const [text, fields] of [[purchase, ['pdate','pinvoice','ppmethod','pnotes']], [sale, ['tdate','tinvoice','tmethod','tnotes']]]) {
  let pos = -1;
  for (const field of fields) {
    const next = text.indexOf((field.endsWith('method') ? `paymentMethodField('${field}'` : `field('${field}'`));
    assert(next > pos, `purchase/sale field order mismatch at ${field}`);
    pos = next;
  }
}
assert(sale.includes('سعر بيع الوحدة') && sale.includes('grid2'));
assert(source.includes("received=(String(V('treceived')??'').trim()===''?0:N(V('treceived')))"));
assert(source.includes("paid=(String(V('ppaid')??'').trim()===''?0:N(V('ppaid')))"));

// Keep protections around historical financial records and existing app theme variables.
assert(source.includes('لا يمكن حذف التاجر لوجود رصيد افتتاحي أو حركات مالية مرتبطة به'));
assert(css.includes('var(--card)') && css.includes('var(--line)') && css.includes('var(--soft)'));
assert(css.includes('.merchant-list-actions') && css.includes('.merchant-profile-actions'));
assert(source.includes("cartDown:") && source.includes("invoiceDollar:"));

console.log('Merchant module tests passed: action grids, profile menu, locked directions, WhatsApp phone/status/latest transaction, purchase/sale inputs, and safe deletion.');

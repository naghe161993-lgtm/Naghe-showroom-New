const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const main = fs.readFileSync('www/main.js', 'utf8');

function sliceFn(name) {
  const start = main.indexOf('function ' + name + '(');
  assert(start >= 0, 'missing ' + name);
  const end = main.indexOf('\nfunction ', start + 10);
  return main.slice(start, end > start ? end : main.length);
}

// 1) Trust receipt photo attachment integration checks
assert(main.includes('function addTrustReceiptPhoto()'), 'addTrustReceiptPhoto missing');
assert(main.includes('function delTrustReceiptPhoto('), 'delTrustReceiptPhoto missing');
assert(main.includes('function openTrustReceiptPhotos('), 'openTrustReceiptPhotos missing');
assert(sliceFn('trustReceiptForm').includes('photoSection('), 'trustReceiptForm must include photoSection');
assert(sliceFn('saveTrustReceipt').includes('docs: Array.isArray(activeTrustReceiptDocs)'), 'saveTrustReceipt must persist docs');
assert(sliceFn('deleteTrustReceipt').includes('mediaDel(mid)'), 'deleteTrustReceipt must clean up orphaned media');
assert(sliceFn('printTrustReceiptHandover').includes('المرفقات المصوّرة'), 'handover print should note attached photo count');

// 2) Trade-in linked to installment contract behavioral test
const tradeInSrc = fs.readFileSync('src/15-trade-in.js', 'utf8');
const data = {
  products: [{ id: 'p1', name: 'دايون 4', qty: 1 }],
  productUnits: [{ id: 'u1', productId: 'p1', productName: 'دايون 4', chassisNumber: 'CH-900', cost: 35000, expectedSalePrice: 45000, status: 'available', stockCounted: true }],
  customers: [{ id: 'c1', name: 'محمد علي', phone: '01001234567' }],
  stockMoves: [],
  cashMoves: [],
  creditSales: [],
  tradeIns: [],
  contracts: [],
  logs: []
};

let seq = 0;
let wizardLaunched = null;
const fieldVals = {
  tiNewUnit: 'u1',
  tiCustomer: 'c1',
  tiCustomerName: 'محمد علي',
  tiCustomerPhone: '01001234567',
  tiNewPrice: '45000',
  tiDate: '2026-12-31',
  tiOldModel: 'هوجن قديم',
  tiOldColor: 'أسود',
  tiOldChassis: 'OLD-123',
  tiOldEngine: 'ENG-123',
  tiOldCond: 'جيد',
  tiOldValue: '15000',
  tiMethod: 'نقدي',
  tiPaidNow: '5000',
  tiNotes: 'اتفاق تقسيط'
};

const box = {
  db: data,
  draft: null,
  step: 0,
  cid: '',
  V: k => fieldVals[k] ?? '',
  N: v => Number(v || 0),
  r: v => Math.round((Number(v || 0) + Number.EPSILON) * 100) / 100,
  sum: a => a.reduce((t, n) => t + Number(n || 0), 0),
  fmt: v => String(v),
  esc: s => String(s ?? ''),
  today: () => '2026-12-31',
  addDate: () => '2027-01-31',
  uid: () => 'id-' + (++seq),
  S: () => ({ currency: 'ج.م' }),
  structuredClone,
  Date, Math, String, Number, Array, Object, Set,
  document: {
    getElementById: id => id === 'tiSettlementMode' ? { value: 'installment' } : null
  },
  ensureUnitInventoryMigration: () => {},
  unitById: id => data.productUnits.find(u => u.id === id) || null,
  isUnitInStock: u => !!u && u.status === 'available',
  availableUnitCount: pid => data.productUnits.filter(u => u.productId === pid && u.status === 'available').length,
  syncMaterialUnitCount: () => {},
  unitIdentity: u => u.chassisNumber || u.id,
  normalizePaymentMethod: m => m || 'نقدي',
  get: (k, id) => (data[k] || []).find(x => x.id === id) || null,
  con: id => data.contracts.find(c => c.id === id) || null,
  log: () => true,
  save: () => true,
  closeSheet: () => {},
  render: () => {},
  toast: msg => { if (String(msg).includes('تعذر') || String(msg).includes('لا يمكن') || String(msg).includes('اختر')) throw new Error('Unexpected error toast: ' + msg); },
  startWizard: () => { box.draft = { id: 'k-new', customer: '', period: 'monthly', repeat: 1, installments: [] }; wizardLaunched = box.draft; },
  go: () => {},
  window: { scrollTo() {} }
};

vm.runInNewContext(tradeInSrc, box);
box.saveTradeIn();

assert.strictEqual(data.tradeIns.length, 1, 'trade-in record must be created');
const ti = data.tradeIns[0];
assert.strictEqual(ti.settlementMode, 'installment');
assert.strictEqual(ti.tradeInValue, 15000);
assert.strictEqual(ti.cashAdvance, 5000);
assert.strictEqual(ti.totalAdvance, 20000);
assert.strictEqual(ti.remaining, 25000);
assert.strictEqual(data.cashMoves.length, 0, 'installment trade-in must NOT create a separate cashMove before contract save');
assert.strictEqual(data.creditSales.length, 0, 'installment trade-in must NOT create a creditSale');
assert.strictEqual(data.productUnits.find(u => u.id === 'u1').status, 'available', 'new unit stays available until saveContract() binds it');
assert.strictEqual(data.productUnits.filter(u => u.source === 'trade_in').length, 1, 'used unit must enter stock immediately');

// Verify wizard draft received combined down payment and trade-in metadata
assert(wizardLaunched, 'contract wizard must launch automatically');
assert.strictEqual(wizardLaunched.tradeInId, ti.id);
assert.strictEqual(wizardLaunched.tradeInValue, 15000);
assert.strictEqual(wizardLaunched.advance, 20000);
assert.strictEqual(wizardLaunched.total, 45000);
assert.strictEqual(wizardLaunched.customer, 'c1');
assert.strictEqual(wizardLaunched.unitId, 'u1');

// Verify saveContract() excludes non-cash tradeInValue from treasury contractAdvance cashMove
const saveContractSrc = sliceFn('saveContract');
assert(saveContractSrc.includes('const tradeInAdvanceVal='), 'saveContract must separate trade-in value from cash advance');
assert(saveContractSrc.includes('const advanceCashAmount='), 'saveContract must only post cash portion to treasury');
assert(saveContractSrc.includes('linkedTi.contractId=d.id'), 'saveContract must link tradeIn back to saved contract');

// Verify deleteTradeIn blocks deletion when linked to an active contract
ti.contractId = 'k-active';
data.contracts.push({ id: 'k-active', total: 45000 });
let blockedMsg = '';
box.toast = m => { blockedMsg = m; };
box.deleteTradeIn(ti.id);
assert(blockedMsg.includes('مرتبط بعقد تقسيط'), 'deleteTradeIn must block deleting a trade-in linked to an active contract');
assert.strictEqual(data.tradeIns.length, 1, 'linked trade-in must remain intact');

console.log('Trade-in installment contract linking and trust receipt photo attachment tests passed.');

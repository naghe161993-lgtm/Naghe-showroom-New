const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const trustSrc = fs.readFileSync(path.join(root, 'src/14-trust-receipts.js'), 'utf8');
const tradeSrc = fs.readFileSync(path.join(root, 'src/15-trade-in.js'), 'utf8');

function makeSandbox() {
  const fields = {};
  const toasts = [];
  let seq = 0;
  const db = {
    settings: { currency: 'ج.م' },
    contracts: [
      { id: 'c1', customer: 'cust1', total: 20000, installments: [{ amount: 20000, paid: 20000 }] },
      { id: 'c2', customer: 'cust1', total: 10000, installments: [{ amount: 10000, paid: 0 }] }
    ],
    customers: [{ id: 'cust1', name: 'أحمد علي', phone: '01000000000' }],
    products: [{ id: 'prod1', name: 'موتوسيكل دايون', qty: 1 }],
    productUnits: [
      {
        id: 'u1',
        productId: 'prod1',
        productName: 'موتوسيكل دايون',
        unitModel: 'دايون 4',
        color: 'أحمر',
        chassisNumber: 'CH-100',
        engineNumber: 'EN-100',
        cost: 30000,
        expectedSalePrice: 35000,
        status: 'in_stock'
      }
    ],
    cashMoves: [],
    stockMoves: [],
    creditSales: [],
    trustReceipts: [],
    tradeIns: [],
    logs: []
  };
  const ctx = {
    db,
    fields,
    toasts,
    query: '',
    S: () => db.settings,
    N: x => Number(String(x ?? '').replace(/,/g, '')) || 0,
    r: x => Math.round((x + Number.EPSILON) * 100) / 100,
    sum: a => Math.round(a.reduce((t, n) => t + (Number(n) || 0), 0) * 100) / 100,
    fmt: x => String(x),
    dateStr: d => String(d || '').replaceAll('-', '/'),
    today: () => '2026-12-29',
    uid: () => 'id_' + (++seq),
    esc: x => String(x ?? ''),
    V: id => fields[id] ?? '',
    get: (k, id) => db[k].find(x => String(x.id) === String(id)),
    con: id => db.contracts.find(x => String(x.id) === String(id)),
    customer: c => db.customers.find(x => x.id === c.customer) || { name: '' },
    guar: () => ({ name: 'كفيل تجريبي' }),
    remain: c => (c.id === 'c1' ? 0 : 10000),
    unitById: id => db.productUnits.find(u => String(u.id) === String(id)),
    isUnitInStock: u => u && u.status !== 'sold',
    availableUnitCount: pid => db.productUnits.filter(u => String(u.productId) === String(pid) && u.status !== 'sold').length,
    syncMaterialUnitCount: pid => {
      const p = db.products.find(x => String(x.id) === String(pid));
      if (p) p.qty = db.productUnits.filter(u => String(u.productId) === String(pid) && u.status !== 'sold').length;
    },
    unitIdentity: u => `${u.unitModel} (${u.chassisNumber})`,
    normalizePaymentMethod: v => v || 'نقدي',
    methodNote: (m, n) => `${m} — ${n}`,
    ensureUnitInventoryMigration: () => true,
    logResult: true,
    log: (t, d, a) => { db.logs.push({ t, d, a }); return ctx.logResult; },
    toast: (m, bad) => toasts.push({ m, bad }),
    closeSheet: () => {},
    render: () => {},
    confirmBox: () => {},
    openSheet: () => {},
    docTop: t => t,
    btn: t => t,
    ib: () => '',
    stat: () => '',
    field: () => '',
    page: () => {},
    header: () => '',
    document: { getElementById: () => null },
    Date, Math, String, Number, Array, Set, Object, structuredClone
  };
  vm.createContext(ctx);
  vm.runInContext(trustSrc + '\n' + tradeSrc, ctx);
  return ctx;
}

// === Trust Receipts tests ===
{
  const ctx = makeSandbox();
  ctx.fields.trCustomer = 'أحمد علي';
  ctx.fields.trContract = 'c1';
  ctx.fields.trAmount = '15000';
  ctx.fields.trSerial = 'TR-01';
  ctx.fields.trType = 'إيصال أمانة';
  ctx.fields.trStatus = 'kept';
  ctx.saveTrustReceipt();
  assert.strictEqual(ctx.db.trustReceipts.length, 1);
  const tr = ctx.db.trustReceipts[0];
  assert.strictEqual(tr.status, 'kept');
  assert.strictEqual(ctx.paidContractsWithKeptReceipts().length, 1, 'fully paid contract c1 with kept receipt must alert');

  let stats = ctx.trustReceiptStats(ctx.db.trustReceipts);
  assert.strictEqual(stats.keptCount, 1);
  assert.strictEqual(stats.keptAmount, 15000);

  ctx.setTrustReceiptStatus(tr.id, 'delivered');
  assert.strictEqual(tr.status, 'delivered');
  assert.strictEqual(tr.deliveredAt, '2026-12-29');
  assert.strictEqual(ctx.paidContractsWithKeptReceipts().length, 0, 'delivered receipt must clear handover warning');

  ctx.setTrustReceiptStatus(tr.id, 'kept');
  assert.strictEqual(tr.deliveredAt, '', 'reopening receipt must clear deliveredAt');

  ctx.deleteTrustReceipt(tr.id);
  assert.strictEqual(ctx.db.trustReceipts.length, 0);
}

// === Failed-save rollback tests for trust receipts ===
{
  const ctx = makeSandbox();
  Object.assign(ctx.fields, { trCustomer:'عميل اختبار', trAmount:'5000', trContract:'', trGuarantor:'', trType:'إيصال أمانة', trSerial:'T-ROLL', trDate:'2026-12-29', trDue:'', trStatus:'kept', trNotes:'' });
  ctx.logResult = false;
  ctx.saveTrustReceipt();
  assert.strictEqual(ctx.db.trustReceipts.length, 0, 'failed receipt save must rollback the newly inserted record');
  assert(ctx.toasts.some(x => x.bad), 'failed receipt save must show an error');

  ctx.logResult = true;
  ctx.saveTrustReceipt();
  const receipt = ctx.db.trustReceipts[0];
  ctx.logResult = false;
  ctx.setTrustReceiptStatus(receipt.id, 'delivered');
  assert.strictEqual(ctx.db.trustReceipts[0].status, 'kept', 'failed receipt status save must restore previous status');
  ctx.deleteTrustReceipt(receipt.id);
  assert.strictEqual(ctx.db.trustReceipts.length, 1, 'failed receipt delete must restore deleted record');
}

// === Trade-in tests ===
{
  const ctx = makeSandbox();
  // Pure math checks
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(ctx.computeTradeInTotals(35000, 15000, 12000))),
    { newPrice: 35000, tradeInValue: 15000, diff: 20000, rawPaid: 12000, overpayment: 0, invalidPayment: false, paid: 12000, remaining: 8000, payout: 0 }
  );
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(ctx.computeTradeInTotals(20000, 25000, 0))),
    { newPrice: 20000, tradeInValue: 25000, diff: -5000, rawPaid: 0, overpayment: 0, invalidPayment: false, paid: 0, remaining: 0, payout: 5000 }
  );
  assert.deepStrictEqual(
    JSON.parse(JSON.stringify(ctx.computeTradeInTotals(20000, 20000, 0))),
    { newPrice: 20000, tradeInValue: 20000, diff: 0, rawPaid: 0, overpayment: 0, invalidPayment: false, paid: 0, remaining: 0, payout: 0 }
  );

  const excessive = ctx.computeTradeInTotals(35000, 15000, 22000);
  assert.strictEqual(excessive.overpayment, 2000, 'trade-in overpayment must be detected');
  assert.strictEqual(excessive.invalidPayment, false);
  const negative = ctx.computeTradeInTotals(35000, 15000, -1);
  assert.strictEqual(negative.invalidPayment, true, 'negative trade-in payment must be rejected');

  // Full trade-in execution with partial cash + credit remaining
  Object.assign(ctx.fields, {
    tiNewUnit: 'u1',
    tiCustomer: 'cust1',
    tiCustomerName: 'أحمد علي',
    tiCustomerPhone: '01000000000',
    tiNewPrice: '35000',
    tiOldModel: 'هوجن 3 مستعمل',
    tiOldColor: 'أسود',
    tiOldChassis: 'OLD-CH-1',
    tiOldEngine: 'OLD-EN-1',
    tiOldCond: 'جيد',
    tiOldValue: '15000',
    tiPaidNow: '12000',
    tiMethod: 'نقدي',
    tiDate: '2026-12-29'
  });
  ctx.saveTradeIn();

  assert.strictEqual(ctx.db.tradeIns.length, 1);
  const ti = ctx.db.tradeIns[0];
  assert.strictEqual(ctx.db.productUnits.length, 2, 'used unit must be added to inventory');
  assert.strictEqual(ctx.unitById('u1').status, 'sold', 'new unit must be marked sold');
  assert.strictEqual(ctx.db.products.find(p => p.id === 'prod1').qty, 0, 'new product stock qty synced to 0');

  const usedUnit = ctx.unitById(ti.oldUnitId);
  assert.strictEqual(usedUnit.status, 'available');
  assert.strictEqual(usedUnit.cost, 15000);
  assert.strictEqual(usedUnit.source, 'trade_in');

  // Linked cash move = 12000 income
  assert.strictEqual(ctx.db.cashMoves.length, 1);
  assert.strictEqual(ctx.db.cashMoves[0].type, 'in');
  assert.strictEqual(ctx.db.cashMoves[0].amount, 12000);

  // Linked creditSale matches customer ledger schema (customerId & total!)
  assert.strictEqual(ctx.db.creditSales.length, 1);
  assert.strictEqual(ctx.db.creditSales[0].customerId, 'cust1');
  assert.strictEqual(ctx.db.creditSales[0].total, 8000);

  // Reversal blocked if used unit already sold
  usedUnit.status = 'sold';
  ctx.deleteTradeIn(ti.id);
  assert.strictEqual(ctx.db.tradeIns.length, 1, 'cannot reverse trade-in once used unit is sold');

  // Reversal succeeds when used unit is still in stock
  usedUnit.status = 'available';
  ctx.deleteTradeIn(ti.id);
  assert.strictEqual(ctx.db.tradeIns.length, 0);
  assert.strictEqual(ctx.db.productUnits.length, 1);
  assert.strictEqual(ctx.unitById('u1').status, 'available');
  assert.strictEqual(ctx.db.products.find(p => p.id === 'prod1').qty, 1);
  assert.strictEqual(ctx.db.cashMoves.length, 0);
  assert.strictEqual(ctx.db.creditSales.length, 0);
  assert.strictEqual(ctx.db.stockMoves.length, 0);
}

// === Failed-save rollback tests for trade-in transactions ===
{
  const ctx = makeSandbox();
  Object.assign(ctx.fields, {
    tiNewUnit:'u1', tiCustomer:'', tiCustomerName:'عميل اختبار', tiCustomerPhone:'',
    tiNewPrice:'35000', tiOldModel:'مستعمل تجريبي', tiOldColor:'', tiOldChassis:'OLD-C',
    tiOldEngine:'OLD-E', tiOldCond:'جيد', tiOldValue:'15000', tiPaidNow:'20000',
    tiMethod:'نقدي', tiDate:'2026-12-29', tiNotes:''
  });
  const beforeUnits = structuredClone(ctx.db.productUnits);
  const beforeProducts = structuredClone(ctx.db.products);
  ctx.logResult = false;
  ctx.saveTradeIn();
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.db.productUnits)), JSON.parse(JSON.stringify(beforeUnits)), 'failed trade-in save must restore units');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.db.products)), JSON.parse(JSON.stringify(beforeProducts)), 'failed trade-in save must restore material quantities');
  assert.strictEqual(ctx.db.tradeIns.length, 0);
  assert.strictEqual(ctx.db.cashMoves.length, 0);

  ctx.logResult = true;
  ctx.saveTradeIn();
  const trade = ctx.db.tradeIns[0];
  const unitsBeforeDelete = structuredClone(ctx.db.productUnits);
  ctx.logResult = false;
  ctx.deleteTradeIn(trade.id);
  assert.strictEqual(ctx.db.tradeIns.length, 1, 'failed trade-in reversal must restore trade-in record');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ctx.db.productUnits)), JSON.parse(JSON.stringify(unitsBeforeDelete)), 'failed reversal must restore inventory state');
}

console.log('Trust receipts and trade-in behavioral tests passed.');

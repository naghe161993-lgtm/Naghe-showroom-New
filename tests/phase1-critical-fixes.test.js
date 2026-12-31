const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

// Settlement cancellation must remove its own payment/cash records only and
// preserve previous manual discounts on the installment.
{
  const contract = {
    id: 'c1', item: 'موتوسيكل', closedDate: '2026-12-20',
    settlement: { receipt: 77, amount: 80, discount: 20, discountAllocations: [{ installmentId: 'i1', amount: 20 }] },
    installments: [{
      id: 'i1', amount: 100, discount: 5, settlementDiscount: 20,
      discountEntries: [{ id: 'manual-1', amount: 7, date: '2026-12-01' }],
      payments: [
        { id: 'p-settle', amount: 80, receipt: 77 },
        { id: 'p-before', amount: 10, receipt: 12 }
      ]
    }]
  };
  const db = { cashMoves: [
    { id: 'cash-settle', sourceType: 'contractPayment', sourceId: 'p-settle', amount: 80 },
    { id: 'cash-before', sourceType: 'contractPayment', sourceId: 'p-before', amount: 10 },
    { id: 'cash-unrelated', type: 'out', amount: 3 }
  ] };
  const messages = [];
  const sandbox = {
    db, cid: 'c1', structuredClone,
    con: () => contract, N: v => Number(v) || 0,
    r: v => Math.round((v + Number.EPSILON) * 100) / 100,
    save: () => true, log: (...x) => messages.push(['log', ...x]),
    closeAll: () => {}, render: () => {}, toast: m => messages.push(['toast', m])
  };
  const src = read('src/03-contracts.js');
  const start = src.indexOf('function cancelSettlement()');
  const end = src.indexOf('\nfunction contractMenu()', start);
  assert(start >= 0 && end > start, 'cancelSettlement must exist');
  vm.runInNewContext(src.slice(start, end), sandbox);
  sandbox.cancelSettlement();
  assert.strictEqual(contract.installments[0].payments.length, 1);
  assert.strictEqual(contract.installments[0].payments[0].id, 'p-before');
  assert.strictEqual(contract.installments[0].discount, 5, 'old manual discount field must remain');
  assert.strictEqual(contract.installments[0].settlementDiscount, undefined, 'settlement-only discount must be removed');
  assert.strictEqual(contract.installments[0].discountEntries[0].amount, 7, 'manual discount entries must remain');
  assert.deepStrictEqual(db.cashMoves.map(x => x.id), ['cash-before', 'cash-unrelated']);
  assert.strictEqual(contract.settlement, undefined);
  assert.strictEqual(contract.closedDate, undefined);
}

// P&L must distinguish each revenue/cost source and avoid counting payroll or
// trade-ins twice in direct sales.
{
  const data = {
    contracts: [{ id: 'c1', date: '2026-12-10', total: 1000, cost: 600,
      installments: [{ amount: 1000, discountEntries: [{ amount: 100 }] }] }],
    productUnits: [
      { id: 'direct', status: 'sold', saleSourceType: 'unitSale', soldDate: '2026-12-12', salePrice: 1000, cost: 500, unitCostAtSale: 450, saleDiscounts: [{ amount: 50 }] },
      { id: 'new-trade', status: 'sold', saleSourceType: 'trade_in', soldDate: '2026-12-13', salePrice: 2000, cost: 1200, unitCostAtSale: 1150 }
    ],
    products: [{ id: 'p1', buy: 400 }],
    supplierSales: [{ id: 'ss1', date: '2026-12-15', product: 'p1', qty: 1, total: 600 }],
    supplierDiscounts: [
      { date: '2026-12-16', amount: 30, direction: 'forShowroom' },
      { date: '2026-12-17', amount: 10, direction: 'toTrader' }
    ],
    creditSales: [
      { id: 'cs1', date: '2026-12-18', total: 300, cost: 200 },
      { id: 'cs2', date: '2026-12-19', total: 400, cost: 300 }
    ],
    creditDiscounts: [{ date: '2026-12-19', amount: 25 }],
    tradeIns: [{ id: 'ti1', date: '2026-12-20', newPrice: 2000, newUnitCost: 1150, newUnitId: 'new-trade' }],
    employeeTransactions: [
      { type: 'salary_due', amount: 100, date: '2026-12-20' },
      { type: 'salary_paid', amount: 100, date: '2026-12-21' }
    ],
    cashMoves: [
      { type: 'out', amount: 70, date: '2026-12-22' },
      { type: 'out', amount: 100, date: '2026-12-21', sourceType: 'employeeTransaction' },
      { type: 'out', amount: 400, date: '2026-12-15', sourceType: 'purchase' }
    ]
  };
  const box = {
    db: data,
    N: v => Number(v) || 0,
    r: v => Math.round((v + Number.EPSILON) * 100) / 100,
    sum: a => a.reduce((s, x) => s + (Number(x) || 0), 0),
    inRange: (d, f, t) => d >= f && d <= t,
    disc: c => (c.installments || []).reduce((s, i) => s + (Number(i.discount || 0) + Number(i.settlementDiscount || 0) + (i.discountEntries || []).reduce((v, x) => v + Number(x.amount || 0), 0)), 0),
    unitSaleDiscountTotal: u => (u.saleDiscounts || []).reduce((s, x) => s + Number(x.amount || 0), 0),
    traderDiscountDirection: x => x.direction === 'toTrader' ? 'toTrader' : 'forShowroom',
    unitById: id => data.productUnits.find(x => x.id === id) || null,
    get: (k, id) => (data[k] || []).find(x => x.id === id) || null
  };
  const src = read('src/13-tools.js');
  const helperStart = src.indexOf('function unitCostForSale(u)');
  const start = src.indexOf('function calcPeriodPnl(');
  const end = src.indexOf('\nfunction last6MonthsPnl()', start);
  assert(helperStart >= 0 && start > helperStart && end > start, 'P&L sale-cost helper and calcPeriodPnl must exist');
  vm.runInNewContext(src.slice(helperStart, end), box);
  const pnl = box.calcPeriodPnl('2026-12-01', '2026-12-31');
  assert.strictEqual(pnl.instDisc, 100);
  assert.strictEqual(pnl.instProfit, 300);
  assert.strictEqual(pnl.directCount, 1, 'trade-in unit must not be counted as direct sale');
  assert.strictEqual(pnl.directCost, 450, 'direct-sale P&L must use sale-time acquisition cost');
  assert.strictEqual(pnl.directProfit, 500);
  assert.strictEqual(pnl.traderCost, 400);
  assert.strictEqual(pnl.traderProfit, 220);
  assert.strictEqual(pnl.creditCost, 500);
  assert.strictEqual(pnl.creditProfit, 175);
  assert.strictEqual(pnl.tradeInCost, 1150, 'trade-in P&L must use sale-time acquisition cost');
  assert.strictEqual(pnl.tradeInProfit, 850);
  assert.strictEqual(pnl.payrollExpenses, 100);
  assert.strictEqual(pnl.cashExpenses, 70, 'linked salary and purchase cash moves must not be double-counted');
  assert.strictEqual(pnl.netProfit, 1875);
}

// Static checks for the navigation, offline PDF, ID naming, and local date fixes.
{
  const nav = read('src/01-navigation.js');
  const docs = read('src/04-documents.js');
  const tools = read('src/13-tools.js');
  const receipts = read('src/14-trust-receipts.js');
  const css = read('www/styles.css');
  const cloud = read('www/cloud-sync.js');
  assert.match(nav, /if\(typeof appIsLocked!=='undefined'&&appIsLocked\)return true/);
  assert.match(nav, /#nageh-select-picker:not\(\[hidden\]\)/);
  assert.match(nav, /document\.querySelector\('\.pickbg'\)/);
  assert.match(css, /\.nageh-lock-screen\{[^}]*z-index:20000/s);
  assert.match(docs, /const \{canvas,breakPoints=\[\],headerRegion\}=await captureReportCanvas\(paper,isLand\)/);
  assert.match(docs, /loadScript\('\.\/vendor\/html2canvas\.min\.js'\)/);
  assert.doesNotMatch(tools, /motorNumber/);
  assert.doesNotMatch(receipts, /c\.product/);
  assert.match(nav, /personAvatar\(\{name:'صورة '\+label,\[personPhotoKey\(type\)\]:recEntityPhotoData\},type,78\)/);
  assert.match(cloud, /localDateKey\(\)/);
}

console.log('Phase 1 critical fixes: settlement rollback, P&L accounting, trade-in exclusions, navigation, PDF offline capture, and compatibility checks passed.');

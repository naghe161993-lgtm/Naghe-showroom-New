const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');

// 1) Offline html2canvas asset bundled locally and preferred in captureReportCanvas
const h2c = path.join(root, 'www/vendor/html2canvas.min.js');
assert(fs.existsSync(h2c) && fs.statSync(h2c).size > 50000, 'bundled html2canvas.min.js must exist locally');
const docSrc = fs.readFileSync(path.join(root, 'src/04-documents.js'), 'utf8');
assert(docSrc.includes("./vendor/html2canvas.min.js"), 'captureReportCanvas must load local html2canvas first');

// 2) Conflict diff summary calculations and highlighting
const cs = fs.readFileSync(path.join(root, 'www/cloud-sync.js'), 'utf8');
const s = cs.indexOf('function summarizeDb(');
const e = cs.indexOf('function downloadConflictBackup(');
assert(s >= 0 && e > s, 'conflict diff helpers must exist in cloud-sync.js');
const ctx = { Math, Number, String, Array, Date };
vm.createContext(ctx);
vm.runInContext(cs.slice(s, e), ctx);

const localDb = {
  contracts: [{ id: 'c1' }, { id: 'c2' }],
  customers: [{ id: 'u1' }],
  suppliers: [],
  productUnits: [{ id: 'p1' }],
  cashMoves: [{ type: 'in', amount: 5000 }, { type: 'out', amount: 1200 }],
  trustReceipts: [{ id: 't1' }],
  tradeIns: [],
  logs: [{ date: '2026-12-29T10:00:00Z' }]
};
const cloudDb = {
  contracts: [{ id: 'c1' }],
  customers: [{ id: 'u1' }],
  suppliers: [],
  productUnits: [{ id: 'p1' }],
  cashMoves: [{ type: 'in', amount: 5000 }],
  trustReceipts: [],
  tradeIns: [],
  logs: [{ date: '2026-12-28T09:00:00Z' }]
};

const sumLocal = ctx.summarizeDb(localDb);
assert.strictEqual(sumLocal.contracts, 2);
assert.strictEqual(sumLocal.cashBalance, 3800);
assert.strictEqual(sumLocal.trustReceipts, 1);

const html = ctx.renderConflictDiffHtml(localDb, cloudDb);
assert(html.includes('3,800'), 'local cash balance must be rendered');
assert(html.includes('5,000'), 'cloud cash balance must be rendered');
assert(html.includes('إيصالات الأمانة'), 'diff table must include trust receipts');
assert(html.includes('الاستبدالات'), 'diff table must include trade-ins');
assert(html.includes('rgba(217,119,6,0.12)'), 'differing rows must be highlighted');

const loadingHtml = ctx.renderConflictDiffHtml(localDb, null);
assert(loadingHtml.includes('جارٍ تحميل ملخص السحابة'), 'loading state should display when cloud summary not yet fetched');

console.log('Cloud conflict diff and offline html2canvas checks passed.');

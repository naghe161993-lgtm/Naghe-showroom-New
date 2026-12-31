const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const core = fs.readFileSync('src/00-core.js', 'utf8');
const nav = fs.readFileSync('src/01-navigation.js', 'utf8');
const inventory = fs.readFileSync('src/12-inventory.js', 'utf8');
const tools = fs.readFileSync('src/13-tools.js', 'utf8');
const media = fs.readFileSync('src/10-security-media.js', 'utf8');
const picker = fs.readFileSync('src/16-theme-select-picker.js', 'utf8');
const cash = fs.readFileSync('src/08-cash.js', 'utf8');
const suppliers = fs.readFileSync('src/06-suppliers.js', 'utf8');
const customers = fs.readFileSync('src/11-customers.js', 'utf8');
const employees = fs.readFileSync('src/07-employees.js', 'utf8');
const reports = fs.readFileSync('src/05-reports.js', 'utf8');

const start = core.indexOf('function normalizeArabicSearch');
const end = core.indexOf('\nconst fmtDateTime', start);
assert(start >= 0 && end > start, 'central Arabic search normalizer must exist');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(core.slice(start, end) + `
result = {
  hamzaAlif: normalizeArabicSearch('أحمد') === normalizeArabicSearch('احمد'),
  alifMadda: normalizeArabicSearch('آلاء') === normalizeArabicSearch('الاء'),
  hamzaUnder: normalizeArabicSearch('إسماعيل') === normalizeArabicSearch('اسماعيل'),
  diacritics: normalizeArabicSearch('هُبَّة') === normalizeArabicSearch('هبه'),
  tatweel: normalizeArabicSearch('عــبــد') === normalizeArabicSearch('عبد'),
  taaMarbuta: normalizeArabicSearch('مدرسة') === normalizeArabicSearch('مدرسه'),
  alifMaqsura: normalizeArabicSearch('مصطفى') === normalizeArabicSearch('مصطفي'),
  arabicDigits: normalizeArabicSearch('رقم ١٢٣') === normalizeArabicSearch('رقم 123'),
  persianDigits: normalizeArabicSearch('رقم ۱۲۳') === normalizeArabicSearch('رقم 123'),
  persianLetters: normalizeArabicSearch('کريم یوسف') === normalizeArabicSearch('كريم يوسف'),
  directionMarks: normalizeArabicSearch('ا\u200Fحمد') === normalizeArabicSearch('احمد'),
  queryMatch: searchTextMatches('الزبون: أحمد محمد', 'احمد محمد')
};`, sandbox);
const normalized = JSON.parse(JSON.stringify(sandbox.result));
for (const [name, passed] of Object.entries(normalized)) assert.strictEqual(passed, true, `Arabic search normalization failed: ${name}`);

// Exercise the real chassis/engine search with Arabic and Latin digits/hamza variants.
const fnStart = tools.indexOf('function findUnitByCode(code) {');
const fnEnd = tools.indexOf('\nfunction openQuickChassisScan()', fnStart);
assert(fnStart >= 0 && fnEnd > fnStart, 'unit code search helper must exist');
const unitBox = { globalSearchNorm: sandbox.normalizeArabicSearch, db: { productUnits: [
  { id: 'u1', chassisNumber: 'أ ب ١٢٣', engineNumber: 'موتر ٤٥٦' },
  { id: 'u2', chassisNumber: 'ZX-890', engineNumber: 'ABC-321' }
] } };
vm.createContext(unitBox);
vm.runInContext(tools.slice(fnStart, fnEnd) + `
result = [findUnitByCode('ا ب 123')?.id, findUnitByCode('موتر456')?.id, findUnitByCode('abc-321')?.id];`, unitBox);
assert.deepStrictEqual(Array.from(unitBox.result), ['u1', 'u1', 'u2']);

// Every frequently used list filter must share the same normalizer.
for (const [label, source] of Object.entries({nav, inventory, cash, suppliers, customers, employees, reports, picker})) {
  assert(source.includes('globalSearchNorm') || source.includes('normalizeArabicSearch'), `${label} should use shared Arabic search normalization`);
}
for (const token of ["db.trustReceipts", "db.tradeIns", "db.cashMoves", "db.supplierSales", "db.creditSales", "db.creditPayments", "db.creditDiscounts", "db.supplierReturns", "db.supplierDiscounts"]) {
  assert(nav.includes(token), `global search should cover ${token}`);
}

// Storage safeguards: immediate primary save, coalesced mirror, cached DB connection, and media separation.
assert(core.includes('scheduleLocalMirror(raw)'), 'successful primary save must schedule mirror using the serialized snapshot');
assert(core.includes('mirrorTimer=setTimeout(') && core.includes('},900)'), 'recovery mirror should be debounced');
assert(core.includes('mirrorDBPromise') && core.includes('mirrorWriteChain'), 'mirror IndexedDB connection and writes should be reused/serialized');
assert(core.indexOf("localStorage.setItem(KEY,raw)") < core.indexOf('scheduleLocalMirror(raw)'), 'primary local save must happen before secondary mirror scheduling');
assert(tools.includes('autoDailyBackup(false,true)'), 'background transitions must not force full backups repeatedly');
assert(media.includes('function rememberMedia') && media.includes('while(mediaCache.size>8)'), 'temporary image cache must have a bounded size');
assert(media.includes('async function migrateEmbeddedMediaToIndexedDB'), 'legacy embedded media migration must exist');
assert(media.includes('if(!save()){\n    db.media=previous;'), 'legacy image data must be restored if migration commit fails');
assert(tools.includes('navigator.storage.estimate()'), 'storage panel should report origin storage/quota when supported');

// Historical unit acquisition cost must remain stable when current purchase cost later changes.
const costStart = tools.indexOf('function unitCostForSale(u)');
const costEnd = tools.indexOf('\nfunction calcPeriodPnl', costStart);
assert(costStart >= 0 && costEnd > costStart, 'historical sale cost helper must exist');
const costBox = { N: value => Number(value || 0), r: value => Math.round((value + Number.EPSILON) * 100) / 100 };
vm.createContext(costBox);
vm.runInContext(tools.slice(costStart, costEnd) + `\nresult = [unitCostForSale({unitCostAtSale:12500,cost:15000}), unitCostForSale({cost:8000}), unitCostForSale({purchasePrice:7000})];`, costBox);
assert.deepStrictEqual(Array.from(costBox.result), [12500, 8000, 7000], 'historical cost snapshot must take precedence, with safe legacy fallbacks');
const sellStart = inventory.indexOf('function setUnitSold(u,details={})');
const sellEnd = inventory.indexOf('\nfunction setUnitAvailable', sellStart);
assert(sellStart >= 0 && sellEnd > sellStart, 'central unit sale transition must exist');
const sellBox = { N: value => Number(value || 0), r: value => Math.round((value + Number.EPSILON) * 100) / 100, get: () => ({id:'p1'}), isUnitInStock: () => true, syncMaterialUnitCount: () => {} };
vm.createContext(sellBox);
vm.runInContext(inventory.slice(sellStart, sellEnd) + `\nu={id:'u1',productId:'p1',status:'available',cost:12500}; result=setUnitSold(u,{salePrice:18000}); result={ok:result,cost:u.unitCostAtSale,status:u.status};`, sellBox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sellBox.result)), {ok:true,cost:12500,status:'sold'}, 'sale transition must persist acquisition cost before later edits');
assert(inventory.includes('unitCostAtSale=saleCostSnapshot'), 'normal unit sale must snapshot acquisition cost');
assert(inventory.includes('unitCostAtSale:contractUnitCost'), 'installment contract sale must snapshot acquisition cost');
assert(fs.readFileSync('src/15-trade-in.js','utf8').includes('unitCostAtSale: r('), 'trade-in sale must snapshot acquisition cost');
assert(reports.includes("'أيام التأخير','شريحة التأخير'"), 'due/late reports must expose arrears aging');
assert(reports.includes('agedAmount(30,60)') && reports.includes('agedAmount(61,90)') && reports.includes('agedAmount(91,null)'), 'late report must summarize 30-60, 61-90, and 90+ day balances');

console.log('Arabic search and Phase 2 safety tests passed: hamza/diacritics/digits, chassis search, global record coverage, debounced mirror, bounded image cache, and guarded media migration.');

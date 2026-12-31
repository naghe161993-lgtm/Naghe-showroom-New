const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const cloud = fs.readFileSync(path.join(root, 'www/cloud-sync.js'), 'utf8');
const cash = fs.readFileSync(path.join(root, 'src/08-cash.js'), 'utf8');
const reports = fs.readFileSync(path.join(root, 'src/05-reports.js'), 'utf8');
const media = fs.readFileSync(path.join(root, 'src/10-security-media.js'), 'utf8');
const core = fs.readFileSync(path.join(root, 'src/00-core.js'), 'utf8');
const nav = fs.readFileSync(path.join(root, 'src/01-navigation.js'), 'utf8');
const inventory = fs.readFileSync(path.join(root, 'src/12-inventory.js'), 'utf8');
const tradeIn = fs.readFileSync(path.join(root, 'src/15-trade-in.js'), 'utf8');
const trust = fs.readFileSync(path.join(root, 'src/14-trust-receipts.js'), 'utf8');

// localHasBusinessData must protect business-only records from a blank-device cloud restore.
{
  const start = cloud.indexOf('function localHasBusinessData()');
  const end = cloud.indexOf('\nasync function initializeCloudFromThisPhone', start);
  assert(start >= 0 && end > start, 'local business data guard must exist');
  const box = { window: { nagehGetDB: () => ({ trustReceipts: [{ id: 'r1' }] }) }, Array };
  vm.createContext(box);
  vm.runInContext(cloud.slice(start, end) + '\nresult=localHasBusinessData();', box);
  assert.strictEqual(box.result, true, 'trust receipts alone must count as local business data');
  box.window.nagehGetDB = () => ({ tradeIns: [{ id: 't1' }] });
  vm.runInContext(cloud.slice(start, end) + '\nresult=localHasBusinessData();', box);
  assert.strictEqual(box.result, true, 'trade-ins alone must count as local business data');
  box.window.nagehGetDB = () => ({ settings: { pinHash: '...' } });
  vm.runInContext(cloud.slice(start, end) + '\nresult=localHasBusinessData();', box);
  assert.strictEqual(box.result, false, 'settings-only data must not be treated as business records');
}

// Trade-in cash movements should be described, and source IDs audited against the trade-in record.
{
  const start = cash.indexOf('function cashSourceLabel(x)');
  const end = cash.indexOf('\nfunction cashSignedAmount', start);
  assert(start >= 0 && end > start, 'cashSourceLabel must exist');
  const box = {};
  vm.createContext(box);
  vm.runInContext(cash.slice(start, end) + '\nresult=cashSourceLabel({sourceType:"trade_in"});', box);
  assert.strictEqual(box.result, 'فرق استبدال');
  assert(reports.includes("'trustReceipts','tradeIns'"), 'dataAudit must include trust receipt and trade-in collections');
  assert(reports.includes("trade_in:new Set((db.tradeIns||[]).map(x=>String(x.id)))"), 'dataAudit must validate linked trade-in cash references');
  assert(reports.includes("['trustReceipts','إيصالات الأمانة والكمبيالات']"), 'selective Excel export must offer trust receipts');
  assert(reports.includes("['tradeIns','عمليات الاستبدال']"), 'selective Excel export must offer trade-ins');
  assert(reports.includes("name:'إيصالات الأمانة'") && reports.includes("name:'عمليات الاستبدال'"), 'full Excel export must contain trust-receipt and trade-in worksheets');
}

// Arabic search normalization should be shared by contract, inventory, trust receipt, and trade-in pickers.
{
  const start = nav.indexOf('function globalSearchNorm(v)');
  const end = nav.indexOf('\n', start);
  assert(start >= 0 && end > start, 'global search normalizer must exist');
  const coreNormStart = core.indexOf('function normalizeArabicSearch(value)');
  const coreNormEnd = core.indexOf('\nfunction searchTextMatches', coreNormStart);
  assert(coreNormStart >= 0 && coreNormEnd > coreNormStart, 'core Arabic normalizer must exist');
  const box = {};
  vm.createContext(box);
  vm.runInContext(core.slice(coreNormStart, coreNormEnd) + '\n' + nav.slice(start, end) + '\nresult=globalSearchNorm("أحمد ة آمن ١٢٣");', box);
  assert.strictEqual(box.result, 'احمد ه امن 123');
  assert(inventory.includes('globalSearchNorm([u.productName'), 'inventory unit search must use shared Arabic normalization');
  assert(inventory.includes('globalSearchNorm([x.productName'), 'stock movement search must use shared Arabic normalization');
  assert(tradeIn.includes('globalSearchNorm([x.customerName'), 'trade-in search must use shared Arabic normalization');
  assert(trust.includes('globalSearchNorm([x.serial'), 'trust-receipt search must use shared Arabic normalization');
  assert(fs.readFileSync(path.join(root, 'src/03-contracts.js'), 'utf8').includes('globalSearchNorm([x.name,x.phone]'), 'contract customer picker must use shared Arabic normalization');
}

// Raster image validation rejects SVG/HTML data and accepts app-generated JPEG data.
{
  const start = media.indexOf('function photoJsArg(value)');
  const end = media.indexOf('\nfunction photoTiles', start);
  assert(start >= 0 && end > start, 'photo safety helpers must exist');
  const box = { esc: x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) };
  vm.createContext(box);
  const malicious = JSON.stringify('x\" onclick=\"alert(1)');
  vm.runInContext(media.slice(start, end) + '\nresult={safe:safeRasterImageDataUrl("data:image/jpeg;base64,QUJD"),svg:safeRasterImageDataUrl("data:image/svg+xml;base64,PHN2Zz4="),html:safeRasterImageDataUrl("data:text/html;base64,PGgxPg=="),arg:photoJsArg(' + malicious + ')};', box);
  assert.strictEqual(box.result.safe, true);
  assert.strictEqual(box.result.svg, false, 'SVG should not be accepted as an uploaded raster photo');
  assert.strictEqual(box.result.html, false, 'HTML data URLs must never be accepted as image bytes');
  assert(box.result.arg.includes('&quot;'), 'inline JavaScript arguments must serialize and HTML-escape their string values');
}

// PIN lockout should escalate instead of returning to the same 30 second pause forever.
{
  const start = media.indexOf('let pinMemoryFailures=');
  const end = media.indexOf('\nfunction lockPage()', start);
  assert(start >= 0 && end > start, 'PIN throttling functions must exist');
  const store = new Map();
  const box = { Date, Math, localStorage: { getItem:k=>store.get(k)||null, setItem:(k,v)=>store.set(k,String(v)), removeItem:k=>store.delete(k) } };
  vm.createContext(box);
  vm.runInContext(media.slice(start, end), box);
  let first;
  for (let i=0;i<5;i++) first=box.pinFailure();
  assert.strictEqual(first, 30000, 'first lockout must be 30 seconds');
  assert(box.pinThrottle() > 0 && box.pinThrottle() <= 30000, 'first lockout must actively block retries');
  store.set('nageh_pin_lock_until_v1', String(Date.now()-1));
  for (let i=0;i<5;i++) first=box.pinFailure();
  assert.strictEqual(first, 60000, 'second lockout must escalate to one minute');
  box.clearPinFailures();
  assert.strictEqual(box.pinThrottle(), 0);
  assert.strictEqual(store.has('nageh_pin_lock_level_v1'), false);
  assert(media.includes('Math.ceil(waitNow/1000)'), 'the lockout message must display the actual escalating delay');
  assert(media.includes('^\\d{6,12}$'), 'new or changed PINs must require at least six digits');
  assert(media.includes('^\\d{4,12}$'), 'existing four-digit PINs must remain unlock-compatible');
}

assert.match(core, /APP_VERSION='2\.27\.\d+'/, 'the follow-up build must retain a bumped 2.27.x app version');
assert(media.includes('rel="noopener noreferrer"'), 'external app links must prevent opener access');
console.log('Phase 1 follow-up safety, cloud-preservation, audit, photo-validation, and PIN-throttle checks passed.');

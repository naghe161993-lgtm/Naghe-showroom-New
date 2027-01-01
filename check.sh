#!/bin/sh
set -eu
node --check www/main.js
node --input-type=module --check < www/cloud-sync.js
test -s www/index.html
test -s www/main.js
test -s www/styles.css
test -s www/cloud-sync.js
test -s www/logo.png
test -s www/nageh-wordmark.webp
grep -q "APP_VERSION='[0-9]" www/main.js
python3 tools/build.py --check
grep -q 'function employeesPage' www/main.js
grep -q 'function employeeDetail' www/main.js
grep -q 'function cashDebtsPage' www/main.js
grep -q 'function cashDailyReport' www/main.js
grep -q 'function cashRangeReport' www/main.js
grep -q 'function cashMovementCards' www/main.js
grep -q 'cash-period-grid' www/main.js
grep -q 'cash-movement-card' www/styles.css
grep -q 'aria-label="${t}"' www/main.js
grep -q 'home-wrap' www/main.js
grep -q 'employee-profile-hero' www/main.js
grep -q 'cash-debt-summary' www/main.js
grep -q 'personAvatar(x,.*employees' www/main.js
grep -q 'customerAvatar(u,56)' www/main.js
grep -q 'function employeeMoveForm' www/main.js
grep -q 'function saveEmployeeMove' www/main.js
grep -q 'function ledgerData' www/main.js
grep -q 'function ledgerPaymentForm' www/main.js
grep -q 'function ledgerDiscountForm' www/main.js
echo 'Basic UI and source checks passed.'

node tests/native-picker-theme.test.js

grep -q 'function reportData' www/main.js
grep -q "'treasury'" www/main.js
grep -q "'cashDebt'" www/main.js
grep -q 'report-hub-hero' www/styles.css
echo 'Financial reports checks passed.'
grep -q 'مبيعات الكاش الآجل' www/main.js
grep -q 'حسابات التجار والموردين' www/main.js
grep -q 'تقييم المخزون الحالي' www/main.js
grep -q 'المحصل خلال الفترة' www/main.js
grep -q 'report-explain' www/styles.css
echo 'Financial report dashboard and period-calculation checks passed.'


# Excel export regression checks
grep -q 'async function download' www/main.js
grep -q 'async function xlsx' www/main.js
grep -q 'async function reportExcel' www/main.js
grep -q 'async function allExcel' www/main.js
grep -q 'Filesystem' www/main.js
grep -q 'Share' www/main.js
echo 'Excel export reliability checks passed.'

# Settings and lock-screen regression checks
grep -q 'function cloudSettings' www/main.js
grep -q 'function verifyBackupSnapshot' www/main.js
grep -q 'function excelSettings' www/main.js
grep -q 'function exportSelectedExcel' www/main.js
grep -q 'function dataAudit' www/main.js
grep -q 'function scheduleAppAutoLock' www/main.js
grep -q 'function handleLockVisibility' www/main.js
grep -q 'nageh-lock-screen' www/main.js
grep -q 'nagehCloudGetStatus' www/cloud-sync.js
grep -q 'nagehCloudSyncNow' www/cloud-sync.js
grep -q 'الصور والمرفقات' www/main.js
echo 'Settings, lock screen, backup and cloud status checks passed.'
# Local-save and cloud-overwrite protection regression checks
grep -q 'localSaveFingerprint' www/main.js
grep -q 'nageh_local_pending_sync_v1' www/main.js
grep -q 'localPendingState' www/cloud-sync.js
grep -q 'if (!uploaded)' www/cloud-sync.js
grep -q 'unchangedDuringUpload' www/cloud-sync.js
grep -q 'subscribeCloudUpdates' www/cloud-sync.js
grep -q 'nagehSaveLocalRecovery' www/main.js
grep -q 'function localRecoverySheet' www/main.js
grep -q 'function restoreLocalRecovery' www/main.js
echo 'Local persistence and cloud data-loss protection checks passed.'

# Stable local-vs-cloud payload comparison behavior
grep -q 'function stableJson' www/cloud-sync.js
grep -q 'payloadFingerprint(payloadFromLocal())' www/cloud-sync.js
grep -q 'وجدنا اختلافًا بين بيانات الهاتف والسحابة' www/cloud-sync.js
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const src = fs.readFileSync('www/cloud-sync.js', 'utf8');
const helpers = src.match(/function localFingerprint\([\s\S]*?function localPendingState\(/);
assert(helpers, 'sync comparison helpers must exist');
const code = helpers[0].replace(/function localPendingState\($/, '');
const sandbox = {};
vm.runInNewContext(code + `\nresult = {
  same: payloadFingerprint({b:2,a:1}) === payloadFingerprint({a:1,b:2}),
  different: payloadFingerprint({a:1}) !== payloadFingerprint({a:2}),
  nested: payloadFingerprint({a:{y:2,x:1}}) === payloadFingerprint({a:{x:1,y:2}})
};`, sandbox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sandbox.result)), {same:true,different:true,nested:true});
console.log('Stable local/cloud comparison behavior tests passed.');
NODE
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const src = fs.readFileSync('www/cloud-sync.js', 'utf8');
const match = src.match(/function isSetupOnlyPending\([\s\S]*?\n/);
assert(match, 'setup-only pending guard must exist');
const sandbox = {};
vm.runInNewContext(match[0] + `\nresult = {
  freshInstall: isSetupOnlyPending({pending:true,verified:true}, false),
  businessPending: isSetupOnlyPending({pending:true,verified:true}, true),
  unverified: isSetupOnlyPending({pending:true,verified:false}, false),
  noPending: isSetupOnlyPending({pending:false,verified:false}, false)
};`, sandbox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sandbox.result)), {
  freshInstall:true, businessPending:false, unverified:false, noPending:false
});
console.log('Fresh-install empty-local guard tests passed.');
NODE
echo 'Legacy local-data comparison guards passed.'

# Live cloud status and server reachability regression checks
grep -q 'getDocFromServer' www/cloud-sync.js
grep -q 'includeMetadataChanges:true' www/cloud-sync.js
grep -q 'nagehCloudRefreshStatus' www/cloud-sync.js
grep -q 'cloudStatusDot' www/main.js
grep -q 'cloudConnectionValue' www/main.js
grep -q 'cloudPhaseValue' www/main.js
grep -Fq "setInterval(()=>{if(!document.getElementById('cloudStatusTitle'))" www/main.js
echo 'Live cloud connectivity and sync-state checks passed.'
grep -q "syncPhase=dirty?'pending':'synced'" www/cloud-sync.js
grep -q "syncPhase='paused'" www/cloud-sync.js
echo 'Cloud status phase transition checks passed.'
grep -q 'Date.now()-(window.__nagehCloudStatusProbeAt||0)>30000' www/main.js
grep -q 'cloud&&cloud.serverConnected' www/main.js
echo 'Periodic Firebase reachability probe checks passed.'
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const src = fs.readFileSync('www/main.js', 'utf8');
const a = src.indexOf('function cloudConnectionText');
const b = src.indexOf('function updateCloudSettingsPanel', a);
assert(a >= 0 && b > a, 'cloud status text helpers must exist');
const sandbox = {};
vm.runInNewContext(src.slice(a, b) + `
result = {
  accountOnly: cloudConnectionText({connected:true,online:true,serverState:'checking'}),
  firebaseOk: cloudConnectionText({connected:true,online:true,serverState:'connected'}),
  offline: cloudConnectionText({connected:true,online:false,serverState:'offline'}),
  firebaseError: cloudConnectionText({connected:true,online:true,serverState:'error'}),
  paused: cloudPhaseText({connected:true,online:true,phase:'paused'}),
  pending: cloudPhaseText({connected:true,online:true,phase:'pending',dirty:true}),
  uploading: cloudPhaseText({connected:true,online:true,phase:'uploading',busy:true}),
  noInternet: cloudPhaseText({connected:true,online:false,phase:'synced'})
};`, sandbox);
const r = JSON.parse(JSON.stringify(sandbox.result));
assert.strictEqual(r.accountOnly, 'جارٍ التحقق من الاتصال الفعلي بالسحابة');
assert.strictEqual(r.firebaseOk, 'متصل فعليًا بخدمة Firebase');
assert.strictEqual(r.offline, 'لا يوجد اتصال بالإنترنت');
assert.strictEqual(r.firebaseError, 'الشبكة متاحة لكن تعذر الوصول إلى Firebase');
assert.strictEqual(r.paused, 'متوقفة مؤقتًا لحماية البيانات');
assert.strictEqual(r.pending, 'توجد تغييرات محفوظة تنتظر المزامنة');
assert.strictEqual(r.uploading, 'جارٍ رفع البيانات');
assert.strictEqual(r.noInternet, 'بانتظار عودة الإنترنت — البيانات محفوظة محليًا');
console.log('Cloud status label behavior tests passed.');
NODE


# v2.11.5 regression: do not create a cloud revision for identical payloads.
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const src = fs.readFileSync('www/cloud-sync.js', 'utf8');
const match = src.match(/function decideUploadAction\([\s\S]*?\n}/);
assert(match, 'upload decision helper must exist');
const sandbox = {};
vm.runInNewContext(match[0] + `
result = {
  identicalEvenWithNewRevision: decideUploadAction('same','same',10,11),
  realChangeSameRevision: decideUploadAction('local','remote',10,10),
  changedCloudRevision: decideUploadAction('local','remote',10,11),
  noKnownRevision: decideUploadAction('local','remote',null,11)
};`, sandbox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(sandbox.result)), {
  identicalEvenWithNewRevision:'identical',
  realChangeSameRevision:'upload',
  changedCloudRevision:'conflict',
  noKnownRevision:'upload'
});
const uploader = src.slice(src.indexOf('async function uploadLocal('), src.indexOf('\nfunction showConflict', src.indexOf('async function uploadLocal(')));
assert(uploader.indexOf('getDocFromServer(cloudRef)') < uploader.indexOf('uploadParts(generation, parts)'), 'server comparison must precede chunk upload');
assert(uploader.includes("if (action === 'identical')"), 'identical payload must skip upload');
console.log('No-op cloud upload and conflict decision tests passed.');
NODE

# Initial transaction overpayments are allowed, while later debt payments remain bounded.
node <<'NODE'
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync('www/main.js', 'utf8');
for (const token of ['function saveUnitSale(){','function savePurchase(){','function updatePurchase(purchaseId){','function saveTraderSale(){','function updateTraderSale(saleId){']) {
  assert(src.includes(token), `missing transaction handler: ${token}`);
}
assert(!/if\s*\([^)]*paid\s*>\s*(?:price|total)/.test(src), 'purchase/sale amount upper cap remains');
assert(!/if\s*\([^)]*received\s*>\s*total/.test(src), 'trader sale received amount upper cap remains');
assert(src.includes("if(amount>d.balance+0.001)return toast('المبلغ أكبر من المتبقي على العميل'"), 'later customer debt payment cap must remain');
assert(src.includes('saleOverpayment:r(Math.max(0,paid-price))'), 'direct-sale overpayment must be stored');
assert(src.includes('saleOverpayment:r(Math.max(0,received-price))'), 'trader-sale overpayment must be stored');
assert(src.includes('function supplierBalance(id)'), 'supplier balance computation must remain');
const balance = src.slice(src.indexOf('function supplierBalance(id)'), src.indexOf('\nfunction suppliersPage', src.indexOf('function supplierBalance(id)')));
assert(balance.includes('-buys+buyPaid') && balance.includes('salesTotal-salesReceived'), 'supplier over/under-payment balance accounting changed');
console.log('Transaction overpayment and account-balance regression checks passed.');
NODE

# Exercise the actual uploadLocal handler with mocked Firestore to verify idempotency.
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const src = fs.readFileSync('www/cloud-sync.js', 'utf8');
const decision = src.match(/function decideUploadAction\([\s\S]*?\n}/);
const backfill = src.match(/async function rememberRemotePayloadHash\([\s\S]*?\n}/);
const start = src.indexOf('async function uploadLocal(');
const end = src.indexOf('\nfunction showConflict', start);
assert(decision && backfill && start >= 0 && end > start, 'upload implementation and decision helpers must exist');
const code = decision[0] + '\n' + backfill[0] + '\n' + src.slice(start, end);
async function run(local, remotePayload, knownRevision, remoteRevision, hasCachedHash=false) {
  let uploadedParts = 0, committed = 0, backfilled = 0, downloaded = 0, conflicts = 0, metadata = null;
  const remote = {revision:remoteRevision,generation:'previous-generation',chunkCount:1};
  if (hasCachedHash) remote.payloadHash = JSON.stringify(remotePayload);
  const localStorage = {items:new Map([['nageh_local_pending_sync_v1','pending']]),getItem(k){return this.items.get(k)||null},removeItem(k){this.items.delete(k)}};
  const tx = {
    async get(){return {exists:()=>true,data:()=>({revision:remoteRevision,generation:'previous-generation'})}},
    set(_ref,value){committed++;metadata=value},
    update(_ref,value){backfilled++;metadata={...metadata,...value}}
  };
  const sandbox = {
    currentUser:{uid:'test'}, busy:false, cloudReady:true, dirty:true, timer:null,
    knownRevision, inflightRevision:null, inflightGeneration:null, pendingCloud:{old:true}, protectionPaused:false, syncPhase:'idle', syncDetail:'', cloudStatusError:'',
    PENDING_KEY:'nageh_local_pending_sync_v1', cloudRef:{}, firestore:{}, localStorage,
    navigator:{onLine:true}, window:{}, Date, Math, Number,
    getDocFromServer:async()=>({exists:()=>true,data:()=>remote}),
    downloadPayload:async()=>{downloaded++;return remotePayload},
    payloadFromLocal:()=>local,
    payloadFingerprint:x=>JSON.stringify(x),
    payloadParts:()=>({parts:['serialized-local-payload']}),
    uploadParts:async()=>{uploadedParts++},
    runTransaction:async(_db,fn)=>{await fn(tx)},
    serverTimestamp:()=> 'server-time',
    cleanupOldGeneration:async()=>{},
    setMeta:x=>{metadata={...metadata,...x}},
    emitCloudStatus:()=>{}, showConflict:()=>{conflicts++}, showCloudNotice:()=>{},
    $:()=>null, setTimeout, clearTimeout
  };
  vm.runInNewContext(code, sandbox);
  const ok = await sandbox.uploadLocal(false);
  await new Promise(resolve=>setTimeout(resolve,0));
  return {ok,uploadedParts,committed,backfilled,downloaded,conflicts,knownRevision:sandbox.knownRevision,dirty:sandbox.dirty,phase:sandbox.syncPhase,pending:localStorage.getItem('nageh_local_pending_sync_v1'),metadata};
}
(async()=>{
  const same = await run({customer:[1]},{customer:[1]},4,5);
  assert.strictEqual(same.ok,true);
  assert.strictEqual(same.uploadedParts,0,'identical payload must not upload chunks');
  assert.strictEqual(same.committed,0,'identical payload must not create a new Firestore revision');
  assert.strictEqual(same.backfilled,1,'legacy cloud metadata should receive a fingerprint without changing revision');
  assert.strictEqual(same.downloaded,1,'legacy payload should only be downloaded to establish its first fingerprint');
  assert.strictEqual(same.knownRevision,5,'same payload should acknowledge the latest remote revision');
  assert.strictEqual(same.dirty,false);
  assert.strictEqual(same.pending,null);
  assert.strictEqual(same.phase,'synced');

  const cached = await run({customer:[1]},{customer:[1]},5,5,true);
  assert.strictEqual(cached.ok,true);
  assert.strictEqual(cached.downloaded,0,'cached cloud fingerprint should avoid downloading all payload chunks');
  assert.strictEqual(cached.uploadedParts,0);
  assert.strictEqual(cached.committed,0);

  const changed = await run({customer:[1,2]},{customer:[1]},5,5,true);
  assert.strictEqual(changed.ok,true);
  assert.strictEqual(changed.uploadedParts,1,'real local change should upload once');
  assert.strictEqual(changed.committed,1,'real local change should create one revision');
  assert.strictEqual(changed.downloaded,0,'current cloud fingerprint should avoid reading old chunks for real-change detection');
  assert.strictEqual(changed.metadata.payloadHash,JSON.stringify({customer:[1,2]}),'new revision should store the payload fingerprint atomically');
  assert.strictEqual(changed.knownRevision,6);
  assert.strictEqual(changed.dirty,false);
  assert.strictEqual(changed.phase,'synced');

  const conflict = await run({customer:[1,3]},{customer:[1]},4,5,true);
  assert.strictEqual(conflict.ok,false,'changed local data with a newer cloud revision must pause');
  assert.strictEqual(conflict.uploadedParts,0,'conflict must never overwrite a newer cloud revision');
  assert.strictEqual(conflict.conflicts,1);
  assert.strictEqual(conflict.phase,'paused');
  console.log('Actual uploadLocal idempotency and conflict simulations passed: unchanged data creates no revision, real changes upload once, and newer cloud revisions are protected.');
})().catch(e=>{console.error(e);process.exit(1)});
NODE

# Simulate actual initial transaction handlers with overpayments and verify linked cash entries.
node <<'NODE'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('www/main.js','utf8');
function extractLast(name){const start=src.lastIndexOf(`function ${name}(`);assert(start>=0,`missing ${name}`);let end=src.indexOf('\nfunction ',start+10);if(end<0)end=src.length;return src.slice(start,end)}
function makeData(){return {products:[{id:'p1',name:'موتوسيكل',qty:1}],suppliers:[{id:'s1',name:'التاجر'}],productUnits:[{id:'u1',productId:'p1',status:'available',stockCounted:true,cost:100}],purchases:[],supplierSales:[],stockMoves:[],cashMoves:[]}}
function base(fields,data){let id=0;return {db:data,V:k=>fields[k]??'',N:v=>Number(v||0),r:v=>Math.round(Number(v||0)*100)/100,uid:()=>`test-${++id}`,structuredClone,Date,get:(k,x)=>(data[k]||[]).find(z=>String(z.id)===String(x)),unitById:x=>(data.productUnits||[]).find(z=>String(z.id)===String(x)),findSupplierById:x=>(data.suppliers||[]).find(z=>String(z.id)===String(x)),sameSupplierId:(a,b)=>String(a)===String(b),unitIdentity:u=>u?.id||'unit',availableUnitCount:()=>2,isUnitInStock:u=>!!u&&u.status!=='sold'&&u.stockCounted!==false,syncMaterialUnitCount:()=>{},recordUnitStockMove:(u,type,date,note,extra={})=>data.stockMoves.push({id:`move-${++id}`,unitId:u.id,type,date,note,...extra}),normalizePaymentMethod:x=>x||'نقدي',ensureUnitInventoryMigration:()=>{},save:()=>true,log:()=>{},closeAll:()=>{},supplierDetail:()=>{},rerenderUnitsKeepingPosition:()=>{},materialUnitSummary:u=>u.id,toast:()=>{},setUnitSold:(u,d)=>{u.status='sold';Object.assign(u,d);u.stockCounted=true},syncIncomeMove:(sourceType,sourceId,opts)=>data.cashMoves.push({id:`cash-${++id}`,type:'in',sourceType,sourceId,...opts})}}
{
 const data=makeData(),box=base({psupplier:'s1',pproduct:'p1',ppunit:'u1',pcost:'100',ppaid:'150',pdate:'2026-12-26',pinvoice:'',pnotes:'',ppmethod:'نقدي'},data);vm.runInNewContext(extractLast('savePurchase'),box);box.savePurchase();assert.strictEqual(data.purchases[0].total,100);assert.strictEqual(data.purchases[0].paid,150);assert.strictEqual(data.cashMoves.length,1);assert.strictEqual(data.cashMoves[0].type,'out');assert.strictEqual(data.cashMoves[0].amount,150);
}
{
 const data=makeData(),box=base({tsupplier:'s1',tproduct:'p1',tunit:'u1',tprice:'100',treceived:'150',tdate:'2026-12-26',tinvoice:'',tnotes:'',tmethod:'نقدي'},data);vm.runInNewContext(extractLast('saveTraderSale'),box);box.saveTraderSale();assert.strictEqual(data.supplierSales[0].total,100);assert.strictEqual(data.supplierSales[0].received,150);assert.strictEqual(data.cashMoves.length,1);assert.strictEqual(data.cashMoves[0].type,'in');assert.strictEqual(data.cashMoves[0].amount,150);assert.strictEqual(data.productUnits[0].saleOverpayment,50);assert.strictEqual(data.productUnits[0].saleRemaining,0);
}
{
 const data=makeData(),box=base({usProduct:'p1',usUnit:'u1',usBuyer:'مشتري',usPhone:'0100',usDate:'2026-12-26',usPrice:'100',usPaid:'150',usInvoice:''},data);vm.runInNewContext(extractLast('saveUnitSale'),box);box.saveUnitSale();assert.strictEqual(data.productUnits[0].salePrice,100);assert.strictEqual(data.productUnits[0].salePaid,150);assert.strictEqual(data.productUnits[0].saleOverpayment,50);assert.strictEqual(data.productUnits[0].saleRemaining,0);assert.strictEqual(data.cashMoves.length,1);assert.strictEqual(data.cashMoves[0].amount,150);assert.strictEqual(data.cashMoves[0].type,'in');
}
console.log('Actual purchase and sale handler simulations passed: excess paid/received is stored correctly with one linked cash movement.');
NODE

# v2.12.0 comprehensive regression and behavioral tests
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const main = fs.readFileSync('www/main.js', 'utf8');
const sync = fs.readFileSync('www/cloud-sync.js', 'utf8');

const sliceFn = (name) => {
  const s = main.indexOf(`function ${name}(`);
  assert(s >= 0, `missing ${name}`);
  const e = main.indexOf('\nfunction ', s + 10);
  return main.slice(s, e > s ? e : main.length);
};

// 1) Overpayment displayed in unit cards, unit menu, and buyer details
assert(main.includes('function unitSaleOverpayment('), 'unitSaleOverpayment helper missing');
const ubd = sliceFn('unitBuyerDetails');
assert(ubd.includes('unitSaleOverpayment(u)') && ubd.includes('الزيادة المحصلة'), 'unitBuyerDetails must display overpayment');
const puc = sliceFn('productUnitCards');
assert(puc.includes('unitSaleOverpayment(u)') && puc.includes('الزيادة المحصلة'), 'productUnitCards must display overpayment');
const pum = sliceFn('productUnitMenu');
assert(pum.includes('unitSaleOverpayment(u)') && pum.includes('الزيادة المحصلة'), 'productUnitMenu must display overpayment');

// 2) updateUnitSalePayment & deleteUnitSalePayment respect discounts & update overpayment
const uusp = sliceFn('updateUnitSalePayment');
assert(uusp.includes('u.saleRemaining=unitSaleRemaining(u)') && uusp.includes('u.saleOverpayment=unitSaleOverpayment(u)'), 'updateUnitSalePayment must recompute remaining with discounts and overpayment');
const dusp = sliceFn('deleteUnitSalePayment');
assert(dusp.includes('u.saleRemaining=unitSaleRemaining(u)') && dusp.includes('u.saleOverpayment=unitSaleOverpayment(u)'), 'deleteUnitSalePayment must recompute remaining with discounts and overpayment');

// 3) Cloud sync fixes: inflight guard, targeted chunk delete, parallel uploads, server reads
assert(sync.includes('inflightRevision') && sync.includes('inflightGeneration'), 'cloud-sync must guard inflight commits');
assert(sync.includes('where(\'generation\', \'==\', oldGeneration)') && sync.includes('oldChunkCount'), 'cleanupOldGeneration must avoid full-collection scan');
assert(sync.includes('UPLOAD_CONCURRENCY'), 'uploadParts must batch uploads');
assert(!sync.slice(sync.indexOf('function showConflict('), sync.indexOf('function queueSync(')).includes('getDoc('), 'showConflict must use getDocFromServer');

// 4) Simulate unit payment deletion with discount + overpayment
{
  const unit = { id:'u1', status:'sold', soldTo:'أحمد', chassisNumber:'CH-1', salePrice:100, salePaid:150, saleRemaining:0, saleOverpayment:50, saleDiscounts:[{id:'d1',amount:20}], salePayments:[{id:'p1',amount:100,kind:'initial'},{id:'p2',amount:50,kind:'payment'}] };
  const data = { productUnits:[unit], cashMoves:[{id:'c1',sourceType:'unitSaleInitial',sourceId:'u1',amount:100},{id:'c2',sourceType:'unitSalePayment',sourceId:'p2',amount:50}] };
  const box = {
    db:data, structuredClone, Math, String, Number, Array, Object,
    r:v=>Math.round((v+Number.EPSILON)*100)/100,
    N:v=>Number(v)||0, sum:a=>a.reduce((t,n)=>t+Number(n||0),0),
    unitSaleDiscounts:u=>u.saleDiscounts||[], unitSaleDiscountTotal:u=>(u.saleDiscounts||[]).reduce((s,x)=>s+x.amount,0),
    unitSalePayments:u=>u.salePayments||[],
    removeIncomeMove:(st,sid)=>{data.cashMoves=data.cashMoves.filter(m=>!(m.sourceType===st&&m.sourceId===sid))},
    save:()=>true, log:()=>{}, closeAll:()=>{}, unitBuyerDetails:()=>{}, toast:()=>{}, restoreUnitSnapshot:()=>{}
  };
  const fnRem = main.slice(main.indexOf('function unitSaleRemaining('), main.indexOf('\nfunction unitSaleOverpayment('));
  const fnOv = main.slice(main.indexOf('function unitSaleOverpayment('), main.indexOf('\nfunction migrateLegacyUnitPaperData('));
  vm.runInNewContext(fnRem + '\n' + fnOv + '\n' + dusp, box);
  // Delete 50 -> paid=100, price=100, discount=20 -> remaining=0, overpayment=0
  box.deleteUnitSalePayment('u1', 'p2');
  assert.strictEqual(unit.salePaid, 100);
  assert.strictEqual(unit.saleRemaining, 0);
  assert.strictEqual(unit.saleOverpayment, 0);
  // Delete 100 -> paid=0, price=100, discount=20 -> remaining=80 (NOT 100!)
  box.deleteUnitSalePayment('u1', 'p1');
  assert.strictEqual(unit.salePaid, 0);
  assert.strictEqual(unit.saleRemaining, 80, 'remaining after delete must subtract discount');
  assert.strictEqual(unit.saleOverpayment, 0);
}

// 5) Simulate multi-wallet summary, transfer invariance & real P&L excluding transfers
{
  const data = {
    contracts:[{id:'k1',date:'2026-12-10',total:15000,cost:10000}],
    productUnits:[
      {id:'u1',productId:'p1',chassisNumber:'ABC123',status:'sold',saleSourceType:'unitSale',soldDate:'2026-12-12',salePrice:20000,cost:16000,saleDiscounts:[{amount:500}]},
      {id:'u2',productId:'p1',chassisNumber:'DEF456',status:'available',stockCounted:true,paperReceivedDate:'2026-12-01',paperStage:'ready',soldDate:''},
      {id:'u3',productId:'p1',chassisNumber:'GHI789',status:'available',stockCounted:true}
    ],
    supplierSales:[{id:'ss1',date:'2026-12-15',unitId:'u3',total:18000,price:18000}],
    creditSales:[], creditDiscounts:[],
    cashMoves:[
      {id:'m1',type:'in',amount:5000,date:'2026-12-26',method:'نقدي'},
      {id:'m2',type:'out',amount:1000,date:'2026-12-20',method:'نقدي'},
      {id:'m3',type:'out',sourceType:'walletTransfer',sourceId:'wt1',amount:2000,date:'2026-12-26',method:'نقدي'},
      {id:'m4',type:'in',sourceType:'walletTransfer',sourceId:'wt1',amount:2000,date:'2026-12-26',method:'تحويل كاش'},
      {id:'m5',type:'out',sourceType:'purchase',sourceId:'pu1',amount:16000,date:'2026-12-05',method:'تحويل بنكي'}
    ]
  };
  const v212Start = main.indexOf('/* =====================================================================\n * Nageh Showroom v2.12.0');
  assert(v212Start > 0, 'v2.12.0 block missing');
  const box = {
    db:data, PAYMENT_METHODS:['نقدي','تحويل كاش','تحويل انستا','تحويل بنكي'],
    S:()=>({currency:'ج.م',round:5,name:'معرض الناجح',waFooter:''}),
    N:v=>Number(v)||0, r:v=>Math.round((v+Number.EPSILON)*100)/100,
    sum:a=>a.reduce((t,n)=>t+Number(n||0),0),
    today:()=>'2026-12-26', inRange:(d,f,t)=>d>=f&&d<=t,
    esc:s=>String(s??''), normalizePaymentMethod:m=>m||'نقدي',
    cashMoveMethod:m=>m.method||'نقدي',
    unitById:id=>data.productUnits.find(u=>u.id===id)||null,
    get:(k,id)=>(data[k]||[]).find(x=>x.id===id)||null,
    disc:c=>(c.installments||[]).reduce((v,i)=>v+Number(i.discount||0)+Number(i.settlementDiscount||0)+(i.discountEntries||[]).reduce((z,x)=>z+Number(x.amount||0),0),0),
    unitSaleDiscountTotal:u=>(u.saleDiscounts||[]).reduce((s,x)=>s+x.amount,0),
    traderDiscountDirection:x=>x.direction==='forShowroom'?'forShowroom':'toTrader',
    V:id=>({icPrice:'30000',icDown:'6000',icMonths:'12',icRate:'20',icItem:'دايون'})[id]||'',
    localStorage:{getItem:()=>'[]',setItem:()=>{}},
    Math, Date, Number, String, Array, Object, Set, JSON, console
  };
  vm.runInNewContext(main.slice(v212Start), box);
  const wallets = box.walletSummaryRows();
  assert.strictEqual(wallets.find(w=>w.method==='نقدي').balance, 2000);
  assert.strictEqual(wallets.find(w=>w.method==='تحويل كاش').balance, 2000);
  const pnl = box.calcPeriodPnl('2026-12-01','2026-12-31');
  // instProfit=5000, directProfit=20000-500-16000=3500, traderProfit=18000-0=18000, opExpenses=1000 (excludes transfer & purchase!)
  assert.strictEqual(pnl.instProfit, 5000);
  assert.strictEqual(pnl.directProfit, 3500);
  assert.strictEqual(pnl.opExpenses, 1000);
  assert.strictEqual(pnl.netProfit, pnl.grossProfit - 1000);
  // Barcode SVG
  const svg = box.renderBarcodeSvg('ABC-123');
  assert(svg.includes('<svg') && svg.includes('<rect') && svg.includes('ABC-123'), 'barcode SVG must render valid bars');
  // Paperwork stages
  assert.strictEqual(box.unitPaperStage(data.productUnits[1]), 'ready');
  assert.strictEqual(box.unitPaperStage(data.productUnits[2]), 'not_received');
  // Installment quote: financed=24000, profit=4800, remainingTotal=28800, monthly=2400
  const q = box.computeInstallmentQuote();
  assert.strictEqual(q.financed, 24000);
  assert.strictEqual(q.profit, 4800);
  assert.strictEqual(q.monthly, 2400);
  assert.strictEqual(q.totalPayable, 34800);
}

// 6) Verify zero duplicate top-level declarations (when acorn is available)
try {
  const acorn = require('/tmp/jsparse/node_modules/acorn');
  const ast = acorn.parse(main, { ecmaVersion: 'latest', sourceType: 'script' });
  const topFns = ast.body.filter(n => n.type === 'FunctionDeclaration' && n.id);
  const names = new Set(topFns.map(n => n.id.name));
  assert.strictEqual(topFns.length, names.size, `Found ${topFns.length - names.size} duplicate top-level functions`);
} catch (e) {
  if (e.code !== 'MODULE_NOT_FOUND') throw e;
}

console.log('v2.12.0 checks passed: overpayment UI, payment/discount math, cloud-sync guards, multi-wallet treasury, barcode/stocktake, paperwork pipeline, P&L report, installment calculator, and zero duplicate functions.');
NODE

# v2.13.0 Emerald Green + Gold design system, Cairo font & unified Western digits checks
test -s www/fonts/cairo-arabic.woff2
test -s www/fonts/cairo-latin.woff2
grep -q "theme-color\" content=\"#065F46\"" www/index.html
grep -q "#065F46" www/styles.css
grep -q "#C59B27" www/styles.css
grep -q "#071912" www/styles.css
grep -q "#0D281E" www/styles.css
grep -q "#D4AF37" www/styles.css
grep -q "#F1F5F9" www/styles.css
grep -q "#94A3B8" www/styles.css
grep -q "tabular-nums" www/styles.css
grep -q "font-family: 'Cairo'" www/styles.css
! grep -q "ar-EG" www/main.js
! grep -q "#5362d4" www/cloud-sync.js
! grep -q "#5968d8" www/cloud-sync.js
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const main = fs.readFileSync('www/main.js', 'utf8');
const s = main.indexOf('const toLatinDigits=');
const e = main.indexOf('const today=', s);
assert(s >= 0 && e > s, 'digit/date helpers must exist');
const box = { N: x => Number(String(x).replace(/[٠-٩۰-۹]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c) >= 0 ? '٠١٢٣٤٥٦٧٨٩'.indexOf(c) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))), Date, String, Number, isNaN };
const res = vm.runInNewContext(main.slice(s, e) + '({toLatinDigits,fmtDateTime,fmt})', box);
assert.strictEqual(res.toLatinDigits('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'), '01234567890123456789');
assert.strictEqual(res.fmt(12345.5), '12,345.5');
const dt = res.fmtDateTime('2026-12-26T14:05:00Z');
assert(/^\d{4}\/\d{2}\/\d{2} \d{2}:\d{2}$/.test(dt), `fmtDateTime must use ASCII 0-9 format, got: ${dt}`);
console.log('v2.13.0 checks passed: Emerald+Gold light/dark palette, bundled Cairo font, tabular-nums, unified Western 0-9 digits, and cloud-sync restyle.');
NODE

# Multi-theme system checks (7 themes including sunshine, paper and charcoal + localStorage persistence)
for col in '#065F46' '#C59B27' '#071912' '#0D281E' '#F4F7FA' '#0F294A' '#D4AF37' '#081426' '#11223D' '#E5C158' '#FAF6F6' '#5E1224' '#1C060B' '#2E0C14' '#FAF7F2' '#3E2723' '#1A110E' '#2B1D19' '#FBBF24' '#3B434D' '#11161D' '#1B222B' '#B7833F'; do
  grep -qi "$col" www/styles.css || { echo "Missing color $col in styles.css"; exit 1; }
done
grep -q 'data-theme="emerald"' www/styles.css
grep -q 'data-theme="navy"' www/styles.css
grep -q 'data-theme="burgundy"' www/styles.css
grep -q 'data-theme="brown"' www/styles.css
grep -q 'data-theme="sunshine"' www/styles.css
grep -q 'data-theme="paper"' www/styles.css
grep -q 'data-theme="charcoal"' www/styles.css
grep -Fq "id:'charcoal'" www/main.js
grep -Fq 'html[data-theme="paper"].dark' www/styles.css
grep -q "icon:'sun'" www/main.js
grep -q "icon:'leaf'" www/main.js
grep -q 'theme-preview-icon' www/main.js
grep -q 'html\[data-theme\]:not(.dark) body #app .sym:not(.sm)' www/styles.css
grep -q 'الوضع النهاري الدائم' www/main.js
grep -q 'status-income' www/styles.css
grep -q 'nageh_theme_v1' www/index.html
grep -q 'nageh_dark_mode_v1' www/index.html
grep -q "charcoal:\['#343C46','#11161D'\]" www/index.html
grep -q 'مظهر التطبيق والثيمات' www/main.js
grep -q 'stock-alert-card' www/main.js
grep -q 'stock-alert-card' www/styles.css
grep -q 'logo-pill-bg' www/styles.css
node <<'NODE'
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const main = fs.readFileSync('www/main.js', 'utf8');
const s = main.indexOf("const THEME_KEY='nageh_theme_v1'");
const e = main.indexOf('const logo=', s);
assert(s >= 0 && e > s, 'theme helpers must exist');
const store = new Map();
const attrs = {};
const classes = new Set();
const meta = { content: '' };
const box = {
  localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)) },
  document: {
    documentElement: { setAttribute: (k, v) => { attrs[k] = v; }, classList: { toggle: (c, on) => on ? classes.add(c) : classes.delete(c) } },
    body: { setAttribute: (k, v) => { attrs['body-' + k] = v; }, classList: { toggle: (c, on) => on ? classes.add('body-' + c) : classes.delete('body-' + c) } },
    querySelector: () => ({ setAttribute: (_, v) => { meta.content = v; } })
  },
  appSettings: null,
  render: () => {},
  toast: () => {}
};
const appSettings = { dark: false };
box.S = () => appSettings;
let saveCalls = 0, cloudQueueCalls = 0;
box.save = () => { saveCalls++; };
box.nagehCloudQueue = () => { cloudQueueCalls++; };
appSettings.dark = true;
const api = vm.runInNewContext(main.slice(s, e) + '({APP_THEMES,getAppTheme,getAppDarkMode,initLocalAppearancePreferences,applyAppTheme,setAppTheme,setAppDarkMode})', box);
api.initLocalAppearancePreferences();
assert.strictEqual(store.get('nageh_dark_mode_v1'), '1', 'legacy night preference must migrate to device storage');
assert.strictEqual(Object.prototype.hasOwnProperty.call(appSettings, 'dark'), false, 'theme state must be removed from business settings');
assert.strictEqual(api.APP_THEMES.length, 7);
assert.strictEqual(api.APP_THEMES.find(x => x.id === 'charcoal').name, 'الرمادي الفحمي');
assert.strictEqual(api.APP_THEMES.find(x => x.id === 'charcoal').darkHeader, '#1B222B');
assert.strictEqual(api.APP_THEMES.find(x => x.id === 'sunshine').icon, 'sun');
assert.strictEqual(api.APP_THEMES.find(x => x.id === 'paper').icon, 'leaf');
assert.strictEqual(api.getAppTheme(), 'emerald', 'default theme must be emerald');
store.set('nageh_dark_mode_v1', '0');
api.setAppTheme('burgundy');
assert.strictEqual(store.get('nageh_theme_v1'), 'burgundy');
assert.strictEqual(attrs['data-theme'], 'burgundy');
assert.strictEqual(meta.content, '#5E1224');
api.applyAppTheme('burgundy', true);
assert.strictEqual(meta.content, '#1C060B');
assert.strictEqual(store.get('nageh_dark_mode_v1'), '1');
assert(classes.has('dark') && classes.has('body-dark'));
api.applyAppTheme('navy', false);
assert.strictEqual(meta.content, '#0F294A');
api.applyAppTheme('brown', true);
assert.strictEqual(meta.content, '#1A110E');
api.applyAppTheme('paper', false);
assert.strictEqual(meta.content, '#2E4F3E');
assert.strictEqual(attrs['body-data-theme'], 'paper');
api.applyAppTheme('paper', true);
assert.strictEqual(meta.content, '#201E1A');
assert(classes.has('dark') && classes.has('body-dark'));
api.applyAppTheme('charcoal', false);
assert.strictEqual(meta.content, '#343C46');
api.applyAppTheme('charcoal', true);
assert.strictEqual(meta.content, '#11161D');
api.applyAppTheme('sunshine', true);
assert.strictEqual(meta.content, '#0047AB', 'sunshine must always stay in daylight');
assert.strictEqual(store.get('nageh_dark_mode_v1'), '0', 'sunshine must persist daylight mode');
api.setAppDarkMode(true);
assert.strictEqual(store.get('nageh_dark_mode_v1'), '0', 'sunshine must reject night mode');
assert.strictEqual(saveCalls, 0, 'theme selection and night mode must not call business save');
assert.strictEqual(cloudQueueCalls, 0, 'theme selection and night mode must not queue cloud sync');
assert(!classes.has('dark') && !classes.has('body-dark'));
api.applyAppTheme('invalid-id', false);
assert.strictEqual(store.get('nageh_theme_v1'), 'emerald', 'invalid theme must fall back to emerald');
console.log('7-theme system behavioral checks passed: four royal themes, warm paper light/dark, charcoal light/dark, sunshine always-daylight, and localStorage persistence.');
NODE


# Local-only theme preferences and installment manual redistribution tests.
node <<'NODE'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const main=fs.readFileSync('www/main.js','utf8');
const start=main.indexOf('function installmentPlanKey');
const end=main.indexOf('\nfunction setDraftInstallmentAmount',start);
assert(start>=0&&end>start,'installment plan and redistribution helpers must exist');
const box={N:x=>Number(String(x??'').replace(/,/g,''))||0,r:x=>Math.round((x+Number.EPSILON)*100)/100,sum:a=>Math.round(a.reduce((t,n)=>t+n,0)*100)/100,draft:null};
vm.createContext(box);
vm.runInContext(main.slice(start,end),box);
box.draft={total:24000,advance:0,mode:'count',count:10,amount:0,period:'monthly',repeat:1,first:'2027-01-01',installments:Array.from({length:10},(_,i)=>({id:'i'+i,amount:2400}))};
const savedPlanKey=box.installmentPlanKey(box.draft);
box.draft.installments[1].amount=4000;box.draft.installments[1].amountLocked=true;
box.draft.installments[2].amount=4000;box.draft.installments[2].amountLocked=true;
assert.strictEqual(box.rebalanceDraftInstallments(),true);
assert.deepStrictEqual(Array.from(box.draft.installments, i=>i.amount),[2000,4000,4000,2000,2000,2000,2000,2000,2000,2000].map((v,i)=>i===0?2000:v));
assert.strictEqual(box.sum(box.draft.installments.map(i=>i.amount)),24000,'two manual 4000 installments must leave eight installments of 2000');
assert.strictEqual(box.draft.installments[1].amountLocked,true);
assert.strictEqual(box.installmentPlanKey(box.draft),savedPlanKey,'manual installment amounts must not invalidate the saved plan configuration');
box.draft.count=11;
assert.notStrictEqual(box.installmentPlanKey(box.draft),savedPlanKey,'changing the planned installment count must be detected');
box.draft.count=10;
box.draft.installments[1].amount=4000;box.draft.installments[1].amountLocked=true;
box.draft.installments[2].amountLocked=false;
assert.strictEqual(box.rebalanceDraftInstallments(),true);
assert.strictEqual(box.sum(box.draft.installments.map(i=>i.amount)),24000,'unlocking a month must preserve contract total');
assert.strictEqual(box.draft.installments[1].amount,4000,'a manually fixed installment must not move');
assert.strictEqual(box.draft.installments[2].amount,2222.23,'the first unlocked installment receives one of the remainder cents when the balance cannot divide evenly');
assert.strictEqual(box.draft.installments[0].amount,2222.23,'the first flexible installment receives a remainder cent');
assert.strictEqual(box.draft.installments[3].amount,2222.22,'later flexible installments differ by no more than one cent');
console.log('Manual installment amount locks, exact total preservation, and automatic redistribution tests passed.');
NODE
node <<'NODE'
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('www/cloud-sync.js','utf8');
const start=src.indexOf('function payloadFromLocal()');
const end=src.indexOf('\nfunction payloadParts',start);
assert(start>=0&&end>start,'cloud payload sanitizer must exist');
const box={window:{nagehGetDB:()=>({settings:{dark:true,currency:'ج.م'},customers:[{id:'c1'}],media:{large:'local'}})},structuredClone:x=>JSON.parse(JSON.stringify(x))};
vm.createContext(box);vm.runInContext(src.slice(start,end)+'\nresult=payloadFromLocal();',box);
assert.strictEqual(box.result.settings.dark,undefined,'appearance must be excluded from cloud data');
assert.strictEqual(box.result.settings.currency,'ج.م','business settings must remain cloud-synced');
assert.strictEqual(box.result.media,undefined,'existing media exclusion must remain intact');
assert.strictEqual(box.result.customers.length,1);
console.log('Cloud payload excludes device appearance while preserving business data.');
NODE
grep -q 'function planDueNotifications' www/main.js
for t in tests/*.test.js; do node "$t"; done
echo 'All checks passed.'

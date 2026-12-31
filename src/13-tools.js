function checkLocalDataHealth(){try{
    let raw=localStorage.getItem(KEY)||'';
    if(raw.length*2>3.8*1024*1024)setTimeout(()=>toast('تنبيه: حجم البيانات المحلية كبير، أنشئ نسخة احتياطية كاملة.',true),1200);
    for(let k of ['customers','guarantors','partners','contracts','cashMoves','suppliers','products','trustReceipts','tradeIns','logs','trash'])if(!Array.isArray(db[k])){db[k]=[];console.warn('Repaired data collection:',k)}
  }catch(e){console.warn('Data health check',e)}}
checkLocalDataHealth();
if(!dbLoadFailed&&db.media&&Object.keys(db.media).length)setTimeout(()=>migrateEmbeddedMediaToIndexedDB().catch(e=>{console.warn('Legacy media migration skipped',e);toast('تعذر فصل بعض الصور؛ احتفظ بنسخة احتياطية وراجع التخزين.',true)}),2200);
applyAppTheme(getAppTheme(),getAppDarkMode());
const favicon=document.createElement('link');
favicon.rel='icon';
favicon.type='image/png';
favicon.href='./logo.png';
document.head.append(favicon);
if(S().pinHash){lockPage();if(S().bioId&&bioOK())setTimeout(bioUnlock,400)}else render();
if(!S().firstSeen&&!S().pinHash){
  S().firstSeen=true;
  save();
  openSheet('حماية بياناتك',`<div class="center">${sym('cloud')}<p class="mut">يمكنك حفظ نسخة احتياطية من بياناتك واستعادتها عند الحاجة.</p></div>${btn('إدارة النسخ الاحتياطي','closeAll();backupSheet()','full')}<br><br><button class="mut full" onclick="closeAll()">لا، ربما لاحقاً</button>`,true)
}

(function(){
  let fix=()=>{if(document.getElementById('app')&&!document.querySelector('#app .credit[data-credit],.sheet .credit[data-credit]')&&!document.querySelector('.previewbg')){
      let d=document.createElement('div');
      d.className='fixedcredit';
      d.innerHTML=credit();
      document.getElementById('app').append(d)
    }};
  new MutationObserver(()=>{clearTimeout(window._cg);window._cg=setTimeout(fix,300)}).observe(document.body,{childList:true,subtree:true});
})();
setTimeout(()=>autoDailyBackup(false),1800);
if(dbLoadFailed)setTimeout(()=>openSheet('تعذر قراءة البيانات',`<p>البيانات المحفوظة تالفة، لذلك أوقفنا الحفظ حتى لا تُمسح. لا تحذف التطبيق. استعد نسخة احتياطية.</p>${btn('فتح النسخ الاحتياطي والاستعادة','backupSheet()','full')}<br><br>${btn('البدء ببيانات فارغة','confirmBox(\'ستبدأ من الصفر. هل أنت متأكد؟\',\'dbLoadFailed=false;save();closeAll();render()\')','out full')}`),600);
document.addEventListener('visibilitychange',()=>{
  handleLockVisibility();
  if(document.hidden){window.nagehFlushLocalMirror&&window.nagehFlushLocalMirror();autoDailyBackup(false,true)}
});
window.addEventListener('pagehide',()=>{
  if(S().pinHash&&S().lockOnBackground!==false)lockPendingOnResume=true;
  clearTimeout(lockIdleTimer);
  window.nagehFlushLocalMirror&&window.nagehFlushLocalMirror();
  autoDailyBackup(false,true)
});
['pointerdown','keydown','touchstart','click'].forEach(ev=>document.addEventListener(ev,appActivity,{passive:true,capture:true}));
window.addEventListener('pageshow',()=>{if(!document.hidden)handleLockVisibility()});
scheduleAppAutoLock();

// توحيد الأرقام 0-9 في كل البرنامج: المعروض والمكتوب والملصوق.
(function(){
  const HAS=/[٠-٩۰-۹٫٬]/;
  const latin=v=>toLatinDigits(v).replace(/٫/g,'.').replace(/٬/g,'');
  const numeric=el=>el.dataset&&el.dataset.num==='1';
  const clean=el=>{
    if(!['INPUT','TEXTAREA'].includes(el.tagName)||['file','checkbox','radio','password','date','color'].includes(el.type))return;
    let v=el.value;
    if(numeric(el))v=latin(v).replace(/[^0-9.\-]/g,''); else v=toLatinDigits(v);
    if(v!==el.value){
      const s=el.selectionStart;
      el.value=v;
      try{el.setSelectionRange(s,s)}catch(_){/* selection unsupported for input type */}
    }
  };
  const fix=el=>{
    if(el.nodeType===3){
      const t=el.nodeValue;
      if(HAS.test(t)&&/[٠-٩۰-۹]/.test(t)&&!['SCRIPT','STYLE','TEXTAREA'].includes(el.parentNode?.tagName))el.nodeValue=toLatinDigits(t);
      return
    }
    if(el.nodeType!==1)return;
    if(el.tagName==='INPUT'){
      // خانة number تعرض أرقاماً هندية مع اللغة العربية وتحذف المكتوب بها، لذلك نحولها إلى خانة نصية بلوحة أرقام.
      if(el.type==='number'){const v=el.value;el.type='text';el.inputMode='decimal';el.dataset.num='1';el.value=v}
      if(el.type==='date'||numeric(el)){el.lang='en-GB';el.dir='ltr';el.style.textAlign='right'}
      clean(el);
    }
    if(el.placeholder&&/[٠-٩۰-۹]/.test(el.placeholder))el.placeholder=toLatinDigits(el.placeholder);
    el.childNodes.forEach(fix);
  };
  document.addEventListener('input',e=>{if(e.target&&'value' in e.target)clean(e.target)},true);
  if(document.body){
    fix(document.body);
    new MutationObserver(list=>{for(const x of list){if(x.type==='characterData')fix(x.target);else x.addedNodes.forEach(fix)}}).observe(document.body,{childList:true,subtree:true,characterData:true})
  }
})();

// حجم العرض: عادي / كبير / أكبر
const FONT_SCALES=[['1','عادي'],['1.1','كبير'],['1.2','أكبر']];
function getFontScale(){try{const v=localStorage.getItem('nageh_font_scale_v1');return FONT_SCALES.some(x=>x[0]===v)?v:'1'}catch(_){return '1'}}
function setFontScale(v){
  try{localStorage.setItem('nageh_font_scale_v1',v)}catch(_){/* localStorage unavailable */}
  document.documentElement.style.zoom=getFontScale();
  render();
  toast('تم تغيير حجم العرض')
}
function fontScalePicker(){return `<div class="card"><b>حجم الخط والعرض</b><div class="tabs">${FONT_SCALES.map(([v,n])=>`<button class="chip ${getFontScale()===v?'on':''}" onclick="setFontScale('${v}')">${n}</button>`).join('')}</div></div>`}

/* =====================================================================
 * Nageh Showroom v2.12.0 — Core Fixes & 5 Major Feature Additions
 * 1) Multi-Wallet Treasury & Internal Transfers
 * 2) Chassis/Motor Scanner, Stocktake & Pure-SVG Code-39 Barcode Labels
 * 3) 5-Stage Paperwork & Licensing Pipeline
 * 4) Real Profit & Loss (P&L) Report + 6-Month SVG Comparison Chart
 * 5) Quick Installment Quote Calculator & Daily WhatsApp Collection Queue
 * + Storage Health Breakdown & Safe Log Trimming
 * ===================================================================== */

// ---------- Storage Health Breakdown & Safe Log Trim ----------
function storageUsageBreakdown() {
  let raw = '';
  try { raw = localStorage.getItem(KEY) || JSON.stringify(db || {}); } catch (_) { raw = ''; }
  const totalBytes = raw.length * 2; // UTF-16 approximate size in WebView localStorage
  const logsBytes = (() => { try { return JSON.stringify(db.logs || []).length * 2; } catch (_) { return 0; } })();
  const trashBytes = (() => { try { return JSON.stringify(db.trash || []).length * 2; } catch (_) { return 0; } })();
  let photoBytes = 0;
  try {
    const m = raw.match(/data:image\/[^"]+/g) || [];
    photoBytes = m.reduce((s, x) => s + x.length * 2, 0);
  } catch (e) { console.warn('Storage measurement skipped', e); }
  const dataBytes = Math.max(0, totalBytes - logsBytes - trashBytes - photoBytes);
  const limitBytes = 5 * 1024 * 1024;
  const pct = Math.min(100, Math.round((totalBytes / limitBytes) * 100));
  return { totalBytes, dataBytes, photoBytes, logsBytes, trashBytes, limitBytes, pct, logsCount: (db.logs || []).length, trashCount: (db.trash || []).length };
}
function fmtKB(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  return Math.max(0, Math.round(bytes / 1024)) + ' KB';
}
function storageHealthCard() {
  const s = storageUsageBreakdown();
  const barCls = s.pct >= 80 ? 'is-danger' : s.pct >= 60 ? 'is-warn' : 'is-ok';
  return `<div class="card v212-storage-card">
    <div class="row between"><b>مساحة التخزين المحلي المستخدمة</b><b class="${s.pct >= 80 ? 'red' : s.pct >= 60 ? 'orange' : 'green'}">${fmtKB(s.totalBytes)} (${s.pct}%)</b></div>
    <div class="v212-meter"><span class="${barCls}" style="width:${Math.max(2, s.pct)}%"></span></div>
    <div id="originStorageEstimate" class="small mut" style="margin-top:5px">سيظهر تقدير مساحة التطبيق الكلية عند دعم المتصفح له.</div>
    <div class="grid2 small" style="margin-top:8px">
      <div>بيانات المعرض: <b>${fmtKB(s.dataBytes)}</b></div>
      <div>الصور المصغّرة: <b>${fmtKB(s.photoBytes)}</b></div>
      <div>سجل العمليات (${s.logsCount}): <b>${fmtKB(s.logsBytes)}</b></div>
      <div>سلة المحذوفات (${s.trashCount}): <b>${fmtKB(s.trashBytes)}</b></div>
    </div>
    ${s.logsCount > 200 ? `<div style="margin-top:10px">${btn('تنظيف السجلات القديمة (الاحتفاظ بآخر 200 سجل)', 'trimOldLogsPrompt()', 'out small full')}</div>` : ''}
  </div>`;
}
async function refreshOriginStorageEstimate(){
  const el=document.getElementById('originStorageEstimate');
  if(!el)return;
  try{
    if(!navigator.storage||typeof navigator.storage.estimate!=='function'){
      el.textContent='قياس مساحة IndexedDB غير متاح في هذا المتصفح؛ التفصيل أعلاه يخص LocalStorage فقط.';
      return;
    }
    const estimate=await navigator.storage.estimate();
    if(!el.isConnected)return;
    const usage=Number(estimate.usage||0),quota=Number(estimate.quota||0);
    el.textContent=quota?`الاستخدام الكلي للتطبيق (يشمل الصور وIndexedDB): ${fmtKB(usage)} من ${fmtKB(quota)} — ${Math.min(100,Math.round(usage/quota*100))}%`:`الاستخدام الكلي للتطبيق: ${fmtKB(usage)} (السعة غير محددة)`;
  }catch(e){el.textContent='تعذر قياس مساحة التخزين الكلية؛ لم تتأثر البيانات.'}
}
function trimOldLogsPrompt() {
  const count = (db.logs || []).length;
  if (count <= 200) return toast('سجل العمليات خفيف بالفعل ولا يحتاج تنظيفًا');
  confirmBox(`سيتم حذف ${count - 200} سجلًا قديمًا من سجل العمليات فقط (دون المساس بأي فاتورة أو عقد أو حركة مالية) والاحتفاظ بآخر 200 سجل. هل تريد المتابعة؟`, 'trimOldLogs()');
}
function trimOldLogs() {
  if (!Array.isArray(db.logs) || db.logs.length <= 200) { closeSheet(); return toast('لا توجد سجلات زائدة'); }
  const oldLogs = db.logs.slice();
  db.logs = db.logs.slice(0, 200);
  if (!save()) { db.logs = oldLogs; return toast('تعذر حفظ التنظيف', true); }
  closeAll();
  backupSheet();
  toast(`تم حذف ${oldLogs.length - 200} سجلًا قديمًا وتوفير المساحة`);
}

// ---------- 1) Multi-Wallet Treasury & Internal Transfers ----------
function walletSummaryRows() {
  const moves = Array.isArray(db.cashMoves) ? db.cashMoves : [];
  const tm = today();
  return PAYMENT_METHODS.map(method => {
    let inc = 0, out = 0, todayIn = 0, todayOut = 0, count = 0;
    for (const x of moves) {
      if (cashMoveMethod(x) !== method) continue;
      count++;
      const amt = N(x.amount);
      if (x.type === 'in') { inc += amt; if (x.date === tm) todayIn += amt; }
      else { out += amt; if (x.date === tm) todayOut += amt; }
    }
    return { method, inc: r(inc), out: r(out), balance: r(inc - out), todayIn: r(todayIn), todayOut: r(todayOut), count };
  });
}
function walletBalance(method) {
  const target = normalizePaymentMethod(method);
  const row = walletSummaryRows().find(w => w.method === target);
  return row ? row.balance : 0;
}
function filterCashByWallet(method) {
  if (typeof cashMethodFilter !== 'undefined') cashMethodFilter = cashMethodFilter === method ? 'الكل' : method;
  else {
    const sel = document.querySelector('select[onchange*="cashMethod"]');
    if (sel) { sel.value = sel.value === method ? 'الكل' : method; sel.dispatchEvent(new Event('change')); return; }
  }
  render();
}
function renderWalletCards() {
  const rows = walletSummaryRows();
  const icons = { 'نقدي': 'money', 'تحويل كاش': 'phone', 'تحويل انستا': 'refresh', 'تحويل بنكي': 'wallet' };
  const activeMethod = typeof cashMethodFilter !== 'undefined' ? cashMethodFilter : '';
  return `<section class="v212-wallet-wrap">
    <div class="cash-section-heading"><div><b>أرصدة الخزن والحسابات</b><small>كل طريقة دفع برصيد منفصل — اضغط للتصفية</small></div><button class="chip soft small" onclick="walletTransferForm()">${I('swap')}<span>تحويل داخلي</span></button></div>
    <div class="v212-wallet-grid">${rows.map(w => {
      const cls = w.balance > 0 ? 'green' : w.balance < 0 ? 'red' : 'mut';
      const isOn = activeMethod === w.method;
      return `<button type="button" class="v212-wallet-card ${isOn ? 'is-active' : ''}" onclick="filterCashByWallet('${esc(w.method)}')">
        <div class="row between"><span class="v212-wallet-ico">${I(icons[w.method] || 'wallet')}</span><small class="mut">${w.count} حركة</small></div>
        <div class="v212-wallet-name">${esc(w.method)}</div>
        <b class="v212-wallet-bal ${cls}">${fmt(w.balance)} <small>${esc(S().currency)}</small></b>
        <div class="v212-wallet-today">اليوم: <span class="green">+${fmt(w.todayIn)}</span> / <span class="red">−${fmt(w.todayOut)}</span></div>
      </button>`;
    }).join('')}</div>
  </section>`;
}
function walletTransferForm(defaultFrom = 'نقدي') {
  const from = normalizePaymentMethod(defaultFrom);
  const to = PAYMENT_METHODS.find(m => m !== from) || 'تحويل كاش';
  openSheet('تحويل داخلي بين الخزن', `<div class="tile small mut">انقل مبلغًا بين خزنتين (مثلاً من النقدي إلى فودافون كاش أو البنك). يسجل التطبيق قيد صرف وقيد إيراد مرتبطين معًا بحيث يظل إجمالي رصيد المعرض ثابتًا ودقيقًا.</div>
    <label class="field"><span>من خزنة</span><select id="wtFrom" onchange="document.getElementById('wtFromBal').textContent=fmt(walletBalance(this.value))">${PAYMENT_METHODS.map(v => `<option value="${v}" ${v === from ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <div class="small mut" style="margin:-6px 2px 8px">الرصيد المتاح في المصدر: <b id="wtFromBal" class="blue">${fmt(walletBalance(from))}</b> ${esc(S().currency)}</div>
    <label class="field"><span>إلى خزنة</span><select id="wtTo">${PAYMENT_METHODS.map(v => `<option value="${v}" ${v === to ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    ${field('wtAmount', 'المبلغ المحوّل', '', 'number', 'المبلغ المحوّل')}
    ${field('wtDate', 'تاريخ التحويل', today(), 'date', 'التاريخ')}
    ${field('wtNote', 'ملاحظات (اختياري)', '', 'textarea', 'ملاحظات')}
    ${btn('تنفيذ التحويل بين الخزن', 'saveWalletTransfer()', 'full')}`);
}
function saveWalletTransfer() {
  const from = normalizePaymentMethod(V('wtFrom'));
  const to = normalizePaymentMethod(V('wtTo'));
  const amount = r(N(V('wtAmount')));
  const date = V('wtDate') || today();
  const note = V('wtNote').trim();
  if (from === to) return toast('اختر خزنتين مختلفتين للتحويل', true);
  if (amount <= 0) return toast('أدخل مبلغًا صحيحًا أكبر من صفر', true);
  const transferId = 'wt_' + uid();
  const now = new Date().toISOString();
  const oldCash = (db.cashMoves || []).slice();
  db.cashMoves = db.cashMoves || [];
  db.cashMoves.push({
    id: uid(), type: 'out', sourceType: 'walletTransfer', sourceId: transferId, transferId,
    title: `تحويل من ${from} إلى ${to}`, category: 'تحويل داخلي',
    amount, date, method: from, notes: methodNote(from, note || `تحويل إلى ${to}`), created: now
  });
  db.cashMoves.push({
    id: uid(), type: 'in', sourceType: 'walletTransfer', sourceId: transferId, transferId,
    title: `استلام تحويل من ${from} إلى ${to}`, category: 'تحويل داخلي',
    amount, date, method: to, notes: methodNote(to, note || `تحويل من ${from}`), created: now
  });
  if (!save()) { db.cashMoves = oldCash; return toast('تعذر حفظ التحويل', true); }
  log('تحويل بين الخزن', `${from} ← ${to}${note ? ' — ' + note : ''}`, amount, 'الخزينة');
  closeAll();
  render();
  toast(`تم تحويل ${fmt(amount)} ${S().currency} من ${from} إلى ${to}`);
}
function deleteWalletTransfer(transferId) {
  const matches = (db.cashMoves || []).filter(x => x.sourceType === 'walletTransfer' && String(x.sourceId || x.transferId || x.id) === String(transferId));
  if (!matches.length) return toast('التحويل غير موجود', true);
  confirmBox(`هل تريد حذف طرفي التحويل الداخلي معًا (${fmt(matches[0].amount)} ${esc(S().currency)})؟ سيتم حفظهما في سلة المحذوفات.`, `confirmDeleteWalletTransfer('${esc(transferId)}')`);
}
function confirmDeleteWalletTransfer(transferId) {
  const matches = (db.cashMoves || []).filter(x => x.sourceType === 'walletTransfer' && String(x.sourceId || x.transferId || x.id) === String(transferId));
  if (!matches.length) return closeSheet();
  const oldCash = (db.cashMoves || []).slice(), oldTrash = (db.trash || []).slice();
  db.trash = db.trash || [];
  db.trash.unshift({ id: uid(), k: 'cashMoves', x: matches[0], cash: matches.slice(1), date: today() });
  db.cashMoves = (db.cashMoves || []).filter(x => !(x.sourceType === 'walletTransfer' && String(x.sourceId || x.transferId || x.id) === String(transferId)));
  if (!save()) { db.cashMoves = oldCash; db.trash = oldTrash; return toast('تعذر حذف التحويل', true); }
  log('حذف تحويل بين الخزن', matches[0].title || '', -N(matches[0].amount), 'الخزينة');
  closeAll();
  render();
  toast('تم حذف طرفي التحويل الداخلي بنجاح');
}

// ---------- 2) Code-39 Barcode SVG, Camera Scanner & Quick Stocktake ----------
const CODE39_MAP = {
  '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
  'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
  'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
  'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn',
  '$':'nwnwnwnnn','/':'nwnwnnnwn','+':'nwnnnwnwn','%':'nnnwnwnwn'
};
function normalizeBarcodeText(text) {
  return String(text || '').toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '').trim();
}
function renderBarcodeSvg(text, height = 56) {
  const clean = normalizeBarcodeText(text);
  if (!clean) return '';
  const encoded = `*${clean}*`;
  const narrow = 2, wide = 5, gap = 2;
  let x = 8, rects = '';
  for (let i = 0; i < encoded.length; i++) {
    const pattern = CODE39_MAP[encoded[i]];
    if (!pattern) continue;
    for (let j = 0; j < pattern.length; j++) {
      const w = pattern[j] === 'w' ? wide : narrow;
      if (j % 2 === 0) rects += `<rect x="${x}" y="4" width="${w}" height="${height}" fill="#071912"/>`;
      x += w;
    }
    x += gap;
  }
  const totalW = x + 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${height + 24}" width="100%" style="max-width:360px;height:auto;background:#fff;border-radius:8px" role="img" aria-label="باركود ${esc(clean)}">${rects}<text x="${totalW / 2}" y="${height + 19}" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#071912">${esc(clean)}</text></svg>`;
}
function unitBarcodeLabel(id) {
  const u = unitById(id);
  if (!u) return toast('الوحدة غير موجودة', true);
  const code = normalizeBarcodeText(u.chassisNumber || u.engineNumber || u.id);
  const prodName = get('products', u.productId)?.name || u.productName || 'وحدة';
  const html = `<div class="v212-label-box">
    <div class="v212-label-brand">معرض الناجح</div>
    <div class="v212-label-prod">${esc(prodName)}${u.model ? ' — ' + esc(u.model) : ''}</div>
    <div class="v212-label-code">${renderBarcodeSvg(code, 64)}</div>
    <div class="v212-label-meta">
      <div>الشاسيه: <b>${esc(u.chassisNumber || '—')}</b></div>
      <div>الموتور: <b>${esc(u.engineNumber || '—')}</b></div>
      ${u.color ? `<div>اللون: <b>${esc(u.color)}</b></div>` : ''}
      ${u.expectedSalePrice ? `<div>السعر المتوقع: <b>${fmt(u.expectedSalePrice)} ${esc(S().currency)}</b></div>` : ''}
    </div>
  </div>`;
  openSheet('ملصق باركود الوحدة', `${html}<div style="margin-top:12px" class="grid2">${btn('طباعة الملصق', `printUnitBarcodeLabel('${esc(u.id)}')`, 'full')}${btn('نسخ رقم الشاسيه', `copySimpleText('${esc(u.chassisNumber || u.engineNumber || u.id)}')`, 'out full')}</div>`);
}
function copySimpleText(t) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(String(t)).then(() => toast('تم النسخ')).catch(() => toast('تعذر النسخ', true));
  else toast('النسخ غير مدعوم على هذا الجهاز', true);
}
function printUnitBarcodeLabel(id) {
  const u = unitById(id);
  if (!u) return;
  const code = normalizeBarcodeText(u.chassisNumber || u.engineNumber || u.id);
  const prodName = get('products', u.productId)?.name || u.productName || 'وحدة';
  const docHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ملصق ${esc(code)}</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;margin:16px;display:flex;justify-content:center}.lbl{border:2px solid #065F46;border-radius:10px;padding:14px 18px;width:300px;text-align:center}.b{font-weight:800;font-size:17px;color:#065F46}.p{margin:4px 0 8px;font-size:13px;color:#334155}.m{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:11px;margin-top:8px;text-align:right}</style></head><body><div class="lbl"><div class="b">معرض الناجح</div><div class="p">${esc(prodName)}${u.model ? ' — ' + esc(u.model) : ''}</div>${renderBarcodeSvg(code, 58)}<div class="m"><div>الشاسيه: <b>${esc(u.chassisNumber || '—')}</b></div><div>الموتور: <b>${esc(u.engineNumber || '—')}</b></div><div>اللون: <b>${esc(u.color || '—')}</b></div><div>الحالة: <b>${u.status === 'sold' ? 'مباعة' : 'متاحة'}</b></div></div></div></body></html>`;
  if (typeof showPrintDocument === 'function') showPrintDocument(docHtml, `ملصق ${code}`);
  else window.print();
}

let __nagehScanStream = null;
let __nagehScanTimer = null;
function stopActiveScanner() {
  if (__nagehScanTimer) { clearInterval(__nagehScanTimer); __nagehScanTimer = null; }
  if (__nagehScanStream) {
    try { __nagehScanStream.getTracks().forEach(t => t.stop()); } catch (e) { console.warn('Scanner stop failed', e); }
    __nagehScanStream = null;
  }
}
function findUnitByCode(code) {
  const q = globalSearchNorm(code).replace(/\s+/g, '');
  if (!q) return null;
  const units=db.productUnits||[];
  const compact=value=>globalSearchNorm(value).replace(/\s+/g,'');
  return units.find(u=>compact(u.chassisNumber)===q||compact(u.engineNumber)===q||compact(u.id)===q)
    ||units.find(u=>compact(u.chassisNumber).includes(q)||compact(u.engineNumber).includes(q))||null;
}
function openQuickChassisScan() {
  openChassisScanner(code => {
    const u = findUnitByCode(code);
    if (!u) return toast(`لم يتم العثور على وحدة مطابقة للرقم: ${code}`, true);
    closeAll();
    productUnitMenu(u.id);
    toast(`تم العثور على الوحدة: ${u.chassisNumber || u.engineNumber}`);
  }, 'البحث السريع عن وحدة بالكاميرا أو الرقم');
}
function openChassisScanner(onResult, title = 'مسح رقم الشاسيه / الباركود') {
  stopActiveScanner();
  window.__nagehScanCallback = onResult;
  const hasDetector = typeof window.BarcodeDetector === 'function';
  const hasCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  openSheet(title, `<div class="v212-scan-box">
    ${hasDetector && hasCam
      ? `<video id="v212ScanVideo" autoplay playsinline muted class="v212-scan-video"></video><div class="small mut center" id="v212ScanStatus">جارٍ تشغيل الكاميرا… وجّهها نحو الباركود أو QR</div>`
      : `<div class="tile small mut center">المسح المباشر بالكاميرا غير متاح على هذا المتصفح/النظام؛ يمكنك إدخال رقم الشاسيه أو الموتور يدويًا أو باستخدام قارئ الباركود الخارجي فورًا.</div>`}
    <div style="margin-top:10px">${field('v212ScanManual', 'رقم الشاسيه أو الموتور', '', 'text', 'أو اكتب / الصق الرقم هنا')}</div>
    <div class="grid2">${btn('تأكيد الرقم', 'submitManualScan()', 'full')}${btn('إغلاق الكاميرا', 'stopActiveScanner();closeSheet()', 'out full')}</div>
  </div>`);
  const inp = document.getElementById('v212ScanManual');
  if (inp) {
    inp.focus();
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitManualScan(); } });
  }
  if (hasDetector && hasCam) startCameraBarcodeLoop();
}
function submitManualScan() {
  const code = String(V('v212ScanManual') || '').trim();
  if (!code) return toast('أدخل رقم الشاسيه أو الموتور أولاً', true);
  stopActiveScanner();
  const cb = window.__nagehScanCallback;
  if (typeof cb === 'function') cb(code);
}
async function startCameraBarcodeLoop() {
  const video = document.getElementById('v212ScanVideo');
  const status = document.getElementById('v212ScanStatus');
  if (!video) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    __nagehScanStream = stream;
    video.srcObject = stream;
    await video.play();
    const detector = new window.BarcodeDetector({ formats: ['code_128', 'code_39', 'ean_13', 'ean_8', 'qr_code', 'codabar'] });
    if (status) status.textContent = 'الكاميرا جاهزة — وجّهها نحو الباركود';
    __nagehScanTimer = setInterval(async () => {
      if (!document.getElementById('v212ScanVideo')) { stopActiveScanner(); return; }
      try {
        const codes = await detector.detect(video);
        if (codes && codes.length && codes[0].rawValue) {
          const val = String(codes[0].rawValue).trim();
          stopActiveScanner();
          const cb = window.__nagehScanCallback;
          if (typeof cb === 'function') cb(val);
        }
      } catch (e) { console.debug('Barcode frame skipped', e); }
    }, 350);
  } catch (e) {
    if (status) status.textContent = 'تعذر فتح الكاميرا — استخدم الإدخال اليدوي بالأسفل.';
  }
}

// Persistent Stocktake Session
const STOCKTAKE_KEY = 'nageh_stocktake_v1';
function loadStocktakeList() { try { const a = JSON.parse(localStorage.getItem(STOCKTAKE_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
function saveStocktakeList(list) { try { localStorage.setItem(STOCKTAKE_KEY, JSON.stringify(list)); } catch (e) { console.warn('Stocktake save failed', e); } }
function stocktakeClassify() {
  const scanned = loadStocktakeList();
  const inStockUnits = (db.productUnits || []).filter(isUnitInStock);
  const foundIds = new Set();
  const matched = [], soldScanned = [], unknown = [];
  for (const item of scanned) {
    const u = findUnitByCode(item.code);
    if (!u) unknown.push(item);
    else if (isUnitInStock(u)) {
      if (!foundIds.has(u.id)) { foundIds.add(u.id); matched.push({ item, u }); }
    } else soldScanned.push({ item, u });
  }
  const missing = inStockUnits.filter(u => !foundIds.has(u.id));
  return { scanned, inStockUnits, matched, missing, soldScanned, unknown };
}
function addStocktakeCode(raw) {
  const code = String(raw || '').trim();
  if (!code) return toast('أدخل رقم الشاسيه أو الموتور', true);
  const list = loadStocktakeList();
  const norm = code.toLowerCase().replace(/\s+/g, '');
  if (list.some(x => x.code.toLowerCase().replace(/\s+/g, '') === norm)) return toast('تم مسح هذا الرقم بالفعل في الجرد الحالي');
  list.unshift({ code, at: new Date().toISOString() });
  saveStocktakeList(list);
  const u = findUnitByCode(code);
  if (!u) toast(`رقم غير مسجل: ${code}`, true);
  else if (!isUnitInStock(u)) toast(`تنبيه: الوحدة مسجلة كمباعة! (${u.chassisNumber || code})`, true);
  else toast(`تمت مطابقة الوحدة: ${u.chassisNumber || u.engineNumber}`);
  if (view === 'stocktake') render();
}
function removeStocktakeCode(code) {
  const list = loadStocktakeList().filter(x => x.code !== code);
  saveStocktakeList(list); render();
}
function clearStocktakeSession() {
  saveStocktakeList([]); closeSheet(); render(); toast('تم بدء جلسة جرد جديدة');
}
function stocktakePage() {
  ensureUnitInventoryMigration();
  const st = stocktakeClassify();
  const unitName = u => `${esc(get('products', u.productId)?.name || u.productName || 'وحدة')} — ${esc(u.chassisNumber || u.engineNumber || u.id)}`;
  page(header('الجرد الفعلي والباركود', ib('camera', `openChassisScanner(c=>{closeSheet();addStocktakeCode(c);},'مسح وحدة للجرد')`, 'مسح بالكاميرا') + ib('printer', 'printStocktakeReport()', 'طباعة المحضر'), "go('units')"),
    `<section class="v212-hero">
      <div class="row between"><div><small>جلسة الجرد الحالية</small><h2>${st.matched.length} / ${st.inStockUnits.length} <span>وحدة مطابقة</span></h2><p>امسح رقم الشاسيه أو الموتور بالكاميرا أو اكتبه لإجراء جرد فوري.</p></div><div class="cash-hero-mark">${I('box')}</div></div>
      <div class="grid2" style="margin-top:10px">
        ${btn('مسح بالكاميرا', `openChassisScanner(c=>{closeSheet();addStocktakeCode(c);},'مسح وحدة للجرد')`, 'full')}
        ${btn('جرد جديد (مسح القائمة)', `confirmBox('هل تريد تصفير الجلسة الحالية وبدء جرد جديد؟','clearStocktakeSession()')`, 'out full')}
      </div>
    </section>
    <div class="card">
      <div class="row" style="gap:8px"><input id="stInput" class="search" style="margin:0;flex:1" placeholder="اكتب رقم الشاسيه أو الموتور ثم Enter" onkeydown="if(event.key==='Enter'){addStocktakeCode(this.value);this.value='';}"><button class="btn" onclick="let i=document.getElementById('stInput');addStocktakeCode(i.value);i.value=''">إضافة</button></div>
    </div>
    <div class="grid2">
      ${stat('مطابق وموجود', st.matched.length, 'green')}
      ${stat('ناقص / لم يُمسح', st.missing.length, st.missing.length ? 'red' : 'green')}
      ${stat('ممسوح لكن مباع', st.soldScanned.length, st.soldScanned.length ? 'orange' : 'mut')}
      ${stat('غير مسجل بالنظام', st.unknown.length, st.unknown.length ? 'red' : 'mut')}
    </div>
    ${st.missing.length ? `<div class="card"><b class="red">وحدات متاحة في النظام ولم تُمسح (${st.missing.length})</b>${st.missing.slice(0, 60).map(u => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${unitName(u)}</span><button class="chip soft small" onclick="addStocktakeCode('${esc(u.chassisNumber || u.engineNumber || u.id)}')">تأكيد وجودها</button></div>`).join('')}</div>` : `<div class="card center green"><b>ممتاز! كل الوحدات المتاحة مطابقة وموجودة.</b></div>`}
    ${st.soldScanned.length ? `<div class="card"><b class="orange">تنبيه: وحدات ممسوحة لكنها مسجلة كمباعة (${st.soldScanned.length})</b>${st.soldScanned.map(x => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${unitName(x.u)} (${esc(x.u.soldTo || '—')})</span><button class="ic" onclick="removeStocktakeCode('${esc(x.item.code)}')">${I('close')}</button></div>`).join('')}</div>` : ''}
    ${st.unknown.length ? `<div class="card"><b class="red">أرقام غير مسجلة في النظام (${st.unknown.length})</b>${st.unknown.map(x => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${esc(x.code)}</span><button class="ic" onclick="removeStocktakeCode('${esc(x.code)}')">${I('close')}</button></div>`).join('')}</div>` : ''}
    ${st.matched.length ? `<div class="card"><b class="green">تم التحقق منها (${st.matched.length})</b>${st.matched.slice(0, 60).map(x => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${unitName(x.u)}</span><button class="ic" onclick="removeStocktakeCode('${esc(x.item.code)}')">${I('close')}</button></div>`).join('')}</div>` : ''}`);
}
function printStocktakeReport() {
  const st = stocktakeClassify();
  const rowsHtml = (arr, fn) => arr.length ? arr.map((x, i) => `<tr><td>${i + 1}</td>${fn(x)}</tr>`).join('') : '<tr><td colspan="4" style="text-align:center;color:#777">لا يوجد</td></tr>';
  const docHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>محضر الجرد الفعلي</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;padding:18px;color:#172033}h1,h2{color:#065F46}table{width:100%;border-collapse:collapse;margin:10px 0 18px}th,td{border:1px solid #cbd5e1;padding:6px 8px;font-size:12px}th{background:#f1f5f9}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.box{border:1px solid #cbd5e1;border-radius:8px;padding:10px;text-align:center}</style></head><body><h1>محضر الجرد الفعلي — معرض الناجح</h1><p>التاريخ: ${dateStr(today())}</p><div class="grid"><div class="box"><div>المتاح بالنظام</div><b>${st.inStockUnits.length}</b></div><div class="box"><div>مطابق</div><b>${st.matched.length}</b></div><div class="box"><div>ناقص</div><b>${st.missing.length}</b></div><div class="box"><div>غير مسجل</div><b>${st.unknown.length}</b></div></div><h2>1) الوحدات الناقصة (${st.missing.length})</h2><table><thead><tr><th>#</th><th>المادة</th><th>الشاسيه</th><th>الموتور</th></tr></thead><tbody>${rowsHtml(st.missing, u => `<td>${esc(get('products', u.productId)?.name || u.productName || '')}</td><td>${esc(u.chassisNumber || '—')}</td><td>${esc(u.engineNumber || '—')}</td>`)}</tbody></table><h2>2) الوحدات المطابقة (${st.matched.length})</h2><table><thead><tr><th>#</th><th>المادة</th><th>الشاسيه</th><th>الموتور</th></tr></thead><tbody>${rowsHtml(st.matched, x => `<td>${esc(get('products', x.u.productId)?.name || x.u.productName || '')}</td><td>${esc(x.u.chassisNumber || '—')}</td><td>${esc(x.u.engineNumber || '—')}</td>`)}</tbody></table><h2>3) غير مسجلة (${st.unknown.length})</h2><table><thead><tr><th>#</th><th colspan="3">الرقم الممسوح</th></tr></thead><tbody>${rowsHtml(st.unknown, x => `<td colspan="3">${esc(x.code)}</td>`)}</tbody></table></body></html>`;
  if (typeof showPrintDocument === 'function') showPrintDocument(docHtml, 'محضر الجرد الفعلي');
  else window.print();
}

// ---------- 3) 5-Stage Paperwork & Licensing Pipeline ----------
const PAPER_STAGES = [
  { key: 'not_received', label: 'لم يُستلم', color: 'red' },
  { key: 'in_showroom', label: 'في المعرض', color: 'orange' },
  { key: 'processing', label: 'تحت التجهيز', color: 'blue' },
  { key: 'ready', label: 'جاهز للتسليم', color: 'gold' },
  { key: 'delivered', label: 'تم التسليم', color: 'green' }
];
function unitPaperStage(u) {
  if (!u) return 'not_received';
  if (u.paperDeliveredDate) return 'delivered';
  if (u.paperStage === 'ready') return 'ready';
  if (u.paperStage === 'processing') return 'processing';
  if (u.paperReceivedDate) return 'in_showroom';
  return 'not_received';
}
function unitPaperStageInfo(u) {
  const key = unitPaperStage(u);
  return PAPER_STAGES.find(s => s.key === key) || PAPER_STAGES[0];
}
function isPaperOverdue(u, days = 14) {
  if (!u || u.status !== 'sold' || u.paperDeliveredDate || !u.soldDate) return false;
  const diff = Math.floor((new Date(today()) - new Date(u.soldDate)) / 86400000);
  return diff >= days;
}
function setUnitPaperStage(id, stage) {
  const u = unitById(id);
  if (!u) return;
  if (['processing', 'ready'].includes(stage) && !u.paperReceivedDate) return toast('سجّل استلام الورق من المورد أولاً', true);
  const old = structuredClone(u);
  u.paperStage = stage;
  if (stage === 'in_showroom' && !u.paperReceivedDate) u.paperReceivedDate = today();
  if (!save()) { restoreUnitSnapshot(u, old); return toast('تعذر تحديث حالة الورق', true); }
  const label = PAPER_STAGES.find(s => s.key === stage)?.label || stage;
  log('تحديث مرحلة ورق وحدة', `${unitIdentity(u)} ← ${label}`, 0, 'الوحدات');
  toast(`تم تحديث الحالة إلى: ${label}`);
  if (modalStack.length) { closeSheet(); unitPaperMenu(id); } else render();
}
function notifyBuyerPaperReady(id) {
  const u = unitById(id);
  if (!u) return;
  if (!u.soldPhone) return toast('لا يوجد رقم هاتف للمشتري', true);
  const text = `أهلاً ${u.soldTo || 'حضرتك'}،\nنود إبلاغكم بأن أوراق/جواب الوحدة (${unitIdentity(u)}) أصبحت جاهزة للاستلام في ${S().name || 'معرض الناجح'}.\nيرجى الحضور لاستلامها في أقرب وقت.\n${S().waFooter || ''}`;
  openWa(u.soldPhone, text);
}
let paperworkFilter = 'pending';
function paperworkPage() {
  ensureUnitInventoryMigration();
  const units = (db.productUnits || []).slice();
  const counts = {};
  for (const s of PAPER_STAGES) counts[s.key] = 0;
  for (const u of units) counts[unitPaperStage(u)]++;
  const overdueCount = units.filter(u => isPaperOverdue(u)).length;
  const q = globalSearchNorm(query || '');
  const filtered = units.filter(u => {
    const st = unitPaperStage(u);
    if (paperworkFilter === 'pending' && st === 'delivered') return false;
    else if (paperworkFilter === 'overdue' && !isPaperOverdue(u)) return false;
    else if (paperworkFilter !== 'all' && paperworkFilter !== 'pending' && paperworkFilter !== 'overdue' && st !== paperworkFilter) return false;
    if (q) {
      const hay = globalSearchNorm([u.productName, u.chassisNumber, u.engineNumber, u.soldTo, u.soldPhone, u.paperReceivedFrom, u.paperInvoiceNumber].join(' '));
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => String(b.soldDate || b.registeredDate || '').localeCompare(String(a.soldDate || a.registeredDate || '')));
  page(header('متابعة الجوابات والأوراق', ib('refresh', 'render()', 'تحديث'), "go('units')"),
    `<div class="v212-stage-grid">${PAPER_STAGES.map(s => `<button type="button" class="v212-stage-pill ${paperworkFilter === s.key ? 'is-active' : ''}" onclick="paperworkFilter='${s.key}';render()"><b class="${s.color}">${counts[s.key]}</b><span>${s.label}</span></button>`).join('')}<button type="button" class="v212-stage-pill ${paperworkFilter === 'overdue' ? 'is-active' : ''}" onclick="paperworkFilter='overdue';render()"><b class="red">${overdueCount}</b><span>متأخرة (+14 يوم)</span></button></div>
    <div class="tabs"><button class="chip ${paperworkFilter === 'pending' ? 'on' : ''}" onclick="paperworkFilter='pending';render()">قيد المتابعة</button><button class="chip ${paperworkFilter === 'all' ? 'on' : ''}" onclick="paperworkFilter='all';render()">كل الوحدات</button><button class="chip ${paperworkFilter === 'overdue' ? 'on' : ''}" onclick="paperworkFilter='overdue';render()">المتأخرة</button></div>
    <input class="search" value="${esc(query)}" placeholder="بحث بالشاسيه أو المشتري أو الهاتف أو المورد..." oninput="query=this.value;render()">
    <div>${filtered.map(u => {
      const st = unitPaperStageInfo(u), ov = isPaperOverdue(u);
      return `<div class="card">
        <div class="row between"><div class="grow"><b>${esc(get('products', u.productId)?.name || u.productName || 'وحدة')}</b><div class="small mut">${esc(unitIdentity(u))}</div></div><span class="v212-badge v212-b-${st.color}">${st.label}</span></div>
        <div class="small" style="margin-top:6px">${u.status === 'sold' ? `المشتري: <b>${esc(u.soldTo || '—')}</b> • بيع: ${dateStr(u.soldDate)}` : '<span class="mut">غير مباعة بعد</span>'}${ov ? ' • <b class="red">متأخرة!</b>' : ''}</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
          <button class="chip small" onclick="unitPaperMenu('${esc(u.id)}')">إدارة المراحل</button>
          ${st.key === 'ready' && u.soldPhone ? `<button class="chip good small" onclick="notifyBuyerPaperReady('${esc(u.id)}')">إبلاغ العميل واتساب</button>` : ''}
          ${st.key === 'in_showroom' ? `<button class="chip soft small" onclick="setUnitPaperStage('${esc(u.id)}','processing')">${I('back')}<span>تحت التجهيز</span></button>` : ''}
          ${st.key === 'processing' ? `<button class="chip soft small" onclick="setUnitPaperStage('${esc(u.id)}','ready')">${I('back')}<span>جاهز للتسليم</span></button>` : ''}
        </div>
      </div>`;
    }).join('') || empty('لا توجد وحدات ضمن هذه المرحلة.', 'file')}</div>`);
}

// ---------- 4) Real Profit & Loss (P&L) Report + 6-Month Chart ----------
function unitCostForSale(u){return r(Math.max(0,N(u?.unitCostAtSale??u?.cost??u?.purchasePrice??0)))}
function calcPeriodPnl(f, t) {
  const inPeriod = value => inRange(String(value || ''), f, t);

  // Installment contracts: recognize the complete contract sale and subtract all
  // discounts recorded against its installments, independently from collections.
  const contracts = (db.contracts || []).filter(c => inPeriod(c.date));
  let instRevenue = 0, instCost = 0, instDisc = 0;
  for (const c of contracts) {
    instRevenue += N(c.total ?? (N(c.price) + N(c.profit)));
    instCost += N(c.cost ?? c.price ?? 0);
    instDisc += N(disc(c));
  }
  instRevenue = r(instRevenue);
  instCost = r(instCost);
  instDisc = r(instDisc);
  const instProfit = r(instRevenue - instCost - instDisc);

  // Direct cash sales only. Trade-ins have their own complete transaction below.
  const directUnits = (db.productUnits || []).filter(u =>
    u.status === 'sold' && !['contract', 'creditSale', 'supplierSale', 'trade_in'].includes(u.saleSourceType) && inPeriod(u.soldDate)
  );
  let directRev = 0, directCost = 0, directDisc = 0;
  for (const u of directUnits) {
    directRev += N(u.salePrice || 0);
    directCost += unitCostForSale(u);
    directDisc += N(unitSaleDiscountTotal(u));
  }
  directRev = r(directRev);
  directCost = r(directCost);
  directDisc = r(directDisc);
  const directProfit = r(directRev - directDisc - directCost);

  // Trader sales are valued per sold unit. If older records have no unit link,
  // use the material's recorded purchase price as the cost fallback.
  const traderSales = (db.supplierSales || []).filter(s => inPeriod(s.date));
  let traderRev = 0, traderCost = 0;
  for (const sale of traderSales) {
    traderRev += N(sale.total ?? sale.price ?? 0);
    const unit = sale.unitId ? unitById(sale.unitId) : null;
    const product = get('products', sale.product || sale.productId);
    traderCost += unit ? unitCostForSale(unit) : N(sale.costAtSale ?? sale.cost ?? (N(product?.buy) * Math.max(1, N(sale.qty || 1))));
  }
  const traderDiscounts = (db.supplierDiscounts || []).filter(x => inPeriod(x.date));
  const traderDiscountFor = r(sum(traderDiscounts.filter(x => traderDiscountDirection(x) === 'forShowroom').map(x => x.amount)));
  const traderDiscountTo = r(sum(traderDiscounts.filter(x => traderDiscountDirection(x) === 'toTrader').map(x => x.amount)));
  const traderProfit = r(traderRev - traderCost + traderDiscountFor - traderDiscountTo);

  // Deferred cash sales: each transaction contributes its own revenue and cost.
  // Trade-in balance rows are deliberately excluded here because the full trade-in
  // transaction (new unit price and cost) is counted once in the next section.
  const creditSales = (db.creditSales || []).filter(s => s.sourceType !== 'trade_in' && inPeriod(s.date));
  let creditRev = 0, creditCost = 0, creditBaseProfit = 0;
  for (const sale of creditSales) {
    const revenue = N(sale.total ?? sale.amount ?? sale.unitPrice ?? 0);
    const unit = sale.unitId ? unitById(sale.unitId) : null;
    const product = get('products', sale.productId || sale.product);
    const cost = unit ? unitCostForSale(unit) : N(sale.costAtSale ?? sale.cost ?? (N(product?.buy) * Math.max(1, N(sale.qty || 1))));
    creditRev += revenue;
    creditCost += cost;
    creditBaseProfit += revenue - cost;
  }
  const creditDiscounts = (db.creditDiscounts || []).filter(d => inPeriod(d.date));
  const creditDisc = r(sum(creditDiscounts.map(d => N(d.amount || 0))));
  const creditNetRev = r(creditRev - creditDisc);
  const creditProfit = r(creditBaseProfit - creditDisc);

  // Trade-in sales are recognized at the new unit's complete sale price, not just
  // the remaining amount financed by the customer. Their cost is the new unit cost.
  const tradeIns = (db.tradeIns || []).filter(x => inPeriod(x.date));
  let tradeInRev = 0, tradeInCost = 0;
  for (const item of tradeIns) {
    tradeInRev += N(item.newPrice || 0);
    const unit = item.newUnitId ? unitById(item.newUnitId) : null;
    const product = unit ? get('products', unit.productId) : null;
    tradeInCost += unit ? unitCostForSale(unit) : N(item.newUnitCost || (N(product?.buy) || 0));
  }
  const tradeInProfit = r(tradeInRev - tradeInCost);

  // Payroll expense is accrued on salary_due, not on salary_paid cash movements;
  // this avoids counting the same wage again when it is paid from the cashbox.
  const payrollRows = (db.employeeTransactions || []).filter(x => x.type === 'salary_due' && inPeriod(x.date));
  const payrollExpenses = r(sum(payrollRows.map(x => N(x.amount || 0))));
  const manualExpenses = (db.cashMoves || []).filter(x =>
    x.type === 'out' && !x.sourceType && inPeriod(x.date)
  );
  const cashExpenses = r(sum(manualExpenses.map(x => N(x.amount || 0))));
  const opExpenses = r(cashExpenses + payrollExpenses);
  const opCount = manualExpenses.length + payrollRows.length;

  const grossProfit = r(instProfit + directProfit + traderProfit + creditProfit + tradeInProfit);
  const netProfit = r(grossProfit - opExpenses);
  const totalSalesVolume = r(instRevenue - instDisc + directRev - directDisc + traderRev + traderDiscountFor - traderDiscountTo + creditNetRev + tradeInRev);
  const marginPct = totalSalesVolume > 0 ? r((netProfit / totalSalesVolume) * 100) : 0;

  return {
    f, t,
    instCount: contracts.length, instRevenue, instCost, instDisc, instProfit,
    directCount: directUnits.length, directRev, directDisc, directCost, directProfit,
    traderCount: traderSales.length, traderRev: r(traderRev), traderCost: r(traderCost), traderDiscountFor, traderDiscountTo, traderProfit,
    creditCount: creditSales.length, creditRev: r(creditRev), creditDisc, creditNetRev, creditCost: r(creditCost), creditProfit,
    tradeInCount: tradeIns.length, tradeInRev: r(tradeInRev), tradeInCost: r(tradeInCost), tradeInProfit,
    payrollExpenses, payrollCount: payrollRows.length, cashExpenses, cashExpenseCount: manualExpenses.length,
    opExpenses, opCount, grossProfit, netProfit, totalSalesVolume, marginPct
  };
}
function last6MonthsPnl() {
  const now = new Date();
  const out = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear(), m = d.getMonth() + 1;
    const f = `${y}-${String(m).padStart(2, '0')}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const t = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    const p = calcPeriodPnl(f, t);
    out.push({ label: `${m}/${String(y).slice(-2)}`, gross: p.grossProfit, exp: p.opExpenses, net: p.netProfit });
  }
  return out;
}
function renderPnlChartSvg(series) {
  const maxAbs = Math.max(1, ...series.map(s => Math.max(Math.abs(s.gross), Math.abs(s.exp), Math.abs(s.net))));
  const w = 360, h = 155, padB = 26, padT = 16, base = h - padB, usable = base - padT;
  const groupW = (w - 20) / series.length;
  const bars = series.map((s, i) => {
    const cx = 10 + i * groupW + groupW / 2;
    const gH = Math.max(2, Math.round((Math.max(0, s.gross) / maxAbs) * usable));
    const eH = Math.max(2, Math.round((Math.max(0, s.exp) / maxAbs) * usable));
    const nH = Math.max(2, Math.round((Math.abs(s.net) / maxAbs) * usable));
    const netColor = s.net >= 0 ? '#10B981' : '#dc2626';
    return `<g>
      <rect x="${cx - 15}" y="${base - gH}" width="9" height="${gH}" rx="3" fill="#065F46"><title>مجمل الربح: ${fmt(s.gross)}</title></rect>
      <rect x="${cx - 4}" y="${base - eH}" width="9" height="${eH}" rx="3" fill="#C59B27"><title>المصروفات: ${fmt(s.exp)}</title></rect>
      <rect x="${cx + 7}" y="${base - nH}" width="9" height="${nH}" rx="3" fill="${netColor}"><title>صافي الربح: ${fmt(s.net)}</title></rect>
      <text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#64748b">${s.label}</text>
    </g>`;
  }).join('');
  return `<div class="card"><div class="row between" style="margin-bottom:6px"><b>مقارنة الأرباح والمصروفات (آخر 6 شهور)</b><span class="small mut">صافي / مصروف / مجمل</span></div>
    <svg viewBox="0 0 ${w} ${h}" width="100%" style="height:auto;display:block">
      <line x1="8" y1="${base}" x2="${w - 8}" y2="${base}" stroke="#cbd5e1" stroke-width="1"/>
      ${bars}
    </svg>
    <div class="v212-legend"><span><i style="background:#065F46"></i>مجمل الربح</span><span><i style="background:#C59B27"></i>المصروفات</span><span><i style="background:#10B981"></i>صافي ربح</span></div>
  </div>`;
}
function buildPnlReportData(f, t, state = 'الكل', fields = null) {
  const p = calcPeriodPnl(f, t);
  const series = last6MonthsPnl();
  const heads = ['البند', 'عدد العمليات', 'المبيعات / الإيراد', 'التكلفة / الخصم', 'الأثر على الربح'];
  const rows = [
    ['أرباح عقود التقسيط بعد الخصومات', p.instCount, p.instRevenue, r(p.instCost + p.instDisc), p.instProfit],
    ['أرباح البيع المباشر للوحدات', p.directCount, p.directRev, r(p.directCost + p.directDisc), p.directProfit],
    ['أرباح مبيعات التجار بعد الخصومات', p.traderCount, p.traderRev, r(p.traderCost + p.traderDiscountTo - p.traderDiscountFor), p.traderProfit],
    ['أرباح مبيعات الكاش الآجل حسب كل عملية', p.creditCount, p.creditNetRev, r(p.creditCost + p.creditDisc), p.creditProfit],
    ['أرباح عمليات الاستبدال', p.tradeInCount, p.tradeInRev, p.tradeInCost, p.tradeInProfit],
    ['إجمالي مجمل الربح المحسوب', '', p.totalSalesVolume, '', p.grossProfit],
    ['المصروفات التشغيلية والرواتب المستحقة', p.opCount, 0, p.opExpenses, -p.opExpenses],
    ['صافي الربح الفعلي للفترة', '', '', '', p.netProfit]
  ];
  const stats = [
    ['مجمل الربح', p.grossProfit, p.grossProfit >= 0 ? 'blue' : 'red'],
    ['المصروفات التشغيلية', p.opExpenses, 'orange'],
    ['صافي الربح الفعلي', p.netProfit, p.netProfit >= 0 ? 'green' : 'red'],
    ['هامش الربح %', p.marginPct, p.marginPct >= 0 ? 'green' : 'red']
  ];
  const note = 'يُحسب صافي الربح من كل عملية بيع بعد خصم تكلفتها وخصوماتها، مع احتساب خصومات عقود التقسيط وخصومات حسابات الكاش الآجل، وتسجيل عمليات الاستبدال بسعر الوحدة الجديدة وتكلفتها. تشمل المصروفات الرواتب المستحقة حسب تاريخ الاستحقاق، ولا يُحتسب صرف الراتب مرة ثانية من الخزينة. تُستبعد مشتريات المخزون ومدفوعات التجار وتحويلات الخزن من المصروفات التشغيلية لمنع الازدواج.';
  return { k: 'pnl', f, t, state, fields, heads, rows, stats, note, extraHtml: renderPnlChartSvg(series), title: 'الأرباح والخسائر والمقارنة' };
}
function openPnlReport() {
  const y = reportYear || new Date().getFullYear();
  const m = reportMonth || (new Date().getMonth() + 1);
  const all = reportScope === 'all';
  const f = all ? `${y}-01-01` : `${y}-${String(m).padStart(2, '0')}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const t = all ? `${y}-12-31` : `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  currentReport = buildPnlReportData(f, t);
  go('report');
}

// ---------- 5a) Quick Installment Quote Calculator ----------
function installmentCalcSheet() {
  openSheet('حاسبة عرض التقسيط السريعة', `<div class="tile small mut">احسب القسط للعميل قدامك وأرسله له على واتساب، أو حوّله مباشرة إلى عقد تقسيط جديد.</div>
    ${field('icItem', 'اسم الصنف / الموديل (اختياري)', '', 'text', 'الصنف / الموديل')}
    <div class="grid2">${field('icPrice', 'سعر الكاش', '', 'number', 'سعر الكاش')}${field('icDown', 'المقدم', '0', 'number', 'المقدم')}</div>
    <div class="grid2">${field('icMonths', 'عدد الشهور', '12', 'number', 'عدد الشهور')}${field('icRate', 'نسبة الربح الإجمالية %', '25', 'number', 'نسبة الربح %')}</div>
    <div id="icResult" class="v212-calc-out">أدخل سعر الكاش لحساب القسط فورًا</div>
    <div class="grid2" style="margin-top:10px">
      ${btn('إرسال العرض واتساب', 'sendInstallmentQuoteWa()', 'good full')}
      ${btn('تحويل إلى عقد جديد', 'startWizardFromCalc()', 'full')}
    </div>`);
  for (const id of ['icItem', 'icPrice', 'icDown', 'icMonths', 'icRate']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateInstallmentCalc);
  }
  updateInstallmentCalc();
}
function computeInstallmentQuote() {
  const price = Math.max(0, N(V('icPrice')));
  const down = Math.max(0, N(V('icDown')));
  const months = Math.max(1, Math.round(N(V('icMonths')) || 1));
  const rate = Math.max(0, N(V('icRate')));
  const financed = Math.max(0, r(price - down));
  const profit = r(financed * (rate / 100));
  const remainingTotal = r(financed + profit);
  const step = Math.max(1, N(S().round || 1));
  const monthly = Math.ceil((remainingTotal / months) / step) * step;
  const totalPayable = r(down + remainingTotal);
  return { item: V('icItem').trim(), price, down, months, rate, financed, profit, remainingTotal, monthly, totalPayable };
}
function updateInstallmentCalc() {
  const box = document.getElementById('icResult');
  if (!box) return;
  const q = computeInstallmentQuote();
  if (q.price <= 0) { box.innerHTML = '<div class="center mut small">أدخل سعر الكاش لحساب القسط فورًا</div>'; return; }
  box.innerHTML = `<div class="v212-calc-main"><span>القسط الشهري التقريبي</span><b>${fmt(q.monthly)} ${esc(S().currency)}</b><small>لمدة ${q.months} شهر</small></div>
    <div class="grid2 small" style="margin-top:10px">
      <div>المتبقي بعد المقدم: <b>${fmt(q.financed)}</b></div>
      <div>إجمالي الربح: <b class="blue">${fmt(q.profit)}</b></div>
      <div>المبلغ بالأقساط: <b>${fmt(q.remainingTotal)}</b></div>
      <div>إجمالي الثمن بالتقسيط: <b class="green">${fmt(q.totalPayable)}</b></div>
    </div>`;
}
function sendInstallmentQuoteWa() {
  const q = computeInstallmentQuote();
  if (q.price <= 0) return toast('أدخل سعر الكاش أولاً', true);
  const msg = `عرض تقسيط من ${S().name || 'معرض الناجح'}\n${q.item ? 'الصنف: ' + q.item + '\n' : ''}سعر الكاش: ${fmt(q.price)} ${S().currency}\nالمقدم: ${fmt(q.down)} ${S().currency}\nعدد الشهور: ${q.months} شهر\nالقسط الشهري: ${fmt(q.monthly)} ${S().currency}\nإجمالي بالأقساط: ${fmt(q.totalPayable)} ${S().currency}\n${S().waFooter || ''}`;
  const url = 'https://wa.me/?text=' + encodeURIComponent(msg);
  window.open(url, '_blank');
}
function startWizardFromCalc() {
  const q = computeInstallmentQuote();
  if(q.price<=0)return toast('أدخل سعر الكاش أولاً',true);
  if(q.down>q.price)return toast('المقدم لا يمكن أن يتجاوز سعر الكاش',true);
  closeAll();
  startWizard();
  if (draft) {
    draft.priceMode='fixed';
    draft.cost=q.price;
    draft.loading=q.profit;
    draft.loadingType='fixed';
    draft.total=r(q.price+q.profit);
    draft.advance=q.down;
    draft.advanceMethod='نقدي';
    draft.count=q.months;
    draft.mode='count';
    draft.period='monthly';
    draft.repeat=1;
    draft.date=today();
    draft.first=addDate(draft.date,'monthly',1);
    draft.amount=0;
    if (q.item) draft.item = q.item;
    render();
  }
}

// ---------- 5b) Daily WhatsApp Collection Queue ----------
const WA_SENT_KEY = 'nageh_wa_sent_v1';
function waSentTodayMap() {
  try {
    const obj = JSON.parse(localStorage.getItem(WA_SENT_KEY) || '{}');
    return obj && obj.day === today() && obj.map ? obj.map : {};
  } catch (_) { return {}; }
}
function markWaSentToday(key) {
  const map = waSentTodayMap();
  map[key] = new Date().toISOString();
  try { localStorage.setItem(WA_SENT_KEY, JSON.stringify({ day: today(), map })); } catch (e) { console.warn('WA sent map save failed', e); }
}
const WA_TEMPLATES = [
  { key: 'friendly', label: 'تذكير ودي', build: (name, amt, date) => `السلام عليكم أ/ ${name}،\nتحية طيبة من ${S().name || 'معرض الناجح'}.\nنود تذكيركم بلطف بموعد سداد مبلغ ${fmt(amt)} ${S().currency}${date ? ' بتاريخ ' + dateStr(date) : ''}.\nنشكركم على حسن تعاونكم.` },
  { key: 'dueToday', label: 'يوم الاستحقاق', build: (name, amt) => `السلام عليكم أ/ ${name}،\nاليوم هو موعد استحقاق القسط بقيمة ${fmt(amt)} ${S().currency} لدى ${S().name || 'معرض الناجح'}.\nيرجى تأكيد موعد السداد اليوم.` },
  { key: 'late', label: 'متأخرات', build: (name, amt, date) => `السلام عليكم أ/ ${name}،\nنود التنبيه لوجود مبلغ متأخر قدره ${fmt(amt)} ${S().currency}${date ? ' منذ ' + dateStr(date) : ''} لدى ${S().name || 'معرض الناجح'}.\nنرجو التواصل معنا لتسوية الأمر.` },
  { key: 'thanks', label: 'تأكيد استلام دفعة', build: (name, amt) => `شكرًا لكم أ/ ${name}،\nتم تسجيل دفعتكم لدى ${S().name || 'معرض الناجح'}. الرصيد المتبقي الحالي: ${fmt(amt)} ${S().currency}.\nنسعد دائمًا بخدمتكم.` },
  { key: 'statement', label: 'كشف حساب سريع', build: (name, amt) => `أهلاً أ/ ${name}،\nإجمالي الرصيد المتبقي حاليًا لحسابكم في ${S().name || 'معرض الناجح'} هو: ${fmt(amt)} ${S().currency}.\nلمعرفة التفاصيل تواصل معنا.` }
];
let currentWaTemplate = 'friendly';
function buildDailyCollectionQueue() {
  const tm = today();
  const map = new Map();
  for (const c of (db.contracts || [])) {
    const dueRows = (c.installments || []).filter(i => irem(i) > 0 && (islate(i) || i.date === tm || (S().before && i.date > tm && i.date <= addDate(tm, 'daily', S().beforeDays))));
    if (!dueRows.length) continue;
    const u = customer(c);
    const phone = phonesOf(u)[0] || '';
    const key = 'c_' + (c.customer || u.name || c.id);
    const cur = map.get(key) || { key, name: u.name || 'عميل', phone, amount: 0, date: dueRows[0].date, isLate: false, kind: 'تقسيط' };
    cur.amount = r(cur.amount + sum(dueRows.map(irem)));
    if (dueRows.some(islate)) cur.isLate = true;
    cur.date = dueRows.map(i => i.date).sort()[0];
    map.set(key, cur);
  }
  for (const u of (db.customers || [])) {
    const ld = ledgerData(u.id);
    if (ld && ld.balance > 0.01) {
      const key = 'd_' + u.id;
      map.set(key, { key, name: u.name || 'عميل', phone: phonesOf(u)[0] || '', amount: r(ld.balance), date: tm, isLate: false, kind: 'كاش آجل' });
    }
  }
  return [...map.values()].sort((a, b) => (b.isLate - a.isLate) || (b.amount - a.amount));
}
function sendQueueWa(key) {
  const item = buildDailyCollectionQueue().find(x => x.key === key);
  if (!item) return;
  if (!item.phone) return toast('لا يوجد رقم هاتف مسجل لهذا العميل', true);
  const tpl = WA_TEMPLATES.find(t => t.key === currentWaTemplate) || WA_TEMPLATES[0];
  markWaSentToday(key);
  openWa(item.phone, tpl.build(item.name, item.amount, item.date));
  closeSheet();
  waQueueSheet();
}
function waQueueSheet() {
  const queue = buildDailyCollectionQueue();
  const sent = waSentTodayMap();
  const sentCount = queue.filter(x => sent[x.key]).length;
  openSheet('طابور التحصيل اليومي (واتساب)', `<div class="tile small row between"><b>إنجاز اليوم</b><b class="green">${sentCount} / ${queue.length} تم التواصل معهم</b></div>
    <div class="small mut" style="margin:6px 2px 4px">اختر قالب الرسالة:</div>
    <div class="tabs">${WA_TEMPLATES.map(t => `<button class="chip ${currentWaTemplate === t.key ? 'on' : ''}" onclick="currentWaTemplate='${t.key}';closeSheet();waQueueSheet()">${t.label}</button>`).join('')}</div>
    <div style="display:grid;gap:8px;margin-top:8px">${queue.length ? queue.map(x => {
      const done = !!sent[x.key];
      return `<div class="card row between" style="margin:0;${done ? 'opacity:.65' : ''}">
        <div class="grow"><b>${esc(x.name)}</b> <span class="v212-badge ${x.isLate ? 'v212-b-red' : 'v212-b-blue'}">${x.isLate ? 'متأخر' : x.kind}</span>
        <div class="small mut">المبلغ: <b class="${x.isLate ? 'red' : 'blue'}">${fmt(x.amount)} ${esc(S().currency)}</b>${x.date ? ' • ' + dateStr(x.date) : ''}</div></div>
        <button class="btn ${done ? 'out' : 'good'} small" onclick="sendQueueWa('${esc(x.key)}')">${done ? I('check') + ' أُرسل' : 'واتساب'}</button>
      </div>`;
    }).join('') : empty('لا توجد مستحقات للتذكير اليوم.', 'check')}</div>`);
}

/* === v2.22.2: Enforce lang="en" dir="ltr" on all date inputs dynamically === */
(function enforceLtrDateInputs(){
  function apply(root){
    if(!root||typeof root.querySelectorAll!=='function')return;
    root.querySelectorAll('input[type="date"]').forEach(function(el){
      if(el.getAttribute('lang')!=='en')el.setAttribute('lang','en');
      if(el.getAttribute('dir')!=='ltr')el.setAttribute('dir','ltr');
    });
  }
  if(typeof document!=='undefined'){
    if(document.readyState==='loading'){
      document.addEventListener('DOMContentLoaded',function(){apply(document)});
    }else{
      apply(document);
    }
    if(typeof MutationObserver==='function'&&document.documentElement){
      try{
        new MutationObserver(function(muts){
          for(var i=0;i<muts.length;i++){
            var m=muts[i];
            for(var j=0;j<m.addedNodes.length;j++){
              var n=m.addedNodes[j];
              if(n&&n.nodeType===1){
                if(n.tagName==='INPUT'&&n.type==='date'){
                  if(n.getAttribute('lang')!=='en')n.setAttribute('lang','en');
                  if(n.getAttribute('dir')!=='ltr')n.setAttribute('dir','ltr');
                }else{
                  apply(n);
                }
              }
            }
          }
        }).observe(document.documentElement,{childList:true,subtree:true});
      }catch(e){console.warn('Date observer failed',e)}
    }
  }
})();

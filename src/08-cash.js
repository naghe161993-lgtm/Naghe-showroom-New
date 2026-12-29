function cashCategoryField(value='عام'){return `<label class="field"><span>تصنيف الحركة</span><select id="ccategory">${CASH_CATEGORIES.map(v=>`<option value="${v}" ${v===(value||'عام')?'selected':''}>${v}</option>`).join('')}</select></label>`}
function cashSourceLabel(x){
  if(!x?.sourceType)return 'حركة يدوية';
  return ({contractAdvance:'مقدمة عقد تقسيط',contractPayment:'تحصيل قسط عقد',creditPayment:'تحصيل مبيعات كاش',unitSaleInitial:'مقدم بيع وحدة',unitSalePayment:'تحصيل بيع وحدة',purchase:'شراء من مورد',supplierPayment:'سداد مورد',supplierSale:'حركة بيع مع مورد',employeeTransaction:'حركة موظف',unitReturn:'مرتجع بيع وحدة',walletTransfer:'تحويل بين الخزن'})[x.sourceType]||'حركة مرتبطة بسجل آخر'
}
function cashSignedAmount(x){return x?.type==='in'?N(x.amount):x?.type==='out'?-N(x.amount):0}
function cashBalanceBefore(date){return sum((db.cashMoves||[]).filter(x=>String(x.date||'')<String(date||'')).map(cashSignedAmount))}
function cashRunningBalances(){
  let rows=(db.cashMoves||[]).map((x,i)=>({...x,__index:i})).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.created||'').localeCompare(String(b.created||''))||a.__index-b.__index),balance=0,result=new Map();
  for(const x of rows){balance=r(balance+cashSignedAmount(x));result.set(String(x.id),balance)}
  return result
}
function cashDateRows(){return (db.cashMoves||[]).filter(x=>(!cashFrom||String(x.date||'')>=cashFrom)&&(!cashTo||String(x.date||'')<=cashTo))}
function cashVisibleRows(){
  let search=String(query||'').trim().toLowerCase();
  return cashDateRows().filter(x=>(cashFilter==='الكل'||(cashFilter==='إيراد'&&x.type==='in')||(cashFilter==='مصروف'&&x.type==='out'))&&(cashMethodFilter==='الكل'||cashMoveMethod(x)===cashMethodFilter)&&(cashSourceFilter==='الكل'||(cashSourceFilter==='يدوية'&&!x.sourceType)||(cashSourceFilter==='مرتبطة'&&!!x.sourceType))&&(!search||[x.title,x.notes,x.method,x.category,x.date,cashSourceLabel(x)].join(' ').toLowerCase().includes(search))).sort((x,y)=>String(y.date||'').localeCompare(String(x.date||''))||String(y.created||'').localeCompare(String(x.created||'')))
}
function refreshCashMovementList(){
  let el=document.getElementById('cashMovementList');
  if(!el)return;
  let rows=cashVisibleRows(),balances=cashRunningBalances();
  el.innerHTML=cashMovementCards(rows,balances);
  let count=document.getElementById('cashMovementCount');
  if(count)count.textContent=`سجل الحركات (${rows.length} من ${cashDateRows().length})`
}
function cashMovementCards(rows,balances){return rows.map(x=>`<article class="cash-movement-card ${x.type==='in'?'is-in':'is-out'}"><div class="cash-movement-icon ${x.type==='in'?'is-in':'is-out'}">${I(x.type==='in'?'plus':'money')}</div><div class="cash-movement-content"><div class="cash-movement-head"><b>${esc(x.title||'حركة نقدية')}</b><strong class="${x.type==='in'?'green':'red'} num-ltr">${x.type==='in'?'+':'−'}${fmt(x.amount)} <small>${esc(S().currency)}</small></strong></div><div class="cash-movement-meta"><span class="num-ltr">${dateStr(x.date)}</span><span>${esc(cashSourceLabel(x))}</span><span>${esc(cashMoveMethod(x))}</span></div><div class="cash-movement-meta"><span class="cash-category-pill">${esc(x.category||cashSourceLabel(x))}</span>${x.notes?`<span class="cash-movement-note">${esc(x.notes)}</span>`:''}</div><div class="cash-movement-balance"><span>الرصيد بعد الحركة</span><b class="${N(balances.get(String(x.id)))>=0?'blue':'red'} num-ltr">${fmt(balances.get(String(x.id))||0)} ${esc(S().currency)}</b></div>${!x.sourceType?`<div class="move-icon-actions cash-move-icons"><button type="button" class="move-icon-btn" onclick="cashForm('${x.id}')" aria-label="تعديل الحركة" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteCash('${x.id}')" aria-label="حذف الحركة" title="حذف">${I('trash')}</button></div>`:`<div class="cash-linked-note">${I('shield')} حركة مرتبطة — التعديل من سجل العملية الأصلي</div>`}</div></article>`).join('')||empty('لا توجد حركات مطابقة','money','جرّب تغيير الفلاتر أو تسجيل حركة جديدة.')}
function cashPage(){
  let all=[...(db.cashMoves||[])],inc=sum(all.filter(x=>x.type==='in').map(x=>x.amount)),out=sum(all.filter(x=>x.type==='out').map(x=>x.amount)),bal=r(inc-out),tm=today(),mo=tm.slice(0,7),todayIn=sum(all.filter(x=>x.date===tm&&x.type==='in').map(x=>x.amount)),todayOut=sum(all.filter(x=>x.date===tm&&x.type==='out').map(x=>x.amount)),monthIn=sum(all.filter(x=>String(x.date||'').startsWith(mo)&&x.type==='in').map(x=>x.amount)),monthOut=sum(all.filter(x=>String(x.date||'').startsWith(mo)&&x.type==='out').map(x=>x.amount)),periodRows=cashDateRows(),periodIn=sum(periodRows.filter(x=>x.type==='in').map(x=>x.amount)),periodOut=sum(periodRows.filter(x=>x.type==='out').map(x=>x.amount)),periodOpening=cashFrom?cashBalanceBefore(cashFrom):0,periodClosing=r(periodOpening+periodIn-periodOut),rows=cashVisibleRows(),balances=cashRunningBalances();
page(header('الخزينة والحركة النقدية','',"go('manage')"),
`<section class="cash-hero"><div class="cash-hero-top"><div><small>الرصيد الحالي للخزينة</small><h2>${fmt(bal)} <span>${esc(S().currency)}</span></h2><p>إجمالي الإيرادات مطروحًا منه إجمالي المصروفات</p></div><div class="cash-hero-mark">${I('wallet')}</div></div><div class="cash-hero-metrics"><div><small>إيرادات اليوم</small><b class="cash-positive">+${fmt(todayIn)}</b></div><div><small>مصروفات اليوم</small><b class="cash-negative">−${fmt(todayOut)}</b></div><div><small>صافي الشهر</small><b class="${monthIn-monthOut>=0?'cash-positive':'cash-negative'}">${fmt(monthIn-monthOut)}</b></div></div><div class="cash-hero-actions"><button onclick="cashDailyReport()">${I('file')} التقرير اليومي</button><button onclick="cashRangeReport()">${I('calendar')} تقرير الفترة</button><button onclick="cashBalanceBreakdown()">${I('chart')} توزيع الرصيد</button></div></section>
<div class="pill-action-grid-3 cash-quick-pills"><button type="button" class="pill-action-btn is-return" onclick="cashForm('','in')">${I('plus')}<span>إيراد</span></button><button type="button" class="pill-action-btn is-pay" onclick="cashForm('','out')">${I('minus')}<span>مصروف</span></button><button type="button" class="pill-action-btn" onclick="walletTransferForm()">${I('refresh')}<span>تحويل</span></button></div>
<details class="cash-period-card cash-period-drawer" ${(cashFrom||cashTo)?'open':''}><summary class="cash-period-summary"><span class="cash-period-sum-right">${I('calendar')}<b>ملخص الفترة المحددة</b>${(cashFrom||cashTo)?`<span class="cash-period-badge">مفعّل</span>`:''}</span><span class="cash-period-chev">${I('down')}</span></summary><div class="cash-period-body"><div class="cash-date-filters"><label><span>من تاريخ</span><input type="date" lang="en" dir="ltr" class="num-ltr" value="${esc(cashFrom)}" onchange="cashFrom=this.value;render()"></label><label><span>إلى تاريخ</span><input type="date" lang="en" dir="ltr" class="num-ltr" value="${esc(cashTo)}" min="${esc(cashFrom)}" onchange="cashTo=this.value;render()"></label></div><div class="cash-period-grid"><div><small>رصيد بداية الفترة</small><b>${fmt(periodOpening)}</b></div><div><small>الإيرادات</small><b class="green">${fmt(periodIn)}</b></div><div><small>المصروفات</small><b class="red">${fmt(periodOut)}</b></div><div><small>رصيد نهاية الفترة</small><b class="${periodClosing>=0?'blue':'red'}">${fmt(periodClosing)}</b></div></div><div class="cash-period-foot">${cashFrom||cashTo?`الفترة: ${cashFrom?dateStr(cashFrom):'بداية السجل'} — ${cashTo?dateStr(cashTo):'حتى الآن'}`:'عرض جميع الحركات المسجلة'}</div></div></details>
<section class="cash-filter-panel"><div class="cash-section-heading"><div><b>البحث والتصفية</b><small>ابحث بالبيان أو الجهة أو الملاحظات</small></div>${I('filter')}</div><input id="cashSearch" class="search" value="${esc(query)}" placeholder="ابحث في الحركات النقدية..." oninput="query=this.value;refreshCashMovementList()"><div class="pill-action-grid-3 cash-type-pills">${['الكل','إيراد','مصروف'].map(t=>`<button type="button" class="pill-action-btn ${cashFilter===t?'is-active-filter':''}" onclick="cashFilter='${t}';render()"><span>${t}</span></button>`).join('')}</div><div class="cash-select-clear-row"><select aria-label="طريقة الدفع" onchange="cashMethodFilter=this.value;render()"><option value="الكل" ${cashMethodFilter==='الكل'?'selected':''}>كل طرق الدفع</option>${PAYMENT_METHODS.map(v=>`<option value="${v}" ${cashMethodFilter===v?'selected':''}>${v}</option>`).join('')}</select><select aria-label="مصدر الحركة" onchange="cashSourceFilter=this.value;render()"><option value="الكل" ${cashSourceFilter==='الكل'?'selected':''}>كل مصادر الحركة</option><option value="يدوية" ${cashSourceFilter==='يدوية'?'selected':''}>حركات يدوية فقط</option><option value="مرتبطة" ${cashSourceFilter==='مرتبطة'?'selected':''}>حركات مرتبطة بالحسابات</option></select><button type="button" class="cash-clear-x-btn" onclick="cashFrom='';cashTo='';cashMethodFilter='الكل';cashSourceFilter='الكل';cashFilter='الكل';query='';render()" aria-label="مسح الفلاتر" title="مسح الفلاتر">${I('close')}</button></div></section>
<div class="cash-list-heading"><b id="cashMovementCount">سجل الحركات (${rows.length} من ${periodRows.length})</b><span>الأحدث أولاً</span></div><div id="cashMovementList">${cashMovementCards(rows,balances)}</div>
<div class="cash-ledger-note">${I('shield')}<span>الحركات المرتبطة بالعملاء والتجار والموظفين لا تُعدّل من هنا؛ يتم تعديلها من سجلها الأصلي حتى لا يتكرر القيد أو يختلف رصيد الحساب.</span></div>`,true)
}
function cashForm(id='',initialType='in'){
  let x=id?(db.cashMoves||[]).find(z=>String(z.id)===String(id)):null;
  if(id&&!x)return toast('الحركة النقدية غير موجودة',true);
  if(x?.sourceType)return toast('هذه الحركة مرتبطة بحساب آخر؛ عدّلها من سجل العملية الأصلي حتى لا يختلف الحساب.',true);
  window.cashFormType=x?.type||initialType;
  window.cashFormLockedType=x?null:(initialType==='out'?'out':'in');
  let typeSwitch=x?`<div class="chips"><button class="chip ${window.cashFormType==='in'?'on':''}" id="cin" onclick="window.cashFormType='in';this.classList.add('on');document.getElementById('cout').classList.remove('on');document.querySelector('.cash-form-intro b').textContent='إضافة مبلغ إلى الخزينة'">إيراد</button><button class="chip ${window.cashFormType==='out'?'on':''}" id="cout" onclick="window.cashFormType='out';this.classList.add('on');document.getElementById('cin').classList.remove('on');document.querySelector('.cash-form-intro b').textContent='تسجيل مبلغ خارج من الخزينة'">مصروف</button></div>`:'';
  openSheet(x?'تعديل حركة نقدية':'تسجيل حركة نقدية',`<div class="cash-form-intro"><b>${window.cashFormType==='in'?'إضافة مبلغ إلى الخزينة':'تسجيل مبلغ خارج من الخزينة'}</b><small>سجّل الحركات اليدوية فقط. الدفعات المرتبطة بالحسابات تُسجل تلقائيًا.</small></div>${typeSwitch}${field('ctitle','مثال: مصروف نقل أو إيراد متنوع',x?.title||'','text','البيان')}${field('camount','المبلغ',x?.amount??'','number','المبلغ')}${field('cdate','',x?.date||today(),'date','التاريخ')}${cashCategoryField(x?.category||'عام')}${paymentMethodField('cmethod',x?.method||'نقدي')}${field('cnotes','ملاحظات اختيارية',x?.notes||'','textarea','ملاحظات')}${btn(x?'حفظ التعديلات':'حفظ الحركة',`saveCash('${id}')`,'full')}`)
}
function saveCash(id=''){
  let x=id?(db.cashMoves||[]).find(z=>String(z.id)===String(id)):null,title=V('ctitle').trim(),amount=r(N(V('camount'))),date=V('cdate'),method=normalizePaymentMethod(V('cmethod')),category=V('ccategory')||'عام',notes=V('cnotes').trim(),movementType=window.cashFormLockedType||window.cashFormType||'in';
  if(id&&(!x||x.sourceType))return toast('لا يمكن تعديل هذه الحركة من الخزنة؛ راجع سجلها الأصلي.',true);
  if(!title||amount<=0||!date)return toast('أدخل البيان والمبلغ والتاريخ بشكل صحيح',true);
  let next={type:movementType,title,amount,date,method,category,notes};
  if(x){
    let old=structuredClone(x);
    Object.assign(x,next);
    if(!save()){Object.assign(x,old);return}
    log('تعديل حركة خزينة',`${title} — ${old.type==='in'?'إيراد':'مصروف'} سابقاً ${fmt(old.amount)}`,r(amount-N(old.amount)),'الخزينة');
    closeAll();
    go('cash');
    toast('تم تعديل الحركة وإعادة احتساب رصيد الخزنة')
  }else{
    db.cashMoves=db.cashMoves||[];
    let move={id:uid(),...next,created:new Date().toISOString()};
    db.cashMoves.push(move);
    if(!save()){db.cashMoves=db.cashMoves.filter(z=>String(z.id)!==String(move.id));return}
    log(movementType==='in'?'إيراد خزينة':'مصروف خزينة',title,amount,'الخزينة');
    closeAll();
    go('cash');
    toast('تم تسجيل الحركة')
  }
}
function cashReportRowsHtml(rows){return rows.map(x=>`<tr><td class="num-ltr" style="white-space:nowrap">${dateStr(x.date)}</td><td style="min-width:130px;white-space:normal">${esc(x.title||'')}</td><td style="white-space:normal">${esc(cashSourceLabel(x))}</td><td style="white-space:nowrap">${esc(cashMoveMethod(x))}</td><td style="white-space:nowrap">${x.type==='in'?'إيراد':'مصروف'}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${x.type==='in'?'#13865f':'#bd444c'}">${x.type==='in'?'+':'−'}${fmt(x.amount)}</b></td></tr>`).join('')}
function cashReportDocument(title,subtitle,opening,rows){
  let income=sum(rows.filter(x=>x.type==='in').map(x=>x.amount)),expense=sum(rows.filter(x=>x.type==='out').map(x=>x.amount)),closing=r(opening+income-expense);
  return `<div dir="rtl" style="font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;color:#0F172A;font-variant-numeric:tabular-nums"><div style="text-align:center;border-bottom:3px solid #C59B27;padding:0 0 12px;margin-bottom:14px"><h2 style="margin:0;color:#065F46">${esc(BRAND)}</h2><div style="font-size:12px;color:#475569;margin-top:2px">${esc(S().address||'قرية الشعراوي - حوش عيسى - البحيرة')} | <span dir="ltr" style="display:inline-block">${esc(S().phone||'01141720035')}</span></div><h3 style="margin:8px 0 4px;color:#065F46">${esc(title)}</h3><div style="font-size:12.5px;color:#334155">${esc(subtitle)}</div></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0"><div style="padding:10px;background:#eef3f8;border-radius:8px;border-top:3px solid #475569">رصيد بداية الفترة<br><b dir="ltr" style="display:inline-block">${fmt(opening)} ${esc(S().currency)}</b></div><div style="padding:10px;background:#eaf7f1;border-radius:8px;border-top:3px solid #087f5b">إجمالي الإيرادات<br><b dir="ltr" style="display:inline-block;color:#087f5b">${fmt(income)} ${esc(S().currency)}</b></div><div style="padding:10px;background:#fff0f0;border-radius:8px;border-top:3px solid #b42318">إجمالي المصروفات<br><b dir="ltr" style="display:inline-block;color:#b42318">${fmt(expense)} ${esc(S().currency)}</b></div><div style="padding:10px;background:#f8f1df;border-radius:8px;border-top:3px solid #C59B27">رصيد نهاية الفترة<br><b dir="ltr" style="display:inline-block">${fmt(closing)} ${esc(S().currency)}</b></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 6px;font-size:12px;color:#475569"><span>جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</span><span>عدد الحركات: <b class="num-ltr">${rows.length}</b></span></div><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#065F46;color:#fff"><th>التاريخ</th><th>البيان</th><th>المصدر</th><th>طريقة الدفع</th><th>النوع</th><th>المبلغ</th></tr></thead><tbody>${cashReportRowsHtml(rows)||'<tr><td colspan="6" style="text-align:center;padding:12px">لا توجد حركات في هذه الفترة</td></tr>'}</tbody></table><p style="margin-top:16px;color:#64748b;font-size:11px">تم إنشاء التقرير من سجل الخزينة الحالي. الحركات المرتبطة تُعرض كما سجلها النظام ولا يتم إنشاء قيود إضافية.</p></div>`
}
function cashDailyReport(day=today()){
  let rows=(db.cashMoves||[]).filter(x=>String(x.date||'')===String(day)).sort((a,b)=>String(a.created||'').localeCompare(String(b.created||''))),opening=cashBalanceBefore(day);
  showPrintDocument(cashReportDocument('تقرير الخزينة اليومي',`عن يوم ${dateStr(day)}`,opening,rows),'تقرير الخزينة اليومي — '+day)
}
function cashRangeReport(){
  let all=db.cashMoves||[],earliest=all.map(x=>String(x.date||'')).filter(Boolean).sort()[0]||today(),from=cashFrom||earliest,to=cashTo||all.map(x=>String(x.date||'')).filter(Boolean).sort().at(-1)||today();
  if(from>to)return toast('تاريخ البداية يجب أن يسبق تاريخ النهاية',true);
  let rows=all.filter(x=>String(x.date||'')>=from&&String(x.date||'')<=to).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.created||'').localeCompare(String(b.created||''))),opening=cashBalanceBefore(from);
  showPrintDocument(cashReportDocument('تقرير حركة الخزينة خلال فترة',`من ${dateStr(from)} إلى ${dateStr(to)}`,opening,rows),'تقرير حركة الخزينة')
}
function deleteCash(id){
  let x=(db.cashMoves||[]).find(z=>String(z.id)===String(id));
  if(!x)return;
  if(x.sourceType==='walletTransfer')return deleteWalletTransfer(x.sourceId||x.id);
  if(x.sourceType)return toast('هذه الحركة مرتبطة بعملية أخرى؛ احذفها أو عدّلها من سجل العملية الأصلية حتى لا يختلف الحساب.',true);
  confirmBox('حذف هذه الحركة من دفتر الخزينة؟ سيتم حفظ تفاصيلها في سجل المحذوفات.',`let gone=structuredClone((db.cashMoves||[]).find(z=>String(z.id)==='${id}'));if(gone){db.trash=db.trash||[];db.trash.unshift({id:uid(),type:'cashMove',title:gone.title||'حركة خزينة',detail:gone,deletedAt:new Date().toISOString()});db.cashMoves=db.cashMoves.filter(z=>String(z.id)!=='${id}');db.logs=db.logs||[];db.logs.unshift({id:uid(),title:'حذف حركة خزينة',detail:gone.title||'',amount:gone.amount||0,type:'المحذوفات',date:new Date().toISOString()});if(save()){closeAll();go('cash');toast('تم حذف الحركة وحفظها في سجل المحذوفات')}}`)
}

function normalizeSupplierId(v){
  if(v===undefined||v===null)return '';
  let s=String(v).trim();
  try{s=decodeURIComponent(s)}catch(_){/* keep raw unencoded string */}
  return s
}
function sameSupplierId(a,b){let x=normalizeSupplierId(a),y=normalizeSupplierId(b);return !!x&&!!y&&x===y}
function findSupplierById(id){let key=normalizeSupplierId(id);if(!key)return null;return (db.suppliers||[]).find(x=>sameSupplierId(x.id,key))||null}
function supplierPaymentSupplierId(x){
  let vals=[x?.supplier,x?.supplierKey,x?.supplierId];
  let v=vals.find(v=>v!==undefined&&v!==null&&normalizeSupplierId(v)!=='');
  return normalizeSupplierId(v)
}
function traderPaymentDirection(x){return x&&x.direction==='fromTrader'?'fromTrader':'toTrader'}
function traderSalesFor(id){return (db.supplierSales||[]).filter(x=>sameSupplierId(x.supplier||x.supplierKey||x.supplierId,id))}
function traderLegacySalesFor(id){return (db.supplierReturns||[]).filter(x=>sameSupplierId(x.supplier||x.supplierKey||x.supplierId,id))}
function traderDiscountsFor(id){return (db.supplierDiscounts||[]).filter(x=>sameSupplierId(x.supplier||x.supplierKey||x.supplierId,id))}
function traderDiscountDirection(x){return x&&x.direction==='toTrader'?'toTrader':'forShowroom'}
function traderBalanceLabel(balance){return balance>0?'مدين على التاجر — مستحق لنا':balance<0?'دائن للتاجر — مستحق للتاجر':'الحساب متوازن'}
function supplierBalance(id){
  let supplier=findSupplierById(id);
  if(!supplier)return 0;
  let key=normalizeSupplierId(supplier.id),opening=N(supplier.opening);
  let purchases=(db.purchases||[]).filter(x=>sameSupplierId(x.supplier,key));
  let buys=sum(purchases.map(x=>N(x.total))),buyPaid=sum(purchases.map(x=>N(x.paid)));
  let sales=traderSalesFor(key),salesTotal=sum(sales.map(x=>N(x.total))),salesReceived=sum(sales.map(x=>N(x.received)));
  let legacySales=sum(traderLegacySalesFor(key).map(x=>N(x.amount)));
  let payments=(db.supplierPayments||[]).filter(x=>sameSupplierId(supplierPaymentSupplierId(x),key));
  let paidToTrader=sum(payments.filter(x=>traderPaymentDirection(x)==='toTrader').map(x=>N(x.amount))),receivedFromTrader=sum(payments.filter(x=>traderPaymentDirection(x)==='fromTrader').map(x=>N(x.amount))),discounts=traderDiscountsFor(key),discountNet=sum(discounts.map(x=>traderDiscountDirection(x)==='forShowroom'?N(x.amount):-N(x.amount)));
  return r(-opening-buys+buyPaid+salesTotal-salesReceived+legacySales+paidToTrader-receivedFromTrader+discountNet)
}
function suppliersPage(){
  traderBackMemory=[];
  traderMemoryActive=false;
  traderScreen='list';
  currentTraderId=null;
  supplierProfileMenuOpen=false;
  let q=globalSearchNorm(query),a=(db.suppliers||[]).filter(x=>globalSearchNorm([x.name,x.phone,x.notes].join(' ')).includes(q));
  let all=db.suppliers||[],due=sum(all.map(x=>Math.max(0,-supplierBalance(x.id)))),receivable=sum(all.map(x=>Math.max(0,supplierBalance(x.id)))),net=sum(all.map(x=>supplierBalance(x.id)));
  let mode=traderSort||'recent';
  if(mode==='credit')a=a.filter(x=>supplierBalance(x.id)<0).sort((x,y)=>supplierBalance(x.id)-supplierBalance(y.id));
  else if(mode==='debit')a=a.filter(x=>supplierBalance(x.id)>0).sort((x,y)=>supplierBalance(y.id)-supplierBalance(x.id));
  else if(mode==='high')a.sort((x,y)=>Math.abs(supplierBalance(y.id))-Math.abs(supplierBalance(x.id)));
  else if(mode==='name')a.sort((x,y)=>(x.name||'').localeCompare(y.name||'','ar'));
  else a.sort((x,y)=>String(y.created||y.id||'').localeCompare(String(x.created||x.id||'')));
  const fmtSigned=v=>`<span class="num-ltr">${v<0?'-':v>0?'+':''}${fmt(Math.abs(v))} ${esc(S().currency)}</span>`;
  let summary=`<section class="supplier-list-summary"><div class="supplier-list-summary-heading"><span>${I('truck')}</span><div><b>ملخص حسابات التجار</b><small>إجمالي الأرصدة بعد تصفية الدائن والمدين</small></div></div><div class="supplier-list-net ${net>0?'is-positive':net<0?'is-negative':'is-zero'}"><small>صافي حسابات التجار</small><strong>${fmtSigned(net)}</strong><b>${net>0?'مستحقات للمعرض عند التجار':net<0?'مستحقات للتجار على المعرض':'الحسابات متوازنة'}</b></div><div class="supplier-list-summary-grid"><div><small>مستحق للتجار</small><b class="red num-ltr">${fmt(due)} ${esc(S().currency)}</b></div><div><small>مستحق لنا من التجار</small><b class="green num-ltr">${fmt(receivable)} ${esc(S().currency)}</b></div><div><small>عدد التجار</small><b class="num-ltr">${fmt(all.length)}</b></div></div></section>`;
  let actions=ib('plus',"supplierForm()",'إضافة تاجر')+ib('cartDown',"purchaseForm()",'شراء بضاعة من تاجر')+ib('invoiceDollar',"saleForm()",'بيع بضاعة إلى تاجر');
  let cards=a.map(x=>{
    let b=supplierBalance(x.id),sid=esc(x.id),st=b>0?'is-positive':b<0?'is-negative':'is-zero',hasPhone=String(x.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0;
    return `<article class="supplier-list-card card merchant-card ${st}" onclick="supplierDetail('${sid}')"><div class="supplier-list-top"><div class="supplier-list-person">${supplierAvatar(x,48)}<div class="supplier-list-person-copy"><b>${esc(x.name||'تاجر بدون اسم')}</b><small class="ltr num-ltr">${esc(x.phone||'بدون هاتف')}</small>${x.notes?`<small class="supplier-list-note">${esc(x.notes)}</small>`:''}</div></div><div class="supplier-list-balance is-compact-side ${st}"><strong class="num-ltr">${b<0?'-':b>0?'+':''}${fmt(Math.abs(b))} ${esc(S().currency)}</strong>${hasPhone?`<div class="merchant-list-contacts"><button type="button" class="merchant-circle-btn is-call is-list-lg" onclick="event.stopPropagation();callSupplier('${sid}')" aria-label="اتصال بالتاجر" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-list-lg" onclick="event.stopPropagation();sendMerchantWhatsAppSummary('${sid}')" aria-label="واتساب التاجر" title="واتساب">${I('wa')}</button></div>`:''}</div></div><div class="merchant-list-actions is-4-row"><button class="merchant-action-btn" onclick="event.stopPropagation();purchaseForm('${sid}')">${I('cartDown')}<span>شراء</span></button><button class="merchant-action-btn" onclick="event.stopPropagation();saleForm('${sid}')">${I('invoiceDollar')}<span>بيع</span></button><button class="merchant-action-btn is-payment" onclick="event.stopPropagation();supplierPaymentForm('${sid}','toTrader')">${I('money')}<span>الدفع</span></button><button class="merchant-action-btn is-collection" onclick="event.stopPropagation();supplierPaymentForm('${sid}','fromTrader')">${I('download')}<span>تحصيل</span></button></div></article>`
  }).join('');
  let body=summary+`<input class="search" value="${esc(query)}" placeholder="ابحث باسم التاجر أو الهاتف أو الملاحظات" oninput="query=this.value;render()"><label class="field supplier-sort-field"><span>ترتيب وعرض الحسابات</span><select onchange="traderSort=this.value;render()"><option value="recent" ${mode==='recent'?'selected':''}>الأحدث إضافة</option><option value="credit" ${mode==='credit'?'selected':''}>دائن للتاجر (مستحق علينا)</option><option value="debit" ${mode==='debit'?'selected':''}>مدين على التاجر (مستحق لنا)</option><option value="high" ${mode==='high'?'selected':''}>أعلى رصيد أولاً</option><option value="name" ${mode==='name'?'selected':''}>الاسم أبجديًا</option></select></label><div class="section supplier-section-title">التجار (${fmt(a.length)})</div>${cards||empty('لا يوجد تجار مطابقون للبحث أو الترتيب','users','أضف تاجرًا جديدًا لبدء تسجيل المشتريات والمبيعات.')}`;
  page(header('حسابات التجار',actions,"go('manage')"),body,true);
}
function supplierForm(id){
  let x=findSupplierById(id)||{};
  recSupplierPhotoData=x.supplierPhotoData||'';
  openSheet(id?'تعديل بيانات التاجر':'إضافة تاجر جديد',`${field('sn','اسم التاجر',x.name||'','text','اسم التاجر')}${supplierPhotoEditor()}${field('sp','رقم الهاتف',x.phone||'','tel','رقم الهاتف')}${field('snNationalId','الرقم القومي (14 رقمًا)',x.nationalId||x.nationalID||x.national_id||x.identityNumber||x.idNumber||x.account||'','tel','الرقم القومي',false,'inputmode="numeric" oninput="digitsOnly(this)"')}${field('so','رصيد افتتاحي مستحق للتاجر (دائن)',x.opening||0,'number','الرصيد الافتتاحي')}${field('sodate','تاريخ الرصيد الافتتاحي',x.openingDate||today(),'date','تاريخ الرصيد الافتتاحي')}${field('snotes','ملاحظات',x.notes||'','textarea','ملاحظات')}${btn('حفظ بيانات التاجر','saveSupplier('+(id?`'${id}'`:'null')+')','full')}`);
}
function saveSupplier(id){
  let name=V('sn').trim(),opening=N(V('so')),nationalId=duplicateDigits(V('snNationalId'));
  if(!name||opening<0)return toast('أدخل اسم التاجر ورصيدًا افتتاحيًا صحيحًا',true);
  if(nationalId&&nationalId.length!==14)return toast('الرقم القومي يجب أن يكون 14 رقمًا بالضبط',true);
  db.suppliers=db.suppliers||[];
  let i=id?db.suppliers.findIndex(z=>String(z.id)===String(id)):-1,old=i>=0?structuredClone(db.suppliers[i]):null;
  let x={...(old||{}),id:id||uid(),name,phone:V('sp').trim(),nationalId,opening,openingDate:V('sodate')||today(),notes:V('snotes').trim(),supplierPhotoData:recSupplierPhotoData||''};
  let duplicates=findPersonDuplicates('suppliers',x,id);
  if(duplicates.length)return showPersonDuplicateWarning('suppliers',duplicates);
  if(i>=0)db.suppliers[i]=x;else db.suppliers.push(x);
  if(!save()){if(i>=0)db.suppliers[i]=old;else db.suppliers=db.suppliers.filter(z=>String(z.id)!==String(x.id));return}
  log(id?'تعديل تاجر':'إضافة تاجر',name,opening,'حسابات التجار');
  closeAll();
  go('suppliers');
  toast('تم حفظ بيانات التاجر');
}



function purchaseEditFormLegacy(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  let supplier=findSupplierById(z.supplier);
  if(!supplier)return toast('التاجر المرتبط بالفاتورة غير موجود',true);
  openSheet('تعديل عملية المشتريات',`<div class="tile small">التاجر: <b>${esc(supplier.name)}</b><br>الصنف: <b>${esc(z.productName||'')}</b><br><span class="mut">لا يمكن تغيير التاجر أو الصنف بعد التسجيل حتى لا تختل حركة المخزون والحساب.</span></div>${field('epqty','الكمية المشتراة',z.qty,'number','الكمية')}${field('epcost','سعر تكلفة الوحدة',z.cost,'number','سعر الوحدة')}${field('eppaid','المبلغ المدفوع للتاجر',z.paid||0,'number','المدفوع')}${paymentMethodField('eppmethod',z.paidMethod||'نقدي')}${field('epdate','',z.date,'date','تاريخ الشراء')}${field('epinvoice','رقم الفاتورة',z.invoice||'','text','رقم الفاتورة')}${field('epnotes','ملاحظات',z.notes||'','textarea','ملاحظات')}<div class="tile small">سيتم تحديث رصيد التاجر والمخزون والخزنة تلقائيًا.</div>${btn('حفظ تعديلات الشراء',`updatePurchase('${String(z.id).replace(/'/g,"\\'")}')`,'full')}`)
}
function updatePurchaseLegacy(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  let p=get('products',z.product),qty=N(V('epqty')),cost=N(V('epcost')),paid=N(V('eppaid')),date=V('epdate'),invoice=V('epinvoice').trim(),notes=V('epnotes').trim(),paidMethod=normalizePaymentMethod(V('eppmethod')),total=r(qty*cost);
  if(!p)return toast('الصنف المرتبط بعملية الشراء غير موجود',true);
  if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(cost)||cost<=0||paid<0||!date)return toast('راجع الكمية والأسعار والمبلغ المدفوع والتاريخ',true);
  if(invoice&&(db.purchases||[]).some(x=>String(x.id)!==String(z.id)&&sameSupplierId(x.supplier,z.supplier)&&String(x.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مستخدم في عملية شراء أخرى لهذا التاجر',true);
  let delta=qty-N(z.qty),stock=N(p.qty||0);
  if(delta<0&&stock<Math.abs(delta))return toast('لا يمكن تقليل كمية الشراء لأن جزءًا من البضاعة تم صرفه من المخزون',true);
  let old={...z},oldQty=p.qty,oldCash=(db.cashMoves||[]).filter(x=>x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)).map(x=>({...x})),oldStockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)===String(z.id)).map(x=>({...x}));
  p.qty=stock+delta;
  Object.assign(z,{qty,cost,total,paid,paidMethod,date,invoice,notes});
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
  if(paid>0)db.cashMoves.unshift({id:oldCash[0]?.id||uid(),type:'out',title:'مبلغ مدفوع لتاجر — '+(z.productName||p.name)+' / '+(findSupplierById(z.supplier)?.name||''),amount:paid,date,method:paidMethod,notes:'فاتورة '+(invoice||z.id),sourceType:'purchase',sourceId:z.id,created:oldCash[0]?.created||new Date().toISOString()});
  let stockMove=(db.stockMoves||[]).find(x=>String(x.purchaseId)===String(z.id));
  if(stockMove){
    stockMove.qty=qty;
    stockMove.after=stockMove.before+qty;
    stockMove.date=date;
    stockMove.note='شراء فاتورة '+(invoice||z.id)
  }
  if(!save()){
    Object.assign(z,old);
    p.qty=oldQty;
    db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
    db.cashMoves.unshift(...oldCash);
    db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)!==String(z.id));
    db.stockMoves.push(...oldStockMoves);
    return
  }
  log('تعديل مشتريات تاجر',z.productName||p.name,total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier);
  toast('تم تعديل المشتريات وتحديث المخزون والخزنة')
}
function deletePurchaseLegacy(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  let p=get('products',z.product);
  if(!p)return toast('الصنف المرتبط بعملية الشراء غير موجود؛ لم يتم الحذف لحماية البيانات',true);
  if(!findSupplierById(z.supplier))return toast('التاجر المرتبط بعملية الشراء غير موجود',true);
  let safeId=String(purchaseId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('هل تريد حذف عملية شراء '+esc(z.productName||p.name)+'؟ سيتم عكس الكمية من المخزون وحذف حركة الخزنة المرتبطة بها.',"confirmDeletePurchase('"+safeId+"')")
}
function confirmDeletePurchaseLegacy(purchaseId){
  let index=(db.purchases||[]).findIndex(x=>String(x.id)===String(purchaseId));
  if(index<0)return toast('لم يتم العثور على عملية الشراء',true);
  let z=db.purchases[index],p=get('products',z.product);
  if(!p)return toast('الصنف المرتبط بعملية الشراء غير موجود؛ لم يتم الحذف',true);
  let stock=N(p.qty||0),qty=N(z.qty);
  if(stock<qty)return toast('لا يمكن حذف عملية الشراء لأن جزءًا من الكمية المشتراة تم صرفه. راجع حركة الصنف أولاً.',true);
  let oldQty=p.qty,oldPurchases=db.purchases.slice(),oldStock=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice();
  p.qty=stock-qty;
  db.purchases.splice(index,1);
  db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)!==String(z.id));
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
  if(!save()){p.qty=oldQty;db.purchases=oldPurchases;db.stockMoves=oldStock;db.cashMoves=oldCash;return}
  log('حذف مشتريات تاجر',z.productName||p.name,z.total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier);
  toast('تم حذف عملية الشراء وعكس أثرها من المخزون والخزنة')
}


function traderSaleEditFormLegacy(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  let supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId);
  if(!supplier)return toast('التاجر المرتبط بالبيع غير موجود',true);
  openSheet('تعديل عملية المبيعات',`<div class="tile small">التاجر: <b>${esc(supplier.name)}</b><br>الصنف: <b>${esc(z.productName||'')}</b><br><span class="mut">لا يمكن تغيير التاجر أو الصنف بعد التسجيل حتى لا تختل حركة المخزون والحساب.</span></div>${field('etsQty','الكمية المباعة',z.qty,'number','الكمية')}${field('etsPrice','سعر بيع الوحدة',z.price,'number','سعر الوحدة')}${field('etsReceived','المبلغ المقبوض',z.received||0,'number','المقبوض')}${paymentMethodField('etsMethod',z.receivedMethod||'نقدي')}${field('etsDate','',z.date||today(),'date','تاريخ البيع')}${field('etsInvoice','رقم الفاتورة',z.invoice||'','text','رقم الفاتورة')}${field('etsNotes','ملاحظات',z.notes||'','textarea','ملاحظات')}<div class="tile small">سيتم إعادة ضبط المخزون وتحديث حركة الخزنة ورصيد التاجر.</div>${btn('حفظ تعديلات البيع',`updateTraderSale('${String(z.id).replace(/'/g,"\\'")}')`,'full')}`)
}
function updateTraderSaleLegacy(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  let p=get('products',z.product),qty=N(V('etsQty')),price=N(V('etsPrice')),received=N(V('etsReceived')),date=V('etsDate'),invoice=V('etsInvoice').trim(),notes=V('etsNotes').trim(),receivedMethod=normalizePaymentMethod(V('etsMethod')),total=r(qty*price);
  if(!p)return toast('الصنف المرتبط بالبيع غير موجود',true);
  if(qty<=0||price<=0||received<0||!date)return toast('راجع الكمية والسعر والمقبوض والتاريخ',true);
  if(invoice&&(db.supplierSales||[]).some(x=>String(x.id)!==String(z.id)&&sameSupplierId(x.supplier||x.supplierKey||x.supplierId,z.supplier||z.supplierKey||z.supplierId)&&String(x.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مستخدم في عملية بيع أخرى لهذا التاجر',true);
  let delta=qty-N(z.qty),stock=N(p.qty||0);
  if(delta>0&&stock<delta)return toast('المخزون الحالي لا يكفي لزيادة الكمية المباعة بهذا المقدار',true);
  let old={...z},oldQty=p.qty,oldCash=(db.cashMoves||[]).filter(x=>x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)).map(x=>({...x})),oldStock=(db.stockMoves||[]).filter(x=>String(x.saleId)===String(z.id)).map(x=>({...x}));
  p.qty=stock-delta;
  Object.assign(z,{qty,price,total,received,receivedMethod,date,invoice,notes});
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
  if(received>0)db.cashMoves.unshift({id:oldCash[0]?.id||uid(),type:'in',title:'مبلغ مقبوض من تاجر — '+(z.productName||p.name)+' / '+(findSupplierById(z.supplier||z.supplierKey||z.supplierId)?.name||''),amount:received,date,method:receivedMethod,notes:'فاتورة بيع '+(invoice||z.id),sourceType:'supplierSale',sourceId:z.id,created:oldCash[0]?.created||new Date().toISOString()});
  let sm=(db.stockMoves||[]).find(x=>String(x.saleId)===String(z.id));
  if(sm){sm.qty=qty;sm.after=sm.before-qty;sm.date=date;sm.note='بيع إلى تاجر '+(invoice||z.id)}
  if(!save()){
    Object.assign(z,old);
    p.qty=oldQty;
    db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
    db.cashMoves.push(...oldCash);
    db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.saleId)!==String(z.id));
    db.stockMoves.push(...oldStock);
    return
  }
  log('تعديل مبيعات تاجر',z.productName||p.name,total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier||z.supplierKey||z.supplierId);
  toast('تم تعديل المبيعات وتحديث المخزون والخزنة')
}
function deleteTraderSaleLegacy(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  if(!get('products',z.product))return toast('الصنف المرتبط بالبيع غير موجود؛ لم يتم الحذف لحماية البيانات',true);
  let safe=String(saleId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف عملية بيع '+esc(z.productName||'')+'؟ ستعود الكمية إلى المخزون وسيُحذف المقبوض المرتبط من الخزنة.',"confirmDeleteTraderSale('"+safe+"')")
}
function confirmDeleteTraderSaleLegacy(saleId){
  let i=(db.supplierSales||[]).findIndex(x=>String(x.id)===String(saleId));
  if(i<0)return toast('عملية البيع غير موجودة',true);
  let z=db.supplierSales[i],p=get('products',z.product);
  if(!p)return toast('الصنف المرتبط بالبيع غير موجود؛ لم يتم الحذف',true);
  let oldQty=p.qty,oldSales=db.supplierSales.slice(),oldStock=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice();
  p.qty=N(p.qty||0)+N(z.qty);
  db.supplierSales.splice(i,1);
  db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.saleId)!==String(z.id));
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
  if(!save()){p.qty=oldQty;db.supplierSales=oldSales;db.stockMoves=oldStock;db.cashMoves=oldCash;return}
  log('حذف مبيعات تاجر',z.productName||p.name,z.total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier||z.supplierKey||z.supplierId);
  toast('تم حذف البيع وإعادة الكمية للمخزون وعكس المقبوض من الخزنة')
}
function supplierPaymentForm(id,direction='toTrader'){
  let x=findSupplierById(id);
  if(!x)return toast('تعذر تحديد التاجر؛ افتح الحساب ثم أعد المحاولة',true);
  const lockedDirection=direction==='fromTrader'?'fromTrader':'toTrader';
  supplierPaymentLockedDirection=lockedDirection;
  let canonical=normalizeSupplierId(x.id),bal=supplierBalance(canonical),isCollection=lockedDirection==='fromTrader';
  let title=isCollection?'تسجيل تحصيل من تاجر':'تسجيل دفع مبلغ للتاجر';
  let banner=isCollection?'<div class="supplier-payment-mode-banner is-collection"><b>تحصيل من التاجر</b><small>سيُضاف المبلغ إلى الخزنة ويُخصم من رصيد التاجر.</small></div>':'<div class="supplier-payment-mode-banner is-payment"><b>دفع للتاجر</b><small>سيُخصم المبلغ من الخزنة ويُضاف إلى مستحقات التاجر.</small></div>';
  openSheet(title,`${banner}<div class="supplier-form-trader">${supplierNameBlock(x,52,'حركة مالية مرتبطة بهذا التاجر')}</div><input type="hidden" id="spSupplierId" value="${esc(canonical)}"><div class="tile">رصيد الحساب الحالي: <b class="${bal>0?'green':bal<0?'red':'blue'}">${fmt(Math.abs(bal))} ${esc(S().currency)} — ${traderBalanceLabel(bal)}</b></div>${field('spay','المبلغ','','number','المبلغ')}${field('spdate','',today(),'date','تاريخ الحركة')}${paymentMethodField('spmethod','نقدي')}${field('spnote','ملاحظات','','textarea','ملاحظات')}${btn(isCollection?'حفظ التحصيل':'حفظ الدفع',`saveSupplierPayment(document.getElementById('spSupplierId')?.value||'')`,'full')}`);
}
function saveSupplierPayment(id){
  let amount=N(V('spay')),date=V('spdate'),formId=document.getElementById('spSupplierId')?.value||id,supplier=findSupplierById(formId),direction=supplierPaymentLockedDirection||(V('spDirection')==='fromTrader'?'fromTrader':'toTrader');
  if(!supplier)return toast('لم يتم العثور على التاجر المرتبط بالحركة',true);
  if(amount<=0||!date)return toast('أدخل مبلغًا وتاريخًا صحيحين',true);
  db.supplierPayments=db.supplierPayments||[];
  db.cashMoves=db.cashMoves||[];
  let paymentId=uid(),cashId=uid(),from=direction==='fromTrader',note=V('spnote').trim(),method=normalizePaymentMethod(V('spmethod')),payment={id:paymentId,supplier:normalizeSupplierId(supplier.id),supplierKey:normalizeSupplierId(supplier.id),supplierId:normalizeSupplierId(supplier.id),direction,amount,date,method,notes:note,created:new Date().toISOString()},cash={id:cashId,type:from?'in':'out',title:(from?'مبلغ مقبوض من تاجر — ':'مبلغ مدفوع لتاجر — ')+supplier.name,amount,date,method,notes:note,sourceType:'supplierPayment',sourceId:paymentId,created:payment.created};
  db.supplierPayments.unshift(payment);
  db.cashMoves.unshift(cash);
  if(!save()){
    db.supplierPayments=db.supplierPayments.filter(p=>p.id!==paymentId);
    db.cashMoves=db.cashMoves.filter(m=>m.id!==cashId);
    return
  }
  log(from?'تحصيل مبلغ من تاجر':'دفع مبلغ لتاجر',supplier.name,amount,'حسابات التجار');
  supplierPaymentLockedDirection=null;
  closeAll();
  supplierDetail(supplier.id);
  toast(from?'تم تسجيل المبلغ وإضافته إلى الخزنة':'تم تسجيل الدفع وخصمه من الخزنة')
}
function supplierPaymentEditForm(paymentId){
  supplierPaymentLockedDirection=null;
  let p=(db.supplierPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!p)return toast('الحركة النقدية غير موجودة',true);
  let supplier=findSupplierById(supplierPaymentSupplierId(p));
  if(!supplier)return toast('تعذر تحديد التاجر المرتبط بالحركة',true);
  let direction=traderPaymentDirection(p);
  openSheet('تعديل حركة نقدية للتاجر',`<div class="supplier-form-trader">${supplierNameBlock(supplier,52,'تعديل حركة مالية')}</div><input type="hidden" id="spePaymentId" value="${esc(p.id)}"><input type="hidden" id="speSupplierId" value="${esc(normalizeSupplierId(supplier.id))}"><label class="field"><span>نوع الحركة</span><select id="speDirection"><option value="toTrader" ${direction==='toTrader'?'selected':''}>أنا أدفع للتاجر — خصم من الخزنة</option><option value="fromTrader" ${direction==='fromTrader'?'selected':''}>التاجر يدفع لي — إضافة للخزنة</option></select></label>${field('speAmount','المبلغ',String(p.amount||''),'number','المبلغ')}${field('speDate','',p.date||today(),'date','تاريخ الحركة')}${paymentMethodField('speMethod',p.method||'نقدي')}${field('speNote','ملاحظات',p.notes||'','textarea','ملاحظات')}${btn('حفظ التعديل','updateSupplierPayment()','full')}`)
}
function updateSupplierPayment(){
  let id=V('spePaymentId'),p=(db.supplierPayments||[]).find(z=>String(z.id)===String(id)),amount=N(V('speAmount')),date=V('speDate'),direction=V('speDirection')==='fromTrader'?'fromTrader':'toTrader';
  if(!p)return toast('الحركة النقدية غير موجودة',true);
  if(amount<=0||!date)return toast('أدخل مبلغًا وتاريخًا صحيحين',true);
  let supplier=findSupplierById(supplierPaymentSupplierId(p));
  if(!supplier)return toast('لم يتم العثور على التاجر المرتبط بالحركة',true);
  let old={amount:p.amount,date:p.date,method:p.method,notes:p.notes,direction:p.direction},moves=(db.cashMoves||[]).filter(x=>x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id)),oldMoves=moves.map(x=>({...x})),from=direction==='fromTrader',note=V('speNote').trim(),method=normalizePaymentMethod(V('speMethod'));
  Object.assign(p,{amount,date,method,notes:note,direction});
  if(moves.length){for(let m of moves){
      m.type=from?'in':'out';
      m.amount=amount;
      m.date=date;
      m.method=method;
      m.notes=note;
      m.title=(from?'مبلغ مقبوض من تاجر — ':'مبلغ مدفوع لتاجر — ')+supplier.name
    }}else{
    db.cashMoves=db.cashMoves||[];
    db.cashMoves.unshift({id:uid(),type:from?'in':'out',title:(from?'مبلغ مقبوض من تاجر — ':'مبلغ مدفوع لتاجر — ')+supplier.name,amount,date,method,notes:note,sourceType:'supplierPayment',sourceId:p.id,created:new Date().toISOString()})
  }
  if(!save()){
    Object.assign(p,old);
    if(moves.length){for(let i=0;i<moves.length;i++)Object.assign(moves[i],oldMoves[i])}else db.cashMoves=db.cashMoves.filter(x=>!(x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id)));
    return
  }
  closeAll();
  supplierDetail(supplier.id);
  toast('تم تعديل الحركة وتحديث حساب التاجر والخزنة')
}
function deleteSupplierPayment(paymentId){
  let p=(db.supplierPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!p)return toast('الحركة النقدية غير موجودة',true);
  if(!findSupplierById(supplierPaymentSupplierId(p)))return toast('تعذر تحديد التاجر المرتبط بالحركة',true);
  let safeId=String(paymentId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف هذه الحركة النقدية من حساب التاجر والخزنة؟ لا يمكن التراجع عن الحذف.',"confirmDeleteSupplierPayment('"+safeId+"')")
}
function confirmDeleteSupplierPayment(paymentId){
  let i=(db.supplierPayments||[]).findIndex(z=>String(z.id)===String(paymentId));
  if(i<0)return toast('الحركة النقدية غير موجودة',true);
  let p=db.supplierPayments[i],supplier=findSupplierById(supplierPaymentSupplierId(p)),oldMoves=(db.cashMoves||[]).filter(x=>x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id));
  db.supplierPayments.splice(i,1);
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id)));
  if(!save()){db.supplierPayments.splice(i,0,p);db.cashMoves.push(...oldMoves);return}
  closeAll();
  if(supplier)supplierDetail(supplier.id);else go('suppliers');
  toast('تم حذف الحركة من حساب التاجر والخزنة')
}
function supplierDiscountForm(id,discountId){
  let supplier=findSupplierById(id);
  if(!supplier)return toast('التاجر غير موجود',true);
  let z=discountId?(db.supplierDiscounts||[]).find(v=>String(v.id)===String(discountId)):null;
  if(discountId&&!z)return toast('الخصم غير موجود',true);
  let direction=z?traderDiscountDirection(z):'forShowroom';
  openSheet(z?'تعديل خصم في حساب التاجر':'إضافة خصم لحساب التاجر',`<div class="supplier-form-trader">${supplierNameBlock(supplier,52,'خصم مرتبط بحساب التاجر')}</div><input type="hidden" id="sdSupplierId" value="${esc(normalizeSupplierId(supplier.id))}"><input type="hidden" id="sdId" value="${esc(z?.id||'')}"><label class="field"><span>نوع الخصم</span><select id="sdDirection"><option value="forShowroom" ${direction==='forShowroom'?'selected':''}>خصم للمعرض من التاجر — يزيد مستحقات المعرض</option><option value="toTrader" ${direction==='toTrader'?'selected':''}>خصم من المعرض للتاجر — يقلل مستحقات المعرض</option></select></label>${field('sdAmount','قيمة الخصم',String(z?.amount||''),'number','المبلغ')}${field('sdDate','',z?.date||today(),'date','تاريخ الخصم')}${field('sdNote','ملاحظة',z?.notes||'','textarea','ملاحظة') }<div class="tile small">الخصم حركة حساب فقط؛ لا يُسجل إيرادًا أو مصروفًا ولا يؤثر في رصيد الخزنة.</div>${btn(z?'حفظ تعديل الخصم':'حفظ الخصم','saveSupplierDiscount()','full')}`)
}
function saveSupplierDiscount(){
  let sid=V('sdSupplierId'),id=V('sdId'),supplier=findSupplierById(sid),amount=N(V('sdAmount')),date=V('sdDate'),direction=V('sdDirection')==='toTrader'?'toTrader':'forShowroom',notes=V('sdNote').trim();
  if(!supplier)return toast('تعذر تحديد التاجر',true);
  if(amount<=0||!date)return toast('أدخل قيمة خصم وتاريخًا صحيحين',true);
  db.supplierDiscounts=db.supplierDiscounts||[];
  let old=id?db.supplierDiscounts.find(z=>String(z.id)===String(id)):null;
  if(id&&!old)return toast('الخصم غير موجود',true);
  let snapshot=old?{...old}:null,record={id:old?old.id:uid(),supplier:normalizeSupplierId(supplier.id),supplierKey:normalizeSupplierId(supplier.id),supplierId:normalizeSupplierId(supplier.id),direction,amount,date,notes,created:old?.created||new Date().toISOString()};
  if(old)Object.assign(old,record);else db.supplierDiscounts.unshift(record);
  if(!save()){
    if(old)Object.assign(old,snapshot);else db.supplierDiscounts=db.supplierDiscounts.filter(z=>String(z.id)!==String(record.id));
    return
  }
  log(old?'تعديل خصم تاجر':'إضافة خصم تاجر',(direction==='forShowroom'?'خصم للمعرض من التاجر — ':'خصم من المعرض للتاجر — ')+supplier.name,amount,'حسابات التجار');
  closeAll();
  supplierDetail(supplier.id);
  toast(old?'تم تعديل الخصم وإعادة احتساب الرصيد':'تم تسجيل الخصم وإعادة احتساب الرصيد دون حركة خزنة')
}
function deleteSupplierDiscount(id){
  let z=(db.supplierDiscounts||[]).find(v=>String(v.id)===String(id));
  if(!z)return toast('الخصم غير موجود',true);
  let safe=String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف الخصم من حساب التاجر؟ لن تتغير الخزنة.',"confirmDeleteSupplierDiscount('"+safe+"')")
}
function confirmDeleteSupplierDiscount(id){
  let i=(db.supplierDiscounts||[]).findIndex(z=>String(z.id)===String(id));
  if(i<0)return toast('الخصم غير موجود',true);
  let z=db.supplierDiscounts[i],supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId);
  db.supplierDiscounts.splice(i,1);
  if(!save()){db.supplierDiscounts.splice(i,0,z);return}
  closeAll();
  if(supplier)supplierDetail(supplier.id);else go('suppliers');
  toast('تم حذف الخصم وإعادة احتساب حساب التاجر')
}
function traderStatementRows(id){
  let key=normalizeSupplierId(id),supplier=findSupplierById(id);
  if(!supplier)return[];
  let purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,key)),sales=traderSalesFor(key),legacy=traderLegacySalesFor(key),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),key)),discounts=traderDiscountsFor(key);
  return [...(N(supplier.opening)>0?[{date:supplier.openingDate||'',type:'رصيد افتتاحي دائن للتاجر',detail:'الرصيد الافتتاحي',amount:N(supplier.opening),delta:-N(supplier.opening),kind:'opening'}]:[]),...purchases.map(z=>({date:z.date,type:'شراء — '+(z.productName||''),detail:`${fmt(z.qty)} × ${fmt(z.cost)} — فاتورة ${z.invoice||'—'}${N(z.paid)>0?' — طريقة الدفع: '+(z.paidMethod||'نقدي'):''}`,amount:N(z.total),cash:N(z.paid||0),delta:r(-N(z.total)+N(z.paid)),purchaseId:z.id,kind:'purchase'})),...sales.map(z=>({date:z.date,type:'بيع — '+(z.productName||''),detail:`${fmt(z.qty)} × ${fmt(z.price)} — فاتورة ${z.invoice||'—'}${N(z.received)>0?' — طريقة الدفع: '+(z.receivedMethod||'نقدي'):''}`,amount:N(z.total),cash:N(z.received||0),delta:r(N(z.total)-N(z.received)),saleId:z.id,kind:'sale'})),...legacy.map(z=>({date:z.date,type:'بيع تاريخي — '+(z.product||''),detail:z.notes||'رصيد بيع محفوظ من السجل السابق',amount:N(z.amount),delta:N(z.amount),legacyId:z.id,kind:'legacySale'})),...payments.map(z=>{
    let from=traderPaymentDirection(z)==='fromTrader';
    return{date:z.date,type:from?'تحصيل من التاجر':'دفع للتاجر',detail:(z.method||'نقدي')+(z.notes?' — '+z.notes:''),amount:N(z.amount),delta:from?-N(z.amount):N(z.amount),paymentId:z.id,kind:from?'payIn':'payOut'}
  }),...discounts.map(z=>{
    let to=traderDiscountDirection(z)==='toTrader';
    return{date:z.date,type:to?'خصم من المعرض للتاجر':'خصم للمعرض من التاجر',detail:z.notes||'خصم حسابي دون حركة خزنة',amount:N(z.amount),delta:to?-N(z.amount):N(z.amount),discountId:z.id,kind:to?'discountToTrader':'discountForShowroom'}
  })]
}
function traderStatementPreview(id,fromDate='',toDate='',keepFilter=false){
  let supplier=findSupplierById(id);
  if(!supplier)return toast('التاجر غير موجود',true);
  if(!keepFilter){previewPeriodFrom=fromDate||'';previewPeriodTo=toDate||''}
  let f=keepFilter?previewPeriodFrom:(fromDate||''),t=keepFilter?previewPeriodTo:(toDate||''),hasRange=!!(f||t),allRows=traderStatementRows(id).sort((a,b)=>String(a.date).localeCompare(String(b.date))),opening=f?r(sum(allRows.filter(z=>String(z.date)<f).map(z=>N(z.delta)))):0,rows=allRows.filter(z=>(!f||String(z.date)>=f)&&(!t||String(z.date)<=t)),balance=opening;
  let body=rows.map((z,i)=>{
    balance=r(balance+N(z.delta));
    let effect=`<span dir="ltr" style="display:inline-block;white-space:nowrap;font-weight:700;color:${z.delta>0?'#087f5b':z.delta<0?'#b42318':'#333'}">${z.delta>0?'+':z.delta<0?'−':''}${fmt(Math.abs(z.delta))}</span>`,run=`<b dir="ltr" style="display:inline-block;white-space:nowrap;color:${balance>0?'#087f5b':balance<0?'#b42318':'#333'}">${balance>0?'+':balance<0?'−':''}${fmt(Math.abs(balance))}</b>`,cash=z.cash?`<span dir="ltr" style="display:inline-block;white-space:nowrap">${fmt(z.cash)}</span>`:'—';
    return `<tr><td class="num-ltr" style="text-align:center">${i+1}</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(z.date)}</td><td style="white-space:normal;text-align:right">${esc(z.type)}</td><td style="min-width:155px;white-space:normal">${esc(z.detail||'—')}</td><td style="text-align:center">${effect}</td><td style="text-align:center">${cash}</td><td style="text-align:center">${run}</td></tr>`
  }).join('');
  let inRange=z=>(!f||String(z.date)>=f)&&(!t||String(z.date)<=t),purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,id)&&inRange(z)),sales=traderSalesFor(id).filter(inRange),legacy=traderLegacySalesFor(id).filter(inRange),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),id)&&inRange(z)),discounts=traderDiscountsFor(id).filter(inRange),bal=hasRange?balance:supplierBalance(id),balClr=bal>0?'#087f5b':bal<0?'#b42318':'#475569',discountFor=sum(discounts.filter(z=>traderDiscountDirection(z)==='forShowroom').map(z=>z.amount)),discountTo=sum(discounts.filter(z=>traderDiscountDirection(z)==='toTrader').map(z=>z.amount)),paid=sum(purchases.map(z=>N(z.paid)))+sum(payments.filter(z=>traderPaymentDirection(z)==='toTrader').map(z=>N(z.amount))),received=sum(sales.map(z=>N(z.received)))+sum(payments.filter(z=>traderPaymentDirection(z)==='fromTrader').map(z=>N(z.amount))),rangeNote=hasRange?`<div class="small mut" style="text-align:center;margin:-6px 0 8px">الفترة: <span class="num-ltr">${f?dateStr(f):'البداية'}</span> إلى <span class="num-ltr">${t?dateStr(t):'الآن'}</span> • رصيد افتتاحي: <b dir="ltr">${opening>0?'+':opening<0?'−':''}${fmt(Math.abs(opening))} ${esc(S().currency)}</b></div>`:'';
  let html=docTop('كشف حساب التاجر','—',today())+rangeNote+`<div class="tile trader-report-grid2"><div><b>التاجر:</b> ${esc(supplier.name)}</div><div><b>الهاتف:</b> <span dir="ltr" style="display:inline-block">${esc(supplier.phone||'—')}</span></div><div><b>إجمالي المشتريات:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(sum(purchases.map(z=>z.total)))}</span></div><div><b>إجمالي المبيعات:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(sum(sales.map(z=>z.total))+sum(legacy.map(z=>z.amount)))}</span></div><div><b>المدفوع للتاجر:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(paid)}</span></div><div><b>المقبوض من التاجر:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(received)}</span></div><div><b>خصم مكتسب (لنا):</b> <b style="color:#926F1A;unicode-bidi:isolate">${m(discountFor)}</b></div><div><b>خصم مسموح (للتاجر):</b> <b style="color:#b45309;unicode-bidi:isolate">${m(discountTo)}</b></div></div><div class="small mut" style="margin:6px 0 4px">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</div><table style="table-layout:fixed;width:100%"><colgroup><col style="width:5%"><col style="width:12%"><col style="width:21%"><col style="width:26%"><col style="width:12%"><col style="width:12%"><col style="width:12%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:right">نوع الحركة</th><th style="text-align:right">البيان</th><th style="text-align:center">أثر الحركة</th><th style="text-align:center">دفع / تحصيل</th><th style="text-align:center">الرصيد</th></tr></thead><tbody>${body||'<tr><td colspan="7">لا توجد حركات مسجلة في هذه الفترة</td></tr>'}</tbody></table><div class="report-final-box" style="border-top:4px solid ${balClr}"><div>صافي الحساب النهائي</div><h2 style="color:${balClr};margin:4px 0"><span dir="ltr" style="display:inline-block">${bal<0?'−':bal>0?'+':''}${fmt(Math.abs(bal))}</span> ${esc(S().currency)}</h2><b>${traderBalanceLabel(bal)}</b><div class="small mut" style="margin-top:4px">عدد الحركات: <b class="num-ltr">${rows.length}</b></div></div>`;
  preview={title:'كشف حساب التاجر — '+supplier.name,returnView:'detail',phone:supplier.phone||'',html,landscape:true,kind:'traderStatement',entityId:id};
  traderShowPreview()
}
function supplierPaymentReceipt(paymentId){
  let p=(db.supplierPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!p)return toast('الدفعة غير موجودة',true);
  let supplier=findSupplierById(supplierPaymentSupplierId(p));
  if(!supplier)return toast('التاجر المرتبط بالدفعة غير موجود',true);
  let from=traderPaymentDirection(p)==='fromTrader',title=from?'إشعار تحصيل من التاجر':'إشعار دفع للتاجر',bal=supplierBalance(supplier.id),remaining=bal>0?'مستحق لنا من التاجر':bal<0?'مستحق للتاجر علينا':'الحساب متوازن',note=p.notes||'—',method=p.method||'نقدي',html=docTop(title,'—',p.date||today())+`<div style="text-align:center;padding:16px;border-radius:10px;background:${from?'#eaf8f0':'#fff4e8'};border:1px solid ${from?'#91cdaa':'#edc18c'}"><div>${from?'مبلغ تم تحصيله من التاجر':'مبلغ تم دفعه للتاجر'}</div><h1 style="color:${from?'#087f5b':'#b45309'}">${m(p.amount)}</h1>${S().words?`<div>${esc(numberWords(N(p.amount)))}</div>`:''}</div><table style="width:100%;table-layout:fixed;border-collapse:collapse;direction:rtl"><colgroup><col style="width:38%"><col style="width:62%"></colgroup><tbody>${[['اسم التاجر',supplier.name],['الهاتف',supplier.phone||'—'],['نوع الحركة',from?'التاجر دفع للمعرض — إضافة للخزنة':'المعرض دفع للتاجر — خصم من الخزنة'],['المبلغ',m(p.amount)],['التاريخ',dateStr(p.date)],['طريقة الدفع',method],['ملاحظة',note],['المتبقي الكلي في الحساب',`${bal<0?'−':bal>0?'+':''}${fmt(Math.abs(bal))} ${S().currency}`],['حالة الرصيد',remaining]].map(([k,v])=>`<tr><th style="width:38%;background:#e8eef6!important;color:#26384c!important;text-align:right;vertical-align:middle;font-weight:800;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(k)}</th><td style="width:62%;background:#fff!important;color:#111!important;text-align:right;vertical-align:middle;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(v)}</td></tr>`).join('')}</tbody></table><br><div class="grid2"><b>المستلم / الدافع: ........................</b><b>التوقيع والختم: ........................</b></div>`;
  preview={title,returnView:'detail',phone:supplier.phone||'',html,landscape:false,kind:'supplierPaymentReceipt'};
  traderShowPreview()
}
/* Old return records are retained as historical sales credits; no new return transactions are created. */
function supplierReturnForm(id,returnId){
  let x=findSupplierById(id);
  if(!x)return toast('التاجر غير موجود',true);
  let z=returnId?(db.supplierReturns||[]).find(v=>String(v.id)===String(returnId)):null;
  if(returnId&&!z)return toast('الحركة التاريخية غير موجودة',true);
  openSheet(z?'تعديل حركة بيع تاريخية':'إضافة رصيد بيع تاريخي',`<input type="hidden" id="srSupplier" value="${esc(normalizeSupplierId(x.id))}"><input type="hidden" id="srId" value="${esc(z?.id||'')}">${field('srProduct','البيان / المنتج',z?.product||'','text','البيان')}${field('srAmount','قيمة البيع',String(z?.amount||''),'number','المبلغ')}${field('srDate','',z?.date||today(),'date','التاريخ')}${field('srNote','ملحوظة',z?.notes||'','textarea','ملحوظة')}${btn(z?'حفظ التعديل':'حفظ الحركة التاريخية','saveSupplierReturn()','full')}`)
}
function saveSupplierReturn(){
  let id=V('srSupplier'),rid=V('srId'),supplier=findSupplierById(id),product=V('srProduct').trim(),amount=N(V('srAmount')),date=V('srDate'),notes=V('srNote').trim();
  if(!supplier)return toast('تعذر تحديد التاجر',true);
  if(!product||amount<=0||!date)return toast('أدخل البيان والمبلغ والتاريخ بشكل صحيح',true);
  db.supplierReturns=db.supplierReturns||[];
  let old=rid?db.supplierReturns.find(z=>String(z.id)===String(rid)):null;
  if(rid&&!old)return toast('الحركة التاريخية غير موجودة',true);
  let snapshot=old?{...old}:null,record={id:old?old.id:uid(),supplier:normalizeSupplierId(supplier.id),supplierKey:normalizeSupplierId(supplier.id),supplierId:normalizeSupplierId(supplier.id),product,amount,date,notes,created:old?.created||new Date().toISOString()};
  if(old)Object.assign(old,record);else db.supplierReturns.unshift(record);
  if(!save()){if(old)Object.assign(old,snapshot);else db.supplierReturns=db.supplierReturns.filter(z=>z.id!==record.id);return}
  log(old?'تعديل بيع تاريخي':'إضافة بيع تاريخي',supplier.name+' — '+product,amount,'حسابات التجار');
  closeAll();
  supplierDetail(supplier.id);
  toast(old?'تم تعديل الحركة التاريخية':'تم حفظ الحركة التاريخية')
}
function traderMovementReceipt(kind,id){
  let rec=null,supplier=null,title='',date=today(),amount=0,paid=0,remaining=0,notes='—',product='—',qty=null,unit=null,invoice='—',direction='',effect=0,color='#047857',kindText='',cashLabel='',extra=[];
  if(kind==='purchase'){
    rec=(db.purchases||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('عملية الشراء غير موجودة',true);
    supplier=findSupplierById(rec.supplier);
    if(!supplier)return toast('التاجر المرتبط بالشراء غير موجود',true);
    title='سند شراء من تاجر';
    date=rec.date||today();
    amount=N(rec.total);
    paid=N(rec.paid);
    remaining=r(amount-paid);
    notes=rec.notes||'—';
    product=rec.productName||get('products',rec.product)?.name||'—';
    qty=N(rec.qty);
    unit=N(rec.cost);
    invoice=rec.invoice||'—';
    effect=r(-amount+paid);
    color='#047857';
    kindText='شراء بضاعة من التاجر';
    cashLabel='المبلغ المدفوع للتاجر';
    extra=[['سعر الوحدة',m(unit)],['المبلغ المتبقي على المعرض في هذه العملية',m(remaining)]];
  }else if(kind==='sale'){
    rec=(db.supplierSales||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('عملية البيع غير موجودة',true);
    supplier=findSupplierById(rec.supplier||rec.supplierKey||rec.supplierId);
    if(!supplier)return toast('التاجر المرتبط بالبيع غير موجود',true);
    title='سند بيع إلى تاجر';
    date=rec.date||today();
    amount=N(rec.total);
    paid=N(rec.received);
    remaining=r(amount-paid);
    notes=rec.notes||'—';
    product=rec.productName||get('products',rec.product)?.name||'—';
    qty=N(rec.qty);
    unit=N(rec.price);
    invoice=rec.invoice||'—';
    effect=r(amount-paid);
    color='#087f5b';
    kindText='بيع بضاعة إلى التاجر';
    cashLabel='المبلغ المقبوض من التاجر';
    extra=[['سعر الوحدة',m(unit)],['المبلغ المتبقي على التاجر في هذه العملية',m(remaining)]];
  }else if(kind==='legacy'){
    rec=(db.supplierReturns||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('الحركة التاريخية غير موجودة',true);
    supplier=findSupplierById(rec.supplier||rec.supplierKey||rec.supplierId);
    if(!supplier)return toast('التاجر المرتبط بالحركة غير موجود',true);
    title='سند بيع تاريخي محفوظ';
    date=rec.date||today();
    amount=N(rec.amount);
    notes=rec.notes||'—';
    product=rec.product||'—';
    effect=amount;
    color='#168b65';
    kindText='بيع تاريخي محفوظ من السجل السابق';
    extra=[['ملاحظة السجل', 'حركة تاريخية محفوظة؛ لا ينتج عنها تعديل مخزون عند إرسال السند']];
  }else if(kind==='discount'){
    rec=(db.supplierDiscounts||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('الخصم غير موجود',true);
    supplier=findSupplierById(rec.supplier||rec.supplierKey||rec.supplierId);
    if(!supplier)return toast('التاجر المرتبط بالخصم غير موجود',true);
    date=rec.date||today();
    amount=N(rec.amount);
    notes=rec.notes||'—';
    direction=traderDiscountDirection(rec);
    title=direction==='toTrader'?'سند خصم من المعرض للتاجر':'سند خصم للمعرض من التاجر';
    kindText=direction==='toTrader'?'خصم من المعرض للتاجر':'خصم للمعرض من التاجر';
    effect=direction==='toTrader'?-amount:amount;
    color=direction==='toTrader'?'#c2415d':'#926F1A';
    extra=[['أثر الخصم على الحساب',direction==='toTrader'?'يقلل مستحقات المعرض ويزيد المستحق للتاجر':'يزيد مستحقات المعرض على التاجر'],['تأثير الخزنة','لا يوجد — الخصم قيد حسابي فقط']];
  }else{return toast('نوع الحركة غير مدعوم للإرسال',true)}
  let bal=supplierBalance(supplier.id),effectText=effect>0?'يزيد مستحقات المعرض على التاجر':effect<0?'يزيد مستحقات التاجر على المعرض':'لا يغير الرصيد',detailRows=[['اسم التاجر',supplier.name],['هاتف التاجر',supplier.phone||'—'],['نوع الحركة',kindText],['الصنف',product],...(qty!==null?[['الكمية',fmt(qty)],['رقم الفاتورة',invoice]]:[]),['قيمة الحركة',m(amount)],...(kind==='purchase'||kind==='sale'?[[cashLabel,m(paid)]]:[]),['التاريخ',dateStr(date)],['ملاحظات',notes],...extra,['أثر الحركة على الحساب',(effect>0?'+':effect<0?'−':'')+m(Math.abs(effect))+' — '+effectText],['صافي حساب التاجر الحالي',(bal<0?'−':bal>0?'+':'')+m(Math.abs(bal))],['حالة الحساب',traderBalanceLabel(bal)]];
  let table=`<table style="width:100%;table-layout:fixed;border-collapse:collapse;direction:rtl"><colgroup><col style="width:38%"><col style="width:62%"></colgroup><tbody>${detailRows.map(([k,v])=>`<tr><th style="width:38%;background:#e8eef6!important;color:#26384c!important;text-align:right;vertical-align:middle;font-weight:800;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(k)}</th><td style="width:62%;background:#fff!important;color:#111!important;text-align:right;vertical-align:middle;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(v)}</td></tr>`).join('')}</tbody></table>`;
  let html=docTop(title,'—',date)+`<div style="text-align:center;padding:16px;margin:12px 0;border-radius:12px;background:${color}12;border:1.5px solid ${color}66;color:#172033"><div style="font-weight:800">${esc(kindText)}</div><h1 style="margin:6px 0;color:${color};font-size:27px">${m(amount)}</h1><div style="font-weight:700">${esc(supplier.name)}</div></div>${table}<div style="margin-top:14px;padding:12px;border-radius:10px;background:#f1f4f8;border:1px solid #d3dce7;text-align:center"><div style="font-size:12px;color:#40536a">صافي الحساب الحالي بعد هذه الحركة وجميع الحركات المسجلة</div><h2 style="margin:5px 0;color:${bal>0?'#087f5b':bal<0?'#b42318':'#334155'}">${bal<0?'−':bal>0?'+':''}${m(Math.abs(bal))}</h2><b style="color:${bal>0?'#087f5b':bal<0?'#b42318':'#334155'}">${esc(traderBalanceLabel(bal))}</b></div>`;
  preview={title:title+' — '+supplier.name,returnView:'detail',phone:supplier.phone||'',html,landscape:false,kind:'traderMovementReceipt'};
  traderShowPreview()
}

function deleteSupplierReturn(id){
  let z=(db.supplierReturns||[]).find(v=>String(v.id)===String(id));
  if(!z)return toast('الحركة التاريخية غير موجودة',true);
  let safe=String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف حركة البيع التاريخية من حساب التاجر؟',"confirmDeleteSupplierReturn('"+safe+"')")
}
function confirmDeleteSupplierReturn(id){
  let i=(db.supplierReturns||[]).findIndex(z=>String(z.id)===String(id));
  if(i<0)return toast('الحركة التاريخية غير موجودة',true);
  let z=db.supplierReturns[i],supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId);
  db.supplierReturns.splice(i,1);
  if(!save()){db.supplierReturns.splice(i,0,z);return}
  closeAll();
  if(supplier)supplierDetail(supplier.id);else go('suppliers');
  toast('تم حذف الحركة التاريخية وإعادة احتساب الرصيد')
}
// الوحدات ذات الأرقام التعريفية لكل صنف — إضافة مستقلة لا تغيّر السجلات القديمة
let productUnitFilter='';
let productUnitViewMemory=null;
function rememberProductUnitsView(){if(view==='units')productUnitViewMemory={query,productUnitFilter,scrollY:window.scrollY||0}}

function rerenderUnitsKeepingPosition(){let y=window.scrollY||0;closeAll();render();requestAnimationFrame(()=>window.scrollTo(0,y))}
function openUnits(productId=''){productUnitFilter=productId||'';productUnitViewMemory=null;go('units')}
function unitSaleDiscounts(u){return Array.isArray(u?.saleDiscounts)?u.saleDiscounts:[]}
function unitSaleDiscountTotal(u){return r(sum(unitSaleDiscounts(u).map(x=>N(x.amount||0))))}
function unitSaleRemaining(u){return Math.max(0,r(N(u?.salePrice||0)-N(u?.salePaid||0)-unitSaleDiscountTotal(u)))}
function unitSaleOverpayment(u){return Math.max(0,r(N(u?.salePaid||0)-N(u?.salePrice||0)))}
function migrateLegacyUnitPaperData(){
  let changed=false;
  if(!Array.isArray(db.traderInvoices)||!Array.isArray(db.productUnits))return;
  let before=structuredClone(db.productUnits);
  for(let v of db.traderInvoices){
    let u=db.productUnits.find(x=>String(x.id)===String(v.unitId||''));
    if(!u)continue;
    if(v.receivedDate&&!u.paperReceivedDate){u.paperReceivedDate=v.receivedDate;u.paperReceivedFrom=v.traderName||u.supplierName||'';changed=true}
    if(v.deliveredDate&&!u.paperDeliveredDate){u.paperDeliveredDate=v.deliveredDate;u.paperDeliveredTo=v.buyerName||u.soldTo||'';changed=true}
    if(v.invoiceNumber&&!u.paperInvoiceNumber){u.paperInvoiceNumber=v.invoiceNumber;changed=true}
  }
  if(changed&&!save()){db.productUnits=before;toast('تعذر ترحيل بعض تواريخ الورق القديمة؛ السجلات القديمة ما زالت محفوظة',true)}
}

function refreshProductUnits(){
  let rows=unitFilteredRows(),available=rows.filter(u=>u.status!=='sold').length,sold=rows.length-available,stats=document.getElementById('unitStats'),cards=document.getElementById('unitCards');
  if(stats)stats.innerHTML=`${stat('إجمالي الوحدات',rows.length)}${stat('متاحة / مباعة',available+' / '+sold,'blue')}`;
  if(cards)cards.innerHTML=productUnitCards(rows)
}







function restoreUnitSnapshot(u,snapshot){for(let k of Object.keys(u))if(!Object.prototype.hasOwnProperty.call(snapshot,k))delete u[k];Object.assign(u,snapshot)}
function unitSalePayments(u){
  let payments=Array.isArray(u?.salePayments)?u.salePayments:[];
  if(!payments.length&&N(u?.salePaid||0)>0)return [{id:'legacy-initial',amount:N(u.salePaid||0),date:u.soldDate||'',note:'المبلغ المسدد عند تسجيل البيع'}];
  return payments
}
function unitSalePaymentForm(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u||u.status!=='sold')return;
  let rem=unitSaleRemaining(u);
  if(rem<=0)return toast('تم سداد كامل المبلغ بالفعل',true);
  openSheet('تسجيل سداد من المبلغ المتبقي',`<div class="tile small"><b>${esc(u.soldTo||'—')}</b><div>المتبقي الحالي: <b class="red">${fmt(rem)}</b></div></div>${field('uspDate','تاريخ السداد',today(),'date','تاريخ السداد')}${field('uspAmount','المبلغ المسدد','','number','اكتب قيمة الدفعة') }<div class="tile small">سيتم تحديث إجمالي المدفوع والمتبقي، وإضافة الدفعة إلى الخزنة وسجل المشتري.</div>${btn('حفظ الدفعة',`saveUnitSalePayment('${id}')`,'full')}`)
}
function saveUnitSalePayment(id){
  let u=(db.productUnits||[]).find(x=>x.id===id),date=V('uspDate')||today(),amountRaw=V('uspAmount'),amount=N(amountRaw);
  if(!u||u.status!=='sold')return toast('تعذر العثور على عملية البيع',true);
  let oldPaid=N(u.salePaid||0),remaining=unitSaleRemaining(u);
  if(amountRaw===''||!date||amount<=0||amount>remaining)return toast('أدخل مبلغًا صحيحًا لا يتجاوز المبلغ المتبقي',true);
  let old=structuredClone(u),payments=Array.isArray(u.salePayments)?u.salePayments.slice():[];
  if(!payments.length&&oldPaid>0)payments.push({id:uid(),amount:oldPaid,date:u.soldDate||'',note:'المبلغ المسدد عند تسجيل البيع'});
  let payment={id:uid(),amount,date,note:'دفعة سداد'};
  payments.push(payment);
  u.salePayments=payments;
  u.salePaid=r(oldPaid+amount);
  u.saleRemaining=r(Math.max(0,N(u.salePrice||0)-u.salePaid));
  syncIncomeMove('unitSalePayment',payment.id,{title:'دفعة مشتري وحدة — '+(u.soldTo||'')+' — '+u.chassisNumber,amount,date,notes:'دفعة سداد'});
  if(!save()){
    restoreUnitSnapshot(u,old);
    removeIncomeMove('unitSalePayment',payment.id);
    return toast('تعذر حفظ الدفعة؛ لم يتم اعتمادها',true)
  }
  log('سداد من باقي بيع وحدة',(u.soldTo||'')+' — '+(u.chassisNumber||''),amount,'الوحدات');
  closeAll();
  unitBuyerDetails(id);
  toast('تم تسجيل الدفعة وتحديث المبلغ المتبقي وإضافة التحصيل إلى الخزنة')
}
function unitSalePaymentEditForm(unitId,paymentId){
  let u=(db.productUnits||[]).find(x=>x.id===unitId),p=unitSalePayments(u).find(x=>String(x.id)===String(paymentId));
  if(!u||!p)return toast('الدفعة غير موجودة',true);
  openSheet('تعديل دفعة المشتري',`${field('uepAmount','مبلغ الدفعة',p.amount,'number','المبلغ')}${field('uepDate','تاريخ الدفعة',p.date||today(),'date','التاريخ')}${field('uepNote','ملاحظات',p.note||'','text','ملاحظات')}${btn('حفظ التعديل',`updateUnitSalePayment('${unitId}','${paymentId}')`,'full')}`)
}
function updateUnitSalePayment(unitId,paymentId){
  let u=(db.productUnits||[]).find(x=>x.id===unitId),p=unitSalePayments(u).find(x=>String(x.id)===String(paymentId));
  if(!u||!p)return toast('الدفعة غير موجودة',true);
  let amountRaw=V('uepAmount'),amount=N(amountRaw),date=V('uepDate')||today(),note=V('uepNote').trim(),old=structuredClone(u),oldCash=(db.cashMoves||[]).slice(),delta=amount-N(p.amount||0);
  if(amountRaw===''||amount<=0||(p.kind!=='initial'&&delta>unitSaleRemaining(u)+0.001))return toast('أدخل مبلغاً صحيحاً ولا تجعل المدفوع أكبر من سعر البيع',true);
  let real=(u.salePayments||[]).find(x=>String(x.id)===String(paymentId));
  if(!real)return toast('هذه الدفعة القديمة لا يمكن تعديلها مباشرة',true);
  Object.assign(real,{amount,date,note});
  u.salePaid=r(Math.max(0,N(u.salePaid||0)+delta));
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(p.kind==='initial')syncIncomeMove('unitSaleInitial',u.id,{title:'تحصيل بيع وحدة — '+u.soldTo+' — '+u.chassisNumber,amount,date,notes:note||'الدفعة الأولى عند البيع'});else syncIncomeMove('unitSalePayment',paymentId,{title:'دفعة مشتري وحدة — '+u.soldTo+' — '+u.chassisNumber,amount,date,notes:note});
  if(!save()){restoreUnitSnapshot(u,old);db.cashMoves=oldCash;return toast('تعذر حفظ التعديل',true)}
  log('تعديل دفعة مشتري وحدة',u.soldTo+' — '+u.chassisNumber,delta,'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم تعديل الدفعة وتحديث الخزنة وحساب المشتري')
}
function deleteUnitSalePayment(unitId,paymentId){
  let u=(db.productUnits||[]).find(x=>x.id===unitId),p=unitSalePayments(u).find(x=>String(x.id)===String(paymentId));
  if(!u||!p)return toast('الدفعة غير موجودة',true);
  if(p.id==='legacy-initial')return toast('هذه الدفعة القديمة لا يمكن حذفها منفردة؛ عدّل بيانات البيع أولاً',true);
  let old=structuredClone(u),oldCash=(db.cashMoves||[]).slice();
  u.salePayments=(u.salePayments||[]).filter(x=>String(x.id)!==String(paymentId));
  u.salePaid=r(Math.max(0,N(u.salePaid||0)-N(p.amount||0)));
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(p.kind==='initial')removeIncomeMove('unitSaleInitial',u.id);else removeIncomeMove('unitSalePayment',paymentId);
  if(!save()){restoreUnitSnapshot(u,old);db.cashMoves=oldCash;return toast('تعذر حذف الدفعة',true)}
  log('حذف دفعة مشتري وحدة',u.soldTo+' — '+u.chassisNumber,-N(p.amount||0),'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم حذف الدفعة وتحديث الخزنة وحساب المشتري')
}
function unitSaleDiscountForm(unitId){
  let u=unitById(unitId);
  if(!u||u.status!=='sold')return toast('لا توجد عملية بيع مسجلة لهذه الوحدة',true);
  if(['creditSale','contract','supplierSale'].includes(u.saleSourceType))return toast('هذه الوحدة مرتبطة ببيع أو عقد في سجل آخر؛ سجّل الخصم من العملية الأصلية حتى يتحدث حساب العميل أو التاجر بشكل صحيح',true);
  let rem=unitSaleRemaining(u);
  if(rem<=0)return toast('لا يوجد مبلغ متبقٍ لإضافة خصم عليه',true);
  openSheet('إضافة خصم للمشتري',`<div class="tile small"><b>${esc(u.soldTo||'—')}</b><div>المتبقي قبل الخصم: <b class="red">${fmt(rem)}</b></div><div class="mut">الخصم يخفض مديونية المشتري فقط ولا يُسجل أي حركة في الخزنة.</div></div>${field('usdAmount','قيمة الخصم','','number','قيمة الخصم')}${field('usdDate','تاريخ الخصم',today(),'date','التاريخ')}${field('usdNote','سبب الخصم أو ملاحظات','','text','ملاحظات')}${btn('حفظ الخصم',`saveUnitSaleDiscount('${unitId}')`,'full')}`)
}
function saveUnitSaleDiscount(unitId){
  let u=unitById(unitId),raw=V('usdAmount'),amount=N(raw),date=V('usdDate')||today(),note=V('usdNote').trim();
  if(!u||u.status!=='sold'||['creditSale','contract','supplierSale'].includes(u.saleSourceType))return toast('لا يمكن تسجيل الخصم من هذه الشاشة؛ راجع سجل البيع الأصلي',true);
  if(raw===''||amount<=0||amount>unitSaleRemaining(u)+0.001||!date)return toast('أدخل خصماً صحيحاً لا يتجاوز المبلغ المتبقي',true);
  let old=structuredClone(u),discount={id:uid(),amount:r(amount),date,note,kind:'discount',created:new Date().toISOString()};
  u.saleDiscounts=unitSaleDiscounts(u).concat(discount);
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(!save()){restoreUnitSnapshot(u,old);return toast('تعذر حفظ الخصم',true)}
  log('خصم لمشتري وحدة',u.soldTo+' — '+unitIdentity(u),-amount,'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم تسجيل الخصم وتخفيض المديونية دون التأثير على الخزنة')
}
function unitSaleDiscountEditForm(unitId,discountId){
  let u=unitById(unitId),d=unitSaleDiscounts(u).find(x=>String(x.id)===String(discountId));
  if(!u||!d)return toast('الخصم غير موجود',true);
  openSheet('تعديل خصم المشتري',`${field('usdeAmount','قيمة الخصم',d.amount,'number','قيمة الخصم')}${field('usdeDate','تاريخ الخصم',d.date||today(),'date','التاريخ')}${field('usdeNote','ملاحظات',d.note||'','text','ملاحظات')}${btn('حفظ التعديل',`updateUnitSaleDiscount('${unitId}','${discountId}')`,'full')}`)
}
function updateUnitSaleDiscount(unitId,discountId){
  let u=unitById(unitId),d=unitSaleDiscounts(u).find(x=>String(x.id)===String(discountId)),raw=V('usdeAmount'),amount=N(raw),date=V('usdeDate')||today(),note=V('usdeNote').trim();
  if(!u||!d)return toast('الخصم غير موجود',true);
  let max=unitSaleRemaining(u)+N(d.amount||0);
  if(raw===''||amount<=0||amount>max+0.001||!date)return toast('قيمة الخصم غير صحيحة أو تتجاوز المتبقي',true);
  let old=structuredClone(u),oldAmount=N(d.amount||0);
  Object.assign(d,{amount:r(amount),date,note});
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(!save()){restoreUnitSnapshot(u,old);return toast('تعذر تعديل الخصم',true)}
  log('تعديل خصم مشتري وحدة',u.soldTo+' — '+unitIdentity(u),r(amount-oldAmount),'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم تعديل الخصم دون أي حركة في الخزنة')
}
function deleteUnitSaleDiscount(unitId,discountId){
  let u=unitById(unitId),d=unitSaleDiscounts(u).find(x=>String(x.id)===String(discountId));
  if(!u||!d)return toast('الخصم غير موجود',true);
  let old=structuredClone(u);
  u.saleDiscounts=unitSaleDiscounts(u).filter(x=>String(x.id)!==String(discountId));
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(!save()){restoreUnitSnapshot(u,old);return toast('تعذر حذف الخصم',true)}
  log('حذف خصم مشتري وحدة',u.soldTo+' — '+unitIdentity(u),-N(d.amount||0),'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم حذف الخصم وإعادة قيمته إلى مديونية المشتري دون تغيير الخزنة')
}
function callUnitBuyer(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u||!u.soldPhone)return toast('لا يوجد رقم هاتف مسجل للمشتري',true);
  dialNumber(u.soldPhone)
}
function cancelUnitPaperPrompt(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  if(stage==='received'){
    if(!u.paperReceivedDate)return toast('لا يوجد استلام ورق مسجل لإلغائه حالياً',true);
    if(u.paperDeliveredDate)return toast('ألغِ تسليم الورق أولاً حتى يظل ترتيب الحركتين صحيحاً',true);
    confirmBox('هل تريد إلغاء استلام الورق من المورد وإعادته إلى حالة لم يُستلم؟',`clearUnitPaper('${esc(id)}','received')`)
  }else if(stage==='delivered'){
    if(!u.paperDeliveredDate)return toast('لا يوجد تسليم ورق مسجل لإلغائه حالياً',true);
    confirmBox('هل تريد إلغاء تسليم الورق للزبون وإعادته إلى حالة لم يُسلّم؟',`clearUnitPaper('${esc(id)}','delivered')`)
  }
}
function selectUnitPaperStage(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  if(stage==='not_received'){
    if(u.paperDeliveredDate)return toast('ألغِ تسليم الورق أولاً لإعادته إلى لم يُستلم',true);
    if(u.paperReceivedDate)return confirmBox('هل تريد إعادة حالة الورق إلى لم يُستلم؟',`clearUnitPaper('${esc(id)}','received')`);
    return toast('الحالة الحالية هي بالفعل: لم يُستلم')
  }
  if(stage==='in_showroom'){if(!u.paperReceivedDate)return unitPaperReceiveForm(id);return setUnitPaperStage(id,'in_showroom')}
  if(stage==='processing'||stage==='ready'){
    if(!u.paperReceivedDate){
      let old=structuredClone(u);
      u.paperReceivedDate=today();
      u.paperReceivedFrom=u.paperReceivedFrom||u.supplierName||'المورد';
      u.paperStage=stage;
      u.paperUpdatedAt=new Date().toISOString();
      if(!save()){Object.assign(u,old);return toast('تعذر تحديث حالة الورق',true)}
      log('تحديث مرحلة ورق وحدة',`${unitIdentity(u)} ← ${PAPER_STAGES.find(s=>s.key===stage)?.label||stage}`,0,'الوحدات');
      rerenderUnitsKeepingPosition();
      unitPaperMenu(id);
      return toast(`تم تسجيل الاستلام وتحديث الحالة إلى: ${PAPER_STAGES.find(s=>s.key===stage)?.label||stage}`)
    }
    return setUnitPaperStage(id,stage)
  }
  if(stage==='delivered'){return unitPaperDeliverForm(id)}
}
function unitPaperMenu(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  let received=!!u.paperReceivedDate,delivered=!!u.paperDeliveredDate,curStage=unitPaperStage(u),curInfo=unitPaperStageInfo(u),curIdx=PAPER_STAGES.findIndex(s=>s.key===curStage);
  openSheet('ورق الوحدة — '+esc(u.productName||''),`<div class="v212-stepper">${PAPER_STAGES.map((s,idx)=>`<button type="button" class="v212-step-btn ${idx<=curIdx?'is-done':''} ${idx===curIdx?'is-cur':''}" onclick="selectUnitPaperStage('${esc(id)}','${s.key}')"><i>${idx+1}</i><small>${s.label}</small></button>`).join('')}</div><div class="tile small" style="display:grid;gap:10px;margin-top:8px"><div class="row between" style="align-items:center;gap:8px"><div class="grow"><b>استلام الورق من المورد:</b> <span class="${received?'green':'orange'}">${received?dateStr(u.paperReceivedDate):'لم يُستلم'}</span>${u.paperReceivedFrom?' • '+esc(u.paperReceivedFrom):''}${u.paperInvoiceNumber?' • رقم الورق: '+esc(u.paperInvoiceNumber):''}</div><button type="button" class="ic paper-x-btn ${received?'is-active':''}" title="إلغاء الاستلام" aria-label="إلغاء استلام الورق" onclick="cancelUnitPaperPrompt('${esc(id)}','received')">${I('close')}</button></div><div style="height:1px;background:var(--line)"></div><div><div class="row between" style="align-items:center;gap:8px;margin-bottom:8px"><b>الحالة الحالية:</b><span class="v212-badge v212-b-${curInfo.color}">${curInfo.label}</span></div><div class="paper-stage-grid">${PAPER_STAGES.map(s=>`<button type="button" class="paper-stage-chip ${s.key===curStage?'is-cur v212-b-'+s.color:''}" onclick="selectUnitPaperStage('${esc(id)}','${s.key}')">${s.label}</button>`).join('')}</div></div><div style="height:1px;background:var(--line)"></div><div class="row between" style="align-items:center;gap:8px"><div class="grow"><b>تسليم الورق للزبون:</b> <span class="${delivered?'green':'orange'}">${delivered?dateStr(u.paperDeliveredDate):'لم يُسلّم'}</span>${u.paperDeliveredTo?' • '+esc(u.paperDeliveredTo):''}</div><button type="button" class="ic paper-x-btn ${delivered?'is-active':''}" title="إلغاء التسليم" aria-label="إلغاء تسليم الورق" onclick="cancelUnitPaperPrompt('${esc(id)}','delivered')">${I('close')}</button></div></div><div class="grid2"><button type="button" class="chip good" onclick="unitPaperReceiveForm('${esc(id)}')">استلام ورق من مورد</button><button type="button" class="chip" onclick="unitPaperDeliverForm('${esc(id)}')">تسليم الورق للزبون</button></div>${curStage==='ready'&&u.soldPhone?`<div style="margin-top:8px">${btn('إبلاغ المشتري عبر واتساب أن الورق جاهز',`notifyBuyerPaperReady('${esc(id)}')`,'good full')}</div>`:''}<div class="small mut" style="margin-top:8px">اضغط على أي حالة بالأعلى لتغيير حالة الورق فوراً، أو استخدم علامة × لإلغاء الاستلام أو التسليم.</div>`)
}
function unitPaperReceiveForm(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  openSheet('استلام ورق من مورد',`${field('upPaperFrom','اسم المورد',u.paperReceivedFrom||u.supplierName||'','text','اسم المورد')}${field('upPaperReceivedDate','تاريخ استلام الورق',u.paperReceivedDate||today(),'date','تاريخ الاستلام')}${field('upPaperNo','رقم الفاتورة / الورق (اختياري)',u.paperInvoiceNumber||'','text','رقم الفاتورة')}${btn('حفظ استلام الورق',`saveUnitPaper('${esc(id)}','received')`,'full')}`)
}
function unitPaperDeliverForm(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  openSheet('تسليم الورق للزبون',`${!u.paperReceivedDate?`<div class="small orange" style="margin-bottom:8px">ملاحظة: سيتم تسجيل تاريخ الاستلام تلقائياً بنفس تاريخ التسليم إن لم يكن مسجلاً.</div>`:''}${field('upPaperTo','اسم الزبون المستلم',u.paperDeliveredTo||u.soldTo||'','text','اسم الزبون المستلم')}${field('upPaperDeliveredDate','تاريخ تسليم الورق',u.paperDeliveredDate||today(),'date','تاريخ التسليم')}${btn('حفظ تسليم الورق',`saveUnitPaper('${esc(id)}','delivered')`,'full')}`)
}
function saveUnitPaper(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  let old=structuredClone(u);
  if(stage==='received'){
    let date=V('upPaperReceivedDate'),from=V('upPaperFrom').trim(),number=V('upPaperNo').trim();
    if(!date||!from)return toast('أدخل اسم المورد وتاريخ الاستلام',true);
    if(u.paperDeliveredDate&&date>u.paperDeliveredDate)return toast('تاريخ الاستلام لا يمكن أن يكون بعد تاريخ التسليم',true);
    Object.assign(u,{paperReceivedDate:date,paperReceivedFrom:from,paperInvoiceNumber:number,paperStage:u.paperStage&&u.paperStage!=='not_received'?u.paperStage:'in_showroom'});
  }else if(stage==='delivered'){
    let date=V('upPaperDeliveredDate'),to=V('upPaperTo').trim();
    if(!date||!to)return toast('أدخل اسم الزبون وتاريخ التسليم بشكل صحيح',true);
    if(!u.paperReceivedDate){u.paperReceivedDate=date;u.paperReceivedFrom=u.paperReceivedFrom||u.supplierName||'المورد'}
    if(date<u.paperReceivedDate)return toast('تاريخ التسليم لا يمكن أن يكون قبل تاريخ الاستلام',true);
    Object.assign(u,{paperDeliveredDate:date,paperDeliveredTo:to,paperStage:'delivered'});
  }else return;
  u.paperUpdatedAt=new Date().toISOString();
  if(!save()){Object.assign(u,old);return}
  log(stage==='received'?'استلام ورق وحدة من المورد':'تسليم ورق وحدة للزبون',u.productName+' — '+u.chassisNumber,0,'الوحدات');
  rerenderUnitsKeepingPosition();
  closeAll();
  unitPaperMenu(id);
  toast(stage==='received'?'تم تسجيل استلام الورق وتحديث الحالة إلى في المعرض':'تم تسجيل تسليم الورق للزبون')
}
function clearUnitPaper(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  let old=structuredClone(u),title='',detail='';
  if(stage==='received'){
    if(!u.paperReceivedDate){closeAll();unitPaperMenu(id);return toast('لا يوجد استلام مسجل لإلغائه',true)}
    if(u.paperDeliveredDate){closeAll();unitPaperMenu(id);return toast('ألغِ تسليم الورق أولاً، ثم يمكنك إلغاء الاستلام',true)}
    Object.assign(u,{paperReceivedDate:'',paperReceivedFrom:'',paperInvoiceNumber:'',paperStage:'not_received'});
    title='إلغاء استلام ورق وحدة';
    detail='إعادة حالة استلام الورق إلى لم يُستلم'
  }else if(stage==='delivered'){
    if(!u.paperDeliveredDate){closeAll();unitPaperMenu(id);return toast('لا يوجد تسليم مسجل لإلغائه',true)}
    Object.assign(u,{paperDeliveredDate:'',paperDeliveredTo:'',paperStage:u.paperReceivedDate?'in_showroom':'not_received'});
    title='إلغاء تسليم ورق وحدة';
    detail='إعادة حالة تسليم الورق إلى لم يُسلّم'
  }else return;
  u.paperUpdatedAt=new Date().toISOString();
  if(!save()){Object.assign(u,old);return toast('تعذر حفظ التغيير؛ لم يتم إلغاء الحركة',true)}
  log(title,(u.productName||'')+' — '+(u.chassisNumber||'')+' — '+detail,0,'الوحدات');
  rerenderUnitsKeepingPosition();
  closeAll();
  unitPaperMenu(id);
  toast(stage==='received'?'تم إلغاء الاستلام وإعادة الحالة إلى لم يُستلم':'تم إلغاء التسليم وإعادة الحالة إلى لم يُسلّم')
}


function normalizeMerchantWhatsAppPhone(raw){
  let digits=toLatinDigits(raw).replace(/\D/g,'');
  if(digits.startsWith('0020'))digits=digits.slice(2);else if(digits.startsWith('00'))digits=digits.slice(2);
  if(digits.startsWith('01'))digits='20'+digits.slice(1);
  return /^201[0125]\d{8}$/.test(digits)?digits:''
}
function merchantBalanceWhatsAppStatus(balance){return balance>0?'لنا لديكم':balance<0?'لكم لدينا':'خالص'}
function merchantLatestTransaction(id){
  const key=normalizeSupplierId(id),items=[];
  const add=(rows,type,amountField,supplierField)=>{for(const x of rows||[]){
      const sid=supplierField? supplierField(x):x.supplier||x.supplierKey||x.supplierId;
      if(!sameSupplierId(sid,key))continue;
      items.push({type,amount:N(x[amountField]||0),date:x.date||'',created:x.createdAt||x.created||x.updatedAt||''})
    }};
  add(db.purchases,'شراء من التاجر','total');
  add(db.supplierSales,'بيع للتاجر','total');
  add(db.supplierReturns,'بيع تاريخي','amount');
  for(const x of db.supplierPayments||[]){
    if(!sameSupplierId(supplierPaymentSupplierId(x),key))continue;
    items.push({type:traderPaymentDirection(x)==='fromTrader'?'تحصيل من التاجر':'دفع للتاجر',amount:N(x.amount),date:x.date||'',created:x.createdAt||x.created||x.updatedAt||''})
  }
  for(const x of db.supplierDiscounts||[]){
    if(!sameSupplierId(x.supplier||x.supplierKey||x.supplierId,key))continue;
    items.push({type:traderDiscountDirection(x)==='forShowroom'?'خصم للمعرض من التاجر':'خصم من المعرض للتاجر',amount:N(x.amount),date:x.date||'',created:x.createdAt||x.created||x.updatedAt||''})
  }
  const transactionTimestamp=x=>{
    const date=Date.parse((x.date||'')+'T23:59:59');
    if(Number.isFinite(date))return date;
    const created=Date.parse(x.created||'');
    return Number.isFinite(created)?created:0
  };
  const recordedTimestamp=x=>{const created=Date.parse(x.created||'');return Number.isFinite(created)?created:0};
  items.sort((a,b)=>transactionTimestamp(b)-transactionTimestamp(a)||recordedTimestamp(b)-recordedTimestamp(a));
  return items[0]||null;
}
function sendMerchantWhatsAppSummary(merchantId){
  const supplier=findSupplierById(merchantId);
  if(!supplier)return toast('التاجر غير موجود',true);
  if(!String(supplier.phone||'').trim())return toast('لا يوجد رقم هاتف مسجل لهذا التاجر',true);
  const phone=normalizeMerchantWhatsAppPhone(supplier.phone);
  if(!phone)return toast('رقم هاتف التاجر غير صالح؛ راجع رقم الهاتف المصري المسجل',true);
  const balance=supplierBalance(supplier.id),status=merchantBalanceWhatsAppStatus(balance),last=merchantLatestTransaction(supplier.id);
  const lastText=last?`آخر حركة مسجلة: ${last.type} — ${fmt(last.amount)} ${S().currency} — ${dateStr(last.date)}.`:'لا توجد حركات مالية مسجلة حتى الآن.';
  const message=`السلام عليكم أ/ ${supplier.name||'التاجر'}،\nتحية طيبة من معرض الناجح.\n\nصافي الحساب: ${fmt(Math.abs(balance))} ${S().currency}.\nحالة الحساب: ${status}.\n${lastText}\n\nنشكركم على حسن التعامل معنا.\n${S().waFooter||''}`;
  openWa(phone,message);
}
function toggleSupplierProfileMenu(event,id){
  if(event&&event.stopPropagation)event.stopPropagation();
  supplierProfileMenuOpen=!supplierProfileMenuOpen;
  supplierDetail(id)
}
function supplierProfileMenuAction(action,id){
  supplierProfileMenuOpen=false;
  if(action==='edit')return supplierForm(id);
  if(action==='delete')return supplierDelete(id)
}
function toggleEmployeeProfileMenu(event,id){
  if(event&&event.stopPropagation)event.stopPropagation();
  employeeProfileMenuOpen=!employeeProfileMenuOpen;
  employeeDetail(id)
}
function employeeProfileMenuAction(action,id){
  employeeProfileMenuOpen=false;
  if(action==='edit')return employeeForm(id);
  if(action==='delete')return employeeDelete(id)
}
function toggleContractProfileMenu(event){if(event&&event.stopPropagation)event.stopPropagation();contractProfileMenuOpen=!contractProfileMenuOpen;detail()}
function toggleCustomerProfileMenu(event,id){
  if(event&&event.stopPropagation)event.stopPropagation();
  customerProfileMenuOpen=!customerProfileMenuOpen;
  customerPage()
}
function customerProfileMenuAction(action,id){
  customerProfileMenuOpen=false;
  if(action==='edit'){closeAll();return recordForm('customers',id)}
  if(action==='delete')return confirmBox('هل تريد نقل سجل الزبون إلى سلة المحذوفات؟',`deleteRecord('customers','${id}')`)
}
document.addEventListener('click',event=>{
  if(!customerProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.customer-profile-menu-wrap'))return;
  customerProfileMenuOpen=false;
  if(view==='customer'&&cpid)customerPage();else document.querySelectorAll('.customer-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
function contractProfileMenuAction(action){
  contractProfileMenuOpen=false;
  if(action==='cancelSettlement')return confirmBox('هل تريد إلغاء دفعة المخالصة والخصم؟','cancelSettlement()');
  if(action==='edit'){closeAll();return startWizard(cid)}
  if(action==='delete')return confirmBox('هل تريد نقل العقد إلى سلة المحذوفات؟ ستُخصم مقدمته وأقساطه من الخزينة وتعود الوحدة للمخزون.',`deleteRecord('contracts','${cid}')`)
}
document.addEventListener('click',event=>{
  if(!contractProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.contract-profile-menu-wrap'))return;
  contractProfileMenuOpen=false;
  if(view==='detail'&&cid)detail();else document.querySelectorAll('.contract-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
document.addEventListener('click',event=>{
  if(!employeeProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.employee-profile-menu-wrap'))return;
  employeeProfileMenuOpen=false;
  if(view==='employeeDetail'&&sub)employeeDetail(sub);else document.querySelectorAll('.employee-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
document.addEventListener('click',event=>{
  if(!supplierProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.supplier-profile-menu-wrap'))return;
  supplierProfileMenuOpen=false;
  if(view==='suppliers'&&traderScreen==='detail'&&currentTraderId)supplierDetail(currentTraderId);else document.querySelectorAll('.supplier-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
function supplierDetail(id){
  if(view==='suppliers'&&traderScreen==='list')traderRememberPage();
  traderScreen='detail';
  currentTraderId=id;
  let x=findSupplierById(id);
  if(!x)return go('suppliers');
  let key=normalizeSupplierId(id),purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,key)),sales=traderSalesFor(key),legacy=traderLegacySalesFor(key),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),key)),discounts=traderDiscountsFor(key),allRows=traderStatementRows(key),rows=allRows.slice(),totalRows=rows.length,filter=traderStatementFilter||'all';
  if(filter==='credit')rows=rows.filter(z=>z.delta<0);else if(filter==='debit')rows=rows.filter(z=>z.delta>0);else if(filter==='largest')rows.sort((a,b)=>Math.abs(b.amount)-Math.abs(a.amount));else rows.sort((a,b)=>filter==='oldest'?String(a.date).localeCompare(String(b.date)):String(b.date).localeCompare(String(a.date)));
  let buys=sum(purchases.map(z=>N(z.total))),salesTotal=sum(sales.map(z=>N(z.total)))+sum(legacy.map(z=>N(z.amount))),paidTo=sum(purchases.map(z=>N(z.paid||0)))+sum(payments.filter(z=>traderPaymentDirection(z)==='toTrader').map(z=>N(z.amount))),received=sum(sales.map(z=>N(z.received||0)))+sum(payments.filter(z=>traderPaymentDirection(z)==='fromTrader').map(z=>N(z.amount))),discountFor=sum(discounts.filter(z=>traderDiscountDirection(z)==='forShowroom').map(z=>N(z.amount))),discountTo=sum(discounts.filter(z=>traderDiscountDirection(z)==='toTrader').map(z=>N(z.amount))),bal=supplierBalance(id);
  let profileMenu=`<div class="supplier-profile-menu-wrap"><button class="ic" type="button" onclick="toggleSupplierProfileMenu(event,'${esc(id)}')" title="خيارات التاجر" aria-label="خيارات التاجر">${I('more')}</button>${supplierProfileMenuOpen?`<div class="supplier-profile-dropdown" role="menu"><button type="button" role="menuitem" onclick="supplierProfileMenuAction('edit','${esc(id)}')">${I('edit')}<span>تعديل بيانات التاجر</span></button><button type="button" role="menuitem" class="is-danger" onclick="supplierProfileMenuAction('delete','${esc(id)}')">${I('trash')}<span>حذف التاجر</span></button></div>`:''}</div>`;
  page(header(supplierHeaderTitle(x,36),profileMenu,"traderBackPage()"),`<section class="supplier-profile-hero"><div class="supplier-profile-top"><div class="supplier-profile-person">${supplierAvatar(x,64)}<div class="supplier-profile"><b>${esc(x.name)}</b><div class="merchant-phone-row"><span class="ltr num-ltr">${esc(x.phone||'بدون هاتف')}</span></div><span class="supplier-status ${bal>0?'is-positive':bal<0?'is-negative':'is-zero'}">${traderBalanceLabel(bal)}</span></div></div>${String(x.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0?`<div class="employee-hero-contacts"><button type="button" class="merchant-circle-btn is-call is-hero-lg" onclick="callSupplier('${esc(id)}')" aria-label="اتصال بالتاجر" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-hero-lg" onclick="sendMerchantWhatsAppSummary('${esc(id)}')" aria-label="واتساب التاجر" title="واتساب">${I('wa')}</button></div>`:''}</div><div class="supplier-profile-stats"><div><span>إجمالي المشتريات</span><b>${fmt(buys)}</b></div><div><span>إجمالي المبيعات</span><b>${fmt(salesTotal)}</b></div><div><span>المدفوع للتاجر</span><b>${fmt(paidTo)}</b></div></div></section><section class="supplier-overview-grid"><div><small>المقبوض من التاجر</small><b class="green">${fmt(received)} ${esc(S().currency)}</b></div><div><small>خصم مكتسب (لنا)</small><b class="purple">${fmt(discountFor)} ${esc(S().currency)}</b></div><div><small>خصم مسموح (للتاجر)</small><b class="orange">${fmt(discountTo)} ${esc(S().currency)}</b></div></section><section class="supplier-balance-panel ${bal>0?'is-positive':bal<0?'is-negative':'is-zero'}"><small>صافي الحساب النهائي</small><strong class="num-ltr">${bal<0?'-':bal>0?'+':''}${fmt(Math.abs(bal))} ${esc(S().currency)}</strong><b>${traderBalanceLabel(bal)}</b></section><div class="supplier-detail-action-grid merchant-profile-actions merchant-profile-actions-6 pill-action-grid-3"><button type="button" class="supplier-detail-action pill-action-btn" onclick="purchaseForm('${esc(id)}')">${I('cartDown')}<span><b>شراء</b></span></button><button type="button" class="supplier-detail-action pill-action-btn" onclick="saleForm('${esc(id)}')">${I('invoiceDollar')}<span><b>بيع</b></span></button><button type="button" class="supplier-detail-action pill-action-btn" onclick="traderStatementPreview('${esc(id)}')">${I('file')}<span><b>كشف حساب</b></span></button><button type="button" class="supplier-detail-action pill-action-btn is-payment" onclick="supplierPaymentForm('${esc(id)}','toTrader')">${I('money')}<span><b>دفع للتاجر</b></span></button><button type="button" class="supplier-detail-action pill-action-btn is-collection" onclick="supplierPaymentForm('${esc(id)}','fromTrader')">${I('download')}<span><b>تحصيل من تاجر</b></span></button><button type="button" class="supplier-detail-action pill-action-btn" onclick="supplierDiscountForm('${esc(id)}')">${I('tag')}<span><b>خصم</b></span></button></div><div class="section exec-section-head">حركة الحساب <em class="count-pill">${rows.length}${rows.length!==totalRows?' / '+totalRows:''}</em></div><div class="trader-filter-tabs" role="tablist" aria-label="تصفية حركات الحساب">${[['all','الأحدث'],['oldest','الأقدم'],['credit','دائن له'],['debit','مدين لنا'],['largest','الأعلى']].map(([k,lbl])=>`<button type="button" role="tab" aria-selected="${filter===k}" class="chip ${filter===k?'on':''}" onclick="traderStatementFilter='${k}';supplierDetail('${esc(id)}')">${lbl}</button>`).join('')}</div>${rows.map(z=>{
    let moveCls=z.kind==='purchase'?'is-purchase':(z.kind==='sale'||z.kind==='legacySale')?'is-sale':z.kind==='payOut'?'is-pay-out':z.kind==='payIn'?'is-pay-in':z.kind==='discountForShowroom'?'is-discount-for':z.kind==='discountToTrader'?'is-discount-to':'';
    let cls=z.kind==='purchase'?'blue':z.kind==='payOut'?'red':z.kind==='sale'||z.kind==='legacySale'||z.kind==='payIn'?'green':z.kind==='discountForShowroom'?'purple':z.kind==='discountToTrader'?'orange':z.delta>0?'green':z.delta<0?'red':'blue',movement=z.delta>0?'مستحق لنا':z.delta<0?'مستحق له':'متوازن';
    return `<div class="card move-card ${moveCls}"><div class="move-card-row-top"><b>${esc(z.type)}</b><b class="${cls} num-ltr">${z.delta<0?'-':'+'}${fmt(Math.abs(z.amount))} ${esc(S().currency)}</b></div><div class="move-card-row-meta"><div class="move-meta-stack"><div class="small mut move-meta-text">${dateStr(z.date)} • ${esc(z.detail||'')}</div>${z.cash?`<div class="small ${z.kind==='purchase'?'red':'green'}">${z.kind==='purchase'?'دُفع للتاجر':'مقبوض من التاجر'}: <span class="num-ltr">${fmt(z.cash)} ${esc(S().currency)}</span></div>`:''}<span class="move-impact-pill ${z.delta>0?'is-positive':z.delta<0?'is-negative':'is-zero'}">${movement}</span></div><div class="move-icon-actions">${z.purchaseId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('purchase','${esc(z.purchaseId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="purchaseEditForm('${esc(z.purchaseId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deletePurchase('${esc(z.purchaseId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.saleId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('sale','${esc(z.saleId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="traderSaleEditForm('${esc(z.saleId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteTraderSale('${esc(z.saleId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.legacyId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('legacy','${esc(z.legacyId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="supplierReturnForm('${id}','${esc(z.legacyId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteSupplierReturn('${esc(z.legacyId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.paymentId?`<button type="button" class="move-icon-btn" onclick="supplierPaymentReceipt('${esc(z.paymentId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="supplierPaymentEditForm('${esc(z.paymentId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteSupplierPayment('${esc(z.paymentId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.discountId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('discount','${esc(z.discountId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="supplierDiscountForm('${id}','${esc(z.discountId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteSupplierDiscount('${esc(z.discountId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}</div></div></div>`
  }).join('')||empty('لا توجد حركات في هذا التصنيف','file')}`,true)
}
function callSupplier(id){
  let x=findSupplierById(id);
  if(!x)return;
  if(!x.phone)return toast('لا يوجد رقم هاتف مسجل لهذا التاجر',true);
  dialNumber(x.phone)
}
function supplierDelete(id){
  let x=findSupplierById(id);
  if(!x)return;
  let purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,id)),sales=traderSalesFor(id),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),id)),returns=traderLegacySalesFor(id),discounts=traderDiscountsFor(id);
  if(purchases.length||sales.length||payments.length||returns.length||discounts.length||Math.abs(N(x.opening||0))>0.001)return toast('لا يمكن حذف التاجر لوجود رصيد افتتاحي أو حركات مالية مرتبطة به؛ احتفظ بسجل الحساب لحماية البيانات المحاسبية.',true);
  let safeId=String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف التاجر «'+esc(x.name)+'» نهائيًا؟',"confirmDeleteSupplier('"+safeId+"')")
}
function confirmDeleteSupplier(id){
  let x=findSupplierById(id);
  if(!x)return toast('التاجر غير موجود',true);
  if((db.purchases||[]).some(z=>sameSupplierId(z.supplier,id))||traderSalesFor(id).length||(db.supplierPayments||[]).some(z=>sameSupplierId(supplierPaymentSupplierId(z),id))||traderLegacySalesFor(id).length||traderDiscountsFor(id).length||Math.abs(N(x.opening||0))>0.001)return toast('لا يمكن حذف التاجر لوجود رصيد افتتاحي أو حركات مرتبطة به',true);
  let old=(db.suppliers||[]).slice();
  db.suppliers=db.suppliers.filter(z=>!sameSupplierId(z.id,id));
  if(!save()){db.suppliers=old;return}
  closeAll();
  go('suppliers');
  toast('تم حذف التاجر')
}
function printSupplier(id){traderStatementPreview(id)}



function unitById(id){return (db.productUnits||[]).find(u=>String(u.id)===String(id))||null}
function unitsForMaterial(productId){return (db.productUnits||[]).filter(u=>String(u.productId)===String(productId))}
function isUnitInStock(u){return !!u&&u.status!=='sold'&&u.stockCounted!==false}
function availableUnitCount(productId){return unitsForMaterial(productId).filter(isUnitInStock).length}
function syncMaterialUnitCount(productId){let p=get('products',productId);if(p)p.qty=availableUnitCount(productId);return p?.qty||0}
function unitIdentity(u){
  if(!u)return 'وحدة غير محددة';
  let bits=[];
  if(u.unitModel)bits.push(u.unitModel);
  if(u.color)bits.push(u.color);
  if(u.chassisNumber)bits.push('شاسيه '+u.chassisNumber);
  if(u.engineNumber)bits.push('موتور '+u.engineNumber);
  if(!bits.length)bits.push(u.legacyUnit?'وحدة قديمة غير مرقمة':'وحدة بدون أرقام تعريفية');
  return bits.join(' • ')
}
function unitOptionLabel(u){let p=get('products',u.productId),name=unitIdentity(u);return (p?.name||u.productName||'مادة')+' — '+name}
function ensureUnitInventoryMigration(){
  if(S().unitInventoryV2)return true;
  let oldUnits=(db.productUnits||[]).slice(),oldQty=(db.products||[]).map(p=>[p.id,p.qty]);
  db.productUnits=db.productUnits||[];
  for(let p of (db.products||[])){
    let already=unitsForMaterial(p.id).filter(isUnitInStock).length,legacy=Math.max(0,Math.floor(N(p.qty||0))-already);
    for(let i=0;i<legacy;i++){db.productUnits.push({id:uid(),productId:p.id,productName:p.name,unitModel:'وحدة قديمة غير مرقمة',chassisNumber:'',engineNumber:'',color:'',cost:N(p.cost||0),expectedSalePrice:N(p.sale||0),registeredDate:today(),supplierId:'',supplierName:'',status:'available',stockCounted:true,legacyUnit:true,createdAt:new Date().toISOString()})}
    syncMaterialUnitCount(p.id)
  }
  S().unitInventoryV2=true;
  if(!save()){
    S().unitInventoryV2=false;
    db.productUnits=oldUnits;
    for(let [id,q] of oldQty){let p=get('products',id);if(p)p.qty=q}
    return false
  }
  return true
}
function unitOptionsFor(productId,mode='sale',selectedId=''){
  let rows=unitsForMaterial(productId);
  return rows.filter(u=>{
    if(String(u.id)===String(selectedId))return true;
    if(mode==='purchase')return u.status!=='sold'&&!u.purchaseId;
    return isUnitInStock(u)
  }).sort((a,b)=>String(a.createdAt||a.registeredDate||'').localeCompare(String(b.createdAt||b.registeredDate||'')))
}
function materialOptions(selected=''){return (db.products||[]).map(p=>`<option value="${esc(p.id)}" ${String(p.id)===String(selected)?'selected':''}>${esc(p.name)}</option>`).join('')}
function materialUnitOptions(productId,mode='sale',selectedId=''){
  let units=unitOptionsFor(productId,mode,selectedId);
  return `<option value="">${units.length?'اختر الوحدة':'لا توجد وحدات متاحة داخل هذه المادة'}</option>`+units.map(u=>`<option value="${esc(u.id)}" ${String(u.id)===String(selectedId)?'selected':''}>${esc(unitIdentity(u))}</option>`).join('')
}
function refreshTransactionUnitSelect(materialId,unitId,mode='sale',selectedId=''){
  let p=V(materialId),el=document.getElementById(unitId);
  if(!el)return;
  el.innerHTML=materialUnitOptions(p,mode,selectedId);
  el.value=selectedId&&[...el.options].some(o=>o.value===String(selectedId))?String(selectedId):'';
  let info=document.getElementById(unitId+'Info');
  if(info){let u=unitById(el.value);info.textContent=u?unitIdentity(u):'حدد المادة ثم اختر وحدة متاحة من داخلها.'}
}
function showUnitSelectInfo(unitId,infoId){
  let u=unitById(V(unitId)),el=document.getElementById(infoId);
  if(el)el.textContent=u?unitIdentity(u):'اختر الوحدة التابعة للمادة.'
}



function materialUnitSummary(u){let p=get('products',u?.productId);return `${p?.name||u?.productName||'مادة محذوفة'} — ${unitIdentity(u)}`}
function contractMaterialOptions(selected=''){
  let list=db.products||[];
  return `<option value="">اختر المادة</option>`+list.map(p=>`<option value="${esc(p.id)}" ${String(p.id)===String(selected)?'selected':''}>${esc(p.name)}</option>`).join('')
}
function contractUnitOptions(productId,selectedId='',contractId=''){
  let units=unitsForMaterial(productId).filter(u=>isUnitInStock(u)||String(u.id)===String(selectedId)&&String(u.linkedContractId||'')===String(contractId||''));
  return `<option value="">اختر الوحدة</option>`+units.map(u=>`<option value="${esc(u.id)}" ${String(u.id)===String(selectedId)?'selected':''}>${esc(unitIdentity(u))}</option>`).join('')
}
function contractUnitSelected(unitId,contractId=''){
  if(!unitId)return !!(contractId&&con(contractId)&&!con(contractId).unitId);
  let u=unitById(unitId);
  return !!u&&(isUnitInStock(u)||(String(u.linkedContractId||'')===String(contractId||'')&&!!contractId))
}
function contractMaterialChanged(productId){
  capture();
  draft.productId=productId||'';
  draft.unitId='';
  draft.item=get('products',productId)?.name||'';
  draft.cost=0;
  draft.loading=0;
  draft.total=0;
  draft.priceMode='direct';
  render()
}
function contractUnitChanged(unitId){
  capture();
  let u=unitById(unitId),p=u&&get('products',u.productId);
  if(!u||!p){draft.unitId='';render();return}
  draft.productId=p.id;
  draft.unitId=u.id;
  draft.item=p.name+' — '+unitIdentity(u);
  draft.cost=N(u.cost||0);
  draft.priceMode='direct';
  draft.total=N(u.expectedSalePrice||u.salePrice||u.cost||0);
  draft.loading=0;
  render()
}
function rememberInventoryScreens(){
  let key=view==='records'&&sub==='products'?'records:products':view;
  if(!['units','stockHistory','stockValuation','records:products'].includes(key))return;
  let state={query,scrollY:window.scrollY||0};
  if(view==='units')state.productUnitFilter=productUnitFilter;
  if(view==='stockHistory'){state.stockHistoryFilter=stockHistoryFilter;state.stockHistoryQuery=stockHistoryQuery}
  if(view==='stockValuation')state.stockValuationFilter=stockValuationFilter;
  inventoryScreenMemory[key]=state
}
function restoreNavigationView(previous){
  view=previous.view;
  sub=previous.sub;
  let key=view==='records'&&sub==='products'?'records:products':view,state=inventoryScreenMemory[key];
  query=state?.query||'';
  if(state&&view==='units')productUnitFilter=state.productUnitFilter||'';
  if(state&&view==='stockHistory'){stockHistoryFilter=state.stockHistoryFilter||'';stockHistoryQuery=state.stockHistoryQuery||''}
  if(state&&view==='stockValuation')stockValuationFilter=state.stockValuationFilter||'';
  closeAll();
  render();
  requestAnimationFrame(()=>window.scrollTo(0,state?.scrollY||0))
}
function go(v,s=''){
  if(typeof appIsLocked!=='undefined'&&appIsLocked)return;
  rememberInventoryScreens();
  if(view==='units'&&v!=='units')rememberProductUnitsView();
  if(view==='suppliers'&&v!=='suppliers'){traderBackMemory=[];traderMemoryActive=false;traderScreen='list';currentTraderId=null}
  if(view!==v||sub!==s){
    navigationStack.push({view,sub});
    if(navigationStack.length>80)navigationStack.shift();
    try{history.pushState({nagehNavigation:true},'','#'+encodeURIComponent(v)+(s?'/'+encodeURIComponent(s):''))}catch(_){/* history API may be restricted */}
  }
  view=v;
  sub=s;
  query='';
  closeAll();
  render();
  window.scrollTo(0,0)
}
function stockValuation(productId=''){ensureUnitInventoryMigration();stockValuationFilter=productId||'';go('stockValuation')}
function stockValuationPage(){
  ensureUnitInventoryMigration();
  let products=(db.products||[]).filter(p=>!stockValuationFilter||String(p.id)===String(stockValuationFilter)),groups=products.map(p=>({p,units:unitsForMaterial(p.id).filter(isUnitInStock)})).filter(x=>x.units.length).sort((a,b)=>String(a.p.name||'').localeCompare(String(b.p.name||''),'ar')),all=groups.flatMap(g=>g.units),cost=sum(all.map(u=>N(u.cost))),sale=sum(all.map(u=>N(u.expectedSalePrice||u.salePrice||0)));
  page(header('تقييم المخزون',ib('printer',"printCurrentAppNative('تقييم المخزون')",'طباعة'),"backPage()"),`<div class="grid2">${stat('عدد الوحدات المتاحة',all.length,'blue')}${stat('إجمالي التكلفة',fmt(cost),'blue')}</div><div class="grid2">${stat('القيمة بسعر البيع المتوقع',fmt(sale),'green')}${stat('عدد المواد التي بها وحدات',groups.length,'blue')}</div><div class="small mut">التقييم محسوب من الوحدات المتاحة فقط؛ كل وحدة تظهر بتكلفتها وسعر بيعها المتوقع المسجلين عليها، ولا تُستخدم أسعار المادة القديمة.</div><div class="section">${stockValuationFilter?'وحدات المادة المحددة':'تفاصيل الوحدات حسب المادة'}</div>${groups.map(({p,units})=>`<div class="card"><div class="row between"><div class="grow"><b>${esc(p.name)}</b><div class="small mut">${units.length} وحدة متاحة</div></div><button class="chip" onclick="stockHistory('${esc(p.id)}')">الحركات</button></div>${units.map(u=>`<div class="tile small" style="margin-top:7px"><b>${esc(unitIdentity(u))}</b><div class="row between"><span>التكلفة</span><b>${fmt(u.cost||0)} ${esc(S().currency)}</b></div><div class="row between"><span>سعر البيع المتوقع</span><b class="green">${fmt(u.expectedSalePrice||0)} ${esc(S().currency)}</b></div></div>`).join('')}</div>`).join('')||empty('لا توجد وحدات متاحة للتقييم','box')}`,true)
}
function stockHistory(productId=''){stockHistoryFilter=productId||'';stockHistoryQuery='';go('stockHistory')}
function stockHistoryPage(){
  ensureUnitInventoryMigration();
  let q=globalSearchNorm(stockHistoryQuery||''),rows=(db.stockMoves||[]).filter(x=>(!stockHistoryFilter||String(x.product)===String(stockHistoryFilter))&&globalSearchNorm([x.productName,x.unitName,x.note,x.type].join(' ')).includes(q)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.created||'').localeCompare(String(a.created||''))),p=stockHistoryFilter?get('products',stockHistoryFilter):null;
  page(header(p?'حركات مادة: '+esc(p.name):'سجل حركات المخزون','',"backPage()"),`${p?`<div class="tile row between"><b>${esc(p.name)}</b><button class="chip" onclick="openUnits('${esc(p.id)}')">عرض وحدات المادة</button></div>`:''}<input class="search" value="${esc(stockHistoryQuery)}" placeholder="بحث في المادة أو الوحدة أو البيان" oninput="stockHistoryQuery=this.value;let y=window.scrollY;document.getElementById('stockHistoryRows').innerHTML=stockHistoryRowsHtml();requestAnimationFrame(()=>window.scrollTo(0,y))"><div id="stockHistoryRows">${stockHistoryRowsHtml()}</div>`,true)
}

function materialUnitCardImage(p){
  let id=(p.photos||[])[0];
  return id?`<img data-media="${esc(id)}" alt="${esc(p.name)}" style="width:56px;height:56px;object-fit:cover;border-radius:12px;border:1px solid var(--line)">`:sym('box')
}
function recordForm(k,id='',context=''){
  let x=get(k,id)||{},t=types[k];
  recContext=context;
  recPhotos=[...(x.photos||[])];
  recProfilePhotoData=k==='customers'?(x.profilePhotoData||''):'';
  recEntityPhotoType=personPhotoKey(k)?k:'';
  recEntityPhotoData=recEntityPhotoType?(x[personPhotoKey(k)]||''):'';
  let html=field('rn','اسم '+t.single,x.name);
  if(k==='customers')html+=customerPhotoEditor();
  if(personPhotoKey(k))html+=personPhotoEditor(k);
  if(k==='products'){html+=`<div class="tile small">المادة هي اسم رئيسي فقط. أرقام الشاسيه والموتور والأسعار والكميات تُسجّل على الوحدة التابعة للمادة.</div>`}else{
    let num='inputmode="numeric" oninput="digitsOnly(this)"';
    html+=field('rp','رقم الهاتف'+(k==='partners'?' (اختياري)':''),x.phone,'tel','رقم الهاتف'+(k==='customers'?' (11 رقم)':''),false,num);
    if(k==='customers'){html+=`<div id="phones">${(x.phones||[]).map((p,i)=>field('phone'+i,'',p,'tel','رقم هاتف آخر (11 رقم)',false,num)).join('')}</div>${btn('＋ رقم هاتف إضافي','addPhone()','out')}`+field('ra','الرقم القومي (اختياري)',x.account,'tel','الرقم القومي',false,num)}
    html+=field('rad','العنوان',x.address)+field('rnotes','ملاحظات',x.notes,'textarea')
  }
  ;
  html+=photoSection(k==='products'?'صورة المادة (اختياري)':k==='customers'?'صور البطاقة أو الضمانات':'مرفقات',recPhotos,'addRecordPhotos','delRecordPhoto');
  openSheet((id?'تعديل بيانات ':'إضافة ')+t.single+(id?'':' جديد'),html+btn(id?'حفظ التعديلات':'حفظ',`saveRecord('${k}','${id}','${context}')`,'full'));
  hydrateMedia(document.getElementById('modal'))
}


function recordMenu(k,id){
  let x=get(k,id);
  if(!x)return;
  let extra='';
  if(k==='customers')extra=option('ملف الزبون وعقوده',`closeAll();openCustomer('${id}')`,'user')+option('إرسال واتساب',`closeAll();waChooser(get('customers','${id}'),'')`,'wa','green')+option('اتصال بالزبون',`closeAll();callChooser(get('customers','${id}'))`,'call','blue');
  if(k==='guarantors')extra=option('إرسال واتساب',`closeAll();waChooser(get('guarantors','${id}'),guarantorMessage(get('guarantors','${id}'),db.contracts.filter(c=>c.guarantor==='${id}')))`,'wa','green')+option('اتصال بالكفيل',`closeAll();callChooser(get('guarantors','${id}'))`,'call','blue');
  if(k==='products')extra=option('عرض الوحدات التابعة للمادة',`openUnits('${id}')`,'box')+option('تقييم وحدات المادة',`stockValuation('${id}')`,'chart')+option('سجل حركات المادة',`stockHistory('${id}')`,'list');
  openSheet(esc(x.name),extra+option('تعديل بيانات '+types[k].single,`recordForm('${k}','${id}')`,'edit')+option('حذف '+types[k].single,`confirmBox('هل تريد نقل السجل إلى سلة المحذوفات؟',&quot;deleteRecord('${k}','${id}')&quot;)`,'trash','red'))
}
function productUnitForm(unitId='',productId=''){
  let z=unitById(unitId)||{},products=db.products||[];
  if(!products.length)return toast('أضف مادة في دليل المواد أولاً',true);
  let selected=productId||z.productId||products[0].id,opts=products.map(p=>`<option value="${esc(p.id)}" ${String(p.id)===String(selected)?'selected':''}>${esc(p.name)}</option>`).join(''),suppliers=(db.suppliers||[]).map(a=>`<option value="${esc(a.id)}" ${String(a.id)===String(z.supplierId||'')?'selected':''}>${esc(a.name)}</option>`).join('');
  openSheet(unitId?'تعديل بيانات الوحدة':'إضافة وحدة داخل المادة',`<label class="field"><span>المادة الأم</span><select id="upProduct" ${unitId?'disabled':''}>${opts}</select></label>${field('upModel','موديل الوحدة',z.unitModel||'','text','موديل الوحدة')}${field('upChassis','رقم الشاسيه',z.chassisNumber||'','text','رقم الشاسيه')}${field('upEngine','رقم الموتور',z.engineNumber||'','text','رقم الموتور')}${field('upColor','اللون',z.color||'','text','اللون')}${field('upCost','تكلفة هذه الوحدة',z.cost??'','number','سعر التكلفة')}${field('upSaleEstimate','سعر البيع المتوقع لهذه الوحدة',z.expectedSalePrice??'','number','سعر البيع المتوقع')}${field('upDate','تاريخ دخول الوحدة',z.registeredDate||today(),'date','التاريخ')}<label class="field"><span>المورد (اختياري)</span><select id="upSupplier"><option value="">غير محدد</option>${suppliers}</select></label>${z.stockCounted?`<div class="tile small">هذه الوحدة محسوبة ضمن الوحدات المتاحة؛ ستُستبعد من التقييم عند بيعها.</div>`:`<label class="field"><span>علاقة الوحدة بالمخزون</span><select id="upStockMode"><option value="add" selected>إضافة هذه الوحدة للمخزون</option><option value="none">تسجيل بيانات فقط دون إدخالها للمخزون الآن</option></select></label>`}<div class="tile small">بيانات الشاسيه والموتور والتكلفة تخص الوحدة نفسها، وليست المادة الأم. لا يمكن تكرار أرقام الشاسيه أو الموتور.</div>${btn('حفظ الوحدة داخل المادة',`saveProductUnit('${unitId}')`,'full')}`)
}

function productUnitsPage(){
  ensureUnitInventoryMigration();
  let products=db.products||[],rows=unitFilteredRows(),available=rows.filter(isUnitInStock).length,sold=rows.length-available;
  page(header('وحدات المواد',ib('camera','openQuickChassisScan()','مسح شاسيه')+ib('plus','productUnitForm(\'\',productUnitFilter)','إضافة وحدة'),"backPage()"),`<div class="grid2" id="unitStats">${stat('إجمالي الوحدات',rows.length)}${stat('متاحة / مباعة',available+' / '+sold,'blue')}</div><div class="grid2" style="margin-bottom:8px">${btn('الجرد السريع والباركود',"go('stocktake')",'soft small')}${btn('متابعة الأوراق والجوابات',"go('paperwork')",'soft small')}</div><div style="margin-bottom:8px">${btn('الاستبدال (بدل القديم بالجديد)',"go('tradeIns')",'out full small')}</div><input class="search" id="unitSearchInput" value="${esc(query)}" placeholder="بحث بالشاسيه أو الموتور أو الموديل أو المشتري" oninput="query=this.value;refreshProductUnits()"><label class="field"><span>تصفية حسب المادة الأم</span><select id="unitProductFilter" onchange="productUnitFilter=this.value;refreshProductUnits()"><option value="">كل المواد</option>${products.map(p=>`<option value="${esc(p.id)}" ${String(p.id)===String(productUnitFilter)?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label><div class="small mut" style="margin:4px 2px 8px">كل وحدة تظل تابعة لمادتها، ويمكن فتح سجل حركتها من خيارات الوحدة أو سجل المادة.</div><div id="unitCards">${productUnitCards(rows)}</div>`,false,['＋ إضافة وحدة',`productUnitForm('',productUnitFilter)`])
}
function unitFilteredRows(){
  ensureUnitInventoryMigration();
  let q=globalSearchNorm(query||'');
  return (db.productUnits||[]).filter(u=>(!productUnitFilter||String(u.productId)===String(productUnitFilter))&&globalSearchNorm([u.productName,get('products',u.productId)?.name,u.unitModel,u.chassisNumber,u.engineNumber,u.color,u.supplierName,u.soldTo,u.soldPhone,u.invoiceNumber,u.paperInvoiceNumber].join(' ')).includes(q)).sort((a,b)=>String(b.createdAt||b.registeredDate||'').localeCompare(String(a.createdAt||a.registeredDate||'')))
}
function productUnitCards(rows){return rows.map(u=>{
    let sold=u.status==='sold',rem=unitSaleRemaining(u),over=unitSaleOverpayment(u);
    return `<div class="card"><div class="row between"><div class="grow"><b>${esc(get('products',u.productId)?.name||u.productName||'مادة محذوفة')}</b><div class="small">${esc(unitIdentity(u))}</div><div class="small ${sold?'red':'green'}">${sold?'مباعة':'متاحة'} ${u.stockCounted===false?'• غير مدخلة في المخزون':''}</div></div><button class="ic" onclick="productUnitMenu('${esc(u.id)}')" aria-label="خيارات الوحدة">${I('more')}</button></div><div class="grid2 small"><div>التكلفة: <b>${fmt(u.cost||0)}</b></div><div>سعر البيع المتوقع: <b>${fmt(u.expectedSalePrice||0)}</b></div><div>المورد: <b>${esc(u.supplierName||'—')}</b></div><div>تاريخ الدخول: <b>${dateStr(u.registeredDate)}</b></div></div>${sold?`<div class="tile small"><div>المشتري: <b>${esc(u.soldTo||'—')}</b></div><div>سعر البيع: <b>${fmt(u.salePrice||0)}</b> • المدفوع: <b class="green">${fmt(u.salePaid||0)}</b> • المتبقي: <b class="${rem>0?'red':'green'}">${fmt(rem)}</b>${over>0?` • <span class="blue">الزيادة المحصلة: <b>${fmt(over)}</b></span>`:''}</div><div>تاريخ البيع: ${dateStr(u.soldDate)}</div>${u.unitCostAtSale!==undefined&&u.unitCostAtSale!==null?`<div>تكلفة الوحدة وقت البيع: <b>${fmt(u.unitCostAtSale)}</b></div>`:''}</div>`:''}<div class="tile small" style="margin-top:8px"><b>حالة الورق:</b> استلام: <span class="${u.paperReceivedDate?'green':'orange'}">${u.paperReceivedDate?dateStr(u.paperReceivedDate):'لم يُستلم'}</span> • تسليم: <span class="${u.paperDeliveredDate?'green':'orange'}">${u.paperDeliveredDate?dateStr(u.paperDeliveredDate):'لم يُسلّم'}</span></div></div>`
  }).join('')||empty('لا توجد وحدات مطابقة.','box')}
function productUnitMenu(id){
  let u=unitById(id);
  if(!u)return;
  let source=u.saleSourceType,over=u.status==='sold'?unitSaleOverpayment(u):0,actions=(over>0?`<div class="tile small" style="margin-bottom:8px;border:1px solid #d4af3766;background:#fff8e1;color:#7a5b00">الزيادة المحصلة عند البيع: <b>${fmt(over)} ${esc(S().currency)}</b> (المتبقي: 0)</div>`:'')+option('تعديل بيانات الوحدة',`productUnitForm('${id}')`,'edit')+option('الورق واستلامه وتسليمه',`unitPaperMenu('${id}')`,'file')+(u.status==='sold'?option('بيانات المشتري والمبلغ المتبقي',`unitBuyerDetails('${id}')`,'user'):option('تسجيل بيع الوحدة',`unitSaleForm('${id}')`,'tag'))+(u.status==='sold'&&(!source||source==='unitSale')?option('إلغاء البيع وإعادة الوحدة إلى متاح',`confirmBox('هل تريد إلغاء البيع وإعادة الوحدة إلى حالة متاح؟ سيتم رد المقبوض من الخزنة وإلغاء الخصومات المرتبطة بالبيع.',&quot;unitReopen('${id}')&quot;)`,'history'):'')+(u.status==='sold'&&source&&source!=='unitSale'?`<div class="tile small">هذه الوحدة مرتبطة بعملية ${source==='contract'?'عقد تقسيط':source==='creditSale'?'مبيعات زبون':source==='supplierSale'?'بيع لتاجر':'بيع'}؛ ألغِ العملية من سجلها الأصلي حتى لا يختل الحساب.</div>`:'')+option('ملصق باركود للوحدة',`unitBarcodeLabel('${u.id}')`,'tag')+option('سجل حركة الوحدة',`stockHistory('${u.productId}')`,'list')+(!(db.traderInvoices||[]).some(x=>x.unitId===id)?option('حذف الوحدة',`confirmBox('حذف سجل هذه الوحدة؟',&quot;deleteProductUnit('${id}')&quot;)`,'trash','red'):'');
  openSheet('خيارات الوحدة',actions)
}


function unitBuyerDetails(id){
  let u=unitById(id);
  if(!u||u.status!=='sold')return;
  let rem=unitSaleRemaining(u),over=unitSaleOverpayment(u),payments=unitSalePayments(u),discounts=unitSaleDiscounts(u),discountTotal=unitSaleDiscountTotal(u),allocated=['creditSale','contract','supplierSale'].includes(u.saleSourceType);
  let entries=[...payments.map(p=>({...p,entryType:'payment'})),...discounts.map(d=>({...d,entryType:'discount'}))].sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.created||'').localeCompare(String(b.created||'')));
  openSheet('بيانات المشتري',`<div class="tile"><b>${esc(u.soldTo||'—')}</b><div class="small mut">${esc(u.soldPhone||'لا يوجد رقم هاتف')}</div><div class="small mut">${esc(unitIdentity(u))}</div><div class="small mut">تاريخ البيع: ${dateStr(u.soldDate)}</div></div><div class="grid2">${stat('سعر البيع',fmt(u.salePrice||0),'blue')}${stat('المدفوع نقداً',fmt(u.salePaid||0),'green')}</div><div class="grid2">${stat('إجمالي الخصم',fmt(discountTotal),'red')}${stat('المتبقي',fmt(rem),rem>0?'red':'green')}</div>${over>0?`<div class="tile small overpay-highlight"><span>الزيادة المحصلة عن سعر البيع</span><b class="blue">${fmt(over)} ${esc(S().currency)}</b></div>`:''}<div class="tile small"><b>سجل الدفعات والخصومات</b>${entries.length?entries.map((p,i)=>`<div class="row between" style="padding-top:7px;margin-top:7px;border-top:1px solid var(--line)"><span>${esc(p.note||(p.entryType==='discount'?'خصم للمشتري':'دفعة '+(i+1)))}<br><span class="mut">${p.date?dateStr(p.date):'تاريخ غير مسجل'}</span></span><b class="${p.entryType==='discount'?'red':'green'}">${p.entryType==='discount'?'−':'+'}${fmt(p.amount||0)}</b>${p.entryType==='discount'?`<button class="ic" title="تعديل الخصم" style="width:25px;height:25px;min-width:25px;padding:4px;border-radius:7px;color:var(--p)" onclick="unitSaleDiscountEditForm('${u.id}','${p.id}')">${I('edit')}</button><button class="ic" title="حذف الخصم" style="width:25px;height:25px;min-width:25px;padding:0;border-radius:7px;color:var(--status-expense)" onclick="confirmBox('هل تريد حذف هذا الخصم؟','deleteUnitSaleDiscount(\\'${u.id}\\',\\'${p.id}\\')')">${I('close')}</button>`:(p.kind==='creditAllocation'?'<span class="small mut">ضمن كشف العميل</span>':(!allocated&&p.id!=='legacy-initial'?`<button class="ic" title="تعديل الدفعة" style="width:25px;height:25px;min-width:25px;padding:4px;border-radius:7px;color:var(--p)" onclick="unitSalePaymentEditForm('${u.id}','${p.id}')">${I('edit')}</button><button class="ic" title="حذف الدفعة" style="width:25px;height:25px;min-width:25px;padding:0;border-radius:7px;color:var(--status-expense)" onclick="confirmBox('هل تريد حذف هذه الدفعة؟','deleteUnitSalePayment(\\'${u.id}\\',\\'${p.id}\\')')">${I('close')}</button>`:''))}</div>`).join(''):'<div class="mut" style="margin-top:6px">لا توجد دفعات أو خصومات مسجلة.</div>'}</div>${rem>0&&!allocated?btn('＋ تسجيل سداد مبلغ أو جزء منه',`unitSalePaymentForm('${id}')`,'full'):''}${rem>0&&!allocated?btn('− إضافة خصم للمشتري',`unitSaleDiscountForm('${id}')`,'out full'):''}${u.soldPhone?btn('الاتصال بالمشتري',`callUnitBuyer('${id}')`,'full'):''}`);
}

function purchaseForm(supplierId){
  ensureUnitInventoryMigration();
  if(!(db.suppliers||[]).length)return toast('أضف التاجر أولاً',true);
  if(!(db.products||[]).length)return toast('أضف مادة في دليل المواد أولاً',true);
  let supp=(db.suppliers||[]).map(x=>`<option value="${esc(x.id)}" ${String(x.id)===String(supplierId)?'selected':''}>${esc(x.name)}</option>`).join(''),pid=(db.products||[])[0]?.id,selectedSupplier=findSupplierById(supplierId);
  openSheet('تسجيل شراء وحدة من تاجر',`${selectedSupplier?`<div class="supplier-form-trader">${supplierNameBlock(selectedSupplier,48,'مشتريات هذا التاجر')}</div>`:''}<label class="field"><span>التاجر</span><select id="psupplier">${supp}</select></label><label class="field"><span>المادة</span><select id="pproduct" onchange="refreshTransactionUnitSelect('pproduct','ppunit','purchase');fillPurchaseUnitCost()">${materialOptions(pid)}</select></label><label class="field"><span>الوحدة التابعة للمادة</span><select id="ppunit" onchange="showUnitSelectInfo('ppunit','ppunitInfo');fillPurchaseUnitCost()">${materialUnitOptions(pid,'purchase')}</select></label><div id="ppunitInfo" class="tile small">اختر الوحدة التي تم شراؤها داخل المادة.</div><div class="grid2"><div>${field('pcost','تكلفة الوحدة','','number','تكلفة الوحدة')}</div><div>${field('ppaid','اختياري','','number','المدفوع الآن')}</div></div>${field('pdate','تاريخ الشراء',today(),'date','تاريخ الشراء')}${field('pinvoice','رقم الفاتورة (اختياري)','','text','رقم الفاتورة')}${paymentMethodField('ppmethod','نقدي')}${field('pnotes','ملاحظات','','textarea','ملاحظات')}<div class="tile small">كل عملية شراء تخص وحدة واحدة فقط. يمكن أن يزيد المدفوع عن تكلفة الشراء؛ ويظهر الفرق كمبلغ مستحق للمعرض في حساب التاجر. إذا كانت الوحدة موجودة بالفعل بالمخزون فلن تتكرر إضافتها.</div>${btn('حفظ شراء الوحدة','savePurchase()','full')}`);
  let u=unitById(V('ppunit'));
  if(u)document.getElementById('pcost').value=u.cost??''
}
function fillPurchaseUnitCost(){
  let u=unitById(V('ppunit')),el=document.getElementById('pcost');
  if(el)el.value=u?(u.cost??''):'';
  showUnitSelectInfo('ppunit','ppunitInfo')
}

function purchaseEditForm(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  if(!z.unitId)return purchaseEditFormLegacy(purchaseId);
  let supplier=findSupplierById(z.supplier),u=unitById(z.unitId);
  if(!supplier||!u)return toast('التاجر أو الوحدة المرتبطة غير موجودة',true);
  openSheet('تعديل شراء وحدة',`<div class="supplier-form-trader">${supplierNameBlock(supplier,48,'تعديل شراء وحدة')}</div><div class="tile small">التاجر: <b>${esc(supplier.name)}</b><br>المادة والوحدة: <b>${esc(materialUnitSummary(u))}</b><br>لا يمكن تغيير الوحدة بعد تسجيل الشراء.</div>${field('epcost','تكلفة الوحدة',z.cost,'number')}${field('eppaid','المبلغ المدفوع للتاجر',z.paid||0,'number')}${paymentMethodField('eppmethod',z.paidMethod||'نقدي')}${field('epdate','التاريخ',z.date,'date')}${field('epinvoice','رقم الفاتورة',z.invoice||'','text')}${field('epnotes','ملاحظات',z.notes||'','textarea')}${btn('حفظ تعديلات الشراء',`updatePurchase('${z.id}')`,'full')}`)
}
function updatePurchase(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  if(!z.unitId)return updatePurchaseLegacy(purchaseId);
  let u=unitById(z.unitId),cost=N(V('epcost')),paid=N(V('eppaid')),date=V('epdate')||today(),invoice=V('epinvoice').trim(),notes=V('epnotes').trim(),method=normalizePaymentMethod(V('eppmethod')),total=r(cost);
  if(!u||u.status==='sold'||cost<=0||paid<0||!date)return toast('راجع الوحدة والتكلفة والمدفوع والتاريخ',true);
  if(invoice&&(db.purchases||[]).some(x=>String(x.id)!==String(z.id)&&sameSupplierId(x.supplier,z.supplier)&&String(x.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مستخدم في عملية شراء أخرى لهذا التاجر',true);
  let old=structuredClone(z),oldUnit=structuredClone(u),oldCash=(db.cashMoves||[]).slice();
  Object.assign(z,{cost,total,paid,paidMethod:method,date,invoice,notes});
  u.cost=cost;
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
  if(paid>0)db.cashMoves.unshift({id:oldCash.find(x=>x.sourceType==='purchase'&&String(x.sourceId)===String(z.id))?.id||uid(),type:'out',title:'مبلغ مدفوع لتاجر — '+(z.productName||'')+' / '+(findSupplierById(z.supplier)?.name||''),amount:paid,date,method,notes:'شراء وحدة '+(z.unitName||'')+' — فاتورة '+(invoice||z.id),sourceType:'purchase',sourceId:z.id,created:new Date().toISOString()});
  if(!save()){Object.assign(z,old);Object.assign(u,oldUnit);db.cashMoves=oldCash;return}
  log('تعديل شراء وحدة',z.unitName,total-old.total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier);
  toast('تم تعديل شراء الوحدة والخزنة وحساب التاجر')
}
function deletePurchase(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  if(!z.unitId)return deletePurchaseLegacy(purchaseId);
  let u=unitById(z.unitId);
  if(!u)return toast('الوحدة المرتبطة بالشراء غير موجودة',true);
  if(u.status==='sold')return toast('لا يمكن حذف شراء الوحدة قبل إعادتها متاحة من سجل عملية البيع',true);
  confirmBox('حذف شراء الوحدة «'+esc(z.unitName||unitIdentity(u))+'»؟ سيتم عكس المبلغ المدفوع من الخزنة وإلغاء ربط الشراء.',`confirmDeletePurchase('${z.id}')`)
}

function saleForm(supplierId){
  ensureUnitInventoryMigration();
  if(!(db.suppliers||[]).length)return toast('أضف التاجر أولاً',true);
  if(!(db.products||[]).length)return toast('أضف مادة في دليل المواد أولاً',true);
  let supp=(db.suppliers||[]).map(x=>`<option value="${esc(x.id)}" ${String(x.id)===String(supplierId)?'selected':''}>${esc(x.name)}</option>`).join(''),pid=(db.products||[])[0]?.id,selectedSupplier=findSupplierById(supplierId);
  openSheet('تسجيل بيع وحدة إلى تاجر',`${selectedSupplier?`<div class="supplier-form-trader">${supplierNameBlock(selectedSupplier,48,'مبيعات هذا التاجر')}</div>`:''}<label class="field"><span>التاجر</span><select id="tsupplier">${supp}</select></label><label class="field"><span>المادة</span><select id="tproduct" onchange="refreshTransactionUnitSelect('tproduct','tunit','sale');fillTraderUnitPrice()">${materialOptions(pid)}</select></label><label class="field"><span>الوحدة التابعة للمادة</span><select id="tunit" onchange="showUnitSelectInfo('tunit','tunitInfo');fillTraderUnitPrice()">${materialUnitOptions(pid,'sale')}</select></label><div id="tunitInfo" class="tile small">اختر وحدة متاحة من داخل المادة.</div><div class="grid2"><div>${field('tprice','سعر بيع الوحدة','','number','سعر بيع الوحدة')}</div><div>${field('treceived','اختياري','','number','المدفوع الآن')}</div></div>${field('tdate','تاريخ البيع',today(),'date','تاريخ البيع')}${field('tinvoice','رقم الفاتورة (اختياري)','','text','رقم الفاتورة')}${paymentMethodField('tmethod','نقدي')}${field('tnotes','ملاحظات','','textarea','ملاحظات')}<div class="tile small">سيتم بيع الوحدة المحددة فقط وتسجيلها في حساب التاجر. يمكن أن يزيد المقبوض عن قيمة البيع، ويظهر الفرق في حساب التاجر.</div>${btn('حفظ بيع الوحدة','saveTraderSale()','full')}`)
}
function fillTraderUnitPrice(){
  let u=unitById(V('tunit')),el=document.getElementById('tprice');
  if(el)el.value=u?(u.expectedSalePrice??''):'';
  showUnitSelectInfo('tunit','tunitInfo')
}
function saveTraderSale(){
  let sid=V('tsupplier'),pid=V('tproduct'),u=unitById(V('tunit')),p=get('products',pid),price=N(V('tprice')),received=(String(V('treceived')??'').trim()===''?0:N(V('treceived'))),date=V('tdate'),invoice=V('tinvoice').trim(),total=r(price);
  if(!sid||!findSupplierById(sid)||!p||!u||String(u.productId)!==String(pid)||!isUnitInStock(u)||price<=0||received<0||!date)return toast('اختر التاجر والمادة والوحدة المتاحة وأدخل السعر والمقبوض والتاريخ',true);
  if(invoice&&(db.supplierSales||[]).some(z=>sameSupplierId(z.supplier,sid)&&String(z.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مسجل لهذا التاجر بالفعل',true);
  let oldUnit=structuredClone(u),oldSales=(db.supplierSales||[]).slice(),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice(),id=uid(),created=new Date().toISOString();
  setUnitSold(u,{soldTo:'التاجر: '+findSupplierById(sid).name,soldPhone:'',soldDate:date,salePrice:price,salePaid:received,saleRemaining:Math.max(0,r(price-received)),saleOverpayment:r(Math.max(0,received-price)),salePayments:[],saleDiscounts:[],saleSourceType:'supplierSale',saleSourceId:id,invoiceNumber:invoice});
  recordUnitStockMove(u,'out',date,'بيع وحدة إلى تاجر '+(invoice||id),{saleId:id});
  db.supplierSales=db.supplierSales||[];
  db.supplierSales.unshift({id,supplier:sid,supplierKey:sid,supplierId:sid,product:pid,productName:p.name,unitId:u.id,unitName:unitIdentity(u),qty:1,price,total,costAtSale:r(Math.max(0,N(u.unitCostAtSale??u.cost??u.purchasePrice??0))),received,receivedMethod:normalizePaymentMethod(V('tmethod')),date,invoice,notes:V('tnotes').trim(),created});
  if(received>0){
    db.cashMoves=db.cashMoves||[];
    db.cashMoves.unshift({id:uid(),type:'in',title:'مبلغ مقبوض من تاجر — '+p.name+' / '+findSupplierById(sid).name+' — '+unitIdentity(u),amount:received,date,method:normalizePaymentMethod(V('tmethod')),notes:'فاتورة بيع '+(invoice||id),sourceType:'supplierSale',sourceId:id,created})
  }
  if(!save()){
    Object.assign(u,oldUnit);
    db.supplierSales=oldSales;
    db.stockMoves=oldMoves;
    db.cashMoves=oldCash;
    syncMaterialUnitCount(pid);
    return
  }
  log('مبيعات وحدة إلى تاجر',materialUnitSummary(u),total,'حسابات التجار');
  closeAll();
  supplierDetail(sid);
  toast('تم بيع الوحدة وخصمها من المخزون وتسجيل المقبوض في الخزنة')
}
function traderSaleEditForm(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  if(!z.unitId)return traderSaleEditFormLegacy(saleId);
  let supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId),u=unitById(z.unitId);
  if(!supplier||!u)return toast('التاجر أو الوحدة المرتبطة غير موجودة',true);
  openSheet('تعديل بيع وحدة',`<div class="supplier-form-trader">${supplierNameBlock(supplier,48,'تعديل بيع وحدة')}</div><div class="tile small">التاجر: <b>${esc(supplier.name)}</b><br>المادة والوحدة: <b>${esc(materialUnitSummary(u))}</b><br>لا يمكن تغيير الوحدة بعد تسجيل البيع.</div>${field('etsPrice','سعر البيع',z.price,'number')}${field('etsReceived','المبلغ المقبوض',z.received||0,'number')}${paymentMethodField('etsMethod',z.receivedMethod||'نقدي')}${field('etsDate','التاريخ',z.date||today(),'date')}${field('etsInvoice','رقم الفاتورة',z.invoice||'','text')}${field('etsNotes','ملاحظات',z.notes||'','textarea')}${btn('حفظ تعديلات البيع',`updateTraderSale('${z.id}')`,'full')}`)
}
function updateTraderSale(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  if(!z.unitId)return updateTraderSaleLegacy(saleId);
  let u=unitById(z.unitId),price=N(V('etsPrice')),received=N(V('etsReceived')),date=V('etsDate')||today(),invoice=V('etsInvoice').trim(),notes=V('etsNotes').trim(),method=normalizePaymentMethod(V('etsMethod')),total=r(price);
  if(!u||u.status!=='sold'||String(u.saleSourceId)!==String(z.id)||price<=0||received<0||!date)return toast('راجع الوحدة والسعر والمقبوض والتاريخ',true);
  if(invoice&&(db.supplierSales||[]).some(x=>String(x.id)!==String(z.id)&&sameSupplierId(x.supplier||x.supplierKey||x.supplierId,z.supplier||z.supplierKey||z.supplierId)&&String(x.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مستخدم في عملية بيع أخرى لهذا التاجر',true);
  let old=structuredClone(z),oldUnit=structuredClone(u),oldCash=(db.cashMoves||[]).slice();
  Object.assign(z,{price,total,received,receivedMethod:method,date,invoice,notes});
  Object.assign(u,{salePrice:price,salePaid:received,saleRemaining:Math.max(0,r(price-received)),saleOverpayment:r(Math.max(0,received-price)),soldDate:date,invoiceNumber:invoice});
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
  if(received>0)db.cashMoves.unshift({id:oldCash.find(x=>x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id))?.id||uid(),type:'in',title:'مبلغ مقبوض من تاجر — '+(z.productName||'')+' / '+(findSupplierById(z.supplier||z.supplierKey||z.supplierId)?.name||''),amount:received,date,method,notes:'فاتورة بيع '+(invoice||z.id),sourceType:'supplierSale',sourceId:z.id,created:new Date().toISOString()});
  if(!save()){Object.assign(z,old);Object.assign(u,oldUnit);db.cashMoves=oldCash;return}
  log('تعديل بيع وحدة إلى تاجر',z.unitName,total-old.total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier||z.supplierKey||z.supplierId);
  toast('تم تعديل بيع الوحدة والخزنة وحساب التاجر')
}
function deleteTraderSale(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  if(!z.unitId)return deleteTraderSaleLegacy(saleId);
  confirmBox('حذف بيع الوحدة «'+esc(z.unitName||'')+'»؟ ستعود الوحدة للمخزون وسيُعكس المقبوض من الخزنة.',`confirmDeleteTraderSale('${z.id}')`)
}
function confirmDeleteTraderSale(saleId){
  let i=(db.supplierSales||[]).findIndex(x=>String(x.id)===String(saleId));
  if(i<0)return toast('عملية البيع غير موجودة',true);
  let z=db.supplierSales[i];
  if(!z.unitId)return confirmDeleteTraderSaleLegacy(saleId);
  let u=unitById(z.unitId);
  if(!u||String(u.saleSourceId)!==String(z.id))return toast('الوحدة لم تعد مرتبطة بعملية البيع',true);
  let old=structuredClone(u),oldSales=db.supplierSales.slice(),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice();
  Object.assign(u,{status:'available',soldTo:'',soldPhone:'',soldDate:'',salePrice:null,unitCostAtSale:null,salePaid:0,saleRemaining:0,saleOverpayment:0,salePayments:[],saleDiscounts:[],saleSourceType:'',saleSourceId:'',invoiceNumber:''});
  u.stockCounted=true;
  recordUnitStockMove(u,'in',today(),'إلغاء بيع وحدة إلى تاجر',{saleId:z.id});
  db.supplierSales.splice(i,1);
  db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.saleId)!==String(z.id));
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
  if(!save()){
    Object.assign(u,old);
    db.supplierSales=oldSales;
    db.stockMoves=oldMoves;
    db.cashMoves=oldCash;
    syncMaterialUnitCount(u.productId);
    return
  }
  log('حذف بيع وحدة إلى تاجر',z.unitName,-N(z.total),'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier||z.supplierKey||z.supplierId);
  toast('تم إلغاء بيع الوحدة وإعادتها للمخزون وعكس المقبوض من الخزنة')
}
function rebuildCustomerUnitAllocations(customerId){
  let sales=(db.creditSales||[]).filter(x=>String(x.customerId)===String(customerId)&&x.unitId).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||N(a.createdAt)-N(b.createdAt)),units=sales.map(x=>unitById(x.unitId)).filter(Boolean);
  for(let u of units){u.salePaid=0;u.saleRemaining=N(u.salePrice||0);u.salePayments=[]}
  let payments=(db.creditPayments||[]).filter(x=>String(x.customerId)===String(customerId)).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||N(a.createdAt)-N(b.createdAt));
  for(let pay of payments){
    let left=N(pay.amount||0);
    for(let sale of sales){
      if(left<=0.001)break;
      let u=unitById(sale.unitId);
      if(!u)continue;
      let outstanding=Math.max(0,N(sale.total||0)-N(u.salePaid||0));
      let part=Math.min(left,outstanding);
      if(part>0){
        u.salePaid=r(N(u.salePaid||0)+part);
        u.saleRemaining=r(Math.max(0,N(sale.total||0)-u.salePaid));
        u.salePayments.push({id:'credit-'+pay.id+'-'+sale.id,sourcePaymentId:pay.id,amount:r(part),date:pay.date,note:'دفعة ضمن كشف حساب العميل',kind:'creditAllocation'});
        left=r(left-part)
      }
    }
  }
  for(let sale of sales){
    let u=unitById(sale.unitId);
    if(u){u.salePrice=N(sale.total||0);u.saleRemaining=r(Math.max(0,u.salePrice-N(u.salePaid||0)))}
  }
}
function ledgerSaleForm(id){
  ensureUnitInventoryMigration();
  if(!get('customers',id))return;
  let pid=(db.products||[])[0]?.id;
  openSheet('تسجيل بيع للزبون',`<div class="cprof-sale-hint">اختر الوحدة وسجل سعر البيع والمدفوع الآن. اترك المدفوع فارغاً إذا كان البيع على الحساب بالكامل.</div><label class="field"><span>المادة</span><select id="lsproduct" onchange="refreshTransactionUnitSelect('lsproduct','lsunit','sale');fillLedgerUnitPrice()">${materialOptions(pid)}</select></label><label class="field"><span>الوحدة التابعة للمادة</span><select id="lsunit" onchange="showUnitSelectInfo('lsunit','lsunitInfo');fillLedgerUnitPrice()">${materialUnitOptions(pid,'sale')}</select></label><div id="lsunitInfo" class="tile small">اختر وحدة متاحة من المادة.</div><div class="grid2">${field('lsprice','سعر البيع','','number','سعر البيع')}${field('lspaid','المدفوع الآن (اختياري)','','number','اختياري')}</div>${field('lsdate','تاريخ البيع',today(),'date','تاريخ البيع')}${field('lsinvoice','رقم الفاتورة (اختياري)','','text','رقم الفاتورة')}${paymentMethodField('lsmethod','نقدي')}${field('lsnotes','ملاحظات','','textarea','ملاحظات')}${btn('حفظ عملية البيع','saveLedgerSale(\''+id+'\')','full')}`)
}
function fillLedgerUnitPrice(){
  let u=unitById(V('lsunit')),el=document.getElementById('lsprice');
  if(el)el.value=u?(u.expectedSalePrice??''):'';
  showUnitSelectInfo('lsunit','lsunitInfo')
}
function saveLedgerSale(id){
  let productId=V('lsproduct'),u=unitById(V('lsunit')),p=get('products',productId),price=N(V('lsprice')),paidRaw=String(V('lspaid')??'').trim(),paid=paidRaw===''?0:N(paidRaw),date=V('lsdate')||today(),invoice=V('lsinvoice').trim(),method=normalizePaymentMethod(V('lsmethod'));
  if(!get('customers',id)||!p||!u||String(u.productId)!==String(productId)||!isUnitInStock(u)||price<=0||paid<0||!date)return toast('اختر المادة والوحدة المتاحة وأدخل سعر البيع والمدفوع والتاريخ بشكل صحيح',true);
  if(invoice&&(db.creditSales||[]).some(z=>String(z.customerId)===String(id)&&String(z.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مسجل لهذا الزبون بالفعل',true);
  let customer=get('customers',id),oldUnit=structuredClone(u),oldSales=(db.creditSales||[]).slice(),oldPayments=(db.creditPayments||[]).slice(),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice(),saleId=uid(),createdAt=Date.now();
  let sale={id:saleId,customerId:id,item:p.name+' — '+unitIdentity(u),productId,unitId:u.id,unitName:unitIdentity(u),qty:1,unitPrice:price,total:r(price),costAtSale:r(Math.max(0,N(u.cost??u.purchasePrice??0))),date,invoice,notes:V('lsnotes').trim(),createdAt};
  db.creditSales=db.creditSales||[];
  db.creditPayments=db.creditPayments||[];
  if(!setUnitSold(u,{soldTo:customer.name,soldPhone:customer.phone||'',soldDate:date,salePrice:price,salePaid:0,saleRemaining:price,saleOverpayment:0,salePayments:[],saleDiscounts:[],saleSourceType:'creditSale',saleSourceId:saleId,invoiceNumber:invoice}))return toast('تعذر إتمام البيع لأن الوحدة لم تعد متاحة');
  db.creditSales.push(sale);
  recordUnitStockMove(u,'out',date,'بيع وحدة للزبون',{creditSaleId:saleId});
  if(paid>0){
    let payment={id:uid(),customerId:id,amount:r(paid),date,notes:methodNote(method,`مدفوع عند تسجيل البيع ${invoice||saleId}`),method,sourceSaleId:saleId,createdAt};
    db.creditPayments.push(payment);
    syncIncomeMove('creditPayment',payment.id,{title:'تحصيل بيع — '+customer.name+' — '+sale.item,amount:payment.amount,date,notes:payment.notes,method});
  }
  rebuildCustomerUnitAllocations(id);
  if(!save()){
    restoreUnitSnapshot(u,oldUnit);
    db.creditSales=oldSales;
    db.creditPayments=oldPayments;
    db.stockMoves=oldMoves;
    db.cashMoves=oldCash;
    syncMaterialUnitCount(productId);
    return
  }
  log('تسجيل بيع زبون',materialUnitSummary(u),price,'حساب المبيعات والتحصيلات');
  closeAll();
  render();
  toast(paid>price?'تم تسجيل البيع والتحصيل الزائد وإضافته إلى رصيد الزبون':paid===price?'تم تسجيل البيع مدفوعاً بالكامل وتحديث الخزنة':'تم تسجيل البيع وتحديث المتبقي والخزنة');
}
function ledgerSaleEditForm(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية الشراء غير موجودة',true);
  if(!x.unitId)return ledgerSaleEditFormLegacy(saleId);
  openSheet('تعديل بيع وحدة للزبون',`<div class="tile small">الوحدة: <b>${esc(x.item)}</b><br>لا يمكن تغيير الوحدة بعد التسجيل.</div>${field('lesprice','سعر البيع',x.unitPrice,'number')}${field('lesdate','التاريخ',x.date,'date')}${field('lesnotes','ملاحظات',x.notes||'','textarea')}${btn('حفظ التعديلات',`updateLedgerSale('${x.id}')`,'full')}`)
}
function updateLedgerSale(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية البيع غير موجودة',true);
  if(!x.unitId)return updateLedgerSaleLegacy(saleId);
  let u=unitById(x.unitId),price=N(V('lesprice')),date=V('lesdate')||today(),d=ledgerData(x.customerId),newTotal=r(price),otherTotal=r(d.total-x.total);
  if(!u||price<=0||otherTotal+newTotal+0.001<d.paidTotal+d.discountTotal)return toast('السعر غير صحيح أو أقل من الدفعات والخصومات المسجلة',true);
  let old=structuredClone(x),oldUnit=structuredClone(u);
  Object.assign(x,{item:(get('products',x.productId)?.name||x.item.split(' — ')[0])+' — '+(x.unitName||''),unitPrice:price,total:newTotal,date,notes:V('lesnotes').trim()});
  u.salePrice=price;
  rebuildCustomerUnitAllocations(x.customerId);
  if(!save()){Object.assign(x,old);Object.assign(u,oldUnit);return}
  log('تعديل بيع وحدة للزبون',x.item,newTotal-old.total,'المبيعات الآجلة');
  closeAll();
  render();
  toast('تم تعديل بيع الوحدة وتحديث المديونية')
}
function deleteLedgerSale(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية الشراء غير موجودة',true);
  if(!x.unitId)return deleteLedgerSaleLegacy(saleId);
  let d=ledgerData(x.customerId);
  if(d.total-x.total+0.001<d.paidTotal+d.discountTotal)return toast('لا يمكن حذف البيع لأن الدفعات والخصومات ستتجاوز إجمالي المبيعات',true);
  confirmBox('حذف بيع الوحدة «'+esc(x.item)+'» من حساب العميل؟ ستعود الوحدة إلى المخزون.',`confirmDeleteLedgerSale('${x.id}')`)
}
function confirmDeleteLedgerSale(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية البيع غير موجودة',true);
  if(!x.unitId)return confirmDeleteLedgerSaleLegacy(saleId);
  let d=ledgerData(x.customerId);
  if(d.total-x.total+0.001<d.paidTotal+d.discountTotal)return toast('لا يمكن الحذف لأن الدفعات والخصومات تتجاوز إجمالي المبيعات بعد الحذف',true);
  let u=unitById(x.unitId),oldUnit=u?structuredClone(u):null,oldSales=db.creditSales.slice(),oldMoves=(db.stockMoves||[]).slice();
  db.creditSales=db.creditSales.filter(z=>String(z.id)!==String(saleId));
  if(u&&String(u.saleSourceId)===String(saleId)){
    Object.assign(u,{status:'available',soldTo:'',soldPhone:'',soldDate:'',salePrice:null,unitCostAtSale:null,salePaid:0,saleRemaining:0,saleOverpayment:0,salePayments:[],saleDiscounts:[],saleSourceType:'',saleSourceId:''});
    u.stockCounted=true;
    recordUnitStockMove(u,'in',today(),'إلغاء بيع وحدة للزبون',{creditSaleId:saleId})
  }
  rebuildCustomerUnitAllocations(x.customerId);
  if(!save()){db.creditSales=oldSales;if(u&&oldUnit)restoreUnitSnapshot(u,oldUnit);db.stockMoves=oldMoves;return}
  log('حذف بيع وحدة من حساب زبون',x.item,-x.total,'المحذوفات');
  closeAll();
  render();
  toast('تم حذف البيع وإعادة الوحدة للمخزون وتحديث مديونية العميل')
}
function saveLedgerPayment(id){
  const snap=structuredClone(db);
  let amount=N(V('lpamount')),date=V('lpdate')||today(),d=ledgerData(id);
  if(!d||amount<=0)return toast('أدخل مبلغاً صحيحاً',true);
  if(amount>d.balance+0.001)return toast('المبلغ أكبر من المتبقي على العميل',true);
  let payment={id:uid(),customerId:id,amount,date,notes:V('lpnotes').trim(),method:normalizePaymentMethod(V('lpmethod')),createdAt:Date.now()};
  db.creditPayments.push(payment);
  syncIncomeMove('creditPayment',payment.id,{title:'تحصيل مبيعات كاش — '+(get('customers',id)?.name||''),amount:payment.amount,date:payment.date,notes:methodNote(payment.method,payment.notes)});
  rebuildCustomerUnitAllocations(id);
  if(!save()){db=snap;return}
  log('دفعة مبيعات آجلة',get('customers',id)?.name||'',amount,'المبيعات الآجلة');
  closeAll();
  render();
  toast('تم تسجيل الدفعة وتحديث الحساب والخزنة')
}
function updateLedgerPayment(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  let amount=N(V('lepamount')),date=V('lepdate')||today(),method=normalizePaymentMethod(V('lepMethod')),d=ledgerData(x.customerId);
  if(amount<=0||amount-x.amount>d.balance+0.001)return toast('المبلغ الجديد يتجاوز المديونية المتاحة',true);
  let oldPayment=structuredClone(x),oldCash=(db.cashMoves||[]).slice(),old=x.amount;
  Object.assign(x,{amount,date,method,notes:V('lepnotes').trim()});
  syncIncomeMove('creditPayment',x.id,{title:'تحصيل مبيعات كاش — '+(get('customers',x.customerId)?.name||''),amount:x.amount,date:x.date,notes:methodNote(x.method,x.notes)});
  rebuildCustomerUnitAllocations(x.customerId);
  if(!save()){Object.assign(x,oldPayment);db.cashMoves=oldCash;rebuildCustomerUnitAllocations(x.customerId);return}
  log('تعديل دفعة مبيعات كاش',get('customers',x.customerId)?.name||'',amount-old);
  closeAll();
  render();
  toast('تم تعديل الدفعة وتحديث الخزنة وتوزيعها على الوحدات')
}
function deleteLedgerPayment(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  confirmBox('حذف هذه الدفعة من حساب العميل؟ سيتم تحديث توزيع التحصيلات على الوحدات والخزنة.',`confirmDeleteLedgerPayment('${x.id}')`)
}
function confirmDeleteLedgerPayment(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  let oldPayments=db.creditPayments.slice(),oldCash=(db.cashMoves||[]).slice(),unitSnapshots=(db.productUnits||[]).filter(u=>u.saleSourceType==='creditSale'&&String(u.soldTo||'')===String(get('customers',x.customerId)?.name||'')).map(u=>[u.id,structuredClone(u)]);
  db.creditPayments=db.creditPayments.filter(z=>String(z.id)!==String(paymentId));
  removeIncomeMove('creditPayment',x.id);
  rebuildCustomerUnitAllocations(x.customerId);
  if(!save()){
    db.creditPayments=oldPayments;
    db.cashMoves=oldCash;
    for(let [id,u] of unitSnapshots){let target=unitById(id);if(target)restoreUnitSnapshot(target,u)}
    return
  }
  log('حذف دفعة مبيعات كاش',get('customers',x.customerId)?.name||'',-x.amount,'المحذوفات');
  closeAll();
  render();
  toast('تم حذف الدفعة وتحديث المديونية والخزنة')
}
const UNIT_SALE_KEYS=['status','stockCounted','soldTo','soldPhone','soldDate','salePrice','salePaid','saleRemaining','saleOverpayment','unitCostAtSale','salePayments','saleDiscounts','linkedContractId','saleSourceType','saleSourceId'];
function contractCashMoves(c){
  const pays=new Set((c.installments||[]).flatMap(i=>(i.payments||[]).map(p=>String(p.id))));
  return (db.cashMoves||[]).filter(v=>(v.sourceType==='contractAdvance'&&String(v.sourceId)===String(c.id))||(v.sourceType==='contractPayment'&&pays.has(String(v.sourceId))))
}
function releaseContractUnit(c){
  const u=c.unitId&&unitById(c.unitId);
  if(!u||String(u.linkedContractId||'')!==String(c.id))return null;
  const snapshot=structuredClone(u),before=availableUnitCount(u.productId);
  Object.assign(u,{status:'available',stockCounted:true,soldTo:'',soldPhone:'',soldDate:'',salePrice:null,unitCostAtSale:null,salePaid:0,saleRemaining:0,saleOverpayment:0,salePayments:[],saleDiscounts:[],linkedContractId:'',saleSourceType:'',saleSourceId:''});
  syncMaterialUnitCount(u.productId);
  recordUnitStockMove(u,'in',today(),'حذف عقد مرتبط بالوحدة',{previousAvailableCount:before,contractId:c.id});
  return snapshot
}
function trashTransaction(change){
  const keys=['trash','contracts','cashMoves','productUnits','stockMoves','products'],old=structuredClone(Object.fromEntries(keys.map(k=>[k,db[k]||[]])));
  change();
  if(save())return true;
  Object.assign(db,old);
  return false
}
function purge(id){
  const z=db.trash.find(z=>z.x?.id===id);
  if(!z)return;
  const ok=trashTransaction(()=>{
    if(z.k==='contracts'){
      releaseContractUnit(z.x);
      const linked=new Set(contractCashMoves(z.x));
      db.cashMoves=(db.cashMoves||[]).filter(v=>!linked.has(v))
    }
    db.trash=db.trash.filter(v=>v!==z)
  });
  if(!ok)return;
  closeAll();
  render()
}


// ===== Final integration and compatibility fixes for hierarchical unit inventory =====
function recordsHTMLNonProduct(k){
  let t=types[k];
  let q=globalSearchNorm(query);return db[k].filter(x=>globalSearchNorm([x.name,x.phone,x.account,x.supplier].join(' ')).includes(q)||(k==='guarantors'&&db.contracts.some(c=>c.guarantor===x.id&&globalSearchNorm([customer(c).name,customer(c).phone,c.item].join(' ')).includes(q)))).map(x=>{
    let linked=k==='guarantors'?db.contracts.filter(c=>c.guarantor===x.id):[],total=k==='guarantors'?sum(linked.map(remain)):0;
    if(k==='guarantors'){
      let hasPhone=!!String(x.phone||'').trim();
      return `<div class="card guarantor-list-card" style="margin-bottom:10px"><div class="guarantor-card-top">${personPhotoKey(k)?personAvatar(x,k,46):sym(t.icon)}<b class="cust-list-name grow" style="font-size:16px;text-align:right;min-width:0">${esc(x.name)}</b>${hasPhone?`<div class="cust-list-contact"><button type="button" class="merchant-circle-btn is-wa is-list-lg" onclick="event.stopPropagation();waChooser(get('guarantors','${x.id}'),guarantorMessage(get('guarantors','${x.id}'),db.contracts.filter(c=>c.guarantor==='${x.id}')))" aria-label="إرسال واتساب" title="إرسال واتساب">${I('wa')}</button><button type="button" class="merchant-circle-btn is-call is-list-lg" onclick="event.stopPropagation();callChooser(get('guarantors','${x.id}'))" aria-label="اتصال بالكفيل" title="اتصال بالكفيل">${I('call')}</button></div>`:''}${ib('more',`event.stopPropagation();recordMenu('${k}','${x.id}')`,'خيارات')}</div><div class="guarantor-card-details">${hasPhone?`<div class="small mut" style="text-align:right"><span class="num-ltr">${esc(x.phone)}</span></div>`:''}<div class="small blue">عدد العقود المكفولة: <b class="num-ltr">${linked.length}</b></div><div class="small ${total>0?'red':'green'}"><b>إجمالي المتبقي على المكفولين: <span class="num-ltr" style="white-space:nowrap">${m(total)}</span></b></div></div><div class="line"></div><b class="small blue">الأشخاص والعقود المكفولة</b>${linked.length?linked.map(c=>{
        let u=customer(c);
        return `<div class="tile" style="margin-top:8px"><div class="row between"><div class="row">${customerAvatar(u,38)}<b>${esc(u.name||'زبون غير محدد')}</b></div><b class="${remain(c)>0?'red':'green'} num-ltr" style="white-space:nowrap;flex-shrink:0">${m(remain(c))}</b></div><div class="small mut">${esc(c.item||'عقد')} — <span class="num-ltr">${dateStr(c.date||'')}</span></div><div class="small mut">هاتف المكفول: <span class="num-ltr">${esc(u.phone||'غير مسجل')}</span></div></div>`
      }).join(''):`<div class="small mut" style="padding:8px 0">لا توجد عقود مرتبطة بهذا الكفيل حتى الآن.</div>`}</div>`
    }
    return `<div class="card${k==='customers'?' customer-list-card':''}" style="margin-bottom:10px"><div class="row" ${k==='customers'?`onclick="openCustomer('${x.id}')" style="cursor:pointer"`:''}>${k==='customers'?customerAvatar(x,48):personPhotoKey(k)?personAvatar(x,k,48):sym(t.icon)}<div class="grow" style="text-align:right;min-width:0"><b class="${k==='customers'?'cust-list-name':'mut'}" style="font-size:${k==='customers'?'16.5':'19'}px">${esc(x.name)}</b>${k==='products'?`<div class="blue strong">بيع: ${m(x.sale)}</div><div class="mut">تكلفة: ${m(x.cost)}</div>${x.model?`<div class="small">${I('tag')} الموديل: ${esc(x.model)}</div>`:''}${x.chassis?`<div class="small ltr">${I('hash')} الشاسيه: ${esc(x.chassis)}</div>`:''}${x.engine?`<div class="small ltr">${I('gear')} الموتور: ${esc(x.engine)}</div>`:''}${x.supplier?`<div class="small">${I('store')} المورد: ${esc(x.supplier)}</div>`:''}<div class="small ${N(x.qty)<=2?'red':'green'}">المخزون: ${N(x.qty??0)} وحدة</div>${(db.productUnits||[]).filter(u=>u.productId===x.id).length?`<div class="small blue">وحدات بأرقام تعريفية: ${(db.productUnits||[]).filter(u=>u.productId===x.id).length} — متاح: ${(db.productUnits||[]).filter(u=>u.productId===x.id&&u.status!=='sold').length}</div>`:''}${(x.photos||[]).length?`<div class="small green">${x.photos.length} صورة</div>`:''}`:`<div class="mut ltr" style="text-align:right">${esc(x.phone||'')}</div>${k==='customers'&&x.account?`<div class="small mut" style="text-align:right">بطاقة: <span class="num-ltr">${esc(x.account)}</span></div>`:''}${k==='customers'?`<div class="small blue">${db.contracts.filter(c=>c.customer===x.id).length} عقد</div>`:''}${k==='guarantors'?`<div class="small blue">عدد العقود المكفولة: ${linked.length}</div><div class="small ${total>0?'red':'green'}"><b>إجمالي المتبقي على المكفولين: <span class="num-ltr" style="white-space:nowrap">${m(total)}</span></b></div>`:''}`}</div>${k==='customers'&&String(x.phone||'').trim()?`<div class="cust-list-contact"><button type="button" class="merchant-circle-btn is-wa is-list-lg" onclick="event.stopPropagation();waChooser(get('customers','${x.id}'),'')" aria-label="واتساب">${I('wa')}</button><button type="button" class="merchant-circle-btn is-call is-list-lg" onclick="event.stopPropagation();callChooser(get('customers','${x.id}'))" aria-label="اتصال">${I('call')}</button></div>`:''}${ib('more',`event.stopPropagation();recordMenu('${k}','${x.id}')`,'خيارات')}</div>${k==='guarantors'?`<div class="line"></div><b class="small blue">الأشخاص والعقود المكفولة</b>${linked.length?linked.map(c=>{
      let u=customer(c);
      return `<div class="tile" style="margin-top:8px"><div class="row between"><div class="row">${customerAvatar(u,38)}<b>${esc(u.name||'زبون غير محدد')}</b></div><b class="${remain(c)>0?'red':'green'} num-ltr" style="white-space:nowrap;flex-shrink:0">${m(remain(c))}</b></div><div class="small mut">${esc(c.item||'عقد')} — <span class="num-ltr">${dateStr(c.date||'')}</span></div><div class="small mut">هاتف المكفول: <span class="num-ltr">${esc(u.phone||'غير مسجل')}</span></div></div>`
    }).join(''):`<div class="small mut" style="padding:8px 0">لا توجد عقود مرتبطة بهذا الكفيل حتى الآن.</div>`}${String(x.phone||'').trim()?`<div class="row" style="margin-top:8px;justify-content:flex-end;align-items:center;gap:8px"><button type="button" class="merchant-circle-btn is-wa is-list-lg" onclick="waChooser(get('guarantors','${x.id}'),guarantorMessage(get('guarantors','${x.id}'),db.contracts.filter(c=>c.guarantor==='${x.id}')))" aria-label="إرسال واتساب" title="إرسال واتساب">${I('wa')}</button><button type="button" class="merchant-circle-btn is-call is-list-lg" onclick="callChooser(get('guarantors','${x.id}'))" aria-label="اتصال بالكفيل" title="اتصال بالكفيل">${I('call')}</button><span class="small mut">اتصال أو واتساب</span></div>`:''}`:''}</div>`
  }).join('')||empty('لا توجد '+t.name+' مضافة بعد.',t.icon)
}

// Material records expose only a name and optional image; the unit owns all commercial data.
function saveRecord(k,id,context){
  if(k!=='products')return saveRecordLegacy(k,id,context);
  ensureUnitInventoryMigration();
  if(!S().unitInventoryV2)return toast('تعذر تحويل رصيد المادة القديم إلى وحدات؛ لم يتم حفظ التعديل حتى لا تفقد بيانات المخزون. أعد المحاولة بعد توفير مساحة تخزين.',true);
  let name=V('rn').trim();
  if(!name)return toast('أدخل اسم المادة',true);
  let oldIndex=id?db.products.findIndex(z=>String(z.id)===String(id)):-1;
  let oldRecord=oldIndex>=0?structuredClone(db.products[oldIndex]):null;
  let x={...(oldRecord||{}),id:id||uid(),name,photos:[...recPhotos]};
  // Remove deprecated material-level fields after legacy quantities have been migrated to units.
  for(let key of ['model','chassis','engine','supplier','cost','sale'])delete x[key];
  x.qty=availableUnitCount(x.id);
  if(oldIndex>=0)db.products[oldIndex]=x;else db.products.push(x);
  if(!save()){
    if(oldIndex>=0)db.products[oldIndex]=oldRecord;
    else db.products=db.products.filter(z=>String(z.id)!==String(x.id));
    return;
  }
  log((id?'تعديل ':'إضافة ')+'مادة',name,0,id?'التعديلات':'المخزون');
  closeAll();
  if(context&&draft){draft.productId=x.id;draft.item=name;draft.unitId='';}
  render();
  toast('تم حفظ المادة بالاسم والصورة؛ بيانات السعر والمخزون تُسجل على الوحدات');
}

function recordsHTML(k){
  if(k!=='products')return recordsHTMLNonProduct(k);
  let q=globalSearchNorm(query),rows=(db.products||[]).filter(x=>globalSearchNorm(x.name).includes(q));
  return rows.map(x=>{
    let all=unitsForMaterial(x.id),available=all.filter(isUnitInStock).length;
    let image=materialUnitCardImage(x);
    return `<div class="card" style="margin-bottom:10px"><div class="row">${image}<div class="grow"><b class="mut" style="font-size:19px">${esc(x.name)}</b><div class="small blue">${all.length} وحدة مسجلة • ${available} متاحة</div>${(x.photos||[]).length?`<div class="small green">صورة مرفقة</div>`:''}</div>${ib('more',`recordMenu('products','${x.id}')`,'خيارات')}</div><div class="grid2" style="margin-top:8px"><button class="chip" onclick="openUnits('${x.id}')">الوحدات التابعة للمادة</button><button class="chip" onclick="stockHistory('${x.id}')">حركة المادة</button></div></div>`;
  }).join('')||empty('لا توجد مواد مضافة بعد.','box');
}

// The contract wizard was renamed to preserve old records; expose it under the route name.
function wizard(){return wizardLegacy()}

// A stock move is written once, with before/after counts that reflect the real transition.
function recordUnitStockMove(u,type,date,note,extra={}){
  let p=get('products',u?.productId);
  if(!p)return;
  let after=availableUnitCount(p.id);
  let qty=extra.moveQty!==undefined?Math.max(0,N(extra.moveQty)):(type==='purchase'?0:1);
  let before=extra.previousAvailableCount!==undefined?N(extra.previousAvailableCount):(type==='in'?Math.max(0,after-qty):type==='out'?after+qty:after);
  let metadata={...extra};
  delete metadata.previousAvailableCount;
  delete metadata.moveQty;
  syncMaterialUnitCount(p.id);
  db.stockMoves=db.stockMoves||[];
  db.stockMoves.unshift({id:uid(),product:p.id,productName:p.name,unitId:u.id,unitName:unitIdentity(u),type,qty,before,after,date:date||today(),note,created:new Date().toISOString(),...metadata});
}
function setUnitSold(u,details={}){
  let p=get('products',u?.productId);
  if(!p||u.status==='sold'||!isUnitInStock(u))return false;
  const saleCostSnapshot=r(Math.max(0,N(u.cost??u.purchasePrice??0)));
  u.status='sold';
  Object.assign(u,details);
  u.unitCostAtSale=saleCostSnapshot;
  u.stockCounted=true;
  syncMaterialUnitCount(u.productId);
  return true;
}
function setUnitAvailable(u,date=today(),note='إعادة وحدة إلى المخزون'){
  if(!u)return false;
  let before=availableUnitCount(u.productId);
  u.status='available';
  u.stockCounted=true;
  syncMaterialUnitCount(u.productId);
  recordUnitStockMove(u,'in',date,note+' — '+unitIdentity(u),{previousAvailableCount:before});
  return true;
}

function saveProductUnit(unitId=''){
  ensureUnitInventoryMigration();
  let p=get('products',V('upProduct')),unitModel=V('upModel').trim(),ch=V('upChassis').trim(),en=V('upEngine').trim(),color=V('upColor').trim(),date=V('upDate')||today(),supplierId=V('upSupplier'),supplier=findSupplierById(supplierId),cost=V('upCost')===''?null:N(V('upCost')),expectedSalePrice=V('upSaleEstimate')===''?null:N(V('upSaleEstimate'));
  let old=unitById(unitId);
  if(!p||(!ch&&!old?.legacyUnit)||(!en&&!old?.legacyUnit)||!date||cost!==null&&cost<0||expectedSalePrice!==null&&expectedSalePrice<0)return toast('أدخل المادة وأرقام الوحدة وتاريخاً وأسعاراً صحيحة',true);
  let norm=v=>String(v||'').trim().toLowerCase();
  if((db.productUnits||[]).some(u=>String(u.id)!==String(unitId)&&((ch&&norm(u.chassisNumber)===norm(ch))||(en&&norm(u.engineNumber)===norm(en)))))return toast('رقم الشاسيه أو الموتور مسجل مسبقاً لوحدة أخرى',true);
  let oldUnits=(db.productUnits||[]).slice(),oldMoves=(db.stockMoves||[]).slice(),oldProductQty=p.qty,before=availableUnitCount(p.id),stockMode=V('upStockMode')||(old?.stockCounted===false?'none':'add');
  let wasCounted=isUnitInStock(old),stockCounted=old?(old.status==='sold'?(old.stockCounted!==false):(old.stockCounted!==false||stockMode==='add')):stockMode!=='none';
  let unit={...(old||{}),id:unitId||uid(),productId:p.id,productName:p.name,unitModel,chassisNumber:ch,engineNumber:en,color,cost,expectedSalePrice,registeredDate:date,supplierId:supplierId||'',supplierName:supplier?.name||'',status:old?.status||'available',stockCounted,createdAt:old?.createdAt||new Date().toISOString()};
  db.productUnits=db.productUnits||[];
  if(old){let i=db.productUnits.findIndex(u=>String(u.id)===String(unitId));db.productUnits[i]=unit}else db.productUnits.unshift(unit);
  syncMaterialUnitCount(p.id);
  let nowCounted=isUnitInStock(unit);
  if(!wasCounted&&nowCounted)recordUnitStockMove(unit,'in',date,'إضافة وحدة إلى مخزون المادة',{previousAvailableCount:before});
  if(!save()){
    db.productUnits=oldUnits;p.qty=oldProductQty;db.stockMoves=oldMoves;return;
  }
  log(old?'تعديل بيانات وحدة':'إضافة وحدة للمادة',materialUnitSummary(unit),0,'الوحدات');
  if(view==='units')rerenderUnitsKeepingPosition();else{closeAll();openUnits(p.id)}
  toast('تم حفظ الوحدة داخل المادة وتحديث تقييم المخزون');
}

function unitSaleForm(id){
  ensureUnitInventoryMigration();
  let u=unitById(id);
  if(!u||!isUnitInStock(u))return toast('الوحدة غير متاحة للبيع',true);
  let productId=u.productId;
  openSheet('بيع وحدة للزبون كاش أو آجل',`<label class="field"><span>اختر المادة</span><select id="usProduct" onchange="refreshTransactionUnitSelect('usProduct','usUnit','sale');fillCashSaleDefaults()">${materialOptions(productId)}</select></label><label class="field"><span>اختر الوحدة التابعة للمادة</span><select id="usUnit" onchange="fillCashSaleDefaults()">${materialUnitOptions(productId,'sale',id)}</select></label><div id="usUnitInfo" class="tile small">${esc(unitIdentity(u))}</div>${field('usBuyer','اسم المشتري',u.soldTo||'','text','اسم المشتري')}${field('usPhone','رقم هاتف المشتري',u.soldPhone||'','tel','رقم الهاتف')}${field('usDate','تاريخ البيع',today(),'date')}${field('usPrice','سعر بيع الوحدة',u.expectedSalePrice??u.cost??'','number','السعر',false,'oninput="updateUnitSaleRemaining()"')}${field('usPaid','المبلغ المدفوع الآن','0','number','المبلغ المدفوع',false,'oninput="updateUnitSaleRemaining()"') }<div class="tile"><div class="row between"><b>المبلغ المتبقي</b><b id="usRemaining" class="red">0</b></div><div class="row between" style="margin-top:6px"><b>الزيادة المحصلة</b><b id="usOverpayment" class="green">0</b></div></div>${field('usInvoice','رقم الفاتورة (اختياري)',u.invoiceNumber||'','text','رقم الفاتورة')}<div class="tile small">اختر المادة ثم الوحدة نفسها. المقبوض يُضاف للخزنة، وإذا زاد عن سعر البيع يظهر كزيادة مقبوضة، ولا يبقى مبلغ على المشتري.</div>${btn('تأكيد تسجيل البيع','saveUnitSale()','full')}`);
  fillCashSaleDefaults();
}
function fillCashSaleDefaults(){
  let u=unitById(V('usUnit')),price=document.getElementById('usPrice'),info=document.getElementById('usUnitInfo');
  if(info)info.textContent=u?unitIdentity(u):'اختر الوحدة التابعة للمادة.';
  if(price)price.value=u?(u.expectedSalePrice??u.cost??''):'';
  updateUnitSaleRemaining()
}
function updateUnitSaleRemaining(){
  let price=N(V('usPrice')),paid=N(V('usPaid')),remaining=document.getElementById('usRemaining'),over=document.getElementById('usOverpayment');
  if(remaining)remaining.textContent=fmt(Math.max(0,r(price-paid)));
  if(over)over.textContent=fmt(Math.max(0,r(paid-price)))
}
function saveUnitSale(){
  let productId=V('usProduct'),u=unitById(V('usUnit')),buyer=V('usBuyer').trim(),phone=V('usPhone').trim(),date=V('usDate')||today(),priceRaw=V('usPrice'),paidRaw=V('usPaid'),price=N(priceRaw),paid=N(paidRaw);
  if(!u||String(u.productId)!==String(productId)||!isUnitInStock(u)||!buyer||!date||priceRaw===''||price<=0||paidRaw===''||paid<0)return toast('اختر مادة ووحدة متاحة وأدخل اسم المشتري والسعر والمدفوع بشكل صحيح',true);
  let old=structuredClone(u),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice(),before=availableUnitCount(productId),initialPaymentId=paid>0?uid():'';
  setUnitSold(u,{soldTo:buyer,soldPhone:phone,soldDate:date,salePrice:price,salePaid:paid,saleRemaining:Math.max(0,r(price-paid)),saleOverpayment:r(Math.max(0,paid-price)),saleInitialPaymentId:initialPaymentId,salePayments:paid>0?[{id:initialPaymentId,amount:paid,date,note:'الدفعة الأولى عند البيع',kind:'initial'}]:[],saleDiscounts:[],invoiceNumber:V('usInvoice').trim(),saleSourceType:'unitSale',saleSourceId:u.id});
  recordUnitStockMove(u,'out',date,'بيع وحدة للزبون — '+materialUnitSummary(u),{previousAvailableCount:before});
  if(paid>0)syncIncomeMove('unitSaleInitial',u.id,{title:'تحصيل بيع وحدة — '+buyer+' — '+materialUnitSummary(u),amount:paid,date,notes:'الدفعة الأولى عند البيع'});
  if(!save()){restoreUnitSnapshot(u,old);db.stockMoves=oldMoves;db.cashMoves=oldCash;return}
  log('تسجيل بيع وحدة',materialUnitSummary(u),price,'الوحدات');
  rerenderUnitsKeepingPosition();
  toast('تم تسجيل البيع وإضافة المقبوض للخزنة وخصم الوحدة من تقييم المخزون');
}

// Returning a directly-sold unit leaves its original receipts visible and books a matching refund outflow.
function unitReopen(id){
  let u=unitById(id);
  if(!u||u.status!=='sold')return;
  if(u.saleSourceType&&u.saleSourceType!=='unitSale')return toast('أعد الوحدة من سجل عملية البيع الأصلية حتى يتم تحديث حساب التاجر أو العميل أو العقد بشكل صحيح',true);
  let old=structuredClone(u),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice(),before=availableUnitCount(u.productId),payments=unitSalePayments(u),paymentIds=payments.filter(x=>x.id!=='legacy-initial'&&x.kind!=='initial').map(x=>String(x.id));
  let linkedIncome=(db.cashMoves||[]).filter(x=>x.type==='in'&&((x.sourceType==='unitSaleInitial'&&String(x.sourceId)===String(u.id))||(x.sourceType==='unitSalePayment'&&paymentIds.includes(String(x.sourceId)))));
  let refund=Math.min(N(u.salePaid||0),sum(linkedIncome.map(x=>N(x.amount))));
  Object.assign(u,{status:'available',soldTo:'',soldPhone:'',soldDate:'',salePrice:null,unitCostAtSale:null,salePaid:0,saleRemaining:0,saleOverpayment:0,invoiceNumber:'',salePayments:[],saleDiscounts:[],saleInitialPaymentId:'',saleSourceType:'',saleSourceId:'',linkedContractId:''});
  u.stockCounted=true;
  syncMaterialUnitCount(u.productId);
  recordUnitStockMove(u,'in',today(),'إعادة وحدة مباعة إلى المتاح',{previousAvailableCount:before});
  if(refund>0){
    db.cashMoves=db.cashMoves||[];
    db.cashMoves.push({id:uid(),type:'out',sourceType:'unitReturn',sourceId:u.id,title:'رد مبلغ بيع وحدة — '+(old.soldTo||'')+' — '+unitIdentity(old),amount:r(refund),date:today(),notes:'رد المقبوض عند إعادة الوحدة إلى المخزون',created:new Date().toISOString()})
  }
  if(!save()){restoreUnitSnapshot(u,old);db.stockMoves=oldMoves;db.cashMoves=oldCash;return}
  rerenderUnitsKeepingPosition();
  toast('تمت إعادة الوحدة للمخزون وتسجيل رد المقبوض في الخزنة');
}

function savePurchase(){
  ensureUnitInventoryMigration();
  let sid=V('psupplier'),pid=V('pproduct'),selectedId=V('ppunit'),p=get('products',pid),u=unitById(selectedId),cost=N(V('pcost')),paid=(String(V('ppaid')??'').trim()===''?0:N(V('ppaid'))),date=V('pdate'),total=r(cost),invoice=V('pinvoice').trim();
  if(!sid||!findSupplierById(sid)||!p||!u||String(u.productId)!==String(pid)||u.status==='sold'||u.purchaseId||cost<=0||paid<0||!date)return toast('اختر التاجر والمادة والوحدة التابعة لها وأدخل التكلفة والمدفوع والتاريخ',true);
  if(invoice&&(db.purchases||[]).some(z=>sameSupplierId(z.supplier,sid)&&String(z.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مسجل لهذا التاجر بالفعل',true);
  let oldUnit=structuredClone(u),oldPurchases=(db.purchases||[]).slice(),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice(),before=availableUnitCount(pid),wasCounted=isUnitInStock(u),id=uid(),created=new Date().toISOString();
  u.stockCounted=true;
  u.cost=cost;
  u.supplierId=sid;
  u.supplierName=findSupplierById(sid).name;
  u.purchaseId=id;
  syncMaterialUnitCount(pid);
  recordUnitStockMove(u,wasCounted?'purchase':'in',date,wasCounted?'تسجيل شراء لوحدة موجودة بالفعل بالمخزون':'إضافة الوحدة إلى المخزون من فاتورة شراء',{previousAvailableCount:before,moveQty:wasCounted?0:1,purchaseId:id});
  db.purchases=db.purchases||[];
  db.purchases.unshift({id,supplier:sid,product:pid,productName:p.name,unitId:u.id,unitName:unitIdentity(u),qty:1,cost,total,paid,paidMethod:normalizePaymentMethod(V('ppmethod')),date,invoice,notes:V('pnotes').trim(),wasStockCountedBeforePurchase:wasCounted,oldUnitCost:oldUnit.cost,oldSupplierId:oldUnit.supplierId||'',oldSupplierName:oldUnit.supplierName||'',created});
  if(paid>0){
    db.cashMoves=db.cashMoves||[];
    db.cashMoves.unshift({id:uid(),type:'out',title:'مبلغ مدفوع لتاجر — '+p.name+' / '+findSupplierById(sid).name+' — '+unitIdentity(u),amount:paid,date,method:normalizePaymentMethod(V('ppmethod')),notes:'شراء وحدة — فاتورة '+(invoice||id),sourceType:'purchase',sourceId:id,created})
  }
  if(!save()){
    Object.assign(u,oldUnit);
    db.purchases=oldPurchases;
    db.stockMoves=oldMoves;
    db.cashMoves=oldCash;
    syncMaterialUnitCount(pid);
    return
  }
  log('شراء وحدة من تاجر',materialUnitSummary(u),total,'حسابات التجار');
  closeAll();
  supplierDetail(sid);
  toast('تم تسجيل شراء الوحدة وتحديث حساب التاجر والخزنة والمخزون');
}
function confirmDeletePurchase(purchaseId){
  let i=(db.purchases||[]).findIndex(x=>String(x.id)===String(purchaseId));
  if(i<0)return toast('لم يتم العثور على عملية الشراء',true);
  let z=db.purchases[i];
  if(!z.unitId)return confirmDeletePurchaseLegacy(purchaseId);
  let u=unitById(z.unitId);
  if(!u||u.status==='sold')return toast('تعذر إلغاء الشراء؛ الوحدة غير متاحة',true);
  let before=availableUnitCount(u.productId),old=structuredClone(u),oldPurchases=db.purchases.slice(),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice();
  u.purchaseId='';
  u.stockCounted=z.wasStockCountedBeforePurchase!==false;
  u.cost=z.oldUnitCost??u.cost;
  u.supplierId=z.oldSupplierId||'';
  u.supplierName=z.oldSupplierName||'';
  syncMaterialUnitCount(u.productId);
  db.purchases.splice(i,1);
  db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)!==String(z.id));
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
  if(z.wasStockCountedBeforePurchase===false)recordUnitStockMove(u,'out',today(),'عكس إدخال الوحدة بعد إلغاء فاتورة شراء',{previousAvailableCount:before});
  if(!save()){
    Object.assign(u,old);
    db.purchases=oldPurchases;
    db.stockMoves=oldMoves;
    db.cashMoves=oldCash;
    syncMaterialUnitCount(u.productId);
    return
  }
  log('حذف شراء وحدة',z.unitName||materialUnitSummary(u),-N(z.total),'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier);
  toast('تم إلغاء شراء الوحدة وعكس المخزون والخزنة');
}

function stockHistoryRowsHtml(){
  let q=globalSearchNorm(stockHistoryQuery||''),rows=(db.stockMoves||[]).filter(x=>(!stockHistoryFilter||String(x.product)===String(stockHistoryFilter))&&globalSearchNorm([x.productName,x.unitName,x.note,x.type].join(' ')).includes(q)).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))||String(b.created||'').localeCompare(String(a.created||'')));
  return rows.map(x=>{
    let u=unitById(x.unitId),name=x.unitName||(u?unitIdentity(u):'حركة قديمة غير مرتبطة بوحدة'),purchase=x.type==='purchase',quantity=purchase?'شراء مسجل':`${x.type==='in'?'+':x.type==='out'?'−':'•'}${fmt(x.qty||0)} وحدة`;
    return `<div class="card"><div class="row between"><b>${esc(x.productName||get('products',x.product)?.name||'مادة محذوفة')}</b><b class="${x.type==='in'?'green':x.type==='out'?'red':'blue'}">${quantity}</b></div><div class="small blue">${esc(name)}</div><div class="small mut">${dateStr(x.date)} • ${esc(x.note||'حركة مخزون')}</div><div class="small mut">عدد المتاح قبل / بعد: ${fmt(x.before||0)} ← ${fmt(x.after||0)}</div></div>`;
  }).join('')||empty('لا توجد حركات مخزون مطابقة','box');
}

function deleteProductUnit(id){
  let i=(db.productUnits||[]).findIndex(x=>String(x.id)===String(id));
  if(i<0)return;
  let u=db.productUnits[i];
  if((db.traderInvoices||[]).some(x=>String(x.unitId)===String(id)))return toast('لا يمكن حذف الوحدة لوجود فاتورة مرتبطة بها',true);
  if((db.purchases||[]).some(x=>String(x.unitId)===String(id)))return toast('لا يمكن حذف الوحدة قبل معالجة فاتورة شرائها من حساب التاجر',true);
  if((db.supplierSales||[]).some(x=>String(x.unitId)===String(id)))return toast('لا يمكن حذف الوحدة قبل معالجة عملية بيعها للتاجر',true);
  if((db.creditSales||[]).some(x=>String(x.unitId)===String(id)))return toast('لا يمكن حذف الوحدة قبل معالجة عملية بيعها للزبون',true);
  if((db.contracts||[]).some(x=>String(x.unitId)===String(id)))return toast('لا يمكن حذف الوحدة وهي مرتبطة بعقد تقسيط',true);
  if(u.status==='sold'){
    if(u.saleSourceType&&u.saleSourceType!=='unitSale')return toast('عالج عملية البيع الأصلية أولاً قبل حذف الوحدة',true);
    let remaining=unitSaleRemaining(u);
    if(remaining>0)return toast('لا يمكن حذف الوحدة المباعة: يوجد مبلغ متبقٍ على المشتري ('+fmt(remaining)+')',true);
    if(!u.paperReceivedDate)return toast('لا يمكن حذف الوحدة المباعة: لم يتم استلام الورق من المورد',true);
    if(!u.paperDeliveredDate)return toast('لا يمكن حذف الوحدة المباعة: لم يتم تسليم الورق للزبون',true);
  }else if(u.paperReceivedDate||u.paperDeliveredDate)return toast('لا يمكن حذف وحدة لها حركة ورق مسجلة؛ ألغِ حركات الورق أولاً',true);
  let oldMoves=(db.stockMoves||[]).slice();
  db.productUnits.splice(i,1);
  syncMaterialUnitCount(u.productId);
  if(!save()){db.productUnits.splice(i,0,u);db.stockMoves=oldMoves;syncMaterialUnitCount(u.productId);return}
  rerenderUnitsKeepingPosition();
  toast('تم حذف سجل الوحدة');
}

function saveContract(){
  let d=draft;
  if(d.edit&&!d.unitId)return saveContractLegacy();
  if(!d.unitId||!contractUnitSelected(d.unitId,d.id))return toast('اختر وحدة متاحة من داخل المادة قبل حفظ العقد',true);
  if(!d.installments.length||d.installments.some(i=>i.amount<=0||!i.date)||r(sum(d.installments.map(i=>i.amount))+d.advance)!==d.total)return toast('يجب أن يتطابق توزيع الأقساط مع المبلغ المتبقي',true);
  let u=unitById(d.unitId),p=u&&get('products',u.productId);
  if(!u||!p||String(d.productId||u.productId)!==String(u.productId))return toast('الوحدة أو المادة المحددة غير متطابقة',true);
  let oldContract=d.edit?structuredClone(con(d.id)):null,was=!!d.edit,oldUnitId=oldContract?.unitId,previous=oldUnitId&&String(oldUnitId)!==String(u.id)?unitById(oldUnitId):null;
  let unitSnapshots=[u,previous].filter(Boolean).map(x=>[x.id,structuredClone(x)]),oldContracts=(db.contracts||[]).slice(),oldMoves=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice(),oldProducts=(db.products||[]).map(x=>[x.id,x.qty]),oldTradeIns=Array.isArray(db.tradeIns)?structuredClone(db.tradeIns):null;
  d.productId=p.id;
  d.unitName=unitIdentity(u);
  d.item=p.name+' — '+unitIdentity(u);
  d.installments.forEach((x,j)=>x.no=j+1);
  d.customerSnapshot=customerSnapshotWithoutPhoto(d.customer);
  d.guarantorSnapshot=guarantorSnapshotWithoutPhoto(d.guarantor);
  if(previous&&String(previous.linkedContractId||'')===String(d.id)){
    let before=availableUnitCount(previous.productId);
    Object.assign(previous,{status:'available',soldTo:'',soldPhone:'',soldDate:'',salePrice:null,unitCostAtSale:null,salePaid:0,saleRemaining:0,saleOverpayment:0,salePayments:[],linkedContractId:'',saleSourceType:'',saleSourceId:''});
    previous.stockCounted=true;
    syncMaterialUnitCount(previous.productId);
    recordUnitStockMove(previous,'in',today(),'إعادة الوحدة السابقة للمخزون بعد تغيير وحدة العقد',{previousAvailableCount:before});
  }
  if(!was){d.no=++db.seq;d.created=new Date().toISOString();if(d.advance)d.advanceReceipt=++db.receipt;db.contracts.push(d)}
  else{
    let idx=db.contracts.findIndex(c=>String(c.id)===String(d.id));
    if(idx<0)return toast('العقد غير موجود',true);
    db.contracts[idx]=d
  }
  let isNewUnit=!was||String(oldUnitId)!==String(u.id),beforeNew=availableUnitCount(u.productId);
  let contractUnitCost=(isNewUnit||u.unitCostAtSale===undefined||u.unitCostAtSale===null||u.unitCostAtSale==='')?r(Math.max(0,N(u.cost??u.purchasePrice??0))):N(u.unitCostAtSale);
  Object.assign(u,{status:'sold',stockCounted:true,soldTo:customer(d).name||'',soldPhone:customer(d).phone||'',soldDate:d.date,salePrice:d.total,salePaid:d.advance||0,saleRemaining:r(d.total-(d.advance||0)),unitCostAtSale:contractUnitCost,salePayments:[],saleDiscounts:[],saleSourceType:'contract',saleSourceId:d.id,linkedContractId:d.id});
  syncMaterialUnitCount(p.id);
  if(isNewUnit)recordUnitStockMove(u,'out',d.date,'بيع وحدة بعقد تقسيط '+(d.no||''),{previousAvailableCount:beforeNew,contractId:d.id});
  const tradeInAdvanceVal=d.tradeInId?r(Math.max(0,N(d.tradeInValue||0))):0;
  const advanceCashAmount=d.tradeInId?r(Math.max(0,N(d.advance)-tradeInAdvanceVal)):N(d.advance);
  if(advanceCashAmount>0)syncIncomeMove('contractAdvance',d.id,{title:'مقدمة عقد — '+customer(d).name+' — '+d.item,amount:advanceCashAmount,date:d.date,method:d.advanceMethod||'نقدي',notes:d.tradeInId?`مقدم نقدي مع استبدال (قيمة المستعمل المحتسبة ${fmt(tradeInAdvanceVal)} ${S().currency})`:'مقدمة عقد تقسيط'});else removeIncomeMove('contractAdvance',d.id);
  if(d.tradeInId&&Array.isArray(db.tradeIns)){const linkedTi=db.tradeIns.find(t=>String(t.id)===String(d.tradeInId));if(linkedTi){linkedTi.contractId=d.id;linkedTi.contractNo=d.no||''}}
  delete d.edit;
  if(!save()){
    db.contracts=oldContracts;
    for(let [id,snapshot] of unitSnapshots){let target=unitById(id);if(target)restoreUnitSnapshot(target,snapshot)}
    db.stockMoves=oldMoves;
    db.cashMoves=oldCash;
    for(let [id,q] of oldProducts){let x=get('products',id);if(x)x.qty=q}
    if(oldTradeIns!==null)db.tradeIns=oldTradeIns;
    return toast('تعذر حفظ العقد؛ لم يتم اعتماد حركة الوحدة',true);
  }
  log(was?'تعديل عقد':'إنشاء عقد تقسيط جديد',`${d.item} — ${customer(d).name}`,d.total,was?'التعديلات':'الكل');
  cid=d.id;
  draft=null;
  go('home');
  if(!was)afterAction('contract',cid);else toast('تم حفظ التعديلات وربط الوحدة بالعقد');
}

let reportScope='month';
window.nagehGetDB=()=>db;
window.nagehLoadFailed=()=>dbLoadFailed;
window.nagehSetDB=x=>{
  dbLoadFailed=false;
  const nextSettings={...defaults.settings,...(x&&x.settings||{})};
  delete nextSettings.dark;
  db={...structuredClone(defaults),...x,settings:nextSettings};
  localStorage.setItem(KEY,JSON.stringify(db));
  clearTimeout(mirrorTimer);
  scheduleLocalMirror(localStorage.getItem(KEY)||JSON.stringify(db));
  try{if(typeof window!=='undefined'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('nageh-data-saved'))}catch(e){console.warn('Data saved event failed',e)}
  if(S().pinHash)lockPage();else render()
};
window.nagehFlushLocalMirror=()=>{clearTimeout(mirrorTimer);mirrorTimer=null;return writeLocalMirror()};
window.nagehSaveLocalRecovery=async(data,label='نسخة استرداد')=>{
  let d=await new Promise((resolve,reject)=>{
    let q=indexedDB.open('nageh_local_mirror_v1',1);
    q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('mirror'))q.result.createObjectStore('mirror',{keyPath:'id'})};
    q.onsuccess=()=>resolve(q.result);
    q.onerror=()=>reject(q.error)
  });
  try{await new Promise((resolve,reject)=>{
      let tx=d.transaction('mirror','readwrite'),store=tx.objectStore('mirror'),id='recovery_'+Date.now()+'_'+Math.random().toString(36).slice(2,7);
      store.put({id,savedAt:new Date().toISOString(),label,data:structuredClone(data)});
      let q=store.getAll();
      q.onsuccess=()=>{
        let old=(q.result||[]).filter(x=>String(x.id||'').startsWith('recovery_')).sort((a,b)=>String(b.savedAt||'').localeCompare(String(a.savedAt||'')));
        old.slice(10).forEach(x=>store.delete(x.id))
      };
      q.onerror=()=>reject(q.error);
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error)
    })}finally{d.close()}
  return true
};
window.nagehBootAfterCloud=()=>{if(S().pinHash){lockPage();if(S().bioId&&bioOK())setTimeout(bioUnlock,400)}else render()};

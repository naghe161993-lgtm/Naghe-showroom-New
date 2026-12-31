function guarantorMessage(g,linked){
  let total=sum(linked.map(c=>remain(c)));
  return `${BRAND}\nالأستاذ/ ${g.name||'الكفيل'}\nبيان بالمبالغ المتبقية للعقود التي تكفلتم بها:\n${linked.map(c=>{let u=customer(c);return `${u.name||'الزبون'} — ${c.item||'العقد'}: ${m(remain(c))}`}).join('\n')}\nإجمالي المتبقي: ${m(total)}\nنرجو مراجعة الحساب، وشكراً لكم.`
}

function records(){
  if(sub==='products')ensureUnitInventoryMigration();
  let t=types[sub],extra=sub==='products'?`<div class="card row" style="cursor:pointer;border:1px solid var(--p)" onclick="openUnits()">${sym('box')}<div class="grow"><b>وحدات المواد</b><div class="small mut">إدارة الوحدات التابعة لكل مادة وأرقام الشاسيه والموتور والورق</div><b class="blue small">${(db.productUnits||[]).length} وحدة مسجلة</b></div></div>`:'';
  page(header('إدارة '+t.name,ib('trash',`go('trash','${sub}')`,'محذوفات')+ib('search','document.getElementById(\'recordSearch\').classList.toggle(\'hidden\');document.querySelector(\'#recordSearch input\').focus()','بحث'),"go('manage')"),`${extra}<div id="recordSearch" class="${query?'':'hidden'}">${searchbox()}</div><div id="list">${recordsHTML(sub)}</div>`,false,['＋ إضافة '+t.single,`recordForm('${sub}')`])
}

let recContext=null,recPhotos=[];

function digitsOnly(el){let v=String(el.value||'').replace(/[^0-9]/g,'');if(v!==el.value)el.value=v}
function customerPhotoEditor(){return `<div class="customer-photo-editor"><div id="customerPhotoEditorPreview">${customerAvatar({name:'صورة الزبون',profilePhotoData:recProfilePhotoData},78)}</div><div class="customer-photo-editor-copy"><b>صورة الزبون</b><div class="small mut">اختيارية، وتظهر بجوار اسم الزبون في القوائم والعقود والبحث وملفه.</div><div class="row" style="gap:7px;margin-top:8px;flex-wrap:wrap"><button class="chip" type="button" onclick="pickCustomerPhotoForForm(true)">${I('camera')} التقاط بالكاميرا</button><button class="chip" type="button" onclick="pickCustomerPhotoForForm(false)">اختيار من المعرض</button><button id="removeCustomerPhoto" class="chip" type="button" onclick="clearCustomerPhotoForForm()" ${recProfilePhotoData?'':'style="display:none"'}>حذف الصورة</button></div></div></div>`}
function refreshCustomerPhotoEditor(){
  let p=document.getElementById('customerPhotoEditorPreview');
  if(p)p.innerHTML=customerAvatar({name:'صورة الزبون',profilePhotoData:recProfilePhotoData},78);
  let b=document.getElementById('removeCustomerPhoto');
  if(b)b.style.display=recProfilePhotoData?'':'none'
}
function pickCustomerPhotoForForm(camera=false){
  let input=document.createElement('input');
  input.type='file';
  input.accept='image/*';
  if(camera)input.setAttribute('capture','environment');
  input.onchange=async()=>{
    let file=input.files&&input.files[0];
    if(!file)return;
    try{
      toast('جارٍ تجهيز صورة الزبون...');
      let data=await shrink(file,144,.40);
      if(data.length>9000)data=await shrink(file,112,.25);
      if(data.length>9000)throw new Error('large');
      recProfilePhotoData=data;
      refreshCustomerPhotoEditor();
      toast('تم اختيار الصورة؛ اضغط حفظ لاعتمادها')
    }catch(e){toast(e&&e.message==='large'?'حجم الصورة ما زال كبيراً بعد الضغط؛ اختر صورة أصغر':'تعذر تجهيز الصورة. اختر صورة أخرى',true)}
  };
  input.click()
}
function clearCustomerPhotoForForm(){recProfilePhotoData='';refreshCustomerPhotoEditor();toast('ستُحذف الصورة عند حفظ التعديلات')}
function supplierPhotoEditor(){return `<div class="supplier-photo-editor"><div id="supplierPhotoEditorPreview">${supplierAvatar({name:'صورة التاجر',supplierPhotoData:recSupplierPhotoData},78)}</div><div class="supplier-photo-editor-copy"><b>صورة التاجر</b><div class="small mut">اختيارية، وتظهر بجوار اسم التاجر في القائمة والملف والبحث.</div><div class="row" style="gap:7px;margin-top:8px;flex-wrap:wrap"><button class="chip" type="button" onclick="pickSupplierPhotoForForm(true)">${I('camera')} التقاط بالكاميرا</button><button class="chip" type="button" onclick="pickSupplierPhotoForForm(false)">اختيار من المعرض</button><button id="removeSupplierPhoto" class="chip" type="button" onclick="clearSupplierPhotoForForm()" ${recSupplierPhotoData?'':'style="display:none"'}>حذف الصورة</button></div></div></div>`}
function refreshSupplierPhotoEditor(){
  let p=document.getElementById('supplierPhotoEditorPreview');
  if(p)p.innerHTML=supplierAvatar({name:'صورة التاجر',supplierPhotoData:recSupplierPhotoData},78);
  let b=document.getElementById('removeSupplierPhoto');
  if(b)b.style.display=recSupplierPhotoData?'':'none'
}
function pickSupplierPhotoForForm(camera=false){
  let input=document.createElement('input');
  input.type='file';
  input.accept='image/*';
  if(camera)input.setAttribute('capture','environment');
  input.onchange=async()=>{
    let file=input.files&&input.files[0];
    if(!file)return;
    try{
      toast('جارٍ تجهيز صورة التاجر...');
      let data=await shrink(file,144,.40);
      if(data.length>9000)data=await shrink(file,112,.25);
      if(data.length>9000)throw new Error('large');
      recSupplierPhotoData=data;
      refreshSupplierPhotoEditor();
      toast('تم اختيار الصورة؛ اضغط حفظ لاعتمادها')
    }catch(e){toast(e&&e.message==='large'?'حجم الصورة ما زال كبيراً بعد الضغط؛ اختر صورة أصغر':'تعذر تجهيز الصورة. اختر صورة أخرى',true)}
  };
  input.click()
}
function clearSupplierPhotoForForm(){recSupplierPhotoData='';refreshSupplierPhotoEditor();toast('ستُحذف صورة التاجر عند حفظ التعديلات')}
function duplicateDigits(value){return toLatinDigits(String(value??'')).replace(/\D/g,'')}
function duplicateName(value){return String(value??'').toLowerCase().replace(/[\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[.,،؛:()[\]{}\-_/\\]+/g,' ').replace(/\s+/g,' ').trim()}
function personPhoneKeys(record){
  let values=[record?.phone,record?.mobile,record?.mobileNumber,record?.telephone,record?.phones,record?.phoneNumbers];
  let out=[];
  for(const value of values){for(const v of Array.isArray(value)?value:[value]){let d=duplicateDigits(v);if(d)out.push(d)}}
  return [...new Set(out)]
}
function personNationalIdKeys(record){
  let values=[record?.nationalId,record?.nationalID,record?.national_id,record?.national,record?.identityNumber,record?.idNumber,record?.cardNumber,record?.account];
  return [...new Set(values.map(duplicateDigits).filter(Boolean))]
}
function findPersonDuplicates(kind,candidate,excludeId=''){
  let collections=[{kind:'customers',rows:db.customers||[]},{kind:'employees',rows:db.employees||[]},{kind:'suppliers',rows:db.suppliers||[]}],name=duplicateName(candidate?.name),phones=personPhoneKeys(candidate),ids=personNationalIdKeys(candidate);
  if(!name&&!phones.length&&!ids.length)return [];
  return collections.flatMap(group=>group.rows.filter(record=>!(group.kind===kind&&excludeId&&String(record?.id??'')===String(excludeId))).map(record=>{
    let reasons=[];
    if(name&&name===duplicateName(record?.name))reasons.push('الاسم الكامل');
    let otherPhones=personPhoneKeys(record);
    if(phones.some(v=>otherPhones.includes(v)))reasons.push('رقم الهاتف');
    let otherIds=personNationalIdKeys(record);
    if(ids.some(v=>otherIds.includes(v)))reasons.push('الرقم القومي');
    return reasons.length?{kind:group.kind,record,reasons}:null
  }).filter(Boolean))
}
function openDuplicatePerson(kind,id){
  closeAll();
  if(kind==='customers')return openCustomer(id);
  if(kind==='suppliers')return supplierDetail(id);
  if(kind==='employees')return go('employeeDetail',id)
}
function showPersonDuplicateWarning(kind,matches){
  let names={customers:'الزبائن',employees:'الموظفين',suppliers:'التجار'};
  openSheet('تنبيه — البيانات مسجلة مسبقاً',`<div class="tile small">لا يمكن حفظ سجل جديد؛ عُثر على شخص مسجل بالفعل في قاعدة البيانات (الزبائن أو الموظفين أو التجار) يطابق أحد الحقول التالية: الاسم الكامل أو رقم الهاتف أو الرقم القومي. افتح الملف الموجود لمراجعته بدلاً من إنشاء سجل منفصل.</div>${matches.map(({kind:matchKind,record,reasons})=>`<div class="card"><div class="row between"><div class="grow"><b>${esc(record.name||'بدون اسم')}</b><div class="small mut">${esc(names[matchKind]||'سجل شخصي')} • ${esc(record.phone||'لا يوجد رقم هاتف')}</div><div class="small red">سبب التطابق: ${esc(reasons.join(' • '))}</div></div></div>${btn('الانتقال إلى الملف المسجل',`openDuplicatePerson('${matchKind}','${String(record.id).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}')`,'out full')}</div>`).join('')}${btn('العودة إلى نموذج الإدخال','closeSheet()','full')}`,true);
  return false
}

function addPhone(){
  let p=document.getElementById('phones'),n=p.querySelectorAll('input').length;
  if(n<4)p.insertAdjacentHTML('beforeend',field('phone'+n,'رقم هاتف آخر (11 رقم)','','tel','',false,'inputmode="numeric" oninput="digitsOnly(this)"'));else toast('الحد الأقصى خمسة أرقام',true)
}
function addRecordPhotos(){pickImage(async id=>{recPhotos.push(id);refreshPhotoGrid(recPhotos,'addRecordPhotos','delRecordPhoto')})}
function delRecordPhoto(id){recPhotos=recPhotos.filter(x=>x!==id);mediaDel(id);refreshPhotoGrid(recPhotos,'addRecordPhotos','delRecordPhoto')}
let stockType='in';
function stockForm(id){
  let p=get('products',id);
  if(!p)return;
  openSheet('حركة مخزون — '+esc(p.name),`<div class="tile small">الرصيد الحالي: <b>${fmt(p.qty??0)} وحدة</b></div><div class="chips"><button class="chip on" id="stin" onclick="stockType='in';this.classList.add('on');document.getElementById('stout').classList.remove('on')">إضافة للمخزون</button><button class="chip" id="stout" onclick="stockType='out';this.classList.add('on');document.getElementById('stin').classList.remove('on')">صرف من المخزون</button></div>${field('stqty','الكمية','','number','الكمية')}${field('stnote','البيان (شراء، بيع، مرتجع...)','','text','البيان')}${field('stdate','',today(),'date','التاريخ')}${btn('حفظ الحركة','saveStock(\''+id+'\')','full')}`);
  stockType='in'
}
function saveStock(id){
  let p=get('products',id),qty=N(V('stqty')),date=V('stdate'),note=V('stnote').trim();
  if(!p||qty<=0||!date)return toast('أدخل كمية وتاريخاً صحيحين',true);
  let before=N(p.qty??0),after=stockType==='in'?before+qty:before-qty;
  if(after<0)return toast('الكمية المطلوبة أكبر من المتاح بالمخزون',true);
  let oldQty=p.qty,oldMoves=(db.stockMoves||[]).slice();
  p.qty=after;
  db.stockMoves=db.stockMoves||[];
  db.stockMoves.unshift({id:uid(),product:id,productName:p.name,type:stockType,qty,before,after,date,note,created:new Date().toISOString()});
  if(!save()){p.qty=oldQty;db.stockMoves=oldMoves;return}
  log(stockType==='in'?'إضافة مخزون':'صرف مخزون',p.name+' — '+qty+' وحدة',0,'المخزون');
  closeAll();
  render();
  toast('تم تحديث المخزون بنجاح')
}

function saveRecordLegacy(k,id,context){
  let name=V('rn').trim();
  if(!name||(k==='customers'&&!V('rp').trim()))return toast('أكمل البيانات المطلوبة',true);
  let main=duplicateDigits(V('rp')),card=duplicateDigits(V('ra')),extraPhones=k==='customers'?[...document.querySelectorAll('#phones input')].map(e=>duplicateDigits(e.value)).filter(Boolean):[];
  if(k==='customers'){
    if(main.length!==11)return toast('رقم الهاتف يجب أن يكون 11 رقماً بالضبط',true);
    if(extraPhones.some(p=>p.length!==11))return toast('كل أرقام الهاتف يجب أن تكون 11 رقماً',true);
    if(card&&card.length!==14)return toast('رقم البطاقة يجب أن يكون 14 رقماً',true)
  }
  let x={...get(k,id),id:id||uid(),name};
  if(k==='products'){
    x.model=V('rmodel').trim();
    x.chassis=V('rchassis').trim();
    x.engine=V('rengine').trim();
    x.supplier=V('rsupplier').trim();
    x.cost=N(V('rc'));
    x.sale=N(V('rs'));
    if(x.cost<0||x.sale<0||!V('rc')||!V('rs'))return toast('أدخل أسعاراً صحيحة',true);
    x.qty=N(V('rqty'));
    if(x.qty<0||!Number.isFinite(x.qty))return toast('أدخل كمية صحيحة',true)
  }else Object.assign(x,{phone:main,address:V('rad'),notes:V('rnotes'),account:card,phones:extraPhones});
  x.photos=[...recPhotos];
  if(k==='customers')x.profilePhotoData=recProfilePhotoData||'';else if(personPhotoKey(k))x[personPhotoKey(k)]=recEntityPhotoData||'';
  let oldIndex=id?db[k].findIndex(z=>z.id===id):-1,oldRecord=oldIndex>=0?structuredClone(db[k][oldIndex]):null;
  if(k==='customers'){
    let duplicates=findPersonDuplicates('customers',x,id);
    if(duplicates.length)return showPersonDuplicateWarning('customers',duplicates)
  }
  if(id&&oldIndex>=0)db[k][oldIndex]=x;else db[k].push(x);
  if(!save()){if(oldIndex>=0)db[k][oldIndex]=oldRecord;else db[k]=db[k].filter(z=>z.id!==x.id);return}
  log((id?'تعديل ':'إضافة ')+types[k].single,name,0,id?'التعديلات':k==='customers'?'الزبائن':'الكل');
  closeAll();
  if(context&&draft){if(k==='products'){
      draft.item=x.name;
      draft.cost=x.cost;
      draft.priceMode='fixed';
      draft.loadingType='fixed';
      draft.loading=r(x.sale-x.cost);
      draft.total=x.sale
    }else draft[context]=x.id}
  render();
  toast('نجاح — تم حفظ البيانات')
}

function deleteRecord(k,id){
  let x=get(k,id);
  if(!x)return;
  if(k==='products'&&(db.productUnits||[]).some(u=>u.productId===id)){
    closeAll();
    return toast('لا يمكن حذف الصنف لوجود وحدات مسجلة بأرقام شاسيه وموتور مرتبطة به؛ احذف أو عالج الوحدات أولاً',true)
  }
  if(k==='customers'&&((db.creditSales||[]).some(z=>String(z.customerId)===String(id))||(db.creditPayments||[]).some(z=>String(z.customerId)===String(id))||(db.creditDiscounts||[]).some(z=>String(z.customerId)===String(id)))){closeAll();return toast('لا يمكن حذف العميل لوجود مشتريات أو دفعات في حساب مبيعات الكاش؛ عالج الحساب أولاً',true)}
  if(k!=='contracts'&&db.contracts.some(c=>k==='customers'?c.customer===id:k==='guarantors'?c.guarantor===id:k==='partners'?c.shares?.some(s=>s.id===id):false)){closeAll();return toast('السجل مرتبط بعقد؛ لا يمكن حذفه قبل معالجة الارتباط',true)}
  if(!trashTransaction(()=>{
    const entry={k,x,date:today()};
    if(k==='contracts'){
      const linked=contractCashMoves(x);
      entry.cash=structuredClone(linked);
      entry.unit=releaseContractUnit(x);
      const gone=new Set(linked);
      db.cashMoves=(db.cashMoves||[]).filter(v=>!gone.has(v))
    }
    db.trash=db.trash||[];
    db.trash.push(entry);
    db[k]=db[k].filter(z=>z.id!==id)
  }))return;
  log('حذف '+types[k].single,x.name||x.item,0,'المحذوفات');
  closeAll();
  if(k==='contracts')go('home');else render();
  toast('تم النقل إلى سلة المحذوفات')
}
const trashTypes={...types,cashMoves:{name:'حركات الخزينة',single:'حركة خزينة',icon:'wallet'}};
let trashReturnTarget=null;
function openTrash(k='contracts'){if(view!=='trash')trashReturnTarget={view,sub};go('trash',k)}
function trashBack(){
  const t=trashReturnTarget;
  trashReturnTarget=null;
  if(t&&t.view&&t.view!=='trash'){view=t.view;sub=t.sub||'';query='';closeAll();render();window.scrollTo(0,0);return}
  if(navigationStack.length){const prev=navigationStack.pop();restoreNavigationView(prev);return}
  go('manage')
}
function switchTrashTab(k){sub=k;render();window.scrollTo(0,0)}
function trashMenu(){
  if(view!=='trash')trashReturnTarget={view,sub};
  openSheet('سلة المحذوفات',`<p class="mut">اختر نوع السجلات لعرض المحذوفات منها:</p>`+Object.entries(trashTypes).map(([k,t])=>option(t.name+' المحذوفة',`openTrash('${k}')`,t.icon)).join(''))
}
function trashPage(){
  const tabs=`<div class="trader-filter-tabs" role="tablist" aria-label="أقسام سلة المحذوفات">${Object.entries(trashTypes).map(([k,t])=>{
    const cnt=(db.trash||[]).filter(z=>z.k===k).length;
    return `<button type="button" role="tab" aria-selected="${sub===k}" class="chip ${sub===k?'on':''}" onclick="switchTrashTab('${k}')">${esc(t.name)}${cnt?` (${cnt})`:''}</button>`
  }).join('')}</div>`;
  let a=(db.trash||[]).filter(z=>z.k===sub);
  page(header('سلة المحذوفات — '+(trashTypes[sub]?.name||''),'',"trashBack()"),tabs+a.map(z=>`<div class="card"><b>${esc(z.x.name||z.x.item||z.x.title||'سجل محذوف')}</b><div class="mut small">${dateStr(z.date||z.x.date||'')}</div><div class="grid2">${btn('استرجاع',`restore('${z.x.id}')`,'out')}${btn('حذف نهائي',`confirmBox('حذف نهائي لا يمكن التراجع عنه. في حالة العقود تُخصم أي مبالغ مرتبطة ما زالت في الخزينة.',&quot;purge('${z.x.id}')&quot;)`,'bad')}</div></div>`).join('')||empty('لا توجد سجلات محذوفة','trash'))
}
function restore(id){
  const z=db.trash.find(z=>z.x?.id===id);
  if(!z)return;
  const c=z.k==='contracts'?z.x:null,u=c?.unitId?unitById(c.unitId):null;
  if(c?.unitId&&(!u||(String(u.linkedContractId||'')!==String(c.id)&&!isUnitInStock(u)))){closeAll();return toast('لا يمكن استرجاع العقد: الوحدة بيعت مرة أخرى أو لم تعد موجودة',true)}
  const ok=trashTransaction(()=>{
    db[z.k]=Array.isArray(db[z.k])?db[z.k]:[];
    const restoreRows=z.k==='cashMoves'&&Array.isArray(z.cash)?[z.x,...z.cash]:[z.x];
    for(const row of restoreRows)if(row?.id&&!db[z.k].some(v=>String(v.id)===String(row.id)))db[z.k].push(row);
    db.trash=db.trash.filter(v=>v!==z);
    if(!c)return;
    db.cashMoves=db.cashMoves||[];
    for(const move of (z.cash||[]))if(!db.cashMoves.some(v=>v.id===move.id||(v.sourceType===move.sourceType&&String(v.sourceId)===String(move.sourceId))))db.cashMoves.push(move);
    if(u&&z.unit&&String(u.linkedContractId||'')!==String(c.id)){
      const before=availableUnitCount(u.productId);
      for(const k of UNIT_SALE_KEYS)if(z.unit[k]!==undefined)u[k]=z.unit[k];
      syncMaterialUnitCount(u.productId);
      recordUnitStockMove(u,'out',today(),'استرجاع عقد مرتبط بالوحدة',{previousAvailableCount:before,contractId:c.id})
    }
  });
  if(!ok)return;
  log('استرجاع سجل',z.x.name||z.x.item||z.x.title||'حركة خزينة');
  closeAll();
  render();
  toast('تم الاسترجاع')
}

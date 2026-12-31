function header(t,actions='',back='',brand=false){
  if(brand)return `<header class="brand-header"><span class="brand-spacer" aria-hidden="true"></span><div class="brand-center"><img class="brand-word-image" src="./nageh-wordmark.webp" alt="الناجح"></div><div class="icons brand-actions">${actions}</div></header>`;
  return `<header>${back?ib('back','backPage()','رجوع'):''}<h1 class="${brand?'brand':''}">${t}</h1><div class="icons">${actions}</div></header>`
}
function nav(){return `<div class="bottom"><div class="nav">${[['home','home','الرئيسية'],['reports','chart','التقارير'],['manage','grid','الإدارة'],['settings','gear','الضبط']].map(([k,i,t])=>`<button class="${view===k?'on':''}" onclick="go('${k}')" title="${t}" aria-label="${t}"><span class="ic">${I(i)}</span><span class="nav-lbl">${t}</span></button>`).join('')}</div></div>`}
function page(head,body,root=false,fab=''){
  const showNav=root&&['home','reports','manage','settings'].includes(view);
  app.innerHTML=head+`<main class="wrap ${showNav?'home-wrap':''}">${body}</main>`+(fab?`<button class="fab" style="--fab:${showNav?'72px':'24px'}" onclick="${fab[1]}">${fab[0]}</button>`:'')+(showNav?nav():'');
  applyAppTheme(getAppTheme(),getAppDarkMode());
  hydrateMedia()
}
function traderRememberPage(){
  if(view!=='suppliers'||!app.innerHTML)return;
  traderBackMemory.push({view,sub,query,traderSort,traderStatementFilter,screen:traderScreen,traderId:currentTraderId,scrollY:window.scrollY||0,memoryActive:traderMemoryActive});
  try{history.pushState({nagehTraderMemory:true},'')}catch(_){/* history API may be restricted */}
  traderMemoryActive=true
}
function restoreTraderMemory(){
  let snap=traderBackMemory.pop();
  if(!snap)return false;
  view=snap.view;
  sub=snap.sub;
  query=snap.query;
  traderSort=snap.traderSort;
  traderStatementFilter=snap.traderStatementFilter;
  traderScreen=snap.screen;
  currentTraderId=snap.traderId;
  traderMemoryActive=snap.memoryActive;
  closeAll();
  if(snap.screen==='detail'&&snap.traderId){supplierDetail(snap.traderId)}else{traderScreen='list';currentTraderId=null;render()}
  requestAnimationFrame(()=>window.scrollTo(0,snap.scrollY||0));
  return true
}
function traderBackPage(){
  if(modalStack.length){closeSheet();return}
  if(traderMemoryActive&&traderBackMemory.length){if(history.state&&history.state.nagehTraderMemory){history.back();return}restoreTraderMemory();return}
  backPage()
}
function traderShowPreview(){
  if(view==='suppliers'&&traderScreen==='detail')traderRememberPage();
  view='preview';
  sub='';
  closeAll();
  render();
  window.scrollTo(0,0)
}
function returnFromWizardStep(){
  if(view==='wizard'&&draft&&step>0){try{capture()}catch(e){console.warn('Wizard capture skipped',e)}step--;render();window.scrollTo(0,0);return true}
  return false
}
function returnFromCustomerPreview(){
  if(view==='preview'&&preview&&['customerInstallmentsStatement','customerLedgerStatement'].includes(preview.kind)&&preview.entityId){
    let cidBack=preview.entityId;
    preview=null;
    cpid=cidBack;
    view='customer';
    sub='';
    closeAll();
    render();
    window.scrollTo(0,0);
    return true
  }
  return false
}
function returnFromSpecialPreview(){
  if(view!=='preview'||!preview)return false;
  if(preview.kind==='moneyAudit'){
    preview=null;
    view='moneyAudit';
    sub='';
    closeAll();
    render();
    window.scrollTo(0,0);
    return true;
  }
  if(preview.kind==='employeeStatement'&&preview.entityId){
    let eidBack=preview.entityId;
    preview=null;
    view='employeeDetail';
    sub=eidBack;
    closeAll();
    render();
    window.scrollTo(0,0);
    return true;
  }
  return false;
}
function isAppLocked(){return typeof appIsLocked!=='undefined'&&!!appIsLocked}
function backPage(){
  if(isAppLocked())return;
  if(modalStack.length){closeSheet();return}
  if(returnFromCustomerPreview()){return}
  if(returnFromSpecialPreview()){return}
  if(returnFromWizardStep()){return}
  if(traderMemoryActive&&traderBackMemory.length){traderBackPage();return}
  if(view==='units')rememberProductUnitsView();
  if(history.state&&history.state.nagehNavigation){history.back();return}
  let previous=navigationStack.pop();
  if(!previous){if(view!=='home'){view='home';sub='';query='';render();window.scrollTo(0,0)}return}
  restoreNavigationView(previous)
}
window.addEventListener('popstate',()=>{
  if(isAppLocked()){try{history.pushState({nagehLocked:true},'')}catch(_){/* history API may be restricted */}return}
  if(modalStack.length){closeSheet();return}
  if(returnFromCustomerPreview()){return}
  if(returnFromSpecialPreview()){return}
  if(returnFromWizardStep()){return}
  if(traderMemoryActive&&traderBackMemory.length){restoreTraderMemory();return}
  if(view==='units')rememberProductUnitsView();
  let previous=navigationStack.pop();
  if(previous){restoreNavigationView(previous)}else if(view!=='home'){view='home';sub='';query='';render();window.scrollTo(0,0)}
});
window.nagehHandleHardwareBack=()=>{if(isAppLocked())return;try{backPage()}catch(e){console.warn('Internal back navigation failed',e)}};
function customerAvatar(u,size=46){
  const n=Number(size)||46,style=`width:${n}px;height:${n}px;`;
  return u&&u.profilePhotoData
    ? `<img class="customer-avatar" src="${esc(u.profilePhotoData)}" alt="${esc(u.name||'صورة الزبون')}" loading="lazy" decoding="async" style="${style}">`
    : `<span class="customer-avatar customer-avatar-fallback" style="${style}" aria-label="لا توجد صورة">${I('user')}</span>`;
}
function customerNameBlock(u,size=46,sub=''){
  const avatar=u?.supplierPhotoData?supplierAvatar(u,size):u?.guarantorPhotoData?personAvatar(u,'guarantors',size):u?.partnerPhotoData?personAvatar(u,'partners',size):u?.employeePhotoData?personAvatar(u,'employees',size):customerAvatar(u,size);
  return `<div class="customer-identity">${avatar}<div class="customer-identity-text"><b>${esc(u?.name||'زبون غير محدد')}</b>${sub?`<div class="small mut">${sub}</div>`:''}</div></div>`;
}
function supplierAvatar(x,size=46){
  const n=Number(size)||46,style=`width:${n}px;height:${n}px;`;
  return x&&x.supplierPhotoData
    ? `<img class="supplier-avatar" src="${esc(x.supplierPhotoData)}" alt="${esc(x.name||'صورة التاجر')}" loading="lazy" decoding="async" style="${style}">`
    : `<span class="supplier-avatar supplier-avatar-fallback" style="${style}" aria-label="لا توجد صورة">${I('truck')}</span>`;
}
function supplierNameBlock(x,size=46,sub=''){
  return `<div class="supplier-identity">${supplierAvatar(x,size)}<div class="supplier-identity-text"><b>${esc(x?.name||'تاجر غير محدد')}</b>${sub?`<div class="small mut">${sub}</div>`:''}</div></div>`;
}
function supplierHeaderTitle(x,size=36){return `<span class="supplier-header-title">${supplierAvatar(x,size)}<span>${esc(x?.name||'حساب التاجر')}</span></span>`;}
const PERSON_PHOTO_FIELDS={employees:'employeePhotoData',guarantors:'guarantorPhotoData',partners:'partnerPhotoData'};
const PERSON_PHOTO_LABELS={employees:'الموظف',guarantors:'الكفيل',partners:'المساهم'};
const PERSON_PHOTO_ICONS={employees:'user',guarantors:'shield',partners:'money'};
function personPhotoKey(type){return PERSON_PHOTO_FIELDS[type]||''}
function personAvatar(x,type,size=46){
  const key=personPhotoKey(type),n=Number(size)||46,style=`width:${n}px;height:${n}px;`,label=PERSON_PHOTO_LABELS[type]||'الشخص';
  return x&&key&&x[key]?`<img class="person-avatar person-avatar-${type}" src="${esc(x[key])}" alt="${esc(x.name||'صورة '+label)}" loading="lazy" decoding="async" style="${style}">`:`<span class="person-avatar person-avatar-fallback" style="${style}" aria-label="لا توجد صورة">${I(PERSON_PHOTO_ICONS[type]||'user')}</span>`
}
function personPhotoEditor(type){
  const label=PERSON_PHOTO_LABELS[type]||'الشخص';
  return `<div class="person-photo-editor"><div id="personPhotoEditorPreview">${personAvatar({name:'صورة '+label,[personPhotoKey(type)]:recEntityPhotoData},type,78)}</div><div class="person-photo-editor-copy"><b>صورة ${label} (اختياري)</b><div class="small mut">تظهر بجوار الاسم في القوائم والملفات والبحث والمواضع المرتبطة به.</div><div class="row" style="gap:7px;margin-top:8px;flex-wrap:wrap"><button class="chip" type="button" onclick="pickPersonPhotoForForm('${type}',true)">${I('camera')} التقاط بالكاميرا</button><button class="chip" type="button" onclick="pickPersonPhotoForForm('${type}',false)">اختيار من المعرض</button><button id="removePersonPhoto" class="chip" type="button" onclick="clearPersonPhotoForForm('${type}')" ${recEntityPhotoData?'':'style="display:none"'}>حذف الصورة</button></div></div></div>`
}
function refreshPersonPhotoEditor(type=recEntityPhotoType){
  const p=document.getElementById('personPhotoEditorPreview'),key=personPhotoKey(type);
  if(p&&key)p.innerHTML=personAvatar({name:'صورة '+(PERSON_PHOTO_LABELS[type]||'الشخص'),[key]:recEntityPhotoData},type,78);
  const b=document.getElementById('removePersonPhoto');
  if(b)b.style.display=recEntityPhotoData?'':'none'
}
function pickPersonPhotoForForm(type,camera=false){
  const key=personPhotoKey(type);
  if(!key)return;
  recEntityPhotoType=type;
  let input=document.createElement('input');
  input.type='file';
  input.accept='image/*';
  if(camera)input.setAttribute('capture','environment');
  input.onchange=async()=>{
    let file=input.files&&input.files[0];
    if(!file)return;
    try{
      toast('جارٍ تجهيز صورة '+(PERSON_PHOTO_LABELS[type]||'الشخص')+'...');
      let data=await shrink(file,144,.40);
      if(data.length>9000)data=await shrink(file,112,.25);
      if(data.length>9000)throw new Error('large');
      recEntityPhotoData=data;
      refreshPersonPhotoEditor(type);
      toast('تم اختيار الصورة؛ اضغط حفظ لاعتمادها')
    }catch(e){toast(e&&e.message==='large'?'حجم الصورة ما زال كبيراً بعد الضغط؛ اختر صورة أصغر':'تعذر تجهيز الصورة. اختر صورة أخرى',true)}
  };
  input.click()
}
function clearPersonPhotoForForm(type){
  if(type!==recEntityPhotoType)return;
  recEntityPhotoData='';
  refreshPersonPhotoEditor(type);
  toast('ستُحذف الصورة عند حفظ التعديلات')
}
function personNameBlock(x,type,size=46,sub=''){return `<div class="person-identity">${personAvatar(x,type,size)}<div class="person-identity-text"><b>${esc(x?.name||'بدون اسم')}</b>${sub?`<div class="small mut">${sub}</div>`:''}</div></div>`}

function customerSnapshotWithoutPhoto(id){
  let u=get('customers',id);
  if(!u)return null;
  let snapshot=structuredClone(u);
  delete snapshot.profilePhotoData;
  return snapshot
}
function guarantorSnapshotWithoutPhoto(id){
  let g=get('guarantors',id);
  if(!g)return {};
  let snapshot=structuredClone(g);
  delete snapshot.guarantorPhotoData;
  return snapshot
}
function searchSafeRecord(x){
  const z={...(x||{})};
  for(const k of ['profilePhotoData','supplierPhotoData','employeePhotoData','guarantorPhotoData','partnerPhotoData','photos','docs'])delete z[k];
  return JSON.stringify(z)
}
function empty(t,i='file',desc=''){return `<div class="empty"><span class="ic">${I(i)}</span><b>${t}</b>${desc?`<div>${desc}</div>`:''}</div>`}
function progress(a,b){return `<div class="bar"><i style="width:${pct(a,b)}%"></i></div>`}
function stat(t,n,c='blue'){return `<div class="tile center"><div class="mut small">${t}</div><div class="big ${c}">${n}</div></div>`}
function searchbox(ph='بحث...'){return `<input class="search" value="${esc(query)}" placeholder="${ph}" oninput="query=this.value;refreshList()">`}
function refreshList(){let p=document.getElementById('list');if(p)p.innerHTML=listForView()}
const sorts=['تاريخ القسط القادم (الأقرب)','حسب الاسم (أ - ي)','حسب الاسم (ي - أ)','الأحدث إضافة','الأقدم إضافة','المبلغ المتبقي (الأعلى)','المبلغ المتبقي (الأقل)'];
function sorted(a){return [...a].sort((x,y)=>{switch(S().sort){case 1:return customer(x).name.localeCompare(customer(y).name,'ar');case 2:return customer(y).name.localeCompare(customer(x).name,'ar');case 3:return y.no-x.no;case 4:return x.no-y.no;case 5:return remain(y)-remain(x);case 6:return remain(x)-remain(y);default:return (next(x)?.date||'9999').localeCompare(next(y)?.date||'9999')}})}
function contractCards(a){
  let q=globalSearchNorm(query),list=sorted(a).filter(c=>globalSearchNorm([customer(c).name,customer(c).phone,c.item,c.no].join(' ')).includes(q));
  if(!list.length)return empty(view==='archive'?'لا توجد عقود في الأرشيف':'لا توجد عقود أقساط نشطة حالياً.',view==='archive'?'archive':'file');
  if(S().groupCustomers&&view!=='archive'&&view!=='search'){
    let g=new Map;
    list.forEach(c=>{let k=c.customer||('n:'+customer(c).name);if(!g.has(k))g.set(k,[]);g.get(k).push(c)});
    return [...g.values()].map(customerCard).join('')
  }
  return list.map(c=>contractCard(c)).join('')
}
function homeDueStatus(inst,lateCount){
  if(lateCount>0)return 'is-late';
  if(!inst||!inst.date)return 'is-ok';
  const t=new Date(today()+'T00:00:00'),d=new Date(String(inst.date).slice(0,10)+'T00:00:00'),diff=Math.round((d-t)/864e5);
  return diff<=7?'is-soon':'is-ok';
}
function contractCard(c){
  let u=customer(c),li=lateInfo(c),nx=next(c),st=homeDueStatus(nx,li.n);
  return `<article class="card home-ccard ${st}" onclick="showContract('${c.id}')"><div class="home-ccard-top">${customerAvatar(u,44)}<div class="home-ccard-id"><b class="home-ccard-name">${esc(u.name)}</b><span class="home-ccard-item">${esc(c.item||'')}</span></div>${li.n?`<span class="badge home-late-badge">متأخر ${fmt(li.n)}</span>`:''}</div><div class="home-ccard-rem"><span class="mut small">المتبقي</span><b class="home-ccard-amount">${m(remain(c))}</b></div>${S().compact?'':`<div class="home-ccard-prog">${progress(paid(c)+disc(c),c.total)}<b class="home-ccard-pct">${pct(paid(c)+disc(c),c.total)}%</b></div><div class="home-ccard-next ${st}"><span class="home-ccard-next-lbl">${I('calendar')}<span class="home-ccard-next-stack"><span>القسط القادم</span><b class="home-ccard-next-date">${nx?dateStr(nx.date):'مكتمل'}</b></span></span><span class="home-ccard-next-side">${nx?`<b class="home-ccard-next-amt">${m(irem(nx))}</b>`:''}${li.n?`<button class="btn bad home-ccard-remind" onclick="event.stopPropagation();remindSheet('${c.id}')">تذكير</button>`:''}</span></div>`}</article>`
}
function customerCard(cs){
  let u=customer(cs[0]),rem=sum(cs.map(remain)),li=sum(cs.map(c=>lateInfo(c).n)),lt=sum(cs.map(c=>lateInfo(c).amount)),nx=cs.map(next).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date))[0],st=homeDueStatus(nx,li);
  return `<article class="card home-ccard ${st}"><div class="home-ccard-top" onclick="${u.id?`openCustomer('${u.id}')`:`showContract('${cs[0].id}')`}"><div class="home-ccard-av">${customerAvatar(u,44)}</div><div class="home-ccard-id"><b class="home-ccard-name">${esc(u.name)}</b><span class="home-ccard-item">${fmt(cs.length)} عقد${lt?` • متأخر: ${m(lt)}`:''}</span></div>${li?`<span class="badge home-late-badge">متأخر ${fmt(li)}</span>`:''}</div><div class="home-ccard-rem"><span class="mut small">إجمالي المتبقي</span><b class="home-ccard-amount">${m(rem)}</b></div>${S().compact?'':`<div class="home-ccard-next ${st}"><span class="home-ccard-next-lbl">${I('calendar')}<span class="home-ccard-next-stack"><span>أقرب قسط</span><b class="home-ccard-next-date">${nx?dateStr(nx.date):'—'}</b></span></span>${nx?`<b class="home-ccard-next-amt">${m(irem(nx))}</b>`:''}</div><div class="home-ccard-sublist">${cs.map(c=>`<div class="row between" onclick="event.stopPropagation();showContract('${c.id}')"><span class="small">${esc(c.item||'')}</span><b class="small home-num">${m(remain(c))}</b></div>`).join('')}</div>`}</article>`
}

const CASH_METHOD_ROWS=[['نقدي','نقدية بالصندوق','المبالغ المسجلة نقدًا'],['تحويل كاش','محفظة كاش','التحويلات عبر كاش'],['تحويل انستا','إنستا باي','التحويلات عبر إنستا باي'],['تحويل بنكي','أموال بنكية','التحويلات البنكية']];
function cashMethodBalances(){
  let totals={'نقدي':0,'تحويل كاش':0,'تحويل انستا':0,'تحويل بنكي':0};
  for(const move of (db.cashMoves||[])){
    let method=cashMoveMethod(move),sign=move.type==='out'?-1:move.type==='in'?1:0;
    if(sign)totals[method]=r(totals[method]+sign*N(move.amount))
  }
  return totals
}
function cashBalanceBreakdown(){
  let totals=cashMethodBalances(),total=sum(Object.values(totals));
  openSheet('تفاصيل رصيد الخزينة',`<div class="cash-breakdown-total"><div class="small">إجمالي رصيد الخزينة</div><div class="big">${fmt(total)} ${esc(S().currency)}</div><div class="small">صافي الإيرادات بعد خصم المصروفات</div></div><div class="cash-breakdown-list">${CASH_METHOD_ROWS.map(([key,label,desc])=>`<div class="cash-breakdown-item"><div class="grow"><b>${label}</b><div class="small mut">${desc}</div></div><b class="${totals[key]>=0?'green':'red'}">${fmt(totals[key])} ${esc(S().currency)}</b></div>`).join('')}</div><p class="small mut">كل رصيد يمثل صافي الحركة المسجلة بطريقة الدفع نفسها: الإيرادات ناقص المصروفات. الحركات القديمة التي لا تحتوي على طريقة دفع تُحسب ضمن النقدية حتى لا تُستبعد من إجمالي الخزينة.</p>${btn('فتح دفتر الخزينة','closeSheet();go(\'cash\')','out full')}`)
}

function dashboardExtras(){
  let low=(db.products||[]).filter(x=>N(x.qty??0)<=2),cash=db.cashMoves||[],inc=sum(cash.filter(x=>x.type==='in').map(x=>x.amount)),out=sum(cash.filter(x=>x.type==='out').map(x=>x.amount)),bal=inc-out,traderNet=sum((db.suppliers||[]).map(x=>supplierBalance(x.id))),stockVisible=S().showHomeStock!==false;
  ensureUnitInventoryMigration();
  let stockCost=sum((db.productUnits||[]).filter(isUnitInStock).map(u=>N(u.cost)));
  let lateRows=(db.contracts||[]).flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&islate(i))),lateTotal=sum(lateRows.map(irem));
  let cashDebtTotal=sum((db.customers||[]).map(u=>Math.max(0,ledgerData(u.id)?.balance||0)));
  let a=active(),p=sum(a.map(paid)),rem=sum(a.map(remain)),d=sum(a.map(disc)),ratio=pct(p+d,p+rem+d);
  return `<section class="exec-hero">
    <div class="exec-hero-top" onclick="cashBalanceBreakdown()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cashBalanceBreakdown()}" role="button" tabindex="0" aria-keyshortcuts="Enter Space" aria-label="تفاصيل رصيد الخزينة">
      <div class="exec-hero-copy">
        <span class="exec-hero-eyebrow">رصيد الخزينة المتاح</span>
        <strong class="exec-hero-amount">${bal<0?'−':''}${fmt(Math.abs(bal))} <small>${esc(S().currency)}</small></strong>
        <span class="exec-hero-hint">اضغط لعرض النقدي والتحويلات ${I('chev')}</span>
      </div>
      <span class="exec-hero-badge">${I('wallet')}</span>
    </div>
    <div class="exec-hero-stats">
      <div><span>المدفوع</span><b>${fmt(p)}</b></div>
      <div><span>المتبقي</span><b>${fmt(rem)}</b></div>
      <div><span>العقود النشطة</span><b>${fmt(a.length)}</b></div>
    </div>
    <div class="exec-hero-progress">
      <div class="exec-hero-progress-row"><span>نسبة التحصيل الكلية</span><b>${ratio}%</b></div>
      ${progress(p+d,p+rem+d)}
    </div>
  </section>
  <section class="exec-kpi-grid" aria-label="المؤشرات الرئيسية">
    <button type="button" class="exec-kpi" onclick="go('alerts')">
      <div class="exec-kpi-head">${sym('bell','sm')}<span class="exec-kpi-lbl">متأخرات الأقساط</span></div>
      <b class="exec-kpi-val ${lateTotal>0?'is-red':'is-green'}">${fmt(lateTotal)} <small>${esc(S().currency)}</small></b>
      <span class="exec-kpi-sub">${lateRows.length?fmt(lateRows.length)+' قسط متأخر':'كل الأقساط منتظمة'}</span>
    </button>
    <button type="button" class="exec-kpi" onclick="go('cashDebts')">
      <div class="exec-kpi-head">${sym('money','sm')}<span class="exec-kpi-lbl">مديونيات الكاش</span></div>
      <b class="exec-kpi-val ${cashDebtTotal>0?'is-red':'is-green'}">${fmt(cashDebtTotal)} <small>${esc(S().currency)}</small></b>
      <span class="exec-kpi-sub">حسابات البيع النقدي</span>
    </button>
    <button type="button" class="exec-kpi" onclick="go('suppliers')">
      <div class="exec-kpi-head">${sym('users','sm')}<span class="exec-kpi-lbl">صافي التجار</span></div>
      <b class="exec-kpi-val ${traderNet>0?'is-green':traderNet<0?'is-red':'is-neutral'}">${traderNet<0?'−':traderNet>0?'+':''}${fmt(Math.abs(traderNet))} <small>${esc(S().currency)}</small></b>
      <span class="exec-kpi-sub">${traderNet>0?'مستحق للمعرض':traderNet<0?'مستحق للتجار':'متوازن'}</span>
    </button>
    <button type="button" class="exec-kpi" onclick="stockValuation()">
      <div class="exec-kpi-head">${sym('chart','sm')}<span class="exec-kpi-lbl">تقييم المخزن</span></div>
      <b class="exec-kpi-val is-primary">${fmt(stockCost)} <small>${esc(S().currency)}</small></b>
      <span class="exec-kpi-sub">${stockVisible?fmt(low.length)+' منتج منخفض':'إجمالي التكلفة'}</span>
    </button>
  </section>
  ${stockVisible&&low.length?`<div class="card stock-alert-card exec-alert-strip"><div class="row between"><div class="exec-alert-head">${I('box')}<b class="stock-alert-text">مخزون منخفض (${fmt(low.length)} منتج)</b></div><button class="chip soft small" onclick="go('records','products')">إدارة المنتجات</button></div>${low.slice(0,3).map(x=>`<div class="row between small" style="padding:5px 0;border-top:1px solid var(--line)"><span>${esc(x.name)}</span><b class="stock-alert-text">${fmt(x.qty??0)} وحدة</b></div>`).join('')}${low.length>3?`<div class="small mut" style="padding-top:4px">و${low.length-3} منتجات أخرى</div>`:''}</div>`:''}
  <div class="section exec-section-head"><span>إجراءات سريعة</span></div>
  <section class="exec-actions-dock" aria-label="إجراءات سريعة">
    <button type="button" class="exec-action" onclick="startWizard()"><span class="exec-action-ic">${I('plus')}</span><span>عقد قسط</span></button>
    <button type="button" class="exec-action" onclick="recordForm('customers')"><span class="exec-action-ic">${I('user')}</span><span>إضافة زبون</span></button>
    <button type="button" class="exec-action" onclick="recordForm('products')"><span class="exec-action-ic">${I('box')}</span><span>إضافة مادة</span></button>
    <button type="button" class="exec-action" onclick="productUnitForm()"><span class="exec-action-ic">${I('tag')}</span><span>إضافة وحدة</span></button>
    <button type="button" class="exec-action" onclick="supplierForm()"><span class="exec-action-ic">${I('users')}</span><span>إضافة تاجر</span></button>
    <button type="button" class="exec-action" onclick="installmentCalcSheet()"><span class="exec-action-ic">${I('calc')}</span><span>حاسبة قسط</span></button>
    <button type="button" class="exec-action" onclick="go('stocktake')"><span class="exec-action-ic">${I('camera')}</span><span>جرد وباركود</span></button>
    <button type="button" class="exec-action" onclick="go('paperwork')"><span class="exec-action-ic">${I('file')}</span><span>الأوراق</span></button>
  </section>`
}
function home(){
  let a=active();
  page(header(esc(BRAND),`<button class="header-search" onclick="go('search')" aria-label="بحث"><span class="ic">${I('search')}</span><span>بحث...</span></button>`+ib('archive',"go('archive')",'أرشيف')+ib('bell',"go('alerts')",'التنبيهات'),'',true),`${dashboardExtras()}${a.length?`<div class="row between section exec-section-head"><span>العقود النشطة <em class="count-pill">${fmt(a.length)}</em></span><button class="chip soft small" onclick="sortSheet()">${I('sort')}<span>ترتيب</span></button></div>`:''}<div id="list">${contractCards(a)}</div>`,true,'')
}
function sortSheet(){openSheet('ترتيب العقود',sorts.map((x,i)=>option(x+(i===S().sort?' ✓':''),`S().sort=${i};save();closeAll();render()`,'sort',i===S().sort?'blue':'')).join(''))}
function globalSearchNorm(v){return normalizeArabicSearch(v)}
function globalSearchRows(){
  let q=globalSearchNorm(query);
  if(!q)return `<div class="card small mut center">اكتب اسمًا أو رقم هاتف أو مادة أو وحدة أو مبلغًا أو أي كلمة للبحث في جميع سجلات المعرض.</div>`;
  let rows=[],add=(type,name,detail,raw,action,icon='search',avatar=null,avatarType='customer')=>{if(globalSearchNorm([name,detail,raw].join(' ')).includes(q))rows.push({type,name,detail,action,icon,avatar,avatarType})};
  (db.customers||[]).forEach(x=>add('زبون',x.name,x.phone+' '+x.address+' '+x.notes,searchSafeRecord(x),`openCustomer('${x.id}')`,'users',x,'customer'));
  (db.guarantors||[]).forEach(x=>add('كفيل',x.name,x.phone+' '+x.address+' '+x.notes,searchSafeRecord(x),`go('records','guarantors')`,'shield',x,'guarantors'));
  (db.partners||[]).forEach(x=>add('مساهم',x.name,x.phone+' '+x.address+' '+x.notes,searchSafeRecord(x),`go('records','partners')`,'money',x,'partners'));
  (db.products||[]).forEach(x=>add('مادة',x.name,x.code+' '+x.notes+' '+x.unit,JSON.stringify(x),`go('records','products')`,'box'));
  (db.productUnits||[]).forEach(x=>{
    let p=(db.products||[]).find(z=>String(z.id)===String(x.productId));
    add('وحدة مادة',p?.name||x.productName,x.unitName+' '+x.chassis+' '+x.engine+' '+x.model+' '+x.buyer+' '+x.paper+' '+x.status,JSON.stringify(x),`openUnits('${x.productId||''}')`,'box')
  });
  (db.suppliers||[]).forEach(x=>add('تاجر / مورد',x.name,x.phone+' '+x.address+' '+x.notes,searchSafeRecord(x),`supplierDetail('${x.id}')`,'truck',x,'supplier'));
  (db.employees||[]).forEach(x=>add('موظف / عامل',x.name,x.phone+' '+x.address+' '+x.jobTasks+' '+x.notes,searchSafeRecord(x),`employeeDetail('${x.id}')`,'users',x,'employees'));
  (db.contracts||[]).forEach(x=>{
    let u=customer(x),g=guar(x);
    add('عقد / زبون',u.name,x.item+' '+u.phone+' '+u.address+' '+(g?.name||'')+' '+(g?.phone||''),searchSafeRecord(x),`showContract('${x.id}')`,'file',u,'customer')
  });
  (db.purchases||[]).forEach(x=>{
    let t=(db.suppliers||[]).find(z=>String(z.id)===String(x.supplier));
    add('شراء تاجر',t?.name||x.supplier,x.productName+' '+x.notes+' '+x.date+' '+x.total,JSON.stringify(x),`supplierDetail('${x.supplier}')`,'truck',t,'supplier')
  });
  (db.supplierPayments||[]).forEach(x=>{
    let t=(db.suppliers||[]).find(z=>String(z.id)===String(supplierPaymentSupplierId(x)));
    add('حركة تاجر',t?.name||x.supplier,x.notes+' '+x.date+' '+x.amount,JSON.stringify(x),`supplierDetail('${supplierPaymentSupplierId(x)}')`,'money',t,'supplier')
  });
  (db.employeeTransactions||[]).forEach(x=>{
    let e=(db.employees||[]).find(z=>String(z.id)===String(x.employeeId||x.employee));
    add('حركة موظف',e?.name||x.employee,x.notes+' '+x.date+' '+x.amount,JSON.stringify(x),`employeeDetail('${e?.id||x.employeeId||x.employee}')`,'money',e,'employees')
  });
  (db.stockMoves||[]).forEach(x=>add('حركة مخزون',x.productName,x.unitName+' '+x.note+' '+x.date+' '+x.qty,JSON.stringify(x),`stockHistory('${x.product||''}')`,'box'));
  (db.trustReceipts||[]).forEach(x=>add('إيصال أمانة / شيك',x.customerName,(x.guarantorName||'')+' '+x.serial+' '+x.type+' '+x.status+' '+x.date+' '+x.amount+' '+x.notes,searchSafeRecord(x),`go('trustReceipts')`,'shield'));
  (db.tradeIns||[]).forEach(x=>add('عملية استبدال',x.customerName,[x.newUnitLabel,x.oldModel,x.oldChassis,x.oldEngine,x.date,x.diff,x.notes].join(' '),searchSafeRecord(x),`go('tradeIns')`,'swap'));
  (db.cashMoves||[]).forEach(x=>add('حركة خزينة',x.title,[x.notes,x.date,x.method,x.category,x.amount,cashSourceLabel(x)].join(' '),searchSafeRecord(x),`go('cash')`,'money'));
  (db.supplierSales||[]).forEach(x=>{let t=(db.suppliers||[]).find(z=>String(z.id)===String(supplierPaymentSupplierId(x)));add('بيع إلى تاجر',t?.name||x.supplier,[x.productName,x.unitName,x.notes,x.date,x.total,x.received].join(' '),searchSafeRecord(x),`supplierDetail('${supplierPaymentSupplierId(x)}')`,'truck',t,'supplier')});
  (db.creditSales||[]).forEach(x=>{let u=(db.customers||[]).find(z=>String(z.id)===String(x.customerId||x.customer));add('بيع آجل',u?.name||x.customerName,[x.productName,x.item,x.notes,x.date,x.total,x.paid,x.remaining].join(' '),searchSafeRecord(x),u?.id?`openCustomer('${u.id}')`:`go('cashDebts')`,'money',u,'customer')});
  (db.creditPayments||[]).forEach(x=>{let u=(db.customers||[]).find(z=>String(z.id)===String(x.customerId||x.customer));add('تحصيل بيع آجل',u?.name||x.customerName,[x.notes,x.date,x.amount,x.method].join(' '),searchSafeRecord(x),u?.id?`openCustomer('${u.id}')`:`go('cashDebts')`,'money',u,'customer')});
  (db.creditDiscounts||[]).forEach(x=>{let u=(db.customers||[]).find(z=>String(z.id)===String(x.customerId||x.customer));add('خصم مبيعات آجل',u?.name||x.customerName,[x.notes,x.date,x.amount,x.reason].join(' '),searchSafeRecord(x),u?.id?`openCustomer('${u.id}')`:`go('cashDebts')`,'tag',u,'customer')});
  (db.supplierReturns||[]).forEach(x=>{let t=(db.suppliers||[]).find(z=>String(z.id)===String(x.supplier));add('رصيد بيع تاريخي للتاجر',t?.name||x.supplier,[x.product,x.notes,x.date,x.amount].join(' '),searchSafeRecord(x),`supplierDetail('${x.supplier||''}')`,'truck',t,'supplier')});
  (db.supplierDiscounts||[]).forEach(x=>{let t=(db.suppliers||[]).find(z=>String(z.id)===String(x.supplier||x.supplierId));add('خصم حساب تاجر',t?.name||x.supplier,[x.notes,x.date,x.amount,x.direction].join(' '),searchSafeRecord(x),`supplierDetail('${x.supplier||x.supplierId||''}')`,'tag',t,'supplier')});
  const avatarFor=x=>!x.avatar? sym(x.icon):x.avatarType==='supplier'?supplierAvatar(x.avatar,44):x.avatarType==='customer'?customerAvatar(x.avatar,44):personAvatar(x.avatar,x.avatarType,44);
  return rows.slice(0,250).map(x=>`<div class="card row" style="cursor:pointer" onclick="${x.action}">${avatarFor(x)}<div class="grow"><b>${esc(x.name||'بدون اسم')}</b><div class="small mut">${esc(x.type)} • ${esc(x.detail||'')}</div></div>${I('chev').replace('<svg','<svg width="18" height="18" stroke="currentColor" fill="none"')}</div>`).join('')||empty('لا توجد نتائج مطابقة في جميع سجلات المعرض','search','جرّب اسمًا أو رقمًا أو كلمة أخرى.')
}
function listForView(){
  if(view==='home')return contractCards(active());
  if(view==='archive')return contractCards(archived());
  if(view==='search')return globalSearchRows();
  if(view==='records')return recordsHTML(sub);
  if(view==='logs')return logsHTML();
  return ''
}
function render(){if(isAppLocked())return;switch(view){case'home':return home();case'archive':case'search':return page(header(view==='archive'?'أرشيف العقود':'البحث الشامل','',"go('home')"),searchbox('بحث شامل في الزبائن والكفلاء والتجار والعمال والمواد والوحدات والعقود والحركات...')+`<div class="small mut" style="margin:8px 2px">بحث شامل في جميع سجلات المعرض</div><div id="list">${listForView()}</div>`);case'manage':return manage();case'records':return records();case'trash':return trashPage();case'wizard':return wizard();case'detail':return detail();case'partnerDetail':return partnerDetail();case'reports':return reports();case'moneyAudit':return moneyAuditPage();case'logs':return logsPage();case'report':return reportPage();case'settings':return settings();case'printSettings':return printSettings();case'shareSettings':return shareSettings();case'alerts':return alerts();case'preview':return previewPage();case'customer':return customerPage();case'cash':return cashPage();case'suppliers':return suppliersPage();case'employees':return employeesPage();case'payroll':return payrollPage();case'employeeDetail':return employeeDetail(sub);case'cashDebts':return cashDebtsPage();case'units':return productUnitsPage();case'stockValuation':return stockValuationPage();case'stockHistory':return stockHistoryPage();case'stocktake':return stocktakePage();case'paperwork':return paperworkPage();case'trustReceipts':return trustReceiptsPage();case'tradeIns':return tradeInsPage();}}
const types={products:{name:'المواد',single:'مادة',icon:'box',desc:'دليل المنتجات والأسعار',color:'#047857'},customers:{name:'الزبائن',single:'زبون',icon:'users',desc:'سجلات الزبائن والحسابات',color:'#065F46'},partners:{name:'المساهمون',single:'مساهم',icon:'money',desc:'رؤوس الأموال والمستثمرون',color:'#C59B27'},guarantors:{name:'الكفلاء',single:'كفيل',icon:'shield',desc:'الضامنون والكفالات',color:'#0D9488'},contracts:{name:'العقود',single:'عقد',icon:'file'}};
function manage(){
  ensureUnitInventoryMigration();
  const suppliers=db.suppliers||[];
  const employees=db.employees||[];
  const customers=db.customers||[];
  const cashMoves=db.cashMoves||[];
  const productUnits=db.productUnits||[];
  const stockMoves=db.stockMoves||[];
  const traderNet=sum(suppliers.map(x=>supplierBalance(x.id)));
  const employeeNet=sum(employees.map(x=>employeeSummary(x.id).balance));
  const cashDebtCount=customers.filter(u=>(ledgerData(u.id)?.balance||0)>0).length;
  const cashDebt=sum(customers.map(u=>Math.max(0,ledgerData(u.id)?.balance||0)));
  const cashNet=sum(cashMoves.map(x=>x.type==='in'?x.amount:-x.amount));
  const inStockUnits=productUnits.filter(isUnitInStock);
  const stockValue=productUnits.filter(u=>u.status!=='sold'&&u.stockCounted!==false).reduce((t,u)=>t+N(u.cost),0);
  const pendingPapers=productUnits.filter(u=>u.status==='sold'&&!u.paperDeliveredDate).length;
  const recordCount=sum(Object.keys(types).filter(k=>k!=='contracts').map(k=>(db[k]||[]).length));
  const stateClass=n=>n>0?'is-positive':n<0?'is-negative':'is-zero';
  const amount=(n,withCurrency=true)=>`${n<0?'-':n>0?'+':''}${fmt(Math.abs(n))}${withCurrency?' '+esc(S().currency):''}`;
  const actionCard=(icon,title,desc,meta,action,accent='navy',badge='')=>
    `<button type="button" class="manage-action-card manage-unified-card accent-${accent}" onclick="${action}">
      <div class="manage-card-top">
        <span class="manage-action-icon">${I(icon)}</span>
        ${badge!==''?`<span class="manage-record-count manage-card-badge">${esc(String(badge))}</span>`:''}
      </div>
      <span class="manage-action-copy"><b>${title}</b><small>${desc}</small>${meta?`<em>${meta}</em>`:''}</span>
    </button>`;
  const recordCards=Object.entries(types).filter(([k])=>k!=='contracts').map(([k,t])=>
    `<button type="button" class="manage-record-card" style="--manage-accent:${t.color}" onclick="go('records','${k}')">
      <div class="manage-card-top">
        <span class="manage-record-icon">${I(t.icon)}</span>
        <span class="manage-record-count manage-card-badge">${fmt((db[k]||[]).length)}</span>
      </div>
      <b>${esc(t.name)}</b><small>${esc(t.desc)}</small><span class="manage-record-link">فتح القسم ${I('chev')}</span>
    </button>`).join('');
  const body=`
    <section class="manage-hero">
      <div class="manage-hero-heading"><span class="manage-hero-mark">${I('grid')}</span><div><small>معرض الناجح</small><h2>لوحة الإدارة</h2><p>إدارة منظمة لجميع حسابات وسجلات المعرض</p></div></div>
      <div class="manage-hero-stats">
        <div><small>إجمالي السجلات</small><b>${fmt(recordCount)}</b></div>
        <div><small>التجار</small><b>${fmt(suppliers.length)}</b></div>
        <div><small>الموظفون</small><b>${fmt(employees.length)}</b></div>
      </div>
    </section>

    <div class="manage-section-heading"><span><i></i>الحسابات والإدارة اليومية</span><small>الوصول السريع</small></div>
    <div class="manage-action-grid">
      ${actionCard('truck','حسابات التجار','شراء وبيع ودفعات',`الصافي: <b class="${stateClass(traderNet)}">${amount(traderNet)}</b>`,"go('suppliers')",'gold',fmt(suppliers.length))}
      ${actionCard('users','إدارة الموظفين','بيانات وكشوف حساب',`الصافي: <b class="${stateClass(employeeNet)}">${amount(employeeNet)}</b>`,"go('employees')",'green',fmt(employees.length))}
      ${actionCard('users','مديونيات الكاش','مبالغ العملاء المتبقية',`المتبقي: <b class="${cashDebt>0?'is-negative':'is-positive'}">${fmt(cashDebt)} ${esc(S().currency)}</b>`,"go('cashDebts')",'red',fmt(cashDebtCount))}
      ${actionCard('money','حركة الخزينة','الإيرادات والمصروفات والرصيد',`الرصيد: <b class="${stateClass(cashNet)}">${amount(cashNet)}</b>`,"go('cash')",'navy',fmt(cashMoves.length))}
    </div>

    <div class="manage-section-heading"><span><i></i>السجلات الأساسية</span><small>${fmt(Object.entries(types).filter(([k])=>k!=='contracts').length)} أقسام</small></div>
    <div class="manage-record-grid">${recordCards}</div>

    <div class="manage-section-heading"><span><i></i>المخزون والمتابعة</span><small>حركة وقيمة المخزون</small></div>
    <div class="manage-action-grid">
      ${actionCard('chart','تقييم المخزون','تكلفة الوحدات المتاحة',`القيمة: <b class="is-info">${fmt(stockValue)} ${esc(S().currency)}</b>`,'stockValuation()','gold',fmt(inStockUnits.length))}
      ${actionCard('history','حركات المخزون','سجل حركة الوحدات',`<b class="is-info">حركات مسجلة</b>`,'stockHistory()','blue',fmt(stockMoves.length))}
    </div>

    <div class="manage-section-heading"><span><i></i>أدوات ذكية ومُطوَّرة</span><small>أدوات مساعدة</small></div>
    <div class="manage-action-grid">
      ${actionCard('camera','الجرد والباركود','مسح الشاسيه والموتور',`<b class="is-info">المتاح المسجل</b>`,"go('stocktake')",'blue',fmt(inStockUnits.length))}
      ${actionCard('file','الجوابات والأوراق','تتبع تسليم الأوراق',`<b class="is-info">غير مسلّم</b>`,"go('paperwork')",'gold',fmt(pendingPapers))}
      ${actionCard('chart','الأرباح والخسائر','صافي الربح والمقارنة',`<b class="is-info">تحليل الفترة الحالية</b>`,"openPnlReport()",'green')}
      ${actionCard('calc','حاسبة التقسيط','احسب وأرسل عرضاً',`<b class="is-info">تحويل مباشر لعقد</b>`,"installmentCalcSheet()",'navy')}
      ${actionCard('shield','إيصالات الأمانة','الكمبيالات والشيكات',`<b class="is-info">محفوظ بالمعرض</b>`,"go('trustReceipts')",'gold',fmt((db.trustReceipts||[]).filter(x=>(x.status||'kept')==='kept').length))}
      ${actionCard('swap','الاستبدال (بدل)','بدل القديم بالجديد',`<b class="is-info">عمليات مسجلة</b>`,"go('tradeIns')",'green',fmt((db.tradeIns||[]).length))}
    </div>
    <div class="manage-section-heading"><span><i></i>أدوات النظام</span><small>إدارة البيانات</small></div>
    <button type="button" class="manage-trash-card" onclick="trashMenu()"><span>${I('trash')}</span><span><b>سلة المحذوفات</b><small>استعراض السجلات المحذوفة أو استرجاعها</small></span><strong>فتح السلة</strong>${I('chev')}</button>
  `;
  page(`<header class="manage-centered-header"><h1>لوحة الإدارة</h1></header>`,`<div class="manage-dashboard">${body}</div>`,true);
}

/* === Swipe Navigation between 4 main tabs === */
(function(){
  const MAIN_TABS=['home','reports','manage','settings'];
  let sx=0,sy=0,st=0,tracking=false;
  const isScrollableX=el=>{
    while(el&&el!==document.body){
      if(el.matches&&el.matches('input,textarea,select,[data-no-swipe]'))return true;
      const cs=typeof getComputedStyle==='function'?getComputedStyle(el):null;
      if(cs&&(cs.overflowX==='auto'||cs.overflowX==='scroll')&&el.scrollWidth>el.clientWidth+4)return true;
      el=el.parentElement;
    }
    return false;
  };
  if(typeof document==='undefined')return;
  const navigationBlocked=()=>{
    if(typeof appIsLocked!=='undefined'&&appIsLocked)return true;
    if(document.querySelector('#nageh-select-picker:not([hidden])'))return true;
    if(document.querySelector('.pickbg'))return true;
    return false;
  };
  document.addEventListener('touchstart',e=>{
    tracking=false;
    if(navigationBlocked()||!MAIN_TABS.includes(view))return;
    if(typeof modalStack!=='undefined'&&modalStack.length)return;
    if(!e.touches||e.touches.length!==1)return;
    if(isScrollableX(e.target))return;
    sx=e.touches[0].clientX;
    sy=e.touches[0].clientY;
    st=Date.now();
    tracking=true;
  },{passive:true});
  document.addEventListener('touchcancel',()=>{tracking=false},{passive:true});
  document.addEventListener('touchend',e=>{
    if(!tracking)return;
    tracking=false;
    if(navigationBlocked()||!MAIN_TABS.includes(view))return;
    if(typeof modalStack!=='undefined'&&modalStack.length)return;
    if(!e.changedTouches||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-sx;
    const dy=e.changedTouches[0].clientY-sy;
    const dt=Date.now()-st;
    if(dt>700||Math.abs(dx)<75||Math.abs(dx)<Math.abs(dy)*1.6)return;
    const idx=MAIN_TABS.indexOf(view);
    // RTL: swipe right (dx > 0) -> next tab on the left; swipe left (dx < 0) -> previous tab on the right
    const nextIdx=dx>0?idx+1:idx-1;
    if(nextIdx>=0&&nextIdx<MAIN_TABS.length){
      go(MAIN_TABS[nextIdx]);
    }
  },{passive:true});
})();

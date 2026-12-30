function employeeTransactionsFor(id){return (db.employeeTransactions||[]).filter(x=>String(x.employeeId)===String(id))}
function employeeMoveLabel(type){
  if(type==='paid')return 'مبلغ صُرف للموظف';
  if(type==='returned')return 'مبلغ مرتجع للخزينة';
  if(type==='salary_due')return 'راتب مرتجع (مستحق للموظف)';
  if(type==='salary_paid')return 'صرف راتب';
  return 'حركة مالية';
}
function employeeSummary(id){
  let a=employeeTransactionsFor(id);
  let paid=sum(a.filter(x=>x.type==='paid').map(x=>x.amount));
  let returned=sum(a.filter(x=>x.type==='returned').map(x=>x.amount));
  let salaryDue=sum(a.filter(x=>x.type==='salary_due').map(x=>x.amount));
  let salaryPaid=sum(a.filter(x=>x.type==='salary_paid').map(x=>x.amount));
  return {moves:a,paid,returned,balance:r(paid-returned),salaryDue,salaryPaid,salaryBalance:r(salaryDue-salaryPaid)}
}
function employeesPage(){
  employeeProfileMenuOpen=false;
  let a=(db.employees||[]).filter(x=>[x.name,x.phone,x.address,x.jobTasks].join(' ').toLowerCase().includes(String(query||'').toLowerCase()));
  let paid=sum(a.map(x=>employeeSummary(x.id).paid)),returned=sum(a.map(x=>employeeSummary(x.id).returned)),net=r(paid-returned);
  let salDueTotal=sum(a.map(x=>Math.max(0,employeeSummary(x.id).salaryBalance)));
  let summary=`<section class="employee-list-summary"><div class="employee-list-summary-heading"><span>${I('users')}</span><div><b>ملخص حسابات الموظفين</b><small>متابعة المبالغ المصروفة والمرتجعة والرواتب المستحقة</small></div></div><div class="employee-list-summary-grid"><div><small>عدد الموظفين</small><b class="num-ltr">${fmt(a.length)}</b></div><div><small>إجمالي المصروف</small><b class="red num-ltr">${fmt(paid)} ${esc(S().currency)}</b></div><div><small>إجمالي المرتجع</small><b class="green num-ltr">${fmt(returned)} ${esc(S().currency)}</b></div></div><div class="employee-list-net ${net>0?'is-negative':net<0?'is-positive':'is-zero'}"><small>صافي المبالغ لدى الموظفين</small><strong class="num-ltr">${net<0?'−':''}${fmt(Math.abs(net))} ${esc(S().currency)}</strong><b>${net>0?'مبالغ ما زالت لدى الموظفين':net<0?'المبالغ المرتجعة أكبر من المصروف':'حسابات الموظفين متوازنة'}</b></div>${salDueTotal>0?`<div class="small" style="margin-top:8px;text-align:center">رواتب مرتجعة مستحقة للموظفين: <b class="orange num-ltr">${fmt(salDueTotal)} ${esc(S().currency)}</b></div>`:''}</section>`;
  let cards=a.map(x=>{
    let z=employeeSummary(x.id),b=z.balance,st=b>0?'is-negative':b<0?'is-positive':'is-zero',balCls=b>0?'red':b<0?'green':'',balLbl=b>0?'لدى الموظف':b<0?'رصيد مرتجع':'متوازن',hasPhone=String(x.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0,safePhone=String(x.phone||'').replace(/'/g,"\'");
    let salBadge=N(x.salary)>0?` • راتب: ${fmt(N(x.salary))}`:'';
    let salDueLine=z.salaryBalance>0?`<div class="small" style="margin-top:6px;padding:4px 8px;border-radius:8px;background:var(--warn-bg,rgba(245,158,11,.12));color:var(--warn-ink,#b45309)">راتب مستحق (مرتجع): <b class="num-ltr">${fmt(z.salaryBalance)} ${esc(S().currency)}</b></div>`:'';
    return `<article class="employee-list-card card ${st}" onclick="go('employeeDetail','${esc(x.id)}')"><div class="employee-list-top"><div class="employee-list-person">${personAvatar(x,'employees',54)}<div class="employee-list-person-copy"><b>${esc(x.name||'موظف بدون اسم')}</b><small>${esc(x.jobTasks||'بدون مهام مسجلة')}${salBadge}</small><small class="ltr num-ltr">${esc(x.phone||'بدون هاتف')}</small></div></div>${hasPhone?`<div class="employee-card-contacts"><button type="button" class="merchant-circle-btn is-call is-card-lg" onclick="event.stopPropagation();dialNumber('${safePhone}')" aria-label="اتصال بالموظف" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-card-lg" onclick="event.stopPropagation();whatsappEmployee('${esc(x.id)}')" aria-label="واتساب الموظف" title="واتساب">${I('wa')}</button></div>`:''}</div>${salDueLine}<div class="employee-list-metrics is-4"><div><small>استلم</small><b class="red num-ltr">${fmt(z.paid)}</b></div><div><small>أعاد للخزينة</small><b class="green num-ltr">${fmt(z.returned)}</b></div><div><small>${balLbl}</small><b class="${balCls} num-ltr">${b<0?'−':''}${fmt(Math.abs(b))}</b></div><div><small>عدد الحركات</small><b class="num-ltr">${fmt(z.moves.length)}</b></div></div><div class="employee-list-actions pill-action-grid-2"><button class="pill-action-btn is-pay" onclick="event.stopPropagation();employeeMoveForm('${esc(x.id)}','paid')">${I('plus')}<span>صرف مبلغ</span></button><button class="pill-action-btn is-return" onclick="event.stopPropagation();employeeMoveForm('${esc(x.id)}','returned')">${I('returnArrow')}<span>تسجيل مرتجع</span></button></div></article>`
  }).join('');
  page(header('إدارة الموظفين',ib('plus','employeeForm()','إضافة موظف'),"go('manage')"),`${summary}<input class="search" value="${esc(query)}" placeholder="ابحث باسم الموظف أو الهاتف أو الوظيفة" oninput="query=this.value;render()"><div class="section employee-section-title">الموظفون (${fmt(a.length)})</div>${cards||empty('لا يوجد موظفون مطابقون للبحث','users','أضف موظفي المعرض لتسجيل المبالغ المصروفة والمرتجعة والرواتب لكل موظف.')}`,true)
}
function employeeForm(id){
  let x=id?get('employees',id):null;
  if(id&&!x)return toast('الموظف غير موجود',true);
  recEntityPhotoType='employees';
  recEntityPhotoData=x?.employeePhotoData||'';
  openSheet(id?'تعديل بيانات الموظف':'إضافة موظف جديد',`${field('emName','اسم الموظف',x?.name||'','text','اسم الموظف')}${personPhotoEditor('employees')}${field('emPhone','رقم الهاتف',x?.phone||'','tel','رقم الهاتف')}${field('emSalary','الراتب الشهري',x?.salary??'','number','الراتب')}${field('emNationalId','الرقم القومي (14 رقمًا)',x?.nationalId||x?.nationalID||x?.national_id||x?.identityNumber||x?.idNumber||x?.account||'','tel','الرقم القومي',false,'inputmode="numeric" oninput="digitsOnly(this)"')}${field('emAddress','عنوان الموظف',x?.address||'','text','العنوان')}${field('emTasks','مهام الوظيفة',x?.jobTasks||'','textarea','مهام ومسؤوليات الوظيفة')}${btn('حفظ بيانات الموظف',`saveEmployee('${id||''}')`,'full')}`)
}
function saveEmployee(id){
  let name=V('emName').trim(),nationalId=duplicateDigits(V('emNationalId')),salary=r(Math.max(0,N(V('emSalary'))));
  if(!name)return toast('أدخل اسم الموظف',true);
  if(nationalId&&nationalId.length!==14)return toast('الرقم القومي يجب أن يكون 14 رقمًا بالضبط',true);
  db.employees=db.employees||[];
  let i=db.employees.findIndex(x=>String(x.id)===String(id)),old=i>=0?structuredClone(db.employees[i]):null,x={...(old||{}),id:id||uid(),name,phone:V('emPhone').trim(),salary,nationalId,address:V('emAddress').trim(),jobTasks:V('emTasks').trim(),employeePhotoData:recEntityPhotoData||'',updatedAt:new Date().toISOString()};
  let duplicates=findPersonDuplicates('employees',x,id);
  if(duplicates.length)return showPersonDuplicateWarning('employees',duplicates);
  if(i>=0)db.employees[i]=x;else db.employees.unshift(x);
  if(!save()){if(i>=0)db.employees[i]=old;else db.employees=db.employees.filter(z=>z.id!==x.id);return}
  log(id?'تعديل بيانات موظف':'إضافة موظف',name,0,'الموظفون');
  closeAll();
  if(id)go('employeeDetail',id);else go('employees');
  toast('تم حفظ بيانات الموظف')
}
let employeeMoveType='paid',employeeMoveLockedType=null;
function employeeMoveForm(employeeId,type='paid',moveId=''){
  let e=get('employees',employeeId),x=moveId?(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId)):null;
  if(!e)return toast('الموظف غير موجود',true);
  if(moveId&&!x)return toast('الحركة غير موجودة',true);
  employeeMoveType=x?.type||type;
  employeeMoveLockedType=moveId?null:type;
  let z=employeeSummary(employeeId);
  let empSalaryNum=Number(e.salary||0); let defaultAmt=x?.amount??(employeeMoveType==='salary_due'?(empSalaryNum||''):employeeMoveType==='salary_paid'?(z.salaryBalance>0?z.salaryBalance:(empSalaryNum||'')):'');
  let typeSwitch=x?`<div class="chips"><button type="button" class="chip ${employeeMoveType==='paid'?'on':''}" id="emTypePaid" onclick="setEmployeeMoveType('paid')">صرف مبلغ</button><button type="button" class="chip ${employeeMoveType==='returned'?'on':''}" id="emTypeReturned" onclick="setEmployeeMoveType('returned')">مرتجع للخزينة</button><button type="button" class="chip ${employeeMoveType==='salary_due'?'on':''}" id="emTypeSalaryDue" onclick="setEmployeeMoveType('salary_due')">راتب مرتجع</button><button type="button" class="chip ${employeeMoveType==='salary_paid'?'on':''}" id="emTypeSalaryPaid" onclick="setEmployeeMoveType('salary_paid')">صرف راتب</button></div>`:'';
  let hint=employeeMoveType==='salary_due'
    ?'يُسجل كراتب مستحق (مرتجع) للموظف ولا يُضاف للخزينة.'
    :employeeMoveType==='salary_paid'
      ?'يُخصم من الخزينة ويُسجل كصرف راتب في ملف الموظف دون أن يُسجل عليه صرف مبلغ أو مديونية.'
      :'الصرف يخفض الخزينة، والمرتجع يضيف المبلغ للخزينة.';
  let title=x?'تعديل حركة مالية للموظف':employeeMoveType==='paid'?'صرف مبلغ للموظف':employeeMoveType==='returned'?'تسجيل مبلغ مرتجع من الموظف':employeeMoveType==='salary_due'?'تسجيل راتب مرتجع للموظف':'صرف راتب للموظف';
  let methodBlock=employeeMoveType==='salary_due'?'':paymentMethodField('emMoveMethod',x?.method||'نقدي');
  let defaultNotes=x?.notes||(employeeMoveType==='salary_due'?'راتب لم يُستلم (مستحق للموظف)':employeeMoveType==='salary_paid'?'صرف راتب للموظف':'');
  openSheet(title,`<input type="hidden" id="emMoveId" value="${esc(moveId)}"><div class="tile"><div class="row" style="gap:10px">${personAvatar(e,'employees',48)}<div><b>${esc(e.name)}</b>${empSalaryNum>0?`<div class="small mut">الراتب الشهري: <b class="num-ltr">${m(empSalaryNum)}</b></div>`:''}</div></div><div class="small mut" style="margin-top:6px">صافي المبالغ لدى الموظف: <b class="${z.balance>0?'red':z.balance<0?'green':'blue'}">${m(z.balance)}</b> • رواتب مستحقة: <b class="${z.salaryBalance>0?'orange':'blue'}">${m(z.salaryBalance)}</b></div><div class="small mut">${hint}</div></div>${typeSwitch}${field('emMoveAmount','المبلغ',defaultAmt,'number','المبلغ')}${field('emMoveDate','',x?.date||today(),'date','التاريخ')}<div id="emMethodWrap">${methodBlock}</div>${field('emMoveNotes','السبب / ملاحظات',defaultNotes,'textarea','ملحوظة')}${btn(x?'حفظ التعديل':'حفظ الحركة',`saveEmployeeMove('${employeeId}')`,'full')}`)
}
function setEmployeeMoveType(type){
  employeeMoveType=type;
  document.getElementById('emTypePaid')?.classList.toggle('on',type==='paid');
  document.getElementById('emTypeReturned')?.classList.toggle('on',type==='returned');
  document.getElementById('emTypeSalaryDue')?.classList.toggle('on',type==='salary_due');
  document.getElementById('emTypeSalaryPaid')?.classList.toggle('on',type==='salary_paid');
  let mw=document.getElementById('emMethodWrap');
  if(mw)mw.style.display=type==='salary_due'?'none':'';
}
function saveEmployeeMove(employeeId){
  let e=get('employees',employeeId),id=V('emMoveId'),x=id?(db.employeeTransactions||[]).find(z=>String(z.id)===String(id)):null,amount=r(N(V('emMoveAmount'))),date=V('emMoveDate'),method=normalizePaymentMethod(V('emMoveMethod')||'نقدي'),notes=V('emMoveNotes').trim(),movementType=employeeMoveLockedType||employeeMoveType;
  if(!e)return toast('الموظف غير موجود',true);
  if(id&&!x)return toast('الحركة غير موجودة',true);
  if(amount<=0||!date)return toast('أدخل مبلغاً وتاريخاً صحيحين',true);
  db.employeeTransactions=db.employeeTransactions||[];
  db.cashMoves=db.cashMoves||[];
  let old=x?structuredClone(x):null,oldMoves=db.cashMoves.filter(z=>z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(id)).map(z=>structuredClone(z)),tx=x||{id:uid(),employeeId,created:new Date().toISOString()};
  Object.assign(tx,{employeeId,type:movementType,amount,date,method:movementType==='salary_due'?'':method,notes,updatedAt:new Date().toISOString()});
  if(!x)db.employeeTransactions.unshift(tx);
  db.cashMoves=db.cashMoves.filter(z=>!(z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(tx.id)));
  if(movementType!=='salary_due'){
    let cashType=(movementType==='paid'||movementType==='salary_paid')?'out':'in';
    let cashTitle=movementType==='paid'
      ?'مبلغ مصروف للموظف — '+e.name
      :movementType==='salary_paid'
        ?'صرف راتب للموظف — '+e.name
        :'مبلغ مرتجع من الموظف — '+e.name;
    let cashCat=movementType==='salary_paid'?'رواتب':'عام';
    db.cashMoves.unshift({id:oldMoves[0]?.id||uid(),type:cashType,title:cashTitle,category:cashCat,amount,date,method,notes,sourceType:'employeeTransaction',sourceId:tx.id,created:oldMoves[0]?.created||tx.created});
  }
  if(!save()){
    if(old)Object.assign(tx,old);else db.employeeTransactions=db.employeeTransactions.filter(z=>String(z.id)!==String(tx.id));
    db.cashMoves=db.cashMoves.filter(z=>!(z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(tx.id)));
    db.cashMoves.push(...oldMoves);
    return
  }
  let logTitle=old?'تعديل حركة مالية لموظف':movementType==='paid'?'صرف مبلغ لموظف':movementType==='salary_due'?'تسجيل راتب مرتجع لموظف':movementType==='salary_paid'?'صرف راتب لموظف':'استرجاع مبلغ من موظف';
  log(logTitle,e.name,amount,'الموظفون');
  closeAll();
  go('employeeDetail',employeeId);
  toast(movementType==='salary_due'?'تم تسجيل راتب مرتجع للموظف دون إضافة للخزينة':movementType==='salary_paid'?'تم صرف الراتب وخصمه من الخزينة دون تسجيل مديونية على الموظف':old?'تم تعديل الحركة وتحديث الخزينة':'تم تسجيل الحركة وتحديث الخزينة')
}
function deleteEmployeeMove(moveId){
  let x=(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId));
  if(!x)return toast('الحركة غير موجودة',true);
  let msg=x.type==='salary_due'
    ?'حذف حركة الراتب المرتجع من ملف الموظف؟ (لا يوجد لها أثر على الخزينة)'
    :'حذف هذه الحركة من حساب الموظف والخزينة؟ سيتم عكس أثرها على رصيد الخزينة.';
  confirmBox(msg,`confirmDeleteEmployeeMove('${String(moveId).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}')`)
}
function confirmDeleteEmployeeMove(moveId){
  let x=(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId));
  if(!x)return toast('الحركة غير موجودة',true);
  let oldTx=db.employeeTransactions.slice(),oldCash=db.cashMoves.slice();
  db.employeeTransactions=db.employeeTransactions.filter(z=>String(z.id)!==String(moveId));
  db.cashMoves=db.cashMoves.filter(z=>!(z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(moveId)));
  if(!save()){db.employeeTransactions=oldTx;db.cashMoves=oldCash;return}
  log('حذف حركة مالية لموظف',get('employees',x.employeeId)?.name||'',x.amount,'الموظفون');
  closeAll();
  go('employeeDetail',x.employeeId);
  toast(x.type==='salary_due'?'تم حذف حركة الراتب المرتجع':'تم حذف الحركة وعكس أثرها على الخزينة')
}
function whatsappEmployee(id){
  let e=get('employees',id);
  if(!e)return;
  let raw=String(e.phone||'').trim();
  if(!raw)return toast('لا يوجد رقم هاتف مسجل لهذا الموظف',true);
  let phone=normalizeMerchantWhatsAppPhone(raw);
  if(!phone)return toast('رقم هاتف الموظف غير صالح',true);
  openWa(phone,'');
}
function employeeDetail(id){
  let e=get('employees',id);
  if(!e)return go('employees');
  let z=employeeSummary(id),rows=[...z.moves].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.created||'').localeCompare(String(a.created||''))),bal=z.balance;
  let st=bal>0?'is-negative':bal<0?'is-positive':'is-zero';
  let balanceLabel=bal>0?'مبالغ مستلمة ما زالت لدى الموظف':bal<0?'المبالغ المرتجعة أكبر من المصروف':'الحساب متوازن';
  let hasPhone=String(e.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0;
  let safePhone=String(e.phone||'').replace(/'/g,"\'");
  let contactStack=hasPhone?`<div class="employee-hero-contacts">${`<button type="button" class="merchant-circle-btn is-call is-hero-lg" onclick="dialNumber('${safePhone}')" aria-label="اتصال بالموظف" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-hero-lg" onclick="whatsappEmployee('${esc(id)}')" aria-label="واتساب الموظف" title="واتساب">${I('wa')}</button>`}</div>`:'';
  let empMenu=`<div class="supplier-profile-menu-wrap employee-profile-menu-wrap"><button class="ic" type="button" onclick="toggleEmployeeProfileMenu(event,'${esc(id)}')" title="خيارات الموظف" aria-label="خيارات الموظف">${I('more')}</button>${employeeProfileMenuOpen?`<div class="supplier-profile-dropdown" role="menu"><button type="button" role="menuitem" onclick="employeeProfileMenuAction('edit','${esc(id)}')">${I('edit')}<span>تعديل بيانات الموظف</span></button><button type="button" role="menuitem" class="is-danger" onclick="employeeProfileMenuAction('delete','${esc(id)}')">${I('trash')}<span>حذف الموظف</span></button></div>`:''}</div>`;
  let salaryPanel=`<section class="employee-balance-panel ${z.salaryBalance>0?'is-negative':'is-zero'}" style="margin-top:10px"><small>الراتب الشهري: <b class="num-ltr">${N(e.salary)>0?m(N(e.salary)):'غير محدد'}</b></small><strong class="num-ltr">${fmt(Math.max(0,z.salaryBalance))} ${esc(S().currency)}</strong><b>${z.salaryBalance>0?'رواتب مرتجعة مستحقة للموظف':z.salaryBalance<0?'مدفوع رواتب مقدمًا: '+m(Math.abs(z.salaryBalance)):'لا توجد رواتب مرتجعة مستحقة'}</b></section>`;
  page(header('حساب الموظف',empMenu,"employeeProfileMenuOpen=false;go('employees')"),
  `<section class="employee-profile-hero"><div class="employee-profile-top"><div class="employee-profile-person">${personAvatar(e,'employees',76)}<div class="employee-profile"><b>${esc(e.name)}</b><div class="merchant-phone-row"><span class="ltr num-ltr">${esc(e.phone||'بدون هاتف')}</span></div><span class="employee-status ${st}">${balanceLabel}</span></div></div>${contactStack}</div><div class="employee-profile-stats"><div><span>إجمالي ما صُرف له</span><b class="num-ltr">${fmt(z.paid)}</b></div><div><span>إجمالي ما أعاده</span><b class="num-ltr">${fmt(z.returned)}</b></div><div><span>رواتب مصروفة</span><b class="num-ltr">${fmt(z.salaryPaid)}</b></div></div></section>
  <section class="employee-balance-panel ${st}"><small>صافي الحساب الحالي (سُلف وعُهد)</small><strong class="num-ltr">${bal<0?'−':''}${fmt(Math.abs(bal))} ${esc(S().currency)}</strong><b>${balanceLabel}</b></section>
  ${salaryPanel}
  <section class="employee-info-grid"><div><small>الراتب الشهري</small><b class="num-ltr">${N(e.salary)>0?m(N(e.salary)):'غير مسجل'}</b></div><div><small>العنوان</small><b>${esc(e.address||'غير مسجل')}</b></div></section>
  <section class="employee-task-card"><div class="employee-task-heading">${I('file')}<b>مهام الوظيفة ومسؤولياتها</b></div><div>${esc(e.jobTasks||'لم تُسجل مهام للموظف بعد.')}</div></section>
  <div class="pill-action-grid-3 employee-detail-pills"><button type="button" class="pill-action-btn is-pay" onclick="employeeMoveForm('${id}','paid')">${I('plus')}<span>صرف مبلغ</span></button><button type="button" class="pill-action-btn is-return" onclick="employeeMoveForm('${id}','returned')">${I('returnArrow')}<span>تسجيل مرتجع</span></button><button type="button" class="pill-action-btn" onclick="employeeStatementPreview('${id}')">${I('file')}<span>كشف الحساب</span></button></div>
  <div class="pill-action-grid-2" style="margin-top:8px"><button type="button" class="pill-action-btn is-pay" onclick="employeeMoveForm('${id}','salary_paid')">${I('wallet')}<span>صرف راتب</span></button><button type="button" class="pill-action-btn is-return" onclick="employeeMoveForm('${id}','salary_due')">${I('history')}<span>راتب مرتجع للموظف</span></button></div>
  <div class="section">كشف الحركات المالية (${fmt(rows.length)})</div>${rows.map(x=>{
    let lbl=employeeMoveLabel(x.type);
    let isCashOut=x.type==='paid'||x.type==='salary_paid';
    let clr=x.type==='salary_due'?'orange':isCashOut?'red':'green';
    let sign=x.type==='salary_due'?'● ':isCashOut?'−':'+';
    let cardCls=isCashOut?'is-paid':'is-returned';
    let metaExtra=x.type==='salary_due'?' • بدون إضافة للخزينة':x.type==='salary_paid'?' • خُصم من الخزينة (بدون مديونية)':'';
    return `<div class="employee-movement-card ${cardCls}"><div class="move-card-row-top"><b>${lbl}</b><b class="${clr} num-ltr">${sign}${fmt(x.amount)} ${esc(S().currency)}</b></div><div class="move-card-row-meta"><div class="small mut move-meta-text">${dateStr(x.date)}${x.method?' • طريقة الدفع: '+esc(x.method):''}${metaExtra}${x.notes?' • '+esc(x.notes):''}</div><div class="move-icon-actions"><button type="button" class="move-icon-btn" onclick="employeeMoveForm('${id}','${x.type}','${x.id}')" aria-label="تعديل الحركة" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteEmployeeMove('${x.id}')" aria-label="حذف الحركة" title="حذف">${I('trash')}</button></div></div></div>`
  }).join('')||empty('لا توجد حركات مالية لهذا الموظف','money','استخدم زر صرف مبلغ أو صرف راتب لتسجيل الحركات.')}`,true)
}
function employeeDelete(id){
  let e=get('employees',id);
  if(!e)return;
  if(employeeTransactionsFor(id).length)return toast('لا يمكن حذف الموظف لوجود حركات مالية مرتبطة به؛ احتفظ بسجل الحساب للمراجعة.',true);
  confirmBox('حذف الموظف «'+esc(e.name)+'» نهائياً؟',`confirmDeleteEmployee('${String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}')`)
}
function confirmDeleteEmployee(id){
  let e=get('employees',id);
  if(!e)return;
  if(employeeTransactionsFor(id).length)return toast('لا يمكن حذف موظف لديه حركات مالية',true);
  db.employees=db.employees.filter(x=>String(x.id)!==String(id));
  if(!save())return;
  closeAll();
  go('employees');
  toast('تم حذف الموظف')
}
function employeeStatementPreview(id,fromDate='',toDate='',keepFilter=false){
  let e=get('employees',id);
  if(!e)return toast('الموظف غير موجود',true);
  if(!keepFilter){previewPeriodFrom=fromDate||'';previewPeriodTo=toDate||''}
  let f=keepFilter?previewPeriodFrom:(fromDate||''),t=keepFilter?previewPeriodTo:(toDate||''),hasRange=!!(f||t);
  let z=employeeSummary(id),allRows=[...z.moves].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  let balDelta=x=>x.type==='paid'?N(x.amount):x.type==='returned'?-N(x.amount):0;
  let opening=f?r(sum(allRows.filter(x=>String(x.date)<f).map(balDelta))):0;
  let rows=allRows.filter(x=>(!f||String(x.date)>=f)&&(!t||String(x.date)<=t)),runBal=opening;
  let body=rows.map((x,i)=>{
    runBal=r(runBal+balDelta(x));
    let clr=x.type==='salary_due'?'#b45309':(x.type==='paid'||x.type==='salary_paid')?'#b42318':'#087f5b';
    let sign=x.type==='salary_due'?'':(x.type==='paid'||x.type==='salary_paid')?'−':'+';
    let rClr=runBal>0?'#b42318':runBal<0?'#087f5b':'#333';
    return `<tr><td class="num-ltr" style="text-align:center">${i+1}</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td style="white-space:normal;text-align:right">${employeeMoveLabel(x.type)}</td><td style="min-width:145px;white-space:normal">${esc((x.method?'طريقة الدفع: '+x.method+' — ':'')+(x.notes||'—'))}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${clr}">${sign}${fmt(x.amount)}</b></td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${rClr}">${runBal<0?'−':runBal>0?'+':''}${fmt(Math.abs(runBal))}</b></td></tr>`
  }).join('');
  let paidSum=sum(rows.filter(x=>x.type==='paid').map(x=>N(x.amount))),retSum=sum(rows.filter(x=>x.type==='returned').map(x=>N(x.amount)));
  let bal=hasRange?runBal:z.balance,balClr=bal>0?'#b42318':bal<0?'#087f5b':'#475569',balLbl=bal>0?'مبالغ ما زالت لدى الموظف':bal<0?'المبالغ المرتجعة أكبر من المصروف':'الحساب متوازن';
  let rangeNote=hasRange?`<div class="small mut" style="text-align:center;margin:-6px 0 8px">الفترة: <span class="num-ltr">${f?dateStr(f):'البداية'}</span> إلى <span class="num-ltr">${t?dateStr(t):'الآن'}</span> • رصيد افتتاحي: <b dir="ltr">${opening<0?'−':opening>0?'+':''}${fmt(Math.abs(opening))} ${esc(S().currency)}</b></div>`:'';
  let html=docTop('كشف حساب الموظف','—',today())+rangeNote+`<div class="tile trader-report-grid2"><div><b>الموظف:</b> ${esc(e.name)}</div><div><b>الهاتف:</b> <span dir="ltr" style="display:inline-block">${esc(e.phone||'—')}</span></div><div><b>الراتب الشهري:</b> <b style="unicode-bidi:isolate">${N(e.salary)>0?m(N(e.salary)):'—'}</b></div><div><b>رواتب مستحقة (مرتجعة):</b> <b style="color:#b45309;unicode-bidi:isolate">${m(Math.max(0,z.salaryBalance))}</b></div><div><b>المصروف له:</b> <b style="color:#b42318;unicode-bidi:isolate">${m(paidSum)}</b></div><div><b>المرتجع للخزينة:</b> <b style="color:#087f5b;unicode-bidi:isolate">${m(retSum)}</b></div></div><div class="small mut" style="margin:6px 0 4px">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}). حركات الرواتب لا تدخل ضمن مديونية الموظف.</div><table style="table-layout:fixed;width:100%"><colgroup><col style="width:5%"><col style="width:13%"><col style="width:24%"><col style="width:30%"><col style="width:14%"><col style="width:14%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:right">البيان</th><th style="text-align:right">ملحوظة</th><th style="text-align:center">المبلغ</th><th style="text-align:center">الرصيد</th></tr></thead><tbody>${body||'<tr><td colspan="6">لا توجد حركات مالية في هذه الفترة</td></tr>'}</tbody></table><div class="report-final-box" style="border-top:4px solid ${balClr}"><div>صافي الحساب الحالي</div><h2 style="color:${balClr};margin:4px 0"><span dir="ltr" style="display:inline-block">${bal<0?'−':bal>0?'+':''}${fmt(Math.abs(bal))}</span> ${esc(S().currency)}</h2><b>${balLbl}</b><div class="small mut" style="margin-top:4px">عدد الحركات: <b class="num-ltr">${rows.length}</b></div></div>`;
  preview={title:'كشف حساب الموظف — '+e.name,returnView:'employeeDetail',returnSub:id,phone:e.phone||'',html,landscape:false,kind:'employeeStatement',entityId:id};
  view='preview';
  sub='';
  closeAll();
  render();
  window.scrollTo(0,0);
}
function printEmployeeStatement(id){
  let e=get('employees',id);
  if(!e)return;
  let z=employeeSummary(id),bal=z.balance,balClr=bal>0?'#b42318':bal<0?'#087f5b':'#475569',run=0;
  let balDelta=x=>x.type==='paid'?N(x.amount):x.type==='returned'?-N(x.amount):0;
  let rows=[...z.moves].sort((a,b)=>String(a.date).localeCompare(String(b.date))).map((x,i)=>{
    run=r(run+balDelta(x));
    let clr=x.type==='salary_due'?'#b45309':(x.type==='paid'||x.type==='salary_paid')?'#b42318':'#087f5b';
    let sign=x.type==='salary_due'?'':(x.type==='paid'||x.type==='salary_paid')?'−':'+';
    return `<tr><td>${i+1}</td><td dir="ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td>${employeeMoveLabel(x.type)}</td><td>${esc((x.method?'طريقة الدفع: '+x.method+' — ':'')+(x.notes||'—'))}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;color:${clr}">${sign}${fmt(x.amount)}</b></td><td style="text-align:center"><b dir="ltr" style="display:inline-block">${run<0?'−':run>0?'+':''}${fmt(Math.abs(run))}</b></td></tr>`
  }).join('');
  let w=createPrintPopup();
  if(!w)return toast('اسمح بفتح نافذة الطباعة',true);
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>كشف حساب الموظف ${esc(e.name)}</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;padding:20px;color:#172033}h2,h3{text-align:center;margin:4px 0}.sub{text-align:center;font-size:12px;color:#475569;margin-bottom:12px}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 14px;background:#f1f3f5;padding:12px;border-radius:8px;margin:12px 0;font-size:13px}.note{font-size:12px;color:#64748b;margin:6px 0}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:7px;text-align:right;font-size:12.5px}th{background:#f1f5f9}.fin{margin-top:14px;padding:12px;border-radius:8px;background:#f8fafc;border-top:4px solid ${balClr};text-align:center;break-inside:avoid}@media print{@page{size:A4 portrait;margin:10mm}body{padding:0}}</style><h2>${esc(BRAND)}</h2><div class="sub">${esc(S().address||'قرية الشعراوي - حوش عيسى - البحيرة')} | <span dir="ltr">${esc(S().phone||'01141720035')}</span></div><h3>كشف حساب الموظف</h3><div class="grid"><div><b>الموظف:</b> ${esc(e.name)}</div><div><b>الهاتف:</b> <span dir="ltr">${esc(e.phone||'—')}</span></div><div><b>الراتب الشهري:</b> ${N(e.salary)>0?m(N(e.salary)):'—'}</div><div><b>رواتب مستحقة (مرتجعة):</b> <b style="color:#b45309">${m(Math.max(0,z.salaryBalance))}</b></div><div><b>إجمالي المصروف:</b> <b dir="ltr" style="color:#b42318">${m(z.paid)}</b></div><div><b>إجمالي المرتجع:</b> <b dir="ltr" style="color:#087f5b">${m(z.returned)}</b></div></div><div class="note">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}). حركات الرواتب لا تدخل ضمن مديونية الموظف.</div><table><thead><tr><th>م</th><th>التاريخ</th><th>البيان</th><th>ملحوظة</th><th>المبلغ</th><th>الرصيد</th></tr></thead><tbody>${rows||'<tr><td colspan="6" style="text-align:center">لا توجد حركات مالية</td></tr>'}</tbody></table><div class="fin"><div>صافي الحساب الحالي</div><h2 dir="ltr" style="color:${balClr}">${bal<0?'−':bal>0?'+':''}${fmt(Math.abs(bal))} ${esc(S().currency)}</h2><div class="note">عدد الحركات: <b>${z.moves.length}</b></div></div><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script>`);
  w.document.close()
}
let cashFilter='الكل',cashFrom='',cashTo='',cashMethodFilter='الكل',cashSourceFilter='الكل';
const CASH_CATEGORIES=['عام','تشغيل المعرض','رواتب','نقل وشحن','صيانة','مشتريات','مصاريف إدارية','إيرادات أخرى','مصروفات أخرى'];

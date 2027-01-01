const ARABIC_MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function salaryMonthKey(d){let s=String(d||today());return s.length>=7?s.slice(0,7):today().slice(0,7)}
function salaryMonthLabel(mk){
  let p=String(mk||'').split('-');
  if(p.length!==2)return esc(mk||'—');
  let mIdx=Number(p[1])-1;
  return (ARABIC_MONTHS[mIdx]||p[1])+' '+p[0];
}
function salaryDueDateForMonth(mk,day){
  let p=String(mk||'').split('-'),y=Number(p[0]),m=Number(p[1]);
  if(!y||!m)return today();
  let last=new Date(y,m,0).getDate();
  let d=Math.min(Math.max(1,Number(day)||1),last);
  return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}
function nextSalaryMonthKey(mk){
  let p=String(mk||'').split('-'),y=Number(p[0]),m=Number(p[1]);
  if(!y||!m)return today().slice(0,7);
  m++;if(m>12){m=1;y++}
  return `${y}-${String(m).padStart(2,'0')}`;
}
function autoAccrueSalaries(silent=false){
  if(!db||!Array.isArray(db.employees)||!db.employees.length)return 0;
  db.employeeTransactions=db.employeeTransactions||[];
  let curDate=today(),curMonth=curDate.slice(0,7),added=0;
  for(const e of db.employees){
    let sal=r(Number(e.salary||0));
    if(sal<=0)continue;
    let payDay=Math.min(31,Math.max(1,Number(e.salaryDay)||1));
    let startMk=e.salaryStartMonth||curMonth;
    if(startMk>curMonth)continue;
    let mk=startMk,guard=0;
    while(mk<=curMonth&&guard<36){
      guard++;
      let dueDate=salaryDueDateForMonth(mk,payDay);
      if(curDate>=dueDate){
        let exists=db.employeeTransactions.some(x=>String(x.employeeId)===String(e.id)&&x.type==='salary_due'&&x.monthKey===mk);
        if(!exists){
          db.employeeTransactions.unshift({
            id:'saldue_'+String(e.id)+'_'+mk,
            employeeId:e.id,
            type:'salary_due',
            monthKey:mk,
            baseSalary:sal,
            bonus:0,
            deduction:0,
            amount:sal,
            date:dueDate,
            method:'',
            notes:'استحقاق راتب تلقائي — '+salaryMonthLabel(mk),
            autoAccrued:true,
            created:new Date().toISOString()
          });
          added++;
        }
      }
      mk=nextSalaryMonthKey(mk);
    }
  }
  if(added>0&&!silent){
    try{save()}catch(_){}
  }
  return added;
}
function employeeTransactionsFor(id){return (db.employeeTransactions||[]).filter(x=>String(x.employeeId)===String(id))}
function employeeMoveLabel(type){
  if(type==='paid')return 'مبلغ صُرف للموظف (سلفة)';
  if(type==='returned')return 'مبلغ مرتجع للخزينة';
  if(type==='salary_due')return 'استحقاق راتب شهري';
  if(type==='salary_paid')return 'صرف راتب';
  return 'حركة مالية';
}
function employeeSummary(id){
  let a=employeeTransactionsFor(id);
  let paid=sum(a.filter(x=>x.type==='paid').map(x=>x.amount));
  let returned=sum(a.filter(x=>x.type==='returned').map(x=>x.amount));
  let salaryDue=sum(a.filter(x=>x.type==='salary_due').map(x=>x.amount));
  let salaryPaid=sum(a.filter(x=>x.type==='salary_paid').map(x=>x.amount));
  let balance=r(paid-returned);
  let salaryBalance=r(salaryDue-salaryPaid);
  let actualNet=r(salaryBalance-balance);
  return {moves:a,paid,returned,balance,salaryDue,salaryPaid,salaryBalance,actualNet}
}
function employeeMonthSalaryStatus(id,mk){
  let a=employeeTransactionsFor(id);
  let dueRow=a.find(x=>x.type==='salary_due'&&x.monthKey===mk)||null;
  let paidRows=a.filter(x=>x.type==='salary_paid'&&x.monthKey===mk);
  let paidAmt=r(sum(paidRows.map(x=>Number(x.settledGross||x.amount||0))));
  let dueAmt=dueRow?r(Number(dueRow.amount||0)):0;
  let e=get('employees',id),payDay=Math.min(31,Math.max(1,Number(e?.salaryDay)||1));
  let dueDate=salaryDueDateForMonth(mk,payDay);
  if(paidRows.length&&paidAmt>=dueAmt-0.01&&dueAmt>0)return {status:'paid',label:'تم صرفه',cls:'green',dueRow,paidRows,dueAmt,paidAmt,dueDate};
  if(paidRows.length&&dueAmt===0)return {status:'paid',label:'تم صرفه',cls:'green',dueRow,paidRows,dueAmt,paidAmt,dueDate};
  if(dueRow)return {status:'due',label:'مستحق لم يُصرف',cls:'orange',dueRow,paidRows,dueAmt,paidAmt,dueDate};
  if(today()>=dueDate)return {status:'unrecorded',label:'حان موعده',cls:'orange',dueRow,paidRows,dueAmt,paidAmt,dueDate};
  return {status:'upcoming',label:'لم يحن موعده',cls:'mut',dueRow,paidRows,dueAmt,paidAmt,dueDate};
}
let payrollMonth=salaryMonthKey(today());
function employeesPage(){
  employeeProfileMenuOpen=false;
  autoAccrueSalaries();
  let q=globalSearchNorm(query),a=(db.employees||[]).filter(x=>globalSearchNorm([x.name,x.phone,x.address,x.jobTasks].join(' ')).includes(q));
  let paid=sum(a.map(x=>employeeSummary(x.id).paid)),returned=sum(a.map(x=>employeeSummary(x.id).returned));
  let totalActualOwed=r(sum(a.map(x=>Math.max(0,employeeSummary(x.id).actualNet))));
  let totalActualOnEmp=r(sum(a.map(x=>Math.max(0,-employeeSummary(x.id).actualNet))));
  let curMk=today().slice(0,7);
  let unpaidCount=a.filter(x=>Number(x.salary||0)>0&&employeeMonthSalaryStatus(x.id,curMk).status==='due').length;
  let summary=`<section class="employee-list-summary"><div class="employee-list-summary-heading"><span>${I('users')}</span><div><b>ملخص حسابات ورواتب الموظفين</b><small>استحقاق الرواتب تلقائيًا وخصم السُلف لحساب الرصيد الفعلي</small></div></div><div class="employee-list-summary-grid"><div><small>عدد الموظفين</small><b class="num-ltr">${fmt(a.length)}</b></div><div><small>مستحق للموظفين</small><b class="green num-ltr">${fmt(totalActualOwed)} ${esc(S().currency)}</b></div><div><small>سُلف على الموظفين</small><b class="red num-ltr">${fmt(totalActualOnEmp)} ${esc(S().currency)}</b></div></div><div class="employee-list-net ${totalActualOwed>totalActualOnEmp?'is-positive':totalActualOnEmp>totalActualOwed?'is-negative':'is-zero'}"><small>رواتب مستحقة لم تُصرف هذا الشهر</small><strong class="num-ltr">${fmt(unpaidCount)}</strong><b>${unpaidCount>0?'اضغط على رواتب الشهر للمراجعة والصرف':'كل الرواتب المستحقة مصروفة'}</b></div></section>`;
  let payrollBar=`<div style="margin:10px 0"><button type="button" class="btn full good" onclick="go('payroll')">${I('wallet')} <span>كشف رواتب الشهر لجميع الموظفين (${salaryMonthLabel(curMk)})</span></button></div>`;
  let cards=a.map(x=>{
    let z=employeeSummary(x.id),net=z.actualNet,st=net<0?'is-negative':net>0?'is-positive':'is-zero';
    let balCls=net<0?'red':net>0?'green':'',balLbl=net<0?'على الموظف':net>0?'مستحق للموظف':'متوازن';
    let hasPhone=String(x.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0,safePhone=toLatinDigits(String(x.phone||'')).replace(/[^0-9+]/g,'').replace(/(?!^)\+/g,'');
    let salInfo=Number(x.salary||0)>0?` • راتب: ${fmt(Number(x.salary))} (يوم ${Number(x.salaryDay)||1})`:'';
    let mst=Number(x.salary||0)>0?employeeMonthSalaryStatus(x.id,curMk):null;
    let mstLine=mst?`<div class="small" style="margin-top:6px;display:flex;justify-content:space-between;align-items:center;padding:4px 8px;border-radius:8px;background:var(--card-soft,rgba(148,163,184,.12))"><span>راتب ${salaryMonthLabel(curMk)}</span><b class="${mst.cls}">${mst.label}</b></div>`:'';
    return `<article class="employee-list-card card ${st}" onclick="go('employeeDetail','${esc(x.id)}')"><div class="employee-list-top"><div class="employee-list-person">${personAvatar(x,'employees',54)}<div class="employee-list-person-copy"><b>${esc(x.name||'موظف بدون اسم')}</b><small>${esc(x.jobTasks||'بدون مهام مسجلة')}${salInfo}</small><small class="ltr num-ltr">${esc(x.phone||'بدون هاتف')}</small></div></div>${hasPhone?`<div class="employee-card-contacts"><button type="button" class="merchant-circle-btn is-call is-card-lg" onclick="event.stopPropagation();dialNumber('${safePhone}')" aria-label="اتصال بالموظف" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-card-lg" onclick="event.stopPropagation();whatsappEmployee('${esc(x.id)}')" aria-label="واتساب الموظف" title="واتساب">${I('wa')}</button></div>`:''}</div>${mstLine}<div class="employee-list-metrics is-4"><div><small>سُلف عليه</small><b class="red num-ltr">${fmt(Math.max(0,z.balance))}</b></div><div><small>رواتب مستحقة</small><b class="orange num-ltr">${fmt(Math.max(0,z.salaryBalance))}</b></div><div><small>${balLbl}</small><b class="${balCls} num-ltr">${net<0?'−':''}${fmt(Math.abs(net))}</b></div><div><small>الحركات</small><b class="num-ltr">${fmt(z.moves.length)}</b></div></div><div class="employee-list-actions pill-action-grid-2"><button class="pill-action-btn is-pay" onclick="event.stopPropagation();employeeMoveForm('${esc(x.id)}','paid')">${I('plus')}<span>صرف مبلغ (سلفة)</span></button><button class="pill-action-btn is-return" onclick="event.stopPropagation();employeeSalaryPayForm('${esc(x.id)}','${curMk}')">${I('wallet')}<span>صرف راتب</span></button></div></article>`
  }).join('');
  page(header('إدارة الموظفين',ib('plus','employeeForm()','إضافة موظف'),"go('manage')"),`${summary}${payrollBar}<input class="search" value="${esc(query)}" placeholder="ابحث باسم الموظف أو الهاتف أو الوظيفة" oninput="query=this.value;render()"><div class="section employee-section-title">الموظفون (${fmt(a.length)})</div>${cards||empty('لا يوجد موظفون مطابقون للبحث','users','أضف موظفي المعرض لمتابعة الرواتب والسُلف والرصيد الفعلي.')}`,true)
}
function employeeForm(id){
  let x=id?get('employees',id):null;
  if(id&&!x)return toast('الموظف غير موجود',true);
  recEntityPhotoType='employees';
  recEntityPhotoData=x?.employeePhotoData||'';
  let curDay=Math.min(31,Math.max(1,Number(x?.salaryDay)||1));
  let dayOpts=Array.from({length:31},(_,i)=>`<option value="${i+1}" ${i+1===curDay?'selected':''}>يوم ${i+1} من كل شهر</option>`).join('');
  let startMk=x?.salaryStartMonth||today().slice(0,7);
  openSheet(id?'تعديل بيانات الموظف':'إضافة موظف جديد',`${field('emName','اسم الموظف',x?.name||'','text','اسم الموظف')}${personPhotoEditor('employees')}${field('emPhone','رقم الهاتف',x?.phone||'','tel','رقم الهاتف')}<div class="grid2">${field('emSalary','الراتب الشهري',x?.salary??'','number','الراتب')}<label class="field"><span>موعد صرف الراتب</span><select class="input" id="emSalaryDay">${dayOpts}</select></label></div><label class="field"><span>يبدأ الاستحقاق التلقائي من شهر</span><input class="input" id="emSalaryStart" type="month" value="${esc(startMk)}"></label>${field('emNationalId','الرقم القومي (14 رقمًا)',x?.nationalId||x?.nationalID||x?.national_id||x?.identityNumber||x?.idNumber||x?.account||'','tel','الرقم القومي',false,'inputmode="numeric" oninput="digitsOnly(this)"')}${field('emAddress','عنوان الموظف',x?.address||'','text','العنوان')}${field('emTasks','مهام الوظيفة',x?.jobTasks||'','textarea','مهام ومسؤوليات الوظيفة')}${btn('حفظ بيانات الموظف',`saveEmployee('${id||''}')`,'full')}`)
}
function saveEmployee(id){
  let name=V('emName').trim(),nationalId=duplicateDigits(V('emNationalId')),salary=r(Math.max(0,N(V('emSalary'))));
  let salaryDay=Math.min(31,Math.max(1,Number(V('emSalaryDay'))||1));
  let salaryStartMonth=(V('emSalaryStart')||today().slice(0,7)).slice(0,7);
  if(!name)return toast('أدخل اسم الموظف',true);
  if(nationalId&&nationalId.length!==14)return toast('الرقم القومي يجب أن يكون 14 رقمًا بالضبط',true);
  db.employees=db.employees||[];
  let i=db.employees.findIndex(x=>String(x.id)===String(id)),old=i>=0?structuredClone(db.employees[i]):null,x={...(old||{}),id:id||uid(),name,phone:V('emPhone').trim(),salary,salaryDay,salaryStartMonth,nationalId,address:V('emAddress').trim(),jobTasks:V('emTasks').trim(),employeePhotoData:recEntityPhotoData||'',updatedAt:new Date().toISOString()};
  let duplicates=findPersonDuplicates('employees',x,id);
  if(duplicates.length)return showPersonDuplicateWarning('employees',duplicates);
  if(i>=0)db.employees[i]=x;else db.employees.unshift(x);
  if(!save()){if(i>=0)db.employees[i]=old;else db.employees=db.employees.filter(z=>z.id!==x.id);return}
  autoAccrueSalaries(false);
  log(id?'تعديل بيانات موظف':'إضافة موظف',name,0,'الموظفون');
  closeAll();
  if(id)go('employeeDetail',id);else go('employees');
  toast('تم حفظ بيانات الموظف وتحديث استحقاق الراتب')
}
let employeeMoveType='paid',employeeMoveLockedType=null;
function employeeMoveForm(employeeId,type='paid',moveId=''){
  let e=get('employees',employeeId),x=moveId?(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId)):null;
  if(!e)return toast('الموظف غير موجود',true);
  if(moveId&&!x)return toast('الحركة غير موجودة',true);
  if(x&&x.type==='salary_paid'){return employeeSalaryPayForm(employeeId,x.monthKey||today().slice(0,7),moveId)}
  if(type==='salary_paid'&&!moveId){return employeeSalaryPayForm(employeeId,today().slice(0,7))}
  employeeMoveType=x?.type||type;
  employeeMoveLockedType=moveId?null:(type==='returned'?'returned':'paid');
  let z=employeeSummary(employeeId);
  let empSalaryNum=Number(e.salary||0);
  let net=Math.round((Number(z.actualNet||0)+Number.EPSILON)*100)/100;
  let typeSwitch=x&&x.type!=='salary_due'?`<div class="chips"><button type="button" class="chip ${employeeMoveType==='paid'?'on':''}" id="emTypePaid" onclick="setEmployeeMoveType('paid')">مبلغ صُرف للموظف</button><button type="button" class="chip ${employeeMoveType==='returned'?'on':''}" id="emTypeReturned" onclick="setEmployeeMoveType('returned')">مبلغ مرتجع للخزينة</button></div>`:'';
  let isAccrual=x&&x.type==='salary_due';
  let hint=isAccrual?'حركة استحقاق راتب (تُضاف لرصيد الموظف دون أثر على الخزينة).':'الصرف (السلفة) يخفض الخزينة ويُسجل على الموظف، والمرتجع يضيف المبلغ للخزينة.';
  openSheet(x?'تعديل حركة مالية للموظف':employeeMoveType==='paid'?'صرف مبلغ (سلفة) للموظف':'تسجيل مبلغ مرتجع من الموظف',`<input type="hidden" id="emMoveId" value="${esc(moveId)}"><div class="tile"><div class="row" style="gap:10px">${personAvatar(e,'employees',48)}<div><b>${esc(e.name)}</b>${empSalaryNum>0?`<div class="small mut">الراتب الشهري: <b class="num-ltr">${m(empSalaryNum)}</b></div>`:''}</div></div><div class="small mut" style="margin-top:6px">الرصيد الفعلي للموظف: <b class="${net<0?'red':net>0?'green':'blue'}">${net<0?'على الموظف ':net>0?'مستحق له ':''}${m(Math.abs(net))}</b></div><div class="small mut">${hint}</div></div>${typeSwitch}${field('emMoveAmount','المبلغ',x?.amount??'','number','المبلغ')}${field('emMoveDate','',x?.date||today(),'date','التاريخ')}${isAccrual?'':paymentMethodField('emMoveMethod',x?.method||'نقدي')}${field('emMoveNotes','سبب الصرف أو المرتجع / ملاحظات',x?.notes||'','textarea','ملحوظة')}${btn(x?'حفظ التعديل':'حفظ الحركة',`saveEmployeeMove('${employeeId}')`,'full')}`)
}
function setEmployeeMoveType(type){
  employeeMoveType=type;
  document.getElementById('emTypePaid')?.classList.toggle('on',type==='paid');
  document.getElementById('emTypeReturned')?.classList.toggle('on',type==='returned')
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
    let cashTitle=movementType==='paid'?'مبلغ مصروف للموظف — '+e.name:movementType==='salary_paid'?'صرف راتب للموظف — '+e.name:'مبلغ مرتجع من الموظف — '+e.name;
    let cashCat=movementType==='salary_paid'?'رواتب':'عام';
    db.cashMoves.unshift({id:oldMoves[0]?.id||uid(),type:cashType,title:cashTitle,category:cashCat,amount,date,method,notes,sourceType:'employeeTransaction',sourceId:tx.id,created:oldMoves[0]?.created||tx.created});
  }
  if(!save()){
    if(old)Object.assign(tx,old);else db.employeeTransactions=db.employeeTransactions.filter(z=>String(z.id)!==String(tx.id));
    db.cashMoves=db.cashMoves.filter(z=>!(z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(tx.id)));
    db.cashMoves.push(...oldMoves);
    return
  }
  log(old?'تعديل حركة مالية لموظف':movementType==='paid'?'صرف مبلغ لموظف':'استرجاع مبلغ من موظف',e.name,amount,'الموظفون');
  closeAll();
  go('employeeDetail',employeeId);
  toast(old?'تم تعديل الحركة وتحديث الخزينة':'تم تسجيل الحركة وتحديث الخزينة')
}
function employeeSalaryPayForm(employeeId,mk='',moveId='',returnToPayroll=false){
  let e=get('employees',employeeId),x=moveId?(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId)):null;
  if(!e)return toast('الموظف غير موجود',true);
  let targetMk=x?.monthKey||mk||today().slice(0,7);
  let z=employeeSummary(employeeId);
  let baseSal=r(Number(x?.baseSalary??e.salary??0));
  let bonus=r(Number(x?.bonus??0));
  let deduction=r(Number(x?.deduction??0));
  let advBal=r(Math.max(0,z.balance));
  let existingDeductAdv=r(Number(x?.advanceDeducted??0));
  let mst=employeeMonthSalaryStatus(employeeId,targetMk);
  let warn=!x&&mst.status==='paid'?`<div class="tile" style="border-color:var(--warn-ink,#b45309);background:var(--warn-bg,rgba(245,158,11,.12));margin-bottom:8px"><b class="orange">تنبيه:</b> تم تسجيل صرف راتب شهر <b>${salaryMonthLabel(targetMk)}</b> مسبقًا (${m(mst.paidAmt)}).</div>`:'';
  let advBox=(advBal>0||existingDeductAdv>0)?`<label class="tile row between" style="cursor:pointer;gap:10px;margin:8px 0"><span><b>خصم السلفة تلقائيًا من الراتب</b><br><small class="mut">السُلف الحالية على الموظف: <b class="red num-ltr">${m(advBal+existingDeductAdv)}</b></small></span><input type="checkbox" id="spDeductAdv" ${x?(existingDeductAdv>0?'checked':''):'checked'} onchange="updateSalaryPayPreview(${advBal+existingDeductAdv})" style="width:20px;height:20px"></label>`:`<input type="hidden" id="spDeductAdv" value="0">`;
  openSheet(x?'تعديل صرف راتب':'صرف راتب الموظف',`
    <input type="hidden" id="spMoveId" value="${esc(moveId)}">
    <input type="hidden" id="spReturnPayroll" value="${returnToPayroll?'1':'0'}">
    <input type="hidden" id="spAdvAvailable" value="${advBal+existingDeductAdv}">
    <div class="tile"><div class="row" style="gap:10px">${personAvatar(e,'employees',48)}<div><b>${esc(e.name)}</b><div class="small mut">موعد الصرف: يوم ${Number(e.salaryDay)||1} • الرصيد الفعلي: <b class="${z.actualNet<0?'red':z.actualNet>0?'green':'blue'}">${z.actualNet<0?'على الموظف ':z.actualNet>0?'مستحق له ':''}${m(Math.abs(z.actualNet))}</b></div></div></div></div>
    ${warn}
    <div class="grid2">
      <label class="field"><span>عن شهر</span><input class="input" id="spMonth" type="month" value="${esc(targetMk)}"></label>
      ${field('spDate','',x?.date||today(),'date','تاريخ الصرف')}
    </div>
    ${field('spBase','الراتب الأساسي',baseSal,'number','الراتب الأساسي',false,`oninput="updateSalaryPayPreview(${advBal+existingDeductAdv})"`)}
    <div class="grid2">
      ${field('spBonus','مكافأة / عمولة (+)',bonus,'number','مكافأة',false,`oninput="updateSalaryPayPreview(${advBal+existingDeductAdv})"`)}
      ${field('spDeduction','خصم / غياب (−)',deduction,'number','خصم',false,`oninput="updateSalaryPayPreview(${advBal+existingDeductAdv})"`)}
    </div>
    ${advBox}
    <div class="tile" id="spSummaryBox" style="text-align:center;margin:8px 0"></div>
    ${paymentMethodField('spMethod',x?.method||'نقدي')}
    ${field('spNotes','ملاحظات إضافية',x?.notes||'','textarea','ملحوظة')}
    ${btn(x?'حفظ تعديل الراتب':'اعتماد صرف الراتب من الخزينة',`saveEmployeeSalaryPay('${employeeId}')`,'good full')}
  `);
  updateSalaryPayPreview(advBal+existingDeductAdv);
}
function updateSalaryPayPreview(maxAdv){
  let box=document.getElementById('spSummaryBox');
  if(!box)return;
  let base=r(Math.max(0,N(V('spBase')))),bonus=r(Math.max(0,N(V('spBonus')))),ded=r(Math.max(0,N(V('spDeduction'))));
  let gross=r(Math.max(0,base+bonus-ded));
  let chk=document.getElementById('spDeductAdv');
  let advUsed=(chk&&chk.checked)?r(Math.min(Math.max(0,Number(maxAdv)||0),gross)):0;
  let cashOut=r(Math.max(0,gross-advUsed));
  box.innerHTML=`<div class="small mut">صافي الراتب المستحق: <b class="num-ltr">${m(gross)}</b>${advUsed>0?` • خصم سلفة: <b class="red num-ltr">−${m(advUsed)}</b>`:''}</div><div style="margin-top:4px">المبلغ المخصوم فعليًا من الخزينة: <b class="green num-ltr" style="font-size:17px">${m(cashOut)}</b></div>`;
}
function saveEmployeeSalaryPay(employeeId){
  let e=get('employees',employeeId);
  if(!e)return toast('الموظف غير موجود',true);
  let moveId=V('spMoveId'),retPayroll=V('spReturnPayroll')==='1';
  let x=moveId?(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId)):null;
  let mk=(V('spMonth')||today().slice(0,7)).slice(0,7);
  let date=V('spDate')||today();
  let baseSalary=r(Math.max(0,N(V('spBase'))));
  let bonus=r(Math.max(0,N(V('spBonus'))));
  let deduction=r(Math.max(0,N(V('spDeduction'))));
  let method=normalizePaymentMethod(V('spMethod')||'نقدي');
  let notes=V('spNotes').trim();
  let gross=r(Math.max(0,baseSalary+bonus-deduction));
  if(gross<=0)return toast('أدخل راتبًا صحيحًا أكبر من صفر',true);
  let maxAdv=r(Math.max(0,N(V('spAdvAvailable'))));
  let chk=document.getElementById('spDeductAdv');
  let advanceDeducted=(chk&&chk.checked)?r(Math.min(maxAdv,gross)):0;
  let cashOut=r(Math.max(0,gross-advanceDeducted));

  db.employeeTransactions=db.employeeTransactions||[];
  db.cashMoves=db.cashMoves||[];
  let oldTxList=db.employeeTransactions.map(z=>structuredClone(z));
  let oldCashList=db.cashMoves.map(z=>structuredClone(z));

  // Ensure an accrual row exists for this month so balance & month history stay exact
  let dueRow=db.employeeTransactions.find(z=>String(z.employeeId)===String(employeeId)&&z.type==='salary_due'&&z.monthKey===mk);
  if(!dueRow){
    dueRow={id:'saldue_'+String(employeeId)+'_'+mk,employeeId,type:'salary_due',monthKey:mk,baseSalary,bonus,deduction,amount:gross,date,method:'',notes:'استحقاق راتب — '+salaryMonthLabel(mk),autoAccrued:false,created:new Date().toISOString()};
    db.employeeTransactions.unshift(dueRow);
  }else if(bonus!==0||deduction!==0||Math.abs(Number(dueRow.amount||0)-gross)>0.009){
    dueRow.baseSalary=baseSalary;dueRow.bonus=bonus;dueRow.deduction=deduction;dueRow.amount=gross;dueRow.updatedAt=new Date().toISOString();
  }

  let tx=x||{id:uid(),employeeId,created:new Date().toISOString()};
  Object.assign(tx,{
    employeeId,type:'salary_paid',monthKey:mk,baseSalary,bonus,deduction,
    settledGross:gross,advanceDeducted,amount:gross,cashOut,
    date,method,notes:notes||('صرف راتب '+salaryMonthLabel(mk)),updatedAt:new Date().toISOString()
  });
  if(!x)db.employeeTransactions.unshift(tx);

  // Remove previous linked advance settlement and treasury move
  let advSettleId='saladv_'+tx.id;
  db.employeeTransactions=db.employeeTransactions.filter(z=>z.id!==advSettleId);
  db.cashMoves=db.cashMoves.filter(z=>!(z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(tx.id)));

  // Record linked advance settlement (no cash move, reduces employee advance debt!)
  if(advanceDeducted>0){
    db.employeeTransactions.unshift({
      id:advSettleId,employeeId,type:'returned',monthKey:mk,amount:advanceDeducted,date,method:'تسوية من الراتب',
      notes:'خصم سلفة تلقائي من راتب '+salaryMonthLabel(mk),linkedSalaryPayId:tx.id,created:tx.created
    });
  }
  // Deduct ONLY the net cash actually paid out from treasury
  if(cashOut>0){
    db.cashMoves.unshift({
      id:uid(),type:'out',title:'صرف راتب — '+e.name+' ('+salaryMonthLabel(mk)+')',
      category:'رواتب',amount:cashOut,date,method,
      notes:advanceDeducted>0?`الراتب: ${fmt(gross)} − سلفة مخصومة: ${fmt(advanceDeducted)} = صُرف: ${fmt(cashOut)}`:(notes||''),
      sourceType:'employeeTransaction',sourceId:tx.id,created:tx.created
    });
  }

  if(!save()){db.employeeTransactions=oldTxList;db.cashMoves=oldCashList;return}
  log(x?'تعديل صرف راتب':'صرف راتب موظف',e.name+' — '+salaryMonthLabel(mk),cashOut,'الموظفون');
  closeAll();
  toast(advanceDeducted>0?`تم صرف الراتب: خُصم ${fmt(cashOut)} من الخزينة وتصفية سلفة ${fmt(advanceDeducted)}`:`تم صرف راتب ${salaryMonthLabel(mk)} وخصم ${fmt(cashOut)} من الخزينة`);
  if(retPayroll)go('payroll');else go('employeeDetail',employeeId);
}
function deleteEmployeeMove(moveId){
  let x=(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId));
  if(!x)return toast('الحركة غير موجودة',true);
  let msg=x.type==='salary_due'
    ?'حذف حركة استحقاق الراتب من ملف الموظف؟ (لا يوجد لها أثر على الخزينة)'
    :x.type==='salary_paid'
      ?'حذف صرف الراتب وعكس أثره على الخزينة وأي سلفة مخصومة منه؟'
      :'حذف هذه الحركة من حساب الموظف والخزينة؟ سيتم عكس أثرها على رصيد الخزينة.';
  confirmBox(msg,`confirmDeleteEmployeeMove('${String(moveId).replace(/\\/g,'\\\\').replace(/'/g,"\\'")}')`)
}
function confirmDeleteEmployeeMove(moveId){
  let x=(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId));
  if(!x)return toast('الحركة غير موجودة',true);
  let oldTx=db.employeeTransactions.slice(),oldCash=db.cashMoves.slice();
  db.employeeTransactions=db.employeeTransactions.filter(z=>String(z.id)!==String(moveId)&&z.linkedSalaryPayId!==x.id);
  db.cashMoves=db.cashMoves.filter(z=>!(z.sourceType==='employeeTransaction'&&String(z.sourceId)===String(moveId)));
  if(!save()){db.employeeTransactions=oldTx;db.cashMoves=oldCash;return}
  log('حذف حركة مالية لموظف',get('employees',x.employeeId)?.name||'',x.amount,'الموظفون');
  closeAll();
  go('employeeDetail',x.employeeId);
  toast(x.type==='salary_due'?'تم حذف استحقاق الراتب':'تم حذف الحركة وعكس أثرها على الخزينة')
}
function payrollPage(){
  autoAccrueSalaries();
  let mk=payrollMonth||today().slice(0,7),cur=esc(S().currency);
  let emps=(db.employees||[]).filter(e=>Number(e.salary||0)>0);
  let rows=emps.map(e=>{
    let z=employeeSummary(e.id),mst=employeeMonthSalaryStatus(e.id,mk);
    return {e,z,mst};
  });
  let totalBase=r(sum(rows.map(x=>Number(x.e.salary||0))));
  let totalPaidMonth=r(sum(rows.filter(x=>x.mst.status==='paid').map(x=>x.mst.paidAmt)));
  let totalUnpaidMonth=r(sum(rows.filter(x=>x.mst.status==='due'||x.mst.status==='unrecorded').map(x=>Number(x.e.salary||0))));
  let cards=rows.map(({e,z,mst})=>{
    let net=z.actualNet;
    let badgeStyle=mst.status==='paid'
      ?'background:#DCFCE7;color:#166534;border:1px solid #86EFAC'
      :(mst.status==='due'||mst.status==='unrecorded')
        ?'background:#FEF3C7;color:#92400E;border:1px solid #FCD34D'
        :'background:#E2E8F0;color:#334155;border:1px solid #CBD5E1';
    let payBtn=mst.status!=='paid'
      ?`<button type="button" class="btn full good" onclick="employeeSalaryPayForm('${esc(e.id)}','${mk}','',true)">${I('wallet')} <span>صرف الراتب</span></button>`
      :`<button type="button" class="btn full out" onclick="employeeSalaryReceipt('${esc(mst.paidRows[0].id)}')">${I('printer')} <span>إيصال الراتب</span></button>`;
    return `<article class="card"><div class="row between" onclick="go('employeeDetail','${esc(e.id)}')" style="cursor:pointer;gap:10px;align-items:flex-start"><div style="flex:1;min-width:0"><b style="font-size:16px">${esc(e.name)}</b><div class="small mut" style="margin-top:2px">راتب: <b class="num-ltr">${fmt(e.salary)}</b> • موعد الصرف: يوم ${Number(e.salaryDay)||1}</div></div><span style="display:inline-flex;align-items:center;padding:4px 11px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap;${badgeStyle}">${mst.label}</span></div><div class="employee-list-metrics is-3" style="margin-top:10px"><div><small>سُلف عليه</small><b class="red num-ltr">${fmt(Math.max(0,z.balance))}</b></div><div><small>رواتب مستحقة</small><b class="orange num-ltr">${fmt(Math.max(0,z.salaryBalance))}</b></div><div><small>الرصيد الفعلي</small><b class="${net<0?'red':net>0?'green':''} num-ltr">${net<0?'−':''}${fmt(Math.abs(net))}</b></div></div><div style="margin-top:10px">${payBtn}</div></article>`;
  }).join('');
  page(header('رواتب الشهر','',`go('employees')`),`
    <section class="report-hub-hero">
      <div class="report-hub-head"><div><small>إدارة وصرف الرواتب</small><b>${salaryMonthLabel(mk)}</b></div><span class="report-hub-icon">${I('wallet')}</span></div>
      <div class="report-hub-cash-metrics" style="margin-top:10px">
        <div><small>إجمالي الرواتب</small><b class="num-ltr">${fmt(totalBase)} ${cur}</b></div>
        <div><small>تم صرفه</small><b class="positive num-ltr">${fmt(totalPaidMonth)} ${cur}</b></div>
        <div><small>لم يُصرف بعد</small><b class="negative num-ltr">${fmt(totalUnpaidMonth)} ${cur}</b></div>
      </div>
    </section>
    <div class="card"><label class="field" style="margin:0"><span style="display:block;text-align:right;margin-bottom:6px;font-weight:700">اختر الشهر</span><input class="input" type="month" value="${esc(mk)}" onchange="payrollMonth=this.value||today().slice(0,7);render()"></label></div>
    ${cards||empty('لا يوجد موظفون برواتب محددة','users','افتح ملف أي موظف وحدد له الراتب الشهري وموعد الصرف ليظهر هنا تلقائيًا.')}
  `,true);
}
function employeeSalaryReceipt(moveId){
  let x=(db.employeeTransactions||[]).find(z=>String(z.id)===String(moveId));
  if(!x)return toast('إيصال الراتب غير موجود',true);
  let e=get('employees',x.employeeId);
  if(!e)return toast('الموظف غير موجود',true);
  let cur=esc(S().currency),base=Number(x.baseSalary??x.amount??0),bonus=Number(x.bonus||0),ded=Number(x.deduction||0),adv=Number(x.advanceDeducted||0),cashOut=Number(x.cashOut??Math.max(0,Number(x.amount||0)-adv));
  let rRow=(lbl,val,clr='#0f172a',bold=false)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 14px;border-bottom:1px solid #e2e8f0;font-size:14px"><span style="${bold?'font-weight:700;':''}color:#334155">${lbl}</span><b dir="ltr" style="white-space:nowrap;color:${clr};font-size:14.5px">${val}</b></div>`;
  let html=docTop('إيصال استلام راتب','—',x.date||today())+
    `<div class="tile trader-report-grid2"><div><b>الموظف:</b> ${esc(e.name)}</div><div><b>عن شهر:</b> ${salaryMonthLabel(x.monthKey||salaryMonthKey(x.date))}</div><div><b>تاريخ الصرف:</b> ${dateStr(x.date)}</div><div><b>طريقة الدفع:</b> ${esc(x.method||'نقدي')}</div></div>`+
    `<div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;margin:12px 0">`+
    rRow('الراتب الأساسي',`${fmt(base)} ${cur}`,'#0f172a',false)+
    (bonus>0?rRow('مكافأة / عمولة (+)',`+${fmt(bonus)} ${cur}`,'#087f5b',false):'')+
    (ded>0?rRow('خصم / غياب (−)',`−${fmt(ded)} ${cur}`,'#b42318',false):'')+
    rRow('صافي الراتب المستحق',`${fmt(x.amount)} ${cur}`,'#0f172a',true)+
    (adv>0?rRow('سلفة مخصومة تلقائيًا (−)',`−${fmt(adv)} ${cur}`,'#b42318',true):'')+
    `</div>`+
    `<div class="report-final-box" style="border-top:4px solid #087f5b"><div>الصافي المدفوع فعليًا من الخزينة</div><h2 style="color:#087f5b;margin:4px 0"><span dir="ltr">${fmt(cashOut)}</span> ${cur}</h2>${x.notes?`<div class="small mut">${esc(x.notes)}</div>`:''}</div>`;
  preview={title:'إيصال راتب — '+e.name,returnView:'employeeDetail',returnSub:e.id,phone:e.phone||'',html,landscape:false,kind:'employeeStatement',entityId:e.id};
  view='preview';sub='';closeAll();render();window.scrollTo(0,0);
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
  autoAccrueSalaries();
  let e=get('employees',id);
  if(!e)return go('employees');
  let z=employeeSummary(id),rows=[...z.moves].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.created||'').localeCompare(String(a.created||'')));
  let net=z.actualNet,st=net<0?'is-negative':net>0?'is-positive':'is-zero';
  let balanceLabel=net<0?'الموظف عليه رصيد (سُلفه أكبر من رواتبه المستحقة)':net>0?'رصيد فعلي مستحق للموظف بعد خصم السُلف':'الحساب متوازن ومُصفّى';
  let hasPhone=String(e.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0;
  let safePhone=toLatinDigits(String(e.phone||'')).replace(/[^0-9+]/g,'').replace(/(?!^)\+/g,'');
  let contactStack=hasPhone?`<div class="employee-hero-contacts">${`<button type="button" class="merchant-circle-btn is-call is-hero-lg" onclick="dialNumber('${safePhone}')" aria-label="اتصال بالموظف" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-hero-lg" onclick="whatsappEmployee('${esc(id)}')" aria-label="واتساب الموظف" title="واتساب">${I('wa')}</button>`}</div>`:'';
  let empMenu=`<div class="supplier-profile-menu-wrap employee-profile-menu-wrap"><button class="ic" type="button" onclick="toggleEmployeeProfileMenu(event,'${esc(id)}')" title="خيارات الموظف" aria-label="خيارات الموظف">${I('more')}</button>${employeeProfileMenuOpen?`<div class="supplier-profile-dropdown" role="menu"><button type="button" role="menuitem" onclick="employeeProfileMenuAction('edit','${esc(id)}')">${I('edit')}<span>تعديل بيانات الموظف</span></button><button type="button" role="menuitem" class="is-danger" onclick="employeeProfileMenuAction('delete','${esc(id)}')">${I('trash')}<span>حذف الموظف</span></button></div>`:''}</div>`;
  let curMk=today().slice(0,7),mst=Number(e.salary||0)>0?employeeMonthSalaryStatus(id,curMk):null;
  let monthBanner=mst?`<section class="card" style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><div><small class="mut">حالة راتب ${salaryMonthLabel(curMk)} (يوم ${Number(e.salaryDay)||1})</small><div><b class="${mst.cls}">${mst.label}</b></div></div>${mst.status!=='paid'?`<button type="button" class="btn good" onclick="employeeSalaryPayForm('${esc(id)}','${curMk}')">صرف الآن</button>`:`<button type="button" class="btn out" onclick="employeeSalaryReceipt('${esc(mst.paidRows[0].id)}')">الإيصال</button>`}</section>`:'';
  page(header('حساب الموظف',empMenu,"employeeProfileMenuOpen=false;go('employees')"),
  `<section class="employee-profile-hero"><div class="employee-profile-top"><div class="employee-profile-person">${personAvatar(e,'employees',76)}<div class="employee-profile"><b>${esc(e.name)}</b><div class="merchant-phone-row"><span class="ltr num-ltr">${esc(e.phone||'بدون هاتف')}</span></div><span class="employee-status ${st}">${net<0?'عليه رصيد':net>0?'مستحق له':'متوازن'}</span></div></div>${contactStack}</div><div class="employee-profile-stats"><div><span>رواتب مستحقة</span><b class="num-ltr">${fmt(Math.max(0,z.salaryBalance))}</b></div><div><span>سُلف عليه</span><b class="num-ltr">${fmt(Math.max(0,z.balance))}</b></div><div><span>رواتب مصروفة</span><b class="num-ltr">${fmt(z.salaryPaid)}</b></div></div></section>
  <section class="employee-balance-panel ${st}"><small>الرصيد الفعلي للموظف (الرواتب المستحقة − السُلف)</small><strong class="num-ltr">${net<0?'−':net>0?'+':''}${fmt(Math.abs(net))} ${esc(S().currency)}</strong><b>${balanceLabel}</b></section>
  ${monthBanner}
  <section class="employee-info-grid"><div><small>الراتب الشهري وموعد الصرف</small><b class="num-ltr">${Number(e.salary||0)>0?`${m(Number(e.salary))} • يوم ${Number(e.salaryDay)||1}`:'غير محدد'}</b></div><div><small>العنوان</small><b>${esc(e.address||'غير مسجل')}</b></div></section>
  <section class="employee-task-card"><div class="employee-task-heading">${I('file')}<b>مهام الوظيفة ومسؤولياتها</b></div><div>${esc(e.jobTasks||'لم تُسجل مهام للموظف بعد.')}</div></section>
  <div class="pill-action-grid-3 employee-detail-pills"><button type="button" class="pill-action-btn is-pay" onclick="employeeMoveForm('${id}','paid')">${I('plus')}<span>صرف مبلغ</span></button><button type="button" class="pill-action-btn is-return" onclick="employeeMoveForm('${id}','returned')">${I('returnArrow')}<span>تسجيل مرتجع</span></button><button type="button" class="pill-action-btn" onclick="employeeStatementPreview('${id}')">${I('file')}<span>كشف الحساب</span></button></div>
  <div style="margin-top:8px"><button type="button" class="btn full good" onclick="employeeSalaryPayForm('${id}','${curMk}')">${I('wallet')} <span>صرف راتب (مع خصم السُلف والمكافآت اختياريًا)</span></button></div>
  <div class="section">كشف الحركات المالية (${fmt(rows.length)})</div>${rows.map(x=>{
    let lbl=employeeMoveLabel(x.type)+(x.monthKey?' — '+salaryMonthLabel(x.monthKey):'');
    let isAcc=x.type==='salary_due',isSalPay=x.type==='salary_paid';
    let clr=isAcc?'orange':x.type==='paid'?'red':isSalPay?'green':'green';
    let sign=isAcc?'+ ':x.type==='paid'?'−':isSalPay?'✓ ':'+';
    let cardCls=(x.type==='paid'||isSalPay)?'is-paid':'is-returned';
    let metaExtra=isAcc?' • استحقاق تلقائي (بدون خصم من الخزينة)':isSalPay?` • مدفوع من الخزينة: ${fmt(x.cashOut??x.amount)}${x.advanceDeducted>0?' • سلفة مخصومة: '+fmt(x.advanceDeducted):''}`:'';
    let receiptBtn=isSalPay?`<button type="button" class="move-icon-btn" onclick="employeeSalaryReceipt('${x.id}')" aria-label="إيصال الراتب" title="إيصال">${I('printer')}</button>`:'';
    return `<div class="employee-movement-card ${cardCls}"><div class="move-card-row-top"><b>${lbl}</b><b class="${clr} num-ltr">${sign}${fmt(x.amount)} ${esc(S().currency)}</b></div><div class="move-card-row-meta"><div class="small mut move-meta-text">${dateStr(x.date)}${x.method?' • طريقة الدفع: '+esc(x.method):''}${metaExtra}${x.notes?' • '+esc(x.notes):''}</div><div class="move-icon-actions">${receiptBtn}<button type="button" class="move-icon-btn" onclick="employeeMoveForm('${id}','${x.type}','${x.id}')" aria-label="تعديل الحركة" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteEmployeeMove('${x.id}')" aria-label="حذف الحركة" title="حذف">${I('trash')}</button></div></div></div>`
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
  const snap=structuredClone(db);
  db.employees=db.employees.filter(x=>String(x.id)!==String(id));
  if(!save()){db=snap;return}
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
  // Running balance from employee perspective: + for salary accrued / returned cash, - for salary paid / advance paid
  let balDelta=x=>x.type==='salary_due'?N(x.amount):x.type==='returned'?N(x.amount):x.type==='paid'?-N(x.amount):x.type==='salary_paid'?-N(x.amount):0;
  let opening=f?r(sum(allRows.filter(x=>String(x.date)<f).map(balDelta))):0;
  let rows=allRows.filter(x=>(!f||String(x.date)>=f)&&(!t||String(x.date)<=t)),runBal=opening;
  let body=rows.map((x,i)=>{
    let delta=balDelta(x);runBal=r(runBal+delta);
    let clr=delta>=0?'#087f5b':'#b42318',sign=delta>=0?'+':'−',rClr=runBal>0?'#087f5b':runBal<0?'#b42318':'#333';
    return `<tr><td class="num-ltr" style="text-align:center">${i+1}</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td style="white-space:normal;text-align:right">${employeeMoveLabel(x.type)}${x.monthKey?' ('+salaryMonthLabel(x.monthKey)+')':''}</td><td style="min-width:145px;white-space:normal">${esc((x.method?'طريقة الدفع: '+x.method+' — ':'')+(x.notes||'—'))}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${clr}">${sign}${fmt(x.amount)}</b></td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${rClr}">${runBal<0?'−':runBal>0?'+':''}${fmt(Math.abs(runBal))}</b></td></tr>`
  }).join('');
  let net=hasRange?runBal:z.actualNet,balClr=net>0?'#087f5b':net<0?'#b42318':'#475569',balLbl=net>0?'رصيد فعلي مستحق للموظف':net<0?'رصيد على الموظف (سُلفه أكبر من رواتبه)':'الحساب متوازن ومُصفّى';
  let rangeNote=hasRange?`<div class="small mut" style="text-align:center;margin:-6px 0 8px">الفترة: <span class="num-ltr">${f?dateStr(f):'البداية'}</span> إلى <span class="num-ltr">${t?dateStr(t):'الآن'}</span> • رصيد افتتاحي: <b dir="ltr">${opening<0?'−':opening>0?'+':''}${fmt(Math.abs(opening))} ${esc(S().currency)}</b></div>`:'';
  let html=docTop('كشف حساب الموظف','—',today())+rangeNote+`<div class="tile trader-report-grid2"><div><b>الموظف:</b> ${esc(e.name)}</div><div><b>الهاتف:</b> <span dir="ltr" style="display:inline-block">${esc(e.phone||'—')}</span></div><div><b>الراتب الشهري:</b> <b style="unicode-bidi:isolate">${Number(e.salary||0)>0?`${m(Number(e.salary))} (يوم ${Number(e.salaryDay)||1})`:'—'}</b></div><div><b>رواتب مستحقة:</b> <b style="color:#b45309;unicode-bidi:isolate">${m(Math.max(0,z.salaryBalance))}</b></div><div><b>سُلف عليه:</b> <b style="color:#b42318;unicode-bidi:isolate">${m(Math.max(0,z.balance))}</b></div><div><b>رواتب مصروفة:</b> <b style="color:#087f5b;unicode-bidi:isolate">${m(z.salaryPaid)}</b></div></div><div class="small mut" style="margin:6px 0 4px">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}). الرصيد الفعلي = (الرواتب المستحقة − الرواتب المصروفة) − (السُلف − المرتجعات).</div><table style="table-layout:fixed;width:100%"><colgroup><col style="width:5%"><col style="width:13%"><col style="width:24%"><col style="width:30%"><col style="width:14%"><col style="width:14%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:right">البيان</th><th style="text-align:right">ملحوظة</th><th style="text-align:center">المبلغ</th><th style="text-align:center">الرصيد</th></tr></thead><tbody>${body||'<tr><td colspan="6">لا توجد حركات مالية في هذه الفترة</td></tr>'}</tbody></table><div class="report-final-box" style="border-top:4px solid ${balClr}"><div>الرصيد الفعلي للموظف</div><h2 style="color:${balClr};margin:4px 0"><span dir="ltr" style="display:inline-block">${net<0?'−':net>0?'+':''}${fmt(Math.abs(net))}</span> ${esc(S().currency)}</h2><b>${balLbl}</b><div class="small mut" style="margin-top:4px">عدد الحركات: <b class="num-ltr">${rows.length}</b></div></div>`;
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
  let z=employeeSummary(id),net=z.actualNet,balClr=net>0?'#087f5b':net<0?'#b42318':'#475569',run=0;
  let balDelta=x=>x.type==='salary_due'?N(x.amount):x.type==='returned'?N(x.amount):x.type==='paid'?-N(x.amount):x.type==='salary_paid'?-N(x.amount):0;
  let rows=[...z.moves].sort((a,b)=>String(a.date).localeCompare(String(b.date))).map((x,i)=>{
    let delta=balDelta(x);run=r(run+delta);
    let clr=delta>=0?'#087f5b':'#b42318',sign=delta>=0?'+':'−';
    return `<tr><td>${i+1}</td><td dir="ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td>${employeeMoveLabel(x.type)}${x.monthKey?' ('+salaryMonthLabel(x.monthKey)+')':''}</td><td>${esc((x.method?'طريقة الدفع: '+x.method+' — ':'')+(x.notes||'—'))}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;color:${clr}">${sign}${fmt(x.amount)}</b></td><td style="text-align:center"><b dir="ltr" style="display:inline-block">${run<0?'−':run>0?'+':''}${fmt(Math.abs(run))}</b></td></tr>`
  }).join('');
  let w=createPrintPopup();
  if(!w)return toast('اسمح بفتح نافذة الطباعة',true);
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>كشف حساب الموظف ${esc(e.name)}</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;padding:20px;color:#172033}h2,h3{text-align:center;margin:4px 0}.sub{text-align:center;font-size:12px;color:#475569;margin-bottom:12px}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 14px;background:#f1f3f5;padding:12px;border-radius:8px;margin:12px 0;font-size:13px}.note{font-size:12px;color:#64748b;margin:6px 0}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:7px;text-align:right;font-size:12.5px}th{background:#f1f5f9}.fin{margin-top:14px;padding:12px;border-radius:8px;background:#f8fafc;border-top:4px solid ${balClr};text-align:center;break-inside:avoid}@media print{@page{size:A4 portrait;margin:10mm}body{padding:0}}</style><h2>${esc(BRAND)}</h2><div class="sub">${esc(S().address||'قرية الشعراوي - حوش عيسى - البحيرة')} | <span dir="ltr">${esc(S().phone||'01141720035')}</span></div><h3>كشف حساب الموظف</h3><div class="grid"><div><b>الموظف:</b> ${esc(e.name)}</div><div><b>الهاتف:</b> <span dir="ltr">${esc(e.phone||'—')}</span></div><div><b>الراتب الشهري:</b> ${Number(e.salary||0)>0?`${m(Number(e.salary))} (يوم ${Number(e.salaryDay)||1})`:'—'}</div><div><b>رواتب مستحقة:</b> <b style="color:#b45309">${m(Math.max(0,z.salaryBalance))}</b></div><div><b>سُلف عليه:</b> <b dir="ltr" style="color:#b42318">${m(Math.max(0,z.balance))}</b></div><div><b>رواتب مصروفة:</b> <b dir="ltr" style="color:#087f5b">${m(z.salaryPaid)}</b></div></div><div class="note">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</div><table><thead><tr><th>م</th><th>التاريخ</th><th>البيان</th><th>ملحوظة</th><th>المبلغ</th><th>الرصيد</th></tr></thead><tbody>${rows||'<tr><td colspan="6" style="text-align:center">لا توجد حركات مالية</td></tr>'}</tbody></table><div class="fin"><div>الرصيد الفعلي للموظف</div><h2 dir="ltr" style="color:${balClr}">${net<0?'−':net>0?'+':''}${fmt(Math.abs(net))} ${esc(S().currency)}</h2><div class="note">عدد الحركات: <b>${z.moves.length}</b></div></div><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script>`);
  w.document.close()
}
let cashFilter='الكل',cashFrom='',cashTo='',cashMethodFilter='الكل',cashSourceFilter='الكل';
const CASH_CATEGORIES=['عام','تشغيل المعرض','رواتب','نقل وشحن','صيانة','مشتريات','مصاريف إدارية','إيرادات أخرى','مصروفات أخرى'];

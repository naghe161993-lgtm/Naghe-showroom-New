function alerts(){
  let ov=S().late?db.contracts.flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&islate(i)).map(i=>({c,i}))):[];
  let ex=db.contracts.flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&S().alerts&&!islate(i)&&((S().due&&i.date===today())||(S().before&&i.date>today()&&i.date<=addDate(today(),'daily',S().beforeDays)))).map(i=>({c,i})));
  let a=[...ov,...ex];
  let late=a.filter(x=>islate(x.i)).sort((x,y)=>x.i.date.localeCompare(y.i.date)),soon=a.filter(x=>!islate(x.i));
  let lateSum=sum(late.map(x=>irem(x.i))),lateGroups=[...late.reduce((g,x)=>{
    let u=customer(x.c),key=x.c.customer||u.id||u.name||x.c.id;
    if(!g.has(key))g.set(key,{key,u,rows:[],amount:0,contracts:new Set()});
    let q=g.get(key);
    q.rows.push(x);
    q.amount+=irem(x.i);
    q.contracts.add(x.c.id);
    return g
  },new Map()).values()];
let lateSort=S().lateSort||'oldest';
const lateSortFns={
 oldest:(x,y)=>String(x.rows.map(r=>r.i.date).sort()[0]||'').localeCompare(String(y.rows.map(r=>r.i.date).sort()[0]||'')),
 newest:(x,y)=>String(y.rows.map(r=>r.i.date).sort().slice(-1)[0]||'').localeCompare(String(x.rows.map(r=>r.i.date).sort().slice(-1)[0]||'')),
 nameAsc:(x,y)=>String(x.u.name||'').localeCompare(String(y.u.name||''),'ar'),
 nameDesc:(x,y)=>String(y.u.name||'').localeCompare(String(x.u.name||''),'ar'),
 amountDesc:(x,y)=>y.amount-x.amount,
 amountAsc:(x,y)=>x.amount-y.amount,
 countDesc:(x,y)=>y.rows.length-x.rows.length
};
lateGroups.sort(lateSortFns[lateSort]||lateSortFns.oldest);
lateGroups.forEach(g=>g.rows.sort((x,y)=>lateSort==='newest'?y.i.date.localeCompare(x.i.date):lateSort==='amountDesc'?irem(y.i)-irem(x.i):x.i.date.localeCompare(y.i.date)));
page(header('التنبيهات والمتابعة',ib('wa','waQueueSheet()','طابور واتساب')+ib('refresh','render()','تحديث'),"go('home')"),`<div class="grid2">${stat('تنبيهات',a.length,'blue')}${stat('إجمالي المتأخر',fmt(lateSum),'red')}</div><div style="margin-bottom:10px">${btn('طابور واتساب لمستحقات اليوم (قوالب جاهزة)','waQueueSheet()','good full')}</div><div class="card"><label class="field"><span>ترتيب عرض المتأخرات</span><select class="input" onchange="S().lateSort=this.value;save();render()"><option value="oldest" ${lateSort==='oldest'?'selected':''}>الأقدم استحقاقًا أولًا</option><option value="newest" ${lateSort==='newest'?'selected':''}>الأحدث استحقاقًا أولًا</option><option value="nameAsc" ${lateSort==='nameAsc'?'selected':''}>اسم العميل (أ - ي)</option><option value="nameDesc" ${lateSort==='nameDesc'?'selected':''}>اسم العميل (ي - أ)</option><option value="amountDesc" ${lateSort==='amountDesc'?'selected':''}>أعلى مبلغ متأخر</option><option value="amountAsc" ${lateSort==='amountAsc'?'selected':''}>أقل مبلغ متأخر</option><option value="countDesc" ${lateSort==='countDesc'?'selected':''}>أكبر عدد أقساط متأخرة</option></select></label></div>${lateGroups.length?`<div class="section red">متأخرات الزبائن (${lateGroups.length})</div>`+lateGroups.map(g=>`<div class="card" style="border-color:var(--stock-alert-border)"><div class="row between" onclick="${g.u.id?`openCustomer('${g.u.id}')`:`showContract('${g.rows[0].c.id}')`}" style="cursor:pointer" role="button" aria-label="فتح ملف الزبون"><div class="row grow">${customerAvatar(g.u,44)}<div class="grow"><b style="text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px">${esc(g.u.name||'زبون')}</b><div class="small mut">${g.contracts.size} عقد • ${g.rows.length} قسط متأخر</div><b class="red">${m(g.amount)}</b></div></div><span class="badge">إجمالي المتأخر</span></div><div class="line"></div>${g.rows.map(({c,i})=>`<div class="row between small" style="padding:5px 0;cursor:pointer" onclick="showContract('${c.id}')"><span>${esc(c.item||'')} • قسط #${i.no} • ${dateStr(i.date)} (${lateDays(i)} يوم)</span><b class="red">${m(irem(i))}</b></div>`).join('')}<div class="grid2" style="margin-top:10px">${btn('واتساب إجمالي المتأخرات',`waChooser(customer(con('${g.rows[0].c.id}')),lateGroupTextForContract('${g.rows[0].c.id}'))`,'good')}${btn('اتصال مباشر',`callChooser(customer(con('${g.rows[0].c.id}')))`,'out')}</div></div>`).join(''):''}${soon.length?`<div class="section">تنبيهات قريبة (${soon.length})</div>`+soon.map(({c,i})=>`<div class="card"><div class="row between" onclick="showContract('${c.id}')" style="cursor:pointer"><div class="row grow">${customerAvatar(customer(c),42)}<div class="grow"><b>${esc(customer(c).name)}</b><div class="small mut">${esc(c.item||'')} • قسط #${i.no} • ${dateStr(i.date)}</div><b class="orange">${m(irem(i))}</b></div></div></div><div class="grid2" style="margin-top:10px">${btn('واتساب',`waChooser(customer(con('${c.id}')),soonText(con('${c.id}'),(con('${c.id}').installments||[]).find(x=>x.id==='${i.id}')||{}))`,'out')}${btn('اتصال',`callChooser(customer(con('${c.id}')))`,'out')}</div></div>`).join(''):''}${a.length?'':empty('لا توجد تنبيهات حالياً','check','لا توجد أقساط بحاجة إلى متابعة الآن.')}`,true)
}

let logFilter='الكل';
function logsPage(){page(header('سجل حركات النظام',ib('trash',`confirmBox('حذف سجل الحركات فقط؟','db.logs=[];save();closeAll();render()')`,'حذف السجل'),"go('reports')"),searchbox('ابحث عن تفاصيل، زبون، أو مادة...')+`<div class="tabs">${['الكل','السدادات','التعديلات','المحذوفات','الزبائن'].map(t=>`<button class="chip ${t===logFilter?'on':''}" onclick="logFilter='${t}';render()">${t}</button>`).join('')}</div><div id="list">${logsHTML()}</div>`)}
function logsHTML(){return db.logs.filter(x=>(logFilter==='الكل'||x.type===logFilter)&&globalSearchNorm([x.title,x.detail].join(' ')).includes(globalSearchNorm(query))).map(x=>`<div class="card row">${sym(x.type==='السدادات'?'money':x.type==='المحذوفات'?'trash':'plus')}<div class="grow"><div class="row between"><b>${esc(x.title)}</b>${x.amount?`<b class="${x.type==='السدادات'?'green':'blue'}">${m(x.amount)}</b>`:''}</div><div class="mut small">${esc(x.detail)}</div><small class="mut">${fmtDateTime(x.date)}</small></div></div>`).join('')||empty('لا توجد حركات','history')}
const reportTypes=[['pnl','الأرباح والخسائر والمقارنة','صافي الربح الفعلي بعد التكلفة والخصومات والمصروفات مع مقارنة 6 شهور','مبيعات وأرباح','chart'],['treasury','حركة الخزينة','كل الإيرادات والمصروفات المسجلة فعليًا مع رصيد أول وآخر الفترة','الخزينة','wallet'],['cashDebt','مديونيات مبيعات الكاش','أرصدة العملاء الحالية مع المبيعات والتحصيل والخصومات','ديون وزبائن','users'],['creditSales','مبيعات الكاش الآجل','تفاصيل عمليات البيع المسجلة على حساب العملاء خلال الفترة','مبيعات وأرباح','tag'],['suppliers','حسابات التجار والموردين','المشتريات والمبيعات والمدفوعات والخصومات وصافي الرصيد','التجار والموظفون','truck'],['employees','حركات الموظفين','الصرف والمرتجعات المسجلة لكل موظف خلال الفترة','التجار والموظفون','users'],['inventory','تقييم المخزون الحالي','الوحدات المتاحة وتكلفتها وقيمة البيع المتوقعة','المخزون','box'],['due','الأقساط المستحقة','جدول الأقساط المطلوب تحصيلها مع المحصل داخل الفترة والمتبقي الحالي','تحصيل ودفعات','calendar'],['cash','مقبوضات عقود التقسيط','المقدمات ودفعات الأقساط التي دخلت خلال الفترة','تحصيل ودفعات','money'],['sales','مبيعات وأرباح عقود التقسيط','العقود المنشأة وأسعار التكلفة والبيع وصافي الربح التقديري','مبيعات وأرباح','file'],['done','العقود المكتملة','العقود التي أغلقت وسددت بالكامل','مبيعات وأرباح','check'],['clients','كشف حساب زبائن التقسيط','أرصدة العقود وإجمالي المدفوع والمتبقي','ديون وزبائن','users'],['late','الأقساط المتعثرة','المتأخرات الحرجة وبيانات الكفيل','ديون وزبائن','bell'],['partners','أرباح المساهمين','حصص المستثمرين والأرباح المستحقة من التحصيل','شركاء وكفلاء','users'],['guarantors','الكفلاء والضمانات','العقود المكفولة والمبالغ المتبقية','شركاء وكفلاء','shield']];
function monthRange(y=reportYear,mo=reportMonth){return [`${y}-${String(mo).padStart(2,'0')}-01`,`${y}-${String(mo).padStart(2,'0')}-${new Date(y,mo,0).getDate()}`]}
function inRange(d,f,t){return d>=f&&d<=t}
function paymentsRows(){return db.contracts.flatMap(c=>[...(c.advance?[{c,date:c.date,amount:c.advance,receipt:c.advanceReceipt,kind:'مقدمة'}]:[]),...c.installments.flatMap(i=>i.payments.map(p=>({c,...p,method:p.method||'نقدي',kind:'قسط '+i.no})))])}
function realized(f,t){return sum(paymentsRows().filter(p=>inRange(p.date,f,t)).map(p=>p.amount*(p.c.total-p.c.cost)/p.c.total))-sum(db.contracts.filter(c=>c.settlement&&inRange(c.settlement.date,f,t)).map(c=>c.settlement.discount*c.cost/c.total))}
function closedOn(c){return c.closedDate||c.installments.flatMap(i=>i.payments.map(p=>p.date)).sort().at(-1)||c.date}
function soonText(c,i){
  let u=customer(c);
  return `${BRAND}\nعزيزي ${u.name||''}\nتذكير بموعد قسط عقد: ${c.item||''}\nتاريخ الاستحقاق: ${dateStr(i.date)}\nقيمة القسط: ${m(irem(i))}\nالمتبقي الكلي: ${m(remain(c))}\n${S().waFooter}`
}
function reports(){
  let y=reportYear,all=reportScope==='all';
  let f=all?`${y}-01-01`:`${y}-${String(reportMonth).padStart(2,'0')}-01`,t=all?`${y}-12-31`:`${y}-${String(reportMonth).padStart(2,'0')}-${new Date(y,reportMonth,0).getDate()}`;
  let cash=(db.cashMoves||[]),periodCash=cash.filter(x=>inRange(String(x.date||''),f,t));
  let periodIn=sum(periodCash.filter(x=>x.type==='in').map(x=>x.amount)),periodOut=sum(periodCash.filter(x=>x.type==='out').map(x=>x.amount));
  let opening=cashBalanceBefore(f),closing=r(opening+periodIn-periodOut),cashCurrent=sum(cash.map(cashSignedAmount));
  let contracts=(db.contracts||[]),contractSales=contracts.filter(c=>inRange(String(c.date||''),f,t));
  let contractDebt=sum(contracts.map(remain)),cashDebtRows=(db.customers||[]).map(u=>ledgerData(u.id)).filter(d=>d&&d.balance>0.001);
  let cashDebt=sum(cashDebtRows.map(d=>d.balance));
  let supplierBalances=(db.suppliers||[]).map(x=>supplierBalance(x.id));
  let supplierDue=sum(supplierBalances.map(x=>Math.max(0,-x))),supplierReceivable=sum(supplierBalances.map(x=>Math.max(0,x)));
  let dueInst=contracts.flatMap(c=>(c.installments||[]).filter(i=>inRange(String(i.date||''),f,t)).map(i=>({c,i})));
  let dueAmt=sum(dueInst.map(x=>x.i.amount)),got=sum(dueInst.map(x=>sum((x.i.payments||[]).filter(p=>inRange(String(p.date||''),f,t)).map(p=>p.amount)))),left=sum(dueInst.map(x=>irem(x.i)));
  let paidCnt=dueInst.filter(x=>irem(x.i)<=0).length,lateCnt=dueInst.filter(x=>islate(x.i)).length;
  let months=Array.from({length:12},(_,i)=>{
    let f2=`${y}-${String(i+1).padStart(2,'0')}-01`,t2=`${y}-${String(i+1).padStart(2,'0')}-${new Date(y,i+1,0).getDate()}`,di=contracts.flatMap(c=>(c.installments||[]).filter(x=>inRange(String(x.date||''),f2,t2)));
    return{m:i+1,due:sum(di.map(x=>x.amount)),got:sum(di.flatMap(x=>(x.payments||[]).filter(p=>inRange(String(p.date||''),f2,t2)).map(p=>p.amount))),cnt:di.length}
  });
  let monthChip=mth=>`<button class="chip ${!all&&reportMonth===mth?'on':''}" onclick="reportScope='month';reportMonth=${mth};render()">${['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][mth-1]}</button>`;
  let categories=[
    ['treasury','حركة الخزينة','الإيرادات والمصروفات والرصيد','wallet','التدفقات النقدية'],
    ['cashDebt','مديونيات الكاش','المبيعات والتحصيل والمتبقي','users','أرصدة العملاء'],
    ['creditSales','الكاش الآجل','مبيعات حساب العملاء','tag','المبيعات'],
    ['sales','عقود التقسيط','القيمة والمدفوع والمتبقي','file','المبيعات'],
    ['suppliers','التجار والموردون','المشتريات والمبيعات والصافي','truck','حسابات الأطراف'],
    ['employees','حسابات الموظفين','الصرف والمرتجعات والصافي','users','المصروفات'],
    ['inventory','تقييم المخزون','تكلفة الوحدات المتاحة','box','الأصول والمخزون'],
    ['due','الأقساط المستحقة','المستحق والمحصل الآن','calendar','التحصيل'],
    ['late','الأقساط المتعثرة','المتأخرات مصنفة إلى 30–60 و61–90 وأكثر من 90 يومًا','bell','التحصيل'],
    ['partners','حسابات المساهمين','الحصص والمستحق للشريك','users','الشركاء'],
    ['guarantors','الكفلاء والضمانات','العقود المكفولة والمتبقي','shield','الشركاء']
  ];
  page(header('مركز التقارير المالية',ib('history','go(\'logs\')','سجل حركة النظام')+ib('download','reportCenter()','مركز التقارير والتصدير الذكي')),
  `<section class="report-hub-hero">
    <div class="report-hub-head"><div><small>الموقف النقدي الحالي</small><b>الخزينة</b></div><span class="report-hub-icon">${I('wallet')}</span></div>
    <div class="report-hub-balance"><strong>${fmt(cashCurrent)}</strong><small>${esc(S().currency)} رصيد حالي</small></div>
    <div class="report-hub-cash-metrics">
      <div><small>مقبوضات الفترة</small><b class="positive">+${fmt(periodIn)}</b></div>
      <div><small>مصروفات الفترة</small><b class="negative">−${fmt(periodOut)}</b></div>
      <div><small>صافي الحركة</small><b>${fmt(periodIn-periodOut)}</b></div>
    </div>
    <div class="report-hub-period"><span>من ${dateStr(f)} إلى ${dateStr(t)}</span><span>${periodCash.length} حركة نقدية</span></div>
  </section>
  <section class="report-hub-period-picker period-strip-wrap"><label class="period-year-pill" aria-label="اختر السنة">${I('calendar')}<select onchange="reportYear=Number(this.value);render()">${Array.from({length:16},(_,i)=>new Date().getFullYear()+5-i).map(yy=>`<option value="${yy}" ${yy===y?'selected':''}>${yy}</option>`).join('')}</select></label><div class="period-scroll-strip" role="tablist" aria-label="اختر الشهر"><button type="button" class="chip ${all?'on':''}" onclick="reportScope='all';render()">الكل</button>${Array.from({length:12},(_,i)=>monthChip(i+1)).join('')}</div></section>
  <div style="margin:10px 0 4px"><button type="button" class="btn full good" onclick="go('moneyAudit')">${I('wallet')} <span>جرد الأموال وصافي المركز المالي</span></button></div>
  <div class="report-hub-section-title"><b>مؤشرات المعرض</b><small>الأرصدة الحالية وليست حركة الفترة</small></div>
  <div class="report-hub-indicators">
    <button class="report-hub-indicator" onclick="reportFilter('cashDebt')"><small>مديونيات مبيعات الكاش</small><b class="red">${fmt(cashDebt)}</b><span>${cashDebtRows.length} عميل مدين</span></button>
    <button class="report-hub-indicator" onclick="reportFilter('clients')"><small>المتبقي في عقود التقسيط</small><b class="orange">${fmt(contractDebt)}</b><span>${contracts.length} عقد مسجل</span></button>
    <button class="report-hub-indicator" onclick="reportFilter('suppliers')"><small>مستحق للتجار</small><b class="red">${fmt(supplierDue)}</b><span>الرصيد الدائن للتجار</span></button>
    <button class="report-hub-indicator" onclick="reportFilter('suppliers')"><small>مستحق لنا من التجار</small><b class="green">${fmt(supplierReceivable)}</b><span>الرصيد المدين للتجار</span></button>
  </div>
  <div class="report-hub-section-title"><b>التقارير التفصيلية</b><small>اضغط على التقرير لعرض التفاصيل والتصدير</small></div>
  <div class="report-hub-grid">${categories.map(([id,title,desc,icon,group])=>`<button class="report-hub-card" onclick="reportFilter('${id}')"><span class="report-hub-card-icon">${I(icon)}</span><span class="report-hub-card-copy"><b>${title}</b><small>${desc}</small><em>${group}</em></span>${I('chev')}</button>`).join('')}</div>
  ${!all?`<section class="report-hub-monthly"><div class="row between"><b>متابعة أقساط الشهر</b><span class="mut small">${dueInst.length} قسط</span></div><div class="report-hub-collection"><div><small>المستحق في الشهر</small><b>${fmt(dueAmt)}</b></div><div><small>المحصل خلال الشهر</small><b class="green">${fmt(got)}</b></div><div><small>المتبقي الآن</small><b class="orange">${fmt(left)}</b></div></div><div class="report-hub-progress-label"><span>نسبة التحصيل خلال الفترة</span><b>${pct(got,dueAmt)}%</b></div>${progress(got,dueAmt)}<div class="report-hub-small-stats"><span>أقساط مسددة بالكامل: <b class="green">${paidCnt}</b></span><span>أقساط متأخرة: <b class="red">${lateCnt}</b></span></div></section>`:`<section class="report-hub-monthly"><div class="row between"><b>التحصيل حسب الشهر</b><small class="mut">سداد داخل نفس الشهر</small></div><div class="tablewrap"><table><thead><tr><th>الشهر</th><th>عدد الأقساط</th><th>المستحق</th><th>المحصل خلال الشهر</th></tr></thead><tbody>${months.map(mo=>`<tr onclick="reportScope='month';reportMonth=${mo.m};render()" style="cursor:pointer"><td>${mo.m}</td><td>${mo.cnt}</td><td>${fmt(mo.due)}</td><td class="green">${fmt(mo.got)}</td></tr>`).join('')}</tbody></table></div></section>`}`,
  true);
}
let reportCat='كل التقارير';
function reportCenter(){openSheet('مركز التقارير والتصدير الذكي',`<p class="mut small">اختر نوع التقرير المطلوب لتخصيصه وتصديره (Excel / PDF)</p><input class="search" placeholder="ابحث عن تقرير بالأقساط، الأرباح، الزبائن..." oninput="reportList(this.value)"><div class="tabs">${['كل التقارير','الخزينة','تحصيل ودفعات','مبيعات وأرباح','ديون وزبائن','التجار والموظفون','المخزون','شركاء وكفلاء'].map(x=>`<button class="chip ${x===reportCat?'on':''}" onclick="reportCat='${x}';document.querySelectorAll('.sheet .tabs .chip').forEach(b=>b.classList.toggle('on',b.textContent===reportCat));reportList('')">${x}</button>`).join('')}</div><div id="reportlist">${reportItems('')}</div>`)}
function reportItems(q){return reportTypes.filter(t=>(reportCat==='كل التقارير'||t[3]===reportCat)&&globalSearchNorm(t.join(' ')).includes(globalSearchNorm(q))).map(t=>`<div class="card row" onclick="reportFilter('${t[0]}')" style="cursor:pointer">${sym(t[4])}<div class="grow"><b>${t[1]}</b><div class="mut small">${t[2]}</div><small class="blue">${t[3]}</small></div></div>`).join('')}
function reportList(q){document.getElementById('reportlist').innerHTML=reportItems(q)}
let filterState='الكل';
function reportFilter(k){
  let [f,t]=reportScope==='all'?[`${reportYear}-01-01`,`${reportYear}-12-31`]:monthRange(reportYear,reportMonth);
  filterState='الكل';
  openSheet(reportTypes.find(x=>x[0]===k)[1],`<p class="mut">حدد معايير التصفية ثم اضغط على عرض التقرير</p><b>الفترة الزمنية:</b><div class="chips">${['اليوم','آخر 7 أيام','الشهر المحدد','السنة المحددة','فترة مخصصة'].map((x,i)=>`<button class="chip ${i===2?'on':''}" onclick="periodFilter(${i},this)">${x}</button>`).join('')}</div><div class="grid2">${field('rf','',f,'date','من تاريخ')}${field('rt','',t,'date','إلى تاريخ')}</div>${k==='due'||k==='late'?`<b>حالة الأقساط أو العقود:</b><div class="chips" id="states">${['الكل','مستحق','متأخر','مسدد'].map((x,i)=>`<button class="chip ${i===0?'on':''}" onclick="filterState='${x}';document.querySelectorAll('#states button').forEach(b=>b.classList.toggle('on',b===this))">${x}</button>`).join('')}</div>`:''}${btn('عرض التقرير وتصديره',`buildReport('${k}')`,'full')}`)
}
function periodFilter(i,b){
  let f=today(),t=f;
  if(i===1)f=addDate(f,'daily',-6);
  if(i===2)[f,t]=monthRange(reportYear,reportMonth);
  if(i===3){f=String(reportYear)+'-01-01';t=String(reportYear)+'-12-31'}
  if(i!==4){document.getElementById('rf').value=f;document.getElementById('rt').value=t}
  b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))
}
const dueFields=['اسم الزبون','رقم الهاتف','المبلغ المستحق','تاريخ الاستحقاق','رقم القسط','الحالة','المادة المباعة','المورد / المصدر','رقم الفاتورة','عنوان الزبون','معلومات الكفيل','تاريخ العقد','المبلغ المدفوع من القسط خلال الفترة','المساهمون ونسبهم','المتبقي','أيام التأخير','شريحة التأخير'];
function reportData(k,f,t,state='الكل',fields=null){
  if(k==='pnl')return buildPnlReportData(f,t,state,fields);
  let cs=db.contracts,range=cs.filter(c=>inRange(c.date,f,t)),a=[],heads=[],stats=[],note='';
  if(k==='due'||k==='late'){
    let rows=cs.flatMap(c=>c.installments.filter(i=>inRange(i.date,f,t)&&(k!=='late'||(islate(i)&&Math.floor((new Date(today())-new Date(i.date))/86400000)>=30))&&(state==='الكل'||state==='مسدد'&&irem(i)<=0||state==='متأخر'&&islate(i)||state==='مستحق'&&irem(i)>0&&!islate(i))).map(i=>({c,i})));
    heads=fields||['اسم الزبون','رقم الهاتف','المادة المباعة','تاريخ الاستحقاق','المبلغ المستحق','المبلغ المدفوع من القسط خلال الفترة','المتبقي','الحالة','رقم القسط','أيام التأخير','شريحة التأخير'];
    a=rows.map(({c,i})=>{
      let u=customer(c),g=guar(c),periodPaid=sum((i.payments||[]).filter(p=>inRange(String(p.date||''),f,t)).map(p=>p.amount)),age=irem(i)>0&&islate(i)?Math.max(0,Math.floor((new Date(today())-new Date(i.date))/86400000)):0,ageBand=age>90?'أكثر من 90 يوم':age>=61?'61–90 يوم':age>=30?'30–60 يوم':'أقل من 30 يوم',vals=[u.name,u.phone,i.amount,dateStr(i.date),i.no,status(i),c.item,c.source,c.invoice,u.address,g.name?g.name+' '+g.phone:'',dateStr(c.date),periodPaid,c.shares.map(s=>partnerName(s.id)+' '+s.pct+'%').join('، '),irem(i),age,ageBand];
      return heads.map(h=>vals[dueFields.indexOf(h)]??'')
    });
    const aged=rows.filter(x=>irem(x.i)>0&&islate(x.i)).map(x=>({days:Math.max(0,Math.floor((new Date(today())-new Date(x.i.date))/86400000)),amount:irem(x.i)}));
    const agedAmount=(min,max)=>sum(aged.filter(x=>x.days>=min&&(max===null||x.days<=max)).map(x=>x.amount));
    note='تصنيف العمر يخص المبالغ المتبقية من الأقساط منذ تاريخ الاستحقاق: 30–60 يومًا، 61–90 يومًا، وأكثر من 90 يومًا. لا يخلط هذا التقرير هذه الشرائح بمديونيات مبيعات الكاش.';
    stats=[['إجمالي المستحق',sum(rows.map(x=>x.i.amount)),'blue'],['المحصل خلال الفترة',sum(rows.map(x=>sum((x.i.payments||[]).filter(p=>inRange(String(p.date||''),f,t)).map(p=>p.amount)))),'green'],['المتبقي الحالي',sum(rows.map(x=>irem(x.i))),'orange'],['الأقساط المتأخرة',rows.filter(x=>islate(x.i)).length,'red'],['متأخر 30–60 يومًا',agedAmount(30,60),'orange'],['متأخر 61–90 يومًا',agedAmount(61,90),'red'],['متأخر أكثر من 90 يومًا',agedAmount(91,null),'red']]
  }
  if(k==='cash'){
    let rows=paymentsRows().filter(x=>inRange(x.date,f,t));
    heads=['الزبون','المادة','التاريخ','نوع الدفعة','رقم السند','المبلغ'];
    a=rows.map(p=>[customer(p.c).name,p.c.item,dateStr(p.date),p.kind,p.receipt,p.amount]);
    stats=[['إجمالي المقبوضات',sum(rows.map(x=>x.amount)),'green'],['عدد الحركات',rows.length,'blue']]
  }
  if(k==='sales'||k==='done'){
    let rows=k==='done'?archived().filter(c=>inRange(closedOn(c),f,t)):range;
    heads=['الزبون','المادة','تاريخ العقد','التكلفة','البيع','المدفوع','الخصم','المتبقي','صافي الربح','هامش الربح'];
    a=rows.map(c=>[customer(c).name,c.item,dateStr(c.date),c.cost,c.total,paid(c),disc(c),remain(c),r(c.total-c.cost-disc(c)),r((c.total-c.cost-disc(c))/c.total*100)+'%']);
    stats=[['إجمالي البيع',sum(rows.map(c=>c.total)),'blue'],['صافي الربح',sum(rows.map(c=>c.total-c.cost-disc(c))),'green'],['إجمالي المحصل',sum(rows.map(paid)),'green'],['عدد العقود',rows.length,'blue']]
  }
  if(k==='clients'){
    heads=['الزبون','الهاتف','عدد العقود','إجمالي العقود','المدفوع','المتبقي','المتأخر'];
    a=db.customers.map(u=>{
      let c=cs.filter(c=>c.customer===u.id&&inRange(c.date,f,t));
      return[u.name,u.phone,c.length,sum(c.map(x=>x.total)),sum(c.map(paid)),sum(c.map(remain)),sum(c.flatMap(x=>x.installments.filter(islate).map(irem)))]
    });
    stats=[['عدد الزبائن',a.length,'blue'],['المتبقي',sum(a.map(x=>x[5])),'orange']]
  }
  if(k==='partners'){
    heads=['المساهم','العقد','النسبة','إجمالي الحصة','المستلم','المتبقي'];
    a=range.flatMap(c=>c.shares.map(s=>{let p=shareData(c,s);return[partnerName(s.id),c.item,s.pct+'%',p.total,p.received,r(p.total-p.received)]}));
    stats=[['إجمالي الحصص',sum(a.map(x=>x[3])),'blue'],['إجمالي المستلم',sum(a.map(x=>x[4])),'green']]
  }
  if(k==='guarantors'){
    heads=['الكفيل','الهاتف','عدد العقود','المبلغ المتبقي'];
    a=db.guarantors.map(g=>{let a=range.filter(c=>c.guarantor===g.id);return[g.name,g.phone,a.length,sum(a.map(remain))]});
    stats=[['عدد الكفلاء',a.length,'blue'],['المبالغ المتبقية',sum(a.map(x=>x[3])),'orange']]
  }
if(k==='treasury'){
let rows=(db.cashMoves||[]).filter(x=>inRange(String(x.date||''),f,t)).sort((x,y)=>String(x.date||'').localeCompare(String(y.date||''))||String(x.created||'').localeCompare(String(y.created||'')));
let incoming=sum(rows.filter(x=>x.type==='in').map(x=>x.amount)),outgoing=sum(rows.filter(x=>x.type==='out').map(x=>x.amount)),opening=cashBalanceBefore(f);
heads=['التاريخ','نوع الحركة','البيان','المصدر','طريقة الدفع','المبلغ','ملاحظات'];
    a=rows.map(x=>[dateStr(x.date),x.type==='in'?'إيراد':'مصروف',x.title||'حركة نقدية',cashSourceLabel(x),cashMoveMethod(x),N(x.amount),x.notes||'']);
stats=[['رصيد بداية الفترة',opening,'blue'],['إجمالي الإيرادات',incoming,'green'],['إجمالي المصروفات',outgoing,'red'],['صافي الحركة',r(incoming-outgoing),incoming>=outgoing?'green':'red'],['رصيد نهاية الفترة',r(opening+incoming-outgoing),'blue'],['عدد الحركات',rows.length,'blue']];
}
if(k==='creditSales'){
let rows=(db.creditSales||[]).filter(x=>inRange(String(x.date||''),f,t)).sort((x,y)=>String(x.date||'').localeCompare(String(y.date||'')));
heads=['التاريخ','العميل','الصنف / البيان','الكمية','سعر الوحدة','إجمالي البيع','ملاحظات'];
    a=rows.map(x=>[dateStr(x.date),get('customers',x.customerId)?.name||'—',x.item||'—',N(x.qty),N(x.unitPrice),N(x.total),x.notes||'']);
stats=[['إجمالي مبيعات الكاش الآجل',sum(rows.map(x=>x.total)),'blue'],['عدد عمليات البيع',rows.length,'blue'],['عدد العملاء',new Set(rows.map(x=>x.customerId)).size,'green']];
}
if(k==='cashDebt'){
let rows=(db.customers||[]).map(u=>ledgerData(u.id)).filter(d=>d&&d.balance>0.001).sort((x,y)=>y.balance-x.balance);
heads=['العميل','الهاتف','عدد عمليات البيع','إجمالي المبيعات','المسدد نقدًا','الخصومات','الرصيد الحالي'];
    a=rows.map(d=>[d.u.name,d.u.phone||'—',d.sales.length,d.total,d.paidTotal,d.discountTotal,d.balance]);
stats=[['إجمالي المديونية الحالية',sum(rows.map(x=>x.balance)),'red'],['إجمالي المبيعات',sum(rows.map(x=>x.total)),'blue'],['المسدد نقدًا',sum(rows.map(x=>x.paidTotal)),'green'],['إجمالي الخصومات',sum(rows.map(x=>x.discountTotal)),'orange'],['عدد العملاء المدينين',rows.length,'blue']];
note='يعرض هذا التقرير الأرصدة الحالية لمبيعات الكاش الآجل حتى الآن؛ اختيار الفترة لا يغيّر الرصيد الحالي أو إجماليات الحساب التراكمية.';
}
if(k==='suppliers'){
let rows=(db.suppliers||[]).map(s=>{
let purchases=(db.purchases||[]).filter(x=>sameSupplierId(x.supplier,s.id)&&inRange(String(x.date||''),f,t));
let sales=traderSalesFor(s.id).filter(x=>inRange(String(x.date||''),f,t));
let legacy=traderLegacySalesFor(s.id).filter(x=>inRange(String(x.date||''),f,t));
let payments=(db.supplierPayments||[]).filter(x=>sameSupplierId(supplierPaymentSupplierId(x),s.id)&&inRange(String(x.date||''),f,t));
let discounts=traderDiscountsFor(s.id).filter(x=>inRange(String(x.date||''),f,t));
let paidTo=sum(payments.filter(x=>traderPaymentDirection(x)==='toTrader').map(x=>x.amount)),received=sum(payments.filter(x=>traderPaymentDirection(x)==='fromTrader').map(x=>x.amount));
let discountFor=sum(discounts.filter(x=>traderDiscountDirection(x)==='forShowroom').map(x=>x.amount)),discountTo=sum(discounts.filter(x=>traderDiscountDirection(x)==='toTrader').map(x=>x.amount));
return {name:s.name,count:purchases.length+sales.length+legacy.length+payments.length+discounts.length,buy:sum(purchases.map(x=>x.total)),sell:sum(sales.map(x=>x.total))+sum(legacy.map(x=>x.amount)),paidTo,received,discountFor,discountTo,balance:supplierBalance(s.id)};
}).filter(x=>x.count||Math.abs(x.balance)>0.001);
heads=['التاجر','عدد الحركات','المشتريات','المبيعات للتاجر','المدفوع للتاجر','المقبوض من التاجر','خصم للمعرض','خصم للتاجر','صافي الرصيد الحالي'];
    a=rows.map(x=>[x.name,x.count,x.buy,x.sell,x.paidTo,x.received,x.discountFor,x.discountTo,x.balance]);
stats=[['إجمالي المشتريات بالفترة',sum(rows.map(x=>x.buy)),'blue'],['إجمالي المبيعات للتجار',sum(rows.map(x=>x.sell)),'green'],['مدفوع للتجار خلال الفترة',sum(rows.map(x=>x.paidTo)),'red'],['مقبوض من التجار خلال الفترة',sum(rows.map(x=>x.received)),'green'],['مستحق للتجار حاليًا',sum(rows.map(x=>Math.max(0,-x.balance))),'red'],['مستحق لنا حاليًا',sum(rows.map(x=>Math.max(0,x.balance))),'green']];
note='حركات الشراء والبيع والسداد والخصم تخص الفترة المختارة، بينما عمود صافي الرصيد يعرض الحساب التراكمي الحالي لكل تاجر.';
}
if(k==='employees'){
let rows=(db.employeeTransactions||[]).filter(x=>inRange(String(x.date||''),f,t)).sort((x,y)=>String(x.date||'').localeCompare(String(y.date||'')));
heads=['التاريخ','الموظف','نوع الحركة','المبلغ','طريقة الدفع','البيان / الملاحظات'];
    a=rows.map(x=>{
      let e=get('employees',x.employeeId||x.employee);
      return[dateStr(x.date),e?.name||'—',x.type==='returned'?'مرتجع للخزينة':'صرف للموظف',N(x.amount),x.method||'نقدي',x.notes||'']
    });
let paid=sum(rows.filter(x=>x.type==='paid').map(x=>x.amount)),returned=sum(rows.filter(x=>x.type==='returned').map(x=>x.amount));
let openEmployeeCount=(db.employees||[]).filter(e=>Math.abs(employeeSummary(e.id).balance)>0.001).length;
    stats=[['إجمالي المصروف للموظفين',paid,'red'],['إجمالي المرتجعات',returned,'green'],['صافي الصرف بالفترة',r(paid-returned),paid>=returned?'red':'green'],['موظفون لديهم رصيد حركة قائم',openEmployeeCount,'orange'],['عدد الحركات',rows.length,'blue']];
}
if(k==='inventory'){
let groups=(db.products||[]).map(p=>{
      let units=unitsForMaterial(p.id).filter(isUnitInStock);
      return {name:p.name,units,cost:sum(units.map(x=>N(x.cost))),sale:sum(units.map(x=>N(x.expectedSalePrice||x.salePrice||0)))}
    }).filter(x=>x.units.length);
heads=['المادة','عدد الوحدات المتاحة','إجمالي التكلفة','قيمة البيع المتوقعة','الفرق المتوقع'];
    a=groups.map(x=>[x.name,x.units.length,x.cost,x.sale,r(x.sale-x.cost)]);
stats=[['عدد الوحدات المتاحة',sum(groups.map(x=>x.units.length)),'blue'],['قيمة المخزون بالتكلفة',sum(groups.map(x=>x.cost)),'blue'],['قيمة البيع المتوقعة',sum(groups.map(x=>x.sale)),'green'],['الفرق المتوقع قبل المصروفات',sum(groups.map(x=>x.sale-x.cost)),'orange']];
note='هذا تقييم لحظي للوحدات المتاحة بالمخزون، وليس تقريرًا لحركة المخزون خلال الفترة. قيمة البيع المتوقعة ليست ربحًا محققًا.';
}
return {k,f,t,state,fields,heads,rows:a,stats,note,title:reportTypes.find(x=>x[0]===k)[1]}
}
function buildReport(k){
  let f=V('rf'),t=V('rt');
  if(!f||!t||f>t)return toast('حدد فترة صحيحة',true);
  currentReport=reportData(k,f,t,filterState);
  go('report')
}
function reportTable(p,printLayout=false){
  let wide=!!printLayout&&p.heads.length>=8,lateLike=wide&&(p.k==='late'||p.k==='due');
  let weightFor=h=>{let v=String(h||'');if(v.includes('اسم')||v.includes('الزبون')||v.includes('العميل'))return 14;if(v.includes('الهاتف'))return 8;if(v.includes('المادة'))return 14;if(v.includes('تاريخ'))return 9;if(v.includes('المبلغ')||v.includes('المتبقي'))return 9;if(v.includes('الحالة'))return 7;if(v.includes('رقم القسط'))return 5;if(v.includes('أيام'))return 7;if(v.includes('شريحة'))return 10;return 10};
  let weights=wide?p.heads.map(weightFor):[],weightTotal=weights.reduce((a,b)=>a+b,0)||1,widths=wide?weights.map(w=>w*100/weightTotal):[];
  let colgroup=wide?`<colgroup>${widths.map(w=>`<col style="width:${w}%">`).join('')}</colgroup>`:'';
  let tableClass=wide?'report-print-table wide-report-table':'report-print-table';
  let cellClass=i=>wide?(lateLike?`report-col report-col-${i}`:'report-col'):'',
      alignClass=i=>lateLike&&i!==0&&i!==2?' report-center':'',
      wrapClass=i=>lateLike&&(i===0||i===2)?' report-wrap':'';
  return `<table class="${tableClass}"${wide?' dir="rtl"':''}>${colgroup}<thead><tr>${p.heads.map((h,i)=>`<th class="${cellClass(i)+alignClass(i)+wrapClass(i)}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.rows.map(row=>`<tr>${row.map((v,i)=>`<td class="${cellClass(i)+alignClass(i)+wrapClass(i)}">${esc(typeof v==='number'?fmt(v):v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
}
function reportPage(){
  let p=currentReport;
  page(header(p.title,ib('refresh','refreshReport()','تحديث')+ib('printer','reportPDF()','طباعة')+ib('download','reportExcel()','تصدير Excel'),"go('reports')"),`<div class="mut small">من ${dateStr(p.f)} إلى ${dateStr(p.t)}</div>${p.note?`<div class="report-explain">${esc(p.note)}</div>`:''}<div class="grid2">${p.stats.map(([t,n,c])=>`<div class="card center"><div class="mut small">${t}</div><b class="big ${c}">${fmt(n)}</b></div>`).join('')}</div>${p.extraHtml||''}<div class="tile row between"><b>بيانات التقرير التفصيلية</b><b class="blue">${p.rows.length} سجل</b></div><br><div class="tablewrap">${reportTable(p)}</div><br><div class="grid2">${btn('تصدير Excel','reportExcel()','out')}${btn('طباعة / PDF','reportPDF()')}</div>`)
}
function refreshReport(){let p=currentReport;currentReport=reportData(p.k,p.f,p.t,p.state,p.fields);render()}
function reportPDF(){
  let p=currentReport,landscape=!!p&&p.heads.length>=8;
  let stats=`<div class="report-print-stats">${p.stats.map(([t,n])=>`<div class="report-print-stat"><span>${esc(t)}</span><b>${fmt(n)}</b></div>`).join('')}</div>`;
  preview={title:p.title,returnView:'report',kind:'report',landscape,html:docTop(p.title,'—',today())+`<p class="report-print-period">من ${dateStr(p.f)} إلى ${dateStr(p.t)}</p>${p.note?`<p class="report-print-note">${esc(p.note)}</p>`:''}${stats}<br>`+reportTable(p,true)};
  go('preview')
}
function exportDue(){
  let [f,t]=monthRange();
  openSheet('تصدير تقرير المستحقات',`<p class="mut">اختر الفترة والحقول المطلوبة، ثم صدّر التقرير.</p><div class="grid2">${field('rf','',f,'date','من تاريخ')}${field('rt','',t,'date','إلى تاريخ')}</div><b>الحقول المطلوبة في التقرير:</b><div class="chips">${dueFields.map((h,i)=>`<button class="chip ${i<6?'on':''}" data-due="${i}" onclick="this.classList.toggle('on')">${h}</button>`).join('')}</div><div class="grid2">${btn('تصدير PDF',"customDue('pdf')",'out')}${btn('تصدير Excel',"customDue('excel')")}</div>`)
}
function customDue(type){
  let f=V('rf'),t=V('rt'),fields=[...document.querySelectorAll('[data-due].on')].map(e=>dueFields[e.dataset.due]);
  if(!fields.length||!f||!t||f>t)return toast('اختر الحقول والفترة',true);
  currentReport=reportData('due',f,t,'الكل',fields);
  if(type==='excel')reportExcel();else{closeAll();reportPDF()}
}
function nativeDL(){try{return (window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins&&Capacitor.Plugins.Downloader)||null}catch(e){return null}}
function blobB64(b){return new Promise((ok,no)=>{
    let r=new FileReader;
    r.onload=()=>ok(String(r.result).split(',')[1]||'');
    r.onerror=()=>no(r.error||new Error('تعذر قراءة الملف'));
    r.readAsDataURL(b)
  })}
function safeExportName(value,ext='xlsx'){
  let base=String(value||'تصدير معرض الناجح').replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').replace(/\s+/g,' ').trim().slice(0,90)||'تصدير معرض الناجح';
  return /\.[a-z0-9]{1,8}$/i.test(base)?base:base+'.'+ext
}
async function download(data,name,type='application/octet-stream'){
  let blob=data instanceof Blob?data:new Blob([data],{type}),fileName=safeExportName(name,(String(type).includes('spreadsheet')?'xlsx':'bin'));
  let cap=window.Capacitor,native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform()),isExcel=fileName.toLowerCase().endsWith('.xlsx')||String(blob.type||type).includes('spreadsheet');
  if(native){
    let nd=nativeDL();
    if(nd&&typeof nd.saveFile==='function'){
      try{
        let result=await nd.saveFile({name:fileName,mime:blob.type||type,data:await blobB64(blob)});
        window.__lastSaved={uri:result&&result.uri,mime:blob.type||type,name:fileName};
        return result||true
      }
      catch(e){if(!isExcel){toast('تعذر حفظ الملف في التنزيلات: '+(e&&e.message||e),true);throw e}}
    }
    // ملفات Excel تستخدم مشاركة أندرويد عند غياب إضافة التنزيل؛ لا نغيّر مسار النسخ الاحتياطي والملفات الأخرى.
    if(isExcel){
      try{
        let data64=await blobB64(blob),fs=cap.Plugins&&cap.Plugins.Filesystem,sh=cap.Plugins&&cap.Plugins.Share,saved;
        if(fs&&typeof fs.writeFile==='function'&&sh&&typeof sh.share==='function'){
          saved=await fs.writeFile({path:fileName,data:data64,directory:'CACHE',recursive:true});
          let uri=saved&&(saved.uri||saved.path);
          if(!uri)throw new Error('لم يرجع نظام الملفات رابط الملف');
          await sh.share({title:'ملف Excel - معرض الناجح',text:'اختر Excel أو Drive أو الملفات لحفظ التقرير',files:[uri],dialogTitle:'حفظ أو مشاركة ملف Excel'});
        }else if(cap.isPluginAvailable&&cap.isPluginAvailable('Filesystem')&&cap.isPluginAvailable('Share')){
          saved=await capacitorNativeCall('Filesystem','writeFile',{path:fileName,data:data64,directory:'CACHE',recursive:true});
          let uri=saved&&(saved.uri||saved.path);
          if(!uri)throw new Error('لم يرجع نظام الملفات رابط الملف');
          await capacitorNativeCall('Share','share',{title:'ملف Excel - معرض الناجح',text:'اختر Excel أو Drive أو الملفات لحفظ التقرير',files:[uri],dialogTitle:'حفظ أو مشاركة ملف Excel'});
        }else throw new Error('إضافتا Filesystem وShare غير متاحتين في هذا الإصدار من APK');
        window.__lastSaved={uri:saved&&(saved.uri||saved.path),mime:blob.type||type,name:fileName};
        return saved||true;
      }catch(e){throw new Error('تعذر حفظ ملف Excel على الهاتف. '+(e&&e.message||'تحقق من تضمين Filesystem وShare في APK'))}
    }
  }
  if(typeof navigator!=='undefined'&&typeof navigator.msSaveOrOpenBlob==='function'){navigator.msSaveOrOpenBlob(blob,fileName);return true}
  let url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;
  a.download=fileName;
  a.style.display='none';
  document.body.append(a);
  try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
  return true;
}
// إنشاء XLSX صحيح بترميز UTF-8 وأسماء أوراق متوافقة مع Excel.
const enc=new TextEncoder;
function xml(s){return esc(String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''))}
function excelSheetName(value,used){
  let base=String(value||'ورقة').replace(/[\\/*?:\[\]]/g,' ').replace(/^'+|'+$/g,'').trim().slice(0,31)||'ورقة',name=base,n=2;
  while(used.has(name.toLowerCase())){let suffix=' ('+n+++')';name=base.slice(0,31-suffix.length)+suffix}
  used.add(name.toLowerCase());
  return name
}
function crc32(b){let c=0xffffffff;for(let x of b){c^=x;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function zipStore(files){
  let chunks=[],central=[],offset=0,names=Object.entries(files);
  if(names.length>65535)throw new Error('عدد أوراق Excel أكبر من المسموح');
  function bytes(n){let a=new Uint8Array(n);return[a,new DataView(a.buffer)]}
  for(let [name,content] of names){
    let nm=enc.encode(name),b=enc.encode(content);
    if(b.length>0xffffffff||offset>0xffffffff)throw new Error('حجم ملف Excel تجاوز الحد المدعوم');
    let crc=crc32(b),[h,v]=bytes(30);
    v.setUint32(0,0x04034b50,true);
    v.setUint16(4,20,true);
    v.setUint16(6,0x0800,true);
    v.setUint16(8,0,true);
    v.setUint32(14,crc,true);
    v.setUint32(18,b.length,true);
    v.setUint32(22,b.length,true);
    v.setUint16(26,nm.length,true);
    chunks.push(h,nm,b);
    let[c,w]=bytes(46);
    w.setUint32(0,0x02014b50,true);
    w.setUint16(4,20,true);
    w.setUint16(6,20,true);
    w.setUint16(8,0x0800,true);
    w.setUint16(10,0,true);
    w.setUint32(16,crc,true);
    w.setUint32(20,b.length,true);
    w.setUint32(24,b.length,true);
    w.setUint16(28,nm.length,true);
    w.setUint32(42,offset,true);
    central.push(c,nm);
    offset+=h.length+nm.length+b.length
  }
  let size=central.reduce((a,b)=>a+b.length,0),[e,w]=bytes(22);
  w.setUint32(0,0x06054b50,true);
  w.setUint16(8,names.length,true);
  w.setUint16(10,names.length,true);
  w.setUint32(12,size,true);
  w.setUint32(16,offset,true);
  return new Blob([...chunks,...central,e],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
async function xlsx(sheets,name){
  if(!Array.isArray(sheets)||!sheets.length)throw new Error('لا توجد بيانات لتصديرها');
  let ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pr='http://schemas.openxmlformats.org/package/2006/relationships',used=new Set;
  let normalized=sheets.map(s=>({name:excelSheetName(s&&s.name,used),rows:Array.isArray(s&&s.rows)?s.rows:[]}));
  let files={'[Content_Types].xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${normalized.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,'_rels/.rels':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${pr}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,'xl/workbook.xml':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${ns}" xmlns:r="${rel}"><bookViews><workbookView/></bookViews><sheets>${normalized.map((s,i)=>`<sheet name="${xml(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`,'xl/_rels/workbook.xml.rels':`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${pr}">${normalized.map((s,i)=>`<Relationship Id="rId${i+1}" Type="${rel}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}</Relationships>`};
  normalized.forEach((s,i)=>{
    let rows=s.rows.map(row=>Array.isArray(row)?row:[row]);
    files[`xl/worksheets/sheet${i+1}.xml`]=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="${ns}"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="15"/><sheetData>${rows.map((row,j)=>`<row r="${j+1}">${row.map(v=>typeof v==='number'&&Number.isFinite(v)?`<c t="n"><v>${v}</v></c>`:`<c t="inlineStr"><is><t xml:space="preserve">${xml(v&&typeof v==='object'?JSON.stringify(v):v??'')}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`
  });
  await download(zipStore(files),safeExportName(name,'xlsx'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  return true
}
async function reportExcel(){try{
    let p=currentReport;
    if(!p)throw new Error('لا يوجد تقرير جاهز للتصدير');
    await xlsx([{name:p.title,rows:[[BRAND],[p.title],[p.f,p.t],...(p.note?[[p.note]]:[]),...p.stats.map(([t,n])=>[t,n]),p.heads,...p.rows]}],p.title);
    toast('تم تجهيز تقرير Excel بنجاح')
  }catch(e){console.error('Excel report export failed',e);toast('تعذر تصدير تقرير Excel: '+(e&&e.message||e),true)}}
async function allExcel(){try{
    toast('جارٍ تجهيز ملف Excel الشامل');
    let f='0000-01-01',t='9999-12-31',sheets=[],failures=[];
    for(let x of reportTypes){try{let p=reportData(x[0],f,t);sheets.push({name:p.title,rows:[[p.title],p.heads,...p.rows]})}catch(e){failures.push([x[1],e&&e.message||String(e)])}}
    for(let k of ['products','customers','guarantors','partners']){try{
        let keys=k==='products'?['name','model','chassis','engine','supplier','cost','sale','qty']:['name','phone','address','account','notes'];
        sheets.push({name:types[k].name,rows:[keys,...(db[k]||[]).map(x=>keys.map(y=>x[y]??''))]})
      }catch(e){failures.push([types[k]?.name||k,e&&e.message||String(e)])}}
    sheets.push({name:'الخزينة',rows:[['النوع','البيان','التصنيف','المصدر','طريقة الدفع','المبلغ','التاريخ','ملاحظات'],...(db.cashMoves||[]).map(x=>[x.type==='in'?'إيراد':'مصروف',x.title,x.category||'عام',cashSourceLabel(x),cashMoveMethod(x),x.amount,x.date,x.notes||''])]});
    sheets.push({name:'حركات المخزون',rows:[['المنتج','النوع','الكمية','قبل','بعد','التاريخ','البيان'],...(db.stockMoves||[]).map(x=>[x.productName,x.type==='in'?'إضافة':'صرف',x.qty,x.before,x.after,x.date,x.note||''])]});
    sheets.push({name:'إيصالات الأمانة',rows:[['النوع','الرقم التسلسلي','العميل','الكفيل','المبلغ','تاريخ التحرير','تاريخ الاستحقاق','الحالة','تاريخ التسليم','ملاحظات','رقم العقد'],...(db.trustReceipts||[]).map(x=>[x.type||'',x.serial||'',x.customerName||'',x.guarantorName||'',N(x.amount),x.date||'',x.dueDate||'',x.status||'',x.deliveredAt||'',x.notes||'',x.contractId||''])]});
    sheets.push({name:'عمليات الاستبدال',rows:[['التاريخ','العميل','الهاتف','الوحدة الجديدة','سعر الجديدة','موديل المستعملة','شاسيه المستعملة','موتور المستعملة','قيمة المستعملة','فرق العملية','المدفوع','المتبقي','المصروف للعميل','طريقة الدفع','ملاحظات'],...(db.tradeIns||[]).map(x=>[x.date||'',x.customerName||'',x.customerPhone||'',x.newUnitLabel||'',N(x.newPrice),x.oldModel||'',x.oldChassis||'',x.oldEngine||'',N(x.tradeInValue),N(x.diff),N(x.paid),N(x.remaining),N(x.payout),x.method||'',x.notes||''])]});
    if(failures.length)sheets.push({name:'ملاحظات التصدير',rows:[['التقرير','سبب عدم إدراج تفاصيله'],...failures]});
    await xlsx(sheets,'بيانات المعرض');
    toast(failures.length?'تم تصدير البيانات مع ملاحظات في ورقة مستقلة':'تم تصدير جميع بيانات المعرض إلى Excel')
  }catch(e){console.error('Full Excel export failed',e);toast('تعذر تصدير ملف Excel: '+(e&&e.message||e),true)}}

function excelSettings(){
  let ranges=monthRange(),f=ranges[0],t=today();
  openSheet('إدارة وتصدير Excel',`<div class="card tile"><b class="blue">إنشاء ملف Excel مخصص</b><p class="small mut">اختر الفترة والتقارير والجداول التي تريد تضمينها. يبقى التصدير الشامل متاحًا منفصلًا.</p></div><div class="grid2"><label class="field"><span>من تاريخ</span><input id="xlsFrom" type="date" lang="en" dir="ltr" value="${f}"></label><label class="field"><span>إلى تاريخ</span><input id="xlsTo" type="date" lang="en" dir="ltr" value="${t}"></label></div><div class="row between"><b>التقارير المالية</b><button class="chip" onclick="toggleExcelSelection(true)">تحديد الكل</button></div><div class="card">${reportTypes.map(x=>`<label class="checkrow"><span>${esc(x[1])}<small class="mut small" style="display:block">${esc(x[2])}</small></span><input type="checkbox" data-excel-report="${esc(x[0])}" checked></label>`).join('')}</div><div class="row between"><b>الجداول والسجلات</b><button class="chip" onclick="toggleExcelTables(true)">تحديد الكل</button></div><div class="card">${[['customers','الزبائن'],['products','المواد والمخزون'],['suppliers','التجار والموردون'],['employees','الموظفون'],['guarantors','الكفلاء'],['partners','المساهمون'],['cashMoves','سجل الخزينة'],['purchases','المشتريات'],['supplierPayments','دفعات التجار'],['employeeTransactions','حركات الموظفين'],['stockMoves','حركات المخزون'],['trustReceipts','إيصالات الأمانة والكمبيالات'],['tradeIns','عمليات الاستبدال']].map(([k,t])=>`<label class="checkrow"><span>${t}</span><input type="checkbox" data-excel-table="${k}" checked></label>`).join('')}</div>${btn('تصدير الاختيارات إلى Excel','exportSelectedExcel()','full')}<br><br>${btn('تصدير كامل بيانات المعرض','allExcel()','out full')}<p class="small mut">على Android ستظهر نافذة المشاركة لاختيار Excel أو Google Drive أو تطبيق الملفات. في حالة تعذر التصدير ستظهر رسالة بالسبب.</p>`)
}
function toggleExcelSelection(v){document.querySelectorAll('[data-excel-report]').forEach(e=>e.checked=!!v)}
function toggleExcelTables(v){document.querySelectorAll('[data-excel-table]').forEach(e=>e.checked=!!v)}
async function exportSelectedExcel(){try{
    let f=V('xlsFrom')||'0000-01-01',t=V('xlsTo')||'9999-12-31';
    if(f>t)return toast('تاريخ البداية يجب ألا يتجاوز تاريخ النهاية',true);
    let ids=[...document.querySelectorAll('[data-excel-report]:checked')].map(e=>e.dataset.excelReport),tables=[...document.querySelectorAll('[data-excel-table]:checked')].map(e=>e.dataset.excelTable),sheets=[],fail=[];
    for(let id of ids){try{let p=reportData(id,f,t);sheets.push({name:p.title,rows:[[p.title],[`الفترة: ${f} — ${t}`],p.heads,...p.rows]})}catch(e){fail.push([reportTypes.find(x=>x[0]===id)?.[1]||id,e.message||String(e)])}}
    const tableMeta={customers:['name','phone','address','account','notes'],products:['name','model','chassis','engine','supplier','cost','sale','qty'],suppliers:['name','phone','nationalId','address','opening','notes'],employees:['name','phone','nationalId','address','jobTasks','notes'],guarantors:['name','phone','address','notes'],partners:['name','phone','address','share','notes'],purchases:['supplier','productName','qty','cost','total','paid','date','invoice','notes'],supplierPayments:['supplier','direction','amount','date','method','notes'],employeeTransactions:['employeeId','type','amount','date','method','notes'],stockMoves:['productName','type','qty','before','after','date','note'],trustReceipts:['type','serial','customerName','guarantorName','amount','date','dueDate','status','deliveredAt','notes','contractId'],tradeIns:['date','customerName','customerPhone','newUnitLabel','newPrice','oldModel','oldChassis','oldEngine','tradeInValue','diff','paid','remaining','payout','method','notes'],cashMoves:['type','title','category','sourceType','sourceId','method','amount','date','notes']};
    for(let k of tables){try{
        let rows=(db[k]||[]).map(x=>(tableMeta[k]||Object.keys(x)).map(key=>x[key]??''));
        sheets.push({name:({customers:'الزبائن',products:'المواد والمخزون',suppliers:'التجار',employees:'الموظفون',guarantors:'الكفلاء',partners:'المساهمون',cashMoves:'الخزينة',purchases:'المشتريات',supplierPayments:'دفعات التجار',employeeTransactions:'حركات الموظفين',stockMoves:'حركات المخزون',trustReceipts:'إيصالات الأمانة',tradeIns:'الاستبدال'})[k]||k,rows:[tableMeta[k]||['البيانات'],...rows]})
      }catch(e){fail.push([k,e.message||String(e)])}}
    if(fail.length)sheets.push({name:'ملاحظات التصدير',rows:[['الجدول','السبب'],...fail]});
    if(!sheets.length)return toast('حدد تقريرًا أو جدولًا واحدًا على الأقل',true);
    await xlsx(sheets,'تقرير مخصص');
    toast(fail.length?'تم التصدير مع ملاحظات في ورقة مستقلة':'تم إنشاء ملف Excel المخصص بنجاح')
  }catch(e){console.error('Custom Excel export failed',e);toast('تعذر إنشاء ملف Excel: '+(e.message||e),true)}}
function cloudConnectionText(z){
  if(!z||!z.connected)return 'حساب المعرض غير مسجل الدخول';
  if(!z.online)return 'لا يوجد اتصال بالإنترنت';
  if(z.serverState==='connected')return 'متصل فعليًا بخدمة Firebase';
  if(z.serverState==='error')return 'الشبكة متاحة لكن تعذر الوصول إلى Firebase';
  return 'جارٍ التحقق من الاتصال الفعلي بالسحابة'
}
function cloudPhaseText(z){
  if(!z)return 'لم تصل حالة المزامنة بعد';
  if(!z.connected)return 'حساب المعرض غير مسجل الدخول';
  if(!z.online)return 'بانتظار عودة الإنترنت — البيانات محفوظة محليًا';
  if(z.phase==='uploading'||z.busy)return 'جارٍ رفع البيانات';
  if(z.phase==='checking')return 'جارٍ فحص النسخ وحماية البيانات';
  if(z.phase==='paused'||z.protectionPaused)return 'متوقفة مؤقتًا لحماية البيانات';
  if(z.phase==='offline'||!z.online)return 'بانتظار عودة الإنترنت — البيانات محفوظة محليًا';
  if(z.phase==='error')return 'تعذر إكمال المزامنة';
  if(z.phase==='pending'||z.dirty)return 'توجد تغييرات محفوظة تنتظر المزامنة';
  if(z.phase==='synced')return 'اكتمل فحص/مزامنة البيانات';
  return z.ready?'لا توجد تغييرات بانتظار الرفع':'جارٍ التحقق من حالة النسخ'
}
function updateCloudSettingsPanel(){let z=window.nagehCloudGetStatus?window.nagehCloudGetStatus():null;if(!document.getElementById('cloudStatusTitle'))return;let set=(id,value)=>{let e=document.getElementById(id);if(e)e.textContent=value};let dot=document.getElementById('cloudStatusDot'),connDot=document.getElementById('cloudConnectionDot');let connection=cloudConnectionText(z),phase=cloudPhaseText(z);set('cloudStatusTitle',z&&z.connected?'حساب المعرض مسجل الدخول':'حساب المعرض غير مسجل الدخول');set('cloudStatusState',phase);set('cloudAccountValue',z&&z.connected?'مسجل الدخول':'غير مسجل الدخول');set('cloudConnectionValue',connection);set('cloudPhaseValue',phase);set('cloudRevisionValue',z?.revision??'غير محدد');set('cloudLastSyncValue',z?.lastSyncAt?fmtDateTime(z.lastSyncAt):'غير متاح');set('cloudInternetValue',z?.online?'متصل بالشبكة':'غير متصل بالشبكة');let internet=document.getElementById('cloudInternetValue');if(internet)internet.className=z?.online?'green':'red';set('cloudDetailValue',z?.detail||z?.serverError||'تُحدّث هذه الحالة تلقائيًا عند تغير الاتصال أو المزامنة.');if(dot)dot.className='status-dot '+(z?.serverConnected?'ok':'');if(connDot)connDot.className='status-dot '+(z?.serverConnected?'ok':'');let v=document.getElementById('cloudConnectionValue');if(v)v.className=z?.serverConnected?'green':(z?.serverState==='error'||!z?.online?'red':'mut');let p=document.getElementById('cloudPhaseValue');if(p)p.className=(z?.phase==='synced'&&!z?.dirty)?'green':(z?.phase==='error'||z?.phase==='paused'||z?.phase==='offline'?'red':'');let b=document.getElementById('cloudManualSyncBtn');if(b){b.disabled=!!z?.busy;b.textContent=z?.busy?'المزامنة قيد التنفيذ':'مزامنة البيانات الآن'}let refresh=document.getElementById('cloudRefreshBtn');if(refresh){refresh.disabled=!!window.__nagehCloudStatusProbeBusy;refresh.textContent=window.__nagehCloudStatusProbeBusy?'جارٍ اختبار الاتصال…':'اختبار الاتصال وتحديث الحالة'}}
async function refreshCloudStatusFromSettings(quiet=false){
  if(!window.nagehCloudRefreshStatus){if(!quiet)toast('وحدة المزامنة لم تكتمل تهيئتها بعد',true);return}
  window.__nagehCloudStatusProbeBusy=true;
  updateCloudSettingsPanel();
  let r=await window.nagehCloudRefreshStatus();
  window.__nagehCloudStatusProbeBusy=false;
  updateCloudSettingsPanel();
  if(!quiet)toast(r.ok?'تم التأكد من الاتصال الفعلي بخدمة Firebase':(r.message||'تعذر التأكد من الاتصال'),!r.ok);
  return r
}
function cloudSettings(){let z=window.nagehCloudGetStatus?window.nagehCloudGetStatus():{connected:false,ready:false,online:navigator.onLine,busy:false,dirty:false,serverState:'checking'};openSheet('مركز المزامنة السحابية',`<div class="cloud-settings-card"><div class="cloud-settings-icon">${I('cloud')}</div><b id="cloudStatusTitle">${z.connected?'حساب المعرض مسجل الدخول':'حساب المعرض غير مسجل الدخول'}</b><span id="cloudStatusDot" class="status-dot ${z.serverConnected?'ok':''}"></span><small id="cloudStatusState">${esc(cloudPhaseText(z))}</small></div><div class="card cloud-status-details"><div class="row between"><span>حساب المعرض</span><b id="cloudAccountValue">${z.connected?'مسجل الدخول':'غير مسجل الدخول'}</b></div><div class="row between"><span>الاتصال بخدمة Firebase</span><b id="cloudConnectionValue">${esc(cloudConnectionText(z))}</b></div><div class="row between"><span>حالة المزامنة</span><b id="cloudPhaseValue">${esc(cloudPhaseText(z))}</b></div><div class="row between"><span>رقم إصدار المزامنة</span><b id="cloudRevisionValue">${z.revision??'غير محدد'}</b></div><div class="row between"><span>آخر مزامنة ناجحة</span><b id="cloudLastSyncValue">${z.lastSyncAt?esc(fmtDateTime(z.lastSyncAt)):'غير متاح'}</b></div><div class="row between"><span>حالة الإنترنت</span><b id="cloudInternetValue" class="${z.online?'green':'red'}">${z.online?'متصل بالشبكة':'غير متصل بالشبكة'}</b></div><div class="row between"><span>تفاصيل الحالة</span><b id="cloudDetailValue">${esc(z.detail||'تُحدّث هذه الحالة تلقائيًا عند تغير الاتصال أو المزامنة.')}</b></div></div><button id="cloudManualSyncBtn" class="btn full" onclick="syncCloudFromSettings()" ${z.busy?'disabled':''}>${z.busy?'المزامنة قيد التنفيذ':'مزامنة البيانات الآن'}</button><br><br><button id="cloudRefreshBtn" class="btn out full" onclick="refreshCloudStatusFromSettings()">اختبار الاتصال وتحديث الحالة</button><p class="small mut">تم فصل حالة تسجيل الدخول عن الاتصال الفعلي بخدمة Firebase. تتحدث هذه الشاشة تلقائيًا. البيانات الأساسية تحفظ محليًا، وتُرفع عند توفر الاتصال والحساب المصرح. الصور والمرفقات في مخزن الوسائط المحلي المنفصل لا تُرفع ضمن مزامنة Firestore الحالية؛ استخدم النسخة الاحتياطية الكاملة لنقلها.</p>${btn('إدارة النسخ الاحتياطي','backupSheet()','soft full')}`);if(window.__nagehCloudPanelTimer)clearInterval(window.__nagehCloudPanelTimer);window.__nagehCloudPanelTimer=setInterval(()=>{if(!document.getElementById('cloudStatusTitle')){clearInterval(window.__nagehCloudPanelTimer);window.__nagehCloudPanelTimer=null;return}updateCloudSettingsPanel();let st=window.nagehCloudGetStatus?window.nagehCloudGetStatus():null;if(st?.connected&&st.online&&!window.__nagehCloudStatusProbeBusy&&Date.now()-(window.__nagehCloudStatusProbeAt||0)>30000){window.__nagehCloudStatusProbeAt=Date.now();refreshCloudStatusFromSettings(true)}},1200)}
async function syncCloudFromSettings(){
  if(!window.nagehCloudSyncNow)return toast('وحدة المزامنة لم تكتمل تهيئتها بعد؛ أعد فتح التطبيق',true);
  toast('جارٍ مزامنة البيانات');
  let result=await window.nagehCloudSyncNow();
  closeAll();
  cloudSettings();
  if(!result?.ok)toast(result?.message||'تعذرت المزامنة؛ راجع الاتصال وحالة الحساب',true);else toast('تمت المزامنة بنجاح')
}
function dataAudit(){
  let issues=[],collections=['customers','products','productUnits','contracts','suppliers','purchases','supplierPayments','supplierReturns','supplierSales','supplierDiscounts','employees','employeeTransactions','cashMoves','stockMoves','creditSales','creditPayments','creditDiscounts','guarantors','partners','trustReceipts','tradeIns','trash','logs'];
  let counts=collections.map(k=>[k,Array.isArray(db[k])?db[k].length:0]);
  for(let k of collections){
    if(!Array.isArray(db[k])){issues.push(`المجموعة ${k} ليست قائمة بيانات`);continue}
    let seen=new Set,dups=new Set;
    for(let x of db[k])if(x&&x.id!==undefined){let id=String(x.id);if(seen.has(id))dups.add(id);seen.add(id)}
    if(dups.size)issues.push(`تكرار معرفات في ${k}: ${dups.size}`)
  }
  let customerIds=new Set((db.customers||[]).map(x=>String(x.id))),productIds=new Set((db.products||[]).map(x=>String(x.id))),supplierIds=new Set((db.suppliers||[]).map(x=>String(x.id)));
  let missingCustomers=(db.contracts||[]).filter(c=>c.customer&&!customerIds.has(String(c.customer))&&!c.customerSnapshot).length;
  if(missingCustomers)issues.push(`عقود دون سجل زبون أو لقطة محفوظة: ${missingCustomers}`);
  let orphanUnits=(db.productUnits||[]).filter(u=>u.productId&&!productIds.has(String(u.productId))).length;
  if(orphanUnits)issues.push(`وحدات مرتبطة بمادة غير موجودة: ${orphanUnits}`);
  let orphanPurchases=(db.purchases||[]).filter(x=>x.supplier&&!supplierIds.has(String(x.supplier))).length;
  if(orphanPurchases)issues.push(`مشتريات دون تاجر مطابق: ${orphanPurchases}`);
  let knownCash={purchase:new Set((db.purchases||[]).map(x=>String(x.id))),supplierPayment:new Set((db.supplierPayments||[]).map(x=>String(x.id))),supplierSale:new Set((db.supplierSales||[]).map(x=>String(x.id))),employeeTransaction:new Set((db.employeeTransactions||[]).map(x=>String(x.id))),contractAdvance:new Set((db.contracts||[]).map(x=>String(x.id))),contractPayment:new Set((db.contracts||[]).flatMap(c=>(c.installments||[]).flatMap(i=>(i.payments||[]).map(p=>String(p.id))))),creditPayment:new Set((db.creditPayments||[]).map(x=>String(x.id))),unitSaleInitial:new Set((db.productUnits||[]).map(x=>String(x.id))),unitSalePayment:new Set((db.productUnits||[]).flatMap(u=>(u.salePayments||[]).map(p=>String(p.id)))),unitReturn:new Set((db.productUnits||[]).map(x=>String(x.id))),trade_in:new Set((db.tradeIns||[]).map(x=>String(x.id)))};
  let brokenCash=(db.cashMoves||[]).filter(m=>m.sourceType&&knownCash[m.sourceType]&&!knownCash[m.sourceType].has(String(m.sourceId))).length;
  if(brokenCash)issues.push(`حركات خزينة مرتبطة لا يظهر مصدرها في السجلات المعروفة: ${brokenCash}`);
  let total=counts.reduce((n,x)=>n+x[1],0);
  openSheet('فحص سلامة بيانات المعرض',`<div class="backup-audit-result ${issues.length?'bad':'good'}"><b>${issues.length?'تم العثور على ملاحظات تحتاج مراجعة':'لم تظهر مشكلات بنيوية في الفحص الأولي'}</b><small>الفحص للقراءة فقط — لم يتم تعديل أي سجل أو رصيد.</small></div><div class="grid2">${stat('إجمالي السجلات المفحوصة',fmt(total),'blue')}${stat('الملاحظات',fmt(issues.length),issues.length?'orange':'green')}</div><div class="card"><b>نتائج المراجعة</b>${issues.length?issues.map(x=>`<div class="audit-issue">${I('info')}<span>${esc(x)}</span></div>`).join(''):'<p class="small green">المجموعات الأساسية وروابطها الأولية تبدو سليمة.</p>'}</div><div class="card"><b>عدد السجلات حسب القسم</b>${counts.filter(x=>x[1]>0).map(([k,n])=>`<div class="row between audit-count"><span>${esc(k)}</span><b>${fmt(n)}</b></div>`).join('')||'<p class="small mut">لا توجد سجلات.</p>'}</div><p class="small mut">هذا الفحص لا يُعد تدقيقًا محاسبيًا نهائيًا ولا يعيد احتساب الأرصدة؛ يعرض مؤشرات تركيبية وروابط مفقودة فقط. راجع كل ملاحظة قبل اتخاذ أي إجراء.</p>${btn('إعادة الفحص','dataAudit()','out full')}`)
}



const MONEY_AUDIT_KEY='nageh_money_audit_v1';
function loadMoneyAuditHistory(){try{let x=JSON.parse(localStorage.getItem(MONEY_AUDIT_KEY)||'[]');return Array.isArray(x)?x:[]}catch(_){return []}}
function saveMoneyAuditHistory(arr){try{localStorage.setItem(MONEY_AUDIT_KEY,JSON.stringify(arr.slice(0,30)))}catch(_){}}
let moneyAuditDraftActual={};
function computeMoneyAudit(){
  let wallets=(typeof walletSummaryRows==='function'?walletSummaryRows():[]).map(w=>({method:w.method,balance:r(N(w.balance))}));
  let totalCash=r(sum(wallets.map(w=>w.balance)));
  let invCost=r(sum((db.products||[]).flatMap(p=>(typeof unitsForMaterial==='function'?unitsForMaterial(p.id).filter(isUnitInStock):[])).map(u=>N(u.cost))));
  let invCount=(db.products||[]).reduce((t,p)=>t+(typeof unitsForMaterial==='function'?unitsForMaterial(p.id).filter(isUnitInStock).length:0),0);
  let contractDebt=r(sum((db.contracts||[]).map(c=>Math.max(0,N(remain(c))))));
  let allLedgers=(db.customers||[]).map(u=>({u,d:ledgerData(u.id)})).filter(x=>x.d);
  let cashDebt=r(sum(allLedgers.filter(x=>x.d.balance>0.001).map(x=>N(x.d.balance))));
  let customerOverpay=r(sum(allLedgers.filter(x=>x.d.balance<-0.001).map(x=>Math.abs(N(x.d.balance)))));
  let unitOverpay=r(sum((db.productUnits||[]).map(u=>typeof unitSaleOverpayment==='function'?N(unitSaleOverpayment(u)):N(u.saleOverpayment||0))));
  let supplierBalances=(db.suppliers||[]).map(x=>supplierBalance(x.id));
  let supplierReceivable=r(sum(supplierBalances.map(x=>Math.max(0,N(x)))));
  let supplierPayable=r(sum(supplierBalances.map(x=>Math.max(0,-N(x)))));
  if(typeof autoAccrueSalaries==='function')autoAccrueSalaries(true);
  let empSummaries=(db.employees||[]).map(x=>employeeSummary(x.id));
  let empAdvances=r(sum(empSummaries.map(x=>Math.max(0,-N(x.actualNet??-x.balance)))));
  let empSalaryDue=r(sum(empSummaries.map(x=>Math.max(0,N(x.actualNet??x.salaryBalance)))));
  let totalAssets=r(totalCash+invCost+contractDebt+cashDebt+supplierReceivable+empAdvances);
  let totalLiabilities=r(supplierPayable+empSalaryDue+customerOverpay+unitOverpay);
  let netWorth=r(totalAssets-totalLiabilities);
  let liquidNet=r(totalCash-totalLiabilities);
  return {date:today(),wallets,totalCash,invCost,invCount,contractDebt,cashDebt,supplierReceivable,supplierPayable,empAdvances,empSalaryDue,customerOverpay,unitOverpay,totalAssets,totalLiabilities,netWorth,liquidNet};
}
function moneyAuditPage(){
  let a=computeMoneyAudit(),cur=esc(S().currency),hist=loadMoneyAuditHistory(),last=hist[0]||null;
  let totalActual=0,hasActualInput=false;
  a.wallets.forEach(w=>{
    if(Object.prototype.hasOwnProperty.call(moneyAuditDraftActual,w.method)&&moneyAuditDraftActual[w.method]!==''){
      totalActual=r(totalActual+N(moneyAuditDraftActual[w.method]));
      hasActualInput=true;
    }else{
      totalActual=r(totalActual+w.balance);
    }
  });
  let cashDiff=hasActualInput?r(totalActual-a.totalCash):0;
  let diffCls=Math.abs(cashDiff)<0.01?'green':cashDiff>0?'blue':'red';
  let diffLbl=Math.abs(cashDiff)<0.01?'متطابق تمامًا مع الدفتر':cashDiff>0?'زيادة نقدية عن الدفتر':'عجز نقدي عن الدفتر';
  let prevDelta=last?r(a.netWorth-N(last.netWorth)):null;
  let walletRowsHtml=a.wallets.map((w,i)=>{
    let val=Object.prototype.hasOwnProperty.call(moneyAuditDraftActual,w.method)?moneyAuditDraftActual[w.method]:'';
    let wDiff=val!==''?r(N(val)-w.balance):null;
    let dHtml=wDiff===null?'<small class="mut">—</small>':`<small class="${Math.abs(wDiff)<0.01?'green':wDiff>0?'blue':'red'} num-ltr">${wDiff>0?'+':wDiff<0?'−':''}${fmt(Math.abs(wDiff))}</small>`;
    return `<div class="tile" style="margin-bottom:8px"><div class="row between"><b>${esc(w.method)}</b><span class="num-ltr">الرصيد الدفتري: <b>${fmt(w.balance)}</b> ${cur}</span></div><div class="row between" style="gap:8px;margin-top:6px"><input class="input" type="number" step="any" placeholder="الجرد الفعلي (${esc(w.method)})" value="${esc(val)}" oninput="moneyAuditDraftActual['${esc(w.method)}']=this.value" onchange="render()" style="flex:1"><div style="min-width:78px;text-align:center">${dHtml}</div></div></div>`;
  }).join('');
  let histHtml=hist.length?hist.slice(0,10).map(h=>`<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line)"><div><b class="num-ltr">${dateStr(h.date)}</b><div class="small mut">أصول: ${fmt(h.totalAssets)} • التزامات: ${fmt(h.totalLiabilities)}</div></div><b class="num-ltr ${N(h.netWorth)>=0?'green':'red'}">${fmt(h.netWorth)} ${cur}</b></div>`).join(''):`<div class="small mut" style="text-align:center;padding:8px">لا توجد لقطات جرد محفوظة بعد.</div>`;
  page(header('جرد الأموال وصافي المركز',ib('printer','moneyAuditPreview()','معاينة وطباعة الجرد'),"go('reports')"),
  `<section class="report-hub-hero">
    <div class="report-hub-head"><div><small>صافي ما نملكه فعليًا اليوم</small><b>المركز المالي الكلي</b></div><span class="report-hub-icon">${I('wallet')}</span></div>
    <div class="report-hub-balance"><strong class="num-ltr">${a.netWorth<0?'−':''}${fmt(Math.abs(a.netWorth))}</strong><small>${cur}</small></div>
    <div class="report-hub-cash-metrics">
      <div><small>إجمالي ما نملكه</small><b class="positive num-ltr">+${fmt(a.totalAssets)}</b></div>
      <div><small>المستحق علينا</small><b class="negative num-ltr">−${fmt(a.totalLiabilities)}</b></div>
      <div><small>الصافي السائل الفوري</small><b class="num-ltr">${a.liquidNet<0?'−':''}${fmt(Math.abs(a.liquidNet))}</b></div>
    </div>
    ${prevDelta!==null?`<div class="report-hub-period"><span>مقارنة بآخر جرد (${dateStr(last.date)})</span><b class="num-ltr">${prevDelta>0?'+':prevDelta<0?'−':''}${fmt(Math.abs(prevDelta))} ${cur}</b></div>`:`<div class="report-hub-period"><span>حساب لحظي مباشر</span><span>${dateStr(a.date)}</span></div>`}
  </section>
  <div class="section green">أولًا: ما نملكه — الأصول (${fmt(a.totalAssets)} ${cur})</div>
  <div class="card">
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>النقد والمحافظ (${a.wallets.length})</span><b class="green num-ltr">${fmt(a.totalCash)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>المخزون المتاح بالتكلفة (${a.invCount} وحدة)</span><b class="num-ltr">${fmt(a.invCost)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>متبقي عقود الأقساط عند العملاء</span><b class="num-ltr">${fmt(a.contractDebt)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>متبقي مبيعات الكاش الآجل</span><b class="num-ltr">${fmt(a.cashDebt)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>مستحق لنا عند التجار والموردين</span><b class="num-ltr">${fmt(a.supplierReceivable)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0"><span>سُلف ومبالغ لدى الموظفين</span><b class="num-ltr">${fmt(a.empAdvances)} ${cur}</b></div>
  </div>
  <div class="section red">ثانيًا: المستحق علينا — الالتزامات (${fmt(a.totalLiabilities)} ${cur})</div>
  <div class="card">
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>مستحق للتجار والموردين</span><b class="red num-ltr">${fmt(a.supplierPayable)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>رواتب مرتجعة مستحقة للموظفين</span><b class="orange num-ltr">${fmt(a.empSalaryDue)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>مبالغ زائدة محصلة من العملاء (آجل)</span><b class="num-ltr">${fmt(a.customerOverpay)} ${cur}</b></div>
    <div class="row between" style="padding:6px 0"><span>مبالغ زائدة محصلة (بيع مباشر)</span><b class="num-ltr">${fmt(a.unitOverpay)} ${cur}</b></div>
  </div>
  <div class="section">الجرد الفعلي للنقد والمحافظ (مطابقة الدرج)</div>
  <div class="card">
    <div class="small mut" style="margin-bottom:8px">أدخل المبلغ الفعلي الموجود في كل محفظة الآن لمقارنته مع الرصيد الدفتري:</div>
    ${walletRowsHtml}
    ${hasActualInput?`<div class="tile" style="text-align:center;margin-top:8px"><div class="small mut">الفرق الإجمالي بين الفعلي والدفتري</div><b class="${diffCls} num-ltr" style="font-size:18px">${cashDiff>0?'+':cashDiff<0?'−':''}${fmt(Math.abs(cashDiff))} ${cur}</b><div class="small ${diffCls}">${diffLbl}</div></div>`:''}
  </div>
  <div class="grid2" style="margin:10px 0">
    ${btn('حفظ جرد اليوم','saveMoneyAuditSnapshot()','good full')}
    ${btn('معاينة وطباعة','moneyAuditPreview()','out full')}
  </div>
  <div class="section">سجل الجرود المحفوظة (${hist.length})</div>
  <div class="card">${histHtml}</div>`,true)
}
function saveMoneyAuditSnapshot(){
  let a=computeMoneyAudit(),hist=loadMoneyAuditHistory();
  hist.unshift({date:a.date,savedAt:new Date().toISOString(),totalCash:a.totalCash,invCost:a.invCost,contractDebt:a.contractDebt,cashDebt:a.cashDebt,supplierReceivable:a.supplierReceivable,empAdvances:a.empAdvances,supplierPayable:a.supplierPayable,empSalaryDue:a.empSalaryDue,totalAssets:a.totalAssets,totalLiabilities:a.totalLiabilities,netWorth:a.netWorth,liquidNet:a.liquidNet});
  saveMoneyAuditHistory(hist);
  toast('تم حفظ لقطة جرد الأموال لليوم');
  render();
}
function moneyAuditPreview(){
  let a=computeMoneyAudit(),cur=esc(S().currency);
  let row=(lbl,val,clr='',bold=false)=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid #e2e8f0;font-size:13.5px"><span style="${bold?'font-weight:700;':''}color:#334155">${lbl}</span><b dir="ltr" style="white-space:nowrap;color:${clr||'#1e293b'}">${fmt(val)} ${cur}</b></div>`;
  let html=docTop('تقرير جرد الأموال وصافي المركز المالي','—',a.date)+
    `<h3 style="text-align:right;margin:10px 0 6px;color:#087f5b">أولًا: ما نملكه (الأصول)</h3><div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff">`+
    row('النقد والمحافظ',a.totalCash,'#087f5b')+
    row(`المخزون المتاح بالتكلفة (${a.invCount} وحدة)`,a.invCost)+
    row('متبقي عقود الأقساط عند العملاء',a.contractDebt)+
    row('متبقي مبيعات الكاش الآجل',a.cashDebt)+
    row('مستحق لنا عند التجار والموردين',a.supplierReceivable)+
    row('سُلف ومبالغ لدى الموظفين',a.empAdvances)+
    row('إجمالي الأصول',a.totalAssets,'#087f5b',true)+
    `</div><h3 style="text-align:right;margin:12px 0 6px;color:#b42318">ثانيًا: المستحق علينا (الالتزامات)</h3><div style="border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff">`+
    row('مستحق للتجار والموردين',a.supplierPayable,'#b42318')+
    row('رواتب مستحقة للموظفين',a.empSalaryDue,'#b45309')+
    row('مبالغ زائدة محصلة من العملاء (آجل)',a.customerOverpay)+
    row('مبالغ زائدة محصلة (بيع مباشر)',a.unitOverpay)+
    row('إجمالي الالتزامات',a.totalLiabilities,'#b42318',true)+
    `</div><div class="report-final-box" style="border-top:4px solid ${a.netWorth>=0?'#087f5b':'#b42318'}"><div>صافي المركز المالي الكلي</div><h2 style="color:${a.netWorth>=0?'#087f5b':'#b42318'};margin:4px 0"><span dir="ltr">${a.netWorth<0?'−':''}${fmt(Math.abs(a.netWorth))}</span> ${cur}</h2><div class="small mut">الصافي السائل الفوري (النقد − الالتزامات): <b dir="ltr">${a.liquidNet<0?'−':''}${fmt(Math.abs(a.liquidNet))} ${cur}</b></div></div>`;
  preview={title:'جرد الأموال وصافي المركز المالي',returnView:'moneyAudit',returnSub:'',phone:'',html,landscape:false,kind:'moneyAudit',entityId:''};
  view='preview';sub='';closeAll();render();window.scrollTo(0,0);
}

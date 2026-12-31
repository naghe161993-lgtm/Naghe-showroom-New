function customerStatementData(id){
  let u=get('customers',id);
  if(!u)return null;
  let rows=db.contracts.filter(c=>String(c.customer)===String(id)).flatMap(c=>[...(N(c.advance)>0?[{date:c.date,amount:c.advance,kind:'مقدم العقد',item:c.item,no:c.no,method:c.advanceMethod||'نقدي',notes:`طريقة الدفع: ${c.advanceMethod||'نقدي'}${c.notes?' — '+c.notes:''}`}]:[]),...(c.installments||[]).flatMap(i=>[...(i.payments||[]).map(p=>({date:p.date,amount:p.amount,kind:'دفعة القسط رقم '+i.no,item:c.item,no:c.no,method:p.method||'نقدي',notes:`طريقة الدفع: ${p.method||'نقدي'}${p.notes?' — '+p.notes:''}`})),...(i.discountEntries||[]).map(d=>({date:d.date,amount:d.amount,kind:'خصم على القسط رقم '+i.no,item:c.item,no:c.no,notes:d.notes||'خصم من المديونية',discount:true}))])]).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  return {u,rows,total:sum(rows.filter(x=>!x.discount).map(x=>x.amount)),discountTotal:sum(rows.filter(x=>x.discount).map(x=>x.amount)),balance:sum(db.contracts.filter(c=>String(c.customer)===String(id)).map(remain))}
}
function customerStatementText(id){
  let d=customerStatementData(id);
  if(!d)return '';
  return `${BRAND}\nكشف حساب العميل\nاسم العميل: ${d.u.name}\nالهاتف: ${d.u.phone||'—'}\nتاريخ الكشف: ${dateStr(today())}\nإجمالي المدفوع نقداً: ${m(d.total)}\nإجمالي الخصومات: ${m(d.discountTotal)}\nالمتبقي على العميل: ${m(d.balance)}\n\nتفاصيل الحركات:\n${d.rows.map((x,i)=>`${i+1}. ${dateStr(x.date)} | ${x.kind} | ${x.item||''} | عقد #${x.no} | ${x.discount?'خصم −':'مبلغ '} ${m(x.amount)}${x.notes?' | '+x.notes:''}`).join('\n')||'لا توجد حركات مسجلة'}\n\n${S().waFooter||''}`
} 
async function copyCustomerStatement(id){
  let t=customerStatementText(id);
  try{await navigator.clipboard.writeText(t);toast('تم نسخ كشف الحساب')}catch(e){
    let a=document.createElement('textarea');
    a.value=t;
    document.body.append(a);
    a.select();
    document.execCommand('copy');
    a.remove();
    toast('تم نسخ كشف الحساب')
  }
}
async function shareCustomerStatement(id){
  let t=customerStatementText(id);
  try{if(navigator.share)await navigator.share({title:'كشف حساب العميل',text:t});else{await copyCustomerStatement(id);toast('تم نسخ الكشف؛ يمكنك إرساله عبر واتساب')}}catch(e){if(!isShareCancelError(e))toast('تعذرت المشاركة',true)}
}
function printCustomerStatement(id){
  let d=customerStatementData(id);
  if(!d)return;
  let w=createPrintPopup();
  if(!w)return toast('اسمح بفتح نافذة الطباعة');
  let balClr=d.balance>0?'#b42318':'#087f5b',rows=d.rows.map((x,i)=>`<tr><td>${i+1}</td><td dir="ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td>${esc(x.kind)}</td><td>${esc(x.item||'')} <span dir="ltr">#${x.no}</span></td><td>${esc(x.notes||'—')}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;color:${x.discount?'#b45309':'#087f5b'}">${x.discount?'−':'+'}${fmt(x.amount)}</b></td></tr>`).join('');
  w.document.write(`<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>كشف حساب ${esc(d.u.name)}</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;padding:20px;color:#111}h2,h3{text-align:center;margin:4px 0}.sub{text-align:center;font-size:12px;color:#475569;margin-bottom:12px}.sum{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 14px;margin:12px 0;padding:12px;background:#f3f4f6;border-radius:8px;font-size:13px}.note{font-size:12px;color:#64748b;margin:6px 0}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:7px;text-align:right;font-size:12.5px}th{background:#f1f5f9}.fin{margin-top:14px;padding:12px;border-radius:8px;background:#f8fafc;border-top:4px solid ${balClr};text-align:center;break-inside:avoid}@media print{@page{size:A4 portrait;margin:10mm}body{padding:0}}</style><h2>${esc(BRAND)}</h2><div class="sub">${esc(S().address||'قرية الشعراوي - حوش عيسى - البحيرة')} | <span dir="ltr">${esc(S().phone||'01141720035')}</span></div><h3>كشف حساب العميل</h3><div class=sum><div><b>العميل:</b> ${esc(d.u.name)}</div><div><b>الهاتف:</b> <span dir="ltr">${esc(d.u.phone||'—')}</span></div><div><b>تاريخ الكشف:</b> <span dir="ltr">${dateStr(today())}</span></div><div><b>المدفوع نقداً:</b> <b dir="ltr" style="color:#087f5b">${m(d.total)}</b></div><div><b>إجمالي الخصومات:</b> <b dir="ltr" style="color:#b45309">${m(d.discountTotal)}</b></div><div><b>المتبقي:</b> <b dir="ltr" style="color:${balClr}">${m(d.balance)}</b></div></div><div class="note">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</div><table><thead><tr><th>م</th><th>التاريخ</th><th>البيان</th><th>المادة / العقد</th><th>ملحقات</th><th>المبلغ</th></tr></thead><tbody>${rows||'<tr><td colspan=6 style="text-align:center">لا توجد حركات</td></tr>'}</tbody></table><div class="fin"><div>المتبقي النهائي على العميل</div><h2 dir="ltr" style="color:${balClr}">${m(d.balance)}</h2><div class="note">عدد الحركات: <b>${d.rows.length}</b></div></div><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script>`);
  w.document.close()
}


let cpid=null,waDraft=null,recProfilePhotoData='',recSupplierPhotoData='',recEntityPhotoData='',recEntityPhotoType='';
function lateDays(i){
  let d=Math.floor((new Date(today()+'T12:00:00')-new Date(String(i.date)+'T12:00:00'))/86400000);
  return Number.isFinite(d)&&d>0?d:0
}
function lateInfo(c){let a=(c.installments||[]).filter(i=>irem(i)>0&&islate(i));return{n:a.length,amount:sum(a.map(irem))}}
function phonesOf(u){u=u||{};return [...new Set([u.phone,...(u.phones||[])].map(x=>String(x||'').replace(/[^0-9+]/g,'')).filter(Boolean))]}
function externalLink(url){try{window.location.href=String(url)}catch(e){
    let a=document.createElement('a');
    a.href=String(url);
    a.target='_self';
    document.body.appendChild(a);
    a.click();
    a.remove()
  }}
function openWa(phone,text){
  let p=waNumber(phone);
  if(!p)return toast('رقم الهاتف غير صالح',true);
  let msg=encodeURIComponent(text||''),fallback='https://wa.me/'+p+'?text='+msg;
  try{if(/Android/i.test(navigator.userAgent||'')){
      let intent='intent://send?phone='+p+'&text='+msg+'#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url='+encodeURIComponent(fallback)+';end';
      externalLink(intent);
      setTimeout(()=>{if(document.visibilityState==='visible')externalLink(fallback)},900)
    }else{externalLink(fallback)}}catch(e){externalLink(fallback)}
}
function waChooser(u,text){
  waDraft={phones:phonesOf(u),text:text||''};
  if(!waDraft.phones.length)return toast('لا يوجد رقم هاتف مسجل لهذا الزبون',true);
  openSheet('إرسال رسالة واتساب',`<div class="card" style="margin-bottom:10px">${customerNameBlock(u,44,'اختر الرقم ثم راجع نص الرسالة')}</div>${waDraft.phones.map((p,i)=>`<div class="card row between" style="padding:11px 13px;margin-bottom:8px"><div><b class="ltr">${esc(p)}</b><div class="small mut">${i===0?'الرقم الأساسي':'رقم آخر'}</div></div><button class="btn" onclick="sendWaTo(${i})">إرسال</button></div>`).join('')}<label class="field"><span>نص الرسالة (يمكن تعديله)</span><textarea id="watext" style="min-height:130px">${esc(text||'')}</textarea></label>${btn('إرسال للرقم الأساسي','sendWaTo(0)','full')}`)
}
function sendWaTo(i){
  if(!waDraft)return;
  let p=waDraft.phones[i];
  if(!p)return;
  let t=(document.getElementById('watext')||{}).value||waDraft.text;
  openWa(p,t)
}
function dialNumber(phone){
  let p=String(phone||'').replace(/[^0-9+]/g,'');
  if(!p)return toast('رقم الهاتف غير صالح',true);
  try{externalLink('tel:'+p)}catch(e){window.location.href='tel:'+p}
}
function callChooser(u){
  let ps=phonesOf(u);
  if(!ps.length)return toast('لا يوجد رقم هاتف مسجل',true);
  if(ps.length===1)return dialNumber(ps[0]);
  openSheet('اتصال بالزبون',`<div class="card" style="margin-bottom:10px">${customerNameBlock(u,44,'اختر الرقم المطلوب الاتصال به')}</div>${ps.map((p,i)=>`<div class="card row between" style="padding:11px 13px;margin-bottom:8px"><div><b class="ltr">${esc(p)}</b><div class="small mut">${i===0?'الرقم الأساسي':'رقم آخر'}</div></div><button class="btn" onclick="dialNumber('${esc(p)}')">اتصال</button></div>`).join('')}${btn('إغلاق','closeSheet()','out full')}`)
}
function lateGroupTextForContract(contractId){
  let base=con(contractId);
  if(!base)return '';
  let u=customer(base),key=base.customer||u.id||u.name||base.id,rows=db.contracts.flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&islate(i)).map(i=>({c,i}))).filter(x=>(x.c.customer||customer(x.c).id||customer(x.c).name||x.c.id)===key);
  return `${BRAND}\nعزيزي ${u.name||''}\nإجمالي المتأخرات: ${m(sum(rows.map(x=>irem(x.i))))}\nعدد الأقساط المتأخرة: ${rows.length}\n${rows.map(({c,i})=>`${c.item||''} — قسط #${i.no}: ${m(irem(i))} — ${dateStr(i.date)}`).join('\n')}\n${S().waFooter}`
}
function lateGroupText(key){
  let rows=db.contracts.flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&islate(i)).map(i=>({c,i}))).filter(x=>(x.c.customer||customer(x.c).id||customer(x.c).name||x.c.id)===key),u=rows.length?customer(rows[0].c):{};
  return `${BRAND}\nعزيزي ${u.name||''}\nإجمالي المتأخرات: ${m(sum(rows.map(x=>irem(x.i))))}\nعدد الأقساط المتأخرة: ${rows.length}\n${rows.map(({c,i})=>`${c.item||''} — قسط #${i.no}: ${m(irem(i))} — ${dateStr(i.date)}`).join('\n')}\n${S().waFooter}`
}
function remindText(c){
  let u=customer(c),a=(c.installments||[]).filter(i=>irem(i)>0&&islate(i)).sort((x,y)=>x.date.localeCompare(y.date));
  let first=a[0];
  return `${BRAND}\nعزيزي ${u.name||''}\nتذكير ودّي بخصوص عقد: ${c.item||''}\nعدد الأقساط المتأخرة: ${a.length}\n${first?`أقدم قسط متأخر: ${dateStr(first.date)} — متأخر ${lateDays(first)} يوم\n`:''}إجمالي المتأخرات: ${m(sum(a.map(irem)))}\nالمتبقي الكلي للعقد: ${m(remain(c))}\nنرجو التكرم بالسداد في أقرب وقت، وشكراً لتعاملكم معنا.`
}
function remindSheet(id){
  let c=con(id);
  if(!c)return;
  let a=(c.installments||[]).filter(i=>irem(i)>0&&islate(i)).sort((x,y)=>x.date.localeCompare(y.date));
  if(!a.length)return toast('لا توجد أقساط متأخرة على هذا العقد');
  let u=customer(c);
  openSheet('تذكير بالتأخر',`<div class="card" style="margin-bottom:10px">${customerNameBlock(u,44,esc(c.item||''))}</div><div class="grid2">${stat('أقساط متأخرة',a.length+' قسط','red')}${stat('إجمالي المتأخر',fmt(sum(a.map(irem))),'red')}</div><div class="line"></div>${a.map(i=>`<div class="card row between" style="padding:10px 12px;margin-bottom:8px"><div><b>قسط #${i.no}</b><div class="small mut">${dateStr(i.date)} • متأخر ${lateDays(i)} يوم</div></div><b class="red">${m(irem(i))}</b></div>`).join('')}<div class="grid2">${btn('واتساب تذكير',`closeAll();waChooser(customer(con('${id}')),remindText(con('${id}')))`,'good')}${btn('اتصال',`closeAll();callChooser(customer(con('${id}')))`,'out')}</div>`)
}
function openCustomer(id){if(!id||!get('customers',id))return toast('ملف الزبون غير متاح لهذا العقد',true);cpid=id;go('customer')}
function customerProfileMenu(id){
  let u=get('customers',id);
  if(!u)return;
  openSheet(esc(u.name),option('تعديل بيانات الزبون',`closeAll();recordForm('customers','${id}')`,'edit')+option('حذف الزبون',`confirmBox('هل تريد نقل سجل الزبون إلى سلة المحذوفات؟',&quot;deleteRecord('customers','${id}')&quot;)`,'trash','red'))
}
function customerProfileSummary(id){
  let u=get('customers',id);
  if(!u)return null;
  let cs=db.contracts.filter(c=>String(c.customer)===String(u.id));
  let contractTotal=sum(cs.map(c=>c.total)),contractPaid=sum(cs.map(paid)),contractRemaining=sum(cs.map(remain));
  let la=cs.flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&islate(i)).map(i=>({c,i})));
  let lateAmount=sum(la.map(x=>irem(x.i)));
  let futureDue=cs.flatMap(c=>(c.installments||[]).filter(i=>irem(i)>0&&String(i.date||'')>=today()).map(i=>({date:i.date,amount:irem(i),c,i}))).sort((a,b)=>String(a.date).localeCompare(String(b.date)))[0];
  let contractRows=(customerStatementData(u.id)?.rows||[]).filter(x=>!x.discount);
  let lastContractPayment=[...contractRows].sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0];
  let ledger=ledgerData(u.id),cashBalance=r(ledger?.balance||0),salesDue=Math.max(0,cashBalance),customerCredit=Math.max(0,-cashBalance);
  let totalDue=r(contractRemaining+salesDue);
  let hasHistory=cs.length>0||(ledger?.sales.length||0)>0||(ledger?.payments.length||0)>0||(ledger?.discounts.length||0)>0;
  let status=la.length?(salesDue>0?'متأخرات أقساط ورصيد آجل':'متأخرات أقساط'):salesDue>0?(contractRemaining>0?'عليه أقساط ورصيد آجل':'عليه رصيد آجل'):contractRemaining>0?'عليه أقساط قائمة':customerCredit>0?'رصيد زائد لصالح الزبون':hasHistory?'خالص':'زبون جديد';
  let statusClass=la.length?'is-late':salesDue>0||contractRemaining>0?'is-debt':customerCredit>0?'is-credit':'is-ok';
  return {u,cs,contractTotal,contractPaid,contractRemaining,la,lateAmount,futureDue,lastContractPayment,ledger,cashBalance,salesDue,customerCredit,totalDue,status,statusClass,hasHistory};
}
function customerPage(){
  let d=customerProfileSummary(cpid);
  if(!d)return go('manage');
  let {u,cs,contractTotal:tot,contractPaid:pd,contractRemaining:rem,la,lateAmount:lt,futureDue,lastContractPayment,ledger,salesDue:creditDue,customerCredit,totalDue,status,statusClass}=d;
  let title=`<span class="customer-header-title">${customerAvatar(u,36)}<span>${esc(u.name)}</span></span>`;
  let headerActions=`<div class="supplier-profile-menu-wrap customer-profile-menu-wrap"><button class="ic" type="button" onclick="toggleCustomerProfileMenu(event,'${esc(u.id)}')" title="خيارات الزبون" aria-label="خيارات الزبون">${I('more')}</button>${customerProfileMenuOpen?`<div class="supplier-profile-dropdown" role="menu"><button type="button" role="menuitem" onclick="customerProfileMenuAction('edit','${esc(u.id)}')">${I('edit')}<span>تعديل بيانات الزبون</span></button><button type="button" role="menuitem" class="is-danger" onclick="customerProfileMenuAction('delete','${esc(u.id)}')">${I('trash')}<span>حذف الزبون</span></button></div>`:''}</div>`;
  let hasPhone=String(u.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0;
  let heroContacts=hasPhone?`<div class="employee-hero-contacts"><button type="button" class="merchant-circle-btn is-call is-hero-lg" onclick="event.stopPropagation();callChooser(get('customers','${u.id}'))" aria-label="اتصال بالزبون" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-hero-lg" onclick="event.stopPropagation();waChooser(get('customers','${u.id}'),customerAccountWhatsAppText('${u.id}'))" aria-label="واتساب الزبون" title="واتساب">${I('wa')}</button></div>`:'';
  let profile=`<section class="card cprof-hero cprof-hero-unified">
    <div class="cprof-hero-head"><div class="cprof-person">${customerAvatar(u,62)}<div class="cprof-person-text"><b>${esc(u.name)}</b><span class="ltr num-ltr">${esc(u.phone||'لا يوجد رقم هاتف')}</span>${u.address?`<small>${esc(u.address)}</small>`:''}<span class="customer-status ${statusClass}">${status}</span></div></div>${heroContacts}</div>
    <div class="cprof-hero-metrics is-4"><div><small>المستحقات</small><b class="num-ltr">${fmt(totalDue)}</b></div><div><small>العقود</small><b class="num-ltr">${fmt(cs.length)}</b></div><div><small>المبيعات</small><b class="num-ltr">${fmt(creditDue)}</b></div><div><small>المتأخرات</small><b class="num-ltr">${fmt(lt)}</b></div></div>
    ${customerCredit>0?`<div class="cprof-credit-note">رصيد زائد لصالح الزبون في حساب المبيعات: <b class="num-ltr">${fmt(customerCredit)} ${esc(S().currency)}</b></div>`:''}
  </section>`;
  let contractPanel=`<section class="card cprof-panel cprof-installments cprof-panel-accent">
    <div class="cprof-panel-heading"><span class="cprof-panel-icon">${I('calendar')}</span><div><b>نظام الأقساط والعقود</b><small>حساب مستقل عن المبيعات</small></div><span class="cprof-heading-count num-ltr">${fmt(cs.length)} عقد</span></div>
    <div class="cprof-metrics cprof-three cprof-metrics-accent"><div class="is-total"><small>قيمة العقود</small><b class="num-ltr">${fmt(tot)}</b></div><div class="is-paid"><small>المدفوع</small><b class="is-positive num-ltr">${fmt(pd)}</b></div><div class="${rem>0?'is-rem':'is-paid'}"><small>المتبقي</small><b class="${rem>0?'is-negative':'is-positive'} num-ltr">${fmt(rem)}</b></div></div>
    <div class="cprof-info-strip"><div><small>${I('clock')} أقرب قسط</small><b class="num-ltr">${futureDue?dateStr(futureDue.date):la.length?'توجد متأخرات':'لا يوجد'}</b>${futureDue?`<small class="num-ltr">${fmt(futureDue.amount)} ${esc(S().currency)}</small>`:''}</div><div class="${lt>0?'has-overdue':''}"><small>${I('info')} المتأخرات</small><b class="num-ltr">${fmt(lt)}</b><small class="num-ltr">${fmt(la.length)} متأخر</small></div><div><small>${I('calendar')} آخر دفعة</small><b class="num-ltr">${lastContractPayment?.date?dateStr(lastContractPayment.date):'لا توجد'}</b>${lastContractPayment?`<small class="num-ltr">${fmt(lastContractPayment.amount)} ${esc(S().currency)}</small>`:''}</div></div>
    <div class="pill-action-grid-2 cprof-pill-row"><button type="button" class="pill-action-btn" onclick="customerPayments('${u.id}')">${I('file')}<span>كشف حساب</span></button><button type="button" class="pill-action-btn is-return" onclick="startWizardFor('${u.id}')">${I('plus')}<span>إضافة عقد تقسيط</span></button></div>
    ${cs.length?`<details class="cprof-fold"><summary>عقود الزبون (${fmt(cs.length)}) <span>${I('down')}</span></summary><div class="cprof-contract-list">${cs.map(c=>{
    let li=lateInfo(c);
    return `<button type="button" class="cprof-contract-item" onclick="showContract('${c.id}')"><span class="cprof-contract-icon">${I('file')}</span><span class="cprof-contract-main"><b>${esc(c.item||'عقد تقسيط')}</b><small class="num-ltr">عقد #${esc(c.no)} • ${dateStr(c.date)}</small></span><span class="cprof-contract-balance"><small>المتبقي</small><b class="num-ltr">${fmt(remain(c))} ${esc(S().currency)}</b>${li.n?`<small class="is-negative num-ltr">${fmt(li.n)} متأخر</small>`:''}</span>${I('chev')}</button>`
  }).join('')}</div></details>`:`<div class="cprof-empty-note">لا توجد عقود تقسيط مسجلة لهذا الزبون.</div>`}
  </section>`;
  let salesPanel=creditLedgerPanel(u.id);
  let details=`<details class="card cprof-fold cprof-customer-data"><summary>${I('user')} بيانات الزبون <span>${I('down')}</span></summary><div class="cprof-data-body">${phonesOf(u).map((p,i)=>`<div class="cprof-data-row"><span>${i===0?'رقم الهاتف الأساسي':'رقم هاتف إضافي'}</span><b class="ltr num-ltr">${esc(p)}</b></div>`).join('')||'<div class="cprof-data-row"><span>الهاتف</span><b>غير مسجل</b></div>'}${u.account?`<div class="cprof-data-row"><span>الرقم القومي</span><b class="ltr num-ltr">${esc(u.account)}</b></div>`:''}${u.address?`<div class="cprof-data-row"><span>العنوان</span><b>${esc(u.address)}</b></div>`:''}${u.notes?`<div class="cprof-data-row"><span>ملاحظات</span><b>${esc(u.notes)}</b></div>`:''}</div></details>`;
  page(header(title,headerActions,"customerProfileMenuOpen=false;go('home')"),`<div class="cprof-page">${profile}${contractPanel}${salesPanel}${details}</div>`,true);
}
function customerAccountWhatsAppText(id){
  let d=customerProfileSummary(id);
  if(!d)return '';
  let {u,cs,contractTotal,contractPaid,contractRemaining,lateAmount,ledger,salesDue,customerCredit,totalDue,status}=d;
  return `${BRAND}\nملخص حساب الزبون: ${u.name}\nحالة الحساب: ${status}\n\nعقود التقسيط:\nعدد العقود: ${fmt(cs.length)}\nإجمالي العقود: ${m(contractTotal)}\nالمدفوع: ${m(contractPaid)}\nالمتبقي: ${m(contractRemaining)}\nمتأخرات الأقساط: ${m(lateAmount)}\n\nالمبيعات والتحصيلات:\nإجمالي المبيعات: ${m(ledger?.total||0)}\nالمدفوع: ${m(ledger?.paidTotal||0)}\nالخصومات: ${m(ledger?.discountTotal||0)}\nالمتبقي على المبيعات: ${m(salesDue)}\n${customerCredit?`رصيد زائد لصالح الزبون: ${m(customerCredit)}\n`:''}\nإجمالي المستحقات: ${m(totalDue)}\n${S().waFooter||''}`;
}

function cleanStmtNote(note){
  let n=String(note||'').trim();
  if(!n)return '—';
  n=n.replace(/^طريقة الدفع:\s*نقدي\s*[—\-–]\s*(?=(?:نقدي|تحويل|فودافون|انستا|بنك|كاش))/i,'').replace(/^طريقة الدفع:\s*(تحويل[^—\-–]+)\s*[—\-–]\s*\1/i,'$1').trim();
  return n||'—'
}
function openCustomerInstallmentsPreview(id,autoAction=''){
  let d=customerStatementData(id);
  if(!d)return;
  let balClr=d.balance>0?'#b42318':'#087f5b',contractKeys=[...new Set(d.rows.map(x=>`${x.item||''}||${x.no||''}`))],singleCon=contractKeys.length===1?d.rows[0]:null;
  let body=d.rows.map((x,i)=>`<tr><td class="num-ltr" style="text-align:center">${i+1}</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td style="text-align:right;white-space:normal">${esc(x.kind)}</td>${singleCon?'':`<td style="text-align:right;white-space:normal">${esc(x.item||'')} <span class="num-ltr">#${esc(x.no)}</span></td>`}<td style="text-align:right;white-space:normal">${esc(cleanStmtNote(x.notes))}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${x.discount?'#b45309':'#087f5b'}">${x.discount?'−':'+'}${fmt(x.amount)}</b></td></tr>`).join('');
  let tblHead=singleCon?`<table style="table-layout:fixed;width:100%"><colgroup><col style="width:6%"><col style="width:16%"><col style="width:24%"><col style="width:36%"><col style="width:18%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:right">البيان</th><th style="text-align:right">ملاحظات / طريقة الدفع</th><th style="text-align:center">المبلغ</th></tr></thead>`:`<table style="table-layout:fixed;width:100%"><colgroup><col style="width:6%"><col style="width:14%"><col style="width:18%"><col style="width:20%"><col style="width:27%"><col style="width:15%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:right">البيان</th><th style="text-align:right">المادة / العقد</th><th style="text-align:right">ملاحظات</th><th style="text-align:center">المبلغ</th></tr></thead>`;
  let html=docTop('كشف حساب الأقساط','—',today())+`<div class="tile trader-report-grid2"><div><b>العميل:</b> ${esc(d.u.name)}</div><div><b>الهاتف:</b> <span class="num-ltr">${esc(d.u.phone||'—')}</span></div>${singleCon?`<div style="grid-column:1 / -1"><b>المادة / العقد:</b> ${esc(singleCon.item||'')} <span class="num-ltr">#${esc(singleCon.no)}</span></div>`:''}<div><b>المدفوع نقداً:</b> <b style="color:#087f5b;unicode-bidi:isolate">${m(d.total)}</b></div><div><b>إجمالي الخصومات:</b> <b style="color:#b45309;unicode-bidi:isolate">${m(d.discountTotal)}</b></div></div><div class="small mut" style="margin:6px 0 4px">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</div>${tblHead}<tbody>${body||`<tr><td colspan="${singleCon?5:6}" style="text-align:center">لا توجد حركات مسجلة</td></tr>`}</tbody></table><div class="report-final-box" style="border-top:4px solid ${balClr}"><div>المتبقي النهائي على العميل</div><h2 style="color:${balClr};margin:4px 0"><span dir="ltr" style="display:inline-block">${fmt(Math.abs(d.balance))}</span> ${esc(S().currency)}</h2><div class="small mut" style="margin-top:4px">عدد الحركات: <b class="num-ltr">${d.rows.length}</b></div></div>`;
  preview={title:'كشف حساب الأقساط — '+d.u.name,returnView:'customer',returnSub:id,phone:d.u.phone||'',html,landscape:false,kind:'customerInstallmentsStatement',entityId:id};
  try{history.pushState({nagehCustomerPreview:true},'')}catch(_){/* history API may be restricted */}
  view='preview';
  sub='';
  closeAll();
  render();
  window.scrollTo(0,0);
  if(autoAction==='pdf')setTimeout(()=>waPdf(),140);else if(autoAction==='img')setTimeout(()=>imagePreview(),140)
}
function openCustomerLedgerPreview(id,autoAction=''){
  let d=ledgerData(id);
  if(!d)return;
  let balClr=d.balance>0?'#b42318':'#087f5b',rows=[...d.sales.map(x=>({...x,kind:'بيع',amount:x.total,detail:`${x.item} (${x.qty} × ${fmt(x.unitPrice)})`})),...d.payments.map(x=>({...x,kind:'دفعة',detail:`${x.method||'نقدي'}${x.notes?' — '+x.notes:''}`})),...d.discounts.map(x=>({...x,kind:'خصم',detail:x.notes||'خصم من المديونية'}))].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  let body=rows.map((x,i)=>{
    let sign=x.kind==='دفعة'||x.kind==='خصم'?'−':'+',clr=x.kind==='دفعة'?'#087f5b':x.kind==='خصم'?'#b45309':'#1d4ed8';
    return `<tr><td class="num-ltr" style="text-align:center">${i+1}</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(x.date)}</td><td style="text-align:center;white-space:nowrap">${esc(x.kind)}</td><td style="text-align:right;white-space:normal">${esc(x.detail||'—')}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${clr}">${sign}${fmt(x.amount)}</b></td></tr>`
  }).join('');
  let html=docTop('كشف حساب المبيعات والتحصيلات','—',today())+`<div class="tile trader-report-grid2"><div><b>العميل:</b> ${esc(d.u.name)}</div><div><b>الهاتف:</b> <span class="num-ltr">${esc(d.u.phone||'—')}</span></div><div><b>إجمالي المبيعات:</b> <b style="color:#1d4ed8;unicode-bidi:isolate">${m(d.total)}</b></div><div><b>المدفوع نقداً:</b> <b style="color:#087f5b;unicode-bidi:isolate">${m(d.paidTotal)}</b></div><div><b>الخصومات:</b> <b style="color:#b45309;unicode-bidi:isolate">${m(d.discountTotal)}</b></div><div><b>المتبقي:</b> <b style="color:${balClr};unicode-bidi:isolate">${m(d.balance)}</b></div></div><div class="small mut" style="margin:6px 0 4px">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</div><table style="table-layout:fixed;width:100%"><colgroup><col style="width:6%"><col style="width:15%"><col style="width:11%"><col style="width:50%"><col style="width:18%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:center">النوع</th><th style="text-align:right">البيان</th><th style="text-align:center">المبلغ</th></tr></thead><tbody>${body||'<tr><td colspan="5" style="text-align:center">لا توجد حركات مسجلة</td></tr>'}</tbody></table><div class="report-final-box" style="border-top:4px solid ${balClr}"><div>المتبقي النهائي على العميل</div><h2 style="color:${balClr};margin:4px 0"><span dir="ltr" style="display:inline-block">${fmt(Math.abs(d.balance))}</span> ${esc(S().currency)}</h2><div class="small mut" style="margin-top:4px">عدد الحركات: <b class="num-ltr">${rows.length}</b></div></div>`;
  preview={title:'كشف حساب المبيعات والتحصيلات — '+d.u.name,returnView:'customer',returnSub:id,phone:d.u.phone||'',html,landscape:false,kind:'customerLedgerStatement',entityId:id};
  try{history.pushState({nagehCustomerPreview:true},'')}catch(_){/* history API may be restricted */}
  view='preview';
  sub='';
  closeAll();
  render();
  window.scrollTo(0,0);
  if(autoAction==='pdf')setTimeout(()=>waPdf(),140);else if(autoAction==='img')setTimeout(()=>imagePreview(),140)
}
function customerPayments(id){
  let d=customerStatementData(id);
  if(!d)return;
  openSheet('كشف حساب الأقساط — '+esc(d.u.name),`<div class="card">${customerNameBlock(d.u,48,'كشف حساب الأقساط والمدفوعات')}</div><div class="card hero ledger-hero-card" style="text-align:right"><div class="small" style="display:block">إجمالي المدفوع نقداً</div><div class="big ledger-v-paid" style="display:block;margin-top:2px;unicode-bidi:isolate">${fmt(d.total)} ${esc(S().currency)}</div><div class="small ledger-v-disc" style="display:block;margin-top:6px;unicode-bidi:isolate">إجمالي الخصومات: ${fmt(d.discountTotal)} ${esc(S().currency)}</div><div class="small" style="display:block;margin-top:4px;color:rgba(255,255,255,.92);unicode-bidi:isolate">${fmt(d.rows.length)} حركة حساب • المتبقي ${fmt(d.balance)} ${esc(S().currency)}</div></div><div class="ledger-circle-actions is-4"><button type="button" class="ledger-circle-item" onclick="waChooser(get('customers','${id}'),customerStatementText('${id}'))"><span class="merchant-circle-btn is-wa is-ledger-lg">${I('wa')}</span><small>واتساب</small></button><button type="button" class="ledger-circle-item" onclick="openCustomerInstallmentsPreview('${id}','pdf')"><span class="merchant-circle-btn is-wa is-ledger-lg">${I('wa')}</span><small>واتساب PDF</small></button><button type="button" class="ledger-circle-item" onclick="openCustomerInstallmentsPreview('${id}','img')"><span class="merchant-circle-btn is-wa is-ledger-lg">${I('wa')}</span><small>واتساب صورة</small></button><button type="button" class="ledger-circle-item" onclick="printCustomerStatement('${id}')"><span class="merchant-circle-btn is-call is-ledger-lg">${I('printer')}</span><small>طباعة</small></button></div><div class="small mut" style="margin-bottom:8px">تفاصيل الدفعات والخصومات مرتبة بالتاريخ. الخصم ليس مبلغاً تم تحصيله.</div>${d.rows.map(x=>`<div class="card ledger-move-card ${x.discount?'is-disc-mv':'is-pay-mv'}"><div class="move-card-row-top"><b class="${x.discount?'orange':''}">${esc(x.kind)}</b><b class="${x.discount?'orange':'green'} num-ltr">${x.discount?'−':''}${fmt(x.amount)} ${esc(S().currency)}</b></div><div class="small mut num-ltr">${esc(x.item||'')} • عقد #${esc(x.no)} • ${dateStr(x.date)}</div>${x.notes?`<div class="small mut">ملحقات / ملاحظات: ${esc(x.notes)}</div>`:''}</div>`).join('')||empty('لا توجد حركات مسجلة لهذا الزبون','money')}`)
}
function addCustomerPhotos(){pickImage(async id=>{let u=get('customers',cpid);if(!u)return;u.photos=[...(u.photos||[]),id];save();render();toast('تم حفظ الصورة')})}
function delCustomerPhoto(id){let u=get('customers',cpid);if(!u)return;u.photos=(u.photos||[]).filter(x=>x!==id);save();mediaDel(id);render()}

const AR_DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],AR_MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function dateAr(s){
  let d=new Date(String(s||'')+'T12:00:00');
  if(!Number.isFinite(d.getTime()))return '';
  return `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`
}
function setBuyDate(n){let v=n===0?today():addDate(today(),'daily',n),el=document.getElementById('cdate');if(el){el.value=v;dateLabel()}}
function dateLabel(){
  let v=V('cdate'),el=document.getElementById('datelabel');
  if(!v){if(el)el.textContent='اختر تاريخ الشراء';return}
  draft.date=v;
  if(el)el.textContent=dateAr(v)+(draft.period?' — أول قسط: '+dateAr(addDate(v,draft.period,draft.repeat||1)):'')
}
function setDraftPriceMode(mode){
  if(!draft)return;
  capture();
  let prev=draft.priceMode||'fixed',cost=N(draft.cost),loading=N(draft.loading),prevTotal=N(draft.total);
  if(prev===mode)return;
  if(mode==='direct'){
    draft.total=r(prev==='percent'?cost+cost*loading/100:prev==='fixed'?cost+loading:prevTotal);
    draft.cost=r(cost);
    draft.loadingType='fixed';
    draft.loading=r(Math.max(0,draft.total-draft.cost))
  }else if(mode==='percent'){
    let loadAmt=prev==='direct'?Math.max(0,prevTotal-cost):prev==='fixed'?loading:r(cost*loading/100);
    draft.cost=r(cost);
    draft.loadingType='percent';
    draft.loading=cost>0?r(loadAmt*100/cost):0;
    draft.total=r(draft.cost+draft.cost*draft.loading/100)
  }else{
    let loadAmt=prev==='direct'?Math.max(0,prevTotal-cost):prev==='percent'?r(cost*loading/100):loading;
    draft.cost=r(cost);
    draft.loadingType='fixed';
    draft.loading=r(loadAmt);
    draft.total=r(draft.cost+draft.loading)
  }
  draft.priceMode=mode;
  render()
}
function updatePricePreview(){
  if(!draft)return;
  capture();
  let pm=draft.priceMode||'fixed',set=(id,v)=>{let e=document.getElementById(id);if(e)e.textContent=m(v)};
  if(pm==='direct'){draft.total=r(N(draft.total));set('cprice',draft.total);set('totalcalc',draft.total)}else{
    let loadAmt=pm==='percent'?r(N(draft.cost)*N(draft.loading)/100):r(N(draft.loading));
    draft.total=r(N(draft.cost)+loadAmt);
    set('cprice',draft.cost);
    set('cload',loadAmt);
    set('totalcalc',draft.total);
    let lbl=document.getElementById('cloadlbl');
    if(lbl)lbl.textContent='التحميل'+(pm==='percent'?' ('+fmt(draft.loading)+'%)':'')
  }
}
function startWizardFor(custId){startWizard();if(!draft)return;draft.customer=custId;step=1;render();window.scrollTo(0,0)}
function addDraftDocs(){pickImage(async id=>{draft.docs=[...(draft.docs||[]),id];refreshPhotoGrid(draft.docs,'addDraftDocs','delDraftDoc')})}
function delDraftDoc(id){draft.docs=(draft.docs||[]).filter(x=>x!==id);mediaDel(id);refreshPhotoGrid(draft.docs,'addDraftDocs','delDraftDoc')}

function addContractDocs(){
  let c=con(cid);
  if(!c)return;
  pickImage(async id=>{c.docs=[...(c.docs||[]),id];save();render();toast('تم حفظ صورة المستند')})
}
function delContractDoc(id){let c=con(cid);if(!c)return;c.docs=(c.docs||[]).filter(x=>x!==id);save();mediaDel(id);render()}

// حساب المبيعات الآجلة المستقل عن عقود الأقساط — متوافق مع بيانات الإصدار 2.4
function ledgerSales(id){return (db.creditSales||[]).filter(x=>x.customerId===id).sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
function ledgerPayments(id){return (db.creditPayments||[]).filter(x=>x.customerId===id).sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
function ledgerDiscounts(id){return (db.creditDiscounts||[]).filter(x=>x.customerId===id).sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
function ledgerData(id){
  let u=get('customers',id);
  if(!u)return null;
  let sales=ledgerSales(id),payments=ledgerPayments(id),discounts=ledgerDiscounts(id),total=sum(sales.map(x=>x.total)),paidTotal=sum(payments.map(x=>x.amount)),discountTotal=sum(discounts.map(x=>x.amount));
  return {u,sales,payments,discounts,total,paidTotal,discountTotal,balance:r(total-paidTotal-discountTotal)}
}
function creditLedgerPanel(id){
  let d=ledgerData(id);
  if(!d)return '';
  let balanceLabel=d.balance<0?'رصيد زائد':'المتبقي';
  let balanceValue=Math.abs(d.balance);
  return `<section class="card cprof-panel cprof-sales cprof-panel-accent is-sales-panel">
  <div class="cprof-panel-heading"><span class="cprof-panel-icon">${I('wallet')}</span><div><b>حساب المبيعات والتحصيلات</b><small>مبيعات نقداً أو على الحساب</small></div><span class="cprof-heading-count num-ltr">${fmt(d.sales.length)} بيع</span></div>
  <div class="cprof-metrics cprof-four cprof-metrics-accent is-compact-4"><div class="is-total"><small>المبيعات</small><b class="num-ltr">${fmt(d.total)}</b></div><div class="is-paid"><small>المدفوع</small><b class="is-positive num-ltr">${fmt(d.paidTotal)}</b></div><div class="is-disc"><small>الخصومات</small><b class="is-warning num-ltr">${fmt(d.discountTotal)}</b></div><div class="${d.balance>0?'is-rem':'is-paid'}"><small>${balanceLabel}</small><b class="${d.balance>0?'is-negative':'is-positive'} num-ltr">${fmt(balanceValue)}</b></div></div>
  <div class="pill-action-grid-3 cprof-pill-row"><button type="button" class="pill-action-btn is-return" onclick="ledgerSaleForm('${id}')">${I('plus')}<span>تسجيل بيع</span></button><button type="button" class="pill-action-btn" onclick="ledgerPaymentForm('${id}')">${I('money')}<span>تسجيل دفعة</span></button><button type="button" class="pill-action-btn" onclick="ledgerStatement('${id}')">${I('file')}<span>كشف حساب</span></button></div>
  <div class="pill-action-grid-2 cprof-pill-row-sm"><button type="button" class="pill-action-btn is-disc" onclick="ledgerDiscountForm('${id}')">${I('tag')}<span>تسجيل خصم</span></button><button type="button" class="pill-action-btn is-return" onclick="waChooser(get('customers','${id}'),ledgerText('${id}'))">${I('wa')}<span>إرسال واتساب</span></button></div>
</section>`
}
function ledgerPaymentForm(id){
  let d=ledgerData(id);
  if(!d)return;
  openSheet('تسجيل دفعة من العميل',`<div class="tile">المتبقي الحالي: <b class="red">${m(d.balance)}</b></div>${field('lpamount','المبلغ','','number','المبلغ المدفوع')}${field('lpdate','تاريخ الدفع',today(),'date','تاريخ الدفع')}${paymentMethodField('lpmethod','نقدي')}${field('lpnotes','ملاحظات','','textarea','ملاحظات')}${btn('حفظ الدفعة',`saveLedgerPayment('${id}')`,'full')}`)
}
function ledgerDiscountForm(id){
  let d=ledgerData(id);
  if(!d)return;
  if(d.balance<=0)return toast('لا توجد مديونية متبقية لإضافة خصم');
  openSheet('تسجيل خصم على مبيعات الكاش',`<div class="tile">المتبقي الحالي: <b class="red">${m(d.balance)}</b><p class="small mut">الخصم يخفض الدين فقط ولا يُضاف إلى الخزينة ولا يُحسب كدفعة.</p></div>${field('ldamount','قيمة الخصم','','number','مبلغ الخصم')}${field('lddate','تاريخ الخصم',today(),'date','تاريخ الخصم')}${field('ldnotes','سبب الخصم / ملاحظات','','textarea','ملاحظات (اختياري)')}${btn('حفظ الخصم',`saveLedgerDiscount('${id}')`,'discount-action full')}`)
}
function saveLedgerDiscount(id){
  let d=ledgerData(id),amount=r(N(V('ldamount'))),date=V('lddate')||today();
  if(!d||amount<=0||amount>d.balance+0.001||!date)return toast('قيمة الخصم غير صحيحة أو تتجاوز المديونية',true);
  let x={id:uid(),customerId:id,amount,date,notes:V('ldnotes').trim(),createdAt:Date.now()};
  db.creditDiscounts=db.creditDiscounts||[];
  db.creditDiscounts.push(x);
  if(!save()){db.creditDiscounts=db.creditDiscounts.filter(z=>z.id!==x.id);return}
  log('خصم مبيعات كاش',get('customers',id)?.name||'',amount,'خصومات العملاء');
  closeAll();
  render();
  toast('تم تسجيل الخصم وخفض الدين دون إضافة للخزينة')
}
function ledgerDiscountEditForm(discountId){
  let x=(db.creditDiscounts||[]).find(z=>String(z.id)===String(discountId));
  if(!x)return toast('سجل الخصم غير موجود',true);
  openSheet('تعديل خصم مبيعات الكاش',`${field('ledamount','قيمة الخصم',x.amount,'number')}${field('leddate','تاريخ الخصم',x.date,'date')}${field('lednotes','سبب الخصم / ملاحظات',x.notes||'','textarea')}${btn('حفظ التعديلات',`updateLedgerDiscount('${x.id}')`,'full')}`)
}
function updateLedgerDiscount(discountId){
  let x=(db.creditDiscounts||[]).find(z=>String(z.id)===String(discountId));
  if(!x)return toast('سجل الخصم غير موجود',true);
  let amount=r(N(V('ledamount'))),date=V('leddate')||today(),d=ledgerData(x.customerId);
  if(amount<=0||amount>x.amount+d.balance+0.001||!date)return toast('قيمة الخصم الجديدة تتجاوز المديونية المتاحة',true);
  let old=structuredClone(x);
  Object.assign(x,{amount,date,notes:V('lednotes').trim()});
  if(!save()){Object.assign(x,old);return}
  log('تعديل خصم مبيعات كاش',get('customers',x.customerId)?.name||'',amount-old.amount,'خصومات العملاء');
  closeAll();
  render();
  toast('تم تعديل الخصم دون التأثير على الخزينة')
}
function deleteLedgerDiscount(discountId){
  let x=(db.creditDiscounts||[]).find(z=>String(z.id)===String(discountId));
  if(!x)return toast('سجل الخصم غير موجود',true);
  confirmBox('حذف هذا الخصم من حساب العميل؟ لن يتغير رصيد الخزينة.',`confirmDeleteLedgerDiscount('${x.id}')`)
}
function confirmDeleteLedgerDiscount(discountId){
  let x=(db.creditDiscounts||[]).find(z=>String(z.id)===String(discountId));
  if(!x)return toast('سجل الخصم غير موجود',true);
  let old=(db.creditDiscounts||[]).slice();
  db.creditDiscounts=db.creditDiscounts.filter(z=>String(z.id)!==String(discountId));
  if(!save()){db.creditDiscounts=old;return}
  log('حذف خصم مبيعات كاش',get('customers',x.customerId)?.name||'',-x.amount,'التعديلات');
  closeAll();
  render();
  toast('تم حذف الخصم وإعادة حساب المديونية')
}
function saveLedgerPaymentLegacy(id){
  let amount=N(V('lpamount')),date=V('lpdate')||today(),d=ledgerData(id);
  if(!d||amount<=0)return toast('أدخل مبلغاً صحيحاً',true);
  if(amount>d.balance+0.001)return toast('المبلغ أكبر من المتبقي على العميل',true);
  let payment={id:uid(),customerId:id,amount,date,notes:V('lpnotes').trim(),method:normalizePaymentMethod(V('lpmethod')),createdAt:Date.now()};
  db.creditPayments.push(payment);
  syncIncomeMove('creditPayment',payment.id,{title:'تحصيل مبيعات كاش — '+(get('customers',id)?.name||''),amount:payment.amount,date:payment.date,notes:methodNote(payment.method,payment.notes)});
  if(!save())return;
  log('دفعة مبيعات آجلة',get('customers',id)?.name||'',amount,'المبيعات الآجلة');
  closeAll();
  render();
  toast('تم تسجيل الدفعة وتحديث الحساب')
}
function ledgerText(id){
  let d=ledgerData(id);
  if(!d)return '';
  let lines=[`${BRAND}`,`كشف حساب المبيعات والتحصيلات`, `العميل: ${d.u.name}`,`الهاتف: ${d.u.phone||'—'}`,``, `المبيعات:`,...d.sales.map((x,i)=>`${i+1}. ${dateStr(x.date)} — ${x.item} — ${x.qty} × ${m(x.unitPrice)} = ${m(x.total)}`),`إجمالي المبيعات: ${m(d.total)}`,``,`الدفعات النقدية:`,...d.payments.map((x,i)=>`${i+1}. ${dateStr(x.date)} — ${m(x.amount)} — ${x.method||'نقدي'}${x.notes?' — '+x.notes:''}`),`إجمالي المسدد نقداً: ${m(d.paidTotal)}`,``,`الخصومات:`,...d.discounts.map((x,i)=>`${i+1}. ${dateStr(x.date)} — خصم ${m(x.amount)}${x.notes?' — '+x.notes:''}`),`إجمالي الخصومات: ${m(d.discountTotal)}`,`المتبقي: ${m(d.balance)}`,``,S().waFooter||''];
  return lines.join('\n')
}
function ledgerStatement(id){
  let d=ledgerData(id);
  if(!d)return;
  let rows=[...d.sales.map(x=>({...x,kind:'بيع',amount:x.total,detail:`${x.item} (${x.qty} × ${m(x.unitPrice)})`})),...d.payments.map(x=>({...x,kind:'دفعة',detail:`${x.method||'نقدي'}${x.notes?' — '+x.notes:''}`})),...d.discounts.map(x=>({...x,kind:'خصم',detail:x.notes||'خصم من المديونية'}))].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  openSheet('كشف حساب المبيعات والتحصيلات — '+esc(d.u.name),`<div class="card">${customerNameBlock(d.u,48,'كشف حساب المبيعات والتحصيلات')}</div><div class="card hero ledger-hero-card"><div class="grid2 center"><div><div class="small">إجمالي المبيعات</div><b class="big num-ltr ledger-v-total">${fmt(d.total)}</b></div><div><div class="small">المدفوع نقداً</div><b class="big num-ltr ledger-v-paid">${fmt(d.paidTotal)}</b></div><div><div class="small">الخصومات</div><b class="big num-ltr ledger-v-disc">${fmt(d.discountTotal)}</b></div><div><div class="small">المتبقي</div><b class="big num-ltr ${d.balance>0?'ledger-v-due':'ledger-v-paid'}">${fmt(d.balance)}</b></div></div></div><div class="ledger-circle-actions is-4"><button type="button" class="ledger-circle-item" onclick="waChooser(get('customers','${id}'),ledgerText('${id}'))"><span class="merchant-circle-btn is-wa is-ledger-lg">${I('wa')}</span><small>واتساب</small></button><button type="button" class="ledger-circle-item" onclick="openCustomerLedgerPreview('${id}','pdf')"><span class="merchant-circle-btn is-wa is-ledger-lg">${I('wa')}</span><small>واتساب PDF</small></button><button type="button" class="ledger-circle-item" onclick="openCustomerLedgerPreview('${id}','img')"><span class="merchant-circle-btn is-wa is-ledger-lg">${I('wa')}</span><small>واتساب صورة</small></button><button type="button" class="ledger-circle-item" onclick="printLedger('${id}')"><span class="merchant-circle-btn is-call is-ledger-lg">${I('printer')}</span><small>طباعة</small></button></div><div class="section">تفاصيل الحركة (${fmt(rows.length)})</div>${rows.map(x=>{
    let mvCls=x.kind==='بيع'?'is-sale-mv':x.kind==='دفعة'?'is-pay-mv':'is-disc-mv',editAct=x.kind==='بيع'?`ledgerSaleEditForm('${x.id}')`:x.kind==='دفعة'?`ledgerPaymentEditForm('${x.id}')`:`ledgerDiscountEditForm('${x.id}')`,delAct=x.kind==='بيع'?`deleteLedgerSale('${x.id}')`:x.kind==='دفعة'?`deleteLedgerPayment('${x.id}')`:`deleteLedgerDiscount('${x.id}')`,valCls=x.kind==='دفعة'?'green':x.kind==='خصم'?'discount-value':'blue',valSign=x.kind==='دفعة'?'−':x.kind==='خصم'?'−':'';
    return `<div class="card ledger-move-card ${mvCls} ${x.kind==='خصم'?'discount-movement':''}"><div class="move-card-row-top"><b class="${x.kind==='خصم'?'discount-value':''}">${x.kind}: ${esc(x.detail)}</b><b class="${valCls} num-ltr">${valSign}${fmt(x.amount)} ${esc(S().currency)}</b></div><div class="move-card-row-meta"><div class="small mut move-meta-text">${dateStr(x.date)}${x.kind==='دفعة'?' • طريقة الدفع: '+esc(x.method||'نقدي'):''}${x.notes?' • '+esc(x.notes):''}</div><div class="move-icon-actions"><button type="button" class="move-icon-btn" onclick="${editAct}" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="${delAct}" aria-label="حذف" title="حذف">${I('trash')}</button></div></div></div>`
  }).join('')||empty('لا توجد مبيعات أو دفعات أو خصومات مسجلة','money')}`)
}
function callCashCustomer(customerId){
  let u=get('customers',customerId);
  if(!u)return toast('بيانات العميل غير موجودة',true);
  let phone=String(u.phone||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[^0-9+]/g,'').replace(/(?!^)\+/g,'');
  if(!phone)return toast('لا يوجد رقم هاتف مسجل لهذا العميل',true);
  window.location.href='tel:'+phone
}
function cashDebtsPage(){
  let rows=(db.customers||[]).map(u=>({u,d:ledgerData(u.id)})).filter(x=>x.d&&x.d.balance>0.001).sort((a,b)=>b.d.balance-a.d.balance);
  let total=sum(rows.map(x=>x.d.balance)),sales=sum(rows.map(x=>x.d.total)),paid=sum(rows.map(x=>x.d.paidTotal)),discounts=sum(rows.map(x=>x.d.discountTotal));
  let q=globalSearchNorm(query),visible=rows.filter(x=>globalSearchNorm([x.u.name,x.u.phone,x.u.address,x.u.notes].join(' ')).includes(q));
  let summary=`<section class="cash-debt-summary"><div class="cash-debt-summary-head"><span>${I('money')}</span><div><b>متابعة مديونيات مبيعات الكاش</b><small>العملاء الذين لديهم رصيد مستحق من المبيعات النقدية الآجلة</small></div></div><div class="cash-debt-total"><small>إجمالي المبالغ المتبقية</small><strong>${fmt(total)} ${esc(S().currency)}</strong><b>${fmt(rows.length)} عميل لديهم مديونية</b></div><div class="cash-debt-summary-grid"><div><small>إجمالي المبيعات</small><b>${fmt(sales)}</b></div><div><small>المسدد نقدًا</small><b class="green num-ltr" style="color:#86EFAC!important">${fmt(paid)}</b></div><div><small>الخصومات</small><b class="purple">${fmt(discounts)}</b></div></div></section>`;
  let cards=visible.map(({u,d})=>`<article class="cash-debt-card card" onclick="openCustomer('${esc(u.id)}')"><div class="cash-debt-card-top"><div class="cash-debt-person">${customerAvatar(u,56)}<div><b>${esc(u.name)}</b><small class="ltr">${esc(u.phone||'بدون هاتف')}</small><small>${fmt(d.sales.length)} عمليات بيع مسجلة</small></div></div><div class="cash-debt-amount"><strong>${fmt(d.balance)}</strong><small>المتبقي المستحق</small></div></div><div class="cash-debt-metrics"><div><small>المبيعات</small><b>${fmt(d.total)}</b></div><div><small>المسدد</small><b class="green">${fmt(d.paidTotal)}</b></div><div><small>الخصم</small><b class="purple">${fmt(d.discountTotal)}</b></div></div><div class="cash-debt-actions"><button class="chip call-action" onclick="event.stopPropagation();callCashCustomer('${esc(u.id)}')" ${String(u.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'')?'':'disabled'}>${I('phone')}<span>اتصال</span></button><button class="chip" onclick="event.stopPropagation();ledgerStatement('${esc(u.id)}')">كشف الحساب</button><button class="chip cash-debt-collect" onclick="event.stopPropagation();ledgerPaymentForm('${esc(u.id)}')">${I('plus')}<span>دفعة</span></button><button class="chip discount-action-chip" onclick="event.stopPropagation();ledgerDiscountForm('${esc(u.id)}')">${I('plus')}<span>خصم</span></button></div></article>`).join('');
  page(header('مديونيات مبيعات الكاش','',"go('home')"),`${summary}<input class="search" placeholder="ابحث باسم العميل أو الهاتف أو العنوان" value="${esc(query)}" oninput="query=this.value;render()"><div class="section cash-debt-section-title">العملاء أصحاب المديونيات (${visible.length})</div>${cards||empty(query?'لا توجد نتائج مطابقة للبحث':'لا توجد مديونيات في مبيعات الكاش','users','ستظهر هنا أسماء العملاء بمجرد تسجيل شراء على الحساب وبقاء مبلغ مستحق.')}`,true)
}
function ledgerSaleEditFormLegacy(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية الشراء غير موجودة',true);
  openSheet('تعديل عملية بيع على الحساب',`${field('lesitem','اسم المنتج / البيان',x.item)}<div class="grid2">${field('lesqty','الكمية',x.qty,'number')}${field('lesprice','سعر الوحدة',x.unitPrice,'number')}</div>${field('lesdate','التاريخ',x.date,'date')}${field('lesnotes','ملاحظات',x.notes||'','textarea')}${btn('حفظ التعديلات',`updateLedgerSale('${x.id}')`,'full')}`)
}
function updateLedgerSaleLegacy(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية الشراء غير موجودة',true);
  let item=V('lesitem').trim(),qty=N(V('lesqty')),price=N(V('lesprice')),date=V('lesdate')||today();
  if(!item||qty<=0||price<=0)return toast('أدخل الصنف والكمية والسعر بشكل صحيح',true);
  let d=ledgerData(x.customerId),newTotal=r(qty*price),otherTotal=r(d.total-x.total);
  if(otherTotal+newTotal+0.001<d.paidTotal+d.discountTotal)return toast('لا يمكن تخفيض قيمة المشتريات عن إجمالي الدفعات والخصومات المسجلة',true);
  let oldSale=structuredClone(x),before=x.total;
  Object.assign(x,{item,qty,unitPrice:price,total:newTotal,date,notes:V('lesnotes').trim()});
  if(!save()){Object.assign(x,oldSale);return}
  log('تعديل شراء مبيعات كاش',item,newTotal-before);
  closeAll();
  render();
  toast('تم تعديل عملية الشراء وتحديث المديونية')
}
function deleteLedgerSaleLegacy(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية الشراء غير موجودة',true);
  let d=ledgerData(x.customerId);
  if(d.total-x.total+0.001<d.paidTotal+d.discountTotal)return toast('لا يمكن حذف الشراء لأن إجمالي الدفعات والخصومات سيتجاوز إجمالي المشتريات',true);
  let sid=String(saleId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف عملية الشراء «'+esc(x.item)+'» من حساب العميل؟ سيتم إعادة حساب المديونية.',"confirmDeleteLedgerSale('"+sid+"')")
}
function confirmDeleteLedgerSaleLegacy(saleId){
  let x=(db.creditSales||[]).find(z=>String(z.id)===String(saleId));
  if(!x)return toast('عملية الشراء غير موجودة',true);
  let d=ledgerData(x.customerId);
  if(d.total-x.total+0.001<d.paidTotal+d.discountTotal)return toast('لا يمكن الحذف لأن الدفعات والخصومات تتجاوز إجمالي المشتريات بعد الحذف',true);
  let oldSales=db.creditSales.slice();
  db.creditSales=db.creditSales.filter(z=>String(z.id)!==String(saleId));
  if(!save()){db.creditSales=oldSales;return}
  log('حذف شراء مبيعات كاش',x.item,-x.total,'المحذوفات');
  closeAll();
  render();
  toast('تم حذف عملية الشراء وتحديث الحساب')
}
function ledgerPaymentEditForm(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  openSheet('تعديل دفعة العميل',`${field('lepamount','المبلغ',x.amount,'number')}${field('lepdate','تاريخ الدفع',x.date,'date')}${paymentMethodField('lepMethod',x.method||'نقدي')}${field('lepnotes','ملاحظات',x.notes||'','textarea')}${btn('حفظ التعديلات',`updateLedgerPayment('${x.id}')`,'full')}`)
}
function updateLedgerPaymentLegacy(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  let amount=N(V('lepamount')),date=V('lepdate')||today(),method=normalizePaymentMethod(V('lepMethod')),d=ledgerData(x.customerId);
  if(amount<=0)return toast('أدخل مبلغاً صحيحاً',true);
  if(amount-x.amount>d.balance+0.001)return toast('المبلغ الجديد يتجاوز إجمالي المديونية المتاحة',true);
  let oldPayment=structuredClone(x),oldCash=(db.cashMoves||[]).slice(),old=x.amount;
  Object.assign(x,{amount,date,method,notes:V('lepnotes').trim()});
  syncIncomeMove('creditPayment',x.id,{title:'تحصيل مبيعات كاش — '+(get('customers',x.customerId)?.name||''),amount:x.amount,date:x.date,notes:methodNote(x.method,x.notes)});
  if(!save()){Object.assign(x,oldPayment);db.cashMoves=oldCash;return}
  log('تعديل دفعة مبيعات كاش',get('customers',x.customerId)?.name||'',amount-old);
  closeAll();
  render();
  toast('تم تعديل الدفعة وتحديث الحساب')
}
function deleteLedgerPaymentLegacy(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  let pid=String(paymentId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف هذه الدفعة من حساب العميل؟',"confirmDeleteLedgerPayment('"+pid+"')")
}
function confirmDeleteLedgerPaymentLegacy(paymentId){
  let x=(db.creditPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!x)return toast('الدفعة غير موجودة',true);
  let oldPayments=db.creditPayments.slice(),oldCash=(db.cashMoves||[]).slice();
  db.creditPayments=db.creditPayments.filter(z=>String(z.id)!==String(paymentId));
  removeIncomeMove('creditPayment',x.id);
  if(!save()){db.creditPayments=oldPayments;db.cashMoves=oldCash;return}
  log('حذف دفعة مبيعات كاش',get('customers',x.customerId)?.name||'',-x.amount,'المحذوفات');
  closeAll();
  render();
  toast('تم حذف الدفعة وتحديث المديونية')
}
async function copyLedger(id){
  let t=ledgerText(id);
  try{await navigator.clipboard.writeText(t);toast('تم نسخ كشف الحساب')}catch(e){
    let a=document.createElement('textarea');
    a.value=t;
    document.body.append(a);
    a.select();
    document.execCommand('copy');
    a.remove();
    toast('تم نسخ كشف الحساب')
  }
}
function printLedger(id){
  let d=ledgerData(id);
  if(!d)return;
  let sales=d.sales.map((x,i)=>`<tr><td>${i+1}</td><td>${dateStr(x.date)}</td><td>شراء</td><td>${esc(x.item)}</td><td>${fmt(x.qty)}</td><td>${m(x.unitPrice)}</td><td>${m(x.total)}</td></tr>`),payments=d.payments.map((x,i)=>`<tr><td>${i+1}</td><td>${dateStr(x.date)}</td><td>دفعة نقدية</td><td>${esc((x.method||'نقدي')+(x.notes?' — '+x.notes:''))}</td><td>—</td><td>—</td><td>${m(x.amount)}</td></tr>`),discounts=d.discounts.map((x,i)=>`<tr><td>${i+1}</td><td>${dateStr(x.date)}</td><td>خصم</td><td>${esc(x.notes||'خصم من المديونية')}</td><td>—</td><td>—</td><td>− ${m(x.amount)}</td></tr>`);
  let w=createPrintPopup();
  if(!w)return toast('اسمح بفتح نافذة الطباعة');
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>كشف حساب ${esc(d.u.name)}</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;padding:24px;color:#111}h2{text-align:center}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #aaa;padding:8px;text-align:right;font-size:13px}.tot{margin:18px 0;padding:12px;background:#f1f3f5;line-height:2}@media print{@page{margin:12mm}}</style><h2>${esc(BRAND)}</h2><h3>كشف حساب المبيعات الآجلة — ${esc(d.u.name)}</h3><p>الهاتف: ${esc(d.u.phone||'—')} | تاريخ الكشف: ${dateStr(today())}</p><div class="tot">إجمالي المبيعات: <b>${m(d.total)}</b><br>إجمالي المبالغ المسددة نقداً: <b>${m(d.paidTotal)}</b><br>إجمالي الخصومات: <b>${m(d.discountTotal)}</b><br>المتبقي على العميل: <b>${m(d.balance)}</b></div><table><thead><tr><th>م</th><th>التاريخ</th><th>النوع</th><th>البيان</th><th>الكمية</th><th>سعر الوحدة</th><th>المبلغ</th></tr></thead><tbody>${[...sales,...payments,...discounts].join('')||'<tr><td colspan="7">لا توجد حركات</td></tr>'}</tbody></table><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script>`);
  w.document.close()
}

// ===== Hierarchical material / unit inventory (v2) =====
let stockHistoryFilter='',stockValuationFilter='',stockHistoryQuery='',inventoryScreenMemory={};

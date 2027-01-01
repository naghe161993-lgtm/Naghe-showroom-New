function waNumber(p){
  p=String(p||'').replace(/[^0-9+]/g,'');
  if(p.startsWith('+'))return p.slice(1);
  if(p.startsWith('00'))return p.slice(2);
  if(p.startsWith('0'))return S().prefix+p.slice(1);
  return p
}
function waText(c,t){let p=waNumber(customer(c).phone);if(!p)return toast('رقم الهاتف غير متاح',true);return openWa(p,t)}
function actionText(c,kind,amount){return `${BRAND}\nعزيزي ${customer(c).name}\n${kind==='contract'?`تم إنشاء عقد تقسيط ${c.item}\nإجمالي العقد: ${m(c.total)}\nالمقدمة: ${m(c.advance)}\nعدد الأقساط: ${c.installments.length}`:`تم استلام دفعة بقيمة ${m(amount)} لعقد ${c.item}`}\nالمتبقي: ${m(remain(c))}\n${S().waFooter}`}
function afterAction(kind,id,i='',p='',receipt=0){
  let c=con(id),amount=kind==='payment'?inst(i)?.payments.find(x=>x.id===p)?.amount:kind==='settlement'?c.settlement?.amount:sum(c.installments.flatMap(x=>x.payments.filter(y=>y.receipt===receipt).map(y=>y.amount))),mode=kind==='contract'?S().afterContract:S().afterPayment;
  let doc=()=>showDoc(kind,i,p,receipt);
  if(mode==='none')return;
  if(mode==='wa')return waText(c,actionText(c,kind,amount));
  if(mode==='doc')return doc();
  openSheet(kind==='contract'?'مشاركة وتوثيق العقد الجديد':'إشعار واستلام الدفعة',`<div class="center">${sym(kind==='contract'?'file':'phone')}<p class="mut">${kind==='contract'?`تم إنشاء عقد التقسيط لمادة (${esc(c.item)}) للزبون (${esc(customer(c).name)}) بنجاح.`:`تم تسجيل دفعة بقيمة ${m(amount)} للزبون (${esc(customer(c).name)}) بنجاح.`}</p><p class="mut">كيف ترغب في مشاركة التفاصيل وتوثيق الحركة؟</p></div>${btn(kind==='contract'?'إرسال تفاصيل العقد واتساب':'إرسال رسالة واتساب',`sendAction('${kind}','${i}','${p}',${receipt})`,'good full')}<br><br>${btn(kind==='contract'?'توليد ومعاينة العقد الرسمي':'عرض وطباعة سند القبض',`showDoc('${kind}','${i}','${p}',${receipt})`,'out full')}<br><br><button class="full mut" onclick="closeAll()">إغلاق وتخطي</button>`,true)
}
function sendAction(kind,i,p,receipt){
  let c=con(cid),amount=kind==='payment'?inst(i)?.payments.find(x=>x.id===p)?.amount:kind==='settlement'?c.settlement?.amount:sum(c.installments.flatMap(x=>x.payments.filter(y=>y.receipt===receipt).map(y=>y.amount)));
  waText(c,actionText(c,kind,amount))
}
function documents(){
  let c=con(cid),a=[{kind:'contract',name:'عقد البيع الرسمي',amount:c.total,date:c.date,icon:'file',color:'blue'}];
  if(c.advance)a.push({kind:'advance',name:'سند الدفعة المقدمة',amount:c.advance,date:c.date,icon:'file',color:'orange'});
  let groups=new Map;
  for(let i of c.installments)for(let p of i.payments){if(!groups.has(p.receipt))groups.set(p.receipt,[]);groups.get(p.receipt).push({i,p})}
  for(let [receipt,items] of groups){
    let q=items[0];
    if(c.settlement?.receipt===receipt)continue;
    a.push({kind:items.length>1?'bulk':'payment',name:items.length>1?'سند دفعة موزعة':'سند القسط '+q.i.no,amount:sum(items.map(x=>x.p.amount)),date:q.p.date,receipt,i:q.i.id,p:q.p.id,icon:'money',color:'green'})
  }
  if(c.settlement)a.push({kind:'settlement',name:'سند المخالصة',amount:c.settlement.amount,date:c.settlement.date,receipt:c.settlement.receipt,icon:'check',color:'green'});
  openSheet('سجل المستندات والسندات ('+a.length+')',`<p>عقد: ${esc(c.item)} • ${esc(customer(c).name)}</p>`+a.map(x=>`<div class="card row" onclick="showDoc('${x.kind}','${x.i||''}','${x.p||''}',${x.receipt||0})" style="cursor:pointer">${sym(x.icon)}<div class="grow"><b>${x.name}</b><div class="small mut">${dateStr(x.date)} ${x.receipt?'• سند #'+x.receipt:''}</div></div><b class="${x.color}">${m(x.amount)}</b></div>`).join(''))
}
function numberWords(n){
  let ones=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة'],teens=['عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'],tens=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'],hund=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
  function three(v){
    let a=[],h=Math.floor(v/100),q=v%100;
    if(h)a.push(hund[h]);
    if(q){if(q<10)a.push(ones[q]);else if(q<20)a.push(teens[q-10]);else a.push([ones[q%10],tens[Math.floor(q/10)]].filter(Boolean).join(' و'))}
    return a.join(' و')
  }
  let amount=Math.abs(N(n)),v=Math.floor(amount+1e-9),cents=Math.round((amount-v)*100),a=[],levels=[['','',''],['ألف','ألفان','آلاف'],['مليون','مليونان','ملايين'],['مليار','ملياران','مليارات']];
  if(cents>=100){v++;cents=0}
  if(v>=1e12)return (N(n)<0?'سالب ':'')+fmt(v+(cents/100));
  for(let k=3;k>=0;k--){
    let z=Math.floor(v/1000**k)%1000;
    if(!z)continue;
    let l=levels[k];
    a.push(k===0?three(z):z===1?l[0]:z===2?l[1]:three(z)+' '+(z<=10?l[2]:l[0]))
  }
  return (N(n)<0?'سالب ':'')+(a.join(' و')||'صفر')+(cents?' و '+cents+'/100':'')+' '+(S().currency==='ج.م'?'جنيه مصري':S().currency)+' فقط لا غير'
}
function w(n){return S().words?' ('+esc(numberWords(n))+')':''}
function docLogo(){return S().logo?`<img src="${esc(S().logo)}" width="45" height="45" style="object-fit:contain">`:logo}
function docTop(t,no,date){
  let cleanNo=String(no??'').trim(),hasNo=!!cleanNo&&!['—','-','–','null','undefined'].includes(cleanNo)&&!(t==='عقد بيع بالتقسيط'&&!S().contractNumber);
  return `<div class="row between doc-top-clean"><div>${docLogo()}<div class="doc-top-addr">${esc(S().address||'قرية الشعراوي - حوش عيسى - البحيرة')}</div><div class="doc-top-phone ltr num-ltr">${esc(S().phone||'01141720035')}</div></div><div class="doc-top-meta">التاريخ: <span class="num-ltr">${dateStr(date)}</span>${hasNo?`<br>رقم: #<span class="num-ltr">${esc(cleanNo)}</span>`:''}</div></div><h2>${t}</h2>`
}
function contractStatusClass(i){
  const value=status(i);
  if(value==='مدفوع')return 'is-paid';
  if(value==='متأخر')return 'is-late';
  if(value==='مدفوع جزئياً')return 'is-partial';
  if(value==='تم منحه خصم')return 'is-discount';
  return 'is-due';
}
function showDoc(kind,iid='',pid='',receipt=0){
  let c=con(cid),u=customer(c),g=guar(c),html='',title='',returnView=view==='preview'?'detail':view,amt=0;
  let st=S();
  if(kind==='contract'){
    title='عقد بيع بالتقسيط';
    html=docTop(title,c.no,c.date)+`<b>تم الاتفاق والتراضي بين كل من:</b><div class="tile contract-parties">الطرف الأول (البائع/الدائن): معرض الناجح${st.phone?' — هاتف: <span class="num-ltr">'+esc(st.phone)+'</span>':''}${st.address?' — عنوان: '+esc(st.address):''}<br>الطرف الثاني (المشتري/المدين): ${esc(u.name)}${st.customerPhone&&u.phone?' — هاتف: <span class="num-ltr">'+esc(u.phone)+'</span>':''}${st.customerAddress&&u.address?' — عنوان: '+esc(u.address):''}${st.guarantor&&g.name?`<br>الكفيل: ${esc(g.name)}${g.phone?' — <span class="num-ltr">'+esc(g.phone)+'</span>':''}`:''}</div><p>باع الطرف الأول للطرف الثاني مادة (${esc(c.item)}) بإجمالي ${m(c.total)}${w(c.total)}.<br>الدفعة المقدمة المستلمة: ${m(c.advance)}${w(c.advance)}.<br>المبلغ المتبقي بالتقسيط عند التعاقد: ${m(c.total-c.advance)}${w(c.total-c.advance)}.<br>عدد الأقساط: ${c.installments.length} — يبدأ من ${dateStr(c.installments[0]?.date)}.</p>${st.notes&&c.notes?`<p>ملاحظات: ${esc(c.notes)}</p>`:''}<b>بنود وشروط الاتفاقية:</b><div class="doc-terms-list" style="margin:6px 0 14px;text-align:right;line-height:1.7">${st.terms.split('\n').filter(Boolean).map((t,idx)=>`<div class="doc-term-row" style="display:flex;align-items:flex-start;gap:6px;margin-bottom:3px;text-align:right"><b class="num-ltr" style="flex:0 0 auto;min-width:18px;text-align:right">${idx+1}.</b><span style="flex:1">${esc(t.replace(/^\d+[.\-]\s*/,''))}</span></div>`).join('')}</div><b>جدول الأقساط ومواعيد الاستحقاق:</b><div class="small mut" style="margin:4px 0 6px">جميع المبالغ داخل الجدول بعملة (${esc(st.currency)}).</div><table class="contract-installment-table" style="table-layout:fixed;width:100%"><colgroup><col style="width:9%"><col style="width:18%"><col style="width:16%"><col style="width:14%">${st.paymentNotes?'<col style="width:43%">':''}</colgroup><thead><tr><th style="white-space:nowrap;text-align:center">#</th><th style="white-space:nowrap;text-align:center">تاريخ الاستحقاق</th><th style="white-space:nowrap;text-align:center">مبلغ القسط</th><th style="white-space:nowrap;text-align:center">الحالة</th>${st.paymentNotes?'<th style="text-align:right">ملاحظات</th>':''}</tr></thead><tbody>${st.includeAdvance&&c.advance?`<tr><td style="white-space:nowrap">مقدمة</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(c.date)}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap">${fmt(c.advance)}</b></td><td style="white-space:nowrap;text-align:center"><span class="contract-status is-paid">مدفوع</span></td>${st.paymentNotes?'<td></td>':''}</tr>`:''}${c.installments.map(i=>`<tr><td class="num-ltr" style="white-space:nowrap;text-align:center">${i.no}</td><td class="num-ltr" style="white-space:nowrap;text-align:center"><b>${dateStr(i.date)}</b></td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap">${fmt(i.amount)}</b></td><td style="white-space:nowrap;text-align:center"><span class="contract-status ${contractStatusClass(i)}">${status(i)}</span></td>${st.paymentNotes?`<td style="min-width:120px;white-space:normal">${esc(i.payments.map(p=>cleanStmtNote((p.method||'نقدي')+(p.notes?' — '+p.notes:''))).join('، '))}</td>`:''}</tr>`).join('')}</tbody></table><br><div class="grid3 center"><b>الطرف الأول (البائع)<br>........................</b><b>الطرف الثاني (المشتري)<br>........................</b><b>الختم الرسمي<br>........................</b></div>`
  }else{
    let i=c.installments.find(x=>x.id===iid),p=i?.payments.find(x=>x.id===pid),date=kind==='advance'?c.date:kind==='settlement'?c.settlement.date:p?.date||today(),no=kind==='advance'?c.advanceReceipt:kind==='settlement'?c.settlement.receipt:p?.receipt||receipt;
    amt=kind==='advance'?c.advance:kind==='settlement'?c.settlement.amount:kind==='bulk'?sum(c.installments.flatMap(x=>x.payments.filter(y=>y.receipt===no).map(y=>y.amount))):p?.amount||0;
    title=kind==='settlement'?'سند مخالصة وسداد كامل':'سند قبض رسمي';
    html=docTop(title,no,date)+`<div style="background:var(--doc);color:white;padding:8px;border-radius:8px;width:max-content;font-weight:bold">مبلغ / ${m(amt)}</div><br><table style="table-layout:fixed;width:100%"><colgroup><col style="width:34%"><col style="width:66%"></colgroup>${[['وصلنا من السيد / السيدة',u.name+' ('+u.phone+')'],['مبلغ وقدره',S().words?numberWords(amt):m(amt)],['تاريخ التسديد / الدفع',dateStr(date)],['طريقة الدفع',(kind==='advance'?normalizePaymentMethod(c.advanceMethod):kind==='settlement'?normalizePaymentMethod(c.settlement?.method):normalizePaymentMethod(p?.method))+' — رقم السند #'+no],['على سبيل',kind==='advance'?'الدفعة المقدمة من عقد '+c.item:kind==='settlement'?'مخالصة عقد '+c.item:kind==='bulk'?'توزيع دفعة لعقد '+c.item:'سداد القسط رقم ('+i?.no+') من عقد تقسيط: '+c.item],...(kind==='settlement'?[['الخصم الممنوح',m(c.settlement.discount)]]:[]),['المتبقي بذمة الزبون',m(remain(c))+(S().words?' — '+numberWords(remain(c)):'')]].map(([k,v])=>`<tr><th style="background:#f7f7f9;color:#111">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table><br><div class="grid3"><b>المستلم: ................<br>التوقيع: ................</b><b class="center">الختم الرسمي</b><span class="center">أصل للزبون</span></div>`
  }
  preview={title,html,returnView,phone:u.phone,kind,landscape:false};
  go('preview')
}
function showPrintDocument(html,title){
  const appEl=document.getElementById('app');
  if(!appEl)return toast('تعذر فتح معاينة الطباعة',true);
  const parsed=new DOMParser().parseFromString(html,'text/html');
  const styles=[...parsed.querySelectorAll('style')].map(x=>x.innerHTML).join('\n');
  const content=parsed.body?parsed.body.innerHTML:html;
  document.title=title||'مستند معرض الناجح';
  appEl.innerHTML=`<div class="print-screen"><div class="print-screen-tools"><button class="btn out" onclick="render()">رجوع للبرنامج</button><button class="btn" onclick="printCurrentAppNative(document.title)">طباعة / حفظ PDF</button></div><style>${styles}@media screen{.print-screen{background:#ddd;min-height:100vh;padding:12px 8px 90px}.print-screen-tools{position:sticky;top:0;z-index:10;background:#fff;padding:10px;display:flex;gap:8px;justify-content:center}.print-screen-tools .btn{flex:1}.print-document{background:#fff;color:#111;max-width:850px;margin:12px auto;padding:22px;overflow:auto}}@media print{body{background:#fff!important}#app{max-width:none!important}.print-screen{padding:0!important;background:#fff!important}.print-screen-tools{display:none!important}.print-document{margin:0!important;padding:0!important;max-width:none!important;overflow:visible!important}.bottom,header,.fixedcredit{display:none!important}}</style><div class="print-document" dir="rtl">${content}</div></div>`;
  window.scrollTo(0,0)
}
function printerPlugin(){return window.NagehPrinter||window.Capacitor?.Plugins?.Printer||null}
function printHtmlInBrowser(html,name){
  return new Promise(resolve=>{
    let frame=null,done=false;
    const finish=ok=>{if(done)return;done=true;setTimeout(()=>frame?.remove(),1200);resolve(!!ok)};
    try{
      frame=document.createElement('iframe');
      frame.setAttribute('title',name||'مستند معرض الناجح');
      frame.setAttribute('aria-hidden','true');
      frame.style.cssText='position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0;background:#fff;pointer-events:none';
      frame.onload=()=>{
        if(done)return;
        setTimeout(()=>{
          if(done)return;
          try{frame.contentWindow.focus();frame.contentWindow.print();finish(true)}
          catch(e){console.error('Browser print failed',e);finish(false)}
        },250);
      };
      document.body.appendChild(frame);
      const doc=frame.contentDocument||frame.contentWindow.document;
      doc.open();doc.write(String(html||''));doc.close();
      // Some WebViews do not emit iframe.onload for doc.write; keep one guarded fallback.
      setTimeout(()=>{if(!done){try{frame.contentWindow.focus();frame.contentWindow.print();finish(true)}catch(e){console.error('Browser print fallback failed',e);finish(false)}}},900);
    }catch(e){console.error('Could not prepare browser print frame',e);frame?.remove();finish(false)}
  });
}
async function printHtmlNative(html,name,orientation='portrait'){
  const title=name||'مستند معرض الناجح';
  const direction=orientation==='landscape'?'landscape':'portrait';
  const native=typeof isApk==='function'&&isApk();
  if(!native){
    const ok=await printHtmlInBrowser(html,title);
    if(!ok)toast('تعذر فتح نافذة الطباعة. اسمح بالنوافذ المنبثقة أو جرّب الطباعة من متصفح آخر.',true);
    return ok;
  }
  const plugin=printerPlugin();
  if(plugin&&typeof plugin.print==='function'){
    try{await plugin.print({content:String(html||''),name:title,orientation:direction});return true}
    catch(e){console.error('Native printer plugin error',e);toast('تعذر فتح الطباعة الأصلية. تحقق من خدمة الطباعة في الهاتف ثم أعد المحاولة.',true);return false}
  }
  toast('إضافة الطباعة غير مضمّنة في APK. أعد بناء التطبيق بعد تثبيت إضافة الطباعة ومزامنة Android.',true);
  return false
}
function createPrintPopup(){
  let html='';
  return{document:{write(v){html+=v},close(){
    let title=(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||'مستند معرض الناجح';
    printHtmlNative(html,title.replace(/<[^>]+>/g,'').trim())
  }},close(){}}
}
function printPreviewNative(){
  let paper=document.getElementById('paper');
  if(!paper)return toast('لا يوجد مستند للطباعة',true);
  let styles=[...document.querySelectorAll('style')].map(x=>x.innerHTML).join('\n'),orientation=preview?.landscape?'landscape':'portrait';
  let html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(preview.title||'معاينة التقرير')}</title><style>${styles}@page{size:A4 ${orientation};margin:10mm}body{background:white!important;color:#111!important}.paper{box-shadow:none!important;margin:0 auto!important;max-width:100%!important;width:100%!important;border:none!important}.preview-table-scroll{overflow:visible!important;max-width:100%!important}.preview-table-scroll>table{width:100%!important;min-width:0!important;table-layout:auto!important;font-size:11px!important}.preview-table-scroll>table td,.preview-table-scroll>table th{padding:5px 6px!important;white-space:normal!important;overflow-wrap:normal!important;word-break:normal!important;min-width:0!important}thead{display:table-header-group!important}tfoot{display:table-footer-group!important}tr{break-inside:avoid!important;page-break-inside:avoid!important}.preview-table-scroll>table.wide-report-table{table-layout:fixed!important;width:100%!important;min-width:0!important;border-collapse:collapse!important;font-size:9px!important}.preview-table-scroll>table.wide-report-table th,.preview-table-scroll>table.wide-report-table td{padding:4px 3px!important;line-height:1.35!important;white-space:normal!important;overflow-wrap:anywhere!important;min-width:0!important}.preview-table-scroll>table.wide-report-table td.report-center,.preview-table-scroll>table.wide-report-table th.report-center{text-align:center!important;white-space:nowrap!important;direction:ltr!important;font-variant-numeric:tabular-nums!important}.preview-table-scroll>table.wide-report-table .report-wrap{text-align:right!important;white-space:normal!important;overflow-wrap:anywhere!important}.report-print-stats{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;margin:8px 0!important}.report-print-stat{border:1px solid #cbd5e1!important;border-radius:5px!important;padding:5px!important;text-align:center!important;break-inside:avoid!important}.report-print-stat span{display:block!important;font-size:8px!important}.report-print-stat b{display:block!important;font-size:10px!important}.report-print-note{font-size:9px!important;line-height:1.5!important}.report-final-box,.trader-report-grid2{break-inside:avoid!important;page-break-inside:avoid!important}.printtools,.fixedcredit,header,.bottom,.preview-period-drawer{display:none!important}</style></head><body>${paper.outerHTML}</body></html>`;
  printHtmlNative(html,preview.title||'معاينة التقرير',orientation)
}
function printCurrentAppNative(title){
  let appEl=document.getElementById('app');
  if(!appEl)return;
  let styles=[...document.querySelectorAll('style')].map(x=>x.innerHTML).join('\n');
  let html=`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${esc(title||'تقرير معرض الناجح')}</title><style>${styles}body{background:white!important;color:#111!important}header,.bottom,.fixedcredit,.fab,.printtools,button{display:none!important}#app{max-width:100%!important}</style></head><body>${appEl.innerHTML}</body></html>`;
  printHtmlNative(html,title||'تقرير معرض الناجح')
}
let previewPeriodFrom='',previewPeriodTo='';
function previewMonthRange(){
  let d=new Date(),y=d.getFullYear(),mo=String(d.getMonth()+1).padStart(2,'0'),last=String(new Date(y,d.getMonth()+1,0).getDate()).padStart(2,'0');
  return [`${y}-${mo}-01`,`${y}-${mo}-${last}`]
}
function previewLast30Range(){
  let end=new Date(),start=new Date(end.getTime()-29*86400000),f=x=>`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;
  return [f(start),f(end)]
}
function rerenderFilteredPreview(){
  let p=preview;
  if(!p)return;
  if(p.kind==='traderStatement'&&p.entityId)return traderStatementPreview(p.entityId,previewPeriodFrom,previewPeriodTo,true);
  if(p.kind==='employeeStatement'&&p.entityId)return employeeStatementPreview(p.entityId,previewPeriodFrom,previewPeriodTo,true)
}
function setPreviewPeriodPreset(mode){
  if(mode==='all'){previewPeriodFrom='';previewPeriodTo=''}else if(mode==='month'){[previewPeriodFrom,previewPeriodTo]=previewMonthRange()}else if(mode==='30d'){[previewPeriodFrom,previewPeriodTo]=previewLast30Range()}
  rerenderFilteredPreview()
}
function applyPreviewPeriod(){
  previewPeriodFrom=V('pvFrom')||'';
  previewPeriodTo=V('pvTo')||'';
  if(previewPeriodFrom&&previewPeriodTo&&previewPeriodFrom>previewPeriodTo)return toast('تاريخ البداية يجب أن يسبق تاريخ النهاية',true);
  rerenderFilteredPreview()
}
function renderPreviewPeriodDrawer(p){
  if(!p||!['traderStatement','employeeStatement'].includes(p.kind)||!p.entityId)return '';
  let hasFilter=!!(previewPeriodFrom||previewPeriodTo),label=hasFilter?`الفترة: ${previewPeriodFrom?dateStr(previewPeriodFrom):'البداية'} ← ${previewPeriodTo?dateStr(previewPeriodTo):'الآن'}`:'تصفية حسب الفترة (اختياري)';
  return `<details class="preview-period-drawer"${hasFilter?' open':''}><summary><span class="preview-drawer-title">${esc(label)}</span><span class="preview-drawer-hint">${hasFilter?'مُفعّل':'اضغط للفتح'}</span></summary><div class="preview-period-body"><div class="preview-period-presets"><button type="button" class="pill${!hasFilter?' active':''}" onclick="setPreviewPeriodPreset('all')">الكل</button><button type="button" class="pill" onclick="setPreviewPeriodPreset('month')">هذا الشهر</button><button type="button" class="pill" onclick="setPreviewPeriodPreset('30d')">آخر 30 يوم</button></div><div class="grid2" style="gap:8px;margin-top:8px"><div><label class="small mut" style="display:block;margin-bottom:4px">من تاريخ</label><input id="pvFrom" type="date" lang="en" dir="ltr" value="${esc(previewPeriodFrom)}" onchange="applyPreviewPeriod()"></div><div><label class="small mut" style="display:block;margin-bottom:4px">إلى تاريخ</label><input id="pvTo" type="date" lang="en" dir="ltr" value="${esc(previewPeriodTo)}" onchange="applyPreviewPeriod()"></div></div></div></details>`
}
function previewPage(){
  let p=preview,isTrader=!!p&&['traderStatement','supplierPaymentReceipt','traderMovementReceipt'].includes(p.kind),isCustomerStmt=!!p&&['customerInstallmentsStatement','customerLedgerStatement'].includes(p.kind)&&!!p.entityId,isSpecialStmt=!!p&&(p.kind==='moneyAudit'||(p.kind==='employeeStatement'&&!!p.entityId)),backAction=isTrader?'traderBackPage()':isCustomerStmt?`openCustomer('${esc(p.entityId)}')`:isSpecialStmt?'returnFromSpecialPreview()':`go('${p.returnView||'detail'}','${p.returnSub||''}')`;
  app.innerHTML=header('معاينة التقرير','',backAction)+`<div class="previewbg">${renderPreviewPeriodDrawer(p)}<article id="paper" class="paper" style="--doc:${esc(S().docColor)};${p.landscape?'border:2px solid '+esc(S().docColor)+';border-radius:10px;'+(S().printType==='thermal'?'max-width:80mm;padding:10px':''):''}">${String(p.html||'').replace(/<table\b/g,'<div class="preview-table-scroll"><table').replace(/<\/table>/g,'</table></div>')}<div class="line"></div>${credit()}</article></div><div class="printtools preview-circle-bar"><button type="button" class="preview-bar-item" onclick="printPreviewNative()"><span class="merchant-circle-btn is-call is-preview-lg">${I('printer')}</span><small>طباعة</small></button><button type="button" class="preview-bar-item" onclick="waPdf()"><span class="merchant-circle-btn is-wa is-preview-lg">${I('wa')}</span><small>واتساب PDF</small></button><button type="button" class="preview-bar-item" onclick="imagePreview()"><span class="merchant-circle-btn is-wa is-preview-lg">${I('wa')}</span><small>واتساب صورة</small></button></div><div class="fixedcredit">${credit()}</div>`
}
function isShareCancelError(e){
  if(!e)return false;
  if(e.name==='AbortError')return true;
  return /share\s*cancel|cancel(?:ed|led)|dismiss|abort/i.test(String(e.message||e||''))
}
async function copyTextSafe(text){
  if(navigator.clipboard?.writeText){
    try{await navigator.clipboard.writeText(text);return}catch(e){}
  }
  const ta=document.createElement('textarea');
  ta.value=text;
  ta.setAttribute('readonly','');
  ta.style.position='fixed';
  ta.style.opacity='0';
  document.body.appendChild(ta);
  ta.select();
  const ok=document.execCommand&&document.execCommand('copy');
  ta.remove();
  if(!ok)throw new Error('النسخ غير مدعوم في هذا المتصفح');
}
async function sharePreview(){
  let text=document.getElementById('paper')?.innerText||'';
  try{if(navigator.share)await navigator.share({title:preview.title||'تقرير معرض الناجح',text});else{await copyTextSafe(text);toast('تم نسخ محتوى التقرير')}}catch(e){if(!isShareCancelError(e))toast('تعذرت مشاركة التقرير: '+(e.message||e),true)}
}
async function captureReportCanvas(paper,isLand){
  let captureLib=window.html2canvas;
  if(!captureLib){
    const loadScript=src=>new Promise((resolve,reject)=>{
      let sc=document.createElement('script');
      sc.src=src;
      sc.onload=()=>resolve(window.html2canvas);
      sc.onerror=()=>reject(Error('تعذر تحميل أداة تصوير التقرير'));
      document.head.appendChild(sc);
    });
    try{
      captureLib=await loadScript('./vendor/html2canvas.min.js');
    }catch(_){
      captureLib=await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
    }
  }
  if(typeof captureLib!=='function')throw Error('أداة تصوير التقرير غير متاحة');
  let isReceipt=['payment','bulk','advance','settlement','supplierPaymentReceipt','traderMovementReceipt'].includes(preview?.kind);
  let targetW=isLand?1060:(isReceipt?680:794),breakRatios=[],reportHeaderCss=null;
  let canvas=await captureLib(paper,{
    scale:3,
    useCORS:true,
    backgroundColor:'#ffffff',
    logging:false,
    scrollX:0,
    scrollY:0,
    windowWidth:targetW+80,
    onclone:(doc)=>{
      let el=doc.getElementById('paper');
      if(!el)return;
      el.classList.add('is-exporting-report');
      el.style.width=targetW+'px';
      el.style.maxWidth=targetW+'px';
      el.style.minWidth=targetW+'px';
      el.style.margin='0';
      el.style.padding='28px 30px';
      el.style.boxSizing='border-box';
      el.style.boxShadow='none';
    el.style.color='#000000';
    el.style.fontWeight='700';
      el.style.borderRadius='0';
      el.querySelectorAll('.preview-table-scroll').forEach(w=>{
        w.style.overflow='visible';
        w.style.maxWidth='none';
      });
      el.querySelectorAll('table').forEach(tb=>{
        tb.style.width='100%';
        tb.style.minWidth='0';
        tb.style.tableLayout=tb.classList.contains('wide-report-table')?'fixed':'auto';
        tb.style.borderCollapse='collapse';
      });
      el.querySelectorAll('th,td').forEach(cell=>{
        let wide=!!cell.closest('.wide-report-table');
        cell.style.overflowWrap=wide?'anywhere':'normal';
        cell.style.wordBreak=wide?'normal':'normal';
        cell.style.fontSize=wide?'10px':(isLand?'12px':'13px');
        cell.style.padding=wide?'5px 4px':'7px 8px';
        if(wide)cell.style.lineHeight='1.3';
      });
      el.querySelectorAll('ol').forEach(ol=>{
        ol.style.paddingRight='0';
        ol.style.listStylePosition='inside';
        ol.style.textAlign='right';
      });
      let baseTop=el.getBoundingClientRect().top,totalH=Math.max(1,el.scrollHeight||el.getBoundingClientRect().height),tops=[];
      let reportHead=el.querySelector('.wide-report-table thead');
      if(reportHead){let rect=reportHead.getBoundingClientRect();reportHeaderCss={top:Math.max(0,rect.top-baseTop),height:Math.max(0,rect.height)}}
      el.querySelectorAll('tr,.report-final-box,.trader-report-grid2,.grid3,.doc-term-row,li').forEach(node=>{
        let rect=node.getBoundingClientRect(),top=rect.top-baseTop;
        if(top>40&&top<totalH-10)tops.push(top);
      });
      breakRatios=[...new Set(tops.sort((a,b)=>a-b).map(y=>Math.round(y/totalH*10000)/10000))];
      el.__breakRatioYs=breakRatios;
    }
  });
  let renderScale=canvas.width/targetW,headerRegion=reportHeaderCss&&reportHeaderCss.height>0?{y:Math.round(reportHeaderCss.top*renderScale),height:Math.max(1,Math.round(reportHeaderCss.height*renderScale))}:null;
  return {canvas,breakPoints:breakRatios.map(ratio=>Math.round(ratio*canvas.height)),headerRegion};
}
async function waPdf(){
  let paper=document.getElementById('paper');
  if(!paper)return toast('لا توجد معاينة تقرير لتحويلها إلى PDF',true);
  try{
    let isLand=!!preview?.landscape||preview?.kind==='traderStatement';
    const {canvas,breakPoints=[],headerRegion}=await captureReportCanvas(paper,isLand);
    let orientation=isLand?'landscape':'portrait',pageW=isLand?841.89:595.28,pageH=isLand?595.28:841.89,margin=22.68,contentW=pageW-margin*2,contentH=pageH-margin*2,maxSliceH=Math.max(1,Math.floor(canvas.width*(contentH/contentW)));
    let breakPx=breakPoints.filter((v,i,a)=>v>0&&v<canvas.height&&(i===0||v-a[i-1]>4));
    let repeatHeaderH=headerRegion?Math.max(1,Math.min(headerRegion.height,Math.floor(maxSliceH*.18))):0;
    let slices=[],y=0;
    while(y<canvas.height){
      let repeat=slices.length>0&&repeatHeaderH>0,pageCapacity=Math.max(1,maxSliceH-(repeat?repeatHeaderH:0)),targetEnd=y+pageCapacity;
      if(targetEnd>=canvas.height){slices.push({y,h:canvas.height-y,repeat});break}
      let safeCut=targetEnd;
      for(let i=breakPx.length-1;i>=0;i--){
        let bp=breakPx[i];
        if(bp<=targetEnd&&bp>y+Math.floor(pageCapacity*0.55)){safeCut=bp;break}
      }
      slices.push({y,h:Math.max(1,safeCut-y),repeat});
      y=safeCut;
    }
    let pageCount=slices.length,chunks=[],offsets=[],offset=0,encoder=new TextEncoder;
    function addBytes(b){chunks.push(b);offset+=b.length}
    function addText(t){addBytes(encoder.encode(t))}
    function beginObj(id){offsets[id]=offset;addText(id+' 0 obj\n')}
    addText('%PDF-1.4\n');
    beginObj(1);
    addText('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    beginObj(2);
    let kids=Array.from({length:pageCount},(_,i)=>(3+i*3)+' 0 R').join(' ');
    addText(`<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>\nendobj\n`);
    for(let i=0;i<pageCount;i++){
      let slice=slices[i],sy=slice.y,h=slice.h,repeat=slice.repeat,insertH=repeat?repeatHeaderH:0,part=document.createElement('canvas');
      part.width=canvas.width;
      part.height=h+insertH;
      let ctx=part.getContext('2d');
      if(!ctx)throw Error('تعذر تجهيز صفحة PDF');
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,part.width,part.height);
      if(repeat&&headerRegion)ctx.drawImage(canvas,0,headerRegion.y,canvas.width,repeatHeaderH,0,0,canvas.width,repeatHeaderH);
      ctx.drawImage(canvas,0,sy,canvas.width,h,0,insertH,canvas.width,h);
      let jpgBlob=await new Promise((resolve,reject)=>part.toBlob(b=>b?resolve(b):reject(Error('تعذر ضغط صفحة PDF')),'image/jpeg',0.98));
      let jpg=new Uint8Array(await jpgBlob.arrayBuffer()),pageId=3+i*3,contentId=pageId+1,imageId=pageId+2;
      let drawH=contentW*part.height/canvas.width,drawY=pageH-margin-drawH;
      let content=`q\n${contentW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${margin.toFixed(2)} ${drawY.toFixed(2)} cm\n/Im0 Do\nQ`;
      beginObj(pageId);
      addText(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`);
      beginObj(contentId);
      addText(`<< /Length ${encoder.encode(content).length} >>\nstream\n${content}\nendstream\nendobj\n`);
      beginObj(imageId);
      addText(`<< /Type /XObject /Subtype /Image /Width ${part.width} /Height ${part.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
      addBytes(jpg);
      addText('\nendstream\nendobj\n');
    }
    let xrefOffset=offset,size=2+pageCount*3+1;
    addText(`xref\n0 ${size}\n0000000000 65535 f \n`);
    for(let id=1;id<size;id++)addText(String(offsets[id]).padStart(10,'0')+' 00000 n \n');
    addText(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
    let blob=new Blob(chunks,{type:'application/pdf'}),name='nageh-report-'+Date.now()+'.pdf';
    await sharePreviewBlob(blob,name,'application/pdf',preview?.title||'تقرير معرض الناجح');
  }catch(e){if(!isShareCancelError(e))toast('تعذر إنشاء أو مشاركة PDF: '+(e.message||e),true)}
}
async function sharePreviewBlob(blob,name,mime,title){try{
    let cap=window.Capacitor,native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
    if(native){
      let fs=cap.Plugins?.Filesystem,sh=cap.Plugins?.Share;
      if(!fs?.writeFile||!sh?.share)throw Error('إضافتا Filesystem وShare غير متاحتين في APK');
      let base64=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]||'');r.onerror=reject;r.readAsDataURL(blob)});
      if(!base64)throw Error('تعذر تحويل التقرير إلى ملف');
      let saved=await fs.writeFile({path:name,data:base64,directory:'CACHE',recursive:true});
      if(!saved?.uri)throw Error('لم يتم إنشاء ملف المشاركة');
      await sh.share({title:title||preview.title||'تقرير معرض الناجح',text:'تقرير مرفق من معرض الناجح',files:[saved.uri],dialogTitle:'مشاركة التقرير'});
      return true
    }
    let file=new File([blob],name,{type:mime});
    if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:title||preview.title});return true}
    download(blob,name,mime);
    toast('تم حفظ صورة التقرير. يمكنك إرفاقها في واتساب');
    return false
  }catch(e){if(!isShareCancelError(e))toast('تعذر مشاركة التقرير: '+(e.message||e),true);return false}}
async function imagePreview(){
  let paper=document.getElementById('paper');
  if(!paper)return toast('لا توجد معاينة تقرير لتحويلها إلى صورة',true);
  try{
    let isLand=!!preview?.landscape||preview?.kind==='traderStatement';
    let {canvas}=await captureReportCanvas(paper,isLand);
    let blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('فشل تجهيز صورة المعاينة')),'image/png'));
    await sharePreviewBlob(blob,'nageh-report-preview-'+Date.now()+'.png','image/png',preview.title)
  }catch(e){if(!isShareCancelError(e))toast('تعذر تصوير معاينة التقرير: '+(e.message||e),true)}
}

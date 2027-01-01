function startWizard(id=''){
  let c=con(id);
  if(c&&c.installments.some(i=>ipaid(i)>0||idisc(i)>0))return basicEdit(id);
  draft=c?structuredClone(c):{id:uid(),customer:'',guarantor:'',item:'',source:'',invoice:'',cost:0,loading:0,loadingType:'fixed',priceMode:'fixed',total:0,advance:0,advanceMethod:'نقدي',date:today(),notes:'',docs:[],shares:[{id:'owner',pct:100}],period:'monthly',repeat:1,count:12,amount:0,mode:'count',first:addDate(today(),'monthly',1),installments:[]};
  if(c&&!draft.priceMode)draft.priceMode=N(draft.cost)>0?(draft.loadingType==='percent'?'percent':'fixed'):'direct';
  draft.docs=draft.docs||[];
  draft.date=draft.date||today();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(draft.first||'')))draft.first=addDate(draft.date,draft.period||'monthly',Math.max(1,Math.floor(N(draft.repeat)||1)));
  draft.edit=!!c;
  if(c&&draft.installments?.length)ensureInstallmentPlanKey(draft);
  step=0;
  go('wizard')
}

function addDate(date,period,n){
  let d=new Date(date+'T12:00:00');
  if(!Number.isFinite(d.getTime()))return today();
  if(period==='daily'||period==='weekly')d.setDate(d.getDate()+n*(period==='weekly'?7:1));else{
    let day=d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth()+n*(period==='yearly'?12:period==='semiannual'?6:period==='quarterly'?3:1));
    let end=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    d.setDate(Math.min(day,end))
  }
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
const periods={monthly:'شهري',quarterly:'ربع سنوي',semiannual:'نصف سنوي',yearly:'سنوي'};
function picker(k,key){
  capture();
  let t=types[k];
  openSheet('اختر '+t.single,`<div class="row between">${btn('＋ إضافة '+t.single+' جديد',`recordForm('${k}','','${key}')`,'soft')}<span></span></div><input class="search" placeholder="بحث..." oninput="filterPicker(this.value)"><div id="picklist">${pickItems(k,key,'')}</div>`);
  modal.dataset.k=k;
  modal.dataset.key=key
}
function pickItems(k,key,q){const needle=globalSearchNorm(q);return db[k].filter(x=>globalSearchNorm([x.name,x.phone].join(' ')).includes(needle)).map(x=>{
    let avatar=k==='customers'?customerAvatar(x,38):personPhotoKey(k)?personAvatar(x,k,38):sym(types[k].icon,'sm');
    return `<button class="option" onclick="chooseRecord('${k}','${key}','${x.id}')"><span class="row">${avatar}<span>${esc(x.name)}${x.phone?` <small class="mut">${esc(x.phone)}</small>`:''}</span></span>${I('chev')}</button>`
  }).join('')||'<p class="center mut" style="padding:60px 0">لا توجد نتائج</p>'}
function filterPicker(q){document.getElementById('picklist').innerHTML=pickItems(modal.dataset.k,modal.dataset.key,q)}
function chooseRecord(k,key,id){
  let x=get(k,id);
  if(k==='products'){draft.item=x.name;draft.cost=x.cost;draft.loadingType='fixed';draft.loading=r(x.sale-x.cost);draft.total=x.sale}else draft[key]=id;
  closeAll();
  render()
}
function capture(){
  if(view!=='wizard'||!draft)return;
  if(step===1){
    draft.item=V('item');
    draft.source=V('source');
    draft.invoice=V('invoice');
    draft.advance=N(V('advance'));
    draft.advanceMethod=normalizePaymentMethod(V('advancemethod'));
    draft.date=V('cdate')||draft.date||today();
    draft.notes=V('notes');
    let pm=draft.priceMode||'fixed';
    if(pm==='direct'){
      draft.total=r(N(V('totalDirect')));
      draft.cost=r(N(V('costOpt')));
      draft.loadingType='fixed';
      draft.loading=r(Math.max(0,draft.total-draft.cost))
    }else{
      draft.cost=N(V('cost'));
      draft.loading=N(V('loading'));
      draft.loadingType=pm==='percent'?'percent':'fixed';
      draft.total=r(draft.cost+(draft.loadingType==='percent'?draft.cost*draft.loading/100:draft.loading))
    }
    let shareEls=[...document.querySelectorAll('[data-share]')];
    if(shareEls.length){
      draft.shares=shareEls.filter(e=>e.checked).map(e=>({id:e.dataset.share,pct:e.dataset.share==='owner'?0:N(V('share_'+e.dataset.share))}));
      let owner=draft.shares.find(s=>s.id==='owner');
      if(owner)owner.pct=r(100-sum(draft.shares.filter(s=>s.id!=='owner').map(s=>s.pct)))
    }
  }
  if(step===2){
    draft.period=V('period')||draft.period;
    draft.repeat=Math.max(1,Math.floor(N(V('repeat'))));
    draft.count=Math.max(1,Math.floor(N(V('count'))||draft.count));
    if(document.getElementById('amount'))draft.amount=N(V('amount'));
    draft.first=V('first')||draft.first
  }
}

function wizardLegacy(){
  let d=draft,body=`<div class="steps">${['الزبون','العقد','الأقساط','الملخص'].map((t,i)=>`<div class="step ${i<=step?'on':''}">${t}<i></i></div>`).join('')}</div>`;
  if(step===0)body+=`<button class="field full tile row between" onclick="picker('customers','customer')"><span style="background:none;color:inherit;font-size:16px">${esc(get('customers',d.customer)?.name||'اختر الزبون')}</span>${I('down').replace('<svg','<svg width="24" height="24" stroke="currentColor" fill="none"')}</button><button class="field full card row between" onclick="picker('guarantors','guarantor')">${esc(get('guarantors',d.guarantor)?.name||'اختر الكفيل (اختياري)')} ${I('down').replace('<svg','<svg width="24" height="24" stroke="currentColor" fill="none"')}</button>${d.guarantor?btn('إزالة الكفيل',"draft.guarantor='';render()",'out'):''}<div style="height:38vh"></div>`;
  if(step===1){body+=`<label class="field tint"><span>اختر المادة</span><select id="contractMaterial" onchange="contractMaterialChanged(this.value)">${contractMaterialOptions(d.productId||'')}</select></label><label class="field"><span>اختر الوحدة التابعة للمادة</span><select id="contractUnit" onchange="contractUnitChanged(this.value)">${contractUnitOptions(d.productId||'',d.unitId||'',d.id||'')}</select></label><input type="hidden" id="item" value="${esc(d.item||'')}"><div class="tile small" id="contractUnitInfo">${esc(d.item||'اختر وحدة من المادة المحددة')}</div><div class="grid2">${field('source','مصدر المادة',d.source)}${field('invoice','رقم الفاتورة',d.invoice)}</div><b class="mut">طريقة تحديد سعر البيع</b><div class="seg">${[['direct','إجمالي مباشر'],['fixed','سعر + تحميل مبلغ'],['percent','سعر + تحميل نسبة']].map(([k,t])=>`<button class="${(d.priceMode||'fixed')===k?'on':''}" onclick="setDraftPriceMode('${k}')">${t}</button>`).join('')}</div>${(d.priceMode||'fixed')==='direct'?field('totalDirect','المبلغ الكلي للسلعة (سعر البيع)',d.total||'','number','الإجمالي المطلوب',true)+field('costOpt','سعر التكلفة (اختياري — لحساب الربح)',d.cost||'','number'):`<div class="row"><div class="grow">${field('cost','سعر المادة الأساسي',d.cost||'','number','',true)}</div><div style="width:42%">${field('loading',(d.priceMode||'fixed')==='percent'?'التحميل %':'التحميل (مبلغ)',d.loading||'','number')}</div></div>`}<div class="tile"><div class="calc"><span class="mut">${(d.priceMode||'fixed')==='direct'?'الإجمالي':'السعر'}</span><b id="cprice">${m((d.priceMode||'fixed')==='direct'?d.total:d.cost)}</b></div>${(d.priceMode||'fixed')==='direct'?'':`<div class="calc"><span class="mut">التحميل ${(d.priceMode||'fixed')==='percent'?'('+fmt(N(d.loading))+'%)':''}</span><b id="cload">${m((d.priceMode||'fixed')==='percent'?r(N(d.cost)*N(d.loading)/100):N(d.loading))}</b></div>`}<div class="line" style="margin:8px 0"></div><div class="calc"><span class="mut">المبلغ الكلي</span><b class="blue" id="totalcalc">${m(d.total)}</b></div></div>${field('advance','المقدمة (اختياري)',d.advance||'','number')}${paymentMethodField('advancemethod',d.advanceMethod||'نقدي')}<div class="field tint"><span>تاريخ الشراء</span><input id="cdate" type="date" lang="en" dir="ltr" value="${esc(d.date)}" onchange="dateLabel()"><div id="datelabel" class="small mut" style="padding:7px 4px 0;color:var(--p)">${dateAr(d.date)}</div><div class="chips"><button class="chip" onclick="setBuyDate(0)">اليوم</button><button class="chip" onclick="setBuyDate(-1)">أمس</button><button class="chip" onclick="setBuyDate(-7)">قبل أسبوع</button></div></div>${field('notes','ملاحظات (اختياري)',d.notes,'textarea')}<div class="line"></div><b>اختر المساهمين في هذا العقد</b>${[{id:'owner',name:'أنت (صاحب النظام)'},...db.partners].map(p=>`<div class="checkrow"><label class="row"><input data-share="${p.id}" type="checkbox" ${d.shares.some(s=>s.id===p.id)?'checked':''} onchange="updateShares()">${esc(p.name)}</label>${p.id==='owner'?'':`<input id="share_${p.id}" type="number" min="0" max="100" value="${d.shares.find(s=>s.id===p.id)?.pct||0}" style="width:70px" oninput="updateShares()"> %`}</div>`).join('')}<div class="tile row between blue">حصتك (أنت): <b id="ownerpct">${fmt(d.shares.find(s=>s.id==='owner')?.pct||0)}%</b></div>`}
  if(step===2){body+=`<label class="field tint"><span>نوع القسط</span><select id="period" onchange="periodChanged()">${Object.entries(periods).map(([k,t])=>`<option value="${k}" ${k===d.period?'selected':''}>${t}</option>`).join('')}</select></label>${counter('repeat','تكرار الدفع (كل)',d.repeat)}<div class="grid2">${btn('عدد الأقساط',"capture();draft.mode='count';render()",d.mode==='count'?'':'out')}${btn('مبلغ القسط',"capture();draft.mode='amount';render()",d.mode==='amount'?'':'out')}</div>${d.mode==='count'?counter('count','عدد الأقساط',d.count):field('amount','مبلغ القسط',d.amount||'','number','مبلغ القسط',true)}${field('first','',d.first,'date','تاريخ أول قسط',true)}<div class="tile center" style="margin-top:25px;padding:24px"><b class="blue">تفاصيل خطة السداد</b><div id="plan" class="big"></div><div id="planinfo" class="mut"></div><p class="small mut">يمكنك تعديل تفاصيل ومواعيد كل قسط يدوياً في الخطوة التالية.</p></div>`}
  if(step===3){body+=`<div class="card grid3 center" style="padding:12px"><div><small class="mut">المجموع الكلي</small><b style="display:block">${fmt(d.total)}</b></div><div><small class="mut">الدفعة المقدمة</small><b style="display:block">${fmt(d.advance)}</b></div><div><small class="mut">حالة التوزيع</small><b id="balance"></b></div></div><label class="row blue"><input type="checkbox" onchange="document.querySelectorAll('.iselect').forEach(e=>e.checked=this.checked)">تحديد الكل</label><div id="installEdit">${editInstallments()}</div><p class="small mut">عند تغيير مبلغ قسط يصبح ثابتًا يدويًا، ويعاد توزيع المتبقي بالتساوي على الأقساط الأخرى. استخدم زر إعادة التوزيع لإلغاء تثبيت أي قسط.</p>${btn('＋ إضافة دفعة يدوية','manualInstall()','soft full')}${photoSection('صور العقد الورقي أو المستندات',d.docs,'addDraftDocs','delDraftDoc')}`}
  body+=`<div class="grid2" style="margin-top:24px">${step?btn('السابق','previousStep()','out'):btn('إلغاء',"go('home')",'out')}${btn(step===3?'تأكيد وحفظ العقد':'التالي','nextStep()')}</div>`;
  page(header(d.edit?'تعديل العقد':'إضافة عقد تقسيط جديد','',"go('home')"),body);
  if(step===1){
    ['cost','loading','totalDirect','costOpt'].forEach(id=>{let el=document.getElementById(id);if(el)el.addEventListener('input',updatePricePreview)});
    let cd=document.getElementById('cdate');
    if(cd)cd.addEventListener('change',dateLabel)
  }
  if(step===2){document.querySelectorAll('input').forEach(e=>e.addEventListener('input',updatePlan));updatePlan()}
  if(step===3)balance()
}
function updateShares(){capture();document.getElementById('ownerpct').textContent=fmt(draft.shares.find(s=>s.id==='owner')?.pct||0)+'%'}
function counter(id,t,n){return `<div class="field"><div class="mut small">${t}</div><div class="counter"><button onclick="adjust('${id}',-1)">−</button><input type="number" min="1" max="600" id="${id}" value="${n}"><button onclick="adjust('${id}',1)">+</button></div></div>`}
function adjust(id,n){let e=document.getElementById(id);e.value=Math.max(1,Math.min(600,N(e.value)+n));updatePlan()}
function periodChanged(){capture();draft.first=addDate(draft.date,draft.period,draft.repeat);render()}
function installmentPlanKey(d){return JSON.stringify({total:r(N(d.total)),advance:r(N(d.advance)),mode:d.mode||'count',count:Math.max(1,Math.floor(N(d.count)||1)),amount:r(N(d.amount)),period:d.period||'monthly',repeat:Math.max(1,Math.floor(N(d.repeat)||1)),first:String(d.first||'')})}
function ensureInstallmentPlanKey(d){
  if(d&&Array.isArray(d.installments)&&d.installments.length&&!d.installmentPlanKey)d.installmentPlanKey=installmentPlanKey(d);
  return d&&d.installmentPlanKey||''
}
function calcPlan(){
  let d=draft,total=r(d.total-d.advance),n=d.mode==='amount'?Math.ceil(total/Math.max(.01,d.amount)):d.count;
  if(!Number.isFinite(n)||n<1||n>600)return[];
  let a=[],unit=Math.max(.01,N(S().round)),base=d.mode==='amount'?d.amount:Math.floor(total/n/unit)*unit;
  if(base<=0)base=r(total/n);
  let left=total;
  if(d.mode==='count'){
    let extra=r(total-base*n);
    for(let i=0;i<n;i++){
      let v=r(base+Math.min(Math.max(0,extra),unit));
      extra=r(extra-Math.max(0,v-base));
      if(i===n-1)v=left;
      a.push({id:uid(),no:i+1,date:addDate(d.first,d.period,i*d.repeat),amount:v,payments:[],discount:0});
      left=r(left-v)
    }
  }else for(let i=0;i<n;i++){
    let v=r(Math.min(left,base));
    a.push({id:uid(),no:i+1,date:addDate(d.first,d.period,i*d.repeat),amount:v,payments:[],discount:0});
    left=r(left-v)
  }
  return a
}
function updatePlan(){
  capture();
  let a=calcPlan();
  document.getElementById('plan').textContent=a.length?m(a[0].amount):'—';
  document.getElementById('planinfo').textContent=a.length?`قيمة القسط الأول من الأقساط الـ ${a.length}`:'أدخل مبلغاً وعدداً صالحين (حتى 600 قسط)'
}
function previousStep(){capture();step--;render()}
function nextStep(){
  capture();
  let d=draft;
  if(step===0&&!get('customers',d.customer))return toast('اختر الزبون أولاً',true);
  if(step===1){
    if(!d.item.trim()||!contractUnitSelected(d.unitId,d.id)||d.cost<0||d.total<=0||d.advance<0||d.advance>=d.total||d.loading<0)return toast('تحقق من السعر والمقدمة واسم المادة',true);
    if(d.shares.some(s=>s.pct<0||s.pct>100)||sum(d.shares.map(s=>s.pct))!==100)return toast('يجب أن يكون مجموع نسب المساهمين 100%',true);
    d.first=addDate(d.date,d.period,d.repeat)
  }
  if(step===2){
    if(d.mode==='amount'&&d.amount<=0)return toast('أدخل مبلغ القسط',true);
    const hasManualLocks=(d.installments||[]).some(i=>i.amountLocked===true),nextPlanKey=installmentPlanKey(d),planChanged=d.installmentPlanKey!==nextPlanKey;
    let clearedManualValues=false;
    if(!d.installments.length||planChanged){clearedManualValues=hasManualLocks;d.installments=calcPlan();d.installmentPlanKey=nextPlanKey}else if(hasManualLocks&&!rebalanceDraftInstallments())return toast('مجموع الأقساط المثبتة يدويًا لا يسمح بتوزيع المبلغ المتبقي. خفّض قسطًا مثبتًا أو أعده للتوزيع التلقائي.',true);
    if(!d.installments.length||d.installments.some(i=>i.amount<=0))return toast('تحقق من خطة السداد',true);
    if(clearedManualValues)toast('تغيرت إعدادات خطة السداد؛ أُعيد إنشاء الجدول بالقيم الجديدة.')
  }
  if(step===3)return saveContract();
  step++;
  render();
  window.scrollTo(0,0)
}
function rebalanceDraftInstallments(){
  if(!draft||!Array.isArray(draft.installments))return false;
  const rows=draft.installments,targetCents=Math.round((N(draft.total)-N(draft.advance))*100),locked=rows.filter(i=>i.amountLocked===true),flexible=rows.filter(i=>i.amountLocked!==true),lockedCents=locked.reduce((t,i)=>t+Math.round(N(i.amount)*100),0),remainingCents=targetCents-lockedCents;
  if(!flexible.length)return remainingCents===0;
  if(remainingCents<flexible.length)return false;
  const each=Math.floor(remainingCents/flexible.length),extra=remainingCents%flexible.length;
  flexible.forEach((i,index)=>{i.amount=(each+(index<extra?1:0))/100});
  return true
}
function setDraftInstallmentAmount(index,value){
  const i=draft?.installments?.[index];
  if(!i)return;
  i.amount=Math.max(0,r(N(value)));
  i.amountLocked=true;
  rebalanceDraftInstallments();
  const root=document.getElementById('installEdit');
  if(root){
    root.querySelectorAll('[data-installment-amount]').forEach(el=>{
      const n=Number(el.getAttribute('data-installment-amount'));
      if(Number.isInteger(n)&&n!==index&&draft.installments[n])el.value=fmt(draft.installments[n].amount).replace(/,/g,'')
    });
    root.querySelectorAll('[data-installment-state]').forEach(el=>{
      const n=Number(el.getAttribute('data-installment-state'));
      if(draft.installments[n]){
        const fixed=draft.installments[n].amountLocked===true;
        el.textContent=fixed?'ثابت يدويًا':'تلقائي';
        el.className='small '+(fixed?'green':'mut')
      }
    })
  }
  balance()
}
function unlockDraftInstallment(index){const i=draft?.installments?.[index];if(!i)return;delete i.amountLocked;rebalanceDraftInstallments();refreshEdits()}
function removeDraftInstallment(index){
  if(!draft?.installments?.[index])return;
  draft.installments.splice(index,1);
  draft.installments.forEach((i,j)=>i.no=j+1);
  if(draft.mode==='count')draft.count=Math.max(1,draft.installments.length);
  draft.installmentPlanKey=installmentPlanKey(draft);
  rebalanceDraftInstallments();
  refreshEdits()
}
function editInstallments(){return draft.installments.map((i,j)=>`<div class="card"><div class="row"><input class="iselect" type="checkbox"><b class="blue">#${j+1}</b><input aria-label="تاريخ القسط" type="date" lang="en" dir="ltr" value="${i.date}" style="flex:1;min-width:0;border:0;background:transparent" onchange="draft.installments[${j}].date=this.value">${ib('trash',`removeDraftInstallment(${j})`,'حذف القسط')}</div><div class="line"></div><div class="row between"><span class="mut">المبلغ</span><span data-installment-state="${j}" class="small ${i.amountLocked?'green':'mut'}">${i.amountLocked?'ثابت يدويًا':'تلقائي'}</span></div><div class="row"><input data-installment-amount="${j}" aria-label="مبلغ القسط رقم ${j+1}" type="number" min="0" step="0.01" value="${i.amount}" style="width:70%;padding:10px;border:1px solid var(--line);border-radius:13px;color:var(--p);text-align:center;font-weight:bold" oninput="setDraftInstallmentAmount(${j},this.value)">${esc(S().currency)}</div>${i.amountLocked?btn('إعادة هذا القسط للتوزيع التلقائي',`unlockDraftInstallment(${j})`,'out full'):''}</div>`).join('')}
function balance(){
  let e=document.getElementById('balance');
  if(!e||!draft)return;
  const target=r(draft.total-draft.advance),actual=r(sum(draft.installments.map(i=>i.amount))),diff=r(target-actual),lockedTotal=r(sum(draft.installments.filter(i=>i.amountLocked===true).map(i=>i.amount)));
  if(!diff){e.className='green';e.textContent='متطابق ✓'}else if(lockedTotal>target){e.className='red';e.textContent='الأقساط المثبتة تتجاوز المتبقي بـ '+fmt(lockedTotal-target)}else{e.className='red';e.textContent=(diff>0?'متبقي ':'زيادة ')+fmt(Math.abs(diff))+' — راجع الأقساط المثبتة'}
}
function refreshEdits(){const box=document.getElementById('installEdit');if(box)box.innerHTML=editInstallments();balance()}
function manualInstall(){
  let a=draft.installments;
  a.push({id:uid(),no:a.length+1,date:addDate(a.at(-1)?.date||draft.first,draft.period,draft.repeat),amount:0,payments:[],discount:0});
  if(draft.mode==='count')draft.count=a.length;
  draft.installmentPlanKey=installmentPlanKey(draft);
  rebalanceDraftInstallments();
  refreshEdits()
}
function saveContractLegacy(){
  let d=draft;
  if(!d.installments.length||d.installments.some(i=>i.amount<=0||!i.date)||r(sum(d.installments.map(i=>i.amount))+d.advance)!==d.total)return toast('يجب أن يتطابق توزيع الأقساط مع المبلغ المتبقي',true);
  d.installments.forEach((i,j)=>i.no=j+1);
  d.customerSnapshot=customerSnapshotWithoutPhoto(d.customer);
  d.guarantorSnapshot=guarantorSnapshotWithoutPhoto(d.guarantor);
  if(d.edit&&!d.advanceReceipt&&d.advance)d.advanceReceipt=++db.receipt;
  if(!d.edit){d.no=++db.seq;d.created=new Date().toISOString();if(d.advance)d.advanceReceipt=++db.receipt;db.contracts.push(d)}else db.contracts[db.contracts.findIndex(c=>c.id===d.id)]=d;
  let was=d.edit;
  delete d.edit;
  log(was?'تعديل عقد':'إنشاء عقد تقسيط جديد',`${d.item} — ${customer(d).name}`,d.total,was?'التعديلات':'الكل');
  cid=d.id;
  draft=null;
  go('home');
  if(!was)afterAction('contract',cid);else toast('تم حفظ التعديلات')
}
function showContract(id){cid=id;expanded=false;go('detail')}
function detail(){
  let c=con(cid);
  if(!c)return go('home');
  let a=[...c.installments].sort((i,j)=>(irem(i)<=0)-(irem(j)<=0)||i.date.localeCompare(j.date));
  let cu=customer(c),g=guar(c),rem=remain(c),hasPhone=String(cu.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0;
  let heroContacts=hasPhone?`<div class="employee-hero-contacts"><button type="button" class="merchant-circle-btn is-call is-hero-lg" onclick="event.stopPropagation();callChooser(customer(con('${c.id}')))" aria-label="اتصال بالزبون" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-hero-lg" onclick="event.stopPropagation();waChooser(customer(con('${c.id}')),'')" aria-label="واتساب الزبون" title="واتساب">${I('wa')}</button></div>`:'';
  let pills=`<div class="pill-action-grid-3 contract-detail-pills"><button type="button" class="pill-action-btn" onclick="deferSheet()">${I('calendar')}<span>تأجيل الاستحقاق</span></button>${rem>0?`<button type="button" class="pill-action-btn is-disc" onclick="contractDiscountForm()">${I('tag')}<span>خصم مديونية</span></button><button type="button" class="pill-action-btn is-return" onclick="bulkSheet()">${I('wallet')}<span>دفع / توزيع</span></button>`:''}</div>`;
  page(header('تفاصيل العقد',`<div class="supplier-profile-menu-wrap contract-profile-menu-wrap"><button class="ic" type="button" onclick="toggleContractProfileMenu(event)" title="خيارات العقد" aria-label="خيارات العقد">${I('more')}</button>${contractProfileMenuOpen?`<div class="supplier-profile-dropdown" role="menu">${c.settlement?`<button type="button" role="menuitem" onclick="contractProfileMenuAction('cancelSettlement')">${I('history')}<span>إلغاء المخالصة وإعادة فتح العقد</span></button>`:''}<button type="button" role="menuitem" onclick="contractProfileMenuAction('edit')">${I('edit')}<span>تعديل العقد</span></button><button type="button" role="menuitem" class="is-danger" onclick="contractProfileMenuAction('delete')">${I('trash')}<span>حذف العقد</span></button></div>`:''}</div>`+ib('printer',"showDoc('contract')",'طباعة')+ib('history','documents()','سجل المستندات'),"contractProfileMenuOpen=false;go('home')"),`<div class="card hero contract-hero-compact"><div class="contract-hero-top"><div class="customer-identity contract-identity-rtl" onclick="${cu.id?`openCustomer('${cu.id}')`:`showContract('${c.id}')`}" style="cursor:pointer" role="button" aria-label="فتح ملف الزبون">${customerAvatar(cu,52)}<div class="contract-hero-copy"><b class="contract-hero-name">${esc(cu.name)}</b><div class="hero-sub">${esc(c.item)}</div></div></div>${heroContacts}</div><div class="contract-hero-expand">${ib(expanded?'down':'chev','expanded=!expanded;render()','المعلومات')}</div></div>${expanded?`<div class="card"><div class="section blue">معلومات الزبون</div><div class="tile">الهاتف: <a class="ltr num-ltr" href="tel:${esc(cu.phone)}">${esc(cu.phone)}</a><br>${esc(cu.address||'')}</div>${g.name?`<div class="tile"><div class="row" style="gap:9px">${personAvatar(g,'guarantors',38)}<span>الكفيل: ${esc(g.name)} — ${esc(g.phone||'')}</span></div></div>`:''}<div class="section blue">معلومات العقد</div><div class="grid2">${stat('تاريخ الشراء',dateStr(c.date),'mut')}${stat('المقدمة',m(c.advance),'green')}${stat('كلفة المادة',m(c.cost))}${stat('مبلغ البيع',m(c.total),'green')}</div><div class="line"></div>${option('أرباح وحصص المساهمين<br><small class="mut">'+c.shares.length+' مساهم</small>','partnerSheet()','users')}</div>`:''}${lateInfo(c).n?`<div class="card" style="border-color:var(--stock-alert-border);border-top:3px solid var(--status-expense,#DC2626)"><div class="row between"><div><b class="red">متأخر: ${lateInfo(c).n} قسط — <span class="num-ltr">${fmt(lateInfo(c).amount)} ${esc(S().currency)}</span></b><div class="small mut">أقدم قسط متأخر: ${dateStr(((c.installments||[]).filter(i=>irem(i)>0&&islate(i)).sort((x,y)=>x.date.localeCompare(y.date))[0]||{}).date||'')}</div></div>${btn('تذكير','remindSheet(cid)','bad')}</div></div>`:''}${photoSection('صور العقد الورقي والمستندات',c.docs,'addContractDocs','delContractDoc')}${trustReceiptContractInline(c)}<div class="grid2 contract-totals-grid"><div class="card contract-stat-card is-total"><div class="small mut">المبلغ الكلي</div><b class="num-ltr">${fmt(c.total)} ${esc(S().currency)}</b></div><div class="card contract-stat-card ${rem>0?'is-rem':'is-paid'}"><div class="small mut">المبلغ المتبقي</div><b class="num-ltr">${fmt(rem)} ${esc(S().currency)}</b></div></div>${pills}<div class="section">جدول الدفعات (${fmt(a.length)})</div>${a.map(i=>installCard(c,i)).join('')}`,false,'')
}
function installCard(c,i){
  let st=status(i),color=irem(i)<=0?'green':islate(i)?'red':'orange',mvCls=irem(i)<=0?'is-paid-inst':islate(i)?'is-late-inst':'is-due-inst';
  return `<div class="card install-card-unified ${mvCls}"><div class="row between"><div class="row ${color}"><span class="chip num-ltr" style="background:var(--${color});color:white;border:0">#${i.no}</span><b>${st}</b>${islate(i)?`<span class="badge num-ltr">${lateDays(i)} يوم</span>`:''}</div><b class="mut ltr num-ltr">${dateStr(i.date)}</b></div><div class="grid2" style="margin-top:12px"><div><div class="small mut">المستحق</div><b class="blue num-ltr" style="font-size:19px">${fmt(i.amount)} ${esc(S().currency)}</b></div><div><div class="small mut">المدفوع</div><b class="green num-ltr" style="font-size:19px">${fmt(ipaid(i))} ${esc(S().currency)}</b></div></div>${progress(ipaid(i)+idisc(i),i.amount)}${idisc(i)?`<div class="discount-pill small">خصم مطبق على القسط: <span class="num-ltr">${fmt(idisc(i))} ${esc(S().currency)}</span></div>`:''}<div class="grid2"><button class="btn" ${irem(i)<=0?'disabled':''} onclick="paySheet('${i.id}')">دفع</button>${btn('حركات ('+(i.payments.length+(i.discountEntries||[]).length)+')',`movements('${i.id}')`,'out')}</div></div>`
}
const inst=id=>con(cid)?.installments.find(i=>i.id===id);
function paySheet(id,pid=''){
  let i=inst(id),p=i.payments.find(p=>p.id===pid);
  if(p&&con(cid).settlement)return toast('ألغِ المخالصة أولاً قبل تعديل الدفعات',true);
  let limit=r(irem(i)+(p?.amount||0));
  openSheet(p?'تعديل دفعة مسجلة':'تسجيل دفعة للقسط المستحق',`<p class="mut">المتبقي لهذا القسط: ${m(limit)}</p>${field('paydate','',p?.date||today(),'date','تاريخ الدفع')}${field('payamount','',p?.amount||limit,'number','المبلغ المدفوع',true)}${paymentMethodField('paymethod',p?.method||'نقدي')}${field('paynotes','ملاحظات (اختياري)',p?.notes||'')}${btn(p?'حفظ التعديلات':'حفظ الدفعة',`savePay('${id}','${pid}')`,'full')}`)
}
function savePay(id,pid){
  let c=con(cid),i=inst(id),p=i.payments.find(p=>p.id===pid),amount=N(V('payamount')),date=V('paydate'),limit=r(irem(i)+(p?.amount||0));
  if(amount<=0||amount>limit||!date)return toast('المبلغ غير صالح أو يتجاوز المتبقي',true);
  const oldPays=i.payments.slice(),oldMoves=structuredClone(db.cashMoves||[]),oldReceipt=db.receipt;
  let data={id:pid||uid(),amount,date,notes:V('paynotes'),method:normalizePaymentMethod(V('paymethod')),receipt:p?.receipt||++db.receipt,created:p?.created||new Date().toISOString()};
  if(p)i.payments[i.payments.indexOf(p)]=data;else i.payments.push(data);
  syncIncomeMove('contractPayment',data.id,{title:'تحصيل قسط — '+customer(c).name+' — '+c.item+' (#'+i.no+')',amount:data.amount,date:data.date,notes:methodNote(data.method,data.notes)});
  if(!save()){i.payments=oldPays;db.cashMoves=oldMoves;db.receipt=oldReceipt;return}
  log(p?'تعديل دفعة':'سداد قسط',`${customer(c).name} — ${c.item} — قسط ${i.no}`,amount,p?'التعديلات':'السدادات');
  closeAll();
  render();
  if(!p)afterAction('payment',cid,id,data.id);else toast('تم حفظ التعديلات')
}
function movements(id){
  let i=inst(id),payments=i.payments||[],discounts=i.discountEntries||[];
  openSheet('حركات القسط رقم '+i.no,`<p>عدد حركات السداد: ${payments.length} • عدد الخصومات: ${discounts.length}</p><div class="grid3">${stat('المستحق',fmt(i.amount))}${stat('المدفوع نقداً',fmt(ipaid(i)),'green')}${stat('المتبقي',fmt(irem(i)),'red')}</div><div class="line"></div><div class="section">الدفعات النقدية</div>${payments.map(p=>`<div class="card row"><div class="grow"><b class="green">دفعة: ${m(p.amount)}</b><div>${dateStr(p.date)}</div><small>طريقة الدفع: ${esc(p.method||'نقدي')}</small><small>${esc(p.notes||'')}</small></div>${ib('file',`showDoc('payment','${id}','${p.id}')`,'سند')}${ib('edit',`paySheet('${id}','${p.id}')`,'تعديل')}${ib('trash',`confirmBox('هل تريد حذف هذه الدفعة؟',&quot;deletePay('${id}','${p.id}')&quot;)`,'حذف')}</div>`).join('')||'<p class="mut center">لا توجد دفعات نقدية</p>'}<div class="section">الخصومات (لا تدخل الخزينة)</div>${discounts.map(d=>`<div class="card row discount-movement"><div class="grow"><b class="discount-value">خصم من المديونية: ${m(d.amount)}</b><div>${dateStr(d.date)}</div><small>${esc(d.notes||'خصم من المديونية')}</small></div><button class="ic" onclick="editContractDiscountForm('${d.discountId||d.id}')" title="تعديل الخصم">${I('edit')}</button><button class="ic" onclick="deleteContractDiscount('${d.discountId||d.id}')" title="حذف الخصم">${I('trash')}</button></div>`).join('')||'<p class="mut center">لا توجد خصومات</p>'}${btn('＋ إضافة خصم لهذا العقد',`contractDiscountForm()`,'discount-action full')}${btn('إغلاق','closeSheet()','out full')}`)
}
function contractDiscountForm(){
  let c=con(cid);
  if(!c)return;
  let rem=remain(c);
  if(rem<=0)return toast('لا توجد مديونية متبقية لإضافة خصم');
  openSheet('إضافة خصم على العقد',`<div class="tile">المديونية المتبقية: <b class="red">${m(rem)}</b><p class="small mut">سيُوزع الخصم على الأقساط غير المسددة حسب أقرب تاريخ استحقاق. الخصم لا يُسجل كدفعة ولا يضاف للخزينة.</p></div>${field('cdamount','قيمة الخصم','','number','مبلغ الخصم')}${field('cddate','تاريخ الخصم',today(),'date','تاريخ الخصم')}${field('cdnotes','سبب الخصم / ملاحظات','','textarea','ملاحظات (اختياري)')}${btn('حفظ الخصم',`saveContractDiscount()`,'discount-action full')}`)
}
function saveContractDiscount(){
  let c=con(cid),amount=r(N(V('cdamount'))),date=V('cddate')||today(),notes=V('cdnotes').trim();
  if(!c||amount<=0||amount>remain(c)+0.001||!date)return toast('قيمة الخصم غير صحيحة أو تتجاوز المديونية المتبقية',true);
  let old=c.installments.map(i=>({i,entries:structuredClone(i.discountEntries||[])})),discountId=uid(),left=amount;
  for(let i of c.installments.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)))){
    let part=r(Math.min(irem(i),left));
    if(part>0){
      i.discountEntries=i.discountEntries||[];
      i.discountEntries.push({id:uid(),discountId,amount:part,date,notes,createdAt:new Date().toISOString()});
      left=r(left-part)
    }
    if(left<=0.001)break
  }
  if(left>0.001){old.forEach(x=>{x.i.discountEntries=x.entries});return toast('تعذر توزيع الخصم على الأقساط',true)}
  if(!save()){old.forEach(x=>{x.i.discountEntries=x.entries});return}
  log('خصم من عقد تقسيط',`${customer(c).name} — ${c.item}`,amount,'خصومات العملاء');
  closeAll();
  render();
  toast('تم تسجيل الخصم وخفض المديونية دون إضافة للخزينة')
}
function findContractDiscount(discountId){
  let c=con(cid);
  if(!c)return[];
  return c.installments.flatMap(i=>(i.discountEntries||[]).filter(x=>(x.discountId||x.id)===discountId).map(x=>({i,x})))
}
function editContractDiscountForm(discountId){
  let a=findContractDiscount(discountId);
  if(!a.length)return toast('سجل الخصم غير موجود',true);
  let d=a[0].x,total=sum(a.map(z=>z.x.amount));
  openSheet('تعديل خصم مسجل',`<div class="tile">قيمة الخصم الحالية: <b class="orange">${m(total)}</b></div>${field('cedamount','قيمة الخصم',total,'number','مبلغ الخصم')}${field('ceddate','تاريخ الخصم',d.date||today(),'date','تاريخ الخصم')}${field('cednotes','سبب الخصم / ملاحظات',d.notes||'','textarea','ملاحظات')}${btn('حفظ التعديلات',`updateContractDiscount('${discountId}')`,'full')}`)
}
function updateContractDiscount(discountId){
  let c=con(cid),a=findContractDiscount(discountId);
  if(!c||!a.length)return toast('سجل الخصم غير موجود',true);
  if(c.settlement)return toast('ألغِ المخالصة أولاً قبل تعديل الخصم',true);
  let oldTotal=sum(a.map(z=>z.x.amount)),amount=r(N(V('cedamount'))),date=V('ceddate')||today(),notes=V('cednotes').trim();
  if(amount<=0||amount>remain(c)+oldTotal+0.001||!date)return toast('قيمة الخصم غير صحيحة أو تتجاوز المديونية المتاحة',true);
  let old=c.installments.map(i=>({i,entries:structuredClone(i.discountEntries||[])}));
  c.installments.forEach(i=>i.discountEntries=(i.discountEntries||[]).filter(x=>(x.discountId||x.id)!==discountId));
  let left=amount;
  for(let i of c.installments.slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)))){
    let part=r(Math.min(irem(i),left));
    if(part>0){
      i.discountEntries=i.discountEntries||[];
      i.discountEntries.push({id:uid(),discountId,amount:part,date,notes,createdAt:new Date().toISOString()});
      left=r(left-part)
    }
    if(left<=0.001)break
  }
  if(left>0.001){old.forEach(x=>{x.i.discountEntries=x.entries});return toast('تعذر توزيع قيمة الخصم الجديدة',true)}
  if(!save()){old.forEach(x=>{x.i.discountEntries=x.entries});return}
  log('تعديل خصم عقد',`${customer(c).name} — ${c.item}`,amount-oldTotal,'خصومات العملاء');
  closeAll();
  render();
  toast('تم تعديل الخصم دون التأثير على الخزينة')
}
function deleteContractDiscount(discountId){
  let c=con(cid);
  if(!findContractDiscount(discountId).length)return toast('سجل الخصم غير موجود',true);
  if(c?.settlement)return toast('ألغِ المخالصة أولاً قبل حذف الخصم',true);
  confirmBox('حذف هذا الخصم من مديونية العقد؟ لن يتغير رصيد الخزينة.',`confirmDeleteContractDiscount('${discountId}')`)
}
function confirmDeleteContractDiscount(discountId){
  let c=con(cid),a=findContractDiscount(discountId);
  if(!c||!a.length)return toast('سجل الخصم غير موجود',true);
  let old=c.installments.map(i=>({i,entries:structuredClone(i.discountEntries||[])})),amount=sum(a.map(z=>z.x.amount));
  c.installments.forEach(i=>i.discountEntries=(i.discountEntries||[]).filter(x=>(x.discountId||x.id)!==discountId));
  if(!save()){old.forEach(x=>{x.i.discountEntries=x.entries});return}
  log('حذف خصم عقد',`${customer(c).name} — ${c.item}`,-amount,'التعديلات');
  closeAll();
  render();
  toast('تم حذف الخصم وإعادة حساب المديونية')
}
function deletePay(id,pid){
  const snap=structuredClone(db);
  if(con(cid).settlement){closeAll();return toast('ألغِ المخالصة أولاً قبل حذف الدفعات',true)}
  let i=inst(id),p=i.payments.find(x=>x.id===pid);
  if(!p)return;
  i.payments=i.payments.filter(x=>x.id!==pid);
  removeIncomeMove('contractPayment',p.id);
  if(!save()){db=snap;return}
  log('حذف دفعة',con(cid).item,p.amount,'المحذوفات');
  closeAll();
  render();
  toast('تم حذف الدفعة')
}
let bulkMode='split',discountMode='fixed';
function bulkSheet(mode='split',replace=false){
  bulkMode=mode;
  let c=con(cid),html=`<div class="grid2">${btn('توزيع دفعة',"bulkSheet('split',true)",mode==='split'?'':'out')}${btn('دفع كامل',"bulkSheet('full',true)",mode==='full'?'':'out')}</div><p class="mut">${mode==='split'?'سيتم توزيع المبلغ المدخل على الأقساط المستحقة بالتسلسل.':'المبلغ الكلي المتبقي'}</p><div class="big ${mode==='split'?'orange':'blue'}">${m(remain(c))}</div>`;
  if(mode==='full')html+=`<div class="chips"><button id="df" class="chip on" onclick="setDiscount('fixed')">مبلغ ثابت</button><button id="dp" class="chip" onclick="setDiscount('percent')">نسبة (%)</button></div>${field('discount','قيمة الخصم الممنوح','','number')}<div class="tile center"><small class="blue">المبلغ المدفوع الفعلي (بعد الخصم)</small><div class="big green" id="afterdiscount">${m(remain(c))}</div></div>`;
  html+=field('bdate','',today(),'date','تاريخ الدفع')+(mode==='split'?field('bamount','المبلغ المراد توزيعه','','number','',true):'')+paymentMethodField('bmethod','نقدي')+field('bnotes','ملاحظات (اختياري)')+btn(mode==='split'?'توزيع الدفعة':'تأكيد السداد الكامل والمخالصة','applyBulk()',mode==='full'?'good full':'full');
  (replace?replaceSheet:openSheet)(mode==='split'?'توزيع دفعة على الأقساط':'سداد كامل مع خصم ومخالصة',html);
  discountMode='fixed';
  document.getElementById('discount')?.addEventListener('input',discountPreview)
}
function setDiscount(k){
  discountMode=k;
  document.getElementById('df').classList.toggle('on',k==='fixed');
  document.getElementById('dp').classList.toggle('on',k==='percent');
  discountPreview()
}
function discountValue(){let v=N(V('discount'));return r(discountMode==='percent'?remain(con(cid))*v/100:v)}
function discountPreview(){document.getElementById('afterdiscount').textContent=m(remain(con(cid))-discountValue())}
function applyBulk(){
  const snap=structuredClone(db);
  let c=con(cid),rem=remain(c),d=bulkMode==='full'?discountValue():0,amount=bulkMode==='full'?r(rem-d):N(V('bamount')),date=V('bdate'),notes=V('bnotes'),method=normalizePaymentMethod(V('bmethod'));
  if(!date||d<0||d>rem||amount<0||amount>rem||(!amount&&bulkMode==='split'))return toast('تحقق من المبلغ والخصم',true);
  let left=amount,discountLeft=d,receipt=++db.receipt,first=null,discountAllocations=[];
  for(let i of c.installments.slice().sort((a,b)=>a.date.localeCompare(b.date))){
    let v=Math.min(irem(i),left);
    if(v>0){
      let p={id:uid(),amount:r(v),date,notes,method,receipt,created:new Date().toISOString()};
      i.payments=i.payments||[];
      i.payments.push(p);
      syncIncomeMove('contractPayment',p.id,{title:'تحصيل قسط — '+customer(c).name+' — '+c.item+' (#'+i.no+')',amount:p.amount,date:p.date,notes:methodNote(p.method,p.notes)});
      if(!first)first={i:i.id,p:p.id};
      left=r(left-v)
    }
    if(bulkMode==='full'){
      let x=Math.min(irem(i),discountLeft);
      if(x>0){i.settlementDiscount=r(N(i.settlementDiscount)+x);discountAllocations.push({installmentId:i.id,amount:r(x)})}
      discountLeft=r(discountLeft-x)
    }
  }
  if(bulkMode==='full'){c.settlement={date,discount:d,amount,receipt,notes,method,discountAllocations};c.closedDate=date}
  if(!save()){db=snap;return}
  log(bulkMode==='full'?'سداد كامل ومخالصة':'توزيع دفعة',`${customer(c).name} — ${c.item}`,amount,'السدادات');
  closeAll();
  render();
  afterAction(bulkMode==='full'?'settlement':'bulk',cid,first?.i,first?.p,receipt)
}
function deferSheet(){
  let c=con(cid),a=c.installments.filter(i=>irem(i)>0);
  if(!a.length)return toast('لا توجد أقساط غير مسددة');
  openSheet('تأجيل الاستحقاق',`<p class="mut">${esc(customer(c).name)} • ${esc(c.item)}</p><b class="mut">1 — نطاق التعديل</b><div class="grid2">${btn('قسط محدد',"setScope(false)",'soft')}${btn('كل غير المسدد ('+a.length+')',"setScope(true)",'out')}</div><label class="field" id="deferselect"><span>اختر القسط المطلوب تعديله</span><select id="deferid" onchange="deferPreview()">${a.map(i=>`<option value="${i.id}">قسط #${i.no} • ${dateStr(i.date)} • ${m(irem(i))}</option>`).join('')}</select></label><p class="mut small">أقصى حد لهذا القسط منفرداً: 30 يوم</p><b class="mut">2 — الموعد الجديد</b><div class="chips">${[3,7,15,30].map(n=>`<button class="chip" onclick="document.getElementById('days').value=${n};deferPreview()">+${n} يوم</button>`).join('')}</div>${counter('days','يوم تأجيل',7)}${field('deferdate','','','date','اختيار من التقويم')}<div class="tile green" id="deferpreview"></div><b class="mut">3 — سبب التأجيل (اختياري)</b><div class="chips">${['تأخر الراتب','ظرف مالي طارئ','تعديل يوم الراتب'].map(t=>`<button class="chip" onclick="document.getElementById('reason').value='${t}'">${t}</button>`).join('')}</div>${field('reason','ملاحظة أو سبب التعديل')}${btn('تأكيد وحفظ الموعد الجديد','applyDefer()','full')}`);
  window.deferAll=false;
  document.getElementById('days').addEventListener('input',deferPreview);
  document.getElementById('deferdate').addEventListener('change',()=>{
    let i=inst(V('deferid'));
    document.getElementById('days').value=Math.round((new Date(V('deferdate'))-new Date(i.date))/86400000);
    deferPreview()
  });
  let b=document.querySelectorAll('.sheet .counter button');
  b[0].onclick=()=>{document.getElementById('days').value=Math.max(1,N(V('days'))-1);deferPreview()};
  b[1].onclick=()=>{document.getElementById('days').value=N(V('days'))+1;deferPreview()};
  deferPreview()
}
function setScope(a){window.deferAll=a;document.getElementById('deferselect').classList.toggle('hidden',a);deferPreview()}
function deferPreview(){
  let i=inst(V('deferid')),n=N(V('days'));
  document.getElementById('deferpreview').textContent=i?`معاينة: ${dateStr(i.date)} ← ${dateStr(addDate(i.date,'daily',n))}${window.deferAll?' (جميع الأقساط غير المسددة)':''}`:''
}
function applyDefer(){
  let c=con(cid),n=N(V('days')),reason=V('reason');
  if(n<1||!Number.isInteger(n)||(!window.deferAll&&n>30))return toast('عدد أيام التأجيل غير صالح',true);
  let a=window.deferAll?c.installments.filter(i=>irem(i)>0):[inst(V('deferid'))];
  a.forEach(i=>{let old=i.date;i.date=addDate(i.date,'daily',n);(i.deferHistory??=[]).push({old,new:i.date,reason,date:today()})});
  log('تأجيل الاستحقاق',`${c.item} — ${n} يوم — ${reason}`);
  closeAll();
  render();
  toast('تم حفظ الموعد الجديد')
}
function cancelSettlement(){
  let c=con(cid),s=c?.settlement;
  if(!c||!s)return;
  const previous=structuredClone(c),cashBefore=structuredClone(db.cashMoves||[]);
  const removedPaymentIds=[];
  const allocations=new Map((Array.isArray(s.discountAllocations)?s.discountAllocations:[]).map(x=>[String(x.installmentId),N(x.amount)]));
  c.installments=(c.installments||[]).map(i=>{
    const payments=Array.isArray(i.payments)?i.payments:[];
    for(const p of payments)if(String(p.receipt)===String(s.receipt))removedPaymentIds.push(String(p.id));
    const restored={...i,payments:payments.filter(p=>String(p.receipt)!==String(s.receipt))};
    const allocated=allocations.get(String(i.id))||0;
    if(allocated>0)restored.settlementDiscount=r(Math.max(0,N(restored.settlementDiscount)-allocated));
    if(!N(restored.settlementDiscount))delete restored.settlementDiscount;
    return restored
  });
  if(removedPaymentIds.length){const ids=new Set(removedPaymentIds);db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='contractPayment'&&ids.has(String(x.sourceId))))}
  delete c.settlement;
  delete c.closedDate;
  if(!save()){
    Object.assign(c,previous);
    db.cashMoves=cashBefore;
    return toast('تعذر حفظ إلغاء المخالصة؛ تمت إعادة البيانات السابقة دون تغيير',true)
  }
  log('إلغاء مخالصة',c.item,s.amount);
  closeAll();
  render();
  toast('تم إلغاء المخالصة وإزالة قيود خزينة الدفعات المرتبطة مع الحفاظ على الخصومات السابقة')
}
function contractMenu(){openSheet('خيارات العقد',(con(cid).settlement?option('إلغاء المخالصة وإعادة فتح العقد',`confirmBox('هل تريد إلغاء دفعة المخالصة والخصم؟','cancelSettlement()')`,'history'):'')+option('تعديل العقد',`closeAll();startWizard('${cid}')`,'edit')+option('حذف العقد',`confirmBox('هل تريد نقل العقد إلى سلة المحذوفات؟ ستُخصم مقدمته وأقساطه من الخزينة وتعود الوحدة للمخزون.',&quot;deleteRecord('contracts','${cid}')&quot;)`,'trash','red'))}
function basicEdit(id){
  let c=con(id),u=customer(c),g=guar(c);
  openSheet('تعديل العقد (أساسي)',`<div class="notice">هذا العقد يحتوي على دفعات مسبقة الدفع ولا يمكن تعديل التفاصيل المالية أو الأقساط أو الشركاء. يقتصر التعديل على المعلومات الأساسية فقط.</div><b class="blue">معلومات الزبون</b>${field('en','اسم الزبون',u.name)}${field('ep','رقم الهاتف',u.phone)}${field('ea','العنوان',u.address)}<div class="line"></div><b class="blue">معلومات الكفيل</b>${field('egn','اسم الكفيل',g.name)}${field('egp','هاتف الكفيل',g.phone)}<div class="line"></div><b class="blue">المعلومات الأساسية</b>${field('ei','اسم المادة / العقد',c.item)}${field('eno','ملاحظات',c.notes,'textarea')}${field('es','المصدر',c.source)}${field('ef','رقم الفاتورة',c.invoice)}${field('ed','',c.date,'date','تاريخ الشراء')}${db.partners.filter(p=>!c.shares.some(s=>s.id===p.id)).length?`<div class="tile"><b class="blue">إضافة مساهمين (بأثر رجعي)</b><p class="small mut">تطبق النسب على الدفعات السابقة، لا يمكن التراجع عنها من هذه الشاشة.</p>${db.partners.filter(p=>!c.shares.some(s=>s.id===p.id)).map(p=>field('retro_'+p.id,'نسبة '+p.name,'','number')).join('')}</div>`:''}${btn('حفظ التعديلات',`saveBasic('${id}')`,'full')}`)
}
function saveBasic(id,ok){
  let c=con(id),u=get('customers',c.customer),g=get('guarantors',c.guarantor),vals=ok&&window.__sb?window.__sb.vals:{en:V('en'),ep:V('ep'),ea:V('ea'),egn:V('egn'),egp:V('egp'),ei:V('ei'),eno:V('eno'),es:V('es'),ef:V('ef'),ed:V('ed')};
  if(!vals.en.trim()||!vals.ep.trim()||!vals.ei.trim()||!vals.ed)return toast('أكمل البيانات المطلوبة',true);
  let add=ok&&window.__sb?window.__sb.add:db.partners.filter(p=>!c.shares.some(s=>s.id===p.id)).map(p=>({id:p.id,pct:N(V('retro_'+p.id))})).filter(p=>p.pct>0),owner=c.shares.find(s=>s.id==='owner');
  if(sum(add.map(s=>s.pct))>(owner?.pct||0))return toast('النسب تتجاوز حصة صاحب النظام',true);
  if(add.length&&!ok){window.__sb={vals,add};return confirmBox('تأكيد إضافة مساهمين بأثر رجعي؟',"saveBasic('"+id+"',1)")}
  window.__sb=null;
  if(owner)owner.pct=r(owner.pct-sum(add.map(s=>s.pct)));
  c.shares.push(...add);
  if(u)Object.assign(u,{name:vals.en,phone:vals.ep,address:vals.ea});
  c.customerSnapshot={name:vals.en,phone:vals.ep,address:vals.ea};
  if(g)Object.assign(g,{name:vals.egn,phone:vals.egp});else if(vals.egn){g={id:uid(),name:vals.egn,phone:vals.egp};db.guarantors.push(g);c.guarantor=g.id}
  c.guarantorSnapshot=guarantorSnapshotWithoutPhoto(c.guarantor);
  Object.assign(c,{item:vals.ei,notes:vals.eno,source:vals.es,invoice:vals.ef,date:vals.ed});
  log('تعديل العقد',c.item);
  closeAll();
  render();
  toast('تم حفظ التعديلات')
}
function profitRate(c){return S().profit==='gross'?1:c.total?Math.max(0,(c.total-c.cost)/c.total):0}
function shareData(c,s){
  let f=profitRate(c)*s.pct/100;
  return {total:r(sum(c.installments.map(i=>i.amount))*f),received:r(sum(c.installments.map(ipaid))*f),factor:f}
}
function partnerName(id){return id==='owner'?'أنت (صاحب النظام)':get('partners',id)?.name||'مساهم'}
function partnerSheet(){
  let c=con(cid);
  openSheet('أرباح ونسب المساهمين',c.shares.map(s=>{
    let p=shareData(c,s);
    return `<div class="card row" onclick="go('partnerDetail','${s.id}')">${personAvatar(get('partners',s.id),'partners',44)}<div class="grow"><b>${esc(partnerName(s.id))}</b><div class="grid2 small"><span>المستحق<br><b>${m(p.total)}</b></span><span>المستلم<br><b class="green">${m(p.received)}</b></span></div></div><b class="blue">${s.pct}%</b>${I('chev').replace('<svg','<svg width="20" height="20" stroke="currentColor" fill="none"')}</div>`
  }).join('')+btn('إغلاق','closeSheet()','out full'))
}
function partnerDetail(){
  let c=con(cid),s=c.shares.find(s=>s.id===sub),p=shareData(c,s),partner=get('partners',s.id);
  page(header(`<span class="person-header-title">${personAvatar(partner,'partners',34)}<span>أقساط المساهم: ${esc(partnerName(s.id))}</span></span>`,'',"go('detail')"),`<div class="mut">نسبة الربح: ${s.pct}%</div><div class="grid3">${stat('إجمالي الحصة',fmt(p.total),'mut')}${stat('إجمالي المستلم',fmt(p.received),'green')}${stat('المتبقي',fmt(p.total-p.received))}</div><br>${c.installments.map(i=>`<div class="card row between" style="border-right:6px solid ${irem(i)<=0?'var(--green)':'var(--mut)'}"><div><b>الدفعة ${i.no}</b><div class="mut small">${irem(i)<=0?'تاريخ السداد':'تاريخ الاستحقاق'}: ${dateStr(irem(i)<=0?i.payments.at(-1)?.date||i.date:i.date)}</div></div><div><small class="mut">${irem(i)<=0?'المبلغ المسدد':'الحصة المستحقة'}</small><div class="strong ${irem(i)<=0?'green':'mut'}">${m(Math.round((irem(i)<=0?ipaid(i):i.amount)*p.factor))}</div></div></div>`).join('')}${btn('رجوع',"go('detail')",'full')}`)
}

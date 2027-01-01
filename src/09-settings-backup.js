function settingRow(t,d,i,a){return `<div class="card settings-row"><button class="option" onclick="${a}"><span class="row grow">${sym(i)}<span><b>${t}</b><div class="small mut">${d}</div></span></span>${I('chev').replace('<svg','<svg width="17" height="17" fill="none" stroke="currentColor"')}</button></div>`}
function settings(){
  let s=S();
  const sunshineTheme=getAppTheme()==='sunshine',localDark=getAppDarkMode();
  let cloud=window.nagehCloudGetStatus?window.nagehCloudGetStatus():null;
  let cloudLabel=cloud?cloudConnectionText(cloud):(navigator.onLine?'جارٍ التحقق من الاتصال':'غير متصل');
  page(`<header class="manage-centered-header"><h1>الضبط</h1></header>`,`<section class="settings-welcome"><div class="settings-welcome-top"><div><small>مركز التحكم</small><h2>إعدادات معرض الناجح</h2><p>إدارة الحماية والبيانات وطريقة عمل التطبيق</p></div><span class="settings-welcome-mark">${I('gear')}</span></div><div class="settings-welcome-status"><span class="status-dot ${cloud&&cloud.serverConnected?'ok':''}"></span><span>حالة المزامنة: <b>${esc(cloudLabel)}</b></span></div></section><div class="section blue">الحماية والبيانات</div>${settingRow('مركز المزامنة السحابية','حالة الحساب وآخر مزامنة والمزامنة اليدوية','cloud','cloudSettings()')}${settingRow('النسخ الاحتياطي والاستعادة','نسخ تلقائي ومحلي وملف JSON مع التحقق من النسخة','archive','backupSheet()')}${settingRow('قفل التطبيق والحماية','رمز دخول وبصمة وقفل تلقائي بعد عدم الاستخدام', 'shield','pinSettings()')}${settingRow('إدارة Excel','اختيار التقارير والجداول والفترة قبل التصدير','download','excelSettings()')}${settingRow('فحص سلامة البيانات','مراجعة السجلات والروابط دون تعديل الأرصدة','check','dataAudit()')}${settingRow('سلة المحذوفات','استرجاع العقود والسجلات المحذوفة','trash',"openTrash('contracts')")}${settingRow('مظهر التطبيق والثيمات',esc((APP_THEMES.find(x=>x.id===getAppTheme())||APP_THEMES[0]).name)+' • '+(sunshineTheme?'الوضع النهاري الدائم':(localDark?'الوضع الليلي':'الوضع النهاري')),'sun','themeSettingsSheet()')}<div class="section blue">الإعدادات العامة</div>${settingRow('إعدادات الشاشة الرئيسية','نمط البطاقات وطريقة عرض البيانات','grid','homeSettings()')}${settingRow('الدولة والعملة',esc(s.country)+' — '+esc(s.currency)+' | +'+esc(s.prefix),'globe','currencySheet()')}${settingRow('إعدادات التنبيهات','تخصيص مواعيد تذكير الأقساط والتنبيهات','bell','alertSettings()')}${settingRow('وحدة تقريب القسط','ضبط تقريب مبالغ الأقساط','calc','roundSheet()')}${settingRow('طريقة حساب أرباح المساهمين','تحديد طريقة احتساب وتوزيع الأرباح','chart','profitSheet()')}<div class="section blue">المستندات والطباعة</div>${settingRow('إعدادات المشاركة والسندات','خيارات ما بعد السداد وإنشاء العقد وبنود العقد','file',"go('shareSettings')")}${settingRow('إعدادات الطباعة','اسم الشركة والشعار والتذييل وطريقة الطباعة','printer',"go('printSettings')")}<div class="section blue">المعلومات والخصوصية</div>${settingRow('الخصوصية ومكان حفظ البيانات','شرح ما تتم مزامنته وما يبقى على الجهاز','shield','privacySheet()')}${settingRow('عن التطبيق','الإصدار ومعلومات المطور','info','aboutSheet()')}<div class="card center settings-about">${logo}<h3>${BRAND}</h3><b>${AG}</b><p><a class="blue" href="${AGWA}" target="_blank" rel="noopener noreferrer">Wa.me/201141720035</a></p><small class="mut">الإصدار ${APP_VERSION}</small></div>`,true)
}
function themeSettingsSheet(replace=false){
  const sunshineTheme=getAppTheme()==='sunshine',localDark=getAppDarkMode();
  const html=`<div class="theme-panel" style="border:none!important;box-shadow:none!important;padding:0!important;background:transparent!important"><div class="theme-mode-row">${toggle('dark',sunshineTheme?'الوضع النهاري الدائم':(localDark?'الوضع الليلي':'الوضع النهاري'),!sunshineTheme&&localDark,sunshineTheme?'ثيم الشمس الساطعة يعمل نهارياً دائماً لضمان أعلى وضوح. اختر ثيماً آخر لاستخدام الوضع الليلي.':(localDark?'تم تفعيل الوضع الليلي':'تم تفعيل الوضع النهاري'),sunshineTheme)}</div><div class="theme-divider"></div><div class="theme-grid-label">اختر ثيم الألوان (يُحفظ تلقائياً على هذا الجهاز)</div><div class="theme-grid" role="radiogroup" aria-label="ثيمات التطبيق">${APP_THEMES.map(t=>{
    const on=getAppTheme()===t.id;
    return `<button type="button" class="theme-card ${on?'is-active':''}" onclick="setAppTheme('${t.id}');themeSettingsSheet(true)" aria-label="اختيار ثيم ${t.name}" aria-pressed="${on}" data-theme-card="${t.id}"><span class="theme-swatch" style="background:linear-gradient(135deg,${t.primary} 0%,${t.primary} 62%,${t.accent} 62%,${t.accent} 100%)">${t.icon?`<span class="theme-preview-icon" aria-hidden="true">${I(t.icon)}</span>`:''}<span class="theme-check" aria-hidden="true">${on?'✓':''}</span></span><b class="theme-name">${t.name}</b><small class="theme-sub">${t.sub}</small></button>`;
  }).join('')}</div></div><div class="theme-divider"></div>${fontScalePicker()}`;
  if(replace&&modalStack.length)replaceSheet('مظهر التطبيق والثيمات',html);else openSheet('مظهر التطبيق والثيمات',html);
  const el=document.getElementById('dark');
  if(el)el.onchange=e=>{setAppDarkMode(e.target.checked);themeSettingsSheet(true);}
}
function chooseSetting(k,v){const had=Object.prototype.hasOwnProperty.call(S(),k),old=S()[k];S()[k]=v;if(!save()){if(had)S()[k]=old;else delete S()[k];return}closeAll();render();toast('تم حفظ الإعدادات')}
function homeSettings(){openSheet('إعدادات الشاشة الرئيسية',`<p class="mut">اختر النمط المناسب لعرض العقود:</p><div class="card ${S().showHomeStock===false?'tile blue':''}" onclick="S().showHomeStock=S().showHomeStock===false?true:false;save();closeAll();render()"><b>إظهار المخزون وتنبيهاته في الرئيسية</b><p class="small mut">يمكن إخفاء بطاقات المخزون والتنبيهات من الشاشة الرئيسية دون حذف بيانات المخزون.</p><span class="small ${S().showHomeStock===false?'mut':'green'}">${S().showHomeStock===false?'مخفي':'ظاهر'}</span></div><div class="card ${!S().compact?'tile blue':''}" onclick="chooseSetting('compact',false)"><b>النمط التفصيلي (الافتراضي)</b><p class="mut">يعرض شريط التقدم، الدفعة القادمة، وكل التفاصيل.</p></div><div class="card ${S().compact?'tile blue':''}" onclick="chooseSetting('compact',true)"><b>النمط المبسط</b><p class="mut">يعرض الاسم، المنتج، والمبلغ المتبقي فقط.</p></div><div class="card ${S().groupCustomers?'tile blue':''}" onclick="S().groupCustomers=!S().groupCustomers;save();closeAll();render();toast('تم تحديث طريقة العرض')"><b>تجميع كل عقود الزبون في بطاقة واحدة</b><p class="mut">تعرض الرئيسية بطاقة واحدة لكل زبون فيها مجموع المتبقي وعدد عقوده، والضغط عليها يفتح ملف الزبون بكل عقوده. عند الإيقاف: كل عقد في بطاقة مستقلة.</p><span class="small ${S().groupCustomers?'green':'mut'}">${S().groupCustomers?'مفعّل ✓':'غير مفعّل'}</span></div>`)}

const currencies=[['د.ع','دينار عراقي'],['ر.س','ريال سعودي'],['د.إ','درهم إماراتي'],['د.ك','دينار كويتي'],['ر.ق','ريال قطري'],['د.ب','دينار بحريني'],['ر.ع','ريال عماني'],['د.أ','دينار أردني'],['ل.س','ليرة سورية'],['ل.ل','ليرة لبنانية'],['ج.م','جنيه مصري'],['$','دولار أمريكي'],['€','يورو'],['£','جنيه إسترليني'],['₺','ليرة تركية']];
const countries=[['مصر','20','ج.م'],['العراق','964','د.ع'],['السعودية','966','ر.س'],['الإمارات','971','د.إ'],['الكويت','965','د.ك'],['قطر','974','ر.ق'],['البحرين','973','د.ب'],['عمان','968','ر.ع'],['الأردن','962','د.أ'],['سوريا','963','ل.س'],['لبنان','961','ل.ل'],['الولايات المتحدة','1','$'],['المملكة المتحدة','44','£'],['تركيا','90','₺']];
function currencySheet(){openSheet('الدولة والعملة',`<div class="tile center"><b class="big blue">${esc(S().country)}</b><div>+${esc(S().prefix)} | ${esc(S().currency)}</div></div><label class="field"><span>الدولة</span><select id="country" onchange="countryChanged()">${countries.map(([a,b])=>`<option value="${a}" ${a===S().country?'selected':''}>${a} (+${b})</option>`).join('')}</select></label><b class="blue">العملة</b><div class="grid3">${currencies.map(([c,n])=>`<button class="chip ${c===S().currency?'on':''}" data-currency="${esc(c)}" onclick="pickCurrency(this)"><b>${esc(c)}</b><br><small>${n}</small></button>`).join('')}</div>${field('customCurrency','عملة مخصصة',S().currency)}${btn('حفظ','saveCurrency()','full')}`)}
function pickCurrency(e){
  document.querySelectorAll('[data-currency]').forEach(b=>b.classList.toggle('on',b===e));
  document.getElementById('customCurrency').value=e.dataset.currency
}
function countryChanged(){
  let x=countries.find(c=>c[0]===V('country'));
  let b=[...document.querySelectorAll('[data-currency]')].find(e=>e.dataset.currency===x[2]);
  if(b)pickCurrency(b)
}
function saveCurrency(ok){
  let x=ok&&window.__sc?window.__sc.x:countries.find(c=>c[0]===V('country')),c=ok&&window.__sc?window.__sc.c:V('customCurrency').trim();
  if(!c||c.length>12)return toast('حدد العملة',true);
  if(db.contracts.length&&c!==S().currency&&!ok){window.__sc={x,c};return confirmBox('سيتم تغيير رمز العملة فقط دون تحويل الأرصدة. متابعة؟','saveCurrency(1)')}
  window.__sc=null;
  Object.assign(S(),{country:x[0],prefix:x[1],currency:c});
  save();
  closeAll();
  render()
}
function alertSettings(){
  let s=S();
  openSheet('إعدادات التنبيهات',toggle('alertOn','تفعيل التنبيهات',s.alerts)+`<div class="line"></div><b>أنواع التذكيرات المستهدفة</b>`+toggle('abefore','تذكير قبل الموعد',s.before,'إشعار مسبق قبل استحقاق القسط بيوم أو أكثر')+field('abdays','عدد أيام التذكير',s.beforeDays,'number')+toggle('adue','تذكير يوم الاستحقاق',s.due)+toggle('alate','تذكير عند التأخر',s.late)+field('atime','وقت التنبيه اليومي',s.time,'time','وقت التنبيه اليومي')+toggle('agroup','دمج وتجميع الإشعارات',s.group)+btn('حفظ إعدادات التنبيهات','saveAlerts()','full')+`<div style="height:8px"></div>`+btn('إرسال إشعار تجريبي الآن','testDueNotification()','out full')+`<p class="small mut">في نسخة أندرويد تُجدول الإشعارات لثلاثين يوماً قادمة وتتجدد كلما فتحت التطبيق. قد يؤخرها الهاتف قليلاً لتوفير البطارية.</p>`)
}
function saveAlerts(){
  Object.assign(S(),{alerts:C('alertOn'),before:C('abefore'),beforeDays:Math.max(1,N(V('abdays'))),due:C('adue'),late:C('alate'),group:C('agroup'),time:V('atime')});
  const saved=save();
  if(saved&&typeof window!=='undefined'&&typeof CustomEvent==='function'){try{window.dispatchEvent(new CustomEvent('nageh-alerts-saved'));}catch(e){console.warn('Alerts event failed',e)}}
  closeAll();
  render()
}
function roundSheet(){
  openSheet('وحدة تقريب القسط',`<p class="mut">سيتم تقريب القسط للأدنى بناءً على الوحدة وإضافة الفرق للأقساط الأولى.</p><div class="chips">${[1,250,500,1000].map(v=>`<button class="chip ${S().round===v?'on':''}" onclick="document.getElementById('runit').value=${v};roundPreview()">${v}</button>`).join('')}</div>${field('runit','قيمة مخصصة',S().round,'number')}<div class="tile"><b class="blue">مثال توضيحي (مبلغ 100,500 / 4)</b><div id="roundexample"></div></div><br>${btn('حفظ','saveRound()','full')}`);
  document.getElementById('runit').oninput=roundPreview;
  roundPreview()
}
function roundPreview(){
  let u=Math.max(.01,N(V('runit'))),b=Math.floor(100500/4/u)*u,extra=100500-b*4,a=Array.from({length:4},()=>{let v=b+Math.min(extra,u);extra-=Math.min(extra,u);return v});
  document.getElementById('roundexample').textContent=a.map(fmt).join(' / ')
}
function saveRound(){let n=N(V('runit'));if(n<=0)return toast('أدخل قيمة صالحة',true);chooseSetting('round',n)}
function profitSheet(){openSheet('طريقة حساب أرباح المساهمين',`<p class="mut">اختر كيف يتم احتساب حصة المستثمر عند استلام دفعة.</p><div class="card ${S().profit==='net'?'tile blue':''}" onclick="chooseSetting('profit','net')"><b>حصة من صافي الربح</b><p class="mut">يتم احتساب نسبة الربح من سعر البيع ثم توزيع الربح حسب النسب.</p></div><div class="card ${S().profit==='gross'?'tile blue':''}" onclick="chooseSetting('profit','gross')"><b>حصة من المبلغ الكلي</b><p class="mut">يتم توزيع كامل المبلغ المستلم حسب النسب دون خصم التكلفة.</p></div><div class="tile"><b class="blue">مثال (دفعة مستلمة: 100,000)</b><p class="mut">عقد بقيمة مليون، ربحه 200 ألف (20%) ومساهم له النصف (50%).</p><div class="row between">صافي الربح المحتسب: <b>${fmt(20000)}</b></div><div class="row between">حصة المساهم (50%): <b class="blue">${fmt(S().profit==='net'?10000:50000)}</b></div></div>`)}
function printSettings(){
  let s=S();
  page(header('إعدادات الطباعة','',"go('settings')"),`<div class="grid2">${btn('طباعة عادية',"setPrintType('normal')",s.printType==='normal'?'':'out')}${btn('طباعة حرارية',"setPrintType('thermal')",s.printType==='thermal'?'':'out')}</div><br><div class="card"><b class="mut">معلومات المتجر والشركة (مشتركة)</b><div class="field"><input value="${esc(BRAND)}" readonly></div>${field('saddress','العنوان (اختياري)',s.address)}${field('sphone','رقم الهاتف (اختياري)',s.phone,'tel')}</div><div class="card center"><b class="mut">شعار المتجر (اختياري)</b><div id="logopreview" style="padding:20px">${docLogo()}</div><label class="btn out full">اختيار شعار من الجهاز<input type="file" accept="image/*" onchange="loadLogo(this)" hidden></label><button class="mut" onclick="resetLogo()">استعادة شعار المعرض</button></div><div class="card"><b class="mut">خيارات عرض البيانات في العقد المطبوع</b><div class="line"></div>${[['guarantor','إظهار بيانات الكفيل'],['notes','إظهار ملاحظات العقد'],['customerAddress','إظهار عنوان الزبون'],['customerPhone','إظهار هاتف الزبون'],['contractNumber','إظهار رقم العقد'],['includeAdvance','تضمين المقدمة في الجدول'],['paymentNotes','إظهار ملاحظة الدفعة']].map(([k,t])=>toggle('pr_'+k,t,s[k])).join('')}</div><div class="card"><b class="mut">لون الفاتورة والعقد الرسمي</b><div class="chips">${['#065F46','#0F294A','#5E1224','#3E2723','#C59B27'].map(c=>`<button aria-label="لون ${c}" class="chip" style="background:${c};color:white;border-radius:50%;width:43px;height:43px" data-color="${c}" onclick="selectDocColor(this)">${s.docColor===c?'✓':''}</button>`).join('')}</div></div>${btn('حفظ الإعدادات','savePrint()','full')}`);
  window.tempLogo=s.logo;
  window.tempColor=s.docColor;
  window.tempPrintType=s.printType
}
function setPrintType(t){
  window.tempPrintType=t;
  let a=document.querySelectorAll('.wrap>.grid2 button');
  a[0].classList.toggle('out',t!=='normal');
  a[1].classList.toggle('out',t!=='thermal')
}
function selectDocColor(b){window.tempColor=b.dataset.color;document.querySelectorAll('[data-color]').forEach(x=>x.textContent=x===b?'✓':'')}
async function loadLogo(e){
  const f=e?.files?.[0];
  if(!f)return;
  if(!/^image\//i.test(f.type||''))return toast('اختر ملف صورة صالحاً للشعار',true);
  if(f.size>12*1024*1024)return toast('اختر صورة أقل من 12 ميجابايت لضغطها بأمان',true);
  try{
    let data='';
    const dimensions=[320,256,224,192,160,144,128,112,96,80];
    const qualities=[0.62,0.54,0.46,0.38,0.30,0.24,0.18];
    for(const dim of dimensions){
      for(const quality of qualities){
        data=await shrink(f,dim,quality);
        if(data.length<=40*1024)break;
      }
      if(data.length<=40*1024)break;
    }
    if(!data||data.length>40*1024)throw new Error('size');
    window.tempLogo=data;
    const preview=document.getElementById('logopreview');
    if(preview)preview.innerHTML=`<img src="${esc(data)}" style="max-width:100px;max-height:100px;object-fit:contain">`;
    toast('تم ضغط الشعار إلى أقل من 40 كيلوبايت');
  }catch(err){
    toast(err?.message==='size'?'تعذر ضغط الشعار إلى 40 كيلوبايت؛ اختر صورة أبسط أو أصغر':'تعذر قراءة الشعار أو ضغطه',true);
  }finally{if(e)e.value=''}
}
function resetLogo(){window.tempLogo='';document.getElementById('logopreview').innerHTML=logo}
function savePrint(){
  Object.assign(S(),{address:V('saddress'),phone:V('sphone'),logo:window.tempLogo,docColor:window.tempColor,printType:window.tempPrintType});
  for(let k of ['guarantor','notes','customerAddress','customerPhone','contractNumber','includeAdvance','paymentNotes'])S()[k]=C('pr_'+k);
  save();
  go('settings');
  toast('تم حفظ الإعدادات')
}
function shareSettings(){
  let s=S(),opts=[['ask','حوار تفاعلي لاختيار طريقة المشاركة'],['wa','إرسال رسالة واتساب تلقائياً (فتح المحادثة)'],['doc','توليد ومعاينة سند / عقد PDF مباشرة'],['none','تعطيل إجراءات المشاركة']];
  page(header('إعدادات المشاركة والمستندات','',"go('settings')"),`<div class="card tile"><b class="blue">المستندات والمشاركة الذكية</b><p class="mut small">تحكم في سلوك المشاركة بعد تسجيل السداد أو إنشاء العقد.</p></div>${[['afterPayment','إجراءات ما بعد تسجيل السداد'],['afterContract','إجراءات ما بعد إنشاء عقد جديد']].map(([k,t])=>`<div class="card"><b class="mut">${t}</b><div class="line"></div>${opts.map(([v,t])=>`<label class="checkrow card" style="padding:10px"><span>${t}</span><input type="radio" name="${k}" value="${v}" ${s[k]===v?'checked':''}></label>`).join('')}</div>`).join('')}<div class="card"><b class="mut">تذييل وقوالب رسائل الواتساب</b>${field('wafooter','تذييل رسائل الواتساب الموحد',s.waFooter,'textarea')}<div class="tile green small">معاينة رسالة واتساب: ${esc(s.waFooter)}</div></div><div class="card"><b class="mut">التفقيط المالي باللغة العربية</b>${toggle('words','تفعيل التفقيط العربي بالكلمات',s.words,'تحويل الأرقام إلى كلمات في المستندات الرسمية')}</div><div class="card"><b class="mut">بنود وشروط عقد البيع بالتقسيط</b><div class="small mut">صياغة وتعديل البنود القانونية التي تطبع في وثيقة العقد الرسمية (A4)</div><br>${btn('استعادة البنود الافتراضية','restoreTerms()','out full')}${field('terms','اكتب كل بند في سطر مستقل',s.terms,'textarea')}<p class="small mut">تتم ترقيم البنود تلقائياً. راجعها قانونياً قبل الاستخدام.</p></div>${btn('حفظ الإعدادات والتفضيلات','saveShare()','full')}`);
  document.getElementById('terms').style.minHeight='300px'
}
function restoreTerms(){document.getElementById('terms').value=defaults.settings.terms}
function saveShare(){
  let s=S();
  for(let k of ['afterPayment','afterContract'])s[k]=document.querySelector(`input[name=${k}]:checked`).value;
  Object.assign(s,{waFooter:V('wafooter'),words:C('words'),terms:V('terms')});
  save();
  go('settings');
  toast('تم حفظ الإعدادات')
}
const AUTO_BACKUP_DB='nageh_auto_backup_v1',AUTO_BACKUP_STORE='snapshots',AUTO_BACKUP_META='nageh_auto_backup_last_day';
function backupMediaIds(){
  let ids=new Set;
  Object.values(db).forEach(a=>{if(Array.isArray(a))a.forEach(o=>{if(o&&typeof o==='object')['photos','docs'].forEach(k=>{if(Array.isArray(o[k]))o[k].forEach(i=>typeof i==='string'&&ids.add(i))})})});
  return ids
}
async function buildBackupObject(){
  let media={};
  for(let id of backupMediaIds()){let v=await mediaGet(id);if(v)media[id]=v}
  return {...db,media,appVersion:APP_VERSION,exportedAt:new Date().toISOString(),backupFormat:'nageh-full-v1'}
}
function backupStore(){return new Promise((resolve,reject)=>{
    let q=indexedDB.open(AUTO_BACKUP_DB,1);
    q.onupgradeneeded=()=>{
      let d=q.result;
      if(!d.objectStoreNames.contains(AUTO_BACKUP_STORE))d.createObjectStore(AUTO_BACKUP_STORE,{keyPath:'day'})
    };
    q.onsuccess=()=>resolve(q.result);
    q.onerror=()=>reject(q.error)
  })}
async function saveAutoBackupSnapshot(payload,day){
  let d=await backupStore();
  await new Promise((resolve,reject)=>{
    let tx=d.transaction(AUTO_BACKUP_STORE,'readwrite');
    tx.objectStore(AUTO_BACKUP_STORE).put({day,createdAt:new Date().toISOString(),payload});
    tx.oncomplete=resolve;
    tx.onerror=()=>reject(tx.error)
  });
  let rows=await new Promise((resolve,reject)=>{
    let tx=d.transaction(AUTO_BACKUP_STORE,'readonly'),q=tx.objectStore(AUTO_BACKUP_STORE).getAll();
    q.onsuccess=()=>resolve(q.result||[]);
    q.onerror=()=>reject(q.error)
  });
  rows.sort((x,y)=>y.day.localeCompare(x.day));
  if(rows.length>3){await new Promise((resolve,reject)=>{
      let tx=d.transaction(AUTO_BACKUP_STORE,'readwrite'),st=tx.objectStore(AUTO_BACKUP_STORE);
      rows.slice(3).forEach(x=>st.delete(x.day));
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error)
    })}
  d.close()
}
async function getAutoBackupSnapshot(){
  let d=await backupStore();
  let rows=await new Promise((resolve,reject)=>{
    let tx=d.transaction(AUTO_BACKUP_STORE,'readonly'),q=tx.objectStore(AUTO_BACKUP_STORE).getAll();
    q.onsuccess=()=>resolve(q.result||[]);
    q.onerror=()=>reject(q.error)
  });
  d.close();
  rows.sort((x,y)=>y.day.localeCompare(x.day));
  return rows[0]||null
}
async function autoDailyBackup(force=false,silent=false){
  if(dbLoadFailed)return;
  try{
    if(localStorage.getItem('nageh_auto_backup_enabled')==='0')return;
    let day=today();
    if(!force&&localStorage.getItem(AUTO_BACKUP_META)===day)return;
    let lastAt=Number(localStorage.getItem('nageh_auto_backup_last_ms')||0);
    if(!force&&Date.now()-lastAt<6*60*60*1000)return;
    let payload=await buildBackupObject();
    await saveAutoBackupSnapshot(payload,day);
    localStorage.setItem(AUTO_BACKUP_META,day);
    localStorage.setItem('nageh_auto_backup_last_at',new Date().toISOString());
    localStorage.setItem('nageh_auto_backup_last_ms',String(Date.now()));
    if(force&&!silent)toast('تم تحديث النسخة التلقائية داخل التطبيق مع الصور');
    return true
  }catch(e){
    console.warn('Auto backup failed',e);
    if(force&&!silent)toast('تعذر إنشاء النسخة التلقائية؛ صدّر نسخة يدوية',true);
    return false
  }
}
async function localRecoverySheet(){try{
    let d=await new Promise((resolve,reject)=>{
      let q=indexedDB.open('nageh_local_mirror_v1',1);
      q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('mirror'))q.result.createObjectStore('mirror',{keyPath:'id'})};
      q.onsuccess=()=>resolve(q.result);
      q.onerror=()=>reject(q.error)
    });
    let rows=await new Promise((resolve,reject)=>{
      let tx=d.transaction('mirror','readonly'),q=tx.objectStore('mirror').getAll();
      q.onsuccess=()=>resolve(q.result||[]);
      q.onerror=()=>reject(q.error)
    });
    d.close();
    rows=rows.filter(x=>String(x.id||'').startsWith('recovery_')).sort((a,b)=>String(b.savedAt||'').localeCompare(String(a.savedAt||''))).slice(0,10);
    let html=rows.length?rows.map(x=>`<div class="card"><b>${esc(x.label||'نسخة استرداد محلية')}</b><div class="small mut">${esc(fmtDateTime(x.savedAt))}</div>${btn('استعادة هذه النسخة',`restoreLocalRecovery('${esc(x.id)}')`,'out full')}</div>`).join(''):'<div class="empty">لا توجد نسخ استرداد سابقة محفوظة.</div>';
    openSheet('نسخ الاسترداد المحلية',html+'<p class="small mut">هذه النسخ تحفظ سجلات التطبيق قبل اعتماد نسخة سحابية مختلفة. راجع التاريخ قبل الاستعادة؛ وستُحفظ الحالة الحالية تلقائيًا كبيانات محلية عند الضغط على الاستعادة.</p>')
  }catch(e){toast('تعذر قراءة نسخ الاسترداد المحلية',true)}}
async function restoreLocalRecovery(id){try{
    let d=await new Promise((resolve,reject)=>{let q=indexedDB.open('nageh_local_mirror_v1',1);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)});
    let row=await new Promise((resolve,reject)=>{
      let tx=d.transaction('mirror','readonly'),q=tx.objectStore('mirror').get(id);
      q.onsuccess=()=>resolve(q.result);
      q.onerror=()=>reject(q.error)
    });
    d.close();
    if(!row?.data)return toast('نسخة الاسترداد غير موجودة',true);
    await window.nagehSaveLocalRecovery(db,'قبل استعادة نسخة أقدم');
    window.__recoveryRestore=row.data;
    confirmBox('استعادة نسخة الاسترداد بتاريخ '+fmtDateTime(row.savedAt)+'؟ تم بالفعل حفظ الحالة الحالية كنسخة استرداد.',`dbLoadFailed=false;db={...structuredClone(defaults),...structuredClone(window.__recoveryRestore),settings:{...defaults.settings,...(window.__recoveryRestore.settings||{})}};save();closeAll();go('home');toast('تمت استعادة نسخة الاسترداد المحلية')`)
  }catch(e){toast('تعذر استعادة نسخة الاسترداد: '+e.message,true)}}
function backupSheet(){
  let last=localStorage.getItem('nageh_auto_backup_last_at'),enabled=localStorage.getItem('nageh_auto_backup_enabled')!=='0';
  openSheet('مركز النسخ الاحتياطي والاستعادة',`<div class="backup-status-card"><div class="backup-status-icon">${I('archive')}</div><div><b>النسخ التلقائي اليومي</b><small>${enabled?'مفعّل — يحتفظ بآخر 3 نسخ محلية':'متوقف حاليًا'}</small></div><span class="lock-state-pill ${enabled?'active':''}">${enabled?'مفعّل':'متوقف'}</span></div><div class="card"><label class="checkrow"><span><b>تفعيل النسخ التلقائي اليومي</b><small class="mut small">إنشاء نسخة داخل مساحة التطبيق عند توفر فرصة الحفظ</small></span><input id="autoBackupToggle" type="checkbox" class="toggle" ${enabled?'checked':''} onchange="localStorage.setItem('nageh_auto_backup_enabled',this.checked?'1':'0')"></label><div class="line"></div><div class="small mut">آخر نسخة تلقائية: ${last?esc(fmtDateTime(last)):'لم تُنشأ بعد'}</div></div>${storageHealthCard()}${btn('فحص سلامة آخر نسخة تلقائية','verifyBackupSnapshot()','out full')}<br><br>${btn('إنشاء نسخة تلقائية الآن','autoDailyBackup(true)','soft full')}<br><br>${btn('حفظ نسخة احتياطية كاملة JSON مع الصور والمرفقات','backup(true)','full')}<br><br>${btn('مشاركة نسخة احتياطية مع التطبيقات','backup(true)','good full')}<br><br>${btn('تنزيل نسخة JSON مباشرة على الجهاز','backup(false)','out full')}<br><br>${btn('استعادة آخر نسخة تلقائية','restoreLatestAutoBackup()','out full')}<br><br>${btn('استعادة مرآة البيانات المحلية من IndexedDB','restoreLocalMirror()','out full')}<br><br>${btn('عرض نسخ الاسترداد قبل المزامنة','localRecoverySheet()','out full')}<br><br><label class="btn out full">استعادة من ملف JSON<input type="file" accept=".json,application/json" onchange="restoreBackup(this)" hidden></label><p class="small mut">النسخة التلقائية محلية ولا تكفي وحدها عند تغيير الهاتف أو حذف التطبيق. احتفظ بنسخة JSON خارج الهاتف. مشاركة Google Drive تتم باختياره من نافذة مشاركة Android؛ الرفع المباشر إلى Drive غير مفعّل.</p>`)
  setTimeout(refreshOriginStorageEstimate,0);
}
async function verifyBackupSnapshot(){try{
    let row=await getAutoBackupSnapshot();
    if(!row?.payload)return openSheet('فحص النسخة الاحتياطية',`<div class="notice">لم نعثر على نسخة تلقائية يمكن فحصها.</div>${btn('العودة إلى النسخ الاحتياطي','backupSheet()','full')}`);
    let x=row.payload,required=['customers','products','contracts','guarantors','partners','trustReceipts','tradeIns','trash','logs'],missing=required.filter(k=>!Array.isArray(x[k])),contracts=Array.isArray(x.contracts)?x.contracts:[],badContracts=contracts.filter(c=>!Array.isArray(c.installments)||!Array.isArray(c.shares)).length,media=Object.keys(x.media||{}).length,totalRecords=['customers','products','productUnits','contracts','suppliers','purchases','supplierPayments','supplierSales','employees','employeeTransactions','cashMoves','stockMoves','creditSales','creditPayments','creditDiscounts','guarantors','partners','trustReceipts','tradeIns','logs','trash'].reduce((n,k)=>n+(Array.isArray(x[k])?x[k].length:0),0),size=Math.round(JSON.stringify(x).length/1024),ok=!missing.length&&!badContracts;
    openSheet('نتيجة فحص النسخة الاحتياطية',`<div class="backup-audit-result ${ok?'good':'bad'}"><b>${ok?'بنية النسخة سليمة':'توجد ملاحظات في بنية النسخة'}</b><small>تاريخ النسخة: ${esc(row.createdAt?fmtDateTime(row.createdAt):row.day||'—')}</small></div><div class="grid2">${stat('السجلات المشمولة',fmt(totalRecords),'blue')}${stat('المرفقات',fmt(media),'green')}</div><div class="card"><div class="row between"><span>حجم بيانات النسخة التقريبي</span><b>${fmt(size)} KB</b></div><div class="row between"><span>العقود ذات بنية غير مكتملة</span><b class="${badContracts?'red':'green'}">${badContracts}</b></div><div class="row between"><span>مجموعات أساسية مفقودة</span><b class="${missing.length?'red':'green'}">${missing.length}</b></div>${missing.length?`<p class="small red">${esc(missing.join('، '))}</p>`:''}</div><p class="small mut">الفحص يراجع بنية النسخة فقط ولا يغيّر البيانات أو يضمن إمكانية استعادة كل مرفق على جهاز آخر.</p>${btn('تم','backupSheet()','full')}`)
  }catch(e){toast('تعذر فحص النسخة: '+backupErrorText(e),true)}}
function backupErrorText(e){
  if(!e)return 'خطأ غير معروف';
  if(typeof e==='string')return e;
  return e.message||e.localizedDescription||e.errorMessage||e.code||JSON.stringify(e)
}
async function capacitorNativeCall(plugin,method,options){
  let cap=window.Capacitor;
  if(!cap||!cap.nativePromise)throw Error('جسر Capacitor nativePromise غير متاح');
  return cap.nativePromise(plugin,method,options||{})
}
async function backup(share=true){try{
    const out=await buildBackupObject();
    const json=JSON.stringify(out);
    const nm='nageh-backup-'+today()+'.json';
    const cap=window.Capacitor;
    const native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
    if(share&&native){
      if(!cap.isPluginAvailable||!cap.isPluginAvailable('Filesystem')||!cap.isPluginAvailable('Share'))throw Error('إضافتا Filesystem وShare غير مضمّنتين في APK. أعد بناء GitHub بعد npm install و npx cap sync android');
      const fs=cap.Plugins&&cap.Plugins.Filesystem;
      const sh=cap.Plugins&&cap.Plugins.Share;
      if(fs&&sh&&fs.writeFile&&sh.share){
        const saved=await fs.writeFile({path:nm,data:json,directory:'CACHE',encoding:'utf8',recursive:true});
        if(!saved||!saved.uri)throw Error('لم يتم إنشاء ملف النسخة داخل Cache');
        await sh.share({title:'نسخة احتياطية - معرض الناجح',text:'نسخة احتياطية كاملة لبيانات معرض الناجح',files:[saved.uri],dialogTitle:'مشاركة النسخة الاحتياطية'});
        toast('تم فتح نافذة مشاركة أندرويد');
        return;
      }
      const saved=await capacitorNativeCall('Filesystem','writeFile',{path:nm,data:json,directory:'CACHE',encoding:'utf8',recursive:true});
      if(!saved||!saved.uri)throw Error('Filesystem لم يرجع رابط ملف النسخة');
      await capacitorNativeCall('Share','share',{title:'نسخة احتياطية - معرض الناجح',text:'نسخة احتياطية كاملة لبيانات معرض الناجح',files:[saved.uri],dialogTitle:'مشاركة النسخة الاحتياطية'});
      toast('تم فتح نافذة مشاركة أندرويد');
      return;
    }
    if(share&&navigator.share){
      const file=new File([json],nm,{type:'application/json'});
      if(!navigator.canShare||navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'نسخة احتياطية - معرض الناجح'});toast('تم فتح نافذة المشاركة');return;}
    }
    if(share)throw Error('لم تتوفر المشاركة الأصلية. لا يتم تنزيل الملف تلقائياً؛ راجع إعداد بناء APK لتضمين Share وFilesystem.');
    await download(json,nm,'application/json');
    toast('تم حفظ النسخة الكاملة مع '+Object.keys(out.media||{}).length+' مرفقاً');
  }catch(e){if(e&&e.name!=='AbortError')toast('تعذر إنشاء/مشاركة النسخة: '+backupErrorText(e),true)}}
async function restoreLatestAutoBackup(){try{
    let row=await getAutoBackupSnapshot();
    if(!row?.payload)return toast('لا توجد نسخة تلقائية محفوظة',true);
    window.__restoreAuto=async()=>{
      const res=await applyBackupObject(structuredClone(row.payload));
      closeAll();
      go('home');
      if(res?.failedMedia)toast('تمت استعادة البيانات بتاريخ '+row.day+' (تعذر استرجاع '+res.failedMedia+' من '+res.mediaTotal+' صورة)',true);
      else toast('تم استعادة النسخة التلقائية بتاريخ '+row.day)
    };
    confirmBox('سيتم استبدال البيانات الحالية بآخر نسخة تلقائية بتاريخ '+row.day+'. أنشئ نسخة يدوية من بياناتك الحالية أولاً. هل تريد المتابعة؟','window.__restoreAuto()')
  }catch(e){toast('تعذر قراءة النسخة التلقائية',true)}}
async function applyBackupObject(x){
  let media=x.media||{};
  delete x.media;
  const snap=db,wasLoadFailed=dbLoadFailed;
  try{
    dbLoadFailed=false;
    for(const key of ['customers','guarantors','partners','contracts','trustReceipts','tradeIns','creditSales','creditPayments','creditDiscounts','products','productUnits','traderInvoices','suppliers','purchases','supplierPayments','supplierReturns','supplierSales','supplierDiscounts','employees','employeeTransactions','cashMoves','stockMoves','trash','logs'])if(!Array.isArray(x[key]))x[key]=[];
    db={...structuredClone(defaults),...x,settings:{...defaults.settings,...x.settings}};
    if(!save())throw new Error('تعذر حفظ البيانات المستعادة')
  }catch(err){db=snap;dbLoadFailed=wasLoadFailed;throw err}
  mediaCache.clear();
  const ids=Object.keys(media);
  let failedMedia=0;
  for(let id of ids){
    try{await mediaPutId(id,media[id])}catch(e){failedMedia++;console.warn('Media restore failed for',id,e)}
  }
  return {mediaTotal:ids.length,failedMedia};
}
function restoreBackup(e){
  let f=e.files[0];
  if(!f)return;
  let fr=new FileReader();
  fr.onload=async()=>{try{
      let x=JSON.parse(fr.result);
      for(let k of ['customers','products','guarantors','partners','contracts','trash','logs'])if(!Array.isArray(x[k]))throw Error('invalid '+k);
      for(let k of ['creditSales','creditPayments','creditDiscounts','customers','products','productUnits','traderInvoices','guarantors','partners','suppliers','purchases','supplierPayments','supplierReturns','supplierSales','supplierDiscounts','employees','employeeTransactions','cashMoves','stockMoves','trustReceipts','tradeIns','trash','logs'])if(x[k]!==undefined&&!Array.isArray(x[k]))throw Error('invalid '+k);
      for(let k of ['customers','guarantors','partners','contracts','trustReceipts','tradeIns','suppliers','purchases','supplierPayments','supplierReturns','supplierSales','supplierDiscounts','employees','employeeTransactions','cashMoves','stockMoves','creditSales','creditPayments','creditDiscounts','productUnits','traderInvoices','trash','logs'])if(!Array.isArray(x[k]))x[k]=[];
      if(!x.settings||x.contracts.some(c=>!Array.isArray(c.installments)||!Array.isArray(c.shares)))throw Error('invalid structure');
      window.__rb=async()=>{try{
          const res=await applyBackupObject(x);
          closeAll();
          go('home');
          if(res?.failedMedia)toast('تم استعادة البيانات (تعذر استرجاع '+res.failedMedia+' من '+res.mediaTotal+' صورة)',true);
          else toast('تم استعادة البيانات'+(res?.mediaTotal?' مع الصور':''))
        }catch(err){toast('تعذر إكمال الاستعادة: '+err.message,true)}};
      confirmBox('استبدال البيانات الحالية بالنسخة الاحتياطية؟ يُفضّل إنشاء نسخة من بياناتك الحالية أولاً.','window.__rb()')
    }catch(err){toast('ملف النسخة الاحتياطية غير صالح',true)}};
  fr.readAsText(f)
}


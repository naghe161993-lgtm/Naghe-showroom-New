
'use strict';
const BRAND='معرض الناجح للتجارة وتوزيع الموتوسيكلات والتروسيكلات بالشعراوي – حوش عيسى – البحيرة | 01141720035', AG='شركة الناجح', AGWA='https://wa.me/201141720035', KEY='nageh_installments_v1', APP_VERSION='2.27.15';
const THEME_KEY='nageh_theme_v1',DARK_KEY='nageh_dark_mode_v1';
const APP_THEMES=[
  {id:'emerald',name:'الزمردي',sub:'الافتراضي والذهبي',primary:'#065F46',darkBg:'#071912',accent:'#C59B27',lightHeader:'#065F46',darkHeader:'#0D281E'},
  {id:'navy',name:'الكحلي الملكي',sub:'كحلي وذهبي ملكي',primary:'#0F294A',darkBg:'#081426',accent:'#D4AF37',lightHeader:'#0F294A',darkHeader:'#11223D'},
  {id:'burgundy',name:'العنابي الملكي',sub:'عنابي وذهبي لامع',primary:'#5E1224',darkBg:'#1C060B',accent:'#D4AF37',lightHeader:'#5E1224',darkHeader:'#2E0C14'},
  {id:'brown',name:'البني الفاخر',sub:'إسبريسو وذهبي دافئ',primary:'#3E2723',darkBg:'#1A110E',accent:'#C59B27',lightHeader:'#3E2723',darkHeader:'#2B1D19'},
  {id:'sunshine',name:'وضع الشمس الساطعة',sub:'وضوح عالٍ تحت الشمس',primary:'#0047AB',darkBg:'#FFFFFF',accent:'#D95300',lightHeader:'#0047AB',darkHeader:'#0047AB',icon:'sun'},
  {id:'paper',name:'مريح للعين (الوضع الورقي)',sub:'ألوان ورقية دافئة',primary:'#2E4F3E',darkBg:'#201E1A',accent:'#B87D28',lightHeader:'#2E4F3E',darkHeader:'#283B30',icon:'leaf'},
  {id:'charcoal',name:'الرمادي الفحمي',sub:'فحمي وفضي دافئ',primary:'#3B434D',darkBg:'#11161D',accent:'#B7833F',lightHeader:'#343C46',darkHeader:'#1B222B',icon:'grid'}
];
function getAppTheme(){try{const t=localStorage.getItem(THEME_KEY)||'emerald';return APP_THEMES.some(x=>x.id===t)?t:'emerald';}catch(_){return 'emerald';}}
// تفضيلات المظهر إعدادات جهاز محلية وليست جزءًا من بيانات المعرض أو المزامنة.
function getAppDarkMode(){
  try{const value=localStorage.getItem(DARK_KEY);if(value==='1')return true;if(value==='0')return false;}catch(_){/* localStorage unavailable */}
  return typeof S==='function'?!!S().dark:false;
}
function initLocalAppearancePreferences(){
  try{
    let value=localStorage.getItem(DARK_KEY);
    if(value===null){value=S().dark?'1':'0';localStorage.setItem(DARK_KEY,value);}
    if(getAppTheme()==='sunshine')localStorage.setItem(DARK_KEY,'0');
  }catch(_){/* localStorage unavailable */}
  try{delete S().dark;}catch(_){/* settings may not be initialized */}
}
function applyAppTheme(themeId,darkFlag){
  const id=APP_THEMES.some(x=>x.id===themeId)?themeId:'emerald';
  const dark=id==='sunshine'?false:!!darkFlag;
  const meta=APP_THEMES.find(x=>x.id===id)||APP_THEMES[0];
  document.documentElement.setAttribute('data-theme',id);
  document.documentElement.classList.toggle('dark',dark);
  // Keep Android WebView's native select/date/time pickers in sync with the active app mode.
  if(document.documentElement.style)document.documentElement.style.colorScheme=dark?'dark':'light';
  if(document.body){document.body.setAttribute('data-theme',id);document.body.classList.toggle('dark',dark)}
  const tc=document.querySelector('meta[name="theme-color"]');
  if(tc)tc.setAttribute('content',dark?meta.darkBg:meta.lightHeader);
  try{localStorage.setItem(THEME_KEY,id);localStorage.setItem(DARK_KEY,dark?'1':'0');}catch(_){/* localStorage may be unavailable */}
  try{if(typeof window!=='undefined'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('nageh-theme-change',{detail:{theme:id,dark}}));}catch(_){/* ignore if events unavailable */}
}
function setAppTheme(themeId){
  const meta=APP_THEMES.find(x=>x.id===themeId)||APP_THEMES[0];
  applyAppTheme(meta.id,getAppDarkMode());
  render();
  toast('تم تفعيل ثيم '+meta.name);
}
function setAppDarkMode(enabled){
  const dark=getAppTheme()==='sunshine'?false:!!enabled;
  try{localStorage.setItem(DARK_KEY,dark?'1':'0');}catch(_){/* localStorage unavailable */}
  applyAppTheme(getAppTheme(),dark);
  render();
  toast(dark?'تم تفعيل الوضع الليلي':'تم تفعيل الوضع النهاري');
}

const logo=`<img class="logo" src="./logo.png" alt="معرض الناجح">`;
const paths={sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',leaf:'<path d="M20.8 3.2C12 2.6 5.1 5.2 4 11.2c-.7 3.8 2 6.8 5.6 6.8 6.1 0 10.2-6.8 11.2-14.8Z"/><path d="M3 21c3.4-5.2 7.2-8.6 13-12"/>',home:'<path d="M3 10 12 3l9 7v10H3z"/><path d="M10 20v-5h4v5"/>',chart:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 16v-5m4 5V7m4 9v-7"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',gear:'<circle cx="12" cy="12" r="4"/><path d="m10 2 4 0 1 3 3 1 3-1 2 4-2 2v3l2 2-2 4-3-1-3 1-1 2h-4l-1-2-3-1-3 1-2-4 2-2v-3L1 9l2-4 3 1 3-1z"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',bell:'<path d="M5 17h14c-2-2-2-4-2-8a5 5 0 0 0-10 0c0 4 0 6-2 8zm5 3h4"/>',archive:'<path d="M5 3h14v18l-7-4-7 4z"/><path d="m9 10 2 2 4-4"/>',file:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 13h8m-8 4h6"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3z"/>',users:'<circle cx="9" cy="7" r="3"/><path d="M2 20v-3a7 7 0 0 1 14 0v3zm15-16a4 4 0 0 1 0 8m1 2a5 5 0 0 1 4 5"/>',box:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',history:'<path d="M3 12a9 9 0 1 1 3 7M3 6v6h6m3-5v6l4 2"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m7 12 3 3 7-7"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18m-12 4h2m3 0h2"/>',plus:'<path d="M12 4v16M4 12h16"/>',minus:'<path d="M5 12h14"/>',wallet:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18m-5 5h2"/>',filter:'<path d="M4 5h16M7 12h10m-7 7h4"/>',back:'<path d="M4 12h16m-7-7 7 7-7 7"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',more:'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',sort:'<path d="M3 6h18M6 12h12m-9 6h6"/>',trash:'<path d="M3 5h18M9 5V2h6v3M5 5l1 16h12l1-16M10 10v6m4-6v6"/>',edit:'<path d="m4 16 12-12 4 4L8 20H4zm10-10 4 4M3 22h18"/>',printer:'<path d="M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7z"/>',money:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18m-5 5h2"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',phone:'<path d="M6 3h4l1 5-3 2a12 12 0 0 0 6 6l2-3 5 1v4c0 5-7 3-12-2S2 3 6 3z"/>',globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',shield:'<path d="m12 2 9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z"/><path d="m8 12 3 3 5-6"/>',cloud:'<path d="M7 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 4 4 0 0 1 0 8"/><path d="m9 16 3 3 5-6"/>',refresh:'<path d="M20 8a9 9 0 1 0 1 7M20 3v5h-5"/>',chev:'<path d="m15 5-7 7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',calc:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6h8m-8 5h1m6 0h1m-8 4h1m6 0h1m-8 4h1m6 0h1"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',truck:'<path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="1.8"/><circle cx="18" cy="19" r="1.8"/>',call:'<path d="M6 3h3l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/>',tag:'<path d="M20 13 11 4H4v7l9 9 7-7a2 2 0 0 0 0-2z"/><circle cx="7.5" cy="7.5" r="1"/>' ,camera:'<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="3.5"/>',cartDown:'<path d="M2.5 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 1.9-1.5L21 8H7"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M13 2v7m-3-3 3 3 3-3"/>',swap:'<path d="M16 3l4 4-4 4"/><path d="M20 7H4"/><path d="M8 21l-4-4 4-4"/><path d="M4 17h16"/>',returnArrow:'<path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>',hash:'<path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3L8 21"/><path d="M16 3l-2 18"/>',store:'<path d="M3 9l2-5h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v9h14v-9"/><path d="M10 21v-5h4v5"/>',wa:'<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L3 21l1.7-4.8a8.5 8.5 0 1 1 15.8-4.4Z"/><path d="M9.2 8.7c.2-.4.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.1.1-.1.3 0 .5.4.8 1.2 1.6 2 2 .2.1.4.1.5 0l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.3-1.4.4-2.2.1-1.9-.6-3.9-2.6-4.6-4.5-.3-.8-.2-1.6.1-2.2Z"/>',invoiceDollar:'<path d="M6 2.5h8l4 4V21H6z"/><path d="M14 2.5v4h4M9 10.5h6M9 13.5h2"/><path d="M15.5 14.2c-.9-.7-2.6-.3-2.6.8 0 1.2 2.7.6 2.7 1.9 0 1-1.5 1.5-2.7.8m1.3-4.4v5.2"/>'};
const I=(n)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[n]||paths.file}</svg>`, sym=(n,c='')=>`<span class="sym ${c}">${I(n)}</span>`, ib=(n,act,label='')=>`<button class="ic" onclick="${act}" title="${label}" aria-label="${label||n}">${I(n)}</button>`, credit=()=>`<div class="credit" data-credit="1"><div>معرض الناجح للتجارة وتوزيع الموتوسيكلات والتروسيكلات بالشعراوي – حوش عيسى – البحيرة | 01141720035</div></div>`
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=x=>{
  let z=String(x??'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[,٬]/g,'').replace('٫','.');
  return Number(z)||0
};
const r=x=>Math.round((x+Number.EPSILON)*100)/100;
const toLatinDigits=v=>String(v??'').replace(/[٠-٩۰-۹]/g,c=>{const k=c.charCodeAt(0);return String(k>=0x06F0&&k<=0x06F9?k-0x06F0:k-0x0660)});
// موحّد البحث العربي: يتجاهل اختلافات الهمزات والتشكيل والتطويل والأرقام واتجاه النص.
function normalizeArabicSearch(value){
  return String(value??'').normalize('NFKC').toLowerCase()
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g,'')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g,'')
    .replace(/\u0640/g,'')
    .replace(/[أإآٱ]/g,'ا').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'')
    .replace(/[ةۀ]/g,'ه').replace(/ى/g,'ي').replace(/ی/g,'ي').replace(/ک/g,'ك')
    .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[،؛؟!.,:()[\]{}"'`]/g,' ')
    .replace(/\s+/g,' ').trim();
}
function searchTextMatches(haystack,needle){const q=normalizeArabicSearch(needle);return !q||normalizeArabicSearch(haystack).includes(q)}

const fmtDateTime=v=>{try{
    const d=v instanceof Date?v:new Date(v);
    if(isNaN(d.getTime()))return toLatinDigits(v||'—');
    const p=n=>String(n).padStart(2,'0');
    return `${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }catch(_){return toLatinDigits(v||'—')}};
const fmt=x=>toLatinDigits(N(x).toLocaleString('en-US',{maximumFractionDigits:2}));
const today=()=>{
  let d=new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
};
const dateStr=d=>toLatinDigits(String(d||'')).replaceAll('-','/');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const sum=a=>r(a.reduce((t,n)=>t+N(n),0));
const defaults={creditSales:[],creditPayments:[],creditDiscounts:[],customers:[],products:[],productUnits:[],traderInvoices:[],guarantors:[],partners:[],suppliers:[],purchases:[],supplierPayments:[],supplierReturns:[],supplierSales:[],supplierDiscounts:[],employees:[],employeeTransactions:[],contracts:[],cashMoves:[],stockMoves:[],trustReceipts:[],tradeIns:[],trash:[],logs:[],seq:0,receipt:0,settings:{country:'مصر',prefix:'20',currency:'ج.م',round:1,profit:'net',compact:false,sort:0,groupCustomers:false,alerts:true,before:false,beforeDays:1,due:true,late:true,group:false,time:'09:00',name:BRAND,address:'',phone:'',logo:'',printType:'normal',docColor:'#065F46',guarantor:true,notes:true,customerAddress:true,customerPhone:true,contractNumber:true,includeAdvance:true,paymentNotes:false,afterPayment:'ask',afterContract:'ask',words:true,autoLockMinutes:5,lockOnBackground:true,waFooter:'شكراً لتعاملكم معنا',terms:'اتفق الطرفان على بيع السلعة الموضحة في هذا العقد بالأقساط والمبالغ المحددة.\nيقر المشتري باستلام السلعة وفق حالتها المتفق عليها.\nيلتزم المشتري بسداد الأقساط في مواعيدها.\nتخضع المطالبات والإجراءات للقانون المعمول به.\nيقر الكفيل إن وجد بالتزامه وفق الاتفاق الموقع.\nيحتفظ كل طرف بنسخة من العقد.'}};
let navigationStack=[];
let traderBackMemory=[];
let traderMemoryActive=false;
let traderScreen='list';
let currentTraderId=null;
let supplierProfileMenuOpen=false;
let employeeProfileMenuOpen=false;
let contractProfileMenuOpen=false;
let customerProfileMenuOpen=false;
let supplierPaymentLockedDirection=null;
let db,dbLoadFailed=false;
try{
  let old=JSON.parse(localStorage.getItem(KEY)||'null');
  if(old!==null&&(typeof old!=='object'||Array.isArray(old)))throw Error('invalid data');
  db=old?{...structuredClone(defaults),...old,settings:{...defaults.settings,...old.settings}}:structuredClone(defaults);
  for(const k of ['creditSales','creditPayments','creditDiscounts','customers','products','productUnits','traderInvoices','guarantors','partners','suppliers','purchases','supplierPayments','supplierReturns','supplierSales','supplierDiscounts','employees','employeeTransactions','contracts','cashMoves','stockMoves','trustReceipts','tradeIns','trash','logs'])if(!Array.isArray(db[k]))db[k]=[];
}catch(e){
  console.error('Stored data is unreadable',e);
  dbLoadFailed=true;
  db=structuredClone(defaults);
  try{const raw=localStorage.getItem(KEY);if(raw)localStorage.setItem('nageh_corrupt_copy_v1',raw)}catch(err){console.warn('Could not keep corrupt data copy',err)}
}
;
const S=()=>db.settings,m=x=>fmt(x)+' '+esc(S().currency);
let view='home',sub='',query='',traderSort='recent',traderStatementFilter='all',cid=null,draft=null,step=0,expanded=false,modalStack=[],currentReport=null,preview=null,reportYear=new Date().getFullYear(),reportMonth=new Date().getMonth()+1;
const app=document.getElementById('app'), modal=document.getElementById('modal');
initLocalAppearancePreferences();
let mirrorTimer=null,mirrorDBPromise=null,mirrorWriteChain=Promise.resolve(),lastMirrorFingerprint='';
function openLocalMirrorDB(){
  if(mirrorDBPromise)return mirrorDBPromise;
  mirrorDBPromise=new Promise((resolve,reject)=>{
    try{
      let q=indexedDB.open('nageh_local_mirror_v1',1);
      q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('mirror'))q.result.createObjectStore('mirror',{keyPath:'id'})};
      q.onsuccess=()=>{q.result.onversionchange=()=>{try{q.result.close()}catch(_){/* no-op */}mirrorDBPromise=null};resolve(q.result)};
      q.onerror=()=>reject(q.error);
      q.onblocked=()=>reject(new Error('المخزن المحلي مشغول بتحديث آخر'));
    }catch(e){reject(e)}
  }).catch(e=>{mirrorDBPromise=null;throw e});
  return mirrorDBPromise;
}
async function writeLocalMirror(rawSnapshot){
  if(dbLoadFailed)return false;
  let serialized=typeof rawSnapshot==='string'?rawSnapshot:JSON.stringify(db);
  let fingerprint=localSaveFingerprint(serialized);
  const task=async()=>{
    if(fingerprint===lastMirrorFingerprint)return true;
    const d=await openLocalMirrorDB(),data=JSON.parse(serialized);
    await new Promise((resolve,reject)=>{
      let tx=d.transaction('mirror','readwrite');
      tx.objectStore('mirror').put({id:'current',savedAt:new Date().toISOString(),fingerprint,data});
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error);
      tx.onabort=()=>reject(tx.error||new Error('تعذر حفظ المرآة المحلية'));
    });
    lastMirrorFingerprint=fingerprint;
    return true;
  };
  mirrorWriteChain=mirrorWriteChain.then(task,task);
  return mirrorWriteChain;
}
function scheduleLocalMirror(rawSnapshot){
  clearTimeout(mirrorTimer);
  const snapshot=typeof rawSnapshot==='string'?rawSnapshot:JSON.stringify(db);
  // الحفظ الأساسي في LocalStorage فوري؛ مرآة الاسترداد الثانوية تُكتب بعد تجميع التغييرات.
  mirrorTimer=setTimeout(()=>{mirrorTimer=null;writeLocalMirror(snapshot).catch(e=>console.warn('Local mirror update failed',e))},900);
}
async function restoreLocalMirror(){try{
    let d=await new Promise((resolve,reject)=>{
      let q=indexedDB.open('nageh_local_mirror_v1',1);
      q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('mirror'))q.result.createObjectStore('mirror',{keyPath:'id'})};
      q.onsuccess=()=>resolve(q.result);
      q.onerror=()=>reject(q.error)
    });
    let row=await new Promise((resolve,reject)=>{
      let tx=d.transaction('mirror','readonly'),q=tx.objectStore('mirror').get('current');
      q.onsuccess=()=>resolve(q.result);
      q.onerror=()=>reject(q.error)
    });
    d.close();
    if(!row?.data)return toast('لا توجد نسخة مرآة محلية بعد',true);
    confirmBox('استعادة نسخة المرآة المحلية بتاريخ '+fmtDateTime(row.savedAt)+'؟ ستستبدل البيانات الحالية.',`dbLoadFailed=false;db={...structuredClone(defaults),...structuredClone(window.__mirrorRestore),settings:{...defaults.settings,...(window.__mirrorRestore.settings||{})}};save();closeAll();go('home');toast('تمت استعادة المرآة المحلية')`);
    window.__mirrorRestore=row.data
  }catch(e){toast('تعذر استعادة المرآة المحلية',true)}}
function localSaveFingerprint(raw){
  let a=2166136261,b=2246822519;
  for(let i=0;i<raw.length;i++){let c=raw.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,3266489917)}
  return raw.length+':'+(a>>>0).toString(36)+':'+(b>>>0).toString(36)
}
let lastSavedRaw='';
function save(){
  if(dbLoadFailed){toast('الحفظ متوقف لحماية بياناتك: استعد نسخة احتياطية أولاً',true);return false}
  let previousPending=null,raw='';
  try{
    raw=JSON.stringify(db);
    if(raw===lastSavedRaw&&localStorage.getItem(KEY)===raw){return true}
    if(raw.length*2>3.8*1024*1024)toast('تنبيه: بيانات التطبيق اقتربت من حد التخزين المحلي. أنشئ نسخة احتياطية كاملة.',true);
    previousPending=localStorage.getItem('nageh_local_pending_sync_v1');
    const pending={version:1,fingerprint:localSaveFingerprint(raw),savedAt:new Date().toISOString()};/* نضع علامة الاسترداد قبل كتابة البيانات؛ ويمكن التحقق منها بعد عودة التطبيق حتى لو أوقفه Android بين العمليتين. */localStorage.setItem('nageh_local_pending_sync_v1',JSON.stringify(pending));
    localStorage.setItem(KEY,raw);
    lastSavedRaw=raw;
    clearTimeout(mirrorTimer);
    scheduleLocalMirror(raw);
    try{window.nagehCloudQueue&&window.nagehCloudQueue()}catch(e){console.warn('Cloud queue failed',e)}
    try{if(typeof window!=='undefined'&&typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('nageh-data-saved'))}catch(e){console.warn('Data saved event failed',e)}
    return true
  }catch(e){
    try{if(raw&&localStorage.getItem(KEY)===raw){
        lastSavedRaw=raw;
        localStorage.setItem('nageh_local_pending_sync_v1',JSON.stringify({version:1,fingerprint:localSaveFingerprint(raw),savedAt:new Date().toISOString()}))
      }else if(previousPending===null)localStorage.removeItem('nageh_local_pending_sync_v1');else localStorage.setItem('nageh_local_pending_sync_v1',previousPending)}catch(_){/* ignore recovery cleanup error */}
    toast('تعذر حفظ البيانات على الجهاز. لم يتم تأكيد الحفظ؛ لا تغلق التطبيق قبل تصدير نسخة احتياطية.',true);
    return false
  }
}
function syncIncomeMove(sourceType,sourceId,{title,amount,date,notes='',method=null}={}){
  db.cashMoves=db.cashMoves||[];
  let x=db.cashMoves.find(v=>v.sourceType===sourceType&&String(v.sourceId)===String(sourceId));
  if(!x){x={id:uid(),type:'in',sourceType,sourceId};db.cashMoves.push(x)}
  Object.assign(x,{type:'in',title:String(title||'تحصيل'),amount:r(N(amount)),date:date||today(),notes:String(notes||''),method:normalizePaymentMethod(method||paymentMethodFromNotes(notes)||'نقدي'),created:x.created||new Date().toISOString()});
  return x
}
function removeIncomeMove(sourceType,sourceId){db.cashMoves=(db.cashMoves||[]).filter(v=>!(v.sourceType===sourceType&&String(v.sourceId)===String(sourceId)))}
function log(title,detail,amount=0,type='التعديلات'){
  db.logs=db.logs||[];
  db.logs.unshift({id:uid(),title,detail,amount,type,date:new Date().toISOString()});
  if(db.logs.length>1500)db.logs.length=1500;
  return save()
}
function toast(t,bad=false){
  document.querySelector('.toast')?.remove();
  let d=document.createElement('div');
  d.className='toast';
  if(bad)d.style.background='#d94848';
  d.textContent=t;
  document.body.append(d);
  setTimeout(()=>d.remove(),2800)
}
function field(id,ph,val='',type='text',label='',tint=false,attrs=''){return `<label class="field ${tint?'tint':''}">${label?`<span>${esc(label)}</span>`:''}${type==='textarea'?`<textarea id="${id}" placeholder="${esc(ph)}">${esc(val)}</textarea>`:`<input id="${id}" type="${type}" placeholder="${esc(ph)}" value="${esc(val)}" ${type==='number'?'step="any" min="0"':type==='date'?'lang="en" dir="ltr"':''} ${attrs}>`}</label>`}
const PAYMENT_METHODS=['نقدي','تحويل كاش','تحويل انستا','تحويل بنكي'];
function normalizePaymentMethod(value){
  let v=String(value||'').trim().toLowerCase();
  if(/انستا|إنستا|انستاباي|إنستاباي|insta|instapay/.test(v))return 'تحويل انستا';
  if(/بنك|bank/.test(v))return 'تحويل بنكي';
  if(/كاش|cash.?transfer/.test(v))return 'تحويل كاش';
  if(/نقد|cash/.test(v)||!v)return 'نقدي';
  return 'نقدي'
}
function paymentMethodFromNotes(notes=''){
  let found=String(notes||'').match(/طريقة الدفع\s*[:：]\s*(نقدي|تحويل\s*كاش|تحويل\s*انستا|تحويل\s*بنكي)/i);
  return found?found[1].replace(/\s+/g,' ').trim():''
}
function cashMoveMethod(move){return normalizePaymentMethod(paymentMethodFromNotes(move?.notes)||move?.method||'نقدي')}
function paymentMethodField(id,value='نقدي'){
  let selected=normalizePaymentMethod(value);
  return `<label class="field"><span>طريقة الدفع</span><select id="${id}">${PAYMENT_METHODS.map(v=>`<option value="${v}" ${v===selected?'selected':''}>${v}</option>`).join('')}</select></label>`
}
function methodNote(method,note=''){return `طريقة الدفع: ${normalizePaymentMethod(method)}${note?' — '+note:''}`}
const V=id=>document.getElementById(id)?.value??'', C=id=>!!document.getElementById(id)?.checked;
const btn=(t,a,cls='')=>`<button class="btn ${cls}" onclick="${a}">${t}</button>`;
const toggle=(id,t,v,desc='',disabled=false)=>`<label class="checkrow ${disabled?'is-disabled':''}"><span><b>${t}</b>${desc?`<div class="mut small">${desc}</div>`:''}</span><input type="checkbox" class="toggle" id="${id}" ${v?'checked':''} ${disabled?'disabled':''}></label>`;
const option=(t,a,i='chev',c='')=>`<button class="option ${c}" onclick="${a}"><span class="row">${sym(i,'sm')}<span>${t}</span></span>${I('chev')}</button>`;
function openSheet(title,html,dialog=false){modalStack.push({title,html,dialog});renderModal()}
function replaceSheet(title,html,dialog=false){modalStack.pop();openSheet(title,html,dialog)}
function renderModal(){
  let x=modalStack.at(-1);
  modal.innerHTML=x?`<div class="sheetbg" onclick="if(event.target===this)closeSheet()"><section class="sheet ${x.dialog?'dialog':''}">${x.dialog?'':'<div class="handle"></div>'}<div class="row between"><h2>${x.title}</h2>${ib('close','closeSheet()','إغلاق')}</div>${x.html}${credit()}</section></div>`:'';
  document.body.style.overflow=x?'hidden':'';
  hydrateMedia()
}
function closeSheet(){modalStack.pop();renderModal()}
function closeAll(){modalStack=[];renderModal()}
function confirmBox(t,action){openSheet('تأكيد',`<p>${t}</p><div class="grid2">${btn('تأكيد',action,'bad')}${btn('إلغاء','closeSheet()','out')}</div>`,true)}
const get=(k,id)=>db[k].find(x=>x.id===id), con=id=>get('contracts',id), customer=c=>get('customers',c.customer)||c.customerSnapshot||{name:'زبون محذوف'}, guar=c=>get('guarantors',c.guarantor)||c.guarantorSnapshot||{}, ipaid=i=>sum((i.payments||[]).map(p=>p.amount)), idisc=i=>r(N(i.discount)+N(i.settlementDiscount)+sum((i.discountEntries||[]).map(x=>x.amount))), irem=i=>Math.max(0,r(i.amount-ipaid(i)-idisc(i))), paid=c=>r(c.advance+sum(c.installments.map(ipaid))), disc=c=>sum(c.installments.map(idisc)), remain=c=>sum(c.installments.map(irem)), active=()=>db.contracts.filter(c=>remain(c)>0), archived=()=>db.contracts.filter(c=>remain(c)<=0), pct=(a,b)=>b?Math.min(100,Math.floor(a/b*100)):0, next=c=>c.installments.filter(i=>irem(i)>0).sort((a,b)=>a.date.localeCompare(b.date))[0], islate=i=>irem(i)>0&&i.date<today(), status=i=>irem(i)<=0?'مدفوع':islate(i)?'متأخر':ipaid(i)>0?'مدفوع جزئياً':idisc(i)>0?'تم منحه خصم':'مستحق';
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
function normalizeSupplierId(v){
  if(v===undefined||v===null)return '';
  let s=String(v).trim();
  try{s=decodeURIComponent(s)}catch(_){/* keep raw unencoded string */}
  return s
}
function sameSupplierId(a,b){let x=normalizeSupplierId(a),y=normalizeSupplierId(b);return !!x&&!!y&&x===y}
function findSupplierById(id){let key=normalizeSupplierId(id);if(!key)return null;return (db.suppliers||[]).find(x=>sameSupplierId(x.id,key))||null}
function supplierPaymentSupplierId(x){
  let vals=[x?.supplier,x?.supplierKey,x?.supplierId];
  let v=vals.find(v=>v!==undefined&&v!==null&&normalizeSupplierId(v)!=='');
  return normalizeSupplierId(v)
}
function traderPaymentDirection(x){return x&&x.direction==='fromTrader'?'fromTrader':'toTrader'}
function traderSalesFor(id){return (db.supplierSales||[]).filter(x=>sameSupplierId(x.supplier||x.supplierKey||x.supplierId,id))}
function traderLegacySalesFor(id){return (db.supplierReturns||[]).filter(x=>sameSupplierId(x.supplier||x.supplierKey||x.supplierId,id))}
function traderDiscountsFor(id){return (db.supplierDiscounts||[]).filter(x=>sameSupplierId(x.supplier||x.supplierKey||x.supplierId,id))}
function traderDiscountDirection(x){return x&&x.direction==='toTrader'?'toTrader':'forShowroom'}
function traderBalanceLabel(balance){return balance>0?'مدين على التاجر — مستحق لنا':balance<0?'دائن للتاجر — مستحق للتاجر':'الحساب متوازن'}
function supplierBalance(id){
  let supplier=findSupplierById(id);
  if(!supplier)return 0;
  let key=normalizeSupplierId(supplier.id),opening=N(supplier.opening);
  let purchases=(db.purchases||[]).filter(x=>sameSupplierId(x.supplier,key));
  let buys=sum(purchases.map(x=>N(x.total))),buyPaid=sum(purchases.map(x=>N(x.paid)));
  let sales=traderSalesFor(key),salesTotal=sum(sales.map(x=>N(x.total))),salesReceived=sum(sales.map(x=>N(x.received)));
  let legacySales=sum(traderLegacySalesFor(key).map(x=>N(x.amount)));
  let payments=(db.supplierPayments||[]).filter(x=>sameSupplierId(supplierPaymentSupplierId(x),key));
  let paidToTrader=sum(payments.filter(x=>traderPaymentDirection(x)==='toTrader').map(x=>N(x.amount))),receivedFromTrader=sum(payments.filter(x=>traderPaymentDirection(x)==='fromTrader').map(x=>N(x.amount))),discounts=traderDiscountsFor(key),discountNet=sum(discounts.map(x=>traderDiscountDirection(x)==='forShowroom'?N(x.amount):-N(x.amount)));
  return r(-opening-buys+buyPaid+salesTotal-salesReceived+legacySales+paidToTrader-receivedFromTrader+discountNet)
}
function suppliersPage(){
  traderBackMemory=[];
  traderMemoryActive=false;
  traderScreen='list';
  currentTraderId=null;
  supplierProfileMenuOpen=false;
  let q=globalSearchNorm(query),a=(db.suppliers||[]).filter(x=>globalSearchNorm([x.name,x.phone,x.notes].join(' ')).includes(q));
  let all=db.suppliers||[],due=sum(all.map(x=>Math.max(0,-supplierBalance(x.id)))),receivable=sum(all.map(x=>Math.max(0,supplierBalance(x.id)))),net=sum(all.map(x=>supplierBalance(x.id)));
  let mode=traderSort||'recent';
  if(mode==='credit')a=a.filter(x=>supplierBalance(x.id)<0).sort((x,y)=>supplierBalance(x.id)-supplierBalance(y.id));
  else if(mode==='debit')a=a.filter(x=>supplierBalance(x.id)>0).sort((x,y)=>supplierBalance(y.id)-supplierBalance(x.id));
  else if(mode==='high')a.sort((x,y)=>Math.abs(supplierBalance(y.id))-Math.abs(supplierBalance(x.id)));
  else if(mode==='name')a.sort((x,y)=>(x.name||'').localeCompare(y.name||'','ar'));
  else a.sort((x,y)=>String(y.created||y.id||'').localeCompare(String(x.created||x.id||'')));
  const fmtSigned=v=>`<span class="num-ltr">${v<0?'-':v>0?'+':''}${fmt(Math.abs(v))} ${esc(S().currency)}</span>`;
  let summary=`<section class="supplier-list-summary"><div class="supplier-list-summary-heading"><span>${I('truck')}</span><div><b>ملخص حسابات التجار</b><small>إجمالي الأرصدة بعد تصفية الدائن والمدين</small></div></div><div class="supplier-list-net ${net>0?'is-positive':net<0?'is-negative':'is-zero'}"><small>صافي حسابات التجار</small><strong>${fmtSigned(net)}</strong><b>${net>0?'مستحقات للمعرض عند التجار':net<0?'مستحقات للتجار على المعرض':'الحسابات متوازنة'}</b></div><div class="supplier-list-summary-grid"><div><small>مستحق للتجار</small><b class="red num-ltr">${fmt(due)} ${esc(S().currency)}</b></div><div><small>مستحق لنا من التجار</small><b class="green num-ltr">${fmt(receivable)} ${esc(S().currency)}</b></div><div><small>عدد التجار</small><b class="num-ltr">${fmt(all.length)}</b></div></div></section>`;
  let actions=ib('plus',"supplierForm()",'إضافة تاجر')+ib('cartDown',"purchaseForm()",'شراء بضاعة من تاجر')+ib('invoiceDollar',"saleForm()",'بيع بضاعة إلى تاجر');
  let cards=a.map(x=>{
    let b=supplierBalance(x.id),sid=esc(x.id),st=b>0?'is-positive':b<0?'is-negative':'is-zero',hasPhone=String(x.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0;
    return `<article class="supplier-list-card card merchant-card ${st}" onclick="supplierDetail('${sid}')"><div class="supplier-list-top"><div class="supplier-list-person">${supplierAvatar(x,48)}<div class="supplier-list-person-copy"><b>${esc(x.name||'تاجر بدون اسم')}</b><small class="ltr num-ltr">${esc(x.phone||'بدون هاتف')}</small>${x.notes?`<small class="supplier-list-note">${esc(x.notes)}</small>`:''}</div></div><div class="supplier-list-balance is-compact-side ${st}"><strong class="num-ltr">${b<0?'-':b>0?'+':''}${fmt(Math.abs(b))} ${esc(S().currency)}</strong>${hasPhone?`<div class="merchant-list-contacts"><button type="button" class="merchant-circle-btn is-call is-list-lg" onclick="event.stopPropagation();callSupplier('${sid}')" aria-label="اتصال بالتاجر" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-list-lg" onclick="event.stopPropagation();sendMerchantWhatsAppSummary('${sid}')" aria-label="واتساب التاجر" title="واتساب">${I('wa')}</button></div>`:''}</div></div><div class="merchant-list-actions is-4-row"><button class="merchant-action-btn" onclick="event.stopPropagation();purchaseForm('${sid}')">${I('cartDown')}<span>شراء</span></button><button class="merchant-action-btn" onclick="event.stopPropagation();saleForm('${sid}')">${I('invoiceDollar')}<span>بيع</span></button><button class="merchant-action-btn is-payment" onclick="event.stopPropagation();supplierPaymentForm('${sid}','toTrader')">${I('money')}<span>الدفع</span></button><button class="merchant-action-btn is-collection" onclick="event.stopPropagation();supplierPaymentForm('${sid}','fromTrader')">${I('download')}<span>تحصيل</span></button></div></article>`
  }).join('');
  let body=summary+`<input class="search" value="${esc(query)}" placeholder="ابحث باسم التاجر أو الهاتف أو الملاحظات" oninput="query=this.value;render()"><label class="field supplier-sort-field"><span>ترتيب وعرض الحسابات</span><select onchange="traderSort=this.value;render()"><option value="recent" ${mode==='recent'?'selected':''}>الأحدث إضافة</option><option value="credit" ${mode==='credit'?'selected':''}>دائن للتاجر (مستحق علينا)</option><option value="debit" ${mode==='debit'?'selected':''}>مدين على التاجر (مستحق لنا)</option><option value="high" ${mode==='high'?'selected':''}>أعلى رصيد أولاً</option><option value="name" ${mode==='name'?'selected':''}>الاسم أبجديًا</option></select></label><div class="section supplier-section-title">التجار (${fmt(a.length)})</div>${cards||empty('لا يوجد تجار مطابقون للبحث أو الترتيب','users','أضف تاجرًا جديدًا لبدء تسجيل المشتريات والمبيعات.')}`;
  page(header('حسابات التجار',actions,"go('manage')"),body,true);
}
function supplierForm(id){
  let x=findSupplierById(id)||{};
  recSupplierPhotoData=x.supplierPhotoData||'';
  openSheet(id?'تعديل بيانات التاجر':'إضافة تاجر جديد',`${field('sn','اسم التاجر',x.name||'','text','اسم التاجر')}${supplierPhotoEditor()}${field('sp','رقم الهاتف',x.phone||'','tel','رقم الهاتف')}${field('snNationalId','الرقم القومي (14 رقمًا)',x.nationalId||x.nationalID||x.national_id||x.identityNumber||x.idNumber||x.account||'','tel','الرقم القومي',false,'inputmode="numeric" oninput="digitsOnly(this)"')}${field('so','رصيد افتتاحي مستحق للتاجر (دائن)',x.opening||0,'number','الرصيد الافتتاحي')}${field('sodate','تاريخ الرصيد الافتتاحي',x.openingDate||today(),'date','تاريخ الرصيد الافتتاحي')}${field('snotes','ملاحظات',x.notes||'','textarea','ملاحظات')}${btn('حفظ بيانات التاجر','saveSupplier('+(id?`'${id}'`:'null')+')','full')}`);
}
function saveSupplier(id){
  let name=V('sn').trim(),opening=N(V('so')),nationalId=duplicateDigits(V('snNationalId'));
  if(!name||opening<0)return toast('أدخل اسم التاجر ورصيدًا افتتاحيًا صحيحًا',true);
  if(nationalId&&nationalId.length!==14)return toast('الرقم القومي يجب أن يكون 14 رقمًا بالضبط',true);
  db.suppliers=db.suppliers||[];
  let i=id?db.suppliers.findIndex(z=>String(z.id)===String(id)):-1,old=i>=0?structuredClone(db.suppliers[i]):null;
  let x={...(old||{}),id:id||uid(),name,phone:V('sp').trim(),nationalId,opening,openingDate:V('sodate')||today(),notes:V('snotes').trim(),supplierPhotoData:recSupplierPhotoData||''};
  let duplicates=findPersonDuplicates('suppliers',x,id);
  if(duplicates.length)return showPersonDuplicateWarning('suppliers',duplicates);
  if(i>=0)db.suppliers[i]=x;else db.suppliers.push(x);
  if(!save()){if(i>=0)db.suppliers[i]=old;else db.suppliers=db.suppliers.filter(z=>String(z.id)!==String(x.id));return}
  log(id?'تعديل تاجر':'إضافة تاجر',name,opening,'حسابات التجار');
  closeAll();
  go('suppliers');
  toast('تم حفظ بيانات التاجر');
}



function purchaseEditFormLegacy(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  let supplier=findSupplierById(z.supplier);
  if(!supplier)return toast('التاجر المرتبط بالفاتورة غير موجود',true);
  openSheet('تعديل عملية المشتريات',`<div class="tile small">التاجر: <b>${esc(supplier.name)}</b><br>الصنف: <b>${esc(z.productName||'')}</b><br><span class="mut">لا يمكن تغيير التاجر أو الصنف بعد التسجيل حتى لا تختل حركة المخزون والحساب.</span></div>${field('epqty','الكمية المشتراة',z.qty,'number','الكمية')}${field('epcost','سعر تكلفة الوحدة',z.cost,'number','سعر الوحدة')}${field('eppaid','المبلغ المدفوع للتاجر',z.paid||0,'number','المدفوع')}${paymentMethodField('eppmethod',z.paidMethod||'نقدي')}${field('epdate','',z.date,'date','تاريخ الشراء')}${field('epinvoice','رقم الفاتورة',z.invoice||'','text','رقم الفاتورة')}${field('epnotes','ملاحظات',z.notes||'','textarea','ملاحظات')}<div class="tile small">سيتم تحديث رصيد التاجر والمخزون والخزنة تلقائيًا.</div>${btn('حفظ تعديلات الشراء',`updatePurchase('${String(z.id).replace(/'/g,"\\'")}')`,'full')}`)
}
function updatePurchaseLegacy(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  let p=get('products',z.product),qty=N(V('epqty')),cost=N(V('epcost')),paid=N(V('eppaid')),date=V('epdate'),invoice=V('epinvoice').trim(),notes=V('epnotes').trim(),paidMethod=normalizePaymentMethod(V('eppmethod')),total=r(qty*cost);
  if(!p)return toast('الصنف المرتبط بعملية الشراء غير موجود',true);
  if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(cost)||cost<=0||paid<0||!date)return toast('راجع الكمية والأسعار والمبلغ المدفوع والتاريخ',true);
  if(invoice&&(db.purchases||[]).some(x=>String(x.id)!==String(z.id)&&sameSupplierId(x.supplier,z.supplier)&&String(x.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مستخدم في عملية شراء أخرى لهذا التاجر',true);
  let delta=qty-N(z.qty),stock=N(p.qty||0);
  if(delta<0&&stock<Math.abs(delta))return toast('لا يمكن تقليل كمية الشراء لأن جزءًا من البضاعة تم صرفه من المخزون',true);
  let old={...z},oldQty=p.qty,oldCash=(db.cashMoves||[]).filter(x=>x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)).map(x=>({...x})),oldStockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)===String(z.id)).map(x=>({...x}));
  p.qty=stock+delta;
  Object.assign(z,{qty,cost,total,paid,paidMethod,date,invoice,notes});
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
  if(paid>0)db.cashMoves.unshift({id:oldCash[0]?.id||uid(),type:'out',title:'مبلغ مدفوع لتاجر — '+(z.productName||p.name)+' / '+(findSupplierById(z.supplier)?.name||''),amount:paid,date,method:paidMethod,notes:'فاتورة '+(invoice||z.id),sourceType:'purchase',sourceId:z.id,created:oldCash[0]?.created||new Date().toISOString()});
  let stockMove=(db.stockMoves||[]).find(x=>String(x.purchaseId)===String(z.id));
  if(stockMove){
    stockMove.qty=qty;
    stockMove.after=stockMove.before+qty;
    stockMove.date=date;
    stockMove.note='شراء فاتورة '+(invoice||z.id)
  }
  if(!save()){
    Object.assign(z,old);
    p.qty=oldQty;
    db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
    db.cashMoves.unshift(...oldCash);
    db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)!==String(z.id));
    db.stockMoves.push(...oldStockMoves);
    return
  }
  log('تعديل مشتريات تاجر',z.productName||p.name,total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier);
  toast('تم تعديل المشتريات وتحديث المخزون والخزنة')
}
function deletePurchaseLegacy(purchaseId){
  let z=(db.purchases||[]).find(x=>String(x.id)===String(purchaseId));
  if(!z)return toast('لم يتم العثور على عملية الشراء',true);
  let p=get('products',z.product);
  if(!p)return toast('الصنف المرتبط بعملية الشراء غير موجود؛ لم يتم الحذف لحماية البيانات',true);
  if(!findSupplierById(z.supplier))return toast('التاجر المرتبط بعملية الشراء غير موجود',true);
  let safeId=String(purchaseId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('هل تريد حذف عملية شراء '+esc(z.productName||p.name)+'؟ سيتم عكس الكمية من المخزون وحذف حركة الخزنة المرتبطة بها.',"confirmDeletePurchase('"+safeId+"')")
}
function confirmDeletePurchaseLegacy(purchaseId){
  let index=(db.purchases||[]).findIndex(x=>String(x.id)===String(purchaseId));
  if(index<0)return toast('لم يتم العثور على عملية الشراء',true);
  let z=db.purchases[index],p=get('products',z.product);
  if(!p)return toast('الصنف المرتبط بعملية الشراء غير موجود؛ لم يتم الحذف',true);
  let stock=N(p.qty||0),qty=N(z.qty);
  if(stock<qty)return toast('لا يمكن حذف عملية الشراء لأن جزءًا من الكمية المشتراة تم صرفه. راجع حركة الصنف أولاً.',true);
  let oldQty=p.qty,oldPurchases=db.purchases.slice(),oldStock=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice();
  p.qty=stock-qty;
  db.purchases.splice(index,1);
  db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.purchaseId)!==String(z.id));
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='purchase'&&String(x.sourceId)===String(z.id)));
  if(!save()){p.qty=oldQty;db.purchases=oldPurchases;db.stockMoves=oldStock;db.cashMoves=oldCash;return}
  log('حذف مشتريات تاجر',z.productName||p.name,z.total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier);
  toast('تم حذف عملية الشراء وعكس أثرها من المخزون والخزنة')
}


function traderSaleEditFormLegacy(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  let supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId);
  if(!supplier)return toast('التاجر المرتبط بالبيع غير موجود',true);
  openSheet('تعديل عملية المبيعات',`<div class="tile small">التاجر: <b>${esc(supplier.name)}</b><br>الصنف: <b>${esc(z.productName||'')}</b><br><span class="mut">لا يمكن تغيير التاجر أو الصنف بعد التسجيل حتى لا تختل حركة المخزون والحساب.</span></div>${field('etsQty','الكمية المباعة',z.qty,'number','الكمية')}${field('etsPrice','سعر بيع الوحدة',z.price,'number','سعر الوحدة')}${field('etsReceived','المبلغ المقبوض',z.received||0,'number','المقبوض')}${paymentMethodField('etsMethod',z.receivedMethod||'نقدي')}${field('etsDate','',z.date||today(),'date','تاريخ البيع')}${field('etsInvoice','رقم الفاتورة',z.invoice||'','text','رقم الفاتورة')}${field('etsNotes','ملاحظات',z.notes||'','textarea','ملاحظات')}<div class="tile small">سيتم إعادة ضبط المخزون وتحديث حركة الخزنة ورصيد التاجر.</div>${btn('حفظ تعديلات البيع',`updateTraderSale('${String(z.id).replace(/'/g,"\\'")}')`,'full')}`)
}
function updateTraderSaleLegacy(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  let p=get('products',z.product),qty=N(V('etsQty')),price=N(V('etsPrice')),received=N(V('etsReceived')),date=V('etsDate'),invoice=V('etsInvoice').trim(),notes=V('etsNotes').trim(),receivedMethod=normalizePaymentMethod(V('etsMethod')),total=r(qty*price);
  if(!p)return toast('الصنف المرتبط بالبيع غير موجود',true);
  if(qty<=0||price<=0||received<0||!date)return toast('راجع الكمية والسعر والمقبوض والتاريخ',true);
  if(invoice&&(db.supplierSales||[]).some(x=>String(x.id)!==String(z.id)&&sameSupplierId(x.supplier||x.supplierKey||x.supplierId,z.supplier||z.supplierKey||z.supplierId)&&String(x.invoice||'').trim().toLowerCase()===invoice.toLowerCase()))return toast('رقم الفاتورة مستخدم في عملية بيع أخرى لهذا التاجر',true);
  let delta=qty-N(z.qty),stock=N(p.qty||0);
  if(delta>0&&stock<delta)return toast('المخزون الحالي لا يكفي لزيادة الكمية المباعة بهذا المقدار',true);
  let old={...z},oldQty=p.qty,oldCash=(db.cashMoves||[]).filter(x=>x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)).map(x=>({...x})),oldStock=(db.stockMoves||[]).filter(x=>String(x.saleId)===String(z.id)).map(x=>({...x}));
  p.qty=stock-delta;
  Object.assign(z,{qty,price,total,received,receivedMethod,date,invoice,notes});
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
  if(received>0)db.cashMoves.unshift({id:oldCash[0]?.id||uid(),type:'in',title:'مبلغ مقبوض من تاجر — '+(z.productName||p.name)+' / '+(findSupplierById(z.supplier||z.supplierKey||z.supplierId)?.name||''),amount:received,date,method:receivedMethod,notes:'فاتورة بيع '+(invoice||z.id),sourceType:'supplierSale',sourceId:z.id,created:oldCash[0]?.created||new Date().toISOString()});
  let sm=(db.stockMoves||[]).find(x=>String(x.saleId)===String(z.id));
  if(sm){sm.qty=qty;sm.after=sm.before-qty;sm.date=date;sm.note='بيع إلى تاجر '+(invoice||z.id)}
  if(!save()){
    Object.assign(z,old);
    p.qty=oldQty;
    db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
    db.cashMoves.push(...oldCash);
    db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.saleId)!==String(z.id));
    db.stockMoves.push(...oldStock);
    return
  }
  log('تعديل مبيعات تاجر',z.productName||p.name,total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier||z.supplierKey||z.supplierId);
  toast('تم تعديل المبيعات وتحديث المخزون والخزنة')
}
function deleteTraderSaleLegacy(saleId){
  let z=(db.supplierSales||[]).find(x=>String(x.id)===String(saleId));
  if(!z)return toast('عملية البيع غير موجودة',true);
  if(!get('products',z.product))return toast('الصنف المرتبط بالبيع غير موجود؛ لم يتم الحذف لحماية البيانات',true);
  let safe=String(saleId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف عملية بيع '+esc(z.productName||'')+'؟ ستعود الكمية إلى المخزون وسيُحذف المقبوض المرتبط من الخزنة.',"confirmDeleteTraderSale('"+safe+"')")
}
function confirmDeleteTraderSaleLegacy(saleId){
  let i=(db.supplierSales||[]).findIndex(x=>String(x.id)===String(saleId));
  if(i<0)return toast('عملية البيع غير موجودة',true);
  let z=db.supplierSales[i],p=get('products',z.product);
  if(!p)return toast('الصنف المرتبط بالبيع غير موجود؛ لم يتم الحذف',true);
  let oldQty=p.qty,oldSales=db.supplierSales.slice(),oldStock=(db.stockMoves||[]).slice(),oldCash=(db.cashMoves||[]).slice();
  p.qty=N(p.qty||0)+N(z.qty);
  db.supplierSales.splice(i,1);
  db.stockMoves=(db.stockMoves||[]).filter(x=>String(x.saleId)!==String(z.id));
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierSale'&&String(x.sourceId)===String(z.id)));
  if(!save()){p.qty=oldQty;db.supplierSales=oldSales;db.stockMoves=oldStock;db.cashMoves=oldCash;return}
  log('حذف مبيعات تاجر',z.productName||p.name,z.total,'حسابات التجار');
  closeAll();
  supplierDetail(z.supplier||z.supplierKey||z.supplierId);
  toast('تم حذف البيع وإعادة الكمية للمخزون وعكس المقبوض من الخزنة')
}
function supplierPaymentForm(id,direction='toTrader'){
  let x=findSupplierById(id);
  if(!x)return toast('تعذر تحديد التاجر؛ افتح الحساب ثم أعد المحاولة',true);
  const lockedDirection=direction==='fromTrader'?'fromTrader':'toTrader';
  supplierPaymentLockedDirection=lockedDirection;
  let canonical=normalizeSupplierId(x.id),bal=supplierBalance(canonical),isCollection=lockedDirection==='fromTrader';
  let title=isCollection?'تسجيل تحصيل من تاجر':'تسجيل دفع مبلغ للتاجر';
  let banner=isCollection?'<div class="supplier-payment-mode-banner is-collection"><b>تحصيل من التاجر</b><small>سيُضاف المبلغ إلى الخزنة ويُخصم من رصيد التاجر.</small></div>':'<div class="supplier-payment-mode-banner is-payment"><b>دفع للتاجر</b><small>سيُخصم المبلغ من الخزنة ويُضاف إلى مستحقات التاجر.</small></div>';
  openSheet(title,`${banner}<div class="supplier-form-trader">${supplierNameBlock(x,52,'حركة مالية مرتبطة بهذا التاجر')}</div><input type="hidden" id="spSupplierId" value="${esc(canonical)}"><div class="tile">رصيد الحساب الحالي: <b class="${bal>0?'green':bal<0?'red':'blue'}">${fmt(Math.abs(bal))} ${esc(S().currency)} — ${traderBalanceLabel(bal)}</b></div>${field('spay','المبلغ','','number','المبلغ')}${field('spdate','',today(),'date','تاريخ الحركة')}${paymentMethodField('spmethod','نقدي')}${field('spnote','ملاحظات','','textarea','ملاحظات')}${btn(isCollection?'حفظ التحصيل':'حفظ الدفع',`saveSupplierPayment(document.getElementById('spSupplierId')?.value||'')`,'full')}`);
}
function saveSupplierPayment(id){
  let amount=N(V('spay')),date=V('spdate'),formId=document.getElementById('spSupplierId')?.value||id,supplier=findSupplierById(formId),direction=supplierPaymentLockedDirection||(V('spDirection')==='fromTrader'?'fromTrader':'toTrader');
  if(!supplier)return toast('لم يتم العثور على التاجر المرتبط بالحركة',true);
  if(amount<=0||!date)return toast('أدخل مبلغًا وتاريخًا صحيحين',true);
  db.supplierPayments=db.supplierPayments||[];
  db.cashMoves=db.cashMoves||[];
  let paymentId=uid(),cashId=uid(),from=direction==='fromTrader',note=V('spnote').trim(),method=normalizePaymentMethod(V('spmethod')),payment={id:paymentId,supplier:normalizeSupplierId(supplier.id),supplierKey:normalizeSupplierId(supplier.id),supplierId:normalizeSupplierId(supplier.id),direction,amount,date,method,notes:note,created:new Date().toISOString()},cash={id:cashId,type:from?'in':'out',title:(from?'مبلغ مقبوض من تاجر — ':'مبلغ مدفوع لتاجر — ')+supplier.name,amount,date,method,notes:note,sourceType:'supplierPayment',sourceId:paymentId,created:payment.created};
  db.supplierPayments.unshift(payment);
  db.cashMoves.unshift(cash);
  if(!save()){
    db.supplierPayments=db.supplierPayments.filter(p=>p.id!==paymentId);
    db.cashMoves=db.cashMoves.filter(m=>m.id!==cashId);
    return
  }
  log(from?'تحصيل مبلغ من تاجر':'دفع مبلغ لتاجر',supplier.name,amount,'حسابات التجار');
  supplierPaymentLockedDirection=null;
  closeAll();
  supplierDetail(supplier.id);
  toast(from?'تم تسجيل المبلغ وإضافته إلى الخزنة':'تم تسجيل الدفع وخصمه من الخزنة')
}
function supplierPaymentEditForm(paymentId){
  supplierPaymentLockedDirection=null;
  let p=(db.supplierPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!p)return toast('الحركة النقدية غير موجودة',true);
  let supplier=findSupplierById(supplierPaymentSupplierId(p));
  if(!supplier)return toast('تعذر تحديد التاجر المرتبط بالحركة',true);
  let direction=traderPaymentDirection(p);
  openSheet('تعديل حركة نقدية للتاجر',`<div class="supplier-form-trader">${supplierNameBlock(supplier,52,'تعديل حركة مالية')}</div><input type="hidden" id="spePaymentId" value="${esc(p.id)}"><input type="hidden" id="speSupplierId" value="${esc(normalizeSupplierId(supplier.id))}"><label class="field"><span>نوع الحركة</span><select id="speDirection"><option value="toTrader" ${direction==='toTrader'?'selected':''}>أنا أدفع للتاجر — خصم من الخزنة</option><option value="fromTrader" ${direction==='fromTrader'?'selected':''}>التاجر يدفع لي — إضافة للخزنة</option></select></label>${field('speAmount','المبلغ',String(p.amount||''),'number','المبلغ')}${field('speDate','',p.date||today(),'date','تاريخ الحركة')}${paymentMethodField('speMethod',p.method||'نقدي')}${field('speNote','ملاحظات',p.notes||'','textarea','ملاحظات')}${btn('حفظ التعديل','updateSupplierPayment()','full')}`)
}
function updateSupplierPayment(){
  let id=V('spePaymentId'),p=(db.supplierPayments||[]).find(z=>String(z.id)===String(id)),amount=N(V('speAmount')),date=V('speDate'),direction=V('speDirection')==='fromTrader'?'fromTrader':'toTrader';
  if(!p)return toast('الحركة النقدية غير موجودة',true);
  if(amount<=0||!date)return toast('أدخل مبلغًا وتاريخًا صحيحين',true);
  let supplier=findSupplierById(supplierPaymentSupplierId(p));
  if(!supplier)return toast('لم يتم العثور على التاجر المرتبط بالحركة',true);
  let old={amount:p.amount,date:p.date,method:p.method,notes:p.notes,direction:p.direction},moves=(db.cashMoves||[]).filter(x=>x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id)),oldMoves=moves.map(x=>({...x})),from=direction==='fromTrader',note=V('speNote').trim(),method=normalizePaymentMethod(V('speMethod'));
  Object.assign(p,{amount,date,method,notes:note,direction});
  if(moves.length){for(let m of moves){
      m.type=from?'in':'out';
      m.amount=amount;
      m.date=date;
      m.method=method;
      m.notes=note;
      m.title=(from?'مبلغ مقبوض من تاجر — ':'مبلغ مدفوع لتاجر — ')+supplier.name
    }}else{
    db.cashMoves=db.cashMoves||[];
    db.cashMoves.unshift({id:uid(),type:from?'in':'out',title:(from?'مبلغ مقبوض من تاجر — ':'مبلغ مدفوع لتاجر — ')+supplier.name,amount,date,method,notes:note,sourceType:'supplierPayment',sourceId:p.id,created:new Date().toISOString()})
  }
  if(!save()){
    Object.assign(p,old);
    if(moves.length){for(let i=0;i<moves.length;i++)Object.assign(moves[i],oldMoves[i])}else db.cashMoves=db.cashMoves.filter(x=>!(x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id)));
    return
  }
  closeAll();
  supplierDetail(supplier.id);
  toast('تم تعديل الحركة وتحديث حساب التاجر والخزنة')
}
function deleteSupplierPayment(paymentId){
  let p=(db.supplierPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!p)return toast('الحركة النقدية غير موجودة',true);
  if(!findSupplierById(supplierPaymentSupplierId(p)))return toast('تعذر تحديد التاجر المرتبط بالحركة',true);
  let safeId=String(paymentId).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف هذه الحركة النقدية من حساب التاجر والخزنة؟ لا يمكن التراجع عن الحذف.',"confirmDeleteSupplierPayment('"+safeId+"')")
}
function confirmDeleteSupplierPayment(paymentId){
  let i=(db.supplierPayments||[]).findIndex(z=>String(z.id)===String(paymentId));
  if(i<0)return toast('الحركة النقدية غير موجودة',true);
  let p=db.supplierPayments[i],supplier=findSupplierById(supplierPaymentSupplierId(p)),oldMoves=(db.cashMoves||[]).filter(x=>x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id));
  db.supplierPayments.splice(i,1);
  db.cashMoves=(db.cashMoves||[]).filter(x=>!(x.sourceType==='supplierPayment'&&String(x.sourceId)===String(p.id)));
  if(!save()){db.supplierPayments.splice(i,0,p);db.cashMoves.push(...oldMoves);return}
  closeAll();
  if(supplier)supplierDetail(supplier.id);else go('suppliers');
  toast('تم حذف الحركة من حساب التاجر والخزنة')
}
function supplierDiscountForm(id,discountId){
  let supplier=findSupplierById(id);
  if(!supplier)return toast('التاجر غير موجود',true);
  let z=discountId?(db.supplierDiscounts||[]).find(v=>String(v.id)===String(discountId)):null;
  if(discountId&&!z)return toast('الخصم غير موجود',true);
  let direction=z?traderDiscountDirection(z):'forShowroom';
  openSheet(z?'تعديل خصم في حساب التاجر':'إضافة خصم لحساب التاجر',`<div class="supplier-form-trader">${supplierNameBlock(supplier,52,'خصم مرتبط بحساب التاجر')}</div><input type="hidden" id="sdSupplierId" value="${esc(normalizeSupplierId(supplier.id))}"><input type="hidden" id="sdId" value="${esc(z?.id||'')}"><label class="field"><span>نوع الخصم</span><select id="sdDirection"><option value="forShowroom" ${direction==='forShowroom'?'selected':''}>خصم للمعرض من التاجر — يزيد مستحقات المعرض</option><option value="toTrader" ${direction==='toTrader'?'selected':''}>خصم من المعرض للتاجر — يقلل مستحقات المعرض</option></select></label>${field('sdAmount','قيمة الخصم',String(z?.amount||''),'number','المبلغ')}${field('sdDate','',z?.date||today(),'date','تاريخ الخصم')}${field('sdNote','ملاحظة',z?.notes||'','textarea','ملاحظة') }<div class="tile small">الخصم حركة حساب فقط؛ لا يُسجل إيرادًا أو مصروفًا ولا يؤثر في رصيد الخزنة.</div>${btn(z?'حفظ تعديل الخصم':'حفظ الخصم','saveSupplierDiscount()','full')}`)
}
function saveSupplierDiscount(){
  let sid=V('sdSupplierId'),id=V('sdId'),supplier=findSupplierById(sid),amount=N(V('sdAmount')),date=V('sdDate'),direction=V('sdDirection')==='toTrader'?'toTrader':'forShowroom',notes=V('sdNote').trim();
  if(!supplier)return toast('تعذر تحديد التاجر',true);
  if(amount<=0||!date)return toast('أدخل قيمة خصم وتاريخًا صحيحين',true);
  db.supplierDiscounts=db.supplierDiscounts||[];
  let old=id?db.supplierDiscounts.find(z=>String(z.id)===String(id)):null;
  if(id&&!old)return toast('الخصم غير موجود',true);
  let snapshot=old?{...old}:null,record={id:old?old.id:uid(),supplier:normalizeSupplierId(supplier.id),supplierKey:normalizeSupplierId(supplier.id),supplierId:normalizeSupplierId(supplier.id),direction,amount,date,notes,created:old?.created||new Date().toISOString()};
  if(old)Object.assign(old,record);else db.supplierDiscounts.unshift(record);
  if(!save()){
    if(old)Object.assign(old,snapshot);else db.supplierDiscounts=db.supplierDiscounts.filter(z=>String(z.id)!==String(record.id));
    return
  }
  log(old?'تعديل خصم تاجر':'إضافة خصم تاجر',(direction==='forShowroom'?'خصم للمعرض من التاجر — ':'خصم من المعرض للتاجر — ')+supplier.name,amount,'حسابات التجار');
  closeAll();
  supplierDetail(supplier.id);
  toast(old?'تم تعديل الخصم وإعادة احتساب الرصيد':'تم تسجيل الخصم وإعادة احتساب الرصيد دون حركة خزنة')
}
function deleteSupplierDiscount(id){
  let z=(db.supplierDiscounts||[]).find(v=>String(v.id)===String(id));
  if(!z)return toast('الخصم غير موجود',true);
  let safe=String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف الخصم من حساب التاجر؟ لن تتغير الخزنة.',"confirmDeleteSupplierDiscount('"+safe+"')")
}
function confirmDeleteSupplierDiscount(id){
  let i=(db.supplierDiscounts||[]).findIndex(z=>String(z.id)===String(id));
  if(i<0)return toast('الخصم غير موجود',true);
  let z=db.supplierDiscounts[i],supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId);
  db.supplierDiscounts.splice(i,1);
  if(!save()){db.supplierDiscounts.splice(i,0,z);return}
  closeAll();
  if(supplier)supplierDetail(supplier.id);else go('suppliers');
  toast('تم حذف الخصم وإعادة احتساب حساب التاجر')
}
function traderStatementRows(id){
  let key=normalizeSupplierId(id),supplier=findSupplierById(id);
  if(!supplier)return[];
  let purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,key)),sales=traderSalesFor(key),legacy=traderLegacySalesFor(key),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),key)),discounts=traderDiscountsFor(key);
  return [...(N(supplier.opening)>0?[{date:supplier.openingDate||'',type:'رصيد افتتاحي دائن للتاجر',detail:'الرصيد الافتتاحي',amount:N(supplier.opening),delta:-N(supplier.opening),kind:'opening'}]:[]),...purchases.map(z=>({date:z.date,type:'شراء — '+(z.productName||''),detail:`${fmt(z.qty)} × ${fmt(z.cost)} — فاتورة ${z.invoice||'—'}${N(z.paid)>0?' — طريقة الدفع: '+(z.paidMethod||'نقدي'):''}`,amount:N(z.total),cash:N(z.paid||0),delta:r(-N(z.total)+N(z.paid)),purchaseId:z.id,kind:'purchase'})),...sales.map(z=>({date:z.date,type:'بيع — '+(z.productName||''),detail:`${fmt(z.qty)} × ${fmt(z.price)} — فاتورة ${z.invoice||'—'}${N(z.received)>0?' — طريقة الدفع: '+(z.receivedMethod||'نقدي'):''}`,amount:N(z.total),cash:N(z.received||0),delta:r(N(z.total)-N(z.received)),saleId:z.id,kind:'sale'})),...legacy.map(z=>({date:z.date,type:'بيع تاريخي — '+(z.product||''),detail:z.notes||'رصيد بيع محفوظ من السجل السابق',amount:N(z.amount),delta:N(z.amount),legacyId:z.id,kind:'legacySale'})),...payments.map(z=>{
    let from=traderPaymentDirection(z)==='fromTrader';
    return{date:z.date,type:from?'تحصيل من التاجر':'دفع للتاجر',detail:(z.method||'نقدي')+(z.notes?' — '+z.notes:''),amount:N(z.amount),delta:from?-N(z.amount):N(z.amount),paymentId:z.id,kind:from?'payIn':'payOut'}
  }),...discounts.map(z=>{
    let to=traderDiscountDirection(z)==='toTrader';
    return{date:z.date,type:to?'خصم من المعرض للتاجر':'خصم للمعرض من التاجر',detail:z.notes||'خصم حسابي دون حركة خزنة',amount:N(z.amount),delta:to?-N(z.amount):N(z.amount),discountId:z.id,kind:to?'discountToTrader':'discountForShowroom'}
  })]
}
function traderStatementPreview(id,fromDate='',toDate='',keepFilter=false){
  let supplier=findSupplierById(id);
  if(!supplier)return toast('التاجر غير موجود',true);
  if(!keepFilter){previewPeriodFrom=fromDate||'';previewPeriodTo=toDate||''}
  let f=keepFilter?previewPeriodFrom:(fromDate||''),t=keepFilter?previewPeriodTo:(toDate||''),hasRange=!!(f||t),allRows=traderStatementRows(id).sort((a,b)=>String(a.date).localeCompare(String(b.date))),opening=f?r(sum(allRows.filter(z=>String(z.date)<f).map(z=>N(z.delta)))):0,rows=allRows.filter(z=>(!f||String(z.date)>=f)&&(!t||String(z.date)<=t)),balance=opening;
  let body=rows.map((z,i)=>{
    balance=r(balance+N(z.delta));
    let effect=`<span dir="ltr" style="display:inline-block;white-space:nowrap;font-weight:700;color:${z.delta>0?'#087f5b':z.delta<0?'#b42318':'#333'}">${z.delta>0?'+':z.delta<0?'−':''}${fmt(Math.abs(z.delta))}</span>`,run=`<b dir="ltr" style="display:inline-block;white-space:nowrap;color:${balance>0?'#087f5b':balance<0?'#b42318':'#333'}">${balance>0?'+':balance<0?'−':''}${fmt(Math.abs(balance))}</b>`,cash=z.cash?`<span dir="ltr" style="display:inline-block;white-space:nowrap">${fmt(z.cash)}</span>`:'—';
    return `<tr><td class="num-ltr" style="text-align:center">${i+1}</td><td class="num-ltr" style="white-space:nowrap;text-align:center">${dateStr(z.date)}</td><td style="white-space:normal;text-align:right">${esc(z.type)}</td><td style="min-width:155px;white-space:normal">${esc(z.detail||'—')}</td><td style="text-align:center">${effect}</td><td style="text-align:center">${cash}</td><td style="text-align:center">${run}</td></tr>`
  }).join('');
  let inRange=z=>(!f||String(z.date)>=f)&&(!t||String(z.date)<=t),purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,id)&&inRange(z)),sales=traderSalesFor(id).filter(inRange),legacy=traderLegacySalesFor(id).filter(inRange),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),id)&&inRange(z)),discounts=traderDiscountsFor(id).filter(inRange),bal=hasRange?balance:supplierBalance(id),balClr=bal>0?'#087f5b':bal<0?'#b42318':'#475569',discountFor=sum(discounts.filter(z=>traderDiscountDirection(z)==='forShowroom').map(z=>z.amount)),discountTo=sum(discounts.filter(z=>traderDiscountDirection(z)==='toTrader').map(z=>z.amount)),paid=sum(purchases.map(z=>N(z.paid)))+sum(payments.filter(z=>traderPaymentDirection(z)==='toTrader').map(z=>N(z.amount))),received=sum(sales.map(z=>N(z.received)))+sum(payments.filter(z=>traderPaymentDirection(z)==='fromTrader').map(z=>N(z.amount))),rangeNote=hasRange?`<div class="small mut" style="text-align:center;margin:-6px 0 8px">الفترة: <span class="num-ltr">${f?dateStr(f):'البداية'}</span> إلى <span class="num-ltr">${t?dateStr(t):'الآن'}</span> • رصيد افتتاحي: <b dir="ltr">${opening>0?'+':opening<0?'−':''}${fmt(Math.abs(opening))} ${esc(S().currency)}</b></div>`:'';
  let html=docTop('كشف حساب التاجر','—',today())+rangeNote+`<div class="tile trader-report-grid2"><div><b>التاجر:</b> ${esc(supplier.name)}</div><div><b>الهاتف:</b> <span dir="ltr" style="display:inline-block">${esc(supplier.phone||'—')}</span></div><div><b>إجمالي المشتريات:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(sum(purchases.map(z=>z.total)))}</span></div><div><b>إجمالي المبيعات:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(sum(sales.map(z=>z.total))+sum(legacy.map(z=>z.amount)))}</span></div><div><b>المدفوع للتاجر:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(paid)}</span></div><div><b>المقبوض من التاجر:</b> <span style="unicode-bidi:isolate;display:inline-block">${m(received)}</span></div><div><b>خصم مكتسب (لنا):</b> <b style="color:#926F1A;unicode-bidi:isolate">${m(discountFor)}</b></div><div><b>خصم مسموح (للتاجر):</b> <b style="color:#b45309;unicode-bidi:isolate">${m(discountTo)}</b></div></div><div class="small mut" style="margin:6px 0 4px">جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</div><table style="table-layout:fixed;width:100%"><colgroup><col style="width:5%"><col style="width:12%"><col style="width:21%"><col style="width:26%"><col style="width:12%"><col style="width:12%"><col style="width:12%"></colgroup><thead><tr><th style="text-align:center">م</th><th style="text-align:center">التاريخ</th><th style="text-align:right">نوع الحركة</th><th style="text-align:right">البيان</th><th style="text-align:center">أثر الحركة</th><th style="text-align:center">دفع / تحصيل</th><th style="text-align:center">الرصيد</th></tr></thead><tbody>${body||'<tr><td colspan="7">لا توجد حركات مسجلة في هذه الفترة</td></tr>'}</tbody></table><div class="report-final-box" style="border-top:4px solid ${balClr}"><div>صافي الحساب النهائي</div><h2 style="color:${balClr};margin:4px 0"><span dir="ltr" style="display:inline-block">${bal<0?'−':bal>0?'+':''}${fmt(Math.abs(bal))}</span> ${esc(S().currency)}</h2><b>${traderBalanceLabel(bal)}</b><div class="small mut" style="margin-top:4px">عدد الحركات: <b class="num-ltr">${rows.length}</b></div></div>`;
  preview={title:'كشف حساب التاجر — '+supplier.name,returnView:'detail',phone:supplier.phone||'',html,landscape:true,kind:'traderStatement',entityId:id};
  traderShowPreview()
}
function supplierPaymentReceipt(paymentId){
  let p=(db.supplierPayments||[]).find(z=>String(z.id)===String(paymentId));
  if(!p)return toast('الدفعة غير موجودة',true);
  let supplier=findSupplierById(supplierPaymentSupplierId(p));
  if(!supplier)return toast('التاجر المرتبط بالدفعة غير موجود',true);
  let from=traderPaymentDirection(p)==='fromTrader',title=from?'إشعار تحصيل من التاجر':'إشعار دفع للتاجر',bal=supplierBalance(supplier.id),remaining=bal>0?'مستحق لنا من التاجر':bal<0?'مستحق للتاجر علينا':'الحساب متوازن',note=p.notes||'—',method=p.method||'نقدي',html=docTop(title,'—',p.date||today())+`<div style="text-align:center;padding:16px;border-radius:10px;background:${from?'#eaf8f0':'#fff4e8'};border:1px solid ${from?'#91cdaa':'#edc18c'}"><div>${from?'مبلغ تم تحصيله من التاجر':'مبلغ تم دفعه للتاجر'}</div><h1 style="color:${from?'#087f5b':'#b45309'}">${m(p.amount)}</h1>${S().words?`<div>${esc(numberWords(N(p.amount)))}</div>`:''}</div><table style="width:100%;table-layout:fixed;border-collapse:collapse;direction:rtl"><colgroup><col style="width:38%"><col style="width:62%"></colgroup><tbody>${[['اسم التاجر',supplier.name],['الهاتف',supplier.phone||'—'],['نوع الحركة',from?'التاجر دفع للمعرض — إضافة للخزنة':'المعرض دفع للتاجر — خصم من الخزنة'],['المبلغ',m(p.amount)],['التاريخ',dateStr(p.date)],['طريقة الدفع',method],['ملاحظة',note],['المتبقي الكلي في الحساب',`${bal<0?'−':bal>0?'+':''}${fmt(Math.abs(bal))} ${S().currency}`],['حالة الرصيد',remaining]].map(([k,v])=>`<tr><th style="width:38%;background:#e8eef6!important;color:#26384c!important;text-align:right;vertical-align:middle;font-weight:800;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(k)}</th><td style="width:62%;background:#fff!important;color:#111!important;text-align:right;vertical-align:middle;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(v)}</td></tr>`).join('')}</tbody></table><br><div class="grid2"><b>المستلم / الدافع: ........................</b><b>التوقيع والختم: ........................</b></div>`;
  preview={title,returnView:'detail',phone:supplier.phone||'',html,landscape:false,kind:'supplierPaymentReceipt'};
  traderShowPreview()
}
/* Old return records are retained as historical sales credits; no new return transactions are created. */
function supplierReturnForm(id,returnId){
  let x=findSupplierById(id);
  if(!x)return toast('التاجر غير موجود',true);
  let z=returnId?(db.supplierReturns||[]).find(v=>String(v.id)===String(returnId)):null;
  if(returnId&&!z)return toast('الحركة التاريخية غير موجودة',true);
  openSheet(z?'تعديل حركة بيع تاريخية':'إضافة رصيد بيع تاريخي',`<input type="hidden" id="srSupplier" value="${esc(normalizeSupplierId(x.id))}"><input type="hidden" id="srId" value="${esc(z?.id||'')}">${field('srProduct','البيان / المنتج',z?.product||'','text','البيان')}${field('srAmount','قيمة البيع',String(z?.amount||''),'number','المبلغ')}${field('srDate','',z?.date||today(),'date','التاريخ')}${field('srNote','ملحوظة',z?.notes||'','textarea','ملحوظة')}${btn(z?'حفظ التعديل':'حفظ الحركة التاريخية','saveSupplierReturn()','full')}`)
}
function saveSupplierReturn(){
  let id=V('srSupplier'),rid=V('srId'),supplier=findSupplierById(id),product=V('srProduct').trim(),amount=N(V('srAmount')),date=V('srDate'),notes=V('srNote').trim();
  if(!supplier)return toast('تعذر تحديد التاجر',true);
  if(!product||amount<=0||!date)return toast('أدخل البيان والمبلغ والتاريخ بشكل صحيح',true);
  db.supplierReturns=db.supplierReturns||[];
  let old=rid?db.supplierReturns.find(z=>String(z.id)===String(rid)):null;
  if(rid&&!old)return toast('الحركة التاريخية غير موجودة',true);
  let snapshot=old?{...old}:null,record={id:old?old.id:uid(),supplier:normalizeSupplierId(supplier.id),supplierKey:normalizeSupplierId(supplier.id),supplierId:normalizeSupplierId(supplier.id),product,amount,date,notes,created:old?.created||new Date().toISOString()};
  if(old)Object.assign(old,record);else db.supplierReturns.unshift(record);
  if(!save()){if(old)Object.assign(old,snapshot);else db.supplierReturns=db.supplierReturns.filter(z=>z.id!==record.id);return}
  log(old?'تعديل بيع تاريخي':'إضافة بيع تاريخي',supplier.name+' — '+product,amount,'حسابات التجار');
  closeAll();
  supplierDetail(supplier.id);
  toast(old?'تم تعديل الحركة التاريخية':'تم حفظ الحركة التاريخية')
}
function traderMovementReceipt(kind,id){
  let rec=null,supplier=null,title='',date=today(),amount=0,paid=0,remaining=0,notes='—',product='—',qty=null,unit=null,invoice='—',direction='',effect=0,color='#047857',kindText='',cashLabel='',extra=[];
  if(kind==='purchase'){
    rec=(db.purchases||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('عملية الشراء غير موجودة',true);
    supplier=findSupplierById(rec.supplier);
    if(!supplier)return toast('التاجر المرتبط بالشراء غير موجود',true);
    title='سند شراء من تاجر';
    date=rec.date||today();
    amount=N(rec.total);
    paid=N(rec.paid);
    remaining=r(amount-paid);
    notes=rec.notes||'—';
    product=rec.productName||get('products',rec.product)?.name||'—';
    qty=N(rec.qty);
    unit=N(rec.cost);
    invoice=rec.invoice||'—';
    effect=r(-amount+paid);
    color='#047857';
    kindText='شراء بضاعة من التاجر';
    cashLabel='المبلغ المدفوع للتاجر';
    extra=[['سعر الوحدة',m(unit)],['المبلغ المتبقي على المعرض في هذه العملية',m(remaining)]];
  }else if(kind==='sale'){
    rec=(db.supplierSales||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('عملية البيع غير موجودة',true);
    supplier=findSupplierById(rec.supplier||rec.supplierKey||rec.supplierId);
    if(!supplier)return toast('التاجر المرتبط بالبيع غير موجود',true);
    title='سند بيع إلى تاجر';
    date=rec.date||today();
    amount=N(rec.total);
    paid=N(rec.received);
    remaining=r(amount-paid);
    notes=rec.notes||'—';
    product=rec.productName||get('products',rec.product)?.name||'—';
    qty=N(rec.qty);
    unit=N(rec.price);
    invoice=rec.invoice||'—';
    effect=r(amount-paid);
    color='#087f5b';
    kindText='بيع بضاعة إلى التاجر';
    cashLabel='المبلغ المقبوض من التاجر';
    extra=[['سعر الوحدة',m(unit)],['المبلغ المتبقي على التاجر في هذه العملية',m(remaining)]];
  }else if(kind==='legacy'){
    rec=(db.supplierReturns||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('الحركة التاريخية غير موجودة',true);
    supplier=findSupplierById(rec.supplier||rec.supplierKey||rec.supplierId);
    if(!supplier)return toast('التاجر المرتبط بالحركة غير موجود',true);
    title='سند بيع تاريخي محفوظ';
    date=rec.date||today();
    amount=N(rec.amount);
    notes=rec.notes||'—';
    product=rec.product||'—';
    effect=amount;
    color='#168b65';
    kindText='بيع تاريخي محفوظ من السجل السابق';
    extra=[['ملاحظة السجل', 'حركة تاريخية محفوظة؛ لا ينتج عنها تعديل مخزون عند إرسال السند']];
  }else if(kind==='discount'){
    rec=(db.supplierDiscounts||[]).find(z=>String(z.id)===String(id));
    if(!rec)return toast('الخصم غير موجود',true);
    supplier=findSupplierById(rec.supplier||rec.supplierKey||rec.supplierId);
    if(!supplier)return toast('التاجر المرتبط بالخصم غير موجود',true);
    date=rec.date||today();
    amount=N(rec.amount);
    notes=rec.notes||'—';
    direction=traderDiscountDirection(rec);
    title=direction==='toTrader'?'سند خصم من المعرض للتاجر':'سند خصم للمعرض من التاجر';
    kindText=direction==='toTrader'?'خصم من المعرض للتاجر':'خصم للمعرض من التاجر';
    effect=direction==='toTrader'?-amount:amount;
    color=direction==='toTrader'?'#c2415d':'#926F1A';
    extra=[['أثر الخصم على الحساب',direction==='toTrader'?'يقلل مستحقات المعرض ويزيد المستحق للتاجر':'يزيد مستحقات المعرض على التاجر'],['تأثير الخزنة','لا يوجد — الخصم قيد حسابي فقط']];
  }else{return toast('نوع الحركة غير مدعوم للإرسال',true)}
  let bal=supplierBalance(supplier.id),effectText=effect>0?'يزيد مستحقات المعرض على التاجر':effect<0?'يزيد مستحقات التاجر على المعرض':'لا يغير الرصيد',detailRows=[['اسم التاجر',supplier.name],['هاتف التاجر',supplier.phone||'—'],['نوع الحركة',kindText],['الصنف',product],...(qty!==null?[['الكمية',fmt(qty)],['رقم الفاتورة',invoice]]:[]),['قيمة الحركة',m(amount)],...(kind==='purchase'||kind==='sale'?[[cashLabel,m(paid)]]:[]),['التاريخ',dateStr(date)],['ملاحظات',notes],...extra,['أثر الحركة على الحساب',(effect>0?'+':effect<0?'−':'')+m(Math.abs(effect))+' — '+effectText],['صافي حساب التاجر الحالي',(bal<0?'−':bal>0?'+':'')+m(Math.abs(bal))],['حالة الحساب',traderBalanceLabel(bal)]];
  let table=`<table style="width:100%;table-layout:fixed;border-collapse:collapse;direction:rtl"><colgroup><col style="width:38%"><col style="width:62%"></colgroup><tbody>${detailRows.map(([k,v])=>`<tr><th style="width:38%;background:#e8eef6!important;color:#26384c!important;text-align:right;vertical-align:middle;font-weight:800;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(k)}</th><td style="width:62%;background:#fff!important;color:#111!important;text-align:right;vertical-align:middle;border:1px solid #bac7d6;padding:9px;white-space:normal;overflow-wrap:anywhere">${esc(v)}</td></tr>`).join('')}</tbody></table>`;
  let html=docTop(title,'—',date)+`<div style="text-align:center;padding:16px;margin:12px 0;border-radius:12px;background:${color}12;border:1.5px solid ${color}66;color:#172033"><div style="font-weight:800">${esc(kindText)}</div><h1 style="margin:6px 0;color:${color};font-size:27px">${m(amount)}</h1><div style="font-weight:700">${esc(supplier.name)}</div></div>${table}<div style="margin-top:14px;padding:12px;border-radius:10px;background:#f1f4f8;border:1px solid #d3dce7;text-align:center"><div style="font-size:12px;color:#40536a">صافي الحساب الحالي بعد هذه الحركة وجميع الحركات المسجلة</div><h2 style="margin:5px 0;color:${bal>0?'#087f5b':bal<0?'#b42318':'#334155'}">${bal<0?'−':bal>0?'+':''}${m(Math.abs(bal))}</h2><b style="color:${bal>0?'#087f5b':bal<0?'#b42318':'#334155'}">${esc(traderBalanceLabel(bal))}</b></div>`;
  preview={title:title+' — '+supplier.name,returnView:'detail',phone:supplier.phone||'',html,landscape:false,kind:'traderMovementReceipt'};
  traderShowPreview()
}

function deleteSupplierReturn(id){
  let z=(db.supplierReturns||[]).find(v=>String(v.id)===String(id));
  if(!z)return toast('الحركة التاريخية غير موجودة',true);
  let safe=String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف حركة البيع التاريخية من حساب التاجر؟',"confirmDeleteSupplierReturn('"+safe+"')")
}
function confirmDeleteSupplierReturn(id){
  let i=(db.supplierReturns||[]).findIndex(z=>String(z.id)===String(id));
  if(i<0)return toast('الحركة التاريخية غير موجودة',true);
  let z=db.supplierReturns[i],supplier=findSupplierById(z.supplier||z.supplierKey||z.supplierId);
  db.supplierReturns.splice(i,1);
  if(!save()){db.supplierReturns.splice(i,0,z);return}
  closeAll();
  if(supplier)supplierDetail(supplier.id);else go('suppliers');
  toast('تم حذف الحركة التاريخية وإعادة احتساب الرصيد')
}
// الوحدات ذات الأرقام التعريفية لكل صنف — إضافة مستقلة لا تغيّر السجلات القديمة
let productUnitFilter='';
let productUnitViewMemory=null;
function rememberProductUnitsView(){if(view==='units')productUnitViewMemory={query,productUnitFilter,scrollY:window.scrollY||0}}

function rerenderUnitsKeepingPosition(){let y=window.scrollY||0;closeAll();render();requestAnimationFrame(()=>window.scrollTo(0,y))}
function openUnits(productId=''){productUnitFilter=productId||'';productUnitViewMemory=null;go('units')}
function unitSaleDiscounts(u){return Array.isArray(u?.saleDiscounts)?u.saleDiscounts:[]}
function unitSaleDiscountTotal(u){return r(sum(unitSaleDiscounts(u).map(x=>N(x.amount||0))))}
function unitSaleRemaining(u){return Math.max(0,r(N(u?.salePrice||0)-N(u?.salePaid||0)-unitSaleDiscountTotal(u)))}
function unitSaleOverpayment(u){return Math.max(0,r(N(u?.salePaid||0)-N(u?.salePrice||0)))}
function migrateLegacyUnitPaperData(){
  let changed=false;
  if(!Array.isArray(db.traderInvoices)||!Array.isArray(db.productUnits))return;
  let before=structuredClone(db.productUnits);
  for(let v of db.traderInvoices){
    let u=db.productUnits.find(x=>String(x.id)===String(v.unitId||''));
    if(!u)continue;
    if(v.receivedDate&&!u.paperReceivedDate){u.paperReceivedDate=v.receivedDate;u.paperReceivedFrom=v.traderName||u.supplierName||'';changed=true}
    if(v.deliveredDate&&!u.paperDeliveredDate){u.paperDeliveredDate=v.deliveredDate;u.paperDeliveredTo=v.buyerName||u.soldTo||'';changed=true}
    if(v.invoiceNumber&&!u.paperInvoiceNumber){u.paperInvoiceNumber=v.invoiceNumber;changed=true}
  }
  if(changed&&!save()){db.productUnits=before;toast('تعذر ترحيل بعض تواريخ الورق القديمة؛ السجلات القديمة ما زالت محفوظة',true)}
}

function refreshProductUnits(){
  let rows=unitFilteredRows(),available=rows.filter(u=>u.status!=='sold').length,sold=rows.length-available,stats=document.getElementById('unitStats'),cards=document.getElementById('unitCards');
  if(stats)stats.innerHTML=`${stat('إجمالي الوحدات',rows.length)}${stat('متاحة / مباعة',available+' / '+sold,'blue')}`;
  if(cards)cards.innerHTML=productUnitCards(rows)
}







function restoreUnitSnapshot(u,snapshot){for(let k of Object.keys(u))if(!Object.prototype.hasOwnProperty.call(snapshot,k))delete u[k];Object.assign(u,snapshot)}
function unitSalePayments(u){
  let payments=Array.isArray(u?.salePayments)?u.salePayments:[];
  if(!payments.length&&N(u?.salePaid||0)>0)return [{id:'legacy-initial',amount:N(u.salePaid||0),date:u.soldDate||'',note:'المبلغ المسدد عند تسجيل البيع'}];
  return payments
}
function unitSalePaymentForm(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u||u.status!=='sold')return;
  let rem=unitSaleRemaining(u);
  if(rem<=0)return toast('تم سداد كامل المبلغ بالفعل',true);
  openSheet('تسجيل سداد من المبلغ المتبقي',`<div class="tile small"><b>${esc(u.soldTo||'—')}</b><div>المتبقي الحالي: <b class="red">${fmt(rem)}</b></div></div>${field('uspDate','تاريخ السداد',today(),'date','تاريخ السداد')}${field('uspAmount','المبلغ المسدد','','number','اكتب قيمة الدفعة') }<div class="tile small">سيتم تحديث إجمالي المدفوع والمتبقي، وإضافة الدفعة إلى الخزنة وسجل المشتري.</div>${btn('حفظ الدفعة',`saveUnitSalePayment('${id}')`,'full')}`)
}
function saveUnitSalePayment(id){
  let u=(db.productUnits||[]).find(x=>x.id===id),date=V('uspDate')||today(),amountRaw=V('uspAmount'),amount=N(amountRaw);
  if(!u||u.status!=='sold')return toast('تعذر العثور على عملية البيع',true);
  let oldPaid=N(u.salePaid||0),remaining=unitSaleRemaining(u);
  if(amountRaw===''||!date||amount<=0||amount>remaining)return toast('أدخل مبلغًا صحيحًا لا يتجاوز المبلغ المتبقي',true);
  let old=structuredClone(u),payments=Array.isArray(u.salePayments)?u.salePayments.slice():[];
  if(!payments.length&&oldPaid>0)payments.push({id:uid(),amount:oldPaid,date:u.soldDate||'',note:'المبلغ المسدد عند تسجيل البيع'});
  let payment={id:uid(),amount,date,note:'دفعة سداد'};
  payments.push(payment);
  u.salePayments=payments;
  u.salePaid=r(oldPaid+amount);
  u.saleRemaining=r(Math.max(0,N(u.salePrice||0)-u.salePaid));
  syncIncomeMove('unitSalePayment',payment.id,{title:'دفعة مشتري وحدة — '+(u.soldTo||'')+' — '+u.chassisNumber,amount,date,notes:'دفعة سداد'});
  if(!save()){
    restoreUnitSnapshot(u,old);
    removeIncomeMove('unitSalePayment',payment.id);
    return toast('تعذر حفظ الدفعة؛ لم يتم اعتمادها',true)
  }
  log('سداد من باقي بيع وحدة',(u.soldTo||'')+' — '+(u.chassisNumber||''),amount,'الوحدات');
  closeAll();
  unitBuyerDetails(id);
  toast('تم تسجيل الدفعة وتحديث المبلغ المتبقي وإضافة التحصيل إلى الخزنة')
}
function unitSalePaymentEditForm(unitId,paymentId){
  let u=(db.productUnits||[]).find(x=>x.id===unitId),p=unitSalePayments(u).find(x=>String(x.id)===String(paymentId));
  if(!u||!p)return toast('الدفعة غير موجودة',true);
  openSheet('تعديل دفعة المشتري',`${field('uepAmount','مبلغ الدفعة',p.amount,'number','المبلغ')}${field('uepDate','تاريخ الدفعة',p.date||today(),'date','التاريخ')}${field('uepNote','ملاحظات',p.note||'','text','ملاحظات')}${btn('حفظ التعديل',`updateUnitSalePayment('${unitId}','${paymentId}')`,'full')}`)
}
function updateUnitSalePayment(unitId,paymentId){
  let u=(db.productUnits||[]).find(x=>x.id===unitId),p=unitSalePayments(u).find(x=>String(x.id)===String(paymentId));
  if(!u||!p)return toast('الدفعة غير موجودة',true);
  let amountRaw=V('uepAmount'),amount=N(amountRaw),date=V('uepDate')||today(),note=V('uepNote').trim(),old=structuredClone(u),oldCash=(db.cashMoves||[]).slice(),delta=amount-N(p.amount||0);
  if(amountRaw===''||amount<=0||(p.kind!=='initial'&&delta>unitSaleRemaining(u)+0.001))return toast('أدخل مبلغاً صحيحاً ولا تجعل المدفوع أكبر من سعر البيع',true);
  let real=(u.salePayments||[]).find(x=>String(x.id)===String(paymentId));
  if(!real)return toast('هذه الدفعة القديمة لا يمكن تعديلها مباشرة',true);
  Object.assign(real,{amount,date,note});
  u.salePaid=r(Math.max(0,N(u.salePaid||0)+delta));
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(p.kind==='initial')syncIncomeMove('unitSaleInitial',u.id,{title:'تحصيل بيع وحدة — '+u.soldTo+' — '+u.chassisNumber,amount,date,notes:note||'الدفعة الأولى عند البيع'});else syncIncomeMove('unitSalePayment',paymentId,{title:'دفعة مشتري وحدة — '+u.soldTo+' — '+u.chassisNumber,amount,date,notes:note});
  if(!save()){restoreUnitSnapshot(u,old);db.cashMoves=oldCash;return toast('تعذر حفظ التعديل',true)}
  log('تعديل دفعة مشتري وحدة',u.soldTo+' — '+u.chassisNumber,delta,'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم تعديل الدفعة وتحديث الخزنة وحساب المشتري')
}
function deleteUnitSalePayment(unitId,paymentId){
  let u=(db.productUnits||[]).find(x=>x.id===unitId),p=unitSalePayments(u).find(x=>String(x.id)===String(paymentId));
  if(!u||!p)return toast('الدفعة غير موجودة',true);
  if(p.id==='legacy-initial')return toast('هذه الدفعة القديمة لا يمكن حذفها منفردة؛ عدّل بيانات البيع أولاً',true);
  let old=structuredClone(u),oldCash=(db.cashMoves||[]).slice();
  u.salePayments=(u.salePayments||[]).filter(x=>String(x.id)!==String(paymentId));
  u.salePaid=r(Math.max(0,N(u.salePaid||0)-N(p.amount||0)));
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(p.kind==='initial')removeIncomeMove('unitSaleInitial',u.id);else removeIncomeMove('unitSalePayment',paymentId);
  if(!save()){restoreUnitSnapshot(u,old);db.cashMoves=oldCash;return toast('تعذر حذف الدفعة',true)}
  log('حذف دفعة مشتري وحدة',u.soldTo+' — '+u.chassisNumber,-N(p.amount||0),'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم حذف الدفعة وتحديث الخزنة وحساب المشتري')
}
function unitSaleDiscountForm(unitId){
  let u=unitById(unitId);
  if(!u||u.status!=='sold')return toast('لا توجد عملية بيع مسجلة لهذه الوحدة',true);
  if(['creditSale','contract','supplierSale'].includes(u.saleSourceType))return toast('هذه الوحدة مرتبطة ببيع أو عقد في سجل آخر؛ سجّل الخصم من العملية الأصلية حتى يتحدث حساب العميل أو التاجر بشكل صحيح',true);
  let rem=unitSaleRemaining(u);
  if(rem<=0)return toast('لا يوجد مبلغ متبقٍ لإضافة خصم عليه',true);
  openSheet('إضافة خصم للمشتري',`<div class="tile small"><b>${esc(u.soldTo||'—')}</b><div>المتبقي قبل الخصم: <b class="red">${fmt(rem)}</b></div><div class="mut">الخصم يخفض مديونية المشتري فقط ولا يُسجل أي حركة في الخزنة.</div></div>${field('usdAmount','قيمة الخصم','','number','قيمة الخصم')}${field('usdDate','تاريخ الخصم',today(),'date','التاريخ')}${field('usdNote','سبب الخصم أو ملاحظات','','text','ملاحظات')}${btn('حفظ الخصم',`saveUnitSaleDiscount('${unitId}')`,'full')}`)
}
function saveUnitSaleDiscount(unitId){
  let u=unitById(unitId),raw=V('usdAmount'),amount=N(raw),date=V('usdDate')||today(),note=V('usdNote').trim();
  if(!u||u.status!=='sold'||['creditSale','contract','supplierSale'].includes(u.saleSourceType))return toast('لا يمكن تسجيل الخصم من هذه الشاشة؛ راجع سجل البيع الأصلي',true);
  if(raw===''||amount<=0||amount>unitSaleRemaining(u)+0.001||!date)return toast('أدخل خصماً صحيحاً لا يتجاوز المبلغ المتبقي',true);
  let old=structuredClone(u),discount={id:uid(),amount:r(amount),date,note,kind:'discount',created:new Date().toISOString()};
  u.saleDiscounts=unitSaleDiscounts(u).concat(discount);
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(!save()){restoreUnitSnapshot(u,old);return toast('تعذر حفظ الخصم',true)}
  log('خصم لمشتري وحدة',u.soldTo+' — '+unitIdentity(u),-amount,'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم تسجيل الخصم وتخفيض المديونية دون التأثير على الخزنة')
}
function unitSaleDiscountEditForm(unitId,discountId){
  let u=unitById(unitId),d=unitSaleDiscounts(u).find(x=>String(x.id)===String(discountId));
  if(!u||!d)return toast('الخصم غير موجود',true);
  openSheet('تعديل خصم المشتري',`${field('usdeAmount','قيمة الخصم',d.amount,'number','قيمة الخصم')}${field('usdeDate','تاريخ الخصم',d.date||today(),'date','التاريخ')}${field('usdeNote','ملاحظات',d.note||'','text','ملاحظات')}${btn('حفظ التعديل',`updateUnitSaleDiscount('${unitId}','${discountId}')`,'full')}`)
}
function updateUnitSaleDiscount(unitId,discountId){
  let u=unitById(unitId),d=unitSaleDiscounts(u).find(x=>String(x.id)===String(discountId)),raw=V('usdeAmount'),amount=N(raw),date=V('usdeDate')||today(),note=V('usdeNote').trim();
  if(!u||!d)return toast('الخصم غير موجود',true);
  let max=unitSaleRemaining(u)+N(d.amount||0);
  if(raw===''||amount<=0||amount>max+0.001||!date)return toast('قيمة الخصم غير صحيحة أو تتجاوز المتبقي',true);
  let old=structuredClone(u),oldAmount=N(d.amount||0);
  Object.assign(d,{amount:r(amount),date,note});
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(!save()){restoreUnitSnapshot(u,old);return toast('تعذر تعديل الخصم',true)}
  log('تعديل خصم مشتري وحدة',u.soldTo+' — '+unitIdentity(u),r(amount-oldAmount),'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم تعديل الخصم دون أي حركة في الخزنة')
}
function deleteUnitSaleDiscount(unitId,discountId){
  let u=unitById(unitId),d=unitSaleDiscounts(u).find(x=>String(x.id)===String(discountId));
  if(!u||!d)return toast('الخصم غير موجود',true);
  let old=structuredClone(u);
  u.saleDiscounts=unitSaleDiscounts(u).filter(x=>String(x.id)!==String(discountId));
  u.saleRemaining=unitSaleRemaining(u);
  u.saleOverpayment=unitSaleOverpayment(u);
  if(!save()){restoreUnitSnapshot(u,old);return toast('تعذر حذف الخصم',true)}
  log('حذف خصم مشتري وحدة',u.soldTo+' — '+unitIdentity(u),-N(d.amount||0),'الوحدات');
  closeAll();
  unitBuyerDetails(unitId);
  toast('تم حذف الخصم وإعادة قيمته إلى مديونية المشتري دون تغيير الخزنة')
}
function callUnitBuyer(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u||!u.soldPhone)return toast('لا يوجد رقم هاتف مسجل للمشتري',true);
  dialNumber(u.soldPhone)
}
function cancelUnitPaperPrompt(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  if(stage==='received'){
    if(!u.paperReceivedDate)return toast('لا يوجد استلام ورق مسجل لإلغائه حالياً',true);
    if(u.paperDeliveredDate)return toast('ألغِ تسليم الورق أولاً حتى يظل ترتيب الحركتين صحيحاً',true);
    confirmBox('هل تريد إلغاء استلام الورق من المورد وإعادته إلى حالة لم يُستلم؟',`clearUnitPaper('${esc(id)}','received')`)
  }else if(stage==='delivered'){
    if(!u.paperDeliveredDate)return toast('لا يوجد تسليم ورق مسجل لإلغائه حالياً',true);
    confirmBox('هل تريد إلغاء تسليم الورق للزبون وإعادته إلى حالة لم يُسلّم؟',`clearUnitPaper('${esc(id)}','delivered')`)
  }
}
function selectUnitPaperStage(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  if(stage==='not_received'){
    if(u.paperDeliveredDate)return toast('ألغِ تسليم الورق أولاً لإعادته إلى لم يُستلم',true);
    if(u.paperReceivedDate)return confirmBox('هل تريد إعادة حالة الورق إلى لم يُستلم؟',`clearUnitPaper('${esc(id)}','received')`);
    return toast('الحالة الحالية هي بالفعل: لم يُستلم')
  }
  if(stage==='in_showroom'){if(!u.paperReceivedDate)return unitPaperReceiveForm(id);return setUnitPaperStage(id,'in_showroom')}
  if(stage==='processing'||stage==='ready'){
    if(!u.paperReceivedDate){
      let old=structuredClone(u);
      u.paperReceivedDate=today();
      u.paperReceivedFrom=u.paperReceivedFrom||u.supplierName||'المورد';
      u.paperStage=stage;
      u.paperUpdatedAt=new Date().toISOString();
      if(!save()){Object.assign(u,old);return toast('تعذر تحديث حالة الورق',true)}
      log('تحديث مرحلة ورق وحدة',`${unitIdentity(u)} ← ${PAPER_STAGES.find(s=>s.key===stage)?.label||stage}`,0,'الوحدات');
      rerenderUnitsKeepingPosition();
      unitPaperMenu(id);
      return toast(`تم تسجيل الاستلام وتحديث الحالة إلى: ${PAPER_STAGES.find(s=>s.key===stage)?.label||stage}`)
    }
    return setUnitPaperStage(id,stage)
  }
  if(stage==='delivered'){return unitPaperDeliverForm(id)}
}
function unitPaperMenu(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  let received=!!u.paperReceivedDate,delivered=!!u.paperDeliveredDate,curStage=unitPaperStage(u),curInfo=unitPaperStageInfo(u),curIdx=PAPER_STAGES.findIndex(s=>s.key===curStage);
  openSheet('ورق الوحدة — '+esc(u.productName||''),`<div class="v212-stepper">${PAPER_STAGES.map((s,idx)=>`<button type="button" class="v212-step-btn ${idx<=curIdx?'is-done':''} ${idx===curIdx?'is-cur':''}" onclick="selectUnitPaperStage('${esc(id)}','${s.key}')"><i>${idx+1}</i><small>${s.label}</small></button>`).join('')}</div><div class="tile small" style="display:grid;gap:10px;margin-top:8px"><div class="row between" style="align-items:center;gap:8px"><div class="grow"><b>استلام الورق من المورد:</b> <span class="${received?'green':'orange'}">${received?dateStr(u.paperReceivedDate):'لم يُستلم'}</span>${u.paperReceivedFrom?' • '+esc(u.paperReceivedFrom):''}${u.paperInvoiceNumber?' • رقم الورق: '+esc(u.paperInvoiceNumber):''}</div><button type="button" class="ic paper-x-btn ${received?'is-active':''}" title="إلغاء الاستلام" aria-label="إلغاء استلام الورق" onclick="cancelUnitPaperPrompt('${esc(id)}','received')">${I('close')}</button></div><div style="height:1px;background:var(--line)"></div><div><div class="row between" style="align-items:center;gap:8px;margin-bottom:8px"><b>الحالة الحالية:</b><span class="v212-badge v212-b-${curInfo.color}">${curInfo.label}</span></div><div class="paper-stage-grid">${PAPER_STAGES.map(s=>`<button type="button" class="paper-stage-chip ${s.key===curStage?'is-cur v212-b-'+s.color:''}" onclick="selectUnitPaperStage('${esc(id)}','${s.key}')">${s.label}</button>`).join('')}</div></div><div style="height:1px;background:var(--line)"></div><div class="row between" style="align-items:center;gap:8px"><div class="grow"><b>تسليم الورق للزبون:</b> <span class="${delivered?'green':'orange'}">${delivered?dateStr(u.paperDeliveredDate):'لم يُسلّم'}</span>${u.paperDeliveredTo?' • '+esc(u.paperDeliveredTo):''}</div><button type="button" class="ic paper-x-btn ${delivered?'is-active':''}" title="إلغاء التسليم" aria-label="إلغاء تسليم الورق" onclick="cancelUnitPaperPrompt('${esc(id)}','delivered')">${I('close')}</button></div></div><div class="grid2"><button type="button" class="chip good" onclick="unitPaperReceiveForm('${esc(id)}')">استلام ورق من مورد</button><button type="button" class="chip" onclick="unitPaperDeliverForm('${esc(id)}')">تسليم الورق للزبون</button></div>${curStage==='ready'&&u.soldPhone?`<div style="margin-top:8px">${btn('إبلاغ المشتري عبر واتساب أن الورق جاهز',`notifyBuyerPaperReady('${esc(id)}')`,'good full')}</div>`:''}<div class="small mut" style="margin-top:8px">اضغط على أي حالة بالأعلى لتغيير حالة الورق فوراً، أو استخدم علامة × لإلغاء الاستلام أو التسليم.</div>`)
}
function unitPaperReceiveForm(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  openSheet('استلام ورق من مورد',`${field('upPaperFrom','اسم المورد',u.paperReceivedFrom||u.supplierName||'','text','اسم المورد')}${field('upPaperReceivedDate','تاريخ استلام الورق',u.paperReceivedDate||today(),'date','تاريخ الاستلام')}${field('upPaperNo','رقم الفاتورة / الورق (اختياري)',u.paperInvoiceNumber||'','text','رقم الفاتورة')}${btn('حفظ استلام الورق',`saveUnitPaper('${esc(id)}','received')`,'full')}`)
}
function unitPaperDeliverForm(id){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  openSheet('تسليم الورق للزبون',`${!u.paperReceivedDate?`<div class="small orange" style="margin-bottom:8px">ملاحظة: سيتم تسجيل تاريخ الاستلام تلقائياً بنفس تاريخ التسليم إن لم يكن مسجلاً.</div>`:''}${field('upPaperTo','اسم الزبون المستلم',u.paperDeliveredTo||u.soldTo||'','text','اسم الزبون المستلم')}${field('upPaperDeliveredDate','تاريخ تسليم الورق',u.paperDeliveredDate||today(),'date','تاريخ التسليم')}${btn('حفظ تسليم الورق',`saveUnitPaper('${esc(id)}','delivered')`,'full')}`)
}
function saveUnitPaper(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  let old=structuredClone(u);
  if(stage==='received'){
    let date=V('upPaperReceivedDate'),from=V('upPaperFrom').trim(),number=V('upPaperNo').trim();
    if(!date||!from)return toast('أدخل اسم المورد وتاريخ الاستلام',true);
    if(u.paperDeliveredDate&&date>u.paperDeliveredDate)return toast('تاريخ الاستلام لا يمكن أن يكون بعد تاريخ التسليم',true);
    Object.assign(u,{paperReceivedDate:date,paperReceivedFrom:from,paperInvoiceNumber:number,paperStage:u.paperStage&&u.paperStage!=='not_received'?u.paperStage:'in_showroom'});
  }else if(stage==='delivered'){
    let date=V('upPaperDeliveredDate'),to=V('upPaperTo').trim();
    if(!date||!to)return toast('أدخل اسم الزبون وتاريخ التسليم بشكل صحيح',true);
    if(!u.paperReceivedDate){u.paperReceivedDate=date;u.paperReceivedFrom=u.paperReceivedFrom||u.supplierName||'المورد'}
    if(date<u.paperReceivedDate)return toast('تاريخ التسليم لا يمكن أن يكون قبل تاريخ الاستلام',true);
    Object.assign(u,{paperDeliveredDate:date,paperDeliveredTo:to,paperStage:'delivered'});
  }else return;
  u.paperUpdatedAt=new Date().toISOString();
  if(!save()){Object.assign(u,old);return}
  log(stage==='received'?'استلام ورق وحدة من المورد':'تسليم ورق وحدة للزبون',u.productName+' — '+u.chassisNumber,0,'الوحدات');
  rerenderUnitsKeepingPosition();
  closeAll();
  unitPaperMenu(id);
  toast(stage==='received'?'تم تسجيل استلام الورق وتحديث الحالة إلى في المعرض':'تم تسجيل تسليم الورق للزبون')
}
function clearUnitPaper(id,stage){
  let u=(db.productUnits||[]).find(x=>x.id===id);
  if(!u)return;
  let old=structuredClone(u),title='',detail='';
  if(stage==='received'){
    if(!u.paperReceivedDate){closeAll();unitPaperMenu(id);return toast('لا يوجد استلام مسجل لإلغائه',true)}
    if(u.paperDeliveredDate){closeAll();unitPaperMenu(id);return toast('ألغِ تسليم الورق أولاً، ثم يمكنك إلغاء الاستلام',true)}
    Object.assign(u,{paperReceivedDate:'',paperReceivedFrom:'',paperInvoiceNumber:'',paperStage:'not_received'});
    title='إلغاء استلام ورق وحدة';
    detail='إعادة حالة استلام الورق إلى لم يُستلم'
  }else if(stage==='delivered'){
    if(!u.paperDeliveredDate){closeAll();unitPaperMenu(id);return toast('لا يوجد تسليم مسجل لإلغائه',true)}
    Object.assign(u,{paperDeliveredDate:'',paperDeliveredTo:'',paperStage:u.paperReceivedDate?'in_showroom':'not_received'});
    title='إلغاء تسليم ورق وحدة';
    detail='إعادة حالة تسليم الورق إلى لم يُسلّم'
  }else return;
  u.paperUpdatedAt=new Date().toISOString();
  if(!save()){Object.assign(u,old);return toast('تعذر حفظ التغيير؛ لم يتم إلغاء الحركة',true)}
  log(title,(u.productName||'')+' — '+(u.chassisNumber||'')+' — '+detail,0,'الوحدات');
  rerenderUnitsKeepingPosition();
  closeAll();
  unitPaperMenu(id);
  toast(stage==='received'?'تم إلغاء الاستلام وإعادة الحالة إلى لم يُستلم':'تم إلغاء التسليم وإعادة الحالة إلى لم يُسلّم')
}


function normalizeMerchantWhatsAppPhone(raw){
  let digits=toLatinDigits(raw).replace(/\D/g,'');
  if(digits.startsWith('0020'))digits=digits.slice(2);else if(digits.startsWith('00'))digits=digits.slice(2);
  if(digits.startsWith('01'))digits='20'+digits.slice(1);
  return /^201[0125]\d{8}$/.test(digits)?digits:''
}
function merchantBalanceWhatsAppStatus(balance){return balance>0?'لنا لديكم':balance<0?'لكم لدينا':'خالص'}
function merchantLatestTransaction(id){
  const key=normalizeSupplierId(id),items=[];
  const add=(rows,type,amountField,supplierField)=>{for(const x of rows||[]){
      const sid=supplierField? supplierField(x):x.supplier||x.supplierKey||x.supplierId;
      if(!sameSupplierId(sid,key))continue;
      items.push({type,amount:N(x[amountField]||0),date:x.date||'',created:x.createdAt||x.created||x.updatedAt||''})
    }};
  add(db.purchases,'شراء من التاجر','total');
  add(db.supplierSales,'بيع للتاجر','total');
  add(db.supplierReturns,'بيع تاريخي','amount');
  for(const x of db.supplierPayments||[]){
    if(!sameSupplierId(supplierPaymentSupplierId(x),key))continue;
    items.push({type:traderPaymentDirection(x)==='fromTrader'?'تحصيل من التاجر':'دفع للتاجر',amount:N(x.amount),date:x.date||'',created:x.createdAt||x.created||x.updatedAt||''})
  }
  for(const x of db.supplierDiscounts||[]){
    if(!sameSupplierId(x.supplier||x.supplierKey||x.supplierId,key))continue;
    items.push({type:traderDiscountDirection(x)==='forShowroom'?'خصم للمعرض من التاجر':'خصم من المعرض للتاجر',amount:N(x.amount),date:x.date||'',created:x.createdAt||x.created||x.updatedAt||''})
  }
  const transactionTimestamp=x=>{
    const date=Date.parse((x.date||'')+'T23:59:59');
    if(Number.isFinite(date))return date;
    const created=Date.parse(x.created||'');
    return Number.isFinite(created)?created:0
  };
  const recordedTimestamp=x=>{const created=Date.parse(x.created||'');return Number.isFinite(created)?created:0};
  items.sort((a,b)=>transactionTimestamp(b)-transactionTimestamp(a)||recordedTimestamp(b)-recordedTimestamp(a));
  return items[0]||null;
}
function sendMerchantWhatsAppSummary(merchantId){
  const supplier=findSupplierById(merchantId);
  if(!supplier)return toast('التاجر غير موجود',true);
  if(!String(supplier.phone||'').trim())return toast('لا يوجد رقم هاتف مسجل لهذا التاجر',true);
  const phone=normalizeMerchantWhatsAppPhone(supplier.phone);
  if(!phone)return toast('رقم هاتف التاجر غير صالح؛ راجع رقم الهاتف المصري المسجل',true);
  const balance=supplierBalance(supplier.id),status=merchantBalanceWhatsAppStatus(balance),last=merchantLatestTransaction(supplier.id);
  const lastText=last?`آخر حركة مسجلة: ${last.type} — ${fmt(last.amount)} ${S().currency} — ${dateStr(last.date)}.`:'لا توجد حركات مالية مسجلة حتى الآن.';
  const message=`السلام عليكم أ/ ${supplier.name||'التاجر'}،\nتحية طيبة من معرض الناجح.\n\nصافي الحساب: ${fmt(Math.abs(balance))} ${S().currency}.\nحالة الحساب: ${status}.\n${lastText}\n\nنشكركم على حسن التعامل معنا.\n${S().waFooter||''}`;
  openWa(phone,message);
}
function toggleSupplierProfileMenu(event,id){
  if(event&&event.stopPropagation)event.stopPropagation();
  supplierProfileMenuOpen=!supplierProfileMenuOpen;
  supplierDetail(id)
}
function supplierProfileMenuAction(action,id){
  supplierProfileMenuOpen=false;
  if(action==='edit')return supplierForm(id);
  if(action==='delete')return supplierDelete(id)
}
function toggleEmployeeProfileMenu(event,id){
  if(event&&event.stopPropagation)event.stopPropagation();
  employeeProfileMenuOpen=!employeeProfileMenuOpen;
  employeeDetail(id)
}
function employeeProfileMenuAction(action,id){
  employeeProfileMenuOpen=false;
  if(action==='edit')return employeeForm(id);
  if(action==='delete')return employeeDelete(id)
}
function toggleContractProfileMenu(event){if(event&&event.stopPropagation)event.stopPropagation();contractProfileMenuOpen=!contractProfileMenuOpen;detail()}
function toggleCustomerProfileMenu(event,id){
  if(event&&event.stopPropagation)event.stopPropagation();
  customerProfileMenuOpen=!customerProfileMenuOpen;
  customerPage()
}
function customerProfileMenuAction(action,id){
  customerProfileMenuOpen=false;
  if(action==='edit'){closeAll();return recordForm('customers',id)}
  if(action==='delete')return confirmBox('هل تريد نقل سجل الزبون إلى سلة المحذوفات؟',`deleteRecord('customers','${id}')`)
}
document.addEventListener('click',event=>{
  if(!customerProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.customer-profile-menu-wrap'))return;
  customerProfileMenuOpen=false;
  if(view==='customer'&&cpid)customerPage();else document.querySelectorAll('.customer-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
function contractProfileMenuAction(action){
  contractProfileMenuOpen=false;
  if(action==='cancelSettlement')return confirmBox('هل تريد إلغاء دفعة المخالصة والخصم؟','cancelSettlement()');
  if(action==='edit'){closeAll();return startWizard(cid)}
  if(action==='delete')return confirmBox('هل تريد نقل العقد إلى سلة المحذوفات؟ ستُخصم مقدمته وأقساطه من الخزينة وتعود الوحدة للمخزون.',`deleteRecord('contracts','${cid}')`)
}
document.addEventListener('click',event=>{
  if(!contractProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.contract-profile-menu-wrap'))return;
  contractProfileMenuOpen=false;
  if(view==='detail'&&cid)detail();else document.querySelectorAll('.contract-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
document.addEventListener('click',event=>{
  if(!employeeProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.employee-profile-menu-wrap'))return;
  employeeProfileMenuOpen=false;
  if(view==='employeeDetail'&&sub)employeeDetail(sub);else document.querySelectorAll('.employee-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
document.addEventListener('click',event=>{
  if(!supplierProfileMenuOpen)return;
  if(event.target&&event.target.closest&&event.target.closest('.supplier-profile-menu-wrap'))return;
  supplierProfileMenuOpen=false;
  if(view==='suppliers'&&traderScreen==='detail'&&currentTraderId)supplierDetail(currentTraderId);else document.querySelectorAll('.supplier-profile-menu-wrap .supplier-profile-dropdown').forEach(el=>el.remove())
});
function supplierDetail(id){
  if(view==='suppliers'&&traderScreen==='list')traderRememberPage();
  traderScreen='detail';
  currentTraderId=id;
  let x=findSupplierById(id);
  if(!x)return go('suppliers');
  let key=normalizeSupplierId(id),purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,key)),sales=traderSalesFor(key),legacy=traderLegacySalesFor(key),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),key)),discounts=traderDiscountsFor(key),allRows=traderStatementRows(key),rows=allRows.slice(),totalRows=rows.length,filter=traderStatementFilter||'all';
  if(filter==='credit')rows=rows.filter(z=>z.delta<0);else if(filter==='debit')rows=rows.filter(z=>z.delta>0);else if(filter==='largest')rows.sort((a,b)=>Math.abs(b.amount)-Math.abs(a.amount));else rows.sort((a,b)=>filter==='oldest'?String(a.date).localeCompare(String(b.date)):String(b.date).localeCompare(String(a.date)));
  let buys=sum(purchases.map(z=>N(z.total))),salesTotal=sum(sales.map(z=>N(z.total)))+sum(legacy.map(z=>N(z.amount))),paidTo=sum(purchases.map(z=>N(z.paid||0)))+sum(payments.filter(z=>traderPaymentDirection(z)==='toTrader').map(z=>N(z.amount))),received=sum(sales.map(z=>N(z.received||0)))+sum(payments.filter(z=>traderPaymentDirection(z)==='fromTrader').map(z=>N(z.amount))),discountFor=sum(discounts.filter(z=>traderDiscountDirection(z)==='forShowroom').map(z=>N(z.amount))),discountTo=sum(discounts.filter(z=>traderDiscountDirection(z)==='toTrader').map(z=>N(z.amount))),bal=supplierBalance(id);
  let profileMenu=`<div class="supplier-profile-menu-wrap"><button class="ic" type="button" onclick="toggleSupplierProfileMenu(event,'${esc(id)}')" title="خيارات التاجر" aria-label="خيارات التاجر">${I('more')}</button>${supplierProfileMenuOpen?`<div class="supplier-profile-dropdown" role="menu"><button type="button" role="menuitem" onclick="supplierProfileMenuAction('edit','${esc(id)}')">${I('edit')}<span>تعديل بيانات التاجر</span></button><button type="button" role="menuitem" class="is-danger" onclick="supplierProfileMenuAction('delete','${esc(id)}')">${I('trash')}<span>حذف التاجر</span></button></div>`:''}</div>`;
  page(header(supplierHeaderTitle(x,36),profileMenu,"traderBackPage()"),`<section class="supplier-profile-hero"><div class="supplier-profile-top"><div class="supplier-profile-person">${supplierAvatar(x,64)}<div class="supplier-profile"><b>${esc(x.name)}</b><div class="merchant-phone-row"><span class="ltr num-ltr">${esc(x.phone||'بدون هاتف')}</span></div><span class="supplier-status ${bal>0?'is-positive':bal<0?'is-negative':'is-zero'}">${traderBalanceLabel(bal)}</span></div></div>${String(x.phone||'').replace(/[^0-9٠-٩۰-۹+]/g,'').length>0?`<div class="employee-hero-contacts"><button type="button" class="merchant-circle-btn is-call is-hero-lg" onclick="callSupplier('${esc(id)}')" aria-label="اتصال بالتاجر" title="اتصال">${I('call')}</button><button type="button" class="merchant-circle-btn is-wa is-hero-lg" onclick="sendMerchantWhatsAppSummary('${esc(id)}')" aria-label="واتساب التاجر" title="واتساب">${I('wa')}</button></div>`:''}</div><div class="supplier-profile-stats"><div><span>إجمالي المشتريات</span><b>${fmt(buys)}</b></div><div><span>إجمالي المبيعات</span><b>${fmt(salesTotal)}</b></div><div><span>المدفوع للتاجر</span><b>${fmt(paidTo)}</b></div></div></section><section class="supplier-overview-grid"><div><small>المقبوض من التاجر</small><b class="green">${fmt(received)} ${esc(S().currency)}</b></div><div><small>خصم مكتسب (لنا)</small><b class="purple">${fmt(discountFor)} ${esc(S().currency)}</b></div><div><small>خصم مسموح (للتاجر)</small><b class="orange">${fmt(discountTo)} ${esc(S().currency)}</b></div></section><section class="supplier-balance-panel ${bal>0?'is-positive':bal<0?'is-negative':'is-zero'}"><small>صافي الحساب النهائي</small><strong class="num-ltr">${bal<0?'-':bal>0?'+':''}${fmt(Math.abs(bal))} ${esc(S().currency)}</strong><b>${traderBalanceLabel(bal)}</b></section><div class="supplier-detail-action-grid merchant-profile-actions merchant-profile-actions-6 pill-action-grid-3"><button type="button" class="supplier-detail-action pill-action-btn" onclick="purchaseForm('${esc(id)}')">${I('cartDown')}<span><b>شراء</b></span></button><button type="button" class="supplier-detail-action pill-action-btn" onclick="saleForm('${esc(id)}')">${I('invoiceDollar')}<span><b>بيع</b></span></button><button type="button" class="supplier-detail-action pill-action-btn" onclick="traderStatementPreview('${esc(id)}')">${I('file')}<span><b>كشف حساب</b></span></button><button type="button" class="supplier-detail-action pill-action-btn is-payment" onclick="supplierPaymentForm('${esc(id)}','toTrader')">${I('money')}<span><b>دفع للتاجر</b></span></button><button type="button" class="supplier-detail-action pill-action-btn is-collection" onclick="supplierPaymentForm('${esc(id)}','fromTrader')">${I('download')}<span><b>تحصيل من تاجر</b></span></button><button type="button" class="supplier-detail-action pill-action-btn" onclick="supplierDiscountForm('${esc(id)}')">${I('tag')}<span><b>خصم</b></span></button></div><div class="section exec-section-head">حركة الحساب <em class="count-pill">${rows.length}${rows.length!==totalRows?' / '+totalRows:''}</em></div><div class="trader-filter-tabs" role="tablist" aria-label="تصفية حركات الحساب">${[['all','الأحدث'],['oldest','الأقدم'],['credit','دائن له'],['debit','مدين لنا'],['largest','الأعلى']].map(([k,lbl])=>`<button type="button" role="tab" aria-selected="${filter===k}" class="chip ${filter===k?'on':''}" onclick="traderStatementFilter='${k}';supplierDetail('${esc(id)}')">${lbl}</button>`).join('')}</div>${rows.map(z=>{
    let moveCls=z.kind==='purchase'?'is-purchase':(z.kind==='sale'||z.kind==='legacySale')?'is-sale':z.kind==='payOut'?'is-pay-out':z.kind==='payIn'?'is-pay-in':z.kind==='discountForShowroom'?'is-discount-for':z.kind==='discountToTrader'?'is-discount-to':'';
    let cls=z.kind==='purchase'?'blue':z.kind==='payOut'?'red':z.kind==='sale'||z.kind==='legacySale'||z.kind==='payIn'?'green':z.kind==='discountForShowroom'?'purple':z.kind==='discountToTrader'?'orange':z.delta>0?'green':z.delta<0?'red':'blue',movement=z.delta>0?'مستحق لنا':z.delta<0?'مستحق له':'متوازن';
    return `<div class="card move-card ${moveCls}"><div class="move-card-row-top"><b>${esc(z.type)}</b><b class="${cls} num-ltr">${z.delta<0?'-':'+'}${fmt(Math.abs(z.amount))} ${esc(S().currency)}</b></div><div class="move-card-row-meta"><div class="move-meta-stack"><div class="small mut move-meta-text">${dateStr(z.date)} • ${esc(z.detail||'')}</div>${z.cash?`<div class="small ${z.kind==='purchase'?'red':'green'}">${z.kind==='purchase'?'دُفع للتاجر':'مقبوض من التاجر'}: <span class="num-ltr">${fmt(z.cash)} ${esc(S().currency)}</span></div>`:''}<span class="move-impact-pill ${z.delta>0?'is-positive':z.delta<0?'is-negative':'is-zero'}">${movement}</span></div><div class="move-icon-actions">${z.purchaseId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('purchase','${esc(z.purchaseId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="purchaseEditForm('${esc(z.purchaseId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deletePurchase('${esc(z.purchaseId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.saleId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('sale','${esc(z.saleId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="traderSaleEditForm('${esc(z.saleId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteTraderSale('${esc(z.saleId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.legacyId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('legacy','${esc(z.legacyId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="supplierReturnForm('${id}','${esc(z.legacyId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteSupplierReturn('${esc(z.legacyId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.paymentId?`<button type="button" class="move-icon-btn" onclick="supplierPaymentReceipt('${esc(z.paymentId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="supplierPaymentEditForm('${esc(z.paymentId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteSupplierPayment('${esc(z.paymentId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}${z.discountId?`<button type="button" class="move-icon-btn" onclick="traderMovementReceipt('discount','${esc(z.discountId)}')" aria-label="إرسال" title="إرسال">${I('share')}</button><button type="button" class="move-icon-btn" onclick="supplierDiscountForm('${id}','${esc(z.discountId)}')" aria-label="تعديل" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteSupplierDiscount('${esc(z.discountId)}')" aria-label="حذف" title="حذف">${I('trash')}</button>`:''}</div></div></div>`
  }).join('')||empty('لا توجد حركات في هذا التصنيف','file')}`,true)
}
function callSupplier(id){
  let x=findSupplierById(id);
  if(!x)return;
  if(!x.phone)return toast('لا يوجد رقم هاتف مسجل لهذا التاجر',true);
  dialNumber(x.phone)
}
function supplierDelete(id){
  let x=findSupplierById(id);
  if(!x)return;
  let purchases=(db.purchases||[]).filter(z=>sameSupplierId(z.supplier,id)),sales=traderSalesFor(id),payments=(db.supplierPayments||[]).filter(z=>sameSupplierId(supplierPaymentSupplierId(z),id)),returns=traderLegacySalesFor(id),discounts=traderDiscountsFor(id);
  if(purchases.length||sales.length||payments.length||returns.length||discounts.length||Math.abs(N(x.opening||0))>0.001)return toast('لا يمكن حذف التاجر لوجود رصيد افتتاحي أو حركات مالية مرتبطة به؛ احتفظ بسجل الحساب لحماية البيانات المحاسبية.',true);
  let safeId=String(id).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
  confirmBox('حذف التاجر «'+esc(x.name)+'» نهائيًا؟',"confirmDeleteSupplier('"+safeId+"')")
}
function confirmDeleteSupplier(id){
  let x=findSupplierById(id);
  if(!x)return toast('التاجر غير موجود',true);
  if((db.purchases||[]).some(z=>sameSupplierId(z.supplier,id))||traderSalesFor(id).length||(db.supplierPayments||[]).some(z=>sameSupplierId(supplierPaymentSupplierId(z),id))||traderLegacySalesFor(id).length||traderDiscountsFor(id).length||Math.abs(N(x.opening||0))>0.001)return toast('لا يمكن حذف التاجر لوجود رصيد افتتاحي أو حركات مرتبطة به',true);
  let old=(db.suppliers||[]).slice();
  db.suppliers=db.suppliers.filter(z=>!sameSupplierId(z.id,id));
  if(!save()){db.suppliers=old;return}
  closeAll();
  go('suppliers');
  toast('تم حذف التاجر')
}
function printSupplier(id){traderStatementPreview(id)}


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
function cashCategoryField(value='عام'){return `<label class="field"><span>تصنيف الحركة</span><select id="ccategory">${CASH_CATEGORIES.map(v=>`<option value="${v}" ${v===(value||'عام')?'selected':''}>${v}</option>`).join('')}</select></label>`}
function cashSourceLabel(x){
  if(!x?.sourceType)return 'حركة يدوية';
  return ({contractAdvance:'مقدمة عقد تقسيط',contractPayment:'تحصيل قسط عقد',creditPayment:'تحصيل مبيعات كاش',unitSaleInitial:'مقدم بيع وحدة',unitSalePayment:'تحصيل بيع وحدة',purchase:'شراء من مورد',supplierPayment:'سداد مورد',supplierSale:'حركة بيع مع مورد',employeeTransaction:'حركة موظف',unitReturn:'مرتجع بيع وحدة',trade_in:'فرق استبدال',walletTransfer:'تحويل بين الخزن'})[x.sourceType]||'حركة مرتبطة بسجل آخر'
}
function cashSignedAmount(x){return x?.type==='in'?N(x.amount):x?.type==='out'?-N(x.amount):0}
function cashBalanceBefore(date){return sum((db.cashMoves||[]).filter(x=>String(x.date||'')<String(date||'')).map(cashSignedAmount))}
function cashRunningBalances(){
  let rows=(db.cashMoves||[]).map((x,i)=>({...x,__index:i})).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.created||'').localeCompare(String(b.created||''))||a.__index-b.__index),balance=0,result=new Map();
  for(const x of rows){balance=r(balance+cashSignedAmount(x));result.set(String(x.id),balance)}
  return result
}
function cashDateRows(){return (db.cashMoves||[]).filter(x=>(!cashFrom||String(x.date||'')>=cashFrom)&&(!cashTo||String(x.date||'')<=cashTo))}
function cashVisibleRows(){
  let search=String(query||'').trim().toLowerCase();
  return cashDateRows().filter(x=>(cashFilter==='الكل'||(cashFilter==='إيراد'&&x.type==='in')||(cashFilter==='مصروف'&&x.type==='out'))&&(cashMethodFilter==='الكل'||cashMoveMethod(x)===cashMethodFilter)&&(cashSourceFilter==='الكل'||(cashSourceFilter==='يدوية'&&!x.sourceType)||(cashSourceFilter==='مرتبطة'&&!!x.sourceType))&&(!search||globalSearchNorm([x.title,x.notes,x.method,x.category,x.date,cashSourceLabel(x)].join(' ')).includes(globalSearchNorm(search)))).sort((x,y)=>String(y.date||'').localeCompare(String(x.date||''))||String(y.created||'').localeCompare(String(x.created||'')))
}
function refreshCashMovementList(){
  let el=document.getElementById('cashMovementList');
  if(!el)return;
  let rows=cashVisibleRows(),balances=cashRunningBalances();
  el.innerHTML=cashMovementCards(rows,balances);
  let count=document.getElementById('cashMovementCount');
  if(count)count.textContent=`سجل الحركات (${rows.length} من ${cashDateRows().length})`
}
function cashMovementCards(rows,balances){return rows.map(x=>`<article class="cash-movement-card ${x.type==='in'?'is-in':'is-out'}"><div class="cash-movement-icon ${x.type==='in'?'is-in':'is-out'}">${I(x.type==='in'?'plus':'money')}</div><div class="cash-movement-content"><div class="cash-movement-head"><b>${esc(x.title||'حركة نقدية')}</b><strong class="${x.type==='in'?'green':'red'} num-ltr">${x.type==='in'?'+':'−'}${fmt(x.amount)} <small>${esc(S().currency)}</small></strong></div><div class="cash-movement-meta"><span class="num-ltr">${dateStr(x.date)}</span><span>${esc(cashSourceLabel(x))}</span><span>${esc(cashMoveMethod(x))}</span></div><div class="cash-movement-meta"><span class="cash-category-pill">${esc(x.category||cashSourceLabel(x))}</span>${x.notes?`<span class="cash-movement-note">${esc(x.notes)}</span>`:''}</div><div class="cash-movement-balance"><span>الرصيد بعد الحركة</span><b class="${N(balances.get(String(x.id)))>=0?'blue':'red'} num-ltr">${fmt(balances.get(String(x.id))||0)} ${esc(S().currency)}</b></div>${!x.sourceType?`<div class="move-icon-actions cash-move-icons"><button type="button" class="move-icon-btn" onclick="cashForm('${x.id}')" aria-label="تعديل الحركة" title="تعديل">${I('edit')}</button><button type="button" class="move-icon-btn is-danger" onclick="deleteCash('${x.id}')" aria-label="حذف الحركة" title="حذف">${I('trash')}</button></div>`:`<div class="cash-linked-note">${I('shield')} حركة مرتبطة — التعديل من سجل العملية الأصلي</div>`}</div></article>`).join('')||empty('لا توجد حركات مطابقة','money','جرّب تغيير الفلاتر أو تسجيل حركة جديدة.')}
function cashPage(){
  let all=[...(db.cashMoves||[])],inc=sum(all.filter(x=>x.type==='in').map(x=>x.amount)),out=sum(all.filter(x=>x.type==='out').map(x=>x.amount)),bal=r(inc-out),tm=today(),mo=tm.slice(0,7),todayIn=sum(all.filter(x=>x.date===tm&&x.type==='in').map(x=>x.amount)),todayOut=sum(all.filter(x=>x.date===tm&&x.type==='out').map(x=>x.amount)),monthIn=sum(all.filter(x=>String(x.date||'').startsWith(mo)&&x.type==='in').map(x=>x.amount)),monthOut=sum(all.filter(x=>String(x.date||'').startsWith(mo)&&x.type==='out').map(x=>x.amount)),periodRows=cashDateRows(),periodIn=sum(periodRows.filter(x=>x.type==='in').map(x=>x.amount)),periodOut=sum(periodRows.filter(x=>x.type==='out').map(x=>x.amount)),periodOpening=cashFrom?cashBalanceBefore(cashFrom):0,periodClosing=r(periodOpening+periodIn-periodOut),rows=cashVisibleRows(),balances=cashRunningBalances();
page(header('الخزينة والحركة النقدية','',"go('manage')"),
`<section class="cash-hero"><div class="cash-hero-top"><div><small>الرصيد الحالي للخزينة</small><h2>${fmt(bal)} <span>${esc(S().currency)}</span></h2><p>إجمالي الإيرادات مطروحًا منه إجمالي المصروفات</p></div><div class="cash-hero-mark">${I('wallet')}</div></div><div class="cash-hero-metrics"><div><small>إيرادات اليوم</small><b class="cash-positive">+${fmt(todayIn)}</b></div><div><small>مصروفات اليوم</small><b class="cash-negative">−${fmt(todayOut)}</b></div><div><small>صافي الشهر</small><b class="${monthIn-monthOut>=0?'cash-positive':'cash-negative'}">${fmt(monthIn-monthOut)}</b></div></div><div class="cash-hero-actions"><button onclick="cashDailyReport()">${I('file')} التقرير اليومي</button><button onclick="cashRangeReport()">${I('calendar')} تقرير الفترة</button><button onclick="cashBalanceBreakdown()">${I('chart')} توزيع الرصيد</button></div></section>
<div class="pill-action-grid-3 cash-quick-pills"><button type="button" class="pill-action-btn is-return" onclick="cashForm('','in')">${I('plus')}<span>إيراد</span></button><button type="button" class="pill-action-btn is-pay" onclick="cashForm('','out')">${I('minus')}<span>مصروف</span></button><button type="button" class="pill-action-btn" onclick="walletTransferForm()">${I('refresh')}<span>تحويل</span></button></div>
<details class="cash-period-card cash-period-drawer" ${(cashFrom||cashTo)?'open':''}><summary class="cash-period-summary"><span class="cash-period-sum-right">${I('calendar')}<b>ملخص الفترة المحددة</b>${(cashFrom||cashTo)?`<span class="cash-period-badge">مفعّل</span>`:''}</span><span class="cash-period-chev">${I('down')}</span></summary><div class="cash-period-body"><div class="cash-date-filters"><label><span>من تاريخ</span><input type="date" lang="en" dir="ltr" class="num-ltr" value="${esc(cashFrom)}" onchange="cashFrom=this.value;render()"></label><label><span>إلى تاريخ</span><input type="date" lang="en" dir="ltr" class="num-ltr" value="${esc(cashTo)}" min="${esc(cashFrom)}" onchange="cashTo=this.value;render()"></label></div><div class="cash-period-grid"><div><small>رصيد بداية الفترة</small><b>${fmt(periodOpening)}</b></div><div><small>الإيرادات</small><b class="green">${fmt(periodIn)}</b></div><div><small>المصروفات</small><b class="red">${fmt(periodOut)}</b></div><div><small>رصيد نهاية الفترة</small><b class="${periodClosing>=0?'blue':'red'}">${fmt(periodClosing)}</b></div></div><div class="cash-period-foot">${cashFrom||cashTo?`الفترة: ${cashFrom?dateStr(cashFrom):'بداية السجل'} — ${cashTo?dateStr(cashTo):'حتى الآن'}`:'عرض جميع الحركات المسجلة'}</div></div></details>
<section class="cash-filter-panel"><div class="cash-section-heading"><div><b>البحث والتصفية</b><small>ابحث بالبيان أو الجهة أو الملاحظات</small></div>${I('filter')}</div><input id="cashSearch" class="search" value="${esc(query)}" placeholder="ابحث في الحركات النقدية..." oninput="query=this.value;refreshCashMovementList()"><div class="pill-action-grid-3 cash-type-pills">${['الكل','إيراد','مصروف'].map(t=>`<button type="button" class="pill-action-btn ${cashFilter===t?'is-active-filter':''}" onclick="cashFilter='${t}';render()"><span>${t}</span></button>`).join('')}</div><div class="cash-select-clear-row"><select aria-label="طريقة الدفع" onchange="cashMethodFilter=this.value;render()"><option value="الكل" ${cashMethodFilter==='الكل'?'selected':''}>كل طرق الدفع</option>${PAYMENT_METHODS.map(v=>`<option value="${v}" ${cashMethodFilter===v?'selected':''}>${v}</option>`).join('')}</select><select aria-label="مصدر الحركة" onchange="cashSourceFilter=this.value;render()"><option value="الكل" ${cashSourceFilter==='الكل'?'selected':''}>كل مصادر الحركة</option><option value="يدوية" ${cashSourceFilter==='يدوية'?'selected':''}>حركات يدوية فقط</option><option value="مرتبطة" ${cashSourceFilter==='مرتبطة'?'selected':''}>حركات مرتبطة بالحسابات</option></select><button type="button" class="cash-clear-x-btn" onclick="cashFrom='';cashTo='';cashMethodFilter='الكل';cashSourceFilter='الكل';cashFilter='الكل';query='';render()" aria-label="مسح الفلاتر" title="مسح الفلاتر">${I('close')}</button></div></section>
<div class="cash-list-heading"><b id="cashMovementCount">سجل الحركات (${rows.length} من ${periodRows.length})</b><span>الأحدث أولاً</span></div><div id="cashMovementList">${cashMovementCards(rows,balances)}</div>
<div class="cash-ledger-note">${I('shield')}<span>الحركات المرتبطة بالعملاء والتجار والموظفين لا تُعدّل من هنا؛ يتم تعديلها من سجلها الأصلي حتى لا يتكرر القيد أو يختلف رصيد الحساب.</span></div>`,true)
}
function cashForm(id='',initialType='in'){
  let x=id?(db.cashMoves||[]).find(z=>String(z.id)===String(id)):null;
  if(id&&!x)return toast('الحركة النقدية غير موجودة',true);
  if(x?.sourceType)return toast('هذه الحركة مرتبطة بحساب آخر؛ عدّلها من سجل العملية الأصلي حتى لا يختلف الحساب.',true);
  window.cashFormType=x?.type||initialType;
  window.cashFormLockedType=x?null:(initialType==='out'?'out':'in');
  let typeSwitch=x?`<div class="chips"><button class="chip ${window.cashFormType==='in'?'on':''}" id="cin" onclick="window.cashFormType='in';this.classList.add('on');document.getElementById('cout').classList.remove('on');document.querySelector('.cash-form-intro b').textContent='إضافة مبلغ إلى الخزينة'">إيراد</button><button class="chip ${window.cashFormType==='out'?'on':''}" id="cout" onclick="window.cashFormType='out';this.classList.add('on');document.getElementById('cin').classList.remove('on');document.querySelector('.cash-form-intro b').textContent='تسجيل مبلغ خارج من الخزينة'">مصروف</button></div>`:'';
  openSheet(x?'تعديل حركة نقدية':'تسجيل حركة نقدية',`<div class="cash-form-intro"><b>${window.cashFormType==='in'?'إضافة مبلغ إلى الخزينة':'تسجيل مبلغ خارج من الخزينة'}</b><small>سجّل الحركات اليدوية فقط. الدفعات المرتبطة بالحسابات تُسجل تلقائيًا.</small></div>${typeSwitch}${field('ctitle','مثال: مصروف نقل أو إيراد متنوع',x?.title||'','text','البيان')}${field('camount','المبلغ',x?.amount??'','number','المبلغ')}${field('cdate','',x?.date||today(),'date','التاريخ')}${cashCategoryField(x?.category||'عام')}${paymentMethodField('cmethod',x?.method||'نقدي')}${field('cnotes','ملاحظات اختيارية',x?.notes||'','textarea','ملاحظات')}${btn(x?'حفظ التعديلات':'حفظ الحركة',`saveCash('${id}')`,'full')}`)
}
function saveCash(id=''){
  let x=id?(db.cashMoves||[]).find(z=>String(z.id)===String(id)):null,title=V('ctitle').trim(),amount=r(N(V('camount'))),date=V('cdate'),method=normalizePaymentMethod(V('cmethod')),category=V('ccategory')||'عام',notes=V('cnotes').trim(),movementType=window.cashFormLockedType||window.cashFormType||'in';
  if(id&&(!x||x.sourceType))return toast('لا يمكن تعديل هذه الحركة من الخزنة؛ راجع سجلها الأصلي.',true);
  if(!title||amount<=0||!date)return toast('أدخل البيان والمبلغ والتاريخ بشكل صحيح',true);
  let next={type:movementType,title,amount,date,method,category,notes};
  if(x){
    let old=structuredClone(x);
    Object.assign(x,next);
    if(!save()){Object.assign(x,old);return}
    log('تعديل حركة خزينة',`${title} — ${old.type==='in'?'إيراد':'مصروف'} سابقاً ${fmt(old.amount)}`,r(amount-N(old.amount)),'الخزينة');
    closeAll();
    go('cash');
    toast('تم تعديل الحركة وإعادة احتساب رصيد الخزنة')
  }else{
    db.cashMoves=db.cashMoves||[];
    let move={id:uid(),...next,created:new Date().toISOString()};
    db.cashMoves.push(move);
    if(!save()){db.cashMoves=db.cashMoves.filter(z=>String(z.id)!==String(move.id));return}
    log(movementType==='in'?'إيراد خزينة':'مصروف خزينة',title,amount,'الخزينة');
    closeAll();
    go('cash');
    toast('تم تسجيل الحركة')
  }
}
function cashReportRowsHtml(rows){return rows.map(x=>`<tr><td class="num-ltr" style="white-space:nowrap">${dateStr(x.date)}</td><td style="min-width:130px;white-space:normal">${esc(x.title||'')}</td><td style="white-space:normal">${esc(cashSourceLabel(x))}</td><td style="white-space:nowrap">${esc(cashMoveMethod(x))}</td><td style="white-space:nowrap">${x.type==='in'?'إيراد':'مصروف'}</td><td style="text-align:center"><b dir="ltr" style="display:inline-block;white-space:nowrap;color:${x.type==='in'?'#13865f':'#bd444c'}">${x.type==='in'?'+':'−'}${fmt(x.amount)}</b></td></tr>`).join('')}
function cashReportDocument(title,subtitle,opening,rows){
  let income=sum(rows.filter(x=>x.type==='in').map(x=>x.amount)),expense=sum(rows.filter(x=>x.type==='out').map(x=>x.amount)),closing=r(opening+income-expense);
  return `<div dir="rtl" style="font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;color:#0F172A;font-variant-numeric:tabular-nums"><div style="text-align:center;border-bottom:3px solid #C59B27;padding:0 0 12px;margin-bottom:14px"><h2 style="margin:0;color:#065F46">${esc(BRAND)}</h2><div style="font-size:12px;color:#475569;margin-top:2px">${esc(S().address||'قرية الشعراوي - حوش عيسى - البحيرة')} | <span dir="ltr" style="display:inline-block">${esc(S().phone||'01141720035')}</span></div><h3 style="margin:8px 0 4px;color:#065F46">${esc(title)}</h3><div style="font-size:12.5px;color:#334155">${esc(subtitle)}</div></div><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0"><div style="padding:10px;background:#eef3f8;border-radius:8px;border-top:3px solid #475569">رصيد بداية الفترة<br><b dir="ltr" style="display:inline-block">${fmt(opening)} ${esc(S().currency)}</b></div><div style="padding:10px;background:#eaf7f1;border-radius:8px;border-top:3px solid #087f5b">إجمالي الإيرادات<br><b dir="ltr" style="display:inline-block;color:#087f5b">${fmt(income)} ${esc(S().currency)}</b></div><div style="padding:10px;background:#fff0f0;border-radius:8px;border-top:3px solid #b42318">إجمالي المصروفات<br><b dir="ltr" style="display:inline-block;color:#b42318">${fmt(expense)} ${esc(S().currency)}</b></div><div style="padding:10px;background:#f8f1df;border-radius:8px;border-top:3px solid #C59B27">رصيد نهاية الفترة<br><b dir="ltr" style="display:inline-block">${fmt(closing)} ${esc(S().currency)}</b></div></div><div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 6px;font-size:12px;color:#475569"><span>جميع الأرقام داخل الجدول بعملة (${esc(S().currency)}).</span><span>عدد الحركات: <b class="num-ltr">${rows.length}</b></span></div><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="background:#065F46;color:#fff"><th>التاريخ</th><th>البيان</th><th>المصدر</th><th>طريقة الدفع</th><th>النوع</th><th>المبلغ</th></tr></thead><tbody>${cashReportRowsHtml(rows)||'<tr><td colspan="6" style="text-align:center;padding:12px">لا توجد حركات في هذه الفترة</td></tr>'}</tbody></table><p style="margin-top:16px;color:#64748b;font-size:11px">تم إنشاء التقرير من سجل الخزينة الحالي. الحركات المرتبطة تُعرض كما سجلها النظام ولا يتم إنشاء قيود إضافية.</p></div>`
}
function cashDailyReport(day=today()){
  let rows=(db.cashMoves||[]).filter(x=>String(x.date||'')===String(day)).sort((a,b)=>String(a.created||'').localeCompare(String(b.created||''))),opening=cashBalanceBefore(day);
  showPrintDocument(cashReportDocument('تقرير الخزينة اليومي',`عن يوم ${dateStr(day)}`,opening,rows),'تقرير الخزينة اليومي — '+day)
}
function cashRangeReport(){
  let all=db.cashMoves||[],earliest=all.map(x=>String(x.date||'')).filter(Boolean).sort()[0]||today(),from=cashFrom||earliest,to=cashTo||all.map(x=>String(x.date||'')).filter(Boolean).sort().at(-1)||today();
  if(from>to)return toast('تاريخ البداية يجب أن يسبق تاريخ النهاية',true);
  let rows=all.filter(x=>String(x.date||'')>=from&&String(x.date||'')<=to).sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))||String(a.created||'').localeCompare(String(b.created||''))),opening=cashBalanceBefore(from);
  showPrintDocument(cashReportDocument('تقرير حركة الخزينة خلال فترة',`من ${dateStr(from)} إلى ${dateStr(to)}`,opening,rows),'تقرير حركة الخزينة')
}
function deleteCash(id){
  let x=(db.cashMoves||[]).find(z=>String(z.id)===String(id));
  if(!x)return;
  if(x.sourceType==='walletTransfer')return deleteWalletTransfer(x.sourceId||x.id);
  if(x.sourceType)return toast('هذه الحركة مرتبطة بعملية أخرى؛ احذفها أو عدّلها من سجل العملية الأصلية حتى لا يختلف الحساب.',true);
  confirmBox('حذف هذه الحركة من دفتر الخزينة؟ سيتم حفظ تفاصيلها في سجل المحذوفات.',`let gone=structuredClone((db.cashMoves||[]).find(z=>String(z.id)==='${id}'));if(gone){db.trash=db.trash||[];db.trash.unshift({id:uid(),k:'cashMoves',x:gone,date:today()});db.cashMoves=db.cashMoves.filter(z=>String(z.id)!=='${id}');db.logs=db.logs||[];db.logs.unshift({id:uid(),title:'حذف حركة خزينة',detail:gone.title||'',amount:gone.amount||0,type:'المحذوفات',date:new Date().toISOString()});if(save()){closeAll();go('cash');toast('تم حذف الحركة وحفظها في سجل المحذوفات')}}`)
}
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

async function hashPin(p){
  if(window.crypto?.subtle){
    let a=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p));
    return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('')
  }
  return 'local-'+p.split('').reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0)|0,0)
}
const b64u=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const unb64u=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pinPBKDF2(p,salt){
  if(!crypto?.subtle)throw Error('يتطلب رمز القفل بيئة آمنة HTTPS أو تطبيق Android');
  let key=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
  let bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:unb64u(salt),iterations:100000,hash:'SHA-256'},key,256);
  return b64u(bits)
}
async function pinMatches(p){
  let h=S().pinHash;
  if(!h)return false;
  if(String(h).startsWith('pbkdf2$')){let z=String(h).split('$');return z.length===3&&(await pinPBKDF2(p,z[1]))===z[2]}
  return await hashPin(p)===h
}
async function setSecurePin(p){
  let salt=b64u(crypto.getRandomValues(new Uint8Array(16)));
  S().pinHash='pbkdf2$'+salt+'$'+await pinPBKDF2(p,salt);
  S().pinHashVersion=2
}
function nativeBio(){try{return (window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins&&Capacitor.Plugins.NativeBiometric)||null}catch(e){return null}}
function isApk(){try{return !!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())}catch(e){return false}}
function webBioOK(){return !!(window.PublicKeyCredential&&window.isSecureContext&&navigator.credentials&&navigator.credentials.create)}
function bioOK(){return isApk()?!!nativeBio():webBioOK()}
function b64e(b){return btoa(String.fromCharCode(...new Uint8Array(b)))}
function b64d(t){return Uint8Array.from(atob(t),c=>c.charCodeAt(0))}
function bioErr(e,stage){
  let code=String((e&&(e.code!==undefined?e.code:e.errorCode))??''),m=String((e&&(e.message||e.errorDetails))||e||'');
  let low=m.toLowerCase();
if(code==='3'||code==='11'||/enrolled|no_biometrics|none_enrolled/.test(low))return 'لا توجد بصمة مسجلة في الهاتف. سجّل بصمتك من إعدادات الهاتف ثم أعد المحاولة';
if(code==='16'||code==='15'||/cancel/.test(low))return 'تم إلغاء التحقق بالبصمة';
if(code==='4')return 'محاولات كثيرة خاطئة. انتظر قليلاً ثم أعد المحاولة';
if(code==='2')return 'تم قفل البصمة نهائياً بسبب محاولات خاطئة. افتح قفل الهاتف بالرمز ثم أعد المحاولة';
if(code==='1'||/hardware|not_present/.test(low))return 'مستشعر البصمة غير متاح أو غير موجود في هذا الهاتف';
if(code==='14')return 'لا يوجد قفل شاشة على الهاتف. فعّل رمز أو بصمة من إعدادات الهاتف';
if(/NotAllowedError/.test(String(e&&e.name)))return 'تم إلغاء التحقق أو رفضه';
return 'خطأ في البصمة'+(code?' ('+code+')':'')+(m?': '+m:'')
}
async function bioEnable(){
  if(!S().pinHash)return toast('فعّل رمز القفل أولاً',true);
if(isApk()){
    let nb=nativeBio();
    if(!nb)return toast('وحدة البصمة غير مضمّنة في التطبيق. ثبّت أحدث نسخة من التطبيق',true);
try{
      let r=await nb.isAvailable({useFallback:false});
      if(!r||!r.isAvailable){return toast(bioErr({code:r&&r.errorCode},'avail'),true)}
    }catch(e){return toast(bioErr(e,'avail'),true)}
try{
      await nb.verifyIdentity({reason:'تفعيل الفتح بالبصمة',title:'تفعيل البصمة',subtitle:'ضع إصبعك على المستشعر',negativeButtonText:'إلغاء',useFallback:false,maxAttempts:3});
      S().bioId='native';
      save();
      closeAll();
      render();
      toast('تم تفعيل الفتح بالبصمة')
    }catch(e){toast(bioErr(e,'verify'),true)}
    return
  }
if(!webBioOK())return toast('البصمة غير مدعومة عند فتح الملف مباشرة من الجهاز. افتح البرنامج من رابط https أو استخدم رمز القفل',true);
  try{
    let ch=crypto.getRandomValues(new Uint8Array(32)),uid2=crypto.getRandomValues(new Uint8Array(16));
    let c=await navigator.credentials.create({publicKey:{challenge:ch,rp:{name:BRAND},user:{id:uid2,name:'owner',displayName:BRAND},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});
    S().bioId=b64e(c.rawId);
    save();
    closeAll();
    render();
    toast('تم تفعيل الفتح بالبصمة')
  }catch(e){toast(bioErr(e,'web'),true)}
}
function bioDisable(){delete S().bioId;save();closeAll();render()}

function pinSettings(){
  let s=S(),minutes=[0,1,5,10,15,30,60],selected=Number(s.autoLockMinutes??5);
  openSheet('حماية وقفل التطبيق',`<section class="lock-settings-hero"><div class="lock-settings-emblem">${I('shield')}</div><div><b>${s.pinHash?'الحماية مفعّلة':'الحماية غير مفعّلة'}</b><small>${s.pinHash?'رمز الدخول يحمي فتح واجهة التطبيق':'أنشئ رمزًا لتفعيل قفل التطبيق'}</small></div><span class="lock-state-pill ${s.pinHash?'active':''}">${s.pinHash?'مفعّل':'غير مفعّل'}</span></section><div class="settings-subhead">رمز الدخول</div>${s.pinHash?field('oldpin','رمز الدخول الحالي','','password'):''}${field('pin','رمز جديد (6 إلى 12 رقمًا)','','password')}${field('pin2','تأكيد الرمز الجديد','','password')}<div class="small mut lock-hint">يُحفظ الرمز بصورة مشتقة آمنة باستخدام PBKDF2 عند توفر بيئة HTTPS أو APK. لا تكتب الرمز في الملاحظات أو تشاركه مع الآخرين.</div>${btn(s.pinHash?'تغيير رمز الدخول':'تفعيل قفل التطبيق','savePin()','full')}<div class="line"></div><div class="settings-subhead">القفل التلقائي</div><label class="field"><span>القفل بعد عدم الاستخدام</span><select id="autoLockMinutes">${minutes.map(v=>`<option value="${v}" ${selected===v?'selected':''}>${v===0?'إيقاف القفل التلقائي':v===1?'دقيقة واحدة':v+' دقائق'}</option>`).join('')}</select></label>${toggle('lockBackground','القفل عند مغادرة التطبيق',s.lockOnBackground!==false,'يُطلب رمز الدخول عند العودة من تطبيق آخر أو بعد إخفاء التطبيق')}<p class="small mut">هذه الخيارات تعمل بعد تفعيل رمز الدخول. حتى عند إيقاف المؤقت، يظل القفل مطلوبًا عند تشغيل التطبيق من جديد.</p>${btn('حفظ إعدادات القفل','saveLockPreferences()','soft full')}${s.pinHash?`<div class="line"></div><div class="settings-subhead">الفتح بالبصمة أو قفل الهاتف</div>${s.bioId?`<div class="tile"><b class="green">الفتح بالبصمة مفعّل</b><p class="small mut">يمكن استخدام البصمة أو التحقق الحيوي المدعوم على الجهاز، مع بقاء رمز الدخول كخيار بديل.</p></div>${btn('إيقاف الفتح بالبصمة','bioDisable()','out full')}`:`<p class="small mut">يتطلب وجود وسيلة تحقق حيوي مدعومة ومسجلة في الهاتف. يظل رمز الدخول متاحًا دائمًا.</p>${btn('تفعيل الفتح بالبصمة','bioEnable()','soft full')}`}<div class="line"></div>${btn('تعطيل قفل التطبيق','disablePin()','out full')}<p class="small mut">تعطيل القفل يتطلب إدخال الرمز الحالي. لن تُحذف سجلات المعرض عند تعطيله.</p>`:''}<div class="lock-security-note">${I('info')} <span>قفل التطبيق يمنع فتح الواجهة دون الرمز، لكنه ليس تشفيرًا لملف البيانات المحلي. استخدم قفل شاشة الهاتف واحتفظ بنسخة احتياطية آمنة.</span></div>`)
}
function saveLockPreferences(){
  let n=Number(V('autoLockMinutes'));
  if(![0,1,5,10,15,30,60].includes(n))return toast('حدد مدة قفل صحيحة',true);
  const snap=structuredClone(db);
  S().autoLockMinutes=n;
  S().lockOnBackground=C('lockBackground');
  if(!save()){db=snap;return}
  closeAll();
  render();
  scheduleAppAutoLock();
  toast('تم حفظ إعدادات الحماية')
}
async function savePin(){try{
    if(S().pinHash&&!await pinMatches(V('oldpin')))return toast('الرمز الحالي غير صحيح',true);
    let p=String(V('pin')||'');
    if(!/^\d{6,12}$/.test(p)||p!==V('pin2'))return toast('يجب أن يتكون الرمز الجديد من 6 إلى 12 رقمًا مع تطابق التأكيد',true);
    let prev=structuredClone(S());
    await setSecurePin(p);
    if(!save()){db.settings={...defaults.settings,...prev};return}
    closeAll();
    render();
    scheduleAppAutoLock();
    toast('تم حفظ رمز القفل بنجاح')
  }catch(e){toast('تعذر تفعيل حماية الرمز في هذه البيئة؛ افتح التطبيق عبر HTTPS أو APK.',true)}}
async function disablePin(){
  if(!await pinMatches(V('oldpin')))return toast('الرمز الحالي غير صحيح',true);
  const snap=structuredClone(db);
  delete S().pinHash;
  delete S().bioId;
  S().autoLockMinutes=0;
  S().lockOnBackground=false;
  if(!save()){db=snap;return}
  clearTimeout(lockIdleTimer);
  appIsLocked=false;
  closeAll();
  render();
  toast('تم تعطيل قفل التطبيق')
}
let appIsLocked=false,lockSnapshot=null,lockIdleTimer=null,lockPendingOnResume=false,lockLastBackgroundAt=0;
function lockDots(value=''){value=String(value||'');return Array.from({length:12},(_,i)=>`<i class="${i<value.length?'filled':''}"></i>`).join('')}
function updateLockDots(){
  let d=document.getElementById('lockDots');
  if(d)d.innerHTML=lockDots();
  let n=document.getElementById('lockEntry');
  if(n)n.textContent=`${String(document.getElementById('unlock')?.value||'').length} / 12`
}
function pinKey(k){
  if(!appIsLocked)return;
  let el=document.getElementById('unlock');
  if(!el)return;
  if(k==='clear')el.value='';else if(k==='back')el.value=String(el.value||'').slice(0,-1);else if(/^\d$/.test(String(k))&&String(el.value||'').length<12)el.value=String(el.value||'')+k;
  updateLockDots();
  el.focus({preventScroll:true})
}
function lockKeyDown(e){if(e.key==='Enter'){e.preventDefault();unlock()}else if(e.key==='Backspace'){setTimeout(updateLockDots,0)}else if(!/^\d$/.test(e.key)&&!['Tab','Shift','ArrowLeft','ArrowRight','Home','End','Delete'].includes(e.key)){e.preventDefault()}}
let pinMemoryFailures=0,pinMemoryLockUntil=0,pinMemoryLockLevel=0;
function pinThrottle(){
  let now=Date.now(),until=pinMemoryLockUntil;
  try{until=Math.max(until,Number(localStorage.getItem('nageh_pin_lock_until_v1')||0))}catch(_){/* keep in-memory protection when storage is unavailable */}
  return Math.max(0,until-now)
}
function pinFailure(){
  let n=pinMemoryFailures,level=pinMemoryLockLevel;
  try{
    n=Math.max(n,Number(localStorage.getItem('nageh_pin_fail_count_v1')||0))+1;
    level=Math.max(level,Number(localStorage.getItem('nageh_pin_lock_level_v1')||0));
  }catch(_){n++}
  if(n>=5){
    // Escalating cooldown after each block: 30s, 1m, 2m, 5m, then 15m maximum.
    level=Math.min(5,level+1);
    const delays=[30000,60000,120000,300000,900000];
    const delay=delays[level-1];
    pinMemoryFailures=0;pinMemoryLockLevel=level;pinMemoryLockUntil=Date.now()+delay;
    try{
      localStorage.setItem('nageh_pin_fail_count_v1','0');
      localStorage.setItem('nageh_pin_lock_level_v1',String(level));
      localStorage.setItem('nageh_pin_lock_until_v1',String(pinMemoryLockUntil));
    }catch(_){/* in-memory cooldown still applies until the app is restarted */}
    return delay
  }
  pinMemoryFailures=n;
  try{localStorage.setItem('nageh_pin_fail_count_v1',String(n))}catch(_){/* keep in-memory count */}
  return 0
}
function clearPinFailures(){
  pinMemoryFailures=0;pinMemoryLockUntil=0;pinMemoryLockLevel=0;
  try{localStorage.removeItem('nageh_pin_fail_count_v1');localStorage.removeItem('nageh_pin_lock_until_v1');localStorage.removeItem('nageh_pin_lock_level_v1')}catch(_){/* in-memory counters are also cleared */}
}
function lockPage(){
  if(!appIsLocked){lockSnapshot={view,sub,query,scrollY:window.scrollY||0,modalStack:structuredClone(modalStack)};try{if(!history.state||!history.state.nagehLocked)history.pushState({nagehLocked:true},'')}catch(_){/* history API may be restricted */}}
  appIsLocked=true;
  clearTimeout(lockIdleTimer);
  applyAppTheme(getAppTheme(),getAppDarkMode());
  let bio=S().bioId&&bioOK();
  app.innerHTML=`<div class="nageh-lock-screen"><section class="nageh-lock-panel"><div class="lock-brand-wrap"><div class="lock-brand-logo">${logo}</div><div class="lock-brand-copy"><b>الناجح</b><small>نظام إدارة المعرض</small></div></div><div class="lock-shield">${I('shield')}</div><span class="lock-protected-label">${I('check')} بيانات المعرض محمية</span><h1>مرحبًا بعودتك</h1><p class="lock-subtitle">أدخل رمز الدخول لمتابعة العمل</p><div class="lock-dots" id="lockDots">${lockDots('')}</div><div id="lockEntry" class="lock-entry-count">0 / 12</div><input id="unlock" class="lock-hidden-input" type="password" inputmode="none" autocomplete="off" maxlength="12" aria-label="رمز الدخول" oninput="this.value=this.value.replace(/[^0-9]/g,'').slice(0,12);updateLockDots()" onkeydown="lockKeyDown(event)"><div class="lock-keypad"><button onclick="pinKey('1')">1</button><button onclick="pinKey('2')">2</button><button onclick="pinKey('3')">3</button><button onclick="pinKey('4')">4</button><button onclick="pinKey('5')">5</button><button onclick="pinKey('6')">6</button><button onclick="pinKey('7')">7</button><button onclick="pinKey('8')">8</button><button onclick="pinKey('9')">9</button><button class="key-action" onclick="pinKey('clear')">مسح</button><button onclick="pinKey('0')">0</button><button class="key-action" onclick="pinKey('back')" aria-label="حذف آخر رقم">⌫</button></div><button class="lock-submit" onclick="unlock()">فتح التطبيق ${I('back')}</button>${bio?`<button class="lock-bio" onclick="bioUnlock()">${I('shield')} فتح بالبصمة أو التحقق الحيوي</button>`:''}<div id="lockMessage" class="lock-message" role="status"></div><div class="lock-footnote">${I('info')} <span>لأمان إضافي، حافظ على قفل شاشة الهاتف ولا تشارك رمز الدخول.</span></div>${credit()}</section></div>`;
  setTimeout(()=>document.getElementById('unlock')?.focus({preventScroll:true}),50)
}
function completeUnlock(){
  clearPinFailures();
  appIsLocked=false;
  clearTimeout(lockIdleTimer);
  let snap=lockSnapshot;
  lockSnapshot=null;
  if(snap){
    view=snap.view||'home';
    sub=snap.sub||'';
    query=snap.query||'';
    modalStack=Array.isArray(snap.modalStack)?snap.modalStack:[]
  }else{view='home';sub='';query='';modalStack=[]}
  render();
  renderModal();
  window.scrollTo(0,snap?.scrollY||0);
  scheduleAppAutoLock()
}
async function unlock(){
  let wait=pinThrottle();
  if(wait>0){
    let sec=Math.ceil(wait/1000);
    let m=document.getElementById('lockMessage');
    if(m)m.textContent=`تم إيقاف المحاولة مؤقتًا. حاول بعد ${sec} ثانية.`;
    return toast(`انتظر ${sec} ثانية ثم حاول مجددًا`,true)
  }
  let p=String(V('unlock')||'');
  if(!/^\d{4,12}$/.test(p))return toast('أدخل رمز الدخول كاملًا',true);
  try{if(await pinMatches(p)){
      if(!String(S().pinHash).startsWith('pbkdf2$')){try{await setSecurePin(p);save()}catch(e){console.warn('PIN upgrade skipped',e)}}
      completeUnlock()
    }else{
      let waitNow=pinFailure(),m=document.getElementById('lockMessage');
      if(m)m.textContent=waitNow?`تم إيقاف المحاولة ${Math.ceil(waitNow/1000)} ثانية بعد محاولات غير صحيحة.`:'الرمز غير صحيح، حاول مرة أخرى.';
      let el=document.getElementById('unlock');
      if(el)el.value='';
      updateLockDots();
      toast(waitNow?`محاولات كثيرة غير صحيحة؛ انتظر ${Math.ceil(waitNow/1000)} ثانية`:'رمز غير صحيح',true)
    }}catch(e){toast('تعذر التحقق من رمز الدخول. أعد المحاولة.',true)}
}
function scheduleAppAutoLock(){
  clearTimeout(lockIdleTimer);
  if(!S().pinHash||appIsLocked||document.hidden)return;
  let mins=Math.max(0,Number(S().autoLockMinutes??5));
  if(!mins)return;
  lockIdleTimer=setTimeout(()=>{if(!document.hidden&&!appIsLocked&&S().pinHash)lockPage()},mins*60000)
}
function appActivity(){if(!appIsLocked&&S().pinHash)scheduleAppAutoLock()}
function handleLockVisibility(){
  if(typeof window!=='undefined'&&window.__nagehSuppressLockUntil&&Date.now()<window.__nagehSuppressLockUntil){
    clearTimeout(lockIdleTimer);
    if(!document.hidden)scheduleAppAutoLock();
    return;
  }
  if(document.hidden){
    lockLastBackgroundAt=Date.now();
    clearTimeout(lockIdleTimer);
    if(S().pinHash&&S().lockOnBackground!==false)lockPendingOnResume=true;
    return
  }
  let elapsed=lockLastBackgroundAt?Date.now()-lockLastBackgroundAt:0,mins=Math.max(0,Number(S().autoLockMinutes??5));
  if(S().pinHash&&appIsLocked){lockPendingOnResume=false;if(typeof document!=='undefined'&&!document.querySelector('.nageh-lock-screen'))lockPage();return}
  if(S().pinHash&&!appIsLocked&&(lockPendingOnResume||(mins>0&&elapsed>=mins*60000))){lockPendingOnResume=false;lockPage();if(S().bioId&&bioOK())setTimeout(bioUnlock,350);return}
  lockPendingOnResume=false;
  scheduleAppAutoLock()
}
function bioUnlock(){(async()=>{try{
      if(!S().bioId||!bioOK())return;
      if(isApk()){
        await nativeBio().verifyIdentity({reason:'فتح البرنامج',title:'فتح البرنامج',subtitle:'ضع إصبعك على المستشعر',negativeButtonText:'استخدام الرمز',useFallback:false,maxAttempts:3});
        completeUnlock();
        return
      }
      await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:b64d(S().bioId)}],userVerification:'required',timeout:60000}});
      completeUnlock()
    }catch(e){toast(bioErr(e,'unlock')+'. استخدم الرمز',true)}})()}
function privacySheet(){openSheet('الخصوصية ومكان حفظ البيانات',`<div class="card tile"><b class="blue">البيانات الأساسية</b><p class="small">تُحفظ سجلات المعرض والإعدادات محليًا على الجهاز، وتُرسل إلى قاعدة Firebase الخاصة بالمعرض عند تسجيل الدخول بالحساب المصرح وتوفر الاتصال، وفق آلية المزامنة وإدارة تعارض التعديلات.</p></div><div class="card"><b>الصور والمرفقات</b><p class="small mut">الصور والمستندات تحفظ في مخزن وسائط محلي منفصل لتقليل حجم قاعدة البيانات الرئيسية، ولا تُرفع ضمن مزامنة Firestore الحالية. النسخة الاحتياطية الكاملة JSON تجمع المرفقات المرتبطة بالسجلات عند إنشائها.</p></div><div class="card"><b>الحماية</b><p class="small mut">قفل التطبيق طبقة حماية لواجهة الاستخدام ولا يقوم بتشفير قاعدة البيانات المحلية. استخدم قفل شاشة الهاتف، ولا تشارك بيانات الدخول أو ملفات النسخ الاحتياطية.</p></div><p class="small mut">المزامنة تعتمد على الحساب المعتمد وقواعد أمان Firebase؛ وتظل بعض المرفقات محلية حتى يتم تطوير مزامنتها بشكل مستقل.</p>`) }
function aboutSheet(){openSheet('عن التطبيق',`<div class="center">${logo}<h3>${BRAND}</h3><p>نظام إدارة المعرض والأقساط — إصدار ${APP_VERSION}</p><p class="small mut">بيانات الموديل والشاسيه والموتور • تجميع متأخرات الزبون</p><b>${AG}</b><p><a href="${AGWA}" target="_blank" rel="noopener noreferrer">Wa.me/201141720035</a></p></div>`)}
let mediaDB=null,mediaFail=false,mediaCache=new Map();
function rememberMedia(id,dataUrl){if(!id||typeof dataUrl!=='string'||dataUrl.length>700000)return;if(mediaCache.has(id))mediaCache.delete(id);mediaCache.set(id,dataUrl);while(mediaCache.size>8)mediaCache.delete(mediaCache.keys().next().value)}
function mediaOpen(){return new Promise(res=>{
    if(mediaDB||mediaFail)return res(mediaDB);
    try{
      let q=indexedDB.open('nageh_media_v1',1);
      q.onupgradeneeded=e=>{let d=e.target.result;if(!d.objectStoreNames.contains('m'))d.createObjectStore('m')};
      q.onsuccess=e=>{mediaDB=e.target.result;mediaDB.onversionchange=()=>{try{mediaDB.close()}catch(_){/* no-op */}mediaDB=null;mediaCache.clear()};res(mediaDB)};
      q.onerror=()=>{mediaFail=true;res(null)};
      q.onblocked=()=>{mediaFail=true;res(null)}
    }catch(e){mediaFail=true;res(null)}
  })}
function mediaPutId(id,dataUrl){
  rememberMedia(id,dataUrl);
  return mediaOpen().then(d=>{
    if(d)return new Promise((res,rej)=>{
      let tx=d.transaction('m','readwrite');
      tx.objectStore('m').put(dataUrl,id);
      tx.oncomplete=()=>res(true);
      tx.onerror=()=>rej(tx.error)
    });
    db.media=db.media||{};
    db.media[id]=dataUrl;
    if(!save()){delete db.media[id];throw new Error('storage')}
    return true
  })
}
function mediaPut(dataUrl){let id=uid();return mediaPutId(id,dataUrl).then(()=>id)}
function mediaGet(id){
  if(!id)return Promise.resolve(null);
  if(mediaCache.has(id))return Promise.resolve(mediaCache.get(id));
  return mediaOpen().then(d=>{
    if(!d){let v=(db.media||{})[id]||null;if(v)rememberMedia(id,v);return v}
    return new Promise(res=>{
      let tx=d.transaction('m');
      let g=tx.objectStore('m').get(id);
      g.onsuccess=()=>{let v=g.result||null;if(v)rememberMedia(id,v);res(v)};
      g.onerror=()=>res(null)
    })
  })
}
async function migrateEmbeddedMediaToIndexedDB(){
  const embedded=db&&db.media;
  if(!embedded||typeof embedded!=='object'||!Object.keys(embedded).length||dbLoadFailed)return false;
  const entries=Object.entries(embedded).filter(([id,value])=>id&&safeRasterImageDataUrl(value));
  if(!entries.length)return false;
  const d=await mediaOpen();
  if(!d)return false;
  await new Promise((resolve,reject)=>{
    const tx=d.transaction('m','readwrite'),store=tx.objectStore('m');
    for(const [id,value] of entries)store.put(value,id);
    tx.oncomplete=resolve;
    tx.onerror=()=>reject(tx.error);
    tx.onabort=()=>reject(tx.error||new Error('تعذر نقل الصور إلى التخزين المنفصل'));
  });
  const previous=db.media;
  const movedIds=new Set(entries.map(([id])=>id));
  const remaining=Object.fromEntries(Object.entries(previous).filter(([id])=>!movedIds.has(id)));
  if(Object.keys(remaining).length)db.media=remaining;else delete db.media;
  if(!save()){
    db.media=previous;
    throw new Error('تعذر اعتماد فصل الصور؛ أُبقيت النسخة الأصلية داخل قاعدة البيانات');
  }
  return true;
}
function mediaDel(id){
  mediaCache.delete(id);
  return mediaOpen().then(d=>{
    if(d)return new Promise(res=>{
      let tx=d.transaction('m','readwrite');
      tx.objectStore('m').delete(id);
      tx.oncomplete=()=>res(true);
      tx.onerror=()=>res(false)
    });
    if(db.media){delete db.media[id];save()}
    return true
  })
}
function hydrateMedia(root){
  root=root||document;
  let imgs=[...root.querySelectorAll('img[data-media]')].filter(i=>!i.dataset.done);
  imgs.forEach(img=>{mediaGet(img.dataset.media).then(v=>{if(v&&safeRasterImageDataUrl(v)){img.src=v;img.dataset.done='1'}})});
  return imgs.length
}
function shrink(file,max=1000,q=.62){return new Promise((res,rej)=>{
    let objUrl='';
    const cleanup=()=>{if(objUrl){try{URL.revokeObjectURL(objUrl)}catch(_){}objUrl=''}};
    const drawToUrl=src=>{
      let img=new Image();
      img.onload=()=>{
        try{
          let iw=img.naturalWidth||img.width||1,ih=img.naturalHeight||img.height||1;
          let s=Math.min(1,max/Math.max(iw,ih)),c=document.createElement('canvas');
          c.width=Math.max(1,Math.round(iw*s));
          c.height=Math.max(1,Math.round(ih*s));
          let x=c.getContext('2d');
          x.fillStyle='#fff';
          x.fillRect(0,0,c.width,c.height);
          x.drawImage(img,0,0,c.width,c.height);
          let out=c.toDataURL('image/jpeg',q);
          c.width=0;c.height=0;
          cleanup();
          res(out)
        }catch(err){cleanup();rej(err)}
      };
      img.onerror=()=>{cleanup();rej(new Error('image'))};
      img.src=src
    };
    if(typeof URL!=='undefined'&&typeof URL.createObjectURL==='function'&&file){
      try{objUrl=URL.createObjectURL(file);drawToUrl(objUrl);return}catch(_){cleanup()}
    }
    let fr=new FileReader();
    fr.onload=()=>drawToUrl(fr.result);
    fr.onerror=()=>rej(new Error('read'));
    fr.readAsDataURL(file)
  })}
function pickImage(cb){
  let bg=document.createElement('div');
  bg.className='pickbg';
  bg.innerHTML='<div class="pickbox" dir="rtl"><b class="center">إضافة صورة</b><button class="btn full" id="pkCam">التقاط بالكاميرا</button><button class="btn out full" id="pkFile">اختيار من الملفات / المعرض</button><button class="mut full" id="pkX">إلغاء</button></div>';
  document.body.append(bg);
  let closed=false;
  const clearLockGuard=()=>{if(typeof window!=='undefined')window.__nagehSuppressLockUntil=0};
  const done=()=>{if(closed)return;closed=true;clearLockGuard();bg.remove()};
  bg.onclick=e=>{if(e.target===bg)done()};
  bg.querySelector('#pkX').onclick=done;
  let go2=cam=>{
    if(typeof window!=='undefined')window.__nagehSuppressLockUntil=Date.now()+180000;
    let inp=document.createElement('input');
    inp.type='file';
    inp.accept='image/*';
    if(cam)inp.setAttribute('capture','environment');else inp.multiple=true;
    inp.style.cssText='position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0';
    bg.append(inp);
    const hideBox=()=>{let box=bg.querySelector('.pickbox');if(box)box.style.display='none';bg.style.pointerEvents='none';bg.style.opacity='0'};
    inp.addEventListener('cancel',done);
    inp.onchange=async()=>{
      let fs=[...(inp.files||[])];
      hideBox();
      if(!fs.length){done();return}
      toast(fs.length>1?`جارٍ معالجة وحفظ ${fs.length} صور...`:'جارٍ معالجة وحفظ الصورة...');
      try{
        let savedCount=0;
        for(let f of fs){
          try{
            await new Promise(rs=>setTimeout(rs,40));
            let url=await shrink(f,1000,.62);
            let id=await mediaPut(url);
            await cb(id);
            savedCount++;
          }catch(e){
            toast('تعذر حفظ الصورة. جرّب صورة أصغر أو اختيارها من المعرض',true)
          }
        }
        if(savedCount>0)toast(savedCount>1?`تم حفظ ${savedCount} صور بنجاح`:'تم حفظ الصورة بنجاح');
      }finally{
        done()
      }
    };
    try{inp.click()}catch(e){done();toast('تعذر فتح الكاميرا أو المعرض؛ تأكد من أذونات التطبيق',true)}
  };
  bg.querySelector('#pkCam').onclick=()=>go2(true);
  bg.querySelector('#pkFile').onclick=()=>go2(false)
}
function photoJsArg(value) {
  const json = JSON.stringify(String(value ?? '')).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  return esc(json);
}
function safeRasterImageDataUrl(value) {
  return typeof value === 'string' && /^data:image\/(?:jpeg|jpg|png|webp);base64,[a-z0-9+/=\r\n]+$/i.test(value);
}
function photoTiles(ids,del){return (ids||[]).map(id=>`<div class="ph"><img data-media="${esc(id)}" alt="صورة" onclick="event.stopPropagation();viewPhoto(${photoJsArg(id)},${photoJsArg(del)})"></div>`).join('')}
function photoBox(ids,add,del){return `<div class="photos" id="photogrid">${photoTiles(ids,del)}<button class="phadd" onclick="event.stopPropagation();${add}()"><b style="font-size:19px">＋</b><small>إضافة صورة</small></button></div>`}
function photoSection(title,ids,add,del){return `<div class="card photo-section-compact"><div class="row between"><b class="mut">${title}</b><span class="small mut num-ltr" id="photocount">${(ids||[]).length} صورة</span></div>${photoBox(ids,add,del)}</div>`}
function refreshPhotoGrid(ids,add,del){
  let c=document.getElementById('photocount');
  if(c)c.textContent=(ids||[]).length+' صورة';
  let g=document.getElementById('photogrid');
  if(g)g.innerHTML=photoTiles(ids,del)+`<button class="phadd" onclick="event.stopPropagation();${add}()"><b style="font-size:19px">＋</b><small>إضافة صورة</small></button>`;
  hydrateMedia(document.getElementById('modal'))
}
function viewPhoto(id,del){mediaGet(id).then(v=>{
    if(!v)return toast('الصورة غير موجودة',true);
    if(!safeRasterImageDataUrl(v))return toast('صيغة الصورة غير آمنة أو غير مدعومة؛ لم يتم فتحها',true);
    const deleteAllowed = /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(String(del || ''));
    openSheet('صورة',`<img src="${v}" style="width:100%;border-radius:16px" alt="صورة"><div class="grid2" style="margin-top:12px">${btn('إرسال الصورة',`sharePhoto(${photoJsArg(id)})`,'good')}${btn('طباعة الصورة',`printPhoto(${photoJsArg(id)})`,'out')}</div>${deleteAllowed?`<div style="margin-top:10px">${btn('حذف الصورة',`confirmPhotoDelete(${photoJsArg(id)},${photoJsArg(del)})`,'bad full')}</div>`:''}${btn('إغلاق','closeSheet()','out full')}`)
  })}
function confirmPhotoDelete(id,del){
  const fn=String(del||'');
  if(!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(fn)||typeof window[fn]!=='function')return toast('تعذر التحقق من إجراء حذف الصورة',true);
  confirmBox('هل أنت متأكد من حذف هذه الصورة؟ لا يمكن التراجع بعد الحذف.','closeSheet();'+fn+'('+photoJsArg(id)+')')
}
async function sharePhoto(id){
  let v=await mediaGet(id);
  if(!v)return toast('الصورة غير موجودة',true);
  if(!safeRasterImageDataUrl(v))return toast('صيغة الصورة غير آمنة أو غير مدعومة؛ لم يتم إرسالها',true);
  try{
    let blob=await (await fetch(v)).blob();
    let mime=blob.type||'image/jpeg';
    let name='nageh-photo-'+Date.now()+'.'+(mime.includes('png')?'png':mime.includes('webp')?'webp':'jpg');
    let cap=window.Capacitor;
    let native=!!(cap&&cap.isNativePlatform&&cap.isNativePlatform());
    if(native&&cap.Plugins&&cap.Plugins.Share&&cap.Plugins.Filesystem){
      let dataUrl=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]||'');r.onerror=reject;r.readAsDataURL(blob)});
      if(!dataUrl)throw Error('تعذر تحويل الصورة');
      let saved=await cap.Plugins.Filesystem.writeFile({path:name,data:dataUrl,directory:'CACHE'});
      let uri=saved.uri||saved.path;
      if(!uri)throw Error('تعذر تجهيز ملف الصورة');
      await cap.Plugins.Share.share({title:'صورة من معرض الناجح',text:'صورة مرفقة',files:[uri],dialogTitle:'إرسال الصورة'});
      return
    }
    let file=new File([blob],name,{type:mime});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'صورة من معرض الناجح'});return}
    await download(blob,name,mime);
    toast('تم حفظ الصورة ويمكن إرفاقها في واتساب')
  }catch(e){if(!isShareCancelError(e))toast('تعذر إرسال الصورة: '+(e.message||e),true)}
}
function printPhoto(id){
  let w=createPrintPopup();
  if(!w)return toast('اسمح بفتح نافذة الطباعة');
  mediaGet(id).then(v=>{
    if(!v){w.close();return toast('الصورة غير موجودة',true)}
    if(!safeRasterImageDataUrl(v)){w.close();return toast('صيغة الصورة غير آمنة أو غير مدعومة؛ لم تتم طباعتها',true)}
    w.document.write('<!doctype html><html dir=rtl><meta charset=utf-8><title>طباعة صورة</title><style>body{margin:0;text-align:center}img{max-width:100%;max-height:95vh;object-fit:contain}@media print{@page{margin:8mm}}</style><img src="'+v+'" onload="setTimeout(()=>window.print(),300)">');
    w.document.close()
  })
}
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
function addCustomerPhotos(){pickImage(async id=>{let u=get('customers',cpid);if(!u)return;const old=(u.photos||[]).slice();u.photos=[...old,id];if(!save()){u.photos=old;return}render();toast('تم حفظ الصورة')})}
function delCustomerPhoto(id){let u=get('customers',cpid);if(!u)return;const old=(u.photos||[]).slice();u.photos=old.filter(x=>x!==id);if(!save()){u.photos=old;return}mediaDel(id);render()}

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
  pickImage(async id=>{const old=(c.docs||[]).slice();c.docs=[...old,id];if(!save()){c.docs=old;return}render();toast('تم حفظ صورة المستند')})
}
function delContractDoc(id){let c=con(cid);if(!c)return;const old=(c.docs||[]).slice();c.docs=old.filter(x=>x!==id);if(!save()){c.docs=old;return}mediaDel(id);render()}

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
function checkLocalDataHealth(){try{
    let raw=localStorage.getItem(KEY)||'';
    if(raw.length*2>3.8*1024*1024)setTimeout(()=>toast('تنبيه: حجم البيانات المحلية كبير، أنشئ نسخة احتياطية كاملة.',true),1200);
    for(let k of ['customers','guarantors','partners','contracts','cashMoves','suppliers','products','trustReceipts','tradeIns','logs','trash'])if(!Array.isArray(db[k])){db[k]=[];console.warn('Repaired data collection:',k)}
  }catch(e){console.warn('Data health check',e)}}
checkLocalDataHealth();
if(!dbLoadFailed&&db.media&&Object.keys(db.media).length)setTimeout(()=>migrateEmbeddedMediaToIndexedDB().catch(e=>{console.warn('Legacy media migration skipped',e);toast('تعذر فصل بعض الصور؛ احتفظ بنسخة احتياطية وراجع التخزين.',true)}),2200);
applyAppTheme(getAppTheme(),getAppDarkMode());
const favicon=document.createElement('link');
favicon.rel='icon';
favicon.type='image/png';
favicon.href='./logo.png';
document.head.append(favicon);
if(S().pinHash){lockPage();if(S().bioId&&bioOK())setTimeout(bioUnlock,400)}else render();
if(!S().firstSeen&&!S().pinHash){
  S().firstSeen=true;
  save();
  openSheet('حماية بياناتك',`<div class="center">${sym('cloud')}<p class="mut">يمكنك حفظ نسخة احتياطية من بياناتك واستعادتها عند الحاجة.</p></div>${btn('إدارة النسخ الاحتياطي','closeAll();backupSheet()','full')}<br><br><button class="mut full" onclick="closeAll()">لا، ربما لاحقاً</button>`,true)
}

(function(){
  let fix=()=>{if(document.getElementById('app')&&!document.querySelector('#app .credit[data-credit],.sheet .credit[data-credit]')&&!document.querySelector('.previewbg')){
      let d=document.createElement('div');
      d.className='fixedcredit';
      d.innerHTML=credit();
      document.getElementById('app').append(d)
    }};
  new MutationObserver(()=>{clearTimeout(window._cg);window._cg=setTimeout(fix,300)}).observe(document.body,{childList:true,subtree:true});
})();
setTimeout(()=>autoDailyBackup(false),1800);
if(dbLoadFailed)setTimeout(()=>openSheet('تعذر قراءة البيانات',`<p>البيانات المحفوظة تالفة، لذلك أوقفنا الحفظ حتى لا تُمسح. لا تحذف التطبيق. استعد نسخة احتياطية.</p>${btn('فتح النسخ الاحتياطي والاستعادة','backupSheet()','full')}<br><br>${btn('البدء ببيانات فارغة','confirmBox(\'ستبدأ من الصفر. هل أنت متأكد؟\',\'dbLoadFailed=false;save();closeAll();render()\')','out full')}`),600);
document.addEventListener('visibilitychange',()=>{
  handleLockVisibility();
  if(document.hidden){window.nagehFlushLocalMirror&&window.nagehFlushLocalMirror();autoDailyBackup(false,true)}
});
window.addEventListener('pagehide',()=>{
  if(S().pinHash&&S().lockOnBackground!==false)lockPendingOnResume=true;
  clearTimeout(lockIdleTimer);
  window.nagehFlushLocalMirror&&window.nagehFlushLocalMirror();
  autoDailyBackup(false,true)
});
['pointerdown','keydown','touchstart','click'].forEach(ev=>document.addEventListener(ev,appActivity,{passive:true,capture:true}));
window.addEventListener('pageshow',()=>{if(!document.hidden)handleLockVisibility()});
scheduleAppAutoLock();

// توحيد الأرقام 0-9 في كل البرنامج: المعروض والمكتوب والملصوق.
(function(){
  const HAS=/[٠-٩۰-۹٫٬]/;
  const latin=v=>toLatinDigits(v).replace(/٫/g,'.').replace(/٬/g,'');
  const numeric=el=>el.dataset&&el.dataset.num==='1';
  const clean=el=>{
    if(!['INPUT','TEXTAREA'].includes(el.tagName)||['file','checkbox','radio','password','date','color'].includes(el.type))return;
    let v=el.value;
    if(numeric(el))v=latin(v).replace(/[^0-9.\-]/g,''); else v=toLatinDigits(v);
    if(v!==el.value){
      const s=el.selectionStart;
      el.value=v;
      try{el.setSelectionRange(s,s)}catch(_){/* selection unsupported for input type */}
    }
  };
  const fix=el=>{
    if(el.nodeType===3){
      const t=el.nodeValue;
      if(HAS.test(t)&&/[٠-٩۰-۹]/.test(t)&&!['SCRIPT','STYLE','TEXTAREA'].includes(el.parentNode?.tagName))el.nodeValue=toLatinDigits(t);
      return
    }
    if(el.nodeType!==1)return;
    if(el.tagName==='INPUT'){
      // خانة number تعرض أرقاماً هندية مع اللغة العربية وتحذف المكتوب بها، لذلك نحولها إلى خانة نصية بلوحة أرقام.
      if(el.type==='number'){const v=el.value;el.type='text';el.inputMode='decimal';el.dataset.num='1';el.value=v}
      if(el.type==='date'||numeric(el)){el.lang='en-GB';el.dir='ltr';el.style.textAlign='right'}
      clean(el);
    }
    if(el.placeholder&&/[٠-٩۰-۹]/.test(el.placeholder))el.placeholder=toLatinDigits(el.placeholder);
    el.childNodes.forEach(fix);
  };
  document.addEventListener('input',e=>{if(e.target&&'value' in e.target)clean(e.target)},true);
  if(document.body){
    fix(document.body);
    new MutationObserver(list=>{for(const x of list){if(x.type==='characterData')fix(x.target);else x.addedNodes.forEach(fix)}}).observe(document.body,{childList:true,subtree:true,characterData:true})
  }
})();

// حجم العرض: عادي / كبير / أكبر
const FONT_SCALES=[['1','عادي'],['1.1','كبير'],['1.2','أكبر']];
function getFontScale(){try{const v=localStorage.getItem('nageh_font_scale_v1');return FONT_SCALES.some(x=>x[0]===v)?v:'1'}catch(_){return '1'}}
function setFontScale(v){
  try{localStorage.setItem('nageh_font_scale_v1',v)}catch(_){/* localStorage unavailable */}
  document.documentElement.style.zoom=getFontScale();
  render();
  toast('تم تغيير حجم العرض')
}
function fontScalePicker(){return `<div class="card"><b>حجم الخط والعرض</b><div class="tabs">${FONT_SCALES.map(([v,n])=>`<button class="chip ${getFontScale()===v?'on':''}" onclick="setFontScale('${v}')">${n}</button>`).join('')}</div></div>`}

/* =====================================================================
 * Nageh Showroom v2.12.0 — Core Fixes & 5 Major Feature Additions
 * 1) Multi-Wallet Treasury & Internal Transfers
 * 2) Chassis/Motor Scanner, Stocktake & Pure-SVG Code-39 Barcode Labels
 * 3) 5-Stage Paperwork & Licensing Pipeline
 * 4) Real Profit & Loss (P&L) Report + 6-Month SVG Comparison Chart
 * 5) Quick Installment Quote Calculator & Daily WhatsApp Collection Queue
 * + Storage Health Breakdown & Safe Log Trimming
 * ===================================================================== */

// ---------- Storage Health Breakdown & Safe Log Trim ----------
function storageUsageBreakdown() {
  let raw = '';
  try { raw = localStorage.getItem(KEY) || JSON.stringify(db || {}); } catch (_) { raw = ''; }
  const totalBytes = raw.length * 2; // UTF-16 approximate size in WebView localStorage
  const logsBytes = (() => { try { return JSON.stringify(db.logs || []).length * 2; } catch (_) { return 0; } })();
  const trashBytes = (() => { try { return JSON.stringify(db.trash || []).length * 2; } catch (_) { return 0; } })();
  let photoBytes = 0;
  try {
    const m = raw.match(/data:image\/[^"]+/g) || [];
    photoBytes = m.reduce((s, x) => s + x.length * 2, 0);
  } catch (e) { console.warn('Storage measurement skipped', e); }
  const dataBytes = Math.max(0, totalBytes - logsBytes - trashBytes - photoBytes);
  const limitBytes = 5 * 1024 * 1024;
  const pct = Math.min(100, Math.round((totalBytes / limitBytes) * 100));
  return { totalBytes, dataBytes, photoBytes, logsBytes, trashBytes, limitBytes, pct, logsCount: (db.logs || []).length, trashCount: (db.trash || []).length };
}
function fmtKB(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  return Math.max(0, Math.round(bytes / 1024)) + ' KB';
}
function storageHealthCard() {
  const s = storageUsageBreakdown();
  const barCls = s.pct >= 80 ? 'is-danger' : s.pct >= 60 ? 'is-warn' : 'is-ok';
  return `<div class="card v212-storage-card">
    <div class="row between"><b>مساحة التخزين المحلي المستخدمة</b><b class="${s.pct >= 80 ? 'red' : s.pct >= 60 ? 'orange' : 'green'}">${fmtKB(s.totalBytes)} (${s.pct}%)</b></div>
    <div class="v212-meter"><span class="${barCls}" style="width:${Math.max(2, s.pct)}%"></span></div>
    <div id="originStorageEstimate" class="small mut" style="margin-top:5px">سيظهر تقدير مساحة التطبيق الكلية عند دعم المتصفح له.</div>
    <div class="grid2 small" style="margin-top:8px">
      <div>بيانات المعرض: <b>${fmtKB(s.dataBytes)}</b></div>
      <div>الصور المصغّرة: <b>${fmtKB(s.photoBytes)}</b></div>
      <div>سجل العمليات (${s.logsCount}): <b>${fmtKB(s.logsBytes)}</b></div>
      <div>سلة المحذوفات (${s.trashCount}): <b>${fmtKB(s.trashBytes)}</b></div>
    </div>
    ${s.logsCount > 200 ? `<div style="margin-top:10px">${btn('تنظيف السجلات القديمة (الاحتفاظ بآخر 200 سجل)', 'trimOldLogsPrompt()', 'out small full')}</div>` : ''}
  </div>`;
}
async function refreshOriginStorageEstimate(){
  const el=document.getElementById('originStorageEstimate');
  if(!el)return;
  try{
    if(!navigator.storage||typeof navigator.storage.estimate!=='function'){
      el.textContent='قياس مساحة IndexedDB غير متاح في هذا المتصفح؛ التفصيل أعلاه يخص LocalStorage فقط.';
      return;
    }
    const estimate=await navigator.storage.estimate();
    if(!el.isConnected)return;
    const usage=Number(estimate.usage||0),quota=Number(estimate.quota||0);
    el.textContent=quota?`الاستخدام الكلي للتطبيق (يشمل الصور وIndexedDB): ${fmtKB(usage)} من ${fmtKB(quota)} — ${Math.min(100,Math.round(usage/quota*100))}%`:`الاستخدام الكلي للتطبيق: ${fmtKB(usage)} (السعة غير محددة)`;
  }catch(e){el.textContent='تعذر قياس مساحة التخزين الكلية؛ لم تتأثر البيانات.'}
}
function trimOldLogsPrompt() {
  const count = (db.logs || []).length;
  if (count <= 200) return toast('سجل العمليات خفيف بالفعل ولا يحتاج تنظيفًا');
  confirmBox(`سيتم حذف ${count - 200} سجلًا قديمًا من سجل العمليات فقط (دون المساس بأي فاتورة أو عقد أو حركة مالية) والاحتفاظ بآخر 200 سجل. هل تريد المتابعة؟`, 'trimOldLogs()');
}
function trimOldLogs() {
  if (!Array.isArray(db.logs) || db.logs.length <= 200) { closeSheet(); return toast('لا توجد سجلات زائدة'); }
  const oldLogs = db.logs.slice();
  db.logs = db.logs.slice(0, 200);
  if (!save()) { db.logs = oldLogs; return toast('تعذر حفظ التنظيف', true); }
  closeAll();
  backupSheet();
  toast(`تم حذف ${oldLogs.length - 200} سجلًا قديمًا وتوفير المساحة`);
}

// ---------- 1) Multi-Wallet Treasury & Internal Transfers ----------
function walletSummaryRows() {
  const moves = Array.isArray(db.cashMoves) ? db.cashMoves : [];
  const tm = today();
  return PAYMENT_METHODS.map(method => {
    let inc = 0, out = 0, todayIn = 0, todayOut = 0, count = 0;
    for (const x of moves) {
      if (cashMoveMethod(x) !== method) continue;
      count++;
      const amt = N(x.amount);
      if (x.type === 'in') { inc += amt; if (x.date === tm) todayIn += amt; }
      else { out += amt; if (x.date === tm) todayOut += amt; }
    }
    return { method, inc: r(inc), out: r(out), balance: r(inc - out), todayIn: r(todayIn), todayOut: r(todayOut), count };
  });
}
function walletBalance(method) {
  const target = normalizePaymentMethod(method);
  const row = walletSummaryRows().find(w => w.method === target);
  return row ? row.balance : 0;
}
function filterCashByWallet(method) {
  if (typeof cashMethodFilter !== 'undefined') cashMethodFilter = cashMethodFilter === method ? 'الكل' : method;
  else {
    const sel = document.querySelector('select[onchange*="cashMethod"]');
    if (sel) { sel.value = sel.value === method ? 'الكل' : method; sel.dispatchEvent(new Event('change')); return; }
  }
  render();
}
function renderWalletCards() {
  const rows = walletSummaryRows();
  const icons = { 'نقدي': 'money', 'تحويل كاش': 'phone', 'تحويل انستا': 'refresh', 'تحويل بنكي': 'wallet' };
  const activeMethod = typeof cashMethodFilter !== 'undefined' ? cashMethodFilter : '';
  return `<section class="v212-wallet-wrap">
    <div class="cash-section-heading"><div><b>أرصدة الخزن والحسابات</b><small>كل طريقة دفع برصيد منفصل — اضغط للتصفية</small></div><button class="chip soft small" onclick="walletTransferForm()">${I('swap')}<span>تحويل داخلي</span></button></div>
    <div class="v212-wallet-grid">${rows.map(w => {
      const cls = w.balance > 0 ? 'green' : w.balance < 0 ? 'red' : 'mut';
      const isOn = activeMethod === w.method;
      return `<button type="button" class="v212-wallet-card ${isOn ? 'is-active' : ''}" onclick="filterCashByWallet('${esc(w.method)}')">
        <div class="row between"><span class="v212-wallet-ico">${I(icons[w.method] || 'wallet')}</span><small class="mut">${w.count} حركة</small></div>
        <div class="v212-wallet-name">${esc(w.method)}</div>
        <b class="v212-wallet-bal ${cls}">${fmt(w.balance)} <small>${esc(S().currency)}</small></b>
        <div class="v212-wallet-today">اليوم: <span class="green">+${fmt(w.todayIn)}</span> / <span class="red">−${fmt(w.todayOut)}</span></div>
      </button>`;
    }).join('')}</div>
  </section>`;
}
function walletTransferForm(defaultFrom = 'نقدي') {
  const from = normalizePaymentMethod(defaultFrom);
  const to = PAYMENT_METHODS.find(m => m !== from) || 'تحويل كاش';
  openSheet('تحويل داخلي بين الخزن', `<div class="tile small mut">انقل مبلغًا بين خزنتين (مثلاً من النقدي إلى فودافون كاش أو البنك). يسجل التطبيق قيد صرف وقيد إيراد مرتبطين معًا بحيث يظل إجمالي رصيد المعرض ثابتًا ودقيقًا.</div>
    <label class="field"><span>من خزنة</span><select id="wtFrom" onchange="document.getElementById('wtFromBal').textContent=fmt(walletBalance(this.value))">${PAYMENT_METHODS.map(v => `<option value="${v}" ${v === from ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <div class="small mut" style="margin:-6px 2px 8px">الرصيد المتاح في المصدر: <b id="wtFromBal" class="blue">${fmt(walletBalance(from))}</b> ${esc(S().currency)}</div>
    <label class="field"><span>إلى خزنة</span><select id="wtTo">${PAYMENT_METHODS.map(v => `<option value="${v}" ${v === to ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    ${field('wtAmount', 'المبلغ المحوّل', '', 'number', 'المبلغ المحوّل')}
    ${field('wtDate', 'تاريخ التحويل', today(), 'date', 'التاريخ')}
    ${field('wtNote', 'ملاحظات (اختياري)', '', 'textarea', 'ملاحظات')}
    ${btn('تنفيذ التحويل بين الخزن', 'saveWalletTransfer()', 'full')}`);
}
function saveWalletTransfer() {
  const from = normalizePaymentMethod(V('wtFrom'));
  const to = normalizePaymentMethod(V('wtTo'));
  const amount = r(N(V('wtAmount')));
  const date = V('wtDate') || today();
  const note = V('wtNote').trim();
  if (from === to) return toast('اختر خزنتين مختلفتين للتحويل', true);
  if (amount <= 0) return toast('أدخل مبلغًا صحيحًا أكبر من صفر', true);
  const transferId = 'wt_' + uid();
  const now = new Date().toISOString();
  const oldCash = (db.cashMoves || []).slice();
  db.cashMoves = db.cashMoves || [];
  db.cashMoves.push({
    id: uid(), type: 'out', sourceType: 'walletTransfer', sourceId: transferId, transferId,
    title: `تحويل من ${from} إلى ${to}`, category: 'تحويل داخلي',
    amount, date, method: from, notes: methodNote(from, note || `تحويل إلى ${to}`), created: now
  });
  db.cashMoves.push({
    id: uid(), type: 'in', sourceType: 'walletTransfer', sourceId: transferId, transferId,
    title: `استلام تحويل من ${from} إلى ${to}`, category: 'تحويل داخلي',
    amount, date, method: to, notes: methodNote(to, note || `تحويل من ${from}`), created: now
  });
  if (!save()) { db.cashMoves = oldCash; return toast('تعذر حفظ التحويل', true); }
  log('تحويل بين الخزن', `${from} ← ${to}${note ? ' — ' + note : ''}`, amount, 'الخزينة');
  closeAll();
  render();
  toast(`تم تحويل ${fmt(amount)} ${S().currency} من ${from} إلى ${to}`);
}
function deleteWalletTransfer(transferId) {
  const matches = (db.cashMoves || []).filter(x => x.sourceType === 'walletTransfer' && String(x.sourceId || x.transferId || x.id) === String(transferId));
  if (!matches.length) return toast('التحويل غير موجود', true);
  confirmBox(`هل تريد حذف طرفي التحويل الداخلي معًا (${fmt(matches[0].amount)} ${esc(S().currency)})؟ سيتم حفظهما في سلة المحذوفات.`, `confirmDeleteWalletTransfer('${esc(transferId)}')`);
}
function confirmDeleteWalletTransfer(transferId) {
  const matches = (db.cashMoves || []).filter(x => x.sourceType === 'walletTransfer' && String(x.sourceId || x.transferId || x.id) === String(transferId));
  if (!matches.length) return closeSheet();
  const oldCash = (db.cashMoves || []).slice(), oldTrash = (db.trash || []).slice();
  db.trash = db.trash || [];
  db.trash.unshift({ id: uid(), k: 'cashMoves', x: matches[0], cash: matches.slice(1), date: today() });
  db.cashMoves = (db.cashMoves || []).filter(x => !(x.sourceType === 'walletTransfer' && String(x.sourceId || x.transferId || x.id) === String(transferId)));
  if (!save()) { db.cashMoves = oldCash; db.trash = oldTrash; return toast('تعذر حذف التحويل', true); }
  log('حذف تحويل بين الخزن', matches[0].title || '', -N(matches[0].amount), 'الخزينة');
  closeAll();
  render();
  toast('تم حذف طرفي التحويل الداخلي بنجاح');
}

// ---------- 2) Code-39 Barcode SVG, Camera Scanner & Quick Stocktake ----------
const CODE39_MAP = {
  '0':'nnnwwnwnn','1':'wnnwnnnnw','2':'nnwwnnnnw','3':'wnwwnnnnn','4':'nnnwwnnnw','5':'wnnwwnnnn','6':'nnwwwnnnn','7':'nnnwnnwnw','8':'wnnwnnwnn','9':'nnwwnnwnn',
  'A':'wnnnnwnnw','B':'nnwnnwnnw','C':'wnwnnwnnn','D':'nnnnwwnnw','E':'wnnnwwnnn','F':'nnwnwwnnn','G':'nnnnnwwnw','H':'wnnnnwwnn','I':'nnwnnwwnn','J':'nnnnwwwnn',
  'K':'wnnnnnnww','L':'nnwnnnnww','M':'wnwnnnnwn','N':'nnnnwnnww','O':'wnnnwnnwn','P':'nnwnwnnwn','Q':'nnnnnnwww','R':'wnnnnnwwn','S':'nnwnnnwwn','T':'nnnnwnwwn',
  'U':'wwnnnnnnw','V':'nwwnnnnnw','W':'wwwnnnnnn','X':'nwnnwnnnw','Y':'wwnnwnnnn','Z':'nwwnwnnnn','-':'nwnnnnwnw','.':'wwnnnnwnn',' ':'nwwnnnwnn','*':'nwnnwnwnn',
  '$':'nwnwnwnnn','/':'nwnwnnnwn','+':'nwnnnwnwn','%':'nnnwnwnwn'
};
function normalizeBarcodeText(text) {
  return String(text || '').toUpperCase().replace(/[^0-9A-Z\-. $/+%]/g, '').trim();
}
function renderBarcodeSvg(text, height = 56) {
  const clean = normalizeBarcodeText(text);
  if (!clean) return '';
  const encoded = `*${clean}*`;
  const narrow = 2, wide = 5, gap = 2;
  let x = 8, rects = '';
  for (let i = 0; i < encoded.length; i++) {
    const pattern = CODE39_MAP[encoded[i]];
    if (!pattern) continue;
    for (let j = 0; j < pattern.length; j++) {
      const w = pattern[j] === 'w' ? wide : narrow;
      if (j % 2 === 0) rects += `<rect x="${x}" y="4" width="${w}" height="${height}" fill="#071912"/>`;
      x += w;
    }
    x += gap;
  }
  const totalW = x + 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${height + 24}" width="100%" style="max-width:360px;height:auto;background:#fff;border-radius:8px" role="img" aria-label="باركود ${esc(clean)}">${rects}<text x="${totalW / 2}" y="${height + 19}" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#071912">${esc(clean)}</text></svg>`;
}
function unitBarcodeLabel(id) {
  const u = unitById(id);
  if (!u) return toast('الوحدة غير موجودة', true);
  const code = normalizeBarcodeText(u.chassisNumber || u.engineNumber || u.id);
  const prodName = get('products', u.productId)?.name || u.productName || 'وحدة';
  const html = `<div class="v212-label-box">
    <div class="v212-label-brand">معرض الناجح</div>
    <div class="v212-label-prod">${esc(prodName)}${u.model ? ' — ' + esc(u.model) : ''}</div>
    <div class="v212-label-code">${renderBarcodeSvg(code, 64)}</div>
    <div class="v212-label-meta">
      <div>الشاسيه: <b>${esc(u.chassisNumber || '—')}</b></div>
      <div>الموتور: <b>${esc(u.engineNumber || '—')}</b></div>
      ${u.color ? `<div>اللون: <b>${esc(u.color)}</b></div>` : ''}
      ${u.expectedSalePrice ? `<div>السعر المتوقع: <b>${fmt(u.expectedSalePrice)} ${esc(S().currency)}</b></div>` : ''}
    </div>
  </div>`;
  openSheet('ملصق باركود الوحدة', `${html}<div style="margin-top:12px" class="grid2">${btn('طباعة الملصق', `printUnitBarcodeLabel('${esc(u.id)}')`, 'full')}${btn('نسخ رقم الشاسيه', `copySimpleText('${esc(u.chassisNumber || u.engineNumber || u.id)}')`, 'out full')}</div>`);
}
function copySimpleText(t) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(String(t)).then(() => toast('تم النسخ')).catch(() => toast('تعذر النسخ', true));
  else toast('النسخ غير مدعوم على هذا الجهاز', true);
}
function printUnitBarcodeLabel(id) {
  const u = unitById(id);
  if (!u) return;
  const code = normalizeBarcodeText(u.chassisNumber || u.engineNumber || u.id);
  const prodName = get('products', u.productId)?.name || u.productName || 'وحدة';
  const docHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ملصق ${esc(code)}</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;margin:16px;display:flex;justify-content:center}.lbl{border:2px solid #065F46;border-radius:10px;padding:14px 18px;width:300px;text-align:center}.b{font-weight:800;font-size:17px;color:#065F46}.p{margin:4px 0 8px;font-size:13px;color:#334155}.m{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:11px;margin-top:8px;text-align:right}</style></head><body><div class="lbl"><div class="b">معرض الناجح</div><div class="p">${esc(prodName)}${u.model ? ' — ' + esc(u.model) : ''}</div>${renderBarcodeSvg(code, 58)}<div class="m"><div>الشاسيه: <b>${esc(u.chassisNumber || '—')}</b></div><div>الموتور: <b>${esc(u.engineNumber || '—')}</b></div><div>اللون: <b>${esc(u.color || '—')}</b></div><div>الحالة: <b>${u.status === 'sold' ? 'مباعة' : 'متاحة'}</b></div></div></div></body></html>`;
  if (typeof showPrintDocument === 'function') showPrintDocument(docHtml, `ملصق ${code}`);
  else window.print();
}

let __nagehScanStream = null;
let __nagehScanTimer = null;
function stopActiveScanner() {
  if (__nagehScanTimer) { clearInterval(__nagehScanTimer); __nagehScanTimer = null; }
  if (__nagehScanStream) {
    try { __nagehScanStream.getTracks().forEach(t => t.stop()); } catch (e) { console.warn('Scanner stop failed', e); }
    __nagehScanStream = null;
  }
}
function findUnitByCode(code) {
  const q = globalSearchNorm(code).replace(/\s+/g, '');
  if (!q) return null;
  const units=db.productUnits||[];
  const compact=value=>globalSearchNorm(value).replace(/\s+/g,'');
  return units.find(u=>compact(u.chassisNumber)===q||compact(u.engineNumber)===q||compact(u.id)===q)
    ||units.find(u=>compact(u.chassisNumber).includes(q)||compact(u.engineNumber).includes(q))||null;
}
function openQuickChassisScan() {
  openChassisScanner(code => {
    const u = findUnitByCode(code);
    if (!u) return toast(`لم يتم العثور على وحدة مطابقة للرقم: ${code}`, true);
    closeAll();
    productUnitMenu(u.id);
    toast(`تم العثور على الوحدة: ${u.chassisNumber || u.engineNumber}`);
  }, 'البحث السريع عن وحدة بالكاميرا أو الرقم');
}
function openChassisScanner(onResult, title = 'مسح رقم الشاسيه / الباركود') {
  stopActiveScanner();
  window.__nagehScanCallback = onResult;
  const hasDetector = typeof window.BarcodeDetector === 'function';
  const hasCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  openSheet(title, `<div class="v212-scan-box">
    ${hasDetector && hasCam
      ? `<video id="v212ScanVideo" autoplay playsinline muted class="v212-scan-video"></video><div class="small mut center" id="v212ScanStatus">جارٍ تشغيل الكاميرا… وجّهها نحو الباركود أو QR</div>`
      : `<div class="tile small mut center">المسح المباشر بالكاميرا غير متاح على هذا المتصفح/النظام؛ يمكنك إدخال رقم الشاسيه أو الموتور يدويًا أو باستخدام قارئ الباركود الخارجي فورًا.</div>`}
    <div style="margin-top:10px">${field('v212ScanManual', 'رقم الشاسيه أو الموتور', '', 'text', 'أو اكتب / الصق الرقم هنا')}</div>
    <div class="grid2">${btn('تأكيد الرقم', 'submitManualScan()', 'full')}${btn('إغلاق الكاميرا', 'stopActiveScanner();closeSheet()', 'out full')}</div>
  </div>`);
  const inp = document.getElementById('v212ScanManual');
  if (inp) {
    inp.focus();
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitManualScan(); } });
  }
  if (hasDetector && hasCam) startCameraBarcodeLoop();
}
function submitManualScan() {
  const code = String(V('v212ScanManual') || '').trim();
  if (!code) return toast('أدخل رقم الشاسيه أو الموتور أولاً', true);
  stopActiveScanner();
  const cb = window.__nagehScanCallback;
  if (typeof cb === 'function') cb(code);
}
async function startCameraBarcodeLoop() {
  const video = document.getElementById('v212ScanVideo');
  const status = document.getElementById('v212ScanStatus');
  if (!video) return;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    __nagehScanStream = stream;
    video.srcObject = stream;
    await video.play();
    const detector = new window.BarcodeDetector({ formats: ['code_128', 'code_39', 'ean_13', 'ean_8', 'qr_code', 'codabar'] });
    if (status) status.textContent = 'الكاميرا جاهزة — وجّهها نحو الباركود';
    __nagehScanTimer = setInterval(async () => {
      if (!document.getElementById('v212ScanVideo')) { stopActiveScanner(); return; }
      try {
        const codes = await detector.detect(video);
        if (codes && codes.length && codes[0].rawValue) {
          const val = String(codes[0].rawValue).trim();
          stopActiveScanner();
          const cb = window.__nagehScanCallback;
          if (typeof cb === 'function') cb(val);
        }
      } catch (e) { console.debug('Barcode frame skipped', e); }
    }, 350);
  } catch (e) {
    if (status) status.textContent = 'تعذر فتح الكاميرا — استخدم الإدخال اليدوي بالأسفل.';
  }
}

// Persistent Stocktake Session
const STOCKTAKE_KEY = 'nageh_stocktake_v1';
function loadStocktakeList() { try { const a = JSON.parse(localStorage.getItem(STOCKTAKE_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (_) { return []; } }
function saveStocktakeList(list) { try { localStorage.setItem(STOCKTAKE_KEY, JSON.stringify(list)); } catch (e) { console.warn('Stocktake save failed', e); } }
function stocktakeClassify() {
  const scanned = loadStocktakeList();
  const inStockUnits = (db.productUnits || []).filter(isUnitInStock);
  const foundIds = new Set();
  const matched = [], soldScanned = [], unknown = [];
  for (const item of scanned) {
    const u = findUnitByCode(item.code);
    if (!u) unknown.push(item);
    else if (isUnitInStock(u)) {
      if (!foundIds.has(u.id)) { foundIds.add(u.id); matched.push({ item, u }); }
    } else soldScanned.push({ item, u });
  }
  const missing = inStockUnits.filter(u => !foundIds.has(u.id));
  return { scanned, inStockUnits, matched, missing, soldScanned, unknown };
}
function addStocktakeCode(raw) {
  const code = String(raw || '').trim();
  if (!code) return toast('أدخل رقم الشاسيه أو الموتور', true);
  const list = loadStocktakeList();
  const norm = code.toLowerCase().replace(/\s+/g, '');
  if (list.some(x => x.code.toLowerCase().replace(/\s+/g, '') === norm)) return toast('تم مسح هذا الرقم بالفعل في الجرد الحالي');
  list.unshift({ code, at: new Date().toISOString() });
  saveStocktakeList(list);
  const u = findUnitByCode(code);
  if (!u) toast(`رقم غير مسجل: ${code}`, true);
  else if (!isUnitInStock(u)) toast(`تنبيه: الوحدة مسجلة كمباعة! (${u.chassisNumber || code})`, true);
  else toast(`تمت مطابقة الوحدة: ${u.chassisNumber || u.engineNumber}`);
  if (view === 'stocktake') render();
}
function removeStocktakeCode(code) {
  const list = loadStocktakeList().filter(x => x.code !== code);
  saveStocktakeList(list); render();
}
function clearStocktakeSession() {
  saveStocktakeList([]); closeSheet(); render(); toast('تم بدء جلسة جرد جديدة');
}
function stocktakePage() {
  ensureUnitInventoryMigration();
  const st = stocktakeClassify();
  const unitName = u => `${esc(get('products', u.productId)?.name || u.productName || 'وحدة')} — ${esc(u.chassisNumber || u.engineNumber || u.id)}`;
  page(header('الجرد الفعلي والباركود', ib('camera', `openChassisScanner(c=>{closeSheet();addStocktakeCode(c);},'مسح وحدة للجرد')`, 'مسح بالكاميرا') + ib('printer', 'printStocktakeReport()', 'طباعة المحضر'), "go('units')"),
    `<section class="v212-hero">
      <div class="row between"><div><small>جلسة الجرد الحالية</small><h2>${st.matched.length} / ${st.inStockUnits.length} <span>وحدة مطابقة</span></h2><p>امسح رقم الشاسيه أو الموتور بالكاميرا أو اكتبه لإجراء جرد فوري.</p></div><div class="cash-hero-mark">${I('box')}</div></div>
      <div class="grid2" style="margin-top:10px">
        ${btn('مسح بالكاميرا', `openChassisScanner(c=>{closeSheet();addStocktakeCode(c);},'مسح وحدة للجرد')`, 'full')}
        ${btn('جرد جديد (مسح القائمة)', `confirmBox('هل تريد تصفير الجلسة الحالية وبدء جرد جديد؟','clearStocktakeSession()')`, 'out full')}
      </div>
    </section>
    <div class="card">
      <div class="row" style="gap:8px"><input id="stInput" class="search" style="margin:0;flex:1" placeholder="اكتب رقم الشاسيه أو الموتور ثم Enter" onkeydown="if(event.key==='Enter'){addStocktakeCode(this.value);this.value='';}"><button class="btn" onclick="let i=document.getElementById('stInput');addStocktakeCode(i.value);i.value=''">إضافة</button></div>
    </div>
    <div class="grid2">
      ${stat('مطابق وموجود', st.matched.length, 'green')}
      ${stat('ناقص / لم يُمسح', st.missing.length, st.missing.length ? 'red' : 'green')}
      ${stat('ممسوح لكن مباع', st.soldScanned.length, st.soldScanned.length ? 'orange' : 'mut')}
      ${stat('غير مسجل بالنظام', st.unknown.length, st.unknown.length ? 'red' : 'mut')}
    </div>
    ${st.missing.length ? `<div class="card"><b class="red">وحدات متاحة في النظام ولم تُمسح (${st.missing.length})</b>${st.missing.slice(0, 60).map(u => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${unitName(u)}</span><button class="chip soft small" onclick="addStocktakeCode('${esc(u.chassisNumber || u.engineNumber || u.id)}')">تأكيد وجودها</button></div>`).join('')}</div>` : `<div class="card center green"><b>ممتاز! كل الوحدات المتاحة مطابقة وموجودة.</b></div>`}
    ${st.soldScanned.length ? `<div class="card"><b class="orange">تنبيه: وحدات ممسوحة لكنها مسجلة كمباعة (${st.soldScanned.length})</b>${st.soldScanned.map(x => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${unitName(x.u)} (${esc(x.u.soldTo || '—')})</span><button class="ic" onclick="removeStocktakeCode('${esc(x.item.code)}')">${I('close')}</button></div>`).join('')}</div>` : ''}
    ${st.unknown.length ? `<div class="card"><b class="red">أرقام غير مسجلة في النظام (${st.unknown.length})</b>${st.unknown.map(x => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${esc(x.code)}</span><button class="ic" onclick="removeStocktakeCode('${esc(x.code)}')">${I('close')}</button></div>`).join('')}</div>` : ''}
    ${st.matched.length ? `<div class="card"><b class="green">تم التحقق منها (${st.matched.length})</b>${st.matched.slice(0, 60).map(x => `<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span>${unitName(x.u)}</span><button class="ic" onclick="removeStocktakeCode('${esc(x.item.code)}')">${I('close')}</button></div>`).join('')}</div>` : ''}`);
}
function printStocktakeReport() {
  const st = stocktakeClassify();
  const rowsHtml = (arr, fn) => arr.length ? arr.map((x, i) => `<tr><td>${i + 1}</td>${fn(x)}</tr>`).join('') : '<tr><td colspan="4" style="text-align:center;color:#777">لا يوجد</td></tr>';
  const docHtml = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>محضر الجرد الفعلي</title><style>body{font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;padding:18px;color:#172033}h1,h2{color:#065F46}table{width:100%;border-collapse:collapse;margin:10px 0 18px}th,td{border:1px solid #cbd5e1;padding:6px 8px;font-size:12px}th{background:#f1f5f9}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.box{border:1px solid #cbd5e1;border-radius:8px;padding:10px;text-align:center}</style></head><body><h1>محضر الجرد الفعلي — معرض الناجح</h1><p>التاريخ: ${dateStr(today())}</p><div class="grid"><div class="box"><div>المتاح بالنظام</div><b>${st.inStockUnits.length}</b></div><div class="box"><div>مطابق</div><b>${st.matched.length}</b></div><div class="box"><div>ناقص</div><b>${st.missing.length}</b></div><div class="box"><div>غير مسجل</div><b>${st.unknown.length}</b></div></div><h2>1) الوحدات الناقصة (${st.missing.length})</h2><table><thead><tr><th>#</th><th>المادة</th><th>الشاسيه</th><th>الموتور</th></tr></thead><tbody>${rowsHtml(st.missing, u => `<td>${esc(get('products', u.productId)?.name || u.productName || '')}</td><td>${esc(u.chassisNumber || '—')}</td><td>${esc(u.engineNumber || '—')}</td>`)}</tbody></table><h2>2) الوحدات المطابقة (${st.matched.length})</h2><table><thead><tr><th>#</th><th>المادة</th><th>الشاسيه</th><th>الموتور</th></tr></thead><tbody>${rowsHtml(st.matched, x => `<td>${esc(get('products', x.u.productId)?.name || x.u.productName || '')}</td><td>${esc(x.u.chassisNumber || '—')}</td><td>${esc(x.u.engineNumber || '—')}</td>`)}</tbody></table><h2>3) غير مسجلة (${st.unknown.length})</h2><table><thead><tr><th>#</th><th colspan="3">الرقم الممسوح</th></tr></thead><tbody>${rowsHtml(st.unknown, x => `<td colspan="3">${esc(x.code)}</td>`)}</tbody></table></body></html>`;
  if (typeof showPrintDocument === 'function') showPrintDocument(docHtml, 'محضر الجرد الفعلي');
  else window.print();
}

// ---------- 3) 5-Stage Paperwork & Licensing Pipeline ----------
const PAPER_STAGES = [
  { key: 'not_received', label: 'لم يُستلم', color: 'red' },
  { key: 'in_showroom', label: 'في المعرض', color: 'orange' },
  { key: 'processing', label: 'تحت التجهيز', color: 'blue' },
  { key: 'ready', label: 'جاهز للتسليم', color: 'gold' },
  { key: 'delivered', label: 'تم التسليم', color: 'green' }
];
function unitPaperStage(u) {
  if (!u) return 'not_received';
  if (u.paperDeliveredDate) return 'delivered';
  if (u.paperStage === 'ready') return 'ready';
  if (u.paperStage === 'processing') return 'processing';
  if (u.paperReceivedDate) return 'in_showroom';
  return 'not_received';
}
function unitPaperStageInfo(u) {
  const key = unitPaperStage(u);
  return PAPER_STAGES.find(s => s.key === key) || PAPER_STAGES[0];
}
function isPaperOverdue(u, days = 14) {
  if (!u || u.status !== 'sold' || u.paperDeliveredDate || !u.soldDate) return false;
  const diff = Math.floor((new Date(today()) - new Date(u.soldDate)) / 86400000);
  return diff >= days;
}
function setUnitPaperStage(id, stage) {
  const u = unitById(id);
  if (!u) return;
  if (['processing', 'ready'].includes(stage) && !u.paperReceivedDate) return toast('سجّل استلام الورق من المورد أولاً', true);
  const old = structuredClone(u);
  u.paperStage = stage;
  if (stage === 'in_showroom' && !u.paperReceivedDate) u.paperReceivedDate = today();
  if (!save()) { restoreUnitSnapshot(u, old); return toast('تعذر تحديث حالة الورق', true); }
  const label = PAPER_STAGES.find(s => s.key === stage)?.label || stage;
  log('تحديث مرحلة ورق وحدة', `${unitIdentity(u)} ← ${label}`, 0, 'الوحدات');
  toast(`تم تحديث الحالة إلى: ${label}`);
  if (modalStack.length) { closeSheet(); unitPaperMenu(id); } else render();
}
function notifyBuyerPaperReady(id) {
  const u = unitById(id);
  if (!u) return;
  if (!u.soldPhone) return toast('لا يوجد رقم هاتف للمشتري', true);
  const text = `أهلاً ${u.soldTo || 'حضرتك'}،\nنود إبلاغكم بأن أوراق/جواب الوحدة (${unitIdentity(u)}) أصبحت جاهزة للاستلام في ${S().name || 'معرض الناجح'}.\nيرجى الحضور لاستلامها في أقرب وقت.\n${S().waFooter || ''}`;
  openWa(u.soldPhone, text);
}
let paperworkFilter = 'pending';
function paperworkPage() {
  ensureUnitInventoryMigration();
  const units = (db.productUnits || []).slice();
  const counts = {};
  for (const s of PAPER_STAGES) counts[s.key] = 0;
  for (const u of units) counts[unitPaperStage(u)]++;
  const overdueCount = units.filter(u => isPaperOverdue(u)).length;
  const q = globalSearchNorm(query || '');
  const filtered = units.filter(u => {
    const st = unitPaperStage(u);
    if (paperworkFilter === 'pending' && st === 'delivered') return false;
    else if (paperworkFilter === 'overdue' && !isPaperOverdue(u)) return false;
    else if (paperworkFilter !== 'all' && paperworkFilter !== 'pending' && paperworkFilter !== 'overdue' && st !== paperworkFilter) return false;
    if (q) {
      const hay = globalSearchNorm([u.productName, u.chassisNumber, u.engineNumber, u.soldTo, u.soldPhone, u.paperReceivedFrom, u.paperInvoiceNumber].join(' '));
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => String(b.soldDate || b.registeredDate || '').localeCompare(String(a.soldDate || a.registeredDate || '')));
  page(header('متابعة الجوابات والأوراق', ib('refresh', 'render()', 'تحديث'), "go('units')"),
    `<div class="v212-stage-grid">${PAPER_STAGES.map(s => `<button type="button" class="v212-stage-pill ${paperworkFilter === s.key ? 'is-active' : ''}" onclick="paperworkFilter='${s.key}';render()"><b class="${s.color}">${counts[s.key]}</b><span>${s.label}</span></button>`).join('')}<button type="button" class="v212-stage-pill ${paperworkFilter === 'overdue' ? 'is-active' : ''}" onclick="paperworkFilter='overdue';render()"><b class="red">${overdueCount}</b><span>متأخرة (+14 يوم)</span></button></div>
    <div class="tabs"><button class="chip ${paperworkFilter === 'pending' ? 'on' : ''}" onclick="paperworkFilter='pending';render()">قيد المتابعة</button><button class="chip ${paperworkFilter === 'all' ? 'on' : ''}" onclick="paperworkFilter='all';render()">كل الوحدات</button><button class="chip ${paperworkFilter === 'overdue' ? 'on' : ''}" onclick="paperworkFilter='overdue';render()">المتأخرة</button></div>
    <input class="search" value="${esc(query)}" placeholder="بحث بالشاسيه أو المشتري أو الهاتف أو المورد..." oninput="query=this.value;render()">
    <div>${filtered.map(u => {
      const st = unitPaperStageInfo(u), ov = isPaperOverdue(u);
      return `<div class="card">
        <div class="row between"><div class="grow"><b>${esc(get('products', u.productId)?.name || u.productName || 'وحدة')}</b><div class="small mut">${esc(unitIdentity(u))}</div></div><span class="v212-badge v212-b-${st.color}">${st.label}</span></div>
        <div class="small" style="margin-top:6px">${u.status === 'sold' ? `المشتري: <b>${esc(u.soldTo || '—')}</b> • بيع: ${dateStr(u.soldDate)}` : '<span class="mut">غير مباعة بعد</span>'}${ov ? ' • <b class="red">متأخرة!</b>' : ''}</div>
        <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">
          <button class="chip small" onclick="unitPaperMenu('${esc(u.id)}')">إدارة المراحل</button>
          ${st.key === 'ready' && u.soldPhone ? `<button class="chip good small" onclick="notifyBuyerPaperReady('${esc(u.id)}')">إبلاغ العميل واتساب</button>` : ''}
          ${st.key === 'in_showroom' ? `<button class="chip soft small" onclick="setUnitPaperStage('${esc(u.id)}','processing')">${I('back')}<span>تحت التجهيز</span></button>` : ''}
          ${st.key === 'processing' ? `<button class="chip soft small" onclick="setUnitPaperStage('${esc(u.id)}','ready')">${I('back')}<span>جاهز للتسليم</span></button>` : ''}
        </div>
      </div>`;
    }).join('') || empty('لا توجد وحدات ضمن هذه المرحلة.', 'file')}</div>`);
}

// ---------- 4) Real Profit & Loss (P&L) Report + 6-Month Chart ----------
function unitCostForSale(u){return r(Math.max(0,N(u?.unitCostAtSale??u?.cost??u?.purchasePrice??0)))}
function calcPeriodPnl(f, t) {
  const inPeriod = value => inRange(String(value || ''), f, t);

  // Installment contracts: recognize the complete contract sale and subtract all
  // discounts recorded against its installments, independently from collections.
  const contracts = (db.contracts || []).filter(c => inPeriod(c.date));
  let instRevenue = 0, instCost = 0, instDisc = 0;
  for (const c of contracts) {
    instRevenue += N(c.total ?? (N(c.price) + N(c.profit)));
    instCost += N(c.cost ?? c.price ?? 0);
    instDisc += N(disc(c));
  }
  instRevenue = r(instRevenue);
  instCost = r(instCost);
  instDisc = r(instDisc);
  const instProfit = r(instRevenue - instCost - instDisc);

  // Direct cash sales only. Trade-ins have their own complete transaction below.
  const directUnits = (db.productUnits || []).filter(u =>
    u.status === 'sold' && !['contract', 'creditSale', 'supplierSale', 'trade_in'].includes(u.saleSourceType) && inPeriod(u.soldDate)
  );
  let directRev = 0, directCost = 0, directDisc = 0;
  for (const u of directUnits) {
    directRev += N(u.salePrice || 0);
    directCost += unitCostForSale(u);
    directDisc += N(unitSaleDiscountTotal(u));
  }
  directRev = r(directRev);
  directCost = r(directCost);
  directDisc = r(directDisc);
  const directProfit = r(directRev - directDisc - directCost);

  // Trader sales are valued per sold unit. If older records have no unit link,
  // use the material's recorded purchase price as the cost fallback.
  const traderSales = (db.supplierSales || []).filter(s => inPeriod(s.date));
  let traderRev = 0, traderCost = 0;
  for (const sale of traderSales) {
    traderRev += N(sale.total ?? sale.price ?? 0);
    const unit = sale.unitId ? unitById(sale.unitId) : null;
    const product = get('products', sale.product || sale.productId);
    traderCost += unit ? unitCostForSale(unit) : N(sale.costAtSale ?? sale.cost ?? (N(product?.buy) * Math.max(1, N(sale.qty || 1))));
  }
  const traderDiscounts = (db.supplierDiscounts || []).filter(x => inPeriod(x.date));
  const traderDiscountFor = r(sum(traderDiscounts.filter(x => traderDiscountDirection(x) === 'forShowroom').map(x => x.amount)));
  const traderDiscountTo = r(sum(traderDiscounts.filter(x => traderDiscountDirection(x) === 'toTrader').map(x => x.amount)));
  const traderProfit = r(traderRev - traderCost + traderDiscountFor - traderDiscountTo);

  // Deferred cash sales: each transaction contributes its own revenue and cost.
  // Trade-in balance rows are deliberately excluded here because the full trade-in
  // transaction (new unit price and cost) is counted once in the next section.
  const creditSales = (db.creditSales || []).filter(s => s.sourceType !== 'trade_in' && inPeriod(s.date));
  let creditRev = 0, creditCost = 0, creditBaseProfit = 0;
  for (const sale of creditSales) {
    const revenue = N(sale.total ?? sale.amount ?? sale.unitPrice ?? 0);
    const unit = sale.unitId ? unitById(sale.unitId) : null;
    const product = get('products', sale.productId || sale.product);
    const cost = unit ? unitCostForSale(unit) : N(sale.costAtSale ?? sale.cost ?? (N(product?.buy) * Math.max(1, N(sale.qty || 1))));
    creditRev += revenue;
    creditCost += cost;
    creditBaseProfit += revenue - cost;
  }
  const creditDiscounts = (db.creditDiscounts || []).filter(d => inPeriod(d.date));
  const creditDisc = r(sum(creditDiscounts.map(d => N(d.amount || 0))));
  const creditNetRev = r(creditRev - creditDisc);
  const creditProfit = r(creditBaseProfit - creditDisc);

  // Trade-in sales are recognized at the new unit's complete sale price, not just
  // the remaining amount financed by the customer. Their cost is the new unit cost.
  const tradeIns = (db.tradeIns || []).filter(x => inPeriod(x.date));
  let tradeInRev = 0, tradeInCost = 0;
  for (const item of tradeIns) {
    tradeInRev += N(item.newPrice || 0);
    const unit = item.newUnitId ? unitById(item.newUnitId) : null;
    const product = unit ? get('products', unit.productId) : null;
    tradeInCost += unit ? unitCostForSale(unit) : N(item.newUnitCost || (N(product?.buy) || 0));
  }
  const tradeInProfit = r(tradeInRev - tradeInCost);

  // Payroll expense is accrued on salary_due, not on salary_paid cash movements;
  // this avoids counting the same wage again when it is paid from the cashbox.
  const payrollRows = (db.employeeTransactions || []).filter(x => x.type === 'salary_due' && inPeriod(x.date));
  const payrollExpenses = r(sum(payrollRows.map(x => N(x.amount || 0))));
  const manualExpenses = (db.cashMoves || []).filter(x =>
    x.type === 'out' && !x.sourceType && inPeriod(x.date)
  );
  const cashExpenses = r(sum(manualExpenses.map(x => N(x.amount || 0))));
  const opExpenses = r(cashExpenses + payrollExpenses);
  const opCount = manualExpenses.length + payrollRows.length;

  const grossProfit = r(instProfit + directProfit + traderProfit + creditProfit + tradeInProfit);
  const netProfit = r(grossProfit - opExpenses);
  const totalSalesVolume = r(instRevenue - instDisc + directRev - directDisc + traderRev + traderDiscountFor - traderDiscountTo + creditNetRev + tradeInRev);
  const marginPct = totalSalesVolume > 0 ? r((netProfit / totalSalesVolume) * 100) : 0;

  return {
    f, t,
    instCount: contracts.length, instRevenue, instCost, instDisc, instProfit,
    directCount: directUnits.length, directRev, directDisc, directCost, directProfit,
    traderCount: traderSales.length, traderRev: r(traderRev), traderCost: r(traderCost), traderDiscountFor, traderDiscountTo, traderProfit,
    creditCount: creditSales.length, creditRev: r(creditRev), creditDisc, creditNetRev, creditCost: r(creditCost), creditProfit,
    tradeInCount: tradeIns.length, tradeInRev: r(tradeInRev), tradeInCost: r(tradeInCost), tradeInProfit,
    payrollExpenses, payrollCount: payrollRows.length, cashExpenses, cashExpenseCount: manualExpenses.length,
    opExpenses, opCount, grossProfit, netProfit, totalSalesVolume, marginPct
  };
}
function last6MonthsPnl() {
  const now = new Date();
  const out = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear(), m = d.getMonth() + 1;
    const f = `${y}-${String(m).padStart(2, '0')}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const t = `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
    const p = calcPeriodPnl(f, t);
    out.push({ label: `${m}/${String(y).slice(-2)}`, gross: p.grossProfit, exp: p.opExpenses, net: p.netProfit });
  }
  return out;
}
function renderPnlChartSvg(series) {
  const maxAbs = Math.max(1, ...series.map(s => Math.max(Math.abs(s.gross), Math.abs(s.exp), Math.abs(s.net))));
  const w = 360, h = 155, padB = 26, padT = 16, base = h - padB, usable = base - padT;
  const groupW = (w - 20) / series.length;
  const bars = series.map((s, i) => {
    const cx = 10 + i * groupW + groupW / 2;
    const gH = Math.max(2, Math.round((Math.max(0, s.gross) / maxAbs) * usable));
    const eH = Math.max(2, Math.round((Math.max(0, s.exp) / maxAbs) * usable));
    const nH = Math.max(2, Math.round((Math.abs(s.net) / maxAbs) * usable));
    const netColor = s.net >= 0 ? '#10B981' : '#dc2626';
    return `<g>
      <rect x="${cx - 15}" y="${base - gH}" width="9" height="${gH}" rx="3" fill="#065F46"><title>مجمل الربح: ${fmt(s.gross)}</title></rect>
      <rect x="${cx - 4}" y="${base - eH}" width="9" height="${eH}" rx="3" fill="#C59B27"><title>المصروفات: ${fmt(s.exp)}</title></rect>
      <rect x="${cx + 7}" y="${base - nH}" width="9" height="${nH}" rx="3" fill="${netColor}"><title>صافي الربح: ${fmt(s.net)}</title></rect>
      <text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#64748b">${s.label}</text>
    </g>`;
  }).join('');
  return `<div class="card"><div class="row between" style="margin-bottom:6px"><b>مقارنة الأرباح والمصروفات (آخر 6 شهور)</b><span class="small mut">صافي / مصروف / مجمل</span></div>
    <svg viewBox="0 0 ${w} ${h}" width="100%" style="height:auto;display:block">
      <line x1="8" y1="${base}" x2="${w - 8}" y2="${base}" stroke="#cbd5e1" stroke-width="1"/>
      ${bars}
    </svg>
    <div class="v212-legend"><span><i style="background:#065F46"></i>مجمل الربح</span><span><i style="background:#C59B27"></i>المصروفات</span><span><i style="background:#10B981"></i>صافي ربح</span></div>
  </div>`;
}
function buildPnlReportData(f, t, state = 'الكل', fields = null) {
  const p = calcPeriodPnl(f, t);
  const series = last6MonthsPnl();
  const heads = ['البند', 'عدد العمليات', 'المبيعات / الإيراد', 'التكلفة / الخصم', 'الأثر على الربح'];
  const rows = [
    ['أرباح عقود التقسيط بعد الخصومات', p.instCount, p.instRevenue, r(p.instCost + p.instDisc), p.instProfit],
    ['أرباح البيع المباشر للوحدات', p.directCount, p.directRev, r(p.directCost + p.directDisc), p.directProfit],
    ['أرباح مبيعات التجار بعد الخصومات', p.traderCount, p.traderRev, r(p.traderCost + p.traderDiscountTo - p.traderDiscountFor), p.traderProfit],
    ['أرباح مبيعات الكاش الآجل حسب كل عملية', p.creditCount, p.creditNetRev, r(p.creditCost + p.creditDisc), p.creditProfit],
    ['أرباح عمليات الاستبدال', p.tradeInCount, p.tradeInRev, p.tradeInCost, p.tradeInProfit],
    ['إجمالي مجمل الربح المحسوب', '', p.totalSalesVolume, '', p.grossProfit],
    ['المصروفات التشغيلية والرواتب المستحقة', p.opCount, 0, p.opExpenses, -p.opExpenses],
    ['صافي الربح الفعلي للفترة', '', '', '', p.netProfit]
  ];
  const stats = [
    ['مجمل الربح', p.grossProfit, p.grossProfit >= 0 ? 'blue' : 'red'],
    ['المصروفات التشغيلية', p.opExpenses, 'orange'],
    ['صافي الربح الفعلي', p.netProfit, p.netProfit >= 0 ? 'green' : 'red'],
    ['هامش الربح %', p.marginPct, p.marginPct >= 0 ? 'green' : 'red']
  ];
  const note = 'يُحسب صافي الربح من كل عملية بيع بعد خصم تكلفتها وخصوماتها، مع احتساب خصومات عقود التقسيط وخصومات حسابات الكاش الآجل، وتسجيل عمليات الاستبدال بسعر الوحدة الجديدة وتكلفتها. تشمل المصروفات الرواتب المستحقة حسب تاريخ الاستحقاق، ولا يُحتسب صرف الراتب مرة ثانية من الخزينة. تُستبعد مشتريات المخزون ومدفوعات التجار وتحويلات الخزن من المصروفات التشغيلية لمنع الازدواج.';
  return { k: 'pnl', f, t, state, fields, heads, rows, stats, note, extraHtml: renderPnlChartSvg(series), title: 'الأرباح والخسائر والمقارنة' };
}
function openPnlReport() {
  const y = reportYear || new Date().getFullYear();
  const m = reportMonth || (new Date().getMonth() + 1);
  const all = reportScope === 'all';
  const f = all ? `${y}-01-01` : `${y}-${String(m).padStart(2, '0')}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const t = all ? `${y}-12-31` : `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  currentReport = buildPnlReportData(f, t);
  go('report');
}

// ---------- 5a) Quick Installment Quote Calculator ----------
function installmentCalcSheet() {
  openSheet('حاسبة عرض التقسيط السريعة', `<div class="tile small mut">احسب القسط للعميل قدامك وأرسله له على واتساب، أو حوّله مباشرة إلى عقد تقسيط جديد.</div>
    ${field('icItem', 'اسم الصنف / الموديل (اختياري)', '', 'text', 'الصنف / الموديل')}
    <div class="grid2">${field('icPrice', 'سعر الكاش', '', 'number', 'سعر الكاش')}${field('icDown', 'المقدم', '0', 'number', 'المقدم')}</div>
    <div class="grid2">${field('icMonths', 'عدد الشهور', '12', 'number', 'عدد الشهور')}${field('icRate', 'نسبة الربح الإجمالية %', '25', 'number', 'نسبة الربح %')}</div>
    <div id="icResult" class="v212-calc-out">أدخل سعر الكاش لحساب القسط فورًا</div>
    <div class="grid2" style="margin-top:10px">
      ${btn('إرسال العرض واتساب', 'sendInstallmentQuoteWa()', 'good full')}
      ${btn('تحويل إلى عقد جديد', 'startWizardFromCalc()', 'full')}
    </div>`);
  for (const id of ['icItem', 'icPrice', 'icDown', 'icMonths', 'icRate']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', updateInstallmentCalc);
  }
  updateInstallmentCalc();
}
function computeInstallmentQuote() {
  const price = Math.max(0, N(V('icPrice')));
  const down = Math.max(0, N(V('icDown')));
  const months = Math.max(1, Math.round(N(V('icMonths')) || 1));
  const rate = Math.max(0, N(V('icRate')));
  const financed = Math.max(0, r(price - down));
  const profit = r(financed * (rate / 100));
  const remainingTotal = r(financed + profit);
  const step = Math.max(1, N(S().round || 1));
  const monthly = Math.ceil((remainingTotal / months) / step) * step;
  const totalPayable = r(down + remainingTotal);
  return { item: V('icItem').trim(), price, down, months, rate, financed, profit, remainingTotal, monthly, totalPayable };
}
function updateInstallmentCalc() {
  const box = document.getElementById('icResult');
  if (!box) return;
  const q = computeInstallmentQuote();
  if (q.price <= 0) { box.innerHTML = '<div class="center mut small">أدخل سعر الكاش لحساب القسط فورًا</div>'; return; }
  box.innerHTML = `<div class="v212-calc-main"><span>القسط الشهري التقريبي</span><b>${fmt(q.monthly)} ${esc(S().currency)}</b><small>لمدة ${q.months} شهر</small></div>
    <div class="grid2 small" style="margin-top:10px">
      <div>المتبقي بعد المقدم: <b>${fmt(q.financed)}</b></div>
      <div>إجمالي الربح: <b class="blue">${fmt(q.profit)}</b></div>
      <div>المبلغ بالأقساط: <b>${fmt(q.remainingTotal)}</b></div>
      <div>إجمالي الثمن بالتقسيط: <b class="green">${fmt(q.totalPayable)}</b></div>
    </div>`;
}
function sendInstallmentQuoteWa() {
  const q = computeInstallmentQuote();
  if (q.price <= 0) return toast('أدخل سعر الكاش أولاً', true);
  const msg = `عرض تقسيط من ${S().name || 'معرض الناجح'}\n${q.item ? 'الصنف: ' + q.item + '\n' : ''}سعر الكاش: ${fmt(q.price)} ${S().currency}\nالمقدم: ${fmt(q.down)} ${S().currency}\nعدد الشهور: ${q.months} شهر\nالقسط الشهري: ${fmt(q.monthly)} ${S().currency}\nإجمالي بالأقساط: ${fmt(q.totalPayable)} ${S().currency}\n${S().waFooter || ''}`;
  const url = 'https://wa.me/?text=' + encodeURIComponent(msg);
  window.open(url, '_blank');
}
function startWizardFromCalc() {
  const q = computeInstallmentQuote();
  if(q.price<=0)return toast('أدخل سعر الكاش أولاً',true);
  if(q.down>q.price)return toast('المقدم لا يمكن أن يتجاوز سعر الكاش',true);
  closeAll();
  startWizard();
  if (draft) {
    draft.priceMode='fixed';
    draft.cost=q.price;
    draft.loading=q.profit;
    draft.loadingType='fixed';
    draft.total=r(q.price+q.profit);
    draft.advance=q.down;
    draft.advanceMethod='نقدي';
    draft.count=q.months;
    draft.mode='count';
    draft.period='monthly';
    draft.repeat=1;
    draft.date=today();
    draft.first=addDate(draft.date,'monthly',1);
    draft.amount=0;
    if (q.item) draft.item = q.item;
    render();
  }
}

// ---------- 5b) Daily WhatsApp Collection Queue ----------
const WA_SENT_KEY = 'nageh_wa_sent_v1';
function waSentTodayMap() {
  try {
    const obj = JSON.parse(localStorage.getItem(WA_SENT_KEY) || '{}');
    return obj && obj.day === today() && obj.map ? obj.map : {};
  } catch (_) { return {}; }
}
function markWaSentToday(key) {
  const map = waSentTodayMap();
  map[key] = new Date().toISOString();
  try { localStorage.setItem(WA_SENT_KEY, JSON.stringify({ day: today(), map })); } catch (e) { console.warn('WA sent map save failed', e); }
}
const WA_TEMPLATES = [
  { key: 'friendly', label: 'تذكير ودي', build: (name, amt, date) => `السلام عليكم أ/ ${name}،\nتحية طيبة من ${S().name || 'معرض الناجح'}.\nنود تذكيركم بلطف بموعد سداد مبلغ ${fmt(amt)} ${S().currency}${date ? ' بتاريخ ' + dateStr(date) : ''}.\nنشكركم على حسن تعاونكم.` },
  { key: 'dueToday', label: 'يوم الاستحقاق', build: (name, amt) => `السلام عليكم أ/ ${name}،\nاليوم هو موعد استحقاق القسط بقيمة ${fmt(amt)} ${S().currency} لدى ${S().name || 'معرض الناجح'}.\nيرجى تأكيد موعد السداد اليوم.` },
  { key: 'late', label: 'متأخرات', build: (name, amt, date) => `السلام عليكم أ/ ${name}،\nنود التنبيه لوجود مبلغ متأخر قدره ${fmt(amt)} ${S().currency}${date ? ' منذ ' + dateStr(date) : ''} لدى ${S().name || 'معرض الناجح'}.\nنرجو التواصل معنا لتسوية الأمر.` },
  { key: 'thanks', label: 'تأكيد استلام دفعة', build: (name, amt) => `شكرًا لكم أ/ ${name}،\nتم تسجيل دفعتكم لدى ${S().name || 'معرض الناجح'}. الرصيد المتبقي الحالي: ${fmt(amt)} ${S().currency}.\nنسعد دائمًا بخدمتكم.` },
  { key: 'statement', label: 'كشف حساب سريع', build: (name, amt) => `أهلاً أ/ ${name}،\nإجمالي الرصيد المتبقي حاليًا لحسابكم في ${S().name || 'معرض الناجح'} هو: ${fmt(amt)} ${S().currency}.\nلمعرفة التفاصيل تواصل معنا.` }
];
let currentWaTemplate = 'friendly';
function buildDailyCollectionQueue() {
  const tm = today();
  const map = new Map();
  for (const c of (db.contracts || [])) {
    const dueRows = (c.installments || []).filter(i => irem(i) > 0 && (islate(i) || i.date === tm || (S().before && i.date > tm && i.date <= addDate(tm, 'daily', S().beforeDays))));
    if (!dueRows.length) continue;
    const u = customer(c);
    const phone = phonesOf(u)[0] || '';
    const key = 'c_' + (c.customer || u.name || c.id);
    const cur = map.get(key) || { key, name: u.name || 'عميل', phone, amount: 0, date: dueRows[0].date, isLate: false, kind: 'تقسيط' };
    cur.amount = r(cur.amount + sum(dueRows.map(irem)));
    if (dueRows.some(islate)) cur.isLate = true;
    cur.date = dueRows.map(i => i.date).sort()[0];
    map.set(key, cur);
  }
  for (const u of (db.customers || [])) {
    const ld = ledgerData(u.id);
    if (ld && ld.balance > 0.01) {
      const key = 'd_' + u.id;
      map.set(key, { key, name: u.name || 'عميل', phone: phonesOf(u)[0] || '', amount: r(ld.balance), date: tm, isLate: false, kind: 'كاش آجل' });
    }
  }
  return [...map.values()].sort((a, b) => (b.isLate - a.isLate) || (b.amount - a.amount));
}
function sendQueueWa(key) {
  const item = buildDailyCollectionQueue().find(x => x.key === key);
  if (!item) return;
  if (!item.phone) return toast('لا يوجد رقم هاتف مسجل لهذا العميل', true);
  const tpl = WA_TEMPLATES.find(t => t.key === currentWaTemplate) || WA_TEMPLATES[0];
  markWaSentToday(key);
  openWa(item.phone, tpl.build(item.name, item.amount, item.date));
  closeSheet();
  waQueueSheet();
}
function waQueueSheet() {
  const queue = buildDailyCollectionQueue();
  const sent = waSentTodayMap();
  const sentCount = queue.filter(x => sent[x.key]).length;
  openSheet('طابور التحصيل اليومي (واتساب)', `<div class="tile small row between"><b>إنجاز اليوم</b><b class="green">${sentCount} / ${queue.length} تم التواصل معهم</b></div>
    <div class="small mut" style="margin:6px 2px 4px">اختر قالب الرسالة:</div>
    <div class="tabs">${WA_TEMPLATES.map(t => `<button class="chip ${currentWaTemplate === t.key ? 'on' : ''}" onclick="currentWaTemplate='${t.key}';closeSheet();waQueueSheet()">${t.label}</button>`).join('')}</div>
    <div style="display:grid;gap:8px;margin-top:8px">${queue.length ? queue.map(x => {
      const done = !!sent[x.key];
      return `<div class="card row between" style="margin:0;${done ? 'opacity:.65' : ''}">
        <div class="grow"><b>${esc(x.name)}</b> <span class="v212-badge ${x.isLate ? 'v212-b-red' : 'v212-b-blue'}">${x.isLate ? 'متأخر' : x.kind}</span>
        <div class="small mut">المبلغ: <b class="${x.isLate ? 'red' : 'blue'}">${fmt(x.amount)} ${esc(S().currency)}</b>${x.date ? ' • ' + dateStr(x.date) : ''}</div></div>
        <button class="btn ${done ? 'out' : 'good'} small" onclick="sendQueueWa('${esc(x.key)}')">${done ? I('check') + ' أُرسل' : 'واتساب'}</button>
      </div>`;
    }).join('') : empty('لا توجد مستحقات للتذكير اليوم.', 'check')}</div>`);
}

/* === v2.22.2: Enforce lang="en" dir="ltr" on all date inputs dynamically === */
(function enforceLtrDateInputs(){
  function apply(root){
    if(!root||typeof root.querySelectorAll!=='function')return;
    root.querySelectorAll('input[type="date"]').forEach(function(el){
      if(el.getAttribute('lang')!=='en')el.setAttribute('lang','en');
      if(el.getAttribute('dir')!=='ltr')el.setAttribute('dir','ltr');
    });
  }
  if(typeof document!=='undefined'){
    if(document.readyState==='loading'){
      document.addEventListener('DOMContentLoaded',function(){apply(document)});
    }else{
      apply(document);
    }
    if(typeof MutationObserver==='function'&&document.documentElement){
      try{
        new MutationObserver(function(muts){
          for(var i=0;i<muts.length;i++){
            var m=muts[i];
            for(var j=0;j<m.addedNodes.length;j++){
              var n=m.addedNodes[j];
              if(n&&n.nodeType===1){
                if(n.tagName==='INPUT'&&n.type==='date'){
                  if(n.getAttribute('lang')!=='en')n.setAttribute('lang','en');
                  if(n.getAttribute('dir')!=='ltr')n.setAttribute('dir','ltr');
                }else{
                  apply(n);
                }
              }
            }
          }
        }).observe(document.documentElement,{childList:true,subtree:true});
      }catch(e){console.warn('Date observer failed',e)}
    }
  }
})();

/* === إيصالات الأمانة والكمبيالات والشيكات المرتبطة بالعقود والزبائن === */
const TRUST_RECEIPT_TYPES = ['إيصال أمانة', 'كمبيالة', 'شيك'];
const TRUST_RECEIPT_STATUSES = [
  { id: 'kept', label: 'محفوظ بالمعرض', cls: 'gold' },
  { id: 'delivered', label: 'مُسلّم للعميل', cls: 'green' },
  { id: 'legal', label: 'تحت الإجراء', cls: 'red' },
  { id: 'cancelled', label: 'لاغي / مرتد', cls: 'mut' }
];
let trustReceiptFilter = 'all';
let activeTrustReceiptDocs = [];
let activeTrustReceiptPhotoId = '';

function ensureTrustReceipts() {
  if (!Array.isArray(db.trustReceipts)) db.trustReceipts = [];
  return db.trustReceipts;
}


function snapshotTrustReceiptState() {
  return {
    receipts: structuredClone(ensureTrustReceipts()),
    logs: structuredClone(Array.isArray(db.logs) ? db.logs : [])
  };
}
function restoreTrustReceiptState(snapshot) {
  db.trustReceipts = snapshot.receipts;
  db.logs = snapshot.logs;
}

function trustStatusMeta(id) {
  return TRUST_RECEIPT_STATUSES.find(s => s.id === id) || TRUST_RECEIPT_STATUSES[0];
}

function trustReceiptStats(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const res = {
    total: list.length,
    keptCount: 0,
    keptAmount: 0,
    deliveredCount: 0,
    deliveredAmount: 0,
    legalCount: 0,
    legalAmount: 0,
    cancelledCount: 0
  };
  for (const x of list) {
    const amt = N(x.amount);
    if (x.status === 'delivered') {
      res.deliveredCount++;
      res.deliveredAmount = r(res.deliveredAmount + amt);
    } else if (x.status === 'legal') {
      res.legalCount++;
      res.legalAmount = r(res.legalAmount + amt);
    } else if (x.status === 'cancelled') {
      res.cancelledCount++;
    } else {
      res.keptCount++;
      res.keptAmount = r(res.keptAmount + amt);
    }
  }
  return res;
}

function contractTrustReceipts(contractId) {
  return ensureTrustReceipts().filter(x => String(x.contractId || '') === String(contractId));
}

function paidContractsWithKeptReceipts() {
  const keptByContract = new Set(
    ensureTrustReceipts()
      .filter(x => x.contractId && (x.status || 'kept') === 'kept')
      .map(x => String(x.contractId))
  );
  return (db.contracts || []).filter(c => keptByContract.has(String(c.id)) && remain(c) <= 0);
}

function trustReceiptContractInline(c) {
  const list = contractTrustReceipts(c.id);
  const kept = list.filter(x => (x.status || 'kept') === 'kept');
  const paidAndPending = remain(c) <= 0 && kept.length > 0;
  return `<div class="card" style="margin-top:10px">
    <div class="row between">
      <div>
        <b>إيصالات الأمانة والكمبيالات (${fmt(list.length)})</b>
        <div class="small mut">${kept.length ? `محفوظ بالمعرض: ${fmt(kept.length)} بقيمة ${fmt(sum(kept.map(x => x.amount)))} ${esc(S().currency)}` : 'لا توجد إيصالات محفوظة حالياً'}</div>
      </div>
      ${ib('plus', `trustReceiptForm('','${esc(c.id)}')`, 'إضافة إيصال أمانة')}
    </div>
    ${paidAndPending ? `<div class="tile" style="margin-top:8px;border-right:4px solid var(--gold,#C59B27)"><b class="small">تنبيه: هذا العقد مسدد بالكامل وما زالت توجد إيصالات محفوظة تحتاج تسليماً للعميل.</b></div>` : ''}
    ${list.length ? `<div style="display:grid;gap:6px;margin-top:8px">${list.map(x => {
      const st = trustStatusMeta(x.status);
      return `<div class="row between" style="padding:7px 10px;border:1px solid var(--line);border-radius:10px;font-size:12.5px">
        <div class="grow">
          <b>${esc(x.type || 'إيصال أمانة')}${x.serial ? ' #' + esc(x.serial) : ''}</b>
          <div class="small mut"><span class="num-ltr">${fmt(x.amount)} ${esc(S().currency)}</span> • ${dateStr(x.date || '')}${Array.isArray(x.docs) && x.docs.length ? ` • ${fmt(x.docs.length)} صورة` : ''}</div>
        </div>
        <div class="row" style="gap:6px">
          <span class="chip ${st.id === 'delivered' ? 'on' : ''}" style="padding:3px 8px;font-size:11px;cursor:default">${st.label}</span>
          ${ib('edit', `trustReceiptForm('${esc(x.id)}')`, 'تعديل')}
        </div>
      </div>`;
    }).join('')}</div>` : ''}
  </div>`;
}

function trustReceiptsPage() {
  const all = ensureTrustReceipts();
  const st = trustReceiptStats(all);
  const q = globalSearchNorm(query || '');
  const filtered = all.filter(x => {
    if (trustReceiptFilter !== 'all' && (x.status || 'kept') !== trustReceiptFilter) return false;
    if (!q) return true;
    return globalSearchNorm([x.serial, x.customerName, x.guarantorName, x.type, x.notes].join(' ')).includes(q);
  });
  const pendingReturn = paidContractsWithKeptReceipts();
  const filterChip = (id, label) =>
    `<button type="button" class="chip ${trustReceiptFilter === id ? 'on' : ''}" onclick="trustReceiptFilter='${id}';render()">${label}</button>`;
  const body = `
    <div class="grid2">
      ${stat('محفوظ بالمعرض', fmt(st.keptCount) + ' • ' + fmt(st.keptAmount) + ' ' + esc(S().currency), 'blue')}
      ${stat('مُسلّم للعميل', fmt(st.deliveredCount), 'green')}
    </div>
    ${st.legalCount ? `<div class="tile" style="margin:8px 0;border-right:4px solid var(--red,#DC2626)"><b class="red">تحت الإجراء القانوني: ${fmt(st.legalCount)} بقيمة ${fmt(st.legalAmount)} ${esc(S().currency)}</b></div>` : ''}
    ${pendingReturn.length ? `<div class="tile" style="margin:8px 0;border-right:4px solid var(--gold,#C59B27)"><b>تنبيه تسليم:</b> يوجد ${fmt(pendingReturn.length)} عقد مسدد بالكامل وما زالت إيصالاته محفوظة بالمعرض.</div>` : ''}
    <input class="search" value="${esc(query)}" placeholder="بحث باسم العميل أو الضامن أو رقم الإيصال" oninput="query=this.value;render()">
    <div class="chips" style="margin-bottom:10px">
      ${filterChip('all', `الكل (${fmt(st.total)})`)}
      ${filterChip('kept', `محفوظ (${fmt(st.keptCount)})`)}
      ${filterChip('delivered', `مُسلّم (${fmt(st.deliveredCount)})`)}
      ${filterChip('legal', `تحت الإجراء (${fmt(st.legalCount)})`)}
      ${filterChip('cancelled', `لاغي (${fmt(st.cancelledCount)})`)}
    </div>
    ${filtered.length ? filtered.map(x => {
      const sm = trustStatusMeta(x.status);
      return `<article class="card" style="margin-bottom:10px">
        <div class="row between">
          <div class="grow">
            <b>${esc(x.type || 'إيصال أمانة')}${x.serial ? ' #' + esc(x.serial) : ''}</b>
            <div class="small mut">${esc(x.customerName || 'غير محدد')}${x.guarantorName ? ' • الضامن: ' + esc(x.guarantorName) : ''}</div>
          </div>
          <div style="text-align:left">
            <b class="num-ltr blue">${fmt(x.amount)} ${esc(S().currency)}</b>
            <div class="small ${sm.cls}">${sm.label}</div>
          </div>
        </div>
        <div class="small mut" style="margin-top:6px">
          تحرير: <span class="num-ltr">${dateStr(x.date || '—')}</span>
          ${x.dueDate ? ` • استحقاق: <span class="num-ltr">${dateStr(x.dueDate)}</span>` : ''}
          ${x.deliveredAt ? ` • سُلّم في: <span class="num-ltr">${dateStr(x.deliveredAt)}</span>` : ''}
        </div>
        ${x.notes ? `<div class="small" style="margin-top:4px">${esc(x.notes)}</div>` : ''}
        <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
          ${(x.status || 'kept') === 'kept' ? btn('تسليم للعميل', `setTrustReceiptStatus('${esc(x.id)}','delivered')`, 'soft small') : ''}
          ${(x.status || 'kept') === 'delivered' ? btn('إرجاع لمحفوظ', `setTrustReceiptStatus('${esc(x.id)}','kept')`, 'out small') : ''}
          ${(x.status || 'kept') === 'kept' ? btn('تحت الإجراء', `setTrustReceiptStatus('${esc(x.id)}','legal')`, 'out small') : ''}
          ${btn(Array.isArray(x.docs) && x.docs.length ? `الصور (${fmt(x.docs.length)})` : 'إرفاق صورة', `openTrustReceiptPhotos('${esc(x.id)}')`, 'soft small')}
          ${btn('طباعة / مخالصة', `printTrustReceiptHandover('${esc(x.id)}')`, 'out small')}
          ${ib('edit', `trustReceiptForm('${esc(x.id)}')`, 'تعديل')}
          ${ib('trash', `confirmDeleteTrustReceipt('${esc(x.id)}')`, 'حذف')}
        </div>
      </article>`;
    }).join('') : `<div class="card center mut">لا توجد إيصالات أمانة مطابقة للعرض الحالي.</div>`}
  `;
  page(header('إيصالات الأمانة والكمبيالات', ib('plus', "trustReceiptForm()", 'إضافة إيصال'), "backPage()"), body);
}

function trustReceiptForm(id = '', presetContractId = '') {
  const existing = id ? ensureTrustReceipts().find(x => String(x.id) === String(id)) : null;
  activeTrustReceiptPhotoId = existing?.id || '';
  activeTrustReceiptDocs = Array.isArray(existing?.docs) ? [...existing.docs] : [];
  const contractId = existing?.contractId || presetContractId || '';
  const linkedCon = contractId ? con(contractId) : null;
  const customerName = existing?.customerName || (linkedCon ? customer(linkedCon).name : '') || '';
  const guarantorName = existing?.guarantorName || (linkedCon ? guar(linkedCon).name : '') || '';
  const contracts = (db.contracts || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  openSheet(
    existing ? 'تعديل مستند أمانة' : 'إضافة إيصال أمانة / كمبيالة',
    `<label class="field"><span>النوع</span><select id="trType">${TRUST_RECEIPT_TYPES.map(t => `<option value="${t}" ${(existing?.type || 'إيصال أمانة') === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
     <label class="field"><span>ربط بعقد (اختياري)</span><select id="trContract" onchange="trustReceiptContractChanged()">
       <option value="">بدون ربط بعقد</option>
       ${contracts.map(c => `<option value="${esc(c.id)}" ${String(c.id) === String(contractId) ? 'selected' : ''}>${esc(customer(c).name || 'زبون')} — ${esc(c.item || '')} (${fmt(c.total)})</option>`).join('')}
     </select></label>
     ${field('trCustomer', 'اسم العميل / المحرّر', customerName, 'text', 'اسم العميل / المحرّر')}
     ${field('trGuarantor', 'اسم الضامن / الكفيل (اختياري)', guarantorName, 'text', 'اسم الضامن (اختياري)')}
     <div class="grid2">
       ${field('trSerial', 'رقم الإيصال / التسلسل', existing?.serial || '', 'text', 'رقم المستند')}
       ${field('trAmount', 'المبلغ', existing?.amount ?? (linkedCon ? remain(linkedCon) : ''), 'number', 'المبلغ')}
     </div>
     <div class="grid2">
       ${field('trDate', '', existing?.date || today(), 'date', 'تاريخ التحرير')}
       ${field('trDue', '', existing?.dueDate || '', 'date', 'تاريخ الاستحقاق (اختياري)')}
     </div>
     <label class="field"><span>الحالة</span><select id="trStatus">${TRUST_RECEIPT_STATUSES.map(s => `<option value="${s.id}" ${(existing?.status || 'kept') === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}</select></label>
     ${field('trNotes', 'ملاحظات إضافية', existing?.notes || '', 'textarea', 'ملاحظات')}
     ${typeof photoSection === 'function' ? photoSection('صور الإيصال / الكمبيالة / الشيك', activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto') : ''}
     ${btn(existing ? 'حفظ التعديلات' : 'حفظ المستند', `saveTrustReceipt('${esc(existing?.id || '')}')`, 'full')}`
  );
  if (typeof hydrateMedia === 'function') hydrateMedia(document.getElementById('modal'));
}

function addTrustReceiptPhoto() {
  if (typeof pickImage !== 'function') return toast('إرفاق الصور غير متاح حالياً', true);
  pickImage(mediaId => {
    const prevDocs = activeTrustReceiptDocs.slice();
    activeTrustReceiptDocs.push(mediaId);
    if (activeTrustReceiptPhotoId) {
      const target = ensureTrustReceipts().find(x => String(x.id) === String(activeTrustReceiptPhotoId));
      if (target) {
        const oldTargetDocs = (target.docs || []).slice();
        target.docs = activeTrustReceiptDocs.slice();
        if (!save()) {
          target.docs = oldTargetDocs;
          activeTrustReceiptDocs = prevDocs;
          return;
        }
      }
    }
    if (typeof refreshPhotoGrid === 'function') refreshPhotoGrid(activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto');
  });
}

function delTrustReceiptPhoto(mediaId) {
  const prevDocs = activeTrustReceiptDocs.slice();
  const next = prevDocs.filter(x => String(x) !== String(mediaId));
  activeTrustReceiptDocs = next;
  if (activeTrustReceiptPhotoId) {
    const target = ensureTrustReceipts().find(x => String(x.id) === String(activeTrustReceiptPhotoId));
    if (target) {
      const oldTargetDocs = (target.docs || []).slice();
      target.docs = activeTrustReceiptDocs.slice();
      if (!save()) {
        target.docs = oldTargetDocs;
        activeTrustReceiptDocs = prevDocs;
        return;
      }
    }
  }
  if (typeof mediaDel === 'function') { try { mediaDel(mediaId); } catch (_) {} }
  if (typeof refreshPhotoGrid === 'function') refreshPhotoGrid(activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto');
  toast('تم حذف الصورة');
}

function openTrustReceiptPhotos(id) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  activeTrustReceiptPhotoId = x.id;
  activeTrustReceiptDocs = Array.isArray(x.docs) ? [...x.docs] : [];
  const title = `صور ${x.type || 'مستند أمانة'}${x.serial ? ' #' + x.serial : ''}`;
  openSheet(title, `<div class="small mut" style="margin-bottom:8px">${esc(x.customerName || '')} — <span class="num-ltr">${fmt(x.amount)} ${esc(S().currency)}</span></div>${typeof photoSection === 'function' ? photoSection('المرفقات المصوّرة', activeTrustReceiptDocs, 'addTrustReceiptPhoto', 'delTrustReceiptPhoto') : ''}<div style="margin-top:10px">${btn('إغلاق', 'closeSheet();render()', 'out full')}</div>`);
  if (typeof hydrateMedia === 'function') hydrateMedia(document.getElementById('modal'));
}

function trustReceiptContractChanged() {
  const c = con(V('trContract'));
  if (!c) return;
  const cu = document.getElementById('trCustomer');
  const gu = document.getElementById('trGuarantor');
  const am = document.getElementById('trAmount');
  if (cu && !cu.value.trim()) cu.value = customer(c).name || '';
  if (gu && !gu.value.trim()) gu.value = guar(c).name || '';
  if (am && !am.value.trim()) am.value = remain(c) > 0 ? remain(c) : c.total;
}

function saveTrustReceipt(id = '') {
  const customerName = V('trCustomer').trim();
  const amount = r(N(V('trAmount')));
  if (!customerName) return toast('أدخل اسم العميل أو المحرّر', true);
  if (amount <= 0) return toast('أدخل مبلغاً صحيحاً أكبر من صفر', true);
  const contractId = V('trContract') || '';
  const linkedCon = contractId ? con(contractId) : null;
  const list = ensureTrustReceipts();
  const rollback = snapshotTrustReceiptState();
  const old = id ? list.find(x => String(x.id) === String(id)) : null;
  const status = V('trStatus') || 'kept';
  const entry = {
    id: old?.id || uid(),
    contractId,
    customerId: linkedCon?.customer || old?.customerId || '',
    customerName,
    guarantorName: V('trGuarantor').trim(),
    type: V('trType') || 'إيصال أمانة',
    serial: V('trSerial').trim(),
    amount,
    date: V('trDate') || today(),
    dueDate: V('trDue') || '',
    status,
    deliveredAt: status === 'delivered' ? old?.deliveredAt || today() : '',
    notes: V('trNotes').trim(),
    docs: Array.isArray(activeTrustReceiptDocs) ? activeTrustReceiptDocs.slice() : (Array.isArray(old?.docs) ? old.docs.slice() : []),
    createdAt: old?.createdAt || new Date().toISOString()
  };
  if (old) Object.assign(old, entry);
  else list.unshift(entry);
  if (!logSavedTrustReceipt(old ? 'تعديل إيصال أمانة' : 'إضافة إيصال أمانة', `${entry.type} — ${entry.customerName}`, entry.amount, rollback)) return;
  activeTrustReceiptDocs = [];
  activeTrustReceiptPhotoId = '';
  closeSheet();
  render();
  toast(old ? 'تم تحديث المستند' : 'تم حفظ المستند');
}

function logSavedTrustReceipt(title, detail, amount, rollback) {
  if (log(title, detail, amount, 'المستندات')) return true;
  restoreTrustReceiptState(rollback);
  toast('تعذر حفظ إيصال الأمانة؛ أُعيدت البيانات إلى حالتها السابقة. حرر مساحة التخزين ثم أعد المحاولة.', true);
  return false;
}

function setTrustReceiptStatus(id, nextStatus) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  if (!TRUST_RECEIPT_STATUSES.some(s => s.id === nextStatus)) return;
  const rollback = snapshotTrustReceiptState();
  x.status = nextStatus;
  x.deliveredAt = nextStatus === 'delivered' ? today() : '';
  if (!logSavedTrustReceipt('تحديث حالة إيصال أمانة', `${x.customerName} ← ${trustStatusMeta(nextStatus).label}`, x.amount, rollback)) return;
  render();
  toast('تم تحديث الحالة إلى: ' + trustStatusMeta(nextStatus).label);
}

function confirmDeleteTrustReceipt(id) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  confirmBox(`حذف ${esc(x.type)} الخاص بـ ${esc(x.customerName)} (${fmt(x.amount)})؟`, `deleteTrustReceipt('${esc(id)}')`);
}

function deleteTrustReceipt(id) {
  const list = ensureTrustReceipts();
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx < 0) return;
  const rollback = snapshotTrustReceiptState();
  const [removed] = list.splice(idx, 1);
  if (!logSavedTrustReceipt('حذف إيصال أمانة', `${removed.type} — ${removed.customerName}`, removed.amount, rollback)) return;
  if (typeof mediaDel === 'function' && Array.isArray(removed.docs)) {
    removed.docs.forEach(mid => { try { mediaDel(mid); } catch (_) {} });
  }
  closeSheet();
  render();
  toast('تم حذف المستند');
}

function printSheetPaper(title) {
  const el = document.querySelector('#modal .paper');
  if (!el) return toast('لا يوجد مستند للطباعة', true);
  if (typeof isApk === 'function' && isApk() && typeof printHtmlNative === 'function') {
    const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{font-family:Cairo,Arial,sans-serif;direction:rtl;margin:12px;color:#000}table{width:100%;border-collapse:collapse}th,td{border:1px solid #333;padding:6px;text-align:right}</style></head><body>${el.outerHTML}</body></html>`;
    printHtmlNative(html, title || 'مستند معرض الناجح').then(ok => {
      if (!ok) window.print();
    });
    return;
  }
  window.print();
}

function printTrustReceiptHandover(id) {
  const x = ensureTrustReceipts().find(item => String(item.id) === String(id));
  if (!x) return;
  const sm = trustStatusMeta(x.status);
  const title = x.status === 'delivered' ? 'إقرار تسليم واستلام مستند أمانة' : 'بيان حفظ مستند أمانة';
  const html = `<div class="paper" dir="rtl" style="padding:18px;background:#fff;color:#000">
    ${docTop(title, x.serial || '', x.deliveredAt || x.date || today())}
    <table class="tbl" style="width:100%;margin-top:12px">
      <tr><th>نوع المستند</th><td>${esc(x.type)}</td><th>الرقم / التسلسل</th><td>${esc(x.serial || '—')}</td></tr>
      <tr><th>اسم العميل / المحرّر</th><td>${esc(x.customerName)}</td><th>اسم الضامن</th><td>${esc(x.guarantorName || '—')}</td></tr>
      <tr><th>المبلغ</th><td><b>${fmt(x.amount)} ${esc(S().currency)}</b></td><th>الحالة</th><td>${sm.label}</td></tr>
      <tr><th>تاريخ التحرير</th><td>${dateStr(x.date || '—')}</td><th>تاريخ الاستحقاق</th><td>${dateStr(x.dueDate || '—')}</td></tr>
      ${x.deliveredAt ? `<tr><th>تاريخ التسليم</th><td colspan="3">${dateStr(x.deliveredAt)}</td></tr>` : ''}
      ${Array.isArray(x.docs) && x.docs.length ? `<tr><th>المرفقات المصوّرة</th><td colspan="3">${fmt(x.docs.length)} صورة محفوظة في التطبيق</td></tr>` : ''}
      ${x.notes ? `<tr><th>ملاحظات</th><td colspan="3">${esc(x.notes)}</td></tr>` : ''}
    </table>
    <p style="margin-top:14px;font-size:13px">${x.status === 'delivered' ? 'يقر الطرف المستلم بأنه استلم أصل المستند الموضح أعلاه بحالة سليمة ولا توجد عليه مطالبات تخص هذا المستند.' : 'يُحفظ أصل المستند الموضح أعلاه طرف المعرض كضمان وفق الاتفاق المبرم بين الطرفين.'}</p>
    <div style="display:flex;justify-content:space-between;margin-top:34px;font-size:13px;font-weight:700">
      <span>توقيع المستلم: ________________</span>
      <span>توقيع إدارة المعرض: ________________</span>
    </div>
  </div>`;
  openSheet(title, `${html}<div class="grid2" style="margin-top:12px">${btn('إرسال واتساب (صورة)', `shareSheetPaperAsImage('${esc(title)}')`, 'good full')}${btn('إرسال واتساب (PDF)', `shareSheetPaperAsPdf('${esc(title)}')`, 'soft full')}</div><div class="grid2" style="margin-top:8px">${btn('طباعة', `printSheetPaper('${esc(title)}')`, 'full')}${btn('إغلاق', 'closeSheet()', 'out full')}</div>`);
}

async function shareSheetPaperAsImage(title) {
  const el = document.querySelector('#modal .paper');
  if (!el) return toast('لا يوجد مستند للمشاركة', true);
  try {
    toast('جارٍ تجهيز صورة المستند...');
    const { canvas } = await captureReportCanvas(el, false);
    const blob = await new Promise((resolve, reject) => canvas.toBlob(b => b ? resolve(b) : reject(Error('فشل تجهيز الصورة')), 'image/png'));
    await sharePreviewBlob(blob, 'nageh-doc-' + Date.now() + '.png', 'image/png', title || 'مستند معرض الناجح');
  } catch (e) {
    if (typeof isShareCancelError === 'function' && isShareCancelError(e)) return;
    toast('تعذر إرسال صورة المستند: ' + (e.message || e), true);
  }
}

async function shareSheetPaperAsPdf(title) {
  const el = document.querySelector('#modal .paper');
  if (!el) return toast('لا يوجد مستند للمشاركة', true);
  try {
    toast('جارٍ تجهيز ملف PDF...');
    const { canvas } = await captureReportCanvas(el, false);
    const pageW = 595.28, pageH = 841.89, margin = 22.68, contentW = pageW - margin * 2, contentH = pageH - margin * 2;
    const maxSliceH = Math.max(1, Math.floor(canvas.width * (contentH / contentW)));
    const slices = [];
    for (let y = 0; y < canvas.height; y += maxSliceH) {
      slices.push({ y, h: Math.min(maxSliceH, canvas.height - y) });
    }
    const pageCount = slices.length, chunks = [], offsets = [];
    let offset = 0;
    const encoder = new TextEncoder();
    const addBytes = b => { chunks.push(b); offset += b.length; };
    const addText = t => addBytes(encoder.encode(t));
    const beginObj = id => { offsets[id] = offset; addText(id + ' 0 obj\n'); };
    addText('%PDF-1.4\n');
    beginObj(1); addText('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
    beginObj(2);
    addText(`<< /Type /Pages /Kids [${Array.from({ length: pageCount }, (_, i) => (3 + i * 3) + ' 0 R').join(' ')}] /Count ${pageCount} >>\nendobj\n`);
    for (let i = 0; i < pageCount; i++) {
      const s = slices[i];
      const part = document.createElement('canvas');
      part.width = canvas.width; part.height = s.h;
      const ctx = part.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, part.width, part.height);
      ctx.drawImage(canvas, 0, s.y, canvas.width, s.h, 0, 0, canvas.width, s.h);
      const dataUrl = part.toDataURL('image/jpeg', 0.9);
      const binStr = atob(dataUrl.split(',')[1] || '');
      const imgBytes = new Uint8Array(binStr.length);
      for (let k = 0; k < binStr.length; k++) imgBytes[k] = binStr.charCodeAt(k);
      const drawW = contentW, drawH = Math.min(contentH, (s.h / canvas.width) * contentW);
      const drawY = pageH - margin - drawH;
      const imgObj = 4 + i * 3, contentObj = 5 + i * 3, pageObj = 3 + i * 3;
      beginObj(pageObj); addText(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgObj} 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`);
      beginObj(imgObj); addText(`<< /Type /XObject /Subtype /Image /Width ${part.width} /Height ${part.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imgBytes.length} >>\nstream\n`); addBytes(imgBytes); addText('\nendstream\nendobj\n');
      const stream = `q ${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${margin.toFixed(2)} ${drawY.toFixed(2)} cm /Im0 Do Q`;
      beginObj(contentObj); addText(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`);
    }
    const xrefOffset = offset, size = 3 + pageCount * 3;
    addText(`xref\n0 ${size}\n0000000000 65535 f \n`);
    for (let i = 1; i < size; i++) addText(String(offsets[i] || 0).padStart(10, '0') + ' 00000 n \n');
    addText(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
    const blob = new Blob(chunks, { type: 'application/pdf' });
    await sharePreviewBlob(blob, 'nageh-doc-' + Date.now() + '.pdf', 'application/pdf', title || 'مستند معرض الناجح');
  } catch (e) {
    if (typeof isShareCancelError === 'function' && isShareCancelError(e)) return;
    toast('تعذر إرسال ملف PDF: ' + (e.message || e), true);
  }
}

/* === الاستبدال (بدل القديم بالجديد): بيع وحدة جديدة + إدخال وحدة مستعملة للمخزون === */
const TRADE_IN_CONDITIONS = ['ممتاز', 'جيد جداً', 'جيد', 'يحتاج صيانة'];

// Snapshot only collections touched by a trade-in operation. If localStorage
// refuses the commit, restore the in-memory graph instead of showing success.
const TRADE_IN_MUTABLE_KEYS = ['products','productUnits','stockMoves','cashMoves','creditSales','tradeIns','logs'];
function snapshotTradeInState() {
  const snap = {};
  for (const key of TRADE_IN_MUTABLE_KEYS) snap[key] = structuredClone(Array.isArray(db[key]) ? db[key] : []);
  return snap;
}
function restoreTradeInState(snap) {
  for (const key of TRADE_IN_MUTABLE_KEYS) db[key] = snap[key];
}

function ensureTradeIns() {
  if (!Array.isArray(db.tradeIns)) db.tradeIns = [];
  return db.tradeIns;
}

function computeTradeInTotals(newPrice, tradeInValue, paidNow) {
  const np = Math.max(0, r(N(newPrice)));
  const ov = Math.max(0, r(N(tradeInValue)));
  const diff = r(np - ov);
  const rawPaid = r(N(paidNow));
  const overpayment = r(Math.max(0, rawPaid - Math.max(0, diff)));
  const invalidPayment = rawPaid < 0 || (diff <= 0 && rawPaid > 0);
  const paid = diff > 0 ? Math.min(diff, Math.max(0, rawPaid)) : 0;
  const remaining = diff > 0 ? Math.max(0, r(diff - paid)) : 0;
  const payout = diff < 0 ? r(Math.abs(diff)) : 0;
  return { newPrice: np, tradeInValue: ov, diff, rawPaid, overpayment, invalidPayment, paid, remaining, payout };
}

function ensureTradeInProduct() {
  db.products = db.products || [];
  let p = db.products.find(x => x.isTradeInBucket || x.name === 'مستعمل / استبدال');
  if (!p) {
    p = {
      id: uid(),
      name: 'مستعمل / استبدال',
      buy: 0,
      sell: 0,
      qty: 0,
      category: 'مستعمل',
      isTradeInBucket: true,
      notes: 'مادة تلقائية للوحدات المستعملة المستلمة في عمليات الاستبدال'
    };
    db.products.push(p);
  }
  return p;
}

function tradeInsPage() {
  const list = ensureTradeIns();
  const q = globalSearchNorm(query || '');
  const rows = list.filter(x => {
    if (!q) return true;
    return globalSearchNorm([x.customerName, x.newUnitLabel, x.oldModel, x.oldChassis, x.oldEngine, x.notes].join(' ')).includes(q);
  });
  const totalOld = sum(list.map(x => x.tradeInValue));
  const totalDiff = sum(list.map(x => Math.max(0, N(x.diff))));
  const body = `
    <div class="grid2">
      ${stat('عمليات الاستبدال', fmt(list.length), 'blue')}
      ${stat('قيمة المستعمل المستلم', fmt(totalOld) + ' ' + esc(S().currency), 'green')}
    </div>
    <div class="card" style="margin-bottom:10px">
      <div class="row between">
        <span class="small mut">إجمالي الفروق المستحقة من العملاء</span>
        <b class="num-ltr blue">${fmt(totalDiff)} ${esc(S().currency)}</b>
      </div>
    </div>
    <input class="search" value="${esc(query)}" placeholder="بحث بالعميل أو الموديل أو رقم الشاسيه" oninput="query=this.value;render()">
    ${rows.length ? rows.map(x => `
      <article class="card" style="margin-bottom:10px">
        <div class="row between">
          <div class="grow">
            <b>${esc(x.customerName || 'عميل')}</b>
            <div class="small mut"><span class="num-ltr">${dateStr(x.date || '')}</span> • ${esc(x.method || 'نقدي')}</div>
          </div>
          <div style="text-align:left">
            <b class="num-ltr ${N(x.diff) >= 0 ? 'blue' : 'red'}">${N(x.diff) >= 0 ? 'فرق للعميل: ' : 'فرق على المعرض: '}${fmt(Math.abs(N(x.diff)))} ${esc(S().currency)}</b>
          </div>
        </div>
        <div class="tile" style="margin-top:8px;font-size:12.5px">
          <div><b>الجديدة (مباعة):</b> ${esc(x.newUnitLabel || '—')} — <span class="num-ltr">${fmt(x.newPrice)}</span></div>
          <div style="margin-top:4px"><b>المستعملة (للمخزون):</b> ${esc(x.oldModel || '—')}${x.oldChassis ? ' • شاسيه ' + esc(x.oldChassis) : ''} — <span class="num-ltr">${fmt(x.tradeInValue)}</span> (${esc(x.oldCondition || 'جيد')})</div>
          ${x.settlementMode === 'installment' ? `<div class="${x.contractId ? 'green' : 'gold'}" style="margin-top:4px"><b>${x.contractId ? `مرتبط بعقد تقسيط ${x.contractNo ? '#' + esc(x.contractNo) : ''}` : 'بانتظار إكمال عقد التقسيط'}</b> — المقدم المحتسب: <span class="num-ltr">${fmt(x.totalAdvance ?? x.tradeInValue)} ${esc(S().currency)}</span></div>` : (N(x.remaining) > 0 ? `<div class="red" style="margin-top:4px">متبقي آجل على العميل: <span class="num-ltr">${fmt(x.remaining)} ${esc(S().currency)}</span></div>` : '')}
        </div>
        <div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">
          ${x.settlementMode === 'installment' && x.contractId ? btn('فتح العقد', `cid='${esc(x.contractId)}';go('detail')`, 'soft small') : ''}
          ${x.settlementMode === 'installment' && !x.contractId ? btn('إكمال عقد التقسيط', `startWizardFromTradeIn('${esc(x.id)}')`, 'full small') : ''}
          ${btn('طباعة محضر الاستبدال', `printTradeInReport('${esc(x.id)}')`, 'out small')}
          ${ib('trash', `confirmDeleteTradeIn('${esc(x.id)}')`, 'إلغاء وحذف الاستبدال')}
        </div>
      </article>
    `).join('') : `<div class="card center mut">لا توجد عمليات استبدال مسجلة بعد.</div>`}
  `;
  page(header('الاستبدال (بدل القديم بالجديد)', ib('plus', 'tradeInForm()', 'عملية استبدال جديدة'), "backPage()"), body);
}

function tradeInForm() {
  ensureUnitInventoryMigration();
  const avail = (db.productUnits || []).filter(isUnitInStock);
  if (!avail.length) {
    return openSheet('عملية استبدال جديدة', `<div class="notice">لا توجد وحدات متاحة في المخزون حالياً لاستبدالها. أضف وحدة متاحة أولاً.</div>${btn('فتح الوحدات', "closeSheet();go('units')", 'full')}`);
  }
  const customers = (db.customers || []).slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ar'));
  openSheet(
    'عملية استبدال جديدة (بدل)',
    `<label class="field"><span>الوحدة الجديدة (المباعة من المخزون)</span><select id="tiNewUnit" onchange="tradeInUnitChanged()">
       <option value="">اختر الوحدة الجديدة</option>
       ${avail.map(u => `<option value="${esc(u.id)}" data-price="${N(u.expectedSalePrice || u.cost || 0)}">${esc(unitOptionLabel(u))}</option>`).join('')}
     </select></label>
     <label class="field"><span>العميل المسجل (اختياري)</span><select id="tiCustomer" onchange="tradeInCustomerChanged()">
       <option value="">عميل مباشر / إدخال يدوي</option>
       ${customers.map(c => `<option value="${esc(c.id)}">${esc(c.name || '')}${c.phone ? ' — ' + esc(c.phone) : ''}</option>`).join('')}
     </select></label>
     <div class="grid2">
       ${field('tiCustomerName', 'اسم العميل', '', 'text', 'اسم العميل')}
       ${field('tiCustomerPhone', 'رقم الهاتف', '', 'tel', 'رقم الهاتف')}
     </div>
     <div class="grid2">
       ${field('tiNewPrice', 'سعر الجديدة', '', 'number', 'سعر الوحدة الجديدة', false, 'oninput="updateTradeInCalc()"')}
       ${field('tiDate', '', today(), 'date', 'التاريخ')}
     </div>
     <div class="line"></div>
     <b>بيانات الوحدة المستعملة (ستُضاف للمخزون تلقائياً)</b>
     <div class="grid2">
       ${field('tiOldModel', 'الموديل / النوع', '', 'text', 'الموديل والماركة')}
       ${field('tiOldColor', 'اللون', '', 'text', 'اللون')}
     </div>
     <div class="grid2">
       ${field('tiOldChassis', 'رقم الشاسيه (اختياري)', '', 'text', 'رقم الشاسيه')}
       ${field('tiOldEngine', 'رقم الموتور (اختياري)', '', 'text', 'رقم الموتور')}
     </div>
     <div class="grid2">
       <label class="field"><span>الحالة</span><select id="tiOldCond">${TRADE_IN_CONDITIONS.map(c => `<option value="${c}">${c}</option>`).join('')}</select></label>
       ${field('tiOldValue', 'تقييم المستعمل', '', 'number', 'قيمة الاستبدال', false, 'oninput="updateTradeInCalc()"')}
     </div>
     <label class="field"><span>طريقة تسوية الفرق</span><select id="tiSettlementMode" onchange="updateTradeInCalc()">
       <option value="cash">نقدي / بيع آجل مباشر</option>
       <option value="installment">ربط بعقد تقسيط جديد (تقييم المستعمل كمقدم)</option>
     </select></label>
     <div id="tiSummaryBox" class="tile" style="margin:8px 0"></div>
     <div class="grid2">
       ${paymentMethodField('tiMethod', 'نقدي')}
       ${field('tiPaidNow', 'مدفوع نقدي إضافي الآن (اختياري)', '', 'number', 'مدفوع نقدي إضافي', false, 'oninput="updateTradeInCalc()"')}
     </div>
     <p class="small mut" id="tiModeHint">ملاحظة: إذا بقي فرق آجل وتم اختيار عميل مسجل، يُسجل الفرق تلقائياً كبيع آجل في حسابه.</p>
     ${field('tiNotes', 'ملاحظات إضافية', '', 'textarea', 'ملاحظات')}
     ${btn('تنفيذ عملية الاستبدال', 'saveTradeIn()', 'full')}`
  );
  updateTradeInCalc();
}

function tradeInUnitChanged() {
  const sel = document.getElementById('tiNewUnit');
  const priceEl = document.getElementById('tiNewPrice');
  if (!sel || !priceEl) return;
  const opt = sel.options[sel.selectedIndex];
  const p = Number(opt?.dataset?.price || 0);
  if (p > 0) priceEl.value = p;
  updateTradeInCalc();
}

function tradeInCustomerChanged() {
  const cu = get('customers', V('tiCustomer'));
  if (!cu) return;
  const nEl = document.getElementById('tiCustomerName');
  const pEl = document.getElementById('tiCustomerPhone');
  if (nEl) nEl.value = cu.name || '';
  if (pEl) pEl.value = cu.phone || '';
}

function updateTradeInCalc() {
  const box = document.getElementById('tiSummaryBox');
  if (!box) return;
  const t = computeTradeInTotals(V('tiNewPrice'), V('tiOldValue'), V('tiPaidNow'));
  const mode = (typeof document !== 'undefined' && document.getElementById('tiSettlementMode')?.value) || 'cash';
  const hint = document.getElementById('tiModeHint');
  const cur = esc(S().currency);
  if (mode === 'installment') {
    const totalAdvance = r(t.tradeInValue + Math.max(0, t.rawPaid));
    const financed = Math.max(0, r(t.newPrice - totalAdvance));
    box.innerHTML = `<div class="row between"><span>إجمالي المقدم (مستعمل + نقدي إضافي)</span><b class="green num-ltr">${fmt(totalAdvance)} ${cur}</b></div>
      <div class="row between small" style="margin-top:4px"><span>المبلغ المطلوب تقسيطه</span><b class="blue num-ltr">${fmt(financed)} ${cur}</b></div>
      <div class="small mut" style="margin-top:4px">تُحسب قيمة المستعمل (${fmt(t.tradeInValue)} ${cur}) كمقدم غير نقدي فلا تدخل الخزينة، ويدخل فقط المدفوع النقدي الإضافي.</div>
      ${t.diff <= 0 ? '<div class="small red" style="margin-top:5px">قيمة المستعمل تغطي أو تتجاوز سعر الجديدة؛ لا حاجة لعقد تقسيط.</div>' : (t.overpayment > 0 ? '<div class="small red" style="margin-top:5px">تنبيه: المدفوع النقدي الإضافي يتجاوز الفرق المتبقي.</div>' : '')}`;
    if (hint) hint.textContent = 'عند الحفظ ستُضاف الوحدة المستعملة للمخزون ويُفتح معالج عقد التقسيط الجديد مباشرةً مع ربط الوحدة الجديدة والمقدم.';
    return;
  }
  if (hint) hint.textContent = 'ملاحظة: إذا بقي فرق آجل وتم اختيار عميل مسجل، يُسجل الفرق تلقائياً كبيع آجل في حسابه.';
  if (t.diff > 0) {
    box.innerHTML = `<div class="row between"><span>الفرق المطلوب من العميل</span><b class="blue num-ltr">${fmt(t.diff)} ${cur}</b></div>
      <div class="row between small" style="margin-top:4px"><span>المتبقي بعد المدفوع الآن</span><b class="${t.remaining > 0 ? 'red' : 'green'} num-ltr">${fmt(t.remaining)} ${cur}</b></div>
      ${t.invalidPayment||t.overpayment>0?'<div class="small red" style="margin-top:5px">تنبيه: المدفوع الآن يتجاوز فرق الاستبدال.</div>':''}`;
  } else if (t.diff < 0) {
    box.innerHTML = `<div class="row between"><span>الفرق يُصرف من المعرض للعميل</span><b class="red num-ltr">${fmt(t.payout)} ${cur}</b></div>`;
  } else {
    box.innerHTML = `<div class="row between"><span>العملية</span><b class="green">بدل متساوي (صفر فرق)</b></div>`;
  }
}

function saveTradeIn() {
  ensureUnitInventoryMigration();
  const newUnit = unitById(V('tiNewUnit'));
  if (!newUnit || !isUnitInStock(newUnit)) return toast('اختر وحدة جديدة متاحة في المخزون', true);
  const customerId = V('tiCustomer') || '';
  const customerName = V('tiCustomerName').trim();
  const customerPhone = V('tiCustomerPhone').trim();
  if (!customerName) return toast('أدخل اسم العميل', true);
  const oldModel = V('tiOldModel').trim();
  if (!oldModel) return toast('أدخل موديل أو نوع الوحدة المستعملة', true);
  const oldChassis = V('tiOldChassis').trim();
  const oldEngine = V('tiOldEngine').trim();
  const norm = v => String(v || '').trim().toLowerCase();
  if (
    (oldChassis || oldEngine) &&
    (db.productUnits || []).some(
      u => (oldChassis && norm(u.chassisNumber) === norm(oldChassis)) || (oldEngine && norm(u.engineNumber) === norm(oldEngine))
    )
  ) {
    return toast('رقم الشاسيه أو الموتور للوحدة المستعملة مسجل مسبقاً في المخزون', true);
  }
  const settlementMode = (typeof document !== 'undefined' && document.getElementById('tiSettlementMode')?.value) || 'cash';
  const calc = computeTradeInTotals(V('tiNewPrice'), V('tiOldValue'), V('tiPaidNow'));
  if (calc.newPrice <= 0 || calc.tradeInValue <= 0) return toast('أدخل سعر الجديدة وتقييم المستعملة بشكل صحيح', true);
  if (calc.invalidPayment || calc.overpayment > 0) return toast('المبلغ المدفوع الآن لا يجوز أن يكون سالباً أو أكبر من فرق الاستبدال المطلوب', true);
  if (settlementMode === 'installment') {
    if (!customerId) return toast('لربط الاستبدال بعقد تقسيط، اختر عميلاً مسجلاً أولاً', true);
    if (calc.diff <= 0) return toast('قيمة المستعمل تغطي سعر الجديدة؛ اختر تسوية نقدية بدل التقسيط', true);
  } else if (calc.remaining > 0 && !customerId) {
    return toast('لوجود فرق آجل متبقٍ، اختر عميلاً مسجلاً أو أدخل كامل الفرق', true);
  }

  const rollback = snapshotTradeInState();
  const id = uid();
  const date = V('tiDate') || today();
  const method = normalizePaymentMethod(V('tiMethod') || 'نقدي');
  const oldColor = V('tiOldColor').trim();
  const oldCondition = V('tiOldCond') || 'جيد';
  const notes = V('tiNotes').trim();

  // 1) إضافة الوحدة المستعملة للمخزون
  const bucket = ensureTradeInProduct();
  const beforeBucket = availableUnitCount(bucket.id);
  const oldUnitId = uid();
  const usedUnit = {
    id: oldUnitId,
    productId: bucket.id,
    productName: bucket.name,
    unitModel: oldModel,
    color: oldColor,
    chassisNumber: oldChassis,
    engineNumber: oldEngine,
    cost: calc.tradeInValue,
    purchasePrice: calc.tradeInValue,
    expectedSalePrice: null,
    purchaseDate: date,
    status: 'available',
    stockCounted: true,
    condition: 'مستعمل - ' + oldCondition,
    source: 'trade_in',
    tradeInId: id,
    notes: `مستلمة بالاستبدال من ${customerName}${notes ? ' — ' + notes : ''}`,
    created: new Date().toISOString()
  };
  db.productUnits.push(usedUnit);
  syncMaterialUnitCount(bucket.id);
  db.stockMoves.unshift({
    id: uid(),
    product: bucket.id,
    productName: bucket.name,
    type: 'in',
    qty: 1,
    before: beforeBucket,
    after: availableUnitCount(bucket.id),
    date,
    note: `استبدال وارد: ${oldModel} (${customerName})`,
    tradeInId: id,
    created: new Date().toISOString()
  });

  const newUnitLabel = unitIdentity(newUnit);
  if (settlementMode === 'installment') {
    const totalAdvance = r(calc.tradeInValue + calc.paid);
    const financed = r(Math.max(0, calc.newPrice - totalAdvance));
    const record = {
      id,
      date,
      settlementMode: 'installment',
      contractId: '',
      contractNo: '',
      customerId,
      customerName,
      customerPhone,
      newUnitId: newUnit.id,
      newUnitLabel,
      newPrice: calc.newPrice,
      newUnitCost: r(Math.max(0, N(newUnit.cost ?? newUnit.purchasePrice ?? 0))),
      oldUnitId,
      oldModel,
      oldColor,
      oldChassis,
      oldEngine,
      oldCondition,
      tradeInValue: calc.tradeInValue,
      cashAdvance: calc.paid,
      totalAdvance,
      diff: calc.diff,
      paid: calc.paid,
      remaining: financed,
      payout: 0,
      method,
      cashMoveId: '',
      creditSaleId: '',
      notes,
      createdAt: new Date().toISOString()
    };
    ensureTradeIns().unshift(record);
    if (!log('استبدال مرتبط بتقسيط', `${customerName}: ${newUnitLabel} ← ${oldModel}`, calc.tradeInValue, 'الاستبدال')) {
      restoreTradeInState(rollback);
      return toast('تعذر حفظ عملية الاستبدال؛ أُعيدت البيانات إلى حالتها السابقة.', true);
    }
    closeSheet();
    toast('تم تسجيل الاستبدال؛ أكمل بيانات عقد التقسيط الآن');
    startWizardFromTradeIn(id);
    return;
  }

  // 2) بيع الوحدة الجديدة وإخراجها من المخزون
  const beforeNew = availableUnitCount(newUnit.productId);
  Object.assign(newUnit, {
    status: 'sold',
    stockCounted: true,
    soldTo: customerName,
    soldPhone: customerPhone,
    soldDate: date,
    salePrice: calc.newPrice,
    unitCostAtSale: r(Math.max(0,N(newUnit.cost??newUnit.purchasePrice??0))),
    salePaid: calc.diff > 0 ? calc.paid : calc.newPrice,
    saleRemaining: calc.remaining,
    saleSourceType: 'trade_in',
    saleSourceId: id
  });
  syncMaterialUnitCount(newUnit.productId);
  db.stockMoves.unshift({
    id: uid(),
    product: newUnit.productId,
    productName: newUnit.productName || '',
    type: 'out',
    qty: 1,
    before: beforeNew,
    after: availableUnitCount(newUnit.productId),
    date,
    note: `استبدال صادر: ${newUnitLabel} (${customerName})`,
    tradeInId: id,
    created: new Date().toISOString()
  });

  // 3) حركة الخزينة المرتبطة بالفرق
  db.cashMoves = db.cashMoves || [];
  let cashMoveId = '';
  if (calc.diff > 0 && calc.paid > 0) {
    cashMoveId = uid();
    db.cashMoves.push({
      id: cashMoveId,
      type: 'in',
      sourceType: 'trade_in',
      sourceId: id,
      title: `فرق استبدال من ${customerName}`,
      amount: calc.paid,
      date,
      method,
      notes: methodNote(method, `استبدال ${newUnitLabel} مقابل ${oldModel}${notes ? ' — ' + notes : ''}`),
      created: new Date().toISOString()
    });
  } else if (calc.diff < 0 && calc.payout > 0) {
    cashMoveId = uid();
    db.cashMoves.push({
      id: cashMoveId,
      type: 'out',
      sourceType: 'trade_in',
      sourceId: id,
      title: `فرق استبدال مصروف للعميل ${customerName}`,
      amount: calc.payout,
      date,
      method,
      notes: methodNote(method, `صرف فرق استبدال ${oldModel} مقابل ${newUnitLabel}${notes ? ' — ' + notes : ''}`),
      created: new Date().toISOString()
    });
  }

  // 4) تسجيل المتبقي الآجل في حساب العميل إن وجد
  let creditSaleId = '';
  if (calc.remaining > 0 && customerId) {
    creditSaleId = uid();
    db.creditSales = db.creditSales || [];
    db.creditSales.push({
      id: creditSaleId,
      customerId,
      item: `فرق استبدال: ${newUnitLabel} مقابل ${oldModel}`,
      productId: newUnit.productId || '',
      unitId: newUnit.id,
      unitName: newUnitLabel,
      qty: 1,
      unitPrice: calc.remaining,
      total: calc.remaining,
      date,
      invoice: '',
      notes: notes || 'متبقي عملية استبدال',
      sourceType: 'trade_in',
      sourceId: id,
      createdAt: Date.now()
    });
  }

  const record = {
    id,
    date,
    customerId,
    customerName,
    customerPhone,
    newUnitId: newUnit.id,
    newUnitLabel,
    newPrice: calc.newPrice,
    newUnitCost: r(Math.max(0,N(newUnit.cost??newUnit.purchasePrice??0))),
    oldUnitId,
    oldModel,
    oldColor,
    oldChassis,
    oldEngine,
    oldCondition,
    tradeInValue: calc.tradeInValue,
    diff: calc.diff,
    paid: calc.paid,
    remaining: calc.remaining,
    payout: calc.payout,
    method,
    cashMoveId,
    creditSaleId,
    notes,
    createdAt: new Date().toISOString()
  };
  ensureTradeIns().unshift(record);
  if (!log('عملية استبدال', `${customerName}: ${newUnitLabel} ← ${oldModel}`, calc.diff, 'الاستبدال')) {
    restoreTradeInState(rollback);
    return toast('تعذر حفظ عملية الاستبدال؛ أُعيدت البيانات إلى حالتها السابقة. حرر مساحة التخزين ثم أعد المحاولة.', true);
  }
  closeSheet();
  render();
  toast('تم تنفيذ الاستبدال وإضافة الوحدة المستعملة للمخزون');
}

function confirmDeleteTradeIn(id) {
  const x = ensureTradeIns().find(item => String(item.id) === String(id));
  if (!x) return;
  confirmBox(`إلغاء وحذف عملية الاستبدال مع ${esc(x.customerName)}؟ ستعود الوحدة الجديدة للمخزون وتُحذف المستعملة والحركة المالية المرتبطة.`, `deleteTradeIn('${esc(id)}')`);
}

function deleteTradeIn(id) {
  const list = ensureTradeIns();
  const idx = list.findIndex(item => String(item.id) === String(id));
  if (idx < 0) return;
  const x = list[idx];
  if (x.contractId && typeof con === 'function' && con(x.contractId)) {
    return toast('لا يمكن إلغاء الاستبدال لأنه مرتبط بعقد تقسيط قائم. احذف العقد أولاً إذا أردت إلغاء الاستبدال.', true);
  }
  const sale = (db.creditSales || []).find(s => String(s.id) === String(x.creditSaleId || '') || (s.sourceType === 'trade_in' && String(s.sourceId) === String(x.id)));
  if (sale) {
    const customerId = String(sale.customerId || x.customerId || '');
    const saleUnit = sale.unitId ? unitById(sale.unitId) : null;
    const allocatedPaymentIds = new Set((saleUnit?.salePayments || []).map(p => String(p.sourcePaymentId || '')).filter(Boolean));
    const isLinked = row => [row.saleId,row.creditSaleId,row.sourceSaleId,row.tradeInId,row.sourceId].some(ref => ref !== undefined && ref !== null && [String(sale.id),String(x.id)].includes(String(ref)));
    const linkedPayments = (db.creditPayments || []).some(p => isLinked(p) || allocatedPaymentIds.has(String(p.id)));
    const linkedDiscounts = (db.creditDiscounts || []).some(d => isLinked(d));
    const otherSalesTotal = sum((db.creditSales || []).filter(s => String(s.customerId || '') === customerId && String(s.id) !== String(sale.id)).map(s => N(s.total ?? s.amount ?? s.unitPrice ?? 0)));
    const customerSettlements = sum((db.creditPayments || []).filter(p => String(p.customerId || '') === customerId).map(p => p.amount)) + sum((db.creditDiscounts || []).filter(d => String(d.customerId || '') === customerId).map(d => d.amount));
    if (linkedPayments || linkedDiscounts || customerSettlements > otherSalesTotal + 0.01) {
      return toast('لا يمكن إلغاء الاستبدال: توجد دفعات أو خصومات مرتبطة بمبيعات العميل. عالج كشف الحساب أولاً حتى لا تصبح الدفعات أكبر من المبيعات المتبقية.', true);
    }
  }
  const rollback = snapshotTradeInState();
  const oldUnit = unitById(x.oldUnitId);
  if (oldUnit && oldUnit.status === 'sold') {
    return toast('لا يمكن إلغاء الاستبدال لأن الوحدة المستعملة تم بيعها بالفعل', true);
  }
  if (oldUnit) {
    db.productUnits = (db.productUnits || []).filter(u => String(u.id) !== String(oldUnit.id));
    syncMaterialUnitCount(oldUnit.productId);
  }
  const newUnit = unitById(x.newUnitId);
  if (newUnit && x.settlementMode !== 'installment') {
    Object.assign(newUnit, {
      status: 'available',
      soldTo: '',
      soldPhone: '',
      soldDate: '',
      salePrice: null,
      unitCostAtSale: null,
      salePaid: null,
      saleRemaining: null,
      saleSourceType: '',
      saleSourceId: ''
    });
    syncMaterialUnitCount(newUnit.productId);
  }
  db.cashMoves = (db.cashMoves || []).filter(m => !(m.sourceType === 'trade_in' && String(m.sourceId) === String(id)));
  db.stockMoves = (db.stockMoves || []).filter(m => String(m.tradeInId || '') !== String(id));
  if (x.creditSaleId) {
    db.creditSales = (db.creditSales || []).filter(s => String(s.id) !== String(x.creditSaleId));
  }
  list.splice(idx, 1);
  if (!log('إلغاء استبدال', `${x.customerName}: ${x.newUnitLabel}`, x.diff, 'الاستبدال')) {
    restoreTradeInState(rollback);
    return toast('تعذر حفظ إلغاء الاستبدال؛ أُعيدت البيانات إلى حالتها السابقة. حرر مساحة التخزين ثم أعد المحاولة.', true);
  }
  closeSheet();
  render();
  toast('تم إلغاء عملية الاستبدال وإرجاع المخزون');
}

function printTradeInReport(id) {
  const x = ensureTradeIns().find(item => String(item.id) === String(id));
  if (!x) return;
  const cur = esc(S().currency);
  const html = `<div class="paper" dir="rtl" style="padding:18px;background:#fff;color:#000">
    ${docTop('محضر وفاتورة استبدال')}
    <table class="tbl" style="width:100%;margin-top:12px">
      <tr><th>اسم العميل</th><td>${esc(x.customerName)}</td><th>الهاتف</th><td>${esc(x.customerPhone || '—')}</td></tr>
      <tr><th>التاريخ</th><td>${dateStr(x.date || '—')}</td><th>طريقة الدفع</th><td>${esc(x.method || 'نقدي')}</td></tr>
    </table>
    <h4 style="margin:12px 0 6px">1) الوحدة الجديدة (المباعة للعميل)</h4>
    <table class="tbl" style="width:100%">
      <tr><th>البيان</th><td>${esc(x.newUnitLabel)}</td><th>سعر البيع</th><td><b>${fmt(x.newPrice)} ${cur}</b></td></tr>
    </table>
    <h4 style="margin:12px 0 6px">2) الوحدة المستعملة (المستلمة من العميل)</h4>
    <table class="tbl" style="width:100%">
      <tr><th>الموديل</th><td>${esc(x.oldModel)}</td><th>اللون</th><td>${esc(x.oldColor || '—')}</td></tr>
      <tr><th>الشاسيه</th><td>${esc(x.oldChassis || '—')}</td><th>الموتور</th><td>${esc(x.oldEngine || '—')}</td></tr>
      <tr><th>الحالة</th><td>${esc(x.oldCondition || 'جيد')}</td><th>تقييم الاستبدال</th><td><b>${fmt(x.tradeInValue)} ${cur}</b></td></tr>
    </table>
    <h4 style="margin:12px 0 6px">3) التسوية المالية</h4>
    <table class="tbl" style="width:100%">
      <tr><th>الفرق الصافي</th><td><b>${N(x.diff) >= 0 ? 'مطلوب من العميل: ' : 'مصروف للعميل: '}${fmt(Math.abs(N(x.diff)))} ${cur}</b></td>
          <th>المدفوع / المتبقي</th><td>${fmt(x.paid)} / ${fmt(x.remaining)} ${cur}</td></tr>
      ${x.notes ? `<tr><th>ملاحظات</th><td colspan="3">${esc(x.notes)}</td></tr>` : ''}
    </table>
    <div style="display:flex;justify-content:space-between;margin-top:34px;font-size:13px;font-weight:700">
      <span>توقيع العميل: ________________</span>
      <span>توقيع المعرض: ________________</span>
    </div>
  </div>`;
  openSheet('محضر استبدال', `${html}<div class="grid2" style="margin-top:12px">${btn('إرسال واتساب (صورة)', "shareSheetPaperAsImage('محضر وفاتورة استبدال')", 'good full')}${btn('إرسال واتساب (PDF)', "shareSheetPaperAsPdf('محضر وفاتورة استبدال')", 'soft full')}</div><div class="grid2" style="margin-top:8px">${btn('طباعة', "printSheetPaper('محضر وفاتورة استبدال')", 'full')}${btn('إغلاق', 'closeSheet()', 'out full')}</div>`);
}


function startWizardFromTradeIn(tradeInId) {
  const x = ensureTradeIns().find(item => String(item.id) === String(tradeInId));
  if (!x) return toast('عملية الاستبدال غير موجودة', true);
  if (x.contractId && typeof con === 'function' && con(x.contractId)) {
    cid = x.contractId;
    go('detail');
    return;
  }
  const newUnit = typeof unitById === 'function' ? unitById(x.newUnitId) : null;
  if (!newUnit || !isUnitInStock(newUnit)) {
    return toast('الوحدة الجديدة المرتبطة بالاستبدال لم تعد متاحة في المخزون', true);
  }
  startWizard();
  if (!draft) return;
  const prod = get('products', newUnit.productId);
  draft.customer = x.customerId || '';
  draft.productId = newUnit.productId;
  draft.unitId = newUnit.id;
  draft.unitName = unitIdentity(newUnit);
  draft.item = (prod ? prod.name + ' — ' : '') + unitIdentity(newUnit);
  draft.cost = r(Math.max(0, N(newUnit.cost ?? newUnit.purchasePrice ?? 0)));
  draft.priceMode = 'direct';
  draft.total = r(N(x.newPrice));
  draft.advance = r(N(x.totalAdvance ?? x.tradeInValue));
  draft.advanceMethod = x.method || 'نقدي';
  draft.date = x.date || today();
  draft.first = addDate(draft.date, draft.period || 'monthly', Math.max(1, Math.floor(N(draft.repeat) || 1)));
  draft.tradeInId = x.id;
  draft.tradeInValue = r(N(x.tradeInValue));
  draft.tradeInCashAdvance = r(N(x.cashAdvance ?? x.paid ?? 0));
  draft.notes = `مرتبط بعملية استبدال (${x.oldModel}${x.oldChassis ? ' — شاسيه ' + x.oldChassis : ''}) بقيمة ${fmt(x.tradeInValue)} ${S().currency}${x.notes ? ' | ' + x.notes : ''}`;
  step = 0;
  render();
  if (typeof window !== 'undefined') window.scrollTo(0, 0);
}
/* v2.27.4 — Theme-aware in-app picker for every HTML select.
   The Android WebView's native popup is suppressed on pointer-down, but the
   custom dialog is opened only after pointer-up/click dispatch has completed.
   This avoids the opening tap landing on the newly-created backdrop and
   immediately closing the dialog. The original select remains the data source. */
(function installNagehThemeSelectPicker(){
  'use strict';
  if(typeof document==='undefined'||!document.body||document.__nagehSelectPickerInstalled)return;
  document.__nagehSelectPickerInstalled=true;

  let root=null,activeSelect=null,optionButtons=[];
  let pendingPointer=null,openingBackdropGuard=null,pointerSequence=0,lastPointerSelect=null,lastPointerSelectUntil=0;

  function findSelect(target){
    let node=target;
    while(node&&node!==document){
      if(node.tagName&&String(node.tagName).toLowerCase()==='select')return node;
      node=node.parentNode;
    }
    return null;
  }

  function optionLabel(option){
    const value=String(option.label||option.textContent||'').trim();
    return value||'—';
  }

  function selectTitle(select){
    const labelled=select.getAttribute('aria-label')||select.getAttribute('title');
    if(labelled)return labelled;
    const label=select.closest?select.closest('label'):null;
    const caption=label&&label.querySelector?label.querySelector('span'):null;
    const text=caption&&caption.textContent?caption.textContent.trim():'';
    return text||'اختر من القائمة';
  }

  function ensureRoot(){
    if(root&&root.isConnected)return root;
    root=document.createElement('div');
    root.id='nageh-select-picker';
    root.className='nageh-select-picker';
    root.hidden=true;
    root.innerHTML='<div class="nageh-select-backdrop" data-picker-close="1"></div><section class="nageh-select-dialog" role="dialog" aria-modal="true" aria-labelledby="nageh-select-title"><header class="nageh-select-head"><h2 id="nageh-select-title"></h2><button type="button" class="nageh-select-close" aria-label="إغلاق" data-picker-close="1">×</button></header><div class="nageh-select-search-wrap"><input class="nageh-select-search" type="search" autocomplete="off" placeholder="ابحث في الخيارات..." aria-label="ابحث في الخيارات"></div><div class="nageh-select-options" role="listbox"></div></section>';
    document.body.appendChild(root);
    root.addEventListener('click',function(event){
      // Ignore the original tap if a WebView retargets it to any part of the
      // newly inserted dialog (backdrop or option), not just the backdrop.
      if(isOpeningGestureClick(event)){
        event.preventDefault();
        if(event.stopPropagation)event.stopPropagation();
        return;
      }
      const close=event.target&&event.target.closest?event.target.closest('[data-picker-close]'):null;
      if(close){event.preventDefault();closePicker(true);return;}
      const button=event.target&&event.target.closest?event.target.closest('.nageh-select-option'):null;
      if(button&&!button.disabled){event.preventDefault();commitOption(Number(button.dataset.optionIndex));}
    });
    root.addEventListener('keydown',function(event){
      if(event.key==='Escape'){event.preventDefault();closePicker(true);}
    });
    const search=root.querySelector('.nageh-select-search');
    search.addEventListener('input',filterOptions);
    return root;
  }

  function isOpeningGestureClick(event){
    const guard=openingBackdropGuard;
    if(!guard)return false;
    const now=Date.now();
    if(now>guard.until){openingBackdropGuard=null;return false;}
    const x=Number(event.clientX||0),y=Number(event.clientY||0);
    const samePoint=Math.abs(x-guard.x)<=6&&Math.abs(y-guard.y)<=6;
    if(samePoint){openingBackdropGuard=null;return true;}
    return false;
  }

  function filterOptions(){
    if(!root)return;
    const query=normalizeArabicSearch(root.querySelector('.nageh-select-search').value||'');
    optionButtons.forEach(button=>{
      const text=normalizeArabicSearch(button.dataset.searchText||'');
      button.hidden=!!query&&!text.includes(query);
    });
    const empty=root.querySelector('.nageh-select-empty');
    const visible=optionButtons.some(button=>!button.hidden);
    if(empty)empty.hidden=visible;
  }

  function openPicker(select){
    if(!select||!select.isConnected||select.disabled||select.multiple||!select.options||!select.options.length)return false;
    const ui=ensureRoot();
    activeSelect=select;
    const title=ui.querySelector('#nageh-select-title');
    title.textContent=selectTitle(select);
    const searchWrap=ui.querySelector('.nageh-select-search-wrap');
    const search=ui.querySelector('.nageh-select-search');
    const list=ui.querySelector('.nageh-select-options');
    list.textContent='';
    optionButtons=[];
    const options=Array.from(select.options);
    searchWrap.hidden=options.length<9;
    search.value='';
    let currentGroup='';
    options.forEach((option,index)=>{
      const parent=option.parentElement;
      const group=parent&&String(parent.tagName||'').toLowerCase()==='optgroup'?(parent.label||''):'';
      if(group&&group!==currentGroup){
        const heading=document.createElement('div');
        heading.className='nageh-select-group';
        heading.textContent=group;
        list.appendChild(heading);
      }
      currentGroup=group;
      if(option.hidden)return;
      const button=document.createElement('button');
      button.type='button';
      button.className='nageh-select-option'+(index===select.selectedIndex?' is-selected':'');
      button.setAttribute('role','option');
      button.setAttribute('aria-selected',index===select.selectedIndex?'true':'false');
      button.dataset.optionIndex=String(index);
      button.dataset.searchText=optionLabel(option);
      button.disabled=!!(option.disabled||(parent&&parent.disabled));
      const label=document.createElement('span');
      label.className='nageh-select-option-label';
      label.textContent=optionLabel(option);
      const mark=document.createElement('span');
      mark.className='nageh-select-option-mark';
      mark.setAttribute('aria-hidden','true');
      mark.textContent=index===select.selectedIndex?'✓':'';
      button.append(label,mark);
      list.appendChild(button);
      optionButtons.push(button);
    });
    const empty=document.createElement('div');
    empty.className='nageh-select-empty';
    empty.textContent='لا توجد خيارات مطابقة';
    empty.hidden=true;
    list.appendChild(empty);
    ui.hidden=false;
    ui.setAttribute('data-theme',document.documentElement.getAttribute('data-theme')||'emerald');
    ui.classList.toggle('dark',document.documentElement.classList.contains('dark'));
    const selected=optionButtons.find(button=>Number(button.dataset.optionIndex)===select.selectedIndex);
    if(selected&&typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
      if(!root||root.hidden||!selected.isConnected)return;
      try{selected.scrollIntoView({block:'nearest'});}catch(_){}
    });
    return true;
  }

  function closePicker(restoreFocus=false){
    if(!root||root.hidden)return false;
    const previous=activeSelect;
    activeSelect=null;
    root.hidden=true;
    optionButtons=[];
    if(restoreFocus&&previous&&previous.isConnected){
      try{previous.focus({preventScroll:true});}catch(_){try{previous.focus();}catch(__){}}
    }
    return true;
  }

  function commitOption(index){
    const select=activeSelect;
    if(!select||!select.isConnected)return closePicker(false);
    const option=select.options[index];
    if(!option||option.disabled||(option.parentElement&&option.parentElement.disabled))return;
    const changed=select.selectedIndex!==index;
    select.selectedIndex=index;
    closePicker(false);
    if(changed){
      try{select.dispatchEvent(new Event('input',{bubbles:true}));}catch(_){}
      try{select.dispatchEvent(new Event('change',{bubbles:true}));}catch(_){}
    }
    if(select.isConnected){
      try{select.focus({preventScroll:true});}catch(_){try{select.focus();}catch(__){}}
    }
  }

  function validSelect(select){return !!(select&&!select.disabled&&!select.multiple&&select.options&&select.options.length);}

  function onPointerDown(event){
    const select=findSelect(event.target);
    if(!validSelect(select))return;
    if(event.button!==undefined&&event.button!==0)return;
    // Cancel Android's native popup, but don't insert an overlay while this
    // pointer sequence is still in progress.
    if(event.cancelable)event.preventDefault();
    if(event.stopPropagation)event.stopPropagation();
    pendingPointer={select,pointerId:event.pointerId,sequence:++pointerSequence,x:Number(event.clientX||0),y:Number(event.clientY||0)};
  }

  function onPointerUp(event){
    const pending=pendingPointer;
    if(!pending)return;
    if(pending.pointerId!==undefined&&event.pointerId!==undefined&&pending.pointerId!==event.pointerId)return;
    pendingPointer=null;
    lastPointerSelect=pending.select;
    lastPointerSelectUntil=Date.now()+1000;
    openingBackdropGuard={x:Number(event.clientX||pending.x),y:Number(event.clientY||pending.y),until:Date.now()+400,sequence:pending.sequence};
    // A task boundary lets the original pointerup/click finish before the
    // full-screen backdrop is placed above the page.
    setTimeout(()=>{
      if(pending.sequence!==pointerSequence||!pending.select.isConnected)return;
      openPicker(pending.select);
    },0);
  }

  function onPointerCancel(event){
    if(!pendingPointer)return;
    if(pendingPointer.pointerId!==undefined&&event.pointerId!==undefined&&pendingPointer.pointerId!==event.pointerId)return;
    pendingPointer=null;
    lastPointerSelect=null;
    lastPointerSelectUntil=0;
    pointerSequence++;
  }

  function onClick(event){
    const select=findSelect(event.target);
    if(!validSelect(select))return;
    // Pointer-based activation is handled after pointerup. A detail=0 click is
    // an accessibility/legacy keyboard activation and needs its own fallback.
    if(event.cancelable)event.preventDefault();
    if(event.stopPropagation)event.stopPropagation();
    if(event.detail===0&&!pendingPointer){
      if(root&&!root.hidden)return;
      setTimeout(()=>openPicker(select),0);
      return;
    }
    // Fallback for older browsers without Pointer Events. Do not open twice
    // when this click belongs to the pointer sequence already handled above.
    if(event.detail>0&&!pendingPointer){
      if(lastPointerSelect===select&&Date.now()<=lastPointerSelectUntil)return;
      setTimeout(()=>openPicker(select),0);
    }
  }

  document.addEventListener('pointerdown',onPointerDown,true);
  document.addEventListener('pointerup',onPointerUp,true);
  document.addEventListener('pointercancel',onPointerCancel,true);
  document.addEventListener('click',onClick,true);
  document.addEventListener('keydown',function(event){
    if(root&&!root.hidden&&event.key==='Escape'){event.preventDefault();closePicker(true);return;}
    const select=findSelect(event.target);
    if(!validSelect(select))return;
    if(['Enter',' ','ArrowDown'].includes(event.key)){
      event.preventDefault();
      event.stopPropagation();
      openPicker(select);
    }
  },true);

  if(typeof window!=='undefined'&&typeof window.nagehHandleHardwareBack==='function'){
    const previousBack=window.nagehHandleHardwareBack;
    window.nagehHandleHardwareBack=function(){if(closePicker(true))return;return previousBack.apply(this,arguments);};
  }
  if(typeof window!=='undefined')window.nagehCloseSelectPicker=()=>closePicker(true);
})();

/* === v2.27.0: عرض كل حقول التاريخ بأرقام إنجليزية YYYY/MM/DD مهما كانت لغة الهاتف === */
// منتقي التاريخ نفسه يظل منتقي النظام؛ نغيّر فقط النص الظاهر داخل الحقل.
function paintDateInput(el, force) {
  if (!el || el.tagName !== 'INPUT') return;
  const text = el.value ? el.value.replace(/-/g, '/') : 'YYYY/MM/DD';
  const color = typeof getComputedStyle === 'function' ? getComputedStyle(el).color : '#000';
  const filled = el.value ? '1' : '0.65';
  const sig = text + '|' + color + '|' + filled;
  if (!force && el.dataset && el.dataset.enDateSig === sig) return;
  if (el.dataset) el.dataset.enDateSig = sig;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="24">' +
    '<text x="70" y="17" text-anchor="middle" direction="ltr" font-family="Roboto,Arial,sans-serif" font-size="16" font-weight="700" fill="' +
    color +
    '" fill-opacity="' +
    filled +
    '">' +
    text +
    '</text></svg>';
  el.style.setProperty('background-image', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")', 'important');
  el.style.setProperty('background-repeat', 'no-repeat', 'important');
  el.style.setProperty('background-position', 'center', 'important');
  el.style.setProperty('background-size', '140px 24px', 'important');
}

function setupDateInput(el) {
  if (!el || el.dataset.enDate) return;
  el.dataset.enDate = '1';
  const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  // الكود يغيّر القيمة أحياناً (اليوم / أمس) دون حدث، فنعيد الرسم عند الإسناد.
  if (native && native.get && native.set) {
    Object.defineProperty(el, 'value', {
      configurable: true,
      get() {
        return native.get.call(this);
      },
      set(v) {
        native.set.call(this, v);
        paintDateInput(this, false);
      }
    });
  }
  el.addEventListener('input', () => paintDateInput(el, false));
  el.addEventListener('change', () => paintDateInput(el, false));
  paintDateInput(el, true);
}

function scanDateInputsIn(node) {
  if (!node || node.nodeType !== 1) return;
  if (node.matches && node.matches('input[type="date"]')) setupDateInput(node);
  if (node.querySelectorAll) node.querySelectorAll('input[type="date"]').forEach(setupDateInput);
}

function repaintAllDateInputs() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('input[type="date"]').forEach(el => {
    setupDateInput(el);
    paintDateInput(el, true);
  });
}

if (typeof document !== 'undefined' && typeof MutationObserver === 'function' && document.documentElement) {
  // نراقب العقد المضافة فقط بدلاً من مسح كامل الصفحة مع كل تغيير DOM.
  new MutationObserver(records => {
    for (const rec of records) {
      if (rec.type === 'childList') {
        for (const node of rec.addedNodes) scanDateInputsIn(node);
      }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  // عند تغيير الثيم أو الوضع الليلي نعيد رسم ألوان النصوص داخل حقول التاريخ فوراً.
  new MutationObserver(() => repaintAllDateInputs()).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class']
  });
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('nageh-theme-change', () => repaintAllDateInputs());
  }
  scanDateInputsIn(document.documentElement);
}

/* === v2.26.0: إشعارات الأقساط على الهاتف (@capacitor/local-notifications) === */
const DUE_NOTIF_BASE = 742000;
const DUE_NOTIF_MAX = 60;
const DUE_NOTIF_DAYS = 30;
const DUE_NOTIF_TEST_ID = 742999;
const DUE_NOTIF_CHANNEL_ID = 'nageh-due-alerts';

// دالة حساب فقط: تحدد الإشعارات القادمة دون لمس الهاتف أو البيانات.
function planDueNotifications(rows, opt, now) {
  if (!opt.alerts) return [];
  const pad = n => String(n).padStart(2, '0');
  const key = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const [hh, mm] = String(opt.time || '09:00').split(':').map(Number);
  const before = Math.max(1, Number(opt.beforeDays) || 1);
  const out = [];
  for (let n = 0; n < DUE_NOTIF_DAYS; n++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, hh || 0, mm || 0);
    if (at <= now) continue;
    const day = key(at);
    const ahead = key(new Date(at.getFullYear(), at.getMonth(), at.getDate() + before));
    const groups = [
      ['أقساط متأخرة', opt.late ? rows.filter(x => x.date < day) : []],
      ['أقساط مستحقة اليوم', opt.due ? rows.filter(x => x.date === day) : []],
      ['أقساط تستحق قريباً', opt.before ? rows.filter(x => x.date === ahead) : []]
    ].filter(g => g[1].length);
    if (!groups.length) continue;
    if (opt.group) {
      out.push({
        at,
        title: 'معرض الناجح: تذكير الأقساط',
        body: groups.map(g => g[0] + ': ' + g[1].length).join(' • ')
      });
    } else {
      // المتأخر يبقى مجمعاً حتى لا يتكرر كل قسط يومياً.
      for (const [title, list] of groups) {
        if (title === 'أقساط متأخرة') {
          out.push({ at, title, body: 'عدد الأقساط: ' + list.length });
        } else {
          for (const x of list) out.push({ at, title, body: x.name + ' — ' + x.amount });
        }
      }
    }
    if (out.length >= DUE_NOTIF_MAX) break;
  }
  return out.slice(0, DUE_NOTIF_MAX).map((x, i) => ({ ...x, id: DUE_NOTIF_BASE + i }));
}

function dueNotifNative() {
  const cap = window.Capacitor;
  return !!(
    cap &&
    cap.isNativePlatform &&
    cap.isNativePlatform() &&
    cap.isPluginAvailable &&
    cap.isPluginAvailable('LocalNotifications')
  );
}

function dueNotifCall(method, options) {
  const cap = window.Capacitor;
  const plugin = cap && cap.Plugins && cap.Plugins.LocalNotifications;
  if (plugin && typeof plugin[method] === 'function') {
    return plugin[method](options);
  }
  return capacitorNativeCall('LocalNotifications', method, options);
}

function dueNotifErrText(e) {
  if (!e) return 'خطأ غير معروف';
  if (typeof e === 'string') return e;
  return e.message || e.errorMessage || e.localizedDescription || e.code || String(e);
}

async function ensureDueNotifChannel() {
  try {
    await dueNotifCall('createChannel', {
      id: DUE_NOTIF_CHANNEL_ID,
      name: 'تذكير الأقساط',
      description: 'إشعارات الأقساط المستحقة والمتأخرة في معرض الناجح',
      importance: 5,
      visibility: 1,
      vibration: true
    });
  } catch (e) {
    console.warn('Notification channel creation skipped', e);
  }
}

async function scheduleDueNotifWithFallback(items) {
  const build = (withSmall, withLarge) => items.map(n => {
    const o = {
      id: n.id,
      title: n.title,
      body: n.body,
      channelId: DUE_NOTIF_CHANNEL_ID,
      schedule: { at: n.at, allowWhileIdle: true }
    };
    if (withSmall) o.smallIcon = 'ic_stat_nageh';
    if (withLarge) o.largeIcon = 'nageh_large';
    return o;
  });
  const serializeAt = list => list.map(o => ({
    ...o,
    schedule: { ...o.schedule, at: o.schedule.at instanceof Date ? o.schedule.at.toISOString() : o.schedule.at }
  }));
  const cap = window.Capacitor;
  const hasProxy = !!(cap && cap.Plugins && cap.Plugins.LocalNotifications && typeof cap.Plugins.LocalNotifications.schedule === 'function');
  const send = list => dueNotifCall('schedule', { notifications: hasProxy ? list : serializeAt(list) });
  try {
    return await send(build(true, true));
  } catch (e1) {
    console.warn('Schedule with largeIcon failed, retrying without largeIcon', e1);
    try {
      return await send(build(true, false));
    } catch (e2) {
      console.warn('Schedule with smallIcon failed, retrying with default icon', e2);
      return await send(build(false, false));
    }
  }
}

let dueNotifTimer = 0;
let dueNotifChain = Promise.resolve();
function scheduleDueNotifications(askPermission) {
  if (!dueNotifNative()) return;
  clearTimeout(dueNotifTimer);
  dueNotifTimer = setTimeout(() => {
    dueNotifChain = dueNotifChain
      .then(() => syncDueNotifications(askPermission))
      .catch(e => {
        console.warn('Due notifications failed', e);
        if (askPermission && typeof toast === 'function') {
          toast('تعذر جدولة الإشعارات: ' + dueNotifErrText(e), true);
        }
      });
  }, askPermission ? 200 : 1500);
}

async function syncDueNotifications(askPermission) {
  if (dbLoadFailed) return;
  const pending = await dueNotifCall('getPending');
  const mine = (pending.notifications || []).filter(
    n => n.id >= DUE_NOTIF_BASE && n.id < DUE_NOTIF_BASE + DUE_NOTIF_MAX
  );
  if (mine.length) await dueNotifCall('cancel', { notifications: mine.map(n => ({ id: n.id })) });
  if (!S().alerts) {
    if (askPermission && typeof toast === 'function') toast('تم إيقاف تنبيهات الأقساط');
    return;
  }
  let perm = await dueNotifCall('checkPermissions');
  if (perm.display !== 'granted' && askPermission) perm = await dueNotifCall('requestPermissions');
  if (perm.display !== 'granted') {
    if (askPermission && typeof toast === 'function') {
      toast('اسمح بالإشعارات من إعدادات الهاتف حتى تصلك التذكيرات', true);
    }
    return;
  }
  await ensureDueNotifChannel();
  const rows = db.contracts.flatMap(c =>
    (c.installments || [])
      .filter(i => irem(i) > 0 && i.date)
      .map(i => ({
        date: i.date,
        name: customer(c).name || 'زبون',
        amount: fmt(irem(i)) + ' ' + S().currency
      }))
  );
  const list = planDueNotifications(rows, S(), new Date());
  if (askPermission && !S().group && list.length >= DUE_NOTIF_MAX && typeof toast === 'function') {
    toast('عدد التنبيهات كبير (60 كحد أقصى). يُنصح بتفعيل «تجميع التنبيهات» لعدم تفويت أيام قادمة.');
  }
  if (list.length) {
    await scheduleDueNotifWithFallback(list);
    if (askPermission && typeof toast === 'function') {
      toast('تمت جدولة ' + list.length + ' تنبيه بنجاح');
    }
  } else if (askPermission && typeof toast === 'function') {
    toast('لا توجد أقساط مطابقة للجدولة في الـ 30 يوماً القادمة');
  }
}

async function testDueNotification() {
  if (!dueNotifNative()) {
    if (typeof toast === 'function') toast('الإشعارات التجريبية متاحة فقط داخل تطبيق أندرويد', true);
    return;
  }
  try {
    let perm = await dueNotifCall('checkPermissions');
    if (perm.display !== 'granted') perm = await dueNotifCall('requestPermissions');
    if (perm.display !== 'granted') {
      toast('صلاحية الإشعارات مرفوضة — فعّلها من إعدادات التطبيق في الهاتف', true);
      return;
    }
    await ensureDueNotifChannel();
    const at = new Date(Date.now() + 5000);
    await scheduleDueNotifWithFallback([
      {
        id: DUE_NOTIF_TEST_ID,
        title: 'معرض الناجح: اختبار الإشعارات',
        body: 'الإشعارات تعمل بنجاح على هاتفك ✓',
        at
      }
    ]);
    toast('سيصلك إشعار تجريبي خلال 5 ثوانٍ...');
  } catch (e) {
    console.warn('Test notification failed', e);
    toast('فشل إرسال الإشعار التجريبي: ' + dueNotifErrText(e), true);
  }
}

if (typeof window !== 'undefined' && typeof document !== 'undefined' && window.Capacitor) {
  // ربط عبر أحداث التطبيق بدلاً من استبدال دوال الحفظ مباشرة.
  window.addEventListener('nageh-data-saved', () => scheduleDueNotifications(false));
  window.addEventListener('nageh-alerts-saved', () => scheduleDueNotifications(true));
  document.addEventListener('visibilitychange', () => scheduleDueNotifications(false));
  // لا نطلب صلاحية الإشعارات قسراً عند أول فتح للتطبيق؛ تُطلب عند حفظ إعدادات التنبيهات.
  scheduleDueNotifications(false);
}

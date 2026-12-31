
'use strict';
const BRAND='معرض الناجح للتجارة وتوزيع الموتوسيكلات والتروسيكلات بالشعراوي – حوش عيسى – البحيرة | 01141720035', AG='شركة الناجح', AGWA='https://wa.me/201141720035', KEY='nageh_installments_v1', APP_VERSION='2.27.12';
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

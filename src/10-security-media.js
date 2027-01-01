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

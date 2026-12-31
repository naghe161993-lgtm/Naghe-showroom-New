import { initializeApp, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence, getFirestore, doc, collection, getDoc, getDocFromServer, getDocs, deleteDoc, setDoc, onSnapshot, runTransaction, serverTimestamp, query, where } from './vendor/firebase-sdk.js';

// إعداد Firebase الخاص بتطبيق معرض الناجح
const firebaseConfig = {
  apiKey: 'AIzaSyAlW6UV1-V4at9-mB6o7vTP5plqK_1UT6g',
  authDomain: 'naghe-c5b73.firebaseapp.com',
  projectId: 'naghe-c5b73',
  storageBucket: 'naghe-c5b73.firebasestorage.app',
  messagingSenderId: '789514008930',
  appId: '1:789514008930:web:fe87b84e8a7082333ed43b',
  measurementId: 'G-57J4BV9XNK'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const firestore = getFirestore(app);
const cloudRef = doc(firestore, 'showrooms', 'nageh-main');
// UID الوحيد المسموح له باستخدام بيانات المعرض؛ وتُفرض الحماية أيضًا من Firestore Rules.
const ALLOWED_ACCOUNT_UID = '6DU0x6pXs5emKbShAxXNiegrAwk2';
const LOCAL_KEY = 'nageh_installments_v1';
const META_KEY = 'nageh_cloud_sync_meta_v1';
const PENDING_KEY = 'nageh_local_pending_sync_v1';
const localDateKey = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
// تقسيم الحمولة إلى أجزاء مستقلة؛ لا يوجد حد إجمالي مفروض من التطبيق.
const CHUNK_CHARS = 160000;
const UPLOAD_CONCURRENCY = 4;
let unsubscribe = null;
let knownRevision = null;
let inflightRevision = null;
let inflightGeneration = null;
let busy = false;
let dirty = false;
let timer = null;
let localChangeSeq = 0;
let cloudReady = false;
let cloudStarting = false;
let pendingCloud = null;
let currentUser = null;
let firstSnapshot = true;
let applyingCloud = false;
let cloudNoticeTimer = null;
// حالة اتصال مستقلة عن حالة تسجيل الدخول؛ لا نعرض اتصال Firebase إلا بعد تأكيد خادم Firestore.
let serverReachable = false;
let serverConnectionState = 'checking'; // checking | connected | offline | error
let syncPhase = 'idle'; // checking | uploading | pending | paused | synced | offline | error
let syncDetail = '';
let protectionPaused = false;
let cloudStatusError = '';
let lastServerCheckAt = null;

function emitCloudStatus() {
  try { window.dispatchEvent(new CustomEvent('nageh-cloud-status')); } catch {}
}
function setServerConnection(state, error='') {
  serverConnectionState = state;
  serverReachable = state === 'connected';
  cloudStatusError = error || '';
  if (state === 'connected') lastServerCheckAt = new Date().toISOString();
  emitCloudStatus();
}

const $ = id => document.getElementById(id);
const meta = () => { try { return JSON.parse(localStorage.getItem(META_KEY) || '{}'); } catch { return {}; } };
const setMeta = x => localStorage.setItem(META_KEY, JSON.stringify(x));
function localFingerprint(raw) { let a=2166136261,b=2246822519; for(let i=0;i<raw.length;i++){const c=raw.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b^c,3266489917);} return raw.length+':'+(a>>>0).toString(36)+':'+(b>>>0).toString(36); }
function stableJson(value) { if (value === null || typeof value !== 'object') return JSON.stringify(value) ?? 'null'; if (Array.isArray(value)) return '[' + value.map(v => stableJson(v)).join(',') + ']'; return '{' + Object.keys(value).filter(k => value[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + stableJson(value[k])).join(',') + '}'; }
function payloadFingerprint(payload) { return localFingerprint(stableJson(payload || {})); }
// يمنع إنشاء إصدار سحابي جديد إذا كانت الحمولة المحلية مطابقة بالفعل، حتى لو طلب المستخدم مزامنة يدوية.
function decideUploadAction(localHash, remoteHash, knownRev, remoteRev) {
  if (localHash === remoteHash) return 'identical';
  if (knownRev !== null && Number(remoteRev) !== Number(knownRev)) return 'conflict';
  return 'upload';
}
async function rememberRemotePayloadHash(remote, revision, hash) {
  if (typeof remote?.payloadHash === 'string' && remote.payloadHash) return;
  try {
    await runTransaction(firestore, async tx => {
      const snap = await tx.get(cloudRef);
      if (!snap.exists()) return;
      const current = snap.data();
      if (Number(current.revision || 0) !== Number(revision) || current.generation !== remote.generation) return;
      if (!current.payloadHash) tx.update(cloudRef, { payloadHash: hash });
    });
  } catch (e) { console.warn('Cloud payload fingerprint backfill deferred:', e); }
}
function localPendingState() { const marker=localStorage.getItem(PENDING_KEY); if(!marker)return {pending:false,verified:false}; if(marker==='1')return {pending:true,verified:true,legacy:true}; try { const parsed=JSON.parse(marker); const raw=localStorage.getItem(LOCAL_KEY)||''; return {pending:true,verified:parsed?.version===1 && typeof parsed.fingerprint==='string' && parsed.fingerprint===localFingerprint(raw),legacy:false}; } catch { return {pending:true,verified:false,legacy:false}; } }
function isSetupOnlyPending(pending, hasBusinessData) { return !!pending?.pending && !!pending?.verified && !hasBusinessData; }
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function loginScreen(message='') {
  const root = $('app');
  root.innerHTML = `<div class="nageh-login-screen" style="min-height:100dvh;display:grid;place-items:center;padding:22px;background:var(--bg,#FFFFFF);color:var(--ink,#0F172A);font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif">
    <section class="nageh-login-panel" style="width:min(100%,430px);background:var(--card,#F8FAFC);border:1.5px solid var(--gold,#C59B27);border-radius:24px;padding:26px 24px;box-shadow:0 12px 36px rgba(6,95,70,0.12)" dir="rtl">
      <div style="text-align:center;margin-bottom:8px"><img src="./logo.png" alt="معرض الناجح" style="width:64px;height:64px;border-radius:18px;border:2px solid var(--gold,#C59B27);object-fit:cover;box-shadow:0 6px 16px rgba(6,95,70,0.18)"></div>
      <div style="text-align:center;font-size:24px;font-weight:800;color:var(--p,#065F46)">معرض الناجح</div>
      <p style="text-align:center;color:var(--mut,#475569);font-size:13.5px;margin:4px 0 18px">تسجيل الدخول إلى حساب المعرض الموحد</p>
      ${message?`<div style="background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;border-radius:12px;padding:10px 12px;margin:12px 0;font-size:13px">${escapeHtml(message)}</div>`:''}
      <label style="display:block;margin:12px 0 6px;font-size:13px;font-weight:700;color:var(--p,#065F46)">البريد الإلكتروني</label><input id="nagehEmail" type="email" autocomplete="username" style="width:100%;min-height:46px;padding:11px 14px;border:1.5px solid var(--line,#CBD5E1);border-radius:12px;background:var(--input-bg,#FFFFFF);color:var(--ink,#0F172A);font-family:inherit;font-size:14px;box-sizing:border-box;outline:none">
      <label style="display:block;margin:12px 0 6px;font-size:13px;font-weight:700;color:var(--p,#065F46)">كلمة المرور</label><input id="nagehPassword" type="password" autocomplete="current-password" style="width:100%;min-height:46px;padding:11px 14px;border:1.5px solid var(--line,#CBD5E1);border-radius:12px;background:var(--input-bg,#FFFFFF);color:var(--ink,#0F172A);font-family:inherit;font-size:14px;box-sizing:border-box;outline:none">
      <button id="nagehLogin" class="btn full" style="width:100%;min-height:46px;padding:11px 16px;margin-top:20px;background:var(--btn-primary-bg,#065F46);color:var(--btn-primary-ink,#FFFFFF);border:1.5px solid var(--gold,#C59B27);border-radius:12px;font-family:inherit;font-size:14px;font-weight:800;cursor:pointer">دخول</button>
      <p style="font-size:12px;color:var(--mut,#64748B);line-height:1.7;margin:14px 0 0;text-align:center">استخدم حساب المعرض الذي أنشأته في Firebase. لا تنشئ حسابات موظفين إضافية.</p>
    </section></div>`;
  $('nagehLogin').onclick = async () => {
    const email = $('nagehEmail').value.trim(); const password = $('nagehPassword').value;
    if (!email || !password) return loginScreen('أدخل البريد الإلكتروني وكلمة المرور.');
    $('nagehLogin').disabled = true; $('nagehLogin').textContent = 'جارٍ تسجيل الدخول…';
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch (e) { loginScreen(authMessage(e)); }
  };
}
function authMessage(e) {
  const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (c.includes('network')) return 'تعذر الاتصال بالإنترنت. تحقق من الاتصال وحاول مجددًا.';
  if (c.includes('operation-not-allowed')) return 'فعّل طريقة Email/Password من Firebase Authentication.';
  return `تعذر تسجيل الدخول (${c || 'خطأ غير معروف'}). تحقق من إعدادات Firebase.`;
}
function showCloudNotice(text, error=false) {
  let n = $('nagehCloudNotice');
  if (!n) { n=document.createElement('div'); n.id='nagehCloudNotice'; n.style.cssText="position:fixed;z-index:10000;top:auto;bottom:calc(env(safe-area-inset-bottom, 0px) + 88px);left:12px;right:12px;max-width:560px;margin:auto;padding:11px 14px;border-radius:12px;font:600 13px 'Cairo','Tajawal',Tahoma,Arial,sans-serif;line-height:1.6;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,0.18);pointer-events:none;border:1px solid transparent;"; document.body.append(n); }
  if (cloudNoticeTimer) clearTimeout(cloudNoticeTimer);
  n.style.background=error?'#fef2f2':'#ecfdf5'; n.style.color=error?'#b91c1c':'#065F46'; n.style.borderColor=error?'#fca5a5':'#C59B27'; n.textContent=text;
  // رسائل النجاح تختفي سريعًا، ورسائل الخطأ تبقى مدة أطول لقراءتها.
  cloudNoticeTimer = setTimeout(() => { n.remove(); cloudNoticeTimer=null; }, error ? 5000 : 2500);
}
function removeNotice(){ if (cloudNoticeTimer) clearTimeout(cloudNoticeTimer); cloudNoticeTimer=null; $('nagehCloudNotice')?.remove(); }
function payloadFromLocal() {
  const db = window.nagehGetDB();
  const clean = structuredClone(db || {});
  // المظهر تفضيل خاص بكل جهاز؛ لا يدخل في بصمة البيانات أو الرفع أو التنزيل السحابي.
  if (clean.settings && typeof clean.settings === 'object') delete clean.settings.dark;
  // المرفقات الكبيرة تبقى محلية؛ صورة الملف الشخصي المصغّرة محفوظة داخل سجل الزبون وتنتقل معه.
  delete clean.media;
  return clean;
}
function payloadParts(payload) {
  const serialized = JSON.stringify(payload);
  const parts = [];
  for (let i = 0; i < serialized.length; i += CHUNK_CHARS) parts.push(serialized.slice(i, i + CHUNK_CHARS));
  return { serialized, parts: parts.length ? parts : ['{}'] };
}
async function cleanupOldGeneration(oldGeneration, newGeneration, oldChunkCount=null) {
  if (!oldGeneration || oldGeneration === newGeneration) return;
  try {
    const chunksCol = collection(cloudRef, 'chunks');
    if (Number.isInteger(oldChunkCount) && oldChunkCount > 0) {
      const jobs = [];
      for (let i = 0; i < oldChunkCount; i++) jobs.push(deleteDoc(doc(chunksCol, `${oldGeneration}_${i}`)));
      await Promise.allSettled(jobs);
      return;
    }
    const q = query(chunksCol, where('generation', '==', oldGeneration));
    const snap = await getDocs(q);
    const jobs = [];
    snap.forEach(d => { jobs.push(deleteDoc(d.ref)); });
    await Promise.allSettled(jobs);
  } catch (e) { console.warn('Old cloud chunks cleanup deferred:', e); }
}
async function uploadParts(generation, parts) {
  const chunksCol = collection(cloudRef, 'chunks');
  for (let i = 0; i < parts.length; i += UPLOAD_CONCURRENCY) {
    const batch = [];
    for (let j = i; j < Math.min(i + UPLOAD_CONCURRENCY, parts.length); j++) {
      batch.push(setDoc(doc(chunksCol, `${generation}_${j}`), { generation, index: j, data: parts[j] }));
    }
    await Promise.all(batch);
  }
}
async function downloadPayload(metaDoc, fromServer=false) {
  if (metaDoc.payload) return JSON.parse(metaDoc.payload);
  if (!metaDoc.generation || !Number.isInteger(metaDoc.chunkCount)) throw new Error('بيانات السحابة غير مكتملة أو بتنسيق غير معروف.');
  let serialized = '';
  for (let i = 0; i < metaDoc.chunkCount; i++) {
    const partRef = doc(collection(cloudRef, 'chunks'), `${metaDoc.generation}_${i}`);
    const partSnap = fromServer ? await getDocFromServer(partRef) : await getDoc(partRef);
    if (!partSnap.exists() || partSnap.data().generation !== metaDoc.generation) throw new Error(`الجزء ${i + 1} غير موجود؛ لم يتم تغيير البيانات المحلية.`);
    serialized += partSnap.data().data || '';
  }
  return JSON.parse(serialized);
}
function applyCloud(payload) {
  const local = window.nagehGetDB() || {};
  // لا نستبدل مخزن الصور المحلي عند تنزيل بيانات السحابة.
  if (local.media) payload.media = local.media;
  applyingCloud = true;
  try {
    window.nagehSetDB(payload);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(window.nagehGetDB()));
    // لا نمسح علامة التعديلات المحلية إلا بعد نجاح كتابة النسخة التي تم تنزيلها على الجهاز.
    localStorage.removeItem(PENDING_KEY);
    if (window.nagehFlushLocalMirror) window.nagehFlushLocalMirror();
  } finally { applyingCloud = false; }
}
function localHasBusinessData() {
  const d = window.nagehGetDB() || {};
  return ['customers','products','productUnits','traderInvoices','partners','contracts','guarantors','trustReceipts','tradeIns','suppliers','purchases','supplierSales','supplierPayments','supplierReturns','supplierDiscounts','creditSales','creditPayments','creditDiscounts','employees','employeeTransactions','cashMoves','stockMoves','trash','logs'].some(k => Array.isArray(d[k]) && d[k].length);
}
async function initializeCloudFromThisPhone() {
  syncPhase='uploading';syncDetail='جارٍ إنشاء النسخة السحابية الأولى من بيانات هذا الهاتف.';emitCloudStatus();
  const sourceLocalRaw=localStorage.getItem(LOCAL_KEY)||'';
  const sourceFingerprint=localFingerprint(sourceLocalRaw);
  const changeSeqAtStart=localChangeSeq;
  const payload = payloadFromLocal();
  const payloadHash = payloadFingerprint(payload);
  const { parts } = payloadParts(payload);
  const generation = `${Date.now()}_${Math.random().toString(36).slice(2,9)}`;
  await uploadParts(generation, parts);
  inflightGeneration = generation; inflightRevision = 1;
  try {
    await runTransaction(firestore, async tx => {
      const snap = await tx.get(cloudRef);
      if (snap.exists()) throw new Error('البيانات السحابية أُنشئت بالفعل على جهاز آخر. لن نستبدلها.');
      tx.set(cloudRef, { generation, chunkCount: parts.length, payloadHash, revision: 1, schema: 2, updatedAt: serverTimestamp(), updatedBy: currentUser.uid });
    });
    knownRevision = 1; setMeta({revision:1,lastSyncAt:new Date().toISOString()});
  } finally {
    inflightGeneration = null; inflightRevision = null;
  }
  if (localFingerprint(localStorage.getItem(LOCAL_KEY)||'')===sourceFingerprint && localChangeSeq===changeSeqAtStart) { try{localStorage.removeItem(PENDING_KEY)}catch{} dirty=false; }
  else dirty=true;
  syncPhase='synced';syncDetail='اكتمل إنشاء النسخة السحابية الأولى.';protectionPaused=false;emitCloudStatus();
  showCloudNotice(`تم إنشاء النسخة السحابية الأولى بنجاح (${parts.length} جزء).`);
}
async function uploadLocal(force=false, allowDuringBootstrap=false) {
  if (!currentUser || busy || (!cloudReady && !allowDuringBootstrap)) return false;
  if (window.nagehLoadFailed?.()) return false;
  busy = true;
  syncPhase = 'checking'; protectionPaused = false; cloudStatusError = ''; syncDetail = 'جارٍ مقارنة بيانات الهاتف بالنسخة السحابية قبل تحديد الحاجة إلى الرفع…'; emitCloudStatus();
  let committedRevision = null;
  try {
    // اقرأ أحدث إصدار من الخادم، لا من ذاكرة التخزين المؤقت؛ فالمقارنة تسبق أي كتابة.
    const serverSnap = await getDocFromServer(cloudRef);
    if (!serverSnap.exists()) throw new Error('لا توجد نسخة سحابية. استخدم إنشاء النسخة الأولى.');
    const remote = serverSnap.data();
    const remoteRevision = Number(remote.revision || 0);
    let remoteHash = typeof remote.payloadHash === 'string' && remote.payloadHash ? remote.payloadHash : '';
    if (!remoteHash) {
      // توافق رجعي: النسخ المنشأة قبل v2.11.5 لا تحتوي على بصمة؛ احسبها من أجزائها ثم خزّنها بأمان.
      const remotePayload = await downloadPayload(remote, true);
      remoteHash = payloadFingerprint(remotePayload);
    }
    let payload = payloadFromLocal();
    let localHash = payloadFingerprint(payload);
    let action = decideUploadAction(localHash, remoteHash, knownRevision, remoteRevision);

    // لا ترفع نفس المحتوى مرة أخرى، حتى عند وجود علامة محلية قديمة أو ضغط مزامنة الآن.
    if (action === 'identical') {
      void rememberRemotePayloadHash(remote, remoteRevision, remoteHash);
      knownRevision = remoteRevision;
      setMeta({revision:remoteRevision,lastSyncAt:new Date().toISOString()});
      try { localStorage.removeItem(PENDING_KEY); } catch {}
      dirty = false; pendingCloud = null; protectionPaused = false;
      syncPhase = 'synced'; syncDetail = 'بيانات الهاتف مطابقة تمامًا للنسخة السحابية؛ لا توجد بيانات جديدة تحتاج إلى رفع.'; cloudStatusError = '';
      emitCloudStatus();
      return true;
    }
    if (action === 'conflict') throw new Error('CONFLICT');

    // التقط أحدث نسخة محلية بعد قراءة السحابة، لاحتمال حدوث تعديل أثناء المقارنة.
    payload = payloadFromLocal();
    localHash = payloadFingerprint(payload);
    action = decideUploadAction(localHash, remoteHash, knownRevision, remoteRevision);
    if (action === 'identical') {
      void rememberRemotePayloadHash(remote, remoteRevision, remoteHash);
      knownRevision = remoteRevision;
      setMeta({revision:remoteRevision,lastSyncAt:new Date().toISOString()});
      try { localStorage.removeItem(PENDING_KEY); } catch {}
      dirty = false; pendingCloud = null; protectionPaused = false;
      syncPhase = 'synced'; syncDetail = 'البيانات المحلية أصبحت مطابقة للنسخة السحابية؛ لم تكن هناك حاجة لرفع نسخة جديدة.'; cloudStatusError = '';
      emitCloudStatus();
      return true;
    }
    if (action === 'conflict') throw new Error('CONFLICT');

    syncPhase = 'uploading'; syncDetail = 'تم اكتشاف تغييرات فعلية؛ جارٍ رفعها إلى Firebase…'; emitCloudStatus();
    const { parts } = payloadParts(payload);
    const uploadPayloadHash = localHash;
    const generation = `${Date.now()}_${Math.random().toString(36).slice(2,9)}`;
    // تُرفع كل الأجزاء أولاً؛ لا يُحدّث مؤشر النسخة إلا بعد اكتمالها كلها.
    await uploadParts(generation, parts);
    inflightGeneration = generation;
    await runTransaction(firestore, async tx => {
      const snap = await tx.get(cloudRef);
      if (!snap.exists()) throw new Error('لا توجد نسخة سحابية. استخدم إنشاء النسخة الأولى.');
      const currentRemote = snap.data();
      const rev = Number(currentRemote.revision || 0);
      // لا نكتب فوق إصدار أحدث وصل من جهاز آخر أثناء تجهيز الأجزاء.
      if (rev !== remoteRevision) throw new Error('CONFLICT');
      const next = rev + 1;
      committedRevision = next;
      inflightRevision = next;
      tx.set(cloudRef, { generation, chunkCount: parts.length, payloadHash: uploadPayloadHash, revision: next, schema: 2, updatedAt: serverTimestamp(), updatedBy: currentUser.uid });
    });
    knownRevision = committedRevision;
    inflightGeneration = null; inflightRevision = null;
    setMeta({revision:committedRevision,lastSyncAt:new Date().toISOString()});
    await cleanupOldGeneration(remote.generation || null, generation, Number.isInteger(remote.chunkCount) ? remote.chunkCount : null);
    const currentPayloadHash = payloadFingerprint(payloadFromLocal());
    const unchangedDuringUpload = currentPayloadHash === uploadPayloadHash;
    if (unchangedDuringUpload) {
      try { localStorage.removeItem(PENDING_KEY); } catch {}
      dirty = false; pendingCloud = null;
      syncPhase = 'synced'; protectionPaused = false; syncDetail = `اكتملت مزامنة التغييرات الفعلية (${parts.length} جزء).`; cloudStatusError = '';
      showCloudNotice(`تمت مزامنة التغييرات الجديدة على ${parts.length} جزء.`);
    } else {
      // حدث تعديل أثناء الرفع؛ لا نعتبره متزامنًا، ونرفع أحدث حالة في دورة مستقلة.
      dirty = true; syncPhase = 'pending'; syncDetail = 'تم رفع النسخة السابقة ويوجد تعديل أحدث ينتظر دورة المزامنة التالية.';
      showCloudNotice('تم حفظ النسخة السابقة؛ يوجد تعديل أحدث جارٍ مزامنته.');
    }
    return true;
  } catch (e) {
    if (e.message === 'CONFLICT') { dirty = true; syncPhase = 'paused'; protectionPaused = true; syncDetail = 'توقفت المزامنة لحماية البيانات بسبب اختلاف إصدار السحابة.'; cloudStatusError = ''; showConflict(); }
    else { syncPhase = navigator.onLine ? 'error' : 'offline'; syncDetail = navigator.onLine ? 'تعذر إكمال فحص أو رفع البيانات؛ النسخة المحلية محفوظة.' : 'لا يوجد اتصال؛ التعديلات محفوظة محليًا وتنتظر عودة الإنترنت.'; cloudStatusError = e.message || e.code || 'خطأ غير معروف'; showCloudNotice(`تعذرت المزامنة: ${e.message || e.code || 'خطأ غير معروف'}. ستظل البيانات المحلية محفوظة ولن نستبدلها بنسخة السحابة.`, true); }
    return false;
  } finally {
    inflightGeneration = null; inflightRevision = null;
    busy = false;
    emitCloudStatus();
    // نكرر المحاولة فقط إذا نجح رفع نسخة قديمة بينما تغيرت بيانات السجل محليًا.
    if (dirty && committedRevision !== null && currentUser && cloudReady && !$('nagehConflict')) {
      clearTimeout(timer);
      timer = setTimeout(() => uploadLocal(false), 700);
    }
  }
}
function summarizeDb(data) {
  const d = data && typeof data === 'object' ? data : {};
  const arr = k => Array.isArray(d[k]) ? d[k] : [];
  const cashMoves = arr('cashMoves');
  const cashBalance = Math.round(cashMoves.reduce((t, m) => t + (m?.type === 'in' ? Number(m.amount || 0) : -Number(m.amount || 0)), 0) * 100) / 100;
  const lastLog = arr('logs')[0]?.date ? String(arr('logs')[0].date).slice(0, 16).replace('T', ' ').replace(/-/g, '/') : '—';
  return {
    contracts: arr('contracts').length,
    customers: arr('customers').length,
    suppliers: arr('suppliers').length,
    units: arr('productUnits').length,
    cashCount: cashMoves.length,
    cashBalance,
    trustReceipts: arr('trustReceipts').length,
    tradeIns: arr('tradeIns').length,
    lastLog
  };
}
function renderConflictDiffHtml(localData, remoteData) {
  const l = summarizeDb(localData);
  const c = remoteData ? summarizeDb(remoteData) : null;
  const fmtNum = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  const rows = [
    ['العقود', l.contracts, c?.contracts],
    ['الزبائن', l.customers, c?.customers],
    ['التجار والموردون', l.suppliers, c?.suppliers],
    ['الوحدات', l.units, c?.units],
    ['حركات الخزينة', l.cashCount, c?.cashCount],
    ['رصيد الخزينة', fmtNum(l.cashBalance), c ? fmtNum(c.cashBalance) : null],
    ['إيصالات الأمانة', l.trustReceipts, c?.trustReceipts],
    ['الاستبدالات', l.tradeIns, c?.tradeIns],
    ['آخر سجل', l.lastLog, c?.lastLog]
  ];
  return `<div style="margin:10px 0 14px;border:1px solid var(--line,#CBD5E1);border-radius:12px;overflow:hidden;font-size:12.5px">
    <table style="width:100%;border-collapse:collapse;text-align:center">
      <thead><tr style="background:var(--soft,#EEF2F6);color:var(--ink,#0F172A)">
        <th style="padding:7px 6px;text-align:right">البيان</th>
        <th style="padding:7px 6px">هذا الهاتف</th>
        <th style="padding:7px 6px">السحابة</th>
      </tr></thead>
      <tbody>${rows.map(([label, lv, cv]) => {
        const diff = c && String(lv) !== String(cv);
        return `<tr style="border-top:1px solid var(--line,#E2E8F0);${diff ? 'background:rgba(217,119,6,0.12);font-weight:700' : ''}">
          <td style="padding:6px;text-align:right">${label}</td>
          <td style="padding:6px;direction:ltr">${lv}</td>
          <td style="padding:6px;direction:ltr">${c ? cv : '…'}</td>
        </tr>`;
      }).join('')}</tbody>
    </table>
    ${c ? '' : '<div style="padding:6px;text-align:center;color:var(--mut,#64748B);font-size:11.5px">جارٍ تحميل ملخص السحابة للمقارنة…</div>'}
  </div>`;
}
function downloadConflictBackup(localData) {
  try {
    const raw = JSON.stringify(localData || {}, null, 2);
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nageh-local-before-sync-' + localDateKey() + '.json';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showCloudNotice('تم تنزيل نسخة احتياطية من بيانات الهاتف.');
  } catch (e) {
    showCloudNotice('تعذر تنزيل النسخة الاحتياطية: ' + (e.message || e), true);
  }
}
function showConflict(remotePayloadPrefetched = null) {
  if ($('nagehConflict')) return;
  let local = {};
  try { local = structuredClone(window.nagehGetDB() || {}); } catch {}
  const wrap = document.createElement('div'); wrap.id='nagehConflict';
  wrap.style.cssText="position:fixed;inset:0;background:rgba(7,25,18,0.68);backdrop-filter:blur(4px);z-index:10001;display:grid;place-items:center;padding:18px;font-family:'Cairo','Tajawal',Tahoma,Arial,sans-serif;overflow:auto";
  wrap.innerHTML=`<section dir="rtl" style="background:var(--card,#F8FAFC);color:var(--ink,#0F172A);border:1.5px solid var(--gold,#C59B27);border-radius:20px;padding:20px;width:min(100%,440px);box-shadow:0 20px 50px rgba(0,0,0,0.28)">
    <h3 style="margin:0 0 6px;color:var(--p,#065F46);font-size:17.5px;font-weight:800">نحتاج إلى تأكيد النسخة قبل المزامنة</h3>
    <p style="line-height:1.65;font-size:13px;color:var(--mut,#475569);margin:0 0 8px">أوقفنا الاستبدال التلقائي لحماية البيانات. قارن الملخص التالي قبل الاختيار (تُلوَّن الصفوف المختلفة تلقائياً).</p>
    <div id="nagehConflictDiff">${renderConflictDiffHtml(local, remotePayloadPrefetched)}</div>
    <button id="nagehBackupLocalFirst" style="width:100%;min-height:40px;padding:8px 12px;margin:0 0 8px;border:1px dashed var(--gold,#C59B27);background:transparent;color:var(--ink,#0F172A);border-radius:10px;font-family:inherit;font-size:12.5px;font-weight:700;cursor:pointer">تنزيل نسخة احتياطية JSON من الهاتف أولاً</button>
    <button id="nagehUseCloud" class="btn full" style="width:100%;min-height:46px;padding:11px 14px;margin:5px 0;background:var(--btn-primary-bg,#065F46);color:var(--btn-primary-ink,#FFFFFF);border:1.5px solid var(--gold,#C59B27);border-radius:12px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer">اعتماد بيانات السحابة على هذا الهاتف</button>
    <button id="nagehKeepLocal" class="btn out full" style="width:100%;min-height:46px;padding:11px 14px;margin:5px 0;background:var(--card,#FFFFFF);border:1.5px solid var(--gold,#C59B27);color:var(--p,#065F46);border-radius:12px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer">اعتماد بيانات هذا الهاتف ورفعها للسحابة</button>
    <button id="nagehCancelConflict" style="width:100%;min-height:42px;padding:9px;margin-top:5px;border:1px solid var(--line,#CBD5E1);background:var(--soft,#EEF2F6);color:var(--mut,#475569);border-radius:12px;font-family:inherit;font-size:13px;font-weight:700;cursor:pointer">ليس الآن</button></section>`;
  document.body.append(wrap);
  $('nagehBackupLocalFirst').onclick = () => downloadConflictBackup(local);
  if (!remotePayloadPrefetched) {
    (async () => {
      try {
        const snap = await getDocFromServer(cloudRef);
        if (!snap.exists() || !$('nagehConflictDiff')) return;
        const remote = await downloadPayload(snap.data(), true);
        if ($('nagehConflictDiff')) $('nagehConflictDiff').innerHTML = renderConflictDiffHtml(local, remote);
      } catch (e) {
        if ($('nagehConflictDiff')) {
          const note = document.createElement('div');
          note.style.cssText = 'padding:6px;text-align:center;color:#B45309;font-size:11.5px';
          note.textContent = 'تعذر تحميل ملخص السحابة حالياً؛ تحقق من الاتصال.';
          $('nagehConflictDiff').append(note);
        }
      }
    })();
  }
  $('nagehUseCloud').onclick=async()=>{
    const button=$('nagehUseCloud');button.disabled=true;button.textContent='جارٍ التحقق والتنزيل…';
    try {
      const snap=await getDocFromServer(cloudRef);if(!snap.exists())throw new Error('النسخة السحابية غير موجودة');
      const d=snap.data();const remote=await downloadPayload(d,true);
      if (window.nagehSaveLocalRecovery) await window.nagehSaveLocalRecovery(local,'قبل اعتماد نسخة السحابة');
      else localStorage.setItem('nageh_conflict_recovery_'+Date.now(),JSON.stringify(local));
      applyCloud(remote);knownRevision=Number(d.revision||0);setMeta({revision:knownRevision,lastSyncAt:new Date().toISOString()});dirty=false;pendingCloud=null;cloudReady=true;protectionPaused=false;syncPhase='synced';syncDetail='تم اعتماد نسخة السحابة بعد حفظ نسخة استرداد محلية.';emitCloudStatus();wrap.remove();subscribeCloudUpdates();showCloudNotice('تم اعتماد نسخة السحابة مع الاحتفاظ بنسخة استرداد محلية.')
    } catch(e) {button.disabled=false;button.textContent='اعتماد بيانات السحابة على هذا الهاتف';showCloudNotice('تعذر تنزيل النسخة السحابية: '+e.message,true);}
  };
  $('nagehKeepLocal').onclick=async()=>{
    const button=$('nagehKeepLocal');button.disabled=true;button.textContent='جارٍ رفع البيانات المحلية…';
    try {
      const snap=await getDocFromServer(cloudRef);if(!snap.exists())throw new Error('النسخة السحابية غير موجودة');
      knownRevision=Number(snap.data().revision||0);dirty=true;
      const ok=await uploadLocal(false,true);
      if(ok){wrap.remove();cloudReady=true;protectionPaused=false;syncPhase='synced';syncDetail='تم اعتماد بيانات الهاتف ورفعها إلى السحابة.';emitCloudStatus();subscribeCloudUpdates();}
      else {button.disabled=false;button.textContent='إعادة محاولة اعتماد بيانات هذا الهاتف';}
    } catch(e) {button.disabled=false;button.textContent='إعادة محاولة اعتماد بيانات هذا الهاتف';showCloudNotice('تعذر اعتماد البيانات المحلية: '+e.message,true);}
  };
  $('nagehCancelConflict').onclick=()=>wrap.remove();
}
function queueSync() {
  if (applyingCloud || !currentUser) return;
  dirty = true; localChangeSeq++;
  syncPhase = cloudReady ? 'pending' : (cloudStarting ? 'checking' : 'paused');
  protectionPaused = !cloudReady && !cloudStarting;
  syncDetail = cloudReady ? 'هناك تغييرات محلية محفوظة تنتظر الرفع.' : 'التغييرات محفوظة على الهاتف؛ لن تُستبدل ببيانات السحابة أثناء فحص الحماية.';
  emitCloudStatus();
  // أثناء تهيئة الحساب نكتفي بعلامة الحفظ المحلية؛ وتُفحص قبل أي تنزيل من السحابة.
  if (!cloudReady) return;
  clearTimeout(timer); timer=setTimeout(()=>uploadLocal(false),1800);
}
window.nagehCloudQueue = queueSync;
window.nagehCloudGetStatus = () => ({
  connected: !!currentUser, // حالة تسجيل الدخول فقط
  ready: cloudReady,
  email: currentUser?.email || '',
  online: typeof navigator !== 'undefined' ? navigator.onLine : false,
  serverConnected: serverReachable,
  serverState: serverConnectionState,
  serverError: cloudStatusError,
  lastServerCheckAt,
  phase: syncPhase,
  detail: syncDetail,
  protectionPaused,
  busy,
  dirty,
  revision: knownRevision,
  lastSyncAt: meta().lastSyncAt || null
});
window.nagehCloudRefreshStatus = async () => {
  if (!currentUser) return {ok:false,message:'حساب المعرض غير مسجل الدخول.'};
  if (!navigator.onLine) { setServerConnection('offline'); syncPhase = dirty ? 'offline' : syncPhase; syncDetail = 'لا يوجد اتصال بالشبكة؛ البيانات المحلية محفوظة.'; emitCloudStatus(); return {ok:false,message:'لا يوجد اتصال بالإنترنت.'}; }
  setServerConnection('checking');
  try {
    // قراءة موجهة إلى الخادم، لا من ذاكرة Firestore المحلية؛ وبذلك نتحقق من الوصول الفعلي إلى Firebase.
    await getDocFromServer(cloudRef);
    setServerConnection('connected');
    return {ok:true};
  } catch (e) {
    setServerConnection('error', e?.message || e?.code || 'تعذر الوصول إلى Firebase');
    return {ok:false,message:'الشبكة متاحة لكن تعذر الوصول إلى Firebase: '+(e?.message || e?.code || 'خطأ اتصال')};
  }
};
window.nagehCloudSyncNow = async () => {
  if (!currentUser) return {ok:false,message:'لم يتم تسجيل الدخول إلى حساب المعرض.'};
  if (typeof navigator !== 'undefined' && !navigator.onLine) return {ok:false,message:'لا يوجد اتصال بالإنترنت.'};
  if (!cloudReady) { await startCloud(currentUser); if (!cloudReady) return {ok:false,message:'لم يكتمل فحص النسخ بعد. لم يتم استبدال بيانات الهاتف.'}; }
  if (busy) return {ok:false,message:'هناك مزامنة أخرى قيد التنفيذ.'};
  if (knownRevision === null) return {ok:false,message:'المزامنة الأولى لم تكتمل بعد؛ انتظر ظهور حالة الاتصال.'};
  clearTimeout(timer); dirty = true;
  const ok = await uploadLocal(false);
  return ok ? {ok:true} : {ok:false,message:'لم تكتمل المزامنة. راجع رسالة حالة السحابة أعلى التطبيق.'};
};
window.addEventListener('online',()=>{
  setServerConnection('checking');
  if(currentUser&&!cloudReady){startCloud(currentUser);return;}
  if(currentUser&&dirty&&!busy){clearTimeout(timer);timer=setTimeout(()=>uploadLocal(false),700);}
  if(currentUser) window.nagehCloudRefreshStatus();
});
window.addEventListener('offline',()=>{
  setServerConnection('offline');
  if (dirty) { syncPhase='offline'; syncDetail='انقطع الإنترنت؛ جميع التعديلات تظل محفوظة محليًا.'; }
  emitCloudStatus();
});
window.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'||!currentUser)return;
  if(!navigator.onLine){setServerConnection('offline');return;}
  if(!cloudReady){startCloud(currentUser);return;}
  window.nagehCloudRefreshStatus();
  if(dirty&&!busy){clearTimeout(timer);timer=setTimeout(()=>uploadLocal(false),500);}
});
async function flushPendingLocalDuringBootstrap() {
  for (let attempt=0; attempt<3; attempt++) {
    const state=localPendingState();
    if (!state.pending) return true;
    if (!state.verified) return false;
    dirty=true;
    const ok=await uploadLocal(false,true);
    if (!ok) return false;
  }
  return !localPendingState().pending;
}

function subscribeCloudUpdates() {
  if (unsubscribe) { unsubscribe(); unsubscribe=null; }
  unsubscribe=onSnapshot(cloudRef, {includeMetadataChanges:true}, async snap2=>{
    if (snap2.metadata?.fromCache) {
      if (!navigator.onLine) setServerConnection('offline');
      else setServerConnection('checking');
    } else {
      setServerConnection('connected');
    }
    if (!snap2.exists()) return;
    const d2=snap2.data(); const rev=Number(d2.revision||0);
    if (inflightRevision !== null && rev === inflightRevision && (!inflightGeneration || d2.generation === inflightGeneration)) { knownRevision=rev; firstSnapshot=false; return; }
    if (knownRevision===null) { knownRevision=rev; setMeta({revision:rev,lastSyncAt:new Date().toISOString()}); firstSnapshot=false; return; }
    if (rev===knownRevision) { firstSnapshot=false; return; }
    if (dirty || localPendingState().pending) { pendingCloud=d2; protectionPaused=true; syncPhase='paused'; syncDetail='وصل إصدار سحابي أحدث بينما توجد تغييرات محلية؛ أوقفنا الاستبدال لحماية البيانات.'; emitCloudStatus(); showConflict(); return; }
    try {
      const sequenceBeforeDownload=localChangeSeq;
      const remotePayload=await downloadPayload(d2);
      if (dirty || localPendingState().pending || localChangeSeq!==sequenceBeforeDownload) {
        pendingCloud=d2; protectionPaused=true; syncPhase='paused'; syncDetail='تغيرت البيانات المحلية أثناء تنزيل التحديث؛ أوقفنا تطبيقه.'; emitCloudStatus(); showConflict(); return;
      }
      applyCloud(remotePayload);
      protectionPaused=false; syncPhase='synced'; syncDetail='تم استلام التحديث السحابي وتطبيقه على هذا الهاتف.'; emitCloudStatus();
      knownRevision=rev; setMeta({revision:rev,lastSyncAt:new Date().toISOString()});
      showCloudNotice('وصل تحديث جديد من هاتف آخر وتم تطبيقه.');
    } catch(e) { showCloudNotice('تعذر تطبيق التحديث السحابي: '+e.message,true); }
    firstSnapshot=false;
  }, err=>{
    const offline = isOfflineError(err);
    if (offline) {
      syncPhase='offline';
      syncDetail='لا يوجد اتصال بالإنترنت — بياناتك محفوظة محليًا وستتم المزامنة تلقائيًا عند عودة الشبكة.';
      setServerConnection('offline', '');
      emitCloudStatus();
      showCloudNotice('لا يوجد اتصال بالإنترنت — بياناتك محفوظة محليًا وستتم المزامنة تلقائيًا عند عودة الشبكة.', false);
    } else {
      setServerConnection('error', err?.message||'');
      showCloudNotice('انقطع الاتصال بالمزامنة: '+(err?.message||'خطأ غير معروف'), true);
    }
  });
}

function isOfflineError(e) {
  const code = String(e?.code || '').toLowerCase();
  const msg = String(e?.message || '').toLowerCase();
  return !navigator.onLine || code === 'unavailable' || msg.includes('offline') || msg.includes('network');
}

async function startCloud(user) {
  if (cloudStarting) return;
  cloudStarting = true; cloudReady = false;
  currentUser=user; firstSnapshot=true; dirty=false; pendingCloud=null;
  syncPhase='checking'; syncDetail='جارٍ فحص بيانات الهاتف وإصدار النسخة السحابية قبل تفعيل المزامنة.'; protectionPaused=false; cloudStatusError='';
  setServerConnection(navigator.onLine?'checking':'offline'); emitCloudStatus();
  if (unsubscribe) unsubscribe();
  try {
    let snap=await getDocFromServer(cloudRef);
    setServerConnection('connected');
    if (!snap.exists()) {
      if (localHasBusinessData()) {
        const ok=confirm('لم نعثر على نسخة سحابية لهذا المعرض. هل هذا هو الهاتف الذي يحتوي على البيانات الأصلية وتريد رفع بياناته الحالية لأول مرة؟ لا توافق من هاتف جديد فارغ.');
        if (!ok) { protectionPaused=true;syncPhase='paused';syncDetail='لم يتم إنشاء النسخة؛ ننتظر تأكيد الهاتف الذي يحتوي على البيانات الأصلية.';emitCloudStatus();showCloudNotice('لم تُنشأ النسخة السحابية. افتح التطبيق من الهاتف الذي يحتوي على بيانات المعرض الأصلية أولاً.',true); return; }
        await initializeCloudFromThisPhone();
      } else {
        protectionPaused=true;syncPhase='paused';syncDetail='لم نعثر على نسخة سحابية أو سجلات أصلية على هذا الهاتف؛ لم ننشئ نسخة فارغة.';emitCloudStatus();showCloudNotice('لا توجد نسخة سحابية بعد، وهذا الهاتف لا يحتوي على بيانات أصلية. افتح التطبيق أولاً من الهاتف الذي يحتوي على بيانات المعرض.',true); return;
      }
    } else {
      let d=snap.data();
      const pending=localPendingState();
      const hasLocalBusinessData=localHasBusinessData();
      if (isSetupOnlyPending(pending, hasLocalBusinessData)) {
        // تثبيت جديد قد يحفظ إعدادات البداية فقط؛ لا نرفع قاعدة فارغة فوق بيانات المعرض الموجودة بالسحابة.
        showCloudNotice('هذا الهاتف لا يحتوي على سجلات عمل محلية؛ سنحافظ على بيانات المعرض الموجودة في السحابة.');
      } else if (pending.pending) {
        if (!pending.verified) {
          dirty=true; pendingCloud=d; protectionPaused=true; syncPhase='paused'; syncDetail='توقفت المزامنة لأن علامة الحفظ المحلية لا تطابق محتوى الملف؛ يلزم فحص التعارض.'; emitCloudStatus();
          showCloudNotice('توقفنا لحماية البيانات: علامة الحفظ لا تطابق الملف المحلي. لم يتم تنزيل نسخة السحابة أو استبدال بيانات الهاتف.',true);
          showConflict();
          return;
        }
        const lastRevision=meta().revision;
        const remoteRevision=Number(d.revision||0);
        if (lastRevision == null || Number(lastRevision) !== remoteRevision) {
          knownRevision=remoteRevision; dirty=true; pendingCloud=d; protectionPaused=true; syncPhase='paused'; syncDetail='توجد تعديلات محلية ونسخة سحابية مختلفة؛ يلزم اختيار النسخة الصحيحة.'; emitCloudStatus();
          showCloudNotice('توجد تعديلات محلية ونسخة سحابية أحدث أو غير معروفة. لم نستبدل أي بيانات.',true);
          showConflict();
          return;
        }
        knownRevision=remoteRevision; dirty=true;
        const uploaded=await flushPendingLocalDuringBootstrap();
        if (!uploaded) {
          protectionPaused=true;syncPhase='paused';syncDetail='تعذر رفع التعديلات المحلية؛ احتفظنا بها على الهاتف وأوقفنا تنزيل السحابة.';emitCloudStatus();
          if (!$('nagehConflict')) showCloudNotice('تعذر رفع التعديلات المحلية أو استقرت تغييرات متزامنة. احتفظ التطبيق بها ولم ينزّل النسخة السحابية فوقها.',true);
          if (localPendingState().pending && !$('nagehConflict')) showConflict();
          return;
        }
        const refreshed=await getDocFromServer(cloudRef);
        if(refreshed.exists()) d=refreshed.data();
      }
      // لا نفترض أن الإصدارات السابقة كانت تضع علامة تعديل محلي؛ سنقارن محتوى الهاتف بالسحابة فعليًا قبل أي استبدال.
      // نعيد الفحص بعد تنزيل الأجزاء؛ فقد يسجل المستخدم بيانات أثناء انتظار الشبكة.
      const sequenceBeforeDownload=localChangeSeq;
      const remotePayload=await downloadPayload(d,true);
      if (localPendingState().pending || dirty || localChangeSeq!==sequenceBeforeDownload) {
        pendingCloud=d; dirty=true; protectionPaused=true; syncPhase='paused'; syncDetail='ظهرت تغييرات محلية أثناء التنزيل؛ أوقفنا الاستبدال لحمايتها.'; emitCloudStatus();
        showCloudNotice('تم إيقاف تنزيل السحابة لأن هناك بيانات محلية أحدث. لم نستبدلها.',true);
        showConflict(remotePayload);
        return;
      }
      // حماية ترحيل v2.11.1: الإصدارات الأقدم لم تكن تكتب علامة التعديل المحلية؛ لذلك نقارن المحتوى نفسه.
      // إذا كان الهاتف يحتوي على بيانات عمل تختلف عن السحابة، لا نسمح بتنزيل صامت حتى لو لم توجد علامة معلّقة.
      if (!pending.pending && localHasBusinessData() && payloadFingerprint(payloadFromLocal()) !== payloadFingerprint(remotePayload)) {
        pendingCloud=d; dirty=true; knownRevision=Number(d.revision||0); protectionPaused=true; syncPhase='paused'; syncDetail='بيانات الهاتف تختلف عن السحابة؛ لم نستبدل أي بيانات تلقائيًا.'; emitCloudStatus();
        showCloudNotice('وجدنا اختلافًا بين بيانات الهاتف والسحابة. احتفظنا ببيانات الهاتف وأوقفنا الاستبدال التلقائي.',true);
        showConflict(remotePayload);
        return;
      }
      // لا يتم الاستبدال إلا إذا كانت البيانات المحلية مطابقة أو لا تحتوي سجلات عمل، أو بعد اختيار المستخدم.
      applyCloud(remotePayload);
      knownRevision=Number(d.revision||0); setMeta({revision:knownRevision,lastSyncAt:new Date().toISOString()});
      showCloudNotice('تم تحميل بيانات المعرض من السحابة.');
    }
    cloudReady=true; protectionPaused=false;
    syncPhase=dirty?'pending':'synced';
    if (!syncDetail || syncPhase==='synced') syncDetail=dirty?'يوجد تعديل محلي محفوظ ينتظر المزامنة.':'تم فحص النسخة السحابية وأصبحت المزامنة جاهزة.';
    emitCloudStatus();
    subscribeCloudUpdates();
    if (dirty) { clearTimeout(timer); timer=setTimeout(()=>uploadLocal(false),500); }
  } catch(e) {
    cloudReady=false;
    protectionPaused=false;
    if (isOfflineError(e)) {
      syncPhase='offline';
      syncDetail='لا يوجد اتصال بالإنترنت — بياناتك محفوظة محليًا وستتم المزامنة تلقائيًا عند عودة الشبكة.';
      setServerConnection('offline', '');
      emitCloudStatus();
      showCloudNotice('لا يوجد اتصال بالإنترنت — بياناتك محفوظة محليًا وستتم المزامنة تلقائيًا عند عودة الشبكة.', false);
    } else {
      syncPhase='error';
      syncDetail='تعذر التحقق من النسخة السحابية؛ لم نعلن الاتصال ناجحًا.';
      setServerConnection('error', e?.message||e?.code||'');
      emitCloudStatus();
      const msg = e?.code==='permission-denied' ? 'رفضت قواعد Firestore الوصول. يجب ضبط قواعد الأمان لحساب المعرض.' : (e?.message||e?.code||'خطأ غير معروف');
      showCloudNotice('تعذر بدء المزامنة: '+msg, true);
    }
  } finally { cloudStarting=false; emitCloudStatus(); }
}

try { await setPersistence(auth, browserLocalPersistence); } catch {}
onAuthStateChanged(auth, user=>{
  if (!user) { currentUser=null; cloudReady=false; serverReachable=false; serverConnectionState='checking'; syncPhase='idle'; syncDetail=''; protectionPaused=false; if (unsubscribe) {unsubscribe();unsubscribe=null;} emitCloudStatus(); loginScreen(); return; }
  if (user.uid !== ALLOWED_ACCOUNT_UID) {
    currentUser = null;
    showCloudNotice('هذا الحساب غير مصرح له بفتح بيانات معرض الناجح.', true);
    signOut(auth).finally(() => loginScreen('استخدم حساب المعرض المعتمد فقط.'));
    return;
  }
  currentUser=user;
  startCloud(user);
});

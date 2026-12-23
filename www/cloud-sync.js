import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-auth.js';
import { getFirestore, doc, collection, getDoc, writeBatch, onSnapshot, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js';

// إعداد Firebase الخاص بتطبيق معرض الناجح (نفس المشروع الحالي بدون أي كسر للبيانات)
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
// UID الوحيد المسموح له باستخدام بيانات المعرض؛ وتُفرض الحماية أيضًا من Firestore Rules (انظر firestore.rules).
const ALLOWED_ACCOUNT_UID = '6DU0x6pXs5emKbShAxXNiegrAwk2';
const META_KEY = 'nageh_cloud_sync_meta_v1';
const RECOVERY_DB = 'nageh_recovery_v1';
const RECOVERY_STORE = 'snapshots';
const CHUNK_CHARS = 160000;
const BATCH_LIMIT = 400;
const VISUAL_ONLY_SETTINGS = new Set(['dark', 'compact', 'sort', 'showHomeStock', 'groupCustomers']);
const BUSINESS_KEYS = [
  'customers', 'products', 'productUnits', 'traderInvoices', 'partners', 'contracts',
  'suppliers', 'purchases', 'supplierPayments', 'supplierReturns', 'supplierSales', 'supplierDiscounts',
  'creditSales', 'creditPayments', 'creditDiscounts',
  'employees', 'employeeTransactions', 'cashMoves', 'stockMoves', 'logs'
];

let unsubscribe = null;
let knownRevision = null;
let knownGeneration = null;
let knownChunkCount = 0;
let lastUploadedHash = null;
let busy = false;
let dirty = false;
let timer = null;
let pendingRemote = null; // { payload, revision, generation, chunkCount }
let currentUser = null;
let applyingCloud = false;
let cloudNoticeTimer = null;
let syncState = 'off';

const $ = id => document.getElementById(id);
const meta = () => { try { return JSON.parse(localStorage.getItem(META_KEY) || '{}'); } catch { return {}; } };
const setMeta = x => { try { localStorage.setItem(META_KEY, JSON.stringify({ ...meta(), ...x })); } catch {} };
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- تخزين نسخ الاسترداد بأمان داخل IndexedDB ----------
function openRecoveryDB() {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(RECOVERY_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(RECOVERY_STORE)) {
          db.createObjectStore(RECOVERY_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

async function saveRecoverySnapshot(reason, payload) {
  try {
    const d = await openRecoveryDB();
    await new Promise((resolve, reject) => {
      const tx = d.transaction(RECOVERY_STORE, 'readwrite');
      tx.objectStore(RECOVERY_STORE).put({
        id: `${reason}_${Date.now()}`,
        reason,
        createdAt: new Date().toISOString(),
        payload
      });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    const rows = await new Promise((resolve, reject) => {
      const tx = d.transaction(RECOVERY_STORE, 'readonly');
      const q = tx.objectStore(RECOVERY_STORE).getAll();
      q.onsuccess = () => resolve(q.result || []);
      q.onerror = () => reject(q.error);
    });
    rows.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (rows.length > 5) {
      await new Promise((resolve, reject) => {
        const tx = d.transaction(RECOVERY_STORE, 'readwrite');
        const st = tx.objectStore(RECOVERY_STORE);
        rows.slice(5).forEach(r => st.delete(r.id));
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    }
    d.close();
  } catch (e) {
    console.warn('Could not store recovery snapshot in IndexedDB', e);
  }
}

// ---------- شارة حالة المزامنة وإشعاراتها ----------
function setSyncStatus(state, label = '') {
  syncState = state;
  let pill = $('nagehSyncBadge');
  if (!pill) {
    pill = document.createElement('button');
    pill.id = 'nagehSyncBadge';
    pill.type = 'button';
    pill.className = 'sync-pill off';
    pill.onclick = onSyncBadgeClick;
    document.body.append(pill);
  }
  const defaultsMap = {
    ok: 'متزامن ✓',
    busy: 'جارٍ المزامنة…',
    warn: 'بانتظار الرفع',
    pending: 'تحديث جديد — اضغط للتطبيق',
    err: 'خطأ في المزامنة',
    off: 'غير متصل'
  };
  pill.className = `sync-pill ${state === 'pending' ? 'warn' : state}`;
  pill.innerHTML = `<span class="dot"></span><span>${escapeHtml(label || defaultsMap[state] || state)}</span>`;
  pill.title = 'حالة المزامنة السحابية — اضغط للإجراء أو المزامنة اليدوية';
}

function onSyncBadgeClick() {
  if (pendingRemote) {
    applyPendingRemoteNow();
    return;
  }
  if (!currentUser) {
    showCloudNotice('سجّل الدخول بحساب المعرض لتفعيل المزامنة السحابية.', true);
    return;
  }
  if (!navigator.onLine) {
    setSyncStatus('off', 'غير متصل بالإنترنت');
    showCloudNotice('لا يوجد اتصال بالإنترنت حالياً؛ سيتم الرفع تلقائياً عند عودة الاتصال.', true);
    return;
  }
  if (dirty) {
    uploadLocal(false);
  } else {
    uploadLocal(false, true);
  }
}

function showCloudNotice(text, error = false) {
  let n = $('nagehCloudNotice');
  if (!n) {
    n = document.createElement('div');
    n.id = 'nagehCloudNotice';
    n.style.cssText = 'position:fixed;z-index:10000;top:auto;bottom:calc(env(safe-area-inset-bottom, 0px) + 118px);left:12px;right:12px;max-width:560px;margin:auto;padding:10px 13px;border-radius:12px;font:13px Tahoma;line-height:1.6;text-align:center;box-shadow:0 3px 14px #0002;pointer-events:none;';
    document.body.append(n);
  }
  if (cloudNoticeTimer) clearTimeout(cloudNoticeTimer);
  n.style.background = error ? '#fff0f0' : '#eaf7ef';
  n.style.color = error ? '#a32121' : '#17633b';
  n.textContent = text;
  cloudNoticeTimer = setTimeout(() => { n.remove(); cloudNoticeTimer = null; }, error ? 5000 : 2600);
}

// ---------- نافذة تأكيد مخصصة متوافقة مع Android WebView ----------
function cloudConfirm(title, message, okLabel = 'موافق', cancelLabel = 'إلغاء') {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;background:#0008;z-index:10002;display:grid;place-items:center;padding:18px;font-family:Tahoma,Arial';
    wrap.innerHTML = `<section dir="rtl" style="background:white;color:#172033;border-radius:20px;padding:20px;width:min(100%,420px);box-shadow:0 12px 40px #0004">
      <h3 style="margin:0 0 8px">${escapeHtml(title)}</h3>
      <p style="line-height:1.8;margin:0 0 16px;font-size:13.5px;color:#475569">${escapeHtml(message)}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <button id="ccOk" style="padding:12px;background:#17365d;color:white;border:0;border-radius:12px;font-weight:bold;cursor:pointer">${escapeHtml(okLabel)}</button>
        <button id="ccCancel" style="padding:12px;background:#f1f5f9;color:#1e293b;border:0;border-radius:12px;font-weight:bold;cursor:pointer">${escapeHtml(cancelLabel)}</button>
      </div>
    </section>`;
    document.body.append(wrap);
    wrap.querySelector('#ccOk').onclick = () => { wrap.remove(); resolve(true); };
    wrap.querySelector('#ccCancel').onclick = () => { wrap.remove(); resolve(false); };
  });
}

// ---------- شاشة تسجيل الدخول ----------
function loginScreen(message = '') {
  const root = $('app');
  if (!root) return;
  root.innerHTML = `<div style="min-height:100dvh;display:grid;place-items:center;padding:22px;background:#f5f7fa;color:#141b2b;font-family:Tahoma,Arial">
    <section style="width:min(100%,430px);background:white;border:1px solid #e1e6ed;border-radius:24px;padding:24px;box-shadow:0 10px 35px #15254a12" dir="rtl">
      <div style="text-align:center;margin-bottom:8px"><img src="./logo.png" alt="شعار معرض الناجح" style="width:68px;height:68px;border-radius:16px;object-fit:contain"></div>
      <div style="text-align:center;font-size:23px;font-weight:800;color:#17365d">معرض الناجح</div>
      <p style="text-align:center;color:#687687;font-size:13px">تسجيل الدخول إلى حساب المعرض الموحد</p>
      ${message ? `<div style="background:#fff0f0;color:#b42318;border-radius:12px;padding:10px;margin:12px 0;font-size:13px">${escapeHtml(message)}</div>` : ''}
      <label style="display:block;margin:14px 0 6px;font-size:13px">البريد الإلكتروني</label>
      <input id="nagehEmail" type="email" autocomplete="username" style="width:100%;padding:13px;border:1px solid #ccd3df;border-radius:12px;box-sizing:border-box;font-size:14px">
      <label style="display:block;margin:14px 0 6px;font-size:13px">كلمة المرور</label>
      <input id="nagehPassword" type="password" autocomplete="current-password" style="width:100%;padding:13px;border:1px solid #ccd3df;border-radius:12px;box-sizing:border-box;font-size:14px">
      <button id="nagehLogin" style="width:100%;padding:13px;margin-top:18px;background:#17365d;color:white;border:0;border-radius:13px;font-weight:bold;font-size:14px;cursor:pointer">دخول</button>
      <p style="font-size:11.5px;color:#687687;line-height:1.7;margin-top:14px">تُحفظ البيانات محلياً وتُزامن تلقائياً مع Firebase Firestore لحساب المعرض المعتمد.</p>
    </section></div>`;
  $('nagehLogin').onclick = async () => {
    const email = $('nagehEmail').value.trim();
    const password = $('nagehPassword').value;
    if (!email || !password) return loginScreen('أدخل البريد الإلكتروني وكلمة المرور.');
    $('nagehLogin').disabled = true;
    $('nagehLogin').textContent = 'جارٍ تسجيل الدخول…';
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch (e) { loginScreen(authMessage(e)); }
  };
}

function authMessage(e) {
  const c = e?.code || '';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
  if (c.includes('network')) return 'تعذر الاتصال بالإنترنت. تحقق من الاتصال وحاول مجددًا.';
  if (c.includes('operation-not-allowed')) return 'فعّل طريقة Email/Password من Firebase Authentication.';
  if (c.includes('too-many-requests')) return 'محاولات دخول متكررة؛ انتظر قليلاً ثم أعد المحاولة.';
  return `تعذر تسجيل الدخول (${c || 'خطأ غير معروف'}). تحقق من إعدادات Firebase.`;
}

// ---------- تجزئة وتقسيم البيانات ----------
function payloadFromLocal() {
  const db = window.nagehGetDB ? window.nagehGetDB() : {};
  const clean = structuredClone(db || {});
  delete clean.media;
  return clean;
}

function businessHash(payload) {
  const clone = { ...payload };
  if (clone.settings && typeof clone.settings === 'object') {
    const s = {};
    for (const [k, v] of Object.entries(clone.settings)) {
      if (!VISUAL_ONLY_SETTINGS.has(k)) s[k] = v;
    }
    clone.settings = s;
  }
  const str = JSON.stringify(clone);
  // FNV-1a 32-bit fast hash + length
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${str.length}_${(h >>> 0).toString(36)}`;
}

function payloadParts(payload) {
  const serialized = JSON.stringify(payload);
  const parts = [];
  for (let i = 0; i < serialized.length; i += CHUNK_CHARS) {
    parts.push(serialized.slice(i, i + CHUNK_CHARS));
  }
  return { serialized, parts: parts.length ? parts : ['{}'] };
}

async function uploadParts(generation, parts) {
  // رفع الأجزاء على دفعات writeBatch لسرعة أعلى وموثوقية أفضل
  const chunksCol = collection(cloudRef, 'chunks');
  for (let i = 0; i < parts.length; i += BATCH_LIMIT) {
    const batch = writeBatch(firestore);
    const end = Math.min(parts.length, i + BATCH_LIMIT);
    for (let j = i; j < end; j++) {
      batch.set(doc(chunksCol, `${generation}_${j}`), {
        generation,
        index: j,
        data: parts[j]
      });
    }
    await batch.commit();
  }
}

async function deleteOldChunks(oldGeneration, oldCount) {
  if (!oldGeneration || !Number.isInteger(oldCount) || oldCount <= 0) return;
  try {
    const chunksCol = collection(cloudRef, 'chunks');
    for (let i = 0; i < oldCount; i += BATCH_LIMIT) {
      const batch = writeBatch(firestore);
      const end = Math.min(oldCount, i + BATCH_LIMIT);
      for (let j = i; j < end; j++) {
        batch.delete(doc(chunksCol, `${oldGeneration}_${j}`));
      }
      await batch.commit();
    }
  } catch (e) {
    console.warn('Old chunk cleanup skipped:', e);
  }
}

async function downloadPayload(metaDoc) {
  if (metaDoc.payload) return JSON.parse(metaDoc.payload);
  if (!metaDoc.generation || !Number.isInteger(metaDoc.chunkCount)) {
    throw new Error('بيانات السحابة غير مكتملة أو بتنسيق غير معروف.');
  }
  const chunksCol = collection(cloudRef, 'chunks');
  const indices = Array.from({ length: metaDoc.chunkCount }, (_, i) => i);
  // تنزيل متوازٍ بدلاً من التسلسل البطئ (بحد 8 طلبات متزامنة)
  const results = new Array(metaDoc.chunkCount);
  const CONC = 8;
  for (let i = 0; i < indices.length; i += CONC) {
    const slice = indices.slice(i, i + CONC);
    const snaps = await Promise.all(slice.map(idx => getDoc(doc(chunksCol, `${metaDoc.generation}_${idx}`))));
    snaps.forEach((partSnap, pos) => {
      const idx = slice[pos];
      if (!partSnap.exists() || partSnap.data().generation !== metaDoc.generation) {
        throw new Error(`الجزء ${idx + 1} غير موجود؛ لم يتم تغيير البيانات المحلية.`);
      }
      results[idx] = partSnap.data().data || '';
    });
  }
  return JSON.parse(results.join(''));
}

function applyCloud(payload, metaInfo = {}, allowDefer = true) {
  const local = window.nagehGetDB ? (window.nagehGetDB() || {}) : {};
  if (local.media) payload.media = local.media;
  const defer = allowDefer && typeof window.nagehIsEditing === 'function' && window.nagehIsEditing();
  if (defer) {
    pendingRemote = { payload, ...metaInfo };
    setSyncStatus('pending', 'تحديث جديد — اضغط للتطبيق');
    showCloudNotice('وصل تحديث من جهاز آخر — سيُطبق عند إغلاق النموذج أو الضغط على شارة المزامنة.');
    return false;
  }
  applyingCloud = true;
  try {
    // كتابة واحدة فقط داخل localStorage عبر nagehSetDB (تمت إزالة الكتابة المكررة)
    window.nagehSetDB(payload);
    lastUploadedHash = businessHash(payloadFromLocal());
  } finally {
    applyingCloud = false;
  }
  pendingRemote = null;
  if (metaInfo.revision !== undefined) {
    knownRevision = Number(metaInfo.revision || 0);
    knownGeneration = metaInfo.generation || knownGeneration;
    knownChunkCount = Number(metaInfo.chunkCount || 0);
    setMeta({ revision: knownRevision, generation: knownGeneration, chunkCount: knownChunkCount });
  }
  setSyncStatus('ok');
  return true;
}

function applyPendingRemoteNow() {
  if (!pendingRemote) return;
  const p = pendingRemote;
  pendingRemote = null;
  applyCloud(p.payload, { revision: p.revision, generation: p.generation, chunkCount: p.chunkCount }, false);
  showCloudNotice('تم تطبيق التحديث السحابي بنجاح.');
}

function localHasBusinessData() {
  const d = window.nagehGetDB ? (window.nagehGetDB() || {}) : {};
  return BUSINESS_KEYS.some(k => Array.isArray(d[k]) && d[k].length > 0);
}

async function initializeCloudFromThisPhone() {
  setSyncStatus('busy', 'إنشاء النسخة الأولى…');
  const payload = payloadFromLocal();
  const { parts } = payloadParts(payload);
  const generation = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  await uploadParts(generation, parts);
  await runTransaction(firestore, async tx => {
    const snap = await tx.get(cloudRef);
    if (snap.exists()) throw new Error('البيانات السحابية أُنشئت بالفعل على جهاز آخر. لن نستبدلها.');
    tx.set(cloudRef, { generation, chunkCount: parts.length, revision: 1, schema: 2, updatedAt: serverTimestamp(), updatedBy: currentUser.uid });
  });
  knownRevision = 1;
  knownGeneration = generation;
  knownChunkCount = parts.length;
  lastUploadedHash = businessHash(payload);
  setMeta({ revision: 1, generation, chunkCount: parts.length });
  setSyncStatus('ok');
  showCloudNotice(`تم إنشاء النسخة السحابية الأولى بنجاح (${parts.length} جزء).`);
}

async function uploadLocal(force = false, manual = false) {
  if (!currentUser || busy) return;
  if (!navigator.onLine) {
    setSyncStatus('off', 'غير متصل — بانتظار الشبكة');
    return;
  }
  const payload = payloadFromLocal();
  const h = businessHash(payload);
  // تجنّب رفع نفس قاعدة البيانات كاملةً عند تغيير إعدادات شكلية فقط (مثل الوضع الليلي)
  if (!force && !manual && lastUploadedHash && h === lastUploadedHash) {
    dirty = false;
    setSyncStatus('ok');
    return;
  }

  busy = true;
  setSyncStatus('busy', 'جارٍ الرفع…');
  let committedRevision = null;
  let prevGenToDelete = null;
  let prevCountToDelete = 0;

  try {
    const { parts } = payloadParts(payload);
    const generation = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    await uploadParts(generation, parts);

    await runTransaction(firestore, async tx => {
      const snap = await tx.get(cloudRef);
      if (!snap.exists()) throw new Error('لا توجد نسخة سحابية. استخدم إنشاء النسخة الأولى.');
      const remote = snap.data();
      const rev = Number(remote.revision || 0);
      if (!force && knownRevision !== null && rev !== knownRevision) throw new Error('CONFLICT');
      prevGenToDelete = remote.generation || null;
      prevCountToDelete = Number(remote.chunkCount || 0);
      const next = rev + 1;
      committedRevision = next;
      tx.set(cloudRef, { generation, chunkCount: parts.length, revision: next, schema: 2, updatedAt: serverTimestamp(), updatedBy: currentUser.uid });
    });

    knownRevision = committedRevision;
    knownGeneration = generation;
    knownChunkCount = parts.length;
    lastUploadedHash = h;
    setMeta({ revision: committedRevision, generation, chunkCount: parts.length });
    dirty = false;
    setSyncStatus('ok');
    showCloudNotice(`تمت المزامنة (${parts.length} جزء).`);

    // حذف أجزاء النسخة السابقة اليتيمة بعد نجاح تثبيت النسخة الجديدة فقط
    if (prevGenToDelete && prevGenToDelete !== generation) {
      deleteOldChunks(prevGenToDelete, prevCountToDelete);
    }
  } catch (e) {
    if (e.message === 'CONFLICT') {
      dirty = true;
      setSyncStatus('warn', 'يوجد تعارض — اضغط للحل');
      showConflict();
    } else {
      setSyncStatus('err', 'تعذرت المزامنة');
      showCloudNotice(`تعذرت المزامنة: ${e.message || e.code || 'خطأ غير معروف'}`, true);
    }
  } finally {
    busy = false;
  }
}

function showConflict() {
  if ($('nagehConflict')) return;
  const local = payloadFromLocal();
  const wrap = document.createElement('div');
  wrap.id = 'nagehConflict';
  wrap.style.cssText = 'position:fixed;inset:0;background:#0008;z-index:10001;display:grid;place-items:center;padding:18px;font-family:Tahoma,Arial';
  wrap.innerHTML = `<section dir="rtl" style="background:white;color:#172033;border-radius:20px;padding:20px;width:min(100%,430px)">
    <h3>يوجد تعديل أحدث على هاتف آخر</h3>
    <p style="line-height:1.8;font-size:13.5px">أوقفنا الرفع التلقائي حتى لا نمسح تعديلات الجهاز الآخر. اختر أي نسخة تريد اعتمادها. سيتم حفظ نسخة استرداد آمنة داخل IndexedDB قبل الاستبدال.</p>
    <button id="nagehUseCloud" style="width:100%;padding:12px;margin:6px 0;background:#17365d;color:white;border:0;border-radius:12px;font-weight:bold;cursor:pointer">اعتماد بيانات السحابة على هذا الهاتف</button>
    <button id="nagehKeepLocal" style="width:100%;padding:12px;margin:6px 0;background:#fff;border:1px solid #17365d;color:#17365d;border-radius:12px;font-weight:bold;cursor:pointer">اعتماد بيانات هذا الهاتف ورفعها للسحابة</button>
    <button id="nagehCancelConflict" style="width:100%;padding:10px;margin-top:6px;border:0;background:#f1f5f9;border-radius:12px;cursor:pointer">ليس الآن</button>
  </section>`;
  document.body.append(wrap);

  $('nagehUseCloud').onclick = async () => {
    try {
      setSyncStatus('busy', 'جارٍ تنزيل السحابة…');
      const snap = await getDoc(cloudRef);
      if (!snap.exists()) throw new Error('النسخة السحابية غير موجودة');
      const d = snap.data();
      const remote = await downloadPayload(d);
      await saveRecoverySnapshot('conflict', local);
      applyCloud(remote, { revision: d.revision, generation: d.generation, chunkCount: d.chunkCount }, false);
      dirty = false;
      wrap.remove();
      showCloudNotice('تم اعتماد نسخة السحابة وحُفظت نسخة استرداد في IndexedDB.');
    } catch (e) {
      setSyncStatus('err');
      showCloudNotice('تعذر تنزيل النسخة السحابية: ' + e.message, true);
    }
  };

  $('nagehKeepLocal').onclick = async () => {
    try {
      const snap = await getDoc(cloudRef);
      if (snap.exists()) knownRevision = Number(snap.data().revision || 0);
      wrap.remove();
      await uploadLocal(true);
    } catch (e) {
      showCloudNotice('تعذر تحديث حالة التعارض: ' + e.message, true);
    }
  };

  $('nagehCancelConflict').onclick = () => wrap.remove();
}

function queueSync() {
  if (applyingCloud || !currentUser) return;
  dirty = true;
  if (!navigator.onLine) {
    setSyncStatus('off', 'بانتظار الإنترنت للرفع');
    return;
  }
  setSyncStatus('warn', 'جارٍ تجهيز الرفع…');
  clearTimeout(timer);
  timer = setTimeout(() => uploadLocal(false), 1800);
}
window.nagehCloudQueue = queueSync;

async function startCloud(user) {
  currentUser = user;
  dirty = false;
  pendingRemote = null;
  if (unsubscribe) unsubscribe();
  const savedMeta = meta();
  knownRevision = savedMeta.revision ?? null;
  knownGeneration = savedMeta.generation ?? null;
  knownChunkCount = Number(savedMeta.chunkCount || 0);

  if (!navigator.onLine) {
    setSyncStatus('off', 'غير متصل — وضع محلي');
    return;
  }

  try {
    setSyncStatus('busy', 'جارٍ التحقق من السحابة…');
    const snap = await getDoc(cloudRef);
    if (!snap.exists()) {
      if (localHasBusinessData()) {
        const ok = await cloudConfirm(
          'إنشاء النسخة السحابية الأولى',
          'لم نعثر على نسخة سحابية لهذا المعرض. هل هذا هو الهاتف الذي يحتوي على البيانات الأصلية وتريد رفع بياناته لأول مرة؟ لا توافق من هاتف جديد فارغ.',
          'نعم، رفع البيانات',
          'إلغاء'
        );
        if (!ok) {
          setSyncStatus('warn', 'لم تُنشأ نسخة سحابية');
          showCloudNotice('لم تُنشأ النسخة السحابية. افتح التطبيق من الهاتف الأصلي أولاً.', true);
          return;
        }
        await initializeCloudFromThisPhone();
      } else {
        setSyncStatus('warn', 'لا توجد نسخة سحابية');
        showCloudNotice('لا توجد نسخة سحابية بعد، وهذا الهاتف فارغ. افتح التطبيق أولاً من الهاتف الأصلي.', true);
        return;
      }
    } else {
      const d = snap.data();
      if (localHasBusinessData() && savedMeta.revision == null) {
        const ok = await cloudConfirm(
          'دمج البيانات المحلية مع السحابة',
          'توجد بيانات محلية على هذا الهاتف ونسخة سحابية موجودة. هل تريد تنزيل النسخة السحابية؟ سيتم حفظ نسخة استرداد محلية آمنة داخل IndexedDB قبل الاستبدال.',
          'تنزيل السحابة',
          'الاحتفاظ بالمحلي'
        );
        if (!ok) {
          setSyncStatus('warn', 'بيانات محلية غير متزامنة');
          showCloudNotice('لم يتم استبدال البيانات المحلية. راجع النسخة قبل المتابعة.', true);
          return;
        }
        await saveRecoverySnapshot('first_cloud', payloadFromLocal());
      }
      const remoteData = await downloadPayload(d);
      applyCloud(remoteData, { revision: d.revision, generation: d.generation, chunkCount: d.chunkCount }, false);
      showCloudNotice('تم تحميل بيانات المعرض من السحابة.');
    }

    unsubscribe = onSnapshot(cloudRef, async snap2 => {
      if (!snap2.exists()) return;
      const d2 = snap2.data();
      const rev = Number(d2.revision || 0);
      if (knownRevision === null) {
        knownRevision = rev;
        knownGeneration = d2.generation || null;
        knownChunkCount = Number(d2.chunkCount || 0);
        setMeta({ revision: rev, generation: knownGeneration, chunkCount: knownChunkCount });
        setSyncStatus('ok');
        return;
      }
      if (rev === knownRevision) return;
      if (dirty) {
        setSyncStatus('warn', 'تعارض — اضغط للمراجعة');
        showConflict();
        return;
      }
      try {
        const remote = await downloadPayload(d2);
        const applied = applyCloud(remote, { revision: rev, generation: d2.generation, chunkCount: d2.chunkCount }, true);
        if (applied) showCloudNotice('وصل تحديث جديد من هاتف آخر وتم تطبيقه.');
      } catch (e) {
        setSyncStatus('err');
        showCloudNotice('تعذر تطبيق التحديث السحابي: ' + e.message, true);
      }
    }, err => {
      setSyncStatus('err', 'انقطع الاتصال');
      showCloudNotice('انقطع الاتصال بالمزامنة: ' + err.message, true);
    });
  } catch (e) {
    const msg = e.code === 'permission-denied' ? 'رفضت قواعد Firestore الوصول. راجع ملف firestore.rules.' : (e.message || e.code || 'خطأ غير معروف');
    setSyncStatus('err');
    showCloudNotice('تعذر بدء المزامنة: ' + msg, true);
  }
}

window.addEventListener('online', () => {
  if (currentUser && dirty) {
    showCloudNotice('عاد الاتصال بالإنترنت — جارٍ رفع التعديلات…');
    uploadLocal(false);
  } else if (currentUser) {
    setSyncStatus('ok');
  }
});
window.addEventListener('offline', () => {
  setSyncStatus('off', dirty ? 'غير متصل — تعديلات محفوظة محلياً' : 'غير متصل');
});

try { await setPersistence(auth, browserLocalPersistence); } catch {}
onAuthStateChanged(auth, user => {
  if (!user) {
    currentUser = null;
    if (unsubscribe) unsubscribe();
    setSyncStatus('off', 'تسجيل الدخول مطلوب');
    loginScreen();
    return;
  }
  if (user.uid !== ALLOWED_ACCOUNT_UID) {
    currentUser = null;
    showCloudNotice('هذا الحساب غير مصرح له بفتح بيانات معرض الناجح.', true);
    signOut(auth).finally(() => loginScreen('استخدم حساب المعرض المعتمد فقط.'));
    return;
  }
  currentUser = user;
  startCloud(user);
});

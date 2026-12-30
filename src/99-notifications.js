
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

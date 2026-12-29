
/* === v2.26.0: إشعارات الأقساط على الهاتف (@capacitor/local-notifications) === */
const DUE_NOTIF_BASE = 742000;
const DUE_NOTIF_MAX = 60;
const DUE_NOTIF_DAYS = 30;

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

let dueNotifTimer = 0;
let dueNotifChain = Promise.resolve();
function scheduleDueNotifications(askPermission) {
  if (!dueNotifNative()) return;
  clearTimeout(dueNotifTimer);
  dueNotifTimer = setTimeout(() => {
    dueNotifChain = dueNotifChain
      .then(() => syncDueNotifications(askPermission))
      .catch(e => console.warn('Due notifications failed', e));
  }, 1500);
}

async function syncDueNotifications(askPermission) {
  if (dbLoadFailed) return;
  const call = (method, options) => capacitorNativeCall('LocalNotifications', method, options);
  const pending = await call('getPending');
  const mine = (pending.notifications || []).filter(
    n => n.id >= DUE_NOTIF_BASE && n.id < DUE_NOTIF_BASE + DUE_NOTIF_MAX
  );
  if (mine.length) await call('cancel', { notifications: mine.map(n => ({ id: n.id })) });
  if (!S().alerts) return;
  let perm = await call('checkPermissions');
  if (perm.display !== 'granted' && askPermission) perm = await call('requestPermissions');
  if (perm.display !== 'granted') {
    if (askPermission) toast('اسمح بالإشعارات من إعدادات الهاتف حتى تصلك التذكيرات', true);
    return;
  }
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
  if (askPermission && !S().group && list.length >= DUE_NOTIF_MAX) {
    toast('عدد التنبيهات كبير (60 كحد أقصى). يُنصح بتفعيل «تجميع التنبيهات» لعدم تفويت أيام قادمة.');
  }
  if (list.length) {
    await call('schedule', {
      notifications: list.map(n => ({
        id: n.id,
        title: n.title,
        body: n.body,
        smallIcon: 'ic_stat_nageh',
        largeIcon: 'nageh_large',
        schedule: { at: n.at.toISOString(), allowWhileIdle: true }
      }))
    });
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

// جسر الطباعة الأصلي لتطبيق معرض الناجح (Capacitor 6).
// يتم تجميع هذا الملف إلى www/vendor/printer.bundle.js قبل cap sync / بناء APK.
import { Printer } from '@bcyesil/capacitor-plugin-printer';

if (typeof window !== 'undefined') {
  window.NagehPrinter = Object.freeze({
    print(options = {}) {
      const content = String(options.content ?? '');
      if (!content.trim()) return Promise.reject(new Error('محتوى المستند فارغ'));
      const name = String(options.name || 'مستند معرض الناجح');
      const orientation = options.orientation === 'landscape' ? 'landscape' : 'portrait';
      return Printer.print({ content, name, orientation });
    }
  });
}

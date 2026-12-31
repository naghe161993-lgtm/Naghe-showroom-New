const fs = require('fs');
const assert = require('assert');

const main = fs.readFileSync('www/main.js', 'utf8');

function sliceFn(name) {
  const start = main.indexOf('function ' + name + '(');
  assert(start >= 0, 'missing ' + name);
  const end = main.indexOf('\nfunction ', start + 10);
  return main.slice(start, end > start ? end : main.length);
}

// 1) Default installment count is 12 (not 10)
const startWizard = sliceFn('startWizard');
assert(startWizard.includes('count:12'), 'startWizard default installment count must be 12');
assert(!startWizard.includes('count:10'), 'startWizard must not default to 10');

// 2) Camera/gallery lock suppression and low-RAM object URL shrinking
const vis = sliceFn('handleLockVisibility');
assert(vis.includes('__nagehSuppressLockUntil'), 'handleLockVisibility must respect camera picker lock guard');
const shrink = sliceFn('shrink');
assert(shrink.includes('URL.createObjectURL'), 'shrink must prefer URL.createObjectURL to avoid Android WebView RAM freeze');
assert(shrink.includes('revokeObjectURL'), 'shrink must revoke object URL after drawing');
const pick = sliceFn('pickImage');
assert(pick.includes('__nagehSuppressLockUntil'), 'pickImage must suppress background auto-lock while camera/gallery is open');
assert(pick.includes("addEventListener('cancel'"), 'pickImage must clean up lock guard on picker cancel');

// 3) WhatsApp Image & PDF share buttons on trust receipt handover & trade-in report
const trPrint = sliceFn('printTrustReceiptHandover');
assert(trPrint.includes('shareSheetPaperAsImage('), 'trust receipt sheet must offer WhatsApp image share');
assert(trPrint.includes('shareSheetPaperAsPdf('), 'trust receipt sheet must offer WhatsApp PDF share');
const tiPrint = sliceFn('printTradeInReport');
assert(tiPrint.includes('shareSheetPaperAsImage('), 'trade-in sheet must offer WhatsApp image share');
assert(tiPrint.includes('shareSheetPaperAsPdf('), 'trade-in sheet must offer WhatsApp PDF share');
assert(main.includes('async function shareSheetPaperAsImage('), 'shareSheetPaperAsImage helper missing');
assert(main.includes('async function shareSheetPaperAsPdf('), 'shareSheetPaperAsPdf helper missing');

console.log('v2.27.12 checks passed: default 12 installments, camera lock-wipe/freeze fix, and WhatsApp image/PDF buttons.');

// 4) confirmPhotoDelete must HTML-escape quotes inside confirmBox onclick attribute
const cpd = sliceFn('confirmPhotoDelete');
assert(cpd.includes('photoJsArg(id)'), 'confirmPhotoDelete must use photoJsArg(id) so quotes do not break onclick');
assert(!cpd.includes('JSON.stringify(String(id))'), 'confirmPhotoDelete must not embed raw double quotes inside onclick');

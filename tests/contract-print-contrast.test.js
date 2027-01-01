"use strict";
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const docs = fs.readFileSync('src/04-documents.js', 'utf8');
const styles = fs.readFileSync('styles/03-reports-and-print.css', 'utf8');
const main = fs.readFileSync('www/main.js', 'utf8');

assert(docs.includes('class="tile contract-parties"'), 'contract parties must use a dedicated fixed-contrast surface');
assert(docs.includes('class="contract-installment-table"'), 'contract schedule must use a dedicated table class');
assert(docs.includes('class="contract-status ${contractStatusClass(i)}"'), 'installment status must use semantic contrast classes');
assert(docs.includes('class="contract-status is-paid"'), 'advance row must use the paid status class');
assert(!docs.includes("status(i)==='مدفوع'?'#065f46'"), 'status must not use dark inline colors that disappear on dark rows');

const fn = docs.match(/function contractStatusClass\(i\)\{[\s\S]*?\n\}/);
assert(fn, 'status-to-class helper must exist');
const box = { status: x => x.status };
vm.createContext(box);
vm.runInContext(fn[0] + `\nresult=['مدفوع','متأخر','مدفوع جزئياً','تم منحه خصم','مستحق'].map(statusText=>contractStatusClass({status:statusText}));`, box);
assert.deepStrictEqual(Array.from(box.result), ['is-paid','is-late','is-partial','is-discount','is-due']);

for (const cls of ['is-paid','is-late','is-partial','is-discount','is-due']) {
  assert(styles.includes(`.contract-status.${cls}`), `status class ${cls} must have a defined high-contrast palette`);
}
assert(styles.includes('html[data-theme] body #app #paper .contract-installment-table tbody td'), 'dark themes must not override contract table cell contrast');
assert(styles.includes('html[data-theme] body #app #paper .contract-parties'), 'dark themes must not override the contract parties panel');
assert(styles.includes('print-color-adjust:exact!important'), 'contract colors must be preserved in print output');
assert(main.includes('contract-installment-table') && main.includes('contract-parties'), 'generated main.js must include the corrected contract template');
console.log('PASS contract contrast: party panel, installment rows, semantic statuses, dark themes, PDF and print styles');

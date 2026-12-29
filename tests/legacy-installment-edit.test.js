const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const main = fs.readFileSync('www/main.js', 'utf8');
const start = main.indexOf('function installmentPlanKey');
const end = main.indexOf('function calcPlan', start);
assert(start >= 0 && end > start, 'installment plan helpers must exist');
const source = main.slice(start, end);
const wizardStart = main.indexOf('function startWizard(');
const wizardEnd = main.indexOf('function startWizardFor', wizardStart);
assert(wizardStart >= 0 && wizardEnd > wizardStart, 'contract editor entry point must exist');
assert(/draft\.edit=!!c;\s*if\(c&&draft\.installments\?\.length\)ensureInstallmentPlanKey\(draft\)/.test(main.slice(wizardStart, wizardEnd)), 'legacy contract editor must initialize the baseline key before editing');
const box = {
  N: x => Number(String(x ?? '').replace(/,/g, '')) || 0,
  r: x => Math.round((x + Number.EPSILON) * 100) / 100
};
vm.createContext(box);
vm.runInContext(source + '\nthis.helpers={installmentPlanKey,ensureInstallmentPlanKey};', box);

// Existing contracts from v2.14.0 have no installmentPlanKey or amountLocked fields.
const legacy = {
  total: 24000, advance: 0, mode: 'count', count: 10, amount: 0,
  period: 'monthly', repeat: 1, first: '2027-01-01',
  installments: Array.from({ length: 10 }, (_, i) => ({ id: `old-${i}`, no: i + 1, amount: 2400, date: `2027-${String(i + 1).padStart(2, '0')}-01` }))
};
assert.strictEqual(legacy.installmentPlanKey, undefined);
const baseline = box.helpers.ensureInstallmentPlanKey(legacy);
assert.ok(baseline, 'legacy contract gets a baseline plan key');
assert.strictEqual(box.helpers.installmentPlanKey(legacy), baseline, 'baseline matches the legacy contract settings');

// Change two monthly installments manually; all other installments are rebalanced.
legacy.installments[1].amount = 4000;
legacy.installments[1].amountLocked = true;
legacy.installments[2].amount = 4000;
legacy.installments[2].amountLocked = true;
assert.strictEqual(box.helpers.installmentPlanKey(legacy), baseline, 'manual installment edits do not change the plan configuration key');
const locked = legacy.installments.filter(i => i.amountLocked);
const flexible = legacy.installments.filter(i => !i.amountLocked);
const remain = 2400000 - locked.reduce((sum, i) => sum + Math.round(i.amount * 100), 0);
const each = Math.floor(remain / flexible.length);
const extra = remain % flexible.length;
flexible.forEach((i, index) => { i.amount = (each + (index < extra ? 1 : 0)) / 100; });
assert.strictEqual(legacy.installments.reduce((sum, i) => sum + Math.round(i.amount * 100), 0), 2400000);
assert.deepStrictEqual(legacy.installments.filter(i => i.amountLocked).map(i => i.amount), [4000, 4000]);

// Re-opening the now-upgraded record retains the same key and manual locks.
const reopened = structuredClone(legacy);
assert.strictEqual(box.helpers.ensureInstallmentPlanKey(reopened), baseline);
assert.strictEqual(reopened.installments[1].amount, 4000);
assert.strictEqual(reopened.installments[2].amount, 4000);
console.log('Legacy contract editing regression passed: existing schedule is preserved and manual installment values survive reopen.');

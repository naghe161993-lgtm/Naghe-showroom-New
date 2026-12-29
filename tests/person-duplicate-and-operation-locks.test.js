const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const source = fs.readFileSync('www/main.js', 'utf8');

function extract(startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert(start >= 0 && end > start, `Unable to extract ${startMarker}`);
  return source.slice(start, end);
}

// Person matching: normalized full name OR any phone OR national ID.
const duplicateHelpers = extract('function duplicateDigits', 'function openDuplicatePerson');
const duplicateBox = {
  toLatinDigits: value => String(value ?? '').replace(/[٠-٩۰-۹]/g, ch => {
    const code = ch.charCodeAt(0);
    return String(code >= 0x06f0 && code <= 0x06f9 ? code - 0x06f0 : code - 0x0660);
  }),
  db: {
    customers: [
      { id: 'c1', name: 'أحمد محمد علي', phone: '010 1234 5678', phones: ['01111111111'], account: '12345678901234' },
      { id: 'c2', name: 'سامي حسن', phone: '01000000000', account: '' }
    ],
    employees: [{ id: 'e1', name: 'محمود إبراهيم', phone: '01234567890', nationalId: '29801011234567' }],
    suppliers: [{ id: 's1', name: 'مؤسسة النور', phone: '01555555555', nationalId: '29902021234567' }]
  }
};
vm.createContext(duplicateBox);
vm.runInContext(duplicateHelpers + `
result = {
  arabicName: findPersonDuplicates('customers', {name:'احمد محمد علي'}, 'new').map(x=>x.record.id),
  arabicPhone: findPersonDuplicates('customers', {name:'شخص جديد',phone:'٠١٠١٢٣٤٥٦٧٨'}, '').map(x=>x.record.id),
  alternatePhone: findPersonDuplicates('customers', {name:'شخص جديد',phone:'01111111111'}, '').map(x=>x.record.id),
  legacyAccount: findPersonDuplicates('customers', {name:'شخص جديد',nationalId:'12345678901234'}, '').map(x=>x.record.id),
  employeeId: findPersonDuplicates('employees', {name:'شخص آخر',nationalId:'٢٩٨٠١٠١١٢٣٤٥٦٧'}, '').map(x=>x.record.id),
  supplierPhone: findPersonDuplicates('suppliers', {name:'شخص آخر',phone:'01555555555'}, '').map(x=>x.record.id),
  selfEdit: findPersonDuplicates('customers', {name:'أحمد محمد علي',phone:'01012345678'}, 'c1').length,
  blank: findPersonDuplicates('customers', {name:'',phone:'',nationalId:''}, '').length,
  globalCrossType: findPersonDuplicates('employees', {name:'أحمد محمد علي',phone:'01012345678'}, '').map(x=>x.record.id)
};`, duplicateBox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(duplicateBox.result)), {
  arabicName: ['c1'],
  arabicPhone: ['c1'],
  alternatePhone: ['c1'],
  legacyAccount: ['c1'],
  employeeId: ['e1'],
  supplierPhone: ['s1'],
  selfEdit: 0,
  blank: 0,
  globalCrossType: ['c1']
});

// New cash entries are pinned to the button type and omit the inner type toggle.
let cashSheet = '';
const cashBox = {
  window: {},
  db: { cashMoves: [] },
  V: () => '', N: x => Number(x) || 0, r: x => Math.round(x * 100) / 100,
  field: () => '<input>', paymentMethodField: () => '<select>', cashCategoryField: () => '<select>',
  btn: () => '<button>save</button>', today: () => '2026-12-27', esc: x => String(x ?? ''),
  openSheet: (_title, html) => { cashSheet = html; cashBox.cashSheet = html; }
};
vm.createContext(cashBox);
vm.runInContext(extract('function cashForm(', 'function saveCash('), cashBox);
vm.runInContext(`cashForm('', 'in'); resultIn={locked:window.cashFormLockedType,hasSwitch:cashSheet.includes('id="cin"')}; cashForm('', 'out'); resultOut={locked:window.cashFormLockedType,hasSwitch:cashSheet.includes('id="cin"')};`, cashBox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(cashBox.resultIn)), { locked: 'in', hasSwitch: false });
assert.deepStrictEqual(JSON.parse(JSON.stringify(cashBox.resultOut)), { locked: 'out', hasSwitch: false });

// Test the save handler's enforced value even if the mutable UI variable disagrees.
Object.assign(cashBox, {
  V: id => ({ ctitle: 'عملية اختبار', camount: '100', cdate: '2026-12-27', cmethod: 'نقدي', ccategory: 'عام', cnotes: '' })[id] ?? '',
  normalizePaymentMethod: x => x || 'نقدي',
  save: () => true, log: () => {}, closeAll: () => {}, go: () => {}, toast: () => {}, uid: () => 'cash-move'
});
vm.runInContext(extract('function saveCash(', 'function cashReportRowsHtml('), cashBox);
vm.runInContext(`window.cashFormLockedType='in';window.cashFormType='out';saveCash('');`, cashBox);
assert.strictEqual(cashBox.db.cashMoves[0].type, 'in', 'cash revenue must remain income even if form state is altered');

// Employee movement form: new operations have no paid/returned toggle; edits retain it.
let employeeSheet = '';
const employeeBox = {
  db: {
    employees: [{ id: 'e1', name: 'موظف تجريبي', phone: '01000000000' }],
    employeeTransactions: [{ id: 't1', employeeId: 'e1', type: 'paid', amount: 20, date: '2026-12-20' }],
    cashMoves: []
  },
  get: (table, id) => (employeeBox.db[table] || []).find(x => String(x.id) === String(id)),
  employeeSummary: () => ({ balance: 20 }),
  personAvatar: () => '<span></span>', esc: x => String(x ?? ''), m: x => String(x),
  field: () => '<input>', paymentMethodField: () => '<select>', btn: () => '<button>save</button>',
  openSheet: (_title, html) => { employeeSheet = html; employeeBox.employeeSheet = html; }, today: () => '2026-12-27'
};
vm.createContext(employeeBox);
vm.runInContext(extract("let employeeMoveType='paid'", 'function saveEmployeeMove('), employeeBox);
vm.runInContext(`employeeMoveForm('e1','paid'); resultPaid={locked:employeeMoveLockedType,hasSwitch:employeeSheet.includes('emTypeReturned')}; employeeMoveForm('e1','returned'); resultReturned={locked:employeeMoveLockedType,hasSwitch:employeeSheet.includes('emTypePaid')}; employeeMoveForm('e1','paid','t1'); resultEdit={locked:employeeMoveLockedType,hasSwitch:employeeSheet.includes('emTypePaid')};`, employeeBox);
assert.deepStrictEqual(JSON.parse(JSON.stringify(employeeBox.resultPaid)), { locked: 'paid', hasSwitch: false });
assert.deepStrictEqual(JSON.parse(JSON.stringify(employeeBox.resultReturned)), { locked: 'returned', hasSwitch: false });
assert.deepStrictEqual(JSON.parse(JSON.stringify(employeeBox.resultEdit)), { locked: null, hasSwitch: true });

// Employee save must use locked operation for both employee ledger and cash movement.
Object.assign(employeeBox, {
  V: id => ({ emMoveId: '', emMoveAmount: '50', emMoveDate: '2026-12-27', emMoveMethod: 'نقدي', emMoveNotes: '' })[id] ?? '',
  N: x => Number(x) || 0, r: x => Math.round(x * 100) / 100,
  normalizePaymentMethod: x => x || 'نقدي', save: () => true, log: () => {}, closeAll: () => {},
  go: () => {}, toast: () => {}, structuredClone: value => JSON.parse(JSON.stringify(value)),
  uid: () => 'new-tx'
});
vm.runInContext(extract('function saveEmployeeMove(', 'function deleteEmployeeMove('), employeeBox);
vm.runInContext(`employeeMoveLockedType='returned';employeeMoveType='paid';saveEmployeeMove('e1');`, employeeBox);
assert.strictEqual(employeeBox.db.employeeTransactions[0].type, 'returned');
assert.strictEqual(employeeBox.db.cashMoves[0].type, 'in');

// Form fields, pre-save hooks, and report toolbar icons are present.
assert(source.includes("field('snNationalId','الرقم القومي (14 رقمًا)'"), 'supplier form must expose optional national ID');
assert(source.includes("field('emNationalId','الرقم القومي (14 رقمًا)'"), 'employee form must expose optional national ID');
const supplierSave = extract('function saveSupplier(', 'function saveSupplierPayment(');
const employeeSave = extract('function saveEmployee(', "let employeeMoveType='paid'");
const customerSave = extract('function saveRecordLegacy(', 'function deleteRecord(');
assert(supplierSave.indexOf('findPersonDuplicates') < supplierSave.indexOf('db.suppliers.push(x)'), 'supplier duplicate check must run before insertion');
assert(employeeSave.indexOf('findPersonDuplicates') < employeeSave.indexOf('db.employees.unshift(x)'), 'employee duplicate check must run before insertion');
assert(customerSave.includes("findPersonDuplicates('customers',x,id)"), 'customer duplicate check must run before save');
assert(source.includes("ib('history','go(\\'logs\\')','سجل حركة النظام')"), 'system log toolbar button must use history icon');
assert(source.includes("ib('download','reportCenter()','مركز التقارير والتصدير الذكي')"), 'report center toolbar button must use download icon');

console.log('Person duplicate detection, national-ID forms, report icons, and cash/employee operation-lock tests passed.');

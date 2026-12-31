const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const source = fs.readFileSync('www/main.js', 'utf8');
const css = fs.readFileSync('www/styles.css', 'utf8');
function bodyOf(name, nextName) {
  const start = source.indexOf(`function ${name}(`);
  const end = source.indexOf(`\nfunction ${nextName}(`, start);
  assert(start >= 0 && end > start, `could not locate ${name}`);
  return source.slice(start, end);
}

assert.match(source, /APP_VERSION='2\.27\.\d+'/ , 'app version must remain in the 2.27.x release line');
assert(source.includes("KEY='nageh_installments_v1'"), 'existing database key must remain unchanged');

// Summary calculation preserves two independent ledgers and never folds their details together.
const summaryCode = bodyOf('customerProfileSummary', 'customerPage');
const contractFixture = [
  {id:'ct1', customer:'c1', total:22000, advance:5000, installments:[
    {id:'i1', amount:10000, date:'2026-12-20', payments:[{amount:3000}], discountEntries:[]},
    {id:'i2', amount:7000, date:'2027-01-20', payments:[], discountEntries:[]}
  ]}
];
const box = {
  db:{customers:[{id:'c1',name:'أحمد'}],contracts:contractFixture},
  get:(kind,id)=>(kind==='customers'?box.db.customers:box.db.contracts).find(x=>String(x.id)===String(id)),
  sum:xs=>xs.reduce((a,b)=>a+(Number(b)||0),0),
  r:x=>Math.round((Number(x)+Number.EPSILON)*100)/100,
  paid:c=>c.advance+c.installments.reduce((a,i)=>a+i.payments.reduce((n,p)=>n+Number(p.amount||0),0),0),
  remain:c=>c.installments.reduce((a,i)=>a+Math.max(0,i.amount-i.payments.reduce((n,p)=>n+Number(p.amount||0),0)-(i.discount||0)-i.discountEntries.reduce((n,d)=>n+Number(d.amount||0),0)),0),
  irem:i=>Math.max(0,i.amount-i.payments.reduce((n,p)=>n+Number(p.amount||0),0)-(i.discount||0)-i.discountEntries.reduce((n,d)=>n+Number(d.amount||0),0)),
  islate:i=>i.date<box.today() && box.irem(i)>0,
  today:()=> '2026-12-27',
  customerStatementData:()=>({rows:[{date:'2026-12-22',amount:3000,kind:'دفعة'},{date:'2026-12-10',amount:5000,kind:'مقدم'}]}),
  ledgerData:()=>({sales:[],payments:[],discounts:[],total:35000,paidTotal:22000,discountTotal:0,balance:13000})
};
vm.createContext(box);
vm.runInContext(summaryCode + `\nresult=customerProfileSummary('c1');`, box);
let summary = JSON.parse(JSON.stringify(box.result));
assert.strictEqual(summary.contractTotal, 22000);
assert.strictEqual(summary.contractPaid, 8000);
assert.strictEqual(summary.contractRemaining, 14000);
assert.strictEqual(summary.lateAmount, 7000);
assert.strictEqual(summary.futureDue.date, '2027-01-20');
assert.strictEqual(summary.salesDue, 13000);
assert.strictEqual(summary.totalDue, 27000);
assert.strictEqual(summary.status, 'متأخرات أقساط ورصيد آجل');

// An overpayment remains a customer credit in the sales ledger; it is not silently netted against contracts.
box.ledgerData = () => ({sales:[],payments:[],discounts:[],total:35000,paidTotal:40000,discountTotal:0,balance:-5000});
box.today = () => '2026-12-01';
vm.runInContext(`result=customerProfileSummary('c1');`, box);
summary = JSON.parse(JSON.stringify(box.result));
assert.strictEqual(summary.salesDue, 0);
assert.strictEqual(summary.customerCredit, 5000);
assert.strictEqual(summary.totalDue, 14000);
assert.strictEqual(summary.status, 'عليه أقساط قائمة');

// All non-contract sales (fully paid, partial, deferred, and overpaid) use one sales workflow.
const salesPanel = bodyOf('creditLedgerPanel', 'ledgerPaymentForm');
assert(salesPanel.includes('حساب المبيعات والتحصيلات'));
// long explanation removed in v2.20.5 compact redesign
assert(salesPanel.includes("ledgerSaleForm('${id}')"));
assert(salesPanel.includes("ledgerPaymentForm('${id}')"));
assert(salesPanel.includes("ledgerDiscountForm('${id}')"));
assert(!salesPanel.includes('بيع نقدي مباشر'), 'there must not be a separate direct-cash-sales panel');
const saleForm = bodyOf('ledgerSaleForm', 'fillLedgerUnitPrice');
assert(saleForm.includes("field('lspaid','المدفوع الآن (اختياري)','','number','اختياري')"));
const saleSave = bodyOf('saveLedgerSale', 'ledgerSaleEditForm');
assert(saleSave.includes("paidRaw===''?0:N(paidRaw)"), 'blank paid-now amount must default to zero');
assert(saleSave.includes('db.creditSales.push(sale)'));
assert(saleSave.includes('syncIncomeMove(\'creditPayment\''), 'initial payment must still update cashbox');
assert(saleSave.includes('rebuildCustomerUnitAllocations(id)'));
assert(!/if\s*\([^)]*paid\s*>\s*price/.test(saleSave), 'initial overpayment must remain allowed');

// Profile layout has separate installment and general-sales sections, one edit/delete menu, and no floating action overlay.
const profile = bodyOf('customerPage', 'customerAccountWhatsAppText');
assert(profile.includes('cprof-installments'));
assert(profile.includes('creditLedgerPanel(u.id)'));
assert(profile.includes('customerProfileMenu'));
assert(profile.includes('إضافة عقد تقسيط'));
assert(profile.includes('cprof-customer-data'));
assert(!profile.includes("ib('edit'"), 'duplicate edit pencil must not return to the header');
assert(!profile.includes('إضافة قسط</button>'), 'no floating add-installment control should cover the footer');

// Combined WhatsApp statement uses the same summary numbers/status shown in the profile.
const wa = bodyOf('customerAccountWhatsAppText', 'customerPayments');
assert(wa.includes('customerProfileSummary(id)'));
assert(wa.includes('إجمالي المستحقات'));
assert(wa.includes('رصيد زائد لصالح الزبون'));

// All seven themes and both light/dark modes feed the customer profile through semantic variables.
const themeList = source.match(/const APP_THEMES=\[([\s\S]*?)\];/);
assert(themeList, 'theme list missing');
for (const id of ['emerald','navy','burgundy','brown','paper','sunshine','charcoal']) assert(themeList[1].includes(`id:'${id}'`), `missing theme ${id}`);
assert(css.includes('--hero-ink:var(--header-ink,#FFFFFF)'));
assert(css.includes('color:var(--hero-ink,var(--header-ink,#FFFFFF))'));
assert(css.includes('color:var(--status-income)!important'));
assert(css.includes('color:var(--status-expense)!important'));
assert(css.includes('html[data-theme="charcoal"],body[data-theme="charcoal"]'));
assert(css.includes('html[data-theme="charcoal"].dark'));
assert(css.includes('html[data-theme]:not(.dark) body #app .quicktile .sym:not(.sm)'));
assert(css.includes('background:var(--icon-box-bg)!important'));

assert(css.includes('.cprof-sales .btn.discount-action'));
assert(css.includes('.cprof-sales .btn.good'));
assert(css.includes('padding-bottom:calc(136px + env(safe-area-inset-bottom,0px))'));
// Light-mode regression: the customer hero is also a .card, so its theme gradient
// must override the generic card surface rule that previously washed out white text.
const genericThemeCardRule = css.indexOf('html[data-theme] .card,html[data-theme] .quicktile');
const customerHeroOverride = css.lastIndexOf('.card.cprof-hero,');
assert(genericThemeCardRule >= 0 && customerHeroOverride > genericThemeCardRule,
  'customer hero override must appear after generic themed-card rules');
const heroOverrideBlock = css.slice(customerHeroOverride, customerHeroOverride + 650);
assert(heroOverrideBlock.includes('background:var(--hero-grad)!important'), 'customer hero must keep the active theme gradient');
assert(heroOverrideBlock.includes('color:var(--hero-ink,var(--header-ink,#FFFFFF))!important'), 'customer hero must keep readable theme header text');
assert(heroOverrideBlock.includes('border-radius:22px!important') && heroOverrideBlock.includes('box-shadow:var(--shadow-hero)!important'), 'customer hero must retain its hero styling');


console.log('Customer profile refactor tests passed: independent balances, credit overpayments, unified sales, account summary, layout, and seven-theme/dark-mode tokens.');

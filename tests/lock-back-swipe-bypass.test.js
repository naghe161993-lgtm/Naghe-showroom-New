const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const main = fs.readFileSync('www/main.js', 'utf8');

// Extract navigation and lock guards from the compiled bundle
function sliceFn(name) {
  const start = main.indexOf('function ' + name + '(');
  assert(start >= 0, 'missing ' + name);
  const end = main.indexOf('\nfunction ', start + 10);
  return main.slice(start, end > start ? end : main.length);
}

const popStart = main.indexOf("window.addEventListener('popstate'");
assert(popStart >= 0, 'missing popstate listener');
const popEnd = main.indexOf('window.nagehHandleHardwareBack=', popStart);
const hwEnd = main.indexOf('\nfunction ', popEnd);
const listenersSrc = main.slice(popStart, hwEnd);

let renderCount = 0;
let closeSheetCount = 0;
let pushedStates = [];
let popstateHandler = null;
const lockScreen = { present: true };

const box = {
  appIsLocked: true,
  view: 'suppliers',
  sub: 's1',
  query: '',
  modalStack: [{ id: 'm1' }],
  navigationStack: [{ view: 'home', sub: '' }],
  traderMemoryActive: false,
  traderBackMemory: [],
  history: {
    state: { nagehNavigation: true },
    pushState(s) { pushedStates.push(s); this.state = s; },
    back() { throw new Error('history.back() must not be called while locked'); }
  },
  window: {
    addEventListener(ev, fn) { if (ev === 'popstate') popstateHandler = fn; },
    scrollTo() {}
  },
  home() { renderCount++; },
  closeSheet() { closeSheetCount++; },
  returnFromCustomerPreview() { return false; },
  returnFromSpecialPreview() { return false; },
  returnFromWizardStep() { return false; },
  rememberProductUnitsView() {},
  restoreTraderMemory() {},
  traderBackPage() {},
  restoreNavigationView() { renderCount++; },
  rememberInventoryScreens() {},
  closeAll() { closeSheetCount++; },
  console
};

vm.runInNewContext(
  sliceFn('isAppLocked') + '\n' +
  sliceFn('backPage') + '\n' +
  listenersSrc + '\n' +
  sliceFn('render') + '\n' +
  sliceFn('go'),
  box
);

assert(typeof popstateHandler === 'function', 'popstate listener must register');

// While locked: none of back swipe, hardware back, popstate, go, or render may run
box.backPage();
box.window.nagehHandleHardwareBack();
popstateHandler();
box.go('home');
box.render();

assert.strictEqual(renderCount, 0, 'render must never run while locked');
assert.strictEqual(closeSheetCount, 0, 'modals must not close while locked');
assert.strictEqual(box.navigationStack.length, 1, 'navigationStack must stay intact while locked');
assert.strictEqual(box.modalStack.length, 1, 'modalStack must stay intact while locked');
assert.strictEqual(box.view, 'suppliers', 'view must stay unchanged while locked');
assert(pushedStates.some(s => s && s.nagehLocked === true), 'popstate while locked must push lock guard state');

// Static checks for lockPage history sentinel and handleLockVisibility remount guard
const lockFn = sliceFn('lockPage');
assert(lockFn.includes('nagehLocked:true'), 'lockPage must push nagehLocked history sentinel');
const visFn = sliceFn('handleLockVisibility');
assert(visFn.includes("querySelector('.nageh-lock-screen')"), 'handleLockVisibility must ensure lock screen stays mounted on resume');

// After unlock: backPage must work normally again
box.appIsLocked = false;
box.backPage();
assert.strictEqual(closeSheetCount, 1, 'backPage must work normally after unlock');

console.log('Lock screen back-swipe / popstate / hardware-back bypass regression tests passed.');

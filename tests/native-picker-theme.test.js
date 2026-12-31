const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const rootDir = path.join(__dirname, '..');
const picker = fs.readFileSync(path.join(rootDir, 'src/16-theme-select-picker.js'), 'utf8');
const main = fs.readFileSync(path.join(rootDir, 'www/main.js'), 'utf8');
const css = fs.readFileSync(path.join(rootDir, 'www/styles.css'), 'utf8');
const core = fs.readFileSync(path.join(rootDir, 'src/00-core.js'), 'utf8');

const versionMatch = core.match(/APP_VERSION='(\d+)\.(\d+)\.(\d+)'/);
assert.ok(versionMatch, 'the app must declare a semantic application version');
const versionTuple = versionMatch.slice(1).map(Number);
const minimumVersion = [2, 27, 5];
let versionComparison = 0;
for (let i = 0; i < versionTuple.length; i++) {
  if (versionTuple[i] !== minimumVersion[i]) { versionComparison = Math.sign(versionTuple[i] - minimumVersion[i]); break; }
}
assert.ok(versionComparison >= 0, 'phase-one and follow-up fixes must keep version 2.27.5 or newer');
assert.match(main, /function installNagehThemeSelectPicker\(/, 'the picker must be bundled into main.js');
assert.match(picker, /document\.addEventListener\('pointerdown',onPointerDown,true\)/, 'pointerdown must suppress the native popup');
assert.match(picker, /document\.addEventListener\('pointerup',onPointerUp,true\)/, 'the picker must wait until pointerup');
assert.match(picker, /setTimeout\(\(\)=>\{[\s\S]*?openPicker\(pending\.select\)/, 'opening must be deferred until the original tap finishes');
assert.match(picker, /isOpeningGestureClick\(event\)/, 'the opening tap must not activate the new dialog or backdrop');
assert.match(picker, /document\.addEventListener\('pointercancel',onPointerCancel,true\)/, 'cancelled touches must not leave a stale pending picker');
assert.match(picker, /select\.selectedIndex=index/, 'selection must update the original select');
assert.match(picker, /dispatchEvent\(new Event\('change',\{bubbles:true\}\)\)/, 'existing change handlers must continue to run');
assert.match(picker, /select\.multiple/, 'multi-select fields must not be intercepted');
assert.match(picker, /previousBack\.apply\(this,arguments\)/, 'Android Back must fall through to original navigation after close');
assert.match(css, /\.nageh-select-dialog[^\{]*\{[^}]*background:var\(--card/, 'dialog surface must use the selected theme');
assert.match(css, /\.nageh-select-option\.is-selected[^\{]*\{[^}]*background:var\(--soft/, 'selected option must use theme colors');

// Minimal DOM harness to reproduce Android's pointerdown -> pointerup -> click flow.
class FakeElement {
  constructor(tagName = 'div') {
    this.tagName = tagName.toUpperCase();
    this.parentNode = null;
    this.children = [];
    this.isConnected = false;
    this.hidden = false;
    this.disabled = false;
    this.multiple = false;
    this.options = [];
    this.selectedIndex = 0;
    this.dataset = {};
    this.attrs = {};
    this.listeners = {};
    this.className = '';
    this.value = '';
    this._textContent = '';
    this.classList = { contains: () => false, toggle: () => {} };
  }
  set textContent(value) {
    this._textContent = String(value);
    this.children = [];
  }
  get textContent() { return this._textContent; }
  set innerHTML(value) { this._innerHTML = value; }
  get innerHTML() { return this._innerHTML || ''; }
  appendChild(child) {
    child.parentNode = this;
    child.isConnected = this.isConnected;
    this.children.push(child);
    return child;
  }
  append(...children) { children.forEach(child => this.appendChild(child)); }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  getAttribute(name) { return this.attrs[name] ?? null; }
  querySelector(selector) {
    if (this.id === 'nageh-select-picker') {
      this._parts ||= {};
      const keys = {
        '#nageh-select-title': 'title',
        '.nageh-select-search-wrap': 'searchWrap',
        '.nageh-select-search': 'search',
        '.nageh-select-options': 'list'
      };
      if (keys[selector]) {
        const key = keys[selector];
        if (!this._parts[key]) {
          this._parts[key] = new FakeElement(key === 'search' ? 'input' : 'div');
          if (key === 'list') this._parts[key].isConnected = this.isConnected;
        }
        return this._parts[key];
      }
    }
    if (selector === '.nageh-select-empty') return this.children.find(x => x.className === 'nageh-select-empty') || null;
    return null;
  }
  closest(selector) {
    if (selector === '[data-picker-close]' && this.isBackdrop) return this;
    if (selector === '.nageh-select-option' && this.className.includes('nageh-select-option')) return this;
    return null;
  }
  focus() {}
  scrollIntoView() {}
}

const documentListeners = {};
const body = new FakeElement('body');
body.isConnected = true;
const document = {
  body,
  documentElement: {
    getAttribute: name => name === 'data-theme' ? 'charcoal' : null,
    classList: { contains: () => true }
  },
  addEventListener(type, fn) { (documentListeners[type] ||= []).push(fn); },
  createElement(tag) { return new FakeElement(tag); }
};
let now = 1000;
const queuedTimers = [];
const sandbox = {
  document,
  window: {},
  Date: { now: () => now },
  setTimeout: fn => { queuedTimers.push(fn); return queuedTimers.length; },
  requestAnimationFrame: fn => fn(),
  Event: class { constructor(type, options) { this.type = type; this.options = options; } }
};
vm.runInNewContext(picker, sandbox);

const select = new FakeElement('select');
select.options = [{ label: 'ممتاز', textContent: 'ممتاز', disabled: false, hidden: false, parentElement: null }];
select.isConnected = true;
select.getAttribute = () => null;
select.closest = () => null;
select.focus = () => {};
select.dispatchEvent = () => {};

let prevented = false, stopped = false;
const pointerDown = documentListeners.pointerdown[0];
pointerDown({
  target: select, pointerId: 7, button: 0, clientX: 44, clientY: 66, cancelable: true,
  preventDefault() { prevented = true; }, stopPropagation() { stopped = true; }
});
assert(prevented && stopped, 'native popup activation must be cancelled at pointerdown');
assert.strictEqual(body.children.length, 0, 'dialog must not be inserted while the opening finger is still down');

documentListeners.pointerup[0]({ target: select, pointerId: 7, clientX: 44, clientY: 66 });
assert.strictEqual(body.children.length, 0, 'dialog must be deferred until the pointer sequence completes');
queuedTimers.shift()();
const dialog = body.children[0];
assert(dialog && dialog.hidden === false, 'dialog must open after pointerup');

const rootClick = dialog.listeners.click[0];
const openingClick = new FakeElement('button');
openingClick.className = 'nageh-select-option';
openingClick.dataset.optionIndex = '1';
rootClick({ target: openingClick, clientX: 44, clientY: 66, preventDefault() {}, stopPropagation() {} });
assert.strictEqual(dialog.hidden, false, 'the opening tap retargeted to an option must not close the dialog');
assert.strictEqual(select.selectedIndex, 0, 'the opening tap must not accidentally choose an option');

now += 600;
const deliberateBackdropTap = new FakeElement('div');
deliberateBackdropTap.isBackdrop = true;
rootClick({ target: deliberateBackdropTap, clientX: 44, clientY: 66, preventDefault() {}, stopPropagation() {} });
assert.strictEqual(dialog.hidden, true, 'a later deliberate backdrop tap must close the dialog');

const selectFiles = ['03-contracts.js','05-reports.js','06-suppliers.js','08-cash.js','09-settings-backup.js','10-security-media.js','12-inventory.js','13-tools.js','14-trust-receipts.js','15-trade-in.js'];
const allSource = selectFiles.map(file => fs.readFileSync(path.join(rootDir, 'src', file), 'utf8')).join('\n');
const selectCount = (allSource.match(/<select\b/g) || []).length;
assert(selectCount >= 15, 'the application should still contain its expected select controls');
console.log(`Theme picker interaction checks passed: delayed opening, safe first tap, close behavior, and ${selectCount} select templates.`);

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const src = fs.readFileSync(path.join(__dirname, '../src/98-dates.js'), 'utf8');

function makeInput(val = '') {
  let raw = val;
  const styles = {};
  const listeners = {};
  const el = {
    tagName: 'INPUT',
    nodeType: 1,
    dataset: {},
    style: {
      setProperty(k, v) { styles[k] = v; },
      _styles: styles
    },
    matches(sel) { return sel === 'input[type="date"]'; },
    querySelectorAll() { return []; },
    addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
    _listeners: listeners
  };
  Object.defineProperty(el, 'value', {
    configurable: true,
    get() { return raw; },
    set(v) { raw = v; }
  });
  return el;
}

const inputs = [makeInput('2026-12-29')];
let themeColor = 'rgb(15, 23, 42)';
let setPropCalls = 0;
const origSet = inputs[0].style.setProperty;
inputs[0].style.setProperty = function (k, v) { setPropCalls++; origSet.call(this, k, v); };

const observers = [];
const winListeners = {};
class MockMutationObserver {
  constructor(cb) { this.cb = cb; observers.push(this); }
  observe(target, opts) { this.target = target; this.opts = opts; }
}
const mockDoc = {
  documentElement: {
    nodeType: 1,
    matches() { return false; },
    querySelectorAll(sel) { return sel === 'input[type="date"]' ? inputs : []; }
  },
  querySelectorAll(sel) { return sel === 'input[type="date"]' ? inputs : []; }
};
const ctx = {
  document: mockDoc,
  window: {
    addEventListener(type, fn) { (winListeners[type] = winListeners[type] || []).push(fn); }
  },
  MutationObserver: MockMutationObserver,
  HTMLInputElement: { prototype: Object.getOwnPropertyDescriptor(inputs[0], 'value') ? { } : {} },
  getComputedStyle() { return { color: themeColor }; },
  encodeURIComponent
};
Object.defineProperty(ctx.HTMLInputElement.prototype, 'value', {
  configurable: true,
  get() { return this.__raw; },
  set(v) { this.__raw = v; }
});
inputs[0].__raw = '2026-12-29';
Object.defineProperty(inputs[0], 'value', Object.getOwnPropertyDescriptor(ctx.HTMLInputElement.prototype, 'value'));

vm.createContext(ctx);
vm.runInContext(src, ctx);

// Initial paint sets background-image + signature
assert(inputs[0].style._styles['background-image'].includes('2026%2F12%2F29'), 'initial date should paint YYYY/MM/DD');
const firstCalls = setPropCalls;
assert(firstCalls > 0, 'paintDateInput should apply styles on initial paint');

// Painting again with unchanged text + color must be skipped by signature cache
ctx.paintDateInput(inputs[0], false);
assert.strictEqual(setPropCalls, firstCalls, 'unchanged signature must skip SVG rebuild');

// Changing theme color and dispatching nageh-theme-change must repaint with new color
themeColor = 'rgb(241, 245, 249)';
(winListeners['nageh-theme-change'] || []).forEach(fn => fn());
assert(inputs[0].style._styles['background-image'].includes(encodeURIComponent(themeColor)), 'theme change must repaint date SVG color');

// Observer #1 watches childList only (addedNodes); Observer #2 watches data-theme/class attributes
assert.strictEqual(observers.length, 2, 'should install childList and attribute observers');
assert.deepStrictEqual(Array.from(observers[1].opts.attributeFilter), ['data-theme', 'class']);

// Unrelated text node mutation must not trigger repaint
const beforeTextNode = setPropCalls;
observers[0].cb([{ type: 'childList', addedNodes: [{ nodeType: 3 }] }]);
assert.strictEqual(setPropCalls, beforeTextNode, 'non-element added nodes must be ignored');

console.log('Date input observer, caching, and theme repaint tests passed.');

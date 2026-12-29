const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.join(__dirname, '..');
const core = fs.readFileSync(path.join(root, 'src/00-core.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'www/styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');

// The early bootstrap must set the native picker scheme before the stylesheet loads.
assert(html.includes('<meta name="color-scheme" content="light dark">'), 'document must advertise supported color schemes');
assert(html.includes("style.colorScheme=isDark?'dark':'light'"), 'startup bootstrap must initialize native picker color scheme');
assert(html.indexOf("style.colorScheme=isDark?'dark':'light'") < html.indexOf('styles.css'), 'picker scheme must be set before CSS paints');

// Runtime theme changes must update color-scheme without touching app data.
const attrs = {};
const classes = new Set();
const events = [];
const htmlEl = {
  style: {},
  setAttribute(k, v) { attrs[k] = v; },
  classList: { toggle(k, on) { on ? classes.add(k) : classes.delete(k); } }
};
const body = {
  setAttribute(k, v) { attrs['body:' + k] = v; },
  classList: { toggle(k, on) { on ? classes.add('body:' + k) : classes.delete('body:' + k); } }
};
const meta = { setAttribute(k, v) { attrs['meta:' + k] = v; } };
const storage = new Map();
const ctx = {
  document: { documentElement: htmlEl, body, querySelector() { return meta; } },
  localStorage: { setItem(k, v) { storage.set(k, v); } },
  window: { dispatchEvent(e) { events.push(e); } },
  CustomEvent: function(type, init) { this.type = type; this.detail = init.detail; },
  APP_THEMES: [
    { id: 'emerald', darkBg: '#071912', lightHeader: '#065F46' },
    { id: 'sunshine', darkBg: '#FFFFFF', lightHeader: '#0047AB' }
  ],
  getAppTheme() { return 'emerald'; },
  getAppDarkMode() { return true; }
};
vm.createContext(ctx);
const fn = core.match(/function applyAppTheme\([\s\S]*?\n\}/);
assert(fn, 'applyAppTheme must exist');
vm.runInContext(fn[0] + '\nthis.applyAppTheme = applyAppTheme;', ctx);
ctx.applyAppTheme('emerald', true);
assert.strictEqual(htmlEl.style.colorScheme, 'dark', 'dark mode must activate dark native controls');
ctx.applyAppTheme('emerald', false);
assert.strictEqual(htmlEl.style.colorScheme, 'light', 'light mode must activate light native controls');
ctx.applyAppTheme('sunshine', true);
assert.strictEqual(htmlEl.style.colorScheme, 'light', 'sunshine theme must remain light even if dark is requested');

// Global CSS must cover every select, native date/time picker and option popup.
assert(css.includes('html.dark{color-scheme:dark}'), 'dark document must use dark native controls');
assert(css.includes('html:not(.dark),html[data-theme="sunshine"]{color-scheme:light}'), 'light and sunshine modes must use light native controls');
assert(css.includes('select,input[type="date"],input[type="time"],input[type="datetime-local"],input[type="month"],input[type="week"]'), 'all native picker controls must inherit the active scheme');
assert(css.includes('body #app select option'), 'option popup rows must use theme colors');
console.log('Native picker theme synchronization tests passed.');

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');
const picker = fs.readFileSync(path.join(root, 'src/16-theme-select-picker.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'www/main.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'www/styles.css'), 'utf8');
const core = fs.readFileSync(path.join(root, 'src/00-core.js'), 'utf8');

assert.match(core, /APP_VERSION='2\.27\.2'/, 'the corrected native-select replacement must have a new version');
assert.match(main, /function installNagehThemeSelectPicker\(/, 'the global picker must be bundled into main.js');
assert.match(picker, /document\.addEventListener\('pointerdown',intercept,true\)/, 'pointerdown capture must stop Android native popup activation');
assert.match(picker, /document\.addEventListener\('click',intercept,true\)/, 'click fallback must cover older WebViews');
assert.match(picker, /findSelect\(event\.target\)/, 'one delegated handler must cover selects generated anywhere in the app');
assert.match(picker, /select\.selectedIndex=index/, 'selection must update the original select element');
assert.match(picker, /dispatchEvent\(new Event\('change',\{bubbles:true\}\)\)/, 'existing onchange handlers must continue to run');
assert.match(picker, /select\.multiple/, 'multi-select controls must not be intercepted');
assert.match(picker, /previousBack\.apply\(this,arguments\)/, 'Android Back must fall through to original navigation after the picker closes');
assert.match(css, /\.nageh-select-dialog[^\{]*\{[^}]*background:var\(--card/, 'popup surface must use the selected theme card color');
assert.match(css, /\.nageh-select-option\.is-selected[^\{]*\{[^}]*background:var\(--soft/, 'selected option must use theme soft color');
assert.match(css, /\.nageh-select-picker\{[^}]*z-index:10000/, 'picker must sit above existing sheets and overlays');

const selectFiles = ['03-contracts.js','05-reports.js','06-suppliers.js','08-cash.js','09-settings-backup.js','10-security-media.js','12-inventory.js','13-tools.js','14-trust-receipts.js','15-trade-in.js'];
const allSource = selectFiles.map(file => fs.readFileSync(path.join(root, 'src', file), 'utf8')).join('\n');
const selectCount = (allSource.match(/<select\b/g) || []).length;
assert(selectCount >= 15, 'the application should still contain its expected select controls');
assert.match(picker, /document\.addEventListener\('pointerdown'/, 'delegated interception applies regardless of which source module renders a select');
console.log(`Theme-aware custom select checks passed: ${selectCount} select templates covered by one delegated picker.`);

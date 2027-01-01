'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const html = read('www/index.html');
const entry = read('printer-entry.js');
const docs = read('src/04-documents.js');
const core = read('src/00-core.js');
const cloud = read('www/cloud-sync.js');
const firebaseEntry = read('firebase-entry.js');

assert.strictEqual(pkg.version, '2.27.14');
assert.strictEqual(core.match(/APP_VERSION='([^']+)'/)?.[1], '2.27.14');
assert.strictEqual(pkg.dependencies['@capacitor/core'], '^6.2.1', 'the printer bridge must build against Capacitor 6 core');
assert.strictEqual(pkg.dependencies['@bcyesil/capacitor-plugin-printer'], '0.0.5', 'Capacitor 6 requires the v0.0.5 printer package');
assert(pkg.scripts['build:printer']?.includes('printer-entry.js') && pkg.scripts['build:printer']?.includes('www/vendor/printer.bundle.js'), 'printer bundle must be generated from the entry file');
assert(pkg.scripts.build.includes('npm run build:firebase') && pkg.scripts.build.includes('npm run build:printer'), 'normal build must generate Firebase and printer bundles');
const firebaseImports = cloud.match(/^import \{([^}]+)\} from ['\"]\.\/vendor\/firebase-sdk\.js['\"]/m);
assert(firebaseImports, 'cloud sync must import the generated local Firebase bundle');
for (const symbol of firebaseImports[1].split(',').map(x => x.trim())) {
  assert(new RegExp('\\b' + symbol + '\\b').test(firebaseEntry), `Firebase entry is missing ${symbol}`);
}
assert(pkg.scripts['check:assets'] && pkg.scripts['prepare:all'].includes('check:assets'), 'release preparation must verify runtime assets');
assert(html.indexOf('./vendor/printer.bundle.js') >= 0, 'index must load the built printer bridge');
assert(html.indexOf('./vendor/printer.bundle.js') < html.indexOf('./main.js'), 'printer bridge must load before user interactions in app code');
assert(!html.includes('type="module" src="./vendor/printer.bundle.js"'), 'printer bridge is a generated classic IIFE, not a module entry');
assert(entry.includes("from '@bcyesil/capacitor-plugin-printer'"), 'entry must import the native printer plugin');
assert(entry.includes('window.NagehPrinter') && entry.includes('Printer.print({ content, name, orientation })'), 'entry must expose the exact bridge used by the app');
assert(docs.includes('function printHtmlInBrowser('), 'web builds need a browser print fallback');
assert(docs.includes(`const native=typeof isApk==='function'&&isApk()`), 'native and browser printing paths must be separated');
assert(docs.includes(`plugin.print({content:String(html||''),name:title,orientation:direction})`), 'native print path must pass HTML and orientation to the plugin');
console.log('Printer integration checks passed: Capacitor 6 plugin pin, generated bundle, load order, web fallback, and native HTML print contract.');

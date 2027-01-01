'use strict';
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'www/index.html'), 'utf8');
const required = [
  'www/main.js',
  'www/styles.css',
  'www/cloud-sync.js',
  'www/vendor/firebase-sdk.js',
  'www/vendor/printer.bundle.js',
  'www/vendor/html2canvas.min.js',
  'www/logo.png'
];
const missing = required.filter(rel => !fs.existsSync(path.join(root, rel)));
const refs = [...html.matchAll(/(?:src|href)=[\"']([^\"']+)[\"']/g)].map(m => m[1]);
const missingRefs = refs.filter(ref => {
  if (/^(?:https?:|data:|#|\/)/i.test(ref)) return false;
  const clean = ref.split(/[?#]/, 1)[0].replace(/^\.\//, '');
  return !fs.existsSync(path.join(root, 'www', clean));
});
if (missing.length || missingRefs.length) {
  if (missing.length) console.error('Missing required runtime assets:\n' + missing.map(x => ' - ' + x).join('\n'));
  if (missingRefs.length) console.error('Missing local HTML references:\n' + missingRefs.map(x => ' - ' + x).join('\n'));
  process.exit(1);
}
console.log('Runtime assets check passed: Firebase, printer, HTML capture, styles, app scripts, and logo are present.');

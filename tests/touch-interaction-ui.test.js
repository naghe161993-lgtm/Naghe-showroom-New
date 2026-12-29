const fs = require('fs');
const assert = require('assert');
const main = fs.readFileSync('www/main.js', 'utf8');
const css = fs.readFileSync('www/styles.css', 'utf8');

assert.match(main, /APP_VERSION='2\.27\.0'/, 'app version should identify this UI patch');

const iconMatch = main.match(/invoiceDollar:'([^']*)'/);
assert(iconMatch, 'invoiceDollar SVG path must exist');
const invoicePath = iconMatch[1];
assert.strictEqual((invoicePath.match(/<path\b/g) || []).length, 3,
  'invoice icon should be one clean document drawing with no overlapping second icon');
assert.match(invoicePath, /M6 2\.5h8l4 4V21H6z/, 'invoice document outline must remain');
assert.match(invoicePath, /M15\.5 14\.2/, 'invoice must include its currency mark');
assert.doesNotMatch(invoicePath, /A8\.5 8\.5|M21 11\.5/, 'old overlapping circular icon paths must be removed');

assert.match(main, /ib\('invoiceDollar',"saleForm\(\)",'بيع بضاعة إلى تاجر'\)/,
  'merchant header sale button must retain its original onclick handler');
assert.match(css, /header \.icons\s*\{[^}]*display:flex;[^}]*align-items:center;[^}]*gap:12px;[^}]*direction:ltr;/s,
  'header actions must remain horizontally aligned with 12px gap');
assert.match(css, /\.ic svg[^\{]*\{[^}]*width:24px;height:24px/s,
  'base icon size must remain 24px');

assert.match(css, /-webkit-tap-highlight-color:\s*transparent/,
  'native tap highlight should be suppressed');
assert.match(css, /-webkit-user-select:\s*none/);
assert.match(css, /user-select:\s*none/);
assert.match(css, /:where\(button,a,\[role="button"\]/,
  'touch behavior must be limited to interactive elements');
assert.match(css, /:focus:not\(:focus-visible\)\s*\{\s*outline:none;/s,
  'non-keyboard focus outline should be hidden');
assert.match(css, /:focus-visible\s*\{\s*outline:2px solid var\(--p\)/s,
  'keyboard focus indicator should remain visible');
assert.match(css, /transform:scale\(\.98\)/,
  'touch feedback should use a subtle scale');
assert.match(css, /prefers-reduced-motion:\s*reduce/,
  'reduced-motion preference should be respected');
assert.match(css, /\[onclick\]:not\(\.sheetbg\):not\(input\):not\(textarea\):not\(select\):not\(\[contenteditable=\"true\"\]\)/,
  'editable fields and contenteditable nodes must be excluded from tap selection rules');

console.log('v2.27.0 inherited invoice icon and touch interaction UI checks passed.');

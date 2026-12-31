const fs = require('fs');
const path = require('path');
const assert = require('assert');
const css = fs.readFileSync(path.join(__dirname, '..', 'www', 'styles.css'), 'utf8');
const core = fs.readFileSync(path.join(__dirname, '..', 'src', '00-core.js'), 'utf8');
assert.match(core, /APP_VERSION='2\.27\.\d+'/, 'app version should be 2.27.9');
// The live report table reuses .report-print-table inside .tablewrap.
// It must therefore be styled by the on-screen dark selector even though its
// class name also contains the word "print".
assert.match(css, /html\.dark body #app \.tablewrap table/, 'dark mode must target tables in the live report wrapper');
assert.match(css, /\.tablewrap table tbody tr:nth-child\(even\) td[\s\S]*?background-color:\s*#262e38\s*!important/, 'zebra striping must reach table cells');
assert.match(css, /\.tablewrap table th[\s\S]*?color:\s*#fbbf24\s*!important/, 'on-screen table headings should use the gold accent');
assert.match(css, /\.tablewrap table td[\s\S]*?color:\s*#f1f5f9\s*!important/, 'on-screen table cell text should be bright');
// PDF preview is intentionally outside .tablewrap and keeps its white paper styles.
assert.match(css, /#paper\.is-exporting-report \.preview-table-scroll/, 'PDF export keeps its independent print layout');
assert.match(css, /\.report-print-table td\{background:#fff/, 'base PDF table remains printer-friendly');
console.log('PASS dark-mode live report table contrast and PDF isolation');

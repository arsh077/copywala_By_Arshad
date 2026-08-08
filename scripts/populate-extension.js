import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEST = path.join(__dirname, '..', 'chrome-extension');

const expectedFiles = [
  'manifest.json',
  'background/background.js',
  'content/content.js',
  'content/content.css',
  'content/ocr.js',
  'popup/popup.html',
  'popup/popup.js',
  'popup/popup.css',
  'security/security.js',
  'options/options.html',
  'api/ocr.js',
  'icons/icon16.png',
  'icons/icon48.png',
  'icons/icon128.png',
];

let allGood = true;
expectedFiles.forEach(file => {
  const full = path.join(DEST, file);
  if (!fs.existsSync(full)) {
    console.error('MISSING: ' + file);
    allGood = false;
  } else {
    const size = fs.statSync(full).size;
    console.log('OK (' + size + ' bytes): ' + file);
  }
});

if (allGood) {
  console.log('\nAll extension files verified OK!');
} else {
  console.error('\nSome files are missing.');
  process.exit(1);
}

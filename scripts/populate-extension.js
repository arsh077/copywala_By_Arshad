import fs from 'fs';
import path from 'path';

// Read extensionSource.ts
const extensionSourcePath = path.join(process.cwd(), 'src', 'data', 'extensionSource.ts');
const sourceCode = fs.readFileSync(extensionSourcePath, 'utf8');

const outputDir = path.join(process.cwd(), 'chrome-extension');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Regex to extract objects with path and code
const fileRegex = /path:\s*"([^"]+)",[\s\S]*?code:\s*`([\s\S]*?)`/g;
let match;
let count = 0;

while ((match = fileRegex.exec(sourceCode)) !== null) {
  const filePath = match[1];
  const codeContent = match[2];

  const fullPath = path.join(outputDir, filePath);
  const dir = path.dirname(fullPath);

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(fullPath, codeContent, 'utf8');
  console.log(`Wrote: ${filePath}`);
  count++;
}

console.log(`Successfully populated ${count} extension files into chrome-extension folder!`);

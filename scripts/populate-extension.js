import fs from 'fs';
import path from 'path';

const sourcePath = path.join(process.cwd(), 'src', 'data', 'extensionSource.ts');
const sourceCode = fs.readFileSync(sourcePath, 'utf8');

const outputDir = path.join(process.cwd(), 'chrome-extension');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Split source code by file entries in extensionFiles
const blocks = sourceCode.split(/\n\s*\{\s*\n\s*path:\s*"/).slice(1);

blocks.forEach(block => {
  const pathEndIndex = block.indexOf('"');
  if (pathEndIndex === -1) return;
  const filePath = block.substring(0, pathEndIndex);

  const codeMarker = 'code: `';
  const codeStartIndex = block.indexOf(codeMarker);
  if (codeStartIndex === -1) return;

  const contentStart = codeStartIndex + codeMarker.length;
  
  // The code content ends right before the closing entry `\n  }` or `\n}`
  let contentEnd = block.lastIndexOf('\n  }');
  if (contentEnd === -1 || contentEnd < contentStart) {
    contentEnd = block.lastIndexOf('\n}');
  }
  if (contentEnd === -1 || contentEnd < contentStart) {
    contentEnd = block.lastIndexOf('`');
  }

  let codeContent = block.substring(contentStart, contentEnd);
  // Trim closing backtick
  if (codeContent.endsWith('`')) {
    codeContent = codeContent.substring(0, codeContent.length - 1);
  }

  const fullPath = path.join(outputDir, filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(fullPath, codeContent, 'utf8');
  console.log(`Successfully generated (${codeContent.length} bytes): ${filePath}`);
});

console.log("All extension files successfully generated!");

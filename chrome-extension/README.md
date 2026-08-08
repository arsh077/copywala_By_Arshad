# CopyAI - Secure Smart Text Extractor (Manifest V3)

CopyAI is a privacy-first, security-hardened Chrome Extension designed to extract uncopyable webpage text, parse image content with Gemini OCR & local Tesseract.js, and analyze extracted snippets with zero background tracking.

## 🛡️ Hybrid Zero-Cost OCR & Security Architecture

1. **Hybrid Free OCR Strategy**:
   - **Step 1**: DOM text extraction for 0ms instant copy.
   - **Step 2**: Local \`Tesseract.js\` client-side OCR (0$ cost, high privacy).
   - **Step 3**: Serverless Vercel Function (\`/api/ocr\`) calling \`OCR.space\` free tier if low confidence, keeping API keys completely hidden from extension code.
2. **Manifest V3 & Least-Privilege Permissions**: Uses \`activeTab\` instead of broad \`<all_urls>\` host permissions.
3. **XSS & Code Injection Prevention**: Built with strict \`textContent\` DOM manipulation—never uses \`innerHTML\` or \`eval()\`.
4. **Ephemeral Memory & Privacy First**: Zero data collection or browsing history tracking. Memory buffers are cleared immediately after copy.
5. **Secure Local Storage**: Settings are stored using Chrome's isolated \`chrome.storage.local\` API instead of un-isolated \`localStorage\`.

## 🚀 How to Install in Google Chrome

1. Download or click **Download Extension (.zip)**.
2. Unzip the file into a folder on your computer.
3. Open Google Chrome and navigate to \`chrome://extensions/\`.
4. Enable **Developer mode** via the top-right toggle switch.
5. Click **Load unpacked**.
6. Select the unzipped \`CopyAI-Extension\` folder.
7. 🎉 CopyAI is ready for instant, secure text extraction!

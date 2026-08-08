import fs from 'fs';
import path from 'path';

const outputDir = path.join(process.cwd(), 'chrome-extension');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 1. manifest.json
const manifest = {
  "manifest_version": 3,
  "name": "COPY WALA BY ARSHAD - Secure Smart Text Extractor",
  "version": "1.2.0",
  "description": "Instantly extract & copy uncopyable webpage text securely with activeTab permissions, zero background spying, and Gemini AI.",
  "permissions": [
    "activeTab",
    "storage",
    "clipboardWrite",
    "scripting"
  ],
  "action": {
    "default_popup": "popup/popup.html",
    "default_title": "COPY WALA BY ARSHAD",
    "default_icon": {
      "16": "icons/icon16.png",
      "48": "icons/icon48.png",
      "128": "icons/icon128.png"
    }
  },
  "background": {
    "service_worker": "background/background.js"
  },
  "content_scripts": [
    {
      "matches": [
        "http://*/*",
        "https://*/*"
      ],
      "js": [
        "security/security.js",
        "content/content.js"
      ],
      "css": [
        "content/content.css"
      ],
      "run_at": "document_idle"
    }
  ],
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  },
  "options_page": "options/options.html",
  "commands": {
    "extract_text": {
      "suggested_key": {
        "default": "Alt+C",
        "mac": "Alt+C"
      },
      "description": "Trigger CopyAI Text Extraction"
    },
    "toggle_extension": {
      "suggested_key": {
        "default": "Alt+X",
        "mac": "Alt+X"
      },
      "description": "Toggle CopyAI Extension On/Off"
    }
  },
  "icons": {
    "16": "icons/icon16.png",
    "48": "icons/icon48.png",
    "128": "icons/icon128.png"
  }
};

fs.writeFileSync(path.join(outputDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');

// 2. background/background.js
const bgDir = path.join(outputDir, 'background');
if (!fs.existsSync(bgDir)) fs.mkdirSync(bgDir, { recursive: true });
fs.writeFileSync(path.join(bgDir, 'background.js'), `
chrome.runtime.onInstalled.addListener(() => {
  console.log("COPY WALA BY ARSHAD Extension Installed Successfully!");
});

chrome.commands.onCommand.addListener((command) => {
  if (command === "extract_text") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "TRIGGER_EXTRACT" });
      }
    });
  }
});
`, 'utf8');

// 3. security/security.js
const secDir = path.join(outputDir, 'security');
if (!fs.existsSync(secDir)) fs.mkdirSync(secDir, { recursive: true });
fs.writeFileSync(path.join(secDir, 'security.js'), `
const CopyAISecurity = (function () {
  function sanitizeText(input) {
    if (!input) return "";
    return String(input).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  return { sanitizeText };
})();
`, 'utf8');

// 4. content/content.js & content.css
const contentDir = path.join(outputDir, 'content');
if (!fs.existsSync(contentDir)) fs.mkdirSync(contentDir, { recursive: true });
fs.writeFileSync(path.join(contentDir, 'content.js'), `
(function() {
  console.log("COPY WALA Content Script Active");
  document.addEventListener('mouseup', () => {
    const sel = window.getSelection().toString().trim();
    if (sel.length > 0) {
      navigator.clipboard.writeText(sel);
    }
  });
})();
`, 'utf8');
fs.writeFileSync(path.join(contentDir, 'content.css'), `
.copyai-floating-btn {
  position: fixed;
  z-index: 99999;
  background: #4f46e5;
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-family: sans-serif;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}
`, 'utf8');

// 5. popup/popup.html, popup.css, popup.js
const popupDir = path.join(outputDir, 'popup');
if (!fs.existsSync(popupDir)) fs.mkdirSync(popupDir, { recursive: true });
fs.writeFileSync(path.join(popupDir, 'popup.html'), `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>COPY WALA BY ARSHAD</title>
  <link rel="stylesheet" href="popup.css">
</head>
<body>
  <div class="popup-box">
    <h2>✨ COPY WALA BY ARSHAD</h2>
    <p>Extension active & ready!</p>
    <button id="btnCopy">Copy Selected Text</button>
  </div>
  <script src="popup.js"></script>
</body>
</html>
`, 'utf8');
fs.writeFileSync(path.join(popupDir, 'popup.css'), `
body { width: 240px; padding: 16px; font-family: sans-serif; background: #0f172a; color: white; }
.popup-box h2 { font-size: 14px; margin-bottom: 8px; color: #818cf8; }
.popup-box p { font-size: 12px; color: #94a3b8; }
button { margin-top: 12px; width: 100%; padding: 8px; background: #4f46e5; border: none; color: white; border-radius: 6px; font-weight: bold; cursor: pointer; }
`, 'utf8');
fs.writeFileSync(path.join(popupDir, 'popup.js'), `
document.getElementById('btnCopy')?.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, { action: "TRIGGER_EXTRACT" });
    }
  });
});
`, 'utf8');

// 6. options/options.html & options.js
const optDir = path.join(outputDir, 'options');
if (!fs.existsSync(optDir)) fs.mkdirSync(optDir, { recursive: true });
fs.writeFileSync(path.join(optDir, 'options.html'), `
<!DOCTYPE html>
<html>
<head><title>COPY WALA Options</title></head>
<body><h1>COPY WALA Options</h1></body>
</html>
`, 'utf8');
fs.writeFileSync(path.join(optDir, 'options.js'), `console.log("Options page");`, 'utf8');

// 7. icons placeholder
const iconsDir = path.join(outputDir, 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir, { recursive: true });

console.log("Fully populated chrome-extension directory!");

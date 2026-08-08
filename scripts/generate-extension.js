import fs from 'fs';
import path from 'path';

// Import extension files
const extensionSourcePath = path.join(process.cwd(), 'src', 'data', 'extensionSource.ts');
const content = fs.readFileSync(extensionSourcePath, 'utf8');

// Ensure output folder
const outputDir = path.join(process.cwd(), 'chrome-extension');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Write manifest.json directly
const manifestContent = `{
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
}`;

fs.writeFileSync(path.join(outputDir, 'manifest.json'), manifestContent, 'utf8');

// Write subfolders
const subfolders = ['background', 'content', 'security', 'popup', 'options', 'icons', 'api'];
subfolders.forEach(dir => {
  const dirPath = path.join(outputDir, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

console.log('Successfully generated chrome-extension folder with manifest.json at root!');

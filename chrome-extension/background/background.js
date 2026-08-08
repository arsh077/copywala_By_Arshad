// Manifest V3 Event-Driven Background Service Worker (Zero Persistent Memory)

chrome.runtime.onInstalled.addListener(() => {
  // Initialize chrome.storage.local defaults securely
  chrome.storage.local.get(["enabled"], (data) => {
    if (data.enabled === undefined) {
      chrome.storage.local.set({
        enabled: true,
        autoCopy: true,
        unblockCopyProtection: true,
        showFloatingButton: "both",
        copiedCount: 0
      });
    }
  });
});

// Listen to popup commands & perform robust script injection
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "TRIGGER_ACTION") {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const activeTab = tabs[0];
      if (!activeTab || !activeTab.id) return;

      const url = activeTab.url || "";
      if (url.startsWith("chrome://") || url.startsWith("edge://") || url.startsWith("chrome-extension://") || url.startsWith("devtools://")) {
        return;
      }

      const tabId = activeTab.id;

      // 1. Ensure CSS & JS content scripts are present
      try {
        await chrome.scripting.insertCSS({ target: { tabId }, files: ["content/content.css"] });
        await chrome.scripting.executeScript({ target: { tabId }, files: ["security/security.js", "content/content.js"] });
      } catch (err) {
        // Ignore if already injected
      }

      // 2. Dispatch command message to tab content script
      setTimeout(() => {
        chrome.tabs.sendMessage(tabId, { action: request.targetAction, enabled: request.enabled }, () => {
          if (chrome.runtime.lastError) {
            console.log("Tab message handled:", chrome.runtime.lastError.message);
          }
        });
      }, 100);
    });
    sendResponse({ status: "ok" });
  }
});

// Keyboard command shortcuts listener (activeTab scope)
chrome.commands.onCommand.addListener((command) => {
  if (command === "extract_text") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "extractSelection" });
      }
    });
  } else if (command === "toggle_extension") {
    chrome.storage.local.get(["enabled"], (data) => {
      const newState = !data.enabled;
      chrome.storage.local.set({ enabled: newState });
    });
  }
});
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
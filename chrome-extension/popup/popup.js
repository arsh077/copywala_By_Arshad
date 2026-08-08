document.addEventListener("DOMContentLoaded", () => {
  const toggleBtn = document.getElementById("toggle");
  const autoCopyBtn = document.getElementById("autoCopy");
  const unblockCopyBtn = document.getElementById("unblockCopy");
  const floatingModeSelect = document.getElementById("floatingMode");
  const statusCard = document.getElementById("status-card");
  const statusText = document.getElementById("status-text");
  const selectAreaBtn = document.getElementById("selectArea");
  const extractSelectionBtn = document.getElementById("extractSelection");
  const startSnippingBtn = document.getElementById("startSnipping");
  const copiedCountEl = document.getElementById("copiedCount");

  // Load state from chrome.storage.local
  chrome.storage.local.get(
    ["enabled", "autoCopy", "unblockCopyProtection", "showFloatingButton", "copiedCount"],
    (data) => {
      const isEnabled = data.enabled !== false; // Default true
      toggleBtn.checked = isEnabled;
      autoCopyBtn.checked = data.autoCopy !== false;
      unblockCopyBtn.checked = data.unblockCopyProtection !== false;
      floatingModeSelect.value = data.showFloatingButton || "both";
      if (typeof CopyAISecurity !== "undefined") {
        CopyAISecurity.safeSetText(copiedCountEl, data.copiedCount || 0);
      } else {
        copiedCountEl.textContent = data.copiedCount || 0;
      }

      updateStatusUI(isEnabled);
    }
  );

  function updateStatusUI(enabled) {
    if (enabled) {
      statusCard.className = "status-card active";
      if (typeof CopyAISecurity !== "undefined") {
        CopyAISecurity.safeSetText(statusText, "Active & Ready");
      } else {
        statusText.textContent = "Active & Ready";
      }
    } else {
      statusCard.className = "status-card disabled";
      if (typeof CopyAISecurity !== "undefined") {
        CopyAISecurity.safeSetText(statusText, "CopyAI Disabled");
      } else {
        statusText.textContent = "CopyAI Disabled";
      }
    }
  }

  // Safe Tab Messaging with Auto-Injection and Error Handling
  function sendTabMessage(message) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      if (!activeTab || !activeTab.id) return;

      const url = activeTab.url || "";
      if (url.startsWith("chrome://") || url.startsWith("edge://") || url.startsWith("about:") || url.startsWith("chrome-extension://")) {
        alert("⚠️ COPY WALA BY ARSHAD:\n\nChrome extensions cannot run on internal pages like chrome://extensions.\n\nPlease open any regular website (e.g. Wikipedia, Google, News) to use text extraction!");
        return;
      }

      chrome.tabs.sendMessage(activeTab.id, message, () => {
        const err = chrome.runtime.lastError;
        if (err) {
          // Attempt dynamic content script injection if tab wasn't ready
          chrome.scripting.executeScript(
            {
              target: { tabId: activeTab.id },
              files: ["security/security.js", "content/content.js"],
            },
            () => {
              const scriptErr = chrome.runtime.lastError;
              if (!scriptErr) {
                setTimeout(() => {
                  chrome.tabs.sendMessage(activeTab.id, message, () => {
                    const retryErr = chrome.runtime.lastError;
                    if (retryErr) console.log("Retry message handled:", retryErr.message);
                    window.close();
                  });
                }, 150);
              } else {
                window.close();
              }
            }
          );
        } else {
          window.close();
        }
      });
    });
  }

  // Toggle main switch
  toggleBtn.addEventListener("change", () => {
    const value = toggleBtn.checked;
    chrome.storage.local.set({ enabled: value });
    updateStatusUI(value);

    // Notify active tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "toggleEnabled", enabled: value }, () => {
          if (chrome.runtime.lastError) {
            // Silently suppress expected error on unscriptable tabs
          }
        });
      }
    });
  });

  // Toggle auto-copy
  autoCopyBtn.addEventListener("change", () => {
    chrome.storage.local.set({ autoCopy: autoCopyBtn.checked });
  });

  // Toggle unblock protection
  unblockCopyBtn.addEventListener("change", () => {
    chrome.storage.local.set({ unblockCopyProtection: unblockCopyBtn.checked });
  });

  // Change floating mode
  floatingModeSelect.addEventListener("change", () => {
    chrome.storage.local.set({ showFloatingButton: floatingModeSelect.value });
  });

  // Trigger Smart Area Selection
  if (selectAreaBtn) {
    selectAreaBtn.addEventListener("click", () => {
      sendTabMessage({ action: "startAreaSelect" });
    });
  }

  // Trigger manual extraction
  extractSelectionBtn.addEventListener("click", () => {
    sendTabMessage({ action: "extractSelection" });
  });

  // Trigger OCR Snipping tool
  startSnippingBtn.addEventListener("click", () => {
    sendTabMessage({ action: "startSnipping" });
  });
});
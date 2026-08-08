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

  // Safe Direct Tab Scripting & Trigger
  function sendTabMessage(targetAction) {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      const activeTab = tabs[0];
      if (!activeTab || !activeTab.id) return;

      const url = activeTab.url || "";
      if (url.startsWith("chrome://") || url.startsWith("edge://") || url.startsWith("about:") || url.startsWith("chrome-extension://")) {
        alert("⚠️ COPY WALA BY ARSHAD:\n\nChrome extensions cannot run on internal pages like chrome://extensions.\n\nPlease open any regular website (e.g. Wikipedia, Google, News) to use text extraction!");
        return;
      }

      const tabId = activeTab.id;
      try {
        await chrome.scripting.insertCSS({ target: { tabId }, files: ["content/content.css"] }).catch(() => {});
        await chrome.scripting.executeScript({ target: { tabId }, files: ["security/security.js", "content/content.js"] }).catch(() => {});

        if (targetAction === "startAreaSelect" || targetAction === "startSnipping") {
          await chrome.scripting.executeScript({
            target: { tabId },
            func: () => {
              if (typeof window.CopyAI_ActivateAreaSelect === "function") {
                window.CopyAI_ActivateAreaSelect();
              }
            }
          }).catch(() => {});
        } else {
          chrome.tabs.sendMessage(tabId, { action: targetAction }, () => {
            if (chrome.runtime.lastError) console.log(chrome.runtime.lastError.message);
          });
        }
      } catch (err) {
        console.error("Tab execution error:", err);
      }
      setTimeout(() => window.close(), 150);
    });
  }

  // Toggle main switch
  toggleBtn.addEventListener("change", () => {
    const value = toggleBtn.checked;
    chrome.storage.local.set({ enabled: value });
    updateStatusUI(value);
    chrome.runtime.sendMessage({ action: "TRIGGER_ACTION", targetAction: "toggleEnabled", enabled: value });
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
      sendTabMessage("startAreaSelect");
    });
  }

  // Trigger manual extraction
  extractSelectionBtn.addEventListener("click", () => {
    sendTabMessage("extractSelection");
  });

  // Trigger OCR Snipping tool
  startSnippingBtn.addEventListener("click", () => {
    sendTabMessage("startSnipping");
  });
});
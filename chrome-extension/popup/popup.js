document.addEventListener("DOMContentLoaded", function () {
  var toggleBtn = document.getElementById("toggle");
  var autoCopyBtn = document.getElementById("autoCopy");
  var unblockCopyBtn = document.getElementById("unblockCopy");
  var floatingModeSelect = document.getElementById("floatingMode");
  var statusCard = document.getElementById("status-card");
  var statusText = document.getElementById("status-text");
  var selectAreaBtn = document.getElementById("selectArea");
  var extractSelectionBtn = document.getElementById("extractSelection");
  var startSnippingBtn = document.getElementById("startSnipping");
  var copiedCountEl = document.getElementById("copiedCount");

  // Load state from chrome.storage.local
  chrome.storage.local.get(
    ["enabled", "autoCopy", "unblockCopyProtection", "showFloatingButton", "copiedCount"],
    function (data) {
      var isEnabled = data.enabled !== false;
      toggleBtn.checked = isEnabled;
      autoCopyBtn.checked = data.autoCopy !== false;
      unblockCopyBtn.checked = data.unblockCopyProtection !== false;
      floatingModeSelect.value = data.showFloatingButton || "both";
      copiedCountEl.textContent = data.copiedCount || 0;
      updateStatusUI(isEnabled);
    }
  );

  function updateStatusUI(enabled) {
    if (enabled) {
      statusCard.className = "status-card active";
      statusText.textContent = "Active & Ready";
    } else {
      statusCard.className = "status-card disabled";
      statusText.textContent = "CopyAI Disabled";
    }
  }

  // Direct Tab Scripting & Trigger
  function sendTabMessage(targetAction) {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      var activeTab = tabs[0];
      if (!activeTab || !activeTab.id) return;

      var url = activeTab.url || "";
      if (
        url.startsWith("chrome://") ||
        url.startsWith("edge://") ||
        url.startsWith("chrome-extension://") ||
        url.startsWith("devtools://")
      ) {
        alert(
          "\u26A0\uFE0F COPY WALA BY ARSHAD:\n\n" +
          "Chrome extensions cannot run on internal browser settings pages like chrome://extensions.\n\n" +
          "Please open any regular webpage or document to use text extraction!"
        );
        return;
      }

      var tabId = activeTab.id;

      // Step 1: Inject CSS
      chrome.scripting.insertCSS(
        { target: { tabId: tabId }, files: ["content/content.css"] },
        function () {
          // Ignore error if already injected
          if (chrome.runtime.lastError) {}

          // Step 2: Inject JS scripts
          chrome.scripting.executeScript(
            { target: { tabId: tabId }, files: ["security/security.js", "content/content.js"] },
            function () {
              if (chrome.runtime.lastError) {}

              // Step 3: Trigger the action
              if (targetAction === "startScreenMonitor") {
                chrome.scripting.executeScript(
                  {
                    target: { tabId: tabId },
                    func: function () {
                      if (typeof window.CopyAI_ActivateScreenMonitor === "function") {
                        window.CopyAI_ActivateScreenMonitor();
                      }
                    }
                  },
                  function () {
                    if (chrome.runtime.lastError) {}
                    setTimeout(function () { window.close(); }, 100);
                  }
                );
              } else if (targetAction === "startAreaSelect" || targetAction === "startSnipping") {
                chrome.scripting.executeScript(
                  {
                    target: { tabId: tabId },
                    func: function () {
                      if (typeof window.CopyAI_ActivateAreaSelect === "function") {
                        window.CopyAI_ActivateAreaSelect();
                      }
                    }
                  },
                  function () {
                    if (chrome.runtime.lastError) {}
                    setTimeout(function () { window.close(); }, 100);
                  }
                );
              } else {
                chrome.tabs.sendMessage(tabId, { action: targetAction }, function () {
                  if (chrome.runtime.lastError) {}
                  setTimeout(function () { window.close(); }, 100);
                });
              }
            }
          );
        }
      );
    });
  }

  var monitorScreenBtn = document.getElementById("monitorScreen");

  // Toggle main switch
  toggleBtn.addEventListener("change", function () {
    var value = toggleBtn.checked;
    chrome.storage.local.set({ enabled: value });
    updateStatusUI(value);
  });

  // Toggle auto-copy
  autoCopyBtn.addEventListener("change", function () {
    chrome.storage.local.set({ autoCopy: autoCopyBtn.checked });
  });

  // Toggle unblock protection
  unblockCopyBtn.addEventListener("change", function () {
    chrome.storage.local.set({ unblockCopyProtection: unblockCopyBtn.checked });
  });

  // Change floating mode
  floatingModeSelect.addEventListener("change", function () {
    chrome.storage.local.set({ showFloatingButton: floatingModeSelect.value });
  });

  // Trigger Screen Monitor
  if (monitorScreenBtn) {
    monitorScreenBtn.addEventListener("click", function () {
      sendTabMessage("startScreenMonitor");
    });
  }

  // Trigger Smart Area Selection
  if (selectAreaBtn) {
    selectAreaBtn.addEventListener("click", function () {
      sendTabMessage("startAreaSelect");
    });
  }

  // Trigger manual extraction
  if (extractSelectionBtn) {
    extractSelectionBtn.addEventListener("click", function () {
      sendTabMessage("extractSelection");
    });
  }

  // Trigger OCR Snipping tool
  if (startSnippingBtn) {
    startSnippingBtn.addEventListener("click", function () {
      sendTabMessage("startSnipping");
    });
  }
});
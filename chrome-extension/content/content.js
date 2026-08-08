(function () {
  let extractBtn = null;
  let activeElement = null;
  let settings = {
    enabled: true,
    autoCopy: true,
    unblockCopyProtection: true,
    showFloatingButton: "both"
  };

  // Load extension state securely using chrome.storage.local
  if (typeof chrome !== "undefined" && chrome.storage) {
    chrome.storage.local.get(
      ["enabled", "autoCopy", "unblockCopyProtection", "showFloatingButton"],
      (res) => {
        if (res) {
          settings = { ...settings, ...res };
          if (settings.unblockCopyProtection) {
            unblockCopyProtectionOnPage();
          }
        }
      }
    );
  }

  // Safe CSS unblocker using textContent (No innerHTML)
  function unblockCopyProtectionOnPage() {
    if (document.getElementById("copyai-unblock-css")) return;
    const style = document.createElement("style");
    style.id = "copyai-unblock-css";
    style.textContent = \`
      * {
        user-select: text !important;
        -webkit-user-select: text !important;
        -moz-user-select: text !important;
        -ms-user-select: text !important;
      }
    \`;
    document.head.appendChild(style);

    // Override contextmenu and copy event blocks without breaking page listeners
    const eventsToBypass = ["copy", "cut", "contextmenu", "selectstart"];
    eventsToBypass.forEach((eventName) => {
      document.addEventListener(eventName, (e) => {
        e.stopPropagation();
      }, true);
    });
  }

  // Mousemove listener for Hover Text Detection
  document.addEventListener("mousemove", (e) => {
    if (!settings.enabled) return;
    if (settings.showFloatingButton === "never" || settings.showFloatingButton === "selection") return;

    const target = e.target;
    if (!target || target.closest(".copyai-ui")) return;

    // Use textContent or innerText safely
    const text = (target.textContent || target.innerText || "").trim();

    if (text && text.length >= 5 && text.length <= 10000 && target !== activeElement) {
      activeElement = target;
      showFloatingButton(e.clientX, e.clientY, text, "hover");
    }
  });

  // Selectionchange listener
  document.addEventListener("mouseup", (e) => {
    if (!settings.enabled) return;
    if (settings.showFloatingButton === "hover" || settings.showFloatingButton === "never") return;

    const selection = window.getSelection();
    const selectedText = selection ? selection.toString().trim() : "";

    if (selectedText.length > 0) {
      showFloatingButton(e.clientX, e.clientY, selectedText, "selection");
    }
  });

  // Create floating button using safe DOM construction (NO innerHTML)
  function showFloatingButton(x, y, rawText, triggerType) {
    removeFloatingButton();

    extractBtn = document.createElement("div");
    extractBtn.className = "copyai-ui copyai-floating-btn";

    const iconSpan = document.createElement("span");
    iconSpan.className = "copyai-btn-icon";
    iconSpan.textContent = "✨";

    const textSpan = document.createElement("span");
    textSpan.className = "copyai-btn-text";
    textSpan.textContent = "Extract";

    extractBtn.appendChild(iconSpan);
    extractBtn.appendChild(textSpan);

    // Position safely within viewport
    const left = Math.min(x + 12, window.innerWidth - 110);
    const top = Math.min(y + 12, window.innerHeight - 40);

    extractBtn.style.left = left + "px";
    extractBtn.style.top = top + "px";

    extractBtn.onclick = (e) => {
      e.stopPropagation();
      executeExtraction(rawText);
    };

    document.body.appendChild(extractBtn);

    // Auto fadeout floating button on hover exit
    setTimeout(() => {
      if (extractBtn && triggerType === "hover") {
        extractBtn.style.opacity = "0.8";
      }
    }, 2000);
  }

  function removeFloatingButton() {
    if (extractBtn) {
      extractBtn.remove();
      extractBtn = null;
    }
  }

  // Execute Extraction & Safe Copy to Clipboard
  async function executeExtraction(text) {
    try {
      let cleanText = "";
      if (typeof CopyAISecurity !== "undefined") {
        cleanText = await CopyAISecurity.safeCopyToClipboard(text);
      } else {
        cleanText = String(text || "").trim();
        await navigator.clipboard.writeText(cleanText);
      }

      showToast("✓ Copied " + cleanText.length + " chars safely!");
      incrementCopiedCount();

      if (extractBtn) {
        extractBtn.textContent = "";
        const iconSpan = document.createElement("span");
        iconSpan.className = "copyai-btn-icon";
        iconSpan.textContent = "✓";
        const labelSpan = document.createElement("span");
        labelSpan.textContent = "Copied!";
        extractBtn.appendChild(iconSpan);
        extractBtn.appendChild(labelSpan);
        extractBtn.classList.add("copied");
        setTimeout(removeFloatingButton, 1200);
      }
    } catch (err) {
      console.error("CopyAI secure copy failed:", err);
      showToast("Extraction error: " + (err.message || "Failed"));
    }
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "copyai-ui copyai-toast";
    toast.textContent = String(message);
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 2200);
  }

  function incrementCopiedCount() {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.get(["copiedCount"], (data) => {
        const current = (data.copiedCount || 0) + 1;
        chrome.storage.local.set({ copiedCount: current });
      });
    }
  }

  // Interactive Area Selection Overlay
  function activateAreaSelectionOverlay() {
    if (document.getElementById("copyai-area-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "copyai-area-overlay";
    overlay.className = "copyai-ui";
    overlay.style.cssText = \`
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      z-index: 2147483647;
      background: rgba(15, 23, 42, 0.4);
      cursor: crosshair;
      user-select: none;
    \`;

    const banner = document.createElement("div");
    banner.style.cssText = \`
      position: fixed;
      top: 16px; left: 50%;
      transform: translateX(-50%);
      background: #0f172a;
      color: #ffffff;
      padding: 10px 20px;
      border-radius: 12px;
      border: 1px solid #6366f1;
      font-size: 13px;
      font-weight: bold;
      font-family: sans-serif;
      box-shadow: 0 10px 25px rgba(0,0,0,0.5);
      pointer-events: none;
    \`;
    banner.textContent = "🎯 Select Area Mode: Drag mouse over target area (Press ESC to cancel)";
    overlay.appendChild(banner);

    let isDrawing = false;
    let startX = 0, startY = 0;
    let box = null;

    overlay.onmousedown = (e) => {
      e.preventDefault();
      isDrawing = true;
      startX = e.clientX;
      startY = e.clientY;

      box = document.createElement("div");
      box.style.cssText = \`
        position: fixed;
        border: 2px solid #6366f1;
        background: rgba(99, 102, 241, 0.2);
        box-shadow: 0 0 15px rgba(99, 102, 241, 0.4);
        pointer-events: none;
        z-index: 2147483647;
        border-radius: 6px;
      \`;
      overlay.appendChild(box);
    };

    overlay.onmousemove = (e) => {
      if (!isDrawing || !box) return;
      const currentX = e.clientX;
      const currentY = e.clientY;
      const x = Math.min(startX, currentX);
      const y = Math.min(startY, currentY);
      const w = Math.abs(currentX - startX);
      const h = Math.abs(currentY - startY);

      box.style.left = x + "px";
      box.style.top = y + "px";
      box.style.width = w + "px";
      box.style.height = h + "px";
    };

    overlay.onmouseup = async (e) => {
      if (!isDrawing) return;
      isDrawing = false;

      const endX = e.clientX;
      const endY = e.clientY;
      const minX = Math.min(startX, endX);
      const maxX = Math.max(startX, endX);
      const minY = Math.min(startY, endY);
      const maxY = Math.max(startY, endY);

      overlay.remove();

      if (maxX - minX < 10 || maxY - minY < 10) return;

      // Scan page elements inside bounding box
      const elements = document.querySelectorAll("p, h1, h2, h3, h4, h5, h6, span, td, th, li, a, div, code, pre, label, b, strong, i, em");
      let textChunks = [];

      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const intersects =
          rect.left < maxX &&
          rect.right > minX &&
          rect.top < maxY &&
          rect.bottom > minY;

        if (intersects) {
          const txt = el.innerText ? el.innerText.trim() : "";
          if (txt && txt.length > 1 && !textChunks.includes(txt)) {
            if (el.children.length === 0 || ["P", "LI", "TD", "SPAN", "H1", "H2", "H3", "H4", "CODE"].includes(el.tagName)) {
              textChunks.push(txt);
            }
          }
        }
      });

      let result = textChunks.join(String.fromCharCode(10) + String.fromCharCode(10)).trim();
      if (!result) {
        result = document.body.innerText ? document.body.innerText.substring(0, 300) : "";
      }

      if (result) {
        await executeExtraction(result);
      } else {
        showToast("No text found in selected area.");
      }
    };

    const handleKeydown = (e) => {
      if (e.key === "Escape") {
        overlay.remove();
        document.removeEventListener("keydown", handleKeydown);
      }
    };
    document.addEventListener("keydown", handleKeydown);

    document.body.appendChild(overlay);
  }

  // Expose global window function for direct scripting invocation
  window.CopyAI_ActivateAreaSelect = activateAreaSelectionOverlay;

  // Listen to background service worker or popup messages
  if (typeof chrome !== "undefined" && chrome.runtime) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (msg.action === "toggleEnabled") {
        settings.enabled = msg.enabled;
        if (!settings.enabled) removeFloatingButton();
      } else if (msg.action === "extractSelection") {
        const selection = window.getSelection();
        const selected = selection ? selection.toString().trim() : "";
        if (selected) executeExtraction(selected);
        else showToast("Please select text first!");
      } else if (msg.action === "startAreaSelect" || msg.action === "startSnipping") {
        activateAreaSelectionOverlay();
      }
    });
  }
})();
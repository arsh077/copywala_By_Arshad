(function () {
  "use strict";
  let extractBtn = null;
  let activeElement = null;
  let settings = {
    enabled: true,
    autoCopy: true,
    unblockCopyProtection: true,
    showFloatingButton: "both"
  };

  // Guard against double injection
  if (window.__COPYAI_INJECTED__) return;
  window.__COPYAI_INJECTED__ = true;

  // Load extension state securely using chrome.storage.local
  if (typeof chrome !== "undefined" && chrome.storage) {
    chrome.storage.local.get(
      ["enabled", "autoCopy", "unblockCopyProtection", "showFloatingButton"],
      function (res) {
        if (res) {
          settings = Object.assign({}, settings, res);
          if (settings.unblockCopyProtection) {
            unblockCopyProtectionOnPage();
          }
        }
      }
    );
  }

  // Safe CSS unblocker
  function unblockCopyProtectionOnPage() {
    if (document.getElementById("copyai-unblock-css")) return;
    var style = document.createElement("style");
    style.id = "copyai-unblock-css";
    style.textContent = "* { user-select: text !important; -webkit-user-select: text !important; -moz-user-select: text !important; }";
    document.head.appendChild(style);

    var eventsToBypass = ["copy", "cut", "contextmenu", "selectstart"];
    eventsToBypass.forEach(function (eventName) {
      document.addEventListener(eventName, function (e) {
        e.stopPropagation();
      }, true);
    });
  }

  // Mousemove listener for Hover Text Detection
  document.addEventListener("mousemove", function (e) {
    if (!settings.enabled) return;
    if (settings.showFloatingButton === "never" || settings.showFloatingButton === "selection") return;
    var target = e.target;
    if (!target || target.closest(".copyai-ui")) return;
    var text = (target.textContent || target.innerText || "").trim();
    if (text && text.length >= 5 && text.length <= 10000 && target !== activeElement) {
      activeElement = target;
      showFloatingButton(e.clientX, e.clientY, text, "hover");
    }
  });

  // Mouseup listener for selection text detection
  document.addEventListener("mouseup", function (e) {
    if (!settings.enabled) return;
    if (settings.showFloatingButton === "hover" || settings.showFloatingButton === "never") return;
    var selection = window.getSelection();
    var selectedText = selection ? selection.toString().trim() : "";
    if (selectedText.length > 0) {
      showFloatingButton(e.clientX, e.clientY, selectedText, "selection");
    }
  });

  // Create floating button
  function showFloatingButton(x, y, rawText, triggerType) {
    removeFloatingButton();
    extractBtn = document.createElement("div");
    extractBtn.className = "copyai-ui copyai-floating-btn";

    var iconSpan = document.createElement("span");
    iconSpan.className = "copyai-btn-icon";
    iconSpan.textContent = "\u2728";

    var textSpan = document.createElement("span");
    textSpan.className = "copyai-btn-text";
    textSpan.textContent = "Extract";

    extractBtn.appendChild(iconSpan);
    extractBtn.appendChild(textSpan);

    var left = Math.min(x + 12, window.innerWidth - 110);
    var top = Math.min(y + 12, window.innerHeight - 40);
    extractBtn.style.left = left + "px";
    extractBtn.style.top = top + "px";

    extractBtn.onclick = function (e) {
      e.stopPropagation();
      executeExtraction(rawText);
    };

    document.body.appendChild(extractBtn);

    setTimeout(function () {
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
  function executeExtraction(text) {
    var cleanText = String(text || "").trim();
    if (!cleanText) {
      showToast("No text to copy!");
      return;
    }

    if (typeof CopyAISecurity !== "undefined") {
      CopyAISecurity.safeCopyToClipboard(cleanText).then(function () {
        showCopiedFeedback(cleanText.length);
        incrementCopiedCount();
      }).catch(function (err) {
        showToast("Copy error: " + (err.message || "Failed"));
      });
    } else {
      navigator.clipboard.writeText(cleanText).then(function () {
        showCopiedFeedback(cleanText.length);
        incrementCopiedCount();
      }).catch(function () {
        // Fallback: textarea approach
        var ta = document.createElement("textarea");
        ta.value = cleanText;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        ta.remove();
        showCopiedFeedback(cleanText.length);
        incrementCopiedCount();
      });
    }
  }

  function showCopiedFeedback(len) {
    showToast("\u2713 Copied " + len + " chars!");
    if (extractBtn) {
      extractBtn.textContent = "";
      var iconSpan = document.createElement("span");
      iconSpan.textContent = "\u2713";
      var labelSpan = document.createElement("span");
      labelSpan.textContent = "Copied!";
      extractBtn.appendChild(iconSpan);
      extractBtn.appendChild(labelSpan);
      extractBtn.classList.add("copied");
      setTimeout(removeFloatingButton, 1200);
    }
  }

  function showToast(message) {
    var toast = document.createElement("div");
    toast.className = "copyai-ui copyai-toast";
    toast.textContent = String(message);
    document.body.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = "0";
      setTimeout(function () { toast.remove(); }, 300);
    }, 2200);
  }

  function incrementCopiedCount() {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.local.get(["copiedCount"], function (data) {
        chrome.storage.local.set({ copiedCount: (data.copiedCount || 0) + 1 });
      });
    }
  }

  // Interactive Area Selection Overlay
  function activateAreaSelectionOverlay() {
    if (document.getElementById("copyai-area-overlay")) return;

    var overlay = document.createElement("div");
    overlay.id = "copyai-area-overlay";
    overlay.className = "copyai-ui";
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.right = "0";
    overlay.style.bottom = "0";
    overlay.style.zIndex = "2147483647";
    overlay.style.background = "rgba(15, 23, 42, 0.4)";
    overlay.style.cursor = "crosshair";
    overlay.style.userSelect = "none";

    var banner = document.createElement("div");
    banner.style.position = "fixed";
    banner.style.top = "16px";
    banner.style.left = "50%";
    banner.style.transform = "translateX(-50%)";
    banner.style.background = "#0f172a";
    banner.style.color = "#ffffff";
    banner.style.padding = "10px 20px";
    banner.style.borderRadius = "12px";
    banner.style.border = "1px solid #6366f1";
    banner.style.fontSize = "13px";
    banner.style.fontWeight = "bold";
    banner.style.fontFamily = "sans-serif";
    banner.style.boxShadow = "0 10px 25px rgba(0,0,0,0.5)";
    banner.style.pointerEvents = "none";
    banner.textContent = "\uD83C\uDFAF Select Area: Drag to select text area (Press ESC to cancel)";
    overlay.appendChild(banner);

    var isDrawing = false;
    var startX = 0, startY = 0;
    var box = null;

    overlay.onmousedown = function (e) {
      e.preventDefault();
      isDrawing = true;
      startX = e.clientX;
      startY = e.clientY;

      box = document.createElement("div");
      box.style.position = "fixed";
      box.style.border = "2px solid #6366f1";
      box.style.background = "rgba(99, 102, 241, 0.2)";
      box.style.boxShadow = "0 0 15px rgba(99, 102, 241, 0.4)";
      box.style.pointerEvents = "none";
      box.style.zIndex = "2147483647";
      box.style.borderRadius = "6px";
      overlay.appendChild(box);
    };

    overlay.onmousemove = function (e) {
      if (!isDrawing || !box) return;
      var x = Math.min(startX, e.clientX);
      var y = Math.min(startY, e.clientY);
      var w = Math.abs(e.clientX - startX);
      var h = Math.abs(e.clientY - startY);
      box.style.left = x + "px";
      box.style.top = y + "px";
      box.style.width = w + "px";
      box.style.height = h + "px";
    };

    overlay.onmouseup = function (e) {
      if (!isDrawing) return;
      isDrawing = false;

      var minX = Math.min(startX, e.clientX);
      var maxX = Math.max(startX, e.clientX);
      var minY = Math.min(startY, e.clientY);
      var maxY = Math.max(startY, e.clientY);

      overlay.remove();

      if (maxX - minX < 10 || maxY - minY < 10) return;

      // Scan page elements inside bounding box
      var elements = document.querySelectorAll("p, h1, h2, h3, h4, h5, h6, span, td, th, li, a, code, pre, label, b, strong");
      var textChunks = [];
      var seen = {};

      elements.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        var intersects = rect.left < maxX && rect.right > minX && rect.top < maxY && rect.bottom > minY;
        if (intersects) {
          var txt = (el.innerText || el.textContent || "").trim();
          if (txt && txt.length > 1 && !seen[txt]) {
            seen[txt] = true;
            textChunks.push(txt);
          }
        }
      });

      var result = textChunks.join("\n").trim();
      if (!result) {
        result = document.body.innerText ? document.body.innerText.substring(0, 500) : "";
      }

      if (result) {
        executeExtraction(result);
      } else {
        showToast("No text found in selected area.");
      }
    };

    var handleKeydown = function (e) {
      if (e.key === "Escape") {
        overlay.remove();
        document.removeEventListener("keydown", handleKeydown);
      }
    };
    document.addEventListener("keydown", handleKeydown);

    document.body.appendChild(overlay);
  }

  // Expose globally for scripting injection trigger
  window.CopyAI_ActivateAreaSelect = activateAreaSelectionOverlay;

  // Listen to messages from popup/background
  if (typeof chrome !== "undefined" && chrome.runtime) {
    chrome.runtime.onMessage.addListener(function (msg) {
      if (msg.action === "toggleEnabled") {
        settings.enabled = msg.enabled;
        if (!settings.enabled) removeFloatingButton();
      } else if (msg.action === "extractSelection") {
        var selection = window.getSelection();
        var selected = selection ? selection.toString().trim() : "";
        if (selected) executeExtraction(selected);
        else showToast("Please select some text first!");
      } else if (msg.action === "startAreaSelect" || msg.action === "startSnipping") {
        activateAreaSelectionOverlay();
      }
    });
  }

})();
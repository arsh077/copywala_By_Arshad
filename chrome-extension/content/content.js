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
    style.textContent = \
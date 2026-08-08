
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

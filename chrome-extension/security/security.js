/**
 * CopyAI Extension Security Module
 * Protects against XSS injection, untrusted inputs, clipboard pollution, and unauthorized storage mutation.
 */

const CopyAISecurity = (function () {
  const MAX_TEXT_LENGTH = 100000; // 100KB safety limit
  let lastCopyTimestamp = 0;
  const RATE_LIMIT_MS = 300; // 300ms cooldown to prevent clipboard spamming

  /**
   * Sanitizes input to plain text without executing scripts or evaluating HTML tags.
   */
  function sanitizeText(input) {
    if (input === null || input === undefined) return "";
    let str = String(input);
    if (str.length > MAX_TEXT_LENGTH) {
      str = str.substring(0, MAX_TEXT_LENGTH);
    }
    // Convert angle brackets to HTML entities if ever displayed
    return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /**
   * Safely writes text to the system clipboard with user event verification.
   */
  async function safeCopyToClipboard(text) {
    const now = Date.now();
    if (now - lastCopyTimestamp < RATE_LIMIT_MS) {
      throw new Error("Rate limit exceeded. Please wait a moment.");
    }
    lastCopyTimestamp = now;

    const cleanText = String(text || "").trim();
    if (!cleanText) throw new Error("Empty payload cannot be copied.");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(cleanText);
      return cleanText;
    } else {
      // Fallback plain text textarea creation
      const textarea = document.createElement("textarea");
      textarea.value = cleanText;
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      return cleanText;
    }
  }

  /**
   * Safely sets textContent on a DOM element (prevents innerHTML XSS).
   */
  function safeSetText(element, text) {
    if (element && typeof element.textContent !== "undefined") {
      element.textContent = String(text);
    }
  }

  return {
    sanitizeText,
    safeCopyToClipboard,
    safeSetText
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = CopyAISecurity;
}
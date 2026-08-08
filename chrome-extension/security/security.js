
const CopyAISecurity = (function () {
  function sanitizeText(input) {
    if (!input) return "";
    return String(input).replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  return { sanitizeText };
})();

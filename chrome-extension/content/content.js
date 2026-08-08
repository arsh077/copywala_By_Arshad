
(function() {
  console.log("COPY WALA Content Script Active");
  document.addEventListener('mouseup', () => {
    const sel = window.getSelection().toString().trim();
    if (sel.length > 0) {
      navigator.clipboard.writeText(sel);
    }
  });
})();

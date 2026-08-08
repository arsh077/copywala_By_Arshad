/**
 * CopyAI Hybrid OCR Engine (Tesseract.js Local Client -> Vercel Serverless Fallback)
 * Provides 100% free, privacy-first image and selection area OCR.
 */

const CopyAIOcr = (function () {
  /**
   * Primary: Local Tesseract.js Processing (Zero Server Cost)
   */
  async function processLocalTesseract(canvas) {
    if (typeof Tesseract === "undefined") {
      throw new Error("Tesseract.js not loaded locally");
    }
    const result = await Tesseract.recognize(canvas, "eng");
    return result?.data?.text?.trim() || "";
  }

  /**
   * Secondary Fallback: Vercel Serverless OCR.space API Proxy
   */
  async function processVercelOcrBackup(canvas, vercelUrl) {
    const base64Image = canvas.toDataURL("image/png");
    const response = await fetch(vercelUrl || "https://copyai.vercel.app/api/ocr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: base64Image })
    });
    const data = await response.json();
    return data.text || "";
  }

  /**
   * Hybrid Execution Strategy
   */
  async function processAreaOcr(canvas, vercelApiUrl) {
    try {
      // Step 1: Attempt local Tesseract.js recognition
      console.log("CopyAI: Attempting local Tesseract.js OCR...");
      const text = await processLocalTesseract(canvas);
      if (text && text.length > 3) {
        return { text, engine: "Tesseract.js (Local Free Engine)" };
      }
    } catch (err) {
      console.warn("CopyAI: Local Tesseract failed or skipped, trying Vercel OCR backup...", err);
    }

    // Step 2: Fallback to Vercel OCR API
    try {
      console.log("CopyAI: Calling Vercel Serverless OCR API...");
      const text = await processVercelOcrBackup(canvas, vercelApiUrl);
      return { text, engine: "Vercel OCR.space API Backup" };
    } catch (err) {
      console.error("CopyAI: Hybrid OCR failed:", err);
      throw new Error("All OCR engines failed to extract legible text.");
    }
  }

  return {
    processAreaOcr,
    processLocalTesseract,
    processVercelOcrBackup
  };
})();
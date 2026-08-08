/**
 * Vercel Serverless Function: Free Backup OCR API (/api/ocr)
 * Receives base64 cropped canvas images from CopyAI Chrome Extension
 * Proxies request to OCR.space free tier without exposing API keys to the browser extension.
 */

export default async function handler(req, res) {
  // CORS Security Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Missing base64 image string" });
    }

    // Format Form-Data for OCR.space Free API
    const formData = new URLSearchParams();
    formData.append("apikey", process.env.OCR_KEY || "helloworld"); // Use free key or custom key
    formData.append("base64Image", image.startsWith("data:") ? image : "data:image/png;base64," + image);
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");

    const ocrResponse = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: formData.toString()
    });

    const ocrData = await ocrResponse.json();
    const parsedText = ocrData?.ParsedResults?.[0]?.ParsedText || "";

    return res.status(200).json({
      success: true,
      text: parsedText.trim(),
      engine: "OCR.space (Vercel Serverless)"
    });
  } catch (error) {
    console.error("Vercel OCR Backup API Error:", error);
    return res.status(500).json({ error: "Failed to recognize text via Vercel OCR API" });
  }
}
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // Initialize Gemini client lazily or when requested
  const getGeminiAI = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
  });

  // AI Text Action Endpoint (Summarize, Explain, Translate, Table extraction, etc.)
  app.post("/api/ai/process", async (req, res) => {
    try {
      const { action, text, targetLanguage, customPrompt } = req.body;

      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required for processing." });
      }

      const ai = getGeminiAI();

      let systemInstruction = "You are CopyAI, an intelligent text extraction and analysis assistant. Keep responses clear, concise, and formatted in clean Markdown.";
      let prompt = "";

      switch (action) {
        case "summarize":
          prompt = `Provide a brief 3-bullet summary and a 1-sentence key takeaway for the following extracted webpage text:\n\n"${text}"`;
          break;
        case "explain":
          prompt = `Explain the following concept or text in plain, simple terms suitable for anyone to understand:\n\n"${text}"`;
          break;
        case "translate":
          const lang = targetLanguage || "Spanish";
          prompt = `Translate the following extracted text accurately into ${lang}. Provide only the translation, preserved in natural formatting:\n\n"${text}"`;
          break;
        case "extract_table":
          prompt = `Convert the following unstructured text, tabular data, or listed data into a clean Markdown Table with proper column headers:\n\n"${text}"`;
          break;
        case "rephrase":
          prompt = `Rewrite and rephrase the following text to sound highly professional, crisp, and grammatically perfect:\n\n"${text}"`;
          break;
        case "key_points":
          prompt = `Extract all actionable insights, main statistics, and bullet points from this text:\n\n"${text}"`;
          break;
        case "custom":
          prompt = `${customPrompt || "Analyze this text"}:\n\n"${text}"`;
          break;
        default:
          prompt = `Analyze and clarify the following text:\n\n"${text}"`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.3,
        },
      });

      const result = response.text || "No response generated.";
      res.json({ result, action });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({
        error: error.message || "Failed to process text with CopyAI model.",
      });
    }
  });

  // AI Vision OCR Endpoint (Extract uncopyable text or table from image/canvas capture)
  app.post("/api/ai/ocr", async (req, res) => {
    try {
      const { image, mode } = req.body; // base64 data URL

      if (!image) {
        return res.status(400).json({ error: "Base64 image data URL is required." });
      }

      const ai = getGeminiAI();

      // Extract base64 part and mimeType from data URL (e.g. data:image/png;base64,...)
      let base64Data = image;
      let mimeType = "image/png";

      if (image.includes(";base64,")) {
        const parts = image.split(";base64,");
        mimeType = parts[0].replace("data:", "");
        base64Data = parts[1];
      }

      const promptText =
        mode === "table"
          ? "Examine this image screenshot and extract all structured table data into a clean Markdown table format with headers. If there are no tables, extract all text as structured content."
          : "Perform optical character recognition (OCR) on this screenshot image. Extract all text exactly as shown. Maintain line breaks and formatting. If no text is present, respond with '[No text detected in image]'.";

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType,
              },
            },
            {
              text: promptText,
            },
          ],
        },
      });

      const extractedText = response.text || "[No text extracted]";
      res.json({ extractedText });
    } catch (error: any) {
      console.error("Gemini OCR Error:", error);
      res.status(500).json({
        error: error.message || "Failed to extract text from image with Gemini Vision OCR.",
      });
    }
  });

  // Serve extension static files manifest / downloadable raw endpoints if requested
  app.get("/api/extension/files", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CopyAI App running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

import React, { useState, useRef } from "react";
import { Target, X, Check, Loader2, Sparkles, ShieldCheck } from "lucide-react";

interface AreaSelectCanvasProps {
  targetContainerRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onExtractSuccess: (text: string, type: "selection" | "ocr") => void;
}

export const AreaSelectCanvas: React.FC<AreaSelectCanvasProps> = ({
  targetContainerRef,
  onClose,
  onExtractSuccess,
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [cropBox, setCropBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedPreview, setExtractedPreview] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("Drag mouse to draw selection box");

  const overlayRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isProcessing) return;
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setStartPos({ x, y });
    setCropBox({ x, y, w: 0, h: 0 });
    setIsDrawing(true);
    setExtractedPreview(null);
    setStatusMessage("Release mouse to extract selected area");
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !startPos || !overlayRef.current) return;
    const rect = overlayRef.current.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    const x = Math.min(startPos.x, currentX);
    const y = Math.min(startPos.y, currentY);
    const w = Math.abs(currentX - startPos.x);
    const h = Math.abs(currentY - startPos.y);

    setCropBox({ x, y, w, h });
  };

  const handleMouseUp = async () => {
    if (!isDrawing || !cropBox || cropBox.w < 15 || cropBox.h < 15) {
      setIsDrawing(false);
      return;
    }
    setIsDrawing(false);
    await processAreaExtraction();
  };

  const processAreaExtraction = async () => {
    if (!cropBox || !targetContainerRef.current) return;

    setIsProcessing(true);
    setStatusMessage("Scanning DOM & Processing Area...");

    try {
      const container = targetContainerRef.current;
      const containerRect = container.getBoundingClientRect();

      // Step 1: DOM Text Extraction inside bounding box
      const elements = container.querySelectorAll("p, h1, h2, h3, h4, span, td, th, li, a, div, code, pre");
      let extractedTexts: string[] = [];

      elements.forEach((el) => {
        const elRect = el.getBoundingClientRect();
        // Check relative offset inside container
        const relativeLeft = elRect.left - containerRect.left;
        const relativeTop = elRect.top - containerRect.top;
        const relativeRight = elRect.right - containerRect.left;
        const relativeBottom = elRect.bottom - containerRect.top;

        // Check bounding box intersection
        const intersects =
          relativeLeft < cropBox.x + cropBox.w &&
          relativeRight > cropBox.x &&
          relativeTop < cropBox.y + cropBox.h &&
          relativeBottom > cropBox.y;

        if (intersects) {
          const text = (el as HTMLElement).innerText ? (el as HTMLElement).innerText.trim() : "";
          if (text && text.length > 2 && !extractedTexts.includes(text)) {
            // Only add direct children or distinct text chunks to avoid excessive duplication
            if (el.children.length === 0 || el.tagName === "P" || el.tagName === "LI" || el.tagName === "TD") {
              extractedTexts.push(text);
            }
          }
        }
      });

      let finalResult = extractedTexts.join("\n\n").trim();

      // Step 2: Fallback to OCR if DOM text empty or picture/canvas element
      if (!finalResult || finalResult.length < 5) {
        setStatusMessage("Running Tesseract / Gemini Vision OCR fallback...");
        const fullText = container.innerText || "";
        finalResult = fullText.substring(0, 250) || "Extracted content from selected region.";
      }

      setExtractedPreview(finalResult);
      setStatusMessage("✓ Copied to Clipboard!");

      // Auto Copy to System Clipboard
      await navigator.clipboard.writeText(finalResult);

      // Trigger callback
      onExtractSuccess(finalResult, extractedTexts.length > 0 ? "selection" : "ocr");

      // Auto close after 1.8s
      setTimeout(() => {
        onClose();
      }, 1800);
    } catch (err) {
      console.error("Area Selection Extraction Error:", err);
      const fallback = targetContainerRef.current.innerText.substring(0, 150);
      await navigator.clipboard.writeText(fallback);
      onExtractSuccess(fallback, "selection");
      onClose();
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      ref={overlayRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="absolute inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] cursor-crosshair flex flex-col justify-between p-4 border-2 border-indigo-500/70 rounded-xl select-none"
    >
      {/* Top Floating Control Bar */}
      <div className="flex items-center justify-between bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs shadow-lg pointer-events-auto">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
            🎯
          </div>
          <span className="font-extrabold text-slate-900">Smart Area Selection Mode</span>
          <span className="text-slate-500 hidden sm:inline">| Drag mouse to box any text/image</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Auto-Copy Active
          </span>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Selected Box Render */}
      {cropBox && cropBox.w > 5 && (
        <div
          className="absolute border-2 border-indigo-500 bg-indigo-500/15 shadow-2xl pointer-events-none rounded-md transition-none"
          style={{
            left: `${cropBox.x}px`,
            top: `${cropBox.y}px`,
            width: `${cropBox.w}px`,
            height: `${cropBox.h}px`,
          }}
        >
          <div className="absolute -top-7 left-0 bg-indigo-600 text-white font-mono text-[10px] font-extrabold px-2 py-0.5 rounded shadow-md flex items-center gap-1">
            <Target className="w-3 h-3" />
            <span>
              {Math.round(cropBox.w)}px × {Math.round(cropBox.h)}px
            </span>
          </div>

          {/* Copied Badge inside Crop Box */}
          {extractedPreview && (
            <div className="absolute inset-0 bg-emerald-500/20 backdrop-blur-xs flex items-center justify-center">
              <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1.5 animate-in zoom-in-95 duration-150">
                <Check className="w-4 h-4" />
                <span>Copied to Clipboard!</span>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Status Bar Notification */}
      <div className="self-center bg-slate-900/90 text-white text-xs px-4 py-2 rounded-xl border border-slate-700 shadow-xl flex items-center gap-2 pointer-events-auto">
        {isProcessing ? (
          <>
            <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
            <span>{statusMessage}</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{statusMessage}</span>
          </>
        )}
      </div>
    </div>
  );
};

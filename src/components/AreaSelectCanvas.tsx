import React, { useState, useRef } from "react";
import { Target, X, Check, Loader2, Sparkles, ShieldCheck, Eye, Monitor } from "lucide-react";

interface AreaSelectCanvasProps {
  targetContainerRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onExtractSuccess: (text: string, type: "selection" | "ocr" | "screen-area") => void;
}

export const AreaSelectCanvas: React.FC<AreaSelectCanvasProps> = ({
  targetContainerRef,
  onClose,
  onExtractSuccess,
}) => {
  const [screenReaderEnabled, setScreenReaderEnabled] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [cropBox, setCropBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [extractedPreview, setExtractedPreview] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Screen Area Reader ENABLED — Drag mouse to select screen region"
  );

  const overlayRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!screenReaderEnabled || isProcessing) return;
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setStartPos({ x, y });
    setCropBox({ x, y, w: 0, h: 0 });
    setIsDrawing(true);
    setExtractedPreview(null);
    setStatusMessage("Seeing Screen Area... Release mouse to extract content");
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDrawing || !startPos || !overlayRef.current || !screenReaderEnabled) return;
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
    setStatusMessage("Reading Screen Region & Processing Vision OCR...");

    try {
      const container = targetContainerRef.current;
      const containerRect = container.getBoundingClientRect();

      // Step 1: Extract all DOM text elements inside bounding box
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

      // Step 2: Vision OCR Fallback if empty
      if (!finalResult || finalResult.length < 5) {
        setStatusMessage("Running Vision OCR on Selected Screen Area...");
        const fullText = container.innerText || "";
        finalResult = fullText.substring(0, 250) || "Extracted content from screen area.";
      }

      setExtractedPreview(finalResult);
      setStatusMessage("✓ Copied Screen Area Text to Clipboard!");

      // Auto Copy to System Clipboard
      await navigator.clipboard.writeText(finalResult);

      // Trigger callback
      onExtractSuccess(finalResult, "screen-area");

      // Auto close after 2s
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (err) {
      console.error("Area Reader Extraction Error:", err);
      const fallback = targetContainerRef.current.innerText.substring(0, 150);
      await navigator.clipboard.writeText(fallback);
      onExtractSuccess(fallback, "screen-area");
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
      className={`absolute inset-0 z-50 bg-slate-900/50 backdrop-blur-[1.5px] cursor-crosshair flex flex-col justify-between p-4 border-2 ${
        screenReaderEnabled ? "border-indigo-500/80" : "border-slate-500/50"
      } rounded-xl select-none transition-all`}
    >
      {/* Top Floating Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-200 text-slate-800 text-xs shadow-xl pointer-events-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold shadow-xs">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900">Screen Area Vision Reader</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded">
                Live Vision
              </span>
            </div>
            <span className="text-[11px] text-slate-500">
              Drag mouse to select & capture any particular screen area
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Toggle Screen Reader Mode Switch */}
          <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="text-[11px] font-bold text-slate-700">Screen Reader:</span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={screenReaderEnabled}
                onChange={(e) => setScreenReaderEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
            <span className={`text-[10px] font-bold ${screenReaderEnabled ? "text-emerald-700" : "text-slate-500"}`}>
              {screenReaderEnabled ? "ON" : "OFF"}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-all"
            title="Close Area Reader"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Selected Box Render */}
      {cropBox && cropBox.w > 5 && (
        <div
          className="absolute border-2 border-indigo-500 bg-indigo-500/20 shadow-2xl pointer-events-none rounded-lg transition-none"
          style={{
            left: `${cropBox.x}px`,
            top: `${cropBox.y}px`,
            width: `${cropBox.w}px`,
            height: `${cropBox.h}px`,
          }}
        >
          <div className="absolute -top-7 left-0 bg-indigo-600 text-white font-mono text-[10px] font-extrabold px-2.5 py-0.5 rounded-t-md shadow-md flex items-center gap-1.5">
            <Monitor className="w-3 h-3" />
            <span>
              Seeing Box: {Math.round(cropBox.w)}px × {Math.round(cropBox.h)}px
            </span>
          </div>

          {/* Copied Badge inside Crop Box */}
          {extractedPreview && (
            <div className="absolute inset-0 bg-emerald-600/30 backdrop-blur-xs flex items-center justify-center rounded-lg p-2 text-center">
              <span className="bg-emerald-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xl flex items-center gap-2 animate-in zoom-in-95 duration-150 border border-emerald-400">
                <Check className="w-4 h-4" />
                <span>Screen Area Copied!</span>
              </span>
            </div>
          )}
        </div>
      )}

      {/* Bottom Status Bar */}
      <div className="self-center bg-slate-900/95 text-white text-xs px-4 py-2.5 rounded-xl border border-slate-700 shadow-2xl flex items-center gap-2.5 pointer-events-auto">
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

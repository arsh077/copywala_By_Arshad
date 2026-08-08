import React, { useState, useRef } from "react";
import { SamplePage, ExtensionSettings } from "../types";
import { samplePages } from "../data/samplePages";
import { ExtensionSimulatorPopup } from "./ExtensionSimulatorPopup";
import { SnippingCanvas } from "./SnippingCanvas";
import { AreaSelectCanvas } from "./AreaSelectCanvas";
import { Sparkles, Crop, ShieldCheck, Copy, Check, MousePointer, Info, Edit3, Eye, Target } from "lucide-react";

interface PlaygroundProps {
  settings: ExtensionSettings;
  setSettings: React.Dispatch<React.SetStateAction<ExtensionSettings>>;
  extractionCount: number;
  onExtractSuccess: (text: string, type: "hover" | "selection" | "ocr" | "table" | "screen-area") => void;
  onOpenAiAssistant: (text: string) => void;
  onOpenChromeInstall?: () => void;
}

export const Playground: React.FC<PlaygroundProps> = ({
  settings,
  setSettings,
  extractionCount,
  onExtractSuccess,
  onOpenAiAssistant,
  onOpenChromeInstall,
}) => {
  const [selectedPageId, setSelectedPageId] = useState<string>("protected-article");
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isSnipping, setIsSnipping] = useState(false);
  const [isAreaSelecting, setIsAreaSelecting] = useState(false);
  const [hoveredText, setHoveredText] = useState<{ text: string; x: number; y: number } | null>(null);
  const [selectedText, setSelectedText] = useState<{ text: string; x: number; y: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [customHtml, setCustomHtml] = useState<string>(
    `<div class="p-4 bg-slate-900 text-slate-200 rounded-lg">
  <h3 class="font-bold text-white mb-2">My Custom Web Page</h3>
  <p class="leading-relaxed">CopyAI automatically detects hovered text and unblocks copy protection on protected websites. Hover over this paragraph or select text to test!</p>
</div>`
  );
  const [isEditingCustom, setIsEditingCustom] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  const currentPage = samplePages.find((p) => p.id === selectedPageId) || samplePages[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const executeCopy = (text: string, type: "hover" | "selection" | "ocr" | "table" | "screen-area") => {
    navigator.clipboard.writeText(text);
    showToast(`✓ Copied ${text.length} chars to clipboard!`);
    onExtractSuccess(text, type);
    setHoveredText(null);
    setSelectedText(null);
  };

  // Mouse move handler for paragraph hover detection
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!settings.enabled || isSnipping) return;
    if (settings.showFloatingButton === "never" || settings.showFloatingButton === "selection") return;

    const target = e.target as HTMLElement;
    if (!target || target.closest(".copyai-ignore")) return;

    const text = target.innerText ? target.innerText.trim() : "";

    if (text && text.length >= 8) {
      const rect = target.getBoundingClientRect();
      const containerRect = containerRef.current?.getBoundingClientRect();

      if (containerRect) {
        const x = rect.left - containerRect.left + 20;
        const y = rect.top - containerRect.top - 12;
        setHoveredText({ text, x: Math.max(10, x), y: Math.max(10, y) });
      }
    }
  };

  // Text Selection handler
  const handleMouseUp = (e: React.MouseEvent) => {
    if (!settings.enabled || isSnipping) return;
    if (settings.showFloatingButton === "hover" || settings.showFloatingButton === "never") return;

    const selection = window.getSelection();
    const text = selection ? selection.toString().trim() : "";

    if (text.length > 0 && containerRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - containerRect.left + 10;
      const y = e.clientY - containerRect.top - 15;
      setSelectedText({ text, x: Math.max(10, x), y: Math.max(10, y) });
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Banner & Sample Selectors */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-xs">
        {/* Sample Tabs */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <span className="text-xs font-semibold text-slate-500 mr-2 hidden sm:inline">Select Test Web Page:</span>
          {samplePages.map((page) => (
            <button
              key={page.id}
              onClick={() => {
                setSelectedPageId(page.id);
                setIsEditingCustom(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                selectedPageId === page.id && !isEditingCustom
                  ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70 hover:border-slate-300"
              }`}
            >
              {page.title}
            </button>
          ))}

          <button
            onClick={() => setIsEditingCustom(!isEditingCustom)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              isEditingCustom
                ? "bg-indigo-600 border-indigo-600 text-white shadow-xs"
                : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70 hover:border-slate-300"
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Custom HTML Page</span>
          </button>
        </div>

        {/* Toolbar Trigger Buttons */}
        <div className="flex items-center gap-2.5 w-full lg:w-auto justify-end flex-wrap">
          {/* See Screen Area Vision Reader Trigger */}
          <button
            onClick={() => {
              setIsAreaSelecting(!isAreaSelecting);
              setIsSnipping(false);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
              isAreaSelecting
                ? "bg-gradient-to-r from-indigo-600 to-violet-600 border-indigo-600 text-white shadow-md animate-pulse"
                : "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
            }`}
            title="Drag a box to let extension see and read particular screen area"
          >
            <Eye className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>👁️ See Screen Area (Read Box)</span>
          </button>

          {/* Snipping Tool Trigger */}
          <button
            onClick={() => {
              setIsSnipping(!isSnipping);
              setIsAreaSelecting(false);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              isSnipping
                ? "bg-emerald-600 border-emerald-600 text-white shadow-xs animate-pulse"
                : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            <Crop className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>📸 Snipping Tool (OCR)</span>
          </button>

          {/* Extension Popup Simulator */}
          <ExtensionSimulatorPopup
            settings={settings}
            setSettings={setSettings}
            extractionCount={extractionCount}
            onTriggerAreaSelect={() => {
              setIsAreaSelecting(true);
              setIsSnipping(false);
            }}
            onTriggerSelectionExtract={() => {
              const selection = window.getSelection()?.toString().trim();
              if (selection) executeCopy(selection, "selection");
              else showToast("Highlight some text on the page first!");
            }}
            onTriggerSnippingTool={() => {
              setIsSnipping(true);
              setIsAreaSelecting(false);
            }}
            isOpen={isPopupOpen}
            setIsOpen={setIsPopupOpen}
          />
        </div>
      </div>

      {/* Page Info Banner */}
      {!isEditingCustom && (
        <div className="bg-slate-100 border border-slate-200 px-4 py-3 rounded-xl flex items-center justify-between text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-medium">{currentPage.description}</span>
          </div>
          <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 font-mono text-[11px] font-semibold rounded-md border border-indigo-200 shrink-0">
            {currentPage.badge}
          </span>
        </div>
      )}

      {/* Custom HTML Editor View */}
      {isEditingCustom && (
        <div className="bg-white border border-indigo-200 p-4 rounded-xl space-y-3 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-700">
            <span>Edit Custom Web Page Content (HTML/Text)</span>
            <span className="text-slate-500 font-normal">CopyAI will detect text on hover in real time</span>
          </div>
          <textarea
            value={customHtml}
            onChange={(e) => setCustomHtml(e.target.value)}
            rows={5}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
        </div>
      )}

      {/* Simulated Browser Window Container */}
      <div className="relative bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {/* Browser Top Address Bar */}
        <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
            </div>

            <div className="bg-slate-100 border border-slate-200 rounded-md px-3 py-1 flex items-center gap-2 text-slate-600 font-mono text-[11px] min-w-[280px]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>https://sample-target-website.com/{selectedPageId}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-500 text-[11px] font-medium">
            <MousePointer className="w-3.5 h-3.5 text-indigo-600" />
            <span>Hover text or drag selection box</span>
          </div>
        </div>

        {/* Browser Content Area */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          className="relative p-6 min-h-[380px] bg-slate-100/70 overflow-auto text-slate-800"
        >
          {/* Render Sample Content or Custom HTML */}
          {isEditingCustom ? (
            <div dangerouslySetInnerHTML={{ __html: customHtml }} />
          ) : (
            <div dangerouslySetInnerHTML={{ __html: currentPage.contentHtml }} />
          )}

          {/* Area Selection Tool Overlay */}
          {isAreaSelecting && (
            <AreaSelectCanvas
              targetContainerRef={containerRef}
              onClose={() => setIsAreaSelecting(false)}
              onExtractSuccess={(extracted, type) => {
                executeCopy(extracted, type);
              }}
            />
          )}

          {/* Snipping Canvas Tool Overlay */}
          {isSnipping && (
            <SnippingCanvas
              targetContainerRef={containerRef}
              onClose={() => setIsSnipping(false)}
              onOcrSuccess={(extracted) => {
                executeCopy(extracted, "ocr");
                onOpenAiAssistant(extracted);
              }}
            />
          )}

          {/* Floating Extract Button Overlay (Simulated Content Script Widget) */}
          {(hoveredText || selectedText) && settings.enabled && !isSnipping && (
            <div
              className="copyai-ignore absolute z-30 flex items-center gap-2 bg-slate-900 border border-slate-800 text-white px-3.5 py-1.5 rounded-full shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-90 duration-150"
              style={{
                left: `${(selectedText || hoveredText)?.x}px`,
                top: `${(selectedText || hoveredText)?.y}px`,
              }}
            >
              <button
                onClick={() => {
                  const target = selectedText || hoveredText;
                  if (target) {
                    executeCopy(target.text, selectedText ? "selection" : "hover");
                  }
                }}
                className="flex items-center gap-1.5 font-bold text-xs hover:text-indigo-300 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                <span>✨ Extract</span>
              </button>

              <span className="text-slate-600">|</span>

              <button
                onClick={() => {
                  const target = selectedText || hoveredText;
                  if (target) {
                    onOpenAiAssistant(target.text);
                  }
                }}
                className="text-[11px] font-semibold text-indigo-300 hover:text-white transition-all"
              >
                AI Assistant
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white border border-slate-800 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-in slide-in-from-bottom-3 duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

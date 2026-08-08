import React, { useState } from "react";
import { Sparkles, Globe, FileText, Table, Check, Copy, Loader2, RefreshCw, X, MessageSquareCode } from "lucide-react";

interface AIAssistantModalProps {
  extractedText: string;
  isOpen: boolean;
  onClose: () => void;
  onCopyText: (text: string) => void;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  extractedText,
  isOpen,
  onClose,
  onCopyText,
}) => {
  const [activeTab, setActiveTab] = useState<"summarize" | "translate" | "explain" | "table" | "rephrase">("summarize");
  const [targetLang, setTargetLang] = useState("Spanish");
  const [resultText, setResultText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const runAiAction = async (action: string) => {
    try {
      setIsLoading(true);
      setErrorMsg("");

      const response = await fetch("/api/ai/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          text: extractedText,
          targetLanguage: targetLang,
        }),
      });

      const data = await response.json();

      if (data.result) {
        setResultText(data.result);
      } else if (data.error) {
        setErrorMsg(data.error);
      }
    } catch (err: any) {
      console.error("AI Assistant Error:", err);
      setErrorMsg("Failed to connect to AI server. Please check Gemini API Key configuration.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTabChange = (tab: "summarize" | "translate" | "explain" | "table" | "rephrase") => {
    setActiveTab(tab);
    setResultText("");
    runAiAction(tab);
  };

  const handleCopyResult = () => {
    const textToCopy = resultText || extractedText;
    onCopyText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-slate-800">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-xs">
              ✨
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <span>CopyAI Assistant</span>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md">
                  Gemini 3.6 Flash
                </span>
              </h3>
              <p className="text-xs text-slate-500">Analyze, translate, or transform extracted text</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-200/60 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Tabs */}
        <div className="px-6 py-3 border-b border-slate-200 bg-slate-50/50 flex flex-wrap gap-2">
          <button
            onClick={() => handleTabChange("summarize")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "summarize"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Summarize</span>
          </button>

          <button
            onClick={() => handleTabChange("translate")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "translate"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Translate</span>
          </button>

          <button
            onClick={() => handleTabChange("explain")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "explain"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Explain</span>
          </button>

          <button
            onClick={() => handleTabChange("table")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "table"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            <span>Extract Table</span>
          </button>

          <button
            onClick={() => handleTabChange("rephrase")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "rephrase"
                ? "bg-indigo-600 text-white shadow-xs"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <MessageSquareCode className="w-3.5 h-3.5" />
            <span>Polish Grammar</span>
          </button>
        </div>

        {/* Translation Language Selector */}
        {activeTab === "translate" && (
          <div className="px-6 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-3 text-xs">
            <span className="text-slate-600 font-bold">Target Language:</span>
            <select
              value={targetLang}
              onChange={(e) => {
                setTargetLang(e.target.value);
                runAiAction("translate");
              }}
              className="bg-white border border-slate-200 text-slate-800 rounded-lg px-2.5 py-1 text-xs focus:border-indigo-500 focus:outline-none"
            >
              <option value="Spanish">Spanish (Español)</option>
              <option value="French">French (Français)</option>
              <option value="German">German (Deutsch)</option>
              <option value="Japanese">Japanese (日本語)</option>
              <option value="Chinese">Chinese (中文)</option>
              <option value="Hindi">Hindi (हिन्दी)</option>
              <option value="Arabic">Arabic (العربية)</option>
              <option value="Russian">Russian (Русский)</option>
              <option value="Portuguese">Portuguese (Português)</option>
            </select>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          {/* Source Extracted Text */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-500 font-bold">
              <span>Original Extracted Text ({extractedText.length} chars)</span>
              <button
                onClick={() => onCopyText(extractedText)}
                className="text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-semibold"
              >
                <Copy className="w-3 h-3" />
                <span>Copy Source</span>
              </button>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 font-mono max-h-28 overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {extractedText}
            </div>
          </div>

          {/* AI Result Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-bold text-slate-800">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>AI Result</span>
              </span>

              <button
                onClick={() => runAiAction(activeTab)}
                className="text-slate-500 hover:text-slate-900 flex items-center gap-1 font-semibold"
              >
                <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`} />
                <span>Regenerate</span>
              </button>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 min-h-36 relative">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center gap-2 text-slate-600 bg-slate-50/90 rounded-xl font-medium">
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                  <span>Processing with Gemini AI...</span>
                </div>
              ) : errorMsg ? (
                <div className="text-red-600 p-2 text-xs font-medium">{errorMsg}</div>
              ) : resultText ? (
                <div className="text-slate-800 leading-relaxed font-sans whitespace-pre-wrap">
                  {resultText}
                </div>
              ) : (
                <div className="text-slate-400 italic flex items-center justify-center h-28 font-medium">
                  Click an action above to process with AI
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-medium">
            Powered by CopyAI Engine & Gemini API
          </span>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyResult}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs flex items-center gap-2 shadow-xs transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-200" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy AI Result</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

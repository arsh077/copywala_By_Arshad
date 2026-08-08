import React, { useState } from "react";
import { ExtractedSnippet } from "../types";
import { History, Copy, Trash2, Download, Sparkles, Check, FileText } from "lucide-react";

interface HistoryDrawerProps {
  history: ExtractedSnippet[];
  onClearHistory: () => void;
  onOpenAiAssistant: (text: string) => void;
  onCopyText: (text: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  history,
  onClearHistory,
  onOpenAiAssistant,
  onCopyText,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    onCopyText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCsv = () => {
    if (history.length === 0) return;
    const headers = "ID,Timestamp,Type,Length,Text\n";
    const rows = history
      .map(
        (h) =>
          `"${h.id}","${h.timestamp}","${h.type}",${h.text.length},"${h.text.replace(/"/g, '""')}"`
      )
      .join("\n");

    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "copyai_extraction_history.csv";
    a.click();
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm max-w-4xl mx-auto space-y-6 text-slate-800">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Extracted Text History</h2>
            <p className="text-xs text-slate-500">Review, re-copy, or process past extractions with AI</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <>
              <button
                onClick={handleExportCsv}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={onClearHistory}
                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Log</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* History Items List */}
      {history.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No extractions logged yet</p>
          <p className="text-xs text-slate-500">
            Hover over paragraph text or select content in the Web Simulator to extract!
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {history.map((item) => (
            <div
              key={item.id}
              className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-all space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold rounded border border-indigo-200 uppercase">
                    {item.type}
                  </span>
                  <span className="text-slate-500 font-medium">{item.timestamp}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-500">{item.text.length} chars</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenAiAssistant(item.text)}
                    className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>AI Assistant</span>
                  </button>

                  <button
                    onClick={() => handleCopy(item.id, item.text)}
                    className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-500" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-white rounded-lg border border-slate-200 text-slate-800 text-xs font-mono whitespace-pre-wrap leading-relaxed max-h-24 overflow-y-auto">
                {item.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
